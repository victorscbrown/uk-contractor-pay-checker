# Release candidate RC2

Status: **superseded by [RC3](release-candidate-rc3.md)** (two accessibility fixes from the screen-reader audit), 18 December 2026. Originally frozen for product-owner acceptance on 18 December 2026.
Frozen branch: `rc-2` (branch preview alias https://rc-2.uk-contractor-pay-checker.pages.dev). Git tags cannot be pushed from the build session; the product owner may add an `rc-2` tag on this commit from GitHub's Releases page.
Branch: `holiday-pay-review` (draft PR #1 into the production branch `phase-1-calculation-foundation`; not merged)
Supersedes: [RC1](release-candidate-rc1.md). RC1 evidence still applies except where listed below.

## What changed from RC1

Product-owner request after the RC1 keyboard pass: the desktop layout left about 900px of empty space under the form, the breakdown was cramped in a 480px column with 12px text, and the share actions sat about two screens below the headline.

| Area | RC1 | RC2 |
| --- | --- | --- |
| Result card | Headline, tiles, caveat, full breakdown, then share, save and Start again | Headline, tiles, caveat, then WhatsApp, Email, Copy summary and Save for comparison |
| Breakdown | Inside the result card | Own full-width section "How your pay is worked out" below the form and result card; the two tables sit side by side above 900px; 14px line text (13px on phones) |
| Saved comparisons | Under the result card in the right column | Full width below the breakdown, three cards across |
| Start again (under the result) | Bottom of the result card | Bottom of the breakdown section |
| Hero | 48px top padding, 34px gap | 36px top padding, 26px gap |

Application commits: `9dde1f2` (layout), `369bd2e` (tests). No calculation logic changed.

Measured at 1512px wide (MacBook 14-inch default) with the £500/day, £18 margin example:

- Share via WhatsApp moved from about 1,670px to 928px down the page.
- The empty area under the form after calculating dropped from about 920px to about 150px.
- Breakdown line text went from 12px to 14px.

Total page height is similar (about 2,130px against 2,200px before), because the breakdown text is larger.

## Evidence

| Check | Result | Reference |
| --- | --- | --- |
| Unit tests | 149 passed | 18 December 2026 |
| Local browser suite, desktop and mobile Chromium, axe included | 87 passed, 7 skipped (device-specific) | 18 December 2026 |
| New browser test: breakdown spans both columns, tables side by side, 14px text, share above the breakdown | Passed | `369bd2e` |
| Privacy and storage, production build served with `public/_headers`, desktop and iPhone 13 emulation | Passed, same results as RC1: same-origin requests only; no POST or body; entered values never in a request; no cookies or sessionStorage; no CSP violations or console errors; 36 keys, all `ukcpc:v2:`, expiry at most 10 minutes; Start again leaves only default settings | 18 December 2026 |
| CI on `369bd2e` | See the RC2 freeze commit | push and PR runs |

## Carried over from RC1

- Manual keyboard-only pass (product owner, Mac, Brave, 18 December 2026): passed on RC1. The form is unchanged. The result area changed, so a short keyboard recheck of the result card and breakdown is needed on RC2.
- Physical iPhone checks (recovery, sharing, restore notice) passed on RC1. Sharing code is unchanged; only its position moved.

## Remaining gates before production

1. Header check on the live RC2 preview (open browser developer tools, Network, select the page request, compare with `public/_headers`).
2. Short keyboard recheck of the result card and breakdown on RC2 (Tab from Calculate through the share actions, Save for comparison, the assumptions toggle and Start again).
3. VoiceOver on iPhone, using `manual-accessibility-test-plan-2026-12-13.md`.
4. NVDA on Windows, or a recorded decision that it is not available and whether that blocks release.
5. Product-owner acceptance using `product-owner-acceptance-test-script.md`, recorded as accept or a list of defects.
6. After acceptance: merge PR #1 into `phase-1-calculation-foundation` (production), confirm the production deployment, then choose the domain.
