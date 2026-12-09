# AppleTV Player Card

<p align="center"><img src="docs/banner.png" alt="AppleTV Player Card" width="100%"></p>

Schlanke Lovelace-Karte für **Home Assistant**. Die Karte skaliert mit dem verfügbaren Dashboard-Raster und soll auch in kleinen Layouts (4×4 bis 12×12) nicht überlaufen.

## Installation

### HACS

1. HACS → ⋮ → *Benutzerdefinierte Repositories* → `https://github.com/albummi/appleTV-player-card`, Kategorie **Dashboard**.
2. Nach Veröffentlichung/Tagging der aktuellen Version die Karte in HACS installieren bzw. aktualisieren.
3. Browser-Cache leeren oder das Dashboard neu laden.

### Manuell

Die Datei `dist/appleTV-player-card.js` nach `/config/www/` kopieren. Dann unter *Einstellungen → Dashboards → ⋮ → Ressourcen* als JavaScript-Modul hinzufügen:

- URL: `/local/appleTV-player-card.js`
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
    icon: mdi:movie-open
    source: Netflix
```

## Shortcut-Aktionen

Pro Eintrag genügt eine Aktion. Reihenfolge: `service` → `source` → `media_content_id`.

| Feld | Beschreibung |
|---|---|
| `name` | Beschriftung (Pflicht) |
| `icon` | MDI-Icon, z. B. `mdi:radio` |
| `image` | URL eines eigenen Logos statt Icon |
| `color` | Optionale Icon-/Textfarbe |
| `source` | App-/Quellenname → `media_player.select_source` |
| `media_content_id` + `media_content_type` | → `media_player.play_media` |
| `service` + `service_data` | Beliebiger Service, z. B. ein Script |

## Lizenz

MIT, siehe [LICENSE](LICENSE).
