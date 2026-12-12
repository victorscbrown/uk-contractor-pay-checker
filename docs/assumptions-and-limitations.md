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
- Independent payroll-specialist review and reconciliation against payroll software remain mandatory before public launch.
- The calculator does not assess umbrella labour-supply-chain compliance or the joint and several PAYE liability rules effective from 6 April 2026. It estimates worker pay only; it does not determine the relevant agency/end-client party or verify PAYE remittances.
