# Cloudflare preview privacy configuration review — 12 December 2026

Repository: `victorscbrown/uk-contractor-pay-checker`
Branch: `holiday-pay-review`
PR: [#1](https://github.com/victorscbrown/uk-contractor-pay-checker/pull/1) — draft, open and unmerged.
Reviewed using read-only Cloudflare account and Pages project endpoints. No Pages API write, deployment, configuration change or logging change was made.

## Observed configuration

The connected Cloudflare account contains the Pages project `uk-contractor-pay-checker` (`uk-contractor-pay-checker.pages.dev`).

- Pages project Web Analytics tag: `null`.
- Pages project Web Analytics token: `null`.
- Account-level Logpush jobs: empty list.
- Pages project uses Functions: `false`.
- Preview and production environment variables: `null` at project configuration level; the latest deployment environment variables object was empty.
- Project source is GitHub repository `victorscbrown/uk-contractor-pay-checker`.
- Production branch remains `phase-1-calculation-foundation`.
- Preview deployments are configured for all branches.
- Production deployments are enabled for the configured production branch.
- The latest deployment at inspection was a successful preview for head commit `33361098d4c0d167ca8d65cd26be334903847ad9`, URL: https://89dab14f.uk-contractor-pay-checker.pages.dev.
- The canonical production deployment still points to base commit `a3772d638afd62c77a49643136b1a6a01bcd810d`; this inspection did not deploy production.

## Interpretation and limits

The project does not have Cloudflare Web Analytics configured through its Pages project settings, and no account-level Logpush jobs were listed. The project does not use Pages Functions, so there is no Pages Functions invocation path in this application configuration.

These observations do **not** establish that Cloudflare creates or retains no operational, security, abuse-prevention, request metadata or platform logs. The review did not inspect Cloudflare internal platform logging, retention schedules, account-wide security event retention, provider access controls, or any logs outside the listed account-level Logpush configuration. It also did not inspect zone-level Logpush jobs for a custom domain; the Pages project currently lists only its pages.dev domain.

The earlier live browser test remains the evidence for the tested preview interaction: same-origin GET document/JS/CSS requests only, no observed third-party requests or input leakage in URL/body, no browser storage/cookies/IndexedDB/Cache Storage/service workers, and blank inputs after reload. That is one synthetic interaction and is not a provider-side logging audit or full privacy certification.

## CI and PR state at time of review

- PR head: `33361098d4c0d167ca8d65cd26be334903847ad9`.
- Push CI: [49038491087](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49038491087) — completed successfully.
- PR CI: [49038494798](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49038494798) — completed successfully.
- GitHub PR metadata reported `mergeable: true`; compare status `ahead`, 238 commits ahead and 0 behind.
- PR remains draft, open and unmerged. No merge or production deployment was performed.

## Acceptance decision

**Configured analytics/log export review: passed for the specific settings inspected.**

**Provider/platform logging and retention review: open.** It requires confirmation of Cloudflare's applicable service logging and retention terms/settings and any account-level controls not exposed by the inspected Pages and Logpush configuration.

**Overall launch readiness remains 60/100.** No score increase is justified by this limited read-only configuration review. Manual screen-reader testing, independent payroll/legal assurance, production hostname/security checks, and operational release controls remain open.


## Provider-side request metadata clarification — 12 December 2026

A follow-up review of Cloudflare's published documentation narrows the remaining uncertainty:

- Cloudflare's GDPR FAQ says it maintains network-event log data relating to visitors to customer domains, websites and applications. It says this metadata may contain limited personal data, most often IP addresses, and is processed in Cloudflare data centres in the US and Europe for a limited period. The public FAQ does not state a specific retention duration for this general network metadata: https://www.cloudflare.com/trust-hub/gdpr/
- Cloudflare's data-transit privacy whitepaper describes a sampled subset of HTTP traffic metadata used for network operation, security and troubleshooting. This is provider-side processing and is separate from a customer's optional Web Analytics tag or Logpush job: https://www.cloudflare.com/resources/assets/slt3lc6tev37/1S0GCmfDE4rA1CK5dCK9kL/1410444a21bedc1aefaa9e332b4a1e34/Data_Transit_Privacy_Whitepaper_V2.pdf
- The Pages Functions logging documentation describes real-time request logs for Pages Functions, but this project has Pages Functions disabled. Those function-invocation logs therefore do not apply to the current static Pages application. The documentation says Pages Functions logs are not stored: https://developers.cloudflare.com/pages/functions/debugging-and-logging/
- The empty account Logpush list means no customer-configured export job was present at the time inspected. It does not mean Cloudflare does not process or temporarily retain operational/security metadata.
- Cloudflare Audit Logs are a separate dataset for account actions, not ordinary visitor request logs. Their documented 18-month retention must not be misrepresented as the retention period for website request metadata: https://developers.cloudflare.com/fundamentals/account/account-security/audit-logs/

### Revised acceptance interpretation

**Customer-configured analytics and log export:** passed for the inspected settings (no Pages Web Analytics tag/token, no account Logpush jobs).

**Pages Functions invocation logging:** not applicable to the present deployment because Pages Functions are disabled.

**Cloudflare provider-side operational/security metadata:** confirmed to exist in general Cloudflare network processing, but the precise retention applicable to this Pages deployment is not established by the public material reviewed. Cloudflare's public GDPR FAQ describes only a limited period, without a specific duration. This remains an open vendor/privacy due-diligence item; do not claim that no request metadata is retained or that the account owner can disable all provider-side logging.

**Application input handling:** the synthetic live browser test still supports the narrower conclusion that the tested day-rate and margin values were not sent in observed request URLs/bodies and were not persisted in the inspected browser storage. It does not prove those values can never appear in provider diagnostics under every future code path, nor does it eliminate ordinary network metadata processing.

No project configuration was changed. No production deployment or external contact was made. The readiness score remains 60/100.


### Cloudflare provider-side logging and retention terms — 13 December 2026

- Cloudflare's Privacy Policy says it acts as processor for Customer Logs and for content transiting or, in some cases, stored on its network. For UK users it describes network metadata, often IP addresses, being processed in the US and Europe for a limited period; the policy does not state a single universal retention period for all Pages traffic. [Cloudflare Privacy Policy](https://www.cloudflare.com/privacypolicy/).
- Cloudflare's Data Act Addendum says, in a footnote, that by default it stores any end-user activity logs for seven days, while also warning that not every product stores administrative audit logs and end-user activity logs. Its Pages entry says any available administrative audit logs or end-user interaction logs may be downloaded through the dashboard. This is a general default statement, not proof that every Pages request log exists or that this project's request metadata is retained for exactly seven days. [Cloudflare Data Act Addendum](https://www.cloudflare.com/legal/data-act-addendum/).
- Cloudflare's Customer Metadata Boundary documentation says that, without a boundary, Customer Logs may be stored in Cloudflare core data centres globally; the boundary can constrain customer traffic metadata to the EU or US when configured. This project has no configured boundary evidenced in the inspected settings. [Customer Metadata Boundary](https://developers.cloudflare.com/data-localization/metadata-boundary/).
- The DPA's twelve-month access-log statement concerns logs of access to Cloudflare's processing infrastructure. It should not be conflated with end-user HTTP activity-log retention for this Pages site. [Cloudflare DPA](https://www.cloudflare.com/cloudflare-customer-dpa/).
- Conclusion: no project-level analytics or Logpush export is configured and the calculator inputs were not observed leaving the browser, but Cloudflare still processes network metadata to deliver the site. Before public launch, retain the applicable DPA and service terms for the account, record the account plan/contractual terms, and avoid claiming that no visitor metadata is processed or stored.
