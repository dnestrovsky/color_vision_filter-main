import { test as base, chromium, type BrowserContext, type Page } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXTENSION_PATH = path.resolve(__dirname, "../.output/chrome-mv3");

export const test = base.extend<
  {},
  { extensionContext: BrowserContext; extensionId: string }
>({
  extensionContext: [
    async ({}, use) => {
      const context = await chromium.launchPersistentContext("", {
        headless: false,
        locale: "en-US",
        args: [
          `--disable-extensions-except=${EXTENSION_PATH}`,
          `--load-extension=${EXTENSION_PATH}`,
          "--no-first-run",
          "--disable-gpu",
          "--lang=en",
        ],
      });
      await use(context);
      await context.close();
    },
    { scope: "worker" },
  ],

  extensionId: [
    async ({ extensionContext }, use) => {
      let sw = extensionContext.serviceWorkers()[0];
      if (!sw) sw = await extensionContext.waitForEvent("serviceworker");
      const extensionId = sw.url().match(/chrome-extension:\/\/([^/]+)/)![1];
      await use(extensionId);
    },
    { scope: "worker" },
  ],
});

export const expect = test.expect;

// ─── Helpers ─────────────────────────────────────────────────

export async function openPopup(
  context: BrowserContext,
  extensionId: string,
): Promise<Page> {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/popup.html`);
  await page.waitForSelector("h1");
  await page.waitForTimeout(300);
  return page;
}

export async function openOptions(
  context: BrowserContext,
  extensionId: string,
): Promise<Page> {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/options.html`);
  await page.waitForSelector("h1");
  await page.waitForTimeout(300);
  return page;
}

export function getModeButtons(page: Page) {
  return page.locator("button:has(span.text-base)");
}

export function getModeButton(page: Page, index: number) {
  return getModeButtons(page).nth(index);
}

export function getSimCorrButtons(page: Page) {
  return page
    .locator(".grid.grid-cols-2 > button")
    .first()
    .locator("..")
    .locator("button");
}
