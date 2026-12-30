// Notices orbit the globe on a flat ellipse: several are visible at once and they rotate continuously.
// Cards in front (cos > 0) pass over the globe; cards behind go behind it, smaller and dimmer.
import { notices, me, canSee, sortN, esc, showNotice, onChange } from './app.js';

export function initHero() {
  const ring = document.getElementById('ring'), stage = document.getElementById('stage'), globe = document.getElementById('globe');
  let list = [], cards = [], ang = 0, pend = 0, drag = null, moved = 0, hover = false, cleared = false, last = 0;
  const SPEED = 0.28; // radians per second (about 22 s per full turn)
  const mobile = () => matchMedia('(max-width:768px)').matches;

  function build() {
    list = sortN(notices().filter(n => canSee(n, me()))).slice(0, 8);
    ring.innerHTML = list.length ? list.map(n => `<div class="c3 glass" data-id="${n.id}">
      <div class="row"><span class="badge">${esc(n.category)}</span>${n.pinned ? '<span class="badge pin">PIN</span>' : ''}</div>
      <h4>${esc(n.title)}</h4><p>${esc(n.body)}</p><small>Click to read</small></div>`).join('')
      : '<div class="c3-empty">No active notices yet.</div>';
    cards = [...ring.querySelectorAll('.c3')]; cleared = false;
    globe.classList.add('pulse'); setTimeout(() => globe.classList.remove('pulse'), 1200);
  }
  build(); onChange(build);

  function layout() {
    if (mobile()) { if (!cleared) { cards.forEach(c => c.removeAttribute('style')); cleared = true; } return; }
    cleared = false;
    const n = cards.length; if (!n) return;
    const rx = Math.max(170, Math.min(stage.clientWidth / 2 - 125, 520)), ry = 125;
    cards.forEach((c, i) => {
      const th = ang + i * 2 * Math.PI / n, s = Math.sin(th), co = Math.cos(th), depth = (co + 1) / 2;
      c.style.transform = `translate(${(s * rx).toFixed(1)}px,${(co * ry).toFixed(1)}px) scale(${(.62 + .38 * depth).toFixed(3)})`;
      c.style.zIndex = 500 + Math.round(co * 100);          // globe is z-index 500
      c.style.opacity = (.5 + .5 * depth).toFixed(2);
      c.style.filter = `brightness(${(.6 + .4 * depth).toFixed(2)})`;
      c.classList.toggle('front', co > .9);
    });
  }

  function loop(t) {
    const dt = Math.min((t - (last || t)) / 1000, .1); last = t;
    if (Math.abs(pend) > .001) { const d = pend * Math.min(1, dt * 8); ang += d; pend -= d; }
    if (!hover && drag === null && !mobile()) ang += SPEED * dt;
    layout(); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  ring.addEventListener('mouseover', e => { hover = !!e.target.closest('.c3'); });
  ring.addEventListener('mouseleave', () => { hover = false; });
  stage.addEventListener('pointerdown', e => { if (!mobile()) { drag = e.clientX; moved = 0; } });
  addEventListener('pointermove', e => { if (drag === null) return; const dx = e.clientX - drag; drag = e.clientX; moved += Math.abs(dx); ang += dx * .006; });
  addEventListener('pointerup', () => { drag = null; });
  ring.addEventListener('click', e => {
    const c = e.target.closest('.c3'); if (!c || moved > 5) return;
    showNotice(list.find(n => n.id === c.dataset.id));
  });
  const step = () => 2 * Math.PI / (cards.length || 1);
  document.getElementById('prev').onclick = () => pend += step();
  document.getElementById('next').onclick = () => pend -= step();
}