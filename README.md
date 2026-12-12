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

Развернутое приложение: https://flight-booking-390.onrender.com
Деплой на каждый пуш в main выполняет GitHub Actions (workflow `deploy`);
настройки сервиса зафиксированы в `render.yaml`. Free-инстанс «засыпает» при
простое — первый запрос после паузы идёт дольше (холодный старт). Брони
хранятся в памяти сервера и сбрасываются при перезапуске/редеплое.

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

Приложение и API поднимаются одной командой на http://localhost:8080 —
реальный бэкенд (`@hexlet/frontend-flight-booking-server`) раздаёт собранную
статику из `dist/` и все эндпоинты `/api/...` на одном origin:

```bash
make install
make build
make start      # http://localhost:8080
```

Для дев-разработки с горячей перезагрузкой: `npx frontend-flight-booking-server
start` (API на 8080) и `npm run dev` (Vite на 5173, прокси `/api` → 8080).
Прокси живёт только в `vite.config.ts`; в коде приложения API вызывается по
относительным путям (`/api/...`), поэтому смена бэкенда не требует правок кода.
Оффлайн-разработка UI возможна против Prism-мока: `npm run mock` (порт 4010) с
временной сменой цели прокси на `http://localhost:4010`.

Browser-тесты (Playwright) запускаются против работающего приложения,
адрес берётся из `APP_URL`:

```bash
make start                                # терминал 1
APP_URL=http://localhost:8080 make test   # терминал 2
```

<!-- Добавьте примеры запуска и запись asciinema — именно это смотрит работодатель -->

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
