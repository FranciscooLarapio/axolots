import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'temporary screenshots');

function findChrome() {
  const cacheDir = path.join(os.homedir(), '.cache', 'puppeteer', 'chrome');
  const versions = fs.readdirSync(cacheDir).filter((d) => d.startsWith('win64-')).sort();
  return path.join(cacheDir, versions[versions.length - 1], 'chrome-win64', 'chrome.exe');
}

const url = process.argv[2];
const label = process.argv[3] || 'mobile';

fs.mkdirSync(OUT_DIR, { recursive: true });
const existing = fs.readdirSync(OUT_DIR).filter((f) => /^screenshot-\d+/.test(f));
const nextNum = existing.reduce((max, f) => {
  const m = f.match(/^screenshot-(\d+)/);
  return m ? Math.max(max, parseInt(m[1], 10) + 1) : max;
}, 1);
const outPath = path.join(OUT_DIR, `screenshot-${nextNum}-${label}.png`);

const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
await page.screenshot({ path: outPath, fullPage: true });
console.log('Saved to ' + outPath);
await browser.close();
