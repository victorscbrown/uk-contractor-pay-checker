# Release-candidate execution plan

Date: 13 December 2026
Branch: `holiday-pay-review`
Pull request: #1
Current branch head before this document: `08ad9c50ba3c6b613be69f55a19a5b8f68415853`

## Release objective

Complete and validate the application in the development branch and preview environment. The deliverable is a frozen, evidenced Release Candidate (RC) that the product owner can test and accept. Do not merge, promote to the production branch, change the live production deployment, or configure a public custom domain as part of RC preparation.

Domain selection, DNS, public hosting decisions and production cutover are explicitly deferred until after RC acceptance.

## Current verified position

- Pull request #1 is open, draft, unmerged and targets `phase-1-calculation-foundation`.
- The current development preview is separate from the production deployment.
- Latest recorded CI workflow `49101108217` completed successfully on 13 December 2026. Its job completed dependency installation, pinned axe-core installation, `npm audit --audit-level=high`, TypeScript typecheck, unit tests, production build, Chromium installation and desktop/mobile Playwright browser tests.
- This is automated CI evidence only. It is not manual user acceptance, manual screen-reader testing, or independent payroll certification.
- Existing desktop/mobile browser-driven checks and screenshot review are recorded in the release-readiness and progress-register documents.
- The product is an indicative 2026/27 UK umbrella PAYE estimator, not payroll software, a payslip guarantee, tax advice or HMRC-approved output.
- External payroll practitioner review is not an MVP requirement, as explicitly decided by the product owner.

## RC workstream and exit criteria

### 1. Functional and calculation completion

- Review the complete first-visit journey from contract inputs through calculation and result interpretation.
- Exercise each supported pay frequency, UK tax jurisdiction, supported tax-code family and PAYE basis.
- Exercise umbrella assignment-cost reconciliation, employer NI/levy/employer pension allocations, employee NI, pension methods, student-loan plans and holiday-pay treatments.
- Exercise invalid, missing, boundary and contradictory inputs; confirm validation is actionable and no stale result is presented as current.
- Reconcile key scenarios against independently derived calculations and available published payroll examples. Record exact inputs, expected outputs, observed outputs and tolerances.
- Confirm unsupported tax codes, NI categories, exceptional pay periods and holiday-pay cases are blocked or clearly disclosed rather than silently approximated.
- Fix all reproducible calculation defects before RC freeze.

### 2. UX and responsive behaviour

- Conduct a complete desktop and mobile journey review, not only a first-viewport review.
- Check initial form, expanded advanced options, validation errors, calculated result, assumptions, breakdown and reset/recalculation behaviour.
- Check small-screen readability, scrolling, focus visibility, control sizing, text wrapping and absence of horizontal overflow.
- Resolve confusing labels, duplicated explanations, hidden assumptions and misleading result hierarchy.

### 3. Accessibility and manual acceptance

- Keyboard-only pass through the complete journey, including disclosures, all controls, validation recovery and result announcement.
- Manual VoiceOver test on iPhone/Safari.
- Manual NVDA test on Windows/browser.
- Confirm labels, instructions, error associations, focus order, focus visibility, status announcements and zoom/reflow.
- Record browser, OS/device, assistive technology/version, test date, outcome and defects. Do not mark a manual test complete based on Playwright or axe alone.
- Complete physical-device checks where available; record any device limitations honestly.

### 4. Privacy and security in the application

- Re-run synthetic-data browser network inspection on the exact RC preview. Confirm calculation inputs are not sent in request bodies, query strings, analytics or third-party requests.
- Inspect cookies, local/session storage, IndexedDB, Cache Storage and service workers before and after calculation/reload.
- Verify the preview's CSP and security headers, and that preview hostnames remain noindex.
- Review dependencies and audit output; resolve high/critical findings or document a justified exception before RC.
- Keep provider-side Cloudflare logging/contractual terms as a separately labelled launch due-diligence item; do not claim the application can control or eliminate provider network metadata.

### 5. Regression and RC freeze

- Run the full CI suite against the exact candidate commit: dependency install, audit, typecheck, unit tests, production build, axe/browser tests and desktop/mobile Playwright.
- Deploy that exact commit to a dedicated preview and verify its identity, HTTP response, headers and core calculation smoke scenarios.
- Tag or clearly identify the candidate commit and record preview URL, CI run IDs, known limitations and test evidence.
- No feature changes after freeze. Any defect fix creates a new candidate and requires the full relevant regression suite plus full CI.

### 6. Product-owner acceptance

- Provide a concise test script and representative scenarios for the product owner to run in the preview.
- Record each finding as defect, usability improvement, accepted limitation or post-launch enhancement.
- Fix release-blocking defects and retest.
- Obtain explicit product-owner acceptance of the RC before any production-branch promotion.

## Release classification

**RC blockers:** calculation defects; misleading or materially incomplete outputs; broken core journey; data leakage of calculator inputs; critical/high security issues without an approved mitigation; serious accessibility barriers; failed required CI; material responsive defects.

**Acceptance items:** documented limitations inherent to the estimator, minor cosmetic issues that do not impair use, and provider/production configuration decisions that are deliberately deferred until after RC acceptance.

**Post-RC / production-only work:** domain selection, DNS, custom-domain association, production hostname checks, final production configuration, operational ownership/monitoring confirmation and controlled cutover/rollback rehearsal.

## Governance

- Development work and RC testing stay on `holiday-pay-review` and its preview deployments.
- Production remains on `phase-1-calculation-foundation` and is not to be changed during RC work.
- PR #1 remains draft/unmerged until the candidate has passed the agreed checks and the product owner explicitly approves promotion.
- No merge, production deployment, public launch or external spend without explicit approval.
- Do not report a percentage complete unless it is accompanied by a workstream breakdown and objective evidence.
