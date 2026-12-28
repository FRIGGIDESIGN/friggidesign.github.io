// friggidesign — interações
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // carregando (uma vez por visita)
  const loader = $('.loader');
  if (loader) {
    let seen = false;
    try { seen = sessionStorage.getItem('fd-seen') === '1'; sessionStorage.setItem('fd-seen', '1'); } catch (e) {}
    if (seen) loader.remove();
    else window.addEventListener('load', () => setTimeout(() => { loader.classList.add('out'); setTimeout(() => loader.remove(), 600); }, 950));
    setTimeout(() => loader && loader.isConnected && loader.classList.add('out'), 3500);
  }

  // cursor estrelinha
  const cur = $('.cur');
  if (cur && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.body.classList.add('cursor-on');
    const lbl = $('span', cur);
    let x = -100, y = -100, cx = x, cy = y;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; });
    (function loop() { cx += (x - cx) * .35; cy += (y - cy) * .35; cur.style.transform = `translate(${cx - 9}px,${cy - 9}px)`; requestAnimationFrame(loop); })();
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('[data-cursor]');
      if (t) { lbl.textContent = t.dataset.cursor; cur.classList.add('lbl'); } else cur.classList.remove('lbl');
    });
    document.addEventListener('mouseleave', () => cur.style.opacity = 0);
    document.addEventListener('mouseenter', () => cur.style.opacity = 1);
  }

  // revelar no scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  // vídeos em loop só quando aparecem
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.play().catch(() => {}); } else v.pause(); }), { threshold: .2 });
  $$('video[data-auto]').forEach(v => { v.muted = true; vio.observe(v); });

  // filtros da home
  const board = $('.board');
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.f;
    if (f === 'all') { board.classList.remove('filtered'); board.classList.add('scatter'); $$('.card', board).forEach(c => c.classList.remove('hide')); }
    else {
      board.classList.add('filtered'); board.classList.remove('scatter');
      $$('.card', board).forEach(c => c.classList.toggle('hide', !(' ' + c.dataset.tags + ' ').includes(' ' + f + ' ')));
    }
  }));

  // arrastar os carrosséis
  $$('.strip').forEach(s => {
    let down = false, sx = 0, sl = 0, moved = 0;
    s.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = s.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; moved = Math.max(moved, Math.abs(d)); if (moved > 4) s.classList.add('drag'); s.scrollLeft = sl - d; });
    addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => s.classList.remove('drag'), 0); });
    s.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  });

  // ampliar
  const lb = $('.lb');
  if (lb) {
    const stage = $('.stage', lb), cap = $('.cap', lb), count = $('.count', lb);
    let group = [], idx = 0;
    const show = () => {
      const el = group[idx];
      const d = el.dataset;
      stage.innerHTML = '';
      if (d.video) {
        const v = document.createElement('video');
        v.src = d.video; v.poster = d.full || ''; v.controls = true; v.playsInline = true; v.loop = true; v.autoplay = true;
        stage.appendChild(v); v.play().catch(() => {});
      } else {
        const i = document.createElement('img'); i.src = d.full; i.alt = d.title || ''; stage.appendChild(i);
      }
      cap.innerHTML = (d.title ? `<h3>${d.title}</h3>` : '') + (d.meta ? `<p class="mono">${d.meta}</p>` : '');
      count.textContent = group.length > 1 ? `${idx + 1} / ${group.length}` : '';
      $$('.nav', lb).forEach(n => n.style.display = group.length > 1 ? '' : 'none');
    };
    const open = el => {
      const g = el.dataset.group;
      group = g ? $$(`[data-group="${g}"]`) : [el];
      idx = group.indexOf(el); lb.classList.add('on'); document.documentElement.style.overflow = 'hidden'; show();
    };
    const close = () => { lb.classList.remove('on'); stage.innerHTML = ''; document.documentElement.style.overflow = ''; };
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-full],[data-video]');
      if (el && !lb.contains(el)) { e.preventDefault(); open(el); }
    });
    $('.close', lb).addEventListener('click', close);
    $('.prev', lb).addEventListener('click', e => { e.stopPropagation(); idx = (idx - 1 + group.length) % group.length; show(); });
    $('.next', lb).addEventListener('click', e => { e.stopPropagation(); idx = (idx + 1) % group.length; show(); });
    lb.addEventListener('click', e => { if (e.target === lb || e.target === stage) close(); });
    addEventListener('keydown', e => {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight' && group.length > 1) { idx = (idx + 1) % group.length; show(); }
      if (e.key === 'ArrowLeft' && group.length > 1) { idx = (idx - 1 + group.length) % group.length; show(); }
    });
  }

  // lista de trabalhos: capa que segue o mouse
  const peek = $('.peek');
  if (peek && matchMedia('(hover:hover)').matches) {
    const pi = $('img', peek);
    $$('.row').forEach(r => {
      r.addEventListener('mouseenter', () => { pi.src = r.dataset.cover; peek.classList.add('on'); });
      r.addEventListener('mouseleave', () => peek.classList.remove('on'));
    });
    addEventListener('mousemove', e => { peek.style.left = e.clientX + 'px'; peek.style.top = e.clientY + 'px'; });
  }

  // copiar e-mail (caixa de fósforo)
  const toast = $('.toast');
  $$('[data-copy]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    const t = b.dataset.copy;
    const done = () => { toast.textContent = document.body.dataset.toast || 'E-MAIL ✦'; toast.classList.add('on'); setTimeout(() => toast.classList.remove('on'), 2200); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, () => location.href = 'mailto:' + t); else location.href = 'mailto:' + t;
  }));

})();
