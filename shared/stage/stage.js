// The stage: a 2.5D scene whose objects keep their names from step to step, so a step change is shown as
// movement (objects leave, move and drop in, lines draw in, then values flow) instead of a redraw.
// A lesson supplies three things: which objects it uses (picked from Stage.objects in stage-objects.js, never drawn
// in the lesson: docs/stage-objects.md), what each step's scene contains, and what flows along its lines. Everything else (projection, blocks, pills, lines and arrowheads, the camera, the
// transition, the flow, the replay button) is here, so every lesson moves the same way and one fix reaches all.
// How to use it: docs/stage-lesson-guide.md. Start from the template docs/templates/stage-lesson.html.
// Timings and behaviour follow the survey of the reference course in docs/redesign/reference-engine.md.
const Stage = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#21302b';
  const make = (tag, attrs = {}, parent) => {
    const element = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) if (value !== undefined && value !== null) element.setAttribute(key, value);
    parent?.append(element);
    return element;
  };

  // ---- Floor and screen --------------------------------------------------------------------------------------
  // Floor coordinates: x runs down-right, y up-right, z up, in a 2:1 isometric projection. One floor unit along
  // an axis is about 15.7 screen units. The floor grid's lines fall on whole floor units.
  const P = (x, y, z = 0) => [14 * (x + y), 7 * (x - y) - z];
  const toFloor = ([X, Y]) => [(X / 14 + Y / 7) / 2, (X / 14 - Y / 7) / 2];
  const plus = ([x, y], dx, dy) => [x + dx, y + dy];
  const fmt = ([x, y]) => x.toFixed(1) + ',' + y.toFixed(1);
  const toward = (from, to, r) => {
    const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy) || 1, t = Math.min(r, length / 2) / length;
    return [from[0] + dx * t, from[1] + dy * t];
  };
  // A closed path through `points` with each corner rounded by its own radius.
  function rounded(points, radii) {
    let d = '';
    points.forEach((corner, i) => {
      const r = Array.isArray(radii) ? radii[i] : radii;
      const before = toward(corner, points[(i - 1 + points.length) % points.length], r);
      const after = toward(corner, points[(i + 1) % points.length], r);
      d += (i ? 'L' : 'M') + fmt(before) + ' Q' + fmt(corner) + ' ' + fmt(after) + ' ';
    });
    return d + 'Z';
  }
  // Words are measured in the page's language, so pills fit English as well as Korean.
  const say = text => window.courseI18n?.translate(String(text)) ?? String(text);
  // The page font (lesson-frame.css): pills are measured in the font they are drawn in.
  const FAMILY = "'Pretendard Variable', system-ui, sans-serif";
  const ruler = document.createElement('canvas').getContext('2d');
  // A stage made with create({bothLanguages: true}) sizes every plate, label and note for the longer of its Korean
  // and English words, so both languages share one layout and only the words inside change (guide 5.6-38).
  let bothLanguages = false;
  const forms = text => {
    const parts = [].concat(text).map(String);
    const shown = parts.map(say).join(' ');
    const english = window.courseI18n?.english;
    return bothLanguages && english ? [parts.join(' '), parts.map(english).join(' '), shown] : [shown];
  };
  // text may be a list: its parts are translated one by one and joined with spaces, as a note shows them.
  const textWidth = (text, size, weight = 700) => {
    ruler.font = `${weight} ${size}px ${FAMILY}`;
    return Math.max(...forms(text).map(words => ruler.measureText(words).width));
  };

  // ---- Drawing parts ----------------------------------------------------------------------------------------
  // Face colours of a block: [top light, top dark], [side light, side dark]. A lesson may add its own
  // (Stage.palette.name = [[…], […]]) before the first figure is drawn.
  const palette = {
    computer: [['#e3eefb', '#cfe1f6'], ['#bed4ef', '#a6c2e6']],
    base: [['#fbf8f2', '#f1ebe1'], ['#e9e1d4', '#dbcfbd']],
    key: [['#ffffff', '#f3efe8'], ['#e6dfd4', '#d6ccbd']],
    keyOn: [['#e2f3d6', '#cbe8b6'], ['#b9dda2', '#a3d08a']],
    paper: [['#ffffff', '#f7f4ee'], ['#ebe5db', '#ddd5c8']],
    frame: [['#f4ead9', '#eadbc2'], ['#d9c6a6', '#c8b08b']],
    stand: [['#6d7b76', '#5c6964'], ['#4f5b57', '#414c48']],
    screen: [['#55625e', '#46524e'], ['#33403c', '#29342f']],
    yellow: [['#fff3d6', '#fee7b8'], ['#fcdb9c', '#f6cd82']],
    green: [['#e2f2d7', '#d1e9c2'], ['#c3e1b2', '#b3d79f']],
    purple: [['#f2eaf9', '#e6dbf4'], ['#d9cbef', '#cbbae6']],
    orange: [['#fee6cc', '#fcd4ad'], ['#f9c697', '#f3b47f']],
    // A thing harmed (guide 5.3 red: wrong, lost, harmed), e.g. a computer malware got into (10.5 malware).
    red: [['#fbe3de', '#f7d1c9'], ['#efb9ad', '#e6a497']],
  };
  // A screen's glass (monitor, tablet): near black, no tint, as a switched-on monitor looks. A green glass read as a
  // blackboard in the blind gate of 2026-12-02.
  const GLASS = ['#2c3135', '#15181b'];
  function defs(root) {
    if (root.querySelector('#cg-defs')) return;
    const holder = make('defs', {id: 'cg-defs'});
    root.prepend(holder);
    for (const [name, [top, side]] of Object.entries(palette)) {
      for (const [face, [a, b], x2, y2] of [['top', top, .35, 1], ['side', side, 0, 1]]) {
        const gradient = make('linearGradient', {id: `cg-${name}-${face}`, x1: 0, y1: 0, x2, y2}, holder);
        make('stop', {offset: 0, 'stop-color': a}, gradient);
        make('stop', {offset: 1, 'stop-color': b}, gradient);
      }
    }
    const glass = make('linearGradient', {id: 'cg-glass', x1: 0, y1: 0, x2: 1, y2: 1}, holder);
    make('stop', {offset: 0, 'stop-color': GLASS[0]}, glass);
    make('stop', {offset: 1, 'stop-color': GLASS[1]}, glass);
    const shadow = make('filter', {id: 'cg-shadow', x: '-30%', y: '-30%', width: '160%', height: '160%'}, holder);
    make('feGaussianBlur', {stdDeviation: 5.5}, shadow);
    // The floor grid is strongest in the middle of the panel and fades out towards its edges.
    const fade = make('radialGradient', {id: 'cg-fade', cx: .5, cy: .55, r: .55}, holder);
    make('stop', {offset: 0, 'stop-color': '#fff'}, fade);
    make('stop', {offset: .55, 'stop-color': '#fff', 'stop-opacity': .85}, fade);
    make('stop', {offset: 1, 'stop-color': '#fff', 'stop-opacity': 0}, fade);
    const mask = make('mask', {id: 'cg-fade-mask', maskContentUnits: 'objectBoundingBox'}, holder);
    make('rect', {width: 1, height: 1, fill: 'url(#cg-fade)'}, mask);
    // Offset by half a tile so the grid lines fall on whole floor units, where the routes and objects stand.
    const grid = make('pattern', {id: 'cg-grid', patternUnits: 'userSpaceOnUse', width: 28, height: 14, y: 7}, holder);
    make('path', {d: 'M0 7 L14 0 L28 7 L14 14 Z', fill: 'none', stroke: '#6f9483', 'stroke-opacity': .28, 'stroke-width': .8}, grid);
  }

  // A block standing on the floor (or on another block at height z): rounded silhouette, gradient top and sides,
  // a light bevel on the front edges, an ink outline, and a soft ground shadow when it stands on the floor.
  // w runs along x, d along y (floor units); h and z are heights in screen units. Returns its top centre.
  function block(parent, cx, cy, {w = 4, d = 4, h = 40, z = 0, color = 'computer', topFill, r = 7, shadow = z === 0} = {}) {
    // One group per solid: its faces, bevel and outline are the object's own shape, not lines of the diagram
    // (scripts/check-layout.py leaves `.cg-solid` strokes out of its line checks).
    const g = make('g', {class: 'cg-solid'}, parent);
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2;
    const T = P(x0, y1, z + h), R = P(x1, y1, z + h), B = P(x1, y0, z + h), L = P(x0, y0, z + h);
    const R0 = P(x1, y1, z), B0 = P(x1, y0, z), L0 = P(x0, y0, z);
    const soft = Math.max(1, Math.min(r * .6, h / 2 - .5));
    const outline = rounded([T, R, R0, B0, L0, L], [r, soft, soft, r, soft, soft]);
    if (shadow) make('path', {d: outline, transform: `translate(0 ${Math.min(9, 3 + h * .15).toFixed(1)})`, fill: '#3d5248', opacity: .22, filter: 'url(#cg-shadow)'}, g);
    make('path', {d: outline, fill: `url(#cg-${color}-side)`, class: 'cg-outline'}, g);
    make('path', {d: rounded([B, R, R0, B0], [2, soft, soft, r]), fill: '#10201a', opacity: .08}, g);
    make('path', {d: rounded([T, R, B, L], [r, soft, 3, soft]), fill: topFill ?? `url(#cg-${color}-top)`}, g);
    make('path', {d: `M${fmt(L)} L${fmt(B)} L${fmt(R)}`, transform: 'translate(0 1.4)', fill: 'none', stroke: '#fff', 'stroke-opacity': .7, 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, g);
    make('path', {d: outline, fill: 'none', stroke: INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round'}, g);
    return {top: P(cx, cy, z + h), group: g};
  }
  // The screen outline of a box at a floor place: what a line must stay clear of.
  const boxOutline = (cx, cy, w, d, h, z = 0) => {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2;
    return [P(x0, y1, z + h), P(x1, y1, z + h), P(x1, y1, z), P(x1, y0, z), P(x0, y0, z), P(x0, y0, z + h)];
  };
  // The frame for content on a panel's front face (the face along x): one unit across is 14 screen units.
  const faceMatrix = (x, y, z) => { const [ox, oy] = P(x, y, z); return `matrix(1 .5 0 1 ${ox.toFixed(1)} ${oy.toFixed(1)})`; };
  // The frame for content lying on a block's top face (or on the floor) at height z: one unit across runs along the
  // floor's x axis, one unit down along -y, so a chip or a key's digit lies flat on the grid like the face it is on.
  const topMatrix = (x, y, z = 0) => { const [ox, oy] = P(x, y, z); return `matrix(1 .5 -1 .5 ${ox.toFixed(1)} ${oy.toFixed(1)})`; };
  // An outline icon on a block's top face: `paths` are drawn in a 26-unit box centred on (x, y).
  function icon(parent, x, y, draw, scale = .8) {
    const g = make('g', {class: 'cg-solid', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale})`, fill: 'none', stroke: INK, 'stroke-width': 1.8, 'stroke-linecap': 'round'}, parent);
    draw(g);
    return g;
  }

  // A pill: a rounded label with an ink outline and a hard offset shadow. `align` says which part of the pill sits
  // on x: its centre, or its left or right edge. A pill beside an object is edge-aligned with a fixed gap, so it
  // keeps its distance in every language (English names are longer than Korean ones). A pill is a label held up to
  // the viewer, so it stays level with the screen (as on the reference site): only writing on a surface — a board's
  // face, a key's top — follows the grid (faceMatrix, topMatrix).
  const tones = {paper: ['#fffdf8', INK], amber: ['#fbe5bd', '#6d4a0c'], green: ['#dcefd2', '#24521c'], teal: ['#d5efeb', '#0f5a52'], gray: ['#e9ece7', '#55625d'], red: ['#f8d5cf', '#8f2a22'], violet: ['#e7ddf5', '#47306f']};
  // subWeight: the second line's weight; a long name broken over two lines keeps the name's weight on both.
  function pill(parent, x, y, text, {tone = 'paper', size = 13.5, sub, weight = 750, subWeight = 600, align = 'center', width: given} = {}) {
    const [bg, fg] = tones[tone];
    // The second line is at least name-plate size (13.5), so it stays 11.5px on the screen wherever the plates do.
    const small = Math.max(size - 1, 13.5);
    // given: a width worked out by the caller (a name broken over two lines in each language, sized for the wider).
    const width = given ?? Math.max(textWidth(text, size, weight), sub ? textWidth(sub, small, subWeight) : 0) + 22;
    const height = sub ? 38 : 23;
    if (align === 'left') x += width / 2;
    if (align === 'right') x -= width / 2;
    const g = make('g', {class: 'cg-pill'}, parent);
    make('rect', {x: x - width / 2, y: y - height / 2 + 2, width, height, rx: 11, fill: INK}, g);
    make('rect', {x: x - width / 2, y: y - height / 2, width, height, rx: 11, fill: bg, stroke: INK, 'stroke-width': 1.2, class: 'cg-pill-box'}, g);
    make('text', {x, y: y + (sub ? -3 : size * .36), 'text-anchor': 'middle', 'font-size': size, 'font-weight': weight, fill: fg}, g).textContent = text;
    if (sub) make('text', {x, y: y + 12, 'text-anchor': 'middle', 'font-size': small, 'font-weight': subWeight, fill: fg}, g).textContent = sub;
    return g;
  }

  // ---- Lines ------------------------------------------------------------------------------------------------
  // The path through floor points with rounded bends. A point is [x, y] on the floor or [x, y, z] at height z (a
  // height line between objects that stand at different heights, guide 3.1 층 쌓기): the bends round the same way.
  function smooth(points, radius = 10) {
    const screen = points.map(point => P(...point));
    let d = 'M' + fmt(screen[0]);
    for (let i = 1; i < screen.length - 1; i++) {
      const before = toward(screen[i], screen[i - 1], radius), after = toward(screen[i], screen[i + 1], radius);
      d += ' L' + fmt(before) + ' Q' + fmt(screen[i]) + ' ' + fmt(after);
    }
    return d + ' L' + fmt(screen.at(-1));
  }
  // A floor route with a filled arrowhead at its end. The arrowhead lies on the floor like every object: drawn
  // in floor units and projected, so its base runs along the other floor axis, at the angle of the grid lines.
  // relation (v2.55): a link that always stands, with a direction, and carries nothing (a relation a → b, a dependency,
  // a reference to, an implication): the grey of a reference line, which says 'nothing moves here', with the head of an
  // arrow, which says which way it points. A moving value keeps the ink line (math request 2026-12-14, relations).
  function route(parent, points, {waiting, reference, cut, relation, both, loop} = {}) {
    if (reference) {
      make('path', {d: smooth(points), fill: 'none', stroke: '#75847e', 'stroke-width': 2, 'stroke-linecap': 'round'}, parent);
      return;
    }
    if (cut) {
      // A path that was there and is broken now (a network cut, a failed link): red dashes, an ✕ halfway, no head.
      make('path', {d: smooth(points), fill: 'none', stroke: CUT, 'stroke-width': 2, 'stroke-dasharray': '6 5', 'stroke-linecap': 'round'}, parent);
      const [mx, my] = along(points, .5);
      make('path', {d: `M${(mx - 6).toFixed(1)} ${(my - 6).toFixed(1)} L${(mx + 6).toFixed(1)} ${(my + 6).toFixed(1)} M${(mx + 6).toFixed(1)} ${(my - 6).toFixed(1)} L${(mx - 6).toFixed(1)} ${(my + 6).toFixed(1)}`,
        fill: 'none', stroke: CUT, 'stroke-width': 3, 'stroke-linecap': 'round', class: 'cg-cut-mark'}, parent);
      return;
    }
    if (points.some(point => point[2])) {
      if (both) throw new Error('Stage line: both (a head at each end) is drawn on the floor only, not on a height line.');
      return raisedRoute(parent, points, {waiting, relation, upLoop: relation && (loop === 'up' || loop?.side === 'up')});
    }
    const [ex, ey] = points.at(-1), [lx, ly] = points.at(-2);
    const length = Math.hypot(ex - lx, ey - ly) || 1;
    const dir = [(ex - lx) / length, (ey - ly) / length], side = [-dir[1], dir[0]];
    const LONG = .75, HALF = .36;  // floor units: about 12 long, 11 wide on screen
    const back = [ex - dir[0] * LONG, ey - dir[1] * LONG];
    const corner = sign => P(back[0] + side[0] * HALF * sign, back[1] + side[1] * HALF * sign);
    // The line stops inside the arrowhead, so only the filled triangle reaches the tip.
    const stop = P(ex - dir[0] * LONG * .6, ey - dir[1] * LONG * .6);
    let d = smooth(points);
    d = d.slice(0, d.lastIndexOf(' L')) + ' L' + fmt(stop);
    // both (v2.55, math request of 4.7 relations): a relation that holds both ways (symmetric: a with b and b with a) is
    // one line with a head at each end, not two lines side by side (they could not both keep the floor axes).
    let start = null;
    if (both) {
      const [sx, sy] = points[0], [nx, ny] = points[1], run = Math.hypot(sx - nx, sy - ny) || 1;
      const u = [(sx - nx) / run, (sy - ny) / run], v = [-u[1], u[0]], b0 = [sx - u[0] * LONG, sy - u[1] * LONG];
      start = [P(sx, sy), ...[1, -1].map(sign => P(b0[0] + v[0] * HALF * sign, b0[1] + v[1] * HALF * sign))];
      d = 'M' + fmt(P(sx - u[0] * LONG * .6, sy - u[1] * LONG * .6)) + d.slice(d.indexOf(' '));
    }
    const color = waiting ? '#a5b3ad' : relation ? '#75847e' : INK;
    make('path', {d, fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-dasharray': waiting ? '5 5' : null, 'stroke-linecap': 'round'}, parent);
    make('path', {d: `M${fmt(P(ex, ey))} L${fmt(corner(1))} L${fmt(corner(-1))} Z`, fill: color, 'stroke-linejoin': 'round'}, parent);
    if (start) make('path', {d: `M${fmt(start[0])} L${fmt(start[1])} L${fmt(start[2])} Z`, fill: color, 'stroke-linejoin': 'round', class: 'cg-start-head'}, parent);
  }
  // A height line (some point off the floor) with its filled arrowhead. Ending on a level stretch, the head lies flat
  // at that height, as on the floor. Ending on an upright stretch (only z changes), it stands in the wall the line runs
  // in: its base runs along the line's last level stretch (the x axis when the line has none), so it leans with that
  // wall like a board's writing. Same size as the floor head: 12 long, 11 wide.
  const RISE = 12;  // screen units: the upright head's length
  function raisedRoute(parent, points, {waiting, relation, upLoop} = {}) {
    const LONG = .75, HALF = .36;
    const [ex, ey, ez = 0] = points.at(-1), [lx, ly, lz = 0] = points.at(-2);
    const level = Math.hypot(ex - lx, ey - ly);
    let corners, stop;
    if (level > 1e-6) {
      const dir = [(ex - lx) / level, (ey - ly) / level], side = [-dir[1], dir[0]];
      const back = [ex - dir[0] * LONG, ey - dir[1] * LONG];
      corners = [1, -1].map(sign => P(back[0] + side[0] * HALF * sign, back[1] + side[1] * HALF * sign, ez));
      stop = P(ex - dir[0] * LONG * .6, ey - dir[1] * LONG * .6, ez);
    } else {
      const up = Math.sign(ez - lz) || 1;
      let across = [1, 0];
      for (let i = points.length - 1; i > 0; i--) {
        const dx = points[i][0] - points[i - 1][0], dy = points[i][1] - points[i - 1][1], run = Math.hypot(dx, dy);
        if (run > 1e-6) { across = [dx / run, dy / run]; break; }
      }
      corners = [1, -1].map(sign => P(ex + across[0] * HALF * sign, ey + across[1] * HALF * sign, ez - up * RISE));
      // The 20-unit loop leg needs 12 straight units before the shaft ends.
      // Overlap the opaque head by 9 and round only 5 at the crown.
      stop = P(ex, ey, ez - up * RISE * (upLoop ? .25 : .6));
    }
    let d = smooth(points, upLoop ? 5 : 10);
    d = d.slice(0, d.lastIndexOf(' L')) + ' L' + fmt(stop);
    const color = waiting ? '#a5b3ad' : relation ? '#75847e' : INK;
    make('path', {d, fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-dasharray': waiting ? '5 5' : null, 'stroke-linecap': 'round'}, parent);
    make('path', {d: `M${fmt(P(ex, ey, ez))} L${fmt(corners[0])} L${fmt(corners[1])} Z`, fill: color, 'stroke-linejoin': 'round'}, parent);
  }
  const CUT = '#c2412d';
  // How far a cut line's words keep from the line's middle: more than the ✕ reaches (6 each way and its stroke).
  const CUT_CLEAR = 12;
  // The screen point a fraction of the way along a floor route (straight stretches between its points).
  function along(points, fraction, from = 0) {
    const screen = points.map(point => P(...point));
    const lengths = screen.slice(1).map((q, i) => Math.hypot(q[0] - screen[i][0], q[1] - screen[i][1]));
    const total = lengths.reduce((a, b) => a + b, 0);
    let left = from || total * fraction;
    for (let i = 0; i < lengths.length; i++) {
      if (left <= lengths[i] || i === lengths.length - 1) {
        const t = Math.min(1, left / (lengths[i] || 1));
        return [screen[i][0] + (screen[i + 1][0] - screen[i][0]) * t, screen[i][1] + (screen[i + 1][1] - screen[i][1]) * t,
          screen[i + 1][0] - screen[i][0], screen[i + 1][1] - screen[i][1]];
      }
      left -= lengths[i];
    }
    return [...screen[0], 1, 0];
  }
  // What a line carries, said on the line (guide 5.4: 'GET /items', '120 ms'), and the order of the flows when a step
  // has two or more (guide 5.4: the engine numbers them, so a stopped figure still reads in order).
  // labelTone: the label pill's tone (paper by default; teal when the label is a term's name, guide 5.3).
  function linkMarks(parent, points, spec, order) {
    const g = make('g', {class: 'cg-link-marks'}, parent);
    const [mx, my, dx, dy] = along(points, .5);
    const length = Math.hypot(dx, dy) || 1;
    // Same size as a name plate, so the words stay above 11.5px when the figure is scaled down (guide 5.2).
    const width = spec.label ? textWidth(spec.label, 13.5, 750) + 22 : 0;
    // A cut line keeps its ✕ halfway, so its words stand beside the line, above it, instead of on it. The pill is
    // level and the line slants, so it stands off by as much as its own box reaches toward the line (half its width
    // times the slant's share, half its height and shadow times the rest) and then CUT_CLEAR more: clear of the line
    // and of the ✕, whatever the line's direction and the words' length.
    let [nx, ny] = [0, 0];
    if (spec.cut && spec.label) {
      const flip = dx < 0 ? -1 : 1, ux = dy / length * flip, uy = -dx / length * flip;
      const off = width / 2 * Math.abs(ux) + (23 / 2 + 2) * Math.abs(uy) + CUT_CLEAR;
      [nx, ny] = [ux * off, uy * off];
    }
    // A loop over its object with above: true keeps its words over its crown, so both of its corners show and it reads
    // as one way out and back, not as two short lines (programming-languages/scanner-automata, blind review).
    if (spec.loop?.above && spec.label) ny = -(23 / 2 + 8);
    let left = mx + nx;
    if (spec.label) {
      pill(g, mx + nx, my + ny, spec.label, {tone: spec.labelTone ?? 'paper'});
      left = mx + nx - width / 2;
    }
    // The number sits on the line halfway, just before its words when it has some.
    if (order) orderMark(g, spec.label ? left - 15 : mx, my + ny, order);
    return g;
  }
  // An order number (1, 2, 3): the one mark for 'which comes first' in every figure, on a line or in a plot.
  function orderMark(parent, cx, cy, n) {
    const badge = make('g', {class: 'cg-order'}, parent);
    make('circle', {cx, cy: cy + 1.5, r: 10.5, fill: INK}, badge);
    make('circle', {cx, cy, r: 10.5, fill: '#fffdf8', stroke: INK, 'stroke-width': 1.2, class: 'cg-pill-box'}, badge);
    make('text', {x: cx, y: cy + 4.7, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: INK}, badge).textContent = n;
    return badge;
  }
  // The order number of each moving line, when the order does not show by itself (guide 5.4). A step whose moving
  // lines form chains (every later hop starts where an earlier hop arrived: keyboard → computer → screen) reads in
  // order from its arrows, so it gets no numbers. Otherwise, with two or more phases, each line gets 1, 2, 3 by phase.
  // from: the first number (a scene's orderFrom, 1 by default), so a flow that goes on from the step before counts on
  // from it (3, 4 after 1, 2; computing-basics request 131, protocols).
  function phaseOrder(links, from = 1) {
    const moving = Object.values(links).filter(spec => spec.carry);
    const phases = [...new Set(moving.map(spec => spec.phase ?? 0))].sort((a, b) => a - b);
    if (phases.length < 2) return new Map();
    const chained = moving.every(spec => (spec.phase ?? 0) === phases[0]
      || moving.some(before => (before.phase ?? 0) < (spec.phase ?? 0) && before.to === spec.from));
    return chained ? new Map() : new Map(phases.map((phase, i) => [phase, i + from]));
  }
  const inside = ([px, py], outline) => {
    let hit = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const [xi, yi] = outline[i], [xj, yj] = outline[j];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  // Every line starts and stops this far from an object's outline, at both ends, in every step.
  const GAP = 10;
  // Where a line leaves an object: walk on the screen from the object's floor place toward `to` until clear of
  // every outline, then the gap. The same walk from the far end gives where the line arrives.
  function leave(from, to, outlines) {
    const a = P(...from), b = P(...to);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const dir = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    // Past the last point of the way that is inside the outlines, not the first one outside: a picture's body comes in
    // pieces (a cable's plug and its cord), and a line that stopped in the gap between two would run on over the next.
    let t = 0;
    for (let s = 0; s < length; s += 1) if (outlines.some(outline => inside([a[0] + dir[0] * s, a[1] + dir[1] * s], outline))) t = s + 1;
    t += GAP;
    return toFloor([a[0] + dir[0] * t, a[1] + dir[1] * t]);
  }
  // The same walk for a height line: from an object's point [x, y, z] toward the next point [x, y, z], on the screen,
  // until clear of the outlines and then the gap. The answer is the point that far along the line in space.
  function leaveAt(from, to, outlines) {
    const a = P(...from), b = P(...to);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const at = t => [a[0] + (b[0] - a[0]) * t / length, a[1] + (b[1] - a[1]) * t / length];
    let t = 0;
    for (let s = 0; s < length; s += 1) if (outlines.some(outline => inside(at(s), outline))) t = s + 1;
    t += GAP;
    return from.map((value, i) => value + (to[i] - value) * t / length);
  }
  // A height line at an object whose type gives its solid (a layer plate, solid(e) → {w, d, h}): the line leaves the
  // box in space where it crosses the face, then the gap along the line on the screen. So it starts at the middle of
  // the side it leaves. The walk on the screen ends under the plate's lower edge instead (the side runs down to the
  // right as the line does), in the gap between two layers, and a line there was read as leaving the gap
  // (blind gate, 2026-12-02).
  // The point the gap away from `from` toward `to`, measured on the screen: where a line starts at a point it meets.
  function beyond(from, to) {
    const a = P(...from), b = P(...to), k = GAP / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);
    return from.map((value, i) => value + (to[i] - value) * k);
  }
  function leaveSolid(from, to, [x0, x1, y0, y1, z0, z1]) {
    const d = to.map((value, i) => value - from[i]);
    const s = Math.min(...[[x0, x1], [y0, y1], [z0, z1]].map(([lo, hi], i) =>
      d[i] > 1e-9 ? (hi - from[i]) / d[i] : d[i] < -1e-9 ? (lo - from[i]) / d[i] : Infinity));
    const a = P(...from), b = P(...to), length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const k = Math.min(isFinite(s) ? s : 0, 1) + GAP / length;
    return from.map((value, i) => value + d[i] * k);
  }
  // Via points for a height line between two objects that stand one above the other (a stack of layers): out of the
  // first object, up or down beside it, and back into the second. Use it as a line's via:
  //   {from: 'app', to: 'os', via: Stage.vertical('left'), carry: {...}}
  //
  // side 'left' (the default) or 'right': the line leaves the first object's left (right) corner edge, the outermost
  // edge of its outline, which is always in view, at a height in its thickness (leave, 0 its bottom to 1 its top, .5
  // by default), runs out along one floor axis (axis: '-y' or '-x' from the left corner, '-y' by default; '+x' or '+y'
  // from the right one, '+x' by default), goes straight up or down, and comes back along the same axis to the second
  // object's same corner (at enter). Every stretch is on a floor axis or upright (guide 5.4, review G); it used to run
  // level on the screen along the floor's diagonal, which the blind gate read as off the floor's grid (os-layers,
  // computing-basics request 117, 2026-12-11). out: how far out the upright stretch stands, in floor units along the
  // axis (2.4 by default). Two lines at one corner (one in, one out) keep apart by entering high and leaving low:
  // {enter: .82} on the first, {leave: .18} on the second, or by leaving the corner along its two axes.
  // side '+x', '-y' (the faces turned to the reader), '-x', '+y' (turned away: their lines pass behind): along the
  // floor axes, out of that side face, up or down, and back into the second object's same face; out: how far from the
  // objects' floor point the upright stretch stands, in floor units (8 by default). On the screen it leaves going
  // down-right or down-left and its last stretch climbs back up to the layer: in a stack that read as a flow going
  // up, with its start hidden under the plate (blind gate, 2026-12-02), so stacks use 'left' and 'right'. When the
  // two objects do not share a floor point, the line goes out beside the first, up or down there, and then level to
  // beside the second: keep that last stretch on one floor axis.
  function vertical(side = 'left', out, {leave = .5, enter = .5, axis} = {}) {
    const k = {left: -1, right: 1}[side];
    if (k) {
      const axes = k < 0 ? {'-y': [0, -1], '-x': [-1, 0]} : {'+x': [1, 0], '+y': [0, 1]};
      const unit = axes[axis ?? (k < 0 ? '-y' : '+x')];
      if (!unit) throw new Error(`Stage.vertical: from the ${side} corner a line runs along ${Object.keys(axes).join(' or ')}, not "${axis}".`);
      return (a, b) => {
      const reach = out ?? 2.4;
      const corner = e => e.solid ? [e.x + k * e.solid.w / 2, e.y + k * e.solid.d / 2] : [e.x, e.y];
      const height = (e, share) => e.solid ? (e.z ?? 0) + e.solid.h * share : e.level;
      const [ax, ay] = corner(a), [bx, by] = corner(b), za = height(a, leave), zb = height(b, enter);
      const oa = [ax + unit[0] * reach, ay + unit[1] * reach], ob = [bx + unit[0] * reach, by + unit[1] * reach];
      const points = a.solid ? [[ax, ay, za]] : [];
      points.push([...oa, za], [...oa, zb]);
      if (Math.hypot(ob[0] - oa[0], ob[1] - oa[1]) > 1e-6) points.push([...ob, zb]);
      if (b.solid) points.push([bx, by, zb]);
      return points;
      };
    }
    const unit = {'+x': [1, 0], '-x': [-1, 0], '+y': [0, 1], '-y': [0, -1]}[side];
    if (!unit) throw new Error(`Stage.vertical: no side "${side}". Use 'left', 'right', '+x', '-x', '+y' or '-y'.`);
    out ??= 8;
    return (a, b) => {
      const ax = a.x + unit[0] * out, ay = a.y + unit[1] * out, bx = b.x + unit[0] * out, by = b.y + unit[1] * out;
      const points = [[ax, ay, a.level], [ax, ay, b.level]];
      if (Math.hypot(bx - ax, by - ay) > 1e-6) points.push([bx, by, b.level]);
      return points;
    };
  }
  // The floor point under a place on the screen (X right, Y down, screen units from the scene's origin): for objects
  // placed by the screen rather than the grid (a tree's nodes: the same depth on the same row, docs/stage-objects.md
  // 2.1 T5). Spread it into a scene entry: {type: 'node', ...Stage.place(-98, 49), name: '사진'}.
  const place = (X, Y) => { const [x, y] = toFloor([X, Y]); return {x, y}; };

  // ---- Motion -----------------------------------------------------------------------------------------------
  // Leaving objects fade and rise, staying objects move, new objects drop in one after another, new lines draw in
  // once both their ends have settled, and only then do values flow.
  const TIME = {exit: 420, move: 820, enter: 680, stagger: 130, draw: 560, linkOut: 300};
  const ease = {
    inOut: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
    out: t => 1 - (1 - t) ** 3,
    back: t => 1 + 2.35 * (t - 1) ** 3 + 1.35 * (t - 1) ** 2,
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = t => Math.max(0, Math.min(1, t));
  const PHASE = {travel: .9, gap: .1, rest: 1.2};  // seconds: one hop of a value, the pause to the next hop, the rest after a round

  // Initial visibility for freshly drawn parts. The stage then applies each owner's arrival state.
  let resultsShown = true;
  // A group for what an object shows as the outcome of the flow (a screen's number, a lamp turning on).
  const result = (parent, after) => make('g', {class: 'cg-result', 'data-after': after?.join(' '), style: resultsShown ? null : 'opacity: 0'}, parent);
  // The other way round (os/heap): what an object still shows until the value lands and it is gone (a cell given back).
  // after (os/condvar): the link keys it goes with, as result's, when more values reach the object later. Left out, the last one.
  const until = (parent, after) => make('g', {class: 'cg-until', 'data-after': after?.join(' '), style: resultsShown ? 'opacity: 0' : null}, parent);

  // The lesson's term names (lesson.terms). A name plate or a tab given no tone is teal when its text is one of them
  // and paper otherwise: teal means the name of a term, from the step it is first given on (guide 5.3, 2026-12-04).
  let termNames = new Set();
  const nameTone = (text, sub) => [text, String(sub ?? '').split(' · ')[0]]
    .some(part => termNames.has(String(part ?? '').trim())) ? 'teal' : 'paper';

  // Stage.create({steps, scene, types}) → {draw, replay}. `steps` are the lesson's steps, `scene(step)` returns
  // what a step's figure contains, `types` says how each kind of object is drawn. The page parts come from
  // stage-page.js (Stage.page). It also sets the global drawFigure the lesson frame calls for every step.
  let stagesMade = 0;  // each stage's own number, for the ids of the masks it makes (several stages on one page: the gallery)
  function create({steps, scene: sceneGiven, types, terms, bothLanguages: both = false, roomy = false, flowMode = 'continuous', numbers = false, cornerGap = -1, memoGap = -1, steadyCamera = false, pad = 36, maxScale = 1.15, viewport = Stage.page.viewport, drawing = Stage.page.drawing, onResize = Stage.page.onResize}) {
    // terms: the lesson's terms; by default the page's lesson.terms (the lesson frame's global).
    bothLanguages = both;
    const given = terms ?? (typeof lesson !== 'undefined' ? lesson.terms : null) ?? [];
    termNames = new Set(given.map(term => String(term?.term ?? term).trim()));
    const viewWidth = viewport.viewBox.baseVal.width || 620;
    let viewHeight = viewport.viewBox.baseVal.height || 280;
    const instance = ++stagesMade;
    const continuous = flowMode === 'continuous';
    if (continuous) {
      drawing.dataset.flowMode = flowMode;
      drawing.dataset.flowPaused = 'false';
    }
    const stage = {ents: new Map(), links: new Map(), anim: null, holder: null, layers: null, camera: null, scene: null, index: null};
    const type = e => types[e.type] ?? (() => { throw new Error(`Stage: no type "${e.type}". Add it to the types given to Stage.create.`); })();
    // An object may stand at a height z (screen units, like block's z): on a layer of a stack. Its type draws it and
    // gives its outline on the floor as always; the stage lifts both.
    const outlines = e => {
      const shapes = type(e).outlines?.(e) ?? [];
      return e.z ? shapes.map(shape => shape.map(([X, Y]) => [X, Y - e.z])) : shapes;
    };
    // The height where an object's lines meet it: its z, and the height on it that its type gives (lineZ: the middle of
    // a layer plate's side), 0 for objects on the floor.
    const level = e => (e.z ?? 0) + (type(e).lineZ?.(e) ?? 0);
    const wantsMotion = () => {
      const toggle = document.querySelector('.lesson-play');
      return toggle ? toggle.getAttribute('aria-pressed') === 'true' : !matchMedia('(prefers-reduced-motion: reduce)').matches;
    };
    // Results wait for the value that brings them; only those. A result on an object no value reaches in this step (it
    // was filled in an earlier step) stays in view while the values flow: hiding every result at once made a board the
    // step leaves alone empty and fill again with the others, as if it were written again (programming request 93,
    // list-aliasing 7). only: the keys of the objects values reach (targets); without it every result is hidden.
    const targets = scene => new Set(Object.values(scene?.links ?? {}).filter(link => link.carry).map(link => link.to));
    const showResults = (show, only, received) => {
      resultsShown = show;
      for (const part of drawing.querySelectorAll('.cg-result')) {
        const owner = part.dataset.owner ?? part.closest('.cg-ent')?.dataset.key;  // owner: a label's reveal
        // A receiver may have several independently filled parts. Their inputs are link keys.
        const ready = part.dataset.after && received
          ? part.dataset.after.split(' ').every(key => received.has(key))
          : only && owner && !only.has(owner);
        part.style.opacity = show || ready ? 1 : 0;
      }
      for (const part of drawing.querySelectorAll('.cg-until')) {
        const owner = part.closest('.cg-ent')?.dataset.key;
        const gone = part.dataset.after && received
          ? part.dataset.after.split(' ').every(key => received.has(key))
          : only && owner && !only.has(owner);
        part.style.opacity = show || gone ? 0 : 1;
      }
    };

    // ---- Objects ----
    // An object is drawn once at the floor origin and moved by a transform: the projection is linear, so moving
    // it on the floor is moving its drawing on the screen. It is drawn again only when what it shows changes.
    const signature = ({x, y, z, opacity, lift, ...rest}) => JSON.stringify(rest);
    // roomy (v2.74, every new lesson): an object's name stands as clear of it as the reviewers ask (nameGaps) and a
    // fitted zone keeps its room at every scale, without the lesson saying so. Left out, a published lesson keeps the
    // figure it was reviewed with.
    const drawBody = (g, e) => {
      const gap = roomy ? type(e).nameGaps?.[e.nameSide] : null;
      return type(e).draw(g, gap != null && e.nameGap == null ? {...e, nameGap: gap} : e);
    };
    // Back to front on the floor: larger x - y is nearer the reader; of objects stacked on one floor point, the higher
    // one is in front. Overlay types (labels) go on top.
    const depth = e => type(e).overlay ? 1e4 : (e.x - e.y) * 10 + (type(e).layer ?? 0) + (e.z ?? 0) / 1000;
    function layers() {
      // The lesson frame empties the figure before every draw; the stage keeps its scene and puts it back, so the
      // objects of the previous step are still there to move from.
      if (stage.holder) {
        if (!stage.holder.isConnected) drawing.prepend(stage.holder);
        return stage.layers;
      }
      drawing.replaceChildren();
      const holder = make('g', {class: 'iso-fit'}, drawing);
      stage.holder = holder;
      stage.layers = {
        floor: make('rect', {class: 'cg-floor', fill: 'url(#cg-grid)', mask: 'url(#cg-fade-mask)'}, holder),
        links: make('g', {class: 'cg-links'}, holder),
        dots: make('g', {class: 'cg-dots'}, holder),
        ents: make('g', {class: 'cg-ents'}, holder),
      };
      return stage.layers;
    }
    // A zone with around: [keys] is sized and placed by the stage, not by hand: it holds the drawn bodies and name plates
    // of those objects, in every step it is in, with `room` screen px (8 by default; check-stage asks 6) between them and
    // its dashed border. Measured on the screen as check-stage measures it: a standing object counts by its whole
    // drawing, so a monitor's top stays inside the zone's back edges and the border never runs behind it
    // (math/rotation-translation: 1.7 hours of hand-set zone sizes, 2026-12-21; guide 5.6-39). One size for the
    // lesson, so the zone does not change when what it holds does (a step changes one thing, guide 4.2). It takes
    // clear: 'all' unless given, and its name below. An object outside the list whose drawing reaches the zone is reported
    // with its name and how far to move it.
    const FLOOR_PX = 196 / Math.hypot(14, 7);  // stage px across one floor unit, square to a zone's edge
    const toFloor = (X, Y) => [(X / 14 + Y / 7) / 2, (X / 14 - Y / 7) / 2];
    let zoneFit = null, zoneScale = .75;  // zoneScale: screen px per stage px the fit assumed (stepScale corrects it)
    // The points of one shape in its own coordinates. They depend on its geometry alone, so a shape met again (the same
    // object in the next step, at another scale or in the other language) is not walked again: 61,875 getPointAtLength
    // calls held a lesson of eight steps back 3 seconds at every opening (2026-12-22).
    const shapePoints = new Map();
    function pointsOf(el) {
      const key = el.tagName + ['d', 'points', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry'].map(name => el.getAttribute(name) ?? '').join('|');
      let points = shapePoints.get(key);
      if (!points) {
        const length = el.getTotalLength();
        points = Array.from({length: 33}, (_, i) => { const p = el.getPointAtLength(length * i / 32); return new DOMPoint(p.x, p.y); });
        shapePoints.set(key, points);
      }
      return points;
    }
    function drawnPoints(e) {
      const probe = make('g', {opacity: 0}, stage.holder), back = stage.holder.getScreenCTM().inverse(), points = [];
      const [ex, ey] = P(e.x ?? 0, e.y ?? 0, e.z ?? 0);
      const holder = make('g', {transform: `translate(${ex} ${ey})`}, probe);
      drawBody(holder, e);
      for (const el of holder.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line, text')) {
        if (el.hasAttribute('filter') || el.matches('.cg-seat, .cg-seated, .cg-foot, .cg-face-area')) continue;
        const m = back.multiply(el.getScreenCTM());
        // A rect counts by its four corners, rounded or not: check-stage takes a name plate as its box (quadOf).
        if (el instanceof SVGGeometryElement && !(el instanceof SVGRectElement)) {
          for (const point of pointsOf(el)) { const p = point.matrixTransform(m); points.push([p.x, p.y]); }
        } else {
          const b = el.getBBox();
          for (const [x, y] of [[b.x, b.y], [b.x + b.width, b.y], [b.x + b.width, b.y + b.height], [b.x, b.y + b.height]]) {
            const p = new DOMPoint(x, y).matrixTransform(m); points.push([p.x, p.y]);
          }
        }
      }
      probe.remove();
      return points;
    }
    function zoneBounds() {
      if (zoneFit) return zoneFit;
      if (!stage.holder) layers();
      const found = {}, outside = [];
      // An object that stands the same in several steps is drawn and measured once. Only within this fit: a plate's size
      // follows the scale and the language, and both ask for a new fit.
      const seen = new Map();
      const pointsAt = e => {
        const key = `${signature(e)}|${e.x}|${e.y}|${e.z}`;
        if (!seen.has(key)) seen.set(key, drawnPoints(e));
        return seen.get(key);
      };
      for (const step of steps) {
        const scene = sceneGiven(step, {hide: [], changed: []});
        for (const [key, zone] of Object.entries(scene?.ents ?? {})) {
          if (zone.type !== 'zone' || !zone.around) continue;
          // The name goes below (the default). A fitted zone with its name inside by the front corner stood 5.7 px off its
          // own border in math/hypothesis-tests (2026-12-21), under the 6 px check-stage asks.
          // 'above' (os/sandbox): over the back corner, for a zone whose front corner has a line leaving beside it.
          if (zone.nameSide && !['below', 'above'].includes(zone.nameSide) && !(zone.cut && zone.nameSide === 'inside')) throw new Error(`Stage.objects.zone "${key}": around takes nameSide 'below' (leave it out), 'above', or 'inside' with cut, not '${zone.nameSide}'`);
          const f = found[key] ??= {zone, drawn: []};
          for (const member of zone.around) {
            if (!scene.ents[member]) throw new Error(`Stage.objects.zone "${key}": around names "${member}", which is not in the scene`);
            f.drawn.push(...pointsAt(scene.ents[member]));
          }
          for (const [other, e] of Object.entries(scene.ents)) {
            if (other !== key && !zone.around.includes(other) && e.type !== 'zone' && !type(e).overlay) outside.push([key, other, e]);
          }
        }
      }
      zoneFit = {};
      const px = room => room / zoneScale;  // screen px to stage px at the scale the lesson is drawn at
      for (const [key, {zone, drawn}] of Object.entries(found)) {
        // roomy: never under the room in stage px either. check-stage measures in those, so a small scene drawn larger
        // than 1:1 (three dice at 1.79) had 8 screen px read as 4.4 (2026-12-22).
        const room = Math.max(px(zone.room ?? 8), roomy ? zone.room ?? 8 : 0) / FLOOR_PX;
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (const [X, Y] of drawn) {
          const [fx, fy] = toFloor(X, Y);
          x0 = Math.min(x0, fx); x1 = Math.max(x1, fx); y0 = Math.min(y0, fy); y1 = Math.max(y1, fy);
        }
        x0 -= room; x1 += room; y0 -= room; y1 += room;
        zoneFit[key] = {x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: +(x1 - x0).toFixed(2), d: +(y1 - y0).toFixed(2)};
        // cut: true (programming-languages/parse-trees): the same floor, cut level and upright at the room asked, so the zone
        // round a tree, whose rows are level on the screen, follows the tree and not the floor rectangle twice its size.
        if (zone.cut) {
          const z = zoneFit[key], [CX, CY] = P(z.x, z.y), off = room * FLOOR_PX, w = z.w / 2, d = z.d / 2;
          const xs = drawn.map(p => p[0] - CX), ys = drawn.map(p => p[1] - CY);
          let ring = [P(-w, -d), P(w, -d), P(w, d), P(-w, d)];
          for (const [axis, sign, at] of [[0, -1, Math.min(...xs) - off], [0, 1, Math.max(...xs) + off], [1, -1, Math.min(...ys) - off], [1, 1, Math.max(...ys) + off]]) {
            const inside = p => sign * (p[axis] - at) <= 0;
            ring = ring.flatMap((p, i) => {
              const q = ring[(i + 1) % ring.length], t = (at - p[axis]) / (q[axis] - p[axis]);
              const cross = inside(p) !== inside(q) ? [[0, 1].map(k => k === axis ? at : p[k] + (q[k] - p[k]) * t)] : [];
              return inside(p) ? [p, ...cross] : cross;
            });
          }
          z.ring = ring.map(p => p.map(n => +n.toFixed(1)));
        }
      }
      // What stands outside a fitted zone keeps 6 screen px off its border (check-stage); said once for the lesson.
      const told = new Set();
      for (const [key, other, e] of outside) {
        const z = zoneFit[key], m = px(6) / FLOOR_PX, ax = z.w / 2 + m, ay = z.d / 2 + m;
        let depth = 0;
        for (const [X, Y] of pointsAt(e)) {
          const [fx, fy] = toFloor(X, Y), dx = ax - Math.abs(fx - z.x), dy = ay - Math.abs(fy - z.y);
          if (dx > 0 && dy > 0 && !(z.ring && clearOf(z, X, Y))) depth = Math.max(depth, Math.min(dx, dy));
        }
        if (depth > 0 && !told.has(`${key} ${other}`)) {
          told.add(`${key} ${other}`);
          const message = `Stage.objects.zone "${key}": the drawing of "${other}" reaches into the zone fitted round ${zone(key)}, or within 6 px of its border. Add "${other}" to around, or move it about ${depth.toFixed(1)} floor units out.`;
          setTimeout(() => { throw new Error(message); });
        }
      }
      return zoneFit;
      function zone(key) { return found[key].zone.around.join(', '); }
      // Whether a point stands 6 screen px off a cut zone's level and upright edges.
      function clearOf(z, X, Y) {
        const [CX, CY] = P(z.x, z.y), xs = z.ring.map(p => p[0] + CX), ys = z.ring.map(p => p[1] + CY), m = px(6);
        return X < Math.min(...xs) - m || X > Math.max(...xs) + m || Y < Math.min(...ys) - m || Y > Math.max(...ys) + m;
      }
    }
    function fitZones(scene) {
      const fits = Object.entries(scene?.ents ?? {}).filter(([, e]) => e.type === 'zone' && e.around);
      if (!fits.length) return scene;
      const bounds = zoneBounds(), ents = {...scene.ents};
      for (const [key, zone] of fits) {
        const {around, ...rest} = zone;
        ents[key] = {clear: 'all', nameSide: 'below', ...rest, holds: around.join(' '), ...bounds[key]};
      }
      return {...scene, ents};
    }
    const sceneOf = (step, options) => fitZones(sceneGiven(step, options));
    function renderEntity(entity) {
      const sig = signature(entity.cur);
      if (sig !== entity.sig) {
        entity.body.replaceChildren();
        drawBody(entity.body, entity.cur);
        entity.sig = sig;
      }
      // A plate placed by its own screen point (at) has no floor point: it stands at the origin, as before, without a
      // NaN transform (console error; final review of computing-basics/files-folders and others).
      const {z = 0, opacity = 1, lift = 0} = entity.cur, x = Number.isFinite(entity.cur.x) ? entity.cur.x : 0, y = Number.isFinite(entity.cur.y) ? entity.cur.y : 0;
      const [X, Y] = P(x, y, z);
      entity.el.setAttribute('transform', `translate(${X.toFixed(2)} ${(Y - lift).toFixed(2)})`);
      entity.el.setAttribute('opacity', opacity.toFixed(3));
    }
    function addEntity(key, state) {
      const el = make('g', {class: 'cg-ent', 'data-key': key, 'data-type': state.type}, stage.layers.ents);
      const entity = {key, el, body: make('g', {}, el), cur: {...state}, sig: null, tween: null};
      stage.ents.set(key, entity);
      renderEntity(entity);
      return entity;
    }
    function sortDepth() {
      const ordered = [...stage.ents.values()].sort((a, b) => depth(a.cur) - depth(b.cur));
      const current = [...stage.layers.ents.children];
      if (ordered.some((entity, i) => current[i] !== entity.el)) for (const entity of ordered) stage.layers.ents.append(entity.el);
    }
    const states = () => Object.fromEntries([...stage.ents].map(([key, entity]) => [key, entity.cur]));

    // ---- Lines ----
    // The floor points of a line, from where its two objects stand now: it leaves the first and arrives at the
    // second with the same gap, and bends at the points `via` gives (fixed points, or a function of both objects).
    // A height line: an end stands off the floor (z, or a type's lineZ) or a via point is [x, y, z]. A via function
    // gets both objects with `level`, the height where their lines meet them (Stage.vertical uses it). Via points
    // without a z are on the floor. Lines on the floor keep the floor points they always had.
    // fromPart, toPart (v2.63): the line leaves (comes to) a named part of the object, a floor point its type gives in
    // parts (the display cable's socket), instead of its middle: a socket drawn with the cable is then the end of the
    // line to the screen (computing-basics request of 2026-12-17, troubleshooting E). A floor line only.
    function partOf(e, key, name) {
      if (name == null) return null;
      // While a step changes, an object may still show its old state: a part only its new state has (os/memory-api: a board
      // that grows by a cell) is read from the state it is moving to. A part neither state has still stops with an error.
      const next = stage.ents.get(key)?.tween?.to;
      const at = type(e).parts?.(e)?.[name] ?? (next && type(next).parts?.(next)?.[name]);
      if (!at) throw new Error(`Stage line: the object "${key}" has no part "${name}"${type(e).parts ? ` (it has ${Object.keys(type(e).parts(e)).join(', ') || 'none'})` : ''}.`);
      return at;
    }
    function linePoints(spec, ents) {
      const a = ents[spec.from], b = ents[spec.to];
      const la = level(a), lb = level(b), sa = type(a).solid?.(a) ?? null, sb = type(b).solid?.(b) ?? null;
      const via = typeof spec.via === 'function' ? spec.via({...a, level: la, solid: sa}, {...b, level: lb, solid: sb}) : spec.via ?? [];
      const partA = partOf(a, spec.from, spec.fromPart), partB = partOf(b, spec.to, spec.toPart);
      if ((partA || partB) && (la || lb || via.some(point => point[2]) || spec.loop)) throw new Error(`Stage line "${spec.from} → ${spec.to}": fromPart and toPart are for a line on the floor, not a height line or a loop.`);
      if (la || lb || via.some(point => point[2])) {
        const points = via.map(([x, y, z = 0]) => [x, y, z]), A = [a.x, a.y, la], B = [b.x, b.y, lb];
        const boxOf = (e, s) => s && [e.x - s.w / 2, e.x + s.w / 2, e.y - s.d / 2, e.y + s.d / 2, e.z ?? 0, (e.z ?? 0) + s.h];
        const ba = boxOf(a, sa), bb = boxOf(b, sb);
        const end = (e, box, at, toward) => box ? leaveSolid(at, toward, box) : leaveAt(at, toward, outlines(e));
        // A first (last) via point on the object's solid is where the line meets it (Stage.vertical's corner): the
        // line starts (ends) the gap away from it, toward the next point.
        const on = (p, box) => box && p.every((v, i) => v >= box[2 * i] - 1e-6 && v <= box[2 * i + 1] + 1e-6);
        const from = points.length && on(points[0], ba) ? points.shift() : null;
        const to = points.length && on(points.at(-1), bb) ? points.pop() : null;
        const first = points[0] ?? to ?? B, last = points.at(-1) ?? from ?? A;
        // For a tall stack, an outward signal to a lower floor target can leave
        // behind the visible side. Keep its height, the vertical drop and the
        // target axis together. Never move an explicit port of a layer plate.
        if (from && continuous && spec.carry && type(a).visibleExit && !to && points.length) {
          const [x, y] = from;
          const [u, v, h] = points.at(-1);
          if (h === 0 && outlines(a).some(shape => inside(P(...beyond(from, first)), shape))) {
            const run = [from, ...points];
            if (x === ba[1] && first[0] > x && u === B[0] && B[1] < y && run.every(p => p[1] === y)) {
              for (const p of run) p[1] = ba[3];
            } else if (y === ba[2] && first[1] < y && v === B[1] && B[0] > x && run.every(p => p[0] === x)) {
              for (const p of run) p[0] = ba[0];
            }
          }
        }
        return [from ? beyond(from, first) : end(a, ba, A, first), ...points, to ? beyond(to, last) : end(b, bb, B, last)];
      }
      // A loop (2026-12-14, math request 139): the line leaves the object and comes back to it, as a relation of a thing
      // with itself (reflexive) or a state that stays in itself. It runs out along one floor axis from one side of the
      // object's middle, across, and back along the same axis on the other side, so every stretch is on a floor axis
      // (guide 5.4). loop: true (side '-x', away from a node's name, which stands to its right), '+x', '-x', '+y' or '-y' (the side it
      // stands on; '+x' and '+y' run toward the name), or {side, reach, spread}: how far past
      // the object's middle it reaches (3.4 floor units by default) and how far its two legs stand apart (.7 by default; at 1.4
      // the legs met a node's rim (radius 1.06) aslant and the head read as pointing past it, blind review of 2026-12-15).
      if (spec.loop) {
        const {side = spec.loop === true ? '-x' : spec.loop, reach = 3.4, spread = .7} = typeof spec.loop === 'object' ? spec.loop : {};
        // 'up' (v2.55, math request of 4.7 relations): a handle standing over the object, as relation diagrams draw a
        // reflexive loop over its point. It takes no floor direction, so a node keeps all four for its lines and its
        // name (on the floor a node with a name, a loop and lines both ways ran out of directions). Its legs align with the back
        // rim at 0.45 of the half width on either side. Keep the crown in place to clear neighbouring nodes.
        if (side === 'up') {
          if (spec.from !== spec.to) throw new Error(`Stage loop: a loop leaves and comes back to one object; "${spec.from}" and "${spec.to}" are two.`);
          const [X, Y] = P(a.x, a.y), rim = outlines(a).flat();
          const rx = Math.max(...rim.map(([x]) => Math.abs(x - X))), ry = rx / 2, h = Math.max(0, Y - Math.min(...rim.map(([, y]) => y)) - ry);
          const rise = typeof spec.loop === 'object' && spec.loop.reach ? spec.loop.reach : 26;
          // A screen offset (sx, sy) at the top face as floor units: 14 (dx + dy) = sx, 7 (dx - dy) = sy.
          const at = (sx, sy, z) => [a.x + (sx / 14 + sy / 7) / 2, a.y + (sx / 14 - sy / 7) / 2, z];
          const half = spec.loop.half ?? .45;  // half its width, as a share of the object's (wider reads as a loop on a node)
          const sx = half * rx, sy = -Math.sqrt(1 - half * half) * ry;  // on the back rim
          const gap = spec.relation && !spec.carry ? Math.min(6, Math.max(0, rise - 20)) : 0;
          return [at(-sx, sy, h + gap), at(-sx, sy, h + rise), at(sx, sy, h + rise), at(sx, sy, h + gap)];
        }
        const u = {'+x': [1, 0], '-x': [-1, 0], '+y': [0, 1], '-y': [0, -1]}[side];
        if (!u) throw new Error(`Stage loop: no side "${side}". Use '+x', '-x', '+y' or '-y'.`);
        if (spec.from !== spec.to) throw new Error(`Stage loop: a loop leaves and comes back to one object; "${spec.from}" and "${spec.to}" are two.`);
        const w = [-u[1], u[0]], h = spread / 2;
        const leg = k => [a.x + w[0] * h * k, a.y + w[1] * h * k];
        const far = k => [a.x + w[0] * h * k + u[0] * reach, a.y + w[1] * h * k + u[1] * reach];
        return [leave(leg(-1), far(-1), outlines(a)), far(-1), far(1), leave(leg(1), far(1), outlines(a))];
      }
      // A type with port (a bus) gives the place on it the line meets, from the point the line comes from, so lines
      // from several objects meet it each straight across instead of all at its middle.
      const pa = partA ?? type(a).port?.(a, via[0] ?? partB ?? [b.x, b.y]) ?? [a.x, a.y];
      const pb = partB ?? type(b).port?.(b, via.at(-1) ?? pa) ?? [b.x, b.y];
      const first = via[0] ?? pb, last = via.at(-1) ?? pa;
      // foot (2026-12-14, math request of 14.5): the line meets a tall object at its foot on the floor, not at the edge
      // of its picture. A line that leaves a tall thing toward its hidden back (+y) or left (-x) side would otherwise
      // start where the picture's edge falls on the floor, off its body (review E); from the foot it runs under the
      // object (lines lie under the objects) and comes out from behind it. foot: true (both ends), 'from' or 'to'.
      const footOf = e => { const f = type(e).footprint; return typeof f === 'function' ? f(e) : f; };
      const foot = (e, end) => (spec.foot === true || spec.foot === end) && footOf(e)
        ? [boxOutline(e.x, e.y, footOf(e), footOf(e), 0)] : outlines(e);
      const end = leave(pb, last, foot(b, 'to'));
      if (continuous && spec.carry && (spec.foot === true || spec.foot === 'from')) {
        // A floor link leaving a tall object may turn while still hidden behind it. Start
        // the marker and its pulse at the visible exit, on the existing route.
        const body = outlines(a);
        let start = pa, turn = 0;
        while (turn < via.length && body.some(shape => inside(P(...via[turn]), shape))) start = via[turn++];
        return [leave(start, via[turn] ?? pb, body), ...via.slice(turn), end];
      }
      return [leave(pa, first, foot(a, 'from')), ...via, end];
    }
    // Rebuilds of a line during the transition must retain its name's offset.
    // Only changing offsets interpolate, on the same pausable clock as the scene.
    const offsets = new Map();
    let showOffsets = false;
    function positionName(link, marks) {
      if (!marks?.childElementCount) return;
      const target = showOffsets ? offsets.get(link.key) : undefined;
      if (target === null) marks.dataset.unplaced = '1';
      const [x, y] = target ?? [0, 0];
      const [a, b] = link.before ?? [x, y], t = stage.anim?.names ?? 1;
      const dx = lerp(a, x, t), dy = lerp(b, y, t);
      link.offset = [dx, dy];
      if (dx || dy) marks.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
    }
    function drawLine(link, ents) {
      if (link.spec.both && (!link.spec.relation || link.spec.carry || link.spec.loop)) throw new Error(`Stage line "${link.spec.from} → ${link.spec.to}": both (a head at each end) is for a relation that holds both ways: give relation: true, and no carry or loop (a value goes one way).`);
      link.el.replaceChildren();
      link.points = linePoints(link.spec, ents);
      route(link.el, link.points, link.spec);
      const marks = linkMarks(link.el, link.points, link.spec, link.spec.carry ? stage.order?.get(link.spec.phase ?? 0) : null);
      if (continuous) positionName(link, marks);
      link.el.dataset.flow = link.spec.waiting ? 'waiting' : link.spec.reference ? 'reference' : link.spec.cut ? 'cut' : link.spec.relation ? 'relation' : link.spec.carry ? 'active' : 'unclassified';
      link.el.dataset.from = link.spec.from;
      link.el.dataset.to = link.spec.to;
      link.el.dataset.phase = link.spec.phase ?? 0;
      // A height line says so, for the checks: its upright stretches run along z, not across the floor.
      if (link.points.some(point => point[2])) link.el.dataset.height = 'true';
      else delete link.el.dataset.height;
      const [line, head] = link.el.children;
      // Drawing in: the line grows from its start; the arrowhead appears once it is nearly there.
      if (link.draw < 1) {
        const length = line.getTotalLength();
        line.setAttribute('stroke-dasharray', link.spec.waiting ? '5 5' : `${(length * link.draw).toFixed(1)} ${length.toFixed(1)}`);
        // A line of no length would still show its round cap as a dot.
        line.style.opacity = link.draw < .02 ? 0 : link.spec.waiting ? link.draw : 1;
        if (head) head.style.opacity = link.draw > .97 ? 1 : 0;
        marks.style.opacity = link.draw > .97 ? 1 : 0;
      }
      link.el.setAttribute('opacity', link.opacity.toFixed(3));
    }
    function renderLinks() {
      const now = states();
      for (const link of stage.links.values()) if (now[link.spec.from] && now[link.spec.to]) drawLine(link, now);
      clearZones();
    }
    // A zone with clear: true leaves its border out around the objects standing in it, 6 px from their bodies (the gap
    // reviewers ask, check-stage WARN_PX). A tall object near the zone's back edges stands over that edge on the screen,
    // and the border running behind it touched its body (review F; math request of 14.5, dice). The mask is redrawn
    // as the objects move.
    const CLEAR = 6;
    function clearZones() {
      for (const zone of stage.ents.values()) {
        const z = zone.cur;
        if (z.type !== 'zone' || !z.clear) continue;
        const border = zone.body.querySelector('.cg-zone:not(.cg-zone-fill)');
        if (!border) continue;
        const w = z.w ?? 8, d = z.d ?? 6, [ZX, ZY] = P(z.x, z.y);
        const id = `cg-clear-${instance}-${zone.key}`;
        // Round a line (clear: 'all') the gap keeps 1.5 px more than the 6 px reviewers ask, so it still measures 6 after
        // the border's dashes are sampled (check-stage); round objects and plates it keeps the 6 px it always drew.
        const pad = CLEAR, linePad = CLEAR + 1.5;
        let mask = zone.el.querySelector(`mask[id="${id}"]`);
        if (!mask) mask = make('mask', {id, maskUnits: 'userSpaceOnUse', x: -1e4, y: -1e4, width: 2e4, height: 2e4}, zone.el);
        mask.replaceChildren();
        make('rect', {x: -1e4, y: -1e4, width: 2e4, height: 2e4, fill: '#fff'}, mask);
        for (const other of stage.ents.values()) {
          const e = other.cur;
          if (other === zone || e.type === 'zone' || Math.abs(e.x - z.x) > w / 2 || Math.abs(e.y - z.y) > d / 2) continue;
          for (const shape of outlines(e)) make('polygon', {points: shape.map(([X, Y]) => `${(X - ZX).toFixed(1)},${(Y - ZY + (e.lift ?? 0)).toFixed(1)}`).join(' '),
            fill: '#000', stroke: '#000', 'stroke-width': pad * 2, 'stroke-linejoin': 'round'}, mask);
          // v2.55: and round the name plates of the objects standing in it. Reviewers failed F where the border ran
          // behind or 'almost touched' a plate of an object inside the zone (159 of 279 F findings in lessons of v2.50
          // and later were zone borders). The plates are where they are drawn now, read back into the border's space.
          const back = border.getScreenCTM()?.inverse();
          if (back) for (const plate of other.el.querySelectorAll('.cg-pill > rect')) clearPlate(mask, plate, back, pad);
        }
        // v2.63, clear: 'all': and round every line over the border. A line leaving the zone has to cross it, and a dashed
        // edge under a line read as running behind it. Only what is shown counts (a line still drawing in leaves no gap).
        // A gap round an object or a plate does not make room: blind reviewers read a border broken round a computer, a
        // card or a plate at the zone's edge as running under it (2026-12-18, computing-basics networks, distributed,
        // phishing, computing-devices). The zone is laid out 6 px clear of them instead, and check-stage measures the
        // border that would be drawn there, cleared or not.
        if (z.clear === 'all') {
          const back = border.getScreenCTM()?.inverse();
          if (back) {
            for (const link of stage.links.values()) {
              if (link.draw < .97 || link.opacity < .02 || !link.el.isConnected) continue;
              for (const path of link.el.querySelectorAll(':scope > path')) {
                const m = path.getScreenCTM();
                if (!m || !shown(path)) continue;
                const t = back.multiply(m), width = parseFloat(getComputedStyle(path).strokeWidth) || 2;
                make('path', {d: path.getAttribute('d'), transform: `matrix(${[t.a, t.b, t.c, t.d, t.e, t.f].map(n => n.toFixed(3)).join(' ')})`,
                  fill: 'none', stroke: '#000', 'stroke-width': width + linePad * 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'cg-clear-line'}, mask);
              }
            }
          }
        }
        border.setAttribute('mask', `url(#${id})`);
      }
    }
    // A plate's box (a pill's rect, a line's order disc) read into the border's space, with the clear gap round it.
    function clearPlate(mask, plate, back, pad = CLEAR) {
      const m = plate.getScreenCTM(), b = plate.getBBox();
      if (!m || !b.width) return;
      const corners = [[b.x, b.y], [b.x + b.width, b.y], [b.x + b.width, b.y + b.height], [b.x, b.y + b.height]]
        .map(([x, y]) => new DOMPoint(x, y).matrixTransform(m).matrixTransform(back));
      make('polygon', {points: corners.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' '),
        fill: '#000', stroke: '#000', 'stroke-width': pad * 2, 'stroke-linejoin': 'round', class: 'cg-clear-plate'}, mask);
    }
    // Whether an element of the figure is drawn: no ancestor up to the stage is hidden or at opacity 0.
    function shown(el) {
      for (let n = el; n && n !== stage.holder; n = n.parentElement) {
        const o = n.getAttribute('opacity');
        if ((o !== null && Number(o) < .02) || (n.style?.opacity && Number(n.style.opacity) < .02) || n.style?.display === 'none') return false;
      }
      return true;
    }

    // ---- Camera ----
    // One scale for the whole lesson: the same object is the same size in every step. The scale is the largest at
    // which every step's drawing fits the panel with the same margin on all four sides. Each step is centred, and
    // the camera stays where it was when the new step still fits there.
    function measure(scene, parts, plan) {
      const probe = make('g', {opacity: 0}, stage.holder);
      for (const [key, e] of Object.entries(scene.ents)) {
        // Screen-positioned plates have no floor coordinates. Match renderEntity when fitting the camera.
        const [ex, ey] = P(e.x ?? 0, e.y ?? 0, e.z ?? 0);
        const holder = make('g', {transform: `translate(${ex.toFixed(2)} ${ey.toFixed(2)})`}, probe);
        drawBody(holder, e);
        if (plan) plan.bodies.push(holder);
        if (parts) { const b = holder.getBBox(); if (b.width || b.height) parts.push({key, x: b.x + ex, y: b.y + ey, width: b.width, height: b.height}); }
      }
      // Order numbers are on for lessons made to standard v2 (numbers: true); older lessons keep their figures.
      const order = numbers ? phaseOrder(scene.links, scene.orderFrom ?? 1) : new Map();
      for (const [key, spec] of Object.entries(scene.links)) {
        const points = linePoints(spec, scene.ents);
        const line = make('g', {}, probe);
        route(line, points, spec);
        linkMarks(line, points, spec, spec.carry ? order.get(spec.phase ?? 0) : null);
        if (plan) plan.links.push({key, spec, points, el: line});
        if (parts) parts.push(line.getBBox());
      }
      const box = probe.getBBox();
      if (plan) plan.probe = probe;
      else probe.remove();
      return box;
    }
    let sceneScale = null;
    // With memoGap the scale depends on the buttons at the top right (keepClear). The lesson frame builds them after the
    // first drawing, so a scale found before stood 6% larger from run to run (linux/process-hunt, 2026-12-21): a scale
    // counts only for the size of the buttons it was found with.
    function toolsSize() {
      const el = MEMO_GAP >= 0 ? document.querySelector('.stage-tools') : null;
      return el && !el.hidden ? `${Math.round(el.offsetWidth)}x${Math.round(el.offsetHeight)}` : '';
    }
    function stepScale() {
      if (sceneScale && sceneScale.height === viewHeight && sceneScale.tools === toolsSize()) return sceneScale.value;
      let value = maxScale;
      for (const step of steps) {
        const box = measure(sceneOf(step, {hide: [], changed: []}));
        value = Math.min(value, (viewWidth - pad * 2) / box.width, (viewHeight - pad * 2) / box.height);
      }
      // With memoGap, a step with a memo must have a place clear of it at the common scale; if not, the scale steps down
      // (to 0.6 of it at most) until one is, and every step takes that scale.
      if (MEMO_GAP >= 0) for (const step of steps) {
        const scene = sceneOf(step, {hide: [], changed: []});
        if (!scene.memo) continue;
        const parts = [], box = measure(scene, parts), floor = value * .6;
        while (value > floor && !keepClear(cameraFor(box, value, null), box, parts, scene, true)) value *= .97;
      }
      // A fitted zone keeps its room in screen px, so it was fitted at an assumed scale: fit again at the scale found,
      // and measure again, until the two agree (a few rounds: the zone is a small part of the scene).
      const screen = value * ((viewport.getBoundingClientRect().width / viewWidth) || 1);
      if (zoneFit && Object.keys(zoneFit).length && Math.abs(screen - zoneScale) > .005 && (stepScale.tries = (stepScale.tries ?? 0) + 1) <= 6) {
        zoneScale = screen; zoneFit = null; sceneScale = null;
        return stepScale();
      }
      stepScale.tries = 0;
      sceneScale = {height: viewHeight, tools: toolsSize(), value};
      return value;
    }
    function cameraFor(box, scale, previous) {
      const x = (viewWidth - box.width * scale) / 2 - box.x * scale;
      const y = (viewHeight - box.height * scale) / 2 - box.y * scale;
      if (previous && Math.abs(previous.x - x) < viewWidth * .06 && Math.abs(previous.y - y) < viewHeight * .06) {
        const fits = box.x * scale + previous.x >= pad * .5 && box.y * scale + previous.y >= pad * .5 &&
          (box.x + box.width) * scale + previous.x <= viewWidth - pad * .5 && (box.y + box.height) * scale + previous.y <= viewHeight - pad * .5;
        if (fits) return {...previous};
      }
      return {x, y, scale};
    }
    // The figure's corners belong to the page (guide 5.1 네 모서리): the chip row top left, the buttons top right, the
    // memo bottom right. If an object, a line or a name of this step would sit under one of them, the camera slides
    // the step the least it can within the panel's margin so nothing is covered. A step that is clear stays put.
    function cornerBoxes(scene) {
      const boxes = [], panel = viewport.getBoundingClientRect();
      if (panel.width && panel.height) {
        const kx = viewWidth / panel.width, ky = viewHeight / panel.height;
        for (const el of [document.querySelector('.step-chips'), document.querySelector('.stage-tools')]) {
          if (!el || el.hidden) continue;
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          boxes.push({l: (r.left - panel.left) * kx, t: (r.top - panel.top) * ky, r: (r.right - panel.left) * kx, b: (r.bottom - panel.top) * ky, gap: CORNER_GAP});
        }
      }
      const memo = memoBox(scene.memo);
      if (memo) boxes.push({l: memo.x, t: memo.y, r: memo.x + memo.width, b: memo.y + memo.height + 2, gap: Math.max(CORNER_GAP, MEMO_GAP)});
      return boxes;
    }
    // memoGap: how far the scene keeps from the memo card (20, the objects' own gap). A card 7 to 14 px from the memo
    // read as touching it (units, computing-basics request 144). The camera looks for a place that far clear, and if no
    // place at the common scale is, stepScale lowers the scale until one is. Off by default (-1).
    const CORNER_GAP = cornerGap, MEMO_GAP = memoGap;
    function keepClear(camera, box, parts, scene, strict = false) {
      const corners = cornerBoxes(scene);
      if (!corners.length || !parts.length) return camera;
      // gap: how far a part keeps from a corner. A part 1 px under the chip row read as touching it (8.4 internet, round
      // 2 F). A lesson that sets cornerGap (6) has the camera look first for a place that far clear, and only if there is
      // none for one that is just not under. Off by default, so published lessons keep their figures.
      const covered = (dx, dy, loose = false) => parts.some(p => corners.some(c => {
        const gap = loose ? -1 : c.gap;
        const l = p.x * camera.scale + camera.x + dx, t = p.y * camera.scale + camera.y + dy;
        return l < c.r + gap && l + p.width * camera.scale > c.l - gap && t < c.b + gap && t + p.height * camera.scale > c.t - gap;
      }));
      if (!covered(0, 0)) return camera;
      const edge = pad * .5;
      const left = box.x * camera.scale + camera.x - edge, top = box.y * camera.scale + camera.y - edge;
      const right = viewWidth - edge - ((box.x + box.width) * camera.scale + camera.x);
      const bottom = viewHeight - edge - ((box.y + box.height) * camera.scale + camera.y);
      const moves = [];
      for (let dx = -Math.max(0, left); dx <= Math.max(0, right); dx += 3) {
        for (let dy = -Math.max(0, top); dy <= Math.max(0, bottom); dy += 3) moves.push([dx, dy]);
      }
      moves.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
      // strict: only a place clear by the gaps will do (null if there is none), for stepScale's memo check.
      const clear = moves.find(([dx, dy]) => !covered(dx, dy)) ?? (strict ? null : moves.find(([dx, dy]) => !covered(dx, dy, true)));
      if (!clear) return strict ? null : camera;
      return {...camera, x: camera.x + clear[0], y: camera.y + clear[1]};
    }
    function setCameraTo(camera) {
      stage.camera = camera;
      stage.holder.setAttribute('transform', `translate(${camera.x.toFixed(2)} ${camera.y.toFixed(2)}) scale(${camera.scale.toFixed(4)})`);
      // The floor grid always covers the panel, at the scene's scale.
      const s = camera.scale;
      for (const [key, value] of Object.entries({x: -camera.x / s, y: -camera.y / s, width: viewWidth / s, height: viewHeight / s})) stage.layers.floor.setAttribute(key, value.toFixed(2));
    }

    // ---- The flow ----
    // Guide 5.7: one clock for the scene transition, dots, pulses and results. Keep the last painted frame
    // on pause, and do not count time spent paused or in a hidden tab when resuming.
    const clock = {time: 0, last: null, paused: false};
    function stageTime(timestamp) {
      if (!continuous) return timestamp;
      if (!clock.paused) {
        // A frame timestamp can precede performance.now() from a redraw within the same frame.
        const last = clock.last ?? timestamp;
        clock.last = Math.max(last, timestamp);
        clock.time += clock.last - last;
      }
      return clock.time;
    }
    const timing = continuous ? {travel: .9, gap: .35, rest: 1.7} : PHASE;
    const flow = {frame: 0, step: null, dots: [], elapsed: null};
    // Only tear down dots when changing or rebuilding a scene, or stopping a legacy lesson.
    function stopFlow() {
      cancelAnimationFrame(flow.frame);
      flow.step = null;
      flow.elapsed = null;
      for (const dot of flow.dots) {
        dot.el.remove();
        dot.pulse?.remove();
      }
      flow.dots = [];
      if (!continuous && stage.layers) showResults(!wantsMotion(), targets(stage.scene));
      if (legend) legend.replaceChildren();
    }
    // Keep the payload readable without dragging a block of text across the line or covering an object.
    const legend = continuous && drawing.id === 'figure' && viewport.parentElement?.matches('.stage')
      ? document.createElement('div') : null;
    if (legend) {
      legend.className = 'cg-transfer';
    }
    function placeLegend() {
      if (!legend?.isConnected || !legend.childElementCount) return;
      const memo = drawing.querySelector('.cg-memo')?.getBoundingClientRect();
      const at = legend.getBoundingClientRect();
      const floor = viewport.parentElement.getBoundingClientRect().bottom;
      const clear = memo && at.right + 8 > memo.left && floor - 5 - at.height < memo.bottom + 8;
      legend.style.bottom = clear ? Math.ceil(floor - memo.top + 8) + 'px' : '';
    }
    function showPayload(dots) {
      if (!legend) return;
      const entries = new Map();
      for (const d of dots) {
        const id = JSON.stringify([d.value, d.fill]);
        if (entries.has(id)) continue;
        const item = document.createElement('span');
        item.textContent = d.value;
        item.style.setProperty('--marker', d.fill);
        entries.set(id, item);
      }
      legend.replaceChildren(...entries.values());
      placeLegend();
    }
    function paintPulse(dot, t) {
      // One short ring anchored at the endpoint. Its outer radius stays within the 10-unit end gap.
      const arrived = t >= dot.to;
      const u = (t - (arrived ? dot.to : dot.from)) / .28;
      if (u < 0 || u >= 1) { dot.pulse.setAttribute('opacity', 0); return; }
      const p = dot.path.getPointAtLength(arrived ? dot.length : 0);
      dot.pulse.setAttribute('transform', `translate(${p.x} ${p.y})`);
      dot.pulse.setAttribute('r', (5 + 4 * ease.out(u)).toFixed(2));
      dot.pulse.setAttribute('opacity', (.8 * (1 - u)).toFixed(3));
    }
    // Moving markers and their names must be readable together, even at half time.
    // Compute a single resting place per label, not a label that chases the dot.
    function clearTrails({links, bodies, probe}, scene, camera) {
      const now = scene.ents;
      const marked = links.filter(l => l.spec.carry).map(l => [l, l.el.querySelector('.cg-link-marks')])
        .filter(([, g]) => g?.childElementCount);
      if (!marked.length) return;
      // The translation observer runs after this synchronous measurement.
      // Size names and rotated row headings in the actual display language.
      if (window.courseI18n?.lang === 'en') {
        const walker = document.createTreeWalker(probe, NodeFilter.SHOW_TEXT);
        for (let node; (node = walker.nextNode());) {
          const word = say(node.data);
          if (node.data !== word) node.data = word;
        }
      }
      // SVG text metrics depend on screen scale. Neutralise the user's zoom.
      // Keep the probe in its original parent for measure() so the camera's
      // text metrics, including the reduced-motion still, remain unchanged.
      drawing.append(probe);
      const scale = camera.scale * viewport.viewBox.baseVal.width / viewWidth;
      probe.setAttribute('transform', `scale(${scale})`);
      const layer = probe.getScreenCTM();
      if (!layer?.a || !layer.d) return;
      const box = el => {
        // The probe's link groups are untransformed. Measure them in SVG units
        // so a badge exactly on a clearance threshold cannot flip sides on zoom.
        if (el.classList.contains('cg-link-marks')) {
          const b = el.getBBox();
          return [b.x, b.y, b.x + b.width, b.y + b.height];
        }
        const b = el.getBoundingClientRect();
        return [(b.left - layer.e) / layer.a, (b.top - layer.f) / layer.d,
          (b.right - layer.e) / layer.a, (b.bottom - layer.f) / layer.d];
      };
      // Use the whole board, not the user's current zoom or pan. Corner controls
      // have panel coordinates. The probe's SVG children already share world units.
      const rect = ({l, t, r, b}) => [(l - camera.x) / camera.scale, (t - camera.y) / camera.scale,
        (r - camera.x) / camera.scale, (b - camera.y) / camera.scale];
      const frame = rect({l: 0, t: 0, r: viewWidth, b: viewHeight});
      const blocked = cornerBoxes(scene).map(rect);
      for (const body of bodies) for (const el of body.querySelectorAll('.cg-pill,text')) {
        const r = box(el);
        if (r[2] > r[0] && r[3] > r[1]) blocked.push(r);
      }
      const within = (r, p) => p[0] > r[0] && p[0] < r[2] && p[1] > r[1] && p[1] < r[3];
      const overlaps = (r, q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1];
      // Clip each segment against the label rectangle. A bent path's bounding
      // box may contain a lot of free space that the path never crosses.
      function crosses(r, a, b) {
        let near = 0, far = 1;
        for (let j = 0; j < 2; ++j) {
          const d = b[j] - a[j];
          if (!d) {
            if (a[j] < r[j] || a[j] > r[j + 2]) return false;
          } else {
            const u = (r[j] - a[j]) / d, v = (r[j + 2] - a[j]) / d;
            near = Math.max(near, Math.min(u, v));
            far = Math.min(far, Math.max(u, v));
            if (near > far) return false;
          }
        }
        return true;
      }
      const polygons = Object.values(now).filter(e => e.type !== 'zone').flatMap(outlines);
      const paths = [], rims = [];
      for (const l of links) {
        if (!l.spec.carry) {
          const other = l.el.querySelector('.cg-link-marks');
          if (other?.childElementCount) blocked.push(box(other));
        }
        const points = l.points.map(p => P(...p));
        points.slice(1).forEach((p, i) => paths.push([points[i], p, !!l.spec.carry, l]));
      }
      // Only a zone's rim is an obstacle. Its interior still belongs to the lesson.
      for (const e of Object.values(now)) {
        if (e.type !== 'zone') continue;
        const w = (e.w ?? 8) / 2, d = (e.d ?? 6) / 2;
        const rim = e.ring ? outlines(e)[0] : [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, y]) => P(e.x + x, e.y + y, e.z));
        rims.push(rim);
        rim.forEach((p, i) => paths.push([p, rim[(i + 1) % rim.length], false, null]));
      }
      const expand = ([x, y, u, v], k) => [x - k, y - k, u + k, v + k];
      function distanceTo(x, y, a, b) {
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
        return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
      }
      // A conservative rounded rectangle for a pill with its shadow. Reject
      // the straight portions first, then test the four corner circles.
      function nearPill(r, a, b, gap) {
        const radius = 6, [l, t, u, v] = r;
        if (crosses([l + radius, t - gap, u - radius, v + gap], a, b) ||
            crosses([l - gap, t + radius, u + gap, v - radius], a, b)) return true;
        for (const x of [l + radius, u - radius]) for (const y of [t + radius, v - radius]) {
          if (distanceTo(x, y, a, b) < radius + gap) return true;
        }
        return false;
      }
      // A round badge fits between some parallel lines where its square
      // corners would touch. Keep extra room along paths that carry a dot.
      function free(r, badge) {
        const pad = expand(r, 5), trail = expand(r, 9);
        if (!within(frame, pad) || !within(frame, pad.slice(2)) || blocked.some(q => overlaps(pad, q))) return false;
        for (const [a, b, active] of paths) {
          if (badge) {
            if (distanceTo(r[0] + 10.5, r[1] + 11.25, a, b) < (active ? 21 : 17)) return false;
          } else if (crosses(active ? trail : pad, a, b) && nearPill(r, a, b, active ? 9 : 5)) return false;
        }
        return !polygons.some(q => inside(pad, q) || q.some((p, i) => crosses(pad, p, q[(i + 1) % q.length])));
      }
      const entries = marked.map(([l, g]) => {
        const [x, y, u, v] = box(g);
        const [mx, my, dx, dy] = along(l.points, .5);
        const w = (u - x) / 2, h = (v - y) / 2;
        const side = rims.map(q => inside([mx, my], q));
        const options = [], badge = !l.spec.label;
        // Keep the first open slot in each direction (every 7.5 degrees).
        // Distance is in scene units. Prefer the same zone, near the right line.
        const angle = Math.atan2(dy, dx) - Math.PI / 2;
        for (let i = 0; i < 48; i++) {
          const turn = i * Math.PI / 24;
          const ax = Math.cos(angle + turn), ay = Math.sin(angle + turn);
          for (let d = badge ? 21 : h + 10; d <= w + h + 76; d += 2) {
            const cx = mx + d * ax, cy = my + d * ay;
            const r = [cx - w, cy - h, cx + w, cy + h];
            if (!free(r, badge)) continue;
            // A label halfway between two neighbouring lines looks like it belongs
            // to either one. Prefer a place visibly closer to its own line.
            let mine = Infinity, other = Infinity;
            for (const [a, b, , owner] of paths) {
              if (!owner) continue;
              const distance = distanceTo(cx, cy, a, b);
              if (owner === l) mine = Math.min(mine, distance);
              else other = Math.min(other, distance);
            }
            const ambiguity = Math.max(0, mine + 9 - other);
            const outside = rims.some((q, i) => inside([cx, cy], q) !== side[i]);
            options.push({r, score: d + 3 * ambiguity + (outside ? 150 : 0) + 6 * Math.abs(Math.sin(turn)) + (ay > 0 ? 1 : 0)});
            break;
          }
        }
        options.sort((a, b) => a.score - b.score);
        return {key: l.key, g, x, y, options, cost: options[0]?.score ?? Infinity};
      });
      // Place the most constrained labels first. Try alternatives when two labels
      // would otherwise compete for the same gap along parallel lines.
      entries.sort((a, b) => a.options.length - b.options.length);
      // Bound work even when the full set cannot fit. Fall back to placing
      // individual names in the remaining space and flag any failures.
      let best = [], limit = Infinity, budget = 450;
      const choice = [];
      function search(i, cost) {
        if (cost >= limit || --budget < 0) return;
        if (i === entries.length) {
          best = choice.slice();
          limit = cost;
          return;
        }
        const entry = entries[i];
        for (const o of entry.options) {
          // Measure excess over the cheapest option. The sorted list and a
          // nonnegative remainder let us stop as soon as this path cannot win.
          const next = cost + (o.score - entry.cost);
          if (next >= limit || budget < 0) break;
          if (choice.some(q => overlaps(expand(o.r, 5), q.r))) continue;
          choice.push(o);
          search(i + 1, next);
          choice.pop();
        }
      }
      search(0, 0);
      for (const {key, g, x, y, options} of entries) {
        const place = best.shift() ?? options.find(o => blocked.every(q => !overlaps(expand(o.r, 5), q)));
        if (!place) {
          offsets.set(key, null);
          blocked.push(box(g));
          continue;
        }
        blocked.push(place.r);
        offsets.set(key, [place.r[0] - x, place.r[1] - y]);
      }
    }

    function startFlow(elapsed = null) {
      stopFlow();
      if (!stage.scene || (!wantsMotion() && elapsed == null)) return;
      const now = states();
      const carrying = [...stage.links.values()].filter(link => link.el.dataset.flow === 'active' && now[link.spec.from] && now[link.spec.to]);
      if (!carrying.length) return showResults(true);
      // A still opened with reduced motion keeps its original centred labels.
      // On explicit Play switch them once. Do not add a second motion effect.
      if (continuous && !showOffsets) {
        showOffsets = true;
        for (const l of carrying) positionName(l, l.el.querySelector('.cg-link-marks'));
      }
      const phases = [...new Set(carrying.map(link => link.spec.phase ?? 0))].sort((a, b) => a - b);
      for (const link of carrying) {
        // Follow the whole visible stroke, including short first segments.
        const path = link.el.firstElementChild;
        const {value, tone = 'amber'} = link.spec.carry;
        const pulse = continuous ? make('circle', {class: 'cg-pulse', 'data-link': link.key, opacity: 0,
          fill: 'none', stroke: tones[tone][1], 'stroke-width': 1.5}, stage.layers.dots) : null;
        const el = make('g', {class: 'cg-dot', 'data-link': link.key, opacity: 0}, stage.layers.dots);
        if (continuous) {
          const fill = tone === 'green' ? palette.green[1][0] : tone === 'amber' ? palette.orange[1][0] : tones[tone][0];
          make('circle', {class: 'cg-dot-core', r: 5, fill, stroke: INK, 'stroke-width': 1.5}, el);
        } else {
          const width = Math.max(22, textWidth(value, 12, 800) + 12);
          make('rect', {x: -width / 2, y: -11, width, height: 22, rx: 11, fill: tones[tone][0], stroke: INK, 'stroke-width': 1.2}, el);
          make('text', {y: 4.3, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: INK}, el).textContent = say(value);
        }
        const from = phases.indexOf(link.spec.phase ?? 0) * (timing.travel + timing.gap);
        flow.dots.push({el, pulse, path, key: link.key, value: say(value), fill: el.firstElementChild.getAttribute('fill'), owner: link.spec.to, length: path.getTotalLength(), from, to: from + timing.travel});
      }
      const arrive = (phases.length - 1) * (timing.travel + timing.gap) + timing.travel;
      const round = arrive + timing.rest;
      const start = stageTime(performance.now()) - (elapsed ?? 0) * 1000;
      let phaseShown = null;
      const paint = t => {
        flow.elapsed = t;
        // A destination stays covered until its last required input arrives. Other destinations can open earlier.
        const pending = continuous ? new Set() : targets(stage.scene);
        const received = new Set();
        const current = continuous ? flow.dots.filter(d => t >= d.from && t < d.to + .28) : [];
        if (phaseShown !== current[0]?.from) {
          phaseShown = current[0]?.from;
          showPayload(current);
        }
        for (const dot of flow.dots) {
          if (continuous) {
            if (t < dot.to) pending.add(dot.owner);
            else received.add(dot.key);
            paintPulse(dot, t);
          }
          const k = (t - dot.from) / (dot.to - dot.from);
          if (k < 0 || k > 1) { dot.el.setAttribute('opacity', 0); continue; }
          const point = dot.path.getPointAtLength(dot.length * ease.inOut(k));
          dot.el.setAttribute('transform', `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`);
          dot.el.setAttribute('opacity', 1);
        }
        showResults(t >= arrive, pending, received);
      };
      const step = timestamp => {
        if (clock.paused || flow.step !== step) return;
        paint(Math.max(0, stageTime(timestamp) - start) / 1000 % round);
        flow.frame = requestAnimationFrame(step);
      };
      flow.step = step;
      if (continuous) paint(elapsed ?? 0);
      if (!clock.paused) flow.frame = requestAnimationFrame(step);
    }
    function syncFlow() {
      if (continuous) {
        const paused = !wantsMotion() || document.hidden;
        if (clock.paused === paused) return;
        clock.paused = paused;
        clock.last = null;
        drawing.dataset.flowPaused = String(paused);
        if (paused) {
          cancelAnimationFrame(frame);
          cancelAnimationFrame(flow.frame);
        } else if (stage.anim) frame = requestAnimationFrame(tick);
        else if (flow.step) flow.frame = requestAnimationFrame(flow.step);
        else startFlow();  // first Play from a static reduced-motion view
        return;
      }
      if (stage.anim) return;
      if (wantsMotion()) startFlow();
      else stopFlow();
    }

    // A scene's memo: one short line in the panel's bottom-right corner, outside the scene (it does not move
    // with it). The top-left corner belongs to the chip row and the top-right to the replay and motion buttons.
    // Where the memo stands (bottom right of the panel), from its words.
    function memoBox(lines) {
      if (!lines) return null;
      if (lines.title) {
        const rows = lines.lines ?? [];
        const width = Math.max(textWidth(lines.title, 12, 700), ...rows.map(row => textWidth(row, 13, 650))) + 28;
        const height = 16 + 18 + rows.length * 19 + 4;
        return {x: viewWidth - width - 14, y: viewHeight - height - 16, width, height};
      }
      const width = textWidth(lines, 13, 750) + 26, height = 30;
      return {x: viewWidth - width - 14, y: viewHeight - height - 16, width, height};
    }
    function showMemo(lines) {
      let note = drawing.querySelector(':scope > .cg-memo');
      if (!lines) { note?.classList.remove('is-on'); return; }
      note?.remove();
      note = make('g', {class: continuous ? 'cg-memo is-on' : 'cg-memo'}, drawing);
      if (lines.title) {
        // A calculation card (guide 4.6): a title, two or three lines of working, and the answer on the last line.
        const rows = lines.lines ?? [];
        const {x, y, width, height} = memoBox(lines);
        make('rect', {x, y: y + 2, width, height, rx: 9, fill: INK}, note);
        make('rect', {x, y, width, height, rx: 9, fill: '#fffdf8', stroke: INK, 'stroke-width': 1.2}, note);
        make('text', {x: x + 14, y: y + 22, 'text-anchor': 'start', 'font-size': 12, 'font-weight': 700, fill: '#5b6f66'}, note).textContent = say(lines.title);
        rows.forEach((row, i) => {
          const last = i === rows.length - 1;
          make('text', {x: x + 14, y: y + 44 + i * 19, 'text-anchor': 'start', 'font-size': 13, 'font-weight': last ? 800 : 600, fill: last ? '#0f5a52' : INK}, note).textContent = say(row);
        });
        if (!continuous) requestAnimationFrame(() => note.classList.add('is-on'));
        return;
      }
      const text = [].concat(lines).join(' ');
      const {x, y, width, height} = memoBox(lines);
      make('rect', {x, y: y + 2, width, height, rx: 9, fill: INK}, note);
      make('rect', {x, y, width, height, rx: 9, fill: '#fffdf8', stroke: INK, 'stroke-width': 1.2}, note);
      make('text', {x: x + width / 2, y: y + 19.5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 750, fill: '#0f5a52'}, note).textContent = text;
      if (!continuous) requestAnimationFrame(() => note.classList.add('is-on'));
    }

    // ---- Going to a scene ----
    // Compare objects by name, schedule the tweens, start the frame loop. `instant` puts the scene in place at once
    // (the first step, a resize, reduced motion, and the start of a replay).
    // steadyCamera: true holds the camera still over a run of steps that show the same objects (zones left out): it
    // frames them all at once, so a step that only adds a zone round them or a name does not slide the scene
    // (computing-basics requests 93 and 130, client-server and networks). Off by default.
    let steady = null;
    function steadyFrame(index) {
      if (!steadyCamera || index == null) return null;
      if (steady?.height !== viewHeight) steady = {height: viewHeight, boxes: new Map()};
      if (steady.boxes.has(index)) return steady.boxes.get(index);
      const scenes = steps.map(step => sceneOf(step, {hide: [], changed: []}));
      const cast = s => Object.entries(s.ents).filter(([, e]) => e.type !== 'zone').map(([key]) => key).sort().join();
      let first = index, last = index;
      while (first > 0 && cast(scenes[first - 1]) === cast(scenes[index])) first--;
      while (last < scenes.length - 1 && cast(scenes[last + 1]) === cast(scenes[index])) last++;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = first; i <= last; i++) {
        const b = measure(scenes[i]);
        x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
      }
      const frame = {x: x0, y: y0, width: x1 - x0, height: y1 - y0};
      for (let i = first; i <= last; i++) steady.boxes.set(i, frame);
      return frame;
    }
    function goTo(scene, {instant = false, index = null, reflow = false, replaying = false} = {}) {
      const elapsed = reflow ? flow.elapsed : null;
      if (!reflow) finish(true);
      stopFlow();
      const L = layers();
      const scale = stepScale();
      stage.order = numbers ? phaseOrder(scene.links, scene.orderFrom ?? 1) : new Map();
      // Reuse the target scene already being measured. Avoid a synchronous
      // layout pass per animation frame and use the same offsets on Replay.
      const plan = continuous && Object.values(scene.links).some(l => l.carry) ? {links: [], bodies: []} : null;
      const parts = [], box = measure(scene, parts, plan);
      const frame = steadyFrame(index);
      const camera = keepClear(cameraFor(frame ?? box, scale, frame || instant ? null : stage.camera), box, parts, scene);
      if (continuous) {
        offsets.clear();
        if (plan) {
          try { clearTrails(plan, scene, camera); }
          finally { plan.probe.remove(); }
        }
        showOffsets = wantsMotion() || elapsed != null || !!stage.anim;
        if (!reflow) for (const link of stage.links.values()) link.before = link.offset;
      }
      const target = scene.ents;
      if (reflow && stage.anim) {
        // Changing language or panel size mid-transition must not advance to the first hop.
        stage.anim.camera.to = camera;
        for (const [key, entity] of stage.ents) {
          if (entity.tween?.to && target[key]) Object.assign(entity.tween.to, target[key]);
        }
        renderLinks();
        showMemo(scene.memo);
        if (stage.anim.waitingMemo) {
          const note = drawing.querySelector(':scope > .cg-memo');
          note?.classList.remove('is-on');
          stage.anim.waitingMemo = note;
        }
        return;
      }
      const timestamp = performance.now(), now = stageTime(timestamp);
      const differs = (a, b) => signature(a) !== signature(b) || Math.abs(a.x - b.x) > 1e-6 || Math.abs(a.y - b.y) > 1e-6 || Math.abs((a.z ?? 0) - (b.z ?? 0)) > 1e-6;
      const leaving = [...stage.ents.keys()].filter(key => !target[key]);
      const moving = Object.keys(target).filter(key => stage.ents.has(key) && differs(stage.ents.get(key).cur, target[key]));
      const entering = Object.keys(target).filter(key => !stage.ents.has(key)).sort((a, b) => depth(target[a]) - depth(target[b]));
      // An existing board in a comparison shows the new step's facts as soon
      // as its chips do. Only interpolate its position. Carried values must
      // still wait for delivery, and the legacy player keeps its timing.
      // An explicit replay starts from the preceding board so the change is visible.
      const showCurrent = continuous && !replaying && !Object.values(scene.links).some(link => link.carry);
      const moveAt = leaving.length ? TIME.exit * .55 : 0;
      const enterAt = moving.length ? moveAt + TIME.move * .75 : leaving.length ? TIME.exit * .7 : 0;
      const settledAt = {};
      let end = 0;
      for (const key of leaving) {
        const entity = stage.ents.get(key);
        entity.tween = {from: {...entity.cur}, to: {...entity.cur, opacity: 0, lift: 22}, start: now, delay: 0, dur: TIME.exit, ease: ease.inOut, remove: true};
        end = Math.max(end, TIME.exit);
      }
      for (const key of Object.keys(target)) {
        if (!stage.ents.has(key)) continue;
        const entity = stage.ents.get(key);
        if (moving.includes(key)) {
          // Keep each object’s travel and any exit delay independent of its content.
          entity.tween = {showCurrent, from: {...entity.cur, opacity: 1, lift: 0}, to: {...target[key], opacity: 1, lift: 0}, start: now, delay: moveAt, dur: TIME.move, ease: ease.inOut};
          settledAt[key] = moveAt + TIME.move;
          end = Math.max(end, settledAt[key]);
        } else settledAt[key] = 0;
      }
      // Enter inside the visible part of the floor. The new corner labels and
      // controls are already present while the camera is still moving.
      const inset = continuous && !instant && entering.length ? cornerBoxes(scene) : [];
      const cameraAt = leaving.length ? TIME.exit * .4 : 0;
      function arrival(key, start, lift) {
        if (!continuous || instant) return {start, lift};
        const rect = parts.find(p => p.key === key);
        if (!rect) return {start, lift};
        const prev = stage.camera ?? camera;
        // ease.back briefly carries the object below its final position.
        // The maximum occurs where the cubic's derivative vanishes.
        const overshoot = ease.back(1 - 2 * 1.35 / (3 * 2.35)) - 1;
        const clear = (c, rise) => {
          const l = c.x + rect.x * c.scale, r = l + rect.width * c.scale;
          const top = c.y + (rect.y - rise) * c.scale;
          const b = c.y + (rect.y + rect.height + rise * overshoot) * c.scale;
          return l >= 2 && r <= viewWidth - 2 && top >= 2 && b <= viewHeight - 2 &&
            !inset.some(k => l < k.r + 2 && r > k.l - 2 && top < k.b + 2 && b > k.t - 2);
        };
        // Find a clear stretch of the camera path, without delaying the
        // whole group until the camera stops. Keep the original stagger.
        let allowed = [lift, Math.min(lift, 16), 0].filter(h => clear(camera, h));
        if (!allowed.length) allowed = [0];
        for (let when = cameraAt + TIME.move; when > start; ) {
          const last = when;
          when = Math.max(start, when - 40);
          const t = ease.inOut(clamp01((when - cameraAt) / TIME.move));
          const c = {x: lerp(prev.x, camera.x, t), y: lerp(prev.y, camera.y, t), scale: lerp(prev.scale, camera.scale, t)};
          const choice = allowed.filter(h => clear(c, h));
          if (!choice.length) return {start: last, lift: allowed[0]};
          allowed = choice;
        }
        return {start, lift: allowed[0]};
      }
      entering.forEach((key, i) => {
        const {start: delay, lift} = arrival(key, enterAt + i * TIME.stagger, type(target[key]).overlay ? 14 : 120);
        const from = {...target[key], opacity: 0, lift};
        const entity = addEntity(key, from);
        entity.tween = {from, to: {...target[key], opacity: 1, lift: 0}, start: now, delay, dur: TIME.enter, ease: ease.out, liftEase: ease.back};
        settledAt[key] = delay + TIME.enter * .8;
        end = Math.max(end, delay + TIME.enter);
      });
      for (const [key, link] of stage.links) {
        if (!scene.links[key]) link.tween = {key: 'opacity', from: link.opacity, to: 0, start: now, delay: 0, dur: TIME.linkOut, remove: true};
      }
      let order = 0;
      for (const [key, spec] of Object.entries(scene.links)) {
        if (stage.links.has(key)) {
          stage.links.get(key).spec = spec;
          continue;
        }
        const link = {key, spec, el: make('g', {class: 'cg-link', 'data-key': key}, L.links), draw: 0, opacity: 1, tween: null};
        stage.links.set(key, link);
        const delay = Math.max(settledAt[spec.from] ?? 0, settledAt[spec.to] ?? 0, moveAt + (moving.length ? TIME.move * .6 : 0)) + 60 + order++ * 90;
        link.tween = {key: 'draw', from: 0, to: 1, start: now, delay, dur: TIME.draw};
        end = Math.max(end, delay + TIME.draw);
      }
      end = Math.max(end, cameraAt + TIME.move);
      stage.scene = scene;
      stage.anim = {camera: {from: stage.camera ?? camera, to: camera, delay: cameraAt, dur: TIME.move}, start: now, end: now + end, elapsed};
      showMemo(scene.memo);
      // Keep a new note off the objects as the camera moves into place.
      // The underlying fact remains visible on the board.
      if (continuous && !instant && scene.memo) {
        const memo = memoBox(scene.memo);
        const prev = stage.camera ?? camera;
        for (const entity of stage.ents.values()) {
          if (entity.cur.opacity === 0 || entity.cur.type === 'zone') continue;
          const b = entity.el.getBBox();
          const {x = 0, y = 0, z = 0} = entity.cur;
          const [X, Y] = P(x, y, z);
          if (prev.x + (X + b.x + b.width) * prev.scale > memo.x - 2 &&
              prev.y + (Y + b.y + b.height) * prev.scale > memo.y - 2) {
            const note = drawing.querySelector(':scope > .cg-memo');
            note.classList.remove('is-on');
            stage.anim.waitingMemo = note;
            break;
          }
        }
      }
      if (instant) finish();
      else tick(timestamp);
    }
    // End every tween at its target (skipping the rest of the transition); unless `quiet`, the scene settles.
    function finish(quiet = false) {
      const anim = stage.anim;
      if (!anim) return;
      for (const [key, entity] of [...stage.ents]) {
        if (!entity.tween) continue;
        if (entity.tween.remove) {
          entity.el.remove();
          stage.ents.delete(key);
        } else {
          entity.cur = entity.tween.to;
          entity.tween = null;
          renderEntity(entity);
        }
      }
      for (const [key, link] of [...stage.links]) {
        if (!link.tween) continue;
        if (link.tween.remove) {
          link.el.remove();
          stage.links.delete(key);
        } else {
          link[link.tween.key] = link.tween.to;
          link.tween = null;
        }
      }
      if (continuous) anim.names = 1;
      setCameraTo(anim.camera.to);
      sortDepth();
      renderLinks();
      stage.anim = null;
      if (!quiet) settle(anim);
    }
    let frame = 0;
    function tick(timestamp) {
      cancelAnimationFrame(frame);
      const anim = stage.anim;
      if (!anim || clock.paused) return;
      const now = stageTime(timestamp);
      const c = anim.camera, k = ease.inOut(clamp01((now - anim.start - c.delay) / c.dur));
      setCameraTo({x: lerp(c.from.x, c.to.x, k), y: lerp(c.from.y, c.to.y, k), scale: lerp(c.from.scale, c.to.scale, k)});
      let moved = false;
      for (const [key, entity] of [...stage.ents]) {
        const tween = entity.tween;
        if (!tween) continue;
        const raw = (now - tween.start - tween.delay) / tween.dur;
        if (raw < 0 && !tween.showCurrent) continue;
        const t = clamp01(raw), e = tween.ease(t);
        const state = tween.remove || tween.showCurrent || t >= .5 ? {...tween.to} : {...tween.from};
        for (const name of ['x', 'y', 'z', 'opacity', 'lift']) {
          const a = tween.from[name] ?? 0, b = tween.to[name] ?? 0;
          state[name] = lerp(a, b, name === 'lift' && tween.liftEase ? tween.liftEase(t) : e);
        }
        // A zone is a boundary around its members. Switching its size at the
        // old center can put the new boundary outside the drawing or over
        // unrelated members. Switch the extent and center together.
        if (continuous && state.type === 'zone' &&
            (tween.from.w !== tween.to.w || tween.from.d !== tween.to.d)) {
          const extent = tween.showCurrent || t >= .5 ? tween.to : tween.from;
          state.x = extent.x;
          state.y = extent.y;
        }
        entity.cur = state;
        renderEntity(entity);
        moved = true;
        if (t >= 1) {
          if (tween.remove) {
            entity.el.remove();
            stage.ents.delete(key);
          } else {
            entity.cur = tween.to;
            entity.tween = null;
            renderEntity(entity);
          }
        }
      }
      for (const [key, link] of [...stage.links]) {
        const tween = link.tween;
        if (!tween) continue;
        const t = clamp01((now - tween.start - tween.delay) / tween.dur);
        link[tween.key] = lerp(tween.from, tween.to, ease.inOut(t));
        if (t >= 1) {
          if (tween.remove) {
            link.el.remove();
            stage.links.delete(key);
          } else link.tween = null;
        }
      }
      if (moved) sortDepth();
      if (continuous) anim.names = ease.inOut(clamp01((now - anim.start) / 220));
      renderLinks();
      if (continuous) showResults(false, targets(stage.scene));
      if (now >= anim.end) {
        stage.anim = null;
        renderLinks();
        settle(anim);
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    // The scene has settled: the values start to flow.
    function settle(anim) {
      anim.waitingMemo?.classList.add('is-on');
      if (continuous && anim.elapsed == null && !wantsMotion()) return showResults(true);
      startFlow(anim.elapsed);
    }

    // ---- What the lesson calls ----
    let last = null;
    // The lesson frame calls the lesson's drawFigure for every step; the lesson passes it on to this.
    function draw(index, {hide = [], changed = []} = {}) {
      const previous = last;
      last = [index, {hide, changed}];
      defs(viewport);
      const box = viewport.getBoundingClientRect();
      const height = box.width && box.height ? Math.round(viewWidth * box.height / box.width) : null;
      const resized = height && height !== viewHeight;
      if (resized) {
        // The figure's frame takes the panel's shape, so the scene can use the whole panel.
        viewHeight = height;
        sceneScale = null;
        stage.camera = null;
        onResize?.(height);
      }
      layers();
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Reflow on the same step preserves the current transition or hop, including while paused.
      // A different step, opened while stopped, shows its own completed still.
      const scene = sceneOf(steps[index], {hide, changed});
      const reflow = continuous && index === stage.index && previous &&
        JSON.stringify(previous[1]) === JSON.stringify(last[1]);
      const play = wantsMotion();
      showResults(!play && !(reflow && (stage.anim || flow.step)), targets(scene));
      const instant = !previous || resized || still || stage.ents.size === 0 || reflow || (continuous && !play);
      goTo(scene, {instant, index, reflow});
      stage.index = index;
    }
    // Replay this step: back to the previous step's scene at once, then the transition into this one again.
    function replay() {
      if (!last) return;
      const [index, options] = last;
      const restart = sceneOf(steps[index], options);
      if (continuous && Object.values(restart.links ?? {}).some(link => link.carry)) {
        // Replay from this step's source. On a static step replay the actual scene transition below.
        if (!wantsMotion()) document.querySelector('.lesson-play')?.click();
        const scene = sceneOf(steps[index], options);
        showResults(!wantsMotion(), targets(scene));
        goTo(scene, {instant: true, index});
        return;
      }
      if (continuous && !wantsMotion() && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        document.querySelector('.lesson-play')?.click();
      stopFlow();
      if (index > 0) goTo(sceneOf(steps[index - 1], {hide: [], changed: []}), {instant: true, index: index - 1});
      else {
        finish(true);
        for (const entity of stage.ents.values()) entity.el.remove();
        for (const link of stage.links.values()) link.el.remove();
        stage.ents.clear();
        stage.links.clear();
      }
      const scene = sceneOf(steps[index], options);
      showResults(!wantsMotion(), targets(scene));
      goTo(scene, {index, instant: !wantsMotion(), replaying: true});
    }
    // Words change with the language (and the translator is ready only once the page has loaded): draw every
    // object again in place, with the words the reader sees.
    function redrawWords() {
      for (const entity of stage.ents.values()) { entity.sig = null; renderEntity(entity); }
      if (continuous) steady = null;
      if (last) { sceneScale = null; zoneFit = null; stage.camera = null; draw(...last); }
    }
    addEventListener('DOMContentLoaded', () => {
      const toggle = document.querySelector('.lesson-play');
      if (toggle) new MutationObserver(syncFlow).observe(toggle, {attributes: true, attributeFilter: ['aria-pressed']});
      if (continuous) {
        document.addEventListener('visibilitychange', syncFlow);
        syncFlow();
      }
      // '새로고침' beside the motion button: watch this step's change again. Also the R key.
      const button = Object.assign(document.createElement('button'), {type: 'button', className: 'lesson-replay', title: '이 단계의 변화 다시 보기 (R)'});
      button.append(Object.assign(document.createElement('span'), {className: 'lesson-replay-icon', textContent: '↺'}), Object.assign(document.createElement('span'), {textContent: '새로고침'}));
      button.addEventListener('click', replay);
      // The lesson frame builds the tools corner in its own load handler, which runs after this one.
      requestAnimationFrame(() => {
        // The lesson shell first identifies the stage by its only SVG child.
        if (legend) { viewport.after(legend); placeLegend(); }
        (document.querySelector('.stage-tools') ?? document.querySelector('.view-controls')?.parentElement)?.prepend(button);
        // The camera keeps the scene clear of the chip row and the buttons (cornerBoxes), measured when it places a step.
        // This button widens the buttons after the first step is placed, and the chips may change with the font, so a
        // camera placed before kept clear of a smaller box: check-stage gave a different figure from run to run (math
        // request 145, 13.1 sampling-bias). Place the camera again when either box changes size.
        const sizes = new Map();
        const corners = new ResizeObserver(entries => {
          let changed = !!sceneScale && sceneScale.tools !== toolsSize();
          for (const entry of entries) {
            const size = `${Math.round(entry.contentRect.width)}x${Math.round(entry.contentRect.height)}`;
            if (sizes.has(entry.target) && sizes.get(entry.target) !== size) changed = true;
            sizes.set(entry.target, size);
          }
          if (changed && last) { stage.camera = null; draw(...last); }
        });
        for (const el of [document.querySelector('.stage-tools'), document.querySelector('.step-chips')]) if (el) corners.observe(el);
      });
      addEventListener('keydown', event => {
        if (event.repeat || (event.key !== 'r' && event.key !== 'R')) return;
        if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input, textarea, select, [contenteditable]')) return;
        event.preventDefault();
        replay();
      });
      // The figure is first drawn before the translator is there. A lesson that measures its words in both languages
      // (bothLanguages) must be drawn again once it is, in Korean too: opened a second time, with the font already
      // cached, the font's own redraw below came before the translator, and plates kept their Korean-only width and a
      // name moved from its plate onto its box (linux/process-hunt, 2026-12-25).
      if (bothLanguages || window.courseI18n?.lang === 'en') redrawWords();
      syncFlow();
    });
    addEventListener('course:lang', redrawWords);
    // The page font may arrive after the first drawing: measure and draw the words again in it.
    document.fonts?.load(`700 13px ${FAMILY}`).then(faces => { if (faces.length) redrawWords(); });
    // When the panel changes shape (the window is resized), take its new shape and draw again.
    new ResizeObserver(() => {
      const box = viewport.getBoundingClientRect();
      if (last && box.width && Math.abs(Math.round(viewWidth * box.height / box.width) - viewHeight) > 2) draw(...last);
    }).observe(viewport);

    window.drawFigure = draw;
    return {draw, replay, get index() { return stage.index; }};
  }

  const Stage = {create, nameTone, make, P, plus, block, boxOutline, faceMatrix, topMatrix, icon, pill, orderMark, result, until, palette, tones, say, textWidth, forms,
    vertical, place, INK, GLASS, GAP, TIME, page: null};
  return Stage;
})();
