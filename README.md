<p align="center"><img src="docs/banner.png" alt="AppleTV Player Card" width="100%"></p>

# AppleTV Player Card

Schlanke Lovelace-Karte für **Home Assistant**, gebaut für kleine Wand-Panels (480×480, Android-WebView, schwacher SoC). Eine einzelne JS-Datei, keine Abhängigkeiten, mit GUI-Editor.

## Features

- Anzeige, Play/Pause und Power über eine `media_player`-Entität.
- Optionale **Remote-Entität**: Wird vor Power- und Shortcut-Aktionen eingeschaltet, bevor der Apple TV gesteuert wird.
- Lautstärke über eine separate `media_player`-Entität; Sichtbarkeit im Editor steuerbar.
- Optionaler Mute-Button neben Play/Pause.
- Optionale Restlaufzeit rechts neben Play/Pause (wenn die Integration `media_duration` und `media_position` bereitstellt).
- Artwork aus `entity_picture`; ohne Cover wird bei aktiver App deren Shortcut-Icon als Fallback gezeigt.
- Ticker nur bei längeren Titeln während `playing`.
- Shortcuts können Apps/Quellen oder Medien starten. Bei ausgeschaltetem Apple TV wird zuerst die Remote aktiviert, danach der Player eingeschaltet und anschließend die Shortcut-Aktion ausgeführt.
- GUI-Editor für Entitäten, Anzeigeoptionen und Shortcuts.

## Installation

### HACS

HACS → ⋮ → *Benutzerdefinierte Repositories* → URL dieses Repos, Kategorie **Dashboard**. Karte installieren und Dashboard neu laden.

### Manuell

1. `dist/appletv-player-card.js` nach `/config/www/` kopieren.
2. Unter *Einstellungen → Dashboards → ⋮ → Ressourcen* `/local/appletv-player-card.js` als JavaScript-Modul hinzufügen.

## Konfiguration

YAML-Beispiel:

```yaml
type: custom:appletv-player-card
entity: media_player.appletv
remote_entity: remote.appletv
volume_entity: media_player.arc
volume_visibility: off_idle # off, off_idle oder always
remaining_time: true
mute_button: true
ticker: true
shortcuts_states: [off, standby, idle]
shortcuts:
  - name: Apple TV
    icon: mdi:television-play
    source: Apple TV
  - name: Netflix
    icon: mdi:movie-open
    image: /local/logos/netflix.svg
    source: Netflix
  - name: SWR3
    icon: mdi:radio
    media_content_type: music
    media_content_id: http://streams.swr3.de/swr3/mp3-128
```

### Optionen

| Option | Typ | Standard | Beschreibung |
|---|---|---|---|
| `entity` | string | Pflicht | Apple-TV-Player für Anzeige, Steuerung und Shortcuts |
| `remote_entity` | entity | – | Optionale `remote`-Entität, die vor Power- und Shortcut-Aktionen eingeschaltet wird |
| `volume_entity` | entity | – | Player für Lautstärke, Mute und Slider; leer = Lautstärkebereich ausgeblendet |
| `volume_visibility` | string | `off_idle` | `off`: bei `off`/`standby` ausblenden; `off_idle`: zusätzlich bei `idle` ausblenden; `always`: stets anzeigen |
| `remaining_time` | bool | `false` | Restlaufzeit rechts neben Play/Pause anzeigen |
| `mute_button` | bool | `false` | Mute-Schaltfläche links neben Play/Pause anzeigen |
| `ticker` | bool | `true` | Laufschrift bei zu langem Text während Wiedergabe |
| `shortcuts` | Liste | – | Shortcut-Kacheln; `image` gibt ein eigenes Logo an, `icon` dient als Logo-/Icon-Fallback |
| `shortcuts_states` | Liste | `[off, standby, idle]` | Zustände, in denen Shortcuts anstelle des Artworks erscheinen |

Die Restlaufzeit benötigt `media_duration` und `media_position` aus den Player-Attributen. Titel und Cover werden angezeigt, sofern die Apple-TV-Integration diese Metadaten bereitstellt. Bei fehlendem Cover kann der Shortcut-Eintrag der App ein `image`-Logo oder ein `icon` als Fallback liefern.

## Entwicklung & Tests

```bash
pip install playwright && playwright install chromium
python tests/run.py
```

## Lizenz

MIT, siehe [LICENSE](LICENSE).
