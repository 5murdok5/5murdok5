#!/usr/bin/env node
/**
 * Genera SVGs del perfil (banner + estadísticas) en modo claro y oscuro.
 * Cero dependencias — usa fetch nativo de Node 20+.
 *
 * Uso:
 *   node scripts/generate-profile.mjs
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
const LOCATION = "Loja, Ecuador · Remoto LATAM";
const EXPERIENCE = "~6 años de experiencia";

const THEMES = {
  light: {
    bg: "#F7F9FC",
    bgSoft: "#EEF3F8",
    border: "#D7E0EA",
    text: "#0F1B2D",
    muted: "#5B6B7C",
    accent: "#0F766E",
    accentSoft: "#CCFBF1",
    accentText: "#115E59",
    card: "#FFFFFF",
    grid: "#E2EAF2",
    bar: "#14B8A6",
  },
  dark: {
    bg: "#0D1117",
    bgSoft: "#161B22",
    border: "#30363D",
    text: "#E6EDF3",
    muted: "#8B949E",
    accent: "#2DD4BF",
    accentSoft: "#134E4A",
    accentText: "#99F6E4",
    card: "#161B22",
    grid: "#21262D",
    bar: "#2DD4BF",
  },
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
  return new Intl.NumberFormat("es-EC").format(n);
}

function yearsSince(isoDate) {
  const start = new Date(isoDate).getTime();
  const years = (Date.now() - start) / (1000 * 60 * 60 * 24 * 365.25);
  return Math.max(1, Math.floor(years));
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

async function fetchPublicCommitCount(username, token) {
  try {
    const data = await githubFetch(
      `https://api.github.com/search/commits?q=author:${encodeURIComponent(username)}`,
      {
        token,
        accept: "application/vnd.github+json",
      },
    );
    return typeof data.total_count === "number" ? data.total_count : null;
  } catch {
    return null;
  }
}

async function fetchContributionTotal(username, token) {
  if (!token) return null;
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
          }
        }
      }
    }
  `;
  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "5murdok5-profile-generator",
      },
      body: JSON.stringify({ query, variables: { login: username } }),
    });
    if (!response.ok) return null;
    const json = await response.json();
    return (
      json?.data?.user?.contributionsCollection?.contributionCalendar
        ?.totalContributions ?? null
    );
  } catch {
    return null;
  }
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
  const [commits, contributions] = await Promise.all([
    fetchPublicCommitCount(USERNAME, token),
    fetchContributionTotal(USERNAME, token),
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
    contributions,
  };
}

function renderBanner(themeName, theme) {
  const width = 1200;
  const height = 360;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(DISPLAY_NAME)} — ${escapeXml(ROLE)}">
  <title>${escapeXml(DISPLAY_NAME)} — ${escapeXml(ROLE)}</title>
  <defs>
    <linearGradient id="bgGrad-${themeName}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.bg}"/>
      <stop offset="55%" stop-color="${theme.bgSoft}"/>
      <stop offset="100%" stop-color="${theme.bg}"/>
    </linearGradient>
    <linearGradient id="accentGrad-${themeName}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${theme.accent}"/>
      <stop offset="100%" stop-color="${theme.bar}"/>
    </linearGradient>
    <pattern id="grid-${themeName}" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="${theme.grid}" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="${width}" height="${height}" rx="24" fill="url(#bgGrad-${themeName})"/>
  <rect width="${width}" height="${height}" rx="24" fill="url(#grid-${themeName})" opacity="0.45"/>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="23" fill="none" stroke="${theme.border}" stroke-width="2"/>

  <circle cx="1040" cy="70" r="120" fill="${theme.accent}" opacity="0.08"/>
  <circle cx="1120" cy="280" r="90" fill="${theme.bar}" opacity="0.08"/>
  <rect x="900" y="48" width="240" height="264" rx="20" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5" opacity="0.92"/>
  <rect x="924" y="78" width="80" height="8" rx="4" fill="${theme.accent}"/>
  <rect x="924" y="106" width="192" height="10" rx="5" fill="${theme.grid}"/>
  <rect x="924" y="132" width="156" height="10" rx="5" fill="${theme.grid}"/>
  <rect x="924" y="168" width="48" height="48" rx="12" fill="${theme.accentSoft}"/>
  <rect x="984" y="168" width="48" height="48" rx="12" fill="${theme.accentSoft}"/>
  <rect x="1044" y="168" width="48" height="48" rx="12" fill="${theme.accentSoft}"/>
  <rect x="924" y="236" width="192" height="44" rx="12" fill="${theme.accent}" opacity="0.9"/>

  <rect x="48" y="48" width="220" height="34" rx="17" fill="${theme.accentSoft}"/>
  <circle cx="70" cy="65" r="5" fill="${theme.accent}"/>
  <text x="86" y="71" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif" font-size="14" font-weight="600" fill="${theme.accentText}">Disponible para remoto</text>

  <text x="48" y="140" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif" font-size="46" font-weight="700" fill="${theme.text}">${escapeXml(DISPLAY_NAME)}</text>
  <text x="48" y="188" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif" font-size="26" font-weight="600" fill="${theme.accent}">${escapeXml(ROLE)}</text>
  <text x="48" y="232" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif" font-size="18" fill="${theme.muted}">${escapeXml(LOCATION)} · ${escapeXml(EXPERIENCE)}</text>
  <text x="48" y="268" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif" font-size="16" fill="${theme.muted}">React · TypeScript · NestJS · Firebase · AWS · Flutter</text>

  <rect x="48" y="296" width="120" height="4" rx="2" fill="url(#accentGrad-${themeName})"/>
  <text x="180" y="302" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="13" fill="${theme.muted}">@${escapeXml(USERNAME)}</text>
</svg>
`;
}

function metricCell(x, y, label, value, theme, cardWidth = 264, cardHeight = 100) {
  return `
  <g transform="translate(${x}, ${y})">
    <rect width="${cardWidth}" height="${cardHeight}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/>
    <text x="22" y="36" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif" font-size="13" font-weight="600" fill="${theme.muted}">${escapeXml(label)}</text>
    <text x="22" y="74" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif" font-size="32" font-weight="700" fill="${theme.text}">${escapeXml(value)}</text>
  </g>`;
}

function renderStats(themeName, theme, stats) {
  const width = 900;
  const height = 360;
  const contributionValue =
    stats.contributions != null
      ? formatNumber(stats.contributions)
      : stats.commits != null
        ? formatNumber(stats.commits)
        : "—";
  const contributionLabel =
    stats.contributions != null ? "Contribuciones (año)" : "Commits públicos";

  const metrics = [
    { label: "Repos públicos", value: formatNumber(stats.publicRepos) },
    { label: "Stars recibidas", value: formatNumber(stats.stars) },
    { label: "Followers", value: formatNumber(stats.followers) },
    { label: contributionLabel, value: contributionValue },
    { label: "Años en GitHub", value: String(stats.yearsOnGitHub) },
    { label: "Repos propios", value: formatNumber(stats.ownRepos) },
  ];

  const cardWidth = 264;
  const cardHeight = 100;
  const gapX = 24;
  const gapY = 20;
  const originX = 36;
  const originY = 108;

  const cells = metrics
    .map((metric, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const x = originX + col * (cardWidth + gapX);
      const y = originY + row * (cardHeight + gapY);
      return metricCell(x, y, metric.label, metric.value, theme, cardWidth, cardHeight);
    })
    .join("");

  const updated = new Date(stats.generatedAt).toLocaleDateString("es-EC", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Estadísticas de GitHub de ${escapeXml(DISPLAY_NAME)}">
  <title>Estadísticas de GitHub — ${escapeXml(DISPLAY_NAME)}</title>
  <defs>
    <linearGradient id="statsBg-${themeName}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.bg}"/>
      <stop offset="100%" stop-color="${theme.bgSoft}"/>
    </linearGradient>
  </defs>

  <rect width="${width}" height="${height}" rx="24" fill="url(#statsBg-${themeName})"/>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="23" fill="none" stroke="${theme.border}" stroke-width="2"/>

  <text x="36" y="48" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif" font-size="24" font-weight="700" fill="${theme.text}">GitHub en números</text>
  <text x="36" y="78" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif" font-size="14" fill="${theme.muted}">Datos en vivo vía API · actualizado ${escapeXml(updated)}</text>
  <rect x="700" y="34" width="164" height="36" rx="18" fill="${theme.accentSoft}"/>
  <text x="782" y="57" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="13" font-weight="600" fill="${theme.accentText}">@${escapeXml(USERNAME)}</text>
${cells}
</svg>
`;
}

async function main() {
  console.log(`Generando perfil para @${USERNAME}...`);
  const stats = await collectStats();
  await mkdir(ASSETS, { recursive: true });

  const files = {
    "banner-light.svg": renderBanner("light", THEMES.light),
    "banner-dark.svg": renderBanner("dark", THEMES.dark),
    "stats-light.svg": renderStats("light", THEMES.light, stats),
    "stats-dark.svg": renderStats("dark", THEMES.dark, stats),
  };

  for (const [name, content] of Object.entries(files)) {
    const path = join(ASSETS, name);
    await writeFile(path, content, "utf8");
    console.log(`✓ ${name}`);
  }

  await writeFile(
    join(ASSETS, "stats.json"),
    `${JSON.stringify(stats, null, 2)}\n`,
    "utf8",
  );
  console.log("✓ stats.json");
  console.log(
    `Stats: repos=${stats.publicRepos}, stars=${stats.stars}, followers=${stats.followers}, years=${stats.yearsOnGitHub}`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
