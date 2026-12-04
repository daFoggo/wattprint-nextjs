# Action buttons (lane M)

Goal: shared buttons that own icon, variant and pending state, so call sites cannot forget them.

Requirements:
- `action-icons` is server-safe; `PendingButton` shows pending for a promise from `onClick`, for its form's action (submit), or `loading`.
- A rejection passes through (a Server Action redirect arrives as one).
- `IntentButton` adds icon and default variant, both overridable; icon-only requires `aria-label`.
- Every dashboard button that calls a Server Action or async work shows pending.
- Rules recorded in docs/design-system.md "Component rules".

Areas of concern: `components/shared/locale-switch.tsx` was changed back by someone else and is out of this change.

Approval: the package location comes from the task and the design doc, which name `@workspace/ui-patterns` for the
shared action component, although only the dashboard imports it (monorepo rule: second consumer). Owner to confirm.
