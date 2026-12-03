# Performance audit — 3 December 2026

## Executive summary

Implemented targeted resource-lifecycle, background-work, startup image and code-loading optimizations, preserving the existing screens, theme styling, authentication, matching and reveal rules. The original occasional browser crash was **not reproduced or attributed to a proven cause**. This is a code audit with short production browser experiments, not certification of crash-free operation or completion of the requested 30–60 minute game/authentication soak.

The initial entry bundle decreased from 1,829,765 to 1,437,536 bytes (21.4%). Mobile startup now requests one loader photograph rather than both desktop and mobile photographs. Retained JavaScript heap after 100 Admin Console cycles is essentially unchanged; no sustained memory reduction is established.

## Confirmed findings and changes

| Priority | Finding and evidence | Change / impact |
| --- | --- | --- |
| High | Wheel ticking interval and completion timeout had no unmount cleanup; an in-flight response could schedule work after leaving the game. | Track and cancel both handles on unmount; ignore a response after unmount; suppress ticks in hidden tabs. Verified by source inspection, not a live backend spin test. |
| Medium | Loader effect depended on a parent callback identity, and its completion timeout was not cleared. | Keep the latest callback in a ref; initialize the timeline once and clear both RAF and completion timeout. Prevents unrelated parent updates restarting the loader. |
| Medium | Invitation's three timeouts outlived its component. | Retain and clear their handles on unmount. |
| Medium | Synthesized sounds stopped sources without explicit node disconnection. | Disconnect oscillator, gain, noise and fallback filter graphs when finished. Shared AudioContext remains intentionally bounded to one context. No pre-change native-audio leak was measured. |
| Medium | Hub clock updated React state every second while the document was hidden. | Stop its interval while hidden; immediately resynchronize wall-clock time on visibility return. Reveal authorization still relies on existing server rules. |
| Medium | CSS decorative animations had no document-visibility pause. | Pause CSS animations while hidden and resume on visibility return. This does not pause every JavaScript-driven Motion animation. |
| High startup cost | Eager imports included major dashboards, reveal UI and games in one bundle. | Lazy-load Admin, reveal hub, groups modal, golden overlay and eight Workshop activities with Suspense. Only mount the golden overlay when active. Shared preview components remain eager within the lazily loaded hub. |
| High transfer cost | Browser resource records confirmed both loader photographs downloaded at mobile width. | Mount only the matching breakpoint artwork; preserve both designs and update on breakpoint changes. Eliminates the unused desktop image request on mobile. |

## Audit coverage and unconfirmed risks

- Inspected entry imports, production Vite/Express setup, existing compression and static cache handling, dependency inventory, asset inventory, timer/RAF/listener call sites, loader, invitation, audio synthesis, reveal hub, Workshop orchestration, wheel, mailbox, delivery tracking, scratch reveal, snow globe and golden overlay cleanup paths.
- Firestore is initialized once. Inspected snapshot wrappers and consumer effects return unsubscribe callbacks. Mailbox removes both snapshot subscriptions. No orphaned Firestore listener was demonstrated. The delivery screen and hub can subscribe to overlapping records; SDK multiplexing and backend read impact were not profiled. No query/security changes were made.
- The wheel's server clock dependency is stable in its actual parent. The initial suspicion of per-second wheel refetching was rejected after tracing that prop.
- Join confetti and golden-overlay RAF loops already cancel on cleanup. Scratch reveal bounds device-pixel ratio and removes device-motion listeners. Snow globe clears its timers and stops music on unmount. These were not labeled as confirmed leaks.
- Mailbox fetches the conversation collection without pagination. Server rate-limit buckets retain distinct client keys. These are remaining growth risks; neither was demonstrated as the reported browser crash. Changing query/index requirements or rate-limiting behavior needs separate validation.
- Continuous Motion loops, backdrop filters and large shadows remain in the design. No GPU-memory trace was collected, so they remain candidates rather than diagnosed causes. Global reduced-motion support is incomplete; some components already respect the preference.
- Asset inventory found duplicate large PNGs. Disk size alone does not show that these are requested or decoded. Existing source/public URLs were preserved. Image re-encoding and responsive sizes beyond the loader selection were not attempted without a visual comparison.
- Existing compression, hashed-asset caching and font display=swap were retained. No Vercel deployment configuration was identified or changed. No dependency upgrades or new runtime dependencies were introduced.

## Measured bundle comparison

| Metric | Before | After |
| --- | ---: | ---: |
| Entry JavaScript, raw | 1,829,765 | 1,437,536 |
| Entry JavaScript, Python gzip default | 486,389 | 396,358 |
| All JavaScript chunks, raw | 1,829,765 | 1,839,388 |

Code splitting defers work; it does not eliminate all code. Aggregate chunk bytes increased slightly. Small shared icon chunks are emitted by Rollup. The entry bundle is still large and retains shared Firebase and service code. Do not interpret raw bundle savings as equal heap savings.

## Production browser comparison

Original HEAD was archived into an isolated temporary checkout and built with the same installed dependencies. Both builds used the project's production Express server. Each complete run started in a fresh browser page. Chrome headless, 390×844, DPR 1; one sample per scenario. Cold cache disabled; warm reload enabled. Mobile throttling: CPU 4×, latency 150 ms, download 200,000 bytes/s. Observation: 6 seconds normal, 18 seconds throttled. Firebase endpoints blocked; no credentials, backend writes or authenticated flows. LCP describes the invitation/loading experience, not the entire app. Results have high single-sample uncertainty.

| Scenario | LCP before / after | CLS before / after | Heap after forced GC before / after |
| --- | --- | --- | --- |
| cold | 296 / 236 ms | 0.000045 / 0.000045 | 5,123,732 / 5,052,800 bytes |
| warm | 136 / 124 ms | 0.000045 / 0.000045 | 5,142,588 / 5,106,204 bytes |
| mobile-throttled | 3804 / 3312 ms | 0.000884 / 0.000881 | 5,201,924 / 5,142,032 bytes |

Throttled long tasks: before [202] ms; after [168] ms. This is not sustained CPU utilization, an INP measurement, or a GPU benchmark. The 2.5-second LCP target is not met in the throttled sample.

Cold loader image transfer: before 1,704,735 bytes across two requests; after 913,125 bytes across one request. These are browser response transfer sizes including overhead. Decoded/native image memory was not measured.

## Memory and stability stress check

100 Admin Console open/close cycles per build; wait for lazy panel readiness, close, then forced GC every 20 cycles. Authentication was not attempted. Last sample: baseline 6,257,488 bytes; optimized 6,254,744 bytes. Both traces rise during warm-up and remain near 6.26 MB; the short run cannot establish a permanent plateau or absence of leaks.

Optimized DOM counts stayed at 122–123 nodes and 162 event listeners; baseline 116–117 nodes and 160 listeners. Both ended with one document. No uncaught runtime exceptions were recorded in the completed runs. An earlier harness attempt failed because its fixed 250 ms wait was too short for lazy loading; the completed tests wait for panel readiness. Earlier reused-page heap samples were discarded because cross-build navigation retained another document; only fresh-page results are reported here.

Not performed: heap retaining-path snapshots, native/GPU allocation tracing, physical low-end devices, 30–60 minute game soak, authenticated login/logout, live Firestore read accounting, all-game interaction regressions, tab-switch automation, comprehensive screenshot parity or field Core Web Vitals. No crash-free or production-readiness guarantee is made.

## Validation and reproduction

- Production builds passed; existing large-entry and Zod annotation warnings remain.
- TypeScript noEmit passed.
- Existing suite: 41 tests passed. Added 2 passing resource tests for 100 synthesized sounds reusing one context and disconnecting nodes, and hidden-tab allocation prevention.
- git diff --check passed.
- Run tests with installed Node 22.23.2. The default Node 20.16 reporter lacks Map.groupBy; asset tests also need localhost bind permission.
- Browser harness: scripts/performanceBrowser.cjs. Start production Express on a chosen port and an isolated Chrome debugging session on 9335, then run `node scripts/performanceBrowser.cjs PORT LABEL` from the repository. Requires the installed ws package supplied by the existing dependency tree. It opens/closes its own page, blocks Firebase traffic, and writes docs/performance-browser-LABEL.json. It does not start Chrome or the server.
- Raw results: docs/performance-browser-baseline.json, docs/performance-browser-optimized.json, docs/performance-bundles-2026-12-03.json and docs/performance-assets-2026-12-03.json. The older November audit is retained as historical evidence and was not used as this baseline.

## Proposed budgets and follow-up

Use 450 KB gzip as an interim entry-JavaScript ceiling and 1.6 MB raw; count all statically required chunks if chunking changes. Keep total JS near 2 MB raw. Target less than 500 KB per loader image after visual review. Track DOM/listener counts returning to the same range after navigation, not a universal heap ceiling. Use repeated forced-GC samples to investigate sustained growth rather than asserting a leak from one increasing sample.

Retain requested field goals (LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1) but validate them with multiple trials and real-device telemetry. Next investigate heavy animation/compositor activity with the actual crash reproduction, complete long-running game navigation, examine retaining paths and paginate large mailboxes with appropriate indexes and rules testing. Further split shared service code only after module-size analysis to avoid waterfalls and excessive fragmentation.

## Files modified

- src/App.tsx
- src/components/loading/DesiSantaLoader.tsx
- src/features/countdown/CountdownAndRevealHub.tsx
- src/features/invitation/InvitationScreen.tsx
- src/features/workshop/SantasWheelView.tsx
- src/features/workshop/SantasWorkshopHub.tsx
- src/index.css
- src/utils/sound.ts
- src/utils/__tests__/soundResources.test.ts
- scripts/performanceBrowser.cjs
- docs/performance-*.json generated for this audit
- PERFORMANCE_AUDIT.md
