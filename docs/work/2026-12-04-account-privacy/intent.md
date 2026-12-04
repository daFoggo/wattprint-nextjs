# Intent: account & privacy

Source: user request 2026-12-04 (verbatim, Vietnamese): improve UI, features and business logic of account & privacy; today
they are scattered, ugly, hard to use and illogical. "Xem chỉ huy hoàn thành... không còn debt."
Approval: the user delegated every call; written inline (brainstorming's one-question-at-a-time skipped) and self-approved.

## Problem (read from code and the running app)
1. Account things live in four places: account menu popover, Settings, Privacy page, Alerts page.
2. Turning one email on takes three pages (consent, alert toggles, weekly summary).
3. "Delete account" sits next to "Sign out" in the menu, and again in Privacy.
4. Household members and invites are hidden inside "Privacy".
5. An account without a home cannot open Privacy at all, so cannot manage consents or see what was sent.
6. No account page: no name, password, two-factor, sessions.
7. No way to get a copy of one's data.

## Outcome
One Settings area where each job has one obvious place, usable by owner, member, demo visitor and a homeless account,
on desktop and phone, in vi and en.

## Out of scope
Expo app (it has no account/privacy screens today). Changing email address. Avatar upload. Consent model changes.
