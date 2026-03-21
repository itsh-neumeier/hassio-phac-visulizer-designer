# PHAC Visulizer Add-on Repository

Custom Home Assistant add-on repository for hosting the PHAC Visulizer Designer inside Home Assistant via Ingress.

## Included add-on

- `PHAC Visulizer Designer`: Drag-and-drop SHK/HVAC schematic designer with live preview of the `phac-visulizer-card`.

## Features

- Native Home Assistant add-on repository with `repository.yaml`
- Ingress-based hosting inside Home Assistant
- No `/local` hosting required
- Home Assistant entity loading through the add-on backend
- Relative-path frontend build for stable Ingress operation
- Responsive designer UI with live card preview
- Separate release lifecycle from the Lovelace card repository

## Install the repository

1. Open Home Assistant.
2. Go to `Settings -> Add-ons -> Add-on Store`.
3. Open the three-dot menu and choose `Repositories`.
4. Add this repository URL:

```text
https://github.com/itsh-neumeier/hassio-phac-visulizer-designer
```

5. Install the `PHAC Visulizer Designer` add-on from the store.

Direct add-on repository link:
[Open in Home Assistant](https://my.home-assistant.io/redirect/supervisor_repository/?repository_url=https://github.com/itsh-neumeier/hassio-phac-visulizer-designer)

## Repository structure

- [`repository.yaml`](repository.yaml)
- [`phac_visulizer_designer/config.yaml`](phac_visulizer_designer/config.yaml)
- [`phac_visulizer_designer/DOCS.md`](phac_visulizer_designer/DOCS.md)
- [`CHANGELOG.md`](CHANGELOG.md)

## Development

```bash
cd phac_visulizer_designer/frontend
npm ci
npm run check
npm run build
```

The frontend build output is written to `phac_visulizer_designer/web/` and served by the add-on.

## Related repositories

- Lovelace card: [itsh-neumeier/lovelace_phac-visulizer-card](https://github.com/itsh-neumeier/lovelace_phac-visulizer-card)

## License

MIT
