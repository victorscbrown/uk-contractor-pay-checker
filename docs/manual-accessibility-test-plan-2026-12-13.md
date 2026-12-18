# Manual accessibility acceptance plan

**Status:** Not yet executed  
**Prepared:** 13 December 2026  
**Scope:** Manual assistive-technology and real-device checks for the umbrella PAYE calculator  
**Important:** This is a test plan, not evidence that any manual test has passed.

## Test build and environment

Run against a build that includes the accessibility changes on branch `holiday-pay-review`, at or after commit `26af8e8e5ce127960586fb70d5030dcb6e86e081`. Use a current preview deployment built from the tested commit or run the application locally with its production build. Do not use the older preview deployment as evidence for the current branch unless it is redeployed from the tested commit.

Record:
- Build commit and URL.
- Operating system and version.
- Browser and version.
- Assistive technology and version.
- Device model and viewport/orientation.
- Tester and date.
- Pass/fail/not-tested for each case, plus the actual speech/interaction observed.

## Required manual test matrix

| ID | Environment | Test | Expected result |
|---|---|---|---|
| AT-01 | Windows + NVDA + Firefox or Chrome | Load the page and navigate by headings. | One clear page H1, followed by the calculator H2 and logically nested form-section headings. No skipped heading level in the calculator structure. |
| AT-02 | Windows + NVDA + Firefox or Chrome | Navigate to the contract day-rate input. | Control is announced with the name “Contract day rate”; helper guidance is available as its description; the decorative £ prefix is not included in the accessible name. |
| AT-03 | Windows + NVDA + Firefox or Chrome | Navigate through all visible fields, including optional and advanced sections. | Each input, select and textarea has a meaningful name. Helper text is available separately where present. No unexplained or unnamed control. |
| AT-04 | Windows + NVDA + Firefox or Chrome | Expand “Student loans and pension”, then “Advanced employer cost assumptions”. | Native disclosure state is announced; nested disclosure can be opened and closed; focus remains predictable. |
| AT-05 | Windows + NVDA + Firefox or Chrome | Toggle employee pension and holiday-pay treatment. | Each switch is announced using its visible label, with supporting description and checked/unchecked state. Space toggles the focused switch. |
| AT-06 | Windows + NVDA + Firefox or Chrome | Enter an umbrella margin greater than assignment income and calculate. | The validation alert is announced without an additional programmatic focus transfer; focus remains on the Calculate button, and the error text explains the problem. Correcting an input clears the stale error. |
| AT-07 | Windows + NVDA + Firefox or Chrome | Calculate a valid estimate. | Focus remains on the Calculate button; the result scrolls into view; the polite status region announces the estimate once. No duplicate or competing result announcement. |
| AT-08 | macOS + VoiceOver + Safari | Repeat AT-01 through AT-07. | Equivalent names, descriptions, disclosure states, error announcement and result announcement. Note actual speech wording and timing. |
| AT-09 | iOS + VoiceOver + Safari | Navigate the initial calculator and optional disclosures using swipe navigation. | Controls are in a logical reading order; labels/descriptions and switch states are clear; disclosure controls operate; no focus trap. |
| AT-10 | iOS + VoiceOver + Safari | Complete a valid calculation and then trigger a validation error. | Result and error are announced without losing the user's place or producing duplicate announcements. |
| AT-11 | Android + TalkBack + Chrome | Repeat the mobile navigation, disclosure, switch, error and result flows where an Android device is available. | Controls remain discoverable and operable; labels/descriptions and state changes are announced. |
| AT-12 | Keyboard only, desktop browser | Use Tab, Shift+Tab, Enter and Space from page load through calculation. | Skip link works; focus order is logical; focus indicators are visible; disclosures and switches are operable; no keyboard trap. |
| AT-13 | Desktop + reduced-motion preference | Enable reduced motion and calculate. | Results move into view without smooth scrolling or unnecessary animation. |
| AT-14 | Mobile device | Test portrait and landscape, enlarged text and on-screen keyboard. | No clipped controls or horizontal page overflow; labels and buttons remain usable; keyboard does not obscure the active field or Calculate action. |

## Detailed acceptance criteria

### Field names and descriptions
- The field's accessible name is the visible label, not the helper paragraph.
- Prefixes/suffixes such as £ and % do not pollute the control name.
- Helper text is discoverable as a separate description.
- The label remains associated with the actual input even when the input is nested inside a prefix/suffix wrapper.

### Switches and disclosures
- Switch name matches the visible label.
- Supporting guidance is announced as a description, not merged into the name.
- Checked/unchecked state is conveyed.
- The switch can be operated using keyboard and touch.
- Native disclosure state and expanded/collapsed behaviour are conveyed.

### Errors and results
- Custom calculation errors are exposed through an assertive alert. Focus remains on the Calculate button to avoid a second announcement caused by focusing the alert itself.
- Native required-field validation remains understandable and the invalid field is discoverable.
- Successful calculation leaves focus on the Calculate button.
- The result status is announced politely and once; the result content is available through normal reading navigation.
- Editing an input invalidates the old result and clears any stale error.

### Motion and responsive use
- Reduced-motion preference is respected.
- Narrow viewport, orientation change and enlarged text do not hide essential content or controls.
- Touch targets are practical to activate without triggering adjacent controls.

## Evidence and sign-off

For each test ID, record:
- Result: Pass / Fail / Not tested.
- Exact browser and assistive-technology versions.
- Actual announcement or observed behaviour (brief quotation/paraphrase).
- Reproduction steps and screenshot/audio evidence where appropriate.
- Defect reference and retest result, if failed.

Do not mark an environment as passed based only on axe-core, Playwright, DOM inspection or another automated check. Manual AT sign-off requires a tester to execute the interaction with the named assistive technology and record the observed output.

## Current evidence boundary

Automated CI covers axe-core scans, keyboard traversal, focus styling, responsive reflow, visible-control accessible names, field descriptions, toggle labels/descriptions, error focus and result status. The above manual matrix remains **not executed**. Production release must not be marked accessibility-approved until the relevant manual tests are completed and recorded.
