// Shared logic: localStorage "database", auth, helpers, UI bits.
// No server or database: data lives in this browser; BroadcastChannel syncs open tabs.
const K = { u: 'nb_users', n: 'nb_notices', s: 'nb_session' };
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const uid = () => Math.random().toString(36).slice(2, 10);
const ch = 'BroadcastChannel' in window ? new BroadcastChannel('nb') : null;
const subs = [];
const emit = () => { subs.forEach(f => f()); ch && ch.postMessage(1); };
if (ch) ch.onmessage = () => subs.forEach(f => f());
export const onChange = f => subs.push(f);

export const DEPTS = ['CSE', 'ECE', 'ME', 'Civil', 'Admin Staff'];
export const CATS = ['Academic', 'Events', 'Urgent', 'General', 'Sports', 'Placement'];

// ---- Seed demo data on first run ----
(function seed() {
  if (get(K.u)) return;
  set(K.u, [
    { id: 'a1', name: 'Admin', email: 'admin@demo.com', password: 'admin123', role: 'admin', department: 'Admin Staff' },
    { id: 'u1', name: 'Demo Student', email: 'user@demo.com', password: 'user123', role: 'user', department: 'CSE' },
    { id: 'u2', name: 'Riya', email: 'riya@demo.com', password: 'riya123', role: 'user', department: 'ECE' }
  ]);
  const h = 36e5, t = Date.now();
  const mk = (title, body, category, priority, pinned, audience, ago, exp) => ({ id: uid(), title, body, category, priority, pinned, audience, createdAt: t - ago * h, expiresAt: exp ? t + exp * h : null, createdByName: 'Admin', readBy: [] });
  set(K.n, [
    mk('Campus closed due to heavy rain', 'All classes are suspended today. Hostel mess will stay open. Stay indoors and follow updates here.', 'Urgent', 'urgent', true, 'all', 1, 48),
    mk('End-semester exam schedule released', 'Timetable is out. Hall tickets are available from the department office from Monday.', 'Academic', 'important', true, 'all', 5, 240),
    mk('Placement drive: TechNova Pvt Ltd', 'Pre-placement talk on Friday 10 AM in the auditorium. Register before Thursday evening.', 'Placement', 'important', false, 'CSE', 9, 120),
    mk('Annual Sports Day', 'Track and field events begin at 8 AM on the main ground. Teams must report by 7:30 AM.', 'Sports', 'normal', false, 'all', 26, 300),
    mk('Wi-Fi maintenance tonight', 'Campus Wi-Fi will be down from 11 PM to 2 AM for upgrades.', 'General', 'normal', false, 'all', 30, 24),
    mk('Embedded Systems workshop', 'Hands-on workshop with Arduino kits. Limited to 40 seats.', 'Events', 'normal', false, 'ECE', 50, 200)
  ]);
})();

// ---- Data API ----
export const users = () => get(K.u, []);
export const notices = () => get(K.n, []);
export const me = () => { const s = get(K.s); return s ? users().find(u => u.id === s) || null : null; };
export function signup(name, email, password, department) {
  email = email.trim().toLowerCase();
  if (users().some(u => u.email === email)) throw Error('That email is already registered.');
  if (password.length < 6) throw Error('Password must be at least 6 characters.');
  const u = { id: uid(), name: name.trim(), email, password, role: 'user', department };
  set(K.u, [...users(), u]); set(K.s, u.id); emit(); return u;
}
export function login(email, password) {
  const u = users().find(x => x.email === email.trim().toLowerCase() && x.password === password);
  if (!u) throw Error('Wrong email or password.');
  set(K.s, u.id); return u;
}
export const logout = () => { localStorage.removeItem(K.s); location.href = 'index.html'; };
export function guard(role) {
  const u = me();
  if (!u) { location.href = 'index.html#login'; return null; }
  if (role === 'admin' && u.role !== 'admin') { location.href = 'feed.html'; return null; }
  return u;
}
export function saveNotice(n) {
  const all = notices();
  if (n.id) set(K.n, all.map(x => x.id === n.id ? { ...x, ...n } : x));
  else set(K.n, [{ ...n, id: uid(), createdAt: Date.now(), readBy: [], createdByName: me().name }, ...all]);
  emit();
}
export const removeNotice = id => { set(K.n, notices().filter(n => n.id !== id)); emit(); };
export const togglePin = id => { set(K.n, notices().map(n => n.id === id ? { ...n, pinned: !n.pinned } : n)); emit(); };
export function markRead(id) {
  const u = me(); if (!u) return;
  const n = notices().find(x => x.id === id);
  if (!n || n.readBy.includes(u.id)) return;
  set(K.n, notices().map(x => x.id === id ? { ...x, readBy: [...x.readBy, u.id] } : x)); emit();
}
export const resetDemo = () => { Object.values(K).forEach(k => localStorage.removeItem(k)); location.href = 'index.html'; };

// ---- Rules ----
export const active = n => !n.expiresAt || n.expiresAt > Date.now();
export const canSee = (n, u) => active(n) && (u?.role === 'admin' || n.audience === 'all' || (u && n.audience === u.department));
export const sortN = a => [...a].sort((x, y) => (y.pinned - x.pinned) || y.createdAt - x.createdAt);

// ---- UI helpers ----
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function timeAgo(t) {
  const m = Math.floor((Date.now() - t) / 6e4);
  if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
  const h = Math.floor(m / 60); return h < 24 ? h + ' hr ago' : Math.floor(h / 24) + ' d ago';
}
export function toast(msg, type = '') {
  let w = document.getElementById('toasts');
  if (!w) { w = document.createElement('div'); w.id = 'toasts'; document.body.append(w); }
  const t = document.createElement('div'); t.className = 'toast ' + type; t.textContent = msg;
  w.append(t); setTimeout(() => t.remove(), 4000);
}
export function modal(html) {
  document.querySelector('.modal')?.remove();
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box glass">${html}<button class="x" aria-label="Close">×</button></div>`;
  m.onclick = e => { if (e.target === m || e.target.classList.contains('x')) m.remove(); };
  document.body.append(m); return m;
}
addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelector('.modal')?.remove(); });

export function showNotice(n) {
  markRead(n.id);
  modal(`<div class="row"><span class="badge">${esc(n.category)}</span>${n.pinned ? '<span class="badge pin">PINNED</span>' : ''}${n.priority !== 'normal' ? `<span class="badge p-${n.priority}">${n.priority}</span>` : ''}</div>
  <h2>${esc(n.title)}</h2><p class="full">${esc(n.body)}</p>
  <small>${timeAgo(n.createdAt)} · by ${esc(n.createdByName)} · For: ${n.audience === 'all' ? 'Everyone' : esc(n.audience)}${n.expiresAt ? ' · Expires ' + new Date(n.expiresAt).toLocaleDateString() : ''}</small>`);
}
export const card = (n, u) => {
  const un = u && !n.readBy.includes(u.id);
  return `<article class="notice glass pri-${n.priority}${un ? ' unread' : ''}" data-id="${n.id}" tabindex="0">
  <div class="row"><span class="badge">${esc(n.category)}</span>${n.pinned ? '<span class="badge pin">PINNED</span>' : ''}${n.priority !== 'normal' ? `<span class="badge p-${n.priority}">${n.priority}</span>` : ''}${un ? '<i class="dot" title="Unread"></i>' : ''}</div>
  <h3>${esc(n.title)}</h3><p>${esc(n.body)}</p>
  <small>${timeAgo(n.createdAt)} · ${esc(n.createdByName)} · ${n.audience === 'all' ? 'Everyone' : esc(n.audience)}</small></article>`;
};

// Navbar (re-renders when data changes so the unread count stays live)
export function nav() {
  const u = me();
  const unread = u ? notices().filter(n => canSee(n, u) && !n.readBy.includes(u.id)).length : 0;
  document.getElementById('nav').innerHTML = `<header class="nav"><a class="brand" href="index.html"><i class="sq"></i>Notice<b>Board</b></a>
  <button class="burger" aria-label="Menu">☰</button>
  <nav><a href="index.html">Home</a><a href="feed.html">Notices${unread ? ` <b class="count">${unread}</b>` : ''}</a>${u?.role === 'admin' ? '<a href="admin.html">Admin</a>' : ''}
  ${u ? `<span class="chip">${esc(u.name)} · ${u.role}</span><button class="btn ghost" id="lo">Logout</button>` : '<a class="btn" href="index.html#login">Login</a>'}</nav></header>`;
  document.querySelector('.burger').onclick = () => document.querySelector('.nav nav').classList.toggle('open');
  const lo = document.getElementById('lo'); if (lo) lo.onclick = logout;
  if (!nav.sub) { nav.sub = 1; onChange(nav); }
}
