import type { PresetId } from "./types";

export const CARD_VERSION = "0.3.0";
export const CARD_NAME = "PHAC Visulizer";
export const CARD_DESCRIPTION =
  "Animated SHK/HVAC process schematic card for Home Assistant";
export const CARD_ELEMENT_NAME = "phac-visulizer-card";
export const CARD_EDITOR_NAME = "phac-visulizer-card-editor";
export const CARD_FILE_NAME = "lovelace_phac-visulizer-card.js";
export const DEFAULT_ASPECT_RATIO = "16 / 9";
export const DEFAULT_MIN_CARD_HEIGHT = 420;
export const DEFAULT_GRID_COLUMNS = 12;
export const DEFAULT_GRID_ROWS = 6;
export const DEFAULT_PRESET: PresetId = "heat_pump_hybrid";
export const DEFAULT_BACKGROUND_STYLE = "aurora";
export const SVG_VIEWBOX_WIDTH = 100;
export const SVG_VIEWBOX_HEIGHT = 100;
