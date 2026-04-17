# Color Vision Filter

## Быстрый старт

### Требования

- Node.js 18+
- npm

### Установка

```bash
git clone https://github.com/dnestrovsky/color_vision_filter.git
cd color-vision-filter
npm install
```

### Режим разработки

```bash
npm run dev
```

Открывает Chrome с загруженным расширением и горячей перезагрузкой.

### Сборка

```bash
npm run build
```

Результат сборки: `.output/chrome-mv3/`

### Ручная загрузка в Chrome

1. `npm run build`
2. Открыть `chrome://extensions`
3. Включить «Режим разработчика»
4. Нажать «Загрузить распакованное расширение» и выбрать папку `.output/chrome-mv3/`

## Тестирование

```bash
# Юнит-тесты (матрицы, далтонизация, генерация SVG-фильтра)
npm run test

# E2E-тесты (popup, options, сохранение настроек)
npm run test:e2e

# Smoke-тесты на реальном сайте (colorbrewer2.org)
npm run test:smoke
```

Для E2E и smoke-тестов необходима предварительная сборка (`npm run build`).
