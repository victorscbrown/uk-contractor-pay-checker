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
- Added session-scoped browser recovery for calculator inputs and calculated result. Values remain in sessionStorage for the lifetime of the browser tab session, are not sent to the server, and are not retained after the tab session ends. The privacy note now discloses this temporary local storage.\n- Added automated browser coverage for full-page reload recovery, PNG report generation and text-share fallback.

## Screenshot/reset investigation status

- Taking a physical iPhone screenshot should not itself reload a webpage or clear React state.
- The app now mirrors form values and the calculated result into tab-scoped sessionStorage so a full document reload can restore the state. This is a mitigation; the exact iPhone screenshot/WebView reset trigger remains unconfirmed.
- Automated browser coverage now checks that taking a browser screenshot and dispatching a visibility-change event do not clear the result or inputs.
- This automated check does not reproduce the physical iPhone screenshot sequence. Root cause remains unconfirmed pending a retest on the updated iPhone preview.
- Temporary sessionStorage is used only for same-tab recovery after a reload. Keys are namespaced with `ukcpc:`; values are not sent to the server and are cleared when the tab session ends. The privacy notice explicitly discloses this behaviour. No localStorage, cookies, IndexedDB, Cache Storage, service worker, account or server-side persistence is used.

## Release governance

- All changes remain on `holiday-pay-review`.
- PR #1 remains draft and unmerged.
- Production branch and production deployment remain untouched.
- CI must pass and the updated preview must be tested on iPhone, including a physical screenshot and share-image attachment, before this feedback item is closed.
