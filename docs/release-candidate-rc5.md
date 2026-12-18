# Release candidate RC5

Status: **accepted by the product owner** 18 December 2026 15:46 GMT (frozen for acceptance earlier the same day).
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

1. ~~Header check on the live RC5 preview.~~ **Passed** 18 December 2026 15:03 GMT. Read from https://rc-5.uk-contractor-pay-checker.pages.dev in the Claude desktop app's built-in browser on the product owner's Mac (same-origin fetch of `/` and of `/assets/index-Dkc4OPqm.js`, both 200). All seven headers in `public/_headers` are served exactly as written on the page and on the script asset: Content-Security-Policy, X-Content-Type-Options `nosniff`, Strict-Transport-Security `max-age=31536000`, Referrer-Policy `strict-origin-when-cross-origin`, X-Frame-Options `DENY`, Permissions-Policy `camera=(), microphone=(), geolocation=()`, Cross-Origin-Opener-Policy `same-origin`. `X-Robots-Tag: noindex` is present on the preview alias, as intended. No cookies set. Cloudflare also adds its own headers: `Access-Control-Allow-Origin: *` (Pages default for static files; no credentials are involved) and Network Error Logging (`NEL`/`Report-To`, failure reports only, `success_fraction` 0), which sends no calculator data. Recheck once on the production domain after the merge, because `X-Robots-Tag: noindex` must not appear there.
2. ~~Short keyboard recheck of the result card and breakdown.~~ **Done** 18 December 2026 15:33 GMT by the product owner on RC5; no issues reported.
3. ~~VoiceOver.~~ **Passed** 18 December 2026 by the product owner on a physical iPhone, iOS 27.3, Safari, RC5 (AT-09 and AT-10). Fields read sensibly (name, box type, hint); the result was announced once; a calculation error (tax code ZZ99) was read once, so the focus move to the error alert does not cause a double announcement on VoiceOver. No change needed.
4. ~~NVDA on Windows.~~ **Skipped by product-owner decision** 18 December 2026 15:35 GMT; not a release blocker. Reasons: standard native controls and ARIA patterns only; the automated screen-reader audit ran in Chromium (the engine behind Chrome and Edge on Windows); VoiceOver passed on a physical device including the error announcement. Residual risk: NVDA wording or announcement differences. Follow-up: run AT-01 to AT-07 with NVDA after launch when a Windows machine or VM is available.
5. ~~Product-owner acceptance.~~ **Accepted** 18 December 2026 15:46 GMT using `product-owner-acceptance-test-script.md` on RC5 (Mac and iPhone); no defects reported.
6. ~~Merge and confirm production.~~ **Done** 18 December 2026. PR #1 merged into `phase-1-calculation-foundation` at 15:49:33 GMT (merge commit `c9993d2`); CI and the Cloudflare Pages production deployment passed. Live check at https://uk-contractor-pay-checker.pages.dev in the built-in browser: same build as RC5 (`/assets/index-Dkc4OPqm.js`); all seven security headers served; `X-Robots-Tag` absent, so the site can be indexed; no cookies; the acceptance scenario (£500/day, 5 days, £25 margin, defaults) shows £6,095.36 a month.
7. ~~Choose and connect the production domain.~~ **Done** 18 December 2026: https://contractorpaychecker.co.uk, canonical since PR #2 (`daea11c`); header check passed on it.

