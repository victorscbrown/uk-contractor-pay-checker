# Release readiness

## Current state

The development branch `holiday-pay-review` is a tested preview build. It is not approved for public launch. The preview is deployed to Cloudflare Pages; production has not been changed. The pull request remains draft and unmerged.

## Latest verified CI

Latest full verification run for commit `514cfde219ed1804e71cc3f5a7e8ac2bcd70c0d9` (documentation-only changes after the fully tested code commit):

- Dependency installation: passed.
- `npm audit --audit-level=high`: passed; zero reported vulnerabilities.
- TypeScript typecheck: passed.
- Unit tests: 102 passed across 15 files.
- Production build: passed.
- Playwright desktop/mobile suite: 33 passed, 5 skipped across the configured Chromium desktop and mobile projects. The five skips are desktop-project exclusions for tests exercised in the mobile project; they are not five failed tests.
- The suite includes the PAYE unsupported-tax-code-suffix regression, mobile layout and touch-target checks, 320px reflow, keyboard navigation, automated axe checks in initial and result states, holiday-pay flows, cumulative PAYE and input validation.

The browser suite is useful automated coverage, not a complete visual, assistive-technology, cross-browser or real-device audit. The mobile project is Chromium emulation, not physical iPhone/Android device testing.

## Launch blockers

1. **Independent payroll validation:** run controlled 2026/27 cases against HMRC's dedicated umbrella-pay calculator and an independent payroll system or payroll specialist. Record all inputs and each employer/employee deduction, not just the net result. The HMRC interactive service was inaccessible in the current browser session because it required cookies; no live comparison has been claimed.
2. **Specialist review:** obtain a UK umbrella payroll specialist's review of assignment reconciliation, PAYE, employee NI, pension, student loans and holiday-pay treatment.
3. **Holiday-pay scope:** verify worker classification, reference-period inputs and payslip treatment with a specialist. The current tool does not provide a complete persistent leave-year ledger or all statutory absence, carry-over and contractual-enhancement cases.
4. **Manual UX/accessibility review:** inspect desktop and mobile layouts on physical devices, keyboard-only operation, screen-reader labels and error recovery. Automated Playwright and axe checks are necessary but insufficient.
5. **Privacy and deployment review:** verify the final hosting configuration, headers, logs, analytics settings and third-party requests. The application currently has no backend or analytics integration; preserve the requirement that financial inputs are not transmitted to analytics or advertising services.
6. **Operational review:** choose the static host after a deployment proof of concept, configure domain/HTTPS, error monitoring without financial-input capture, and a rollback procedure.

## Release controls

- Keep development on the review branch until launch blockers are resolved.
- Do not merge to `main`, connect production analytics, or deploy publicly without explicit product-owner approval.
- Keep all public copy clear that results are estimates, not payroll guarantees or financial/tax advice.
- Re-run the full CI suite on the exact release candidate before any approved deployment.

## Next validation activity

The next useful external test is a controlled comparison using identical 2026/27 umbrella assignment inputs in the HMRC umbrella-pay calculator and this application. Capture the assignment rate, period, umbrella margin, employer costs, gross employment pay, tax code, tax jurisdiction, pension/loan settings and each returned deduction. An anonymised payslip and assignment-cost breakdown can provide a second, real-world reconciliation point, but one historical payslip is not enough to establish tax-engine accuracy.
