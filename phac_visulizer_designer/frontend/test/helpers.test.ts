import { describe, expect, it } from "vitest";
import {
  buildEntitySignature,
  collectTrackedEntities,
  getStubConfig,
  normalizeConfig,
  parseSchemaJson,
} from "../src/helpers";
import {
  buildCardConfigFromProject,
  createComponent,
  createEmptyProject,
  toYaml,
} from "../src/designer-helpers";

describe("normalizeConfig", () => {
  it("hydrates the default preset and tracked entities", () => {
    const config = normalizeConfig(getStubConfig());

    expect(config.components.length).toBeGreaterThan(0);
    expect(config.connections.length).toBeGreaterThan(0);

    const tracked = collectTrackedEntities(config);
    expect(tracked).toContain("sensor.heat_pump_supply");
    expect(tracked).toContain("binary_sensor.heat_pump_active");
  });

  it("rejects an empty custom schema", () => {
    expect(() =>
      normalizeConfig({
        type: "custom:phac-visulizer-card",
        preset: "custom",
        components: [],
        connections: [],
      }),
    ).toThrow();
  });

  it("parses a valid custom schema JSON payload", () => {
    const parsed = parseSchemaJson(
      JSON.stringify({
        components: [
          {
            id: "tank",
            kind: "tank",
            label: "Buffer",
            x: 10,
            y: 10,
            width: 20,
            height: 40,
          },
        ],
        connections: [
          {
            id: "line",
            points: [
              { x: 5, y: 20 },
              { x: 10, y: 20 },
            ],
          },
        ],
      }),
      getStubConfig(),
    );

    expect(parsed.preset).toBe("custom");
    expect(parsed.components?.[0]?.id).toBe("tank");
  });

  it("supports biomass and fossil-fuel presets", () => {
    const pelletConfig = normalizeConfig({
      type: "custom:phac-visulizer-card",
      preset: "pellet_buffer",
    });
    const hybridConfig = normalizeConfig({
      type: "custom:phac-visulizer-card",
      preset: "logwood_pellet_hybrid",
    });

    expect(
      pelletConfig.components.some(
        (component) => component.kind === "pellet_boiler",
      ),
    ).toBe(true);
    expect(
      hybridConfig.components.some(
        (component) => component.kind === "log_boiler",
      ),
    ).toBe(true);
  });

  it("accepts configurable storage metrics arrays", () => {
    const config = normalizeConfig({
      type: "custom:phac-visulizer-card",
      preset: "custom",
      components: [
        {
          id: "buffer",
          kind: "tank",
          label: "Buffer",
          x: 20,
          y: 10,
          width: 18,
          height: 44,
          metrics: [
            {
              entity: "sensor.buffer_top_temp",
              label: "Top",
              precision: 1,
              unit: "degC",
            },
            {
              entity: "sensor.buffer_charge_level",
              label: "Charge",
              precision: 0,
              unit: "%",
            },
          ],
        },
      ],
      connections: [
        {
          id: "line",
          points: [
            { x: 10, y: 20 },
            { x: 20, y: 20 },
          ],
        },
      ],
    });

    expect(config.components[0].metrics).toHaveLength(2);
    expect(config.components[0].metrics?.[1]?.label).toBe("Charge");
  });
});

describe("buildEntitySignature", () => {
  it("captures relevant entity updates", () => {
    const before = buildEntitySignature(
      {
        states: {
          "sensor.test": {
            entity_id: "sensor.test",
            state: "20",
            attributes: { unit_of_measurement: "°C" },
          },
        },
      },
      ["sensor.test"],
    );
    const after = buildEntitySignature(
      {
        states: {
          "sensor.test": {
            entity_id: "sensor.test",
            state: "21",
            attributes: { unit_of_measurement: "°C" },
          },
        },
      },
      ["sensor.test"],
    );

    expect(before).not.toBe(after);
  });
});

describe("designer helpers", () => {
  it("builds a valid card config from a designer project", () => {
    const source = createComponent("oil_boiler", 0);
    const target = createComponent("tank", 1);
    const project = {
      ...createEmptyProject(),
      components: [source, target],
      links: [
        {
          id: "line_1",
          from: source.id,
          to: target.id,
          medium: "hot" as const,
          width: 1.2,
        },
      ],
    };

    const config = buildCardConfigFromProject(project);

    expect(config.preset).toBe("custom");
    expect(config.connections?.[0]?.points.length).toBeGreaterThanOrEqual(2);
  });

  it("serializes card config to yaml text", () => {
    const yaml = toYaml({
      type: "custom:phac-visulizer-card",
      title: "Test",
      components: [{ id: "a" }],
    });

    expect(yaml).toContain("type:");
    expect(yaml).toContain("components:");
  });
});
