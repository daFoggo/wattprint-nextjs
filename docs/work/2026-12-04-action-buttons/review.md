# Review (lane M)

Base a5fcd51, snapshot 2448922. R1 full: must=1 should=2 minor=2. No R2: the fixes are tests and exports, no independent recheck.

- Must 1 (code in packages/ with one consumer). Ruling: kept; the task and design doc name the package. Cost if wrong: move four files to apps/dashboard/components/shared. Later resolved by commit 7fea8b1: the four files moved to `apps/dashboard/components/shared`.
- Should 2 (keycloak-theme `min-h-6`). Ruling: not part of this change (another agent's work). Done: the jar was rebuilt and Keycloak restarted.
- Should 3 (no test for busy sources): fixed, `pending-button.test.tsx`.
- Minor 4 (extra exports), 5 (empty assertion): fixed.

`pnpm check`: 17/17. Not checked: browser, build, e2e.
