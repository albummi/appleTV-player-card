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
  - name: Apple TV
    icon: mdi:television-play
    source: Apple TV
  - name: Netflix
    image: /local/netflix.png
    source: Netflix
```

Im visuellen Editor lassen sich Shortcut-Zustände, Name, Icon oder Bild, Farbe sowie Quellen-, Medien- und Service-Aktionen konfigurieren.

## Shortcut-Aktionen

Pro Shortcut eine Aktion: `source` (Quelle/App), `media_content_id` plus `media_content_type`, oder `service` plus optionale `service_data`.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
