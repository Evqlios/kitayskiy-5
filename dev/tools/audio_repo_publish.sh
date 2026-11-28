#!/usr/bin/env bash
# Выгрузка звуковых пакетов pack2_*.mp3 в ОТДЕЛЬНЫЙ репозиторий с GitHub Pages (запускать на своём компьютере, где установлен и настроен `gh`).
# Использование:  bash dev/tools/audio_repo_publish.sh [имя-репозитория]     (по умолчанию kitayskiy-audio)
# Что делает: берёт файлы из корня этого репозитория, создаёт публичный репозиторий <вы>/<имя>, пушит туда, включает Pages из ветки main.
# Размеры: самый большой файл 36 МБ (лимит GitHub на файл 100 МБ), всего ~316 МБ (рекомендованный лимит репозитория 1 ГБ).
# После выкладки Pages (1–2 минуты) проверьте:  curl -sI -H 'Range: bytes=0-99' https://<вы>.github.io/<имя>/pack2_yn.mp3
#   должно быть «206 Partial Content» и «access-control-allow-origin: *». Тогда пришлите адрес Claude — он переключит сайт (AUDIO_BASE).
set -euo pipefail
REPO="${1:-kitayskiy-audio}"
OWNER="$(gh api user -q .login)"
SRC="$(git rev-parse --show-toplevel)"
ls "$SRC"/pack2_*.mp3 >/dev/null
TMP="$(mktemp -d)"; cd "$TMP"
git init -q -b main
cp "$SRC"/pack2_*.mp3 .
printf '# Звук для тренажёра «Китайский 5 класс»\n\nФайлы pack2_*.mp3 — записи диктора. Сайт: https://%s.github.io/kitayskiy-5/\n' "$OWNER" > README.md
git add .
git -c user.name="$OWNER" -c user.email="$OWNER@users.noreply.github.com" commit -q -m "Звуковые пакеты pack2_*.mp3"
gh repo create "$OWNER/$REPO" --public --source . --push
gh api -X POST "repos/$OWNER/$REPO/pages" -f 'source[branch]=main' -f 'source[path]=/' >/dev/null
echo "Готово. Адрес пакетов: https://$OWNER.github.io/$REPO/"
echo "Папка с копией (можно удалить): $TMP"
