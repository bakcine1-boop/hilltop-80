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

  /* 옛 사진첩 순서 놓기 */
  const od = $('#album');
  if (od) {
    const grid = $('.od-grid', od), fb = $('.od-fb', od);
    const items = $$('.od-grid li', od);
    let next = 0;
    const msgs = ['처음 찍은 사진을 골라 보세요.', '좋습니다. 그다음 사진은?'];
    const shuffle = () => {
      const arr = items.slice();
      for (let k = arr.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); [arr[k], arr[r]] = [arr[r], arr[k]]; }
      if (arr.every((li, k) => li === items[k])) arr.push(arr.shift());
      arr.forEach(li => grid.appendChild(li));
    };
    const reset = () => {
      next = 0; od.classList.remove('revealed');
      $$('button', grid).forEach(b => { b.classList.remove('done', 'miss'); $('.od-n', b).textContent = ''; b.disabled = false; });
      shuffle(); fb.textContent = msgs[0];
    };
    $$('button', grid).forEach(b => b.addEventListener('click', () => {
      if (b.classList.contains('done')) return;
      const i = +b.dataset.i;
      if (i === next) {
        b.classList.add('done'); $('.od-n', b).textContent = next + 1; next++;
        if (next === items.length) items.forEach(li => grid.appendChild(li));
        fb.textContent = next === items.length ? '여섯 장을 모두 순서대로 놓았습니다. 빈 언덕에서 새 예배당까지 세 해가 걸렸습니다.' : msgs[1];
      } else {
        b.classList.remove('miss'); void b.offsetWidth; b.classList.add('miss');
        fb.textContent = i > next ? '이 사진보다 먼저 찍은 사진이 있어요.' : '이미 지나간 때의 사진이에요.';
      }
    }));
    $('.od-reset', od).addEventListener('click', reset);
    $('.od-show', od).addEventListener('click', () => {
      od.classList.add('revealed');
      items.forEach(li => grid.appendChild(li));
      $$('button', grid).forEach(b => { b.classList.add('done'); $('.od-n', b).textContent = +b.dataset.i + 1; });
      next = items.length; fb.textContent = '날짜 순서대로 놓았습니다. 다시 섞어 풀어 보세요.';
    });
    shuffle();
  }

  /* 80주년 한 줄 (한국 시간 자정 기준 날짜 차이) */
  const an = $('#anniv');
  if (an) {
    const kst = d => { const t = new Date(d.getTime() + 9 * 3600e3); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()); };
    const diff = Math.round((Date.UTC(2027, 0, 5) - kst(new Date())) / 864e5);
    an.textContent = diff > 0 ? `2027. 1. 5. 창립 80주년 · ${diff}일 앞` : (diff === 0 ? '2027. 1. 5. 오늘, 창립 80주년' : '2027. 1. 5. 창립 80주년을 지나며 남긴 기록');
  }
})();
