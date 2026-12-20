#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const ASSETS = join(ROOT, "assets");
const OUT = join(ROOT, "preview");

const SECTIONS = [
  ["hero", "100%"],
  ["activity", "60%"],
  ["trend", "39.5%"],
  ["languages", "100%"],
  ["project-rapifas", "100%"],
  ["project-vlocs", "33%"],
  ["project-idcode", "33%"],
  ["project-atenea", "33%"],
  ["experience", "60%"],
  ["focus", "39.5%"],
  ["building", "100%"],
  ["stack", "100%"],
  ["contact-linkedin", "24.5%"],
  ["contact-email", "24.5%"],
  ["contact-vlocs", "24.5%"],
  ["contact-idcode", "24.5%"],
];

async function build(mode) {
  const parts = [];
  for (const [key, width] of SECTIONS) {
    const svg = await readFile(join(ASSETS, `${key}-${mode}.svg`), "utf8");
    const data = Buffer.from(svg).toString("base64");
    parts.push(
      `<img src="data:image/svg+xml;base64,${data}" alt="${key}" style="width:${width};vertical-align:top;margin:0;padding:0">`,
    );
  }
  try {
    const snake = await readFile(join(ASSETS, `snake-${mode}.svg`), "utf8");
    parts.push(
      `<div style="margin-top:12px;opacity:.85"><img src="data:image/svg+xml;base64,${Buffer.from(snake).toString("base64")}" alt="snake" style="width:100%"></div>`,
    );
  } catch {
    /* optional */
  }

  const bg = mode === "dark" ? "#0B0B0C" : "#F0F0F0";
  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Preview ${mode}</title>
<style>
  body{margin:0;background:${bg};font-family:system-ui,sans-serif}
  .frame{width:896px;margin:20px auto;padding:8px 0}
  h1{font-size:12px;opacity:.5;color:${mode === "dark" ? "#F5F4F0" : "#0B0B0C"};margin:0 0 12px;font-weight:600}
  .grid{font-size:0;line-height:0}
</style></head>
<body><div class="frame"><h1>preview · ${mode} · 896px</h1><div class="grid">${parts.join("")}</div></div></body></html>`;
  await writeFile(join(OUT, `profile-${mode}.html`), html);
  console.log(`✓ preview/profile-${mode}.html`);
}

await mkdir(OUT, { recursive: true });
await build("light");
await build("dark");
