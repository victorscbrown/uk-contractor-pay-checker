// Inserts the server-rendered calculator into dist/index.html so the H1, copy, form and FAQ
// are in the initial HTML. Runs after `vite build` and `vite build --ssr`.
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const indexPath = resolve(root, "dist/index.html");
const ssrDir = resolve(root, "dist-ssr");

const ssr = await import(pathToFileURL(resolve(ssrDir, "entry-server.js")).href);
const { render } = ssr;
const appHtml = render();
const template = await readFile(indexPath, "utf8");
const placeholder = '<div id="root"></div>';
if (!template.includes(placeholder)) throw new Error("dist/index.html has no empty root element to fill");
if (!appHtml.includes("<h1")) throw new Error("Pre-rendered HTML has no H1");
await writeFile(indexPath, template.replace(placeholder, `<div id="root">${appHtml}</div>`));
console.log(`Pre-rendered ${appHtml.length} characters into dist/index.html`);

// Static guide pages: complete HTML documents that reuse the calculator's stylesheet and need no JavaScript.
const cssHref = template.match(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"/)?.[1];
if (!cssHref) throw new Error("dist/index.html has no stylesheet link for the guide pages to reuse");
const guides = [
  { path: "inside-ir35/index.html", render: ssr.renderInsideIr35Document },
  { path: "rolled-up-holiday-pay/index.html", render: ssr.renderRolledUpHolidayPayDocument }
];
for (const guide of guides) {
  const html = guide.render(cssHref);
  if (!html.includes("<h1")) throw new Error(`${guide.path} has no H1`);
  const out = resolve(root, "dist", guide.path);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, html);
  console.log(`Pre-rendered dist/${guide.path} (${html.length} characters)`);
}
await rm(ssrDir, { recursive: true, force: true });
