#!/usr/bin/env node
/**
 * Genera SVGs del perfil (hero, bento stats, proyectos, stack, contacto)
 * en modo claro y oscuro. Cero dependencias — Node 20+.
 *
 * Uso:
 *   pnpm generate
 *   GITHUB_TOKEN=... node scripts/generate-profile.mjs
 */

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const ASSETS = join(ROOT, "assets");

const USERNAME = "5murdok5";
const DISPLAY_NAME = "Santiago Moreno";
const ROLE = "Desarrollador Full-Stack";
const LOCATION = "Loja, Ecuador";
const AVAILABILITY = "Disponible para trabajo remoto · Loja, Ecuador";
const EXPERIENCE = "~6 años";
const TAGLINE =
  "Productos web y móviles en producción · ownership de extremo a extremo";

const FONT_SANS =
  "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const FONT_MONO =
  "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

/** Paleta editorial/tech coherente (teal + slate). Evita clichés purple/cream. */
const THEMES = {
  light: {
    name: "light",
    bg: "#F4F7FA",
    bgSoft: "#E8EEF5",
    surface: "#FFFFFF",
    border: "#D5DEE8",
    text: "#0B1623",
    muted: "#5A6B7D",
    faint: "#8A9AAB",
    accent: "#0D9488",
    accentSoft: "#CCFBF1",
    accentText: "#0F766E",
    accentDeep: "#115E59",
    bar: "#14B8A6",
    grid: "#E2EAF2",
    success: "#059669",
    warn: "#D97706",
    chip: "#EEF4F9",
    loudBg: "#0B1623",
    loudFg: "#F4F7FA",
    loudSub: "#A8B8C8",
    loudAccent: "#2DD4BF",
  },
  dark: {
    name: "dark",
    bg: "#0D1117",
    bgSoft: "#161B22",
    surface: "#161B22",
    border: "#30363D",
    text: "#E6EDF3",
    muted: "#8B949E",
    faint: "#6E7681",
    accent: "#2DD4BF",
    accentSoft: "#134E4A",
    accentText: "#5EEAD4",
    accentDeep: "#99F6E4",
    bar: "#14B8A6",
    grid: "#21262D",
    success: "#34D399",
    warn: "#FBBF24",
    chip: "#21262D",
    loudBg: "#0D1117",
    loudFg: "#E6EDF3",
    loudSub: "#8B949E",
    loudAccent: "#2DD4BF",
  },
};

const PROJECTS = [
  {
    key: "rapifas",
    name: "Rapifas Courier",
    metric: "1.000–3.000 envíos/mes",
    description: "Plataforma integral de courier: web, API, operación y app móvil.",
    tags: ["React", "NestJS", "Firebase", "Flutter"],
    url: "https://rapifas.com.ec",
    badge: "En producción",
  },
  {
    key: "vlocs",
    name: "Vlocs",
    metric: "SaaS multi-tenant",
    description: "Logística para couriers. React, TypeScript, Firebase y AWS.",
    tags: ["React", "TypeScript", "Firebase", "AWS"],
    url: "https://vlocs.ec",
    badge: "En producción",
  },
  {
    key: "idcode",
    name: "idCode",
    metric: "Software a medida",
    description: "Desarrollo de plataformas web y aplicaciones móviles.",
    tags: ["React", "Node.js", "Flutter"],
    url: "https://idcode.ec",
    badge: "En producción",
  },
  {
    key: "atenea",
    name: "Atenea",
    metric: "Certificaciones",
    description: "Plataforma web de certificaciones en producción.",
    tags: ["React", "Firebase"],
    url: "https://atenea.ec",
    badge: "En producción",
  },
];

const BUILDING_NOW = {
  key: "phonebox",
  name: "PhoneBox v2",
  metric: "Open source · MIT",
  description:
    "Mando remoto de macOS desde el teléfono (estilo Steam Deck). Arquitectura ligera en Rust, protocolo versionado sobre WebSocket/LAN y tokens de diseño generados.",
  tags: ["Rust", "WebSocket", "macOS", "Mobile"],
  badge: "En desarrollo · MIT",
  url: null, // repo privado — sin enlace público
};

const STACK_CATEGORIES = [
  {
    title: "Frontend",
    items: ["React", "TypeScript", "JavaScript", "Vite", "HTML5", "CSS3"],
  },
  {
    title: "Mobile",
    items: ["Flutter", "Dart"],
  },
  {
    title: "Backend & Cloud",
    items: [
      "Node.js",
      "NestJS",
      "Express",
      "Firebase",
      "AWS Amplify",
      "Lambda",
      "DynamoDB",
    ],
  },
  {
    title: "IA, pagos & método",
    items: [
      "Gemini API",
      "Harnesses de agentes",
      "Prototipado con IA",
      "Payphone",
      "PayPal",
      "Scrum",
    ],
  },
];

const CONTACTS = [
  {
    key: "linkedin",
    label: "LinkedIn",
    handle: "santiagomorenoecl",
    url: "https://linkedin.com/in/santiagomorenoecl",
  },
  {
    key: "email",
    label: "Email",
    handle: "santiago.moreno52@gmail.com",
    url: "mailto:santiago.moreno52@gmail.com",
  },
  {
    key: "vlocs",
    label: "Vlocs",
    handle: "vlocs.ec",
    url: "https://vlocs.ec",
  },
  {
    key: "idcode",
    label: "idCode",
    handle: "idcode.ec",
    url: "https://idcode.ec",
  },
];

const LANG_COLORS = {
  TypeScript: "#3178C6",
  JavaScript: "#F1E05A",
  Dart: "#00B4AB",
  HTML: "#E34C26",
  CSS: "#563D7C",
  Shell: "#89E051",
  other: "#8B949E",
};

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
  const start = new Date(isoDate).getTime();
  const years = (Date.now() - start) / (1000 * 60 * 60 * 24 * 365.25);
  return Math.max(1, Math.floor(years));
}

function wrapText(text, maxChars, maxLines = 2) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    } else {
      current = next;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    const last = lines[maxLines - 1];
    lines[maxLines - 1] =
      last.length > 3 ? `${last.slice(0, maxChars - 1)}…` : last;
  } else if (lines.length === maxLines) {
    const remaining = words.join(" ").slice(lines.join(" ").length).trim();
    if (remaining) {
      const last = lines[maxLines - 1];
      lines[maxLines - 1] =
        last.length > 3 ? `${last.slice(0, Math.max(0, maxChars - 1))}…` : last;
    }
  }
  return lines;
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
    throw new Error(`GitHub API ${response.status} ${url}: ${body.slice(0, 200)}`);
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
  if (json.errors?.length) {
    console.warn("GraphQL warnings:", json.errors.map((e) => e.message).join("; "));
  }
  return json.data ?? null;
}

async function fetchAllRepos(username, token) {
  const repos = [];
  let page = 1;
  while (page <= 10) {
    const batch = await githubFetch(
      `https://api.github.com/users/${username}/repos?per_page=100&page=${page}&type=owner&sort=updated`,
      { token },
    );
    if (!Array.isArray(batch) || batch.length === 0) break;
    repos.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return repos;
}

async function fetchSearchCount(query, token) {
  try {
    const data = await githubFetch(
      `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&per_page=1`,
      { token },
    );
    return typeof data.total_count === "number" ? data.total_count : null;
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
    return typeof data.total_count === "number" ? data.total_count : null;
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
    } else {
      run = 0;
    }
  }

  // Current streak: walk backwards from the most recent day with activity,
  // allowing "today" to be empty if yesterday still has a streak.
  let current = 0;
  const reversed = [...sorted].reverse();
  const today = reversed[0];
  let startIndex = 0;
  if (today && today.contributionCount === 0) startIndex = 1;
  for (let i = startIndex; i < reversed.length; i += 1) {
    if (reversed[i].contributionCount > 0) current += 1;
    else break;
  }

  const activeDays = sorted.filter((d) => d.contributionCount > 0).length;
  return { current, longest, activeDays };
}

function computeMonthly(days) {
  const map = new Map();
  for (const day of days) {
    const key = day.date.slice(0, 7); // YYYY-MM
    map.set(key, (map.get(key) || 0) + day.contributionCount);
  }
  const keys = [...map.keys()].sort();
  const last12 = keys.slice(-12);
  return last12.map((key) => {
    const [year, month] = key.split("-");
    const label = new Date(Number(year), Number(month) - 1, 1)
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
            weeks {
              contributionDays {
                date
                contributionCount
                weekday
              }
            }
          }
        }
      }
    }
  `;
  const data = await githubGraphql(query, { login: username }, token);
  const calendar =
    data?.user?.contributionsCollection?.contributionCalendar ?? null;
  if (!calendar) {
    return {
      totalContributions: null,
      days: [],
      streaks: { current: 0, longest: 0, activeDays: 0 },
      monthly: [],
    };
  }
  const days = calendar.weeks.flatMap((w) => w.contributionDays);
  return {
    totalContributions: calendar.totalContributions,
    days,
    streaks: computeStreaks(days),
    monthly: computeMonthly(days),
  };
}

/** Lenguajes permitidos en el perfil (stack verificado). Excluye Python/PHP/etc. */
const ALLOWED_LANGUAGES = new Set([
  "TypeScript",
  "JavaScript",
  "Dart",
  "HTML",
  "CSS",
  "Shell",
]);

function computeLanguages(repos) {
  const counts = new Map();
  for (const repo of repos) {
    if (repo.fork || !repo.language) continue;
    if (!ALLOWED_LANGUAGES.has(repo.language)) continue;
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
    .slice(0, 6);
}

async function collectStats() {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
  const user = await githubFetch(`https://api.github.com/users/${USERNAME}`, {
    token,
  });
  const repos = await fetchAllRepos(USERNAME, token);
  const own = repos.filter((repo) => !repo.fork);
  const stars = own.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
  const forks = own.reduce((sum, repo) => sum + (repo.forks_count || 0), 0);

  const [commits, contributions, prs] = await Promise.all([
    fetchPublicCommitCount(USERNAME, token),
    fetchContributionData(USERNAME, token),
    fetchSearchCount(`author:${USERNAME} type:pr`, token),
  ]);

  return {
    generatedAt: new Date().toISOString(),
    username: USERNAME,
    name: user.name || DISPLAY_NAME,
    publicRepos: user.public_repos ?? own.length,
    ownRepos: own.length,
    followers: user.followers ?? 0,
    following: user.following ?? 0,
    stars,
    forks,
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

function svgShell({
  width,
  height,
  themeName,
  theme,
  title,
  aria,
  body,
  rx = 20,
  loud = false,
}) {
  const bg = loud ? theme.loudBg : theme.bg;
  const border = loud ? "none" : theme.border;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(aria || title)}">
  <title>${escapeXml(title)}</title>
  <defs>
    <linearGradient id="bg-${themeName}-${escapeXml(title).slice(0, 12).replace(/\s/g, "")}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${loud ? theme.loudBg : theme.bgSoft}"/>
    </linearGradient>
    <style><![CDATA[
      .pulse { animation: pulse 2.2s ease-in-out infinite; }
      @keyframes pulse {
        0%, 100% { opacity: 1; r: 5; }
        50% { opacity: 0.35; r: 9; }
      }
      .fadein { animation: fadein 0.8s ease-out both; }
      @keyframes fadein {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }
    ]]></style>
  </defs>
  <rect width="${width}" height="${height}" rx="${rx}" fill="${bg}"/>
  ${
    border === "none"
      ? ""
      : `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${rx - 1}" fill="none" stroke="${border}" stroke-width="1.5"/>`
  }
${body}
</svg>
`;
}

function renderHero(themeName, theme) {
  const width = 900;
  const height = 280;
  const loud = true;
  const body = `
  <defs>
    <linearGradient id="heroAccent-${themeName}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.loudAccent}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${theme.accent}" stop-opacity="0.2"/>
    </linearGradient>
    <pattern id="heroGrid-${themeName}" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M 28 0 L 0 0 0 28" fill="none" stroke="${theme.loudAccent}" stroke-opacity="0.08" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${width}" height="${height}" rx="20" fill="${theme.loudBg}"/>
  <rect width="${width}" height="${height}" rx="20" fill="url(#heroGrid-${themeName})"/>
  <circle cx="780" cy="40" r="120" fill="${theme.loudAccent}" opacity="0.12"/>
  <circle cx="860" cy="220" r="90" fill="${theme.accent}" opacity="0.1"/>
  <rect x="700" y="56" width="160" height="168" rx="16" fill="none" stroke="${theme.loudAccent}" stroke-opacity="0.35" stroke-width="1.5"/>
  <rect x="724" y="80" width="56" height="6" rx="3" fill="${theme.loudAccent}"/>
  <rect x="724" y="104" width="112" height="8" rx="4" fill="${theme.loudFg}" opacity="0.15"/>
  <rect x="724" y="124" width="88" height="8" rx="4" fill="${theme.loudFg}" opacity="0.12"/>
  <rect x="724" y="156" width="36" height="36" rx="10" fill="${theme.loudAccent}" opacity="0.25"/>
  <rect x="772" y="156" width="36" height="36" rx="10" fill="${theme.loudAccent}" opacity="0.18"/>
  <rect x="820" y="156" width="36" height="36" rx="10" fill="${theme.loudAccent}" opacity="0.12"/>
  <rect x="724" y="208" width="112" height="28" rx="8" fill="${theme.loudAccent}" opacity="0.85"/>

  <g class="fadein">
    <rect x="36" y="36" width="360" height="32" rx="16" fill="${theme.loudAccent}" opacity="0.16"/>
    <circle cx="56" cy="52" r="5" fill="${theme.loudAccent}"/>
    <circle class="pulse" cx="56" cy="52" r="5" fill="${theme.loudAccent}" opacity="0.5"/>
    <text x="72" y="57" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="${theme.loudAccent}">${escapeXml(AVAILABILITY)}</text>
  </g>

  <text x="36" y="118" font-family="${FONT_SANS}" font-size="42" font-weight="750" fill="${theme.loudFg}">${escapeXml(DISPLAY_NAME)}</text>
  <text x="36" y="158" font-family="${FONT_SANS}" font-size="22" font-weight="600" fill="${theme.loudAccent}">${escapeXml(ROLE)} · ${escapeXml(EXPERIENCE)}</text>
  <text x="36" y="196" font-family="${FONT_SANS}" font-size="15" fill="${theme.loudSub}">${escapeXml(TAGLINE)}</text>
  <text x="36" y="228" font-family="${FONT_SANS}" font-size="14" fill="${theme.loudSub}">React · TypeScript · NestJS · Firebase · AWS · Flutter · Gemini</text>
  <rect x="36" y="248" width="96" height="3" rx="1.5" fill="url(#heroAccent-${themeName})"/>
  <text x="144" y="253" font-family="${FONT_MONO}" font-size="12" fill="${theme.loudSub}">@${escapeXml(USERNAME)}</text>
`;

  return svgShell({
    width,
    height,
    themeName,
    theme,
    title: `${DISPLAY_NAME} — ${ROLE}`,
    aria: `${DISPLAY_NAME}, ${ROLE}, ${LOCATION}`,
    body,
    loud,
  });
}

function renderActivity(themeName, theme, stats) {
  const width = 440;
  const height = 260;
  const contrib = formatNumber(stats.contributions);
  const current = formatNumber(stats.streaks?.current ?? 0);
  const longest = formatNumber(stats.streaks?.longest ?? 0);
  const commits = formatNumber(stats.commits);
  const prs = formatNumber(stats.prs);
  const repos = formatNumber(stats.publicRepos);
  const updated = new Date(stats.generatedAt).toLocaleDateString("es-EC", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const body = `
  <text x="24" y="36" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="${theme.muted}">Actividad y racha</text>
  <text x="24" y="78" font-family="${FONT_SANS}" font-size="40" font-weight="750" fill="${theme.text}">${escapeXml(contrib)}</text>
  <text x="24" y="104" font-family="${FONT_SANS}" font-size="13" fill="${theme.muted}">contribuciones · último año</text>

  <rect x="24" y="124" width="188" height="56" rx="12" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
  <text x="40" y="148" font-family="${FONT_SANS}" font-size="11" fill="${theme.faint}">Racha actual</text>
  <text x="40" y="168" font-family="${FONT_SANS}" font-size="20" font-weight="700" fill="${theme.accentText}">${escapeXml(current)} días</text>

  <rect x="228" y="124" width="188" height="56" rx="12" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
  <text x="244" y="148" font-family="${FONT_SANS}" font-size="11" fill="${theme.faint}">Más larga</text>
  <text x="244" y="168" font-family="${FONT_SANS}" font-size="20" font-weight="700" fill="${theme.text}">${escapeXml(longest)} días</text>

  <text x="24" y="214" font-family="${FONT_MONO}" font-size="12" fill="${theme.muted}">commits ${escapeXml(commits)}  ·  PRs ${escapeXml(prs)}  ·  repos ${escapeXml(repos)}</text>
  <text x="24" y="238" font-family="${FONT_SANS}" font-size="11" fill="${theme.faint}">Actualizado ${escapeXml(updated)}</text>
`;

  return svgShell({
    width,
    height,
    themeName,
    theme,
    title: "Actividad y racha",
    aria: `${contrib} contribuciones el último año`,
    body,
  });
}

function renderTrend(themeName, theme, stats) {
  const width = 440;
  const height = 260;
  const months = stats.monthly?.length
    ? stats.monthly
    : Array.from({ length: 12 }, (_, i) => ({
        key: String(i),
        label: "",
        value: 0,
      }));
  const max = Math.max(...months.map((m) => m.value), 1);
  const chartX = 28;
  const chartY = 72;
  const chartW = 384;
  const chartH = 130;
  const gap = 8;
  const barW = (chartW - gap * (months.length - 1)) / months.length;

  const bars = months
    .map((m, i) => {
      const h = Math.max(4, (m.value / max) * chartH);
      const x = chartX + i * (barW + gap);
      const y = chartY + chartH - h;
      const label = m.label.slice(0, 3);
      return `
    <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${theme.bar}" opacity="${0.45 + (0.55 * m.value) / max}"/>
    <text x="${(x + barW / 2).toFixed(1)}" y="${chartY + chartH + 18}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" fill="${theme.faint}">${escapeXml(label)}</text>`;
    })
    .join("");

  const total = months.reduce((s, m) => s + m.value, 0);

  const body = `
  <text x="24" y="36" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="${theme.muted}">Tendencia mensual</text>
  <text x="24" y="58" font-family="${FONT_SANS}" font-size="12" fill="${theme.faint}">Últimos 12 meses · ${escapeXml(formatNumber(total))} contribuciones</text>
  ${bars}
`;

  return svgShell({
    width,
    height,
    themeName,
    theme,
    title: "Tendencia mensual de contribuciones",
    aria: "Gráfico de contribuciones de los últimos 12 meses",
    body,
  });
}

function renderLanguages(themeName, theme, stats) {
  const width = 900;
  const height = 220;
  const langs = stats.languages?.length
    ? stats.languages
    : [{ name: "TypeScript", pct: 100, color: LANG_COLORS.TypeScript }];
  const top = langs[0];
  const barY = 118;
  const barX = 28;
  const barW = 844;
  const barH = 18;

  let x = 0;
  const segments = langs
    .map((lang, i) => {
      const w = Math.max(2, (lang.pct / 100) * barW);
      const seg = `<rect x="${(barX + x).toFixed(1)}" y="${barY}" width="${w.toFixed(1)}" height="${barH}" fill="${lang.color}"${i === 0 ? ` rx="9"` : ""}${i === langs.length - 1 ? ` rx="9"` : ""}/>`;
      x += w;
      return seg;
    })
    .join("");

  // Fix rounded ends with a clip
  const clipped = `
  <defs>
    <clipPath id="langBar-${themeName}"><rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="9"/></clipPath>
  </defs>
  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="9" fill="${theme.chip}"/>
  <g clip-path="url(#langBar-${themeName})">${segments}</g>`;

  const colW = 210;
  const legend = langs
    .map((lang, i) => {
      const lx = 28 + (i % 4) * colW;
      const ly = 162 + Math.floor(i / 4) * 28;
      return `
    <g transform="translate(${lx}, ${ly})">
      <rect width="10" height="10" rx="3" fill="${lang.color}"/>
      <text x="16" y="10" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="${theme.text}">${escapeXml(lang.name)}</text>
      <text x="${16 + Math.min(lang.name.length, 12) * 8.2 + 10}" y="10" font-family="${FONT_MONO}" font-size="12" fill="${theme.muted}">${lang.pct}%</text>
    </g>`;
    })
    .join("");

  const body = `
  <text x="28" y="36" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="${theme.muted}">Lenguajes principales</text>
  <text x="28" y="78" font-family="${FONT_SANS}" font-size="36" font-weight="750" fill="${theme.text}">${escapeXml(top.name)}</text>
  <text x="${28 + top.name.length * 20 + 12}" y="78" font-family="${FONT_SANS}" font-size="28" font-weight="700" fill="${theme.accentText}">${top.pct}%</text>
  <text x="28" y="102" font-family="${FONT_SANS}" font-size="12" fill="${theme.faint}">Por repositorios propios · datos reales de la API</text>
  ${clipped}
  ${legend}
`;

  return svgShell({
    width,
    height,
    themeName,
    theme,
    title: `Lenguaje principal: ${top.name}`,
    aria: `Lenguajes: ${langs.map((l) => l.name).join(", ")}`,
    body,
  });
}

function renderSectionHeader(themeName, theme, title, note) {
  const width = 900;
  const height = 64;
  const body = `
  <circle cx="36" cy="32" r="5" fill="${theme.accent}"/>
  <text x="52" y="38" font-family="${FONT_SANS}" font-size="22" font-weight="700" fill="${theme.text}">${escapeXml(title)}</text>
  ${
    note
      ? `<text x="872" y="38" text-anchor="end" font-family="${FONT_MONO}" font-size="12" fill="${theme.faint}">${escapeXml(note)}</text>`
      : ""
  }
`;
  return svgShell({
    width,
    height,
    themeName,
    theme,
    title,
    aria: title,
    body,
    rx: 16,
  });
}

function renderProject(themeName, theme, project, index) {
  const width = 440;
  const height = 200;
  const accents = [theme.accent, theme.bar, theme.accentDeep, theme.success];
  const accent = accents[index % accents.length];
  const lines = wrapText(project.description, 46, 2);
  const tags = project.tags.slice(0, 4);

  let tagX = 24;
  const tagMarkup = tags
    .map((tag) => {
      const tw = 16 + tag.length * 7.4;
      const g = `
    <g transform="translate(${tagX}, 156)">
      <rect width="${tw}" height="24" rx="8" fill="${theme.chip}" stroke="${theme.border}" stroke-width="1"/>
      <text x="${tw / 2}" y="16" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" fill="${theme.muted}">${escapeXml(tag)}</text>
    </g>`;
      tagX += tw + 8;
      return g;
    })
    .join("");

  const badgeW = Math.min(180, 24 + project.badge.length * 7.6);

  const body = `
  <rect x="0" y="0" width="${width}" height="56" rx="20" fill="${accent}" opacity="0.14"/>
  <rect x="0" y="28" width="${width}" height="28" fill="${accent}" opacity="0.14"/>
  <text x="24" y="36" font-family="${FONT_SANS}" font-size="28" font-weight="750" fill="${accent}">${escapeXml(project.name[0])}</text>
  <rect x="${width - badgeW - 20}" y="16" width="${badgeW}" height="24" rx="12" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
  <text x="${width - badgeW / 2 - 20}" y="32" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="${theme.accentText}">${escapeXml(project.badge)}</text>

  <text x="24" y="88" font-family="${FONT_SANS}" font-size="20" font-weight="700" fill="${theme.text}">${escapeXml(project.name)}</text>
  <text x="24" y="112" font-family="${FONT_MONO}" font-size="12" fill="${theme.accentText}">${escapeXml(project.metric)}</text>
  ${lines
    .map(
      (line, i) =>
        `<text x="24" y="${134 + i * 16}" font-family="${FONT_SANS}" font-size="13" fill="${theme.muted}">${escapeXml(line)}</text>`,
    )
    .join("\n  ")}
  ${tagMarkup}
`;

  return svgShell({
    width,
    height,
    themeName,
    theme,
    title: project.name,
    aria: `${project.name}: ${project.description}`,
    body,
  });
}

function renderBuildingNow(themeName, theme, project) {
  const width = 900;
  const height = 168;
  const lines = wrapText(project.description, 92, 2);
  let tagX = 28;
  const tagMarkup = project.tags
    .map((tag) => {
      const tw = 16 + tag.length * 7.4;
      const g = `
    <g transform="translate(${tagX}, 124)">
      <rect width="${tw}" height="24" rx="8" fill="${theme.chip}" stroke="${theme.border}" stroke-width="1"/>
      <text x="${tw / 2}" y="16" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" fill="${theme.muted}">${escapeXml(tag)}</text>
    </g>`;
      tagX += tw + 8;
      return g;
    })
    .join("");

  const body = `
  <rect x="0" y="0" width="8" height="${height}" fill="${theme.warn}"/>
  <text x="28" y="36" font-family="${FONT_SANS}" font-size="12" font-weight="600" fill="${theme.warn}">Construyendo ahora · Open source</text>
  <text x="28" y="68" font-family="${FONT_SANS}" font-size="24" font-weight="750" fill="${theme.text}">${escapeXml(project.name)}</text>
  <rect x="720" y="48" width="152" height="26" rx="13" fill="${theme.accentSoft}"/>
  <text x="796" y="65" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="${theme.accentText}">${escapeXml(project.badge)}</text>
  ${lines
    .map(
      (line, i) =>
        `<text x="28" y="${96 + i * 16}" font-family="${FONT_SANS}" font-size="13" fill="${theme.muted}">${escapeXml(line)}</text>`,
    )
    .join("\n  ")}
  ${tagMarkup}
`;

  return svgShell({
    width,
    height,
    themeName,
    theme,
    title: `${project.name} — en desarrollo`,
    aria: project.description,
    body,
  });
}

function renderExperience(themeName, theme) {
  const width = 900;
  const height = 240;
  const rows = [
    {
      title: "Desarrollador Full-Stack",
      detail: "Rapifas Courier · productos en producción de extremo a extremo",
    },
    {
      title: "Creador",
      detail: "Vlocs e idCode · SaaS logístico y software a medida",
    },
    {
      title: "Formación",
      detail: "Tecnologías de la Información — UTPL (en curso)",
    },
  ];

  const rowMarkup = rows
    .map((row, i) => {
      const y = 64 + i * 52;
      return `
  <circle cx="36" cy="${y + 4}" r="5" fill="${theme.accent}"/>
  ${i < rows.length - 1 ? `<line x1="36" y1="${y + 12}" x2="36" y2="${y + 48}" stroke="${theme.border}" stroke-width="1.5"/>` : ""}
  <text x="56" y="${y + 2}" font-family="${FONT_SANS}" font-size="15" font-weight="700" fill="${theme.text}">${escapeXml(row.title)}</text>
  <text x="56" y="${y + 22}" font-family="${FONT_SANS}" font-size="13" fill="${theme.muted}">${escapeXml(row.detail)}</text>`;
    })
    .join("");

  const body = `
  <text x="28" y="34" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="${theme.muted}">Experiencia y formación</text>
  ${rowMarkup}
  <text x="28" y="226" font-family="${FONT_SANS}" font-size="12" fill="${theme.faint}">Enfoque: productos reales, entrega continua y ownership de extremo a extremo.</text>
`;

  return svgShell({
    width,
    height,
    themeName,
    theme,
    title: "Experiencia y formación",
    aria: "Experiencia Full-Stack, Vlocs, idCode y formación UTPL",
    body,
  });
}

function renderFocus(themeName, theme) {
  const width = 900;
  const height = 210;
  const points = [
    "Herramientas de IA en el flujo diario de desarrollo y revisión.",
    "Configuración de harnesses y entornos para agentes autónomos.",
    "Prototipado rápido asistido por IA, con criterio de producto.",
    "Integración de Gemini API en productos y automatizaciones reales.",
  ];

  const list = points
    .map((p, i) => {
      const y = 78 + i * 28;
      return `
  <rect x="28" y="${y - 12}" width="8" height="8" rx="2" fill="${theme.accent}"/>
  <text x="48" y="${y - 4}" font-family="${FONT_SANS}" font-size="14" fill="${theme.text}">${escapeXml(p)}</text>`;
    })
    .join("");

  const body = `
  <text x="28" y="36" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="${theme.muted}">Cómo trabajo · IA en el flujo</text>
  <text x="28" y="58" font-family="${FONT_SANS}" font-size="15" fill="${theme.muted}">Experiencia práctica aplicando IA al desarrollo, no solo como consumidor.</text>
  ${list}
`;

  return svgShell({
    width,
    height,
    themeName,
    theme,
    title: "Cómo trabajo — experiencia con IA",
    aria: "Experiencia práctica con IA, harnesses de agentes y Gemini API",
    body,
  });
}

function renderStack(themeName, theme) {
  const width = 900;
  const height = 300;
  let body = `
  <text x="28" y="36" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="${theme.muted}">Stack tecnológico</text>`;

  STACK_CATEGORIES.forEach((cat, ci) => {
    const col = ci % 2;
    const row = Math.floor(ci / 2);
    const x = 28 + col * 440;
    const y = 56 + row * 118;
    body += `
  <text x="${x}" y="${y + 16}" font-family="${FONT_SANS}" font-size="14" font-weight="700" fill="${theme.accentText}">${escapeXml(cat.title)}</text>`;
    let chipX = x;
    let chipY = y + 32;
    cat.items.forEach((item) => {
      const tw = 18 + item.length * 7.1;
      if (chipX + tw > x + 410) {
        chipX = x;
        chipY += 34;
      }
      body += `
  <g transform="translate(${chipX}, ${chipY})">
    <rect width="${tw}" height="26" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    <text x="${tw / 2}" y="17" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" fill="${theme.text}">${escapeXml(item)}</text>
  </g>`;
      chipX += tw + 8;
    });
  });

  return svgShell({
    width,
    height,
    themeName,
    theme,
    title: "Stack tecnológico",
    aria: "Stack: React, TypeScript, Flutter, NestJS, Firebase, AWS, Gemini",
    body,
  });
}

function renderContact(themeName, theme, contact) {
  const width = 214;
  const height = 88;
  const handleSize = contact.handle.length > 22 ? 10 : 11;
  const handle = contact.handle.length > 28
    ? `${contact.handle.slice(0, 26)}…`
    : contact.handle;
  const body = `
  <text x="18" y="34" font-family="${FONT_SANS}" font-size="16" font-weight="700" fill="${theme.text}">${escapeXml(contact.label)}</text>
  <text x="18" y="58" font-family="${FONT_MONO}" font-size="${handleSize}" fill="${theme.muted}">${escapeXml(handle)}</text>
  <circle cx="186" cy="28" r="10" fill="${theme.accentSoft}"/>
  <path d="M182 28h8M186 24l4 4-4 4" stroke="${theme.accentText}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
`;
  return svgShell({
    width,
    height,
    themeName,
    theme,
    title: contact.label,
    aria: `${contact.label}: ${contact.handle}`,
    body,
    rx: 16,
  });
}

function renderFooter(themeName, theme) {
  const width = 900;
  const height = 96;
  const body = `
  <text x="36" y="42" font-family="${FONT_SANS}" font-size="22" font-weight="700" fill="${theme.loudFg}">¿Construimos algo juntos?</text>
  <text x="36" y="68" font-family="${FONT_SANS}" font-size="14" fill="${theme.loudSub}">Abierto a roles remotos en LATAM · producto, API y entrega</text>
  <rect x="720" y="30" width="144" height="36" rx="18" fill="${theme.loudAccent}"/>
  <text x="792" y="53" text-anchor="middle" font-family="${FONT_SANS}" font-size="13" font-weight="700" fill="${theme.loudBg}">Contactar</text>
`;
  return svgShell({
    width,
    height,
    themeName,
    theme,
    title: "Contacto",
    aria: "Disponible para trabajo remoto en LATAM",
    body,
    loud: true,
  });
}

async function writeSvg(name, content) {
  const path = join(ASSETS, name);
  await writeFile(path, content, "utf8");
  console.log(`✓ ${name}`);
}

async function main() {
  console.log(`Generando perfil para @${USERNAME}...`);
  const stats = await collectStats();
  await mkdir(ASSETS, { recursive: true });

  for (const [themeName, theme] of Object.entries(THEMES)) {
    await writeSvg(`hero-${themeName}.svg`, renderHero(themeName, theme));
    await writeSvg(
      `activity-${themeName}.svg`,
      renderActivity(themeName, theme, stats),
    );
    await writeSvg(
      `trend-${themeName}.svg`,
      renderTrend(themeName, theme, stats),
    );
    await writeSvg(
      `languages-${themeName}.svg`,
      renderLanguages(themeName, theme, stats),
    );
    await writeSvg(
      `h-projects-${themeName}.svg`,
      renderSectionHeader(
        themeName,
        theme,
        "Proyectos en producción",
        "4 productos · clic para abrir",
      ),
    );
    for (let i = 0; i < PROJECTS.length; i += 1) {
      const p = PROJECTS[i];
      await writeSvg(
        `project-${p.key}-${themeName}.svg`,
        renderProject(themeName, theme, p, i),
      );
    }
    await writeSvg(
      `building-${themeName}.svg`,
      renderBuildingNow(themeName, theme, BUILDING_NOW),
    );
    await writeSvg(
      `experience-${themeName}.svg`,
      renderExperience(themeName, theme),
    );
    await writeSvg(`focus-${themeName}.svg`, renderFocus(themeName, theme));
    await writeSvg(`stack-${themeName}.svg`, renderStack(themeName, theme));
    await writeSvg(
      `h-connect-${themeName}.svg`,
      renderSectionHeader(themeName, theme, "Contacto", "LATAM remoto"),
    );
    for (const c of CONTACTS) {
      await writeSvg(
        `contact-${c.key}-${themeName}.svg`,
        renderContact(themeName, theme, c),
      );
    }
    await writeSvg(`footer-${themeName}.svg`, renderFooter(themeName, theme));
  }

  // Compatibilidad: mantener nombres legacy apuntando al nuevo hero/activity
  await writeSvg(`banner-light.svg`, renderHero("light", THEMES.light));
  await writeSvg(`banner-dark.svg`, renderHero("dark", THEMES.dark));
  await writeSvg(
    `stats-light.svg`,
    renderActivity("light", THEMES.light, stats),
  );
  await writeSvg(`stats-dark.svg`, renderActivity("dark", THEMES.dark, stats));

  await writeFile(
    join(ASSETS, "stats.json"),
    `${JSON.stringify(stats, null, 2)}\n`,
    "utf8",
  );
  console.log("✓ stats.json");
  console.log(
    `Stats: contrib=${stats.contributions}, streak=${stats.streaks?.current}/${stats.streaks?.longest}, langs=${stats.languages.map((l) => l.name).join(",")}`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
