import { penceToPounds } from "../calculator/money";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { TAX_YEAR } from "../siteCopy";
import { GUIDE_ASSUMPTIONS, estimateForDayRate, type DayRateEstimate } from "./day-rate-estimates";
import {
  INSIDE_IR35_BREADCRUMB,
  INSIDE_IR35_DAY_RATES,
  INSIDE_IR35_EXAMPLE_RATE,
  INSIDE_IR35_HEADING,
  INSIDE_IR35_SOURCES,
  INSIDE_IR35_UPDATED,
  insideIr35Faq
} from "./inside-ir35-content";

export function money(pence: number): string {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(penceToPounds(pence));
}

export function longDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${isoDate}T00:00:00Z`));
}

const percent = (share: number) => `${Math.round(share * 100)}%`;

export function insideIr35Data() {
  const rows = INSIDE_IR35_DAY_RATES.map(estimateForDayRate);
  const example = estimateForDayRate(INSIDE_IR35_EXAMPLE_RATE);
  const faq = insideIr35Faq({ month: money(example.month.netTakeHomePay), year: money(example.year.netTakeHomePay) });
  return { rows, example, faq };
}

function WorkedExample({ example }: { example: DayRateEstimate }) {
  const { month } = example;
  const a = GUIDE_ASSUMPTIONS;
  const lines: Array<{ label: string; value: string; kind?: "total" | "minus" }> = [
    { label: `Assignment income (£${example.dayRate} × ${a.daysPerWeek} days × 52 weeks ÷ 12)`, value: money(month.assignment.assignmentIncome) },
    { label: "Umbrella margin", value: `−${money(month.employerCosts.umbrellaMargin)}`, kind: "minus" },
    { label: "Employer’s National Insurance (15%)", value: `−${money(month.employerCosts.employerNationalInsurance)}`, kind: "minus" },
    { label: "Apprenticeship Levy (0.5%)", value: `−${money(month.employerCosts.apprenticeshipLevy)}`, kind: "minus" },
    { label: "Employer pension (3%)", value: `−${money(month.employerCosts.employerPension)}`, kind: "minus" },
    { label: "Gross pay on your payslip", value: money(month.grossEmploymentPay), kind: "total" },
    { label: "Income Tax", value: `−${money(month.paye.estimatedTaxThisPeriod)}`, kind: "minus" },
    { label: "Employee National Insurance", value: `−${money(month.employeeNi.employeeNi)}`, kind: "minus" },
    { label: "Your pension (5%, after tax relief)", value: `−${money(month.employeePensionPayrollDeduction)}`, kind: "minus" },
    { label: "Take-home for a full working month", value: money(month.netTakeHomePay), kind: "total" }
  ];
  return (
    <table className="guide-breakdown">
      <caption>£{example.dayRate} a day, paid monthly, {TAX_YEAR}</caption>
      <tbody>
        {lines.map(line => (
          <tr key={line.label} className={line.kind ? `is-${line.kind}` : undefined}>
            <th scope="row">{line.label}</th>
            <td>{line.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function InsideIr35Page() {
  const { rows, example, faq } = insideIr35Data();
  const a = GUIDE_ASSUMPTIONS;
  const taperRows = rows.filter(row => row.year.allowanceTaperTax > 0);
  return (
    <div className="site-shell guide-page">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader>
        <a className="header-cta" href="/">Calculator</a>
      </SiteHeader>

      <main id="main-content" tabIndex={-1} className="guide-main">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <ol>
            <li><a href="/">Home</a></li>
            <li aria-current="page">{INSIDE_IR35_BREADCRUMB}</li>
          </ol>
        </nav>

        <article className="guide-article">
          <header className="guide-intro">
            <span className="eyebrow"><span className="eyebrow-dot" /> IR35 GUIDE · {TAX_YEAR}</span>
            <h1>{INSIDE_IR35_HEADING}</h1>
            <p className="guide-lead">
              <strong>Inside IR35 means the off-payroll working rules apply to your contract,</strong> so you’re taxed like an employee: Income Tax and National Insurance come off before you’re paid. Here’s what that leaves you with.
            </p>
            <p className="guide-updated">Last updated <time dateTime={INSIDE_IR35_UPDATED}>{longDate(INSIDE_IR35_UPDATED)}</time> · Rules checked against GOV.UK</p>
          </header>

          <section className="guide-panel" aria-labelledby="table-heading">
            <h2 id="table-heading">Inside IR35 take-home by day rate, {TAX_YEAR}</h2>
            <div className="guide-table-wrap" role="region" aria-labelledby="table-heading" tabIndex={0}>
              <table className="guide-table">
                <thead>
                  <tr>
                    <th scope="col">Day rate</th>
                    <th scope="col">Take-home per working month</th>
                    <th scope="col">Take-home per year ({a.weeksWorked} weeks)</th>
                    <th scope="col">Monthly average over the year</th>
                    <th scope="col">Share of your rate you keep</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(row => (
                    <tr key={row.dayRate}>
                      <th scope="row">£{row.dayRate}{row.year.allowanceTaperTax > 0 ? <sup aria-hidden="true">*</sup> : null}</th>
                      <td>{money(row.month.netTakeHomePay)}</td>
                      <td>{money(row.year.netTakeHomePay)}</td>
                      <td>{money(row.year.monthlyAverage)}</td>
                      <td>{percent(row.shareKept)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="guide-note">
              Through an umbrella in England, Wales or Northern Ireland: {a.daysPerWeek} days a week, a £{a.weeklyMargin} weekly umbrella margin, tax code {a.taxCode}, 5% employee and 3% employer workplace pension, no student loan. “Per year” counts {a.weeksWorked} weeks of paid work to allow for holiday and gaps between contracts.
              {taperRows.length > 0 ? ` *Above £100,000 you lose £1 of tax-free allowance for every £2; the yearly figure includes that extra tax.` : ""}
            </p>
            <a className="guide-cta" href="/">Work out your own take-home →</a>
          </section>

          <section className="guide-section" aria-labelledby="example-heading">
            <h2 id="example-heading">Worked example: £{example.dayRate} a day</h2>
            <p>Your agency pays your day rate to the umbrella company. The umbrella takes out its own costs as your employer first, and only then works out your gross pay. Tax, National Insurance and your pension come out of that.</p>
            <WorkedExample example={example} />
            <p>Over a year of {a.weeksWorked} weeks’ work, that’s <strong>{money(example.year.netTakeHomePay)}</strong>, or {money(example.year.monthlyAverage)} a month on average. You keep about {percent(example.shareKept)} of what your agency pays for your time.</p>
          </section>

          <section className="guide-section" aria-labelledby="meaning-heading">
            <h2 id="meaning-heading">What inside IR35 means</h2>
            <p>IR35 is the common name for the off-payroll working rules. They apply when you work through your own limited company (a personal service company) but would be an employee if you worked for the client directly. Their aim is that you pay broadly the same Income Tax and National Insurance as an employee would.</p>
            <p><strong>Inside IR35</strong> means the rules apply to a contract. <strong>Outside IR35</strong> means they don’t, and your company is paid gross. The decision is made for each contract, not for you as a person.</p>
            <h3>Who decides</h3>
            <ul>
              <li><strong>Public sector clients, and medium or large private sector clients:</strong> the client decides, and must give you a status determination statement explaining its reasons.</li>
              <li><strong>Small private sector clients:</strong> your own company decides. A company is small if it meets two of these three: turnover of £15 million or less, a balance sheet of £7.5 million or less, and 50 employees or fewer. These higher limits apply to financial years starting on or after 6 April 2025, so they change a client’s status gradually.</li>
              <li><strong>Clients based wholly overseas:</strong> the client doesn’t decide; your own company does.</li>
            </ul>
            <p>If you disagree with a client’s decision, write to it with your reasons. It must reply within 45 days. HMRC’s free <a href="https://www.gov.uk/employment-status-indicator">Check Employment Status for Tax</a> tool lets you test a determination yourself.</p>
            <h3>What changes when you’re inside IR35</h3>
            <p>The fee-payer, usually the agency, deducts Income Tax and employee National Insurance from your fees and pays employer’s National Insurance. Inside IR35 is a tax decision only: HMRC says it doesn’t give you employment rights or statutory payments from the client or agency.</p>
          </section>

          <section className="guide-section" aria-labelledby="umbrella-heading">
            <h2 id="umbrella-heading">Umbrella company or agency PAYE?</h2>
            <p>Because your own company loses its tax advantages inside IR35, many contractors are paid one of two other ways:</p>
            <ul>
              <li><strong>An umbrella company</strong> employs you and pays you through PAYE. Before working out your gross pay it takes its margin, employer’s National Insurance, the Apprenticeship Levy where it applies, the employer pension and any holiday pay from the assignment rate. GOV.UK says the off-payroll rules are unlikely to apply when an umbrella employs you.</li>
              <li><strong>Agency PAYE</strong> puts you on the agency’s own payroll, with no umbrella margin. A PAYE rate may be worked out on a different basis from an umbrella rate, so compare what you’d actually take home, not the headline rates.</li>
            </ul>
            <p>Whichever you’re offered, the agency must give you a Key Information Document showing the deductions from your rate. Check the figures against it.</p>
            <p>Since 6 April 2026, agencies (or the client, if there’s no agency) can be held liable for PAYE an umbrella company fails to pay. Your take-home is calculated the same way, but agencies now have a strong reason to use compliant umbrellas.</p>
          </section>

          <section className="faq-panel guide-faq" aria-labelledby="guide-faq-heading">
            <span className="section-kicker">QUESTIONS</span>
            <h2 id="guide-faq-heading">Inside IR35 questions</h2>
            <div className="faq-list">
              {faq.map(item => (
                <details className="faq-item" key={item.question}>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="guide-section guide-sources" aria-labelledby="sources-heading">
            <h2 id="sources-heading">Sources</h2>
            <ul>
              {INSIDE_IR35_SOURCES.map(source => <li key={source.url}><a href={source.url}>{source.title}</a> (GOV.UK)</li>)}
            </ul>
            <p className="guide-note">Figures use the {TAX_YEAR} rates built into our calculator. This guide is general information, not tax or legal advice.</p>
          </section>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
