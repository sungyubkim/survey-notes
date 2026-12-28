"""deck의 특정 장을 PNG로 찍는다(검수용): python shot.py <deck 폴더> <장 번호...> [--out DIR] [--theme dark|light]
엔진 page-render 환경의 python으로 실행한다: LD_LIBRARY_PATH=$E/lib $E/bin/python tools/shot.py ...
장마다 <out>/<deck 이름>-sNN.png를 만들고, 행렬 라벨 수와 링크 수, 페이지 오류를 출력한다."""
import argparse, os
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("deck"); ap.add_argument("slides", nargs="+", type=int)
ap.add_argument("--out", default="/tmp/deck-shots"); ap.add_argument("--theme", default="dark")
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
url = "file://" + os.path.abspath(os.path.join(a.deck, "deck.html"))
name = os.path.basename(os.path.abspath(a.deck))
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1920, "height": 1180}, color_scheme=a.theme)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(url)
    pg.wait_for_timeout(2500)  # 라벨과 링크는 load 뒤에 붙는다
    if a.theme == "light":  # 엔진 테마는 OS 설정이 아니라 data-theme 속성을 따른다(없으면 dark)
        pg.evaluate("document.documentElement.dataset.theme = 'light'")
    else:
        pg.evaluate("delete document.documentElement.dataset.theme")
    for s in a.slides:
        pg.evaluate(f"__deck.go({s - 1}, __deck.maxB({s - 1}))")  # 단계적으로 나타나는 요소까지 모두 보이는 마지막 단계로 간다
        pg.wait_for_timeout(1500)
        out = os.path.join(a.out, f"{name}-s{s:02d}.png")
        pg.locator(".slide.active").screenshot(path=out)
        n = pg.evaluate("[document.querySelectorAll('.slide.active .dimlab').length, document.querySelectorAll('.slide.active a.ref').length]")
        print(out, "labels", n[0], "links", n[1])
    print("page errors:", errs or "none")
    b.close()
