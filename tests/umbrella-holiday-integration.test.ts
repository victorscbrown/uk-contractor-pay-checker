import {describe,expect,it} from "vitest";
import {reconcileUmbrellaPayWithHoliday} from "../src/calculator/payroll/umbrella-holiday-integration";

const assignment=(income:number)=>({assignmentIncome:income,umbrellaMargin:0,employerNiThreshold:0,employerNiRate:0});
const holidayBase={
  workerCategory:"irregular-hours" as const,leaveYearStartDate:"2026-04-06",
  hoursWorked:40,workPay:100_000,currentHourlyRate:2_500
};
function referenceWeeks(){
  return Array.from({length:52},(_,i)=>({
    weekEndingDate:new Date(Date.parse("2026-11-28T00:00:00Z")-i*7*86400000).toISOString().slice(0,10),
    normalRemunerationPence:200_000,hoursWorked:40,eligible:true
  }));
}
describe("umbrella assignment and holiday-pay integration",()=>{
  it("includes rolled-up holiday pay within reconciled gross, not on top",()=>{
    const r=reconcileUmbrellaPayWithHoliday({
      assignment:assignment(112_070),
      holiday:{...holidayBase,treatment:"rolled-up"}
    });
    expect(r.holiday.rolledUpHolidayPayPence).toBe(12_070);
    expect(r.taxableGrossPayPence).toBe(112_070);
    expect(r.workPayPence+r.holidayPayIncludedInGrossPence).toBe(r.taxableGrossPayPence);
    expect(r.reconciliationDifferencePence).toBe(0);
  });
  it("derives paid-leave rate from the 52-week history and includes it in gross",()=>{
    const r=reconcileUmbrellaPayWithHoliday({
      assignment:assignment(240_000),
      holiday:{
        ...holidayBase,hoursWorked:0,workPay:200_000,treatment:"accrue-and-pay-when-taken",
        openingAccruedHolidayHours:8,holidayHoursTaken:8
      },
      referencePeriod:{holidayStartDate:"2026-12-05",weeks:referenceWeeks()}
    });
    expect(r.referencePeriodAverage?.weeksConsidered).toBe(52);
    expect(r.referencePeriodAverage?.averageHourlyRatePence).toBe(5_000);
    expect(r.holiday.holidayPayForLeavePence).toBe(40_000);
    expect(r.taxableGrossPayPence).toBe(240_000);
  });
  it("requires the 52-week history when holiday is taken",()=>{
    expect(()=>reconcileUmbrellaPayWithHoliday({
      assignment:assignment(240_000),
      holiday:{...holidayBase,hoursWorked:0,workPay:200_000,treatment:"accrue-and-pay-when-taken",openingAccruedHolidayHours:8,holidayHoursTaken:8}
    })).toThrow(/reference period is required/);
  });
  it("rejects a holiday payment added on top of gross instead of included within it",()=>{
    expect(()=>reconcileUmbrellaPayWithHoliday({
      assignment:assignment(100_000),
      holiday:{...holidayBase,treatment:"rolled-up"}
    })).toThrow(/exactly reconcile/);
  });
});
