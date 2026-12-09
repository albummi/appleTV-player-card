# AppleTV Player Card

<p align="center"><img src="docs/banner.png" alt="AppleTV Player Card" width="100%"></p>

Responsive Lovelace-Karte für **Home Assistant** zur Steuerung eines Apple-TV-Media-Players. Die Karte zeigt Wiedergabeinformationen und Artwork an und bietet Power-, Play/Pause- und optionale Lautstärkesteuerung. Layout und Bedienelemente passen sich der verfügbaren Kartenhöhe und -breite an.

## Funktionen

- Anzeige von Titel, Interpret/Serie und App sowie Artwork während der Wiedergabe oder Pause
- Power- und Play/Pause-Steuerung
- Optionale Lautstärkeleiste mit Slider sowie Leiser-/Lauter-Tasten für eine separate Media-Player-Entität
- Laufschrift bei zu langen Texten (standardmäßig aktiviert; nur während der Wiedergabe)
- Konfigurierbare Shortcut-Tasten für App/Quelle, Medien/Streams oder eigene Home-Assistant-Services
- Shortcuts können auf ausgewählte Player-Zustände begrenzt werden
- Responsives Layout für unterschiedliche Dashboard-Größen

## Installation

### HACS

1. HACS → ⋮ → *Benutzerdefinierte Repositories* → `https://github.com/albummi/appleTV-player-card`, Kategorie **Dashboard**.
2. Karte in HACS installieren bzw. aktualisieren.
3. Browser-Cache leeren oder das Dashboard neu laden.

### Manuell

Kopiere `appleTV-player-card-loader.js`, `appleTV-player-card.js` und `appleTV-player-card-options.js` samt Verzeichnisstruktur nach `/config/www/appleTV-player-card/`. Füge die Ressource in Home Assistant unter *Einstellungen → Dashboards → Ressourcen* hinzu:

- URL: `/local/appleTV-player-card/appleTV-player-card-loader.js`
- Typ: **JavaScript-Modul**

## Konfiguration

```yaml
type: custom:appletv-player-card
entity: media_player.appletv
volume_entity: media_player.arc # optional; weglassen, um die Lautstärkeleiste auszublenden
ticker: true # standardmäßig true
shortcuts_states:
  - off
  - standby
  - idle
shortcuts:
  - name: Netflix
    icon: mdi:netflix
    source: Netflix
  - name: Radio SWR3
    icon: mdi:radio
    service: script.radio_swr3
  - name: Musik-Stream
    image: https://example.com/radio.png
    media_content_type: music
    media_content_id: https://example.com/stream
```

`entity` ist erforderlich und muss eine `media_player`-Entität sein. `volume_entity` ist optional und bezeichnet die Media-Player-Entität, deren Lautstärke angezeigt und gesteuert wird. `ticker: false` deaktiviert die Laufschrift.

### Shortcuts

Shortcuts werden im visuellen Editor als Home-Assistant-Objektliste konfiguriert. Pro Eintrag kann ein `icon` (z. B. `mdi:radio`) oder alternativ ein `image` als Bild-URL angegeben werden. Für die Aktion genügt eine der folgenden Möglichkeiten:

- `source`: wählt eine App oder Quelle über `media_player.select_source` aus.
- `media_content_id` mit optionalem `media_content_type`: startet Medien über `media_player.play_media`. Ohne `media_content_type` wird `music` verwendet.
- `service`: ruft einen Service im Format `domain.service` auf. Optionale `service_data` werden als Service-Daten übergeben.

`shortcuts_states` legt fest, in welchen Zuständen die Shortcuts erscheinen. Standardmäßig sind das `off`, `standby` und `idle`. Eine leere oder nicht angegebene Liste lässt die Shortcuts in allen Zuständen erscheinen.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
