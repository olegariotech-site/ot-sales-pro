import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
export async function launchOptions() {
  if (process.env.CHROME_PATH) return { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] };
  if (existsSync(chromium.executablePath())) return { args: ['--no-sandbox', '--disable-dev-shm-usage'] };
  // Alternativa Linux para ambientes que permitem npm, mas bloqueiam o CDN do Playwright.
  const { default: packagedChromium } = await import('@sparticuz/chromium');
  return { executablePath: await packagedChromium.executablePath(), args: packagedChromium.args, headless: true };
}
