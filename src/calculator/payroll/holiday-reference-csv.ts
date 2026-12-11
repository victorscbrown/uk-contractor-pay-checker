import { poundsToPence } from "../money";
import type { HolidayPayReferenceWeek } from "./holiday-pay-average";

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Parse the simple, unquoted CSV accepted by the holiday-history field. */
export function parseHolidayReferenceCsv(csv: string): HolidayPayReferenceWeek[] {
  const lines = csv.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length === 0) throw new RangeError("Enter at least one reference-period week.");
  const header = lines[0].split(",").map(value => value.trim().toLowerCase());
  const hasHeader = header[0] === "weekendingdate" && header[1] === "normalremunerationgbp" &&
    header[2] === "hoursworked" && header[3] === "eligible";
  const rows = hasHeader ? lines.slice(1) : lines;
  if (rows.length === 0) throw new RangeError("Enter at least one reference-period week below the header.");
  return rows.map((line, index) => {
    const columns = line.split(",").map(value => value.trim());
    if (columns.length !== 4) throw new RangeError("Reference week row " + (index + 1) + " must have four comma-separated values.");
    const [weekEndingDate, payText, hoursText, eligibleText] = columns;
    const pay = Number(payText), hours = Number(hoursText), eligible = eligibleText.toLowerCase();
    if (!isValidIsoDate(weekEndingDate)) throw new RangeError("Reference week row " + (index + 1) + " has an invalid calendar date.");
    if (payText === "" || !Number.isFinite(pay) || pay < 0) throw new RangeError("Reference week row " + (index + 1) + " has invalid remuneration.");
    if (hoursText === "" || !Number.isFinite(hours) || hours < 0) throw new RangeError("Reference week row " + (index + 1) + " has invalid hours.");
    if (!["true", "false", "yes", "no"].includes(eligible)) throw new RangeError("Reference week row " + (index + 1) + " eligibility must be true/false or yes/no.");
    const pence = poundsToPence(pay);
    if (!Number.isSafeInteger(pence)) throw new RangeError("Reference week row " + (index + 1) + " remuneration is too large.");
    return { weekEndingDate, normalRemunerationPence: pence, hoursWorked: hours, eligible: eligible === "true" || eligible === "yes" };
  });
}
