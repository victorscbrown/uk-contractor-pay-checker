# Privacy, security and accessibility audit

**Review branch:** `holiday-pay-review`  
**Review date:** 12 December 2026  
**Status:** Latest branch commit `801b441` passed both push and pull-request CI (runs `49027990172` and `49027991520`). Both jobs completed dependency installation, npm audit, TypeScript, unit tests, production build, Chromium installation and desktop/mobile browser tests successfully. Cloudflare confirmed a successful Pages preview deployment for that exact commit at https://49af556f.uk-contractor-pay-checker.pages.dev. The earlier code preview `b11010b` was fetched through Cloudflare Browser Rendering and returned HTTP 200; the rendered page contained the calculator, and its response included the committed CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and `Cross-Origin-Opener-Policy` headers. The preview also returned `X-Robots-Tag: noindex`, appropriate for a non-production preview. This confirms header delivery on that preview only, not the production hostname. Manual screen-reader testing, physical-device testing and measured contrast review remain outstanding. This is not a formal WCAG audit or production-host verification.

## Executive summary

The current application is a static-first React/Vite calculator. The inspected application entry point, UI and dependency manifest show no analytics SDK, advertising SDK, backend client or application API integration. The calculator logic is imported as local TypeScript modules and the form submission is handled in the browser. This supports the intended privacy-by-design architecture, but the claim must be rechecked whenever analytics, third-party scripts, remote fonts, error reporting or hosted APIs are introduced.

The initial code review identified missing deployment security headers and several accessibility improvements. Shared static-host header rules have now been added, along with a keyboard skip link, visible keyboard focus treatment, reduced-motion support and stronger contrast for selected low-emphasis text. A browser regression test covers skip navigation.

## Findings and actions

| Area | Finding | Action / status |
|---|---|---|
| Data collection | No analytics, advertising, backend or external API dependency found in the reviewed app entry points and package manifest. | No tracking integration added. Recheck on every new dependency or integration. |
| Browser processing | Form calculations are invoked locally from the React submit handler and pure calculation modules. | Retain client-side processing as a release requirement. |
| Persistence | No application database or account flow is present in the reviewed scope. | Do not add browser or server persistence without an explicit privacy review. |
| Third-party content | The inspected HTML loads the local application module; no remote font or script origin is declared. | Keep production assets same-origin unless separately reviewed. |
| HTTP security headers | No shared static-host header file existed. | Added `public/_headers` for Cloudflare Pages and Netlify-compatible static hosting. |
| Content Security Policy | No CSP was previously configured. | Added a restrictive same-origin policy. Validate against a hosted preview before production; provider features or future integrations may require deliberate policy changes. |
| Transport security | Production domain and HTTPS configuration have not been verified. | HSTS intentionally deferred until HTTPS and subdomain coverage are confirmed. |
| Keyboard navigation | No skip link was present. | Added “Skip to calculator”, a main landmark target, a skip-link focus test and an extended keyboard traversal test that checks focus remains on visible controls through to the calculate action. |
| Focus visibility | Some native controls had focus styling, but a consistent global focus treatment was absent. | Added global `:focus-visible` styling. |
| Motion | No reduced-motion override was present. | Added a `prefers-reduced-motion` rule. |
| Text contrast | Several secondary text styles used pale grey values, especially privacy and result footnotes. | Darkened selected low-emphasis text. A complete contrast measurement across every state remains outstanding. |
| Error association | Validation is exposed through a visible `role="alert"`, but errors are not associated with individual invalid fields. | Outstanding accessibility improvement. |
| Text sizing | Some secondary hints, footnotes and metadata remain small, although selected supporting text was increased to 12px. | Review remaining small text for readability and measure contrast before public launch. |

## Security header policy added

The `public/_headers` file applies these policies to all paths:

- `Content-Security-Policy`: same-origin scripts, styles, connections, images and fonts; blocks objects and framing; restricts form actions and base URLs; upgrades insecure requests.
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: DENY`
- `Permissions-Policy`: disables camera, microphone and geolocation.
- `Cross-Origin-Opener-Policy: same-origin`

The file format is supported by Cloudflare Pages and Netlify static hosting. The response headers were observed on the deployed `b11010b` Cloudflare Pages preview. This verifies delivery for that preview, not the production hostname. A full browser console/CSP-violation review and production response-header check remain outstanding.

HSTS is not included until the production hostname, HTTPS enforcement and subdomain policy are confirmed. Do not enable `includeSubDomains` or preload by assumption.

## Accessibility review scope

Positive findings in the reviewed UI:

- Semantic header, main, form, aside and footer landmarks.
- Native form controls and labels wrapping their corresponding controls.
- Heading structure for the calculator and result sections.
- Visible validation alert and a polite live region for results.
- Responsive layout with desktop and mobile browser coverage.
- Keyboard skip navigation now implemented and covered by Playwright.

Outstanding work before making a WCAG conformance claim:

1. Automated axe-core checks cover initial, calculated-result, validation-error and expanded holiday-control states. The latest completed full CI run passed these checks together with the extended keyboard traversal and 320px viewport reflow tests. Keep these checks in CI and add further states as the UI evolves.
2. Manually test the complete form using keyboard only and at 200% zoom. The automated skip-link test verifies only the first navigation step, not the entire tab sequence.
3. Measure all text/background contrast combinations against WCAG 2.2 AA; do not infer compliance from visual appearance.
4. Selected small secondary text has been increased to 12px and darkened. Validation currently uses a focused global `role="alert"`; per-field `aria-describedby` / `aria-invalid` association remains outstanding where appropriate.
5. Test screen-reader announcements for the calculation result and validation errors with at least one desktop screen reader and one mobile screen reader. The result has a concise polite status announcement; this has not been verified with a real screen reader.
6. Check touch target spacing and reflow at narrow viewport widths. A 320px viewport test now checks for horizontal document overflow, alongside the existing mobile layout ordering test. Neither test measures every target size or proves 200% zoom reflow.

This is an initial accessibility improvement pass, not a WCAG 2.2 AA certification.

## Dependency and CI controls

- CI currently runs `npm audit --audit-level=high`; the latest successful run reported zero vulnerabilities.
- TypeScript, unit tests (118 tests across 15 files), production build and desktop/mobile Playwright tests (33 passed, 5 intentional desktop duplicates skipped) passed in CI at commit `b11010b`. Automated axe WCAG 2.2 A/AA checks passed in desktop and mobile initial/result states.
- Dependencies are exact-pinned in `package.json`, and a committed `package-lock.json` is present.
- CI uses `npm ci` for the locked application dependencies, then installs pinned `axe-core@4.14.1` without changing the lockfile. `npm audit --audit-level=high` passed in the latest completed CI run.

## Release gates

- [x] Commit a lockfile and use `npm ci` in CI.
- [x] Run automated axe checks across initial, result, error and holiday-enabled states.
- [x] Confirm extended keyboard traversal and 320px reflow tests pass in CI.
- [ ] Complete manual keyboard, screen-reader, 200% zoom and touch-target review.
- [ ] Validate the CSP and all response headers on a Cloudflare Pages or Netlify preview.
- [ ] Confirm HTTPS redirect and decide HSTS policy for the actual production domain.
- [ ] Recheck that no third-party scripts, analytics or external endpoints receive financial inputs.
- [ ] Complete independent payroll specialist review and external payroll comparison separately; this audit does not validate tax or payroll accuracy.
- [ ] Obtain explicit approval before merging to `main` or deploying publicly.

## Files changed in this audit

- `public/_headers`
- `src/App.tsx`
- `src/styles.css`
- `tests/e2e/calculator.spec.ts`
