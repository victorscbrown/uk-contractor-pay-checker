# Release readiness — 12 December 2026

## Current decision

**Internal engineering checks: passed for commit `d2c1816`. Public payroll release: not yet approved.**

The current branch is `holiday-pay-review`; pull request #1 remains open and draft, targeting `phase-1-calculation-foundation`. It is unmerged. The production default branch has not been changed by this work. The latest commit has passed CI, but a preview deployment for this exact commit has not been independently confirmed in this review.

## Latest verified CI

Both GitHub Actions runs completed successfully against commit `d2c181620b771f2b42fc294bc356e0863024daf5`:

- Push run: [49018893975](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49018893975).
- Pull-request run: [49018898045](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49018898045).

Each run completed:
- Dependency installation and `npm audit --audit-level=high`: zero vulnerabilities.
- TypeScript typecheck: passed.
- Unit tests: 118 passed across 15 files.
- Production build: passed.
- Playwright: 33 passed; 5 intentionally skipped desktop-project duplicates exercised by the mobile project.
- Automated axe WCAG 2.2 A/AA checks: passed in desktop and mobile initial/result states.

The tests cover the standard umbrella calculation, all four regular pay frequencies, cumulative PAYE, pension treatment, student loans, Scottish PAYE, rolled-up holiday pay integration, mobile layout/reflow, keyboard navigation and automated accessibility checks. The five skips are not failures.

These results establish a green automated engineering build. They do not constitute HMRC approval, payroll certification, a complete visual review, assistive-technology testing or physical-device testing.

## Material outstanding release conditions

1. **Independent comparator evidence.** Capture controlled 2026/27 results from HMRC's umbrella calculator and PAYE calculator, or an equivalent recognised payroll engine. The HMRC interactive journeys were cookie/session blocked during the current review; no live HMRC result is claimed. Existing third-party published examples and HMRC manual-table references are useful corroboration but are not a complete substitute.
2. **Payroll specialist review.** Obtain a UK umbrella payroll practitioner's review of assignment reconciliation, PAYE, employee NI, pension, student loans and holiday-pay treatment. The review brief is prepared in `docs/payroll-practitioner-review.md`; the separate holiday-pay brief is `docs/holiday-pay-practitioner-review.md`. No practitioner has been engaged and no fee has been authorised.
3. **Holiday-pay boundary.** The tool is not a full leave-year ledger. Worker classification, normal-remuneration inputs, protected absence, carry-over, contractual enhancements and termination cases require employer-specific/legal determination and specialist review.
4. **Manual UX/accessibility.** Complete a targeted desktop/mobile visual inspection, keyboard-only pass and screen-reader check on real devices. Current Chromium automation and axe checks do not replace this.
5. **Privacy and hosting verification.** Confirm final deployment headers, logs, analytics and third-party requests. Preserve the product requirement that users' financial inputs are not transmitted to analytics or advertising services. A final preview deployment for the release candidate must be verified before launch.
6. **Operational readiness.** Confirm production domain/HTTPS, monitoring that does not capture financial inputs, deployment ownership and rollback procedure.

## Product and calculation boundaries to disclose

- This is an indicative 2026/27 umbrella PAYE estimator, not payroll software, a payslip guarantee, tax advice or HMRC-approved output.
- Employee NI support is standard category A; director annual calculations, deferment and other NI categories are excluded.
- PAYE does not cover all special tax codes, additional pay periods, K codes and prior-employer adjustments.
- Pension calculations depend on supplied assumptions and do not determine every scheme's pensionable pay or relief treatment.
- Apprenticeship Levy is an optional assignment allocation input, not the employer's annual statutory levy/allowance calculation.
- The estimator does not assess umbrella labour-supply-chain compliance or the joint and several PAYE liability rules effective from 6 April 2026.
- Holiday-pay estimates rely on caller-supplied worker classification and remuneration inputs and do not replace statutory leave/pay records.

## Release controls

- Keep the pull request draft and unmerged until the outstanding conditions are addressed or explicitly accepted.
- Do not merge to `main`, publish the calculator or deploy to production without explicit product-owner approval.
- Re-run full CI against the exact release-candidate commit.
- Ensure all public wording clearly states that results are estimates and explains the material exclusions.

## Recommended next decision

Do not add more regression tests unless the independent comparator or practitioner review identifies a material discrepancy. The next useful work is to obtain the missing independent payroll evidence and complete the focused manual UX/privacy/hosting checks. If those cannot be obtained immediately, the product may be considered for a clearly labelled limited pilot only after the product owner explicitly accepts the residual payroll-validation risk; it should not be presented as payroll-certified or fully compliant.
