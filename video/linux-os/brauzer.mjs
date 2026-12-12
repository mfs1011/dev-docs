// Playwright Chromium: avval o'zining headless shell'i, bo'lmasa o'rnatilgan Google Chrome
import { chromium } from 'playwright-core';
export async function launch() {
  try { return await chromium.launch(); } catch { return chromium.launch({ channel: 'chrome' }); }
}
