# AppleTV Player Card

Home Assistant Lovelace card for Apple TV.

## Configuration

```yaml
type: custom:appletv-player-card
entity: media_player.appletv
remote_entity: remote.appletv
volume_entity: media_player.arc
remaining_time: true
shortcuts:
  - name: Apple TV+
    icon: mdi:television-play
    app_id: com.apple.TVWatchList
```

Shortcut app selection uses `app_id` when set, otherwise `source`. Set `app_id` to the exact app identifier/source accepted by the Apple TV integration. For a stream shortcut, set `media_content_type` and `media_content_id`; when both app and media are configured, the card selects the app and then sends `play_media` after a short delay.

The Play/Pause controls remain available while an app reports `idle` if media/app attributes are still present. Remaining time supports numeric seconds and `HH:MM:SS`/`MM:SS` duration attributes, and uses position zero if the integration omits the current position. The power control is anchored at the card's upper-right corner.
