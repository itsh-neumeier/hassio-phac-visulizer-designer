import { LitElement, html, nothing, svg } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import {
  CARD_DESCRIPTION,
  CARD_EDITOR_NAME,
  CARD_ELEMENT_NAME,
  CARD_NAME,
  DEFAULT_GRID_COLUMNS,
  DEFAULT_GRID_ROWS,
  SVG_VIEWBOX_HEIGHT,
  SVG_VIEWBOX_WIDTH,
} from "./const";
import {
  buildEntitySignature,
  collectTrackedEntities,
  getStubConfig,
  isFlowActive,
  normalizeConfig,
  resolveBinding,
  roundedPath,
  toneColorVar,
} from "./helpers";
import { localize } from "./localization";
import { cardStyles } from "./styles";
import type {
  ComponentConfig,
  ConnectionConfig,
  DiagramAnnotation,
  HeaderBadgeConfig,
  HomeAssistant,
  NormalizedPHACCardConfig,
  PHACCardConfig,
  ResolvedBinding,
} from "./types";

const isActiveState = (state: string | undefined): boolean =>
  state
    ? ["on", "heat", "heating", "running", "active", "open"].includes(
        state.toLowerCase(),
      )
    : false;

@customElement(CARD_ELEMENT_NAME)
export class PhacVisulizerCard extends LitElement {
  public static styles = cardStyles;

  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private _config?: NormalizedPHACCardConfig;

  private _trackedEntities: string[] = [];

  public static async getConfigElement(): Promise<HTMLElement> {
    await import("./editor");
    return document.createElement(CARD_EDITOR_NAME);
  }

  public static getStubConfig(): PHACCardConfig {
    return getStubConfig();
  }

  public setConfig(config: PHACCardConfig): void {
    try {
      this._config = normalizeConfig(config);
      this._trackedEntities = collectTrackedEntities(this._config);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(
        `${localize("configInvalid", config.language)}: ${message}`,
        { cause: error },
      );
    }
  }

  public getCardSize(): number {
    return this._config
      ? Math.max(4, Math.ceil(this._config.min_card_height / 90))
      : 4;
  }

  public getGridOptions(): { columns: number; rows: number; min_rows: number } {
    const rows = this._config
      ? Math.max(
          DEFAULT_GRID_ROWS,
          Math.ceil(this._config.min_card_height / 90),
        )
      : DEFAULT_GRID_ROWS;

    return {
      columns: DEFAULT_GRID_COLUMNS,
      rows,
      min_rows: rows,
    };
  }

  protected shouldUpdate(
    changedProperties: Map<PropertyKey, unknown>,
  ): boolean {
    if (changedProperties.has("_config")) {
      return true;
    }

    if (changedProperties.has("hass")) {
      const previous = changedProperties.get("hass") as
        | HomeAssistant
        | undefined;
      return (
        buildEntitySignature(previous, this._trackedEntities) !==
        buildEntitySignature(this.hass, this._trackedEntities)
      );
    }

    return true;
  }

  protected render() {
    if (!this._config) {
      return this.renderError(
        localize("configMissing", "system", this.hass),
        localize("configMissingBody", "system", this.hass),
      );
    }

    const themeClass =
      this._config.theme_mode === "auto"
        ? window.matchMedia("(prefers-color-scheme: light)").matches
          ? "theme-light"
          : this._config.background_style === "grid"
            ? "theme-grid"
            : this._config.background_style === "flat"
              ? "theme-flat"
              : "theme-dark"
        : this._config.theme_mode === "light"
          ? "theme-light"
          : this._config.background_style === "grid"
            ? "theme-grid"
            : this._config.background_style === "flat"
              ? "theme-flat"
              : "theme-dark";

    return html`
      <ha-card>
        <div
          class=${classMap({
            shell: true,
            [themeClass]: true,
          })}
          style=${styleMap({
            "--phac-aspect-ratio": this._config.aspect_ratio,
            "--phac-min-height": `${this._config.min_card_height}px`,
          })}
        >
          <div class="header">
            <div class="headline">
              <div class="title">
                ${this._config.title ??
                localize("cardTitleFallback", this._config.language, this.hass)}
              </div>
              ${this._config.subtitle
                ? html`<div class="subtitle">${this._config.subtitle}</div>`
                : nothing}
            </div>
            ${this._config.header_badges.length > 0
              ? html`<div class="badge-row">
                  ${this._config.header_badges.map((badge) =>
                    this.renderBadge(badge),
                  )}
                </div>`
              : nothing}
          </div>

          <div class="diagram-shell">
            <div class="panel-grid"></div>
            <svg
              viewBox=${`0 0 ${SVG_VIEWBOX_WIDTH} ${SVG_VIEWBOX_HEIGHT}`}
              role="img"
              aria-label=${this._config.title ?? CARD_NAME}
            >
              ${this._config.connections.map((connection) =>
                this.renderConnection(connection),
              )}
              ${this._config.annotations.map((annotation) =>
                this.renderAnnotation(annotation),
              )}
            </svg>
            <div class="components">
              ${this._config.components.map((component) =>
                this.renderComponent(component),
              )}
            </div>
          </div>

          ${this._config.show_legend ? this.renderLegend() : nothing}
        </div>
      </ha-card>
    `;
  }

  private renderError(title: string, body: string) {
    return html`
      <ha-card>
        <div class="error">
          <div class="error-title">${title}</div>
          <div>${body}</div>
        </div>
      </ha-card>
    `;
  }

  private renderBadge(badge: HeaderBadgeConfig) {
    const resolved = resolveBinding(
      this.hass,
      badge.binding,
      this._config?.language,
    );

    return html`
      <div
        class="badge"
        style=${styleMap({ "--tone-color": toneColorVar(badge.tone) })}
      >
        <span class="badge-label">${badge.label}</span>
        <span class="badge-value"
          >${resolved?.text ??
          localize("unknown", this._config?.language, this.hass)}</span
        >
      </div>
    `;
  }

  private renderConnection(connection: ConnectionConfig) {
    const path = roundedPath(connection.points);
    const active = this._config?.flow_animation
      ? isFlowActive(this.hass, connection.flow)
      : false;
    const reverse = connection.flow?.direction === "reverse";
    const label = this.getConnectionLabel(connection);
    const labelPoint =
      connection.points[Math.floor(connection.points.length / 2)];

    return svg`
      <g class=${classMap({ flowing: active, reverse })} style=${styleMap({ color: toneColorVar(connection.medium) })}>
        <path class="pipe-base" d=${path} stroke="currentColor" stroke-width=${(connection.width ?? 1.1) * 1.85}></path>
        <path class="pipe-core" d=${path} stroke="currentColor" stroke-width=${connection.width ?? 1.1}></path>
        <path class="pipe-trace" d=${path}></path>
        ${
          label && labelPoint
            ? svg`
              <g class="pipe-label" transform=${`translate(${labelPoint.x}, ${labelPoint.y - 2.8})`}>
                <rect x="-7.2" y="-1.9" width="14.4" height="4.2"></rect>
                <text text-anchor="middle" dominant-baseline="middle">${label}</text>
              </g>
            `
            : nothing
        }
      </g>
    `;
  }

  private renderAnnotation(annotation: DiagramAnnotation) {
    const resolved = resolveBinding(
      this.hass,
      annotation.binding,
      this._config?.language,
    );
    const text = [annotation.text, resolved?.text].filter(Boolean).join(": ");

    if (!text) {
      return nothing;
    }

    return svg`
      <g class="annotation" transform=${`translate(${annotation.x}, ${annotation.y})`}>
        <rect x="-6.5" y="-1.9" width="13" height="4.2"></rect>
        <text text-anchor=${annotation.align ?? "start"} dominant-baseline="middle">${text}</text>
      </g>
    `;
  }

  private renderComponent(component: ComponentConfig) {
    const state = component.state_entity
      ? this.hass?.states[component.state_entity]?.state
      : undefined;
    const active = isActiveState(state);
    const metrics = this.getComponentMetrics(component);
    const severity = metrics.some(
      ([, resolved]) => resolved.severity === "critical",
    )
      ? "component-critical"
      : metrics.some(([, resolved]) => resolved.severity === "warning")
        ? "component-warning"
        : "";

    return html`
      <div
        class=${classMap({
          component: true,
          [`kind-${component.kind}`]: true,
          active,
          [severity]: Boolean(severity),
        })}
        style=${styleMap({
          left: `${component.x}%`,
          top: `${component.y}%`,
          width: `${component.width}%`,
          height: `${component.height}%`,
          transform: component.rotation
            ? `rotate(${component.rotation}deg)`
            : undefined,
          "--tone-color": toneColorVar(component.accent),
        })}
      >
        <div class="component-top">
          <div class="component-title">${component.label}</div>
          ${component.subtitle
            ? html`<div class="component-subtitle">${component.subtitle}</div>`
            : nothing}
        </div>

        ${metrics.length > 0
          ? html`
              <div class="component-metrics">
                ${metrics.map(
                  ([label, resolved]) => html`
                    <div
                      class=${classMap({
                        metric: true,
                        [`severity-${resolved.severity}`]: true,
                      })}
                    >
                      <span class="metric-label">${label}</span>
                      <span class="metric-value">${resolved.text}</span>
                    </div>
                  `,
                )}
              </div>
            `
          : nothing}
      </div>
    `;
  }

  private getComponentMetrics(
    component: ComponentConfig,
  ): Array<[string, ResolvedBinding]> {
    if (component.metrics && component.metrics.length > 0) {
      return component.metrics
        .map(
          (metric) =>
            [
              metric.label,
              resolveBinding(this.hass, metric, this._config?.language),
            ] as const,
        )
        .filter((entry): entry is [string, ResolvedBinding] =>
          Boolean(entry[1]),
        );
    }

    return [
      [
        component.primary?.label ?? "Main",
        resolveBinding(this.hass, component.primary, this._config?.language),
      ],
      [
        component.secondary?.label ?? "Secondary",
        resolveBinding(this.hass, component.secondary, this._config?.language),
      ],
      [
        component.tertiary?.label ?? "Tertiary",
        resolveBinding(this.hass, component.tertiary, this._config?.language),
      ],
    ].filter((entry): entry is [string, ResolvedBinding] => Boolean(entry[1]));
  }

  private renderLegend() {
    if (!this._config) {
      return nothing;
    }

    return html`
      <div class="legend">
        ${this.renderLegendItem(
          "hot",
          localize("legendHot", this._config.language, this.hass),
        )}
        ${this.renderLegendItem(
          "cold",
          localize("legendCold", this._config.language, this.hass),
        )}
        ${this.renderLegendItem(
          "mixed",
          localize("legendMixed", this._config.language, this.hass),
        )}
        ${this.renderLegendItem(
          "neutral",
          localize("legendNeutral", this._config.language, this.hass),
        )}
      </div>
    `;
  }

  private renderLegendItem(
    tone: "hot" | "cold" | "mixed" | "neutral",
    text: string,
  ) {
    return html`
      <div
        class="legend-item"
        style=${styleMap({ "--tone-color": toneColorVar(tone) })}
      >
        <span class="legend-swatch"></span>
        <span>${text}</span>
      </div>
    `;
  }

  private getConnectionLabel(connection: ConnectionConfig): string | undefined {
    const resolved = resolveBinding(
      this.hass,
      connection.binding,
      this._config?.language,
    );

    if (connection.label && resolved?.text) {
      return `${connection.label}: ${resolved.text}`;
    }

    return resolved?.text ?? connection.label;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "phac-visulizer-card": PhacVisulizerCard;
  }

  interface Window {
    customCards?: Array<{
      type: string;
      name: string;
      preview: boolean;
      description: string;
    }>;
  }
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: CARD_ELEMENT_NAME,
  name: CARD_NAME,
  preview: true,
  description: CARD_DESCRIPTION,
});
