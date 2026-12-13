# Project working handoff

**Purpose:** Compact continuity record for future work sessions. This file is the entry point; consult the progress register and linked evidence only when needed. Do not reconstruct decisions from chat history.

**Last updated:** 13 December 2026  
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

- The prior 70/100 public-launch readiness score and 44/55 implementation/engineering score remain unchanged; the latest UX refinements do not close manual accessibility, provider-side privacy/retention or production operations.
- Pension guidance has been clarified in the interface: relief at source and net pay now have a plain-language explanation, with an accessible-description regression test. Application/test commits: `f2fbaff` and `9547baf`.
- PAYE basis guidance now explains cumulative year-to-date treatment versus non-cumulative Week 1 / Month 1, and directs users to confirm their umbrella's actual payroll basis from a payslip or payroll team. Application/test commits: `90f1f24` and `04ea495`.
- PAYE limitations are now visible at the tax-code field, in cumulative-basis guidance and in the result assumptions. Supported code families and exclusions are listed; cumulative warnings explain the need for accurate year-to-date gross pay, tax and relevant net-pay pension figures. Application commits: `eb6adef`, `9fd5523`, `15b8f09`; unit/browser test commits: `9499577`, `e6acf0e`.
- Latest application/test head: `e6acf0e805d850f1871e4b3bc90f958c8a0907b4`. Its push/PR CI `49095487967` / `49095488896` passed, including typecheck, unit tests, production build and desktop/mobile browser tests. Documentation commits: `be70e62`, `ee824ed`, `99a9c0b`; their CI runs `49095591103`, `49095595268`, `49095599155`, `49095600831` are still running.
- Result details are now ordered as a funding waterfall: assignment income and employer-side costs first, gross employment pay next, then PAYE/employee deductions and take-home. Application/test commits: `ca99062` and `57c20d2`.
- CI exposed two issues during this batch: the inline guidance text needed a contrast correction (`4b87b2a`, with contrast regression in `5d0c29c`), and the result-panel JSX needed its closing markup restored (`18352eb`). The corrected application head passed push CI `49094562806` and PR CI `49094567107`, including typecheck, unit tests, build and desktop/mobile browser tests.
- The previous five CI runs for pension guidance and documentation were rechecked and passed: `49093361769`, `49093367513`, `49093404369`, `49093407884`, `49093411444`.
- Current application/test revisions: `2ba4c2f4b8ca80a93ee1f902da04ae960a115a68` / `b6dc5a7ab3d3bfbc38fcc608f21ffe0554444c35`. The result panel now also identifies the PAYE basis and cumulative pay-period number. The combined branch passed push CI `49094765637`; PR CI `49094759327` is still running.
- PR #1 remains open, draft and unmerged. No production deployment has been made.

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
