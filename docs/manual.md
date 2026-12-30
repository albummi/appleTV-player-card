# AppleTV Player Card manual

## Installation
Add https://github.com/albummi/appleTV-player-card as a custom HACS Dashboard repository, install and reload the frontend. Alternatively copy the root appletv-player-card.js to /config/www/appletv-player-card.js and register /local/appletv-player-card.js as a JavaScript module in Dashboard resources. Use only one resource. A cache-busting query string can help during branch testing.

## Configuration
```yaml
type: custom:appletv-player-card
entity: media_player.appletv
remote_entity: remote.appletv
volume_entity: media_player.arc
volume_visibility: off_idle
remaining_time: true
ticker: true
mute_button: true
shortcuts_states: [off, standby, idle]
app_launch_1: apple-tv
app_launch_2: netflix
app_launch_3: prime-video
```
Only entity is required. remote_entity wakes the remote when needed. volume_entity is separate and optional; no volume controls without it. volume_visibility: off, off_idle (default), always. remaining_time and ticker default on; mute_button defaults off. shortcuts_states defaults to off, standby, idle. Netflix idle is treated as active. shortcut_columns optionally overrides the automatic two/three-column layout.

## Playback
Power switches off in idle/on/playing/paused, and switches on in off/standby. Unknown/unavailable disable power. Shutdown does not wake the remote. Pending shortcut delays are canceled by power, reconfiguration or removal. play/pause calls media_play_pause. Artwork uses entity_picture; a known app icon is selected by app name, ID or source if the image is missing or fails. Unrecognized apps get a generic media icon, independently of shortcuts. The shortcut grid has priority. Title and subtitle use media metadata. Remaining time uses media_duration and media_position (also supported aliases) and advances only while playing when a valid timestamp is supplied. Volume slider commits on change; plus/minus adjust three percentage points. Mute targets the configured volume entity.

## App launchers
Slots app_launch_1 through app_launch_6 accept apple-tv, netflix, prime-video, apple-music, app-store, arcade, photos, or an empty string. Built-ins use select_source with fixed names Apple TV, Netflix, Prime Video, Music, App Store, Arcade, Photos. Actual available sources depend on integration/device; check source_list. No guaranteed bundle-ID launch. Standard shortcuts wait for the remote/player to become available; failures emit a Home Assistant notification event. If source_list is populated, matching ignores capitalization and rejects absent sources.

## Custom launchers
```yaml
type: custom:appletv-player-card
entity: media_player.appletv
app_launch_1: customlauncher Radio
custom_launchers:
  - friendly_name: Radio
    label: Radio
    icon: mdi:radio
    action: media_player.play_media
    target:
      entity_id: media_player.appletv
    data:
      media_content_type: music
      media_content_id: https://example.com/stream.mp3
```
friendly_name identifies the launcher; label, icon, image_path optional. Use script (script entity) or action (domain.service), with target and data. A script takes precedence. Replace example URL with a real stream.

## Legacy shortcuts
```yaml
type: custom:appletv-player-card
entity: media_player.appletv
shortcuts:
  - name: Netflix
    source: Netflix
  - name: Radio
    media_content_type: music
    media_content_id: https://example.com/stream.mp3
```
Legacy shortcuts are used only when no valid slot launcher exists. They support name, icon/image, source, media_content_id, media_content_type, service and service_data. Source plus media content uses delayed playback.

## Visual editor and troubleshooting
Select entities, visibility, ticker, remaining time, mute, shortcut states, custom launchers and six slots. Some legacy settings require YAML. Set a suitable card height; narrow/short cards hide some details. If app launch fails verify source_list and HA service availability. If volume is disabled check volume_level on the separate player. Real-device and mobile editor testing remain open. See review.md.

## Languages and accessibility
The interface follows Home Assistant language: German, English, Italian or Spanish; other languages fall back to English. Reduced-motion preference disables the ticker animation. Unavailable volume entities and unsupported volume capabilities disable the corresponding controls.

## Development and acceptance
The modular sources and four locale files build into one installable JS file. CI checks the build, syntax, mock browser interaction, focus/scroll, and screenshots. Benchmark reports compare the pinned 1.8.1 commit and candidate in the same Chromium environment at normal and 4x CPU throttling; frame times are not physical iPhone measurements. See the GitHub Actions artifacts for generated HTML, screenshots and measurements.
