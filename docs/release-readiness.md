# Release readiness

## Current state

The phase-one branch is a working, tested development build. It is not approved for public launch and has not been deployed.

## Verified in CI

Latest full verification run for commit `b13dc391e865a3b00330c71df25e2bc4e29343dc`:

- Dependency installation: passed.
- `npm audit --audit-level=high`: passed; zero reported vulnerabilities.
- TypeScript typecheck: passed.
- Unit tests: 82 passed across 13 files.
- Production build: passed.
- Playwright desktop/mobile suite: 9 passed, 1 intentional skip.
- The skipped test is the desktop-only layout assertion in the mobile project.

The browser suite covers initial calculation, stale-result clearing after input changes, holiday accrual, mobile layout, cumulative PAYE input and invalid assignment-margin handling. It is not a full visual, assistive-technology or cross-browser audit.

## Launch blockers

1. **Independent payroll validation:** run controlled 2026/27 cases against HMRC's dedicated umbrella-pay calculator and an independent payroll system or payroll specialist. Record all inputs and each employer/employee deduction, not just the net result. The HMRC interactive service was inaccessible in the current browser session because it required cookies; no live comparison has been claimed.
2. **Specialist review:** obtain a UK umbrella payroll specialist's review of assignment reconciliation, PAYE, employee NI, pension, student loans and holiday-pay treatment.
3. **Holiday-pay scope:** verify worker classification, reference-period inputs and payslip treatment with a specialist. The current tool does not provide a complete persistent leave-year ledger or all statutory absence, carry-over and contractual-enhancement cases.
4. **Manual UX/accessibility review:** inspect desktop and mobile layouts, keyboard-only operation, screen-reader labels and error recovery. Automated Playwright checks are necessary but insufficient.
5. **Privacy and deployment review:** verify the final hosting configuration, headers, logs, analytics settings and third-party requests. The application currently has no backend or analytics integration; preserve the requirement that financial inputs are not transmitted to analytics or advertising services.
6. **Operational review:** choose the static host after a deployment proof of concept, configure domain/HTTPS, error monitoring without financial-input capture, and a rollback procedure.

## Release controls

- Keep development on `phase-1-calculation-foundation` until launch blockers are resolved.
- Do not merge to `main`, connect production analytics, or deploy publicly without explicit product-owner approval.
- Keep all public copy clear that results are estimates, not payroll guarantees or financial/tax advice.
- Re-run the full CI suite on the exact release candidate before any approved deployment.

## Next validation activity

The next useful external test is a controlled comparison using identical 2026/27 umbrella assignment inputs in the HMRC umbrella-pay calculator and this application. Capture the assignment rate, period, umbrella margin, employer costs, gross employment pay, tax code, tax jurisdiction, pension/loan settings and each returned deduction. An anonymised payslip and assignment-cost breakdown can provide a second, real-world reconciliation point, but one historical payslip is not enough to establish tax-engine accuracy.
