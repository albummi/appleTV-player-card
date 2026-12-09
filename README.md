# AppleTV Player Card

<p align="center"><img src="docs/banner.png" alt="AppleTV Player Card" width="100%"></p>

Schlanke Lovelace-Karte für **Home Assistant**. Die Karte skaliert mit dem verfügbaren Dashboard-Raster und soll auch in kleinen Layouts (4×4 bis 12×12) nicht überlaufen.

## Installation

### HACS

1. HACS → ⋮ → *Benutzerdefinierte Repositories* → `https://github.com/albummi/appleTV-player-card`, Kategorie **Dashboard**.
2. Karte in HACS installieren bzw. aktualisieren.
3. Browser-Cache leeren oder das Dashboard neu laden.

### Manuell

Die Dateien `appleTV-player-card-loader.js`, `appleTV-player-card.js` und `appleTV-player-card-options.js` samt Verzeichnisstruktur nach `/config/www/appleTV-player-card/` kopieren. Dann unter *Einstellungen → Dashboards → ⋮ → Ressourcen* als JavaScript-Modul hinzufügen:

- URL: `/local/appleTV-player-card/appleTV-player-card-loader.js`
- Typ: **JavaScript-Modul**

## Konfiguration

```yaml
type: custom:appletv-player-card
entity: media_player.appletv
volume_entity: media_player.arc
ticker: true
shortcuts_states: [off, standby, idle]
shortcuts:
  - name: Netflix
    target_type: app
    target: Netflix
    icon: mdi:netflix
  - name: Website
    target_type: url
    target: https://example.com
    image: /local/example.png
```

Im visuellen Editor lassen sich Ziele wie Apple TV, Netflix oder YouTube als App/Quelle oder URL hinzufügen. Ein Ziel besitzt einen Anzeigenamen, Zieltyp und Zielwert; Icon/Bild und Farbe sind optional.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
