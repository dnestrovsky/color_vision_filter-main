import {
  test,
  expect,
  openPopup,
  openOptions,
  getModeButton,
  getModeButtons,
  getSimCorrButtons,
} from "./fixtures";

// ─── Тесты попапа ───────────────────────────────────────────

test.describe.serial("Попап", () => {
  test("отображает заголовок и переключатель", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openPopup(ctx, extensionId);
    await expect(page.locator("h1")).toHaveText("Color Vision Filter");
    const toggle = page.locator('button[role="switch"]');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await page.close();
  });

  test("переключатель выключает/включает", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openPopup(ctx, extensionId);
    const toggle = page.locator('button[role="switch"]');
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await page.close();
  });

  test("отображает все 9 карточек режимов CVD", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openPopup(ctx, extensionId);
    await expect(getModeButtons(page)).toHaveCount(9);
    await page.close();
  });

  test("выбор режима показывает иконку галочки", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openPopup(ctx, extensionId);
    await getModeButton(page, 1).click(); // protanopia
    await page.waitForTimeout(200);
    await expect(getModeButton(page, 1).locator("svg")).toBeVisible();
    expect(await getModeButton(page, 0).locator("svg").count()).toBe(0);
    await page.close();
  });

  test("переключатель симуляция/коррекция работает", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openPopup(ctx, extensionId);
    const simBtn = getSimCorrButtons(page).nth(0);
    const corrBtn = getSimCorrButtons(page).nth(1);

    // По умолчанию: симуляция активна
    await expect(simBtn).toHaveClass(/shadow/);

    // Клик по коррекции
    await corrBtn.click();
    await page.waitForTimeout(100);
    await expect(corrBtn).toHaveClass(/shadow/);
    await expect(simBtn).not.toHaveClass(/shadow/);

    // Клик обратно по симуляции
    await simBtn.click();
    await page.waitForTimeout(100);
    await expect(simBtn).toHaveClass(/shadow/);
    await page.close();
  });

  test("селектор степени появляется только для аномальных типов", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openPopup(ctx, extensionId);

    // Протаномалия (аномальный тип) — селектор степени должен появиться
    await getModeButton(page, 2).click();
    await page.waitForTimeout(200);
    await expect(page.locator(".grid.grid-cols-3 button")).toHaveCount(3);

    // Протанопия (дихромазия) — селектор степени должен исчезнуть
    await getModeButton(page, 1).click();
    await page.waitForTimeout(200);
    const sevCount = await page.locator(".grid.grid-cols-3").count();
    if (sevCount > 0) {
      expect(await page.locator(".grid.grid-cols-3 button").count()).toBe(0);
    }
    await page.close();
  });

  test("ползунок контрастности присутствует и работает", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openPopup(ctx, extensionId);
    const slider = page.locator('input[type="range"]');
    await expect(slider).toBeVisible();

    const valueText = page.locator("span.text-right");
    await expect(valueText).toContainText("100%");

    await slider.fill("200");
    await page.waitForTimeout(100);
    await expect(valueText).toContainText("200%");

    await slider.fill("100");
    await page.close();
  });

  test("полоса градиентного предпросмотра видна", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openPopup(ctx, extensionId);
    await expect(page.locator('div[style*="linear-gradient"]').first()).toBeVisible();
    await page.close();
  });

  test("кнопка настроек в футере существует", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openPopup(ctx, extensionId);
    await expect(page.locator("button:has(svg.lucide-settings)")).toBeVisible();
    await page.close();
  });
});

// ─── Тесты страницы настроек ────────────────────────────────

test.describe.serial("Настройки", () => {
  test("отображает заголовок и 4 вкладки", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openOptions(ctx, extensionId);
    await expect(page.locator("h1")).toHaveText("Color Vision Filter");
    await expect(page.locator(".grid.grid-cols-4 > button")).toHaveCount(4);
    await page.close();
  });

  test("вкладка Фильтры содержит элементы управления CVD", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openOptions(ctx, extensionId);
    expect(await page.locator(".grid.grid-cols-2 > button").count()).toBeGreaterThanOrEqual(2);
    await expect(getModeButtons(page)).toHaveCount(9);
    await expect(page.locator('input[type="range"]')).toBeVisible();
    await page.close();
  });

  test("вкладка Домены показывает UI чёрного списка", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openOptions(ctx, extensionId);
    await page.locator(".grid.grid-cols-4 > button").nth(1).click();
    await page.waitForTimeout(300);
    await expect(page.locator("input[placeholder]")).toBeVisible();
    await page.close();
  });

  test("можно добавить и удалить домен из чёрного списка", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openOptions(ctx, extensionId);
    await page.locator(".grid.grid-cols-4 > button").nth(1).click();
    await page.waitForTimeout(300);

    const input = page.locator("input[placeholder]");
    await input.fill("testdomain.com");
    await input.press("Enter");
    await page.waitForTimeout(200);

    await expect(page.locator("text=testdomain.com").first()).toBeVisible();

    await page.locator(".lucide-x").first().click();
    await page.waitForTimeout(200);
    expect(await page.locator("text=testdomain.com").count()).toBe(0);
    await page.close();
  });

  test("вкладка Внешний вид содержит выбор темы", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openOptions(ctx, extensionId);
    await page.locator(".grid.grid-cols-4 > button").nth(2).click();
    await page.waitForTimeout(300);
    await expect(page.locator(".grid.grid-cols-3 button")).toHaveCount(3);
    await page.close();
  });

  test("переключение темы добавляет/удаляет класс dark", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openOptions(ctx, extensionId);
    await page.locator(".grid.grid-cols-4 > button").nth(2).click();
    await page.waitForTimeout(300);

    const themeButtons = page.locator(".grid.grid-cols-3 button");

    // Тёмная
    await themeButtons.nth(2).click();
    await page.waitForTimeout(200);
    await expect(page.locator("html")).toHaveClass(/dark/);

    // Светлая
    await themeButtons.nth(1).click();
    await page.waitForTimeout(200);
    await expect(page.locator("html")).not.toHaveClass(/dark/);

    // Сброс на системную
    await themeButtons.nth(0).click();
    await page.close();
  });

  test("вкладка Горячие клавиши отображает информацию о хоткеях", async ({ extensionContext: ctx, extensionId }) => {
    const page = await openOptions(ctx, extensionId);
    await page.locator(".grid.grid-cols-4 > button").nth(3).click();
    await page.waitForTimeout(300);

    const kbds = page.locator("kbd");
    expect(await kbds.count()).toBeGreaterThanOrEqual(3);

    const texts = await kbds.allTextContents();
    const joined = texts.join(" ");
    expect(joined).toContain("Alt+Shift+F");
    expect(joined).toContain("Alt+Shift+M");
    expect(joined).toContain("Alt+Shift+S");
    await page.close();
  });
});

// ─── Тесты сохранения данных ────────────────────────────────

test.describe.serial("Сохранение данных", () => {
  test("настройки сохраняются после повторного открытия попапа", async ({ extensionContext: ctx, extensionId }) => {
    const popup1 = await openPopup(ctx, extensionId);
    await getModeButton(popup1, 5).click(); // tritanopia
    await getSimCorrButtons(popup1).nth(1).click(); // correction
    await popup1.close();
    await new Promise((r) => setTimeout(r, 300));

    const popup2 = await openPopup(ctx, extensionId);
    await expect(getModeButton(popup2, 5).locator("svg")).toBeVisible();
    await expect(getSimCorrButtons(popup2).nth(1)).toHaveClass(/shadow/);
    await popup2.close();
  });

  test("попап и страница настроек используют общие настройки", async ({ extensionContext: ctx, extensionId }) => {
    const popup = await openPopup(ctx, extensionId);
    await getModeButton(popup, 4).click(); // deuteranomaly
    await popup.close();
    await new Promise((r) => setTimeout(r, 500));

    const options = await openOptions(ctx, extensionId);
    await expect(getModeButton(options, 4).locator("svg")).toBeVisible();
    await options.close();
  });
});
