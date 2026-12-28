"""HTML deck의 렌더 묶음을 만든다. tools/build-deck.sh --render가 부른다.

사용: LD_LIBRARY_PATH=$E/lib $E/bin/python tools/render.py <deck.html> <out_dir>   (E = page-render 환경)
  light-NN.png  처음 여는 상태(라이트, 해설 패널 켬), 단계가 있으면 light-NN_B.png
  dark-NN.png   슬라이드쇼 상태(다크, 목차·막대·해설 없음), 마지막 단계
  overview.png  전체 장표
  checks.txt    기계 검사 결과. 첫 줄이 PASS 또는 FAIL

넘침 검사는 후보를 찾는 용도다. 겹침은 검사하지 않으므로 이미지를 직접 봐야 한다.
"""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

OVERFLOW_JS = """() => {
  const slide = document.querySelector('#stage .slide.active'), bad = [];
  const stage = document.querySelector('#stage').getBoundingClientRect(), k = stage.width / 1920;
  const name = e => (e.getAttribute('class') || e.tagName) + ' "' + e.textContent.trim().slice(0, 30) + '"';
  const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const t = walker.currentNode, e = t.parentElement;
    if (!t.textContent.trim() || seen.has(e) || e.closest('.ghost')) continue;
    seen.add(e);
    const range = document.createRange(); range.selectNodeContents(e);
    const r = range.getBoundingClientRect();
    if (!r.width) continue;
    const box = e.closest('.cl,.seg,.gex,.hd') || e.closest('.pn,.tbl');
    const out = (b) => r.left < b.left - 2 * k || r.right > b.right + 2 * k || r.top < b.top - 2 * k || r.bottom > b.bottom + 2 * k;
    if (out(stage)) bad.push('무대 밖: ' + name(e));
    else if (box && out(box.getBoundingClientRect())) bad.push('상자 밖: ' + name(e));
  }
  const h = slide.querySelector('.h1');
  if (h && h.getBoundingClientRect().height / k > 160) bad.push('제목이 두 줄을 넘음');
  const p = document.querySelector('#pbody');
  if (p.scrollHeight > p.clientHeight + 1 && getComputedStyle(document.querySelector('#panel')).display !== 'none') bad.push('해설 패널이 넘침');
  return bad;
}"""

page_path, out = Path(sys.argv[1]).resolve(), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
for old in [*out.glob("light-*.png"), *out.glob("dark-*.png")]:
    old.unlink()
fails, external = [], set()


def note(request):
    if request.url.split("#")[0] != page_path.as_uri() and not request.url.startswith(("data:", "blob:", "about:")):
        external.add(request.url)


with sync_playwright() as p:
    browser = p.chromium.launch()
    pg = browser.new_page(viewport={"width": 1920, "height": 1080})
    pg.on("request", note)
    pg.on("pageerror", lambda e: fails.append(f"JS 예외: {e}"))
    pg.goto(page_path.as_uri(), wait_until="networkidle")
    if not pg.evaluate("typeof window.__deck === 'object'"):
        sys.exit("FAIL: deck이 초기화되지 않았습니다.\n" + "\n".join(fails))
    if not pg.evaluate("document.fonts.check('16px SNSans')"):
        fails.append("SNSans 글꼴이 로드되지 않음")
    pg.mouse.move(960, 800)  # 무대 가운데에 둔다. 전체 장표 사진에서 썸네일의 hover 테두리가 찍히지 않게 한다
    pg.wait_for_timeout(2500)  # 처음 열 때 도는 표지 등장 효과가 끝나기를 기다린다
    count = pg.evaluate("window.__deck.NS")
    steps = [pg.evaluate(f"window.__deck.maxB({i})") for i in range(count)]

    def show(i, b):
        pg.evaluate(f"window.__deck.go({i}, {b}, false)")
        pg.wait_for_timeout(700)

    def inspect(label):
        fails.extend(f"{label}: {m}" for m in pg.evaluate(OVERFLOW_JS))

    for i in range(count):
        for b in range(steps[i] + 1):
            show(i, b)
            label = f"light-{i + 1:02d}" + (f"_{b}" if steps[i] else "")
            pg.screenshot(path=str(out / f"{label}.png"))
            inspect(label)

    # → 만 눌러 끝까지 가는지 확인한다
    show(0, 0)
    for _ in range(sum(steps) + count - 1):
        pg.keyboard.press("ArrowRight")
    state = pg.evaluate("window.__deck.state()")
    if state != {"s": count - 1, "b": steps[-1]}:
        fails.append(f"→ 로 끝까지 가지 못함: {state}")

    show(0, 0)
    pg.keyboard.press("g")
    pg.wait_for_timeout(800)
    pg.screenshot(path=str(out / "overview.png"))
    pg.keyboard.press("g")

    pg.evaluate("document.documentElement.dataset.theme = 'dark'; document.body.classList.add('show'); dispatchEvent(new Event('resize'))")
    for i in range(count):
        show(i, steps[i])
        pg.screenshot(path=str(out / f"dark-{i + 1:02d}.png"))
        inspect(f"dark-{i + 1:02d}")
    browser.close()

fails.extend(f"외부 요청: {u}" for u in sorted(external))
multi = [f"{i + 1}장({n + 1}번)" for i, n in enumerate(steps) if n]
report = ["FAIL" if fails else "PASS", f"slides: {count}", "여러 번 눌러야 하는 장: " + (", ".join(multi) or "없음"), *fails]
(out / "checks.txt").write_text("\n".join(report) + "\n")
print("\n".join(report))
sys.exit(bool(fails))
