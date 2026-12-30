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

## 1.9.0 optional playback and controls
```yaml
type: custom:appletv-player-card
entity: media_player.appletv
remote_entity: remote.appletv
volume_entity: media_player.arc
volume_entities: [media_player.arc, media_player.kitchen]
volume_limit: 65
show_progress: true
show_skip: true
seek_back: 10
seek_forward: 30
show_remote: true
power_confirm: true
haptic_feedback: true
auto_discover: true
auto_apps: true
app_logos:
  Netflix: /local/netflix.png
fallback_artwork: /local/media.png
```
The seek controls require valid media_duration/media_position and seek support. Remote sends directional/menu commands to the configured or discovered remote; actual command support depends on tvOS and integration. Volume limit caps outgoing card volume commands, not other HA controllers. Haptics are browser-dependent. Automatic apps add source_list entries (up to 24 total); manual slot values can use source:YouTube. App logos are user-provided URLs. The editor preview is non-operational.

## Design settings
```yaml
design: frosted # classic, frosted, compact, launcher
background: cover # standard, transparent, cover, gradient
frame: frosted # standard, accent_shadow, frosted
control_style: ios # round, square, ios
orientation: auto # auto, portrait, landscape
app_button_style: logo # logo, icon, text
cover_fit: contain # contain, cover, fill
cover_ratio: auto # auto, 1/1, 16/9, 2/3
cover_size: 100
accent_color: '#4285f4'
auto_accent: true
show_artwork: true
show_title: true
show_subtitle: true
show_power: true
show_play_pause: true
show_volume: true
animation: true
low_performance_mode: false
```
Automatic accent uses a bounded color cache and readable artwork; cross-origin images may prevent sampling. Low performance disables decorative blur, shadows and animation. Shared timer and viewport observation reduce background updates. Grouped editor offers general, playback, audio, apps, appearance, performance, and diagnostics with a live preview. All features are subject to mock and real HA acceptance.

## Reordering and contextual settings (1.9.1)
Open Apps and shortcuts and drag a slot to another position, or use the up/down arrows on touch and keyboard devices. Existing YAML slot values are reordered, including empty slots; automatic source additions remain after manually configured slots. The editor hides seek distances until skip controls are enabled, cover options when artwork is disabled, and manual accent when automatic accent is enabled. Hidden settings are retained. The bounded in-memory artwork cache retains at most 64 image entries for two minutes; browser HTTP behavior remains authoritative and low-performance mode bypasses preloading.

## Manual app slots (latest 1.9.1)
This supersedes earlier automatic-app instructions: only manually selected slots 1–10 are rendered; legacy auto_apps is ignored. The editor still offers sources discovered from Home Assistant. App rows have a minimum height and scroll when necessary. Apple TV and Music resolve localized source names first, then use media_player.play_media with media_content_type app and the official bundle ID when no matching source exists.

## Siri-style remote (1.9.1)
The remote opens a scrollable silver handset with black tactile-style buttons and directional ring. Back sends `menu`; the single TV/Home key sends `home`. There is no duplicate TV/top_menu key. Power follows the card's confirmation and on/off logic. Play/pause and directional controls target the remote, while volume and mute use the selected volume player and respect its capabilities and configured volume limit. The close button returns to the player.

### Simplified remote and keyboard
The handset now contains directional navigation, Back, TV/Home, keyboard and a small close key only. Home Assistant's Apple TV keyboard services require a config entry ID, detected from entity registry metadata where available. Optional `keyboard_config_entry_id` and `keyboard_sensor` override automatic discovery. When the keyboard-focused sensor turns on, a text input appears inside the open remote; tap it for the native mobile keyboard. Send replaces text, Append adds text and Clear deletes text. The focused input is required; older HA versions without keyboard actions display an unavailable hint. No text is sent automatically.

### Remote size
`remote_size: small` (default) provides navigation, Back, TV/Home and keyboard. `remote_size: full` adds power, playback, mute and volume. Both use tighter spacing. Native microphone streaming to Siri is not supported by the standard Apple TV integration; no microphone control is presented as functional. The optional appletv-siri-voice project requires separate setup and a future verified audio transport integration.

### Automatic keyboard setup and compact editor
The card requests entity registry entries over the Home Assistant WebSocket when the remote is opened, caches the resolved configuration entry and keyboard sensor, and invalidates the lookup when the card configuration changes. Manual overrides remain under Advanced. Normal settings use native two-column HA form grids that wrap on narrow screens, dropdowns, and a collapsed app ordering panel. All YAML keys remain flat.

## 1.9.2 keyboard and haptics
The keyboard opens independently of the remote when the matching focus sensor becomes active, including renamed/localized sensors resolved through registry metadata. A modal dialog fills narrow touch screens and is centered on larger screens. Closing restores the prior card/remote view and suppresses reopening until the focus sensor resets. iOS may require tapping the input before the native keyboard appears. Registry discovery starts on connection and retries failures, with individual-entry fallback. Diagnostics report missing sensor, entry or services. Haptic feedback uses the Home Assistant Companion bubbling haptic event. Compact editor groups adjacent options in native grids. Actual iOS and HA validation required.

## 1.9.3
Keyboard defaults: `keyboard_design: floating`, `keyboard_transfer: live`, `keyboard_trigger: both`. Trigger options: both, remote, card, none (manual keyboard remains available). Live updates use a 180 ms debounce, serial writes, and composition-aware input; Enter flushes pending text. Floating input follows the visual viewport above the native keyboard. Additional presentations: sheet, glass, hybrid, fullscreen. Built-in app-identifying vector artwork is bundled inline, not downloaded; custom logos take precedence and unknown apps fall back to icons. These are stylized identifiers, not official vendor artwork. The editor uses grouped native grids and compact shadow-root spacing; verify against actual HA versions.

## 1.9.4
Floating input combines a frosted background, theme accent border, visible title, live status and short entrance animation (reduced-motion respected). Text transfer and trigger options are unchanged. App artwork scales to the full available tile area with contain fitting; labels retain their own space, icon-only uses the full visual area, and text-only hides the artwork. No new size setting is required.
