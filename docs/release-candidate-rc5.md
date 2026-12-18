# Release candidate RC5

Status: **frozen for product-owner acceptance**, 18 December 2026
Frozen branch: `rc-5` (branch preview alias https://rc-5.uk-contractor-pay-checker.pages.dev). The product owner may add an `rc-5` tag on this commit from GitHub's Releases page.
Branch: `holiday-pay-review` (draft PR #1 into the production branch `phase-1-calculation-foundation`; not merged)
Supersedes: [RC4](release-candidate-rc4.md), which includes RC2's layout, RC3's screen-reader fixes and RC4's overlap fix.

## What changed from RC4

Product-owner request: remove the gap under the form card on desktop. Commit `203210d`. No calculation change.

- The form and result cards share their own row and end on the same line.
- With Your settings open, the form is taller than the result card. The result card now follows the scroll beside the form and stops level with the form's bottom edge. It never covers the breakdown below.
- Phones and tablets up to 900px wide are unchanged.

## Evidence

| Check | Result | Date |
| --- | --- | --- |
| Unit tests | 149 passed | 18 December 2026 |
| Local browser suite, desktop and mobile Chromium, axe included | 91 passed, 9 skipped (device-specific) | 18 December 2026 |
| New test: equal card bottoms with settings closed and open; card never covers the breakdown or drops below the form at any scroll position | Passed | 18 December 2026 |
| CI | See the RC5 freeze commit | push and PR runs |

## Remaining gates before production

1. Header check on the live RC5 preview (developer tools, Network, the page request, compare with `public/_headers`).
2. Short keyboard recheck of the result card and breakdown (from RC2's layout change).
3. VoiceOver: the 5-minute script in the [screen-reader audit](screen-reader-audit-2026-12-18.md) (main question: is a calculation error read once or twice?), or a recorded product-owner decision to accept the automated audit for release.
4. NVDA on Windows, or a recorded decision that it is not available and whether that blocks release.
5. Product-owner acceptance using `product-owner-acceptance-test-script.md`.
6. After acceptance: merge PR #1 into `phase-1-calculation-foundation`, confirm the production deployment, then choose the domain.
