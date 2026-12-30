# Static review — 1.8.1
Baseline: main 0a37858fa854b8378c38ee126c1565ad4651aa19.
Root file is 1.8.1, dist was 1.6.0; previous syntax CI checked only dist. Build now synchronizes them; no runtime behavior change intended.
Implemented in source: power, play/pause, remote wake, volume, mute, remaining time, ticker, artwork, fallback, app/custom/legacy launchers, editor, responsive CSS. These are source observations, not device-test results.

| Finding | Priority | Proposed acceptance |
|---|---|---|
| Idle counted as asleep for power (Netflix idle visual exception inconsistent) | High | Verify actual device idle and power semantics |
| Single shared wake timeout; disconnect can leave busy state; concurrent power/shortcut race | High | Cancellation, reconnect and concurrent action tests |
| Service promises ignored; rejection can leave UX misleading | High | Simulated rejection, recovery and error feedback |
| Editor recreates ha-form on every value change | High | Focus, scroll, typing, schema changes on mobile |
| 1-second forced full update despite entity reference guard | Medium | Timer-only update, idle/offscreen work and same-run comparison |
| Fixed app source names; README previously promised com.apple.TV | Medium | Validate source_list and real Apple TV app launch |
| Logo depends on configured launchers, broken artwork not handled | Medium | Independent fallback and image-error tests |
| Ticker uses capped span width; no resize invalidation or reduced motion | Medium | Overflow, resize and reduced-motion tests |
| No locale files, hardcoded German/English | Medium | DE/EN/IT/ES with key parity |
| Volume controls ignore supported_features; mute may remain actionable when unavailable | Medium | Capability and unavailable tests |
| No explicit slider label | Low | Accessibility check |

## Evidence status
Initial static review only; new automated suite exercises existing intended behavior. Known defects are documented, not silently reclassified as passing tests. Actual CI results, screenshots and measurements must be inspected for the exact commit. No live HA or hardware tested.

## Follow-up 1.8.2-dev
Power, app fallback, cancellation, service errors, timer-only clock, volume capabilities, resize/reduced motion, editor form reuse and four-language build have implementation changes and regression coverage. Previous modular head d97320d passed browser and performance jobs; HACS failed only topics and README images. New candidate must be verified independently. Remaining risks: actual tvOS wake timing, native HA form behavior, image handling on real devices, HACS topics metadata, full locale audit. Illustration is not a screenshot.
