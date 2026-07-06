import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'temporary screenshots');

function findChrome() {
  const cacheDir = path.join(os.homedir(), '.cache', 'puppeteer', 'chrome');
  if (!fs.existsSync(cacheDir)) throw new Error('Puppeteer chrome cache not found at ' + cacheDir);
  const versions = fs.readdirSync(cacheDir).filter((d) => d.startsWith('win64-'));
  if (versions.length === 0) throw new Error('No cached Chrome build found in ' + cacheDir);
  versions.sort();
  const latest = versions[versions.length - 1];
  return path.join(cacheDir, latest, 'chrome-win64', 'chrome.exe');
}

const url = process.argv[2];
const label = process.argv[3];

if (!url) {
  console.error('Usage: node screenshot.mjs <url> [label]');
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });

const existing = fs.readdirSync(OUT_DIR).filter((f) => /^screenshot-\d+/.test(f));
const nextNum = existing.reduce((max, f) => {
  const m = f.match(/^screenshot-(\d+)/);
  return m ? Math.max(max, parseInt(m[1], 10) + 1) : max;
}, 1);

const fileName = label ? `screenshot-${nextNum}-${label}.png` : `screenshot-${nextNum}.png`;
const outPath = path.join(OUT_DIR, fileName);

const browser = await puppeteer.launch({
  executablePath: findChrome(),
  headless: true,
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
  await page.screenshot({ path: outPath, fullPage: true });
  console.log('Saved screenshot to ' + outPath);
} finally {
  await browser.close();
}
