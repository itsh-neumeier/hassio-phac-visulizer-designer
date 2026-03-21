import type {
  ComponentConfig,
  ConnectionConfig,
  DiagramAnnotation,
  HeaderBadgeConfig,
  PresetId,
} from "./types";

interface PresetDefinition {
  components: ComponentConfig[];
  connections: ConnectionConfig[];
  annotations: DiagramAnnotation[];
  header_badges: HeaderBadgeConfig[];
  title: string;
  subtitle: string;
}

const heatPumpHybrid: PresetDefinition = {
  title: "Hybrid SHK Flow",
  subtitle: "Solar, buffer, DHW and heat pump in one animated scheme",
  header_badges: [
    {
      id: "supply",
      label: "Supply",
      tone: "hot",
      binding: {
        entity: "sensor.heat_pump_supply",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "return",
      label: "Return",
      tone: "cold",
      binding: {
        entity: "sensor.heat_pump_return",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "cop",
      label: "COP",
      tone: "mixed",
      binding: { entity: "sensor.heat_pump_cop", precision: 2 },
    },
  ],
  components: [
    {
      id: "solar",
      kind: "solar",
      label: "Solar field",
      subtitle: "Collector",
      x: 5,
      y: 10,
      width: 10,
      height: 18,
      accent: "hot",
      primary: {
        entity: "sensor.solar_collector_temp",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "dhw",
      kind: "tank",
      label: "Domestic hot water",
      subtitle: "300 l",
      x: 8,
      y: 56,
      width: 14,
      height: 28,
      accent: "mixed",
      metrics: [
        {
          entity: "sensor.dhw_top_temp",
          label: "Top",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.dhw_bottom_temp",
          label: "Bottom",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.dhw_charge_level",
          label: "Charge",
          precision: 0,
          unit: "%",
        },
      ],
      primary: { entity: "sensor.dhw_top_temp", precision: 1, unit: "degC" },
      secondary: {
        entity: "sensor.dhw_bottom_temp",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "buffer",
      kind: "tank",
      label: "Buffer tank",
      subtitle: "800 l",
      x: 34,
      y: 36,
      width: 18,
      height: 48,
      accent: "mixed",
      metrics: [
        {
          entity: "sensor.buffer_top_temp",
          label: "Top",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.buffer_mid_temp",
          label: "Middle",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.buffer_bottom_temp",
          label: "Bottom",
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
      primary: { entity: "sensor.buffer_top_temp", precision: 1, unit: "degC" },
      secondary: {
        entity: "sensor.buffer_mid_temp",
        precision: 1,
        unit: "degC",
      },
      tertiary: {
        entity: "sensor.buffer_bottom_temp",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "manifold",
      kind: "manifold",
      label: "Hydraulic module",
      subtitle: "Mixing & pump group",
      x: 23,
      y: 27,
      width: 9,
      height: 18,
      accent: "neutral",
      primary: { entity: "sensor.solar_loop_temp", precision: 1, unit: "degC" },
    },
    {
      id: "radiator",
      kind: "radiator",
      label: "Heating circuit",
      subtitle: "Convectors",
      x: 66,
      y: 12,
      width: 16,
      height: 14,
      accent: "hot",
      primary: {
        entity: "sensor.heating_supply_temp",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.heating_return_temp",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "boiler",
      kind: "boiler",
      label: "Boiler",
      subtitle: "Backup heat source",
      x: 74,
      y: 38,
      width: 14,
      height: 22,
      accent: "mixed",
      primary: { entity: "sensor.boiler_temp", precision: 1, unit: "degC" },
    },
    {
      id: "heatpump",
      kind: "heat_pump",
      label: "Heat pump",
      subtitle: "Monoblock",
      x: 73,
      y: 62,
      width: 21,
      height: 24,
      accent: "cold",
      primary: {
        entity: "sensor.heat_pump_supply",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.heat_pump_return",
        precision: 1,
        unit: "degC",
      },
      tertiary: { entity: "sensor.heat_pump_cop", precision: 2 },
    },
  ],
  connections: [
    {
      id: "solar_hot",
      medium: "hot",
      width: 1.2,
      points: [
        { x: 14, y: 17 },
        { x: 30, y: 17 },
        { x: 30, y: 63 },
        { x: 34, y: 63 },
      ],
      flow: {
        entity: "binary_sensor.solar_pump_active",
        active_states: ["on"],
      },
    },
    {
      id: "solar_cold",
      medium: "cold",
      width: 1.2,
      points: [
        { x: 12, y: 27 },
        { x: 24, y: 27 },
        { x: 24, y: 75 },
        { x: 34, y: 75 },
      ],
      flow: {
        entity: "binary_sensor.solar_pump_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "buffer_to_radiator",
      medium: "hot",
      width: 1.4,
      points: [
        { x: 52, y: 44 },
        { x: 60, y: 44 },
        { x: 60, y: 19 },
        { x: 66, y: 19 },
      ],
      binding: {
        entity: "sensor.heating_supply_temp",
        precision: 1,
        unit: "degC",
      },
      flow: {
        entity: "binary_sensor.heating_circuit_active",
        active_states: ["on"],
      },
    },
    {
      id: "radiator_return",
      medium: "cold",
      width: 1.4,
      points: [
        { x: 82, y: 19 },
        { x: 97, y: 19 },
        { x: 97, y: 88 },
        { x: 52, y: 88 },
      ],
      binding: {
        entity: "sensor.heating_return_temp",
        precision: 1,
        unit: "degC",
      },
      flow: {
        entity: "binary_sensor.heating_circuit_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "boiler_supply",
      medium: "hot",
      width: 1.2,
      points: [
        { x: 52, y: 50 },
        { x: 66, y: 50 },
        { x: 66, y: 44 },
        { x: 74, y: 44 },
      ],
      flow: { entity: "binary_sensor.boiler_active", active_states: ["on"] },
    },
    {
      id: "boiler_return",
      medium: "cold",
      width: 1.2,
      points: [
        { x: 74, y: 54 },
        { x: 64, y: 54 },
        { x: 64, y: 72 },
        { x: 52, y: 72 },
      ],
      flow: {
        entity: "binary_sensor.boiler_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "heatpump_supply",
      medium: "hot",
      width: 1.4,
      points: [
        { x: 73, y: 72 },
        { x: 66, y: 72 },
        { x: 66, y: 58 },
        { x: 52, y: 58 },
      ],
      binding: {
        entity: "sensor.heat_pump_supply",
        precision: 1,
        unit: "degC",
      },
      flow: { entity: "binary_sensor.heat_pump_active", active_states: ["on"] },
    },
    {
      id: "heatpump_return",
      medium: "cold",
      width: 1.4,
      points: [
        { x: 52, y: 78 },
        { x: 68, y: 78 },
        { x: 68, y: 84 },
        { x: 73, y: 84 },
      ],
      binding: {
        entity: "sensor.heat_pump_return",
        precision: 1,
        unit: "degC",
      },
      flow: {
        entity: "binary_sensor.heat_pump_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "buffer_to_dhw_hot",
      medium: "hot",
      width: 1.1,
      points: [
        { x: 34, y: 62 },
        { x: 24, y: 62 },
        { x: 24, y: 67 },
        { x: 22, y: 67 },
      ],
      flow: {
        entity: "binary_sensor.dhw_charge_active",
        active_states: ["on"],
      },
    },
    {
      id: "dhw_return",
      medium: "cold",
      width: 1.1,
      points: [
        { x: 22, y: 80 },
        { x: 32, y: 80 },
        { x: 32, y: 72 },
        { x: 34, y: 72 },
      ],
      flow: {
        entity: "binary_sensor.dhw_charge_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
  ],
  annotations: [
    {
      id: "ambient",
      x: 92,
      y: 60,
      text: "Outdoor",
      binding: {
        entity: "sensor.outdoor_temperature",
        precision: 1,
        unit: "degC",
      },
      tone: "cold",
      align: "end",
    },
  ],
};

const bufferCore: PresetDefinition = {
  title: "Buffer overview",
  subtitle: "Compact storage and transfer layout",
  header_badges: [
    {
      id: "buffer_top",
      label: "Buffer top",
      tone: "hot",
      binding: { entity: "sensor.buffer_top_temp", precision: 1, unit: "degC" },
    },
    {
      id: "buffer_bottom",
      label: "Buffer bottom",
      tone: "cold",
      binding: {
        entity: "sensor.buffer_bottom_temp",
        precision: 1,
        unit: "degC",
      },
    },
  ],
  components: [
    {
      id: "buffer",
      kind: "tank",
      label: "Buffer tank",
      subtitle: "Stratified storage",
      x: 38,
      y: 18,
      width: 24,
      height: 58,
      accent: "mixed",
      metrics: [
        {
          entity: "sensor.buffer_top_temp",
          label: "Top",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.buffer_mid_temp",
          label: "Middle",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.buffer_bottom_temp",
          label: "Bottom",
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
      primary: { entity: "sensor.buffer_top_temp", precision: 1, unit: "degC" },
      secondary: {
        entity: "sensor.buffer_mid_temp",
        precision: 1,
        unit: "degC",
      },
      tertiary: {
        entity: "sensor.buffer_bottom_temp",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "source",
      kind: "block",
      label: "Primary source",
      subtitle: "Heat generator",
      x: 10,
      y: 28,
      width: 18,
      height: 18,
      accent: "hot",
      primary: {
        entity: "sensor.primary_supply_temp",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "load",
      kind: "radiator",
      label: "Consumer",
      subtitle: "Heating circuit",
      x: 72,
      y: 28,
      width: 16,
      height: 16,
      accent: "cold",
      primary: {
        entity: "sensor.heating_supply_temp",
        precision: 1,
        unit: "degC",
      },
    },
  ],
  connections: [
    {
      id: "source_supply",
      medium: "hot",
      width: 1.4,
      points: [
        { x: 28, y: 35 },
        { x: 38, y: 35 },
      ],
      flow: {
        entity: "binary_sensor.primary_source_active",
        active_states: ["on"],
      },
    },
    {
      id: "source_return",
      medium: "cold",
      width: 1.4,
      points: [
        { x: 38, y: 55 },
        { x: 28, y: 55 },
      ],
      flow: {
        entity: "binary_sensor.primary_source_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "load_supply",
      medium: "hot",
      width: 1.4,
      points: [
        { x: 62, y: 34 },
        { x: 72, y: 34 },
      ],
      flow: {
        entity: "binary_sensor.heating_circuit_active",
        active_states: ["on"],
      },
    },
    {
      id: "load_return",
      medium: "cold",
      width: 1.4,
      points: [
        { x: 72, y: 46 },
        { x: 62, y: 46 },
      ],
      flow: {
        entity: "binary_sensor.heating_circuit_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
  ],
  annotations: [],
};

const oilBoilerClassic: PresetDefinition = {
  title: "Oil boiler system",
  subtitle: "Classic oil heating with DHW tank and radiator loop",
  header_badges: [
    {
      id: "oil_supply",
      label: "Flow",
      tone: "hot",
      binding: {
        entity: "sensor.oil_boiler_supply",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "oil_return",
      label: "Return",
      tone: "cold",
      binding: {
        entity: "sensor.oil_boiler_return",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "burner_hours",
      label: "Burner h",
      tone: "neutral",
      binding: { entity: "sensor.oil_burner_hours", precision: 0, unit: "h" },
    },
  ],
  components: [
    {
      id: "oil_boiler",
      kind: "oil_boiler",
      label: "Oil boiler",
      subtitle: "Low-temp / condensing",
      x: 8,
      y: 34,
      width: 18,
      height: 22,
      accent: "hot",
      state_entity: "binary_sensor.oil_burner_active",
      primary: {
        entity: "sensor.oil_boiler_supply",
        label: "Flow",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.oil_boiler_return",
        label: "Return",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "chimney",
      kind: "chimney",
      label: "Flue",
      subtitle: "Exhaust path",
      x: 12,
      y: 12,
      width: 8,
      height: 16,
      accent: "neutral",
      primary: {
        entity: "sensor.oil_exhaust_temp",
        label: "Exhaust",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "dhw",
      kind: "tank",
      label: "DHW tank",
      subtitle: "Indirect cylinder",
      x: 34,
      y: 22,
      width: 16,
      height: 48,
      accent: "mixed",
      metrics: [
        {
          entity: "sensor.dhw_top_temp",
          label: "Top",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.dhw_mid_temp",
          label: "Middle",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.dhw_bottom_temp",
          label: "Bottom",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.dhw_charge_level",
          label: "Charge",
          precision: 0,
          unit: "%",
        },
      ],
      primary: {
        entity: "sensor.dhw_top_temp",
        label: "Top",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.dhw_bottom_temp",
        label: "Bottom",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "manifold",
      kind: "manifold",
      label: "Pump group",
      subtitle: "Mixer + circulation",
      x: 56,
      y: 36,
      width: 11,
      height: 18,
      accent: "neutral",
      primary: {
        entity: "sensor.heating_supply_temp",
        label: "Flow",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "radiator",
      kind: "radiator",
      label: "Radiator circuit",
      subtitle: "High-temp heating",
      x: 74,
      y: 22,
      width: 18,
      height: 16,
      accent: "hot",
      state_entity: "binary_sensor.heating_circuit_active",
      primary: {
        entity: "sensor.heating_supply_temp",
        label: "Flow",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.heating_return_temp",
        label: "Return",
        precision: 1,
        unit: "degC",
      },
    },
  ],
  connections: [
    {
      id: "oil_to_dhw",
      medium: "hot",
      width: 1.3,
      points: [
        { x: 26, y: 40 },
        { x: 34, y: 40 },
      ],
      flow: {
        entity: "binary_sensor.oil_burner_active",
        active_states: ["on"],
      },
    },
    {
      id: "dhw_to_oil",
      medium: "cold",
      width: 1.3,
      points: [
        { x: 34, y: 54 },
        { x: 26, y: 54 },
      ],
      flow: {
        entity: "binary_sensor.oil_burner_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "boiler_to_manifold",
      medium: "hot",
      width: 1.4,
      points: [
        { x: 26, y: 46 },
        { x: 56, y: 46 },
      ],
      binding: {
        entity: "sensor.oil_boiler_supply",
        precision: 1,
        unit: "degC",
      },
      flow: {
        entity: "binary_sensor.heating_circuit_active",
        active_states: ["on"],
      },
    },
    {
      id: "manifold_to_radiator",
      medium: "hot",
      width: 1.4,
      points: [
        { x: 67, y: 42 },
        { x: 74, y: 42 },
        { x: 74, y: 30 },
      ],
      binding: {
        entity: "sensor.heating_supply_temp",
        precision: 1,
        unit: "degC",
      },
      flow: {
        entity: "binary_sensor.heating_circuit_active",
        active_states: ["on"],
      },
    },
    {
      id: "radiator_to_return",
      medium: "cold",
      width: 1.4,
      points: [
        { x: 92, y: 30 },
        { x: 96, y: 30 },
        { x: 96, y: 70 },
        { x: 22, y: 70 },
        { x: 22, y: 56 },
      ],
      binding: {
        entity: "sensor.heating_return_temp",
        precision: 1,
        unit: "degC",
      },
      flow: {
        entity: "binary_sensor.heating_circuit_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
  ],
  annotations: [
    {
      id: "oil_level",
      x: 10,
      y: 62,
      text: "Oil tank",
      binding: { entity: "sensor.oil_tank_level", precision: 0, unit: "%" },
      tone: "neutral",
      align: "start",
    },
  ],
};

const gasCondensing: PresetDefinition = {
  title: "Gas condensing system",
  subtitle:
    "Wall-hung gas boiler with separator, radiator and underfloor loops",
  header_badges: [
    {
      id: "gas_flow",
      label: "Flow",
      tone: "hot",
      binding: {
        entity: "sensor.gas_boiler_supply",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "gas_return",
      label: "Return",
      tone: "cold",
      binding: {
        entity: "sensor.gas_boiler_return",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "modulation",
      label: "Mod.",
      tone: "mixed",
      binding: {
        entity: "sensor.gas_burner_modulation",
        precision: 0,
        unit: "%",
      },
    },
  ],
  components: [
    {
      id: "gas_boiler",
      kind: "gas_boiler",
      label: "Gas condensing",
      subtitle: "Wall-hung boiler",
      x: 8,
      y: 30,
      width: 16,
      height: 24,
      accent: "hot",
      state_entity: "binary_sensor.gas_boiler_active",
      primary: {
        entity: "sensor.gas_boiler_supply",
        label: "Flow",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.gas_boiler_return",
        label: "Return",
        precision: 1,
        unit: "degC",
      },
      tertiary: {
        entity: "sensor.gas_burner_modulation",
        label: "Mod.",
        precision: 0,
        unit: "%",
      },
    },
    {
      id: "separator",
      kind: "hydraulic_separator",
      label: "Hydraulic separator",
      subtitle: "Primary / secondary",
      x: 38,
      y: 24,
      width: 14,
      height: 42,
      accent: "mixed",
      primary: {
        entity: "sensor.separator_top_temp",
        label: "Top",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.separator_bottom_temp",
        label: "Bottom",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "radiator",
      kind: "radiator",
      label: "Radiators",
      subtitle: "Upper floor",
      x: 72,
      y: 18,
      width: 18,
      height: 16,
      accent: "hot",
      state_entity: "binary_sensor.radiator_circuit_active",
      primary: {
        entity: "sensor.radiator_supply_temp",
        label: "Flow",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "ufh",
      kind: "underfloor",
      label: "Underfloor heating",
      subtitle: "Low-temp loop",
      x: 68,
      y: 52,
      width: 24,
      height: 18,
      accent: "cold",
      state_entity: "binary_sensor.ufh_circuit_active",
      primary: {
        entity: "sensor.ufh_supply_temp",
        label: "Flow",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.ufh_return_temp",
        label: "Return",
        precision: 1,
        unit: "degC",
      },
    },
  ],
  connections: [
    {
      id: "gas_to_separator",
      medium: "hot",
      width: 1.4,
      points: [
        { x: 24, y: 38 },
        { x: 38, y: 38 },
      ],
      flow: {
        entity: "binary_sensor.gas_boiler_active",
        active_states: ["on"],
      },
    },
    {
      id: "separator_to_gas",
      medium: "cold",
      width: 1.4,
      points: [
        { x: 38, y: 52 },
        { x: 24, y: 52 },
      ],
      flow: {
        entity: "binary_sensor.gas_boiler_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "separator_to_radiator",
      medium: "hot",
      width: 1.3,
      points: [
        { x: 52, y: 32 },
        { x: 72, y: 32 },
        { x: 72, y: 26 },
      ],
      flow: {
        entity: "binary_sensor.radiator_circuit_active",
        active_states: ["on"],
      },
    },
    {
      id: "radiator_return",
      medium: "cold",
      width: 1.3,
      points: [
        { x: 90, y: 26 },
        { x: 95, y: 26 },
        { x: 95, y: 60 },
        { x: 52, y: 60 },
      ],
      flow: {
        entity: "binary_sensor.radiator_circuit_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "separator_to_ufh",
      medium: "mixed",
      width: 1.3,
      points: [
        { x: 52, y: 46 },
        { x: 60, y: 46 },
        { x: 60, y: 61 },
        { x: 68, y: 61 },
      ],
      binding: { entity: "sensor.ufh_supply_temp", precision: 1, unit: "degC" },
      flow: {
        entity: "binary_sensor.ufh_circuit_active",
        active_states: ["on"],
      },
    },
    {
      id: "ufh_return",
      medium: "cold",
      width: 1.3,
      points: [
        { x: 68, y: 68 },
        { x: 58, y: 68 },
        { x: 58, y: 58 },
        { x: 52, y: 58 },
      ],
      binding: { entity: "sensor.ufh_return_temp", precision: 1, unit: "degC" },
      flow: {
        entity: "binary_sensor.ufh_circuit_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
  ],
  annotations: [
    {
      id: "outside",
      x: 91,
      y: 80,
      text: "Outdoor",
      binding: {
        entity: "sensor.outdoor_temperature",
        precision: 1,
        unit: "degC",
      },
      tone: "cold",
      align: "end",
    },
  ],
};

const pelletBuffer: PresetDefinition = {
  title: "Pellet + buffer system",
  subtitle:
    "Pellet boiler with stratified storage, DHW station and underfloor heating",
  header_badges: [
    {
      id: "pellet_flow",
      label: "Flow",
      tone: "hot",
      binding: {
        entity: "sensor.pellet_boiler_supply",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "buffer_top",
      label: "Buffer top",
      tone: "mixed",
      binding: { entity: "sensor.buffer_top_temp", precision: 1, unit: "degC" },
    },
    {
      id: "silo",
      label: "Silo",
      tone: "neutral",
      binding: {
        entity: "sensor.pellet_storage_level",
        precision: 0,
        unit: "%",
      },
    },
  ],
  components: [
    {
      id: "pellet_boiler",
      kind: "pellet_boiler",
      label: "Pellet boiler",
      subtitle: "Modulating biomass",
      x: 8,
      y: 34,
      width: 18,
      height: 24,
      accent: "hot",
      state_entity: "binary_sensor.pellet_boiler_active",
      primary: {
        entity: "sensor.pellet_boiler_supply",
        label: "Flow",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.pellet_boiler_return",
        label: "Return",
        precision: 1,
        unit: "degC",
      },
      tertiary: {
        entity: "sensor.pellet_storage_level",
        label: "Silo",
        precision: 0,
        unit: "%",
      },
    },
    {
      id: "buffer",
      kind: "tank",
      label: "Buffer tank",
      subtitle: "1000 l",
      x: 34,
      y: 18,
      width: 18,
      height: 58,
      accent: "mixed",
      metrics: [
        {
          entity: "sensor.buffer_top_temp",
          label: "Top",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.buffer_mid_temp",
          label: "Middle",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.buffer_bottom_temp",
          label: "Bottom",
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
      primary: {
        entity: "sensor.buffer_top_temp",
        label: "Top",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.buffer_mid_temp",
        label: "Middle",
        precision: 1,
        unit: "degC",
      },
      tertiary: {
        entity: "sensor.buffer_bottom_temp",
        label: "Bottom",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "frischwasser",
      kind: "freshwater_station",
      label: "Freshwater station",
      subtitle: "Instant DHW",
      x: 60,
      y: 22,
      width: 12,
      height: 18,
      accent: "mixed",
      state_entity: "binary_sensor.dhw_charge_active",
      primary: {
        entity: "sensor.dhw_supply_temp",
        label: "DHW",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "ufh",
      kind: "underfloor",
      label: "Underfloor loop",
      subtitle: "Mixed circuit",
      x: 68,
      y: 52,
      width: 24,
      height: 18,
      accent: "cold",
      state_entity: "binary_sensor.ufh_circuit_active",
      primary: {
        entity: "sensor.ufh_supply_temp",
        label: "Flow",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.ufh_return_temp",
        label: "Return",
        precision: 1,
        unit: "degC",
      },
    },
  ],
  connections: [
    {
      id: "pellet_supply",
      medium: "hot",
      width: 1.4,
      points: [
        { x: 26, y: 42 },
        { x: 34, y: 42 },
      ],
      flow: {
        entity: "binary_sensor.pellet_boiler_active",
        active_states: ["on"],
      },
    },
    {
      id: "pellet_return",
      medium: "cold",
      width: 1.4,
      points: [
        { x: 34, y: 58 },
        { x: 26, y: 58 },
      ],
      flow: {
        entity: "binary_sensor.pellet_boiler_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "buffer_to_dhw",
      medium: "hot",
      width: 1.2,
      points: [
        { x: 52, y: 30 },
        { x: 60, y: 30 },
      ],
      flow: {
        entity: "binary_sensor.dhw_charge_active",
        active_states: ["on"],
      },
    },
    {
      id: "dhw_return",
      medium: "cold",
      width: 1.2,
      points: [
        { x: 60, y: 36 },
        { x: 52, y: 36 },
      ],
      flow: {
        entity: "binary_sensor.dhw_charge_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "buffer_to_ufh",
      medium: "mixed",
      width: 1.3,
      points: [
        { x: 52, y: 52 },
        { x: 60, y: 52 },
        { x: 60, y: 61 },
        { x: 68, y: 61 },
      ],
      binding: { entity: "sensor.ufh_supply_temp", precision: 1, unit: "degC" },
      flow: {
        entity: "binary_sensor.ufh_circuit_active",
        active_states: ["on"],
      },
    },
    {
      id: "ufh_return",
      medium: "cold",
      width: 1.3,
      points: [
        { x: 68, y: 68 },
        { x: 58, y: 68 },
        { x: 58, y: 66 },
        { x: 52, y: 66 },
      ],
      binding: { entity: "sensor.ufh_return_temp", precision: 1, unit: "degC" },
      flow: {
        entity: "binary_sensor.ufh_circuit_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
  ],
  annotations: [
    {
      id: "pellets",
      x: 10,
      y: 66,
      text: "Pellet stock",
      binding: {
        entity: "sensor.pellet_storage_level",
        precision: 0,
        unit: "%",
      },
      tone: "neutral",
    },
  ],
};

const logwoodPelletHybrid: PresetDefinition = {
  title: "Log wood + pellet hybrid",
  subtitle:
    "Combined biomass plant with log boiler, pellet boiler and central buffer",
  header_badges: [
    {
      id: "buffer_top",
      label: "Buffer top",
      tone: "hot",
      binding: { entity: "sensor.buffer_top_temp", precision: 1, unit: "degC" },
    },
    {
      id: "log_flow",
      label: "Log boiler",
      tone: "mixed",
      binding: {
        entity: "sensor.log_boiler_supply",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "pellet_flow",
      label: "Pellet boiler",
      tone: "hot",
      binding: {
        entity: "sensor.pellet_boiler_supply",
        precision: 1,
        unit: "degC",
      },
    },
  ],
  components: [
    {
      id: "log_boiler",
      kind: "log_boiler",
      label: "Log boiler",
      subtitle: "Batch-fired wood",
      x: 8,
      y: 18,
      width: 18,
      height: 24,
      accent: "hot",
      state_entity: "binary_sensor.log_boiler_active",
      primary: {
        entity: "sensor.log_boiler_supply",
        label: "Flow",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.log_boiler_return",
        label: "Return",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "pellet_boiler",
      kind: "pellet_boiler",
      label: "Pellet boiler",
      subtitle: "Automatic backup",
      x: 8,
      y: 52,
      width: 18,
      height: 24,
      accent: "mixed",
      state_entity: "binary_sensor.pellet_boiler_active",
      primary: {
        entity: "sensor.pellet_boiler_supply",
        label: "Flow",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.pellet_boiler_return",
        label: "Return",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "buffer",
      kind: "tank",
      label: "Hybrid buffer",
      subtitle: "1500 l",
      x: 36,
      y: 18,
      width: 18,
      height: 62,
      accent: "mixed",
      metrics: [
        {
          entity: "sensor.buffer_top_temp",
          label: "Top",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.buffer_mid_temp",
          label: "Middle",
          precision: 1,
          unit: "degC",
        },
        {
          entity: "sensor.buffer_bottom_temp",
          label: "Bottom",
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
      primary: {
        entity: "sensor.buffer_top_temp",
        label: "Top",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.buffer_mid_temp",
        label: "Middle",
        precision: 1,
        unit: "degC",
      },
      tertiary: {
        entity: "sensor.buffer_bottom_temp",
        label: "Bottom",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "frischwasser",
      kind: "freshwater_station",
      label: "Freshwater station",
      subtitle: "DHW module",
      x: 64,
      y: 20,
      width: 12,
      height: 18,
      accent: "mixed",
      state_entity: "binary_sensor.dhw_charge_active",
      primary: {
        entity: "sensor.dhw_supply_temp",
        label: "DHW",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "radiator",
      kind: "radiator",
      label: "Radiator circuit",
      subtitle: "High-temp loop",
      x: 78,
      y: 18,
      width: 16,
      height: 14,
      accent: "hot",
      state_entity: "binary_sensor.heating_circuit_active",
      primary: {
        entity: "sensor.heating_supply_temp",
        label: "Flow",
        precision: 1,
        unit: "degC",
      },
    },
    {
      id: "ufh",
      kind: "underfloor",
      label: "Underfloor circuit",
      subtitle: "Low-temp loop",
      x: 72,
      y: 54,
      width: 22,
      height: 18,
      accent: "cold",
      state_entity: "binary_sensor.ufh_circuit_active",
      primary: {
        entity: "sensor.ufh_supply_temp",
        label: "Flow",
        precision: 1,
        unit: "degC",
      },
      secondary: {
        entity: "sensor.ufh_return_temp",
        label: "Return",
        precision: 1,
        unit: "degC",
      },
    },
  ],
  connections: [
    {
      id: "log_to_buffer",
      medium: "hot",
      width: 1.4,
      points: [
        { x: 26, y: 30 },
        { x: 36, y: 30 },
      ],
      flow: {
        entity: "binary_sensor.log_boiler_active",
        active_states: ["on"],
      },
    },
    {
      id: "buffer_to_log",
      medium: "cold",
      width: 1.4,
      points: [
        { x: 36, y: 38 },
        { x: 26, y: 38 },
      ],
      flow: {
        entity: "binary_sensor.log_boiler_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "pellet_to_buffer",
      medium: "hot",
      width: 1.4,
      points: [
        { x: 26, y: 64 },
        { x: 36, y: 64 },
      ],
      flow: {
        entity: "binary_sensor.pellet_boiler_active",
        active_states: ["on"],
      },
    },
    {
      id: "buffer_to_pellet",
      medium: "cold",
      width: 1.4,
      points: [
        { x: 36, y: 72 },
        { x: 26, y: 72 },
      ],
      flow: {
        entity: "binary_sensor.pellet_boiler_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "buffer_to_dhw",
      medium: "hot",
      width: 1.2,
      points: [
        { x: 54, y: 28 },
        { x: 64, y: 28 },
      ],
      flow: {
        entity: "binary_sensor.dhw_charge_active",
        active_states: ["on"],
      },
    },
    {
      id: "dhw_return",
      medium: "cold",
      width: 1.2,
      points: [
        { x: 64, y: 34 },
        { x: 54, y: 34 },
      ],
      flow: {
        entity: "binary_sensor.dhw_charge_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "buffer_to_radiator",
      medium: "hot",
      width: 1.3,
      points: [
        { x: 54, y: 40 },
        { x: 68, y: 40 },
        { x: 68, y: 25 },
        { x: 78, y: 25 },
      ],
      flow: {
        entity: "binary_sensor.heating_circuit_active",
        active_states: ["on"],
      },
    },
    {
      id: "radiator_return",
      medium: "cold",
      width: 1.3,
      points: [
        { x: 94, y: 25 },
        { x: 97, y: 25 },
        { x: 97, y: 82 },
        { x: 54, y: 82 },
      ],
      flow: {
        entity: "binary_sensor.heating_circuit_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
    {
      id: "buffer_to_ufh",
      medium: "mixed",
      width: 1.3,
      points: [
        { x: 54, y: 58 },
        { x: 64, y: 58 },
        { x: 64, y: 63 },
        { x: 72, y: 63 },
      ],
      binding: { entity: "sensor.ufh_supply_temp", precision: 1, unit: "degC" },
      flow: {
        entity: "binary_sensor.ufh_circuit_active",
        active_states: ["on"],
      },
    },
    {
      id: "ufh_return",
      medium: "cold",
      width: 1.3,
      points: [
        { x: 72, y: 68 },
        { x: 62, y: 68 },
        { x: 62, y: 76 },
        { x: 54, y: 76 },
      ],
      binding: { entity: "sensor.ufh_return_temp", precision: 1, unit: "degC" },
      flow: {
        entity: "binary_sensor.ufh_circuit_active",
        active_states: ["on"],
        direction: "reverse",
      },
    },
  ],
  annotations: [
    {
      id: "storage",
      x: 8,
      y: 84,
      text: "Pellet silo",
      binding: {
        entity: "sensor.pellet_storage_level",
        precision: 0,
        unit: "%",
      },
      tone: "neutral",
    },
  ],
};

export const presetOptions: PresetId[] = [
  "heat_pump_hybrid",
  "buffer_core",
  "oil_boiler_classic",
  "gas_condensing",
  "pellet_buffer",
  "logwood_pellet_hybrid",
  "custom",
];

export const getPresetDefinition = (
  preset: PresetId,
): PresetDefinition | undefined => {
  switch (preset) {
    case "heat_pump_hybrid":
      return heatPumpHybrid;
    case "buffer_core":
      return bufferCore;
    case "oil_boiler_classic":
      return oilBoilerClassic;
    case "gas_condensing":
      return gasCondensing;
    case "pellet_buffer":
      return pelletBuffer;
    case "logwood_pellet_hybrid":
      return logwoodPelletHybrid;
    default:
      return undefined;
  }
};

export const getPresetStub = (preset: Exclude<PresetId, "custom">) => {
  const definition = getPresetDefinition(preset);

  if (!definition) {
    throw new Error(`Unknown preset: ${preset}`);
  }

  return {
    preset,
    title: definition.title,
    subtitle: definition.subtitle,
    components: definition.components,
    connections: definition.connections,
    annotations: definition.annotations,
    header_badges: definition.header_badges,
  };
};
