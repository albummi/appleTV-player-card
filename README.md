<p align="center"><img src="docs/banner.png" alt="AppleTV Player Card" width="100%"></p>

# AppleTV Player Card

Schlanke Lovelace-Karte für **Home Assistant**, gebaut für kleine Wand-Panels (480×480, Android-WebView, schwacher SoC).
Eine einzige JS-Datei, keine Abhängigkeiten, mit GUI-Editor.

> Die Bilder in diesem Repo sind Mockup-Renderings der echten Karte mit Platzhalter-Icons und Beispiel-Cover – keine Screenshots aus einer echten Home-Assistant-Installation. Gern durch eigene Screenshots ersetzen (`docs/`).

| Wiedergabe | Laufschrift | Player aus → Shortcuts |
|---|---|---|
| <img src="docs/preview-playing.png" width="260"> | <img src="docs/preview-ticker.png" width="260"> | <img src="docs/preview-shortcuts.png" width="260"> |

## Features

- **Anzeige, Play/Pause und Power** über eine Player-Entität (z. B. `media_player.appletv`)
- **Lautstärke** über eine *separate* Entität (z. B. `media_player.arc`): Slider sowie leiser/lauter, gesendet wird erst beim Loslassen
- **Artwork nur bei `playing` und `paused`**, sonst leer
- **Ticker (Laufschrift)** nur bei zu langem Text und nur während `playing`, ausschließlich per CSS-`transform` (kein Layout/Repaint pro Frame)
- **Shortcuts**: Ist der Player aus (Standard: `off`, `standby`, `idle`), ersetzen frei definierbare Kacheln das Artwork, z. B. Netflix, Apple TV, Prime, Musik oder Radiosender. Ein Klick startet die Quelle auf dem Apple TV – ist er aus, wird er erst eingeschaltet
- **GUI-Editor** für alles (Entitäten, Ticker, Shortcuts)
- Auf Performance getrimmt: DOM wird einmal aufgebaut, Updates nur bei geänderten State-Objekten, keine Blur-/Schatten-Effekte, keine Abhängigkeiten

## Installation

### HACS (Custom Repository)

1. HACS → ⋮ → *Benutzerdefinierte Repositories* → URL dieses Repos, Kategorie **Dashboard** (früher „Lovelace“)
2. Karte installieren, Browser-Cache leeren bzw. Panel neu laden

### Manuell

1. `dist/appletv-player-card.js` nach `/config/www/` kopieren
2. Unter *Einstellungen → Dashboards → ⋮ → Ressourcen* hinzufügen:
   - URL: `/local/appletv-player-card.js`
   - Typ: **JavaScript-Modul**

Wird die Datei über einen anderen Resource-Mechanismus geladen, genügt es, dass sie als normales JS-Modul im Dashboard landet.

## Konfiguration

Die Karte lässt sich komplett im GUI-Editor einstellen. YAML:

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
  - name: SWR3
    icon: mdi:radio
    media_content_type: music
    media_content_id: http://streams.swr3.de/swr3/mp3-128
```

### Optionen

| Option | Typ | Standard | Beschreibung |
|---|---|---|---|
| `entity` | string | **Pflicht** | Player für Anzeige, Play/Pause, Power und Shortcuts |
| `volume_entity` | string | – | Player für die Lautstärke. Leer = Lautstärkeleiste ausgeblendet |
| `ticker` | bool | `true` | Laufschrift bei zu langem Text (nur bei `playing`) |
| `shortcuts` | Liste | – | Kacheln, siehe unten |
| `shortcuts_states` | Liste | `[off, standby, idle]` | Bei welchen Zuständen der Player-Entität die Shortcuts statt des Artworks erscheinen |
| `shortcut_columns` | Zahl | 2 (bis 4 Einträge), sonst 3 | Spalten des Kachelrasters |

### Shortcut-Einträge

Pro Eintrag genügt **eine** Aktion. Gilt in dieser Reihenfolge: `service` → `source` → `media_content_id`.

| Feld | Beschreibung |
|---|---|
| `name` | Beschriftung (Pflicht) |
| `icon` | MDI-Icon, z. B. `mdi:radio` |
| `image` | URL eines eigenen Logos statt Icon, z. B. `/local/logos/netflix.svg` |
| `color` | Optionale Icon-/Textfarbe, z. B. `#e50914` |
| `source` | App-/Quellenname → `media_player.select_source` auf `entity` |
| `media_content_id` + `media_content_type` | → `media_player.play_media` auf `entity` (Typ Standard `music`) |
| `service` + `service_data` | Beliebiger Service, z. B. `script.radio_swr3`. Dann wird der Apple TV **nicht** automatisch aufgeweckt |

**Verhalten bei ausgeschaltetem Apple TV:** Die Karte sendet zuerst `turn_on`, wartet bis die Entität nicht mehr `off`/`standby` ist (max. ca. 20 s), gibt dem Gerät ca. 1,5 s und führt dann die Aktion aus.

### Hinweise zum Apple TV

- Die Quellennamen für `source` müssen exakt zu `source_list` der Entität passen. Nachsehen unter *Entwicklerwerkzeuge → Zustände → media_player.appletv → Attribute*.
- Radiosender per `play_media` mit Stream-URL hängen davon ab, welche Streams die Apple-TV-Integration annimmt. Teste das zuerst unter *Entwicklerwerkzeuge → Aktionen*. Wenn es nicht klappt, nimm ein eigenes Script über `service`.
- Markenlogos sind nicht enthalten (Markenrechte). Eigene Logos per `image:` einbinden.

> Die Karte ist mit gemockten Home-Assistant-Daten getestet (siehe `tests/`), **nicht** an einem echten Apple TV. Das Verhalten der Integration (Quellen, Stream-URLs, Aufwachzeit) kann bei dir abweichen.

## Hinweise für schwache Panels

- Animiert wird nur `transform`; `will-change` ist ausschließlich während der Laufschrift gesetzt
- Kein `backdrop-filter`, keine Transitions, keine Schatten
- Der Lautstärke-Slider sendet nur beim Loslassen
- Layout ohne `aspect-ratio`/`?.`/`??`, damit auch ältere WebViews klarkommen

## Entwicklung & Tests

```bash
pip install playwright && playwright install chromium
python tests/run.py
```

Der Test lädt die Karte in Headless-Chromium mit gestubbtem `ha-card`/`ha-icon` und Mock-`hass` und prüft u. a. Ticker, Artwork-Regeln, Shortcut-Ablauf inkl. Aufwecken und Lautstärke. Screenshots landen in `tests/out/`.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
