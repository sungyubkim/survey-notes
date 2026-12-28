// deck.src.js의 tex(String.raw`...`) 호출을 MathJax로 미리 렌더한 인라인 SVG 문자열로 바꿔 deck.js를 만든다.
// 사용: node texify.mjs <deck.src.js> <deck.js>
// 디스플레이 수식은 texd(String.raw`...`)로 쓴다. 색은 currentColor를 따르므로 엔진 CSS class(예: 감싼 span의 class)로 정한다.
// 강조할 항은 \class{<엔진 class>}{...}로 감싼다. 엔진(build.sh)은 고치지 않으며 외부 요청이 없다.
// `/*@include deck-common*/` 줄은 같은 폴더의 deck-common.js(행렬 크기 라벨, 논문 링크, 테마, 휴대폰 화면)로 바꿔 넣는다.
// mathjax-full은 MATHJAX_DIR(기본 ~/.cache/deck-tex)에 설치한다: npm install mathjax-full@3.2.2
import { createRequire } from 'module';
import { readFileSync, writeFileSync } from 'fs';
import { homedir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(join(process.env.MATHJAX_DIR || join(homedir(), '.cache/deck-tex'), 'package.json'));
const { mathjax } = require('mathjax-full/js/mathjax.js');
const { TeX } = require('mathjax-full/js/input/tex.js');
const { SVG } = require('mathjax-full/js/output/svg.js');
const { liteAdaptor } = require('mathjax-full/js/adaptors/liteAdaptor.js');
const { RegisterHTMLHandler } = require('mathjax-full/js/handlers/html.js');
const { AllPackages } = require('mathjax-full/js/input/tex/AllPackages.js');

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('사용: node texify.mjs <deck.src.js> <deck.js>'); process.exit(2); }

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const doc = mathjax.document('', { InputJax: new TeX({ packages: AllPackages }), OutputJax: new SVG({ fontCache: 'none' }) });

const render = (tex, display) => {
  const node = doc.convert(tex, { display });
  const svg = adaptor.innerHTML(node);
  if (/merror|data-mjx-error/.test(svg)) throw new Error('TeX 오류: ' + tex);
  return '<span class="tex' + (display ? ' tex-d' : '') + '">' + svg + '</span>';
};

const here = dirname(fileURLToPath(import.meta.url));
const common = () => readFileSync(join(here, 'deck-common.js'), 'utf-8')
  .replace('__COMIC_NEUE_WOFF2__', readFileSync(join(here, 'fonts/ComicNeue-Regular-ascii.woff2')).toString('base64'));

let n = 0;
const js = readFileSync(src, 'utf-8').replace(/^\/\*@include deck-common\*\/$/m, common).replace(/\btex(d?)\(String\.raw`([^`]*)`\)/g, (_, d, tex) => { n++; return JSON.stringify(render(tex, d === 'd')); });
writeFileSync(out, js);
console.log(`texify: 수식 ${n}개 -> ${out}`);
