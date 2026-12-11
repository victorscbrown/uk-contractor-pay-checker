export interface HolidayEntitlementInput {
  hoursWorkedThisPeriod:number; openingAvailableHours:number; openingAccruedTotalHours:number;
  /** 5.6-week statutory maximum converted to hours for this worker's pattern. */
  statutoryCapHours:number; hoursTaken?:number;
}
export interface HolidayEntitlementResult {
  rawAccrualHours:number; accruedHoursThisPeriod:number; openingAvailableHours:number;
  hoursTaken:number; closingAvailableHours:number; openingAccruedTotalHours:number;
  closingAccruedTotalHours:number; statutoryCapHours:number; capReached:boolean; warnings:string[];
}
function check(v:number,n:string){if(!Number.isFinite(v)||v<0)throw new RangeError(n+" must be a non-negative number");}
/** Tracks statutory accrual and available leave; caller supplies the 5.6-week cap in hours. */
export function calculateHolidayEntitlement(i:HolidayEntitlementInput):HolidayEntitlementResult {
  check(i.hoursWorkedThisPeriod,"Hours worked"); check(i.openingAvailableHours,"Opening available hours");
  check(i.openingAccruedTotalHours,"Opening accrued total hours"); check(i.statutoryCapHours,"Statutory cap hours");
  const taken=i.hoursTaken??0; check(taken,"Hours taken");
  if(i.openingAvailableHours>i.openingAccruedTotalHours)throw new RangeError("Available hours cannot exceed total accrued entitlement");
  if(i.openingAccruedTotalHours>i.statutoryCapHours)throw new RangeError("Opening accrued entitlement cannot exceed the statutory cap");
  const raw=i.hoursWorkedThisPeriod*0.1207;
  const rounded=Math.floor(raw+0.5);
  const accrued=Math.min(rounded,Math.max(0,i.statutoryCapHours-i.openingAccruedTotalHours));
  const available=i.openingAvailableHours+accrued;
  if(taken>available)throw new RangeError("Hours taken cannot exceed the available accrued holiday balance");
  const total=i.openingAccruedTotalHours+accrued;
  return {rawAccrualHours:raw,accruedHoursThisPeriod:accrued,openingAvailableHours:i.openingAvailableHours,
    hoursTaken:taken,closingAvailableHours:available-taken,openingAccruedTotalHours:i.openingAccruedTotalHours,
    closingAccruedTotalHours:total,statutoryCapHours:i.statutoryCapHours,capReached:total>=i.statutoryCapHours,
    warnings:[
      "The statutory 5.6-week maximum is supplied in hours because conversion depends on the worker's working pattern.",
      "This tracks statutory minimum accrual only; contractual enhancements, carry-over, termination and special absence rules need separate treatment.",
      "The 12.07% method applies to qualifying irregular-hours and part-year workers for leave years beginning on or after 1 April 2024."
    ]};
}
