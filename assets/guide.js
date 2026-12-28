// 引導單共用版型：把每個 <section> 變成一個分頁，上方有分頁籤，可點、可左右滑。
(() => {
  const page = document.querySelector('.page');
  if (!page) return;
  const sections = [...page.querySelectorAll(':scope > section')];
  if (sections.length < 2) return;

  // 把所有段落包進一個容器
  const wrap = document.createElement('div');
  wrap.className = 'gpaged';
  sections[0].before(wrap);
  sections.forEach(s => wrap.appendChild(s));

  // 分頁籤
  const bar = document.createElement('div');
  bar.className = 'gtabs';
  bar.setAttribute('role', 'tablist');
  wrap.before(bar);

  const tabs = sections.map((s, i) => {
    if (!s.id) s.id = 'part' + (i + 1);
    const num = s.querySelector('.sec-num')?.textContent.trim() || String(i + 1).padStart(2, '0');
    const title = s.dataset.tab || (s.querySelector('h2')?.textContent.trim() || '第 ' + (i + 1) + ' 段').split('・')[0];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gtab';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', s.id);
    b.innerHTML = '<span class="n"></span><span class="t"></span>';
    b.querySelector('.n').textContent = num;
    b.querySelector('.t').textContent = title;
    b.addEventListener('click', () => show(i, true));
    bar.appendChild(b);
    s.setAttribute('role', 'tabpanel');
    return { b, title };
  });

  // 上一頁／下一頁
  const pager = document.createElement('div');
  pager.className = 'gpager';
  pager.innerHTML = '<button type="button" class="prev"></button><button type="button" class="next"></button>';
  wrap.after(pager);
  const prev = pager.querySelector('.prev');
  const next = pager.querySelector('.next');
  const hint = document.createElement('div');
  hint.className = 'gswipe-hint';
  hint.textContent = '也可以在內容上左右滑動換頁';
  pager.after(hint);

  let cur = 0;
  function show(i, fromUser) {
    cur = Math.max(0, Math.min(sections.length - 1, i));
    sections.forEach((s, k) => s.classList.toggle('on', k === cur));
    tabs.forEach((t, k) => t.b.setAttribute('aria-selected', k === cur ? 'true' : 'false'));
    prev.hidden = cur === 0;
    next.hidden = cur === sections.length - 1;
    if (!prev.hidden) prev.textContent = '← ' + tabs[cur - 1].title;
    if (!next.hidden) next.textContent = tabs[cur + 1].title + ' →';
    tabs[cur].b.scrollIntoView({ inline: 'center', block: 'nearest' });
    if (fromUser) {
      history.replaceState(null, '', '#' + sections[cur].id);
      const top = bar.getBoundingClientRect().top + window.scrollY;
      if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
    }
  }
  prev.addEventListener('click', () => show(cur - 1, true));
  next.addEventListener('click', () => show(cur + 1, true));

  // 手機左右滑
  let sx = 0, sy = 0, st = 0;
  wrap.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
  wrap.addEventListener('touchend', e => {
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - st < 800) show(cur + (dx < 0 ? 1 : -1), true);
  }, { passive: true });

  // 鍵盤左右鍵
  bar.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { show(cur + 1, true); tabs[cur].b.focus(); }
    if (e.key === 'ArrowLeft') { show(cur - 1, true); tabs[cur].b.focus(); }
  });

  const start = sections.findIndex(s => '#' + s.id === location.hash);
  show(start < 0 ? 0 : start, false);
})();
