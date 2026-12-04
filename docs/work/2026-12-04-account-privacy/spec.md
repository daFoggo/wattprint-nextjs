# Spec: account & privacy

Approval: delegated by the user, self-approved 2026-12-04.

## Settings area: four tabs (sub-routes, shared header + tab links)
| Route | Tab (vi) | Holds |
|---|---|---|
| `/dashboard/settings` | Nhà | home profile, location, bill cycle (owner); household: members, invite, join by code, leave |
| `/dashboard/settings/account` | Tài khoản | name, email; edit name, change password, set up 2FA, devices & sessions; language, theme; sign out; delete account |
| `/dashboard/settings/notifications` | Thông báo | email permission, anomaly alerts, tier alerts, weekly summary |
| `/dashboard/settings/privacy` | Quyền riêng tư | AI sharing (Wappi, voice, detail level), outbound log, what is kept, download my data, delete history, delete chats, how AI |

## Requirements
- R1 Every tab opens for an account without a home. Home-only parts are replaced (Nhà: NoHome) or left out (privacy:
  kept, detail level, history deletion; notifications: weekly/alert toggles stay, they are per account).
- R2 Account menu: name/email, link to Account, theme, language, sign out. No delete there.
- R3 Delete account exists once: bottom of Account. A refusal because others are in the home links to the Nhà tab.
- R4 Security actions go to Keycloak (`kc_action` = UPDATE_PROFILE, UPDATE_PASSWORD, CONFIGURE_TOTP) and return to
  Account with a success or cancelled notice. Sessions link to Keycloak's account console. Demo guests
  (email `@guest.wattprint.local`) see none of this, only an explanation.
- R5 A name changed in Keycloak reaches the account service's profile (members list shows it).
- R6 Notifications: with email permission off, the three email toggles say nothing will be sent and offer the switch
  right there. Turning a toggle on while permission is off asks nothing hidden: the notice stays visible.
- R7 The Alerts page keeps its two alert toggles (contextual) and links to Notifications.
- R8 Download my data: one JSON file with profile, preferences, consents, outbound log (30 days), and when there is a
  home: home, retention overview, members (owner/member only). No energy readings (said on the button).
- R9 vi and en, phone width without horizontal scroll, keyboard reachable.

## Areas of concern
- `kc_action` return: the callback must not become an open redirect: the destination is a constant, chosen only by the
  presence of `kc_action_status`, whose value is checked against success|cancelled|error.
- Name sync writes on the authz hot path: write only when the claim differs; an absent name claim changes nothing.
- Export is a GET route with the session cookie: own data only (backend scopes by token), `no-store`, attachment.

## Design (Settings, app screen, existing system)
One recipe on all tabs: width max-w-4xl; each section a bordered tile with title left, controls right from md (`Tile side`, same as Hairline SettingsForm); rows are `SettingRow` (icon, name, one line, control) in divide-y. Account's one large thing is the identity card; delete sits last with a destructive border. Notifications: one email permission switch, then what is worth an email (warning when permission is off).
