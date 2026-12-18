# Release candidate RC1

Status: **superseded by [RC2](release-candidate-rc2.md)** (desktop layout change requested after the keyboard pass), 18 December 2026. Originally frozen for product-owner acceptance on 18 December 2026.
Frozen branch: `rc-1` (branch preview alias https://rc-1.uk-contractor-pay-checker.pages.dev). Git tags cannot be pushed from the build session; the product owner may add a `rc-1` tag on this commit from GitHub's Releases page.
Branch: `holiday-pay-review` (draft PR #1 into the production branch `phase-1-calculation-foundation`; not merged)
Application code: identical to `759efbd`. The tagged commit only adds this record and the retest notes.

Nothing is pushed to the `rc-1` branch after this commit. No further feature changes go into RC1. Defects found during acceptance are fixed on the working branch and released as RC2.

## What is in RC1

- Umbrella PAYE take-home estimate for 2026/27: assignment reconciliation (margin, employer NI, Apprenticeship Levy, employer pension), Income Tax (England, Wales, Northern Ireland, Scotland), employee NI, workplace pension, student and postgraduate loans, optional statutory holiday-pay treatment.
- Essentials-first journey: day rate, days, umbrella, margin, then a one-line "Your settings" summary, then Calculate.
- Take-home per week, per 2 weeks, per month and per year, with context under the headline.
- Defaults: workplace pension on (5% employee, 3% employer on qualifying earnings, relief at source), 0.5% Apprenticeship Levy, monthly pay, 1257L, England, non-cumulative PAYE.
- Sharing: WhatsApp and Email as main actions, with Copy summary; shared text reconciles to the penny.
- Local recovery for 10 minutes of inactivity, with a restore notice and Start again.

## Evidence

| Check | Result | Reference |
| --- | --- | --- |
| CI on `759efbd` (push and PR): audit, typecheck, 149 unit tests, build, desktop and mobile Playwright | Passed | [50118265019](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/50118265019), [50118277945](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/50118277945) |
| Local browser suite on `759efbd` | 86 passed, 6 skipped (device-specific) | 17 December 2026 |
| Independent engine cross-check, 576 scenarios | No calculation defect; tax within -10p to +44p, explained by HMRC rounding rules | [independent-engine-cross-check-2026-12-17.md](independent-engine-cross-check-2026-12-17.md) |
| Regression reference: £500/day, 5 days, £25/week margin, monthly, England, 1257L, defaults | £6,095.36/month; £6,297.51 with the pension off | Acceptance script |
| Privacy and storage, production build served with `public/_headers`, desktop and iPhone 13 emulation | Passed: only same-origin requests; no POST or request body; entered values never in any request; no cookies; no sessionStorage; no CSP violations or console errors; all storage keys `ukcpc:v2:` with expiry at most 10 minutes; Start again removes all entered values (only default settings are rewritten) | 18 December 2026 |
| Share targets | WhatsApp `https://wa.me`, Email `mailto:`, Copy to clipboard; no third-party scripts | 18 December 2026 |
| Physical iPhone (product owner) | Passed: screenshot and lock recovery; Email and WhatsApp sharing; restore notice and Start again; 10-minute recovery | 17–18 December 2026 |
| Manual keyboard-only pass (product owner, Mac, Brave; version not recorded) | Passed, no issues reported | 18 December 2026 |

Security headers configured in `public/_headers`: CSP (`default-src 'self'`, `connect-src 'self'`, `frame-ancestors 'none'`), HSTS, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, COOP, and `noindex` on preview aliases. The local check served these headers. The response headers on the live Cloudflare preview were not inspected from this environment, so that check remains open (gate 1 below).

## Remaining gates before production

1. Header check on the live RC1 preview (open browser developer tools, Network, select the page request, compare with `public/_headers`).
2. ~~Manual keyboard-only pass (product owner).~~ Passed 18 December 2026 on Mac, Brave, with no issues reported.
3. VoiceOver on iPhone, using `manual-accessibility-test-plan-2026-12-13.md` (product owner).
4. NVDA on Windows (product owner), or a recorded decision that it is not available and whether that blocks release.
5. Product-owner acceptance using `product-owner-acceptance-test-script.md`, recorded as accept or a list of defects.
6. After acceptance: merge PR #1 into `phase-1-calculation-foundation` (production), confirm the production deployment, then choose the domain.
