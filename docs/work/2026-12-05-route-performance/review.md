# Review

R1 full: must=0 should=1 minor=4, all fixed. R2 scoped: all addressed, ship.
Base ea78a30 (R1 snapshot 042db6f). Should fix has no automated test (layout shift).
Verify: pnpm check, skills diff, routing cmp, turbo build: EXIT 0.
Not verified before push: signed-in rendering, mutation freshness.
