#!/usr/bin/env node
/**
 * Genera HTML de preview (light/dark, ~896px) para verificación visual.
 * Uso: node scripts/preview-profile.mjs
 */
import { mkdir, readFile, writeFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const ASSETS = join(ROOT, "assets");
const OUT = join(ROOT, "preview");

const SECTIONS = [
  ["hero", "100%"],
  ["activity", "49.5%"],
  ["trend", "49.5%"],
  ["languages", "100%"],
  ["h-projects", "100%"],
  ["project-rapifas", "49.5%"],
  ["project-vlocs", "49.5%"],
  ["project-idcode", "49.5%"],
  ["project-atenea", "49.5%"],
  ["building", "100%"],
  ["experience", "100%"],
  ["focus", "100%"],
  ["stack", "100%"],
  ["h-connect", "100%"],
  ["contact-linkedin", "24.5%"],
  ["contact-email", "24.5%"],
  ["contact-vlocs", "24.5%"],
  ["contact-idcode", "24.5%"],
  ["footer", "100%"],
];

async function build(mode) {
  const parts = [];
  for (const [key, width] of SECTIONS) {
    const file = `${key}-${mode}.svg`;
    const svg = await readFile(join(ASSETS, file), "utf8");
    const data = Buffer.from(svg).toString("base64");
    parts.push(
      `<img src="data:image/svg+xml;base64,${data}" alt="${key}" style="width:${width};vertical-align:top;margin:0 0 8px 0">`,
    );
  }
  // snake if present
  try {
    const snake = await readFile(join(ASSETS, `snake-${mode}.svg`), "utf8");
    const data = Buffer.from(snake).toString("base64");
    parts.push(
      `<div style="margin-top:12px"><img src="data:image/svg+xml;base64,${data}" alt="snake" style="width:100%"></div>`,
    );
  } catch {
    /* optional */
  }

  const bg = mode === "dark" ? "#0d1117" : "#ffffff";
  const html = `<!doctype html>
<html lang="es" data-color-mode="${mode}">
<head>
<meta charset="utf-8">
<title>Preview perfil — ${mode}</title>
<style>
  body { margin:0; background:${bg}; color:${mode === "dark" ? "#e6edf3" : "#0b1623"}; font-family: ui-sans-serif, system-ui, sans-serif; }
  .frame { width:896px; margin:24px auto; padding:16px 0; }
  h1 { font-size:14px; font-weight:600; opacity:.6; margin:0 0 16px; }
  .grid { font-size:0; }
</style>
</head>
<body>
  <div class="frame">
    <h1>GitHub profile preview · ${mode} · 896px</h1>
    <div class="grid">${parts.join("\n")}</div>
  </div>
</body>
</html>`;
  await writeFile(join(OUT, `profile-${mode}.html`), html, "utf8");
  console.log(`✓ preview/profile-${mode}.html`);
}

await mkdir(OUT, { recursive: true });
await build("light");
await build("dark");
