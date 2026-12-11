# Product specification — Phase 1

## Product

UK Contractor Pay Checker helps a contractor understand the estimated take-home implications of accepting a UK umbrella PAYE contract.

Core proposition: **Before you accept a contract, know what you will actually take home.**

The product serves contractors across all specialisms. Industry or specialism may tailor explanations and examples, but must never change access to the calculator or its statutory calculation rules.

## MVP boundaries

- Umbrella PAYE only.
- 2026/27 tax year baseline.
- England, Wales, Northern Ireland and Scotland.
- No mandatory account or database for core calculations.
- Financial inputs remain in the browser and must not be sent to analytics or advertising services.
- Limited-company and outside-IR35 comparisons are later modules, not part of this engine.

## Calculation sequence

1. Convert assignment rate and contract duration into assignment income.
2. Subtract umbrella margin and reconcile employer-side costs.
3. Derive gross employment pay.
4. Calculate employee-side statutory and optional deductions.
5. Show current-period cash, accrued holiday treatment and annualised estimates as distinct values.

## Product integrity

Never label the assignment rate as gross salary. Never show employer NI or employer levy as deductions from employee gross pay. Explain assumptions beside outputs. Clearly distinguish indicative estimates from actual umbrella payroll results. Commercial referrals must be disclosed and must not influence supposedly independent rankings.
