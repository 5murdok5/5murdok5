#!/usr/bin/env node
/**
 * Generador del perfil GitHub — estética editorial Overtake + composición asimétrica.
 * Fuentes WOFF2 embebidas, iconos Simple Icons, datos vivos de GitHub.
 *
 *   pnpm generate
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const ASSETS = join(ROOT, "assets");
const FONTS_DIR = join(ASSETS, "fonts");
const ICONS_DIR = join(ASSETS, "icons");
const SITES_DIR = join(ASSETS, "sites");

const USERNAME = "5murdok5";
const GUTTER = 8;
const ROW = 900;

const PAL = {
  paper: "#F0F0F0",
  paperSoft: "#F5F4F0",
  ink: "#0B0B0C",
  muted: "#6A6E6E",
  faint: "#9AA0A0",
  dark: "#122020",
  darkTile: "#2A3636",
  lime: "#9EFC65",
  pink: "#FFBCFC",
  butter: "#FDE589",
  line: "#E4E4E4",
  white: "#FFFFFF",
};

const THEMES = {
  light: {
    name: "light",
    page: PAL.paper,
    surface: PAL.paperSoft,
    ink: PAL.ink,
    muted: PAL.muted,
    faint: PAL.faint,
    border: PAL.line,
    dark: PAL.dark,
    darkTile: PAL.darkTile,
    lime: PAL.lime,
    pink: PAL.pink,
    butter: PAL.butter,
    onDark: PAL.paperSoft,
    onLime: PAL.ink,
    track: "#E8E8E8",
  },
  dark: {
    name: "dark",
    page: PAL.ink,
    surface: PAL.dark,
    ink: PAL.paperSoft,
    muted: "#A8ADAD",
    faint: "#7A8080",
    border: "#2F3838",
    dark: "#1A1E1E",
    darkTile: PAL.darkTile,
    lime: PAL.lime,
    pink: PAL.pink,
    butter: PAL.butter,
    onDark: PAL.paperSoft,
    onLime: PAL.ink,
    track: "#2A3636",
  },
};

const BRAND = {
  react: "#61DAFB",
  typescript: "#3178C6",
  javascript: "#F7DF1E",
  vite: "#646CFF",
  html5: "#E34F26",
  css3: "#1572B6",
  flutter: "#02569B",
  dart: "#0175C2",
  nodedotjs: "#339933",
  nestjs: "#E0234E",
  express: "#000000",
  firebase: "#FFCA28",
  amazonaws: "#FF9900",
  googlegemini: "#8E75B2",
  paypal: "#00457C",
  rust: "#000000",
  github: "#181717",
  gmail: "#EA4335",
  linkedin: "#0A66C2",
  apple: "#000000",
  globe: "#0B0B0C",
};

const ALLOWED_LANGUAGES = new Set([
  "TypeScript",
  "JavaScript",
  "Dart",
  "HTML",
  "CSS",
  "Shell",
]);

const LANG_COLORS = {
  TypeScript: "#3178C6",
  JavaScript: "#F7DF1E",
  Dart: "#00B4AB",
  HTML: "#E34F26",
  CSS: "#1572B6",
  Shell: "#89E051",
  other: "#9AA0A0",
};

let FONTS = {};
let ICONS = {};
let IMAGES = {};

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function formatNumber(n) {
  if (n == null || Number.isNaN(n)) return "—";
  return new Intl.NumberFormat("es-EC").format(n);
}

function yearsSince(isoDate) {
  const years = (Date.now() - new Date(isoDate).getTime()) / (1000 * 60 * 60 * 24 * 365.25);
  return Math.max(1, Math.floor(years));
}

function wrapText(text, maxChars, maxLines = 2) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxChars && cur) {
      lines.push(cur);
      cur = w;
      if (lines.length >= maxLines) break;
    } else cur = next;
  }
  if (lines.length < maxLines && cur) lines.push(cur);
  if (lines.length === maxLines) {
    const joined = lines.join(" ");
    if (words.join(" ").length > joined.length) {
      const last = lines[maxLines - 1];
      lines[maxLines - 1] = last.length > 4 ? `${last.slice(0, maxChars - 1)}…` : last;
    }
  }
  return lines.slice(0, maxLines);
}

async function loadAssets() {
  FONTS = {
    display800: await readFile(join(FONTS_DIR, "display-800.woff2")),
    display700: await readFile(join(FONTS_DIR, "display-700.woff2")),
    display600: await readFile(join(FONTS_DIR, "display-600.woff2")),
    body400: await readFile(join(FONTS_DIR, "body-400.woff2")),
    body600: await readFile(join(FONTS_DIR, "body-600.woff2")),
  };
  ICONS = JSON.parse(await readFile(join(ICONS_DIR, "paths.json"), "utf8"));
  for (const name of [
    "rapifas-wide",
    "rapifas-card",
    "vlocs-card",
    "idcode-card",
    "atenea-card",
  ]) {
    IMAGES[name] = await readFile(join(SITES_DIR, `${name}.jpg`));
  }
}

function fontCss(faces = ["display", "body"]) {
  const parts = [];
  if (faces.includes("display")) {
    parts.push(
      `@font-face{font-family:PDisplay;font-weight:800;src:url(data:font/woff2;base64,${FONTS.display800.toString("base64")}) format("woff2");}`,
      `@font-face{font-family:PDisplay;font-weight:700;src:url(data:font/woff2;base64,${FONTS.display700.toString("base64")}) format("woff2");}`,
      `@font-face{font-family:PDisplay;font-weight:600;src:url(data:font/woff2;base64,${FONTS.display600.toString("base64")}) format("woff2");}`,
    );
  }
  if (faces.includes("body")) {
    parts.push(
      `@font-face{font-family:PBody;font-weight:400;src:url(data:font/woff2;base64,${FONTS.body400.toString("base64")}) format("woff2");}`,
      `@font-face{font-family:PBody;font-weight:600;src:url(data:font/woff2;base64,${FONTS.body600.toString("base64")}) format("woff2");}`,
    );
  }
  return parts.join("");
}

function icon(slug, x, y, size = 18, fill) {
  const d = ICONS[slug];
  if (!d) return "";
  const color = fill || BRAND[slug] || "#0B0B0C";
  const s = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="${d}" fill="${color}"/></g>`;
}

function arrowCircle(cx, cy, r, bg, fg) {
  return `
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/>
  <path d="M${cx - r * 0.25} ${cy + r * 0.25} L${cx + r * 0.2} ${cy - r * 0.2} M${cx - r * 0.05} ${cy - r * 0.2} H${cx + r * 0.2} V${cy + r * 0.05}" stroke="${fg}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function svgCard({
  width,
  height,
  theme,
  title,
  aria,
  body,
  bg,
  stroke,
  rx = 28,
  faces = ["display", "body"],
  anim = false,
}) {
  const fill = bg || theme.page;
  const border = stroke === false ? "" : `<rect x="${GUTTER + 0.75}" y="${GUTTER + 0.75}" width="${width - GUTTER * 2 - 1.5}" height="${height - GUTTER * 2 - 1.5}" rx="${rx - 1}" fill="none" stroke="${stroke || theme.border}" stroke-width="1"/>`;
  const pulse = anim
    ? `.pulse{animation:pulse 2.4s ease-in-out infinite}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}`
    : "";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(aria || title)}">
  <title>${escapeXml(title)}</title>
  <defs>
    <style><![CDATA[
      ${fontCss(faces)}
      text{font-variant-numeric:tabular-nums}
      ${pulse}
      @media (prefers-reduced-motion:reduce){.pulse{animation:none}}
    ]]></style>
  </defs>
  <rect x="${GUTTER}" y="${GUTTER}" width="${width - GUTTER * 2}" height="${height - GUTTER * 2}" rx="${rx}" fill="${fill}"/>
  ${border}
${body}
</svg>
`;
}

async function githubFetch(url, { token, accept } = {}) {
  const headers = {
    Accept: accept || "application/vnd.github+json",
    "User-Agent": "5murdok5-profile-generator",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(url, { headers });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub API ${response.status}: ${body.slice(0, 180)}`);
  }
  return response.json();
}

async function githubGraphql(query, variables, token) {
  if (!token) return null;
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "5murdok5-profile-generator",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) return null;
  const json = await response.json();
  return json.data ?? null;
}

async function fetchAllRepos(username, token) {
  const repos = [];
  for (let page = 1; page <= 10; page += 1) {
    const batch = await githubFetch(
      `https://api.github.com/users/${username}/repos?per_page=100&page=${page}&type=owner&sort=updated`,
      { token },
    );
    if (!batch.length) break;
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return repos;
}

async function fetchSearchCount(query, token) {
  try {
    const data = await githubFetch(
      `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&per_page=1`,
      { token },
    );
    return data.total_count ?? null;
  } catch {
    return null;
  }
}

async function fetchPublicCommitCount(username, token) {
  try {
    const data = await githubFetch(
      `https://api.github.com/search/commits?q=author:${encodeURIComponent(username)}`,
      { token },
    );
    return data.total_count ?? null;
  } catch {
    return null;
  }
}

function computeStreaks(days) {
  if (!days?.length) return { current: 0, longest: 0, activeDays: 0 };
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0;
  let run = 0;
  for (const day of sorted) {
    if (day.contributionCount > 0) {
      run += 1;
      longest = Math.max(longest, run);
    } else run = 0;
  }
  let current = 0;
  const reversed = [...sorted].reverse();
  let i = 0;
  if (reversed[0]?.contributionCount === 0) i = 1;
  for (; i < reversed.length; i += 1) {
    if (reversed[i].contributionCount > 0) current += 1;
    else break;
  }
  return {
    current,
    longest,
    activeDays: sorted.filter((d) => d.contributionCount > 0).length,
  };
}

function computeMonthly(days) {
  const map = new Map();
  for (const day of days) {
    const key = day.date.slice(0, 7);
    map.set(key, (map.get(key) || 0) + day.contributionCount);
  }
  return [...map.keys()]
    .sort()
    .slice(-12)
    .map((key) => {
      const [y, m] = key.split("-");
      const label = new Date(Number(y), Number(m) - 1, 1)
        .toLocaleDateString("es-EC", { month: "short" })
        .replace(".", "")
        .slice(0, 3);
      return { key, label, value: map.get(key) || 0 };
    });
}

async function fetchContributionData(username, token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks { contributionDays { date contributionCount weekday } }
          }
        }
      }
    }
  `;
  const data = await githubGraphql(query, { login: username }, token);
  const calendar = data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) {
    return {
      totalContributions: null,
      streaks: { current: 0, longest: 0, activeDays: 0 },
      monthly: [],
    };
  }
  const days = calendar.weeks.flatMap((w) => w.contributionDays);
  return {
    totalContributions: calendar.totalContributions,
    streaks: computeStreaks(days),
    monthly: computeMonthly(days),
  };
}

function computeLanguages(repos) {
  const counts = new Map();
  for (const repo of repos) {
    if (repo.fork || !repo.language || !ALLOWED_LANGUAGES.has(repo.language)) continue;
    counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0) || 1;
  return [...counts.entries()]
    .map(([name, count]) => ({
      name,
      count,
      pct: Math.round((count / total) * 1000) / 10,
      color: LANG_COLORS[name] || LANG_COLORS.other,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

async function collectStats() {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
  const user = await githubFetch(`https://api.github.com/users/${USERNAME}`, { token });
  const repos = await fetchAllRepos(USERNAME, token);
  const own = repos.filter((r) => !r.fork);
  const [commits, contributions, prs] = await Promise.all([
    fetchPublicCommitCount(USERNAME, token),
    fetchContributionData(USERNAME, token),
    fetchSearchCount(`author:${USERNAME} type:pr`, token),
  ]);
  return {
    generatedAt: new Date().toISOString(),
    username: USERNAME,
    name: user.name || "Santiago Moreno",
    publicRepos: user.public_repos ?? own.length,
    ownRepos: own.length,
    followers: user.followers ?? 0,
    stars: own.reduce((s, r) => s + (r.stargazers_count || 0), 0),
    yearsOnGitHub: yearsSince(user.created_at),
    createdAt: user.created_at,
    commits,
    prs,
    contributions: contributions.totalContributions,
    streaks: contributions.streaks,
    monthly: contributions.monthly,
    languages: computeLanguages(own),
  };
}

/* -------------------- cards -------------------- */

function renderHero(theme) {
  const w = ROW;
  const h = 300;
  // CTA visual sin <a> interno: GitHub elimina enlaces dentro de SVG servidos como <img>.
  // El README envuelve todo el Hero en mailto: para que el clic funcione de verdad.
  const body = `
  <text x="36" y="52" font-family="PBody" font-size="13" font-weight="600" fill="${theme.lime}">Disponible para trabajo remoto · Loja, Ecuador</text>
  <circle cx="24" cy="48" r="4.5" fill="${theme.lime}"/>
  <circle class="pulse" cx="24" cy="48" r="4.5" fill="${theme.lime}"/>

  <text x="24" y="112" font-family="PDisplay" font-weight="800" font-size="52" fill="${theme.onDark}" letter-spacing="-1.2">Santiago Moreno</text>
  <text x="24" y="150" font-family="PDisplay" font-weight="600" font-size="22" fill="${theme.lime}">Desarrollador Full-Stack · ~6 años</text>

  <text x="24" y="188" font-family="PBody" font-size="15" fill="${theme.onDark}">Desarrollo plataformas web, APIs y aplicaciones móviles en producción.</text>
  <text x="24" y="210" font-family="PBody" font-size="15" fill="${theme.onDark}">Desde 2021 lidero la arquitectura y el desarrollo de Rapifas Courier</text>
  <text x="24" y="232" font-family="PBody" font-size="15" fill="${theme.onDark}">y del SaaS logístico Vlocs.</text>

  <rect x="24" y="250" width="168" height="36" rx="18" fill="${theme.lime}"/>
  <text x="44" y="273" font-family="PBody" font-weight="600" font-size="14" fill="${PAL.ink}">Contactar</text>
  ${arrowCircle(168, 268, 12, PAL.ink, theme.lime)}

  <text x="212" y="273" font-family="PBody" font-size="13" fill="${theme.muted}">@${USERNAME}</text>

  <circle cx="780" cy="90" r="78" fill="${theme.lime}" opacity="0.95"/>
  <circle cx="860" cy="210" r="54" fill="${theme.pink}" opacity="0.9"/>
  <rect x="700" y="150" width="72" height="72" rx="18" fill="${theme.butter}" transform="rotate(-12 736 186)"/>
`;
  return svgCard({
    width: w,
    height: h,
    theme,
    title: "Santiago Moreno — Desarrollador Full-Stack",
    aria: "Santiago Moreno, desarrollador Full-Stack en Loja, Ecuador. Clic para escribir un correo.",
    body,
    bg: theme.dark,
    stroke: false,
    rx: 30,
    anim: true,
  });
}

function renderActivity(theme, stats) {
  const w = 540;
  const h = 280;
  const contrib = formatNumber(stats.contributions);
  const body = `
  <text x="28" y="42" font-family="PBody" font-weight="600" font-size="13" fill="${PAL.ink}">Actividad en GitHub</text>
  <text x="28" y="108" font-family="PDisplay" font-weight="800" font-size="64" fill="${PAL.ink}" letter-spacing="-1.5">${escapeXml(contrib)}</text>
  <text x="28" y="138" font-family="PBody" font-size="15" fill="${PAL.ink}">contribuciones en el último año</text>

  <rect x="28" y="164" width="230" height="72" rx="16" fill="${PAL.ink}" opacity="0.12"/>
  <text x="44" y="194" font-family="PBody" font-size="12" fill="${PAL.ink}">Racha actual</text>
  <text x="44" y="220" font-family="PDisplay" font-weight="700" font-size="26" fill="${PAL.ink}">${formatNumber(stats.streaks?.current ?? 0)} días</text>

  <rect x="274" y="164" width="230" height="72" rx="16" fill="${PAL.ink}" opacity="0.12"/>
  <text x="290" y="194" font-family="PBody" font-size="12" fill="${PAL.ink}">Racha máxima</text>
  <text x="290" y="220" font-family="PDisplay" font-weight="700" font-size="26" fill="${PAL.ink}">${formatNumber(stats.streaks?.longest ?? 0)} días</text>

  <text x="28" y="258" font-family="PBody" font-size="12" fill="${PAL.ink}">${formatNumber(stats.commits)} commits · ${formatNumber(stats.prs)} PRs · ${formatNumber(stats.publicRepos)} repos</text>
`;
  return svgCard({
    width: w,
    height: h,
    theme,
    title: "Actividad y racha",
    aria: `${contrib} contribuciones el último año`,
    body,
    bg: theme.lime,
    stroke: false,
    rx: 28,
  });
}

function renderTrend(theme, stats) {
  const w = 348;
  const h = 280;
  const months = stats.monthly?.length
    ? stats.monthly
    : Array.from({ length: 12 }, (_, i) => ({ label: "", value: 0, key: String(i) }));
  const max = Math.max(...months.map((m) => m.value), 1);
  const chartX = 28;
  const chartY = 78;
  const chartW = 292;
  const chartH = 140;
  const gap = 6;
  const barW = (chartW - gap * (months.length - 1)) / months.length;
  const bars = months
    .map((m, i) => {
      const bh = Math.max(3, (m.value / max) * chartH);
      const x = chartX + i * (barW + gap);
      const y = chartY + chartH - bh;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${theme.ink}" opacity="${0.35 + (0.65 * m.value) / max}"/>
    <text x="${(x + barW / 2).toFixed(1)}" y="${chartY + chartH + 18}" text-anchor="middle" font-family="PBody" font-size="9" fill="${theme.faint}">${escapeXml(m.label)}</text>`;
    })
    .join("");
  const total = months.reduce((s, m) => s + m.value, 0);
  const body = `
  <text x="28" y="42" font-family="PBody" font-weight="600" font-size="13" fill="${theme.muted}">Últimos 12 meses</text>
  <text x="28" y="64" font-family="PBody" font-size="12" fill="${theme.faint}">${formatNumber(total)} contribuciones</text>
  ${bars}
`;
  return svgCard({
    width: w,
    height: h,
    theme,
    title: "Tendencia mensual",
    aria: "Contribuciones mensuales",
    body,
    bg: theme.surface,
    rx: 28,
  });
}

function renderLanguages(theme, stats) {
  const w = ROW;
  const h = 200;
  const langs = stats.languages?.length
    ? stats.languages
    : [{ name: "JavaScript", pct: 100, color: LANG_COLORS.JavaScript }];
  const top = langs[0];
  const barX = 28;
  const barY = 108;
  const barW = 844;
  const barH = 16;
  let x = 0;
  const segs = langs
    .map((lang) => {
      const sw = Math.max(2, (lang.pct / 100) * barW);
      const s = `<rect x="${(barX + x).toFixed(1)}" y="${barY}" width="${sw.toFixed(1)}" height="${barH}" fill="${lang.color}"/>`;
      x += sw;
      return s;
    })
    .join("");
  const legend = langs
    .map((lang, i) => {
      const lx = 28 + i * 170;
      return `
    <g transform="translate(${lx}, 148)">
      <rect width="10" height="10" rx="3" fill="${lang.color}"/>
      <text x="16" y="10" font-family="PBody" font-weight="600" font-size="13" fill="${theme.ink}">${escapeXml(lang.name)}</text>
      <text x="${16 + Math.min(lang.name.length, 12) * 8 + 8}" y="10" font-family="PBody" font-size="12" fill="${theme.muted}">${lang.pct}%</text>
    </g>`;
    })
    .join("");
  const body = `
  <text x="28" y="40" font-family="PBody" font-weight="600" font-size="13" fill="${theme.muted}">Lenguajes en repos propios</text>
  <text x="28" y="84" font-family="PDisplay" font-weight="800" font-size="36" fill="${theme.ink}" letter-spacing="-0.8">${escapeXml(top.name)}</text>
  <text x="${28 + top.name.length * 20}" y="84" font-family="PDisplay" font-weight="700" font-size="28" fill="${theme.muted}">${top.pct}%</text>
  <defs><clipPath id="lb"><rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="8"/></clipPath></defs>
  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="8" fill="${theme.track}"/>
  <g clip-path="url(#lb)">${segs}</g>
  ${legend}
`;
  return svgCard({
    width: w,
    height: h,
    theme,
    title: `Lenguaje principal: ${top.name}`,
    body,
    bg: theme.surface,
  });
}

function renderRapifas(theme) {
  const w = ROW;
  const h = 300;
  const img = IMAGES["rapifas-wide"].toString("base64");
  const body = `
  <defs>
    <clipPath id="rapImg"><rect x="28" y="28" width="420" height="244" rx="18"/></clipPath>
  </defs>
  <image x="28" y="28" width="420" height="244" clip-path="url(#rapImg)" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${img}"/>
  <rect x="28" y="28" width="420" height="244" rx="18" fill="none" stroke="${theme.border}"/>

  <text x="480" y="72" font-family="PDisplay" font-weight="800" font-size="34" fill="${theme.ink}" letter-spacing="-0.8">Rapifas Courier</text>
  <text x="480" y="108" font-family="PDisplay" font-weight="600" font-size="18" fill="${theme.ink}">1.000–3.000 envíos al mes</text>

  <text x="480" y="148" font-family="PBody" font-size="14" fill="${theme.muted}">Plataforma de courier con web, API,</text>
  <text x="480" y="168" font-family="PBody" font-size="14" fill="${theme.muted}">operación y aplicación móvil.</text>
  <text x="480" y="196" font-family="PBody" font-size="14" fill="${theme.muted}">145 operadores · ~1.500 usuarios</text>
  <text x="480" y="216" font-family="PBody" font-size="14" fill="${theme.muted}">OCR con ML Kit y Gemini API</text>

  <g transform="translate(480, 258)">
    ${icon("react", 0, 0, 16)}
    ${icon("typescript", 28, 0, 16)}
    ${icon("nestjs", 56, 0, 16)}
    ${icon("firebase", 84, 0, 16)}
    ${icon("flutter", 112, 0, 16)}
  </g>
`;
  return svgCard({
    width: w,
    height: h,
    theme,
    title: "Rapifas Courier",
    aria: "Rapifas Courier — 1.000 a 3.000 envíos al mes",
    body,
    bg: theme.surface,
  });
}

function renderProjectSmall(theme, project) {
  const w = 292;
  const h = 268;
  const img = IMAGES[project.image].toString("base64");
  const lines = wrapText(project.blurb, 32, 2);
  const accent = project.accent || theme.lime;
  const body = `
  <defs>
    <clipPath id="img-${project.key}"><rect x="20" y="28" width="252" height="110" rx="14"/></clipPath>
  </defs>
  <rect x="20" y="18" width="40" height="6" rx="3" fill="${accent}"/>
  <image x="20" y="28" width="252" height="110" clip-path="url(#img-${project.key})" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${img}"/>
  <text x="20" y="168" font-family="PDisplay" font-weight="700" font-size="18" fill="${theme.ink}">${escapeXml(project.name)}</text>
  <text x="20" y="190" font-family="PBody" font-weight="600" font-size="12" fill="${theme.muted}">${escapeXml(project.metric)}</text>
  ${lines
    .map(
      (line, i) =>
        `<text x="20" y="${214 + i * 16}" font-family="PBody" font-size="12" fill="${theme.faint}">${escapeXml(line)}</text>`,
    )
    .join("")}
  <g transform="translate(20, 244)">
    ${project.icons.map((slug, i) => icon(slug, i * 24, 0, 14)).join("")}
  </g>
`;
  return svgCard({
    width: w,
    height: h,
    theme,
    title: project.name,
    aria: `${project.name}: ${project.blurb}`,
    body,
    bg: theme.surface,
    rx: 24,
  });
}

function renderExperience(theme) {
  const w = 540;
  const h = 300;
  const rows = [
    {
      title: "Rapifas Courier",
      detail: "Full-Stack desde 2021. Líder TIC desde 2024.",
    },
    {
      title: "Vlocs e idCode",
      detail: "Fundador: SaaS logístico y software a medida.",
    },
    {
      title: "Anteriormente",
      detail: "SmartMenu, Markapp y Prendho (UTPL).",
    },
    {
      title: "Formación",
      detail: "Tecnologías de la Información · UTPL.",
    },
  ];
  const list = rows
    .map((row, i) => {
      const y = 84 + i * 48;
      return `
  <circle cx="32" cy="${y}" r="4" fill="${theme.lime}"/>
  ${i < rows.length - 1 ? `<line x1="32" y1="${y + 8}" x2="32" y2="${y + 40}" stroke="${theme.border}" stroke-width="1.5"/>` : ""}
  <text x="52" y="${y + 1}" font-family="PBody" font-weight="600" font-size="14" fill="${theme.ink}">${escapeXml(row.title)}</text>
  <text x="52" y="${y + 20}" font-family="PBody" font-size="13" fill="${theme.muted}">${escapeXml(row.detail)}</text>`;
    })
    .join("");
  const body = `
  <text x="28" y="44" font-family="PBody" font-weight="600" font-size="13" fill="${theme.muted}">Experiencia</text>
  ${list}
`;
  return svgCard({
    width: w,
    height: h,
    theme,
    title: "Experiencia",
    body,
    bg: theme.surface,
  });
}

function renderPhonebox(theme) {
  const w = ROW;
  const h = 168;
  // Contraste WCAG AA fijo sobre butter en ambos modos (nunca theme.ink del modo oscuro).
  const ink = PAL.ink;
  const pillBg = PAL.ink;
  const pillFg = PAL.white;
  const body = `
  <text x="44" y="48" font-family="PBody" font-weight="600" font-size="12" fill="${ink}">Open source · en desarrollo</text>
  <text x="44" y="84" font-family="PDisplay" font-weight="800" font-size="28" fill="${ink}" letter-spacing="-0.6">PhoneBox v2</text>
  <rect x="720" y="58" width="148" height="28" rx="14" fill="${pillBg}"/>
  <text x="794" y="77" text-anchor="middle" font-family="PBody" font-weight="600" font-size="12" fill="${pillFg}">MIT, WIP</text>
  <text x="44" y="116" font-family="PBody" font-size="14" fill="${ink}">Control remoto de macOS desde el teléfono.</text>
  <text x="44" y="138" font-family="PBody" font-size="14" fill="${ink}">Rust ligero · protocolo WebSocket versionado en LAN.</text>
  <g transform="translate(700, 120)">
    ${icon("rust", 0, 0, 16, ink)}
    ${icon("apple", 28, 0, 16, ink)}
  </g>
`;
  return svgCard({
    width: w,
    height: h,
    theme,
    title: "PhoneBox v2",
    aria: "PhoneBox v2 — control remoto de macOS, licencia MIT, en desarrollo",
    body,
    bg: theme.butter,
    stroke: false,
  });
}

function renderStack(theme) {
  const w = ROW;
  const h = 330;
  const chipH = 28;
  const chipGapY = 12;
  const groups = [
    {
      title: "Frontend",
      items: [
        ["react", "React"],
        ["typescript", "TypeScript"],
        ["javascript", "JavaScript"],
        ["vite", "Vite"],
        ["html5", "HTML5"],
        ["css3", "CSS3"],
      ],
    },
    {
      title: "Mobile",
      items: [
        ["flutter", "Flutter"],
        ["dart", "Dart"],
      ],
    },
    {
      title: "Backend y cloud",
      items: [
        ["nodedotjs", "Node.js"],
        ["nestjs", "NestJS"],
        ["express", "Express"],
        ["firebase", "Firebase"],
        ["amazonaws", "AWS"],
      ],
    },
    {
      title: "IA y pagos",
      items: [
        ["googlegemini", "Gemini"],
        ["paypal", "PayPal"],
      ],
      textOnly: ["Payphone", "Scrum"],
    },
  ];

  // Filas de categorías con ≥32px libres entre el final de la fila superior y el título inferior.
  const rowTitleY = [72, 208];
  let body = `<text x="28" y="44" font-family="PBody" font-weight="600" font-size="13" fill="${theme.muted}">Stack</text>`;
  groups.forEach((g, gi) => {
    const col = gi % 2;
    const row = Math.floor(gi / 2);
    const x0 = 28 + col * 440;
    const y0 = rowTitleY[row];
    body += `<text x="${x0}" y="${y0}" font-family="PBody" font-weight="600" font-size="13" fill="${theme.ink}">${escapeXml(g.title)}</text>`;
    let x = x0;
    let y = y0 + 22;
    for (const [slug, label] of g.items) {
      const tw = 40 + label.length * 7.2;
      if (x + tw > x0 + 410) {
        x = x0;
        y += chipH + chipGapY;
      }
      const iconFill =
        theme.name === "dark" &&
        (slug === "express" || slug === "rust" || slug === "apple" || slug === "github" || slug === "globe")
          ? theme.onDark
          : BRAND[slug];
      body += `
  <g transform="translate(${x}, ${y})">
    <rect width="${tw}" height="${chipH}" rx="10" fill="${theme.page}" stroke="${theme.border}"/>
    ${icon(slug, 8, 5, 16, iconFill)}
    <text x="30" y="18" font-family="PBody" font-size="12" fill="${theme.ink}">${escapeXml(label)}</text>
  </g>`;
      x += tw + 8;
    }
    for (const label of g.textOnly || []) {
      const tw = 20 + label.length * 7.2;
      if (x + tw > x0 + 410) {
        x = x0;
        y += chipH + chipGapY;
      }
      body += `
  <g transform="translate(${x}, ${y})">
    <rect width="${tw}" height="${chipH}" rx="10" fill="${theme.page}" stroke="${theme.border}"/>
    <text x="${tw / 2}" y="18" text-anchor="middle" font-family="PBody" font-size="12" fill="${theme.ink}">${escapeXml(label)}</text>
  </g>`;
      x += tw + 8;
    }
  });

  return svgCard({
    width: w,
    height: h,
    theme,
    title: "Stack tecnológico",
    body,
    bg: theme.surface,
  });
}

function renderContact(theme, contact) {
  const w = 214;
  const h = 80;
  // Subtítulo corto para no chocar con la flecha (≥20px libres).
  const handle = contact.handle;
  const iconFill =
    theme.name === "dark" && (contact.icon === "github" || contact.icon === "globe" || contact.icon === "apple")
      ? theme.onDark
      : BRAND[contact.icon] || theme.ink;
  const body = `
  ${icon(contact.icon, 20, 28, 18, iconFill)}
  <text x="48" y="36" font-family="PBody" font-weight="600" font-size="14" fill="${theme.ink}">${escapeXml(contact.label)}</text>
  <text x="48" y="56" font-family="PBody" font-size="11" fill="${theme.muted}">${escapeXml(handle)}</text>
  ${arrowCircle(188, 40, 11, theme.lime, theme.onLime)}
`;
  return svgCard({
    width: w,
    height: h,
    theme,
    title: contact.label,
    aria: `${contact.label}: ${contact.handle}`,
    body,
    bg: theme.surface,
    rx: 20,
    faces: ["body"],
  });
}

async function writeSvg(name, content) {
  await writeFile(join(ASSETS, name), content, "utf8");
  console.log(`✓ ${name} (${(Buffer.byteLength(content) / 1024).toFixed(1)} KB)`);
}

async function main() {
  console.log(`Generando perfil editorial para @${USERNAME}...`);
  await loadAssets();
  const stats = await collectStats();
  await mkdir(ASSETS, { recursive: true });

  const projects = [
    {
      key: "vlocs",
      name: "Vlocs",
      metric: "2 clientes de pago",
      blurb: "SaaS logístico multi-tenant para couriers.",
      image: "vlocs-card",
      icons: ["react", "typescript", "firebase", "amazonaws"],
      accent: PAL.lime,
    },
    {
      key: "idcode",
      name: "idCode",
      metric: "4 proyectos a medida",
      blurb: "Plataformas web y aplicaciones móviles a medida.",
      image: "idcode-card",
      icons: ["react", "nodedotjs", "flutter"],
      accent: PAL.pink,
    },
    {
      key: "atenea",
      name: "Atenea",
      metric: "Certificaciones",
      blurb: "Plataforma web de certificaciones en producción.",
      image: "atenea-card",
      icons: ["react", "firebase"],
      accent: PAL.butter,
    },
  ];

  const contacts = [
    {
      key: "linkedin",
      label: "LinkedIn",
      handle: "santiagomorenoecl",
      icon: "linkedin",
    },
    {
      key: "email",
      label: "Email",
      handle: "Enviar correo",
      icon: "gmail",
    },
    { key: "vlocs", label: "Vlocs", handle: "vlocs.ec", icon: "globe" },
    { key: "idcode", label: "idCode", handle: "idcode.ec", icon: "globe" },
  ];

  for (const [themeName, theme] of Object.entries(THEMES)) {
    // Fix focus card: rewrite properly without hacky replace
    await writeSvg(`hero-${themeName}.svg`, renderHero(theme));
    await writeSvg(`activity-${themeName}.svg`, renderActivity(theme, stats));
    await writeSvg(`trend-${themeName}.svg`, renderTrend(theme, stats));
    await writeSvg(`languages-${themeName}.svg`, renderLanguages(theme, stats));
    await writeSvg(`project-rapifas-${themeName}.svg`, renderRapifas(theme));
    for (const p of projects) {
      await writeSvg(
        `project-${p.key}-${themeName}.svg`,
        renderProjectSmall(theme, p),
      );
    }
    await writeSvg(`experience-${themeName}.svg`, renderExperience(theme));
    await writeSvg(`focus-${themeName}.svg`, renderFocusFixed(theme));
    await writeSvg(`building-${themeName}.svg`, renderPhonebox(theme));
    await writeSvg(`stack-${themeName}.svg`, renderStack(theme));
    for (const c of contacts) {
      await writeSvg(
        `contact-${c.key}-${themeName}.svg`,
        renderContact(theme, c),
      );
    }

    // legacy aliases
    await writeSvg(`banner-${themeName}.svg`, renderHero(theme));
    await writeSvg(`stats-${themeName}.svg`, renderActivity(theme, stats));
  }

  await writeFile(join(ASSETS, "stats.json"), `${JSON.stringify(stats, null, 2)}\n`);
  console.log("✓ stats.json");
  console.log(
    `contrib=${stats.contributions} streak=${stats.streaks.current}/${stats.streaks.longest} langs=${stats.languages.map((l) => l.name).join(",")}`,
  );
}

function renderFocusFixed(theme) {
  const w = 348;
  const h = 300;
  const ink = theme.onDark;
  const points = [
    "Copiloto para prototipar, probar y documentar; el diseño técnico y la revisión quedan a mi cargo.",
    "Entornos y harnesses para agentes en tareas repetitivas y validación de código.",
    "Gemini API en Rapifas (novedades de ruta) y ML Kit para OCR de comprobantes.",
  ];
  const list = points
    .map((p, i) => {
      const y = 78 + i * 68;
      const lines = wrapText(p, 36, 3);
      return `
  <rect x="28" y="${y - 10}" width="8" height="8" rx="2" fill="${theme.lime}"/>
  ${lines
    .map(
      (line, j) =>
        `<text x="48" y="${y - 2 + j * 16}" font-family="PBody" font-size="13" fill="${ink}">${escapeXml(line)}</text>`,
    )
    .join("")}`;
    })
    .join("");
  const body = `
  <text x="28" y="44" font-family="PBody" font-weight="600" font-size="13" fill="${theme.lime}">Desarrollo asistido por IA</text>
  ${list}
`;
  return svgCard({
    width: w,
    height: h,
    theme,
    title: "Desarrollo asistido por IA",
    aria: "Desarrollo asistido por IA: copiloto bajo criterio técnico y revisión humana",
    body,
    bg: theme.dark,
    stroke: false,
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
