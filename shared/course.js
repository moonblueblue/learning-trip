(() => {
  // On the public site several workers publish one lesson at a time, so the index can name lessons that are not
  // public yet. publish.py writes shared/public-pages.json; a lesson missing from it shows as '준비 중' without a link
  // (guide 12.3). Locally there is no such file and every lesson links.
  const unpublished = new Set();
  const pageKey = (href) => new URL(href, location.href).pathname.split('/').slice(-2).join('/');
  const publicPages = document.currentScript?.src
    ? fetch(new URL('public-pages.json', document.currentScript.src), {cache: 'no-cache'})
      .then((response) => response.ok ? response.json() : null).then((pages) => Array.isArray(pages) ? new Set(pages) : null).catch(() => null)
    : Promise.resolve(null);
  const isOpen = (lesson) => !unpublished.has(pageKey(lesson.page));
  const main = document.querySelector('main');
  const lessonHeader = main?.querySelector(':scope > header');
  // A lesson is identified by its <topic>/<lesson> path; roadmaps only point at it.
  const pathParts = location.pathname.split('/');
  const pageRef = pathParts.at(-2) + '/' + pathParts.at(-1).replace(/\.html$/, '');
  const lessonsByRef = new Map(courseCatalog.topics.flatMap((topic) =>
    topic.lessons.map((lesson) => [topic.id + '/' + lesson.id, {...lesson, topic}])));
  const current = lessonsByRef.get(pageRef);
  if (!main || !current) return;

  // An explicit course link wins. A direct AI lesson address otherwise opens its AI subject.
  const listsLesson = (roadmap) => roadmap.chapters.some((chapter) =>
    chapter.projectRef === pageRef || [chapter, ...chapter.tracks].some((group) => group.lessons.some((lesson) => lesson.ref === pageRef)));
  let storedRoadmap = null;
  try { storedRoadmap = sessionStorage.getItem('course-roadmap'); } catch { /* storage unavailable */ }
  const params = new URLSearchParams(location.search);
  const availableRoadmaps = courseCatalog.roadmaps.filter(listsLesson);
  const homeSubject = courseCatalog.subjectOf?.[pageRef];
  const sharedSubjects = courseCatalog.sharedSubjects?.[pageRef];
  const aiRoadmap = availableRoadmaps.find(item => item.id === 'ai');
  const aiLines = aiRoadmap?.chapters.filter(chapter =>
    chapter.projectRef === pageRef || chapter.lessons.some(lesson => lesson.ref === pageRef)) ?? [];
  const addressedLine = aiLines.find(chapter => chapter.id === params.get('line'));
  const roadmap = availableRoadmaps.find(item => item.id === params.get('roadmap')) ||
    ((addressedLine || current.topic.id === 'ai') && aiRoadmap) ||
    availableRoadmaps.find(item => item.id === storedRoadmap) ||
    (sharedSubjects && availableRoadmaps.find(item => item.id === homeSubject)) || availableRoadmaps[0];
  const aiLine = roadmap === aiRoadmap ? (addressedLine || aiLines[0]) : undefined;
  const aiTitle = aiLine?.subjectTitle ?? aiLine?.title;
  const aiTitleEn = aiLine?.subjectTitleEn ?? aiLine?.titleEn;
  if (aiLine) {
    document.body.classList.add('ai-journey');
    const lang = window.courseI18n?.lang;
    if (lang && params.get('lang') === lang) {
      try { localStorage.setItem('learning-subway:lang', lang); } catch { /* storage unavailable */ }
    }
  }
  try { if (roadmap) sessionStorage.setItem('course-roadmap', roadmap.id); } catch { /* storage unavailable */ }
  // The hub marks the last lesson opened ("현재 위치"), on the line it was opened through. It survives a reload.
  try { localStorage.setItem('learning-subway:here', JSON.stringify({ ref: pageRef, roadmap: roadmap?.id, line: aiLine?.id })); } catch { /* storage unavailable */ }
  const resolve = (lesson) => {
    const catalogLesson = lessonsByRef.get(lesson.ref);
    const title = lesson.title ?? catalogLesson?.title;
    // The general text translator skips titles with no Hangul, such as ALU and TLB.
    const titleEn = lesson.titleEn ?? (title === catalogLesson?.title && !/[가-힣]/.test(title) ? catalogLesson?.titleEn : undefined);
    return {
      id: lesson.id, ref: lesson.ref, title, titleEn, capstone: lesson.capstone,
      // Every menu link names the menu it belongs to: an AI lesson that is also on another roadmap would otherwise
      // open with its AI menu and the reader would lose the course they were following.
      page: '../' + lesson.ref + '.html' + (aiLine ? '?roadmap=ai&line=' + aiLine.id : roadmap ? '?roadmap=' + roadmap.id : '')
    };
  };
  const capstone = aiLine?.projectRef && resolve({
    id: '졸업 과제', ref: aiLine.projectRef, title: aiLine.destination, titleEn: aiLine.destinationEn, capstone: true
  });
  const chapters = aiLine
    ? (aiLine.parts ?? [{title: aiTitle, titleEn: aiTitleEn}]).map((part, index) => {
      const id = String(index + 1);
      const lessons = aiLine.lessons.filter(lesson => lesson.part === part.start).map((lesson, position) =>
        resolve({...lesson, id: `${id}.${position + 1}`}));
      return {id, title: part.title, titleEn: part.titleEn, tracks: [], lessons};
    })
    : roadmap ? roadmap.chapters.map((chapter) => ({
      ...chapter, lessons: [...chapter.lessons, ...(chapter.projectRef
        ? [{id: chapter.id + '.P', ref: chapter.projectRef}] : [])].map(resolve),
      tracks: chapter.tracks.map((track) => ({...track, lessons: track.lessons.map(resolve)}))
    })) : [{
      id: '', title: current.topic.title, tracks: [],
      lessons: current.topic.lessons.map((lesson, index) =>
        resolve({id: String(index + 1), ref: current.topic.id + '/' + lesson.id}))
    }];

  // A subject and a chapter can share a Korean title but have different English titles.
  const localizedLabels = [];
  function labelInLanguage(node, ko, en) {
    const render = () => { node.textContent = en && window.courseI18n?.lang === 'en' ? en : ko; };
    if (en) {
      node.setAttribute('data-no-i18n', '');
      localizedLabels.push(render);
    }
    render();
    return node;
  }
  addEventListener('course:lang', () => localizedLabels.forEach(render => render()));

  const fitSlots = [];
  function fitSlot(className, children) {
    const slot = document.createElement('div');
    const content = document.createElement('div');
    slot.className = className + ' course-fit-slot';
    content.className = 'course-fit-content';
    children[0].before(slot);
    slot.append(content);
    content.append(...children);
    fitSlots.push({slot, content});
    return slot;
  }

  // Keep navigation and controls in view while the activity and text fit their panes.
  const timeline = main.querySelector('.timeline');
  if (timeline) {
    const panel = timeline.parentElement;
    const contents = [];
    for (const child of panel.children) {
      if (child === timeline || child.matches('.view-controls, .controls')) break;
      if (!child.matches('.stage-top')) contents.push(child);
    }
    if (contents.length) {
      const activity = fitSlot('course-activity', contents);
      panel.classList.add('course-lesson-panel');
      activity.querySelector('.stage:has(> svg#scene:only-child)')?.classList.add('course-scene');
    }
    const cameraTools = panel.querySelector(':scope > .view-controls');
    const stageHeader = panel.querySelector(':scope > .stage-top');
    if (cameraTools && stageHeader) {
      cameraTools.classList.add('course-camera');
      stageHeader.classList.add('course-stage-header');
      stageHeader.append(cameraTools);
    }
  }
  const explanation = main.querySelector('.explanation');
  const explanationBody = explanation && [...explanation.children].filter((child) => !child.matches('.navigation'));
  const explanationSlot = explanationBody?.length && fitSlot('course-explanation-body', explanationBody);

  const prose = element('div', 'course-prose');
  const title = explanation.querySelector('#step-title');
  title.before(prose);
  prose.append(title, explanation.querySelector('#body'));

  const workspace = main.querySelector('.workspace');
  const canvas = workspace.firstElementChild;
  canvas.classList.add('course-canvas');
  const rail = document.createElement('div');
  rail.className = 'course-rail';
  workspace.append(rail);
  rail.append(explanation);
  const handsOn = canvas.querySelector('.hands-on');
  let practice;
  if (handsOn) {
    practice = fitSlot('course-practice panel', [handsOn]);
    rail.prepend(practice);
    const prompt = element('div', 'course-prompt');
    const inputs = element('div', 'course-inputs');
    const results = handsOn.querySelector(':scope > table:last-child, :scope > .tables:last-child');
    for (const child of [...handsOn.children]) {
      if (child !== results) (child.matches('.try, .readout') ? prompt : inputs).append(child);
    }
    handsOn.prepend(prompt, inputs);
  }

  // Keep a single timeline when switching between the reading and practice views.
  if (timeline) {
    workspace.after(timeline);
    const navigation = explanation.querySelector('.navigation');
    for (const [button, caption] of [[navigation.querySelector('#prev'), '‹ 이전 단계'], [navigation.querySelector('#next'), '다음 단계 ›']]) {
      const label = '타임라인 ' + button.textContent.trim();
      button.setAttribute('aria-label', label);
      button.title = label;
      button.textContent = caption;
    }
    timeline.append(navigation);
    timeline.style.setProperty('--step-count', timeline.querySelector('.steps').children.length);
  }

  // Expose adjacent lessons when the desktop sidebar collapses.
  const ordered = chapters.flatMap(chapter => [...chapter.lessons, ...chapter.tracks.flatMap(track => track.lessons)]);
  if (capstone) ordered.push(capstone);
  const at = ordered.findIndex((lesson) => lesson.ref === pageRef);
  if (at >= 0 && ordered.length > 1) {
    const pager = element('nav', 'course-pager');
    pager.setAttribute('aria-label', '레슨 이동');
    for (const [lesson, label, className] of [[ordered[at - 1], '← 이전 레슨', 'course-pager-prev'], [ordered[at + 1], '다음 레슨 →', 'course-pager-next']]) {
      if (!lesson) continue;
      const link = element('a', 'course-pager-link ' + className);
      link.href = lesson.page;
      const title = lesson.capstone ? `${lesson.id} · ${lesson.title}` : chapters.some(chapter => chapter.color) ? lesson.title : `${lesson.id} ${lesson.title}`;
      const titleEn = lesson.capstone ? `Capstone · ${lesson.titleEn}` : undefined;
      // The title attribute and the visible title both follow the same capstone label.
      if (lesson.capstone) link.title = window.courseI18n?.lang === 'en' ? titleEn : title;
      else link.title = title;
      const caption = labelInLanguage(element('span', 'course-pager-title'), title, titleEn);
      if (lesson.capstone) localizedLabels.push(() => { link.title = caption.textContent; });
      link.append(element('span', 'course-pager-label', label), caption);
      pager.append(link);
    }
    (timeline ?? main).append(pager);
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  const quizItems = main.querySelector('.course-activity .items');
  if (quizItems) {
    const quiz = element('div', 'course-quiz');
    const quizBar = element('div', 'course-quiz-bar');
    const previous = element('button', 'course-button', '이전 문항');
    const indicator = element('span', 'course-count');
    const next = element('button', 'course-button', '다음 문항');
    previous.type = next.type = 'button';
    indicator.setAttribute('aria-live', 'polite');
    quizBar.append(previous, indicator, next);
    quizItems.before(quiz);
    quiz.append(quizBar, quizItems);
    let itemIndex = 0;
    function showQuizItem() {
      const count = quizItems.children.length;
      quiz.classList.toggle('course-multiple-items', count > 1);
      indicator.textContent = (itemIndex + 1) + ' / ' + count;
      previous.disabled = itemIndex === 0;
      next.disabled = itemIndex >= count - 1;
      [...quizItems.children].forEach((item, index) => {
        item.classList.toggle('course-quiz-current', index === itemIndex);
      });
      scheduleFit();
    }
    previous.addEventListener('click', () => { itemIndex--; showQuizItem(); });
    next.addEventListener('click', () => { itemIndex++; showQuizItem(); });
    new MutationObserver(() => { itemIndex = 0; showQuizItem(); }).observe(quizItems, {childList: true});
    // The lesson renders its initial questions before the deferred course script.
    queueMicrotask(showQuizItem);
  }

  // Preserve the full command transcript without shrinking the prompt as it grows.
  const transcript = main.querySelector('.term-out');
  if (transcript) {
    const pageSize = 5;
    let page = 0;
    const pager = element('div', 'course-log-pages');
    const previous = element('button', 'course-button', '이전 출력');
    const next = element('button', 'course-button', '다음 출력');
    const position = element('span', 'course-count');
    previous.type = next.type = 'button';
    pager.append(previous, position, next);
    transcript.before(pager);
    function showOutput() {
      const lines = [...transcript.children];
      const pages = Math.ceil(lines.length / pageSize);
      pager.hidden = pages <= 1;
      previous.disabled = page === 0;
      next.disabled = page + 1 >= pages;
      position.textContent = (page + 1) + ' / ' + pages;
      lines.forEach((line, index) => { line.hidden = Math.floor(index / pageSize) !== page; });
      scheduleFit();
    }
    previous.addEventListener('click', () => { page--; showOutput(); });
    next.addEventListener('click', () => { page++; showOutput(); });
    new MutationObserver(() => {
      page = Math.max(0, Math.ceil(transcript.childElementCount / pageSize) - 1);
      showOutput();
    }).observe(transcript, {childList: true});
    queueMicrotask(showOutput);
  }

  // Lessons a reader finished (lesson-frame.js keeps them), for the check marks of a map's folders.
  let finished = new Set();
  const readFinished = () => {
    try { finished = new Set(JSON.parse(localStorage.getItem('learning-subway:done') || '[]')); } catch { /* storage unavailable */ }
  };
  readFinished();
  // Counts of finished lessons (a folder's, the map's): each keeps the refs it counts, so a redraw can count again.
  const doneCounts = [];
  function doneCount(refs, total) {
    const node = element('span', 'course-count');
    const render = () => { node.textContent = `${refs.filter(ref => finished.has(ref)).length}/${total}`; };
    doneCounts.push(render);
    render();
    return node;
  }
  // Reaching a lesson's last step or resetting it (lesson-frame.js) redraws the marks and counts at once; so does a
  // change made in another tab.
  function redrawDone() {
    readFinished();
    doneCounts.forEach(render => render());
    document.querySelectorAll('.course-lesson[data-done-ref]').forEach(link => {
      const ref = link.dataset.doneRef;
      link.querySelector('.course-mark')?.replaceWith(lessonMark({ref}));
      link.querySelector('.course-done-note')?.remove();
      if (finished.has(ref)) link.append(labelInLanguage(element('span', 'visually-hidden course-done-note'), ' · 완료', ' · done'));
    });
  }
  addEventListener('course:done', redrawDone);
  addEventListener('storage', event => { if (event.key === 'learning-subway:done') redrawDone(); });
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function shape(name, attributes, parent) {
    const node = document.createElementNS(SVG_NS, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    parent?.append(node);
    return node;
  }
  // A lesson in a map folder shows its state instead of a number: a check once finished, an empty ring otherwise.
  function lessonMark(lesson) {
    const done = finished.has(lesson.ref);
    const mark = shape('svg', {class: 'course-mark' + (done ? ' is-done' : ''), viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': 'true'});
    shape('circle', {cx: 8, cy: 8, r: 6.6, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5}, mark);
    if (done) shape('path', {d: 'M5 8.2l2 2 4-4.2', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, mark);
    return mark;
  }
  function folderIcon() {
    const icon = shape('svg', {class: 'course-folder', viewBox: '0 0 20 16', width: 20, height: 16, 'aria-hidden': 'true'});
    shape('path', {d: 'M1.5 3.2a1.7 1.7 0 0 1 1.7-1.7h4.2l1.8 2h7.6a1.7 1.7 0 0 1 1.7 1.7v8.1a1.7 1.7 0 0 1-1.7 1.7H3.2a1.7 1.7 0 0 1-1.7-1.7z'}, icon);
    return icon;
  }

  function lessonLink(lesson, inFolder = false) {
    const link = element('a', lesson.capstone ? 'course-lesson course-capstone' : 'course-lesson');
    link.href = lesson.page;
    link.append(inFolder ? lessonMark(lesson) : element('span', 'course-number', lesson.id), labelInLanguage(element('span'), lesson.title, lesson.titleEn));
    if (inFolder) link.dataset.doneRef = lesson.ref;
    if (inFolder && finished.has(lesson.ref)) link.append(labelInLanguage(element('span', 'visually-hidden course-done-note'), ' · 완료', ' · done'));
    if (lesson.ref === pageRef) link.setAttribute('aria-current', 'page');
    return link;
  }

  function lessonList(lessons, mapLinks = [], inFolder = false) {
    const list = element('ul', 'course-lessons');
    for (const lesson of lessons) {
      const item = element('li');
      item.append(lessonLink(lesson, inFolder));
      list.append(item);
    }
    for (const destination of mapLinks) {
      const item = element('li');
      const link = element('a', 'course-lesson course-map-link');
      link.href = '../map.html?' + new URLSearchParams({subject: destination.subject});
      const marker = element('span', 'course-number', '▶');
      marker.setAttribute('aria-hidden', 'true');
      link.append(marker, labelInLanguage(element('span'), destination.title, destination.titleEn));
      item.append(link);
      list.append(item);
    }
    return list;
  }

  function section(group, isTrack = false) {
    const details = element('details', isTrack ? 'course-track' : 'course-chapter');
    if (!isTrack) details.setAttribute('name', 'course-chapters');
    const summary = element('summary', 'course-summary');
    // A subject map's line (2026-12-06 user decision): a folder in the line's colour, its number, and how many of its
    // lessons are finished.
    const folder = Boolean(group.color);
    const prefix = folder ? group.id + '.' : isTrack || !group.id ? group.id : group.id + '장';
    const count = group.lessons.filter(lesson => lesson.ref !== group.projectRef).length
      + (group.tracks ?? []).reduce((total, track) => total + track.lessons.length, 0);
    if (folder) {
      details.classList.add('course-folder-line');
      details.style.setProperty('--line', group.color);
      summary.append(folderIcon());
    }
    summary.append(element('span', 'course-number', prefix), labelInLanguage(element('span'), group.title, (aiLine || folder) && group.titleEn),
      folder ? doneCount(group.lessons.map(lesson => lesson.ref), count) : element('span', 'course-count', String(count)));
    details.append(summary);
    if (group.lessons.length || group.mapLinks?.length) details.append(lessonList(group.lessons, group.mapLinks, folder));
    for (const track of group.tracks ?? []) details.append(section(track, true));
    details.open = details.querySelector('[aria-current="page"]') !== null;
    return details;
  }

  const bar = element('div', 'course-bar');
  const menu = element('button', 'course-button course-menu', '레슨 메뉴');
  menu.type = 'button';
  menu.setAttribute('aria-controls', 'course-drawer');
  menu.setAttribute('aria-haspopup', 'dialog');
  menu.setAttribute('aria-expanded', 'false');
  // Return through the first page so the transition is preserved.
  const brand = element('a', 'course-brand', 'Learning Trip');
  // The map the reader came through (a roadmap is a subject map since 2026-12-06), else the lesson's own map.
  const subject = roadmap?.id ?? sharedSubjects?.[roadmap?.id] ?? homeSubject;
  brand.href = '../index.html' + (subject ? '?' + new URLSearchParams({subject}) : '');
  bar.append(menu, brand);
  // Language switch (Korean default, English second); CSS keeps it at the right end of the bar.
  const langSwitch = element('div');
  window.courseI18n?.buildSwitch(langSwitch);
  // The language key beside the switch, as on the map (2026-12-06 user decision): Option + L on a Mac, Alt + L elsewhere.
  const langEnd = element('div', 'course-lang');
  const langKey = window.courseI18n?.langKey;
  if (langKey) {
    const hint = element('span', 'lang-key');
    const shown = element('span', '', `${langKey} + L`);
    shown.setAttribute('aria-hidden', 'true');
    hint.append(shown, element('span', 'visually-hidden', `${langKey}+L: 한국어와 English 전환`));
    hint.title = `${langKey === 'Option' ? 'Option(Alt)' : 'Alt'} + L: 한국어/English 전환`;
    langEnd.append(hint);
  }
  langEnd.append(langSwitch);
  bar.append(langEnd);
  // A reflection or file tree can use the whole detail panel without resetting its state.
  const detail = canvas.querySelector('.think, .side');
  const detailAnchor = document.createComment('lesson detail');
  let detailSlot;
  if (detail) {
    detail.before(detailAnchor);
    detailSlot = fitSlot('course-detail panel', [detail]);
    rail.append(detailSlot);
  }
  const views = element('div', 'course-views');
  views.setAttribute('role', 'group');
  views.setAttribute('aria-label', '레슨 화면 선택');
  const viewOptions = [
    ['canvas', canvas.querySelector('#scene') ? '레슨' : '실습', canvas],
    ...(practice ? [['practice', '직접 해 보기', practice]] : []),
    ...(detail ? [['detail', detail.matches('.think') ? '생각해 보기' : '폴더·기록', detailSlot]] : []),
    ['guide', '단계 설명', explanation]
  ];
  for (const [id, title, section] of viewOptions) {
    const button = element('button', '', title);
    button.type = 'button';
    button.dataset.view = id;
    section.id ||= 'course-' + id;
    button.setAttribute('aria-controls', section.id);
    views.append(button);
  }
  if (practice) views.insertBefore(views.querySelector('[data-view=guide]'), views.querySelector('[data-view=practice]'));
  rail.prepend(views);

  const sidebar = element('aside', 'course-sidebar');
  const drawer = element('dialog', 'course-drawer');
  drawer.id = 'course-drawer';
  drawer.setAttribute('aria-labelledby', 'course-drawer-title');
  const drawerTop = element('div', 'course-drawer-top');
  const drawerTitle = element('strong', '', '목차');
  drawerTitle.id = 'course-drawer-title';
  const close = element('button', 'course-button', '닫기');
  close.type = 'button';
  drawerTop.append(drawerTitle, close);
  drawer.append(drawerTop);
  // Keep the home link accessible when the sidebar collapses.
  const home = element('a', 'course-home', '첫 화면으로');
  home.href = '../index.html';
  drawer.append(home);

  const nav = element('nav', 'course-nav');
  nav.setAttribute('aria-label', '코스 목차');
  const total = ordered.length - (capstone ? 1 : 0);
  const label = element('div', 'course-nav-heading');
  const folders = chapters.some(chapter => chapter.color);
  label.append(labelInLanguage(element('strong'), aiTitle ?? roadmap?.title ?? current.topic.title, aiTitleEn ?? (folders ? roadmap?.titleEn : undefined)),
    folders ? doneCount(ordered.map(lesson => lesson.ref), total) : element('span', 'course-count', total + '개 레슨'));
  nav.append(label, ...chapters.map(chapter => section(chapter)));
  if (capstone) nav.append(lessonLink(capstone));
  document.body.classList.add('course-shell');
  document.body.prepend(bar, sidebar, drawer);

  const fitted = matchMedia('(min-width: 960px) and (min-height: 550px)');
  if (lessonHeader) {
    // No lesson number before the title (2026-12-06 user decision); the AI eyebrow still names it.
    const lessonNumber = nav.querySelector('[aria-current="page"] .course-number')?.textContent;
    if (aiTitle) {
      const eyebrow = lessonHeader.querySelector('.eyebrow');
      if (eyebrow) eyebrow.replaceChildren(labelInLanguage(element('span'), aiTitle, aiTitleEn), ' · ', element('span', '', lessonNumber));
    }
    bar.append(lessonHeader);
    const lead = lessonHeader.querySelector('p:not(.eyebrow)');
    function placeHeader() {
      if (!lead || !explanationSlot) return;
      if (fitted.matches) lessonHeader.append(lead);
      else prose.insertBefore(lead, prose.querySelector('#body'));
    }
    placeHeader();
    fitted.addEventListener('change', placeHeader);
  }
  const barSize = new ResizeObserver(() => {
    document.body.style.setProperty('--course-sidebar-top', bar.offsetHeight + 'px');
  });
  barSize.observe(bar);
  const framed = document.querySelector('meta[name="lesson-frame"][content="2"]') !== null;
  const lessonSteps = typeof lesson === 'undefined' ? [] : Array.isArray(lesson) ? lesson : lesson.steps;
  const hasScene = Boolean(canvas.querySelector('#scene'));
  const example = element('figure', 'course-example');
  example.setAttribute('aria-label', '이 단계의 예시');
  const parts = ['before', 'change', 'after'].map(key => {
    const part = element('span', 'course-example-part');
    part.dataset.part = key;
    return part;
  });
  for (const part of parts) {
    if (example.childElementCount) {
      const arrow = element('span', 'course-example-arrow', '→');
      arrow.setAttribute('aria-hidden', 'true');
      example.append(arrow);
    }
    example.append(part);
  }
  if (!framed) {
    if (hasScene) canvas.querySelector('.course-scene').after(example);
    else prose.after(example);
  }

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  reducedMotion.addEventListener('change', showExample);
  // Keep the existing camera and exercise diagram. A motion-free reading can compare
  // two states side by side in time without advancing the simulation or its answers.
  const scene = canvas.querySelector('#scene');
  let previewStep = null;
  workspace.addEventListener('course-playback-start', () => {
    workspace.classList.remove('course-step-preview');
    if (!workspace.classList.contains('course-diagram-open')) showExample();
  });
  function drawSvg(parent, tag, attrs, value) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, val] of Object.entries(attrs)) node.setAttribute(key, val);
    if (value !== undefined) node.textContent = value;
    parent.append(node);
    return node;
  }
  const drawingControl = element('div', 'course-diagram-tools');
  const drawingButton = element('button', 'action', '실행 장면 보기');
  drawingButton.type = 'button';
  drawingButton.setAttribute('aria-controls', 'scene');
  drawingControl.append(drawingButton);
  let worldFrame;
  if (!framed && scene && lessonSteps.some(step => step.readingDiagram)) {
    const controls = canvas.querySelector('.controls');
    let actions = controls.querySelector(':scope > .actions');
    if (!actions) controls.append(actions = element('div', 'actions'));
    actions.append(drawingControl);
    if (lessonSteps.some(step => step.readingDiagram?.keepWorld)) {
      const world = scene.querySelector('#world');
      worldFrame = drawSvg(scene, 'g', {});
      worldFrame.append(world);
    }
  }
  let showSimulation = false;
  drawingButton.addEventListener('click', () => {
    showSimulation = !showSimulation;
    showExample();
  });

  function drawDiagram(diagram) {
    scene?.querySelector('.course-diagram')?.remove();
    const reading = Boolean(diagram && workspace.classList.contains('course-reading'));
    const visible = Boolean(diagram?.staticOnly) || (reading && !showSimulation);
    drawingControl.hidden = !reading || diagram.staticOnly;
    drawingButton.textContent = visible ? '실행 장면 보기' : '도식 보기';
    workspace.classList.toggle('course-diagram-open', visible);
    workspace.classList.toggle('course-diagram-native', visible && Boolean(diagram.keepWorld));
    if (worldFrame) worldFrame.setAttribute('transform', visible && diagram.keepWorld ? 'translate(37 20) scale(.88 .79)' : '');
    if (drawingControl.isConnected) scene.setAttribute('aria-labelledby', visible ? 'scene-title course-diagram-desc' : 'scene-title scene-desc');
    if (!visible) return false;

    const group = drawSvg(scene, 'g', {class: 'course-diagram'});
    drawSvg(group, 'desc', {id: 'course-diagram-desc'}, diagram.description);
    drawSvg(group, 'text', {x: 28, y: 34, class: 'course-diagram-title'}, diagram.title);
    if (diagram.figure) {
      const source = document.getElementById(diagram.figure);
      const drawing = source?.content?.querySelector('svg > g');
      if (!drawing) throw new Error('Missing SVG reading figure: ' + diagram.figure);
      group.append(document.importNode(drawing, true));
      return true;
    }
    const nodes = new Map(diagram.nodes.map(([id, ...node]) => [id, node]));
    const defs = drawSvg(group, 'defs', {});
    for (const tone of ['plain', 'active', 'blocked', 'muted']) {
      const marker = drawSvg(defs, 'marker', {
        id: 'diagram-tip-' + tone, viewBox: '0 0 10 10',
        markerWidth: 8, markerHeight: 8, markerUnits: 'userSpaceOnUse',
        refX: 8, refY: 5, orient: 'auto'
      });
      drawSvg(marker, 'path', {d: 'M 1 1 L 8 5 L 1 9', class: 'diagram-tip ' + tone});
    }
    // Edges end at each object's boundary, so the arrow points to the destination.
    for (const [from, to, tone = 'plain', label = '', bend = 0] of diagram.edges) {
      const [x, y, width, height] = nodes.get(from);
      const [tx, ty, targetWidth, targetHeight] = nodes.get(to);
      const dx = tx - x;
      const dy = ty - y;
      const border = (w, h) => Math.min((w / 2 + 3) / Math.abs(dx), (h / 2 + 3) / Math.abs(dy));
      const a = border(width, height);
      const b = border(targetWidth, targetHeight);
      const cx = (x + tx) / 2;
      const cy = (y + ty) / 2 + bend;
      const arrow = tone !== 'undirected' ? {'marker-end': `url(#diagram-tip-${tone})`} : {};
      drawSvg(group, 'path', {
        d: `M ${x + a * dx} ${y + a * dy} Q ${cx} ${cy} ${tx - b * dx} ${ty - b * dy}`,
        class: 'diagram-edge ' + tone, ...arrow
      });
      if (label) drawSvg(group, 'text', {x: cx, y: cy - 10, class: 'diagram-edge-label', 'text-anchor': 'middle'}, label);
    }
    for (const [x, y, width, height, lines, tone = 'plain'] of nodes.values()) {
      drawSvg(group, 'rect', {x: x - width / 2, y: y - height / 2, width, height, rx: 6, class: 'diagram-node ' + tone});
      lines.forEach((line, i) => {
        drawSvg(group, 'text', {
          x, y: y + 5 + (i - (lines.length - 1) / 2) * 20,
          'text-anchor': 'middle', class: i === 0 ? 'diagram-node-name' : 'diagram-node-detail'
        }, line);
      });
    }
    for (const [x, y, width, height, value, tone] of diagram.bars || []) {
      drawSvg(group, 'rect', {x, y, width, height, rx: 5, class: 'diagram-node ' + tone});
      drawSvg(group, 'text', {x: x + width + 10, y: y + height / 2 + 5, class: 'diagram-note'}, value);
    }
    for (const [x, y, value] of diagram.labels || []) {
      drawSvg(group, 'text', {x, y, class: 'diagram-note'}, value);
    }
    return true;
  }

  function drawComparison(step) {
    scene?.querySelector('.course-comparison')?.remove();
    const visible = step.readingRows && workspace.classList.contains('course-reading') && (reducedMotion.matches || step.staticComparison || workspace.classList.contains('course-step-preview'));
    workspace.classList.toggle('course-static-comparison', Boolean(visible && (reducedMotion.matches || step.staticComparison)));
    if (!visible) return;
    const group = drawSvg(scene, 'g', {class: 'course-comparison', 'aria-hidden': 'true'});
    step.readingRows.forEach(([label, ...items], row) => {
      const y = 73 + row * 112;
      drawSvg(group, 'text', {x: 30, y: y - 22, class: 'course-row-label'}, label);
      const gap = 14;
      const width = (560 - gap * (items.length - 1)) / items.length;
      items.forEach((item, i) => {
        const x = 30 + i * (width + gap);
        drawSvg(group, 'rect', {x, y, width, height: 44, rx: 6, class: row ? 'course-row-result' : 'course-row-input'});
        drawSvg(group, 'text', {x: x + width / 2, y: y + 28, 'text-anchor': 'middle'}, item);
        if (i < items.length - 1) drawSvg(group, 'path', {d: 'M' + (x + width + 2) + ' ' + (y + 22) + 'h9m-4 -4 4 4 -4 4', class: 'course-row-link'});
      });
    });
  }
  function showExample() {
    if (framed) { scheduleFit(); return; }
    const current = timeline.querySelector('[aria-current="step"]');
    const index = [...timeline.querySelectorAll('.steps button')].indexOf(current);
    const step = lessonSteps[index];
    if (!step) return;
    if (step !== previewStep) {
      previewStep = step;
      showSimulation = false;
      workspace.classList.toggle('course-step-preview', Boolean(step.readingRows || step.readingStage || step.readingMemory || step.readingRoute || step.readingSchedule));
    }
    drawDiagram(step.readingDiagram);
    drawComparison(step.readingDiagram ? {} : step);
    let values = step.example;
    if (step.readingStage) {
      const event = step.stages[step.readingStage - 1];
      const names = new Map(step.stations.map(([id, name]) => [id, name]));
      values = [names.get(event.from) + ' · ' + event.label, event.title, event.text];
    }
    // Refresh the diagram from the preview or the learner’s own simulation state.
    if (step.readingStage || step.readingMemory || step.readingRoute || step.readingSchedule) paint();
    example.hidden = !values;
    if (values) parts.forEach((part, i) => { part.textContent = values[i]; });
    scheduleFit();
  }
  new MutationObserver(showExample).observe(timeline.querySelector('.steps'), {
    attributes: true, subtree: true, attributeFilter: ['aria-current']
  });
  let selectedView = hasScene ? 'canvas' : 'guide';
  function placeViews() {
    const reviewing = framed && workspace.classList.contains('lesson-review-open');
    const canPractice = practice && (!framed || lessonFrame.canPractice);
    if (framed && !canPractice && selectedView === 'practice') selectedView = 'guide';
    if (fitted.matches) rail.prepend(views);
    else workspace.before(views);
    if (detail) {
      if (fitted.matches) detailAnchor.after(detail);
      else detailSlot.firstElementChild.append(detail);
    }
    const desktop = fitted.matches;
    const reading = hasScene && selectedView !== 'practice';
    const summary = !reviewing && !desktop && hasScene && selectedView === 'canvas';
    workspace.classList.toggle('course-reading', reading);
    const hint = canvas.querySelector('.view-hint');
    if (hint) hint.setAttribute('aria-hidden', String(reading));
    workspace.classList.toggle('course-summary-open', summary);
    views.hidden = reviewing || desktop && !canPractice;
    const selected = desktop && canPractice && reading ? 'guide' : selectedView;
    for (const [id, , section] of viewOptions) {
      const visible = reviewing ? id === 'guide' : desktop
        ? id === 'canvas' || (id === 'guide' && (!canPractice || reading)) || (id === 'practice' && !reading)
        : id === selectedView || (summary && id === 'guide');
      section.hidden = !visible;
      const button = views.querySelector('[data-view="' + id + '"]');
      button.hidden = desktop && (id === 'canvas' || id === 'detail') || id === 'practice' && !canPractice;
      button.setAttribute('aria-pressed', String(id === selected));
    }
    showExample();
  }
  views.addEventListener('click', (event) => {
    const id = event.target.closest('button')?.dataset.view;
    if (!id || id === selectedView) return;
    if (id === 'practice') startCoursePractice();
    else if (framed) lessonFrame.setPractice(false);
    selectedView = id;
    placeViews();
  });
  fitted.addEventListener('change', placeViews);
  if (framed) workspace.addEventListener('lesson-frame-change', () => {
    if (selectedView === 'practice') selectedView = 'guide';
    placeViews();
  });

  let fitFrame = null;
  function scheduleFit() {
    if (fitFrame !== null) return;
    fitFrame = requestAnimationFrame(() => {
      fitFrame = null;
      for (const {slot, content} of fitSlots) {
        if (!slot.clientWidth || !slot.clientHeight) continue;
        const applyScale = (scale) => {
          content.style.setProperty('--course-fit', scale);
          return slot.scrollHeight <= slot.clientHeight + 1 && slot.scrollWidth <= slot.clientWidth + 1;
        };
        if (applyScale(1)) continue;
        let low = 0.05;
        let high = 1;
        for (let step = 0; step < 9; step++) {
          const middle = (low + high) / 2;
          if (applyScale(middle)) low = middle;
          else high = middle;
        }
        applyScale(low);
      }
    });
  }
  const slotSize = new ResizeObserver(scheduleFit);
  const slotContent = new MutationObserver((records) => {
    if (records.some(({target}) => !(target.nodeType === 1 ? target : target.parentElement)?.closest('svg'))) {
      scheduleFit();
    }
  });
  for (const {slot, content} of fitSlots) {
    slotSize.observe(slot);
    slotContent.observe(content, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden']});
    content.addEventListener('input', scheduleFit);
  }
  placeViews();

  const desktop = matchMedia('(min-width: 1100px)');
  // The sidebar keeps its scroll position from the previous lesson, so it does not jump while the content changes.
  function placeNav() {
    if (desktop.matches && drawer.open) drawer.close();
    (desktop.matches ? sidebar : drawer).append(nav);
    if (!desktop.matches) return;
    try { sidebar.scrollTop = Number(sessionStorage.getItem('course-sidebar-scroll')) || 0; } catch { /* storage unavailable */ }
    nav.querySelector('[aria-current="page"]')?.scrollIntoView({block: 'nearest'});
  }
  addEventListener('pagehide', () => {
    try { sessionStorage.setItem('course-sidebar-scroll', String(sidebar.scrollTop)); } catch { /* storage unavailable */ }
  });
  placeNav();
  desktop.addEventListener('change', placeNav);
  menu.addEventListener('click', () => {
    drawer.showModal();
    menu.setAttribute('aria-expanded', 'true');
    document.body.classList.add('course-drawer-open');
    nav.querySelector('[aria-current="page"]')?.scrollIntoView({block: 'nearest'});
    close.focus({preventScroll: true});
  });
  close.addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', (event) => {
    if (event.target === drawer || event.target.closest('.course-lesson')) drawer.close();
  });
  drawer.addEventListener('close', () => {
    menu.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('course-drawer-open');
    if (!desktop.matches) menu.focus({preventScroll: true});
  });
  for (const surface of [nav, bar, drawer]) {
    surface.addEventListener('keydown', (event) => {
      if (event.key.startsWith('Arrow')) event.stopPropagation();
    });
  }

  // Keys every lesson shares (frame spec 3.9): ↑/↓ open the previous/next lesson at step one, Esc goes to the
  // first page, and / opens a lesson finder like GitHub's "Type / to search". ←/→ stay with the steps.
  const typing = (target) => target instanceof HTMLElement &&
    (target.isContentEditable || target.closest('input, textarea, select, [contenteditable]'));
  const scrolls = (target) => {
    for (let node = target instanceof Element ? target : null; node && node !== document.body; node = node.parentElement) {
      const {overflowY} = getComputedStyle(node);
      if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight + 1) return true;
    }
    return false;
  };
  const modalOpen = () => document.querySelector('dialog[open]') !== null;

  const finder = element('dialog', 'course-finder');
  finder.setAttribute('aria-label', '레슨 찾기');
  const search = element('input', 'course-finder-input');
  search.type = 'text';
  search.setAttribute('role', 'combobox');
  search.setAttribute('aria-expanded', 'true');
  search.setAttribute('aria-controls', 'course-finder-list');
  search.setAttribute('aria-autocomplete', 'list');
  search.setAttribute('aria-label', '레슨 찾기');
  search.placeholder = '레슨 이름이나 번호로 찾기';
  search.autocomplete = 'off';
  const results = element('ul', 'course-finder-list');
  results.id = 'course-finder-list';
  results.setAttribute('role', 'listbox');
  results.setAttribute('aria-label', '레슨');
  const empty = element('p', 'course-finder-empty', '찾는 레슨이 없습니다.');
  empty.hidden = true;
  const hints = element('div', 'course-finder-keys');
  hints.setAttribute('aria-hidden', 'true');
  for (const [keys, text] of [[['↑', '↓'], '이동'], [['↵'], '열기'], [['esc'], '닫기']]) {
    const hint = element('span');
    for (const key of keys) hint.append(element('kbd', '', key));
    hint.append(element('span', '', text));
    hints.append(hint);
  }
  finder.append(search, results, empty, hints);
  document.body.append(finder);

  // Hangul initial consonants, so "ㅂㅌ" finds "비트와 자릿값" (the same search the goding admin uses).
  const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const initials = (text) => [...text].map((char) => {
    const code = char.charCodeAt(0) - 0xac00;
    return code >= 0 && code < 11172 ? INITIALS[Math.floor(code / 588)] : char;
  }).join('');
  const options = ordered.map((lesson, index) => {
    const option = element('li', 'course-finder-option');
    option.id = 'course-finder-' + index;
    option.setAttribute('role', 'option');
    option.append(element('span', 'course-number', lesson.capstone ? '졸업 과제' : lesson.id),
      labelInLanguage(element('span', 'course-finder-title'), lesson.title, lesson.titleEn));
    if (index === at) option.append(element('span', 'course-finder-here', '현재 레슨'));
    option.addEventListener('mousemove', () => select(index));
    option.addEventListener('mousedown', (event) => event.preventDefault());
    option.addEventListener('click', () => open(index));
    results.append(option);
    return option;
  });
  let active = at;
  let shown = [];
  function select(index) {
    active = index;
    for (const [position, option] of options.entries()) option.setAttribute('aria-selected', String(position === index));
    if (index >= 0) {
      search.setAttribute('aria-activedescendant', options[index].id);
      options[index].scrollIntoView({block: 'nearest'});
    } else search.removeAttribute('aria-activedescendant');
  }
  function filter() {
    const query = search.value.trim().toLowerCase();
    shown = [];
    for (const [index, lesson] of ordered.entries()) {
      const words = [lesson.id, lesson.title, initials(lesson.title), options[index].textContent].join(' ').toLowerCase();
      const match = !query || words.includes(query) || initials(words).includes(query);
      options[index].hidden = !match;
      if (match) shown.push(index);
    }
    empty.hidden = shown.length > 0;
    select(shown.includes(at) && !query ? at : shown[0] ?? -1);
  }
  function open(index) {
    const lesson = ordered[index];
    if (!lesson || !isOpen(lesson)) return;
    if (finder.open) finder.close();
    if (lesson.ref !== pageRef) location.href = lesson.page;
  }
  function showFinder() {
    (document.activeElement instanceof HTMLElement) && document.activeElement.blur();
    search.value = '';
    filter();
    finder.showModal();
    search.focus();
    options[at]?.scrollIntoView({block: 'center'});
  }
  search.addEventListener('input', filter);
  search.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      // Wraps at either end, like the goding finder; holding the key keeps going round.
      event.preventDefault();
      event.stopPropagation();
      if (!shown.length) return;
      const position = shown.indexOf(active);
      const step = event.key === 'ArrowDown' ? 1 : -1;
      select(shown[(position + step + shown.length) % shown.length]);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      open(active);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') event.stopPropagation();
  });
  finder.addEventListener('click', (event) => { if (event.target === finder) finder.close(); });

  addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    if (modalOpen() || typing(event.target)) return;
    if (event.key === '/') {
      event.preventDefault();
      showFinder();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      location.href = brand.href;
    } else if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && !event.shiftKey && !scrolls(event.target)) {
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const neighbour = () => {
        let next = at + direction;
        while (ordered[next] && !isOpen(ordered[next])) next += direction;
        return ordered[next];
      };
      if (at < 0 || !neighbour()) return;
      event.preventDefault();
      // Choose again once the public list has arrived: a key pressed right after loading must not open a lesson
      // that is not public yet.
      publicPages.then(() => { const lesson = neighbour(); if (lesson) location.href = lesson.page; });
    }
  });
  publicPages.then((pages) => {
    if (!pages) return;
    for (const lesson of lessonsByRef.values()) if (!pages.has(pageKey(lesson.page))) unpublished.add(pageKey(lesson.page));
    for (const link of document.querySelectorAll('a.course-lesson:not(.course-map-link)[href], a.course-pager-link[href]')) {
      if (pages.has(pageKey(link.href))) continue;
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
      // No '준비 중' tag: an unpublished lesson is only greyed out (2026-12-06 user decision).
      link.classList.add('is-unpublished');
    }
  });
})();
