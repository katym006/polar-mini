# Polar Mini

Мини-апп трекера настроения Polar. В этой копии `src/` — исходники на шаблоне Захара, `public/polar-mini/` — готовая сборка. Снимок из `katym006/bipolar_media` на коммите `974f0ac`. Исходный репозиторий не меняется.

## Запуск в WSL без сборки

Мини-апп пользуется сессией Polar и его API. Поэтому запускаем сервер из основного проекта, а экран берём из этого репозитория.

1. В терминале WSL перейди в родительскую папку `bipolar_media` и выполни `git clone https://github.com/katym006/polar-mini.git`. Затем вернись в `bipolar_media` командой `cd bipolar_media`. Папки двух проектов должны лежать рядом.
2. Скопируй сборку в отдельную папку, не перезаписывая оригинальный экран:

   ```bash
   mkdir -p public/polar-mini-copy
   cp ../polar-mini/public/polar-mini/index.{html,css,js} public/polar-mini-copy/
   ```

3. Если Rails ещё не запущен, в той же папке выполни `bin/rails server`. Если уже запущен, повторно запускать его не надо.
4. В браузере Windows войди в Polar на [localhost:3000](http://localhost:3000). В том же браузере открой [копию мини-аппа](http://localhost:3000/polar-mini-copy/index.html). Для проверки сохрани тестовую запись на свободную дату и посмотри, что она появилась в истории Polar.

Без Rails или при открытии HTML двойным кликом записи не сохранятся. Это локальное демо, не интеграция с ВКонтакте. Rails, база и учётные записи в этот репозиторий не перенесены.

## После правок в исходниках

В папке этого репозитория установи зависимости через Yarn Classic (`yarn install --frozen-lockfile`) и запусти `yarn build`. Потом вместо готовых файлов из `public/polar-mini/` скопируй `dist/index.html`, `dist/index.css` и `dist/index.js` в ту же папку `bipolar_media/public/polar-mini-copy/`. После проверки не коммить локальную папку `public/polar-mini-copy/` в основной проект.
