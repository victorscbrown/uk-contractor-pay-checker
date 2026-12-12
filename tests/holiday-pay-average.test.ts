import {describe,expect,it} from "vitest";
import {calculateHolidayPayAverage} from "../src/calculator/payroll/holiday-pay-average";

const fridayWeeks=(n:number,pay=1000,hours=40)=>Array.from({length:n},(_,i)=>({
  weekEndingDate:new Date(Date.parse("2026-12-04T00:00:00Z")-i*7*86400000).toISOString().slice(0,10),
  normalRemunerationPence:pay,hoursWorked:hours,eligible:true
}));
const saturdayWeeks=(n:number,pay=1000,hours=40)=>Array.from({length:n},(_,i)=>({
  weekEndingDate:new Date(Date.parse("2026-12-05T00:00:00Z")-i*7*86400000).toISOString().slice(0,10),
  normalRemunerationPence:pay,hoursWorked:hours,eligible:true
}));

describe("52-week holiday pay average",()=>{
  it("uses latest 52 eligible paid weeks",()=>{
    const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:fridayWeeks(60)});
    expect(r.weeksConsidered).toBe(52); expect(r.averageWeeklyPayPence).toBe(1000); expect(r.averageHourlyRatePence).toBe(25);
  });
  it("skips unpaid and ineligible weeks",()=>{
    const w=fridayWeeks(60); w[0].eligible=false; w[1].normalRemunerationPence=0;
    expect(calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:w}).weeksConsidered).toBe(52);
  });
  it("uses fewer than 52 weeks when fewer are available",()=>{
    const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:fridayWeeks(20,2500,50)});
    expect(r.weeksConsidered).toBe(20); expect(r.averageWeeklyPayPence).toBe(2500); expect(r.averageHourlyRatePence).toBe(50);
  });
  it("returns null averages when there are no paid weeks",()=>{
    const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:[]});
    expect(r.averageWeeklyPayPence).toBeNull(); expect(r.averageHourlyRatePence).toBeNull();
  });
  it("rejects duplicate dates, future weeks and dates outside the complete-week window",()=>{
    const base=fridayWeeks(1)[0];
    expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:[base,base]})).toThrow(/unique/);
    expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-04",weekEndingDay:5,weeks:[base]})).toThrow(/complete weeks/);
    expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:[{...base,weekEndingDate:"2024-11-29"}]})).toThrow(/104 complete weeks/);
  });
  it("validates that all rows use the selected weekday",()=>{
    expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-06",weekEndingDay:6,weeks:fridayWeeks(1)})).toThrow(/selected pay-week ending day/);
  });
  it("defaults to Saturday-ending weeks and anchors 104 weeks to the last complete week",()=>{
    const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-06",weeks:saturdayWeeks(1)});
    expect(r.latestCompleteWeekEndingDate).toBe("2026-12-05");
    expect(r.earliestAllowedWeekEndingDate).toBe("2024-12-14");
    expect(r.weeksConsidered).toBe(1);
  });
  it("uses the previous complete week when holiday starts on the selected week-ending day",()=>{
    const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:6,weeks:[{
      weekEndingDate:"2026-11-28",normalRemunerationPence:1000,hoursWorked:40,eligible:true
    }]});
    expect(r.latestCompleteWeekEndingDate).toBe("2026-11-28");
  });
  it("calculates a weighted hourly average when weekly pay and hours vary",()=>{
    const variable=[
      {weekEndingDate:"2026-11-27",normalRemunerationPence:40_000,hoursWorked:40,eligible:true},
      {weekEndingDate:"2026-11-20",normalRemunerationPence:60_000,hoursWorked:30,eligible:true}
    ];
    const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:variable});
    expect(r.weeksConsidered).toBe(2); expect(r.averageWeeklyPayPence).toBe(50_000); expect(r.averageHourlyRatePence).toBe(1_429);
  });
  it("includes a holiday-only paid week in remuneration but counts only hours actually worked",()=>{
    // 50 variable-hours weeks at £700 / 35h, one at £600 / 30h,
    // and one holiday-only week paid £700 with zero hours actually worked.
    const weeks=fridayWeeks(52,70_000,35);
    weeks[0]={...weeks[0],hoursWorked:0};
    weeks[1]={...weeks[1],normalRemunerationPence:60_000,hoursWorked:30};
    const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks});
    expect(r.weeksConsidered).toBe(52);
    expect(r.totalNormalRemunerationPence).toBe(3_630_000);
    expect(r.totalHoursWorked).toBe(1_780);
    expect(r.averageWeeklyPayPence).toBe(69_808);
    expect(r.averageHourlyRatePence).toBe(2_039);
  });
  it("accepts the earliest complete week at the inclusive 104-week boundary",()=>{
    const boundary={...fridayWeeks(1)[0],weekEndingDate:"2024-12-13"};
    const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:[boundary]});
    expect(r.earliestAllowedWeekEndingDate).toBe("2024-12-13");
    expect(r.weeksConsidered).toBe(1);
    expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:[{...boundary,weekEndingDate:"2024-12-06"}]})).toThrow(/104 complete weeks/);
  });
  it("replaces paid sickness/statutory-leave weeks and unpaid weeks with earlier qualifying weeks",()=>{
    const weeks=fridayWeeks(55,10_000,10);
    weeks[0]={...weeks[0],normalRemunerationPence:5_000,eligible:false}; // statutory payment week
    weeks[1]={...weeks[1],normalRemunerationPence:8_000,eligible:false}; // sickness week
    weeks[2]={...weeks[2],normalRemunerationPence:0,eligible:false}; // no-pay week
    const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks});
    expect(r.weeksConsidered).toBe(52);
    expect(r.newestWeekEndingDate).toBe(weeks[3].weekEndingDate);
    expect(r.oldestWeekEndingDate).toBe(weeks[54].weekEndingDate);
    expect(r.totalNormalRemunerationPence).toBe(520_000);
    expect(r.totalHoursWorked).toBe(520);
  });

  it("rejects non-finite and negative worked-hour inputs",()=>{
    const base=fridayWeeks(1)[0];
    for (const hoursWorked of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:[{...base,hoursWorked}]})).toThrow(/Hours worked must be non-negative/);
    }
  });
  it("rejects non-integer or unsafe remuneration amounts",()=>{
    const base=fridayWeeks(1)[0];
    for (const normalRemunerationPence of [1.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:[{...base,normalRemunerationPence}]})).toThrow(/integer pence/);
    }
  });
  it("rejects rows without an explicit eligibility classification",()=>{
    const base=fridayWeeks(1)[0];
    expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:[{...base,eligible:undefined as unknown as boolean}]})).toThrow(/eligibility must be specified/);
  });

  it("rejects an overflowing total of otherwise finite weekly hours",()=>{
    const weeks=fridayWeeks(2,1000,Number.MAX_VALUE);
    expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks})).toThrow(/Total hours worked must be finite/);
  });

  it("rejects invalid money and invalid week-ending-day values",()=>{
    expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:5,weeks:[{...fridayWeeks(1)[0],normalRemunerationPence:-1}]})).toThrow(/integer pence/);
    expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weekEndingDay:7,weeks:[]})).toThrow(/integer from 0/);
  });
});
