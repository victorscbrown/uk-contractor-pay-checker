# Operational release and rollback runbook

**Status:** Draft — operational ownership and incident contacts not yet assigned  
**Project:** UK Contractor Pay Checker  
**Hosting:** Cloudflare Pages  
**Production branch:** `phase-1-calculation-foundation`  
**Release branch:** `holiday-pay-review`  
**Production URL:** https://uk-contractor-pay-checker.pages.dev

## 1. Current operational state

- The production deployment is separate from the release branch. The currently observed production deployment is commit `a3772d638afd62c77a49643136b1a6a01bcd810d`, deployment ID `09249cdc-0550-4832-9dfe-2d9e6c68c736`.
- The release branch has been deployed to a preview only. Preview URLs are not production rollback targets.
- No formal uptime monitoring, alert routing, incident contact, support mailbox or named operational on-call arrangement has been confirmed.
- Pages project has no Pages Functions, configured Web Analytics tag/token or environment variables. No account-level Logpush jobs were found during the configuration review.
- Do not represent absence of project analytics/Logpush as absence of Cloudflare platform logging or visitor metadata processing.

## 2. Pre-release checklist

Complete before any production promotion:

1. Confirm explicit approval to merge and release.
2. Confirm PR #1 is approved, its head commit is the intended release candidate, and push/PR CI is green.
3. Confirm the exact release commit has a successful Cloudflare Pages preview deployment.
4. Open the preview and verify:
   - HTTP 200 and correct page title.
   - HSTS, CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy and X-Frame-Options.
   - No accidental `X-Robots-Tag: noindex` on the public production response.
   - Desktop and mobile layout, including a calculated result.
   - Synthetic calculation result, warnings and assumptions.
   - No browser console/page errors.
   - No third-party request or browser persistence of synthetic calculation inputs.
5. Confirm manual accessibility checks have been completed or record an explicit, documented decision to launch with a known exception. Required tests are in `manual-accessibility-test-plan-2026-12-13.md`.
6. Confirm privacy wording reflects browser-side handling and Cloudflare's separate network-metadata processing.
7. Confirm incident owner, contact route, monitoring approach and rollback operator are named.
8. Record the current production deployment ID and the intended rollback target before release.

## 3. Production deployment

After approval only:

1. Merge PR #1 into the configured production branch using the agreed merge strategy.
2. Monitor Cloudflare Pages > project > Deployments until the production deployment stage reports success.
3. Confirm the production deployment's source commit matches the approved merge commit.
4. Run production smoke checks:
   - Load the canonical production URL and confirm HTTP 200.
   - Verify the security headers, including HSTS.
   - Confirm public indexing is not blocked by a noindex header.
   - Run a synthetic calculation using non-personal test values.
   - Verify the expected result and assumptions render.
   - Check browser console, network requests and browser storage.
5. Record deployment ID, commit, UTC timestamp, smoke-test result and operator in this file or the release log.
6. If any critical smoke check fails, stop further promotion and follow rollback.

## 4. Rollback procedure

Cloudflare Pages supports rollback to a previously successful **production** deployment. Preview deployments are not valid rollback targets. Cloudflare retains Pages deployments for 30 days, except the 100 most recent and the current production deployment; verify the chosen target still exists before relying on it.

1. Identify the last known-good successful production deployment. At the time this runbook was drafted, the current production deployment was:
   - Deployment ID: `09249cdc-0550-4832-9dfe-2d9e6c68c736`
   - Commit: `a3772d638afd62c77a49643136b1a6a01bcd810d`
2. In Cloudflare Dashboard, open Workers & Pages > UK Contractor Pay Checker > Deployments.
3. Locate the intended previous successful production deployment (not a preview), open its actions menu and select **Rollback to this deployment**.
4. Confirm the rollback in the dashboard. Do not use an API or script for rollback without explicit operational approval.
5. Wait for the rollback to complete, then repeat the production HTTP/header/synthetic-calculation smoke checks.
6. Record the incident, failed deployment ID, rollback target, UTC timestamps, observed impact and corrective action.
7. Keep the affected release branch open; do not re-promote until the defect is understood and the release gates pass again.

Official Cloudflare guidance:
- [Pages rollbacks](https://developers.cloudflare.com/pages/configuration/rollbacks/)
- [Pages rollback API](https://developers.cloudflare.com/api/pages/deployments/methods/rollback/)
- [Pages deployment retention change](https://developers.cloudflare.com/changelog/product/pages/)

## 5. Incident handling

For a calculation, security, privacy or availability incident:

1. Record the time discovered (UTC), affected URL/build commit, symptom and first known impact.
2. Do not collect or paste real contractor financial inputs into incident tickets, logs or chat.
3. Preserve only the minimum technical evidence needed: deployment ID, commit, request timestamp, Cloudflare Ray ID if available, browser/version and redacted error details.
4. If the production service is materially broken or unsafe, invoke rollback.
5. Confirm service restoration with synthetic inputs and response-header checks.
6. Identify root cause, affected versions, corrective action and retest evidence.
7. Escalate any suspected personal-data incident through the designated data-protection/incident contact. That contact is not yet assigned and must be confirmed before public launch.

## 6. Monitoring and ownership decisions still required

| Control | Current status | Required before public launch |
|---|---|---|
| Named operational owner | Not confirmed | Assign a person responsible for release and incident decisions. |
| Incident contact route | Not configured/confirmed | Publish a monitored support or contact route. |
| Availability monitoring | No external uptime monitor confirmed | Decide whether to add an uptime check and who receives alerts. |
| Error monitoring | No client error monitoring configured | Decide whether to keep the privacy-minimal no-telemetry model or add a privacy-reviewed reporting mechanism. |
| Data-protection escalation | Not assigned | Identify who handles privacy requests and potential incidents. |
| Rollback operator | Not formally assigned | Ensure owner can access Cloudflare Pages and perform a rollback. |
| Recovery evidence | Current production deployment recorded above | Refresh the last-known-good production deployment ID after each release. |

## 7. Release decision

**Current decision: NO-GO for public production promotion.**

This runbook defines the deployment and rollback process but does not itself complete operational ownership, incident contact, monitoring, manual accessibility, provider retention due diligence or independent payroll comparison. Revisit the decision only after those items have been evidenced or explicitly accepted as documented launch exceptions.
