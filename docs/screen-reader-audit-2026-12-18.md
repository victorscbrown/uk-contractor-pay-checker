# Screen-reader audit (automated proxy for VoiceOver on iPhone), 18 December 2026

Requested by the product owner in place of running VoiceOver himself. This audit **does not replace** a real VoiceOver session. It was run in Chromium with iPhone 13 emulation and reduced motion. The build environment cannot run WebKit (Safari's engine) or VoiceOver itself. It reads the accessibility tree that screen readers use, so it checks names, roles, states, reading order and announcements, but not VoiceOver's actual speech.

Evidence: [screen-reader-audit-2026-12-18.json](evidence/screen-reader-audit-2026-12-18.json) and the result-state reading order [screen-reader-reading-order-2026-12-18.yml](evidence/screen-reader-reading-order-2026-12-18.yml).

## Results (maps to AT-09 and AT-10 in the manual test plan)

| Check | Result |
| --- | --- |
| Every control has a spoken name | Pass |
| Field names are the visible label; helper text is a separate description (day rate, days, umbrella, margin) | Pass |
| Pension and holiday toggles: name, guidance and on/off state | Pass |
| Disclosures (Your settings, Student loans, Show all assumptions, Advanced assumptions) expose expanded or collapsed | Pass |
| "Your settings" disclosure name includes the current settings ("Your settings Monthly pay · 1257L · England · Pension 5% + 3%") | Pass by review: intended, so the summary is heard before opening |
| Reading (swipe) order: header, intro, form, Calculate, result headline, period tiles, caveat, share actions, save, breakdown, Start again, footer | Pass |
| Valid calculation: polite status announced once ("Estimate calculated. Estimated take-home per month: £6,110.69."); focus stays on Calculate | Pass |
| Calculation error (unsupported tax code): exposed as an alert; stale result removed | Pass |
| Missing day rate: field marked invalid and focused, with the browser's message | Pass |
| Touch targets at least 24 by 24px (WCAG 2.2 AA) | **Failed, fixed**: "Advanced assignment cost assumptions" was 14px tall; now 30px |
| £ and % symbols beside fields | **Fixed**: they were read as separate items ("pound") before each field; now hidden from screen readers. The label already says what the field is |
| Landscape (844 by 390) and enlarged text: no sideways scrolling | Pass |

Advisory: a few targets are below Apple's 44pt guidance but above the 24px WCAG minimum (skip link 39px, logo link 36px, Student loans and Show all assumptions 24px). Not changed.

## Needs a real VoiceOver check

On a calculation error, the app moves focus to the error message (commit `7421fac`, 13 December 2026) and the message also has `role="alert"`. The manual test plan, written before that commit, expects focus to stay on Calculate to avoid VoiceOver reading the error twice. Automation cannot tell whether VoiceOver repeats it. If it does, the fix is a one-line change (keep the focus move and drop `role="alert"`, or keep the alert and drop the focus move).

## Real VoiceOver result

Product owner, physical iPhone, iOS 27.3, Safari, RC5, 18 December 2026: fields read sensibly; result announced once; calculation error read **once**. The open question above is resolved for VoiceOver: no change needed. NVDA on Windows was not tested by this check.

## Short VoiceOver script for the product owner (about 5 minutes)

1. iPhone: Settings, Accessibility, VoiceOver, turn on. (Or set the Accessibility Shortcut to VoiceOver and triple-click the side button.) Swipe right to move to the next item, double-tap to activate.
2. Open the RC preview in Safari. Swipe through the first fields: each should be read as its label, then "text field" or "pop-up button", then its hint.
3. Double-tap "Calculate my take-home". Listen for "Estimate calculated. Estimated take-home per month…" once.
4. Open Your settings, set Tax code to ZZ99, calculate. Note whether the error is read once or twice.
5. Swipe through the result and breakdown: the figures should be read in order with their labels.

Record the iOS version, the result of step 4, and anything that sounded wrong.
