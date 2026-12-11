import {describe,expect,it} from "vitest";
import {calculateHolidayPayAverage} from "../src/calculator/payroll/holiday-pay-average";
const weeks=(n:number,pay=1000,hours=40)=>Array.from({length:n},(_,i)=>({weekEndingDate:new Date(Date.parse("2026-12-04T00:00:00Z")-i*7*86400000).toISOString().slice(0,10),normalRemunerationPence:pay,hoursWorked:hours,eligible:true}));
describe("52-week holiday pay average",()=>{
it("uses latest 52 eligible paid weeks",()=>{const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weeks:weeks(60)});expect(r.weeksConsidered).toBe(52);expect(r.averageWeeklyPayPence).toBe(1000);expect(r.averageHourlyRatePence).toBe(25);});
it("skips unpaid and ineligible weeks",()=>{const w=weeks(60);w[0].eligible=false;w[1].normalRemunerationPence=0;const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weeks:w});expect(r.weeksConsidered).toBe(52);});
it("uses fewer than 52 weeks when fewer are available",()=>{const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weeks:weeks(20,2500,50)});expect(r.weeksConsidered).toBe(20);expect(r.averageWeeklyPayPence).toBe(2500);expect(r.averageHourlyRatePence).toBe(50);});
it("returns null averages when there are no paid weeks",()=>{const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weeks:[]});expect(r.averageWeeklyPayPence).toBeNull();expect(r.averageHourlyRatePence).toBeNull();});
it("rejects weeks outside 104 weeks, duplicate dates and future weeks",()=>{expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weeks:[{...weeks(1)[0],weekEndingDate:"2024-11-01"}]})).toThrow(/104 weeks/);expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weeks:[weeks(1)[0],weeks(1)[0]]})).toThrow(/unique/);expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weeks:[{...weeks(1)[0],weekEndingDate:"2026-12-05"}]})).toThrow(/before the holiday/);});
it("rejects invalid money",()=>{expect(()=>calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weeks:[{...weeks(1)[0],normalRemunerationPence:-1}]})).toThrow(/integer pence/);});
it("calculates a weighted hourly average when weekly pay and hours vary",()=>{
 const variable=[
  {weekEndingDate:"2026-11-27",normalRemunerationPence:40_000,hoursWorked:40,eligible:true},
  {weekEndingDate:"2026-11-20",normalRemunerationPence:60_000,hoursWorked:30,eligible:true}
 ];
 const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weeks:variable});
 expect(r.weeksConsidered).toBe(2); expect(r.averageWeeklyPayPence).toBe(50_000); expect(r.averageHourlyRatePence).toBe(1_429);
});
it("excludes ineligible high-paid weeks from the variable-pay average",()=>{
 const variable=[
  {weekEndingDate:"2026-11-27",normalRemunerationPence:40_000,hoursWorked:40,eligible:true},
  {weekEndingDate:"2026-11-20",normalRemunerationPence:90_000,hoursWorked:30,eligible:false},
  {weekEndingDate:"2026-11-13",normalRemunerationPence:60_000,hoursWorked:30,eligible:true}
 ];
 const r=calculateHolidayPayAverage({holidayStartDate:"2026-12-05",weeks:variable});
 expect(r.weeksConsidered).toBe(2); expect(r.averageHourlyRatePence).toBe(1_429);
});
});