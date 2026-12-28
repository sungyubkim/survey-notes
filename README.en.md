# Survey Notes

[한국어](README.md)

Study notes that organize lines of LLM research into topic slide decks. Each deck shows how major works inherited the limits of earlier work and passed them on to the next. There are two series.

- `series/transformer/`: Transformer architecture and systems (KV cache, attention, MoE, serving, parallelism, low precision, and more), 16 topics
- `series/data/`: post-training data by domain (math, code, agents, preference, safety, mixture recipes, and more), 17 topics

## Layout

```
series/<series>/
  research/NN-*.md          research notes per topic (paper list and evidence)
  decks/PRINCIPLES.md       deck authoring principles for the series
  decks/NN-*/deck.src.js    deck source (layout and text)
  decks/NN-*/narrative.md   per-paper narrative diagnosis (problem · insight · evidence · limits) with source locations
  decks/NN-*/brief.md       handoff document for writing the deck
  decks/NN-*/deck.html      built deck (opens directly in a browser)
  decks/NN-*/deck.en.src.js English source (same slide structure as deck.src.js)
  decks/NN-*/deck.en.html   built English deck
tools/texify.mjs            pre-renders the TeX in deck.src.js to MathJax SVG and writes deck.js
tools/deck-common.js        shared parts included by every deck (matrix size labels, paper links, phone screens)
tools/engine/               deck HTML engine: shell, theme and helpers on top of reveal.js (MIT), with a Pretendard subset (OFL)
tools/build-deck.sh         rebuilds one deck (with --render, also review PNGs and checks)
tools/build-deck-en.sh      builds the English edition of one deck (deck.en.src.js -> deck.en.html)
tools/check-pair.py         checks that the Korean and English decks share slide structure and the English deck has no Korean or layout faults render.py misses
tools/render.py             captures every slide of a deck HTML as PNG and checks for overflow (checks.txt)
tools/shot.py               captures chosen slides of a deck as PNGs for review
tools/fonts/                label font (Comic Neue ASCII subset) and its OFL license
site/                       static site for choosing decks of both series by series → topic → viewer
```

`render/` (review PNGs) and `deck.js` are build outputs and are not tracked by git.

When you edit a Korean deck, edit its English `deck.en.src.js` in the same change and run the slide structure check. When you edit README.md, edit README.en.md too. Translation and layout rules for the English edition, with the glossary, are in the "영어판" (English edition) section of `series/transformer/decks/PRINCIPLES.md`.

This repository is meant to be public, so decks, research notes, briefs, narratives and commit messages must not contain internal company material (internal system names, IPs, account details, internal documents, measurements of in-house or team models, and similar). Cite public sources only. The full rule is in the "공개 범위" (public scope) section of the same file.

## Rebuilding a deck

The engine lives in `tools/engine/`. You need node and a Python environment with fontTools, brotli and playwright (`E` below). After editing text, rebuild just that deck from the repo root.

```sh
E=~/miniforge3/envs/page-render
tools/build-deck.sh series/transformer/decks/07-ffn-moe            # deck.html only
tools/build-deck.sh series/transformer/decks/07-ffn-moe --render   # plus PNGs and checks.txt in render/
LD_LIBRARY_PATH=$E/lib $E/bin/python tools/shot.py series/transformer/decks/07-ffn-moe 3 --theme light   # capture slide 3 into /tmp/deck-shots/
```

Build the English edition with the English build script and run the slide structure check. The control bar and contents text switches to English from `<html lang="en">`.

```sh
tools/build-deck-en.sh series/transformer/decks/07-ffn-moe
LD_LIBRARY_PATH=$E/lib $E/bin/python tools/check-pair.py series/transformer/decks/07-ffn-moe
LD_LIBRARY_PATH=$E/lib $E/bin/python tools/render.py series/transformer/decks/07-ffn-moe/deck.en.html /tmp/render-en
```

## Shared parts (tools/deck-common.js)

Every `deck.src.js` has a `/*@include deck-common*/` line, which texify replaces with `tools/deck-common.js`. Usage is in that file's header comment.

- **Matrix size labels**: wrap a matrix or vector in TeX as `\class{dl_d_4d}{W_1}` and, with the formula unchanged, a handwritten label (`d 4d`) appears below it with a thin line. The same size uses the same color, set per deck in `const DIMC = {...}` above the include line.
- **Paper links**: `arXiv:NNNN.NNNNN` in on-screen text becomes an arXiv link automatically. For non-arXiv sources, add a link with `ref('text', 'URL')`. Clicking a link does not advance to the next slide.
- **Theme**: the deck's ◐ button (`T` key) is visible on phone screens too. The chosen theme is stored in `localStorage` as `explainer-theme`; without a stored value it follows the OS setting. The site uses the same value and can also be switched with the ◐ button at the top right of the list screens. Changing it on either side changes both the site and the deck.
- **Language**: the site's language button (top right of the list screens, and in the toolbar of the deck viewer) switches the site text, series descriptions, deck titles and subtitles, and the deck itself between Korean and English. While viewing a deck, it opens the same slide and step in the other language. The chosen language is stored in `localStorage` as `survey-notes-lang`; without a stored value the site starts in Korean if the browser language is Korean and in English otherwise. A deck without an English edition opens in Korean even on the English screens.
- **Phone screens**: active only on screens whose primary input is touch and whose short side is 600px or less. In portrait, the slide fits the screen width at the top, with the control bar below it and the commentary scrolling in one column under that. In landscape, the slide fits the screen height on the left, the commentary sits in a column to its right, and the control bar runs along the bottom. Collapsing the commentary centers the slide at its largest size. In both orientations, swipe left or right on the slide, or tap its left or right half, to move; the slideshow button is hidden. Under the same condition, the site fits the deck viewer toolbar on one line in portrait and hides it in landscape so the deck fills the screen. Desktop and iPad screens do not change.

## Building and checking the site

```sh
python3 site/build.py          # creates site/dist/
python3 site/serve.py 8767     # local server that serves with gzip
```

`build.py` copies each deck's `deck.html` to `site/dist/decks/` and builds the list from the subtitle on the cover of `deck.src.js`. If an English `deck.en.html` exists, it is copied too and the English subtitle is read from the cover of `deck.en.src.js`. After rebuilding a deck, just run `build.py` again.

## Deployment

The site is published on GitHub Pages: https://sungyubkim.github.io/survey-notes/

Pushing to `main` makes `.github/workflows/pages.yml` build `site/dist/` with `python3 site/build.py` and deploy it.
