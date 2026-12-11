# Static hosting proof of concept

**Review date:** 11 December 2026  
**Status:** Cloudflare Pages project created and a deployment is reachable at `https://uk-contractor-pay-checker.pages.dev/`. Deployment branch and live response-header behaviour still require verification. No custom domain, DNS change, merge to `main`, or production release has been authorised.

## Recommendation

Use **Cloudflare Pages for the MVP static hosting**, with Netlify retained only as a fallback comparison. A Pages deployment now exists at `https://uk-contractor-pay-checker.pages.dev/`. The current product is a static Vite application: it has no server-side rendering, API, database or runtime function requirement. The existing `public/_headers` file is compatible with the documented static-header mechanism on both platforms.

Cloudflare Pages is the preferred first test because static asset delivery is free and unlimited, the Free plan currently allows up to 500 builds per month, and its static build workflow maps directly to this repository. Netlify remains a credible alternative with convenient deploy previews, but its current Free plan is credit-limited (300 credits per month) and the site can pause when the monthly allowance is exhausted.

**Important platform note:** Cloudflare's current documentation recommends starting new static/full-stack projects on Workers for new projects, while Pages remains available. For this proof of concept, Pages is still the lower-change path for this existing Vite app. If server-side features are added later, reassess Cloudflare Workers rather than assuming Pages Functions are the long-term architecture.

## Current application build settings

| Setting | Value |
|---|---|
| Framework | Vite + React |
| Build command | `npm run build` |
| Build output / publish directory | `dist` |
| Node.js | 22 (matches CI) |
| Dependency install | `npm install` today; switch to `npm ci` after lockfile is committed |
| Environment variables | None required for the static calculator |
| Functions / server runtime | None |
| Build-time secrets | None |
| SPA fallback | Not required for the current single-route app; add only if client-side routes are introduced |
| Security headers | `public/_headers`, copied into `dist/_headers` by Vite |

## Platform comparison

| Criterion | Cloudflare Pages | Netlify |
|---|---|---|
| Static Vite build | Supported; `npm run build`, output `dist` | Supported; `npm run build`, publish `dist` |
| Static asset cost | Static asset requests are free and unlimited | Metered against monthly credits |
| Current free allowance | Up to 500 Pages builds/month; one concurrent build | 300 credits/month, hard limit |
| Deploy previews | Branch preview deployments | Deploy previews and branch deploys |
| Headers | `_headers` in public/static asset directory | `_headers` in publish directory |
| Future server-side features | Pages Functions or Workers; new projects currently steered toward Workers | Netlify Functions / Edge Functions |
| Operational consideration | Static assets do not consume Functions requests; Functions usage has separate limits | Production deploys, bandwidth, web requests and compute consume credits |
| Fit for this MVP | Strong | Strong, but credit cap adds a usage ceiling |

Netlify's current Free plan credit model charges 15 credits per production deploy, 20 credits per GB of bandwidth and 2 credits per 10,000 web requests; deploy previews are free. These are current published values and should be rechecked before selecting a paid tier.

## Preview-only setup

### Cloudflare Pages

1. A Pages project has been created and the `.pages.dev` deployment is reachable.
2. Verify in the Cloudflare dashboard which Git branch is configured as the production branch and which branch produced the current deployment. Do not assume the URL alone proves this.
3. Keep `main` as the intended production branch only if the Cloudflare project can separately deploy `phase-1-calculation-foundation` as a branch preview; otherwise correct the project settings before further release work.
4. Use build command `npm run build`, output directory `dist`, and Node version 22.
5. Do not add environment variables or secrets; the current app needs none.
6. Keep the current deployment as a test environment. Do not attach a custom domain or promote changes to a public production release.
7. Confirm `dist/_headers` exists in the build output and verify response headers on the deployed URL.

### Netlify comparison

1. Create a separate Netlify site connected to the same repository.
2. Set production branch to `main`; use `phase-1-calculation-foundation` only as a branch deploy / deploy preview.
3. Set build command to `npm run build` and publish directory to `dist`.
4. Keep auto-recharge disabled on the Free plan.
5. Confirm `_headers` is present in the publish directory and verify response headers on the preview URL.
6. Do not promote the preview to production.

## Acceptance tests

A hosting preview is acceptable only when all of the following pass:

- [ ] Preview deployment uses the development branch, not `main`.
- [ ] Build uses Node 22 and completes successfully.
- [ ] The root page loads with no console errors.
- [ ] Desktop and mobile layouts render correctly.
- [ ] Calculator calculation and holiday reference-history workflows work.
- [ ] `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and `Cross-Origin-Opener-Policy` are present on the HTML response.
- [ ] CSP produces no unexpected violations in browser console.
- [ ] HTTPS is enforced on preview URL.
- [ ] No unexpected external network requests are made when calculating; verify in browser DevTools Network panel.
- [ ] No financial inputs appear in URL parameters, request payloads, cookies, local storage or session storage.
- [ ] Preview URL is not treated as production and is not promoted.

## Decision gates

Choose Cloudflare Pages if the preview meets all acceptance tests and expected static traffic fits the documented free limits. Choose Netlify if its preview workflow, team operations or future platform features provide a concrete benefit that outweighs the credit-based usage cap.

No hosting account access was requested or used. The user must explicitly authorise account connection and preview deployment before those actions are taken.

## Official platform references

- Cloudflare Pages build configuration: https://developers.cloudflare.com/pages/configuration/build-configuration/
- Cloudflare Pages headers: https://developers.cloudflare.com/pages/configuration/headers/
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Cloudflare Pages overview / current Workers recommendation: https://developers.cloudflare.com/pages/
- Cloudflare static asset billing: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- Netlify headers: https://docs.netlify.com/manage/routing/headers/
- Netlify pricing: https://www.netlify.com/pricing/
- Netlify credit-based pricing: https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/


## Decision update — Cloudflare Pages selected for the MVP (11 December 2026)

The user has confirmed the recommendation to retain **Cloudflare Pages** for the static MVP rather than migrate to Workers Static Assets. The Pages deployment is reachable at:

- https://uk-contractor-pay-checker.pages.dev/

The current app is a static React/Vite calculator with no backend, database, API or server-side runtime requirement. Pages is therefore a proportionate hosting choice and avoids an unnecessary platform migration during MVP validation.

### Verified repository and CI state

- Repository: `victorscbrown/uk-contractor-pay-checker`
- Active implementation branch: `phase-1-calculation-foundation`
- Default branch: `main`
- CI run #86 for commit `41c96c2f77e4079ccab64f4cc87f231c074873e4` completed successfully: dependency installation, `npm audit --audit-level=high` (zero vulnerabilities reported), TypeScript typecheck, unit tests, production build, Chromium installation, and desktop/mobile Playwright tests all passed.
- The current Playwright suite includes umbrella PAYE estimate, holiday accrual, mobile layout, cumulative PAYE, validation, complete pay-week alignment, and keyboard skip-link checks.
- The Pages dashboard production branch was confirmed by the user as `phase-1-calculation-foundation`. This is the active implementation branch; it is configured as the Pages project's production branch, not a preview branch.
- No merge to `main` has been authorised.

### Hosting acceptance status

- [x] Confirm the Pages project's configured production branch: `phase-1-calculation-foundation` (user-confirmed in Cloudflare dashboard).
- [x] Confirm the selected hosting platform remains Cloudflare Pages; no Workers migration is required for the static MVP.
- [x] Confirm the repository contains `public/_headers`; Vite's public-directory convention copies this file to the build output as `dist/_headers`.
- [x] Confirm source-level app inspection found no browser storage APIs, cookies, fetch/XHR calls or external URLs in `src/App.tsx`.
- [ ] Verify the deployed page loads without console errors on desktop and mobile.
- [ ] Verify calculator and holiday-pay workflows against the deployed build (automated CI tests passed, but live-hosted behaviour is not independently verified).
- [ ] Verify the deployed HTTP response actually serves the intended security headers.
- [ ] Check live CSP violations and unexpected external network requests.
- [ ] Verify in browser DevTools that financial inputs do not appear in URLs, request payloads, cookies, local storage or session storage.

The live URL could not be independently fetched from the assistant's web/runtime environment during this review. Therefore the deployed response headers, browser console/network behaviour, and the exact deployed commit remain unverified. Source configuration and CI results are not substitutes for live-host acceptance evidence.

### Release boundary

Do not merge to `main`, attach a custom domain, change DNS, or promote a public production release without the user's separate explicit approval. Reassess Workers only if a future requirement introduces server-side processing, API routes, scheduled work, or other runtime needs.
