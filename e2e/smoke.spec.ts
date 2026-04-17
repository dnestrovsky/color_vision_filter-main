import {
  test,
  expect,
  openPopup,
  getModeButton,
  getSimCorrButtons,
} from "./fixtures";

const SMOKE_URL = "https://colorbrewer2.org";
const CVD_TYPES = [
  { index: 1, name: "protanopia" },
  { index: 3, name: "deuteranopia" },
  { index: 5, name: "tritanopia" },
  { index: 7, name: "achromatopsia" },
] as const;

// ─── Состояние страницы ──────────────────────────────────────

test.describe.serial("Smoke: Состояние страницы", () => {
  test("страница загружается без JS-ошибок", async ({ extensionContext: ctx }) => {
    const errors: string[] = [];
    const page = await ctx.newPage();
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto(SMOKE_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    const extensionErrors = errors.filter(
      (e) => e.includes("coloraid") || e.includes("color-vision") || e.includes("extension"),
    );
    expect(extensionErrors).toHaveLength(0);
    await page.close();
  });
});

// ─── Внедрение фильтра ──────────────────────────────────────

test.describe.serial("Smoke: Внедрение фильтра", () => {
  test("SVG-фильтр внедряется на реальном сайте", async ({ extensionContext: ctx, extensionId }) => {
    const popup = await openPopup(ctx, extensionId);
    const toggle = popup.locator('button[role="switch"]');
    if ((await toggle.getAttribute("aria-checked")) === "false") await toggle.click();
    await getModeButton(popup, 1).click(); // protanopia
    await popup.close();
    await new Promise((r) => setTimeout(r, 500));

    const page = await ctx.newPage();
    await page.goto(SMOKE_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    await expect(page.locator("#coloraid-svg-container")).toHaveCount(1);
    await expect(page.locator("#coloraid-cvd-filter")).toHaveCount(1);

    const htmlFilter = await page.evaluate(() => document.documentElement.style.filter);
    expect(htmlFilter).toContain("coloraid-cvd-filter");

    const linearRGB = await page.evaluate(() => {
      const el = document.getElementById("coloraid-cvd-filter");
      return el?.getAttribute("color-interpolation-filters");
    });
    expect(linearRGB).toBe("linearRGB");

    await page.close();
  });
});

// ─── Типы CVD ───────────────────────────────────────────────

test.describe.serial("Smoke: Типы CVD", () => {
  for (const { index, name } of CVD_TYPES) {
    test(`симуляция ${name} применяется без ошибок`, async ({ extensionContext: ctx, extensionId }) => {
      const errors: string[] = [];

      const popup = await openPopup(ctx, extensionId);
      await getModeButton(popup, index).click();
      await getSimCorrButtons(popup).nth(0).click(); // simulation
      await popup.close();
      await new Promise((r) => setTimeout(r, 500));

      const page = await ctx.newPage();
      page.on("pageerror", (err) => errors.push(err.message));
      await page.goto(SMOKE_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForTimeout(2000);

      await expect(page.locator("#coloraid-cvd-filter")).toHaveCount(1);

      const values = await page.evaluate(() => {
        const el = document.querySelector("#coloraid-cvd-filter feColorMatrix");
        return el?.getAttribute("values");
      });
      expect(values).toBeTruthy();
      expect(values!.trim().split(/\s+/)).toHaveLength(20);

      const extErrors = errors.filter(
        (e) => e.includes("coloraid") || e.includes("color-vision") || e.includes("extension"),
      );
      expect(extErrors).toHaveLength(0);

      await page.close();
    });
  }
});

// ─── Режим коррекции ────────────────────────────────────────

test.describe.serial("Smoke: Режим коррекции", () => {
  test("режим коррекции применяет другую матрицу", async ({ extensionContext: ctx, extensionId }) => {
    // Симуляция
    const popup1 = await openPopup(ctx, extensionId);
    await getModeButton(popup1, 1).click();
    await getSimCorrButtons(popup1).nth(0).click();
    await popup1.close();
    await new Promise((r) => setTimeout(r, 500));

    const page1 = await ctx.newPage();
    await page1.goto(SMOKE_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page1.waitForTimeout(2000);
    const simValues = await page1.evaluate(() =>
      document.querySelector("#coloraid-cvd-filter feColorMatrix")?.getAttribute("values"),
    );
    await page1.close();

    // Коррекция
    const popup2 = await openPopup(ctx, extensionId);
    await getSimCorrButtons(popup2).nth(1).click();
    await popup2.close();
    await new Promise((r) => setTimeout(r, 500));

    const page2 = await ctx.newPage();
    await page2.goto(SMOKE_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page2.waitForTimeout(2000);
    const corrValues = await page2.evaluate(() =>
      document.querySelector("#coloraid-cvd-filter feColorMatrix")?.getAttribute("values"),
    );
    await page2.close();

    expect(simValues).toBeTruthy();
    expect(corrValues).toBeTruthy();
    expect(simValues).not.toBe(corrValues);
  });
});

// ─── Отключение/Включение ───────────────────────────────────

test.describe.serial("Smoke: Отключение/Включение", () => {
  test("отключение удаляет фильтр с реального сайта", async ({ extensionContext: ctx, extensionId }) => {
    const popup = await openPopup(ctx, extensionId);
    const toggle = popup.locator('button[role="switch"]');
    if ((await toggle.getAttribute("aria-checked")) === "true") await toggle.click();
    await popup.close();
    await new Promise((r) => setTimeout(r, 500));

    const page = await ctx.newPage();
    await page.goto(SMOKE_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    await expect(page.locator("#coloraid-svg-container")).toHaveCount(0);
    const htmlFilter = await page.evaluate(() => document.documentElement.style.filter);
    expect(htmlFilter).toBe("");

    await page.close();

    // Включить обратно
    const popup2 = await openPopup(ctx, extensionId);
    await popup2.locator('button[role="switch"]').click();
    await popup2.close();
  });
});

// ─── Контрастность ──────────────────────────────────────────

test.describe.serial("Smoke: Контрастность", () => {
  test("значение контрастности применяется на реальном сайте", async ({ extensionContext: ctx, extensionId }) => {
    const popup = await openPopup(ctx, extensionId);
    await getModeButton(popup, 1).click();
    await popup.locator('input[type="range"]').fill("200");
    await popup.close();
    await new Promise((r) => setTimeout(r, 500));

    const page = await ctx.newPage();
    await page.goto(SMOKE_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    const htmlFilter = await page.evaluate(() => document.documentElement.style.filter);
    expect(htmlFilter).toContain("contrast(200%)");

    const popup2 = await openPopup(ctx, extensionId);
    await popup2.locator('input[type="range"]').fill("100");
    await popup2.close();
    await page.close();
  });
});

// ─── Возможность использования страницы ─────────────────────────────────────

test.describe.serial("Smoke: Возможность использования страницы", () => {
  test("страница прокручивается с применённым фильтром", async ({ extensionContext: ctx, extensionId }) => {
    const popup = await openPopup(ctx, extensionId);
    await getModeButton(popup, 3).click(); // deuteranopia
    await popup.close();
    await new Promise((r) => setTimeout(r, 500));

    const page = await ctx.newPage();
    await page.goto(SMOKE_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    const scrollBefore = await page.evaluate(() => window.scrollY);
    await page.evaluate(() => window.scrollTo(0, 1000));
    await page.waitForTimeout(300);
    const scrollAfter = await page.evaluate(() => window.scrollY);

    expect(scrollAfter).toBeGreaterThan(scrollBefore);
    await page.close();
  });

  test("интерактивные элементы кликабельны с применённым фильтром", async ({ extensionContext: ctx }) => {
    const page = await ctx.newPage();
    await page.goto(SMOKE_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    const clickable = page.locator("a[href], button").first();
    await expect(clickable).toBeVisible();
    await expect(clickable).toBeEnabled();

    await clickable.click({ timeout: 5000 });
    await page.waitForTimeout(500);

    const title = await page.title();
    expect(title.length).toBeGreaterThan(0);
    await page.close();
  });
});
