# Product-owner acceptance test script — UK Contractor Pay Checker

**Status:** Executed on RC5 and **accepted** by the product owner, 18 December 2026 15:46 GMT; no defects reported.
**Purpose:** Guided human acceptance testing of the development preview before Release Candidate sign-off.
**Scope:** Functional journey, usability, responsive behaviour, assumptions and error recovery.
**Not a payroll accuracy certification:** The expected observations below validate product behaviour. Calculation accuracy remains supported by separate rule-derived regression and comparator evidence.

## Test environment

- Development branch: `holiday-pay-review`
- Preview URL for acceptance: **RC5**, https://rc-5.uk-contractor-pay-checker.pages.dev (frozen branch `rc-5`; see `release-candidate-rc5.md`). The working-branch preview https://holiday-pay-review.uk-contractor-pay-checker.pages.dev may move on.
- Already covered on RC5 and need not be repeated: Test 7 (keyboard pass and recheck, 18 December 2026) and the VoiceOver check on iPhone.
- Candidate build must be confirmed against the commit recorded in the release-readiness document before testing.
- Test once on a desktop/laptop browser and once on an iPhone/mobile browser.
- Use synthetic values only. Do not enter National Insurance numbers, real tax records, bank details or other personal financial information.
- Record browser/device, date, test ID, pass/fail, actual behaviour and screenshot/notes for any issue.

## Test 1 — First visit and basic calculation

1. Open the preview in a private/incognito window.
2. Confirm the page explains that this is an estimate, not a payslip or payroll guarantee.
3. On a phone, confirm the contract day rate is visible on the first screen. Locate the day-rate, days-per-week, umbrella company and umbrella margin fields, then the one-line "Your settings" summary above the Calculate button.
4. Open "Your settings" (Change) and confirm it shows pay frequency, tax jurisdiction, tax code, PAYE basis, the workplace pension, student loans and holiday pay, all pre-filled. Close it again.
5. Enter the following synthetic scenario:
   - Day rate: £500
   - Days per week: 5
   - Umbrella margin: £25 per week
   - Pay frequency: monthly
   - Tax jurisdiction: England
   - Tax code: 1257L
   - PAYE basis: non-cumulative
   - Workplace pension: on (the default: 5% employee, 3% employer, relief at source)
   - Student loan and holiday-pay options: off
   - Advanced assignment cost assumptions: leave at the default (0.5% levy)
6. Calculate.

**Expected observations**
- The calculation completes without an error.
- A monthly take-home estimate is displayed, with the day rate, days and umbrella underneath.
- Per week, per 2 weeks, per month and per year figures are shown, with the pay-period tile highlighted and a note that they assume work every week of the year.
- The result includes a clear breakdown rather than only a headline number.
- A short caveat appears directly under the headline result, with "Show all assumptions" opening the full list.
- The result is clearly described as an estimate, not guaranteed payroll output.

With the defaults from 17 December 2026 (workplace pension on at 5% employee and 3% employer on qualifying earnings, relief at source, and a 0.5% Apprenticeship Levy allocation), this scenario displays £6,095.36 monthly. With the workplace pension switched off it displays £6,297.51. Earlier references were £6,320.91 (no employer pension or levy) and £6,242.12 (employer pension and levy, but no employee pension). Treat this only as a regression reference; report any difference rather than assuming that this value alone proves correctness.

## Test 2 — Optional deductions and advanced inputs

1. Open "Your settings". Confirm the workplace pension is on, with 5% employee and 3% employer contributions, and inspect both pension tax methods.
2. Turn the workplace pension off and confirm both contribution fields disappear; turn it back on.
3. Open the student loans panel, select Plan 2 and calculate.
4. Expand the advanced assignment cost assumptions and inspect the levy input.
5. In the result, inspect the employer NI, levy and employer pension lines.

**Expected observations**
- Optional controls are not forced into the initial simple journey.
- Each option has understandable labels and supporting explanations.
- Employer-side costs are clearly separated from employee deductions.
- Pension method changes are explained and reflected in the result.
- No employer cost is accidentally presented as an employee deduction.

## Test 3 — Validation and recovery

1. Enter an invalid or incomplete required value (for example, a negative day rate if the field permits typing).
2. Calculate.
3. Correct the value and calculate again.
4. Change a key input after a successful result.

**Expected observations**
- Invalid input is identified in plain language.
- The user can locate and correct the problem.
- A stale result is not presented as though it reflects changed inputs.
- A successful recalculation updates the result and breakdown.

## Test 4 — Holiday-pay treatment

1. Expand the holiday-pay section.
2. Inspect the worker-category choices and the explanation of eligibility.
3. Select rolled-up holiday pay and inspect the inputs.
4. Switch to accrue-and-pay-when-taken and inspect the additional inputs.
5. Review the warnings and assumptions.

**Expected observations**
- The application does not imply that every umbrella worker qualifies as an irregular-hours or part-year worker.
- Rolled-up holiday pay is restricted to the supported eligible worker categories and leave-year conditions.
- The application does not add a second holiday payment when rolled-up pay has already been paid.
- The application explains that it is not a full leave-year ledger and does not cover protected-absence calculations.
- If required history or assumptions are missing, the application does not silently invent them.

## Test 5 — Result interpretation

1. Calculate a scenario with optional deductions enabled.
2. Read the headline result, detailed deductions and employer-cost reconciliation.
3. Find the assumptions and limitations.
4. Change an input and recalculate.

**Expected observations**
- The take-home figure is prominent but not presented without caveats.
- Income tax, employee NI, pension and student-loan deductions are distinguishable.
- Employer NI, levy, employer pension and umbrella margin remain on the assignment-cost side.
- The displayed result corresponds to the current inputs.

## Test 6 — Mobile usability

1. Open the same preview on an iPhone in portrait orientation.
2. Complete Test 1.
3. Expand optional sections and complete Test 2.
4. Rotate to landscape and back.
5. Increase text size / browser zoom where available.
6. Open the on-screen keyboard while editing fields.

**Expected observations**
- No horizontal page scrolling is needed.
- Fields, labels, buttons and result text remain readable.
- The on-screen keyboard does not permanently obscure the active field or Calculate action.
- Advanced sections can be opened and closed without losing the user's place.
- The result and its assumptions remain readable.

## Test 7 — Desktop keyboard-only pass

1. Reload the page and do not use the mouse.
2. Use Tab and Shift+Tab to move through the page.
3. Activate the skip link, disclosures and switches using Enter or Space.
4. Complete a calculation.
5. Trigger a validation error and recover.

**Expected observations**
- Focus order follows the visual and logical form order.
- Focus indicator is visible at all times.
- No keyboard trap occurs.
- Disclosures and switches are operable.
- Validation and calculation result changes are perceivable without relying on colour alone.

## Feedback record

For each test, record:
- Test ID and device/browser.
- Pass / fail / blocked.
- What happened.
- What you expected to happen.
- Screenshot or short description if something is wrong.
- Severity: blocker / major / minor / suggestion.

## Acceptance rule

Do not sign off the Release Candidate while any blocker or major defect remains unresolved. Minor visual preferences may be recorded for a final decision, but must not be silently discarded. A completed script is product-owner acceptance evidence only for the interactions actually tested; it does not replace automated CI, payroll calculation validation or manual assistive-technology testing.
