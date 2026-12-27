// Objects shared by stage lessons (guide: docs/stage-lesson-guide.md, 7절). A lesson picks the ones it needs:
//   const {keyboard, computer, screen} = Stage.objects;
//   Stage.create({steps: lesson.steps, scene: sceneOf, types: {keyboard, computer, screen}});
// Every object a lesson uses is here; a lesson never draws its own (docs/stage-objects.md).
// One drawing per object, so the same thing looks the same in every lesson. Changing a shape here changes every
// lesson that uses it: say so before you do, and check those lessons again.
// What each object reads from its scene entry (besides type, x, y) is listed above it.
Stage.objects = (() => {
  const {P, plus, block, pill, faceMatrix, topMatrix, icon, boxOutline, make, INK, orderMark} = Stage;
  // Where cell i of a switch row of n cells stands along y, in floor units from the row's middle: 2.3 apart, with a
  // small gap between groups of four counted from the right (the 1 end), as bytes are written ('0000 1001').
  const switchSlot = (i, n = 8) => (i - (n - 1) / 2) * 2.3 + ((Math.ceil(n / 4) - 1) / 2 - Math.floor((n - 1 - i) / 4)) * .5;
  const LAYER_STEP = 174;
  // Sizes in floor units (heights in screen units), for lessons that place labels beside these objects.
  // switches: the board (w, h), a switch on it (key: x across the board, w, d, h), where the place values are printed
  // across the board (print), slot(i, n) as above and length(n), the board's length along y (from the first switch's
  // outer side to the last one's, and .6 more at each end).
  // keyboard: the board (w, d, h), the key pitch across (key, floor units per key unit) and between rows (row), a key's
  // height on the board (cap). person: step, how far apart two people stand along x or y so their name plates keep
  // clear of each other (a plate is 23 tall; 4 units put the next plate 28 higher on the screen).
  const size = {keyboard: {w: 10.9, d: 6.3, h: 6, key: 1.38, row: 1.45, cap: 5}, photo: {half: 2.1},
    // stack: a slots-stack's footprint (w, d) and z(i), the height of cell i's middle (a height line ends there).
    stack: {w: 7, d: 3.6, z: i => STACK.base + STACK.pitch * i + (STACK.pitch - 4) / 2}, computer: {half: 2.3, h: 44}, screen: {stand: 1.1},
    person: {base: 1.8, h: 52, step: 4},
    switches: {w: 5.6, h: 10, key: {x: -1.4, w: 2.2, d: 2, h: 12}, print: 1.4, slot: switchSlot,
      length: (n = 8) => switchSlot(n - 1, n) - switchSlot(0, n) + 2 + 1.2},
    box: {w: 2.8, h: 40},
    // tablet: the slab (w floor units across, d thick, h screen units tall, its top lean floor units back) and the stand
    // behind it, which reaches the floor leg units behind the slab's foot.
    tablet: {w: 3.6, d: .32, h: 64, lean: 1.05, leg: 3},
    router: {w: 5, d: 3.4, h: 15, antenna: 41},
    // printer: the body (w, d, h), the paper tray leaning back from its top (feed: how high it rises) and the output
    // tray sticking out of its front (out: how far, floor units).
    printer: {w: 5.4, d: 3.8, h: 20, feed: 28, out: 1.7},
    // layer: a plate (w along x, d along y, h tall); step: the height from one layer of a stack to the next; z(i): the
    // height of the i-th layer from the bottom. On the screen a plate's top reaches 14 d (118) above its back corner, so
    // two stacked plates stand step - h - 118 = 32 apart (29 across their slanted edges): about 25 px in a stack of three
    // at a lesson's size (786 by 562), over the 20 px every two objects keep (check-measure gap_min). h holds two lines
    // at one corner 15 apart, 14 px on the screen, over the 12 px two line ends keep (Stage.vertical: enter .82,
    // leave .18).
    // d 8.4 (2026-12-09): the top is a band 14 d tall across x, so a level two-line plate fits while its height, half
    // its width and the room come to 14 d. At 7.2 (101) the Korean 'Operating system' plate (129 by 40) ran 3 px over
    // the top's corners unseen and the English one (184) far over; 8.4 (118) holds 149. A deeper plate makes a stack of
    // three taller than a small screen holds at 11.5 px text (d 11: 10.5 px), so a longer plate is shortened instead.
    layer: {w: 12, d: 8.4, h: 24, step: LAYER_STEP, z: i => i * LAYER_STEP},
    // node: a disc of radius r floor units (42 by 21 on the screen), as low as a coin (h), so it reads as the circle of
    // a textbook graph and not as a cylinder (a database, a disk).
    node: {r: 1.06, h: 3},
    // A screen turned to face the reader: its glass (w, h), the frame round it, the height of the neck under it, and its
    // foot (half its depth, its height, the neck's width), all in screen units. The foot's width follows the frame's.
    facing: {w: 340, h: 190, bezel: 9, rim: 6, neck: 26, foot: {depth: 11, h: 5, neck: 10}}};

  // Person colours (block faces, like Stage.palette). Registered here, before any figure is drawn, as palette
  // 'person-<key>'. The Korean name is for a lesson that labels the colours.
  const personColors = {
    indigo:   {name: '남보라', faces: [['#b9c3ea', '#9eaadf'], ['#8f9cd6', '#6f7ec2']]},
    teal:     {name: '청록',   faces: [['#a9e0d6', '#8ad2c5'], ['#5fb8a8', '#3f9b8c']]},
    apricot:  {name: '살구',   faces: [['#ffd9b8', '#fcc795'], ['#f5ad72', '#e8915a']]},
    sky:      {name: '하늘',   faces: [['#c9e3f7', '#b0d4f1'], ['#8dbde6', '#6aa3d6']]},
    charcoal: {name: '차콜',   faces: [['#8a9893', '#77857f'], ['#66736e', '#525e59']]},
    green:    {name: '초록',   faces: [['#cfe9bf', '#b9dea4'], ['#98cb7d', '#7bb762']]},
  };
  for (const [key, {faces}] of Object.entries(personColors)) Stage.palette['person-' + key] = faces;
  // Random picks, for drafts and samples. Call once (at the top of the lesson script), not inside sceneOf: the
  // scene is drawn again on every step, so a pick made there would change the person's colour from step to step.
  const randomPersonColor = () => { const keys = Object.keys(personColors); return keys[Math.floor(Math.random() * keys.length)]; };
  function pickPersonColors(n) {
    const keys = Object.keys(personColors);
    for (let i = keys.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [keys[i], keys[j]] = [keys[j], keys[i]]; }
    return Array.from({length: n}, (_, i) => keys[i % keys.length]);
  }
  // Paper and cards keep their thickness, shading and floor shadow. The front panel
  // and all its contents face the reader, including the rules between table rows.
  // w is the board's width on the screen; one floor unit along x is 14 screen units, so the board is w / 14 units long.
  // The templates use their own face colours. A physical object such as a keyboard keeps its materials.
  Stage.palette.paper = [['#ffffff', '#d0f2e9'], ['#ffffff', '#f6fcfa']];
  Stage.palette.tripBlue = [['#e6f2ff', '#d3e5f9'], ['#adcef3', '#8cb7e6']];
  Stage.palette.tripBase = [['#edfaf6', '#d0f2e9'], ['#8ae5d0', '#72ccb8']];
  Stage.palette.tripKey = [['#ffffff', '#f6fbff'], ['#d3e5f9', '#adcef3']];
  Stage.palette.tripOn = [['#dff2d8', '#b7e9a3'], ['#b7e9a3', '#9dd387']];
  Stage.palette.tripCard = [['#f5f2ff', '#cfc0f5'], ['#ffffff', '#efebfc']];
  // A recessed join just above the bottom face. Keep the footprint and the link anchors unchanged.
  function rimBlock(g, x, y, options) {
    const shape = block(g, x, y, options), {w, d, h, z = 0} = options;
    const [cx, cy] = P(x + w / 2, y - d / 2, z + Math.min(h * .3, 5));
    const l = w * 14 - 4, r = d * 14 - 4;
    const line = `M${-l} ${-l / 2} L-4 -2 Q0 0 4 -2 L${r} ${-r / 2}`;
    const panel = make('g', {transform: `translate(${cx} ${cy})`}, shape.group);
    for (const [dy, stroke, opacity] of [[0, '#1e534b', .42], [1.3, '#fff', .7]]) {
      make('path', {d: line, transform: `translate(0 ${dy})`, stroke, opacity, fill: 'none', 'stroke-width': 1.2, 'stroke-linecap': 'round'}, panel);
    }
    return shape;
  }
  // field: a table row's height. 31 (was 27) so a cell's words keep about 7 px to the rules over and under them on
  // the slanted face (final review of programming/loop-termination F 2~8: '참' met a row's rule).
  const SHEET = {title: 30, row: 24, field: 31, pad: 10, depth: .5, cellPad: 10, edge: 3, picture: 64};
  // A table on a board along x leans with it: a word half a board to the right stands a quarter of the board lower, more
  // than a row (blind gate of 2026-12-02: the header '물' read as a row below '시간'). Upright the board keeps its lines,
  // so a table is laid out with each of its rows as a column: the header runs down the left column and each row of the
  // data stands in a column of its own, so the words that belong together stand one over the other, and a value's
  // header is level with it along the board (a table read across, as in a textbook's table of two quantities).
  // A disc with its name on top (node.inside) is this much wider, so a four-letter name keeps 4 to its edge.
  const NODE_NAMED = 1.1;
  // The states of a graph's node (node.state).
  const NODE_STATE = {marked: {top: '#dff2d8', side: '#9dd387', ink: '#24521c'}, failed: {top: '#fcd7d5', side: '#f79494', ink: '#8c2420'}, dropped: {top: '#e9ece7', side: '#cdd3cc', ink: '#55625d'}};
  const isTable = e => Array.isArray(e.rows?.[0]) || Boolean(e.head);
  function tableColumns(e) {
    const columns = [];
    if (e.head) columns.push({cells: e.head, head: true});
    (e.rows ?? []).forEach((row, i) => columns.push({cells: [].concat(row), record: i}));
    for (const c of columns) c.width = Math.max(...c.cells.map(t => Stage.textWidth(String(t), c.head ? 13.5 : 14.5, c.head ? 800 : 750))) + SHEET.cellPad * 2;
    return columns;
  }
  // The board's width and height: a table as wide as its columns (or w, when wider: the room left goes to the columns
  // evenly); lines w wide (124 by default).
  // topPad: true puts this much room over the first line of words, in place of an empty first line that spread too far
  // (a first line 6 px from the top edge read as touching it, computing-basics request 128, data-cleaning).
  const SHEET_TOP_PAD = 10;
  // A square sample at a specified scale, independent of its resolution.
  function pictureHeight(e) {
    if (e.sampleSpan == null) return SHEET.picture;
    if (!Number.isInteger(e.sampleSpan) || e.sampleSpan < 1 || e.sampleSpan + 12 > (e.w ?? 124) ||
        !Array.isArray(e.picture) || !e.picture.length || e.picture.some(row => row.length !== e.picture.length))
      throw new Error('Stage.objects.sheet: sampleSpan requires a square picture that fits the sheet.');
    return e.sampleSpan + 12;
  }
  function sheetSize(e) {
    const top = e.title ? SHEET.title : 0;
    if (!isTable(e)) return {w: e.w ?? 124, h: top + (e.picture ? pictureHeight(e) : 0) + (e.topPad ? SHEET_TOP_PAD : 0) + (e.rows?.length ?? 0) * (SHEET.row + (e.rowGap ?? 0)) + SHEET.pad};
    const columns = tableColumns(e), fields = Math.max(...columns.map(c => c.cells.length));
    const need = columns.reduce((sum, c) => sum + c.width, 0) + SHEET.edge * 2;
    return {w: Math.max(e.w ?? 0, need), h: top + fields * SHEET.field + SHEET.pad, columns, fields, spare: Math.max(0, (e.w ?? 0) - need) / columns.length};
  }
  // One name for a board (guide 5.2: a title on it and a plate outside do not name it twice).
  function oneName(who, e, keys) {
    const given = keys.filter(k => e[k]);
    if (given.length > 1) throw new Error(`Stage.objects.${who}: ${given.join(' and ')} both name it (guide 5.2: name it once). Give it one of ${keys.join(', ')}.`);
  }
  // Cancel the floor projection's slope about the board centre. Keep the thickness,
  // shading and all marks together. Apply the same projection to line endpoints.
  function frontPanel(parent, dx) {
    return make('g', {class: 'cg-front-panel', transform: `matrix(1 -.5 0 1 0 ${dx / 2})`}, parent);
  }
  function panelOutline(e, width, height, dx, depth = SHEET.depth) {
    const x = e.x + dx / 14, cx = P(x, e.y)[0];
    return [boxOutline(x, e.y, width / 14, depth, height).map(([u, v]) => [u, v - (u - cx) / 2])];
  }
  function standingSheet(g, width, height, dx, card = false, color = null, later = false) {
    g = frontPanel(g, dx);
    const x = dx / 14, body = {w: width / 14, d: SHEET.depth, h: height, r: card ? 8 : 5}, plain = card ? 'tripCard' : 'paper';
    block(g, x, 0, {...body, color: later ? plain : color ?? plain});
    // later: the colour waits for the flowing value; the board stands in its plain colour until then.
    if (color && later) block(Stage.result(g), x, 0, {...body, color, shadow: false});
    // The face's own plane: (0, 0) is its middle, u runs across it and v down it, in screen units.
    const face = make('g', {class: 'cg-face', transform: faceMatrix(x, -SHEET.depth / 2, height / 2)}, g);
    // The face's area, unpainted: what the checks measure the writing's margins against.
    make('rect', {x: -width / 2, y: -height / 2, width, height, fill: 'none', class: 'cg-face-area'}, face);
    // A binding edge belongs to the board, outside its measured text area.
    if (width >= 45 && height >= 28) {
      make('rect', {x: -width / 2 + 2.4, y: -height / 2 + 5, width: 2.6, height: height - 10,
        rx: 1.3, fill: card ? '#bea8ef' : '#72ccb8'}, face);
    }
    return {face, words: face};
  }
  // Centre the complete title pill (including the icon) over the panel in either language.
  // icon: an icon's name drawn at the front of the plate (docs/stage-objects.md 2.1 T3), or alone on a round plate when
  // the board has no tab (its name is under its foot).
  // tone: a pill tone; given none, teal when the tab is one of the lesson's terms and paper otherwise (guide 5.3).
  // line (a sheet's tabLine, linux/fstab round 2 J): the line of the file as it is really written, on a paper plate of its own between the
  // tab and the board, for a sheet that spreads one line's fields over its rows. Left out, as before.
  function sheetTag(g, width, height, dx, text, tone, iconName, who = 'sheet', line) {
    tone = Stage.tones[tone] ? tone : Stage.nameTone(text);
    const [cx, cy] = P(dx / 14, 0, height);
    let edge = cy - 7 * SHEET.depth;
    if (line) { pill(g, cx, edge - 19.5, line, {size: 14.5}); edge -= 35; }
    if (iconName) return iconPill(g, cx, edge - 8 - (text ? 11.5 : 13.5), text, iconName, who, {tone, size: 14.5});
    pill(g, cx, edge - 19.5, text, {tone, size: 14.5});
  }
  // A word at (u, v) on a face (anchor: where u is on the word, its middle by default).
  const faceText = (sheet, holder, u, v, text, size, weight, fill, anchor = 'middle') => {
    make('text', {x: u.toFixed(1), y: v.toFixed(1), 'text-anchor': anchor, 'font-size': size, 'font-weight': weight, fill}, holder).textContent = text;
  };
  // A locked card's big padlock on its face, left of its value (a ciphertext, D8; docs/stage-objects.md 2.3). scale: the
  // padlock's (a 26 box), gap: between it and the words. A card's own icon stands only at the front of its tab: on the
  // face, a big icon beside the value read as one more letter of it (a letter card's T beside 'A' read 'T A', 2026-12-04).
  const CARD_ICON = {scale: 1.25, gap: 8};
  const cardIcon = e => e.locked ? 'lock' : null;
  const cardIconRoom = e => cardIcon(e) ? 26 * CARD_ICON.scale + CARD_ICON.gap : 0;
  // The width of the words under the value's middle: the value, and, beside an icon, the caption as well (it stands
  // under the value, off the card's middle, so it is measured; with no icon it is centred and left out as before).
  const cardWords = e => Math.max(Stage.textWidth(e.value ?? '', 24, 850), cardIcon(e) && e.caption ? Stage.textWidth(e.caption, 13.5, 700) : 0);
  // A card is as wide as its value needs (and its icon), at least 96, with room on both sides of the number.
  const cardWidth = e => e.w ?? (e.headers ? packetWidth(e) : Math.max(96, cardWords(e) + cardIconRoom(e) + 32, e.head ? Stage.textWidth(e.head, 13.5, 800) + 32 : 0));
  // A card with a header cell (head, D22) is that much taller.
  const CARD_HEAD = 28;
  const cardHeight = e => e.headers ? packetHeight(e) : e.head ? 66 + CARD_HEAD : 66;
  // A packet card may contain additional header cards (D22). Its size leaves the written headers,
  // the payload and a locked card's padlock at the same size as they have on ordinary cards.
  const PACKET_ROW = 34;
  const packetWidth = e => Math.max(106, cardWords(e) + cardIconRoom(e) + 32,
    ...[e.head, ...e.headers].map((head, i) => Stage.textWidth(head, 15, 800) + 43 + i * 20 + cardIconRoom(e)));
  const packetHeight = e => 66 + PACKET_ROW * (e.headers.length + 1);
  function drawPacket(g, e, w, h, dx) {
    if (!e.head || !e.headers.length || e.headers.length > 3 || e.headers.some(head => !head))
      throw new Error('Stage.objects.card: use head and 1 to 3 inner header labels.');
    const board = standingSheet(g, w, h, dx);
    const headers = [e.head, ...e.headers];
    const y0 = -h / 2 + 7;
    headers.forEach((head, i) => {
      const x = -w / 2 + 7 + i * 10, y = y0 + i * PACKET_ROW;
      const width = -2 * x;
      make('rect', {x, y, width, height: h / 2 - y - 7 - i * 4, rx: 4, fill: i % 2 ? '#fff3da' : '#f8e8c6',
        stroke: '#aa9478', 'stroke-width': 1.4}, board.face);
      make('rect', {x: x + 3, y: y + 3, width: width - 6, height: 27, rx: 3, fill: '#e9d3a7'}, board.face);
      faceText(board, board.words, 0, y + 23, head, 15, 800, '#63512d');
    });
    const holder = e.reveal ? Stage.result(board.words) : board.words;
    const y = y0 + headers.length * PACKET_ROW + 22, room = cardIconRoom(e);
    const start = -(room + cardWords(e)) / 2;
    if (room) icon(board.face, start + 13 * CARD_ICON.scale, y - 6, iconOf(cardIcon(e), 'card'), CARD_ICON.scale).classList.add('cg-icon');
    faceText(board, holder, start + room + cardWords(e) / 2, y, e.value ?? '', 24, 850, INK);
    if (e.tab || e.icon) sheetTag(g, w, h, dx, e.tab, e.tabTone, e.icon, 'card');
    if (e.name) sheetName(g, e, w, dx);
  }

  function sheetName(g, e, width, dx) {
    const x = dx / 14;
    // nameTone: the plate's colour when the object's state shows on it (a claim found false: red; guide 5.3).
    const look = e.sub ? {sub: e.sub, tone: e.nameTone ?? Stage.nameTone(e.name, e.sub)} : e.nameTone ? {tone: e.nameTone} : {};
    const below = e.sub ? 8 : 0;
    const [cx, cy] = P(x, 0);
    const offset = width / 2 + SHEET.depth * 7 + 10;
    if (e.nameSide === 'left') pill(g, cx - offset, cy - 12, e.name, {align: 'right', ...look});
    else if (e.nameSide === 'right') pill(g, cx + offset, cy - 12, e.name, {align: 'left', ...look});
    else pill(g, cx, cy + 26 + below, e.name, look);
  }

  const KEYBOARD = size.keyboard, BASE = size.photo.half, HALF = size.computer.half, STAND = size.screen.stand;
  // The keyboard's rows from the back: each key is [width in key units, the digit printed on it or none]. Every row
  // is 7.5 units across; the wider keys at the ends (backspace, tab, caps lock, the space bar's neighbours) stagger the
  // rows as on a real keyboard.
  const KEYROWS = [
    [[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1.5]],
    [[1.5], [1], [1], [1], [1], [1], [1]],
    [[1.75], [1], [1], [1], [1], [1.75]],
    [[1.25], [1], [4], [1.25]],
  ];

  // The sample photo (two people in front of hills), centred on the origin, `height` screen units tall.
  function picture(parent, height, {gray = false} = {}) {
    const s = height / 56;
    const g = make('g', {transform: `translate(${(-48 * s).toFixed(2)} ${(-28 * s).toFixed(2)}) scale(${s.toFixed(4)})`, style: gray ? 'filter: grayscale(1)' : null, 'data-answer': 'picture'}, parent);
    make('rect', {width: 96, height: 56, rx: 5, fill: '#bddff2'}, g);
    make('path', {d: 'M0 36 22 16 44 37 70 14 96 36V51Q96 56 91 56H5Q0 56 0 51Z', fill: '#4f875a'}, g);
    make('circle', {cx: 33, cy: 26, r: 6, fill: '#f6c9a1'}, g);
    make('path', {d: 'M24 49V42a9 9 0 1 1 18 0v7Z', fill: '#a93255'}, g);
    make('circle', {cx: 62, cy: 28, r: 6, fill: '#e6ad84'}, g);
    make('path', {d: 'M53 49V44a9 9 0 1 1 18 0v5Z', fill: '#275684'}, g);
    make('rect', {x: .5, y: .5, width: 95, height: 55, rx: 5, fill: 'none', stroke: '#496058'}, g);
    return g;
  }

  // Face colours of the numbered box's states, and of the devices (Stage.palette, like every block colour).
  // The idle kraft brown sits darker and yellower than the seen apricot, so the two part by hue as well as
  // lightness (gate, 2026-12-03: a lighter brown read as a dim apricot). Darkest faces: seen-idle 27, lost-idle 24.
  Stage.palette.crate = [['#b7a887', '#ac9b74'], ['#9a8b66', '#8a7c5b']];
  Stage.palette.crateSeen = [['#ffead3', '#ffdbb7'], ['#fbd3af', '#f8cda6']];
  Stage.palette.dropped = [['#c1cad0', '#aeb9c1'], ['#8e9aa2', '#727e87']];
  Stage.palette.lost = [['#e6b3b4', '#d5989b'], ['#b87d80', '#98656a']];
  Stage.palette.router = [['#f7f9f8', '#e6ece9'], ['#d3dcd8', '#bcc7c2']];
  Stage.palette.printer = [['#e9eef6', '#d6deea'], ['#b9c5d6', '#9fadc2']];
  Stage.palette.star = [['#ffd84d', '#f5c518'], ['#f0b90b', '#d9a406']];
  Stage.palette.lamp = [['#7fd18a', '#5fbf6c'], ['#3fa24e', '#2f8a3d']];
  // A folder's manila, as file managers and office folders have it (docs/stage-objects.md 2.2 D1).
  // Its saturation is the other things' (docs/stage-objects.md 2.3: the darkest face at most .35 HSV saturation).
  Stage.palette.folder = [['#fef4c6', '#feeb96'], ['#fef4c6', '#f5dc6a']];
  Stage.palette.holder = [['#e4e8e6', '#d5dbd8'], ['#bcc4c0', '#a7b0ab']];   // a stand that holds a device (neutral gray, guide 5.2)
  const BOX_FACE = {idle: 'crate', seen: 'crateSeen', found: 'green', out: 'dropped', lost: 'lost'};
  const TABLET = size.tablet, ROUTER = size.router, PRINTER = size.printer, SWITCH = size.switches;

  // What a device's screen or printed page shows, centred on (0, 0) of a face, r screen units to its edge. 'star': a
  // five-pointed star (a drawing sent from one device to another).
  const pictures = {
    star(parent, r) {
      const points = Array.from({length: 10}, (_, i) => {
        const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .45 : r;
        return `${(Math.cos(a) * d).toFixed(1)},${(Math.sin(a) * d).toFixed(1)}`;
      }).join(' ');
      make('polygon', {points, fill: Stage.palette.star[0][1], stroke: INK, 'stroke-width': 1.4, 'stroke-linejoin': 'round', 'data-answer': 'picture'}, parent);
    },
  };
  function showPicture(parent, kind, r) {
    if (!pictures[kind]) throw new Error(`Stage.objects: no picture "${kind}". Use one of ${Object.keys(pictures).join(', ')}.`);
    pictures[kind](parent, r);
  }
  // Which parts of an object wait for the flowing value (reveal: a part's name or a list of them).
  const waits = (e, part) => [].concat(e.reveal ?? []).includes(part);
  // An explicit 'done' reveal waits for the incoming value. Keep the outline, icon and
  // name in one place while the unchanged, idle device is still waiting.
  function receivedBlock(g, e, options) {
    if (e.done && !e.harmed && waits(e, 'done')) {
      rimBlock(g, 0, 0, {...options, color: 'tripBlue'});
      return rimBlock(Stage.result(g), 0, 0, {...options, shadow: false});
    }
    // reveal: 'run' makes the run state (its colour; the mark, see the device) wait for the flowing value, as 'done'
    // does (linux/terminal: SIGHUP reaches the shell, and only then it stops).
    // reveal: 'harmed' makes the red wait for the flowing value in the same way (linux/command-syntax: a Mac's ls turns
    // red only when the command line that it reads differently reaches it).
    if (e.harmed && waits(e, 'harmed')) {
      rimBlock(g, 0, 0, {...options, color: 'tripBlue'});
      return rimBlock(Stage.result(g), 0, 0, {...options, shadow: false});
    }
    // tint (2026-12-23, os/syscall): a palette colour for the box in a state its plate names (the CPU in kernel mode
    // wears the kernel layer's violet), so the state shows on the box, not only on the plate (guide 5.3). reveal:
    // 'tint' waits for the flowing value as 'run' does. Left out, as before.
    if (e.tint && !e.done && !e.harmed && waits(e, 'tint')) {
      rimBlock(g, 0, 0, {...options, color: 'tripBlue'});
      return rimBlock(Stage.result(g), 0, 0, {...options, shadow: false});
    }
    if (e.run && !e.done && !e.harmed && waits(e, 'run')) {
      rimBlock(g, 0, 0, {...options, color: 'tripBlue'});
      return rimBlock(Stage.result(g), 0, 0, {...options, shadow: false});
    }
    return rimBlock(g, 0, 0, options);
  }
  // A pair of physical push buttons needs more room than the digits on a bit strip.
  // Output rows without place labels use the whole width. Space around the
  // raised end keys keeps both the mint plate rim and their outlines visible.
  const bareOutput = e => waits(e, 'bits') && Array.isArray(e.places) && e.places.every(word => word === '');
  const switchKeys = e => bareOutput(e) ? {...SWITCH.key, x: 0, h: 7} : SWITCH.key;
  const switchLength = e => SWITCH.length(e.bits.length) + (e.bits.length - 1) * buttonGap(e) + (bareOutput(e) ? 1.6 : 0);
  const buttonGap = e => !e.separateButtons ? 0 : e.bits.length === 2 ? 1.7 : 1.05;
  const keyPlace = (e, i) => SWITCH.slot(i, e.bits.length) + (i - (e.bits.length - 1) / 2) * buttonGap(e);

  // ---- Icons --------------------------------------------------------------------------------------------------
  // Outline icons for the tops of objects made from one template (docs/stage-objects.md 2.1 T2, T3): drawn in a
  // 26-unit box centred on (0, 0), ink strokes with round ends, as Stage.icon draws them. A lesson names one (icon:
  // 'server'); it never draws its own. The set is Lucide (2026-12-02 decision): only the icons the pairing table
  // (docs/stage-objects/pairs.tsv, its Lucide column) gives to the concepts of the subject bundles made so far.
  // 'chip' is the stage's own chip icon, drawn before the set was chosen. The shared computer wears Lucide 'computer'
  // (2026-12-02), so it is told apart from the CPU's 'cpu' in the same scene. 'recycle' is no concept's icon: it is the
  // mark printed on the e-waste collection bin (a real thing, docs/stage-objects.md 2.3).
  const icons = {
    'gomoku-board'(g) {
      const ink = g.getAttribute('stroke') || INK;
      const grid = make('g', {stroke: ink, 'stroke-width': 0.78}, g);
      for (let i = -10; i <= 10; i += 5) {
        make('path', {d: `M${i} -11V11M-11 ${i}H11`}, grid);
      }
      // Five dark stones on one diagonal; the light stones occupy separate intersections.
      for (let i = -10; i <= 10; i += 5) {
        make('circle', {cx: i, cy: -i, r: 2.15, fill: ink, stroke: 'none'}, g);
      }
      for (const [x,y] of [[-5,-5],[5,0],[0,10]]) {
        make('circle', {cx: x, cy: y, r: 1.95, fill: '#fafbf6', stroke: ink, 'stroke-width': 1.2}, g);
      }
    },
    chip(g) {
      make('rect', {x: -9, y: -9, width: 18, height: 18, rx: 3, fill: '#f7fbff'}, g);
      make('rect', {x: -4, y: -4, width: 8, height: 8, rx: 1.5, fill: '#bed4ef'}, g);
      make('path', {d: 'M-4.5 -9V-13M0 -9V-13M4.5 -9V-13M-4.5 9V13M0 9V13M4.5 9V13M-9 -4.5H-13M-9 0H-13M-9 4.5H-13M9 -4.5H13M9 0H13M9 4.5H13'}, g);
    },
  };
  // Lucide icons, from the package lucide-static 1.86.0 (https://lucide.dev), ISC licence: its copyright and
  // permission notice are in LICENSE-lucide.txt beside this file. Each is the icon's own drawing in Lucide's 24 box
  // (circle, rect, line, polyline and polygon written as paths, nothing else changed), scaled by 26/24 into the
  // stage's 26 box with the stroke at 1.66, so it is 1.8 wide like the stage's own icons, with round ends and joins.
  // Each element of the icon is its own path ('|' between them); one starting with '*' is filled as well, as Lucide
  // fills it (a dot). Icons in no set (the pairing table's 'Lucide 판정' 없음) are drawn here in the same box and
  // stroke, and say so; subject 1 needs none.
  const LUCIDE = {
    'app-window': 'M4 4H20A2 2 0 0 1 22 6V18A2 2 0 0 1 20 20H4A2 2 0 0 1 2 18V6A2 2 0 0 1 4 4Z|M14 4v4|M18 4v4|M2 8h20',
    'archive': 'M3 3H21A1 1 0 0 1 22 4V7A1 1 0 0 1 21 8H3A1 1 0 0 1 2 7V4A1 1 0 0 1 3 3Z|M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8|M10 12h4',
    'arrow-down': 'M12 5v14|m19 12-7 7-7-7',
    'arrow-up': 'm5 12 7-7 7 7|M12 19V5',
    'binary': 'M16 14H16A2 2 0 0 1 18 16V18A2 2 0 0 1 16 20H16A2 2 0 0 1 14 18V16A2 2 0 0 1 16 14Z|M8 4H8A2 2 0 0 1 10 6V8A2 2 0 0 1 8 10H8A2 2 0 0 1 6 8V6A2 2 0 0 1 8 4Z|M6 20h4|M14 10h4|M6 14h2v6|M14 4h2v6',
    'bug': 'M12 20v-9|M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z|M14.12 3.88 16 2|M21 21a4 4 0 0 0-3.81-4|M21 5a4 4 0 0 1-3.55 3.97|M22 13h-4|M3 21a4 4 0 0 1 3.81-4|M3 5a4 4 0 0 0 3.55 3.97|M6 13H2|m8 2 1.88 1.88|M9 7.13V6a3 3 0 1 1 6 0v1.13',
    'clipboard-check': 'M9 2H15A1 1 0 0 1 16 3V5A1 1 0 0 1 15 6H9A1 1 0 0 1 8 5V3A1 1 0 0 1 9 2Z|M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2|m9 14 2 2 4-4',
    'clipboard-list': 'M9 2H15A1 1 0 0 1 16 3V5A1 1 0 0 1 15 6H9A1 1 0 0 1 8 5V3A1 1 0 0 1 9 2Z|M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2|M12 11h4|M12 16h4|M8 11h.01|M8 16h.01',
    'code': 'm16 18 6-6-6-6|m8 6-6 6 6 6',
    'cog': 'M11 10.27 7 3.34|m11 13.73-4 6.93|M12 22v-2|M12 2v2|M14 12h8|m17 20.66-1-1.73|m17 3.34-1 1.73|M2 12h2|m20.66 17-1.73-1|m20.66 7-1.73 1|m3.34 17 1.73-1|m3.34 7 1.73 1|M10 12A2 2 0 1 0 14 12A2 2 0 1 0 10 12Z|M4 12A8 8 0 1 0 20 12A8 8 0 1 0 4 12Z',
    'computer': 'M12 18h6|M6 18h.01|M8 6h1|M4 14H20A2 2 0 0 1 22 16V20A2 2 0 0 1 20 22H4A2 2 0 0 1 2 20V16A2 2 0 0 1 4 14Z|M6 2H18A2 2 0 0 1 20 4V12A2 2 0 0 1 18 14H6A2 2 0 0 1 4 12V4A2 2 0 0 1 6 2Z',
    'cpu': 'M12 20v2|M12 2v2|M17 20v2|M17 2v2|M2 12h2|M2 17h2|M2 7h2|M20 12h2|M20 17h2|M20 7h2|M7 20v2|M7 2v2|M6 4H18A2 2 0 0 1 20 6V18A2 2 0 0 1 18 20H6A2 2 0 0 1 4 18V6A2 2 0 0 1 6 4Z|M9 8H15A1 1 0 0 1 16 9V15A1 1 0 0 1 15 16H9A1 1 0 0 1 8 15V9A1 1 0 0 1 9 8Z',
    'file': 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z|M14 2v5a1 1 0 0 0 1 1h5',
    'file-code': 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z|M14 2v5a1 1 0 0 0 1 1h5|M10 12.5 8 15l2 2.5|m14 12.5 2 2.5-2 2.5',
    'file-lock': 'M4 9.8V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-3|M14 2v5a1 1 0 0 0 1 1h5|M9 17v-2a2 2 0 0 0-4 0v2|M4 17H10A1 1 0 0 1 11 18V21A1 1 0 0 1 10 22H4A1 1 0 0 1 3 21V18A1 1 0 0 1 4 17Z',
    'file-text': 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z|M14 2v5a1 1 0 0 0 1 1h5|M10 9H8|M16 13H8|M16 17H8',
    'files': 'M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8|M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z|M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1',
    'film': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M7 3v18|M3 7.5h4|M3 12h18|M3 16.5h4|M17 3v18|M17 7.5h4|M17 16.5h4',
    'folder': 'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z',
    'globe': 'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12Z|M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20|M2 12h20',
    'grid': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M3 9h18|M3 15h18|M9 3v18|M15 3v18',
    'handshake': 'm11 17 2 2a1 1 0 1 0 3-3|m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4|m21 3 1 11h-2|M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3|M3 4h8',
    'hard-drive': 'M10 16h.01|M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z|M21.946 12.013H2.054|M6 16h.01',
    'help-circle': 'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12Z|M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5|M12 17h.01',
    'id-card': 'M13 19a4 4 0 00-8 0|M16 10h2|M16 14h2|M6 12A3 3 0 1 0 12 12A3 3 0 1 0 6 12Z|M4 5H20A2 2 0 0 1 22 7V17A2 2 0 0 1 20 19H4A2 2 0 0 1 2 17V7A2 2 0 0 1 4 5Z',
    'image': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M7 9A2 2 0 1 0 11 9A2 2 0 1 0 7 9Z|m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21',
    'key': 'm2 21 9.6-9.6|m7.5 15.5 2.3 2.3a1 1 0 0 1 0 1.4l-2.1 2.1a1 1 0 0 1-1.4 0L4 19|M10 7.5A5.5 5.5 0 1 0 21 7.5A5.5 5.5 0 1 0 10 7.5Z',
    'key-round': 'M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z|*M16 7.5A0.5 0.5 0 1 0 17 7.5A0.5 0.5 0 1 0 16 7.5Z',
    'languages': 'm5 8 6 6|m4 14 6-6 2-3|M2 5h12|M7 2h1|m22 22-5-10-5 10|M14 18h6',
    'layout-grid': 'M4 3H9A1 1 0 0 1 10 4V9A1 1 0 0 1 9 10H4A1 1 0 0 1 3 9V4A1 1 0 0 1 4 3Z|M15 3H20A1 1 0 0 1 21 4V9A1 1 0 0 1 20 10H15A1 1 0 0 1 14 9V4A1 1 0 0 1 15 3Z|M15 14H20A1 1 0 0 1 21 15V20A1 1 0 0 1 20 21H15A1 1 0 0 1 14 20V15A1 1 0 0 1 15 14Z|M4 14H9A1 1 0 0 1 10 15V20A1 1 0 0 1 9 21H4A1 1 0 0 1 3 20V15A1 1 0 0 1 4 14Z',
    'list': 'M3 5h.01|M3 12h.01|M3 19h.01|M8 5h13|M8 12h13|M8 19h13',
    'lock': 'M5 11H19A2 2 0 0 1 21 13V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V13A2 2 0 0 1 5 11Z|M7 11V7a5 5 0 0 1 10 0v4',
    'mail': 'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7|M4 4H20A2 2 0 0 1 22 6V18A2 2 0 0 1 20 20H4A2 2 0 0 1 2 18V6A2 2 0 0 1 4 4Z',
    'map-pin': 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0|M9 10A3 3 0 1 0 15 10A3 3 0 1 0 9 10Z',
    'memory-stick': 'M12 12v-2|M12 18v-2|M16 12v-2|M16 18v-2|M2 11h1.5|M20 18v-2|M20.5 11H22|M4 18v-2|M8 12v-2|M8 18v-2|M4 6H20A2 2 0 0 1 22 8V14A2 2 0 0 1 20 16H4A2 2 0 0 1 2 14V8A2 2 0 0 1 4 6Z',
    'message-square-text': 'M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z|M7 11h10|M7 15h6|M7 7h8',
    'monitor-smartphone': 'M10 14v4|M18 5a2 2 0 00-2-2H4a2 2 0 00-2 2v7a2 2 0 002 2h7|M7 18h4|M17 9H20A2 2 0 0 1 22 11V19A2 2 0 0 1 20 21H17A2 2 0 0 1 15 19V11A2 2 0 0 1 17 9Z',
    'network': 'M17 16H21A1 1 0 0 1 22 17V21A1 1 0 0 1 21 22H17A1 1 0 0 1 16 21V17A1 1 0 0 1 17 16Z|M3 16H7A1 1 0 0 1 8 17V21A1 1 0 0 1 7 22H3A1 1 0 0 1 2 21V17A1 1 0 0 1 3 16Z|M10 2H14A1 1 0 0 1 15 3V7A1 1 0 0 1 14 8H10A1 1 0 0 1 9 7V3A1 1 0 0 1 10 2Z|M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3|M12 12V8',
    'package': 'M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z|M12 22V12|M3.29 7L12 12L20.71 7|m7.5 4.27 9 5.15',
    'puzzle': 'M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z',
    'rectangle-ellipsis': 'M4 6H20A2 2 0 0 1 22 8V16A2 2 0 0 1 20 18H4A2 2 0 0 1 2 16V8A2 2 0 0 1 4 6Z|M12 12h.01|M17 12h.01|M7 12h.01',
    'recycle': 'M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5|M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12|m14 16-3 3 3 3|M8.293 13.596 7.196 9.5 3.1 10.598|m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843|m13.378 9.633 4.096 1.098 1.097-4.096',
    'scroll-text': 'M15 12h-5|M15 8h-5|M19 17V5a2 2 0 0 0-2-2H4|M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3',
    'server': 'M4 2H20A2 2 0 0 1 22 4V8A2 2 0 0 1 20 10H4A2 2 0 0 1 2 8V4A2 2 0 0 1 4 2Z|M4 14H20A2 2 0 0 1 22 16V20A2 2 0 0 1 20 22H4A2 2 0 0 1 2 20V16A2 2 0 0 1 4 14Z|M6 6L6.01 6|M6 18L6.01 18',
    'shapes': 'M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z|M4 14H9A1 1 0 0 1 10 15V20A1 1 0 0 1 9 21H4A1 1 0 0 1 3 20V15A1 1 0 0 1 4 14Z|M14 17.5A3.5 3.5 0 1 0 21 17.5A3.5 3.5 0 1 0 14 17.5Z',
    'square-dashed': 'M5 3a2 2 0 0 0-2 2|M19 3a2 2 0 0 1 2 2|M21 19a2 2 0 0 1-2 2|M5 21a2 2 0 0 1-2-2|M9 3h1|M9 21h1|M14 3h1|M14 21h1|M3 9v1|M21 9v1|M3 14v1|M21 14v1',
    'table': 'M12 3v18|M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M3 9h18|M3 15h18',
    'tag': 'M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z|*M7 7.5A0.5 0.5 0 1 0 8 7.5A0.5 0.5 0 1 0 7 7.5Z',
    'text-cursor-input': 'M12 20h-1a2 2 0 0 1-2-2 2 2 0 0 1-2 2H6|M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7|M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1|M6 4h1a2 2 0 0 1 2 2 2 2 0 0 1 2-2h1|M9 6v12',
    'toggle-left': 'M6 12A3 3 0 1 0 12 12A3 3 0 1 0 6 12Z|M9 5H15A7 7 0 0 1 22 12V12A7 7 0 0 1 15 19H9A7 7 0 0 1 2 12V12A7 7 0 0 1 9 5Z',
    'type': 'M12 4v16|M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2|M9 20h6',
    'usb': 'M9 7A1 1 0 1 0 11 7A1 1 0 1 0 9 7Z|M3 20A1 1 0 1 0 5 20A1 1 0 1 0 3 20Z|M4.7 19.3 19 5|m21 3-3 1 2 2Z|M9.26 7.68 5 12l2 5|m10 14 5 2 3.5-3.5|m18 12 1-1 1 1-1 1Z',
    'user-round': 'M7 8A5 5 0 1 0 17 8A5 5 0 1 0 7 8Z|M20 21a8 8 0 0 0-16 0',
    'user-round-key': 'M19 11v6|M19 13h2|M2 21a8 8 0 0 1 12.868-6.349|M5 8A5 5 0 1 0 15 8A5 5 0 1 0 5 8Z|M17 19A2 2 0 1 0 21 19A2 2 0 1 0 17 19Z',
    'arrow-right-left': 'm16 3 4 4-4 4|M20 7H4|m8 21-4-4 4-4|M4 17h16',
    'book': 'M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20',
    'box': 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z|m3.3 7 8.7 5 8.7-5|M12 22V12',
    'braces': 'M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1|M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1',
    'bug-play': 'M10 19.655A6 6 0 0 1 6 14v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 3.97|M14 15.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997a1 1 0 0 1-1.517-.86z|M14.12 3.88 16 2|M21 5a4 4 0 0 1-3.55 3.97|M3 21a4 4 0 0 1 3.81-4|M3 5a4 4 0 0 0 3.55 3.97|M6 13H2|m8 2 1.88 1.88|M9 7.13V6a3 3 0 1 1 6 0v1.13',
    'drafting-compass': 'm12.99 6.74 1.93 3.44|M19.136 12a10 10 0 0 1-14.271 0|m21 21-2.16-3.84|m3 21 8.02-14.26|M10 5A2 2 0 1 0 14 5A2 2 0 1 0 10 5Z',
    'edit': 'M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7|M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z',
    'ellipse': 'M2 12A10 6 0 1 0 22 12A10 6 0 1 0 2 12Z',
    'file-play': 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z|M14 2v5a1 1 0 0 0 1 1h5|M15.033 13.44a.647.647 0 0 1 0 1.12l-4.065 2.352a.645.645 0 0 1-.968-.56v-4.704a.645.645 0 0 1 .967-.56z',
    'layers': 'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z|M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12|M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17',
    'layers-2': 'M13 13.74a2 2 0 0 1-2 0L2.5 8.87a1 1 0 0 1 0-1.74L11 2.26a2 2 0 0 1 2 0l8.5 4.87a1 1 0 0 1 0 1.74z|m20 14.285 1.5.845a1 1 0 0 1 0 1.74L13 21.74a2 2 0 0 1-2 0l-8.5-4.87a1 1 0 0 1 0-1.74l1.5-.845',
    'layout': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M3 9h18|M9 21V9',
    'library': 'm16 6 4 14|M12 6v14|M8 8v12|M4 4v16',
    'library-big': 'M4 3H10A1 1 0 0 1 11 4V20A1 1 0 0 1 10 21H4A1 1 0 0 1 3 20V4A1 1 0 0 1 4 3Z|M7 3v18|M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z',
    'plug': 'M12 22v-5|M15 8V2|M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z|M9 8V2',
    'scale': 'M12 3v18|m19 8 3 8a5 5 0 0 1-6 0zV7|M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1|m5 8 3 8a5 5 0 0 1-6 0zV7|M7 21h10',
    'square-function': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M9 17c2 0 2.8-1 2.8-2.8V10c0-2 1-3.3 3.2-3|M9 11.2h5.7',
    'variable': 'M8 21s-4-3-4-9 4-9 4-9|M16 3s4 3 4 9-4 9-4 9|M15 9L9 15|M9 9L15 15',
    'trace': 'M3 19H8V12H13V6H21|M17 2l4 4-4 4|M3 15v4', // Drawn for the pairing table’s trace entry.
    'anchor': 'M12 6v16|m19 13 2-1a9 9 0 0 1-18 0l2 1|M9 11h6|M10 4A2 2 0 1 0 14 4A2 2 0 1 0 10 4Z',
    'book-open': 'M12 5v16|M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z',
    'brackets': 'M16 3h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-3|M8 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h3',
    'calendar': 'M8 2v3|M16 2v3|M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M3 9h18',
    'circle': 'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12Z',
    'git-branch': 'M15 6a9 9 0 0 0-9 9V3|M15 6A3 3 0 1 0 21 6A3 3 0 1 0 15 6Z|M3 18A3 3 0 1 0 9 18A3 3 0 1 0 3 18Z',
    'git-fork': 'M9 18A3 3 0 1 0 15 18A3 3 0 1 0 9 18Z|M3 6A3 3 0 1 0 9 6A3 3 0 1 0 3 6Z|M15 6A3 3 0 1 0 21 6A3 3 0 1 0 15 6Z|M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9|M12 12v3',
    'grid-2x2': 'M12 3v18|M3 12h18|M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z',
    'grid-3x3': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M3 9h18|M3 15h18|M9 3v18|M15 3v18',
    'list-checks': 'M13 5h8|M13 12h8|M13 19h8|m3 17 2 2 4-4|m3 7 2 2 4-4',
    'list-ordered': 'M11 5h10|M11 12h10|M11 19h10|M4 4h1v5|M4 9h2|M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02',
    'quote': 'M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z|M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z',
    'share-2': 'M15 5A3 3 0 1 0 21 5A3 3 0 1 0 15 5Z|M3 12A3 3 0 1 0 9 12A3 3 0 1 0 3 12Z|M15 19A3 3 0 1 0 21 19A3 3 0 1 0 15 19Z|M8.59 13.51L15.42 17.49|M15.41 6.51L8.59 10.49',
    'train': 'M6 3H18A2 2 0 0 1 20 5V17A2 2 0 0 1 18 19H6A2 2 0 0 1 4 17V5A2 2 0 0 1 6 3Z|M4 11h16|M12 3v8|m8 19-2 3|m18 22-2-3|M8 15h.01|M16 15h.01',
    'triangle': 'M13.73 4a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z',
    'users': 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2|M16 3.128a4 4 0 0 1 0 7.744|M22 21v-2a4 4 0 0 0-3-3.87|M5 7A4 4 0 1 0 13 7A4 4 0 1 0 5 7Z',
    'workflow': 'M5 3H9A2 2 0 0 1 11 5V9A2 2 0 0 1 9 11H5A2 2 0 0 1 3 9V5A2 2 0 0 1 5 3Z|M7 11v4a2 2 0 0 0 2 2h4|M15 13H19A2 2 0 0 1 21 15V19A2 2 0 0 1 19 21H15A2 2 0 0 1 13 19V15A2 2 0 0 1 15 13Z',
    'inference-rule': 'M4 5h6m4 0h6M3 11h18M9 17l2 2 4-4', // Drawn for the pairing table.
    'cell': 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z|M9 12h6', // Drawn for the pairing table.
    'arrow-left-right': 'M8 3 4 7l4 4|M4 7h16|m16 21 4-4-4-4|M20 17H4',
    'hash': 'M4 9L20 9|M4 15L20 15|M10 3L8 21|M16 3L14 21',
    'home': 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8|M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    'link': 'm11 6 1.5-1.5a5 5 0 018.415 3.51A5 5 0 0119.5 11.5L18 13|m13 18-1.5 1.5a5 5 0 01-8.415-3.51A5 5 0 014.5 12.5L6 11|m9 15 6-6',
    'notebook': 'M2 6h4|M2 10h4|M2 14h4|M2 18h4|M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2Z|M16 2v20',
    'tape': 'M2 6h20v12H2ZM9 6v12m6-12v12M12 1v3m-2-2 2 2 2-2', // Drawn for the pairing table.
    'arrow-right': 'M5 12h14|m12 5 7 7-7 7',
    'calculator': 'M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2Z|M8 6L16 6|M16 14L16 18|M16 10h.01|M12 10h.01|M8 10h.01|M12 14h.01|M8 14h.01|M12 18h.01|M8 18h.01',
    'check': 'M20 6 9 17l-5-5',
    'circle-plus': 'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12Z|M8 12h8|M12 8v8',
    'circuit-board': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M11 9h4a2 2 0 0 0 2-2V3|M7 9A2 2 0 1 0 11 9A2 2 0 1 0 7 9Z|M7 21v-4a2 2 0 0 1 2-2h4|M13 15A2 2 0 1 0 17 15A2 2 0 1 0 13 15Z',
    'database': 'M3 5A9 3 0 1 0 21 5A9 3 0 1 0 3 5Z|M3 5v14a9 3 0 0 0 18 0V5|M3 12a9 3 0 0 0 18 0',
    'file-cog': 'M15 8a1 1 0 0 1-1-1V2a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8z|M20 8v12a2 2 0 0 1-2 2h-4.182|m3.305 19.53.923-.382|M4 10.592V4a2 2 0 0 1 2-2h8|m4.228 16.852-.924-.383|m5.852 15.228-.383-.923|m5.852 20.772-.383.924|m8.148 15.228.383-.923|m8.53 21.696-.382-.924|m9.773 16.852.922-.383|m9.773 19.148.922.383|M4 18A3 3 0 1 0 10 18A3 3 0 1 0 4 18Z',
    'flag': 'M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528',
    'git-merge': 'M15 18A3 3 0 1 0 21 18A3 3 0 1 0 15 18Z|M3 6A3 3 0 1 0 9 6A3 3 0 1 0 3 6Z|M6 21V9a9 9 0 0 0 9 9',
    'gpu': 'M2 17h18a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H2|M2 21V3|M7 17v3a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1v-3|M14 11A2 2 0 1 0 18 11A2 2 0 1 0 14 11Z|M6 11A2 2 0 1 0 10 11A2 2 0 1 0 6 11Z',
    'inbox': 'M22 12 16 12 14 15 10 15 8 12 2 12|M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11',
    'layers-3': 'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z|M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12|M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17',
    'list-plus': 'M16 5H3|M11 12H3|M16 19H3|M18 9v6|M21 12h-6',
    'microchip': 'M10 12h4|M10 17h4|M10 7h4|M18 12h2|M18 18h2|M18 6h2|M4 12h2|M4 18h2|M4 6h2|M8 2H16A2 2 0 0 1 18 4V20A2 2 0 0 1 16 22H8A2 2 0 0 1 6 20V4A2 2 0 0 1 8 2Z',
    'mouse-pointer-click': 'M14 4.1 12 6|m5.1 8-2.9-.8|m6 12-1.9 2|M7.2 2.2 8 5.1|M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z',
    'move-right': 'm18 8 4 4-4 4|M2 12h20',
    'plus': 'M5 12h14|M12 5v14',
    'repeat': 'm17 2 4 4-4 4|M3 11v-1a4 4 0 0 1 4-4h14|m7 22-4-4 4-4|M21 13v1a4 4 0 0 1-4 4H3',
    'rocket': 'M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5|M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09|M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z|M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05',
    'route': 'M9 5h8.5a1 1 0 010 7h-11a1 1 0 000 7H15|M15 19A3 3 0 1 0 21 19A3 3 0 1 0 15 19Z|M3 5A3 3 0 1 0 9 5A3 3 0 1 0 3 5Z',
    'shield': 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
    'shield-check': 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z|m9 12 2 2 4-4',
    'sliders': 'M10 8h4|M12 21v-9|M12 8V3|M17 16h4|M19 12V3|M19 21v-5|M3 14h4|M5 10V3|M5 21v-7',
    'toggle-right': 'M12 12A3 3 0 1 0 18 12A3 3 0 1 0 12 12Z|M9 5H15A7 7 0 0 1 22 12V12A7 7 0 0 1 15 19H9A7 7 0 0 1 2 12V12A7 7 0 0 1 9 5Z',
    'upload': 'M12 3v12|m17 8-5-5-5 5|M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4',
    'x': 'M18 6 6 18|m6 6 12 12',
    'zap': 'M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z',
    'cache': 'M2 7h20v10H2ZM8 7v10m8-10v10M10 4h4', // Drawn for the pairing table.
    'logic-gate': 'M5 4h5a8 8 0 0 1 0 16H5ZM2 8h3m-3 8h3m13-4h4', // Drawn for the pairing table.
    // The other gates in the same drawing (the textbook symbols): OR's curved back and pointed front, XOR with a second
    // back curve, NOT a triangle, and a small circle at the output for NAND, NOR and NOT (computer-architecture request).
    'logic-gate-and': 'M5 4h5a8 8 0 0 1 0 16H5ZM2 8h3m-3 8h3m13-4h4',
    'logic-gate-or': 'M5 4c5 0 10 2 13 8c-3 6-8 8-13 8c2-2.5 3-5 3-8s-1-5.5-3-8Z|M2 8h5m-5 8h5|M18 12h4',
    'logic-gate-xor': 'M7 4c5 0 9 2 12 8c-3 6-7 8-12 8c2-2.5 3-5 3-8s-1-5.5-3-8Z|M4 4c2 2.5 3 5 3 8s-1 5.5-3 8|M1 8h5m-5 8h5|M19 12h4',
    'logic-gate-not': 'M4 5l11 7-11 7Z|M15 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0|M1 12h3|M19 12h4',
    'logic-gate-nand': 'M4 4h4a8 8 0 0 1 0 16H4Z|M16 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0|M1 8h3m-3 8h3|M20 12h3',
    // Lucide 1.86.0 'dices' (lucide-static, ISC), its rect written as a path: the chance node of an expectimax tree
    // (ai-search-reasoning request).
    'dices': 'M4 10H12A2 2 0 0 1 14 12V20A2 2 0 0 1 12 22H4A2 2 0 0 1 2 20V12A2 2 0 0 1 4 10Z|m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6|M6 18h.01|M10 14h.01|M15 6h.01|M18 9h.01',
    'logic-gate-nor': 'M3 4c5 0 9 2 12 8c-3 6-7 8-12 8c2-2.5 3-5 3-8s-1-5.5-3-8Z|M15 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0|M1 8h4.5m-4.5 8h4.5|M19 12h4',
    'box-select': 'M5 3a2 2 0 0 0-2 2|M19 3a2 2 0 0 1 2 2|M21 19a2 2 0 0 1-2 2|M5 21a2 2 0 0 1-2-2|M9 3h1|M9 21h1|M14 3h1|M14 21h1|M3 9v1|M21 9v1|M3 14v1|M21 14v1',
    'calendar-clock': 'M16 2v3|M17 15.5v1.7l1 .625|M21 8.936V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h3.935|M3 9h9.873|M8 2v3|M12 17A5 5 0 1 0 22 17A5 5 0 1 0 12 17Z',
    'contact': 'M16 2v2|M7 21v-2a2 2 0 012-2h6a2 2 0 012 2v2|M8 2v2|M9 10A3 3 0 1 0 15 10A3 3 0 1 0 9 10Z|M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z',
    'folder-tree': 'M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z|M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z|M3 5a2 2 0 0 0 2 2h3|M3 3v13a2 2 0 0 0 2 2h3',
    'list-end': 'M16 5H3|M16 12H3|M9 19H3|m16 16-3 3 3 3|M21 5v12a2 2 0 0 1-2 2h-6',
    'save': 'M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z|M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7|M7 3v4a1 1 0 0 0 1 1h7',
    'send': 'M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z|m21.854 2.147-10.94 10.939',
    'settings-2': 'M14 17H5|M19 7h-9|M14 17A3 3 0 1 0 20 17A3 3 0 1 0 14 17Z|M4 7A3 3 0 1 0 10 7A3 3 0 1 0 4 7Z',
    'spline': 'M17 5A2 2 0 1 0 21 5A2 2 0 1 0 17 5Z|M3 19A2 2 0 1 0 7 19A2 2 0 1 0 3 19Z|M5 17A12 12 0 0 1 17 5',
    'square': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z',
    'square-split-horizontal': 'M12 2v20|M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3|M8 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3',
    'square-terminal': 'm7 11 2-2-2-2|M11 13h4|M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z',
    'timer': 'M10 2L14 2|M12 14L15 11|M4 14A8 8 0 1 0 20 14A8 8 0 1 0 4 14Z',
    'child-process': 'M5 3h5v5H5ZM14 16h6v5h-6ZM7.5 8v10h6m-2-2 2 2-2 2', // Drawn for the pairing table.
    'book-user': 'M15 13a3 3 0 1 0-6 0|M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20|M10 8A2 2 0 1 0 14 8A2 2 0 1 0 10 8Z',
    'brick-wall': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M12 9v6|M16 15v6|M16 3v6|M3 15h18|M3 9h18|M8 15v6|M8 3v6',
    'cable': 'M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z|M17 21v-2|M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10|M21 21v-2|M3 5V3|M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z|M7 5V3',
    'cookie': 'M11 17h.01|M11.496 2c.324-.016.558.292.529.615a4 4 0 004.235 4.368.713.713 0 01.758.757 4 4 0 004.366 4.237c.323-.03.63.204.614.527a10 10 0 01-2.915 6.566A1 1 0 114.93 4.918 10 10 0 0111.496 2|M12 12h.01|M16 16h.01|M16 3h.01|M21 4h.01|M21 8h.01|M7 14h.01|M9 8h.01',
    'ethernet-port': 'M10 8v1|M14 8v1|M18 8v1|M19 17a2 2 0 00-1.765 1.059l-.47.882A2 2 0 0115 20H9a2 2 0 01-1.765-1.059l-.47-.882A2 2 0 005 17H4a2 2 0 01-2-2V6a2 2 0 012-2h16a2 2 0 012 2v9a2 2 0 01-2 2z|M6 8v1',
    'heading': 'M18 20V4|M6 12h12|M6 20V4',
    'list-tree': 'M8 5h13|M13 12h8|M13 19h8|M3 10a2 2 0 0 0 2 2h3|M3 5v12a2 2 0 0 0 2 2h3',
    'log-out': 'm16 17 5-5-5-5|M21 12H9|M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4',
    'message-square': 'M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z',
    'octagon-alert': 'M12 16h.01|M12 8v4|M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z',
    'panels-top-left': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M3 9h18|M9 21V9',
    'receipt': 'M12 17V7|M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8|M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z',
    'router': 'M4 14H20A2 2 0 0 1 22 16V20A2 2 0 0 1 20 22H4A2 2 0 0 1 2 20V16A2 2 0 0 1 4 14Z|M6.01 18H6|M10.01 18H10|M15 10v4|M17.84 7.17a4 4 0 0 0-5.66 0|M20.66 4.34a8 8 0 0 0-11.31 0',
    'search-code': 'm13 13.5 2-2.5-2-2.5|m21 21-4.3-4.3|M9 8.5 7 11l2 2.5|M3 11A8 8 0 1 0 19 11A8 8 0 1 0 3 11Z',
    'server-cog': 'm10.852 14.772-.383.923|M13.148 14.772a3 3 0 1 0-2.296-5.544l-.383-.923|m13.148 9.228.383-.923|m13.53 15.696-.382-.924a3 3 0 1 1-2.296-5.544|m14.772 10.852.923-.383|m14.772 13.148.923.383|M4.5 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-.5|M4.5 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-.5|M6 18h.01|M6 6h.01|m9.228 10.852-.923-.383|m9.228 13.148-.923.383',
    'split': 'M16 3h5v5|M8 3H3v5|M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3|m15 9 6-6',
    'truck': 'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2|M15 18H9|M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14|M15 18A2 2 0 1 0 19 18A2 2 0 1 0 15 18Z|M5 18A2 2 0 1 0 9 18A2 2 0 1 0 5 18Z',
    'wifi': 'M12 20h.01|M2 8.82a15 15 0 0 1 20 0|M5 12.859a10 10 0 0 1 14 0|M8.5 16.429a5 5 0 0 1 7 0',
    'state': 'M2.5 5.5q0-2 2-2h5q2 0 2 2v2q0 2-2 2h-5q-2 0-2-2z|M12.5 16.5q0-2 2-2h5q2 0 2 2v2q0 2-2 2h-5q-2 0-2-2z|M13.5 6.5h4v5m-2.6-2.3 2.6 2.6 2.6-2.6|M10.5 17.5h-4v-5m-2.6 2.3 2.6-2.6 2.6 2.6', // Drawn for the pairing table.
    'token': 'M12 2 21 7v10l-9 5-9-5V7ZM9 12h6m-3-3v6', // Drawn for the pairing table.
    'blocks': 'M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2|M15 2H21A1 1 0 0 1 22 3V9A1 1 0 0 1 21 10H15A1 1 0 0 1 14 9V3A1 1 0 0 1 15 2Z',
    'bolt': 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16|M8 12A4 4 0 1 0 16 12A4 4 0 1 0 8 12Z',
    'calendar-range': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M16 2v3|M3 9h18|M8 2v3|M17 13h-6|M13 17H7|M7 13h.01|M17 17h.01',
    'chart-network': 'm13.11 7.664 1.78 2.672|m14.162 12.788-3.324 1.424|m20 4-6.06 1.515|M3 3v16a2 2 0 0 0 2 2h16|M10 6A2 2 0 1 0 14 6A2 2 0 1 0 10 6Z|M14 12A2 2 0 1 0 18 12A2 2 0 1 0 14 12Z|M7 15A2 2 0 1 0 11 15A2 2 0 1 0 7 15Z',
    'columns': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M12 3v18',
    'database-backup': 'M3 5A9 3 0 1 0 21 5A9 3 0 1 0 3 5Z|M3 12a9 3 0 0 0 5 2.69|M21 9.3V5|M3 5v14a9 3 0 0 0 6.47 2.88|M12 12v4h4|M13 20a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L12 16',
    'diamond': 'M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0Z',
    'eye': 'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0|M9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12Z',
    'file-box': 'M14 2v5a1 1 0 001 1h5|M14.692 22H18a2 2 0 002-2V8a2.4 2.4 0 00-.706-1.706l-3.588-3.588A2.4 2.4 0 0014 2H6a2 2 0 00-2 2v3.804|M2.264 13.752 7 16.5l4.737-2.748|M2.995 13.014A2 2 0 002 14.744v3.516a2 2 0 00.996 1.73l3 1.74a2 2 0 002.008 0l3-1.74A2 2 0 0012 18.26v-3.517a2 2 0 00-.995-1.73l-3-1.742a2 2 0 00-1.892-.064z|M7 16.5V22',
    'file-stack': 'M11 21a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1|M16 16a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1|M21 6a2 2 0 0 0-.586-1.414l-2-2A2 2 0 0 0 17 2h-3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1z',
    'filter': 'M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z',
    'folder-cog': 'M10.3 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.98a2 2 0 0 1 1.69.9l.66 1.2A2 2 0 0 0 12 6h8a2 2 0 0 1 2 2v3.3|m14.305 19.53.923-.382|m15.228 16.852-.923-.383|m16.852 15.228-.383-.923|m16.852 20.772-.383.924|m19.148 15.228.383-.923|m19.53 21.696-.382-.924|m20.772 16.852.924-.383|m20.772 19.148.924.383|M15 18A3 3 0 1 0 21 18A3 3 0 1 0 15 18Z',
    'folder-open': 'm6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2',
    'git-pull-request': 'M15 18A3 3 0 1 0 21 18A3 3 0 1 0 15 18Z|M3 6A3 3 0 1 0 9 6A3 3 0 1 0 3 6Z|M13 6h3a2 2 0 0 1 2 2v7|M6 9L6 21',
    'landmark': 'M10 18v-7|M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z|M14 18v-7|M18 18v-7|M3 22h18|M6 18v-7',
    'list-collapse': 'M10 5h11|M10 12h11|M10 19h11|m3 10 3-3-3-3|m3 20 3-3-3-3',
    'rectangle-horizontal': 'M4 5H20A2 2 0 0 1 22 7V17A2 2 0 0 1 20 19H4A2 2 0 0 1 2 17V7A2 2 0 0 1 4 5Z',
    'rows': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M3 12h18',
    'search': 'm21 21-4.34-4.34|M3 11A8 8 0 1 0 19 11A8 8 0 1 0 3 11Z',
    'star': 'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z',
    'table-properties': 'M15 3v18|M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M21 9H3|M21 15H3',
    'warehouse': 'M18 21V10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v11|M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 1.132-1.803l7.95-3.974a2 2 0 0 1 1.837 0l7.948 3.974A2 2 0 0 1 22 8z|M6 13h12|M6 17h12',
    'badge': 'M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76',
    'badge-check': 'M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76|m16 9-5.5 5.5L8 12',
    'bandage': 'M10 10.01h.01|M10 14.01h.01|M14 10.01h.01|M14 14.01h.01|M18 6v12|M6 6v12|M4 6H20A2 2 0 0 1 22 8V16A2 2 0 0 1 20 18H4A2 2 0 0 1 2 16V8A2 2 0 0 1 4 6Z',
    'brick-wall-fire': 'M16 3v2.107|M17 9c1 3 2.5 3.5 3.5 4.5A5 5 0 0 1 22 17a5 5 0 0 1-10 0c0-.3 0-.6.1-.9a2 2 0 1 0 3.3-2C13 11.5 16 9 17 9|M21 8.274V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.938|M3 15h5.253|M3 9h8.228|M8 15v6|M8 3v6',
    'certificate': 'M12 10H6|m20.69 15.479 1.29 4.88a.5.5 0 01-.698.591l-1.843-.849a1 1 0 00-.879.001l-1.846.85a.5.5 0 01-.692-.593l1.29-4.88|M22 6.675V6a2 2 0 00-2-2H4a2 2 0 00-2 2v12a2 2 0 002 2h8|M6 14h4|M16 13A3 3 0 1 0 22 13A3 3 0 1 0 16 13Z',
    'copy': 'M10 8H20A2 2 0 0 1 22 10V20A2 2 0 0 1 20 22H10A2 2 0 0 1 8 20V10A2 2 0 0 1 10 8Z|M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2',
    'fingerprint': 'M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4|M14 13.12c0 2.38 0 6.38-1 8.88|M17.29 21.02c.12-.6.43-2.3.5-3.02|M2 12a10 10 0 0 1 18-6|M2 16h.01|M21.8 16c.2-2 .131-5.354 0-6|M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2|M8.65 22c.21-.66.45-1.32.57-2|M9 6.8a6 6 0 0 1 9 5.2v2',
    'gift': 'M12 7v14|M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8|M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5|M4 7H20A1 1 0 0 1 21 8V10A1 1 0 0 1 20 11H4A1 1 0 0 1 3 10V8A1 1 0 0 1 4 7Z',
    'radar': 'M19.07 4.93A10 10 0 0 0 6.99 3.34|M4 6h.01|M2.29 9.62a10 10 0 1 0 19.02-1.27|M16.24 7.76a6 6 0 1 0-8.01 8.91|M12 18h.01|M17.99 11.66a6 6 0 0 1-2.22 5.01|M10 12A2 2 0 1 0 14 12A2 2 0 1 0 10 12Z|m13.41 10.59 5.66-5.66',
    'signature': 'm21 17-2.156-1.868A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-2.545-3.991-3.97-8.5-4a1 1 0 0 0 0 5c4.153 0 4.745-11.295 5.708-13.5a2.5 2.5 0 1 1 3.31 3.284|M3 21h18',
    'ticket': 'M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z|M13 5v2|M13 17v2|M13 11v2',
    'worm': 'm19 12-1.5 3|M19.63 18.81 22 20|M6.47 8.23a1.68 1.68 0 0 1 2.44 1.93l-.64 2.08a6.76 6.76 0 0 0 10.16 7.67l.42-.27a1 1 0 1 0-2.73-4.21l-.42.27a1.76 1.76 0 0 1-2.63-1.99l.64-2.08A6.66 6.66 0 0 0 3.94 3.9l-.7.4a1 1 0 1 0 2.55 4.34z',
    'bell': 'M10.268 21a2 2 0 0 0 3.464 0|M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326',
    'boxes': 'M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3z|m7 16.5-4.74-2.85|m7 16.5 5-3|M7 16.5v5.17|M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5z|m17 16.5-5-3|m17 16.5 4.74-2.85|M17 16.5v5.17|M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0z|M12 8 7.26 5.15|m12 8 4.74-2.85|M12 13.5V8',
    'cloud-upload': 'M12 13v8|M5 16.75A7 7 0 1115.71 9h1.79a4.5 4.5 0 011.5 8.742|m9 16 3-3 3 3',
    'file-check': 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z|M14 2v5a1 1 0 0 0 1 1h5|m9 15 2 2 4-4',
    'file-clock': 'M14 2v5a1 1 0 001 1h5|M14.5 22H18a2 2 0 002-2V8a2.4 2.4 0 00-.706-1.706l-3.588-3.588A2.4 2.4 0 0014 2H6a2 2 0 00-2 2v4.512|M7 15.5v1.7l1 .625|M2 17A5 5 0 1 0 12 17A5 5 0 1 0 2 17Z',
    'git-commit': 'M9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12Z|M3 12L9 12|M15 12L21 12',
    'square-asterisk': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M12 8v8|m8.5 14 7-4|m8.5 10 7 4',
    'sticky-note': 'M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z|M15 3v5a1 1 0 0 0 1 1h5',
    'clock': 'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12Z|M12 6v6l4 2',
    'database-zap': 'M3 5A9 3 0 1 0 21 5A9 3 0 1 0 3 5Z|M3 5v14a9 3 0 0 0 12 2.84|M21 5v3|m21 12-3 5h4l-3 5|M3 12a9 3 0 0 0 11.59 2.87',
    'messages-square': 'M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z|M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1',
    'paint-bucket': 'M11 7 6 2|M18.992 12H2.041|M21.145 18.38A3.34 3.34 0 0 1 20 16.5a3.3 3.3 0 0 1-1.145 1.88c-.575.46-.855 1.02-.855 1.595A2 2 0 0 0 20 22a2 2 0 0 0 2-2.025c0-.58-.285-1.13-.855-1.595|m8.5 4.5 2.148-2.148a1.205 1.205 0 0 1 1.704 0l7.296 7.296a1.205 1.205 0 0 1 0 1.704l-7.592 7.592a3.615 3.615 0 0 1-5.112 0l-3.888-3.888a3.615 3.615 0 0 1 0-5.112L5.67 7.33',
    'waves': 'M2 12q2.5 2 5 0t5 0 5 0 5 0|M2 19q2.5 2 5 0t5 0 5 0 5 0|M2 5q2.5 2 5 0t5 0 5 0 5 0',
    'atom': 'M11 12A1 1 0 1 0 13 12A1 1 0 1 0 11 12Z|M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5|M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5',
    'ellipsis': 'M11 12A1 1 0 1 0 13 12A1 1 0 1 0 11 12Z|M18 12A1 1 0 1 0 20 12A1 1 0 1 0 18 12Z|M4 12A1 1 0 1 0 6 12A1 1 0 1 0 4 12Z',
    'file-braces': 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z|M14 2v5a1 1 0 0 0 1 1h5|M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1|M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1',
    'git-branch-plus': 'M6 3v12|M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6|M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6|M15 6a9 9 0 0 0-9 9|M18 15v6|M21 18h-6',
    'lock-keyhole': 'M11 16A1 1 0 1 0 13 16A1 1 0 1 0 11 16Z|M5 10H19A2 2 0 0 1 21 12V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V12A2 2 0 0 1 5 10Z|M7 10V7a5 5 0 0 1 10 0v3',
    'repeat-2': 'm2 9 3-3 3 3|M13 18H7a2 2 0 0 1-2-2V6|m22 15-3 3-3-3|M11 6h6a2 2 0 0 1 2 2v10',
    'square-stack': 'M4 10c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2|M10 16c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2|M16 14H20A2 2 0 0 1 22 16V20A2 2 0 0 1 20 22H16A2 2 0 0 1 14 20V16A2 2 0 0 1 16 14Z',
    'tree-deciduous': 'M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 0 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 0 1 3.24 5.65A4 4 0 0 1 16 19Z|M12 19v3',
    'block': 'M5 4.5h14v15H5z|M10 1.7v2.7m4 15.2v2.7|M7.8 8h2m2.7 0h3.7|M7.8 12h2m2.7 0h2|M7.8 16h2m2.7 0h3.7', // Drawn for the pairing table.
    'bar-chart': 'M5 21v-6|M12 21V9|M19 21V3',
    'bike': 'M12 17.5v-2.672a2 2 0 00-.586-1.414l-2.006-2.006a.5.5 0 01.053-.754l3.116-2.337a.5.5 0 01.716.123l1.113 1.67a2 2 0 001.664.89H17|*M15 5A1 1 0 1 0 17 5A1 1 0 1 0 15 5Z|M15 17.5A3.5 3.5 0 1 0 22 17.5A3.5 3.5 0 1 0 15 17.5Z|M2 17.5A3.5 3.5 0 1 0 9 17.5A3.5 3.5 0 1 0 2 17.5Z',
    'bone': 'M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z',
    'box-dashed': 'M12 12v3|M12 22v-3|m18.268 18.732 1.732-1a2 2 0 001-1.733V14|M20.7 7 18 8.552|M21 10V8a2 2 0 00-1-1.73l-1.732-1|M3 10V8a2 2 0 011-1.73l1.732-1|M3.3 7 6 8.552|m5.732 18.732-1.732-1A2 2 0 013 16v-2|m9.268 20.732 1.732 1a2 2 0 002-.002l1.732-.998|m9.268 3.27 1.732-1a2 2 0 012 0l1.732 1|m9.468 10.54 2.533 1.462 2.533-1.463',
    'brain': 'M12 18V5|M15 13a4.17 4.17 0 01-3-4 4.17 4.17 0 01-3 4|M17.707 6.294A3 3 0 1012 5a3 3 0 10-5.707 1.294|M17.996 5.125a4 4 0 012.526 5.77|M18 18a4 4 0 002-7.465|M19.967 17.482a4 4 0 11-7.967.517 4 4 0 11-7.967-.517|M6 18a4 4 0 01-2-7.465|M6.004 5.125a4 4 0 00-2.526 5.77',
    'calendar-check': 'M8 2v3|M16 2v3|M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M3 9h18|m9 15 2 2 4-4',
    'car': 'M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2|M5 17A2 2 0 1 0 9 17A2 2 0 1 0 5 17Z|M9 17h6|M15 17A2 2 0 1 0 19 17A2 2 0 1 0 15 17Z',
    'chart-bar': 'M3 3v16a2 2 0 0 0 2 2h16|M7 16h8|M7 11h12|M7 6h3',
    'chart-pie': 'M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z|M21.21 15.89A10 10 0 1 1 8 2.83',
    'circle-x': 'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12Z|m15 9-6 6|m9 9 6 6',
    'clipboard': 'M9 2H15A1 1 0 0 1 16 3V5A1 1 0 0 1 15 6H9A1 1 0 0 1 8 5V3A1 1 0 0 1 9 2Z|M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2',
    'credit-card': 'M4 5H20A2 2 0 0 1 22 7V17A2 2 0 0 1 20 19H4A2 2 0 0 1 2 17V7A2 2 0 0 1 4 5Z|M2 10L22 10|M6 14h2',
    'file-signature': 'M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z|M14.487 7.858A1 1 0 0 1 14 7V2|M20 19.645V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l2.516 2.516|M8 18h1',
    'gamepad': 'M6 12L10 12|M8 10L8 14|M15 13L15.01 13|M18 11L18.01 11|M4 6H20A2 2 0 0 1 22 8V16A2 2 0 0 1 20 18H4A2 2 0 0 1 2 16V8A2 2 0 0 1 4 6Z',
    'map': 'M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z|M15 5.764v15|M9 3.236v15',
    'menu': 'M4 5h16|M4 12h16|M4 19h16',
    'mouse-pointer': 'M12.586 12.586 19 19|M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z',
    'play': 'M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z',
    'rss': 'M4 11a9 9 0 0 1 9 9|M4 4a16 16 0 0 1 16 16|M4 19A1 1 0 1 0 6 19A1 1 0 1 0 4 19Z',
    'share': 'M12 2v13|m16 6-4-4-4 4|M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8',
    'shopping-cart': 'm2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18|M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25|M16 20A2 2 0 1 0 20 20A2 2 0 1 0 16 20Z|M6 20A2 2 0 1 0 10 20A2 2 0 1 0 6 20Z',
    'smartphone': 'M8 2H16A2 2 0 0 1 18 4V20A2 2 0 0 1 16 22H8A2 2 0 0 1 6 20V4A2 2 0 0 1 8 2Z|M12 18h.01',
    'spade': 'M12 18v4|M2 14.499a5.5 5.5 0 0 0 9.591 3.675.6.6 0 0 1 .818.001A5.5 5.5 0 0 0 22 14.5c0-2.29-1.5-4-3-5.5l-5.492-5.312a2 2 0 0 0-3-.02L5 8.999c-1.5 1.5-3 3.2-3 5.5',
    'sparkles': 'M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z|M20 2v4|M22 4h-4|M2 20A2 2 0 1 0 6 20A2 2 0 1 0 2 20Z',
    'terminal': 'M12 19h8|m4 17 6-6-6-6',
    'text': 'M21 5H3|M15 12H3|M17 19H3',
    'trash': 'M10 11v6|M14 11v6|M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6|M3 6h18|M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
    'triangle-alert': 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3|M12 9v4|M12 17h.01',
    'video': 'm16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5|M4 6H14A2 2 0 0 1 16 8V16A2 2 0 0 1 14 18H4A2 2 0 0 1 2 16V8A2 2 0 0 1 4 6Z',
    'volume': 'M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z',
    'wind': 'M12.8 19.6A2 2 0 1 0 14 16H2|M17.5 8a2.5 2.5 0 1 1 2 4H2|M9.8 4.4A2 2 0 1 1 11 8H2',
    'framebuffer': 'M2 5h20v14H2ZM5 8h4v4H5Zm5 0h4v4h-4Zm5 0h4v4h-4Z', // Drawn for the pairing table.
    'graphics-pipeline': 'M2 5h7v5H2Zm7 4h7v5H9Zm7 5h6v5h-6Z', // Drawn for the pairing table.
    'parallel-coordinates': 'M4 3v18m5-18v18m6-18v18m5-18v18M4 15l5-9 6 10 5-8', // Drawn for the pairing table.
    'shadow-map': 'M3 4h18v16H3ZM7 17l5-10 5 10Z', // Drawn for the pairing table.
    'fingerprint-pattern': 'M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4|M14 13.12c0 2.38 0 6.38-1 8.88|M17.29 21.02c.12-.6.43-2.3.5-3.02|M2 12a10 10 0 0 1 18-6|M2 16h.01|M21.8 16c.2-2 .131-5.354 0-6|M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2|M8.65 22c.21-.66.45-1.32.57-2|M9 6.8a6 6 0 0 1 9 5.2v2',
    'folder-root': 'M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2|M10 13A2 2 0 1 0 14 13A2 2 0 1 0 10 13Z|M12 15v5',
    'message-square-warning': 'M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z|M12 15h.01|M12 7v4',
    'package-search': 'M12 22V12|M20.27 18.27 22 20|M21 10.498V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l.98-.559|M3.29 7 12 12l8.71-5|m7.5 4.27 8.997 5.148|M16 16.5A2.5 2.5 0 1 0 21 16.5A2.5 2.5 0 1 0 16 16.5Z',
    'pencil': 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z|m15 5 4 4',
    'scan': 'M3 7V5a2 2 0 0 1 2-2h2|M17 3h2a2 2 0 0 1 2 2v2|M21 17v2a2 2 0 0 1-2 2h-2|M7 21H5a2 2 0 0 1-2-2v-2',
    'siren': 'M7 18v-6a5 5 0 1 1 10 0v6|M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z|M21 12h1|M18.5 4.5 18 5|M2 12h1|M12 2v1|m4.929 4.929.707.707|M12 12v6',
    'device-manager': 'M5 3h14v12H5ZM9 19h6m-3-4v4m-4-11h8m-5-2v4', // Drawn for the pairing table.
    'kernel-ring': 'M4 11a8 8 0 1 1 4 7m-4-7V5m0 6h6', // Drawn for the pairing table.
    'mount-point': 'M3 8h7l2 2h9v9H3ZM12 17v-4m-3 2h6', // Drawn for the pairing table.
    'positional-parameter': 'M3 6h18v12H3ZM9 6v12m6-12v12M6 10V14', // Drawn for the pairing table.
    'battery': 'M22 14v-4|M4 6H16A2 2 0 0 1 18 8V16A2 2 0 0 1 16 18H4A2 2 0 0 1 2 16V8A2 2 0 0 1 4 6Z',
    'camera': 'M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z|M9 13A3 3 0 1 0 15 13A3 3 0 1 0 9 13Z',
    'clipboard-pen-line': 'M9 2H15A1 1 0 0 1 16 3V5A1 1 0 0 1 15 6H9A1 1 0 0 1 8 5V3A1 1 0 0 1 9 2Z|M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-.5|M16 4h2a2 2 0 0 1 1.73 1|M8 18h1|M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z',
    'diff': 'M12 3v14|M5 10h14|M5 21h14',
    'disc': 'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12Z|M10 12A2 2 0 1 0 14 12A2 2 0 1 0 10 12Z',
    'file-json': 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z|M14 2v5a1 1 0 0 0 1 1h5|M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1|M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1',
    'plug-zap': 'M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z|m2 22 3-3|M7.5 13.5 10 11|M10.5 16.5 13 14|m18 3-4 4h6l-4 4',
    'rows-3': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M21 9H3|M21 15H3',
    'snowflake': 'm10 20-1.25-2.5L6 18|M10 4 8.75 6.5 6 6|m14 20 1.25-2.5L18 18|m14 4 1.25 2.5L18 6|m17 21-3-6h-4|m17 3-3 6 1.5 3|M2 12h6.5L10 9|m20 10-1.5 2 1.5 2|M22 12h-6.5L14 15|m4 10 1.5 2L4 14|m7 21 3-6-1.5-3|m7 3 3 6h4',
    'store': 'M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5|M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244|M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05',
    'utility-pole': 'M12 2v20|M2 5h20|M3 3v2|M7 3v2|M17 3v2|M21 3v2|m19 5-7 7-7-7',
    'wrench': 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z',
    'boot-device': 'M4 5h16v14H4ZM12 8v8m-4-4 4-4 4 4', // Drawn for the pairing table.
    'budget-alert': 'M5 17h14l-2-4v-3a5 5 0 0 0-10 0v3Zm5 3h4', // Drawn for the pairing table.
    'machine-image': 'M3 4q0-1 1-1h16q1 0 1 1v15H3z|M3 14h18M6 16.6h3m7 0h2|M8.5 6h7v5h-7z|M11 12h2', // Drawn for the pairing table.
    'power-fence': 'M3 6h18M3 18h18M7 6v12m10-12v12m-5-9-2 4h4l-2 4', // Drawn for the pairing table.
    'private-endpoint': 'M4 12h5m6 0h5M9 9h6v6H9ZM11 9V6a1 1 0 0 1 2 0v3', // Drawn for the pairing table.
    'resource-hierarchy': 'M2.5 4h6l2 2h10.8v14h-19z|M6 9v6h3m-3-3h3|M10 9.5h7v3h-7zM10 15h7v3h-7z', // Drawn for the pairing table.
    'spare-part': 'M4 5h16v14H4ZM8 10h8m-4-4v8', // Drawn for the pairing table.
    'temporary-credential': 'M4 6h16v12H4ZM8 12h.1m3 0h6', // Drawn for the pairing table.
    'virtual-ip': 'M4 6h16v12H4ZM8 9v6m4-6h4v4h-4v2', // Drawn for the pairing table.
    'battery-charging': 'm11 7-3 5h4l-3 5|M14.856 6H16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.935|M22 14v-4|M5.14 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2.936',
    'file-diff': 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z|M9 10h6|M12 13V7|M9 17h6',
    'file-plus': 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z|M14 2v5a1 1 0 0 0 1 1h5|M9 15h6|M12 18v-6',
    'file-question-mark': 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z|M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5|M12 17h.01',
    'hard-drive-download': 'M10 18h.01|M12 2v8|m15 7-3 3-3-3|M6 18h.01|M4 14H20A2 2 0 0 1 22 16V20A2 2 0 0 1 20 22H4A2 2 0 0 1 2 20V16A2 2 0 0 1 4 14Z',
    'hard-drive-upload': 'M10 18h.01|M12 2v8|M4 14H20A2 2 0 0 1 22 16V20A2 2 0 0 1 20 22H4A2 2 0 0 1 2 20V16A2 2 0 0 1 4 14Z|M6 18h.01|m15 5-3-3-3 3',
    'images': 'm22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16|M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2|*M12 7A1 1 0 1 0 14 7A1 1 0 1 0 12 7Z|M10 2H20A2 2 0 0 1 22 4V14A2 2 0 0 1 20 16H10A2 2 0 0 1 8 14V4A2 2 0 0 1 10 2Z',
    'list-start': 'M3 5h6|M3 12h13|M3 19h13|m16 8-3-3 3-3|M21 19V7a2 2 0 0 0-2-2h-6',
    'server-off': 'M7 2h13a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-5|M10 10 2.5 2.5C2 2 2 2.5 2 5v3a2 2 0 0 0 2 2z|M22 17v-1a2 2 0 0 0-2-2h-1|M4 14a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16.5l1-.5.5.5-8-8z|M6 18h.01|m2 2 20 20',
    'cluster-map': 'M3 3h5v5H3Zm13 0h5v5h-5Zm-6 13h5v5h-5ZM6 8l5 8m7-8-5 8M8 5h8', // Drawn for the pairing table.
    'completion-queue': 'M3 5h18v14H3ZM9 5v14m6-14v14M4 12l1 2 3-4m2 2 1 2 3-4', // Drawn for the pairing table.
    'data-chunk': 'M3 5h18v14H3ZM9 5v14m6-14v14M5 9h2m4 3h2m4 3h2', // Drawn for the pairing table.
    'disk-controller': 'M3 5h18v14H3ZM6 9h5v6H6Zm8 0h3l2 2m-5 4h5', // Drawn for the pairing table.
    'file-storage': 'M4 10h16v10H4ZM7 10V4h7l3 3v3M8 16h3', // Drawn for the pairing table.
    'flash-translation': 'M3 6l9-3 9 3-9 4ZM3 12l9 4 9-4M3 17l9 4 9-4m-12-4h6', // Drawn for the pairing table.
    'hardware-raid': 'M3 5h18v13H3ZM7 18v2m4-2v2m4-2v2m4-2v2M7 8h7v6H7Zm10 0h1m-1 4h1', // Drawn for the pairing table.
    'hot-spare': 'M4 8h16v11H4ZM7 15h3m5-1h2m-5-11v4m-2-2h4', // Drawn for the pairing table.
    'lifecycle-rule': 'M5 13a7 7 0 1 1 7 7m-7-7V8m0 5h5m2-5v5l3 2', // Drawn for the pairing table.
    'menu-board': 'M3 4q0-1 1-1h16q1 0 1 1v15H3z|M6 19v2m12-2v2|M5.5 14h13m-11.6-1a5.1 5.1 0 0 1 10.2 0|M12 6.2v1.5|M7 16.5h10', // Drawn for the pairing table.
    'object-version': 'M4 4h11v13H4Zm11 4h5v12H8v-3M7 8h5m-5 4h5', // Drawn for the pairing table.
    'parity-chunk': 'M3 5h18v14H3ZM9 5v14m6-14v14m1.5-7h3m-1.5-1.5v3', // Drawn for the pairing table.
    'request-queue': 'M3 11h7m-3-3 3 3-3 3m6-8h8v12h-8Zm4 0v12', // Drawn for the pairing table.
    'software-raid': 'M3 8h6m-3-3-3 3 3 3m15 5h-6m3-3 3 3-3 3M11 4h10v8H11ZM3 12h10v8H3Z', // Drawn for the pairing table.
    'container': 'M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z|M10 21.9V14L2.1 9.1|m10 14 11.9-6.9|M14 19.8v-8.1|M18 17.5V9.4',
    'history': 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8|M3 3v5h5|M12 7v5l4 2',
    'log-in': 'm10 17 5-5-5-5|M15 12H3|M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4',
    'panel-right': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M15 3v18',
    'power': 'M12 2v10|M18.4 6.6a9 9 0 1 1-12.77.04',
    'tags': 'M13.172 2a2 2 0 0 1 1.414.586l6.71 6.71a2.4 2.4 0 0 1 0 3.408l-4.592 4.592a2.4 2.4 0 0 1-3.408 0l-6.71-6.71A2 2 0 0 1 6 9.172V3a1 1 0 0 1 1-1z|M2 7v6.172a2 2 0 0 0 .586 1.414l6.71 6.71a2.4 2.4 0 0 0 3.191.193|*M10 6.5A0.5 0.5 0 1 0 11 6.5A0.5 0.5 0 1 0 10 6.5Z',
    'webhook': 'M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2|m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06|m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8',
    'cluster-autoscaler': 'M4 6h6v6H4Zm10 0h6v6h-6ZM9 15h6v6H9Zm3-10v5m-2.5-2.5h5', // Drawn for the pairing table.
    'cluster-dns': 'M3 5h8v6H3Zm10 8h8v6h-8ZM7 11v5h6m4-3V8h-6', // Drawn for the pairing table.
    'customresource': 'M5 4h14v16H5ZM8 8h6m-6 4h4m1 4h4m-2-2v4', // Drawn for the pairing table.
    'device-plugin': 'M7 4v5m10-5v5M5 9h14v3a7 7 0 0 1-14 0Zm7 10v3', // Drawn for the pairing table.
    'finalizer': 'M5 4h14v16H5ZM8 9h8m-8 5h3m1 1 2 2 4-4', // Drawn for the pairing table.
    'headless-service': 'M5 6h14v12H5ZM8 12h2m2 0h2m2 0h1', // Drawn for the pairing table.
    'hpa': 'M4 8h6v8H4Zm10 0h6v8h-6ZM8 5h8m-2-2 2 2-2 2', // Drawn for the pairing table.
    'ingress-controller': 'M5 4h14v16H5ZM2 12h11m-3-3 3 3-3 3m6-6v6', // Drawn for the pairing table.
    'log-collector': 'M5 4h14v16H5ZM8 8h7m-7 4h7m-3 3h5m-2-2 2 2-2 2', // Drawn for the pairing table.
    'operator': 'M5 5h14v14H5ZM8 12l4-4 4 4-4 4Z', // Drawn for the pairing table.
    'owner-object': 'M3 7l1.8-4 3.5 3.3L11.5 3 13 7v2H3z|M6 10l-3 2v5l4 2.5 4-2.5v-5l-4-2.5z|M12 13h4v2|M14 17l4-2 3.5 2v4l-3.5 2-4-2z', // Drawn for the pairing table.
    'persistentvolumeclaim': 'M4 7a8 3 0 1 0 16 0 8 3 0 1 0-16 0Zm0 0v10l4 2m8 0 4-2V7m-11 8h6m-3-3v6', // Drawn for the pairing table.
    'pod-phase': 'M8 10l4-2.4 4 2.4v4.5L12 17l-4-2.5z|M8.4 10.2l3.6 2 3.6-2m-3.6 2v4.4|M3.8 10a8.6 8.6 0 0 1 14.7-4l1.3 1.8m.1-4.4v4.5h-4.5|M20.2 14a8.6 8.6 0 0 1-14.7 4l-1.3-1.8m-.1 4.4v-4.5h4.5', // Drawn for the pairing table.
    'rolebinding': 'M4 6h7v12H4Zm9 3h7v6h-7M9 12h6', // Drawn for the pairing table.
    'service-proxy': 'M4 8h6m-3-3 3 3-3 3m7 5h6m-3-3 3 3-3 3M10 8h4v8h-4', // Drawn for the pairing table.
    'taint': 'M4 5h16v14H4ZM12 8l5 8H7Zm0 3v2m0 1h.1', // Drawn for the pairing table.
    'toleration': 'M4 5h16v14H4ZM8 12l3 3 5-6m-9 8h10', // Drawn for the pairing table.
    'vpa': 'M5 15h14v5H5Zm3-5h8m-4 4V3m-3 3 3-3 3 3', // Drawn for the pairing table.
    'git-commit-horizontal': 'M9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12Z|M3 12L9 12|M15 12L21 12',
    'layout-dashboard': 'M4 3H9A1 1 0 0 1 10 4V11A1 1 0 0 1 9 12H4A1 1 0 0 1 3 11V4A1 1 0 0 1 4 3Z|M15 3H20A1 1 0 0 1 21 4V7A1 1 0 0 1 20 8H15A1 1 0 0 1 14 7V4A1 1 0 0 1 15 3Z|M15 12H20A1 1 0 0 1 21 13V20A1 1 0 0 1 20 21H15A1 1 0 0 1 14 20V13A1 1 0 0 1 15 12Z|M4 16H9A1 1 0 0 1 10 17V20A1 1 0 0 1 9 21H4A1 1 0 0 1 3 20V17A1 1 0 0 1 4 16Z',
    'shield-alert': 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z|M12 8v4|M12 16h.01',
    'vault': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|*M7 7.5A0.5 0.5 0 1 0 8 7.5A0.5 0.5 0 1 0 7 7.5Z|m7.9 7.9 2.7 2.7|*M16 7.5A0.5 0.5 0 1 0 17 7.5A0.5 0.5 0 1 0 16 7.5Z|m13.4 10.6 2.7-2.7|*M7 16.5A0.5 0.5 0 1 0 8 16.5A0.5 0.5 0 1 0 7 16.5Z|m7.9 16.1 2.7-2.7|*M16 16.5A0.5 0.5 0 1 0 17 16.5A0.5 0.5 0 1 0 16 16.5Z|m13.4 13.4 2.7 2.7|M10 12A2 2 0 1 0 14 12A2 2 0 1 0 10 12Z',
    'black-box-probe': 'M4 7h16v10H4ZM6 12h3l2-3 3 6 2-3h2', // Drawn for the pairing table.
    'config-value': 'M3 6h18v12H3ZM9 6v12m6-12v12m-4-7h2m-2 3h2', // Drawn for the pairing table.
    'event-data': 'M4 5h16v14H4ZM8 10h2l2-3 2 6 2-3h2M8 16h8', // Drawn for the pairing table.
    'gitops-agent': 'M4 5h16v14H4ZM8 15V9m0 3h4l3-3m-3 3 3 3', // Drawn for the pairing table.
    'group-order': 'M5 9h14l-1 10H6Zm4 0V7a3 3 0 1 1 6 0v2m-5 5h4m-2-2v4', // Drawn for the pairing table.
    'policy-as': 'M5 4h14v16H5ZM10 9l-3 3 3 3m4-6 3 3-3 3', // Drawn for the pairing table.
    'runner': 'M5 6h14v12H5ZM10 9l5 3-5 3Z', // Drawn for the pairing table.
    'bot': 'M12 8V4H8|M6 8H18A2 2 0 0 1 20 10V18A2 2 0 0 1 18 20H6A2 2 0 0 1 4 18V10A2 2 0 0 1 6 8Z|M2 14h2|M20 14h2|M15 13v2|M9 13v2',
    'bot-message-square': 'M12 6V2H8|M15 11v2|M2 12h2|M20 12h2|M20 16a2 2 0 0 1-2 2H8.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 4 20.286V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z|M9 11v2',
    'brain-circuit': 'M12 13h4|M12 18h6a2 2 0 012 2v1|M12 8h8|M12 9a4.17 4.17 0 01-3 4|M16 8V5a2 2 0 012-2|M6 18a4 4 0 01-2-7.465|M6.004 5.125a4 4 0 00-2.526 5.77|M6.294 6.294A3 3 0 1112 5v13a4 4 0 11-7.967-.518|*M15.5 13A0.5 0.5 0 1 0 16.5 13A0.5 0.5 0 1 0 15.5 13Z|*M17.5 3A0.5 0.5 0 1 0 18.5 3A0.5 0.5 0 1 0 17.5 3Z|*M19.5 21A0.5 0.5 0 1 0 20.5 21A0.5 0.5 0 1 0 19.5 21Z|*M19.5 8A0.5 0.5 0 1 0 20.5 8A0.5 0.5 0 1 0 19.5 8Z',
    'calendar-days': 'M8 2v3|M16 2v3|M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M3 9h18|M8 13h.01|M12 13h.01|M16 13h.01|M8 17h.01|M12 17h.01|M16 17h.01',
    'car-front': 'm21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8|M7 14h.01|M17 14h.01|M5 10H19A2 2 0 0 1 21 12V16A2 2 0 0 1 19 18H5A2 2 0 0 1 3 16V12A2 2 0 0 1 5 10Z|M5 18v2|M19 18v2',
    'gauge': 'm12 14 4-4|M3.34 19a10 10 0 1 1 17.32 0',
    'goal': 'M12 13V2l8 4-8 4|M20.561 10.222a9 9 0 1 1-12.55-5.29|M8.002 9.997a5 5 0 1 0 8.9 2.02',
    'hospital': 'M12 7v4|M14 21v-3a2 2 0 0 0-4 0v3|M14 9h-4|M18 11h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2|M18 21V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16',
    'image-off': 'M2 2L22 22|M10.41 10.41a2 2 0 1 1-2.83-2.83|M13.5 13.5L6 21|M18 12L21 15|M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59|M21 15V5a2 2 0 0 0-2-2H9',
    'scan-face': 'M3 7V5a2 2 0 0 1 2-2h2|M17 3h2a2 2 0 0 1 2 2v2|M21 17v2a2 2 0 0 1-2 2h-2|M7 21H5a2 2 0 0 1-2-2v-2|M8 14s1.5 2 4 2 4-2 4-2|M9 9h.01|M15 9h.01',
    'scan-search': 'M3 7V5a2 2 0 0 1 2-2h2|M17 3h2a2 2 0 0 1 2 2v2|M21 17v2a2 2 0 0 1-2 2h-2|M7 21H5a2 2 0 0 1-2-2v-2|M9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12Z|m16 16-1.9-1.9',
    'stethoscope': 'M11 2v2|M5 2v2|M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1|M8 15a6 6 0 0 0 12 0v-3|M18 10A2 2 0 1 0 22 10A2 2 0 1 0 18 10Z',
    // Not in Lucide (2026-12-24, os/deadlock): one chopstick, square at the thick end with a band, thin at the tip. Wider
    // than the 24 box, so that it still reads as a long stick on a disc.
    'chopstick': 'M-10 18.6L31.4 2.6L33.6 8.2L-9.6 19.8Z|M24.6 5.2L26.4 10.1',
    'utensils': 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2|M7 2v20|M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7',
    'bike-ai': 'M4 15a3 3 0 1 0 6 0 3 3 0 1 0-6 0Zm10 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM8 14l4-7 4 7m-7-4h5', // Drawn for the pairing table.
    'condition-action-rule': 'M4 6h7v12H4Zm10 2h6v8h-6m-3-4h3', // Drawn for the pairing table.
    'critic': 'M4 7h16v10H4ZM8 12l2 2 4-4m2 2h1', // Drawn for the pairing table.
    'crossword': '*M3 3h6v6H3zM15 9h6v6h-6zM9 15h6v6H9z|M3 3h18v18H3z|M9 3v18m6-18v18M3 9h18M3 15h18', // Drawn for the pairing table.
    'factored-state': 'M4 6h16v12H4ZM9 6v12m6-12v12M6 12h1m4 0h2m4 0h1', // Drawn for the pairing table.
    'go-board': 'M4 7v13h16V4H7M12 4v16M4 12h16|M1.7 4a2.3 2.3 0 1 0 4.6 0 2.3 2.3 0 1 0-4.6 0|*M9.9 4a2.1 2.1 0 1 0 4.2 0 2.1 2.1 0 1 0-4.2 0M1.9 12a2.1 2.1 0 1 0 4.2 0 2.1 2.1 0 1 0-4.2 0', // Drawn for the pairing table.
    'goal-based-agent': 'M4 16l5-6 4 2 6-7m-4 0h4v4M4 19h16', // Drawn for the pairing table.
    'learning-agent': 'M4 9l8-4 8 4-8 4Zm3 2v5q5 4 10 0v-5', // Drawn for the pairing table.
    'learning-element': 'M4 6h16v12H4ZM8 14l3-3 2 2 4-4', // Drawn for the pairing table.
    'machine': 'M4 5h16v14H4ZM8 9h7v4H8Zm0 7h8', // Drawn for the pairing table.
    'model-based-agent': 'M4 5h16v14H4ZM8 9h5v6H8Zm5 3h4m-2-2 2 2-2 2', // Drawn for the pairing table.
    'movie-ai': 'M4 8h16v11H4ZM4 8l15-5m-8 8 5 3-5 3Z', // Drawn for the pairing table.
    'navigation-ai': 'M4 18l4-9 6 4 6-8m-5 0h5v5', // Drawn for the pairing table.
    'photo-classifier': 'M2.5 4h12v11h-12z|M4.5 12.5l3.2-3.2 2 2 2-1.7 1.4 1.5|M11 6.5h.1|M8 16v2h5|M14 15.5l2.5-2.5h4v4l-4 4-3-3z|M18.5 15.3h.1', // Drawn for the pairing table.
    'rule-base': 'M3 4.5q0-1.5 2-1.5h14v15H5q-2 0-2 2z|M3 20q0 1 2 1h15M6 4v13|M9 8l2.5-2 2.5 2-2.5 2z|M11.5 10v3h4m-2-2 2 2-2 2', // Drawn for the pairing table.
    'simple-reflex': 'M5 7h5m-2-2 2 2-2 2m1 9 9-12m-4 0h4v4', // Drawn for the pairing table.
    'structured-state': 'M3 3.5h18v17H3z|M3 8h18M10 8v12|M5.5 11.5h2m5.3 0h5.5M5.5 16h2m5.3 0h3.5', // Drawn for the pairing table.
    'x-ray-image': 'M4 4h16v16H4ZM12 7v10m-3-7-2 3m8-3 2 3m-8-1-1 4m7-4 1 4', // Drawn for the pairing table.
    'arrow-up-right': 'M7 7h10v10|M7 17 17 7',
    'cloud-sun': 'M12 2v2|m4.93 4.93 1.41 1.41|M20 12h2|m19.07 4.93-1.41 1.41|M15.947 12.65a4 4 0 0 0-5.925-4.128|M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6',
    'equal': 'M5 9L19 9|M5 15L19 15',
    'mail-warning': 'M22 10.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h12.5|m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7|M20 14v4|M20 22v.01',
    'umbrella': 'M12 13v7a2 2 0 0 0 4 0|M12 2v2|M20.992 13a1 1 0 0 0 .97-1.274 10.284 10.284 0 0 0-19.923 0A1 1 0 0 0 3 13z',
    'candidate-marks': 'M4 4h16v16H4ZM7 8h2m6 0h2m-6 4h2m-6 4h2m6 0h2', // Drawn for the pairing table.
    'fol-sentence': 'M4 6h16v12H4ZM7 9l2 6 2-6m-3 4h2m3-1h4', // Drawn for the pairing table.
    'hmm': 'M4 4h6v5H4Zm10 0h6v5h-6ZM4 15h6v5H4Zm10 0h6v5h-6ZM10 7h4M7 9v6m10-6v6', // Drawn for the pairing table.
    'inference-engine': 'M4 7h5v10H4Zm11 0h5v10h-5M9 12h6m-3-3 3 3-3 3', // Drawn for the pairing table.
    'plan-hierarchy': 'M3 3v18m0-15h4m-4 7h6m-6 7h6|M8 4h7l3 2-3 2H8z|M10 11h7l3 2-3 2h-7z|M10 18h7l3 2-3 2h-7z', // Drawn for the pairing table.
    'rule-set': 'M3 3h18v18H3z|M6 8l2-2 2 2-2 2zM6 15.5l2-2 2 2-2 2z|M11.5 8h5.5m-2-2 2 2-2 2|M11.5 15.5h5.5m-2-2 2 2-2 2', // Drawn for the pairing table.
    'samples': 'M4 6h16v12H4ZM9 6v12m6-12v12M6 10h.1m6 3h.1m6-4h.1', // Drawn for the pairing table.
    'arrow-left-to-line': 'M3 19V5|m13 6-6 6 6 6|M7 12h14',
    'arrow-right-to-line': 'M17 12H3|m11 18 6-6-6-6|M21 5v14',
    'circle-dot': 'M11 12A1 1 0 1 0 13 12A1 1 0 1 0 11 12Z|M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12Z',
    'scan-line': 'M3 7V5a2 2 0 0 1 2-2h2|M17 3h2a2 2 0 0 1 2 2v2|M21 17v2a2 2 0 0 1-2 2h-2|M7 21H5a2 2 0 0 1-2-2v-2|M7 12h10',
    'swords': 'm13 19 6-6|M14.5 17.5 3.586 6.586A2 2 0 013 5.172V3h2.172a2 2 0 011.414.586L17.5 14.5|m14.828 6.172 2.586-2.586A2 2 0 0118.828 3H21v2.172a2 2 0 01-.586 1.414l-2.586 2.586|m16 16 4 4|m19 21 2-2|m5 14 4 4|m5 21-2-2|M7.5 16.5 4 20',
    'wand': 'M15 4V2|M15 16v-2|M8 9h2|M20 9h2|M17.8 11.8 19 13|M15 9h.01|M17.8 6.2 19 5|m3 21 9-9|M12.2 6.2 11 5',
    'contrast': 'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12Z|M12 18a6 6 0 0 0 0-12z',
    'frame': 'M22 6L2 6|M22 18L2 18|M6 2L6 22|M18 2L18 22',
    'list-filter': 'M2 5h20|M6 12h12|M9 19h6',
    'palette': 'M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z|*M13 6.5A0.5 0.5 0 1 0 14 6.5A0.5 0.5 0 1 0 13 6.5Z|*M17 10.5A0.5 0.5 0 1 0 18 10.5A0.5 0.5 0 1 0 17 10.5Z|*M6 12.5A0.5 0.5 0 1 0 7 12.5A0.5 0.5 0 1 0 6 12.5Z|*M8 7.5A0.5 0.5 0 1 0 9 7.5A0.5 0.5 0 1 0 8 7.5Z',
    'waypoints': 'm10.586 5.414-5.172 5.172|m18.586 13.414-5.172 5.172|M6 12h12|M10 20A2 2 0 1 0 14 20A2 2 0 1 0 10 20Z|M10 4A2 2 0 1 0 14 4A2 2 0 1 0 10 4Z|M18 12A2 2 0 1 0 22 12A2 2 0 1 0 18 12Z|M2 12A2 2 0 1 0 6 12A2 2 0 1 0 2 12Z',
    'panorama': 'M2 5q10 4.5 20 0v14q-10 4.5-20 0z|M2.4 15l4-3.5 3.4 3 4.4-4.2 7.2 5.1|M17 9v.1', // Drawn for the pairing table.
    'audio-lines': 'M2 10v3|M6 6v11|M10 3v18|M14 8v7|M18 5v13|M22 10v3',
    'audio-waveform': 'M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2',
    'headset': 'M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z|M21 16v2a4 4 0 0 1-4 4h-5',
    'shopping-bag': 'M16 10a4 4 0 0 1-8 0|M3.103 6.034h17.794|M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z',
    'text-cursor': 'M17 22h-1a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4h1|M7 22h1a4 4 0 0 0 4-4|M7 2h1a4 4 0 0 1 4 4',
    'minus': 'M5 12h14',
    'mountain': 'm8 3 4 8 5-5 5 15H2z',
    'percent': 'M19 5L5 19|M4 6.5A2.5 2.5 0 1 0 9 6.5A2.5 2.5 0 1 0 4 6.5Z|M15 17.5A2.5 2.5 0 1 0 20 17.5A2.5 2.5 0 1 0 15 17.5Z',
    'maze': 'M4 4h16v16H4ZM4 9h7v6h4V9h5m-8 11v-2', // Drawn for the pairing table.
    'chart-scatter': '*M7 7.5A0.5 0.5 0 1 0 8 7.5A0.5 0.5 0 1 0 7 7.5Z|*M18 5.5A0.5 0.5 0 1 0 19 5.5A0.5 0.5 0 1 0 18 5.5Z|*M11 11.5A0.5 0.5 0 1 0 12 11.5A0.5 0.5 0 1 0 11 11.5Z|*M7 16.5A0.5 0.5 0 1 0 8 16.5A0.5 0.5 0 1 0 7 16.5Z|*M17 14.5A0.5 0.5 0 1 0 18 14.5A0.5 0.5 0 1 0 17 14.5Z|M3 3v16a2 2 0 0 0 2 2h16',
    'monitor': 'M4 3H20A2 2 0 0 1 22 5V15A2 2 0 0 1 20 17H4A2 2 0 0 1 2 15V5A2 2 0 0 1 4 3Z|M8 21L16 21|M12 17L12 21',
    'bookmark': 'M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z',
    'file-input': 'M14 2v5a1 1 0 001 1h5|M4 11V4a2 2 0 012-2h8a2.4 2.4 0 011.706.706l3.588 3.588A2.4 2.4 0 0120 8v12a2 2 0 01-2 2H6a2 2 0 01-2-2v-1|M4 15h8|m9 18 3-3-3-3',
    'ruler': 'M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z|m14.5 12.5 2-2|m11.5 9.5 2-2|m8.5 6.5 2-2|m17.5 15.5 2-2',
    'scissors': 'M3 6A3 3 0 1 0 9 6A3 3 0 1 0 3 6Z|M8.12 8.12 12 12|M20 4 8.12 15.88|M3 18A3 3 0 1 0 9 18A3 3 0 1 0 3 18Z|M14.8 14.8 20 20',
    'sprout': 'M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3|M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4|M5 21h14',
    'trophy': 'M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2|M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2|M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3|M4 22h16|M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z|M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3',
    'cloud': 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9',
    'door-open': 'M10 21H2|M10 3H7a2 2 0 00-2 2v16|M14 12h.01|M19 21V5a2 2 0 00-1.675-1.974l-6.163-1.013A1 1 0 0010 3v18a1 1 0 001.124.992z|M22 21h-3',
    'flask-conical': 'M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2|M6.453 15h11.094|M8.5 2h7',
    'laptop': 'M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z|M20.054 15.987H3.946',
    'calendar-sync': 'M11 10v4h4|m11 14 1.535-1.605a5 5 0 018 1.5|M16 2v3|m21 18-1.535 1.605a5 5 0 01-8-1.5|M21 22v-4h-4|M21 8.517V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h3.517|M3 9h4|M8 2v3',
    'sliders-horizontal': 'M10 5H3|M12 19H3|M14 3v4|M16 17v4|M21 12h-9|M21 19h-5|M21 5h-7|M8 10v4|M8 12H3',
    'cloud-sync': 'm17 18-1.535 1.605a5 5 0 0 1-8-1.5|M17 22v-4h-4|M20.996 15.251A4.5 4.5 0 0 0 17.495 8h-1.79a7 7 0 1 0-12.709 5.607|M7 10v4h4|m7 14 1.535-1.605a5 5 0 0 1 8 1.5',
    'scaling': 'M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7|M14 15H9v-5|M16 3h5v5|M21 3 9 15',
    'archive-restore': 'M12 13v8|M20 8v11a2 2 0 01-2 2h-2|M4 8v11a2 2 0 002 2h2|m9 16 3-3 3 3|M3 3H21A1 1 0 0 1 22 4V7A1 1 0 0 1 21 8H3A1 1 0 0 1 2 7V4A1 1 0 0 1 3 3Z',
    'copy-plus': 'M15 12L15 18|M12 15L18 15|M10 8H20A2 2 0 0 1 22 10V20A2 2 0 0 1 20 22H10A2 2 0 0 1 8 20V10A2 2 0 0 1 10 8Z|M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2',
    'list-check': 'M16 5H3|M16 12H3|M11 19H3|m15 18 2 2 4-4',
    'file-plus-2': 'M11.35 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v5.35|M14 2v5a1 1 0 0 0 1 1h5|M14 19h6|M17 16v6',
    'shield-minus': 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z|M9 12h6',
    'briefcase-business': 'M12 12h.01|M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2|M22 13a18.15 18.15 0 0 1-20 0|M4 6H20A2 2 0 0 1 22 8V18A2 2 0 0 1 20 20H4A2 2 0 0 1 2 18V8A2 2 0 0 1 4 6Z',
    'chart-no-axes-column': 'M5 21v-6|M12 21V3|M19 21V9',
    'banknote': 'M4 6H20A2 2 0 0 1 22 8V16A2 2 0 0 1 20 18H4A2 2 0 0 1 2 16V8A2 2 0 0 1 4 6Z|M10 12A2 2 0 1 0 14 12A2 2 0 1 0 10 12Z|M6 12h.01M18 12h.01',
    'database-search': 'M21 11.693V5|m22 22-1.875-1.875|M3 12a9 3 0 0 0 8.697 2.998|M3 5v14a9 3 0 0 0 9.28 2.999|M15 18A3 3 0 1 0 21 18A3 3 0 1 0 15 18Z|M3 5A9 3 0 1 0 21 5A9 3 0 1 0 3 5Z',
    'footprints': 'M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0|M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0|M16 17h4|M4 13h4',
    'whole-word': 'M4 12A3 3 0 1 0 10 12A3 3 0 1 0 4 12Z|M10 9v6|M14 12A3 3 0 1 0 20 12A3 3 0 1 0 14 12Z|M14 7v8|M22 17v1c0 .5-.5 1-1 1H3c-.5 0-1-.5-1-1v-1',
    'milestone': 'M12 13v8|M12 3v3|M18.172 6a2 2 0 0 1 1.414.586l2.06 2.06a1.207 1.207 0 0 1 0 1.708l-2.06 2.06a2 2 0 0 1-1.414.586H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z',
    'activity': 'M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2',
    'list-video': 'M21 5H3|M10 12H3|M10 19H3|M15 12.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997a1 1 0 0 1-1.517-.86z',
    'shield-ellipsis': 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z|M8 12h.01|M12 12h.01|M16 12h.01',
    'contact-round': 'M16 2v2|M17.915 21a6 6 0 10-12 0|M8 2v2|M8 11A4 4 0 1 0 16 11A4 4 0 1 0 8 11Z|M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z',
    'book-open-check': 'M12 5v16|m16 12 2 2 4-4|M22 6V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2h4.001A2 2 0 0022 17v-1.344',
    'server-crash': 'M6 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2|M6 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2|M6 6h.01|M6 18h.01|m13 6-4 6h6l-4 6',
    'file-image': 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z|M14 2v5a1 1 0 0 0 1 1h5|M8 12A2 2 0 1 0 12 12A2 2 0 1 0 8 12Z|m20 17-1.296-1.296a2.41 2.41 0 0 0-3.408 0L9 22',
    'gallery-thumbnails': 'M5 3H19A2 2 0 0 1 21 5V15A2 2 0 0 1 19 17H5A2 2 0 0 1 3 15V5A2 2 0 0 1 5 3Z|M4 21h1|M9 21h1|M14 21h1|M19 21h1',
    'send-horizontal': 'M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z|M6 12h16',
    'clipboard-type': 'M9 2H15A1 1 0 0 1 16 3V5A1 1 0 0 1 15 6H9A1 1 0 0 1 8 5V3A1 1 0 0 1 9 2Z|M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2|M9 12v-1h6v1|M11 17h2|M12 11v6',
    'calendar-check-2': 'M19 3H5|M21 13V5|M21 5a2 2 0 0 0-2-2|M3 19a2 2 0 0 0 2 2|M3 5v14|M5 3a2 2 0 0 0-2 2|m16 19 2 2 4-4|M16 2v3|M3 9h18|M5 21h7.5|M8 2v3',
    'monitor-check': 'm9 10 2 2 4-4|M4 3H20A2 2 0 0 1 22 5V15A2 2 0 0 1 20 17H4A2 2 0 0 1 2 15V5A2 2 0 0 1 4 3Z|M12 17v4|M8 21h8',
    'file-chart-column': 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z|M14 2v5a1 1 0 0 0 1 1h5|M8 18v-1|M12 18v-6|M16 18v-3',
    'file-pen': 'M12.659 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v9.34|M14 2v5a1 1 0 0 0 1 1h5|M10.378 12.622a1 1 0 0 1 3 3.003L8.36 20.637a2 2 0 0 1-.854.506l-2.867.837a.5.5 0 0 1-.62-.62l.836-2.869a2 2 0 0 1 .506-.853z',
    'list-todo': 'M13 5h8|M13 12h8|M13 19h8|m3 17 2 2 4-4|M4 4H8A1 1 0 0 1 9 5V9A1 1 0 0 1 8 10H4A1 1 0 0 1 3 9V5A1 1 0 0 1 4 4Z',
    'notebook-text': 'M2 6h4|M2 10h4|M2 14h4|M2 18h4|M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2Z|M9.5 8h5|M9.5 12H16|M9.5 16H14',
    'map-pin-check': 'M19.43 12.935c.357-.967.57-1.955.57-2.935a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32.197 32.197 0 0 0 .813-.728|M9 10A3 3 0 1 0 15 10A3 3 0 1 0 9 10Z|m16 18 2 2 4-4',
    'git-compare': 'M15 18A3 3 0 1 0 21 18A3 3 0 1 0 15 18Z|M3 6A3 3 0 1 0 9 6A3 3 0 1 0 3 6Z|M13 6h3a2 2 0 0 1 2 2v7|M11 18H8a2 2 0 0 1-2-2V9',
    'file-check-2': 'M10.5 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v6|M14 2v5a1 1 0 0 0 1 1h5|m14 20 2 2 4-4',
    'monitor-cog': 'M12 17v4|m14.305 7.53.923-.382|m15.228 4.852-.923-.383|m16.852 3.228-.383-.924|m16.852 8.772-.383.923|m19.148 3.228.383-.924|m19.53 9.696-.382-.924|m20.772 4.852.924-.383|m20.772 7.148.924.383|M22 13v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7|M8 21h8|M15 6A3 3 0 1 0 21 6A3 3 0 1 0 15 6Z',
    'package-check': 'M12 22V12|m16 17 2 2 4-4|M21 11.127V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.32-.753|M3.29 7 12 12l8.71-5|m7.5 4.27 8.997 5.148',
    'bomb': 'M2 13A9 9 0 1 0 20 13A9 9 0 1 0 2 13Z|M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95|m22 2-1.5 1.5',
    'layout-template': 'M4 3H20A1 1 0 0 1 21 4V9A1 1 0 0 1 20 10H4A1 1 0 0 1 3 9V4A1 1 0 0 1 4 3Z|M4 14H11A1 1 0 0 1 12 15V20A1 1 0 0 1 11 21H4A1 1 0 0 1 3 20V15A1 1 0 0 1 4 14Z|M17 14H20A1 1 0 0 1 21 15V20A1 1 0 0 1 20 21H17A1 1 0 0 1 16 20V15A1 1 0 0 1 17 14Z',
    'between-horizontal-start': 'M9 3H20A1 1 0 0 1 21 4V9A1 1 0 0 1 20 10H9A1 1 0 0 1 8 9V4A1 1 0 0 1 9 3Z|m2 9 3 3-3 3|M9 14H20A1 1 0 0 1 21 15V20A1 1 0 0 1 20 21H9A1 1 0 0 1 8 20V15A1 1 0 0 1 9 14Z',
    'rewind': 'M12 6a2 2 0 0 0-3.414-1.414l-6 6a2 2 0 0 0 0 2.828l6 6A2 2 0 0 0 12 18z|M22 6a2 2 0 0 0-3.414-1.414l-6 6a2 2 0 0 0 0 2.828l6 6A2 2 0 0 0 22 18z',
    'book-lock': 'M18 6V4a2 2 0 1 0-4 0v2|M20 15v6a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20|M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H10|M13 6H19A1 1 0 0 1 20 7V10A1 1 0 0 1 19 11H13A1 1 0 0 1 12 10V7A1 1 0 0 1 13 6Z',
    'route-arrow-right': 'm18 22 3-3-3-3|M9 5h8.5a1 1 0 010 7h-11a1 1 0 000 7H21|M3 5A3 3 0 1 0 9 5A3 3 0 1 0 3 5Z',
    'package-plus': 'M12 22V12|M16 17h6|M19 14v6|M21 10.535V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.675-.955|M3.29 7 12 12l8.71-5|m7.5 4.27 8.997 5.148',
    'proportions': 'M4 4H20A2 2 0 0 1 22 6V18A2 2 0 0 1 20 20H4A2 2 0 0 1 2 18V6A2 2 0 0 1 4 4Z|M12 9v11|M2 9h13a2 2 0 0 1 2 2v9',
    'table-2': 'M3 9h18|M9 3v18|M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z',
    'layers-plus': 'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 .83.18 2 2 0 0 0 .83-.18l8.58-3.9a1 1 0 0 0 0-1.831z|M16 17h6|M19 14v6|M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 .825.178|M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l2.116-.962',
    'notebook-tabs': 'M2 6h4|M2 10h4|M2 14h4|M2 18h4|M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2Z|M15 2v20|M15 7h5|M15 12h5|M15 17h5',
    'pc-case': 'M7 2H17A2 2 0 0 1 19 4V20A2 2 0 0 1 17 22H7A2 2 0 0 1 5 20V4A2 2 0 0 1 7 2Z|M15 14h.01|M9 6h6|M9 10h6',
    'layout-grid-circles': 'M14 17.5A3.5 3.5 0 1 0 21 17.5A3.5 3.5 0 1 0 14 17.5Z|M14 6.5A3.5 3.5 0 1 0 21 6.5A3.5 3.5 0 1 0 14 6.5Z|M3 17.5A3.5 3.5 0 1 0 10 17.5A3.5 3.5 0 1 0 3 17.5Z|M3 6.5A3.5 3.5 0 1 0 10 6.5A3.5 3.5 0 1 0 3 6.5Z',
    'component': 'M15.536 11.293a1 1 0 0 0 0 1.414l2.376 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z|M2.297 11.293a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414L6.088 8.916a1 1 0 0 0-1.414 0z|M8.916 17.912a1 1 0 0 0 0 1.415l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.415l-2.377-2.376a1 1 0 0 0-1.414 0z|M8.916 4.674a1 1 0 0 0 0 1.414l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z',
    'file-code-2': 'M4 12.15V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-3.35|M14 2v5a1 1 0 0 0 1 1h5|m5 16-3 3 3 3|m9 22 3-3-3-3',
    'server-nas': 'M10 16V8|M14 16V8|M18 16V8|M6 12h.01|M6 16h.01|M4 4H20A2 2 0 0 1 22 6V18A2 2 0 0 1 20 20H4A2 2 0 0 1 2 18V6A2 2 0 0 1 4 4Z',
    'database-arrow-down': 'm16 19 3 3 3-3|M19 16v6|M21 12.536V5|M3 12a9 3 0 0 0 12.182 2.806|M3 5v14a9 3 0 0 0 10.318 2.968|M3 5A9 3 0 1 0 21 5A9 3 0 1 0 3 5Z',
    'database-cog': 'm14.305 19.53.923-.382|m15.228 16.852-.923-.383|m16.852 15.228-.383-.923|m16.852 20.772-.383.924|m19.148 15.228.383-.923|m19.53 21.696-.382-.924|m20.772 16.852.924-.383|m20.772 19.148.924.383|M21 10.5V5|M3 12a9 3 0 0 0 7.599 2.963|M3 5v14a9 3 0 0 0 8.148 2.987|M15 18A3 3 0 1 0 21 18A3 3 0 1 0 15 18Z|M3 5A9 3 0 1 0 21 5A9 3 0 1 0 3 5Z',
    'mouse-left': 'M12 7.318V10|M5 10v5a7 7 0 0 0 14 0V9c0-3.527-2.608-6.515-6-7|M5 4A2 2 0 1 0 9 4A2 2 0 1 0 5 4Z',
    'calendar-1': 'M11 13h1v4|M16 2v3|M3 9h18|M8 2v3|M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z',
    'clock-3': 'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12Z|M12 6v6h4',
    'barcode': 'M3 5v14|M8 5v14|M12 5v14|M17 5v14|M21 5v14',
    'gallery-vertical-end': 'M7 2h10|M5 6h14|M5 10H19A2 2 0 0 1 21 12V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V12A2 2 0 0 1 5 10Z',
    'combine': 'M14 3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1|M19 3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1|m7 15 3 3|m7 21 3-3H5a2 2 0 0 1-2-2v-2|M15 14H20A1 1 0 0 1 21 15V20A1 1 0 0 1 20 21H15A1 1 0 0 1 14 20V15A1 1 0 0 1 15 14Z|M4 3H9A1 1 0 0 1 10 4V9A1 1 0 0 1 9 10H4A1 1 0 0 1 3 9V4A1 1 0 0 1 4 3Z',
    'panels-left-right': 'M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z|M9 3v18|M15 3v18',
    'car-taxi-front': 'M10 2h4|m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8|M7 14h.01|M17 14h.01|M5 10H19A2 2 0 0 1 21 12V16A2 2 0 0 1 19 18H5A2 2 0 0 1 3 16V12A2 2 0 0 1 5 10Z|M5 18v2|M19 18v2',
    'tickets': 'm3.173 8.18 11-5a2 2 0 0 1 2.647.993L18.56 8|M6 10V8|M6 14v1|M6 19v2|M4 8H20A2 2 0 0 1 22 10V19A2 2 0 0 1 20 21H4A2 2 0 0 1 2 19V10A2 2 0 0 1 4 8Z',
    'ticket-plus': 'M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z|M9 12h6|M12 9v6',
    shirt: 'M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z',
    'cup-soda': 'm6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8|M5 8h14|M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0|m12 8 1-6h2',
    'hard-hat': 'M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5|M14 6a6 6 0 0 1 6 6v3|M4 15v-3a6 6 0 0 1 6-6|M3 15h18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z',
  };
  const LUCIDE_BOX = {transform: 'translate(-13 -13) scale(1.0833333)', 'stroke-width': 1.66, 'stroke-linejoin': 'round'};
  for (const [name, paths] of Object.entries(LUCIDE)) {
    icons[name] = g => {
      // A filled dot takes the colour of the lines (the stroke of the group the icon is drawn in).
      const art = make('g', {...LUCIDE_BOX, color: g.getAttribute('stroke') || INK}, g);
      for (const d of paths.split('|')) make('path', d.startsWith('*') ? {d: d.slice(1), fill: 'currentColor'} : {d}, art);
    };
  }
  function iconOf(name, who) {
    if (!icons[name]) throw new Error(`Stage.objects.${who}: no icon "${name}". Use one of ${Object.keys(icons).join(', ')}.`);
    return icons[name];
  }

  // ---- Layer plates and graph nodes ---------------------------------------------------------------------------
  // One face colour per template, whatever the object is (T1): what it is shows in its icon and name, colour is
  // for state only (guide 5.3).
  Stage.palette.layer = [['#f5f1ff', '#e6dffa'], ['#cfc0f5', '#bea8ef']];
  Stage.palette.node = [['#eef8ff', '#d3e5f9'], ['#adcef3', '#8cb7e6']];
  const LAYER = size.layer, NODE = size.node;
  // A bus band: .9 floor units wide, a little off the floor, in a light grey so the lines on it stand out.
  const BUS = {w: .9, h: 3, fill: '#d9e0dc'};
  const WIDE_NODE = new Set(['ellipse', 'double-ellipse', 'dashed-ellipse']);
  const inPolygon = ([px, py], polygon) => {
    let hit = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const [xi, yi] = polygon[i], [xj, yj] = polygon[j];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  // Invisible marks for the checks (check-stage.py, seats): the top a value card stands on (cg-seat) and each card's
  // top (cg-seated), and a card's foot on the board (cg-foot, a slot row's cards against each other), as floor boxes at a height, so the gap between a card and the edge of what it stands on is
  // measured on the screen (final review of programming input-output, parameters-return, higher-order F).
  const seatMark = (g, cls, x, y, w, d, z) => make('polygon', {class: cls, fill: 'none', stroke: 'none',
    points: [P(x - w / 2, y - d / 2, z), P(x + w / 2, y - d / 2, z), P(x + w / 2, y + d / 2, z), P(x - w / 2, y + d / 2, z)].map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}, g);
  // Screen distance from a point to a polygon's nearest edge.
  const edgeGap = ([px, py], polygon) => Math.min(...polygon.map((a, i) => {
    const b = polygon[(i + 1) % polygon.length], dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy);
  }));
  // Where a plate (width × height, centred) lies on a top face with room px to every edge, nearest the point it would
  // take (prefer), clear of a point to avoid (an icon, by clear px). The top's floor box is w × d at height h. null
  // when no place on the top keeps that room.
  const plateOnTop = ({w, d, h}, top, prefer, width, height, room, avoid, clear) => {
    let best = null;
    for (let i = 0; i <= 24; i++) for (let j = 0; j <= 12; j++) {
      const [x, y] = P(-w / 2 + w * i / 24, -d / 2 + d * j / 12, h);
      const corners = [[x - width / 2, y - height / 2], [x + width / 2, y - height / 2], [x + width / 2, y + height / 2 + 2], [x - width / 2, y + height / 2 + 2]];
      if (!corners.every(c => inPolygon(c, top) && edgeGap(c, top) >= room)) continue;
      if (avoid && Math.max(Math.abs(avoid[0] - x) - width / 2, Math.abs(avoid[1] - y) - height / 2) < clear) continue;
      const far = Math.hypot(x - prefer[0], y - prefer[1]);
      if (!best || far < best.far) best = {x, y, far};
    }
    return best && [best.x, best.y];
  };
  // The node's silhouette on the screen around (0, 0): the far half of its top rim and the near half of its foot.
  const NODE_RX = NODE.r * 14 * Math.SQRT2, NODE_RY = NODE.r * 7 * Math.SQRT2;
  // The notation for ER shapes (D13) gives each vertex its edge geometry, drawn with the
  // same low slab and colours as the original graph node. The symbol on top can still vary.
  const ER_PLATES = {
    rectangle: [[-24, -13], [24, -13], [24, 13], [-24, 13]],
    diamond: [[0, -16], [26, 0], [0, 16], [-26, 0]],
  };
  function erPlate(shape) {
    const key = shape === 'double-rectangle' ? 'rectangle' : shape === 'double-diamond' ? 'diamond' : shape;
    return Object.hasOwn(ER_PLATES, key) ? ER_PLATES[key] : null;
  }
  function drawErPlate(g, e, points) {
    const h = NODE.h;
    const side = points.map(([x, y]) => [x, y]);
    const top = points.map(([x, y]) => [x, y - h]);
    const poly = (pts, fill, stroke = INK, width = 1.6) => make('polygon', {
      points: pts.map(p => p.join(',')).join(' '), fill, stroke, 'stroke-width': width,
      'stroke-linejoin': 'round', class: 'cg-solid',
    }, g);
    poly(side, 'url(#cg-node-side)');
    poly(top, 'url(#cg-node-top)');
    if (e.shape.startsWith('double-')) poly(points.map(([x,y]) => [x * .78, y * .72 - h]), 'none', INK, 1.35);
    if (e.icon) icon(g, 0, -h, iconOf(e.icon, 'node'), .49);
    if (!e.name) return;
    const rx = Math.max(...points.map(([x]) => x)), ry = Math.max(...points.map(([,y]) => y));
    if (e.nameSide === 'below') pill(g, 0, ry + 16, e.name);
    else if (e.nameSide === 'left') pill(g, -rx - 16, -1, e.name, {align: 'right'});
    else pill(g, rx + 16, -1, e.name, {align: 'left'});
  }
  const discOutline = (X, Y, rx = NODE_RX, ry = NODE_RY) => Array.from({length: 18}, (_, i) => {
    const top = i < 9, a = Math.PI * (top ? 1 + i / 8 : (i - 9) / 8);
    return [X + rx * Math.cos(a), Y + ry * Math.sin(a) - (top ? NODE.h : 0)];
  });

  // ---- A plot on a screen turned to the reader ----------------------------------------------------------------
  // docs/stage-objects.md 2.1 T4, guide 3.1 좌표 평면: amounts (lengths, angles, heights, overlaps) are drawn face on,
  // on the glass of a screen turned to the reader, so axes and curves do not lean. Everything is in screen units on the
  // glass; every word is name-plate size (13.5), so it keeps 11.5px on the screen wherever the plates do.
  const FACING = size.facing;
  // Words and lines on the glass (Stage.GLASS, near black): light grey, the zero line a dimmer grey.
  const ON_GLASS = {ink: '#e2e6e9', zero: '#8a9399', title: '#f4f1ea'};
  // Series look different in shape and colour (and in grey): the first a solid line with round marks, the second a
  // dashed line with square marks, the third a dotted line with diamond marks. tone: the colour of a series' marks
  // and line, from the site's tones (guide 5.3) or 'sky', a colour with no meaning kept for telling series apart.
  const SERIES = [{tone: 'amber', dash: null, mark: 'round'}, {tone: 'sky', dash: '8 5', mark: 'square'}, {tone: 'violet', dash: '2 5', mark: 'diamond'}];
  // Plot lines, marks and legend samples share the front colours in guide 5.3.
  // Keep the neutral series on paper and leave photo overlays on their own tones.
  const LINE = {amber: '#fcc8a3', sky: '#adcef3', violet: '#cfc0f5', green: '#b7e9a3', teal: '#8ae5d0', gray: '#fffdf8', red: '#fbb1b0', paper: '#f4f1ea'};
  const MARK = {...Stage.tones, sky: ['#d9effd', '#174a66']};
  // Figure words carry no superscript or subscript letters (guide 3.1): write them out ('제곱미터', 'x 제곱').
  const SCRIPT = /[²³¹⁰-₟ᴬ-ᵪ]/;
  const plain = (text, where) => {
    const words = String(text);
    if (SCRIPT.test(words)) throw new Error(`Stage.objects.screen: "${words}" (${where}) has a superscript or subscript letter. Write it out in words.`);
    return words;
  };
  // A number as the figure writes it: no float noise, a real minus sign.
  const number = v => { const s = String(+(+v).toFixed(6)); return s.startsWith('-') ? '−' + s.slice(1) : s; };
  const axisName = a => a?.name ? (a.unit ? `${a.name} (${a.unit})` : a.name) : '';
  function ticksOf(a) {
    if (Array.isArray(a.ticks)) return a.ticks;
    const range = a.max - a.min;
    if (!(range > 0)) return [a.min];
    const raw = range / 4, base = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map(k => k * base).find(s => range / s <= 5) ?? base * 10;
    const out = [];
    for (let v = Math.ceil(a.min / step - 1e-9) * step; v <= a.max + 1e-9; v += step) out.push(+v.toFixed(9));
    return out;
  }
  // What a tick says: labels as a function or a {value: words} map (then only those ticks are named), else the number.
  const tickWords = (a, v) => typeof a.labels === 'function' ? a.labels(v) : a.labels ? a.labels[v] : number(v);
  // A series' points [[x, y], …]: values (y at x.min, x.min + step, …), points, or fn sampled across the x axis.
  function seriesPoints(s, x) {
    if (s.points) return s.points;
    if (s.values) return s.values.map((y, i) => [x.min + i * (x.step ?? 1), y]);
    if (s.fn) {
      const from = s.from ?? x.min, to = s.to ?? x.max, n = s.samples ?? 64;
      return Array.from({length: n + 1}, (_, i) => { const v = from + (to - from) * i / n; return [v, s.fn(v)]; });
    }
    return [];
  }
  const valueAt = (s, points, v) => s.fn ? s.fn(v) : points.find(([px]) => Math.abs(px - v) < 1e-9)?.[1];
  // A line through screen points: straight, or smooth through every point (Catmull-Rom).
  function curve(pts, smooth) {
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const b = pts[i], c = pts[i + 1];
      if (!smooth) { d += ` L${c[0].toFixed(1)} ${c[1].toFixed(1)}`; continue; }
      const a = pts[Math.max(0, i - 1)], n = pts[Math.min(pts.length - 1, i + 2)];
      const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], c2 = [c[0] - (n[0] - b[0]) / 6, c[1] - (n[1] - b[1]) / 6];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    return d;
  }
  // A mark of a series at (X, Y): round, square or diamond, filled with the tone; words: the value written in it.
  // A mark with words grows to hold them; one without is 16 across, so a mark that is the answer keeps 14px on the
  // screen (guide 5.2). reach: how far it reaches up and down from Y.
  // small: a mark without words drawn smaller (a series' small: true), for marks that sit close to a steep curve.
  // roomy (a series' roomy: true, v2.63): a mark with words keeps 4 px between the words' corners (half the width, 5 px
  // up and down) and the inside of its rim. Without it the rim is 3.5 px past the words' sides, so a round mark's rim
  // came within 2 to 3 px of the corners of '−5.8' and '1.1' and read as touching them (computing-basics request of
  // 2026-12-17, sound-depth step 1 F). New lessons give it; lessons published before keep their marks.
  const markHalf = (words, small, roomy) => words
    ? Math.max(10.5, roomy ? Math.hypot(Stage.textWidth(words, 13.5, 800) / 2, 5) + 4.7 : Stage.textWidth(words, 13.5, 800) / 2 + 3.5)
    : small ? 5 : 8;
  const reach = (shape, words, small, roomy) => markHalf(words, small, roomy) * (shape === 'diamond' ? 1.35 : 1);
  function mark(g, X, Y, shape, tone, words, small, roomy) {
    const fill = LINE[tone], ink = MARK[tone][1], half = markHalf(words, small, roomy), r = reach(shape, words, small, roomy);
    const style = {fill, stroke: INK, 'stroke-width': 1.4, 'data-answer': 'mark'};
    if (shape === 'square') make('rect', {x: (X - half).toFixed(1), y: (Y - half).toFixed(1), width: (half * 2).toFixed(1), height: (half * 2).toFixed(1), rx: words ? 3 : 1.5, ...style}, g);
    else if (shape === 'diamond') make('polygon', {points: [[X, Y - r], [X + r, Y], [X, Y + r], [X - r, Y]].map(p => p.map(n => n.toFixed(1)).join(',')).join(' '), ...style}, g);
    else make('circle', {cx: X.toFixed(1), cy: Y.toFixed(1), r: half.toFixed(1), ...style}, g);
    if (words) make('text', {x: X.toFixed(1), y: (Y + 4.7).toFixed(1), 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: ink}, g).textContent = words;
  }
  const words = (g, x, y, text, {anchor = 'middle', weight = 700, fill = ON_GLASS.ink} = {}) =>
    (make('text', {x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, 'font-size': 13.5, 'font-weight': weight, fill}, g).textContent = text);

  // The plot on the glass (gx, gy, gw, gh). spec: {title, titleTone, x, y, series, gaps, reveal} (see the screen).
  function plot(face, spec, gx, gy, gw, gh) {
    const x = {min: 0, max: 10, ...spec.x}, y = {min: 0, max: 10, ...spec.y};
    const series = (spec.series ?? []).map((s, i) => ({...SERIES[i % SERIES.length], ...s, index: i}));
    for (const s of series) if (!LINE[s.tone]) throw new Error(`Stage.objects.screen: no tone "${s.tone}" for a series. Use one of ${Object.keys(LINE).join(', ')}.`);
    const named = series.filter(s => s.name);
    const PAD = 10, ROW = 22;
    const xTicks = x.ticks === false ? [] : ticksOf(x), yTicks = y.ticks === false ? [] : ticksOf(y);
    const xWords = xTicks.map(v => tickWords(x, v)), yWords = yTicks.map(v => tickWords(y, v));
    const xName = plain(axisName(x), 'x axis'), yName = plain(axisName(y), 'y axis');
    [...xWords, ...yWords].forEach(t => t != null && plain(t, 'tick'));
    const gaps = spec.gaps ?? [];
    // Rows from the top: the title and the series' names, the y axis's name; from the bottom: the x ticks' words, and
    // under them a row for the gaps along x (never the ticks' row: words there read as a place on the axis, as
    // '0.001초' did in the blind gate of 2026-12-02). Columns: the y ticks' words on the left, the x axis's name on the
    // right.
    let top = gy + PAD;
    const head = spec.title || named.length;
    if (head) top += ROW;
    // A title on a pill (titleTone) is taller than a title in words: the y axis's name row goes 4 lower, or it stood 2 px
    // under the pill (computing-basics request 123, sound).
    if (yName) top += ROW - 2 + (spec.title && spec.titleTone ? 4 : 0);
    const yWidth = Math.max(0, ...yWords.filter(t => t != null).map(t => Stage.textWidth(t, 13.5, 700)));
    const left = gx + PAD + (yWidth ? yWidth + 9 : 0) + 2;
    let right = gx + gw - PAD - (xName ? Stage.textWidth(xName, 13.5, 700) + 10 : 0);
    const bars = series.filter(s => s.kind === 'bar');
    const step = x.step ?? 1;
    // Bars stand in slots, so the axis runs half a slot past the first and last.
    // x.slots: true keeps the bars' slots in a step with no bar yet (the axis the same in every step, computing-basics
    // request 129, data-bias).
    const [x0, x1] = bars.length || x.slots ? [x.min - step / 2, x.max + step / 2] : [x.min, x.max];
    const X = v => left + 6 + (v - x0) / ((x1 - x0) || 1) * (right - left - 12);
    const labelled = xWords.some(t => t != null);
    // gapRow: true keeps the row even with no gap yet, so the plot keeps its size when a gap appears in a later step.
    const gapRow = spec.gapRow === true || gaps.some(gap => (gap.axis ?? 'x') === 'x');
    let bottom = gy + gh - PAD;
    if (gapRow) bottom -= 34;
    if (labelled) bottom -= 21;
    let plotTop = top + 8;
    // equal: one unit is as long along x as along y, so a 30° turn or a right angle drawn in the plot looks it: the
    // longer side gives up its room (the axis ends sooner).
    if (spec.equal) {
      const ux = (right - left - 12) / ((x1 - x0) || 1), uy = (bottom - plotTop) / ((y.max - y.min) || 1), unit = Math.min(ux, uy);
      right = left + 12 + unit * (x1 - x0);
      plotTop = bottom - unit * (y.max - y.min);
    }
    const Y = v => bottom - (v - y.min) / ((y.max - y.min) || 1) * (bottom - plotTop);
    const g = make('g', {class: 'cg-solid cg-plot'}, face);
    // Axes, the zero line, ticks and their words.
    make('path', {d: `M${left} ${plotTop}V${bottom}H${right}`, fill: 'none', stroke: ON_GLASS.ink, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, g);
    if (y.min < 0 && y.max > 0 && y.zero !== false) make('path', {d: `M${left} ${Y(0).toFixed(1)}H${right}`, fill: 'none', stroke: ON_GLASS.zero, 'stroke-width': 1.2, 'stroke-dasharray': '4 4'}, g);
    // x.zero: true draws the dashed x = 0 line when 0 is inside x (the y axis of a plane whose axes cross at 0).
    if (x.zero === true && x0 < 0 && x1 > 0) make('path', {d: `M${X(0).toFixed(1)} ${plotTop}V${bottom}`, fill: 'none', stroke: ON_GLASS.zero, 'stroke-width': 1.2, 'stroke-dasharray': '4 4'}, g);
    yTicks.forEach((v, i) => {
      make('path', {d: `M${left - 5} ${Y(v).toFixed(1)}H${left}`, fill: 'none', stroke: ON_GLASS.ink, 'stroke-width': 1.4}, g);
      if (yWords[i] != null) words(g, left - 8, Y(v) + 4.7, yWords[i], {anchor: 'end'});
    });
    xTicks.forEach((v, i) => {
      make('path', {d: `M${X(v).toFixed(1)} ${bottom}V${bottom + 5}`, fill: 'none', stroke: ON_GLASS.ink, 'stroke-width': 1.4}, g);
      if (xWords[i] != null) words(g, X(v), bottom + 19, xWords[i]);
    });
    if (yName) words(g, gx + PAD, top - 7, yName, {anchor: 'start', weight: 750});
    if (xName) words(g, right + 10, bottom + 4.7, xName, {anchor: 'start', weight: 750});
    // The title top left (docs/stage-objects.md: a plot's name is on the glass, top left); the series' names top right.
    if (spec.title) {
      const title = plain(spec.title, 'title');
      if (spec.titleTone) pill(g, gx + PAD, gy + PAD + 10, title, {tone: spec.titleTone, align: 'left'});
      else words(g, gx + PAD, gy + PAD + 15, title, {anchor: 'start', weight: 800, fill: ON_GLASS.title});
    }
    let legend = gx + gw - PAD;
    for (const s of [...named].reverse()) {
      const name = plain(s.name, 'series'), wide = Stage.textWidth(name, 13.5, 700);
      // legend: 'near' starts each name right after its sample. The room is as wide as the wider language's name, so a
      // short Korean name set at its end stood off its own sample, nearer the next one (os/round-robin, os/scheduling).
      if (spec.legend === 'near') words(g, legend - wide, gy + PAD + 15, name, {anchor: 'start'});
      else words(g, legend, gy + PAD + 15, name, {anchor: 'end'});
      legend -= wide + 8;
      const ly = gy + PAD + 10;
      if (s.kind === 'interval') {
        make('rect', {x: legend - 26, y: ly - 5, width: 26, height: 10, rx: 2,
          fill: LINE[s.tone], stroke: INK, 'stroke-width': 1.2}, g);
      } else {
        if (s.kind !== 'scatter') make('path', {d: `M${(legend - 26).toFixed(1)} ${ly}H${legend.toFixed(1)}`, fill: 'none', stroke: LINE[s.tone], 'stroke-width': 2.4, 'stroke-dasharray': s.kind === 'bar' ? null : s.dash, 'stroke-linecap': 'round'}, g);
        // The sample shows a mark only when the series has marks: a bare curve's sample is its line alone.
        if (s.kind === 'dots' || s.kind === 'scatter' || s.kind === 'bar' || s.marks) mark(g, legend - 13, ly, s.mark, s.tone);
      }
      legend -= 26 + 14;
    }
    // Each series, in its own group (in Stage.result when it waits for the flowing value).
    const holderOf = item => item.reveal || spec.reveal ? Stage.result(g) : g;
    const base = y.min <= 0 && y.max >= 0 ? 0 : y.min;
    const marked = [], tagged = [];  // every mark drawn ([x, y, reach]) and the marks with a tag, placed after all series
    for (const s of series) {
      const holder = holderOf(s), stroke = LINE[s.tone];
      if (s.kind === 'interval') {
        for (const [from, to, lane] of s.intervals ?? []) {
          if (![from, to, lane].every(Number.isFinite) || from < x.min || to > x.max || from >= to || lane < y.min || lane > y.max)
            throw new Error('Stage.objects.screen: each interval needs [start, end, lane] within the plot.');
          make('rect', {x: X(from).toFixed(1), y: (Y(lane) - 8).toFixed(1),
            width: (X(to) - X(from)).toFixed(1), height: 16, rx: 2,
            fill: LINE[s.tone], stroke: INK, 'stroke-width': 1.2, 'data-answer': 'interval'}, holder);
        }
        continue;
      }
      const points = seriesPoints(s, x);
      // area: [a, …], one per point of a scatter or dots series: each point a circle whose area is its value (the
      // largest areaMax across, 52 by default), a bubble chart (hci-graphics request R5).
      if (s.area && (s.kind === 'scatter' || s.kind === 'dots')) {
        if (!Array.isArray(s.area) || s.area.length !== points.length || s.area.some(a => !(a > 0)))
          throw new Error('Stage.objects.screen: a series area gives one positive value for each point.');
        const most = Math.max(...s.area), R = (s.areaMax ?? 52) / 2;
        points.forEach(([px, py], i) => make('circle', {cx: X(px).toFixed(1), cy: Y(py).toFixed(1), r: (R * Math.sqrt(s.area[i] / most)).toFixed(1),
          fill: LINE[s.tone], 'fill-opacity': .85, stroke: INK, 'stroke-width': 1.4, 'data-answer': 'area-mark'}, holder));
        continue;
      }
      if (s.kind === 'scatter') {
        for (const [px, py] of points) mark(holder, X(px), Y(py), s.mark, s.tone, null, s.small);
        continue;
      }
      if (s.kind === 'bar') {
        // Bars share a slot only with the bar series that have a value at that x: a series that fills one slot alone
        // (a new bar added beside the bars of earlier steps, each waiting for its own value) stands full width.
        points.forEach(([v, h]) => {
          // floor: a value the bar starts from, so it stands on top of another bar in its slot (linux/bottlenecks: idle
          // time spent waiting, on top of busy time). A floored bar shares no width.
          const at = s.floor != null ? [s] : bars.filter(b => b.floor == null && seriesPoints(b, x).some(([u]) => u === v)), k = at.indexOf(s);
          const width = (X(x.min + step) - X(x.min)) * .72 / at.length;
          const bx = X(v) - width * at.length / 2 + width * k, from = Y(s.floor ?? base), to = Y((s.floor ?? 0) + h), barTop = Math.min(to, from), height = Math.abs(to - from);
          make('rect', {x: bx.toFixed(1), y: barTop.toFixed(1), width: width.toFixed(1), height: height.toFixed(1), rx: 2, fill: stroke, stroke: INK, 'stroke-width': 1.2, 'data-answer': 'bar'}, holder);
          // labelInside: the value stands in the middle of a bar tall enough to hold it; label as words is written as given.
          if (s.label) words(holder, bx + width / 2, s.labelInside && height >= 20 ? barTop + height / 2 + 5 : barTop - 6, plain(typeof s.label === 'string' ? s.label : number(h), 'bar'), {weight: 800, fill: s.labelInside && height >= 20 ? INK : stroke});
        });
        continue;
      }
      const screen = points.map(([v, h]) => [X(v), Y(h)]);
      // fill: {from, to, reveal} paints the area between the line and the x axis (or y.min) from x = from to x = to,
      // the probability a density gives a range.
      for (const area of s.fill ? [].concat(s.fill) : []) {
        const {from, to} = area;
        if (s.kind === 'dots' || !Number.isFinite(from) || !Number.isFinite(to) || from >= to || from < x.min || to > x.max)
          throw new Error('Stage.objects.screen: a series fill needs {from, to} within the x axis, from below to, on a line.');
        let edge;
        if (s.fn) edge = Array.from({length: 49}, (_, i) => { const v = from + (to - from) * i / 48; return [v, s.fn(v)]; });
        else {
          const at = v => { const k = points.findIndex(([u]) => u >= v); if (k <= 0) return points[Math.max(k, 0)][1];
            const [[a, ha], [b, hb]] = [points[k - 1], points[k]]; return ha + (hb - ha) * (v - a) / ((b - a) || 1); };
          edge = [[from, at(from)], ...points.filter(([u]) => u > from && u < to), [to, at(to)]];
        }
        const d = `M${X(from).toFixed(1)} ${Y(base).toFixed(1)}` + edge.map(([v, h]) => `L${X(v).toFixed(1)} ${Y(h).toFixed(1)}`).join('') + `L${X(to).toFixed(1)} ${Y(base).toFixed(1)}Z`;
        make('path', {d, fill: stroke, 'fill-opacity': .4, stroke: 'none', 'data-answer': 'area'}, holderOf(area.reveal ? area : s));
      }
      // arrow: true ends the line in an arrowhead at its last point (a vector's direction); the line stops short of
      // the tip so its round end stays inside the head.
      let line = screen;
      if (s.arrow && screen.length > 1) {
        const [ax, ay] = screen[screen.length - 2], [bx, by] = screen[screen.length - 1], len = Math.hypot(bx - ax, by - ay) || 1;
        const ux = (bx - ax) / len, uy = (by - ay) / len;
        line = [...screen.slice(0, -1), [bx - ux * 9, by - uy * 9]];
        make('polygon', {points: [[bx, by], [bx - ux * 14 - uy * 6.5, by - uy * 14 + ux * 6.5], [bx - ux * 14 + uy * 6.5, by - uy * 14 - ux * 6.5]].map(q => q.map(n => n.toFixed(1)).join(',')).join(' '),
          fill: stroke, stroke, 'stroke-width': 1, 'stroke-linejoin': 'round', 'data-answer': 'arrow'}, holder);
      }
      if (s.kind !== 'dots' && line.length > 1) make('path', {d: curve(line, s.kind === 'smooth'), fill: 'none', stroke, 'stroke-width': 2.4, 'stroke-dasharray': s.dash, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, holder);
      const marks = s.marks === true || (s.kind === 'dots' && s.marks == null) ? points.map(([v]) => v) : s.marks ?? [];
      marks.forEach((v, i) => {
        const h = valueAt(s, points, v);
        if (h == null) throw new Error(`Stage.objects.screen: the series "${s.name ?? s.index}" has no point at x = ${v}.`);
        const mx = X(v), my = Y(h), said = s.label ? plain(number(h), 'mark') : null, out = reach(s.mark, said, s.small, s.roomy);
        // Dashed drops from the mark to the x axis and to the y axis, stopping at the mark's edge.
        const drop = s.drop === true ? 'x' : s.drop;
        const dash = {fill: 'none', stroke, 'stroke-width': 1.3, 'stroke-dasharray': '3 3'};
        if ((drop === 'x' || drop === 'both') && Math.abs(bottom - my) > out) make('path', {d: `M${mx.toFixed(1)} ${bottom}V${(my + (my < bottom ? out : -out)).toFixed(1)}`, ...dash}, holder);
        if ((drop === 'y' || drop === 'both') && mx - left > out) make('path', {d: `M${left} ${my.toFixed(1)}H${(mx - out).toFixed(1)}`, ...dash}, holder);
        mark(holder, mx, my, s.mark, s.tone, said, s.small, s.roomy);
        marked.push([mx, my, out]);
        if (s.tag != null) tagged.push({holder, mx, my, out, text: plain(String(s.tag), 'tag'), tone: s.tone});
        // Order numbers (1, 2, 3) above the marks, the stage's one mark for order: only when the axis does not
        // already show the order.
        if (s.order) orderMark(holder, mx, my - out - 15, i + 1);
      });
    }
    // Tags (v2.71, guide 5.6-41): a mark's own name on the glass, beside it on the first side with room (right, left,
    // above, below, the four corners, then the same a step further out): inside the axes, 4 units off every mark and every other tag. A small screen has no room for a
    // legend, and marks told apart by shape alone were failed as unnamed points in all three blind reviews of
    // math/rotation-translation (2026-12-21). No side with room stops with an error naming the tag.
    const placedTags = [];
    for (const t of tagged) {
      const w = Stage.textWidth(t.text, 13.5, 800), gap = t.out + 5;  // gap: from the mark's centre to the words
      // The eight places round the mark, then the same eight a step further out (where a close mark blocks the near ones).
      // Above and below, the words also start at the mark's left edge or end at its right one (a long name on a narrow glass).
      const ring = (gap, d) => [[t.mx + gap, t.my + 4.7, 'start'], [t.mx - gap, t.my + 4.7, 'end'], [t.mx, t.my - gap - 3, 'middle'], [t.mx, t.my + gap + 12, 'middle'],
        [t.mx - t.out, t.my - gap - 3, 'start'], [t.mx + t.out, t.my - gap - 3, 'end'], [t.mx - t.out, t.my + gap + 12, 'start'], [t.mx + t.out, t.my + gap + 12, 'end'],
        [t.mx + d, t.my - d - 3, 'start'], [t.mx - d, t.my - d - 3, 'end'], [t.mx + d, t.my + d + 12, 'start'], [t.mx - d, t.my + d + 12, 'end']];
      const sides = [...ring(gap, t.out * .7 + 3), ...ring(gap + 12, t.out * .7 + 12)];
      const boxOf = ([bx, by, anchor]) => {
        const l = anchor === 'start' ? bx : anchor === 'end' ? bx - w : bx - w / 2;
        return [l, by - 10.5, l + w, by + 3];
      };
      // Inside the axes (right of the y axis, above the x axis), where no tick's words or axis line stand.
      const clear = ([l, t2, r, b]) => l >= left + 3 && r <= gx + gw - 3 && t2 >= gy + 3 && b <= bottom - 3
        && marked.every(([mx, my, out]) => mx + out + 4 <= l || mx - out - 4 >= r || my + out + 4 <= t2 || my - out - 4 >= b)
        && placedTags.every(([l2, t3, r2, b2]) => r2 + 4 <= l || l2 - 4 >= r || b2 + 4 <= t2 || t3 - 4 >= b);
      const side = sides.find(place => clear(boxOf(place)));
      if (!side) throw new Error(`Stage.objects.screen: no room on the glass beside its mark for the tag "${t.text}": make the screen larger, the axes wider, or the tag shorter.`);
      placedTags.push(boxOf(side));
      make('text', {x: side[0].toFixed(1), y: side[1].toFixed(1), 'text-anchor': side[2], 'font-size': 13.5, 'font-weight': 800, fill: LINE[t.tone], 'data-answer': 'tag'}, t.holder).textContent = t.text;
    }
    // Gaps: a bracket between two places on an axis, with its words (along x under the ticks' words, along y beside
    // x = at). Along x the bracket stands in its own row with its words right under it, and faint lines join its ends
    // to the axis where no tick's words stand in the way, like the lines of a measurement on a drawing.
    for (const gap of gaps) {
      const holder = holderOf(gap), color = LINE[gap.tone ?? 'amber'], said = plain(gap.text ?? '', 'gap');
      const line = {fill: 'none', stroke: color, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'};
      if ((gap.axis ?? 'x') === 'x') {
        const at = bottom + (labelled ? 21 : 0) + 10, a = X(gap.from), b = X(gap.to);
        for (const [v, end] of [[gap.from, a], [gap.to, b]]) {
          const named = xTicks.some((t, i) => xWords[i] != null && Math.abs(t - v) < 1e-9);
          if (!named && at - 4 - (bottom + 6) > 2) make('path', {d: `M${end.toFixed(1)} ${bottom + 6}V${at - 4}`, fill: 'none', stroke: color, 'stroke-width': 1.2, 'stroke-dasharray': '2 3', opacity: .8}, holder);
        }
        make('path', {d: `M${a.toFixed(1)} ${at - 4}V${at}H${b.toFixed(1)}V${at - 4}`, ...line}, holder);
        if (said) words(holder, (a + b) / 2, at + 16, said, {weight: 800, fill: color});
      } else {
        const bx = X(gap.at ?? x.max) + 10, a = Y(gap.from), b = Y(gap.to);
        make('path', {d: `M${bx - 4} ${a.toFixed(1)}H${bx}V${b.toFixed(1)}H${bx - 4}`, ...line}, holder);
        if (said) words(holder, bx + 6, (a + b) / 2 + 4.7, said, {anchor: 'start', weight: 800, fill: color});
      }
    }
    return g;
  }

  // The screen turned to the reader: the shared screen's parts in its materials, a flat foot, a thin neck and the
  // frame, its glass a level rectangle. It stands along the floor's diagonal, so its front face and the tops of its
  // foot and frame are rectangles on the screen, and nothing on it leans. The foot is a low plate under the neck, as on
  // the shared screen and on a real monitor: a taller box there read as a separate machine (a speaker, a recorder) in
  // the blind gate of 2026-12-02, and a line reaching it as sound coming out of it.
  function facingSize(e) {
    // Existing small monitors retain their 60 × 32 content area and a proportionate stand.
    const compact = e.facing !== 'viewer' && !e.plot && !e.ui;
    const w = e.w ?? (compact ? 60 : FACING.w), h = e.h ?? (compact ? 32 : FACING.h);
    const bezel = compact ? 5 : FACING.bezel, rim = compact ? 3 : FACING.rim;
    const W = w + bezel * 2, H = h + bezel * 2;
    const foot = W * (compact ? .30 : .15);
    const scale = W / 340 * (compact ? 2 : 1);
    const stand = {depth: FACING.foot.depth * scale, h: FACING.foot.h * scale, neck: FACING.foot.neck * scale,
      rise: (compact ? 30 : FACING.neck) * scale, radius: 8 * scale, scale};
    return {w, h, W, H, top: -stand.rise - H, foot, bezel, rim, compact, stand};
  }
  function facingOutlines(e) {
    const [X, Y] = P(e.x, e.y), {W, top, foot, rim, stand: F} = facingSize(e);
    const rect = (l, t, r, b) => [[X + l, Y + t], [X + r, Y + t], [X + r, Y + b], [X + l, Y + b]];
    return [rect(-foot, -F.depth - F.h, foot, F.depth), rect(-F.neck / 2, -F.rise - 2, F.neck / 2, -F.h), rect(-W / 2, top - rim, W / 2, -F.rise)];
  }
  function screenButton(face, button, gx, gy, w, h) {
    const {label, icon: mark, pressed = false} = button;
    // fill: the button's own colour (a colour as for a picture cell: 'red', 'green', '#767676'), for a lesson about
    // colour itself (hci-graphics request R1); its words turn white on a dark fill.
    const own = button.fill != null ? colourOf(button.fill, 'screen') : null;
    const buttonW = Math.max(72, Stage.textWidth(label, 20, 800) + (mark ? 80 : 40));
    const buttonH = 46;
    if (buttonW > w - 24 || buttonH > h - 24) throw new Error('Stage.objects.screen: the button does not fit its screen.');
    const x = gx + (w - buttonW) / 2, y = gy + (h - buttonH) / 2;
    make('rect', {x: gx + 7, y: gy + 7, width: w - 14, height: h - 14, rx: 5, fill: '#f0f4f2'}, face);
    make('rect', {x: x - .4, y: y + 3, width: buttonW + .8, height: buttonH, rx: 7, fill: '#9cafa7'}, face);
    make('rect', {x, y: y + (pressed ? 2 : 0), width: buttonW, height: buttonH, rx: 7,
      fill: own ?? (pressed ? '#c8dfd3' : '#fbfdfa'), stroke: INK, 'stroke-width': 1.7}, face);
    if (mark) icon(face, x + 26, y + buttonH / 2 + (pressed ? 2 : 0), iconOf(mark, 'screen'), 1);
    make('text', {x: x + buttonW / 2 + (mark ? 13 : 0), y: y + 30 + (pressed ? 2 : 0), 'text-anchor': 'middle',
      'font-size': 20, 'font-weight': 800, fill: own && !light(own) ? '#ffffff' : INK}, face).textContent = plain(label, 'button.label');
  }

  // The sample photo and its result overlays share the same drawing rectangle (D17).
  // Box coordinates and polygon vertices are fractions of the visible photo, measured from its top left.
  function screenPhoto(face, ui, x, y, w, h) {
    const aspect = ui.src ? ui.aspect ?? 96 / 56 : 96 / 56;
    if (!Number.isFinite(aspect) || aspect <= 0)
      throw new Error('Stage.objects.screen: the photo aspect ratio must be positive.');
    const height = Math.min(h - 14, (w - 18) / aspect), width = height * aspect;
    const left = x + (w - width) / 2, top = y + (h - height) / 2;
    if (ui.src) {
      make('image', {x: left, y: top, width, height, href: ui.src, preserveAspectRatio: 'none',
        style: ui.gray ? 'filter: grayscale(1)' : null, 'data-answer': 'picture'}, face);
    } else {
      const photo = make('g', {transform: `translate(${left + width / 2} ${top + height / 2})`}, face);
      picture(photo, height, {gray: ui.gray});
    }
    const overlays = ui.reveal ? Stage.result(face) : face;
    const inside = value => Number.isFinite(value) && value >= 0 && value <= 1;
    const colours = (tone = 'green') => {
      if (!MARK[tone]) throw new Error(`Stage.objects.screen: no photo overlay tone "${tone}".`);
      return MARK[tone];
    };
    for (const {points, tone} of ui.masks ?? []) {
      if (!Array.isArray(points) || points.length < 3 || points.some(([u, v]) => !inside(u) || !inside(v)))
        throw new Error('Stage.objects.screen: a photo mask needs three or more vertices inside the photo.');
      const [fill, stroke] = colours(tone);
      const polygon = points.map(([u, v]) => `${left + u * width},${top + v * height}`).join(' ');
      make('polygon', {points: polygon, fill, 'fill-opacity': .48, stroke, 'stroke-width': 2,
        'stroke-linejoin': 'round', 'data-answer': 'photo-mask'}, overlays);
    }
    for (const {x: u, y: v, w: span, h: tall, tone, label} of ui.boxes ?? []) {
      if (![u, v, span, tall, u + span, v + tall].every(inside) || !span || !tall)
        throw new Error('Stage.objects.screen: a photo box needs positive width and height inside the photo.');
      const [paper, stroke] = colours(tone);
      const bx = left + u * width, by = top + v * height;
      make('rect', {x: bx, y: by, width: span * width, height: tall * height,
        fill: 'none', stroke, 'stroke-width': 2.6, 'data-answer': 'photo-box'}, overlays);
      // label: the words a detector writes on its box ('고양이 0.92', a track number), on a tab in the box's colour
      // at its upper left, over the box's top edge (inside it when the box starts at the photo's top).
      if (label != null && label !== '') {
        const said = plain(label, 'photo box'), tabW = Stage.textWidth(said, 13.5, 800) + 10, tabH = 19;
        const ty = by - tabH + 1.3 >= top ? by - tabH + 1.3 : by - 1.3;
        make('rect', {x: bx - 1.3, y: ty, width: tabW, height: tabH, rx: 2, fill: stroke, 'data-answer': 'photo-label'}, overlays);
        make('text', {x: bx - 1.3 + 5, y: ty + 14, 'font-size': 13.5, 'font-weight': 800, fill: paper}, overlays).textContent = said;
      }
    }
  }

  // Fit an isometric drawing of the occupied 3D grid cells inside a flat screen (D16).
  function screenVoxels(face, cells, x, y, w, h) {
    if (!cells.length || cells.some(cell => cell.length !== 3 || cell.some(n => !Number.isInteger(n) || n < 0)))
      throw new Error('Stage.objects.screen: voxels need non-negative integer [x, y, z] cells.');
    const project = ([u, v, z]) => [(u - v) * .88, (u + v) * .44 - z];
    const faces = cells.map(([u, v, z]) => {
      const vertices = [[u,v,z+1],[u+1,v,z+1],[u+1,v+1,z+1],[u,v+1,z+1],
        [u+1,v,z],[u+1,v+1,z],[u,v+1,z]];
      return {depth: u + v, z, points: vertices.map(project)};
    });
    const positions = faces.flatMap(cube => cube.points);
    const left = Math.min(...positions.map(([px]) => px)), right = Math.max(...positions.map(([px]) => px));
    const top = Math.min(...positions.map(([, py]) => py)), bottom = Math.max(...positions.map(([, py]) => py));
    const scale = Math.min((w - 28) / (right - left), (h - 22) / (bottom - top));
    const originX = x + (w - (left + right) * scale) / 2;
    const originY = y + (h - (top + bottom) * scale) / 2;
    const faceIndices = [
      [[1,2,5,4], '#91a8a0'],
      [[2,3,6,5], '#acc3b6'],
      [[0,1,2,3], '#d8e4d7'],
    ];
    for (const {points} of faces.sort((a, b) => a.depth - b.depth || a.z - b.z)) {
      for (const [indices, fill] of faceIndices) {
        const polygon = indices.map(i => {
          const [px, py] = points[i];
          return `${originX + px * scale},${originY + py * scale}`;
        }).join(' ');
        make('polygon', {points: polygon, fill, stroke: '#4f7065', 'stroke-width': 1.5, 'stroke-linejoin': 'round'}, face);
      }
    }
  }

  // Screen contents (D10, D16, D17) stay inside the existing glass. Text, controls and drawn scenes
  // share the same inset, and the ordinary monitor keeps its original output drawing.
  function screenUi(face, ui, gx, gy, width, height) {
    // Opt in only for views computed from arriving values. Static comparisons remain visible.
    if (ui.reveal === true && ['parallel', 'controls'].includes(ui.kind)) face = Stage.result(face);
    if (ui.kind === 'button') return screenButton(face, ui, gx, gy, width, height);
    if (ui.kind === 'photo') return screenPhoto(face, ui, gx, gy, width, height);
    const x = gx + 8, y = gy + 8, w = width - 16, h = height - 16;
    const paint = (left, top, wide, tall, fill, stroke = INK) => make('rect', {
      x: left, y: top, width: wide, height: tall, rx: 5, fill, stroke, 'stroke-width': 1.25,
    }, face);
    const text = (left, top, value, size = 16, fill = INK, anchor = 'start', holder = face, weight = 750) => {
      make('text', {x: left, y: top, 'font-size': size, 'font-weight': weight, fill, 'text-anchor': anchor},
        holder).textContent = plain(value, 'ui text');
    };
    const line = (d, stroke = INK, sw = 1.7, fill = 'none') => make('path', {d, fill, stroke,
      'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, face);
    // paper, ink: the glass's background and the words' colour for text and link (a colour as for a picture cell),
    // for contrast lessons: light grey words on white (hci-graphics request R1).
    paint(x, y, w, h, ui.paper != null ? colourOf(ui.paper, 'screen') : '#edf3ef', 'none');
    if (ui.kind === 'pointer') {
      paint(x + 18, y + 19, w - 36, h - 40, '#fafcf8', '#b5c7bf');
      paint(x + w / 2 - 20, y + h / 2 - 15, 40, 30, '#c3ddd2', '#729c89');
      const ox = x + w / 2 + 12, oy = y + h / 2 - 10;
      line(`M${ox} ${oy}l24 16-11 3 7 13-6 3-7-14-7 9Z`, '#254038', 2.2, '#fffefa');
      return;
    }
    if (ui.kind === 'link' || ui.kind === 'text') {
      const value = ui.label;
      const X = x + w / 2, Y = y + h / 2 + 5;
      const ink = ui.ink != null ? colourOf(ui.ink, 'screen') : ui.kind === 'link' ? '#216884' : INK;
      text(X, Y, value, 20, ink, 'middle');
      if (ui.kind === 'link') {
        const half = Stage.textWidth(value, 20, 750) / 2;
        line(`M${X - half} ${Y + 4}h${2 * half}`, ink, 1.5);
      }
      return;
    }
    if (ui.kind === 'controls') {
      // A control is its words, or {label, fill, size}: fill its colour (as for a picture cell), size 'small' or
      // 'large' (a corner X beside a big button, Fitts's law). groups: [3, 3] sets them in one row, a wide gap
      // between the groups (proximity) (hci-graphics requests R1, R2).
      const controls = (ui.labels ?? []).map(c => typeof c === 'object' && c ? c : {label: c});
      const SIZE = {small: [.5, 26], normal: [1, 33], large: [1.5, 42]};
      for (const c of controls) if (c.size != null && !SIZE[c.size]) throw new Error(`Stage.objects.screen: a control size is small, normal or large, not "${c.size}".`);
      // Optional common regions and type weight for comparisons of visual hierarchy.
      if (ui.groupBorder && !ui.groups) throw new Error('screen: groupBorder needs groups.');
      const draw = (c, i, left, row, cw, ch) => {
        if (c.weight != null && !(Number.isInteger(c.weight) && c.weight >= 100 && c.weight <= 900))
          throw new Error('screen: weight must be an integer from 100 to 900.');
        const own = c.fill != null ? colourOf(c.fill, 'screen') : null;
        paint(left, row, cw, ch, own ?? (i === ui.selected ? '#bbd8cb' : '#fafcf9'), own ? INK : '#567f70');
        const size = c.fontSize ?? 16;
        if (!Number.isInteger(size) || size < 16 || size > ch - 6) throw new Error('screen: invalid button font size.');
        const ink = c.ink != null ? colourOf(c.ink, 'screen') : own && !light(own) ? '#ffffff' : INK;
        text(left + cw / 2, row + ch / 2 + 5.5 + (size - 16) / 3, c.label, size, ink, 'middle', face, c.weight ?? 750);
        // Fixed radiating marks stand for blinking, including in stills and reduced motion.
        if (c.blinkMark) {
          const mid = row + ch / 2;
          for (const [x0, sign] of [[left, 1], [left + cw, -1]]) {
            for (const dy of [-1, 0, 1]) line(`M${x0 + sign * 7} ${mid + dy * 8}l${sign * 6} ${-dy * 4}`, ink, 2);
          }
        }
      };
      if (ui.stacked) {
        const heights = controls.map(c => SIZE[c.size ?? 'normal'][1]);
        const height = heights.reduce((a, b) => a + b, 0) + (controls.length - 1) * 9;
        if (ui.groups || !controls.length || controls.length > 6 || height + 6 > h)
          throw new Error('screen: stacked controls require enough height and no groups.');
        let row = y + (h - height) / 2;
        controls.forEach((c, i) => {
          const width = (w - 20) * (c.size === 'small' ? .72 : 1);
          draw(c, i, x + (w - width) / 2, row, width, heights[i]);
          row += heights[i] + 9;
        });
        return;
      }
      if (ui.groups) {
        const groups = ui.groups;
        if (!Array.isArray(groups) || groups.some(n => !Number.isInteger(n) || n < 1) || groups.reduce((a, b) => a + b, 0) !== controls.length || controls.length > 6)
          throw new Error('Stage.objects.screen: controls groups count the controls in order, up to six in one row.');
        const IN = 8, OUT = 30, weight = c => SIZE[c.size ?? 'normal'][0];
        const unit = (w - 40 - IN * (controls.length - groups.length) - OUT * (groups.length - 1)) / controls.reduce((a, c) => a + weight(c), 0);
        let left = x + 20, i = 0;
        for (const n of groups) {
          if (ui.groupBorder) {
            const cells = controls.slice(i, i + n);
            const width = cells.reduce((sum, c) => sum + unit * weight(c), 0) + IN * (n - 1);
            const height = Math.max(...cells.map(c => SIZE[c.size ?? 'normal'][1]));
            paint(left - 7, y + (h - height) / 2 - 7, width + 14, height + 14, 'none', INK);
          }
          for (let k = 0; k < n; k++, i++) {
            const c = controls[i], cw = unit * weight(c), ch = SIZE[c.size ?? 'normal'][1];
            draw(c, i, left, y + (h - ch) / 2, cw, ch);
            left += cw + (k < n - 1 ? IN : OUT);
          }
        }
        return;
      }
      const columns = Math.min(3, controls.length), rows = Math.ceil(controls.length / columns);
      if (!columns || rows > 2) throw new Error('Stage.objects.screen: controls need one to six labels.');
      const cw = (w - 40 - (columns - 1) * 9) / columns, ch = 33;
      const top = y + (h - rows * ch - (rows - 1) * 9) / 2;
      controls.forEach((c, i) => {
        const left = x + 20 + (i % columns) * (cw + 9), row = top + Math.floor(i / columns) * (ch + 9);
        // A small control keeps the middle of its place; a large one fills it, a little taller.
        const [k, tall] = SIZE[c.size ?? 'normal'], wide = cw * Math.min(1, k);
        draw(c, i, left + (cw - wide) / 2, row + (ch - tall) / 2, wide, tall);
      });
      return;
    }
    if (['window','menu','dialog','form','terminal'].includes(ui.kind)) {
      // Without the title bar (bar: false) the window fills the glass but for a narrow margin.
      const edge = ui.bar === false ? [8, 8] : [19, 16];
      const left = x + edge[0], top = y + edge[1], wide = w - edge[0] * 2, tall = h - edge[1] * 2;
      paint(left, top, wide, tall, ui.kind === 'terminal' ? '#344941' : '#fbfcf7', '#758f83');
      // bar: false leaves out the title bar (no label or icon), and the rows start at the top (linux/terminal: a
      // terminal window that shows only its lines, so a long command line fits a smaller screen).
      const bar = ui.bar !== false;
      if (bar) paint(left + 2, top + 2, wide - 4, 26, '#cadcd3', 'none');
      if (bar && ui.icon) icon(face, left + 16, top + 15, iconOf(ui.icon, 'screen'), .52);
      if (bar && ui.label) text(left + (ui.icon ? 29 : 10), top + 20, ui.label);
      const rows = ui.rows ?? [];
      rows.forEach((value, i) => {
        const at = top + (bar ? 35 : 9) + i * (ui.kind === 'menu' ? 21 : 25);
        if (ui.kind === 'form') paint(left + 10, at, wide - 20, 23, '#f0f5f0', '#a9bfb4');
        if (ui.kind === 'menu' && i === ui.selected) paint(left + 6, at, wide - 12, 23, '#d1e5d7', 'none');
        // reveal: n makes the rows from index n on wait for the flowing value (linux/terminal: the shell's answer shows
        // in the window when it arrives; the line typed before it shows at once).
        const holder = Number.isInteger(ui.reveal) && i >= ui.reveal ? Stage.result(face) : face;
        text(left + 15, at + 17, value, 15, ui.kind === 'terminal' ? '#edf4e8' : INK, 'start', holder);
      });
      return;
    }
    if (ui.kind === 'mesh' || ui.kind === 'skeleton') {
      const px = (u, v) => [x + w * u, y + h * v];
      const points = ui.points ?? [[.28,.68],[.37,.28],[.64,.23],[.73,.56],[.48,.78],[.51,.48]];
      const edges = ui.edges ?? [[0,1],[1,2],[2,3],[3,4],[4,0],[0,5],[1,5],[2,5],[3,5],[4,5]];
      const projected = points.map(([u, v]) => px(u, v));
      edges.forEach(([i, j]) => line(`M${projected[i].join(' ')}L${projected[j].join(' ')}`, '#577c71', 2.2));
      projected.forEach(([cx, cy]) => make('circle', {cx, cy, r: 4.4, fill: '#c6ded4', stroke: '#34564c', 'stroke-width': 1.5}, face));
      return;
    }
    if (ui.kind === 'voxel') {
      const cells = ui.cells ?? [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,0,2]];
      return screenVoxels(face, cells, x, y, w, h);
    }
    if (ui.kind === 'render') {
      const X = q => x + q * w, Y = q => y + q * h;
      const panel = (points, color) => line('M' + points.map(([u,v]) => `${X(u)} ${Y(v)}`).join('L') + 'Z',
        '#748f83', 1.4, color).classList.add('cg-solid');
      // colours: {ceiling, wall, floor, top, left, right} (each a colour as for a picture cell) replace the drawing's
      // own greys, so a rendering lesson can show light falling on the faces (hci-graphics request R4).
      const tint = (key, own) => ui.colours?.[key] != null ? colourOf(ui.colours[key], 'screen') : own;
      for (const key of Object.keys(ui.colours ?? {})) if (!['ceiling','wall','floor','top','left','right'].includes(key))
        throw new Error(`Stage.objects.screen: no render face "${key}". Use ceiling, wall, floor, top, left or right.`);
      panel([[.06,.10],[.53,.34],[.93,.10],[.93,.34],[.53,.45],[.06,.34]], tint('ceiling', '#fafbf4'));
      panel([[.06,.34],[.53,.45],[.93,.34],[.93,.78],[.53,.86],[.06,.78]], tint('wall', '#bbcfc2'));
      panel([[.06,.78],[.53,.86],[.93,.78],[.93,.94],[.06,.94]], tint('floor', '#a7bbb6'));
      if (ui.object !== false) {
        panel([[.38,.59],[.52,.54],[.66,.60],[.52,.67]], tint('top', '#d1d9c7'));
        panel([[.38,.59],[.52,.67],[.52,.82],[.38,.73]], tint('left', '#abc0b6'));
        panel([[.52,.67],[.66,.60],[.66,.73],[.52,.82]], tint('right', '#97aea4'));
      }
      return;
    }
    if (['pie','vectors','parallel'].includes(ui.kind)) {
      const cx = x + w / 2, cy = y + h / 2;
      if (ui.kind === 'pie') {
        const r = Math.min(w, h) * .34;
        make('circle',{cx,cy,r,fill:'#b3cdbd',stroke:'#577a6e','stroke-width':1.6},face);
        line(`M${cx} ${cy}v-${r}a${r} ${r} 0 0 1 ${r} ${r}Z`, '#617b77', 1.5, '#a6bbc7');
        line(`M${cx} ${cy}h${r}a${r} ${r} 0 0 1 -${r*1.55} ${r*.835}Z`, '#657f74', 1.5, '#d7c9a8');
      } else if (ui.kind === 'vectors') {
        // arrows: [[x, y, dx, dy], …] in fractions of the glass from its top left (y down): each arrow from (x, y)
        // by (dx, dy), a vector field (hci-graphics request R6). Left out, the old sample field.
        if (ui.arrows) {
          const in01 = v => Number.isFinite(v) && v >= 0 && v <= 1;
          for (const a of ui.arrows) {
            const [ax, ay, dx, dy] = a ?? [];
            if (![ax, ay, ax + dx, ay + dy].every(in01)) throw new Error('Stage.objects.screen: each arrow is [x, y, dx, dy] inside the glass (fractions 0 to 1).');
            const x0 = x + ax * w, y0 = y + ay * h, x1 = x + (ax + dx) * w, y1 = y + (ay + dy) * h, len = Math.hypot(x1 - x0, y1 - y0) || 1;
            const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
            line(`M${x0.toFixed(1)} ${y0.toFixed(1)}L${(x1 - ux * 7).toFixed(1)} ${(y1 - uy * 7).toFixed(1)}`, '#3f7a6a', 2.2);
            make('polygon', {points: [[x1, y1], [x1 - ux * 12 - uy * 6, y1 - uy * 12 + ux * 6], [x1 - ux * 12 + uy * 6, y1 - uy * 12 - ux * 6]].map(q => q.map(n => n.toFixed(1)).join(',')).join(' '),
              fill: '#3f7a6a', stroke: '#3f7a6a', 'stroke-width': 1, 'stroke-linejoin': 'round', 'data-answer': 'arrow'}, face);
          }
        } else for (let row=1;row<=3;row++) for (let col=1;col<=4;col++) {
          const left=x+w*col/5, top=y+h*row/4, rise=6+row*3;
          line(`M${left-12} ${top+5}l24 -${rise}m-9 0 9 0-6 7`,'#648e83',2.1);
        }
      } else {
        // axes: the axes' names (two to ten), written under them; lines: each line's value on every axis, 0 (bottom)
        // to 1 (top). The first three lines are coloured; past three the rest are faint grey, the crowd behind them
        // (hci-graphics request R6). Left out, the old sample.
        const seq = ui.lines ?? [[.65,.35,.62,.29],[.26,.54,.23,.6],[.44,.58,.51,.73]];
        const names = ui.axes ?? null, n = names ? names.length : 4;
        if (names && (n < 2 || n > 10)) throw new Error('Stage.objects.screen: parallel needs two to ten axes.');
        if (seq.some(v => !Array.isArray(v) || v.length !== n || v.some(k => !(k >= 0 && k <= 1))))
          throw new Error('Stage.objects.screen: each parallel line gives a value from 0 to 1 on every axis.');
        const foot = names ? 22 : 0, axis = i => x + w * (.14 + i * .72 / (n - 1));
        const at = v => ui.lines ? y + 15 + (1 - v) * (h - 30 - foot) : y + v * h;
        for (let i=0;i<n;i++) line(`M${axis(i)} ${y+15}V${y+h-15-foot}`, '#96aa9d', 1.4);
        // Given lines are drawn crowd first, so the coloured three lie on top; the old sample keeps its old order.
        // For large uniform series draw all subpaths with one stroke, retaining every observation.
        const order = ui.lines ? seq.map((v, i) => i).reverse() : seq.map((v, i) => i);
        const trace = i => 'M'+seq[i].map((v,k)=>`${axis(k).toFixed(1)} ${at(v).toFixed(1)}`).join('L');
        if (ui.uniform && order.length) {
          line(order.map(trace).join(''), order.length > 1 ? '#75988d' : '#256455', order.length > 1 ? 1 : 2.5);
        } else for (const i of order) line(trace(i),
          i < 3 ? ['#558c78','#758fa0','#a59073'][i] : '#b9c4bf', i < 3 ? 2.2 : 1.2);
        if (names) names.forEach((name, i) => text(axis(i), y + h - 6, name, n > 6 || ui.uniform ? 18 : 13.5, INK, 'middle'));
      }
      return;
    }
    throw new Error(`Stage.objects.screen: unknown screen contents "${ui.kind}".`);
  }

  function facingScreen(g, e) {
    const {w, h, W, H, top, foot, bezel, rim, compact, stand: F} = facingSize(e);
    make('rect', {x: -foot - 2, y: -F.depth + 3, width: foot * 2 + 4, height: F.depth * 2, rx: F.radius + 1, fill: '#3d5248', opacity: .22, filter: 'url(#cg-shadow)'}, g);
    // The stand, in the stand colour of the shared screen: the foot (its top and its front edge), then the neck on it.
    const stand = make('g', {class: 'cg-solid cg-monitor-stand'}, g);
    const stroke = Math.max(.6, F.scale);
    make('rect', {x: -foot, y: -F.depth - F.h, width: foot * 2, height: F.depth * 2 + F.h, rx: F.radius, fill: 'url(#cg-stand-side)', class: 'cg-outline'}, stand);
    make('rect', {x: -foot + .9 * F.scale, y: -F.depth - F.h + .9 * F.scale, width: foot * 2 - 1.8 * F.scale, height: F.depth * 2 - 1.8 * F.scale, rx: F.radius * .875, fill: 'url(#cg-stand-top)'}, stand);
    make('path', {d: `M${-foot + 6 * F.scale} ${F.depth - F.h + .4}H${foot - 6 * F.scale}`, fill: 'none', stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': 1.2 * F.scale, 'stroke-linecap': 'round'}, stand);
    make('rect', {x: -foot, y: -F.depth - F.h, width: foot * 2, height: F.depth * 2 + F.h, rx: F.radius, fill: 'none', stroke: INK, 'stroke-width': 1.8 * stroke}, stand);
    make('rect', {x: -F.neck / 2, y: -F.rise - 2, width: F.neck, height: F.rise - F.h + 2, rx: 2 * F.scale, fill: 'url(#cg-stand-side)', stroke: INK, 'stroke-width': 1.6 * stroke, class: 'cg-outline'}, stand);
    // The frame: its top (a light band) and its front, in the screen colour; the glass inside the bezel.
    const frame = make('g', {class: 'cg-solid'}, g);
    make('rect', {x: -W / 2, y: top - rim, width: W, height: H + rim, rx: 8, fill: 'url(#cg-screen-side)', class: 'cg-outline'}, frame);
    make('rect', {x: -W / 2 + 1, y: top - rim + 1, width: W - 2, height: rim + 4, rx: 6, fill: 'url(#cg-screen-top)'}, frame);
    make('path', {d: `M${-W / 2 + 6} ${top + .8}H${W / 2 - 6}`, fill: 'none', stroke: '#fff', 'stroke-opacity': .35, 'stroke-width': 1.2}, frame);
    make('rect', {x: -W / 2, y: top - rim, width: W, height: H + rim, rx: 8, fill: 'none', stroke: INK, 'stroke-width': 1.8}, frame);
    const gx = -w / 2, gy = top + bezel;
    const face = make('g', {class: 'cg-face'}, g);
    make('rect', {x: gx, y: gy, width: w, height: h, rx: 4, fill: e.off ? '#2c3135' : compact ? '#a4c6e6' : 'url(#cg-glass)', class: 'cg-face-area', ...(e.off ? {'data-answer': 'off'} : {})}, face);
    if (e.photo) {
      const holder = make('g', {transform: `translate(0 ${gy + h / 2})`}, e.revealOnArrival === false ? face : Stage.result(face));
      picture(holder, 23 * (e.photo.scale ?? 1), {gray: e.photo.gray});
    } else if (e.plot) plot(face, e.plot, gx, gy, w, h);
    else if (e.ui) screenUi(face, e.ui, gx, gy, w, h);
    else if (e.result !== undefined && e.result !== null) {
      const holder = e.revealOnArrival === false ? face : Stage.result(face);
      make('text', {x: 0, y: gy + h / 2 + (compact ? 9 : 11), 'text-anchor': 'middle', 'font-size': compact ? 24 : 32, 'font-weight': 850, fill: '#fff'}, holder).textContent = plain(e.result, 'result');
    }
    // Its name beside the foot, as on the shared screen (not on the glass: the glass holds the plot's own name).
    // sub, tone: the pill's second line and tone, as the side screen's (linux/terminal: '터미널' teal, its second line
    // '터미널 에뮬레이터 · pty'). Left out, the pill is as before.
    if (e.name) {
      // A two-line pill stands further out, clear of the foot's corner, where a line leaving the foot is already
      // further down (linux/terminal 1st blind review F: it touched the foot's corner when lifted).
      // nameDrop (linux/memory-pressure): px it stands lower, a two-line pill off the frame above it.
      const look = {sub: e.sub, tone: e.tone}, y = -3 + (e.nameDrop ?? 0), out = F.rise < (e.sub ? 30 : 21) ? W / 2 - foot + 10 : e.sub ? 24 : 12;
      if (e.nameSide === 'left') pill(g, -foot - out, y, e.name, {align: 'right', ...look});
      else pill(g, foot + out, y, e.name, {align: 'left', ...look});
    }
  }

  // ---- Name plates with an icon -------------------------------------------------------------------------------
  // A standing object's icon is at the front of its tab (docs/stage-objects.md 2.1 T3): the plate of Stage.pill with
  // room on its left for the icon, 17 across. With no words, a round plate with the icon alone. The icon is drawn in
  // the plate's own group (not .cg-solid), so the checks read it as part of the plate.
  const PLATE_ICON = 17;
  function iconPill(parent, x, y, text, name, who, {tone = 'paper', size = 13.5, align = 'center'} = {}) {
    const [bg, fg] = Stage.tones[tone], draw = iconOf(name, who);
    const width = text ? Stage.textWidth(text, size, 750) + 22 + PLATE_ICON + 5 : 27, height = text ? 23 : 27;
    if (align === 'left') x += width / 2;
    if (align === 'right') x -= width / 2;
    const g = make('g', {class: 'cg-pill'}, parent);
    make('rect', {x: x - width / 2, y: y - height / 2 + 2, width, height, rx: height / 2, fill: INK}, g);
    make('rect', {x: x - width / 2, y: y - height / 2, width, height, rx: height / 2, fill: bg, stroke: INK, 'stroke-width': 1.2, class: 'cg-pill-box'}, g);
    const ix = text ? x - width / 2 + 7 + PLATE_ICON / 2 : x;
    const art = make('g', {transform: `translate(${ix.toFixed(1)} ${y.toFixed(1)}) scale(${(PLATE_ICON / 26).toFixed(3)})`, fill: 'none', stroke: fg, 'stroke-width': 1.8, 'stroke-linecap': 'round'}, g);
    draw(art);
    if (text) make('text', {x: x + (PLATE_ICON + 5) / 2, y: y + size * .36, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 750, fill: fg}, g).textContent = text;
    return g;
  }

  // ---- Device boxes (the template of the shared computer) ---------------------------------------------------------
  // docs/stage-objects.md 2 장치 상자: the computer's block, in its colour (T1), its icon and name lying level on the
  // top (T3). small: the small box of a thing that works (an app, a function, D6), its top too small for words, so its
  // name is a plate beside it.
  // Three sizes, one per kind of thing (docs/stage-objects.md 2.3): normal, a whole machine (the computer, a server, a
  // computing device); part, a part inside a machine (a CPU, storage), its height 29 to the machine's 44 (1.5 times,
  // guide 5.6-12), so it reads as a part and not as a second machine (blind gate of 2026-12-02: a CPU as big as the
  // computer); small, a thing that works (an app, a function, D6). base: where the name's baseline lies under the top's
  // middle when it lies on the top, lift: how far the icon stands over the middle then (centred when the name is on a
  // plate).
  // icon: the icon's scale, as large as the top allows (docs/stage-objects.md 2.3; blind gate 2 of 2026-12-02: the icons
  // of .8, .72 and .62 were too small to tell a computer, a server and an app apart at lesson size). The top is a
  // diamond as tall as half its width, narrowing to its far corner: on the normal top the icon and the name under it are
  // one group centred on the top's middle (at 1.15 the icon reached up into that corner and the group read as pushed
  // up, 2026-12-03), the icon as large as keeps it clear of the narrowing edges; a part's and a small box's name is always a plate (T3), so the icon fills the top's middle.
  const DEVICE = {normal: {half: HALF, h: size.computer.h, r: 10, icon: 1.04, base: 20, lift: 8},
    part: {half: 1.75, h: 29, r: 8, icon: 1.3, base: 0, lift: 0}, small: {half: 1.5, h: 26, r: 7, icon: 1.1, base: 0, lift: 0}};
  const LAYER_ICON = 1.32;  // a wider plate leaves more space for the application symbol
  const deviceSize = e => {
    if (e.size != null && !['part', 'small'].includes(e.size)) throw new Error(`Stage.objects.device: no size "${e.size}". Use 'part' or 'small', or leave it out.`);
    return DEVICE[e.size ?? 'normal'];
  };
  size.device = DEVICE;
  // Does a level word fit on a box's top (corners: the top's four corners on the screen) with 3 round its letters
  // (from 11 over its baseline to 3 under it)? '컴퓨터' fits where the shared computer writes it.
  const fitsOn = (corners, x, base, text) => {
    const half = Stage.textWidth(text, 13.5, 850) / 2 + 3;
    return [[-half, -14], [half, -14], [half, 3], [-half, 3]].every(([dx, dy]) => inPolygon([x + dx, base + dy], corners));
  };

  // gap (a device box's or the computer's): a hole in one of its two front faces, dark with a red dashed rim: a weak
  // spot something can get in through (10.5 malware: a vulnerability). 'fixed': the same place patched, green (guide
  // 5.3), so the step that fixes it changes on the object and not only on its plate. gapFace: '-y' (the lower left
  // face, met by a line coming in along +y, the default) or '+x' (the lower right face, met by a line coming in along -x).
  function gapMark(g, e, half, h) {
    if (!e.gap) return;
    if (!['-y', '+x'].includes(e.gapFace ?? '-y')) throw new Error(`Stage.objects: no gapFace "${e.gapFace}". Use '-y' or '+x'.`);
    const fixed = e.gap === 'fixed', w = Math.min(26, half * 14 * 1.1), hh = Math.min(18, h * .45);
    const face = e.gapFace === '+x' ? make('g', {class: 'cg-solid', transform: `matrix(1 -.5 0 1 ${P(half, 0, h / 2).map(n => n.toFixed(1)).join(' ')})`}, g)
      : onFace(0, -half, h / 2, g);
    make('rect', {x: -w / 2, y: -hh / 2, width: w, height: hh, rx: 3, fill: fixed ? Stage.tones.green[0] : '#323a37',
      stroke: fixed ? Stage.tones.green[1] : Stage.tones.red[1], 'stroke-width': 2.2, 'stroke-dasharray': fixed ? null : '4 3',
      'data-answer': fixed ? 'gap-fixed' : 'gap'}, face);
  }

  // A device's run state (guide 5.3: a colour and a mark): its face colour, and a round mark on its front face (-y),
  // a play triangle while it runs, a stop square once it has stopped.
  Stage.palette.stopped = [['#eceeee', '#dfe3e3'], ['#c9cfcf', '#b7bebe']];
  // typing (v2.70, linux/editors): it takes keys as letters (an editor in insert mode): a green box with a text-cursor
  // mark (a bar with serifs), so the mode shows on the box, not on its plate alone (guide 5.6-28).
  const RUN = {running: {color: 'green', tone: 'green'}, stopped: {color: 'stopped', tone: 'gray'}, typing: {color: 'green', tone: 'green'}};
  function runMark(g, run, half, h, snug = false) {
    const face = onFace(0, -half, h / 2 + (snug ? 2 : 0), g), [fill, ink] = Stage.tones[RUN[run].tone], r = Math.min(11, h * (snug ? .25 : .3));
    make('circle', {cx: 0, cy: 0, r, fill, stroke: ink, 'stroke-width': 1.8, class: 'cg-mark', 'data-answer': run}, face);
    if (run === 'running') make('path', {d: `M${-r * .3} ${-r * .45} L${r * .5} 0 L${-r * .3} ${r * .45} Z`, fill: ink}, face);
    else if (run === 'typing') make('path', {d: `M0 ${-r * .5} V${r * .5} M${-r * .25} ${-r * .5} H${r * .25} M${-r * .25} ${r * .5} H${r * .25}`, fill: 'none', stroke: ink, 'stroke-width': 2, 'stroke-linecap': 'round'}, face);
    else make('rect', {x: -r * .38, y: -r * .38, width: r * .76, height: r * .76, rx: 1.5, fill: ink}, face);
  }

  // The plates over a device box (the computer's too), at y: its role in the name plates' paper colour (D3: a role is
  // a name, docs/stage-objects.md 2.3), and over that its tag in a tone of guide 5.3 (a task amber, a state gray,
  // green or red). A tag alone stands where the role would.
  // reveal: 'tag' (or a list with it) makes the tag wait for the flowing value, as a real thing's tag does (computing-basics
  // requests 99, 106: the job or result showed before the value that brings it arrived).
  // tagGap: the tag's rise over the role (28 by default); 31 leaves the 6 px a new lesson keeps between plates at a scale of 0.66 (guide
  // 5.6-35; linux filters 1~9: the role and the tag stood 4.5 px apart). Left out, the plates stand as before.
  const NAME_DROP = 6;  // device nameSide 'right-low'

  function rolePlates(g, e, x, y) {
    // reveal: 'role' (v2.70, linux/editors: '끝남' with the stop mark) makes the role wait for the flowing value too.
    // roleTone (os/dual-mode, blind review 1 B): the role plate in a pill tone instead of paper, so a state the role
    // names (the CPU's mode: kernel violet as the kernel's plate) shows in colour as well as in words. Left out, paper.
    if (e.role) pill(waits(e, 'role') ? Stage.result(g) : g, x, y, e.role, e.roleTone ? {tone: e.roleTone} : {});
    if (e.tag) pill(waits(e, 'tag') ? Stage.result(g) : g, x, y - (e.role ? e.tagGap ?? 28 : 0), e.tag, {tone: e.tagTone ?? 'amber'});
  }

  // ---- Slot boards (the template of the shared switch row) --------------------------------------------------------
  // docs/stage-objects.md 2 칸 판: a low board in the switch row's colour with cells on it (T1: the same face colours as
  // switches, a cell white, green when marked). A value lies on its cell's top as a switch's digit does. Its icon lies
  // level at the board's front end (the lower left), on a cap of the board; its name is a plate past that end, as the
  // switch row's.
  const STACK = {w: 7, d: 3.6, base: 8, pitch: 45};
  // cell: the white card's size on the board. Its top stands SLOT.h over the board, so on the back (-x) and far (+y)
  // sides it rose to the board's edge with the front's margin (final review of programming input-output,
  // parameters-return, higher-order F: the white card met the board's border). The card is smaller than its seat
  // (SLOT.w by SLOT.d) by cell.inset and keeps the seat's front and near edges, so the board keeps its size (the
  // lessons' labels beside it stay clear) and its back and far edges stay about 6 px clear of the cards' tops.
  const SLOT = {w: 2.6, wide: 3.3, wider: 4.8, widest: 9, d: 2.4, h: 4.5, pitch: 2.9, board: {h: 8, pad: .5, cap: 2.6}, label: 1.75, cell: {inset: .4}};
  // bracket: [first, last] (linux/targets): a bracket between the cells and their labels joins the cells from first to last
  // into one group. false keeps its column with no bracket in it, so the board keeps its size in every step. Needs labels and
  // labelW. Left out, as before.
  const BRACKET = {room: 1.4, at: 1.05, tick: .15};
  const slotBracket = e => e.bracket === undefined ? 0 : BRACKET.room;
  // The board of a slot row in floor units: its middle (x, y) from the row's floor point and its size (w, d).
  const slotBoard = e => {
    const n = e.cells.length, B = SLOT.board, cap = (e.icon || e.locked) ? B.cap : 0;
    const w = slotW(e) + B.pad * 2 + slotLabel(e) + slotBracket(e), d = n * SLOT.pitch + B.pad * 2 + cap;
    return {cap, w, d, x: 0, y: -cap / 2};
  };
  // A card on its seat at (x, y): its middle and size.
  const slotCard = (x, y, w = SLOT.w) => { const k = SLOT.cell.inset; return {x: x + k / 2, y: y - k / 2, w: w - k, d: SLOT.d - k}; };
  // wide: true gives wider cells for a word of two letters or more (a name such as 서연), so it keeps clear of its green frame.
  // A row whose values are wider than '88' and a little more (a byte such as 234, a name such as 민수) has the wide
  // cells by itself, so the value keeps 11.5 px and 4 px of the card's top round it (guide 5.2, v2.28); wide: false keeps
  // the narrow cells.
  const slotLong = e => (e.cells ?? []).some(v => v != null && v !== '' && Stage.textWidth(String(v), 18, 850) > 1.15 * Stage.textWidth('88', 18, 850));
  // wide: 2 gives wider cells still, for a word of four or five Korean letters or six Latin ones ('학교에서는',
  // '[MASK]', 'kimchi') at 11.5 px or more (nlp-language-models request R1: 8.6 px in the wide cells).
  // wide: 3 (os/kernel) gives the widest cells, for a word of about eleven Latin letters ('Boot loader', 'New kernel').
  // cellW (linux/boot-stages): the width of the cells in floor units, for a word between the wider and the widest cells
  // ('initramfs'), so the board is no wider than its words need. Left out, as before.
  const slotW = e => e.cellW ? e.cellW : e.wide === 3 ? SLOT.widest : e.wide === 2 ? SLOT.wider : (e.wide ?? slotLong(e)) ? SLOT.wide : SLOT.w;
  // The column of words printed in front of the cells (labels): as wide as SLOT.label, or wider when a word is wider than
  // that column (a slot's name such as 이름 or score), so the word keeps 4 px of the board's top on each side (guide 5.2,
  // 2026-12-08). Numbers such as 0 and 10 fit the column and keep it.
  const slotLabel = e => {
    if (!e.labels) return 0;
    // labelW (linux/boot-stages): the column's width in floor units, one for every step, so the board keeps its size when
    // the words change. Every word then starts at one distance from its cell, not in the middle of the column, so a short
    // word stays by its own cell. Left out, as before.
    if (e.labelW) return e.labelW;
    const words = e.labels === true ? [] : e.labels.filter(w => w != null).map(String);
    const widest = Math.max(0, ...words.map(w => Stage.textWidth(w, 15, 800)));
    return widest > SLOT.label * 14 ? (widest + 8) / 14 : SLOT.label;
  };
  // A grid whose cells carry written values (a pixel's number) has wider cells (wide), so three digits fit.
  // Cells with a value written on them are wide; a value wider than a wide cell holds with 4 px of its top round it
  // (a five-letter number such as 0.866) makes every cell of the grid wider still.
  const GRID = {pitch: 2.1, tile: 1.85, wide: {pitch: 2.9, tile: 2.6}, wider: {pitch: 3.9, tile: 3.6}, board: {h: 7, pad: .45, cap: 2.4}};
  const gridValues = e => e.cells.flat().filter(cell => cell && typeof cell === 'object' && cell.value != null).map(cell => String(cell.value));
  // wider: true keeps the widest cells whatever is written in them, so words over the columns (Write, Close) have room
  // and the board is one size in every step and language (os/file-sharing). Left out, as before.
  const gridCells = e => {
    if (e.wider) return GRID.wider;
    const values = gridValues(e);
    if (!values.length) return GRID;
    const widest = Math.max(...values.map(v => Stage.textWidth(v, v.length > 2 ? 13 : 13.5, 850)));
    return widest > GRID.wide.tile * 14 - 8 ? GRID.wider : GRID.wide;
  };
  size.slots = {row: SLOT, grid: GRID};
  // What a cell of a picture can be filled with (a pixel's colour is the value it holds, not a state).
  const PIXEL = {black: '#2b2f2e', white: '#fbfbf8', gray: '#9aa3a0', silver: '#d9dedb', red: '#e0604f', orange: '#f0a04b', yellow: '#f5d04e',
    green: '#6fbf73', blue: '#4f86c6', sky: '#a9d4f0', brown: '#a0703f', skin: '#f3c9a5', pink: '#f2a7b8', purple: '#9b7ad1'};
  // A colour of a picture or a cell: a name in PIXEL, '#rrggbb', or a grey level {gray: 0 to 255} (hci-graphics
  // request R4: a grey ramp, a gamma curve's steps, a rendered wall). light: whether dark words read on it.
  const isColour = c => (typeof c === 'string' && (PIXEL[c] || /^#[0-9a-fA-F]{6}$/.test(c))) ||
    (c != null && typeof c === 'object' && Number.isInteger(c.gray) && c.gray >= 0 && c.gray <= 255);
  const colourOf = (c, who) => {
    if (!isColour(c)) throw new Error(`Stage.objects.${who}: no colour ${JSON.stringify(c)}. Use one of ${Object.keys(PIXEL).join(', ')}, '#rrggbb' or {gray: 0 to 255}.`);
    if (typeof c === 'object') { const h = c.gray.toString(16).padStart(2, '0'); return `#${h}${h}${h}`; }
    return PIXEL[c] ?? c;
  };
  const light = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return .299 * r + .587 * g + .114 * b > 140; };
  // A flat square on a top face (topMatrix plane), u along x and v along -y, both in screen units.
  const tile = (holder, u, v, side, attrs) => make('rect', {x: (u - side / 2).toFixed(1), y: (v - side / 2).toFixed(1), width: side.toFixed(1), height: side.toFixed(1), rx: 3, ...attrs}, holder);
  // The cap at the board's front end with the icon on it, and the name plate past it.
  function boardIcon(g, e, who, x, y, z) { if (e.icon) icon(g, ...P(x, y, z), iconOf(e.icon, who), .66); }

  // ---- Real things (docs/stage-objects.md 2 실물) ------------------------------------------------------------------
  // Each is drawn after the thing itself, its parts as the thing has them, so it reads with its name hidden. They take
  // name (their name plate, the default name when left out, false for none), and those with a state show it in colour
  // and a mark (guide 5.3). tag, tagTone: a plate over the thing (its state, what it holds), reveal: true makes the tag
  // wait for the flowing value.
  // Their face colours are toned as the other things' (docs/stage-objects.md 2.3, blind gate of 2026-12-02: the wood,
  // brass and circuit green stood out): a colour that tells what the thing is (wood, brass, a board's green, a network
  // cable's blue) keeps its hue, at most .35 HSV saturation on its darkest face.
  Stage.palette.appliance = [['#ffffff', '#f1f3f2'], ['#e3e8e6', '#cfd6d3']];
  Stage.palette.charcoal = [['#66706c', '#555e5a'], ['#454d4a', '#363d3a']];
  Stage.palette.silver = [['#f2f4f6', '#dfe5e9'], ['#cbd3d9', '#b4bec6']];
  Stage.palette.wood = [['#ebdcc4', '#e2d0b3'], ['#c9b08c', '#b59c78']];
  Stage.palette.brass = [['#f0e5c4', '#e7d9b0'], ['#d4c194', '#c2ad80']];
  Stage.palette.wall = [['#f3f1ec', '#e9e5dc'], ['#d9d3c7', '#cbc3b4']];
  Stage.palette.circuit = [['#a9cdb7', '#98c0a8'], ['#7fa892', '#6e9783']];
  Stage.palette.bin = [['#b7c6be', '#a5b5ac'], ['#8a9c93', '#778a80']];
  // A recycling collection bin's green (e-waste).
  Stage.palette.recycling = [['#cfe3d3', '#bcd8c2'], ['#93bc9e', '#7eab8b']];
  // A network cable's blue (its boot), and the clear plastic of its plug.
  Stage.palette.lan = [['#d6e4f0', '#c6d9ea'], ['#a6c0d8', '#8fb0cd']];
  Stage.palette.clear = [['#f6fafc', '#eaf2f7'], ['#d8e6ee', '#c6d8e3']];
  // Animal coats for the block-built animals (cat, dog, bird): the same light top and darker sides as every block.
  Stage.palette.fur = [['#eadbc6', '#e0cfb6'], ['#cdb699', '#bca486']];
  Stage.palette.furDark = [['#bba08a', '#ad927b'], ['#957b66', '#836b58']];
  Stage.palette.feather = [['#d4ddd5', '#c6d1c8'], ['#a9b9ad', '#97a99c']];
  Stage.palette.featherDark = [['#a2b2a7', '#94a59a'], ['#7f948a', '#6f8379']];
  // nameSide: 'left' mirrors the name to the left of the thing (when a line leaves its foot on the right side).
  function thingName(g, e, fallback, at, align = 'left') {
    const name = e.name ?? fallback;
    if (!name) return;
    if (e.nameSide === 'left' && align === 'left') pill(g, -at[0], at[1], name, {align: 'right'});
    // A name at the left corner (cables) goes to the right corner, mirrored, away from a line coming in on the left.
    else if (e.nameSide === 'right' && align === 'right') pill(g, -at[0], at[1], name, {align: 'left'});
    // A centred name under a real thing spreads both ways, so a long one lay across a line coming in from the front
    // (v2.55, check-objects.py: robot-arm 'collaborative robot, cobot'). nameSide 'right' or 'left' starts it at the
    // middle and runs it to that side only, away from the line. At the middle exactly: a start 12 px before it still
    // lay on the line under a thin tall thing (boiler, falling sign), one 8 px past it came 5 px from the line by the
    // robot arm; 0 and 4 pass all three.
    else if (align === 'center' && (e.nameSide === 'right' || e.nameSide === 'left'))
      pill(g, at[0], at[1], name, {align: e.nameSide === 'right' ? 'left' : 'right'});
    else pill(g, ...at, name, {align});
  }
  // role: what the thing is to the others (D3: '클라이언트'), a paper plate where the tag would stand, the tag above it
  // (docs/stage-objects.md 2.3: the role under, the job or value over), as on the computer. tagGap: the tag's rise over
  // the role (31 by default), as on a device box (rolePlates): a scene drawn smaller than 0.7 needs 33 to keep the 6 px
  // a new lesson keeps between plates (os/os-kinds, 2026-12-23: 5.2 px at 0.67). Left out, the plates stand as before.
  function thingTag(g, e, at) {
    // A tag over a role moves with it when a picture slides its plates clear of its body (stackOn, clearPlates).
    const role = e.role ? pill(g, ...at, e.role) : null;
    if (!e.tag) return;
    const tag = pill(e.reveal ? Stage.result(g) : g, at[0], at[1] - (role ? e.tagGap ?? 31 : 0), e.tag, {tone: e.tagTone ?? 'gray'});
    if (role) tag.stackOn = role;
  }
  // A flat shape on a front face (faceMatrix plane): ink outline, then fill.
  const onFace = (x, y, z, parent) => make('g', {class: 'cg-solid', transform: faceMatrix(x, y, z)}, parent);
  // A cable through floor points ([x, y], or [x, y, z] off the floor), drawn as a tube: an ink line and the cable's
  // colour in it.
  // stripe: a lighter colour dashed along the middle, the twist of a network cable's pairs.
  function cable(g, points, colour, width = 4.6, stripe = null) {
    const d = (() => { const screen = points.map(p => P(...p)); let path = `M${screen[0].map(n => n.toFixed(1)).join(' ')}`;
      for (let i = 1; i < screen.length; i++) {
        const [a, b] = [screen[i - 1], screen[i]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        path += i === 1 ? ` L${m.map(n => n.toFixed(1)).join(' ')}` : ` Q${a.map(n => n.toFixed(1)).join(' ')} ${m.map(n => n.toFixed(1)).join(' ')}`;
      }
      return path + ` L${screen.at(-1).map(n => n.toFixed(1)).join(' ')}`; })();
    const tube = make('g', {class: 'cg-solid', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, g);
    make('path', {d, stroke: '#3d5248', opacity: .18, 'stroke-width': width + 6, transform: 'translate(0 3)', filter: 'url(#cg-shadow)'}, tube);
    make('path', {d, stroke: INK, 'stroke-width': width + 3.4, class: 'cg-outline'}, tube);
    make('path', {d, stroke: colour, 'stroke-width': width}, tube);
    if (stripe) make('path', {d, stroke: stripe, 'stroke-width': width * .42, 'stroke-dasharray': '3.2 3.6'}, tube);
  }
  // A dial on a stand (thermometers): a base, a neck and, level with the screen, a round face at height top.
  function standFoot(g, neck) {
    block(g, 0, 0, {w: 2.4, d: 2.4, h: 5, color: 'holder', r: 5});
    block(g, 0, 0, {w: .45, d: .45, h: neck, z: 5, color: 'stand', r: 1, shadow: false});
  }
  // A small red thermometer (bulb and tube), what tells a gauge is for temperature; (x, y) is the bulb's middle.
  function bulb(g, x, y, s = 1) {
    const t = make('g', {transform: `translate(${x} ${y}) scale(${s})`}, g);
    make('path', {d: 'M-3 -3V-17A3 3 0 0 1 3 -17V-3A5 5 0 1 1 -3 -3Z', fill: '#fff', stroke: INK, 'stroke-width': 1.4, 'stroke-linejoin': 'round'}, t);
    make('path', {d: 'M-1.2 -1V-11H1.2V-1A3.3 3.3 0 1 1 -1.2 -1Z', fill: '#d9493a'}, t);
  }
  // A phone on its stand (the tablet's way of standing, slimmer and shorter).
  const PHONE = {w: 2.5, d: .26, h: 58, lean: .85, leg: 2.4};
  size.smartphone = PHONE;
  // A camera's body (w, d, h; its lower band charcoal, the top silver) and its viewfinder hump (x: along the body).
  const CAMERA = {w: 4.4, d: 1.9, h: 36, band: 25, lens: .75, hump: {x: .75, w: 1.8, d: 1.3, h: 9}};
  size.camera = CAMERA;
  // The e-waste bin (w, d, h) and how far its heap stands over the rim.
  const EWASTE = {w: 4.4, d: 3.4, h: 40, over: 24, lid: {back: 1.4, up: 26}};
  size.ewaste = EWASTE;
  // A cable and the plug at its end, the plug standing on the floor with its tip up and the cable curling away from
  // under it to the right (docs/stage-objects.md 2.3: two plugs lying flat were too small to read, blind gate of
  // 2026-12-02). kind: 'power' (a white plug, its two round pins up), 'display' (HDMI: a black housing on a boot and
  // the wide metal tip, its trapezoid opening on top), 'network' (LAN: a clear plug on a blue boot, the eight coloured
  // wires seen through it, the gold contacts at its tip and the latch standing off its back; a thick cable with the
  // stripes of its twisted pairs). The plug stands at PLUG.at, so plug and cable together sit round (0, 0).
  const PLUG = {
    at: [-1.7, -.5],
    power: {cable: '#f4f5f2', width: 6, body: 'appliance', w: 2.6, d: 2.6, h: 36, r: 9, boot: 0, tip: 15},
    display: {cable: '#3b4340', width: 6.4, body: 'charcoal', w: 2.4, d: 1.2, h: 32, r: 4, boot: 14, tip: 12},
    network: {cable: '#8fb0cd', width: 7.6, body: 'clear', w: 2.2, d: 1.6, h: 44, r: 4, boot: 14, tip: 0},
  };
  size.plug = PLUG;
  const plugOutlines = (e, kind) => { const p = PLUG[kind]; return [boxOutline(e.x + PLUG.at[0], e.y + PLUG.at[1], p.w, p.d, p.boot + p.h + p.tip)]; };
  // The wires of a network plug, in the T568B order, light and dark of each pair.
  const WIRES = ['#efcfae', '#d99f72', '#c6e0bf', '#86a5cf', '#c4d3ec', '#85b690', '#dfcdb9', '#9d7f63'];
  function plugCable(g, e, kind, fallback) {
    const p = PLUG[kind], top = p.boot + p.h, at = make('g', {transform: `translate(${P(...PLUG.at).map(n => n.toFixed(1)).join(' ')})`}, g);
    const path = [[0, .4], [.7, 2.4], [2.7, 1.3], [3.8, 2.7], [5.2, 2]];
    cable(at, path, p.cable, p.width, kind === 'network' ? '#c3d5e5' : null);
    if (p.boot) block(at, 0, 0, {w: p.w * .72, d: p.d * .8, h: p.boot, color: kind === 'network' ? 'lan' : p.body, r: 4});
    if (kind === 'network') {
      // The latch on its back, seen past the plug's right side: a thin lever from near the tip down and away.
      const latch = make('g', {class: 'cg-solid', transform: `matrix(1 -.5 0 1 ${P(p.w / 2, 0, p.boot).map(n => n.toFixed(1)).join(' ')})`}, at);
      const back = p.d * 7;
      make('path', {d: `M${back - 1} ${-p.h + 4}L${back + 12} ${-12}L${back + 9} ${-8}L${back - 1} ${-p.h + 16}Z`, fill: Stage.palette.clear[1][0], stroke: INK, 'stroke-width': 1.4, 'stroke-linejoin': 'round'}, latch);
    }
    block(at, 0, 0, {w: p.w, d: p.d, h: p.h, z: p.boot, color: p.body, r: p.r, shadow: !p.boot});
    if (kind === 'power') {
      for (const dx of [-.7, .7]) block(at, dx, 0, {w: .44, d: .44, h: p.tip, z: top, color: 'silver', r: 2, shadow: false});
    } else if (kind === 'display') {
      block(at, 0, 0, {w: 1.95, d: .75, h: p.tip, z: top, color: 'silver', r: 1.5, shadow: false});
      const mouth = make('g', {class: 'cg-solid', transform: topMatrix(0, 0, top + p.tip)}, at);
      make('path', {d: 'M-11.5 -2.8H11.5L8.8 2.8H-8.8Z', fill: '#2f3a36', stroke: INK, 'stroke-width': .8, 'stroke-linejoin': 'round'}, mouth);
    } else {
      // Through the clear front: the eight wires up to the gold contacts at the tip; the tip's eight slots on top.
      const front = onFace(0, -p.d / 2, p.boot + p.h / 2, at), W = p.w * 14, half = p.h / 2;
      make('rect', {x: -W / 2 + 3.5, y: -half + 3, width: W - 7, height: p.h - 6, rx: 2, fill: 'none', stroke: '#b4c8d5', 'stroke-width': 1}, front);
      WIRES.forEach((colour, i) => {
        const u = (i - 3.5) * 2.9;
        make('path', {d: `M${u.toFixed(1)} ${half - 4}V${-half + 12}`, stroke: colour, 'stroke-width': 2, 'stroke-linecap': 'round'}, front);
        make('rect', {x: (u - 1).toFixed(1), y: -half + 2.5, width: 2, height: 8, rx: .6, fill: '#d6bd72', stroke: '#8a7438', 'stroke-width': .5}, front);
      });
      const tip = make('g', {class: 'cg-solid', transform: topMatrix(0, 0, top)}, at);
      for (let i = 0; i < 8; i++) make('path', {d: `M${((i - 3.5) * 2.9).toFixed(1)} 6.5V10.5`, stroke: '#8a7438', 'stroke-width': 1.1, 'stroke-linecap': 'round'}, tip);
    }
    thingName(at, e, fallback, plus(P(-p.w / 2, -p.d / 2), -8, 16), 'right');
    thingTag(at, e, plus(P(0, 0, top + p.tip), 0, -24));
    // socket: the name of the socket drawn with plugged (true or false), on a plate right of it ('화면 단자').
    if (e.socket && e.plugged !== undefined) pill(at, ...plus(P(0, 0, top + p.tip), 128, 34), e.socket, {align: 'left'});
  }

  // The orientation of these objects follows the same floor and front planes as the other real things.
  const physicalPath = (g, d, fill, stroke = INK, width = 1.8) => make('path', {
    class: 'cg-solid', d, fill, stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, g);
  const physicalEllipse = (g, cx, cy, rx, ry, fill, stroke = INK) => make('ellipse', {
    class: 'cg-solid', cx, cy, rx, ry, fill, stroke, 'stroke-width': 1.7,
  }, g);
  const physicalRect = (g, x, y, width, height, fill, rx = 3) => make('rect', {
    class: 'cg-solid', x, y, width, height, rx, fill, stroke: INK, 'stroke-width': 1.6,
  }, g);
  const floorFace = (g, x, y, z) => make('g', {class: 'cg-solid', transform: topMatrix(x, y, z)}, g);
  const uprightSilhouette = (g, d, front, edge, dx = 5, dy = -2.5) => {
    physicalPath(make('g', {transform: `translate(${dx} ${dy})`}, g), d, edge);
    physicalPath(g, d, front);
  };
  const upright = (name, w, d, h, paint, labelY = 36) => ({
    footprint: Math.max(w, d),
    outlines: e => [boxOutline(e.x, e.y, w, d, h)],
    draw(g, e) {
      paint(g, e);
      thingName(g, e, name, plus(P(0, 0), 0, typeof labelY === 'function' ? labelY(e) : labelY), 'center');
      thingTag(g, e, [0, -h - 27]);
    },
  });

  // ---- Round parts in one space (docs/stage-objects.md 2.3 한 시점, 한 공간) -----------------------------------------
  // A real thing is drawn in the floor's one view: every part is placed like block() (x, y in floor units, z in screen
  // units up), so its parts share the axes and it stands on the floor. These draw the round parts a box cannot: a body
  // (ellipsoid), a ball, a wheel turning about an axle along y, a tube between floor points without a shadow of its
  // own, and the soft shadow a thing casts where it meets the floor. (Gate of 2026-12-03: animals, wheels and icons cut
  // out flat and stood on the floor read as wrong next to the boxes.)
  // The screen ellipse of an axis-aligned ellipsoid: centre (x, y, z), half-axes a, b (floor units along x, y), c
  // (screen units up). The projection is linear, so the outline is the ellipse of (MA)(MA)^T.
  function ellipsoidShape(x, y, z, a, b, c) {
    const [cx, cy] = P(x, y, z);
    const sxx = 196 * (a * a + b * b), sxy = 98 * (a * a - b * b), syy = 49 * (a * a + b * b) + c * c;
    const half = (sxx + syy) / 2, gap = Math.sqrt(Math.max(0, half * half - (sxx * syy - sxy * sxy)));
    const big = half + gap;
    return {cx, cy, rx: Math.sqrt(big), ry: Math.sqrt(Math.max(0, half - gap)), angle: Math.atan2(big - sxx, sxy) * 180 / Math.PI};
  }
  function ellipsoidPath(g, [x, y, z], [a, b, c], attrs) {
    const s = ellipsoidShape(x, y, z, a, b, c);
    return make('ellipse', {cx: s.cx.toFixed(1), cy: s.cy.toFixed(1), rx: s.rx.toFixed(1), ry: s.ry.toFixed(1),
      transform: `rotate(${s.angle.toFixed(1)} ${s.cx.toFixed(1)} ${s.cy.toFixed(1)})`, ...attrs}, g);
  }
  // The thing's colour in shade: mixed toward the dark ink green, as a block's +x side is its darkest face (#rrggbb).
  // A negative t lightens it instead, toward white.
  const shadeOf = (hex, t = .26) => '#' + [16, 8, 0].map((s, i) => {
    const toward = t < 0 ? 255 : [0x33, 0x40, 0x3c][i], k = Math.abs(t);
    return Math.round(((parseInt(hex.slice(1), 16) >> s) & 255) * (1 - k) + toward * k).toString(16).padStart(2, '0');
  }).join('');
  // A rounded body lit as the blocks are: its lower right in shade (the side away from the light, like a block's +x
  // face), the rest in the thing's colour, its upper part lit (like a block's top). light: false for no lit top.
  // (Gate of 2026-12-03: bodies in one flat colour read as cut-out capsules.)
  function ellipsoid(g, at, axes, fill, light, stroke = INK) {
    const holder = make('g', {class: 'cg-solid'}, g);
    const [x, y, z] = at, [a, b, c] = axes;
    ellipsoidPath(holder, at, axes, {fill: shadeOf(fill), stroke, 'stroke-width': 1.8});
    ellipsoidPath(holder, [x - a * .1, y + b * .04, z + c * .08], [a * .86, b * .86, c * .88], {fill});
    if (light) ellipsoidPath(holder, [x - a * .16, y - b * .06, z + c * .34], [a * .56, b * .56, c * .5], {fill: light});
    return holder;
  }
  // A round post standing from z0 to z1 at (x, y), radius r floor units (a leg, a stand): its side lit on the left and
  // in shade on the right, its top end lighter. Outlined as one solid.
  function post(g, [x, y], z0, z1, r, fill) {
    const [bx, by] = P(x, y, z0), ty = P(x, y, z1)[1], rx = r * 14 * Math.SQRT2, ry = rx / 2, dark = shadeOf(fill, .3);
    const outline = make('g', {class: 'cg-solid'}, g), body = make('g', {class: 'cg-solid'}, g);
    for (const [holder, attrs] of [[outline, {fill: INK, stroke: INK, 'stroke-width': 3.6}], [body, {fill}]]) {
      make('ellipse', {cx: bx.toFixed(1), cy: by.toFixed(1), rx: rx.toFixed(1), ry: ry.toFixed(1), ...attrs}, holder);
      make('rect', {x: (bx - rx).toFixed(1), y: ty.toFixed(1), width: (2 * rx).toFixed(1), height: (by - ty).toFixed(1), ...attrs}, holder);
    }
    const arc = Array.from({length: 9}, (_, i) => { const u = .25 + .75 * i / 8; return `${(bx + u * rx).toFixed(1)} ${(by + ry * Math.sqrt(1 - u * u)).toFixed(1)}`; });
    make('path', {d: `M${(bx + .25 * rx).toFixed(1)} ${ty.toFixed(1)}L${arc.join('L')}L${(bx + rx).toFixed(1)} ${ty.toFixed(1)}Z`, fill: dark}, body);
    make('ellipse', {cx: bx.toFixed(1), cy: ty.toFixed(1), rx: rx.toFixed(1), ry: ry.toFixed(1), fill: shadeOf(fill, -.25)}, body);
    return body;
  }
  // A ball of radius r floor units: c = 17.15 r makes the outline a circle in this projection.
  const BALL = 17.15;
  const ball = (g, at, r, fill, light, stroke) => ellipsoid(g, at, [r, r, r * BALL], fill, light, stroke);
  // The shadow on the floor under (x, y): an ellipse a by b floor units.
  function floorShadow(g, x, y, a, b) {
    make('ellipse', {cx: 0, cy: 0, rx: (a * 14).toFixed(1), ry: (b * 14).toFixed(1), transform: topMatrix(x, y, 0),
      fill: '#3d5248', opacity: .2, filter: 'url(#cg-shadow)'}, g);
  }
  // A tube through points ([x, y, z]): cable() without the shadow under it, for a frame held off the floor.
  // shine: a lit line along its upper left, so a thick tube (a tail, a handle) reads round rather than flat.
  function tube(g, points, colour, width = 5, shine = false) {
    const screen = points.map(p => P(...p));
    let d = `M${screen[0].map(n => n.toFixed(1)).join(' ')}`;
    for (let i = 1; i < screen.length; i++) d += ` L${screen[i].map(n => n.toFixed(1)).join(' ')}`;
    const holder = make('g', {class: 'cg-solid', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, g);
    make('path', {d, stroke: INK, 'stroke-width': width + 3.4}, holder);
    make('path', {d, stroke: shine ? shadeOf(colour, .18) : colour, 'stroke-width': width}, holder);
    if (shine) make('path', {d, stroke: shadeOf(colour, -.3), 'stroke-width': (width * .38).toFixed(1), transform: `translate(${(-width * .17).toFixed(1)} ${(-width * .2).toFixed(1)})`}, holder);
    return holder;
  }
  // A wheel turning about an axle along y: its face in the x-z plane (a thing's side), centre (x, y, z), radius R screen
  // units (so it meets the floor at z = R), tread t floor units. The tread is the run of discs from its back face
  // (y + t/2) to its front one, outlined as one solid; the front face carries the tyre, the rim and the hub.
  // spokes: how many; rim: the rim's colour (none: a solid disc wheel). Returns the front face's group.
  function wheel(g, x, y, z, R, t, {tyre = '#56625d', tread = '#47524d', rim = '#c8d2cd', hub = '#7f8f88', spokes = 0, inner = .66, shadow = z <= R + .5} = {}) {
    if (shadow) floorShadow(g, x, y, Math.max(R / 14 * .9, .4), Math.max(t * .9, .35));
    const n = Math.max(2, Math.ceil(t * 7));
    const ys = Array.from({length: n + 1}, (_, i) => y + t / 2 - i * t / n);
    const outline = make('g', {class: 'cg-solid'}, g), body = make('g', {class: 'cg-solid'}, g);
    for (const at of ys) {
      const shape = {cx: 0, cy: 0, rx: R, ry: R, transform: faceMatrix(x, at, z)};
      make('ellipse', {...shape, fill: INK, stroke: INK, 'stroke-width': 3.6}, outline);
      make('ellipse', {...shape, fill: tread}, body);
    }
    const face = onFace(x, y - t / 2, z, g);
    physicalEllipse(face, 0, 0, R, R, tyre);
    if (rim) {
      physicalEllipse(face, 0, 0, R * inner, R * inner, rim);
      for (let i = 0; i < spokes; i++) {
        const a = i * Math.PI / spokes;
        physicalPath(face, `M${(-R * inner * Math.cos(a)).toFixed(1)} ${(-R * inner * Math.sin(a)).toFixed(1)}L${(R * inner * Math.cos(a)).toFixed(1)} ${(R * inner * Math.sin(a)).toFixed(1)}`, 'none', '#8c9c94', 1.3);
      }
    }
    physicalEllipse(face, 0, 0, Math.max(2.5, R * .2), Math.max(2.5, R * .2), hub);
    return face;
  }
  // The plane of a thing's +x end (its y-z face): u along y, v down, in screen units, like onFace for the x-z face.
  const onSide = (x, y, z, parent) => { const [ox, oy] = P(x, y, z); return make('g', {class: 'cg-solid', transform: `matrix(1 -.5 0 1 ${ox.toFixed(1)} ${oy.toFixed(1)})`}, parent); };
  // A board in the x-z plane (a sign, a frame, a link of an arm): its rect {x, y, w, h} in screen units round the anchor
  // (x, y, z), turned by angle degrees in its own plane, t floor units thick along y, outlined as one solid. Returns its
  // front face (y - t/2) turned the same way, for what is printed on it.
  function slab(g, [x, y, z], rect, t, {angle = 0, fill = '#e9dfcc', edge = '#b5a58a', rx = 3} = {}) {
    const box = {x: rect.x, y: rect.y, width: rect.w, height: rect.h, rx};
    const n = Math.max(2, Math.ceil(t * 7)), plane = at => `${faceMatrix(x, at, z)} rotate(${angle})`;
    const outline = make('g', {class: 'cg-solid'}, g), body = make('g', {class: 'cg-solid'}, g);
    for (let i = 0; i <= n; i++) {
      const at = y + t / 2 - i * t / n;
      make('rect', {...box, transform: plane(at), fill: INK, stroke: INK, 'stroke-width': 3.6, 'stroke-linejoin': 'round'}, outline);
      make('rect', {...box, transform: plane(at), fill: edge}, body);
    }
    const face = make('g', {class: 'cg-solid', transform: plane(y - t / 2)}, g);
    make('rect', {...box, fill, stroke: INK, 'stroke-width': 1.8}, face);
    return face;
  }
  // A point of a turned board in floor coordinates: (u, v) on the board (screen units, v down) round the anchor.
  const onSlab = ([x, y, z], angle, u, v) => {
    const a = angle * Math.PI / 180, du = u * Math.cos(a) - v * Math.sin(a), dv = u * Math.sin(a) + v * Math.cos(a);
    return [x + du / 14, y, z - dv];
  };
  // A small flat shape at a point of the thing (eyes, a nose), drawn on the screen where (x, y, z) projects.
  const dot = (g, at, r, fill) => { const [cx, cy] = P(...at); return physicalEllipse(g, cx.toFixed(1), cy.toFixed(1), r, r, fill, 'none'); };
  // A polygon through floor points: a flat part of a solid (a tail, a beak, a ramp's deck).
  // A beak pointing along +x from its base (bx, by on the screen): two halves, the upper one lit.
  function beak(g, [bx, by], fill, length = 16) {
    const tip = [bx + length * .9, by + length * .45 + 1];
    physicalPath(g, `M${(bx - 1).toFixed(1)} ${(by - 6).toFixed(1)}L${tip[0].toFixed(1)} ${tip[1].toFixed(1)}L${(bx + 1).toFixed(1)} ${(by + 1).toFixed(1)}Z`, fill);
    physicalPath(g, `M${(bx + 1).toFixed(1)} ${(by + 1).toFixed(1)}L${tip[0].toFixed(1)} ${tip[1].toFixed(1)}L${(bx - 1).toFixed(1)} ${(by + 6).toFixed(1)}Z`, '#a88f63');
  }
  const facet = (g, points, fill, stroke = INK, width = 1.6) => physicalPath(g,
    'M' + points.map(p => P(...p).map(n => n.toFixed(1)).join(' ')).join('L') + 'Z', fill, stroke, width);

  // A ring starts at twelve o'clock, then advances clockwise in screen coordinates (D18).
  function ringPlaces(count, radius) {
    if (!Number.isInteger(count) || count < 3 || !(radius > 0))
      throw new Error('Stage.objects.ringPlaces: give at least three positions and a positive radius.');
    return Array.from({length: count}, (_, i) => {
      const angle = 2 * Math.PI * i / count;
      return Stage.place(radius * Math.sin(angle), -radius * Math.cos(angle));
    });
  }

  // Robot mechanisms use the same projected floor and these consistent metal joints.
  function robotLink(g, points, closed = false, width = 14) {
    const trace = 'M' + points.map(point => point.join(' ')).join('L') + (closed ? 'Z' : '');
    physicalPath(g, trace, 'none', '#536e63', width);
    physicalPath(g, trace, 'none', '#a9bcaf', width - 5);
    for (const [x, y] of points) {
      physicalEllipse(g, x, y, 8, 8, '#809c8c');
      physicalEllipse(g, x, y, 3.4, 3.4, '#d5ded0');
    }
  }

  function configuredArm(g, x, y, joints) {
    if (!Array.isArray(joints) || joints.length < 1 || joints.length > 7 ||
        joints.some(joint => joint !== 'revolute' && joint !== 'prismatic'))
      throw new Error('Stage.objects.robot-arm: joints needs one to seven revolute or prismatic joints.');
    const count = joints.length, reach = count === 1 ? 74 : 100;
    const points = Array.from({length: count + 1}, (_, i) => {
      const t = i / count;
      return [x + reach * t, y - 4 - 98 * t - (i % 2 && i < count ? 12 : 0)];
    });
    joints.forEach((joint, i) => {
      const [ax, ay] = points[i], [bx, by] = points[i + 1];
      if (joint === 'revolute') {
        const path = `M${ax} ${ay}L${bx} ${by}`;
        physicalPath(g, path, 'none', '#536d63', 17);
        physicalPath(g, path, 'none', '#b5c7b8', 11);
        return;
      }
      const length = Math.hypot(bx - ax, by - ay);
      const angle = Math.atan2(by - ay, bx - ax) * 180 / Math.PI;
      const slide = make('g', {class: 'cg-prismatic-joint', transform: `translate(${ax} ${ay}) rotate(${angle})`}, g);
      physicalRect(slide, -5, -10, length * .63 + 5, 20, '#8fa99a', 3);
      physicalPath(slide, `M6-5H${length * .57}M6 5H${length * .57}`, 'none', '#c9d8ca', 1.8);
      physicalRect(slide, length * .47, -5, length * .53, 10, '#dbe3d6', 2.2);
    });
    joints.forEach((joint, i) => {
      if (joint !== 'revolute') return;
      const [px, py] = points[i], pivot = make('g', {class: 'cg-revolute-joint'}, g);
      physicalEllipse(pivot, px, py, 9, 9, '#829e90');
      physicalEllipse(pivot, px, py, 4, 4, '#dde6d8');
    });
    const [tx, ty] = points[count];
    physicalPath(g, `M${tx} ${ty}l11 5 4 12m-12-15 5 9-1 9`, 'none', '#607b6e', 4.7);
  }

  // angles: the arm in a pose, a planar arm drawn face on (robotics request R1): [θ1, θ2, …] in degrees, the first
  // from level (counterclockwise, 0 points right), each next one from the link before it; links: the links' lengths
  // as parts of the reach (equal when left out). Two answers of one pose ([30, 60] and [90, -60]) read apart.
  function posedArm(g, x, y, angles, links) {
    if (!Array.isArray(angles) || angles.length < 1 || angles.length > 4 || angles.some(a => !Number.isFinite(a)))
      throw new Error('Stage.objects.robot-arm: angles gives one to four joint angles in degrees.');
    const n = angles.length, parts = links ?? Array(n).fill(1);
    if (!Array.isArray(parts) || parts.length !== n || parts.some(l => !(l > 0)))
      throw new Error('Stage.objects.robot-arm: links gives one positive length for each angle.');
    const total = parts.reduce((a, b) => a + b, 0), reach = n === 1 ? 74 : 104;
    const points = [[x, y - 4]];
    let heading = 0;
    angles.forEach((a, i) => {
      heading += a * Math.PI / 180;
      const [px, py] = points[i], l = reach * parts[i] / total;
      points.push([px + l * Math.cos(heading), py - l * Math.sin(heading)]);
    });
    for (let i = 0; i < n; i++) {
      const path = `M${points[i][0].toFixed(1)} ${points[i][1].toFixed(1)}L${points[i + 1][0].toFixed(1)} ${points[i + 1][1].toFixed(1)}`;
      physicalPath(g, path, 'none', '#536d63', 17);
      physicalPath(g, path, 'none', '#b5c7b8', 11);
    }
    for (let i = 0; i < n; i++) {
      const [px, py] = points[i], pivot = make('g', {class: 'cg-revolute-joint'}, g);
      physicalEllipse(pivot, px, py, 9, 9, '#829e90');
      physicalEllipse(pivot, px, py, 4, 4, '#dde6d8');
    }
    // The two-finger tool, turned with the last link.
    const [tx, ty] = points[n], deg = -heading * 180 / Math.PI;
    physicalPath(make('g', {transform: `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${deg.toFixed(1)})`}, g), 'M0 0l12-6m-12 6 12 6M12-6h7M12 6h7', 'none', '#607b6e', 4.7);
  }

  function robotWheel(g, x, y, z, radius, rollers = false) {
    const [cx, cy] = P(x, y, z);
    physicalEllipse(g, cx + 5, cy - 2, radius, radius + 1, '#788c83');
    physicalEllipse(g, cx, cy, radius, radius + 1, '#566b62');
    if (rollers) {
      for (const angle of [0, 60, 120, 180, 240, 300]) {
        const a = angle * Math.PI / 180;
        const roller = make('g', {transform:
          `translate(${cx + Math.cos(a) * (radius - 3)} ${cy + Math.sin(a) * (radius - 3)}) rotate(${angle + 31})`}, g);
        physicalRect(roller, -3, -5, 6, 10, '#b0beb2', 2);
      }
    }
    physicalEllipse(g, cx, cy, radius * .45, radius * .46, '#a5b8ac');
    physicalEllipse(g, cx, cy, radius * .16, radius * .17, '#648378');
  }

  function robotModule(g, x, y, z, details) {
    block(g, x, y, {w: details.w, d: details.d, h: details.h, z, color: details.colour ?? 'silver', r: 5,
      shadow: details.shadow ?? z === 0});
  }

  // ---- Pictures of real things (docs/stage-objects.md 2.4) -----------------------------------------------------
  // A real thing is shown as a Blender render (scripts/blender/), one PNG per object in objects/ beside this file.
  // The object keeps its type: footprint, outlines (where lines leave it) and its name and tag plates stay as the
  // code drawing placed them; only the painting is swapped for the picture. PICTURES gives each picture's size at
  // the stage's 1x (it is stored at 2x), where the object's floor point (0, 0) is in it (ax, ay), and for an object
  // whose content changes, its spots: where that content goes, relative to the floor point (see OVERLAYS).
  const PICTURE_DIR = new URL('objects/', document.currentScript?.src ?? location.href).href;
  // PICTURES BEGIN: written by scripts/blender/stage-pictures.py. Do not edit by hand.
  const PICTURES = {
    'abacus': {w: 137.0, h: 159.0, ax: 64.6, ay: 123.0, body: [[0,57,4,55,8,53,12,51,16,49,20,47,24,45,28,43,32,41,36,39,40,37,44,35,48,33,52,31,56,29,60,27,64,25,68,23,72,21,76,19,80,17,84,15,88,13,92,11,96,9,100,7,104,5,108,3,112,2,116,2,120,4,124,6,128,6,128,100,124,100,120,102,116,104,112,106,108,108,104,110,100,112,96,114,92,116,88,118,84,120,80,122,76,124,72,126,68,128,64,130,60,132,56,134,52,136,48,138,44,140,40,142,36,144,32,146,28,148,24,150,20,152,16,154,12,154,8,154,4,152,0,150]]},
    'access-door': {w: 101.0, h: 133.5, ax: 47.0, ay: 107.1, body: [[0,7,4,3,8,2,12,2,16,4,20,6,24,8,28,10,32,12,36,14,40,16,44,18,48,20,52,22,56,24,60,26,64,28,68,30,72,32,76,34,80,36,84,38,88,40,92,42,96,42,96,128,92,128,88,130,84,130,80,129,76,127,72,125,68,123,64,121,60,120,56,119,52,116,48,108,44,106,40,104,36,102,32,104,28,106,24,110,20,113,16,116,12,119,8,120,4,120,0,89]]},
    'analog-thermometer': {w: 125.5, h: 192.0, ax: 59.8, ay: 182.9, spots: {'dial': {face: 'front', x: -9.4, y: -105.8, w: 86.1, h: 105.4}}, body: [[0,40,4,26,8,20,12,15,16,12,20,9,24,7,28,5,32,4,36,3,40,2,44,2,48,2,52,3,56,4,60,4,64,4,68,5,72,6,76,8,80,10,84,12,88,14,92,18,96,22,100,26,104,30,108,36,112,44,116,52,120,64,124,64,124,102,120,102,116,110,112,116,108,124,104,129,100,132,96,135,92,137,88,139,84,140,80,142,76,142,72,148,68,156,64,186,60,188,56,188,52,187,48,157,44,148,40,132,36,128,32,125,28,121,24,116,20,112,16,106,12,98,8,90,4,80,0,64]]},
    'apple': {w: 88.5, h: 99.5, ax: 44.9, ay: 78.7, body: [[0,28,4,19,8,15,12,13,16,12,20,10,24,10,28,7,32,4,36,3,40,2,44,2,48,4,52,4,56,2,60,2,64,3,68,4,72,7,76,10,80,13,84,24,88,24,88,46,84,46,80,58,76,67,72,75,68,82,64,86,60,88,56,89,52,89,48,89,44,88,40,90,36,90,32,90,28,89,24,86,20,82,16,77,12,72,8,66,4,57,0,44]]},
    'backgammon-board': {w: 301.0, h: 165.0, ax: 145.7, ay: 88.0, body: [[4,90,8,79,12,77,16,75,20,73,24,71,28,69,32,67,36,65,40,63,44,61,48,59,52,57,56,55,60,53,64,51,68,49,72,47,76,45,80,43,84,41,88,39,92,37,96,35,100,33,104,31,108,29,112,27,116,25,120,23,124,21,128,19,132,17,136,15,140,13,144,11,148,9,152,7,156,5,160,3,164,2,168,2,172,4,176,6,180,8,184,10,188,12,192,14,196,16,200,18,204,20,208,22,212,24,216,26,220,28,224,30,228,32,232,34,236,36,240,38,244,40,248,42,252,44,256,46,260,48,264,50,268,52,272,54,276,56,280,58,284,72,288,72,288,76,284,76,280,80,276,82,272,84,268,86,264,88,260,90,256,92,252,94,248,96,244,98,240,100,236,102,232,104,228,106,224,108,220,110,216,112,212,114,208,116,204,118,200,120,196,122,192,124,188,126,184,128,180,130,176,132,172,134,168,136,164,138,160,140,156,142,152,144,148,146,144,148,140,150,136,152,132,154,128,156,124,158,120,158,116,156,112,154,108,152,104,150,100,148,96,146,92,144,88,142,84,140,80,138,76,136,72,134,68,132,64,130,60,128,56,126,52,124,48,122,44,120,40,118,36,116,32,114,28,112,24,110,20,108,16,106,12,104,8,102,4,99]]},
    'backpack': {w: 122.0, h: 147.0, ax: 53.0, ay: 117.5, body: [[0,82,4,74,8,52,12,39,16,33,20,29,24,26,28,24,32,22,36,20,40,18,44,7,48,4,52,2,56,2,60,3,64,5,68,8,72,14,76,26,80,29,84,34,88,36,92,36,96,38,100,40,104,42,108,44,112,49,116,58,120,58,120,78,116,78,112,90,108,98,104,104,100,108,96,114,92,123,88,126,84,129,80,130,76,132,72,134,68,136,64,136,60,136,56,136,52,134,48,133,44,133,40,133,36,132,32,130,28,130,24,128,20,126,16,124,12,122,8,118,4,115,0,108]]},
    'ball': {w: 86.0, h: 97.5, ax: 42.1, ay: 75.8, body: [[0,31,4,22,8,16,12,12,16,9,20,6,24,5,28,4,32,2,36,2,40,2,44,2,48,2,52,4,56,5,60,7,64,9,68,12,72,16,76,22,80,30,84,30,84,54,80,54,76,63,72,68,68,72,64,76,60,78,56,80,52,80,48,82,44,82,40,82,36,82,32,82,28,80,24,80,20,78,16,75,12,72,8,68,4,62,0,53]]},
    'barrier-gate': {w: 170.0, h: 164.5, ax: 130.4, ay: 81.8, body: [[0,148,4,109,8,99,12,97,16,95,20,93,24,91,28,89,32,87,36,85,40,83,44,81,48,79,52,77,56,75,60,73,64,71,68,69,72,67,76,65,80,63,84,61,88,59,92,57,96,55,100,16,104,14,108,12,112,10,116,8,120,6,124,4,128,2,132,2,136,4,140,6,144,8,148,10,152,12,156,14,160,72,164,72,164,84,160,84,156,86,152,88,148,90,144,92,140,94,136,96,132,98,128,98,124,98,120,96,116,94,112,92,108,90,104,88,100,86,96,84,92,76,88,78,84,80,80,82,76,84,72,86,68,88,64,90,60,92,56,94,52,96,48,98,44,100,40,102,36,104,32,156,28,158,24,160,20,162,16,162,12,160,8,158,4,156,0,154]]},
    'base-station': {w: 102.5, h: 192.5, ax: 38.2, ay: 170.5, body: [[0,160,4,158,8,49,12,20,16,19,20,5,24,4,28,3,32,2,36,2,40,3,44,16,48,17,52,16,56,14,60,14,64,15,68,112,72,113,76,115,80,117,84,119,88,121,92,123,96,123,96,154,92,154,88,156,84,158,80,160,76,162,72,163,68,163,64,164,60,166,56,167,52,185,48,187,44,188,40,188,36,186,32,184,28,162,24,167,20,170,16,172,12,173,8,172,4,170,0,168]]},
    'battery': {w: 122.5, h: 99.5, ax: 59.0, ay: 67.7, body: [[0,28,4,18,8,12,12,8,16,5,20,4,24,2,28,2,32,2,36,4,40,6,44,8,48,10,52,12,56,14,60,16,64,18,68,20,72,22,76,24,80,26,84,28,88,30,92,32,96,34,100,36,104,38,108,40,112,44,116,44,116,70,112,70,108,78,104,82,100,86,96,88,92,89,88,90,84,89,80,88,76,87,72,85,68,83,64,81,60,79,56,77,52,75,48,73,44,71,40,69,36,67,32,65,28,63,24,61,20,59,16,57,12,55,8,53,4,50,0,43]]},
    'bicycle': {w: 135.0, h: 122.0, ax: 67.0, ay: 87.5, body: [[0,15,4,9,8,6,12,4,16,4,20,4,24,4,28,6,32,8,36,6,40,2,44,2,48,2,52,4,56,5,60,8,64,22,68,22,72,22,76,24,80,24,84,23,88,21,92,19,96,4,100,4,104,6,108,46,112,48,116,52,120,56,124,62,128,70,132,70,132,100,128,100,124,106,120,108,116,110,112,110,108,110,104,110,100,108,96,106,92,104,88,100,84,95,80,88,76,78,72,66,68,68,64,72,60,72,56,72,52,70,48,69,44,72,40,73,36,73,32,73,28,72,24,70,20,68,16,66,12,62,8,56,4,48,0,35]]},
    'bird': {w: 126.5, h: 120.5, ax: 73.4, ay: 104.5, body: [[0,18,4,8,8,8,12,8,16,2,20,2,24,3,28,5,32,6,36,7,40,10,44,14,48,16,52,15,56,14,60,10,64,10,68,10,72,10,76,10,80,12,84,12,88,12,92,12,96,12,100,13,104,14,108,16,112,19,116,23,120,28,124,40,126,40,126,50,124,50,120,60,116,70,112,80,108,86,104,89,100,91,96,108,92,109,88,110,84,110,80,117,76,117,72,118,68,117,64,112,60,102,56,86,52,84,48,82,44,78,40,75,36,70,32,65,28,62,24,58,20,52,16,46,12,40,8,34,4,30,0,24]]},
    'bishop': {w: 60.5, h: 97.5, ax: 28.5, ay: 81.2, body: [[0,75,4,68,8,40,12,18,16,14,20,4,24,2,28,2,32,4,36,12,40,16,44,36,48,67,52,73,56,73,56,86,52,86,48,90,44,92,40,94,36,94,32,94,28,95,24,95,20,94,16,94,12,93,8,92,4,89,0,84]]},
    'blackjack': {w: 164.0, h: 97.5, ax: 62.1, ay: 58.1, body: [[0,28,4,23,8,21,12,20,16,19,20,19,24,19,28,20,32,20,36,22,40,8,44,5,48,4,52,3,56,2,60,2,64,2,68,4,72,4,76,7,80,13,84,46,88,48,92,44,96,41,100,38,104,38,108,40,112,41,116,42,120,44,124,44,128,46,132,47,136,48,140,50,144,51,148,52,152,54,156,54,156,58,152,58,148,62,144,64,140,68,136,71,132,74,128,77,124,80,120,84,116,87,112,90,108,92,104,92,100,90,96,89,92,88,88,86,84,86,80,84,76,83,72,82,68,80,64,79,60,78,56,80,52,81,48,82,44,84,40,85,36,86,32,86,28,84,24,81,20,78,16,75,12,72,8,68,4,66,0,62]]},
    'boat-race-game': {w: 156.5, h: 235.0, ax: 79.0, ay: 196.7, body: [[0,6,4,3,8,2,12,2,16,4,20,6,24,8,28,10,32,12,36,14,40,16,44,18,48,20,52,22,56,24,60,26,64,28,68,30,72,32,76,34,80,36,84,38,88,40,92,42,96,44,100,46,104,48,108,50,112,52,116,54,120,56,124,58,128,60,132,62,136,64,140,66,144,68,148,70,152,72,156,72,156,182,152,182,148,184,144,186,140,186,136,185,132,183,128,181,124,179,120,194,116,196,112,229,108,230,104,230,100,230,96,230,92,228,88,216,84,204,80,196,76,195,72,194,68,194,64,194,60,194,56,193,52,193,48,192,44,192,40,192,36,192,32,191,28,191,24,190,20,190,16,190,12,188,8,121,4,119,0,114]]},
    'boiler': {w: 113.5, h: 181.5, ax: 66.8, ay: 165.3, body: [[0,42,4,38,8,36,12,34,16,32,20,30,24,28,28,26,32,24,36,22,40,16,44,16,48,16,52,14,56,12,60,10,64,8,68,6,72,4,76,2,80,2,84,4,88,35,92,38,96,40,100,42,104,44,108,92,112,92,112,116,108,116,104,122,100,124,96,126,92,137,88,148,84,152,80,154,76,154,72,158,68,160,64,160,60,164,56,166,52,166,48,170,44,172,40,171,36,170,32,168,28,168,24,170,20,172,16,174,12,176,8,176,4,176,0,174]]},
    'bolt': {w: 121.5, h: 143.5, ax: 57.1, ay: 100.2, body: [[0,114,4,109,8,107,12,106,16,104,20,104,24,104,28,82,32,79,36,77,40,10,44,4,48,3,52,2,56,2,60,2,64,4,68,6,72,14,76,76,80,82,84,89,88,93,92,93,96,95,100,97,104,99,108,101,112,104,116,104,116,124,112,124,108,131,104,136,100,136,96,137,92,138,88,138,84,139,80,140,76,140,72,138,68,136,64,134,60,132,56,130,52,127,48,128,44,131,40,132,36,134,32,134,28,134,24,134,20,134,16,134,12,132,8,131,4,129,0,124]]},
    'book': {w: 212.0, h: 138.0, ax: 100.2, ay: 83.1, body: [[0,57,4,54,8,52,12,50,16,48,20,46,24,44,28,42,32,40,36,38,40,36,44,34,48,32,52,30,56,28,60,26,64,24,68,22,72,20,76,18,80,16,84,14,88,12,92,10,96,8,100,6,104,4,108,2,112,2,116,2,120,4,124,6,128,8,132,10,136,12,140,14,144,16,148,18,152,20,156,22,160,24,164,26,168,28,172,30,176,32,180,34,184,36,188,38,192,40,196,44,200,44,200,77,196,77,192,80,188,82,184,84,180,86,176,88,172,90,168,92,164,94,160,96,156,98,152,100,148,102,144,104,140,106,136,108,132,110,128,112,124,114,120,116,116,118,112,120,108,122,104,124,100,126,96,128,92,130,88,132,84,132,80,131,76,129,72,127,68,125,64,123,60,121,56,119,52,117,48,115,44,113,40,111,36,109,32,107,28,105,24,103,20,101,16,99,12,97,8,95,4,93,0,90]]},
    'box': {w: 111.5, h: 102.5, ax: 53.2, ay: 73.2, spots: {'lid': {face: 'top', x: 0.0, y: -46.6, w: 44.7, h: 52.2}}, body: [[0,30,4,26,8,24,12,22,16,20,20,18,24,16,28,14,32,12,36,10,40,8,44,6,48,4,52,3,56,2,60,4,64,6,68,8,72,10,76,10,80,12,84,14,88,18,92,20,96,22,100,24,104,24,104,74,100,74,96,76,92,78,88,80,84,82,80,83,76,85,72,87,68,89,64,91,60,93,56,95,52,97,48,98,44,98,40,96,36,94,32,92,28,90,24,88,20,86,16,84,12,82,8,80,4,78,0,75]]},
    'box.found': {w: 111.5, h: 102.5, ax: 53.2, ay: 73.2, spots: {'lid': {face: 'top', x: 0.0, y: -46.6, w: 44.7, h: 52.2}}, body: [[0,30,4,26,8,24,12,22,16,20,20,18,24,16,28,14,32,12,36,10,40,8,44,6,48,4,52,3,56,2,60,4,64,6,68,8,72,10,76,10,80,12,84,14,88,18,92,20,96,22,100,24,104,24,104,74,100,74,96,76,92,78,88,80,84,82,80,83,76,85,72,87,68,89,64,91,60,93,56,95,52,97,48,98,44,98,40,96,36,94,32,92,28,90,24,88,20,86,16,84,12,82,8,80,4,78,0,75]]},
    'box.lost': {w: 111.5, h: 102.5, ax: 53.2, ay: 73.2, spots: {'lid': {face: 'top', x: 0.0, y: -46.6, w: 44.7, h: 52.2}}, body: [[0,30,4,26,8,24,12,22,16,20,20,18,24,16,28,14,32,12,36,10,40,8,44,6,48,4,52,3,56,2,60,4,64,6,68,8,72,10,76,10,80,12,84,14,88,18,92,20,96,22,100,24,104,24,104,74,100,74,96,76,92,78,88,80,84,82,80,83,76,85,72,87,68,89,64,91,60,93,56,95,52,97,48,98,44,98,40,96,36,94,32,92,28,90,24,88,20,86,16,84,12,82,8,80,4,78,0,75]]},
    'box.out': {w: 110.5, h: 102.0, ax: 52.1, ay: 72.7, spots: {'lid': {face: 'top', x: 0.0, y: -46.6, w: 44.7, h: 52.2}}, body: [[0,28,4,26,8,24,12,22,16,20,20,18,24,16,28,14,32,12,36,10,40,8,44,6,48,4,52,2,56,2,60,4,64,6,68,8,72,10,76,10,80,12,84,14,88,18,92,20,96,22,100,24,104,24,104,72,100,72,96,74,92,76,88,78,84,80,80,82,76,84,72,86,68,88,64,90,60,92,56,94,52,96,48,98,44,98,40,96,36,94,32,92,28,90,24,88,20,86,16,84,12,82,8,80,4,78,0,76]]},
    'box.seen': {w: 111.5, h: 102.5, ax: 53.2, ay: 73.2, spots: {'lid': {face: 'top', x: 0.0, y: -46.6, w: 44.7, h: 52.2}}, body: [[0,30,4,26,8,24,12,22,16,20,20,18,24,16,28,14,32,12,36,10,40,8,44,6,48,4,52,3,56,2,60,4,64,6,68,8,72,10,76,10,80,12,84,14,88,18,92,20,96,22,100,24,104,24,104,74,100,74,96,76,92,78,88,80,84,82,80,83,76,85,72,87,68,89,64,91,60,93,56,95,52,97,48,98,44,98,40,96,36,94,32,92,28,90,24,88,20,86,16,84,12,82,8,80,4,78,0,75]]},
    'bridge': {w: 215.0, h: 140.0, ax: 105.5, ay: 84.0, body: [[4,82,8,80,12,78,16,76,20,74,24,66,28,64,32,64,36,62,40,60,44,58,48,56,52,54,56,52,60,50,64,48,68,46,72,44,76,42,80,40,84,38,88,36,92,34,96,32,100,30,104,28,108,26,112,24,116,22,120,20,124,18,128,16,132,14,136,12,140,10,144,8,148,4,152,2,156,2,160,16,164,18,168,20,172,17,176,15,180,15,184,17,188,30,192,32,196,34,200,36,204,40,208,40,208,60,204,60,200,65,196,67,192,69,188,71,184,73,180,75,176,78,172,80,168,82,164,84,160,86,156,88,152,90,148,92,144,94,140,96,136,98,132,100,128,102,124,104,120,106,116,108,112,110,108,112,104,114,100,116,96,118,92,120,88,122,84,123,80,125,76,127,72,129,68,131,64,133,60,134,56,134,52,132,48,130,44,128,40,126,36,124,32,122,28,120,24,118,20,116,16,114,12,112,8,110,4,108]]},
    'calculator': {w: 226.5, h: 137.0, ax: 107.4, ay: 78.8, body: [[0,49,4,41,8,37,12,35,16,33,20,31,24,29,28,27,32,25,36,23,40,21,44,19,48,17,52,15,56,13,60,11,64,9,68,7,72,5,76,3,80,2,84,2,88,3,92,5,96,7,100,9,104,11,108,13,112,15,116,17,120,20,124,25,128,26,132,28,136,31,140,34,144,34,148,36,152,38,156,41,160,44,164,44,168,46,172,48,176,52,180,54,184,54,188,56,192,58,196,62,200,64,204,66,208,69,212,69,212,92,208,92,204,94,200,96,196,98,192,100,188,102,184,104,180,106,176,108,172,110,168,112,164,114,160,116,156,118,152,120,148,122,144,124,140,126,136,128,132,130,128,130,124,129,120,128,116,126,112,124,108,122,104,120,100,118,96,116,92,114,88,112,84,110,80,108,76,106,72,104,68,102,64,100,60,98,56,96,52,94,48,92,44,90,40,88,36,86,32,84,28,82,24,80,20,78,16,76,12,74,8,72,4,70,0,64]]},
    'camera': {w: 103.0, h: 103.0, ax: 51.8, ay: 73.3, body: [[0,48,4,21,8,11,12,9,16,7,20,5,24,4,28,2,32,2,36,3,40,4,44,2,48,2,52,4,56,6,60,8,64,10,68,13,72,20,76,23,80,24,84,26,88,29,92,31,96,31,96,84,92,84,88,88,84,90,80,92,76,94,72,94,68,96,64,96,60,96,56,96,52,95,48,92,44,85,40,83,36,82,32,82,28,84,24,86,20,86,16,84,12,82,8,80,4,74,0,66]]},
    'cap': {w: 144.0, h: 104.0, ax: 79.8, ay: 61.2, body: [[0,71,4,63,8,60,12,56,16,54,20,51,24,50,28,35,32,26,36,20,40,16,44,12,48,10,52,8,56,6,60,5,64,4,68,4,72,3,76,3,80,3,84,3,88,4,92,4,96,6,100,6,104,8,108,10,112,13,116,16,120,20,124,26,128,37,132,37,132,66,128,66,124,72,120,75,116,78,112,80,108,81,104,82,100,84,96,84,92,85,88,86,84,88,80,90,76,92,72,96,68,97,64,97,60,98,56,98,52,98,48,98,44,97,40,97,36,97,32,96,28,96,24,96,20,94,16,94,12,92,8,90,4,88,0,82]]},
    'car': {w: 166.0, h: 120.5, ax: 83.0, ay: 78.8, body: [[0,38,4,32,8,29,12,27,16,25,20,23,24,21,28,18,32,16,36,14,40,12,44,10,48,8,52,6,56,4,60,3,64,2,68,2,72,3,76,4,80,6,84,8,88,10,92,12,96,14,100,16,104,18,108,20,112,24,116,28,120,32,124,34,128,34,132,35,136,46,140,48,144,50,148,52,152,54,156,56,160,61,164,61,164,88,160,88,156,90,152,92,148,94,144,96,140,98,136,100,132,102,128,104,124,106,120,108,116,110,112,110,108,110,104,110,100,112,96,114,92,114,88,113,84,112,80,108,76,104,72,96,68,94,64,92,60,90,56,88,52,86,48,84,44,82,40,80,36,78,32,76,28,78,24,78,20,78,16,78,12,76,8,72,4,66,0,56]]},
    'cart': {w: 168.5, h: 144.5, ax: 100.3, ay: 111.1, body: [[0,26,4,22,8,22,12,24,16,28,20,32,24,36,28,40,32,45,36,50,40,6,44,2,48,2,52,3,56,8,60,12,64,18,68,22,72,30,76,28,80,26,84,24,88,22,92,22,96,24,100,26,104,28,108,30,112,32,116,34,120,36,124,38,128,40,132,42,136,44,140,46,144,48,148,50,152,52,156,54,160,56,164,58,168,58,168,65,164,65,160,100,156,106,152,109,148,110,144,110,140,110,136,110,132,107,128,104,124,100,120,102,116,104,112,106,108,126,104,132,100,135,96,136,92,136,88,136,84,135,80,133,76,130,72,124,68,116,64,90,60,98,56,111,52,112,48,110,44,74,40,71,36,67,32,63,28,59,24,54,20,52,16,48,12,44,8,40,4,36,0,32]]},
    'cart-pole': {w: 162.0, h: 151.0, ax: 78.3, ay: 108.5, body: [[0,120,4,116,8,116,12,116,16,118,20,118,24,116,28,114,32,112,36,110,40,108,44,106,48,89,52,87,56,85,60,76,64,72,68,20,72,20,76,66,80,53,84,22,88,11,92,4,96,3,100,2,104,3,108,7,112,72,116,61,120,58,124,58,128,58,132,60,136,62,140,64,144,66,148,68,152,72,156,72,156,85,152,85,148,88,144,89,140,88,136,90,132,92,128,94,124,96,120,98,116,100,112,102,108,104,104,106,100,108,96,110,92,112,88,114,84,116,80,118,76,120,72,122,68,124,64,126,60,128,56,130,52,132,48,134,44,136,40,138,36,144,32,146,28,146,24,146,20,144,16,142,12,140,8,138,4,136,0,131]]},
    'cat': {w: 107.5, h: 126.5, ax: 49.4, ay: 103.5, body: [[0,16,4,8,8,5,12,3,16,2,20,2,24,2,28,4,32,8,36,38,40,39,44,40,48,30,52,30,56,30,60,34,64,38,68,38,72,38,76,38,80,34,84,27,88,24,92,23,96,24,100,42,104,56,108,56,108,70,104,70,100,77,96,80,92,82,88,112,84,115,80,116,76,116,72,115,68,120,64,122,60,122,56,122,52,121,48,118,44,95,40,96,36,96,32,95,28,101,24,102,20,103,16,102,12,101,8,96,4,72,0,38]]},
    'chair': {w: 141.5, h: 214.0, ax: 69.2, ay: 178.3, body: [[0,100,4,32,8,28,12,24,16,20,20,18,24,16,28,14,32,12,36,10,40,9,44,8,48,6,52,6,56,4,60,4,64,3,68,2,72,2,76,4,80,8,84,41,88,76,92,78,96,80,100,82,104,84,108,86,112,88,116,90,120,92,124,94,128,96,132,98,136,98,136,180,132,180,128,182,124,182,120,181,116,168,112,148,108,128,104,126,100,128,96,130,92,132,88,134,84,136,80,138,76,166,72,210,68,211,64,211,60,208,56,141,52,138,48,136,44,134,40,132,36,130,32,128,28,126,24,139,20,158,16,178,12,182,8,182,4,181,0,110]]},
    'chopstick': {w: 201.0, h: 101.0, ax: 87.1, ay: 63.0, body: [[0,78,4,76,8,74,12,72,16,58,20,56,24,54,28,53,32,52,36,53,40,56,44,57,48,56,52,54,56,52,60,50,64,48,68,46,72,44,76,42,80,40,84,38,88,36,92,34,96,32,100,31,104,29,108,27,112,25,116,24,120,22,124,20,128,18,132,16,136,14,140,12,144,10,148,8,152,7,156,5,160,3,164,2,168,2,172,5,176,14,180,12,184,12,188,12,192,17,196,17,196,22,192,22,188,26,184,28,180,29,176,31,172,32,168,34,164,36,160,38,156,39,152,40,148,42,144,44,140,45,136,47,132,48,128,50,124,52,120,53,116,55,112,56,108,58,104,60,100,61,96,63,92,64,88,66,84,68,80,88,76,90,72,92,68,94,64,96,60,96,56,96,52,94,48,92,44,90,40,88,36,86,32,88,28,90,24,92,20,92,16,92,12,84,8,85,4,86,0,84]]},
    'chopstick.single': {w: 184.5, h: 96.0, ax: 79.9, ay: 58.1, body: [[0,76,4,74,8,54,12,52,16,50,20,48,24,48,28,48,32,50,36,54,40,57,44,56,48,54,52,52,56,51,60,49,64,47,68,46,72,44,76,42,80,40,84,38,88,36,92,34,96,32,100,31,104,29,108,27,112,26,116,24,120,22,124,20,128,18,132,16,136,14,140,12,144,11,148,9,152,8,156,6,160,4,164,2,168,2,172,4,176,4,176,16,172,16,168,18,164,20,160,22,156,23,152,24,148,26,144,28,140,30,136,32,132,33,128,34,124,36,120,38,116,40,112,41,108,43,104,44,100,46,96,48,92,50,88,51,84,52,80,54,76,56,72,84,68,86,64,88,60,90,56,92,52,92,48,90,44,88,40,86,36,84,32,82,28,80,24,78,20,79,16,80,12,82,8,84,4,84,0,82]]},
    'clock': {w: 114.0, h: 178.0, ax: 55.4, ay: 151.9, spots: {'dial': {face: 'front', x: -7.2, y: -59.0, w: 73.5, h: 90.0}}, body: [[0,24,4,16,8,12,12,9,16,3,20,2,24,3,28,4,32,4,36,4,40,4,44,4,48,4,52,4,56,6,60,8,64,10,68,12,72,16,76,21,80,27,84,28,88,28,92,30,96,32,100,36,104,41,108,52,112,52,112,124,108,124,104,131,100,136,96,139,92,141,88,169,84,170,80,170,76,170,72,168,68,151,64,150,60,150,56,150,52,148,48,147,44,146,40,143,36,141,32,143,28,144,24,144,20,142,16,140,12,113,8,104,4,92,0,36]]},
    'closed-chain': {w: 158.0, h: 144.0, ax: 76.2, ay: 102.5, body: [[4,112,8,110,12,61,16,55,20,54,24,52,28,46,32,42,36,36,40,32,44,26,48,22,52,9,56,7,60,7,64,7,68,8,72,10,76,10,80,9,84,8,88,8,92,8,96,8,100,7,104,5,108,2,112,2,116,2,120,2,124,4,128,6,132,70,136,72,140,74,144,76,148,79,152,79,152,84,148,84,144,87,140,89,136,91,132,93,128,95,124,97,120,99,116,101,112,103,108,105,104,107,100,109,96,111,92,113,88,115,84,117,80,119,76,121,72,123,68,125,64,127,60,129,56,131,52,133,48,135,44,137,40,138,36,139,32,138,28,136,24,134,20,132,16,130,12,128,8,126,4,124]]},
    'coffee-machine': {w: 164.0, h: 200.0, ax: 76.35, ay: 156.6, body: [[0,45,4,40,8,37,12,35,16,33,20,31,24,29,28,27,32,25,36,23,40,21,44,19,48,17,52,15,56,13,60,11,64,9,68,7,72,5,76,4,80,3,84,3,88,3,92,4,96,6,100,8,104,10,108,12,112,14,116,16,120,18,124,20,128,22,132,24,136,26,140,28,144,30,148,34,152,34,152,155,148,155,144,158,140,160,136,162,132,164,128,166,124,168,120,170,116,172,112,174,108,176,104,178,100,180,96,182,92,184,88,186,84,188,80,190,76,192,72,193,68,193,64,193,60,192,56,190,52,188,48,186,44,184,40,182,36,180,32,178,28,176,24,174,20,172,16,170,12,168,8,166,4,163,0,158]]},
    'coin.heads': {w: 104.5, h: 141.5, ax: 51.7, ay: 116.1, body: [[0,34,4,22,8,16,12,12,16,10,20,8,24,6,28,4,32,3,36,3,40,3,44,3,48,4,52,6,56,8,60,10,64,12,68,15,72,19,76,23,80,28,84,34,88,40,92,48,96,59,100,59,100,103,96,103,92,110,88,114,84,116,80,118,76,121,72,122,68,124,64,124,60,124,56,124,52,123,48,122,44,120,40,118,36,115,32,112,28,108,24,104,20,100,16,94,12,88,8,80,4,70,0,54]]},
    'coin.tails': {w: 104.5, h: 141.5, ax: 51.7, ay: 116.1, body: [[0,34,4,22,8,16,12,12,16,10,20,8,24,6,28,4,32,3,36,3,40,3,44,3,48,4,52,6,56,8,60,10,64,12,68,15,72,19,76,23,80,28,84,34,88,40,92,48,96,59,100,59,100,103,96,103,92,110,88,114,84,116,80,118,76,121,72,122,68,124,64,124,60,124,56,124,52,123,48,122,44,120,40,118,36,115,32,112,28,108,24,104,20,100,16,94,12,88,8,80,4,70,0,54]]},
    'conveyor-belt': {w: 256.0, h: 191.5, ax: 124.8, ay: 136.7, body: [[0,111,4,106,8,104,12,102,16,100,20,98,24,96,28,94,32,92,36,90,40,88,44,86,48,66,52,64,56,62,60,60,64,58,68,56,72,54,76,52,80,51,84,52,88,54,92,56,96,58,100,58,104,56,108,54,112,52,116,50,120,20,124,16,128,14,132,12,136,10,140,8,144,6,148,4,152,3,156,2,160,3,164,5,168,7,172,9,176,11,180,13,184,15,188,15,192,16,196,17,200,19,204,21,208,23,212,25,216,27,220,29,224,31,228,33,232,35,236,37,240,39,244,42,248,48,252,51,256,51,256,78,252,78,248,80,244,82,240,84,236,86,232,86,228,114,224,116,220,118,216,120,212,120,208,118,204,116,200,100,196,98,192,97,188,99,184,101,180,103,176,105,172,107,168,109,164,111,160,113,156,115,152,117,148,119,144,121,140,123,136,125,132,127,128,129,124,131,120,133,116,135,112,137,108,139,104,141,100,143,96,145,92,147,88,184,84,186,80,188,76,188,72,188,68,186,64,183,60,167,56,165,52,163,48,161,44,160,40,163,36,165,32,166,28,166,24,164,20,162,16,134,12,132,8,130,4,128,0,124]]},
    'cup': {w: 105.5, h: 109.5, ax: 49.4, ay: 81.3, body: [[0,64,4,59,8,56,12,53,16,51,20,10,24,8,28,6,32,4,36,3,40,2,44,2,48,2,52,2,56,2,60,4,64,4,68,6,72,8,76,12,80,52,84,54,88,56,92,60,96,68,100,68,100,75,96,75,92,82,88,86,84,89,80,91,76,92,72,94,68,95,64,96,60,96,56,97,52,97,48,97,44,97,40,97,36,96,32,96,28,95,24,94,20,93,16,92,12,90,8,87,4,84,0,78]]},
    'deck-of-cards': {w: 167.0, h: 104.5, ax: 66.9, ay: 58.0, body: [[0,28,4,25,8,23,12,21,16,19,20,17,24,15,28,13,32,11,36,9,40,7,44,5,48,3,52,2,56,2,60,4,64,6,68,8,72,10,76,12,80,14,84,16,88,18,92,52,96,51,100,51,104,53,108,50,112,50,116,51,120,52,124,54,128,54,132,56,136,56,140,58,144,59,148,60,152,61,156,62,160,62,160,66,156,66,152,70,148,74,144,78,140,81,136,85,132,88,128,92,124,96,120,98,116,98,112,96,108,96,104,94,100,93,96,92,92,92,88,94,84,96,80,98,76,98,72,96,68,94,64,91,60,91,56,92,52,93,48,94,44,94,40,95,36,95,32,91,28,86,24,82,20,77,16,72,12,52,8,50,4,48,0,46]]},
    'desk': {w: 208.0, h: 181.0, ax: 104.2, ay: 130.9, body: [[0,68,4,66,8,64,12,62,16,60,20,58,24,56,28,54,32,52,36,50,40,48,44,46,48,44,52,42,56,40,60,38,64,36,68,34,72,32,76,30,80,28,84,26,88,24,92,22,96,20,100,18,104,16,108,14,112,12,116,10,120,8,124,6,128,4,132,2,136,2,140,3,144,5,148,7,152,9,156,11,160,13,164,15,168,17,172,19,176,21,180,23,184,25,188,27,192,29,196,31,200,33,204,36,208,36,208,44,204,44,200,46,196,98,192,112,188,114,184,114,180,113,176,112,172,110,168,108,164,106,160,104,156,104,152,106,148,108,144,108,140,108,136,108,132,106,128,104,124,102,120,100,116,98,112,96,108,94,104,94,100,96,96,98,92,100,88,102,84,104,80,106,76,166,72,172,68,173,64,174,60,172,56,170,52,169,48,167,44,166,40,164,36,162,32,160,28,157,24,154,20,152,16,150,12,146,8,126,4,80,0,76]]},
    'dice.1': {w: 167.0, h: 176.0, ax: 76.8, ay: 133.2, body: [[0,43,4,36,8,32,12,30,16,28,20,26,24,24,28,22,32,20,36,18,40,16,44,14,48,12,52,10,56,8,60,6,64,4,68,3,72,2,76,2,80,2,84,4,88,5,92,7,96,9,100,11,104,13,108,15,112,17,116,19,120,21,124,23,128,25,132,27,136,29,140,32,144,35,148,40,152,40,152,125,148,125,144,130,140,134,136,136,132,138,128,140,124,142,120,144,116,146,112,148,108,150,104,152,100,154,96,156,92,158,88,160,84,162,80,162,76,163,72,163,68,162,64,162,60,160,56,158,52,156,48,154,44,152,40,150,36,148,32,146,28,144,24,142,20,140,16,138,12,136,8,133,4,129,0,122]]},
    'dice.2': {w: 167.5, h: 176.5, ax: 77.1, ay: 133.3, body: [[0,44,4,37,8,33,12,30,16,28,20,26,24,24,28,22,32,20,36,18,40,16,44,14,48,12,52,10,56,8,60,6,64,4,68,3,72,2,76,2,80,2,84,4,88,5,92,7,96,9,100,11,104,13,108,15,112,17,116,19,120,21,124,23,128,25,132,27,136,29,140,32,144,34,148,40,152,40,152,126,148,126,144,132,140,134,136,137,132,139,128,141,124,143,120,145,116,147,112,149,108,151,104,153,100,155,96,157,92,159,88,161,84,162,80,163,76,164,72,164,68,163,64,162,60,160,56,158,52,156,48,154,44,152,40,150,36,148,32,146,28,144,24,142,20,140,16,138,12,136,8,133,4,129,0,122]]},
    'dice.3': {w: 168.0, h: 176.5, ax: 77.8, ay: 133.3, body: [[0,46,4,38,8,34,12,30,16,28,20,26,24,24,28,22,32,20,36,18,40,16,44,14,48,12,52,10,56,8,60,6,64,4,68,3,72,2,76,2,80,2,84,4,88,5,92,6,96,8,100,10,104,12,108,14,112,16,116,18,120,20,124,22,128,24,132,26,136,28,140,31,144,34,148,38,152,49,156,49,156,117,152,117,148,127,144,132,140,135,136,137,132,139,128,142,124,144,120,146,116,148,112,150,108,152,104,154,100,156,96,158,92,160,88,161,84,162,80,163,76,164,72,164,68,163,64,162,60,160,56,158,52,156,48,154,44,152,40,150,36,148,32,146,28,144,24,142,20,140,16,138,12,136,8,132,4,128,0,120]]},
    'dice.4': {w: 167.0, h: 176.0, ax: 76.8, ay: 133.1, body: [[0,44,4,36,8,32,12,30,16,28,20,26,24,24,28,22,32,20,36,18,40,16,44,14,48,12,52,10,56,8,60,6,64,4,68,3,72,2,76,2,80,2,84,4,88,5,92,7,96,9,100,11,104,13,108,15,112,17,116,19,120,21,124,23,128,25,132,27,136,29,140,32,144,35,148,40,152,40,152,125,148,125,144,130,140,134,136,136,132,138,128,140,124,142,120,144,116,146,112,148,108,150,104,152,100,154,96,156,92,158,88,160,84,162,80,162,76,163,72,163,68,162,64,161,60,160,56,158,52,156,48,154,44,152,40,150,36,148,32,146,28,144,24,142,20,140,16,138,12,136,8,133,4,129,0,122]]},
    'dice.5': {w: 167.5, h: 176.5, ax: 77.0, ay: 133.4, body: [[0,44,4,37,8,33,12,30,16,28,20,26,24,24,28,22,32,20,36,18,40,16,44,14,48,12,52,10,56,8,60,6,64,4,68,3,72,2,76,2,80,3,84,4,88,5,92,7,96,9,100,11,104,13,108,15,112,17,116,19,120,21,124,23,128,25,132,27,136,29,140,32,144,34,148,40,152,40,152,126,148,126,144,132,140,134,136,137,132,139,128,141,124,143,120,145,116,147,112,149,108,151,104,153,100,155,96,157,92,159,88,161,84,162,80,163,76,164,72,164,68,163,64,162,60,160,56,158,52,156,48,154,44,152,40,150,36,148,32,146,28,144,24,142,20,140,16,138,12,136,8,133,4,129,0,122]]},
    'dice.6': {w: 167.5, h: 176.5, ax: 77.0, ay: 133.4, body: [[0,44,4,37,8,33,12,30,16,28,20,26,24,24,28,22,32,20,36,18,40,16,44,14,48,12,52,10,56,8,60,6,64,4,68,3,72,2,76,2,80,3,84,4,88,5,92,7,96,9,100,11,104,13,108,15,112,17,116,19,120,21,124,23,128,25,132,27,136,29,140,32,144,34,148,40,152,40,152,126,148,126,144,132,140,134,136,137,132,139,128,141,124,143,120,145,116,147,112,149,108,151,104,153,100,155,96,157,92,159,88,161,84,162,80,163,76,164,72,164,68,163,64,162,60,160,56,158,52,156,48,154,44,152,40,150,36,148,32,146,28,144,24,142,20,140,16,138,12,136,8,133,4,129,0,122]]},
    'differential-drive': {w: 139.5, h: 111.5, ax: 69.2, ay: 76.5, body: [[0,58,4,51,8,48,12,46,16,44,20,38,24,36,28,34,32,32,36,30,40,28,44,26,48,24,52,23,56,24,60,26,64,26,68,26,72,28,76,27,80,24,84,13,88,8,92,6,96,4,100,2,104,2,108,2,112,3,116,5,120,8,124,11,128,16,132,23,136,23,136,52,132,52,128,56,124,58,120,67,116,72,112,76,108,78,104,81,100,82,96,84,92,85,88,86,84,86,80,87,76,88,72,88,68,88,64,88,60,88,56,88,52,88,48,96,44,98,40,100,36,102,32,103,28,103,24,102,20,101,16,99,12,96,8,92,4,86,0,76]]},
    'digital-thermometer': {w: 174.0, h: 100.0, ax: 75.7, ay: 51.1, spots: {'lcd': {face: 'top', x: -16.0, y: -22.7, w: 37.3, h: 16.0}}, body: [[0,16,4,12,8,10,12,8,16,6,20,4,24,2,28,2,32,2,36,4,40,6,44,8,48,10,52,13,56,15,60,18,64,20,68,22,72,24,76,26,80,28,84,30,88,32,92,34,96,38,100,40,104,42,108,44,112,46,116,49,120,51,124,54,128,60,132,62,136,64,140,67,144,70,148,72,152,75,156,78,160,80,164,82,168,84,172,84,172,95,168,95,164,96,160,96,156,94,152,92,148,90,144,88,140,87,136,86,132,84,128,82,124,81,120,80,116,78,112,76,108,76,104,76,100,74,96,72,92,70,88,69,84,67,80,66,76,64,72,62,68,60,64,58,60,56,56,54,52,53,48,51,44,50,40,48,36,46,32,44,28,42,24,40,20,38,16,37,12,35,8,34,4,32,0,28]]},
    'dirt': {w: 184.0, h: 98.0, ax: 88.8, ay: 50.0, body: [[4,42,8,40,12,38,16,36,20,34,24,32,28,30,32,28,36,26,40,24,44,22,48,20,52,18,56,16,60,14,64,12,68,10,72,8,76,6,80,4,84,2,88,2,92,4,96,6,100,8,104,10,108,12,112,14,116,16,120,18,124,20,128,22,132,24,136,26,140,28,144,30,148,32,152,34,156,36,160,38,164,40,168,42,172,44,176,44,176,51,172,51,168,54,164,56,160,58,156,60,152,62,148,64,144,66,140,68,136,70,132,72,128,74,124,76,120,78,116,80,112,82,108,84,104,86,100,88,96,90,92,92,88,93,84,92,80,91,76,89,72,87,68,85,64,83,60,81,56,79,52,77,48,75,44,73,40,71,36,69,32,67,28,65,24,63,20,61,16,59,12,57,8,55,4,53]]},
    'display-cable': {w: 177.0, h: 105.0, ax: 88.6, ay: 61.2, spots: {'end': {face: 'top', x: 70.0, y: -35.0, w: 17.9, h: 17.9}}, body: [[0,78,4,76,8,74,12,64,16,64,20,62,24,60,28,58,32,56,36,54,40,54,44,54,48,56,52,48,56,44,60,42,64,40,68,38,72,38,76,36,80,36,84,36,88,36,92,36,96,36,100,36,104,35,108,20,112,16,116,14,120,12,124,10,128,8,132,4,136,4,140,5,144,6,148,4,152,2,156,2,160,4,164,6,168,8,172,10,176,10,176,22,172,22,168,24,164,27,160,39,156,40,152,42,148,44,144,46,140,48,136,49,132,49,128,48,124,46,120,47,116,48,112,50,108,52,104,52,100,52,96,52,92,52,88,52,84,52,80,52,76,54,72,66,68,72,64,85,60,88,56,90,52,92,48,94,44,96,40,99,36,99,32,98,28,96,24,97,20,99,16,100,12,98,8,96,4,94,0,92]]},
    'display-cable.plugged': {w: 202.5, h: 134.5, ax: 88.7, ay: 91.4, spots: {'end': {face: 'top', x: 70.0, y: -35.0, w: 17.9, h: 17.9}}, body: [[0,108,4,106,8,104,12,94,16,94,20,92,24,90,28,88,32,86,36,84,40,84,44,84,48,86,52,78,56,74,60,72,64,70,68,68,72,68,76,67,80,66,84,66,88,66,92,67,96,68,100,66,104,64,108,41,112,38,116,36,120,34,124,12,128,10,132,8,136,6,140,4,144,2,148,2,152,2,156,4,160,6,164,8,168,10,172,12,176,14,180,16,184,18,188,20,192,22,196,22,196,62,192,62,188,64,184,66,180,68,176,70,172,72,168,72,164,71,160,69,156,67,152,65,148,65,144,67,140,69,136,70,132,70,128,70,124,68,120,72,116,77,112,80,108,82,104,83,100,83,96,83,92,83,88,82,84,82,80,82,76,84,72,96,68,102,64,115,60,118,56,120,52,122,48,124,44,126,40,128,36,129,32,128,28,126,24,127,20,129,16,130,12,128,8,126,4,124,0,122]]},
    'display-cable.unplugged': {w: 249.0, h: 157.5, ax: 134.9, ay: 91.2, spots: {'end': {face: 'top', x: 70.0, y: -35.0, w: 17.9, h: 17.9}}, body: [[0,132,4,130,8,127,12,118,16,117,20,115,24,113,28,111,32,109,36,108,40,108,44,108,48,110,52,100,56,96,60,94,64,93,68,92,72,90,76,90,80,90,84,90,88,90,92,90,96,90,100,90,104,86,108,64,112,60,116,58,120,56,124,54,128,52,132,50,136,49,140,50,144,51,148,49,152,47,156,47,160,48,164,50,168,52,172,10,176,8,180,6,184,4,188,2,192,2,196,2,200,2,204,4,208,6,212,8,216,10,220,12,224,14,228,16,232,18,236,20,240,23,244,23,244,60,240,60,236,63,232,65,228,67,224,69,220,71,216,72,212,72,208,70,204,68,200,66,196,64,192,62,188,60,184,58,180,56,176,54,172,67,168,70,164,72,160,84,156,84,152,86,148,88,144,90,140,92,136,94,132,94,128,93,124,91,120,96,116,100,112,102,108,104,104,106,100,106,96,106,92,106,88,106,84,106,80,106,76,106,72,118,68,124,64,138,60,140,56,142,52,144,48,146,44,149,40,152,36,152,32,151,28,149,24,150,20,152,16,152,12,152,8,150,4,148,0,146]]},
    'dog': {w: 107.5, h: 124.0, ax: 51.4, ay: 98.7, body: [[0,12,4,4,8,2,12,2,16,2,20,34,24,32,28,32,32,32,36,32,40,32,44,32,48,34,52,35,56,33,60,30,64,28,68,27,72,26,76,26,80,26,84,27,88,28,92,30,96,34,100,38,104,46,108,46,108,60,104,60,100,74,96,79,92,84,88,106,84,108,80,108,76,108,72,114,68,116,64,116,60,116,56,115,52,112,48,98,44,88,40,89,36,89,32,95,28,97,24,97,20,97,16,96,12,94,8,80,4,38,0,28]]},
    'domino': {w: 169.0, h: 134.0, ax: 87.0, ay: 92.9, body: [[0,56,4,48,8,40,12,33,16,26,20,18,24,14,28,12,32,10,36,8,40,6,44,4,48,2,52,2,56,2,60,2,64,4,68,6,72,25,76,23,80,21,84,19,88,18,92,18,96,20,100,23,104,40,108,38,112,36,116,34,120,34,124,34,128,36,132,56,136,54,140,52,144,50,148,49,152,48,156,50,160,52,164,52,164,118,160,118,156,120,152,122,148,124,144,126,140,128,136,130,132,130,128,130,124,128,120,108,116,110,112,112,108,114,104,115,100,115,96,114,92,112,88,92,84,94,80,96,76,98,72,100,68,100,64,98,60,95,56,78,52,80,48,82,44,84,40,84,36,84,32,82,28,62,24,64,20,66,16,68,12,69,8,69,4,68,0,63]]},
    'door.closed': {w: 98.5, h: 203.0, ax: 47.6, ay: 177.7, body: [[0,9,4,6,8,4,12,2,16,2,20,3,24,5,28,7,32,9,36,11,40,13,44,15,48,17,52,19,56,21,60,23,64,25,68,27,72,29,76,31,80,33,84,35,88,37,92,40,96,40,96,45,92,45,88,194,84,196,80,198,76,199,72,199,68,197,64,195,60,192,56,190,52,188,48,186,44,184,40,182,36,180,32,178,28,176,24,174,20,172,16,170,12,168,8,167,4,165,0,16]]},
    'door.open': {w: 129.5, h: 203.0, ax: 81.8, ay: 177.4, body: [[0,124,4,56,8,53,12,50,16,46,20,44,24,40,28,38,32,34,36,8,40,6,44,4,48,2,52,2,56,4,60,6,64,8,68,10,72,12,76,14,80,16,84,18,88,20,92,22,96,24,100,26,104,28,108,30,112,32,116,34,120,36,124,38,128,38,128,46,124,46,120,194,116,196,112,198,108,198,104,198,100,196,96,54,92,52,88,50,84,48,80,46,76,44,72,42,68,40,64,38,60,164,56,166,52,170,48,173,44,176,40,180,36,182,32,186,28,188,24,192,20,194,16,198,12,199,8,198,4,196,0,132]]},
    'drone': {w: 213.0, h: 135.5, ax: 107.9, ay: 112.4, body: [[0,18,4,18,8,17,12,18,16,18,20,19,24,20,28,20,32,19,36,18,40,19,44,22,48,22,52,22,56,22,60,22,64,24,68,24,72,26,76,44,80,42,84,40,88,38,92,36,96,36,100,36,104,37,108,39,112,10,116,8,120,8,124,8,128,8,132,8,136,8,140,6,144,4,148,4,152,5,156,4,160,3,164,3,168,3,172,3,176,3,180,3,184,6,188,63,192,64,196,64,200,66,204,68,208,69,212,69,212,76,208,76,204,76,200,76,196,76,192,74,188,80,184,83,180,85,176,86,172,86,168,85,164,84,160,84,156,84,152,83,148,82,144,117,140,117,136,116,132,114,128,112,124,110,120,110,116,130,112,132,108,132,104,130,100,128,96,126,92,124,88,122,84,120,80,118,76,116,72,114,68,112,64,109,60,100,56,97,52,86,48,86,44,86,40,86,36,86,32,86,28,84,24,40,20,28,16,28,12,28,8,26,4,26,0,24]]},
    'e-waste': {w: 124.5, h: 172.0, ax: 50.4, ay: 146.1, body: [[0,80,4,77,8,75,12,73,16,71,20,69,24,67,28,57,32,56,36,57,40,57,44,52,48,44,52,35,56,26,60,18,64,8,68,2,72,2,76,3,80,5,84,7,88,6,92,8,96,10,100,12,104,14,108,16,112,21,116,23,120,25,124,25,124,34,120,34,116,43,112,52,108,60,104,70,100,78,96,102,92,148,88,150,84,152,80,154,76,156,72,158,68,160,64,162,60,164,56,166,52,168,48,168,44,168,40,166,36,164,32,162,28,160,24,158,20,156,16,154,12,152,8,150,4,147,0,92]]},
    'embedded-system': {w: 217.0, h: 122.5, ax: 103.6, ay: 66.6, body: [[4,70,8,68,12,66,16,64,20,62,24,55,28,53,32,38,36,38,40,36,44,33,48,34,52,28,56,28,60,28,64,23,68,22,72,19,76,18,80,18,84,12,88,12,92,13,96,7,100,7,104,3,108,2,112,2,116,14,120,12,124,12,128,12,132,14,136,16,140,18,144,20,148,22,152,24,156,26,160,28,164,30,168,31,172,32,176,36,180,37,184,39,188,41,192,43,196,45,200,48,204,48,204,57,200,57,196,59,192,61,188,63,184,65,180,67,176,69,172,71,168,73,164,75,160,77,156,79,152,81,148,83,144,85,140,87,136,89,132,91,128,93,124,95,120,97,116,99,112,101,108,103,104,105,100,107,96,109,92,110,88,112,84,114,80,116,76,116,72,114,68,112,64,110,60,108,56,106,52,104,48,102,44,100,40,98,36,96,32,94,28,92,24,90,20,88,16,86,12,84,8,82,4,80]]},
    'emergency-stop-button': {w: 153.0, h: 160.0, ax: 72.3, ay: 120.4, body: [[0,64,4,61,8,59,12,57,16,55,20,53,24,24,28,17,32,13,36,10,40,8,44,6,48,6,52,4,56,4,60,3,64,3,68,2,72,2,76,3,80,3,84,4,88,4,92,6,96,6,100,8,104,10,108,13,112,16,116,24,120,53,124,55,128,57,132,59,136,61,140,64,144,64,144,119,140,119,136,123,132,125,128,127,124,129,120,131,116,133,112,135,108,137,104,139,100,141,96,143,92,145,88,147,84,149,80,151,76,153,72,154,68,154,64,152,60,150,56,148,52,146,48,144,44,142,40,140,36,138,32,136,28,134,24,132,20,130,16,128,12,126,8,124,4,122,0,118]]},
    'encoder': {w: 156.0, h: 155.0, ax: 61.1, ay: 109.5, body: [[0,102,4,97,8,95,12,93,16,20,20,12,24,8,28,6,32,4,36,2,40,2,44,2,48,3,52,4,56,6,60,8,64,11,68,14,72,19,76,22,80,24,84,26,88,28,92,31,96,62,100,64,104,66,108,68,112,70,116,89,120,91,124,93,128,95,132,97,136,99,140,101,144,116,148,116,148,122,144,122,140,125,136,127,132,128,128,130,124,130,120,131,116,132,112,133,108,135,104,137,100,139,96,141,92,143,88,145,84,147,80,149,76,150,72,150,68,148,64,146,60,144,56,142,52,140,48,138,44,136,40,134,36,132,32,130,28,128,24,126,20,124,16,122,12,120,8,118,4,116,0,112]]},
    'end-effector': {w: 111.0, h: 151.5, ax: 56.6, ay: 129.3, body: [[0,100,4,82,8,78,12,29,16,26,20,23,24,23,28,23,32,26,36,62,40,30,44,12,48,10,52,8,56,5,60,4,64,4,68,7,72,28,76,24,80,10,84,8,88,6,92,4,96,2,100,2,104,3,108,8,111,8,111,11,108,11,104,18,100,22,96,104,92,130,88,138,84,140,80,143,76,144,72,146,68,146,64,148,60,148,56,148,52,148,48,148,44,147,40,146,36,146,32,144,28,142,24,140,20,136,16,121,12,121,8,121,4,118,0,111]]},
    'eye': {w: 91.5, h: 100.5, ax: 45.8, ay: 82.9, body: [[0,19,4,17,8,13,12,9,16,6,20,4,24,4,28,2,32,2,36,2,40,2,44,2,48,3,52,4,56,5,60,6,64,8,68,11,72,14,76,18,80,22,84,28,88,30,92,30,92,46,88,46,84,54,80,58,76,59,72,86,68,91,64,94,60,96,56,96,52,97,48,98,44,98,40,98,36,97,32,96,28,96,24,94,20,92,16,88,12,50,8,48,4,44,0,37]]},
    'face': {w: 106.5, h: 176.0, ax: 50.6, ay: 147.6, body: [[0,8,4,6,8,4,12,2,16,3,20,5,24,7,28,9,32,11,36,13,40,15,44,17,48,19,52,21,56,23,60,25,64,27,68,29,72,31,76,33,80,35,84,37,88,39,92,41,96,128,100,128,100,140,96,140,92,168,88,170,84,172,80,172,76,170,72,168,68,166,64,164,60,162,56,160,52,158,48,156,44,154,40,152,36,150,32,148,28,146,24,144,20,142,16,140,12,138,8,136,4,134,0,132]]},
    'factory-equipment': {w: 191.5, h: 259.0, ax: 91.9, ay: 209.6, body: [[4,182,8,150,12,50,16,48,20,46,24,44,28,42,32,40,36,38,40,36,44,34,48,32,52,30,56,16,60,12,64,10,68,8,72,8,76,7,80,6,84,6,88,6,92,7,96,8,100,6,104,6,108,6,112,6,116,4,120,3,124,2,128,2,132,4,136,7,140,21,144,23,148,25,152,27,156,164,160,166,164,168,168,170,172,172,176,174,180,174,180,208,176,208,172,210,168,212,164,214,160,216,156,218,152,220,148,222,144,224,140,226,136,228,132,230,128,232,124,234,120,236,116,238,112,240,108,242,104,244,100,246,96,248,92,250,88,252,84,253,80,253,76,252,72,250,68,248,64,246,60,244,56,242,52,240,48,238,44,236,40,234,36,232,32,230,28,228,24,226,20,224,16,222,12,220,8,218,4,216]]},
    'falling-sign': {w: 108.5, h: 133.5, ax: 52.6, ay: 136.6, body: [[0,101,4,92,8,52,12,48,16,47,20,45,24,43,28,41,32,39,36,37,40,35,44,33,48,31,52,28,56,27,60,25,64,23,68,21,72,12,76,4,80,2,84,2,88,4,92,12,96,110,100,112,104,112,104,124,100,124,96,126,92,128,88,130,84,131,80,131,76,129,72,127,68,125,64,123,60,100,56,109,52,118,48,125,44,126,40,124,36,123,32,122,28,120,24,118,20,117,16,116,12,114,8,112,4,110,0,108]]},
    'finger-gripper': {w: 184.5, h: 115.0, ax: 96.3, ay: 96.7, body: [[0,50,4,44,8,42,12,41,16,41,20,42,24,36,28,32,32,25,36,24,40,22,44,22,48,22,52,21,56,20,60,20,64,20,68,19,72,18,76,18,80,18,84,18,88,18,92,17,96,15,100,14,104,12,108,10,112,9,116,8,120,6,124,5,128,5,132,4,136,4,140,4,144,4,148,4,152,2,156,2,160,4,164,4,168,4,172,5,176,6,180,10,184,10,184,26,180,26,176,30,172,30,168,30,164,29,160,28,156,26,152,26,148,26,144,27,140,28,136,28,132,78,128,98,124,101,120,103,116,105,112,106,108,106,104,105,100,103,96,94,92,94,88,94,84,94,80,95,76,96,72,96,68,96,64,97,60,99,56,100,52,100,48,101,44,102,40,102,36,102,32,100,28,98,24,94,20,92,16,92,12,92,8,90,4,86,0,70]]},
    'food-bowl.dark-noodles': {w: 144.5, h: 116.0, ax: 72.2, ay: 82.4, body: [[0,33,4,26,8,22,12,20,16,16,20,14,24,12,28,11,32,10,36,8,40,7,44,6,48,5,52,3,56,3,60,4,64,4,68,4,72,2,76,2,80,4,84,2,88,2,92,4,96,6,100,7,104,8,108,10,112,10,116,12,120,14,124,16,128,19,132,22,136,26,140,32,144,32,144,51,140,51,136,60,132,68,128,74,124,78,120,82,116,86,112,88,108,90,104,98,100,100,96,100,92,100,88,100,84,100,80,101,76,102,72,102,68,102,64,102,60,101,56,100,52,100,48,98,44,96,40,94,36,92,32,90,28,88,24,86,20,82,16,78,12,74,8,68,4,60,0,50]]},
    'food-bowl.noodles': {w: 144.5, h: 113.0, ax: 72.2, ay: 81.0, body: [[0,32,4,26,8,22,12,18,16,15,20,13,24,11,28,10,32,8,36,7,40,6,44,5,48,4,52,4,56,4,60,3,64,3,68,2,72,2,76,3,80,3,84,3,88,4,92,4,96,4,100,5,104,6,108,8,112,10,116,11,120,13,124,15,128,18,132,21,136,25,140,31,144,31,144,50,140,50,136,60,132,68,128,73,124,78,120,81,116,84,112,87,108,89,104,97,100,98,96,98,92,98,88,98,84,100,80,100,76,100,72,100,68,100,64,100,60,100,56,100,52,98,48,97,44,96,40,93,36,91,32,89,28,86,24,84,20,81,16,77,12,72,8,67,4,58,0,49]]},
    'food-bowl.rice': {w: 144.5, h: 115.0, ax: 72.2, ay: 81.3, body: [[0,32,4,26,8,22,12,18,16,16,20,13,24,12,28,10,32,8,36,7,40,6,44,6,48,4,52,4,56,3,60,3,64,3,68,2,72,2,76,2,80,3,84,4,88,4,92,4,96,5,100,6,104,7,108,8,112,10,116,11,120,13,124,16,128,18,132,22,136,26,140,32,144,32,144,50,140,50,136,60,132,68,128,74,124,78,120,82,116,84,112,87,108,90,104,97,100,98,96,99,92,98,88,98,84,100,80,100,76,100,72,100,68,100,64,100,60,100,56,100,52,98,48,98,44,96,40,94,36,91,32,90,28,87,24,84,20,81,16,77,12,73,8,67,4,59,0,49]]},
    'four-bar-linkage': {w: 163.5, h: 142.5, ax: 78.8, ay: 99.6, body: [[4,110,8,108,12,106,16,104,20,90,24,87,28,86,32,86,36,80,40,68,44,28,48,26,52,26,56,26,60,24,64,24,68,22,72,20,76,19,80,18,84,16,88,15,92,14,96,12,100,11,104,10,108,8,112,4,116,2,120,3,124,2,128,3,132,5,136,7,140,67,144,69,148,71,152,74,156,74,156,82,152,82,148,84,144,86,140,88,136,90,132,92,128,94,124,96,120,98,116,100,112,102,108,104,104,106,100,108,96,110,92,112,88,114,84,116,80,118,76,120,72,122,68,124,64,126,60,128,56,130,52,132,48,134,44,136,40,138,36,137,32,136,28,134,24,132,20,130,16,128,12,126,8,124,4,122]]},
    'fruit': {w: 139.5, h: 130.0, ax: 65.6, ay: 81.2, body: [[0,22,4,14,8,11,12,10,16,8,20,8,24,4,28,3,32,2,36,3,40,4,44,2,48,2,52,4,56,6,60,9,64,16,68,99,72,98,76,92,80,46,84,40,88,38,92,36,96,34,100,34,104,34,108,34,112,34,116,36,120,37,124,40,128,44,132,52,136,52,136,68,132,68,128,76,124,80,120,82,116,84,112,86,108,86,104,86,100,86,96,85,92,84,88,82,84,78,80,105,76,108,72,112,68,116,64,118,60,118,56,118,52,118,48,118,44,118,40,116,36,114,32,110,28,106,24,100,20,94,16,85,12,60,8,56,4,48,0,36]]},
    'fruit-basket': {w: 103.5, h: 109.0, ax: 51.9, ay: 84.2, body: [[0,52,4,46,8,30,12,30,16,24,20,16,24,12,28,8,32,6,36,4,40,3,44,2,48,2,52,3,56,4,60,6,64,8,68,12,72,16,76,21,80,28,84,37,88,40,92,42,96,46,100,53,104,53,104,64,100,64,96,75,92,82,88,86,84,90,80,95,76,96,72,98,68,99,64,100,60,101,56,101,52,102,48,102,44,102,40,101,36,100,32,99,28,98,24,97,20,96,16,92,12,86,8,83,4,76,0,64]]},
    'gauge': {w: 110.0, h: 150.0, ax: 53.1, ay: 141.2, body: [[0,38,4,26,8,20,12,16,16,14,20,12,24,11,28,10,32,8,36,6,40,4,44,4,48,3,52,3,56,3,60,4,64,5,68,6,72,8,76,11,80,14,84,18,88,22,92,28,96,34,100,41,104,51,108,51,108,90,104,90,100,98,96,102,92,105,88,107,84,109,80,112,76,115,72,117,68,130,64,140,60,146,56,146,52,147,48,147,44,146,40,143,36,131,32,112,28,108,24,105,20,100,16,96,12,90,8,82,4,73,0,58]]},
    'gear-reducer': {w: 152.0, h: 133.0, ax: 72.7, ay: 92.9, body: [[0,66,4,62,8,60,12,58,16,56,20,32,24,26,28,24,32,22,36,20,40,18,44,16,48,14,52,12,56,10,60,8,64,6,68,4,72,2,76,2,80,5,84,7,88,8,92,12,96,12,100,18,104,17,108,18,112,22,116,22,120,30,124,57,128,73,132,75,136,77,140,80,144,80,144,96,140,96,136,98,132,100,128,102,124,104,120,106,116,108,112,110,108,112,104,114,100,116,96,118,92,120,88,122,84,124,80,126,76,128,72,128,68,126,64,124,60,122,56,120,52,118,48,116,44,114,40,112,36,110,32,108,28,106,24,104,20,102,16,100,12,98,8,96,4,94,0,92]]},
    'glass-pane': {w: 126.5, h: 186.5, ax: 59.6, ay: 153.1, body: [[0,156,4,153,8,46,12,44,16,42,20,40,24,38,28,36,32,34,36,32,40,30,44,28,48,26,52,24,56,22,60,20,64,18,68,16,72,14,76,12,80,10,84,8,88,6,92,4,96,2,100,2,104,3,108,6,112,136,116,138,120,138,120,146,116,146,112,148,108,150,104,150,100,150,96,148,92,146,88,144,84,142,80,140,76,138,72,140,68,142,64,144,60,146,56,148,52,178,48,180,44,182,40,182,36,182,32,180,28,178,24,176,20,174,16,172,12,170,8,168,4,166,0,164]]},
    'gps': {w: 69.0, h: 191.0, ax: 31.7, ay: 141.9, body: [[0,4,4,2,8,2,12,2,16,3,20,4,24,6,28,10,32,14,36,20,40,60,44,62,48,64,52,66,56,70,60,144,64,144,64,162,60,162,56,166,52,176,48,180,44,180,40,180,36,171,32,165,28,160,24,148,20,146,16,144,12,142,8,140,4,138,0,133]]},
    'hard-disk': {w: 232.5, h: 130.5, ax: 112.8, ay: 70.2, body: [[4,62,8,60,12,58,16,56,20,54,24,52,28,50,32,48,36,46,40,44,44,42,48,40,52,38,56,36,60,34,64,32,68,30,72,28,76,26,80,24,84,22,88,20,92,18,96,16,100,14,104,12,108,10,112,8,116,6,120,4,124,2,128,2,132,2,136,3,140,5,144,7,148,9,152,11,156,13,160,15,164,17,168,19,172,21,176,23,180,24,184,26,188,29,192,31,196,33,200,35,204,37,208,39,212,41,216,43,220,43,220,62,216,62,212,66,208,68,204,70,200,72,196,74,192,76,188,78,184,80,180,82,176,84,172,86,168,88,164,90,160,92,156,94,152,96,148,98,144,100,140,102,136,104,132,106,128,108,124,110,120,112,116,114,112,116,108,118,104,120,100,122,96,123,92,123,88,123,84,122,80,120,76,118,72,116,68,114,64,112,60,110,56,108,52,106,48,104,44,102,40,100,36,98,32,96,28,94,24,92,20,90,16,88,12,86,8,84,4,78]]},
    'house': {w: 188.5, h: 183.0, ax: 94.1, ay: 132.3, body: [[0,72,4,70,8,68,12,66,16,64,20,62,24,60,28,58,32,56,36,54,40,51,44,49,48,47,52,45,56,43,60,41,64,39,68,37,72,35,76,33,80,31,84,29,88,27,92,25,96,23,100,21,104,19,108,17,112,15,116,13,120,11,124,9,128,7,132,5,136,3,140,2,144,3,148,11,152,17,156,23,160,29,164,35,168,41,172,47,176,53,180,59,184,65,188,65,188,74,184,74,180,76,176,128,172,131,168,133,164,135,160,162,156,165,152,167,148,169,144,171,140,173,136,175,132,177,128,178,124,178,120,176,116,177,112,176,108,174,104,172,100,170,96,169,92,171,88,173,84,174,80,173,76,171,72,169,68,167,64,165,60,163,56,161,52,159,48,157,44,155,40,153,36,151,32,149,28,147,24,145,20,143,16,141,12,139,8,136,4,82,0,80]]},
    'inertial-sensor': {w: 165.5, h: 136.0, ax: 77.9, ay: 93.0, body: [[0,83,4,80,8,78,12,76,16,74,20,72,24,70,28,68,32,66,36,64,40,62,44,60,48,58,52,56,56,54,60,52,64,18,68,12,72,4,76,2,80,4,84,12,88,19,92,2,96,2,100,2,104,2,108,52,112,50,116,42,120,40,124,41,128,41,132,42,136,42,140,30,144,31,148,31,152,30,156,30,156,117,152,117,148,116,144,116,140,117,136,108,132,108,128,110,124,112,120,114,116,116,112,118,108,120,104,122,100,124,96,126,92,128,88,130,84,130,80,130,76,129,72,127,68,125,64,123,60,121,56,119,52,117,48,115,44,113,40,111,36,109,32,107,28,105,24,103,20,101,16,99,12,97,8,95,4,93,0,90]]},
    'iot-device': {w: 100.0, h: 140.5, ax: 32.6, ay: 97.2, body: [[0,74,4,66,8,62,12,60,16,60,20,58,24,58,28,58,32,58,36,58,40,26,44,18,48,10,52,4,56,3,60,2,64,2,68,2,72,3,76,4,80,8,84,16,88,24,92,112,96,112,96,117,92,117,88,120,84,122,80,124,76,126,72,128,68,130,64,132,60,134,56,136,52,136,48,136,44,134,40,132,36,130,32,128,28,126,24,112,20,111,16,110,12,108,8,106,4,103,0,95]]},
    'jointed-arm': {w: 193.0, h: 139.0, ax: 105.8, ay: 123.8, body: [[4,91,8,79,12,71,16,69,20,69,24,70,28,71,32,72,36,73,40,74,44,76,48,76,52,78,56,78,60,80,64,85,68,86,72,88,76,89,80,90,84,92,88,94,92,95,96,94,100,88,104,82,108,78,112,73,116,68,120,64,124,59,128,22,132,21,136,22,140,23,144,16,148,10,152,4,156,4,160,4,164,4,168,2,172,2,176,4,180,8,184,10,188,16,192,16,192,25,188,25,184,28,180,32,176,35,172,40,168,45,164,50,160,54,156,57,152,61,148,68,144,76,140,86,136,96,132,104,128,110,124,115,120,119,116,122,112,124,108,126,104,126,100,127,96,128,92,128,88,128,84,128,80,128,76,126,72,126,68,125,64,124,60,124,56,122,52,122,48,122,44,123,40,122,36,121,32,120,28,119,24,118,20,116,16,116,12,114,8,113,4,112]]},
    'jointed-arm.straight': {w: 254.5, h: 113.0, ax: 102.5, ay: 103.7, body: [[0,27,4,14,8,5,12,2,16,2,20,2,24,4,28,5,32,6,36,7,40,8,44,10,48,10,52,12,56,13,60,18,64,19,68,20,72,22,76,23,80,24,84,26,88,28,92,30,96,31,100,32,104,34,108,34,112,36,116,36,120,38,124,38,128,40,132,41,136,42,140,44,144,46,148,48,152,49,156,51,160,52,164,54,168,56,172,58,176,59,180,60,184,61,188,61,192,61,196,62,200,62,204,62,208,60,212,60,216,60,220,60,224,62,228,70,232,72,236,74,240,75,244,77,248,77,248,95,244,95,240,95,236,101,232,101,228,104,224,106,220,106,216,104,212,100,208,98,204,96,200,94,196,92,192,90,188,89,184,88,180,85,176,83,172,80,168,79,164,78,160,78,156,77,152,76,148,76,144,76,140,75,136,74,132,74,128,74,124,72,120,72,116,71,112,70,108,68,104,67,100,66,96,64,92,64,88,62,84,62,80,60,76,60,72,59,68,58,64,58,60,57,56,56,52,55,48,54,44,56,40,56,36,55,32,54,28,52,24,52,20,50,16,50,12,48,8,47,4,46,0,44]]},
    'key': {w: 184.0, h: 99.0, ax: 94.9, ay: 56.9, body: [[0,18,4,14,8,10,12,8,16,6,20,5,24,4,28,3,32,2,36,2,40,2,44,2,48,2,52,2,56,3,60,4,64,5,68,7,72,8,76,11,80,14,84,20,88,31,92,32,96,34,100,36,104,38,108,40,112,42,116,44,120,47,124,50,128,52,132,54,136,56,140,58,144,61,148,63,152,66,156,68,160,70,164,72,168,72,168,92,164,92,160,91,156,91,152,90,148,90,144,90,140,90,136,91,132,92,128,92,124,92,120,91,116,88,112,80,108,80,104,79,100,71,96,72,92,74,88,75,84,74,80,72,76,60,72,61,68,61,64,60,60,58,56,50,52,52,48,52,44,52,40,52,36,52,32,52,28,51,24,50,20,49,16,48,12,46,8,43,4,40,0,36]]},
    'keyboard': {w: 227.0, h: 122.0, ax: 110.3, ay: 63.4, spots: {'key1': {face: 'top', x: -29.4, y: -52.0, w: 15.2, h: 15.2}, 'key2': {face: 'top', x: -12.6, y: -43.6, w: 15.2, h: 15.2}, 'key3': {face: 'top', x: 4.2, y: -35.2, w: 15.2, h: 15.2}, 'key4': {face: 'top', x: 21.0, y: -26.8, w: 15.2, h: 15.2}, 'key5': {face: 'top', x: 37.8, y: -18.4, w: 15.2, h: 15.2}, 'key6': {face: 'top', x: 54.7, y: -10.0, w: 15.2, h: 15.2}}, body: [[4,38,8,36,12,34,16,32,20,30,24,28,28,26,32,24,36,22,40,20,44,18,48,16,52,14,56,12,60,10,64,8,68,6,72,4,76,2,80,2,84,3,88,4,92,6,96,8,100,10,104,12,108,14,112,16,116,18,120,20,124,22,128,24,132,26,136,28,140,30,144,32,148,34,152,36,156,38,160,40,164,42,168,44,172,46,176,48,180,50,184,52,188,54,192,56,196,58,200,60,204,62,208,64,212,66,216,66,216,78,212,78,208,81,204,83,200,85,196,87,192,89,188,91,184,93,180,95,176,97,172,99,168,101,164,103,160,105,156,107,152,109,148,111,144,112,140,113,136,113,132,113,128,112,124,110,120,108,116,106,112,104,108,102,104,100,100,98,96,96,92,94,88,92,84,90,80,88,76,86,72,84,68,82,64,80,60,78,56,76,52,74,48,72,44,70,40,68,36,66,32,64,28,62,24,60,20,58,16,56,12,54,8,52,4,50]]},
    'knob': {w: 101.0, h: 160.0, ax: 53.6, ay: 137.0, body: [[0,66,4,63,8,62,12,10,16,6,20,4,24,2,28,2,32,3,36,5,40,7,44,9,48,11,52,13,56,15,60,17,64,19,68,21,72,23,76,25,80,27,84,29,88,31,92,60,96,60,96,98,92,98,88,152,84,154,80,156,76,156,72,156,68,154,64,152,60,150,56,148,52,146,48,144,44,142,40,140,36,138,32,136,28,134,24,132,20,130,16,128,12,124,8,80,4,78,0,74]]},
    'lamp.off': {w: 90.5, h: 132.0, ax: 45.2, ay: 115.2, body: [[0,52,4,42,8,31,12,20,16,12,20,8,24,6,28,4,32,4,36,3,40,3,44,2,48,3,52,3,56,4,60,5,64,6,68,9,72,14,76,24,80,35,84,46,88,58,90,58,90,60,88,60,84,68,80,72,76,74,72,76,68,112,64,121,60,124,56,126,52,126,48,127,44,127,40,127,36,126,32,126,28,124,24,122,20,118,16,105,12,75,8,73,4,70,0,65]]},
    'lamp.on': {w: 90.5, h: 132.0, ax: 45.2, ay: 115.2, body: [[0,52,4,42,8,31,12,20,16,12,20,8,24,6,28,4,32,4,36,3,40,3,44,2,48,3,52,3,56,4,60,5,64,6,68,9,72,14,76,24,80,35,84,46,88,58,90,58,90,60,88,60,84,68,80,72,76,74,72,76,68,112,64,121,60,124,56,126,52,126,48,127,44,127,40,127,36,126,32,126,28,124,24,122,20,118,16,105,12,75,8,73,4,70,0,65]]},
    'laptop': {w: 215.5, h: 199.5, ax: 112.6, ay: 148.0, body: [[0,58,4,54,8,52,12,50,16,48,20,46,24,44,28,42,32,40,36,38,40,36,44,34,48,32,52,30,56,28,60,26,64,24,68,22,72,20,76,18,80,16,84,14,88,12,92,10,96,8,100,6,104,4,108,2,112,2,116,3,120,8,124,28,128,47,132,66,136,85,140,97,144,99,148,101,152,103,156,105,160,107,164,109,168,111,172,113,176,115,180,117,184,119,188,121,192,123,196,125,200,127,204,127,204,139,200,139,196,141,192,143,188,145,184,147,180,149,176,151,172,153,168,155,164,157,160,159,156,161,152,163,148,165,144,167,140,169,136,171,132,173,128,175,124,177,120,179,116,181,112,183,108,185,104,187,100,189,96,190,92,190,88,190,84,189,80,187,76,185,72,183,68,181,64,179,60,177,56,175,52,173,48,171,44,169,40,167,36,165,32,163,28,161,24,159,20,157,16,142,12,123,8,104,4,84,0,66]]},
    'legged-robot': {w: 181.0, h: 173.0, ax: 91.9, ay: 133.3, body: [[0,74,4,70,8,66,12,43,16,40,20,22,24,19,28,17,32,15,36,13,40,11,44,9,48,7,52,5,56,3,60,2,64,2,68,4,72,6,76,8,80,8,84,8,88,8,92,10,96,14,100,19,104,22,108,24,112,26,116,28,120,30,124,32,128,34,132,36,136,38,140,40,144,42,148,42,152,42,156,42,160,44,164,48,168,54,172,64,176,64,176,144,172,144,168,147,164,148,160,149,156,148,152,146,148,144,144,128,140,122,136,115,132,108,128,102,124,102,120,98,116,100,112,165,108,168,104,169,100,169,96,168,92,166,88,164,84,143,80,134,76,127,72,125,68,120,64,102,60,100,56,81,52,72,48,66,44,132,40,134,36,135,32,135,28,134,24,132,20,129,16,108,12,99,8,93,4,90,0,86]]},
    'lens': {w: 159.5, h: 132.5, ax: 89.6, ay: 113.0, body: [[0,14,4,14,8,14,12,14,16,14,20,14,24,15,28,15,32,16,36,16,40,16,44,16,48,16,52,16,56,17,60,17,64,18,68,18,72,18,76,16,80,10,84,5,88,2,92,2,96,6,100,12,104,21,108,26,112,28,116,30,120,32,124,34,128,36,132,38,136,40,140,43,144,45,148,47,152,47,156,50,160,50,160,56,156,56,152,58,148,58,144,59,140,61,136,62,132,64,128,66,124,68,120,117,116,122,112,124,108,126,104,128,100,128,96,129,92,130,88,130,84,130,80,129,76,128,72,128,68,126,64,125,60,122,56,118,52,76,48,76,44,76,40,76,36,76,32,76,28,75,24,75,20,74,16,74,12,74,8,74,4,74,0,73]]},
    'lever': {w: 113.5, h: 146.5, ax: 51.9, ay: 122.5, body: [[0,125,4,34,8,30,12,28,16,26,20,24,24,22,28,20,32,18,36,16,40,14,44,12,48,10,52,8,56,6,60,4,64,2,68,2,72,2,76,4,80,6,84,8,88,8,92,8,96,8,100,9,104,11,108,15,112,15,112,34,108,34,104,38,100,40,96,40,92,45,88,110,84,112,80,114,76,116,72,118,68,120,64,122,60,124,56,126,52,128,48,130,44,132,40,134,36,136,32,138,28,140,24,142,20,142,16,141,12,139,8,137,4,135,0,132]]},
    'license-plate': {w: 168.0, h: 131.5, ax: 80.5, ay: 86.9, body: [[0,10,4,4,8,2,12,2,16,3,20,4,24,6,28,8,32,11,36,13,40,15,44,17,48,19,52,21,56,23,60,25,64,27,68,29,72,31,76,33,80,35,84,37,88,39,92,41,96,43,100,45,104,47,108,49,112,51,116,53,120,55,124,57,128,59,132,61,136,63,140,65,144,67,148,69,152,71,156,76,160,76,160,118,156,118,152,123,148,124,144,124,140,124,136,122,132,120,128,118,124,116,120,114,116,112,112,110,108,108,104,106,100,104,96,102,92,100,88,98,84,96,80,94,76,92,72,90,68,88,64,86,60,84,56,82,52,80,48,78,44,76,40,74,36,72,32,70,28,68,24,66,20,64,16,62,12,60,8,58,4,56,0,52]]},
    'lidar': {w: 181.5, h: 108.0, ax: 78.3, ay: 65.4, body: [[0,54,4,48,8,46,12,44,16,42,20,40,24,38,28,36,32,34,36,32,40,30,44,28,48,15,52,9,56,6,60,4,64,4,68,2,72,2,76,2,80,2,84,2,88,3,92,4,96,6,100,8,104,14,108,30,112,30,116,30,120,30,124,31,128,30,132,30,136,30,140,30,144,30,148,30,152,30,156,30,160,30,164,31,168,30,172,30,176,31,180,31,180,34,176,34,172,34,168,52,164,52,160,51,156,49,152,68,148,72,144,74,140,76,136,78,132,80,128,82,124,84,120,86,116,88,112,90,108,92,104,94,100,96,96,98,92,100,88,102,84,102,80,101,76,100,72,98,68,96,64,94,60,92,56,90,52,88,48,86,44,84,40,82,36,80,32,78,28,76,24,74,20,72,16,70,12,68,8,66,4,64,0,57]]},
    'light-source.off': {w: 69.0, h: 107.0, ax: 34.5, ay: 95.9, body: [[0,24,4,16,8,12,12,8,16,6,20,4,24,4,28,2,32,2,36,2,40,3,44,4,48,6,52,8,56,10,60,14,64,21,68,21,68,46,64,46,60,52,56,57,52,62,48,92,44,96,40,99,36,100,32,100,28,100,24,98,20,94,16,88,12,60,8,56,4,50,0,43]]},
    'light-source.on': {w: 117.5, h: 124.0, ax: 58.8, ay: 112.7, body: [[0,49,4,48,8,48,12,48,16,16,20,16,24,18,28,21,32,24,36,25,40,23,44,22,48,20,52,4,56,2,60,2,64,20,68,21,72,22,76,24,80,27,84,22,88,18,92,16,96,16,100,48,104,48,108,48,112,48,116,48,116,56,112,56,108,56,104,56,100,56,96,88,92,88,88,86,84,82,80,74,76,78,72,110,68,112,64,116,60,117,56,118,52,117,48,115,44,112,40,104,36,77,32,80,28,84,24,87,20,88,16,88,12,56,8,56,4,56,0,55]]},
    'light-switch.off': {w: 97.0, h: 111.0, ax: 27.4, ay: 95.6, body: [[0,42,4,39,8,37,12,35,16,33,20,31,24,29,28,27,32,25,36,10,40,8,44,8,48,8,52,7,56,6,60,6,64,6,68,4,72,2,76,2,80,2,84,4,88,27,92,32,96,32,96,42,92,42,88,45,84,50,80,53,76,54,72,53,68,51,64,45,60,42,56,14,52,86,48,90,44,92,40,94,36,96,32,98,28,100,24,102,20,104,16,106,12,108,8,109,4,108,0,107]]},
    'light-switch.on': {w: 97.0, h: 111.0, ax: 27.4, ay: 95.6, body: [[0,42,4,39,8,37,12,35,16,33,20,31,24,29,28,27,32,25,36,10,40,8,44,8,48,8,52,7,56,6,60,6,64,6,68,4,72,2,76,2,80,2,84,4,88,27,92,32,96,32,96,42,92,42,88,61,84,61,80,62,76,64,72,63,68,61,64,61,60,42,56,14,52,86,48,90,44,92,40,94,36,96,32,98,28,100,24,102,20,104,16,106,12,108,8,109,4,108,0,107]]},
    'locker': {w: 141.5, h: 191.0, ax: 67.5, ay: 153.9, body: [[0,48,4,45,8,43,12,41,16,39,20,37,24,35,28,33,32,31,36,29,40,27,44,25,48,23,52,21,56,19,60,17,64,15,68,13,72,11,76,9,80,7,84,5,88,3,92,2,96,2,100,4,104,6,108,8,112,10,116,12,120,14,124,16,128,18,132,20,136,20,136,28,132,28,128,136,124,143,120,144,116,144,112,144,108,146,104,148,100,150,96,152,92,154,88,156,84,158,80,160,76,162,72,164,68,166,64,168,60,170,56,172,52,174,48,176,44,183,40,184,36,184,32,182,28,176,24,174,20,172,16,170,12,171,8,170,4,166,0,56]]},
    'lottery-ticket': {w: 204.0, h: 106.0, ax: 97.6, ay: 53.1, spots: {'number': {face: 'top', x: 41.1, y: -23.9, w: 43.8, h: 16.4}}, body: [[4,57,8,56,12,53,16,52,20,49,24,47,28,45,32,43,36,42,40,39,44,37,48,36,52,33,56,32,60,29,64,27,68,26,72,23,76,22,80,19,84,17,88,16,92,13,96,12,100,9,104,7,108,6,112,3,116,3,120,4,124,6,128,8,132,10,136,12,140,14,144,16,148,18,152,20,156,22,160,24,164,26,168,28,172,30,176,32,180,34,184,36,188,38,192,38,192,46,188,46,184,48,180,50,176,52,172,54,168,56,164,57,160,60,156,62,152,64,148,66,144,67,140,70,136,72,132,74,128,76,124,77,120,80,116,82,112,84,108,86,104,87,100,90,96,92,92,94,88,96,84,97,80,100,76,101,72,100,68,98,64,96,60,94,56,92,52,90,48,88,44,86,40,84,36,82,32,80,28,78,24,76,20,74,16,72,12,70,8,68,4,66]]},
    'magnetic-tape': {w: 118.5, h: 131.0, ax: 56.8, ay: 99.6, body: [[0,10,4,6,8,4,12,2,16,2,20,3,24,5,28,7,32,9,36,11,40,13,44,15,48,17,52,19,56,21,60,23,64,25,68,27,72,29,76,31,80,33,84,35,88,37,92,39,96,41,100,43,104,45,108,48,112,48,112,120,108,120,104,123,100,125,96,126,92,126,88,124,84,122,80,120,76,120,72,120,68,118,64,116,60,114,56,112,52,110,48,108,44,106,40,104,36,102,32,100,28,98,24,96,20,94,16,92,12,89,8,84,4,82,0,79]]},
    'mechanical-calculator': {w: 148.0, h: 135.0, ax: 71.9, ay: 96.5, spots: {'digit0': {face: 'right', x: -28.3, y: -40.9, w: 11.8, h: 18.0}, 'digit1': {face: 'right', x: -14.7, y: -47.8, w: 11.8, h: 18.0}, 'digit2': {face: 'right', x: -1.1, y: -54.6, w: 11.8, h: 18.0}, 'digit3': {face: 'right', x: 12.6, y: -61.4, w: 11.8, h: 18.0}}, body: [[0,51,4,34,8,32,12,30,16,28,20,26,24,24,28,22,32,20,36,18,40,16,44,14,48,12,52,10,56,8,60,6,64,4,68,2,72,2,76,3,80,5,84,7,88,8,92,8,96,12,100,19,104,50,108,53,112,56,116,60,120,64,124,68,128,72,132,76,136,82,140,82,140,98,136,98,132,100,128,102,124,104,120,106,116,108,112,110,108,112,104,114,100,116,96,118,92,120,88,122,84,124,80,126,76,128,72,130,68,130,64,129,60,127,56,125,52,123,48,121,44,119,40,117,36,115,32,113,28,111,24,109,20,107,16,105,12,103,8,101,4,99,0,62]]},
    'microphone': {w: 57.5, h: 118.0, ax: 27.6, ay: 102.0, body: [[0,96,4,34,8,12,12,6,16,4,20,3,24,2,28,2,32,3,36,4,40,8,44,15,48,50,52,50,52,108,48,108,44,111,40,113,36,114,32,115,28,115,24,115,20,115,16,114,12,114,8,112,4,110,0,104]]},
    'mobile-manipulator': {w: 186.0, h: 209.5, ax: 88.5, ay: 161.4, body: [[0,138,4,108,8,106,12,104,16,102,20,100,24,98,28,96,32,18,36,11,40,8,44,6,48,4,52,3,56,2,60,2,64,4,68,8,72,14,76,15,80,17,84,18,88,20,92,22,96,24,100,26,104,27,108,28,112,30,116,30,120,29,124,30,128,32,132,36,136,46,140,59,144,61,148,63,152,112,156,114,160,116,164,118,168,120,172,138,176,138,176,154,172,154,168,160,164,162,160,164,156,165,152,165,148,164,144,165,140,167,136,169,132,171,128,173,124,175,120,177,116,179,112,181,108,183,104,186,100,194,96,196,92,198,88,199,84,199,80,199,76,198,72,195,68,191,64,184,60,165,56,163,52,161,48,159,44,157,40,160,36,164,32,166,28,168,24,168,20,168,16,167,12,166,8,162,4,157,0,147]]},
    'mobile-robot': {w: 184.5, h: 146.5, ax: 90.1, ay: 99.5, body: [[0,72,4,46,8,38,12,36,16,34,20,32,24,30,28,28,32,26,36,24,40,22,44,20,48,10,52,7,56,5,60,4,64,2,68,2,72,2,76,2,80,2,84,3,88,4,92,6,96,8,100,13,104,20,108,22,112,24,116,26,120,28,124,30,128,32,132,34,136,36,140,38,144,40,148,42,152,44,156,46,160,48,164,50,168,52,172,61,176,76,180,76,180,89,176,89,172,96,168,99,164,101,160,103,156,104,152,104,148,106,144,108,140,110,136,112,132,114,128,116,124,118,120,120,116,122,112,124,108,124,104,130,100,134,96,136,92,137,88,138,84,138,80,137,76,136,72,133,68,129,64,122,60,100,56,98,52,96,48,94,44,97,40,102,36,104,32,106,28,107,24,107,20,106,16,106,12,103,8,100,4,94,0,84]]},
    'motor': {w: 163.5, h: 159.0, ax: 79.8, ay: 122.3, body: [[0,104,4,100,8,98,12,68,16,58,20,52,24,50,28,47,32,44,36,42,40,40,44,38,48,36,52,34,56,32,60,30,64,28,68,13,72,11,76,9,80,7,84,5,88,3,92,2,96,3,100,5,104,7,108,9,112,8,116,8,120,8,124,10,128,12,132,14,136,17,140,22,144,28,148,32,152,36,156,40,160,44,164,44,164,48,160,48,156,50,152,81,148,122,144,126,140,128,136,130,132,132,128,134,124,136,120,138,116,140,112,142,108,144,104,146,100,148,96,150,92,152,88,154,84,154,80,153,76,151,72,149,68,147,64,145,60,143,56,141,52,139,48,137,44,135,40,133,36,131,32,129,28,127,24,125,20,123,16,121,12,118,8,118,4,116,0,111]]},
    'mountain-car': {w: 197.0, h: 148.5, ax: 95.4, ay: 97.3, body: [[4,24,8,22,12,20,16,18,20,16,24,14,28,12,32,10,36,8,40,6,44,4,48,2,52,2,56,3,60,6,64,10,68,14,72,18,76,24,80,28,84,32,88,38,92,43,96,49,100,54,104,59,108,68,112,71,116,74,120,76,124,78,128,78,132,78,136,76,140,74,144,72,148,38,152,37,156,38,160,42,164,46,168,49,172,52,176,64,180,66,184,67,188,67,188,120,184,120,180,122,176,124,172,126,168,128,164,130,160,132,156,134,152,136,148,138,144,140,140,142,136,144,132,143,128,141,124,139,120,137,116,135,112,133,108,131,104,129,100,127,96,125,92,123,88,121,84,119,80,117,76,115,72,113,68,111,64,109,60,107,56,105,52,103,48,101,44,99,40,97,36,95,32,93,28,91,24,89,20,87,16,85,12,83,8,81,4,79]]},
    'mouse': {w: 137.5, h: 119.0, ax: 52.5, ay: 58.9, body: [[0,27,4,18,8,14,12,11,16,8,20,6,24,4,28,4,32,3,36,2,40,2,44,3,48,4,52,5,56,7,60,10,64,12,68,15,72,15,76,16,80,18,84,21,88,24,92,28,96,32,100,34,104,38,108,76,112,79,116,82,120,85,124,88,128,93,132,93,132,104,128,104,124,110,120,114,116,114,112,114,108,111,104,90,100,86,96,82,92,80,88,78,84,76,80,78,76,79,72,80,68,80,64,80,60,80,56,80,52,80,48,78,44,77,40,75,36,73,32,71,28,69,24,67,20,65,16,63,12,61,8,58,4,55,0,46]]},
    'mug': {w: 110.0, h: 101.0, ax: 40.3, ay: 79.7, body: [[0,40,4,14,8,10,12,8,16,6,20,4,24,4,28,2,32,2,36,2,40,2,44,2,48,2,52,4,56,4,60,6,64,8,68,10,72,14,76,25,80,24,84,24,88,24,92,25,96,26,100,29,104,33,108,33,108,56,104,56,100,61,96,64,92,68,88,69,84,70,80,72,76,74,72,75,68,82,64,86,60,89,56,91,52,92,48,94,44,94,40,94,36,94,32,94,28,94,24,92,20,91,16,89,12,85,8,81,4,74,0,63]]},
    'network-cable': {w: 182.0, h: 101.5, ax: 85.5, ay: 55.7, body: [[4,68,8,66,12,64,16,62,20,60,24,54,28,52,32,50,36,46,40,44,44,44,48,46,52,48,56,48,60,44,64,40,68,39,72,38,76,36,80,36,84,34,88,34,92,33,96,32,100,32,104,30,108,23,112,21,116,18,120,13,124,8,128,8,132,5,136,5,140,5,144,3,148,2,152,2,156,4,160,6,164,8,168,10,172,10,172,30,168,30,164,32,160,34,156,36,152,38,148,40,144,42,140,44,136,44,132,44,128,46,124,47,120,46,116,46,112,46,108,46,104,47,100,48,96,48,92,50,88,50,84,51,80,52,76,54,72,57,68,62,64,73,60,75,56,78,52,83,48,84,44,86,40,88,36,90,32,92,28,94,24,96,20,96,16,94,12,92,8,90,4,88]]},
    'network-interface-card': {w: 217.5, h: 112.5, ax: 105.6, ay: 56.9, body: [[0,21,4,18,8,16,12,14,16,12,20,12,24,12,28,14,32,16,36,33,40,34,44,32,48,30,52,28,56,28,60,30,64,32,68,32,72,30,76,28,80,26,84,24,88,22,92,20,96,18,100,16,104,14,108,12,112,10,116,8,120,6,124,4,128,2,132,2,136,4,140,6,144,8,148,10,152,10,156,10,160,14,164,17,168,18,172,18,176,24,180,26,184,28,188,30,192,32,196,34,200,36,204,40,208,40,208,42,204,42,200,46,196,48,192,58,188,60,184,62,180,64,176,66,172,68,168,70,164,70,160,74,156,76,152,78,148,80,144,82,140,84,136,85,132,86,128,90,124,92,120,94,116,96,112,98,108,100,104,102,100,102,96,102,92,100,88,102,84,104,80,106,76,107,72,106,68,106,64,105,60,103,56,101,52,99,48,97,44,95,40,93,36,91,32,89,28,87,24,85,20,83,16,81,12,79,8,77,4,72,0,27]]},
    'omni-robot': {w: 177.5, h: 163.0, ax: 82.7, ay: 121.7, body: [[0,98,4,92,8,90,12,55,16,35,20,25,24,20,28,17,32,14,36,12,40,10,44,8,48,8,52,6,56,6,60,4,64,4,68,4,72,3,76,3,80,3,84,3,88,3,92,4,96,4,100,4,104,5,108,6,112,7,116,8,120,10,124,12,128,14,132,16,136,19,140,24,144,30,148,52,152,68,156,68,160,68,164,68,168,74,172,74,172,112,168,112,164,125,160,133,156,136,152,138,148,138,144,136,140,130,136,109,132,108,128,108,124,107,120,106,116,106,112,109,108,115,104,118,100,120,96,121,92,122,88,122,84,123,80,123,76,123,72,122,68,122,64,121,60,119,56,117,52,144,48,148,44,151,40,152,36,153,32,152,28,152,24,151,20,149,16,144,12,142,8,138,4,130,0,122]]},
    'open-chain': {w: 157.0, h: 136.0, ax: 75.7, ay: 94.7, body: [[0,108,4,104,8,102,12,100,16,98,20,92,24,86,28,82,32,66,36,36,40,34,44,32,48,30,52,26,56,24,60,20,64,17,68,14,72,11,76,6,80,2,84,2,88,2,92,4,96,6,100,9,104,14,108,17,112,17,116,15,120,16,124,17,128,20,132,24,136,66,140,68,144,70,148,70,148,80,144,80,140,82,136,84,132,86,128,88,124,90,120,92,116,94,112,96,108,98,104,100,100,102,96,104,92,106,88,108,84,110,80,112,76,114,72,116,68,118,64,120,60,122,56,124,52,126,48,128,44,130,40,132,36,132,32,130,28,128,24,126,20,124,16,122,12,120,8,118,4,116,0,112]]},
    'packing-table': {w: 183.5, h: 174.5, ax: 91.8, ay: 128.8, body: [[0,76,4,74,8,72,12,70,16,68,20,24,24,21,28,19,32,17,36,15,40,13,44,11,48,9,52,7,56,5,60,3,64,2,68,2,72,10,76,8,80,2,84,2,88,4,92,6,96,8,100,10,104,12,108,14,112,16,116,18,120,18,124,19,128,14,132,12,136,10,140,10,144,10,148,12,152,16,156,21,160,26,164,28,168,31,172,44,176,46,180,48,184,48,184,56,180,56,176,116,172,118,168,120,164,119,160,117,156,111,152,113,148,115,144,117,140,119,136,121,132,123,128,125,124,127,120,129,116,131,112,133,108,135,104,137,100,139,96,141,92,143,88,145,84,147,80,149,76,151,72,168,68,170,64,172,60,172,56,170,52,153,48,151,44,149,40,147,36,145,32,143,28,141,24,139,20,144,16,146,12,146,8,146,4,144,0,84]]},
    'padlock.closed': {w: 72.5, h: 102.0, ax: 33.9, ay: 82.7, body: [[0,36,4,34,8,32,12,14,16,6,20,4,24,2,28,2,32,2,36,4,40,6,44,10,48,16,52,26,56,42,60,44,64,47,68,47,68,88,64,88,60,90,56,92,52,94,48,96,44,98,40,98,36,96,32,94,28,92,24,90,20,88,16,86,12,84,8,82,4,80,0,78]]},
    'padlock.open': {w: 72.5, h: 125.0, ax: 33.9, ay: 105.7, body: [[0,60,4,57,8,55,12,16,16,9,20,6,24,4,28,2,32,2,36,2,40,2,44,4,48,6,52,8,56,12,60,18,64,70,68,70,68,110,64,110,60,114,56,116,52,118,48,120,44,120,40,120,36,119,32,117,28,115,24,113,20,111,16,109,12,107,8,105,4,103,0,100]]},
    'parallel-robot': {w: 171.5, h: 179.0, ax: 81.7, ay: 134.0, body: [[0,121,4,111,8,106,12,102,16,98,20,88,24,26,28,20,32,16,36,12,40,10,44,8,48,7,52,6,56,4,60,4,64,3,68,2,72,2,76,2,80,2,84,2,88,2,92,2,96,3,100,4,104,5,108,6,112,7,116,8,120,10,124,13,128,16,132,20,136,30,140,97,144,100,148,103,152,107,156,112,160,112,160,140,156,140,152,146,148,150,144,153,140,156,136,158,132,161,128,162,124,164,120,166,116,167,112,168,108,169,104,170,100,170,96,170,92,171,88,171,84,172,80,172,76,172,72,171,68,171,64,170,60,170,56,170,52,169,48,168,44,167,40,166,36,164,32,163,28,161,24,159,20,156,16,154,12,150,8,147,4,142,0,132]]},
    'part': {w: 202.0, h: 105.5, ax: 98.8, ay: 53.0, body: [[4,48,8,45,12,43,16,41,20,39,24,37,28,35,32,33,36,31,40,25,44,22,48,22,52,14,56,12,60,12,64,12,68,14,72,8,76,6,80,6,84,6,88,5,92,3,96,2,100,2,104,4,108,6,112,7,116,10,120,8,124,8,128,9,132,10,136,17,140,16,144,16,148,19,152,27,156,29,160,32,164,34,168,36,172,38,176,40,180,42,184,44,188,46,192,46,192,56,188,56,184,58,180,60,176,62,172,64,168,66,164,68,160,70,156,72,152,74,148,76,144,78,140,80,136,82,132,84,128,86,124,88,120,90,116,92,112,94,108,96,104,98,100,100,96,100,92,99,88,97,84,95,80,93,76,91,72,89,68,87,64,85,60,83,56,81,52,79,48,77,44,75,40,73,36,71,32,69,28,67,24,65,20,63,16,61,12,59,8,57,4,55]]},
    'penguin': {w: 94.0, h: 133.0, ax: 47.1, ay: 109.5, body: [[0,84,4,74,8,66,12,58,16,48,20,40,24,22,28,14,32,10,36,6,40,4,44,3,48,2,52,2,56,2,60,3,64,4,68,6,72,8,76,12,80,22,84,48,88,48,88,112,84,112,80,116,76,118,72,118,68,118,64,124,60,126,56,127,52,127,48,126,44,125,40,123,36,119,32,114,28,112,24,110,20,106,16,102,12,98,8,100,4,100,0,98]]},
    'photo': {w: 91.5, h: 115.5, ax: 47.1, ay: 89.3, spots: {'pic': {face: 'front', x: -1.0, y: -30.1, w: 45.3, h: 37.8}}, body: [[0,62,4,32,8,6,12,4,16,2,20,2,24,4,28,6,32,8,36,10,40,12,44,14,48,16,52,18,56,20,60,22,64,24,68,26,72,28,76,30,80,32,84,34,88,36,92,36,92,46,88,46,84,81,80,104,76,108,72,108,68,109,64,108,60,106,56,104,52,102,48,100,44,98,40,96,36,94,32,92,28,90,24,88,20,86,16,84,12,82,8,80,4,78,0,76]]},
    'pillar': {w: 164.0, h: 182.0, ax: 78.9, ay: 138.9, body: [[0,147,4,144,8,142,12,140,16,138,20,44,24,41,28,39,32,37,36,35,40,33,44,31,48,30,52,30,56,32,60,34,64,36,68,38,72,40,76,16,80,13,84,11,88,9,92,7,96,5,100,3,104,2,108,2,112,4,116,6,120,8,124,10,128,12,132,14,136,111,140,113,144,115,148,117,152,119,156,119,156,128,152,128,148,130,144,132,140,134,136,136,132,138,128,140,124,142,120,144,116,146,112,148,108,150,104,152,100,154,96,156,92,158,88,160,84,162,80,164,76,166,72,168,68,170,64,172,60,174,56,176,52,178,48,177,44,176,40,174,36,172,32,170,28,168,24,166,20,164,16,162,12,160,8,158,4,156,0,152]]},
    'pinhole-camera': {w: 136.0, h: 114.0, ax: 51.7, ay: 75.5, body: [[0,21,4,19,8,17,12,15,16,13,20,11,24,9,28,7,32,5,36,3,40,2,44,3,48,5,52,7,56,9,60,11,64,13,68,15,72,17,76,19,80,21,84,23,88,57,92,58,96,58,100,58,104,58,108,58,112,58,116,58,120,62,124,70,128,76,132,88,136,88,136,97,132,97,128,100,124,102,120,111,116,112,112,112,108,106,104,102,100,99,96,95,92,91,88,88,84,84,80,80,76,80,72,82,68,84,64,85,60,86,56,88,52,90,48,92,44,93,40,93,36,91,32,89,28,87,24,85,20,83,16,81,12,79,8,77,4,75,0,73]]},
    'plant-watering-machine': {w: 153.0, h: 155.0, ax: 76.9, ay: 119.0, body: [[0,80,4,78,8,78,12,66,16,64,20,65,24,67,28,70,32,77,36,44,40,36,44,28,48,24,52,20,56,16,60,13,64,10,68,8,72,6,76,5,80,4,84,3,88,2,92,2,96,2,100,3,104,4,108,4,112,4,116,4,120,6,124,8,128,10,132,12,136,14,140,23,144,28,148,28,148,104,144,104,140,109,136,112,132,114,128,115,124,116,120,116,116,116,112,116,108,116,104,116,100,116,96,114,92,114,88,112,84,109,80,104,76,95,72,94,68,94,64,144,60,147,56,149,52,150,48,152,44,152,40,152,36,152,32,152,28,152,24,150,20,150,16,148,12,144,8,98,4,94,0,88]]},
    'power-cable': {w: 269.0, h: 98.5, ax: 115.0, ay: 49.5, body: [[0,58,4,56,8,54,12,52,16,50,20,29,24,24,28,21,32,19,36,17,40,16,44,16,48,17,52,15,56,12,60,12,64,12,68,12,72,12,76,12,80,14,84,17,88,16,92,15,96,15,100,16,104,18,108,20,112,21,116,19,120,14,124,10,128,8,132,6,136,5,140,4,144,4,148,3,152,2,156,2,160,2,164,2,168,2,172,3,176,3,180,4,184,4,188,4,192,5,196,6,200,6,204,6,208,8,212,8,216,9,220,10,224,11,228,12,232,14,236,14,240,16,244,16,248,18,252,18,256,18,256,34,252,34,248,36,244,36,240,36,236,34,232,33,228,32,224,31,220,30,216,29,212,28,208,27,204,26,200,26,196,24,192,24,188,24,184,23,180,22,176,22,172,22,168,22,164,21,160,21,156,21,152,22,148,22,144,23,140,24,136,28,132,32,128,36,124,38,120,40,116,40,112,40,108,40,104,40,100,42,96,56,92,63,88,67,84,70,80,71,76,75,72,80,68,83,64,85,60,87,56,88,52,88,48,87,44,86,40,83,36,80,32,78,28,80,24,80,20,78,16,66,12,68,8,70,4,70,0,68]]},
    'power-cable.plugged': {w: 162.0, h: 192.0, ax: 27.9, ay: 133.9, body: [[0,126,4,116,8,110,12,106,16,94,20,90,24,88,28,73,32,67,36,64,40,62,44,60,48,14,52,12,56,12,60,12,64,10,68,8,72,6,76,4,80,2,84,2,88,2,92,4,96,6,100,8,104,10,108,12,112,14,116,16,120,18,124,20,128,22,132,24,136,26,140,28,144,30,148,33,152,33,152,105,148,105,144,108,140,110,136,112,132,114,128,116,124,120,120,122,116,123,112,122,108,120,104,118,100,116,96,114,92,112,88,114,84,114,80,114,76,114,72,116,68,118,64,120,60,120,56,120,52,120,48,119,44,118,40,180,36,185,32,186,28,186,24,185,20,182,16,180,12,176,8,170,4,163,0,148]]},
    'power-cable.unplugged': {w: 239.5, h: 230.5, ax: 105.5, ay: 133.8, body: [[0,165,4,156,8,150,12,144,16,133,20,130,24,126,28,112,32,106,36,102,40,100,44,98,48,94,52,89,56,86,60,84,64,83,68,82,72,82,76,84,80,85,84,87,88,90,92,92,96,90,100,90,104,93,108,104,112,102,116,100,120,100,124,15,128,12,132,12,136,12,140,11,144,9,148,7,152,5,156,3,160,2,164,2,168,4,172,6,176,8,180,10,184,12,188,14,192,16,196,18,200,20,204,22,208,24,212,26,216,28,220,30,224,32,228,37,232,37,232,102,228,102,224,106,220,108,216,110,212,112,208,114,204,116,200,122,196,122,192,122,188,122,184,120,180,118,176,116,172,114,168,112,164,110,160,110,156,108,152,106,148,102,144,100,140,98,136,96,132,93,128,91,124,111,120,114,116,116,112,118,108,120,104,140,100,146,96,149,92,151,88,152,84,154,80,154,76,153,72,155,68,157,64,158,60,158,56,158,52,158,48,158,44,156,40,220,36,224,32,225,28,225,24,224,20,221,16,218,12,214,8,209,4,200,0,185]]},
    'power-plug': {w: 183.5, h: 95.0, ax: 67.4, ay: 71.0, body: [[0,53,4,50,8,48,12,46,16,44,20,28,24,18,28,14,32,12,36,10,40,8,44,8,48,8,52,8,56,6,60,4,64,2,68,2,72,2,76,3,80,4,84,4,88,7,92,8,96,6,100,6,104,6,108,8,112,10,116,10,120,10,124,11,128,12,132,13,136,14,140,16,144,18,148,19,152,20,156,20,160,20,164,20,168,20,172,21,176,21,176,38,172,38,168,39,164,39,160,39,156,39,152,39,148,38,144,38,140,37,136,36,132,35,128,34,124,32,120,30,116,29,112,32,108,35,104,48,100,55,96,60,92,63,88,64,84,66,80,72,76,77,72,79,68,81,64,82,60,83,56,83,52,82,48,81,44,79,40,76,36,73,32,74,28,74,24,74,20,70,16,61,12,63,8,64,4,64,0,61]]},
    'printer': {w: 138.0, h: 131.5, ax: 66.3, ay: 95.0, spots: {'tray': {face: 'top', x: 31.5, y: 3.2, w: 19.9, h: 49.8}}, body: [[0,72,4,28,8,26,12,24,16,22,20,20,24,18,28,16,32,14,36,12,40,10,44,8,48,6,52,4,56,2,60,2,64,12,68,26,72,28,76,32,80,30,84,30,88,32,92,34,96,36,100,38,104,40,108,42,112,44,116,46,120,48,124,50,128,56,132,86,136,86,136,104,132,104,128,106,124,108,120,110,116,112,112,114,108,116,104,118,100,120,96,120,92,118,88,120,84,122,80,122,76,121,72,120,68,121,64,123,60,125,56,127,52,128,48,126,44,124,40,122,36,120,32,118,28,116,24,114,20,112,16,110,12,108,8,106,4,104,0,102]]},
    'proprioceptive-sensor': {w: 86.5, h: 145.5, ax: 35.2, ay: 125.0, body: [[0,114,4,29,8,23,12,20,16,18,20,16,24,14,28,12,32,12,36,11,40,12,44,13,48,15,52,10,56,8,60,6,64,4,68,2,72,2,76,3,80,6,84,15,86,15,86,18,84,18,80,24,76,26,72,28,68,126,64,132,60,136,56,138,52,140,48,140,44,141,40,142,36,142,32,142,28,142,24,142,20,141,16,140,12,138,8,136,4,134,0,130]]},
    'puzzle': {w: 223.5, h: 98.0, ax: 83.1, ay: 52.0, body: [[0,42,4,40,8,38,12,36,16,34,20,32,24,30,28,28,32,26,36,24,40,22,44,20,48,18,52,16,56,14,60,12,64,10,68,8,72,6,76,4,80,2,84,2,88,4,92,6,96,8,100,10,104,12,108,14,112,16,116,18,120,20,124,20,124,75,120,75,116,77,112,79,108,81,104,83,100,85,96,87,92,89,88,91,84,93,80,93,76,92,72,90,68,88,64,86,60,84,56,82,52,80,48,78,44,76,40,74,36,72,32,70,28,68,24,66,20,64,16,62,12,60,8,58,4,56,0,54],[136,22,140,18,144,18,148,18,152,18,156,18,160,13,164,10,168,10,172,11,176,12,180,12,184,13,188,14,192,14,196,15,200,16,204,16,208,16,212,18,216,18,220,19,224,19,224,30,220,30,216,37,212,44,208,50,204,56,200,56,196,56,192,56,188,55,184,54,180,53,176,44,172,50,168,51,164,51,160,50,156,50,152,50,148,49,144,38,140,38,136,35]]},
    'queen-piece': {w: 62.0, h: 102.5, ax: 28.8, ay: 85.8, body: [[0,78,4,72,8,11,12,5,16,5,20,6,24,2,28,2,32,4,36,5,40,5,44,8,48,12,52,76,56,76,56,92,52,92,48,96,44,98,40,98,36,100,32,100,28,100,24,100,20,100,16,99,12,98,8,96,4,94,0,90]]},
    'rack-server': {w: 238.0, h: 148.5, ax: 118.7, ay: 85.4, body: [[4,58,8,56,12,54,16,52,20,50,24,48,28,46,32,44,36,42,40,40,44,38,48,36,52,34,56,32,60,30,64,28,68,26,72,24,76,22,80,20,84,18,88,16,92,14,96,12,100,10,104,8,108,6,112,4,116,2,120,2,124,3,128,5,132,7,136,9,140,11,144,13,148,15,152,17,156,19,160,21,164,23,168,25,172,27,176,29,180,31,184,33,188,35,192,37,196,39,200,41,204,43,208,45,212,47,216,49,220,51,224,54,228,54,228,86,224,86,220,88,216,90,212,92,208,94,204,96,200,98,196,100,192,102,188,104,184,106,180,108,176,110,172,112,168,114,164,116,160,118,156,120,152,122,148,124,144,126,140,128,136,130,132,132,128,134,124,136,120,139,116,141,112,141,108,140,104,138,100,134,96,132,92,130,88,128,84,126,80,124,76,122,72,120,68,118,64,116,60,114,56,112,52,110,48,108,44,106,40,104,36,102,32,100,28,98,24,96,20,94,16,92,12,92,8,90,4,88]]},
    'rack-server.open': {w: 238.0, h: 145.5, ax: 118.7, ay: 82.6, body: [[4,55,8,53,12,52,16,52,20,50,24,48,28,46,32,44,36,42,40,40,44,38,48,36,52,34,56,32,60,30,64,28,68,26,72,24,76,22,80,20,84,18,88,16,92,14,96,12,100,10,104,8,108,6,112,4,116,2,120,2,124,4,128,6,132,8,136,10,140,12,144,14,148,16,152,18,156,20,160,22,164,24,168,26,172,28,176,30,180,32,184,34,188,36,192,38,196,40,200,42,204,44,208,46,212,48,216,50,220,52,224,54,228,54,228,82,224,82,220,85,216,87,212,89,208,91,204,93,200,95,196,97,192,99,188,101,184,103,180,105,176,107,172,109,168,111,164,113,160,115,156,117,152,119,148,121,144,123,140,125,136,127,132,129,128,131,124,133,120,136,116,138,112,138,108,137,104,135,100,130,96,128,92,126,88,124,84,122,80,120,76,118,72,116,68,114,64,112,60,110,56,108,52,106,48,104,44,102,40,100,36,98,32,96,28,94,24,92,20,90,16,89,12,89,8,87,4,85]]},
    'rack-server.out': {w: 238.0, h: 149.0, ax: 118.7, ay: 86.0, body: [[4,58,8,56,12,54,16,52,20,50,24,48,28,46,32,44,36,42,40,40,44,38,48,36,52,34,56,32,60,30,64,28,68,26,72,24,76,22,80,20,84,18,88,16,92,14,96,12,100,10,104,8,108,6,112,4,116,2,120,2,124,4,128,6,132,8,136,10,140,12,144,14,148,16,152,18,156,20,160,22,164,24,168,26,172,28,176,30,180,32,184,34,188,36,192,38,196,40,200,42,204,44,208,46,212,48,216,50,220,52,224,54,228,54,228,86,224,86,220,88,216,90,212,92,208,94,204,96,200,98,196,100,192,102,188,104,184,106,180,108,176,110,172,112,168,114,164,116,160,118,156,120,152,122,148,124,144,126,140,128,136,130,132,132,128,134,124,136,120,140,116,142,112,142,108,140,104,138,100,134,96,132,92,130,88,128,84,126,80,124,76,123,72,125,68,127,64,129,60,132,56,135,52,135,48,134,44,132,40,130,36,128,32,126,28,98,24,96,20,94,16,92,12,92,8,90,4,88]]},
    'railway': {w: 272.0, h: 149.5, ax: 132.7, ay: 79.7, body: [[4,103,8,100,12,98,16,96,20,92,24,88,28,85,32,83,36,81,40,79,44,77,48,75,52,73,56,71,60,69,64,67,68,65,72,63,76,61,80,59,84,57,88,55,92,53,96,51,100,49,104,47,108,45,112,43,116,41,120,39,124,37,128,35,132,33,136,31,140,29,144,27,148,25,152,23,156,21,160,19,164,17,168,15,172,13,176,11,180,9,184,7,188,5,192,3,196,2,200,2,204,5,208,19,212,21,216,23,220,22,224,20,228,19,232,19,236,20,240,35,244,37,248,39,252,43,256,48,260,48,260,56,256,56,252,58,248,60,244,62,240,64,236,66,232,68,228,70,224,72,220,74,216,76,212,78,208,80,204,82,200,84,196,86,192,88,188,90,184,92,180,94,176,96,172,98,168,100,164,102,160,104,156,106,152,108,148,110,144,112,140,114,136,116,132,118,128,120,124,122,120,124,116,126,112,128,108,130,104,132,100,134,96,136,92,138,88,140,84,142,80,143,76,143,72,142,68,140,64,138,60,136,56,134,52,132,48,130,44,128,40,126,36,124,32,122,28,120,24,118,20,116,16,114,12,112,8,110,4,106]]},
    'ramp': {w: 220.0, h: 175.0, ax: 107.0, ay: 118.2, body: [[4,52,8,26,12,26,16,26,20,28,24,30,28,32,32,34,36,36,40,38,44,36,48,34,52,28,56,2,60,2,64,4,68,6,72,8,76,10,80,12,84,14,88,16,92,18,96,20,100,22,104,24,108,27,112,30,116,34,120,36,124,40,128,43,132,46,136,50,140,53,144,56,148,59,152,62,156,66,160,69,164,72,168,75,172,78,176,82,180,85,184,88,188,92,192,94,196,98,200,101,204,130,208,136,212,136,212,138,208,138,204,146,200,148,196,150,192,152,188,154,184,156,180,158,176,160,172,162,168,164,164,166,160,168,156,170,152,169,148,167,144,165,140,163,136,161,132,159,128,157,124,155,120,153,116,151,112,149,108,147,104,145,100,143,96,141,92,139,88,137,84,135,80,133,76,131,72,129,68,127,64,125,60,123,56,121,52,119,48,117,44,115,40,113,36,111,32,109,28,107,24,105,20,103,16,101,12,99,8,97,4,94]]},
    'range-sensor.force': {w: 94.0, h: 97.5, ax: 44.4, ay: 72.2, body: [[0,59,4,57,8,55,12,29,16,16,20,12,24,10,28,8,32,6,36,4,40,3,44,2,48,2,52,3,56,4,60,7,64,10,68,15,72,22,76,36,80,54,84,67,88,67,88,78,84,78,80,80,76,82,72,84,68,86,64,88,60,90,56,92,52,94,48,94,44,92,40,90,36,88,32,86,28,84,24,82,20,80,16,78,12,76,8,74,4,72,0,70]]},
    'range-sensor.laser': {w: 188.5, h: 119.0, ax: 37.9, ay: 96.5, body: [[0,64,4,60,8,58,12,58,16,45,20,44,24,44,28,44,32,44,36,44,40,44,44,44,48,44,52,44,56,45,60,46,64,54,68,66,72,66,76,66,80,66,84,66,88,66,92,66,96,66,100,66,104,5,108,3,112,2,116,2,120,4,124,6,128,8,132,10,136,12,140,14,144,16,148,18,152,20,156,22,160,24,164,26,168,28,172,30,176,32,180,35,184,35,184,112,180,112,176,115,172,116,168,115,164,113,160,111,156,109,152,107,148,105,144,103,140,101,136,99,132,97,128,95,124,93,120,91,116,89,112,87,108,85,104,83,100,70,96,70,92,70,88,70,84,70,80,70,76,69,72,69,68,69,64,76,60,98,56,100,52,102,48,104,44,106,40,108,36,109,32,108,28,106,24,104,20,102,16,100,12,98,8,91,4,86,0,79]]},
    'receipt-photo': {w: 206.5, h: 107.5, ax: 99.2, ay: 53.9, body: [[4,55,8,53,12,51,16,49,20,47,24,45,28,43,32,41,36,39,40,37,44,35,48,33,52,31,56,29,60,27,64,25,68,23,72,21,76,19,80,17,84,15,88,13,92,11,96,9,100,7,104,5,108,3,112,2,116,4,120,6,124,8,128,10,132,12,136,14,140,16,144,18,148,20,152,22,156,24,160,26,164,28,168,30,172,32,176,34,180,36,184,38,188,40,192,42,196,42,196,49,192,49,188,51,184,53,180,55,176,57,172,59,168,61,164,63,160,65,156,67,152,69,148,71,144,73,140,75,136,77,132,79,128,81,124,83,120,85,116,87,112,89,108,91,104,93,100,95,96,97,92,99,88,101,84,102,80,102,76,100,72,98,68,96,64,94,60,92,56,90,52,88,48,86,44,84,40,82,36,80,32,78,28,76,24,74,20,72,16,70,12,68,8,66,4,64]]},
    'refrigerator': {w: 144.5, h: 257.5, ax: 65.7, ay: 218.5, body: [[0,36,4,32,8,30,12,28,16,26,20,24,24,22,28,20,32,18,36,16,40,14,44,12,48,10,52,8,56,6,60,4,64,2,68,2,72,3,76,4,80,6,84,8,88,10,92,12,96,14,100,16,104,18,108,20,112,22,116,24,120,28,124,30,128,31,132,35,136,35,136,208,132,208,128,212,124,216,120,219,116,221,112,223,108,225,104,227,100,229,96,231,92,233,88,235,84,237,80,239,76,241,72,243,68,245,64,247,60,248,56,248,52,246,48,244,44,242,40,240,36,238,32,236,28,234,24,232,20,230,16,228,12,226,8,224,4,222,0,213]]},
    'restaurant': {w: 222.5, h: 203.5, ax: 105.4, ay: 144.8, body: [[4,60,8,58,12,56,16,54,20,52,24,50,28,48,32,46,36,44,40,42,44,40,48,38,52,36,56,34,60,32,64,30,68,28,72,26,76,24,80,22,84,20,88,18,92,16,96,14,100,12,104,10,108,8,112,6,116,4,120,2,124,2,128,3,132,5,136,7,140,9,144,11,148,13,152,15,156,17,160,19,164,21,168,23,172,25,176,27,180,29,184,31,188,33,192,35,196,37,200,39,204,42,208,130,212,130,212,141,208,141,204,144,200,146,196,148,192,150,188,152,184,154,180,156,176,158,172,160,168,160,164,161,160,163,156,165,152,167,148,169,144,171,140,173,136,175,132,177,128,179,124,181,120,183,116,185,112,187,108,189,104,191,100,193,96,195,92,197,88,197,84,196,80,194,76,192,72,190,68,188,64,186,60,184,56,182,52,180,48,178,44,176,40,174,36,172,32,170,28,168,24,166,20,164,16,162,12,160,8,158,4,156]]},
    'rigid-body': {w: 131.0, h: 126.0, ax: 63.1, ay: 91.3, body: [[0,99,4,96,8,93,12,80,16,78,20,76,24,70,28,61,32,52,36,44,40,36,44,27,48,14,52,6,56,4,60,2,64,2,68,4,72,6,76,8,80,12,84,21,88,27,92,33,96,39,100,45,104,48,108,66,112,68,116,70,120,72,124,72,124,80,120,80,116,82,112,84,108,86,104,88,100,90,96,92,92,94,88,96,84,98,80,100,76,102,72,104,68,106,64,108,60,110,56,112,52,114,48,116,44,118,40,120,36,122,32,122,28,120,24,118,20,116,16,114,12,112,8,110,4,108,0,104]]},
    'robot': {w: 121.0, h: 157.0, ax: 57.3, ay: 124.9, body: [[0,106,4,102,8,98,12,94,16,64,20,36,24,26,28,24,32,22,36,20,40,4,44,2,48,2,52,4,56,10,60,8,64,8,68,10,72,10,76,12,80,14,84,16,88,19,92,23,96,31,100,92,104,95,108,100,112,100,112,122,108,122,104,124,100,126,96,126,92,126,88,124,84,124,80,126,76,128,72,130,68,132,64,141,60,146,56,148,52,149,48,150,44,148,40,147,36,143,32,136,28,130,24,132,20,133,16,133,12,132,8,130,4,127,0,120]]},
    'robot-arm.rest': {w: 131.0, h: 176.5, ax: 48.1, ay: 149.1, body: [[0,137,4,16,8,14,12,10,16,6,20,4,24,3,28,3,32,3,36,4,40,5,44,8,48,12,52,22,56,26,60,29,64,32,68,34,72,37,76,40,80,42,84,44,88,47,92,50,96,52,100,52,104,52,108,52,112,54,116,59,120,80,124,82,128,86,131,86,131,94,128,94,124,118,120,120,116,122,112,122,108,120,104,118,100,130,96,132,92,154,88,160,84,163,80,165,76,167,72,168,68,170,64,171,60,172,56,172,52,172,48,172,44,172,40,172,36,172,32,172,28,170,24,170,20,168,16,167,12,165,8,162,4,159,0,154]]},
    'robot-vacuum': {w: 169.0, h: 106.0, ax: 80.5, ay: 63.0, body: [[4,79,8,30,12,24,16,20,20,17,24,14,28,12,32,11,36,10,40,8,44,7,48,6,52,5,56,4,60,4,64,4,68,3,72,3,76,2,80,2,84,3,88,3,92,3,96,4,100,4,104,5,108,6,112,6,116,8,120,9,124,10,128,12,132,14,136,16,140,20,144,23,148,28,152,37,156,37,156,88,152,88,148,95,144,97,140,98,136,97,132,94,128,101,124,102,120,102,116,101,112,89,108,90,104,91,100,92,96,92,92,92,88,93,84,93,80,93,76,93,72,93,68,93,64,92,60,92,56,92,52,90,48,90,44,89,40,101,36,102,32,101,28,101,24,95,20,98,16,98,12,96,8,94,4,88]]},
    'router': {w: 102.0, h: 106.0, ax: 49.1, ay: 78.9, body: [[0,72,4,28,8,28,12,28,16,42,20,54,24,58,28,16,32,15,36,15,40,34,44,48,48,41,52,8,56,2,60,2,64,4,68,44,72,46,76,48,80,50,84,52,88,54,92,58,96,58,96,74,92,74,88,76,84,78,80,80,76,82,72,84,68,86,64,88,60,90,56,92,52,94,48,96,44,98,40,100,36,100,32,100,28,99,24,97,20,95,16,93,12,91,8,89,4,87,0,84]]},
    'rtc-clock': {w: 142.5, h: 196.0, ax: 70.7, ay: 164.5, body: [[0,60,4,44,8,36,12,30,16,27,20,24,24,22,28,20,32,18,36,16,40,14,44,12,48,10,52,7,56,4,60,3,64,2,68,2,72,2,76,2,80,4,84,6,88,12,92,16,96,20,100,22,104,26,108,30,112,34,116,40,120,45,124,52,128,59,132,68,136,80,140,80,140,125,136,125,132,134,128,140,124,144,120,148,116,150,112,182,108,185,104,186,100,186,96,186,92,184,88,169,84,164,80,164,76,164,72,164,68,163,64,162,60,161,56,160,52,158,48,156,44,154,40,154,36,154,32,154,28,152,24,136,20,130,16,124,12,118,8,110,4,99,0,82]]},
    'safety-critical-system': {w: 152.0, h: 121.5, ax: 73.6, ay: 81.3, body: [[4,86,8,84,12,82,16,80,20,78,24,55,28,48,32,46,36,33,40,27,44,22,48,19,52,16,56,14,60,12,64,11,68,10,72,10,76,9,80,8,84,8,88,8,92,10,96,6,100,4,104,2,108,2,112,2,116,4,120,7,124,54,128,56,132,58,136,60,140,62,144,62,144,72,140,72,136,74,132,76,128,78,124,80,120,82,116,84,112,86,108,88,104,90,100,92,96,94,92,96,88,98,84,100,80,102,76,104,72,106,68,108,64,110,60,112,56,114,52,116,48,116,44,116,40,114,36,112,32,110,28,108,24,106,20,104,16,102,12,100,8,98,4,96]]},
    'screen.side': {w: 75.5, h: 111.0, ax: 37.3, ay: 91.8, spots: {'glass': {face: 'front', x: -2.3, y: -45.6, w: 59.2, h: 43.2}}, body: [[0,4,4,2,8,2,12,4,16,6,20,8,24,10,28,12,32,14,36,16,40,18,44,20,48,22,52,24,56,26,60,28,64,30,68,32,72,36,76,36,76,84,72,84,68,88,64,88,60,87,56,92,52,108,48,108,44,108,40,106,36,94,32,92,28,92,24,92,20,91,16,90,12,90,8,90,4,88,0,57]]},
    'sensor': {w: 203.0, h: 121.5, ax: 96.4, ay: 71.9, body: [[0,61,4,57,8,55,12,53,16,51,20,49,24,47,28,45,32,43,36,40,40,36,44,28,48,22,52,17,56,14,60,10,64,8,68,6,72,5,76,4,80,3,84,2,88,2,92,2,96,3,100,4,104,5,108,6,112,8,116,10,120,14,124,17,128,22,132,28,136,36,140,40,144,36,148,34,152,34,156,48,160,50,164,52,168,54,172,56,176,58,180,60,184,62,188,65,192,65,192,72,188,72,184,75,180,77,176,79,172,81,168,83,164,85,160,87,156,89,152,91,148,93,144,95,140,97,136,99,132,101,128,103,124,105,120,107,116,109,112,111,108,113,104,115,100,116,96,114,92,112,88,110,84,108,80,106,76,104,72,102,68,100,64,98,60,96,56,94,52,92,48,90,44,88,40,86,36,84,32,82,28,80,24,78,20,76,16,74,12,72,8,70,4,68,0,64]]},
    'server-rack': {w: 163.5, h: 257.5, ax: 76.7, ay: 216.6, body: [[0,54,4,37,8,34,12,32,16,30,20,28,24,26,28,24,32,22,36,20,40,18,44,16,48,14,52,12,56,10,60,8,64,6,68,4,72,2,76,2,80,3,84,5,88,7,92,9,96,11,100,13,104,15,108,17,112,19,116,21,120,23,124,25,128,27,132,29,136,31,140,33,144,35,148,37,152,42,156,42,156,209,152,209,148,216,144,219,140,221,136,223,132,225,128,227,124,229,120,231,116,233,112,235,108,237,104,239,100,241,96,243,92,245,88,247,84,249,80,251,76,252,72,253,68,252,64,250,60,248,56,246,52,244,48,242,44,240,40,238,36,236,32,234,28,232,24,230,20,228,16,226,12,224,8,222,4,219,0,74]]},
    'server-rack.rear': {w: 162.0, h: 258.0, ax: 80.6, ay: 214.2, body: [[4,36,8,34,12,32,16,30,20,28,24,26,28,24,32,22,36,20,40,18,44,16,48,14,52,12,56,10,60,8,64,6,68,4,72,2,76,2,80,4,84,6,88,8,92,10,96,12,100,14,104,16,108,18,112,20,116,22,120,24,124,26,128,28,132,30,136,32,140,34,144,36,148,38,152,40,156,40,156,212,152,212,148,217,144,219,140,221,136,223,132,225,128,227,124,229,120,231,116,233,112,235,108,237,104,239,100,241,96,243,92,245,88,247,84,249,80,250,76,250,72,250,68,248,64,246,60,244,56,242,52,240,48,237,44,235,40,233,36,231,32,229,28,227,24,225,20,223,16,221,12,219,8,217,4,211]]},
    'service-robot': {w: 134.0, h: 226.0, ax: 62.0, ay: 192.1, body: [[0,96,4,25,8,20,12,18,16,16,20,16,24,14,28,14,32,12,36,11,40,10,44,9,48,8,52,6,56,6,60,4,64,4,68,2,72,2,76,3,80,4,84,7,88,11,92,18,96,76,100,79,104,82,108,86,112,90,116,94,120,97,124,100,128,104,132,104,132,160,128,160,124,162,120,184,116,194,112,198,108,202,104,204,100,206,96,208,92,210,88,211,84,212,80,214,76,214,72,215,68,215,64,216,60,216,56,216,52,215,48,215,44,214,40,214,36,212,32,211,28,210,24,208,20,206,16,204,12,202,8,198,4,194,0,184]]},
    'shelf': {w: 176.5, h: 239.5, ax: 85.8, ay: 194.5, body: [[0,62,4,60,8,58,12,56,16,54,20,52,24,50,28,48,32,46,36,44,40,42,44,40,48,38,52,36,56,34,60,32,64,30,68,28,72,26,76,24,80,22,84,20,88,18,92,16,96,14,100,12,104,10,108,8,112,6,116,4,120,2,124,2,128,4,132,6,136,8,140,10,144,12,148,14,152,16,156,18,160,20,164,22,168,22,168,170,164,170,160,176,156,178,152,178,148,179,144,181,140,183,136,185,132,187,128,189,124,191,120,193,116,195,112,197,108,199,104,201,100,203,96,205,92,207,88,209,84,211,80,213,76,215,72,217,68,219,64,221,60,223,56,224,52,230,48,232,44,232,40,232,36,230,32,221,28,219,24,217,20,218,16,218,12,218,8,216,4,206,0,68]]},
    'shirt': {w: 157.5, h: 213.5, ax: 76.4, ay: 173.2, body: [[0,184,4,182,8,182,12,182,16,58,20,56,24,54,28,52,32,50,36,48,40,46,44,44,48,42,52,40,56,38,60,36,64,34,68,28,72,26,76,26,80,26,84,24,88,22,92,20,96,18,100,16,104,13,108,11,112,9,116,7,120,5,124,3,128,2,132,2,136,140,140,142,144,144,148,146,152,146,152,155,148,155,144,158,140,158,136,158,132,154,128,152,124,150,120,148,116,146,112,144,108,144,104,139,100,136,96,138,92,140,88,142,84,144,80,146,76,148,72,150,68,152,64,154,60,156,56,157,52,158,48,156,44,206,40,210,36,210,32,210,28,207,24,204,20,202,16,200,12,198,8,196,4,196,0,192]]},
    'slot-machine': {w: 167.5, h: 234.5, ax: 86.8, ay: 194.9, body: [[0,38,4,32,8,29,12,28,16,28,20,28,24,28,28,31,32,30,36,28,40,26,44,24,48,22,52,20,56,18,60,16,64,14,68,12,72,10,76,8,80,6,84,4,88,2,92,2,96,3,100,4,104,6,108,8,112,10,116,12,120,14,124,16,128,18,132,22,136,37,140,40,144,48,148,78,152,118,156,122,160,122,160,134,156,134,152,193,148,195,144,197,140,199,136,201,132,203,128,205,124,207,120,209,116,211,112,213,108,215,104,217,100,219,96,221,92,223,88,225,84,227,80,229,76,229,72,228,68,226,64,224,60,222,56,220,52,218,48,216,44,214,40,212,36,210,32,208,28,206,24,204,20,202,16,200,12,60,8,59,4,56,0,51]]},
    'smartphone': {w: 55.0, h: 117.5, ax: 25.9, ay: 103.0, body: [[0,8,4,4,8,2,12,2,16,3,20,5,24,7,28,9,32,11,36,13,40,15,44,17,48,21,52,21,52,110,48,110,44,112,40,114,36,114,32,112,28,110,24,108,20,106,16,104,12,102,8,100,4,98,0,93]]},
    'smartwatch': {w: 185.0, h: 99.0, ax: 90.0, ay: 51.6, body: [[0,75,4,73,8,71,12,69,16,67,20,65,24,63,28,61,32,59,36,57,40,54,44,50,48,28,52,26,56,24,60,22,64,20,68,18,72,16,76,14,80,12,84,10,88,10,92,12,96,14,100,16,104,18,108,20,112,19,116,14,120,13,124,12,128,8,132,5,136,4,140,3,144,2,148,3,152,4,156,6,160,8,164,10,168,12,172,14,176,18,180,18,180,24,176,24,172,28,168,30,164,31,160,32,156,33,152,35,148,38,144,39,140,41,136,43,132,44,128,48,124,51,120,54,116,58,112,58,108,59,104,61,100,63,96,64,92,66,88,66,84,66,80,67,76,72,72,75,68,77,64,79,60,81,56,83,52,85,48,87,44,89,40,91,36,93,32,95,28,96,24,95,20,93,16,91,12,89,8,87,4,85,0,82]]},
    'speaker': {w: 84.5, h: 118.5, ax: 41.7, ay: 95.3, body: [[0,25,4,20,8,16,12,14,16,12,20,10,24,8,28,6,32,4,36,2,40,2,44,3,48,4,52,6,56,8,60,10,64,12,68,14,72,17,76,22,80,22,80,96,76,96,72,98,68,101,64,103,60,105,56,107,52,109,48,111,44,112,40,112,36,112,32,111,28,110,24,107,20,105,16,103,12,101,8,99,4,97,0,94]]},
    'ssd': {w: 182.5, h: 106.0, ax: 87.2, ay: 58.5, body: [[0,53,4,50,8,46,12,44,16,42,20,40,24,38,28,36,32,34,36,32,40,30,44,28,48,26,52,24,56,22,60,20,64,18,68,16,72,14,76,12,80,10,84,8,88,6,92,4,96,2,100,2,104,4,108,6,112,8,116,10,120,12,124,14,128,16,132,18,136,20,140,22,144,24,148,26,152,28,156,30,160,32,164,34,168,36,172,36,172,54,168,54,164,56,160,58,156,60,152,62,148,64,144,66,140,68,136,70,132,72,128,74,124,76,120,78,116,80,112,82,108,84,104,86,100,88,96,90,92,92,88,94,84,96,80,98,76,100,72,101,68,100,64,98,60,96,56,94,52,92,48,90,44,88,40,86,36,84,32,82,28,78,24,78,20,76,16,74,12,72,8,70,4,68,0,66]]},
    'stove': {w: 201.0, h: 142.5, ax: 99.1, ay: 92.3, body: [[0,66,4,59,8,51,12,49,16,47,20,45,24,43,28,41,32,36,36,36,40,35,44,33,48,31,52,29,56,28,60,25,64,23,68,21,72,19,76,17,80,14,84,10,88,10,92,9,96,7,100,5,104,3,108,2,112,3,116,4,120,6,124,8,128,8,132,10,136,14,140,16,144,18,148,20,152,22,156,24,160,26,164,26,168,28,172,32,176,34,180,36,184,38,188,45,192,48,196,48,196,81,192,81,188,84,184,88,180,90,176,92,172,94,168,96,164,98,160,100,156,102,152,104,148,106,144,108,140,110,136,112,132,114,128,116,124,118,120,120,116,122,112,124,108,126,104,128,100,130,96,132,92,134,88,136,84,136,80,135,76,133,72,131,68,129,64,127,60,125,56,123,52,121,48,119,44,117,40,115,36,113,32,111,28,109,24,107,20,105,16,103,12,101,8,98,4,95,0,90]]},
    'stroller': {w: 132.5, h: 175.0, ax: 69.5, ay: 143.2, body: [[0,24,4,22,8,20,12,18,16,16,20,14,24,12,28,10,32,8,36,6,40,4,44,2,48,2,52,4,56,19,60,30,64,38,68,38,72,38,76,40,80,42,84,44,88,48,92,62,96,62,100,62,104,71,108,76,112,126,116,126,120,128,124,132,128,132,128,146,124,146,120,148,116,150,112,149,108,147,104,142,100,130,96,124,92,118,88,113,84,165,80,169,76,170,72,170,68,168,64,165,60,148,56,142,52,136,48,130,44,126,40,126,36,136,32,142,28,144,24,144,20,144,16,142,12,140,8,134,4,38,0,32]]},
    'subway': {w: 208.5, h: 170.0, ax: 44.6, ay: 144.4, body: [[4,136,8,134,12,68,16,66,20,64,24,62,28,60,32,58,36,56,40,54,44,52,48,50,52,48,56,46,60,44,64,42,68,40,72,38,76,36,80,34,84,32,88,30,92,28,96,26,100,24,104,22,108,20,112,18,116,16,120,14,124,12,128,10,132,8,136,6,140,4,144,2,148,2,152,4,156,6,160,8,164,10,168,12,172,14,176,16,180,18,184,20,188,22,192,78,196,86,200,86,200,91,196,91,192,94,188,94,184,94,180,100,176,102,172,102,168,102,164,108,160,110,156,110,152,110,148,116,144,118,140,118,136,116,132,124,128,126,124,126,120,124,116,132,112,133,108,133,104,136,100,140,96,141,92,141,88,145,84,148,80,148,76,148,72,154,68,156,64,156,60,156,56,162,52,164,48,164,44,164,40,162,36,160,32,158,28,156,24,154,20,152,16,150,12,148,8,146,4,143]]},
    'suction-gripper': {w: 121.0, h: 153.0, ax: 57.3, ay: 121.3, body: [[0,114,4,106,8,102,12,100,16,97,20,89,24,83,28,12,32,8,36,6,40,4,44,3,48,2,52,2,56,2,60,2,64,2,68,4,72,4,76,6,80,9,84,14,88,14,92,17,96,25,100,37,104,104,108,108,112,108,112,130,108,130,104,134,100,138,96,140,92,142,88,144,84,145,80,146,76,147,72,148,68,148,64,148,60,148,56,148,52,148,48,148,44,148,40,148,36,147,32,146,28,146,24,144,20,142,16,141,12,138,8,136,4,132,0,124]]},
    'sunlight': {w: 129.5, h: 126.0, ax: 63.0, ay: 86.2, body: [[0,32,4,29,8,27,12,25,16,23,20,21,24,19,28,17,32,15,36,13,40,11,44,9,48,7,52,5,56,3,60,2,64,2,68,6,72,57,76,64,80,66,84,68,88,70,92,72,96,74,100,76,104,78,108,80,112,82,116,84,120,86,124,86,124,94,120,94,116,96,112,98,108,100,104,102,100,104,96,106,92,108,88,110,84,112,80,114,76,116,72,118,68,120,64,122,60,122,56,121,52,119,48,117,44,115,40,113,36,111,32,109,28,107,24,105,20,103,16,101,12,99,8,97,4,95,0,92]]},
    'tablet': {w: 118.0, h: 111.5, ax: 62.5, ay: 83.0, spots: {'screen': {face: 'right', x: 2.9, y: -30.3, w: 61.1, h: 49.9}}, body: [[0,85,4,83,8,80,12,77,16,74,20,34,24,32,28,30,32,28,36,26,40,24,44,22,48,20,52,18,56,16,60,14,64,12,68,10,72,8,76,6,80,4,84,2,88,2,92,4,96,18,100,40,104,62,108,66,112,66,112,74,108,74,104,76,100,78,96,80,92,82,88,84,84,86,80,88,76,90,72,92,68,94,64,96,60,98,56,100,52,102,48,104,44,106,40,108,36,108,32,106,28,104,24,102,20,100,16,98,12,96,8,94,4,92,0,90]]},
    'telephone': {w: 192.0, h: 139.5, ax: 85.1, ay: 93.2, body: [[0,88,4,51,8,45,12,42,16,39,20,36,24,34,28,32,32,30,36,27,40,25,44,22,48,20,52,18,56,16,60,14,64,13,68,11,72,10,76,8,80,6,84,5,88,4,92,3,96,3,100,3,104,3,108,4,112,6,116,8,120,12,124,15,128,20,132,16,136,14,140,13,144,15,148,20,152,20,156,26,160,26,164,29,168,32,172,33,176,48,180,50,184,52,188,56,192,56,192,64,188,64,184,68,180,70,176,71,172,72,168,72,164,88,160,92,156,94,152,96,148,98,144,100,140,102,136,104,132,106,128,108,124,110,120,112,116,114,112,116,108,118,104,120,100,122,96,124,92,126,88,128,84,130,80,132,76,132,72,132,68,131,64,129,60,127,56,125,52,123,48,121,44,119,40,117,36,115,32,113,28,111,24,109,20,107,16,105,12,103,8,101,4,97,0,90]]},
    'thermostat': {w: 121.5, h: 172.5, ax: 55.9, ay: 144.2, spots: {'display': {face: 'front', x: -10.9, y: -62.7, w: 46.9, h: 27.6}}, body: [[0,61,4,49,8,4,12,2,16,2,20,3,24,5,28,7,32,9,36,11,40,13,44,15,48,17,52,19,56,21,60,23,64,25,68,27,72,29,76,31,80,33,84,35,88,37,92,39,96,41,100,43,104,45,108,47,112,47,112,166,108,166,104,168,100,168,96,167,92,165,88,163,84,161,80,159,76,157,72,155,68,153,64,151,60,149,56,147,52,145,48,144,44,142,40,141,36,139,32,136,28,133,24,131,20,129,16,127,12,125,8,123,4,97,0,82]]},
    'tile': {w: 175.5, h: 100.0, ax: 84.4, ay: 54.4, body: [[0,50,4,40,8,38,12,36,16,34,20,32,24,30,28,28,32,26,36,24,40,22,44,20,48,18,52,16,56,14,60,12,64,10,68,8,72,6,76,4,80,2,84,2,88,4,92,6,96,8,100,10,104,12,108,14,112,16,116,18,120,20,124,22,128,24,132,26,136,28,140,30,144,32,148,34,152,36,156,38,160,40,164,48,168,48,168,56,164,56,160,58,156,60,152,62,148,64,144,66,140,68,136,70,132,72,128,74,124,76,120,78,116,80,112,82,108,84,104,86,100,88,96,90,92,92,88,94,84,96,80,96,76,94,72,92,68,90,64,88,60,86,56,84,52,82,48,80,44,78,40,76,36,74,32,72,28,70,24,68,20,66,16,64,12,62,8,60,4,58,0,54]]},
    'tooth': {w: 78.5, h: 104.5, ax: 39.4, ay: 92.3, body: [[0,24,4,17,8,14,12,12,16,12,20,9,24,6,28,4,32,2,36,2,40,2,44,2,48,4,52,6,56,8,60,11,64,12,68,14,72,18,76,30,78,30,78,35,76,35,72,50,68,58,64,88,60,92,56,94,52,93,48,90,44,74,40,72,36,72,32,78,28,90,24,97,20,98,16,98,12,95,8,60,4,54,0,44]]},
    'tower-of-hanoi': {w: 210.0, h: 159.5, ax: 101.4, ay: 105.2, body: [[4,116,8,114,12,112,16,110,20,106,24,100,28,92,32,84,36,75,40,67,44,64,48,50,52,48,56,48,60,51,64,64,68,68,72,76,76,80,80,78,84,76,88,74,92,72,96,26,100,26,104,26,108,64,112,62,116,60,120,58,124,56,128,54,132,52,136,50,140,4,144,2,148,3,152,8,156,50,160,52,164,54,168,56,172,58,176,60,180,62,184,64,188,66,192,68,196,71,200,71,200,78,196,78,192,84,188,86,184,88,180,90,176,92,172,94,168,96,164,98,160,100,156,102,152,104,148,106,144,108,140,110,136,112,132,114,128,116,124,118,120,120,116,122,112,124,108,126,104,128,100,130,96,132,92,134,88,136,84,138,80,140,76,142,72,144,68,146,64,148,60,150,56,152,52,152,48,152,44,150,40,148,36,146,32,144,28,142,24,140,20,138,16,136,12,134,8,132,4,128]]},
    'traffic-light.amber': {w: 55.0, h: 197.0, ax: 27.6, ay: 183.2, body: [[0,23,4,9,8,6,12,4,16,2,20,2,24,3,28,5,32,7,36,9,40,11,44,13,48,16,52,16,52,184,48,184,44,190,40,192,36,193,32,194,28,194,24,194,20,194,16,194,12,192,8,190,4,186,0,76]]},
    'traffic-light.green': {w: 55.0, h: 197.0, ax: 27.6, ay: 183.2, body: [[0,23,4,9,8,6,12,4,16,2,20,2,24,3,28,5,32,7,36,9,40,11,44,13,48,16,52,16,52,184,48,184,44,190,40,192,36,193,32,194,28,194,24,194,20,194,16,194,12,192,8,190,4,186,0,76]]},
    'traffic-light.red': {w: 55.0, h: 197.0, ax: 27.6, ay: 183.2, body: [[0,23,4,9,8,6,12,4,16,2,20,2,24,3,28,5,32,7,36,9,40,11,44,13,48,16,52,16,52,184,48,184,44,190,40,192,36,193,32,194,28,194,24,194,20,194,16,194,12,192,8,190,4,186,0,76]]},
    'train': {w: 202.0, h: 153.0, ax: 37.8, ay: 131.1, body: [[4,124,8,102,12,92,16,88,20,86,24,84,28,82,32,56,36,54,40,52,44,50,48,48,52,46,56,44,60,42,64,40,68,38,72,38,76,38,80,36,84,34,88,32,92,30,96,28,100,26,104,24,108,22,112,20,116,18,120,16,124,14,128,12,132,10,136,8,140,6,144,4,148,2,152,2,156,3,160,5,164,7,168,9,172,11,176,13,180,15,184,20,188,63,192,63,192,75,188,75,184,76,180,76,176,81,172,82,168,82,164,86,160,89,156,89,152,92,148,95,144,96,140,95,136,101,132,102,128,102,124,107,120,108,116,108,112,113,108,114,104,115,100,118,96,121,92,122,88,120,84,127,80,128,76,128,72,133,68,134,64,134,60,139,56,140,52,141,48,144,44,147,40,148,36,146,32,144,28,142,24,140,20,138,16,136,12,134,8,132,4,130]]},
    'translation-app': {w: 104.0, h: 231.5, ax: 47.1, ay: 205.2, body: [[0,12,4,8,8,6,12,4,16,2,20,2,24,2,28,4,32,6,36,8,40,10,44,12,48,14,52,16,56,18,60,20,64,22,68,24,72,26,76,28,80,30,84,32,88,36,92,42,96,42,96,216,92,216,88,219,84,221,80,222,76,224,72,224,68,224,64,222,60,220,56,218,52,216,48,214,44,212,40,210,36,208,32,206,28,204,24,202,20,200,16,198,12,196,8,193,4,190,0,182]]},
    'transmission-medium.copper': {w: 165.0, h: 104.0, ax: 86.0, ay: 74.8, body: [[0,20,4,13,8,8,12,5,16,3,20,2,24,2,28,3,32,5,36,7,40,9,44,11,48,13,52,15,56,17,60,19,64,21,68,23,72,25,76,27,80,29,84,31,88,33,92,35,96,37,100,39,104,41,108,44,112,48,116,53,120,55,124,58,128,63,132,68,136,70,140,72,144,74,148,76,152,78,156,80,160,83,164,83,164,96,160,96,156,100,152,102,148,102,144,100,140,98,136,96,132,94,128,92,124,90,120,88,116,88,112,88,108,88,104,87,100,85,96,83,92,84,88,84,84,83,80,82,76,80,72,78,68,76,64,74,60,72,56,70,52,68,48,66,44,64,40,62,36,60,32,58,28,56,24,54,20,52,16,50,12,48,8,46,4,43,0,38]]},
    'transmission-medium.fiber': {w: 172.5, h: 106.0, ax: 86.0, ay: 74.8, body: [[0,21,4,13,8,8,12,5,16,3,20,2,24,2,28,3,32,5,36,7,40,9,44,11,48,13,52,15,56,17,60,19,64,21,68,23,72,25,76,27,80,29,84,31,88,33,92,35,96,37,100,39,104,41,108,44,112,48,116,53,120,55,124,58,128,64,132,68,136,70,140,72,144,78,148,80,152,82,156,84,160,86,164,88,168,90,172,90,172,101,168,101,164,103,160,103,156,102,152,100,148,98,144,96,140,94,136,92,132,92,128,92,124,91,120,89,116,87,112,88,108,88,104,87,100,85,96,84,92,84,88,84,84,83,80,82,76,80,72,78,68,76,64,74,60,72,56,70,52,68,48,66,44,64,40,62,36,60,32,58,28,56,24,54,20,52,16,50,12,48,8,46,4,43,0,38]]},
    'transport-robot': {w: 186.0, h: 175.5, ax: 92.9, ay: 129.6, body: [[0,85,4,79,8,76,12,74,16,72,20,70,24,68,28,66,32,64,36,25,40,23,44,21,48,19,52,15,56,12,60,10,64,10,68,9,72,7,76,5,80,3,84,2,88,2,92,4,96,6,100,8,104,10,108,12,112,14,116,16,120,18,124,20,128,22,132,24,136,26,140,28,144,30,148,33,152,76,156,78,160,80,164,89,168,91,172,93,176,95,180,98,184,98,184,115,180,115,176,118,172,130,168,132,164,134,160,135,156,136,152,138,148,140,144,142,140,144,136,146,132,148,128,150,124,152,120,154,116,156,112,157,108,162,104,164,100,166,96,168,92,168,88,166,84,164,80,160,76,150,72,141,68,139,64,137,60,135,56,133,52,131,48,129,44,127,40,125,36,129,32,131,28,132,24,133,20,132,16,130,12,127,8,120,4,100,0,94]]},
    'trash-bin': {w: 73.5, h: 114.5, ax: 38.6, ay: 92.2, body: [[0,94,4,93,8,28,12,3,16,2,20,2,24,4,28,4,32,6,36,7,40,8,44,10,48,12,52,14,56,16,60,18,64,20,68,22,72,22,72,44,68,44,64,96,60,100,56,103,52,104,48,106,44,106,40,106,36,106,32,106,28,106,24,106,20,106,16,107,12,106,8,104,4,102,0,100]]},
    'treat': {w: 177.0, h: 103.0, ax: 88.5, ay: 65.9, body: [[0,40,4,32,8,28,12,24,16,21,20,18,24,16,28,14,32,12,36,11,40,10,44,8,48,8,52,6,56,6,60,5,64,4,68,4,72,4,76,3,80,3,84,3,88,3,92,3,96,3,100,4,104,4,108,4,112,4,116,6,120,6,124,7,128,8,132,10,136,10,140,12,144,14,148,16,152,18,156,20,160,23,164,26,168,31,172,38,176,38,176,60,172,60,168,66,164,71,160,74,156,78,152,80,148,82,144,84,140,86,136,87,132,88,128,90,124,90,120,92,116,92,112,93,108,94,104,94,100,94,96,94,92,94,88,95,84,95,80,94,76,94,72,94,68,94,64,94,60,93,56,92,52,92,48,90,44,90,40,88,36,87,32,86,28,84,24,82,20,80,16,77,12,74,8,70,4,66,0,58]]},
    'ultrasonic-sensor': {w: 165.0, h: 155.0, ax: 92.5, ay: 138.8, body: [[0,55,4,47,8,44,12,42,16,41,20,4,24,2,28,2,32,3,36,5,40,7,44,9,48,11,52,13,56,15,60,17,64,19,68,21,72,23,76,25,80,27,84,29,88,31,92,33,96,35,100,37,104,39,108,41,112,43,116,45,120,47,124,49,128,51,132,53,136,55,140,57,144,59,148,61,152,63,156,65,160,68,164,68,164,152,160,152,156,153,152,153,148,152,144,150,140,148,136,146,132,144,128,142,124,140,120,138,116,139,112,142,108,144,104,144,100,148,96,149,92,148,88,146,84,144,80,142,76,139,72,138,68,116,64,110,60,108,56,106,52,105,48,108,44,110,40,112,36,112,32,111,28,110,24,108,20,106,16,103,12,99,8,94,4,86,0,76]]},
    'umbrella': {w: 61.5, h: 150.5, ax: 26.4, ay: 136.5, body: [[0,96,4,91,8,89,12,46,16,19,20,11,24,6,28,4,32,2,36,2,40,2,44,3,48,4,52,8,56,14,60,14,60,28,56,28,52,30,48,121,44,141,40,144,36,146,32,147,28,148,24,148,20,148,16,146,12,146,8,144,4,140,0,114]]},
    'usb-drive': {w: 193.5, h: 114.5, ax: 114.9, ay: 53.0, body: [[0,74,4,71,8,69,12,67,16,65,20,63,24,61,28,59,32,57,36,55,40,51,44,45,48,42,52,40,56,38,60,36,64,34,68,32,72,30,76,28,80,26,84,24,88,22,92,20,96,18,100,16,104,14,108,12,112,10,116,8,120,7,124,8,128,6,132,4,136,3,140,3,144,4,148,4,152,3,156,2,160,2,164,2,168,2,172,3,176,4,180,6,184,9,188,18,192,18,192,18,188,18,184,26,180,34,176,42,172,44,168,46,164,48,160,50,156,52,152,54,148,56,144,58,140,60,136,62,132,64,128,66,124,68,120,70,116,72,112,74,108,76,104,78,100,80,96,82,92,84,88,86,84,88,80,88,76,88,72,90,68,92,64,94,60,96,56,98,52,100,48,102,44,104,40,106,36,106,32,106,28,104,24,102,20,100,16,98,12,96,8,94,4,92,0,88]]},
    'usb-lan-adapter': {w: 210.5, h: 121.0, ax: 84.4, ay: 75.4, body: [[0,58,4,56,8,54,12,49,16,48,20,46,24,44,28,42,32,40,36,38,40,36,44,34,48,32,52,30,56,28,60,28,64,28,68,30,72,32,76,34,80,36,84,38,88,40,92,41,96,40,100,40,104,39,108,39,112,39,116,38,120,25,124,23,128,21,132,19,136,17,140,15,144,14,148,12,152,12,156,10,160,8,164,6,168,4,172,2,176,2,180,3,184,5,188,7,192,9,196,11,200,14,204,14,204,26,200,26,196,28,192,30,188,32,184,34,180,36,176,38,172,44,168,46,164,48,160,50,156,52,152,54,148,56,144,57,140,56,136,55,132,53,128,54,124,53,120,53,116,53,112,54,108,54,104,86,100,90,96,92,92,94,88,96,84,98,80,100,76,102,72,104,68,106,64,108,60,110,56,110,52,110,48,112,44,113,40,112,36,110,32,108,28,106,24,104,20,102,16,100,12,98,8,96,4,94,0,92]]},
    'usb-plug': {w: 289.0, h: 127.0, ax: 151.8, ay: 105.5, body: [[0,60,4,58,8,57,12,56,16,54,20,53,24,52,28,51,32,50,36,48,40,48,44,46,48,46,52,45,56,45,60,46,64,46,68,45,72,44,76,43,80,42,84,40,88,39,92,38,96,36,100,36,104,38,108,40,112,42,116,46,120,48,124,51,128,54,132,56,136,59,140,64,144,78,148,80,152,83,156,86,160,88,164,92,168,92,168,111,164,111,160,113,156,114,152,116,148,117,144,118,140,120,136,122,132,123,128,124,124,125,120,124,116,121,112,118,108,116,104,112,100,111,96,112,92,113,88,113,84,112,80,109,76,106,72,104,68,101,64,98,60,96,56,92,52,90,48,84,44,64,40,64,36,66,32,66,28,68,24,69,20,70,16,72,12,73,8,74,4,74,0,70],[184,27,188,22,192,18,196,14,200,10,204,6,208,3,212,2,216,2,220,4,224,4,228,6,232,6,236,7,240,8,244,9,248,10,252,11,256,12,260,12,264,14,268,14,272,16,276,18,280,22,284,22,284,58,280,58,276,64,272,68,268,72,264,76,260,80,256,82,252,83,248,83,244,82,240,81,236,80,232,80,228,78,224,78,220,76,216,76,212,74,208,74,204,73,200,72,196,71,192,70,188,68,184,64]]},
    'usb-plug.c': {w: 231.0, h: 119.0, ax: 102.1, ay: 84.9, body: [[0,98,4,97,8,98,12,98,16,100,20,100,24,102,28,102,32,102,36,101,40,99,44,97,48,94,52,92,56,90,60,72,64,67,68,65,72,63,76,61,80,59,84,57,88,55,92,53,96,51,100,50,104,48,108,49,112,50,116,52,120,50,124,48,128,46,132,44,136,42,140,40,144,40,148,42,152,44,156,46,160,16,164,14,168,12,172,10,176,8,180,6,184,4,188,2,192,2,196,3,200,5,204,7,208,9,212,11,216,13,220,15,224,20,228,20,228,39,224,39,220,42,216,44,212,46,208,48,204,50,200,52,196,54,192,54,188,54,184,52,180,50,176,48,172,46,168,44,164,42,160,58,156,61,152,63,148,65,144,67,140,69,136,71,132,83,128,86,124,88,120,90,116,92,112,94,108,96,104,98,100,100,96,102,92,104,88,104,84,103,80,101,76,99,72,99,68,100,64,102,60,104,56,107,52,110,48,112,44,113,40,114,36,115,32,116,28,116,24,116,20,115,16,114,12,113,8,112,4,110,0,110]]},
    'usb-plug.flipped': {w: 289.0, h: 126.5, ax: 151.8, ay: 105.1, body: [[0,60,4,58,8,56,12,56,16,54,20,53,24,52,28,50,32,50,36,48,40,47,44,46,48,45,52,45,56,45,60,45,64,45,68,44,72,44,76,43,80,42,84,40,88,38,92,37,96,36,100,36,104,37,108,40,112,42,116,45,120,48,124,50,128,53,132,56,136,58,140,64,144,78,148,80,152,83,156,86,160,88,164,91,168,91,168,111,164,111,160,112,156,114,152,116,148,117,144,118,140,120,136,121,132,122,128,124,124,124,120,123,116,120,112,118,108,115,104,112,100,110,96,112,92,113,88,113,84,112,80,109,76,106,72,104,68,100,64,98,60,95,56,92,52,90,48,84,44,63,40,64,36,65,32,66,28,68,24,68,20,70,16,72,12,72,8,74,4,74,0,70],[184,26,188,22,192,18,196,14,200,9,204,5,208,3,212,2,216,2,220,3,224,4,228,5,232,6,236,7,240,8,244,8,248,10,252,10,256,12,260,12,264,14,268,14,272,15,276,17,280,22,284,22,284,58,280,58,276,63,272,68,268,72,264,76,260,80,256,82,252,83,248,82,244,82,240,81,236,80,232,79,228,78,224,77,220,76,216,76,212,74,208,74,204,72,200,72,196,70,192,70,188,68,184,64]]},
    'vending-machine': {w: 140.0, h: 219.5, ax: 65.9, ay: 182.55, body: [[0,24,4,20,8,18,12,16,16,14,20,12,24,10,28,8,32,6,36,4,40,3,44,2,48,2,52,4,56,6,60,8,64,10,68,12,72,14,76,16,80,18,84,20,88,22,92,24,96,26,100,28,104,30,108,32,112,34,116,36,120,38,124,40,128,43,132,43,132,188,128,188,124,193,120,195,116,197,112,199,108,201,104,203,100,205,96,207,92,209,88,211,84,212,80,212,76,211,72,209,68,207,64,205,60,203,56,201,52,199,48,197,44,195,40,193,36,191,32,189,28,187,24,185,20,183,16,181,12,179,8,177,4,175,0,168]]},
    'wall': {w: 163.5, h: 172.0, ax: 78.3, ay: 129.0, body: [[0,142,4,60,8,58,12,56,16,54,20,52,24,50,28,48,32,46,36,44,40,42,44,40,48,38,52,36,56,34,60,32,64,30,68,28,72,26,76,24,80,22,84,20,88,18,92,16,96,14,100,12,104,10,108,8,112,6,116,4,120,2,124,2,128,4,132,6,136,8,140,10,144,12,148,14,152,98,156,98,156,109,152,109,148,112,144,114,140,116,136,118,132,120,128,122,124,124,120,126,116,128,112,130,108,132,104,134,100,136,96,138,92,140,88,142,84,144,80,146,76,148,72,150,68,152,64,154,60,156,56,158,52,160,48,162,44,164,40,166,36,168,32,168,28,166,24,164,20,162,16,160,12,158,8,156,4,154,0,151]]},
    'washing-machine': {w: 122.0, h: 139.5, ax: 58.5, ay: 108.7, body: [[0,29,4,27,8,25,12,23,16,21,20,19,24,17,28,15,32,13,36,11,40,9,44,7,48,5,52,3,56,2,60,2,64,4,68,6,72,8,76,10,80,12,84,14,88,16,92,18,96,20,100,22,104,24,108,26,112,28,116,28,116,104,112,104,108,110,104,112,100,114,96,116,92,118,88,120,84,122,80,124,76,126,72,128,68,130,64,132,60,134,56,134,52,134,48,132,44,130,40,128,36,126,32,124,28,122,24,120,20,118,16,116,12,114,8,112,4,108,0,36]]},
    'washing-machine.running': {w: 122.0, h: 139.5, ax: 58.5, ay: 108.7, body: [[0,29,4,27,8,25,12,23,16,21,20,19,24,17,28,15,32,13,36,11,40,9,44,7,48,5,52,3,56,2,60,2,64,4,68,6,72,8,76,10,80,12,84,14,88,16,92,18,96,20,100,22,104,24,108,26,112,28,116,28,116,104,112,104,108,110,104,112,100,114,96,116,92,118,88,120,84,122,80,124,76,126,72,128,68,130,64,132,60,134,56,134,52,134,48,132,44,130,40,128,36,126,32,124,28,122,24,120,20,118,16,116,12,114,8,112,4,108,0,36]]},
    'welding-torch': {w: 186.5, h: 187.5, ax: 84.8, ay: 146.3, body: [[0,20,4,16,8,4,12,4,16,3,20,2,24,2,28,2,32,2,36,3,40,4,44,4,48,5,52,6,56,7,60,8,64,10,68,13,72,16,76,22,80,30,84,100,88,106,92,116,96,120,100,120,104,122,108,122,112,124,116,124,120,125,124,126,128,127,132,128,136,129,140,130,144,131,148,132,152,132,156,134,160,134,164,136,168,136,172,138,176,138,176,148,172,148,168,152,164,156,160,160,156,165,152,169,148,174,144,178,140,182,136,182,132,182,128,182,124,180,120,180,116,178,112,178,108,176,104,176,100,174,96,174,92,173,88,172,84,171,80,170,76,169,72,168,68,168,64,166,60,166,56,164,52,164,48,162,44,162,40,161,36,160,32,159,28,158,24,157,20,156,16,155,12,154,8,153,4,152,0,42]]},
    'wheel': {w: 102.5, h: 132.0, ax: 51.4, ay: 106.2, body: [[0,34,4,23,8,18,12,14,16,12,20,10,24,8,28,6,32,4,36,2,40,2,44,2,48,2,52,3,56,4,60,6,64,8,68,12,72,14,76,18,80,22,84,27,88,33,92,40,96,51,100,51,100,92,96,92,92,99,88,103,84,106,80,108,76,110,72,112,68,114,64,116,60,116,56,116,52,116,48,116,44,114,40,112,36,110,32,108,28,105,24,102,20,98,16,93,12,88,8,80,4,72,0,57]]},
    'wheelchair': {w: 130.5, h: 163.5, ax: 67.2, ay: 133.9, body: [[0,78,4,23,8,21,12,21,16,23,20,26,24,28,28,30,32,28,36,26,40,24,44,2,48,2,52,4,56,6,60,8,64,12,68,20,72,37,76,38,80,38,84,40,88,42,92,44,96,48,100,52,104,57,108,64,112,72,116,84,120,121,124,123,128,126,130,126,130,130,128,130,124,132,120,134,116,137,112,138,108,138,104,142,100,144,96,146,92,148,88,149,84,149,80,147,76,156,72,158,68,158,64,157,60,152,56,145,52,146,48,147,44,147,40,147,36,146,32,144,28,142,24,140,20,137,16,133,12,128,8,122,4,114,0,102]]},
  };
  // PICTURES END
  // An object with a few looks has a picture for each (PICTURES '<name>.<state>', objects/<name>.<state>.png).
  // null: this look is not a picture and keeps the code drawing (a pose or a screen layout a lesson sets freely).
  const STATES = {
    chopstick: e => e.state === 'single' ? 'single' : undefined,
    'rack-server': e => e.state,
    'server-rack': e => e.state,
    'jointed-arm': e => e.state,
    lamp: e => e.on === true && !e.reveal ? 'on' : 'off',
    'light-source': e => e.on === false ? 'off' : 'on',
    'light-switch': e => e.on ? 'on' : 'off',
    'washing-machine': e => e.running ? 'running' : undefined,
    door: e => e.open ? 'open' : 'closed',
    padlock: e => e.open ? 'open' : 'closed',
    coin: e => e.side === 'tails' ? 'tails' : 'heads',
    'traffic-light': e => e.active ?? 'red',
    // small (v2.55): the code drawing at two thirds, for several dice in one scene (math request 2026-12-14, independence).
    dice: e => e.small ? null : String(e.value ?? 5),
    'transmission-medium': e => e.kind === 'fiber' ? 'fiber' : 'copper',
    'food-bowl': e => (e.dish ?? 'rice') === 'rice' ? 'rice' : e.dish === 'dark-noodles' ? 'dark-noodles' : 'noodles',
    'range-sensor': e => e.force ? 'force' : 'laser',
    'robot-arm': e => e.joints || e.angles ? null : 'rest',
    // kind 'a' (left out) or 'c'; flipped turns an A plug over (its plain side up, not matching the socket). A C plug
    // is the same either way up, so flipped changes nothing there (hci-graphics request R3).
    'usb-plug': e => {
      const kind = e.kind ?? 'a';
      if (kind !== 'a' && kind !== 'c') throw new Error(`Stage.objects.usb-plug: kind is 'a' or 'c', not "${kind}".`);
      return kind === 'c' ? 'c' : e.flipped ? 'flipped' : undefined;
    },
    // A cable's plug in its socket (plugged: true) or pulled out of it (plugged: false), the socket drawn with it; left
    // out, the cable alone.
    'power-cable': e => e.plugged === true ? 'plugged' : e.plugged === false ? 'unplugged' : undefined,
    'display-cable': e => e.plugged === true ? 'plugged' : e.plugged === false ? 'unplugged' : undefined,
    // A box's carton is the colour of its state ('box' is idle brown). With reveal it is brown until the value lands,
    // and OVERLAYS.box lays the state's picture over it in the result layer.
    box: e => { const state = e.reveal ? 'idle' : e.state ?? 'idle'; return state === 'idle' ? undefined : state; },
    screen: () => null, // Always use the live frame and rectangular foot, including compact monitors.
    // A tile floor of a given count is the code drawing (math request 140): the picture is the one 3 × 3 floor.
    tile: e => e.grid != null ? null : undefined,
  };
  // An object that shows a value (a number, a needle, typed keys, a picture on a screen) has one picture without it,
  // and the value is drawn over it on the spots its render printed (stage-object-toon.py spot()): a rectangle w by h
  // centred at (x, y) from the floor point, on the face that looks toward the viewer's left ('front', faceMatrix),
  // right ('right') or up ('top', topMatrix).
  const onSpot = (parent, s) => make('g', {transform: `matrix(${{front: '1 .5 0 1', right: '1 -.5 0 1', top: '1 .5 -1 .5'}[s.face]} ${s.x} ${s.y})`}, parent);
  const spotText = (parent, s, text, {size, fill = INK, weight = 850, answer} = {}) => {
    const t = make('text', {x: 0, y: size * .36, 'text-anchor': 'middle', 'font-size': size, 'font-weight': weight, fill, 'data-answer': answer}, onSpot(parent, s));
    t.textContent = text;
    return t;
  };
  const EWASTE_HOLD = [22, -50];   // where the e-waste bin's held phone stands, from its floor point (1x picture units)
  const OVERLAYS = {
    // The original rendering stays untouched for every lesson without a brewing state.
    'coffee-machine'(g, e) {
      if (e.state == null) return;
      if (!['idle', 'one', 'pressed', 'done'].includes(e.state))
        throw new Error('coffee-machine: expected idle, one, pressed or done.');
      // The button follows the front panel. The cup opening is horizontal.
      const panel = make('g', {transform: 'translate(50 -97) skewY(-26)'}, g);
      const pressed = e.state === 'pressed', done = e.state === 'done';
      const key = make('g', {transform: pressed ? 'translate(1 2) scale(.82)' : 'translate(0 0)'}, panel);
      make('rect', {x:-11, y:-9, width:22, height:18, rx:4, fill:pressed ? INK : done ? '#baf2ce' : e.state === 'one' ? '#ffda65' : '#fff9de', stroke:INK, 'stroke-width':2}, key);
      const line = (holder, d, stroke, width) => make('path', {d, fill:'none', stroke, 'stroke-width':width, 'stroke-linecap':'round', 'stroke-linejoin':'round'}, holder);
      if (done) line(key, 'M-6 0L-2 4L6-4', '#10512e', 3);
      else if (e.state !== 'idle') line(key, 'M-6-4H3V1Q3 5-1 5H-2Q-6 5-6 1ZM3-3Q10-3 7 1L3 2', pressed ? '#fff' : INK, 2);
      make('ellipse', {cx:14, cy:-27, rx:13.6, ry:6.2, fill:done ? '#61351e' : '#f7f2e9', stroke:'#756452', 'stroke-width':1}, g);
      if (pressed) line(g, 'M14-46V-28', '#714129', 3);
      if (done) line(g, 'M5-27Q10-31 17-30', '#dfa565', 1.8);
    },
    // wifi: true, a washer on the network: a blue Wi-Fi sign (a dot and two arcs) on its plain right side, so a
    // connected washer is told from a plain one by its picture and not only by its name (os/os-kinds 8, blind review 2
    // B). The side is the 'right' face (rising 0.5 to the right); with reveal the sign waits for the value.
    'washing-machine'(g, e) {
      if (!e.wifi) return;
      const sign = make('g', {transform: 'matrix(1 -.5 0 1 31 -40)', 'data-answer': 'wifi'}, e.reveal ? Stage.result(g) : g);
      const arc = r => `M${-r * .72} ${-r * .69}A${r} ${r} 0 0 1 ${r * .72} ${-r * .69}`;
      for (const r of [9, 17]) {
        make('path', {d: arc(r), fill: 'none', stroke: INK, 'stroke-width': 6, 'stroke-linecap': 'round'}, sign);
        make('path', {d: arc(r), fill: 'none', stroke: '#3d8fd1', 'stroke-width': 3.4, 'stroke-linecap': 'round'}, sign);
      }
      make('circle', {cx: 0, cy: 0, r: 3.4, fill: '#3d8fd1', stroke: INK, 'stroke-width': 1.4}, sign);
    },
    // broken: the phone's glass goes dark and cracks from a point near its top (a phone that no longer works, e-waste).
    // The glass is a parallelogram on the picture (left edge x −15.3, right edge x 12.7, rising 0.5 to the left).
    // shows: an icon name, the app the phone has open, drawn on the glass in ink and leaning with it (the glass's top
    // and bottom edges fall 0.5 to the right), so the job the phone does reads on the phone itself (guide 5.3). With
    // reveal, the app waits for the arriving value as the tag does (computing-basics request 90).
    smartphone(g, e) {
      if (e.shows && !e.broken) {
        const app = make('g', {transform: 'matrix(.9 .45 0 .9 -1.3 -46)', stroke: '#22323b', fill: 'none', 'stroke-linecap': 'round', 'data-answer': 'shows'}, e.reveal ? Stage.result(g) : g);
        iconOf(e.shows, 'smartphone')(app);
      }
      if (!e.broken) return;
      const top = x => -81 - (12.7 - x) * .5, glass = [[-15.6, top(-15.6) - 1], [13, top(13) - 1], [13, 5], [-15.6, -9]];
      make('polygon', {points: glass.map(c => c.join(',')).join(' '), fill: '#2c3135', opacity: .85}, g);
      make('path', {d: 'M-13 -84L-2 -70L10 -74M-2 -70L-4 -50L10 -38M-4 -50L-13 -40M-4 -50L2 -26', fill: 'none', stroke: '#f2f5f4',
        'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'data-answer': 'broken'}, g);
    },
    // holds: 'phone', a thrown-away phone with a cracked glass standing up out of the bin (what was just thrown in).
    'trash-bin'(g, e) {
      if (!e.holds) return;
      if (e.holds !== 'phone') throw new Error(`Stage.objects['trash-bin']: no holds "${e.holds}". Use 'phone', or leave it out.`);
      // Leaning out to the right of the rim, clear of the bin's pill above the middle.
      const phone = make('g', {transform: 'translate(2 7) rotate(52 14 -66)', 'data-answer': 'holds'}, g);
      make('rect', {x: 6, y: -94, width: 17, height: 30, rx: 3, fill: '#2c3135', stroke: INK, 'stroke-width': 1.6}, phone);
      make('path', {d: 'M9 -89L15 -80L12 -72M15 -80L20 -76', fill: 'none', stroke: '#e9eef0', 'stroke-width': 1.3, 'stroke-linecap': 'round'}, phone);
      make('path', {d: 'M-24 -66Q0 -58 24 -66', fill: 'none', stroke: INK, 'stroke-width': 1.8}, g);
    },
    // holds: 'phone', the phone just put in: a cracked phone leaning out over the bin's right rim, in front of the heap
    // (what was just brought; final review of computing-basics/sustainability, round 1 B 6: the heap alone was the same
    // as before). Like the trash bin's.
    'e-waste'(g, e) {
      if (!e.holds) return;
      if (e.holds !== 'phone') throw new Error(`Stage.objects['e-waste']: no holds "${e.holds}". Use 'phone', or leave it out.`);
      const phone = make('g', {transform: `translate(${EWASTE_HOLD[0]} ${EWASTE_HOLD[1]}) rotate(24)`, 'data-answer': 'holds'}, g);
      make('rect', {x: -8.5, y: -30, width: 17, height: 30, rx: 3, fill: '#2c3135', stroke: INK, 'stroke-width': 1.6}, phone);
      make('path', {d: 'M-5 -25L1 -16L-2 -8M1 -16L6 -12', fill: 'none', stroke: '#e9eef0', 'stroke-width': 1.3, 'stroke-linecap': 'round'}, phone);
    },
    // A rough sound (sound: 'rough'): three jagged red lines out of the woofer's side, away from the cabinet. Since
    // v2.63 the nearest keeps 5 px from the cabinet's body (radii 33, 43, 53 about a point 4 px further left; they were
    // 26, 36, 46 and its inner teeth met the front face's edge, computing-basics request of 2026-12-17, sound-depth
    // steps 4 and 5 F). sound-depth is the one lesson that draws it.
    speaker(g, e) {
      if (e.sound !== 'rough') return;
      const lines = e.reveal ? Stage.result(g) : g, [cx, cy] = [-24, -24];
      for (const r of [33, 43, 53]) {
        const pts = [];
        for (let k = 0; k <= 8; k++) {
          const a = (145 + k * 8.75) * Math.PI / 180, rr = r + (k % 2 ? 3 : -3);
          pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`);
        }
        make('path', {d: `M${pts.join('L')}`, fill: 'none', stroke: '#8f2a22', 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'}, lines);
      }
    },
    // The digits 1 to 6 on the back row's keys; a typed key is green and framed (guide 5.3: it reads without colour).
    // The green is multiplied over the picture, so the key keeps its own shading; the frame is 15 units a side at
    // least, as the code drawing's (a 14.5 px digit with room round it); 17 since the final review of computing-basics/cpu-io
    // (F: on the slanted key top the green 3 and 5 nearly touched a 15 frame).
    keyboard(g, e, spots) {
      const TINT = 21, MID = 1.4;
      for (let n = 1; n <= 6; n++) {
        const s = spots[`key${n}`], typed = (e.typed ?? []).includes(n), cap = onSpot(g, s), m = Math.max(17, s.w * 1.1);
        if (typed) {
          make('rect', {x: -TINT / 2, y: MID - TINT / 2, width: TINT, height: TINT, rx: 3, fill: Stage.palette.keyOn[1][0], style: 'mix-blend-mode: multiply'}, cap);
          make('rect', {x: -m / 2, y: MID - m / 2, width: m, height: m, rx: 3, fill: 'none', stroke: '#24521c', 'stroke-width': 1.8, class: 'cg-mark', 'data-answer': 'key'}, cap);
        }
        make('text', {x: 0, y: 5.8, 'text-anchor': 'middle', 'font-size': 12.4, 'font-weight': 850, fill: typed ? '#24521c' : '#6b7a74'}, cap).textContent = n;
      }
    },
    // On the picture's blank face (its ticks run from -20 to 40 over 240 degrees from lower left): the numbers of
    // every 20 degrees inside the ticks, °C under the hub, and the needle at the value, a red pointer that narrows to
    // its tip, with the ink outline of the picture's own parts and the hub over its root.
    'analog-thermometer'(g, e, {dial}) {
      // A round face is an ellipse on its face's grid (the view looks down on it): two radii, and the writing on it is
      // as much narrower as the face.
      const face = onSpot(g, dial), min = -20, max = 40, rx = dial.w / 2, ry = dial.h / 2, narrow = (rx / ry).toFixed(3);
      const angle = t => (-120 + (t - min) / (max - min) * 240) * Math.PI / 180;
      const write = (text, x, y, size, fill) => { make('text', {transform: `translate(${x.toFixed(1)} ${(y + size * .36).toFixed(1)}) scale(${narrow} 1)`, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 800, fill}, face).textContent = text; };
      // −20 is a little smaller, between the left tick and the hub (at 14 its minus sat on the tick or the hub).
      for (const [t, r, size] of [[-20, .5, 13], [0, .55, 14], [20, .55, 14], [40, .5, 14]]) write(String(t).replace('-', '−'), r * rx * Math.sin(angle(t)), -r * ry * Math.cos(angle(t)), size, INK);
      write('°C', 0, .62 * ry, 13, '#596963');
      const a = angle(Math.max(min, Math.min(max, e.value ?? 23)));
      const at = (along, across) => `${((along * Math.sin(a) + across * Math.cos(a)) * rx).toFixed(1)},${((across * Math.sin(a) - along * Math.cos(a)) * ry).toFixed(1)}`;
      make('polygon', {points: [at(-.1, .042), at(.74, .012), at(.74, -.012), at(-.1, -.042)].join(' '), fill: '#dc5a4b', stroke: INK, 'stroke-width': 1, 'stroke-linejoin': 'round', 'data-answer': 'needle'}, face);
      make('ellipse', {cx: 0, cy: 0, rx: (.08 * rx).toFixed(1), ry: (.08 * ry).toFixed(1), fill: '#4d5a55', stroke: INK, 'stroke-width': 1}, face);
    },
    // A lamp that is on stands in its light: a pale round patch on the floor under the picture, as the code drawing's,
    // brighter near the lamp.
    lamp(layer, e) {
      if (e.on !== true) return;
      const light = make('g', {transform: topMatrix(0, 0, .15)});
      make('ellipse', {cx: 0, cy: 0, rx: 48, ry: 48, fill: '#f4e3a0', opacity: .34}, light);
      make('ellipse', {cx: 0, cy: 0, rx: 33, ry: 33, fill: '#f6e59c', opacity: .34}, light);
      // Keep the unlit lamp in place. Both results belong to the same lamp, but the
      // pool of light goes behind it and the lit picture goes over it (as on a box).
      if (e.reveal) {
        const p = PICTURES['lamp.on'];
        make('image', {href: `${PICTURE_DIR}lamp.on.png`, x: -p.ax, y: -p.ay, width: p.w, height: p.h, class: 'cg-picture'}, Stage.result(layer));
        const floor = Stage.result(layer.parentNode);
        floor.append(light);
        layer.parentNode.prepend(floor);
      } else layer.parentNode.prepend(light);
    },
    // The framed photo's blank picture shows the stage's sample photo, the one a screen shows (fitted inside the mat).
    photo(g, e, {pic}) {
      const height = Math.min(pic.h, pic.w * 56 / 96);
      // fit: true draws it smaller and a little to the left, so the whole picture stays inside the blank (os/least-privilege
      // round 1 F: its right edge ran over the blank's border). Left out, as before.
      if (e.fit) picture(make('g', {transform: 'translate(-2.2 -.6)'}, onSpot(g, pic)), height * .8);
      else picture(onSpot(g, pic), height * .94);
    },
    clock(g, e, {dial}) {
      // Both hands turn from twelve on the blank face (the picture has the marks, the code the hands).
      const face = onSpot(g, dial), hour = e.hour ?? 12, minute = e.minute ?? 0;
      const hand = (deg, r, color, width) => { const a = deg * Math.PI / 180; make('path', {d: `M0 0L${(r * dial.w / 2 * Math.sin(a)).toFixed(1)} ${(-r * dial.h / 2 * Math.cos(a)).toFixed(1)}`, stroke: color, 'stroke-width': width, 'stroke-linecap': 'round'}, face); };
      hand(30 * hour + minute / 2, .5, INK, 3.4);
      hand(6 * minute, .74, '#596963', 2.4);
      make('circle', {cx: 0, cy: 0, r: 3, fill: '#c2412d'}, face);
    },
    printer(g, e, {tray}) {
      // The printed page lies on the output tray with its picture facing up (only when the scene gives one).
      if (!e.page) return;
      const face = onSpot(e.reveal ? Stage.result(g) : g, tray), w = tray.w * .8, h = tray.h * .62;
      make('rect', {x: (-w / 2).toFixed(1), y: (-h / 2).toFixed(1), width: w.toFixed(1), height: h.toFixed(1), rx: 1.5, fill: '#fffdf8', stroke: INK, 'stroke-width': 1.2}, face);
      showPicture(face, e.page, Math.min(w, h) * .36);
    },
    tablet(g, e, {screen}) {
      // The picture on the display (drawn upright on the screen's face; the picture leans back only a little).
      if (e.picture) showPicture(onSpot(waits(e, 'picture') ? Stage.result(g) : g, screen), e.picture, Math.min(screen.w, screen.h) * .3);
    },
    'digital-thermometer'(g, e, {lcd}) {
      spotText(g, lcd, String(e.value ?? '23.5'), {size: 13, fill: '#1f2b27', answer: 'value'});
    },
    'lottery-ticket'(g, e, {number}) {
      spotText(g, number, String(e.number ?? '024'), {size: 13.5, weight: 750});
    },
    // The number in the four wheels of the result window (up to 4 digits, checked by the code drawing).
    'mechanical-calculator'(g, e, spots) {
      String(e.value ?? 0).padStart(4, '0').split('').forEach((digit, i) => spotText(g, spots[`digit${i}`], digit, {size: 14.5, answer: 'value'}));
    },
    // The number on a sticker over the lid's tape. With reveal the carton is brown (idle) until the value lands: the
    // state's picture lies over it in the result layer, and the number stays on top of both.
    box(g, e, {lid}) {
      const state = e.state ?? 'idle';
      if (e.reveal && state !== 'idle') {
        const p = PICTURES[`box.${state}`];
        make('image', {href: `${PICTURE_DIR}box.${state}.png`, x: -p.ax, y: -p.ay, width: p.w, height: p.h, class: 'cg-picture'}, Stage.result(g));
      }
      boxSticker(onSpot(g, lid), e.value, lid.w / 2);
    },
    thermostat(g, e, {display}) {
      spotText(g, display, String(e.temperature ?? '23°C'), {size: 14.5, fill: '#eef3ee', answer: 'temperature'});
    },
  };
  // A box's number on an opaque shipping sticker over the lid's tape (the lid's top face, `half` its half width): the
  // sticker keeps the digits clear and leaves the seal visible at both ends.
  function boxSticker(lid, number, half) {
    const value = String(number);
    const font = Math.min(20, (half * 2 - 11) * 20 / Stage.textWidth(value, 20, 850), half);
    // A number that reads as another one upside down (6, 9, 69 ...) gets an underline as wide as its digits and a
    // little more, like pool balls. A short one read as a bar beside a lone 9 on the slanted lid (gate, 2026-12-03).
    const needsUnderline = /^[69]+$/.test(value);
    const digits = Stage.textWidth(value, font, 850), line = Math.max(digits + 6, font * 1.3);
    const labelWidth = Math.min(half * 2 - 3, Math.max(digits + 12, needsUnderline ? line + 6 : 0));
    const label = make('g', {class: 'cg-face'}, lid);
    make('rect', {x: -labelWidth / 2, y: -font / 2 - 5.5, width: labelWidth, height: font + 11, rx: 1.8, fill: '#fffdf6'}, label);
    make('text', {x: 0, y: font * (needsUnderline ? .24 : .35), 'text-anchor': 'middle', 'font-size': font, 'font-weight': 850, fill: INK, 'data-answer': 'value'}, label).textContent = value;
    if (needsUnderline) {
      make('path', {d: `M${-line / 2} ${font * .47} h${line}`, fill: 'none', stroke: INK, 'stroke-width': Math.max(1.4, font * .07), 'stroke-linecap': 'round'}, label);
    }
  }
  // Remove everything a drawing made except its name and tag plates (and the groups that hold them).
  function keepPlates(node) {
    for (const child of [...node.children]) {
      if (child.classList.contains('cg-pill')) continue;
      if (child.querySelector('.cg-pill')) keepPlates(child);
      else child.remove();
    }
  }
  // The picture's solid body, from the column outline stage-pictures.py keeps (p.body: per run of columns, the tops
  // left to right, then the bottoms back): each column's x, top and bottom on the object's grid.
  const columns = p => p.columns ??= (p.body ?? []).flatMap(poly => {
    const n = poly.length / 4, out = [];
    for (let i = 0; i < n; i++) out.push({x: poly[2 * i] - p.ax, top: poly[2 * i + 1] - p.ay, bottom: poly[poly.length - 1 - 2 * i] - p.ay});
    // The outline runs straight from one column's corner to the next: each column reaches as far as its neighbour.
    return out.map((c, i) => ({x: c.x, top: Math.min(c.top, out[i + 1]?.top ?? c.top), bottom: Math.max(c.bottom, out[i + 1]?.bottom ?? c.bottom)}));
  });
  // A name or tag plate sits next to the picture's body as the code drawing set it next to its own shape: it slides
  // until its gap to the body is GAP, the shortest way of three (straight out from the body's middle, up or down, left
  // or right). A plate the picture covers moves off it, and one the picture left far away comes back to it.
  const GAP = 5.5;
  const gapTo = (cols, x, y, w, h) => Math.min(...cols.map(c => Math.hypot(Math.max(0, c.x - (x + w), x - (c.x + 4)),
    Math.max(0, c.top - (y + h + 2), y - c.bottom))));
  function clearPlates(g, p) {
    const cols = columns(p);
    if (!cols.length) return;
    const cx = cols.reduce((t, c) => t + c.x + 2, 0) / cols.length, cy = cols.reduce((t, c) => t + (c.top + c.bottom) / 2, 0) / cols.length;
    const stacked = [];
    for (const plate of g.querySelectorAll('.cg-pill')) {
      if (plate.stackOn) { stacked.push(plate); continue; }
      // The plate's box on the picture's grid: a plate may sit in a moved group the code drawing made.
      const box = plate.querySelector('.cg-pill-box');
      let [x, y, w, h] = ['x', 'y', 'width', 'height'].map(k => +box.getAttribute(k));
      for (let n = plate.parentElement; n && n !== g; n = n.parentElement) {
        const m = n.transform?.baseVal.consolidate()?.matrix;
        if (m) [x, y, w, h] = [m.a * x + m.e, m.d * y + m.f, m.a * w, m.d * h];
      }
      const vx = x + w / 2 - cx, vy = y + h / 2 - cy, len = Math.hypot(vx, vy) || 1;
      // Each way: a unit step u and the step count s0 that brings the plate's middle level with the body's middle.
      const ways = [[vx / len, vy / len, -len], [0, Math.sign(vy) || 1, -Math.abs(vy)], [Math.sign(vx) || 1, 0, -Math.abs(vx)]];
      let best = null;
      for (const [ux, uy, s0] of ways) {
        const gapAt = t => gapTo(cols, x + ux * t, y + uy * t, w, h);
        if (gapAt(s0) >= GAP) continue;              // this way never meets the body
        let lo = s0, hi = Math.max(0, s0) + 8;
        while (gapAt(hi) < GAP && hi < 400) hi = hi * 2 + 8;
        for (let k = 0; k < 24; k++) { const t = (lo + hi) / 2; if (gapAt(t) < GAP) lo = t; else hi = t; }
        if (!best || Math.abs(hi) < Math.abs(best[2])) best = [ux, uy, hi];
      }
      if (best) plate.setAttribute('transform', `translate(${(best[0] * best[2]).toFixed(1)} ${(best[1] * best[2]).toFixed(1)})`);
    }
    // A plate stacked on another (a tag over a role pill) slides as that one did, keeping its place over it.
    for (const plate of stacked) { const t = plate.stackOn.getAttribute('transform'); if (t) plate.setAttribute('transform', t); }
  }
  function pictured(name, type) {
    // A scale model in an assembly diagram. Keep the car and its wheels
    // at one ratio, including their floor anchors and connection outlines.
    const model = (e, p) => {
      if (!p || e.scaleModel !== true || (name !== 'car' && name !== 'wheel')) return p;
      const k = .85;
      return {...p, w:p.w*k, h:p.h*k, ax:p.ax*k, ay:p.ay*k, columns:null,
        body:p.body.map(poly => poly.map(v => v*k))};
    };
    const pictureOf = e => {
      const state = STATES[name]?.(e);
      return state === null ? null : model(e, PICTURES[state === undefined ? name : `${name}.${state}`] ?? null);
    };
    return {...type,
    // parts (v2.63): named floor points a line may leave from or come to (fromPart, toPart). A pictured type names
    // them in floorSpots: spots its render records on the floor (z 0), so the point is where the picture shows it and
    // moves with a new render.
    ...type.floorSpots && {parts: e => {
      const p = pictureOf(e), at = {};
      for (const k of type.floorSpots) {
        const s = p?.spots?.[k];
        if (s) at[k] = [e.x + (s.x / 14 + s.y / 7) / 2, e.y + (s.x / 14 - s.y / 7) / 2];
      }
      return at;
    }},
    // The shape a line stops at is the picture's own body (p.body, from its render), not a box given by hand: the two
    // used to live apart and drifted (a line ending in the air by mug 4.1 and network-cable 8.1; check-gallery found
    // 106 such objects, computing-basics request 119). An object drawn in code (no picture for this state) keeps its
    // own outlines.
    // ownOutline: the type keeps its hand-set outline on purpose. The analog thermometer's stand is so thin that a line
    // reaching its body ends at the foot, and a value arriving there always sits on the name beside it (4.1 analog-digital,
    // 2026-12-11); its outline stops the line where the code drawing's dial did.
    outlines: e => {
      const p = type.ownOutline ? null : pictureOf(e);
      if (!p?.body?.length) return type.outlines?.(e) ?? [];
      const [X, Y] = P(e.x, e.y);
      return p.body.map(poly => {
        const points = [];
        for (let k = 0; k < poly.length; k += 2) points.push([X + poly[k] - p.ax, Y + poly[k + 1] - p.ay]);
        return points;
      });
    },
    draw(g, e) {
      // The code drawing first: it checks the entry (a die's value, a calculator's digits) and places the plates.
      type.draw(g, e);
      const state = STATES[name]?.(e);
      if (state === null) return;
      const key = state === undefined ? name : `${name}.${state}`, p = model(e, PICTURES[key]);
      if (!p) throw new Error(`Stage.objects.${name}: no picture "${key}" (dist/shared/stage/objects/${key}.png).`);
      keepPlates(g);
      const image = make('image', {href: `${PICTURE_DIR}${key}.png`, x: -p.ax, y: -p.ay, width: p.w, height: p.h, class: 'cg-picture'});
      g.prepend(image);
      // The body as invisible solid shapes: what lines meet and plates keep off (the checkers measure it too).
      const body = make('g', {class: 'cg-solid cg-picture-body'});
      for (const poly of p.body ?? []) make('polygon', {points: poly.map((v, k) => k % 2 ? v - p.ay : v - p.ax).join(' '), fill: 'transparent', stroke: 'none'}, body);
      image.after(body);
      // Material samples keep the ball silhouette. Short strokes magnify facet orientations.
      if (name === 'ball' && e.facetSample != null) {
        const {metal, tilt} = e.facetSample;
        if (typeof metal !== 'boolean' || ![0, 1, 2].includes(tilt)) throw new Error('ball.facetSample: metal and tilt');
        const layer = make('g', {class:'cg-solid', transform:'translate('+(.488*p.w-p.ax)+' '+(.427*p.h-p.ay)+') scale('+(p.w/86)+')'}, g);
        make('circle', {r:39, fill:metal?'#691827':'#c6363a', opacity:0.94}, layer);
        make('ellipse', {cx:-9, cy:-16, rx:11+5*tilt, ry:6+3*tilt, fill:metal?'#ff6455':'#fffdf8', opacity:1-.23*tilt}, layer);
        for (let j=-1; j<=1; j++) {
          const x=19*j, y=11*j*tilt/2;
          make('line', {x1:x-7, x2:x+7, y1:13+y, y2:13-y, stroke:'#ffede0', 'stroke-width':4, 'stroke-linecap':'round'}, layer);
        }
      }
      // Rim witness mark, in fractions of the rendered wheel picture.
      if (name === 'wheel' && e.rimMark != null) {
        if (!['front', 'top'].includes(e.rimMark)) throw new Error('wheel.rimMark: front or top');
        const top = e.rimMark === 'top';
        make('circle', {class:'cg-solid', cx:p.w*(top ? .39 : .75)-p.ax,
          cy:p.h*(top ? .175 : .63)-p.ay, r:p.w*.079, fill:'#ffb434', stroke:INK, 'stroke-width':2}, g);
      }
      clearPlates(g, p);
      if (OVERLAYS[name] && (name !== 'coffee-machine' || e.state != null)) { const layer = make('g', {class: 'cg-solid'}); image.after(layer); OVERLAYS[name](layer, e, p.spots ?? {}); }
    }};
  }

  const objects = {
    size, picture, personColors, randomPersonColor, pickPersonColors, icons, pixels: PIXEL, ringPlaces,

    // A person: the common person icon (a round head over rounded shoulders) on a small light base, facing the
    // reader, with the gradient, ink outline and top highlight of the blocks. color: one of personColors' keys
    // (indigo by default). label: the pill over the head ('사람' by default; false for none). sub, tone: the pill's
    // second line and tone, for a recap step that names what the person does. mark: 'ok' | 'no', a tick or cross
    // badge on the chest for a result the person got.
    person: {
      footprint: size.person.base + 1.6,
      outlines: e => [boxOutline(e.x, e.y, size.person.base + .4, size.person.base + .4, size.person.h)],
      draw(g, e) {
        const key = e.color ?? 'indigo';
        if (!personColors[key]) throw new Error(`Stage.objects.person: no colour "${key}". Use one of ${Object.keys(personColors).join(', ')}.`);
        const B = size.person.base;
        block(g, 0, 0, {w: B, d: B, h: 4, color: 'base', r: 4});
        const [x, y] = P(0, 0, 4);
        const body = make('g', {class: 'cg-solid', 'data-color': key}, g);
        // The shoulders are round, so their foot on the base is a circle seen on the grid: an ellipse half as tall as wide.
        const shoulders = `M${x - 20} ${y}V${y - 8}C${x - 20} ${y - 22} ${x - 10} ${y - 28} ${x} ${y - 28}C${x + 10} ${y - 28} ${x + 20} ${y - 22} ${x + 20} ${y - 8}V${y}A20 10 0 0 1 ${x - 20} ${y}Z`;
        const shine = {fill: 'none', stroke: '#fff', 'stroke-opacity': .7, 'stroke-width': 1.5, 'stroke-linecap': 'round'};
        make('path', {d: shoulders, fill: `url(#cg-person-${key}-side)`, stroke: INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round'}, body);
        make('path', {d: `M${x - 15} ${y - 13}C${x - 13} ${y - 20} ${x - 7} ${y - 24} ${x} ${y - 24.5}`, ...shine}, body);
        make('circle', {cx: x, cy: y - 41, r: 11, fill: `url(#cg-person-${key}-top)`, stroke: INK, 'stroke-width': 1.8}, body);
        make('path', {d: `M${x - 7} ${y - 45}A7.5 7.5 0 0 1 ${x - 1} ${y - 48.5}`, ...shine}, body);
        // mark: 'ok' | 'no' — a round badge on the chest, a green tick or a red cross, so a person's result (passed,
        // turned away) shows on the person itself and not only in its pill (blind review of 2026-12-06, B).
        // mark: {text, tone} instead puts a short word or number on the badge in that pill tone (amber by default), for
        // what the person holds now (3 photos handed to them; crowdsourcing round 1 B).
        // reveal: 'mark' makes the badge wait for the flowing value, as a device's tag does (linux free-software 4).
        const markHolder = waits(e, 'mark') ? Stage.result(body) : body;
        if (e.mark && typeof e.mark === 'object') {
          const [bg, fg] = Stage.tones[e.mark.tone ?? 'amber'];
          const badge = make('g', {class: 'cg-mark', 'data-answer': 'person-mark'}, markHolder);
          make('circle', {cx: x, cy: y - 13, r: 11, fill: bg, stroke: fg, 'stroke-width': 2}, badge);
          make('text', {x, y: y - 8, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 850, fill: fg}, badge).textContent = String(e.mark.text);
        } else if (e.mark) {
          const ok = e.mark === 'ok', [bg, fg] = Stage.tones[ok ? 'green' : 'red'];
          const badge = make('g', {class: 'cg-mark', 'data-answer': 'person-mark'}, markHolder);
          make('circle', {cx: x, cy: y - 12, r: 8.5, fill: bg, stroke: fg, 'stroke-width': 2}, badge);
          const d = ok ? `M${x - 4} ${y - 12}L${x - 1} ${y - 9}L${x + 4.5} ${y - 15}` : `M${x - 3.5} ${y - 15.5}L${x + 3.5} ${y - 8.5}M${x + 3.5} ${y - 15.5}L${x - 3.5} ${y - 8.5}`;
          make('path', {d, fill: 'none', stroke: fg, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, badge);
        }
        const label = e.label ?? '사람';
        // labelLift (linux/bottlenecks): px the plate stands higher, off the head. Left out, as before; 9 for new lessons.
        if (label) pill(g, x, y - (e.sub ? 75 : 68) - (e.labelLift ?? 0), label, {sub: e.sub, tone: e.tone ?? 'paper'});
      },
    },

    // A keyboard: a wide board with four rows of keys, the number keys 1–6 at the back, two rows of letter keys and a
    // long space bar at the front, the rows staggered by their wider end keys as on a real keyboard (blind gate of
    // 2026-12-02: two rows of three read as a keypad or a die). typed: the numbers typed (their keys are green and
    // framed, the same height as the rest). The name plate stands off the front edge, clear of the board.
    keyboard: {
      footprint: KEYBOARD.w + 1,
      outlines: e => [boxOutline(e.x, e.y, KEYBOARD.w, KEYBOARD.d, KEYBOARD.h + KEYBOARD.cap)],
      draw(g, e) {
        block(g, 0, 0, {w: KEYBOARD.w, d: KEYBOARD.d, h: KEYBOARD.h, color: 'base', r: 7});
        const across = KEYROWS[0].reduce((sum, [u]) => sum + u, 0) * KEYBOARD.key;
        // From the back row to the front, and left to right, so a nearer key is drawn over a farther one.
        KEYROWS.forEach((row, r) => {
          const ky = (1.5 - r) * KEYBOARD.row;
          let left = -across / 2;
          for (const [u, number] of row) {
            const kx = left + u * KEYBOARD.key / 2;
            left += u * KEYBOARD.key;
            const typed = number != null && (e.typed ?? []).includes(number);
            block(g, kx, ky, {w: u * KEYBOARD.key - .2, d: KEYBOARD.row - .2, h: KEYBOARD.cap, z: KEYBOARD.h, r: 4, color: typed ? 'keyOn' : 'key', shadow: false});
            if (number == null) continue;
            // The digit is printed on the key's top face, so it lies flat on the grid with the key.
            const cap = make('g', {transform: topMatrix(kx, ky, KEYBOARD.h + KEYBOARD.cap)}, g);
            make('text', {x: 0, y: 5, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 850, fill: typed ? '#24521c' : '#6b7a74', 'data-answer': 'key'}, cap).textContent = number;
            // A pressed key is green and framed (a ring on its top face around the digit): the state reads without colour
            // too (guide 5.3). A ring, not an underline: on a top face 'under' runs aslant and a bar reads as a digit.
            if (typed) make('rect', {x: -7.5, y: -7.6, width: 15, height: 15, rx: 3.5, fill: 'none', stroke: '#24521c', 'stroke-width': 1.8, class: 'cg-mark'}, cap);
          }
        });
        // The name plate right of the middle of the front edge, below it, its corner clear of the edge.
        // nameSide 'right': mirrored, right of the middle, clear of a line coming in from the front left (v2.55).
        // sub: a second line on that plate, what kind of device it is (os/devices: Character device). Left out, as before.
        if (e.nameSide === 'right') pill(g, ...plus(P(KEYBOARD.w * .12, -KEYBOARD.d / 2), 6, e.sub ? 28 : 20), '키보드', {align: 'left', sub: e.sub});
        // nameSide 'above': level over the back corner, where a plate at the left would make the whole scene wider
        // (os/interrupts: the keyboard stands at the figure's left end).
        else if (e.nameSide === 'above') pill(g, ...plus(P(-KEYBOARD.w / 2, KEYBOARD.d / 2, KEYBOARD.h + KEYBOARD.cap), 0, -22), '키보드');
        else pill(g, ...plus(P(-KEYBOARD.w * .12, -KEYBOARD.d / 2), -6, 20), '키보드', {align: 'right'});
      },
    },

    // A framed photo standing on a base.
    photo: {
      footprint: BASE * 2 + 1.2,
      outlines: e => [boxOutline(e.x, e.y, BASE * 2, BASE * 2, 8), boxOutline(e.x, e.y, 3.4, .32, 34, 8)],
      draw(g, e) {
        block(g, 0, 0, {w: BASE * 2, d: BASE * 2, h: 8, color: 'base', r: 7});
        block(g, 0, 0, {w: 3.4, d: .32, h: 34, z: 8, r: 2, color: 'frame', shadow: false});
        picture(make('g', {transform: faceMatrix(0, -.16, 8 + 17)}, g), 23);
        // nameSide 'right': at the right corner, clear of a line coming in from the front left (v2.55).
        if (e?.nameSide === 'right') pill(g, ...plus(P(BASE, BASE), 4, 26), '사진');
        else pill(g, ...plus(P(-BASE, -BASE), -4, 26), '사진');
      },
    },

    // A computer: a large block with a computer icon and its name on top. tag: a short word on the pill just above it (what
    // it was asked to do); hidden: show '?' in gray instead. done: a green block once a result has arrived. reveal: 'tag'
    // makes the tag wait for the flowing value (with tagTone: 'green', a result that arrives). Leave tag out for a computer with no pill. role: what it is
    // to the others (D3: '클라이언트'), a paper plate over it, under the tag (docs/stage-objects.md 2.3).
    computer: {
      footprint: HALF * 2 + 1.2,
      outlines: e => [boxOutline(e.x, e.y, HALF * 2, HALF * 2, size.computer.h)],
      draw(g, e) {
        // done: the block turns green once a result has arrived (guide 5.3, B: the state shows on the object, not only on
        // its pill). Off unless a lesson sets it, so published figures stay as they are (8.7 web-http).
        // harmed: the block turns red once something has harmed it (10.5 malware: the computer malware got into), the
        // same rule as done in the other colour.
        const {top: [cx, cy]} = receivedBlock(g, e, {w: HALF * 2, d: HALF * 2, h: size.computer.h, color: e.harmed ? 'red' : e.done ? 'green' : 'tripBlue', r: 10});
        // The icon and the name sit level on the block, like a label on it (as on the reference site); only writing on
        // a surface (a key's digit, a board's rows) follows the grid.
        // The same icon size and places as a device box's (docs/stage-objects.md 2.3).
        icon(g, cx, cy - DEVICE.normal.lift, icons.computer, DEVICE.normal.icon).classList.add('cg-icon');
        gapMark(g, e, HALF, size.computer.h);
        make('text', {x: cx, y: cy + DEVICE.normal.base, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 850, fill: INK}, g).textContent = '컴퓨터';
        // The pill is amber (gray while hidden). tagTone: 'green' for a pill that shows a finished result (8.1 networks: the
        // whole photo received in 4 s), so the result step changes in colour as well as in words (guide 5.3).
        rolePlates(g, {role: e.role, tag: e.hidden ? '?' : e.tag, tagTone: e.hidden ? 'gray' : (e.tagTone ?? 'amber'), reveal: e.hidden ? undefined : e.reveal}, cx, P(-HALF, HALF, size.computer.h)[1] - 20);
      },
    },

    // A monitor on a stand. result: the text it shows; photo: {scale, gray} shows the sample photo instead.
    // Shown content waits for the flowing value. A source screen sets revealOnArrival: false to keep its copy visible.
    // name: its name pill right of the stand's right corner ('화면'); a lone screen is named (guide 5.2).
    // sub, tone: the pill's second line and the pill's tone (a state the reader names: '안 켜짐' in gray).
    // facing: 'viewer' selects the larger display (docs/stage-objects.md 2.1 T4, guide 3.1 좌표 평면): the same flat
    // foot, thin neck and frame, a level glass w by h (screen units, 340 by 190), and on it a plot drawn face on, or
    // result in big words. Its name is beside its foot (nameSide: 'left' for the other side). A screen is where a flow
    // arrives: values come to it, its lines meet its foot from the front (the -y or +x side; behind it a line would
    // pass under the glass).
    // ui: contents of the viewer glass: controls, a window or menu, text, geometry, or a photo overlay (D10/D16/D17).
    //   A window's rows: bar: false leaves out its title bar; reveal: n makes rows n, n + 1, … wait for the flowing value.
    // plot: {title, titleTone, x, y, series, gaps, reveal}
    //   title: the plot's name, top left on the glass (a level word; titleTone puts it on a pill of that tone).
    //   x, y: the axes, {name, unit, min, max, ticks, labels, step, zero}: name and unit are written 'name (unit)';
    //     ticks: the values with a tick (a list; false for none; a few round values when left out); labels: what the
    //     ticks say, a function of the value or a {value: words} map (only those ticks are named); step: the x
    //     distance between a series' values (1); zero: false hides the dashed zero line drawn when 0 is inside y.
    //   series: up to three, told apart by line, mark shape and colour: [{name, values | points | fn, kind, marks,
    //     label, drop, order, tone, reveal}]. values: y at x.min, x.min + step, …; points: [[x, y], …]; fn: x => y
    //     (with from, to, samples); kind: 'line' (straight, the default), 'smooth', 'bar' (bars in slots, side by side
    //     for two bar series), 'dots' (marks only), 'scatter' (one mark per pair, including repeated x values),
    //     or 'interval' (horizontal bars, intervals: [[start, end, lane], …]). The mark options below apply to
    //     lines and dots; marks selects the x values that get a mark, or true for every point.
    //     label: write each mark's value in it (or each bar's over it); drop: 'x' (or true), 'y' or 'both', a dashed
    //     line from each mark to that axis; order: number the marks 1, 2, 3 in the order given (only when the axis
    //     does not show the order); tone: its colour; name: its name, top right with a sample of its line and mark;
    //     tag (v2.71): words written beside each of its marks on the glass, on a side with room (a point's own name,
    //     'P', '돌린 점', where a small screen has no room for the names' legend).
    //   gaps: brackets with words: {from, to, text} in a row of their own under the x ticks' words, the words right
    //     under the bracket (say what it is: '간격 0.001초'), or {axis: 'y', from, to, at, text} beside x = at; tone
    //     (amber).
    //   fill (on a line series): {from, to} or a list of them, the area under the line over that x range, in the
    //     series' colour (a density's probability over a range); reveal: true on one makes it wait on its own.
    //   arrow (on a line series): true ends it in an arrowhead at its last point (a vector).
    //   x.zero: true draws the dashed x = 0 line when 0 is inside x (y's is drawn unless y.zero is false).
    //   equal: true gives both axes the same unit length, so angles drawn in the plot are true.
    //   gapRow: true keeps the gaps' row under the x ticks even with no gap, so the plot keeps its size across steps.
    //   reveal: true on the plot, a series or a gap makes it wait for the flowing value (Stage.result).
    // No word in a plot has a superscript or subscript letter: the screen stops with an error naming it.
    screen: {
      footprint: e => e.facing === 'viewer' ? 4.6 : STAND * 2 + 1.4,
      outlines: facingOutlines,
      draw: facingScreen,
    },

    // A name laid over the scene (a region's name in a recap step). at: [X, Y] on the screen, text, sub (a second
    // line), align: which edge of the pill sits on X ('left' | 'right' | 'center'), tone (default: teal when the text,
    // or the first part of sub, is one of the lesson's terms, paper otherwise; guide 5.3).
    // reveal: the key of the object whose arriving value shows this name (a name an assignment gives, b = a: the plate
    // 'b' waits for the value that reaches its board; programming request 93, v2.54). Until then it is hidden while the
    // values flow; a stopped figure shows it, as every result.
    label: {
      overlay: true,
      draw: (g, e) => {
        if (e.reveal != null && typeof e.reveal !== 'string') throw new Error(`Stage.objects.label: reveal is the key of the object whose arriving value shows the name ("${e.text}"), not ${JSON.stringify(e.reveal)}.`);
        const holder = e.reveal ? Stage.result(g) : g;
        if (e.reveal) holder.dataset.owner = e.reveal;
        pill(holder, e.at[0], e.at[1], e.text, {tone: e.tone ?? Stage.nameTone(e.text, e.sub), sub: e.sub, size: 14.5, align: e.align});
      },
    },

    // A sheet of paper standing right on the floor as a thin board along the grid's x axis, its writing on the front
    // face (guide 5.2). It holds a title or plain lines (rows of words, centred, w wide: 124 by default), or a table:
    // head and rows (each row an array of cells), drawn with each row standing as a column (header column on the
    // left, see tableColumns), as wide as its words need or w if wider. dx: where the board stands along x from its
    // floor point (screen units; -w / 2 puts the point at the board's right end, w / 2 at its left end, so a line can
    // leave from an end); reveal: what shows only when a flowing value arrives — a row index for the whole row (a
    // table's column), or [row, cell] for one cell. Its one name (guide 5.2; two stop with an error): tab, on a plate
    // centred above its top edge (tabTone: a pill tone; by default teal for a term's name, paper otherwise; the place of a standing object's name,
    // docs/stage-objects.md 2.1 T3), name, under the foot or beside it with nameSide: 'left' | 'right' (when a line
    // comes in from below), or title, its first line. rowTone: {index: tone} writes a plain row's words in that pill tone's ink (a row
    // to point at, such as the line a run stopped on; guide 5.3). marked: a table's row indexes (its columns as drawn)
    // marked green with a frame, the one found or read, as a slot row's marked cells (guide 5.3). [row, cell] marks one
    // cell alone, and its frame waits with it when reveal names the same cell (os/device-drivers round 1 B: a slot that
    // was written differed from the step before by its words only).
    // before: ['old line', …]: on a sheet of lines, the words a revealed line replaces, shown until the new ones arrive
    // (a table's was does the same per cell).
    // lineTag: {row, text, tone} (or a list of them): a tag on one plain row, a plate just past the board's right end at
    // that row's height, the row's words in the tag's ink (tone: a pill tone, teal by default as a term's). A term that
    // names one line of code (a breakpoint, a base case, an elif, a function's definition) goes there, not under the
    // sheet (guide 5.2, v2.29).
    // rowGap: extra height between plain rows, so tags on neighbouring rows keep 6 px (os/shell). Left out, as before.
    // A tag's reveal: true makes it wait for the flowing value (os/shell: who asked is written when the request arrives).
    // markTuck: draws the frame of a cell marked alone this much narrower at each side, so it stands clear of the header
    // beside it; rules: false leaves out the rules between a table's rows, so no rule runs along the frame's edge
    // (os/vfs round 1 F). Both left out, as before.
    // reveal: ['marked'] makes the green frame wait for the flowing value (os/interrupts: the row is found only when the
    // number reaches the table). Left out, as before.
    // harmed: true paints the board itself the red of a thing harmed or lost (guide 5.3 red), so a sheet whose state
    // changed reads apart by its colour, not by red words alone (linux/copy-move-remove round 1 B: a freed inode).
    // reveal: 'harmed' (with harmed: true) makes that red wait for the flowing value, as a device's does
    // (parallel-distributed/safety-liveness: a promise is broken only when the run's result reaches it). Left out, as before.
    // wrong: a table's row indexes marked red with a frame, the one that came out false or failed (a counterexample, guide
    // 5.3; math/why-proof 2026-12-08: an unmarked false column read as one not checked yet).
    // wrongCells: [[record, cell], ...] frames single cells in red, as marked does in green (wrong takes whole columns only).
    // was: the cells before the value arrives, one list per record as rows (null: nothing); a cell that waits (reveal)
    // shows its old words until then instead of standing empty (database/timestamp-optimistic, 2026-12-24).
    sheet: {
      footprint: 5,
      outlines: e => { const {w, h} = sheetSize(e); return panelOutline(e, w, h, e.dx ?? 0); },
      draw(g, e) {
        oneName('sheet', e, ['title', 'tab', 'name']);
        for (const gone of ['cols', 'edge']) if (e[gone] != null) throw new Error(`Stage.objects.sheet: no ${gone} any more. A table sizes its columns by their words; give w for a wider board.`);
        const {w, h, columns, fields, spare} = sheetSize(e), dx = e.dx ?? 0, half = w / 2;
        const board = standingSheet(g, w, h, dx, false, e.harmed ? 'red' : null, waits(e, 'harmed')), {face, words} = board;
        let y = -h / 2;
        if (e.title) {
          faceText(board, words, 0, y + 20, e.title, 14, 800, INK);
          y += SHEET.title;
        }
        // picture: true puts the stage's sample photo on the face under the title (a saved photo file: the sheet then
        // reads as a photo, not as words, files-folders round 1 fresh reviewer A).
        // picture: [[colour, …], …] (colour names as in pixels) puts that picture's cells there instead, the same cells
        // as a slots-grid picture pasted onto the page ('white' cells are an empty slot; intellectual-property round 1 B).
        if (e.picture) {
          if (isTable(e)) throw new Error('Stage.objects.sheet: a picture goes on a sheet of lines, not on a table.');
          const height = pictureHeight(e);
          const at = make('g', {transform: `translate(0 ${(y + SHEET.pad / 2 + height / 2).toFixed(1)})`}, words);
          if (Array.isArray(e.picture)) {
            const rows = e.picture.length, cols = Math.max(...e.picture.map(r => r.length)), side = (height - 12) / rows;
            const cells = make('g', {'data-answer': 'picture'}, at);
            e.picture.forEach((row, r) => row.forEach((name, c) => {
              make('rect', {x: ((c - cols / 2) * side).toFixed(1), y: ((r - rows / 2) * side).toFixed(1), width: side.toFixed(1), height: side.toFixed(1),
                fill: colourOf(name, 'sheet'), stroke: '#8a9590', 'stroke-width': 1}, cells);
            }));
          } else picture(at, height - 10);
          y += height;
        }
        const reveal = e.reveal ?? [];
        const hidden = (i, c) => reveal.includes(i) || reveal.some(r => Array.isArray(r) && r[0] === i && r[1] === c);
        const tags = [].concat(e.lineTag ?? []);
        if (tags.length && isTable(e)) throw new Error('Stage.objects.sheet: lineTag points at a line of words, not at a table.');
        for (const t of tags) if (!(Number.isInteger(t.row) && t.row >= 0 && t.row < (e.rows ?? []).length) || !t.text)
          throw new Error(`Stage.objects.sheet: lineTag needs row (0 to ${(e.rows ?? []).length - 1}) and text.`);
        const tagOf = i => tags.find(t => t.row === i);
        if (!isTable(e)) {
          if (e.topPad) y += SHEET_TOP_PAD;
          // rowMarked (linux/system-logs): the plain rows picked out (found, kept) stand in a green frame, as a table's marked
          // cells do, so they read apart from the rest by shape and not by the words' ink alone (guide 5.3). Left out, as before.
          for (const i of e.rowMarked ?? []) make('rect', {x: -half + 9.5, y: y + 18 + i * (SHEET.row + (e.rowGap ?? 0)) - (e.rowMarkedLow ? 15.5 : 16.5), width: w - 15.5, height: e.rowMarkedLow ? 24 : 22, rx: 4,
            fill: Stage.tones.green[0], stroke: Stage.tones.green[1], 'stroke-width': 1.6, class: 'cg-mark'}, face);
          // rowBand (linux/handmade-container): the same rows on a pale green ground from edge to edge, with no frame: rows picked
          // out one after another grow into one band, where frames would crowd the words and each other.
          // bandWaits (parallel-distributed/leader-follower): the ground under a row that waits (reveal) waits with it, so no empty
          // band stands there before the line arrives. Left out, as before.
          for (const i of e.rowBand ?? []) make('rect', {x: -half + 5, y: y + 13 + (i - .5) * (SHEET.row + (e.rowGap ?? 0)), width: w - 6, height: SHEET.row + (e.rowGap ?? 0),
            fill: Stage.tones.green[0], class: 'cg-mark'}, e.bandWaits && hidden(i, 0) ? Stage.result(face) : face);
          (e.rows ?? []).forEach((line, i) => faceText(board, hidden(i, 0) ? Stage.result(words) : words, 0, y + 18 + i * (SHEET.row + (e.rowGap ?? 0)), line, 14.5, 750,
            e.rowTone?.[i] ? Stage.tones[e.rowTone[i]][1] : e.rowMarked?.includes(i) ? Stage.tones.green[1] : tagOf(i) ? Stage.tones[tagOf(i).tone ?? 'teal'][1] : INK));
          // before: the line that stands there until the new one arrives, by row (database/tuning: '찾기 100번: 90초' stays
          // readable until '1초' lands on it). A row without one waits empty, as before.
          (e.before ?? []).forEach((line, i) => { if (line != null && hidden(i, 0)) faceText(board, Stage.until(words), 0, y + 18 + i * (SHEET.row + (e.rowGap ?? 0)), line, 14.5, 750, INK); });
          // A line's tag: a plate level with the screen just past the board's right end, at that line's height, and the
          // line's words in the tag's ink, so a term names one line and not the whole sheet (v2.29: '중단점', '기저 조건',
          // 'elif' and '함수 정의' beside or under a code sheet read as the sheet's name in seven lessons' reviews).
          const [ox, oy] = P(dx / 14, -SHEET.depth / 2, h / 2);
          // gap: more room between the board and the tag (database/write-ahead-log: 1.5 px read as touching).
          for (const t of tags) pill(t.reveal ? Stage.result(g) : g, ox + half + 10 + (t.gap ?? 0), oy + SHEET.depth * 3.5 + y + 18 + t.row * (SHEET.row + (e.rowGap ?? 0)) - 5, t.text, {tone: t.tone ?? 'teal', align: 'left'});
        } else {
          const body = fields * SHEET.field, marked = [].concat(e.marked ?? []), wrong = [].concat(e.wrong ?? []);
          // Under the words: the header column's fill, a thin rule between two data columns, and a rule between the
          // rows of the table across the data. (Every other column used to lie on a band; a fresh reviewer read the
          // band as 'the column being written now', state-trace 2026-12-07, so the columns are parted by rules.)
          let left = -half + SHEET.edge;
          const placed = columns.map(c => { const width = c.width + spare, at = {...c, left, width}; left += width; return at; });
          // The rules between rows go under the marked columns' frames: a rule across a green or red frame read as a line
          // through the cell (math/why-proof review 2 F, 2026-12-08).
          const data = placed.find(c => !c.head)?.left ?? -half;
          if (e.rules !== false) for (let k = 1; k < fields; k++) make('rect', {x: data, y: y + 1.5 + k * SHEET.field - .6, width: half - data, height: 1.2, fill: '#9ecfc0', class: 'cg-band cg-rule'}, face);
          for (const c of placed) {
            if (c.head) make('rect', {x: c.left, y: y + 3, width: c.width, height: body - 2, rx: 3, fill: '#d0f2e9'}, face);
            else if (marked.includes(c.record)) make('rect', {x: c.left + 1.5, y: y + 2.5, width: c.width - 3, height: body - 1, rx: 4, fill: Stage.tones.green[0], stroke: Stage.tones.green[1], 'stroke-width': 2, class: 'cg-mark'}, reveal.includes('marked') ? Stage.result(face) : face);
            else if (wrong.includes(c.record)) make('rect', {x: c.left + 1.5, y: y + 2.5, width: c.width - 3, height: body - 1, rx: 4, fill: Stage.tones.red[0], stroke: Stage.tones.red[1], 'stroke-width': 2, class: 'cg-mark cg-wrong'}, face);
            else if (c.record > 0) make('rect', {x: c.left - .6, y: y + 1.5, width: 1.2, height: body, fill: '#9ecfc0', class: 'cg-band cg-rule'}, face);
          }
          const at = list => (c, k) => !c.head && list.some(m => Array.isArray(m) && m[0] === c.record && m[1] === k);
          const one = at(marked), bad = at(e.wrongCells ?? []), tuck = e.markTuck ?? 0;
          for (const c of placed) c.cells.forEach((cell, k) => {
            if (one(c, k)) make('rect', {x: c.left + 1.5 + tuck, y: y + 4 + k * SHEET.field, width: c.width - 3 - tuck * 2, height: SHEET.field - 5, rx: 4, fill: Stage.tones.green[0], stroke: Stage.tones.green[1], 'stroke-width': 2, class: 'cg-mark'}, hidden(c.record, k) ? Stage.result(face) : face);
            else if (bad(c, k)) make('rect', {x: c.left + 1.5, y: y + 4 + k * SHEET.field, width: c.width - 3, height: SHEET.field - 5, rx: 4, fill: Stage.tones.red[0], stroke: Stage.tones.red[1], 'stroke-width': 2, class: 'cg-mark cg-wrong'}, hidden(c.record, k) ? Stage.result(face) : face);
            const holder = !c.head && hidden(c.record, k) ? Stage.result(words) : words;
            const old = !c.head && hidden(c.record, k) ? e.was?.[c.record]?.[k] : null;
            if (old != null) faceText(board, Stage.until(words), c.left + c.width / 2, y + 1.5 + k * SHEET.field + SHEET.field / 2 + 5, old, 14.5, 750, INK);
            faceText(board, holder, c.left + c.width / 2, y + 1.5 + k * SHEET.field + SHEET.field / 2 + 5, cell, c.head ? 13.5 : 14.5, c.head ? 800 : 750, c.head ? '#21584d' : marked.includes(c.record) || one(c, k) ? Stage.tones.green[1] : wrong.includes(c.record) || bad(c, k) ? Stage.tones.red[1] : INK);
          });
        }
        if (e.tab || e.icon) sheetTag(g, w, h, dx, e.tab, e.tabTone, e.icon, 'sheet', e.tabLine);
        if (e.name) sheetName(g, e, w, dx);
      },
    },

    // A small card standing on the floor: one big value and a caption under it (a price tag, a rule, a count).
    // Same paper and edges as a sheet. w: width (default: the value's width with room, at least 96); dx, name and
    // nameSide as for a sheet; reveal: the value shows only when a flowing value arrives; tab, tabTone: a name given
    // to the card itself, on a plate centred above its top edge, as for a sheet (tab or name, not both). The caption is name-plate
    // size (13.5), so it stays 11.5px on the screen wherever the plates do. icon: an icon's name (icons) at the front of
    // the tab only, never on the face (a big icon beside the value read as part of it, 'T A'); headers: inner packet
    // header labels from outside to inside (D22).
    // locked: true draws a big padlock on the face left of the value (a locked note, a ciphertext, CARD_ICON).
    card: {
      footprint: 4,
      outlines: e => panelOutline(e, cardWidth(e), cardHeight(e), e.dx ?? 0),
      draw(g, e) {
        oneName('card', e, ['tab', 'name']);
        const w = cardWidth(e), h = cardHeight(e), dx = e.dx ?? 0;
        if (e.headers) return drawPacket(g, e, w, h, dx);
        const board = standingSheet(g, w, h, dx, true);
        // The header cell (D22): a band across the top with its words ('IP 머리글', '받는 곳: 서버'), the value under it.
        const down = e.head ? CARD_HEAD / 2 : 0;
        if (e.head) {
          make('rect', {x: -w / 2 + 6, y: -h / 2 + 6, width: w - 12, height: CARD_HEAD - 4, rx: 3, fill: '#d0f2e9'}, board.face);
          faceText(board, board.words, 0, -h / 2 + 6 + (CARD_HEAD - 4) / 2 + 4.8, e.head, 13.5, 800, '#21584d');
        }
        const holder = e.reveal ? Stage.result(board.words) : board.words;
        // A locked card's padlock and the words stand side by side in the card's middle, the padlock on the left.
        const room = cardIconRoom(e), words = cardWords(e), mid = room ? (room - CARD_ICON.gap) / 2 - (room + words) / 2 : 0;
        const u = room ? mid + room - (room - CARD_ICON.gap) / 2 + words / 2 : 0;
        // With a caption the two lines sit 3 higher than they did: the caption's foot stood 6 units over the card's
        // bottom edge, under 6 px as soon as a scene drew a little small (v2.55, check-objects.py rehearsal: 3.5 to
        // 5.8 px at 0.8 of size); the value keeps 16 units under the top edge.
        const lift = e.caption ? 3 : 0;
        if (room) icon(board.face, mid, down + (e.caption ? 5 : 0) - lift, iconOf(cardIcon(e), 'card'), CARD_ICON.scale).classList.add('cg-icon');
        faceText(board, holder, u, down + (e.caption ? 4 : 9) - lift, e.value ?? '', 24, 850, INK);
        if (e.caption) faceText(board, board.words, u, down + 24 - lift, e.caption, 13.5, 700, '#5b6f66');
        if (e.tab || e.icon) sheetTag(g, w, h, dx, e.tab, e.tabTone, e.icon, 'card');
        if (e.name) sheetName(g, e, w, dx);
      },
    },

    // A named floor zone that groups several of the same object (guide 5.1 개수: '웹 계층 · 서버 10대'). It lies flat
    // under everything; the objects in it are separate entities placed inside its area. w, d: its size in floor
    // units around (x, y); name: the zone's one name, beside its right corner (teal when it is a term; tone sets it;
    // nameSide: 'inside' by its front corner inside it, 'below' under that corner); icon: an icon's name (icons) at the front
    // of that name plate, as a standing object's tab (2.1 T3), so two zones in one scene are told apart by more than
    // their words (blind gate of 2026-12-02: a network and the Internet read the same; the pairing table gives each its
    // icon, and the Internet, a network of networks, is drawn larger). Lines pass over it; clear: 'all' leaves its border
    // out round them (v2.63). around: ['key', …] (v2.71) leaves the size and place to the stage (stage.js fitZones): w, d, x
    // and y are not written, and the name goes below, or over the back corner with nameSide: 'above'. closed: true (2026-12-23, os/signals round 1 B: a window that was
    // closed looked the same as an open one) turns its floor and edge grey: what it stood for has ended. Left out, as before.
    // cut: true (2026-12-26, programming-languages/parse-trees; with around) also cuts the fitted floor along the screen, level and
    // upright, 'room' px off what it holds: a tree stands in rows on the screen, and the plain floor rectangle round a tree of
    // 13 nodes was twice its size, half of it empty. Its lines end at the edge drawn. Left out, as before.
    zone: {
      layer: -1e5,
      outlines: e => e.ring ? [e.ring.map(([X, Y]) => plus(P(e.x, e.y), X, Y))] : [],
      draw(g, e) {
        const w = e.w ?? 8, d = e.d ?? 6;
        const corners = e.ring ?? [P(-w / 2, -d / 2), P(w / 2, -d / 2), P(w / 2, d / 2), P(-w / 2, d / 2)];
        const points = corners.map(c => c.map(n => n.toFixed(1)).join(',')).join(' '), floor = e.closed ? 'rgba(88, 98, 100, .26)' : 'rgba(138, 229, 208, .21)';
        const edge = {stroke: e.closed ? '#4a5450' : '#388977', 'stroke-width': 1.9, 'stroke-dasharray': e.closed ? '16 4' : '8 5', 'stroke-linejoin': 'round'};
        // clear: 'all' (v2.63) draws the floor and its dashed edge apart, so the gaps cleared round lines and plates
        // break only the edge: one polygon left a pale band along every line across the zone. The edge stays the
        // element with class cg-zone alone; the floor is cg-zone cg-zone-fill (left out wherever a zone is).
        if (e.clear === 'all') {
          make('polygon', {points, fill: floor, class: 'cg-zone cg-zone-fill'}, g);
          make('polygon', {points, fill: 'none', ...edge, class: 'cg-zone'}, g);
        } else make('polygon', {points, fill: floor, ...edge, class: 'cg-zone'}, g);
        // The name is teal when it is one of the lesson's terms, as a name plate is (guide 5.3; computing-basics request 98:
        // '컴퓨팅 시스템' in 1.2 step 6); tone sets it.
        if (e.holds) g.dataset.holds = e.holds;   // check-changes.py: it comes and closes with what stands in it
        if (e.closed) g.dataset.closed = 'true';
        const tone = e.tone ?? Stage.nameTone(e.name);
        // nameSide: 'inside' puts the name inside the zone by its lowest (front) corner, 'below' under that corner, so it
        // reads as the zone's and not as the object standing beside its right edge (computing-basics request 100).
        // 'corner' (v2.54) also puts it inside by the front corner, but as far in as its own width needs to keep 6 px off
        // both front edges: 'inside' stands 2.4 units in whatever its width, so a long name on a narrow zone covered the
        // dashed edges by the corner (math request 144, 10.1 sum-product-rules F in three rounds). Use 'corner'; 'inside'
        // stays as it was for the lessons published with it.
        if (e.nameSide != null && !['inside', 'corner', 'below', 'above'].includes(e.nameSide)) throw new Error(`Stage.objects.zone: no nameSide "${e.nameSide}". Use 'corner', 'inside', 'below' or 'above', or leave it out.`);
        // clear: true leaves the border out round the objects standing in it and their plates; 'all' (v2.63) also round
        // every line and plate over it (stage.js clearZones). New lessons use 'all'; true stays as it was for the lessons
        // published with it.
        if (e.clear != null && ![true, false, 'all'].includes(e.clear)) throw new Error(`Stage.objects.zone: no clear "${e.clear}". Use true, 'all' or leave it out.`);
        const plateWidth = !e.name ? 0 : (e.icon ? Stage.textWidth(e.name, 13.5, 750) + 22 + PLATE_ICON + 5 : Stage.textWidth(e.name, 13.5, 750) + 22);
        // The front edges climb half a pixel for each pixel across: the plate's lower corners, half its width out, stand
        // that much higher; 13.5 is half its height and its shadow, 6.7 the 6 px gap measured upright on those edges.
        // A cut zone's name stands by the middle of its level edge: rowEnd(1, …) under the lowest one ('inside': on it, between two
        // leaves of the last row), rowEnd(-1, …) over the highest.
        const rowEnd = (sign, off) => {
          const Y = Math.max(...e.ring.map(p => sign * p[1])) * sign, xs = e.ring.filter(p => p[1] === Y).map(p => p[0]);
          return [(Math.min(...xs) + Math.max(...xs)) / 2, Y + off];
        };
        const [at, align] = e.nameSide === 'corner' ? [plus(P(w / 2, -d / 2), 0, -(plateWidth / 4 + 13.5 + 6.7)), 'center']
          : e.nameSide === 'inside' ? [e.ring ? rowEnd(1, -22) : plus(P(w / 2 - 2.4, -d / 2 + 2.4), 0, -4), 'center']
          // 'above' (os/sandbox): over the back corner, when a line leaves beside the front one and would cross the name.
          : e.nameSide === 'above' ? [e.ring ? rowEnd(-1, -22) : plus(P(-w / 2, d / 2), 0, -22), 'center']
          : e.nameSide === 'below' ? [e.ring ? rowEnd(1, 22) : plus(P(w / 2, -d / 2), 0, 22), 'center'] : [plus(P(w / 2, 0), 14, 6), 'left'];
        if (e.nameSide === 'corner' && e.name) {
          // The plate (its shadow included) must stand 6 px inside every edge; a zone too narrow for the name stops with
          // an error instead of drawing the plate over its back edges.
          const ring = [P(w / 2, -d / 2), P(w / 2, d / 2), P(-w / 2, d / 2), P(-w / 2, -d / 2)];
          const turn = Math.sign(ring.reduce((sum, [x1, y1], i) => { const [x2, y2] = ring[(i + 1) % 4]; return sum + x1 * y2 - x2 * y1; }, 0));
          const plate = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => [at[0] + sx * plateWidth / 2, at[1] + sy * 11.5 + (sy > 0 ? 2 : 0)]);
          const tight = Math.min(...ring.flatMap(([x1, y1], i) => {
            const [x2, y2] = ring[(i + 1) % 4], len = Math.hypot(x2 - x1, y2 - y1);
            return plate.map(([x, y]) => turn * ((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)) / len);
          }));
          if (tight < 5.5) throw new Error(`Stage.objects.zone: the name "${e.name}" does not fit inside the zone (${w} × ${d}) 6 px off its edges by the front corner (${tight.toFixed(1)} px): make the zone larger, the name shorter, or use nameSide 'below'.`);
        }
        if (e.name && e.icon) iconPill(g, ...at, e.name, e.icon, 'zone', {align, tone});
        else if (e.name) pill(g, ...at, e.name, {align, tone});
      },
    },

    // A row of switches on a low board, along the floor's y axis: the first cell at the lower left, the last at the
    // upper right, in groups of four. Each switch stands on the back half of the board with its state on its top (1
    // green and framed when on, 0 gray when off); its place value is printed on the front half, in front of it.
    // bits: one character per cell, '1' on and '0' off ('00001001'; as many cells as characters, 16 at most);
    // places: true prints each cell's place value (1 at the right end, doubling to the left), an array prints those
    // values, false or left out prints a gray '?' (hidden); name: its name pill by the board's lower left end ('스위치
    // 줄' by default; false for none); sub, tone: the pill's second line and tone, for a recap step that names what the row
    // is ('바이트 · 비트 8개', teal), like a person's plate. Sizes, and where each cell stands (slot), are in Stage.objects.size.switches.
    // Its outline is two boxes, the board and the taller row of switches, so a line leaving the board's end starts at
    // the board (guide 7.2).
    switches: {
      footprint: 7,
      outlines: e => {
        const n = e.bits.length, K = switchKeys(e);
        return [boxOutline(e.x, e.y, SWITCH.w, switchLength(e), SWITCH.h),
          boxOutline(e.x + K.x, e.y, K.w, keyPlace(e, n - 1) - keyPlace(e, 0) + K.d, K.h, SWITCH.h)];
      },
      draw(g, e) {
        const n = e.bits.length, K = switchKeys(e), length = switchLength(e);
        rimBlock(g, 0, 0, {w: SWITCH.w, d: length, h: SWITCH.h, color: 'tripBase', r: 6});
        // From the back (high y) to the front, so a nearer switch is drawn over a farther one.
        for (let i = n - 1; i >= 0; i--) {
          const y = keyPlace(e, i), on = e.bits[i] === '1';
          // Output bits stay blank until the signal arrives. Keep the physical keys in view.
          const key = {w: K.w, d: K.d, h: K.h, z: SWITCH.h, r: 4, shadow: false};
          const delayed = waits(e, 'bits');
          if (delayed) block(g, K.x, y, {...key, color: 'tripKey'});
          const state = delayed ? Stage.result(g) : g;
          if (!delayed || on) block(state, K.x, y, {...key, color: on ? 'tripOn' : 'tripKey'});
          // The switch's state is printed on its top: 1 framed when on, 0 when off (guide 5.3: colour and a mark).
          const top = make('g', {transform: topMatrix(K.x, y, SWITCH.h + K.h)}, state);
          make('text', {x: 0, y: 6.3, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 850, fill: on ? Stage.tones.green[1] : Stage.tones.gray[1], 'data-answer': 'bit'}, top).textContent = on ? '1' : '0';
          if (on) make('rect', {x: -11, y: -11, width: 22, height: 22, rx: 4, fill: 'none', stroke: Stage.tones.green[1], 'stroke-width': 2, class: 'cg-mark'}, top);
          // The place value lies on the board in front of the switch: gray '?' while hidden.
          const place = e.places === true ? 2 ** (n - 1 - i) : Array.isArray(e.places) ? e.places[i] : '?';
          const print = make('g', {transform: topMatrix(SWITCH.print, y, SWITCH.h)}, g);
          // A place value wider than '128' (256, 512 on a longer row) is set smaller to keep clear of the board's end.
          const printSize = Math.min(16, 16 * Stage.textWidth('128', 16, 850) / Stage.textWidth(String(place), 16, 850));
          make('text', {x: 0, y: 5.7, 'text-anchor': 'middle', 'font-size': printSize, 'font-weight': 850, fill: e.places ? Stage.tones.amber[1] : Stage.tones.gray[1], 'data-answer': 'place'}, print).textContent = place;
        }
        const name = e.name ?? '스위치 줄';
        if (name) pill(g, ...plus(P(-SWITCH.w / 2, -length / 2), -6, e.sub ? 30 : 22), name, {align: 'right', sub: e.sub, tone: e.tone ?? 'paper'});
      },
    },

    // A numbered box: a cardboard box with its number printed on the lid (a value to look for, sort or count). value:
    // the number; state: 'idle' brown (not looked at yet), 'seen' orange (compared), 'found' green, 'out' gray (dropped
    // without a look, with a gray '✕ 버림' pill by its front corner), 'lost' red (dropped by mistake; flag: the words
    // of a red pill by its front corner, '84도 버려짐'); reveal: true shows the state only when a flowing value arrives
    // (brown until then); w: its width and depth in floor units (2.8), h: its height (40). The state never covers the
    // number (guide 5.3).
    box: {
      footprint: e => (e.w ?? size.box.w) + 1.2,
      outlines: e => { const w = e.w ?? size.box.w; return [boxOutline(e.x, e.y, w, w, e.h ?? size.box.h)]; },
      draw(g, e) {
        const w = e.w ?? size.box.w, h = e.h ?? size.box.h;
        const drawBox = (holder, state) => {
          block(holder, 0, 0, {w, d: w, h, color: BOX_FACE[state], r: 3});
          const half = w * 7, tape = Math.min(7, half / 2);
          const lid = make('g', {class: 'cg-solid', transform: topMatrix(0, 0, h)}, holder);
          // Clear packing tape over the joint between the lid flaps, folded over the front edge.
          make('rect', {class: 'cg-band', x: -tape, y: -half + 1, width: 2 * tape, height: 2 * half - 1, fill: '#ede1c5'}, lid);
          make('path', {d: `M0 ${1 - half} V${half}`, stroke: '#857965', 'stroke-width': 1.5}, lid);
          const front = make('g', {class: 'cg-solid', transform: faceMatrix(0, -w / 2, h)}, holder);
          const end = Math.min(17, h * .55);
          make('path', {d: `M${-tape} 0 H${tape} V${end} l${-tape / 2} -1.4 l${-tape / 2} 1.4 l${-tape / 2} -1.4 L${-tape} ${end} Z`, fill: '#cbbfa5'}, front);
          boxSticker(lid, e.value, half);
          if (state === 'out') pill(holder, ...plus(P(w / 2, -w / 2), 4, 20), '✕ 버림', {tone: 'gray', align: 'left'});
          if (state === 'lost' && e.flag) pill(holder, ...plus(P(w / 2, -w / 2), 10, 22), e.flag, {tone: 'red', align: 'left'});
        };
        const state = e.state ?? 'idle';
        if (!BOX_FACE[state]) throw new Error(`Stage.objects.box: no state "${state}". Use one of ${Object.keys(BOX_FACE).join(', ')}.`);
        if (!e.reveal) return drawBox(g, state);
        drawBox(g, 'idle');
        drawBox(Stage.result(g), state);
      },
    },

    // A tablet: a thin slab standing upright (taller than wide, as a tablet is held), leaning back on a stand behind it,
    // with an even round bezel, the camera dot at the top and a round button at the bottom (blind gate of 2026-12-02:
    // a wide panel on a long foot read as a monitor or a sign). It has no neck and no foot, unlike the screen. name:
    // its name pill right of its foot ('태블릿' by default; false for none); picture: what its screen shows ('star');
    // tag: a pill over it (its state: '답 없음', '와이파이 꺼짐', a response that came back), tagTone: the pill's tone (gray
    // by default; green for a result); reveal: 'picture', 'tag' or both in a list show only when a flowing value
    // arrives. Its outline is the slab and the stand, two boxes.
    tablet: {
      footprint: 5,
      outlines: e => [boxOutline(e.x, e.y + TABLET.lean / 2, TABLET.w, TABLET.d + TABLET.lean, TABLET.h),
        boxOutline(e.x + TABLET.w / 2 - .35, e.y + TABLET.leg / 2, .3, TABLET.leg, TABLET.h * .6)],
      draw(g, e) {
        const W = TABLET.w * 14, H = TABLET.h, lean = TABLET.lean / H;
        // The slab's plane: u across (along x), v down it (it leans back lean units over its height), in screen units,
        // (0, 0) at the middle of its foot. Its back is d behind.
        const plane = (dy = 0) => { const [ox, oy] = P(0, dy, 0); return `matrix(1 .5 ${(-14 * lean).toFixed(3)} ${(1 + 7 * lean).toFixed(3)} ${ox.toFixed(1)} ${oy.toFixed(1)})`; };
        make('ellipse', {cx: (14 * TABLET.leg / 2).toFixed(1), cy: (-7 * TABLET.leg / 2 + 3).toFixed(1), rx: W / 2 + 14, ry: 12, fill: '#3d5248', opacity: .2, filter: 'url(#cg-shadow)'}, g);
        // The stand behind it: a wedge in a plane along y near its right side, from the slab's back down to the floor
        // behind it, as a tablet stand or a folded case holds one.
        const sx = TABLET.w / 2 - .35, top = .6;
        const wedge = [P(sx, TABLET.d + TABLET.lean * top, H * top), P(sx, TABLET.leg, 0), P(sx, TABLET.d + .05, 0)];
        make('polygon', {points: wedge.map(c => c.map(n => n.toFixed(1)).join(',')).join(' '), fill: 'url(#cg-holder-side)', stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round', class: 'cg-solid'}, g);
        // The slab: its edge (the back, stepped forward to the front so the sides read as a thin edge), then its front.
        const slab = make('g', {class: 'cg-solid'}, g);
        const body = {x: -W / 2, y: -H, width: W, height: H, rx: 8};
        for (let k = 4; k >= 1; k--) make('rect', {...body, fill: 'url(#cg-stand-side)', stroke: INK, 'stroke-width': 1.8, transform: plane(TABLET.d * k / 4)}, slab);
        const front = make('g', {transform: plane()}, slab);
        make('rect', {...body, fill: 'url(#cg-screen-side)', stroke: INK, 'stroke-width': 1.8, class: 'cg-outline'}, front);
        const face = make('g', {transform: plane(), class: 'cg-face'}, g);
        const glass = {x: -W / 2 + 5, y: -H + 7.5, width: W - 10, height: H - 17};
        make('rect', {...glass, rx: 3, fill: 'url(#cg-glass)', class: 'cg-face-area'}, face);
        make('circle', {cx: 0, cy: -H + 3.8, r: 1.4, fill: Stage.palette.stand[0][0]}, face);   // the camera dot
        make('circle', {cx: 0, cy: -4.8, r: 2.6, fill: 'none', stroke: Stage.palette.stand[0][0], 'stroke-width': 1.2}, face);   // the button
        if (e.picture) {
          const at = make('g', {transform: `translate(0 ${(glass.y + glass.height / 2).toFixed(1)})`}, waits(e, 'picture') ? Stage.result(face) : face);
          showPicture(at, e.picture, 12);
        }
        const name = e.name ?? '태블릿';
        if (name) pill(g, ...plus(P(TABLET.w / 2, 0), 14, 9), name, {align: 'left'});
        if (e.tag) {
          const [tx, ty] = P(0, TABLET.lean, H);
          pill(waits(e, 'tag') ? Stage.result(g) : g, tx, ty - 34, e.tag, {tone: e.tagTone ?? 'gray'});
        }
      },
    },

    // A router: a flat box with two antennas at the back and three lights on its front. name: its name pill left of
    // it ('라우터' by default, the name in docs/glossary.md; false for none). Its outline is the box and the two antennas.
    router: {
      footprint: 6.6,
      outlines: e => [boxOutline(e.x, e.y, ROUTER.w, ROUTER.d, ROUTER.h), ...[-1.7, 1.7].map(x => boxOutline(e.x + x, e.y + 1, .5, .5, ROUTER.antenna))],
      draw(g, e) {
        [-1.7, 1.7].forEach(x => block(g, x, 1, {w: .4, d: .4, h: 28, z: 13, color: 'stand', r: 2, shadow: false}));
        block(g, 0, 0, {w: ROUTER.w, d: ROUTER.d, h: ROUTER.h, color: 'router', r: 6});
        const front = make('g', {transform: faceMatrix(0, -ROUTER.d / 2, ROUTER.h / 2)}, g);
        [-14, 0, 14].forEach(u => make('circle', {cx: u, cy: 0, r: 3, fill: Stage.palette.lamp[0][1], stroke: INK, 'stroke-width': 1}, front));
        const name = e.name ?? '라우터';
        if (name) pill(g, ...plus(P(-ROUTER.w / 2, 0), -30, -10), name, {align: 'right'});
      },
    },

    // A printer: a box with a tray of blank paper leaning back from its top, a slot across its front with an output
    // tray under it, and buttons and a small display on its top (blind gate of 2026-12-02: a slab with a page standing
    // on it read as a tray holding a card, a scale or an inbox). page: what is printed on the page that comes out
    // onto the output tray ('star'; leave it out for none); reveal: true shows the page only when a flowing value
    // arrives; name: its name pill right of it ('프린터' by default; false for none). Its outline is the box, the paper
    // tray and the output tray.
    printer: {
      footprint: 6.4,
      outlines: e => [boxOutline(e.x, e.y, PRINTER.w, PRINTER.d, PRINTER.h),
        boxOutline(e.x, e.y + PRINTER.d / 2 - .2, 3.8, 1.2, PRINTER.feed, PRINTER.h),
        boxOutline(e.x, e.y - PRINTER.d / 2 - PRINTER.out / 2, 3.9, PRINTER.out, 14)],
      draw(g, e) {
        const {w, d, h, feed, out} = PRINTER, poly = (points, attrs, holder = g) =>
          make('polygon', {points: points.map(c => c.map(n => n.toFixed(1)).join(',')).join(' '), stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round', ...attrs}, holder);
        // The paper tray at the back: a dark support leaning back, and the blank paper standing in it.
        const back = d / 2 - .75, lean = .95;
        poly([P(-1.9, back, h), P(1.9, back, h), P(1.9, back + lean, h + feed), P(-1.9, back + lean, h + feed)], {fill: 'url(#cg-stand-side)', class: 'cg-solid'});
        block(g, 0, 0, {w, d, h, color: 'printer', r: 6});
        poly([P(-1.55, back - .12, h), P(1.55, back - .12, h), P(1.55, back - .12 + lean * .8, h + feed * .8), P(-1.55, back - .12 + lean * .8, h + feed * .8)], {fill: '#fffdf8', class: 'cg-solid'});
        // On the top, toward the front right: a small display and two buttons, lying flat.
        const panel = make('g', {class: 'cg-solid', transform: topMatrix(1.35, -1.05, h)}, g);
        make('rect', {x: -14, y: -5, width: 15, height: 10, rx: 2, fill: Stage.GLASS[0], stroke: INK, 'stroke-width': 1.2}, panel);
        make('circle', {cx: 8, cy: -2.5, r: 3, fill: Stage.palette.lamp[0][1], stroke: INK, 'stroke-width': 1.2}, panel);
        make('circle', {cx: 8, cy: 6, r: 3, fill: '#fffdf8', stroke: INK, 'stroke-width': 1.2}, panel);
        // The slot across the front, where the printed paper comes out, and the output tray under it.
        const front = make('g', {class: 'cg-solid', transform: faceMatrix(0, -d / 2, 13)}, g);
        make('rect', {x: -27, y: -2.2, width: 54, height: 4.4, rx: 2.2, fill: '#2f3a36'}, front);
        block(g, 0, -d / 2 - out / 2, {w: 3.9, d: out, h: 2.5, z: 5, color: 'printer', r: 3, shadow: false});
        if (e.page) {
          // The printed page comes out of the slot and lies on the tray, sloping down to its front edge; the picture is
          // on it, facing up.
          const holder = e.reveal ? Stage.result(g) : g;
          const from = 13, to = 8, y0 = -d / 2, y1 = -d / 2 - out + .1;
          poly([P(-1.5, y0, from), P(1.5, y0, from), P(1.5, y1, to), P(-1.5, y1, to)], {fill: '#fffdf8', 'stroke-width': 1.4, class: 'cg-solid'}, holder);
          const [ox, oy] = P(0, (y0 + y1) / 2, (from + to) / 2), [vx, vy] = P(0, -1, -(from - to) / (y0 - y1));
          const len = Math.hypot(vx, vy);
          showPicture(make('g', {transform: `matrix(1 .5 ${(vx / len).toFixed(3)} ${(vy / len).toFixed(3)} ${ox.toFixed(1)} ${oy.toFixed(1)})`}, holder), e.page, 9.5);
        }
        const name = e.name ?? '프린터';
        if (name) pill(g, ...plus(P(w / 2, d / 2), 12, 0), name, {align: 'left'});
      },
    },

    // A layer of a stack (network layers, software layers, storage tiers; guide 3.1 층 쌓기): a wide flat plate. Stack
    // layers by giving each one its height z in the scene entry (size.layer.z(i): the i-th from the bottom; the top is
    // the layer nearest the user). The stage lifts it and its outline. A line between two layers leaves one corner edge
    // along a floor axis, goes up or down beside the stack and comes back along it to the other layer's same corner
    // (via: Stage.vertical('left') or ('right')); other lines meet it at the middle of its side (lineZ, solid).
    // name: its name; icon: an icon's name (icons). Both lie level on the top face, the icon over the name, when the
    // name fits there with room round it; a longer name (English, often) goes on a name plate lying level on the top
    // instead, clear of both corners, where the lines between layers leave (Stage.vertical). nameSide: 'left' or
    // 'right' puts the plate beside that corner instead. sub: a second line on the name, which then lies on a plate
    // (teal when the name or the sub is a lesson term). w, d: its size in floor units (8 by 5). Every layer has the same face
    // colour (T1).
    layer: {
      footprint: e => Math.max(e.w ?? LAYER.w, e.d ?? LAYER.d) + 1.2,
      // ground (os/shell): the plate stands on the floor among devices, not in a stack, so its lines run on the floor and
      // keep the floor axes: toward an object on the floor a line from the plate's middle height leaned 2 degrees off
      // the grid (blind review G) and its head went under the plate. Left out, as before.
      lineZ: e => e.ground ? 0 : LAYER.h / 2,
      // Its box in space, so a height line starts at the middle of the side it leaves (Stage: leaveSolid).
      solid: e => e.ground ? null : ({w: e.w ?? LAYER.w, d: e.d ?? LAYER.d, h: LAYER.h}),
      outlines: e => [boxOutline(e.x, e.y, e.w ?? LAYER.w, e.d ?? LAYER.d, LAYER.h)],
      draw(g, e) {
        const w = e.w ?? LAYER.w, d = e.d ?? LAYER.d, h = LAYER.h;
        // harmed (os/virtualization): the plate turns red once it has stopped or broken, as a device does. Left out, as before.
        // done (network/overlay): the plate turns green once a value has reached it, as a device does; reveal: ['done'] makes
        // it wait for the value. Left out, as before.
        if (e.done && !e.harmed && waits(e, 'done')) {
          rimBlock(g, 0, 0, {w, d, h, color: 'layer', r: 9});
          rimBlock(Stage.result(g), 0, 0, {w, d, h, color: 'green', r: 9, shadow: false});
        } else rimBlock(g, 0, 0, {w, d, h, color: e.harmed ? 'red' : e.done ? 'green' : 'layer', r: 9});
        // The top is a slanted band along x: with an icon, the icon stands toward its upper-left end and the name below
        // it, toward the lower-right end, both level; without one, the name is in the middle.
        // Does the name fit on the top with 6 round it? Its box: the name's width, from 10 over to 4 under its baseline.
        const top = [P(-w / 2, d / 2, h), P(w / 2, d / 2, h), P(w / 2, -d / 2, h), P(-w / 2, -d / 2, h)];
        const [nx, ny] = P(e.icon ? w * .15 : 0, 0, h);
        const base = ny + 5, half = e.name ? Stage.textWidth(e.name, 13.5, 850) / 2 + 6 : 0;
        const fits = !!e.name && !e.sub && [[-half, -16], [half, -16], [half, 10], [-half, 10]].every(([dx, dy]) => inPolygon([nx + dx, base + dy], top));
        // A name on a plate is wider than the name in letters: the icon moves toward the top's upper-left end, so the
        // two stay clear (2026-12-05, os-layers: the plate 'Operating system' over the cog).
        const plated = !!e.name && !fits && !e.nameSide;
        // The icon scales down on narrow plates. On a full plate it stands
        // between the top's middle and its upper-left end, so the plate does not look empty (2026-12-09, linux:
        // the layer's chip was smaller than a computer's and sat in the corner).
        const iconAt = P(-w * (plated ? .27 : .2), 0, h);
        if (e.icon) icon(g, ...iconAt, iconOf(e.icon, 'layer'), Math.min(LAYER_ICON, d / 5, w / 6)).classList.add('cg-icon');
        if (!e.name) return;
        // sub: a second line on the name (what the layer does or holds, as on a card's plate, guide 3.3); the name is
        // then a plate on the top, teal when the name or the sub is a lesson term.
        // nameTone: the plate's colour when the object's state shows on it (a claim found false: red; guide 5.3).
    const look = e.sub ? {sub: e.sub, tone: e.nameTone ?? Stage.nameTone(e.name, e.sub)} : e.nameTone ? {tone: e.nameTone} : {};
        // A plate on the top stands where it keeps 6 px to the top's edges and clear of the icon, nearest the middle
        // (final review of computing-basics/os-layers F 1~5: the two-line plate in the middle met the top's edge).
        if (plated) {
          const width = Math.max(Stage.textWidth(e.name, 13.5, 750), e.sub ? Stage.textWidth(e.sub, 13.5, 600) : 0) + 22, height = e.sub ? 38 : 23;
          const find = (width, height) => plateOnTop({w, d, h}, top, [nx, ny], width, height, 6, e.icon ? iconAt : null, 18)
            ?? plateOnTop({w, d, h}, top, [nx, ny], width, height, 3, e.icon ? iconAt : null, 12)
            // Last: on the top and off the icon's box (its half, 13), with no room to spare.
            ?? plateOnTop({w, d, h}, top, [nx, ny], width, height, 0, e.icon ? iconAt : null, 13);
          const at = find(width, height);
          if (at) return pill(g, ...at, e.name, look);
          // A long name with no sub breaks over two lines at the space that makes the wider line shortest, both lines
          // in the name's weight (kubernetes 'Container Storage Interface (CSI)', 215 px on one line, 2026-12-09).
          // It breaks in the page's language, so the English name breaks at its own spaces. With bothLanguages the plate
          // takes the wider of each language's own best break, so both languages keep one layout (Stage.forms).
          const split = text => {
            const words = text.split(' ');
            if (words.length < 2) return null;
            return words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
              .map(([a, b]) => ({a, b, width: Math.max(Stage.textWidth(a, 13.5, 750), Stage.textWidth(b, 13.5, 750)) + 22}))
              .sort((x, y) => x.width - y.width)[0];
          };
          const lines = split(Stage.say(e.name));
          if (!e.sub && lines) {
            const width = Math.max(...Stage.forms(e.name).map(text => split(text)?.width ?? Stage.textWidth(text, 13.5, 750) + 22));
            const two = find(width, 38);
            if (two) return pill(g, ...two, lines.a, {...look, sub: lines.b, subWeight: 750, width});
          }
          // No place keeps the plate on the top: it is drawn in the middle as before, so the page still reads, and the
          // error is thrown apart from drawing, so every check that reads page errors stops the lesson (os-layers in
          // English hung 'Abstraction · hides details' over the top's edge and no check saw it, 2026-12-09). A deeper
          // plate is no way out: a stack of three grows taller than a small screen holds at 11.5 px text.
          const message = `Stage.objects.layer: the name plate "${e.name}" (${Math.round(width)} by ${height}) does not fit on the top of a ${w} by ${d} plate. Shorten the name or its sub (in every language), or use nameSide.`;
          setTimeout(() => { throw new Error(message); });
        }
        if (fits) make('text', {x: nx.toFixed(1), y: base.toFixed(1), 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 850, fill: INK}, g).textContent = e.name;
        else if (e.nameSide === 'left') pill(g, ...plus(P(-w / 2, -d / 2, h / 2), -12, 0), e.name, {align: 'right', ...look});
        else if (e.nameSide === 'right') pill(g, ...plus(P(w / 2, d / 2, h / 2), 12, 0), e.name, {align: 'left', ...look});
        else pill(g, nx, ny, e.name, look);
      },
    },

    // A node of a graph or a tree (a folder tree, a network, a layer of a neural network; guide 3.1 연결 그래프): a
    // small round disc on the floor; edges are the stage's lines. Place nodes by the screen, not the grid
    // (Stage.place(X, Y); docs/stage-objects.md 2.1 T5): a tree's same depth on one row with the root on top, a
    // layered graph's same layer in one column with the input on the left. A tree whose children sit on the floor axes
    // from their parent (one along x, one along -y) has straight edges. Several of the same node count as one object,
    // like a zone (guide 5.1).
    // icon: an icon's name on its top; name: its name plate beside it (T3). shape: 'ellipse' widens the disc; 'double-circle' marks an accepting state (D13);
    // 'double-ellipse' (a ring inside the wide disc) and 'dashed-ellipse' (its edge dashed) are an ER diagram's multivalued
    // and derived attributes, as the textbook draws them (databases request 7.2).
    // colour: the colour the node is painted (a name in Stage.objects.pixels: 'red', 'green', 'blue' …), when its
    // colour is the value it holds (a graph colouring's answer), not a state; reveal: true makes the paint wait for the
    // flowing value. Left out, the node keeps the shared face colour (T1).
    // Names stand on one side, the right, for every node of a figure, so each name is found the same way; nameSide
    // ('left', or 'below' for a row of leaves) only where the right side meets something (blind gate, 2026-12-02: names
    // on three different sides sent the reader back to check which node each belonged to). The right plate stands
    // 16 off the disc, centred between the two edges a tree node has on its right: the edge in from a
    // parent up-right and the edge out to a child down-right. Every node has the same face colour (T1).
    node: {
      footprint: 3,
      nameGaps: {below: 21},
      outlines: e => {
        const points = erPlate(e.shape);
        if (!points) return [WIDE_NODE.has(e.shape) ? discOutline(...P(e.x, e.y), NODE_RX * 1.55) : e.inside ? discOutline(...P(e.x, e.y), NODE_RX * NODE_NAMED, NODE_RY * NODE_NAMED) : discOutline(...P(e.x, e.y))];
        const [X,Y] = P(e.x, e.y);
        return [points.map(([x,y]) => [X + x, Y + y - NODE.h])];
      },
      draw(g, e) {
        const points = erPlate(e.shape);
        if (points && e.colour != null) throw new Error(`Stage.objects.node: colour paints a disc, not the "${e.shape}" plate.`);
        if (points) return drawErPlate(g, e, points);
        const rx = WIDE_NODE.has(e.shape) ? NODE_RX * 1.55 : NODE_RX * (e.inside ? NODE_NAMED : 1), ry = NODE_RY * (e.inside ? NODE_NAMED : 1), h = NODE.h, dash = e.shape === 'dashed-ellipse' ? {'stroke-dasharray': '6 4'} : {};
        make('ellipse', {cx: 0, cy: 2, rx: rx + 2, ry: ry + 1, fill: '#3d5248', opacity: .16, filter: 'url(#cg-shadow)'}, g);
        const body = make('g', {class: 'cg-solid'}, g);
        const rim = `M${-rx.toFixed(1)} ${-h}A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${rx.toFixed(1)} ${-h}`;
        const silhouette = `${rim}L${rx.toFixed(1)} 0A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${-rx.toFixed(1)} 0Z`;
        make('path', {d: silhouette, fill: 'url(#cg-node-side)', class: 'cg-outline'}, body);
        make('ellipse', {cx: 0, cy: -h, rx, ry, fill: 'url(#cg-node-top)'}, body);
        const front = `M${-rx.toFixed(1)} ${-h}A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 0 ${rx.toFixed(1)} ${-h}`;
        make('path', {d: front, fill: 'none', stroke: INK, 'stroke-width': 1.2, 'stroke-opacity': .7, ...dash}, body);
        make('path', {d: silhouette, fill: 'none', stroke: INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round', ...dash}, body);
        if (e.colour != null) {
          if (!PIXEL[e.colour]) throw new Error(`Stage.objects.node: no colour "${e.colour}". Use one of ${Object.keys(PIXEL).join(', ')}.`);
          // The paint lies over the shared faces: the side in the colour under a shade, the top in the colour, both
          // inside the same outline, so the disc keeps its shape and edge.
          const paint = make('g', {'data-answer': 'colour'}, e.reveal ? Stage.result(body) : body);
          make('path', {d: silhouette, fill: PIXEL[e.colour]}, paint);
          make('path', {d: silhouette, fill: '#1d2a24', opacity: .22}, paint);
          make('ellipse', {cx: 0, cy: -h, rx, ry, fill: PIXEL[e.colour]}, paint);
          make('path', {d: front, fill: 'none', stroke: INK, 'stroke-width': 1.2, 'stroke-opacity': .7}, paint);
          make('path', {d: silhouette, fill: 'none', stroke: INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round'}, paint);
        }
        if (e.shape === 'double-circle' || e.shape === 'double-ellipse') make('ellipse', {cx: 0, cy: -h, rx: rx - 3.8, ry: ry - 2.7,
          fill: 'none', stroke: INK, 'stroke-width': 1.4}, body);
        // state (2026-12-26, programming-languages/parse-trees): 'marked' is a node this step keeps or picks (green, a ring
        // inside the edge), 'dropped' one it takes away (gray, a dashed edge), as the cells of slots-row show the same two;
        // 'failed' (tree-walk) one where the work stopped (red, a thick edge, no ring). reveal: true makes the state wait for the flowing value. Left out, the disc is as before.
        if (e.state && !NODE_STATE[e.state]) throw new Error(`Stage.objects.node: no state "${e.state}". Use one of ${Object.keys(NODE_STATE).join(', ')}.`);
        if (e.state) {
          const {top, side, ink} = NODE_STATE[e.state], gone = e.state === 'dropped', failed = e.state === 'failed';
          const paint = make('g', {'data-answer': 'state'}, e.reveal ? Stage.result(body) : body);
          make('path', {d: silhouette, fill: side}, paint);
          make('ellipse', {cx: 0, cy: -h, rx, ry, fill: top}, paint);
          if (gone) make('path', {d: silhouette, fill: 'none', stroke: '#fffdf8', 'stroke-width': 2.4}, paint);
          else if (!failed) make('ellipse', {cx: 0, cy: -h, rx: rx - 3.4, ry: ry - 2.4, fill: 'none', stroke: ink, 'stroke-width': 1.3}, paint);
          make('path', {d: front, fill: 'none', stroke: ink, 'stroke-width': 1.2, 'stroke-opacity': gone ? .45 : .7}, paint);
          make('path', {d: silhouette, fill: 'none', stroke: ink, 'stroke-width': failed ? 3 : 1.8, 'stroke-linejoin': 'round', ...(gone ? {'stroke-dasharray': '5 4'} : {})}, paint);
        }
        if (e.icon) icon(g, 0, -h, iconOf(e.icon, 'node'), .5);
        if (!e.name) return;
        // inside (2026-12-26, programming-languages/parse-trees): the name stands level on the disc's top, as on a device
        // or a layer, for a tree whose nodes are single symbols (식, +, 3): beside the disc thirteen names set the tree's
        // width. The name must fit the top with 4 to its edge. Left out, the name stands beside the disc.
        if (e.inside) {
          const half = Stage.textWidth(e.name, 13.5, 850) / 2;
          if (half + 4 > rx * Math.sqrt(1 - (4.4 / ry) ** 2)) throw new Error(`Stage.objects.node: "${e.name}" does not fit on the disc. Leave out inside, or shorten the name.`);
          make('text', {x: 0, y: -h + 4.9, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 850, fill: e.state === 'dropped' ? NODE_STATE.dropped.ink : INK, 'data-answer': 'name'}, g).textContent = e.name;
          return;
        }
        // nameGap (v2.55): how far below the disc the name's middle stands. The default 16 leaves the plate 4 to 5 px
        // off the disc, which blind reviewers fail as touching (2026-12-15); a new lesson gets 21 (nameGaps; check-stage fails
        // a node's name within 6 px of it). Published lessons keep 16.
        // sub (2026-12-23, os/process-states): the plate's second line, what stands in that state now. Left out, as before.
        const look = e.sub ? {sub: e.sub, tone: e.nameTone ?? Stage.nameTone(e.name, e.sub)} : {};
        // nameShift (2026-12-24, os/deadlock): how far the name moves along its side, away from a line on the other end of
        // it: right (minus: left) for a name below, down (minus: up) for one beside the disc. In a ring a name so keeps
        // nearer to its own disc than to the next one. Left out, as before.
        const shift = e.nameShift ?? 0;
        if (e.nameSide === 'below') pill(g, shift, ry + (e.nameGap ?? 16) + (e.sub ? 7.5 : 0), e.name, look);
        else if (e.nameSide === 'left') pill(g, -rx - 16, -1 + shift, e.name, {align: 'right', ...look});
        else pill(g, rx + 16, -1 + shift, e.name, {align: 'left', ...look});
      },
    },

    // A bus (pairing table: 버스, a line frame, not an object): one shared path that several devices meet, drawn as the
    // textbook draws a system bus: a broad flat band on the floor with an arrowhead at each end, since values go both
    // ways on it. length: floor units along its axis (16); axis: 'x' (default) or 'y'. A line to or from it meets it
    // straight across, at the place nearest the other end (port), so each device's line is its own tap on the band.
    // name: its plate past its first end (nameSide: 'end' for past the other end).
    bus: {
      footprint: e => (e.length ?? 16) + 1,
      outlines: e => { const L = e.length ?? 16; return [e.axis === 'y' ? boxOutline(e.x, e.y, BUS.w, L, BUS.h) : boxOutline(e.x, e.y, L, BUS.w, BUS.h)]; },
      port: (e, [px, py]) => {
        const half = (e.length ?? 16) / 2 - .9, clamp = (v, c) => Math.max(c - half, Math.min(c + half, v));
        return e.axis === 'y' ? [e.x, clamp(py, e.y)] : [clamp(px, e.x), e.y];
      },
      draw(g, e) {
        const L = (e.length ?? 16) * 14, W = BUS.w * 14, head = 11, tip = 16;
        if (!(L > 4 * tip)) throw new Error('Stage.objects.bus: give a length of at least 5.');
        // The band in the floor plane, along u (x) or v (-y): a shaft and an arrowhead at each end.
        const half = L / 2, w = W / 2;
        const band = [[-half, 0], [-half + tip, -w - head / 2], [-half + tip, -w], [half - tip, -w], [half - tip, -w - head / 2], [half, 0],
          [half - tip, w + head / 2], [half - tip, w], [-half + tip, w], [-half + tip, w + head / 2]];
        const points = (e.axis === 'y' ? band.map(([u, v]) => [v, -u]) : band).map(q => q.map(n => n.toFixed(1)).join(',')).join(' ');
        const plane = make('g', {class: 'cg-solid', transform: topMatrix(0, 0, BUS.h)}, g);
        make('polygon', {points, fill: '#3d5248', opacity: .16, transform: 'translate(2 3)'}, make('g', {transform: topMatrix(0, 0, 0)}, g));
        make('polygon', {points, fill: BUS.fill, stroke: INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round'}, plane);
        if (!e.name) return;
        const end = e.nameSide === 'end' ? 1 : -1, [ex, ey] = e.axis === 'y' ? P(0, -end * (L / 28 + .6), BUS.h) : P(end * (L / 28 + .6), 0, BUS.h);
        pill(g, ex + end * 10, ey + (e.axis === 'y' ? 14 : -2), e.name, {align: end > 0 ? 'left' : 'right', sub: e.sub, tone: e.tone ?? 'paper'});
      },
    },

    // ---- Subject 1 bundle (docs/stage-objects.md 4절 3단계, 2026-12-02) ----------------------------------------

    // A device box (docs/stage-objects.md 2 장치 상자): the shared computer's block and colour, with the icon and name
    // the pairing table gives the concept (a server, storage, a CPU, a computing device, an app). icon: its icon's
    // name (icons), as large as the top allows (DEVICE); name: its name, level on the top under the icon when it fits
    // there with room round it, else on a plate beside its right side (T3; always a plate on a part or a small box); size: 'part' for a part inside a machine (a CPU, storage), 'small' for the
    // small box of a thing that works (an app, D6), left out for a whole machine (docs/stage-objects.md 2.3); role: the
    // plate of what it is to the others (D3: '클라이언트', '서버 역할'), in the name plates' paper colour over it; tag:
    // a plate of its task or state over that (guide 5.3: '더하기' amber, '고장' red), tagTone (amber by default, as the
    // computer's). Two of the same device look the same, and only their role or tag differs (guide 5.2).
    // cells: what it holds, one cell on its top (a list of one value) in the shape of the memory's cells (slots-row: a white cell with
    // its value, '' an empty cell), so the same work looks the same in the memory and in storage (final review of
    // computing-basics/computer C 2~5: A was a cell in the memory and a green plate on the storage box). The icon then
    // stands on its front face and the name on a plate; reveal: true (or 'cells') makes the values wait for the flowing value,
    // 'tag' the tag, a list both.
    // run: 'running' (it is carrying out the code: a green box with a play mark on its front face) or 'stopped' (it has
    // stopped: a gray box with a stop mark), the state in colour and a mark (guide 5.3; final review of programming
    // syntax-errors, state-trace, functions, loop-termination B: the interpreter's state showed only in the chips).
    // typing: it takes keys as letters (an editor in insert mode): a green box with a text-cursor mark.
    // Left out, the box is as before. reveal: 'run' (or a list with it) makes the state wait for the flowing value.
    device: {
      footprint: e => deviceSize(e).half * 2 + 1.2,
      outlines: e => { const D = deviceSize(e); return [boxOutline(e.x, e.y, D.half * 2, D.half * 2, e.gone ? 1 : D.h)]; },
      draw(g, e) {
        const D = deviceSize(e), half = D.half;
        if (e.run != null && !RUN[e.run]) throw new Error(`Stage.objects.device: no run "${e.run}". Use 'running', 'stopped' or 'typing', or leave it out.`);
        // gone (2026-12-23, os/lifecycle): it is no longer there, and only its empty place is left: a dashed square on the
        // floor, as the missing cell of a slots-row, with its plate (blind review B: an erased process looked the same as
        // one that had only stopped). Left out, as before.
        if (e.gone) {
          const at = [P(-half, half), P(half, half), P(half, -half), P(-half, -half)];
          make('path', {class: 'cg-gone', d: `M${at.map(p => p.join(' ')).join('L')}Z`, fill: '#fffef9', 'fill-opacity': .55, stroke: '#7f8c86', 'stroke-width': 2, 'stroke-dasharray': '6 5', 'stroke-linejoin': 'round'}, g);
          const look = e.sub ? {sub: e.sub, tone: e.nameTone ?? Stage.nameTone(e.name, e.sub)} : {};
          if (e.nameSide === 'left') pill(g, ...plus(P(-half, -half), -10, 0), e.name, {align: 'right', ...look});
          else pill(g, ...plus(P(half, -half), 0, (e.sub ? 29.5 : 22) + (e.nameDrop ?? 0)), e.name, look);
          return;
        }
        const {top: [cx, cy]} = receivedBlock(g, e, {w: half * 2, d: half * 2, h: D.h, color: e.harmed ? 'red' : e.done ? 'green' : e.run && !e.tint ? RUN[e.run].color : e.tint ?? 'tripBlue', r: D.r});  // done, harmed: as the computer's; tint with run: the tint, and the run mark stays
        if (e.run) runMark(waits(e, 'run') ? Stage.result(g) : g, e.run, half, D.h, e.runSnug);  // runSnug (linux/unit-dependencies round 1 F): a smaller mark, 2 higher, clear of the thin line along the face's foot. Left out, as before
        const top = [P(-half, half, D.h), P(half, half, D.h), P(half, -half, D.h), P(-half, -half, D.h)];
        const held = e.cells ? [].concat(e.cells) : null;
        if (held && held.length !== 1) throw new Error('Stage.objects.device: cells holds one value (a cell on its top).');
        // sub (2026-12-23, os/restart-and-storage): the name plate's second line (a term naming a property of this one object,
        // guide 5.2 '용어 다는 곳'), teal when it is a term, as a person's or a board's. A name with a second line is never
        // written on the top: it stands on a plate past the corner nameSide gives. Left out, as before.
        const look = e.sub ? {sub: e.sub, tone: e.nameTone ?? Stage.nameTone(e.name, e.sub)} : {};
        const base = cy + (e.icon ? D.base : 5), onTop = e.name && !e.sub && !e.size && !held && fitsOn(top, cx, base, e.name);
        if (held) {
          // The cell keeps a wide margin behind it and on the far side (its top stands SLOT.h over the box), a
          // little in front, so its top stays clear of the box top's edges.
          const back = 2.1, front = .3, side = Math.min(SLOT.w, half * 2 - back - front), shift = (back - front) / 2, value = held[0];
          block(g, shift, -shift, {w: side, d: side, h: SLOT.h, z: D.h, r: 4, color: 'key', shadow: false});
          seatMark(g, 'cg-seat', 0, 0, half * 2, half * 2, D.h);
          seatMark(g, 'cg-seated', shift, -shift, side, side, D.h + SLOT.h);
          const face = make('g', {transform: topMatrix(shift, -shift, D.h + SLOT.h)}, e.reveal === true || waits(e, 'cells') ? Stage.result(g) : g);
          if (value !== '' && value != null) make('text', {x: 0, y: 6.5, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 850, fill: INK, 'data-answer': 'value'}, face).textContent = String(value);
          if (e.icon) icon(g, ...P(0, -half, D.h * .5), iconOf(e.icon, 'device'), D.icon * .7).classList.add('cg-icon');
        }
        // iconSnug (parallel-distributed/system-architectures round 1 F): the icon a little smaller, for one whose square corners
        // come close to the slanted top edges of a part or small box (server). Left out, as before.
        else if (e.icon) icon(g, cx, cy - (onTop ? D.lift : 0), iconOf(e.icon, 'device'), D.icon * (e.iconSnug ? .8 : 1)).classList.add('cg-icon');
        if (onTop) make('text', {x: cx, y: base, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 850, fill: INK}, g).textContent = e.name;
        // nameSide (v2.55, check-objects.py): the name past the right corner runs along a line leaving in the flow's
        // direction (+y) and stands 5.3 px from it whatever the name; 'left' puts it past the left corner, 'below'
        // under the front corner. Left out, as before.
        else if (e.name && e.nameSide === 'left') pill(g, ...plus(P(-half, -half, D.h * .5), -10, e.nameDrop ?? 0), e.name, {align: 'right', ...look});
        // nameDrop (os/context-switch; 'left' too, os/virtual): px the plate stands lower, where two lines open wide enough for it.
        // nameShift (os/trap-emulate, as a node's): how far a name below moves right (minus: left), away from a line leaving
        // the box in the +x direction. Left out, as before.
        else if (e.name && e.nameSide === 'below') pill(g, ...plus(P(half, -half), e.nameShift ?? 0, (e.sub ? 29.5 : 22) + (e.nameDrop ?? 0)), e.name, look);
        // 'right-low' (v2.67): past the right corner as the default, NAME_DROP px lower, so it keeps the 6 px of a new
        // lesson from the +y line at the scale a full scene takes (linux/filters: the default stood 3.0 px off at 0.66).
        else if (e.name && e.nameSide === 'right-low') pill(g, ...plus(P(half, half, D.h * .5), 10, NAME_DROP), e.name, {align: 'left', ...look});
        else if (e.name) pill(g, ...plus(P(half, half, D.h * .5), 10, 0), e.name, {align: 'left', ...look});
        gapMark(g, e, half, D.h);
        rolePlates(g, e, cx, P(-half, half, D.h)[1] - 20);
      },
    },

    // A row of slots (docs/stage-objects.md 2 칸 판): cells along the floor's y axis on a low board, the first at the
    // lower left, as the switch row's. Each cell holds a value on its top (memory, a row of readings). cells: the values,
    // one per cell (a number or a short word; '' an empty cell; null a missing value: no cell, a dashed square on the
    // board where it should be, the 결측값 of a table); marked: the indexes of cells marked green with a frame (the one
    // read or written, guide 5.3); labels: true numbers the cells 0, 1, 2 … in front of them (their place, an address),
    // or a list of the words to print there; reveal: the indexes of cells whose value waits for the flowing value; icon,
    // name: its icon on the board's front end and its name plate past that end; sub, tone: the plate's second line and
    // tone, as for a person. locked puts a lock on the cap (D4). head is the zero-based tape cell; headLabel names the reader above it (D19). window: [first, last] marks the enclosed cells (inclusive and zero-based, D15) with a frame on the board round them; dropped: the indexes of cells cut off or left out (a value that did not fit the window), drawn smaller, lower and gray with the value in gray (guide 5.3). wide: true, wider cells for words (names).
    // harmed (os/kernel-structures): the indexes of cells turned red when the flowing value arrives, a part that broke
    // (guide 5.3 red). Left out, as before.
    'slots-row': {
      footprint: 7,
      // parts (v2.77): 'cell-0', 'cell-1' … — the floor point under a cell, for a line that leaves (comes to) one cell
      // (fromPart, toPart), so a head's name over another cell stays clear of it (algorithms/stack-queue-impl).
      parts: e => Object.fromEntries(e.cells.map((_, i) => [`cell-${i}`, [e.x - (slotLabel(e) + slotBracket(e)) / 2, e.y + (i - (e.cells.length - 1) / 2) * SLOT.pitch]])),
      outlines: e => {
        const n = e.cells.length, B = slotBoard(e);
        return [boxOutline(e.x + B.x, e.y + B.y, B.w, B.d, SLOT.board.h),
          (C => boxOutline(e.x + C.x, e.y + C.y, C.w, n * SLOT.pitch - SLOT.cell.inset, SLOT.board.h + SLOT.h))(slotCard(-(slotLabel(e) + slotBracket(e)) / 2, 0, slotW(e)))];
      },
      draw(g, e) {
        const n = e.cells.length;
        if (!n || n > 12) throw new Error(`Stage.objects.slots-row: ${n} cells. Give 1 to 12.`);
        // Optional raster samples. Keep pixels separate from state colours and delayed arrivals.
        let pixels;
        if (e.pixelColours != null) {
          if (!Array.isArray(e.pixelColours) || e.pixelColours.length !== n)
            throw new Error('Stage.objects.slots-row: give one pixel colour per cell.');
          if (['marked', 'reveal', 'was', 'dropped', 'harmed'].some(key => e[key] != null))
            throw new Error('Stage.objects.slots-row: pixelColours needs plain cells.');
          pixels = e.pixelColours.map(c => colourOf(c, 'slots-row'));
        }
        const B = slotBoard(e), cap = B.cap, length = B.d, bw = B.w, br = slotBracket(e), cx = -(slotLabel(e) + br) / 2, cw = slotW(e);
        rimBlock(g, B.x, B.y, {w: B.w, d: B.d, h: SLOT.board.h, color: 'tripBase', r: 6});
        seatMark(g, 'cg-seat', B.x, B.y, B.w, B.d, SLOT.board.h);
        const at = i => (i - (n - 1) / 2) * SLOT.pitch;
        if (e.bracket) {
          const [first, last] = e.bracket;
          if (!e.labels || !e.labelW || !(first >= 0 && first <= last && last < n)) throw new Error('Stage.objects.slots-row: bracket needs labels, labelW and cells in the row.');
          const x = cx + cw / 2 + BRACKET.at, k = SLOT.d / 2 - .1, z = SLOT.board.h;
          const [a, b, c, d] = [P(x - BRACKET.tick, at(first) - k, z), P(x, at(first) - k, z), P(x, at(last) + k, z), P(x - BRACKET.tick, at(last) + k, z)];
          make('path', {d: `M${a}L${b}L${c}L${d}`, fill: 'none', stroke: '#356a67', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, g);
        }
        // window: a frame on the board round the cells it encloses, drawn under them so a cell stands inside it and
        // the frame keeps clear of every cell's top (final review of computing-basics/overflow F 5~6: the frame on the
        // cells' tops crossed their corners).
        if (e.window) {
          const [first, last] = e.window;
          if (!Number.isInteger(first) || !Number.isInteger(last) || first < 0 || last < first || last >= n)
            throw new Error('Stage.objects.slots-row: window must enclose cell indexes in the row.');
          const plane = floorFace(g, cx, (at(first) + at(last)) / 2, SLOT.board.h);
          const width = cw * 14 + 12, height = ((last - first) * SLOT.pitch + SLOT.d) * 14 + 8;
          make('rect', {x: -width / 2, y: -height / 2, width, height, rx: 6, fill: 'none',
            stroke: '#356a67', 'stroke-width': 2.6}, plane);
        }
        const marked = [].concat(e.marked ?? []), waits = [].concat(e.reveal ?? []), dropped = [].concat(e.dropped ?? []), harmed = [].concat(e.harmed ?? []);
        // after (os/dynamic-linking): {index: 'line key'} the line whose value fills that cell, when two lines bring values one after
        // the other: the cell shows its value on that arrival, not after the last one. Left out, every waiting cell waits for all.
        // upright (programming-languages/scanning): the values face the reader on the screen's level instead of lying on the cells' tops,
        // for signs that read as another once they lie down (> as v, the space sign as a hook). The labels still lie: their slant tells
        // which cell each belongs to. Left out, as before.
        const lie = (...at) => e.upright ? `translate(${P(...at).map(v => v.toFixed(2)).join(' ')})` : topMatrix(...at);
        const got = i => Stage.result(g, e.after?.[i] ? [].concat(e.after[i]) : undefined);
        // A wide cell's empty place is as deep as a cell, not a square of its width that ran into the cells beside it; only its dashed
        // border, so the cell that comes to stand over it is still the surface its word is measured on.
        const emptyPlace = (holder, more = {}) => {
          const look = {fill: '#f7f1e4', stroke: Stage.tones.gray[1], 'stroke-width': 1.6, 'stroke-dasharray': '4 3', ...more};
          if (cw < SLOT.wide) return tile(holder, 0, 0, cw * 14 * .82, look);
          const w = (cw - SLOT.cell.inset) * 14 * .9, h = (SLOT.d - SLOT.cell.inset) * 14 * .9;
          return make('rect', {x: -w / 2, y: -h / 2, width: w, height: h, rx: 4, ...look, fill: 'none'}, holder);
        };
        for (let i = n - 1; i >= 0; i--) {
          const value = e.cells[i], y = at(i);
          // What a cell held (was), standing there until the flowing value arrives.
          const holdWas = () => {
            const C = slotCard(cx, y, cw), held = Stage.until(g, e.after?.[i] ? [].concat(e.after[i]) : undefined), said = String(e.was[i]);
            block(held, C.x, C.y, {w: C.w, d: C.d, h: SLOT.h, z: SLOT.board.h, r: 4, color: 'tripKey', shadow: false});
            const size = Math.min(e.cellSize ?? 18, 18 * (/^[\x20-\x7e]+$/.test(said) ? .85 : .88) * (cw - SLOT.cell.inset) / (SLOT.w - SLOT.cell.inset) * Stage.textWidth('88', 18, 850) / Stage.textWidth(said, 18, 850));
            make('text', {x: 0, y: (size * .36).toFixed(2), 'text-anchor': 'middle', 'font-size': size, 'font-weight': 850, fill: INK},
              make('g', {transform: topMatrix(C.x, C.y, SLOT.board.h + SLOT.h)}, held)).textContent = said;
          };
          if (value === null) {
            const hole = make('g', {class: 'cg-solid', transform: topMatrix(cx, y, SLOT.board.h)}, g);
            emptyPlace(hole, {'data-answer': 'missing'});
            // was with reveal (os/heap): the cell stands there with what it held until the flowing value arrives, then only
            // its empty place is left (a cell given back). Left out, as before.
            if (e.was?.[i] != null && waits.includes(i)) holdWas();
          } else if (dropped.includes(i)) {
            // A dropped cell (cut off, left out of the window: guide 5.3 gray, as a box dropped without a look): a
            // smaller, lower gray cell with its value in gray, so it reads apart from the cells kept.
            const H = SLOT.h * .5;
            // A dropped cell next to the window stands a little off it, so the window's frame keeps clear of its corner
            // (rereview of computing-basics/overflow, 2026-12-08, F 5~6).
            const off = e.window ? (i === e.window[1] + 1 ? .3 : i === e.window[0] - 1 ? -.3 : 0) : 0, dy = y + off;
            // With cellW the cell was made for its word: the dropped one stays wide enough to say it as large as the others.
            const dw = cw * (e.cellW ? .92 : .8);
            block(g, cx, dy, {w: dw, d: SLOT.d * .8, h: H, z: SLOT.board.h, r: 4, color: 'dropped', shadow: false});
            const top = make('g', {transform: lie(cx, dy, SLOT.board.h + H)}, waits.includes(i) ? got(i) : g);
            const size = e.cellW ? Math.min(16, 16 * (dw * 14 - 10) / Math.max(1, Stage.textWidth(String(value), 16, 850))) : Math.min(16, 16 * 1.15 * Stage.textWidth('88', 16, 850) / Stage.textWidth(String(value), 16, 850));
            if (value !== '') make('text', {x: 0, y: 6, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 850, fill: '#4f5b63', 'data-answer': 'dropped'}, top).textContent = String(value);
            // dropLate (parallel-distributed/replication-lag): with was and reveal the cell stands white with what it held until
            // the flowing value arrives, then turns gray (a comment seen first, gone after the second read). Left out, as before.
            if (e.dropLate && e.was?.[i] != null && waits.includes(i)) holdWas();
          } else {
            const on = marked.includes(i);
            // framed (linux/targets): a marked cell with its green frame but not filled green, on only in part (a root that is
            // read only). Left out, as before.
            const full = on && !(e.framed ?? []).includes(i);
            const C = slotCard(cx, y, cw), room = (cw - SLOT.cell.inset) / (SLOT.w - SLOT.cell.inset);
            // A marked cell whose value waits for the flowing value (reveal) turns green on arrival too, not before it
            // (guide 5.4 '결과는 점이 닿을 때', os/restart-and-storage: memory refilled on restart was green while empty).
            const late = on && waits.includes(i);
            // was: {index: null} (os/dynamic-linking): an empty place, dashed on the board, until the flowing value arrives
            // and the cell stands there with it: a filled place reads apart from an empty one without its word.
            const filled = e.was?.[i] === null;
            if (filled) emptyPlace(make('g', {transform: topMatrix(cx, y, SLOT.board.h)}, g));
            block(filled ? got(i) : g, C.x, C.y, {w: C.w, d: C.d, h: SLOT.h, z: SLOT.board.h, r: 4, color: full && !late ? 'tripOn' : 'tripKey', topFill: pixels?.[i], shadow: false});
            if (full && late) block(got(i), C.x, C.y, {w: C.w, d: C.d, h: SLOT.h, z: SLOT.board.h, r: 4, color: 'tripOn', shadow: false});
            if (harmed.includes(i)) block(got(i), C.x, C.y, {w: C.w, d: C.d, h: SLOT.h, z: SLOT.board.h, r: 4, color: 'red', shadow: false});
            seatMark(g, 'cg-seated', C.x, C.y, C.w, C.d, SLOT.board.h + SLOT.h);
            seatMark(g, 'cg-foot', C.x, C.y, C.w, C.d, SLOT.board.h);
            // was (os/shell): {index: value} what the cell held before, seen until the flowing value arrives, when the cell
            // is drawn again with what it holds now (a file moved out or removed). Left out, as before.
            if (e.was?.[i] != null) {
              const old = make('g', {transform: topMatrix(C.x, C.y, SLOT.board.h + SLOT.h)}, g), said = String(e.was[i]);
              const oldSize = Math.min(cw >= SLOT.wide ? 16 : 18, 18 * (/^[\x20-\x7e]+$/.test(said) ? .85 : .88) * room * Stage.textWidth('88', 18, 850) / Stage.textWidth(said, 18, 850));
              make('text', {x: 0, y: (oldSize * .36).toFixed(2), 'text-anchor': 'middle', 'font-size': oldSize, 'font-weight': 850, fill: INK}, old).textContent = said;
              block(got(i), C.x, C.y, {w: C.w, d: C.d, h: SLOT.h, z: SLOT.board.h, r: 4, color: on ? 'tripOn' : 'tripKey', shadow: false});
            }
            const top = make('g', {transform: topMatrix(C.x, C.y, SLOT.board.h + SLOT.h)}, waits.includes(i) ? got(i) : g);
            // A value wider than about two and a half digits (a byte such as 234) is set smaller so it keeps clear of its cell's edges.
            // cellSize (os/threads): the largest size of a cell's words, for a short word with a tall letter (힙) in a marked frame.
            // cellSnug (os/deadlock-handling): one long word (Prevent) in a wide cell as large as the cell's top lets it be with 5 px clear on
            // each side; the rule below, made for numbers, set it at 9.7 px. Left out, as before.
            const size = value === '' ? 18 : e.cellSnug ? Math.min(e.cellSize ?? 16, 18 * ((cw - SLOT.cell.inset) * 14 - 11) / Stage.textWidth(String(value), 18, 850)) : Math.min(e.cellSize ?? (cw >= SLOT.wide ? 16 : 18), 18 * (/^[\x20-\x7e]+$/.test(String(value)) ? .85 : .88) * room * Stage.textWidth('88', 18, 850) / Stage.textWidth(String(value), 18, 850));
            const face = e.upright ? make('g', {transform: lie(C.x, C.y, SLOT.board.h + SLOT.h)}, waits.includes(i) ? got(i) : g) : top;
            if (value !== '') make('text', {x: 0, y: (size * .36).toFixed(2), 'text-anchor': 'middle', 'font-size': size, 'font-weight': 850, fill: pixels ? (light(pixels[i]) ? INK : '#fff') : on ? Stage.tones.green[1] : INK, 'data-answer': 'value'}, face).textContent = String(value);
            if (on) make('rect', {x: -14 - (room - 1) * 15, y: -13, width: 28 + (room - 1) * 30, height: 26, rx: 4, fill: 'none', stroke: Stage.tones.green[1], 'stroke-width': 2, class: 'cg-mark'}, top);
          }
          if (e.labels) {
            const word = e.labels === true ? String(i) : e.labels[i];
            const print = make('g', {transform: topMatrix(cx + cw / 2 + br + slotLabel(e) / 2 + .05, y, SLOT.board.h)}, g);
            // labelTones: {index: tone} paints one cell's label in a tone, as a term that names that cell (guide 5.3 teal).
            const tone = e.labelTones?.[i];
            if (word != null) make('text', {x: e.labelW ? 9 - e.labelW * 7 : 0, y: 5.5, 'text-anchor': e.labelW ? 'start' : 'middle', 'font-size': 15, 'font-weight': 800, fill: tone ? Stage.tones[tone][1] : Stage.tones.gray[1]}, print).textContent = word;
          }
        }
        if (e.head != null) {
          if (!Number.isInteger(e.head) || e.head < 0 || e.head >= n)
            throw new Error('Stage.objects.slots-row: head must name a cell in the row.');
          const [x, y] = P(cx, at(e.head), SLOT.board.h + SLOT.h);
          make('path', {d: `M${x} ${y-43}v29l-5-6m5 6l5-6`, fill: 'none', stroke: INK,
            'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, g);
          pill(g, x, y - 62, e.headLabel ?? '읽기·쓰기 머리', {tone: 'paper', size: 14.5});
        }
        boardIcon(g, e.locked ? {...e, icon: 'lock'} : e, 'slots-row', 0, -n * SLOT.pitch / 2 - SLOT.board.pad - cap / 2 + .1, SLOT.board.h);
        // nameSide (v2.55, check-objects.py): the name past the front left end runs back toward whatever stands before
        // the row in the flow (2.6 px from it with a long name); 'right' puts it past the right side, 'below' under
        // the lowest corner, as the slot grid's. Left out, as before.
        const plate = {sub: e.sub, tone: e.tone ?? 'paper'}, down = e.sub ? 30 : 22;
        if (e.name && e.nameSide === 'right') pill(g, ...plus(P(bw / 2, -cap / 2), 14, 6), e.name, {align: 'left', ...plate});
        else if (e.name && e.nameSide === 'below') pill(g, ...plus(P(bw / 2, -length / 2 - cap / 2), 0, down), e.name, plate);
        else if (e.name) pill(g, ...plus(P(-bw / 2, -length / 2 - cap / 2), -6, down), e.name, {align: 'right', ...plate});
      },
    },

    // A grid of slots (docs/stage-objects.md 2 칸 판): cells in rows and columns lying flat on a low board, row 0 at the
    // back and column 0 on the left, as a picture lying on a table is seen (a digital image's pixels, a pattern). cells:
    // the rows, each a list of its cells; a cell is a colour of the picture (a name in Stage.objects.pixels: 'black',
    // 'white', 'red' …), or {colour, value} with a value written on it (a pixel's number), or '' for a blank one;
    // marked: [[row, column], …] cells framed (the one pixel pointed at); reveal: true (or [[row, column], …] for some cells) makes the colours wait for the
    // flowing value; icon, name, sub, tone as for the slot row (its icon on the board's front edge, its name past the
    // lower left corner; nameSide: 'below' or 'right' for under its lowest corner or past its right one). window: [[top row, left column], [bottom row, right column]] (D15).
    // Both bounds are inclusive and zero-based. hideEmpty omits unused cells (D19). rowLabels, colLabels: a word for
    // each row (left of it) and each column (behind it), lying on the table (a Karnaugh map's headers). board: a palette name for the board
    // under the cells ('tripBase' when left out), so a board's state shows in its colour with the name hidden (guide 5.3).
    'slots-grid': {
      nameGaps: {right: 10},
      footprint: e => Math.max(e.cells.length, e.cells[0].length) * gridCells(e).pitch + 1.6 + (e.rowLabels || e.colLabels ? 2.4 : 0),
      outlines: e => {
        const rows = e.cells.length, cols = e.cells[0].length, cap = e.icon ? GRID.board.cap : 0, {pitch} = gridCells(e);
        return [boxOutline(e.x, e.y - cap / 2, cols * pitch + GRID.board.pad * 2, rows * pitch + GRID.board.pad * 2 + cap, GRID.board.h)];
      },
      // toPart, fromPart: 'col-2' meets the board straight across from that column's middle, 'row-1' from that row's, so
      // two objects standing before one long side each keep a line on a floor axis (os/priority-inversion).
      parts: e => {
        const {pitch} = gridCells(e), rows = e.cells.length, cols = e.cells[0].length;
        return Object.fromEntries([
          ...e.cells[0].map((_, c) => [`col-${c}`, [e.x + (c - (cols - 1) / 2) * pitch, e.y]]),
          ...e.cells.map((_, r) => [`row-${r}`, [e.x, e.y - (r - (rows - 1) / 2) * pitch]]),
          // col-gap-1: between columns 1 and 2, so a line from the back passes between two column labels (os/users round 1 J).
          ...e.cells[0].slice(1).map((_, c) => [`col-gap-${c}`, [e.x + (c + .5 - (cols - 1) / 2) * pitch, e.y]]),
          // col-rim-0, col-rim-1: the outer edge of the first and the last column, so two lines from the back pass outside the
          // column labels (os/access-matrix: a list per column stands behind the board).
          ['col-rim-0', [e.x - cols / 2 * pitch, e.y]], ['col-rim-1', [e.x + cols / 2 * pitch, e.y]],
        ]);
      },
      draw(g, e) {
        const rows = e.cells.length, cols = e.cells[0].length;
        if (rows > 8 || cols > 8 || e.cells.some(r => r.length !== cols)) throw new Error('Stage.objects.slots-grid: give up to 8 rows of the same number of cells, up to 8.');
        const {pitch, tile: side} = gridCells(e);
        const cap = e.icon ? GRID.board.cap : 0, W = cols * pitch + GRID.board.pad * 2, D = rows * pitch + GRID.board.pad * 2 + cap;
        rimBlock(g, 0, -cap / 2, {w: W, d: D, h: GRID.board.h, color: e.board ?? 'tripBase', r: 6});
        const marked = (e.marked ?? []).map(([r, c]) => `${r},${c}`);
        const face = make('g', {class: 'cg-solid', transform: topMatrix(0, 0, GRID.board.h)}, g);
        // reveal: the white cells first, in a layer of their own, and the colours and numbers in the result layer over
        // them, so the colours show as the value lands (white until then) and stay in a still figure. Drawn the other
        // way round, each white cell covered the colour under it.
        // reveal: [[row, column], …] makes only those cells wait, the others show their colour from the start
        // (computing-basics request 114: 5.2 step 2 sends a value to one red cell, and the green and blue '?' cells went
        // white until it landed).
        if (Array.isArray(e.reveal) && !e.reveal.every(at => Array.isArray(at) && at.length === 2 && e.cells[at[0]]?.[at[1]] !== undefined))
          throw new Error('Stage.objects.slots-grid: reveal is true or a list of [row, column] cells of the grid.');
        const waiting = (r, c) => e.reveal === true || (Array.isArray(e.reveal) && e.reveal.some(([a, b]) => a === r && b === c));
        const anyWaits = e.reveal === true || (Array.isArray(e.reveal) && e.reveal.length > 0);
        const blank = anyWaits ? make('g', {}, face) : face;
        const result = anyWaits ? Stage.result(face) : face;
        // The top face's plane: u along x (a column to the right), v along -y (a row toward the front).
        const u = c => (c - (cols - 1) / 2) * pitch * 14, v = r => (r - (rows - 1) / 2) * pitch * 14;
        e.cells.forEach((row, r) => row.forEach((cell, c) => {
          if (e.hideEmpty && (cell == null || cell === '')) return;
          const {colour, value} = typeof cell === 'object' && cell && !('gray' in cell) ? cell : {colour: cell};
          const fill = colour ? colourOf(colour, 'slots-grid') : null;
          const paint = waiting(r, c) ? result : face;
          // windowSnug: the tiles inside the frame are tinted as a sheet's marked cells, as its thinner frame shows less.
          const [from, to] = e.windowSnug && e.window ? e.window : [[1, 1], [0, 0]];
          const seen = r >= from[0] && r <= to[0] && c >= from[1] && c <= to[1];
          tile(waiting(r, c) ? blank : face, u(c), v(r), side * 14, {fill: seen ? Stage.tones.green[0] : '#ffffff', stroke: INK, 'stroke-width': 1.1});
          if (colour) tile(paint, u(c), v(r), side * 14, {fill, stroke: INK, 'stroke-width': 1.1, 'data-answer': 'pixel'});
          if (value != null) {
            // A named colour keeps the words it always had; a colour given as '#rrggbb' or a grey level by its lightness.
            const dark = typeof colour === 'string' && PIXEL[colour] ? ['black', 'blue', 'purple', 'brown', 'gray'].includes(colour) : fill ? !light(fill) : false;
            const small = String(value).length > 2;
            make('text', {x: u(c).toFixed(1), y: (v(r) + (small ? 4.55 : 4.7)).toFixed(1), 'text-anchor': 'middle', 'font-size': small ? 13 : 13.5, 'font-weight': 850, fill: dark ? '#fff' : INK, 'data-answer': 'value'}, paint).textContent = String(value);
          }
          if (marked.includes(`${r},${c}`)) {
            const s = side * 14 + 7;
            make('rect', {x: (u(c) - s / 2).toFixed(1), y: (v(r) - s / 2).toFixed(1), width: s.toFixed(1), height: s.toFixed(1), rx: 5, fill: 'none', stroke: Stage.tones.green[1], 'stroke-width': 2.6, class: 'cg-mark'}, face);
          }
        }));
        // rowLabels, colLabels: words in front of each row (left of column 0) and over each column (behind row 0), lying
        // on the table as the cells do (a Karnaugh map's 00, 01, 11, 10).
        // labelGap: how far the column words stand behind the board. Left out it is 8, as before (os/users).
        for (const [list, n, at] of [[e.rowLabels, rows, r => [u(0) - pitch * 7 - GRID.board.pad * 14 - 10, v(r) + 4.7, 'end']],
                                    [e.colLabels, cols, c => [u(c), v(0) - pitch * 7 - GRID.board.pad * 14 - (e.labelGap ?? 8), 'middle']]]) {
          if (!list) continue;
          if (!Array.isArray(list) || list.length !== n) throw new Error('Stage.objects.slots-grid: rowLabels and colLabels give one word for each row and each column.');
          list.forEach((word, k) => {
            if (word == null || word === '') return;
            const [x, y, anchor] = at(k);
            make('text', {x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, 'font-size': 15, 'font-weight': 800, fill: Stage.tones.gray[1]}, face).textContent = String(word);
          });
        }
        if (e.window) {
          const [[top, left], [bottom, right]] = e.window;
          if (![top, left, bottom, right].every(Number.isInteger) ||
              top < 0 || left < 0 || bottom < top || right < left || bottom >= rows || right >= cols)
            throw new Error('Stage.objects.slots-grid: the window needs ordered corners inside the grid.');
          // A single tile has only 3.5–4.2 px of space to its neighbours. Keep the
          // selection inside that tile rather than drawing across the next tile's edge.
          const single = top === bottom && left === right;
          // windowSnug (os/access-matrix round 2 F): a thinner frame that stays in the gap between the tiles, off the
          // edges of the ones it leaves out. Left out, as before.
          const snug = e.windowSnug && !single;
          const pad = side * 7 + (single ? -1.45 : snug ? 2.1 : 3.5);
          make('rect', {x: u(left) - pad, y: v(top) - pad,
            width: u(right) - u(left) + 2 * pad, height: v(bottom) - v(top) + 2 * pad, rx: 5,
            fill: 'none', stroke: Stage.tones.green[1], 'stroke-width': snug ? 2.4 : 3.2, class: 'cg-mark'}, face);
        }
        boardIcon(g, e, 'slots-grid', -W / 2 + 1.5, -D / 2 - cap / 2 + cap / 2 + .1, GRID.board.h);
        // nameSide: 'below' puts the plate under the board's lowest corner, 'right' past its right corner, when a line
        // coming in on the front face would carry its value behind the plate at the left corner (computing-basics request 83).
        const look = {sub: e.sub, tone: e.tone ?? 'paper'};
        if (e.nameSide != null && !['below', 'right'].includes(e.nameSide)) throw new Error(`Stage.objects.slots-grid: no nameSide "${e.nameSide}". Use 'below' or 'right', or leave it out.`);
        if (e.name && e.nameSide === 'below') pill(g, ...plus(P(W / 2, -D / 2 - cap), 0, e.sub ? 27 : 19), e.name, look);
        // nameGap (v2.71, new lessons): how far past the corner the 'right' plate starts. Left out it is 1, as published
        // lessons drew it (0.9 to 1.2 px off the corner on the screen, which the blind review of math/rotation-translation
        // failed as touching); a new lesson gets 10 (nameGaps), as a sheet's 'right' name stands (guide 5.6-40).
        else if (e.name && e.nameSide === 'right') pill(g, ...plus(P(W / 2, D / 2), e.nameGap ?? 1, 6), e.name, {align: 'left', ...look});
        else if (e.name) pill(g, ...plus(P(-W / 2, -D / 2 - cap / 2), -6, e.sub ? 30 : 22), e.name, {align: 'right', ...look});
      },
    },

    // A folder (docs/stage-objects.md 2.2 D1): a standing folder board, its tab up at the left of the back, a sheet
    // peeking out over the front, in the manila of a folder as file managers draw it. w, h: its size on the screen (110
    // by 74). open: true, an opened folder (its front board folded down). Its name as a sheet's: tab (the plate centred above it, with icon at its front) or name (under its foot,
    // nameSide). A file tree places folders and sheets as a tree (T5, D1) and joins them with the stage's lines.
    folder: {
      footprint: 5,
      // One floor unit more at each end: a value that comes in along x stops clear of the board's end (check-flow).
      outlines: e => panelOutline(e, (e.w ?? 110) + 28, (e.h ?? 74) + 10, 0, .6),
      draw(g, e) {
        oneName('folder', e, ['tab', 'name']);
        const parent = g;
        g = frontPanel(parent, 0);
        const w = e.w ?? 110, h = e.h ?? 74, W = w / 14, tab = Math.min(48, w * .4) / 14;
        // The back: its tab, then the back board over the tab's foot.
        block(g, -W / 2 + tab / 2 + .25, .15, {w: tab, d: .25, h: 12, z: h - 4, color: 'folder', r: 4, shadow: false});
        block(g, 0, .15, {w: W, d: .25, h, color: 'folder', r: 6});
        // A received slip belongs inside the folder, with its example above its count.
        // Until delivery, show an empty pocket. Existing folders keep their lined sheet.
        if (e.slip !== undefined) {
          // slip: false empties a folder that held a slip in the step before (null takes the property away: the lined sheet comes back).
          if (e.slip) {
            if (!e.open || !Array.isArray(e.slip) || e.slip.length !== 2) throw new Error('Stage.objects.folder: slip needs an open folder and two lines.');
            const page = e.reveal ? Stage.result(g) : g;
            block(page, .3, 0, {w: W - 1.4, d: .12, h: h - 4, color: 'paper', r: 3, shadow: false});
            const face = make('g', {class: 'cg-solid', transform: faceMatrix(.3, -.06, h - 4)}, page);
            e.slip.forEach((text, i) => make('text', {x: 0, y: 16 + i * 18, fill: INK, 'font-size': 14, 'font-weight': 800,
              'text-anchor': 'middle', 'data-answer': 'value'}, face).textContent = text);
          }
        } else {
          // A sheet of paper standing in it, over the front.
          block(g, .3, 0, {w: W - 1.4, d: .12, h: h - 4, color: 'paper', r: 3, shadow: false});
          const lines = make('g', {class: 'cg-solid', transform: faceMatrix(.3, -.06, h - 10)}, g);
          for (const k of [0, 1]) make('path', {d: `M${-(w - 40) / 2} ${k * 5}H${(w - 40) / 2 - k * 14}`, stroke: '#87b3a9', 'stroke-width': 1.6, 'stroke-linecap': 'round'}, lines);
        }
        // cover (linux/disk-full): another disk is mounted on the folder. A blue board with its name stands over the front, so what
        // was in the folder before (slip) is seen behind it, covered. Left out, as before.
        if (e.cover) {
          block(g, 0, -.15, {w: W, d: .25, h: Math.round(h * .5), color: 'tripBlue', r: 6, shadow: false});
          make('text', {x: 0, y: h * .25 + 5, fill: INK, 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle', 'data-answer': 'value'},
            make('g', {class: 'cg-solid', transform: faceMatrix(0, -.28, Math.round(h * .5))}, g)).textContent = e.cover;
        } else
        // The front board, lower than the back. open: true folds it down to under half the back, so the sheet inside
        // shows: a folder that was opened reads apart from a closed one without its plate (files-folders round 2 B 3).
        block(g, 0, -.15, {w: W, d: .25, h: e.open ? Math.round(h * .45) : h - 14, color: 'folder', r: 6, shadow: false});
        if (e.tab || e.icon) sheetTag(parent, w, h + 12, 0, e.tab, e.tabTone, e.icon, 'folder');
        if (e.name) sheetName(parent, e, w, 0);
      },
    },

    // A smartphone: a slim phone standing upright on a small stand, its glass showing the home screen's grid of apps,
    // the camera dot at the top, the home bar at the bottom. Smaller and slimmer than the tablet, which shows a plain
    // glass. name ('휴대폰'), tag, tagTone, reveal, role (a paper plate under the tag, as on the computer). broken: a dark, cracked glass (a phone that no longer works).
    smartphone: {
      footprint: 3.6,
      outlines: e => [boxOutline(e.x, e.y + PHONE.lean / 2, PHONE.w, PHONE.d + PHONE.lean, PHONE.h), boxOutline(e.x + PHONE.w / 2 - .3, e.y + PHONE.leg / 2, .3, PHONE.leg, PHONE.h * .55)],
      draw(g, e) {
        const W = PHONE.w * 14, H = PHONE.h, lean = PHONE.lean / H;
        const plane = (dy = 0) => { const [ox, oy] = P(0, dy, 0); return `matrix(1 .5 ${(-14 * lean).toFixed(3)} ${(1 + 7 * lean).toFixed(3)} ${ox.toFixed(1)} ${oy.toFixed(1)})`; };
        make('ellipse', {cx: (14 * PHONE.leg / 2).toFixed(1), cy: (-7 * PHONE.leg / 2 + 3).toFixed(1), rx: W / 2 + 10, ry: 9, fill: '#3d5248', opacity: .2, filter: 'url(#cg-shadow)'}, g);
        const sx = PHONE.w / 2 - .3, top = .55;
        const wedge = [P(sx, PHONE.d + PHONE.lean * top, H * top), P(sx, PHONE.leg, 0), P(sx, PHONE.d + .05, 0)];
        make('polygon', {points: wedge.map(c => c.map(n => n.toFixed(1)).join(',')).join(' '), fill: 'url(#cg-holder-side)', stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round', class: 'cg-solid'}, g);
        const slab = make('g', {class: 'cg-solid'}, g), body = {x: -W / 2, y: -H, width: W, height: H, rx: 7};
        for (let k = 4; k >= 1; k--) make('rect', {...body, fill: 'url(#cg-stand-side)', stroke: INK, 'stroke-width': 1.8, transform: plane(PHONE.d * k / 4)}, slab);
        make('rect', {...body, fill: 'url(#cg-screen-side)', stroke: INK, 'stroke-width': 1.8, class: 'cg-outline', transform: plane()}, slab);
        const face = make('g', {transform: plane(), class: 'cg-face'}, g);
        const glass = {x: -W / 2 + 3, y: -H + 7, width: W - 6, height: H - 13};
        make('rect', {...glass, rx: 4, fill: 'url(#cg-glass)', class: 'cg-face-area'}, face);
        make('circle', {cx: 0, cy: -H + 3.6, r: 1.3, fill: Stage.palette.stand[0][0]}, face);
        make('path', {d: `M-6 ${-3.2} H6`, stroke: Stage.palette.stand[0][0], 'stroke-width': 1.6, 'stroke-linecap': 'round'}, face);
        // The home screen: three columns of app squares in four rows, in the colours of apps.
        const apps = ['#f5b83d', '#7fd18a', '#7fb6ee', '#f39a8a', '#c7a8f5', '#7fd6c9', '#f5d04e', '#b9c2be', '#f2a7b8', '#9ec3f0', '#93d886', '#f0a04b'];
        apps.forEach((fill, i) => {
          const c = i % 3, r = Math.floor(i / 3), s = 6.4;
          make('rect', {x: (-W / 2 + 6.4 + c * (s + 2.6)).toFixed(1), y: (-H + 12 + r * (s + 3.2)).toFixed(1), width: s, height: s, rx: 1.8, fill}, face);
        });
        thingName(g, e, '휴대폰', plus(P(PHONE.w / 2, 0), 12, 8));
        thingTag(g, e, plus(P(0, PHONE.lean, H), 0, -30));
      },
    },

    // A camera: a dark body with a silver top band, the big lens standing out of the middle of its front, the
    // viewfinder hump over the lens with the flash window on its front, the shutter button on the top over the grip at
    // the left of its front (blind gate 2 of 2026-12-02: a flat body with its lens low at one side and no
    // shutter button read as a projector). name ('카메라'), tag, tagTone, reveal.
    camera: {
      footprint: 5.6,
      outlines: e => [boxOutline(e.x, e.y, CAMERA.w, CAMERA.d, CAMERA.h), boxOutline(e.x + CAMERA.hump.x, e.y + .15, CAMERA.hump.w, CAMERA.hump.d, CAMERA.hump.h, CAMERA.h)],
      draw(g, e) {
        const {w: W, d: D, h: H, band, hump} = CAMERA;
        block(g, 0, 0, {w: W, d: D, h: band, color: 'charcoal', r: 6});
        block(g, 0, 0, {w: W, d: D, h: H - band, z: band, color: 'silver', r: 5, shadow: false});
        // The viewfinder hump over the lens, its flash window on its front.
        block(g, hump.x, .15, {w: hump.w, d: hump.d, h: hump.h, z: H, color: 'charcoal', r: 3, shadow: false});
        const flash = onFace(hump.x, .15 - hump.d / 2, H + hump.h / 2, g);
        make('rect', {x: -9.5, y: -3.5, width: 19, height: 7, rx: 1.5, fill: '#fbfbf6', stroke: INK, 'stroke-width': 1.1}, flash);
        // The shutter button on the top, at the grip's end (the left as the camera faces us), on a low collar.
        block(g, -1.4, -.1, {w: 1.1, d: 1.1, h: 2, z: H, color: 'charcoal', r: 3, shadow: false});
        block(g, -1.4, -.1, {w: .8, d: .8, h: 3.5, z: H + 2, color: 'silver', r: 2, shadow: false});
        // The grip on the front, at the left.
        block(g, -1.55, -D / 2 - .14, {w: .8, d: .28, h: band - 3, z: 1.5, color: 'charcoal', r: 3, shadow: false});
        // The lens stands out of the front, under the hump: its barrel (the far ring, then the near ring), the dark
        // glass in it, a light on the glass.
        const z = H * .45, lens = (dy, r, attrs) => make('circle', {cx: 0, cy: 0, r, ...attrs}, onFace(CAMERA.lens, -D / 2 - dy, z, g));
        lens(0, 14.5, {fill: 'url(#cg-silver-side)', stroke: INK, 'stroke-width': 1.6});
        lens(.45, 14.5, {fill: 'url(#cg-silver-side)', stroke: INK, 'stroke-width': 1.6});
        lens(.9, 14.5, {fill: 'url(#cg-silver-top)', stroke: INK, 'stroke-width': 1.6});
        lens(.9, 10, {fill: '#2a3134', stroke: INK, 'stroke-width': 1.2});
        lens(.9, 5.6, {fill: '#3e6681'});
        make('path', {d: 'M-4 -1.5A4.5 4.5 0 0 1 -.5 -4.6', fill: 'none', stroke: '#fff', 'stroke-opacity': .8, 'stroke-width': 1.4, 'stroke-linecap': 'round'}, onFace(CAMERA.lens, -D / 2 - .9, z, g));
        thingName(g, e, '카메라', plus(P(W / 2, D / 2), 12, -2));
        thingTag(g, e, plus(P(hump.x, .15, H + hump.h), 0, -24));
      },
    },

    // A microphone on a desk stand: a round foot, a thin stem, a U holder and the capsule with its grille, level with
    // the screen as a microphone is drawn everywhere. name ('마이크'), tag, tagTone, reveal.
    microphone: {
      footprint: 3.4,
      outlines: e => [boxOutline(e.x, e.y, 2.6, 2.6, 6), boxOutline(e.x, e.y, 1.6, .4, 78, 6)],
      draw(g, e) {
        block(g, 0, 0, {w: 2.6, d: 2.6, h: 5, color: 'charcoal', r: 6});
        block(g, 0, 0, {w: .4, d: .4, h: 26, z: 5, color: 'stand', r: 1, shadow: false});
        const [x, y] = P(0, 0, 31), head = make('g', {class: 'cg-solid'}, g);
        make('path', {d: `M${x} ${y}V${y - 8}`, stroke: INK, 'stroke-width': 3.2, 'stroke-linecap': 'round'}, head);
        make('path', {d: `M${x - 14} ${y - 30}V${y - 22}A14 14 0 0 0 ${x + 14} ${y - 22}V${y - 30}`, fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round'}, head);
        make('path', {d: `M${x - 14} ${y - 30}V${y - 22}A14 14 0 0 0 ${x + 14} ${y - 22}V${y - 30}`, fill: 'none', stroke: '#8a9893', 'stroke-width': 2.2, 'stroke-linecap': 'round'}, head);
        make('rect', {x: x - 9, y: y - 50, width: 18, height: 34, rx: 9, fill: 'url(#cg-silver-side)', stroke: INK, 'stroke-width': 1.8, class: 'cg-outline'}, head);
        for (const k of [0, 1, 2, 3]) make('path', {d: `M${x - 6.5} ${y - 42 + k * 5}H${x + 6.5}`, stroke: '#7e8c95', 'stroke-width': 1.3, 'stroke-linecap': 'round'}, head);
        make('path', {d: `M${x - 5} ${y - 46}A6 6 0 0 1 ${x + 1} ${y - 48.5}`, fill: 'none', stroke: '#fff', 'stroke-opacity': .8, 'stroke-width': 1.4, 'stroke-linecap': 'round'}, head);
        thingName(g, e, '마이크', plus(P(1.3, 1.3), 12, -4));
        thingTag(g, e, [x, y - 68]);
      },
    },

    // A speaker: a tall wooden cabinet with a big round woofer (its cone and centre cap) and a small tweeter above it on
    // the front. name ('스피커'), tag, tagTone, reveal. sound: 'rough' draws three jagged red sound lines out of the
    // woofer's side (a rough sound, guide 5.3 red = wrong); without it nothing changes.
    speaker: {
      footprint: 4,
      outlines: e => [boxOutline(e.x, e.y, 3.2, 2.6, 54)],
      draw(g, e) {
        block(g, 0, 0, {w: 3.2, d: 2.6, h: 54, color: 'wood', r: 6});
        const front = onFace(0, -1.3, 27, g);
        const driver = (v, r) => {
          make('circle', {cx: 0, cy: v, r, fill: '#2f3634', stroke: INK, 'stroke-width': 1.4}, front);
          make('circle', {cx: 0, cy: v, r: r * .78, fill: '#4a524f'}, front);
          make('circle', {cx: 0, cy: v, r: r * .3, fill: '#6b7571', stroke: '#2f3634', 'stroke-width': 1}, front);
        };
        driver(9, 13);
        driver(-15, 6.5);
        thingName(g, e, '스피커', plus(P(1.6, 1.3), 12, -2));
        thingTag(g, e, plus(P(0, 1.3, 54), 0, -22));
      },
    },

    // A washing machine: a white front loader, its round door with the glass and the washing in it, the control strip
    // above it with a display and a dial. running: true, the working washer (its control strip green, the window full of
    // water with the washing in it; computing-basics request 102: idle and working looked the same). name ('세탁기'),
    // tag, tagTone, reveal.
    'washing-machine': {
      footprint: 5.6,
      outlines: e => [boxOutline(e.x, e.y, 4.6, 4.2, 58)],
      draw(g, e) {
        block(g, 0, 0, {w: 4.6, d: 4.2, h: 58, color: 'appliance', r: 7});
        const front = onFace(0, -2.1, 29, g);
        make('path', {d: 'M-30 -16H30', stroke: '#b8c2bd', 'stroke-width': 1.4}, front);
        make('rect', {x: -24, y: -25, width: 18, height: 7, rx: 1.5, fill: '#2f3a36', stroke: INK, 'stroke-width': 1}, front);
        make('circle', {cx: 19, cy: -21.5, r: 4.2, fill: '#e3e8e6', stroke: INK, 'stroke-width': 1.3}, front);
        make('path', {d: 'M19 -21.5V-25', stroke: INK, 'stroke-width': 1.3, 'stroke-linecap': 'round'}, front);
        make('circle', {cx: 0, cy: 7, r: 18, fill: 'url(#cg-silver-side)', stroke: INK, 'stroke-width': 1.6}, front);
        make('circle', {cx: 0, cy: 7, r: 13, fill: '#9cc3d8', stroke: INK, 'stroke-width': 1.3}, front);
        make('path', {d: 'M-13 9Q-6 4 0 9T13 9V10A13 13 0 0 1 -13 10Z', fill: '#5f93b5'}, front);
        make('path', {d: 'M-8 1A9 9 0 0 1 -1 -4', fill: 'none', stroke: '#fff', 'stroke-opacity': .85, 'stroke-width': 1.6, 'stroke-linecap': 'round'}, front);
        thingName(g, e, '세탁기', plus(P(2.3, 2.1), 12, -2));
        thingTag(g, e, plus(P(0, 2.1, 58), 0, -22));
      },
    },

    // A light switch: a white switch plate with its rocker, on a piece of wall, the rocker large enough to see which
    // half is pressed (docs/stage-objects.md 2.3). on: true presses the rocker's top in and turns it green (guide 5.3),
    // false (the default) leaves it off, gray. name ('전등 스위치'), tag, tagTone, reveal.
    'light-switch': {
      footprint: 5.2,
      outlines: e => [boxOutline(e.x, e.y, 4.4, .5, 74)],
      draw(g, e) {
        block(g, 0, 0, {w: 4.4, d: .5, h: 74, color: 'wall', r: 4});
        block(g, 0, -.4, {w: 2.9, d: .3, h: 44, z: 15, color: 'appliance', r: 4, shadow: false});
        const plate = onFace(0, -.55, 37, g), on = Boolean(e.on);
        const rocker = {x: -10, y: -15, width: 20, height: 30, rx: 3.5};
        make('rect', {...rocker, fill: on ? Stage.palette.keyOn[1][0] : '#eef0ee', stroke: INK, 'stroke-width': 1.4, 'data-answer': 'switch'}, plate);
        // The pressed half is in shade: the top when on, the bottom when off.
        make('rect', {x: -8.5, y: on ? -13.5 : 0, width: 17, height: 13.5, rx: 2.5, fill: on ? Stage.palette.keyOn[1][1] : '#d3d9d5'}, plate);
        make('path', {d: 'M-10 0H10', stroke: INK, 'stroke-width': 1, 'stroke-opacity': .5}, plate);
        thingName(g, e, '전등 스위치', plus(P(2.2, .25), 12, -6));
        thingTag(g, e, plus(P(0, .25, 74), 0, -22));
      },
    },

    // A mechanical calculator (계산 기계): a dark metal case with its number keys on top, laid out as on every
    // calculator (7 8 9 at the back, 1 2 3 at the front, − + = beside them), and a brass result carriage at the back
    // showing its number in little windows. No crank: with a lever on its side it read as a slot machine (blind gate of
    // 2026-12-02). value: the number in the windows (up to 4 digits, '0' by default). name ('계산 기계'), tag, tagTone,
    // reveal.
    'mechanical-calculator': {
      footprint: 6.6,
      outlines: e => [boxOutline(e.x, e.y, 5.8, 4.8, 17), boxOutline(e.x, e.y + 1.85, 5.6, 1.1, 26, 14)],
      draw(g, e) {
        const value = String(e.value ?? 0);
        if (value.length > 4) throw new Error('Stage.objects.mechanical-calculator: up to 4 digits.');
        block(g, 0, 0, {w: 5.8, d: 4.8, h: 14, color: 'charcoal', r: 6});
        block(g, 0, 1.85, {w: 5.6, d: 1.1, h: 26, z: 14, color: 'brass', r: 4, shadow: false});
        const windows = onFace(0, 1.3, 28.5, g);
        value.padStart(4, '0').split('').forEach((digit, i) => {
          const u = (i - 1.5) * 17;
          make('rect', {x: u - 7.5, y: -9.5, width: 15, height: 19, rx: 2, fill: '#fffdf6', stroke: INK, 'stroke-width': 1.1}, windows);
          make('text', {x: u, y: 5.2, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 850, fill: INK, 'data-answer': 'value'}, windows).textContent = digit;
        });
        // The keys, from the back row to the front and left to right, so a nearer key is drawn over a farther one.
        [['7', '8', '9', '−'], ['4', '5', '6', '+'], ['1', '2', '3', '=']].forEach((row, r) => row.forEach((key, c) => {
          const kx = -2.05 + c * 1.3, ky = .7 - r * 1.2;
          block(g, kx, ky, {w: 1.15, d: 1.1, h: 3, z: 14, color: 'key', r: 3, shadow: false});
          const cap = make('g', {transform: topMatrix(kx, ky, 17)}, g);
          make('text', {x: 0, y: 4.3, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 850, fill: '#3d4a45'}, cap).textContent = key;
        }));
        thingName(g, e, '계산 기계', plus(P(-2.9, -2.4), -8, 16), 'right');
        thingTag(g, e, plus(P(0, 1.85, 40), 0, -22));
      },
    },

    // An abacus (a soroban): a wooden frame standing upright on two little feet, the beam across it, and on each of its
    // five rods one bead above the beam and four below, large enough that the beads read one by one (docs/stage-objects.md
    // 2.3). name ('주판'), tag, tagTone, reveal.
    abacus: {
      footprint: 7,
      outlines: e => [boxOutline(e.x, e.y, 7.6, .9, 72)],
      draw(g, e) {
        for (const x of [-3.2, 3.2]) block(g, x, 0, {w: .9, d: 1.4, h: 4, color: 'wood', r: 3});
        block(g, 0, 0, {w: 7.6, d: .5, h: 68, z: 4, color: 'wood', r: 5, shadow: false});
        const face = onFace(0, -.25, 38, g), W = 7.6 * 14 - 14, H = 68 - 14;
        // The open frame: the inside of the board, lighter, with the rods across it and the beads on them.
        make('rect', {x: -W / 2, y: -H / 2, width: W, height: H, rx: 3, fill: '#f4eee3', stroke: INK, 'stroke-width': 1.3}, face);
        const rods = 5, gap = W / rods, beam = -H / 2 + 15;
        for (let i = 0; i < rods; i++) {
          const u = -W / 2 + gap * (i + .5);
          make('path', {d: `M${u} ${-H / 2}V${H / 2}`, stroke: '#9b8b74', 'stroke-width': 1.4}, face);
          const bead = v => make('path', {d: `M${u - 7.5} ${v}L${u - 3.6} ${v - 3.6}H${u + 3.6}L${u + 7.5} ${v}L${u + 3.6} ${v + 3.6}H${u - 3.6}Z`, fill: '#6f5a4a', stroke: INK, 'stroke-width': 1, 'stroke-linejoin': 'round'}, face);
          bead(beam - 8.5);
          for (let k = 0; k < 4; k++) bead(H / 2 - 5 - k * 8);
        }
        make('rect', {x: -W / 2, y: beam - 1.8, width: W, height: 3.6, fill: '#b59c78', stroke: INK, 'stroke-width': 1}, face);
        thingName(g, e, '주판', plus(P(3.8, .45), 12, -6));
        thingTag(g, e, plus(P(0, .45, 72), 0, -22));
      },
    },

    // A dial thermometer (바늘 온도계): a round dial on a stand, its scale of ticks from -20 to 40 round the white face
    // and the numbers on the silver ring round it (out of the needle's way, wherever it points), °C at the bottom of the
    // ring, a small red thermometer under the hub, and a red needle. value: the temperature the needle points at (23 by
    // default; it reads anywhere along the scale, the dial's point in the analog-digital lesson). name ('바늘 온도계'),
    // tag, tagTone, reveal.
    'analog-thermometer': {
      footprint: 3.4,
      // The pole is thin (the picture's stand, not the code drawing's foot), so a line reaches it (2026-12-05). This outline
      // is used over the picture's body (ownOutline): it leaves a value arriving at the foot room beside the name.
      ownOutline: true,
      outlines: e => [boxOutline(e.x, e.y, 1.6, 1.6, 6), boxOutline(e.x, e.y, 7.6, .4, 132, 20)],
      draw(g, e) {
        standFoot(g, 16);
        const [x, y0] = P(0, 0, 21), R = 28, RIM = 54, y = y0 - RIM + 2, face = make('g', {class: 'cg-solid'}, g);
        make('circle', {cx: x, cy: y, r: RIM, fill: 'url(#cg-silver-top)', stroke: INK, 'stroke-width': 1.8, class: 'cg-outline'}, face);
        make('circle', {cx: x, cy: y, r: R, fill: '#fffdf8', stroke: INK, 'stroke-width': 1.2}, face);
        const min = -20, max = 40, from = 210, sweep = 240;
        const angle = t => (from - (t - min) / (max - min) * sweep) * Math.PI / 180;
        const at = (t, r) => [x + Math.cos(angle(t)) * r, y - Math.sin(angle(t)) * r];
        for (let t = min; t <= max; t += 5) {
          const [a, b] = [at(t, R - 2), at(t, t % 20 === 0 ? R - 8 : R - 5)];
          make('path', {d: `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`, stroke: INK, 'stroke-width': t % 20 === 0 ? 1.6 : 1, 'stroke-linecap': 'round'}, face);
        }
        for (const t of [-20, 0, 20, 40]) {
          const [tx, ty] = at(t, (R + RIM) / 2);
          make('text', {x: tx.toFixed(1), y: (ty + 4.7).toFixed(1), 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: INK}, face).textContent = String(t).replace('-', '−');
        }
        make('text', {x, y: y + (R + RIM) / 2 + 4.7, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: INK}, face).textContent = '°C';
        bulb(face, x, y + 17, .55);
        const value = Math.max(min, Math.min(max, e.value ?? 23)), [nx, ny] = at(value, R - 4);
        make('path', {d: `M${x} ${y}L${nx.toFixed(1)} ${ny.toFixed(1)}`, stroke: '#c2412d', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'data-answer': 'needle'}, face);
        make('circle', {cx: x, cy: y, r: 3.4, fill: INK}, face);
        thingName(g, e, '바늘 온도계', plus(P(1.2, 1.2), 12, -2));
        thingTag(g, e, [x, y - RIM - 20]);
      },
    },

    // A digital thermometer (숫자 온도계): the same stand, and on it a white body with a liquid crystal display showing
    // the temperature in digits and °C, a small red thermometer beside it. value: the number shown ('23.5' by default).
    // name ('숫자 온도계'), nameLow (the plate 18 lower, clear of a line leaving along
    // +y), tag, tagTone, reveal.
    'digital-thermometer': {
      footprint: 3.4,
      // The picture is a probe lying along x on the floor, so its outline is that probe (a line reaches it, 2026-12-05).
      outlines: e => [boxOutline(e.x, e.y, 8, 1.2, 30)],
      draw(g, e) {
        standFoot(g, 18);
        const [x, y0] = P(0, 0, 23), body = make('g', {class: 'cg-solid'}, g);
        const W = 112, H = 50, top = y0 - H;
        make('rect', {x: x - W / 2, y: top, width: W, height: H, rx: 10, fill: 'url(#cg-appliance-side)', stroke: INK, 'stroke-width': 1.8, class: 'cg-outline'}, body);
        bulb(body, x - W / 2 + 14, top + H / 2 + 9, .9);
        make('rect', {x: x - W / 2 + 26, y: top + 9, width: W - 34, height: H - 18, rx: 4, fill: '#c9d8c5', stroke: '#4f6a5d', 'stroke-width': 1.4}, body);
        const value = String(e.value ?? '23.5');
        make('text', {x: x + 13, y: top + H / 2 + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 850, fill: '#1f2b27', 'data-answer': 'value'}, body).textContent = `${value}°C`;
        thingName(g, e, '숫자 온도계', plus(P(1.2, 1.2), 12, e.nameLow ? 16 : -2));
        thingTag(g, e, [x, top - 20]);
      },
    },

    // A power cable (전원 코드): a white cord lying on the floor and the wall plug at its end, standing with its two
    // round metal pins up, as a plug is drawn everywhere (plugCable). name ('전원 코드'), tag, tagTone, reveal.
    'power-cable': {
      footprint: 7,
      outlines: e => plugOutlines(e, 'power'),
      draw(g, e) { plugCable(g, e, 'power', '전원 코드'); },
    },

    // A display cable (화면 케이블, HDMI): a black cable on the floor and its plug standing up, a black housing and the
    // wide metal tip with the trapezoid opening of a display plug (plugCable). name ('화면 케이블'), socket (the socket's
    // name, with plugged), tag, tagTone,
    // reveal.
    // Part 'end' (v2.63): the cable's screen end, 5 floor units +y of its point, on the socket when plugged is given and
    // on the far plug's tip when the cable is alone. A line to the screen leaves it with fromPart: 'end', so the socket is
    // that line's end (computing-basics request of 2026-12-17, troubleshooting E: the port stood apart, no line's end).
    'display-cable': {
      footprint: 7,
      floorSpots: ['end'],
      outlines: e => plugOutlines(e, 'display'),
      draw(g, e) { plugCable(g, e, 'display', '화면 케이블'); },
    },

    // A network cable (네트워크 선, LAN): a thick blue cable with the stripes of its twisted pairs and its clear plug
    // standing up, the coloured wires inside, the gold contacts at the tip and the latch on its back (plugCable).
    // name ('네트워크 선'), tag, tagTone, reveal.
    'network-cable': {
      footprint: 7,
      // The picture lies along the floor's y axis, a plug at each end (about 5.2 units either side of its point), so its
      // outline is that length: a line to it meets the near plug and a line from it leaves the far plug (8.1 networks,
      // 2026-12-05: the old upright-plug box let a line from the far side run over the picture).
      outlines: e => [boxOutline(e.x, e.y, 1.6, 10.4, 26)],
      draw(g, e) { plugCable(g, e, 'network', '네트워크 선'); },
    },

    // A padlock: a brass body with its keyhole on the front and the steel shackle over it. open: true lifts the shackle
    // out of the body on one side (unlocked). name ('자물쇠'), tag, tagTone, reveal.
    padlock: {
      footprint: 4,
      outlines: e => [boxOutline(e.x, e.y, 3.3, 1.6, 62)],
      draw(g, e) {
        const lift = e.open ? 14 : 0, shackle = onFace(0, 0, 32 + lift, g);
        const loop = `M-13 ${e.open ? -7 : 12}V-15A13 13 0 0 1 13 -15V12`;
        make('path', {d: loop, fill: 'none', stroke: INK, 'stroke-width': 10, 'stroke-linecap': 'round', class: 'cg-outline'}, shackle);
        make('path', {d: loop, fill: 'none', stroke: '#cbd3d9', 'stroke-width': 6.2, 'stroke-linecap': 'round'}, shackle);
        block(g, 0, 0, {w: 3.3, d: 1.6, h: 32, color: 'brass', r: 6});
        const front = onFace(0, -.8, 15, g);
        make('circle', {cx: 0, cy: -2.5, r: 4, fill: '#3e3424'}, front);
        make('path', {d: 'M-2.1 0L-3.1 8.5H3.1L2.1 0Z', fill: '#3e3424'}, front);
        thingName(g, e, '자물쇠', plus(P(1.65, .8), 12, -2));
        thingTag(g, e, plus(P(0, .8, 62 + lift), 0, -20));
      },
    },

    // A trash bin: an open round bin, wider at the top, with ribs down its side, its rim, and crumpled paper inside.
    // name ('쓰레기통'), tag, tagTone, reveal. holds: 'phone' stands a thrown-away phone up out of it.
    'trash-bin': {
      footprint: 4,
      outlines: e => [boxOutline(e.x, e.y, 3, 3, 52)],
      draw(g, e) {
        const T = -50, rt = [25, 12.5], rb = [19, 9.5], bin = make('g', {class: 'cg-solid'}, g);
        make('ellipse', {cx: 0, cy: 3, rx: 23, ry: 10, fill: '#3d5248', opacity: .22, filter: 'url(#cg-shadow)'}, bin);
        const side = `M${-rt[0]} ${T}L${-rb[0]} 0A${rb[0]} ${rb[1]} 0 0 0 ${rb[0]} 0L${rt[0]} ${T}A${rt[0]} ${rt[1]} 0 0 1 ${-rt[0]} ${T}Z`;
        make('path', {d: side, fill: 'url(#cg-bin-side)', class: 'cg-outline'}, bin);
        for (const k of [-.6, -.2, .2, .6]) {
          const xt = k * rt[0], xb = k * rb[0], yt = T + Math.sqrt(1 - k * k) * rt[1], yb = Math.sqrt(1 - k * k) * rb[1];
          make('path', {d: `M${xt.toFixed(1)} ${(yt + 4).toFixed(1)}L${xb.toFixed(1)} ${(yb - 4).toFixed(1)}`, stroke: '#6c7e77', 'stroke-width': 1.4, 'stroke-linecap': 'round'}, bin);
        }
        make('ellipse', {cx: 0, cy: T, rx: rt[0], ry: rt[1], fill: '#56645e'}, bin);
        // Crumpled paper in the bin, its top over the rim.
        make('path', {d: `M-12 ${T + 3}L-14 ${T - 6}L-8 ${T - 13}L0 ${T - 11}L6 ${T - 16}L13 ${T - 9}L11 ${T + 2}Z`, fill: '#fbfaf5', stroke: INK, 'stroke-width': 1.3, 'stroke-linejoin': 'round'}, bin);
        make('path', {d: `M-8 ${T - 6}L-2 ${T - 3}L4 ${T - 9}M2 ${T - 3}L7 ${T - 1}`, fill: 'none', stroke: '#b9b2a2', 'stroke-width': 1.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, bin);
        make('path', {d: `M${-rt[0]} ${T}A${rt[0]} ${rt[1]} 0 0 0 ${rt[0]} ${T}`, fill: 'none', stroke: '#a5b5ac', 'stroke-width': 3}, bin);
        make('path', {d: side, fill: 'none', stroke: INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round'}, bin);
        make('ellipse', {cx: 0, cy: T, rx: rt[0], ry: rt[1], fill: 'none', stroke: INK, 'stroke-width': 1.8}, bin);
        thingName(g, e, '쓰레기통', [rt[0] + 10, -10]);
        thingTag(g, e, [0, T - 36]);
      },
    },

    // E-waste (전자 폐기물): a tall collection bin in a recycling bin's green with a big recycling mark on a white label on
    // its front, full to overflowing with thrown-away electronics standing out over its rim: an old phone with a cracked
    // glass, a circuit board with its chips, a piece of a keyboard, and a cable hanging over the rim to the floor (blind
    // gate 1 of 2026-12-02: a board, a phone and a cable lying apart read as a touchpad; gate 2: a low tray with a small
    // mark read as a toolbox or a parts box). The bin is the main thing, so it reads as one thing; its front and right
    // walls are drawn after what is in it, so the heap stands inside. name ('전자 폐기물'), tag, tagTone, reveal.
    'e-waste': {
      footprint: 6.4,
      outlines: e => [boxOutline(e.x, e.y, EWASTE.w, EWASTE.d, EWASTE.h), boxOutline(e.x, e.y + EWASTE.d / 2 + EWASTE.lid.back / 2, EWASTE.w, EWASTE.lid.back, EWASTE.lid.up, EWASTE.h)],
      draw(g, e) {
        const {w: W, d: D, h: H, over, lid: LID} = EWASTE, wall = .3;
        block(g, 0, 0, {w: W, d: D, h: H, color: 'recycling', r: 6});
        // The opening: the inside of the bin, in shade, inside the rim.
        const rim = [P(-W / 2 + wall, -D / 2 + wall, H), P(W / 2 - wall, -D / 2 + wall, H), P(W / 2 - wall, D / 2 - wall, H), P(-W / 2 + wall, D / 2 - wall, H)];
        make('polygon', {points: rim.map(c => c.map(n => n.toFixed(1)).join(',')).join(' '), fill: '#4f5d57', stroke: INK, 'stroke-width': 1.2, class: 'cg-solid'}, g);
        // Its lid, swung open on its back edge and leaning back: we see its underside.
        const lid = [P(-W / 2, D / 2, H), P(W / 2, D / 2, H), P(W / 2, D / 2 + LID.back, H + LID.up), P(-W / 2, D / 2 + LID.back, H + LID.up)];
        make('polygon', {points: lid.map(c => c.map(n => n.toFixed(1)).join(',')).join(' '), fill: Stage.palette.recycling[1][1], stroke: INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round', class: 'cg-solid'}, g);
        // What is in it, from the back: the circuit board, the keyboard piece, the phone, each standing over the rim.
        block(g, -.75, .95, {w: 2.5, d: .22, h: H + 17, z: 4, color: 'circuit', r: 3, shadow: false});
        const board = onFace(-.75, .84, H + 9, g);
        for (const [u, v, w, h] of [[-15, -12, 12, 10], [3, -12, 10, 9]]) make('rect', {x: u, y: v, width: w, height: h, rx: 1.5, fill: '#2e3735', stroke: INK, 'stroke-width': 1}, board);
        make('path', {d: 'M-16 -15H-6M8 -3V2M-17 1H-12M13 1H17', stroke: '#e5d8a8', 'stroke-width': 1.4, 'stroke-linecap': 'round', fill: 'none'}, board);
        block(g, 1.05, .35, {w: 2.2, d: .3, h: H + 12, z: 4, color: 'base', r: 3, shadow: false});
        const keys = onFace(1.05, .2, H + 5, g);
        for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) make('rect', {x: -14 + c * 9.6 + (r ? 2 : 0), y: -6 + r * 8.6, width: 7.6, height: 7, rx: 1.4, fill: '#fffdf8', stroke: INK, 'stroke-width': .9}, keys);
        block(g, -.2, -.6, {w: 1.4, d: .24, h: H + over - 4, z: 4, color: 'charcoal', r: 3, shadow: false});
        const glass = onFace(-.2, -.72, H + 6, g);
        make('rect', {x: -7.5, y: -14, width: 15, height: 30, rx: 2, fill: '#2c3135'}, glass);
        make('path', {d: 'M-4.5 -12L0 -2L-4 6M0 -2L5.5 -7', fill: 'none', stroke: '#e9eef0', 'stroke-width': 1.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, glass);
        // The bin's front and right walls over the lower part of the heap, and the recycling mark on a white label on
        // the front, as large as the front allows.
        block(g, 0, -D / 2 + wall / 2, {w: W, d: wall, h: H, color: 'recycling', r: 3, shadow: false});
        block(g, W / 2 - wall / 2, 0, {w: wall, d: D, h: H, color: 'recycling', r: 3, shadow: false});
        const label = onFace(-.35, -D / 2, H * .47, g);
        make('rect', {x: -20, y: -18, width: 40, height: 36, rx: 5, fill: '#fbfbf6', stroke: INK, 'stroke-width': 1.3}, label);
        const mark = make('g', {class: 'cg-solid', transform: `${faceMatrix(-.35, -D / 2, H * .47)} scale(1.2)`, fill: 'none', stroke: '#2f6a45'}, g);
        icons.recycle(mark);
        cable(g, [[1.35, -.5, H + 4], [1.9, -1.5, H + 1], [2.05, -1.95, H - 8], [2.5, -2.3, 2]], '#3b4340', 3.8);
        thingName(g, e, '전자 폐기물', plus(P(-W / 2, -D / 2), -8, 16), 'right');
        thingTag(g, e, plus(P(-.2, -.6, H + over), 0, -24));
      },
    },

    // A die (subject 02): a rounded ivory cube with recessed pips on each visible face.
    // small: true draws it at two thirds (4.4 floor units, 44 high) in code, for three or more dice in one scene; the
    // name plates keep their size (guide 5.2), only the cube and its pips shrink.
    dice: {
      footprint: e => e?.small ? 4.4 : 6.6,
      outlines: e => e.small ? [boxOutline(e.x, e.y, 4.4, 4.4, 44)] : [boxOutline(e.x, e.y, 6.6, 6.6, 66)],
      draw(g, e) {
        const k = e.small ? 2 / 3 : 1, w = 6.6 * k, h = 66 * k, face = e.value ?? 5;
        const layouts = [[], [[0, 0]], [[-19, -16], [19, 16]], [[-19, -16], [0, 0], [19, 16]],
          [[-19, -16], [19, -16], [-19, 16], [19, 16]],
          [[-19, -16], [19, -16], [0, 0], [-19, 16], [19, 16]],
          [[-19, -18], [-19, 0], [-19, 18], [19, -18], [19, 0], [19, 18]]].map(set => set.map(([x, y]) => [x * k, y * k]));
        if (!Number.isInteger(face) || face < 1 || face > 6) throw new Error('Stage.objects.dice: value must be 1–6.');
        block(g, 0, 0, {w, d: w, h, color: 'paper', r: 9});
        const pips = (plane, positions) => {
          for (const [x, y] of positions) {
            make('circle', {cx: x, cy: y, r: 6.4 * k, fill: '#394646'}, plane);
            make('path', {d: `M${x - 4 * k} ${y + 3 * k}q${4 * k} ${4 * k} ${8 * k} 0`, fill: 'none', stroke: '#929e96', 'stroke-width': 1.2}, plane);
          }
        };
        pips(make('g', {class: 'cg-solid', transform: topMatrix(0, 0, h)}, g), layouts[face]);
        const [front, right] = [[2, 3], [3, 1], [1, 2], [2, 1], [1, 3], [3, 2]][face - 1];
        pips(onFace(0, -w / 2, h / 2, g), layouts[front]);
        const side = P(w / 2, 0, h / 2);
        pips(make('g', {class: 'cg-solid', transform: `matrix(1 -.5 0 1 ${side.join(' ')})`}, g), layouts[right]);
        thingName(g, e, '주사위', plus(P(-w / 2, -w / 2), -8, 16), 'right');
        thingTag(g, e, plus(P(0, 0, h), 0, -23));
      },
    },

    // Vertical slot board (D12). cells are ordered from the bottom to the top; marked: the indexes of cells marked green;
    // name, sub, tone: its name plate beside its right corner, with a second line and its tone as for a slot row;
    // nameSide 'below' puts it under the front corner. A height line ends on cell i at z = Stage.objects.size.stack.z(i).
    // hollow: the indexes of cells with nothing in them (room set free), drawn as a dashed outline with no block in it;
    // a marked hollow cell has a green outline (linux/capstone-rescue: the space a deleted file gave back).
    // gone: true leaves only a dashed outline of the whole stack where it stood (a disk taken out); its name plate stays.
    'slots-stack': {
      footprint: 5.5,
      outlines: e => [boxOutline(e.x, e.y, STACK.w, STACK.d, STACK.base + STACK.pitch * e.cells.length)],
      // A height line can end on a cell: its last via point on this box, at the cell's height (size.stack.z).
      solid: e => ({w: STACK.w, d: STACK.d, h: STACK.base + STACK.pitch * e.cells.length}),
      visibleExit: true,
      draw(g, e) {
        const {cells} = e;
        if (!Array.isArray(cells) || !cells.length || cells.length > 8) throw new Error('Stage.objects.slots-stack: give 1 to 8 cells.');
        const {w, d, base, pitch} = STACK;
        const corners = points => 'M' + points.map(point => P(...point).join(' ')).join('L');
        if (e.gone) {
          const hw = (w - .5) / 2, hd = (d - .5) / 2, top = base + pitch * cells.length - 4;
          make('path', {fill: 'none', stroke: '#7c8a92', 'stroke-width': 1.8, 'stroke-dasharray': '5 4', 'stroke-linejoin': 'round',
            d: corners([[-hw, -hd, 0], [hw, -hd, 0], [hw, hd, 0], [hw, hd, top], [-hw, hd, top], [-hw, -hd, top]]) + 'Z'
              + corners([[-hw, -hd, top], [hw, -hd, top], [hw, hd, top]]) + corners([[hw, -hd, 0], [hw, -hd, top]])}, g);
        } else rimBlock(g, 0, 0, {w, d, h: base, color: 'tripBase', r: 5});
        for (const [i, value] of e.gone ? [] : cells.entries()) {
          const z = base + i * pitch, selected = (e.marked ?? []).includes(i), failed = (e.failed ?? []).includes(i);
          if ([].concat(e.hollow ?? []).includes(i)) {
            const hw = (w - .5) / 2, hd = (d - .5) / 2, top = z + pitch - 4;
            // The faces are a pale veil, so that the cell below does not show through the words and the icon has a top to stand on.
            // One path for the outline and the inner edges: check-frame reads a stroke without a fill as a line.
            make('path', {stroke: failed ? Stage.tones.red[1] : selected ? Stage.tones.green[1] : '#7c8a92', 'stroke-width': failed ? 2.6 : 1.8, 'stroke-dasharray': '5 4', 'stroke-linejoin': 'round',
              fill: failed ? Stage.tones.red[0] : '#fffdf8', 'fill-opacity': .94,
              // Under another cell only the two faces in front show: the top's back edges would run under that cell.
              d: (i + 1 < cells.length
                ? corners([[-hw, -hd, z], [hw, -hd, z], [hw, hd, z], [hw, hd, top], [hw, -hd, top], [-hw, -hd, top]]) + 'Z'
                : corners([[-hw, -hd, z], [hw, -hd, z], [hw, hd, z], [hw, hd, top], [-hw, hd, top], [-hw, -hd, top]]) + 'Z'
                  + corners([[-hw, -hd, top], [hw, -hd, top], [hw, hd, top]])) + corners([[hw, -hd, z], [hw, -hd, top]])}, g);
          } else block(g, 0, 0, {w: w - .5, d: d - .5, h: pitch - 4, z, color: selected ? 'tripOn' : 'tripKey', r: 4, shadow: false});
          if (value === '' || value == null) continue;
          const height = pitch - 4;
          const plane = make('g', {class: 'cg-face', transform: faceMatrix(0, -(d - .5) / 2, z + height / 2)}, g);
          const half = (w - .5) * 7 - 4;
          make('rect', {x: -half, y: -height / 2 + 3, width: 2 * half, height: height - 6,
            class: 'cg-face-area', fill: 'none'}, plane);
          // A word wider than the face is set smaller (13.5, the name plates' size), and if it is still too wide it goes
          // on two lines split at a space ('시스템 소프트웨어').
          // 6 px each side, what check-stage asks of words on a face (5.2; the 4 px it kept was read as touching, v2.55).
          const said = String(value), room = 2 * half - 12;
          let lines = [said], size = 18;
          if (Stage.textWidth(said, 18, 850) > room) {
            size = 13.5;
            if (Stage.textWidth(said, size, 850) > room) {
              const words = said.split(' ');
              const cut = words.length < 2 ? -1 : [...words.keys()].slice(1).map(k => [k, Math.max(...[words.slice(0, k), words.slice(k)].map(w => Stage.textWidth(w.join(' '), size, 850)))]).sort((a, b) => a[1] - b[1])[0];
              if (!cut || cut === -1 || cut[1] > room) throw new Error(`Stage.objects.slots-stack: "${said}" does not fit a cell even on two lines. Shorten it.`);
              lines = [words.slice(0, cut[0]).join(' '), words.slice(cut[0]).join(' ')];
            }
          }
          const text = make('text', {'text-anchor': 'middle', y: lines.length > 1 ? -2.5 : size === 18 ? 5 : 4.5, 'font-size': size, 'font-weight': 850,
            fill: failed ? Stage.tones.red[1] : selected ? Stage.tones.green[1] : INK, 'data-answer': 'stack-value'}, plane);
          if (lines.length === 1) text.textContent = said;
          else lines.forEach((line, k) => (make('tspan', {x: 0, dy: k ? 13 : 0}, text).textContent = line));
        }
        if (e.icon && !e.gone) icon(g, ...P(0, 0, base + pitch * cells.length), iconOf(e.icon, 'slots-stack'), .8);
        // nameSide 'below': the plate under the front corner, for a stack whose right side a line climbs past.
        if (e.name && e.nameSide === 'below') pill(g, ...plus(P(w / 2, -d / 2), 0, e.sub ? 30 : 22), e.name, {size: e.nameSize ?? 13.5, sub: e.sub, tone: e.tone ?? 'paper'});
        else if (e.name) pill(g, ...plus(P(w / 2, d / 2, base), 10, 3), e.name, {align: 'left', size: e.nameSize ?? 13.5, sub: e.sub, tone: e.tone ?? 'paper'});
      },
    },
    // A bishop: turned pedestal, narrow neck and rounded, diagonally cut mitre.
    bishop: upright('비숍', 4.8, 4.8, 105, g => {
      physicalEllipse(g, 0, 2, 29, 13, '#b8b8aa');
      physicalPath(g, 'M-25 1Q-25-10-12-20L-8-51H8L12-20Q25-10 25 1Q0 20-25 1Z', '#dedbd0');
      physicalEllipse(g, 0, -42, 16, 6, '#bbb8aa');
      physicalPath(g, 'M-9 -48C-27-61-11-81 0-92C11-81 27-61 9-48Q0-42-9-48Z', '#f0eee4');
      physicalPath(g, 'M1-62L13-78', 'none', '#62665d', 5);
      physicalEllipse(g, 0, -98, 6.5, 6.5, '#e9e6db');
      physicalPath(g, 'M-17-5Q-9-10-8-16M-10-56Q-14-65-6-77', 'none', '#fffcf5', 2.4);
    }),

    // A deck and railings cross water on two piers. The rear railing is drawn first.
    bridge: upright('다리', 9, 6, 59, g => {
      const water = floorFace(g, 0, 0, .5);
      physicalRect(water, -57, -40, 114, 80, '#b7ced5', 8);
      for (const x of [-2.7, 2.7]) block(g, x, 0, {w: 1.05, d: 2.1, h: 31, color: 'wall', r: 3, shadow: false});
      const rail = y => {
        cable(g, [[-4, y, 52], [4, y, 52]], '#a39780', 4.2);
        for (const x of [-3.8, -1.9, 0, 1.9, 3.8]) cable(g, [[x, y, 32], [x, y, 52]], '#a39780', 4.2);
      };
      rail(1.35);
      block(g, 0, 0, {w: 8.4, d: 3, h: 8, z: 30, color: 'wood', r: 4, shadow: false});
      rail(-1.35);
    }),

    // Baseball cap: six-panel crown, button and a curved projecting brim.
    cap: upright('모자', 7.4, 6.6, 65, g => {
      physicalEllipse(g, -8, 0, 46, 16, '#c1c7c3', 'none');
      physicalPath(g, 'M-36 -16C-29-25-12-28 8-25L49-9Q61 0 41 15Q28 25 11 18L-34-1Z', '#909eaa');
      physicalPath(g, 'M-37 -20C-39-46-27-66-4-71C25-75 40-54 38-28C30-10-13-6-37-20Z', '#b8c8d6');
      physicalPath(g, 'M-6-70C-21-55-24-38-23-18M-6-70C9-55 13-35 12-16M-29-18C-8-8 24-16 37-27', 'none', '#768995', 2);
      physicalEllipse(g, -6, -72, 5.8, 3.4, '#a5b6c1');
      physicalPath(g, 'M12 14Q33 18 50 0', 'none', '#d7dfe3', 2.5);
    }),

    // A clock viewed through its circular case. hour and minute rotate from twelve.
    clock: upright('시계', 7.7, 1.2, 108, (g, e) => {
      const hour = e.hour ?? 12, minute = e.minute ?? 0, face = onFace(0, -.38, 56, g);
      physicalEllipse(face, 5, -3, 49, 49, '#879c9b');
      physicalEllipse(face, 0, 0, 49, 49, '#c2d0cc');
      physicalEllipse(face, 0, 0, 41, 41, '#faf9f2');
      for (let i = 0; i < 12; i++) {
        const radians = i * Math.PI / 6, x = Math.sin(radians), y = -Math.cos(radians);
        const inner = i % 3 ? 33 : 28;
        physicalPath(face, `M${inner*x} ${inner*y}L${36*x} ${36*y}`, 'none', '#5b6b64', i % 3 ? 1.5 : 2.6);
      }
      physicalPath(make('g', {transform: `rotate(${30 * hour + minute / 2})`}, face), 'M0 3V-19', 'none', INK, 4);
      physicalPath(make('g', {transform: `rotate(${6 * minute})`}, face), 'M0 4V-32', 'none', '#687d88', 2.8);
      physicalEllipse(face, 0, 0, 4.5, 4.5, '#748899');
    }, 26),

    // The two faces are different reliefs on the same milled rim.
    coin: upright('동전', 7, 2, 104, (g, e) => {
      const face = onFace(0, -.5, 53, g);
      physicalEllipse(face, 7, -3.5, 47, 47, '#b3aa91');
      physicalEllipse(face, 0, 0, 47, 47, '#d8cfb3');
      physicalEllipse(face, 0, 0, 39, 39, '#ece3c9', '#8c866f');
      for (let i = 0; i < 20; i++) {
        const a = i * Math.PI / 10;
        physicalEllipse(face, 42.5 * Math.sin(a), 42.5 * Math.cos(a), 1.1, 1.1, '#938a72', 'none');
      }
      if (e.side === 'tails') {
        physicalPath(face, 'M-21-13H21L16-20H-16ZM-17-8V13M-6-8V13M6-8V13M17-8V13M-23 16H23', 'none', '#89816b', 3.7);
      } else {
        physicalPath(face, 'M-20 24V15Q-12 10-10 3Q-15-4-12-15Q-8-28 6-27Q17-25 18-15L23-5L17-2V6Q14 12 6 12L9 18L17 24Z', '#b9ac8e', '#8a8169', 1.6);
      }
    }, 26),

    // Three cards stand in a fan, with pip marks and court-card proportions.
    'deck-of-cards': upright('카드 한 벌', 8.2, 2, 104, g => {
      const face = onFace(0, -.5, 47, g);
      for (const [x, angle] of [[-29, -15], [24, 13]]) {
        const back = make('g', {transform: `translate(${x} 0) rotate(${angle})`}, face);
        physicalRect(back, -25, -43, 50, 86, '#f3eee4', 5);
        physicalRect(back, -18, -35, 36, 70, '#acbbc9', 4);
        physicalPath(back, 'M0-24L12 0L0 24L-12 0Z', '#cbd5df', '#879bac');
      }
      physicalRect(face, -28, -47, 56, 94, '#faf8f1', 5);
      const pip = 'M0-14C-4-9-15-4-15 3C-15 11-6 13-2 8Q-2 15-7 17H7Q2 15 2 8C6 13 15 11 15 3C15-4 4-9 0-14Z';
      physicalPath(face, pip, '#434a49', '#434a49');
      for (const [x, y, angle] of [[-16, -27, 0], [16, 27, 180]]) {
        const corner = make('g', {transform: `translate(${x} ${y}) rotate(${angle}) scale(.49)`}, face);
        physicalPath(corner, pip, '#434a49', '#434a49');
      }
    }),

    // Domino run: two standing tiles, one tilted, and their divided pip faces.
    domino: upright('도미노', 9.3, 2.2, 95, g => {
      for (const [x, y, angle, pips] of [[2.6, .6, 17, 3], [0, .05, 0, 2], [-2.65, -.46, 0, 3]]) {
        const tileFace = make('g', {transform: `${faceMatrix(x, y, 1)} rotate(${angle})`}, g);
        physicalRect(tileFace, -14, -81, 38, 81, '#b4b6ab', 4);
        physicalRect(tileFace, -22, -77, 40, 77, '#eeede2', 4);
        physicalPath(tileFace, 'M-15-39H11', 'none', '#737b73', 2);
        for (const [cx, cy] of [[-10,-61], [6,-57], [0,-18], ...(pips === 3 ? [[-9,-9]] : [])]) {
          physicalEllipse(tileFace, cx, cy, 4.5, 4.5, '#505b55', 'none');
        }
      }
    }),

    door: upright('문', 6.1, 1.65, 120, (g, e) => {
      block(g, 0, .2, {w: 5.7, d: .55, h: 116, color: 'wood', r: 4});
      const face = onFace(0, -.08, 58, g);
      physicalRect(face, -32, -49, 64, 103, '#817c70', 3);
      const leaf = e.open ? make('g', {transform: 'matrix(.68 -.45 0 1 -11 -14)'}, face) : face;
      physicalRect(leaf, -29, -46, 58, 98, '#ded0b9', 3);
      physicalRect(leaf, -21, -37, 42, 47, '#eae0cd', 4);
      physicalRect(leaf, -21, 18, 42, 25, '#cfbea4', 4);
      physicalEllipse(leaf, 21, 12, 5, 5, '#a89b79');
    }),

    locker: upright('사물함', 7.3, 2.6, 108, g => {
      block(g, 0, 0, {w: 7, d: 2.4, h: 104, color: 'silver', r: 6});
      const face = onFace(0, -1.2, 55, g);
      for (const [i, x] of [-31, 0, 31].entries()) {
        physicalRect(face, x - 13, -40, 26, 86, ['#c2cdd4','#b2c5d0','#c1ccd2'][i]);
        physicalRect(face, x - 9, -35, 18, 22, '#f1f3ef', 2);
        make('text', {x, y: -19, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: INK}, face).textContent = 1 + i;
        physicalPath(face, `M${x-6}-9h12m-12 6h12m-12 6h12`, 'none', '#75858a', 2);
        physicalRect(face, x + 1.5, 14, 8, 15, '#75858a', 2);
      }
    }, 52),

    // A T-shirt on a hanger, hanging from a clothes rack that stands on the floor: the rack's posts, feet and bar, the
    // hanger's hook over the bar and the shirt hanging in the bar's plane, its cloth a little thick (gate of 2026-12-03:
    // a cut-out shirt stood on the floor was a flat silhouette).
    shirt: upright('셔츠', 8.6, 2.6, 122, g => {
      const STEEL = '#8a9a92', CLOTH = '#bad2c7', EDGE = '#92ada0';
      floorShadow(g, 0, 0, 4.4, 1.4);
      for (const x of [-3.9, 3.9]) {
        tube(g, [[x, 1.1, 2], [x, -1.1, 2]], STEEL, 4.5);
        tube(g, [[x, 0, 2], [x, 0, 118]], STEEL, 4.5);
      }
      tube(g, [[-3.9, 0, 118], [3.9, 0, 118]], STEEL, 4.5);
      physicalPath(onFace(0, 0, 118, g), 'M0 2v-7q0-6 6-6t5 6', 'none', '#6f7f78', 2.6);
      const shape = 'M-15-6Q0 9 15-6L31-1L48 14L36 32L25 25V82Q0 88-25 82V25L-36 32L-48 14L-31-1Z';
      const out = make('g', {class: 'cg-solid'}, g), fill = make('g', {class: 'cg-solid'}, g);
      for (const y of [.18, .06, -.06, -.18]) {
        make('path', {d: shape, transform: faceMatrix(0, y, 100), fill: INK, stroke: INK, 'stroke-width': 3.6, 'stroke-linejoin': 'round'}, out);
        make('path', {d: shape, transform: faceMatrix(0, y, 100), fill: EDGE}, fill);
      }
      const face = onFace(0, -.18, 100, g);
      physicalPath(face, shape, CLOTH);
      physicalPath(face, 'M-26-3L0-6L26-3', 'none', '#7f9a8d', 3);
      physicalPath(face, 'M-15-6Q0 9 15-6M-31-1L-25 25M31-1L25 25M-21 75Q0 80 21 75', 'none', '#7e9b8e', 2.2);
      physicalPath(face, 'M-12 60Q-10 45-11 35M14 62Q12 49 14 38', 'none', '#d7e7df', 2.3);
    }, 30),

    // Floor tiles laid in grout, with one loose piece exposing the installation bed.
    // grid: [cols, rows] lays that many tiles on the same floor, each smaller (a side the count divides, gcd 7.1: 7 × 5
    // tiles of 12 cm); covered: true lays every place and leaves the loose piece out (the floor done; math request 140,
    // v2.54). Without them it is the 3 × 3 floor with one tile lifted, as before.
    tile: {...upright('타일', 8.1, 8.1, 10, (g, e) => {
      const [cols, rows] = e.grid ?? [3, 3];
      if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols < 1 || rows < 1 || cols > 12 || rows > 12) throw new Error(`Stage.objects.tile: grid is [cols, rows], whole numbers 1 to 12, not ${JSON.stringify(e.grid)}.`);
      const covered = e.covered === true || e.grid != null && e.covered !== false;
      // Separate glazed squares on the floor. The loose tile exposes its clay edge and combed mortar.
      const glaze = ['#d9d6c8', '#c6cbbf', '#e1d4be', '#ccd0c8', '#d6cfbd', '#dedfd2', '#c7cdbc', '#dfd8c9', '#d5c9b7'];
      // k: one tile's size against the 3 × 3 floor's; the floor's middle stays where the 3 × 3 floor's middle is.
      const k = 3 / Math.max(cols, rows);
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = (col - row - (cols - rows) / 2) * 28 * k, y = (col + row - (cols + rows - 2) / 2) * 15 * k - 15;
          // Without grid the markup is the one published lessons have.
          const square = make('g', {transform: e.grid == null ? `translate(${(col - row) * 28} ${(col + row) * 15 - 45})`
            : `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${k.toFixed(4)})`}, g);
          physicalPath(square, 'M0-15l28 15L0 15-28 0Z', '#9b9d91', 'none');
          if (!covered && row === 0 && col === 2) {
            for (const offset of [-10, -4, 2, 8]) {
              physicalPath(square, `M${offset-9} ${-4-offset/2}l18 9`, 'none', '#c6c5b5', 2.2);
            }
            continue;
          }
          physicalPath(square, 'M-25 0l25 13L25 0v4L0 17-25 4Z', '#aca48e', '#989583', 1);
          physicalPath(square, 'M0-13L25 0 0 13-25 0Z', glaze[(row * cols + col) % glaze.length], '#9b9b8d', 1);
          physicalPath(square, 'M-20 0l20-10', 'none', '#f0ede0', 1.5);
        }
      }
      if (covered) return;
      const loose = make('g', {transform:'translate(61 -29)'}, g);
      physicalPath(loose, 'M-25-5L0 10 26 2v6L0 17-25 1Z', '#b7987b', '#827968', 1.5);
      physicalPath(loose, 'M-25-5l26-9 25 16L0 10Z', '#e9deca', '#918b7b', 1.5);
      physicalPath(loose, 'M-18-5l18-6m6 23 14-5', 'none', '#c7b29a', 1.5);
    }, e => {
      // The name 24 below the floor's front corner (17 under a tile's middle): 56 for the 3 × 3 floor, higher for a
      // floor of smaller tiles.
      if (e.grid == null) return 56;
      const [cols, rows] = e.grid, k = 3 / Math.max(cols, rows);
      return (cols + rows - 2) / 2 * 15 * k - 15 + 17 * k + 24;
    }),
      // The squares are drawn 15 px above the middle (the markup published lessons have), so the outline lines stop at
      // sits there too: 15 px up the screen is (-1.07, +1.07) on the floor. It sat at the middle, and a line from the
      // front stopped 32 units short of the squares (v2.55, check-objects.py).
      outlines: e => [boxOutline(e.x - 15 / 14, e.y + 15 / 14, 8.1, 8.1, 10)],
    },

    'tower-of-hanoi': upright('하노이 탑', 10, 4.7, 90, g => {
      block(g, 0, 0, {w: 9.8, d: 3.8, h: 9, color: 'wood', r: 5});
      for (const x of [3.2, 0, -3.2]) {
        const [u,v] = P(x,0,9);
        physicalPath(g, `M${u} ${v}V${v-75}`, 'none', INK, 10);
        physicalPath(g, `M${u} ${v}V${v-75}`, 'none', '#cabb9f', 7);
      }
      const [x, y] = P(-3.2, 0, 18);
      for (const [i, [rx, upper, lower]] of [[22,'#c9aeab','#9b8581'],[17,'#d2c7a9','#aa9d82'],[12,'#aec6bf','#819e95']].entries()) {
        const middle = y - i * 13;
        physicalPath(g, `M${x-rx} ${middle-2}v7a${rx} 8 0 0 0 ${2*rx} 0v-7Z`, lower);
        physicalEllipse(g, x, middle - 2, rx, 8, upper);
        physicalEllipse(g, x, middle - 4, 4.7, 3.7, '#bdad91');
      }
      // The first rod crosses the stack's top hole.
      physicalPath(g, `M${x} ${y-30}V${y-66}`, 'none', '#cabb9f', 6);
    }, 65),

    'traffic-light': upright('신호등', 4, 3.6, 139, (g,e) => {
      standFoot(g, 50);
      block(g, 0, 0, {w: 2.9, d: 1.5, h: 86, z: 48, color: 'charcoal', r: 7, shadow: false});
      const face = onFace(0, -.75, 91, g);
      const active = e.active ?? 'red';
      ['red','amber','green'].forEach((state, i) => {
        const y = (i - 1) * 24;
        physicalEllipse(face, 0, y, 11, 10, '#87908a', '#273330');
        physicalEllipse(face, -1.5, y + 1, 8.2, 7.8, state === active ? ['#ec3e30','#f7b21c','#28be5c'][i] : ['#8c7773','#8e8268','#788a7d'][i], '#37423d');
        physicalPath(face, `M-10 ${y-3}q8-12 19-2`, 'none', '#293632', 3);
      });
    }),

    train: upright('기차', 12, 4.2, 81, g => {
      for (const [x, w] of [[-3.9, 3.6],[-.4, 2.6],[3.05, 3.7]]) {
        const wheels = onFace(x, -1.65, 12, g);
        for (const dx of [-w*4.4,w*4.4]) {
          physicalEllipse(wheels, dx, 0, 9, 9, '#6f7b79');
          physicalEllipse(wheels, dx, 0, 4, 4, '#bdc6c3');
        }
        block(g, x, 0, {w, d: 3.25, h: 26, z: 17, color: 'lan', r: 9, shadow: false});
        const face = onFace(x, -1.625, 32, g);
        if (x < -3) {
          physicalRect(face, -21, -8, 16, 13, '#e6edef', 4);
          physicalRect(face, 0, -8, 16, 13, '#b2c3c7', 3);
        } else {
          for (const dx of [-10, 5]) physicalRect(face, dx - 4, -8, 10, 13, '#d9e4e7', 2);
        }
      }
    }, 43),

    // A glass cabinet of bottles beside a payment panel and a separate pickup bay.
    'vending-machine': upright('자판기', 7.4, 3.3, 129, g => {
      block(g, 0, 0, {w: 7.1, d: 3, h: 122, color: 'recycling', r: 6});
      const face = onFace(0, -1.5, 61, g);
      physicalRect(face, -43, -50, 59, 71, '#758581', 5);
      physicalRect(face, -39, -46, 51, 62, '#e9efea', 3);
      for (const y of [-25, 3]) {
        physicalPath(face, `M-37 ${y+10}H10`, 'none', '#81958b', 2.1);
        for (const [i, x] of [-30, -13, 4].entries()) {
          physicalPath(face, `M${x-2} ${y-9}h4v6l3 4v7h-10v-7l3-4Z`, ['#b8cbc2','#c4b4ad','#c6c7aa'][i], '#687972', 1.4);
        }
      }
      physicalRect(face, 23, -34, 16, 13, '#657771', 2);
      physicalRect(face, 23, -10, 16, 9, '#dbe3d8', 2);
      physicalRect(face, -31, 29, 59, 17, '#6a7a71', 4);
      physicalPath(face, 'M-23 34H20', 'none', '#bac6bc', 2.4);
    }, 53),
    // Backpack: shoulder straps behind a rounded fabric shell, a loop on top and a separate zipped front pocket.
    backpack: upright('배낭', 6.8, 4.4, 117, g => {
      cable(g, [[-1.7,1,18],[-2.7,2.1,37],[-2.45,2.15,70],[-1.45,1.1,91]], '#889b91', 8.5);
      cable(g, [[1.7,1,18],[2.8,2.1,37],[2.4,2.15,70],[1.45,1.1,91]], '#889b91', 8.5);
      cable(g, [[-.55,0,93],[-.55,.25,109],[.55,.25,109],[.55,0,93]], '#768c81', 8);
      block(g, 0, -.25, {w: 5.7, d: 3.1, h: 93, color: 'recycling', r: 17});
      const face = onFace(0, -1.81, 45, g);
      physicalPath(face, 'M-32-25Q-16-41 3-40Q22-40 33-26', 'none', '#586b63', 2.5);
      physicalPath(face, 'M-31 29V6Q-31-2-23-3H24Q31-3 31 6V29Q31 36 24 37H-23Q-31 36-31 29Z', '#a2b9ad');
      physicalPath(face, 'M-26 8H25', 'none', '#62776a', 2.5);
      physicalRect(face, 20, 7, 7, 10, '#889990', 2);
      physicalRect(face, -11, -23, 22, 11, '#d8ded5', 3);
    }, 49),
    // A desk lamp: shade, bulb, curved stem and weighted foot.
    lamp: upright('전등', 6, 4.7, 126, (g, e) => {
      const on = e.on === true;
      block(g, -1.1, .1, {w: 4.3, d: 3.7, h: 8, color: 'silver', r: 10});
      cable(g, [[-1.1,.1,8],[-1.1,.1,60],[-.65,.1,93],[.65,.1,102],[1.5,.1,98]], '#9aa9a1', 8);
      if (on) {
        const light = floorFace(g, 1.55, -1.4, .15);
        make('ellipse', {cx: 0, cy: 0, rx: 41, ry: 41, fill: '#e3d8af', opacity: .46}, light);
      }
      const [x,y] = P(1.5,.1,96);
      const shade = make('g',{transform: `translate(${x} ${y}) rotate(14)`},g);
      physicalEllipse(shade, 0, 21, 25, 8, '#918d7f');
      physicalEllipse(shade, 0, 21, 9, 10, on ? '#ede1bb' : '#e2e3d9');
      physicalPath(shade,'M-14-16Q0-22 14-16L25 20Q0 29-25 20Z','#c0c9c3');
      physicalPath(shade,'M-17-9L-24 15M-10-14Q1-17 10-13','none','#e7ece6',2);
    }, 45),

    // An uncovered hard disk. Read head and platter sit inside the rim.
    'hard-disk': upright('하드 디스크', 9.4, 7.6, 20, g => {
      block(g, 0, 0, {w: 8.4, d: 7.6, h: 15, color: 'silver', r: 11});
      const side = onFace(0,-3.82,8,g);
      physicalRect(side,-32,-4,29,9,'#5f6b68',2);
      physicalRect(side,4,-4,20,9,'#68736d',2);
      const face = floorFace(g,0,0,15);
      physicalRect(face,-54,-48,108,96,'#879796',8);
      physicalRect(face,-47,-41,94,82,'#aebbbb',7);
      for (const [x,y] of [[-46,-39],[46,-39],[-46,39],[46,39]]) {
        physicalEllipse(face,x,y,4.5,4.5,'#d8dedb');
        physicalPath(face,`M${x-2} ${y}h4`,'none','#626e67',1);
      }
      physicalEllipse(face,-8,-1,36,36,'#dbe1dd');
      physicalEllipse(face,-8,-1,29,29,'#e8ebe7','#929f98');
      physicalEllipse(face,-8,-1,11,11,'#9daaa6');
      physicalEllipse(face,-8,-1,5,5,'#d9dedb');
      physicalPath(face,'M35 25Q40 17 33 10L10-9L-1-7L-3-2L7 2L23 25Q28 31 35 25Z','#c4bbb1');
      physicalEllipse(face,29,20,7,7,'#e0ded5');
      physicalRect(face,-7,-8,10,8,'#5b665f',1.5);
    }, 79),

    // A 2.5-inch drive enclosure with separate L-keyed SATA power and data sockets.
    ssd: upright('SSD', 9.1, 7.2, 22, g => {
      const shell = 'M-64-51L19-84Q23-86 28-82L66-43Q70-39 64-36L-18 1Q-22 3-26-1L-64-43Q-68-47-64-51Z';
      physicalPath(g, 'M-66-47L-21 0L68-40V-25L-20 15Q-24 16-27 12L-66-29Z', '#78857f');
      physicalPath(g, shell, '#c2cbc8');
      physicalPath(g, 'M-47-47L20-74 52-42-17-12Z', '#dce1db', '#94a09a');
      physicalPath(g, 'M-38-48l46-18m-40 24 33-13', 'none', '#9ca9a4', 2);
      for (const [x,y] of [[-56,-46],[22,-78],[58,-39],[-22,-4]]) physicalEllipse(g,x,y,3.3,2,'#66726d');
      physicalPath(g, 'M-12 1L28-17V-8L-12 10ZM34-20L59-31V-22L34-11Z', '#495653');
      physicalPath(g, 'M-8 5l30-13v-3m17-4 15-7v-3', 'none', '#c6b692', 2.6);
    }, 36),
    // A passenger car: the body and the cabin are two blocks of one car, the windows are panes in the cabin's own faces,
    // and four wheels on axles along y meet the floor (the far two behind the body).
    car: upright('자동차', 9.2, 4.6, 66, g => {
      for (const x of [-2.75, 2.65]) wheel(g, x, 1.7, 13, 13, .7, {rim: '#c3cdc9', inner: .55});
      block(g, 0, 0, {w: 9, d: 3.6, h: 19, z: 9, color: 'lan', r: 8});
      block(g, -.7, 0, {w: 4.9, d: 3.3, h: 18, z: 28, color: 'lan', r: 9, shadow: false});
      const side = onFace(-.7, -1.66, 37, g);
      physicalPath(side, 'M-30 6V-4Q-30-9-25-9H-3V6Z', '#e0eaeb', '#5f7a85');
      physicalPath(side, 'M3 6V-9H22Q27-9 28-4L29 6Z', '#e0eaeb', '#5f7a85');
      const front = onSide(1.76, 0, 37, g);
      physicalPath(front, 'M-19 7V-5Q-19-9-15-9H15Q19-9 19-5V7Z', '#d5e3e6', '#5f7a85');
      physicalPath(front, 'M-12-6L-4 4', 'none', '#f4f8f6', 2.2);
      const nose = onSide(4.5, 0, 18, g);
      for (const u of [-17, 17]) physicalRect(nose, u - 5, -4, 10, 6, '#efe5c4', 2);
      physicalRect(nose, -9, -3, 18, 7, '#8ea4ad', 2);
      const door = onFace(0, -1.81, 19, g);
      physicalPath(door, 'M-30-8V5M2-8V5M-25-4h7M7-4h7', 'none', '#6b899a', 1.5);
      for (const x of [-2.75, 2.65]) wheel(g, x, -1.7, 13, 13, .7, {rim: '#c3cdc9', inner: .55});
    }, 54),

    // The default picture is a pair on a rest. For counting individual sticks use state: 'single'.
    // The layout proxy for the name plate uses a single stick tapering to its tip,
    // lying on the floor with its tip end on a small rest, drawn as a solid with its top, side and end faces (a flat
    // cut-out laid on the floor had no thickness, gate of 2026-12-03).
    chopstick: {
      footprint: 13.2,
      outlines: e => [boxOutline(e.x, e.y, 12.9, 1.4, 16)],
      draw(g, e) {
        const A = -6.2, B = 6.2, REST = 4.1, rest = 6, s = x => .26 - .12 * (x - A) / (B - A), hz = x => s(x) * 17;
        const base = x => x <= A ? 0 : rest * (x - A) / (REST - A);
        floorShadow(g, 0, 0, 6.2, .55);
        block(g, REST, 0, {w: .9, d: 1.5, h: rest, color: 'appliance', r: 3});
        const at = (x, y, up) => [x, y * s(x), base(x) + (up ? 2 * hz(x) : 0)];
        facet(g, [at(A, -1, 0), at(B, -1, 0), at(B, -1, 1), at(A, -1, 1)], '#c2ab87');
        facet(g, [at(A, -1, 1), at(B, -1, 1), at(B, 1, 1), at(A, 1, 1)], '#e3cfb3');
        facet(g, [at(B, -1, 0), at(B, 1, 0), at(B, 1, 1), at(B, -1, 1)], '#b39b78');
        for (const x of [-4.6, -4.2]) physicalPath(g, `M${P(...at(x, -1, 0)).map(n => n.toFixed(1)).join(' ')}L${P(...at(x, -1, 1)).map(n => n.toFixed(1)).join(' ')}L${P(...at(x, 1, 1)).map(n => n.toFixed(1)).join(' ')}`, 'none', '#9c8970', 2);
        thingName(g, e, '젓가락', plus(P(-2.6, 0), -19, 17), 'right');
        thingTag(g, e, [1, -31]);
      },
    },

    'lottery-ticket': upright('추첨권', 9, 1.25, 95, (g,e) => {
      const ticket=make('g',{transform:'rotate(-9 0 -35)'},g);
      const outline='M-63-77H62V-50a8 8 0 0 0 0 16V1H-63v-35a8 8 0 0 0 0-16Z';
      uprightSilhouette(ticket,outline,'#e1cfab','#a79880',3,2);
      physicalPath(ticket,'M-48-68H47','none','#b5a386',2);
      physicalRect(ticket,-48,-53,95,32,'#dbe0d6',5);
      for(const x of [-30,-3,24]){
        const star=make('g',{transform:`translate(${x} -37)`},ticket);
        physicalPath(star,'M0-10l3 7 8 1-6 5 2 8-7-4-7 4 1-8-5-5 8-1Z','#bc9d69');
      }
      physicalPath(ticket,'M20-51h25v27H30l8-8-8 1 6-9-12 2 8-7Z','#a6b2ac','#88978d',1.4);
      make('text',{x:0,y:-5,'text-anchor':'middle','font-size':13,'font-weight':700,fill:INK},ticket).textContent=e.number??'024';
    }, 37),

    'usb-drive': upright('USB 메모리', 12, 3.6, 32, g => {
      block(g,3.56,0,{w:3.6,d:2.42,h:12,z:5,color:'silver',r:2.6});
      const plug=floorFace(g,3.56,0,17);
      for (const y of [-8,8]) physicalRect(plug,0,y-3.7,10,7.4,'#697671',1.4);
      block(g,-1.34,0,{w:7,d:3.35,h:26,color:'charcoal',r:12});
      const top=floorFace(g,-1.34,0,26);
      physicalRect(top,-34,-14,67,28,'#aebcb5',8);
      physicalEllipse(top,-24,0,7,8,'#65726b');
      physicalPath(top,'M-6 0H24m-21 0v-6h9m-4 6v6h9m7-6l-5-4m5 4l-5 4','none','#455a50',2.4);
    }, 62),
    // A closed three-tier storage cylinder, taller than a graph node.
    store: {
      footprint: 7,
      outlines: e => [boxOutline(e.x, e.y, 5.5, 5.5, 65)],
      draw(g, e) {
        const rx = 45, ry = 19, top = -56;
        physicalEllipse(g, 0, 4, rx + 1, ry, '#a9d3c7', 'none');
        physicalPath(g, `M-${rx} ${top}a${rx} ${ry} 0 0 1 ${2*rx} 0V-3a${rx} ${ry} 0 0 1 -${2*rx} 0Z`, '#72ccb8');
        physicalPath(g, 'M-37-52V-9C-34 0-15 9 7 9V-44Z', '#8ae5d0', 'none');
        for (const y of [-38, -21]) {
          physicalPath(g, `M-44 ${y+2}a44 18 0 0 0 88 0`, 'none', '#d0f2e9', 1.5);
          physicalPath(g, `M-44 ${y}a44 18 0 0 0 88 0`, 'none', '#356c60', 1.6);
        }
        physicalEllipse(g, 0, top, rx, ry, '#d0f2e9');
        // The cylinder is already the database sign, so a database icon on its lid would draw it twice (2026-12-03).
        if (e.icon && e.icon !== 'database') {
          const lid = make('g', {transform: `translate(0 ${top}) scale(1.42 1)`}, g);
          icon(lid, 0, 0, iconOf(e.icon, 'store'), 1.13).classList.add('cg-icon');
        }
        thingName(g, e, null, [rx + 17, -23]);
      },
    },

    // A radio mast, with three sector antennas and diagonal braces between its legs.
    'base-station': upright('기지국', 5.8, 4.8, 154, g => {
      block(g,0,0,{w:4.2,d:3.4,h:6,color:'silver',r:4});
      const side=onFace(0,-.41,9,g);
      physicalPath(side,'M-23 0L-10-117H10L23 0','none','#566864',7);
      physicalPath(side,'M-23-2L17-27L-17-52L13-77L-11-102M23-2L-17-27L17-52L-13-77L11-102','none','#879994',4);
      physicalPath(side,'M-16-27h32m-29-25h26m-22-25h18m-16-25h14','none','#64756e',2.7);
      cable(g,[[-1,0,102],[-1,.6,121],[1,.6,121],[1,0,102]],'#899b96',5);
      for (const [x,y,z] of [[-.92,.54,109],[1.15,.55,108],[0,-.7,116]]) {
        block(g,x,y,{w:.76,d:.75,h:27,z,color:'appliance',r:3,shadow:false});
      }
    }, 43),

    // A hinged portable computer, with the display glass and keyboard on different planes.
    laptop: upright('노트북', 8.5, 6.8, 90, g => {
      block(g, 0,-.15, {w:8,d:5.6,h:8,color:'silver',r:7});
      block(g, 0,2.45, {w:8,d:.5,h:80,z:6,color:'charcoal',r:6,shadow:false});
      const face=onFace(0,2.19,49,g);
      physicalRect(face,-50,-35,100,65,'#78938e',4);
      physicalPath(face,'M-47-31H16L-17 25H-47Z','#91a9a3','none');
      physicalEllipse(face,0,-39,2,2,'#7c8e84','none');
      const deck=floorFace(g,0,-.25,8);
      physicalRect(deck,-49,-30,98,40,'#8a9791',5);
      for (let row=0; row<3; row++) for (let col=0; col<7; col++) {
        physicalRect(deck,-42+12.5*col,-25+10.5*row,9.2,7.8,'#e1e8e2',1.6);
      }
      physicalRect(deck,-17,17,34,15,'#dbe3df',3);
    }, 69),

    // A desk phone with a cradled receiver and a three-by-four keypad.
    telephone: upright('전화기', 7.6, 6.9, 51, g => {
      block(g,0,0,{w:7.5,d:6.5,h:25,color:'silver',r:10});
      const keys=floorFace(g,.8,-.38,25);
      physicalRect(keys,-25,-29,55,16,'#6e8984',4);
      for (let row=0;row<4;row++) for (let col=0;col<3;col++) {
        physicalRect(keys,-23+col*15,-6+row*10,11,8,'#e7ece7',2.2);
      }
      const receiver=floorFace(g,-2.25,0,36);
      uprightSilhouette(receiver,'M-16-37Q-16-42-9-42H11Q16-42 16-36V-24Q16-18 9-18H8V18H12Q17 18 17 24V36Q17 42 11 42H-9Q-16 42-16 36V25Q-16 18-10 18H-9V-18H-10Q-16-18-16-24Z','#596660','#8d9d93',1.5,4.8);
      physicalPath(receiver,'M-7-32h13m-13 64h13','none','#a3b1a9',3);
      cable(g,[[-2.38,-2.8,23],[-3.8,-3.8,7],[-4.4,-2.8,3],[-3.7,-1.9,8]],'#7f8d85',4);
    }, 62),

    // One section of an exposed transmission cable. kind selects what can be seen at the cut end.
    'transmission-medium': upright('전송 매체', 9, 7, 84, (g,e) => {
      const kind=e.kind ?? 'copper', fiber=kind==='fiber';
      const points=[[-3.8,1.1,4],[-2.2,-2.4,4],[.4,-2.2,11],[2.7,-.45,58]];
      cable(g,points,fiber?'#b8a8b2':'#8ba4a7',22);
      const cut=onFace(2.7,-.45,58,g);
      physicalEllipse(cut,0,0,12,11,'#e1e2d9');
      const strands=fiber?['#bfbac7','#bdcdd6','#b8c7bf']:['#a68d6e','#b19b82','#a99277'];
      [-1,0,1].forEach((n,i)=>{
        const bend=11*n;
        const strand=`M${6*n} 0Q12 ${bend-14} 36 ${bend-23}`;
        physicalPath(cut,strand,'none','#536a60',6.6);
        physicalPath(cut,strand,'none',strands[i],4.9);
        physicalEllipse(cut,36,bend-23,3.8,3.8,fiber?'#e0e1dc':'#b9a081','#6b7468');
      });
    }, 31),

    // A wall cut away at the sides; staggered masonry joints continue around the corner.
    wall: upright('벽', 8.7, 1.7, 97, g => {
      block(g,0,0,{w:8.5,d:1.4,h:89,color:'wall',r:3});
      const bricks=onFace(0,-.71,44.5,g);
      physicalRect(bricks,-57,-42,114,84,'#d3c1b4',2.1);
      for (let row=0;row<4;row++) {
        const top=-41+21*row, joints=row%2?[-44,-15,15,44]:[-29,0,29];
        physicalPath(bricks,`M-56 ${top}H56`,'none','#eee7de',2.3);
        for (const x of joints) physicalPath(bricks,`M${x} ${top}v21`,'none','#eee7de',2.3);
      }
      const end=P(4.26,0,44.5);
      const edge=make('g',{class:'cg-solid',transform:`matrix(1 -.5 0 1 ${end.join(' ')})`},g);
      physicalPath(edge,'M-8-19H8m-16 21h16m-16 21h16','none','#d9cec2',2.4);
    }, 48),

    // A connected lamp as one device: a smart hub on the floor with the wireless mark printed on its front, the lamp
    // (stem, socket, glass bulb) standing on it and the phone that switches it lying on its top, the bulb's switch on its
    // screen (gate of 2026-12-03: a lamp and a phone apart, with a signal mark floating between them, read as two things).
    'iot-device': upright('사물 인터넷(IoT)', 7.4, 5, 100, g => {
      const HUB = [0, .2], L = [-1.75, .45], H = 13;
      block(g, ...HUB, {w: 5.6, d: 2.5, h: H, color: 'silver', r: 5});
      const front = onFace(-1.2, HUB[1] - 1.25, H / 2, g);
      for (const rr of [3.5, 7, 10.5]) physicalPath(front, `M${(-rr * .7).toFixed(1)} ${(3 - rr * .55).toFixed(1)}A${rr} ${rr} 0 0 1 ${(rr * .7).toFixed(1)} ${(3 - rr * .55).toFixed(1)}`, 'none', '#557566', 2.2);
      physicalEllipse(front, 0, 3.4, 1.8, 1.8, '#557566', 'none');
      physicalEllipse(onFace(1.9, HUB[1] - 1.25, H / 2, g), 0, 0, 2.2, 2.2, '#b9dda2', INK);
      post(g, L, H, H + 30, .2, '#9aa7a1');
      block(g, ...L, {w: .9, d: .9, h: 13, z: H + 30, color: 'silver', r: 3, shadow: false});
      const B = [...L, H + 62], [bx, by] = P(...B);
      make('circle', {cx: bx.toFixed(1), cy: by.toFixed(1), r: 27, fill: '#f6efd2', opacity: .85, class: 'cg-solid'}, g);
      ball(g, B, 1.1, '#efe4b6', '#fbf6e1');
      physicalPath(g, `M${(bx - 6).toFixed(1)} ${(by + 12).toFixed(1)}v-8l3-4 3 4 3-4 3 4v8`, 'none', '#b49a62', 1.6);
      block(g, 1.2, .2, {w: 3, d: 1.7, h: 3, z: H, color: 'charcoal', r: 4, shadow: false});
      const screen = floorFace(g, 1.2, .2, H + 3);
      make('rect', {x: -18, y: -9, width: 36, height: 18, rx: 3, fill: 'url(#cg-glass)', class: 'cg-solid'}, screen);
      physicalPath(screen, 'M-13-3a4 4 0 1 1 8 0q0 3-2 4.5v2h-4v-2q-2-1.5-2-4.5Z', '#efe4b6', INK, 1);
      physicalRect(screen, 1, -3.5, 12, 7, '#b9dda2', 3.5);
      physicalEllipse(screen, 9.5, 0, 2.5, 2.5, '#ffffff', INK);
    }, 48),
    // A wall plug on its own. The plug of the power cable uses the same rounded shell and paired round pins.
    'power-plug': upright('전원', 5, 3.8, 115, g => {
      const shape = physicalPath(g, 'M-7 0Q-7 14-15 20', 'none', INK, 9);
      shape.setAttribute('stroke-linecap','round');
      physicalPath(g, 'M-7 0Q-7 14-15 20', 'none', '#b7bdb6', 6);
      block(g, 0, 0, {w: 1.8, d: 1.7, z: 2, h: 22, r: 6, color: 'silver'});
      block(g, 0, 0, {w: 4.7, d: 3.35, z: 15, h: 62, r: 10, color: 'appliance', shadow: false});
      for (const x of [-1.04, 1.04]) {
        block(g, x, 0, {w: .8, d: .8, z: 74, h: 7, r: 3, color: 'silver', shadow: false});
        block(g, x, 0, {w: .64, d: .64, z: 79, h: 24, r: 3, color: 'brass', shadow: false});
      }
      const face = onFace(0, -1.68, 43, g);
      physicalPath(face, 'M-13-21H14Q20-21 20-15V16Q20 21 14 21H-13Q-19 21-19 15V-15Q-19-21-13-21Z',
        '#e4e8e4','#a2aea5',1.4);
      physicalPath(face, 'M-9-9H9m-18 6h18m-18 6h18m-18 6h18', 'none', '#a5afa7', 1.7);
    }, 44),
    // A house on the floor grid with overhanging gable roof, inset windows, door and chimney.
    house: upright('집', 8, 6.4, 132, g => {
      block(g,0,0,{w:6.7,d:5.3,h:68,color:'wall',r:3});
      block(g,1.9,1.65,{w:.9,d:1.1,z:75,h:44,color:'wood',r:2,shadow:false});
      const roof = (points, fill) => make('polygon',{
        points:points.map(p=>P(...p).join(',')).join(' '), fill,stroke:INK,'stroke-width':1.7,
        'stroke-linejoin':'round',class:'cg-solid',
      },g);
      roof([[-3.7,3,65],[0,3,109],[0,-3,109],[-3.7,-3,65]],'#ae9e95');
      roof([[0,-3,109],[0,3,109],[3.7,3,65],[3.7,-3,65]],'#aa9086');
      roof([[-3.7,-3,65],[0,-3,109],[3.7,-3,65]],'#d5c8b6');
      const face=onFace(0,-2.66,33,g);
      physicalRect(face,-11,-17,22,47,'#ac9c87',2);
      physicalRect(face,-7,-12,14,22,'#c9baa4',1.9);
      physicalEllipse(face,6,18,2.3,2.3,'#6f6555','none');
      for (const x of [-30,29]) {
        physicalRect(face,x-10,-15,20,22,'#a7c0c0',3);
        physicalPath(face,`M${x} -12V4m-8-8h16`,'none','#e8ede7',2.3);
      }
      const attic=onFace(0,-3.01,79,g);
      physicalEllipse(attic,0,0,7,7,'#b4c7c8');
      physicalPath(attic,'M-5 0H5M0-5V5','none','#edf1ea',1.35);
    }, 62),

    // A mechanical key: drilled bow, long shaft and stepped teeth.
    key: upright('열쇠', 10.3, 4.5, 15, g => {
      const face=floorFace(g,0,0,7);
      const shape='M-36-8H47V-4H60V6H51V19H38V11H29V18H17V10H-36C-41 23-54 27-66 21C-81 13-84-2-78-13C-71-27-50-31-39-16Z';
      uprightSilhouette(face,shape,'#ded1a3','#ae9d72',4,4);
      physicalEllipse(face,-61,0,10,10,'#a09272');
      physicalEllipse(face,-61,0,6.7,7.3,'#e8eddf','#746c58');
      physicalPath(face,'M-27-4H43M-28 4H15','none','#f2e6bd',2.5);
    }, 59),

    // A wall-hung boiler. Vent/flue and supply/return pipes are visibly separate from the control panel.
    boiler: upright('보일러', 6.6, 3.5, 150, g => {
      cable(g,[[.6,.4,98],[.6,.4,123],[.6,1.8,134],[1.2,3.2,134]],'#aab7b3',15);
      for (const [i,x] of [-1.6,-.6,.6,1.6].entries()) {
        cable(g,[[x,-.22,26],[x,-.22,7],[x,-.74,0]],i%2?'#8ca7b1':'#aca08f',6.6);
        block(g,x,-.22,{w:.48,d:.42,h:6,z:9,color:'silver',r:2,shadow:false});
      }
      block(g,0,0,{w:6.3,d:2.8,z:24,h:83,color:'appliance',r:8,shadow:false});
      const face=onFace(0,-1.41,65,g);
      physicalRect(face,-35,9,70,21,'#91a39c',4.5);
      physicalRect(face,-26,13,24,12,'#cad9cc',2.5);
      physicalEllipse(face,12,20,6,6,'#c2cfc6');
      physicalEllipse(face,25,20,3.8,3.8,'#d2dcd2');
      for (let i=0;i<4;i++) physicalPath(face,`M-26 ${-24+i*5}h19`,'none','#a4b0a7',1.8);
    }, 43),
    // Cylindrical dry cell with a raised positive terminal and an insulating sleeve.
    battery: upright('배터리', 3.9, 3.6, 116, g => {
      const rx=24,ry=12,top=-92;
      physicalEllipse(g,0,2,rx,ry,'#a6afab');
      physicalPath(g,`M-24 ${top}a24 12 0 0 1 48 0V0a24 12 0 0 1-48 0Z`,'#8f9996');
      physicalPath(g,'M-24-73a24 12 0 0 0 48 0v55a24 12 0 0 1-48 0Z','#b1c7bd');
      physicalPath(g,'M-18-67v52q4 4 7 5v-54Z','#c4d5cc','none');
      physicalEllipse(g,0,top,rx,ry,'#bcc8c4');
      physicalEllipse(g,0,top-7,10,5.5,'#d8e0db');
      physicalPath(g,'M-9-99v5a9 5 0 0 0 18 0v-5','none','#667670',2);
      physicalPath(g,'M-6-55h12m-6-6v12M-6-24h12','none','#576b62',3.2);
    }, 35),

    // A compact board in an open, low enclosure with its fixed controller, flash and sensor ports.
    'embedded-system': upright('임베디드 시스템', 8.8, 6.4, 48, g => {
      block(g,0,0,{w:8.1,d:6,h:19,color:'silver',r:7});
      block(g,0,0,{w:7.4,d:5.4,h:5,z:18,color:'circuit',r:4,shadow:false});
      const surface=floorFace(g,0,0,23);
      for (const y of [-24,-14,-4,6,16,26]) physicalPath(surface,`M-43 ${y}h17l13-4h46`,'none','#c2cfaa',1.6);
      block(g,-.8,0,{w:2.6,d:2.6,h:9,z:23,color:'charcoal',r:4,shadow:false});
      block(g,1.5,-.55,{w:1.25,d:1.3,h:9,z:23,color:'charcoal',r:3,shadow:false});
      for (const x of [-2.5,0,2.5]) block(g,x,-2.48,{w:1.34,d:.83,h:13,z:20,color:'appliance',r:3,shadow:false});
      for (const x of [-3.1,-2.7,-2.3,-1.9]) physicalRect(surface,x*14,18,2.2,9,'#c7b88f',.7);
    }, 72),

    // A pot, reservoir, pump and flexible tube make the watering path visible.
    'plant-watering-machine': upright('화분 물 주는 기계', 10, 7.2, 153, g => {
      const pot = make('g',{transform:`translate(${P(2.1,1.1,0).join(' ')})`},g);
      physicalPath(pot,'M-32-45a32 13 0 0 1 64 0L24-5a24 9 0 0 1-48 0Z','#b2998b');
      physicalEllipse(pot,0,-45,32,13,'#bfaa97');
      physicalEllipse(pot,0,-45,25,8,'#76695a');
      physicalPath(pot,'M0-44Q-2-85 4-106m-4 45q-12-15-20-24m21 16q12-16 22-19','none','#688874',4);
      for (const [d,color] of [
        ['M4-96Q-9-110 7-128Q19-115 4-96Z','#99b598'],
        ['M-8-71Q-26-72-30-93Q-13-96-8-71Z','#aac2a7'],
        ['M4-73Q17-96 32-90Q28-76 4-73Z','#a0bea5'],
      ]) physicalPath(pot,d,color,'#637f6b',1.4);
      block(g,-3,-.6,{w:3.8,d:3.1,h:55,color:'clear',r:7});
      const tank=onFace(-3,-2.16,27,g);
      physicalRect(tank,-18,-20,36,40,'#bdd0d5',5);
      physicalPath(tank,'M-16-3Q-6-8 4-3T16-3v19h-32Z','#9bbcc5','none');
      block(g,-2.9,-.45,{w:2.55,d:2.05,z:54,h:14,color:'charcoal',r:4,shadow:false});
      cable(g,[[-2.8,-.45,65],[-2.8,-.45,95],[-1.3,.0,112],[1.7,1.7,94],[2,1.1,63]],'#80a1a8',6.5);
      const [x,y]=P(2,1.1,57);
      physicalPath(g,`M${x} ${y}q-6 7 0 10q6-3 0-10Z`,'#9cc3cb','#6c929a',1.1);
    }, 34),

    // A pacemaker and the heart it keeps beating, as one exhibit on one base board: the pacemaker standing on it and a
    // heart model on a stand (as the eye model stands), the vessels rising from its top and the two leads from the
    // pacemaker to it. The heart is one rounded solid: two lobes over a body narrowing to the point, made of round
    // pieces outlined together and lit as one (its lower right in shade, its upper left lit). (Gate of 2026-12-03: a
    // heart-shaped board, standing or lying, and a heart cut in facets read as flat icons.)
    'safety-critical-system': upright('안전 필수 시스템', 7.4, 4.6, 108, g => {
      const [hx, hy] = [1.75, .75], B = 6, Z0 = B + 30, RED = '#c49c95';
      block(g, 0, .25, {w: 7, d: 3.4, h: B, color: 'wall', r: 4});
      post(g, [hx, hy], B, B + 4, .75, '#c8d2cd');
      post(g, [hx, hy], B + 4, Z0 + 4, .16, '#9aa7a1');
      tube(g, [[hx + .3, hy + .25, Z0 + 40], [hx + .35, hy + .25, Z0 + 60], [hx + .85, hy + .25, Z0 + 66]], '#b48c86', 7, true);
      tube(g, [[hx - .45, hy + .3, Z0 + 38], [hx - .55, hy + .3, Z0 + 56]], '#a9b9c0', 6, true);
      const parts = [[[hx - .5, hy, Z0 + 38], [.72, .62, 13]], [[hx + .5, hy, Z0 + 38], [.72, .62, 13]],
        [[hx, hy, Z0 + 27], [1.08, .7, 16]], [[hx + .05, hy, Z0 + 14], [.66, .5, 13]], [[hx + .1, hy, Z0 + 4], [.24, .22, 6]]];
      const out = make('g', {class: 'cg-solid'}, g), body = make('g', {class: 'cg-solid'}, g);
      for (const [at, ax] of parts) ellipsoidPath(out, at, ax, {fill: INK, stroke: INK, 'stroke-width': 3.6});
      for (const [at, ax] of parts) ellipsoidPath(body, at, ax, {fill: shadeOf(RED, .3)});
      for (const [[x, y, z], [a, b, c]] of parts) ellipsoidPath(body, [x - a * .12, y + b * .04, z + c * .1], [a * .84, b * .84, c * .86], {fill: RED});
      for (const [[x, y, z], [a, b, c]] of parts.slice(0, 3)) ellipsoidPath(body, [x - a * .2, y - b * .06, z + c * .32], [a * .5, b * .5, c * .46], {fill: shadeOf(RED, -.3)});
      block(g, -1.6, -.3, {w: 3.2, d: .9, h: 42, z: B, color: 'silver', r: 14, shadow: false});
      block(g, -1.6, -.3, {w: 2, d: .7, h: 11, z: B + 42, color: 'clear', r: 4, shadow: false});
      physicalPath(onFace(-1.6, -.76, B + 20, g), 'M-14 0h7l3-7 5 14 4-9h9', 'none', '#74837b', 2.4);
      tube(g, [[-1.95, -.3, B + 53], [-1.6, -.1, B + 62], [0, .2, B + 62], [hx - .95, hy - .45, Z0 + 30]], '#e6e4dc', 3.2);
      tube(g, [[-1.25, -.3, B + 53], [-.4, 0, B + 56], [.7, .3, B + 46], [hx - .6, hy - .5, Z0 + 16]], '#e6e4dc', 3.2);
    }, 50),

    // A PIR motion detector has a single faceted Fresnel dome on a terminal board.
    sensor: upright('센서', 6.9, 2.1, 90, g => {
      const board='M-47-70l80-12 14 9V-4l-84 13-10-6Z';
      uprightSilhouette(g,board,'#95aba0','#6d8277',3,-2);
      for(const [x,y] of [[-37,-64],[35,-66],[-35,-2],[35,-9]])physicalEllipse(g,x,y,3.3,3.3,'#c4c6a6');
      physicalPath(g,'M-39-47q6-36 38-39 27-3 37 25l2 17q-6 18-32 25-27 4-43-14Z','#81968b');
      physicalPath(g,'M-38-49q1-30 26-39 22-9 39 9 10 11 9 28-3 17-31 25-28 5-40-11Z','#e0e6d8');
      physicalPath(g,'M-36-50q31 13 70-6M-31-65q25 10 58-5M-20-80q18 4 33-3M-24-35q-2-33 18-53m2 58q-7-32 2-58m16 54q5-26-9-54','none','#b5c4b7',1.8);
      physicalRect(g,-17,-13,37,17,'#7a9487',3);
      for(const x of [-9,2,13])physicalEllipse(g,x,-5,3.2,3.2,'#c5cdbd');
    }, 32),
    // Small restaurant: awning above the entrance and window, with a plate-and-cutlery sign.
    restaurant: upright('식당', 9, 6.1, 128, g => {
      block(g,0,0,{w:8.4,d:5.4,h:73,color:'wall',r:5});
      block(g,0,.15,{w:8.9,d:5.9,h:9,z:71,color:'wood',r:3,shadow:false});
      const face=onFace(0,-2.71,37,g);
      physicalRect(face,-42,-14,46,41,'#829f9b',4);
      physicalRect(face,-37,-9,36,31,'#bacfd0',2);
      physicalPath(face,'M-19-8V22M-36 6h34','none','#e5e9df',2.6);
      physicalRect(face,18,-12,23,46,'#a79c8d',3);
      physicalRect(face,22,-8,15,25,'#c4d4cb',2);
      physicalEllipse(face,36,23,2.9,2.9,'#595d54');
      const awning = [
        P(-3.5,-2.72,59), P(3.5,-2.72,59), P(3.5,-3.45,52), P(-3.5,-3.45,52),
      ];
      make('polygon',{points:awning.map(p=>p.join(',')).join(' '),fill:'#c8a79e',stroke:INK,'stroke-width':1.6,class:'cg-solid'},g);
      const stripe=onFace(0,-3.46,48,g);
      for(let i=0;i<7;i++) {
        make('rect',{x:-48+i*13.72,y:-4,width:13.72,height:9,fill:i%2?'#e1d6c8':'#c4a59a'},stripe);
      }
      physicalPath(stripe,'M-48-4H48V5H-48Z','none',INK,1.4);
      block(g,0,-1.68,{w:3.8,d:.45,h:35,z:77,color:'wood',r:5,shadow:false});
      const sign=onFace(0,-1.91,95,g);
      physicalEllipse(sign,0,0,9.3,9.3,'#f1ebe0','#8b7f6a');
      physicalPath(sign,'M-17-8v7q0 4 4 4v7m-4-12h7m-3-8v8m26-9q-7 6-6 12h5v8','none','#655b4e',2.6);
    }, 65),
    // A wheel standing on its tread: the tyre's width as a solid, the rim and hub on its face, and the axle through the
    // hub (gate of 2026-12-03: a disc with a band laid on it, no axle, read as floating).
    wheel: upright('바퀴', 6.6, 4, 96, g => {
      const face = wheel(g, 0, .2, 42, 42, 1.5, {tyre: '#4f5b56', tread: '#3f4945', rim: '#c4cec9', hub: '#8a9a92', inner: .62});
      for (let i = 0; i < 5; i++) {
        const spoke = make('g', {transform: `rotate(${i * 72})`}, face);
        physicalPath(spoke, 'M-3.5-8L-5-24H5L3.5-8Z', '#a3b1aa', '#5f6d66', 1.3);
      }
      physicalEllipse(face, 0, 0, 10, 10, '#d0d9d4');
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        physicalPath(face, `M${(36 * Math.cos(a)).toFixed(1)} ${(36 * Math.sin(a)).toFixed(1)}L${(41 * Math.cos(a)).toFixed(1)} ${(41 * Math.sin(a)).toFixed(1)}`, 'none', '#6c7a73', 1.8);
      }
      tube(g, [[0, -.55, 42], [0, -1.7, 42]], '#9fb0a8', 9);
      physicalEllipse(onFace(0, -1.75, 42, g), 0, 0, 5.2, 5.2, '#c7d1cc');
    }, 32),

    apple: upright('사과', 6.6, 6.1, 108, g => {
      physicalEllipse(g, 0, 2, 38, 12, '#c8ccc0', 'none');
      physicalPath(g, 'M-23-75C-55-70-46-27-28-9Q-16 6-4-1Q5-4 11-1Q27 6 38-17C55-53 40-79 20-78Q9-79 0-70Q-12-79-23-75Z', '#b78580');
      physicalPath(g, 'M4-70C22-84 44-73 44-53C47-36 34-11 22-4Q12 0 5-5Q28-21 29-53Q28-77 4-70Z', '#a57873', 'none');
      physicalPath(g, 'M-33-49Q-31-63-20-67', 'none', '#dfbbb3', 5);
      physicalPath(g, 'M2-69Q1-82 6-94', 'none', '#6d6854', 5);
      physicalPath(g, 'M6-86Q16-105 34-94Q31-80 9-84Z', '#a4b69d','#617a62');
    }, 28),

    // A panelled ball, with a curved seam and a small highlight to describe the sphere.
    ball: upright('공', 6.8, 6.8, 105, g => {
      physicalEllipse(g, 1, 3, 36, 13, '#c3ccc3', 'none');
      physicalEllipse(g, 0, -46, 48, 48, '#a9bacb');
      physicalPath(g, 'M30-83A48 48 0 0 1-32-10Q0-7 14-25Q42-46 30-83Z', '#899eae', 'none');
      physicalPath(g, 'M-44-64Q-12-41 43-24M-11-91Q11-65 15-39Q20-19 16-1', 'none', '#788e9e', 2.7);
      physicalPath(g, 'M-32-67Q-25-80-10-82', 'none', '#d2dde5', 4);
    }, 34),

    // A bicycle in one plane, as a bicycle is: two thin wheels and the frame tubes between their axles, all at y = 0;
    // the handlebar and the pedal cross that plane along y, and a kickstand holds it on the floor.
    bicycle: upright('자전거', 10.6, 3.2, 96, g => {
      const FRAME = '#86ab9c';
      for (const x of [-3, 3.05]) wheel(g, x, 0, 26, 26, .3, {tyre: '#4b5752', tread: '#3e4843', rim: '#dfe7e2', hub: '#7b8c84', inner: .84, spokes: 6});
      tube(g, [[-1.35, 0, 70], [-1.2, 0, 61], [-.35, 0, 22], [-3, 0, 26], [-1.2, 0, 61], [2.05, 0, 64], [2.25, 0, 55], [-.35, 0, 22]], FRAME, 5);
      tube(g, [[2.05, 0, 66], [2.35, 0, 52], [3.05, 0, 26]], FRAME, 5);
      tube(g, [[2.05, 0, 66], [1.85, 0, 75]], '#6f7f78', 4.5);
      tube(g, [[1.85, .95, 75], [1.85, -.95, 75]], '#56625d', 4.5);
      tube(g, [[1.85, -.75, 75], [1.85, -1.05, 75]], '#3d4642', 7);
      ellipsoid(g, [-1.45, 0, 73], [.8, .36, 5], '#55605b', '#76817b');
      physicalEllipse(onFace(-.35, -.18, 22, g), 0, 0, 9.5, 9.5, '#b9c5be');
      tube(g, [[-.35, -.25, 22], [.2, -.35, 9]], '#6f7f78', 4);
      tube(g, [[.2, -.35, 9], [.2, -.95, 9]], '#4d5853', 6);
      tube(g, [[-1, -.15, 21], [-1.4, -.7, 2]], '#6f7f78', 3.5);
    }, 40),

    'coffee-machine': upright('커피 머신', 7.5, 5.1, 115, g => {
      block(g, 0, 0, {w: 7.15, d: 4.8, h: 102, color: 'charcoal', r: 8});
      const face = onFace(0, -2.41, 51, g);
      physicalRect(face, -43, -40, 86, 71, '#bac7c2', 5);
      physicalRect(face, -31, -16, 62, 44, '#687b74', 5);
      physicalRect(face, -12, -16, 24, 11, '#aebdb4', 3);
      physicalPath(face, 'M0-7V0', 'none', '#756759', 3.2);
      physicalRect(face, -13, 5, 26, 17, '#e8e4d7', 4);
      physicalPath(face, 'M12 8q13-2 9 6q-2 5-9 4M-31 25h62', 'none', '#c4cfc5', 2.5);
      physicalRect(face, -14, -34, 24, 9, '#849989', 2);
      physicalEllipse(face, 26, -28, 5, 5, '#d1d9d2');
    }, 55),

    // Transparent tumbler; the elliptical rim and waterline differ from a handled mug.
    cup: upright('컵', 5.1, 4.9, 113, g => {
      physicalEllipse(g, 0, 2, 37, 13, '#c2cdc5', 'none');
      physicalPath(g, 'M-38-83L-29-7A29 13 0 0 0 29-7L38-83Z', '#bed2d2');
      physicalPath(g, 'M-32-51L-27-10A27 11 0 0 0 27-10L32-51Z', '#a0c1c6', '#7da1a3');
      physicalEllipse(g, 0, -51, 32, 11, '#b5d0d2','#73999c');
      physicalEllipse(g, 0, -83, 38, 15, '#d1e0dc');
      physicalEllipse(g, 0, -83, 31, 11, '#c0d5d2', '#8aa6a0');
      physicalPath(g, 'M-25-65L-20-19M23-62l-4 35', 'none', '#ecf3ef', 2.8);
    }, 33),

    desk: upright('책상', 10.1, 6.2, 95, g => {
      for (const [x, y] of [[-4,2.1],[4,2.1],[-4,-2.1],[4,-2.1]]) {
        block(g, x, y, {w: .62, d: .62, h: 61, color: 'wood', r: 2, shadow: false});
      }
      block(g, 0, .2, {w: 9.6, d: 5.4, h: 9, z: 59, color: 'wood', r: 4, shadow: false});
      block(g, 1.9, -.5, {w: 3.25, d: 3.6, h: 27, z: 32, color: 'wall', r: 2, shadow: false});
      const drawer = onFace(1.9, -2.31, 45, g);
      physicalRect(drawer, -19, -8, 38, 17, '#d7c7b1', 2);
      physicalPath(drawer, 'M-7 0H7', 'none', '#746b5d', 3);
    }, 62),

    // An eye: an eyeball model on a stand, the iris and pupil on the ball's surface turned to the reader (a flat eye
    // icon stood on the floor did not share the floor's view, gate of 2026-12-03).
    eye: upright('눈', 4.6, 4, 100, g => {
      floorShadow(g, 0, 0, 1.5, 1.5);
      post(g, [0, 0], 0, 5, 1.3, '#8f9a95');
      post(g, [0, 0], 5, 44, .22, '#9aa7a1');
      const C = [0, 0, 68], r = 1.6, R = r * Math.sqrt(392), [cx, cy] = P(...C);
      ball(g, C, r, '#f1efe6', '#ffffff');
      const front = make('g', {transform: `translate(${cx.toFixed(1)} ${(cy + R * .4).toFixed(1)})`}, g);
      for (const [a, b] of [[-.8, -.3], [.75, -.42], [-.6, .55], [.7, .5]]) physicalPath(front, `M${(a * R * .62).toFixed(1)} ${(b * R * .62).toFixed(1)}q${(a * 4).toFixed(1)} ${(b * 3).toFixed(1)} ${(a * 9).toFixed(1)} ${(b * 5).toFixed(1)}`, 'none', '#d9aaa2', 1.3);
      physicalEllipse(front, 0, 0, R * .44, R * .39, '#86a594');
      physicalEllipse(front, 0, 0, R * .2, R * .18, '#2f3c37', 'none');
      physicalEllipse(front, -R * .13, -R * .12, R * .07, R * .07, '#ffffff', 'none');
    }, 30),
    'glass-pane': upright('유리판', 7.6, 1.2, 111, g => {
      block(g,0,0,{w:7.2,d:.45,h:105,color:'clear',r:3});
      const face=onFace(0,-.23,53,g);
      physicalRect(face,-46,-47,92,94,'#bacfc9',3);
      physicalPath(face,'M-43-44H-27L17 43H5ZM-12-44H-2L42 41V43H31Z','#e5eeee','none');
      physicalPath(face,'M-41-42h82v84','none','#f3f6f3',2.5);
    }, 47),

    // A door lever mounted beside its latch.
    knob: upright('돌림 손잡이', 5.9, 2.8, 112, g => {
      // The latch on the door edge lines up with the spindle of the lever.
      physicalPath(g, 'M-50 -115l69 -15 12 5v119L-38 12l-12-5z', '#a59b88');
      physicalPath(g, 'M-50 -115l69 -15V-10L-50 7z', '#d1c6ad');
      physicalPath(g, 'M19 -130l12 5v119L19-10z', '#ab9f87');
      physicalPath(g, 'M20 -73l10 4v24l-10-4z', '#d4d7cf');
      physicalPath(g, 'M23 -62l8 2 4-2v7l-5 3-7-3z', '#7a817a');
      physicalPath(g, 'M-41 -105l27-6v37l-27 6zM-41 -49l27-6v46l-27 6z', 'none', '#b0a58e', 2);
      physicalEllipse(g, 6, -59, 10, 13, '#8e9994');
      physicalPath(g, 'M5 -64l-8 0-5 5-26 6q-6 1-5 6t7 3l31-7 10-7z', '#c9d0ca');
      physicalPath(g, 'M-32 -49l25-6', 'none', '#f1f3eb', 2.4);
    }, 28),

    'light-source': upright('광원', 5.4, 4.7, 124, (g,e) => {
      physicalEllipse(g,0,3,21,9,'#c6cdc5','none');
      physicalPath(g,'M-17-40L-15-11Q0 3 15-11L17-40Z','#a6aaa0');
      for(const y of [-33,-26,-19]) physicalPath(g,`M-16 ${y}Q0 ${y+9} 16 ${y}`,'none','#626d65',2.4);
      physicalPath(g,'M-16-35C-17-46-41-61-41-87C-41-110-23-122 0-122C25-122 41-107 41-86C41-61 18-48 16-35Z',
        e.on===false?'#e4e4d7':'#e7d9ad');
      physicalPath(g,'M-8-37L-15-83L-7-73L0-83L7-73L15-83L8-37','none','#8b7d62',2.8);
      physicalPath(g,'M-27-84Q-25-105-9-109','none','#f6ecd0',4);
    }, 27),

    mouse: upright('마우스', 7.2, 5.3, 50, g => {
      const face=floorFace(g,0,0,25);
      uprightSilhouette(face,'M-35-30Q-25-53 0-53Q26-53 36-30L41 10Q39 45 0 49Q-39 45-41 10Z',
        '#ccd6d1','#929f99',2,13);
      physicalPath(face,'M-38-7H38M0-49V-7','none','#73847b',2.5);
      physicalRect(face,-6,-41,12,19,'#798e85',4);
      physicalPath(face,'M-6-35h12m-12 5h12','none','#bfcdc5',1.35);
      cable(g,[[0,3.5,19],[1,4.9,10],[3,4.2,3]],'#8b9d92',3.9);
    }, 45),

    // Two floor markers show the same column profile from the same viewpoint.
    pillar: upright('기둥 둘', 8.8, 4.4, 126, g => {
      for(const x of [2.4,-2.4]){
        block(g,x,0,{w:2.8,d:2.8,h:9,color:'wall',r:3});
        block(g,x,0,{w:1.85,d:1.85,h:91,z:9,color:'appliance',r:5,shadow:false});
        block(g,x,0,{w:2.7,d:2.7,h:11,z:100,color:'wall',r:3,shadow:false});
        const face=onFace(x,-.93,55,g);
        physicalPath(face,'M-7-38v75M0-38v75M7-38v75','none','#c0c8be',1.9);
      }
    }, 48),

    'pinhole-camera': upright('바늘구멍 사진기', 7.6, 6.4, 88, g => {
      // Cutaway side shows the aperture, crossing light rays and the inverted image.
      physicalPath(g,'M-73 -66l33 -17 93 31 -29 17Z','#6a726f');
      physicalPath(g,'M-74 -66l34 12v51l-34 -14Z','#535d59');
      physicalPath(g,'M-40 -54l93 3v48l-29 17 -64 -17Z','#9d9f93');
      physicalPath(g,'M24 -35l29 -16v48L24 14Z','#e2dfcb');
      physicalPath(g,'M-103 -66v38m-9 -27 9 -13 9 15','none','#658978',4);
      physicalEllipse(g,-56,-38,4,4,'#2c3e35');
      physicalPath(g,'M-103 -66l47 28 91 27M-103 -28l47 -10 91 -2','none','#a18458',2.4);
      physicalPath(g,'M35 -39v26m-6-7 6 9 6-11','none','#648776',3.4);
    }, 36),

    // A ramp: a sloping deck up to a level landing, both solid, with handrails along its two edges on the deck.
    ramp: upright('경사로', 9, 4.4, 80, g => {
      const TOP = 24, x0 = -3, x1 = 3.7, Y = 1.8, deck = x => TOP * (x1 - x) / (x1 - x0);
      floorShadow(g, -.4, 0, 5, 2.2);
      block(g, -3.8, 0, {w: 1.6, d: Y * 2, h: TOP, color: 'wall', r: 3});
      const rail = y => {
        for (const x of [-4.3, -2.6, .35, 3.1]) tube(g, [[x, y, x < x0 ? TOP : deck(x)], [x, y, (x < x0 ? TOP : deck(x)) + 32]], '#8a9a92', 3.6);
        tube(g, [[-4.3, y, TOP + 32], [-2.6, y, deck(-2.6) + 32], [3.1, y, deck(3.1) + 32]], '#8a9a92', 3.6);
      };
      rail(Y - .15);
      facet(g, [[x0, -Y, TOP], [x0, Y, TOP], [x1, Y, 0], [x1, -Y, 0]], '#dedfd5');
      for (let i = 1; i < 7; i++) {
        const x = x0 + i * (x1 - x0) / 7;
        physicalPath(g, `M${P(x, -Y + .25, deck(x)).map(n => n.toFixed(1)).join(' ')}L${P(x, Y - .25, deck(x)).map(n => n.toFixed(1)).join(' ')}`, 'none', '#b9bdb2', 2);
      }
      facet(g, [[x0, -Y, 0], [x0, -Y, TOP], [x1, -Y, 0]], '#b4bcb4');
      rail(-Y + .15);
    }, 64),

    refrigerator: upright('냉장고', 6.3, 5.3, 147, g => {
      block(g,0,0,{w:5.8,d:4.9,h:142,color:'silver',r:10});
      const face=onFace(0,-2.46,71,g);
      physicalRect(face,-35,-62,70,45,'#e5ede8',4);
      physicalRect(face,-35,-13,70,72,'#d7e3df',4);
      physicalRect(face,-27,-42,9,21,'#97aaa7',3);
      physicalRect(face,-27,-7,9,32,'#97aaa7',3);
      physicalRect(face,6,-46,19,13,'#8fa9a6',3);
      physicalPath(face,'M10-40h12','none','#eff2e9',2);
    }, 52),

    smartwatch: upright('손목시계', 6.9, 3.2, 126, g => {
      const face=onFace(0,-.72,57,g);
      uprightSilhouette(face, 'M-21-57Q-21-63-14-63H14Q21-63 21-57V58H-21Z','#a7bcb4','#81958c',4,-2);
      for(const y of [22,32,42,52]) physicalEllipse(face,0,y,2.7,2.7,'#596e64','none');
      physicalRect(face,-31,-33,67,68,'#899e96',10);
      physicalRect(face,-31,-35,61,64,'#425750',9);
      physicalRect(face,-24,-28,47,48,'#b4c9c3',7);
      physicalEllipse(face,0,-5,15,15,'#c6d8cf','#7d9890');
      physicalPath(face,'M0-16V-5L8 1','none','#526f65',2.8);
      physicalRect(face,30,-15,7,14,'#c5cdc3',2);
    }, 35),
    stove: upright('가스레인지', 8.7, 6.4, 65, g => {
      block(g,0,0,{w:8.2,d:6.1,h:29,color:'silver',r:7});
      const top=floorFace(g,0,0,29);
      physicalRect(top,-49,-37,98,74,'#8e9b95',6);
      for(const [x,y] of [[-25,-20],[24,-20],[-25,18],[24,18]]){
        physicalEllipse(top,x,y,15,13,'#bdc5bf');
        physicalEllipse(top,x,y,10,9,'#78817a');
        physicalEllipse(top,x,y,5.4,5,'#b3bab3');
        physicalPath(top,`M${x-13} ${y-7}l26 14m-26 0 26-14`,'none','#4f5d55',2.4);
      }
      const front=onFace(0,-3.06,16,g);
      for(const x of [-37,-13,13,37]){
        physicalEllipse(front,x,0,7.5,6.8,'#64746e');
        physicalPath(front,`M${x-1}-4l4 4`,'none','#d2d8d0',2);
      }
    }, 67),

    // A pram: the basket is a solid body under its hood, on four wheels (the far two behind it), with the push handle
    // rising from its back and the bar across along y.
    stroller: upright('유모차', 8.4, 4, 100, g => {
      const FRAME = '#6d817a';
      for (const x of [-1.8, 1.9]) wheel(g, x, 1.3, 12, 12, .45, {rim: '#c8d2cd', inner: .55});
      for (const y of [1.15]) tube(g, [[-1.8, y, 12], [-.6, y, 34], [1.9, y, 12]], FRAME, 4.5);
      tube(g, [[-2.1, 1.15, 40], [-3.4, 1.15, 86]], FRAME, 4.5);
      block(g, .1, 0, {w: 4.4, d: 2.7, h: 22, z: 34, color: 'lan', r: 10, shadow: false});
      // The hood: a quarter of a cylinder along y over the basket's back half, its inside (dark) seen through the front.
      const HOOD = {x: -.2, rx: 2.05, z: 56, rz: 42, w: 1.32}, arc = n => Array.from({length: n + 1}, (_, i) => Math.PI / 2 + i * Math.PI / 2 / n);
      const at = (t, y) => [HOOD.x + HOOD.rx * Math.cos(t), y, HOOD.z + HOOD.rz * Math.sin(t)];
      facet(g, [[HOOD.x, HOOD.w, HOOD.z], ...arc(8).map(t => at(t, HOOD.w))], '#4f6168');
      const shellOut = make('g', {class: 'cg-solid'}, g), shell = make('g', {class: 'cg-solid'}, g);
      const ts = arc(8).reverse();
      for (let i = 0; i < ts.length - 1; i++) {
        const quad = [at(ts[i], -HOOD.w), at(ts[i], HOOD.w), at(ts[i + 1], HOOD.w), at(ts[i + 1], -HOOD.w)];
        const d = 'M' + quad.map(p => P(...p).map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
        make('path', {d, fill: INK, stroke: INK, 'stroke-width': 3.6, 'stroke-linejoin': 'round'}, shellOut);
        const shade = ['#9fb5bc', '#a6bbc1', '#adc1c7', '#b4c7cc', '#bacbd0', '#bfcfd3', '#c4d3d7', '#c8d6da'][i];
        make('path', {d, fill: shade, stroke: shade, 'stroke-width': .8, 'stroke-linejoin': 'round'}, shell);
      }
      facet(g, [[HOOD.x, -HOOD.w, HOOD.z], ...arc(8).map(t => at(t, -HOOD.w))], '#8ea6ae');
      for (const t of [Math.PI * .62, Math.PI * .8]) physicalPath(g, `M${P(...at(t, -HOOD.w)).map(n => n.toFixed(1)).join(' ')}L${P(...at(t, HOOD.w)).map(n => n.toFixed(1)).join(' ')}`, 'none', '#7e959d', 1.6);
      physicalPath(onFace(.1, -1.36, 40, g), 'M-28 2Q0 8 28 2', 'none', '#7f9db5', 2.2);
      tube(g, [[-1.8, -1.15, 12], [-.6, -1.15, 34], [1.9, -1.15, 12]], FRAME, 4.5);
      tube(g, [[-2.1, -1.15, 40], [-3.4, -1.15, 86]], FRAME, 4.5);
      tube(g, [[-3.4, 1.3, 86], [-3.4, -1.3, 86]], '#4f5d57', 6);
      for (const x of [-1.8, 1.9]) wheel(g, x, -1.3, 12, 12, .45, {rim: '#c8d2cd', inner: .55});
    }, 46),

    // Two connected metro cars with a front windshield and pairs of sliding doors.
    subway: upright('지하철 차량', 12.2, 4, 83, g => {
      for(const x of [2.7,-2.8]){
        const front=onFace(x,-1.94,11,g);
        for(const i of [-26,26]) physicalEllipse(front,i,0,10,10,'#65756d');
        block(g,x,0,{w:5.1,d:3.8,h:39,z:15,color:'silver',r:10,shadow:false});
        const side=onFace(x,-1.91,35,g);
        physicalRect(side,-27,-11,55,20,'#a6bac0',5);
        for (const i of [-17,8]) {
          physicalRect(side,i-5,-9,12,36,'#b3c5c7',2.1);
          physicalPath(side,`M${i+1}-6v26`,'none','#657a7a',1.7);
        }
        physicalPath(side,'M-28 8H29','none','#829b98',3.2);
      }
      const [x,y]=P(5.26,0,35);
      const cab=make('g',{class:'cg-solid',transform:`matrix(1 -.5 0 1 ${x} ${y})`},g);
      physicalRect(cab,-20,-13,39,19,'#788f91',4);
      physicalEllipse(cab,-13,13,3.8,3.8,'#e1d8b9');
      physicalEllipse(cab,13,13,3.8,3.8,'#e1d8b9');
    }, 58),

    // Sunlight, as it is seen indoors: light coming through a window as one beam of parallel rays and lying on the floor
    // as a bright patch the shape of the window, the window's cross in it. The wall stands on the floor and the patch
    // lies on it (gate of 2026-12-03: a sun disc over dashed rays read as a diagram, and a sun disc floating over the
    // wall as a flat circle apart from it).
    sunlight: upright('햇빛', 7.6, 4.6, 128, g => {
      const X = -1.6, F = X + .21, K = .04, Y = 1.3, Z0 = 40, Z1 = 80, at = (y, z) => [F + K * z, y, 0];
      block(g, X, 0, {w: .42, d: 4.4, h: 94, color: 'wall', r: 2});
      const win = onSide(F, 0, (Z0 + Z1) / 2, g), hw = Y * 14, hh = (Z1 - Z0) / 2;
      physicalRect(win, -hw - 3, -hh - 3, 2 * hw + 6, 2 * hh + 6, '#cdb894', 2);
      physicalRect(win, -hw, -hh, 2 * hw, 2 * hh, '#f3eccf', 1);
      physicalPath(win, `M0 ${-hh}V${hh}M${-hw} 0H${hw}`, 'none', '#cdb894', 3.4);
      const corners = [[-Y, Z0], [Y, Z0], [Y, Z1], [-Y, Z1]], patch = corners.map(([y, z]) => at(y, z));
      const ink = (pts) => pts.map(p => P(...p).map(n => n.toFixed(1)).join(' '));
      make('path', {d: 'M' + ink(patch).join('L') + 'Z', fill: '#f6e9b8', stroke: '#d6c38d', 'stroke-width': 1.6, class: 'cg-solid'}, g);
      make('path', {d: `M${ink([at(0, Z0), at(0, Z1)]).join('L')}M${ink([at(-Y, (Z0 + Z1) / 2), at(Y, (Z0 + Z1) / 2)]).join('L')}`, fill: 'none', stroke: '#d6c38d', 'stroke-width': 3.4, class: 'cg-solid'}, g);
      // The beam: the hull of the window and its patch on the screen.
      const pts = [...corners.map(([y, z]) => P(F, y, z)), ...patch.map(p => P(...p))].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
      const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const half = list => list.reduce((h, p) => { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); return h; }, []);
      const hull = [...half(pts).slice(0, -1), ...half([...pts].reverse()).slice(0, -1)];
      make('path', {d: 'M' + hull.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z', fill: '#f8edc0', opacity: .78, class: 'cg-solid'}, g);
      for (const y of [-.5, .5]) make('path', {d: 'M' + ink([[F, y, Z1 - 4], at(y, Z1 - 4)]).join('L'), stroke: '#efe0a8', 'stroke-width': 2, opacity: .8, fill: 'none', class: 'cg-solid'}, g);
    }, 38),

    // The separate connector and socket face each other with a visible gap.
    'usb-plug': {
      footprint: 12.7,
      outlines: e=>[boxOutline(e.x-3.6,e.y-1.5,4.8,2.6,72),boxOutline(e.x+2.5,e.y+1.2,4.6,3.5,59)],
      draw(g,e) {
        // A cable plug points along its insertion axis at the open socket.
        const angled = make('g',{transform:'translate(0 -38) rotate(-18)'},g);
        physicalPath(angled,'M-106 3q-17 1-27 14', 'none','#586662',8);
        uprightSilhouette(angled,'M-102-18h52q5 0 5 6v25q0 6-6 6h-49q-6 0-6-6v-25q0-6 4-6Z','#596762','#38423e',5,-8);
        for (const x of [-88,-78,-68]) physicalPath(angled,'M'+x+' -10v22','none','#889891',3.5);
        physicalPath(angled,'M-45-14l6-5h37v27l-7 6h-36Z','#a7b4ae');
        physicalPath(angled,'M-45-13h36v26h-36Z','#d5dcd6');
        for (const x of [-38,-20]) physicalRect(angled,x,-6,9,8,'#52615b',1);
        uprightSilhouette(angled,'M23-24h44v45H23Z','#abb8b2','#74847c',15,-10);
        physicalRect(angled,28,-16,33,27,'#45534e',2);
        physicalRect(angled,30,0,29,7,'#a9b4af',1);
        thingName(g,e,'USB 플러그',[-15,25],'center');
      },
    },

    // A wheelchair facing +x: two big push wheels on one axle along y (the far one behind the seat), small casters in
    // front, the seat and backrest as solids between the side frames, footrests and push handles.
    wheelchair: upright('휠체어', 7.6, 4.6, 104, g => {
      const FRAME = '#6f847c';
      const side = (y, near) => {
        tube(g, [[-1.75, y, 84], [-1.25, y, 82], [-1.25, y, 36], [1.9, y, 36], [2.15, y, 18]], FRAME, 4.5);
        tube(g, [[-1.25, y, 58], [1.3, y, 58], [1.3, y, 38]], FRAME, 4);
        tube(g, [[1.6, y * .8, 36], [2.6, y * .75, 12]], FRAME, 4);
        block(g, 2.75, y * .62, {w: .9, d: .9, h: 2.5, z: 10, color: 'charcoal', r: 2, shadow: false});
        wheel(g, 2.2, y * .92, 9, 9, .35, {rim: '#c8d2cd', inner: .5});
      };
      wheel(g, -.75, 1.75, 34, 34, .32, {tyre: '#4b5752', tread: '#3e4843', rim: '#dbe3df', inner: .84, spokes: 6});
      side(1.45, false);
      block(g, .35, 0, {w: 3.3, d: 2.9, h: 6, z: 36, color: 'charcoal', r: 4, shadow: false});
      block(g, -1.2, 0, {w: .4, d: 2.9, h: 36, z: 44, color: 'charcoal', r: 3, shadow: false});
      side(-1.45, true);
      wheel(g, -.75, -1.75, 34, 34, .32, {tyre: '#4b5752', tread: '#3e4843', rim: '#dbe3df', inner: .84, spokes: 6});
      tube(g, [[-.75, -1.6, 34], [-.75, -2.1, 34]], '#9fb0a8', 4);
    }, 44),
    // An add-in network card with an expansion bracket, RJ45 socket and edge contacts.
    'network-interface-card': upright('네트워크 카드', 9.8, 6.2, 67, g => {
      block(g,0,0,{w:8.7,d:5.5,h:8,color:'circuit',r:3});
      const pcb=floorFace(g,0,0,8);
      for(const y of [-28,-15,-4,7,19]){
        physicalPath(pcb,`M-49 ${y}h22l12 10h55`,'none','#b2ba91',1.6);
      }
      for(const x of [-32,-24,-16,-8,0,8,16,24]) physicalRect(pcb,x,29,5.4,10,'#cbbd94',1);
      block(g,-2.9,0,{w:2.7,d:2.8,h:23,z:8,color:'silver',r:3,shadow:false});
      block(g,-4.15,.12,{w:.37,d:5.6,h:55,color:'silver',r:3,shadow:false});
      block(g,-4.2,1.95,{w:1.4,d:.65,h:6,z:53,color:'silver',r:2,shadow:false});
      // The bracket faces the board, so the jack's opening follows the y axis.
      const [sx,sy]=P(-3.95,-.17,31);
      const socket=make('g',{class:'cg-solid',transform:`matrix(1 -.5 0 1 ${sx} ${sy})`},g);
      physicalRect(socket,-18,-13,36,27,'#b6bfba',3);
      physicalPath(socket,'M-13-7H13V3H6V8H-6V3H-13Z','#596d66');
      for(const x of [-9,-5,-1,3,7]) physicalRect(socket,x,-6,2,6,'#c7bd95',.55);
      block(g,.35,-.07,{w:2.45,d:2.2,h:10,z:8,color:'charcoal',r:3,shadow:false});
      physicalRect(floorFace(g,.35,-.07,18),-9,-8,18,16,'#7b8c81',3);
    }, 72),

    // A small hardware clock with a dedicated display, quartz crystal and independent coin battery.
    'rtc-clock': upright('하드웨어 시계', 8.4, 5.1, 109, g => {
      block(g,0,0,{w:7.1,d:4.65,h:9,color:'circuit',r:6});
      const pcb=floorFace(g,0,0,9);
      for(const y of [-17,-8,3,13,22]) physicalPath(pcb,`M-42 ${y}h15l13-4h51`,'none','#abc4a5',1.55);
      const [cx,cy]=P(-1.48,-.65,12);
      physicalEllipse(g,cx,cy+3,24,13,'#849691');
      physicalEllipse(g,cx,cy-2,24,12,'#c4cfca');
      physicalPath(g,`M${cx-7} ${cy-2}h14m-7-4v8`,'none','#647a70',2.4);
      block(g,.85,-.38,{w:1.1,d:1.8,h:20,z:9,color:'silver',r:4,shadow:false});
      block(g,0,1.2,{w:6.6,d:.65,h:76,z:8,color:'charcoal',r:6,shadow:false});
      const face=onFace(0,.85,46,g);
      physicalRect(face,-40,-25,80,48,'#b7cec2',5);
      make('text',{x:0,y:10,'text-anchor':'middle','font-size':23,'font-weight':800,fill:'#253d36'},face).textContent='12:00';
    }, 55),

    // USB network adapter: USB plug at one end of the lead and an Ethernet jack at the other.
    'usb-lan-adapter': upright('USB 랜카드', 11, 7.2, 79, g => {
      cable(g,[[-3,-.6,21],[-1.9,-.6,8],[-.22,-2,4],[1.8,-1.84,4],[2.9,-.78,20]],'#81918a',6.4);
      block(g,-3.48,-.55,{w:2.7,d:1.8,h:32,color:'charcoal',r:5});
      block(g,-3.48,-.55,{w:2.5,d:1.5,h:25,z:30,color:'silver',r:2.5,shadow:false});
      const usb=onFace(-3.48,-1.31,44,g);
      for(const x of [-9,8]) physicalRect(usb,x-3.8,-6,8,8,'#586861',1.5);
      block(g,3,0,{w:4.35,d:3.2,h:43,color:'silver',r:6});
      const jack=onFace(3,-1.62,22,g);
      physicalRect(jack,-28,-20,56,35,'#a4b7ac',4);
      physicalPath(jack,'M-23-14H23V4H13V10H-13V4H-23Z','#465b55');
      for(const x of [-17,-12,-7,-2,3,8,13,18]) physicalRect(jack,x-1,-13,2.2,10,'#c2bc8f',.5);
      physicalEllipse(jack,21,13,3.1,3.1,'#a6bda5');
    }, 61),

    // A cassette window exposes the tape linking its two reels.
    'magnetic-tape': upright('자기 테이프', 8.4, 7.6, 27, g => {
      const shell = 'M-68-71Q-68-78-61-78H60Q67-78 67-71V4Q67 10 61 10H-61Q-68 10-68 3Z';
      uprightSilhouette(g,shell,'#aebbb4','#738079',5,-4);
      physicalRect(g, -59, -68, 118, 48, '#d6dacf', 8);
      physicalRect(g, -49, -58, 98, 32, '#78827b', 13);
      physicalPath(g, 'M-33-32Q0-22 33-33', 'none', '#635c54', 5);
      for (const [x,r] of [[-31,18],[31,14]]) {
        physicalEllipse(g,x,-42,r,r,'#82796c');
        physicalEllipse(g,x,-42,10,10,'#e6e6da');
        for(let j=0;j<6;j++){const a=j*Math.PI/3;physicalEllipse(g,x+6*Math.cos(a),-42+6*Math.sin(a),2,2,'#717b75','none');}
      }
      physicalPath(g, 'M-45 7l9-20h72l9 20Z', '#929f97');
      for(const x of [-29,-12,12,29])physicalEllipse(g,x,0,4,4,'#52605a');
    }, 31),

    // A wall thermostat's inset temperature display, two setpoint keys and sensing grille.
    thermostat: upright('온도 조절기', 7.3, 2.7, 102, (g, e) => {
      block(g,0,.43,{w:6.7,d:1.4,h:96,color:'silver',r:8});
      block(g,0,-.08,{w:7.3,d:1.35,h:98,color:'frame',r:8,shadow:false});
      const panel=onFace(0,-.76,48,g);
      physicalRect(panel,-43,-41,86,78,'#d9dcd3',8);
      physicalRect(panel,-32,-30,64,38,'#879f96',5);
      physicalRect(panel,-28,-26,56,30,'#c9d5c0',4);
      make('text',{x:0,y:-6,'text-anchor':'middle','font-size':17,'font-weight':820,fill:'#243a30','data-answer':'temperature'},panel).textContent=e.temperature ?? '23°C';
      for(const x of [-17,17]){
        physicalRect(panel,x-12,11,24,17,'#bac3b8',3);
        physicalPath(panel,`M${x-5} 19H${x+5}`,'none','#414c46',1.8);
      }
      physicalPath(panel,'M17 14V24','none','#414c46',1.8);
      for(const y of [31,34]) physicalPath(panel,`M-14 ${y}H14`,'none','#8c9b91',1.4);
    }, 54),

    // A print border surrounds a photographed receipt with a barcode and torn edge.
    'receipt-photo': upright('영수증 사진', 7.8, 3.9, 85, g => {
      const print=make('g',{transform:'rotate(-7 0 -44)'},g);
      uprightSilhouette(print,'M-58-85H57V5H-58Z','#f5f2e7','#afb7ac',3,2);
      physicalRect(print,-52,-79,103,73,'#9daaa0',0);
      const slip=make('g',{transform:'rotate(11 0 -42)'},print);
      physicalPath(slip,'M-24-74H25V-12l-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-4 4Z','#f6edd9');
      physicalPath(slip,'M-10-66h20m-27 9h34m-34 8h14m10 0h10m-34 7h17m7 0h10','none','#748178',2);
      for(const x of [-16,-12,-7,-4,2,5,10,16])physicalPath(slip,`M${x}-36v11`,'none','#58665d',x%2?1.8:2.8);
    }, 31),
    // A pocket calculator: slim case, number display, function keys and numeric keypad.
    calculator: upright('계산기', 6.7, 7.5, 29, g => {
      block(g,0,0,{w:6.7,d:7.5,h:23,color:'charcoal',r:6});
      const face=floorFace(g,0,0,23);
      physicalRect(face,-39,-47,78,89,'#9aa9a4',5);
      physicalRect(face,-32,-42,64,32,'#53675f',3);
      physicalRect(face,-28,-39,56,26,'#c0cbb6',2);
      make('text',{x:4,y:-19,'text-anchor':'middle','font-size':18.5,'font-weight':800,fill:'#223b31','data-answer':'number'},face).textContent='23';
      for(const y of [-3,9,21,34]) for(const x of [-25,-9,7,23]){
        physicalRect(face,x-5,y-4,11,9,x===23?'#b2b9a4':'#e8e9e2',2);
      }
      physicalPath(face,'M20 34H26m-6-3h6M20 9h6m-3-3v6M20-3h6','none','#526557',1.35);
    }, 73),

    // A chair: a seat carried by four legs, and a slatted back held above it.
    chair: upright('의자', 6.5, 5.8, 126, g => {
      for (const y of [1.9,-1.9]) for (const x of [-2.1,2.1]){
        block(g,x,y,{w:.43,d:.43,h:51,color:'wood',r:2,shadow:y<0});
      }
      block(g,0,0,{w:5.4,d:4.85,h:8,z:46,color:'wood',r:6,shadow:false});
      block(g,0,-.28,{w:4.65,d:3.8,h:8,z:54,color:'frame',r:6,shadow:false});
      for (const x of [-2.2,2.2]) block(g,x,1.9,{w:.43,d:.52,h:69,z:49,color:'wood',r:3,shadow:false});
      for (const z of [82,102]) block(g,0,1.9,{w:4.55,d:.53,h:12,z,color:'wood',r:3,shadow:false});
    }, 54),

    // Dust and lint spread into separate irregular tufts on the floor; there is no holder underneath.
    dirt: upright('먼지', 8.7, 6.3, 13, g => {
      const centre=floorFace(g,0,0,0);
      physicalEllipse(centre,0,5,41,26,'#d9d7ce','none');
      physicalPath(centre,'M-38 1Q-45-7-36-11Q-43-19-31-20Q-26-31-17-22Q-8-25-6-16Q5-10-3-4Q-4 5-14 2Q-19 12-27 5Q-38 10-38 1Z','#b6b3a8','#8e887e',1.4);
      physicalPath(centre,'M2-17Q-3-24 6-24Q8-32 16-25Q25-29 30-21Q41-20 39-12Q46-5 37-2Q32 8 21 3Q15 9 8 2Q-3-1 2-17Z','#aaa69b','#837d72',1.4);
      physicalPath(centre,'M-19 17Q-25 11-15 8Q-13 0-5 6Q1-3 9 6Q17 3 20 10Q31 9 31 17Q36 24 24 27Q17 35 8 27Q0 31-7 25Q-20 27-19 17Z','#c0bdb4','#8e887e',1.5);
      physicalPath(centre,'M-30-11q8-9 11-2t11 0M8-15q7-9 14-3l6 3M-12 17q7-9 13-4t11 3q7 4 12-1','none','#e1ddd4',1.8);
      physicalPath(centre,'M-40 14q-9 4-10 10m84-13q8-3 13 0m-35 14q9 5 14 1','none','#918b81',1.8);
      for(const [x,y,r] of [[-49,-22,5],[-37,27,5],[46,23,6],[43,-23,7],[-3,35,4],[6,-37,4],[-52,12,4],[31,32,4]]){
        physicalEllipse(centre,x,y,r,r*.68,'#aba59a','#7e776d');
      }
    }, 61),

    // A shop sign coming loose: a post and its arm, and the board hanging from the arm in the same plane, one chain
    // still holding its corner and the other broken, so it has tipped (gate of 2026-12-03: the arm and the board were
    // drawn in different planes).
    'falling-sign': upright('간판', 7.6, 2.6, 118, g => {
      const STEEL = '#7f8f88', ANCHOR = [-1.3, 0, 94], ANGLE = 9;
      block(g, -3.25, 0, {w: 1.7, d: 1.7, h: 6, color: 'charcoal', r: 3});
      block(g, -3.25, 0, {w: .75, d: .75, h: 108, z: 6, color: 'silver', r: 2, shadow: false});
      tube(g, [[-3.25, 0, 106], [2.6, 0, 106]], STEEL, 5);
      tube(g, [[-3.25, 0, 82], [-1.4, 0, 106]], STEEL, 3.5);
      tube(g, [[-1.3, 0, 106], ANCHOR], '#5f6d67', 2.6);
      tube(g, [[1.9, 0, 106], [1.9, 0, 97]], '#5f6d67', 2.6);
      physicalPath(onFace(1.9, 0, 97, g), 'M0 0q-4 4 0 7', 'none', '#5f6d67', 2.2);
      const face = slab(g, ANCHOR, {x: 0, y: 0, w: 66, h: 40}, .4, {angle: ANGLE, fill: '#ddd0b5', edge: '#a8987c'});
      physicalRect(face, 5, 5, 56, 30, '#efe7d4', 2);
      physicalPath(face, 'M13 13h14v11q0 5-5 5h-4q-5 0-5-5ZM27 16q6 0 5 5t-5 3', '#c6b08a', INK, 1.6);
      physicalPath(face, 'M37 15h17M37 22h13M37 29h16', 'none', '#7d725f', 2.6);
    }, -3),

    // A machined part: a metal gear lying on the floor, its teeth standing up as one solid with the disc, the bore and
    // the mounting holes in its top face (a gear icon stood on its edge was flat, gate of 2026-12-03).
    part: upright('부품', 6.6, 6.6, 20, g => {
      const teeth = Array.from({length: 48}, (_, i) => {
        const radius = i % 4 === 0 || i % 4 === 3 ? 38 : 46, angle = i * Math.PI / 24;
        return `${(radius * Math.cos(angle)).toFixed(1)},${(radius * Math.sin(angle)).toFixed(1)}`;
      }).join(' ');
      floorShadow(g, 0, 0, 3.4, 3.4);
      const out = make('g', {class: 'cg-solid'}, g), side = make('g', {class: 'cg-solid'}, g);
      for (let z = 0; z <= 16; z += 2) {
        make('polygon', {points: teeth, transform: topMatrix(0, 0, z), fill: INK, stroke: INK, 'stroke-width': 3.6, 'stroke-linejoin': 'round'}, out);
        make('polygon', {points: teeth, transform: topMatrix(0, 0, z), fill: '#8e9c97'}, side);
      }
      const top = floorFace(g, 0, 0, 16);
      make('polygon', {points: teeth, fill: '#c9d1cc', stroke: INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round', class: 'cg-solid'}, top);
      physicalEllipse(top, 0, 0, 29, 29, '#d9ded7', '#8e9c97');
      for (const [x, y] of [[0, -20], [-20, 0], [0, 20], [20, 0]]) physicalEllipse(top, x, y, 4.6, 4.6, '#5f6d67');
      physicalEllipse(top, 0, 0, 11, 11, '#4c5853');
      physicalPath(top, 'M-11 0A11 11 0 0 1 11 0', 'none', '#2f3935', 3);
    }, 52),

    // A small articulated robot: sensor head, body, joints and two-finger grippers.
    // A four-legged walking robot (robotics request R2): a long body on four bent legs. The picture
    // (objects/legged-robot.png) replaces this code drawing, kept as the fallback with the same box.
    // Interchangeable tools, server hardware and the articulated arm use the rendered picture in every pose.
    'welding-torch': upright('용접 토치', 7.8, 7.8, 146, () => {}, 58),
    'suction-gripper': upright('흡착판', 5.0, 5.0, 121, () => {}, 49),
    'rack-server': upright('랙 서버', 9.9, 9.9, 85, () => {}, 80),
    'server-rack': upright('서버 랙', 6.9, 6.9, 216, () => {}, 58),
    'jointed-arm': upright('팔과 손', 8.0, 8.0, 138, () => {}, 30),
    'legged-robot': upright('네 발 로봇',7,3.6,120,g=>{
      for(const [x,y] of [[-2.4,1.6],[2.4,1.6]]) block(g,x,y,{w:.9,d:.9,h:62,color:'silver',r:3});
      block(g,0,0,{w:7.2,d:3.4,h:26,z:62,color:'computer',r:6,shadow:false});
      block(g,4,0,{w:1.6,d:2.4,h:20,z:66,color:'charcoal',r:4,shadow:false});
      for(const [x,y] of [[-2.4,-1.6],[2.4,-1.6]]) block(g,x,y,{w:.9,d:.9,h:62,color:'silver',r:3,shadow:false});
    }),
    robot: upright('로봇',8.5,5,134,g=>{
      for(const x of [-1.7,1.7]) {
        block(g,x,-.18,{w:2.4,d:2.45,h:12,color:'charcoal',r:4});
        block(g,x,0,{w:1.07,d:1.5,h:36,z:10,color:'silver',r:3,shadow:false});
      }
      block(g,0,0,{w:4.15,d:2.45,h:42,z:41,color:'computer',r:6,shadow:false});
      block(g,0,0,{w:1.18,d:1.2,h:10,z:82,color:'charcoal',r:3,shadow:false});
      block(g,0,0,{w:3.6,d:2.1,h:28,z:91,color:'silver',r:6,shadow:false});
      const head=onFace(0,-1.06,104,g);
      physicalRect(head,-20,-8,40,15,'#657d78',3);
      for(const x of [-10,10]) physicalEllipse(head,x,-1,4.7,4,'#d0ddcf');
      const chest=onFace(0,-1.23,64,g);
      physicalRect(chest,-13,-10,26,20,'#cedbd5',4);
      for(const x of [-5,5]) physicalEllipse(chest,x,0,2.6,2.2,'#6b9280');
      const [left,right]=[-1,1].map(side=>make('g',{transform:`translate(${side*37} -59)`},g));
      for (const [arm,side] of [[left,-1],[right,1]]) {
        physicalEllipse(arm,0,-6,7,7,'#7a928d');
        physicalPath(arm,`M0 0L${side*9} 17L${side*11} 25`,'none','#5c706b',7.5);
        physicalPath(arm,`M${side*11} 24l${side*6} 8-2 4m${-side*8}-9-2 7`,'none','#60726c',3.7);
      }
    }, 53),

    // A low round robot vacuum: wraparound bumper, lidar turret and side brushes.
    'robot-vacuum': upright('로봇청소기',8.8,6.9,81,g=>{
      physicalEllipse(g,0,25,71,20,'#ccd3ca','none');
      physicalPath(g,'M-64 16Q-74 23-76 33m14-14-1 20m4-20 10 14m105-14 7 15m-12-13 1 18','none','#707f78',3);
      physicalPath(g,'M-65-3V15C-65 46 65 46 65 15V-3Z','#505e58');
      physicalEllipse(g,0,-7,65,29,'#c6cec6');
      physicalEllipse(g,0,-10,60,24,'#dce1d9');
      physicalPath(g,'M-58 3C-43 28 43 28 58 3M-29 18H29','none','#899b91',2.7);
      physicalPath(g,'M-16-28V-18Q0-8 16-18V-28Z','#637a73');
      physicalEllipse(g,0,-28,16,7.5,'#92a7a0');
      physicalEllipse(g,0,-28,7.3,3.8,'#526e65');
      physicalEllipse(g,26,-5,8,4.2,'#90b19e');
      physicalPath(g,'M26-8v5m-2-3h4','none','#415f52',1.4);
    }, 69),
    // A closed bound book with the paper block inset from the covers and the rounded spine.
    book: upright('책',7.5,6.5,38,(g,e)=>{
      const binding='charcoal';
      block(g,0,0,{w:7.5,d:6.5,h:5,color:binding,r:5});
      block(g,.12,0,{w:6.9,d:6,h:14,z:4,color:'frame',r:3,shadow:false});
      block(g,-3.39,0,{w:.57,d:6.2,h:18,z:1,color:binding,r:3,shadow:false});
      const pages=onFace(.16,-3.02,11,g);
      for(const y of [-4,0,4]) physicalPath(pages,`M-40 ${y}H37`,'none','#a9ada0',1.25);
      block(g,0,0,{w:7.5,d:6.5,h:5,z:17,color:binding,r:5,shadow:false});
      const cover=floorFace(g,0,0,22);
      physicalRect(cover,-23,-26,47,41,'#b7c4bf',3);
      physicalPath(cover,'M-14-13H14m-26 9H12M-8 5H8','none','#7b8580',2);
    }, 69),

    // Animals are built like every other thing on the floor, from rounded blocks: a body, the head at its front end
    // turned to +x so its face is the lit side the reader sees, legs as round posts that meet the floor (the far ones
    // behind the body), and the ears, beak and tail joined to them in the same view (docs/stage-objects.md 2.3; gate of
    // 2026-12-03: side-on cut-outs, and then rounded bodies drawn as bare ellipses, read as flat shapes).
    cat: upright('고양이',8,4.2,98,g=>{
      floorShadow(g,-.2,0,3.1,1.4);
      tube(g,[[-2.3,.1,42],[-3.1,.15,54],[-3.4,.2,68],[-3.1,.2,80]],'#c9b296',6.5,true);
      for(const x of [-1.6,1.1]) post(g,[x,.55],0,28,.25,'#b49b80');
      block(g,-.25,0,{w:4.4,d:1.9,h:22,z:24,color:'fur',r:9,shadow:false});
      for(const x of [-1.6,1.1]) post(g,[x,-.55],0,26,.26,'#d8c5ab');
      const HX=2.25, HZ=38, HH=22, top=HZ+HH;
      block(g,HX,0,{w:2.1,d:2.1,h:HH,z:HZ,color:'fur',r:8,shadow:false});
      for(const y of [.5,-.5]){
        const A=[HX-.55,y-.32,top-2], B=[HX+.35,y-.32,top-2], C=[HX-.1,y+.32,top-2], T=[HX-.15,y,top+15];
        facet(g,[B,C,T],'#bca486'); facet(g,[A,B,T],'#e0cfb6');
        facet(g,[[HX-.4,y-.32,top],[HX+.2,y-.32,top],[HX-.12,y-.32,top+9]],'#e3b9ae','none');
      }
      const face=onSide(HX+1.05,0,HZ+HH/2,g);
      for(const u of [-6.5,6.5]) physicalEllipse(face,u,-3,2.3,2.9,INK,'none');
      physicalPath(face,'M-2.5 3.5h5l-2.5 3Z','#b0675f');
      physicalPath(face,'M4 7l13 -1M4 9l12 3M-4 7l-13 -1M-4 9l-12 3','none','#6d6158',1.1);
    },30),

    // A dog: a longer body than the cat, a square muzzle in front of its head, ears hanging at its sides, the tail up.
    dog: upright('개',9.6,4.6,104,g=>{
      floorShadow(g,-.1,0,3.8,1.6);
      tube(g,[[-2.9,0,46],[-3.6,0,58],[-3.9,0,70]],'#c4ab8f',7.5,true);
      for(const x of [-2.2,1.3]) post(g,[x,.6],0,31,.28,'#b49b80');
      block(g,-.45,0,{w:5,d:2.2,h:24,z:27,color:'fur',r:10,shadow:false});
      for(const x of [-2.2,1.3]) post(g,[x,-.6],0,28,.29,'#d8c5ab');
      const HX=2.35, HZ=40, HH=26;
      block(g,HX-.2,1.25,{w:.95,d:.3,h:20,z:HZ+3,color:'furDark',r:4,shadow:false});
      block(g,HX,0,{w:2.3,d:2.2,h:HH,z:HZ,color:'fur',r:9,shadow:false});
      block(g,HX+1.75,0,{w:1.2,d:1.4,h:12,z:HZ+2,color:'fur',r:5,shadow:false});
      block(g,HX-.2,-1.25,{w:.95,d:.3,h:20,z:HZ+3,color:'furDark',r:4,shadow:false});
      physicalEllipse(onSide(HX+2.35,0,HZ+10,g),0,0,3.4,2.8,'#3f3a34','none');
      const face=onSide(HX+1.15,0,HZ+20,g);
      for(const u of [-6,6]) physicalEllipse(face,u,0,2.4,2.8,INK,'none');
    },33),

    // A small bird settled on the floor: a round-cornered body, the head over its front, the beak pointing ahead, the
    // folded wing on its near side, the tail raised behind, short legs with toes on the floor.
    bird: upright('새',7.2,3.6,92,g=>{
      const TOE='#a08a6a';
      floorShadow(g,0,0,2.4,1.3);
      for(const y of [.35,-.35]){
        post(g,[.3,y],0,13,.08,TOE);
        physicalPath(floorFace(g,.3,y,0),'M0 0l10 -5M0 0l12 2M0 0l9 7','none',TOE,3);
      }
      const tail=[[-1.3,.5,28],[-3.3,.8,42],[-3.6,0,38],[-3.3,-.8,42],[-1.3,-.5,28]];
      facet(g,tail.map(([x,y,z])=>[x,y,z-4]),'#7f948a');
      facet(g,tail,'#a2b2a7');
      block(g,-.1,0,{w:3.2,d:2,h:20,z:12,color:'feather',r:10,shadow:false});
      block(g,-.45,-1.1,{w:2.2,d:.22,h:12,z:17,color:'featherDark',r:5,shadow:false});
      const HX=1.35;
      block(g,HX,0,{w:1.7,d:1.6,h:16,z:26,color:'feather',r:7,shadow:false});
      const F=HX+.85;
      facet(g,[[F,-.3,30],[F,-.3,37],[F+.95,0,32.5]],'#c2a978');
      facet(g,[[F,-.3,37],[F,.3,37],[F+.95,0,32.5]],'#dcc697');
      physicalEllipse(onFace(HX+.2,-.8,36,g),0,0,2.5,2.7,INK,'none');
    },37),

    // A penguin standing on its feet, facing the reader (-y): a dark body and a narrower head on it, the white breast
    // and face on the front, the beak and the feet pointing ahead, flippers at its sides.
    penguin: upright('펭귄',6,4.6,112,g=>{
      floorShadow(g,0,-.1,2,1.8);
      block(g,-1.45,.1,{w:.22,d:.9,h:36,z:28,color:'charcoal',r:4,shadow:false});
      for(const x of [-.55,.55]) block(g,x,-1.2,{w:.6,d:1.3,h:3,color:'brass',r:2,shadow:false});
      block(g,0,0,{w:2.7,d:2.5,h:64,z:3,color:'charcoal',r:14,shadow:false});
      physicalPath(onFace(0,-1.25,34,g),'M0-26C11-26 15-14 15 2C15 20 9 28 0 28C-9 28-15 20-15 2C-15-14-11-26 0-26Z','#efeee6','#c9c8bf',1.4);
      block(g,0,0,{w:2.1,d:2,h:30,z:66,color:'charcoal',r:11,shadow:false});
      const face=onFace(0,-1,82,g);
      physicalPath(face,'M-11 10Q-12-6 0-7Q12-6 11 10Z','#efeee6','none');
      for(const u of [-6,6]){ physicalEllipse(face,u,-1,3.2,3.2,'#ffffff','none'); physicalEllipse(face,u,-.5,1.7,1.9,INK,'none'); }
      facet(g,[[-.3,-1,76],[.3,-1,76],[0,-2,73]],'#b8924f');
      facet(g,[[-.3,-1,76],[-.3,-1,80],[0,-2,73]],'#dcb877');
      facet(g,[[-.3,-1,80],[.3,-1,80],[0,-2,73]],'#dcb877');
      block(g,1.45,.1,{w:.22,d:.9,h:36,z:28,color:'charcoal',r:4,shadow:false});
    },42),

    // A wheeled utility cart with a load tray and a continuous U-shaped handle.
    cart: upright('수레',10.6,6.4,106,g=>{
      for(const y of [2.2,-2.2])for(const x of [-3.2,3]){
        const [cx,cy]=P(x,y,10);
        physicalEllipse(g,cx+3,cy-1,9,11,'#84948b');
        physicalEllipse(g,cx,cy,9,11,'#52645d');
        physicalEllipse(g,cx,cy,4.6,5.2,'#b7c0b7');
      }
      block(g,-.2,0,{w:8.35,d:5.1,h:12,z:17,color:'silver',r:7,shadow:false});
      const deck=floorFace(g,-.2,0,29);
      physicalRect(deck,-49,-29,98,58,'#9fb0a7',6);
      physicalPath(deck,'M-42-22H42V22H-42Z','none','#ccd5ca',2.2);
      cable(g,[[3.8,-2.05,26],[4.75,-2.05,77],[4.8,2.05,77],[3.8,2.05,26]],'#6c837b',6.6);
    }, 65),

    // Open shelving with two inset shelves and a visible back upright on both sides.
    shelf: upright('선반',8.65,5,145,g=>{
      for(const y of [1.8,-1.8])for(const x of [-3.46,3.46])
        block(g,x,y,{w:.5,d:.54,h:y>0?132:123,color:'wood',r:3,shadow:y<0});
      for(const z of [37,75,113]){
        block(g,0,0,{w:7.25,d:4.25,h:7,z,color:'wood',r:4,shadow:false});
        block(g,0,1.81,{w:7.33,d:.45,h:10,z:z+6,color:'wood',r:2,shadow:false});
      }
      block(g,-1.8,.3,{w:2.1,d:1.9,h:21,z:83,color:'frame',r:3,shadow:false});
      block(g,1.65,.05,{w:2,d:2.1,h:17,z:45,color:'frame',r:3,shadow:false});
    }, 58),

    // An open carton, packing paper and a tape dispenser share the worktop.
    'packing-table': upright('포장대',9.8,6.5,118,g=>{
      for(const y of [2.2,-2.2])for(const x of [-3.55,3.55])
        block(g,x,y,{w:.53,d:.53,h:72,color:'wood',r:3,shadow:y<0});
      block(g,0,0,{w:8.3,d:5.5,h:10,z:69,color:'wood',r:7,shadow:false});
      physicalPath(g, 'M-53-92l32-15 28 12-30 17Z', '#8c806e');
      physicalPath(g, 'M-53-92l31 13v31l-31-16Z', '#c8aa89');
      physicalPath(g, 'M-22-79L7-95v30l-29 17Z', '#b59b81');
      physicalPath(g, 'M-53-92l-13-8 34-15 11 8ZM-21-107l9-11 32 13-13 10ZM7-95l12 9-29 18-12-11ZM-22-79l-9 11-32-15 10-9Z', '#deccb1');
      physicalPath(g, 'M-38-97l5-11 10 3 7-9 13 12-3 8-15 8Z', '#e4dfca');
      physicalPath(g, 'M-30-106l8 9 8-8m-8 8-1 8', 'none', '#b2aa95', 2);
      physicalPath(g, 'M20-62v-14q0-16 16-14 10 1 13 13l12 3-4 13Z', '#82978b');
      physicalEllipse(g, 34, -80, 10, 10, '#ccbc9e');
      physicalEllipse(g, 34, -80, 4, 4, '#66776c');
      physicalPath(g, 'M45-71l12-5 4 3', 'none', '#dce1d6', 3);
    }, 62),

    // A jigsaw piece with a projecting tab, two round recesses and an inset printed top.
    puzzle: upright('퍼즐 조각',7.4,7.3,27,g=>{
      const outline='M-32-28H-11Q-15-43 0-43Q16-43 11-28H31V-9Q49-13 49 1Q49 15 31 11V29H10Q15 13 0 13Q-15 13-10 29H-32V10Q-16 15-16 1Q-16-13-32-9Z';
      physicalPath(floorFace(g,0,0,2),outline,'#89968b');
      for(let z=3;z<13;z+=2) physicalPath(floorFace(g,0,0,z),outline,'#89968b','none');
      const face=floorFace(g,0,0,13);
      physicalPath(face,outline,'#c1c9ad');
      physicalPath(face,'M-27-23h15m25 0h13v12m1 29v7h-9m-45-9v7h11','none','#e5e8d7',2.1);
      physicalPath(face,'M-25 10Q2-12 37-2','none','#a4b395',3.4);
    }, 53),

    // Queen chess piece: a tiered base and a pointed coronet capped with a single globe.
    'queen-piece': upright('여왕 말',6,5.5,129,g=>{
      physicalEllipse(g,0,20,34,11,'#8b806b');
      physicalEllipse(g,0,15,32,12,'#c0b195');
      physicalEllipse(g,0,11,28,9,'#e1d7bb');
      physicalPath(g,'M-24 5Q-14-6-12-28L-13-52H13L12-28Q14-6 24 5Q0 19-24 5Z','#cabc9e');
      physicalPath(g,'M-11-45Q-11-13-20 3M0-46Q0-23-3-13','none','#e8dfc4',2.7);
      physicalEllipse(g,0,-48,19,7,'#c2b392');
      physicalPath(g,'M-19-51L-26-87-10-77-8-98 0-82 10-98 11-77 25-87 19-51Q0-43-19-51Z','#d5c6a2');
      physicalEllipse(g,0,-91,6,6,'#dfd3af');
      physicalPath(g,'M-19-57Q0-49 19-57','none','#a79172',2.6);
    }, 50),

    // A molar as a model: the rounded crown with the four cusps and grooves of its biting face, standing on its two
    // roots (the tooth outline stood on the floor was flat, gate of 2026-12-03).
    tooth: upright('사람 이', 4.6, 4, 96, g => {
      floorShadow(g, 0, 0, 1.8, 1.6);
      for (const x of [-.65, .7]) { ellipsoid(g, [x, .1, 9], [.42, .42, 9], '#e2dccd', false); post(g, [x, .1], 9, 52, .42, '#e9e4d7'); }
      block(g, 0, 0, {w: 3.2, d: 3.1, h: 32, z: 48, color: 'appliance', r: 16, shadow: false});
      const top = floorFace(g, 0, 0, 80);
      for (const [u, v] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) physicalEllipse(top, u, v, 10, 9.5, '#fbfaf6', '#b9b5a9');
      physicalPath(top, 'M-17 0Q0 3 17 0M0-16Q-3 0 0 16', 'none', '#b9b5a9', 2);
    }, 30),

    // A closed umbrella in an umbrella stand: the stand a round bucket on the floor, the furled canopy rising out of it
    // as pleats round the shaft (each pleat a strip lit by its turn to the light, as a block's faces are), the shaft
    // and the crook handle on top. (Gate of 2026-12-03: an open umbrella held over the floor floated, and tipped over
    // on the floor its canopy read as a flat fan.)
    umbrella: upright('우산', 3.8, 3.8, 136, g => {
      const M = 17.15, K = 8, LEAN = .006, axis = z => [LEAN * (z - 36), 0];
      floorShadow(g, .15, 0, 1.3, 1.3);
      post(g, [0, 0], 0, 38, .85, '#a9b6b0');
      { const [cx, cy] = P(0, 0, 38), rx = .85 * 14 * Math.SQRT2; make('ellipse', {cx: cx.toFixed(1), cy: cy.toFixed(1), rx: (rx * .78).toFixed(1), ry: (rx * .39).toFixed(1), fill: '#4f5b57', class: 'cg-solid'}, g); }
      const ZS = [37, 50, 64, 70, 80, 96, 106], RS = [.2, .5, .64, .63, .56, .34, .13], BAND = 2;
      const ridge = (k, n) => { const a = k * 2 * Math.PI / K + .3, [ax, ay] = axis(ZS[n]); return [ax + RS[n] * Math.cos(a), ay + RS[n] * Math.sin(a), ZS[n]]; };
      const view = [1, -1, .816], light = [-.3, -.5, .81], SHADES = ['#4c6155', '#5f7569', '#748a7d', '#8ca093', '#a6b8aa'];
      const strips = Array.from({length: K}, (_, k) => {
        const a = (k + .5) * 2 * Math.PI / K + .3, n = [Math.cos(a), Math.sin(a), 0];
        const pts = [...ZS.map((_, m) => ridge(k, m)), ...ZS.map((_, m) => ridge(k + 1, ZS.length - 1 - m))];
        return {k, pts, depth: n[0] - n[1], front: n[0] * view[0] + n[1] * view[1] > -.1, lit: n[0] * light[0] + n[1] * light[1] + .35};
      }).sort((p, q) => p.depth - q.depth);
      for (const {k, pts, front, lit} of strips) if (front) {
        facet(g, pts, SHADES[Math.max(0, Math.min(4, Math.round((lit + .3) / 1.25 * 4)))], INK, 1.4);
        facet(g, [ridge(k, BAND), ridge(k, BAND + 1), ridge(k + 1, BAND + 1), ridge(k + 1, BAND)], '#3f5047', INK, 1);
      }
      const [tx] = axis(106);
      tube(g, [[tx, 0, 104], [tx, 0, 122], [tx + .06, 0, 128], [tx + .32, 0, 131], [tx + .6, 0, 128], [tx + .66, 0, 121]], '#9c7f5f', 7.5, true);
    }, 24),

    // A ceramic food bowl; the same bowl can show grains or noodles without changing its shape.
    'food-bowl': upright('볶음밥',8.4,7.6,92,(g,e)=>{
      physicalEllipse(g,0,25,44,12,'#c7cec3','none');
      physicalPath(g,'M-65-21Q-61 22-33 28Q0 42 33 28Q61 22 65-21Z','#879e95');
      physicalPath(g,'M-56-7Q0 16 56-7M-44 9Q0 25 44 9','none','#b6c6bb',2);
      physicalEllipse(g,0,-21,65,30,'#c4d1c9');
      physicalEllipse(g,0,-21,58,24,'#dedfd2');
      const kind=e.dish ?? 'rice';
      if(kind==='rice'){
        physicalPath(g,'M-51-19Q-55-28-42-32Q-38-42-27-40Q-20-52-8-47Q4-56 16-45Q32-46 38-37Q52-35 53-24Q52-10 34-9Q19 0 9-5Q-8 2-19-6Q-34-4-40-13Z','#c6ad85','#9e8f75');
        const grains=[[-42,-24],[-35,-29],[-35,-20],[-26,-35],[-21,-29],[-14,-41],[-14,-21],[-4,-35],[-2,-18],[9,-42],[14,-29],[24,-37],[31,-28],[38,-18],[20,-13],[6,-10],[-21,-13]];
        for(const [j,[x,y]] of grains.entries()){
          const grain=physicalEllipse(g,x,y,4.7,2.4,j%3?'#eee1bc':'#d7c399','#b5a582');
          grain.setAttribute('transform',`rotate(${j%2?28:-32} ${x} ${y})`);
        }
        for(const [j,[x,y]] of [[-39,-17],[-25,-26],[-13,-34],[-6,-45],[1,-38],[7,-25],[16,-38],[20,-23],[36,-33],[31,-12],[-16,-10]].entries()){
          const grain=physicalEllipse(g,x,y,4.1,1.9,'#efe0bb','#baa37d');
          grain.setAttribute('transform',`rotate(${j%2?-38:39} ${x} ${y})`);
        }
        for(const [x,y] of [[-37,-32],[-6,-24],[30,-18]])physicalRect(g,x,y,8,7,'#c7997b',1.4);
        for(const [x,y] of [[-24,-21],[11,-34],[42,-26]])physicalEllipse(g,x,y,4.5,4.5,'#91a77e','#788e6e');
        for(const [x,y] of [[-23,-42],[12,-21]])physicalPath(g,`M${x} ${y}l6-3 7 3-2 4-9 2Z`,'#e2cc91','#bca575',1);
      }else{
        const fill=kind==='dark-noodles'?'#a69481':'#bd9c88';
        physicalEllipse(g,0,-20,49,20,fill,'#837467');
        for(const x of [-29,-19,-9,1,11,21]){
          physicalPath(g,`M${x}-31q12 2 5 6t5 6t-2 8`,'none','#d8c6a9',2.75);
        }
      }
    }, 55),

    // Fruit in the nearest-neighbour scene: an apple, with a shallow stem pocket and a leaf.
    fruit: upright('과일',6.5,5.2,103,g=>{
      physicalEllipse(g,0,13,36,9,'#d0d6cb','none');
      const skin='M-7-68Q-22-81-37-62Q-50-47-38-18Q-29 11-12 8Q-1 1 10 8Q26 12 39-14Q54-43 39-61Q22-80 9-70Z';
      uprightSilhouette(g,skin,'#be9a8d','#9e8278',5,-2.5);
      physicalPath(g,'M29-59Q45-36 24-7Q40-11 44-36Q45-51 37-60Z','#a8897b','none');
      physicalPath(g,'M-26-57Q-37-49-29-32','none','#e3c8b8',3.7);
      physicalPath(g,'M-12-66Q1-58 12-66','none','#846f62',2);
      physicalPath(g,'M0-66Q-2-77 5-90','none','#786c59',4.2);
      physicalPath(g,'M3-81Q15-103 31-91Q23-76 3-81Z','#849a77');
      physicalPath(g,'M8-84l16-6','none','#c5c9a4',1.7);
    }, 40),

    // Industrial motor: finned cylinder, electrical box, mounting feet, flange and output shaft.
    motor: upright('모터',9.8,6,115,g=>{
      for(const y of [1.75,-1.6]){
        block(g,-.35,y,{w:6.35,d:1.4,h:8,color:'silver',r:3});
        for(const x of [-2.25,1.35]){
          block(g,x,y*.9,{w:1.2,d:1.1,h:22,z:7,color:'silver',r:3,shadow:false});
        }
      }
      const [backX,backY]=P(-2.5,0,59),[frontX,frontY]=P(2.5,0,59);
      const [endX,endY]=P(3.75,0,59);
      const front=(x,y)=>make('g',{transform:`translate(${x} ${y})`},g);
      physicalEllipse(g,backX,backY,45,47,'#607e78');
      physicalPath(g,`M${backX} ${backY-47}L${frontX} ${frontY-47}V${frontY+47}L${backX} ${backY+47}Z`,'#869b94');
      for(const y of [-31,-17,-3,11,25,38]){
        physicalPath(g,`M${backX-7} ${backY+y}L${frontX-3} ${frontY+y}`,'none','#5e7771',4.2);
      }
      physicalEllipse(g,frontX,frontY,39,46,'#99aaa3');
      physicalEllipse(g,frontX,frontY,31,36,'#b8c4bc');
      const flange=front(frontX,frontY);
      for(const [x,y] of [[0,-32],[25,0],[0,32],[-25,0]])physicalEllipse(flange,x,y,4.2,4.5,'#6d8179');
      physicalPath(g,`M${frontX} ${frontY-9}L${endX} ${endY-9}V${endY+9}L${frontX} ${frontY+9}Z`,'#8b9992');
      physicalEllipse(g,endX,endY,10,10,'#bdc7bf');
      block(g,-1.25,.05,{w:2.65,d:2.2,h:16,z:95,color:'silver',r:4,shadow:false});
    }, 60),
    // The open door carries the handle, and the reader sits alongside the jamb.
    'access-door': upright('출입문',7.7,3.2,160,g=>{
      physicalPath(g, 'M-47 5V-119L30-113V11Z', '#66736e');
      physicalPath(g, 'M-51 6V-126L34-120V13l-7-1v-125l-71-5V7Z', '#becac3');
      physicalPath(g, 'M-43-116L11-99V15L-43 1Z', '#d9c6ab');
      physicalPath(g, 'M11-99l5-3V12l-5 3Z', '#958875');
      physicalPath(g, 'M-36-108l39 12v39l-39-12Z', '#c3b299', '#ae9e86');
      physicalEllipse(g, 1, -44, 4, 6, '#687670');
      physicalPath(g, 'M0-44l-15-4', 'none', '#4f5b57', 5);
      physicalRect(g, 39, -66, 22, 33, '#899c93', 4);
      physicalRect(g, 43, -61, 14, 12, '#4c5b56', 2);
      physicalPath(g, 'M45-40h10', 'none', '#d2deba', 3);
    }, 36),

    // A boom barrier with the striped arm aligned with the lane and a hinge at its fixed post.
    'barrier-gate': upright('차단기',13.5,4.5,125,g=>{
      block(g,-4.75,0,{w:2.4,d:3.55,h:8,color:'silver',r:4});
      block(g,-4.75,0,{w:1.85,d:1.9,h:75,z:7,color:'charcoal',r:4,shadow:false});
      const [x,y]=P(-4.75,-1,66), [endX,endY]=P(6.5,-1,66);
      const span=Math.hypot(endX-x,endY-y), angle=Math.atan2(endY-y,endX-x)*180/Math.PI;
      const arm=make('g',{transform:`translate(${x} ${y}) rotate(${angle})`},g);
      physicalRect(arm,1,-7,span,14,'#e0dfd2',3.6);
      for(let at=20;at<span-13;at+=29)physicalPath(arm,`M${at}-6h12l8 12h-12Z`,'#97716a','none');
      physicalEllipse(arm,3,0,11,11,'#748881');
      physicalEllipse(arm,3,0,4.5,4.4,'#bbc6be');
    }, 1),

    // A threaded bolt; the hex head, shoulder and stepped screw thread have separate faces.
    bolt: upright('볼트',9.3,4.4,86,g=>{
      const [headX,headY]=P(-2.45,0,45), [tailX,tailY]=P(3.45,0,45);
      const span=Math.hypot(tailX-headX,tailY-headY), angle=Math.atan2(tailY-headY,tailX-headX)*180/Math.PI;
      const shaft=make('g',{transform:`translate(${headX} ${headY}) rotate(${angle})`},g);
      physicalPath(shaft,`M10-17H${span}Q${span+12} 0 ${span} 17H10Z`,'#a8b7b0');
      physicalPath(shaft,`M17-10H${span-4}`,'none','#d1dbd0',2.4);
      for(let x=27;x<span-2;x+=9)physicalPath(shaft,`M${x}-15q8 14 0 30`,'none','#677f75',2.1);
      const hex='M-26-13-7-29 17-25 31-7 23 21 1 28-24 14Z';
      physicalPath(make('g',{transform:'translate(14 -1)'},shaft),hex,'#83988e');
      physicalPath(shaft,hex,'#c5cec6');
      physicalPath(shaft,'M-17-12-3-21 17-18M23-5 17 13','none','#e0e5dd',2.2);
    }, 14),

    // This conveyor has rollers, a continuous dark belt and four legs around a low motor.
    'conveyor-belt': upright('컨베이어 벨트',12.9,6.05,109,g=>{
      for(const y of [-1.95,1.95])for(const x of [-4.85,4.85])
        block(g,x,y,{w:.58,d:.53,h:53,color:'silver',r:2.5,shadow:y<0});
      block(g,0,0,{w:11.7,d:4.7,h:19,z:50,color:'silver',r:5,shadow:false});
      block(g,0,0,{w:11.35,d:3.9,h:9,z:68,color:'charcoal',r:6,shadow:false});
      const cover=floorFace(g,0,0,77);
      for(const x of [-72,-55,-38,-21,-4,13,30,47,64])physicalPath(cover,`M${x}-24v48`,'none','#87998f',1.2);
      for(const y of [-2.3,2.3])block(g,0,y,{w:11.5,d:.28,h:10,z:70,color:'silver',r:2.8,shadow:false});
      const roller=onFace(0,-2.39,60,g);
      for(const x of [-63,63]){
        physicalEllipse(roller,x,0,8.2,8.2,'#a9b9af');
        physicalEllipse(roller,x,0,3.1,3.1,'#546a61');
      }
      block(g,3.7,-2.24,{w:1.4,d:1.43,h:17,z:44,color:'charcoal',r:4,shadow:false});
    }, 65),

    // A face, as a portrait: the face is a picture, so it is printed on a frame that stands on the floor on its easel leg
    // (gate of 2026-12-03: the bare face stood on the floor as a cut-out).
    face: upright('얼굴', 6.6, 2.8, 112, g => {
      floorShadow(g, 0, .6, 3, 1.3);
      tube(g, [[0, .25, 72], [0, 1.6, 2]], '#a8957a', 4.5);
      const front = slab(g, [0, 0, 56], {x: -42, y: -53, w: 84, h: 106}, .45, {fill: '#d9c6a6', edge: '#b59c78', rx: 4});
      physicalRect(front, -34, -45, 68, 90, '#eef0e6', 2);
      const pic = make('g', {transform: 'translate(0 37) scale(.7)'}, front);
      physicalPath(pic, 'M-58 18Q-52-8-22-14H22Q52-8 58 18Z', '#b7c6c4');
      for (const x of [-34, 34]) physicalEllipse(pic, x, -48, 8, 13, '#cba997');
      physicalPath(pic, 'M-35-57Q-38-92-6-96Q26-100 36-72Q42-44 29-21Q17 3 1 7Q-16 7-31-18Q-40-36-35-57Z', '#e0bda6');
      physicalPath(pic, 'M29-70Q39-46 25-22Q14-1 1 5Q20 4 32-20Q43-43 36-65Z', '#c7a58f', 'none');
      physicalPath(pic, 'M-36-48Q-45-82-27-95Q-14-109 6-102Q26-106 36-85Q43-74 36-54L27-66 19-82Q0-69-15-73L-9-81Q-23-74-29-57Z', '#6e625b');
      physicalPath(pic, 'M-24-54q9-7 17-3m14 0q9-4 17 2', 'none', '#78675e', 3);
      for (const x of [-15, 16]) physicalEllipse(pic, x, -48, 3.6, 4.4, '#524d48', 'none');
      physicalPath(pic, 'M1-45l-4 13q4 3 9 0M-12-20q11 8 24-1', 'none', '#997868', 2.5);
    }, 30),

    // A woven basket with a raised handle and three visible fruits.
    'fruit-basket': upright('과일 바구니',9.75,7,109,g=>{
      physicalPath(g,'M-51-16Q-60-98-7-103Q43-108 57-16','none','#987f62',8);
      physicalPath(g,'M-50-17Q-53-93-7-98Q40-102 53-17','none','#c6b091',2.9);
      physicalEllipse(g,0,-18,65,29,'#8f7860');
      for(const [x,y,col] of [[-26,-35,'#b8978b'],[22,-40,'#c5ad84'],[3,-25,'#aeb99a']]){
        physicalEllipse(g,x,y,22,20,col);
        physicalPath(g,`M${x} ${y-16}q3-11 10-11`,'none','#6e7258',2.6);
      }
      physicalPath(g,'M-65-14Q-47 6 0 6Q47 6 65-14L53 23Q30 41 0 39Q-32 41-53 23Z','#b4a186');
      for(const y of [10,17,24,30])physicalPath(g,`M${-(67-y/2)} ${y-9}Q0 ${y+20} ${67-y/2} ${y-9}`,'none','#938066',1.35);
      for(const x of [-40,-24,-8,8,24,40])physicalPath(g,`M${x} 3l${-x*.19} 30`,'none','#cabda2',1.75);
      physicalPath(g,'M-65-14Q0 30 65-14','none','#d6c9ae',3.1);
    }, 61),

    // A round dial, graduated face, needle and inset housing.
    gauge: upright('계기판',7.6,4.35,118,g=>{
      block(g,0,.3,{w:5.25,d:2.95,h:10,color:'silver',r:5});
      physicalEllipse(g,6,-56,50,53,'#738984');
      physicalEllipse(g,0,-52,50,53,'#aab9b1');
      physicalEllipse(g,0,-52,42,45,'#e4e5d8');
      for(let i=0;i<11;i++){
        const a=(142+i*25)*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a);
        physicalPath(g,`M${33*dx} ${-52+35*dy}L${40*dx} ${-52+43*dy}`,'none','#657b71',2.15);
      }
      physicalPath(g,'M-3-49L25-78 4-49Z','#9d7668');
      physicalEllipse(g,0,-52,5.2,5.2,'#6f877b');
      physicalPath(g,'M-26-82q18-15 33-9','none','#f4f1e3',2.35);
    }, 42),

    // A detached camera lens: lens glass, barrel rings and grip ridges.
    lens: upright('렌즈',8.9,6.2,105,g=>{
      const [cx,cy]=P(-1.85,0,48), [fx,fy]=P(1.8,0,48);
      physicalEllipse(g,cx,cy,45,48,'#607973');
      physicalPath(g,`M${cx} ${cy-47}L${fx} ${fy-47}V${fy+47}L${cx} ${cy+47}Z`,'#83948e');
      for(const dx of [-37,-26,-15]){
        physicalPath(g,`M${fx+dx} ${fy-43+dx*.5}Q${fx+dx-20} ${fy+dx*.5} ${fx+dx} ${fy+43+dx*.5}`,'none','#566f66',3);
      }
      physicalEllipse(g,fx,fy,44,48,'#596e66');
      physicalEllipse(g,fx,fy,36,39,'#abc2ba');
      physicalEllipse(g,fx,fy,30,33,'#6e938f');
      physicalPath(g,`M${fx-21} ${fy-7}Q${fx-22} ${fy-24} ${fx-3} ${fy-26}M${fx+12} ${fy+22}q8-3 11-12`,'none','#c4d9ce',3.4);
    }, 36),

    // A mounted sample license plate, with a recessed border, bolts and spaced digits.
    'license-plate': upright('번호판',9.6,3.1,91,g=>{
      block(g,0,.2,{w:8.9,d:.75,h:59,z:16,color:'silver',r:5});
      const face=onFace(0,-.2,45,g);
      physicalRect(face,-58,-27,116,51,'#dee2d8',5);
      physicalRect(face,-53,-22,106,41,'#f6f4e9',3);
      physicalEllipse(face,-45,-13,2.5,2.5,'#85978c');
      physicalEllipse(face,45,-13,2.5,2.5,'#85978c');
      make('text',{x:0,y:8,'text-anchor':'middle','font-size':17,'font-weight':800,fill:'#344843','data-answer':'plate'},face).textContent='00가 0000';
    }, 27),

    // Ceramic mug with a deep open rim and an open handle on the side. Its floor box (3.4 by 3.4) is the drawn body, so a
    // line meets the mug where it is drawn (7.7 by 5.75 left lines starting far from it, 2026-12-05).
    mug: upright('머그잔',3.4,3.4,105,g=>{
      physicalEllipse(g,-6,22,43,10,'#c9d0c6','none');
      physicalPath(g,'M29-54Q63-64 65-34Q63-9 34-4L31-15Q52-19 53-35Q51-50 32-44Z','#879e93');
      physicalPath(g,'M-49-60Q-46-9-39 8Q-30 24-6 24Q21 24 31 6Q37-18 39-60Z','#a6b9ac');
      physicalEllipse(g,-5,-60,44,21,'#cad2c4');
      physicalEllipse(g,-5,-59,36,15,'#798c82');
      physicalPath(g,'M-39-34Q-36-8-30 1M-29 12Q-13 21 1 17','none','#d4ddcf',3);
    }, 48),

    // Parallel railheads on separate sleepers, with no enclosing platform.
    railway: upright('철로',13,6.15,43,g=>{
      for(const x of [-5.6,-3.75,-1.9,0,1.9,3.75,5.6]){
        block(g,x,0,{w:1.05,d:5.3,h:7,color:'wood',r:2,shadow:false});
      }
      for(const y of [-1.48,1.48]){
        block(g,0,y,{w:12.35,d:.62,h:5,z:7,color:'silver',r:1.5,shadow:false});
        block(g,0,y,{w:12.5,d:.37,h:6,z:12,color:'charcoal',r:1.45,shadow:false});
        const rail=floorFace(g,0,y,18);
        physicalPath(rail,'M-83 0H83','none','#d2dad2',1.55);
      }
    }, 75),

    // The lesson's phone translation app: one input field and its visibly separate translated result.
    'translation-app': upright('번역 앱',8.3,2.65,169,g=>{
      block(g,0,.17,{w:8.1,d:1.25,h:164,color:'charcoal',r:10});
      const phone=onFace(0,-.47,82,g);
      physicalRect(phone,-52,-76,104,149,'#60716a',7);
      physicalRect(phone,-47,-70,94,135,'#e0e7dc',5);
      physicalPath(phone,'M-13-70H13V-64Q13-61 9-61H-9Q-13-61-13-64Z','#526361','none');
      physicalRect(phone,-41,-50,82,34,'#faf8ef',4);
      physicalRect(phone,-44,16,88,35,'#c8d9ce',4);
      const lettering={x:0,'text-anchor':'middle','font-size':15.6,'font-weight':800,fill:'#263c33'};
      make('text',{...lettering,y:-27,'data-answer':'source'},phone).textContent='배고파';
      make('text',{...lettering,y:39,'data-answer':'translation'},phone).textContent="I'm hungry";
      physicalPath(phone,'M0-10V8m-6-6 6 6 6-6','none','#5f7d6c',2.8);
      physicalPath(phone,'M-12 60H12','none','#657b6f',2.6);
    }, 51),
    // A bone-shaped dog biscuit, with a thin baked edge and a few visible crumb indentations.
    treat: upright('간식',8.2,6,27,g=>{
      const bone='M-36-11Q-47-25-57-18Q-65-12-56-3Q-66 5-56 15Q-46 23-36 9H36Q46 23 56 15Q65 5 56-3Q65-12 56-18Q46-25 36-11Z';
      for(const z of [1,3,5,7])physicalPath(floorFace(g,0,0,z),bone,'#9d896f',z===1?INK:'none');
      const face=floorFace(g,0,0,10);
      physicalPath(face,bone,'#cdb697');
      physicalPath(face,'M-52-10q4-5 11 6H36q7-11 15-7M-34 4H35','none','#e5d1b4',2.4);
      for(const [x,y] of [[-48,3],[-25,-3],[-12,2],[5,-5],[14,4],[28,-3],[46,3]])
        physicalEllipse(face,x,y,2.6,2,'#a79275','none');
    }, 47),

    // Lever on a pivot and a base, with the ball grip well away from the pivot.
    lever: upright('레버',7,5.45,113,g=>{
      const side='M-52-77l28-10 35 10v82l-34 6-29-12Z';
      uprightSilhouette(g,side,'#a5b1a7','#7a8b80',5,-2);
      physicalPath(g, 'M-48-73l24 8v34l-24-7Z', '#d9daca');
      for(const y of [-64,-56,-48])physicalPath(g,`M-43 ${y}l13 4`,'none','#94a296',2);
      physicalPath(g, 'M2-61Q26-48 30-26', 'none', '#74857a', 6);
      physicalEllipse(g, 3, -26, 12, 13, '#7c9184');
      physicalPath(g, 'M3-27L40-86', 'none', '#525f59', 8);
      physicalPath(g, 'M5-31l31-50', 'none', '#c2cec3', 2);
      physicalEllipse(g, 41, -88, 13, 13, '#ad8f80');
      physicalEllipse(g, 37, -92, 4, 3, '#d7bbaa', 'none');
    }, 31),

    // A small three-armed slot machine used by the bandit lesson.
    'slot-machine': upright('슬롯머신',9.9,5.25,167,g=>{
      block(g,-.4,0,{w:7.3,d:4.6,h:9,color:'silver',r:5});
      block(g,-.4,.15,{w:6.8,d:3.55,h:142,z:8,color:'charcoal',r:7,shadow:false});
      const face=onFace(-.4,-1.64,80,g);
      physicalRect(face,-40,-58,80,104,'#bcc6b7',5);
      physicalRect(face,-34,-48,68,38,'#5c736a',4);
      for(const [x,d] of [[-22,'M-22-40l6 9-6 9-6-9Z'],[0,'M-6-38H6V-25H-6Z'],[22,'M16-29h12m-12-6h12']]){
        physicalRect(face,x-9,-44,18,29,'#edebde',2);
        physicalPath(face,d,'none','#736650',2.25);
      }
      physicalRect(face,-23,17,46,13,'#7a8c80',2.5);
      const arms=[[-.4,92],[.42,75],[1.25,58]];
      for(const [offset,z] of arms){
        const [x,y]=P(3.1,offset,z);
        physicalPath(g,`M${x} ${y+12}l20-36`,'none','#7a8982',4.5);
        physicalEllipse(g,x+20,y-24,6.1,6.2,'#a28474');
      }
    }, 60),

    // A cart and a long pole with a free hinge, as used in the balance example.
    'cart-pole': upright('막대 세우기 게임',8.3,5.8,145,g=>{
      physicalPath(g, 'M-66 6H61l7 4H-60Z', '#a0aaa3');
      for(const x of [-24,23])physicalEllipse(g,x,-2,9,9,'#67756d');
      physicalPath(g, 'M-39-26l9-7 65 1 8 6-6 18-76 1Z', '#b7b9a4');
      physicalPath(g, 'M-39-26l71 1 11-1', 'none', '#e2dfc8', 2);
      const axis=physicalPath(g,'M0-28V-125','none','#84978a',2);
      axis.setAttribute('stroke-dasharray','5 5');
      physicalPath(g, 'M1-28L-22-121', 'none', '#687c71', 7);
      physicalEllipse(g, -22, -122, 12, 12, '#b4977f');
      physicalPath(g, 'M0-90Q-7-93-15-89', 'none', '#a17c67', 3);
      physicalEllipse(g, 1, -26, 9, 9, '#9caa9b');
    }, 32),

    // A board with twelve triangular points on each side, separated by the bar, and round counters.
    'backgammon-board': upright('백개먼 판',10.4,8.45,38,g=>{
      block(g,0,0,{w:10.4,d:8.45,h:16,color:'wood',r:6});
      const top=floorFace(g,0,0,16);
      physicalRect(top,-67,-51,134,101,'#d4c7a9',4);
      physicalRect(top,-60,-45,120,89,'#ebe0c7',3);
      for(const direction of [-1,1]){
        for(let i=0;i<12;i++){
          const x=-57+i*9.45;
          physicalPath(top,`M${x} ${direction*42}h8.6l-4.3 ${direction*-31}Z`,i%2?'#b2a484':'#889c91','none');
        }
      }
      physicalPath(top,'M0-44V44','none','#a59370',4.8);
      for(const [x,y,light] of [[-11,-35,true],[-11,-25,true],[-31,35,false],[-31,25,false],[42,36,true],[45,-35,false]]){
        physicalEllipse(top,x,y,5,5,light?'#ede7d5':'#657b6f');
      }
    }, 93),

    // Three training cards arranged on the table: two visible cards for a hand of twenty and one dealer card.
    blackjack: upright('블랙잭',9,7,24,g=>{
      const mat=floorFace(g,0,0,2);
      physicalRect(mat,-56,-42,112,85,'#9aab9a',5);
      const cards=[[-33,5,'10','#6f675b'],[0,5,'K','#8f6d6c'],[31,-23,'10','#6f675b']];
      for(const [x,y,value,ink] of cards){
        physicalRect(mat,x-15,y-19,30,38,'#f5f3e5',4);
        make('text',{x,y:y-1,'text-anchor':'middle','font-size':14,'font-weight':850,fill:ink},mat).textContent=value;
        physicalPath(mat,`M${x} ${y+3}l5 5-5 5-5-5Z`,ink,'none');
      }
    }, 69),

    // The mountain car of reinforcement learning, as a model: the valley is one solid (its profile on the front face,
    // its surface seen from above, its right end), the car sits on the left slope with its four wheels on the surface,
    // and the goal flag stands on the right peak (gate of 2026-12-03: a flat valley cut-out under a solid car).
    'mountain-car': upright('산골짜기 차', 11, 3.6, 100, g => {
      const D = 1.6, X0 = -5.2, X1 = 5.2, f = x => 10 + 58 * ((x + .6) / 5.8) ** 2;
      const xs = Array.from({length: 27}, (_, i) => X0 + i * (X1 - X0) / 26);
      floorShadow(g, 0, 0, 5.6, 2);
      const out = make('g', {class: 'cg-solid'}, g), top = make('g', {class: 'cg-solid'}, g);
      for (let i = 0; i < xs.length - 1; i++) {
        const [a, b] = [xs[i], xs[i + 1]], quad = [[a, -D, f(a)], [a, D, f(a)], [b, D, f(b)], [b, -D, f(b)]];
        const d = 'M' + quad.map(p => P(...p).map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
        const slope = (f(b) - f(a)) / ((b - a) * 14), shade = slope < -.25 ? '#c9d4bf' : slope > .25 ? '#aebba6' : '#bcc9b2';
        make('path', {d, fill: INK, stroke: INK, 'stroke-width': 3.6, 'stroke-linejoin': 'round'}, out);
        make('path', {d, fill: shade, stroke: shade, 'stroke-width': .8, 'stroke-linejoin': 'round'}, top);
      }
      facet(g, [[X1, -D, 0], [X1, D, 0], [X1, D, f(X1)], [X1, -D, f(X1)]], '#93a08d');
      facet(g, [[X0, -D, 0], ...xs.map(x => [x, -D, f(x)]), [X1, -D, 0]], '#a7b49f');
      physicalPath(g, 'M' + xs.map(x => P(x, -D, f(x) - 7).map(n => n.toFixed(1)).join(' ')).join('L'), 'none', '#bcc7b4', 2.4);
      tube(g, [[4.7, .3, f(4.7)], [4.7, .3, f(4.7) + 32]], '#6f7f78', 3.2);
      facet(g, [[4.7, .3, f(4.7) + 32], [5.9, .3, f(4.7) + 26], [4.7, .3, f(4.7) + 20]], '#c79c8a');
      // The car: its wheels on the surface at x = -3.6 and -2.4, its body turned to the slope between them.
      const [w0, w1] = [-3.05, -1.35], R = 6.2, wz = x => f(x) + R + 1.5;
      const angle = Math.atan2(wz(w0) - wz(w1), (w1 - w0) * 14) * 180 / Math.PI;
      for (const x of [w0, w1]) wheel(g, x, .62, wz(x), R, .35, {rim: '#c8d2cd', inner: .5, shadow: false});
      const mid = [(w0 + w1) / 2, 0, (wz(w0) + wz(w1)) / 2];
      const body = slab(g, mid, {x: -21, y: -12, w: 42, h: 12}, 1.2, {angle, fill: '#c0a49b', edge: '#957c74', rx: 4});
      physicalRect(body, 15, -9, 5, 4, '#f1e6c4', 1.5);
      const cab = slab(g, onSlab(mid, angle, -3, -12), {x: -12, y: -11, w: 22, h: 11}, 1, {angle, fill: '#c0a49b', edge: '#957c74', rx: 4});
      physicalRect(cab, -9, -8.5, 8, 7, '#dbe5e1', 1.5);
      physicalRect(cab, 1, -8.5, 7, 7, '#dbe5e1', 1.5);
      for (const x of [w0, w1]) wheel(g, x, -.62, wz(x), R, .35, {rim: '#c8d2cd', inner: .5, shadow: false});
    }, 62),

    // A speedboat trails a wake as it approaches a checkered finish on screen.
    'boat-race-game': upright('보트 경주 게임',11.6,5.15,143,g=>{
      block(g,0,0,{w:5.9,d:3.85,h:8,color:'silver',r:6});
      block(g,0,.2,{w:.72,d:1,h:42,z:7,color:'charcoal',r:3,shadow:false});
      block(g,0,0,{w:11.45,d:.77,h:96,z:43,color:'charcoal',r:6,shadow:false});
      const screen=onFace(0,-.39,90,g);
      physicalRect(screen,-72,-40,144,81,'#a5c5ca',4);
      for(const [x,y] of [[-62,-23],[-10,-24],[17,25],[-61,25]])physicalPath(screen,`M${x} ${y}q5 4 10 0t10 0`,'none','#70969b',2);
      physicalPath(screen,'M-61 10l23-6m-22 14 26-8','none','#edf2e5',3.5);
      physicalPath(screen,'M-35 0l10-13h15l10 9 24-4Q17 5 4 11l-31 2Z','#eee7d1');
      physicalPath(screen,'M-33 2l34 2 23-12Q15 7 4 11l-31 2Z','#ac8b7a');
      physicalPath(screen,'M-20-5l4-6h8l6 7Z','#657f81');
      physicalPath(screen,'M39 11v-43','none','#56665e',3);
      physicalRect(screen,39,-32,24,18,'#e8ece0',0);
      for(const [x,y] of [[39,-32],[55,-32],[47,-23]])physicalRect(screen,x,y,8,9,'#596760',0);
    }, 52),

    // A guarded production machine with material tray, frame, hood and readable control panel.
    'factory-equipment': upright('공장 설비',10.4,6.6,156,g=>{
      block(g,0,0,{w:10,d:6.2,h:13,color:'charcoal',r:6});
      for(const [x,y] of [[-3.6,2],[3.6,2],[-3.6,-2],[3.6,-2]])
        block(g,x,y,{w:.67,d:.68,h:113,z:12,color:'silver',r:3,shadow:false});
      block(g,0,0,{w:9.2,d:5.4,h:18,z:106,color:'charcoal',r:5,shadow:false});
      block(g,0,0,{w:8.35,d:4.95,h:10,z:36,color:'silver',r:5,shadow:false});
      block(g,-.25,-.3,{w:3.6,d:2.55,h:12,z:46,color:'wood',r:4,shadow:false});
      block(g,0,.05,{w:2,d:1.75,h:29,z:76,color:'charcoal',r:3,shadow:false});
      const control=onFace(2.7,-2.73,115,g);
      physicalRect(control,-20,-13,40,24,'#bac9be',3);
      physicalRect(control,-15,-9,16,13,'#70847a',2);
      physicalEllipse(control,10,-3,4.4,4.6,'#a88b79');
    }, 76),

    // A manipulator fixed to its turntable, with bearings at each joint and a two-finger tool.
    'robot-arm': upright('머니퓰레이터',9.5,5.9,144,(g,e)=>{
      block(g,-.9,0,{w:5.1,d:4.75,h:13,color:'charcoal',r:6});
      const [x,y]=P(-.9,0,21);
      physicalPath(g,`M${x-28} ${y}v10q28 20 56 0V${y}Z`,'#758d83');
      physicalEllipse(g,x,y,28,14,'#b7c6b9');
      if (e.joints && e.angles) throw new Error('Stage.objects.robot-arm: give joints or angles, not both.');
      if (e.angles) return posedArm(g,x,y,e.angles,e.links);
      if (e.joints) return configuredArm(g,x,y,e.joints);
      const trace=`M${x} ${y-3}l15-32-13-41 61-24 23 12`;
      physicalPath(g,trace,'none','#546d64',18);
      physicalPath(g,trace,'none','#b7c5b7',12);
      for(const [dx,dy] of [[0,-3],[15,-35],[2,-76],[63,-100],[86,-88]]){
        physicalEllipse(g,x+dx,y+dy,8.2,8.2,'#839c8f');
        physicalEllipse(g,x+dx,y+dy,3.7,3.7,'#d6e2d6');
      }
      physicalPath(g,`M${x+86} ${y-88}l15 6 3 11m-17-12 8 13-1 8`,'none','#627a70',4.7);
    }, 51),
    // A laser range module, or its flange-mounted force/torque case in the other sensor example.
    'range-sensor': upright('거리 센서',7.6,5.25,103,(g,e)=>{
      if(e.force){
        block(g,0,0,{w:6.8,d:4.35,h:10,color:'silver',r:5});
        block(g,0,.4,{w:4.3,d:2,h:61,z:10,color:'charcoal',r:5,shadow:false});
        const face=onFace(0,-.61,47,g);
        physicalEllipse(face,0,0,30,32,'#a4b8ac');
        physicalEllipse(face,0,0,19,19,'#657b71');
        for(const [x,y] of [[0,-24],[-23,0],[0,24],[23,0]])physicalEllipse(face,x,y,3.7,3.7,'#d5ddd0');
      }else{
        // A fixed laser measures one wall point; the ultrasonic board in this lesson has two round transducers.
        g = make('g', {transform:'translate(0 20)'}, g);
        const wall = make('g', {transform:'translate(60 -23)'}, g);
        uprightSilhouette(wall, 'M-9-38l25-11v67L-9 28z', '#d1d2c4', '#a8aea4', 5, 2);
        physicalPath(g, 'M-65-32l33-17 30 10-33 18z', '#c4c9c2');
        physicalPath(g, 'M-65-32l30 11v34l-30-12z', '#9ca8a0');
        physicalPath(g, 'M-35-21l33-18v34l-33 18z', '#75867b');
        physicalPath(g, 'M-28-20l19-10v16l-19 10z', '#46534c');
        physicalEllipse(g, -18, -17, 5.8, 7.2, '#c0d4cb');
        physicalPath(g, 'M-14-18l73-23', 'none', '#ba7466', 2.8);
        physicalEllipse(g, 59, -41, 4.5, 5.5, '#cd8e78', '#a37062');
      }
    }, 54),

    // A handheld GPS receiver with an antenna and a marked map.
    gps: upright('GPS',8.5,6.5,58,g=>{
      physicalRect(g, -31, -109, 13, 31, '#6b7871', 5);
      const outline='M-34-80Q-36-90-26-93L23-97Q32-97 34-87L39-7Q40 3 30 5L-20 8Q-30 8-31-3Z';
      uprightSilhouette(g,outline,'#9caea1','#687970',5,-2);
      physicalPath(g, 'M-26-76l50-4 4 51-50 4Z', '#e1e6d8');
      physicalPath(g, 'M-24-57l19 7 11-8 19 1m-33-18 5 19-8 28m23-49-4 16 10 29', 'none', '#bbc8b4', 3);
      physicalPath(g, 'M-9-61c-1-15 22-17 22-2q0 8-10 20Q-6-51-9-61Z', '#b18370');
      physicalEllipse(g, 2, -62, 4, 4, '#e9ddc8', 'none');
      physicalEllipse(g, 4, -13, 9, 7, '#66796e');
      physicalPath(g, 'M-43-106q-8-9-16-8m21 2q-11-14-24-12', 'none', '#899e93', 3);
    }, 28),

    // A roof-mounted lidar emits a fan of laser rays through its dark optical band.
    lidar: upright('라이다',8.2,6.4,107,g=>{
      // A compact roof-mounted scanner. The rear wheel and windscreen identify its carrier.
      physicalPath(g, 'M-58 8l4-18 15-5 12-20q4-5 13-5h28q9 0 15 7l11 14 19 5q5 2 5 9v12l-13 5h-99Z', '#b2bdb7');
      physicalPath(g, 'M-36-15l13-18h16v18Zm35 0v-18h15l15 18Z', '#81969a');
      physicalPath(g, 'M-49 3h99m-52-14v16', 'none', '#8d9d93', 1.8);
      for (const x of [-34, 36]) {
        physicalEllipse(g, x, 13, 11, 12, '#54605b');
        physicalEllipse(g, x, 13, 5, 5, '#b7c2b9');
      }
      physicalPath(g, 'M-30-46v5q0 8 48 3v-8Z', '#88988d');
      physicalPath(g, 'M-33-69q24 13 54 1v21q-24 14-54 0Z', '#45524f');
      physicalPath(g, 'M-31-51q24 10 50-1', 'none', '#79908b', 2);
      physicalPath(g, 'M-33-71v5c0 10 54 10 54 0v-5Z', '#8d9d96');
      physicalEllipse(g, -6, -71, 27, 7.5, '#c9d2c9');
      physicalEllipse(g, -26, -57, 4.5, 5, '#dba395', '#987568');
      for (const [endX, endY] of [[-82,-95],[-98,-77],[-103,-55],[-94,-34],[-79,-15]]) {
        const ray = physicalPath(g, `M-31-57L${endX} ${endY}`, 'none', '#bd5f55', 2.6);
        ray.setAttribute('stroke-dasharray', '4 5');
      }
    }, 47),

    // The two round transducers of an ultrasonic module are visible on the same circuit board.
    'ultrasonic-sensor': upright('초음파 센서',8.55,4.65,99,g=>{
      block(g,0,0,{w:7.15,d:3.6,h:9,color:'silver',r:5});
      block(g,0,.4,{w:7.9,d:.6,h:74,z:8,color:'circuit',r:4,shadow:false});
      const face=onFace(0,.08,47,g);
      physicalRect(face,-47,-31,94,59,'#91ada1',4);
      for(const x of [-22,22]){
        physicalEllipse(face,x+3,-2,18.5,19,'#7d9388');
        physicalEllipse(face,x,0,17.5,18,'#c1cfc0');
        physicalEllipse(face,x,0,12.5,13,'#758d81');
        for(const y of [-6,-2,2,6])physicalPath(face,`M${x-7} ${y}h14`,'none','#9db3a6',1.1);
      }
      for(const x of [-13,-5,3,11])physicalRect(face,x,21,4,9,'#c8b88d',1);
    }, 54),

    // Small inertial board, with one prominent packaged sensor and separate contact rows.
    'inertial-sensor': upright('관성 센서',8.9,6.6,48,g=>{
      block(g,0,0,{w:7.4,d:5.3,h:10,color:'circuit',r:4});
      block(g,-.55,.1,{w:2.9,d:2.7,z:10,h:17,color:'charcoal',r:2,shadow:false});
      const chip=floorFace(g,-.55,.1,27);
      physicalRect(chip,-12,-13,24,24,'#88948f',2);
      const pcb=floorFace(g,0,0,10);
      for (const x of [-36,-20,-4,12,28]) physicalEllipse(pcb,x,26,4,4,'#c6b891');
      // Orthogonal axes meet at the proof mass; the third axis rises off the board.
      const [x,y]=P(.95,-.35,22);
      const axes=make('g',{transform:'translate('+x+' '+y+')'},g);
      physicalPath(axes,'M0 0l28 13m-9-1 9 1-6-8M0 0l-24 13m5-8-5 8 10-1M0 0v-38m-6 9 6-9 6 9','none','#536c60',3.4);
    }, 73),

    // An exposed optical encoder disc with slots around the rim and a reader under it.
    encoder: upright('엔코더',7.75,5,123,g=>{
      block(g,0,.25,{w:6,d:3.5,h:10,color:'silver',r:5});
      physicalEllipse(g,5,-58,46,49,'#718c80');
      physicalEllipse(g,0,-55,46,49,'#c0cec0');
      physicalEllipse(g,0,-55,35,38,'#dfe5d8');
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8;
        const ring=make('g',{transform:`translate(0 -55) rotate(${a*180/Math.PI})`},g);
        physicalRect(ring,-3.4,-45,6.8,9.6,'#587367',1.3);
      }
      physicalEllipse(g,0,-55,10,10,'#69877b');
      physicalEllipse(g,0,-55,4,4,'#dbe5d7');
      physicalRect(g,19,-24,15,23,'#799288',3);
      physicalPath(g,'M27-2Q34 10 44 10','none','#607b71',3.2);
    }, 50),

    // A joint sensor in a robot arm: the arm's two links turn in one plane on joints whose axles run along y, and the
    // sensor is the encoder disc on the elbow joint's face (its ticks and pointer turn with the joint); the angle it
    // reads shows on a display on the base (gate of 2026-12-03: a dial facing the reader was mixed into an arm).
    'proprioceptive-sensor': upright('고유 수용 센서', 7.4, 3.2, 116, g => {
      const LINK = '#b9c7bd', EDGE = '#8fa196', S = [-1.9, 0, 33], A1 = -58, L1 = 62, A2 = 18, L2 = 44;
      block(g, -1.9, 0, {w: 3, d: 2.8, h: 21, color: 'silver', r: 4});
      const E = onSlab(S, A1, L1, 0);
      slab(g, S, {x: 0, y: -7, w: L1, h: 14}, .7, {angle: A1, fill: LINK, edge: EDGE, rx: 7});
      slab(g, E, {x: 0, y: -6, w: L2, h: 12}, .7, {angle: A2, fill: LINK, edge: EDGE, rx: 6});
      const W = onSlab(E, A2, L2, 0);
      for (const v of [-5, 5]) slab(g, W, {x: -2, y: v - 2, w: 16, h: 4}, .5, {angle: A2 + v * 3, fill: '#a4b5a8', edge: '#7f9286', rx: 2});
      wheel(g, ...S, 12, 1, {tyre: '#a9b8ae', tread: '#8a9c91', rim: '#d5ddd2', inner: .5, shadow: false});
      const dial = wheel(g, ...E, 15, 1, {tyre: '#a3b3a9', tread: '#86998e', rim: '#eef0e5', inner: .82, shadow: false});
      for (let j = 0; j < 12; j++) {
        const a = j * Math.PI / 6;
        physicalPath(dial, `M${(9 * Math.cos(a)).toFixed(1)} ${(9 * Math.sin(a)).toFixed(1)}L${(12 * Math.cos(a)).toFixed(1)} ${(12 * Math.sin(a)).toFixed(1)}`, 'none', '#5f7166', 1.5);
      }
      physicalPath(dial, `M0 0L${(11 * Math.cos(A2 * Math.PI / 180)).toFixed(1)} ${(11 * Math.sin(A2 * Math.PI / 180)).toFixed(1)}`, 'none', '#a4594c', 2.6);
      const screen = onFace(-1.9, -1.41, 10.5, g);
      physicalRect(screen, -19, -9.5, 38, 19, '#e7e9d9', 2);
      make('text', {x: 0, y: 4.4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: INK}, screen).textContent = '45°';
    }, 32),

    // Gear reducer casing with two intermeshing gears of visibly different sizes.
    'gear-reducer': upright('감속기',8.9,5.2,117,g=>{
      // Offset input and output shafts emerge from opposite bearings in the cast housing.
      physicalPath(g, 'M21 -83l36 -18 8 5v13L29 -65Z', '#aeb8b4');
      block(g, 0, 0, {w:6.4,d:4.2,h:13,color:'charcoal',r:5});
      block(g, 0, .1, {w:5.6,d:3.65,z:11,h:65,color:'silver',r:7,shadow:false});
      const cover = onFace(0,-1.75,45,g);
      physicalEllipse(cover,0,0,31,27,'#a7b8ae');
      for (const [x,y] of [[-19,-14],[19,-14],[-19,14],[19,14]]) physicalEllipse(cover,x,y,3,3,'#677b71');
      physicalPath(g,'M-19 -45l-33 17v16l34 -17Z','#98a7a0');
      physicalEllipse(g,-52,-20,6,9,'#c5ceca');
      const top = floorFace(g,0,.1,76);
      for (const x of [-24,-12,0,12,24]) physicalPath(top,'M'+x+' -18v32','none','#728a80',4);
    }, 61),

    // A 3D emergency stop mushroom, its cap clearly larger than the fixed mounting ring.
    'emergency-stop-button': upright('비상 정지 버튼',7.9,6.5,100,g=>{
      block(g,0,0,{w:7.45,d:5.6,h:17,color:'charcoal',r:6});
      physicalPath(g,'M-45-26V-14Q0 9 45-14V-26Z','#aa997a');
      physicalEllipse(g,0,-25,45,20,'#d6c7a2');
      physicalPath(g,'M-29-51V-24Q0-4 29-24V-51Z','#98736b');
      physicalEllipse(g,0,-51,34,17,'#c69d8d');
      physicalPath(g,'M-25-53Q-8-65 15-58','none','#e1bdab',3.2);
      physicalPath(g,'M-15-31Q0-25 15-31','none','#be9785',2);
    }, 69),

    // Fixed pivots on the base form one side of a four-bar mechanism.
    'four-bar-linkage': upright('네 막대 기구',9,5.15,115,g=>{
      block(g,0,0,{w:8.35,d:4.25,h:9,color:'wood',r:5});
      const pivot=[[-43,-18],[-22,-77],[39,-61],[44,-18]];
      physicalPath(g,'M-43-14V-4m87-10v10','none','#81988a',10);
      robotLink(g,pivot,true);
    }, 67),

    // A second closed chain makes the return segment conspicuous through the crossed height of its links.
    'closed-chain': upright('닫힌 사슬',8.35,4.8,124,g=>{
      block(g,0,.12,{w:6.65,d:3.75,h:9,color:'silver',r:5});
      const points=[[-42,-20],[-35,-72],[-1,-105],[46,-59],[36,-17]];
      physicalPath(g,'M-42-14V-4m78-8v8','none','#83988d',8.8);
      robotLink(g,points,true,12);
    }, 52),

    // The open chain ends at the tip after serial bearings, with no link back to the base.
    'open-chain': upright('열린 사슬',8.7,5.1,132,g=>{
      block(g,-1.4,.1,{w:5.45,d:4.1,h:12,color:'silver',r:5});
      robotLink(g,[[-35,-14],[-23,-49],[-10,-90],[29,-101],[47,-82]],false,13);
      physicalPath(g,'M53-80l15 10m-9-14 9 14-15 2','none','#809b8e',3.2);
    }, 49),

    // A rigid test body: all eight corners remain part of a single solid.
    'rigid-body': upright('강체',7.9,6.6,97,g=>{
      // A single machined link fixes the distance between its three pivot holes.
      const face=onFace(0,-.4,42,g);
      uprightSilhouette(face,'M-48 20Q-55 12-49 2L-12-45Q-5-53 6-45L51 6Q58 18 47 24Q40 28 32 20L0-7 -31 21Q-41 31-48 20Z','#acbbb5','#728780',9,-6);
      for (const [x,y] of [[-41,12],[0,-36],[42,13]]) physicalEllipse(face,x,y,6,6,'#546860');
      physicalPath(face,'M-29 6l26-31m11 0 25 29','none','#dbe2db',3);
    }, 27),

    // Two coaxial drive wheels and a small caster at the front.
    'differential-drive': upright('차동 구동',9,7.3,89,g=>{
      robotWheel(g,-.9,2.88,16,17);
      robotWheel(g,2.65,-.22,8,9);
      robotModule(g,0,0,13,{w:7,d:4.4,h:28});
      robotModule(g,-1.3,.04,40,{w:2.75,d:3.55,h:11,colour:'charcoal'});
      robotWheel(g,-.9,-2.88,16,17);
      const hood=floorFace(g,.95,.02,41);
      physicalPath(hood,'M-4-17H17V17H-4Z','none','#768d7d',1.85);
      physicalEllipse(hood,17,0,4.5,4.5,'#9bb8a6');
    }, 49),

    // A compact wheeled mobile robot, with a bumper and a small sensor turret.
    'mobile-robot': upright('이동 로봇',9.15,7.35,100,g=>{
      for(const x of [-2.62,2.62])robotWheel(g,x,2.46,13,12);
      robotModule(g,0,0,13,{w:8,d:5.45,h:40,colour:'computer'});
      robotModule(g,-.23,0,51,{w:6.85,d:4.82,h:12});
      for(const x of [-2.62,2.62])robotWheel(g,x,-2.42,13,12);
      const bumper=onFace(0,-2.73,27,g);
      physicalPath(bumper,'M-42 2H43M-38 7H41','none','#718a80',2.9);
      const [x,y]=P(.7,.1,72);
      physicalPath(g,`M${x-15} ${y}v9q15 11 30 0v-9Z`,'#788f84');
      physicalEllipse(g,x,y,15,7.2,'#c1cfc3');
    }, 59),

    // A cargo robot with a low open deck and a small raised lip around loaded parcels.
    'transport-robot': upright('운반 차',10.75,7.1,98,g=>{
      for(const y of [2.4,-2.4])for(const x of [-3,2.92])robotWheel(g,x,y,11,12);
      robotModule(g,0,0,12,{w:9.45,d:5.9,h:11,colour:'charcoal'});
      robotModule(g,0,0,22,{w:9.25,d:5.55,h:12});
      for(const y of [-2.63,2.63])block(g,0,y,{w:8.9,d:.28,h:9,z:32,color:'silver',r:2,shadow:false});
      robotModule(g,-1.2,.04,34,{w:3.45,d:3.55,h:31,colour:'wood'});
      robotModule(g,1.92,-.03,34,{w:2.48,d:3.05,h:22,colour:'frame'});
      for(const [x,z] of [[-1.2,65],[1.92,56]])
        physicalPath(floorFace(g,x,0,z),'M0-18V18','none','#a6987d',3.4);
    }, 64),

    // An omnidirectional base uses exposed wheels with smaller diagonal rollers.
    'omni-robot': upright('전방향 이동 로봇',10.5,7.7,99,g=>{
      for(const x of [-3.48,3.48])robotWheel(g,x,2.8,17,16,true);
      robotModule(g,0,0,15,{w:8.5,d:4.25,h:25,colour:'charcoal'});
      robotModule(g,0,0,40,{w:7.45,d:4.4,h:18,colour:'computer'});
      for(const x of [-3.48,3.48])robotWheel(g,x,-2.8,17,16,true);
      const top=floorFace(g,0,0,58);
      physicalRect(top,-27,-18,54,36,'#aabbb0',4);
      physicalPath(top,'M-22 0H22m-7-6 7 6-7 6M0-13V13m-6-7 6 7 6-7','none','#627d6c',1.85);
    }, 68),

    // A service robot has a tall mast, a front screen and two open serving trays.
    'service-robot': upright('서비스 로봇',8.5,6.8,166,g=>{
      for(const y of [2.1,-2.1])for(const x of [-2.19,2.19])robotWheel(g,x,y,10,11);
      robotModule(g,0,0,12,{w:7.4,d:5.15,h:15,colour:'computer'});
      robotModule(g,-.9,.5,26,{w:1.65,d:1.27,h:116,colour:'silver'});
      for(const z of [46,83]){
        robotModule(g,.45,0,z,{w:5.5,d:4,h:8,colour:'silver'});
        physicalRect(floorFace(g,.45,0,z+8),-33,-22,66,44,'#b0c2b6',5);
      }
      robotModule(g,-.8,.35,131,{w:4.55,d:1.85,h:27,colour:'charcoal'});
      const display=onFace(-.8,-.6,145,g);
      physicalRect(display,-26,-9,52,18,'#a7bfb5',3);
      for(const x of [-8,8])physicalEllipse(display,x,0,3.4,3.1,'#607e70');
    }, 55),

    // The mounted arm moves with the wide wheeled base, unlike the fixed bench arm.
    'mobile-manipulator': upright('이동 머니퓰레이터',10.1,7.55,157,g=>{
      for(const y of [2.46,-2.46])for(const x of [-2.95,2.95])robotWheel(g,x,y,12,13);
      robotModule(g,0,0,13,{w:8.25,d:5.55,h:19,colour:'computer'});
      robotModule(g,-.9,.22,32,{w:4.05,d:3.5,h:12,colour:'charcoal'});
      const [x,y]=P(-.9,.22,44);
      robotLink(g,[[x,y],[x+19,y-38],[x+3,y-69],[x+63,y-86],[x+83,y-58]],false,16);
      physicalPath(g,`M${x+83} ${y-58}l12 7 2 11m-15-15 6 16-3 7`,'none','#627b6c',4.45);
      physicalEllipse(floorFace(g,2.05,0,32),0,0,9,8,'#86a799');
    }, 63),

    // Six angled links connect the two separate platforms of a parallel robot.
    'parallel-robot': upright('병렬 로봇',9.5,7.25,147,g=>{
      robotModule(g,0,0,0,{w:8.65,d:6.25,h:12});
      const platform=[[-2.45,-1.5],[2.4,-1.53],[2.15,1.6],[-2.3,1.52]];
      const links=[
        [[-3,-2],[.9,-1.5]],[[-1.85,-2.45],[-1.33,1.05]],[[2.85,-1.88],[-.75,-1.5]],
        [[3.17,.42],[1.88,1.48]],[[1.7,2.4],[2.3,-.5]],[[-2.75,1.92],[-2.15,1.45]],
      ];
      for(const [[a,b],[c,d]] of links){
        cable(g,[[a,b,12],[c,d,105]],'#8ba69a',7);
        for(const z of [12,105]){
          const [px,py]=P(z===12?a:c,z===12?b:d,z);
          physicalEllipse(g,px,py,4.9,5.3,'#617d70');
        }
      }
      block(g,0,0,{w:5.65,d:4.25,h:13,z:104,color:'computer',r:5,shadow:false});
      const top=floorFace(g,0,0,117);
      for(const [x,y] of platform)physicalEllipse(top,x*11,y*11,3.7,3.7,'#759387');
    }, 77),

    // A four-rotor aircraft. All four propeller discs sit above one compact body.
    drone: upright('드론',12,9.5,107,g=>{
      const motors=[[-4.05,-3.15],[-4.05,3.15],[4.05,3.15],[4.05,-3.15]];
      for(const [x,y] of motors)cable(g,[[0,0,58],[x,y,52]],'#6d8580',9.5);
      for(const [x,y] of motors){
        const [cx,cy]=P(x,y,52);
        physicalEllipse(g,cx,cy,10,7.7,'#617c72');
        const prop=floorFace(g,x,y,60);
        physicalPath(prop,'M-33-3Q-13-12 0-4Q13 1 31-5Q34 4 22 7Q9 10 0 4Q-12 1-31 5Z','#aebeb5');
        physicalEllipse(prop,0,0,5.3,5.3,'#708e80');
      }
      robotModule(g,0,0,51,{w:4,d:3.3,h:19,colour:'computer'});
      const camera=onFace(0,-1.63,54,g);
      physicalRect(camera,-11,-9,22,17,'#536f64',3);
      physicalEllipse(camera,0,0,5.2,5.2,'#a0b3aa');
    }, 30),

    // A three-finger end effector hanging from its circular coupling.
    'end-effector': upright('말단 장치',8.3,5.75,146,g=>{
      physicalPath(g,'M-28-124v16q28 21 56 0v-16Z','#778f84');
      physicalEllipse(g,0,-124,28,12,'#bdc9bf');
      physicalEllipse(g,0,-124,11,6,'#6d8b7f');
      physicalPath(g,'M-23-109L-34-88-19-71Q0-63 19-71L34-88 23-109Z','#aec0b4');
      robotLink(g,[[-20,-77],[-45,-56],[-45,-32],[-29,-9]],false,12);
      robotLink(g,[[21,-76],[47,-56],[44,-33],[29,-11]],false,12);
      physicalPath(g,'M0-70v27l-7 17','none','#607d6e',7);
      physicalPath(g,'M-27-9h12m42-2H15','none','#91a99a',5);
    }, 21),

    // Three linked phalanges of one finger extend from the palm above the folded fingers.
    'finger-gripper': upright('손가락',7.9,5.15,126,g=>{
      physicalPath(g, 'M-45-25q-5-4-4-12l3-20q2-7 9-5l5 2 3 22-7 14Z', '#97a99d');
      physicalPath(g, 'M-58-18q-5-4-5-10l2-15q2-7 8-6l6 3-1 23Z', '#afbeb2');
      physicalPath(g, 'M-69-10q-6-4-5-10l3-10q3-6 8-4l4 4-3 19Z', '#b9c6ba');
      physicalPath(g, 'M-72-16l12 1 11-7 10-8 14-4 15 11 1 22-18 13-29-1-14-13Z', '#9eafa2');
      physicalPath(g, 'M-29 6l-18 2-12-6', 'none', '#cbd5ca', 2);
      physicalPath(g, 'M-33-12l-1-42q0-9 9-12l11 1q7 3 7 12l-3 41q-10 10-23 0Z', '#b6c3b9');
      physicalPath(g, 'M-26-60l26-34q5-5 11-2l8 7q4 6-1 11l-26 30Z', '#c7d0c5');
      physicalPath(g, 'M7-97q7-6 13-1l21 18q7 8 2 14l-7 5-30-22Z', '#b3c0b6');
      physicalPath(g, 'M28-77q8-9 15-3l5 7q2 6-3 11l-7 5-13-12Z', '#61716a');
      physicalPath(g, 'M33-73l9 9m-5-14 9 9', 'none', '#99aaa0', 1.8);
      for(const [x,y,r] of [[-22,-14,9],[-21,-54,9],[12,-88,7]]){physicalEllipse(g,x,y,r,r,'#86988c');physicalEllipse(g,x,y,3,3,'#dce2d6');}
    }, 35),
  };
  for (const name of new Set(Object.keys(PICTURES).map(key => key.split('.')[0]))) objects[name] = pictured(name, objects[name]);
  return objects;
})();
