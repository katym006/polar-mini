# Polar Mini

Мини-апп медиасервиса Polar на [шаблоне Захара](https://github.com/ZakharDay/static-site-boilerplate). Этот репозиторий содержит только фронтенд. [bipolar_media](https://github.com/katym006/bipolar_media) содержит Rails, базу и API.

## Запуск в WSL

Нужны рабочий Rails-проект, Node.js 22+ и Yarn Classic.

1. В первом терминале открой `bipolar_media`, обнови его командой `git pull --ff-only` и запусти `bin/rails server` на порту 3000.
2. Во втором терминале открой `polar-mini` (или сначала склонируй `git clone https://github.com/katym006/polar-mini.git`). Выполни:

   ```bash
   yarn install --frozen-lockfile
   yarn start
   ```

   Если команда `yarn` не установлена, замени её в обеих командах на `npx --yes yarn@1.22.22`.

3. В браузере Windows открой [localhost:8080](http://localhost:8080). Статьи доступны без входа: сначала показаны три, кнопка «Ещё» добавляет следующие три. Чтобы вести дневник, нажми «Войти» под заголовком и введи почту и пароль существующей учётной записи Polar.

## Как это работает

- `src/articles.js`: `fetch` запрашивает `GET /api/v1/articles` и строит карточки только из опубликованных материалов.
- `src/index.js`: получает CSRF-токен из `GET /api/v1/mini_session` и отправляет новую запись через `POST /api/v1/mood_entries`. Требуется обычная учётная запись Polar.
- `webpack.dev.js`: мини-апп работает отдельным сервером на порту 8080. Webpack передаёт запросы Rails на порту 3000; браузер остаётся на одном адресе и не нуждается в открытом CORS для дневника.

`yarn build` собирает файлы в `dist/`. Для запуска этого демо не нужно копировать сборку в Rails. Публикация во ВКонтакте не настроена.
