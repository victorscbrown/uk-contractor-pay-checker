# Static hosting proof of concept

**Review date:** 11 December 2026  
**Status:** Configuration and acceptance plan prepared. No hosting account connected, no deployment created, and no production changes made.

## Recommendation

Use **Cloudflare Pages for the first preview-only proof of concept**, with Netlify as the control comparison. The current product is a static Vite application: it has no server-side rendering, API, database or runtime function requirement. The existing `public/_headers` file is compatible with the documented static-header mechanism on both platforms.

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

1. Create a Pages project connected to this GitHub repository.
2. Set the production branch to `main`; do not change the repository default branch.
3. Enable branch previews for `phase-1-calculation-foundation`.
4. Set build command to `npm run build`, output directory to `dist`, and Node version to 22.
5. Do not add environment variables or secrets; the current app needs none.
6. Deploy only the development branch as a preview. Do not promote it to production.
7. Confirm `dist/_headers` exists in the build output and verify response headers on the preview URL.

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


## Decision update — Cloudflare Workers Static Assets (11 December 2026)

The user has approved **Cloudflare Workers Static Assets** as the preview hosting target, superseding the Pages-first recommendation above. Pages is no longer the planned route for this proof of concept.

A Wrangler configuration has now been added at the repository root as `wrangler.jsonc`:

- Worker name: `uk-contractor-pay-checker`
- Static asset directory: `./dist`
- SPA fallback: `single-page-application`
- No bindings, database, secrets, environment variables, custom domain or routes are configured.

This is repository configuration only. It does **not** create a Worker, connect GitHub Builds, or deploy anything.

### Remaining deployment work

1. Confirm the Cloudflare GitHub source-control integration is authorised for this repository.
2. Create or initialise the Worker and its Workers Builds configuration using the authorised account integration.
3. Configure the production branch as `main`, but do not run a production build or deploy.
4. Enable branch previews and restrict the initial preview to `phase-1-calculation-foundation`.
5. Set the build command to `npm install && npm run build` for the current no-lockfile state, and the deploy command to `npx wrangler deploy` using the committed configuration.
6. Trigger only the development-branch preview, then run the acceptance tests above, including security-header and CSP verification.

The Cloudflare account API currently lists no existing Worker scripts. The previously declined Pages-project API path will not be retried. Workers Builds API setup may still require Cloudflare's GitHub integration authorisation and the appropriate Workers CI permissions. If that authorisation is not available through the connected account, stop and request the user to complete the specific Cloudflare authorisation step; do not work around it.

**Release boundary:** no merge to `main`, production build/deployment, custom domain, DNS change, or production traffic routing without the user's separate explicit approval.
