# Project progress register — 13 December 2026 (updated after result-assumptions review)

Repository: victorscbrown/uk-contractor-pay-checker  
Working branch: holiday-pay-review  
Pull request: [#1](https://github.com/victorscbrown/uk-contractor-pay-checker/pull/1) — draft, open and unmerged.  
Latest application/test head: [d812e46](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/d812e463daefb902babf151ec2862f6482d7a242). Both push and PR CI passed, including desktop/mobile Playwright. Earlier entries below are historical checkpoints.  
Holiday-pay UX application change: [287f2e6](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/287f2e697b04c721dcc0a90e46320ff832d72906).  
Holiday-pay browser regression: [2df36fb](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/2df36fb4ee138cd2a281fd653ccfd80b9127e33e).  
Holiday guidance styling: [ee20874](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/ee2087454aee39ea7d7af9bb68d61ef1d13b2668).  
Assumptions documentation: [5cdd336](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/5cdd3369d96842ac6d663a8f0aabb9acbc5d9e20).  
Holiday-pay UI/test head push [49096789394](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49096789394) and PR [49096791245](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49096791245) both passed. The first error-recovery CI run failed because an existing E2E assertion still expected focus to remain on the Calculate button; the new intended behaviour focuses the error summary. The test was then updated to assert the new behaviour and retained inputs. The result-breakdown application/test head [8fa0890](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/8fa0890a9adc2286a67ad3b3ac674acc4d93cf4c) passed both push [49097020470](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49097020470) and PR [49097025999](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49097025999) CI. Validation-recovery and result-breakdown combined head [450381e](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/450381e6f2b3fc286d31f6faf4e921db8a63161c) passed push [49097083227](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49097083227) and PR [49097087553](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49097087553). A further subtotal-clarity change is now on the branch; its app, CSS and E2E commits are [4ac08c7](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/4ac08c76b4fe10628270d288bf85519e0bbac022), [c7fc85d](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/c7fc85d4afd304a680575a58d807323ecedb99db) and [0aa42f1](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/0aa42f1dc6fa790391b2ebe9d965683e1005768b). The latest subtotal CI is queued/running: push [49097253640](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49097253640) and PR [49097255677](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49097255677).

## Independent cross-check and result-panel condensing — 17 December 2026

- Independent 576-scenario engine cross-check recorded ([evidence](independent-engine-cross-check-2026-12-17.md), `1726b6a`): no calculation defect; tax differences of -10p to +44p are explained by HMRC rounding rules that this app implements.
- Finding for product-owner decision before RC freeze: employer pension is charged on total gross pay rather than qualifying earnings.
- Result assumptions condensed to one visible caveat plus a collapsed full list (`a26d427`, test `4cc36f7`). Push CI 50078206704 and PR CI 50078219442 passed.
- Remaining RC gates are listed in the working handoff (17 December section).

## Current score and assurance position

- Product implementation and automated engineering: 44/55 (80%).
- Public-launch readiness: 70/100 (70%). Score unchanged; this UX work does not close manual accessibility, privacy/hosting or production operations gates.
- External payroll practitioner or holiday-pay specialist sign-off is not an agreed MVP deliverable.

## Latest product-journey findings — 13 December 2026

1. Employer pension cost and Apprenticeship Levy allocation were hidden inside optional employee deductions. Application commit [4f48fb7](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/4f48fb764d9784697ee609be8ac2c1a2c9997adb) moved them into a separate collapsed Advanced assignment cost assumptions disclosure in section 1. Browser regression [3a68619](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/3a68619f414594fe700121be1514484f894e0725) verifies discoverability. Both push and PR CI completed successfully: [49096117808](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49096117808) and [49096121243](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49096121243).
2. Holiday-pay history entry required a dense instruction paragraph and did not show users the average hourly rate actually applied. Application commit [287f2e6](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/287f2e697b04c721dcc0a90e46320ff832d72906) adds expandable preparation guidance, a copyable-in-place row example, a clearer label explaining the 104-week input window, and result lines for the calculated average hourly rate, eligible weeks used and date span. CSS commit [ee20874](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/ee2087454aee39ea7d7af9bb68d61ef1d13b2668) styles the guidance. E2E commit [2df36fb](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/2df36fb4ee138cd2a281fd653ccfd80b9127e33e) checks the guidance, sample and result transparency.
3. The assumptions document now records the 104-week window, latest-52 selection, average-hourly-rate calculation and key data-classification limitations (commit [5cdd336](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/5cdd3369d96842ac6d663a8f0aabb9acbc5d9e20)).

4. Validation recovery had a focus-management gap: custom calculation errors were announced in a live alert, but focus stayed on the Calculate button. Application commit [7421fac](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/7421facd0bd2724c68b6e3e644d0229d79abda54) now focuses the error summary when a custom calculation error occurs, explains that entered values are retained and tells users how to recover. Browser regression commit [c1fa966](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/c1fa96656984b4e6228ca36d0269b1dc40d254c7) checks focus, retained values and successful recalculation after correction. Styling commit [ff6d67c](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/ff6d67c865a8633784f719cb88f4ae4d006954ef) adds clear hierarchy and a visible keyboard-focus outline. No calculation logic changed. The latest error-recovery workflows are still running; see the branch-head CI links above.

5. Result-breakdown review found that positive currency values were shown for deductions without a minus sign, and zero-value optional pension/loan rows added noise. Application commit [d8433b6](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/d8433b68daf4357ef358de7e8ff8504db5591fc7) now displays employee deductions as negative amounts, hides zero-value optional pension and loan rows, and identifies the pension tax method beside the payroll deduction. E2E commit [8fa0890](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/8fa0890a9adc2286a67ad3b3ac674acc4d93cf4c) verifies the signs, omitted zero rows and net-pay pension label. No calculation logic changed.

6. The employer-side cost total appeared as another negative deduction beside the individual employer-cost lines, despite being a subtotal. Application commit [4ac08c7](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/4ac08c76b4fe10628270d288bf85519e0bbac022) labels it explicitly as a subtotal and says it is not an additional deduction; CSS commit [c7fc85d](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/c7fc85d4afd304a680575a58d807323ecedb99db) gives it distinct visual treatment; E2E commit [0aa42f1](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/0aa42f1dc6fa790391b2ebe9d965683e1005768b) checks the distinction. No calculation logic changed.

**Calculation logic is unchanged.** The estimator still selects up to 52 latest eligible paid weeks from the supplied 104-week window. Holiday-only weeks can contribute remuneration with zero worked hours. The UI changes make those rules more visible; they do not independently verify payroll classifications.

## Previous verified CI

- Employer-cost discoverability change: push [49096117808](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49096117808) and PR [49096121243](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49096121243) both passed.
- PAYE limitation application/test head e6acf0e passed push/PR CI 49095487967 and 49095488896.
- Four documentation-only workflows 49095591103, 49095595268, 49095599155 and 49095600831 completed successfully.

## Next tasks

1. Await and inspect CI for the latest validation-recovery changes; resolve failures before treating the change as verified.
2. Continue product-journey review of result explanation and desktop/mobile coherence.
3. Complete manual accessibility checks and record actual results.
4. Close remaining privacy/hosting and production operational tasks with evidence.

## Release controls

- Keep PR #1 draft and unmerged.
- Do not merge or deploy to production without explicit approval.
- No external outreach, reviewer engagement or expenditure without explicit approval.
- Use synthetic data for testing; do not request or use personal payslips.
- Do not represent automated CI as HMRC approval, payroll certification, manual accessibility audit or complete privacy verification.

## Update discipline

Update this register after each material task. Every score change must name the completed acceptance criterion and its evidence. Do not inflate the score because time has passed or work has merely been attempted.

## Additional regression coverage — 12 December 2026

Commit [a58c5e1](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/a58c5e155a0a065f736761e8f936b9f1e8fd5e47) adds three focused input-boundary tests to `tests/holiday-pay-average.test.ts`: rejection of negative/non-finite hours, rejection of fractional/unsafe-integer remuneration pence, and rejection of missing eligibility classification. These tests exercise existing validation branches; no calculation behaviour was changed. The GitHub Actions run lookup immediately after the commit returned no push or pull-request runs, so CI status is **pending/unconfirmed** and must not be described as passed. Launch-readiness score remains 60/100.


## Coordinated payroll regression work — 12 December 2026

- Commit [a58c5e1](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/a58c5e155a0a065f736761e8f936b9f1e8fd5e47) added three holiday reference-period input-boundary test groups: invalid/non-finite hours, invalid money representation and missing eligibility classification. Its push CI [49034293820](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49034293820) and PR CI [49034298214](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49034298214) both completed successfully, including unit and desktop/mobile browser tests.
- Follow-on source commit [4cd0e10](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/4cd0e1060b94c5db1066b677020cafb3c43bcfa3) rejects a non-finite aggregate of weekly hours. Without this guard, two individually finite but extreme hour values could overflow the aggregate and produce a misleading zero average hourly rate.
- Regression test commit [6ef9795](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/6ef979542401c0091bbb8324c62ec91fe6588029) covers that aggregate overflow. Latest push CI [49034394131](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49034394131) and PR CI [49034396551](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49034396551) were in progress at the time of this update; no pass is claimed for these final commits until both finish.
- The source and test changes are confirmed present on the PR branch. PR #1 remains open, draft and unmerged. Public-launch readiness remains 60/100; this narrow hardening does not close legal, comparator, manual accessibility or deployment assurance gates.


## PAYE tax-code coverage and coordinated CI — 12 December 2026

- The previous holiday-hours hardening head [216db30](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/216db30087f8c2fa854082417a106a37ebd42516) completed both CI workflows successfully: push [49034394131](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49034394131) and PR [49034396551](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49034396551). All configured steps passed, including desktop/mobile Playwright.
- PAYE source review confirmed the supported code paths: numeric/L, BR, D0, D1, 0T and NT; Welsh C and Scottish S prefixes; K codes and special suffixes remain explicitly rejected. The source was not changed in this pass.
- Commit [939f739](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/939f73964ee8a804a8b4b198f3ff0249eec1760d) adds regression cases for D0, D1, 0T and the Welsh C prefix, including a check that the C prefix selects Wales even when the caller's default jurisdiction is Scotland. This is additional coverage, not a claim that every HMRC tax-code variation is supported.
- Push CI [49034763813](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49034763813) and PR CI [49034767955](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49034767955) are running for the PAYE test extension. At the time of this entry, the push job had passed dependency installation, npm audit and was running typecheck; the PR job was still installing dependencies. Final CI outcome is not yet confirmed.
- PAYE known exclusions remain: K codes, M/N/T suffixes, week 53, 27th fortnightly and 14th four-weekly paydays, prior-employer adjustments, regulatory deduction cap and other special payroll notices. These remain disclosed in docs/payroll-validation-matrix.md and require separate implementation/validation before any claim of broader tax-code coverage.


## NI boundary coverage — 12 December 2026

- Added category A NI threshold-boundary tests across all four supported standard pay frequencies in commit [8fe64cb](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/8fe64cb9c23309609efc9af61c577efb7c6e4a1e). The tests cover below/at/above the primary threshold and at/above the upper earnings limit, plus unsupported frequency rejection. No production calculation code changed.
- Push CI [49035124451](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49035124451) and PR CI [49035128769](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49035128769) were running when recorded; final results pending.


## Accessibility focus-indicator hardening — 12 December 2026

- Source review identified that text inputs had a focus border/shadow but no strong, dedicated high-contrast outline, while the custom holiday switch used a low-opacity focus outline. Commit [55c56e7](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/55c56e7818e8c07cfbca612d7d2c8b8b5f3ea8c6) adds a solid 3px dark-teal outline to keyboard-focused fields and the switch track. The foreground colour #075f53 has a calculated contrast ratio of approximately 7.58:1 against white.
- The first new browser assertion failed because the test used programmatic checkbox focus, which does not reliably activate `:focus-visible`. The CI log confirmed the field assertion passed and the switch assertion failed in desktop and mobile; 35 other browser tests passed. This is a test interaction issue, not evidence that keyboard users cannot see the switch outline.
- Commit [0da1615](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/0da16157f5304707ed51112260ee9f2b6b86986f) changes the test to reach the switch with Shift+Tab from the calculate button, exercising keyboard modality. CI push [49035373215](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49035373215) and PR [49035377776](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49035377776) have passed audit, typecheck, unit tests and build; Chromium/browser tests are pending at the time of this entry.
- NI boundary tests in commit [8fe64cb](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/8fe64cb9c23309609efc9af61c577efb7c6e4a1e) have now passed both push CI [49035124451](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49035124451) and PR CI [49035128769](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49035128769), including desktop and mobile browser tests.


## CI closure — PAYE, NI, pension and keyboard focus — 12 December 2026

- Latest branch revision [e8027f2](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/e8027f2188380d89eeed87ae2ad3fbe9a527c960) updates the custom switch focus treatment so the visible 3px dark-teal outline is applied to the switch's 44px interactive label/control, rather than relying on an outline around the decorative track. The Playwright assertion now inspects the same control element.
- This correction resolves the earlier failing browser assertion. Both complete workflows passed on the latest revision: push [49036322283](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49036322283) and PR [49036324245](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49036324245). Each passed dependency audit, TypeScript, unit tests, production build, Chromium installation and desktop/mobile Playwright. The browser suite includes the keyboard focus indicator assertion and automated axe checks. This is automated evidence only; it is not manual screen-reader, physical-device or full WCAG conformance sign-off.
- The pension qualifying-earnings boundary tests added in [7eabdb9](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/7eabdb98a556a529b77606a736557c36b76726d2) are included in the latest passing unit-test run. They cover below, at and above the lower and upper qualifying-earnings limits for weekly, fortnightly, four-weekly and monthly frequencies. No pension calculation logic was changed.
- Earlier PAYE tax-code tests ([939f739](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/939f73964ee8a804a8b4b198f3ff0249eec1760d)) and NI threshold-boundary tests ([8fe64cb](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/8fe64cb9c23309609efc9af61c577efb7c6e4a1e)) are also included in the current branch and have passed their respective current CI suites.
- The launch-readiness score at that historical point was **60/100**. Automated engineering acceptance is current for the configured suite, but manual accessibility, exact-current-preview runtime privacy/header verification, independent payroll/legal review and production operational controls remain open. PR #1 remains draft, open and unmerged.


## Preview runtime response check — 12 December 2026

- The current branch preview deployment [d3d83daf](https://d3d83daf.uk-contractor-pay-checker.pages.dev) was fetched through Cloudflare Browser Rendering (not the Pages management API). The deployed commit was `4e71169`, a documentation-only update after code revision `e8027f2`.
- Browser-rendered page returned HTTP 200 and included the expected calculator form, result panel and privacy note. The observed response delivered the configured CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` and preview `X-Robots-Tag: noindex`.
- The observed preview response did not include HSTS. This is not treated as a defect in the preview because HSTS was deliberately deferred pending production hostname and subdomain verification.
- This check confirms rendered DOM and headers on the preview only. It does not inspect request payloads during a live interaction, browser-profile storage, Cloudflare edge logs/analytics or the production hostname. The automated Playwright privacy test remains the current data-flow regression evidence; a further attempted injected-script inspection did not return usable results and is excluded from evidence.
- Updated detailed evidence is recorded in [accessibility-privacy-verification-2026-12-12.md](accessibility-privacy-verification-2026-12-12.md), commit [4945626](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/4945626ed2ce9f58a9422d771a122d071a7e337a).
- Readiness score remains **60/100**. No score increase is justified by a single preview response check; manual accessibility, production verification and independent payroll review remain outstanding.


## Rendered accessibility-tree check — 12 December 2026

- A Browser Rendering accessibility-tree request against the current Pages preview returned HTTP 200. The initial state exposes a named root web area, skip link, main landmark, ordered page/section headings, labelled numeric/text inputs, comboboxes, holiday checkbox, calculate button and named results region.
- Several input accessible names include their helper text. This is recorded as a point for manual VoiceOver/NVDA review, not classified as a defect without hearing the actual announcements.
- The optional “Student loans and pension” disclosure is exposed as a disclosure triangle. Expanded-state and assistive-technology behaviour remain unverified.
- This adds semantic DOM evidence but does not close manual accessibility. Detailed evidence is in [accessibility-privacy-verification-2026-12-12.md](accessibility-privacy-verification-2026-12-12.md), commit [58854cf](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/58854cfeca430d3e19f29442bb04c0c7070b2bfd).
- Readiness score remains **60/100**; no manual accessibility or production sign-off is claimed.


## Follow-up preview deployment check — 12 December 2026

- The subsequent preview deployment comment identifies commit `58854cf` at https://3fcbf15b.uk-contractor-pay-checker.pages.dev. A fresh rendered-browser request to that exact URL returned HTTP 200 and the expected page title and same-origin app assets.
- The response again included the restrictive CSP, nosniff, referrer, frame, permissions and opener policies plus `X-Robots-Tag: noindex`. Its ETag matched the earlier deployment's static app response.
- The application code remained at `e8027f2`; intervening changes were documentation updates. Latest branch head advanced further through docs-only commits.
- This is preview-only response verification. The production domain, live interactive request capture, Cloudflare logs/analytics and manual accessibility remain unverified. Readiness score remains **60/100**.
- Detailed record: [accessibility-privacy-verification-2026-12-12.md](accessibility-privacy-verification-2026-12-12.md), commit [ce8568b](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/ce8568b754b015f46372f57ee7d905d9a89ea101).


## Contrast regression closure — 12 December 2026

- Latest code commit: [c14a21c](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/c14a21c65c2f539613d1d53e44f3de6178150afd). The contrast regression test now activates the custom pension switch through its visible switch track rather than attempting to click the visually hidden native checkbox. The contrast assertions remain intact.
- Push CI run [49037498854](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49037498854) completed successfully. All configured steps passed: dependency audit, TypeScript, unit tests, production build, Chromium installation and desktop/mobile Playwright tests.
- Cloudflare Pages confirmed successful preview deployment for commit `c14a21c`: https://bf03fb8f.uk-contractor-pay-checker.pages.dev. This is a preview only, not production.
- PR #1 head is `c14a21c`, remains open, draft and unmerged. No merge, production deployment, external outreach or spend has occurred.
- Readiness score remains **60/100**. The automated contrast regression is now green; manual contrast, screen-reader and physical-device checks remain outstanding, as do live runtime privacy checks, independent payroll/legal assurance and production operations.

## Next workstream

Proceed with exact-current-preview runtime verification using synthetic data, then continue the manual accessibility checklist. Production hostname checks cannot be completed until a production hostname/deployment is explicitly authorised. Do not use Cloudflare Pages management API, do not contact reviewers, and do not merge or deploy to production without explicit approval.


## Latest preview runtime verification — 12 December 2026

The exact `c14a21c` preview at https://bf03fb8f.uk-contractor-pay-checker.pages.dev returned HTTP 200 through Cloudflare Browser Rendering. The response delivered the committed CSP, nosniff, strict referrer policy, frame denial, restrictive permissions policy, COOP and preview noindex header. No HSTS was observed; this remains deferred until production hostname/subdomain checks. The accessibility tree exposed the main landmark, headings, form controls, optional disclosure, holiday checkbox and calculate action. Helper text is included in some accessible names and remains a manual screen-reader review item. This is DOM/accessibility-tree/header evidence only: live request payload capture, real-profile storage, Cloudflare edge logs and production checks remain open. Readiness remains 60/100.


## Current branch verification and accessibility source review — 12 December 2026

- Current PR head: `414c7cad0dd1ab6cd3a05f92ad905ca9031675db` (documentation-only changes after application code commit `c14a21c65c2f539613d1d53e44f3de6178150afd`).
- Current-head push CI [49037866565](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49037866565) and PR CI [49037870765](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49037870765) both completed successfully.
- Current PR remains open, draft, mergeable and unmerged. No merge, production deployment, reviewer contact or spend occurred.
- Source-level accessibility review of `src/App.tsx`, `src/styles.css` and `tests/e2e/calculator.spec.ts` confirmed labelled controls, native disclosure elements, a named holiday switch, keyboard focus styling, error focus/alert handling, a polite result status region, and a focusable results panel. Existing E2E tests include skip-link activation, keyboard traversal to calculate, keyboard focus styling for controls/switches, mobile result focus, axe checks, responsive reflow, 200% viewport-equivalent layout, text enlargement and synthetic privacy checks.
- A potential assistive-technology issue is recorded for manual verification: after calculation, the app both moves focus to the results section and updates a separate polite status region with the take-home figure. Depending on screen reader/browser behaviour, this could produce a duplicate announcement. No defect is claimed until VoiceOver/NVDA testing establishes actual behaviour.
- The privacy E2E test observes request method, URL and body during the synthetic calculation, checks same-origin-only requests, cookies and browser storage, then reloads and verifies the two input fields are blank. This is meaningful automated regression coverage; it is not an independent DevTools capture of the deployed preview, does not inspect platform-side edge logs, and does not replace real-browser-profile verification.
- No successful live network/payload capture or persistent real-profile storage inspection was obtained in this session. Cloudflare Browser Run documentation distinguishes one-shot extraction/screenshot Quick Actions from interactive browser sessions; the current account tool path has not yet established an authenticated interactive session suitable for CDP inspection. The live deployed privacy gate therefore remains OPEN.
- Readiness score remains **60/100** under this register's fixed launch-readiness scoring method. No points are added for re-running existing automated checks or a source review that does not close manual acceptance criteria.
- Next action: obtain an interactive browser session or an equivalent independently inspectable browser trace for the exact preview; in parallel, prepare the manual screen-reader and keyboard checklist. Do not claim either completed without captured evidence.


## Documentation CI closure and Browser Run session investigation — 12 December 2026

- Documentation-only commit [bd5699b](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/bd5699b52098cea41b591952013345d5ddc62381) passed its push CI workflow [49038215661](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49038215661). Every configured step completed successfully: dependency audit, TypeScript, unit tests, production build, Chromium installation and desktop/mobile Playwright. This validates the branch at that documentation commit; it does not represent new application-code changes.
- Cloudflare OpenAPI inspection identified the Browser Run dynamic-script endpoint, which supports Playwright sessions and network recording. An initial invocation used the wrong runner argument shape and returned `page.on is not a function`; a subsequent corrected attempt was rate-limited with HTTP 429 and a 20-second retry instruction. No usable session ID or network trace was returned. No live payload capture or storage verification is claimed.
- This is a route to a proper live inspection, not a completed privacy check. The next attempt must use the documented runner signature `async ({ page, context, browser, request }) => { ... }`, enable recording, use synthetic values only, retrieve the network recording by session and target IDs, and inspect browser storage before and after reload. Avoid retrying while rate-limited.
- The current project progress score remains **60/100**. The automated test and build status is green, but the live preview privacy acceptance criterion remains open. PR #1 remains draft, open and unmerged; no production deployment, reviewer contact or expenditure occurred.


## Live preview privacy verification — 12 December 2026

- Established an interactive Cloudflare Browser Run Playwright session against the exact `c14a21c` preview using synthetic values (£517.25 day rate and £23.50 weekly umbrella margin).
- The live request listener observed six requests across navigation and reload: document, JS and CSS requests repeated after reload. All were GET requests to the exact preview origin. No third-party origin, non-GET request, request body, URL leakage or occurrence of either synthetic input in a request was observed.
- Browser inspection before reload found no localStorage/sessionStorage keys, cookies, IndexedDB databases, Cache Storage entries or service-worker registrations. After reload both synthetic input fields were blank.
- Detailed method and findings are in `docs/accessibility-privacy-verification-2026-12-12.md`, commit [467edec](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/467edeca11852460a8664b94920c0d564e6d20aa).
- The separate Browser Run recording retrieval endpoint returned 404 “Recording not found”; the live Playwright event observations were returned directly and recorded, but no downloadable HAR/persisted recording was obtained. This does not invalidate the captured listener output, but limits independent replay.
- **Privacy acceptance for the tested preview interaction: passed.** This is not full privacy certification. Platform-side edge logging/analytics, production host checks and all future code changes remain outside this test.
- The prior documentation CI run [49038215661](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49038215661) completed successfully, including all configured desktop/mobile browser tests.
- No readiness points are added yet: one tested interaction now has positive live evidence, but the broader privacy acceptance includes platform-side and production controls. Overall score remains **60/100** until those criteria are closed.
- PR #1 remains draft, open and unmerged. No production deployment, external contact or spend occurred.


## Follow-up: PR state, current-head CI and provider logging due diligence — 12 December 2026

- Current PR #1 remains open, draft and unmerged. GitHub now reports `mergeable: true`; the earlier `false` result was transient. The branch comparison reports `ahead`, 239 commits ahead and zero behind the base branch.
- Current PR head before this documentation update was `033d163be27b76df2e41430a71da6d558b8dac34`. Push CI [49038491087](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49038491087) and PR CI [49038494798](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49038494798) both completed successfully. The single `verify` job in each run passed dependency installation, pinned axe-core installation, npm audit, TypeScript, unit tests, production build, Chromium installation and desktop/mobile Playwright tests.
- Follow-up Cloudflare public-documentation review is recorded in [cloudflare-preview-privacy-configuration-review-2026-12-12.md](cloudflare-preview-privacy-configuration-review-2026-12-12.md), commit [707e026](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/707e0262247ed55d24cc51a2a64e35656af2c3d7). Cloudflare's GDPR FAQ describes provider-side network-event metadata processing, potentially including visitor IP addresses, for a limited period, but does not specify a universal retention duration for this project. The lack of Pages Web Analytics and customer Logpush jobs is not evidence that Cloudflare itself retains no operational/security metadata.
- Pages Functions request logs are not applicable to the current project configuration because Pages Functions are disabled. Cloudflare Audit Logs are account-activity logs and their 18-month retention is not the retention period for visitor request metadata.
- The live synthetic browser test remains positive for the tested interaction only: no calculator values appeared in observed request URLs/bodies or browser storage. This does not establish absence of provider-side network metadata.
- No score increase is justified. Overall public-launch readiness at that historical point remained **60/100**. Provider-side privacy/retention due diligence, manual screen-reader and physical-device accessibility, independent payroll/legal assurance, production hostname/security verification and operational release controls remain open.
- No application code, Cloudflare configuration, production deployment, merge, reviewer contact or expenditure was performed in this follow-up.


## Accessibility announcement refinement — 12 December 2026

- Source review found simultaneous programmatic focus of the result panel and a separate polite live-region announcement. This could create duplicate/competing announcements in some screen-reader combinations; it was a plausible risk, not a defect confirmed with VoiceOver or NVDA.
- Removed programmatic focus transfer to the result panel. Results continue to scroll into view with reduced-motion preference respected; focus remains on the Calculate button; the concise polite status region is retained as the single announcement channel.
- Updated mobile Playwright regression to assert focus remains on Calculate, the status region announces the estimate and the result is visible in the viewport.
- Code/test commits: `63657b3` and `571bfc1`. Accessibility evidence note: [commit 758dc79](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/758dc79a52ed10bd426a5d4021b76ae7a3237597).
- Latest CI runs for the code/test change: push `49039125363`, PR `49039127417`; status was in progress when checked. Do not claim pass until rechecked.
- This closes the source-level ambiguity and adds automated coverage. Manual VoiceOver/NVDA testing, real-device keyboard review and speech output confirmation remain open. Launch readiness remains **60/100**; no merge or production deployment.


### Accessibility refinement CI result — 12 December 2026

- PR CI [49039127417](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49039127417) completed successfully for the result-announcement refinement and its updated mobile regression test. All configured steps passed: npm install, axe-core setup, high-severity dependency audit, TypeScript, unit tests, production build, Chromium setup and desktop/mobile Playwright suite.
- Push CI [49039125363](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49039125363) had completed dependency audit, TypeScript, unit tests and production build successfully; desktop/mobile browser tests were still running at the time of this update.
- Latest branch head is documentation-only commit `cb2c4357c3549e898a8ae6291ffa97d035eef31b`; the code/test change is contained in `571bfc11252ebbdb56b08639dd7ad60c1154dbd6`.
- PR remains open, draft and unmerged; GitHub currently reports mergeable. No production deployment. Readiness at that historical point remained **60/100**.


### Form-field and toggle accessibility refinement — 13 December 2026

- Refactored the reusable field wrapper so each control has a distinct visible label and the helper text is a separate `aria-describedby` description. This applies to controls nested inside currency/percentage prefix and suffix wrappers.
- Connected employee-pension and holiday-pay switches to their visible labels using `aria-labelledby` and their supporting guidance using `aria-describedby`.
- Expanded Playwright checks for accessible names/descriptions across day rate, umbrella margin, pay frequency, both switches and the advanced employer-pension field.
- Branch-head commit `23d177efa867c7c378a13111a0dafa4e1c85a2d8`; full CI run [49080844949](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49080844949) passed, including desktop/mobile Playwright.
- An intermediate browser test failure was caused by the test not opening the parent optional-deductions disclosure before the nested advanced disclosure. The test was corrected; the latest branch-head CI passed.
- Manual VoiceOver/NVDA and physical-device testing remain outstanding. No claim of manual assistive-technology sign-off. Formal launch readiness remains **60/100**. PR #1 remains open, draft and unmerged; no production deployment.


### Whole-form accessible-name coverage — 13 December 2026

- Added a Playwright test that opens optional/advanced disclosures, enables employee-pension and holiday-pay options, selects cumulative PAYE and a later pay period, then checks every visible input/select/textarea for a non-empty accessible name.
- Custom switches are activated through their visible switch tracks, matching the actual user-facing control and avoiding direct Playwright interaction with visually hidden native checkboxes.
- Full CI [49081212955](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49081212955) passed on `95c5d9702ed895d03eedd21ac30acb4f772023f4`, including desktop and mobile Playwright.
- This strengthens automated form accessibility coverage. It does not replace manual VoiceOver/NVDA or physical-device checks. Those remain open. Readiness remains **60/100**; PR #1 remains open, draft and unmerged.


### Decorative symbol and control-name refinement — 13 December 2026

- Marked decorative brand monogram, check marks, currency illustration, note symbols and calculate arrow as hidden from assistive technology; visual presentation is unchanged.
- Extended Playwright assertions to require exact accessible names for the brand link and Calculate action.
- Push CI [49081381889](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49081381889) and PR CI [49081385202](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49081385202) both passed on `26af8e8e5ce127960586fb70d5030dcb6e86e081`.
- Manual VoiceOver/NVDA and physical-device verification remain open. Formal readiness remains **60/100**; PR #1 remains open, draft and unmerged.


### Static security-header/CSP source review — 13 December 2026

- Reviewed `public/_headers`: nosniff, strict-origin referrer policy, frame denial, restrictive Permissions Policy, COOP and restrictive same-origin CSP are configured.
- Reviewed app and stylesheet source: no inline style props, `dangerouslySetInnerHTML`, direct `innerHTML`, `eval`, `new Function`, `document.write`, external CSS imports or CSS URL resources found. Existing CSP does not need relaxation based on the inspected source.
- This is source/configuration evidence only. Actual Cloudflare response headers, production TLS/HSTS and subdomain configuration remain unverified; HSTS is not specified in `public/_headers`. No Cloudflare configuration or production deployment was changed.
- Launch readiness remains **60/100**.


### Manual accessibility acceptance plan prepared — 13 December 2026

- Added `docs/manual-accessibility-test-plan-2026-12-13.md` with a reproducible matrix for NVDA, VoiceOver, TalkBack, keyboard-only use, reduced motion and mobile responsive behaviour.
- The plan distinguishes automated CI evidence from actual assistive-technology sign-off and requires exact build/browser/AT versions plus observed announcements.
- **Not executed.** No manual screen-reader, physical-device or human tester results are claimed. This is an actionable test plan only; the manual accessibility release gate remains open.


### Expanded-state accessibility regression and contrast correction — 13 December 2026

- Extended the Playwright axe-core scan beyond the initial form, result, error and holiday-enabled states. It now also scans the expanded student-loan/pension disclosure, employee-pension toggle, advanced employer-cost assumptions, cumulative PAYE fields and conditional holiday date/reference-history fields.
- The first expanded-state scan exposed a genuine WCAG AA contrast failure in the optional pension subsection: `.subsection > p` used foreground `#748198` on `#fbfcfe`, measured at 3.83:1. Corrected the foreground to `#4b5563` using the existing contrast-correction rule; the test was retained without exclusions.
- Push CI [49087698893](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49087698893) and PR CI [49087703756](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49087703756) passed on `bd713fd487e6ffd013d4c119fdcc532f3fe6b892`, including expanded axe scans and desktop/mobile Playwright.
- Reviewed calculation-error announcement handling. The previous implementation combined a programmatically focused error element with `role="alert"`, creating two potential announcement mechanisms. Removed the focus transfer and `tabIndex`; the assertive alert remains, while focus stays on the Calculate button. Updated the E2E assertion and manual acceptance plan. This is a source-level duplicate-announcement risk mitigation, not a confirmed VoiceOver/NVDA defect.
- Push CI [49087832527](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49087832527) and PR CI [49087837526](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49087837526) passed on branch-head documentation commit `5351e895f21f8f94e4c7470c37c26670c37d649d`. All configured steps passed: dependency install, axe-core setup, high-severity dependency audit, TypeScript, unit tests, production build, Chromium setup and desktop/mobile Playwright.
- Manual VoiceOver/NVDA, TalkBack and physical-device testing remain outstanding. Automated axe/Playwright results do not constitute manual assistive-technology sign-off. Formal launch readiness remains **60/100**. PR #1 remains open, draft and unmerged; no production deployment or external engagement occurred.


## Accessibility field semantics and CI update — 13 December 2026

- The latest source-level review found that helper guidance was nested inside the reusable field `<label>`, risking unnecessarily verbose accessible names.
- The `Field` component now gives each control an explicit generated ID, associates the visible label through `htmlFor`, and associates helper text through `aria-describedby`. The implementation handles controls nested in prefix/suffix wrappers.
- Playwright coverage checks accessible names and descriptions for the wrapped day-rate and umbrella-margin inputs, plus the pay-frequency select and holiday toggle names.
- Implementation and test commits: `503f1dc` (initial label/description separation), `41622a8` (regression assertions), `b114fc8` (React helper imports/implementation finalisation).
- Push CI [49041985873](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49041985873) passed all configured checks: dependency installation, npm audit, TypeScript, unit tests, production build, Chromium installation, and desktop/mobile Playwright.
- Accessibility verification report updated in commit `9fef0f5`; it corrects earlier wording about result focus and error focus. Results are scrolled into view while focus remains on Calculate; the live region announces the estimate. Errors use `role=alert`, but explicit focus transfer is not implemented.
- Accessibility workstream remains 5/10 and total launch readiness remains 60/100. Automated tests do not close manual keyboard, screen-reader, zoom/reflow, contrast or physical-device checks.


## Cumulative PAYE periodisation coverage — 13 December 2026

- Added two test-only cumulative PAYE scenarios to `tests/paye-income-tax.test.ts`:
  - Fortnightly period 2 (HMRC tax week 4): £6,000 year-to-date gross, £967.68 cumulative free pay, £1,432.80 cumulative tax liability, £716.40 prior tax, £716.40 current tax.
  - Four-weekly period 2 (HMRC tax week 8): £6,000 year-to-date gross, £1,935.36 cumulative free pay, £812.80 cumulative tax liability, £406.40 prior tax, £406.40 current tax.
- Expected values were derived independently from the 2026/27 1257L free-pay amounts, HMRC cumulative period mapping and rUK rate bands. Taxable pay is rounded down to whole pounds before applying periodised bands, then tax is rounded down to pence. The official 2026/27 employer guide explicitly maps fortnightly cumulative payments to weeks 2, 4, 6... and four-weekly payments to weeks 4, 8, 12...
- Source: [HMRC 2026/27 Employer Further Guide to PAYE](https://www.gov.uk/government/publications/cwg2-further-guide-to-paye-and-national-insurance-contributions/2026-to-2027-employer-further-guide-to-paye-and-national-insurance-contributions).
- These are rule-derived regression tests, not live HMRC calculator or commercial payroll outputs. No production payroll algorithm was changed.
- Verification status: **passed**. Push CI [49089323194](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49089323194), subsequent push CI [49089329837](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49089329837), and PR CI [49089333795](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49089333795) all completed successfully. Each completed dependency installation, axe-core setup, high-severity dependency audit, TypeScript, unit tests, production build, Chromium installation, and desktop/mobile Playwright tests. This closes the automated verification for these two new cases; it does not close independent payroll assurance.


### Cumulative PAYE periodisation CI closure — 13 December 2026

- Verified all three latest relevant GitHub Actions runs: push [49089323194](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49089323194), push [49089329837](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49089329837), and PR [49089333795](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49089333795). All jobs completed with conclusion **success**, including desktop and mobile Playwright tests.
- The register's prior pending-CI note is superseded by these results.
- Latest repository commit search returned [a5ba2c1](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/a5ba2c1f8d1999615942efde89c4197884678f18). The latest CI runs are green, but this does not change the 60/100 launch-readiness score: the new fixtures strengthen automated payroll regression coverage, while independent payroll assurance and other release gates remain open.


## Cumulative PAYE input usability correction — 13 December 2026

- Product-journey review found that later-period cumulative PAYE fields instructed users to use their latest payslip but required gross pay and net-pay pension contributions to include the current period. This could cause a user to enter the previous payslip's year-to-date figures unchanged, understating cumulative gross pay and taxable pay.
- Application commit [eb5cbd8](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/eb5cbd8a8a7d8732ae1081558f43482484f2a63d) changes the inputs to request the previous payslip's year-to-date gross pay and net-pay pension contributions, then adds the current period's estimated gross pay and pension contribution internally.
- Browser-test commits [f84fb1a](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/f84fb1a39acf766b59b29ff0f458cc329cc1e20c) and [0173b82](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/0173b82e711c6d42fa9e0e008355ffb34595634a) update the cumulative PAYE regression to assert the new guidance and exercise the cumulative net-pay pension path.
- CI on f84fb1a: push [49091037600](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49091037600) and PR [49091041017](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49091041017) both passed. The push run completed audit, typecheck, unit tests, build and desktop/mobile browser tests; the PR run completed successfully.
- The expanded regression at 0173b82 initially failed because Playwright tried to check the hidden checkbox behind the custom pension switch. This was a test interaction issue, not a calculation failure. Commit dc40b8d changed the test to click the visible switch track; commits b106555 and 7f6e96b further clarified and tested the previous-payslip Income Tax input. Both push and PR CI passed on 7f6e96b: [49091361085](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49091361085) and [49091366076](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49091366076).
- The correction does not change the underlying PAYE or pension calculation rules. It changes the UI input contract so that the user can safely copy the prior payslip values without manually adding the current period.


## Result-panel clarity correction — 13 December 2026

- End-to-end result review found the assignment breakdown labelled gross employment pay as “Gross taxable employment pay”. This was inaccurate when a net-pay pension contribution reduces PAYE-taxable pay below gross employment pay.
- Application commit [05dadc3](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/05dadc37031f2b8cf0dc0db5b9a5af33952a492e) corrects the gross-pay label, conditionally displays PAYE-taxable pay after net-pay pension, and shows total employee deductions before estimated take-home.
- Browser-test commit [0680518](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/0680518158120727c4568fce9c770ec12b12c065) adds assertions for the deduction total and corrected gross-pay label.
- Verification at time of update: push [49091487489](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49091487489) and PR [49091489007](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49091489007) were still running. No CI pass is claimed for these changes.
- PR #1 remains open, draft and unmerged. No production deployment has been performed.


## Latest result-panel clarity work — 13 December 2026

- The latest branch includes application commit [05dadc3](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/05dadc37031f2b8cf0dc0db5b9a5af33952a492e), correcting the gross employment-pay label, conditionally showing PAYE-taxable pay after a net-pay pension, and displaying total employee deductions before take-home.
- Browser-test commit [0680518](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/0680518158120727c4568fce9c770ec12b12c065) adds assertions for the revised breakdown.
- The latest branch/documentation head is [569ca19](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/569ca19ef468603d75a1acfa4c336ca5ffdf2192). Push CI [49091522245](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49091522245) and PR CI [49091525434](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49091525434) are running; no result-panel-change CI pass is claimed yet.
- Readiness remains 70/100. The genuine open launch tasks remain manual accessibility, provider-side privacy/retention due diligence, production hosting checks and operational controls. PR #1 remains open, draft and unmerged.


## Assignment-cost reconciliation clarity — 13 December 2026

- Reviewed the assignment reconciliation formula: assignment income is allocated to umbrella margin, employer National Insurance, any confirmed Apprenticeship Levy allocation, employer pension cost and gross employment pay. The engine solves gross pay in integer pence and may leave a small residual balance due to penny rounding.
- Application commit [f4f888f](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/f4f888ff05332f6cf19b062dfa8053674cf9193f) now shows total umbrella and employer costs explicitly, conditionally shows any unallocated rounding balance, and explains which costs are included and that they are not deducted a second time from employee take-home.
- Browser-test commit [5291d55](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/5291d558f99d19fe355038f31d7316bec455cbda) asserts that the total cost reconciliation appears in the result panel.
- CI for these commits has not yet been verified. PR #1 remains open, draft and unmerged; production deployment remains unauthorised.


### CI follow-up — assignment-cost breakdown and stale assertion

- The first push run for the result-panel terminology update, [49091592978](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49091592978), passed dependency installation, audit, typecheck, unit tests and production build, but failed two browser assertions because an older test still expected the removed label “Gross taxable employment pay”.
- This was a stale test expectation, not a calculation or build failure. Browser-test commit [3159ac8](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/3159ac81433b225bd8c24dc1e30f31951e380e6e) updates the assertion to the corrected label. CI for this correction is running; no pass is claimed.
- Assignment-cost breakdown commits [f4f888f](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/f4f888ff05332f6cf19b062dfa8053674cf9193f) and [5291d55](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/5291d558f99d19fe355038f31d7316bec455cbda) expose the total umbrella/employer costs and any penny-rounding residual. These changes also await CI verification.


## Holiday-pay journey clarification and CI follow-up — 13 December 2026

- The assignment-cost label update [091ee0e](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/091ee0ea1324a6f8b421ed8bb5c84235ea960f4d) initially failed its browser test because the test still expected the old label. The assertion was corrected in [2faa562](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/2faa5628d22d8c44ca1eefdb732f0a18a2898b5d).
- CI for 2faa562 completed successfully: push run [49092509900](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49092509900). The earlier failure was isolated to the stale text assertion; the correction passed the workflow.
- Product review confirmed that reference-history fields were already conditionally requested only when leave hours are entered. The explanatory copy was nevertheless unclear during an accrual-only estimate. Application commit [4d2757d](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/4d2757dce63a3fa434da0c9f96ea764efce66c3c) now explicitly explains that no historical pay data is needed for accrual-only estimates and describes the additional information needed when estimating pay for leave taken. The result footnote terminology was aligned with the revised assignment-cost label.
- Browser regression commit [1d75019](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/1d750194935282eaa7afdc3e9e026ec0c4e5b62a) asserts that accrual-only estimates do not expose the 52-week history field, and that the field appears when leave is taken. CI for this latest commit has not yet been reported; no pass is claimed.
- PR #1 remains open and draft. No merge or production deployment has been performed.


## Pension input guidance — 13 December 2026

- End-to-end review found the employee pension percentage field did not explain that its default statutory illustration applies the percentage to qualifying earnings rather than full gross employment pay. This distinction matters because the employer pension cost input is separately expressed as a percentage of gross pay.
- Application commit [767db52](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/767db52fa055994706c1dd28a6508b36e128f2e3) adds explicit field guidance and notes that an actual scheme may use a different pensionable-pay basis.
- Browser regression commit [4036215](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/4036215d635b09bda12421d5a2fa690f619ae792) asserts the field's accessible name and description. CI has not yet returned for this latest change; no pass is claimed.
- The holiday-pay changes immediately preceding this passed both push [49092627616](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49092627616) and PR [49092632514](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49092632514).

## End-to-end UX review and pension guidance — 13 December 2026

- The latest full journey review rechecked contract inputs, cumulative PAYE history, optional deductions, pension settings, holiday-pay conditions, results and assumptions. No new payroll arithmetic defect was identified in the reviewed pension/tax-relief pipeline.
- The review found that the "Pension tax treatment" selector expected users to know the distinction between relief at source and net pay. App commit [f2fbaff](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/f2fbaffc2d6c94d1f4a5135830c90e97c047a9a4) adds concise guidance explaining the payroll deduction and tax treatment for each method, and directs users to check their scheme or umbrella payslip if unsure.
- Browser accessibility regression commit [9547baf](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/9547bafd6ad4fc507415fa442e775950b5f9d3cc) verifies that the new helper is exposed as the accessible description of the pension tax treatment selector.
- Correction to the prior pension-field test setup: [795e385](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/795e385b396bace86761e1310ce09ed2de66efc1) now enables the conditional pension control before asserting its fields. Push CI [49093158250](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49093158250) and PR CI [49093162345](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49093162345) both passed all configured checks, including desktop/mobile Playwright.
- CI for the new pension-treatment guidance commit is running: push [49093361769](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49093361769) and PR [49093367513](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49093367513). Do not claim these have passed until confirmed.
- PR #1 remains open, draft and unmerged. No merge or production deployment is authorised.

## PAYE basis selection guidance — 13 December 2026

- Product review identified that the PAYE calculation basis selector offered the correct two modes but did not explain how a contractor should choose between them.
- Application commit [90f1f24](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/90f1f24208e5bf62c2e6a6b9bb30e448c740c7f1) adds a context-sensitive accessible description: cumulative explains year-to-date taxable pay and Income Tax since 6 April; non-cumulative explains that the payday is calculated independently and should be used only when umbrella payroll operates Week 1 / Month 1. Both states advise checking the payslip or asking umbrella payroll rather than selecting a basis to maximise the estimate.
- Browser regression commit [04ea495](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/04ea495d32ae13e0de00c4f33cfc64acdf6aaaef) verifies both selector descriptions and the payroll-team guidance.
- Previous CI runs for pension guidance and the documentation baseline were rechecked and all five passed: [49093361769](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49093361769), [49093367513](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49093367513), [49093404369](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49093404369), [49093407884](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49093407884) and [49093411444](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49093411444).
- CI for the PAYE guidance commits is in progress: application push/PR [49094313566](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49094313566) / [49094318034](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49094318034); browser-test push/PR [49094322972](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49094322972) / [49094327019](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49094327019). Do not claim these new runs have passed until verified.
- No PAYE calculation formula was changed. PR #1 remains open, draft and unmerged; no production deployment is authorised.

## PAYE basis and result-flow UX refinement — 13 December 2026

- Added context-sensitive PAYE basis guidance in application commit [90f1f24](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/90f1f24208e5bf62c2e6a6b9bb30e448c740c7f1): cumulative explains year-to-date taxable pay and Income Tax since 6 April; non-cumulative explains independent Week 1 / Month 1 treatment. Both direct users to confirm their umbrella's actual basis from a payslip or payroll team. Browser test commit [04ea495](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/04ea495d32ae13e0de00c4f33cfc64acdf6aaaef) covers both states.
- The first CI run identified insufficient contrast in the shared inline-guidance style (3.93:1). CSS commit [4b87b2a](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/4b87b2a692572e7fc6c2d62929df50b10396b79d) darkens this helper text to meet the 4.5:1 AA text threshold. Browser test commit [5d0c29c](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/5d0c29cdd7ef483c1bd291e90343a2798668d5cd) includes inline guidance in the explicit contrast regression.
- Result-panel review found that the explanatory order showed employee deductions before explaining how the assignment rate funds gross employment pay. Application commit [ca99062](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/ca99062929c48e877f4d38c311654e838da9f647) reorganises the detail into two sequential stages: assignment income to gross employment pay, then gross employment pay to estimated take-home. The headline take-home figure remains prominent. Browser assertions in [57c20d2](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/57c20d20e7eef126d8dd467c1203048eb3e51d7f) verify the section order.
- A subsequent CI typecheck caught missing closing JSX markup at the end of App.tsx. This was restored in [18352eb](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/18352eb9f833256ce3b053f8ea7ec1804976f6f8). The corrected application head passed both push [49094562806](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49094562806) and PR [49094567107](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49094567107) CI, including typecheck, unit tests, build and desktop/mobile browser tests.
- No PAYE or assignment calculation formula was intentionally changed. PR #1 remains open, draft and unmerged; no production deployment is authorised.

## PAYE basis visibility in results — 13 December 2026

- To complete the PAYE-basis journey, the result breakdown now states the basis actually used: non-cumulative (Week 1 / Month 1), or cumulative with its pay-period number. Application commit [2ba4c2f](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/2ba4c2f4b8ca80a93ee1f902da04ae960a115a68) adds this result line; browser-test commit [b6dc5a7](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/b6dc5a7ab3d3bfbc38fcc608f21ffe0554444c35) verifies both the default non-cumulative and a later cumulative period.
- The combined application/test branch passed push CI [49094765637](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49094765637), including typecheck, unit tests, production build and desktop/mobile browser tests. PR CI for the application commit [49094759327](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49094759327) is still running; do not claim that run has passed until confirmed.
- No payroll calculation formula changed. PR #1 remains open, draft and unmerged; production deployment remains unauthorised.


## PAYE limitations made explicit in the calculator — 13 December 2026

- Tax-code input guidance now lists the supported standard numeric, BR, D0, D1, 0T and NT code families; identifies S/C jurisdiction prefixes; and explicitly excludes K codes, M/N/T and other special suffixes, including Scottish S-prefixed D0/D1. Application commit [15b8f09](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/15b8f09385de8260882bb9078a0cb9109f8b7a78).
- Cumulative-basis guidance now states that this is a standard-period estimate for one employment and does not model week 53, 27th fortnightly or 14th four-weekly paydays, prior-employer adjustments, special tax-code notices or the statutory PAYE deduction cap. Application commit [eb6adef](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/eb6adeff80d275e5a70e179b0019c20cc17cd6e3).
- PAYE result warnings now disclose the same unsupported scenarios and explain that cumulative estimates rely on accurate year-to-date gross pay, Income Tax and applicable net-pay pension figures for the current employment. Calculation commit [9fd5523](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/9fd55233e7c507bde44515a6190f8fbc03d7ce12); unit regression [9499577](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/94995771551023d97222a1a472e5f29ba4562443).
- Browser tests assert the tax-code accessible description, cumulative input guidance and cumulative-result warnings. Latest E2E commit [e6acf0e](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/e6acf0e805d850f1871e4b3bc90f958c8a0907b4).
- Application and browser-test CI for head `e6acf0e` passed on push [49095487967](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49095487967) and PR [49095488896](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49095488896). Documentation-only CI for the assumptions, register and handoff commits is still running: [49095591103](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49095591103), [49095595268](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49095595268), [49095599155](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49095599155) and [49095600831](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49095600831).
- No PAYE calculation formula changed. PR #1 remains open, draft and unmerged; no production deployment is authorised.


## Rolled-up holiday-pay form simplification — 13 December 2026

- The current hourly-rate field was required for both holiday-pay treatments even though rolled-up holiday pay does not use the supplied current rate to value an unpaid accrued holiday liability. This created an unnecessary required input in rolled-up mode.
- Application commit [cd62496](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/cd62496cab31590b28e7b3229cd91b0f510c1452) now shows the current hourly-rate field only for “Accrue and pay when leave is taken”. In rolled-up mode, the UI passes zero as the unused current-rate valuation input; no holiday-pay formula or assignment/payroll calculation was changed.
- Browser regression commit [2119f2f](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/2119f2f44c06ce30edfbc6f75630803c6bf38e2b) verifies the irrelevant field is absent in rolled-up mode while the rolled-up accrual/pay result remains available.
- Combined latest application/test head [2119f2f](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/2119f2f44c06ce30edfbc6f75630803c6bf38e2b) passed push CI [49097726362](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49097726362) and PR CI [49097728099](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49097728099), including audit, typecheck, unit tests, production build and desktop/mobile Playwright.
- PR #1 remains open, draft and unmerged. No production deployment has been made.


## Final-result assumptions visibility — 13 December 2026

- Product-journey review found that the assumptions and limitations were displayed below the full deductions breakdown, after the headline take-home amount. This weakened the connection between the estimate and the caveats governing its interpretation.
- Application commit [c0a6fd3](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/c0a6fd355943a5cb40a8a42d3808d4ee7241ecb5) moves the warning list and pension-method note into the result panel immediately below the headline take-home figure. The pre-calculation “Estimate, not a payslip” note remains visible before a result exists.
- Styling commit [e50eeb2](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/e50eeb2a001e55627bad98d172d9b657a0ddc2ea) gives the assumptions section a distinct, compact treatment. Browser regression commit [d812e46](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/d812e463daefb902babf151ec2862f6482d7a242) verifies the section is present and precedes the detailed result divider.
- Both complete workflows passed against [d812e46](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/d812e463daefb902babf151ec2862f6482d7a242): push [49098341577](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49098341577) and PR [49098344916](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49098344916). Each completed dependency audit, typecheck, unit tests, production build and desktop/mobile Playwright.
- No tax, NI, pension, student-loan, holiday-pay or assignment-reconciliation formula was changed. This is a result-layout and information-hierarchy change.
- The internal scores remain 44/55 engineering implementation and 70/100 public-launch readiness. Manual visual inspection, assistive-technology checks, independent comparator evidence and operational/privacy release gates remain outstanding. PR #1 remains open, draft and unmerged; no production deployment is authorised.


## Fresh preview visual and mobile smoke review — 13 December 2026

- Confirmed the current branch head `7ffcebc5d56ed99793260fa462b23e0121a444da` is deployed successfully to Cloudflare Pages preview `1eb51975-81d2-4418-8fa5-5dde428b3d41`: https://1eb51975.uk-contractor-pay-checker.pages.dev.
- Inspected full-page desktop (1365×1000) and mobile (390×844) screenshots, including a calculated-result state. Desktop uses the expected two-column form/result arrangement; mobile stacks the form above the result.
- Mobile browser measurement: viewport 390px; document and body scroll width 390px. No horizontal overflow observed.
- Synthetic browser smoke scenario (£500/day, five days/week, £25/week margin, monthly, England, 1257L, non-cumulative; optional deductions and holiday pay off) displayed £6,320.91 estimated monthly take-home. This verifies the current UI journey renders a result; it is not independent payroll accuracy evidence.
- Assumptions and limitations are positioned immediately below the take-home headline. On mobile, the panel is dense and relatively long, but it remains visible and does not cause horizontal overflow.
- Playwright role/name checks found the main contract inputs, pay frequency, tax jurisdiction, tax code, PAYE basis and Calculate button. No page errors or console errors were observed after reload and calculation.
- This closes the fresh-preview visual-inspection checkpoint. Manual assistive-technology and physical-device checks remain outstanding; no claim of VoiceOver/NVDA/TalkBack testing is made.
- CI for the branch head documentation update preceding this review passed on push [49098573693](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49098573693) and PR [49098578635](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49098578635).
- Scores remain 44/55 engineering implementation and 70/100 public-launch readiness. Production privacy/hosting, independent comparator evidence and operational ownership/incident/rollback controls remain open. PR #1 remains open, draft and unmerged; no production deployment is authorised.


## Production privacy and live accessibility follow-up — 13 December 2026

- Production Pages configuration was read-only inspected. Production branch remains `phase-1-calculation-foundation`, commit [a3772d6](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/a3772d638afd62c77a49643136b1a6a01bcd810d), with only the `pages.dev` domain listed. No Pages Web Analytics tag/token, Pages Functions or environment variables were configured; earlier account inspection found no account-level Logpush jobs. Provider-internal logging/retention remains outside this evidence.
- Production browser request test returned HTTP 200 and observed CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy and X-Frame-Options. HSTS was absent in the currently deployed production build. `X-Robots-Tag` was absent, as expected for public production.
- Synthetic production interaction (£517.25/day and £23.50 weekly margin) generated same-origin GET requests for HTML, JS and CSS only; no third-party requests, request body, cookies or browser storage were observed before or after calculation. This is not a provider-side logging audit or privacy certification.
- Added HSTS `max-age=31536000` to `public/_headers` in commit [d5140ba](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/d5140ba2eea464a423a3d53fb757f767c096852e). Exact commit preview https://49878077.uk-contractor-pay-checker.pages.dev returned HTTP 200 and the expected HSTS header plus existing CSP/security headers. Production is not changed until explicit approval to promote the branch.
- Playwright-driven live-preview keyboard/accessibility checks on the current build found no unnamed controls with optional disclosures expanded; visible labels and helper descriptions were programmatically associated. Pension and holiday switches exposed their names/descriptions. Skip link focused `#main-content`; advanced disclosure opened with Enter and closed with Space; invalid calculation raised one alert and moved focus to it; valid calculation retained focus on Calculate and exposed the polite estimate status.
- No page errors observed during the live browser checks. These are browser/DOM/keyboard checks only; NVDA, VoiceOver, TalkBack and physical-device tests remain not executed.
- Current CI for HSTS commit [d5140ba](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/d5140ba2eea464a423a3d53fb757f767c096852e): push [49100019422](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100019422), PR [49100023852](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100023852) — pending at time of this entry.
- Readiness scores remain 44/55 and 70/100. Provider-side retention due diligence, independent comparator evidence and operational release controls remain open. PR #1 remains open/draft/unmerged; no production deployment.


### Cloudflare provider-side logging and retention terms — 13 December 2026

- Cloudflare's Privacy Policy says it acts as processor for Customer Logs and for content transiting or, in some cases, stored on its network. For UK users it describes network metadata, often IP addresses, being processed in the US and Europe for a limited period; the policy does not state a single universal retention period for all Pages traffic. [Cloudflare Privacy Policy](https://www.cloudflare.com/privacypolicy/).
- Cloudflare's Data Act Addendum says, in a footnote, that by default it stores any end-user activity logs for seven days, while also warning that not every product stores administrative audit logs and end-user activity logs. Its Pages entry says any available administrative audit logs or end-user interaction logs may be downloaded through the dashboard. This is a general default statement, not proof that every Pages request log exists or that this project's request metadata is retained for exactly seven days. [Cloudflare Data Act Addendum](https://www.cloudflare.com/legal/data-act-addendum/).
- Cloudflare's Customer Metadata Boundary documentation says that, without a boundary, Customer Logs may be stored in Cloudflare core data centres globally; the boundary can constrain customer traffic metadata to the EU or US when configured. This project has no configured boundary evidenced in the inspected settings. [Customer Metadata Boundary](https://developers.cloudflare.com/data-localization/metadata-boundary/).
- The DPA's twelve-month access-log statement concerns logs of access to Cloudflare's processing infrastructure. It should not be conflated with end-user HTTP activity-log retention for this Pages site. [Cloudflare DPA](https://www.cloudflare.com/cloudflare-customer-dpa/).
- Conclusion: no project-level analytics or Logpush export is configured and the calculator inputs were not observed leaving the browser, but Cloudflare still processes network metadata to deliver the site. Before public launch, retain the applicable DPA and service terms for the account, record the account plan/contractual terms, and avoid claiming that no visitor metadata is processed or stored.


## Operational release runbook — 13 December 2026

- Drafted [operational release and rollback runbook](operational-release-runbook.md), commit [546cb11](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/546cb11be18a009dd68f6b671a97f0b01914930f).
- Documents pre-release verification, production smoke checks, rollback to a previous successful production deployment, incident evidence handling and outstanding operational ownership/monitoring requirements.
- Operational ownership, incident contact, availability monitoring and error-reporting decisions remain unconfirmed. Runbook drafting does not close those gates.
- Cloudflare documentation states preview deployments are not valid Pages rollback targets; only retained successful production deployments can be selected. Deployment retention is 30 days except the 100 most recent and current production deployment.
- Public production release remains NO-GO.


## Preview indexing protection — 13 December 2026

- Added a Cloudflare Pages headers rule at commit [213cff5](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/213cff5106247bc7df4c8f160d1c3fc8fe756390) to apply X-Robots-Tag: noindex to versioned preview hostnames only.
- Exact commit preview [ad6e4e13](https://ad6e4e13.uk-contractor-pay-checker.pages.dev) deployed successfully. Browser inspection verified HTTP 200, X-Robots-Tag: noindex, HSTS and CSP.
- Canonical production hostname returned HTTP 200 without X-Robots-Tag: noindex; public indexing is not blocked by the new rule.
- Cloudflare's current Pages documentation confirms headers supports the :version and :project hostname placeholders for Pages preview URLs. [Documentation](https://developers.cloudflare.com/pages/configuration/headers/).
- CI for this change: push [49100595702](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100595702), PR [49100600063](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100600063), pending at time of this entry.
- No production deployment or merge. PR #1 remains draft/open/unmerged.


## Release-candidate execution update — 13 December 2026

- Added [release-candidate execution plan](release-candidate-execution-plan.md) with objective RC gates and explicit sequencing: finish development, freeze and verify RC, complete manual acceptance, resolve defects, then seek product-owner approval for production-branch promotion.
- Domain, DNS, production-hostname and hosting decisions are deferred until after RC acceptance. The current production branch/deployment remains untouched.
- Added [product-owner acceptance test script](product-owner-acceptance-test-script.md) for guided desktop/mobile functional and usability checks. Status: prepared, not executed.
- Documentation CI [49101700684](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49101700684) passed all steps on release-plan commit `5209de1`. A newer acceptance-script documentation commit followed; its CI is to be verified independently.
- Checked the 12.07% holiday accrual rounding against the GOV.UK worked example: 68 hours × 12.07% = 8.2076, rounded to 8 hours. Existing code uses nearest-hour rounding and is consistent with the guidance.
- No manual assistive-technology test or product-owner acceptance is claimed. PR #1 remains draft, open and unmerged; production remains unchanged.


## Latest verified development build — 13 December 2026

- Exact branch head: [c3dda49](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/c3dda4993aea2785ad5c6cbb04c9a784d01b4921).
- Push CI [49102205552](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49102205552) and PR CI [49102210915](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49102210915) both passed all steps, including audit, typecheck, unit tests, production build, Chromium install and desktop/mobile Playwright.
- Added GOV.UK rolled-up holiday-pay example regression: £364.70 / 100 rounds to £3.65; 12.07% gives £44.0555, rounded to £44.06. This is a coverage improvement, not a confirmed calculation fix.
- Exact preview: https://98099a72.uk-contractor-pay-checker.pages.dev; branch alias: https://holiday-pay-review.uk-contractor-pay-checker.pages.dev.
- No manual product-owner acceptance or assistive-technology testing has been claimed. PR #1 remains open/draft/unmerged; production is unchanged.


## Manual keyboard-only pass — 18 December 2026

- Product owner completed the manual keyboard-only pass on a Mac in Brave (version not recorded). Outcome: passed, no issues reported.
- RC1 gate 2 is closed. Still open: live preview header check, VoiceOver on iPhone, NVDA on Windows (or a recorded decision), and product-owner acceptance.
- Documentation only. PR #1 remains draft and unmerged; production is unchanged.


## RC2 desktop result layout — 18 December 2026

- Change requested by the product owner after the RC1 keyboard pass. Commits `9dde1f2` (layout) and `369bd2e` (tests). No calculation logic changed.
- At 1512px wide: share moved from about 1,670px to 928px down the page; empty space under the form after calculating fell from about 920px to about 150px; breakdown text rose from 12px to 14px.
- Evidence: 149 unit tests; 87 browser tests passed, 7 skipped; privacy and storage check passed on the production build with real headers.
- Frozen on branch `rc-2`; see [release-candidate-rc2.md](release-candidate-rc2.md). PR #1 remains draft and unmerged; production unchanged.


## Screen-reader audit and RC3 — 18 December 2026

- Automated screen-reader audit on iPhone emulation (proxy for VoiceOver AT-09 and AT-10); evidence in `docs/evidence/screen-reader-audit-2026-12-18.json`.
- Fixed in `b72bda7`: £/% affixes hidden from screen readers; "Advanced assignment cost assumptions" target from 14px to 30px.
- Open: whether VoiceOver reads a calculation error twice (focus moves to the alert). Needs a real device check or a product-owner decision.
- 149 unit tests; 89 browser tests passed, 7 skipped. Frozen on `rc-3`. PR #1 remains draft and unmerged; production unchanged.


## RC4 desktop overlap fix — 18 December 2026

- Defect from the product owner: result card overlapped the breakdown when scrolling on desktop. Fixed in `8af4597` (results column no longer sticky); new scrolling overlap test.
- 149 unit tests; 90 browser tests passed, 8 skipped. Frozen on `rc-4`. PR #1 remains draft and unmerged; production unchanged.


## RC5 aligned cards — 18 December 2026

- Product-owner request: form and result cards end on the same line on desktop. Commit `203210d`; new layout test.
- 149 unit tests; 91 browser tests passed, 9 skipped. Frozen on `rc-5`. PR #1 remains draft and unmerged; production unchanged.

- 18 December 2026: live header check on RC5 passed. Production recheck needed after merge (no `noindex` there).

- 18 December 2026: keyboard recheck of the RC5 result area done; no issues reported.
- 18 December 2026: VoiceOver on iPhone (iOS 27.3) passed on RC5; error announced once.
- 18 December 2026: NVDA skipped by product-owner decision for launch; post-launch follow-up recorded.
- 18 December 2026 15:46 GMT: RC5 accepted by the product owner; merge to production approved.
- 18 December 2026 15:49 GMT: **released to production** (PR #1 merged, `c9993d2`). Live check passed at https://uk-contractor-pay-checker.pages.dev.
- 18 December 2026: custom domain https://contractorpaychecker.co.uk live and canonical (PR #2, `daea11c`); pages.dev marked noindex. Live check passed.
- 18 December 2026: www redirects to https://contractorpaychecker.co.uk (verified).
- 18 December 2026: Search Console verified; sitemap read successfully (1 page).
- 20 December 2026: soft-404 fixed (real 404 page) and favicons added on the working branch; CI green; production merge awaiting approval.
- 20 December 2026: soft-404 fix and favicons released to production (PR #3, `97c04d0`).
- 20 December 2026: RC6 frozen (pre-rendered HTML, FAQ, link previews); awaiting acceptance.
- 20 December 2026 13:34 GMT: RC6 accepted by the product owner.
- 20 December 2026: RC6 released to production (PR #4, `675bffd`); live HTML verified.
- 20 December 2026: RC7 frozen (search-term title and H1, tax year in one place); awaiting acceptance.
- 20 December 2026: RC8 frozen (weeks worked per year, default 46; whole-year tax; £100k allowance taper in yearly figure; clearer working vs yearly labels); includes RC7; awaiting acceptance.
- 20 December 2026: RC7 and RC8 released to production as PR #5 (`2ab2172`); CI and deployment passed; live title, H1, weeks field and FAQ confirmed.
- 20 December 2026: on the development branch for the next release: the build stamps sitemap.xml <lastmod> with the date of the commit being built (the merge date in production), falling back to the build date without git.
- 21 December 2026: RC9 frozen (WebSite, WebApplication and FAQPage structured data; no ratings; sitemap date step); awaiting Rich Results Test and acceptance.
- 21 December 2026: RC9 released to production as PR #6 (`f9b717b`); live sitemap lastmod 2026-12-21.
- 21 December 2026: RC10 frozen (first guide page /inside-ir35/, engine-calculated day-rate table, GOV.UK-sourced content); awaiting acceptance.
- 21 December 2026: RC10 released to production as PR #7 (`cafc95f`); /inside-ir35/ live and in the sitemap.
- 21 December 2026: RC11 frozen (umbrella quote check against Key Information Document or payslip figures); awaiting acceptance.
- 21 December 2026: RC11 released to production as PR #8 (`221462a`).
- 21 December 2026: RC12 frozen (rolled-up holiday pay guide; employer NI page declined); awaiting acceptance.
- 21 December 2026: RC12 released to production as PR #9 (`84607b8`); /rolled-up-holiday-pay/ live and in the sitemap.
