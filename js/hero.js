// 3D orbit of notice cards around a glowing globe (pure CSS 3D + a little JS)
import { notices, me, canSee, sortN, esc, showNotice, onChange } from './app.js';

export function initHero() {
  const ring = document.getElementById('ring'), stage = document.getElementById('stage'), globe = document.getElementById('globe');
  let list = [], ang = 0, drag = null, moved = 0, hover = false;
  const mobile = () => matchMedia('(max-width:768px)').matches;

  function build() {
    list = sortN(notices().filter(n => canSee(n, me()))).slice(0, 8);
    ring.innerHTML = list.map((n, i) => `<div class="c3 glass pri-${n.priority}" data-id="${n.id}" style="--a:${i * 360 / list.length}deg">
      <span class="badge">${esc(n.category)}</span>${n.pinned ? ' <span class="badge pin">PIN</span>' : ''}<h4>${esc(n.title)}</h4><p>${esc(n.body)}</p><small>Click to read full notice</small></div>`).join('');
    globe.classList.add('pulse'); setTimeout(() => globe.classList.remove('pulse'), 1200);
  }
  build(); onChange(build);

  (function loop() {
    if (!hover && !drag && !mobile()) ang += 0.15;
    ring.style.transform = mobile() ? '' : `rotateX(-6deg) rotateY(${-ang}deg)`;
    // highlight the card nearest the front so it can be read in full
    if (!mobile() && list.length) {
      const stepA = 360 / list.length;
      const f = Math.round((((ang % 360) + 360) % 360) / stepA) % list.length;
      [...ring.children].forEach((c, i) => c.classList.toggle('front', i === f));
    }
    requestAnimationFrame(loop);
  })();

  stage.addEventListener('mouseenter', () => hover = true);
  stage.addEventListener('mouseleave', () => hover = false);
  stage.addEventListener('pointerdown', e => { if (!mobile()) { drag = e.clientX; moved = 0; } });
  addEventListener('pointermove', e => { if (drag === null) return; const dx = e.clientX - drag; drag = e.clientX; moved += Math.abs(dx); ang -= dx * 0.4; });
  addEventListener('pointerup', () => { drag = null; });
  ring.addEventListener('click', e => {
    const c = e.target.closest('.c3'); if (!c || moved > 5) return;
    showNotice(list.find(n => n.id === c.dataset.id));
  });
  const step = () => 360 / (list.length || 1);
  document.getElementById('prev').onclick = () => ang -= step();
  document.getElementById('next').onclick = () => ang += step();
}