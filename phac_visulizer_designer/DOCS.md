# PHAC Visulizer Designer

The PHAC Visulizer Designer add-on hosts the drag-and-drop schematic editor inside Home Assistant by using Ingress. It is built for creating SHK/HVAC diagrams visually without editing raw JSON by hand.

## What it does

- Opens as its own panel inside Home Assistant
- Loads Home Assistant entities through the add-on backend
- Lets you place SHK components with drag and drop
- Lets you bind metrics and flow entities visually
- Exports valid `phac-visulizer-card` configuration
- Shows a live preview using the real card renderer

## Installation

1. Add this repository to your Home Assistant Add-on Store:

```text
https://github.com/itsh-neumeier/hassio-phac-visulizer-designer
```

2. Install `PHAC Visulizer Designer`.
3. Start the add-on.
4. Open the add-on from the sidebar panel.

## Configuration

```yaml
log_level: info
```

## Usage

1. Open the add-on panel.
2. Add SHK components from the component library.
3. Drag components into place.
4. Select a component and assign entities or storage metrics like `Top`, `Middle`, `Bottom`, or `Charge`.
5. Add connections and assign flow entities where needed.
6. Copy the generated YAML and paste it into your Lovelace card configuration.

## Notes

- This add-on does not replace the Lovelace card. It complements it with a dedicated visual designer.
- The generated card still requires the `phac-visulizer-card` resource from the card repository.
- Entity lists are loaded from the Home Assistant instance that hosts the add-on.
- The add-on bundles its own frontend build pipeline inside the add-on directory so Home Assistant can build it directly from the add-on context.

## Troubleshooting

- If the panel shows a blank page, restart the add-on once after updating.
- If entities do not load, verify that the add-on is running and Home Assistant finished startup.
- If the live preview reports config errors, fix the highlighted component or connection data in the inspector.
