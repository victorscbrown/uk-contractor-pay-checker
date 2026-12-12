# Release readiness — 12 December 2026

## Current decision

**Latest branch validation: passed for commit `d7044a6`. Public payroll release: not yet approved.**

The current branch is `holiday-pay-review`; pull request #1 remains open and draft, targeting `phase-1-calculation-foundation`. It is unmerged. The production default branch has not been changed. Cloudflare confirmed a successful preview deployment for latest commit `d7044a6` at https://c233988b.uk-contractor-pay-checker.pages.dev. The application code itself is unchanged from the validated code commit `d2c1816`; the later commits consolidate release and validation documentation.

## Latest verified CI

Both GitHub Actions runs completed successfully against latest branch commit `d7044a6d6526e9f6d258d9f8649e1e5e5c62e5df`:

- Push run: [49023039525](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49023039525).
- Pull-request run: [49023045283](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49023045283).

Each run completed:
- Dependency installation and `npm audit --audit-level=high`: zero vulnerabilities.
- TypeScript typecheck: passed.
- Unit tests: 118 passed across 15 files.
- Production build: passed.
- Playwright: 33 passed; 5 intentionally skipped desktop-project duplicates exercised by the mobile project.
- Automated axe WCAG 2.2 A/AA checks: passed in desktop and mobile initial/result states.

The tests cover the standard umbrella calculation, all four regular pay frequencies, cumulative PAYE, pension treatment, student loans, Scottish PAYE, rolled-up holiday pay integration, mobile layout/reflow, keyboard navigation and automated accessibility checks. Cloudflare confirmed the latest commit preview deployment succeeded. Security headers were independently observed on the immediately preceding code preview `b11010b`; production-host headers still require verification. The five skips are not failures.

These results establish a green automated engineering build. They do not constitute HMRC approval, payroll certification, a complete visual review, assistive-technology testing or physical-device testing.

## Material outstanding release conditions

1. **Independent comparator evidence.** Capture controlled 2026/27 results from HMRC's umbrella calculator and PAYE calculator, or an equivalent recognised payroll engine. The HMRC interactive journeys were cookie/session blocked during the current review; no live HMRC result is claimed. Existing third-party published examples and HMRC manual-table references are useful corroboration but are not a complete substitute.
2. **Payroll specialist review.** Obtain a UK umbrella payroll practitioner's review of assignment reconciliation, PAYE, employee NI, pension, student loans and holiday-pay treatment. The review brief is prepared in `docs/payroll-practitioner-review.md`; the separate holiday-pay brief is `docs/holiday-pay-practitioner-review.md`. No practitioner has been engaged and no fee has been authorised.
3. **Holiday-pay boundary.** The tool is not a full leave-year ledger. Worker classification, normal-remuneration inputs, protected absence, carry-over, contractual enhancements and termination cases require employer-specific/legal determination and specialist review.
4. **Manual UX/accessibility.** Complete a targeted desktop/mobile visual inspection, keyboard-only pass and screen-reader check on real devices. Current Chromium automation and axe checks do not replace this.
5. **Privacy and hosting verification.** The app/package inspection found no analytics SDK, advertising SDK, backend client or application API integration; the form calculations run through local modules in the browser. A successful preview deployment is confirmed. The configured CSP and security headers were observed on the deployed code preview `b11010b`; a production-host check, full browser network-request inspection, hosting-log verification and production domain/HTTPS behaviour remain outstanding. Verify those before launch and preserve the requirement that financial inputs are not transmitted to analytics or advertising services.
6. **Operational readiness.** Confirm production domain/HTTPS, monitoring that does not capture financial inputs, deployment ownership and rollback procedure.

## Product and calculation boundaries to disclose

- This is an indicative 2026/27 umbrella PAYE estimator, not payroll software, a payslip guarantee, tax advice or HMRC-approved output.
- Employee NI support is standard category A; director annual calculations, deferment and other NI categories are excluded.
- PAYE does not cover all special tax codes, additional pay periods, K codes and prior-employer adjustments.
- Pension calculations depend on supplied assumptions and do not determine every scheme's pensionable pay or relief treatment.
- Apprenticeship Levy is an optional assignment allocation input, not the employer's annual statutory levy/allowance calculation.
- The estimator does not assess umbrella labour-supply-chain compliance or the joint and several PAYE liability rules effective from 6 April 2026.
- Holiday-pay estimates rely on caller-supplied worker classification and remuneration inputs and do not replace statutory leave/pay records.

## Independent comparison and reviewer procurement update — 12 December 2026

### External calculation comparator

A current 2026/27 payroll calculator published by HRjoy exposes a worked first-period monthly example: £2,500 gross, tax code 1257L, PAYE £290.20, employee category A NI £116.16. Its page states the example uses first-period payroll, standard rates, no earlier pay, and no other deductions. These are the same baseline PAYE and NI values already represented in the project's £30,000 annual-pay regression fixture. This is a useful independent third-party cross-check, not an HMRC result or payroll certification. The comparator also documents the order of operations and period thresholds.

Sources:
- HRjoy payroll calculator: https://hrjoy.co.uk/tools/payroll-calculator/
- HMRC umbrella calculator guidance (updated 6 April 2026): https://www.gov.uk/guidance/work-out-pay-from-an-umbrella-company
- HMRC PAYE calculator guidance (updated 6 April 2026): https://www.gov.uk/guidance/work-out-an-employees-income-tax

The HMRC umbrella and PAYE interactive calculators were attempted again on 12 December 2026. Both redirected to a `session-blocked` page stating that browser cookies must be enabled. No HMRC interactive calculation result was obtained. HMRC's public guidance confirms that the umbrella calculator is intended for a single role and uses category A NI for the most accurate results for workers aged 21+ and below State Pension age; the PAYE tool requests tax code, payment date, pay period and current/prior-period figures.

### Independent reviewer options

**Preferred first enquiry: CIPP Consultancy.** The Chartered Institute of Payroll Professionals (CIPP) advertises payroll compliance audits and a dedicated Holiday Pay Calculation Review. It says its consultant skills matrix can be used to match a consultant to the required skills. Public pricing is not published. Ask CIPP to nominate a reviewer with demonstrable umbrella PAYE gross-to-net experience as well as holiday-pay expertise, and confirm there is no conflict with umbrella providers or payroll software vendors. General contact details published by CIPP are enquiries@cipp.org.uk and +44 (0)121 712 1000; ask for the Consultancy team or use its consultancy enquiry page: https://www.cipp.org.uk/best-practice/consultancy.html.

**Alternative: Phase 3 payroll audit team.** Phase 3 advertises independent payroll audits, CIPP-accredited payroll specialists, review of tax/NI/pension treatment and accuracy. It may be a suitable alternative if it can confirm experience reviewing umbrella assignment-to-gross-pay models and software calculation engines. Its published information does not establish that specific umbrella-calculator expertise, so verify before appointment.

**Fee planning only — not a quote:** Payroll World's current published consultancy rate card lists £75 per hour (excluding VAT). A tightly scoped 4–6 hour desktop review would therefore provide a rough market budgeting reference of £300–£450 plus VAT. This is not a quote from CIPP or any proposed reviewer; obtain a fixed fee or capped-hours proposal before authorising work. CIPP does not publish a fee on the service page.

Suggested engagement: desk review of the existing reference fixtures and calculation specification, independent recalculation of 8–10 representative cases, review of Scottish PAYE, PAYE cumulative rounding, NI, pension methods, student loans, umbrella funding reconciliation and holiday-pay boundary assumptions; written discrepancy log and pass/conditional/fail recommendation. No payslip or personal data should be needed. Supply synthetic test cases and source references only.

No reviewer has been contacted, engaged or paid. No external fee has been authorised. A draft enquiry is prepared in `docs/practitioner-review-enquiry.md` for review; it is not sent.

## Release controls

- Keep the pull request draft and unmerged until the outstanding conditions are addressed or explicitly accepted.
- Do not merge to `main`, publish the calculator or deploy to production without explicit product-owner approval.
- Re-run full CI against the exact release-candidate commit.
- Ensure all public wording clearly states that results are estimates and explains the material exclusions.

## Recommended next decision

Do not add more regression tests unless the independent comparator or practitioner review identifies a material discrepancy. The next useful work is to obtain the missing independent payroll evidence and complete the focused manual UX/privacy/hosting checks. If those cannot be obtained immediately, the product may be considered for a clearly labelled limited pilot only after the product owner explicitly accepts the residual payroll-validation risk; it should not be presented as payroll-certified or fully compliant.
