import {describe,expect,it} from "vitest";
import {calculateHolidayEntitlement} from "../src/calculator/payroll/holiday-entitlement";
const base={hoursWorkedThisPeriod:100,openingAvailableHours:20,openingAccruedTotalHours:20,statutoryCapHours:224};
describe("statutory holiday entitlement",()=>{
it("accrues 12.07% rounded to whole hours",()=>{const r=calculateHolidayEntitlement(base);expect(r.accruedHoursThisPeriod).toBe(12);expect(r.closingAvailableHours).toBe(32);});
it("deducts leave taken from available but not accrued total",()=>{const r=calculateHolidayEntitlement({...base,hoursTaken:8});expect(r.closingAvailableHours).toBe(24);expect(r.closingAccruedTotalHours).toBe(32);});
it("caps accrual at statutory maximum",()=>{const r=calculateHolidayEntitlement({...base,openingAvailableHours:220,openingAccruedTotalHours:220,statutoryCapHours:224});expect(r.accruedHoursThisPeriod).toBe(4);expect(r.capReached).toBe(true);});
it("rejects excess leave and invalid opening balance",()=>{expect(()=>calculateHolidayEntitlement({...base,hoursTaken:33})).toThrow(/available accrued/);expect(()=>calculateHolidayEntitlement({...base,openingAccruedTotalHours:225})).toThrow(/statutory cap/);});
});