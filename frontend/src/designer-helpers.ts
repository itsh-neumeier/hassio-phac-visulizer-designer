import { normalizeConfig } from "./helpers";
import type {
  BackgroundStyle,
  ComponentConfig,
  ComponentKind,
  ConnectionConfig,
  DiagramPoint,
  MediaTone,
  PHACCardConfig,
  ThemeMode,
} from "./types";

export interface DesignerConnection {
  id: string;
  from: string;
  to: string;
  medium: MediaTone;
  width: number;
  label?: string;
  binding_entity?: string;
  flow_entity?: string;
  direction?: "forward" | "reverse";
}

export interface DesignerProject {
  title: string;
  subtitle?: string;
  language: "system" | "en" | "de";
  theme_mode: ThemeMode;
  background_style: BackgroundStyle;
  aspect_ratio: string;
  min_card_height: number;
  show_legend: boolean;
  flow_animation: boolean;
  components: ComponentConfig[];
  links: DesignerConnection[];
}

const defaultSizeByKind: Record<
  ComponentKind,
  { width: number; height: number }
> = {
  tank: { width: 18, height: 44 },
  solar: { width: 12, height: 18 },
  heat_pump: { width: 20, height: 22 },
  boiler: { width: 16, height: 20 },
  oil_boiler: { width: 18, height: 22 },
  gas_boiler: { width: 16, height: 20 },
  pellet_boiler: { width: 18, height: 22 },
  log_boiler: { width: 18, height: 22 },
  radiator: { width: 18, height: 14 },
  underfloor: { width: 22, height: 16 },
  manifold: { width: 12, height: 18 },
  hydraulic_separator: { width: 14, height: 28 },
  freshwater_station: { width: 14, height: 18 },
  chimney: { width: 10, height: 18 },
  pump: { width: 12, height: 12 },
  valve: { width: 12, height: 12 },
  block: { width: 16, height: 16 },
  label: { width: 16, height: 8 },
};

export const createEmptyProject = (): DesignerProject => ({
  title: "New SHK scheme",
  subtitle: "Standalone visual designer",
  language: "system",
  theme_mode: "auto",
  background_style: "aurora",
  aspect_ratio: "16 / 9",
  min_card_height: 520,
  show_legend: true,
  flow_animation: true,
  components: [],
  links: [],
});

const titleFromKind = (kind: ComponentKind): string =>
  kind
    .split("_")
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(" ");

export const createComponent = (
  kind: ComponentKind,
  index: number,
): ComponentConfig => {
  const size = defaultSizeByKind[kind];
  const row = Math.floor(index / 3);
  const column = index % 3;

  return {
    id: `${kind}_${index + 1}`,
    kind,
    label: titleFromKind(kind),
    subtitle: "",
    x: 8 + column * 24,
    y: 10 + row * 20,
    width: size.width,
    height: size.height,
    accent:
      kind === "heat_pump" || kind === "underfloor"
        ? "cold"
        : kind === "tank" || kind === "hydraulic_separator"
          ? "mixed"
          : "hot",
    metrics: [],
  };
};

const centerOf = (component: ComponentConfig) => ({
  x: component.x + component.width / 2,
  y: component.y + component.height / 2,
});

export const routeBetweenComponents = (
  source: ComponentConfig,
  target: ComponentConfig,
): DiagramPoint[] => {
  const sourceCenter = centerOf(source);
  const targetCenter = centerOf(target);
  const sourceRight = source.x + source.width;
  const targetLeft = target.x;
  const sourceBottom = source.y + source.height;
  const targetTop = target.y;

  if (
    Math.abs(sourceCenter.x - targetCenter.x) >=
    Math.abs(sourceCenter.y - targetCenter.y)
  ) {
    const startX = sourceCenter.x <= targetCenter.x ? sourceRight : source.x;
    const endX =
      sourceCenter.x <= targetCenter.x ? targetLeft : target.x + target.width;
    const midX = (startX + endX) / 2;

    return [
      { x: startX, y: sourceCenter.y },
      { x: midX, y: sourceCenter.y },
      { x: midX, y: targetCenter.y },
      { x: endX, y: targetCenter.y },
    ];
  }

  const startY = sourceCenter.y <= targetCenter.y ? sourceBottom : source.y;
  const endY =
    sourceCenter.y <= targetCenter.y ? targetTop : target.y + target.height;
  const midY = (startY + endY) / 2;

  return [
    { x: sourceCenter.x, y: startY },
    { x: sourceCenter.x, y: midY },
    { x: targetCenter.x, y: midY },
    { x: targetCenter.x, y: endY },
  ];
};

export const buildCardConfigFromProject = (
  project: DesignerProject,
): PHACCardConfig => {
  const componentMap = new Map(
    project.components.map((component) => [component.id, component]),
  );

  const connections = project.links.reduce<ConnectionConfig[]>((acc, link) => {
    const source = componentMap.get(link.from);
    const target = componentMap.get(link.to);

    if (!source || !target) {
      return acc;
    }

    acc.push({
      id: link.id,
      medium: link.medium,
      width: link.width,
      label: link.label,
      points: routeBetweenComponents(source, target),
      binding: link.binding_entity
        ? {
            entity: link.binding_entity,
            precision: 1,
          }
        : undefined,
      flow: link.flow_entity
        ? {
            entity: link.flow_entity,
            active_states: ["on"],
            direction: link.direction ?? "forward",
          }
        : undefined,
    });

    return acc;
  }, []);

  const config: PHACCardConfig = {
    type: "custom:phac-visulizer-card",
    title: project.title,
    subtitle: project.subtitle,
    language: project.language,
    theme_mode: project.theme_mode,
    background_style: project.background_style,
    aspect_ratio: project.aspect_ratio,
    min_card_height: project.min_card_height,
    show_legend: project.show_legend,
    flow_animation: project.flow_animation,
    preset: "custom",
    components: project.components,
    connections,
    annotations: [],
    header_badges: [],
  };

  return normalizeConfig(config) as PHACCardConfig;
};

const needsQuotes = (value: string): boolean =>
  value === "" || /[:#[\]{},%-]|^\s|\s$/.test(value);

const scalarToYaml = (value: unknown): string => {
  if (value === null || value === undefined) {
    return "null";
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  const text = String(value);
  return needsQuotes(text) ? JSON.stringify(text) : text;
};

export const toYaml = (value: unknown, indent = 0): string => {
  const prefix = " ".repeat(indent);

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (item && typeof item === "object") {
          const inner = toYaml(item, indent + 2);
          const [firstLine, ...rest] = inner.split("\n");
          return `${prefix}- ${firstLine.trimStart()}${rest.length > 0 ? `\n${rest.join("\n")}` : ""}`;
        }

        return `${prefix}- ${scalarToYaml(item)}`;
      })
      .join("\n");
  }

  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .map(([key, entry]) => {
        if (Array.isArray(entry) || (entry && typeof entry === "object")) {
          return `${prefix}${key}:\n${toYaml(entry, indent + 2)}`;
        }

        return `${prefix}${key}: ${scalarToYaml(entry)}`;
      })
      .join("\n");
  }

  return `${prefix}${scalarToYaml(value)}`;
};
