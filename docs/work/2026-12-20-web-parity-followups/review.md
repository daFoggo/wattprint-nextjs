# Review: web parity follow-ups (2026-12-20)

Lane M. Base 62abcfd. Budget: R1 full + up to two scoped rounds; used R1 and R2.

## R1 (full), snapshot ee6ab71

must=1 should=0 minor=4. Fixed in one pass, each with a test that failed first:

1. Must: an expired card (stored status still `proposed`) swallowed the next question. Fix: `isOpen` in
   `voice-confirm.ts` also checks `expires_at`; used by `voiceCard` and the voice turn.
2. Minor: the crumb test accepted every `settings.tabs` key; now only the three `DashboardCrumbs` passes.
3. Minor: an unrelated `toWav` reformat in `voice.ts`; reverted.
4. Minor: a reply over 500 characters got 422 and was dropped; classify gets at most 500 characters.
5. Minor: a failed spoken line after a done action failed the turn; `say` now returns no audio instead.

Declined to judge in R1: Interrupt while Wappi reads the card. Ruling: it keeps the card waiting for a spoken reply
(the app leaves it for a tap) — the spec says nothing about Interrupt, Hairline's session gives the turn no signal for
it, and the card stays tappable on screen either way — cost if wrong: one extra spoken reply is classified for a card
the user meant to tap.

## R2 (scoped), snapshot 7df9d80

All five addressed; verdict ship. One new Minor, fixed after the loop with a failing test first: a long change of
mind was asked cut at 500 characters; now only the copy sent to classify is cut.

## Checks

- Tests: features/copilot, app/api/copilot, features/home, config: 211 passed.
- Live (local stack, demo guest): members breadcrumb reads "Bảng điều khiển / Cài đặt / Thành viên"; the classify
  route reaches the backend (403 `consent_required` without consent, 422 on a bad body). Not run live: a spoken
  confirm end to end — the only local owner account has no test password in the repos, and the demo guest is a viewer
  (Wappi proposes no actions to it). The turn flow is covered by `voice-mode.test.tsx` (12 cases).
- Province link: covered by `features/home/__tests__/queries.test.ts` (`isHomeOwner`); the demo home has a province,
  so the unset branch was not seen live.
- Local state restored after the checks: the guest's Wappi consent turned back off, its test conversation deleted.
- Final tree (2baf95a): `pnpm turbo run build --filter=dashboard --filter=web` 2/2 successful. Verify: one run exited 1
  without a failing test in its output; the rerun (and the run before the commit) passed, Tasks 17/17, no diff/cmp output.
