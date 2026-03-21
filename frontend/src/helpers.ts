import {
  DEFAULT_ASPECT_RATIO,
  DEFAULT_BACKGROUND_STYLE,
  DEFAULT_MIN_CARD_HEIGHT,
  DEFAULT_PRESET,
} from "./const";
import { localize } from "./localization";
import { getPresetDefinition, getPresetStub } from "./presets";
import type {
  ComponentConfig,
  ComponentMetricConfig,
  ConnectionConfig,
  DiagramAnnotation,
  DiagramPoint,
  EntityBindingConfig,
  FlowBindingConfig,
  HassEntity,
  HeaderBadgeConfig,
  HomeAssistant,
  NormalizedPHACCardConfig,
  PHACCardConfig,
  ResolvedBinding,
} from "./types";

const asObject = (value: unknown, label: string): Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`);
  }

  return value as Record<string, unknown>;
};

const asString = (
  value: unknown,
  label: string,
  { required = false }: { required?: boolean } = {},
): string | undefined => {
  if (value === undefined || value === null || value === "") {
    if (required) {
      throw new Error(`${label} is required.`);
    }
    return undefined;
  }

  if (typeof value !== "string") {
    throw new Error(`${label} must be a string.`);
  }

  return value;
};

const asNumber = (
  value: unknown,
  label: string,
  { required = false }: { required?: boolean } = {},
): number | undefined => {
  if (value === undefined || value === null || value === "") {
    if (required) {
      throw new Error(`${label} is required.`);
    }
    return undefined;
  }

  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new Error(`${label} must be a number.`);
  }

  return value;
};

const asBoolean = (value: unknown, fallback: boolean): boolean =>
  typeof value === "boolean" ? value : fallback;

const validateEnum = <T extends string>(
  value: unknown,
  label: string,
  allowed: readonly T[],
  fallback: T,
): T => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  if (typeof value !== "string" || !allowed.includes(value as T)) {
    throw new Error(`${label} must be one of: ${allowed.join(", ")}.`);
  }

  return value as T;
};

const ensureArray = <T>(
  value: unknown,
  label: string,
  mapper: (item: unknown, index: number) => T,
): T[] => {
  if (value === undefined || value === null) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw new Error(`${label} must be an array.`);
  }

  return value.map(mapper);
};

const validatePoint = (value: unknown, index: number): DiagramPoint => {
  const point = asObject(value, `point[${index}]`);

  return {
    x: asNumber(point.x, `point[${index}].x`, { required: true })!,
    y: asNumber(point.y, `point[${index}].y`, { required: true })!,
  };
};

const validateBinding = (
  value: unknown,
  label: string,
): EntityBindingConfig | undefined => {
  if (value === undefined || value === null) {
    return undefined;
  }

  const binding = asObject(value, label);
  const thresholds =
    binding.thresholds === undefined
      ? undefined
      : {
          warning: asNumber(
            asObject(binding.thresholds, `${label}.thresholds`).warning,
            `${label}.thresholds.warning`,
          ),
          critical: asNumber(
            asObject(binding.thresholds, `${label}.thresholds`).critical,
            `${label}.thresholds.critical`,
          ),
        };

  return {
    entity: asString(binding.entity, `${label}.entity`, { required: true })!,
    attribute: asString(binding.attribute, `${label}.attribute`),
    label: asString(binding.label, `${label}.label`),
    unit: asString(binding.unit, `${label}.unit`),
    precision: asNumber(binding.precision, `${label}.precision`),
    thresholds,
    unavailable_label: asString(
      binding.unavailable_label,
      `${label}.unavailable_label`,
    ),
  };
};

const validateMetric = (
  value: unknown,
  index: number,
  label: string,
): ComponentMetricConfig => {
  const binding = validateBinding(value, `${label}[${index}]`);

  if (!binding?.label) {
    throw new Error(`${label}[${index}].label is required.`);
  }

  return {
    ...binding,
    label: binding.label,
  };
};

const validateFlowBinding = (
  value: unknown,
  label: string,
): FlowBindingConfig | undefined => {
  if (value === undefined || value === null) {
    return undefined;
  }

  const flow = asObject(value, label);

  return {
    entity: asString(flow.entity, `${label}.entity`),
    attribute: asString(flow.attribute, `${label}.attribute`),
    active_states: ensureArray(
      flow.active_states,
      `${label}.active_states`,
      (item, index) =>
        asString(item, `${label}.active_states[${index}]`, { required: true })!,
    ),
    active_above: asNumber(flow.active_above, `${label}.active_above`),
    direction: validateEnum(
      flow.direction,
      `${label}.direction`,
      ["forward", "reverse"] as const,
      "forward",
    ),
  };
};

const validateComponent = (value: unknown, index: number): ComponentConfig => {
  const component = asObject(value, `components[${index}]`);

  return {
    id: asString(component.id, `components[${index}].id`, { required: true })!,
    kind: validateEnum(
      component.kind,
      `components[${index}].kind`,
      [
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
      ] as const,
      "block",
    ),
    x: asNumber(component.x, `components[${index}].x`, { required: true })!,
    y: asNumber(component.y, `components[${index}].y`, { required: true })!,
    width: asNumber(component.width, `components[${index}].width`, {
      required: true,
    })!,
    height: asNumber(component.height, `components[${index}].height`, {
      required: true,
    })!,
    label: asString(component.label, `components[${index}].label`, {
      required: true,
    })!,
    subtitle: asString(component.subtitle, `components[${index}].subtitle`),
    accent: validateEnum(
      component.accent,
      `components[${index}].accent`,
      ["hot", "cold", "mixed", "neutral"] as const,
      "neutral",
    ),
    state_entity: asString(
      component.state_entity,
      `components[${index}].state_entity`,
    ),
    metrics: ensureArray(
      component.metrics,
      `components[${index}].metrics`,
      (item, metricIndex) =>
        validateMetric(item, metricIndex, `components[${index}].metrics`),
    ),
    primary: validateBinding(component.primary, `components[${index}].primary`),
    secondary: validateBinding(
      component.secondary,
      `components[${index}].secondary`,
    ),
    tertiary: validateBinding(
      component.tertiary,
      `components[${index}].tertiary`,
    ),
    rotation: asNumber(component.rotation, `components[${index}].rotation`),
  };
};

const validateConnection = (
  value: unknown,
  index: number,
): ConnectionConfig => {
  const connection = asObject(value, `connections[${index}]`);
  const points = ensureArray(
    connection.points,
    `connections[${index}].points`,
    validatePoint,
  );

  if (points.length < 2) {
    throw new Error(
      `connections[${index}].points must contain at least 2 points.`,
    );
  }

  return {
    id: asString(connection.id, `connections[${index}].id`, {
      required: true,
    })!,
    points,
    medium: validateEnum(
      connection.medium,
      `connections[${index}].medium`,
      ["hot", "cold", "mixed", "neutral"] as const,
      "neutral",
    ),
    width: asNumber(connection.width, `connections[${index}].width`) ?? 1.1,
    label: asString(connection.label, `connections[${index}].label`),
    binding: validateBinding(
      connection.binding,
      `connections[${index}].binding`,
    ),
    flow: validateFlowBinding(connection.flow, `connections[${index}].flow`),
  };
};

const validateAnnotation = (
  value: unknown,
  index: number,
): DiagramAnnotation => {
  const annotation = asObject(value, `annotations[${index}]`);

  return {
    id: asString(annotation.id, `annotations[${index}].id`, {
      required: true,
    })!,
    x: asNumber(annotation.x, `annotations[${index}].x`, { required: true })!,
    y: asNumber(annotation.y, `annotations[${index}].y`, { required: true })!,
    text: asString(annotation.text, `annotations[${index}].text`),
    binding: validateBinding(
      annotation.binding,
      `annotations[${index}].binding`,
    ),
    tone: validateEnum(
      annotation.tone,
      `annotations[${index}].tone`,
      ["hot", "cold", "mixed", "neutral"] as const,
      "neutral",
    ),
    align: validateEnum(
      annotation.align,
      `annotations[${index}].align`,
      ["start", "middle", "end"] as const,
      "start",
    ),
  };
};

const validateHeaderBadge = (
  value: unknown,
  index: number,
): HeaderBadgeConfig => {
  const badge = asObject(value, `header_badges[${index}]`);

  return {
    id: asString(badge.id, `header_badges[${index}].id`, { required: true })!,
    label: asString(badge.label, `header_badges[${index}].label`, {
      required: true,
    })!,
    tone: validateEnum(
      badge.tone,
      `header_badges[${index}].tone`,
      ["hot", "cold", "mixed", "neutral"] as const,
      "neutral",
    ),
    binding: validateBinding(badge.binding, `header_badges[${index}].binding`)!,
  };
};

export const normalizeConfig = (
  rawConfig: PHACCardConfig,
): NormalizedPHACCardConfig => {
  if (!rawConfig || typeof rawConfig !== "object") {
    throw new Error("Card configuration must be an object.");
  }

  if (!rawConfig.type) {
    throw new Error("Missing Lovelace card type.");
  }

  const preset = validateEnum(
    rawConfig.preset,
    "preset",
    [
      "heat_pump_hybrid",
      "buffer_core",
      "oil_boiler_classic",
      "gas_condensing",
      "pellet_buffer",
      "logwood_pellet_hybrid",
      "custom",
    ] as const,
    DEFAULT_PRESET,
  );
  const presetDefinition =
    preset === "custom" ? undefined : getPresetDefinition(preset);

  const components = ensureArray(
    rawConfig.components,
    "components",
    validateComponent,
  );
  const connections = ensureArray(
    rawConfig.connections,
    "connections",
    validateConnection,
  );
  const annotations = ensureArray(
    rawConfig.annotations,
    "annotations",
    validateAnnotation,
  );
  const headerBadges = ensureArray(
    rawConfig.header_badges,
    "header_badges",
    validateHeaderBadge,
  );

  const mergedComponents =
    components.length > 0 ? components : (presetDefinition?.components ?? []);
  const mergedConnections =
    connections.length > 0
      ? connections
      : (presetDefinition?.connections ?? []);
  const mergedAnnotations =
    annotations.length > 0
      ? annotations
      : (presetDefinition?.annotations ?? []);
  const mergedHeaderBadges =
    headerBadges.length > 0
      ? headerBadges
      : (presetDefinition?.header_badges ?? []);

  if (mergedComponents.length === 0) {
    throw new Error(localize("componentsRequired", rawConfig.language));
  }

  if (mergedConnections.length === 0) {
    throw new Error(localize("connectionsRequired", rawConfig.language));
  }

  return {
    ...rawConfig,
    preset,
    title: rawConfig.title ?? presetDefinition?.title,
    subtitle: rawConfig.subtitle ?? presetDefinition?.subtitle,
    language: validateEnum(
      rawConfig.language,
      "language",
      ["system", "en", "de"] as const,
      "system",
    ),
    theme_mode: validateEnum(
      rawConfig.theme_mode,
      "theme_mode",
      ["auto", "light", "dark"] as const,
      "auto",
    ),
    aspect_ratio:
      asString(rawConfig.aspect_ratio, "aspect_ratio") ?? DEFAULT_ASPECT_RATIO,
    min_card_height:
      asNumber(rawConfig.min_card_height, "min_card_height") ??
      DEFAULT_MIN_CARD_HEIGHT,
    background_style: validateEnum(
      rawConfig.background_style,
      "background_style",
      ["aurora", "grid", "flat"] as const,
      DEFAULT_BACKGROUND_STYLE,
    ),
    flow_animation: asBoolean(rawConfig.flow_animation, true),
    show_legend: asBoolean(rawConfig.show_legend, true),
    components: mergedComponents,
    connections: mergedConnections,
    annotations: mergedAnnotations,
    header_badges: mergedHeaderBadges,
  };
};

export const getStubConfig = (): PHACCardConfig => ({
  type: "custom:phac-visulizer-card",
  ...getPresetStub(DEFAULT_PRESET as Exclude<typeof DEFAULT_PRESET, "custom">),
  language: "system",
  theme_mode: "auto",
  background_style: DEFAULT_BACKGROUND_STYLE,
  aspect_ratio: DEFAULT_ASPECT_RATIO,
  min_card_height: DEFAULT_MIN_CARD_HEIGHT,
  flow_animation: true,
  show_legend: true,
});

const readBindingValue = (
  entity: HassEntity,
  binding: EntityBindingConfig,
): unknown => {
  if (binding.attribute) {
    return entity.attributes[binding.attribute];
  }

  return entity.state;
};

const toNumber = (value: unknown): number | undefined => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  return undefined;
};

export const resolveBinding = (
  hass: HomeAssistant | undefined,
  binding: EntityBindingConfig | undefined,
  language: PHACCardConfig["language"],
): ResolvedBinding | undefined => {
  if (!binding) {
    return undefined;
  }

  const entity = hass?.states[binding.entity];

  if (!entity) {
    return {
      text: binding.unavailable_label ?? localize("missingEntity", language),
      raw: undefined,
      status: "missing",
      severity: "warning",
    };
  }

  const value = readBindingValue(entity, binding);

  if (value === "unavailable") {
    return {
      text:
        binding.unavailable_label ?? localize("unavailable", language, hass),
      raw: value,
      status: "unavailable",
      severity: "warning",
    };
  }

  if (
    value === "unknown" ||
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return {
      text: binding.unavailable_label ?? localize("unknown", language, hass),
      raw: value,
      status: "unknown",
      severity: "warning",
    };
  }

  const numeric = toNumber(value);
  const unit =
    binding.unit?.replace("degC", "°C") ??
    (typeof entity.attributes.unit_of_measurement === "string"
      ? entity.attributes.unit_of_measurement
      : undefined);

  let text = String(value);

  if (numeric !== undefined) {
    const precision = binding.precision ?? 0;
    text = `${numeric.toFixed(precision)}${unit ? ` ${unit.replace("degC", "°C")}` : ""}`;
  }

  let severity: ResolvedBinding["severity"] = "normal";

  if (numeric !== undefined && binding.thresholds?.critical !== undefined) {
    severity = numeric >= binding.thresholds.critical ? "critical" : severity;
  }

  if (
    numeric !== undefined &&
    binding.thresholds?.warning !== undefined &&
    severity !== "critical"
  ) {
    severity = numeric >= binding.thresholds.warning ? "warning" : severity;
  }

  return {
    text,
    raw: value,
    numeric,
    unit,
    status: "ok",
    severity,
  };
};

export const isFlowActive = (
  hass: HomeAssistant | undefined,
  flow: FlowBindingConfig | undefined,
): boolean => {
  if (!flow?.entity || !hass) {
    return false;
  }

  const entity = hass.states[flow.entity];

  if (!entity) {
    return false;
  }

  const raw = flow.attribute ? entity.attributes[flow.attribute] : entity.state;
  const numeric = toNumber(raw);

  if (numeric !== undefined && flow.active_above !== undefined) {
    return numeric > flow.active_above;
  }

  if (
    typeof raw === "string" &&
    flow.active_states &&
    flow.active_states.length > 0
  ) {
    return flow.active_states.includes(raw);
  }

  return raw === "on" || raw === true;
};

export const toneColorVar = (tone: string | undefined): string =>
  `var(--phac-${tone ?? "neutral"})`;

export const roundedPath = (points: DiagramPoint[], radius = 1.6): string => {
  if (points.length < 2) {
    return "";
  }

  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let index = 1; index < points.length - 1; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const next = points[index + 1];
    const incomingLength = Math.hypot(
      current.x - previous.x,
      current.y - previous.y,
    );
    const outgoingLength = Math.hypot(next.x - current.x, next.y - current.y);
    const effectiveRadius = Math.min(
      radius,
      incomingLength / 2,
      outgoingLength / 2,
    );

    const startX =
      current.x - ((current.x - previous.x) / incomingLength) * effectiveRadius;
    const startY =
      current.y - ((current.y - previous.y) / incomingLength) * effectiveRadius;
    const endX =
      current.x + ((next.x - current.x) / outgoingLength) * effectiveRadius;
    const endY =
      current.y + ((next.y - current.y) / outgoingLength) * effectiveRadius;

    path += ` L ${startX} ${startY} Q ${current.x} ${current.y} ${endX} ${endY}`;
  }

  const last = points[points.length - 1];
  path += ` L ${last.x} ${last.y}`;

  return path;
};

const collectBinding = (
  binding: EntityBindingConfig | undefined,
  target: Set<string>,
) => {
  if (binding?.entity) {
    target.add(binding.entity);
  }
};

export const collectTrackedEntities = (
  config: NormalizedPHACCardConfig,
): string[] => {
  const entities = new Set<string>();

  for (const component of config.components) {
    if (component.state_entity) {
      entities.add(component.state_entity);
    }
    collectBinding(component.primary, entities);
    collectBinding(component.secondary, entities);
    collectBinding(component.tertiary, entities);
    for (const metric of component.metrics ?? []) {
      collectBinding(metric, entities);
    }
  }

  for (const connection of config.connections) {
    collectBinding(connection.binding, entities);
    if (connection.flow?.entity) {
      entities.add(connection.flow.entity);
    }
  }

  for (const annotation of config.annotations) {
    collectBinding(annotation.binding, entities);
  }

  for (const badge of config.header_badges) {
    collectBinding(badge.binding, entities);
  }

  return [...entities];
};

export const buildEntitySignature = (
  hass: HomeAssistant | undefined,
  entities: string[],
): string => {
  if (!hass) {
    return "missing-hass";
  }

  return entities
    .map((entityId) => {
      const entity = hass.states[entityId];
      if (!entity) {
        return `${entityId}:missing`;
      }

      return `${entityId}:${entity.state}:${JSON.stringify(entity.attributes)}`;
    })
    .join("|");
};

export const toSchemaJson = (config: NormalizedPHACCardConfig): string =>
  JSON.stringify(
    {
      components: config.components,
      connections: config.connections,
      annotations: config.annotations,
      header_badges: config.header_badges,
    },
    null,
    2,
  );

export const parseSchemaJson = (
  source: string,
  baseConfig: PHACCardConfig,
): Pick<
  PHACCardConfig,
  "components" | "connections" | "annotations" | "header_badges" | "preset"
> => {
  const parsed = JSON.parse(source) as Record<string, unknown>;
  const config = normalizeConfig({
    ...baseConfig,
    preset: "custom",
    components: parsed.components as ComponentConfig[] | undefined,
    connections: parsed.connections as ConnectionConfig[] | undefined,
    annotations: parsed.annotations as DiagramAnnotation[] | undefined,
    header_badges: parsed.header_badges as HeaderBadgeConfig[] | undefined,
  });

  return {
    preset: "custom",
    components: config.components,
    connections: config.connections,
    annotations: config.annotations,
    header_badges: config.header_badges,
  };
};
