"""deck.js 하나를 오프라인 단일 HTML로 빌드한다.

사용: python build.py <out.html> --deck <deck.js> --title "<제목>" --date <컨트롤 막대 날짜> [--lang ko|en]
필요: fontTools와 brotli(page-render 환경에 있음).

넣는 것: reveal.js(vendor/, MIT), 셸(shell.html · shell.css · shell.js · lib.js), deck.js, 글꼴.
글꼴은 Pretendard 가변 글꼴(fonts/, SIL OFL 1.1)에서 그 deck이 쓰는 글자만 남긴 subset이다. OFL의 Reserved Font Name 조건 때문에
잘라 낸 글꼴은 원래 이름(Pretendard)을 쓰지 않고 이름표를 SNSans로 바꾼다. 라이선스 원문은 fonts/OFL-Pretendard.txt.
"""
import argparse
import base64
import io
import json
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
FAMILY = 'SNSans'
ALWAYS = ''.join(chr(c) for c in range(0x20, 0x7f)) + '←→↑↓·…–—‘’“”«»‹›◐×≈≤≥±−²³¹⁰₀₁₂₃·①②③④⑤⑥⑦⑧⑨⑩'


def font_css(text):
    font = TTFont(HERE / 'fonts' / 'PretendardVariable.woff2')
    opt = subset.Options()
    opt.flavor = 'woff2'
    opt.layout_features = ['*']
    opt.notdef_outline = True
    opt.name_IDs = ['*']
    sub = subset.Subsetter(opt)
    sub.populate(text=text + ALWAYS)
    sub.subset(font)
    # 바뀐 판이므로 Reserved Font Name을 쓰지 않도록 이름표를 바꾼다
    for rec in font['name'].names:
        if rec.nameID in (1, 3, 4, 6, 16, 17, 21, 22, 25):
            s = rec.toUnicode()
            rec.string = s.replace('Pretendard Variable', FAMILY).replace('PretendardVariable', FAMILY).replace('Pretendard', FAMILY)
    buf = io.BytesIO()
    font.flavor = 'woff2'
    font.save(buf)
    b64 = base64.b64encode(buf.getvalue()).decode()
    return ("@font-face{font-family:'" + FAMILY + "';font-weight:100 900;font-style:normal;font-display:block;"
            "src:url(data:font/woff2;base64," + b64 + ") format('woff2')}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out')
    ap.add_argument('--deck', required=True)
    ap.add_argument('--title', required=True)
    ap.add_argument('--date', required=True)
    ap.add_argument('--lang', default='ko', choices=['ko', 'en'])
    a = ap.parse_args()

    deck = Path(a.deck).read_text(encoding='utf-8')
    read = lambda name: (HERE / name).read_text(encoding='utf-8')
    shell_js, lib_js = read('shell.js'), read('lib.js')
    html = read('shell.html')
    parts = {
        'LANG': a.lang, 'TITLE': a.title,
        'TITLE_JSON': json.dumps(a.title, ensure_ascii=False), 'DATE_JSON': json.dumps(a.date, ensure_ascii=False),
        'FONT_CSS': font_css(deck + shell_js + lib_js + a.title + a.date),
        'REVEAL_CSS': read('vendor/reveal.css'), 'SHELL_CSS': read('shell.css'),
        'REVEAL_JS': read('vendor/reveal.js'), 'LIB_JS': lib_js, 'DECK_JS': deck, 'SHELL_JS': shell_js,
    }
    # 자리표시를 한 번에 바꾼다. 앞에서 넣은 내용 안의 {{...}}를 다시 바꾸지 않게 조각을 나눠 잇는다
    out, rest = [], html
    while '{{' in rest:
        i = rest.index('{{'); j = rest.index('}}', i)
        out.append(rest[:i]); out.append(parts[rest[i + 2:j]]); rest = rest[j + 2:]
    out.append(rest)
    Path(a.out).write_text(''.join(out), encoding='utf-8')
    print(f'written {a.out} {Path(a.out).stat().st_size // 1024} KB')


if __name__ == '__main__':
    main()
