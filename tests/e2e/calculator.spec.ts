import axe from "axe-core";
import { expect, test, type Page } from "@playwright/test";

/** Pre-filled settings (pay, tax, pension, loans, holiday) live in a collapsed panel; open it before using them. */
async function openSettings(page: Page) {
  const panel = page.locator("details.settings-panel");
  if ((await panel.getAttribute("open")) === null) await panel.locator(":scope > summary").click();
  await expect(panel).toHaveAttribute("open", "");
}

test("field labels and helper descriptions remain distinct through nested input wrappers", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);

  const dayRate = page.getByRole("spinbutton", { name: "Contract day rate" });
  await expect(dayRate).toHaveAccessibleName("Contract day rate");
  await expect(dayRate).toHaveAccessibleDescription("Before VAT. Enter the rate paid to the umbrella, not your take-home rate.");

  const margin = page.getByRole("spinbutton", { name: "Umbrella margin per week" });
  await expect(margin).toHaveAccessibleName("Umbrella margin per week");
  await expect(margin).toHaveAccessibleDescription("Pre-filled from the provider list where published. Check your own Key Information Document or agreement and edit this amount if it differs.");

  const frequency = page.getByRole("combobox", { name: "Pay frequency" });
  await expect(frequency).toHaveAccessibleName("Pay frequency");

  const holidayToggle = page.getByRole("checkbox", { name: "Include statutory holiday-pay treatment" });
  await expect(holidayToggle).toHaveAccessibleName("Include statutory holiday-pay treatment");
  await expect(holidayToggle).toHaveAccessibleDescription("For eligible irregular-hours and part-year workers only.");

  await page.locator("details.optional-deductions").locator(":scope > summary").click();
  const pensionToggle = page.getByRole("checkbox", { name: "Workplace pension (auto-enrolment)" });
  await expect(pensionToggle).toHaveAccessibleName("Workplace pension (auto-enrolment)");
  await expect(pensionToggle).toHaveAccessibleDescription("On by default: umbrellas must enrol eligible workers. Turn off if you have opted out; both your and the employer contributions then stop.");
  await expect(pensionToggle).toBeChecked();

  const employeeContribution = page.getByRole("spinbutton", { name: "Employee contribution" });
  await expect(employeeContribution).toHaveAccessibleName("Employee contribution");
  await expect(employeeContribution).toHaveAccessibleDescription("Percentage of qualifying earnings (£6,240 to £50,270 a year), not your full pay.");

  const pensionTreatment = page.getByRole("combobox", { name: "Pension tax treatment" });
  await expect(pensionTreatment).toHaveAccessibleName("Pension tax treatment");
  await expect(pensionTreatment).toHaveAccessibleDescription("Relief at source: 80% comes out of your pay and the provider adds 20%. Net pay: the full amount comes out before Income Tax. Check your payslip if unsure.");

  await page.locator("details.advanced-options").locator(":scope > summary").click();
  const employerPension = page.getByRole("spinbutton", { name: "Employer pension cost (% of qualifying earnings)" });
  await expect(employerPension).toHaveAccessibleName("Employer pension cost (% of qualifying earnings)");
  await expect(employerPension).toHaveAccessibleDescription("3% is the auto-enrolment minimum, worked out on qualifying earnings. It is funded from your assignment rate before gross pay.");
});

test("every visible form control has an accessible name across optional and advanced states", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  await expect(page.getByRole("link", { name: "UK Contractor Pay Checker", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Calculate my take-home", exact: true })).toBeVisible();

  await page.locator("details.optional-deductions").locator(":scope > summary").click();
  await page.locator("details.advanced-options").locator(":scope > summary").click();

  const pensionToggle = page.getByRole("checkbox", { name: "Workplace pension (auto-enrolment)" });
  await expect(pensionToggle).toBeChecked();

  const holidayToggle = page.getByRole("checkbox", { name: "Include statutory holiday-pay treatment" });
  await page.locator(".toggle-row").filter({ hasText: "Include statutory holiday-pay treatment" }).locator(".switch-track").click();
  await expect(holidayToggle).toBeChecked();
  await page.getByLabel("Holiday hours taken in this pay period").fill("8");
  await expect(page.getByLabel("First day of holiday")).toBeVisible();
  await expect(page.getByLabel("Holiday-pay reference history (up to 104 weeks)")).toBeVisible();

  await page.getByLabel("PAYE calculation basis").selectOption("cumulative");
  await page.getByLabel("Pay period number").fill("2");

  const controls = page.locator("input:not([type=hidden]), select, textarea");
  const ids = await controls.evaluateAll(elements => elements.map(element => element.id).filter(Boolean));
  expect(new Set(ids).size, "Each form control should have a unique id").toBe(ids.length);
  const count = await controls.count();
  let visibleControls = 0;

  for (let index = 0; index < count; index += 1) {
    const control = controls.nth(index);
    if (!(await control.isVisible())) continue;
    visibleControls += 1;
    await expect(control, `Visible form control at index ${index} should have an accessible name`).toHaveAccessibleName(/.+/);
  }

  expect(visibleControls).toBeGreaterThan(15);
});

test("expired local recovery data is discarded after 10 minutes of inactivity", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ukcpc:v2:dayRate", JSON.stringify({ value: "999", expiresAt: Date.now() - 1 }));
    localStorage.setItem("ukcpc:v2:umbrellaMarginPerWeek", JSON.stringify({ value: "99", expiresAt: Date.now() - 1 }));
  });
  await page.goto("/");
  await expect(page.getByLabel(/Contract day rate/)).toHaveValue("");
  await expect(page.getByLabel(/Umbrella margin per week/)).toHaveValue("");
  const expiredKeys = await page.evaluate(() => [
    localStorage.getItem("ukcpc:v2:dayRate"),
    localStorage.getItem("ukcpc:v2:umbrellaMarginPerWeek")
  ].map(value => value === null ? null : JSON.parse(value) as { value: string; expiresAt: number }));
  // Expired values must not be restored. The state hook may then write fresh blank defaults.
  expect(expiredKeys[0]?.value ?? "").toBe("");
  expect(expiredKeys[1]?.value ?? "").toBe("");
  expect(expiredKeys.every(value => value === null || value.expiresAt > Date.now())).toBe(true);
});

test("app restart does not reset an expired inactivity deadline or retain comparisons", async ({ page }) => {
  await page.addInitScript(() => {
    const expiredActivity = Date.now() - (11 * 60 * 1000);
    localStorage.setItem("ukcpc:v2:lastActivityAt", String(expiredActivity));
    localStorage.setItem("ukcpc:v2:dayRate", JSON.stringify({ value: "650", expiresAt: Date.now() + 60 * 60 * 1000 }));
    localStorage.setItem("ukcpc:v2:comparisonScenarios", JSON.stringify({ value: [{ id: "old-offer" }], expiresAt: Date.now() + 60 * 60 * 1000 }));
  });

  await page.goto("/");
  await expect(page.getByLabel(/Contract day rate/)).toHaveValue("");
  await expect(page.getByRole("heading", { name: /Compare your estimates/ })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("ukcpc:v2:comparisonScenarios"))).toBeNull();
});

test("calculator activity extends the 10-minute recovery window for all saved values", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");

  const before = await page.evaluate(() => ({
    dayRate: (JSON.parse(localStorage.getItem("ukcpc:v2:dayRate") || "{}") as { expiresAt?: number }).expiresAt,
    margin: (JSON.parse(localStorage.getItem("ukcpc:v2:umbrellaMarginPerWeek") || "{}") as { expiresAt?: number }).expiresAt
  }));

  await page.getByLabel(/Contract day rate/).press("Tab");

  const after = await page.evaluate(() => ({
    dayRate: (JSON.parse(localStorage.getItem("ukcpc:v2:dayRate") || "{}") as { expiresAt?: number }).expiresAt,
    margin: (JSON.parse(localStorage.getItem("ukcpc:v2:umbrellaMarginPerWeek") || "{}") as { expiresAt?: number }).expiresAt
  }));

  expect(after.dayRate).toBeGreaterThan(before.dayRate ?? 0);
  expect(after.margin).toBeGreaterThan(before.margin ?? 0);
  expect((after.dayRate ?? 0) - Date.now()).toBeGreaterThan(9 * 60 * 1000);
  expect((after.margin ?? 0) - Date.now()).toBeLessThanOrEqual(10 * 60 * 1000);
});

test("calculator inputs and result recover after a full page reload", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".net-figure")).toContainText("£6,095.36");

  await page.screenshot({ animations: "disabled" });
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await page.reload();

  await expect(page.locator(".net-figure")).toContainText("£6,095.36");
  await expect(page.getByLabel(/Contract day rate/)).toHaveValue("500");
  await expect(page.getByLabel(/Umbrella margin per week/)).toHaveValue("25");
});

test("contract estimates can be saved, compared, removed and recovered locally", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const dayRate = page.getByLabel(/Contract day rate/);
  const margin = page.getByLabel(/Umbrella margin per week/);
  const calculate = page.getByRole("button", { name: /Calculate my take-home/ });

  await dayRate.fill("500");
  await margin.fill("25");
  await calculate.click();
  await expect(page.getByText(/Comparing contract offers\?/)).toBeVisible();
  await page.getByRole("button", { name: "Save this estimate for comparison" }).click();
  await expect(page.locator(".comparison-card")).toHaveCount(1);
  await expect(page.locator(".comparison-card").first()).toContainText("£500.00 / day");
  await expect(page.locator(".comparison-card").first()).toContainText("Take-home per working month");

  await dayRate.fill("550");
  await calculate.click();
  await page.getByRole("button", { name: "Save this estimate for comparison" }).click();
  await expect(page.locator(".comparison-card")).toHaveCount(2);
  await expect(page.locator(".comparison-card").nth(1)).toContainText("£550.00 / day");

  await dayRate.fill("600");
  await calculate.click();
  await page.getByRole("button", { name: "Save this estimate for comparison" }).click();
  await expect(page.locator(".comparison-card")).toHaveCount(3);
  await expect(page.locator(".comparison-count")).toHaveText("3/3 saved");
  await expect(page.locator(".save-comparison-button")).toBeDisabled();

  await page.reload();
  await expect(page.locator(".comparison-card")).toHaveCount(3);
  await expect(page.locator(".comparison-card").nth(0)).toContainText("£500.00 / day");
  await expect(page.locator(".comparison-card").nth(1)).toContainText("£550.00 / day");
  await expect(page.locator(".comparison-card").nth(2)).toContainText("£600.00 / day");

  await page.getByRole("button", { name: "Remove scenario 2" }).click();
  await expect(page.locator(".comparison-card")).toHaveCount(2);
  await expect(page.locator(".save-comparison-button")).toBeEnabled();
  const layout = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth
  }));
  expect(layout.page).toBeLessThanOrEqual(layout.viewport);
});

test("dedicated WhatsApp link opens with a pre-filled estimate summary", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();

  const whatsappLink = page.getByRole("link", { name: /Share via WhatsApp/ });
  await expect(whatsappLink).toBeVisible();
  await expect(whatsappLink).toHaveAttribute("target", "_blank");
  const href = await whatsappLink.getAttribute("href");
  expect(href).toContain("https://wa.me/?text=");
  const sharedText = decodeURIComponent(new URL(href!).searchParams.get("text") ?? "");
  expect(sharedText).toContain("£6,095.36");
  expect(sharedText).toContain("• Day rate: £500.00");
  expect(sharedText).toContain("Illustrative estimate only");
  expect(sharedText).toContain("http://127.0.0.1:4173");
});

test("shared summary reconciles from assignment income to take-home, including pension and student loan", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.locator("details.optional-deductions > summary").click();
  await page.getByLabel("Student loan plan").selectOption("plan-2");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  const href = await page.getByRole("link", { name: /Email my result/ }).getAttribute("href");
  const text = decodeURIComponent(href!.split("&body=")[1]!).replace(/\r\n/g, "\n");

  expect(text).toContain("• Paid: Monthly · tax code 1257L · England");
  expect(text).toContain("• Umbrella margin: £108.33 per month");
  expect(text).toContain("• Student loan: −£");
  // Every money line in the breakdown must reconcile to the take-home figure.
  const section = text.split("WHERE THE MONEY GOES")[1]!.split("Illustrative")[0]!;
  const pence = (line: string) => Math.round(Number(line.replace(/[^0-9.]/g, "")) * 100);
  const lines = section.split("\n").filter(line => line.startsWith("• "));
  const assignment = pence(lines.find(line => line.startsWith("• Assignment income"))!);
  const takeHome = pence(lines.find(line => line.startsWith("• Take-home"))!);
  const deductions = lines.filter(line => line.includes("−")).reduce((sum, line) => sum + pence(line), 0);
  expect(assignment - deductions).toBe(takeHome);
  expect(text).toContain(`Take-home: ${(takeHome / 100).toLocaleString("en-GB", { style: "currency", currency: "GBP" })} per working month`);
});
test("Email my result opens a mail draft with a subject, line breaks and a reconciling breakdown", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  // Brookson's £18 weekly margin leaves a 1p rounding balance in the monthly reconciliation.
  await page.getByLabel("Umbrella company").selectOption("brookson");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  const href = await page.getByRole("link", { name: /Email my result/ }).getAttribute("href");
  expect(href).toMatch(/^mailto:\?subject=My%20contractor%20take-home%20estimate&body=/);
  expect(href).toContain("%0D%0A");
  const body = decodeURIComponent(href!.split("&body=")[1]!);
  expect(body.split("\r\n")[0]).toBe("UK CONTRACTOR PAY CHECKER");
  expect(body).toContain("• Umbrella: Brookson Solutions · margin £78.00 per month");
  const pence = (line: string) => Math.round(Number(line.replace(/[^0-9.]/g, "")) * 100);
  const lines = body.split("WHERE THE MONEY GOES")[1]!.split("Illustrative")[0]!.split("\r\n").filter(line => line.startsWith("• "));
  const assignment = pence(lines.find(line => line.startsWith("• Assignment income"))!);
  const employerCosts = pence(lines.find(line => line.startsWith("• Umbrella margin and employer costs"))!);
  const gross = pence(lines.find(line => line.startsWith("• Gross pay"))!);
  const takeHome = pence(lines.find(line => line.startsWith("• Take-home"))!);
  expect(assignment - employerCosts).toBe(gross);
  const employeeDeductions = lines.filter(line => line.includes("−") && !line.startsWith("• Umbrella margin")).reduce((sum, line) => sum + pence(line), 0);
  expect(gross - employeeDeductions).toBe(takeHome);
});

test("WhatsApp summary bolds the take-home figure and names the selected umbrella", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel("Umbrella company").selectOption("giant");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  const href = await page.getByRole("link", { name: /Share via WhatsApp/ }).getAttribute("href");
  const text = new URL(href!).searchParams.get("text") ?? "";
  expect(text).toMatch(/^UK CONTRACTOR PAY CHECKER/);
  expect(text).toMatch(/\*Take-home: £[\d,]+\.\d{2} per working month\*/);
  expect(text).toContain("• Umbrella: Giant Professional · margin");
});

test("result offers WhatsApp and Email as the main share actions, with Copy summary as a fallback", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "Clipboard permissions are granted through Chromium only.");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.getByRole("link", { name: /Share via WhatsApp/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Email my result/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Share my result/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Copy summary" }).click();
  await expect(page.locator(".share-notice")).toHaveText("Summary copied. Paste it into a message, email or document.");
  expect(new URL(page.url()).hostname).toBe("127.0.0.1");
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("Take-home: £6,095.36 per working month");
  expect(copied).toContain("WHERE THE MONEY GOES (per month)");
});
test("calculator renders and produces an umbrella PAYE estimate", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  await expect(page).toHaveTitle(/Inside IR35 Umbrella Calculator/);
  await expect(page.getByRole("heading", { level: 1, name: "Umbrella take-home pay calculator" })).toBeVisible();
  await expect(page.getByText(/This estimates your pay only\. It does not check umbrella-company or agency compliance/i)).toBeVisible();

  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();

  await expect(page.getByText("Estimated take-home per working month", { exact: true })).toBeVisible();
  await expect(page.locator(".result-line").filter({ hasText: "PAYE calculation basis" })).toContainText("Non-cumulative (Week 1 / Month 1)");
  await expect(page.locator(".result-line").filter({ hasText: "Total employee deductions" })).toContainText("−£");
  await expect(page.locator(".result-line").filter({ hasText: "Income Tax" })).toContainText("−£");
  await expect(page.locator(".result-line").filter({ hasText: "Employee National Insurance" })).toContainText("−£");
  await expect(page.locator(".result-line").filter({ hasText: "Employee pension from pay (relief at source)" })).toContainText("−£");
  await expect(page.locator(".result-line").filter({ hasText: "Employer pension cost" })).not.toContainText("£0.00");
  await expect(page.locator(".result-line").filter({ hasText: "Student loan" })).toHaveCount(0);
  await expect(page.locator(".result-subtotal")).toContainText("Subtotal · not an additional deduction");
  await expect(page.locator(".result-subtotal")).toContainText("Employer-side costs and umbrella margin");
  await expect(page.locator(".gross-callout")).toContainText("Gross employment pay before employee deductions");
  await expect(page.locator(".result-subtotal")).toBeVisible();
  await expect(page.locator(".result-assumptions")).toBeVisible();
  await expect(page.locator(".result-assumptions")).toContainText("Important assumptions and limitations");
  // Headline, caveat and share actions come first; the full breakdown follows in its own section.
  const order = await page.evaluate(() => {
    const before = (a: string, b: string) => Boolean(document.querySelector(a)!.compareDocumentPosition(document.querySelector(b)!) & Node.DOCUMENT_POSITION_FOLLOWING);
    return {
      assumptionsBeforeShare: before(".result-assumptions", ".whatsapp-share-button"),
      shareBeforeBreakdown: before(".whatsapp-share-button", ".breakdown-panel"),
      breakdownOutsideResultCard: document.querySelector(".result-panel .result-line") === null,
    };
  });
  expect(order).toEqual({ assumptionsBeforeShare: true, shareBeforeBreakdown: true, breakdownOutsideResultCard: true });
  // The key caveat is always visible; the full list is one tap away so the breakdown stays close to the headline.
  await expect(page.locator(".result-assumptions .assumptions-summary")).toContainText("Indicative 2026/27 estimate, not a payslip");
  const allAssumptions = page.locator(".result-assumptions .assumptions-details");
  await expect(allAssumptions).not.toHaveAttribute("open", "");
  await expect(allAssumptions.locator("li").first()).toBeHidden();
  await allAssumptions.locator("summary").click();
  await expect(allAssumptions.locator("li").first()).toBeVisible();
  await expect(allAssumptions).toContainText("The pension estimator uses statutory qualifying earnings");
  await expect(page.locator(".breakdown-panel .mini-heading")).toHaveText([
    "How your assignment rate is used",
    "How gross employment pay becomes take-home"
  ]);
  const resultSequence = await page.locator(".breakdown-panel").evaluate(panel => {
    const labels = Array.from(panel.querySelectorAll(".mini-heading, .gross-callout, .result-total"))
      .map(element => (element.textContent || "").trim());
    return labels;
  });
  expect(resultSequence.indexOf("How your assignment rate is used")).toBeLessThan(
    resultSequence.findIndex(label => label.includes("Gross employment pay before employee deductions"))
  );
  expect(resultSequence.indexOf("How gross employment pay becomes take-home")).toBeLessThan(
    resultSequence.findIndex(label => label.includes("Estimated take-home"))
  );

  await expect(page.locator(".net-figure")).toContainText("£");
  await expect(page.getByText("Gross employment pay before employee deductions")).toBeVisible();
  await expect(page.getByRole("status")).toContainText(/Estimate calculated\. Estimated take-home per working month:/);

  await page.locator("details.optional-deductions > summary").click();
  await page.getByLabel("Pension tax treatment").selectOption("net-pay");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".result-line").filter({ hasText: "Employee pension from pay (net pay)" })).toContainText("−£");

  await page.getByLabel(/Contract day rate/).fill("550");
  await expect(page.getByText("Estimated take-home per working month", { exact: true })).toHaveCount(0);
});

test("turning the workplace pension off stops both employee and employer contributions", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.locator(".toggle-row").filter({ hasText: "Workplace pension (auto-enrolment)" }).locator(".switch-track").click();
  await expect(page.getByRole("checkbox", { name: "Workplace pension (auto-enrolment)" })).not.toBeChecked();
  await expect(page.getByLabel("Employer pension cost (% of qualifying earnings)")).toHaveCount(0);
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".result-line").filter({ hasText: "Employer pension cost" })).toContainText("£0.00");
  await expect(page.locator(".result-line").filter({ hasText: "Employee pension from pay" })).toHaveCount(0);
  // Opted out: no pension deductions, so take-home is higher than the £6,095.36 enrolled default.
  await expect(page.locator(".net-figure")).toContainText("£6,297.51");
});

test("optional deductions stay out of the initial form until requested", async ({ page }) => {
  await page.goto("/");
  // Pre-filled settings are summarised in one collapsed line so Calculate stays close to the essentials.
  const settings = page.locator("details.settings-panel");
  await expect(settings).not.toHaveAttribute("open", "");
  await expect(settings.locator(".settings-summary")).toHaveText("Monthly pay · 1257L · England · Pension 5% + 3%");
  await openSettings(page);
  const optional = page.locator("details.optional-deductions");
  await expect(optional).toBeVisible();
  await expect(optional).not.toHaveAttribute("open", "");
  await expect(page.getByText("Open only if this applies to you")).toBeVisible();
  // The workplace pension is on by default, so it sits outside the collapsed student-loan panel.
  await expect(page.getByRole("checkbox", { name: "Workplace pension (auto-enrolment)" })).toBeChecked();
  await expect(page.getByLabel("Employee contribution")).toBeVisible();
  await optional.locator(":scope > summary").click();
  await expect(optional).toHaveAttribute("open", "");
  await expect(page.getByLabel("Student loan plan")).toBeVisible();
});


test("standard estimate keeps specialist payroll and holiday fields out of the default journey", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);

  await expect(page.getByLabel("PAYE calculation basis")).toHaveValue("non-cumulative");
  await expect(page.getByLabel("Tax code")).toHaveAccessibleDescription(
    "Usually 1257L. Check your payslip or the HMRC app. Not supported: K codes, M, N and T suffixes, and Scottish SD0/SD1."
  );
  await expect(page.getByLabel("Gross employment pay on your previous payslip")).toHaveCount(0);
  await expect(page.getByLabel("Income Tax already paid")).toHaveCount(0);
  await expect(page.getByLabel("Current hourly rate")).toHaveCount(0);
  await expect(page.getByLabel("Holiday-pay reference history (up to 104 weeks)")).toHaveCount(0);

  await page.getByLabel("PAYE calculation basis").selectOption("cumulative");
  await expect(page.getByText(/Cumulative estimates cover standard pay periods for one employment only/)).toBeVisible();
  await expect(page.getByLabel("Pay period number")).toBeVisible();
  await page.getByLabel("Pay period number").fill("2");
  await expect(page.getByLabel("Gross employment pay on your previous payslip")).toBeVisible();

  await page.locator(".holiday-section .switch-track").click();
  await expect(page.getByLabel("Current hourly rate")).toBeVisible();
  await expect(page.getByLabel("Statutory annual cap for your working pattern (hours)")).toBeVisible();

  const advancedCosts = page.locator(".form-section").filter({ hasText: "Pay and tax" }).locator("details.advanced-options");
  await expect(advancedCosts).toBeVisible();
  await expect(advancedCosts).not.toHaveAttribute("open", "");
  await expect(advancedCosts.getByText("Advanced assignment cost assumptions")).toBeVisible();
  await advancedCosts.locator(":scope > summary").click();
  await expect(advancedCosts.getByLabel("Apprenticeship Levy allocation")).toBeVisible();
  // Defaults reflect typical umbrella practice: the levy is passed on and the auto-enrolment minimum applies.
  await expect(advancedCosts.getByLabel("Apprenticeship Levy allocation")).toHaveValue("0.5");
  await expect(advancedCosts.getByLabel("Employer pension cost (% of qualifying earnings)")).toHaveCount(0);
  await expect(page.locator(".pension-fields").getByLabel("Employer pension cost (% of qualifying earnings)")).toHaveValue("3");
  await expect(page.locator(".pension-fields").getByLabel("Employee contribution")).toHaveValue("5");
  await expect(page.locator(".optional-deductions details.advanced-options")).toHaveCount(0);
});

test("PAYE basis guidance explains when to use cumulative and Week 1 / Month 1", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);

  const basis = page.getByLabel("PAYE calculation basis");
  await expect(basis).toHaveValue("non-cumulative");
  await expect(page.getByLabel("Tax code")).toHaveAccessibleDescription(/Not supported: K codes, M, N and T suffixes/);
  await expect(basis).toHaveAccessibleDescription(
    "Works out tax for each payday on its own. For a steady contract this gives the same tax over a full year as cumulative PAYE."
  );

  await basis.selectOption("cumulative");
  await expect(basis).toHaveAccessibleDescription(
    "Uses your taxable pay and Income Tax paid so far since 6 April. For later pay periods, enter the year-to-date figures from your previous payslip."
  );
  await expect(page.getByText(/Cumulative estimates cover standard pay periods for one employment only/)).toBeVisible();
});

test("holiday accrual can be included in the take-home estimate", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.locator(".holiday-section .switch-track").click();
  await expect(page.getByRole("checkbox", { name: "Include statutory holiday-pay treatment" })).toBeChecked();
  await page.getByLabel("Current hourly rate").fill("25");
  await page.getByLabel("Total holiday entitlement accrued so far (hours)").fill("0");
  await page.getByLabel("Statutory annual cap for your working pattern (hours)").fill("224");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();

  await expect(page.getByText("Accrued holiday value (not cash pay)")).toBeVisible();
  await expect(page.getByLabel("Holiday-pay reference history (up to 104 weeks)")).toHaveCount(0);
  await expect(page.getByText(/accrual-only estimate: no historic pay data is needed/i)).toBeVisible();
  await expect(page.getByText("Statutory holiday accrual this period")).toBeVisible();
  await expect(page.getByText("Closing available holiday balance")).toBeVisible();
  await expect(page.getByText(/does not calculate additional holiday accrual or average holiday-pay payments during sickness or statutory family leave/i)).toBeVisible();
  await expect(page.getByText(/employers in Great Britain must keep adequate annual-leave and holiday-pay records for six years/i)).toBeVisible();
});

test("rolled-up holiday pay continues to track leave accrued and taken", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.locator(".holiday-section .switch-track").click();
  await page.getByLabel(/Holiday-pay treatment/).selectOption("rolled-up");
  await expect(page.getByLabel("Current hourly rate")).toHaveCount(0);
  await page.getByLabel("Total holiday entitlement accrued so far (hours)").fill("0");
  await page.getByLabel("Statutory annual cap for your working pattern (hours)").fill("224");
  await page.getByLabel("Opening accrued holiday balance (hours)").fill("8");
  await page.getByLabel("Total holiday entitlement accrued so far (hours)").fill("8");
  await page.getByLabel("Holiday hours taken in this pay period").fill("4");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();

  await expect(page.getByText("Statutory holiday accrual this period")).toBeVisible();
  await expect(page.getByText("Holiday hours taken", { exact: true })).toBeVisible();
  await expect(page.locator(".result-line").filter({ hasText: "Closing available holiday balance" })).toContainText("9.0 hrs");
  await expect(page.getByText("Rolled-up holiday pay included in gross")).toBeVisible();
  await expect(page.getByText("Holiday pay included in gross", { exact: true })).toHaveCount(0);
});

test("mobile layout places the calculator before the results", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile viewport check runs in the mobile Chromium project.");
  await page.goto("/");
  const calculator = await page.locator(".calculator-panel").boundingBox();
  const results = await page.locator(".results-column").boundingBox();

  expect(calculator).not.toBeNull();
  expect(results).not.toBeNull();
  expect(calculator!.y).toBeLessThan(results!.y);
  await expect(page.getByRole("button", { name: /Calculate my take-home/ })).toBeVisible();
});


test("mobile calculation announces the result, scrolls it into view and preserves touch target sizes", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile interaction checks run in the mobile Chromium project.");
  for (const width of [375, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(dimensions.document, JSON.stringify({ width, ...dimensions })).toBeLessThanOrEqual(dimensions.viewport);
    if (width === 390) {
      await page.getByLabel(/Contract day rate/).fill("500");
      await page.getByLabel(/Umbrella margin per week/).fill("20");
      await page.getByRole("button", { name: /Calculate my take-home/ }).click();
      const resultPanel = page.locator(".result-panel");
      await expect(page.getByRole("button", { name: /Calculate my take-home/ })).toBeFocused();
      await expect(page.getByRole("status")).toContainText(/Estimate calculated/);
      await expect(resultPanel.getByText("Estimated take-home per working month", { exact: true })).toBeVisible();
      const box = await resultPanel.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.y).toBeLessThan(844);
      const field = await page.getByLabel(/Contract day rate/).boundingBox();
      const toggle = await page.locator(".holiday-section .switch").boundingBox();
      expect(field?.height).toBeGreaterThanOrEqual(48);
      expect(toggle?.width).toBeGreaterThanOrEqual(44);
      expect(toggle?.height).toBeGreaterThanOrEqual(44);
    }
  }
});

test("cumulative PAYE accepts year-to-date figures for a later pay period", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  await page.getByLabel(/Contract day rate/).fill("200");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.getByLabel("PAYE calculation basis").selectOption("cumulative");
  await page.getByLabel("Pay period number").fill("2");
  await expect(page.getByText(/calculator adds this period’s estimated gross pay and pension contribution automatically/i)).toBeVisible();
  await page.getByLabel("Gross employment pay on your previous payslip").fill("6000");
  const taxPaid = page.getByRole("spinbutton", { name: "Income Tax paid on your previous payslip" });
  await expect(taxPaid).toHaveAccessibleDescription("Enter the total Income Tax deducted so far this tax year, before the current pay period.");
  await taxPaid.fill("100");

  await page.locator(".optional-deductions > summary").click();
  await page.getByLabel("Pension tax treatment").selectOption("net-pay");
  await page.getByLabel("Gross net-pay pension contributions on your previous payslip").fill("200");

  await page.getByRole("button", { name: /Calculate my take-home/ }).click();

  await expect(page.getByText("Estimated take-home per working month", { exact: true })).toBeVisible();
  await expect(page.locator(".result-line").filter({ hasText: "PAYE calculation basis" })).toContainText("Cumulative (period 2)");
  await expect(page.locator(".assumptions-panel")).toContainText(/Cumulative PAYE assumes the supplied year-to-date gross pay/);
  await expect(page.locator(".assumptions-panel")).toContainText(/week 53, extra fortnightly or four-weekly paydays/);
  await expect(page.locator(".net-figure")).toContainText("£");
});

test("shows a clear validation error when the umbrella margin exceeds assignment income", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("100");
  await page.getByLabel(/Umbrella margin per week/).fill("600");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();

  const errorSummary = page.getByRole("alert");
  await expect(errorSummary).toContainText("We couldn’t calculate your estimate.");
  await expect(errorSummary).toContainText(/margin cannot exceed assignment income/i);
  await expect(errorSummary).toContainText("Your entries have been kept.");
  await expect(errorSummary).toBeFocused();
  await expect(page.getByLabel(/Contract day rate/)).toHaveValue("100");
  await expect(page.getByLabel(/Umbrella margin per week/)).toHaveValue("600");
  await expect(page.getByText("Estimated take-home per working month", { exact: true })).toHaveCount(0);

  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.getByText("Estimated take-home per working month", { exact: true })).toBeVisible();
});


test("holiday reference history enforces the selected complete pay-week ending day", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.locator(".holiday-section .switch-track").click();
  await page.getByLabel("Current hourly rate").fill("25");
  await page.getByLabel("Total holiday entitlement accrued so far (hours)").fill("0");
  await page.getByLabel("Statutory annual cap for your working pattern (hours)").fill("224");
  await page.getByLabel("Opening accrued holiday balance (hours)").fill("8");
  await page.getByLabel("Total holiday entitlement accrued so far (hours)").fill("8");
  await page.getByLabel("Holiday hours taken in this pay period").fill("8");
  const historyGuidance = page.locator("details.holiday-history-guidance");
  await expect(historyGuidance).toBeVisible();
  await expect(historyGuidance).not.toHaveAttribute("open", "");
  await historyGuidance.locator(":scope > summary").click();
  await expect(historyGuidance).toContainText("latest 52 eligible paid weeks");
  await expect(historyGuidance).toContainText("A holiday-only week can have 0 hours worked");
  await expect(historyGuidance.locator("pre")).toContainText("2026-11-28,1000.00,40,true");

  await expect(page.getByLabel("Holiday-pay reference history (up to 104 weeks)")).toBeVisible();
  await page.getByLabel("First day of holiday").fill("2026-12-05");
  await page.getByLabel("Your normal pay-week ending day").selectOption("5");
  await page.getByLabel("Holiday-pay reference history (up to 104 weeks)").fill(
    "2026-12-04,1000,40,true\n2026-11-27,950,38,true"
  );
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  const calculationErrors = await page.locator('[role="alert"]').allTextContents();
  expect(calculationErrors, calculationErrors.join("; ")).toEqual([]);
  await expect(page.locator(".result-line").filter({ hasText: "Average hourly rate used for holiday pay" })).toContainText("£25.00");
  await expect(page.locator(".result-line").filter({ hasText: "Eligible paid weeks used" })).toContainText("2 of up to 52");
  await expect(page.locator(".result-line").filter({ hasText: "Weeks covered" })).toContainText("27/11/2026 – 04/12/2026");

  await page.getByLabel("Your normal pay-week ending day").selectOption("6");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.getByRole("alert")).toContainText(/selected pay-week ending day/);
});

test("keyboard users can skip directly to the main calculator content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Skip to calculator" });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});


test("keyboard focus indicators remain visibly high contrast on fields and custom switches", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  const dayRate = page.getByLabel(/Contract day rate/);
  await dayRate.focus();
  const fieldFocus = await dayRate.evaluate(element => {
    const style = getComputedStyle(element);
    return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth, outlineColor: style.outlineColor };
  });
  expect(fieldFocus.outlineStyle).toBe("solid");
  expect(fieldFocus.outlineWidth).toBe("3px");
  expect(fieldFocus.outlineColor).toBe("rgb(7, 95, 83)");

  const holidayToggle = page.getByRole("checkbox", { name: "Include statutory holiday-pay treatment" });
  await page.getByRole("button", { name: /Calculate my take-home/ }).focus();
  await page.keyboard.press("Shift+Tab");
  await expect(holidayToggle).toBeFocused();
  const switchFocus = await holidayToggle.evaluate(element => {
    const control = element.closest(".switch") as HTMLElement;
    const style = getComputedStyle(control);
    return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth, outlineColor: style.outlineColor };
  });
  expect(switchFocus.outlineStyle).toBe("solid");
  expect(switchFocus.outlineWidth).toBe("3px");
  expect(switchFocus.outlineColor).toBe("rgb(7, 95, 83)");
});


test("secondary text and essential control boundaries meet contrast thresholds", async ({ page }) => {
  await page.goto("/");
  await page.locator("details.optional-deductions").evaluate(element => { (element as HTMLDetailsElement).open = true; });
  await page.locator("details.advanced-options").evaluate(element => { (element as HTMLDetailsElement).open = true; });
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".pension-note")).toBeVisible();

  const measurements = await page.evaluate(() => {
    const rgb = (value: string) => {
      const parts = value.match(/[\d.]+/g);
      return parts ? parts.slice(0, 3).map(Number) : null;
    };
    const luminance = (value: string) => {
      const channels = rgb(value);
      if (!channels) throw new Error(`Cannot parse computed colour: ${value}`);
      const linear = channels.map(channel => {
        const scaled = channel / 255;
        return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    };
    const contrast = (foreground: string, background = "rgb(255, 255, 255)") => {
      const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
      return (values[0] + 0.05) / (values[1] + 0.05);
    };
    const textSelectors = [
      ".field-hint",
      ".inline-guidance",
      ".hero-aside p",
      ".pension-note span",
      ".input-with-prefix > span",
      ".input-with-suffix > span"
    ];
    const text = textSelectors.flatMap(selector =>
      [...document.querySelectorAll(selector)].map(element => {
        const color = getComputedStyle(element).color;
        return { selector, color, ratio: contrast(color) };
      })
    );
    const input = document.querySelector(".field input");
    const tracks = [...document.querySelectorAll(".switch-track")].map(track => {
      const background = getComputedStyle(track).backgroundColor;
      return { background, ratio: contrast(background) };
    });
    const inputBorder = getComputedStyle(input!).borderTopColor;
    return {
      text,
      inputBorder,
      inputBorderRatio: contrast(inputBorder),
      tracks
    };
  });

  expect(measurements.text.length).toBeGreaterThan(0);
  for (const item of measurements.text) {
    expect(item.ratio, `${item.selector} ${item.color}`).toBeGreaterThanOrEqual(4.5);
  }
  expect(measurements.inputBorderRatio).toBeGreaterThanOrEqual(3);
  expect(measurements.tracks.length).toBeGreaterThan(0);
  for (const track of measurements.tracks) {
    expect(track.ratio, `switch track ${track.background}`).toBeGreaterThanOrEqual(3);
  }
});


test("calculator has no automated WCAG 2.2 A/AA violations in its initial and result states", async ({ page }) => {
  await page.goto("/");
  await page.addScriptTag({ content: axe.source });

  const scan = async () => page.evaluate(async () => {
    const axeApi = (window as any).axe;
    const results = await axeApi.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
      }
    });
    return results.violations.map((violation: any) => ({
      id: violation.id,
      impact: violation.impact,
      description: violation.description,
      nodes: violation.nodes.map((node: any) => ({
        target: node.target,
        summary: node.failureSummary
      }))
    }));
  });

  const initialViolations = await scan();
  expect(initialViolations, JSON.stringify(initialViolations, null, 2)).toEqual([]);

  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.getByRole("status")).toContainText(/Estimate calculated/);

  const resultViolations = await scan();
  expect(resultViolations, JSON.stringify(resultViolations, null, 2)).toEqual([]);

  await page.getByLabel(/Contract day rate/).fill("100");
  await page.getByLabel(/Umbrella margin per week/).fill("600");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  const errorViolations = await scan();
  expect(errorViolations, JSON.stringify(errorViolations, null, 2)).toEqual([]);

  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await openSettings(page);
  await page.locator(".holiday-section .switch-track").click();
  await expect(page.getByLabel("Current hourly rate")).toBeVisible();
  const holidayViolations = await scan();
  expect(holidayViolations, JSON.stringify(holidayViolations, null, 2)).toEqual([]);

  await page.locator("details.optional-deductions").locator(":scope > summary").click();
  await page.locator("details.advanced-options").locator(":scope > summary").click();
  await page.getByLabel("PAYE calculation basis").selectOption("cumulative");
  await page.getByLabel("Pay period number").fill("2");
  await page.getByLabel("Holiday hours taken in this pay period").fill("8");
  await expect(page.getByLabel("First day of holiday")).toBeVisible();
  await expect(page.getByLabel("Holiday-pay reference history (up to 104 weeks)")).toBeVisible();

  const expandedViolations = await scan();
  expect(expandedViolations, JSON.stringify(expandedViolations, null, 2)).toEqual([]);
});


test("keyboard traversal reaches the calculator action without a focus trap", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to calculator" })).toBeFocused();

  let reachedCalculate = false;
  for (let index = 0; index < 60; index += 1) {
    const active = await page.evaluate(() => {
      const element = document.activeElement as HTMLElement | null;
      if (!element || element === document.body) return null;
      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      return {
        tag: element.tagName,
        text: (element.innerText || element.getAttribute("aria-label") || element.getAttribute("name") || "").trim(),
        visible: rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none"
      };
    });
    expect(active, "Keyboard focus should remain on a rendered control").not.toBeNull();
    expect(active?.visible, JSON.stringify(active)).toBe(true);
    if (active?.tag === "BUTTON" && /Calculate my take-home/i.test(active.text)) {
      reachedCalculate = true;
      break;
    }
    await page.keyboard.press("Tab");
  }

  expect(reachedCalculate, "Tab navigation should reach the calculate action").toBe(true);
});

test("layout reflows at a 320px viewport without horizontal page overflow", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Narrow viewport check runs in the mobile Chromium project.");
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth
  }));
  expect(dimensions.document, JSON.stringify(dimensions)).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.body, JSON.stringify(dimensions)).toBeLessThanOrEqual(dimensions.viewport);
  await expect(page.getByRole("button", { name: /Calculate my take-home/ })).toBeVisible();
});


test("mobile form end keeps the calculate action prominent and privacy copy directly beneath it", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile form-end layout check runs in the mobile Chromium project.");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const calculate = page.getByRole("button", { name: /Calculate my take-home/ });
  const privacy = page.locator(".privacy-note");
  await expect(calculate).toBeVisible();
  await expect(privacy).toBeVisible();

  const layout = await page.evaluate(() => {
    const button = document.querySelector(".calculate-button");
    const note = document.querySelector(".privacy-note");
    const form = document.querySelector(".calculator-panel form");
    if (!button || !note || !form) throw new Error("Expected calculator form elements were not rendered.");
    const buttonRect = button.getBoundingClientRect();
    const noteRect = note.getBoundingClientRect();
    const formRect = form.getBoundingClientRect();
    return {
      buttonWidth: buttonRect.width,
      formWidth: formRect.width,
      buttonHeight: buttonRect.height,
      noteTop: noteRect.top,
      buttonBottom: buttonRect.bottom,
      noteFontSize: Number.parseFloat(getComputedStyle(note).fontSize)
    };
  });

  expect(layout.buttonWidth).toBeGreaterThanOrEqual(layout.formWidth - 2);
  expect(layout.buttonHeight).toBeGreaterThanOrEqual(48);
  expect(layout.noteTop).toBeGreaterThanOrEqual(layout.buttonBottom);
  expect(layout.noteFontSize).toBeGreaterThanOrEqual(12);
});


test("mobile numeric and holiday-history fields provide appropriate keyboard hints", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile keyboard-hint checks run in the mobile Chromium project.");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await openSettings(page);

  // Whole-number fields (step 1) use the numeric keypad; everything else allows decimals.
  const numericModes = await page.locator('input[type="number"]').evaluateAll(inputs =>
    inputs.map(input => ({ mode: (input as HTMLInputElement).inputMode, step: input.getAttribute("step") }))
  );
  expect(numericModes.length).toBeGreaterThan(0);
  expect(numericModes.every(({ mode, step }) => mode === (step === "1" ? "numeric" : "decimal"))).toBe(true);
  await expect(page.getByLabel("Weeks worked per year")).toHaveAttribute("inputmode", "numeric");

  await page.getByLabel("PAYE calculation basis").selectOption("cumulative");
  await expect(page.getByLabel("Pay period number")).toHaveAttribute("inputmode", "numeric");

  await page.locator(".holiday-section .switch-track").click();
  await page.getByLabel("Holiday hours taken in this pay period").fill("1");
  const referenceHistory = page.getByLabel("Holiday-pay reference history (up to 104 weeks)");
  await expect(referenceHistory).toHaveAttribute("autocapitalize", "off");
  await expect(referenceHistory).toHaveAttribute("autocorrect", "off");
  await expect(referenceHistory).toHaveJSProperty("spellcheck", false);
});


test("layout remains readable at the 640px CSS viewport equivalent of 200% desktop zoom", async ({ page }) => {
  // A 1280px desktop viewport at 200% browser zoom exposes roughly 640 CSS pixels.
  // Playwright cannot change the browser's native zoom setting, so test the
  // resulting CSS viewport width directly rather than claiming native zoom coverage.
  await page.setViewportSize({ width: 640, height: 900 });
  await page.goto("/");

  const layout = await page.evaluate(() => {
    const viewport = document.documentElement.clientWidth;
    const pageWidth = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
    const controls = Array.from(document.querySelectorAll<HTMLElement>(
      ".field input, .field select, .field textarea, .calculate-button"
    ));
    const clippedControls = controls.map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        control: element.getAttribute("aria-label") || element.getAttribute("name") || element.className,
        left: rect.left,
        right: rect.right
      };
    }).filter((rect) => rect.left < 0 || rect.right > viewport + 1);
    const labels = Array.from(document.querySelectorAll<HTMLElement>(".field-label"));
    const unreadableLabels = labels.filter((label) => {
      const rect = label.getBoundingClientRect();
      const style = getComputedStyle(label);
      return rect.width === 0 || rect.height === 0 || style.visibility === "hidden";
    }).length;
    return { viewport, pageWidth, clippedControls, unreadableLabels };
  });

  expect(layout.pageWidth, JSON.stringify(layout)).toBeLessThanOrEqual(layout.viewport);
  expect(layout.clippedControls, JSON.stringify(layout)).toEqual([]);
  expect(layout.unreadableLabels).toBe(0);
  await expect(page.getByRole("heading", { name: "Build your estimate" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Calculate my take-home/ })).toBeVisible();
});


test("mobile calculator remains usable with 200 percent text-size enlargement", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const result = await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const textElements = new Set<HTMLElement>();
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.textContent?.trim()) continue;
      const parent = node.parentElement;
      if (parent) textElements.add(parent);
    }

    for (const element of textElements) {
      const currentSize = Number.parseFloat(getComputedStyle(element).fontSize);
      if (Number.isFinite(currentSize) && currentSize > 0) {
        element.style.setProperty("font-size", `${currentSize * 2}px`, "important");
      }
    }

    const viewport = document.documentElement.clientWidth;
    const pageWidth = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
    const overflowingElements = Array.from(document.querySelectorAll<HTMLElement>("body *")).map((element) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return {
        element: element.tagName.toLowerCase(),
        className: typeof element.className === "string" ? element.className : "",
        text: (element.innerText || "").slice(0, 60),
        left: Math.round(rect.left * 100) / 100,
        right: Math.round(rect.right * 100) / 100,
        width: Math.round(rect.width * 100) / 100,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
        overflowX: style.overflowX
      };
    }).filter((element) => element.right > viewport + 0.5 || element.left < -0.5 || element.scrollWidth > element.clientWidth + 1);
    const labels = Array.from(document.querySelectorAll<HTMLElement>(".field-label"));
    const clippedLabels = labels.filter((label) => label.scrollWidth > label.clientWidth + 1);
    const button = document.querySelector<HTMLElement>(".calculate-button");
    const buttonRect = button?.getBoundingClientRect();
    const controls = Array.from(document.querySelectorAll<HTMLElement>(
      ".field input, .field select, .field textarea"
    ));
    const offscreenControls = controls.filter((control) => {
      const rect = control.getBoundingClientRect();
      return rect.left < -1 || rect.right > viewport + 1;
    });
    return {
      viewport,
      pageWidth,
      overflowingElements,
      labelCount: labels.length,
      clippedLabelCount: clippedLabels.length,
      buttonHeight: buttonRect?.height ?? 0,
      buttonScrollHeight: button?.scrollHeight ?? 0,
      offscreenControlCount: offscreenControls.length
    };
  });

  expect(result.pageWidth, JSON.stringify(result)).toBeLessThanOrEqual(result.viewport);
  expect(result.labelCount).toBeGreaterThan(0);
  expect(result.clippedLabelCount, JSON.stringify(result)).toBe(0);
  expect(result.offscreenControlCount, JSON.stringify(result)).toBe(0);
  expect(result.buttonHeight).toBeGreaterThanOrEqual(48);
  expect(result.buttonScrollHeight, JSON.stringify(result)).toBeLessThanOrEqual(result.buttonHeight + 1);
  await expect(page.getByRole("button", { name: /Calculate my take-home/ })).toBeVisible();
});


test("Northern Ireland cannot use the Great Britain holiday-pay estimator", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  await page.getByLabel("Tax jurisdiction").selectOption("northern-ireland");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.locator(".holiday-section .switch-track").click();
  await page.getByLabel("Current hourly rate").fill("25");
  await page.getByLabel("Statutory annual cap for your working pattern (hours)").fill("224");

  await expect(page.getByText(/Northern Ireland has separate holiday entitlement and pay rules/i)).toBeVisible();
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.getByRole("alert")).toContainText(/not available for Northern Ireland/i);
  await expect(page.getByText("Estimated take-home per working month", { exact: true })).toHaveCount(0);
});


test("pay inputs remain in the browser and are not persisted or sent to third-party origins", async ({ page, context }) => {
  const unexpectedRequests: string[] = [];
  const requestObservations: Array<{ method: string; url: string; body: string }> = [];
  const appOrigin = new URL("http://127.0.0.1:4173");

  page.on("request", request => {
    const url = new URL(request.url());
    const body = request.postData() ?? "";
    requestObservations.push({ method: request.method(), url: request.url(), body });
    if (url.hostname !== appOrigin.hostname || url.port !== appOrigin.port) {
      unexpectedRequests.push(request.url());
    }
  });

  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("517.25");
  await page.getByLabel(/Umbrella margin per week/).fill("23.50");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.getByText("Estimated take-home per working month", { exact: true })).toBeVisible();

  const browserState = await page.evaluate(async () => ({
    localStorageKeys: Object.keys(localStorage),
    localStorageRecords: Object.entries(localStorage).map(([key, value]) => ({
      key,
      record: JSON.parse(value) as { expiresAt?: number; value?: unknown } | number
    })),
    sessionStorageKeys: Object.keys(sessionStorage),
    cookieString: document.cookie,
    indexedDbNames: typeof indexedDB.databases === "function"
      ? (await indexedDB.databases()).map(database => database.name).filter(Boolean)
      : ["inspection-unavailable"],
    cacheNames: "caches" in window ? await caches.keys() : ["inspection-unavailable"],
    serviceWorkerRegistrations: "serviceWorker" in navigator
      ? (await navigator.serviceWorker.getRegistrations()).length
      : -1,
    url: window.location.href
  }));
  const cookies = await context.cookies();

  expect(browserState.localStorageKeys).toContain("ukcpc:v2:dayRate");
  expect(browserState.localStorageKeys).toContain("ukcpc:v2:umbrellaMarginPerWeek");
  expect(browserState.localStorageRecords.every(item =>
    item.key.startsWith("ukcpc:v2:")
    && (item.key === "ukcpc:v2:lastActivityAt"
      ? typeof item.record === "number" && item.record > Date.now() - (10 * 60 * 1000)
      : typeof item.record !== "number" && typeof item.record.expiresAt === "number" && item.record.expiresAt > Date.now())
  )).toBe(true);
  const dayRateRecord = browserState.localStorageRecords.find(item => item.key === "ukcpc:v2:dayRate")?.record;
  const marginRecord = browserState.localStorageRecords.find(item => item.key === "ukcpc:v2:umbrellaMarginPerWeek")?.record;
  expect(typeof dayRateRecord === "number" ? undefined : dayRateRecord?.value).toBe("517.25");
  expect(typeof marginRecord === "number" ? undefined : marginRecord?.value).toBe("23.50");
  expect(browserState.sessionStorageKeys).toEqual([]);
  expect(browserState.cookieString).toBe("");
  expect(browserState.indexedDbNames).toEqual([]);
  expect(browserState.cacheNames).toEqual([]);
  expect(browserState.serviceWorkerRegistrations).toBe(0);
  expect(cookies).toEqual([]);
  expect(browserState.url).not.toContain("517.25");
  expect(browserState.url).not.toContain("23.50");
  expect(unexpectedRequests).toEqual([]);
  expect(requestObservations.filter(request =>
    !["GET", "HEAD"].includes(request.method)
    || request.url.includes("517.25")
    || request.url.includes("23.50")
    || request.body.includes("517.25")
    || request.body.includes("23.50")
  )).toEqual([]);

  await page.reload();
  await expect(page.getByLabel(/Contract day rate/)).toHaveValue("517.25");
  await expect(page.getByLabel(/Umbrella margin per week/)).toHaveValue("23.50");
});


test("calculated results fit narrow mobile viewports without horizontal page scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".result-assumptions")).toBeVisible();

  for (const width of [320, 360, 375, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
    await expect(page.locator(".result-panel")).toBeVisible();
    await expect(page.locator(".result-assumptions")).toBeVisible();
  }
});


test("mobile form controls use at least 16px text to prevent iOS Safari focus zoom", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile input-focus sizing check runs in the mobile Chromium project.");
  for (const width of [320, 360, 375, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const dayRate = page.getByLabel(/Contract day rate/);
    const before = await page.evaluate(() => document.documentElement.scrollWidth);
    await dayRate.focus();
    const focused = await dayRate.evaluate(element => ({
      fontSize: Number.parseFloat(getComputedStyle(element).fontSize),
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(focused.fontSize, JSON.stringify({ width, focused })).toBeGreaterThanOrEqual(16);
    expect(focused.document, JSON.stringify({ width, before, focused })).toBeLessThanOrEqual(focused.viewport);
  }
});


test("umbrella provider selection pre-fills published example margins and keeps manual override available", async ({ page }) => {
  await page.goto("/");

  const provider = page.getByLabel("Umbrella company");
  const margin = page.getByLabel("Umbrella margin per week");

  await expect(provider).toHaveValue("");
  await expect(margin).toHaveValue("");

  await provider.selectOption("nasa");
  await expect(margin).toHaveValue("14.50");
  await expect(page.getByText(/published example shown in Morgan McKinley's umbrella Key Information Document/i)).toBeVisible();

  await margin.fill("19.25");
  await expect(margin).toHaveValue("19.25");

  await provider.selectOption("parasol");
  await expect(margin).toHaveValue("");
  await expect(page.getByText(/conflicting Parasol margin figures/i)).toBeVisible();

  await provider.selectOption("other");
  await expect(margin).toHaveValue("");
  await expect(page.getByText(/No published example margin is available in this list/i)).toBeVisible();

  await provider.selectOption("unsure");
  await expect(margin).toHaveValue("20.00");
  await expect(page.getByText(/illustrative estimate only/i)).toBeVisible();
});

test("essentials come first: Calculate sits directly after the contract fields and a collapsed settings summary", async ({ page }) => {
  await page.goto("/");
  const order = await page.evaluate(() => {
    const y = (selector: string) => document.querySelector(selector)!.getBoundingClientRect().top + window.scrollY;
    return { rate: y("input[inputmode='decimal']"), settings: y(".settings-panel"), calculate: y(".calculate-button") };
  });
  expect(order.rate).toBeLessThan(order.settings);
  expect(order.settings).toBeLessThan(order.calculate);
  await expect(page.locator("details.settings-panel")).not.toHaveAttribute("open", "");
  await expect(page.getByLabel("Tax code")).toBeHidden();
});

test("a missing required setting opens the settings panel so the browser can show the problem", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await openSettings(page);
  await page.getByLabel("Tax code").fill("");
  await page.locator("details.settings-panel > summary").click();
  await expect(page.locator("details.settings-panel")).not.toHaveAttribute("open", "");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator("details.settings-panel")).toHaveAttribute("open", "");
  await expect(page.getByLabel("Tax code")).toBeVisible();
  expect(await page.getByLabel("Tax code").evaluate(input => (input as HTMLInputElement).validity.valueMissing)).toBe(true);
  await expect(page.locator(".net-figure")).toHaveCount(0);
});

test("result shows working pay per week, two weeks and month with context", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel("Umbrella company").selectOption("giant");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".result-context")).toHaveText("£500.00/day · 5 days a week · 46 weeks a year · Giant Professional");
  const tiles = page.locator(".period-grid-working .period-tile");
  await expect(tiles).toHaveCount(3);
  await expect(page.locator("#working-heading")).toHaveText("While you’re working");
  await expect(tiles.nth(0)).toContainText("Per week");
  await expect(tiles.nth(2)).toContainText("Per month");
  const net = await page.locator(".net-figure").innerText();
  await expect(page.locator(".period-tile.is-current")).toContainText("Per month");
  await expect(page.locator(".period-tile.is-current")).toContainText(net);
  const pence = (text: string) => Math.round(Number(text.replace(/[^0-9.]/g, "")) * 100);
  const monthly = pence(net);
  expect(pence(await tiles.nth(0).locator("strong").innerText())).toBe(Math.round((monthly * 12) / 52));
  await expect(page.locator(".period-note").first()).toContainText("The year counts 46 weeks of pay and none for weeks off");
});

test("yearly figure counts 46 weeks by default and follows weeks worked per year", async ({ page }) => {
  await page.goto("/");
  const weeks = page.getByLabel("Weeks worked per year");
  await expect(weeks).toHaveValue("46");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".net-figure")).toHaveText("£6,095.36");
  await expect(page.locator("#year-heading")).toHaveText("Over a year of 46 weeks’ work");
  const yearTiles = page.locator(".period-grid-year .period-tile");
  await expect(yearTiles.nth(0)).toContainText("Per year");
  await expect(yearTiles.nth(0)).toContainText("£66,154.00");
  await expect(yearTiles.nth(1)).toContainText("Monthly average");
  await expect(yearTiles.nth(1)).toContainText("£5,512.83");
  await expect(page.locator(".period-taper-note")).toHaveCount(0);
  await expect(page.getByRole("status").first()).toContainText("Over a year of 46 weeks' work: £66,154.00.");

  // Changing the weeks clears the result until the user recalculates.
  await weeks.fill("52");
  await expect(page.locator(".net-figure")).toHaveCount(0);
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".net-figure")).toHaveText("£6,095.36");
  await expect(page.locator("#year-heading")).toHaveText("Over a year of 52 weeks’ work");
  await expect(yearTiles.nth(0)).toContainText("£71,395.04");
  await expect(page.locator(".period-taper-note")).toContainText("you lose £1 of tax-free allowance for every £2");
  await expect(page.locator(".period-taper-note")).toContainText("£1,748.00 more Income Tax");
});

test("weeks worked per year accepts whole weeks from 1 to 52 only", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  const weeks = page.getByLabel("Weeks worked per year");
  for (const value of ["53", "0", "45.5"]) {
    await weeks.fill(value);
    await page.getByRole("button", { name: /Calculate my take-home/ }).click();
    expect(await weeks.evaluate(input => (input as HTMLInputElement).validity.valid)).toBe(false);
    await expect(page.locator(".net-figure")).toHaveCount(0);
  }
});

test("share text and saved comparisons include the yearly figure", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  const href = await page.locator(".email-share-button").getAttribute("href");
  const body = decodeURIComponent(href!.split("body=")[1]);
  expect(body).toContain("Take-home: £6,095.36 per working month");
  expect(body).toContain("Over a year of 46 weeks' work: £66,154.00");
  expect(body).toContain("(£5,512.83 a month on average)");
  expect(body).toContain("× 5 days a week · 46 weeks a year");
  await page.getByRole("button", { name: "Save this estimate for comparison" }).click();
  const card = page.locator(".comparison-card").first();
  await expect(card).toContainText("5 days/week · 46 weeks/year");
  await expect(card).toContainText("Take-home per working month");
  await expect(card).toContainText("Take-home per year (46 weeks)");
  await expect(card).toContainText("£66,154.00");
});

test("empty panels stay hidden until they are useful", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".comparison-panel")).toHaveCount(0);
  await expect(page.locator(".result-assumptions")).not.toContainText("Employee pension: gross contribution");
  await page.getByRole("button", { name: "Save this estimate for comparison" }).click();
  await expect(page.locator(".comparison-panel")).toBeVisible();
});

test("returning within 10 minutes shows a restore notice, and Start again clears everything", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".restore-notice")).toHaveCount(0);
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".net-figure")).toContainText("£6,095.36");

  // Close and reopen the page: details come back, and the page says so.
  await page.reload();
  await expect(page.locator(".net-figure")).toContainText("£6,095.36");
  const notice = page.locator(".restore-notice");
  await expect(notice).toBeVisible();
  await expect(notice).toContainText("We’ve restored your last estimate from this device.");

  await notice.getByRole("button", { name: "Start again" }).click();
  await expect(page.getByLabel(/Contract day rate/)).toHaveValue("");
  await expect(page.locator(".net-figure")).toHaveCount(0);
  await expect(page.locator(".restore-notice")).toHaveCount(0);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("ukcpc:v2:dayRate") || "{}").value ?? "");
  expect(saved).toBe("");
});

test("Start again under the breakdown clears saved details and comparisons", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("450");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await page.getByRole("button", { name: "Save this estimate for comparison" }).click();
  await expect(page.locator(".comparison-card")).toHaveCount(1);
  await page.locator(".breakdown-panel").getByRole("button", { name: "Start again" }).click();
  await expect(page.getByLabel(/Contract day rate/)).toHaveValue("");
  await expect(page.locator(".comparison-panel")).toHaveCount(0);
});

test("a restored form without a result shows the notice above the form and editing dismisses it", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("400");
  await page.reload();
  await expect(page.getByLabel(/Contract day rate/)).toHaveValue("400");
  await expect(page.locator(".calculator-panel .restore-notice")).toBeVisible();
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await expect(page.locator(".restore-notice")).toHaveCount(0);
});

test("on desktop the breakdown spans both columns with the two tables side by side", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop layout only");
  await page.setViewportSize({ width: 1512, height: 900 });
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("18");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".breakdown-panel")).toBeVisible();
  const box = await page.evaluate(() => {
    const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    const form = r(".calculator-panel"), card = r(".result-panel"), panel = r(".breakdown-panel");
    const cols = [...document.querySelectorAll(".breakdown-column")].map(e => e.getBoundingClientRect());
    const share = r(".whatsapp-share-button");
    return {
      spansBoth: Math.abs(panel.left - form.left) < 2 && Math.abs(panel.right - card.right) < 2,
      sideBySide: cols.length === 2 && Math.abs(cols[0].top - cols[1].top) < 2 && cols[1].left > cols[0].right,
      shareOnFirstScreen: share.bottom + window.scrollY < 1400,
      lineFont: getComputedStyle(document.querySelector(".breakdown-panel .result-line")!).fontSize,
    };
  });
  expect(box).toEqual({ spansBoth: true, sideBySide: true, shareOnFirstScreen: true, lineFont: "14px" });
});


test("screen readers skip £ and % affixes, and small disclosures meet the 24px target size", async ({ page }) => {
  await page.goto("/");
  const affixes = await page.locator(".input-with-prefix > span, .input-with-suffix > span").evaluateAll(els => els.map(e => e.getAttribute("aria-hidden")));
  expect(affixes.length).toBeGreaterThan(0);
  expect(affixes.every(value => value === "true")).toBe(true);
  await expect(page.getByRole("spinbutton", { name: "Contract day rate", exact: true })).toBeVisible();
  await openSettings(page);
  const summary = page.locator(".advanced-options > summary").first();
  const box = await summary.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(24);
});

test("on desktop the result card never overlaps the breakdown while scrolling", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop layout only");
  await page.setViewportSize({ width: 1512, height: 820 });
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".breakdown-panel")).toBeVisible();
  for (const y of [0, 300, 600, 900, 1200, 1600]) {
    await page.evaluate(top => window.scrollTo(0, top), y);
    const overlap = await page.evaluate(() => {
      const card = document.querySelector(".result-panel")!.getBoundingClientRect();
      const panel = document.querySelector(".breakdown-panel")!.getBoundingClientRect();
      return Math.max(0, card.bottom - panel.top) > 0 && card.top < panel.bottom;
    });
    expect(overlap, `scrollY ${y}`).toBe(false);
  }
});

test("on desktop the form and result cards end on the same line, and the card never covers the breakdown with settings open", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop layout only");
  await page.setViewportSize({ width: 1512, height: 820 });
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".breakdown-panel")).toBeVisible();
  const bottoms = () => page.evaluate(() => ({
    form: Math.round(document.querySelector(".calculator-panel")!.getBoundingClientRect().bottom + window.scrollY),
    card: Math.round(document.querySelector(".results-column")!.getBoundingClientRect().bottom + window.scrollY),
  }));
  const closed = await bottoms();
  expect(Math.abs(closed.form - closed.card)).toBeLessThanOrEqual(1);
  await openSettings(page);
  const open = await bottoms();
  expect(Math.abs(open.form - open.card)).toBeLessThanOrEqual(1);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 250) {
    await page.evaluate(top => window.scrollTo(0, top), y);
    const state = await page.evaluate(() => {
      const card = document.querySelector(".result-panel")!.getBoundingClientRect();
      const panel = document.querySelector(".breakdown-panel")!.getBoundingClientRect();
      const form = document.querySelector(".calculator-panel")!.getBoundingClientRect();
      return { overlaps: card.bottom > panel.top + 0.5 && card.top < panel.bottom, belowForm: card.bottom > form.bottom + 1 };
    });
    expect(state, `scrollY ${y}`).toEqual({ overlaps: false, belowForm: false });
  }
});

test("declares contractorpaychecker.co.uk as the canonical address and serves robots.txt and a sitemap", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://contractorpaychecker.co.uk/");
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("Sitemap: https://contractorpaychecker.co.uk/sitemap.xml");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain("<loc>https://contractorpaychecker.co.uk/</loc>");
});

test("the umbrella quote check compares quoted figures with the estimate, locally", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator("#quote-check-heading")).toHaveText("Does your umbrella’s quote add up?");
  await expect(page.locator(".quote-check-prompt a")).toHaveAttribute("href", "#quote-check");

  const grossInput = page.getByLabel("Gross pay they quote for the month");
  const netInput = page.getByLabel("Total take-home they quote for the month");
  const hint = await page.locator(".quote-check-fields .field-hint").first().innerText();
  const estimatedGross = Number(hint.match(/£([\d,]+\.\d{2})/)![1].replace(/,/g, ""));

  const requestsBefore: string[] = [];
  page.on("request", request => requestsBefore.push(request.url()));

  await grossInput.fill(estimatedGross.toFixed(2));
  await netInput.fill("6095.36");
  await expect(page.locator(".quote-check-result.is-matches")).toHaveCount(2);
  await expect(page.locator(".quote-check-links")).toHaveCount(0);

  // HMRC's split-pay pattern: gross well below, take-home not lower.
  await grossInput.fill((estimatedGross * 0.65).toFixed(2));
  await netInput.fill("6300");
  await expect(page.locator(".quote-check-alert")).toContainText("disguised remuneration");
  await expect(page.locator(".quote-check-result.is-much-lower")).toContainText("Gross pay:");
  await expect(page.locator(".quote-check-links a")).toHaveCount(3);
  for (const href of await page.locator(".quote-check-links a").evaluateAll(links => links.map(link => link.getAttribute("href")))) {
    expect(href).toMatch(/^https:\/\/www\.gov\.uk\/guidance\//);
  }

  // Take-home far above the estimate on its own.
  await grossInput.fill("");
  await netInput.fill("7000");
  await expect(page.locator(".quote-check-alert")).toHaveCount(0);
  await expect(page.locator(".quote-check-result.is-much-higher")).toContainText("main warning sign HMRC");

  expect(requestsBefore).toEqual([]);
  await expect(page.locator(".quote-check-note")).toContainText("checks the numbers, not the company");
});

test("the quote check is not saved to the device", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await page.getByLabel("Total take-home they quote for the month").fill("6123.45");
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
  expect(stored).not.toContain("6123.45");
});
