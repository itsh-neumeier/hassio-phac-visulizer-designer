export type LanguageCode = "system" | "en" | "de";
export type ThemeMode = "auto" | "light" | "dark";
export type BackgroundStyle = "aurora" | "grid" | "flat";
export type MediaTone = "hot" | "cold" | "mixed" | "neutral";
export type ComponentKind =
  | "tank"
  | "solar"
  | "heat_pump"
  | "boiler"
  | "oil_boiler"
  | "gas_boiler"
  | "pellet_boiler"
  | "log_boiler"
  | "radiator"
  | "underfloor"
  | "manifold"
  | "hydraulic_separator"
  | "freshwater_station"
  | "chimney"
  | "pump"
  | "valve"
  | "block"
  | "label";
export type PresetId =
  | "heat_pump_hybrid"
  | "buffer_core"
  | "oil_boiler_classic"
  | "gas_condensing"
  | "pellet_buffer"
  | "logwood_pellet_hybrid"
  | "custom";

export interface LovelaceCardConfig {
  type: string;
  [key: string]: unknown;
}

export interface HomeAssistant {
  language?: string;
  locale?: { language?: string };
  states: Record<string, HassEntity>;
}

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

export interface BindingThresholds {
  warning?: number;
  critical?: number;
}

export interface EntityBindingConfig {
  entity: string;
  attribute?: string;
  label?: string;
  unit?: string;
  precision?: number;
  thresholds?: BindingThresholds;
  unavailable_label?: string;
}

export interface ComponentMetricConfig extends EntityBindingConfig {
  label: string;
}

export interface FlowBindingConfig {
  entity?: string;
  attribute?: string;
  active_states?: string[];
  active_above?: number;
  direction?: "forward" | "reverse";
}

export interface DiagramPoint {
  x: number;
  y: number;
}

export interface DiagramAnnotation {
  id: string;
  x: number;
  y: number;
  text?: string;
  binding?: EntityBindingConfig;
  tone?: MediaTone;
  align?: "start" | "middle" | "end";
}

export interface HeaderBadgeConfig {
  id: string;
  label: string;
  binding: EntityBindingConfig;
  tone?: MediaTone;
}

export interface ComponentConfig {
  id: string;
  kind: ComponentKind;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  subtitle?: string;
  accent?: MediaTone;
  state_entity?: string;
  metrics?: ComponentMetricConfig[];
  primary?: EntityBindingConfig;
  secondary?: EntityBindingConfig;
  tertiary?: EntityBindingConfig;
  rotation?: number;
}

export interface ConnectionConfig {
  id: string;
  points: DiagramPoint[];
  medium?: MediaTone;
  width?: number;
  label?: string;
  binding?: EntityBindingConfig;
  flow?: FlowBindingConfig;
}

export interface PHACCardConfig extends LovelaceCardConfig {
  type: string;
  title?: string;
  subtitle?: string;
  language?: LanguageCode;
  theme_mode?: ThemeMode;
  aspect_ratio?: string;
  min_card_height?: number;
  background_style?: BackgroundStyle;
  flow_animation?: boolean;
  show_legend?: boolean;
  preset?: PresetId;
  components?: ComponentConfig[];
  connections?: ConnectionConfig[];
  annotations?: DiagramAnnotation[];
  header_badges?: HeaderBadgeConfig[];
}

export interface NormalizedPHACCardConfig extends Omit<
  PHACCardConfig,
  | "components"
  | "connections"
  | "annotations"
  | "header_badges"
  | "preset"
  | "flow_animation"
  | "show_legend"
  | "background_style"
  | "theme_mode"
  | "language"
  | "aspect_ratio"
  | "min_card_height"
> {
  preset: PresetId;
  language: LanguageCode;
  theme_mode: ThemeMode;
  aspect_ratio: string;
  min_card_height: number;
  background_style: BackgroundStyle;
  flow_animation: boolean;
  show_legend: boolean;
  components: ComponentConfig[];
  connections: ConnectionConfig[];
  annotations: DiagramAnnotation[];
  header_badges: HeaderBadgeConfig[];
}

export interface LocalizedStrings {
  cardTitleFallback: string;
  configInvalid: string;
  configMissing: string;
  configMissingBody: string;
  componentsRequired: string;
  connectionsRequired: string;
  unavailable: string;
  unknown: string;
  missingEntity: string;
  legendHot: string;
  legendCold: string;
  legendMixed: string;
  legendNeutral: string;
  editorTitle: string;
  editorSubtitle: string;
  editorLanguage: string;
  editorTheme: string;
  editorAspectRatio: string;
  editorPreset: string;
  editorComponents: string;
  editorConnections: string;
  editorMetrics: string;
  editorAddComponent: string;
  editorAddConnection: string;
  editorAddMetric: string;
  editorRemove: string;
  editorKind: string;
  editorAccent: string;
  editorMedium: string;
  editorPoints: string;
  editorStateEntity: string;
  editorAdvancedJson: string;
  editorSchema: string;
  editorSchemaHelp: string;
  editorLoadPreset: string;
  editorShowLegend: string;
  editorAnimateFlow: string;
  editorMinHeight: string;
  editorInvalidJson: string;
  editorThemeAuto: string;
  editorThemeLight: string;
  editorThemeDark: string;
  editorLanguageSystem: string;
  editorLanguageEnglish: string;
  editorLanguageGerman: string;
  presetHeatPumpHybrid: string;
  presetBufferCore: string;
  presetOilBoilerClassic: string;
  presetGasCondensing: string;
  presetPelletBuffer: string;
  presetLogwoodPelletHybrid: string;
  presetCustom: string;
}

export interface ResolvedBinding {
  text: string;
  raw: unknown;
  numeric?: number;
  unit?: string;
  status: "ok" | "unknown" | "unavailable" | "missing";
  severity: "normal" | "warning" | "critical";
}
