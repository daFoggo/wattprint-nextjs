# Review (lane M) - web
R1 base 5b806db828cdb936e34aa30905d4854ae99ce87f, Snapshot 4e8f60312e1b1390ad03675dead358f48f0f0c96. Verdict R1: fix 1, 2, 3.
1 Must: live speech kept voicing after interrupt/leave -> fixed: liveSpeech owns an AbortController, aborted on turn abort, element pause/ended, and on failure; feed/end skip when aborted; test "voices nothing more once it is stopped".
2 Should: first sentence fails, others keep streaming -> fixed (queue aborts its controller when broke).
3 Should: no test for server.ts speak -> fixed: __tests__/speak.test.ts.
4 Minor: MediaSource URL leak -> fixed (revoked when the element ends/pauses, via the same controller).
5 Minor: unknown party reads "former provider" -> Ruling: keep. Mapping only the retired id would put that vendor's name back into the code; an unknown id reading as "former provider" is the deliberate fallback (cost if wrong: a future new recipient shows as former until its words ship; the backend test list and sent.ts keys change together).
Declined to judge (reviewer): mid-answer failure leaves rest silent (spec only asks fallback when nothing played).