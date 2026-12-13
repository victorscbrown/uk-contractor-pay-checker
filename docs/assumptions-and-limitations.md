# Assumptions and limitations

- Tax year: 2026/27 (6 April 2026 to 5 April 2027).
- Currency: integer pence throughout the calculation core.
- Assignment income is exclusive of VAT.
- Umbrella margin is a fixed amount in pence for the same assignment period.
- The assignment reconciliation caller supplies the employer NI threshold and rate for that period.
- Apprenticeship Levy is not assumed to apply to every umbrella worker; its allocation rate defaults to zero.
- Employer pension cost is included only when an explicit employer rate is supplied.
- Tax and NI modules are annualised statutory estimates, not a simulation of payroll software.
- rUK means England, Wales and Northern Ireland for the income tax bands implemented here.
- Scotland uses Scottish non-savings income tax bands.
- No user inputs are transmitted or stored by these pure calculation modules.
- The project has completed an internal, source-based payroll validation programme with cross-frequency, jurisdiction, cumulative and combined-payroll regression fixtures. Outputs remain indicative and are not HMRC-certified or guaranteed to match every umbrella provider's payroll. External practitioner review is not part of the agreed MVP scope.
- PAYE supports standard numeric tax codes (with or without L), BR, D0, D1, 0T and NT; S and C prefixes apply Scottish and Welsh rates. K codes, M/N/T and other special suffixes, and Scottish S-prefixed D0/D1 codes are excluded. It does not model prior-employer adjustments, special tax-code notices, week 53, 27th fortnightly or 14th four-weekly paydays, or the statutory PAYE deduction cap. Cumulative estimates depend on accurate year-to-date gross pay, Income Tax paid and (where applicable) net-pay pension contributions for the current employment.
- The calculator does not assess umbrella labour-supply-chain compliance or the joint and several PAYE liability rules effective from 6 April 2026. It estimates worker pay only; it does not determine the relevant agency/end-client party or verify PAYE remittances.
