# AppleTV Player Card

Schlanke Lovelace-Karte für Apple TV und Home Assistant.

## Konfiguration

```yaml
type: custom:appletv-player-card
entity: media_player.appletv
remote_entity: remote.appletv
volume_entity: media_player.arc
volume_visibility: off_idle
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
    source: Netflix
  - name: SWR3
    icon: mdi:radio
    source: SWR3
    media_content_type: music
    media_content_id: https://example.com/swr3.mp3
```

## Verhalten

- Die Remote wird vor Power- und Shortcut-Aktionen eingeschaltet.
- `idle` wird beim Start einer App als aufwachpflichtiger Zustand behandelt.
- Pausierte Wiedergabe behält Play/Pause sichtbar und nutzt das Play-Symbol zum Fortsetzen.
- Restlaufzeit wird aus `media_duration` und `media_position` beziehungsweise dem aktualisierten Positionszeitpunkt berechnet.
- Der Power-Button steht oben rechts.
- Wenn der Fernseher aus ist, wird der Untertitel ausgeblendet.
- Bei `idle` wird `app_name`/`app_id`/`source` angezeigt, andernfalls `Leerlauf`.
- Für Verbindungsprobleme bei Medienstreams kann zusätzlich `source` gesetzt werden. Die Karte öffnet zuerst die App und startet anschließend das Medium.
