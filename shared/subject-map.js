// One map per subject (dist/map.html?subject=<id>). A station is a lesson; a line is a chain of prerequisites.
const subjectMapScript = document.currentScript?.src;
// The generator fixes station order and bends. The browser shares the available height among rows.
(() => {
  const LEADING = 15, PADDING = 16, MIN_SCALE = .68, MAX_SCALE = 1.5;
  const NAME_SIZE = 12.5, MIN_NAME_PX = 10.05, MAX_NAME_SIZE = 14.5;
  const TRIP_RAIL_WIDTH = 6, TRIP_RING_WIDTH = 3.3;
  const INK = '#142620', MUTED = '#5b6f66', PANEL = '#eaf3eb';
  const subject = subjectMaps.find(map => map.id === new URLSearchParams(location.search).get('subject')) || subjectMaps[0];
  const trip = subject.layout === 'serpentine';
  const rowYs = [...new Set(subject.stations.map(station => station.y))].sort((a, b) => a - b);
  const rowStep = rowYs.length > 1 ? rowYs[1] - rowYs[0] : 1;
  const rowIndex = y => (y - rowYs[0]) / rowStep;
  const rowParts = [], turnEnds = [];
  let rowExtra = 0;
  const network = document.querySelector('.network');
  const scroll = document.querySelector('.map-scroll');
  const text = (ko, en) => courseI18n.lang === 'en' ? en : ko;
  const name = entry => text(entry.ko, entry.en);
  const flat = entry => name(entry).replace('\n', ' ');
  const endpointWord = station => station.endpoint === 'start' ? text('출발', 'Start') : text('도착', 'Finish');
  // The tab that holds this subject opens with the map. A click or Left/Right shows another tab's list.
  let shownTab = (subjectTabs.find(tab => tab.groups.some(group => group.subjects.some(entry => entry.id === subject.id)))
    || subjectTabs[0]).id;
  function showTab(id, {focus = false} = {}) {
    shownTab = id;
    let selectedTab;
    for (const tab of document.querySelectorAll('.subject-tabs [role=tab]')) {
      const selected = tab.id === 'subject-tab-' + id;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (!selected && panel.contains(document.activeElement)) focus = true;  // keep focus out of a hidden list
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panel.hidden = !selected;
      if (selected) selectedTab = tab;
    }
    if (focus) selectedTab?.focus();
    drawTabTotal();
  }
  // The shown tab's total, under its list: finished stations of its subjects over all their stations.
  function drawTabTotal() {
    const holder = document.querySelector('.tab-total');
    const tab = subjectTabs.find(other => other.id === shownTab);
    if (!holder || !tab) return;
    const maps = tab.groups.flatMap(group => group.subjects).map(entry => subjectMaps.find(map => map.id === entry.id)).filter(Boolean);
    const stations = maps.flatMap(map => map.stations), refs = finishedRefs(stations);
    holder.replaceChildren(html('span', {className: 'progress-head'},
      html('span', {className: 'total-name', textContent: text(`${name(tab)} 학습 진도`, `${name(tab)} progress`)}),
      html('span', {className: 'visually-hidden', textContent: text(` · 주제 ${maps.length}개`, ` · ${maps.length} subjects`)}),
      ...count(seenIn(stations), stations.length),
      ...resetButton(refs, text(`${name(tab)} 탭 진도 초기화`, `Reset ${name(tab)} progress`),
        text(`${name(tab)} 탭 진도를 지울까요?`, `Clear your ${name(tab)} progress?`),
        text(`주제 ${maps.length}개에서 완료한 역 ${refs.length}개를 지웁니다. 되돌릴 수 없습니다.`,
          `This clears ${refs.length} finished stations in ${maps.length} subjects. You can't undo it.`))),
      progressBar(seenIn(stations), stations.length));
  }
  // A thin bar under a total (the shown tab's and the whole course's); the count beside the name says it in words.
  function progressBar(finished, total) {
    const bar = html('span', {className: 'progress-bar'}, html('span', {}));
    bar.firstChild.style.width = Math.max(total ? finished / total * 100 : 0, finished ? 2 : 0) + '%';
    bar.setAttribute('aria-hidden', 'true');
    return bar;
  }
  const DONE = 'learning-subway:done';
  let done = new Set();
  try { done = new Set(JSON.parse(localStorage.getItem(DONE) || '[]')); } catch { /* storage unavailable */ }
  // Progress counts (2026-12-03): every station of a map counts, planned ones too, so a subject reads 0/50 before its
  // first lesson opens. A station is done when its lesson reached its last step (lesson-frame.js saves the ref).
  const seenIn = stations => stations.filter(station => station.ref && done.has(station.ref)).length;
  const count = (finished, total) => {
    const shown = html('span', {className: 'count' + (total && finished === total ? ' complete' : ''),
      textContent: finished.toLocaleString() + '/' + total.toLocaleString()});
    shown.setAttribute('aria-hidden', 'true');
    return [shown, html('span', {className: 'visually-hidden',
      textContent: text(` · 완료 ${finished}개 / 전체 ${total}개`, ` · ${finished} of ${total} done`)})];
  };

  // Resetting progress (2026-12-03): a tab, this subject or everything, each behind one confirmation that names what
  // goes and how many. A lesson undoes itself from its own page (lesson-frame.js). Nothing to clear, no button.
  const finishedRefs = stations => [...new Set(stations.filter(station => station.ref && done.has(station.ref)).map(station => station.ref))];
  function resetButton(refs, label, title, body) {
    if (!refs.length) return [];
    const button = html('button', {type: 'button', className: 'reset', textContent: text('초기화', 'Reset')});
    button.setAttribute('aria-label', label);
    button.addEventListener('click', () => confirmReset(refs, title, body));
    return [button];
  }
  function confirmReset(refs, title, body) {
    const dialog = html('dialog', {className: 'reset-dialog'},
      html('h2', {textContent: title}), html('p', {textContent: body}));
    dialog.setAttribute('aria-labelledby', 'reset-title');
    dialog.firstChild.id = 'reset-title';
    const cancel = html('button', {type: 'button', textContent: text('취소', 'Cancel')});
    const clear = html('button', {type: 'button', className: 'danger',
      textContent: text(`${refs.length.toLocaleString()}개 지우기`, `Clear ${refs.length.toLocaleString()}`)});
    cancel.addEventListener('click', () => dialog.close());
    clear.addEventListener('click', () => {
      const gone = new Set(refs);
      done = new Set([...done].filter(ref => !gone.has(ref)));
      try { localStorage.setItem(DONE, JSON.stringify([...done])); } catch { /* storage unavailable */ }
      dialog.close();
      draw();
      document.querySelector('.subject-tabs [aria-selected=true]')?.focus();
    });
    dialog.append(html('div', {className: 'reset-actions'}, cancel, clear));
    dialog.addEventListener('close', () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
    cancel.focus();
  }

  function svg(tag, attrs, label) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs || {})) element.setAttribute(key, value);
    if (label !== undefined) element.textContent = label;
    return element;
  }
  function html(tag, props, ...children) {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children);
    return element;
  }

  function mark(station) {
    const {x, y, color, kind} = station;
    const planned = kind === 'planned';
    const dash = planned ? {'stroke-dasharray': '3 3'} : {};
    const seen = station.ref && done.has(station.ref);
    if (trip && seen) {
      // A finished station: filled with its line colour and a white check, like the reference course's done lessons.
      return [svg('circle', {cx: x, cy: y, r: 6.2, fill: color, stroke: color, 'stroke-width': TRIP_RING_WIDTH}),
        svg('path', {d: `M${x - 3} ${y} L${x - .8} ${y + 2.4} L${x + 3.2} ${y - 2.6}`, fill: 'none', stroke: '#fff',
          'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'})];
    }
    if (station.capsule) {
      return [svg('rect', {x: x - 14, y: y - 8.5, width: 28, height: 17, rx: 8.5, fill: seen ? '#d5efeb' : '#fff', stroke: INK, 'stroke-width': 2.5, ...dash})];
    }
    return [svg('circle', {cx: x, cy: y, r: trip ? 6.2 : 7, fill: trip ? station.fill || '#fafcf7' : station.terminal || seen ? color : '#fff',
      stroke: planned && station.endpoint !== 'finish' ? MUTED : color, 'stroke-width': trip ? TRIP_RING_WIDTH : 3, ...dash})];
  }
  function label(station) {
    if (trip) {
      const above = station.side === 'above' && station !== currentStation;
      const besidePin = above && station.y === currentStation.y;
      return [svg('text', {class: besidePin ? 'name beside-pin' : 'name', x: station.x, y: station.y + (above ? -20 : 31),
        'text-anchor': 'middle'}, (station.number ? station.number + ' ' : '') + flat(station))];
    }
    const rows = name(station).split('\n');
    return rows.map((row, i) => svg('text', {
      class: 'name', x: station.x, 'text-anchor': 'middle',
      y: station.side === 'below' ? station.y + 28 + LEADING * i : station.y - 18 - LEADING * (rows.length - 1 - i),
    }, row));
  }
  const waiting = () => text('준비 중', 'Coming soon');
  function lastLesson() {
    try {
      const here = JSON.parse(localStorage.getItem('learning-subway:here'));
      const key = 'learning-trip:here:' + subject.id;
      const latest = here?.ref && subject.stations.find(s => s.ref === here.ref);
      if (latest) {
        localStorage.setItem(key, latest.ref);
        return latest;
      }
      const saved = localStorage.getItem(key);
      return saved && subject.stations.find(s => s.ref === saved);
    } catch { /* progress is optional */ }
  }
  let currentStation = trip && (lastLesson() || subject.stations[0]);
  const pinShape = 'M0 0 C-2 -5 -9 -11 -9 -17 A9 9 0 1 1 9 -17 C9 -11 2 -5 0 0Z';
  function pin() {
    const group = svg('g', {'aria-hidden': 'true'});
    group.append(svg('path', {d: pinShape, fill: '#d7352d', stroke: '#fff', 'stroke-width': 1.6}),
      svg('circle', {cx: 0, cy: -17, r: 3.1, fill: '#fff'}));
    return group;
  }
  function tripMarkers(station, holder) {
    const {x, y} = station;
    if (station === currentStation) {
      const mark = pin();
      mark.setAttribute('transform', `translate(${x} ${y - 9})`);
      holder.append(mark, svg('text', {class: 'trip-here', 'text-anchor': 'start',
        x: x + 14.5, y: y - 29}, text('현재 위치', 'You are here')));
    }
  }
  function onRow(element, y) {
    const row = rowIndex(y);
    if (row) rowParts.push({element, row, transform: element.getAttribute('transform') || ''});
    return element;
  }

  function spreadRows(extra) {
    if (rowExtra === extra) return;
    rowExtra = extra;
    for (const {element, row, transform} of rowParts) {
      element.setAttribute('transform', `translate(0 ${row * extra}) ${transform}`);
    }
    // Each half of a turn ends at the new midpoint. Its radius, thickness and arrow size stay fixed.
    for (const {element, rail} of turnEnds) {
      const half = Math.sign(rail.toY - rail.y) * extra / 2;
      element.setAttribute('d', rail.d + ' V' + (rail.toY + half));
    }
  }

  function drawMap() {
    rowParts.length = turnEnds.length = 0;
    rowExtra = 0;
    network.setAttribute('aria-label', text(subject.ko + ' 지도', subject.en + ' map'));
    const parts = [];
    for (const rail of subject.rails) {
      const path = 'toY' in rail ? rail.d + ' V' + rail.toY : rail.d;
      const element = svg('path', {d: path, fill: 'none', stroke: rail.color, 'stroke-width': trip ? TRIP_RAIL_WIDTH : 8, 'stroke-linecap': trip ? 'butt' : 'round',
        'stroke-linejoin': 'round', 'aria-hidden': 'true', ...(rail.faded ? {opacity: .4} : {})});
      if ('toY' in rail) turnEnds.push({element, rail});
      parts.push(trip ? onRow(element, rail.y) : element);
    }
    for (const rail of subject.rails) {
      if (!rail.arrow) continue;
      const [x, y, angle] = rail.arrow;
      const arrow = svg('path', {d: 'M-3.3 -2.4 L2.5 0 -3.3 2.4Z', fill: '#fff',
        transform: `translate(${x} ${y}) rotate(${angle})`, 'aria-hidden': 'true'});
      parts.push(trip ? onRow(arrow, y) : arrow);
    }
    for (const badge of subject.badges) {
      const group = svg('g', {class: 'badge', 'aria-hidden': 'true'});
      group.append(svg('circle', {cx: badge.x, cy: badge.y, r: 10.5, fill: badge.color, stroke: PANEL, 'stroke-width': 2.5}),
        svg('text', {x: badge.x, y: badge.y + 4.3, 'text-anchor': 'middle'}, badge.num));
      parts.push(group);
    }
    for (const title of subject.labels) {
      parts.push(svg('text', {class: 'title', x: title.x, y: title.y, 'text-anchor': title.anchor, fill: title.color, 'aria-hidden': 'true'}, name(title)));
    }
    for (const station of subject.stations) {
      const line = subject.lines[station.line];
      const lineName = station.subjectCapstone ? flat(subject) + text(' 졸업 과제', ' capstone') : flat(line);
      let holder;
      if (station.href) {
        holder = svg('a', {href: station.href, class: station.kind, 'aria-label': flat(station) + ' · ' + lineName});
        if (station.ref) holder.addEventListener('click', () => {
          try { localStorage.setItem('learning-trip:here:' + subject.id, station.ref); } catch { /* optional */ }
        });
        // A larger target than the 14 px mark.
        holder.append(svg('circle', {cx: station.x, cy: station.y, r: 15, fill: 'transparent'}));
      } else {
        holder = svg('g', {class: station.kind, role: 'img', 'aria-label': flat(station) + ' · ' + lineName + ' · ' + waiting()});
      }
      if (station.endpoint) holder.setAttribute('aria-label', endpointWord(station) + ' · ' + holder.getAttribute('aria-label'));
      if (station.ref) holder.dataset.ref = station.ref;
      holder.append(...mark(station), ...label(station));
      if (trip) tripMarkers(station, holder);
      parts.push(trip ? onRow(holder, station.y) : holder);
    }
    network.replaceChildren(...parts);
    fit(true);
  }

  // Fitting sets the legend's font size, and that can change the map's own box by a pixel, which would fit again,
  // forever (a 1-2px loop seen at 1280×680, 2026-12-03). So a fit settles itself in at most two more passes and
  // remembers the box it left; the observer then refits only when something else changes that box.
  const boxSize = () => {
    const outer = scroll.getBoundingClientRect();
    return [Math.floor(outer.width), Math.floor(outer.height)];
  };
  let fittedTo = '';
  function fit(force) {
    if (!force && boxSize().join() === fittedTo) return;
    for (let pass = 0; pass < 3; pass++) {
      const size = boxSize().join();
      if (pass && size === fittedTo) break;
      layout();
      fittedTo = size;
    }
    fittedTo = boxSize().join();
  }

  function layout() {
    // The outer box, not clientWidth/Height: those shrink when 'fits' turns the scrollbars back on, and the map then
    // re-fitted to the smaller size, which turned them off again (a 2px loop seen at 1280×680, 2026-12-03).
    const [width, height] = boxSize();
    if (!width || !height || !network.hasChildNodes()) return;
    const paddedBounds = () => {
      const box = network.getBBox();
      return {x: box.x - PADDING, y: box.y - PADDING,
              w: box.width + PADDING * 2, h: box.height + PADDING * 2};
    };
    const scaleToFit = box => Math.min(width / box.w, height / box.h, MAX_SCALE);
    // Use the drawn rails and labels, rather than the map's nominal coordinate range, to balance its margins.
    spreadRows(0);
    network.style.removeProperty('--station-name-size');
    const natural = scaleToFit(paddedBounds());
    const nameSize = Math.max(NAME_SIZE, Math.min(trip ? 16 : MAX_NAME_SIZE, (MIN_NAME_PX + (trip ? .35 : 0)) / Math.max(MIN_SCALE, natural)));
    network.style.setProperty('--station-name-size', nameSize + 'px');
    const word = network.querySelector('.trip-here');
    if (word) {
      const pinText = word.getBBox();
      for (const label of network.querySelectorAll('.beside-pin')) {
        const name = label.getBBox();
        const near = name.x < pinText.x + pinText.width + 9 && name.x + name.width > pinText.x - 9;
        label.setAttribute('y', currentStation.y + (near ? 31 : -20));
      }
    }
    let box = paddedBounds();
    if (trip && rowYs.length > 1) {
      const widthScale = Math.max(MIN_SCALE, Math.min(width / box.w, MAX_SCALE));
      const spare = height / widthScale - box.h;
      if (spare > 0) {
        spreadRows(spare / (rowYs.length - 1));
        box = paddedBounds();
      }
    }
    const fitScale = scaleToFit(box);
    const scale = Math.max(MIN_SCALE, fitScale);
    scroll.classList.toggle('fits', fitScale >= MIN_SCALE);
    network.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`);
    network.setAttribute('width', Math.floor(box.w * scale));
    network.setAttribute('height', Math.floor(box.h * scale));
    document.querySelector('.map-index').style.fontSize = (nameSize * network.getScreenCTM().a).toFixed(2) + 'px';
    // The chapter key takes two rows; where those do not fit beside the legend (long English names), three or more.
    const key = document.querySelector('.trip-key');
    if (key) {
      const lines = subject.lines.length;
      for (let rows = 2; rows <= lines; rows++) {
        key.style.setProperty('--key-columns', Math.ceil(lines / rows));
        if (key.scrollWidth <= key.clientWidth + 1) break;
      }
    }
  }

  function drawChrome() {
    document.title = text(subject.ko + ' 지도 · Learning Trip', subject.en + ' map · Learning Trip');
    document.querySelector('#subject-name').replaceChildren(
      html('strong', {textContent: name(subject)}), html('span', {textContent: text(subject.question, subject.questionEn)}));

    // The sidebar (maps/SUBJECTS.md): one tab per branch of subjects, every subject in learning order, a rule
    // between groups. A subject without a map yet is muted and cannot be opened.
    const nav = document.querySelector('.subject-nav');
    nav.setAttribute('aria-label', text('주제 지도', 'Subject maps'));
    const tablist = nav.querySelector('.subject-tabs');
    tablist.setAttribute('aria-label', text('주제 갈래', 'Subject branches'));
    const tabs = [], panels = [];
    for (const tab of subjectTabs) {
      const button = html('button', {type: 'button', id: 'subject-tab-' + tab.id, textContent: name(tab)});
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', 'subject-panel-' + tab.id);
      button.addEventListener('click', () => showTab(tab.id, {focus: true}));
      const panel = html('div', {id: 'subject-panel-' + tab.id});
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', button.id);
      for (const [index, group] of tab.groups.entries()) {
        if (index) panel.append(html('hr', {}));
        const list = html('ul', {});
        list.setAttribute('aria-label', name(group));
        for (const entry of group.subjects) {
          let item;
          if (entry.map) {
            const query = new URLSearchParams({subject: entry.id});
            if (new URLSearchParams(location.search).has('lang')) query.set('lang', courseI18n.lang);
            item = html('a', {href: './map.html?' + query}, html('span', {className: 'subject-name', textContent: name(entry)}));
            const map = subjectMaps.find(other => other.id === entry.id);
            if (map) item.append(...count(seenIn(map.stations), map.stations.length));
            if (entry.id === subject.id) item.setAttribute('aria-current', 'page');
          } else {
            item = html('span', {className: 'pending', title: waiting()}, name(entry),
              html('span', {className: 'visually-hidden', textContent: ' · ' + waiting()}));
          }
          list.append(html('li', {}, item));
        }
        panel.append(list);
      }
      // A panel with nothing to focus is itself a tab stop, so a keyboard reader can reach and read it.
      if (!panel.querySelector('a')) panel.tabIndex = 0;
      tabs.push(button);
      panels.push(panel);
    }
    tablist.replaceChildren(...tabs);
    nav.querySelector('.subject-list').replaceChildren(...panels);
    showTab(shownTab);
    // The whole course below the list: finished stations of every map over all their stations, and a bar.
    const allStations = subjectMaps.flatMap(map => map.stations);
    const finished = seenIn(allStations), total = allStations.length;
    const bar = progressBar(finished, total);
    document.querySelector('.course-progress').replaceChildren(
      html('span', {className: 'progress-head'}, html('span', {className: 'total-name', textContent: text('전체 학습 진도', 'All progress')}), ...count(finished, total),
        // Only stations on the maps count, as in the total beside it: a saved lesson that no map holds any more
        // (a retired page) would otherwise show a reset beside 0.
        ...resetButton(finishedRefs(allStations), text('전체 진도 초기화', 'Reset all progress'), text('전체 진도를 지울까요?', 'Clear all your progress?'),
          text(`모든 주제에서 완료한 역 ${finished}개를 지웁니다. 되돌릴 수 없습니다.`, `This clears ${finished} finished stations in every subject. You can't undo it.`))), bar);
    nav.querySelector('[aria-current=page]')?.scrollIntoView({block: 'nearest'});
    // One short line of key hints. The keys and short words are hidden from screen readers, which read the full wording.
    const shortcut = (keys, word, full) => {
      const shown = html('span', {}, ...keys.map(key => html('kbd', {textContent: key})), word);
      shown.setAttribute('aria-hidden', 'true');
      return html('span', {}, shown, html('span', {className: 'visually-hidden', textContent: full}));
    };
    const separator = html('span', {className: 'key-sep', textContent: '·'});
    separator.setAttribute('aria-hidden', 'true');
    document.querySelector('.topic-keys').replaceChildren(
      shortcut(['←', '→'], text('탭', 'tab'), text('왼쪽·오른쪽 화살표: 탭 이동', 'Left and Right arrows: switch tab')),
      separator,
      shortcut(['↑', '↓'], text('주제', 'subject'), text('위·아래 화살표: 이전·다음 주제', 'Up and Down arrows: previous or next subject')));
    // The language key (i18n.js) is told beside the language switch, where one looks to change it, in one box.
    const langHint = document.querySelector('.lang-key');
    if (langHint && window.courseI18n?.langKey) {
      const key = window.courseI18n.langKey, keyName = key === 'Option' ? 'Option(Alt)' : 'Alt';
      const shown = html('span', {textContent: `${key} + L`});
      shown.setAttribute('aria-hidden', 'true');
      langHint.replaceChildren(shown, html('span', {className: 'visually-hidden', textContent: text(`${key}+L: 한국어와 English 전환`, `${key}+L: switch between Korean and English`)}));
      langHint.title = text(`${keyName} + L: 한국어/English 전환`, `${keyName} + L: switch Korean/English`);
      langHint.hidden = false;
    }

    if (trip) {
      const key = document.querySelector('.trip-key');
      key.replaceChildren();
      for (const [index, line] of subject.lines.entries()) {
        const swatch = html('i', {});
        swatch.style.backgroundColor = line.color;
        const item = html('span', {}, swatch);
        item.append(html('b', {textContent: index + 1}));
        item.append(flat(line));
        // No per-chapter count: the sidebar and the legend total already show progress (2026-12-03).
        key.append(item);
      }
    }


    // The legend holds only this subject's progress (2026-12-09 user decision: transfers and symbol entries removed).
    // This subject's total and its reset, a full row under the symbols.
    const mine = finishedRefs(subject.stations);
    const own = html('span', {className: 'subject-total'}, html('span', {className: 'total-name', textContent: text('현재 학습 진도', 'Map progress')}),
      html('span', {className: 'visually-hidden', textContent: ' · ' + flat(subject)}), ...count(seenIn(subject.stations), subject.stations.length),
      ...resetButton(mine, text(`${flat(subject)} 진도 초기화`, `Reset ${flat(subject)} progress`),
        text(`${flat(subject)} 진도를 지울까요?`, `Clear your ${flat(subject)} progress?`),
        text(`완료한 역 ${mine.length}개를 지웁니다. 되돌릴 수 없습니다.`, `This clears ${mine.length} finished stations. You can't undo it.`)));
    document.querySelector('.map-legend').replaceChildren(own);
  }

  function draw() {
    drawChrome();
    drawMap();
  }

  addEventListener('keydown', event => {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || event.defaultPrevented || event.isComposing ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.target.isContentEditable ||
        event.target.closest?.('input, textarea, select, [role="textbox"], [role="slider"], [role="listbox"], [role="dialog"], dialog')) return;
    const onTabs = Boolean(event.target.closest?.('[role="tablist"]'));
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      // Left/Right anywhere on the page show the previous/next tab and wrap around (Right on the last tab shows the
      // first, Left on the first shows the last), as the WAI-ARIA tabs pattern does. Home/End work inside the tab
      // list. Only the list changes; the page stays.
      if (!onTabs && ['Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const ids = subjectTabs.map(tab => tab.id), at = ids.indexOf(shownTab);
      const next = {ArrowLeft: (at - 1 + ids.length) % ids.length, ArrowRight: (at + 1) % ids.length, Home: 0, End: ids.length - 1}[event.key];
      showTab(ids[next], {focus: onTabs});
      return;
    }
    // Up/Down open the previous/next subject of the shown tab only and wrap around inside it (Down on its last
    // subject opens its first, Up on its first opens its last); they never cross into another tab. In a tab that
    // does not hold this map, Down opens its first subject, Up its last.
    const tab = document.getElementById('subject-tab-' + shownTab);
    const panel = tab && document.getElementById(tab.getAttribute('aria-controls'));
    const links = [...(panel?.querySelectorAll('a[href]') ?? [])];
    if (!links.length) return;
    event.preventDefault();
    if (event.repeat) return;
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const index = links.findIndex(link => link.hasAttribute('aria-current'));
    const next = index < 0 ? (direction > 0 ? 0 : links.length - 1) : (index + direction + links.length) % links.length;
    if (next === index) return;
    location.assign(links[next].href);
  });
  addEventListener('course:lang', draw);
  if (trip) addEventListener('pageshow', event => {
    if (!event.persisted) return;
    currentStation = lastLesson() || subject.stations[0];
    drawMap();
  });
  new ResizeObserver(() => fit()).observe(scroll);
  draw();
})();

// On the public site a lesson station whose page is not published yet (several workers publish one lesson at a time)
// loses its link and reads as 준비 중, like a planned station. publish.py writes shared/public-pages.json.
if (subjectMapScript) fetch(new URL('public-pages.json', subjectMapScript), {cache: 'no-cache'})
  .then((response) => response.ok ? response.json() : null).then((pages) => {
    if (!Array.isArray(pages)) return;
    const have = new Set(pages);
    const mark = () => {
      for (const link of document.querySelectorAll('svg a.lesson[href]')) {
        const key = new URL(link.getAttribute('href'), location.href).pathname.split('/').slice(-2).join('/');
        if (have.has(key)) continue;
        link.removeAttribute('href');
        link.classList.replace('lesson', 'planned');
        link.setAttribute('aria-disabled', 'true');
        link.setAttribute('aria-label', (link.getAttribute('aria-label') ?? '') + ' · ' + (document.documentElement.lang === 'en' ? 'Coming soon' : '준비 중'));
      }
    };
    mark();
    new MutationObserver(mark).observe(document.body, {childList: true, subtree: true});
  }).catch(() => {});
