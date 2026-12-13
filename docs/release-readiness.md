# Release readiness — 13 December 2026

## Current decision

**Latest application/header change: `213cff5` (preview indexing protection and HSTS). Its push CI [49100595702](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100595702) and pull-request CI [49100600063](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100600063) passed. Latest documentation CI [49100695126](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100695126) also passed all stages, including desktop/mobile browser tests. Public production release: not approved.**

The current development branch is `holiday-pay-review`; pull request #1 remains open and draft, targeting `phase-1-calculation-foundation`. It is unmerged. The production branch has not been changed. The latest application preview is https://ad6e4e13.uk-contractor-pay-checker.pages.dev at application commit `213cff5`; its preview noindex, HSTS and CSP headers have been verified in a live browser. The canonical production URL remains on the base branch; no production deployment has been made.

## Latest verified CI

The latest application/header change passed both push and pull-request workflows:

- Push run: [49100595702](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100595702).
- Pull-request run: [49100600063](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100600063).

The subsequent documentation workflow also completed successfully:

- Documentation CI: [49100695126](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100695126).

The verified workflows completed dependency installation, `npm audit --audit-level=high`, TypeScript typecheck, unit tests, production build, Chromium installation and desktop/mobile Playwright browser tests. The documentation workflow's final browser-test stage completed successfully. This is CI evidence for the respective workflow commits; it does not establish manual assistive-technology or physical-device testing.

Green CI does not constitute a complete visual review, assistive-technology testing, physical-device testing, HMRC approval or payroll certification.

## Material outstanding release conditions

1. **Independent comparator evidence.** Capture controlled 2026/27 results from HMRC's umbrella calculator and PAYE calculator, or an equivalent recognised payroll engine. The HMRC interactive journeys were cookie/session blocked during the current review; no live HMRC result is claimed. Existing third-party published examples and HMRC manual-table references are useful corroboration but are not a complete substitute.
2. **Internal payroll validation.** The agreed MVP assurance is internal source-based validation, independent rule-derived calculations, cross-frequency/jurisdiction fixtures, combined umbrella scenarios, published comparator reconciliation and documented exclusions. External practitioner review is explicitly out of scope; do not procure or contact a reviewer.
3. **Holiday-pay boundary.** The tool is not a full leave-year ledger. Worker classification, normal-remuneration inputs, protected absence, carry-over, contractual enhancements and termination cases remain caller/employer-specific limitations. Keep the estimate indicative, expose the assumptions and do not imply complete leave/payroll recordkeeping. External specialist review is not an MVP requirement.
4. **Manual UX/accessibility.** A limited desktop-width first-viewport screenshot and initial accessibility-tree snapshot have now been inspected. Complete the full desktop/mobile visual inspection, keyboard-only pass, screen-reader check (VoiceOver/NVDA), contrast measurement and physical-device checks. Current Chromium automation and axe checks do not replace these.
5. **Privacy and hosting verification.** The app/package inspection found no analytics SDK, advertising SDK, backend client or application API integration; the form calculations run through local modules in the browser. The current preview response delivered the configured CSP and security headers. The automated Playwright privacy regression checks same-origin request methods/payloads, browser storage, cookies, IndexedDB, Cache Storage, service workers, URL leakage and reload persistence with synthetic values. Still outstanding: a live DevTools request capture on the exact preview, real-browser-profile storage inspection, Cloudflare edge-log/analytics review, production domain/HTTPS and production response-header checks. Verify those before launch and preserve the requirement that financial inputs are not transmitted to analytics or advertising services.
6. **Operational readiness.** Confirm production domain/HTTPS, monitoring that does not capture financial inputs, deployment ownership and rollback procedure.

## Product and calculation boundaries to disclose

- This is an indicative 2026/27 umbrella PAYE estimator, not payroll software, a payslip guarantee, tax advice or HMRC-approved output.
- Employee NI support is standard category A; director annual calculations, deferment and other NI categories are excluded.
- PAYE does not cover all special tax codes, additional pay periods, K codes and prior-employer adjustments.
- Pension calculations depend on supplied assumptions and do not determine every scheme's pensionable pay or relief treatment.
- Apprenticeship Levy is an optional assignment allocation input, not the employer's annual statutory levy/allowance calculation.
- The estimator does not assess umbrella labour-supply-chain compliance or the joint and several PAYE liability rules effective from 6 April 2026.
- Holiday-pay estimates rely on caller-supplied worker classification and remuneration inputs and do not replace statutory leave/pay records.

## Internal validation and comparator evidence — 13 December 2026

### External calculation comparator

A current 2026/27 payroll calculator published by HRjoy exposes a worked first-period monthly example: £2,500 gross, tax code 1257L, PAYE £290.20, employee category A NI £116.16. Its page states the example uses first-period payroll, standard rates, no earlier pay, and no other deductions. These are the same baseline PAYE and NI values already represented in the project's £30,000 annual-pay regression fixture. This is a useful independent third-party cross-check, not an HMRC result or payroll certification. The comparator also documents the order of operations and period thresholds.

Sources:
- HRjoy payroll calculator: https://hrjoy.co.uk/tools/payroll-calculator/
- HMRC umbrella calculator guidance (updated 6 April 2026): https://www.gov.uk/guidance/work-out-pay-from-an-umbrella-company
- HMRC PAYE calculator guidance (updated 6 April 2026): https://www.gov.uk/guidance/work-out-an-employees-income-tax

The HMRC umbrella and PAYE interactive calculators were attempted again on 12 December 2026. Both redirected to a `session-blocked` page stating that browser cookies must be enabled. No HMRC interactive calculation result was obtained. HMRC's public guidance confirms that the umbrella calculator is intended for a single role and uses category A NI for the most accurate results for workers aged 21+ and below State Pension age; the PAYE tool requests tax code, payment date, pay period and current/prior-period figures.

### Agreed assurance scope

The product owner has explicitly decided not to commission an external payroll practitioner or holiday-pay specialist review for the MVP. No reviewer is to be contacted, no engagement is to be prepared for procurement, and no external review fee is an outstanding release task.

The agreed assurance model is internal source-based validation, independent rule-derived calculations, comparison with available published payroll examples, automated regression across pay frequencies and tax jurisdictions, combined umbrella-pay scenarios, holiday-pay statutory desk research, documented limitations and clear non-certification wording. The HRjoy first-period monthly example provides one published third-party comparator; HMRC interactive tools were session-blocked during the recorded attempt, so no live HMRC result is claimed.

The remaining comparator gap is recorded as a limitation of the evidence set, not as a requirement to commission a practitioner. No HMRC certification, payroll-software equivalence or payslip guarantee is claimed.

## Current branch-head evidence — 13 December 2026

- Branch head: `83bac988cf98f581d761b84ca92a6fd34b2aab82` (`83bac98`).
- Push CI: [49090818685](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49090818685) — running at the time of this update; no pass is claimed.
- PR CI: [49090820770](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49090820770) — running at the time of this update; no pass is claimed.
- PR #1 remains open, draft and unmerged. Production deployment remains unauthorised.

## Release controls

- Keep the pull request draft and unmerged until the outstanding conditions are addressed or explicitly accepted.
- Do not merge to `main`, publish the calculator or deploy to production without explicit product-owner approval.
- Re-run full CI against the exact release-candidate commit.
- Ensure all public wording clearly states that results are estimates and explains the material exclusions.

## Recommended next decision

Do not create routine test-only work. The next useful work is the end-to-end product journey review and closure of genuine manual accessibility, privacy/hosting and operational controls. The absence of an external practitioner review is an accepted product-owner decision, not an outstanding gate. The estimator must remain clearly labelled as indicative and must not be presented as payroll-certified or guaranteed to match a provider's payslip.


## Updated preview and accessibility evidence — 12 December 2026

- Latest tested application code: [e8027f2](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/e8027f2188380d89eeed87ae2ad3fbe9a527c960).
- Both complete CI workflows passed: push [49036322283](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49036322283) and PR [49036324245](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49036324245). Evidence: 127 unit tests across 15 files; 37 desktop/mobile Playwright tests passed and 5 expected desktop duplicates skipped; npm audit, typecheck and build passed.
- The current Pages preview deployment [3fcbf15b](https://3fcbf15b.uk-contractor-pay-checker.pages.dev) returned HTTP 200 in rendered-browser inspection and delivered the committed CSP and security headers, plus `X-Robots-Tag: noindex`.
- A limited 900×700 desktop screenshot and initial accessibility tree were inspected. The tree exposes the main landmarks, headings, labelled inputs/selects, holiday checkbox, calculate button and result region. Input accessible names include helper text; this needs manual screen-reader assessment.
- The detailed evidence and boundaries are in `docs/accessibility-privacy-verification-2026-12-12.md` and `docs/project-progress-register.md`.
- The branch PR remains open, draft and unmerged. No production deployment or external reviewer engagement has occurred.


## Latest release-candidate verification — 12 December 2026

- Latest code commit: [c14a21c](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/c14a21c65c2f539613d1d53e44f3de6178150afd).
- The secondary-text and control-boundary contrast regression test was corrected to operate the visible custom pension switch track. The test assertions and contrast thresholds were retained.
- Push CI [49037498854](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49037498854) passed dependency audit, TypeScript, unit tests, production build, Chromium installation and desktop/mobile Playwright tests.
- Cloudflare Pages preview deployment succeeded for the exact commit: https://bf03fb8f.uk-contractor-pay-checker.pages.dev.
- PR #1 remains open, draft and unmerged. No production deployment, practitioner contact, external spend or merge has been authorised.
- Release decision remains **NO-GO for public production launch**. Outstanding gates include manual accessibility, provider-side privacy/retention due diligence, production domain/HTTPS/header checks and operational ownership/incident/rollback controls. External practitioner sign-off is not an MVP gate. The internal readiness score is 70/100 following recalibration of the internal-validation workstream; historical 60/100 entries below refer to earlier assessments.


## Exact latest preview verification — 12 December 2026

The `c14a21c` preview https://bf03fb8f.uk-contractor-pay-checker.pages.dev returned HTTP 200 and served the expected calculator. Browser Rendering confirmed the configured CSP and security headers, plus `X-Robots-Tag: noindex`; no HSTS was observed on preview. The accessibility tree exposed the main landmark, headings and expected labelled form controls. Some input accessible names include helper text, requiring manual assistive-technology review. These checks do not establish request-payload privacy, persistent browser storage behaviour, Cloudflare edge-log settings or production hostname security. The launch decision remains NO-GO pending the genuine manual accessibility, privacy/hosting and operational controls. External practitioner sign-off is not required.


## Latest result assumptions visibility change — 13 December 2026

The result assumptions and limitations now sit directly below the headline take-home figure. The prior placement below the detailed deductions breakdown made the caveats too distant from the number users are most likely to rely on. The change is presentation-only; no payroll calculation formulas were changed.

- Application: [c0a6fd3](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/c0a6fd355943a5cb40a8a42d3808d4ee7241ecb5).
- Styling: [e50eeb2](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/e50eeb2a001e55627bad98d172d9b657a0ddc2ea).
- Regression test: [d812e46](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/d812e463daefb902babf151ec2862f6482d7a242).
- Push CI [49098341577](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49098341577) and PR CI [49098344916](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49098344916) both passed all steps, including desktop/mobile Playwright.
- This does not close manual visual review, screen-reader testing, independent payroll comparator evidence or operational/privacy release gates. Public production release remains NO-GO pending the documented gates. PR #1 remains open, draft and unmerged.


## Latest branch preview visual and smoke review — 13 December 2026

- Current branch head at review: [7ffcebc](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/7ffcebc5d56ed99793260fa462b23e0121a444da). Cloudflare Pages deployed that exact commit successfully as preview deployment `1eb51975-81d2-4418-8fa5-5dde428b3d41`: https://1eb51975.uk-contractor-pay-checker.pages.dev. The branch alias is https://holiday-pay-review.uk-contractor-pay-checker.pages.dev.
- Full-page visual review completed at desktop viewport 1365×1000 and mobile viewport 390×844, including the calculated-result state. Desktop retains a two-column form/result layout; mobile stacks the calculator and result in a single column.
- Mobile layout measurement reported viewport width 390px and document/body scroll width 390px: no horizontal overflow in the tested state.
- Representative synthetic smoke scenario: £500/day, five days/week, £25/week umbrella margin, monthly payroll, England, 1257L, non-cumulative PAYE, no pension/student-loan/holiday-pay options. The displayed illustrative estimate was £6,320.91/month. This is a browser smoke test, not independent payroll validation or a payslip guarantee.
- The assumptions and limitations panel is immediately below the headline result on both viewport sizes. The panel is information-dense on mobile because multiple limitations are listed; it remains visible in normal page flow. Future copy compression may improve scanability but no clipping or overflow was observed.
- Playwright smoke checks found the core contract, frequency, jurisdiction, tax-code, PAYE-basis and calculate controls by accessible role/name. After reload and calculation, no page errors or console errors were recorded. This does not replace manual VoiceOver/NVDA/TalkBack or physical-device testing.
- Documentation CI for the preceding branch head passed on push [49098573693](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49098573693) and PR [49098578635](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49098578635). PR #1 remains open, draft and unmerged.
- The production deployment remains on the separate `phase-1-calculation-foundation` branch at commit [a3772d6](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/a3772d638afd62c77a49643136b1a6a01bcd810d). No production release was performed or authorised.
- Visual review closes the previously outstanding fresh-preview screenshot checkpoint. Remaining NO-GO gates: manual assistive-technology/keyboard review, production privacy/hosting checks, independent comparator evidence and operational ownership/incident/rollback readiness. Internal scores remain 44/55 engineering implementation and 70/100 public-launch readiness.


## Production hosting and accessibility follow-up — 13 December 2026

### Current production environment

- Cloudflare Pages production branch remains `phase-1-calculation-foundation`, deployed at commit [a3772d6](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/a3772d638afd62c77a49643136b1a6a01bcd810d). The production URL is https://uk-contractor-pay-checker.pages.dev. The current `holiday-pay-review` branch is a separate preview and has not been promoted.
- Production project configuration lists only the `pages.dev` domain, no Web Analytics tag/token, no Pages Functions and no environment variables. The earlier account review found no account-level Logpush jobs. These checks do not reveal Cloudflare platform-internal logging or retention.
- Read-only browser verification of production returned HTTP 200. Observed headers included CSP, X-Content-Type-Options `nosniff`, Referrer-Policy `strict-origin-when-cross-origin`, Permissions-Policy and X-Frame-Options `DENY`. HSTS was absent on the currently deployed production build; `X-Robots-Tag` was also absent, which is appropriate for the public production site.
- Synthetic production interaction (day rate £517.25, weekly margin £23.50) generated only same-origin GET requests for the document, JavaScript and CSS. No third-party origin, request body or browser storage/cookie use was observed before or after calculation. This is a bounded browser observation, not a provider logging audit or privacy certification.

### HSTS hardening in release branch

- Added `Strict-Transport-Security: max-age=31536000` to `public/_headers` in [d5140ba](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/d5140ba2eea464a423a3d53fb757f767c096852e).
- Cloudflare Pages deployed the exact commit as preview https://49878077.uk-contractor-pay-checker.pages.dev. Browser response returned HTTP 200 with the HSTS header and existing CSP/security headers.
- This is preview evidence only. The production header remains unchanged until the release branch is approved and promoted. HSTS is scoped to the current host; no `includeSubDomains` or preload directive was added.

### Live preview Playwright-driven keyboard interaction and accessible-control checks

- On preview commit `d5140ba`, all inputs/selects/checkboxes were checked with optional disclosures expanded: no unnamed form controls were found. Labelled fields exposed their associated visible label; controls with helper text referenced an existing description element. Pension and holiday toggles exposed their visible names and descriptions.
- Playwright-driven browser keyboard interactions confirmed the skip link is first in tab order and moves focus to `#main-content`; the advanced native disclosure opens with Enter and closes with Space; the invalid-assignment calculation exposes one `role=alert` and moves focus to it; a successful calculation leaves focus on Calculate and exposes a polite status announcement with the estimate.
- No JavaScript page errors were observed during these checks. This does not substitute for actual NVDA, VoiceOver or TalkBack testing.

### Remaining release gates

Manual screen-reader/device checks remain unexecuted. Provider-side logging/retention due diligence, independent payroll comparator evidence and operational ownership/incident/rollback readiness remain open. Production remains on the older base branch; no merge or production deployment was made. Internal scores remain 44/55 engineering implementation and 70/100 public-launch readiness.


### Cloudflare provider-side logging and retention terms — 13 December 2026

- Cloudflare's Privacy Policy says it acts as processor for Customer Logs and for content transiting or, in some cases, stored on its network. For UK users it describes network metadata, often IP addresses, being processed in the US and Europe for a limited period; the policy does not state a single universal retention period for all Pages traffic. [Cloudflare Privacy Policy](https://www.cloudflare.com/privacypolicy/).
- Cloudflare's Data Act Addendum says, in a footnote, that by default it stores any end-user activity logs for seven days, while also warning that not every product stores administrative audit logs and end-user activity logs. Its Pages entry says any available administrative audit logs or end-user interaction logs may be downloaded through the dashboard. This is a general default statement, not proof that every Pages request log exists or that this project's request metadata is retained for exactly seven days. [Cloudflare Data Act Addendum](https://www.cloudflare.com/legal/data-act-addendum/).
- Cloudflare's Customer Metadata Boundary documentation says that, without a boundary, Customer Logs may be stored in Cloudflare core data centres globally; the boundary can constrain customer traffic metadata to the EU or US when configured. This project has no configured boundary evidenced in the inspected settings. [Customer Metadata Boundary](https://developers.cloudflare.com/data-localization/metadata-boundary/).
- The DPA's twelve-month access-log statement concerns logs of access to Cloudflare's processing infrastructure. It should not be conflated with end-user HTTP activity-log retention for this Pages site. [Cloudflare DPA](https://www.cloudflare.com/cloudflare-customer-dpa/).
- Conclusion: no project-level analytics or Logpush export is configured and the calculator inputs were not observed leaving the browser, but Cloudflare still processes network metadata to deliver the site. Before public launch, retain the applicable DPA and service terms for the account, record the account plan/contractual terms, and avoid claiming that no visitor metadata is processed or stored.


## Operational runbook drafted — 13 December 2026

- Added [operational release and rollback runbook](operational-release-runbook.md) at commit [546cb11](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/546cb11be18a009dd68f6b671a97f0b01914930f).
- It records pre-release checks, production promotion steps, Cloudflare Pages rollback procedure, incident evidence handling and the outstanding ownership/monitoring decisions.
- Cloudflare's documented rollback target must be a successful production deployment; preview deployments cannot be used as rollback targets. Deployment retention is 30 days except the 100 most recent and current production deployment. [Cloudflare Pages rollback guidance](https://developers.cloudflare.com/pages/configuration/rollbacks/) and [deployment retention notice](https://developers.cloudflare.com/changelog/product/pages/).
- The runbook is a draft procedure, not evidence that an operational owner, incident contact, uptime monitoring or alert routing has been established. NO-GO remains.




## Fresh Cloudflare account and deployment configuration check — 13 December 2026

A read-only Cloudflare API inspection was completed after the latest CI run:

- The Pages project remains connected to GitHub and its production branch is still `phase-1-calculation-foundation`. Production deployments remain enabled; preview deployments are enabled for all branches.
- The project has only the `uk-contractor-pay-checker.pages.dev` hostname configured. No custom production domain is currently attached.
- The Pages project API returned `web_analytics_tag: null` and `web_analytics_token: null`; preview and production environment-variable collections were null.
- The account-level Logpush jobs endpoint returned an empty list.
- The account-level Web Analytics site list returned an empty list.
- The latest branch preview deployment at this check was `0b711f1f`, created from documentation commit `c4b3b13`; its build and deploy stages succeeded. The canonical production deployment remains `09249cdc` from base-branch commit `a3772d6`.

This strengthens the evidence that the project has no configured Pages Web Analytics integration, account-level Logpush export or project environment variables at the time of inspection. It does **not** establish that Cloudflare does not process request metadata for network delivery, nor does it reveal all provider-internal retention behaviour or the account's full contractual terms. The contractual/privacy review therefore remains open. The absence of a custom domain also means custom-domain HTTPS, DNS and production header checks cannot yet be signed off.

## Preview indexing protection — 13 December 2026

- Added a host-specific Cloudflare Pages headers rule at commit [213cff5](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/213cff5106247bc7df4c8f160d1c3fc8fe756390): preview deployment aliases matching https://:version.uk-contractor-pay-checker.pages.dev/* receive X-Robots-Tag: noindex.
- Cloudflare deployed the exact commit successfully as preview [ad6e4e13](https://ad6e4e13.uk-contractor-pay-checker.pages.dev) (deployment ID ad6e4e13-a77a-4f04-b67f-86305604c36f).
- Live browser response on the preview returned HTTP 200, X-Robots-Tag: noindex, HSTS max-age=31536000 and the existing CSP.
- The canonical production hostname returned HTTP 200 with no X-Robots-Tag: noindex. This confirms the host-specific rule does not block indexing on the current production hostname.
- Cloudflare documents this Pages headers placeholder pattern for excluding preview/version URLs from search results. [Cloudflare Pages headers](https://developers.cloudflare.com/pages/configuration/headers/).
- Push CI [49100595702](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100595702) and PR CI [49100600063](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49100600063) were running when this note was written; no pass is claimed yet.
- Production remains on phase-1-calculation-foundation; no merge or production deployment occurred.


## Release-candidate execution update — 13 December 2026

- The release-candidate execution plan is recorded in [docs/release-candidate-execution-plan.md](release-candidate-execution-plan.md). It keeps development and acceptance testing in the branch preview and defers domain, DNS, production hosting decisions and cutover until after RC acceptance.
- A guided [product-owner acceptance test script](product-owner-acceptance-test-script.md) has been added. It covers first-visit calculation, optional deductions, validation/recovery, holiday-pay treatment, result interpretation, mobile use and keyboard-only desktop use. It is prepared but **not yet executed**.
- Documentation CI run [49101108217](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49101108217) completed successfully, including audit, typecheck, unit tests, build and desktop/mobile Playwright.
- Release-plan commit [5209de1](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/5209de183c2accd07996884fc7a8916930c7dc3b) passed push CI [49101700684](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49101700684), including dependency installation, npm audit, TypeScript, unit tests, production build and desktop/mobile Playwright. The subsequent acceptance-script documentation commit is newer and its CI must be checked separately before claiming the branch's latest head is green.
- Holiday accrual rounding was checked against current GOV.UK guidance: 12.07% of 68 hours is 8.2076 hours and is rounded to the nearest whole hour (8); fractions below 30 minutes round down and 30 minutes or more round up. The existing arithmetic and fixture are consistent with this official worked example. [GOV.UK holiday entitlement reforms](https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024).
- The 52-week holiday-pay hourly-rate conversion remains an explicitly disclosed modelling boundary for workers with no normal hours. The current desk review cites regulation 16(1A) and records why total qualifying remuneration divided by total hours worked is the intended implementation; this is internal desk research, not practitioner sign-off. See [holiday-pay review](holiday-pay-practitioner-review.md).
- Current release state remains **development / pre-RC**. No manual VoiceOver/NVDA/TalkBack acceptance, physical-device testing or product-owner acceptance has been completed. Do not mark these as passed based on automation.
- PR #1 remains draft/open/unmerged. Production branch and live production deployment remain untouched.


## Latest development-branch CI — commit 2269bce — 13 December 2026

- Push CI [49101938912](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49101938912): **passed**.
- Pull-request CI [49101942155](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49101942155): **passed**.
- Both runs completed dependency installation, `npm audit --audit-level=high`, TypeScript typecheck, unit tests, production build, Chromium installation and Playwright desktop/mobile browser tests.
- Playwright log: 45 passed, 5 skipped across the two configured projects. The five skips are the mobile-only viewport/form/keyboard checks being intentionally skipped in the desktop project; those same checks ran and passed in the mobile Chromium project. This is not five untested unique scenarios.
- Coverage includes accessible names/descriptions, keyboard traversal, visible focus, automated WCAG 2.2 A/AA scans, 320px reflow, 200% text enlargement, validation recovery, PAYE/holiday flows and browser storage/network checks.
- This is automated Chromium evidence. It does not replace manual iPhone/Safari VoiceOver, Windows/browser NVDA, or product-owner testing on real devices.
- Latest branch head at this check: `2269bce662c1e7395921023829df9c2915ae590b`. Its preview deployment is `https://4bf40781.uk-contractor-pay-checker.pages.dev` (Cloudflare deployment `4bf40781`, preview environment). The branch alias `https://holiday-pay-review.uk-contractor-pay-checker.pages.dev` is attached to this latest successful deployment.
- PR #1 remains draft/open/unmerged. Production branch and production deployment remain unchanged.


## Latest verified development build — 13 December 2026

- Exact branch head: [c3dda49](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/c3dda4993aea2785ad5c6cbb04c9a784d01b4921).
- Push CI [49102205552](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49102205552) and PR CI [49102210915](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49102210915) both **passed**. Both completed dependency installation, npm audit, typecheck, unit tests, production build, Chromium installation and desktop/mobile Playwright tests.
- Added a holiday-pay regression fixture matching GOV.UK's rolled-up holiday pay worked example: £364.70 / 100 rounded to £3.65; × 12.07% = £44.0555, rounded to £44.06. This closes a test-coverage gap; it is not evidence of a previously confirmed calculation defect.
- Latest preview deployment for this exact commit: [98099a72](https://98099a72.uk-contractor-pay-checker.pages.dev). Development branch alias: https://holiday-pay-review.uk-contractor-pay-checker.pages.dev.
- PR #1 remains open, draft and unmerged. Production branch and live deployment remain untouched. Current status remains development / pre-RC.
- Human acceptance script has not yet been executed. Manual VoiceOver/NVDA/TalkBack and physical-device testing remain outstanding; automated Chromium checks do not substitute for these.
