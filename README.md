# AppleTV Player Card

Apple TV media player card for Home Assistant.

## Installation

In Home Assistant, add `/local/appletv-player-card.js` as a JavaScript module resource. HACS entry point: `appletv-player-card.js`.

## Configuration

```yaml
type: custom:appletv-player-card
entity: media_player.appletv
remote_entity: remote.appletv
volume_entity: media_player.arc
volume_visibility: off_idle
remaining_time: true
mute_button: false
ticker: true
shortcuts_states: [off, standby, idle]
shortcuts:
  - name: Apple TV+
    icon: mdi:television-play
    app_id: com.apple.TVWatchList
    source: Apple TV
  - name: Netflix
    icon: mdi:movie-open
    source: Netflix
```

Use `app_id` for the exact Apple TV app identifier and `source` as fallback. The power control is always shown at the top-right. An idle state with media/app attributes remains interactive and is not replaced by shortcut tiles. Remaining time is calculated from duration and position attributes.
