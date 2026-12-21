// Stamps dist/sitemap.xml with the date of the commit being built, so <lastmod>
// changes with each production release (a merge into the production branch)
// and stays put between releases. Falls back to today's date if git is unavailable.
import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sitemapPath = resolve(root, "dist/sitemap.xml");

let date;
try {
  date = execFileSync("git", ["log", "-1", "--format=%cs"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
} catch {
  date = "";
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  date = new Date().toISOString().slice(0, 10);
  console.warn(`Could not read the commit date; using today's date (${date}) for the sitemap.`);
}

const sitemap = await readFile(sitemapPath, "utf8");
const pattern = /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g;
const count = (sitemap.match(pattern) ?? []).length;
if (count === 0) throw new Error("dist/sitemap.xml has no <lastmod> to update");
await writeFile(sitemapPath, sitemap.replace(pattern, `<lastmod>${date}</lastmod>`));
console.log(`Sitemap lastmod set to ${date} (${count} URL${count === 1 ? "" : "s"})`);
