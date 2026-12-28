#!/bin/sh
# deck 하나의 한국어판을 빌드한다(deck.src.js -> deck.js -> deck.html): tools/build-deck.sh <deck 폴더> [--render]
# --render를 주면 render/에 검사용 PNG와 checks.txt도 만든다. 제목은 기존 deck.html의 <title>을 쓰고 컨트롤 막대 날짜는 시리즈 공통인 2026-12다.
set -eu
D=$(cd "$1" && pwd); T=$(cd "$(dirname "$0")" && pwd)
E="${PAGE_RENDER_ENV:-$HOME/miniforge3/envs/page-render}"
TITLE=$(grep -o '<title>[^<]*' "$D/deck.html" | head -1 | sed 's/<title>//')
node "$T/texify.mjs" "$D/deck.src.js" "$D/deck.js"
node --check "$D/deck.js"
"$E/bin/python" "$T/engine/build.py" "$D/deck.html" --deck "$D/deck.js" --title "$TITLE" --date 2026-12 >/dev/null
echo "built $D/deck.html"
if [ "${2:-}" = "--render" ]; then
  LD_LIBRARY_PATH="$E/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" "$E/bin/python" "$T/render.py" "$D/deck.html" "$D/render" | head -1
fi
