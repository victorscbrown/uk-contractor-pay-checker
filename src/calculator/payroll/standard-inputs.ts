import type { PayFrequency } from "./paye-income-tax";

/** Weeks in each pay period, used to turn a day rate into one period's assignment income. */
export const WEEKS_PER_PERIOD: Record<PayFrequency, number> = {
  weekly: 1,
  fortnightly: 2,
  "four-weekly": 4,
  monthly: 52 / 12
};

/** 2026/27 employer secondary threshold per pay period, in pounds (£5,000 a year). */
export const EMPLOYER_NI_THRESHOLDS: Record<PayFrequency, number> = {
  weekly: 96,
  fortnightly: 193,
  "four-weekly": 385,
  monthly: 417
};

export const EMPLOYER_NI_RATE = 15;
