'use strict';
{
const D = window.QDATA, L = window.LESSONS, { STAGES, JOIN, TAJWID, LETTER_SAY, SURAHS, COURSE, VOICE, LETTER_MORE, PAIRS, SILENT, SPECIAL, BEFORE, TERMS, MOUTH } = window, app = document.getElementById('app');
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const rnd = n => Math.floor(Math.random() * n);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const one = a => a[rnd(a.length)];

/* ---------- сохранение ---------- */
const KEY = 'alif.v1';
const S = Object.assign({ stars: {}, err: {}, days: [], read: {}, all: false, reciter: 0, gloss: true, steps: {}, pages: {}, bm: 1, pace: 2, tr: false, rev: {}, speed: 1, fs: 1, tj: false, seen: 0, log: {}, goal: 2, fx: true, best: 0, mem: {} }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* без сохранения игра тоже работает */ } };
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => { if (!S.days.includes(day())) { S.days.push(day()); S.days = S.days.slice(-400); } S.log[day()] = (S.log[day()] || 0) + 1; for (const k of Object.keys(S.log).sort().slice(0, -60)) delete S.log[k]; };
const streak = () => { const d = new Date(); let n = 0; if (!S.days.includes(day(d))) d.setDate(d.getDate() - 1); while (S.days.includes(day(d))) { n++; d.setDate(d.getDate() - 1); } return n; };
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;

/* ---------- звук ---------- */
const RECITERS = [['Аль-Хусари, учебное чтение', 'Husary_Muallim_128kbps'], ['Аль-Хусари, обычное чтение', 'Husary_128kbps'], ['Мишари Аль-Афаси', 'Alafasy_128kbps']];
const player = new Audio(); let onEnd = null, litEl = null, playId = 0;
const lit = el => { litEl?.classList.remove('on'); litEl = el || null; litEl?.classList.add('on'); };
const stop = () => { playId++; onEnd = null; player.pause(); lit(); };
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3200); };
const play = (url, el, end) => {
  stop(); const id = playId, urls = [].concat(url); lit(el); onEnd = end || null;
  const go = k => { player.src = urls[k]; player.playbackRate = S.speed; player.play().catch(e => {
    if (id !== playId || e.name === 'AbortError') return; if (e.name !== 'NotAllowedError' && urls[k + 1]) return go(k + 1);
    lit(); if (onEnd) { onEnd = null; onStall?.(); } toast(e.name === 'NotAllowedError' ? 'Нажмите на кнопку со звуком ещё раз.' : 'Звук не загрузился. Проверьте интернет.'); }); };
  go(0);
};
let onStall = null;
// записи букв лежат в voices.js; пока он не загрузился, звук берётся по сети
const blobs = {}, own = (k, c) => { const b = window.VOICES?.[k]?.[c]; if (!b) return []; return [blobs[k + c] ||= URL.createObjectURL(new Blob([Uint8Array.from(atob(b), x => x.charCodeAt(0))], { type: 'audio/mpeg' }))]; };
const nameUrl = c => [...own('n', c), ...VOICE.base.map(b => `${b}chiqish/denoise/h_${VOICE.name[c]}.mp3`)], vowUrl = c => [...own('v', c), ...VOICE.base.map(b => `${b}tahlil/${VOICE.vowels[c]}.mp3`)];
{ const s = document.createElement('script'); s.src = 'voices.js'; s.async = true; document.head.append(s); }
player.addEventListener('ended', () => { const f = onEnd; onEnd = null; lit(); f?.(); });
const wordUrl = k => `https://audio.qurancdn.com/wbw/${k}.mp3`;
const ayahUrl = (s, a) => `https://everyayah.com/data/${RECITERS[S.reciter][1]}/${String(s).padStart(3, '0')}${String(a).padStart(3, '0')}.mp3`;
const EAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';

let actx = null;
const ding = ok => { if (!S.fx) return; try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); const t = actx.currentTime; (ok ? [[523, 0], [784, .09]] : [[220, 0]]).forEach(([f, d]) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.09, t + d + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d + .22); o.connect(g).connect(actx.destination); o.start(t + d); o.stop(t + d + .25); }); } catch { /* без звука тоже понятно */ } };

/* ---------- буквы и слова ---------- */
const LET = L.letters.map(([c, name, how]) => ({ c, name, how }));
const nameOf = Object.fromEntries(LET.map(l => [l.c, l.name]));
const ALIKE = { 'ا': 'أإآٱىءئؤ', 'ي': 'ىئ', 'و': 'ؤ', 'ه': 'ة', 'ت': 'ة', 'ك': '' };
const MARK = '\u064b-\u065f\u0670\u06d6-\u06ed';
const bare = t => t.replace(new RegExp(`[${MARK}\u0640]`, 'g'), '');
const parts = t => t.match(new RegExp(`[\u0621-\u064a\u0671][${MARK}]*`, 'g')) || [];
const has = (t, c) => bare(t).includes(c);
const maybe = (t, c) => has(t, c) || [...(ALIKE[c] || '')].some(x => bare(t).includes(x));
const WORDS = [...new Map([...Object.values(D.letters).flat(), ...Object.values(D.drills).flat()].map(w => [w.t, w])).values()];
const AL = [...new Map(D.surahs.flatMap(s => s.ayahs.flat()).filter(w => /^ٱل/.test(w.t) && !/^ٱلل|^ٱلَّ/.test(w.t)).map(w => [w.t, w])).values()].map(w => ({ ...w, moon: /^ٱلْ/.test(w.t) }));
const form = (c, p) => { const j = !L.nojoin.includes(c); return p === 0 ? c : p === 1 ? (j ? c + 'ـ' : c) : p === 2 ? (j ? `ـ${c}ـ` : `ـ${c}`) : `ـ${c}`; };
// цвет внутри слова рвёт соединение букв в части браузеров, поэтому на стыках ставится невидимый соединитель
const JOINS = c => 'بتثجحخسشصضطظعغفقكلمنهيئى'.includes(c), ZW = '\u200d';
const paint = (t, c) => { const p = parts(t); return p.map((x, i) => x[0] === c ? `<mark>${i && JOINS(p[i - 1][0]) ? ZW : ''}${x}${p[i + 1] && JOINS(x[0]) ? ZW : ''}</mark>` : `${i && p[i - 1][0] === c && JOINS(c) ? ZW : ''}${x}${p[i + 1]?.[0] === c && JOINS(x[0]) ? ZW : ''}`).join(''); };

/* ---------- полный текст Корана: подгружается, когда нужен ---------- */
let loading = null;
const need = go => {
  if (window.QURAN) return go();
  const h = location.hash;
  app.innerHTML = '<div class="play"><div class="body"><h2>Загружаю текст Корана</h2><p class="hint">Это нужно один раз, потом он откроется и без интернета.</p></div></div>';
  loading ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'quran.js'; s.onload = ok; s.onerror = () => { loading = null; s.remove(); no(); }; document.head.append(s); });
  loading.then(() => { if (location.hash === h) go(); }, () => { if (location.hash !== h) return; $('.body').innerHTML = '<h2>Текст не загрузился</h2><p class="hint">Проверьте интернет и попробуйте ещё раз.</p><button class="btn" id="again">Попробовать ещё раз</button>'; $('#again').onclick = () => need(go); });
};
const ayahWords = (s, a) => QURAN.s[s - 1][a - 1].split('|');
const pad = n => String(n).padStart(3, '0');
const wkey = (s, a, i) => `${pad(s)}_${pad(a)}_${pad(i + 1)}`;
const cmp = (x, y) => x[0] - y[0] || x[1] - y[1];
const pageOf = (s, a) => { let lo = 0, hi = QURAN.pages.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cmp(QURAN.pages[m], [s, a]) <= 0) lo = m; else hi = m - 1; } return lo + 1; };
const pageAyahs = p => { let [s, a] = QURAN.pages[p - 1]; const end = QURAN.pages[p], out = []; while (s <= 114 && (!end || cmp([s, a], end) < 0)) { out.push([s, a]); if (++a > QURAN.s[s - 1].length) { s++; a = 1; } } return out; };
const juzPages = () => QURAN.juz.map(([s, a], i) => { const f = pageOf(s, a), n = QURAN.juz[i + 1]; return [f, n ? pageOf(...n) - 1 : 604]; });

/* ---------- уровни ---------- */
const LEVELS = []; let at = 0;
L.groups.forEach((n, g) => {
  for (let i = 0; i < n; i++, at++) LEVELS.push({ id: 'l' + at, w: 1, kind: 'letter', i: at, label: LET[at].c, title: 'Буква ' + LET[at].name });
  LEVELS.push({ id: 'g' + g, w: 1, kind: 'gate', from: at - n, to: at, label: '★', title: 'Проверка: ' + LET.slice(at - n, at).map(l => l.name).join(', ') });
});
PAIRS.forEach(d => LEVELS.push({ id: d.id, w: 1, kind: 'pairs', d, label: d.set[0], title: d.name }));
JOIN.forEach((j, i) => LEVELS.push({ id: j.id, w: 2, kind: 'join', j, label: ['د', 'بـ', 'ـبـ', 'ـثـ'][i], title: j.name }));
const READS = { r4: ['v1', 'Читаем короткие слова'], r7: ['v2', 'Читаем слова подлиннее'], r9: ['v3', 'Читаем длинные слова'] };
L.reading.forEach(r => { if (r.kind === 'tajwid') LEVELS.push({ id: 'x3', w: 3, kind: 'gate', mix: 1, label: '★', title: 'Проверка чтения слов' }); LEVELS.push({ id: r.id, w: r.kind === 'tajwid' ? 4 : 3, kind: 'reading', r, label: r.sign, title: r.name }); const v = READS[r.id]; if (v) LEVELS.push({ id: v[0], w: 3, kind: 'words', words: v[0], label: { v1: 'قُلْ', v2: 'رَبِّ', v3: 'ٱلْـ' }[v[0]], title: v[1] }); });
[...TAJWID.slice(0, -1), SILENT, SPECIAL, TAJWID.at(-1)].forEach(r => LEVELS.push({ id: r.id, w: 4, kind: r.exam ? 'gate' : 'rule', rule: r, label: r.sign, title: r.name }));
LEVELS.push({ id: 'p0', w: 5, kind: 'before', label: '۩', title: BEFORE.name });
COURSE.ladder.forEach((p, i) => LEVELS.push({ id: 'p' + (i + 1), w: 5, kind: 'ladder', p, label: String(i + 1), title: 'Аяты: ' + (p.lo === p.hi ? p.lo : (p.lo === 33 ? 39 : p.lo) + '–' + (p.lo === 33 ? '50' : p.hi)) + ' ' + plural(p.lo === 33 ? 50 : p.hi, 'слово', 'слова', 'слов') }));
const done = id => !!(S.stars[id] || S.steps[id]);
const open = i => S.all || i === 0 || done(LEVELS[i - 1].id) || done(LEVELS[i].id);
const next = () => LEVELS.findIndex(l => !done(l.id));
const known = () => { const n = LEVELS.filter(l => l.kind === 'letter' && done(l.id)).length; return LET.slice(0, Math.max(n, 1)); };
const SHORT = [1, ...Array.from({ length: 37 }, (_, i) => 114 - i)];
const pagesRead = () => Object.keys(S.pages).length;
// сколько сделано на ступени
const stageStat = n => n < 6 ? (ls => [ls.filter(l => done(l.id)).length, ls.length])(LEVELS.filter(l => l.w === n)) : n === 6 ? [SHORT.filter(x => S.read[x]).length, SHORT.length] : [pagesRead(), 604];
// куда вести дальше
const goal = () => { const i = next(); if (i >= 0) return { st: LEVELS[i].w, hash: LEVELS[i].id, title: LEVELS[i].title }; const s = SHORT.find(x => !S.read[x]); if (s) return { st: 6, hash: 's' + s, title: 'Сура ' + SURAHS[s - 1][0] }; return { st: 7, hash: 'q' + S.bm, title: 'Страница ' + S.bm }; };

/* ---------- задания ---------- */
const others = (right, pool, n = 3) => mix(pool.filter(x => x !== right)).slice(0, n);
const near = (l, pool) => { const p = pool.length >= 4 ? pool : LET.slice(0, Math.max(4, pool.length)); return mix([l, ...others(l, p)]); };
const T = {
  hearName: (l, pool) => { const like = LETTER_MORE[l.c].alike, p = pool.length >= 4 ? pool : LET.slice(0, 4), first = mix(p.filter(x => like.includes(x.c))), rest = mix(p.filter(x => x !== l && !like.includes(x.c))); return { l: l.c, q: 'Какую букву назвал чтец?', url: nameUrl(l.c), ar: true, opts: mix([l, ...first, ...rest].slice(0, 4)).map(x => ({ t: x.c, ok: x === l })), tell: `Это «${l.name}» ${l.c}` }; },
  pickLetter: (l, pool) => ({ l: l.c, q: `Где буква «${l.name}»?`, ar: true, opts: near(l, pool).map(x => ({ t: x.c, ok: x === l })), tell: `«${l.name}» — это ${l.c}` }),
  pickName: (l, pool, p = rnd(4)) => ({ l: l.c, q: 'Как называется эта буква?', big: form(l.c, p), opts: near(l, pool).map(x => ({ t: x.name, ok: x === l })), tell: `Это «${l.name}»` }),
  inWord: l => { const r = one(D.letters[l.c]); return { l: l.c, q: `В каком слове есть «${l.name}»?`, big: l.c, ar: true, sayRight: r.k, opts: mix([{ t: r.t, ok: true }, ...mix(WORDS.filter(w => !maybe(w.t, l.c) && bare(w.t).length < 6)).slice(0, 3).map(w => ({ t: w.t }))]), tell: `«${l.name}» есть в слове ${r.t}` }; },
  hear: l => { const r = one(D.letters[l.c]); return { l: l.c, q: 'Послушайте и выберите слово', hint: `В нём есть «${l.name}» ${l.c}`, audio: r.k, ar: true, opts: mix([{ t: r.t, ok: true }, ...mix(WORDS.filter(w => !maybe(w.t, l.c) && bare(w.t).length < 6)).slice(0, 3).map(w => ({ t: w.t }))]), tell: `Прозвучало ${r.t}` }; },
  hearWord: (w, pool) => ({ q: 'Послушайте и выберите слово', audio: w.k, ar: true, opts: mix([{ t: w.t, ok: true }, ...mix(pool.filter(x => bare(x.t) !== bare(w.t))).slice(0, 3).map(x => ({ t: x.t }))]), tell: `Прозвучало ${w.t}` }),
  build: (w, model, l) => ({ l, q: model ? 'Соберите слово по образцу' : 'Послушайте и соберите слово', hint: 'Читаем справа налево', audio: w.k, model: model && w.t, build: w.t, tell: `Слово: ${w.t}` }),
  pairs: ls => ({ q: 'Соедините буквы с названиями', pairs: ls.map(l => [l.c, l.name]), tell: '' }),
  ask: (q, big, opts, tell, audio, ar) => ({ q, big, opts: mix(opts), tell, sayRight: audio, ar })
};
const DOTS = { 'ب': 'Одна снизу', 'ت': 'Две сверху', 'ث': 'Три сверху', 'ن': 'Одна сверху', 'ي': 'Две снизу', 'خ': 'Одна сверху', 'ذ': 'Одна сверху', 'ز': 'Одна сверху', 'ض': 'Одна сверху', 'ظ': 'Одна сверху', 'غ': 'Одна сверху', 'ف': 'Одна сверху', 'ق': 'Две сверху', 'ش': 'Три сверху', 'ح': 'Без точек', 'د': 'Без точек', 'ر': 'Без точек', 'س': 'Без точек', 'ص': 'Без точек', 'ط': 'Без точек', 'ع': 'Без точек' };
const HAR = { '\u064e': ['фатха', 'а'], '\u0650': ['касра', 'и'], '\u064f': ['дамма', 'у'] };
const TWIN = 'أإؤئءاىٱ'; // один и тот же звук, разное написание
Object.assign(T, {
  same: (l, pool) => { const p = pool.filter(x => x !== l), like = p.filter(x => LETTER_MORE[l.c].alike.includes(x.c)), yes = !p.length || Math.random() < .5, x = yes ? l : one(like.length ? like : p); return { l: l.c, q: 'Чтец назвал эту букву?', big: x.c, url: nameUrl(l.c), keep: true, opts: [{ t: 'Да', ok: yes }, { t: 'Нет', ok: !yes }], tell: `Прозвучала «${l.name}» ${l.c}` }; },
  dots: l => { const r = DOTS[l.c]; return { l: l.c, q: `Какие точки у буквы «${l.name}»?`, opts: mix([r, ...mix(['Без точек', 'Одна сверху', 'Одна снизу', 'Две сверху', 'Две снизу', 'Три сверху'].filter(x => x !== r)).slice(0, 3)]).map(t => ({ t, ok: t === r })), tell: `${l.c}: ${r.toLowerCase()}` }; },
  odd: (l, pool) => { const b = one(pool.filter(x => x !== l)), f = [0, 1, 2, 3]; return { l: l.c, q: 'Какая буква здесь лишняя?', hint: 'Остальные три — одна и та же буква в разных местах слова', ar: true, opts: mix([{ t: form(b.c, rnd(4)), ok: true }, ...mix(f).slice(0, 3).map(p => ({ t: form(l.c, p) }))]), tell: `Лишняя «${b.name}», остальные «${l.name}»` }; },
  grid: (l, pool) => { const p = pool.filter(x => x !== l), like = p.filter(x => LETTER_MORE[l.c].alike.includes(x.c)), src = like.length > 1 ? [...like, ...like, ...p] : p; return { l: l.c, kind: 'grid', q: `Найдите все «${l.name}»`, hint: 'Их четыре, в разных видах', cells: mix([...[0, 1, 2, 3].map(k => ({ t: form(l.c, k), ok: true })), ...Array.from({ length: 8 }, () => ({ t: form(one(src).c, rnd(4)) }))]), tell: `Это «${l.name}» ${l.c}` }; },
  trace: l => ({ l: l.c, kind: 'trace', q: `Обведите букву «${l.name}»`, hint: 'Ведите пальцем справа налево, точки ставьте в конце', c: l.c, url0: nameUrl(l.c), tell: `Это «${l.name}»` }),
  order: ls => ({ kind: 'order', q: 'Нажимайте буквы по порядку алфавита', items: ls.map(l => l.c), names: ls.map(l => l.name), tell: ls.map(l => l.name).join(', ') }),
  flip: ls => ({ kind: 'flip', q: 'Найдите пары', hint: 'Откройте две карточки: букву и её название', cards: mix(ls.flatMap(l => [{ k: l.c, t: l.c, ar: true }, { k: l.c, t: l.name }])), tell: 'Все пары найдены' }),
  match: ws => ({ kind: 'match', q: 'Соедините звук и слово', ws, tell: 'Все слова на местах' }),
  read: w => ({ kind: 'read', q: 'Прочитайте вслух', w, tell: '' }),
  miss: w => { const p = parts(w.t), i = rnd(p.length), c = p[i], o = mix([...new Set(WORDS.flatMap(x => parts(x.t)))].filter(x => x !== c && x[0] !== c[0] && x.slice(1) === c.slice(1) && !(TWIN.includes(x[0]) && TWIN.includes(c[0])))).slice(0, 3); return { q: 'Какой буквы не хватает?', audio: w.k || null, url: w.u, html: `<div class="boxes ar">${p.map((x, k) => `<span${k === i ? ' class="gap"' : ''}>${k === i ? '' : x}</span>`).join('')}</div>`, ar: true, opts: mix([{ t: c, ok: true }, ...o.map(t => ({ t }))]), tell: `Слово: ${w.t}`, few: o.length < 2 }; },
  haraka: w => { const p = parts(w.t), at = p.map((x, i) => i < p.length - 1 && x.length === 2 && HAR[x[1]] ? i : -1).filter(i => i >= 0); if (!at.length) return null; const i = one(at), h = p[i][1]; return { q: 'Какая огласовка у красной буквы?', audio: w.k || null, url: w.u, html: `<div class="glyph ar" style="font-size:72px">${p.map((x, k) => { const q = k === i ? x[0] : x, a = k && JOINS(p[k - 1][0]), b = k < p.length - 1 && JOINS(q[0]); return k === i ? `<mark>${a ? ZW : ''}${q}${b ? ZW : ''}</mark>` : `${k - 1 === i && a ? ZW : ''}${q}${k + 1 === i && b ? ZW : ''}`; }).join('')}</div>`, keep: true, opts: Object.entries(HAR).map(([m, [n, v]]) => ({ t: `${n}, «${v}»`, ok: m === h })), tell: `Слово: ${w.t}` }; }
});
const buildable = w => { const n = parts(w.t).length; return n >= 2 && n <= 5; };
const joiner = l => !L.nojoin.includes(l.c);
const letterTasks = i => {
  const l = LET[i], pool = LET.slice(0, i + 1), wide = i > 2 ? pool : LET.slice(0, 4), old = LET.slice(0, i), b = D.letters[l.c].filter(buildable);
  const t = [T.hearName(l, pool), T.trace(l), T.same(l, wide), T.pickName(l, pool, 2), i > 0 ? T.hearName(one(old), pool) : T.pickLetter(l, pool), T.grid(l, wide)];
  const extra = [T.inWord(l), T.pickLetter(l, pool), T.pickName(l, pool, joiner(l) ? 1 : 3)]; if (DOTS[l.c]) extra.push(T.dots(l)); if (joiner(l)) extra.push(T.odd(l, wide)); if (i > 1 && b.length) extra.push(T.build(one(b), true, l.c));
  t.push(...mix(extra).slice(0, 3), T.hear(l));
  if (i > 2) t.push(i % 2 ? T.pairs(mix(LET.slice(i - 3, i + 1))) : T.flip(mix(LET.slice(i - 3, i + 1))));
  return t;
};
const reviewTasks = (set, pool, n = 8) => {
  const q = [], make = [T.hearName, T.pickName, T.grid, T.hear, T.same, T.inWord, (l, p) => DOTS[l.c] ? T.dots(l) : T.pickLetter(l, p), (l, p) => joiner(l) && p.length > 1 ? T.odd(l, p) : T.pickName(l, p)], o = rnd(2) * 4; let bag = [];
  const big = pool.length >= 4 ? pool : LET.slice(0, 4);
  for (let i = 0; i < n; i++) { if (!bag.length) bag = mix(set); const l = bag.pop(); q.push(make[(i + o) % make.length](l, big)); }
  if (pool.length > 3) { const p = [...new Set([...mix(set), ...mix(pool)])].slice(0, 4), s = [...p].sort((a, b) => LET.indexOf(a) - LET.indexOf(b)); q.splice(n >> 1, 0, T.pairs(p)); q.splice(2, 0, T.flip(mix(p))); q.push(T.order(s)); }
  const b = mix(set.flatMap(l => D.letters[l.c]).filter(buildable)); if (b.length) q.push(T.build(b[0], true));
  return q;
};
const V = [['\u064e', 'а'], ['\u0650', 'и'], ['\u064f', 'у']], cons = () => one(Object.entries(L.syl));
const syl = kind => {
  const [c, r] = cons(), v = { fatha: 0, kasra: 1, damma: 2 }[kind], k = v ?? rnd(3);
  const long = ['ا', 'ي', 'و'], tan = [['\u064bا', 'ан'], ['\u064d', 'ин'], ['\u064c', 'ун']], head = ['أَ', 'إِ', 'أُ'];
  // варианты ответа: пары «арабская запись — чтение»
  const make = {
    long: () => V.flatMap(([m, s], i) => [[c + m + long[i], r + s + s], [c + m, r + s]]),
    tanwin: () => V.flatMap(([m, s], i) => [[c + tan[i][0], r + tan[i][1]], [c + m, r + s]]),
    sukun: () => V.flatMap(([m, s], i) => [[head[i] + c + '\u0652', s + r], [c + m, r + s]]),
    shadda: () => V.flatMap(([m, s]) => [['أَ' + c + '\u0651' + m, 'а' + (r === 'дж' ? 'ддж' : r + r) + s], ['أَ' + c + m, 'а' + r + s]])
  }[kind] || (() => V.map(([m, s]) => [c + m, r + s]));
  const all = make(), right = v == null ? all[k * 2] : all[k], rest = mix(all.filter(x => x !== right)).slice(0, 3);
  if (v != null) { const [c2, r2] = one(Object.entries(L.syl).filter(x => x[0] !== c)); rest.push([c2 + V[k][0], r2 + V[k][1]]); }
  return { right, all: [right, ...rest].slice(0, 4) };
};
const readSyl = kind => { const { right, all } = syl(kind); return T.ask('Как это читается?', right[0], all.map(x => ({ t: x[1], ok: x === right })), `${right[0]} читается «${right[1]}»`); };
const findSyl = kind => { const { right, all } = syl(kind); return T.ask(`Где написано «${right[1]}»?`, '', all.map(x => ({ t: x[0], ok: x === right })), `«${right[1]}» пишется ${right[0]}`, null, true); };
const alTask = () => { const w = one(AL); return T.ask('Слышен ли здесь лям в артикле?', w.t, [{ t: 'Да, читается', ok: w.moon }, { t: 'Нет, не читается', ok: !w.moon }], w.moon ? 'На ляме сукун, он читается' : 'После ляма шадда, он не читается', w.k); };
const readingTasks = r => {
  if (r.kind === 'signs') return mix(r.signs).concat(mix(r.signs).slice(0, 2)).map((s, i) => i < 6
    ? T.ask('Что это за знак?', s[0], mix([s, ...others(s, r.signs, 2)]).map(x => ({ t: x[1], ok: x === s })), s[1])
    : T.ask(`Найдите знак: ${s[1].split(':')[0]}`, '', mix([s, ...others(s, r.signs)]).map(x => ({ t: x[0], ok: x === s })), `${s[0]} — ${s[1]}`, null, true));
  if (r.kind === 'tajwid') {
    const [h, q] = [r.rules[0][1], r.rules[1][1]], light = 'بتثدذسكهيش', dull = 'سلمنفكهحث';
    const T2 = (ask, set, no, why) => { const a = one([...set]); return T.ask(ask, '', [a, ...mix([...no]).slice(0, 3)].map(x => ({ t: x, ok: x === a })), `${a} — ${why}`, null, true); };
    return mix([1, 2, 3].flatMap(() => [T2('Какая буква всегда твёрдая?', h, light, 'твёрдая буква'), T2('Какая буква даёт калькаля с сукуном?', q, dull, 'буква калькаля')])
      .concat(T2('На какой букве с шаддой делают гунну?', 'نم', 'بتسفكلقد', 'тянется в нос два счёта')));
  }
  const pool = r.kind === 'al' ? AL : D.drills[r.words], w = mix(pool);
  const heard = w.slice(0, 3).map(x => T.hearWord(x, pool)), b = w.slice(3).filter(buildable)[0];
  const more = [T.match(w.slice(4, 7)), T.read(w[7] || w[0]), T.read(w[8] || w[1]), T.miss(one(w.filter(buildable)))].filter(x => !x.few); const hk = w.map(T.haraka).find(Boolean); if (hk && r.kind !== 'al') more.push(hk);
  const core = r.kind === 'al' ? [alTask(), alTask(), alTask(), alTask()] : [readSyl(r.kind), findSyl(r.kind), readSyl(r.kind), findSyl(r.kind)];
  return [core[0], core[1], heard[0], more[1], core[2], more[0], heard[1], core[3], ...more.slice(3), ...(b ? [T.build(b, false)] : []), heard[2], more[2]];
};

/* ---------- задания ступеней 2 и 4 ---------- */
const lone = s => [...s].join(' ');
const joinTasks = j => {
  const pool = j.len.flatMap(n => COURSE.join[n]), w = mix(pool), say = x => wordUrl(wkey(x[1], x[2], x[3])), out = [];
  const swap = (x, n = 3) => mix(pool.filter(y => y[0] !== x[0] && y[0].length === x[0].length)).sort((a, b) => share(b[0], x[0]) - share(a[0], x[0])).slice(0, n);
  const share = (a, b) => [...a].filter((c, i) => c === b[i]).length;
  if (j.kind === 'break') {
    const fits = w.filter(x => [...x[0]].slice(0, -1).filter(c => L.nojoin.includes(c)).length === 1 && new Set(x[0]).size === x[0].length);
    fits.slice(0, 5).forEach(x => { const c = [...x[0]].slice(0, -1).find(c => L.nojoin.includes(c)); out.push({ ...T.ask('После какой буквы в слове разрыв?', x[0], [...x[0]].map(t => ({ t, ok: t === c })), `${c} не соединяется со следующей буквой`, null, true), say: say(x) }); });
    for (let i = 0; i < 3; i++) { const c = one([...L.nojoin]), no = mix([...'بتثجحخسشصضطظعغفقكلمنهي']).slice(0, 3); out.push(T.ask('Какая буква не соединяется со следующей?', '', [c, ...no].map(t => ({ t, ok: t === c })), `Это ${c}`, null, true)); }
    return mix(out);
  }
  if (j.kind === 'alike') {
    const fam = ['بتثني', 'جحخ', 'سش', 'صض', 'طظ', 'عغ', 'فق', 'دذ', 'رز'];
    for (const x of w) { if (out.length > 7) break; const L2 = [...x[0]], i = L2.findIndex((c, k) => fam.some(f => f.includes(c)) && L2.indexOf(c) === L2.lastIndexOf(c) && (k > 0 || Math.random() < .4)); if (i < 0) continue; const f = fam.find(f => f.includes(L2[i])); const more = f.length < 3 ? mix([...'بجسصعفدر'].filter(c => !f.includes(c))).slice(0, 2) : [];
      out.push({ ...T.ask(['Какая буква стоит первой?', 'Какая буква стоит второй?', 'Какая буква стоит третьей?', 'Какая буква стоит четвёртой?'][i], x[0], [...mix([...f].filter(c => c !== L2[i])).slice(0, 3), L2[i], ...more].map(t => ({ t, ok: t === L2[i] })), `Это «${nameOf[L2[i]]}»`, null, true), say: say(x), l: L2[i] }); }
    return out;
  }
  w.slice(0, 10).forEach((x, i) => out.push({ ...(i % 2
    ? T.ask('Из каких букв это слово?', x[0], [x, ...swap(x)].map(y => ({ t: lone(y[0]), ok: y === x })), `${x[0]} — это ${lone(x[0])}`, null, true)
    : T.ask('Как эти буквы выглядят вместе?', lone(x[0]), [x, ...swap(x)].map(y => ({ t: y[0], ok: y === x })), `Вместе: ${x[0]}`, null, true)), say: say(x) }));
  return out;
};
const ruleTask = (set, e) => {
  const [s, a, i, r] = e, ws = ayahWords(s, a), pair = set.pair || set.pairIf === r;
  const lbl = [...new Set((set.only || Object.keys(set.o)).map(k => set.o[k]))], right = set.o[r];
  const from = set.ayah ? Math.max(0, ws.length - 4) : i, to = pair ? i + 2 : i + 1;
  const big = ws.slice(from, to).map((w, k) => from + k >= i ? `<mark>${w}</mark>` : w).join(' ');
  return { q: set.q, big, phrase: true, opts: (lbl.length > 4 ? mix([right, ...mix(lbl.filter(x => x !== right)).slice(0, 3)]) : lbl).map(t => ({ t, ok: t === right })), keep: true, tell: right, say: pair || set.ayah ? ayahUrl(s, a) : wordUrl(wkey(s, a, i)), from: `Сура ${SURAHS[s - 1][0]}, аят ${a}` };
};
const setPool = set => COURSE.rules[set.src].filter(e => !set.only || set.only.includes(e[3]));
const setTasks = (set, n) => { const p = setPool(set), g = [...new Set(p.map(e => e[3]))].map(r => mix(p.filter(e => e[3] === r))), out = []; for (let k = 0; out.length < n; k++) { const e = g[k % g.length].pop(); if (e) out.push(ruleTask(set, e)); } return mix(out); };
const say14 = h => [...h[3]].map(c => LETTER_SAY[c]).join(', ');
const headTasks = () => mix(COURSE.heads).slice(0, 8).map((h, i) => { const t = x => ayahWords(x[0], x[1])[0].replace(/ .*/, ''), o = [h, ...mix(COURSE.heads.filter(x => x !== h)).slice(0, 3)], url = wordUrl(wkey(h[0], h[1], 0)); return i % 2 ? { q: 'Послушайте и выберите начало суры', url, ar: true, opts: mix(o.map(x => ({ t: t(x), ok: x === h }))), tell: say14(h) } : { ...T.ask('Как это прочитать?', t(h), o.map(x => ({ t: say14(x), ok: x === h })), say14(h)), say: url }; });
const signTasks = signs => mix(signs).map((s, i) => i % 2 ? T.ask(`Какой знак: ${s[1]}?`, '', [s, ...others(s, signs)].map(x => ({ t: x[0], ok: x === s })), `${s[0]} — ${s[1]}`, null, true) : T.ask('Что значит этот знак?', s[0], [s, ...others(s, signs, 2)].map(x => ({ t: x[1], ok: x === s })), s[1]));
const qalTask = () => { const g = one(COURSE.rules.qal), w = e => ayahWords(e[0], e[1])[e[2]], o = [g, ...mix(COURSE.rules.noqal).slice(0, 3)]; return { ...T.ask('В каком слове есть калькаля?', '', o.map(e => ({ t: w(e), ok: e === g })), `Калькаля в слове ${w(g)}`, null, true), say: wordUrl(wkey(...g)) }; };
const pairTasks = d => { const set = [...d.set].map(c => LET.find(l => l.c === c)), out = []; let bag = []; for (let i = 0; i < 9; i++) { if (!bag.length) bag = mix(set); const l = bag.pop(); out.push({ l: l.c, q: 'Какую букву назвал чтец?', url: nameUrl(l.c), ar: true, keep: true, opts: set.map(x => ({ t: x.c, ok: x === l })), tell: `Это «${l.name}» ${l.c}` }); } return out; };
const silentTasks = () => { const ws = []; for (let s = 114; s > 60; s--) QURAN.s[s - 1].forEach((t, a) => t.split('|').forEach((w, i) => { const c = w.replace(/ .*/, ''); if (bare(c).length < 8 && (/و[\u0652]?ا\u06df$/.test(c) || (/^ٱل[^ل\u064b-\u0652][\u064b-\u0650]*\u0651/.test(c)))) ws.push([c, s, a + 1, i]); }));
  const A = mix(ws.filter(w => w[0].endsWith('\u06df'))).slice(0, 4), B = mix(ws.filter(w => !w[0].endsWith('\u06df'))).slice(0, 4);
  return mix([...A.map(w => [w, 'ا']), ...B.map(w => [w, 'ل'])]).map(([w, c]) => ({ ...T.ask('Какая буква пишется, но не читается?', w[0], [...new Set([c, ...mix([...bare(w[0])].filter(x => x !== c && !'ٱا'.includes(x) && /[\u0621-\u064a]/.test(x)))])].slice(0, 4).map(t => ({ t, ok: t === c })), c === 'ا' ? 'Алиф после «вав» в конце глагола не читается' : 'Лям артикля сливается со следующей буквой', null, true), say: wordUrl(wkey(w[1], w[2], w[3])) })); };
const SPOT = { 'Сакт': 'Короткая пауза без вдоха', 'Ималя': '«а» наклоняется к «э»', 'Ишмам': 'Губы округляются без звука', 'Тасхиль': 'Вторая хамза звучит мягко' };
const spotTasks = () => mix(SPECIAL.places).map(([s, a, k, d]) => { const ws = ayahWords(s, a), i = Math.max(0, ws.findIndex(w => /[\u06dc\u06ea-\u06ec]/.test(w))), from = Math.max(0, i - 1); return { q: 'Что особенного в этом месте?', big: ws.slice(from, i + 2).map((w, j) => from + j === i ? `<mark>${w}</mark>` : w).join(' '), phrase: true, from: `Сура ${SURAHS[s - 1][0]}, аят ${a}`, keep: true, opts: Object.entries(SPOT).map(([n, t]) => ({ t, ok: n === k })), tell: `${k}: ${SPOT[k].toLowerCase()}`, say: ayahUrl(s, a) }; });
const ruleTasks = r => r === SILENT ? silentTasks() : r === SPECIAL ? spotTasks() : r.exam ? mix(TAJWID.flatMap(x => x.sets ? x.sets.slice(-1).flatMap(s => setTasks(s, 2)) : [])).concat(headTasks().slice(0, 1), signTasks(TAJWID.find(x => x.signs).signs).slice(0, 2), [qalTask()], tapTasks(['ik', 'iq', 'ql', 'm4', 'm6'], 5))
  : r.signs ? signTasks(r.signs) : r.heads ? headTasks() : [...r.sets.flatMap(s => setTasks(s, r.sets.length > 1 ? 5 : 8)), ...tapTasks({ t2: ['ik'], t3: ['iq', 'ik'], t5: ['m4', 'm6'] }[r.id] || [], 4)];
const wordTasks = k => { const w = mix(COURSE.words[k]).map(([t, s, a, i]) => ({ t, k: wkey(s, a, i) })), b = w.filter(buildable), pick = (n, m) => w.slice(n, n + m), hk = w.slice(20).map(T.haraka).filter(Boolean), ms = b.slice(8, 24).map(T.miss).filter(x => !x.few);
  return [T.read(w[0]), T.hearWord(w[1], pick(30, 12).concat(w[1])), T.read(w[2]), T.match(pick(3, 3)), ...ms.slice(0, 2), T.read(w[6]), ...hk.slice(0, 2), T.hearWord(w[7], pick(42, 12).concat(w[7])), ...(b[0] ? [T.build(b[0], false)] : []), T.read(w[8]), T.match(pick(9, 3)), T.read(w[12])]; };
const TAPS = { ik: 'где «н» или «м» читается скрыто, в нос', iq: 'где «н» превращается в «м»', ql: 'где есть калькаля', m4: 'где тянут четыре или пять счётов', m6: 'где тянут шесть счётов' };
const tapTasks = (kinds, n) => { const found = []; for (const k of kinds) { const o = []; for (let s = 114; s > 49 && o.length < 40; s--) QURAN.s[s - 1].forEach((t, a) => { const ws = t.split('|'); if (ws.length < 3 || ws.length > 8) return; const h = tint(ws), hit = h.map((x, i) => x.includes(`j-${k}"`) ? i : -1).filter(i => i >= 0); if (hit.length === 1) o.push({ kind: 'tap', q: `Нажмите на слово, ${TAPS[k]}`, ws, hit: hit[0], html1: h, say: ayahUrl(s, a + 1), from: `Сура ${SURAHS[s - 1][0]}, аят ${a + 1}`, tell: `Здесь: ${ws[hit[0]]}` }); }); found.push(mix(o)); } const out = []; for (let i = 0; found.length && out.length < n && i < 40; i++) { const x = found[i % found.length].pop(); if (x) out.push(x); } return out; };
const mixTasks = () => mix(L.reading.filter(r => !['signs', 'tajwid'].includes(r.kind)).flatMap(r => mix(readingTasks(r)).slice(0, r.kind === 'al' ? 1 : 2))).slice(0, 15);

/* ---------- общее меню ---------- */
const ICON = { map: '<path d="M6 21V5l6-2 6 2v16M6 21h12M10 21v-6a2 2 0 0 1 4 0v6"/>', review: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>', st7: '<path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>', help: '<path d="M5 4h11l3 3v13H5zM9 10h6M9 14h6"/>', set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>' };
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const NAV = cur => { const d = due().length; return `<nav class="nav" aria-label="Разделы">${[['map', 'Путь'], ['review', 'Повторить'], ['st7', 'Коран'], ['help', 'Справка'], ['set', 'Настройки']].map(([k, t]) => `<a href="#${k}"${k === cur ? ' aria-current="page"' : ''}>${svg(k)}<span>${t}</span>${k === 'review' && d ? `<i>${d > 99 ? '99+' : d}</i>` : ''}</a>`).join('')}</nav>`; };

/* ---------- главная: маршрут из семи ступеней ---------- */
const stars = n => [1, 2, 3].map(i => `<i class="s${i <= n ? ' on' : ''}"></i>`).join('');
const ARCH = l => `<div class="arch"><svg viewBox="0 0 300 360" aria-hidden="true"><defs><pattern id="kh" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M22 3l5.6 5.4h7.8v7.8L41 22l-5.6 5.6v7.8h-7.8L22 41l-5.6-5.6H8.6v-7.8L3 22l5.6-5.6V8.6h7.8z" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/></pattern></defs>
    <path d="M0 0h300v360H0z" fill="#086664"/><path d="M0 0h300v360H0z" fill="url(#kh)"/><path d="M24 360V170C24 96 96 70 150 14c54 56 126 82 126 156v190z" fill="#ffd25e"/><path d="M40 360V174C40 108 104 84 150 38c46 46 110 70 110 136v186z" fill="#fff"/><path d="M40 360V174C40 108 104 84 150 38v22C108 100 58 118 58 180v180z" fill="#cfe9e6"/></svg><span class="ar">${l}</span></div>`;
// неделя и дневная цель
const WEEK = () => { const t = new Date(), mon = new Date(t); mon.setDate(t.getDate() - (t.getDay() + 6) % 7); const c = S.log[day()] || 0, left = S.goal - c;
  return `<div class="week"><div class="ring" style="--p:${Math.min(100, c / S.goal * 100)}" role="img" aria-label="Сегодня ${c} из ${S.goal}"><b>${c}</b></div><div><h2>${left > 0 ? `Сегодня ещё ${left} ${plural(left, 'занятие', 'занятия', 'занятий')}` : 'Цель на сегодня выполнена'}</h2><ol>${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map((d, i) => { const x = new Date(mon); x.setDate(mon.getDate() + i); const k = day(x); return `<li class="${S.days.includes(k) ? 'on' : ''}${k === day() ? ' now' : ''}"><i></i>${d}</li>`; }).join('')}</ol></div></div>`; };
const viewMap = () => {
  const g = goal(), sum = Object.values(S.stars).reduce((a, b) => a + b, 0), n = streak(), begun = LEVELS.some(l => done(l.id)) || pagesRead() > 0;
  const letters = LEVELS.filter(l => l.kind === 'letter' && done(l.id)).length, d = due().length, lv = LEVELS[next()];
  app.innerHTML = `<section class="hero"><div class="wrap"><div class="say">
    <h1>От первой буквы до всего Корана</h1>
    <p>${begun ? `Ступень ${g.st} из 7. Дальше: ${g.title[0].toLowerCase() + g.title.slice(1)}.` : 'Семь ступеней по порядку. Начинаете с алифа, заканчиваете чтением всех 114 сур. Арабский знать не нужно.'}</p>
    <div class="ex" style="justify-content:start"><button class="btn" id="go">${begun ? 'Продолжить' : 'Начать с алифа'}</button>${begun ? (d ? `<button class="btn alt" id="rev">Повторить: ${d} ${plural(d, 'тема', 'темы', 'тем')}</button>` : '') : '<button class="btn alt" id="plc">Я уже что-то умею</button>'}</div>
  </div>${ARCH(lv && lv.kind === 'letter' ? lv.label : 'ق')}</div></section>
  ${begun ? `<section class="daily"><div class="wrap">${WEEK()}<div class="stats"><span><b>${letters}</b>из 28 букв</span><span><b>${LEVELS.filter(l => done(l.id)).length}</b>из ${LEVELS.length} уровней</span><span><b>${pagesRead()}</b>из 604 страниц</span><span><b>${n}</b>${plural(n, 'день', 'дня', 'дней')} подряд</span></div></div></section>` : ''}
  <section class="world w1"><div class="wrap"><h2>Весь путь</h2><ol class="route">${STAGES.map((s, i) => { const [a, b] = stageStat(i + 1), full = a >= b, now = g.st === i + 1; return `<li class="${full ? 'full' : now ? 'cur' : ''}"><button data-st="${i + 1}"><span class="k"><i></i><b>${i + 1}</b></span><span class="tx"><b>${s.t}</b><span>${s.d}</span><span class="pr"><i style="width:${a ? Math.max(3, a / b * 100) : 0}%"></i></span><small>${full ? 'Пройдено' : `${a} из ${b} ${['', 'уровней', 'уровней', 'уровней', 'уровней', 'шагов', 'сур', 'страниц'][i + 1]}`}${now ? '. Вы здесь' : ''}</small></span></button></li>`; }).join('')}</ol></div></section>${NAV('map')}`;
  $('#go').onclick = () => location.hash = g.hash;
  const rv = $('#rev'), pl = $('#plc'); if (rv) rv.onclick = () => location.hash = 'review'; if (pl) pl.onclick = () => location.hash = 'place';
  $$('[data-st]').forEach(b => b.onclick = () => location.hash = 'st' + b.dataset.st);
};

/* ---------- страница ступени ---------- */
const mapNodes = w => {
  const ls = LEVELS.map((l, i) => ({ ...l, n: i })).filter(l => l.w === w), nx = next(), step = 104, H = ls.length * step + 10;
  const pos = ls.map((_, i) => [50 + 32 * Math.sin(i * .9), i * step + 52]);
  const d = pos.map(([x, y], i) => i ? `C${pos[i - 1][0]} ${pos[i - 1][1] + step / 2} ${x} ${y - step / 2} ${x} ${y}` : `M${x} ${y}`).join('');
  return `<div class="path" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#ffffff66" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${ls.map((l, i) => {
    const st = S.stars[l.id] || 0, ok = open(l.n);
    return `<button class="node k-${l.kind}${done(l.id) ? ' done' : ''}${l.n === nx ? ' now' : ''}" style="left:${pos[i][0]}%;top:${pos[i][1]}px" data-lv="${l.n}" aria-disabled="${!ok}" aria-label="${l.title}${ok ? '' : ', закрыто'}${st ? `, звёзд: ${st}` : ''}"><i></i><span class="ar">${l.label}</span>${st ? `<small>${stars(st)}</small>` : ''}</button>`;
  }).join('')}</div>`;
};
const rowsOf = ls => `<div class="list">${ls.map(l => { const n = LEVELS.indexOf(l), ok = open(n), st = S.stars[l.id] || 0; return `<button class="row${done(l.id) ? ' done' : ''}${n === next() ? ' cur' : ''}" data-lv="${n}" aria-disabled="${!ok}"><span class="k"><i></i><span class="ar">${l.label}</span></span><span><b>${l.title}</b><small>${st ? stars(st) : done(l.id) ? 'Пройдено' : ok ? 'Открыто' : 'Откроется после предыдущего'}</small></span></button>`; }).join('')}</div>`;
const viewStage = n => {
  if (n > 5 && !window.QURAN) return need(() => viewStage(n));
  const s = STAGES[n - 1], [a, b] = stageStat(n); let body = '';
  if (n === 1) body = mapNodes(1);
  else if (n < 6) body = rowsOf(LEVELS.filter(l => l.w === n));
  else if (n === 6) body = `<p class="lead">Здесь нет очков: спокойное чтение вслед за чтецом. Слушать можно с первого дня.</p><div class="list">${SHORT.map(x => `<button class="row${S.read[x] ? ' done' : ''}" data-h="s${x}"><span class="k"><i></i><span class="ar">${x}</span></span><span><b>${SURAHS[x - 1][0]}</b><small>${SURAHS[x - 1][1]}, ${QURAN.s[x - 1].length} ${plural(QURAN.s[x - 1].length, 'аят', 'аята', 'аятов')}</small></span><small>${S.mem[x] >= QURAN.s[x - 1].length ? 'Наизусть' : S.read[x] ? 'Прочитана' : ''}</small></button>`).join('')}</div>`;
  else {
    const left = 604 - pagesRead(), jp = juzPages(), when = () => { const d = new Date(); d.setDate(d.getDate() + Math.ceil(left / S.pace)); return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }); };
    body = `<div class="khatm"><div><p class="lead">${left ? `Прочитано ${pagesRead()} из 604 страниц. Закладка на странице ${S.bm}.` : 'Вы прочитали весь Коран. Можно начать новое чтение с первой страницы.'}</p><button class="btn" data-h="q${S.bm}">${pagesRead() ? 'Читать дальше' : 'Открыть первую страницу'}</button></div>
      ${left ? `<label>Сколько страниц в день <select id="pace">${[1, 2, 3, 5, 10, 20].map(x => `<option${x === S.pace ? ' selected' : ''}>${x}</option>`).join('')}</select><span id="when">Закончите примерно ${when()}</span></label>` : '<button class="btn alt" id="anew">Начать новое чтение</button>'}</div>
      <h3>Тридцать джузов</h3><div class="juz">${jp.map(([f, t], i) => { let c = 0; for (let p = f; p <= t; p++) if (S.pages[p]) c++; return `<button data-h="q${f}" aria-label="Джуз ${i + 1}, прочитано ${c} из ${t - f + 1} страниц"><b>${i + 1}</b><span class="pr"><i style="width:${c / (t - f + 1) * 100}%"></i></span></button>`; }).join('')}</div>
      <h3>Все суры</h3><input id="find" type="search" placeholder="Название или номер суры" aria-label="Найти суру"><div class="list" id="surahs">${SURAHS.map(([t, m], i) => `<button class="row" data-h="q${pageOf(i + 1, 1)}-${i + 1}" data-f="${i + 1} ${t.toLowerCase()} ${m.toLowerCase()}"><span class="k"><i></i><span class="ar">${i + 1}</span></span><span><b>${t}</b><small>${m}, ${QURAN.s[i].length} ${plural(QURAN.s[i].length, 'аят', 'аята', 'аятов')}, стр. ${pageOf(i + 1, 1)}</small></span></button>`).join('')}</div>`;
    setTimeout(() => { const p = $('#pace'); if (p) p.onchange = () => { S.pace = +p.value; save(); $('#when').textContent = 'Закончите примерно ' + when(); }; const f = $('#find'); if (f) f.oninput = () => $$('[data-f]').forEach(r => r.hidden = !r.dataset.f.replace(/[- ]/g, '').includes(f.value.trim().toLowerCase().replace(/[- ]/g, ''))); const w = $('#anew'); if (w) w.onclick = () => { S.pages = {}; S.bm = 1; save(); viewStage(7); }; });
  }
  app.innerHTML = `<section class="world full w${n}"><div class="wrap"><button class="back">Весь путь</button><h1>${n}. ${s.t}</h1><p>${s.d}</p>${b && n < 6 ? `<p class="cnt">${a} из ${b}</p>` : ''}${body}${n < 7 ? `<button class="row nextst" data-h="st${n + 1}"><span class="k"><i></i><span class="ar">${n + 1}</span></span><span><b>Следующая ступень: ${STAGES[n].t}</b><small>${STAGES[n].d}</small></span></button>` : ''}</div></section>${NAV(n === 7 ? 'st7' : 'map')}`;
  $('.back').onclick = () => location.hash = 'map';
  $$('[data-lv]').forEach(x => x.onclick = () => open(+x.dataset.lv) ? location.hash = LEVELS[x.dataset.lv].id : toast('Сначала пройдите предыдущий уровень.'));
  $$('[data-h]').forEach(x => x.onclick = () => location.hash = x.dataset.h);
  const cur = $('.node.now') || $('.row.cur'); if (cur && a) cur.scrollIntoView({ block: 'center', behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
};

/* ---------- экран урока ---------- */
const shell = (pct, body, under) => {
  app.innerHTML = `<div class="play"><div class="top"><button class="x" aria-label="Закрыть урок">×</button><div class="bar"><i style="width:${pct}%"></i></div></div><div class="body">${body}</div><div class="under">${under}</div></div>`;
  $('.x').onclick = () => { const l = LEVELS.find(x => '#' + x.id === location.hash); const h = location.hash.slice(1); location.hash = l ? 'st' + l.w : h.startsWith('game') || h === 'review' ? (h === 'review' ? 'map' : 'review') : /^m\d/.test(h) ? 's' + h.slice(1) : 'map'; }; scrollTo({ top: 0, behavior: 'instant' });
};
const wordBtns = (ws, c) => `<div class="words">${ws.map(w => `<button class="w ar" data-k="${w.k}" aria-label="Слушать слово ${w.t}">${c ? paint(w.t, c) : w.t}</button>`).join('')}</div>`;
const bindWords = () => $$('[data-k]').forEach(b => b.onclick = () => play(wordUrl(b.dataset.k), b));
const NEXT = t => `<button class="btn" id="next">${t}</button>`;

// урок буквы: четыре коротких экрана вместо одного длинного
const say3 = (c, big) => `<div class="says"><button class="sayb" data-v="n" aria-label="Послушать название буквы">${EAR}<span>Название</span></button><button class="sayb" data-v="v" aria-label="Послушать букву с огласовками">${EAR}<span>а, и, у</span></button></div>`;
const bindSay = (c, root = document) => $$('[data-v]', root).forEach(b => b.onclick = () => play(b.dataset.v === 'n' ? nameUrl(c) : vowUrl(c), b));
const formsOf = c => `<div class="forms">${['отдельно', 'начало', 'середина', 'конец'].map((t, p) => `<div><span class="ar">${form(c, p)}</span>${t}</div>`).join('')}</div>`;
const introLetter = (i, go) => {
  const l = LET[i], m = LETTER_MORE[l.c], nm = L.names[l.c], solo = L.nojoin.includes(l.c); let k = 0;
  const pages = [
    () => [`<h2>Послушайте букву</h2><div class="board"><span class="glyph ar">${l.c}</span><b>${l.name}</b></div>${say3(l.c)}<p class="hint ink">${l.how}</p>`, () => { bindSay(l.c); play(nameUrl(l.c), $('[data-v="n"]')); }],
    () => [`<h2>Где рождается звук</h2><div class="where">${MOUTH(l.c)}</div><div class="tips"><p><b>Попробуйте.</b> ${m.try}</p><p class="miss"><b>Частая ошибка.</b> ${m.miss}</p></div>${say3(l.c)}`, () => bindSay(l.c)],
    () => [`<h2>Как выглядит в слове</h2>${formsOf(l.c)}${solo ? '<p class="hint">Со следующей буквой не соединяется.</p>' : '<p class="hint">Главная часть и точки сохраняются, хвостик виден в конце.</p>'}<h3>Не путайте</h3><div class="alike">${[l.c, ...m.alike].map(c => `<button class="al${c === l.c ? ' me' : ''}" data-n="${c}"><span class="ar">${c}</span>${nameOf[c]}</button>`).join('')}</div><p class="hint">Нажимайте на буквы и сравнивайте звук.</p>`, () => $$('[data-n]').forEach(b => b.onclick = () => play(nameUrl(b.dataset.n), b))],
    () => [`<h2>Буква в словах Корана</h2><p class="hint">Нажмите на слово и найдите в нём звук буквы «${l.name}».</p><div class="words big">${D.letters[l.c].map(w => `<button class="w ar" data-k="${w.k}" aria-label="Слушать слово ${w.t}">${paint(w.t, l.c)}</button>`).join('')}</div>${nm ? `<button class="link" data-k="${D.names[nm[0]].k}">Эта буква в начале суры: ${nm[1]}</button>` : ''}`, bindWords]
  ];
  const show = () => { stop(); const [html, bind] = pages[k](); shell(2 + k * 2, `${html}<div class="dots" aria-label="Экран ${k + 1} из 4">${pages.map((_, j) => `<i class="${j === k ? 'on' : ''}"></i>`).join('')}</div>`, `${NEXT(k < 3 ? 'Дальше' : 'К заданиям')}${k ? '<button class="btn alt" id="bk">Назад</button>' : ''}`); bind(); $('#next').onclick = () => { if (k < 3) { k++; show(); } else go(); }; if (k) $('#bk').onclick = () => { k--; show(); }; };
  show();
};
const vowelGrid = () => `<h3>Любая буква с тремя огласовками</h3><p class="hint">Кари называет букву, огласовку и звук: фатха, касра, дамма.</p><div class="grid28">${LET.map(l => `<button data-g="${l.c}" aria-label="${l.name} с огласовками"><span class="ar">${l.c}</span></button>`).join('')}</div>`;
const bindGrid = () => $$('[data-g]').forEach(b => b.onclick = () => play(vowUrl(b.dataset.g), b));
const introReading = (r, go) => {
  const ws = r.kind === 'al' ? [...AL.filter(w => w.moon).slice(0, 3), ...AL.filter(w => !w.moon).slice(0, 3)] : r.words ? D.drills[r.words].slice(0, 6) : [];
  shell(4, `<h2>${r.name}</h2><div class="text">${r.text.map(t => `<p>${t}</p>`).join('')}</div>
    ${r.ex.length ? `<div class="ex">${r.ex.map(e => `<div><span class="ar">${e[0]}</span>${e[1]}</div>`).join('')}</div>` : ''}
    ${r.signs ? `<div class="signs">${r.signs.map(s => `<div><span class="ar">${s[0]}</span><span>${s[1]}</span></div>`).join('')}</div>` : ''}
    ${r.rules ? r.rules.map(x => `<div class="rule"><b>${x[0]}</b><span class="ar">${[...x[1]].join(' ')}</span>${x[2]}</div>`).join('') : ''}
    ${ws.length ? `<p class="hint">Прочитайте слово сами, потом нажмите и сверьтесь с чтецом.</p>${wordBtns(ws)}` : ''}${['fatha', 'kasra', 'damma'].includes(r.kind) ? vowelGrid() : ''}`, NEXT('К заданиям'));
  bindWords(); bindGrid(); $('#next').onclick = go;
};

const KIND = {
  grid: { html: t => `<div class="gridt">${t.cells.map((c, i) => `<button class="opt ar" data-c="${i}">${c.t}</button>`).join('')}</div>`, bind: (t, end) => { let left = t.cells.filter(c => c.ok).length, slip = 0; $$('[data-c]').forEach(b => b.onclick = () => { if (t.cells[b.dataset.c].ok) { b.classList.add('good'); b.disabled = true; if (!--left) { $$('[data-c]').forEach(x => x.disabled = true); end(slip < 2); } } else { slip++; b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 450); } }); } },
  order: { html: t => `<div class="row4 ar" aria-hidden="true">${t.items.map(() => '<span></span>').join('')}</div><div class="tiles">${mix(t.items).map(c => `<button class="opt ar" data-o="${c}">${c}</button>`).join('')}</div>`, bind: (t, end) => { let k = 0, slip = 0; const box = $$('.row4 span'); $$('[data-o]').forEach(b => b.onclick = () => { if (b.dataset.o === t.items[k]) { box[k].textContent = b.dataset.o; box[k].className = 'fill'; b.disabled = true; play(nameUrl(b.dataset.o)); if (++k === t.items.length) end(slip < 2); } else { slip++; b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 450); } }); } },
  flip: { html: t => `<div class="flips">${t.cards.map((c, i) => `<button class="card" data-f="${i}" aria-label="Закрытая карточка"><span class="${c.ar ? 'ar' : ''}">${c.t}</span></button>`).join('')}</div>`, bind: (t, end) => { let a = null, lock = false, left = t.cards.length / 2; const show = (b, on) => { b.classList.toggle('up', on); b.setAttribute('aria-label', on ? t.cards[b.dataset.f].t : 'Закрытая карточка'); }; $$('[data-f]').forEach(b => b.onclick = () => { if (lock || b === a || b.classList.contains('done')) return; show(b, true); const c = t.cards[b.dataset.f]; if (c.ar) play(nameUrl(c.k)); if (!a) { a = b; return; } const p = a; a = null; if (t.cards[p.dataset.f].k === c.k) { [p, b].forEach(x => x.classList.add('done')); if (!--left) end(true); } else { lock = true; setTimeout(() => { show(p, false); show(b, false); lock = false; }, 900); } }); } },
  match: { html: t => `<div class="pairs"><div>${mix(t.ws).map(w => `<button class="opt snd" data-a="${w.k}" aria-label="Послушать слово">${EAR}</button>`).join('')}</div><div>${mix(t.ws).map(w => `<button class="opt ar" data-b="${w.k}">${w.t}</button>`).join('')}</div></div>`, bind: (t, end) => { let a = null, left = t.ws.length, slip = 0; $$('[data-a]').forEach(e => e.onclick = () => { $$('[data-a]').forEach(x => x.classList.remove('sel')); a = e; e.classList.add('sel'); play(wordUrl(e.dataset.a)); }); $$('[data-b]').forEach(e => e.onclick = () => { if (!a) return toast('Сначала нажмите на звук слева.'); if (a.dataset.a === e.dataset.b) { [a, e].forEach(x => { x.classList.remove('sel'); x.classList.add('good', 'gone'); x.disabled = true; }); a = null; if (!--left) end(slip < 2); } else { slip++; e.classList.add('wrong'); setTimeout(() => e.classList.remove('wrong'), 450); } }); }, skip: true },
  read: { html: t => `<div class="glyph ar rd">${t.w.t}</div><button class="t main" id="chk">Проверить себя</button><div class="opts two" hidden id="self"><button class="opt" data-r="1">Получилось</button><button class="opt" data-r="0">Ещё потренирую</button></div>`, bind: (t, end) => { $('#chk').onclick = e => { play(wordUrl(t.w.k), e.currentTarget); $('#self').hidden = false; e.currentTarget.textContent = 'Послушать ещё раз'; }; $$('[data-r]').forEach(b => b.onclick = () => end(true, false, b.dataset.r === '0')); } },
  tap: { html: t => `<div class="taps">${t.ws.map((w, i) => `<button class="opt qr" data-w="${i}">${w}</button>`).join('')}</div><p class="hint">${t.from}</p>`, bind: (t, end) => { $$('[data-w]').forEach(b => b.onclick = () => { const ok = +b.dataset.w === t.hit; $$('[data-w]').forEach((x, i) => { x.disabled = true; x.innerHTML = t.html1[i]; if (i === t.hit) x.classList.add('good'); }); if (!ok) b.classList.add('wrong'); end(ok); }); } },
  trace: { html: () => '<div class="pad"><canvas width="560" height="560" id="cv" aria-label="Поле для обводки буквы"></canvas></div><div class="words"><button class="t" id="clr">Стереть</button><button class="t main" id="okk">Готово</button></div><button class="link" id="pass">Пропустить</button>', bind: (t, end) => {
    const cv = $('#cv'), g = cv.getContext('2d', { willReadFrequently: true }), N = 560, css = getComputedStyle(document.documentElement), ink = document.createElement('canvas'), k = ink.getContext('2d', { willReadFrequently: true }), mk = document.createElement('canvas'), m = mk.getContext('2d', { willReadFrequently: true }); ink.width = ink.height = mk.width = mk.height = N; let mask = null, last = null, used = false;
    const draw = () => { g.clearRect(0, 0, N, N); g.globalAlpha = .22; g.drawImage(mk, 0, 0); g.globalAlpha = 1; g.drawImage(ink, 0, 0); };
    const setup = () => { m.clearRect(0, 0, N, N); m.fillStyle = getComputedStyle(cv).color; m.textAlign = 'center'; m.textBaseline = 'alphabetic'; let size = 400; m.font = `700 ${size}px "Scheherazade New", "Traditional Arabic", serif`; const b = m.measureText(t.c), w = b.actualBoundingBoxLeft + b.actualBoundingBoxRight, h = b.actualBoundingBoxAscent + b.actualBoundingBoxDescent, f = Math.min(400 / w, 400 / h, 2.2); size *= f; m.font = `700 ${size}px "Scheherazade New", "Traditional Arabic", serif`; const c = m.measureText(t.c); m.fillText(t.c, N / 2 + (c.actualBoundingBoxLeft - c.actualBoundingBoxRight) / 2, N / 2 + (c.actualBoundingBoxAscent - c.actualBoundingBoxDescent) / 2); mask = m.getImageData(0, 0, N, N).data; draw(); };
    setup(); document.fonts?.load('700 100px "Scheherazade New"', t.c).then(() => cv.isConnected && !used && setup(), () => {});
    k.lineCap = k.lineJoin = 'round'; k.lineWidth = 46; k.strokeStyle = k.fillStyle = css.getPropertyValue('--pom') || '#b01e43';
    const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * N]; };
    cv.onpointerdown = e => { cv.setPointerCapture?.(e.pointerId); used = true; last = at(e); k.beginPath(); k.arc(...last, 23, 0, 7); k.fill(); draw(); }; cv.onpointermove = e => { if (!last) return; const p = at(e); k.beginPath(); k.moveTo(...last); k.lineTo(...p); k.stroke(); last = p; draw(); }; cv.onpointerup = cv.onpointercancel = () => last = null;
    $('#clr').onclick = () => { k.clearRect(0, 0, N, N); used = false; draw(); }; $('#pass').onclick = () => end(true, true);
    $('#okk').onclick = () => { const d = k.getImageData(0, 0, N, N).data; let all = 0, hit = 0, out = 0; for (let i = 3; i < d.length; i += 16) { const a = mask[i] > 100, b = d[i] > 100; if (a) { all++; if (b) hit++; } else if (b) out++; } const cover = hit / all; if (cover > .72 && out < all * 1.9) { play(t.url0); end(true); } else toast(cover <= .72 ? 'Закрасьте букву целиком, вместе с точками.' : 'Старайтесь не выходить за края. Сотрите и попробуйте ещё раз.'); };
  } }
};
const PRAISE = ['Верно', 'Правильно', 'Так и есть', 'Отлично', 'Точно', 'Хорошо'];
const run = (tasks, done) => {
  const queue = [...tasks], total = tasks.length; let passed = 0, errors = 0; const bySrc = {};
  const step = () => {
    stop(); const t = queue.shift(); if (!t) return done(errors, bySrc);
    let over = false, slipped = false;
    const finish = (ok, skip, later) => {
      if (over) return; over = true;
      if (later) { queue.push({ ...t, again: true }); } else if (skip) passed++; else if (ok) { passed++; if (t.l && S.err[t.l] && !t.again) S.err[t.l]--; }
      else { errors++; if (t.src) bySrc[t.src] = 1; if (t.l) S.err[t.l] = Math.min(9, (S.err[t.l] || 0) + 2); queue.push({ ...t, again: true, opts: t.opts && (t.keep ? t.opts : mix(t.opts)) }); }
      save(); $('.bar i').style.width = passed / total * 100 + '%';
      if (!skip) ding(ok); $('.under').classList.add(later || skip ? 'st-skip' : ok ? 'st-ok' : 'st-no');
      const m = $('#msg'); m.className = ok ? 'good' : 'wrong'; m.textContent = later ? 'Хорошо, вернёмся к этому слову в конце' : skip ? 'Пропущено' : ok ? one(PRAISE) + (t.tell && ok ? '. ' + t.tell : '') : 'Пока нет. ' + t.tell + '. Повторим в конце.';
      if (!skip && !later && (t.say || t.sayRight)) play(t.say || wordUrl(t.sayRight));
      const n = $('#next'); n.hidden = false; n.focus({ preventScroll: true });
    };
    const src = t.url || (t.audio && wordUrl(t.audio)), sound = src ? `<button class="ear" id="ear" aria-label="Послушать ещё раз">${EAR}</button>` : '';
    let inner = t.html || ''; const K = KIND[t.kind]; if (K) inner = K.html(t); window.ALIF && (window.ALIF.now = t);
    if (t.opts) inner += `<div class="opts">${t.opts.map((o, i) => `<button class="opt${t.ar ? ' ar' : ''}" data-i="${i}">${o.t}</button>`).join('')}</div>`;
    if (t.build) {
      const right = parts(t.build), extra = mix(WORDS.flatMap(w => parts(w.t)).filter(p => !right.includes(p))).slice(0, right.length > 3 ? 1 : 2);
      inner = `${t.model ? `<div class="ar" style="font-size:52px">${t.model}</div>` : ''}<button class="slot ar" id="slot" aria-label="Собранное слово, нажмите, чтобы убрать последнюю букву"></button><div class="tiles">${mix([...right, ...extra]).map(p => `<button class="opt ar" data-p="${p}">${p}</button>`).join('')}</div>`;
    }
    if (t.pairs) inner = `<div class="pairs"><div>${mix(t.pairs).map(p => `<button class="opt ar" data-a="${p[0]}">${p[0]}</button>`).join('')}</div><div>${mix(t.pairs).map(p => `<button class="opt" data-b="${p[0]}">${p[1]}</button>`).join('')}</div></div>`;
    shell(passed / total * 100, `<h2>${t.q}</h2>${t.hint ? `<p class="hint">${t.hint}</p>` : ''}${t.big ? t.phrase ? `<div class="phrase">${t.big}</div><p class="hint">${t.from}</p>` : `<div class="glyph ar"${bare(t.big).length > 3 ? ' style="font-size:76px"' : ''}>${t.big}</div>` : ''}${sound}${inner}${src || K?.skip ? '<button class="link" id="skip">Не могу слушать, пропустить</button>' : ''}`, `<p id="msg" role="status"></p><button class="btn" id="next" hidden>Дальше</button>`);
    $('#next').onclick = step;
    if (src) { const e = $('#ear'), p = () => play(src, e); e.onclick = p; p(); } if ($('#skip')) $('#skip').onclick = () => finish(true, true); if (K) K.bind(t, finish);
    if (t.opts) $$('[data-i]').forEach(b => b.onclick = () => {
      if (over) return; const ok = !!t.opts[b.dataset.i].ok;
      $$('[data-i]').forEach(x => { x.disabled = true; if (t.opts[x.dataset.i].ok) x.classList.add('good'); }); if (!ok) b.classList.add('wrong');
      finish(ok);
    });
    if (t.build) {
      const got = [], slot = $('#slot'), draw = () => slot.textContent = got.map(g => g.dataset.p).join('');
      slot.onclick = () => { if (over || !got.length) return; got.pop().disabled = false; draw(); };
      $$('[data-p]').forEach(b => b.onclick = () => {
        if (over) return; got.push(b); b.disabled = true; draw();
        if (got.length === parts(t.build).length) { const ok = got.map(g => g.dataset.p).join('') === parts(t.build).join(''); slot.style.color = ok ? 'var(--ok)' : 'var(--bad)'; $$('[data-p]').forEach(x => x.disabled = true); finish(ok); }
      });
      const css = document.createElement('style'); css.textContent = '.tiles .opt:disabled{opacity:.25}'; $('.body').append(css);
    }
    if (t.pairs) {
      let a = null, b = null, left = t.pairs.length;
      const check = () => {
        if (!a || !b) return; const x = a, y = b; a = b = null; [x, y].forEach(e => e.classList.remove('sel'));
        if (x.dataset.a === y.dataset.b) { [x, y].forEach(e => { e.classList.add('good', 'gone'); e.disabled = true; }); if (!--left) { if (slipped) { errors++; } finish(true); } }
        else { slipped = true; S.err[x.dataset.a] = Math.min(9, (S.err[x.dataset.a] || 0) + 1); [x, y].forEach(e => { e.classList.add('wrong'); setTimeout(() => e.classList.remove('wrong'), 500); }); }
      };
      $$('[data-a]').forEach(e => e.onclick = () => { a?.classList.remove('sel'); a = e; e.classList.add('sel'); check(); });
      $$('[data-b]').forEach(e => e.onclick = () => { b?.classList.remove('sel'); b = e; e.classList.add('sel'); check(); });
    }
  };
  step();
};
const win = (title, errors, id, again) => {
  const n = errors === 0 ? 3 : errors < 3 ? 2 : 1; today();
  if (id) { S.stars[id] = Math.max(S.stars[id] || 0, n); if (!id.startsWith('g')) plan(id, n > 1); } save();
  shell(100, `<div class="win">${Array.from({ length: 14 }, (_, i) => `<u style="--a:${i * 25.7}deg;--d:${(i % 4) * .06}s"></u>`).join('')}<div class="three">${stars(n)}</div></div><h2>${title}</h2><p class="hint">${errors ? `Ошибок: ${errors}. ${n < 3 && id ? 'Пройдите ещё раз без ошибок, и будет три звезды.' : 'Эти буквы чаще встретятся в повторении.'}` : 'Без единой ошибки.'}</p>${stageEnd(id)}`,
    `${nextBtn(id)}<button class="btn alt" id="re">Ещё раз</button>`);
  bindNext(id); $('#re').onclick = again;
};
const after = id => { const i = LEVELS.findIndex(l => l.id === id); return id && i >= 0 ? LEVELS[i + 1] || { id: 'st6', title: 'Короткие суры', w: 6 } : null; };
const stageEnd = id => { const nx = after(id), me = LEVELS.find(l => l.id === id); return nx && me && nx.w !== me.w ? `<p class="hint">Ступень «${STAGES[me.w - 1].t}» закончена. Впереди «${STAGES[nx.w - 1].t}».</p>` : ''; };
const nextBtn = id => { const nx = after(id); return NEXT(nx ? 'Дальше: ' + nx.title : location.hash.startsWith('#game') ? 'К играм' : 'На главную'); };
const bindNext = id => { const nx = after(id); $('#next').onclick = () => location.hash = nx ? nx.id : location.hash.startsWith('#game') ? 'review' : 'map'; };
const introText = (h, text, more, go) => { shell(4, `<h2>${h}</h2><div class="text">${text.map(t => `<p>${t}</p>`).join('')}</div>${more}`, NEXT('К заданиям')); $('#next').onclick = go; $$('[data-u]').forEach(b => b.onclick = () => play(b.dataset.u, b)); };
const introRule = (r, go) => {
  let more = '';
  if (r.signs) more = `<div class="signs">${r.signs.map(s => `<div><span class="ar">${s[0]}</span><span>${s[1]}</span></div>`).join('')}</div>`;
  else if (r.heads) more = `<div class="words">${COURSE.heads.map(h => `<button class="w ar" data-u="${wordUrl(wkey(h[0], h[1], 0))}" aria-label="${say14(h)}">${ayahWords(h[0], h[1])[0].replace(/ .*/, '')}</button>`).join('')}</div>`;
  else if (r === SPECIAL) more = `<div class="places">${r.places.map(([s, a, k, d]) => `<button data-u="${ayahUrl(s, a)}"><b>${k}</b><span>${d}</span><small>Сура ${SURAHS[s - 1][0]}, аят ${a}. Послушать</small></button>`).join('')}</div>`;
  else if (r === SILENT) more = `<div class="words">${silentTasks().slice(0, 6).map(t => `<button class="w qr" data-u="${t.say}">${t.big}</button>`).join('')}</div>`;
  else more = r.sets.slice(0, r.id === 't3' ? 1 : 9).map(set => `<div class="cases">${[...new Set(setPool(set).map(e => e[3]))].map(k => { const ex = setPool(set).filter(e => e[3] === k).slice(0, 2); return `<div><b>${set.show?.[k] || set.o[k]}</b>${ex.map(e => { const t = ruleTask(set, e), exact = ['noon', 'meem', 'madd'].includes(set.src); return `<button class="w qr${exact ? ' plain' : ''}" data-u="${t.say}" aria-label="Слушать пример">${exact ? tint(ayahWords(e[0], e[1])).slice(e[2], e[2] + (set.pair || set.pairIf === k ? 2 : 1)).join(' ') : t.big}</button>`; }).join('')}</div>`; }).join('')}</div>`).join('') + '<p class="hint">Нажмите на пример и послушайте. Правила на стыке слов звучат в целом аяте.</p>';
  introText(r.name, r.text, more, go);
};
const tasksOf = l => l.kind === 'letter' ? letterTasks(l.i) : l.kind === 'pairs' ? pairTasks(l.d) : l.kind === 'join' ? joinTasks(l.j) : l.rule ? ruleTasks(l.rule) : l.words ? wordTasks(l.words) : l.mix ? mixTasks() : l.kind === 'gate' ? reviewTasks(LET.slice(l.from, l.to), LET.slice(0, l.to), 8) : l.r ? (l.r.kind === 'tajwid' ? [...readingTasks(l.r), qalTask(), qalTask(), ...tapTasks(['ql'], 3)] : readingTasks(l.r)) : [];
const introPairs = (d, go) => { shell(4, `<h2>${d.name}</h2><div class="text">${d.text.map(t => `<p>${t}</p>`).join('')}</div><div class="mouths n${d.set.length}">${[...d.set].map(c => `<button data-n="${c}" aria-label="Послушать: ${nameOf[c]}"><b><span class="ar">${c}</span>${nameOf[c]}</b>${MOUTH(c, { label: false })}</button>`).join('')}</div><p class="hint">Нажимайте на рисунки по очереди и слушайте разницу.</p>`, NEXT('К заданиям')); $$('[data-n]').forEach(b => b.onclick = () => play(nameUrl(b.dataset.n), b)); $('#next').onclick = go; };
const ISTI = 'أَعُوذُ بِٱللَّهِ مِنَ ٱلشَّيْطَـٰنِ ٱلرَّجِيمِ', AUDHU = ['https://everyayah.com/data/Husary_128kbps/audhubillah.mp3', 'https://everyayah.com/data/Alafasy_128kbps/audhubillah.mp3'];
const viewBefore = l => { const [a, b, ...c] = BEFORE.text; shell(4, `<h2>${BEFORE.name}</h2><div class="text"><p>${a}</p><p>${b}</p></div><button class="w qr wide" data-u="0">${ISTI}</button><div class="text"><p>${c[0]}</p></div><button class="w qr wide" data-u="1">${D.surahs[0].ayahs[0].map(w => w.t).join(' ')}</button><div class="text">${c.slice(1).map(t => `<p>${t}</p>`).join('')}</div>`, NEXT('Понятно, дальше')); $$('[data-u]').forEach(x => x.onclick = () => play(x.dataset.u === '0' ? AUDHU : ayahUrl(1, 1), x)); $('#next').onclick = () => { S.steps[l.id] = 1; today(); save(); location.hash = after(l.id).id; }; };
const viewLevel = i => {
  const l = LEVELS[i], again = () => viewLevel(i), end = e => win(l.title + (l.kind === 'gate' ? '' : ': пройдено'), e, l.id, again), go = () => run(tasksOf(l), end);
  if (l.kind === 'letter') introLetter(l.i, go);
  else if (l.kind === 'pairs') introPairs(l.d, go);
  else if (l.kind === 'join') introText(l.j.name, l.j.text, `<div class="ex">${COURSE.join[l.j.len[0]].slice(0, 3).map(x => `<div><span class="ar">${x[0]}</span><span class="ar" style="font-size:26px">${lone(x[0])}</span></div>`).join('')}</div>`, go);
  else if (l.words) need(() => introText(l.title, ['Время читать самому. Сначала прочитайте слово вслух, потом сверьтесь с чтецом.', 'Не торопитесь: ведите взгляд справа налево, буква за буквой, и соединяйте слоги.'], `<div class="words">${mix(COURSE.words[l.words]).slice(0, 4).map(([t, s, a, i]) => `<button class="w ar" data-u="${wordUrl(wkey(s, a, i))}">${t}</button>`).join('')}</div>`, go));
  else if (l.kind === 'before') viewBefore(l);
  else if (l.kind === 'ladder') need(() => viewLadder(l));
  else if (l.rule) need(() => l.rule.exam ? go() : introRule(l.rule, go));
  else if (l.kind === 'gate') go();
  else if (l.r.kind === 'tajwid') need(() => introReading(l.r, go));
  else introReading(l.r, go);
};

/* ---------- повторение по дням: чем лучше помнится тема, тем реже она возвращается ---------- */
const GAPS = [1, 3, 7, 16, 35, 90], plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return day(d); };
const plan = (id, ok) => { const r = S.rev[id], b = r ? (ok ? Math.min(r.b + 1, GAPS.length - 1) : 0) : 0; S.rev[id] = { b, d: plus(GAPS[b]) }; };
const canRev = l => done(l.id) && !['gate', 'before', 'ladder'].includes(l.kind);
const due = () => LEVELS.filter(l => canRev(l) && (!S.rev[l.id] || S.rev[l.id].d <= day()));
const viewReview = () => {
  const d = due(), ls = LEVELS.filter(canRev);
  if (!ls.length) { app.innerHTML = `<section class="world full w1"><div class="wrap"><h1>Повторение</h1><p class="lead">Здесь появятся пройденные буквы и правила. Пройдите первый урок и возвращайтесь завтра.</p><button class="btn" id="go">К первому уроку</button></div></section>${NAV('review')}`; $('#go').onclick = () => location.hash = 'l0'; return; }
  const soon = ls.map(l => S.rev[l.id]?.d).filter(Boolean).sort()[0];
  app.innerHTML = `<section class="world full w1"><div class="wrap"><h1>Повторение</h1><p class="lead">${d.length ? `На сегодня: ${d.length} ${plural(d.length, 'тема', 'темы', 'тем')}. Одно занятие длится пару минут.` : `На сегодня всё повторено. Следующее повторение ${soon ? new Date(soon + 'T12:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) : 'завтра'}.`}</p>
    <div class="ex" style="justify-content:start;margin-top:18px">${d.length ? '<button class="btn" id="due">Повторить сегодняшнее</button>' : ''}<button class="btn alt" id="weak">Потренировать трудные буквы</button></div>
    <h3>Игры</h3><div class="games">${GAMES.map(([k, t, d, ic]) => `<button data-g="${k}"><span class="gi">${ic}</span><b>${t}</b><small>${k === 'min' && S.best ? `Ваш рекорд: ${S.best}` : d}</small></button>`).join('')}</div>
    <h3>Что вы уже знаете</h3><div class="known">${ls.map(l => `<button data-lv="${l.id}" class="b${S.rev[l.id]?.b ?? 0}" aria-label="${l.title}"><span class="ar">${l.label}</span><i style="width:${((S.rev[l.id]?.b ?? 0) + 1) / GAPS.length * 100}%"></i></button>`).join('')}</div><p class="hint2">Полоска показывает, насколько прочно запомнилась тема. Нажмите, чтобы открыть урок.</p></div></section>${NAV('review')}`;
  scrollTo({ top: 0, behavior: 'instant' }); $$('[data-lv]').forEach(b => b.onclick = () => location.hash = b.dataset.lv); $$('[data-g]').forEach(b => b.onclick = () => location.hash = 'game-' + b.dataset.g);
  $('#weak').onclick = () => { const k = known(), w = [...k].sort((a, b) => (S.err[b.c] || 0) - (S.err[a.c] || 0) || Math.random() - .5).slice(0, 6); run(reviewTasks(w, k, 8), e => win('Тренировка закончена', e, null, viewReview)); };
  if (d.length) $('#due').onclick = () => need(() => { const set = mix(d).slice(0, 6), t = mix(set.flatMap(l => mix(tasksOf(l).filter(x => !x.pairs)).slice(0, 2).map(x => ({ ...x, src: l.id })))); run(t, (e, by) => { set.forEach(l => plan(l.id, !by[l.id])); save(); win('Повторение закончено', e, null, viewReview); }); });
};

/* ---------- игры: только буквы и слова, без аятов ---------- */
const GAMES = [['min', 'Минутка', 'Сколько букв узнаете за 60 секунд', '60'], ['flip', 'Память', 'Найдите пары: буква и название', 'ب ب'], ['ear', 'Острый слух', 'Угадайте букву по голосу кари', EAR], ['grid', 'Найди все', 'Одна буква в разных видах', 'ـهـ'], ['trace', 'Обводка', 'Пишите буквы пальцем', 'ع'], ['build', 'Собери слово', 'Из букв складываются слова', 'قُلْ'], ['order', 'Алфавит', 'Расставьте буквы по порядку', 'ا ب ت']];
const viewGame = g => {
  const k = known().length >= 4 ? known() : LET.slice(0, 4), again = () => viewGame(g), end = t => e => win(t, e, null, again), some = n => { const o = []; while (o.length < n) o.push(...mix(k)); return o.slice(0, n); };
  if (g === 'min') return minute(k);
  if (g === 'flip') return run([1, 2, 3].map(() => T.flip(mix(k).slice(0, 4))), end('Память: готово'));
  if (g === 'ear') return run(some(10).map((l, i) => i % 3 === 2 ? T.same(l, k) : T.hearName(l, k)), end('Острый слух: готово'));
  if (g === 'grid') return run(some(5).map(l => T.grid(l, k)), end('Найди все: готово'));
  if (g === 'trace') return run(some(5).map(T.trace), end('Обводка: готово'));
  if (g === 'build') return run(mix([...k.flatMap(l => D.letters[l.c]), ...(done('r4') ? D.drills.sukun : [])].filter(buildable)).slice(0, 7).map((w, i) => T.build(w, !done('r4') || i % 2 === 0)), end('Собери слово: готово'));
  if (g === 'order') return run([4, 4, 5, 5].map(n => T.order(mix(k).slice(0, n).sort((a, b) => LET.indexOf(a) - LET.indexOf(b)))), end('Алфавит: готово'));
  location.hash = 'review';
};
let tick = 0;
const minute = k => {
  let score = 0, miss = 0; const till = Date.now() + 60000; let bag = [];
  const over = () => { clearInterval(tick); const rec = score > S.best; if (rec) S.best = score; today(); save(); shell(100, `<div class="score">${score}</div><h2>${rec ? 'Новый рекорд' : 'Время вышло'}</h2><p class="hint">Узнано за минуту: ${score} ${plural(score, 'буква', 'буквы', 'букв')}. Ошибок: ${miss}. Лучший результат: ${S.best}.</p>`, `${NEXT('Ещё раз')}<button class="btn alt" id="re">К играм</button>`); $('#next').onclick = () => minute(k); $('#re').onclick = () => location.hash = 'review'; };
  const ask = () => { if (!bag.length) bag = mix(k); const l = bag.pop(), o = near(l, k); shell(0, `<div class="mins"><b id="tm"></b><span>Узнано: ${score}</span></div><div class="glyph ar">${form(l.c, rnd(4))}</div><div class="opts">${o.map((x, i) => `<button class="opt" data-i="${i}">${x.name}</button>`).join('')}</div>`, ''); show();
    $$('[data-i]').forEach(b => b.onclick = () => { if (o[b.dataset.i] === l) { score++; ding(true); ask(); } else { miss++; ding(false); S.err[l.c] = Math.min(9, (S.err[l.c] || 0) + 1); b.classList.add('wrong'); b.disabled = true; } }); };
  const show = () => { const left = Math.max(0, till - Date.now()); if (!$('#tm')) return clearInterval(tick); $('#tm').textContent = Math.ceil(left / 1000); $('.bar i').style.width = left / 600 + '%'; if (!left) over(); };
  clearInterval(tick); ask(); tick = setInterval(show, 200);
};

/* ---------- заучивание суры: четыре шага на каждый аят, без очков ---------- */
const viewLearn = n => {
  const all = QURAN.s[n - 1], key = n + '', from = Math.min(S.mem[key] || 0, all.length), steps = ['Слушайте и повторяйте', 'Читайте с подсказкой', 'Читайте по памяти', 'Соберите аят']; let a = from >= all.length ? 0 : from, k = 0;
  const fin = () => { S.mem[key] = all.length; today(); save(); shell(100, `<h2>Сура ${SURAHS[n - 1][0]} пройдена</h2><p class="hint">Теперь прочитайте её целиком по памяти. Возвращайтесь завтра и через неделю: так сура останется надолго.</p>`, `${NEXT('Прочитать суру целиком')}<button class="btn alt" id="re">Учить ещё раз</button>`); $('#next').onclick = () => location.hash = 's' + n; $('#re').onclick = () => { S.mem[key] = 0; a = k = 0; step(); }; };
  const next = () => { if (++k > 3) { k = 0; a++; S.mem[key] = Math.max(S.mem[key] || 0, a); save(); } a >= all.length ? fin() : step(); };
  const step = () => {
    stop(); dropRec(); const ws = ayahWords(n, a + 1), url = ayahUrl(n, a + 1); if (k === 3 && ws.length < 3) return next();
    const line = `<div class="line${k === 1 ? ' half' : k === 2 ? ' none' : ''}" id="ay">${ws.map((w, j) => `<button class="word" data-k="${wkey(n, a + 1, j)}"><span class="ar">${w}</span></button>`).join('')}</div>`;
    const tips = ['Прослушайте аят три раза и повторяйте вслух за чтецом.', 'Половина слов скрыта. Прочитайте весь аят вслух.', 'Все слова скрыты. Если забыли, нажмите на слово.', 'Нажимайте слова по порядку, справа налево.'];
    shell((a + k / 4) / all.length * 100, `<p class="hint">Сура ${SURAHS[n - 1][0]}, аят ${a + 1} из ${all.length}</p><h2>${steps[k]}</h2><p class="hint">${tips[k]}</p>${k < 3 ? line : `<div class="slot qr" id="slot"></div><div class="taps">${mix(ws.map((w, j) => [w, j])).map(([w, j]) => `<button class="opt qr" data-j="${j}">${w}</button>`).join('')}</div>`}<div class="words"><button class="t main" id="hear">${k ? 'Сверить с чтецом' : 'Слушать три раза'}</button></div>`, `${NEXT(k < 3 ? 'Дальше' : 'Следующий аят')}${k ? '<button class="btn alt" id="bk">Назад</button>' : ''}`);
    let c = 0; const loop = () => play(url, $('#ay'), () => { if (++c < 3 && $('#hear')) loop(); }); $('#hear').onclick = () => { c = k ? 3 : 0; loop(); }; if (!k) loop();
    $$('.word').forEach(b => b.onclick = () => { b.classList.add('seen'); play(wordUrl(b.dataset.k), b); }); $('#next').onclick = next; if (k) $('#bk').onclick = () => { k--; step(); };
    if (k === 3) { let i = 0; const nx = $('#next'); nx.disabled = true; $$('[data-j]').forEach(b => b.onclick = () => { if (ws[b.dataset.j] === ws[i]) { i++; b.disabled = true; $('#slot').textContent = ws.slice(0, i).join(' '); if (i === ws.length) { nx.disabled = false; ding(true); play(url); } } else { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 450); } }); }
  };
  step();
};

/* ---------- проверка уровня: можно начать не с начала ---------- */
const PLACE = [[1, 'Начинаю с нуля', 'Не знаю арабских букв'], [2, 'Знаю буквы', 'Узнаю буквы, но не читаю слова'], [4, 'Читаю слова', 'Знаю огласовки, но не знаю таджвид'], [6, 'Читаю аяты', 'Знаю таджвид и хочу читать Коран']];
const viewPlace = () => {
  app.innerHTML = `<section class="world full w1"><div class="wrap"><button class="back">Весь путь</button><h1>С чего начнём?</h1><p class="lead">Выберите, что вам ближе. Если вы уже что-то умеете, короткая проверка откроет нужную ступень.</p><div class="list">${PLACE.map(([n, t, d]) => `<button class="row" data-p="${n}"><span class="k"><i></i><span class="ar">${n}</span></span><span><b>${t}</b><small>${d}</small></span></button>`).join('')}</div></div></section>`;
  $('.back').onclick = () => location.hash = 'map';
  $$('[data-p]').forEach(b => b.onclick = () => { S.seen = 1; save(); const n = +b.dataset.p; if (n === 1) return location.hash = 'l0';
    const pass = () => { LEVELS.filter(l => l.w < n).forEach((l, i) => { if (!done(l.id)) { S.steps[l.id] = 1; S.rev[l.id] = { b: 2, d: plus(1 + i % 14) }; } }); save(); };
    need(() => run(n === 2 ? mix(LET).slice(0, 12).map((l, i) => (i % 2 ? T.hearName : T.pickName)(l, LET)) : n === 4 ? mixTasks() : ruleTasks(TAJWID.at(-1)).slice(0, 12), e => { const ok = e < 3; if (ok) pass();
      shell(100, `<h2>${ok ? 'Можно начинать отсюда' : 'Лучше начать чуть раньше'}</h2><p class="hint">Ошибок: ${e}. ${ok ? `Открыта ступень «${STAGES[n - 1].t}». Прежние уроки тоже доступны.` : 'Ничего страшного: пройдите предыдущую ступень, это закроет пробелы.'}</p>`, `${NEXT(ok ? 'К ступени' : 'Выбрать другую ступень')}`); $('#next').onclick = () => { if (ok) location.hash = 'st' + n; else viewPlace(); }; })); });
};

/* ---------- запись своего голоса: остаётся в памяти страницы, никуда не отправляется ---------- */
let rec = null, mine = '';
const dropRec = () => { if (rec) { const r = rec; rec = null; r.onstop = null; try { r.stop(); } catch { /* уже остановлена */ } r.stream.getTracks().forEach(t => t.stop()); } if (mine) URL.revokeObjectURL(mine); mine = ''; };
const bindRec = (btn, listen) => {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { btn.hidden = listen.hidden = true; return; }
  btn.onclick = async () => {
    if (rec) return rec.stop();
    stop(); let st; btn.disabled = true; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { btn.disabled = false; return toast('Нет доступа к микрофону. Разрешите его в настройках браузера.'); }
    btn.disabled = false; if (!btn.isConnected) return st.getTracks().forEach(t => t.stop());
    const parts = [], r = rec = new MediaRecorder(st); r.ondataavailable = e => parts.push(e.data);
    r.onstop = () => { rec = null; st.getTracks().forEach(t => t.stop()); if (mine) URL.revokeObjectURL(mine); mine = URL.createObjectURL(new Blob(parts, { type: r.mimeType })); (btn.querySelector('span') || btn).textContent = 'Записать заново'; btn.classList.remove('live'); listen.hidden = false; };
    r.start(); (btn.querySelector('span') || btn).textContent = 'Остановить'; btn.classList.add('live');
  };
  listen.onclick = () => mine && play(mine, listen);
};

/* ---------- ступень 5: лесенка аятов ---------- */
const lineOf = (s, a) => ayahWords(s, a).map((w, j) => `<button class="word" data-k="${wkey(s, a, j)}"><span class="ar">${w}</span></button>`).join('');
const viewLadder = (l, more) => {
  const queue = [...(more || l.p.a)], total = queue.length; let ok = 0;
  const step = () => {
    stop(); dropRec(); const v = queue.shift();
    if (!v) { S.steps[l.id] = 1; today(); save(); shell(100, `<h2>${l.title}: шаг пройден</h2><p class="hint">Вы прочитали ${total} ${plural(total, 'аят', 'аята', 'аятов')} сами. Вернитесь к ним завтра: повторение закрепляет чтение.</p>${stageEnd(l.id)}`, `${nextBtn(l.id)}<button class="btn alt" id="re">Ещё аяты такой длины</button>`); bindNext(l.id); $('#re').onclick = () => { const have = new Set((more || l.p.a).map(String)), p = COURSE.pool.filter(x => x[2] >= Math.min(l.p.lo, 21) && x[2] <= l.p.hi && !have.has(x[0] + ',' + x[1])); viewLadder(l, mix(p).slice(0, 5).map(x => [x[0], x[1]])); }; return; }
    const [s, a] = v;
    shell(ok / total * 100, `<h2>Прочитайте вслух сами</h2><p class="hint">Сура ${SURAHS[s - 1][0]}, аят ${a}. Если слово не даётся, нажмите на него.</p><div class="line" id="ay">${lineOf(s, a)}</div>
      <div class="words"><button class="t main" id="hear">Сверить с чтецом</button><button class="t" id="rec">Записать себя</button><button class="t" id="mine" hidden>Послушать себя</button></div>`, `<button class="btn" id="yes">Получилось</button><button class="btn alt" id="no">Повторить позже</button>`);
    bindWords(); $('#hear').onclick = () => play(ayahUrl(s, a), $('#ay')); bindRec($('#rec'), $('#mine'));
    $('#yes').onclick = () => { ok++; step(); }; $('#no').onclick = () => { queue.push(v); step(); };
  };
  step();
};

/* ---------- цвета таджвида: правила вычисляются по знакам самого текста ---------- */
const VOWEL = /[\u064b-\u0650]/, AFTER = {}; for (const [r, ls] of Object.entries({ iz: 'ءأإهعحغخ', gh: 'ينمو', sl: 'لر', iq: 'ب', ik: 'تثجدذزسشصضطظفقك' })) for (const c of ls) AFTER[c] = r;
const toks = w => { const out = []; for (const m of w.matchAll(/([\u0621-\u063a\u0641-\u064a\u0671]|\u0640)([\u064b-\u065f\u0670\u06d6-\u06ed]*)|[^]/g)) { const [raw, b, k = ''] = m; if (!b) { if (out.length) { const p = out.at(-1); if (p.ext) p.ext += raw; else p.raw += raw; } else out.push({ b: '', m: '', raw }); } else if (b === '\u0640' && !k.includes('\u0654') && out.length) { const p = out.at(-1); p.ext = (p.ext || '') + raw; p.m += k; } else out.push({ b: b === '\u0640' ? 'ء' : b === '\u0622' ? 'ا' : b, m: b === '\u0622' ? '\u0653' + k : k, raw }); } return out; };
const TINTS = { gh: 'Гунна: в нос два счёта', ik: 'Ихфа: скрытое «н» или «м»', iq: 'Икляб: «н» читается как «м»', ql: 'Калькаля: лёгкий отскок', m4: 'Тянуть 4–5 счётов', m6: 'Тянуть 6 счётов', no: 'Не читается' };
const tint = words => {
  const W = words.map(toks), letters = t => t.length && !t.some(x => VOWEL.test(x.m)) && words.length && t.some(x => x.m.includes('\u0653'));
  const set = (x, c) => { if (x && !x.c) x.c = c; };
  W.forEach((t, i) => {
    if (letters(t) && i === 0) { t.forEach(x => { if (x.m.includes('\u0653')) set(x, 'm6'); }); return; }
    const nx = (W[i + 1] || []).filter(x => x.b), real = t.filter(x => x.b), sakt = words[i].includes('\u06dc');
    real.forEach((x, k) => {
      const y = real[k + 1], end = !y || (k === real.length - 2 && /[اى]/.test(y.b) && !VOWEL.test(y.m)), still = !VOWEL.test(x.m) && !x.m.includes('\u0651');
      if (x.b === 'ٱ' && (i > 0 || k > 0)) set(x, 'no');
      if (x.b === 'ا' && x.m.includes('\u06df')) set(x, 'no');
      if (x.b === 'ل' && k > 0 && /[ٱل]/.test(real[k - 1].b) && !x.m && y && y.b !== 'ل' && y.m.includes('\u0651')) set(x, 'no');
      if (/[نم]/.test(x.b) && x.m.includes('\u0651')) set(x, 'gh');
      const tan = /[\u064b-\u064d]/.test(x.m), f = y && !(tan && end) ? y : nx[0], join = !y || (tan && end);
      if (((x.b === 'ن' && still) || tan) && f && f.b !== 'ٱ' && !(join && (sakt || !nx.length))) {
        const r = AFTER[f.b]; if (r === 'ik' || r === 'iq') set(x, r); else if (join && r === 'gh') { set(x, 'gh'); set(f, 'gh'); } else if (join && r === 'sl' && !tan) set(x, 'no');
      }
      if (x.b === 'م' && still && f && !(join && (sakt || !nx.length))) { if (f.b === 'ب') set(x, 'ik'); else if (join && f.b === 'م') { set(x, 'gh'); set(f, 'gh'); } }
      if ('قطبجد'.includes(x.b) && (x.m.includes('\u0652') || (!y && i === W.length - 1))) set(x, 'ql');
      if (x.m.includes('\u0653') && (y || i < W.length - 1)) { const c = y && !/[ءأإؤئ]/.test(y.b) && (y.m.includes('\u0651') || y.m.includes('\u0652') || (y.b === 'ل' && !y.m && real[k + 2]?.m.includes('\u0651'))) ? 'm6' : 'm4'; if (x.ext?.includes('\u0653')) x.e = c; else set(x, c); }
    });
  });
  return W.map(t => { const seg = t.flatMap(x => x.ext ? [{ raw: x.raw, b: x.b, c: x.c }, { raw: x.ext, b: 'ـ', c: x.e }] : [x]), J = c => c === 'ـ' || JOINS(c);
    return seg.map((x, k) => { const p = seg[k - 1], y = seg[k + 1], h = (p && p.b && p.c !== x.c && J(p.b) && x.b !== 'ء' ? ZW : '') + x.raw + (y && y.b && y.c !== x.c && J(x.b) && y.b !== 'ء' ? ZW : ''); return x.c ? `<span class="j-${x.c}">${h}</span>` : h; }).join(''); });
};

/* ---------- чтение: общая страница для сур и для всего Корана ---------- */
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>', MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const TR = new Map();
const meaning = async (q, key) => { if (!TR.has(key)) { const ask = () => { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); return fetch(`https://api.quran.com/api/v4/quran/translations/45?${q}`, { signal: c.signal }).finally(() => clearTimeout(t)); }; const r = await ask().catch(ask); if (!r.ok) throw new Error(r.status); TR.set(key, (await r.json()).translations.map(t => { const d = new DOMParser().parseFromString(t.text, 'text/html'); d.querySelectorAll('sup').forEach(x => x.remove()); return d.body.textContent.trim(); })); } return TR.get(key); };
const LEGEND = () => `<div class="legend">${Object.entries(TINTS).map(([k, t]) => `<span class="j-${k}">${t}</span>`).join('')}</div>`;
const reader = o => {
  let times = 1, all = false, at = 0; const list = o.ayahs, basm = D.surahs[0].ayahs[0].map(w => w.t).join(' '), gl = o.gloss;
  const sw = (id, t, on, note = '') => `<label class="sw"><span><b>${t}</b>${note ? `<small>${note}</small>` : ''}</span><input type="checkbox" role="switch" id="${id}"${on ? ' checked' : ''}></label>`;
  const line = (s, a) => { const ws = ayahWords(s, a), html = S.tj ? tint(ws) : ws, g = gl && gl[a - 1].split('|'); return ws.map((w, j) => `<button class="word" data-k="${wkey(s, a, j)}"><span class="ar">${html[j]}</span>${g ? `<small>${g[j]}</small>` : ''}</button>`).join(''); };
  app.innerHTML = `<div class="read${S.gloss || !gl ? '' : ' nogloss'}" style="--fs:${S.fs}"><header><div class="wrap"><button class="x">${o.backText}</button><h1>${o.title}</h1><p>${o.sub}</p></div></header>
  <div class="wrap"><div id="lg"${S.tj ? '' : ' hidden'}>${LEGEND()}</div>${list.map(([s, a], i) => `${a === 1 ? `${o.heads ? `<h2 class="sname" id="su${s}">${s}. ${SURAHS[s - 1][0]}<small>${SURAHS[s - 1][1]}</small></h2>` : ''}${s === 1 || s === 9 ? '' : `<p class="basm" title="${L.basmala}">${basm}</p>`}` : ''}<div class="ayah" data-a="${i}"><div class="line">${line(s, a)}</div><p class="tr" hidden></p><button class="go" aria-label="Слушать аят ${a}">${PLAY}${o.heads ? `${s}:${a}` : `Аят ${a}`}</button></div>`).join('')}
  <div class="fin">${o.fin}</div></div>
  <div class="dock"><button id="opt" class="dk" aria-haspopup="dialog">${svg('set')}<span>Вид и звук</span></button><button id="all" class="dplay" aria-label="Слушать подряд">${PLAY}</button><button id="rec" class="dk">${MIC}<span>Записать себя</span></button><button id="mine" class="dk" hidden>${PLAY}<span>Послушать себя</span></button></div>
  <dialog class="sheet" id="sheet" aria-label="Вид и звук"><h2>Вид и звук</h2>
    ${gl ? sw('gl', 'Смысл слов', S.gloss, 'Подпись под каждым словом') : ''}${sw('tr', 'Перевод аятов', S.tr, 'Эльмир Кулиев, нужен интернет')}${sw('tj', 'Цвета таджвида', S.tj, 'Где тянуть звук, где вести его в нос и что не читать')}${sw('hide', 'Скрыть слова', false, 'Для чтения по памяти, нажмите на слово, чтобы открыть')}
    <div class="pick"><b>Размер текста</b><div class="seg" id="fs">${[[.85, 'Мельче'], [1, 'Обычный'], [1.25, 'Крупнее'], [1.5, 'Крупный']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${v === S.fs}">${t}</button>`).join('')}</div></div>
    <div class="pick"><b>Скорость чтеца</b><div class="seg" id="sp">${[.75, .9, 1].map(v => `<button data-v="${v}" aria-pressed="${v === S.speed}">${v === 1 ? 'Обычная' : v === .75 ? 'Медленно' : 'Чуть медленнее'}</button>`).join('')}</div></div>
    <div class="pick"><b>Повторять каждый аят</b><div class="seg" id="rep">${[1, 3, 5].map(v => `<button data-v="${v}" aria-pressed="${v === 1}">${v} ${plural(v, 'раз', 'раза', 'раз')}</button>`).join('')}</div></div>
    <label class="pick"><b>Чтец</b><select id="who">${RECITERS.map((r, i) => `<option value="${i}"${i === S.reciter ? ' selected' : ''}>${r[0]}</option>`).join('')}</select></label>
    <button class="btn" id="shut">Готово</button></dialog></div>`;
  scrollTo({ top: 0, behavior: 'instant' }); if (o.jump) $('#su' + o.jump)?.scrollIntoView({ block: 'start', behavior: 'instant' });
  const root = $('.read'), main = $('#all'), sheet = $('#sheet'), label = () => { main.innerHTML = all ? PAUSE : PLAY; main.setAttribute('aria-label', all ? 'Остановить' : 'Слушать подряд'); };
  const ayah = (i, left, chain) => { const el = $(`[data-a="${i}"]`), [s, a] = list[i]; at = i; if (chain) el.scrollIntoView({ block: 'center' });
    play(ayahUrl(s, a), el, () => left > 1 ? ayah(i, left - 1, chain) : chain && i + 1 < list.length ? start(i + 1) : (all = false, at = 0, label())); };
  const start = i => { const [s, a] = list[i]; if (a === 1 && s !== 1 && s !== 9) play(ayahUrl(1, 1), null, () => ayah(i, times, true)); else ayah(i, times, true); };
  const halt = () => { all = false; label(); stop(); };
  onStall = () => { if (main.isConnected) { all = false; label(); } };
  $('.x').onclick = () => location.hash = o.back;
  main.onclick = () => { if (all) return halt(); all = true; label(); start(at); };
  $$('.go').forEach(b => b.onclick = () => { const el = b.parentNode, was = el.classList.contains('on'); halt(); if (!was) ayah(+el.dataset.a, times, false); });
  const taps = () => $$('.word').forEach(b => b.onclick = () => { b.classList.add('seen'); all = false; label(); play(wordUrl(b.dataset.k), b); }); taps();
  $('#opt').onclick = () => sheet.showModal(); $('#shut').onclick = () => sheet.close(); sheet.onclick = e => { if (e.target === sheet) sheet.close(); };
  $('#hide').onchange = e => { root.classList.toggle('hide', e.target.checked); $$('.seen').forEach(x => x.classList.remove('seen')); };
  if (gl) $('#gl').onchange = e => { S.gloss = e.target.checked; save(); root.classList.toggle('nogloss', !S.gloss); };
  $('#tj').onchange = e => { S.tj = e.target.checked; save(); $('#lg').hidden = !S.tj; list.forEach(([s, a], i) => $(`[data-a="${i}"] .line`).innerHTML = line(s, a)); taps(); };
  const showTr = async on => { const ps = $$('.tr'); if (!on) return ps.forEach(p => p.hidden = true); if (!TR.has(o.trq)) toast('Загружаю перевод.');
    try { const t = await meaning(o.trq, o.trq); if (t.length !== ps.length) throw new Error('число аятов'); if (S.tr) ps.forEach((p, i) => { p.textContent = t[i]; p.hidden = false; }); } catch { if (root.isConnected) toast('Перевод не загрузился. Проверьте интернет и включите его ещё раз.'); } };
  $('#tr').onchange = e => { S.tr = e.target.checked; save(); showTr(S.tr); }; if (S.tr) showTr(true);
  const seg = (id, f) => $$(`#${id} button`).forEach(b => b.onclick = () => { $$(`#${id} button`).forEach(x => x.setAttribute('aria-pressed', x === b)); f(+b.dataset.v); save(); });
  seg('fs', v => { S.fs = v; root.style.setProperty('--fs', v); }); seg('sp', v => { S.speed = v; player.playbackRate = v; }); seg('rep', v => times = v);
  $('#who').onchange = e => { S.reciter = +e.target.value; save(); halt(); };
  bindRec($('#rec'), $('#mine')); o.bind?.();
};

/* ---------- справочник ---------- */
const viewHelp = () => {
  const sec = (id, t, body) => `<section id="${id}"><h2>${t}</h2>${body}</section>`;
  app.innerHTML = `<div class="help"><header class="world w1"><div class="wrap"><h1>Справка</h1><p class="lead">Все буквы, знаки и правила в одном месте. Нажмите на букву, чтобы услышать её и увидеть, где рождается звук.</p></div></header><div class="wrap">
    ${sec('h-let', 'Буквы', `<div class="grid28">${LET.map(l => `<button data-l="${l.c}"><span class="ar">${l.c}</span><small>${l.name}</small></button>`).join('')}</div>`)}
    ${sec('h-har', 'Огласовки и знаки', `<div class="signs">${[...L.reading.filter(r => !['signs', 'tajwid', 'al'].includes(r.kind)).map(r => [r.sign, r.name]), ...L.reading.find(r => r.signs).signs].map(s => `<div><span class="ar">${s[0]}</span><span>${s[1]}</span></div>`).join('')}</div>`)}
    ${sec('h-taj', 'Правила таджвида', [L.reading.find(r => r.kind === 'tajwid'), ...TAJWID.filter(r => !r.exam), SILENT, SPECIAL].map(r => `<details><summary>${r.name}</summary>${r.text.map(t => `<p>${t}</p>`).join('')}${r.rules ? r.rules.map(x => `<p><b>${x[0]}</b> <span class="ar">${[...x[1]].join(' ')}</span><br>${x[2]}</p>`).join('') : ''}${r.places ? r.places.map(([s, a, k, d]) => `<p><b>${k}</b>, ${SURAHS[s - 1][0]} ${s}:${a}. ${d}</p>`).join('') : ''}</details>`).join(''))}
    ${sec('h-stop', 'Знаки остановки', `<div class="signs">${TAJWID.find(r => r.signs).signs.map(s => `<div><span class="ar">${s[0]}</span><span>${s[1]}</span></div>`).join('')}</div>`)}
    ${sec('h-col', 'Цвета таджвида', `<p>Включаются во время чтения, в окне «Вид и звук».</p>${LEGEND()}`)}
    ${sec('h-ter', 'Словарик', `<dl>${TERMS.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`)}
  </div><dialog class="sheet" id="sheet"></dialog>${NAV('help')}</div>`;
  scrollTo({ top: 0, behavior: 'instant' });
  const sheet = $('#sheet'); sheet.onclick = e => { if (e.target === sheet) sheet.close(); }; sheet.onclose = () => stop();
  $$('[data-l]').forEach(b => b.onclick = () => { const c = b.dataset.l, l = LET.find(x => x.c === c), m = LETTER_MORE[c];
    sheet.setAttribute('aria-label', 'Буква ' + l.name); sheet.innerHTML = `<div class="sheethead"><span class="ar">${c}</span><h2>${l.name}</h2></div>${say3(c)}<p>${l.how}</p><div class="where">${MOUTH(c)}</div><div class="tips"><p><b>Попробуйте.</b> ${m.try}</p><p class="miss"><b>Частая ошибка.</b> ${m.miss}</p></div>${formsOf(c)}${wordBtns(D.letters[c], c)}<button class="btn" id="shut">Закрыть</button>`;
    bindSay(c, sheet); bindWords(); $('#shut').onclick = () => sheet.close(); sheet.showModal(); sheet.scrollTop = 0; });
};

/* ---------- настройки, перенос прогресса, источники ---------- */
const viewSet = () => {
  app.innerHTML = `<div class="help"><header class="world w1"><div class="wrap"><h1>Настройки</h1></div></header><div class="wrap">
    <section><h2>Обучение</h2><label class="sw"><span><b>Открыть все уровни</b><small>Если хотите идти не по порядку</small></span><input type="checkbox" role="switch" id="all"${S.all ? ' checked' : ''}></label><label class="sw"><span><b>Звуки ответов</b><small>Тихий сигнал после ответа</small></span><input type="checkbox" role="switch" id="fx"${S.fx ? ' checked' : ''}></label><div class="pick"><b>Занятий в день</b><div class="seg" id="gl2">${[1, 2, 3, 5].map(v => `<button data-v="${v}" aria-pressed="${v === S.goal}">${v}</button>`).join('')}</div></div><p style="margin-top:18px"><button class="btn alt" id="plc">Проверить свой уровень</button></p></section>
    <section><h2>Перенести прогресс</h2><p>Прогресс хранится только в этом браузере. Скопируйте код и вставьте его на другом устройстве.</p><p><button class="btn alt" id="cp">Скопировать мой код</button></p><label class="pick"><b>Код с другого устройства</b><textarea id="code" rows="3" autocomplete="off" spellcheck="false"></textarea></label><p><button class="btn alt" id="ld">Загрузить прогресс</button></p></section>
    <section><h2>О курсе</h2><p>Игра показывает и объясняет, но не слышит ваше произношение. Время от времени читайте учителю.</p><ul><li>Текст Корана: Quran.com и Tanzil.</li><li>Чтение аятов: EveryAyah.com. Слова: Quran.com.</li><li>Перевод смыслов: Эльмир Кулиев, через Quran.com.</li><li>Записи букв: муфтий Мухаммад Гияс Мохиуддин, курс «Аль-Каида ан-Нурания», <a href="https://qamarapps.com" target="_blank" rel="noopener">Qamar Apps</a>, лицензия <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ru" target="_blank" rel="noopener">CC BY-SA 4.0</a>. В названиях букв убран шум.</li></ul></section>
    <section><h2>Начать заново</h2><p>Сотрёт звёзды, закладку и повторение на этом устройстве.</p><p><button class="btn alt" id="wipe">Стереть прогресс</button></p></section></div>${NAV('set')}</div>`;
  scrollTo({ top: 0, behavior: 'instant' });
  $('#all').onchange = e => { S.all = e.target.checked; save(); }; $('#fx').onchange = e => { S.fx = e.target.checked; save(); ding(true); }; $$('#gl2 button').forEach(b => b.onclick = () => { S.goal = +b.dataset.v; save(); $$('#gl2 button').forEach(x => x.setAttribute('aria-pressed', x === b)); }); $('#plc').onclick = () => location.hash = 'place';
  $('#cp').onclick = async () => { const c = 'ALIF1.' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); try { await navigator.clipboard.writeText(c); toast('Код скопирован.'); } catch { $('#code').value = c; $('#code').select(); toast('Скопируйте код из поля.'); } };
  $('#ld').onclick = () => { try { const t = $('#code').value.trim(); if (!t.startsWith('ALIF1.')) throw 0; const d = JSON.parse(decodeURIComponent(escape(atob(t.slice(6))))); const ok = d && [d.stars, d.steps, d.pages, d.read, d.rev, d.err].every(x => x && typeof x === 'object') && Array.isArray(d.days) && d.bm > 0 && d.bm < 605; if (!ok) throw 0; for (const k of Object.keys(S)) if (typeof d[k] === typeof S[k] && d[k] !== null) S[k] = d[k]; if (!RECITERS[S.reciter]) S.reciter = 0; save(); toast('Прогресс загружен.'); location.hash = 'map'; } catch { toast('Код не подошёл. Скопируйте его целиком.'); } };
  let sure = 0; $('#wipe').onclick = e => { if (!sure++) { e.target.textContent = 'Нажмите ещё раз, чтобы стереть'; return; } Object.assign(S, { stars: {}, err: {}, days: [], read: {}, steps: {}, pages: {}, rev: {}, log: {}, mem: {}, best: 0, bm: 1 }); save(); location.hash = 'map'; };
};
const viewSurah = n => {
  const [t, m] = SURAHS[n - 1], about = L.surahs[n]?.[2] || '', i = SHORT.indexOf(n), nx = SHORT[i + 1];
  reader({ title: t, sub: `${m}. ${about}`, back: 'st6', backText: 'К коротким сурам', ayahs: QURAN.s[n - 1].map((_, k) => [n, k + 1]), gloss: L.gloss[n], trq: 'chapter_number=' + n,
    fin: `${L.gloss[n] ? '<p>Подписи под словами передают смысл отдельных слов, перевод аятов включается в окне «Вид и звук».</p>' : ''}<button class="btn" id="ok">${S.read[n] ? 'Дальше' : 'Сура прочитана, дальше'}</button><button class="btn alt" id="learn">${S.mem[n] >= QURAN.s[n - 1].length ? 'Повторить наизусть' : S.mem[n] ? `Учить наизусть: дальше аят ${S.mem[n] + 1}` : 'Учить наизусть'}</button><button class="link" id="undo"${S.read[n] ? '' : ' hidden'}>Снять отметку «прочитана»</button>`,
    bind: () => { $('#ok').onclick = () => { S.read[n] = 1; today(); save(); location.hash = nx ? 's' + nx : 'st7'; }; $('#learn').onclick = () => location.hash = 'm' + n; $('#undo').onclick = e => { delete S.read[n]; save(); e.target.hidden = true; $('#ok').textContent = 'Сура прочитана, дальше'; }; } });
};
const viewPage = (p, jump) => {
  const ay = pageAyahs(p), j = juzPages().findIndex(([f, t]) => p >= f && p <= t) + 1, su = [...new Set(ay.map(x => x[0]))];
  reader({ title: `Страница ${p}`, sub: `Джуз ${j}. ${su.length > 1 ? 'Суры' : 'Сура'} ${su.map(s => SURAHS[s - 1][0]).join(', ')}`, back: 'st7', backText: 'К оглавлению', ayahs: ay, heads: true, jump, trq: 'page_number=' + p,
    fin: `<button class="btn" id="ok">${p < 604 ? (S.pages[p] ? 'Дальше' : 'Страница прочитана, дальше') : 'Последняя страница прочитана'}</button><div class="words" style="justify-content:start">${p > 1 ? '<button class="t" id="prev">Назад</button>' : ''}${p < 604 ? '<button class="t" id="skip">Листать без отметки</button>' : ''}</div>`,
    bind: () => { $('#ok').onclick = () => { S.pages[p] = 1; let b = p; while (S.pages[b] && b < 604) b++; S.bm = pagesRead() >= 604 ? 1 : S.pages[b] ? Array.from({ length: 604 }, (_, k) => k + 1).find(k => !S.pages[k]) : b; today(); save(); location.hash = p < 604 ? 'q' + (p + 1) : 'st7'; };
      const pv = $('#prev'), sk = $('#skip'); if (pv) pv.onclick = () => location.hash = 'q' + (p - 1); if (sk) sk.onclick = () => location.hash = 'q' + (p + 1); } });
};

/* ---------- переходы ---------- */
if (!RECITERS[S.reciter]) S.reciter = 0;
const route = () => {
  clearInterval(tick); stop(); dropRec(); const h = location.hash.slice(1), i = LEVELS.findIndex(l => l.id === h), m = /^(st|s|q)(\d+)(?:-(\d+))?$/.exec(h), n = m && +m[2];
  if (i >= 0 && open(i)) return viewLevel(i);
  if (m && m[1] === 'st' && STAGES[n - 1]) return viewStage(n);
  if (m && m[1] === 's' && SHORT.includes(n)) return need(() => viewSurah(n));
  if (m && m[1] === 'q' && n > 0 && n < 605) return need(() => viewPage(n, m[3]));
  if (h.startsWith('game-')) return viewGame(h.slice(5));
  if (/^m\d+$/.test(h) && SHORT.includes(+h.slice(1))) return need(() => viewLearn(+h.slice(1)));
  if (h === 'review') return viewReview();
  if (h === 'help') return viewHelp();
  if (h === 'set') return viewSet();
  if (h === 'place') return viewPlace();
  viewMap(); scrollTo({ top: 0, behavior: 'instant' });
};
addEventListener('hashchange', route); route();
window.ALIF = { runT: t => run(t, () => {}), KIND, T, GAMES, tasksOf, pairTasks, due, plan, tint, LEVELS, letterTasks, readingTasks, reviewTasks, joinTasks, ruleTasks, mixTasks, qalTask, need, pageAyahs, pageOf, juzPages, LET, AL, parts, S, SHORT, goal };
}
