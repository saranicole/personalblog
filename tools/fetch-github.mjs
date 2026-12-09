#!/usr/bin/env node
// Fetch public GitHub repos (and a slice of each README) into data/github.json
// so the Ask AI helper can answer questions about Sara's projects.
//
// Usage: node tools/fetch-github.mjs <user> [out=data/github.json] [--forks] [--exclude=a,b]
// Uses GITHUB_TOKEN when set (GitHub Actions provides one) to avoid rate limits.
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const user = args.find((a) => !a.startsWith("--"));
const out = args.filter((a) => !a.startsWith("--"))[1] || "data/github.json";
const includeForks = args.includes("--forks");
const exclude = new Set(((args.find((a) => a.startsWith("--exclude=")) || "").split("=")[1] || "").split(",").filter(Boolean));
if (!user) { console.error("usage: fetch-github.mjs <user> [out]"); process.exit(2); }

const headers = { Accept: "application/vnd.github+json", "User-Agent": "sarajarjoura-site-build" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function gh(url) {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r;
}

function readmeText(md) {
  return md
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")        // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")       // links -> text
    .replace(/<[^>]+>/g, " ")                      // html
    .replace(/```[\s\S]*?```/g, " [code] ")
    .replace(/[#>*_`|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1500);
}

try {
  const repos = await (await gh(`https://api.github.com/users/${user}/repos?per_page=100&type=owner&sort=pushed`)).json();
  const items = [];
  for (const r of repos) {
    if (r.private || exclude.has(r.name) || (r.fork && !includeForks)) continue;
    let readme = "";
    try {
      const res = await fetch(`https://api.github.com/repos/${user}/${r.name}/readme`, {
        headers: { ...headers, Accept: "application/vnd.github.raw" },
      });
      if (res.ok) readme = readmeText(await res.text());
    } catch {}
    items.push({
      name: r.name,
      url: r.html_url,
      description: r.description || "",
      language: r.language || "",
      topics: r.topics || [],
      fork: r.fork,
      archived: r.archived,
      stars: r.stargazers_count,
      updated: (r.pushed_at || "").slice(0, 10),
      readme,
    });
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(items, null, 1));
  console.log(`wrote ${items.length} repos to ${out}`);
} catch (err) {
  // Never fail the site build over this; the AI just won't know about repos.
  console.warn("fetch-github: skipped:", err.message);
}
