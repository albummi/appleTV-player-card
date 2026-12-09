# AppleTV Player Card

<p align="center"><img src="docs/banner.png" alt="AppleTV Player Card" width="100%"></p>

Schlanke Lovelace-Karte für **Home Assistant**. Die Karte skaliert jetzt mit dem verfügbaren Dashboard-Raster und soll auch in kleinen Layouts (4×4 bis 12×12) nicht überlaufen.

## Installation

### HACS

1. HACS → ⋮ → *Benutzerdefinierte Repositories* → `https://github.com/albummi/appleTV-player-card`, Kategorie **Dashboard**.
2. Nach Veröffentlichung/Tagging von Version 1.2.0 die Karte in HACS installieren bzw. aktualisieren.
3. Browser-Cache leeren oder das Dashboard neu laden.

### Manuell

Die Dateien `appletv-player-card.js` **und** den Ordner `dist/` gemeinsam nach `/config/www/appleTV-player-card/` kopieren. Dann unter *Einstellungen → Dashboards → ⋮ → Ressourcen* als JavaScript-Modul hinzufügen:

- URL: `/local/appleTV-player-card/appletv-player-card.js`
- Typ: **JavaScript-Modul**

Der HACS-Einstieg lädt das eigentliche Kartenmodul aus `dist/appleTV-player-card.js` nach und fügt die größenabhängigen Layout-Regeln hinzu. Deshalb müssen Einstieg und Bundle gemeinsam verfügbar sein.

## Konfiguration

```yaml
type: custom:appletv-player-card
entity: media_player.appletv
volume_entity: media_player.arc
ticker: true
shortcuts_states: [off, standby, idle]
```

Weitere Optionen und Beispiele stehen in `examples/` sowie im bisherigen Projektverlauf.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
