import { describe, expect, it } from "vitest";
import { parseHolidayReferenceCsv } from "../src/calculator/payroll/holiday-reference-csv";
describe("holiday reference CSV parser", () => {
 it("parses data with and without the documented header", () => {
  const row="2026-11-27,1000.25,40,true";
  expect(parseHolidayReferenceCsv(row)[0]).toEqual({weekEndingDate:"2026-11-27",normalRemunerationPence:100025,hoursWorked:40,eligible:true});
  expect(parseHolidayReferenceCsv("weekEndingDate,normalRemunerationGBP,hoursWorked,eligible\n"+row)).toHaveLength(1);
 });
 it("accepts yes/no eligibility and zero-pay weeks",()=>{
  const r=parseHolidayReferenceCsv("2026-11-27,0,0,no"); expect(r[0].eligible).toBe(false); expect(r[0].normalRemunerationPence).toBe(0);
 });
 it("rejects impossible dates and malformed rows",()=>{
  expect(()=>parseHolidayReferenceCsv("2026-02-30,100,40,true")).toThrow(/calendar date/);
  expect(()=>parseHolidayReferenceCsv("2026-11-27,100,40")).toThrow(/four comma-separated/);
 });
 it("rejects missing, negative and non-numeric values",()=>{
  expect(()=>parseHolidayReferenceCsv("")).toThrow(/at least one/);
  expect(()=>parseHolidayReferenceCsv("2026-11-27,-1,40,true")).toThrow(/remuneration/);
  expect(()=>parseHolidayReferenceCsv("2026-11-27,100,forty,true")).toThrow(/hours/);
  expect(()=>parseHolidayReferenceCsv("2026-11-27,100,40,maybe")).toThrow(/eligibility/);
 });
 it("rejects a header without data",()=>{
  expect(()=>parseHolidayReferenceCsv("weekEndingDate,normalRemunerationGBP,hoursWorked,eligible")).toThrow(/below the header/);
 });
});
