#!/bin/sh
# deck 하나의 영어판을 빌드한다(deck.en.src.js -> deck.en.html): tools/build-deck-en.sh <deck 폴더>
# 셸 문구는 <html lang="en">을 보고 영어로 나온다. 중간 산출물(deck.js에 해당)은 임시 파일에 두어 deck 폴더에는 deck.en.html만 생긴다.
# 제목은 한국어판 deck.html의 <title>(33개 모두 영어)을 쓰고, 컨트롤 막대 날짜는 시리즈 공통인 2026-12다.
set -eu
D=$(cd "$1" && pwd); T=$(cd "$(dirname "$0")" && pwd)
E="${PAGE_RENDER_ENV:-$HOME/miniforge3/envs/page-render}"
TITLE=$(grep -o '<title>[^<]*' "$D/deck.html" | head -1 | sed 's/<title>//')
J=$(mktemp --suffix=.js); trap 'rm -f "$J"' EXIT
node "$T/texify.mjs" "$D/deck.en.src.js" "$J"
node --check "$J"
"$E/bin/python" "$T/engine/build.py" "$D/deck.en.html" --deck "$J" --title "$TITLE" --date 2026-12 --lang en >/dev/null
echo "built $D/deck.en.html"
