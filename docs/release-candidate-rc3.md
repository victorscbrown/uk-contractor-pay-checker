# Release candidate RC3

Status: **superseded by [RC4](release-candidate-rc4.md)** before testing (desktop overlap bug reported on RC2), 18 December 2026.
Frozen branch: `rc-3` (branch preview alias https://rc-3.uk-contractor-pay-checker.pages.dev). The product owner may add an `rc-3` tag on this commit from GitHub's Releases page.
Branch: `holiday-pay-review` (draft PR #1 into the production branch `phase-1-calculation-foundation`; not merged)
Supersedes: [RC2](release-candidate-rc2.md). RC2's layout and evidence still apply except where listed below.

## What changed from RC2

Two accessibility fixes from the [screen-reader audit](screen-reader-audit-2026-12-18.md), commit `b72bda7`. No calculation or layout change.

- The £ and % symbols beside fields are hidden from screen readers, which read them as separate items before each field.
- The "Advanced assignment cost assumptions" disclosure is now 30px tall (was 14px), meeting the WCAG 2.2 24px minimum target size.

## Evidence

| Check | Result | Date |
| --- | --- | --- |
| Unit tests | 149 passed | 18 December 2026 |
| Local browser suite, desktop and mobile Chromium, axe included | 89 passed, 7 skipped (device-specific) | 18 December 2026 |
| Screen-reader audit on iPhone emulation (proxy for AT-09 and AT-10) | Passed after the two fixes; one item needs a real VoiceOver check (below) | 18 December 2026 |
| CI | See the RC3 freeze commit | push and PR runs |

## Remaining gates before production

1. Header check on the live RC3 preview (developer tools, Network, the page request, compare with `public/_headers`).
2. Short keyboard recheck of the result card and breakdown (from RC2's layout change).
3. VoiceOver: either the 5-minute script in the screen-reader audit (main question: is a calculation error read once or twice?), or a recorded product-owner decision to accept the automated audit for release.
4. NVDA on Windows, or a recorded decision that it is not available and whether that blocks release.
5. Product-owner acceptance using `product-owner-acceptance-test-script.md`.
6. After acceptance: merge PR #1 into `phase-1-calculation-foundation`, confirm the production deployment, then choose the domain.
