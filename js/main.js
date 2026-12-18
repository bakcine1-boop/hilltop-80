(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav, progress, active link */
  const nav = $('#nav'), bar = $('.progress');
  const darkSecs = $$('.hero, .dark, .scene, .epi');
  const links = $$('.nav ul a');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const rail = $('.rail'), railLinks = rail ? $$('a', rail) : [];
  const story = $('#story-scenes');
  let ticking = false;
  function onScroll() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    const probe = 70;
    const overDark = darkSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; });
    const inHero = $('.hero').getBoundingClientRect().bottom > probe;
    nav.classList.toggle('solid', !overDark);
    nav.classList.toggle('dark', overDark && !inHero);
    let cur = null;
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = s; });
    links.forEach(a => a.classList.toggle('on', cur && a.getAttribute('href') === '#' + cur.id));
    if (rail && story) { const r = story.getBoundingClientRect(); rail.classList.toggle('show', r.top < innerHeight * .5 && r.bottom > innerHeight * .5); }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* mobile menu */
  const btn = $('.menu-btn'), sheet = $('#sheet');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    sheet.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a', sheet).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* reveal */
  const rvs = $$('.rv');
  if (reduce || !('IntersectionObserver' in window)) rvs.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(el => io.observe(el));
  }
  requestAnimationFrame(() => $$('.hero .rv').forEach(el => el.classList.add('in')));

  /* scenes */
  const scenes = $$('.scene');
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('inview'); railLinks.forEach(a => a.classList.toggle('on', a.dataset.r === e.target.id)); }
    }), { threshold: 0.45 });
    scenes.forEach(s => so.observe(s));
  } else scenes.forEach(s => s.classList.add('inview'));

  /* route map: list <-> pins */
  const stops = $$('.stops li'), pins = $$('.map .pin');
  const setStop = id => {
    stops.forEach(s => s.classList.toggle('on', s.dataset.id === id));
    pins.forEach(p => { const on = p.dataset.id === id; p.querySelector('circle.ring').setAttribute('r', on ? 22 : 0); });
  };
  stops.forEach(s => { s.addEventListener('mouseenter', () => setStop(s.dataset.id)); s.addEventListener('click', () => setStop(s.dataset.id)); });
  pins.forEach(p => p.addEventListener('click', () => setStop(p.dataset.id)));
  if (stops[0]) setStop(stops[0].dataset.id);

  /* youtube click-to-play */
  $$('.yt').forEach(b => {
    const go = () => {
      if (b.classList.contains('on')) return;
      b.classList.add('on');
      const f = document.createElement('iframe');
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      f.title = b.getAttribute('aria-label') || '영상';
      f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
      b.innerHTML = ''; b.appendChild(f);
    };
    b.addEventListener('click', go);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  const qz = $('#quiz');
  if (qz) {
    const Q = [
      ['1947년 1월 5일, 힐탑교회가 첫 예배를 드린 곳은 어디일까요?', ['가장동 예배당', '대흥동 한 권사의 집', '미군 병원 교회'], 1, '대흥동 한 권사의 집이었습니다. 교회는 이날을 창립일로 기억합니다.'],
      ['1954년, 교회 성가대가 시민들을 위로한 공연은?', ['대전 오라토리오 합창단 공연', '성탄 칸타타 방송', '찬양 경연대회'], 0, '전쟁이 끝난 이듬해, ‘대전 오라토리오 합창단’ 공연으로 시민들을 위로했다고 교회는 전합니다.'],
      ['2013년 기공예배 현장 간판에 적힌 교회 이름은?', ['힐탑교회', '가장동교회', '대전중앙감리교회'], 2, '‘대전중앙감리교회 신축공사’ 간판이었습니다. 지금은 힐탑교회라는 이름을 씁니다.'],
      ['2014년 12월 14일 저녁, 가장동 예배당에서 드린 예배는?', ['마지막 예배', '기공예배', '입당감사예배'], 0, '그날 아침은 새 성전에서, 저녁은 가장동 예배당에서 마지막으로 모였습니다.'],
      ['해마다 6월, 전국의 교회학교 선생님들이 힐탑교회를 찾는 까닭은?', ['체육대회', '성경학교 강습회', '성가 경연대회'], 1, '감리교 성경학교 강습회입니다. 2026년 제12회에는 97개 교회 837명이 모였습니다.']
    ];
    let i = 0, score = 0, done = false;
    const qEl = $('.qz-q', qz), oEl = $('.qz-opts', qz), fb = $('.qz-fb', qz), nx = $('.qz-next', qz), n = $('.qz-n', qz);
    const show = () => {
      const [qq, opts] = Q[i];
      n.textContent = `${i + 1} / ${Q.length}`; qEl.textContent = qq; fb.textContent = ''; nx.hidden = true; oEl.innerHTML = '';
      opts.forEach((o, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.addEventListener('click', () => pick(k, b)); oEl.appendChild(b); });
    };
    const pick = (k, btn) => {
      const ans = Q[i][2];
      $$('button', oEl).forEach((b, x) => { b.disabled = true; if (x === ans) b.classList.add('ok'); });
      if (k === ans) score++; else btn.classList.add('no');
      fb.textContent = (k === ans ? '맞았습니다. ' : '아쉽습니다. ') + Q[i][3];
      nx.textContent = i < Q.length - 1 ? '다음 문제' : '결과 보기'; nx.hidden = false;
    };
    nx.addEventListener('click', () => {
      if (done) { done = false; i = 0; score = 0; show(); return; }
      if (i < Q.length - 1) { i++; show(); return; }
      done = true;
      n.textContent = '끝'; qEl.textContent = `다섯 문제 가운데 ${score}문제를 맞혔습니다.`; oEl.innerHTML = '';
      fb.textContent = '대흥동의 작은 집에서 언덕 위까지, 여든 해의 이야기를 함께 기억해 주세요.'; nx.textContent = '처음부터 다시'; nx.hidden = false;
    });
    show();
  }

  /* countdown to 2027-01-05 (KST) */
  const dd = $('#dday');
  if (dd) {
    const target = new Date('2027-01-05T00:00:00+09:00').getTime();
    const days = Math.ceil((target - Date.now()) / 86400000);
    const sm = dd.querySelector('small');
    dd.firstChild.nodeValue = days > 0 ? days : (days === 0 ? 'D-Day' : '80');
    if (sm) sm.textContent = days > 0 ? '일' : (days === 0 ? '' : '주년');
    const lbl = $('#ddayLbl'); if (days <= 0 && lbl) lbl.textContent = '창립 80주년을 맞았습니다';
  }
})();
