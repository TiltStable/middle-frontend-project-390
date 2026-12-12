# Фронтенд для бронирования авиабилетов

[![hexlet-check](https://github.com/TiltStable/middle-frontend-project-390/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/TiltStable/middle-frontend-project-390/actions)

[![ci](https://github.com/TiltStable/middle-frontend-project-390/actions/workflows/ci.yml/badge.svg)](https://github.com/TiltStable/middle-frontend-project-390/actions/workflows/ci.yml)

Разработайте фронтенд сервиса бронирования авиабилетов на любом фреймворке
(React, Vue, Svelte, Angular, Solid и др.). Бэкенд предоставляет Хекслет: контракт API
спроектирован через TypeSpec и сгенерирован в OpenAPI. На старте вы собираете интерфейс против
mock-сервера из спецификации (Prism), а реальный бэкенд (npm-пакет) подключаете позже. Задача — реализовать интерфейс
и интегрировать его с предоставленным API: поиск рейсов, оформление и просмотр бронирования.

Учебный проект Хекслета: https://ru.hexlet.io/programs/middle-frontend
Как это должно работать: https://files.hexlet.app/a/5bi6gu

## Стек

- React 19 + TypeScript
- Vite (дев-сервер и сборка в статику)
- Mantine 8 (UI-компоненты)
- Prism (mock-сервер, поднимается из OpenAPI-спецификации)
- oxlint + oxfmt

## Установка

Требования: Node >= 22.

```bash
git clone https://github.com/TiltStable/middle-frontend-project-390.git
cd middle-frontend-project-390
make install    # = npm ci
```

Сборка приложения в статику: `make build` (результат в `dist/`).

## Использование

Локальная разработка ведётся против mock-сервера, поднятого из спецификации API:

```bash
npm run mock    # Prism на http://localhost:4010 (терминал 1)
npm run dev     # Vite dev server на http://localhost:5173 (терминал 2)
```

В коде приложения API вызывается по относительным путям (`/api/...`).
Адрес бэкенда знает только дев-сервер (прокси в `vite.config.ts`), поэтому
переключение с мока на реальный сервер не потребует правок кода.

Browser-тесты (Playwright) запускаются против работающего приложения,
адрес берётся из `APP_URL`:

```bash
APP_URL=http://localhost:5173 make test    # нужны запущенные npm run mock + npm run dev
```

<!-- Добавьте примеры запуска и запись asciinema — именно это смотрит работодатель -->

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
