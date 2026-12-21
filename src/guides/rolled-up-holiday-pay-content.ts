import { SITE_URL } from "../siteCopy";
import type { GuideMeta } from "./guide-structured-data";
import type { GuideSource } from "./guide-kit";

export const ROLLED_UP_PATH = "/rolled-up-holiday-pay/";

export const ROLLED_UP_META: GuideMeta = {
  url: `${SITE_URL.replace(/\/$/, "")}${ROLLED_UP_PATH}`,
  headline: "Rolled-up holiday pay explained",
  description: "What rolled-up holiday pay is, who it is allowed for and why it is 12.07%, with worked examples for hourly pay and an umbrella payslip. Checked against GOV.UK.",
  breadcrumb: "Rolled-up holiday pay",
  published: "2026-12-21",
  updated: "2026-12-21"
};

export const ROLLED_UP_TITLE = "Rolled-Up Holiday Pay Explained: 12.07% With Examples";

/** Hourly rates for the comparison table, for a 37.5-hour week. */
export const ROLLED_UP_HOURLY_RATES = [15, 20, 30, 50] as const;
export const ROLLED_UP_WEEK_HOURS = 37.5;
/** Day rate for the umbrella payslip example. */
export const ROLLED_UP_EXAMPLE_DAY_RATE = 500;

export const ROLLED_UP_SOURCES: GuideSource[] = [
  {
    title: "Holiday pay and entitlement reforms from 1 January 2024",
    url: "https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024",
    publisher: "GOV.UK"
  },
  { title: "Holiday entitlement: holiday pay", url: "https://www.gov.uk/holiday-entitlement-rights/holiday-pay", publisher: "GOV.UK" },
  { title: "Holiday entitlement: the basics", url: "https://www.gov.uk/holiday-entitlement-rights/holiday-pay-the-basics", publisher: "GOV.UK" },
  { title: "Rolled-up holiday pay: irregular hours and part-year workers", url: "https://www.acas.org.uk/irregular-hours-and-part-year-workers/rolled-up-holiday-pay", publisher: "Acas" },
  { title: "Working through an umbrella company", url: "https://www.gov.uk/guidance/working-through-an-umbrella-company", publisher: "GOV.UK" },
  { title: "Holiday pay", url: "https://www.litrg.org.uk/working/employment-status/employment-rights/holiday-pay", publisher: "Low Incomes Tax Reform Group" },
  { title: "Employment Rights Act 2025 changes from 6 April 2026", url: "https://cms.law/en/gbr/legal-updates/employment-rights-act-2025-changes-from-6-april-2026", publisher: "CMS" }
];

export function rolledUpFaq(example: { holidayShare: string; setAside: string }): ReadonlyArray<{ question: string; answer: string }> {
  return [
    {
      question: "Is rolled-up holiday pay legal?",
      answer:
        "Yes, for irregular-hours and part-year workers, in leave years that start on or after 1 April 2024. It must be paid with your pay for work and shown as a separate item on your payslip. For workers on regular hours, full-time or part-time, an employer can’t build holiday pay into the hourly rate."
    },
    {
      question: "Why is rolled-up holiday pay 12.07%?",
      answer:
        "Statutory holiday is 5.6 weeks a year, which leaves 46.4 weeks of work. 5.6 divided by 46.4 is 12.07%, so adding 12.07% to the pay for each working week builds up a full year’s holiday pay by the end of the year."
    },
    {
      question: "Do I get paid when I take holiday if mine is rolled up?",
      answer:
        "No. You have already been paid for it, a little at a time, on each payday. When you take a week off you get nothing for that week, so set some of each payday aside. Your employer must still let you take your holiday and should encourage you to."
    },
    {
      question: "Can an umbrella company pay rolled-up holiday pay?",
      answer:
        `Yes, if you count as an irregular-hours or part-year worker. GOV.UK says an umbrella may either add rolled-up holiday pay to every payslip or pay you when you take leave, based on your earnings over the previous 52 weeks. The holiday pay comes out of your assignment rate, so it is part of your gross pay, not extra: at £500 a day about ${example.holidayShare} of each month’s gross pay is holiday pay, and about ${example.setAside} of take-home a month is worth setting aside.`
    },
    {
      question: "Is rolled-up holiday pay taxed?",
      answer:
        "Yes. It is part of your gross pay, so Income Tax and National Insurance are worked out on it like the rest of your pay."
    }
  ];
}
