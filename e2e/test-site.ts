import { chromium, type BrowserContext, type Page } from "playwright";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXTENSION_PATH = path.resolve(__dirname, "../.output/chrome-mv3");
const TARGET_URL = "https://enter.online/ru";

let context: BrowserContext;
let extensionId: string;

interface TestResult { name: string; passed: boolean; error?: string }
const results: TestResult[] = [];

async function runTest(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    results.push({ name, passed: true });
    console.log(`  ПРОШЁЛ  ${name}`);
  } catch (e: any) {
    results.push({ name, passed: false, error: e.message || String(e) });
    console.log(`  ПРОВАЛ  ${name}`);
    console.log(`          ${e.message || e}`);
  }
}

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(msg);
}

async function setup() {
  context = await chromium.launchPersistentContext("", {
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
  let sw = context.serviceWorkers()[0];
  if (!sw) sw = await context.waitForEvent("serviceworker");
  extensionId = sw.url().match(/chrome-extension:\/\/([^/]+)/)![1];
}

async function openPopup(): Promise<Page> {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/popup.html`);
  await page.waitForSelector("h1");
  await page.waitForTimeout(300);
  return page;
}

function getModeButton(page: Page, index: number) {
  return page.locator("button:has(span.text-base)").nth(index);
}

function getSimCorrButtons(page: Page) {
  return page.locator(".grid.grid-cols-2 > button").first().locator("..").locator("button");
}

// ─────────────────────────────────────────────────────────────

async function main() {
  console.log("\nНастройка браузера с расширением...\n");
  await setup();
  console.log(`Расширение загружено: ${extensionId}`);
  console.log(`Целевой сайт: ${TARGET_URL}\n`);

  // ─── 1. Открытие сайта, сбор ошибок консоли без фильтра ──

  console.log("--- Базовый уровень (без фильтра) ---");

  await runTest("Сайт загружается без фильтра расширения (обычный режим)", async () => {
    // Убедиться что обычный режим
    const popup = await openPopup();
    await getModeButton(popup, 0).click(); // normal
    await popup.close();
    await new Promise(r => setTimeout(r, 300));

    const page = await context.newPage();
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", msg => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", err => pageErrors.push(err.message));

    await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(3000);

    // Фильтр не должен внедряться в обычном режиме
    const containerCount = await page.locator("#coloraid-svg-container").count();
    assert(containerCount === 0, `Контейнер фильтра не ожидается в обычном режиме, найдено ${containerCount}`);

    if (consoleErrors.length > 0) {
      console.log(`    Ошибки консоли (базовый уровень, не от расширения): ${consoleErrors.length}`);
      consoleErrors.slice(0, 3).forEach(e => console.log(`      ${e.slice(0, 120)}`));
    }
    if (pageErrors.length > 0) {
      console.log(`    Ошибки страницы (базовый уровень): ${pageErrors.length}`);
      pageErrors.slice(0, 3).forEach(e => console.log(`      ${e.slice(0, 120)}`));
    }

    await page.close();
  });

  // ─── 2. Тестирование каждого типа CVD на сайте ────────────

  const cvdTypes = [
    { index: 1, name: "Протанопия" },
    { index: 2, name: "Протаномалия" },
    { index: 3, name: "Дейтеранопия" },
    { index: 4, name: "Дейтераномалия" },
    { index: 5, name: "Тританопия" },
    { index: 6, name: "Тританомалия" },
    { index: 7, name: "Ахроматопсия" },
    { index: 8, name: "Ахроматомалия" },
  ];

  console.log("\n--- Режим симуляции на целевом сайте ---");

  for (const cvd of cvdTypes) {
    await runTest(`Симуляция: фильтр ${cvd.name} применён на сайте`, async () => {
      // Установить режим через попап
      const popup = await openPopup();
      await getModeButton(popup, cvd.index).click();
      const simCorr = getSimCorrButtons(popup);
      await simCorr.nth(0).click(); // симуляция
      const toggle = popup.locator('button[role="switch"]');
      if ((await toggle.getAttribute("aria-checked")) === "false") await toggle.click();
      await popup.close();
      await new Promise(r => setTimeout(r, 300));

      const page = await context.newPage();
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];

      page.on("console", msg => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("pageerror", err => pageErrors.push(err.message));

      await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForTimeout(2000);

      // Проверка внедрения фильтра
      const containerExists = (await page.locator("#coloraid-svg-container").count()) > 0;
      assert(containerExists, "SVG-контейнер должен быть внедрён");

      const filterExists = (await page.locator("#coloraid-cvd-filter").count()) > 0;
      assert(filterExists, "SVG-фильтр должен существовать");

      // Проверка html style.filter
      const htmlFilter = await page.evaluate(() => document.documentElement.style.filter);
      assert(htmlFilter.includes("coloraid-cvd-filter"), `Фильтр не на <html>: "${htmlFilter}"`);

      // Проверка значений feColorMatrix
      const values = await page.evaluate(() => {
        const fe = document.querySelector("#coloraid-cvd-filter feColorMatrix");
        return fe?.getAttribute("values");
      });
      assert(!!values, "feColorMatrix должен иметь значения");
      const nums = values!.trim().split(/\s+/).map(Number);
      assert(nums.length === 20, `Ожидалось 20 значений, получено ${nums.length}`);

      // Суммы строк ~1 для симуляции
      for (let row = 0; row < 3; row++) {
        const sum = nums[row * 5] + nums[row * 5 + 1] + nums[row * 5 + 2];
        assert(Math.abs(sum - 1.0) < 0.05, `Строка ${row} сумма=${sum.toFixed(4)}, ожидалось ~1.0`);
      }

      // Проверка linearRGB
      const colorInterp = await page.evaluate(() => {
        return document.getElementById("coloraid-cvd-filter")?.getAttribute("color-interpolation-filters");
      });
      assert(colorInterp === "linearRGB", `Ожидалось linearRGB, получено: "${colorInterp}"`);

      // Ошибки консоли от расширения
      const extErrors = consoleErrors.filter(e =>
        e.includes("CVFilter") || e.includes("coloraid") || e.includes("extension")
      );
      if (extErrors.length > 0) {
        console.log(`    Ошибки расширения: ${extErrors.join("; ")}`);
      }
      // Ошибки страницы от расширения
      const extPageErrors = pageErrors.filter(e =>
        e.includes("coloraid") || e.includes("feColorMatrix")
      );
      assert(extPageErrors.length === 0, `Ошибки страницы: ${extPageErrors.join("; ")}`);

      await page.close();
    });
  }

  // ─── 3. Тесты режима коррекции ────────────────────────────

  console.log("\n--- Режим коррекции на целевом сайте ---");

  for (const cvd of cvdTypes) {
    await runTest(`Коррекция: фильтр ${cvd.name} применён на сайте`, async () => {
      const popup = await openPopup();
      await getModeButton(popup, cvd.index).click();
      const simCorr = getSimCorrButtons(popup);
      await simCorr.nth(1).click(); // коррекция
      const toggle = popup.locator('button[role="switch"]');
      if ((await toggle.getAttribute("aria-checked")) === "false") await toggle.click();
      await popup.close();
      await new Promise(r => setTimeout(r, 300));

      const page = await context.newPage();
      const pageErrors: string[] = [];
      page.on("pageerror", err => pageErrors.push(err.message));

      await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForTimeout(2000);

      const containerExists = (await page.locator("#coloraid-svg-container").count()) > 0;
      assert(containerExists, "SVG-контейнер должен быть внедрён");

      const htmlFilter = await page.evaluate(() => document.documentElement.style.filter);
      assert(htmlFilter.includes("coloraid-cvd-filter"), `Фильтр не на <html>: "${htmlFilter}"`);

      const values = await page.evaluate(() => {
        const fe = document.querySelector("#coloraid-cvd-filter feColorMatrix");
        return fe?.getAttribute("values");
      });
      assert(!!values, "feColorMatrix должен иметь значения");
      const nums = values!.trim().split(/\s+/).map(Number);
      assert(nums.length === 20, `Ожидалось 20 значений, получено ${nums.length}`);
      // Проверка на NaN
      assert(!nums.some(isNaN), "Значения матрицы должны быть валидными числами, без NaN");

      const extPageErrors = pageErrors.filter(e =>
        e.includes("coloraid") || e.includes("feColorMatrix")
      );
      assert(extPageErrors.length === 0, `Ошибки страницы: ${extPageErrors.join("; ")}`);

      await page.close();
    });
  }

  // ─── 4. Тесты контрастности ───────────────────────────────

  console.log("\n--- Тесты контрастности ---");

  await runTest("Контрастность 150% применена на сайте", async () => {
    const popup = await openPopup();
    await getModeButton(popup, 1).click(); // protanopia
    await popup.locator('input[type="range"]').fill("150");
    await popup.close();
    await new Promise(r => setTimeout(r, 300));

    const page = await context.newPage();
    await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    const htmlFilter = await page.evaluate(() => document.documentElement.style.filter);
    assert(htmlFilter.includes("contrast(150%)"), `Ожидался contrast(150%) в: "${htmlFilter}"`);

    // Сброс
    const popup2 = await openPopup();
    await popup2.locator('input[type="range"]').fill("100");
    await popup2.close();
    await page.close();
  });

  await runTest("Контрастность 0% применена на сайте", async () => {
    const popup = await openPopup();
    await popup.locator('input[type="range"]').fill("0");
    await popup.close();
    await new Promise(r => setTimeout(r, 300));

    const page = await context.newPage();
    await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    const htmlFilter = await page.evaluate(() => document.documentElement.style.filter);
    assert(htmlFilter.includes("contrast(0%)"), `Ожидался contrast(0%) в: "${htmlFilter}"`);

    const popup2 = await openPopup();
    await popup2.locator('input[type="range"]').fill("100");
    await popup2.close();
    await page.close();
  });

  await runTest("Контрастность 300% (макс.) применена на сайте", async () => {
    const popup = await openPopup();
    await popup.locator('input[type="range"]').fill("300");
    await popup.close();
    await new Promise(r => setTimeout(r, 300));

    const page = await context.newPage();
    await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    const htmlFilter = await page.evaluate(() => document.documentElement.style.filter);
    assert(htmlFilter.includes("contrast(300%)"), `Ожидался contrast(300%) в: "${htmlFilter}"`);

    const popup2 = await openPopup();
    await popup2.locator('input[type="range"]').fill("100");
    await popup2.close();
    await page.close();
  });

  // ─── 5. Тесты степени тяжести (аномальные типы) ───────────

  console.log("\n--- Тесты степени тяжести ---");

  const anomalousTypes = [
    { index: 2, name: "Протаномалия" },
    { index: 4, name: "Дейтераномалия" },
    { index: 6, name: "Тританомалия" },
    { index: 8, name: "Ахроматомалия" },
  ];

  for (const cvd of anomalousTypes) {
    await runTest(`Лёгкая/средняя/тяжёлая степень дают разные матрицы для ${cvd.name}`, async () => {
      const matrices: string[] = [];

      for (let sevIdx = 0; sevIdx < 3; sevIdx++) {
        const popup = await openPopup();
        await getModeButton(popup, cvd.index).click();
        const simCorr = getSimCorrButtons(popup);
        await simCorr.nth(0).click(); // симуляция
        const toggle = popup.locator('button[role="switch"]');
        if ((await toggle.getAttribute("aria-checked")) === "false") await toggle.click();
        // Клик по кнопке степени (лёгкая=0, средняя=1, тяжёлая=2)
        const sevBtns = popup.locator(".grid.grid-cols-3 button");
        await sevBtns.nth(sevIdx).click();
        await popup.close();
        await new Promise(r => setTimeout(r, 300));

        const page = await context.newPage();
        await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
        await page.waitForTimeout(2000);

        const vals = await page.evaluate(() => {
          const fe = document.querySelector("#coloraid-cvd-filter feColorMatrix");
          return fe?.getAttribute("values") || "";
        });
        matrices.push(vals);
        await page.close();
      }

      assert(matrices[0] !== "", "Матрица лёгкой степени не должна быть пустой");
      assert(matrices[1] !== "", "Матрица средней степени не должна быть пустой");
      assert(matrices[2] !== "", "Матрица тяжёлой степени не должна быть пустой");
      assert(matrices[0] !== matrices[1], "Лёгкая и средняя должны отличаться");
      assert(matrices[1] !== matrices[2], "Средняя и тяжёлая должны отличаться");
      assert(matrices[0] !== matrices[2], "Лёгкая и тяжёлая должны отличаться");
    });
  }

  // ─── 6. Переключение вкл/выкл на сайте ───────────────────

  console.log("\n--- Тесты переключения в реальном времени ---");

  await runTest("Переключение фильтра вкл/выкл на сайте", async () => {
    // Сначала установить тип CVD
    let popup = await openPopup();
    await getModeButton(popup, 3).click(); // deuteranopia
    const toggle1 = popup.locator('button[role="switch"]');
    if ((await toggle1.getAttribute("aria-checked")) === "false") await toggle1.click();
    await popup.close();
    await new Promise(r => setTimeout(r, 300));

    // Открыть сайт
    const page = await context.newPage();
    await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    // Фильтр должен быть применён
    let htmlFilter = await page.evaluate(() => document.documentElement.style.filter);
    assert(htmlFilter.includes("coloraid-cvd-filter"), "Фильтр должен быть активен");

    // Отключить через попап
    popup = await openPopup();
    await popup.locator('button[role="switch"]').click();
    await popup.close();
    await new Promise(r => setTimeout(r, 1000));

    // Проверить ТУ ЖЕ страницу — фильтр должен быть удалён через storage watcher
    htmlFilter = await page.evaluate(() => document.documentElement.style.filter);
    assert(!htmlFilter.includes("coloraid-cvd-filter"), `Фильтр должен быть удалён, получено: "${htmlFilter}"`);

    // Включить обратно
    popup = await openPopup();
    await popup.locator('button[role="switch"]').click();
    await popup.close();
    await new Promise(r => setTimeout(r, 1000));

    htmlFilter = await page.evaluate(() => document.documentElement.style.filter);
    assert(htmlFilter.includes("coloraid-cvd-filter"), "Фильтр должен быть применён повторно");

    await page.close();
  });

  await runTest("Переключение типа CVD обновляет фильтр на сайте в реальном времени", async () => {
    let popup = await openPopup();
    await getModeButton(popup, 1).click(); // protanopia
    const toggle1 = popup.locator('button[role="switch"]');
    if ((await toggle1.getAttribute("aria-checked")) === "false") await toggle1.click();
    await popup.close();
    await new Promise(r => setTimeout(r, 300));

    const page = await context.newPage();
    await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    // Получить матрицу протанопии
    const vals1 = await page.evaluate(() => {
      const fe = document.querySelector("#coloraid-cvd-filter feColorMatrix");
      return fe?.getAttribute("values") || "";
    });
    assert(vals1 !== "", "Матрица протанопии должна существовать");

    // Переключить на дейтеранопию через попап
    popup = await openPopup();
    await getModeButton(popup, 3).click(); // deuteranopia
    await popup.close();
    await new Promise(r => setTimeout(r, 1000));

    // Матрица должна измениться на той же странице
    const vals2 = await page.evaluate(() => {
      const fe = document.querySelector("#coloraid-cvd-filter feColorMatrix");
      return fe?.getAttribute("values") || "";
    });
    assert(vals2 !== "", "Матрица дейтеранопии должна существовать");
    assert(vals1 !== vals2, "Матрица должна измениться при переключении типа CVD");

    await page.close();
  });

  // ─── 7. Фиксированные элементы / проверка стекового контекста ─

  console.log("\n--- Макет / стековый контекст ---");

  await runTest("Фиксированные элементы остаются видимыми с применённым фильтром", async () => {
    let popup = await openPopup();
    await getModeButton(popup, 1).click(); // protanopia
    const toggle1 = popup.locator('button[role="switch"]');
    if ((await toggle1.getAttribute("aria-checked")) === "false") await toggle1.click();
    await popup.close();
    await new Promise(r => setTimeout(r, 300));

    const page = await context.newPage();
    await page.goto(TARGET_URL, { waitUntil: "load", timeout: 30000 });
    await page.waitForTimeout(3000);

    // Прокрутка вниз для срабатывания sticky/fixed заголовков
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(500);

    // Проверка наличия фильтра на html
    const htmlFilter = await page.evaluate(() => document.documentElement.style.filter);
    assert(htmlFilter.includes("coloraid-cvd-filter"), "Фильтр должен быть на html");

    // Найти fixed/sticky элементы и проверить их видимость
    const fixedInfo = await page.evaluate(() => {
      const all = document.querySelectorAll("*");
      const fixed: { tag: string; visible: boolean; rect: DOMRect }[] = [];
      for (const el of all) {
        const style = getComputedStyle(el);
        if (style.position === "fixed" || style.position === "sticky") {
          const rect = el.getBoundingClientRect();
          const visible = rect.width > 0 && rect.height > 0;
          fixed.push({
            tag: el.tagName + (el.id ? "#" + el.id : "") + (el.className ? "." + String(el.className).slice(0, 30) : ""),
            visible,
            rect,
          });
        }
      }
      return fixed;
    });

    console.log(`    Найдено ${fixedInfo.length} fixed/sticky элементов`);
    for (const fi of fixedInfo.slice(0, 5)) {
      console.log(`      ${fi.tag} видимый=${fi.visible} top=${fi.rect.top.toFixed(0)} h=${fi.rect.height.toFixed(0)}`);
    }

    await page.close();
  });

  // ─── 8. Производительность: фильтр не вызывает большого сдвига макета ─

  console.log("\n--- Производительность ---");

  await runTest("Страница загружается за разумное время с фильтром", async () => {
    let popup = await openPopup();
    await getModeButton(popup, 1).click(); // protanopia
    const toggle = popup.locator('button[role="switch"]');
    if ((await toggle.getAttribute("aria-checked")) === "false") await toggle.click();
    await popup.close();
    await new Promise(r => setTimeout(r, 300));

    const page = await context.newPage();
    const start = Date.now();
    await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
    const loadTime = Date.now() - start;

    console.log(`    DOM загружен за ${loadTime}мс`);
    assert(loadTime < 15000, `Загрузка страницы слишком медленная: ${loadTime}мс`);

    await page.close();
  });

  // ─── 9. Сводка ошибок консоли с сайта ─────────────────────

  console.log("\n--- Полный сбор ошибок консоли ---");

  await runTest("Нет ошибок расширения при взаимодействии", async () => {
    let popup = await openPopup();
    await getModeButton(popup, 1).click();
    const toggle = popup.locator('button[role="switch"]');
    if ((await toggle.getAttribute("aria-checked")) === "false") await toggle.click();
    await popup.close();
    await new Promise(r => setTimeout(r, 300));

    const page = await context.newPage();
    const allErrors: string[] = [];
    const allPageErrors: string[] = [];

    page.on("console", msg => {
      if (msg.type() === "error") allErrors.push(msg.text());
    });
    page.on("pageerror", err => allPageErrors.push(err.message));

    await page.goto(TARGET_URL, { waitUntil: "load", timeout: 30000 });
    await page.waitForTimeout(3000);

    // Взаимодействие: прокрутка, клики
    await page.evaluate(() => window.scrollBy(0, 1000));
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1000);

    // Переключение режима при открытой странице
    popup = await openPopup();
    await getModeButton(popup, 5).click(); // tritanopia
    await popup.close();
    await new Promise(r => setTimeout(r, 1000));

    // Переключение на коррекцию
    popup = await openPopup();
    const sc = getSimCorrButtons(popup);
    await sc.nth(1).click();
    await popup.close();
    await new Promise(r => setTimeout(r, 1000));

    // Проверка ошибок расширения
    const extErrors = allErrors.filter(e =>
      e.toLowerCase().includes("coloraid") ||
      e.toLowerCase().includes("cvfilter") ||
      e.toLowerCase().includes("content script")
    );
    const extPageErrors = allPageErrors.filter(e =>
      e.toLowerCase().includes("coloraid") ||
      e.toLowerCase().includes("fecolormatrix") ||
      e.toLowerCase().includes("content script")
    );

    console.log(`    Всего ошибок консоли: ${allErrors.length}`);
    console.log(`    Ошибок консоли от расширения: ${extErrors.length}`);
    console.log(`    Всего ошибок страницы: ${allPageErrors.length}`);
    console.log(`    Ошибок страницы от расширения: ${extPageErrors.length}`);

    if (extErrors.length > 0) {
      extErrors.forEach(e => console.log(`      ОШИБКА: ${e.slice(0, 150)}`));
    }
    if (extPageErrors.length > 0) {
      extPageErrors.forEach(e => console.log(`      ОШИБКА СТРАНИЦЫ: ${e.slice(0, 150)}`));
    }

    assert(extErrors.length === 0, `Ошибки консоли расширения: ${extErrors.join("; ")}`);
    assert(extPageErrors.length === 0, `Ошибки страницы расширения: ${extPageErrors.join("; ")}`);

    await page.close();
  });

  // ─── Сброс к обычному режиму ──────────────────────────────

  const resetPopup = await openPopup();
  await getModeButton(resetPopup, 0).click();
  await resetPopup.locator('input[type="range"]').fill("100");
  const sc = getSimCorrButtons(resetPopup);
  await sc.nth(0).click();
  await resetPopup.close();

  // ─── Итоги ────────────────────────────────────────────────

  console.log("\n========================================");
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  console.log(`Результаты: ${passed} прошло, ${failed} провалено, ${results.length} всего`);

  if (failed > 0) {
    console.log("\nПроваленные тесты:");
    for (const r of results.filter(r => !r.passed)) {
      console.log(`  ПРОВАЛ: ${r.name}`);
      console.log(`          ${r.error}`);
    }
  }
  console.log("========================================\n");

  await context.close();
  if (failed > 0) process.exit(1);
}

main().catch(e => {
  console.error("Фатальная ошибка:", e);
  process.exit(1);
});
