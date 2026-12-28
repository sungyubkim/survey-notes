"""한국어판 deck.html과 영어판 deck.en.html의 장 구성이 같은지, 영어판에 한글이 남지 않았는지 검사한다: python check-pair.py <deck 폴더>
엔진 page-render 환경의 python으로 실행한다: LD_LIBRARY_PATH=$E/lib $E/bin/python tools/check-pair.py ...
장 수, 장마다의 part id와 마지막 단계 번호(maxB)를 비교한다. 사이트 전환 버튼이 같은 장과 단계를 열려면 이 셋이 같아야 한다.
영어판에서는 deck 데이터(파트 이름, 해설 포함), 장마다의 화면 글, 문서 제목, 셸 화면(막대·목차·해설 머리 줄)에 한글이 있거나, lang이 en이 아니거나, 페이지 오류가 나면 실패한다.
render.py가 잡지 못하는 영어판 문제도 본다: 1920px 화면에서 목차 파트 이름이 잘리는지, 장마다 해설 수와 해설 패널 내용이
한국어판과 같은지, 장마다 카드와 배치 블록(.pn, div.abs) 수가 같은지(비용 카드 같은 부품이 빠지면 줄어든다), 제목의 **굵게** 구간이 줄바꿈을 품어 별표가 그대로 보이는지, data 시리즈 카드 머리글이 표준 접두(④ Controlled comparison:)를 쓰는지.
통과하면 장 수를 찍고 0으로, 어긋나면 이유를 찍고 1로 끝난다."""
import os
import re
import sys

from playwright.sync_api import sync_playwright

HANGUL = re.compile("[\uac00-\ud7a3]")
STRUCT = ("({NS: __deck.NS, parts: DECK.slides.map((s) => s.part), maxB: DECK.slides.map((_, i) => __deck.maxB(i)),"
          " cues: DECK.slides.map((s) => (s.cues || []).length), titles: DECK.slides.map((s) => s.title || '')})")
TABS = "[...document.querySelectorAll('#tabs .tp')].filter((t) => t.scrollWidth > t.clientWidth).map((t) => t.textContent)"
BLOCKS = "[...document.querySelectorAll('#stage .slide')].map((s) => s.querySelectorAll('.pn, div.abs').length)"
PANEL = "(n) => { const r = []; for (let i = 0; i < n; i++) { __deck.go(i, 0); r.push(document.querySelector('#pbody').querySelectorAll('*').length); } return r; }"


def load(pg, path):
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto("file://" + path)
    try:
        pg.wait_for_function("window.__deck && window.DECK", timeout=15000)
    except Exception:
        print(f"check-pair FAIL {path}: deck이 뜨지 않음. 페이지 오류: {errs or '없음'}")
        sys.exit(1)
    return errs


def main():
    d = os.path.abspath(sys.argv[1])
    bad = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        ko_pg, en_pg = (b.new_page(viewport={"width": 1920, "height": 1080}) for _ in range(2))
        load(ko_pg, os.path.join(d, "deck.html"))
        errs = load(en_pg, os.path.join(d, "deck.en.html"))
        ko, en = ko_pg.evaluate(STRUCT), en_pg.evaluate(STRUCT)
        if ko["NS"] != en["NS"]:
            bad.append(f"장 수: 한국어 {ko['NS']}, 영어 {en['NS']}")
        for i in range(min(ko["NS"], en["NS"])):
            if ko["parts"][i] != en["parts"][i]:
                bad.append(f"{i + 1}장 part: 한국어 {ko['parts'][i]}, 영어 {en['parts'][i]}")
            if ko["maxB"][i] != en["maxB"][i]:
                bad.append(f"{i + 1}장 단계 수: 한국어 {ko['maxB'][i]}, 영어 {en['maxB'][i]}")
            if ko["cues"][i] != en["cues"][i]:
                bad.append(f"{i + 1}장 해설 수: 한국어 {ko['cues'][i]}, 영어 {en['cues'][i]}")
        if ko["NS"] == en["NS"]:
            # 해설 패널은 장의 short 등으로 내용을 찾는 deck이 있어 번역이 어긋나면 조용히 빈다. 해설 줄바꿈 차이로 요소 수가 조금 달라질 수 있어 3개까지 허용한다
            for i, (a, c) in enumerate(zip(ko_pg.evaluate(PANEL, ko["NS"]), en_pg.evaluate(PANEL, en["NS"]))):
                if (a == 0) != (c == 0) or abs(a - c) > 3:
                    bad.append(f"{i + 1}장 해설 패널 요소 수: 한국어 {a}, 영어 {c}")
            for i, (a, c) in enumerate(zip(ko_pg.evaluate(BLOCKS), en_pg.evaluate(BLOCKS))):
                if a != c:
                    bad.append(f"{i + 1}장 카드·블록 수: 한국어 {a}, 영어 {c}")
        cut = en_pg.evaluate(TABS)
        if cut:
            bad.append(f"목차 파트 이름이 잘림: {', '.join(cut)}(PARTS 이름을 줄일 것)")
        for i, t in enumerate(en["titles"]):
            if any("\n" in seg for seg in re.findall(r"\*\*(.*?)\*\*", t, re.S)):
                bad.append(f"{i + 1}장 제목의 굵게 구간이 줄을 넘음")
        if "/series/data/" in d and "④ Controlled:" in en_pg.evaluate("JSON.stringify(window.DECK)"):
            bad.append("data 카드 머리글에 짧은 접두 '④ Controlled:'가 있음('④ Controlled comparison:'으로 쓸 것)")
        lang = en_pg.evaluate("document.documentElement.lang")
        if lang != "en":
            bad.append(f"영어판 lang: {lang}")
        for name, text in [("deck 데이터", en_pg.evaluate("JSON.stringify(window.DECK)")),
                           ("문서 제목", en_pg.evaluate("document.title")),
                           ("셸 화면", en_pg.evaluate("['#bar', '#toc', '#panel .ph'].map((q) => document.querySelector(q).outerHTML).join('')"))]:
            if HANGUL.search(text):
                bad.append(f"{name}에 한글: {sorted(set(HANGUL.findall(text)))[:20]}")
        texts = en_pg.evaluate("[...document.querySelectorAll('#stage .slide')].map((s) => s.textContent)")
        for i, t in enumerate(texts):
            m = HANGUL.findall(t)
            if m:
                bad.append(f"{i + 1}장 화면 글에 한글: {''.join(sorted(set(m)))[:40]}")
        bad += [f"영어판 페이지 오류: {e}" for e in errs]
        b.close()
    if bad:
        print("check-pair FAIL " + d + "\n  " + "\n  ".join(bad))
        sys.exit(1)
    print(f"check-pair PASS {d}: {ko['NS']}장")


if __name__ == "__main__":
    main()
