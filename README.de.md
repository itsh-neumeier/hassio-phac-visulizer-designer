# PHAC Visulizer Add-on-Repository

Dieses Repository stellt ein eigenes Home-Assistant-Custom-Add-on bereit, mit dem der PHAC-Visual-Designer direkt per Ingress in Home Assistant gehostet wird.

## Enthaltenes Add-on

- `PHAC Visulizer Designer`: Drag-and-drop-Editor fuer SHK-/HLK-Anlagenschemata mit Live-Vorschau der `phac-visulizer-card`.

## Funktionen

- Natives Home-Assistant-Add-on-Repository mit `repository.yaml`
- Hosting direkt in Home Assistant per Ingress
- Kein `/local`-Hosting noetig
- Entitaetsladen ueber das Add-on-Backend statt ueber Browser-Token
- Relative Frontend-Pfade fuer stabilen Ingress-Betrieb
- Responsive Designer-Oberflaeche mit Live-Preview
- Eigener Release-Zyklus getrennt vom Lovelace-Card-Repository

## Repository installieren

1. Home Assistant oeffnen.
2. Zu `Einstellungen -> Add-ons -> Add-on-Store` wechseln.
3. Das Drei-Punkte-Menue oeffnen und `Repositories` waehlen.
4. Diese Repository-URL hinzufuegen:

```text
https://github.com/itsh-neumeier/hassio-phac-visulizer-designer
```

5. Das Add-on `PHAC Visulizer Designer` aus dem Store installieren.

Direkter Link fuer Home Assistant:
[In Home Assistant oeffnen](https://my.home-assistant.io/redirect/supervisor_repository/?repository_url=https://github.com/itsh-neumeier/hassio-phac-visulizer-designer)

## Entwicklung

```bash
cd phac_visulizer_designer/frontend
npm ci
npm run check
npm run build
```

Der Frontend-Build wird nach `phac_visulizer_designer/web/` geschrieben und dort vom Add-on ausgeliefert.

## Verwandte Repositories

- Lovelace-Card: [itsh-neumeier/lovelace_phac-visulizer-card](https://github.com/itsh-neumeier/lovelace_phac-visulizer-card)

## Lizenz

MIT
