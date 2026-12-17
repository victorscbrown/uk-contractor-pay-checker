# Assumptions and limitations

- Tax year: 2026/27 (6 April 2026 to 5 April 2027).
- Currency: integer pence throughout the calculation core.
- Assignment income is exclusive of VAT.
- Umbrella margin is a fixed amount in pence for the same assignment period.
- The assignment reconciliation caller supplies the employer NI threshold and rate for that period.
- Apprenticeship Levy allocation defaults to 0.5% in the calculator, because most large umbrellas pass it on. Users can set it to 0 if their umbrella confirms it does not.
- The workplace pension is on by default, reflecting auto-enrolment: 5% employee and 3% employer contributions on statutory qualifying earnings (£120-£967 a week or £520-£4,189 a month). The employer contribution is funded from the assignment rate before gross pay. Switching the pension off (opted out) stops both contributions. The pure reconciliation module applies the rate to total gross pay only when no qualifying-earnings band is supplied.
- Tax and NI modules are annualised statutory estimates, not a simulation of payroll software.
- rUK means England, Wales and Northern Ireland for the income tax bands implemented here.
- Scotland uses Scottish non-savings income tax bands.
- No user inputs are transmitted or stored by these pure calculation modules.
- The project has completed an internal, source-based payroll validation programme with cross-frequency, jurisdiction, cumulative and combined-payroll regression fixtures. Outputs remain indicative and are not HMRC-certified or guaranteed to match every umbrella provider's payroll. External practitioner review is not part of the agreed MVP scope.
- PAYE supports standard numeric tax codes (with or without L), BR, D0, D1, 0T and NT; S and C prefixes apply Scottish and Welsh rates. K codes, M/N/T and other special suffixes, and Scottish S-prefixed D0/D1 codes are excluded. It does not model prior-employer adjustments, special tax-code notices, week 53, 27th fortnightly or 14th four-weekly paydays, or the statutory PAYE deduction cap. Cumulative estimates depend on accurate year-to-date gross pay, Income Tax paid and (where applicable) net-pay pension contributions for the current employment.
- For holiday pay when leave is taken, the user supplies complete weekly payroll history from the 104-week window before the last complete pay week preceding the holiday. The estimator selects up to the latest 52 eligible paid weeks. Its average hourly rate is total qualifying remuneration divided by hours actually worked; eligible holiday-only weeks contribute remuneration but zero worked hours. Correct eligibility and remuneration classification must come from payroll records. The estimate is not a persistent leave-year ledger, does not determine the statutory annual cap, and does not model all protected-absence, carry-over, termination or enhanced-contractual-pay cases.
- The calculator does not assess umbrella labour-supply-chain compliance or the joint and several PAYE liability rules effective from 6 April 2026. It estimates worker pay only; it does not determine the relevant agency/end-client party or verify PAYE remittances.
