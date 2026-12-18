# Product-owner feedback and implementation record

Date: 14 December 2026
Branch: `holiday-pay-review`
Pull request: #1

## Product-owner feedback

- First iPhone acceptance scenario completed successfully.
- Preview loaded on iPhone.
- The calculator returned the expected regression value of £6,320.91 monthly for the supplied £500/day, five-day week, £25/week umbrella-margin scenario. This is a regression comparison, not independent payroll-accuracy evidence.
- Product owner reported that after taking an iPhone screenshot using the physical side and volume buttons, the page returned to the input screen and the day rate and umbrella margin were blank.

## Implemented in this change set

- Updated the homepage hero heading to: “What’s your real take-home pay?”
- Updated supporting copy to explain the contract decision and deductions.
- Upgraded result sharing to create a branded PNG report attachment using the browser canvas and Web Share API. Supported iPhones can share the image through WhatsApp (including a self-chat), Mail, Messages or another installed share target.
- Added a WhatsApp URL fallback for browsers without native sharing.
- The share summary includes the estimate, day rate, days per week, umbrella provider where selected, umbrella margin, pay frequency, tax jurisdiction, tax code, PAYE basis, Income Tax, employee National Insurance and an estimate disclaimer.
- Sharing is user-initiated; no recipient is selected and no message is sent automatically.
- - Added local browser recovery for calculator inputs and calculated result. Values are stored in localStorage with a 24-hour expiry refreshed after each change, are not sent to the server, and are removed when expired. Existing session-scoped values are migrated on first load.

## Screenshot/reset investigation status

- Product owner confirmed the branded PNG share report was successfully delivered through the iPhone share sheet.
- The first sessionStorage mitigation did not resolve the issue: the page still returned to the input screen after a physical screenshot, and the day rate and umbrella margin were cleared after the iPhone locked and was unlocked.
- Replaced tab-scoped sessionStorage recovery with localStorage records that expire 24 hours after the latest change. This is intended to survive same-origin page reloads and browser/WebView recreation while keeping all values on the device.
- Existing `ukcpc:` sessionStorage values are migrated to the new `ukcpc:v2:` localStorage keys on first load.
- Added automated coverage for reload recovery, storage expiry, local-only storage and migration behaviour. Automated tests cannot fully reproduce iOS app-switching, screenshot and lock/unlock lifecycle behaviour.
- Root cause remains unconfirmed. This is a targeted mitigation to test on a physical iPhone, not a claim that the underlying iOS lifecycle issue has been diagnosed.
- The privacy notice now states that inputs and estimates are stored locally for up to 24 hours and are not sent to the server.

## Release governance

- All changes remain on `holiday-pay-review`.
- PR #1 remains draft and unmerged.
- Production branch and production deployment remain untouched.
- CI must pass and the updated preview must be tested on iPhone, including a physical screenshot and share-image attachment, before this feedback item is closed.

## Retest — 17 December 2026

- Build: `dff5066`, preview https://38c7c604.uk-contractor-pay-checker.pages.dev.
- Product owner reported on a physical iPhone that taking a screenshot and locking/unlocking the phone now keep the result, and the entered values no longer reset.
- The screenshot/lock reset feedback item is closed on this evidence. iOS version and browser were not recorded.
- Share-image delivery on this build has not yet been reconfirmed.

## Follow-up — 17 December 2026

- Product owner noticed that closing the page and reopening the link brought the details back. This is the local recovery added for the iPhone screenshot issue: the browser cannot tell an iOS reload from the person closing and reopening the page.
- Decision (option C): keep local recovery, shorten it to 10 minutes of inactivity, show a restore notice with Start again, and add Start again under the result.
