"""두 계보 시리즈의 deck.html을 모아 시리즈 → topic → 보기 순서로 고르는 정적 사이트(Survey Notes)를 dist/에 만듭니다.
deck 폴더에 영어판 deck.en.html이 있으면 함께 복사하고 manifest의 deck 항목 en에 영어 제목·부제·경로를 넣습니다(없으면 null).

사용: python3 build.py   (deck을 다시 빌드한 뒤 이 스크립트를 다시 실행합니다)
"""
import html, json, re, shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
SERIES_DIR = HERE.parent / "series"
DIST = HERE / "dist"
SERIES = [
    {"id": "transformer", "name": "Transformer", "dir": "transformer",
     "desc": "attention과 위치 인코딩, MoE에서 serving · 병렬화 · 저정밀도까지 구조와 시스템이 어떻게 이어져 왔는지 정리했습니다.",
     "desc_en": "How architecture and systems evolved, from attention, positional encoding and MoE to serving, parallelism and low precision."},
    {"id": "data", "name": "Post-training Data", "dir": "data",
     "desc": "수학 · 코드 · agent에서 선호 · 안전 · 혼합 recipe까지 도메인마다 post-training 데이터가 어떻게 이어져 왔는지 정리했습니다.",
     "desc_en": "How post-training data evolved in each domain, from math, code and agents to preference, safety and mixture recipes."},
]


def subtitle(src):
    """표지 장의 부제(제목 아래 한 줄)를 꺼냅니다."""
    cover = src[src.find("part: 'cover'"):][:1500]
    m = re.search(r"y: 700.*?\}, '([^']+)'\)", cover, re.S)
    return html.unescape(m.group(1).replace("<br>", " ")) if m else ""


def main():
    shutil.rmtree(DIST, ignore_errors=True)
    manifest = []
    for s in SERIES:
        decks = []
        for d in sorted((SERIES_DIR / s["dir"] / "decks").iterdir()):
            page = d / "deck.html"
            if not page.exists():
                continue
            title = re.search(r"<title>([^<]*)", page.read_text()).group(1)
            num = d.name.split("-", 1)[0]
            out = DIST / "decks" / s["id"] / f"{d.name}.html"
            out.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(page, out)
            en = None
            if (d / "deck.en.html").exists():
                shutil.copyfile(d / "deck.en.html", out.with_suffix(".en.html"))
                en = {"title": re.search(r"<title>([^<]*)", (d / "deck.en.html").read_text()).group(1),
                      "sub": subtitle((d / "deck.en.src.js").read_text()), "href": f"decks/{s['id']}/{d.name}.en.html"}
            decks.append({"id": d.name, "num": num, "title": title, "sub": subtitle((d / "deck.src.js").read_text()),
                          "href": f"decks/{s['id']}/{d.name}.html", "en": en})
        manifest.append({k: s[k] for k in ("id", "name", "desc", "desc_en")} | {"decks": decks})
    index = (HERE / "index.template.html").read_text().replace("/*MANIFEST*/null", json.dumps(manifest, ensure_ascii=False))
    (DIST / "index.html").write_text(index)
    print(f"{DIST}: " + ", ".join(f"{s['name']} {len(s['decks'])} topics" for s in manifest))


if __name__ == "__main__":
    main()
