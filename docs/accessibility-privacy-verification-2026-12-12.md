# Accessibility and privacy verification — 12 December 2026

## Scope and evidence boundary

This is a source-level and automated-test review of branch `holiday-pay-review`, latest code revision `e8027f2188380d89eeed87ae2ad3fbe9a527c960` (`e8027f2`), with verification performed against the subsequent documentation-only deployment `4e71169`. It is not a manual browser audit, screen-reader certification, penetration test, production network capture or hosting-log inspection.

Latest evidence:
- Push CI run [49036322283](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49036322283): success.
- Pull-request CI run [49036324245](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49036324245): success.
- Cloudflare Pages preview for the current branch deployment: https://d3d83daf.uk-contractor-pay-checker.pages.dev
- Pull request [#1](https://github.com/victorscbrown/uk-contractor-pay-checker/pull/1) remains draft and unmerged.

## Accessibility findings

### Field label and helper-text correction — 13 December 2026

The reusable `Field` component previously placed helper text inside the wrapping `<label>`. This risked making explanatory guidance part of the control's accessible name. The component now renders a visible `<label htmlFor>` separately from the control and places helper text in a separate element referenced with `aria-describedby`. The control ID and hint ID are generated with React `useId`; nested input wrappers are traversed so the association works for prefixed and suffixed inputs as well as direct controls.

Regression coverage verifies the accessible name and description for the day-rate and umbrella-margin inputs, and the accessible name for pay frequency and the holiday-pay toggle. Commit `b114fc884b959cedb0d39a92a78749208f1f6e09` contains the final implementation and the new Playwright assertions. Push CI run [49041985873](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49041985873) passed all configured checks, including desktop and mobile browser tests.

### Automated coverage observed in source and CI

The Playwright suite contains:
- axe-core checks tagged WCAG 2.0/2.1 A/AA and WCAG 2.2 AA on initial, calculated-result, validation-error and holiday-enabled states.
- Keyboard skip-link check to main content.
- Keyboard traversal check to the calculate action and focus visibility checks.
- Mobile viewport reflow/overflow checks at 320px and 375px, 390px and 430px layouts.
- Mobile result focus/visibility checks after calculation.
- Specific mobile touch target checks: input height at least 48px and holiday toggle at least 44px.
- Desktop and mobile Chromium projects.

The latest pull-request CI run passed all configured steps: dependency installation, npm audit, TypeScript, unit tests, production build, Chromium installation and desktop/mobile Playwright tests. This establishes automated regression coverage, not manual conformance.

### Source-level positive observations

- Document language is `en-GB`.
- Form controls are associated with visible labels through the `Field` component.
- Validation errors are rendered with `role="alert"`; the current source does not explicitly move keyboard focus to the error container.
- A polite live region announces the calculated estimate.
- After calculation, the result panel is scrolled into view (respecting reduced-motion preference); focus remains on the Calculate button and a separate polite live region announces the estimate. The result panel has `tabIndex={-1}` but is not programmatically focused.
- A skip link is tested.
- Reduced-motion preference is respected before smooth scrolling.
- Native `details/summary` is used for optional disclosures.
- Mobile CSS includes narrow-viewport wrapping and reflow adjustments.

### Manual checks still outstanding

No claim is made that these have been completed:
1. VoiceOver on iOS Safari and/or NVDA with desktop Chrome/Firefox, including all form controls, optional disclosures, errors and result announcements.
2. Keyboard-only completion on a real browser, including focus visibility and logical order through all optional/holiday controls.
3. 200% and 400% zoom/reflow, text spacing overrides and browser text enlargement.
4. Manual contrast verification for all states, borders, focus indicators, disabled controls and hover/focus combinations.
5. Touch interaction on physical iOS and Android devices, including the large holiday-history text area and date controls.
6. Screen orientation changes, browser chrome/safe-area behaviour and on-screen keyboard interactions.

**Accessibility conclusion:** automated baseline is green; manual accessibility sign-off remains open. Do not describe the product as WCAG-certified.

## Privacy and data-flow findings

### Source-level checks performed

Reviewed:
- `package.json`
- `index.html`
- `vite.config.ts`
- `src/main.tsx`
- `src/App.tsx`
- `src/styles.css`
- `public/_headers`
- Playwright configuration and browser tests.

Findings:
- Runtime dependencies in `package.json` are React and React DOM only. No analytics, advertising, session-replay, error-reporting or backend SDK is declared.
- The inspected application entry point and main UI source contain no references to `localStorage`, `sessionStorage`, `indexedDB`, cookies, `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, analytics, PostHog, Google Analytics or Sentry.
- The UI calls local calculation modules directly. The inspected app code contains no explicit outbound request implementation.
- Vite configuration is a basic React build configuration.
- The static Pages headers file sets a restrictive Content Security Policy. In particular, `connect-src 'self'` disallows cross-origin fetch/XHR/WebSocket connections from the page unless policy is changed. It also sets `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `form-action 'self'`, `base-uri 'self'`, `script-src 'self'` and `style-src 'self'`.
- Additional configured headers include `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, restrictive `Permissions-Policy` and `Cross-Origin-Opener-Policy: same-origin`.

### Automated privacy regression coverage added

The Playwright privacy test now uses synthetic values (day rate £517.25 and weekly umbrella margin £23.50) and checks:
- no requests to third-party origins during page load, input and calculation;
- no request method other than GET or HEAD;
- neither synthetic input appears in a request URL or request body;
- no localStorage/sessionStorage keys, document cookies or browser-context cookies;
- no IndexedDB databases, Cache Storage entries or service-worker registrations;
- input values do not appear in the page URL; and
- both inputs are blank after reload.

The test changes are committed in `647523f` and extended in `bb00373`. The latest push and pull-request CI runs both passed, including desktop and mobile Playwright browser tests.

**Interpretation boundary:** this is a useful automated regression guard for the tested flow and synthetic values. It does not prove that every possible value, browser, extension, future script, deployment configuration or hosting service cannot transmit or retain data. The test also does not inspect Cloudflare edge logs or platform analytics.

### Important limitations of this review

The above is not proof that the deployed page never transmits or stores data. The following remain unverified:
- Full dependency/lockfile and built-asset inspection for transitive code and injected scripts.
- Browser DevTools network capture on the exact preview build while entering synthetic values and calculating.
- Browser storage inspection using a real browser profile before and after calculation, reload and navigation.
- Cloudflare Pages/edge access logs and any configured analytics/observability settings.
- Production hostname, HTTPS, redirects, response headers and deployment environment.
- Whether a future script, tag manager, browser extension or hosting configuration changes the data-flow picture.

The current preview deployment is confirmed by the Cloudflare Pages deployment comment, but direct access to the preview through the available browser inspection route failed. No manual visual review, DevTools capture or live storage inspection is claimed.

The privacy statement currently says: “Your inputs are processed locally in this browser. This page does not send or store your financial inputs.” The source review and automated regression test support the intended architecture but do not justify treating that statement as independently verified in the deployed environment until runtime checks are complete.

## Recommended next verification procedure

Run this against the exact preview URL, not production, with synthetic values only:

1. Open a clean browser profile with DevTools Network and Application/Storage panels available.
2. Record requests on initial load, after changing inputs, after calculating, after opening optional and holiday sections, and after reload.
3. Confirm no request payload, URL, header, beacon or telemetry event contains any entered value or calculation output.
4. Inspect cookies, local/session storage, IndexedDB, Cache Storage and service workers before and after the flow.
5. Confirm only expected same-origin static assets and application resources are requested; document any Cloudflare platform requests separately.
6. Inspect response headers for the HTML document and all relevant assets; confirm CSP is actually delivered and has no unexpected violations.
7. Repeat on the production hostname only after it exists and before public release.
8. Retain redacted evidence with all user-entered values removed.

Do not use real contractor pay, tax codes, employer details or payslips during this verification.

## Release decision

- Automated accessibility regression: **PASS**.
- Manual accessibility review: **OPEN**.
- Source-level privacy/data-flow review: **PASS WITH LIMITATIONS**.
- Automated privacy regression test: **PASS in CI, limited to the tested scenarios**.
- Deployed runtime network/storage inspection: **OPEN**.
- Production hosting/log/privacy verification: **OPEN**.

A synthetic-data usability pilot may proceed only under the controls in `docs/pre-pilot-acceptance-review.md` and after explicit product-owner confirmation. A live-pay pilot and production launch remain **NO-GO** until the open gates are completed or the relevant functionality is disabled and residual risks are explicitly accepted.

No external outreach, paid review, merge or production deployment is authorised by this review.


## Live preview response and rendered DOM check — 12 December 2026

The branch preview was inspected through a rendered-browser content request, not the Cloudflare Pages management API.

- Preview: https://d3d83daf.uk-contractor-pay-checker.pages.dev
- Deployment comment identifies latest deployed commit as `4e71169`; this is a documentation-only commit after code revision `e8027f2`.
- Browser-rendered response: HTTP 200; final URL remained on the Pages preview hostname.
- Rendered DOM contains the expected UK Contractor Pay Checker page title, `lang="en-GB"`, calculator form, labels, tax-year marker, result panel and privacy note. The app entry module and stylesheet are same-origin assets.
- Observed response headers: `Content-Security-Policy` (including `connect-src 'self'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `Cross-Origin-Opener-Policy: same-origin`. The preview also returned `X-Robots-Tag: noindex`.
- The response did not include a `Strict-Transport-Security` header. This is consistent with the existing decision to defer HSTS until production hostname and subdomain coverage are established; do not infer that production HTTPS/HSTS has been checked.
- The HTML response included Cloudflare `cf-ray`, `NEL` and `Report-To` response headers. These are platform/network telemetry headers, not evidence that application form values are transmitted. Cloudflare edge logging/analytics settings and retention remain uninspected.

This inspection confirms page rendering and response-header delivery on this preview. It does **not** constitute a visual design review, DevTools request-body capture, persistent browser-profile inspection, or an audit of Cloudflare account-side logs. The automated Playwright privacy test remains the evidence for synthetic input handling within its tested browser flow; the attempted additional injected-script inspection did not produce usable runtime results and is not counted as evidence.

## Updated automated accessibility evidence

The previous custom-switch focus test failures were resolved by applying the visible outline to the switch label/control itself and changing the assertion to inspect that element. Current push [49036322283](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49036322283) and PR [49036324245](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49036324245) runs both passed the complete desktop/mobile browser suite. This closes the automated focus-indicator regression only; manual keyboard, screen-reader, contrast and physical-device checks remain open.


### Limited visual snapshot

A browser screenshot was captured from the same deployed preview at a 900 × 700 CSS-pixel viewport. The visible first viewport showed the header and tax-year label, hero heading and description, trust points, scope disclaimer, umbrella-cost explainer and the start of the calculator card. No obvious overlap, clipped text or broken layout was visible in that captured viewport.

This is a single desktop-width first-viewport observation, not a full-page visual audit. A corresponding mobile screenshot could not be captured because the browser service rate-limited the subsequent request. Mobile layout confidence therefore remains based on the automated desktop/mobile Playwright suite, including 320px reflow and overflow assertions, rather than a manual mobile visual inspection.


### Browser accessibility-tree inspection

A rendered-browser accessibility-tree request against the same preview returned HTTP 200. The exposed tree identified:
- A named root web area using the page title.
- The “Skip to calculator” link and brand link.
- A main landmark containing a level-one page heading, level-two calculator heading and level-three section headings.
- Named spinbuttons for contract day rate, days worked and umbrella margin; named comboboxes for pay frequency, tax jurisdiction and PAYE basis; and a named tax-code textbox.
- A named holiday-treatment checkbox and the calculate button.
- A named result region (“Your take-home estimate”).

The accessibility tree also includes the helper text in the accessible names of several numeric/text inputs. That is not automatically a defect, but should be considered during a manual screen-reader pass to ensure announcements are concise and not repetitive. The optional “Student loans and pension” disclosure appears as a disclosure triangle in the tree.

This provides an additional semantic snapshot of the initial state. It is not a substitute for VoiceOver/NVDA interaction testing, expanded-state inspection, focus-order testing or user testing with assistive technology.


### Follow-up deployment check

The later deployment comment identifies preview commit `58854cf` at https://3fcbf15b.uk-contractor-pay-checker.pages.dev. A fresh rendered-browser request to that exact URL also returned HTTP 200. It served the same application title and same-origin JavaScript/CSS assets, and returned the same CSP and configured security headers listed above, including `X-Robots-Tag: noindex`. The rendered response's ETag matched the prior preview response, consistent with the same static application build being served. The latest branch head subsequently advanced with documentation-only commit `4a0c9a9`; no new application code was introduced by those documentation updates.


## Latest contrast regression and CI closure — 12 December 2026

- Latest application code: [c14a21c](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/c14a21c65c2f539613d1d53e44f3de6178150afd).
- The contrast regression test was corrected to activate the custom pension switch through its visible switch track. The native checkbox is visually hidden by the custom control, so a direct Playwright checkbox click timed out. No contrast threshold or assertion was removed or relaxed.
- Push CI [49037498854](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49037498854) passed all configured checks, including the desktop/mobile Playwright suite. Dependency audit, TypeScript, unit tests, production build and Chromium installation also passed.
- Latest preview deployment for this commit: https://bf03fb8f.uk-contractor-pay-checker.pages.dev (Cloudflare deployment success reported on PR #1).
- This closes the automated regression-test failure and confirms the contrast assertions execute successfully in CI. It does not close manual contrast inspection across all states, assistive-technology review, physical-device testing, exact-preview DevTools network/storage capture, Cloudflare edge-log review or production hostname verification.


## Exact latest preview verification — 12 December 2026

- Preview: https://bf03fb8f.uk-contractor-pay-checker.pages.dev, deployed for code commit `c14a21c`.
- Cloudflare Browser Rendering content request returned HTTP 200. Rendered page title is “UK Contractor Pay Checker — Know your take-home”; final URL remained on the expected Pages preview host. The document is `lang="en-GB"` and contains the calculator form, optional deductions disclosure, holiday toggle, calculate action, results region and privacy statement.
- The response delivered CSP: `default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; upgrade-insecure-requests`. It also delivered `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Cross-Origin-Opener-Policy: same-origin` and `X-Robots-Tag: noindex`.
- No `Strict-Transport-Security` header was observed on this preview. HSTS remains deferred pending production hostname and subdomain verification.
- Accessibility-tree request returned the expected named page root, skip link, brand link, main landmark, heading hierarchy, labelled rate/days/margin controls, tax and PAYE comboboxes, tax-code textbox, optional deductions disclosure, holiday checkbox and calculate button. Helper text is included in several accessible input names; manual VoiceOver/NVDA review remains necessary.
- This check confirms rendered DOM, initial accessibility semantics and preview response headers. It does **not** provide DevTools request/payload capture, persistent real-profile storage inspection, Cloudflare edge-log/analytics review, full visual screenshot review or production-host verification. No privacy claim beyond the automated synthetic-data Playwright coverage is made.


## Interactive live-preview privacy check — 12 December 2026

### Method

An interactive Cloudflare Browser Run Playwright session was established against the exact preview for application code commit `c14a21c`:

`https://bf03fb8f.uk-contractor-pay-checker.pages.dev`

The test used synthetic values only: contract day rate £517.25 and weekly umbrella margin £23.50. Playwright attached a request event listener before navigation, filled the two fields, submitted the calculator, waited for the visible monthly estimate, inspected browser storage, then reloaded and checked the fields again.

Browser session ID: `5578ef58-6a32-4ade-ae2b-248928af2e97` (session list confirms it existed; the dynamic-script response itself returned the observations below).

### Observed results

- Page title: `UK Contractor Pay Checker — Know your take-home`.
- The calculation completed and the monthly estimate became visible.
- Six requests were observed across navigation and reload: two requests for `/`, two for the application JavaScript asset, and two for the CSS asset.
- All six requests used **GET** and the exact preview origin `https://bf03fb8f.uk-contractor-pay-checker.pages.dev`.
- No third-party origin was observed.
- No request URL contained either synthetic input.
- All observed requests had an empty request body; neither synthetic input appeared in a body.
- Before reload: localStorage keys [], sessionStorage keys [], document.cookie empty, IndexedDB databases [], Cache Storage keys [], service-worker registrations 0.
- The browser URL remained the preview root and did not contain either input.
- After reload, the contract day rate and umbrella margin fields were both blank.

### Evidence boundary / limitation

The dynamic-script Playwright listener returned the request observations directly as structured output. A subsequent attempt to retrieve the separate persisted Browser Run recording by session ID returned HTTP 404 “Recording not found” for the sessions returned by the active-session list. Therefore, the live event observations are captured in this report, but a downloadable HAR/persisted recording was **not** obtained. The session recording retrieval limitation does not erase the live Playwright request-event observations, but it means the trace cannot be independently replayed from a HAR artifact.

This check is a meaningful live preview privacy verification using synthetic values. It does not prove Cloudflare platform-side edge logging/analytics configuration, production hostname behaviour, every possible browser state, or absence of all future code regressions. The automated Playwright privacy test remains an additional regression layer. Production environment checks remain outstanding.

### Outcome

**Pass for the tested preview interaction:** no third-party requests, no non-GET requests, no synthetic financial values in observed URLs/bodies, no browser persistence in the inspected storage mechanisms, and no input restoration after reload.

**Still open:** platform-side logging/analytics review; production domain and response-header checks; manual screen-reader/device review. Do not describe this single synthetic test as a complete privacy certification.


## Result announcement refinement — 12 December 2026

A source-level review identified two simultaneous result-notification mechanisms: after calculation the application programmatically focused the result panel, while a separate polite live region announced the calculated take-home amount. Depending on assistive technology, this could produce duplicate or competing announcements. This was a risk identified from implementation structure, not a confirmed VoiceOver/NVDA defect.

The interaction has been refined:
- Calculation still scrolls the results into view, respecting `prefers-reduced-motion`.
- Programmatic focus remains on the Calculate button rather than being moved to the results panel.
- The existing concise `role="status"` / `aria-live="polite"` announcement is retained as the single result-notification mechanism.
- The mobile Playwright test now asserts that focus remains on the Calculate button, the live status announces the result, and the visible result panel is in view.

Implementation commits:
- `63657b394b21cfaa935c2bad849ddc75f7ac1655` — remove programmatic result-panel focus.
- `571bfc11252ebbdb56b08639dd7ad60c1154dbd6` — update mobile regression test.

The latest push CI run `49039125363` and PR CI run `49039127417` were in progress when this note was written. Do not treat this change as CI-verified until both complete successfully.

This is an improvement to the announcement design and automated regression coverage. It is not a substitute for testing with VoiceOver and NVDA; actual speech output, announcement timing, verbosity and focus behaviour remain open for manual assistive-technology verification.


## Form label, helper-text and toggle semantics — 13 December 2026

A further source-level accessibility review found that the reusable `Field` component wrapped the visible label, input and helper text in one HTML `label`. This risked combining instructional helper text into the control's accessible name. The field structure has been corrected:
- Each field now uses a separate visible `label` with an explicit `htmlFor` association to the actual nested input, select or textarea.
- Helper text is rendered outside the label and connected to the control with `aria-describedby`.
- The association is applied through the existing prefix/suffix wrappers, so currency and percentage decorations do not become part of the accessible name.
- The pension and holiday-pay switches now take their accessible names from the visible text via `aria-labelledby`, and their explanatory text via `aria-describedby`, instead of relying on a detached `aria-label`.

Regression coverage now checks accessible names/descriptions for the contract day rate, umbrella margin, pay frequency, holiday-pay switch, employee-pension switch and nested employer-pension input. The test explicitly opens the optional-deductions disclosure before interacting with its nested advanced disclosure.

Implementation commits:
- `503f1dce43cd36e7675dd9d54a8ed271d67c7fff` — separate field label and helper text structure.
- `b114fc884b959cedb0d39a92a78749208f1f6e09` — explicit React helper imports and final field association implementation.
- `14f83295a81604b7552c4ef1af4bb03bff8c11bf` — expanded field association regression coverage.
- `7bd4827391d92798f6f04e5a37b00f555b48ef76` — visible toggle label/description associations.
- `23d177efa867c7c378a13111a0dafa4e1c85a2d8` — toggle accessible-name/description regression coverage.

**CI verification:** branch-head run [49080844949](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49080844949) completed successfully on `23d177efa867c7c378a13111a0dafa4e1c85a2d8`. Dependency installation, pinned axe-core setup, high-severity dependency audit, TypeScript, unit tests, production build, Chromium installation and desktop/mobile Playwright tests all passed. An earlier test run failed because the test attempted to interact with a nested disclosure before opening its parent; the test setup was corrected, and the branch-head run passed.

This closes the source-level label/helper-text ambiguity and adds automated regression coverage for the representative controls above. It does not constitute manual VoiceOver/NVDA verification or physical-device testing. Those release gates remain open. Launch readiness remains **60/100**; PR #1 remains open, draft and unmerged. No production deployment, practitioner engagement or expenditure occurred.


## Whole-form accessible-name regression — 13 December 2026

The accessibility regression suite was extended to open the optional-deductions and advanced-employer-cost disclosures, enable the employee-pension and holiday-pay switches, select cumulative PAYE and a later pay period, then inspect every visible form control. The test requires each visible input, select and textarea to have a non-empty accessible name. It covers the expanded state rather than only the initial calculator view.

The custom switch inputs are visually hidden native checkboxes. The test therefore activates the visible switch track (inside the associated label) rather than attempting a direct Playwright `.check()` on the visually hidden input. This reflects the actual user-facing interaction and avoids a false test timeout.

**CI verification:** [run 49081212955](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49081212955) completed successfully on `95c5d9702ed895d03eedd21ac30acb4f772023f4`. The full configured pipeline passed: dependency installation, axe-core setup, dependency audit, TypeScript, unit tests, production build, Chromium installation, and desktop/mobile Playwright tests. The immediately preceding attempt `49081039312` failed because it attempted direct interaction with a visually hidden switch input; the test was corrected to click the visible switch track, and the latest full run passed.

This provides automated evidence that all visible form controls in the exercised states expose accessible names. It does not verify screen-reader speech output, timing, focus announcements or physical-device behaviour. VoiceOver/NVDA and device testing remain open. Launch readiness remains **60/100**; PR #1 remains open, draft and unmerged. No production deployment or external engagement occurred.


## Decorative symbol naming refinement — 13 December 2026

A final source-level pass identified decorative text glyphs that could be unnecessarily included in link/button names or spoken in page reading order. The brand monogram, trust-point check marks, currency illustration, informational/warning markers and calculate-button arrow are now marked `aria-hidden="true"`. Their visual presentation is unchanged; their meaning is already conveyed by adjacent text or the control label.

The whole-form regression now also asserts exact accessible names for the brand link (`UK Contractor Pay Checker`) and calculate action (`Calculate my take-home`), ensuring decorative symbols do not pollute either name.

**CI verification:** push run [49081381889](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49081381889) and PR run [49081385202](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49081385202) both passed on `26af8e8e5ce127960586fb70d5030dcb6e86e081`. The earlier whole-form accessible-name suite also passed on [run 49081212955](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49081212955) on `95c5d9702ed895d03eedd21ac30acb4f772023f4`.

Automated accessibility checks now cover field labels/helper descriptions, visible switch labels/descriptions, every visible form control in the exercised states, and exact names for the brand and calculate action. Manual VoiceOver/NVDA speech-output and physical-device verification remain outstanding. Launch readiness remains **60/100**. PR #1 remains open, draft and unmerged; no production deployment, practitioner engagement or expenditure occurred.


## Static security-header and CSP source review — 13 December 2026

Reviewed `public/_headers`, `index.html`, `src/main.tsx`, `src/App.tsx` and `src/styles.css` on the current branch.

Configured in the Pages `_headers` file:
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: DENY`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Cross-Origin-Opener-Policy: same-origin`
- A restrictive Content Security Policy: `default-src 'self'`, `base-uri 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `form-action 'self'`, `script-src 'self'`, `style-src 'self'`, `img-src 'self' data:`, `font-src 'self' data:`, `connect-src 'self'`, and `upgrade-insecure-requests`.

Source compatibility checks found no inline `style` props, no `dangerouslySetInnerHTML`, no direct `innerHTML`, `eval`, `new Function` or `document.write` usage in the application component, and no external CSS `@import` or `url()` resources. The entry document loads the application through a same-origin module script and the stylesheet through the local module import. No CSP relaxation was needed.

**Scope limitation:** this is a source/configuration review, not confirmation of the headers actually returned by Cloudflare at runtime. The deployed preview's response headers and the production hostname's TLS/HSTS/subdomain configuration still require environment-level verification. HSTS is not declared in `public/_headers`; do not assume it is enabled or disabled at the Cloudflare zone layer based on this file. No Cloudflare configuration was changed, no production deployment was made, and no Cloudflare Pages API was used.

Outcome: static response-header configuration is present and materially restrictive; runtime and production-domain security checks remain open. Overall launch readiness remains **60/100**.


## Expanded-state axe audit and error announcement refinement — 13 December 2026

The automated axe-core scan now covers the initial form, successful result, custom error, holiday-enabled state, expanded student-loan/pension settings, employee-pension toggle, advanced employer-cost assumptions, cumulative PAYE fields and conditional holiday date/reference-history controls.

The first expanded-state run found one additional WCAG AA contrast failure: the optional pension subsection's supporting paragraph was rendered in `#748198` on `#fbfcfe`, measured at 3.83:1. The foreground was corrected to `#4b5563`. No axe rule or test state was excluded. Push CI [49087698893](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49087698893) and PR CI [49087703756](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49087703756) passed on the contrast-fix commit, including desktop and mobile browser tests.

A source review also identified that custom calculation errors were both programmatically focused and exposed as `role="alert"`. Because this provides two potential announcement mechanisms, the focus transfer and `tabIndex` were removed; the assertive alert remains and focus stays on the Calculate button. The E2E test and manual acceptance plan were updated to match. This reduces a plausible duplicate-announcement risk; no VoiceOver/NVDA speech defect has been confirmed.

Latest branch-head verification: push CI [49087832527](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49087832527) and PR CI [49087837526](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49087837526) both passed on `5351e895f21f8f94e4c7470c37c26670c37d649d`. All configured CI stages passed, including desktop/mobile Playwright.

Manual VoiceOver/NVDA/TalkBack speech-output verification and physical-device testing remain **not executed**. The manual test plan remains a plan, not a sign-off. No production deployment or PR merge has occurred.


### Result announcement and field semantics recheck — 13 December 2026

- Push CI run `49041985873` passed on commit `b114fc8`, including `npm audit`, typecheck, unit tests, production build, and desktop/mobile Playwright.
- The `Field` component now separates accessible names from helper descriptions. The test asserts both name and description for two wrapped numeric inputs, and name-only for a select and the holiday toggle.
- The pension and holiday switches use explicit `aria-labelledby` and `aria-describedby` references.
- Optional deductions and advanced assumptions use native `details`/`summary` disclosure semantics.
- Validation errors are announced through `role="alert"`; no explicit focus transfer to the error element is implemented. This is recorded as an observation, not a proven defect; keyboard and assistive-technology behaviour still requires manual verification.
- Result updates use a polite live region; the viewport scrolls to the result while focus remains on the Calculate button. Automated tests cover the announcement and retained focus. Manual screen-reader confirmation remains open.
