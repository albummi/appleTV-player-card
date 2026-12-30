# AppleTV Player Card — development contract

## Scope and architecture
Home Assistant Lovelace card, type custom:appletv-player-card, vanilla JS, Shadow DOM, no runtime dependencies. Canonical source and HACS entry point: root appletv-player-card.js. dist/appletv-player-card.js is a generated identical compatibility copy. Do not edit dist manually. Preserve existing YAML and visual design unless owner approves changes. Owner communicates in German; documentation in English.

## Current behavior (1.8.1)
Required media_player entity; optional remote and separate volume player (e.g. Sonos). Power, play/pause, volume ±3%, slider, optional mute. Artwork, app fallback, title/subtitle, remaining time with elapsed playing position, ticker. Up to six selectable app/custom launchers; legacy shortcuts retained when no slots are configured. App selection uses media_player.select_source; custom script/action may run directly. Remote/player wake polling and delays precede standard shortcuts. Editor uses ha-form. Preserve Netflix idle special case pending device verification.

## Workflow
- Read this file, README, docs/manual.md and docs/review.md before changes.
- Branch off main; no automatic merge or release. Keep one directly installable root JS file in every commit.
- Run python tools/build.py, node --check appletv-player-card.js, python tools/qa.py test, python tools/qa.py bench, python tools/qa.py screenshots, python tools/build_docs.py. Verify generated dist and HTML match source. Test Chromium and WebKit; CI HACS check.
- Add regression tests for changed behavior; do not weaken assertions to make CI green. Compare benchmarks on same runner/browser with identical scenarios; report median and p95, not fabricated results.
- Screenshots must render actual card with mock HA, not invented UI. Clearly label mock form/icons; real HA/iPhone/Apple TV acceptance separately required. Update README, manual, screenshots, changelog and review status with features.
- CI green for exact final commit is mandatory before approval; record failures and limitations. No release or merge without owner.
- Keep service calls explicit, no real device actions in tests. Avoid full DOM rebuilds, handle timers on disconnect, preserve editor focus, support reduced motion, avoid untrusted HTML.
## Roadmap (not approved implementation)
See docs/review.md; priorities: lifecycle and service errors, editor stability, source mapping, timer-only update, localization and real-device validation.
