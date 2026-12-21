# Project working handoff

**Purpose:** Compact continuity record for future work sessions. This file is the entry point; consult the progress register and linked evidence only when needed. Do not reconstruct decisions from chat history.

**Last updated:** 13 December 2026 (result assumptions review and CI complete)  
**Repository:** https://github.com/victorscbrown/uk-contractor-pay-checker  
**Working branch:** `holiday-pay-review`  
**Base branch:** `phase-1-calculation-foundation`  
**Pull request:** [#1](https://github.com/victorscbrown/uk-contractor-pay-checker/pull/1) — open, draft, unmerged.

## Product and agreed scope

- UK umbrella PAYE-only MVP for tax year 2026/27.
- Product promise: “Before you accept a contract, know what you will actually take home.”
- Include contractors across specialisms; do not position the product as infrastructure/IT-only.
- Client-side calculations; no accounts or database; no mandatory sign-up.
- Limited-company / outside-IR35 calculations are later scope.
- This is an indicative estimator, not a certified payroll engine or a payslip guarantee.

## Decisions that must not be reopened

- **No external payroll practitioner review is planned or required for MVP completion.** The product owner explicitly decided not to commission one. Do not ask the user to arrange, pay for, or approve an external reviewer.
- Internal source-based validation, scenario reconciliation, automated regression coverage and explicit limitations are the agreed assurance approach.
- No personal payslip is required.
- Do not merge PR #1, deploy to production, contact external reviewers, or spend money without explicit approval.
- Do not use the Cloudflare Pages API.
- Do not contact CIPP or any external reviewer.
- Do not claim manual screen-reader, physical-device, visual, DevTools or other testing unless actually executed and evidenced.

## Current working status — 13 December 2026

- Public-launch readiness remains 70/100 and implementation/engineering remains 44/55. No score increase is claimed for UX refinement.
- Employer pension and Apprenticeship Levy assumptions were moved from optional employee deductions to a separate collapsed Advanced assignment cost assumptions disclosure in section 1. Application and browser test commits 4f48fb7 / 3a68619 passed both push and PR CI (49096117808 / 49096121243).
- Holiday-pay history input was difficult to interpret and the result did not reveal the applied average. Application commit 287f2e6 adds expandable data-preparation guidance, concise field instructions and a worked CSV row example. It labels the history as up to 104 weeks and explains that the calculation selects the latest 52 eligible paid weeks.
- Result display now shows the average hourly rate used for holiday pay, number of eligible paid weeks used and the oldest/newest selected week-ending dates. Browser regression commit 2df36fb checks the instructions, example and result values. CSS commit ee20874 styles the disclosure. Assumptions documentation commit 5cdd336 records the calculation window and limitations.
- No holiday-pay calculation formula or eligibility logic changed. User-supplied pay and hours still require correct classification; the calculator does not verify source payroll records.
- Holiday-pay UI/test head push 49096789394 and PR 49096791245 both passed.
- Custom calculation errors now move focus to the error summary, retain all entered values and explain the recovery action. Application commit 7421fac adds the focus behaviour and clearer alert content; browser regression commit c1fa966 checks focus, preserved inputs and successful recalculation after correction; styling commit ff6d67c adds visual hierarchy and a visible focus outline. No calculation logic changed.
- The first validation-recovery CI attempt failed because the existing browser test still expected focus on the Calculate button. The test was updated to assert the intended error-summary focus, retained inputs and successful recalculation.
- Result breakdown now presents employee tax, NI, pension and loan deductions with explicit minus signs; zero-value optional pension/loan lines are omitted, and the pension method is identified beside the pension deduction. Application commit d8433b6 and E2E commit 8fa0890 cover this. Calculation logic is unchanged.
- Latest branch head: 8fa0890a9adc2286a67ad3b3ac674acc4d93cf4c. Push runs 49097020470 and 49097003543 and PR run 49097008218 were queued or in progress when last checked; do not claim the latest result-breakdown change passed until verified. PR #1 remains open, draft and unmerged. No production deployment has been made.
## Current technical evidence

- Payroll calculation modules cover PAYE, standard category A employee NI, pension tax treatment, student/postgraduate loans and umbrella assignment reconciliation.
- Automated regression includes weekly, fortnightly, four-weekly and monthly scenarios; Scottish PAYE; cumulative PAYE; combined payroll; pension and loan deductions.
- Holiday-pay work includes 12.07% accrual, eligible rolled-up holiday pay, average-pay reference-period logic and documented restrictions. Holiday-pay classification and worker-supplied inputs remain important limitations.
- Latest completed CI for prior branch head `8d8260a`: push `49090591473` and PR `49090594983`, both passed install, audit, typecheck, unit tests, production build, Chromium setup and desktop/mobile Playwright tests. Documentation follow-up head `83bac98` has push `49090818685` and PR `49090820770` running; do not report these as passed until complete.
- Privacy preview check: six observed same-origin GET requests; no third-party origin or customer values in URL/body; browser storage empty before reload and form cleared after reload. This does not prove provider-side log retention or production privacy.
- Accessibility: automated axe/Playwright checks and fixes completed. Manual NVDA, VoiceOver, TalkBack, physical-device and full visual review remain unexecuted. The manual plan is a plan, not test evidence.

## Important evidence and project documents

- [Progress register](docs/project-progress-register.md) — authoritative task status and score.
- [Release readiness](docs/release-readiness.md) — release gates and outstanding risks.
- [Pre-pilot acceptance review](docs/pre-pilot-acceptance-review.md) — acceptance scope.
- [Calculation pipeline](docs/umbrella-take-home-pipeline.md) — calculation flow and assumptions.
- [Assumptions and limitations](docs/assumptions-and-limitations.md) — supported cases and exclusions.
- [Manual accessibility plan](docs/manual-accessibility-test-plan-2026-12-13.md) — unexecuted manual test matrix.

## Recent documentation commits

- Progress register aligned to agreed MVP assurance scope: `94b6d0715700e1499c986347edc02abd9fb08013`.
- README aligned: `e82baecd08aaf98a9a25d2785b3cac7173717d83`.
- Assumptions and limitations aligned: `6cba9823967c3fcd97b8fdba7d4259777f17a11`.
- These commits were made sequentially on `holiday-pay-review`. Confirm the live branch tip and CI before relying on these as the latest state.

## Next work — execute, do not just plan

1. Complete a product-level end-to-end review of the actual calculator journey: inputs, guidance, validation, calculations, result breakdown, explanations, unsupported cases and responsive usability.
2. Fix material product defects and confusing interactions. Avoid low-value test-only commits unless a test protects a real defect or acceptance criterion.
3. Complete genuine manual accessibility, privacy/hosting and operational release tasks using evidence.
4. Close genuine accessibility, privacy and operational release tasks using evidence. Do not claim manual checks that have not been run.
5. Report completed deliverables with commit hashes, CI run IDs/results and verified preview URLs. Do not merge or deploy without approval.

## Working protocol

- Treat this handoff plus the progress register as the source of truth, not the full conversation transcript.
- At the start of a fresh session, read this file and the progress register, then inspect the live GitHub branch/PR state before making changes.
- Update this handoff only when decisions, branch state or next priorities materially change. Keep detailed test evidence in its dedicated documents.
- Work in coherent, meaningful batches. Update the progress register after material completion, not after every trivial step.
- Never report background work or activity that did not happen in the current session.
- If conversation context becomes full, start a fresh conversation and provide this file as the continuity reference; do not repeat the entire history.


## Latest verified product-journey change — 13 December 2026

- Latest application/test head: `d812e463daefb902babf151ec2862f6482d7a242`.
- Rolled-up holiday pay no longer asks for a current hourly rate that is not used to value an unpaid holiday liability. The current hourly-rate field remains required for accrue-and-pay treatment, where the indicative accrued holiday value uses it.
- Application commit: `cd62496cab31590b28e7b3229cd91b0f510c1452`. Browser regression: `2119f2f44c06ce30edfbc6f75630803c6bf38e2b`.
- Both combined-head workflows passed: push [49097726362](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49097726362) and PR [49097728099](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49097728099). Audit, TypeScript, unit tests, production build, Chromium setup and desktop/mobile Playwright all passed.
- Previous subtotal-label regression correction [1b18735](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/1b18735b95bfd0870cf050dbff85512f142ee0c8) also passed push [49097494670](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49097494670) and PR [49097499320](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49097499320).
- PR #1 remains open, draft and unmerged. No merge or production deployment is authorised.
- Continue with the remaining product-journey review and evidence-based release gates. Do not claim full visual inspection, manual keyboard/screen-reader testing or physical-device checks until actually performed.


## Latest result-panel review — 13 December 2026

- The assumptions and limitations list now appears immediately below the headline take-home figure rather than after the detailed deductions breakdown.
- Application: `c0a6fd355943a5cb40a8a42d3808d4ee7241ecb5`; styling: `e50eeb2a001e55627bad98d172d9b657a0ddc2ea`; browser regression: `d812e463daefb902babf151ec2862f6482d7a242`.
- Both push [49098341577](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49098341577) and PR [49098344916](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49098344916) CI passed, including audit, typecheck, unit tests, build and desktop/mobile Playwright.
- No payroll formulas changed. The branch tip is `d812e463daefb902babf151ec2862f6482d7a242`; PR #1 remains open, draft and unmerged.
- Next: inspect a fresh preview for full-page desktop/mobile visual quality, then complete remaining evidence-based accessibility, privacy/hosting and operational gates. The previously inspected preview at `58854cf` is stale relative to this head. Do not claim visual or manual assistive-technology checks until actually performed.


## Latest preview inspection — 13 December 2026

- Exact branch head reviewed: `7ffcebc5d56ed99793260fa462b23e0121a444da`.
- Current successful Cloudflare Pages preview: https://1eb51975.uk-contractor-pay-checker.pages.dev (deployment `1eb51975-81d2-4418-8fa5-5dde428b3d41`).
- Full-page desktop (1365×1000) and mobile (390×844) screenshots inspected in both empty and calculated-result states. The form/result columns render correctly on desktop; mobile stacks the result below the form.
- A representative synthetic £500/day calculation rendered £6,320.91/month. The assumptions panel is now directly below the result headline. Its mobile content is dense, but no clipping or horizontal overflow was observed.
- Mobile viewport and document width both measured 390px. Core input and action roles/names were discoverable in Playwright; no page or console errors occurred during reload-and-calculate smoke testing.
- This closes the fresh visual-preview checkpoint. Manual screen-reader/physical-device checks remain outstanding and must not be represented as completed.
- Latest docs CI on the previous head passed: push [49098573693](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49098573693) and PR [49098578635](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49098578635).
- Production remains on `phase-1-calculation-foundation` at `a3772d6`; the branch preview is not production. PR #1 remains open, draft and unmerged. No merge or production deployment is authorised.
- Next: complete manual keyboard/assistive-technology review, production privacy/hosting verification, independent comparator evidence and operational release controls. Maintain NO-GO until those gates are evidenced.


## Production privacy and accessibility follow-up — 13 December 2026

- Production deployment remains separate from the release branch: Cloudflare Pages production branch `phase-1-calculation-foundation`, commit `a3772d638afd62c77a49643136b1a6a01bcd810d`. No merge or production deployment was performed.
- Production browser inspection returned HTTP 200 and verified CSP, nosniff, Referrer-Policy, Permissions-Policy and X-Frame-Options. HSTS was absent on production. Production browser interaction with synthetic values observed same-origin GET document/JS/CSS only; no third-party requests, request bodies, cookies or browser storage before/after calculation. Provider-internal logging/retention is not covered.
- Added HSTS `max-age=31536000` to `public/_headers` at commit `d5140ba2eea464a423a3d53fb757f767c096852e`. Exact preview https://49878077.uk-contractor-pay-checker.pages.dev returned HTTP 200 and HSTS/CSP/security headers. Production remains unchanged pending approval.
- Playwright-driven live-preview keyboard checks: all form controls have accessible names with optional disclosures expanded; descriptions are referenced where present; skip link works; disclosure toggles with Enter/Space; invalid estimate exposes alert and focuses it; valid estimate leaves focus on Calculate and announces through polite status. This does not equal actual screen-reader testing.
- Manual NVDA, VoiceOver, TalkBack and physical-device tests remain outstanding. Provider retention due diligence, independent payroll comparator evidence and operational controls also remain outstanding.
- HSTS commit CI: push [49100019422](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100019422), PR [49100023852](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100023852), pending at handoff update.


## Operational runbook added — 13 December 2026

- New [operational release and rollback runbook](operational-release-runbook.md), commit `546cb11be18a009dd68f6b671a97f0b01914930f`.
- Covers pre-release checks, production promotion, Cloudflare Pages rollback, incident evidence handling and required operational ownership/monitoring decisions.
- No operational owner, incident contact, uptime monitoring or alert routing has yet been formally confirmed. Continue to treat these as open launch gates.


## Preview indexing control — 13 December 2026

- Commit [213cff5](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/213cff5106247bc7df4c8f160d1c3fc8fe756390) adds a host-specific X-Robots-Tag: noindex rule for versioned Pages preview URLs only.
- Exact preview deployment [ad6e4e13](https://ad6e4e13.uk-contractor-pay-checker.pages.dev) verified HTTP 200, noindex, HSTS and CSP. Canonical production hostname returned HTTP 200 without noindex.
- Push CI [49100595702] and PR CI [49100600063] were pending at the time of the update.
- Production remains unchanged. Do not merge or promote without explicit approval.


## Release-candidate execution reset — 13 December 2026

- Product owner has explicitly directed that all application development and testing remain in the development branch/preview until the product is genuinely ready for Release Candidate and human acceptance. Domain, hosting, DNS and public production decisions are deferred until after RC acceptance.
- The production branch `phase-1-calculation-foundation` and live production deployment must remain untouched. PR #1 remains draft/open/unmerged; no merge or promotion without explicit approval.
- Added `docs/release-candidate-execution-plan.md` and `docs/product-owner-acceptance-test-script.md`. The first defines RC gates; the second is a guided human test script, prepared but not yet executed.
- CI run [49101700684](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49101700684) passed all stages against release-plan commit `5209de1`, including desktop/mobile Playwright. Latest subsequent documentation push run [49101895185](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49101895185) and PR run [49101874679](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49101874679) were still running at the last check; verify their completion before calling the current branch green.
- Current manual accessibility matrix remains unexecuted. Product-owner acceptance script is prepared but not run. Do not conflate automated browser tests with manual VoiceOver/NVDA/TalkBack or physical-device testing.
- Official GOV.UK guidance was checked for the 12.07% accrual rounding example; current implementation's nearest-hour result is consistent with the official 68-hour example (8.2076 rounds to 8). No defect was identified in that specific rule.
- The next engineering batch is to complete current CI, validate the exact branch preview and conduct a focused source/test review of the remaining high-risk calculation and UX boundaries. Then present the preview and acceptance script for actual human testing. Do not use an arbitrary percentage as the main status measure.


## Latest verified branch state — 13 December 2026

- Exact head: `c3dda4993aea2785ad5c6cbb04c9a784d01b4921` (`c3dda49`). Push CI [49102205552](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49102205552) and PR CI [49102210915](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49102210915) both passed all stages, including desktop/mobile Playwright.
- Added the GOV.UK rolled-up holiday-pay £364.70 worked-example regression (£44.06). This addresses missing regression coverage; no prior formula defect was confirmed.
- Exact preview deployment: https://98099a72.uk-contractor-pay-checker.pages.dev. Branch alias: https://holiday-pay-review.uk-contractor-pay-checker.pages.dev.
- Product-owner acceptance script remains unexecuted; manual screen-reader and physical-device checks remain outstanding. Do not label this build RC.
- PR #1 remains open, draft and unmerged. Production branch/deployment untouched. Continue the substantive calculation/UX review and then obtain actual human test observations; no merge, promotion, domain or hosting work at this stage.


## Independent cross-check and result-panel condensing — 17 December 2026

- **Independent calculation cross-check (RC workstream 1):** 576 scenarios against a separately written engine (`develop` @ `8f3cbf3`). Assignment reconciliation, employee NI, pension and student loans agree within 1p. Income tax differs by -10p to +44p per period because this app applies HMRC whole-pound and block free-pay rules. No calculation defect found. Evidence: [independent-engine-cross-check-2026-12-17.md](independent-engine-cross-check-2026-12-17.md), commit `1726b6a`.
- **Open product-owner decision (blocks RC freeze):** the employer pension cost is charged on total gross pay, while the employee pension uses qualifying earnings. A user entering a KID's "3% of qualifying earnings" sees take-home understated by about £12/week at £400/day and £25/week at £600/day. Recommendation: switch the employer basis to qualifying earnings. Related default questions: employer pension 0% and levy 0% versus typical umbrella practice (3% and 0.5%).
- **Result panel UX (RC workstream 2):** on mobile, seven dense caveats sat between the headline and the breakdown. Commit `a26d427` keeps one always-visible caveat and moves the full list into a collapsed "Show all assumptions" disclosure. It also omits the pension-scheme caveat when no pension is included and removes the WhatsApp button underline. Browser test `4cc36f7`. No calculation logic changed.
- **CI:** push [50078206704](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/50078206704) and PR [50078219442](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/50078219442) passed, including audit, typecheck, 145 unit tests, build and desktop/mobile Playwright. Local run: 66 browser tests passed, 6 skipped.
- **Journey review (local build, desktop 1366px and iPhone 13 emulation):** no console or page errors. Empty submit is blocked with native validation. Editing an input clears the previous result, so no stale figure is shown. A K code is blocked with an actionable message and entries are retained. Parasol stays blank by design. Phone calculation scrolls to the result.
- **Housekeeping:** added `.gitignore` (`0ef9feb`). A `develop` branch exists from this session holding the independent engine. It is not part of the release path; the product owner may delete it from GitHub's Branches page.
- Production branch, production deployment and PR #1 state unchanged (draft, unmerged).

### RC gates still open

1. ~~Product-owner decision on employer pension basis and defaults.~~ Approved and implemented 17 December 2026: employer pension on qualifying earnings (`19a7a55`), defaults 3% employer pension and 0.5% levy (`22a86f2`), tests (`5c1baf3`), docs (`dff5066`). Push CI [50084674752](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/50084674752) and PR CI [50084688152](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/50084688152) passed. Preview for `dff5066`: https://38c7c604.uk-contractor-pay-checker.pages.dev. New regression reference: £500/day scenario = £6,242.12/month (independent engine £6,242.06).
2. Physical-iPhone retest: **screenshot and lock/unlock recovery passed** (product owner, 17 December 2026, preview https://38c7c604.uk-contractor-pay-checker.pages.dev at `dff5066`). After a physical screenshot and after locking and unlocking, the result and entered values were retained. iOS version and browser not recorded. Sharing (email and WhatsApp) retest passed on `449dffc`.
3. Manual keyboard-only pass: **passed** (product owner, Mac, Brave, 18 December 2026; browser version not recorded; no issues reported). Still open: VoiceOver (iPhone) and NVDA (Windows), recorded with device, version and outcome.
4. Synthetic-data network/storage inspection and header check on the exact RC preview.
5. RC freeze: tag the candidate commit, deploy to a dedicated preview, record CI and smoke results.
6. Product-owner acceptance using `product-owner-acceptance-test-script.md`.

### Sharing review — 17 December 2026

- Finding: the shared summary listed gross pay, Income Tax and employee NI only. With pension or student loan included, the figures did not add up to take-home (£757.76/month unexplained in a £500/day Plan 2 test). It also omitted assignment income and employer costs, showed the jurisdiction in lower case, and left out pay frequency and the selected umbrella.
- Finding: in browsers without a share sheet (for example desktop Firefox), "Share my result" navigated the app tab to wa.me.
- Fixed in `54d3308`: the summary runs from assignment income through employer costs and every employee deduction to take-home. The WhatsApp version bolds the take-home figure. Without a share sheet the summary is copied with an on-screen confirmation, and email is the last fallback. Tests `1477ff2` check that the shared figures reconcile to the penny.
- CI: push [50088439160](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/50088439160) and PR [50088448056](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/50088448056) passed. Preview: https://76c8efb7.uk-contractor-pay-checker.pages.dev
- Still to confirm on a physical iPhone: WhatsApp and share-sheet delivery of the new text.
- Product-owner iPhone test (17 December 2026, preview `76c8efb7`): the share-sheet email to Gmail arrived, but all line breaks were collapsed, the subject was the first line, and the breakdown was 1p out (an unshared £0.01 rounding balance). Fixed in the following commit: dedicated "Email my result" mailto link (explicit subject, CRLF line breaks), and the rounding balance is included in employer costs. Needs a retest on the device.
- **Sharing retest passed** (product owner, physical iPhone, 17 December 2026, preview https://4f78521f.uk-contractor-pay-checker.pages.dev at `449dffc`): "Email my result" and "Share via WhatsApp" both delivered correctly. The sharing review item is closed.
- **Share actions simplified** (product-owner decision, 17 December 2026): "Share my result" (native share sheet) removed. "Share via WhatsApp" and "Email my result" are the two main actions, with a secondary "Copy summary" link that confirms on screen. Reason: share-sheet formatting depends on the receiving app (Gmail lost line breaks and the subject); copying works the same everywhere.
- **Workplace pension linked and on by default** (product-owner decision, 17 December 2026): one auto-enrolment switch now controls both the employee (5%) and employer (3%) contributions, shown together in section 3 "Pension and student loans". Off means opted out: both are 0. The employer field moved out of the advanced cost assumptions. New regression references for the £500/day scenario: £6,095.36/month enrolled (relief at source) and £6,297.51 opted out.
- **UX flow pass** (product-owner approved, 17 December 2026). On a 390px phone the page went from 3,874px to 1,580px tall. The day rate moved from 1.3 screens down onto the first screen, and Calculate from about 4.5 screens down to about 1.8.
  1. Essentials first (day rate, days, umbrella, margin), then a one-line "Your settings" summary (pay frequency, tax code, region, pension, loans, holiday) that expands to all pre-filled settings, then Calculate. If a required setting is invalid, the panel opens so the browser can show the field, and custom calculation errors open it too.
  2. The result shows per week, per 2 weeks, per month and per year (on a 52-week year, with a note), plus the day rate, days and umbrella under the headline.
  3. Removed repeated text: the pension line in the caveat box, the long employer-cost footnote, and the monthly-averaging box (now the pay frequency hint).
  4. Shortened the tax code, PAYE basis and pension hints.
  5. Phone result rows keep label and amount on one line.
  6. The empty comparison panel is hidden until an estimate is saved; the empty result card and side note are hidden on phones.
  7. The compliance disclaimer moved to the footer, and the hero aside is hidden on phones.
  - Automated axe found the moved footer text at 4.18:1 contrast; it was darkened to pass 4.5:1.
- **Local recovery shortened and made visible** (product-owner decision, 17 December 2026, option C). Saved details now expire after **10 minutes** without activity, down from 30. That still covers the iPhone screenshot, lock and app-switch cases that local recovery was added for. When details come back, a "We've restored your last estimate from this device" notice with **Start again** appears above the result, or above the form if there is no result. A Start again button under the result also clears everything saved, including comparisons. Editing any field dismisses the notice. The privacy note and comparison text now say 10 minutes.
- **Retest passed** (product owner, physical iPhone, 18 December 2026, preview `762a9069` at `759efbd`): closing and reopening shows the restore notice; Start again clears to a blank form; screenshot and lock still keep the result.
- **RC1 frozen** (18 December 2026): see [release-candidate-rc1.md](release-candidate-rc1.md). Frozen on branch `rc-1` (tag push refused from the build session). Production branch and PR #1 unchanged.

### RC2 — desktop result layout — 18 December 2026

- Product-owner keyboard pass on RC1 passed (Mac, Brave). Feedback: the desktop layout left a large empty area under the form, the breakdown was cramped, and share sat far below the headline.
- Approved change, implemented in `9dde1f2` with tests in `369bd2e`: share, copy and save sit under the headline and tiles; the breakdown is its own full-width section with the two tables side by side above 900px (14px text); saved comparisons span the full width below it; Start again ends the breakdown. No calculation change.
- Verified locally: 149 unit tests, 87 browser tests passed (7 device-specific skips), privacy and storage check unchanged from RC1.
- Frozen as RC2 on branch `rc-2`. Record: [release-candidate-rc2.md](release-candidate-rc2.md). Remaining gates are listed there; RC1's gate list is superseded.
- PR #1 remains draft and unmerged; production unchanged.

### Screen-reader audit and RC3 — 18 December 2026

- Product owner asked for the VoiceOver step to be handled. Real VoiceOver and WebKit are not available in the build environment, so an automated screen-reader audit ran on iPhone emulation: [screen-reader-audit-2026-12-18.md](screen-reader-audit-2026-12-18.md).
- Two fixes in `b72bda7`: £/% affixes hidden from screen readers; advanced disclosure target raised from 14px to 30px.
- Open: on a calculation error, focus moves to the alert (`7421fac`), which the older manual plan says to avoid. Needs a real VoiceOver listen, or a product-owner decision.
- Frozen as RC3 on `rc-3`: [release-candidate-rc3.md](release-candidate-rc3.md). PR #1 remains draft and unmerged; production unchanged.

### RC4 — desktop overlap fix — 18 December 2026

- Product owner found the result card sliding over the breakdown when scrolling on desktop (RC2 preview). Cause: sticky results column plus RC2's full-width breakdown. Fixed in `8af4597` with a scrolling overlap test.
- Frozen as RC4 on `rc-4`: [release-candidate-rc4.md](release-candidate-rc4.md). RC3 superseded before testing. PR #1 remains draft and unmerged; production unchanged.

### RC5 — aligned cards on desktop — 18 December 2026

- Product-owner request: no gap under the form card. Commit `203210d`: form and result share their own row with equal heights; with settings open the result card follows the scroll within that row only.
- Frozen as RC5 on `rc-5`: [release-candidate-rc5.md](release-candidate-rc5.md). PR #1 remains draft and unmerged; production unchanged.

- 18 December 2026 15:03 GMT: live header check on RC5 **passed** (all seven security headers from `public/_headers` served on the page and script asset; `noindex` on the preview alias). Recheck on production after merge, where `noindex` must be absent. Details in [release-candidate-rc5.md](release-candidate-rc5.md).

- 18 December 2026 15:33 GMT: keyboard recheck of the RC5 result area done by the product owner; no issues reported.
- 18 December 2026: VoiceOver on iPhone (iOS 27.3, Safari, RC5) passed: fields sensible, result read once, error read once. Error focus behaviour kept.
- 18 December 2026 15:35 GMT: NVDA skipped by product-owner decision, not a release blocker; NVDA run (AT-01 to AT-07) is a post-launch follow-up.
- 18 December 2026 15:46 GMT: **RC5 accepted** by the product owner (acceptance script on Mac and iPhone, no defects). Approved to merge PR #1 into production.

### Production release — 18 December 2026

- PR #1 merged into the production branch `phase-1-calculation-foundation` at 15:49:33 GMT, merge commit `c9993d2`, after product-owner acceptance of RC5. CI and the Cloudflare Pages production deployment passed.
- Live at https://uk-contractor-pay-checker.pages.dev: same build as RC5, all security headers present, no `noindex`, no cookies, acceptance scenario shows £6,095.36.
- Next: choose and connect the production domain and recheck headers there; NVDA test after launch; 2027/28 tax-year update before 6 April 2027; monetisation plan (partner panel) per the monetisation doc.

### Custom domain — 18 December 2026

- Product owner registered `contractorpaychecker.co.uk` with Cloudflare Registrar (UK Sole Trader) and attached it and `www` to the Pages project.
- PR #2 (merge `daea11c`, approved by the product owner) made it the canonical address: canonical link, robots.txt with sitemap, and `X-Robots-Tag: noindex` on `uk-contractor-pay-checker.pages.dev`.
- Live check in the built-in browser: https://contractorpaychecker.co.uk serves all seven security headers, no `noindex`, canonical link, robots.txt and sitemap; www loads; the pages.dev address now returns `noindex`.
- 16:31 GMT: www-to-root redirect rule deployed in the Cloudflare zone by the product owner; verified: www.contractorpaychecker.co.uk/ and /robots.txt?check=1 land on https://contractorpaychecker.co.uk with path and query kept.
- 16:36 GMT: Google Search Console domain property `contractorpaychecker.co.uk` verified (TXT record via Cloudflare Domain Connect); sitemap https://contractorpaychecker.co.uk/sitemap.xml submitted and read: Success, 1 page discovered.
- Next: NVDA run after launch; 2027/28 tax-year update with the partner panel before 6 April 2027 (see the monetisation plan).

### Soft-404 fix and favicons — 20 December 2026

- Product-owner audit: unknown paths (/privacy, /does-not-exist, /favicon.ico) returned the homepage with status 200, because Cloudflare Pages falls back to index.html when the build has no top-level 404.html.
- Fix in `a2b2417` (tests `25b136f`, `5c1e44e`): `public/404.html` (noindex, same-origin stylesheet `public/404.css`, link to the calculator) and favicons (`favicon.svg`, `favicon.ico`, `apple-touch-icon.png`) linked from both pages.
- Verified with the Pages emulator (wrangler 4.176): / 200; /privacy, /does-not-exist and deep paths 404 with the security headers; icons, robots.txt and sitemap 200. 151 unit tests, 93 browser tests passed; CI green on `5c1e44e`.
- 20 December 2026: approved and merged into production as PR #3 (merge `97c04d0`); CI and the Cloudflare Pages production deployment passed. A fetch of https://contractorpaychecker.co.uk/does-not-exist now fails with a client error (it previously returned the homepage). Full live check of statuses and favicons still to do from a browser.

### RC6 — pre-rendering, FAQ and link previews — 20 December 2026

- Build-time pre-rendering (`f584ef3`), eight-question FAQ (`2f6fc01`), Open Graph tags and share image (`0de36c2`). No calculation change.
- Evidence in [release-candidate-rc6.md](release-candidate-rc6.md). Frozen on `rc-6`. Awaiting product-owner acceptance and merge approval.
- 20 December 2026: RC6 accepted and released to production (PR #4, `675bffd`); live page verified to contain the H1 and FAQ in its HTML.

### RC7 — search terms in title and H1 — 20 December 2026

- Title, H1, label and description changed to target inside IR35 / umbrella calculator / 2026/27 searches (`501a74d`); tax year centralised in `src/siteCopy.ts`. Evidence in [release-candidate-rc7.md](release-candidate-rc7.md). Frozen on `rc-7`; awaiting acceptance and merge approval.

### RC8 — weeks worked per year and honest yearly figure — 20 December 2026

- Weeks worked per year (default 46); yearly tax worked out for the whole year; £100,000 allowance taper applied to the yearly figure; results relabelled "per working month" with a separate yearly group (`d143ae4`). Includes RC7. Evidence in [release-candidate-rc8.md](release-candidate-rc8.md). Accepted and released with RC7 as PR #5 (`2ab2172`) on 20 December 2026; live site checked.

### RC9 — structured data and sitemap date — 21 December 2026

- WebSite (site name), WebApplication (free finance calculator, no ratings) and FAQPage (built from the visible FAQ) JSON-LD (`d9983c9`), plus the sitemap lastmod build step (`14f2cdf`). BreadcrumbList deferred until there are sub-pages. Evidence in [release-candidate-rc9.md](release-candidate-rc9.md). Validator: 3 items, 0 errors. Released as PR #6 (`f9b717b`) on 21 December 2026.

### RC10 — first guide page, /inside-ir35/ — 21 December 2026

- Static explainer page (no JavaScript) targeting the "inside IR35 meaning" searches (~5,700 a month), with an engine-calculated day-rate table, worked example, FAQ, GOV.UK sources and Article/BreadcrumbList/FAQPage data (`37cc957`). Guides live in `src/guides/`; new guides are added to the `guides` list in `scripts/prerender.mjs`, `FOOTER_LINKS` and `public/sitemap.xml`. Evidence in [release-candidate-rc10.md](release-candidate-rc10.md). Released as PR #7 (`cafc95f`) on 21 December 2026; live page and sitemap checked. Product owner to request indexing for /inside-ir35/.

### RC11 — umbrella quote check — 21 December 2026

- Optional check of an umbrella's quoted gross pay and take-home against the estimate, with HMRC-based warning bands and GOV.UK links only; nothing saved or sent (`f52de97`). Title and calculations unchanged. Evidence in [release-candidate-rc11.md](release-candidate-rc11.md). Released as PR #8 (`221462a`) on 21 December 2026; live site checked; partner emails updated.

### RC12 — rolled-up holiday pay guide — 21 December 2026

- Static guide at /rolled-up-holiday-pay/ (1,300 searches a month, difficulty 9) with engine-calculated figures; employer NI page declined for lack of demand (`1a8f9e5`). Shared guide components in `src/guides/guide-kit.tsx` and `guide-structured-data.ts` for future guides. Evidence in [release-candidate-rc12.md](release-candidate-rc12.md). Released as PR #9 (`84607b8`) on 21 December 2026; live page and sitemap checked. Product owner to request indexing for /rolled-up-holiday-pay/.
