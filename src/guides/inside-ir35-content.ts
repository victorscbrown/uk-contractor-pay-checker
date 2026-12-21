import { SITE_URL, TAX_YEAR } from "../siteCopy";

export const INSIDE_IR35_PATH = "/inside-ir35/";
export const INSIDE_IR35_URL = `${SITE_URL.replace(/\/$/, "")}${INSIDE_IR35_PATH}`;

/** Change this when the page's content is reviewed or changed. */
export const INSIDE_IR35_UPDATED = "2026-12-21";
export const INSIDE_IR35_PUBLISHED = "2026-12-21";

export const INSIDE_IR35_TITLE = `What Does Inside IR35 Mean? Take-Home Pay ${TAX_YEAR}`;
export const INSIDE_IR35_DESCRIPTION = `What inside IR35 means for contractors, who decides, and what you take home through an umbrella at £300 to £600 a day in ${TAX_YEAR}, from GOV.UK rules.`;
export const INSIDE_IR35_HEADING = "What does inside IR35 mean?";
export const INSIDE_IR35_BREADCRUMB = "What inside IR35 means";

/** Day rates shown in the table. */
export const INSIDE_IR35_DAY_RATES = [300, 400, 500, 600] as const;
export const INSIDE_IR35_EXAMPLE_RATE = 500;

export interface Source {
  title: string;
  url: string;
}

export const INSIDE_IR35_SOURCES: Source[] = [
  { title: "Understanding off-payroll working (IR35)", url: "https://www.gov.uk/guidance/understanding-off-payroll-working-ir35" },
  {
    title: "Off-payroll working for intermediaries and contractors providing services to the public sector or medium and large clients",
    url: "https://www.gov.uk/guidance/off-payroll-working-for-intermediaries-and-contractors-providing-services-to-the-public-sector-or-medium-and-large-clients-in-the-private-sector"
  },
  { title: "Off-payroll working for clients", url: "https://www.gov.uk/guidance/off-payroll-working-for-clients" },
  { title: "HMRC manual ESM10006A: size thresholds from 6 April 2025", url: "https://www.gov.uk/hmrc-internal-manuals/employment-status-manual/esm10006a" },
  {
    title: "Factsheet for contractors: off-payroll working rules (IR35)",
    url: "https://www.gov.uk/government/publications/off-payroll-working-rules-communication-resources/factsheet-for-contractors-changes-to-off-payroll-working-rules-ir35"
  },
  { title: "Working through an umbrella company", url: "https://www.gov.uk/guidance/working-through-an-umbrella-company" },
  {
    title: "PAYE rules for labour supply chains that include umbrella companies from 6 April 2026",
    url: "https://www.gov.uk/guidance/paye-rules-for-labour-supply-chains-that-include-umbrella-companies-from-6-april-2026"
  },
  { title: "Check employment status for tax (CEST)", url: "https://www.gov.uk/employment-status-indicator" }
];

/** The FAQ, with the £500 example filled from the calculation engine. */
export function insideIr35Faq(example: { month: string; year: string }): ReadonlyArray<{ question: string; answer: string }> {
  return [
    {
      question: "Who decides if my contract is inside IR35?",
      answer:
        "For public sector clients and medium or large private sector clients, the client decides and must give you a status determination statement with its reasons. For a small private sector client, or one based wholly overseas, your own limited company decides. The decision is made contract by contract, so one role can be inside IR35 and the next outside."
    },
    {
      question: "Can I disagree with an inside IR35 decision?",
      answer:
        "Yes. Write to the client explaining why you think its determination is wrong, with any evidence. The client must reply within 45 days, either keeping its decision with reasons or withdrawing it. While it considers your case, tax carries on being deducted in line with the original decision."
    },
    {
      question: "Does inside IR35 make me an employee of the client?",
      answer:
        "No. Inside IR35 is a decision about tax. HMRC’s factsheet for contractors says it does not mean you are entitled to statutory payments or employment rights from the client or the agency that pays you. Through an umbrella, the umbrella is your employer."
    },
    {
      question: "Can I keep using my limited company inside IR35?",
      answer:
        "You can, but the fee-payer (usually the agency) deducts Income Tax and National Insurance from your fees before they reach your company, so the usual limited company tax advantages don’t apply. Many contractors switch to an umbrella company or the agency’s own payroll instead. An accountant can tell you which works out better for you."
    },
    {
      question: "How much will I take home inside IR35 at £500 a day?",
      answer:
        `Through an umbrella with a £20 weekly margin, the standard 1257L tax code and a 5% workplace pension, about ${example.month} for a full working month, or ${example.year} over a year of 46 weeks’ work. Use the calculator for your own margin, tax code, pension and weeks.`
    }
  ];
}
