import { TAX_YEAR } from "./siteCopy";

/** The FAQ shown on the page. The FAQPage structured data is built from the same list. */
export const FAQ_ITEMS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: "Why is my gross pay lower than my day rate?",
    answer:
      "Your agency pays your day rate to the umbrella company as assignment income. Before your gross pay is set, the umbrella takes out its own costs as your employer: its margin, employer’s National Insurance, the Apprenticeship Levy share (usually 0.5%) and the 3% employer pension contribution. What is left is your gross employment pay, and Income Tax, employee National Insurance and your own pension come out of that.",
  },
  {
    question: "What is the umbrella margin?",
    answer:
      "It is the umbrella company’s fee for employing you and running your payroll, usually a fixed amount a week or a month taken from your assignment income. Choose your umbrella from the list to fill in its published example margin, or type the figure from your Key Information Document.",
  },
  {
    question: "Why does employer’s National Insurance come out of my rate?",
    answer:
      "Inside IR35 through an umbrella, the umbrella is your employer, so it has to pay employer’s National Insurance. It pays it from the assignment income your agency sends, which lowers your gross pay even though it is not shown as a deduction on your payslip. The calculator shows it under “How your assignment rate is used”.",
  },
  {
    question: "How is Income Tax worked out?",
    answer:
      `The calculator applies ${TAX_YEAR} PAYE rules to your tax code (1257L unless you change it) using the bands for England, Wales and Northern Ireland or for Scotland. By default it treats each payday on its own, which for a steady contract gives the same tax over a full year. K codes, M, N and T suffixes and Scottish SD0/SD1 codes are not supported.`,
  },
  {
    question: "Why is the yearly figure lower than 12 months’ pay?",
    answer:
      "Contractors aren’t paid for holiday, bank holidays or gaps between contracts, so the yearly figure counts only the weeks you work: 46 by default, about 230 days at 5 days a week. Change “Weeks worked per year” to match your plans, or use 52 if you’re paid every week. Tax is worked out for the whole year, so tax-free allowance for weeks off isn’t lost. Above £100,000 the allowance shrinks by £1 for every £2, and the yearly figure includes that extra tax.",
  },
  {
    question: "Is the workplace pension included?",
    answer:
      "Yes, it is on by default, as auto-enrolment requires: 5% from you and 3% from the employer, both worked out on qualifying earnings (£6,240 to £50,270 a year). Inside an umbrella the 3% employer share is funded from your assignment rate. You can change the rates or turn the pension off under Your settings.",
  },
  {
    question: "Does it include holiday pay?",
    answer:
      "Not by default. If you are an eligible irregular-hours or part-year worker, open Your settings, turn on “Include statutory holiday-pay treatment” and choose rolled-up holiday pay or holiday pay accrued and paid when leave is taken.",
  },
  {
    question: "How can I check my umbrella’s Key Information Document or payslip?",
    answer:
      "Calculate with the same day rate, days, margin and settings, then enter the gross pay and total take-home it shows under “Does your umbrella’s quote add up?”. Gross pay much lower than the estimate, or take-home well above it, are warning signs HMRC describes. The check compares numbers only: it can’t tell you whether an umbrella is compliant.",
  },
  {
    question: "Is my information saved or sent anywhere?",
    answer:
      "No. The calculation runs in your browser and nothing you enter is sent to our servers. Your details stay on this device for 10 minutes after you stop using the page, so a screenshot or switching apps does not lose them. Start again clears them sooner.",
  },
  {
    question: "How accurate is the estimate?",
    answer:
      `It follows the published ${TAX_YEAR} rules and is tested against hundreds of payroll scenarios, but it is an illustration, not a payslip. Your umbrella’s pay dates, a special tax code or terms in your contract can change the result, so check it against your umbrella’s Key Information Document.`,
  },
];
