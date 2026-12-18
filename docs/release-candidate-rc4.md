# Release candidate RC4

Status: **superseded by [RC5](release-candidate-rc5.md)** (cards aligned on desktop), 18 December 2026.
Frozen branch: `rc-4` (branch preview alias https://rc-4.uk-contractor-pay-checker.pages.dev). The product owner may add an `rc-4` tag on this commit from GitHub's Releases page.
Branch: `holiday-pay-review` (draft PR #1 into the production branch `phase-1-calculation-foundation`; not merged)
Supersedes: [RC3](release-candidate-rc3.md), which includes RC2's layout and the screen-reader fixes.

## What changed from RC3

- Defect reported by the product owner on the RC2 preview (Mac, Brave): on desktop the result card stayed pinned while scrolling and slid over the full-width breakdown. Cause: the results column kept `position: sticky` from RC1, and the breakdown spans both columns below it since RC2. Fix in `8af4597`: the column is no longer sticky. New browser test scrolls the page and checks the card never overlaps the breakdown; it fails on the old styles.

## Evidence

| Check | Result | Date |
| --- | --- | --- |
| Unit tests | 149 passed | 18 December 2026 |
| Local browser suite, desktop and mobile Chromium, axe included | 90 passed, 8 skipped (device-specific) | 18 December 2026 |
| New overlap test against the RC3 styles | Failed at scroll position 600px, as expected | 18 December 2026 |
| CI | See the RC4 freeze commit | push and PR runs |

## Remaining gates before production

1. Header check on the live RC4 preview (developer tools, Network, the page request, compare with `public/_headers`).
2. Short keyboard recheck of the result card and breakdown (from RC2's layout change).
3. VoiceOver: the 5-minute script in the [screen-reader audit](screen-reader-audit-2026-12-18.md) (main question: is a calculation error read once or twice?), or a recorded product-owner decision to accept the automated audit for release.
4. NVDA on Windows, or a recorded decision that it is not available and whether that blocks release.
5. Product-owner acceptance using `product-owner-acceptance-test-script.md`.
6. After acceptance: merge PR #1 into `phase-1-calculation-foundation`, confirm the production deployment, then choose the domain.
