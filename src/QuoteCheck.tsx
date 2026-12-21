import { useId, useState } from "react";
import { penceToPounds, poundsToPence } from "./calculator/money";
import { checkQuote, type FigureCheck } from "./calculator/quote-check";

export const QUOTE_CHECK_LINKS = [
  { href: "https://www.gov.uk/guidance/check-your-payslip-if-you-work-through-an-umbrella-company", label: "HMRC: check your payslip if you work through an umbrella company" },
  { href: "https://www.gov.uk/guidance/tax-avoidance-schemes-aimed-at-contractors-and-agency-workers", label: "HMRC: tax avoidance schemes aimed at contractors and agency workers" },
  { href: "https://www.gov.uk/guidance/working-through-an-umbrella-company", label: "GOV.UK: working through an umbrella company, including the Key Information Document" }
] as const;

const money = (pence: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(penceToPounds(pence));

function parsePounds(text: string): number | null {
  const value = Number(text);
  return text.trim() !== "" && Number.isFinite(value) && value > 0 ? poundsToPence(value) : null;
}

function differenceText(check: FigureCheck): string {
  if (check.band === "matches") return "within our margin for rounding";
  const percent = `${(Math.abs(check.share) * 100).toFixed(1)}%`;
  return `${money(Math.abs(check.difference))} ${check.difference < 0 ? "lower" : "higher"} (${percent})`;
}

const GROSS_MESSAGES: Record<FigureCheck["band"], string> = {
  matches: "Matches our estimate. The umbrella’s costs look as expected.",
  lower: "A little lower than our estimate. Common reasons: a higher margin than you entered, the Apprenticeship Levy, or employer pension worked out on all your pay rather than qualifying earnings. Check each deduction against your Key Information Document.",
  "much-lower": "Much lower than our estimate. Ask the umbrella to list every deduction it takes from your assignment rate: your Key Information Document must show them. A low gross pay can also mean part of your pay is being paid outside your payslip.",
  higher: "Higher than our estimate. Check that the margin, levy and pension settings above match your Key Information Document.",
  "much-higher": "Much higher than our estimate. Check that the margin, levy and pension settings above match your Key Information Document. If they do, ask the umbrella how its employer costs are being paid."
};

const NET_MESSAGES: Record<FigureCheck["band"], string> = {
  matches: "Matches our estimate.",
  higher: "Higher than our estimate. Check that your tax code, pension and student loan settings match your payslip.",
  "much-higher": "Much higher than our estimate. Take-home above what the tax rules allow is the main warning sign HMRC tells contractors to watch for. It doesn’t prove anything is wrong: check your settings match, then read HMRC’s guidance below before you sign.",
  lower: "Lower than our estimate. Check your tax code (an emergency code takes more tax), student loan, pension contribution, and whether holiday pay is being held back.",
  "much-lower": "Much lower than our estimate. Check your tax code, student loan and pension settings, then ask the umbrella to explain each deduction."
};

export function QuoteCheck({ estimatedGross, estimatedNet, weeksInPeriod, periodLabel }: { estimatedGross: number; estimatedNet: number; weeksInPeriod: number; periodLabel: string }) {
  const [gross, setGross] = useState("");
  const [net, setNet] = useState("");
  const grossId = useId();
  const netId = useId();
  const check = checkQuote({ estimatedGross, estimatedNet, weeksInPeriod, quotedGross: parsePounds(gross), quotedNet: parsePounds(net) });
  const hasAny = check.gross !== null || check.net !== null;
  const needsGuidance = check.splitPayPattern || [check.gross, check.net].some(item => item && item.band !== "matches");

  return (
    <section className="quote-check-panel" id="quote-check" aria-labelledby="quote-check-heading">
      <span className="section-kicker">CHECK YOUR UMBRELLA’S FIGURES</span>
      <h2 id="quote-check-heading">Does your umbrella’s quote add up?</h2>
      <p className="quote-check-intro">
        Enter the figures from your Key Information Document or payslip for one {periodLabel} of work, with the same day rate, days and settings as above. We compare them with this estimate. Nothing you type here is saved or sent.
      </p>
      <div className="quote-check-fields">
        <div className="field">
          <label className="field-label" htmlFor={grossId}>Gross pay they quote for the {periodLabel}</label>
          <div className="input-with-prefix"><span aria-hidden="true">£</span><input id={grossId} aria-describedby={`${grossId}-hint`} inputMode="decimal" type="number" min="0.01" step="0.01" value={gross} onChange={e => setGross(e.target.value)} /></div>
          <span className="field-hint" id={`${grossId}-hint`}>Your pay before Income Tax and National Insurance. Our estimate: {money(estimatedGross)}.</span>
        </div>
        <div className="field">
          <label className="field-label" htmlFor={netId}>Total take-home they quote for the {periodLabel}</label>
          <div className="input-with-prefix"><span aria-hidden="true">£</span><input id={netId} aria-describedby={`${netId}-hint`} inputMode="decimal" type="number" min="0.01" step="0.01" value={net} onChange={e => setNet(e.target.value)} /></div>
          <span className="field-hint" id={`${netId}-hint`}>Include any other payment from the umbrella outside your payslip. Our estimate: {money(estimatedNet)}.</span>
        </div>
      </div>
      <div className="quote-check-results" aria-live="polite">
        {check.splitPayPattern ? (
          <p className="quote-check-alert">
            <strong>Low gross pay with normal or higher take-home</strong> is the pattern HMRC describes in disguised remuneration schemes: part of your pay is paid outside PAYE without tax, and you can be asked to pay that tax later. Read HMRC’s guidance below before you sign.
          </p>
        ) : null}
        {check.gross ? (
          <p className={`quote-check-result is-${check.gross.band}`}>
            <strong>Gross pay: {differenceText(check.gross)}.</strong> {GROSS_MESSAGES[check.gross.band]}
          </p>
        ) : null}
        {check.net ? (
          <p className={`quote-check-result is-${check.net.band}`}>
            <strong>Take-home: {differenceText(check.net)}.</strong> {NET_MESSAGES[check.net.band]}
          </p>
        ) : null}
      </div>
      {hasAny && needsGuidance ? (
        <ul className="quote-check-links">
          {QUOTE_CHECK_LINKS.map(link => <li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}
        </ul>
      ) : null}
      <p className="quote-check-note">This checks the numbers, not the company: it can’t tell you whether an umbrella is compliant, and a difference can have an innocent explanation.</p>
    </section>
  );
}
