import { writeFile } from 'node:fs/promises';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { startServer } from '../tests/server.mjs';
import { launchOptions } from '../tests/browser.mjs';
const { server, url } = await startServer();
const options = await launchOptions();
let chrome;
try {
  chrome = await launch({ chromePath: options.executablePath, chromeFlags: [...options.args, '--headless', '--no-sandbox'] });
  const result = await lighthouse(url, { port: chrome.port, output: ['json', 'html'], onlyCategories: ['performance', 'accessibility', 'best-practices'], logLevel: 'error' });
  await writeFile('docs/evidence/lighthouse-mobile.json', result.report[0]);
  await writeFile('docs/evidence/lighthouse-mobile.html', result.report[1]);
  const summary = {
    measuredAt: result.lhr.fetchTime,
    lighthouseVersion: result.lhr.lighthouseVersion,
    environment: result.lhr.environment,
    config: result.lhr.configSettings,
    scores: Object.fromEntries(Object.entries(result.lhr.categories).map(([key, value]) => [key, Math.round(value.score * 100)])),
    metrics: Object.fromEntries(['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index'].map(id => [id, { value: result.lhr.audits[id].numericValue, display: result.lhr.audits[id].displayValue }])),
    failedAudits: Object.entries(result.lhr.audits).filter(([, audit]) => audit.score !== null && audit.score < 1).map(([id, audit]) => ({ id, title: audit.title, score: audit.score, display: audit.displayValue })),
  };
  await writeFile('docs/evidence/lighthouse-summary.json', JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
} finally { if (chrome) await chrome.kill(); server.close(); }
