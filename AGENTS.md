# AppleTV Player Card — development contract

## Scope and architecture
Home Assistant Lovelace card, type custom:appletv-player-card, vanilla JS, Shadow DOM, no runtime dependencies. Canonical sources: ordered src/*.js and translations/{en,de,it,es}.json. HACS entry point: generated root appletv-player-card.js. dist/appletv-player-card.js is a generated identical compatibility copy. Do not edit dist manually. Preserve existing YAML and visual design unless owner approves changes. Owner communicates in German; documentation in English.

## Current behavior (1.8.2-dev)
Required media_player entity; optional remote and separate volume player (e.g. Sonos). Power, play/pause, volume ±3%, slider, optional mute. Artwork, app fallback, title/subtitle, remaining time with elapsed playing position, ticker. Up to six selectable app/custom launchers; legacy shortcuts retained when no slots are configured. App selection uses media_player.select_source; custom script/action may run directly. Remote/player wake polling and delays precede standard shortcuts. Editor uses ha-form. Preserve Netflix idle special case pending device verification.

## Workflow
- Read this file, README, docs/manual.md and docs/review.md before changes.
- Branch off main; no automatic merge or release. Keep one directly installable root JS file in every commit.
- Run python tools/build.py, node --check appletv-player-card.js, python tools/qa.py test, python tools/qa.py bench, python tools/qa.py screenshots, python tools/build_docs.py. Verify generated dist and HTML match source. Test Chromium and WebKit; CI HACS check.
- Add regression tests for changed behavior; do not weaken assertions to make CI green. Compare benchmarks on same runner/browser with identical scenarios; report median and p95, not fabricated results.
- Screenshots must render actual card with mock HA, not invented UI. Clearly label mock form/icons; real HA/iPhone/Apple TV acceptance separately required. Update README, manual, screenshots, changelog and review status with features.
- CI green for exact final commit is mandatory before approval; record failures and limitations. No release or merge without owner.
- Keep service calls explicit, no real device actions in tests. Avoid full DOM rebuilds, handle timers on disconnect, preserve editor focus, support reduced motion, avoid untrusted HTML.
## Approved fixes and acceptance
Power: off/standby turn on, idle/playing/paused/on turn off without remote wake; unknown/unavailable disabled. Pending wake delays canceled on disconnect/config/power. Artwork: valid cover first, known app icon by name/ID/source independent of slots, generic media icon otherwise; shortcut grid takes precedence. Four locale files with equal keys and English fallback. Preserve form DOM for ordinary edits. Remaining clock updates separately. Run tools/performance_compare.py with full history; baseline 0a37858fa854b8378c38ee126c1565ad4651aa19, three paired observations, 1×/4× CPU, 1/10/30 cards, desktop/mobile, frame intervals. Keep docs/search and release asset workflow current. Release requires owner approval and green CI. HACS topics require repository metadata access; real HA and hardware acceptance remain separate.

## 1.9.0 feature branch
Owner approved all proposed playback, source, remote, volume, design, editor and performance enhancements. Branch feature/1.9.0-media-design-performance is based on QA head da671f6. Preserve legacy YAML; new playback controls opt-in. Runtime modules 05-shared (shared clock/cache), 15-design (CSS), 25-features (controls/design/diagnostics) supplement existing modules. Preview must never call HA services. Seek uses media_seek only with valid position/duration and capability. Remote commands depend on device. Keep configured volume limits on outgoing volume_set calls. Haptics best effort only. Verify each design at desktop/mobile sizes, editor focus and scroll, remote panel, source selection, cache invalidation, shared timer lifecycle, low performance, reduced motion. Do not claim real-device or feature completeness before test evidence. Remaining full parity work includes robust native HA editor schema localization, source sorting, context-sensitive fields, asset-backed marketing screenshots and measured performance comparison; no merge or release without approval.

## 1.9.1 follow-up
Branch feature/1.9.1 based on 686d1d7. Fix test collision between preview and main card; add drag/drop and arrow ordering of six slots, contextual fields, translated options, bounded shared artwork cache, remote-state watching, seek aliases, theme/design screenshots and screenshot-based marketing. Cache keeps Image objects only, not a persistent offline cache; HTTP caching remains browser controlled. Exact-head tests and physical HA/iOS acceptance pending. HACS topics require owner metadata change. No automatic merge.

## 1.9.2 follow-up
Branch feature/1.9.2 from 54194c1. Keyboard dialog independent of remote, preserve previous view, suppress reopen until focus resets, resolve registry on connection, ignore stale lookup results. Native haptic event. Verify real HA keyboard actions and sensor on iPhone; browser autofocus is not guaranteed. Keep previous branch unchanged.
