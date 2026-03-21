import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { CARD_EDITOR_NAME } from "./const";
import { normalizeConfig, parseSchemaJson, toSchemaJson } from "./helpers";
import { localize } from "./localization";
import { getPresetStub } from "./presets";
import { cardStyles } from "./styles";
import type {
  ComponentConfig,
  ComponentKind,
  ConnectionConfig,
  HomeAssistant,
  MediaTone,
  PHACCardConfig,
  PresetId,
} from "./types";

const COMPONENT_KIND_OPTIONS: ComponentKind[] = [
  "tank",
  "solar",
  "heat_pump",
  "boiler",
  "oil_boiler",
  "gas_boiler",
  "pellet_boiler",
  "log_boiler",
  "radiator",
  "underfloor",
  "manifold",
  "hydraulic_separator",
  "freshwater_station",
  "chimney",
  "pump",
  "valve",
  "block",
  "label",
];

const TONE_OPTIONS: MediaTone[] = ["hot", "cold", "mixed", "neutral"];
const MEDIUM_OPTIONS: MediaTone[] = ["hot", "cold", "mixed", "neutral"];

@customElement(CARD_EDITOR_NAME)
export class PhacVisulizerEditor extends LitElement {
  public static styles = cardStyles;

  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private _config?: PHACCardConfig;

  @state() private _schema = "";

  @state() private _error?: string;

  public setConfig(config: PHACCardConfig): void {
    this._config = config;
    this._schema = toSchemaJson(normalizeConfig(config));
    this._error = undefined;
  }

  protected render() {
    if (!this._config) {
      return html``;
    }

    return html`
      <div class="editor">
        <div class="editor-grid">
          ${this.renderTopLevelInput(
            "title",
            localize("editorTitle", this._config.language, this.hass),
            this._config.title ?? "",
          )}
          ${this.renderTopLevelInput(
            "subtitle",
            localize("editorSubtitle", this._config.language, this.hass),
            this._config.subtitle ?? "",
          )}
          ${this.renderTopLevelSelect(
            "language",
            localize("editorLanguage", this._config.language, this.hass),
            this._config.language ?? "system",
            [
              [
                "system",
                localize(
                  "editorLanguageSystem",
                  this._config.language,
                  this.hass,
                ),
              ],
              [
                "en",
                localize(
                  "editorLanguageEnglish",
                  this._config.language,
                  this.hass,
                ),
              ],
              [
                "de",
                localize(
                  "editorLanguageGerman",
                  this._config.language,
                  this.hass,
                ),
              ],
            ],
          )}
          ${this.renderTopLevelSelect(
            "theme_mode",
            localize("editorTheme", this._config.language, this.hass),
            this._config.theme_mode ?? "auto",
            [
              [
                "auto",
                localize("editorThemeAuto", this._config.language, this.hass),
              ],
              [
                "light",
                localize("editorThemeLight", this._config.language, this.hass),
              ],
              [
                "dark",
                localize("editorThemeDark", this._config.language, this.hass),
              ],
            ],
          )}
          ${this.renderTopLevelInput(
            "aspect_ratio",
            localize("editorAspectRatio", this._config.language, this.hass),
            this._config.aspect_ratio ?? "16 / 9",
          )}
          ${this.renderTopLevelInput(
            "min_card_height",
            localize("editorMinHeight", this._config.language, this.hass),
            String(this._config.min_card_height ?? 420),
            "number",
          )}
          ${this.renderPresetSelect()}
        </div>

        <div class="switch-row">
          ${this.renderCheckbox(
            "show_legend",
            localize("editorShowLegend", this._config.language, this.hass),
            this._config.show_legend ?? true,
          )}
          ${this.renderCheckbox(
            "flow_animation",
            localize("editorAnimateFlow", this._config.language, this.hass),
            this._config.flow_animation ?? true,
          )}
        </div>

        <button type="button" @click=${this.loadSelectedPreset}>
          ${localize("editorLoadPreset", this._config.language, this.hass)}
        </button>

        ${this.renderComponentBuilder()} ${this.renderConnectionBuilder()}
        ${this.renderAdvancedJson()}
      </div>
    `;
  }

  private renderTopLevelInput(
    key: keyof PHACCardConfig,
    label: string,
    value: string,
    type = "text",
  ) {
    return html`
      <div class="field">
        <label for=${String(key)}>${label}</label>
        <input
          id=${String(key)}
          type=${type}
          .value=${value}
          @change=${(event: Event) =>
            this.updateScalar(
              key,
              (event.target as HTMLInputElement).value,
              type,
            )}
        />
      </div>
    `;
  }

  private renderTopLevelSelect(
    key: keyof PHACCardConfig,
    label: string,
    value: string,
    options: Array<[string, string]>,
  ) {
    return html`
      <div class="field">
        <label for=${String(key)}>${label}</label>
        <select
          id=${String(key)}
          .value=${value}
          @change=${(event: Event) =>
            this.updateScalar(key, (event.target as HTMLSelectElement).value)}
        >
          ${options.map(
            ([optionValue, optionLabel]) =>
              html`<option value=${optionValue}>${optionLabel}</option>`,
          )}
        </select>
      </div>
    `;
  }

  private renderPresetSelect() {
    const config = this._config;

    if (!config) {
      return null;
    }

    const language = config.language;

    return this.renderTopLevelSelect(
      "preset",
      localize("editorPreset", language, this.hass),
      config.preset ?? "heat_pump_hybrid",
      [
        [
          "heat_pump_hybrid",
          localize("presetHeatPumpHybrid", language, this.hass),
        ],
        ["buffer_core", localize("presetBufferCore", language, this.hass)],
        [
          "oil_boiler_classic",
          localize("presetOilBoilerClassic", language, this.hass),
        ],
        [
          "gas_condensing",
          localize("presetGasCondensing", language, this.hass),
        ],
        ["pellet_buffer", localize("presetPelletBuffer", language, this.hass)],
        [
          "logwood_pellet_hybrid",
          localize("presetLogwoodPelletHybrid", language, this.hass),
        ],
        ["custom", localize("presetCustom", language, this.hass)],
      ],
    );
  }

  private renderCheckbox(
    key: keyof PHACCardConfig,
    label: string,
    checked: boolean,
  ) {
    return html`
      <label class="switch">
        <input
          type="checkbox"
          .checked=${checked}
          @change=${(event: Event) =>
            this.updateBoolean(key, (event.target as HTMLInputElement).checked)}
        />
        <span>${label}</span>
      </label>
    `;
  }

  private renderComponentBuilder() {
    const config = this._config;

    if (!config) {
      return nothing;
    }

    const components = config.components ?? [];

    return html`
      <section class="builder-section">
        <div class="builder-header">
          <div class="builder-title">
            ${localize("editorComponents", config.language, this.hass)}
          </div>
          <button type="button" @click=${this.addComponent}>
            ${localize("editorAddComponent", config.language, this.hass)}
          </button>
        </div>

        ${components.map(
          (component, index) => html`
            <div class="builder-card">
              <div class="inline-grid">
                ${this.renderComponentField(
                  index,
                  "label",
                  component.label,
                  "Label",
                )}
                ${this.renderComponentField(
                  index,
                  "subtitle",
                  component.subtitle ?? "",
                  "Subtitle",
                )}
                ${this.renderComponentSelect(
                  index,
                  "kind",
                  localize("editorKind", config.language, this.hass),
                  component.kind,
                  COMPONENT_KIND_OPTIONS,
                )}
                ${this.renderComponentSelect(
                  index,
                  "accent",
                  localize("editorAccent", config.language, this.hass),
                  component.accent ?? "neutral",
                  TONE_OPTIONS,
                )}
                ${this.renderComponentField(
                  index,
                  "state_entity",
                  component.state_entity ?? "",
                  localize("editorStateEntity", config.language, this.hass),
                )}
                ${this.renderComponentField(
                  index,
                  "x",
                  String(component.x),
                  "X",
                  "number",
                )}
                ${this.renderComponentField(
                  index,
                  "y",
                  String(component.y),
                  "Y",
                  "number",
                )}
                ${this.renderComponentField(
                  index,
                  "width",
                  String(component.width),
                  "Width",
                  "number",
                )}
                ${this.renderComponentField(
                  index,
                  "height",
                  String(component.height),
                  "Height",
                  "number",
                )}
              </div>

              <div class="subsection-title">
                ${localize("editorMetrics", config.language, this.hass)}
              </div>
              ${(component.metrics ?? []).map(
                (metric, metricIndex) => html`
                  <div class="builder-subcard">
                    <div class="inline-grid">
                      <div class="field">
                        <label>Label</label>
                        <input
                          .value=${metric.label}
                          @change=${(event: Event) =>
                            this.updateMetricField(
                              index,
                              metricIndex,
                              "label",
                              (event.target as HTMLInputElement).value,
                            )}
                        />
                      </div>
                      <div class="field">
                        <label>Entity</label>
                        <input
                          .value=${metric.entity}
                          @change=${(event: Event) =>
                            this.updateMetricField(
                              index,
                              metricIndex,
                              "entity",
                              (event.target as HTMLInputElement).value,
                            )}
                        />
                      </div>
                      <div class="field">
                        <label>Unit</label>
                        <input
                          .value=${metric.unit ?? ""}
                          @change=${(event: Event) =>
                            this.updateMetricField(
                              index,
                              metricIndex,
                              "unit",
                              (event.target as HTMLInputElement).value,
                            )}
                        />
                      </div>
                      <div class="field">
                        <label>Precision</label>
                        <input
                          type="number"
                          .value=${String(metric.precision ?? 0)}
                          @change=${(event: Event) =>
                            this.updateMetricField(
                              index,
                              metricIndex,
                              "precision",
                              (event.target as HTMLInputElement).value,
                              "number",
                            )}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      @click=${() => this.removeMetric(index, metricIndex)}
                    >
                      ${localize("editorRemove", config.language, this.hass)}
                    </button>
                  </div>
                `,
              )}
              <div class="builder-actions">
                <button type="button" @click=${() => this.addMetric(index)}>
                  ${localize("editorAddMetric", config.language, this.hass)}
                </button>
                <button
                  type="button"
                  @click=${() => this.removeComponent(index)}
                >
                  ${localize("editorRemove", config.language, this.hass)}
                </button>
              </div>
            </div>
          `,
        )}
      </section>
    `;
  }

  private renderConnectionBuilder() {
    const config = this._config;

    if (!config) {
      return nothing;
    }

    const connections = config.connections ?? [];

    return html`
      <section class="builder-section">
        <div class="builder-header">
          <div class="builder-title">
            ${localize("editorConnections", config.language, this.hass)}
          </div>
          <button type="button" @click=${this.addConnection}>
            ${localize("editorAddConnection", config.language, this.hass)}
          </button>
        </div>

        ${connections.map(
          (connection, index) => html`
            <div class="builder-card">
              <div class="inline-grid">
                ${this.renderConnectionField(index, "id", connection.id, "ID")}
                ${this.renderConnectionField(
                  index,
                  "label",
                  connection.label ?? "",
                  "Label",
                )}
                ${this.renderConnectionSelect(
                  index,
                  "medium",
                  localize("editorMedium", config.language, this.hass),
                  connection.medium ?? "neutral",
                  MEDIUM_OPTIONS,
                )}
                ${this.renderConnectionField(
                  index,
                  "width",
                  String(connection.width ?? 1.1),
                  "Width",
                  "number",
                )}
                <div class="field field-span">
                  <label
                    >${localize(
                      "editorPoints",
                      config.language,
                      this.hass,
                    )}</label
                  >
                  <input
                    .value=${this.formatPoints(connection)}
                    @change=${(event: Event) =>
                      this.updateConnectionPoints(
                        index,
                        (event.target as HTMLInputElement).value,
                      )}
                  />
                </div>
                <div class="field">
                  <label>Binding entity</label>
                  <input
                    .value=${connection.binding?.entity ?? ""}
                    @change=${(event: Event) =>
                      this.updateConnectionNested(
                        index,
                        "binding",
                        "entity",
                        (event.target as HTMLInputElement).value,
                      )}
                  />
                </div>
                <div class="field">
                  <label>Flow entity</label>
                  <input
                    .value=${connection.flow?.entity ?? ""}
                    @change=${(event: Event) =>
                      this.updateConnectionNested(
                        index,
                        "flow",
                        "entity",
                        (event.target as HTMLInputElement).value,
                      )}
                  />
                </div>
                <div class="field">
                  <label>Active states</label>
                  <input
                    .value=${(connection.flow?.active_states ?? []).join(", ")}
                    @change=${(event: Event) =>
                      this.updateConnectionActiveStates(
                        index,
                        (event.target as HTMLInputElement).value,
                      )}
                  />
                </div>
                <div class="field">
                  <label>Direction</label>
                  <select
                    .value=${connection.flow?.direction ?? "forward"}
                    @change=${(event: Event) =>
                      this.updateConnectionNested(
                        index,
                        "flow",
                        "direction",
                        (event.target as HTMLSelectElement).value,
                      )}
                  >
                    <option value="forward">forward</option>
                    <option value="reverse">reverse</option>
                  </select>
                </div>
              </div>
              <div class="builder-actions">
                <button
                  type="button"
                  @click=${() => this.removeConnection(index)}
                >
                  ${localize("editorRemove", config.language, this.hass)}
                </button>
              </div>
            </div>
          `,
        )}
      </section>
    `;
  }

  private renderAdvancedJson() {
    const config = this._config;

    if (!config) {
      return nothing;
    }

    return html`
      <section class="builder-section">
        <div class="builder-title">
          ${localize("editorAdvancedJson", config.language, this.hass)}
        </div>
        <div class="field">
          <label for="schema">
            ${localize("editorSchema", config.language, this.hass)}
          </label>
          <textarea
            id="schema"
            .value=${this._schema}
            @input=${this.onSchemaInput}
            @change=${this.applySchema}
          ></textarea>
          <div class="hint">
            ${localize("editorSchemaHelp", config.language, this.hass)}
          </div>
          ${this._error
            ? html`<div class="hint error-text">${this._error}</div>`
            : nothing}
        </div>
      </section>
    `;
  }

  private renderComponentField(
    index: number,
    key: keyof ComponentConfig,
    value: string,
    label: string,
    type = "text",
  ) {
    return html`
      <div class="field">
        <label>${label}</label>
        <input
          type=${type}
          .value=${value}
          @change=${(event: Event) =>
            this.updateComponentField(
              index,
              key,
              (event.target as HTMLInputElement).value,
              type,
            )}
        />
      </div>
    `;
  }

  private renderComponentSelect(
    index: number,
    key: "kind" | "accent",
    label: string,
    value: string,
    options: string[],
  ) {
    return html`
      <div class="field">
        <label>${label}</label>
        <select
          .value=${value}
          @change=${(event: Event) =>
            this.updateComponentField(
              index,
              key,
              (event.target as HTMLSelectElement).value,
            )}
        >
          ${options.map(
            (option) => html`<option value=${option}>${option}</option>`,
          )}
        </select>
      </div>
    `;
  }

  private renderConnectionField(
    index: number,
    key: keyof ConnectionConfig,
    value: string,
    label: string,
    type = "text",
  ) {
    return html`
      <div class="field">
        <label>${label}</label>
        <input
          type=${type}
          .value=${value}
          @change=${(event: Event) =>
            this.updateConnectionField(
              index,
              key,
              (event.target as HTMLInputElement).value,
              type,
            )}
        />
      </div>
    `;
  }

  private renderConnectionSelect(
    index: number,
    key: "medium",
    label: string,
    value: string,
    options: string[],
  ) {
    return html`
      <div class="field">
        <label>${label}</label>
        <select
          .value=${value}
          @change=${(event: Event) =>
            this.updateConnectionField(
              index,
              key,
              (event.target as HTMLSelectElement).value,
            )}
        >
          ${options.map(
            (option) => html`<option value=${option}>${option}</option>`,
          )}
        </select>
      </div>
    `;
  }

  private updateScalar(
    key: keyof PHACCardConfig,
    value: string,
    type = "text",
  ) {
    if (!this._config) {
      return;
    }

    const normalizedValue =
      type === "number" ? Number(value || 0) : value === "" ? undefined : value;

    this.updateConfig({
      ...this._config,
      [key]: normalizedValue,
    });
  }

  private updateBoolean(key: keyof PHACCardConfig, value: boolean) {
    if (!this._config) {
      return;
    }

    this.updateConfig({
      ...this._config,
      [key]: value,
    });
  }

  private updateComponentField(
    index: number,
    key: keyof ComponentConfig,
    value: string,
    type = "text",
  ) {
    if (!this._config) {
      return;
    }

    const components = [...(this._config.components ?? [])];
    const current = components[index];
    const nextValue =
      type === "number" ? Number(value || 0) : value || undefined;

    components[index] = {
      ...current,
      [key]: nextValue,
    };

    this.updateConfig({
      ...this._config,
      preset: "custom",
      components,
    });
  }

  private addComponent = () => {
    if (!this._config) {
      return;
    }

    const components = [
      ...(this._config.components ?? []),
      {
        id: `component_${(this._config.components ?? []).length + 1}`,
        kind: "block" as const,
        label: "New component",
        x: 10,
        y: 10,
        width: 18,
        height: 18,
        accent: "neutral" as const,
        metrics: [],
      },
    ];

    this.updateConfig({
      ...this._config,
      preset: "custom",
      components,
    });
  };

  private removeComponent(index: number) {
    if (!this._config) {
      return;
    }

    const components = (this._config.components ?? []).filter(
      (_, itemIndex) => itemIndex !== index,
    );

    this.updateConfig({
      ...this._config,
      preset: "custom",
      components,
    });
  }

  private addMetric(componentIndex: number) {
    if (!this._config) {
      return;
    }

    const components = [...(this._config.components ?? [])];
    const current = components[componentIndex];

    components[componentIndex] = {
      ...current,
      metrics: [
        ...(current.metrics ?? []),
        {
          label: "Metric",
          entity: "sensor.example",
          precision: 1,
        },
      ],
    };

    this.updateConfig({
      ...this._config,
      preset: "custom",
      components,
    });
  }

  private updateMetricField(
    componentIndex: number,
    metricIndex: number,
    key: "label" | "entity" | "unit" | "precision",
    value: string,
    type = "text",
  ) {
    if (!this._config) {
      return;
    }

    const components = [...(this._config.components ?? [])];
    const current = components[componentIndex];
    const metrics = [...(current.metrics ?? [])];
    const metric = metrics[metricIndex];

    metrics[metricIndex] = {
      ...metric,
      [key]: type === "number" ? Number(value || 0) : value,
    };

    components[componentIndex] = {
      ...current,
      metrics,
    };

    this.updateConfig({
      ...this._config,
      preset: "custom",
      components,
    });
  }

  private removeMetric(componentIndex: number, metricIndex: number) {
    if (!this._config) {
      return;
    }

    const components = [...(this._config.components ?? [])];
    const current = components[componentIndex];

    components[componentIndex] = {
      ...current,
      metrics: (current.metrics ?? []).filter(
        (_, index) => index !== metricIndex,
      ),
    };

    this.updateConfig({
      ...this._config,
      preset: "custom",
      components,
    });
  }

  private addConnection = () => {
    if (!this._config) {
      return;
    }

    const connections = [
      ...(this._config.connections ?? []),
      {
        id: `connection_${(this._config.connections ?? []).length + 1}`,
        medium: "neutral" as const,
        width: 1.1,
        points: [
          { x: 10, y: 20 },
          { x: 30, y: 20 },
        ],
      },
    ];

    this.updateConfig({
      ...this._config,
      preset: "custom",
      connections,
    });
  };

  private updateConnectionField(
    index: number,
    key: keyof ConnectionConfig,
    value: string,
    type = "text",
  ) {
    if (!this._config) {
      return;
    }

    const connections = [...(this._config.connections ?? [])];
    const current = connections[index];

    connections[index] = {
      ...current,
      [key]: type === "number" ? Number(value || 0) : value || undefined,
    };

    this.updateConfig({
      ...this._config,
      preset: "custom",
      connections,
    });
  }

  private updateConnectionPoints(index: number, raw: string) {
    if (!this._config) {
      return;
    }

    try {
      const connections = [...(this._config.connections ?? [])];
      connections[index] = {
        ...connections[index],
        points: this.parsePoints(raw),
      };
      this._error = undefined;
      this.updateConfig({
        ...this._config,
        preset: "custom",
        connections,
      });
    } catch (error) {
      this._error = error instanceof Error ? error.message : String(error);
    }
  }

  private updateConnectionNested(
    index: number,
    branch: "binding" | "flow",
    key: string,
    value: string,
  ) {
    if (!this._config) {
      return;
    }

    const connections = [...(this._config.connections ?? [])];
    const current = connections[index];
    const nextBranch = {
      ...(current[branch] ?? {}),
      [key]: value || undefined,
    };

    connections[index] = {
      ...current,
      [branch]: nextBranch,
    };

    this.updateConfig({
      ...this._config,
      preset: "custom",
      connections,
    });
  }

  private updateConnectionActiveStates(index: number, value: string) {
    if (!this._config) {
      return;
    }

    const connections = [...(this._config.connections ?? [])];
    const current = connections[index];

    connections[index] = {
      ...current,
      flow: {
        ...(current.flow ?? {}),
        active_states: value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      },
    };

    this.updateConfig({
      ...this._config,
      preset: "custom",
      connections,
    });
  }

  private removeConnection(index: number) {
    if (!this._config) {
      return;
    }

    const connections = (this._config.connections ?? []).filter(
      (_, itemIndex) => itemIndex !== index,
    );

    this.updateConfig({
      ...this._config,
      preset: "custom",
      connections,
    });
  }

  private formatPoints(connection: ConnectionConfig): string {
    return connection.points
      .map((point) => `${point.x},${point.y}`)
      .join(" | ");
  }

  private parsePoints(raw: string) {
    const points = raw
      .split("|")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [xRaw, yRaw] = part.split(",").map((item) => item.trim());
        const x = Number(xRaw);
        const y = Number(yRaw);

        if (Number.isNaN(x) || Number.isNaN(y)) {
          throw new Error("Points must be provided as x,y | x,y.");
        }

        return { x, y };
      });

    if (points.length < 2) {
      throw new Error("At least two points are required.");
    }

    return points;
  }

  private onSchemaInput(event: Event) {
    this._schema = (event.target as HTMLTextAreaElement).value;
  }

  private applySchema() {
    if (!this._config) {
      return;
    }

    try {
      const schema = parseSchemaJson(this._schema, this._config);
      this._error = undefined;
      this.updateConfig({
        ...this._config,
        ...schema,
      });
    } catch (error) {
      this._error =
        error instanceof Error
          ? error.message
          : localize("editorInvalidJson", this._config.language, this.hass);
    }
  }

  private loadSelectedPreset = () => {
    if (
      !this._config ||
      !this._config.preset ||
      this._config.preset === "custom"
    ) {
      return;
    }

    const preset = getPresetStub(
      this._config.preset as Exclude<PresetId, "custom">,
    );
    this.updateConfig({
      ...this._config,
      ...preset,
    });
  };

  private updateConfig(nextConfig: PHACCardConfig) {
    const normalized = normalizeConfig(nextConfig);

    this._config = {
      ...nextConfig,
      components: normalized.components,
      connections: normalized.connections,
      annotations: normalized.annotations,
      header_badges: normalized.header_badges,
    };
    this._schema = toSchemaJson(normalized);

    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this._config },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "phac-visulizer-card-editor": PhacVisulizerEditor;
  }
}
