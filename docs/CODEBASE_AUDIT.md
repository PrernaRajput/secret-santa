# Codebase audit — 6 December 2026

## Status

Initial critical-path investigation; the requested full application audit is **not complete**. This is not production-readiness certification. No production data, invitations, assignments, or deployed rules were changed.

## Architecture and scope inspected

React/Vite frontend; Express API in `server.ts`; signed invitation session helpers in `server/sessionAuth.ts`; direct Firebase client services for event, group, and Workshop data; Firestore rules enforce database access. No `api/` Vercel Functions directory exists in this checkout. Package scripts, TypeScript configuration, Vite configuration, ESLint configuration, authentication handlers, participant rules, match rules, group update rules, and the two matching entry points were inspected.

## Findings

### High — session event consistency (fixed)

Invitation exchange returned a participant profile without checking that its event matched the invitation. Session restoration checked the participant key but not whether the invitation or participant had changed events. Inconsistent records could therefore return a profile under the wrong event context.

`server.ts` now rejects mismatched participant events during exchange and rejects changed invitation/participant events during restoration. Restoration revokes the session and clears its cookie on mismatch. Missing profiles retain the existing onboarding behaviour.

Validation: five isolated handler assertions passed: mismatched exchange rejected; valid exchange accepted; valid restoration accepted; changed invitation event rejected; changed participant event rejected. Lookups were injected in memory; no database was used.

### High — participant keys act as database capabilities (unresolved)

`firestore.rules`, `/participants/{participantKey}` permits get by valid hash-shaped key without authenticated ownership. The participant profile-edit branch similarly lacks authenticated ownership checks. `/matches/{participantKey}` checks server reveal time but not authenticated ownership for participant reads. Anyone obtaining a participant key can potentially exercise these capabilities directly, bypassing the Express cookie checks.

This requires tracing every key disclosure and migrating participant database access to an authenticated ownership model or an authorised server boundary. Adding a blanket Firebase sign-in requirement alone would break reusable invitation access; anonymous sign-in alone would not establish ownership. The issue has not been fixed or exercised against production.

### Medium — runtime-local sessions (unresolved)

`createApiRouter` defaults to an in-memory session map. Restoration requires a matching map entry, so a restart or request routed to a different process loses the session even if the signed cookie remains valid. A durable session/revocation design is needed for multi-instance deployments.

### Matching concurrency (investigation outstanding)

Both matching entry points inspect matched state before preparing writes. Concurrent request behaviour, assignment atomicity, exclusions, missing profiles, and rollback boundaries still require emulator-backed validation. A pre-write frontend check is not evidence of idempotency.

## Verification matrix

| Area | Status | Evidence / remaining work |
| --- | --- | --- |
| Invitation event consistency | Fixed and verified | Five isolated handler assertions |
| Authentication lifecycle overall | Partially verified | Handlers reviewed; expiry, rotation, cross-device and browser cookies need further checks |
| Group-scoped permissions | Partially verified | Rules inspected; emulator role matrix outstanding |
| Matching and reveals | Partially verified | Entry points and reveal rules inspected; concurrency and end-to-end enforcement outstanding |
| Registration, avatars, themes, navigation | Not verified | Successful compilation is not functional validation |
| Mailbox and delivery tracking | Not verified | Multi-participant routing/privacy checks outstanding |
| Games, gingerbread, snow globe and rewards | Not verified | Persistence, limits, gestures and lifecycle checks outstanding |
| Organiser/admin workflows | Not verified | Permission and interaction checks outstanding |
| Responsive design/accessibility | Not verified | Requested viewport and keyboard checks outstanding |
| Performance/memory | Partially verified | Build sizes available; no browser profiling performed |

## Quality checks

- `npm run lint`: passed; this script runs TypeScript, not JavaScript ESLint.
- `npx eslint firestore.rules`: passed. This is static rule linting, not an access-control proof.
- `npm run build`: passed. Vite reports a Firebase vendor chunk over 500 kB and third-party Zod annotation warnings.
- Backend: five direct handler assertions passed with injected records.
- HTTP integration: attempted local listener was blocked by sandbox `EPERM`; direct handler checks were used instead. These do not verify transport, middleware or cookie behaviour in a browser.
- Firestore emulator, dependency vulnerability scan, browser interactions, accessibility and runtime performance: not performed.
- No permanent test files or dependencies added; no removed Platform Audit Logs infrastructure recreated.

## Changes

- `server.ts`: bind invitation/session profile responses to the correct event.
- `docs/CODEBASE_AUDIT.md`: findings, evidence and remaining scope.

The highest-priority remaining work is securing participant ownership without breaking invitation portability, followed by emulator tests for cross-group access and atomic matching. Full feature and browser validation remains outstanding.
