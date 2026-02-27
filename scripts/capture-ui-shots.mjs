#!/usr/bin/env node
/**
 * Capture UI screenshots for Remotion video assets
 * Usage: node capture-ui-shots.mjs <base-url>
 */

import { chromium } from "playwright";

const baseUrl = process.argv[2] ?? "http://localhost:5173";

const routes = [
  { path: "/", name: "home" },
  { path: "/consultation", name: "consultation" },
  { path: "/plaintes", name: "grievances" },
  { path: "/negociations", name: "negotiations" },
  { path: "/suivi", name: "tracking" }
];

async function captureScreenshots() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  for (const route of routes) {
    console.log(`Capturing: ${route.path}`);
    await page.goto(`${baseUrl}${route.path}`);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);

    await page.screenshot({
      path: `./public/screenshots/${route.name}.png`,
      fullPage: false
    });
  }

  await browser.close();
  console.log("Screenshots captured!");
}

captureScreenshots().catch(console.error);
