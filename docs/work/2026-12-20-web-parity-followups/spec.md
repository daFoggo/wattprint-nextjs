# Web parity follow-ups (2026-12-20)

Lane M. Four items from the parity audit (`docs/work/2026-12-20-web-app-parity/audit.md`) and the owner.

## Requirements

1. **Voice confirmation of Wappi's cards** (audit gap #3). In voice mode, when an answer proposes a card, Wappi reads
   the card after the answer ("<title>. Nói Xác nhận hoặc Huỷ.") and shows it under Wappi. The next spoken turn
   answers it, as the app does (`wattprint-expo/src/features/copilot/voice/confirm-by-voice.ts`):
   - only kinds the server can undo (`create_watch`, `set_notification_preference`, `start_plan`) take a spoken yes,
     and only at confidence ≥ 0.8; any other card is read with "press Confirm on the card" and not listened for;
   - `cancel` cancels; `modify` cancels the card and sends the reply as a new question; `needs_tap` says a tap is needed;
   - an unclear reply (or no words) is asked once more, then the card is left for a tap;
   - a card tapped or expired meanwhile no longer waits: the next words are a question;
   - the reply is masked (`privacy.ts` `redact`) before it is sent to classify.
   Proxy: `POST /api/copilot/voice/classify-reply` `{transcript ≤500, action_id uuid, locale vi|en}`, strict, 4 KB cap,
   backend codes passed through.
2. **Province link by role** (audit gap #4). The Overview weather tile's "set province" link shows only to the owner
   (`role === "owner"`), as in the app; others see nothing there.
3. **Breadcrumb labels.** Every static dashboard segment has a label in both languages (`members` was raw). A test walks
   `app/[locale]/(dashboard)` so a new page without a label fails.
4. **Citation marks in voice captions.** Not applicable on web: the voice mode shows no caption text, and the backend's
   `spoken()` (`services/copilot/copilot_service/services/voice.py`) removes `[n]` before voicing. No change.

## Areas of concern

- Safari cannot play the live voice (MSE): there the stored answer and the card's question are fetched and joined as
  one MP3 blob, so the voice starts after both have downloaded.
- The classify call needs the Wappi consent; without it the route returns the backend's 403, and the card stays for a tap.
