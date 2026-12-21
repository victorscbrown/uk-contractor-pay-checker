import { poundsToPence } from "../calculator/money";
import { calculateRolledUpHolidayPayPence, splitRolledUpGrossPence } from "../calculator/payroll/holiday-pay";
import { TAX_YEAR } from "../siteCopy";
import { GUIDE_ASSUMPTIONS, estimateForDayRate } from "./day-rate-estimates";
import { GuideFaq, GuideIntro, GuideShell, GuideSources, money } from "./guide-kit";
import {
  ROLLED_UP_EXAMPLE_DAY_RATE,
  ROLLED_UP_HOURLY_RATES,
  ROLLED_UP_META,
  ROLLED_UP_SOURCES,
  ROLLED_UP_WEEK_HOURS,
  rolledUpFaq
} from "./rolled-up-holiday-pay-content";

const WORKING_WEEKS = 46.4;
const HOLIDAY_WEEKS = 5.6;

export function rolledUpData() {
  const rows = ROLLED_UP_HOURLY_RATES.map(rate => {
    const weekPay = poundsToPence(rate * ROLLED_UP_WEEK_HOURS);
    return { rate, weekPay, rolledUp: calculateRolledUpHolidayPayPence(weekPay), holidayWeek: weekPay };
  });
  const estimate = estimateForDayRate(ROLLED_UP_EXAMPLE_DAY_RATE);
  const split = splitRolledUpGrossPence(estimate.month.grossEmploymentPay);
  if (!split) throw new Error("The example gross pay does not split into work and rolled-up holiday pay");
  const setAside = Math.round((estimate.month.netTakeHomePay * split.holidayPay) / estimate.month.grossEmploymentPay);
  const holidayShare = `${((split.holidayPay / estimate.month.grossEmploymentPay) * 100).toFixed(1)}%`;
  const faq = rolledUpFaq({ holidayShare, setAside: money(setAside) });
  return { rows, estimate, split, setAside, holidayShare, faq };
}

export function RolledUpHolidayPayPage() {
  const { rows, estimate, split, setAside, faq } = rolledUpData();
  const month = estimate.month;
  const twentyAnHour = rows.find(row => row.rate === 20)!;
  const employerCosts = month.employerCosts.umbrellaMargin + month.employerCosts.employerNationalInsurance + month.employerCosts.apprenticeshipLevy + month.employerCosts.employerPension;
  const employeeDeductions = month.totalEmployeeDeductions;
  return (
    <GuideShell breadcrumb={ROLLED_UP_META.breadcrumb}>
      <GuideIntro eyebrow={`HOLIDAY PAY GUIDE · ${TAX_YEAR}`} heading={ROLLED_UP_META.headline} updated={ROLLED_UP_META.updated}>
        <strong>Rolled-up holiday pay is holiday pay added to every payday, as 12.07% of your pay for work,</strong> instead of being paid when you take time off. It’s only allowed for irregular-hours and part-year workers, and when you do take holiday you get nothing extra.
      </GuideIntro>

      <section className="guide-panel" aria-labelledby="table-heading">
        <h2 id="table-heading">Rolled-up or accrued: a {ROLLED_UP_WEEK_HOURS}-hour week</h2>
        <div className="guide-table-wrap" role="region" aria-labelledby="table-heading" tabIndex={0}>
          <table className="guide-table guide-table-holiday">
            <thead>
              <tr>
                <th scope="col">Hourly rate</th>
                <th scope="col">Pay for the week’s work</th>
                <th scope="col">Rolled up: added to that week’s pay</th>
                <th scope="col">Accrued: paid for each week of holiday</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.rate}>
                  <th scope="row">£{row.rate}</th>
                  <td>{money(row.weekPay)}</td>
                  <td>{money(row.rolledUp)}</td>
                  <td>{money(row.holidayWeek)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="guide-note">
          Over a year the money is the same; only the timing differs. At £20 an hour, {WORKING_WEEKS} weeks of work with {money(twentyAnHour.rolledUp)} rolled up each week comes to {money(Math.round(twentyAnHour.rolledUp * WORKING_WEEKS))}, against {money(Math.round(twentyAnHour.holidayWeek * HOLIDAY_WEEKS))} for {HOLIDAY_WEEKS} weeks of accrued holiday. Rolled-up amounts follow GOV.UK’s rounding: 1% of the pay to the penny, then × 12.07.
        </p>
        <a className="guide-cta" href="/">Work out your umbrella take-home →</a>
      </section>

      <section className="guide-section" aria-labelledby="why-heading">
        <h2 id="why-heading">Why 12.07%?</h2>
        <p>Statutory holiday is 5.6 weeks a year, including bank holidays. That leaves 46.4 weeks of work, and 5.6 ÷ 46.4 = 12.07%. Adding 12.07% to each working week’s pay builds up exactly a year’s holiday pay by the time you’ve worked the year.</p>
        <p>The same 12.07% is used the other way for irregular-hours workers whose holiday accrues instead: each pay period they earn holiday of 12.07% of the hours they worked, about 4.5 hours for a {ROLLED_UP_WEEK_HOURS}-hour week, and are paid when they take it.</p>
      </section>

      <section className="guide-section" aria-labelledby="example-heading">
        <h2 id="example-heading">Worked example: an umbrella payslip at £{ROLLED_UP_EXAMPLE_DAY_RATE} a day</h2>
        <p>Through an umbrella, rolled-up holiday pay isn’t added on top of your rate. It comes out of the same assignment income as everything else, and your gross pay is split into pay for work and holiday pay.</p>
        <table className="guide-breakdown">
          <caption>£{ROLLED_UP_EXAMPLE_DAY_RATE} a day, {GUIDE_ASSUMPTIONS.daysPerWeek} days a week, paid monthly, {TAX_YEAR}</caption>
          <tbody>
            <tr><th scope="row">Assignment income</th><td>{money(month.assignment.assignmentIncome)}</td></tr>
            <tr className="is-minus"><th scope="row">Umbrella margin, employer’s NI, Apprenticeship Levy and employer pension</th><td>−{money(employerCosts)}</td></tr>
            <tr className="is-total"><th scope="row">Gross pay</th><td>{money(month.grossEmploymentPay)}</td></tr>
            <tr><th scope="row">of which pay for work</th><td>{money(split.workPay)}</td></tr>
            <tr><th scope="row">of which rolled-up holiday pay (12.07%)</th><td>{money(split.holidayPay)}</td></tr>
            <tr className="is-minus"><th scope="row">Income Tax, National Insurance and your pension</th><td>−{money(employeeDeductions)}</td></tr>
            <tr className="is-total"><th scope="row">Take-home for the month</th><td>{money(month.netTakeHomePay)}</td></tr>
          </tbody>
        </table>
        <p>Rolled up, holiday pay arrives with each month’s pay, so about <strong>{money(setAside)}</strong> of this month’s take-home is really for your holidays, and nothing comes in when you take time off. If your umbrella accrues holiday instead, each working month’s pay is lower and that money comes when you take leave. Either way, a year has about {GUIDE_ASSUMPTIONS.weeksWorked} weeks of pay, not 52, which is why our calculator’s yearly figure counts {GUIDE_ASSUMPTIONS.weeksWorked} weeks.</p>
      </section>

      <section className="guide-section" aria-labelledby="rules-heading">
        <h2 id="rules-heading">The rules</h2>
        <ul>
          <li><strong>Who it’s for:</strong> irregular-hours workers, whose paid hours each pay period are wholly or mostly variable, such as zero-hours contracts, and part-year workers, who have weeks each year when they neither work nor get paid.</li>
          <li><strong>Where:</strong> England, Scotland and Wales. Northern Ireland has its own holiday rules, which these changes don’t cover.</li>
          <li><strong>From when:</strong> leave years starting on or after 1 April 2024.</li>
          <li><strong>Not for regular hours:</strong> for workers on fixed hours, full-time or part-time, an employer can’t build holiday pay into the hourly rate.</li>
          <li><strong>How it’s paid:</strong> with your pay for work, as a separate, clearly marked item on your payslip, and on top of pay that already meets the minimum wage. Your employer must tell you if it plans to use rolled-up pay.</li>
          <li><strong>Your holiday still counts:</strong> your employer must let you take the holiday you’re entitled to and should encourage you to.</li>
          <li><strong>Records:</strong> since 6 April 2026 employers must keep adequate records of holiday and holiday pay.</li>
        </ul>
      </section>

      <section className="guide-section" aria-labelledby="check-heading">
        <h2 id="check-heading">What to check on an umbrella payslip</h2>
        <ul>
          <li><strong>Holiday pay is a separate line.</strong> If your payslip doesn’t show it, ask how holiday is being paid.</li>
          <li><strong>It’s on the reconciliation statement.</strong> GOV.UK lists holiday pay among the amounts an umbrella usually takes from your assignment rate, so check it’s shown there and matches your payslip and Key Information Document.</li>
          <li><strong>Accrued holiday is paid when you take it.</strong> If holiday pay is held back rather than rolled up, ask how it’s paid when you take leave and when an assignment ends.</li>
          <li><strong>The totals add up.</strong> Enter your payslip’s gross pay and take-home in our <a href="/#quote-check">umbrella quote check</a> to compare them with an estimate.</li>
        </ul>
      </section>

      <GuideFaq heading="Rolled-up holiday pay questions" items={faq} />
      <GuideSources sources={ROLLED_UP_SOURCES} note={`Figures use the ${TAX_YEAR} rates built into our calculator. This guide is general information, not legal or tax advice.`} />
    </GuideShell>
  );
}
