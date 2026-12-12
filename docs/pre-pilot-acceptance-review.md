# Pre-pilot acceptance review — 12 December 2026

## Decision summary

**Recommendation: permit only a non-reliance usability pilot using synthetic inputs. Do not invite contractors to use the estimate to accept, reject or negotiate live contracts yet.**

The current branch is technically validated, but payroll accuracy, holiday-pay legal boundaries, production privacy/hosting and manual accessibility have not all been independently verified. A pilot that exposes real contractors to unverified take-home figures could create financial reliance. The existing disclaimer does not remove that product risk.

This review is an internal readiness assessment, not payroll, legal, security or accessibility certification.

## Current revision and evidence

- Repository: `victorscbrown/uk-contractor-pay-checker`
- Branch: `holiday-pay-review`
- Latest reviewed commit: `aa9db150c9059c67f0986ed85b43799f5b8113df` (`aa9db15`)
- Pull request: [#1](https://github.com/victorscbrown/uk-contractor-pay-checker/pull/1) — open, draft and unmerged.
- Preview: https://dae89f42.uk-contractor-pay-checker.pages.dev
- Push CI: [49029572082](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49029572082) — completed successfully.
- Pull-request CI: [49029575340](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49029575340) — completed successfully.
- The configured CI completed dependency installation, npm audit, TypeScript, unit tests, production build, Chromium installation and desktop/mobile Playwright tests. Automated axe checks run within the browser suite.
- Cloudflare Pages reported a successful preview deployment for `aa9db15`.
- The page now prominently says that it estimates worker pay only and does not check umbrella/agency compliance, determine supply-chain PAYE responsibility or verify tax remittances.

The automated checks do not prove payroll correctness, manual accessibility, production security or privacy behaviour.

## Pilot definitions

### A. Non-reliance usability pilot — conditionally acceptable

A small, time-limited evaluation of the interface and comprehension only, using synthetic or deliberately fictional scenarios. Participants must be told not to enter real financial or personal information and not to rely on any result for a contract or payroll decision.

Permitted objectives:
- identify confusing labels, missing explanations and form friction;
- test whether users understand assignment income versus gross employment pay and net take-home;
- test whether users notice the assumptions and exclusions;
- collect qualitative feedback without collecting real pay, tax, bank, employer or identity data.

This is not a test of whether the calculator gives a correct real-world payslip estimate.

### B. Live contractor/pay-decision pilot — not acceptable yet

Do not invite users to use real contract details or make decisions based on the output until all mandatory gates below have passed and the product owner has explicitly approved the pilot scope and residual risks.

## Mandatory gates for a live-pay pilot

| Gate | Evidence required | Current status | Blocking? |
|---|---|---|---|
| Payroll engine independent validation | Independent UK umbrella payroll specialist reviews representative synthetic cases across assignment reconciliation, PAYE (including Scottish and cumulative), NI, pension, loans and deductions; discrepancy log and written conclusion | Not commissioned; no sign-off | Yes |
| Independent comparator coverage | Controlled results from HMRC Basic PAYE Tools / HMRC calculators or a recognised payroll engine for representative frequencies, jurisdictions and cumulative cases; reconcile every variance | HMRC interactive tools session-blocked; one published third-party baseline cross-check only | Yes |
| Holiday-pay specialist review | Written review of eligibility, reference weeks, normal remuneration, holiday-only weeks, protected absence, accrual, rolled-up pay and limits | Desk research and tests exist; no specialist sign-off | Yes if holiday-pay feature is enabled; otherwise disable it for pilot |
| Privacy and data-flow verification | Inspect actual browser network requests, third-party requests, storage, console and hosting logs on the exact release candidate; verify no financial inputs leave the browser | Source review supports local processing; full hosted network/log verification outstanding | Yes |
| Hosting/security verification | Verify production domain, HTTPS, response headers, CSP behaviour, deployment controls and rollback; do not infer production from preview | Preview deployment confirmed; production hostname not verified | Yes before production exposure |
| Manual accessibility | Keyboard-only full flow, 200% zoom/reflow, measured contrast, screen-reader checks and touch-target review on real devices | Automated axe and browser tests pass; manual checks outstanding | Yes before broad or public pilot |
| User-facing scope and reliance controls | Clear estimate-not-payslip statement, supported population, exclusions, assumptions and prominent warning; no misleading guarantee or compliance claim | Estimate disclaimer and supply-chain warning present; review complete wording in final release candidate | Yes |
| Operational controls | Named owner, incident route, feedback handling, monitoring that excludes financial inputs, rollback and change-control plan | Not evidenced as complete | Yes |

## Conditions for a non-reliance usability pilot

Before inviting participants, the product owner should confirm all of the following:

1. Use the preview only; do not merge or deploy to production.
2. Use synthetic scenarios only. Do not request or retain payslips, tax codes, employer details, real day rates, bank details or other personal financial information.
3. State clearly at the start and beside the result: “This is a usability test using fictional data. Do not use the estimate for a real contract or payroll decision.”
4. Do not publish participant results, testimonials or accuracy claims.
5. Collect only interface feedback, with no analytics or session replay capturing form values.
6. Keep the pilot small and time-limited; stop if participants misunderstand the test as an accurate payroll quotation.
7. Record issues without attaching participant financial information. Prioritise comprehension failures that could cause users to mistake assignment income for gross pay or net pay.

The current UI's privacy note says inputs are processed locally and not sent or stored. That claim must not be treated as independently proven until the network and hosting checks above are completed.

## Feature scope for any later live pilot

The safest first live pilot should be narrower than the full feature set:

- Umbrella PAYE estimates for standard employee NI category A only.
- Standard supported tax-code paths and clearly stated 2026/27 tax-year assumptions.
- No claim to calculate every payroll outcome, statutory payment, attachment, advance, benefit or provider-specific deduction.
- Holiday-pay estimation disabled until its separate legal/payroll review is complete, unless the reviewer expressly approves the implemented scope.
- No umbrella compliance assessment, no supply-chain liability determination and no verification of PAYE remittances.
- No recommendation to accept or reject a contract.

If a required scenario falls outside the supported assumptions, the tool should say so rather than return an apparently precise estimate.

## Risk acceptance

The following risks must not be silently accepted by engineering:

- **Payroll error risk:** inaccurate take-home figures can influence contract decisions. Requires independent validation and documented discrepancy resolution.
- **Holiday-pay misclassification:** a user cannot reliably infer statutory worker status or qualifying remuneration from a generic form. Disable the feature until reviewed or constrain its use to reviewed scenarios.
- **Privacy assurance gap:** local calculation code is encouraging but does not prove that deployed assets, scripts, browser extensions or hosting logs never capture data. Complete the actual data-flow review.
- **Accessibility gap:** automated checks cannot establish that a person using a screen reader, keyboard or zoom can complete the whole journey.
- **Scope misunderstanding:** users may interpret a precise currency output as a guaranteed payslip or umbrella compliance check. Maintain clear, repeated limitations.

Only the product owner can accept residual product risk, and acceptance must be explicit and recorded. Engineering CI success is not a substitute for that decision.

## Go / no-go checklist

A live-pay pilot is **NO-GO** until every mandatory gate is either passed with evidence or the relevant feature is disabled and the remaining residual risk is explicitly accepted by the product owner.

A synthetic-data usability pilot is **CONDITIONALLY GO** only after the product owner confirms the seven conditions in the preceding section and the test invitation makes the non-reliance restriction unmistakable.

No merge, production deployment, external reviewer engagement, paid work or external outreach is authorised by this document.

## Next actions, in priority order

1. Keep the holiday-pay feature out of any live-pay pilot until specialist review is complete.
2. Complete the manual accessibility and deployed data-flow checks using the exact candidate revision.
3. Obtain independent payroll-engine comparison and specialist validation before any live-pay pilot.
4. Prepare the operational/incident/rollback plan and confirm production hosting configuration.
5. Re-run CI and preview deployment against the exact release candidate after any changes.
6. Have the product owner make and record the pilot decision.

