# Spec: slow routes

Intent: every route on prod loads slowly. Fix it fully.

Requirements
- Breadcrumb reads only what the ids in the URL need (routing doc 6.4); ordinary pages read nothing for it.
- Independent reads start before the first await; tiles that do not depend on each other do not block each other.
- Per-user data stays fresh after mutations; permission checks stay next to the data.
- Client components receive only the message namespaces they use; a missing namespace is a bug.
- The closed Wappi panel body loads on open; keyboard shortcut and provider state keep working.
- Copilot reads go through authenticated GET route handlers, not Server Actions. Nothing is sent before consent; no start screen while consents are unread.

Areas of concern
- Auth and cache headers of the new GET handlers (/api/copilot/consents, conversations, conversations/[id]); web rewrite and proxy coverage.
- The @crumbs parallel slot: default.tsx, soft navigation, every dashboard route covered.
- Plan/Alerts/Privacy/Settings restructuring keeping roles (demo viewer, member) unchanged.
