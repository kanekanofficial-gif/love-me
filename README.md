# LOVE.ME

В подключённом личном чате Telegram Business бот заменяет команду владельца кнопкой Mini App. `.люблю` → «Для тебя ❤️» (видео из love.py), `.цветок` → «Для тебя 🌹» (розовая роза из flower.py без надписей). Нажатие на розу повторяет раскрытие.

## Запуск

1. Создай бота в @BotFather и включи Business Mode (Secretary Mode).
2. Разверни проект на Render как Docker Web Service. Dockerfile создаёт оба видео при сборке.
3. Укажи BOT_TOKEN. MINI_APP_URL задаёт ссылку на Mini App (по умолчанию https://t.me/I_LOVE_YOU_ANIMBOT?startapp=love). Для розы автоматически подставляется startapp=flower.
4. В Telegram открой Настройки → Telegram Business → Чат-боты и подключи бота к нужным личным чатам с правом ответа.
5. Отправь `.люблю` или `.цветок` в подключённом чате. Для просмотра розы в браузере открой `/?tgWebAppStartParam=flower`.

Бот получает события через getUpdates. Если у бота ранее был настроен webhook, его нужно отключить перед запуском. Telegram ограничивает редактирование чатами с недавними входящими сообщениями. На бесплатном Render сервис может засыпать, поэтому для постоянной работы нужен постоянно работающий сервис.

## Роза без подписи

Для локального просмотра в Windows (CMD, Python 3.11+ и OpenGL 3.3):

```cmd
python -m pip install numpy moderngl glfw
python flower.py --preview
```

Пробел повторяет раскрытие, Esc закрывает окно. В основе — Renderer из CyberStalker-Python/rose/bloom.py, режим play=True без слоя с именем.

В Docker команда `python flower.py` использует Mesa EGL и FFmpeg для создания зацикливаемого ролика длительностью 12 секунд (1080×1920, 60 кадров/с, без звука). При запуске без Docker положи готовый файл в `public/flower.mp4` перед стартом Node.js.
