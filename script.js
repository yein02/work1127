(function () {
  'use strict';
  document.documentElement.classList.add('js');

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function store(key, val) {
    try { if (val === undefined) return JSON.parse(localStorage.getItem(key)); localStorage.setItem(key, JSON.stringify(val)); } catch (e) { return null; }
  }

  /* ---------- 스크롤: 진행바 / 네비 활성 / 맨 위로 ---------- */
  const bar = $('#progressBar'), toTop = $('#toTop');
  const sections = ['video', 'purpose', 'principles', 'practice', 'assessment', 'checklist', 'quiz'].map(id => document.getElementById(id));
  const links = $$('#navLinks a');
  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    toTop.classList.toggle('show', h.scrollTop > 600);
    let cur = '';
    sections.forEach(s => { if (s && s.getBoundingClientRect().top < window.innerHeight * 0.35) cur = s.id; });
    links.forEach(a => a.classList.toggle('active', a.dataset.sec === cur));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  onScroll();

  /* ---------- 등장 애니메이션 ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.reveal').forEach((e, i) => { e.style.transitionDelay = (i % 5) * 60 + 'ms'; io.observe(e); });
  } else {
    $$('.reveal').forEach(e => e.classList.add('in'));
  }

  /* ---------- 카드 기울기 효과 ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    $$('.tilt').forEach(c => {
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = 'perspective(700px) rotateX(' + (-y * 6) + 'deg) rotateY(' + (x * 8) + 'deg) translateY(-4px)';
      });
      c.addEventListener('mouseleave', () => { c.style.transform = ''; });
    });
  }

  /* ---------- 영상: 속도 / 단축키 ---------- */
  const vid = $('#guideVideo');
  if (vid) {
    $$('.rate button').forEach(b => b.addEventListener('click', () => {
      vid.playbackRate = parseFloat(b.dataset.rate);
      $$('.rate button').forEach(x => x.classList.toggle('on', x === b));
    }));
    document.addEventListener('keydown', e => {
      const t = e.target.tagName;
      if (t === 'INPUT' || t === 'TEXTAREA' || t === 'BUTTON' || t === 'VIDEO') return;
      const r = vid.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return; // 영상이 화면에 보일 때만
      if (e.code === 'Space') { e.preventDefault(); vid.paused ? vid.play() : vid.pause(); }
      else if (e.key === 'ArrowRight') vid.currentTime = Math.min(vid.duration || 0, vid.currentTime + 5);
      else if (e.key === 'ArrowLeft') vid.currentTime = Math.max(0, vid.currentTime - 5);
      else if (e.key === 'f' || e.key === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else if (vid.requestFullscreen) vid.requestFullscreen(); }
    });
  }

  /* ---------- 02 5대 원칙 탭 ---------- */
  const PRINCIPLES = [
    { n: '학문적 진실성', m: '교육 목적과 원칙에 따라 AI를 활용하며 학습 전 과정에서 윤리 기준을 준수합니다.', s: ['학문적 윤리 준수', '인용 및 출처 표기'] },
    { n: '인간 중심성과 책임성', m: '인간의 가치를 존중하는 범위에서 활용하며 최종 결정 권한과 책임은 사용자에게 있습니다.', s: ['결과에 대한 책임', '상호합의적 활용', '인간 중심 결정'] },
    { n: '투명성과 신뢰성', m: 'AI 사용 사실과 과정을 투명하게 공개하고, 결과의 사실을 검증하여 정확성을 유지합니다.', s: ['사용 사실 공개', '사용 과정 공개', '정보 검증 의무'] },
    { n: '공정성', m: '개인과 집단의 특성과 배경에 따른 차별 없이 모든 사용자가 공정하게 사용합니다.', s: ['형평성과 비차별 원칙', '포용성'] },
    { n: '정보 보호 및 보안', m: '입력 정보의 보안 원칙을 이해하고 개인·집단의 정보 보호와 안전성을 고려합니다.', s: ['개인정보 및 보안', '안전성'] }
  ];
  const prTabs = $('#prTabs'), prPanel = $('#prPanel');
  let subNo = 0;
  PRINCIPLES.forEach(p => { p.start = subNo + 1; subNo += p.s.length; });
  function showPrinciple(i) {
    $$('.pr-tab', prTabs).forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false'));
    const p = PRINCIPLES[i];
    prPanel.innerHTML = '';
    prPanel.appendChild(el('h3', '', '<i class="dot"></i>' + p.n));
    prPanel.appendChild(el('p', 'meaning', p.m));
    const list = el('div', 'sub-list');
    p.s.forEach((t, k) => list.appendChild(el('div', 'sub-item', '<b>' + (p.start + k) + '</b>' + t)));
    prPanel.appendChild(list);
    prPanel.style.animation = 'none'; void prPanel.offsetWidth; prPanel.style.animation = '';
  }
  PRINCIPLES.forEach((p, i) => {
    const b = el('button', 'pr-tab', '<span>' + (i + 1) + '</span>' + p.n);
    b.type = 'button'; b.setAttribute('role', 'tab');
    b.addEventListener('click', () => showPrinciple(i));
    prTabs.appendChild(b);
  });
  showPrinciple(0);

  /* ---------- 03-1 활용 방침 3유형 ---------- */
  const POLICIES = [
    { n: '사용 금지', c: 'var(--red)', ic: '⛔', pts: ['수업 활동, 과제, 시험 등 학습 전 과정에서 <strong>AI 사용 전면 금지</strong>', 'AI를 사용할 경우 <strong>부정행위</strong>로 간주됩니다.'], v: '사용하면 부정행위' },
    { n: '제한적 사용', c: 'var(--amber)', ic: '⚠️', pts: ['교수자가 사전 승인한 도구 · 수업 활동 · 과제에서만 사용 가능', '사용 시 <strong>사용 목적 · 이유 · 사용 부분 명시 및 출처 표기</strong> 필수'], v: '승인 범위 안에서만, 반드시 명시' },
    { n: '사용 허용', c: 'var(--green)', ic: '✅', pts: ['수업 · 과제 수행 시 제약 없이 AI 사용 가능', '단, <strong>검토 · 수정 없이 그대로 제출하면 부정행위</strong>가 될 수 있고 출처 표기는 필수'], v: '자유롭게 쓰되, 검토·수정·출처 표기' }
  ];
  const seg = $('#policySeg'), polCard = $('#policyCard');
  function showPolicy(i) {
    $$('button', seg).forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false'));
    const p = POLICIES[i];
    polCard.innerHTML = '<h4><span style="color:' + p.c + '">' + p.ic + '</span>' + p.n + '</h4><ul>' +
      p.pts.map(t => '<li>' + t + '</li>').join('') + '</ul><span class="verdict" style="background:' + p.c + '">' + p.v + '</span>';
    polCard.style.animation = 'none'; void polCard.offsetWidth; polCard.style.animation = '';
  }
  POLICIES.forEach((p, i) => {
    const b = el('button', '', p.ic + ' ' + p.n);
    b.type = 'button'; b.setAttribute('role', 'tab');
    b.addEventListener('click', () => showPolicy(i));
    seg.appendChild(b);
  });
  showPolicy(0);

  /* ---------- 부정행위 6가지 플립 카드 ---------- */
  const MIS = [
    ['허용되지 않은 과목에서 AI를 사용한 경우', '지침 위반'],
    ['교수자가 금지한 방식의 AI 활용이 확인된 경우', '지침 위반'],
    ['AI 생성물 제출 시 사용 사실을 공개하지 않은 경우', '명시 의무 위반'],
    ['AI 생성물을 가공 없이 그대로 붙여 활용한 경우', '표절'],
    ['AI 생성물의 인용 · 출처를 표기하지 않고 사용한 경우', '표절'],
    ['타인의 AI 생성물을 무단으로 공유한 경우', '무단 공유']
  ];
  const flipGrid = $('#flipGrid');
  MIS.forEach((m, i) => {
    const f = el('button', 'flip',
      '<div class="flip-in"><div class="flip-f">' + (i + 1) + '. ' + m[0] + '</div><div class="flip-b"><small>이 경우는…</small><strong>' + m[1] + '</strong></div></div>');
    f.type = 'button';
    f.setAttribute('aria-label', m[0] + ' — 눌러서 유형 확인');
    f.addEventListener('click', () => f.classList.toggle('on'));
    flipGrid.appendChild(f);
  });

  /* ---------- 입력해도 될까? 게임 ---------- */
  const GAME = [
    ['내 이름 · 연락처 · 주소', false, '개인정보(이름, 연락처, 주소 등)는 절대 입력하면 안 돼요.'],
    ['내 학번과 소속', false, '학번(교번)과 소속도 입력 금지 개인정보예요.'],
    ['교수님이 공개하지 않은 시험 문제', false, '과제 · 시험 문제 · 교수자 피드백 등 비공개 수업 정보는 입력 금지예요.'],
    ['교수님이 허용한 범위 안에서, 공개된 일반 개념에 대한 질문', true, '허용된 범위에서 개인정보 · 비공개 자료 없이 일반 개념을 묻는 건 괜찮아요. 결과는 꼭 1차 자료로 검증하세요!'],
    ['아직 발표되지 않은 연구 자료', false, '미발표 연구 · 학생 기록 같은 비공개 · 기밀 자료는 입력하면 안 돼요.'],
    ['내가 직접 쓴 글의 문장 교정(교수자가 허용한 과제, 개인정보 제거)', true, '허용된 과제에서 개인정보를 제거하고 문장 교정에 쓰는 건 가능해요. 사용 사실과 출처 표기는 잊지 마세요.']
  ];
  let gi = 0, gScore = 0, gLocked = false;
  const gItem = $('#gameItem'), gFb = $('#gameFb'), gScoreEl = $('#gameScore'), gYes = $('#gameYes'), gNo = $('#gameNo');
  function gameRender() {
    gLocked = false; gFb.textContent = ''; gFb.className = 'game-fb';
    gYes.disabled = gNo.disabled = false;
    gScoreEl.textContent = gScore + ' / ' + GAME.length;
    if (gi >= GAME.length) {
      gItem.textContent = '🎉 완료! ' + gScore + ' / ' + GAME.length + ' 정답';
      gYes.disabled = gNo.disabled = true;
      gFb.textContent = gScore === GAME.length ? '완벽해요! 입력 전에 항상 한 번 더 생각하는 습관을 유지하세요.' : '틀린 항목은 위 설명을 다시 읽어 보세요. 다시 하기를 눌러 도전!';
      return;
    }
    gItem.textContent = (gi + 1) + '. ' + GAME[gi][0];
    gItem.style.animation = 'none'; void gItem.offsetWidth; gItem.style.animation = '';
  }
  function gameAnswer(v) {
    if (gLocked || gi >= GAME.length) return;
    gLocked = true;
    const ok = GAME[gi][1] === v;
    if (ok) gScore++; else { gItem.classList.add('shake'); setTimeout(() => gItem.classList.remove('shake'), 400); }
    gFb.className = 'game-fb ' + (ok ? 'good' : 'bad');
    gFb.textContent = (ok ? '⭕ 정답! ' : '❌ 아쉬워요. ') + GAME[gi][2];
    gScoreEl.textContent = gScore + ' / ' + GAME.length;
    gYes.disabled = gNo.disabled = true;
    setTimeout(() => { gi++; gameRender(); }, ok ? 1700 : 2600);
  }
  gYes.addEventListener('click', () => gameAnswer(true));
  gNo.addEventListener('click', () => gameAnswer(false));
  $('#gameReset').addEventListener('click', () => { gi = 0; gScore = 0; gameRender(); });
  gameRender();

  /* ---------- 04 오용 5가지 징후 ---------- */
  const SIGNS = [
    ['① 어휘 및 문체', '학습자 수준에 맞지 않는 어휘, 평소와 다른 장황·과장된 문체, 구두 활동과의 문체 차이'],
    ['② 표현의 일관성', '1인칭과 3인칭 시점 혼재, 부분 수정으로 한 작업물 안에서 언어 스타일이 일관되지 못함'],
    ['③ 인용 및 출처 표기', '직접 인용 · 참고문헌 누락, 또는 AI가 만든 검색할 수 없는 허위 참고문헌 포함'],
    ['④ 내용 부족', '특정 시점 이후 사건 누락, 필수 그래프 · 표 누락, 개인 경험 없는 추상적 · 일반론적 서술'],
    ['⑤ 맥락 및 구조', '서론-본론-결론의 비정상적 반복, 비약적 주장, AI 한계 고지 · 경고성 문구가 수정되지 않고 남아 있음']
  ];
  const signsBox = $('#signs'), signRes = $('#signResult');
  function signUpdate() {
    const n = $$('.sign.on', signsBox).length;
    signRes.textContent = n === 0
      ? '체크한 징후가 없어요. 그래도 제출 전에 한 번 더 훑어보세요. (단독 징후만으로 부정행위를 단정하지는 않아요)'
      : n + '개 징후가 보여요. 제출 전에 직접 다시 쓰고, 출처를 확인하고, AI 사용 사실을 명시하세요.';
  }
  SIGNS.forEach(s => {
    const b = el('button', 'sign', '<b>' + s[0] + '</b><span>' + s[1] + '</span>');
    b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => { const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on); signUpdate(); });
    signsBox.appendChild(b);
  });
  signUpdate();

  /* ---------- 위반 등급 ---------- */
  const LEVELS = [
    ['주의 (Minor)', 'var(--amber)', '단순 출처 표기 누락, 허용 범위를 경미하게 초과한 보조 도구 활용', '해당 과제 감점 및 재제출 권고'],
    ['경고 (Moderate)', 'var(--orange)', 'AI 생성 내용을 자신의 창작물로 제시하는 기만(표절), 사실 왜곡 검증 미흡', '해당 과제 0점 처리 및 윤리 교육 이수'],
    ['중결함 (Severe)', 'var(--red)', '시험 중 실시간 AI 답변 복사, 과제 대리 작성(전체 생성), 고의적 도용', '해당 과목 F 학점 부여 등']
  ];
  const levelBox = $('#levels');
  LEVELS.forEach((l, i) => {
    const b = el('button', 'level' + (i === 0 ? ' on' : ''), '<h4><i class="dot" style="background:' + l[1] + '"></i>' + l[0] + '</h4><p>' + l[2] + '</p><p class="act" style="color:' + l[1] + '">조치 예시: ' + l[3] + '</p>');
    b.type = 'button';
    b.addEventListener('click', () => { $$('.level', levelBox).forEach(x => x.classList.remove('on')); b.classList.add('on'); });
    levelBox.appendChild(b);
  });

  /* ---------- 05 체크리스트 ---------- */
  const CHK = [
    ['준비', '강의계획서 및 공지 사항 등에 명시된 AI 활용 방침을 확인했는가?'],
    ['활동', '학문 목적과 진실성을 위해 교수자 지침에 따라 윤리적으로 활용했는가?'],
    ['', '학습 목표 달성을 위한 보조도구로 학습 목적 범위 내에서 신중히 활용했는가?'],
    ['', 'AI 활용 산출물에 대해 교수자가 지정한 인용 및 출처 표기 방법에 따라 표기했는가?'],
    ['', 'AI 생성물을 가공하지 않고 그대로 사용하는 경우 표절에 해당할 수 있음을 인지했는가?'],
    ['', 'AI 생성물의 출처를 밝히지 않고 사용하는 경우 표절에 해당할 수 있음을 인지했는가?'],
    ['', 'AI 생성물에 대해 사실 여부를 검증하는 절차를 거쳤는가?'],
    ['', 'AI를 활용함으로써 발생하는 모든 문제에 대한 책임은 본인에게 있음을 인지했는가?'],
    ['', 'AI 생성물이 성별 · 인종 · 사회적 배경 등에 따른 차별적 표현을 쓰지 않는지 검토했는가?'],
    ['', '개인정보 및 민감 · 기밀 정보 입력에 관한 유의사항을 인지했는가?'],
    ['', '대학에서 공식 승인하고 교수자가 허용한 AI 도구를 활용했는가?'],
    ['', 'AI에 대한 과도한 의존 및 오남용에 유의했는가?'],
    ['', 'AI를 학습에 활용했을 때의 장점 및 한계에 대해 인지했는가?'],
    ['평가', '평가에서 AI 활용이 허용된 경우, AI 활용 관련 부정행위 기준을 확인하였는가?']
  ];
  const KEY = 'ai-ethics-checklist-v1';
  let answers = store(KEY);
  if (!Array.isArray(answers) || answers.length !== CHK.length) answers = CHK.map(() => null);
  const list = $('#chkList'), ringFg = $('#ringFg'), ringNum = $('#ringNum'), chkMsg = $('#chkMsg'), copied = $('#chkCopied');
  const CIRC = 2 * Math.PI * 52;
  ringFg.style.strokeDasharray = CIRC; ringFg.style.strokeDashoffset = CIRC;
  function chkRender() {
    const done = answers.filter(a => a !== null).length;
    const yes = answers.filter(a => a === 'y').length;
    ringNum.textContent = done;
    ringFg.style.strokeDashoffset = CIRC * (1 - done / CHK.length);
    if (done === 0) chkMsg.textContent = '항목을 하나씩 체크해 보세요.';
    else if (done < CHK.length) chkMsg.textContent = (CHK.length - done) + '개 항목이 남았어요.';
    else chkMsg.textContent = yes === CHK.length ? '🎉 모든 항목을 확인했어요! 제출해도 좋아요.' : '완료! [해당 없음]으로 표시한 ' + (CHK.length - yes) + '개 항목이 정말 해당 없는지 한 번 더 확인하세요.';
    $$('.chk-item', list).forEach((li, i) => {
      const [y, n] = $$('button', li);
      y.className = answers[i] === 'y' ? 'sel-y' : ''; n.className = answers[i] === 'n' ? 'sel-n' : '';
      y.setAttribute('aria-pressed', answers[i] === 'y'); n.setAttribute('aria-pressed', answers[i] === 'n');
    });
    store(KEY, answers);
  }
  CHK.forEach((c, i) => {
    const li = el('li', 'chk-item', '<div class="chk-q"><em>' + (c[0] ? '[' + c[0] + '] ' : '') + (i + 1) + '.</em> ' + c[1] + '</div><div class="chk-opts"><button type="button">확인</button><button type="button">해당 없음</button></div>');
    const [y, n] = $$('button', li);
    y.addEventListener('click', () => { answers[i] = answers[i] === 'y' ? null : 'y'; chkRender(); });
    n.addEventListener('click', () => { answers[i] = answers[i] === 'n' ? null : 'n'; chkRender(); });
    list.appendChild(li);
  });
  $('#chkReset').addEventListener('click', () => { answers = CHK.map(() => null); copied.textContent = ''; chkRender(); });
  $('#chkCopy').addEventListener('click', () => {
    const txt = '[AI 활용 윤리 자가 체크리스트]\n' + CHK.map((c, i) => (i + 1) + '. ' + c[1] + ' → ' + (answers[i] === 'y' ? '확인' : answers[i] === 'n' ? '해당 없음' : '미선택')).join('\n');
    const ok = () => { copied.textContent = '클립보드에 복사했어요.'; };
    const fail = () => { copied.textContent = '복사에 실패했어요. 브라우저 권한을 확인해 주세요.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fail); else fail();
  });
  chkRender();

  /* ---------- 퀴즈 ---------- */
  const QUIZ = [
    { q: '수업에서 AI 활용 가능 여부가 불분명할 때 가장 알맞은 행동은?', o: ['일단 사용하고 나중에 말한다', '사전에 교수자에게 확인하고 동의를 받는다', '다른 학생이 쓰면 따라 쓴다', '사용 사실만 숨기면 괜찮다'], a: 1, e: '불분명하면 반드시 사전에 교수자에게 확인하고 동의를 받아야 해요.' },
    { q: 'AI 생성물을 가공 없이 그대로 붙여 제출하고 출처도 밝히지 않았다면?', o: ['표절에 해당할 수 있다', '문제 없다', '출처만 없으면 괜찮다', '글자 수가 충분하면 괜찮다'], a: 0, e: '가공 없는 복사 제출과 출처 미표기는 대표적인 표절 사례예요.' },
    { q: 'AI가 알려준 정보는 어떻게 다뤄야 할까?', o: ['1차 자료이므로 그대로 인용', '2차 자료로 보고 1차 문헌과 대조 검증', '길면 신뢰할 수 있다', '교수님이 모를 테니 괜찮다'], a: 1, e: 'AI 정보는 환각 · 편향이 있을 수 있어 2차 자료로 간주하고 1차 출처로 검증해야 해요.' },
    { q: 'AI 탐지 도구 결과에 대한 설명으로 맞는 것은?', o: ['탐지 결과만으로 바로 징계할 수 있다', '참고자료일 뿐 결정적 증거로 인정되지 않으며 소명 기회가 보장된다', '탐지 도구는 100% 정확하다', '학생은 소명할 수 없다'], a: 1, e: '정확도 · 신뢰도 한계로 징계의 결정적 증거가 되지 못하고, 충분한 소명 기회가 보장돼요.' },
    { q: 'AI에 입력하면 안 되는 정보가 아닌 것은?', o: ['학번', '비공개 시험 문제', '미발표 연구 자료', '개인정보가 없는 일반 개념 질문(허용 범위 내)'], a: 3, e: '개인정보와 비공개 수업 · 연구 자료는 금지, 허용 범위 안의 일반 개념 질문은 가능해요.' }
  ];
  const qBox = $('#quizBox');
  let qi = 0, qScore = 0;
  function quizRender() {
    qBox.innerHTML = '';
    if (qi >= QUIZ.length) {
      const msg = qScore === QUIZ.length ? '완벽해요! 👏' : qScore >= 3 ? '좋아요! 조금만 더 복습해 볼까요?' : '위 내용을 다시 읽어 보고 재도전해 보세요.';
      const f = el('div', 'q-final', '<div class="score">' + qScore + ' / ' + QUIZ.length + '</div><p>' + msg + '</p>');
      const b = el('button', 'btn primary q-next', '다시 풀기'); b.type = 'button';
      b.addEventListener('click', () => { qi = 0; qScore = 0; quizRender(); });
      f.appendChild(b); qBox.appendChild(f); return;
    }
    const Q = QUIZ[qi];
    qBox.appendChild(el('div', 'q-top', '<span>문제 ' + (qi + 1) + ' / ' + QUIZ.length + '</span><span>점수 ' + qScore + '</span>'));
    qBox.appendChild(el('div', 'q-bar', '<i style="width:' + (qi / QUIZ.length * 100) + '%"></i>'));
    qBox.appendChild(el('div', 'q-text', Q.q));
    const opts = el('div', 'q-opts');
    Q.o.forEach((t, k) => {
      const b = el('button', 'q-opt', t); b.type = 'button';
      b.addEventListener('click', () => {
        const all = $$('.q-opt', opts);
        all.forEach((x, j) => { x.disabled = true; if (j === Q.a) x.classList.add('right'); });
        if (k === Q.a) qScore++; else b.classList.add('wrong');
        qBox.appendChild(el('div', 'q-exp', (k === Q.a ? '⭕ 정답! ' : '❌ 오답. ') + Q.e));
        const nx = el('button', 'btn primary small q-next', qi === QUIZ.length - 1 ? '결과 보기' : '다음 문제'); nx.type = 'button';
        nx.addEventListener('click', () => { qi++; quizRender(); });
        qBox.appendChild(nx); nx.focus();
      });
      opts.appendChild(b);
    });
    qBox.appendChild(opts);
  }
  quizRender();
})();
