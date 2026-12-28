# Survey Notes

[English](README.en.md)

LLM 연구 흐름을 주제별 슬라이드(deck)로 정리한 학습 노트입니다. 주요 연구가 어떤 한계를 이어받아 다음 연구로 넘어갔는지를 주제마다 deck 하나로 보여 줍니다. 시리즈는 두 개입니다.

- `series/transformer/`: Transformer 구조와 시스템(KV cache, attention, MoE, serving, 병렬화, 저정밀도 등) 16개 topic
- `series/data/`: 도메인별 post-training 데이터(수학, 코드, agent, 선호, 안전, 혼합 recipe 등) 17개 topic

## 구성

```
series/<시리즈>/
  research/NN-*.md          topic별 조사 노트(논문 목록과 근거)
  decks/PRINCIPLES.md       시리즈 deck 작성 원칙
  decks/NN-*/deck.src.js    deck 원본(레이아웃과 글)
  decks/NN-*/narrative.md   논문별 서사 진단(문제 · 통찰 · 근거 · 한계)과 원문 위치
  decks/NN-*/brief.md       deck 작성 인수인계 문서
  decks/NN-*/deck.html      빌드된 deck(브라우저에서 바로 열림)
  decks/NN-*/deck.en.src.js 영어판 원본(deck.src.js와 장 구성이 같음)
  decks/NN-*/deck.en.html   빌드된 영어판 deck
tools/texify.mjs            deck.src.js의 TeX 수식을 MathJax SVG로 미리 렌더해 deck.js를 만듭니다
tools/deck-common.js        모든 deck이 include하는 공통 부품(행렬 크기 라벨, 논문 링크, 휴대폰 화면)
tools/engine/               deck HTML 엔진: reveal.js(MIT) 위에 셸 · 테마 · helper를 얹고 Pretendard subset(OFL)을 넣습니다
tools/build-deck.sh         deck 하나를 다시 빌드합니다(--render면 검수용 PNG와 검사 결과도)
tools/build-deck-en.sh      deck 하나의 영어판을 빌드합니다(deck.en.src.js -> deck.en.html)
tools/check-pair.py         한국어판과 영어판의 장 구성이 같은지, 영어판에 한글과 render.py가 못 잡는 레이아웃 문제가 없는지 검사합니다
tools/render.py             deck HTML의 모든 장을 PNG로 찍고 넘침을 검사합니다(checks.txt)
tools/shot.py               검수용으로 deck의 특정 장을 PNG로 찍습니다
tools/fonts/                라벨 글꼴(Comic Neue ASCII subset)과 OFL 라이선스
site/                       두 시리즈의 deck을 시리즈 → topic → 보기 순서로 고르는 정적 사이트
```

`render/`(검수용 PNG)와 `deck.js`는 빌드 산출물이라 git에서 뺐습니다.

한국어 deck을 고치면 같은 변경에서 영어판 `deck.en.src.js`도 고치고 장 구성 검사를 돌립니다. README.md를 고치면 README.en.md도 함께 고칩니다. 영어판 번역·레이아웃 규칙과 용어집은 `series/transformer/decks/PRINCIPLES.md`의 "영어판" 절에 있습니다.

이 저장소는 공개를 전제로 하므로 deck, 조사 노트, brief, narrative, 커밋 메시지에 회사 내부 자료(내부 시스템명, IP, 계정 정보, 사내 문서, 팀·사내 모델의 측정값 등)를 넣지 않습니다. 근거는 공개 자료만 씁니다. 자세한 기준은 같은 파일의 "공개 범위" 절에 있습니다.

## deck 다시 빌드

엔진은 `tools/engine/`에 있습니다. 필요한 것은 node와, fontTools · brotli · playwright가 든 Python 환경(아래 `E`)입니다. 글을 고친 뒤에는 repo 루트에서 deck 하나만 다시 빌드하면 됩니다.

```sh
E=~/miniforge3/envs/page-render
tools/build-deck.sh series/transformer/decks/07-ffn-moe            # deck.html만
tools/build-deck.sh series/transformer/decks/07-ffn-moe --render   # render/에 PNG와 checks.txt까지
LD_LIBRARY_PATH=$E/lib $E/bin/python tools/shot.py series/transformer/decks/07-ffn-moe 3 --theme light   # 3장을 /tmp/deck-shots/에 찍기
```

영어판은 영어판 빌드 스크립트로 빌드하고 장 구성 검사를 돌립니다. 컨트롤 막대와 목차 문구는 `<html lang="en">`을 보고 영어로 나옵니다.

```sh
tools/build-deck-en.sh series/transformer/decks/07-ffn-moe
LD_LIBRARY_PATH=$E/lib $E/bin/python tools/check-pair.py series/transformer/decks/07-ffn-moe
LD_LIBRARY_PATH=$E/lib $E/bin/python tools/render.py series/transformer/decks/07-ffn-moe/deck.en.html /tmp/render-en
```

## 공통 부품(tools/deck-common.js)

모든 `deck.src.js`에는 `/*@include deck-common*/` 줄이 있고, texify가 이 줄을 `tools/deck-common.js`로 바꿔 넣습니다. 쓰는 법은 그 파일 머리 주석에 있습니다.

- **행렬 크기 라벨**: TeX에서 행렬이나 벡터를 `\class{dl_d_4d}{W_1}`처럼 감싸면, 수식은 그대로 두고 그 아래에 손글씨 라벨(`d 4d`)이 가는 선과 함께 붙습니다. 같은 크기는 같은 색을 쓰며, deck마다 include 줄 위의 `const DIMC = {...}`에서 정합니다.
- **논문 링크**: 화면 글의 `arXiv:NNNN.NNNNN`은 자동으로 arXiv 링크가 됩니다. arXiv가 아닌 출처는 `ref('글', 'URL')`로 링크를 답니다. 링크를 눌러도 다음 장으로 넘어가지 않습니다.
- **테마**: deck의 ◐ 버튼(`T` 키)이 휴대폰 화면에서도 보입니다. 고른 테마는 `localStorage`의 `explainer-theme`에 저장되며, 저장값이 없으면 OS 설정을 따릅니다. 사이트도 같은 값을 쓰고, 목록 화면 오른쪽 위의 ◐ 버튼으로도 고를 수 있습니다. 어느 쪽에서 바꾸든 사이트와 deck이 함께 바뀝니다.
- **언어**: 사이트의 언어 버튼(목록 화면 오른쪽 위, deck 보기 화면 상단 바)이 사이트 문구, 시리즈 설명, deck 제목·부제, deck 본문을 한국어와 영어 사이에서 바꿉니다. deck을 보던 중이면 다른 언어판의 같은 장과 단계가 열립니다. 고른 언어는 `localStorage`의 `survey-notes-lang`에 저장되며, 저장값이 없으면 브라우저 언어가 한국어일 때 한국어, 아니면 영어로 시작합니다. 영어판이 없는 deck은 영어 화면에서도 한국어 deck을 엽니다.
- **휴대폰 화면**: 터치가 주 입력이고 짧은 변이 600px 이하인 화면에서만 켜집니다. 세로로 들면 슬라이드가 화면 폭에 맞춰 위에 붙고, 그 아래 컨트롤 막대와 한 칸짜리 해설이 이어지며 해설은 스크롤됩니다. 가로로 돌리면 슬라이드가 화면 높이에 맞춰 왼쪽에 놓이고, 해설은 오른쪽 칸에, 컨트롤 막대는 아래에 놓입니다. 해설을 접으면 슬라이드가 가운데에서 가장 커집니다. 두 방향 모두 슬라이드를 좌우로 스와이프하거나 슬라이드의 왼쪽·오른쪽 절반을 탭해 넘기며, 슬라이드쇼 버튼은 숨깁니다. 사이트도 같은 조건에서 세로 보기 화면의 상단 바를 한 줄에 맞추고, 가로에서는 상단 바를 숨겨 deck이 화면을 채우게 합니다. 데스크톱과 iPad 화면은 바뀌지 않습니다.

## 사이트 빌드와 확인

```sh
python3 site/build.py          # site/dist/ 생성
python3 site/serve.py 8767     # gzip으로 서빙하는 확인용 서버
```

`build.py`는 각 deck의 `deck.html`을 `site/dist/decks/`로 복사하고, `deck.src.js` 표지에서 부제를 읽어 목록을 만듭니다. 영어판 `deck.en.html`이 있으면 함께 복사하고 `deck.en.src.js` 표지에서 영어 부제를 읽습니다. deck을 다시 빌드한 뒤에는 `build.py`만 다시 실행하면 됩니다.

## 배포

사이트는 GitHub Pages로 공개되어 있습니다: https://sungyubkim.github.io/survey-notes/

`main`에 push하면 `.github/workflows/pages.yml`이 `python3 site/build.py`로 `site/dist/`를 만들어 배포합니다.
