# Spec (lane M)

Bug: the Wappi consent prompt (data goes to an outside AI provider) appeared after the chat start screen had shown.
Cause: unread consents (undefined) rendered like "agreed".
Required: until consents are read, no start screen or composer, a sized skeleton instead; then the consent-required state or the chat. The failed-read branch stays. Nothing is sent before agreement. Panel and full page.
