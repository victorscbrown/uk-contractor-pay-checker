import { describe, expect, it } from "vitest";
import { poundsToPence } from "../src/calculator/money";

/**
 * Historical source fixture: anonymised umbrella pay advice, pay date 12 Aug 2022.
 * This test checks only arithmetic printed on the document. It deliberately
 * does not treat 2022 tax/NI figures as expected outputs for the 2026/27 engine.
 */
describe("historical umbrella pay advice — arithmetic reconciliation", () => {
  const fundsReceived = poundsToPence(2500);
  const employerStatutoryCosts = poundsToPence(308.21);
  const employerPension = poundsToPence(25.41);
  const margin = poundsToPence(15);
  const grossPay = poundsToPence(2151.38);
  const salary = poundsToPence(1911.32);
  const holidayPay = poundsToPence(240.06);
  const tax = poundsToPence(570.40);
  const employeeNi = poundsToPence(134.55);
  const employeePension = poundsToPence(33.88);
  const netPay = poundsToPence(1412.55);

  it("reconciles assignment funds to employee gross pay", () => {
    expect(fundsReceived - employerStatutoryCosts - employerPension - margin).toBe(grossPay);
  });

  it("reconciles salary and holiday pay to gross pay", () => {
    expect(salary + holidayPay).toBe(grossPay);
  });

  it("reconciles employee deductions to net pay", () => {
    const deductions = tax + employeeNi + employeePension;
    expect(deductions).toBe(poundsToPence(738.83));
    expect(grossPay - deductions).toBe(netPay);
  });

  it("records that the payslip's date is outside the calculator tax year", () => {
    const payslipDate = new Date("2022-08-12T00:00:00Z");
    const taxYearStart = new Date("2026-04-06T00:00:00Z");
    expect(payslipDate.getTime()).toBeLessThan(taxYearStart.getTime());
  });
});
