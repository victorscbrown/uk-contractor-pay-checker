import { Faq } from "./Faq";
import { HERO_EYEBROW, HERO_HEADING, TAX_YEAR } from "./siteCopy";
import { Children, cloneElement, isValidElement, useEffect, useId, useMemo, useRef, useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { poundsToPence, penceToPounds } from "./calculator/money";
import { reconcileAssignment } from "./calculator/assignment/reconcile";
import type { AssignmentCostInput } from "./calculator/assignment/types";
import { estimateEmployeePension, qualifyingEarningsBand, type PensionTaxReliefMethod } from "./calculator/payroll/employee-pension";
import { calculateUmbrellaTakeHome, type UmbrellaTakeHomeResult } from "./calculator/payroll/umbrella-take-home";
import { DEFAULT_WEEKS_WORKED, projectAnnualTakeHome, type AnnualProjection } from "./calculator/payroll/annual-projection";
import type { PayFrequency, PayeBasis } from "./calculator/payroll/paye-income-tax";
import type { StudentLoanPlan } from "./calculator/payroll/student-loans";
import type { TaxJurisdiction } from "./calculator/tax/income-tax";
import { calculateHolidayPayAverage, type HolidayPayReferenceWeek } from "./calculator/payroll/holiday-pay-average";
import { calculateRolledUpHolidayPayPence } from "./calculator/payroll/holiday-pay";
import { parseHolidayReferenceCsv } from "./calculator/payroll/holiday-reference-csv";

const WEEKS_PER_PERIOD: Record<PayFrequency, number> = {
  weekly: 1,
  fortnightly: 2,
  "four-weekly": 4,
  monthly: 52 / 12
};

const EMPLOYER_NI_THRESHOLDS: Record<PayFrequency, number> = {
  weekly: 96,
  fortnightly: 193,
  "four-weekly": 385,
  monthly: 417
};

type UmbrellaProvider = {
  id: string;
  name: string;
  weeklyMargin: number | null;
  note?: string;
};

type ComparisonSnapshot = {
  dayRate: number;
  daysPerWeek: number;
  /** Absent on estimates saved before weeks worked per year was added. */
  weeksPerYear?: number;
  weeklyMargin: number;
  provider: string;
  frequency: PayFrequency;
  taxCode: string;
  jurisdiction: TaxJurisdiction;
};

type ComparisonScenario = ComparisonSnapshot & {
  id: string;
  netTakeHomePay: number;
  grossEmploymentPay: number;
  incomeTax: number;
  employeeNi: number;
  totalEmployeeDeductions: number;
  umbrellaMargin: number;
  /** Absent on estimates saved before the yearly projection was added. */
  annualNetTakeHomePay?: number;
};

// Published weekly margins shown in Morgan McKinley's umbrella Key Information
// Document. These are agency-specific examples, not guaranteed quotes for every
// worker or agency arrangement. Source checked 13 December 2026:
// https://www.morganmckinley.com/uk/legal/umbrella-key-information-document
const FREQUENCY_NAMES: Record<PayFrequency, string> = {
  weekly: "Weekly",
  fortnightly: "Fortnightly",
  "four-weekly": "Every four weeks",
  monthly: "Monthly"
};

const JURISDICTION_NAMES: Record<TaxJurisdiction, string> = {
  england: "England",
  wales: "Wales",
  scotland: "Scotland",
  "northern-ireland": "Northern Ireland"
};

const STUDENT_LOAN_NAMES: Record<StudentLoanPlan, string> = {
  "plan-1": "Plan 1",
  "plan-2": "Plan 2",
  "plan-4": "Plan 4",
  "plan-5": "Plan 5"
};

const UMBRELLA_PROVIDERS: UmbrellaProvider[] = [
  { id: "brookson", name: "Brookson Solutions", weeklyMargin: 18 },
  { id: "giant", name: "Giant Professional", weeklyMargin: 18, note: "Standard package; optional upgraded packages cost more." },
  { id: "workwell", name: "Workwell", weeklyMargin: 15 },
  { id: "nasa", name: "NASA Umbrella", weeklyMargin: 14.5 },
  { id: "paystream", name: "Paystream", weeklyMargin: 15, note: "Optional add-on services may cost extra." },
  { id: "ics", name: "ICS Umbrella", weeklyMargin: 15 },
  { id: "parasol", name: "Parasol", weeklyMargin: null, note: "Its published Key Information Document contains conflicting weekly figures (£20 in the terms section and £17.50 in the example), so no amount is pre-filled." },
  { id: "smartwork", name: "Smartwork", weeklyMargin: 15, note: "Optional SIPP/pension services may cost extra." },
  { id: "umbrella-co-uk", name: "Umbrella.co.uk", weeklyMargin: 15 },
  { id: "other", name: "Other / not listed", weeklyMargin: null },
  { id: "unsure", name: "I don't know — use an illustrative estimate", weeklyMargin: 20, note: "£20 per week is an illustrative assumption, not a provider quote." }
];

const TAX_PERIODS: Record<PayFrequency, number> = {
  weekly: 52,
  fortnightly: 26,
  "four-weekly": 13,
  monthly: 12
};

function money(valueInPence: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 2
  }).format(penceToPounds(valueInPence));
}

function numberFrom(value: string, label: string, min = 0, max = Number.POSITIVE_INFINITY): number {
  if (value.trim() === "") throw new RangeError(`${label} is required.`);
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    throw new RangeError(`${label} must be between ${min} and ${max === Number.POSITIVE_INFINITY ? "a valid amount" : max}.`);
  }
  return parsed;
}

function Field({ label, hint, wide, children }: { label: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  const controlId = useId();
  const hintId = useId();

  function attachControl(node: React.ReactNode): React.ReactNode {
    return Children.map(node, child => {
      if (!isValidElement(child)) return child;
      if (child.type === "input" || child.type === "select" || child.type === "textarea") {
        return cloneElement(child as React.ReactElement<Record<string, unknown>>, {
          id: controlId,
          ...(hint ? { "aria-describedby": hintId } : {})
        });
      }
      const element = child as React.ReactElement<{ children?: React.ReactNode }>;
      return cloneElement(element, undefined, attachControl(element.props.children));
    });
  }

  return (
    <div className={wide ? "field field-wide" : "field"}>
      <label className="field-label" htmlFor={controlId}>{label}</label>
      {attachControl(children)}
      {hint ? <span className="field-hint" id={hintId}>{hint}</span> : null}
    </div>
  );
}

const RECOVERY_TTL_MS = 10 * 60 * 1000;
const RECOVERY_STORAGE_PREFIX = "ukcpc:v2:";
const RECOVERY_ACTIVITY_KEY = `${RECOVERY_STORAGE_PREFIX}lastActivityAt`;

function clearRecoveryStorage(): void {
  try {
    for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith(RECOVERY_STORAGE_PREFIX)) window.localStorage.removeItem(key);
    }
  } catch {
    // Storage restrictions must not interrupt calculator use.
  }
}

function getRecoveryLastActivityAt(): number {
  try {
    const stored = window.localStorage.getItem(RECOVERY_ACTIVITY_KEY);
    if (stored !== null) {
      const timestamp = Number(stored);
      if (Number.isFinite(timestamp) && timestamp > 0) return timestamp;
    }

    // One-time migration for values written before the persistent activity clock existed.
    let earliestExpiry: number | null = null;
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (!key?.startsWith(RECOVERY_STORAGE_PREFIX) || key === RECOVERY_ACTIVITY_KEY) continue;
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const record = JSON.parse(raw) as { expiresAt?: number };
      if (typeof record.expiresAt === "number") {
        earliestExpiry = earliestExpiry === null ? record.expiresAt : Math.min(earliestExpiry, record.expiresAt);
      }
    }
    const migratedTimestamp = earliestExpiry === null ? Date.now() : earliestExpiry - RECOVERY_TTL_MS;
    window.localStorage.setItem(RECOVERY_ACTIVITY_KEY, String(migratedTimestamp));
    return migratedTimestamp;
  } catch {
    return Date.now();
  }
}

function enforceRecoveryExpiry(): number {
  const lastActivityAt = getRecoveryLastActivityAt();
  if (Date.now() - lastActivityAt >= RECOVERY_TTL_MS) {
    clearRecoveryStorage();
    return Date.now();
  }
  return lastActivityAt;
}

function refreshRecoveryExpiry(lastActivityAt: number): void {
  const expiresAt = lastActivityAt + RECOVERY_TTL_MS;
  try {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (!key?.startsWith(RECOVERY_STORAGE_PREFIX) || key === RECOVERY_ACTIVITY_KEY) continue;
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const record = JSON.parse(raw) as { value?: unknown; expiresAt?: number };
      if ("value" in record) {
        window.localStorage.setItem(key, JSON.stringify({ ...record, expiresAt }));
      }
    }
  } catch {
    // Storage restrictions must not interrupt calculator use.
  }
}

/** True when unexpired details from an earlier visit (a day rate or saved comparisons) are on this device. */
function hasRestorableRecovery(): boolean {
  enforceRecoveryExpiry();
  try {
    for (const key of ["dayRate", "comparisonScenarios"]) {
      const raw = window.localStorage.getItem(`${RECOVERY_STORAGE_PREFIX}${key}`);
      if (!raw) continue;
      const record = JSON.parse(raw) as { value?: unknown; expiresAt?: number };
      const value = record.value;
      const present = Array.isArray(value) ? value.length > 0 : typeof value === "string" ? value.trim() !== "" : false;
      if (present && typeof record.expiresAt === "number" && record.expiresAt > Date.now()) return true;
    }
  } catch {
    // Storage restrictions must not interrupt calculator use.
  }
  return false;
}

function useSessionState<T>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {
  const storageKey = `ukcpc:v2:${key}`;
  const [value, setValue] = useState<T>(() => {
    enforceRecoveryExpiry();
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved !== null) {
        const record = JSON.parse(saved) as { value?: T; expiresAt?: number };
        if (typeof record.expiresAt === "number" && record.expiresAt > Date.now() && "value" in record) {
          return record.value as T;
        }
        window.localStorage.removeItem(storageKey);
      }

      // Migrate values saved by the previous tab-scoped recovery implementation.
      const legacy = window.sessionStorage.getItem(`ukcpc:${key}`);
      if (legacy !== null) {
        const migrated = JSON.parse(legacy) as T;
        window.localStorage.setItem(storageKey, JSON.stringify({ value: migrated, expiresAt: Date.now() + RECOVERY_TTL_MS }));
        window.sessionStorage.removeItem(`ukcpc:${key}`);
        return migrated;
      }
    } catch {
      // Storage restrictions or malformed data must not stop the calculator.
    }
    return initialValue;
  });
  useEffect(() => {
    try {
      // Do not recreate an empty comparison record immediately after expiry has cleared it.
      if (key === "comparisonScenarios" && Array.isArray(value) && value.length === 0) {
        window.localStorage.removeItem(storageKey);
      } else {
        window.localStorage.setItem(storageKey, JSON.stringify({ value, expiresAt: enforceRecoveryExpiry() + RECOVERY_TTL_MS }));
      }
      window.sessionStorage.removeItem(`ukcpc:${key}`);
    } catch {
      // Storage restrictions must not stop the calculator.
    }
  }, [key, storageKey, value]);
  return [value, setValue];
}

function App() {
  // Read before any saved value is loaded, so the notice reflects what this visit restored.
  const [restoredFromDevice, setRestoredFromDevice] = useState(hasRestorableRecovery);
  const [dayRate, setDayRate] = useSessionState("dayRate", (""));
  const [daysPerWeek, setDaysPerWeek] = useSessionState("daysPerWeek", ("5"));
  const [weeksPerYear, setWeeksPerYear] = useSessionState("weeksPerYear", String(DEFAULT_WEEKS_WORKED));
  const [umbrellaMarginPerWeek, setUmbrellaMarginPerWeek] = useSessionState("umbrellaMarginPerWeek", (""));
  const [umbrellaProvider, setUmbrellaProvider] = useSessionState("umbrellaProvider", (""));
  const [frequency, setFrequency] = useSessionState<PayFrequency>("frequency", "monthly");
  const [jurisdiction, setJurisdiction] = useSessionState<TaxJurisdiction>("jurisdiction", "england");
  const [taxCode, setTaxCode] = useSessionState("taxCode", ("1257L"));
  const [payeBasis, setPayeBasis] = useSessionState<PayeBasis>("payeBasis", "non-cumulative");
  const [periodNumber, setPeriodNumber] = useSessionState("periodNumber", ("1"));
  const [grossPayToDate, setGrossPayToDate] = useSessionState("grossPayToDate", (""));
  const [taxPaidToDate, setTaxPaidToDate] = useSessionState("taxPaidToDate", (""));
  const [pensionGrossToDate, setPensionGrossToDate] = useSessionState("pensionGrossToDate", (""));
  const [studentLoanPlan, setStudentLoanPlan] = useSessionState<StudentLoanPlan | "none">("studentLoanPlan", "none");
  const [postgraduateLoan, setPostgraduateLoan] = useSessionState("postgraduateLoan", (false));
  const [pensionEnabled, setPensionEnabled] = useSessionState("workplacePensionEnabled", (true));
  const [employeePensionRate, setEmployeePensionRate] = useSessionState("employeePensionRate", ("5"));
  const [pensionMethod, setPensionMethod] = useSessionState<PensionTaxReliefMethod>("pensionMethod", "relief-at-source");
  const [employerPensionRate, setEmployerPensionRate] = useSessionState("employerPensionRate", ("3"));
  const [levyRate, setLevyRate] = useSessionState("levyRate", ("0.5"));
  const [shareNotice, setShareNotice] = useState("");
  const [holidayEnabled, setHolidayEnabled] = useSessionState("holidayEnabled", (false));
  const [holidayWorker, setHolidayWorker] = useSessionState<"irregular-hours" | "part-year">("holidayWorker", "irregular-hours");
  const [holidayTreatment, setHolidayTreatment] = useSessionState<"accrue-and-pay-when-taken" | "rolled-up">("holidayTreatment", "accrue-and-pay-when-taken");
  const [leaveYearStart, setLeaveYearStart] = useSessionState("leaveYearStart", ("2026-04-06"));
  const [hoursWorked, setHoursWorked] = useSessionState("hoursWorked", ("40"));
  const [currentHourlyRate, setCurrentHourlyRate] = useSessionState("currentHourlyRate", (""));
  const [holidayStartDate, setHolidayStartDate] = useSessionState("holidayStartDate", (""));
  const [holidayWeekEndingDay, setHolidayWeekEndingDay] = useSessionState("holidayWeekEndingDay", ("6"));
  const [holidayHoursTaken, setHolidayHoursTaken] = useSessionState("holidayHoursTaken", ("0"));
  const [openingHolidayBalance, setOpeningHolidayBalance] = useSessionState("openingHolidayBalance", ("0"));
  const [openingTotalHolidayAccrued, setOpeningTotalHolidayAccrued] = useSessionState("openingTotalHolidayAccrued", ("0"));
  const [statutoryHolidayCapHours, setStatutoryHolidayCapHours] = useSessionState("statutoryHolidayCapHours", (""));
  const [holidayReferenceCsv, setHolidayReferenceCsv] = useSessionState("holidayReferenceCsv", (""));
  const [result, setResult] = useSessionState<UmbrellaTakeHomeResult | null>("result", null);
  const [comparisonSnapshot, setComparisonSnapshot] = useSessionState<ComparisonSnapshot | null>("comparisonSnapshot", null);
  // Any form change clears the result, so the current inputs are the ones it was calculated from.
  const annual: AnnualProjection | null = useMemo(() => {
    if (!result) return null;
    try {
      return projectAnnualTakeHome({ period: result, frequency, weeksWorked: Number(weeksPerYear), taxCode: taxCode.trim(), jurisdiction });
    } catch {
      return null;
    }
  }, [result, frequency, weeksPerYear, taxCode, jurisdiction]);
  const [comparisonScenarios, setComparisonScenarios] = useSessionState<ComparisonScenario[]>("comparisonScenarios", []);
  const [error, setError] = useState<string | null>(null);
  const resultPanelRef = useRef<HTMLElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (!result) return;
    const panel = resultPanelRef.current;
    if (!panel) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, [result]);

  useEffect(() => {
    if (!error) return;
    errorRef.current?.focus();
  }, [error]);

  useEffect(() => {
    let expiryTimer = 0;
    let lastActivityAt = enforceRecoveryExpiry();

    const clearExpiredRecovery = () => {
      clearRecoveryStorage();
      window.location.reload();
    };

    const scheduleExpiry = () => {
      window.clearTimeout(expiryTimer);
      const remaining = RECOVERY_TTL_MS - (Date.now() - lastActivityAt);
      if (remaining <= 0) {
        clearExpiredRecovery();
        return;
      }
      expiryTimer = window.setTimeout(clearExpiredRecovery, remaining);
    };

    const recordActivity = () => {
      lastActivityAt = Date.now();
      try {
        window.localStorage.setItem(RECOVERY_ACTIVITY_KEY, String(lastActivityAt));
      } catch {
        // Storage restrictions must not interrupt calculator use.
      }
      refreshRecoveryExpiry(lastActivityAt);
      scheduleExpiry();
    };

    const checkAfterResume = () => {
      if (document.visibilityState === "visible") {
        lastActivityAt = enforceRecoveryExpiry();
        scheduleExpiry();
      }
    };

    scheduleExpiry();
    const activityEvents: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "input", "change", "touchstart"];
    activityEvents.forEach(eventName => window.addEventListener(eventName, recordActivity, true));
    document.addEventListener("visibilitychange", checkAfterResume);
    window.addEventListener("pageshow", checkAfterResume);

    return () => {
      window.clearTimeout(expiryTimer);
      activityEvents.forEach(eventName => window.removeEventListener(eventName, recordActivity, true));
      document.removeEventListener("visibilitychange", checkAfterResume);
      window.removeEventListener("pageshow", checkAfterResume);
    };
  }, []);

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setShareNotice("");
    try {
      if (holidayEnabled && jurisdiction === "northern-ireland") {
        throw new RangeError("Holiday-pay estimates are not available for Northern Ireland. The current estimator covers England, Scotland and Wales only; turn off holiday-pay treatment to calculate take-home without a holiday-pay estimate.");
      }
      const rate = numberFrom(dayRate, "Day rate", 0.01);
      const days = numberFrom(daysPerWeek, "Days worked per week", 0.1, 7);
      const weeksWorked = numberFrom(weeksPerYear, "Weeks worked per year", 1, 52);
      if (!Number.isInteger(weeksWorked)) throw new RangeError("Weeks worked per year must be a whole number from 1 to 52.");
      const weeklyMargin = numberFrom(umbrellaMarginPerWeek, "Umbrella margin per week");
      // Auto-enrolment: employee and employer contributions start and stop together.
      const employerPension = pensionEnabled ? numberFrom(employerPensionRate, "Employer pension rate", 0, 100) : 0;
      const levy = numberFrom(levyRate, "Apprenticeship Levy allocation", 0, 0.5);
      const employeeRate = numberFrom(employeePensionRate, "Employee pension rate", 0, 100);
      const period = numberFrom(periodNumber, "Pay period number", 1, TAX_PERIODS[frequency]);
      if (!Number.isInteger(period)) throw new RangeError("Pay period number must be a whole number.");

      const weeks = WEEKS_PER_PERIOD[frequency];
      const assignmentInput: AssignmentCostInput = {
        assignmentIncome: poundsToPence(rate * days * weeks),
        umbrellaMargin: poundsToPence(weeklyMargin * weeks),
        employerNiThreshold: poundsToPence(EMPLOYER_NI_THRESHOLDS[frequency]),
        employerNiRate: 15,
        apprenticeshipLevyRate: levy,
        employerPensionRate: employerPension,
        employerPensionQualifyingEarnings: qualifyingEarningsBand(frequency)
      };
      const assignmentPreview = reconcileAssignment(assignmentInput);
      const payroll: {
        frequency: PayFrequency;
        periodNumber: number;
        jurisdiction: TaxJurisdiction;
        taxCode: string;
        payeBasis: PayeBasis;
        grossPayToDate?: number;
        taxPaidToDate?: number;
        pensionGrossContributionToDate?: number;
        studentLoanPlan?: StudentLoanPlan;
        postgraduateLoan?: boolean;
        pension?: { employeeRatePercent: number; taxReliefMethod: PensionTaxReliefMethod };
      } = {
        frequency,
        periodNumber: period,
        jurisdiction,
        taxCode: taxCode.trim(),
        payeBasis
      };

      if (studentLoanPlan !== "none") payroll.studentLoanPlan = studentLoanPlan;
      if (postgraduateLoan) payroll.postgraduateLoan = true;
      if (pensionEnabled) {
        payroll.pension = {
          employeeRatePercent: employeeRate,
          taxReliefMethod: pensionMethod
        };
      }

      if (payeBasis === "cumulative") {
        if (period === 1) {
          payroll.grossPayToDate = assignmentPreview.grossEmploymentPay;
          payroll.taxPaidToDate = 0;
          if (pensionEnabled && pensionMethod === "net-pay") {
            const previewPension = estimateEmployeePension({
              pensionablePay: assignmentPreview.grossEmploymentPay,
              frequency,
              employeeRatePercent: employeeRate,
              employerRatePercent: 0,
              taxReliefMethod: pensionMethod
            });
            payroll.pensionGrossContributionToDate = previewPension.grossEmployeeContribution;
          }
        } else {
          payroll.grossPayToDate = poundsToPence(numberFrom(grossPayToDate, "Gross employment pay on your previous payslip", 0)) + assignmentPreview.grossEmploymentPay;
          payroll.taxPaidToDate = poundsToPence(numberFrom(taxPaidToDate, "Income Tax already paid", 0));
          if (pensionEnabled && pensionMethod === "net-pay") {
            const previousPensionGrossToDate = poundsToPence(numberFrom(pensionGrossToDate, "Gross net-pay pension contributions on your previous payslip", 0));
            const currentPeriodPension = estimateEmployeePension({
              pensionablePay: assignmentPreview.grossEmploymentPay,
              frequency,
              employeeRatePercent: employeeRate,
              employerRatePercent: 0,
              taxReliefMethod: pensionMethod
            });
            payroll.pensionGrossContributionToDate = previousPensionGrossToDate + currentPeriodPension.grossEmployeeContribution;
          }
        }
      }

      let holiday: Parameters<typeof calculateUmbrellaTakeHome>[0]["holiday"];
      if (holidayEnabled) {
        const workedHours = numberFrom(hoursWorked, "Hours worked in this pay period", 0);
        const hourlyRate = holidayTreatment === "rolled-up" ? 0 : numberFrom(currentHourlyRate, "Current hourly rate", 0.01);
        let workPay = assignmentPreview.grossEmploymentPay;
        let referencePeriod: { holidayStartDate: string; weeks: HolidayPayReferenceWeek[]; weekEndingDay: number } | undefined;
        const hoursTaken = numberFrom(holidayHoursTaken, "Holiday hours taken", 0);
        const openingBalance = numberFrom(openingHolidayBalance, "Opening available holiday balance", 0);
        const openingTotalAccrued = numberFrom(openingTotalHolidayAccrued, "Opening total accrued holiday entitlement", 0);
        const capHours = numberFrom(statutoryHolidayCapHours, "Statutory annual cap in hours", 0.01);
        if (holidayTreatment === "rolled-up") {
          const gross = assignmentPreview.grossEmploymentPay;
          workPay = Math.floor(gross / 1.1207);
          while (workPay > 0 && workPay + calculateRolledUpHolidayPayPence(workPay) > gross) workPay--;
          while (workPay + calculateRolledUpHolidayPayPence(workPay) < gross) workPay++;
          if (workPay + calculateRolledUpHolidayPayPence(workPay) !== gross) throw new RangeError("This gross amount cannot be reconciled exactly to rolled-up holiday pay. Adjust the assignment inputs slightly.");
        } else if (hoursTaken > 0 && holidayTreatment === "accrue-and-pay-when-taken") {
          if (!holidayStartDate) throw new RangeError("Enter the date your holiday starts.");
          const weeks = parseHolidayReferenceCsv(holidayReferenceCsv);
          referencePeriod = { holidayStartDate, weeks, weekEndingDay: Number(holidayWeekEndingDay) };
          const average = calculateHolidayPayAverage(referencePeriod);
          if (average.averageHourlyRatePence === null) throw new RangeError("The reference period has no eligible paid hours. A fair-pay assessment is required.");
          const holidayPay = Math.round(hoursTaken * average.averageHourlyRatePence);
          if (holidayPay > assignmentPreview.grossEmploymentPay) throw new RangeError("Holiday pay exceeds the reconciled assignment gross for this period.");
          workPay = assignmentPreview.grossEmploymentPay - holidayPay;
        }
        holiday = { holiday: {
          workerCategory: holidayWorker, leaveYearStartDate: leaveYearStart,
          treatment: holidayTreatment, hoursWorked: workedHours, workPay,
          currentHourlyRate: poundsToPence(hourlyRate), openingAccruedHolidayHours: openingBalance,
          openingAccruedTotalHolidayHours: openingTotalAccrued, statutoryCapHours: capHours,
          ...(hoursTaken > 0 ? { holidayHoursTaken: hoursTaken } : {})
        }, ...(referencePeriod ? { referencePeriod } : {}) };
      }
      const calculatedResult = calculateUmbrellaTakeHome({ assignment: assignmentInput, payroll, ...(holiday ? { holiday } : {}) });
      setResult(calculatedResult);
      setComparisonSnapshot({
        dayRate: rate,
        daysPerWeek: days,
        weeksPerYear: weeksWorked,
        weeklyMargin,
        provider: UMBRELLA_PROVIDERS.find(item => item.id === umbrellaProvider)?.name || "Not specified",
        frequency,
        taxCode: taxCode.trim(),
        jurisdiction
      });
    } catch (cause) {
      setResult(null);
      if (settingsRef.current) settingsRef.current.open = true;
      setError(cause instanceof Error ? cause.message : "The estimate could not be calculated. Check the inputs and try again.");
    }
  }

  function saveScenario() {
    if (!result || !comparisonSnapshot || comparisonScenarios.length >= 3) return;
    const scenario: ComparisonScenario = {
      id: `${Date.now()}-${comparisonScenarios.length + 1}`,
      ...comparisonSnapshot,
      netTakeHomePay: result.netTakeHomePay,
      grossEmploymentPay: result.grossEmploymentPay,
      incomeTax: result.paye.estimatedTaxThisPeriod,
      employeeNi: result.employeeNi.employeeNi,
      totalEmployeeDeductions: result.totalEmployeeDeductions,
      umbrellaMargin: result.employerCosts.umbrellaMargin,
      ...(annual ? { annualNetTakeHomePay: annual.netTakeHomePay } : {})
    };
    setComparisonScenarios(current => [...current, scenario]);
  }

  function removeScenario(id: string) {
    setComparisonScenarios(current => current.filter(scenario => scenario.id !== id));
  }

  function shareSummary(format: "plain" | "whatsapp" = "plain"): string {
    if (!result) return "";
    const bold = (text: string) => (format === "whatsapp" ? `*${text}*` : text);
    const minus = (pence: number) => `−${money(pence)}`;
    const jurisdictionName = JURISDICTION_NAMES[jurisdiction];
    const frequencyName = FREQUENCY_NAMES[frequency];
    const days = Number(daysPerWeek);
    const yearLines = annual ? [
      bold(`Over a year of ${annual.weeksWorked} weeks' work: ${money(annual.netTakeHomePay)}`),
      `(${money(annual.monthlyAverage)} a month on average)`
    ] : [];
    // Include the penny rounding balance retained in the reconciliation so the shared lines add up exactly.
    const employerCosts = result.employerCosts.umbrellaMargin + result.employerCosts.employerNationalInsurance +
      result.employerCosts.apprenticeshipLevy + result.employerCosts.employerPension + result.assignment.unallocatedBalance;
    const optionalLines = [
      result.employeePensionPayrollDeduction > 0 ? `• Employee pension: ${minus(result.employeePensionPayrollDeduction)}` : null,
      studentLoan > 0 ? `• Student loan: ${minus(studentLoan)}` : null,
      postgraduate > 0 ? `• Postgraduate loan: ${minus(postgraduate)}` : null
    ].filter((line): line is string => line !== null);
    return [
      "UK CONTRACTOR PAY CHECKER",
      "My take-home estimate",
      "",
      bold(`Take-home: ${money(result.netTakeHomePay)} per working ${periodLabel}`),
      ...yearLines,
      "",
      "CONTRACT",
      `• Day rate: ${money(poundsToPence(Number(dayRate)))} × ${days} ${days === 1 ? "day" : "days"} a week${annual ? ` · ${annual.weeksWorked} weeks a year` : ""}`,
      `• Paid: ${frequencyName} · tax code ${taxCode.trim()} · ${jurisdictionName}`,
      providerName
        ? `• Umbrella: ${providerName} · margin ${money(result.employerCosts.umbrellaMargin)} per ${periodLabel}`
        : `• Umbrella margin: ${money(result.employerCosts.umbrellaMargin)} per ${periodLabel}`,
      "",
      `WHERE THE MONEY GOES (per ${periodLabel})`,
      `• Assignment income: ${money(result.assignment.assignmentIncome)}`,
      `• Umbrella margin and employer costs: ${minus(employerCosts)}`,
      `• Gross pay: ${money(result.grossEmploymentPay)}`,
      `• Income Tax: ${minus(result.paye.estimatedTaxThisPeriod)}`,
      `• Employee National Insurance: ${minus(result.employeeNi.employeeNi)}`,
      ...optionalLines,
      `• Take-home: ${money(result.netTakeHomePay)}`,
      ...(annual && annual.allowanceTaperTax > 0
        ? ["", `The yearly figure includes ${money(annual.allowanceTaperTax)} more Income Tax for tax-free allowance lost above £100,000, which payslips may not show.`]
        : []),
      "",
      "Illustrative estimate only — not a payslip, payroll guarantee or tax advice.",
      `Calculate your own estimate: ${window.location.origin}`
    ].join("\n");
  }

  function startAgain() {
    // Remove everything saved on this device and reload to a blank form.
    clearRecoveryStorage();
    window.location.reload();
  }

  async function copySummary() {
    if (!result) return;
    const summary = shareSummary();
    let copied = false;
    try {
      await navigator.clipboard.writeText(summary);
      copied = true;
    } catch {
      // Older or restricted browsers: fall back to a temporary text area.
      const area = document.createElement("textarea");
      area.value = summary;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { copied = document.execCommand("copy"); } catch { copied = false; }
      area.remove();
    }
    setShareNotice(copied
      ? "Summary copied. Paste it into a message, email or document."
      : "Your browser blocked copying. Use Email my result or Share via WhatsApp instead.");
  }

  const periodLabel = frequency === "monthly" ? "month" : frequency === "weekly" ? "week" : frequency === "fortnightly" ? "fortnight" : "4-week period";
  const pensionGross = result?.pension?.grossEmployeeContribution ?? 0;
  // Pension-scheme caveats only apply when an employee pension is included.
  const resultAssumptions = result
    ? Array.from(new Set(result.warnings)).filter(warning => result.pension || !warning.startsWith("The pension estimator"))
    : [];
  const pensionRelief = result?.pension?.basicRateTaxRelief ?? 0;
  const providerName = UMBRELLA_PROVIDERS.find(item => item.id === umbrellaProvider && item.id !== "unsure" && item.id !== "other")?.name;
  const settingsSummary = [
    `${FREQUENCY_NAMES[frequency]} pay`,
    `${taxCode.trim() || "No tax code"} · ${JURISDICTION_NAMES[jurisdiction]}`,
    pensionEnabled ? `Pension ${employeePensionRate || 0}% + ${employerPensionRate || 0}%` : "Pension off",
    ...(studentLoanPlan !== "none" ? [`${STUDENT_LOAN_NAMES[studentLoanPlan]} student loan`] : []),
    ...(postgraduateLoan ? ["Postgraduate loan"] : []),
    ...(payeBasis === "cumulative" ? ["Cumulative PAYE"] : []),
    ...(holidayEnabled ? ["Holiday pay on"] : [])
  ].join(" · ");
  // What a full working week, fortnight or month pays, from the calculated pay period.
  const workingEquivalents = result ? (() => {
    const perYearOfPaydays = result.netTakeHomePay * TAX_PERIODS[frequency];
    return [
      { key: "week", label: "Per week", value: Math.round(perYearOfPaydays / 52), current: frequency === "weekly" },
      { key: "fortnight", label: "Per 2 weeks", value: Math.round(perYearOfPaydays / 26), current: frequency === "fortnightly" },
      { key: "month", label: "Per month", value: Math.round(perYearOfPaydays / 12), current: frequency === "monthly" }
    ];
  })() : [];
  const studentLoan = result?.studentLoans.studentLoan?.deduction ?? 0;
  const postgraduate = result?.studentLoans.postgraduateLoan?.deduction ?? 0;

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to calculator</a>
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">CP</span>
          <span className="brand-name">UK Contractor <strong>Pay Checker</strong></span>
        </a>
        <span className="tax-year-pill">{TAX_YEAR} tax year</span>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> {HERO_EYEBROW}</span>
            <h1>{HERO_HEADING}</h1>
            <p><strong>What’s your real take-home pay?</strong> Enter the day rate you’ve been offered and see what you’d actually take home after the umbrella margin, Income Tax, National Insurance and pension.</p>
            <div className="trust-points">
              <span><i aria-hidden="true">✓</i> No sign-up</span>
              <span><i aria-hidden="true">✓</i> Calculated in your browser</span>
              <span><i aria-hidden="true">✓</i> Transparent assumptions</span>
            </div>
          </div>
          <div className="hero-aside">
            <div className="aside-icon" aria-hidden="true">£</div>
            <div>
              <strong>Your rate is not your salary.</strong>
              <p>We separate the umbrella assignment costs from your gross employment pay, then calculate employee deductions.</p>
            </div>
          </div>
        </section>

        <div className="workspace">
          <div className="workspace-top">
          <section className="calculator-panel" aria-labelledby="calculator-title">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">YOUR CONTRACT</span>
                <h2 id="calculator-title">Build your estimate</h2>
                <p>Enter the details from your contract and umbrella quote.</p>
              </div>
              
            </div>

            {restoredFromDevice && !result ? (
              <div className="restore-notice" role="status">
                  <span>We’ve restored your last estimate from this device.</span>
                  <button type="button" className="restore-start-again" onClick={startAgain}>Start again</button>
                </div>
            ) : null}
            <form
              onSubmit={calculate}
              onChange={() => { setResult(null); setError(null); setRestoredFromDevice(false); }}
              onInvalidCapture={event => {
                // Open the settings panel so the browser can show the message on a field inside it.
                if (settingsRef.current && (event.target as HTMLElement).closest(".settings-panel")) settingsRef.current.open = true;
              }}
            >
              <div className="form-section">
                <h3><span className="number-chip">1</span> Your contract</h3>
                <div className="field-grid">
                  <Field wide label="Contract day rate" hint="Before VAT. Enter the rate paid to the umbrella, not your take-home rate.">
                    <div className="input-with-prefix"><span aria-hidden="true">£</span><input inputMode="decimal" type="number" min="0.01" step="0.01" value={dayRate} onChange={e => setDayRate(e.target.value)} required /></div>
                  </Field>
                  <Field label="Days worked per week" hint="Used for your pay in a working week or month.">
                    <input inputMode="decimal" type="number" min="0.1" max="7" step="0.1" value={daysPerWeek} onChange={e => setDaysPerWeek(e.target.value)} required />
                  </Field>
                  <Field label="Weeks worked per year" hint="Used for the yearly figure. 46 allows about 6 weeks for holiday, bank holidays and gaps between contracts. Use 52 if you’re paid every week.">
                    <input inputMode="numeric" type="number" min="1" max="52" step="1" value={weeksPerYear} onChange={e => setWeeksPerYear(e.target.value)} required />
                  </Field>
                  <Field label="Umbrella company" hint="Choose your provider to fill in a published example margin where available.">
                    <select value={umbrellaProvider} onChange={e => {
                      const providerId = e.target.value;
                      setUmbrellaProvider(providerId);
                      const provider = UMBRELLA_PROVIDERS.find(item => item.id === providerId);
                      if (provider?.weeklyMargin !== null && provider?.weeklyMargin !== undefined) {
                        setUmbrellaMarginPerWeek(provider.weeklyMargin.toFixed(2));
                      } else if (providerId === "parasol") {
                        setUmbrellaMarginPerWeek("");
                      }
                    }}>
                      <option value="">Select a provider (optional)</option>
                      {UMBRELLA_PROVIDERS.map(provider => <option key={provider.id} value={provider.id}>{provider.name}</option>)}
                    </select>
                  </Field>
                  <Field label="Umbrella margin per week" hint="Pre-filled from the provider list where published. Check your own Key Information Document or agreement and edit this amount if it differs.">
                    <div className="input-with-prefix"><span aria-hidden="true">£</span><input inputMode="decimal" type="number" min="0" step="0.01" value={umbrellaMarginPerWeek} onChange={e => setUmbrellaMarginPerWeek(e.target.value)} required /></div>
                  </Field>
                </div>
                {umbrellaProvider ? (() => {
                  const provider = UMBRELLA_PROVIDERS.find(item => item.id === umbrellaProvider);
                  return provider ? <div className="calculation-note">
                    <span className="note-symbol" aria-hidden="true">i</span>
                    <span>
                      {provider.id === "parasol"
                        ? "The published source contains conflicting Parasol margin figures, so no default has been applied. Check your own Key Information Document."
                        : provider.weeklyMargin === null
                          ? "No published example margin is available in this list. Enter the weekly fee from your own umbrella agreement."
                          : provider.id === "unsure"
                          ? "A £20 weekly margin has been entered as an illustrative estimate only. Replace it with your actual fee when known."
                          : `£${provider.weeklyMargin.toFixed(2)} per week is the published example shown in Morgan McKinley's umbrella Key Information Document; it may differ from your agency or personal agreement.`}
                      {provider.note ? ` ${provider.note}` : ""}
                      {" "} <a href="https://www.morganmckinley.com/uk/legal/umbrella-key-information-document" target="_blank" rel="noreferrer">View source</a>.
                    </span>
                  </div> : null;
                })() : null}
              </div>

              <details className="settings-panel" ref={settingsRef}>
                <summary>
                  <span className="settings-heading">Your settings</span>
                  <span className="settings-summary">{settingsSummary}</span>
                  <span className="settings-change" aria-hidden="true">Change</span>
                </summary>
              <div className="form-section">
                <h3><span className="number-chip">2</span> Pay and tax</h3>
                <div className="field-grid">
                  <Field label="Pay frequency" hint="How often your umbrella pays you. Monthly figures use an average of 52 ÷ 12 weeks.">
                    <select value={frequency} onChange={e => setFrequency(e.target.value as PayFrequency)}>
                      <option value="weekly">Weekly</option>
                      <option value="fortnightly">Fortnightly</option>
                      <option value="four-weekly">Every four weeks</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </Field>
                  <Field label="Tax jurisdiction">
                    <select value={jurisdiction} onChange={e => setJurisdiction(e.target.value as TaxJurisdiction)}>
                      <option value="england">England</option>
                      <option value="wales">Wales</option>
                      <option value="scotland">Scotland</option>
                      <option value="northern-ireland">Northern Ireland</option>
                    </select>
                  </Field>
                  <Field label="Tax code" hint="Usually 1257L. Check your payslip or the HMRC app. Not supported: K codes, M, N and T suffixes, and Scottish SD0/SD1.">
                    <input autoCapitalize="characters" value={taxCode} onChange={e => setTaxCode(e.target.value)} required />
                  </Field>
                  <Field
                    label="PAYE calculation basis"
                    hint={payeBasis === "cumulative"
                      ? "Uses your taxable pay and Income Tax paid so far since 6 April. For later pay periods, enter the year-to-date figures from your previous payslip."
                      : "Works out tax for each payday on its own. For a steady contract this gives the same tax over a full year as cumulative PAYE."}
                  >
                    <select value={payeBasis} onChange={e => setPayeBasis(e.target.value as PayeBasis)}>
                      <option value="non-cumulative">Non-cumulative (Week 1 / Month 1)</option>
                      <option value="cumulative">Cumulative (year to date)</option>
                    </select>
                  </Field>
                  {payeBasis === "cumulative" ? (
                    <Field label="Pay period number" hint={`Payment number in this tax year: 1 to ${TAX_PERIODS[frequency]}. For fortnightly or 4-weekly pay, enter the payment number, not HMRC's tax-week number.`}>
                      <input inputMode="numeric" type="number" min="1" max={TAX_PERIODS[frequency]} step="1" value={periodNumber} onChange={e => setPeriodNumber(e.target.value)} required />
                    </Field>
                  ) : null}
                </div>
                {payeBasis === "cumulative" ? (
                  <p className="inline-guidance">Cumulative estimates cover standard pay periods for one employment only. Week 53, extra fortnightly or four-weekly paydays, prior-employer adjustments, special tax-code notices and the statutory PAYE deduction cap are not modelled. Use year-to-date figures for this umbrella employment.</p>
                ) : null}

                {payeBasis === "cumulative" && Number(periodNumber) > 1 ? (
                  <div className="subsection">
                    <h4>Year-to-date payroll figures</h4>
                    <p>Use your latest payslip. Enter gross employment pay to date and any net-pay pension contributions shown there, before this pay period. The calculator adds this period’s estimated gross pay and pension contribution automatically. Enter Income Tax already deducted before this payday.</p>
                    <div className="field-grid">
                      <Field label="Gross employment pay on your previous payslip" hint="Enter the year-to-date figure from your last payslip before this pay period. The calculator adds this period’s estimated gross employment pay.">
                        <div className="input-with-prefix"><span aria-hidden="true">£</span><input inputMode="decimal" type="number" min="0" step="0.01" value={grossPayToDate} onChange={e => setGrossPayToDate(e.target.value)} required /></div>
                      </Field>
                      <Field label="Income Tax paid on your previous payslip" hint="Enter the total Income Tax deducted so far this tax year, before the current pay period.">
                        <div className="input-with-prefix"><span aria-hidden="true">£</span><input inputMode="decimal" type="number" min="0" step="0.01" value={taxPaidToDate} onChange={e => setTaxPaidToDate(e.target.value)} required /></div>
                      </Field>
                      {pensionEnabled && pensionMethod === "net-pay" ? (
                        <Field label="Gross net-pay pension contributions on your previous payslip" hint="Enter the year-to-date gross contribution from your last payslip before this pay period. The calculator adds this period’s estimated contribution.">
                          <div className="input-with-prefix"><span aria-hidden="true">£</span><input inputMode="decimal" type="number" min="0" step="0.01" value={pensionGrossToDate} onChange={e => setPensionGrossToDate(e.target.value)} required /></div>
                        </Field>
                      ) : null}
                    </div>
                  </div>
                ) : payeBasis === "cumulative" ? (
                  <p className="inline-guidance">For period 1, the calculator assumes no earlier pay or tax in this employment.</p>
                ) : null}
                <details className="advanced-options">
                  <summary>Advanced assignment cost assumptions</summary>
                  <p className="inline-guidance">Pre-filled with what most umbrellas take from the assignment rate. Check your Key Information Document and change it if yours differs. The employer pension is set with your workplace pension below.</p>
                  <div className="field-grid compact-grid">
                    <Field label="Apprenticeship Levy allocation" hint="Most large umbrellas pass on the 0.5% levy. Set to 0 if your umbrella confirms it does not.">
                      <div className="input-with-suffix"><input inputMode="decimal" type="number" min="0" max="0.5" step="0.01" value={levyRate} onChange={e => setLevyRate(e.target.value)} /><span aria-hidden="true">%</span></div>
                    </Field>
                  </div>
                </details>
              </div>

              <div className="form-section">
                <h3><span className="number-chip">3</span> Pension and student loans</h3>
                <div className="toggle-row">
                  <div>
                    <strong id="pension-toggle-label">Workplace pension (auto-enrolment)</strong>
                    <span id="pension-toggle-description">On by default: umbrellas must enrol eligible workers. Turn off if you have opted out; both your and the employer contributions then stop.</span>
                  </div>
                  <label className="switch">
                    <input type="checkbox" aria-labelledby="pension-toggle-label" aria-describedby="pension-toggle-description" checked={pensionEnabled} onChange={e => setPensionEnabled(e.target.checked)} />
                    <span className="switch-track" />
                  </label>
                </div>

                {pensionEnabled ? (
                  <div className="field-grid compact-grid pension-fields">
                    <Field label="Employee contribution" hint="Percentage of qualifying earnings (£6,240 to £50,270 a year), not your full pay.">
                      <div className="input-with-suffix"><input inputMode="decimal" type="number" min="0" max="100" step="0.1" value={employeePensionRate} onChange={e => setEmployeePensionRate(e.target.value)} /><span aria-hidden="true">%</span></div>
                    </Field>
                    <Field label="Employer pension cost (% of qualifying earnings)" hint="3% is the auto-enrolment minimum, worked out on qualifying earnings. It is funded from your assignment rate before gross pay.">
                      <div className="input-with-suffix"><input inputMode="decimal" type="number" min="0" max="100" step="0.1" value={employerPensionRate} onChange={e => setEmployerPensionRate(e.target.value)} /><span aria-hidden="true">%</span></div>
                    </Field>
                    <Field label="Pension tax treatment" hint="Relief at source: 80% comes out of your pay and the provider adds 20%. Net pay: the full amount comes out before Income Tax. Check your payslip if unsure.">
                      <select value={pensionMethod} onChange={e => setPensionMethod(e.target.value as PensionTaxReliefMethod)}>
                        <option value="relief-at-source">Relief at source</option>
                        <option value="net-pay">Net pay</option>
                      </select>
                    </Field>
                  </div>
                ) : null}

                <details className="optional-deductions">
                  <summary>Student loans <span>Open only if this applies to you</span></summary>
                <div className="field-grid">
                  <Field label="Student loan plan">
                    <select value={studentLoanPlan} onChange={e => setStudentLoanPlan(e.target.value as StudentLoanPlan | "none")}>
                      <option value="none">No student loan</option>
                      <option value="plan-1">Plan 1</option>
                      <option value="plan-2">Plan 2</option>
                      <option value="plan-4">Plan 4 (Scotland)</option>
                      <option value="plan-5">Plan 5</option>
                    </select>
                  </Field>
                  <Field label="Postgraduate loan">
                    <select value={postgraduateLoan ? "yes" : "no"} onChange={e => setPostgraduateLoan(e.target.value === "yes")}>
                      <option value="no">No</option>
                      <option value="yes">Yes</option>
                    </select>
                  </Field>
                </div>
                </details>
              </div>

              <div className="form-section holiday-section">
                <h3><span className="number-chip">4</span> Holiday pay</h3>
                <div className="toggle-row">
                  <div><strong id="holiday-toggle-label">Include statutory holiday-pay treatment</strong><span id="holiday-toggle-description">For eligible irregular-hours and part-year workers only.</span></div>
                  <label className="switch"><input type="checkbox" aria-labelledby="holiday-toggle-label" aria-describedby="holiday-toggle-description" checked={holidayEnabled} onChange={e => setHolidayEnabled(e.target.checked)} /><span className="switch-track" /></label>
                </div>
                {holidayEnabled && jurisdiction === "northern-ireland" ? (
                  <div className="calculation-note">
                    <span className="note-symbol" aria-hidden="true">!</span>
                    <span>The holiday-pay estimator currently covers England, Scotland and Wales only. Northern Ireland has separate holiday entitlement and pay rules, so this 12.07% accrual, 52-week reference period and rolled-up holiday-pay treatment must not be used for Northern Ireland.</span>
                  </div>
                ) : null}
                {holidayEnabled ? (
                  <>
                    <div className="field-grid compact-grid">
                      <Field label="Worker pattern"><select value={holidayWorker} onChange={e => setHolidayWorker(e.target.value as typeof holidayWorker)}><option value="irregular-hours">Irregular-hours worker</option><option value="part-year">Part-year worker</option></select></Field>
                      <Field label="Holiday-pay treatment"><select value={holidayTreatment} onChange={e => setHolidayTreatment(e.target.value as typeof holidayTreatment)}><option value="accrue-and-pay-when-taken">Accrue and pay when leave is taken</option><option value="rolled-up">Rolled-up holiday pay</option></select></Field>
                      <Field label="Leave year start date" hint="Must be 1 April 2024 or later."><input type="date" value={leaveYearStart} onChange={e => setLeaveYearStart(e.target.value)} required /></Field>
                      <Field label="Hours worked this pay period" hint="Enter hours actually worked, excluding any holiday hours taken."><input inputMode="decimal" type="number" min="0" step="0.25" value={hoursWorked} onChange={e => setHoursWorked(e.target.value)} required /></Field>
                      {holidayTreatment === "accrue-and-pay-when-taken" ? <Field label="Current hourly rate" hint="Used to value accrued entitlement at your supplied current rate; it does not change take-home pay."><div className="input-with-prefix"><span aria-hidden="true">£</span><input inputMode="decimal" type="number" min="0.01" step="0.01" value={currentHourlyRate} onChange={e => setCurrentHourlyRate(e.target.value)} required /></div></Field> : null}
                    </div>
                    <div className="field-grid compact-grid">
                      <Field label="Opening accrued holiday balance (hours)" hint="Available leave balance before this pay period."><input inputMode="decimal" type="number" min="0" step="0.5" value={openingHolidayBalance} onChange={e => setOpeningHolidayBalance(e.target.value)} /></Field>
                      <Field label="Total holiday entitlement accrued so far (hours)" hint="Include leave already taken. This is the leave-year total accrued, not the remaining available balance."><input inputMode="decimal" type="number" min="0" step="0.5" value={openingTotalHolidayAccrued} onChange={e => setOpeningTotalHolidayAccrued(e.target.value)} /></Field>
                      <Field label="Statutory annual cap for your working pattern (hours)" hint="Enter the statutory annual maximum in hours for this worker. It must reflect the 5.6-week entitlement and 28-day limit where applicable, using a representative working pattern. This calculator does not derive it."><input inputMode="decimal" type="number" min="0.5" step="0.5" value={statutoryHolidayCapHours} onChange={e => setStatutoryHolidayCapHours(e.target.value)} required /></Field>
                      <Field label="Holiday hours taken in this pay period" hint="Leave taken reduces the available-hours balance under both payment methods."><input inputMode="decimal" type="number" min="0" step="0.5" value={holidayHoursTaken} onChange={e => setHolidayHoursTaken(e.target.value)} /></Field>
                      {holidayTreatment === "accrue-and-pay-when-taken" && Number(holidayHoursTaken) > 0 ? <Field label="First day of holiday" hint="Reference weeks must end before this date."><input type="date" value={holidayStartDate} onChange={e => setHolidayStartDate(e.target.value)} required /></Field> : null}
                    </div>
                    {holidayTreatment === "accrue-and-pay-when-taken" && Number(holidayHoursTaken) > 0 ? <>
                      <Field label="Your normal pay-week ending day" hint="Choose the day your complete seven-day payroll week ends. The calculator checks each CSV date against this day.">
                        <select value={holidayWeekEndingDay} onChange={e => setHolidayWeekEndingDay(e.target.value)}>
                          <option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday (usual default)</option>
                        </select>
                      </Field>
                      <details className="holiday-history-guidance">
                        <summary>How to prepare your weekly pay history</summary>
                        <p>Enter complete payroll weeks from the 104 weeks before your holiday. The estimate selects the latest 52 eligible paid weeks; if fewer are available, it uses those available.</p>
                        <ul>
                          <li>Use gross qualifying pay before Income Tax, National Insurance and pension deductions, plus hours actually worked.</li>
                          <li>Include holiday pay in a paid week. A holiday-only week can have 0 hours worked and still be eligible.</li>
                          <li>Mark a week ineligible if it includes sickness or statutory family leave, or no pay was due. Do not include statutory sick or family-leave payments as normal remuneration.</li>
                          <li>Include qualifying regular overtime, commission and status-related payments. Bonus and allowance treatment depends on the payment; exclude expense reimbursements.</li>
                        </ul>
                        <p>Enter one row per week: <strong>week-ending date, qualifying gross pay in pounds, hours worked, eligible</strong>. Use true or false for eligibility.</p>
                        <pre>2026-11-28,1000.00,40,true{"\n"}2026-11-21,950.00,38,true{"\n"}2026-11-14,0,0,false</pre>
                      </details>
                      <Field label="Holiday-pay reference history (up to 104 weeks)" hint="Paste one row per complete pay week, ending on the selected day. The calculator uses the latest 52 eligible paid weeks in the 104-week window.">
                        <textarea className="reference-history-input" autoCapitalize="off" autoCorrect="off" spellCheck={false} rows={7} value={holidayReferenceCsv} onChange={e => setHolidayReferenceCsv(e.target.value)} placeholder={"2026-11-28,1000.00,40,true\n2026-11-21,950.00,38,true\n2026-11-14,0,0,false"} />
                      </Field>
                    </> : null}
                    <div className="calculation-note"><span className="note-symbol" aria-hidden="true">i</span><span>{holidayTreatment === "rolled-up" ? "12.07% rolled-up pay is included within gross employment pay and itemised separately. Leave hours still accrue and leave taken reduces the available-hours balance; no second holiday payment is added when leave is taken." : Number(holidayHoursTaken) > 0 ? "For leave taken, the estimate uses the latest eligible paid weeks from the supplied 104-week window. Correctly classify normal remuneration and excluded weeks using payroll records; enhanced contractual leave and special statutory protections are not fully modelled." : "This is an accrual-only estimate: no historic pay data is needed while holiday hours taken are 0. Enter the hours taken, first day of holiday and complete pay-week history only when you want to estimate payment for leave taken."}</span></div>
                    <div className="calculation-note"><span className="note-symbol" aria-hidden="true">!</span><span>The statutory annual cap is applied using the cap and opening total-accrued balance you supply. This is a period-level estimate, not a persistent leave-year ledger; inaccurate opening balances or an incorrect cap will make the closing balance inaccurate. It does not calculate additional holiday accrual or average holiday-pay payments during sickness or statutory family leave. It is not a leave-management or statutory recordkeeping system. Since 6 April 2026, employers in Great Britain must keep adequate annual-leave and holiday-pay records for six years; retain your employer's payroll and leave records separately.</span></div>
                  </>
                ) : null}
              </div>

              </details>

              {error ? <div id="calculation-error" className="error-message" role="alert" tabIndex={-1} ref={errorRef}><strong>We couldn’t calculate your estimate.</strong><span>{error} Your entries have been kept. Correct the issue and calculate again.</span></div> : null}
              <button className="calculate-button" type="submit">Calculate my take-home <span aria-hidden="true">→</span></button>
              <p className="privacy-note">Your details stay in this browser and are never sent to our servers. They are kept for 10 minutes after you stop using the page, so a screenshot or switching apps doesn’t lose them. Use Start again to clear them sooner.</p>
            </form>
          </section>

          <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {result ? `Estimate calculated. Estimated take-home per working ${periodLabel}: ${money(result.netTakeHomePay)}.${annual ? ` Over a year of ${annual.weeksWorked} weeks' work: ${money(annual.netTakeHomePay)}.` : ""}` : ""}
          </p>
          <aside className="results-column">
            <section ref={resultPanelRef} className={`result-panel ${result ? "has-result" : ""}`} tabIndex={-1} aria-labelledby="result-heading">
              <h2 id="result-heading" className="sr-only">Your take-home estimate</h2>
              <div className="result-topline">
                <span className="section-kicker">YOUR ESTIMATE</span>
                <span className="estimate-tag">Illustrative</span>
              </div>
              {result && restoredFromDevice ? (
                <div className="restore-notice" role="status">
                  <span>We’ve restored your last estimate from this device.</span>
                  <button type="button" className="restore-start-again" onClick={startAgain}>Start again</button>
                </div>
              ) : null}
              {result ? (
                <>
                  <p className="result-caption">Estimated take-home per working {periodLabel}</p>
                  <div className="net-figure">{money(result.netTakeHomePay)}</div>
                  <p className="result-subtitle">After estimated employee deductions</p>
                  <p className="result-context">{money(poundsToPence(Number(dayRate)))}/day · {Number(daysPerWeek)} {Number(daysPerWeek) === 1 ? "day" : "days"} a week{annual ? ` · ${annual.weeksWorked} ${annual.weeksWorked === 1 ? "week" : "weeks"} a year` : ""}{providerName ? ` · ${providerName}` : ""}</p>
                  <div className="period-group">
                    <h3 className="period-group-title" id="working-heading">While you’re working</h3>
                    <div className="period-grid period-grid-working" role="list" aria-labelledby="working-heading">
                      {workingEquivalents.map(item => (
                        <div role="listitem" key={item.key} className={`period-tile${item.current ? " is-current" : ""}`}>
                          <span>{item.label}</span>
                          <strong>{money(item.value)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                  {annual ? (
                    <div className="period-group">
                      <h3 className="period-group-title" id="year-heading">Over a year of {annual.weeksWorked} {annual.weeksWorked === 1 ? "week’s" : "weeks’"} work</h3>
                      <div className="period-grid period-grid-year" role="list" aria-labelledby="year-heading">
                        <div role="listitem" className="period-tile period-tile-year"><span>Per year</span><strong>{money(annual.netTakeHomePay)}</strong></div>
                        <div role="listitem" className="period-tile period-tile-year"><span>Monthly average</span><strong>{money(annual.monthlyAverage)}</strong></div>
                      </div>
                    </div>
                  ) : null}
                  <p className="period-note">{payeBasis === "cumulative"
                    ? "Working figures scale this payday, so they are rougher with cumulative PAYE. "
                    : "Working figures are your pay for a full week or month of work. "}
                    {annual ? `The year counts ${annual.weeksWorked} ${annual.weeksWorked === 1 ? "week" : "weeks"} of pay and none for weeks off. Tax is worked out for the whole year, so tax-free allowance for weeks off isn’t lost.` : ""}</p>
                  {annual && annual.allowanceTaperTax > 0 ? (
                    <p className="period-note period-taper-note"><strong>Over £100,000:</strong> you lose £1 of tax-free allowance for every £2. The yearly figure includes {money(annual.allowanceTaperTax)} more Income Tax for this. Your payslips won’t take it unless HMRC changes your tax code, so it may be collected later through a new code or Self Assessment.</p>
                  ) : null}
                  <section className="assumptions-panel result-assumptions" aria-labelledby="assumptions-heading">
                    <h3 id="assumptions-heading">Important assumptions and limitations</h3>
                    <p className="assumptions-summary">Indicative {TAX_YEAR} estimate, not a payslip. Employer costs and the umbrella margin come out of the assignment rate before gross pay and are not deducted again.</p>
                    <details className="assumptions-details">
                      <summary>Show all {resultAssumptions.length} assumptions</summary>
                      <ul>
                        {resultAssumptions.map(warning => <li key={warning}>{warning}</li>)}
                      </ul>
                    </details>
                  </section>
                  <a className="share-result-button whatsapp-share-button" href={`https://wa.me/?text=${encodeURIComponent(shareSummary("whatsapp"))}`} target="_blank" rel="noopener noreferrer">Share via WhatsApp <span aria-hidden="true">↗</span><span className="sr-only"> (opens WhatsApp in a new tab)</span></a>
                  <a className="share-result-button email-share-button" href={`mailto:?subject=${encodeURIComponent("My contractor take-home estimate")}&body=${encodeURIComponent(shareSummary().replace(/\n/g, "\r\n"))}`}>Email my result <span aria-hidden="true">↗</span></a>
                  <button className="copy-summary-button" type="button" onClick={copySummary}>Copy summary</button>
                  <p className="share-notice" role="status" aria-live="polite">{shareNotice}</p>
                  <p className="share-result-note">WhatsApp and Email open a ready-written message in that app. Copy summary lets you paste it anywhere else. Nothing is sent until you choose a recipient and send it.</p>
                  <button className="save-comparison-button" type="button" onClick={saveScenario} disabled={!comparisonSnapshot || comparisonScenarios.length >= 3}>
                    {comparisonScenarios.length >= 3 ? "Three estimates saved — remove one to add another" : "Save this estimate for comparison"}
                  </button>
                  <p className="comparison-prompt">Comparing contract offers? Save up to three estimates to see them side by side, below the breakdown.</p>
                </>
              ) : (
                <div className="empty-result">
                  <div className="empty-icon">£</div>
                  <h3>Your take-home estimate will appear here.</h3>
                  <p>Complete the contract details and calculate to see your estimated pay breakdown.</p>
                  <div className="empty-checks">
                    <span>01 <b>Assignment income</b></span>
                    <span>02 <b>Employer-side costs</b></span>
                    <span>03 <b>Employee deductions</b></span>
                  </div>
                </div>
              )}
            </section>
            {!result ? (
              <div className="side-note">
                <span className="side-note-icon">i</span>
                <div><strong>Estimate, not a payslip</strong><p>Actual take-home depends on your tax code, payroll history, umbrella's scheme and any deductions not included here.</p></div>
              </div>
            ) : null}
          </aside>
          </div>
          {result ? (
            <section className="breakdown-panel" aria-labelledby="breakdown-heading">
              <div className="breakdown-heading">
                <span className="section-kicker">BREAKDOWN</span>
                <h2 id="breakdown-heading">How your pay is worked out</h2>
                <p>Every line reconciles, from the assignment rate your agency pays to the take-home figure above.</p>
              </div>
              <div className="breakdown-grid">
                <div className="breakdown-column">
                  <h3 className="mini-heading">How your assignment rate is used</h3>
                  <div className="result-line"><span>Assignment income</span><strong>{money(result.assignment.assignmentIncome)}</strong></div>
                  <div className="result-line"><span>Umbrella margin</span><strong>−{money(result.employerCosts.umbrellaMargin)}</strong></div>
                  <div className="result-line"><span>Employer National Insurance</span><strong>−{money(result.employerCosts.employerNationalInsurance)}</strong></div>
                  <div className="result-line"><span>Apprenticeship Levy allocation</span><strong>−{money(result.employerCosts.apprenticeshipLevy)}</strong></div>
                  <div className="result-line"><span>Employer pension cost</span><strong>−{money(result.employerCosts.employerPension)}</strong></div>
                  <div className="result-line result-subtotal"><span>Employer-side costs and umbrella margin <small>Subtotal · not an additional deduction</small></span><strong>−{money(result.employerCosts.employerNationalInsurance + result.employerCosts.apprenticeshipLevy + result.employerCosts.employerPension + result.employerCosts.umbrellaMargin)}</strong></div>
                  {result.assignment.unallocatedBalance > 0 ? <div className="result-line"><span>Rounding kept by the umbrella</span><strong>{money(result.assignment.unallocatedBalance)}</strong></div> : null}
                  <div className="gross-callout"><span>Gross employment pay before employee deductions</span><strong>{money(result.grossEmploymentPay)}</strong></div>
                </div>
                <div className="breakdown-column">
                  <h3 className="mini-heading">How gross employment pay becomes take-home</h3>
                  <div className="result-line"><span>Gross employment pay</span><strong>{money(result.grossEmploymentPay)}</strong></div>
                  <div className="result-line"><span>PAYE calculation basis</span><strong>{result.paye.basis === "cumulative" ? `Cumulative (period ${result.paye.periodNumber})` : "Non-cumulative (Week 1 / Month 1)"}</strong></div>
                  {result.taxableGrossForPaye !== result.grossEmploymentPay ? <div className="result-line"><span>PAYE-taxable pay after net-pay pension</span><strong>{money(result.taxableGrossForPaye)}</strong></div> : null}
                  {result.holiday ? <>
                    <div className="result-line"><span>Statutory holiday accrual this period</span><strong>{result.holiday.holiday.accruedHolidayHoursThisPeriod.toFixed(0)} hrs</strong></div>
                    {holidayTreatment === "accrue-and-pay-when-taken" ? <div className="result-line"><span>Accrued holiday value (not cash pay)</span><strong>{money(result.holiday.holiday.accruedHolidayPayValuePence)}</strong></div> : null}
                    <div className="result-line"><span>Holiday hours taken</span><strong>{result.holiday.holiday.holidayHoursTaken.toFixed(1)} hrs</strong></div>
                    {result.holiday.holiday.holidayPayForLeavePence > 0 ? <div className="result-line"><span>Holiday pay included in gross</span><strong>{money(result.holiday.holiday.holidayPayForLeavePence)}</strong></div> : null}
                    <div className="result-line"><span>Closing available holiday balance</span><strong>{result.holiday.holiday.closingAccruedHolidayHours.toFixed(1)} hrs</strong></div>
                    <div className="result-line"><span>Total accrued entitlement</span><strong>{result.holiday.holiday.closingAccruedTotalHolidayHours.toFixed(1)} / {result.holiday.holiday.statutoryCapHours?.toFixed(1)} hrs</strong></div>
                    <div className="result-line"><span>Statutory annual cap</span><strong>{result.holiday.holiday.statutoryCapReached ? "Reached" : "Not reached"}</strong></div>
                    {result.holiday.holiday.rolledUpHolidayPayPence > 0 ? <div className="result-line"><span>Rolled-up holiday pay included in gross</span><strong>{money(result.holiday.holiday.rolledUpHolidayPayPence)}</strong></div> : null}
                    {result.holiday.referencePeriodAverage ? <>
                      <div className="result-line"><span>Average hourly rate used for holiday pay</span><strong>{result.holiday.referencePeriodAverage.averageHourlyRatePence === null ? "Unavailable" : money(result.holiday.referencePeriodAverage.averageHourlyRatePence)}</strong></div>
                      <div className="result-line"><span>Eligible paid weeks used</span><strong>{result.holiday.referencePeriodAverage.weeksConsidered} of up to 52</strong></div>
                      {result.holiday.referencePeriodAverage.oldestWeekEndingDate && result.holiday.referencePeriodAverage.newestWeekEndingDate ? <div className="result-line"><span>Weeks covered</span><strong>{result.holiday.referencePeriodAverage.oldestWeekEndingDate.split("-").reverse().join("/")} – {result.holiday.referencePeriodAverage.newestWeekEndingDate.split("-").reverse().join("/")}</strong></div> : null}
                    </> : null}
                  </> : null}
                  <div className="result-line"><span>Income Tax</span><strong>−{money(result.paye.estimatedTaxThisPeriod)}</strong></div>
                  <div className="result-line"><span>Employee National Insurance</span><strong>−{money(result.employeeNi.employeeNi)}</strong></div>
                  {result.pension ? <div className="result-line"><span>Employee pension from pay ({result.pension.taxReliefMethod === "net-pay" ? "net pay" : "relief at source"})</span><strong>−{money(result.employeePensionPayrollDeduction)}</strong></div> : null}
                  {studentLoan > 0 ? <div className="result-line"><span>Student loan</span><strong>−{money(studentLoan)}</strong></div> : null}
                  {postgraduate > 0 ? <div className="result-line"><span>Postgraduate loan</span><strong>−{money(postgraduate)}</strong></div> : null}
                  <div className="result-line"><span>Total employee deductions</span><strong>−{money(result.totalEmployeeDeductions)}</strong></div>
                  {result.pension ? (
                    <div className="pension-note">
                      <span>Gross employee pension contribution: <strong>{money(pensionGross)}</strong></span>
                      {pensionRelief > 0 ? <span>Basic-rate relief added to pension: <strong>{money(pensionRelief)}</strong></span> : null}
                    </div>
                  ) : null}
                  <div className="result-total"><span>Estimated take-home</span><strong>{money(result.netTakeHomePay)}</strong></div>
                </div>
              </div>
              <div className="breakdown-actions">
                <button type="button" className="copy-summary-button start-again-button" onClick={startAgain}>Start again</button>
              </div>
            </section>
          ) : null}
          {comparisonScenarios.length > 0 ? (
            <section className="comparison-panel" aria-labelledby="comparison-heading">
              <div className="comparison-heading">
                <div>
                  <span className="section-kicker">CONTRACT SHORTLIST</span>
                  <h2 id="comparison-heading">Compare your estimates</h2>
                  <p>Save up to three calculations and compare the take-home figures and deductions.</p>
                </div>
                <span className="comparison-count">{comparisonScenarios.length}/3 saved</span>
              </div>
              {comparisonScenarios.length > 0 ? (
                <div className="comparison-grid">
                  {comparisonScenarios.map((scenario, index) => (
                    <article className="comparison-card" key={scenario.id}>
                      <div className="comparison-card-head">
                        <div>
                          <span className="comparison-index">SCENARIO {index + 1}</span>
                          <h4>{money(poundsToPence(scenario.dayRate))} / day</h4>
                          <p>{scenario.daysPerWeek} days/week{scenario.weeksPerYear ? ` · ${scenario.weeksPerYear} weeks/year` : ""} · {scenario.provider}</p>
                          <p>{scenario.frequency === "monthly" ? "Monthly" : scenario.frequency === "weekly" ? "Weekly" : scenario.frequency === "fortnightly" ? "Fortnightly" : "Every four weeks"} · {scenario.taxCode} · {scenario.jurisdiction.replace("-", " ")}</p>
                        </div>
                        <button className="remove-scenario-button" type="button" onClick={() => removeScenario(scenario.id)} aria-label={`Remove scenario ${index + 1}`}>Remove</button>
                      </div>
                      <div className="comparison-metrics">
                        <div className="comparison-primary"><span>Take-home per working {scenario.frequency === "monthly" ? "month" : scenario.frequency === "weekly" ? "week" : scenario.frequency === "fortnightly" ? "fortnight" : "4-week period"}</span><strong>{money(scenario.netTakeHomePay)}</strong></div>
                        {scenario.annualNetTakeHomePay !== undefined ? <div><span>Take-home per year ({scenario.weeksPerYear} weeks)</span><strong>{money(scenario.annualNetTakeHomePay)}</strong></div> : null}
                        <div><span>Gross employment pay</span><strong>{money(scenario.grossEmploymentPay)}</strong></div>
                        <div><span>Umbrella margin</span><strong>{money(scenario.umbrellaMargin)}</strong></div>
                        <div><span>Income Tax</span><strong>{money(scenario.incomeTax)}</strong></div>
                        <div><span>Employee National Insurance</span><strong>{money(scenario.employeeNi)}</strong></div>
                        <div><span>Total employee deductions</span><strong>{money(scenario.totalEmployeeDeductions)}</strong></div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="comparison-empty">No estimates saved yet. Calculate a contract and select “Save this estimate for comparison”.</p>
              )}
              <p className="comparison-privacy">Saved locally on this device and cleared after 10 minutes of inactivity. Your estimates are not sent to our servers.</p>
            </section>
          ) : null}
        </div>
        <Faq />
      </main>

      <footer className="footer">
        <span>UK Contractor Pay Checker</span>
        <span>{TAX_YEAR} umbrella PAYE estimate · Not financial, tax or legal advice</span>
        <p className="footer-disclaimer">This estimates your pay only. It does not check umbrella-company or agency compliance, identify who is responsible for PAYE in the supply chain, or verify that tax has been paid to HMRC.</p>
      </footer>
    </div>
  );
}

export default App;
