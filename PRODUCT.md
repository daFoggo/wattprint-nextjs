# WattPrint

Inferred from the repository (README, docs, the app) on 2026-12-04, not from an interview. Correct anything that is wrong.

## Platform

web (the mobile app lives in `wattprint-expo`)

## Users and jobs

Households in Vietnam that want to see what uses their electricity, what the bill will be, and what to do about it. A home has an owner and members; a visitor can open a demo home.

## What it does

Splits a home's power use by device (NILM), forecasts the bill by tariff tier, raises alerts, tracks saving plans, and answers questions or runs confirmed actions through the assistant Wappi.

## Constraints

- Vietnamese first, English second.
- Privacy: AI use is opt-in; people can export and erase their data.
- Hairline UI first, then shadcn; rules in `docs/design-system.md`.
- Keyboard and screen-reader use must work; both themes; widths 375 to 1440.

## Open

Positioning against other products and any public claims are not decided here.
