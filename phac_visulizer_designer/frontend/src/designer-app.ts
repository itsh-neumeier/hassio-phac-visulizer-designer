import { LitElement, css, html, nothing, svg } from "lit";
import { customElement, query, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import "./card";
import {
  buildCardConfigFromProject,
  createComponent,
  createEmptyProject,
  routeBetweenComponents,
  toYaml,
  type DesignerProject,
} from "./designer-helpers";
import { roundedPath } from "./helpers";
import type {
  ComponentConfig,
  ComponentKind,
  HomeAssistant,
  MediaTone,
} from "./types";

const KINDS: ComponentKind[] = [
  "tank",
  "solar",
  "heat_pump",
  "oil_boiler",
  "gas_boiler",
  "pellet_boiler",
  "log_boiler",
  "radiator",
  "underfloor",
  "hydraulic_separator",
  "freshwater_station",
  "manifold",
  "block",
  "chimney",
];

const TONES: MediaTone[] = ["hot", "cold", "mixed", "neutral"];

@customElement("phac-designer-app")
export class PhacDesignerApp extends LitElement {
  static styles = css`
    :host {
      display: block;
      min-height: 100vh;
      color: var(--primary-text-color, #e8eef8);
      font:
        14px "Segoe UI Variable",
        "Avenir Next",
        sans-serif;
      background:
        radial-gradient(
          circle at top,
          color-mix(in srgb, var(--primary-color, #03a9f4) 16%, transparent),
          transparent 36%
        ),
        linear-gradient(
          180deg,
          color-mix(
            in srgb,
            var(--card-background-color, #101824) 90%,
            #071119
          ),
          color-mix(in srgb, var(--card-background-color, #101824) 72%, #0b1420)
        );
    }
    .app {
      display: grid;
      grid-template-columns: 290px 1fr 420px;
      gap: 16px;
      padding: 16px;
      box-sizing: border-box;
    }
    .panel {
      display: grid;
      gap: 12px;
      align-content: start;
      padding: 16px;
      border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.08));
      border-radius: 18px;
      background: color-mix(
        in srgb,
        var(--card-background-color, rgba(12, 20, 32, 0.84)) 94%,
        transparent
      );
      box-shadow: var(--ha-card-box-shadow, 0 12px 28px rgba(0, 0, 0, 0.18));
      backdrop-filter: blur(14px);
    }
    .title {
      font-size: 1.1rem;
      font-weight: 700;
    }
    .muted {
      color: var(--secondary-text-color, rgba(232, 238, 248, 0.68));
      line-height: 1.45;
    }
    .label {
      font-size: 0.76rem;
      color: var(--secondary-text-color, rgba(232, 238, 248, 0.78));
    }
    .section {
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--secondary-text-color, rgba(232, 238, 248, 0.6));
    }
    .field,
    .two,
    .list {
      display: grid;
      gap: 6px;
    }
    .two {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    input,
    select,
    textarea,
    button {
      font: inherit;
    }
    input,
    select,
    textarea {
      width: 100%;
      box-sizing: border-box;
      padding: 10px 12px;
      border-radius: 12px;
      border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.12));
      background: color-mix(
        in srgb,
        var(--secondary-background-color, rgba(255, 255, 255, 0.05)) 92%,
        transparent
      );
      color: inherit;
    }
    textarea {
      min-height: 150px;
      resize: vertical;
      font-family: "Cascadia Code", Consolas, monospace;
      font-size: 0.8rem;
    }
    button {
      padding: 10px 14px;
      border-radius: 999px;
      border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.12));
      background: color-mix(
        in srgb,
        var(--secondary-background-color, rgba(255, 255, 255, 0.07)) 92%,
        transparent
      );
      color: inherit;
      cursor: pointer;
      font-weight: 700;
    }
    .primary {
      background: color-mix(
        in srgb,
        var(--primary-color, #36c4ff) 18%,
        transparent
      );
    }
    .bar {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .lib {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .canvas-wrap {
      position: relative;
      min-height: 560px;
      aspect-ratio: 16/9;
      border-radius: 22px;
      overflow: hidden;
      border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.08));
      background:
        linear-gradient(
          color-mix(
              in srgb,
              var(--divider-color, rgba(255, 255, 255, 0.04)) 70%,
              transparent
            )
            1px,
          transparent 1px
        ),
        linear-gradient(
          90deg,
          color-mix(
              in srgb,
              var(--divider-color, rgba(255, 255, 255, 0.04)) 70%,
              transparent
            )
            1px,
          transparent 1px
        ),
        linear-gradient(
          180deg,
          color-mix(
            in srgb,
            var(--card-background-color, #0d1622) 92%,
            #0b1118
          ),
          color-mix(in srgb, var(--card-background-color, #132132) 82%, #10141c)
        );
      background-size:
        8% 8%,
        8% 8%,
        auto;
    }
    .canvas,
    svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    .wire {
      fill: none;
      stroke-width: 1.15;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .comp {
      position: absolute;
      box-sizing: border-box;
      padding: 10px;
      border-radius: 18px;
      border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.08));
      background:
        linear-gradient(
          180deg,
          color-mix(
            in srgb,
            var(--primary-background-color, rgba(255, 255, 255, 0.1)) 70%,
            transparent
          ),
          color-mix(
            in srgb,
            var(--card-background-color, rgba(255, 255, 255, 0.03)) 75%,
            transparent
          )
        ),
        color-mix(
          in srgb,
          var(--card-background-color, rgba(12, 20, 30, 0.82)) 92%,
          transparent
        );
      display: grid;
      gap: 6px;
      cursor: grab;
      user-select: none;
      box-shadow: var(--ha-card-box-shadow, 0 10px 24px rgba(0, 0, 0, 0.18));
    }
    .comp.sel {
      outline: 2px solid
        color-mix(
          in srgb,
          var(--primary-color, rgba(54, 196, 255, 0.82)) 88%,
          white
        );
    }
    .ct {
      font-size: 0.84rem;
      font-weight: 700;
      line-height: 1.1;
    }
    .cs,
    .metric {
      font-size: 0.72rem;
      color: var(--secondary-text-color, rgba(232, 238, 248, 0.72));
    }
    .chips {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .chip,
    .status {
      padding: 6px 8px;
      border-radius: 999px;
      background: color-mix(
        in srgb,
        var(--secondary-background-color, rgba(255, 255, 255, 0.06)) 92%,
        transparent
      );
      font-size: 0.72rem;
    }
    .card {
      display: grid;
      gap: 8px;
      padding: 12px;
      border-radius: 14px;
      border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.08));
      background: color-mix(
        in srgb,
        var(--secondary-background-color, rgba(255, 255, 255, 0.04)) 92%,
        transparent
      );
    }
    phac-visulizer-card {
      display: block;
    }
    @media (max-width: 1400px) {
      .app {
        grid-template-columns: 290px 1fr;
      }
      .right {
        grid-column: 1/-1;
      }
    }
    @media (max-width: 980px) {
      .app {
        grid-template-columns: 1fr;
      }
    }
  `;

  @state() private project: DesignerProject = createEmptyProject();
  @state() private selectedId?: string;
  @state() private entityIds: string[] = [];
  @state() private fetchedStates: Record<
    string,
    { entity_id: string; state: string; attributes: Record<string, unknown> }
  > = {};
  @state() private status = "Connecting to Home Assistant...";
  @state() private exportStatus = "";
  @state() private previewError = "";

  @query(".canvas") private canvas?: HTMLDivElement;
  @query("phac-visulizer-card") private preview?: HTMLElement & {
    hass?: HomeAssistant;
    setConfig: (config: unknown) => void;
  };

  private drag?: { id: string; dx: number; dy: number };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerup", this.onUp);
    void this.connectHa();
  }

  disconnectedCallback(): void {
    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerup", this.onUp);
    super.disconnectedCallback();
  }

  protected firstUpdated(): void {
    document.getElementById("bootstrap")?.setAttribute("hidden", "");
  }

  protected updated(): void {
    this.syncPreview();
  }

  protected render() {
    const selected = this.project.components.find(
      (c) => c.id === this.selectedId,
    );
    const config = this.safeConfig();
    const json = config ? JSON.stringify(config, null, 2) : "";
    const yaml = config ? toYaml(config) : "";

    return html`
      <div class="app">
        <div class="panel">
          <div class="title">PHAC Visual Designer</div>
          <div class="muted">
            Ingress-hosted drag-and-drop editor for SHK system diagrams. Entity
            selection is loaded directly from the current Home Assistant
            instance.
          </div>
          <div class="field">
            <span class="label">Project title</span
            ><input
              .value=${this.project.title}
              @input=${(e: Event) =>
                this.patchProject(
                  "title",
                  (e.target as HTMLInputElement).value,
                )}
            />
          </div>
          <div class="field">
            <span class="label">Subtitle</span
            ><input
              .value=${this.project.subtitle ?? ""}
              @input=${(e: Event) =>
                this.patchProject(
                  "subtitle",
                  (e.target as HTMLInputElement).value,
                )}
            />
          </div>
          <div class="two">
            <div class="field">
              <span class="label">Theme</span
              ><select
                .value=${this.project.theme_mode}
                @change=${(e: Event) =>
                  this.patchProject(
                    "theme_mode",
                    (e.target as HTMLSelectElement)
                      .value as DesignerProject["theme_mode"],
                  )}
              >
                <option value="auto">auto</option>
                <option value="light">light</option>
                <option value="dark">dark</option>
              </select>
            </div>
            <div class="field">
              <span class="label">Background</span
              ><select
                .value=${this.project.background_style}
                @change=${(e: Event) =>
                  this.patchProject(
                    "background_style",
                    (e.target as HTMLSelectElement)
                      .value as DesignerProject["background_style"],
                  )}
              >
                <option value="aurora">aurora</option>
                <option value="grid">grid</option>
                <option value="flat">flat</option>
              </select>
            </div>
          </div>
          <div class="two">
            <div class="field">
              <span class="label">Aspect ratio</span
              ><input
                .value=${this.project.aspect_ratio}
                @input=${(e: Event) =>
                  this.patchProject(
                    "aspect_ratio",
                    (e.target as HTMLInputElement).value,
                  )}
              />
            </div>
            <div class="field">
              <span class="label">Min height</span
              ><input
                type="number"
                .value=${String(this.project.min_card_height)}
                @input=${(e: Event) =>
                  this.patchProject(
                    "min_card_height",
                    Number((e.target as HTMLInputElement).value || 0),
                  )}
              />
            </div>
          </div>
          <div class="section">Home Assistant entities</div>
          <div class="bar">
            <button class="primary" @click=${this.connectHa}>
              Refresh entities
            </button>
          </div>
          <div class="status">${this.status}</div>
          <div class="section">Component library</div>
          <div class="lib">
            ${KINDS.map(
              (kind) =>
                html`<button @click=${() => this.addComponent(kind)}>
                  ${kind}
                </button>`,
            )}
          </div>
        </div>

        <div class="panel">
          <div class="bar">
            <button @click=${this.addConnection}>Add connection</button
            ><button @click=${this.reset}>New project</button>
          </div>
          <div class="canvas-wrap">
            <div
              class="canvas"
              @pointerdown=${() => {
                this.selectedId = undefined;
              }}
            >
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                ${this.project.links.map((link) => this.renderLink(link))}
              </svg>
              ${this.project.components.map((component) =>
                this.renderComponent(component),
              )}
            </div>
          </div>
          <div class="muted">
            Drag components freely. Connections auto-route from source to target
            components and update live while moving.
          </div>
        </div>

        <div class="panel right">
          <div class="section">Inspector</div>
          ${selected
            ? this.renderInspector(selected)
            : html`<div class="muted">
                Select a component to edit labels, dimensions, state entity and
                metrics.
              </div>`}
          <div class="section">Connections</div>
          <div class="list">
            ${this.project.links.map((link, i) =>
              this.renderConnection(link, i),
            )}
          </div>
          <div class="section">Live preview</div>
          ${this.previewError
            ? html`<div class="status">${this.previewError}</div>`
            : nothing}
          <phac-visulizer-card></phac-visulizer-card>
          <div class="section">Export</div>
          <div class="bar">
            <button @click=${() => this.copy(json, "JSON copied")}>
              Copy JSON</button
            ><button @click=${() => this.copy(yaml, "YAML copied")}>
              Copy YAML
            </button>
          </div>
          ${this.exportStatus
            ? html`<div class="status">${this.exportStatus}</div>`
            : nothing}
          <div class="field">
            <span class="label">JSON</span
            ><textarea readonly .value=${json}></textarea>
          </div>
          <div class="field">
            <span class="label">YAML</span
            ><textarea readonly .value=${yaml}></textarea>
          </div>
        </div>

        <datalist id="designer-entities">
          ${this.entityIds.map((id) => html`<option value=${id}></option>`)}
        </datalist>
      </div>
    `;
  }

  private renderLink(link: DesignerProject["links"][number]) {
    const from = this.project.components.find((c) => c.id === link.from);
    const to = this.project.components.find((c) => c.id === link.to);
    if (!from || !to) return nothing;
    const color =
      link.medium === "hot"
        ? "#ff7043"
        : link.medium === "cold"
          ? "#35b7ff"
          : link.medium === "mixed"
            ? "#9d5cff"
            : "#8ea0b8";
    return svg`<path class="wire" d=${roundedPath(routeBetweenComponents(from, to))} stroke=${color}></path>`;
  }

  private renderComponent(component: ComponentConfig) {
    return html`<div
      class=${classMap({ comp: true, sel: this.selectedId === component.id })}
      style=${`left:${component.x}%;top:${component.y}%;width:${component.width}%;height:${component.height}%;`}
      @pointerdown=${(e: PointerEvent) => this.startDrag(component.id, e)}
    >
      <div class="ct">${component.label}</div>
      ${component.subtitle
        ? html`<div class="cs">${component.subtitle}</div>`
        : nothing}
      ${component.metrics?.length
        ? html`<div class="chips">
            ${component.metrics.map(
              (m) => html`<span class="chip">${m.label}</span>`,
            )}
          </div>`
        : html`<div class="metric">${component.kind}</div>`}
    </div>`;
  }

  private renderInspector(component: ComponentConfig) {
    return html`
      <div class="field">
        <span class="label">Label</span
        ><input
          .value=${component.label}
          @input=${(e: Event) =>
            this.patchComponent(component.id, {
              label: (e.target as HTMLInputElement).value,
            })}
        />
      </div>
      <div class="field">
        <span class="label">Subtitle</span
        ><input
          .value=${component.subtitle ?? ""}
          @input=${(e: Event) =>
            this.patchComponent(component.id, {
              subtitle: (e.target as HTMLInputElement).value,
            })}
        />
      </div>
      <div class="two">
        <div class="field">
          <span class="label">Kind</span
          ><select
            .value=${component.kind}
            @change=${(e: Event) =>
              this.patchComponent(component.id, {
                kind: (e.target as HTMLSelectElement).value as ComponentKind,
              })}
          >
            ${KINDS.map((kind) => html`<option value=${kind}>${kind}</option>`)}
          </select>
        </div>
        <div class="field">
          <span class="label">Accent</span
          ><select
            .value=${component.accent ?? "neutral"}
            @change=${(e: Event) =>
              this.patchComponent(component.id, {
                accent: (e.target as HTMLSelectElement).value as MediaTone,
              })}
          >
            ${TONES.map((tone) => html`<option value=${tone}>${tone}</option>`)}
          </select>
        </div>
      </div>
      <div class="two">
        <div class="field">
          <span class="label">X</span
          ><input
            type="number"
            .value=${String(component.x)}
            @input=${(e: Event) =>
              this.patchComponent(component.id, {
                x: Number((e.target as HTMLInputElement).value || 0),
              })}
          />
        </div>
        <div class="field">
          <span class="label">Y</span
          ><input
            type="number"
            .value=${String(component.y)}
            @input=${(e: Event) =>
              this.patchComponent(component.id, {
                y: Number((e.target as HTMLInputElement).value || 0),
              })}
          />
        </div>
      </div>
      <div class="two">
        <div class="field">
          <span class="label">Width</span
          ><input
            type="number"
            .value=${String(component.width)}
            @input=${(e: Event) =>
              this.patchComponent(component.id, {
                width: Number((e.target as HTMLInputElement).value || 0),
              })}
          />
        </div>
        <div class="field">
          <span class="label">Height</span
          ><input
            type="number"
            .value=${String(component.height)}
            @input=${(e: Event) =>
              this.patchComponent(component.id, {
                height: Number((e.target as HTMLInputElement).value || 0),
              })}
          />
        </div>
      </div>
      <div class="field">
        <span class="label">State entity</span
        ><input
          list="designer-entities"
          .value=${component.state_entity ?? ""}
          @input=${(e: Event) =>
            this.patchComponent(component.id, {
              state_entity: (e.target as HTMLInputElement).value,
            })}
        />
      </div>
      <div class="section">Metrics</div>
      ${(component.metrics ?? []).map(
        (metric, i) =>
          html`<div class="card">
            <div class="two">
              <div class="field">
                <span class="label">Label</span
                ><input
                  .value=${metric.label}
                  @input=${(e: Event) =>
                    this.patchMetric(
                      component.id,
                      i,
                      "label",
                      (e.target as HTMLInputElement).value,
                    )}
                />
              </div>
              <div class="field">
                <span class="label">Entity</span
                ><input
                  list="designer-entities"
                  .value=${metric.entity}
                  @input=${(e: Event) =>
                    this.patchMetric(
                      component.id,
                      i,
                      "entity",
                      (e.target as HTMLInputElement).value,
                    )}
                />
              </div>
            </div>
            <div class="two">
              <div class="field">
                <span class="label">Unit</span
                ><input
                  .value=${metric.unit ?? ""}
                  @input=${(e: Event) =>
                    this.patchMetric(
                      component.id,
                      i,
                      "unit",
                      (e.target as HTMLInputElement).value,
                    )}
                />
              </div>
              <div class="field">
                <span class="label">Precision</span
                ><input
                  type="number"
                  .value=${String(metric.precision ?? 0)}
                  @input=${(e: Event) =>
                    this.patchMetric(
                      component.id,
                      i,
                      "precision",
                      Number((e.target as HTMLInputElement).value || 0),
                    )}
                />
              </div>
            </div>
            <button @click=${() => this.removeMetric(component.id, i)}>
              Remove metric
            </button>
          </div>`,
      )}
      <div class="bar">
        <button @click=${() => this.addMetric(component.id)}>Add metric</button
        ><button @click=${() => this.removeComponent(component.id)}>
          Remove component
        </button>
      </div>
    `;
  }

  private renderConnection(
    link: DesignerProject["links"][number],
    index: number,
  ) {
    return html`<div class="card">
      <div class="two">
        <div class="field">
          <span class="label">From</span
          ><select
            .value=${link.from}
            @change=${(e: Event) =>
              this.patchLink(index, {
                from: (e.target as HTMLSelectElement).value,
              })}
          >
            ${this.project.components.map(
              (c) => html`<option value=${c.id}>${c.label}</option>`,
            )}
          </select>
        </div>
        <div class="field">
          <span class="label">To</span
          ><select
            .value=${link.to}
            @change=${(e: Event) =>
              this.patchLink(index, {
                to: (e.target as HTMLSelectElement).value,
              })}
          >
            ${this.project.components.map(
              (c) => html`<option value=${c.id}>${c.label}</option>`,
            )}
          </select>
        </div>
      </div>
      <div class="two">
        <div class="field">
          <span class="label">Medium</span
          ><select
            .value=${link.medium}
            @change=${(e: Event) =>
              this.patchLink(index, {
                medium: (e.target as HTMLSelectElement).value as MediaTone,
              })}
          >
            ${TONES.map((t) => html`<option value=${t}>${t}</option>`)}
          </select>
        </div>
        <div class="field">
          <span class="label">Direction</span
          ><select
            .value=${link.direction ?? "forward"}
            @change=${(e: Event) =>
              this.patchLink(index, {
                direction: (e.target as HTMLSelectElement).value as
                  | "forward"
                  | "reverse",
              })}
          >
            <option value="forward">forward</option>
            <option value="reverse">reverse</option>
          </select>
        </div>
      </div>
      <div class="two">
        <div class="field">
          <span class="label">Binding entity</span
          ><input
            list="designer-entities"
            .value=${link.binding_entity ?? ""}
            @input=${(e: Event) =>
              this.patchLink(index, {
                binding_entity: (e.target as HTMLInputElement).value,
              })}
          />
        </div>
        <div class="field">
          <span class="label">Flow entity</span
          ><input
            list="designer-entities"
            .value=${link.flow_entity ?? ""}
            @input=${(e: Event) =>
              this.patchLink(index, {
                flow_entity: (e.target as HTMLInputElement).value,
              })}
          />
        </div>
      </div>
      <button @click=${() => this.removeConnection(index)}>
        Remove connection
      </button>
    </div>`;
  }

  private patchProject<K extends keyof DesignerProject & string>(
    key: K,
    value: DesignerProject[K],
  ) {
    this.project = { ...this.project, [key]: value };
  }

  private addComponent(kind: ComponentKind) {
    const component = createComponent(kind, this.project.components.length);
    this.project = {
      ...this.project,
      components: [...this.project.components, component],
    };
    this.selectedId = component.id;
  }

  private patchComponent(id: string, patch: Partial<ComponentConfig>) {
    this.project = {
      ...this.project,
      components: this.project.components.map((c) =>
        c.id === id ? { ...c, ...patch } : c,
      ),
    };
  }

  private removeComponent(id: string) {
    this.project = {
      ...this.project,
      components: this.project.components.filter((c) => c.id !== id),
      links: this.project.links.filter((l) => l.from !== id && l.to !== id),
    };
    if (this.selectedId === id) this.selectedId = undefined;
  }

  private addMetric(id: string) {
    this.project = {
      ...this.project,
      components: this.project.components.map((c) =>
        c.id === id
          ? {
              ...c,
              metrics: [
                ...(c.metrics ?? []),
                { label: "Metric", entity: "sensor.example", precision: 1 },
              ],
            }
          : c,
      ),
    };
  }

  private patchMetric(
    id: string,
    index: number,
    key: "label" | "entity" | "unit" | "precision",
    value: string | number,
  ) {
    this.project = {
      ...this.project,
      components: this.project.components.map((c) => {
        if (c.id !== id) return c;
        const metrics = [...(c.metrics ?? [])];
        const metric = metrics[index];
        if (!metric) return c;
        metrics[index] = { ...metric, [key]: value };
        return { ...c, metrics };
      }),
    };
  }

  private removeMetric(id: string, index: number) {
    this.project = {
      ...this.project,
      components: this.project.components.map((c) =>
        c.id === id
          ? { ...c, metrics: (c.metrics ?? []).filter((_, i) => i !== index) }
          : c,
      ),
    };
  }

  private addConnection = () => {
    if (this.project.components.length < 2) {
      this.exportStatus = "Add at least two components first.";
      return;
    }
    const [from, to] = this.project.components;
    this.project = {
      ...this.project,
      links: [
        ...this.project.links,
        {
          id: `connection_${this.project.links.length + 1}`,
          from: from.id,
          to: to.id,
          medium: "hot",
          width: 1.2,
          direction: "forward",
        },
      ],
    };
  };

  private patchLink(
    index: number,
    patch: Partial<DesignerProject["links"][number]>,
  ) {
    this.project = {
      ...this.project,
      links: this.project.links.map((l, i) =>
        i === index ? { ...l, ...patch } : l,
      ),
    };
  }

  private removeConnection(index: number) {
    this.project = {
      ...this.project,
      links: this.project.links.filter((_, i) => i !== index),
    };
  }

  private reset = () => {
    this.project = createEmptyProject();
    this.selectedId = undefined;
    this.exportStatus = "";
    this.previewError = "";
  };

  private startDrag(id: string, event: PointerEvent) {
    event.stopPropagation();
    const component = this.project.components.find((c) => c.id === id);
    const canvas = this.canvas;
    if (!component || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    this.selectedId = id;
    this.drag = {
      id,
      dx: ((event.clientX - rect.left) / rect.width) * 100 - component.x,
      dy: ((event.clientY - rect.top) / rect.height) * 100 - component.y,
    };
  }

  private onMove = (event: PointerEvent) => {
    if (!this.drag || !this.canvas) return;
    const component = this.project.components.find(
      (c) => c.id === this.drag?.id,
    );
    if (!component) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100 - this.drag.dx;
    const y = ((event.clientY - rect.top) / rect.height) * 100 - this.drag.dy;
    this.patchComponent(component.id, {
      x: Math.max(0, Math.min(100 - component.width, Number(x.toFixed(2)))),
      y: Math.max(0, Math.min(100 - component.height, Number(y.toFixed(2)))),
    });
  };

  private onUp = () => {
    this.drag = undefined;
  };

  private async connectHa() {
    this.status = "Loading entities from Home Assistant...";
    try {
      const baseUrl =
        typeof window !== "undefined" && window.location.href.endsWith("/")
          ? window.location.href
          : `${window.location.href}/`;
      const response = await fetch(new URL("api/states", baseUrl), {
        credentials: "include",
        cache: "no-store",
      });
      if (!response.ok)
        throw new Error(`Home Assistant responded with ${response.status}.`);
      const states = (await response.json()) as Array<{
        entity_id: string;
        state: string;
        attributes: Record<string, unknown>;
      }>;
      this.fetchedStates = Object.fromEntries(
        states.map((entry) => [entry.entity_id, entry]),
      );
      this.entityIds = states.map((entry) => entry.entity_id).sort();
      this.status = `Connected: ${states.length} entities loaded`;
    } catch (error) {
      this.status = error instanceof Error ? error.message : String(error);
    }
  }

  private safeConfig() {
    try {
      this.previewError = "";
      return buildCardConfigFromProject(this.project);
    } catch (error) {
      this.previewError =
        error instanceof Error ? error.message : String(error);
      return undefined;
    }
  }

  private syncPreview() {
    const config = this.safeConfig();
    if (!this.preview || !config) return;
    try {
      this.preview.setConfig(config);
      this.preview.hass = {
        states: this.fetchedStates,
        language: "en",
        locale: { language: "en" },
      };
    } catch (error) {
      this.previewError =
        error instanceof Error ? error.message : String(error);
    }
  }

  private async copy(text: string, message: string) {
    try {
      await navigator.clipboard.writeText(text);
      this.exportStatus = message;
    } catch {
      this.exportStatus = "Clipboard access failed.";
    }
  }
}
