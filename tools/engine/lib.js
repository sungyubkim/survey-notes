/* deck 원본(deck.src.js)이 부르는 HTML 문자열 helper. 좌표는 모두 1920 × 1080 무대 기준이다.
 * 등장 효과: data-b="k"인 요소는 그 장의 k번째 단계에서 보인다(0은 장에 들어올 때). k(효과)는 rise · pop · fade · grow-x · wipe, d는 지연(초). */

/* 배치 요소. o = { x, y, w, h, cls, b, d, k, style, tag, rel }. x나 y가 있으면 절대 위치(rel이면 제외), b === null이면 등장 효과 없음 */
function el(o, inner) {
  o = o || {};
  const style = [];
  [['x', 'left'], ['y', 'top'], ['w', 'width'], ['h', 'height']].forEach(([k, css]) => { if (o[k] != null) style.push(css + ':' + o[k] + 'px'); });
  if (o.d) style.push('--d:' + o.d + 's');
  if (o.style) style.push(o.style);
  const still = o.b === null;
  const cls = [(o.x != null || o.y != null) && !o.rel ? 'abs' : '', o.cls || '', still ? '' : o.k || 'rise'].filter(Boolean).join(' ');
  return '<' + (o.tag || 'div') + ' class="' + cls + '"' + (still ? '' : ' data-b="' + (o.b || 0) + '"') + (style.length ? ' style="' + style.join(';') + '"' : '') + '>' + (inner == null ? '' : inner) + '</' + (o.tag || 'div') + '>';
}

/* 카드: 머리글(o.head가 있을 때, 높이 70)과 내용. 머리글은 카드와 함께 나타나므로 등장 효과가 없다 */
function card(o, inner) {
  const box = Object.assign({}, o, { cls: 'pn ' + (o.cls || '') });
  return el(box, (o.head ? el({ cls: 'hd ' + (o.headCls || ''), b: null }, o.head) : '') + (inner || ''));
}

/* 표지 오른쪽 장식: 동심원 호와 점 격자. 테마 CSS가 색을 정한다 */
function coverBlocks() {
  let dots = '';
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    const on = (r + c) % 4 === 0 || (r > 5 && c > 5);
    dots += '<circle cx="' + (40 + c * 60) + '" cy="' + (40 + r * 60) + '" r="' + (on ? 9 : 4) + '" class="' + (on ? 'cd-on' : 'cd') + '" style="--d:' + (0.5 + (r + c) * 0.04).toFixed(2) + 's"/>';
  }
  const arcs = [140, 220, 300, 380].map((R, i) => '<circle cx="560" cy="560" r="' + R + '" class="ca" style="--d:' + (0.4 + i * 0.12).toFixed(2) + 's"/>').join('');
  return '<div class="cover-blocks" data-b="0"><svg viewBox="0 0 600 600" width="600" height="600">' + arcs + dots + '</svg></div>';
}
