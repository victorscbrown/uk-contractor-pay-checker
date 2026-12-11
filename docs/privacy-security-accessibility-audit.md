# Privacy, security and accessibility audit

**Review branch:** `accessibility-review`  
**Review date:** 11 December 2026  
**Status:** Automated accessibility regression checks pass on the last fully green run; expanded state coverage is being re-run. Manual keyboard, zoom and assistive-technology review remains outstanding. This is not a formal WCAG audit or production-host verification.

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
| Keyboard navigation | No skip link was present. | Added “Skip to calculator”, a main landmark target and an E2E keyboard test. |
| Focus visibility | Some native controls had focus styling, but a consistent global focus treatment was absent. | Added global `:focus-visible` styling. |
| Motion | No reduced-motion override was present. | Added a `prefers-reduced-motion` rule. |
| Text contrast | Several secondary text styles used pale grey values, especially privacy and result footnotes. | Darkened selected low-emphasis text. A complete contrast measurement across every state remains outstanding. |
| Error association | Validation is exposed through a visible `role="alert"`, but errors are not associated with individual invalid fields. | Outstanding accessibility improvement. |
| Text sizing | Some hints, footnotes and metadata remain 9–11px. | Review and increase small text where practical before public launch. |

## Security header policy added

The `public/_headers` file applies these policies to all paths:

- `Content-Security-Policy`: same-origin scripts, styles, connections, images and fonts; blocks objects and framing; restricts form actions and base URLs; upgrades insecure requests.
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: DENY`
- `Permissions-Policy`: disables camera, microphone and geolocation.
- `Cross-Origin-Opener-Policy: same-origin`

The file format is supported by Cloudflare Pages and Netlify static hosting. The rules are committed source configuration, not proof that a live server is emitting them. Verify response headers with a deployed preview and inspect the browser console for CSP violations before launch.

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

1. Automated axe-core checks are now included for initial, calculated-result, validation-error and expanded holiday-control states. The expanded four-state test is awaiting its CI result; previous CI passed the initial and calculated-result scans. Keep the scan in CI and add further states as the UI evolves.
2. Manually test the complete form using keyboard only and at 200% zoom. The automated skip-link test verifies only the first navigation step, not the entire tab sequence.
3. Measure all text/background contrast combinations against WCAG 2.2 AA; do not infer compliance from visual appearance.
4. Selected small secondary text has been increased to 12px and darkened. Validation currently uses a focused global `role="alert"`; per-field `aria-describedby` / `aria-invalid` association remains outstanding where appropriate.
5. Test screen-reader announcements for the calculation result and validation errors with at least one desktop screen reader and one mobile screen reader. The result has a concise polite status announcement; this has not been verified with a real screen reader.
6. Check touch target spacing and reflow at narrow viewport widths. A mobile layout ordering test exists, but it does not measure every target size or prove full reflow.

This is an initial accessibility improvement pass, not a WCAG 2.2 AA certification.

## Dependency and CI controls

- CI currently runs `npm audit --audit-level=high`; the latest successful run reported zero vulnerabilities.
- TypeScript, unit tests, production build and desktop/mobile Playwright tests passed in CI. The green run at commit `77505af` also passed the axe scans for initial and calculated-result states. A follow-up expands axe coverage to validation-error and holiday-control states.
- Dependencies are exact-pinned in `package.json`.
- A committed `package-lock.json` is still absent. Until one is generated and reviewed, transitive dependency resolution is not fully reproducible. Add a lockfile and switch CI from `npm install` to `npm ci` before public launch.

## Release gates

- [ ] Generate and commit a reviewed lockfile; use `npm ci` in CI.
- [ ] Run automated accessibility checks and complete manual keyboard/screen-reader/zoom review.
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
