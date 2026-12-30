# AppleTV Player Card

A lightweight Home Assistant dashboard card for Apple TV playback and app shortcuts, with optional remote wake and independent volume control (for example Sonos).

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

## Development
Install Python dependencies from tools/requirements.txt and Playwright Chromium/WebKit. Run python tools/build.py, node --check appletv-player-card.js, python tools/qa.py test, python tools/qa.py bench, python tools/qa.py screenshots, python tools/build_docs.py. Root JS is the installable source; dist is a synchronized copy.
