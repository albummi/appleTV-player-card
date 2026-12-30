# AppleTV Player Card

A lightweight Home Assistant dashboard card for Apple TV playback and app shortcuts, with optional remote wake and independent volume control (for example Sonos).

![Illustrated card preview (not a device screenshot)](docs/marketing/card-preview.svg)

## Features
- Artwork, metadata, play/pause, power and remaining time
- Volume slider, +/- and optional mute
- Six configurable app or custom action shortcuts, legacy YAML shortcuts
- Visual configuration editor and responsive layout
- Standalone JavaScript; no runtime dependencies

## Install
Add this repository to HACS as a custom Dashboard repository, or copy [appletv-player-card.js](appletv-player-card.js) into your Home Assistant www directory and register it as a module resource.

```yaml
type: custom:appletv-player-card
entity: media_player.appletv
remote_entity: remote.appletv
volume_entity: media_player.arc
app_launch_1: apple-tv
app_launch_2: netflix
mute_button: true
```

[Full manual](docs/manual.md) · [Developer guide](AGENTS.md) · [Review and known limitations](docs/review.md) · [CI and mock screenshots](https://github.com/albummi/appleTV-player-card/actions)

Built-in app launchers use media_player.select_source; available names depend on your device. Mock browser tests are not live Apple TV validation. Screenshot artifacts are produced by CI; no real-device images are claimed.

## Troubleshooting
Idle is powered on: the power button sends turn_off. Off and standby send turn_on; unknown/unavailable disable power. Artwork falls back to known app icons (including app IDs) and a generic media icon, even without configured shortcuts. UI language follows Home Assistant (DE/EN/IT/ES, English fallback). The separate volume entity must support volume_set/mute. See [manual](docs/manual.md) for all settings and [changelog](CHANGELOG.md) for changes.

## Development
Install Python dependencies from tools/requirements.txt and Playwright Chromium/WebKit. Run python tools/build.py, node --check appletv-player-card.js, python tools/qa.py test, python tools/qa.py bench, python tools/qa.py screenshots, python tools/build_docs.py. Edit ordered src/*.js and translations/*.json; the build generates both installable files. Run python tools/performance_compare.py after fetching full Git history for paired 1.8.1 comparisons. CI artifacts contain real mock-render screenshots and the searchable HTML manual.

## 1.9.0 development preview
Four layouts: classic, frosted, compact and launcher. Optional seek bar, configurable skips, remote panel, automatic source shortcuts, custom logo URLs, multiple volume players, volume cap, power confirmation, haptics, and grouped visual editor. The existing default remains classic. See the [manual](docs/manual.md) for all settings. Development branch only; device and final CI acceptance pending.

## 1.9.1 development
Reorder six app slots by dragging or arrow buttons. Contextual editor fields hide irrelevant choices. Shared artwork cache and incremental updates reduce repeated work. CI generates four-design light/dark screenshots and bilingual marketing assets; find these in Actions artifacts. Actual Home Assistant acceptance remains required.

### App launcher update
Configure up to ten manual slots (app_launch_1 through app_launch_10). Automatic app insertion has been removed; old auto_apps settings are ignored. Apple TV and Music use localized source aliases and official tvOS bundle IDs as a direct-launch fallback.
