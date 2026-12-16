// The lesson owns its drawings and practical controls. This frame owns navigation and questions.
const lessonFrame = (() => {
  const lessonSteps = lesson.steps;
  // No prediction questions in any lesson (2026-11-29): every step shows its answered figure and text at once,
  // and practice opens without a question first.
  for (const step of lessonSteps) {
    delete step.predict;
    if (step.practice) delete step.practice.predict;
  }
  const bookmarks = lessonSteps.map((step, position) => step.bookmark ?? position + 1);
  const fragment = position => '#/' + slug + '/' + bookmarks[position];
  const slug = location.pathname.split('/').at(-1).replace(/\.html$/, '');
  const ref = location.pathname.split('/').slice(-2).join('/').replace(/\.html$/, '');
  const workspace = document.querySelector('.workspace');
  const figure = document.getElementById('figure');
  const description = document.getElementById('scene-desc');
  const heading = document.getElementById('step-title');
  const body = document.getElementById('body');
  const takeaway = document.getElementById('takeaway');
  const announcement = document.getElementById('announcement');
  const timeline = document.querySelector('.steps');
  const previous = document.getElementById('prev');
  const next = document.getElementById('next');
  const practice = workspace.querySelector('.hands-on');
  const terms = create('ul', '', 'lesson-terms');
  const code = create('ol', '', 'lesson-code');
  const questions = create('div', '', 'lesson-questions');
  const practiceQuestions = create('div', '', 'lesson-questions');
  const explanation = workspace.querySelector('.explanation');
  // Step guide (opt-in with `lesson.guide`): the step's role above its title, what changed since the previous
  // step under the body, the step's name under its number in the timeline, and the next step's name on Next.
  const guide = Boolean(lesson.guide);
  const role = guide ? create('p', '', 'step-role') : null;
  const changes = guide ? create('section', '', 'step-changes') : null;
  // Chips over the figure's top-left corner: the few values the lesson tracks, filled step by step (`chips`).
  const chips = guide ? create('div', '', 'step-chips') : null;
  let chipValues = {};
  // Guide timeline rail and the panel's step counter, keyboard hint and sliding text.
  const rail = guide ? create('div', '', 'step-rail') : null;
  const railFill = guide ? create('span', '', 'step-rail-fill') : null;
  rail?.append(railFill);
  const meta = guide ? create('div', '', 'step-meta') : null;
  const counter = guide ? create('span', '', 'step-counter') : null;
  const hint = guide ? create('p', '', 'step-hint') : null;
  let guideBody = null;
  let lastIndex = null;
  const scrollHint = create('div', '', 'lesson-review-more');
  scrollHint.hidden = true;
  scrollHint.setAttribute('aria-hidden', 'true');
  const hooks = typeof lessonHooks === 'undefined' ? {} : lessonHooks;
  const predictionKey = 'learning-subway:predict:' + ref;
  const reviewKey = 'learning-subway:review:' + ref;
  const predictions = read(predictionKey, {});
  const review = read(reviewKey, {});
  let index = -1;
  let practiceOpen = false;
  let prerequisite;

  function create(tag, text = '', className = '') {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function read(key, fallback, storage = 'sessionStorage') {
    try { return JSON.parse(window[storage].getItem(key)) ?? fallback; }
    catch { return fallback; }
  }

  function save(key, value, storage = 'sessionStorage') {
    try { window[storage].setItem(key, JSON.stringify(value)); }
    catch { /* Private browsing or disabled storage must not stop a lesson. */ }
    // The sidebar (course.js) redraws its check marks and counts at once, not only on the next page load.
    if (key === 'learning-subway:done') dispatchEvent(new Event('course:done'));
  }

  // A finished lesson says so beside the step count, with a reset button like the map's (2026-12-03). The map
  // then loses this station's check; reaching the last step again finishes it again.
  const finishedMark = create('span', '', 'lesson-done');
  function showFinished() {
    const done = read('learning-subway:done', [], 'localStorage');
    const finished = Array.isArray(done) && done.includes(ref);
    finishedMark.hidden = !finished;
    if (!finished) return finishedMark.replaceChildren();
    const undo = Object.assign(create('button', '초기화', 'lesson-undo'), {type: 'button'});
    undo.addEventListener('click', confirmUndo);
    finishedMark.replaceChildren(create('span', '완료', 'lesson-done-chip'), undo);
  }
  function confirmUndo() {
    const dialog = create('dialog', '', 'reset-dialog');
    const title = create('h2', '이 레슨 진도를 지울까요?');
    title.id = 'lesson-undo-title';
    dialog.setAttribute('aria-labelledby', title.id);
    const cancel = Object.assign(create('button', '취소'), {type: 'button'});
    const clear = Object.assign(create('button', '1개 지우기', 'danger'), {type: 'button'});
    const actions = create('div', '', 'reset-actions');
    actions.append(cancel, clear);
    dialog.append(title, create('p', '지도에서 이 역의 체크가 사라집니다. 마지막 단계에 다시 닿으면 다시 완료됩니다.'), actions);
    cancel.addEventListener('click', () => dialog.close());
    clear.addEventListener('click', () => {
      const done = read('learning-subway:done', [], 'localStorage');
      if (Array.isArray(done)) save('learning-subway:done', done.filter(item => item !== ref), 'localStorage');
      dialog.close();
      showFinished();
      document.getElementById('count').focus?.();
    });
    dialog.addEventListener('close', () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
    cancel.focus();
  }

  function questionCard(question, record, key, prediction, onAnswer, {label, showPrompt = !prediction} = {}) {
    const card = create('section');
    card.dataset.question = question.id ?? '';
    const selected = question.options[record.answer];
    if (prediction) card.append(create('h3', selected ? '내 예측' : '먼저 예측해 보세요'));
    else if (label) card.append(create('h3', label));
    const field = create('div', '', 'lesson-options');
    const feedback = create('div', '', 'lesson-feedback');
    if (showPrompt) card.append(create('p', question.prompt));
    feedback.setAttribute('role', 'status');
    feedback.tabIndex = -1;
    card.append(field, feedback);
    record.order ||= [0, 1, 2];
    if (!record.shuffled) {
      for (let i = record.order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [record.order[i], record.order[j]] = [record.order[j], record.order[i]];
      }
      record.shuffled = true;
      save(key, prediction ? predictions : review);
    }

    for (const position of record.order) {
      const option = question.options[position];
      const control = create('button', option.text, 'action');
      control.type = 'button';
      control.setAttribute('aria-pressed', String(position === record.answer));
      // Any choice can be picked again, right or wrong (frame spec, revised 2026-11-28).
      control.disabled = false;
      if (option.correct) control.dataset.correct = 'true';
      if (prediction && selected) {
        if (option.correct) {
          control.classList.add('lesson-prediction-answer');
          control.append(create('span', '정답', 'lesson-prediction-label'));
        } else if (position === record.answer) {
          control.append(create('span', '고른 답', 'lesson-prediction-label'));
        }
      }
      control.addEventListener('click', () => {
        if (position === record.answer) return;
        record.answer = position;
        save(key, prediction ? predictions : review);
        onAnswer(position);
      });
      field.append(control);
    }

    if (selected) {
      // The verdict and the button that takes the answer back share one line.
      const head = create('div', '', 'lesson-feedback-head');
      // A wrong quiz answer needs no verdict line: its explanation and the button to choose again say enough.
      const verdict = selected.correct ? '맞습니다' : prediction ? '예측과 다릅니다' : '';
      if (verdict) head.append(create('strong', verdict));
      feedback.append(head);
      feedback.append(create('p', selected.why));
      if (prediction || selected.correct) {
        const details = create('details');
        const explanations = create('ul');
        for (const position of record.order) {
          if (position === record.answer) continue;
          const option = question.options[position];
          const row = create('li');
          row.append(create('b', option.text), create('p', option.why));
          explanations.append(row);
        }
        details.append(create('summary', '다른 선택지 설명'), explanations);
        feedback.append(details);
      }
      // Any answer can be taken back: the question returns to its state before choosing (and, for a
      // prediction, the figure hides the result again).
      const again = create('button', '다시 고르기', 'action lesson-reset');
      again.type = 'button';
      again.addEventListener('click', () => {
        delete record.answer;
        record.shuffled = false;
        save(key, prediction ? predictions : review);
        onAnswer();
      });
      head.append(again);
    }
    return card;
  }

  function draw(definition, stepIndex) {
    figure.replaceChildren();
    figure.removeAttribute('class');
    if (definition.custom) {
      drawFigure(stepIndex, {hide: definition.hide ?? [], changed: definition.changed ?? []});
    } else if (definition.template) {
      const template = document.getElementById(definition.template);
      figure.append(template.content.querySelector('svg > g').cloneNode(true));
      for (const id of definition.changed ?? []) {
        for (const element of figure.querySelectorAll('[data-name="' + CSS.escape(id) + '"]')) {
          element.setAttribute('data-changed', '');
        }
      }
    } else {
      return window.drawLessonPart(figure, definition);
    }
    return [];
  }

  function reviewItems() {
    const own = lessonItems[ref];
    const items = lesson.review.own.map(id => ({item: own.find(item => item.id === id)}));
    if (lesson.review.prereq) {
      const fallback = own.find(item => item.id === lesson.review.fallback);
      items.push(prerequisite ? {item: prerequisite, label: '앞 레슨에서'} : {item: fallback});
    }
    return items;
  }

  function updateReviewScroll() {
    scrollHint.hidden = !workspace.classList.contains('lesson-review-open')
      || reviewScroll.scrollHeight - reviewScroll.scrollTop <= reviewScroll.clientHeight + 1;
  }

  function renderReview() {
    heading.textContent = '퀴즈';
    description.textContent = '퀴즈';
    figure.replaceChildren();
    workspace.classList.add('lesson-review-open');
    const done = read('learning-subway:done', [], 'localStorage');
    if (Array.isArray(done) && !done.includes(ref)) save('learning-subway:done', [...done, ref], 'localStorage');
    showFinished();

    function renderItem(container, item, label, focus) {
      const record = review[item.id] ||= {};
      const card = questionCard(item, record, reviewKey, false, answer => {
        renderItem(container, item, label, answer);
      }, {label});
      container.replaceChildren(card);
      if (focus !== undefined) {
        const button = card.querySelectorAll('button')[record.order.indexOf(focus)];
        (button.disabled ? card.querySelector('[role=status]') : button).focus();
      }
    }

    questions.replaceChildren(...reviewItems().map(({item, label}) => {
      // Each quiz question is numbered and set apart from the next (lesson-frame.css).
      const container = create('div', '', 'lesson-quiz-item');
      renderItem(container, item, label);
      return container;
    }));
  }

  // Legacy lessons stop on a completed still. Guide 5.7 lessons can instead pause mid-hop.
  // Under reduced motion both start on the completed still.
  const continuous = figure?.dataset.flowMode === 'continuous';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = Boolean(lesson.motion) && !still.matches;
  const toggle = lesson.motion && document.querySelector('.view-controls')
    ? Object.assign(create('button', '', 'lesson-play'), {type: 'button'}) : null;
  const motionOn = () => Boolean(toggle) && lessonSteps[index] && !practiceOpen;
  function syncMotion() {
    if (!toggle) return;
    const translate = window.courseI18n?.translate ?? (text => text);
    const pause = continuous ? '일시정지' : '중지';
    const icon = create('span', playing ? (continuous ? '' : '❚❚') : '▶', 'lesson-play-icon');
    if (continuous) icon.setAttribute('aria-hidden', 'true');
    toggle.replaceChildren(icon, create('span', playing ? pause : '재생', 'lesson-play-text'));
    toggle.setAttribute('aria-pressed', String(playing));
    const title = playing ? (continuous ? '일시정지 (스페이스바)' : '멈춤 (스페이스바)') : '재생 (스페이스바)';
    toggle.title = translate(title);
    toggle.hidden = !lessonSteps[index];
    if (playing && motionOn()) window.IsoScene?.play(figure);
    else window.IsoScene?.stop();
  }
  function setPlaying(on) {
    playing = on;
    syncMotion();
  }
  if (toggle) {
    if (continuous) {
      toggle.classList.add('is-continuous');
      toggle.setAttribute('aria-pressed', String(playing));
      toggle.setAttribute('aria-keyshortcuts', 'Space');
      still.addEventListener('change', () => { if (still.matches) setPlaying(false); });
    }
    document.querySelector('.view-controls').append(toggle);
    toggle.onclick = () => setPlaying(!playing);
    document.addEventListener('keydown', event => {
      if (event.key !== ' ' || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      // A focused button, field or choice keeps the space bar for itself.
      if (event.target.closest?.('button, a, input, textarea, select, summary, [contenteditable], [role="dialog"], dialog')) return;
      if (!motionOn()) return;
      event.preventDefault();
      if (!continuous || !event.repeat) setPlaying(!playing);
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) syncMotion(); });
  }

  function renderFigure(step, waiting) {
    const definition = waiting ? step.predict.before : step.figure;
    const drawn = draw(definition, index);
    if (lesson.motion && definition.custom) syncMotion();
    const captions = waiting
      ? [step.predict.prompt, ' ', step.predict.before.description]
      : [...drawn, ...(drawn.length && step.description ? ['. '] : []), step.description];
    description.replaceChildren(...captions.filter(Boolean).map(text => document.createTextNode(text)));
  }

  function renderBody(step, waiting) {
    body.replaceChildren();
    if (waiting) return;
    if (!step.links?.length) {
      body.textContent = step.body;
      return;
    }
    const translate = window.courseI18n?.translate ?? (text => text);
    let rest = translate(step.body);
    for (const link of step.links) {
      const text = translate(link.label);
      const start = rest.indexOf(text);
      if (start < 0) continue;
      const anchor = create('a', text);
      anchor.href = link.href;
      body.append(rest.slice(0, start), anchor);
      rest = rest.slice(start + text.length);
    }
    body.append(rest);
  }

  // Text goes in as separate Korean text nodes ('다음', the step label), so the page translator swaps each one.
  function syncNext() {
    if (!guide) return;
    const following = lessonSteps[index + 1];
    if (!lessonSteps[index]) return;
    if (!following) { next.replaceChildren(create('span', '마지막 단계')); return; }
    next.replaceChildren(create('span', '다음'), ': ', create('span', following.label), ' →');
  }

  // On the quiz the figure is hidden, so the timeline moves under the whole workspace to stay in reach.
  function placeTimeline() {
    const bar = timeline.closest('.timeline'), canvas = document.querySelector('.course-canvas.has-timeline');
    if (!bar || !canvas) return;
    const onStep = Boolean(lessonSteps[index]);
    if (!onStep && bar.parentElement === canvas) workspace.after(bar);
    else if (onStep && bar.parentElement !== canvas) canvas.append(bar);
  }

  function renderChips(step, waiting) {
    const list = (waiting ? step?.predict?.before?.chips : null) ?? step?.chips ?? [];
    chips.hidden = !list.length;
    const before = chipValues;
    chipValues = {};
    chips.replaceChildren(...list.map(([name, value], position) => {
      const chip = create('div', '', 'step-chip');
      chip.append(create('span', name, 'step-chip-name'), create('span', value, 'step-chip-value'));
      chipValues[position] = value;
      if (before[position] !== undefined && before[position] !== value) chip.classList.add('is-changed');
      return chip;
    }));
  }

  function renderGuide(step, waiting) {
    if (!guide) return;
    renderChips(step, waiting);
    role.hidden = !step?.role;
    role.textContent = step?.role ?? '';
    // The 'what changed' list is no longer shown (2026-11-29): the chips over the figure, the transition and its
    // floor highlight, and the step text already show it.
    const list = [];
    changes.hidden = !list.length;
    changes.replaceChildren();
    if (!list.length) return;
    const items = create('ul');
    for (const change of list) {
      // A change starts with its mark: '+' added, '~' changed, '=' kept the same.
      const mark = /^[+~=]/.test(change) ? change[0] : '';
      const item = create('li');
      if (mark) item.dataset.mark = mark;
      // The mark is written as a word, not a symbol: '+' new, '~' changed, '=' the same.
      const word = {'+': '추가', '~': '바뀜', '=': '그대로'}[mark] ?? '';
      item.append(create('span', word, 'step-change-mark'), create('span', change.slice(mark ? 1 : 0).trim()));
      items.append(item);
    }
    changes.append(create('h3', '달라진 것'), items);
  }

  function refreshPart() {
    const step = lessonSteps[index];
    if (!step || practiceOpen) return;
    const waiting = step.predict && predictions[index]?.answer === undefined;
    if ((waiting ? step.predict.before : step.figure).part) renderFigure(step, waiting);
    if (step.links?.length) renderBody(step, waiting);
  }

  function render() {
    const step = lessonSteps[index];
    const record = step?.predict ? predictions[index] ||= {} : null;
    const waiting = record && record.answer === undefined;
    reviewScroll.scrollTop = 0;
    document.getElementById('count').textContent = step ? (index + 1) + '단계 / ' + lessonSteps.length : '퀴즈';
    previous.disabled = index === 0;
    if (index === lessonSteps.length - 1) {
      // Reaching the last step completes the lesson (this used to happen on the quiz screen).
      const done = read('learning-subway:done', [], 'localStorage');
      if (Array.isArray(done) && !done.includes(ref)) save('learning-subway:done', [...done, ref], 'localStorage');
    }
    showFinished();
    next.disabled = !step || index === lessonSteps.length - 1;
    workspace.classList.toggle('lesson-review-open', !step);
    reviewScroll.tabIndex = step ? -1 : 0;
    scrollHint.hidden = true;
    for (const [position, button] of buttons.entries()) {
      if (index === position) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      // Guide timeline: steps already passed are filled, and the line fills up to the current one.
      button.parentElement.classList.toggle('is-done', guide && position < index);
      button.parentElement.classList.toggle('is-current', guide && position === index);
    }
    if (guide) {
      railFill.style.width = (100 * index / Math.max(1, lessonSteps.length - 1)).toFixed(3) + '%';
      counter.textContent = step ? (index + 1) + ' / ' + lessonSteps.length + '단계' : '';
      meta.hidden = !step;
      placeTimeline();
      next.hidden = !step;
      hint.hidden = !step;
      // The step's text slides in from the side it comes from.
      // A page without the course shell (docs/samples) has no body to slide.
      if (guideBody && lastIndex !== null && lastIndex !== index) {
        guideBody.style.setProperty('--slide', (index > lastIndex ? 28 : -28) + 'px');
        guideBody.classList.remove('is-in');
        void guideBody.offsetWidth;
        guideBody.classList.add('is-in');
      }
      lastIndex = index;
    }
    body.hidden = takeaway.parentElement.hidden = !step || Boolean(waiting);
    terms.replaceChildren();
    code.replaceChildren();
    questions.replaceChildren();
    syncNext();
    if (!step) {
      renderGuide(null, false);
      syncMotion();
      return renderReview();
    }

    heading.textContent = waiting ? step.predict.prompt : step.title;
    renderBody(step, waiting);
    renderGuide(step, waiting);
    takeaway.textContent = waiting ? '' : step.takeaway;
    renderFigure(step, waiting);

    if (step.predict) questions.append(questionCard(step.predict, record, predictionKey, true, () => {
      render();
      heading.setAttribute('tabindex', '-1');
      heading.focus();
      workspace.dispatchEvent(new Event('lesson-frame-change'));
    }));
    // The program is the step's input, so it shows before the answer too. Only before.code: null hides it (3.8 #7).
    const example = waiting && step.predict.before.code !== undefined ? step.predict.before.code : step.code;
    if (example) {
      code.append(...example.lines.map((line, position) => {
        const item = create('li', line);
        if (position + 1 === example.current) item.setAttribute('aria-current', 'step');
        return item;
      }));
    }
    if (waiting) return;
    for (const term of lesson.terms.filter(term => term.step === index + 1)) {
      const item = create('li');
      item.append(create('b', term.term), ' — ', create('span', term.meaning));
      terms.append(item);
    }
  }

  function setPractice(open) {
    if (practiceOpen === open) return;
    practiceOpen = open;
    const step = lessonSteps[index];
    const record = predictions['practice-' + index] ||= {};
    const ready = open && (!step.practice?.predict || record.answer !== undefined);
    hooks.onPractice?.(ready);
    practice?.classList.toggle('lesson-practice-locked', open && !ready);
    workspace.classList.toggle('lesson-practice-visible', open && ready);
    if (!open) return;
    practice.prepend(practiceQuestions);
    if (!step.practice?.predict) return practiceQuestions.replaceChildren();
    practiceQuestions.replaceChildren(questionCard(step.practice.predict, record, predictionKey, true, () => {
      practiceOpen = false;
      setPractice(true);
    }, {showPrompt: true}));
  }

  function move(position, push = false) {
    // The last step is the end of the lesson (the quiz screen was removed for every lesson, 2026-11-29).
    if (position === index || position < 0 || position > lessonSteps.length - 1) return;
    if (practiceOpen) setPractice(false);
    index = position;
    if (push) history.pushState(null, '', fragment(index));
    hooks.onStep?.(index);
    render();
    announcement.textContent = heading.textContent;
    workspace.dispatchEvent(new Event('lesson-frame-change'));
  }

  function fromLocation() {
    const match = /^#\/([\w-]+)\/(\d+)$/.exec(location.hash);
    const position = match?.[1] === slug ? bookmarks.indexOf(Number(match[2])) : -1;
    return Math.max(0, position);
  }

  const buttons = lessonSteps.map(({label}, position) => {
    const item = create('li');
    const button = create('button');
    button.type = 'button';
    // Only the number shows, so a narrow timeline never breaks a title. The title stays in the name and tooltip,
    // and the count beside the heading says where the learner is.
    button.append(create('span', String(position + 1), 'step-number'));
    // With the step guide, the short label shows under the number (labels are a few words by rule).
    if (guide) button.append(create('span', label, 'step-name'));
    button.setAttribute('aria-label', (position + 1) + '단계: ' + label);
    button.title = button.getAttribute('aria-label');
    button.addEventListener('click', () => move(position, true));
    item.append(button);
    timeline.append(item);
    return button;
  });
  let reviewScroll = explanation;
  addEventListener('DOMContentLoaded', () => {
    reviewScroll = explanation.querySelector('.course-explanation-body') || explanation;
    // The motion button stands on its own, left of the zoom controls (they are about the view, it is about time).
    // With the step guide it sits in the figure's top-right corner instead, with the lesson's replay button.
    if (toggle && guide) {
      const tools = create('div', '', 'stage-tools');
      tools.append(toggle);
      document.querySelector('.stage')?.append(tools);
    } else if (toggle) document.querySelector('.view-controls')?.before(toggle);
    heading.after(questions);
    body.before(code);
    if (guide) {
      meta.append(counter, role);
      heading.before(meta);
      takeaway.parentElement.before(changes);
      timeline.classList.add('has-step-names');
      timeline.before(rail);
      document.querySelector('.stage')?.append(chips);
      // The timeline sits under the figure, as wide as it; Back and Next move to the foot of the step panel,
      // with the keyboard hint under them (as in the reference course).
      const bar = timeline.closest('.timeline');
      const canvas = document.querySelector('.course-canvas');
      const nav = document.querySelector('.navigation');
      bar?.style.setProperty('--n', lessonSteps.length);
      if (bar && canvas) {
        canvas.classList.add('has-timeline');
        canvas.append(bar);
        bar.classList.add('is-guide');
      }
      if (nav) {
        explanation.classList.add('guide-on');
        explanation.append(nav);
        const key = text => create('kbd', text);
        // Each key and its meaning stay together; the line breaks only between them.
        const item = (keys, meaning) => {
          const group = create('span', '', 'step-hint-item');
          keys.forEach((name, i) => group.append(i ? ' ' : '', key(name)));
          group.append(' ', create('span', meaning));
          return group;
        };
        const items = [item(['↑', '↓'], '레슨'), item(['←', '→'], '단계')];
        if (lesson.replay) items.push(item(['R'], '새로고침'));
        if (lesson.motion) items.push(item(['Space'], continuous ? '재생/일시정지' : '재생/중지'));
        items.push(item(['Esc'], '홈'));
        items.forEach((group, i) => hint.append(i ? ' · ' : '', group));
        explanation.append(hint);
        nav.querySelector('#prev').textContent = '← 뒤로';
      }
      guideBody = explanation.querySelector('.course-explanation-body');
      placeTimeline();
      syncNext();
    }
    explanation.append(scrollHint);
    reviewScroll.addEventListener('scroll', updateReviewScroll);
    const reviewSize = new ResizeObserver(updateReviewScroll);
    reviewSize.observe(reviewScroll);
    reviewSize.observe(questions);
    if (workspace.classList.contains('lesson-review-open')) reviewScroll.tabIndex = 0;
    refreshPart();
  });
  addEventListener('course:lang', refreshPart);

  document.getElementById('count')?.before(finishedMark);
  body.after(terms);
  practice?.prepend(practiceQuestions);
  previous.addEventListener('click', () => move(index - 1, true));
  next.addEventListener('click', () => move(index + 1, true));
  for (const event of ['popstate', 'hashchange']) window.addEventListener(event, () => move(fromLocation()));
  window.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest?.('input, textarea, select, [contenteditable], [role="dialog"], dialog')) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(index + (event.key === 'ArrowRight' ? 1 : -1), true);
  });
  const url = document.querySelector('meta[name="lesson-prereq-items"]')?.content;
  if (url && lesson.review?.prereq) {
    const script = document.createElement('script');
    script.src = url;
    script.addEventListener('load', () => {
      const earlier = lesson.review.prereq;
      prerequisite = lessonItems[earlier.ref]?.find(item => item.id === earlier.id && item.novel);
      if (prerequisite) window.courseI18n?.register(lessonItemsText[earlier.ref]);
    });
    document.head.append(script);
  }

  const initial = fromLocation();
  history.replaceState(null, '', fragment(initial));
  move(initial);
  return {
    setPractice,
    get canPractice() {
      const step = lessonSteps[index];
      return Boolean(step?.practice && (!step.predict || predictions[index]?.answer !== undefined));
    }
  };
})();

function startCoursePractice() {
  lessonFrame.setPractice(true);
}
