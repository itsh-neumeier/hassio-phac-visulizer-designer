import type { HomeAssistant, LanguageCode, LocalizedStrings } from "./types";

const translations: Record<
  Exclude<LanguageCode, "system">,
  LocalizedStrings
> = {
  en: {
    cardTitleFallback: "PHAC Visulizer",
    configInvalid: "Invalid card configuration",
    configMissing: "Configuration missing",
    configMissingBody:
      "Add either a supported preset or a custom schema with components and connections.",
    componentsRequired: "At least one component is required.",
    connectionsRequired: "At least one connection is required.",
    unavailable: "Unavailable",
    unknown: "Unknown",
    missingEntity: "Entity missing",
    legendHot: "Heating circuit",
    legendCold: "Cooling / return",
    legendMixed: "Mixed / transfer",
    legendNeutral: "Auxiliary",
    editorTitle: "Title",
    editorSubtitle: "Subtitle",
    editorLanguage: "Language",
    editorTheme: "Theme mode",
    editorAspectRatio: "Aspect ratio",
    editorPreset: "Preset",
    editorComponents: "Components",
    editorConnections: "Connections",
    editorMetrics: "Metrics",
    editorAddComponent: "Add component",
    editorAddConnection: "Add connection",
    editorAddMetric: "Add metric",
    editorRemove: "Remove",
    editorKind: "Kind",
    editorAccent: "Accent",
    editorMedium: "Medium",
    editorPoints: "Points",
    editorStateEntity: "State entity",
    editorAdvancedJson: "Advanced JSON fallback",
    editorSchema: "Advanced schema JSON",
    editorSchemaHelp:
      "Edit components, connections, annotations and header_badges as JSON. The editor only saves valid schemas.",
    editorLoadPreset: "Load preset schema",
    editorShowLegend: "Show legend",
    editorAnimateFlow: "Animate flow",
    editorMinHeight: "Minimum height",
    editorInvalidJson: "JSON could not be parsed or failed validation.",
    editorThemeAuto: "Auto",
    editorThemeLight: "Light",
    editorThemeDark: "Dark",
    editorLanguageSystem: "System",
    editorLanguageEnglish: "English",
    editorLanguageGerman: "German",
    presetHeatPumpHybrid: "Solar + heat pump hybrid",
    presetBufferCore: "Buffer core",
    presetOilBoilerClassic: "Oil boiler + DHW + radiator loop",
    presetGasCondensing: "Gas condensing + hydraulic separator",
    presetPelletBuffer: "Pellet boiler + buffer + underfloor heating",
    presetLogwoodPelletHybrid: "Log wood + pellet hybrid boiler plant",
    presetCustom: "Custom schema",
  },
  de: {
    cardTitleFallback: "PHAC Visulizer",
    configInvalid: "Ungueltige Kartenkonfiguration",
    configMissing: "Konfiguration fehlt",
    configMissingBody:
      "Bitte ein unterstuetztes Preset oder ein eigenes Schema mit Komponenten und Verbindungen angeben.",
    componentsRequired: "Mindestens eine Komponente ist erforderlich.",
    connectionsRequired: "Mindestens eine Verbindung ist erforderlich.",
    unavailable: "Nicht verfuegbar",
    unknown: "Unbekannt",
    missingEntity: "Entity fehlt",
    legendHot: "Heizkreis",
    legendCold: "Kuehlung / Ruecklauf",
    legendMixed: "Mischkreis / Uebergabe",
    legendNeutral: "Hilfskreis",
    editorTitle: "Titel",
    editorSubtitle: "Untertitel",
    editorLanguage: "Sprache",
    editorTheme: "Theme-Modus",
    editorAspectRatio: "Seitenverhaeltnis",
    editorPreset: "Preset",
    editorComponents: "Komponenten",
    editorConnections: "Verbindungen",
    editorMetrics: "Messpunkte",
    editorAddComponent: "Komponente hinzufuegen",
    editorAddConnection: "Verbindung hinzufuegen",
    editorAddMetric: "Messpunkt hinzufuegen",
    editorRemove: "Entfernen",
    editorKind: "Typ",
    editorAccent: "Akzent",
    editorMedium: "Medium",
    editorPoints: "Punkte",
    editorStateEntity: "State-Entity",
    editorAdvancedJson: "Erweitertes JSON als Fallback",
    editorSchema: "Erweitertes Schema-JSON",
    editorSchemaHelp:
      "Komponenten, Verbindungen, Annotationen und header_badges als JSON bearbeiten. Gespeichert werden nur gueltige Schemas.",
    editorLoadPreset: "Preset-Schema laden",
    editorShowLegend: "Legende anzeigen",
    editorAnimateFlow: "Flow animieren",
    editorMinHeight: "Mindesthoehe",
    editorInvalidJson: "JSON konnte nicht gelesen werden oder ist ungueltig.",
    editorThemeAuto: "Auto",
    editorThemeLight: "Hell",
    editorThemeDark: "Dunkel",
    editorLanguageSystem: "System",
    editorLanguageEnglish: "Englisch",
    editorLanguageGerman: "Deutsch",
    presetHeatPumpHybrid: "Solar + Waermepumpen-Hybrid",
    presetBufferCore: "Pufferspeicher kompakt",
    presetOilBoilerClassic: "Oelkessel + Brauchwasser + Heizkreis",
    presetGasCondensing: "Gas-Brennwert + hydraulische Weiche",
    presetPelletBuffer: "Pelletkessel + Puffer + Fussbodenheizung",
    presetLogwoodPelletHybrid: "Scheitholz + Pellet Hybridkessel",
    presetCustom: "Eigenes Schema",
  },
};

export const resolveLanguage = (
  configured: LanguageCode | undefined,
  hass?: HomeAssistant,
): Exclude<LanguageCode, "system"> => {
  if (configured && configured !== "system") {
    return configured;
  }

  const source =
    hass?.language ??
    hass?.locale?.language ??
    (typeof navigator !== "undefined" ? navigator.language : "en");

  return source.toLowerCase().startsWith("de") ? "de" : "en";
};

export const localize = (
  key: keyof LocalizedStrings,
  configured: LanguageCode | undefined,
  hass?: HomeAssistant,
): string => translations[resolveLanguage(configured, hass)][key];
