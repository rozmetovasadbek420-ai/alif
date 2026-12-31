'use strict';
{
const D = window.QDATA, L = window.LESSONS, { STAGES, JOIN, TAJWID, LETTER_SAY, SURAHS, COURSE, VOICE, LETTER_MORE, PAIRS, SILENT, SPECIAL, BEFORE, TERMS, MOUTH, LOOK, HOWTO, START, NEEDS, ORDER } = window, app = document.getElementById('app');
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const rnd = n => Math.floor(Math.random() * n);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const one = a => a[rnd(a.length)];

/* ---------- сохранение ---------- */
const KEY = 'alif.v1';
const S = Object.assign({ stars: {}, err: {}, days: [], read: {}, all: false, reciter: 0, gloss: true, steps: {}, pages: {}, bm: 1, pace: 2, tr: false, rev: {}, speed: 1, fs: 1, tj: false, seen: 0, log: {}, goal: 2, fx: true, best: 0, mem: {}, use: {}, met: {}, best2: 0, kar: true, theme: 'auto', marks: {}, ru: false }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const theme = () => { document.documentElement.style.colorScheme = S.theme === 'dark' ? 'dark' : S.theme === 'light' ? 'light' : ''; }; theme();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* без сохранения игра тоже работает */ } };
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let kept = false; const keepIt = () => { if (!kept) { kept = true; navigator.storage?.persist?.().catch(() => {}); } };
const today = () => { keepIt(); if (!S.days.includes(day())) { S.days.push(day()); S.days = S.days.slice(-400); } S.log[day()] = (S.log[day()] || 0) + 1; for (const k of Object.keys(S.log).sort().slice(0, -60)) delete S.log[k]; };
const streak = () => { const d = new Date(); let n = 0; if (!S.days.includes(day(d))) d.setDate(d.getDate() - 1); while (S.days.includes(day(d))) { n++; d.setDate(d.getDate() - 1); } return n; };
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;

/* ---------- звук ---------- */
const RECITERS = [['Аль-Хусари, учебное чтение', 'Husary_Muallim_128kbps'], ['Аль-Хусари, обычное чтение', 'Husary_128kbps'], ['Мишари Аль-Афаси', 'Alafasy_128kbps']];
const player = new Audio(); let onEnd = null, litEl = null, playId = 0;
const lit = el => { litEl?.classList.remove('on'); litEl = el || null; litEl?.classList.add('on'); };
const stop = () => { playId++; clearInterval(cut); onEnd = null; player.pause(); lit(); };
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3200); };
let cut = 0;
const play = (url, el, end, rate) => {
  stop(); const id = playId, seg = url && url.u ? url.at : null, urls = [].concat(seg ? url.u : url); lit(el); onEnd = end || null;
  const go = k => { player.src = urls[k]; player.playbackRate = rate || S.speed;
    if (seg) { const set = () => { if (id === playId) player.currentTime = Math.max(0, seg[0] - .06); }; player.readyState > 0 ? set() : player.addEventListener('loadedmetadata', set, { once: true });
      cut = setInterval(() => { if (id !== playId) return clearInterval(cut); if (player.currentTime >= seg[1] + .1) { clearInterval(cut); player.pause(); const f = onEnd; onEnd = null; lit(); f?.(); } }, 30); }
    player.play().catch(e => {
      if (id !== playId || e.name === 'AbortError') return; clearInterval(cut); if (e.name !== 'NotAllowedError' && urls[k + 1]) return go(k + 1);
      lit(); if (onEnd) { onEnd = null; onStall?.(); } toast(e.name === 'NotAllowedError' ? 'Нажмите на кнопку со звуком ещё раз.' : 'Звук не загрузился. Проверьте интернет.'); }); };
  go(0);
};
let onStall = null;
// записи букв лежат в voices.js; пока он не загрузился, звук берётся по сети
const blobs = {}, own = (k, c) => { const b = window.VOICES?.[k]?.[c]; if (!b) return []; return [blobs[k + c] ||= URL.createObjectURL(new Blob([Uint8Array.from(atob(b), x => x.charCodeAt(0))], { type: 'audio/mpeg' }))]; };
const nameUrl = c => [...own('n', c), ...VOICE.base.map(b => `${b}chiqish/denoise/h_${VOICE.name[c]}.mp3`)], vowUrl = c => [...own('v', c), ...VOICE.base.map(b => `${b}tahlil/${VOICE.vowels[c]}.mp3`)];
{ const s = document.createElement('script'); s.src = 'voices.js'; s.async = true; document.head.append(s); }
player.addEventListener('ended', () => { clearInterval(cut); const f = onEnd; onEnd = null; lit(); f?.(); });
const wordUrl = k => `https://audio.qurancdn.com/wbw/${k}.mp3`;
const ayahUrl = (s, a) => `https://everyayah.com/data/${RECITERS[S.reciter][1]}/${String(s).padStart(3, '0')}${String(a).padStart(3, '0')}.mp3`;
const EAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';

let actx = null;
const ding = ok => { if (!S.fx) return; try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); const t = actx.currentTime; (ok ? [[523, 0], [784, .09]] : [[220, 0]]).forEach(([f, d]) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.09, t + d + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d + .22); o.connect(g).connect(actx.destination); o.start(t + d); o.stop(t + d + .25); }); } catch { /* без звука тоже понятно */ } };

// в исходном тексте сдвинутый танвин записан танвином с маленьким мимом; показываем его так, как в печатном мусхафе
const dsp = h => h.replace(/\u064b(\u0651?)\u06ed/g, '\u08f0$1').replace(/\u064c(\u0651?)\u06ed/g, '\u08f1$1').replace(/\u064d(\u0651?)\u06e2/g, '\u08f2$1');

const ara = t => t.replace(/[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\u200d]+(?: [\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\u200d]+)*/g, x => `<bdi class="ia">${x}</bdi>`);

/* ---------- буквы и слова ---------- */
const LET = L.letters.map(([c, name, how]) => ({ c, name, how }));
const nameOf = Object.fromEntries(LET.map(l => [l.c, l.name]));
const ALIKE = { 'ا': 'أإآٱىءئؤ', 'ي': 'ىئ', 'و': 'ؤ', 'ه': 'ة', 'ت': 'ة', 'ك': '' };
const MARK = '\u064b-\u065f\u0670\u06d6-\u06ed';
const bare = t => t.replace(new RegExp(`[${MARK}\u0640]`, 'g'), '');
const parts = t => t.match(new RegExp(`[\u0621-\u064a\u0671][${MARK}]*`, 'g')) || [];
const has = (t, c) => bare(t).includes(c);
const maybe = (t, c) => has(t, c) || [...(ALIKE[c] || '')].some(x => bare(t).includes(x));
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
const LEVELS = []; let at = 0; const R = Object.fromEntries(L.reading.map(r => [r.id, r]));
const pushR = (id, w) => LEVELS.push({ id, w, kind: 'reading', r: R[id], label: R[id].sign, title: R[id].name, cap: { r1: '«а»', r2: '«и»', r3: '«у»', r4: 'сукун' }[id] });
LEVELS.push({ id: 's0', w: 1, kind: 'start', label: '←', title: 'Как устроено письмо', cap: 'начало' });
L.groups.forEach((n, g) => {
  for (let i = 0; i < n; i++, at++) LEVELS.push({ id: 'l' + at, w: 1, kind: 'letter', i: at, label: LET[at].c, title: 'Буква ' + LET[at].name, cap: LET[at].name.split(' ')[0] });
  LEVELS.push({ id: 'g' + g, w: 1, kind: 'gate', from: at - n, to: at, label: '★', title: 'Проверка: ' + LET.slice(at - n, at).map(l => l.name).join(', '), cap: 'проверка' });
  if (g === 0) { ['r1', 'r2', 'r3'].forEach(r => pushR(r, 1)); LEVELS.push({ id: 'x1', w: 1, kind: 'gate', syl: 1, label: '★', title: 'Проверка слогов', cap: 'слоги' }); }
  if (g === 3) pushR('r4', 1);
});
PAIRS.forEach(d => LEVELS.push({ id: d.id, w: 1, kind: 'pairs', d, label: d.set[0], title: d.name, cap: 'на слух' }));
JOIN.forEach((j, i) => LEVELS.push({ id: j.id, w: 2, kind: 'join', j, label: ['د', 'بـ', 'ـبـ', 'ـثـ'][i], title: j.name }));
const pushW = (v, label, title) => LEVELS.push({ id: v, w: 3, kind: 'words', words: v, label, title });
pushW('v1', 'قُلْ', 'Читаем короткие слова'); ['r5', 'r6', 'r7'].forEach(r => pushR(r, 3)); pushW('v2', 'رَبِّ', 'Читаем слова подлиннее'); ['r8', 'r9'].forEach(r => pushR(r, 3)); pushW('v3', 'ٱلْـ', 'Читаем длинные слова');
LEVELS.push({ id: 'x3', w: 3, kind: 'gate', mix: 1, label: '★', title: 'Проверка чтения слов' }); pushR('r10', 4);
[...TAJWID.slice(0, -1), SILENT, SPECIAL, TAJWID.at(-1)].forEach(r => LEVELS.push({ id: r.id, w: 4, kind: r.exam ? 'gate' : 'rule', rule: r, label: r.sign, title: r.name }));
LEVELS.push({ id: 'p0', w: 5, kind: 'before', label: '۩', title: BEFORE.name });
COURSE.ladder.forEach((p, i) => LEVELS.push({ id: 'p' + (i + 1), w: 5, kind: 'ladder', p, label: String(i + 1), title: 'Аяты: ' + (p.lo === p.hi ? p.lo : (p.lo === 33 ? 39 : p.lo) + '–' + (p.lo === 33 ? '50' : p.hi)) + ' ' + plural(p.lo === 33 ? 50 : p.hi, 'слово', 'слова', 'слов') }));
const done = id => !!(S.stars[id] || S.steps[id] || (id === 's0' && S.stars.l0));
const open = i => S.all || i === 0 || done(LEVELS[i - 1].id) || done(LEVELS[i].id);
const next = () => LEVELS.findIndex(l => !done(l.id));
const known = () => { const n = LEVELS.filter(l => l.kind === 'letter' && done(l.id)).length; return LET.slice(0, Math.max(n, 1)); };
const SHORT = [1, ...Array.from({ length: 37 }, (_, i) => 114 - i)];
const pagesRead = () => Object.keys(S.pages).length;
// сколько сделано на ступени
const stageStat = n => n < 6 ? (ls => [ls.filter(l => done(l.id)).length, ls.length])(LEVELS.filter(l => l.w === n)) : n === 6 ? [SHORT.filter(x => S.read[x]).length, SHORT.length] : [pagesRead(), 604];
// куда вести дальше
const goal = () => { const i = next(); if (i >= 0) return { st: LEVELS[i].w, hash: LEVELS[i].id, title: LEVELS[i].title }; const s = SHORT.find(x => !S.read[x]); if (s) return { st: 6, hash: 's' + s, title: 'Сура ' + SURAHS[s - 1][0] }; return { st: 7, hash: 'q' + S.bm, title: 'Страница ' + S.bm }; };

/* ---------- что уже пройдено ---------- */
const GIVES = { ...Object.fromEntries(ORDER), t2: ['open'], t3: ['iq'], t7: ['pause'], t10: ['sil'], t11: ['rare'] };
Object.entries(GLOSS.s).forEach(([k, v]) => L.gloss[k] ||= v);
const LEX = COURSE.lex.map(([t, s, a, i], gi) => ({ t, g: GLOSS.w[gi], k: `${String(s).padStart(3, '0')}_${String(a).padStart(3, '0')}_${String(i + 1).padStart(3, '0')}`, n: NEEDS(t), len: parts(t).length }));
const ctxCache = {};
const makeCtx = has => { const key = [...has].sort().join(); return ctxCache[key] ||= { has, letters: LET.filter(l => has.has(l.c)), lex: LEX.filter(w => w.n.every(x => has.has(x))), v: V.filter(([, , id]) => has.has(id)) }; };
const ctxAt = l => { const has = new Set(); for (const x of LEVELS) { (GIVES[x.id] || []).forEach(g => has.add(g)); if (x.id === l.id) break; } return makeCtx(has); };
const ctxDone = () => { const has = new Set(); LEVELS.forEach(x => done(x.id) && (GIVES[x.id] || []).forEach(g => has.add(g))); return makeCtx(has); };
let C = null; // пройденное для урока, который сейчас собирается
// знаки, которые объясняются только в таджвиде
const RARE = [['open', /[\u08f0-\u08f2]/], ['iq', /[\u06e2\u06ed]/], ['pause', /[\u06d6-\u06dc\u06de\u06e9]/], ['sil', /[\u06df\u06e0]/], ['rare', /[\u06ea-\u06ec]/]];
const plainFor = t => { const x = dsp(t); return RARE.every(([f, re]) => C.has.has(f) || !re.test(x)); };

/* ---------- задания: h — вид, по нему берутся пояснение и навык ---------- */
const V = [['\u064e', 'а', 'a', 'фатха', 0], ['\u0650', 'и', 'i', 'касра', 1], ['\u064f', 'у', 'u', 'дамма', 3]];
const sylT = (c, v) => c === 'ا' ? { a: 'أَ', i: 'إِ', u: 'أُ' }[v[2]] : c + v[0];
const sylU = (c, v) => ({ u: vowUrl(c), at: VOICE.seg[c][v[4]] });
const triple = c => ({ u: vowUrl(c), at: VOICE.seg[c][4] });
const others = (right, pool, n = 3) => mix(pool.filter(x => x !== right)).slice(0, n);
// сначала похожие из пройденных, потом остальные пройденные
const near = (l, pool, n = 3) => { const p = pool.filter(x => x !== l), like = mix(p.filter(x => LETTER_MORE[l.c].alike.includes(x.c))), rest = mix(p.filter(x => !like.includes(x))); return mix([l, ...[...like.slice(0, 2), ...rest, ...like.slice(2)].slice(0, n)]); };
const joiner = l => !L.nojoin.includes(l.c);
const SHAPES = ['●', '■', '▲', '◆'];
const HAR = Object.fromEntries(V.map(v => [v[0], v]));
const TWIN = 'أإؤئءاىٱ';
const T = {
  /* буквы */
  hearName: (l, pool) => pool.length < 2 ? null : { h: 'hear', l: l.c, q: 'Какую букву назвал чтец?', url: nameUrl(l.c), ar: true, opts: near(l, pool).map(x => ({ t: x.c, c: x.c, ok: x === l })), tell: `Это «${l.name}»` },
  pickLetter: (l, pool) => pool.length < 2 ? null : { h: 'pick', l: l.c, q: `Где буква «${l.name}»?`, ar: true, opts: near(l, pool).map(x => ({ t: x.c, c: x.c, ok: x === l })), tell: `Это «${l.name}»` },
  pickName: (l, pool, p = rnd(4)) => pool.length < 2 ? null : { h: 'pick', l: l.c, q: 'Как называется эта буква?', big: form(l.c, p), opts: near(l, pool).map(x => ({ t: x.name, c: x.c, ok: x === l })), tell: `Это «${l.name}»` },
  look: (l, pool) => pool.length < 2 ? null : { h: 'pick', l: l.c, q: 'Какая буква так выглядит?', hint: LOOK[l.c][0].toUpperCase() + LOOK[l.c].slice(1), ar: true, opts: near(l, pool).map(x => ({ t: x.c, c: x.c, ok: x === l })), tell: `Это «${l.name}»` },
  same: (l, pool) => { const p = pool.filter(x => x !== l); if (!p.length) return null; const yes = Math.random() < .5, x = yes ? l : near(l, pool, 1).find(y => y !== l); return { h: 'same', l: l.c, q: 'Чтец назвал эту букву?', big: x.c, url: nameUrl(l.c), keep: true, opts: [{ t: 'Да', ok: yes }, { t: 'Нет', ok: !yes }], tell: `Прозвучала «${l.name}» ${l.c}` }; },
  which: (l, pool) => pool.length < 2 ? null : { h: 'which', kind: 'which', l: l.c, q: 'Какой голос называет эту букву?', big: l.c, items: near(l, pool, 2).map(x => ({ url: nameUrl(x.c), ok: x === l })), tell: `Это «${l.name}»` },
  odd: (l, pool) => { const a = joiner(l) ? l : one(pool.filter(joiner)), b = joiner(l) ? one(pool.filter(x => x !== l)) : l; if (!a || !b || a === b) return null; return { h: 'pick', l: b.c, q: 'Какая буква здесь лишняя?', hint: 'Остальные три — одна и та же буква в разных местах слова', ar: true, opts: mix([{ t: form(b.c, rnd(4)), c: b.c, ok: true }, ...mix([0, 1, 2, 3]).slice(0, 3).map(p => ({ t: form(a.c, p), c: a.c }))]), tell: `Лишняя «${b.name}», остальные «${a.name}»` }; },
  grid: (l, pool) => { const p = near(l, pool, 5).filter(x => x !== l); return { h: 'grid', kind: 'grid', l: l.c, q: `Найдите все «${l.name}»`, hint: 'Их четыре', cells: mix([...[0, 1, 2, 3].map(k => ({ t: form(l.c, k), ok: true })), ...Array.from({ length: 8 }, (_, i) => ({ t: p.length ? form(p[i % p.length].c, rnd(4)) : SHAPES[i % 4] }))]), tell: `Это «${l.name}»` }; },
  sort: (l, pool) => { const b = near(l, pool, 1).find(x => x !== l); if (!b) return null; return { h: 'sort', kind: 'sort', l: l.c, q: 'Разложите буквы по корзинам', bins: mix([l, b]).map(x => [x.c, x.name]), items: mix([0, 1, 2, 3, 4, 5].map(i => { const x = i % 2 ? l : b; return { t: form(x.c, rnd(4)), c: x.c }; })), tell: `«${l.name}»: ${LOOK[l.c]}` }; },
  flash: (l, pool) => pool.length < 2 ? null : { h: 'flash', kind: 'flash', l: l.c, q: 'Запомните букву', show: form(l.c, rnd(4)), opts: near(l, pool).map(x => ({ t: x.c, c: x.c, ok: x === l })), tell: `Это была «${l.name}»` },
  pos: l => { const two = !joiner(l), p = two ? one([0, 3]) : rnd(4), n = two ? { 0: 'Отдельно', 3: 'После другой буквы' } : ['Отдельно', 'В начале слова', 'В середине слова', 'В конце слова']; return { h: 'pick', l: l.c, q: `Где стоит «${l.name}»?`, big: form(l.c, p), keep: true, opts: Object.entries(n).map(([k, t]) => ({ t, ok: +k === p })), tell: (two ? n[p] : n[p]) + '' }; },
  trace: l => ({ h: 'trace', kind: 'trace', l: l.c, q: `Обведите букву «${l.name}»`, c: l.c, url0: nameUrl(l.c), tell: `Это «${l.name}»` }),
  sayL: l => ({ h: 'self', kind: 'read', l: l.c, q: 'Назовите эту букву вслух', w: { t: l.c, u: nameUrl(l.c) }, tell: '' }),
  row: pool => pool.length < 3 ? null : { h: 'row', kind: 'row', q: 'Назовите буквы вслух, справа налево', items: mix(pool).slice(0, 5).map(x => ({ t: form(x.c, rnd(4)), n: x.name, u: nameUrl(x.c) })), tell: '' },
  next: pool => { const i = rnd(LET.length - 3); const s = LET.slice(i, i + 4); if (!s.every(x => pool.includes(x))) { const j = rnd(Math.max(1, pool.length - 3)), q = pool.slice(j, j + 4); if (q.length < 4 || LET.indexOf(q[3]) - LET.indexOf(q[0]) !== 3) return null; s.splice(0, 4, ...q); } return { h: 'pick', l: s[3].c, q: 'Какая буква следующая в алфавите?', html: `<div class="boxes ar">${s.slice(0, 3).map(x => `<span>${x.c}</span>`).join('')}<span class="gap"></span></div>`, ar: true, opts: mix([s[3], ...others(s[3], pool.filter(x => !s.includes(x)).concat(s.slice(0, 2)))]).map(x => ({ t: x.c, c: x.c, ok: x === s[3] })), tell: `Дальше идёт «${s[3].name}»` }; },
  pairs: ls => ls.length < 3 ? null : { h: 'pairs', q: 'Соедините буквы с названиями', pairs: ls.map(l => [l.c, l.name]), tell: 'Все пары верны' },
  flip: ls => ls.length < 3 ? null : { h: 'flip', kind: 'flip', q: 'Найдите пары', cards: mix(ls.flatMap(l => [{ k: l.c, t: l.c, ar: true }, { k: l.c, t: l.name }])), tell: 'Все пары найдены' },
  order: ls => ls.length < 3 ? null : { h: 'order', kind: 'order', q: 'Нажимайте буквы по порядку алфавита', items: ls.map(l => l.c), tell: ls.map(l => l.name).join(', ') },
  /* слоги: голос кари вырезан по фразам, поэтому звучат только пройденные огласовки */
  sylHear: (l, pool, v = one(C.v)) => { const o = [...C.v.filter(x => x !== v).map(x => sylT(l.c, x)), ...near(l, pool).filter(x => x !== l).map(x => sylT(x.c, v))]; if (!o.length) return null; return { h: 'hear', l: l.c, v: 1, q: 'Какой слог прочитал чтец?', url: sylU(l.c, v), ar: true, opts: mix([{ t: sylT(l.c, v), ok: true }, ...mix(o).slice(0, 3).map(t => ({ t }))]), tell: `«${l.name}» и ${v[3]}: ${sylT(l.c, v)}` }; },
  sylWhich: (l, pool, v = one(C.v)) => { const o = [...C.v.filter(x => x !== v).map(x => sylU(l.c, x)), ...near(l, pool).filter(x => x !== l).map(x => sylU(x.c, v))]; if (o.length < 2) return null; return { h: 'which', kind: 'which', l: l.c, v: 1, q: 'Какой голос читает этот слог?', big: sylT(l.c, v), items: mix([{ url: sylU(l.c, v), ok: true }, ...mix(o).slice(0, 2).map(url => ({ url }))]), tell: `«${l.name}» и ${v[3]}` }; },
  sylMix: (l, pool, v = one(C.v)) => C.v.length < 2 || pool.length < 2 || l.c === 'ا' ? null : { h: 'mix', kind: 'mix', l: l.c, v: 1, q: `Составьте слог: «${l.name}» и ${v[3]}`, ls: near(l, pool.filter(x => x.c !== 'ا')).map(x => x.c), vs: C.v.map(x => [x[0], x[3]]), right: [l.c, v[0]], url0: sylU(l.c, v), tell: `«${l.name}» и ${v[3]}: ${sylT(l.c, v)}` },
  sylVow: (l, _, v = one(C.v)) => C.v.length < 2 ? null : { h: 'pick', l: l.c, v: 1, q: 'Какая огласовка у этой буквы?', big: sylT(l.c, v), keep: true, opts: C.v.map(x => ({ t: `${x[3]}, «${x[1]}»`, ok: x === v })), tell: `Это ${v[3]}`, say: sylU(l.c, v) },
  sylSay: l => ({ h: 'self', kind: 'read', l: l.c, v: 1, q: C.v.length > 1 ? 'Прочитайте слоги вслух' : 'Прочитайте слог вслух', w: { t: C.v.map(v => sylT(l.c, v)).join(' '), u: C.v.length > 2 ? triple(l.c) : sylU(l.c, C.v.at(-1)), small: C.v.length > 1 }, tell: '' }),
  sylRow: pool => { const p = mix(pool).slice(0, 5).map(x => [x, one(C.v)]); return p.length < 3 ? null : { h: 'row', kind: 'row', v: 1, q: 'Прочитайте слоги вслух, справа налево', items: p.map(([x, v]) => ({ t: sylT(x.c, v), n: `${x.name}, «${v[1]}»`, u: sylU(x.c, v) })), tell: '' }; },
  sylFlash: (l, pool, v = one(C.v)) => { const o = [...C.v.filter(x => x !== v).map(x => sylT(l.c, x)), ...near(l, pool).filter(x => x !== l).map(x => sylT(x.c, v))]; return o.length ? { h: 'flash', kind: 'flash', l: l.c, v: 1, q: 'Запомните слог', show: sylT(l.c, v), opts: mix([{ t: sylT(l.c, v), ok: true }, ...mix(o).slice(0, 3).map(t => ({ t }))]), tell: `Это был слог ${sylT(l.c, v)}` } : null; },
  /* слова */
  wHear: (w, pool) => { const o = mix(pool.filter(x => bare(x.t) !== bare(w.t))).slice(0, 3); return o.length < 2 ? null : { h: 'hear', w1: 1, q: 'Послушайте и выберите слово', audio: w.k, ar: true, opts: mix([{ t: w.t, ok: true }, ...o.map(x => ({ t: x.t }))]), tell: `Прозвучало ${w.t}` }; },
  wRead: w => ({ h: 'self', kind: 'read', w1: 1, q: 'Прочитайте слово вслух', w: { t: w.t, u: wordUrl(w.k) }, tell: '' }),
  wMatch: ws => ws.length < 3 ? null : { h: 'match', kind: 'match', w1: 1, q: 'Соедините звук и слово', ws, tell: 'Все слова на местах' },
  wBuild: (w, model) => { const p = parts(w.t); if (p.length < 2 || p.length > 6) return null; const e = mix([...new Set(C.lex.flatMap(x => parts(x.t)))].filter(x => !p.includes(x))).slice(0, p.length > 3 ? 1 : 2); return { h: 'build', w1: 1, q: model ? 'Соберите слово по образцу' : 'Послушайте и соберите слово', audio: w.k, model: model && w.t, build: w.t, extra: e, tell: `Слово: ${w.t}` }; },
  wMiss: w => { const p = parts(w.t), i = rnd(p.length), c = p[i], o = mix([...new Set(C.lex.flatMap(x => parts(x.t)))].filter(x => x !== c && x[0] !== c[0] && x.slice(1) === c.slice(1) && !(TWIN.includes(x[0]) && TWIN.includes(c[0])))).slice(0, 3); return p.length < 2 || p.length > 6 || o.length < 2 ? null : { h: 'miss', w1: 1, q: 'Какой буквы не хватает?', audio: w.k, html: `<div class="boxes ar">${p.map((x, k) => `<span${k === i ? ' class="gap"' : ''}>${k === i ? '' : x}</span>`).join('')}</div>`, ar: true, opts: mix([{ t: c, ok: true }, ...o.map(t => ({ t }))]), tell: `Слово: ${w.t}` }; },
  wHar: w => { const p = parts(w.t), at = p.map((x, i) => i < p.length - 1 && x.length === 2 && HAR[x[1]] ? i : -1).filter(i => i >= 0); if (!at.length || C.v.length < 2) return null; const i = one(at), h = p[i][1]; return { h: 'haraka', w1: 1, v: 1, q: 'Какая огласовка у красной буквы?', audio: w.k, html: `<div class="glyph ar" style="font-size:72px">${p.map((x, k) => { const q = k === i ? x[0] : x, a = k && JOINS(p[k - 1][0]), b = k < p.length - 1 && JOINS(q[0]); return k === i ? `<mark>${a ? ZW : ''}${q}${b ? ZW : ''}</mark>` : `${k - 1 === i && a ? ZW : ''}${q}${k + 1 === i && b ? ZW : ''}`; }).join('')}</div>`, keep: true, opts: C.v.map(v => ({ t: `${v[3]}, «${v[1]}»`, ok: v[0] === h })), tell: `Слово: ${w.t}` }; },
  wRow: ws => ws.length < 3 ? null : { h: 'row', kind: 'row', w1: 1, q: 'Прочитайте слова вслух, справа налево', items: ws.slice(0, 4).map(w => ({ t: w.t, n: '', u: wordUrl(w.k) })), tell: '' },
  /* слоги слова и смысл */
  wSyl: w => { const right = ruText(READ(w.t)), n = READ(w.t).syl.length; if (n < 2 || n > 5) return null; const p = parts(w.t), alt = new Set(); for (let g = 0; g < 30 && alt.size < 3; g++) { const i = rnd(p.length), h = p[i][1]; if (p[i].length !== 2 || !HAR[h]) continue; const v = one(C.v.filter(x => x[0] !== h)); if (!v || 'أإ'.includes(p[i][0])) continue; const x = ruText(READ(p.map((y, k) => k === i ? y[0] + v[0] : y).join(''))); if (x !== right) alt.add(x); } return alt.size < 2 ? null : { h: 'syl', w1: 1, q: 'Как читается это слово?', big: w.t, sayRight: w.k, opts: mix([{ t: right, ok: true }, ...[...alt].map(t => ({ t }))]), tell: `Читаем: ${right}` }; },
  wCount: w => { const n = READ(w.t).syl.length; return n < 2 || n > 5 ? null : { h: 'count', w1: 1, keep: true, q: 'Сколько слогов в этом слове?', big: w.t, sayRight: w.k, opts: [...new Set([n - 1, n, n + 1, n < 4 ? n + 2 : n - 2])].filter(x => x > 0).sort().map(x => ({ t: String(x), ok: x === n })), tell: `Слогов ${n}: ${ruText(READ(w.t))}` }; },
  wCut: w => { const r = READ(w.t), n = r.syl.length; if (n < 2 || n > 4) return null; const ch = r.syl.map(x => x.i.map(i => r.items[i].g).join('')); if (new Set(ch).size < n) return null; return { h: 'cut', kind: 'cut', w1: 1, q: 'Соберите слово из слогов', audio: w.k, chunks: ch, full: w.t, tell: `Слово: ${w.t}` }; },
  teach: w => ({ h: 'teach', kind: 'teach', w1: 1, q: 'Прочитайте слово и запомните смысл', w, tell: '' }),
  mean: (w, pool) => { const o = mix(pool.filter(x => x.g !== w.g && bare(x.t) !== bare(w.t))).filter((x, i, a) => a.findIndex(y => y.g === x.g) === i).slice(0, 3); return o.length < 2 ? null : { h: 'mean', w1: 1, q: 'Что значит это слово?', big: w.t, sayRight: w.k, opts: mix([{ t: w.g, ok: true }, ...o.map(x => ({ t: x.g }))]), tell: `Это «${w.g}»` }; },
  find: (w, pool) => { const o = mix(pool.filter(x => x.g !== w.g && bare(x.t) !== bare(w.t))).slice(0, 3); return o.length < 2 ? null : { h: 'mean', w1: 1, q: `Где слово «${w.g}»?`, ar: true, sayRight: w.k, opts: mix([{ t: w.t, ok: true }, ...o.map(x => ({ t: x.t }))]), tell: `Это ${w.t}` }; },
  /* найти ошибку, расставить значки, прочитать слитно, тянуть, найти на слух */
  spot: w => { const r = READ(w.t), p = parts(w.t), S1 = r.syl.map(s => s.ru.map(x => x.t).join('')); if (S1.length < 2 || S1.length > 5) return null; for (let g = 0; g < 25; g++) { const i = rnd(p.length), h = p[i][1]; if (p[i].length !== 2 || !HAR[h] || 'أإ'.includes(p[i][0])) continue; const v = one(C.v.filter(x => x[0] !== h)); if (!v) continue; const S2 = READ(p.map((y, k) => k === i ? y[0] + v[0] : y).join('')).syl.map(s => s.ru.map(x => x.t).join('')), d = S1.map((x, k) => x !== S2[k] ? k : -1).filter(k => k >= 0); if (S2.length === S1.length && d.length === 1) return { h: 'spot', kind: 'spot', w1: 1, q: 'Где ошибка в чтении?', big: w.t, sy: S2, bad: d[0], sayRight: w.k, tell: `Верно: ${S1.join('-')}` }; } return null; },
  marks: w => { const p = parts(w.t); if (p.length < 2 || p.length > 5 || p.some(x => x.length !== 2 || !(HAR[x[1]] || x[1] === '\u0652')) || p.some(x => 'أإآٱ'.includes(x[0])) || C.v.length < 2) return null; return { h: 'marks', kind: 'marks', w1: 1, q: 'Расставьте значки', audio: w.k, p, ms: [...C.v.map(v => [v[0], v[3]]), ...(C.has.has('sk') ? [['\u0652', 'сукун']] : [])], tell: `Слово: ${w.t}` }; },
  hold: (e, r) => { const [s, a, i] = e, k = { nat: [2, 1.3, 3.1], con: [4, 3.3, 6.1], sep: [4, 3.3, 6.1], lazim: [6, 5.2, 8] }[r], ws = ayahWords(s, a); return { h: 'hold', kind: 'hold', rl: 1, q: 'Прочитайте вслух и тяните гласную', big: tint(ws).slice(i, r === 'sep' ? i + 2 : i + 1).join(' '), phrase: true, from: `Сура ${SURAHS[s - 1][0]}, аят ${a}`, need: k, say: r === 'sep' ? ayahUrl(s, a) : wordUrl(wkey(s, a, i)), tell: r === 'nat' ? 'Обычную долгую тянут два счёта' : r === 'lazim' ? 'Здесь тянут шесть счётов' : 'Здесь тянут четыре или пять счётов' }; },
  hunt: () => { for (let g = 0; g < 60; g++) { const s = 114 - rnd(50), a = rnd(QURAN.s[s - 1].length) + 1, ws = ayahWords(s, a); if (ws.length < 4 || ws.length > 8 || !plainFor(ws.join(' ')) || new Set(ws.map(bare)).size < ws.length) continue; const i = rnd(ws.length); if (bare(ws[i]).length < 3) continue; return { h: 'hunt', kind: 'tap', q: 'Какое слово прозвучало?', url: wordUrl(wkey(s, a, i)), ws, html1: ws, hit: i, from: `Сура ${SURAHS[s - 1][0]}, аят ${a}`, say: ayahUrl(s, a), tell: `Прозвучало: ${ws[i]}` }; } return null; },
  ask: (q, big, opts, tell, audio, ar) => ({ h: 'pick', q, big, opts: mix(opts), tell, sayRight: audio, ar })
};
['wHear', 'wRead', 'wBuild', 'wMiss', 'wHar', 'wSyl', 'wCount', 'wCut', 'mean', 'find', 'spot', 'marks'].forEach(k => { const f = T[k]; T[k] = (w, ...a) => { const t = f(w, ...a); if (t) t.wd = w; return t; }; });
const buildable = w => { const n = parts(w.t).length; return n >= 2 && n <= 5; };
// сборщик урока: чаще берёт виды, которые давно не встречались, и не ставит одинаковые подряд
const compose = (must, cands, n) => {
  const out = must.filter(Boolean), cnt = {}, u = S.use; out.forEach(t => { cnt[t.h] = (cnt[t.h] || 0) + 1; });
  for (let g = 0; out.length < n && g < 80; g++) {
    const list = cands.map(f => { const t = f(); return t && [t, f, (u[t.h] || 0) * .5 + (cnt[t.h] || 0) * 5 + Math.random() * 3]; }).filter(Boolean).sort((a, b) => a[2] - b[2]); if (!list.length) break;
    const [t, f] = list.find(([x]) => x.h !== out.at(-1)?.h && !out.some(y => y.q === x.q && y.big === x.big && y.l === x.l && !x.w1)) || list.find(([x]) => x.h !== out.at(-1)?.h) || list[0]; t.re = f; out.push(t); cnt[t.h] = (cnt[t.h] || 0) + 1;
  }
  for (const h in cnt) u[h] = (u[h] || 0) + cnt[h]; if (Math.max(0, ...Object.values(u)) > 60) for (const h in u) u[h] = Math.round(u[h] / 2);
  return out;
};
const letterC = (l, pool) => [() => T.hearName(l, pool), () => T.pickLetter(l, pool), () => T.pickName(l, pool), () => T.look(l, pool), () => T.same(l, pool), () => T.which(l, pool), () => T.odd(l, pool), () => T.grid(l, pool), () => T.sort(l, pool), () => T.flash(l, pool), () => T.pos(l), () => T.trace(l)];
const sylC = (l, pool) => C.v.length ? [() => T.sylHear(l, pool), () => T.sylWhich(l, pool), () => T.sylMix(l, pool), () => T.sylVow(l), () => T.sylSay(l), () => T.sylFlash(l, pool), () => T.sylRow(mix(pool).concat(l))] : [];
const wordC = ws0 => wordC1([...new Set(ws0)]);
const wordC1 = ws => ws.length ? [() => T.wHear(one(ws), C.lex), () => T.wRead(one(ws)), () => T.wBuild(one(ws), C.lex.length < 40), () => T.wMiss(one(ws)), () => T.wHar(one(ws)), () => T.wSyl(one(ws)), () => T.wCut(one(ws)), () => T.wCount(one(ws)), () => T.spot(one(ws)), () => T.marks(one(ws)), () => T.wMatch(mix(ws.length > 5 ? ws : C.lex).slice(0, 3)), () => T.wRow(mix(ws.length > 5 ? ws : C.lex).slice(0, 4))] : [];
const withLetter = c => C.lex.filter(w => w.n.includes(c));
const letterTasks = i => {
  const l = LET[i], pool = C.letters, old = pool.filter(x => x !== l), last = mix(pool.slice(-6)).slice(0, 4);
  if (!old.length) return [T.sayL(l), T.grid(l, pool), T.trace(l), T.pos(l), { ...T.trace(l), q: `Обведите «${l.name}» ещё раз` }];
  const ws = withLetter(l.c), o = one(old);
  return compose([T.hearName(l, pool), T.trace(l)], [...letterC(l, pool).slice(0, -1), ...sylC(l, pool), ...wordC(ws), () => T.hearName(o, pool), () => T.pickName(one(old), pool), () => T.flip(last), () => T.pairs(last), () => T.row(pool), ...(C.v.length ? [() => T.sylHear(one(old), pool)] : [])], pool.length < 3 ? 9 : 12);
};
const reviewTasks = (set, pool, n = 8) => {
  let bag = []; const nx = () => { if (!bag.length) bag = mix(set); return bag.pop(); }, four = () => [...new Set([...mix(set), ...mix(pool)])].slice(0, 4), srt = a => [...a].sort((x, y) => LET.indexOf(x) - LET.indexOf(y)), ws = set.flatMap(l => withLetter(l.c));
  const from = f => () => f(nx());
  return compose([], [from(l => T.hearName(l, pool)), from(l => T.pickName(l, pool)), from(l => T.look(l, pool)), from(l => T.grid(l, pool)), from(l => T.same(l, pool)), from(l => T.sort(l, pool)), from(l => T.which(l, pool)), from(l => T.flash(l, pool)), from(l => T.odd(l, pool)), () => T.row(pool), () => T.flip(four()), () => T.pairs(four()), () => T.order(srt(four())), () => T.next(pool), ...(C.v.length ? [from(l => T.sylHear(l, pool)), from(l => T.sylMix(l, pool)), from(l => T.sylSay(l)), () => T.sylRow(pool)] : []), ...wordC(ws)], n);
};
const cons = () => one(Object.entries(L.syl).filter(([c]) => C.has.has(c)));
const syl = kind => {
  const [c, r] = cons(), v = { fatha: 0, kasra: 1, damma: 2 }[kind], k = v ?? rnd(3);
  const long = ['ا', 'ي', 'و'], tan = [['\u064bا', 'ан'], ['\u064d', 'ин'], ['\u064c', 'ун']], head = ['أَ', 'إِ', 'أُ'];
  if (v != null) { const cs = [...Object.entries(L.syl).filter(([x]) => C.has.has(x)), ['ا', '']], [c1, r1] = one(cs), T1 = V[v], right = [sylT(c1, T1), r1 + T1[1]], rest = [...C.v.filter(x => x !== T1).map(x => [sylT(c1, x), r1 + x[1]]), ...mix(cs.filter(x => x[0] !== c1)).map(([x, y]) => [sylT(x, T1), y + T1[1]])]; return { right, all: [right, ...mix(rest).slice(0, 3)] }; }
  const make = {
    long: () => V.flatMap(([m, s], i) => [[c + m + long[i], r + s + s], [c + m, r + s]]),
    tanwin: () => V.flatMap(([m, s], i) => [[c + tan[i][0], r + tan[i][1]], [c + m, r + s]]),
    sukun: () => V.flatMap(([m, s], i) => [[head[i] + c + '\u0652', s + r], [c + m, r + s]]),
    shadda: () => V.flatMap(([m, s]) => [['أَ' + c + '\u0651' + m, 'а' + (r === 'дж' ? 'ддж' : r + r) + s], ['أَ' + c + m, 'а' + r + s]])
  }[kind];
  const all = make(), right = all[k * 2]; return { right, all: [right, ...mix(all.filter(x => x !== right)).slice(0, 3)] };
};
const readSyl = kind => { const { right, all } = syl(kind); return { ...T.ask('Как это читается?', right[0], all.map(x => ({ t: x[1], ok: x === right })), `${right[0]} читается «${right[1]}»`), v: 1 }; };
const findSyl = kind => { const { right, all } = syl(kind); return { ...T.ask(`Где написано «${right[1]}»?`, '', all.map(x => ({ t: x[0], ok: x === right })), `«${right[1]}» пишется ${right[0]}`, null, true), v: 1 }; };
const alPool = () => AL.filter(w => { const n = NEEDS(w.t); return n && n.every(x => C.has.has(x)); });
const alTask = () => { const w = one(alPool()); return { ...T.ask('Слышен ли здесь лям в артикле?', w.t, [{ t: 'Да, читается', ok: w.moon }, { t: 'Нет, не читается', ok: !w.moon }], w.moon ? 'На ляме сукун, он читается' : 'После ляма шадда, он не читается', w.k), h: 'rule' }; };
const FEAT = { sukun: 'sk', long: 'long', tanwin: 'tan', shadda: 'sh', al: 'al' };
const feat = r => C.lex.filter(w => w.n.includes(FEAT[r.kind]) && w.len < 8);
const readingTasks = r => {
  if (r.kind === 'signs') { const s = mix(r.signs); return compose(s.slice(0, 5).map((x, i) => i % 2 ? T.ask(`Найдите знак: ${x[1].split(':')[0]}`, '', [x, ...others(x, r.signs)].map(y => ({ t: y[0], ok: y === x })), x[1], null, true) : T.ask('Что это за знак?', x[0], [x, ...others(x, r.signs, 2)].map(y => ({ t: y[1], ok: y === x })), x[1])), [...wordC(C.lex.filter(w => w.n.includes('sig') && w.len < 8)), () => { const x = one(r.signs); return T.ask(`Найдите знак: ${x[1].split(':')[0]}`, '', [x, ...others(x, r.signs)].map(y => ({ t: y[0], ok: y === x })), x[1], null, true); }], 13); }
  if (r.kind === 'tajwid') {
    const [h, q] = [r.rules[0][1], r.rules[1][1]], light = 'بتثدذسكهيش', dull = 'سلمنفكهحث';
    const T2 = (ask, set, no, why) => { const a = one([...set]); return { ...T.ask(ask, '', [a, ...mix([...no]).slice(0, 3)].map(x => ({ t: x, ok: x === a })), `${a} — ${why}`, null, true), h: 'rule' }; };
    return mix([1, 2].flatMap(() => [T2('Какая буква всегда твёрдая?', h, light, 'твёрдая буква'), T2('Какая буква даёт калькаля с сукуном?', q, dull, 'буква калькаля')]).concat(T2('На какой букве с шаддой делают гунну?', 'نم', 'بتسفكلقد', 'тянется в нос два счёта')));
  }
  const pool = C.letters;
  if (['fatha', 'kasra', 'damma'].includes(r.kind)) { const v = V[{ fatha: 0, kasra: 1, damma: 2 }[r.kind]], l = () => one(pool); return compose([readSyl(r.kind), T.sylHear(l(), pool, v)], [() => readSyl(r.kind), () => findSyl(r.kind), () => T.sylHear(l(), pool, v), () => T.sylWhich(l(), pool, v), () => T.sylMix(l(), pool, v), () => T.sylVow(l(), pool, v), () => T.sylSay(l()), () => T.sylFlash(l(), pool, v), () => T.sylRow(pool), () => T.grid(l(), pool), () => T.sort(l(), pool)], 12); }
  if (r.kind === 'al') return compose([alTask(), alTask()], [alTask, ...wordC(feat(r))], 13);
  return compose([readSyl(r.kind), findSyl(r.kind)], [() => readSyl(r.kind), () => findSyl(r.kind), ...wordC(feat(r))], 13);
};

/* ---------- задания ступеней 2 и 4 ---------- */
const lone = s => [...s].join(' ');
const joinTasks = j => {
  const pool = j.len.flatMap(n => COURSE.join[n]), say = x => wordUrl(wkey(x[1], x[2], x[3])), w = () => one(pool), share = (a, b) => [...a].filter((c, i) => c === b[i]).length;
  const swap = (x, n = 3) => mix(pool.filter(y => y[0] !== x[0] && y[0].length === x[0].length)).sort((a, b) => share(b[0], x[0]) - share(a[0], x[0])).slice(0, n);
  const brk = () => { const x = one(pool.filter(x => [...x[0]].slice(0, -1).filter(c => L.nojoin.includes(c)).length === 1 && new Set(x[0]).size === x[0].length)); if (!x) return null; const c = [...x[0]].slice(0, -1).find(c => L.nojoin.includes(c)); return { ...T.ask('После какой буквы в слове разрыв?', x[0], [...x[0]].map(t => ({ t, c: t, ok: t === c })), `${c} не соединяется со следующей буквой`, null, true), say: say(x) }; };
  const nj = () => { const c = one([...L.nojoin]); return T.ask('Какая буква не соединяется со следующей?', '', [c, ...mix([...'بتثجحخسشصضطظعغفقكلمنهي']).slice(0, 3)].map(t => ({ t, c: t, ok: t === c })), `Это ${c}`, null, true); };
  const njs = () => ({ h: 'sort', kind: 'sort', rl: 1, q: 'Соединяется ли буква со следующей?', bins: [['1', 'Соединяется'], ['0', 'Не соединяется']], items: mix([...mix([...L.nojoin]).slice(0, 3).map(c => ({ t: c, c: '0' })), ...mix([...'بتثجحخسشصضطظعغفقكلمنهي']).slice(0, 3).map(c => ({ t: c, c: '1' }))]), tell: 'Не соединяются ا د ذ ر ز و' });
  const join = () => { const x = w(); return { ...T.ask('Как эти буквы выглядят вместе?', lone(x[0]), [x, ...swap(x)].map(y => ({ t: y[0], ok: y === x })), `Вместе: ${x[0]}`, null, true), say: say(x) }; };
  const split = () => { const x = w(); return { ...T.ask('Из каких букв это слово?', x[0], [x, ...swap(x)].map(y => ({ t: lone(y[0]), ok: y === x })), `${x[0]} — это ${lone(x[0])}`, null, true), say: say(x) }; };
  const count = () => { const x = w(), n = x[0].length; return { ...T.ask('Сколько букв в этом слове?', x[0], [n, ...mix([2, 3, 4, 5].filter(y => y !== n)).slice(0, 3)].map(y => ({ t: String(y), ok: y === n })), `${n}: ${lone(x[0])}`), say: say(x) }; };
  const flash = () => { const x = w(); return { h: 'flash', kind: 'flash', q: 'Запомните слово', show: x[0], opts: mix([x, ...swap(x)]).map(y => ({ t: y[0], ok: y === x })), tell: `Это было ${x[0]}`, say: say(x) }; };
  const build = () => { const x = w(); return { h: 'build', q: 'Соберите слово по образцу', model: x[0], build: x[0], extra: mix([...'بتسعلمنير'].filter(c => !x[0].includes(c))).slice(0, 2), tell: `Слово: ${x[0]}`, say: say(x) }; };
  const alike = () => { const x = w(), fam = ['بتثني', 'جحخ', 'سش', 'صض', 'طظ', 'عغ', 'فق', 'دذ', 'رز'], c = [...x[0]], i = mix(c.map((_, k) => k)).find(k => fam.some(f => f.includes(c[k])) && c.indexOf(c[k]) === c.lastIndexOf(c[k])); if (i == null) return null; const f = fam.find(f => f.includes(c[i])), more = f.length < 3 ? mix([...'بجسصعفدر'].filter(z => !f.includes(z))).slice(0, 2) : []; return { ...T.ask(['Какая буква стоит первой?', 'Какая буква стоит второй?', 'Какая буква стоит третьей?', 'Какая буква стоит четвёртой?'][i], x[0], [...mix([...f].filter(z => z !== c[i])).slice(0, 3), c[i], ...more].map(t => ({ t, c: t, ok: t === c[i] })), `Это «${nameOf[c[i]]}»`, null, true), say: say(x), l: c[i] }; };
  const row = () => ({ h: 'row', kind: 'row', q: 'Назовите буквы каждого слова вслух', items: mix(pool).slice(0, 3).map(x => ({ t: x[0], n: [...x[0]].map(c => nameOf[c].split(' ')[0]).join(', '), u: say(x) })), tell: '' });
  const pairs = () => { const p = mix(pool.filter(x => x[0].length < 4)).slice(0, 3); return { h: 'pairs', q: 'Соедините слово и его буквы', pairs: p.map(x => [x[0], `<span class="ar">${lone(x[0])}</span>`]), tell: 'Все пары верны' }; };
  return j.kind === 'break' ? compose([njs(), brk()], [brk, nj, build, count, row, split, flash], 12) : j.kind === 'alike' ? compose([alike()], [alike, alike, split, flash, build, row, pairs, join, count], 13) : compose([join(), split()], [join, split, build, flash, count, row, pairs], 13);
};
const ruleTask = (set, e) => {
  const [s, a, i, r] = e, ws = ayahWords(s, a), pair = set.pair || set.pairIf === r;
  const lbl = [...new Set((set.only || Object.keys(set.o)).map(k => set.o[k]))], right = set.o[r];
  const from = set.ayah ? Math.max(0, ws.length - 4) : i, to = pair ? i + 2 : i + 1;
  const big = ws.slice(from, to).map((w, k) => from + k >= i ? `<mark>${w}</mark>` : w).join(' ');
  return { h: 'rule', q: set.q, big, phrase: true, opts: (lbl.length > 4 ? mix([right, ...mix(lbl.filter(x => x !== right)).slice(0, 3)]) : lbl).map(t => ({ t, ok: t === right })), keep: true, tell: right, say: pair || set.ayah ? ayahUrl(s, a) : wordUrl(wkey(s, a, i)), from: `Сура ${SURAHS[s - 1][0]}, аят ${a}` };
};
const setPool = set => COURSE.rules[set.src].filter(e => { if (set.only && !set.only.includes(e[3])) return false; const ws = ayahWords(e[0], e[1]), pair = set.pair || set.pairIf === e[3]; return plainFor(ws.slice(set.ayah ? Math.max(0, ws.length - 4) : e[2], pair ? e[2] + 2 : e[2] + 1).join(' ')); });
const setTasks = (set, n) => { const p = setPool(set), g = [...new Set(p.map(e => e[3]))].map(r => mix(p.filter(e => e[3] === r))), out = []; for (let k = 0; out.length < n; k++) { const e = g[k % g.length].pop(); if (e) out.push(ruleTask(set, e)); else if (g.every(x => !x.length)) break; } return mix(out); };
// слитное чтение двух слов и чтение при остановке: ответы строит разбор слова
const lnText = l => l.map((x, i) => (i ? x.w !== l[i - 1].w ? ' ' : '-' : '') + x.t).join('');
const same0 = (a, b) => a.replace(/[- ]/g, '') === b.replace(/[- ]/g, '');
const linkTask = e => { const ws = ayahWords(e[0], e[1]).slice(e[2], e[2] + 2); if (ws.length < 2 || ws.reduce((n, w) => n + READ(w).syl.length, 0) > 6) return null; const ok = lnText(LINK(ws, false)), apart0 = ws.map(w => ruText(READ(w))).join(' '); if (same0(ok, apart0)) return null; const o = [ok, apart0], sw0 = { 'м': 'н', 'н': 'м', 'й': 'н', 'ў': 'м', 'р': 'ль', 'ль': 'р' }, l = LINK(ws, false), k = l.findIndex(x => x.w === 1) - 1; if (k >= 0) { const m = /(ль|[мнйўр])$/.exec(l[k].t); if (m) { const c = l.map((x, i) => i === k ? { ...x, t: x.t.slice(0, -m[0].length) + sw0[m[0]] } : x), t = lnText(c); if (!o.some(x => same0(x, t))) o.push(t); } } return { h: 'link', rl: 1, q: 'Как это звучит слитно?', big: ws.join(' '), phrase: true, from: `Сура ${SURAHS[e[0] - 1][0]}, аят ${e[1]}`, opts: mix(o.map(t => ({ t, ok: t === ok }))), tell: `Слитно: ${ok}`, say: ayahUrl(e[0], e[1]) }; };
const stopTask = e => { const w = ayahWords(e[0], e[1])[e[2]], ok = lnText(LINK([w])), full = lnText(LINK([w], false)); if (same0(ok, full)) return null; const o = [ok, full]; if (/аа$/.test(ok)) o.push(ok.slice(0, -2)); else if (/х$/.test(ok)) o.push(ok.slice(0, -1) + 'т'); else o.push(full.replace(/н$/, '') + (/н$/.test(full) ? '' : 'н')); return { h: 'stop', rl: 1, q: 'Аят кончается этим словом. Как его прочитать?', big: w, phrase: true, from: `Сура ${SURAHS[e[0] - 1][0]}, аят ${e[1]}`, opts: mix([...new Set(o)].map(t => ({ t, ok: t === ok }))), tell: `При остановке: ${ok}`, say: ayahUrl(e[0], e[1]) }; };
const ruleNew = r => { const p = (src, f) => COURSE.rules[src].filter(e => (!f || f(e[3])) && plainFor(ayahWords(e[0], e[1]).slice(e[2], e[2] + 2).join(' '))), out = [() => T.hunt()]; if (['t3', 't4'].includes(r.id)) { const q = p(r.id === 't3' ? 'noon' : 'meem', k => k !== 'izhar' && k !== 'ikhfa'); out.push(() => linkTask(one(q)), () => linkTask(one(q))); } if (r.id === 't6') { const q = p('stop'); out.push(() => stopTask(one(q)), () => stopTask(one(q))); } if (r.id === 't5') out.push(...['nat', 'con', 'sep', 'lazim'].map(k => () => { const q = p('madd', x => x === k); return q.length ? T.hold(one(q), k) : null; })); return out; };
const setGroups = set => { const p = setPool(set), o = {}; p.forEach(e => (o[set.o[e[3]]] ||= []).push(e)); return Object.entries(o).filter(([, v]) => v.length > 1); };
const setMore = set => { const g = setGroups(set); if (g.length < 2) return []; const ph = e => ruleTask(set, e);
  return [() => { const two = mix(g).slice(0, 2), it = mix(two.flatMap(([n, v]) => mix(v).slice(0, 3).map(e => ({ t: ph(e).big, c: n })))); return { h: 'sort', kind: 'sort', rl: 1, q: set.q, bins: two.map(([n]) => [n, n]), items: it, tell: 'Все примеры на местах' }; },
    () => { const [, v] = one(g), t = ph(one(v)); return { ...t, h: 'rhear', q: 'Послушайте чтеца. Как звучит выделенное место?', url: t.say, say: null, rl: 1 }; },
    () => { const [n, v] = one(g), a = ph(one(v)), o = mix(g.filter(x => x[0] !== n).flatMap(x => x[1])).slice(0, 3).map(ph); return { h: 'rpick', rl: 1, qro: 1, q: `Где правило «${n}»?`, opts: mix([{ t: a.big, ok: true }, ...o.map(x => ({ t: x.big }))]), tell: n, say: a.say }; },
    () => { const [n, v] = one(g.filter(x => x[1].length > 2)) || [], w = n && one(g.filter(x => x[0] !== n)); if (!w) return null; const a = ph(one(w[1])); return { h: 'rodd', rl: 1, qro: 1, q: 'Какой пример здесь лишний?', opts: mix([{ t: a.big, ok: true }, ...mix(v).slice(0, 3).map(e => ({ t: ph(e).big }))]), tell: `Лишний: «${w[0]}». Остальные: «${n}»`, say: a.say }; },
    () => { const [n, v] = one(g), t = ph(one(v)); return { h: 'rself', kind: 'read', rl: 1, q: 'Прочитайте вслух по правилу', hint: n, w: { t: t.big, u: t.say, ph: 1 }, tell: '' }; },
    () => { const it = mix(g).slice(0, 3).map(([n, v]) => { const t = ph(one(v)); return { t: t.big, n, u: t.say }; }); return { h: 'rrow', kind: 'row', rl: 1, qro: 1, q: 'Прочитайте примеры и назовите правила', items: it, tell: '' }; },
    () => { const [n, v] = one(g), yes = Math.random() < .5, e = yes ? one(v) : one(one(g.filter(x => x[0] !== n))[1]), t = ph(e); return { ...t, h: 'rule', q: `${set.q} Верно ли: «${n}»?`, opts: [{ t: 'Верно', ok: yes }, { t: 'Неверно', ok: !yes }] }; },
    ...(g.length > 2 ? [() => { const p = mix(g).slice(0, 3).map(([n, v]) => { const t = ph(one(v)); return [t.big.replace(/<[^>]+>/g, ''), n, t.big]; }); return new Set(p.map(x => x[0])).size < 3 ? null : { h: 'pairs', rl: 1, q: 'Соедините пример и правило', pairs: p, tell: 'Все пары верны' }; }] : [])]; };
const say14 = h => [...h[3]].map(c => LETTER_SAY[c]).join(', ');
const headTasks = () => mix(COURSE.heads).slice(0, 8).map((h, i) => { const t = x => ayahWords(x[0], x[1])[0].replace(/ .*/, ''), o = [h, ...mix(COURSE.heads.filter(x => x !== h)).slice(0, 3)], url = wordUrl(wkey(h[0], h[1], 0)); return i % 2 ? { q: 'Послушайте и выберите начало суры', url, ar: true, opts: mix(o.map(x => ({ t: t(x), ok: x === h }))), tell: say14(h) } : { ...T.ask('Как это прочитать?', t(h), o.map(x => ({ t: say14(x), ok: x === h })), say14(h)), say: url }; });
const signTasks = signs => mix(signs).map((s, i) => i % 2 ? T.ask(`Какой знак: ${s[1]}?`, '', [s, ...others(s, signs)].map(x => ({ t: x[0], ok: x === s })), `${s[0]} — ${s[1]}`, null, true) : T.ask('Что значит этот знак?', s[0], [s, ...others(s, signs, 2)].map(x => ({ t: x[1], ok: x === s })), s[1]));
const qalTask = () => { const w = e => ayahWords(e[0], e[1])[e[2]], g = one(COURSE.rules.qal.filter(e => plainFor(w(e)))), o = [g, ...mix(COURSE.rules.noqal.filter(e => plainFor(w(e)))).slice(0, 3)]; return { ...T.ask('В каком слове есть калькаля?', '', o.map(e => ({ t: w(e), ok: e === g })), `Калькаля в слове ${w(g)}`, null, true), say: wordUrl(wkey(...g)), h: 'rule' }; };
const pairTasks = d => { const set = [...d.set].map(c => LET.find(l => l.c === c)); let bag = []; const nx = () => { if (!bag.length) bag = mix(set); return bag.pop(); }; return compose([T.hearName(nx(), set), T.which(nx(), set)], [() => T.hearName(nx(), set), () => T.which(nx(), set), () => T.same(nx(), set), () => T.sylHear(nx(), set), () => T.sylWhich(nx(), set), () => T.sylSay(nx()), () => T.sort(nx(), set), () => T.wHear(one(set.flatMap(l => withLetter(l.c))), set.flatMap(l => withLetter(l.c))), () => T.sylRow(set.concat(set)), () => T.wMatch(mix(set.flatMap(l => withLetter(l.c)).filter((w, i, x) => x.indexOf(w) === i)).slice(0, 3))], 14); };
const silentTasks = () => { const ws = []; for (let s = 114; s > 60; s--) QURAN.s[s - 1].forEach((t, a) => t.split('|').forEach((w, i) => { const c = w.replace(/ .*/, ''); if (bare(c).length < 8 && plainFor(c) && (/و[\u0652]?ا\u06df$/.test(c) || (/^ٱل[^ل\u064b-\u0652][\u064b-\u0650]*\u0651/.test(c)))) ws.push([c, s, a + 1, i]); }));
  const A = mix(ws.filter(w => w[0].endsWith('\u06df'))).slice(0, 4), B = mix(ws.filter(w => !w[0].endsWith('\u06df'))).slice(0, 4);
  return mix([...A.map(w => [w, 'ا']), ...B.map(w => [w, 'ل'])]).map(([w, c]) => ({ ...T.ask('Какая буква пишется, но не читается?', w[0], [...new Set([c, ...mix([...bare(w[0])].filter(x => x !== c && !'ٱا'.includes(x) && /[\u0621-\u064a]/.test(x)))])].slice(0, 4).map(t => ({ t, ok: t === c })), c === 'ا' ? 'Алиф после «вав» в конце глагола не читается' : 'Лям артикля сливается со следующей буквой', null, true), say: wordUrl(wkey(w[1], w[2], w[3])) })); };
const SPOT = { 'Сакт': 'Короткая пауза без вдоха', 'Ималя': '«а» наклоняется к «э»', 'Ишмам': 'Губы округляются без звука', 'Тасхиль': 'Вторая хамза звучит мягко' };
const spotTasks = () => mix(SPECIAL.places).map(([s, a, k, d]) => { const ws = ayahWords(s, a), i = Math.max(0, ws.findIndex(w => /[\u06dc\u06ea-\u06ec]/.test(w))), from = Math.max(0, i - 1); return { q: 'Что особенного в этом месте?', big: ws.slice(from, i + 2).map((w, j) => from + j === i ? `<mark>${w}</mark>` : w).join(' '), phrase: true, from: `Сура ${SURAHS[s - 1][0]}, аят ${a}`, keep: true, opts: Object.entries(SPOT).map(([n, t]) => ({ t, ok: n === k })), tell: `${k}: ${SPOT[k].toLowerCase()}`, say: ayahUrl(s, a) }; });
const ruleTasks = r => r === SILENT ? compose(silentTasks().slice(0, 5), [() => silentTasks()[0], () => { const t = silentTasks(), a = t.filter(x => x.opts.find(o => o.ok).t === 'ا').slice(0, 3), b = t.filter(x => x.opts.find(o => o.ok).t === 'ل').slice(0, 3); return { h: 'sort', kind: 'sort', rl: 1, q: 'Какая буква здесь не читается?', bins: [['a', 'Алиф'], ['l', 'Лям']], items: mix([...a.map(x => ({ t: x.big, c: 'a' })), ...b.map(x => ({ t: x.big, c: 'l' }))]), tell: 'Все слова на местах' }; }, () => { const t = silentTasks().slice(0, 3); return { h: 'row', kind: 'row', w1: 1, q: 'Прочитайте слова вслух', items: t.map(x => ({ t: x.big, n: '', u: x.say })), tell: '' }; }, () => T.hunt(), ...wordC(C.lex.filter(w => w.n.includes('al')))], 13) : r === SPECIAL ? compose(spotTasks(), [() => T.hunt(), () => { const [p, q] = mix(SPECIAL.places); return { h: 'which', kind: 'which', q: `Где чтец читает «${p[2]}»?`, hint: SPOT[p[2]], items: q[2] === p[2] ? [{ url: ayahUrl(p[0], p[1]), ok: true }, { url: ayahUrl(112, 1) }] : mix([{ url: ayahUrl(p[0], p[1]), ok: true }, { url: ayahUrl(q[0], q[1]) }]), tell: `Это сура ${SURAHS[p[0] - 1][0]}, аят ${p[1]}` }; }, () => ({ h: 'pairs', q: 'Соедините название и правило', pairs: mix(Object.entries(SPOT)).slice(0, 3), tell: 'Все пары верны', txt: 1 })], 11) : r.exam ? mix(TAJWID.flatMap(x => x.sets ? x.sets.slice(-1).flatMap(s => setTasks(s, 2)) : [])).concat(headTasks().slice(0, 1), signTasks(TAJWID.find(x => x.signs).signs).slice(0, 2), [qalTask()], tapTasks(['ik', 'iq', 'ql', 'm4', 'm6'], 3), [T.hunt()], TAJWID.filter(x => ['t3', 't5', 't6'].includes(x.id)).map(x => { const f = ruleNew(x).slice(1); for (let i = 0; i < 9; i++) { const t = one(f)(); if (t) return t; } return null; }))
  : r.signs ? compose(signTasks(r.signs), [() => ({ h: 'pairs', q: 'Соедините знак и его смысл', pairs: mix(r.signs).slice(0, 3).map(s => [s[0], s[1]]), tell: 'Все пары верны' }), () => { const s = one(r.signs), x = one(r.signs), yes = Math.random() < .5 || s === x; return { h: 'same', q: `Верно ли: «${(yes ? s : x)[1]}»?`, big: s[0], keep: true, opts: [{ t: 'Верно', ok: yes }, { t: 'Неверно', ok: !yes }], tell: `${s[0]} — ${s[1]}` }; }, () => T.hunt(), () => { const f = [['ۚ', 'можно остановиться или продолжить'], ['ۖ', 'лучше продолжить'], ['ۗ', 'лучше остановиться'], ['ۘ', 'остановиться обязательно']], [m, n] = one(f); for (let g = 0; g < 400; g++) { const su = rnd(114), ay = rnd(QURAN.s[su].length), ws = ayahWords(su + 1, ay + 1), i = ws.findIndex(w => w.includes(m)); if (i < 1 || i > ws.length - 3) continue; const cut = ws.slice(Math.max(0, i - 3), i + 3), k = cut.findIndex(w => w.includes(m)); if (cut.filter(w => /[\u06d6-\u06db]/.test(w)).length !== 1 || !plainFor(cut.join(' '))) continue; return { h: 'tap', kind: 'tap', q: `Нажмите на слово, после которого ${n}`, ws: cut, html1: cut, hit: k, from: `Сура ${SURAHS[su][0]}, аят ${ay + 1}`, tell: `Здесь стоит знак ـ${m}` }; } return null; }], 13)
  : r.heads ? compose(headTasks(), [() => { const p = mix(COURSE.heads).slice(0, 3); return { h: 'pairs', q: 'Соедините буквы и чтение', pairs: p.map(h => [ayahWords(h[0], h[1])[0].replace(/ .*/, ''), say14(h)]), tell: 'Все пары верны' }; }, () => { const o = mix(COURSE.heads).slice(0, 3), h = o[0]; return { h: 'which', kind: 'which', q: 'Какой голос читает эти буквы?', big: ayahWords(h[0], h[1])[0].replace(/ .*/, ''), items: mix(o.map(x => ({ url: wordUrl(wkey(x[0], x[1], 0)), ok: x === h }))), tell: say14(h) }; }, () => { const p = mix(COURSE.heads).slice(0, 3); return { h: 'row', kind: 'row', q: 'Прочитайте начала сур вслух', items: p.map(h => ({ t: ayahWords(h[0], h[1])[0].replace(/ .*/, ''), n: say14(h), u: wordUrl(wkey(h[0], h[1], 0)) })), tell: '' }; }, () => T.hunt()], 13)
  : compose(mix(r.sets.flatMap(s => setTasks(s, r.sets.length > 1 ? 3 : 4))), [...r.sets.flatMap(setMore), ...ruleNew(r), ...({ t2: 1, t3: 1, t5: 1 }[r.id] ? [() => tapTasks({ t2: ['ik'], t3: ['iq', 'ik'], t5: ['m4', 'm6'] }[r.id], 1)[0]] : []), () => setTasks(one(r.sets), 1)[0]], 16);
const wordTasks = k => { const [lo, hi, f] = { v1: [2, 4, null], v2: [4, 6, null], v3: [5, 9, ['al', 'sig']] }[k], ws = C.lex.filter(w => w.len >= lo && w.len <= hi && (!f || f.some(x => w.n.includes(x)))); return compose([T.wRead(one(ws)), T.wHear(one(ws), ws), T.wRow(mix(ws).slice(0, 4))], [...wordC(ws), () => T.wRead(one(ws))], 15); };
const TAPS = { ik: 'где «н» или «м» читается скрыто, в нос', iq: 'где «н» превращается в «м»', ql: 'где есть калькаля', m4: 'где тянут четыре или пять счётов', m6: 'где тянут шесть счётов' };
const tapTasks = (kinds, n) => { const found = []; for (const k of kinds) { const o = []; for (let s = 114; s > 49 && o.length < 40; s--) QURAN.s[s - 1].forEach((t, a) => { const ws = t.split('|'); if (ws.length < 3 || ws.length > 8 || !plainFor(t.replace(/\|/g, ' '))) return; const h = tint(ws), hit = h.map((x, i) => x.includes(`j-${k}"`) ? i : -1).filter(i => i >= 0); if (hit.length === 1) o.push({ h: 'tap', kind: 'tap', q: `Нажмите на слово, ${TAPS[k]}`, ws, hit: hit[0], html1: h, say: ayahUrl(s, a + 1), from: `Сура ${SURAHS[s - 1][0]}, аят ${a + 1}`, tell: `Здесь: ${ws[hit[0]]}` }); }); found.push(mix(o)); } const out = []; for (let i = 0; found.length && out.length < n && i < 40; i++) { const x = found[i % found.length].pop(); if (x) out.push(x); } return out; };
const mixTasks = () => mix([R.r4, R.r5, R.r6, R.r7, R.r8].flatMap(r => mix(readingTasks(r)).slice(0, 3)));

/* ---------- общее меню ---------- */
const ICON = { map: '<path d="M6 21V5l6-2 6 2v16M6 21h12M10 21v-6a2 2 0 0 1 4 0v6"/>', review: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>', st7: '<path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>', help: '<path d="M5 4h11l3 3v13H5zM9 10h6M9 14h6"/>', set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>' };
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
/* поделиться, установить на экран */
const LINK0 = location.protocol.startsWith('http') ? location.origin + location.pathname : 'https://rozmetovasadbek420-ai.github.io/alif/';
const shareText = async (text, note, url) => { try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share(url ? { title: 'Алиф', text, url } : { text }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url ? text + ' ' + url : text); toast(note); } catch { toast('Не получилось скопировать. Ссылка: ' + (url || LINK0)); } };
const shareApp = () => shareText('Алиф: бесплатный курс чтения Корана с нуля, от первой буквы до всех сур. Без регистрации.', 'Ссылка скопирована. Отправьте её тому, кто хочет научиться.', LINK0);
let inst = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; }); const isApp = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone;
const install = async () => { if (inst) { inst.prompt(); await inst.userChoice; inst = null; return; } toast(/iphone|ipad/i.test(navigator.userAgent) ? 'В Safari нажмите «Поделиться», потом «На экран Домой».' : 'Откройте меню браузера и выберите «Установить приложение» или «Добавить на главный экран».'); };
const OUT = () => `<section class="world out"><div class="wrap"><h2>Учитесь вместе</h2><p>Игра бесплатная, без рекламы и регистрации. Отправьте ссылку тем, кто тоже хочет читать Коран.</p><div class="ex" style="justify-content:start"><button class="btn" id="shr">Поделиться</button>${isApp() ? '' : '<button class="btn alt" id="ins">Поставить на телефон</button>'}</div></div></section>`;
const bindOut = () => { if ($('#shr')) $('#shr').onclick = shareApp; if ($('#ins')) $('#ins').onclick = install; };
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
    <p>${begun ? `Ступень ${g.st} из 7. Дальше: ${g.title[0].toLowerCase() + g.title.slice(1)}.` : 'Семь ступеней по порядку. Начинаете с алифа, заканчиваете чтением всех 114 сур. Арабский знать не нужно. Бесплатно и без регистрации.'}</p>
    <div class="ex" style="justify-content:start"><button class="btn" id="go">${begun ? 'Продолжить' : 'Начать обучение'}</button>${begun ? (d ? `<button class="btn alt" id="rev">Повторить: ${d} ${plural(d, 'тема', 'темы', 'тем')}</button>` : '') : '<button class="btn alt" id="plc">Я уже что-то умею</button>'}</div>
  </div>${ARCH(lv && lv.kind === 'letter' ? lv.label : 'ا')}</div></section>
  ${begun ? `<section class="daily"><div class="wrap">${WEEK()}<div class="stats"><span><b>${letters}</b>из 28 букв</span><span><b>${LEVELS.filter(l => done(l.id)).length}</b>из ${LEVELS.length} уровней</span><span><b>${pagesRead()}</b>из 604 страниц</span><span><b>${n}</b>${plural(n, 'день', 'дня', 'дней')} подряд</span></div></div></section>` : `<section class="how"><div class="wrap"><h2>Как проходит урок</h2><ol>${[['Узнаёте', 'Слушаете букву, видите, где рождается звук и как её пишут.'], ['Закрепляете', 'Короткие задания: послушать, найти, написать, прочитать.'], ['Читаете', 'Сначала слоги, потом слова Корана и целые аяты за чтецом.']].map(([a, b], i) => `<li><span class="k"><i></i><b>${i + 1}</b></span><span><b>${a}</b>${b}</span></li>`).join('')}</ol><p>В заданиях только то, что вы уже прошли. Забыли букву, нажмите «Подсказка». Прогресс сохраняется в этом браузере.</p></div></section>`}
  <section class="world w1"><div class="wrap"><h2>Весь путь</h2><ol class="route">${STAGES.map((s, i) => { const [a, b] = stageStat(i + 1), full = a >= b, now = g.st === i + 1; return `<li class="${full ? 'full' : now ? 'cur' : ''}"><button data-st="${i + 1}"><span class="k"><i></i><b>${i + 1}</b></span><span class="tx"><b>${s.t}</b><span>${s.d}</span><span class="pr"><i style="width:${a ? Math.max(3, a / b * 100) : 0}%"></i></span><small>${full ? 'Пройдено' : `${a} из ${b} ${['', 'уровней', 'уровней', 'уровней', 'уровней', 'шагов', 'сур', 'страниц'][i + 1]}`}${now ? '. Вы здесь' : ''}</small></span></button></li>`; }).join('')}</ol></div></section>${OUT()}${NAV('map')}`; bindOut();
  $('#go').onclick = () => location.hash = g.hash;
  const rv = $('#rev'), pl = $('#plc'); if (rv) rv.onclick = () => location.hash = 'review'; if (pl) pl.onclick = () => location.hash = 'place';
  $$('[data-st]').forEach(b => b.onclick = () => location.hash = 'st' + b.dataset.st);
};

/* ---------- страница ступени ---------- */
const mapNodes = w => {
  const ls = LEVELS.map((l, i) => ({ ...l, n: i })).filter(l => l.w === w), nx = next(), step = 118, H = ls.length * step + 10;
  const pos = ls.map((_, i) => [50 + 32 * Math.sin(i * .9), i * step + 52]);
  const d = pos.map(([x, y], i) => i ? `C${pos[i - 1][0]} ${pos[i - 1][1] + step / 2} ${x} ${y - step / 2} ${x} ${y}` : `M${x} ${y}`).join('');
  return `<div class="path" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#ffffff66" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${ls.map((l, i) => {
    const st = S.stars[l.id] || 0, ok = open(l.n);
    return `<button class="node k-${l.kind}${done(l.id) ? ' done' : ''}${l.n === nx ? ' now' : ''}" style="left:${pos[i][0]}%;top:${pos[i][1]}px" data-lv="${l.n}" aria-disabled="${!ok}" aria-label="${l.title}${ok ? '' : ', закрыто'}${st ? `, звёзд: ${st}` : ''}"><i></i><span class="ar">${l.label}</span><em>${l.cap || ''}</em>${st ? `<small>${stars(st)}</small>` : ''}</button>`;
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
      ${Object.keys(S.marks).length ? `<h3>Закладки</h3><div class="bms">${Object.keys(S.marks).map(k => { const [x, y] = k.split(':').map(Number); return `<button data-h="q${pageOf(x, y)}-${x}_${y}"><b>${SURAHS[x - 1][0]}</b> ${k}</button>`; }).join('')}</div>` : ''}
      <h3>Тридцать джузов</h3><div class="juz">${jp.map(([f, t], i) => { let c = 0; for (let p = f; p <= t; p++) if (S.pages[p]) c++; return `<button data-h="q${f}" aria-label="Джуз ${i + 1}, прочитано ${c} из ${t - f + 1} страниц"><b>${i + 1}</b><span class="pr"><i style="width:${c / (t - f + 1) * 100}%"></i></span></button>`; }).join('')}</div>
      <h3>Все суры</h3><input id="find" type="search" placeholder="Сура или аят, например 2:255" aria-label="Найти суру или аят"><button class="btn" id="toay" hidden></button><div class="list" id="surahs">${SURAHS.map(([t, m], i) => `<button class="row" data-h="q${pageOf(i + 1, 1)}-${i + 1}" data-f="${i + 1} ${t.toLowerCase()} ${m.toLowerCase()}"><span class="k"><i></i><span class="ar">${i + 1}</span></span><span><b>${t}</b><small>${m}, ${QURAN.s[i].length} ${plural(QURAN.s[i].length, 'аят', 'аята', 'аятов')}, стр. ${pageOf(i + 1, 1)}</small></span></button>`).join('')}</div>`;
    setTimeout(() => { const p = $('#pace'); if (p) p.onchange = () => { S.pace = +p.value; save(); $('#when').textContent = 'Закончите примерно ' + when(); }; const f = $('#find'); if (f) f.oninput = () => { const q = /^\s*(\d+)\s*[: ]\s*(\d+)\s*$/.exec(f.value), ok = q && QURAN.s[q[1] - 1]?.[q[2] - 1], b = $('#toay'); b.hidden = !ok; if (ok) { b.textContent = `Открыть аят ${+q[1]}:${+q[2]}`; b.onclick = () => location.hash = `q${pageOf(+q[1], +q[2])}-${+q[1]}_${+q[2]}`; return; } $$('[data-f]').forEach(r => r.hidden = !r.dataset.f.replace(/[- ]/g, '').includes(f.value.trim().toLowerCase().replace(/[- ]/g, ''))); }; const w = $('#anew'); if (w) w.onclick = () => { S.pages = {}; S.bm = 1; save(); viewStage(7); }; });
  }
  app.innerHTML = `<section class="world full w${n}"><div class="wrap"><button class="back">Весь путь</button><h1>${n}. ${s.t}</h1><p>${s.d}</p>${b && n < 6 ? `<p class="cnt">${a} из ${b}</p>` : ''}${body}${n < 7 ? `<button class="row nextst" data-h="st${n + 1}"><span class="k"><i></i><span class="ar">${n + 1}</span></span><span><b>Следующая ступень: ${STAGES[n].t}</b><small>${STAGES[n].d}</small></span></button>` : ''}</div></section>${NAV(n === 7 ? 'st7' : 'map')}`;
  $('.back').onclick = () => location.hash = 'map';
  $$('[data-lv]').forEach(x => x.onclick = () => open(+x.dataset.lv) ? location.hash = LEVELS[x.dataset.lv].id : toast('Сначала пройдите предыдущий уровень.'));
  $$('[data-h]').forEach(x => x.onclick = () => location.hash = x.dataset.h);
  const cur = $('.node.now') || $('.row.cur'); if (cur && a) cur.scrollIntoView({ block: 'center', behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
};

/* ---------- экран урока ---------- */
const shell = (pct, body, under) => {
  app.innerHTML = dsp(`<div class="play"><div class="top"><button class="x" aria-label="Закрыть урок">×</button><div class="bar"><i style="width:${pct}%"></i></div><button class="hb" id="hlp" hidden>Подсказка</button></div><div class="body">${body}</div><div class="under">${under}</div><dialog class="sheet" id="hsheet" aria-label="Подсказка"></dialog></div>`);
  $('.x').onclick = () => { const l = LEVELS.find(x => '#' + x.id === location.hash); const h = location.hash.slice(1); location.hash = l ? 'st' + l.w : h.startsWith('game') || h === 'review' ? (h === 'review' ? 'map' : 'review') : /^m\d/.test(h) ? 's' + h.slice(1) : 'map'; }; scrollTo({ top: 0, behavior: 'instant' });
};
const wordBtns = (ws, c) => `<div class="words">${ws.map(w => `<button class="w ar" data-k="${w.k}" aria-label="Слушать слово ${w.t}">${c ? paint(w.t, c) : w.t}</button>`).join('')}</div>`;
const bindWords = () => $$('[data-k]').forEach(b => b.onclick = () => openWord(b));
const NEXT = t => `<button class="btn" id="next">${t}</button>`;

// урок буквы: четыре коротких экрана вместо одного длинного
const say3 = c => { const v = (C || ctxDone()).v; return `<div class="says${v.length ? '' : ' one'}"><button class="sayb" data-v="n" aria-label="Послушать название буквы">${EAR}<span>Название</span></button>${v.length ? `<button class="sayb" data-v="v" aria-label="Послушать букву с огласовками">${EAR}<span class="ar">${v.map(x => sylT(c, x)).join(' ')}</span></button>` : ''}</div>`; };
const bindSay = (c, root = document) => $$('[data-v]', root).forEach(b => b.onclick = () => { const v = (C || ctxDone()).v; if (b.dataset.v === 'n') return play(nameUrl(c), b); if (v.length > 2) return play(triple(c), b); let i = 0; const nx = () => i < v.length && play(sylU(c, v[i++]), b, nx); nx(); });
const formsOf = c => `<div class="forms">${['отдельно', 'начало', 'середина', 'конец'].map((t, p) => `<div><span class="ar">${form(c, p)}</span>${t}</div>`).join('')}</div>`;
const introLetter = (i, go) => {
  const l = LET[i], m = LETTER_MORE[l.c], solo = L.nojoin.includes(l.c), like = m.alike.filter(c => C.has.has(c)), ws = withLetter(l.c).slice(0, 4); let k = 0;
  const pages = [
    () => [`<div class="niche">${ARCH(l.c)}</div><h2>Буква ${l.name}</h2>${say3(l.c)}<p class="hint ink">${l.how}</p>`, () => { bindSay(l.c); play(nameUrl(l.c), $('[data-v="n"]')); }],
    () => [`<h2>Где рождается звук</h2><div class="where">${MOUTH(l.c)}</div><div class="tips"><p><b>Попробуйте.</b> ${ara(m.try)}</p><p class="miss"><b>Частая ошибка.</b> ${ara(m.miss)}</p></div>${say3(l.c)}`, () => bindSay(l.c)],
    () => [`<h2>Как пишется</h2>${writeBox(l.c)}`, () => bindWrite(l.c)],
    () => [`<h2>Как выглядит в слове</h2>${formsOf(l.c)}${solo ? '<p class="hint">Со следующей буквой не соединяется.</p>' : '<p class="hint">Главная часть и точки сохраняются, хвостик виден в конце.</p>'}${like.length ? `<h3>Не путайте с тем, что уже знаете</h3><div class="alike">${[l.c, ...like].map(c => `<button class="al${c === l.c ? ' me' : ''}" data-n="${c}"><span class="ar">${c}</span>${nameOf[c]}<small>${LOOK[c]}</small></button>`).join('')}</div><p class="hint">Нажимайте на буквы и сравнивайте звук.</p>` : `<p class="hint">${LOOK[l.c][0].toUpperCase() + LOOK[l.c].slice(1)}.</p>`}`, () => $$('[data-n]').forEach(b => b.onclick = () => play(nameUrl(b.dataset.n), b))],
    ...(C.v.length ? [() => [`<h2>Читаем слоги</h2><p class="hint">Прочитайте сами, потом нажмите и сверьтесь с чтецом.</p><div class="words big">${C.v.map((v, j) => `<button class="w ar" data-s3="${j}">${sylT(l.c, v)}</button>`).join('')}</div>${ws.length ? `<h3>Уже можно прочитать в Коране</h3><p class="hint">В этих словах только знакомые буквы и знаки.</p><div class="words">${ws.map(w => `<button class="w ar" data-k="${w.k}" aria-label="Слушать слово">${paint(w.t, l.c)}</button>`).join('')}</div>` : ''}`, () => { bindWords(); $$('[data-s3]').forEach(b => b.onclick = () => play(sylU(l.c, C.v[b.dataset.s3]), b)); }]] : [])
  ];
  const show = () => { stop(); const [html, bind] = pages[k](); shell(2 + k * 2, `${html}<div class="dots" aria-label="Экран ${k + 1} из ${pages.length}">${pages.map((_, j) => `<i class="${j === k ? 'on' : ''}"></i>`).join('')}</div>`, `${NEXT(k < pages.length - 1 ? 'Дальше' : 'К заданиям')}${k ? '<button class="btn alt" id="bk">Назад</button>' : ''}`); bind(); $('#next').onclick = () => { if (k < pages.length - 1) { k++; show(); } else go(); }; if (k) $('#bk').onclick = () => { k--; show(); }; };
  show();
};
const vowelGrid = kind => { const v = V[{ fatha: 0, kasra: 1, damma: 2 }[kind]]; return `<h3>Послушайте каждый слог</h3><p class="hint">Чтец говорит название буквы, огласовку и сам слог.</p><div class="words big">${C.letters.map(l => `<button class="w ar" data-g="${l.c}">${sylT(l.c, v)}</button>`).join('')}</div>`; };
const bindGrid = kind => $$('[data-g]').forEach(b => b.onclick = () => play(sylU(LET.find(l => l.c === b.dataset.g).c, V[{ fatha: 0, kasra: 1, damma: 2 }[kind]]), b));
const introReading = (r, go) => {
  const ap = r.kind === 'al' ? alPool() : [], ws = r.kind === 'al' ? [...ap.filter(w => w.moon).slice(0, 3), ...ap.filter(w => !w.moon).slice(0, 3)] : r.kind === 'signs' ? mix(C.lex.filter(w => w.n.includes('sig') && w.len < 6)).slice(0, 6) : FEAT[r.kind] ? mix(feat(r).filter(w => w.len < 6)).slice(0, 6) : [];
  shell(4, `<h2>${r.name}</h2><div class="text">${r.text.map(t => `<p>${ara(t)}</p>`).join('')}</div>
    ${r.ex.length ? `<div class="ex">${r.ex.map(e => `<div><span class="ar">${e[0]}</span>${e[1]}</div>`).join('')}</div>` : ''}
    ${r.signs ? `<div class="signs">${r.signs.map(s => `<div><span class="ar">${s[0]}</span><span>${ara(s[1])}</span></div>`).join('')}</div>` : ''}
    ${r.rules ? r.rules.map(x => `<div class="rule"><b>${x[0]}</b><span class="ar">${[...x[1]].join(' ')}</span>${x[2]}</div>`).join('') : ''}
    ${ws.length ? `<p class="hint">Прочитайте слово сами, потом нажмите и сверьтесь с чтецом.</p>${wordBtns(ws)}` : ''}${['fatha', 'kasra', 'damma'].includes(r.kind) ? vowelGrid(r.kind) : ''}`, NEXT('К заданиям'));
  bindWords(); bindGrid(r.kind); $('#next').onclick = go;
};

const SK = { hear: 'Слух', same: 'Слух', which: 'Слух', match: 'Слух', pick: 'Внимание', grid: 'Внимание', sort: 'Внимание', tap: 'Правило', rule: 'Правило', trace: 'Письмо', mix: 'Письмо', build: 'Письмо', miss: 'Письмо', haraka: 'Письмо', self: 'Чтение', row: 'Чтение', spot: 'Чтение', marks: 'Письмо', hunt: 'Слух', syl: 'Чтение', count: 'Чтение', cut: 'Письмо', teach: 'Память', mean: 'Память', flip: 'Память', flash: 'Память', order: 'Память', pairs: 'Память' };
const SI = { 'Слух': '<path d="M7 9a5 5 0 0 1 10 0c0 4-4 4-4 8a3 3 0 0 1-5 2M10 9a2 2 0 0 1 4 0"/>', 'Внимание': '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>', 'Правило': '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>', 'Письмо': '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', 'Чтение': '<path d="M12 7c-2-1.5-5-2-8-2v13c3 0 6 .5 8 2 2-1.5 5-2 8-2V5c-3 0-6 .5-8 2zM12 7v13"/>', 'Память': '<rect x="4" y="7" width="10" height="13" rx="2"/><path d="M9 4h9a2 2 0 0 1 2 2v11"/>' };
const chip = t => { const n = t.rl || (t.rule && ['pick', 'pairs', 'same'].includes(t.h)) ? 'Правило' : SK[t.h] || 'Внимание'; return `<span class="chip c${Object.keys(SI).indexOf(n)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SI[n]}</svg>${n}</span>`; };
// подсказка: показывает букву, огласовки или правило, о которых идёт речь
const helpHtml = t => { const l = t.l && LET.find(x => x.c === t.l), v = V.filter(x => C && C.has.has(x[2])); return `<h2>Подсказка</h2>${t.h && HOWTO[t.h] ? `<p>${HOWTO[t.h]}</p>` : ''}${l && !['hear', 'which', 'same', 'flash'].includes(t.h) ? `<div class="sheethead"><span class="ar">${l.c}</span><h2>${l.name}</h2></div><p>${LOOK[l.c][0].toUpperCase() + LOOK[l.c].slice(1)}.</p>${formsOf(l.c)}` : ''}${['hear', 'which', 'same'].includes(t.h) && C && !t.w1 ? `<h3>Послушайте для сравнения</h3><div class="alike">${(t.opts || []).map(o => o.c).filter(Boolean).concat(t.opts?.some(o => o.c) ? [] : [t.l]).filter((c, i, a) => c && a.indexOf(c) === i).map(c => `<button class="al" data-n="${c}"><span class="ar">${c}</span>${nameOf[c]}</button>`).join('')}</div>` : ''}${(t.v || t.w1) && v.length ? `<h3>Огласовки</h3><div class="signs">${v.map(x => `<div><span class="ar">ـ${x[0]}</span><span>${x[3]}: короткое «${x[1]}»</span></div>`).join('')}${C.has.has('sk') ? '<div><span class="ar">ـْ</span><span>сукун: без гласной</span></div>' : ''}</div>` : ''}${t.rule ? t.rule.text.map(x => `<p>${ara(x)}</p>`).join('') : ''}<button class="btn" id="shut">Вернуться к заданию</button>`; };
const KIND = {
  teach: { html: t => `<div class="glyph ar rd">${t.w.t}</div><p class="ru">${ruOf(READ(t.w.t))}</p><p class="mean big">${t.w.g}</p><button class="t" id="tsay">Послушать</button><button class="t main" id="tok">Запомнили</button>`, bind: (t, end) => { const f = () => play(wordUrl(t.w.k), $('#tsay')); $('#tsay').onclick = f; f(); $('#tok').onclick = () => { $('#tok').disabled = true; end(true, true); $('#next').click(); }; } },
  spot: { html: t => `<p class="hint">Записано так:</p><div class="sy-row">${t.sy.map((x, i) => `<button class="opt" data-y="${i}">${x}</button>`).join('')}</div>`, bind: (t, end) => $$('[data-y]').forEach(b => b.onclick = () => { const ok = +b.dataset.y === t.bad; $$('[data-y]').forEach((x, i) => { x.disabled = true; if (i === t.bad) x.classList.add('good'); }); if (!ok) b.classList.add('wrong'); end(ok); }) },
  marks: { html: t => `<div class="glyph ar rd" id="mw"></div><div class="tiles">${t.ms.map(([m, n]) => `<button class="opt mkb" data-m2="${m}"><span class="ar">ـ${m}</span><small>${n}</small></button>`).join('')}</div>`, bind: (t, end) => { let k = 0, slip = 0; const draw = () => { $('#mw').innerHTML = t.p.map((x, i) => { const q = i < k ? x : x[0], a = i && JOINS(t.p[i - 1][0]), b = i < t.p.length - 1 && JOINS(x[0]); return i === k ? `<mark>${a ? ZW : ''}${q}${b ? ZW : ''}</mark>` : `${a && i - 1 === k ? ZW : ''}${q}${b && i + 1 === k ? ZW : ''}`; }).join(''); }; draw(); $$('[data-m2]').forEach(b => b.onclick = () => { if (k >= t.p.length) return; if (b.dataset.m2 === t.p[k][1]) { k++; draw(); if (k === t.p.length) { $$('[data-m2]').forEach(x => x.disabled = true); end(slip < 2); } } else { slip++; b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 450); } }); } },
  hold: { html: () => '<button class="holdb" id="hd"><b id="hn">0</b><span>Держите</span></button><p class="hint" id="hm">Один счёт примерно полсекунды.</p>', bind: (t, end) => { const b = $('#hd'), [, lo, hi] = t.need, one1 = 550; let t0 = 0, on = 0, tries = 0, over = false; const upd = () => { if (!on || !b.isConnected) return; const n = (performance.now() - t0) / one1; $('#hn').textContent = Math.floor(n); b.style.setProperty('--h', Math.min(1, n / 7)); requestAnimationFrame(upd); }; const down = e => { if (over || on) return; e?.preventDefault?.(); stop(); on = 1; t0 = performance.now(); b.classList.add('live'); upd(); }; const up = () => { if (!on || over) return; on = 0; b.classList.remove('live'); const n = (performance.now() - t0) / one1, ok = n >= lo && n <= hi; $('#hn').textContent = Math.round(n); if (ok) { over = true; return end(tries < 2); } tries++; if (tries > 2) { over = true; return end(false); } $('#hm').textContent = n < lo ? 'Коротко. Подержите дольше.' : 'Долго. Отпустите раньше.'; }; b.onpointerdown = e => { try { b.setPointerCapture(e.pointerId); } catch { /* нажатие не пальцем */ } down(e); }; b.onpointerup = b.onpointercancel = up; b.oncontextmenu = e => e.preventDefault(); b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); }; b.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); up(); } }; } },
  cut: { html: t => `<div class="slot ar" id="slot" aria-label="Собранное слово"></div><div class="tiles">${mix(t.chunks).map(c => `<button class="opt ar" data-q="${c}">${c}</button>`).join('')}</div>`, bind: (t, end) => { let k = 0, slip = 0; $$('[data-q]').forEach(b => b.onclick = () => { if (b.dataset.q === t.chunks[k]) { k++; b.disabled = true; b.classList.add('gone'); $('#slot').textContent = dsp(t.chunks.slice(0, k).join('')); if (k === t.chunks.length) { $('#slot').style.color = 'var(--ok)'; end(slip < 2); } } else { slip++; b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 450); } }); } },
  sort: { html: t => `<div class="${t.rl ? 'phrase' : 'glyph ar'}" id="sb">${t.items[0].t}</div><p class="hint" id="sn">1 из ${t.items.length}</p><div class="bins">${t.bins.map(([c, n]) => `<button class="opt${t.rl ? ' rl' : ''}" data-b="${c}">${t.rl ? '' : `<span class="ar">${c}</span>`}${n}</button>`).join('')}</div>`, bind: (t, end) => { let k = 0, slip = 0; $$('[data-b]').forEach(b => b.onclick = () => { if (b.dataset.b !== t.items[k].c) { slip++; b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 450); return; } b.classList.add('good'); setTimeout(() => b.classList.remove('good'), 220); if (++k === t.items.length) { $$('[data-b]').forEach(x => x.disabled = true); return end(slip < 2); } $('#sb').innerHTML = dsp(t.items[k].t); $('#sn').textContent = `${k + 1} из ${t.items.length}`; }); } },
  which: { html: t => `<div class="ears">${t.items.map((x, i) => `<button class="opt snd" data-e="${i}" aria-label="Голос ${i + 1}">${EAR}<b>${i + 1}</b></button>`).join('')}</div><button class="t main" id="chs" disabled>Выбрать</button>`, bind: (t, end) => { let a = -1; $$('[data-e]').forEach(b => b.onclick = () => { if ($('#chs').dataset.off) return play(t.items[b.dataset.e].url); a = +b.dataset.e; $$('[data-e]').forEach(x => x.classList.toggle('sel', x === b)); $('#chs').disabled = false; play(t.items[a].url); }); $('#chs').onclick = e => { e.currentTarget.dataset.off = 1; e.currentTarget.disabled = true; $$('[data-e]').forEach((x, i) => { x.classList.remove('sel'); if (t.items[i].ok) x.classList.add('good'); else if (i === a) x.classList.add('wrong'); }); end(!!t.items[a].ok); }; }, skip: true },
  flash: { html: t => `<div class="glyph ar" id="fl">${t.show}</div><div class="opts" id="fo" hidden>${t.opts.map((o, i) => `<button class="opt ar" data-i="${i}">${o.t}</button>`).join('')}</div>`, bind: () => { const g = $('#fl'); setTimeout(() => { if (!g.isConnected) return; g.textContent = '?'; g.classList.add('q'); $('#fo').hidden = false; }, 2000); }, own: true },
  row: { html: t => `<div class="rowr">${t.items.map((x, i) => `<button class="opt ${t.qro ? 'qr' : 'ar'}" data-r2="${i}">${x.t}<small></small></button>`).join('')}</div><button class="t main" id="chk">Показать ответы</button><p class="hint" id="rh" hidden>Нажимайте на каждый, чтобы услышать, и сравните со своим чтением.</p><div class="opts two" hidden id="self"><button class="opt" data-r="1">Всё верно</button><button class="opt" data-r="0">Ещё потренирую</button></div>`, bind: (t, end) => { const open = () => { $$('[data-r2] small').forEach((x, i) => x.textContent = t.items[i].n); $('#self').hidden = false; $('#chk').hidden = true; $('#rh').hidden = false; }; $('#chk').onclick = open; $$('[data-r2]').forEach(b => b.onclick = () => { if (!$('#chk').hidden) return toast('Сначала прочитайте весь ряд сами.'); play(t.items[b.dataset.r2].u, b); }); $$('[data-r]').forEach(b => b.onclick = () => end(true, false, b.dataset.r === '0')); } },
  mix: { html: t => `<div class="glyph ar" id="mx">◌</div><div class="tiles">${t.ls.map(c => `<button class="opt ar" data-m="${c}">${c}</button>`).join('')}</div><div class="tiles">${t.vs.map(([m, n]) => `<button class="opt ar" data-h="${m}" aria-label="${n}">ـ${m}</button>`).join('')}</div>`, bind: (t, end) => { let c = '', m = ''; const go = () => { $('#mx').textContent = (c || '◌') + m; if (!c || !m) return; const ok = c === t.right[0] && m === t.right[1]; $$('[data-m],[data-h]').forEach(x => { x.disabled = true; if (x.dataset.m === t.right[0] || x.dataset.h === t.right[1]) x.classList.add('good'); else if (x.classList.contains('sel')) x.classList.add('wrong'); }); play(t.url0); end(ok); }; $$('[data-m]').forEach(b => b.onclick = () => { c = b.dataset.m; $$('[data-m]').forEach(x => x.classList.toggle('sel', x === b)); go(); }); $$('[data-h]').forEach(b => b.onclick = () => { m = b.dataset.h; $$('[data-h]').forEach(x => x.classList.toggle('sel', x === b)); go(); }); } },
  grid: { html: t => `<div class="gridt">${t.cells.map((c, i) => `<button class="opt ar" data-c="${i}">${c.t}</button>`).join('')}</div>`, bind: (t, end) => { let left = t.cells.filter(c => c.ok).length, slip = 0; $$('[data-c]').forEach(b => b.onclick = () => { if (t.cells[b.dataset.c].ok) { b.classList.add('good'); b.disabled = true; if (!--left) { $$('[data-c]').forEach(x => x.disabled = true); end(slip < 2); } } else { slip++; b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 450); } }); } },
  order: { html: t => `<div class="row4 ar" aria-hidden="true">${t.items.map(() => '<span></span>').join('')}</div><div class="tiles">${mix(t.items).map(c => `<button class="opt ar" data-o="${c}">${c}</button>`).join('')}</div>`, bind: (t, end) => { let k = 0, slip = 0; const box = $$('.row4 span'); $$('[data-o]').forEach(b => b.onclick = () => { if (b.dataset.o === t.items[k]) { box[k].textContent = b.dataset.o; box[k].className = 'fill'; b.disabled = true; play(nameUrl(b.dataset.o)); if (++k === t.items.length) end(slip < 2); } else { slip++; b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 450); } }); } },
  flip: { html: t => `<div class="flips">${t.cards.map((c, i) => `<button class="card" data-f="${i}" aria-label="Закрытая карточка"><span class="${c.ar ? 'ar' : ''}">${c.t}</span></button>`).join('')}</div>`, bind: (t, end) => { let a = null, lock = false, left = t.cards.length / 2; const show = (b, on) => { b.classList.toggle('up', on); b.setAttribute('aria-label', on ? t.cards[b.dataset.f].t : 'Закрытая карточка'); }; $$('[data-f]').forEach(b => b.onclick = () => { if (lock || b === a || b.classList.contains('done')) return; show(b, true); const c = t.cards[b.dataset.f]; if (c.ar) play(nameUrl(c.k)); if (!a) { a = b; return; } const p = a; a = null; if (t.cards[p.dataset.f].k === c.k) { [p, b].forEach(x => x.classList.add('done')); if (!--left) end(true); } else { lock = true; setTimeout(() => { show(p, false); show(b, false); lock = false; }, 900); } }); } },
  match: { html: t => `<div class="pairs"><div>${mix(t.ws).map(w => `<button class="opt snd" data-a="${w.k}" aria-label="Послушать слово">${EAR}</button>`).join('')}</div><div>${mix(t.ws).map(w => `<button class="opt ar" data-b="${w.k}">${w.t}</button>`).join('')}</div></div>`, bind: (t, end) => { let a = null, left = t.ws.length, slip = 0; $$('[data-a]').forEach(e => e.onclick = () => { $$('[data-a]').forEach(x => x.classList.remove('sel')); a = e; e.classList.add('sel'); play(wordUrl(e.dataset.a)); }); $$('[data-b]').forEach(e => e.onclick = () => { if (!a) return toast('Сначала нажмите на звук слева.'); if (a.dataset.a === e.dataset.b) { [a, e].forEach(x => { x.classList.remove('sel'); x.classList.add('good', 'gone'); x.disabled = true; }); a = null; if (!--left) end(slip < 2); } else { slip++; e.classList.add('wrong'); setTimeout(() => e.classList.remove('wrong'), 450); } }); }, skip: true },
  read: { html: t => `<div class="${t.w.ph ? 'phrase' : `glyph ar rd${t.w.small ? ' sm' : ''}`}">${t.w.t}</div><button class="t main" id="chk">Проверить себя</button><div class="opts two" hidden id="self"><button class="opt" data-r="1">Получилось</button><button class="opt" data-r="0">Ещё потренирую</button></div>`, bind: (t, end) => { $('#chk').onclick = e => { play(t.w.u, e.currentTarget); $('#self').hidden = false; e.currentTarget.textContent = 'Послушать ещё раз'; }; $$('[data-r]').forEach(b => b.onclick = () => end(true, false, b.dataset.r === '0')); } },
  tap: { html: t => `<div class="taps">${t.ws.map((w, i) => `<button class="opt qr" data-w="${i}">${w}</button>`).join('')}</div><p class="hint">${t.from}</p>`, bind: (t, end) => { $$('[data-w]').forEach(b => b.onclick = () => { const ok = +b.dataset.w === t.hit; $$('[data-w]').forEach((x, i) => { x.disabled = true; x.innerHTML = dsp(t.html1[i]); if (i === t.hit) x.classList.add('good'); }); if (!ok) b.classList.add('wrong'); end(ok); }); } },
  trace: { html: () => '<div class="pad"><canvas width="560" height="560" id="cv" aria-label="Поле для обводки буквы"></canvas><canvas id="wr" hidden></canvas></div><div class="words"><button class="t" id="showw">Показать</button><button class="t" id="clr">Стереть</button><button class="t main" id="okk">Готово</button></div><button class="link" id="pass">Пропустить</button>', bind: (t, end) => {
    const cv = $('#cv'), g = cv.getContext('2d', { willReadFrequently: true }), N = 560, css = getComputedStyle(document.documentElement), ink = document.createElement('canvas'), k = ink.getContext('2d', { willReadFrequently: true }), mk = document.createElement('canvas'), m = mk.getContext('2d', { willReadFrequently: true }); ink.width = ink.height = mk.width = mk.height = N; let mask = null, last = null, used = false;
    const draw = () => { g.clearRect(0, 0, N, N); g.globalAlpha = .22; g.drawImage(mk, 0, 0); g.globalAlpha = 1; g.drawImage(ink, 0, 0); };
    const setup = () => { m.fillStyle = getComputedStyle(cv).color; paintGlyph(m, t.c, N); mask = m.getImageData(0, 0, N, N).data; draw(); };
    setup(); arFont(t.c).then(ok => ok && cv.isConnected && !used && setup());
    k.lineCap = k.lineJoin = 'round'; k.lineWidth = 46; k.strokeStyle = k.fillStyle = css.getPropertyValue('--pom') || '#b01e43';
    const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * N]; };
    cv.onpointerdown = e => { cv.setPointerCapture?.(e.pointerId); used = true; last = at(e); k.beginPath(); k.arc(...last, 23, 0, 7); k.fill(); draw(); }; cv.onpointermove = e => { if (!last) return; const p = at(e); k.beginPath(); k.moveTo(...last); k.lineTo(...p); k.stroke(); last = p; draw(); }; cv.onpointerup = cv.onpointercancel = () => last = null;
    $('#showw').onclick = () => { const w = $('#wr'); w.hidden = false; writer(w, t.c, () => setTimeout(() => { if (w.isConnected) w.hidden = true; }, 700), 1); };
    $('#clr').onclick = () => { k.clearRect(0, 0, N, N); used = false; draw(); }; $('#pass').onclick = () => end(true, true);
    $('#okk').onclick = () => { const d = k.getImageData(0, 0, N, N).data; let all = 0, hit = 0, out = 0; for (let i = 3; i < d.length; i += 16) { const a = mask[i] > 100, b = d[i] > 100; if (a) { all++; if (b) hit++; } else if (b) out++; } const cover = hit / all; if (cover > .72 && out < all * 1.9) { play(t.url0); end(true); } else toast(cover <= .72 ? 'Закрасьте букву целиком, вместе с точками.' : 'Старайтесь не выходить за края. Сотрите и попробуйте ещё раз.'); };
  } }
};
const PRAISE = ['Верно', 'Правильно', 'Так и есть', 'Отлично', 'Точно', 'Хорошо'];
const run = (tasks, done) => {
  const queue = tasks.filter(Boolean), total = queue.length; let passed = 0, errors = 0; const bySrc = {};
  const step = () => {
    stop(); const t = queue.shift(); if (!t) return done(errors, bySrc);
    let over = false, slipped = false;
    const finish = (ok, skip, later) => {
      if (over) return; over = true;
      const redo = () => { const n = !t.again && t.re && t.re(); return n ? { ...n, src: t.src, re: t.re, again: true } : { ...t, again: true, opts: t.opts && (t.keep ? t.opts : mix(t.opts)) }; };
      if (later) queue.push(redo()); else if (skip) passed++; else if (ok) { passed++; if (t.l && S.err[t.l] && !t.again) S.err[t.l]--; }
      else { errors++; if (t.src) bySrc[t.src] = 1; if (t.l) S.err[t.l] = Math.min(9, (S.err[t.l] || 0) + 2); queue.push(redo()); }
      save(); $('.bar i').style.width = passed / total * 100 + '%';
      if (!skip) ding(ok); $('.under').classList.add(later || skip ? 'st-skip' : ok ? 'st-ok' : 'st-no');
      const m = $('#msg'); m.className = ok ? 'good' : 'wrong'; m.textContent = later ? 'Хорошо, вернёмся к этому слову в конце' : skip ? 'Пропущено' : ok ? one(PRAISE) + (t.tell && ok ? '. ' + t.tell : '') : 'Пока нет. ' + t.tell + '. Повторим в конце.'; m.textContent = dsp(m.textContent);
      const pc = !ok && !skip && t.l && finish.pick; if (pc && pc !== t.l && LOOK[pc]) { const y = document.createElement('small'); y.textContent = `«${nameOf[t.l]}»: ${LOOK[t.l]}. «${nameOf[pc]}»: ${LOOK[pc]}.`; m.append(y); }
      if (!skip && !later && (t.say || t.sayRight)) play(t.say || wordUrl(t.sayRight));
      if (t.wd && !later && t.h !== 'teach') { const y = document.createElement('button'); y.className = 'link'; y.id = 'whyw'; y.textContent = 'Разобрать слово'; y.onclick = () => wordSheet(t.wd.k, t.wd.t); m.after(y); }
      const n = $('#next'); n.hidden = false; n.focus({ preventScroll: true });
    };
    const src = t.url || (t.audio && wordUrl(t.audio)), sound = src ? `<button class="ear" id="ear" aria-label="Послушать ещё раз">${EAR}</button>` : '';
    let inner = t.html || ''; const K = KIND[t.kind]; if (K) inner = K.html(t); window.ALIF && (window.ALIF.now = t);
    if (t.opts && !K?.own) inner += `<div class="opts">${t.opts.map((o, i) => `<button class="opt${t.ar ? ' ar' : ''}${t.qro ? ' qr' : ''}" data-i="${i}">${o.t}</button>`).join('')}</div>`;
    if (t.build) {
      const right = parts(t.build), extra = t.extra || [];
      inner = `${t.model ? `<div class="ar" style="font-size:52px">${t.model}</div>` : ''}<button class="slot ar" id="slot" aria-label="Собранное слово, нажмите, чтобы убрать последнюю букву"></button><div class="tiles">${mix([...right, ...extra]).map(p => `<button class="opt ar" data-p="${p}">${p}</button>`).join('')}</div>`;
    }
    if (t.pairs) inner = `<div class="pairs"><div>${mix(t.pairs).map(p => `<button class="opt${t.txt ? '' : ' ar'}${t.rl ? ' qr' : ''}" data-a="${p[0]}">${p[2] || p[0]}</button>`).join('')}</div><div>${mix(t.pairs).map(p => `<button class="opt" data-b="${p[0]}">${p[1]}</button>`).join('')}</div></div>`;
    const nk = t.h && HOWTO[t.h] && !S.met[t.h]; if (nk) S.met[t.h] = 1;
    shell(passed / total * 100, `${chip(t)}<h2>${t.q}</h2>${nk ? `<p class="coach"><b>Новый вид задания.</b> ${HOWTO[t.h]}</p>` : ''}${t.hint ? `<p class="hint">${t.hint}</p>` : ''}${t.big ? t.phrase ? `<div class="phrase">${t.big}</div><p class="hint">${t.from}</p>` : `<div class="glyph ar"${bare(t.big).length > 3 ? ' style="font-size:76px"' : ''}>${t.big}</div>` : ''}${sound}${inner}${src || K?.skip ? '<button class="link" id="skip">Не могу слушать, пропустить</button>' : ''}`, `<p id="msg" role="status"></p><button class="btn" id="next" hidden>Дальше</button>`);
    $('#next').onclick = step; const hb = $('#hlp'); hb.hidden = false; hb.onclick = () => { const d = $('#hsheet'); d.innerHTML = dsp(helpHtml(t)); $('#shut').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); }; $$('[data-n]', d).forEach(b => b.onclick = () => play(nameUrl(b.dataset.n), b)); d.showModal(); };
    if (src) { const e = $('#ear'), p = () => play(src, e); e.onclick = p; p(); } if ($('#skip')) $('#skip').onclick = () => finish(true, true); if (K) K.bind(t, finish);
    if (t.opts) $$('[data-i]').forEach(b => b.onclick = () => {
      if (over) return; const ok = !!t.opts[b.dataset.i].ok;
      $$('[data-i]').forEach(x => { x.disabled = true; if (t.opts[x.dataset.i].ok) x.classList.add('good'); }); if (!ok) b.classList.add('wrong');
      finish.pick = t.opts[b.dataset.i].c; finish(ok);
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
const introText = (h, text, more, go) => { shell(4, `<h2>${h}</h2><div class="text">${text.map(t => `<p>${ara(t)}</p>`).join('')}</div>${more}`, NEXT('К заданиям')); $('#next').onclick = go; $$('[data-u]').forEach(b => b.onclick = () => play(b.dataset.u, b)); };
const introRule = (r, go) => {
  let more = '';
  if (r.signs) more = `<div class="signs">${r.signs.map(s => `<div><span class="ar">${s[0]}</span><span>${s[1]}</span></div>`).join('')}</div>`;
  else if (r.heads) more = `<div class="words">${COURSE.heads.map(h => `<button class="w ar" data-u="${wordUrl(wkey(h[0], h[1], 0))}" aria-label="${say14(h)}">${ayahWords(h[0], h[1])[0].replace(/ .*/, '')}</button>`).join('')}</div>`;
  else if (r === SPECIAL) more = `<div class="places">${r.places.map(([s, a, k, d]) => `<button data-u="${ayahUrl(s, a)}"><b>${k}</b><span>${ara(d)}</span><small>Сура ${SURAHS[s - 1][0]}, аят ${a}. Послушать</small></button>`).join('')}</div>`;
  else if (r === SILENT) more = `<div class="words">${silentTasks().slice(0, 6).map(t => `<button class="w qr" data-u="${t.say}">${t.big}</button>`).join('')}</div>`;
  else more = r.sets.slice(0, r.id === 't3' ? 1 : 9).map(set => `<div class="cases">${[...new Set(setPool(set).map(e => e[3]))].map(k => { const ex = setPool(set).filter(e => e[3] === k).slice(0, 2); return `<div><b>${set.show?.[k] || set.o[k]}</b>${ex.map(e => { const t = ruleTask(set, e), exact = ['noon', 'meem', 'madd'].includes(set.src); return `<button class="w qr${exact ? ' plain' : ''}" data-u="${t.say}" aria-label="Слушать пример">${exact ? tint(ayahWords(e[0], e[1])).slice(e[2], e[2] + (set.pair || set.pairIf === k ? 2 : 1)).join(' ') : t.big}</button>`; }).join('')}</div>`; }).join('')}</div>`).join('') + '<p class="hint">Нажмите на пример и послушайте. Правила на стыке слов звучат в целом аяте.</p>';
  introText(r.name, r.text, more, go);
};
const startTasks = () => [{ h: 'pick', q: 'С какой стороны начинают читать строку?', keep: true, opts: [{ t: 'Справа', ok: true }, { t: 'Слева' }], tell: 'По-арабски читают справа налево' }, { h: 'pick', q: 'Как пишут короткие гласные?', keep: true, opts: [{ t: 'Маленькими значками', ok: true }, { t: 'Большими буквами' }], tell: 'Значки стоят над буквой или под ней' }, { h: 'pick', q: 'Одна и та же буква в начале и в конце слова...', keep: true, opts: [{ t: 'выглядит немного по-разному', ok: true }, { t: 'всегда одинаковая' }], tell: 'Вид зависит от места в слове' }, { h: 'pick', q: 'Что делать, если забыли букву?', keep: true, opts: [{ t: 'Нажать «Подсказка»', ok: true }, { t: 'Угадывать' }], tell: 'Подсказка всегда вверху справа' }];
// одинаковые виды не стоят подряд
const apart = ts => { const q = [...ts], out = []; while (q.length) { const c = {}; q.forEach(t => c[t.h] = (c[t.h] || 0) + 1); const top = Object.keys(c).sort((a, b) => c[b] - c[a])[0], last = out.at(-1)?.h; let i = c[top] > q.length / 2 && top !== last ? q.findIndex(t => t.h === top) : q.findIndex(t => t.h !== last); if (i < 0) i = 0; out.push(q.splice(i, 1)[0]); } return out; };
const tasksOf = l => { C = ctxAt(l); let t = rawTasks(l).filter(Boolean); t.forEach(x => { x.h ||= x.url ? 'hear' : 'rule'; }); if (l.kind !== 'start') t = apart(t); if (l.rule || l.r) { const src = l.rule?.text ? l.rule : l.r; if (src && (l.rule || l.r.kind === 'tajwid' || ['signs', 'al'].includes(l.r.kind))) t.forEach(x => { x.rule = src; }); } return t; };
const rawTasks = l => l.kind === 'start' ? startTasks() : l.syl ? compose([], [() => readSyl('fatha'), () => readSyl('kasra'), () => readSyl('damma'), () => findSyl(one(['fatha', 'kasra', 'damma'])), ...sylC(one(C.letters), C.letters), ...sylC(one(C.letters), C.letters)], 14) : l.kind === 'letter' ? letterTasks(l.i) : l.kind === 'pairs' ? pairTasks(l.d) : l.kind === 'join' ? joinTasks(l.j) : l.rule ? ruleTasks(l.rule) : l.words ? wordTasks(l.words) : l.mix ? mixTasks() : l.kind === 'gate' ? reviewTasks(LET.slice(l.from, l.to), C.letters, 14) : l.r ? (l.r.kind === 'tajwid' ? compose(readingTasks(l.r), [qalTask, () => tapTasks(['ql'], 1)[0], () => ({ h: 'sort', kind: 'sort', rl: 1, q: 'Твёрдая это буква или обычная?', bins: [['1', 'Твёрдая'], ['0', 'Обычная']], items: mix([...mix([...'خصضغطقظ']).slice(0, 3).map(c => ({ t: c, c: '1' })), ...mix([...'بتثدذسكهيش']).slice(0, 3).map(c => ({ t: c, c: '0' }))]), tell: 'Твёрдые: خ ص ض غ ط ق ظ' }), () => { const g = mix(['خصضغطقظ', 'قطبجد', 'نم']), n = { 'خصضغطقظ': 'Всегда твёрдые', 'قطبجد': 'Калькаля', 'نم': 'Гунна' }; return { h: 'pairs', q: 'Соедините буквы и правило', pairs: g.map(x => [lone(x), n[x]]), tell: 'Все пары верны' }; }], 13) : readingTasks(l.r)) : [];
const introPairs = (d, go) => { shell(4, `<h2>${d.name}</h2><div class="text">${d.text.map(t => `<p>${ara(t)}</p>`).join('')}</div><div class="mouths n${d.set.length}">${[...d.set].map(c => `<button data-n="${c}" aria-label="Послушать: ${nameOf[c]}"><b><span class="ar">${c}</span>${nameOf[c]}</b>${MOUTH(c, { label: false })}</button>`).join('')}</div><p class="hint">Нажимайте на рисунки по очереди и слушайте разницу.</p>`, NEXT('К заданиям')); $$('[data-n]').forEach(b => b.onclick = () => play(nameUrl(b.dataset.n), b)); $('#next').onclick = go; };
const ISTI = 'أَعُوذُ بِٱللَّهِ مِنَ ٱلشَّيْطَـٰنِ ٱلرَّجِيمِ', AUDHU = ['https://everyayah.com/data/Husary_128kbps/audhubillah.mp3', 'https://everyayah.com/data/Alafasy_128kbps/audhubillah.mp3'];
const viewBefore = l => { const [a, b, ...c] = BEFORE.text; shell(4, `<h2>${BEFORE.name}</h2><div class="text"><p>${a}</p><p>${b}</p></div><button class="w qr wide" data-u="0">${ISTI}</button><div class="text"><p>${c[0]}</p></div><button class="w qr wide" data-u="1">${D.surahs[0].ayahs[0].map(w => w.t).join(' ')}</button><div class="text">${c.slice(1).map(t => `<p>${t}</p>`).join('')}</div>`, NEXT('Понятно, дальше')); $$('[data-u]').forEach(x => x.onclick = () => play(x.dataset.u === '0' ? AUDHU : ayahUrl(1, 1), x)); $('#next').onclick = () => { S.steps[l.id] = 1; today(); save(); location.hash = after(l.id).id; }; };
const introStart = go => { let k = 0; const PIC = { dir: '<div class="pic"><svg viewBox="0 0 300 120" aria-hidden="true"><g fill="currentColor" opacity=".28"><rect x="40" y="24" width="220" height="14" rx="7"/><rect x="90" y="54" width="170" height="14" rx="7"/><rect x="60" y="84" width="200" height="14" rx="7"/></g><path class="arr" d="M262 31H52M66 17L50 31l16 14"/></svg></div>', marks: '<div class="pic"><svg viewBox="0 0 300 120" aria-hidden="true"><rect x="110" y="46" width="80" height="32" rx="12" fill="currentColor" opacity=".28"/><path class="arr" d="M138 30l24-10"/><path class="arr" d="M138 104l24-10"/></svg><p>Прямоугольник — буква. Чёрточки сверху и снизу — гласные.</p></div>', join: '<div class="pic three3"><span>отдельно</span><span>в начале</span><span>в середине</span><span>в конце</span></div>', help: '' }; const show = () => { const x = START[k]; shell(2 + k * 2, `<h2>${x.h}</h2>${PIC[x.pic]}<div class="text">${x.t.map(t => `<p>${t}</p>`).join('')}</div><div class="dots">${START.map((_, j) => `<i class="${j === k ? 'on' : ''}"></i>`).join('')}</div>`, `${NEXT(k < 3 ? 'Дальше' : 'Проверить себя')}${k ? '<button class="btn alt" id="bk">Назад</button>' : ''}`); $('#next').onclick = () => k < 3 ? (k++, show()) : go(); if (k) $('#bk').onclick = () => { k--; show(); }; }; show(); };
const viewLevel = i => {
  const l = LEVELS[i]; C = ctxAt(l); const again = () => viewLevel(i), end = e => win(l.title + (l.kind === 'gate' ? '' : ': пройдено'), e, l.id, again), go = () => run(tasksOf(l), end);
  if (l.kind === 'start') introStart(go);
  else if (l.kind === 'letter') introLetter(l.i, go);
  else if (l.kind === 'pairs') introPairs(l.d, go);
  else if (l.kind === 'join') introText(l.j.name, l.j.text, `<div class="ex">${COURSE.join[l.j.len[0]].slice(0, 3).map(x => `<div><span class="ar">${x[0]}</span><span class="ar" style="font-size:26px">${lone(x[0])}</span></div>`).join('')}</div>`, go);
  else if (l.words) (introText(l.title, ['Время читать самому. Сначала прочитайте слово вслух, потом сверьтесь с чтецом.', 'Не торопитесь: ведите взгляд справа налево, буква за буквой, и соединяйте слоги.'], `<div class="words">${tasksOf(l).filter(t => t.kind === 'read').slice(0, 4).map(t => `<button class="w ar" data-u="${t.w.u}">${t.w.t}</button>`).join('')}</div>`, go));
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
const canRev = l => done(l.id) && !['gate', 'before', 'ladder', 'start'].includes(l.kind);
const due = () => LEVELS.filter(l => canRev(l) && (!S.rev[l.id] || S.rev[l.id].d <= day()));
const viewReview = () => {
  const d = due(), ls = LEVELS.filter(canRev);
  if (!ls.length) { app.innerHTML = `<section class="world full w1"><div class="wrap"><h1>Повторение</h1><p class="lead">Здесь появятся пройденные буквы и правила. Пройдите первый урок и возвращайтесь завтра.</p><button class="btn" id="go">К первому уроку</button></div></section>${NAV('review')}`; $('#go').onclick = () => location.hash = goal().hash; return; }
  const soon = ls.map(l => S.rev[l.id]?.d).filter(Boolean).sort()[0];
  app.innerHTML = `<section class="world full w1"><div class="wrap"><h1>Повторение</h1><p class="lead">${d.length ? `На сегодня: ${d.length} ${plural(d.length, 'тема', 'темы', 'тем')}. Одно занятие длится пару минут.` : `На сегодня всё повторено. Следующее повторение ${soon ? new Date(soon + 'T12:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) : 'завтра'}.`}</p>
    <div class="ex" style="justify-content:start;margin-top:18px">${d.length ? '<button class="btn" id="due">Повторить сегодняшнее</button>' : ''}<button class="btn alt" id="weak">Потренировать трудные буквы</button></div>
    <h3>Игры</h3><div class="games">${ctxDone().letters.length < 4 ? '<p class="lead" style="grid-column:1/-1;margin:0">Игры откроются, когда вы пройдёте первые четыре буквы.</p>' : GAMES.map(([k, t, d, ic]) => `<button data-g="${k}"><span class="gi">${ic}</span><b>${t}</b><small>${k === 'min' && S.best ? `Ваш рекорд: ${S.best}` : k === 'catch' && S.best2 ? `Ваш рекорд: ${S.best2}` : d}</small></button>`).join('')}</div>
    <h3>Что вы уже знаете</h3><div class="known">${ls.map(l => `<button data-lv="${l.id}" class="b${S.rev[l.id]?.b ?? 0}" aria-label="${l.title}"><span class="ar">${l.label}</span><i style="width:${((S.rev[l.id]?.b ?? 0) + 1) / GAPS.length * 100}%"></i></button>`).join('')}</div><p class="hint2">Полоска показывает, насколько прочно запомнилась тема. Нажмите, чтобы открыть урок.</p></div></section>${NAV('review')}`;
  scrollTo({ top: 0, behavior: 'instant' }); $$('[data-lv]').forEach(b => b.onclick = () => location.hash = b.dataset.lv); $$('[data-g]').forEach(b => b.onclick = () => location.hash = 'game-' + b.dataset.g);
  $('#weak').onclick = () => { C = ctxDone(); const k = C.letters, w = [...k].sort((a, b) => (S.err[b.c] || 0) - (S.err[a.c] || 0) || Math.random() - .5).slice(0, 6); run(reviewTasks(w, k, 8), e => win('Тренировка закончена', e, null, viewReview)); };
  if (d.length) $('#due').onclick = () => need(() => { const set = mix(d).slice(0, 6), t = mix(set.flatMap(l => mix(tasksOf(l)).slice(0, 3).map(x => ({ ...x, src: l.id })))); run(t, (e, by) => { set.forEach(l => plan(l.id, !by[l.id])); save(); win('Повторение закончено', e, null, viewReview); }); });
};

/* ---------- игры: только буквы и слова, без аятов ---------- */
const GAMES = [['min', 'Минутка', 'Сколько букв узнаете за 60 секунд', '60'], ['flip', 'Память', 'Найдите пары: буква и название', 'ب ب'], ['ear', 'Острый слух', 'Угадайте букву по голосу кари', EAR], ['grid', 'Найди все', 'Одна буква в разных видах', 'ـبـ'], ['trace', 'Обводка', 'Пишите буквы пальцем', 'ت'], ['build', 'Собери слово', 'Из букв складываются слова', 'ب ا ب'], ['order', 'Алфавит', 'Расставьте буквы по порядку', 'ا ب ت'], ['catch', 'Поймай букву', 'Ловите нужную букву, пока она падает', '↓'], ['syl', 'Слоги', 'Читайте и собирайте слоги', 'а и у'], ['mean', 'Смысл слов', 'Запоминайте, что значат слова', 'كتب'], ['read', 'Чтение слов', 'Читайте и собирайте по слогам', 'قل']];
const viewGame = g => {
  C = ctxDone(); const k = C.letters; if (k.length < 4) { location.hash = 'review'; return; }
  const again = () => viewGame(g), end = t => e => win(t, e, null, again), some = n => { const o = []; while (o.length < n) o.push(...mix(k)); return o.slice(0, n); };
  if (g === 'catch') return catchGame(k);
  if (g === 'syl') return C.v.length ? run(compose([], [...sylC(one(k), k), ...sylC(one(k), k), () => T.sylRow(k)], 10), end('Слоги: готово')) : (toast('Откроется после урока «Фатха».'), location.hash = 'review');
  if (g === 'mean') { if (C.lex.length < 6) return (toast('Откроется, когда вы сможете читать первые слова.'), location.hash = 'review'); const ws = mix(C.lex).filter((w, i, a) => a.findIndex(x => x.g === w.g || bare(x.t) === bare(w.t)) === i).slice(0, 5); return run([...ws.slice(0, 3).map(T.teach), ...mix(ws.slice(0, 3)).map(w => T.mean(w, ws)), ...ws.slice(3).map(T.teach), ...mix(ws).map(w => T.find(w, ws)), ...mix(ws).slice(0, 3).map(w => T.mean(w, ws))], end('Смысл слов: готово')); }
  if (g === 'read') return C.lex.length < 6 ? (toast('Откроется, когда вы сможете читать первые слова.'), location.hash = 'review') : run(compose([], wordC(C.lex), 10), end('Чтение слов: готово'));
  if (g === 'min') return minute(k);
  if (g === 'flip') return run([1, 2, 3].map(() => T.flip(mix(k).slice(0, 4))), end('Память: готово'));
  if (g === 'ear') return run(some(10).map((l, i) => i % 3 === 2 ? T.same(l, k) : T.hearName(l, k)), end('Острый слух: готово'));
  if (g === 'grid') return run(some(5).map(l => T.grid(l, k)), end('Найди все: готово'));
  if (g === 'trace') return run(some(5).map(l => T.trace(l)), end('Обводка: готово'));
  if (g === 'build') return C.lex.length > 2 ? run(mix(C.lex.filter(buildable)).slice(0, 7).map((w, i) => T.wBuild(w, i % 2 === 0)).filter(Boolean), end('Собери слово: готово')) : (toast('Откроется, когда вы сможете читать первые слова.'), location.hash = 'review');
  if (g === 'order') return run([4, 4, 5, 5].map(n => T.order(mix(k).slice(0, n).sort((a, b) => LET.indexOf(a) - LET.indexOf(b)))), end('Алфавит: готово'));
  location.hash = 'review';
};
let tick = 0;
const catchGame = k => {
  let score = 0, miss = 0, life = 3, on = true; const l = one(k), foes = near(l, k, 5).filter(x => x !== l), slow = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1.7 : 1;
  shell(0, `<div class="mins"><b id="lf">♥♥♥</b><span id="sc">Поймано: 0</span></div><h2>Ловите «${l.name}» <span class="ar">${l.c}</span></h2><div class="sky" id="sky" aria-label="Поле с падающими буквами"></div>`, ''); play(nameUrl(l.c));
  const sky = $('#sky'), over = () => { on = false; clearInterval(tick); const rec = score > S.best2; if (rec) S.best2 = score; today(); save(); shell(100, `<div class="score">${score}</div><h2>${rec && score ? 'Новый рекорд' : 'Игра закончена'}</h2><p class="hint">Поймано: ${score}. Лучший результат: ${S.best2}.</p>`, `${NEXT('Ещё раз')}<button class="btn alt" id="re">К играм</button>`); $('#next').onclick = () => catchGame(k); $('#re').onclick = () => location.hash = 'review'; };
  const hurt = () => { life--; ding(false); $('#lf').textContent = '♥'.repeat(Math.max(0, life)); if (life <= 0) over(); };
  let lane = 0; const drop = () => { if (!sky.isConnected || !on) return clearInterval(tick); const mine = Math.random() < .5, x = mine ? l : one(foes), b = document.createElement('button'); lane = (lane + 1 + rnd(3)) % 4; b.className = 'fall ar'; b.textContent = form(x.c, rnd(4)); b.style.left = lane * 25 + '%'; b.dataset.ok = mine ? 1 : ''; sky.append(b);
    const a = b.animate([{ transform: 'translateY(-70px)' }, { transform: `translateY(${sky.clientHeight}px)` }], { duration: Math.max(2600, 5600 - score * 110) * slow, easing: 'linear' }); a.onfinish = () => { if (!sky.isConnected) return; const m = mine && !b.dataset.hit; b.remove(); if (m && on) hurt(); };
    b.onpointerdown = b.onclick = e => { e.preventDefault(); if (b.dataset.hit || !on) return; b.dataset.hit = 1; if (mine) { score++; ding(true); $('#sc').textContent = 'Поймано: ' + score; b.classList.add('good'); } else { miss++; b.classList.add('wrong'); hurt(); } setTimeout(() => b.remove(), 160); }; };
  clearInterval(tick); drop(); tick = setInterval(drop, 1050 * slow);
};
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
    if (k === 3) { let i = 0; const nx = $('#next'); nx.disabled = true; $$('[data-j]').forEach(b => b.onclick = () => { if (ws[b.dataset.j] === ws[i]) { i++; b.disabled = true; $('#slot').textContent = dsp(ws.slice(0, i).join(' ')); if (i === ws.length) { nx.disabled = false; ding(true); play(url); } } else { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 450); } }); }
  };
  step();
};

/* ---------- проверка уровня: можно начать не с начала ---------- */
const PLACE = [[1, 'Начинаю с нуля', 'Не знаю арабских букв'], [2, 'Знаю буквы', 'Узнаю буквы, но не читаю слова'], [4, 'Читаю слова', 'Знаю огласовки, но не знаю таджвид'], [6, 'Читаю аяты', 'Знаю таджвид и хочу читать Коран']];
const viewPlace = () => {
  app.innerHTML = `<section class="world full w1"><div class="wrap"><button class="back">Весь путь</button><h1>С чего начнём?</h1><p class="lead">Выберите, что вам ближе. Если вы уже что-то умеете, короткая проверка откроет нужную ступень.</p><div class="list">${PLACE.map(([n, t, d]) => `<button class="row" data-p="${n}"><span class="k"><i></i><span class="ar">${n}</span></span><span><b>${t}</b><small>${d}</small></span></button>`).join('')}</div></div></section>`;
  $('.back').onclick = () => location.hash = 'map';
  $$('[data-p]').forEach(b => b.onclick = () => { S.seen = 1; save(); const n = +b.dataset.p; if (n === 1) return location.hash = goal().st === 1 ? goal().hash : 'st1';
    const pass = () => { LEVELS.filter(l => l.w < n).forEach((l, i) => { if (!done(l.id)) { S.steps[l.id] = 1; S.rev[l.id] = { b: 2, d: plus(1 + i % 14) }; } }); save(); };
    need(() => run(n === 2 ? (C = ctxAt(LEVELS.find(x => x.id === 'g6')), mix(LET).slice(0, 12).map((l, i) => (i % 2 ? T.hearName : T.pickName)(l, LET))) : tasksOf(LEVELS.find(x => x.id === (n === 4 ? 'x3' : 't9'))).slice(0, 14), e => { const ok = e < 3; if (ok) pass();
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
  const arrange = (ws, url) => { stop(); dropRec(); shell(ok / total * 100, `<h2>Соберите этот аят по памяти</h2><p class="hint">Нажимайте слова по порядку, справа налево.</p><div class="slot qr" id="slot"></div><div class="taps">${mix(ws.map((w, j) => [w, j])).map(([w, j]) => `<button class="opt qr" data-j="${j}">${w}</button>`).join('')}</div>`, NEXT('Дальше')); $('#next').onclick = step; let i = 0; $$('[data-j]').forEach(b => b.onclick = () => { if (ws[b.dataset.j] === ws[i]) { i++; b.disabled = true; $('#slot').textContent = dsp(ws.slice(0, i).join(' ')); if (i === ws.length) play(url); } else { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 450); } }); };
  const step = () => {
    stop(); dropRec(); const v = queue.shift();
    if (!v) { S.steps[l.id] = 1; today(); save(); shell(100, `<h2>${l.title}: шаг пройден</h2><p class="hint">Вы прочитали ${total} ${plural(total, 'аят', 'аята', 'аятов')} сами. Вернитесь к ним завтра: повторение закрепляет чтение.</p>${stageEnd(l.id)}`, `${nextBtn(l.id)}<button class="btn alt" id="re">Ещё аяты такой длины</button>`); bindNext(l.id); $('#re').onclick = () => { const have = new Set((more || l.p.a).map(String)), p = COURSE.pool.filter(x => x[2] >= Math.min(l.p.lo, 21) && x[2] <= l.p.hi && !have.has(x[0] + ',' + x[1])); viewLadder(l, mix(p).slice(0, 5).map(x => [x[0], x[1]])); }; return; }
    const [s, a] = v;
    shell(ok / total * 100, `<h2>Прочитайте вслух сами</h2><p class="hint">Сура ${SURAHS[s - 1][0]}, аят ${a}. Если слово не даётся, нажмите на него.</p><div class="line" id="ay">${lineOf(s, a)}</div>
      <div class="words"><button class="t main" id="hear">Сверить с чтецом</button><button class="t" id="rec">Записать себя</button><button class="t" id="mine" hidden>Послушать себя</button><button class="t" id="hru">Подсказка</button></div><p class="ru ayru" id="lru" hidden></p>`, `<button class="btn" id="yes">Получилось</button><button class="btn alt" id="no">Повторить позже</button>`);
    bindWords(); $('#hru').onclick = () => { const p = $('#lru'); p.innerHTML ||= ruAyah(ayahWords(s, a)); p.hidden = !p.hidden; }; $('#hear').onclick = () => play(ayahUrl(s, a), $('#ay')); bindRec($('#rec'), $('#mine'));
    $('#yes').onclick = () => { ok++; const ws = ayahWords(s, a); if (ok % 3 === 0 && ws.length > 2 && ws.length < 9) arrange(ws, ayahUrl(s, a)); else step(); }; $('#no').onclick = () => { queue.push(v); step(); };
  };
  step();
};

/* ---------- цвета таджвида: правила вычисляются по знакам самого текста ---------- */
const VOWEL = /[\u064b-\u0650]/, AFTER = {}; for (const [r, ls] of Object.entries({ iz: 'ءأإهعحغخ', gh: 'ينمو', sl: 'لر', iq: 'ب', ik: 'تثجدذزسشصضطظفقك' })) for (const c of ls) AFTER[c] = r;
const toks = w => { const out = []; for (const m of w.matchAll(/([\u0621-\u063a\u0641-\u064a\u0671]|\u0640)([\u064b-\u065f\u0670\u06d6-\u06ed]*)|[^]/g)) { const [raw, b, k = ''] = m; if (!b) { if (out.length) { const p = out.at(-1); if (p.ext) p.ext += raw; else p.raw += raw; } else out.push({ b: '', m: '', raw }); } else if (b === '\u0640' && !k.includes('\u0654') && out.length) { const p = out.at(-1); p.ext = (p.ext || '') + raw; p.m += k; } else out.push({ b: b === '\u0640' ? 'ء' : b === '\u0622' ? 'ا' : b, m: b === '\u0622' ? '\u0653' + k : k, raw }); } return out; };
const TINTS = { gh: 'Гунна: в нос два счёта', ik: 'Ихфа: скрытое «н» или «м»', iq: 'Икляб: «н» читается как «м»', ql: 'Калькаля: лёгкий отскок', m4: 'Тянуть 4–5 счётов', m6: 'Тянуть 6 счётов', no: 'Не читается' };
const marks = words => {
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
  return W;
};
const tint = words => {
  return marks(words).map(t => { const seg = t.flatMap(x => x.ext ? [{ raw: x.raw, b: x.b, c: x.c }, { raw: x.ext, b: 'ـ', c: x.e }] : [x]), J = c => c === 'ـ' || JOINS(c);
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
  app.innerHTML = dsp(`<div class="read${S.gloss || !gl ? '' : ' nogloss'}" style="--fs:${S.fs}"><header><div class="wrap"><button class="x">${o.backText}</button><h1>${o.title}</h1><p>${o.sub}</p></div></header>
  <div class="wrap"><div id="lg"${S.tj ? '' : ' hidden'}>${LEGEND()}</div>${list.map(([s, a], i) => `${a === 1 ? `${o.heads ? `<h2 class="sname" id="su${s}">${s}. ${SURAHS[s - 1][0]}<small>${SURAHS[s - 1][1]}</small></h2>` : ''}${s === 1 || s === 9 ? '' : `<p class="basm" title="${L.basmala}">${basm}</p>`}` : ''}<div class="ayah" data-a="${i}"><div class="line">${line(s, a)}</div><p class="ru ayru"${S.ru ? '' : ' hidden'}>${S.ru ? ruAyah(ayahWords(s, a)) : ''}</p><p class="tr" hidden></p><div class="acts"><button class="go" aria-label="Слушать аят ${a}">${PLAY}${o.heads ? `${s}:${a}` : `Аят ${a}`}</button><button class="mk" data-ru="${s}:${a}">Как читается</button><button class="mk" data-mk="${s}:${a}" aria-pressed="${!!S.marks[s + ':' + a]}">${S.marks[s + ':' + a] ? 'В закладках' : 'В закладки'}</button></div></div>`).join('')}
  <div class="fin">${o.fin}</div></div>
  <div class="dock"><button id="opt" class="dk" aria-haspopup="dialog">${svg('set')}<span>Вид и звук</span></button><button id="all" class="dplay" aria-label="Слушать подряд">${PLAY}</button><button id="rec" class="dk">${MIC}<span>Записать себя</span></button><button id="mine" class="dk" hidden>${PLAY}<span>Послушать себя</span></button></div>
  <dialog class="sheet" id="sheet" aria-label="Вид и звук"><h2>Вид и звук</h2>
    ${gl ? sw('gl', 'Смысл слов', S.gloss, 'Подпись под каждым словом') : ''}${sw('tr', 'Перевод аятов', S.tr, 'Эльмир Кулиев, нужен интернет')}${sw('tj', 'Цвета таджвида', S.tj, 'Где тянуть звук, где вести его в нос и что не читать')}${sw('rut', 'Чтение русскими буквами', S.ru, 'Подсказка под каждым аятом, слитно, как у чтеца')}${sw('kar', 'Вести по словам', S.kar, 'Подсвечивать слово, которое читает чтец, нужен интернет')}${sw('hide', 'Скрыть слова', false, 'Для чтения по памяти, нажмите на слово, чтобы открыть')}
    <div class="pick"><b>Размер текста</b><div class="seg" id="fs">${[[.85, 'Мельче'], [1, 'Обычный'], [1.25, 'Крупнее'], [1.5, 'Крупный']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${v === S.fs}">${t}</button>`).join('')}</div></div>
    <div class="pick"><b>Скорость чтеца</b><div class="seg" id="sp">${[.75, .9, 1].map(v => `<button data-v="${v}" aria-pressed="${v === S.speed}">${v === 1 ? 'Обычная' : v === .75 ? 'Медленно' : 'Чуть медленнее'}</button>`).join('')}</div></div>
    <div class="pick"><b>Повторять каждый аят</b><div class="seg" id="rep">${[1, 3, 5].map(v => `<button data-v="${v}" aria-pressed="${v === 1}">${v} ${plural(v, 'раз', 'раза', 'раз')}</button>`).join('')}</div></div>
    <label class="pick"><b>Чтец</b><select id="who">${RECITERS.map((r, i) => `<option value="${i}"${i === S.reciter ? ' selected' : ''}>${r[0]}</option>`).join('')}</select></label>
    <button class="btn" id="shut">Готово</button></dialog></div>`);
  scrollTo({ top: 0, behavior: 'instant' }); if (o.jump) { const [js, ja] = String(o.jump).split('_'), w = ja && $(`[data-a="${list.findIndex(x => x[0] == js && x[1] == ja)}"]`); if (w) { w.scrollIntoView({ block: 'start', behavior: 'instant' }); w.classList.add('here'); } else $('#su' + js)?.scrollIntoView({ block: 'start', behavior: 'instant' }); }
  const root = $('.read'), main = $('#all'), sheet = $('#sheet'), label = () => { main.innerHTML = all ? PAUSE : PLAY; main.setAttribute('aria-label', all ? 'Остановить' : 'Слушать подряд'); };
  const ayah = (i, left, chain) => { const el = $(`[data-a="${i}"]`), [s, a] = list[i]; at = i; if (chain) el.scrollIntoView({ block: 'center' });
    $('.wc')?.remove(); play(ayahUrl(s, a), el, () => left > 1 ? ayah(i, left - 1, chain) : chain && i + 1 < list.length ? start(i + 1) : (all = false, at = 0, label())); follow(el, s, a); };
  const start = i => { const [s, a] = list[i]; if (a === 1 && s !== 1 && s !== 9) play(ayahUrl(1, 1), null, () => ayah(i, times, true)); else ayah(i, times, true); };
  const halt = () => { all = false; label(); stop(); };
  onStall = () => { if (main.isConnected) { all = false; label(); } };
  $('.x').onclick = () => location.hash = o.back;
  main.onclick = () => { if (all) return halt(); all = true; label(); start(at); };
  $$('.go').forEach(b => b.onclick = () => { const el = b.closest('.ayah'), was = el.classList.contains('on'); halt(); if (!was) ayah(+el.dataset.a, times, false); });
  const taps = () => $$('.word').forEach(b => b.onclick = () => { b.classList.add('seen'); all = false; label(); openWord(b, true); }); taps();
  $$('[data-ru]').forEach(b => b.onclick = () => { const p = $('.ayru', b.closest('.ayah')), [s, a] = b.dataset.ru.split(':'); if (!p.innerHTML) p.innerHTML = ruAyah(ayahWords(+s, +a)); p.hidden = !p.hidden; });
  $$('[data-mk]').forEach(b => b.onclick = () => { const k = b.dataset.mk; if (S.marks[k]) delete S.marks[k]; else S.marks[k] = 1; save(); b.setAttribute('aria-pressed', !!S.marks[k]); b.textContent = S.marks[k] ? 'В закладках' : 'В закладки'; toast(S.marks[k] ? 'Аят сохранён. Закладки лежат в разделе «Коран».' : 'Закладка убрана.'); });
  $('#opt').onclick = () => sheet.showModal(); $('#shut').onclick = () => sheet.close(); sheet.onclick = e => { if (e.target === sheet) sheet.close(); };
  $('#rut').onchange = e => { S.ru = e.target.checked; save(); $$('.ayru').forEach((p, i) => { if (S.ru && !p.innerHTML) p.innerHTML = ruAyah(ayahWords(...list[i])); p.hidden = !S.ru; }); };
  $('#kar').onchange = e => { S.kar = e.target.checked; save(); };
  $('#hide').onchange = e => { root.classList.toggle('hide', e.target.checked); $('.wc')?.remove(); $$('.seen').forEach(x => x.classList.remove('seen')); };
  if (gl) $('#gl').onchange = e => { S.gloss = e.target.checked; save(); root.classList.toggle('nogloss', !S.gloss); };
  $('#tj').onchange = e => { S.tj = e.target.checked; save(); $('#lg').hidden = !S.tj; list.forEach(([s, a], i) => $(`[data-a="${i}"] .line`).innerHTML = dsp(line(s, a))); taps(); };
  const showTr = async on => { const ps = $$('.tr'); if (!on) return ps.forEach(p => p.hidden = true); if (!TR.has(o.trq)) toast('Загружаю перевод.');
    try { const t = await meaning(o.trq, o.trq); if (t.length !== ps.length) throw new Error('число аятов'); if (S.tr) ps.forEach((p, i) => { p.textContent = t[i]; p.hidden = false; }); } catch { if (root.isConnected) toast('Перевод не загрузился. Проверьте интернет и включите его ещё раз.'); } };
  $('#tr').onchange = e => { S.tr = e.target.checked; save(); showTr(S.tr); }; if (S.tr) showTr(true);
  const seg = (id, f) => $$(`#${id} button`).forEach(b => b.onclick = () => { $$(`#${id} button`).forEach(x => x.setAttribute('aria-pressed', x === b)); f(+b.dataset.v); save(); });
  seg('fs', v => { S.fs = v; root.style.setProperty('--fs', v); }); seg('sp', v => { S.speed = v; player.playbackRate = v; }); seg('rep', v => times = v);
  $('#who').onchange = e => { S.reciter = +e.target.value; save(); halt(); };
  bindRec($('#rec'), $('#mine')); o.bind?.();
};

/* ---------- разбор слова: слоги, каждая буква и причина, почему она так читается ---------- */
const BYK = Object.fromEntries(LEX.map(w => [w.k, w])), undsp = t => t.replace(/\u200d/g, '').replace(/\u08f0(\u0651?)/g, '\u064b$1\u06ed').replace(/\u08f1(\u0651?)/g, '\u064c$1\u06ed').replace(/\u08f2(\u0651?)/g, '\u064d$1\u06e2');
const place = k => k.split('_').map(Number);
const textAt = k => { const [s, a, i] = place(k); return window.QURAN ? ayahWords(s, a)[i - 1] : BYK[k]?.t || AL.find(w => w.k === k)?.t; };
const senseAt = k => { const [s, a, i] = place(k); return BYK[k]?.g || L.gloss[s]?.[a - 1]?.split('|')[i - 1] || ''; };
const ruOf = r => r.syl.map(s => s.ru.map(x => x.x ? `<u>${x.t}</u>` : x.t).join('')).join('<i>-</i>');
const ruSyl = y => y.x.map(x => x.x ? `<u>${x.t}</u>` : x.t).join('');
const ruAyah = ws => { const l = LINK(ws); return l.map((y, j) => (j ? y.w !== l[j - 1].w ? ' ' : '<i>-</i>' : '') + ruSyl(y)).join(''); };
const ruText = r => r.syl.map(s => s.ru.map(x => x.t).join('')).join('-');
// слово, раскрашенное по слогам; соединение букв сохраняется
const sylPaint = r => { const at = []; r.syl.forEach((s, j) => s.i.forEach(i => at[i] = j)); const it = r.items; return it.map((o, i) => { const p = it[i - 1], n = it[i + 1], cut = (a, b) => a && b && at[it.indexOf(a)] !== at[it.indexOf(b)]; return `<span class="sy${(at[i] || 0) % 2}">${cut(p, o) && JOINS(p.b) && o.b !== 'ء' ? ZW : ''}${o.g}${cut(o, n) && JOINS(o.b) && n.b !== 'ء' ? ZW : ''}</span>`; }).join(''); };
const NM = { 'ء': 'хамза', 'ة': 'та марбута', 'ٱ': 'соединительный алиф', 'ى': 'алиф без точек' };
const nameIn = o => o.k === 'cons' && o.c === 'ء' ? 'хамза' + (o.seat === 'алифе' ? ' на алифе' : o.seat ? ` на букве ${o.seat}` : '') : NM[o.b] || nameOf[o.c] || nameOf[o.b] || '';
const HAR3 = { a: 'Фатха сверху даёт короткое «а».', i: 'Касра снизу даёт короткое «и».', u: 'Дамма сверху даёт короткое «у».' }, LONG = { a: '«а»', i: '«и»', u: '«у»' };
const why = (o, r, i, deep) => {
  const y = r.items[i + 1], out = [];
  if (o.k === 'head') return [o.long === 6 ? 'Читается своим названием. Средний звук тянут шесть счётов.' : o.long ? 'Читается своим названием, два счёта.' : 'Читается своим названием, без протяжения.'];
  if (o.k === 'wasl') return [`С него слово начинается, поэтому слышно ${LONG[o.l]}.${deep ? ' В середине фразы он не читается.' : ''}`];
  if (o.k === 'mute' || o.k === 'bare') return [{ wasl: 'Не читается: перед ним уже есть гласная.', sun: 'Лям артикля не читается. Следующая буква удваивается.', lam2: 'Этот лям сливается со следующим.', tan: 'Не читается. Это опора танвина.', alif: 'Пишется, но не читается.', waw: 'Пишется, но не читается.', ana: 'В середине фразы не тянется.' }[o.why] || 'Не читается.'];
  if (o.k === 'long' || o.k === 'seat') { out.push(`${o.k === 'seat' ? 'Подставка для маленького алифа. ' : ''}Тянет ${LONG[o.l]}: ${o.long === 6 ? 'шесть счётов, дальше сукун или шадда' : o.long === 4 ? 'четыре-пять счётов, над буквой знак мадда' : 'два счёта'}.`); return out; }
  if (o.sh) out.push(o.first ? 'Шадда здесь из-за слияния с предыдущим словом. Отдельно буква читается один раз.' : 'Шадда удваивает букву: ею закрывают один слог и открывают следующий.');
  if (o.god) out.push('Долгое «а» слышно, хотя алиф не написан.' + (o.god === 2 ? ' Лям в этом имени твёрдый.' : ''));
  if (o.tan) out.push({ a: 'Танвин: читается «ан».', i: 'Танвин: читается «ин».', u: 'Танвин: читается «ун».' }[o.tan] + (deep ? { a: ' При остановке «ан» становится долгим «а».', i: ' При остановке окончание не читают.', u: ' При остановке окончание не читают.' }[o.tan] : ''));
  else if (o.imala) out.push('Особое место: «а» наклоняется к «э».');
  else if (o.v && !o.god) out.push(HAR3[o.v].replace('короткое', o.long ? 'долгое' : 'короткое') + (o.long ? ` Тянут ${o.long === 6 ? 'шесть' : o.long === 4 ? 'четыре-пять' : 'два'} счёта.`.replace(/(шесть|пять) счёта/, '$1 счётов') : ''));
  else if (!o.v && !o.sh) out.push(o.sk ? 'Сукун: гласной нет, буква закрывает слог.' : o.join === 'm' ? 'Маленький мим сверху: вместо «н» читается «м».' : o.join === 'into' ? 'Сливается со следующей буквой, отдельно не звучит.' : o.join === 'hide' ? 'Звук уходит в нос и тянется два счёта.' : y ? 'Гласной нет, буква закрывает слог.' : 'Гласной нет. Как прозвучит конец слова, зависит от следующего слова.');
  if (o.c === 'و') out.push('Звук как английское w: губы округлены, зубы не касаются губы.');
  const c = o.c; if (o.sk && 'قطبجد'.includes(c)) out.push('Произносится с лёгким отскоком.');
  if (c === 'ء' && !o.first) out.push('Перед гласной короткий толчок в горле.');
  if ('خصضغطق'.includes(c) || c === 'ظ') { if (o.v === 'a' || o.tan === 'a') out.push('Буква твёрдая, поэтому «а» звучит ближе к «о».'); else out.push('Буква твёрдая.'); }
  if (c === 'ر' && deep && !o.v && !o.tan) { const q = r.items.slice(0, i).reverse().find(x => x.v || x.tan || x.l), g = q && (q.v || q.tan || q.l), hv = y && 'خصضغطقظ'.includes(y.c || ' '); out.push(g === 'i' && q.k !== 'wasl' && !hv ? 'Перед ней «и», поэтому звук лёгкий.' : 'Здесь звук твёрдый.'); }
  else if (c === 'ر' && deep) out.push(o.v === 'i' || o.tan === 'i' ? 'Здесь звук лёгкий.' : o.v || o.tan ? 'Здесь звук твёрдый.' : '');
  if (o.b === 'ة' && deep) out.push('При остановке вместо «т» лёгкий выдох.');
  return out.filter(Boolean);
};
const sayOf = (r, i) => { const s = r.syl.find(x => x.i.includes(i)); if (!s) return ''; const o = r.items[i]; if (o.k !== 'cons' && o.k !== 'wasl') return o.k === 'mute' || o.k === 'bare' ? 'не читается' : LONG[o.l].slice(1, 2) + ' долгое'; const c = SAY.RU[o.c] || '', v = o.v || o.tan; return c + (v ? (o.c === 'ل' && o.god !== 2 ? { a: 'я', i: 'и', u: 'ю' }[v] : SAY.V[v]) : o.k === 'wasl' ? SAY.V[o.l] : c === 'л' ? 'ь' : '') + (o.tan ? 'н' : '') || (c === '' ? '’' : ''); };
const soundOf = o => { const c = o.c === 'ء' ? 'ا' : o.c === 'ة' ? 'ت' : o.c, v = o.v || o.tan; return o.k === 'cons' && v && VOICE.seg[c] ? sylU(c, V.find(x => x[2] === v)) : nameOf[o.k === 'cons' ? c : o.b] ? nameUrl(o.k === 'cons' ? c : o.b) : o.k === 'wasl' ? sylU('ا', V.find(x => x[2] === o.l)) : null; };
const slow = (k, b) => play(wordUrl(k), b, null, .6);
// короткая карточка: звук, чтение по слогам, смысл
const wordCard = (b, k, fixed) => {
  $('.wc')?.remove(); const t = textAt(k) || undsp((b.querySelector('.ar') || b).textContent.trim()), r = READ(t), g = senseAt(k), d = document.createElement('div'); d.className = 'wc' + (fixed ? ' fix' : ''); d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Слово');
  d.innerHTML = dsp(`<div class="wc-t"><p class="ru">${r.head ? r.items.map(x => LETTER_SAY[x.c]).join(', ') : ruOf(r)}</p>${g ? `<p class="mean">${g}</p>` : ''}</div><div class="wc-b"><button class="t" id="wslow">Медленно</button><button class="t main" id="wmore">Разобрать</button></div>`);
  if (fixed) $('.read').append(d); else (b.closest('.cases') || b.closest('.words,.line,.pairs') || b).after(d);
  if (fixed) { const x = b.getBoundingClientRect(), y = d.getBoundingClientRect(); if (x.bottom > y.top - 8) scrollBy({ top: x.bottom - y.top + 24, behavior: 'smooth' }); }
  $('#wslow').onclick = () => slow(k, b); $('#wmore').onclick = () => wordSheet(k, t);
};
const openWord = (b, fixed) => { const k = b.dataset.k; play(wordUrl(k), b); if (!$('.read.hide')) wordCard(b, k, fixed); };
// полный разбор в отдельном окне
const wordSheet = (k, t0) => {
  $('#ws')?.remove(); stop(); const d = document.createElement('dialog'), deep = done('r9') || !!$('.read'); d.className = 'sheet ws'; d.id = 'ws'; app.append(d);
  const draw = k => {
    const [s, a, i] = place(k), ws = window.QURAN ? ayahWords(s, a) : null, t = ws ? ws[i - 1] : t0, r = READ(t), g = senseAt(k), walk = ws && $('.read'), tj = walk && deep && marks(ws)[i - 1].filter(x => x.b);
    d.setAttribute('aria-label', 'Разбор слова');
    d.innerHTML = dsp(`<button class="shutx" id="wx" aria-label="Закрыть">×</button><p class="from">Сура ${SURAHS[s - 1][0]}, аят ${a}</p><div class="wbig">${r.head ? t : sylPaint(r)}</div>${r.head ? `<p class="ru">${r.items.map(x => LETTER_SAY[x.c]).join(', ')}</p><p class="mean">Отдельные буквы. Их значение знает Аллах.</p>` : `<p class="ru">${ruOf(r)}</p>${g ? `<p class="mean">${g}</p>` : ''}`}${ws && !r.head && (walk || deep) ? (() => { const l = LINK(ws), x = l.filter(y => y.w >= i - 2 && y.w <= i); return `<div class="inay"><b>Как звучит в аяте, слитно</b><p class="ru">${x.map((y, j) => `${j ? y.w !== x[j - 1].w ? ' ' : '<i>-</i>' : ''}<span class="${y.w === i - 1 ? 'me' : ''}">${ruSyl(y)}</span>`).join('')}</p>${i === ws.length ? '<small>Это конец аята. При остановке последняя короткая гласная не звучит.</small>' : ''}</div>`; })() : ''}<p class="aym" id="aym" hidden></p>
      <div class="wplay"><button class="sayb" id="w1">${EAR}<span>Слово</span></button><button class="sayb" id="w2">${EAR}<span>Медленно</span></button></div>
      <h3>Буква за буквой</h3><p class="hint">Справа налево, как в слове. Нажмите на строку, чтобы услышать.</p>
      <ol class="lett">${r.items.map((o, j) => { const n = nameIn(o), v = r.head ? LETTER_SAY[o.c] : sayOf(r, j), u = r.head ? nameUrl(o.c) : soundOf(o), tc = tj && tj.length === r.items.length && tj[j].c && !['m4', 'm6', 'no'].includes(tj[j].c) ? tj[j].c : ''; return `<li><button data-w9="${j}"${u ? '' : ' disabled'} class="${o.k === 'mute' || o.k === 'bare' ? 'mute' : ''}"><span class="ar">${o.g.replace(/^\u0640/, '\u0640')}</span><span class="tx"><b>${n[0].toUpperCase() + n.slice(1)}</b>${why(o, r, j, deep).join(' ')}${tc ? ` <em class="j-${tc}">${TINTS[tc]}.</em>` : ''}</span><span class="v">${v}</span></button></li>`; }).join('')}</ol>
      ${r.head ? '' : '<p class="note">Подчёркнуты звуки, которых нет в русском: ў как английское w, ъ это айн. Запись по-русски только подсказка, верный звук берите у чтеца.</p>'}
      <div class="wplay"><button class="t" id="wrec">Записать себя</button><button class="t" id="wmine" hidden>Послушать себя</button><button class="t" id="werr">Нашли ошибку?</button></div>
      <div class="wnav">${walk ? `<button class="btn alt" id="wp"${i > 1 ? '' : ' disabled'}>Предыдущее слово</button><button class="btn" id="wn"${i < ws.length ? '' : ' disabled'}>Следующее слово</button>` : '<button class="btn" id="wn0">Понятно</button>'}</div>`);
    if (!g && !r.head) { const el = $('#aym'); meaning(`verse_key=${s}:${a}`, `v${s}:${a}`).then(x => { if (el.isConnected && x[0]) { el.innerHTML = '<b>Смысл всего аята.</b> '; el.append(x[0]); el.hidden = false; } }).catch(() => {}); }
    $('#werr').onclick = () => shareText(`Игра «Алиф». Сура ${s}, аят ${a}, слово ${i}: ${t}. Чтение: ${r.head ? 'буквы' : ruText(r)}. Смысл: ${g || 'нет'}. Что не так: `, 'Текст скопирован. Допишите, что не так, и отправьте тому, кто дал вам ссылку.');
    $('#w1').onclick = e => play(wordUrl(k), e.currentTarget); $('#w2').onclick = e => slow(k, e.currentTarget); $('#wx').onclick = () => d.close();
    $$('[data-w9]', d).forEach(b => b.onclick = () => { const o = r.items[b.dataset.w9]; play(r.head ? nameUrl(o.c) : soundOf(o), b); });
    bindRec($('#wrec'), $('#wmine')); const kk = j => `${pad(s)}_${pad(a)}_${pad(j)}`; if (walk) { $('#wp').onclick = () => go(kk(i - 1)); $('#wn').onclick = () => go(kk(i + 1)); } else $('#wn0').onclick = () => d.close();
  };
  const go = k => { stop(); dropRec(); draw(k); d.scrollTop = 0; play(wordUrl(k), $('#w1')); };
  draw(k); d.onclick = e => { if (e.target === d) d.close(); }; d.onclose = () => { stop(); dropRec(); d.remove(); }; d.showModal(); d.scrollTop = 0;
};

/* ---------- как писать букву: перо идёт по настоящим линиям шрифта ---------- */
const paintGlyph = (m, c, N) => { const F = z => `700 ${z}px "Scheherazade New", "Traditional Arabic", serif`; m.clearRect(0, 0, N, N); m.textAlign = 'center'; m.textBaseline = 'alphabetic'; let size = N / 1.4; m.font = F(size); const b = m.measureText(c), w = b.actualBoundingBoxLeft + b.actualBoundingBoxRight, h = b.actualBoundingBoxAscent + b.actualBoundingBoxDescent; size *= Math.min(N / 1.4 / w, N / 1.4 / h, 2.2); m.font = F(size); const q = m.measureText(c); m.fillText(c, N / 2 + (q.actualBoundingBoxLeft - q.actualBoundingBoxRight) / 2, N / 2 + (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2); };
// шрифт подключается не сразу: ждём, пока он действительно готов
const arFont = async c => { if (!document.fonts) return false; for (let i = 0; i < 40; i++) { try { if ((await document.fonts.load('700 100px "Scheherazade New"', c)).length) return true; } catch { return false; } await new Promise(r => setTimeout(r, 200)); } return false; };
const strokesOf = (c, N) => STROKES[c].split('|').map(s => { const p = s.trim().split(/\s+/).map(z => z.split(',').map(v => v / 56 * N)); if (p.length < 2) return p; const out = []; for (let i = 0; i < p.length - 1; i++) { const [a, b, c2, d] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]], n = Math.max(2, Math.round(Math.hypot(c2[0] - b[0], c2[1] - b[1]) / 3)); for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1].map(j => .5 * (2 * b[j] + (c2[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c2[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c2[j] + d[j]) * t * t * t))); } } out.push(p.at(-1)); return out; });
const writer = (cv, c, end, tap) => {
  const N = cv.width = cv.height = 420, g = cv.getContext('2d'), css = getComputedStyle(document.documentElement), id = cv.dataset.run = String(Math.random()), off = document.createElement('canvas'); off.width = off.height = N;
  const go = () => {
    if (!cv.isConnected || cv.dataset.run !== id) return; const m = off.getContext('2d', { willReadFrequently: true }); m.fillStyle = '#b01e43'; paintGlyph(m, c, N); const img = m.getImageData(0, 0, N, N), px = img.data, st = strokesOf(c, N), pts = []; let base = 0;
    st.forEach(s => { s.forEach((p, k) => pts.push([p[0], p[1], base + k])); base += s.length + 14; }); const last = base - 14, by = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4; if (px[o + 3] < 20) continue; let best = 1e9, t = 0; for (let k = 0; k < pts.length; k += st.length && k % 2 && k < pts.length - 4 ? 1 : 1) { const q = pts[k], e = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (e < best) { best = e; t = q[2]; } } (by[Math.round(t)] ||= []).push(o); }
    const ink = new ImageData(N, N), ghost = document.createElement('canvas'); ghost.width = ghost.height = N; const gc = ghost.getContext('2d'); gc.fillStyle = getComputedStyle(cv).color; paintGlyph(gc, c, N); const layer = document.createElement('canvas'); layer.width = layer.height = N; const lc = layer.getContext('2d'); let done = -1; const still = !tap && matchMedia('(prefers-reduced-motion:reduce)').matches, t0 = performance.now(), D = Math.min(3600, 900 + last * 11), starts = st.map(s => s[0]);
    const frame = () => {
      if (!cv.isConnected || cv.dataset.run !== id) return; const f = still ? 1 : Math.min(1, (performance.now() - t0) / D), to = Math.round(f * last); for (let k = done + 1; k <= to; k++) (by[k] || []).forEach(o => { ink.data[o] = px[o]; ink.data[o + 1] = px[o + 1]; ink.data[o + 2] = px[o + 2]; ink.data[o + 3] = px[o + 3]; }); done = to; lc.putImageData(ink, 0, 0);
      g.clearRect(0, 0, N, N); g.globalAlpha = .2; g.drawImage(ghost, 0, 0); g.globalAlpha = 1; g.drawImage(layer, 0, 0);
      const pen = pts.findLast ? pts.findLast(q => q[2] <= to) : pts.filter(q => q[2] <= to).at(-1);
      starts.forEach((p, k) => { g.fillStyle = '#ffd25e'; g.beginPath(); g.arc(p[0], p[1], 15, 0, 7); g.fill(); g.fillStyle = '#10363d'; g.font = '700 19px "Golos Text", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k + 1, p[0], p[1] + 1); });
      if (f < 1 && pen) { g.fillStyle = '#10363d'; g.beginPath(); g.arc(pen[0], pen[1], 13, 0, 7); g.fill(); g.fillStyle = '#ffd25e'; g.beginPath(); g.arc(pen[0], pen[1], 8, 0, 7); g.fill(); }
      f < 1 ? requestAnimationFrame(frame) : end?.();
    }; frame();
  };
  arFont(c).then(ok => { if (ok) return go(); if (!cv.isConnected || cv.dataset.run !== id) return; g.fillStyle = '#b01e43'; paintGlyph(g, c, N); end?.(); });
};
const WRITE = c => { const n = STROKES[c].split('|').length - (c === 'ك' || 'طظ'.includes(c) ? 1 : 0) - 1; return `Начинайте с цифры 1${'طظ'.includes(c) ? ', потом поставьте палочку' : c === 'ك' ? ', внутренний значок пишут последним' : ''}${n > 0 ? `. ${n === 1 ? 'Точку ставят' : 'Точки ставят'} в конце` : ''}.`; };
const writeBox = c => `<div class="pad show"><canvas id="wr" role="img" aria-label="Как пишется буква ${nameOf[c]}"></canvas></div><p class="hint">${WRITE(c)}</p><button class="t" id="wr2">Показать ещё раз</button>`;
const bindWrite = c => { $('#wr2').onclick = () => writer($('#wr'), c, null, 1); writer($('#wr'), c); };

/* ---------- страница буквы: всё о ней в одном месте ---------- */
const viewLetter = i => {
  const l = LET[i], c = l.c, m = LETTER_MORE[c], known = done('l' + i); C = ctxDone(); const v = C.v, like = m.alike, ws = C.lex.filter(w => w.n.includes(c)), all = LEX.filter(w => w.n.includes(c)).length, e = S.err[c] || 0;
  app.innerHTML = dsp(`<div class="help letter"><header class="world w1"><div class="wrap"><button class="back">Все буквы</button><div class="lhead"><div><h1>${l.name[0].toUpperCase() + l.name.slice(1)}</h1><p>${i + 1}-я буква алфавита. ${LOOK[c][0].toUpperCase() + LOOK[c].slice(1)}.</p></div><span class="ar">${c}</span></div></div></header><div class="wrap">
    <section><h2>Как звучит</h2>${say3(c)}<p>${l.how}</p><div class="where">${MOUTH(c)}</div><div class="tips"><p><b>Попробуйте.</b> ${ara(m.try)}</p><p class="miss"><b>Частая ошибка.</b> ${ara(m.miss)}</p></div></section>
    <section><h2>Как пишется</h2><div class="mid">${writeBox(c)}</div></section>
    <section><h2>Как выглядит в слове</h2>${formsOf(c)}<p>${L.nojoin.includes(c) ? 'Со следующей буквой не соединяется.' : 'Соединяется с обеих сторон.'}</p></section>
    ${v.length ? `<section><h2>Слоги</h2><div class="words big">${v.map((x, j) => `<button class="w ar" data-s3="${j}">${sylT(c, x)}</button>`).join('')}</div></section>` : ''}
    <section><h2>С чем путают</h2><div class="alike">${[c, ...like].map(x => `<button class="al${x === c ? ' me' : ''}" data-n="${x}"><span class="ar">${x}</span>${nameOf[x]}<small>${LOOK[x]}</small></button>`).join('')}</div><p>Нажимайте по очереди и сравнивайте звук.</p></section>
    ${ws.length ? `<section><h2>Слова с этой буквой</h2><p>${ws.length < all ? `Вы уже можете прочитать ${ws.length} из ${all}.` : 'Вы можете прочитать их все.'} Нажмите на слово, чтобы разобрать его.</p>${wordBtns(mix(ws).sort((a, b) => a.len - b.len).slice(0, 8), c)}</section>` : ''}
    <section>${known ? `<h2>Ваш результат</h2><p>${e > 3 ? 'Эта буква пока даётся трудно. Потренируйте её отдельно.' : e ? 'Иногда путаете. Пары минут хватит, чтобы закрепить.' : 'Вы хорошо её узнаёте.'}</p>${C.letters.length > 1 ? '<button class="btn" id="drill">Потренировать эту букву</button>' : ''}` : '<p>Эту букву вы пройдёте в своём уроке. Здесь можно посмотреть и послушать заранее.</p>'}<div class="wnav">${i ? `<button class="btn alt" data-b2="${i - 1}">Назад: ${LET[i - 1].name}</button>` : ''}${i < 27 ? `<button class="btn alt" data-b2="${i + 1}">Дальше: ${LET[i + 1].name}</button>` : ''}</div></section></div>${NAV('help')}</div>`);
  scrollTo({ top: 0, behavior: 'instant' }); bindSay(c); bindWords(); $('.back').onclick = () => location.hash = 'help'; $$('[data-n]').forEach(b => b.onclick = () => play(nameUrl(b.dataset.n), b)); $$('[data-s3]').forEach(b => b.onclick = () => play(sylU(c, v[b.dataset.s3]), b)); $$('[data-b2]').forEach(b => b.onclick = () => location.hash = 'b-' + b.dataset.b2);
  const box = $('.pad.show'); $('#wr2').onclick = () => writer($('#wr'), c, null, 1); if (window.IntersectionObserver) { const io = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) { io.disconnect(); writer($('#wr'), c); } }, { threshold: .6 }); io.observe(box); } else writer($('#wr'), c);
  if ($('#drill')) $('#drill').onclick = () => run(reviewTasks([l], C.letters, 8), er => win(`Буква ${l.name}: готово`, er, null, () => viewLetter(i)));
};

/* ---------- словарь: слова, которые уже можно прочитать, со смыслом ---------- */
const viewDict = () => {
  C = ctxDone(); const ws = [...C.lex].sort((a, b) => a.len - b.len); let n = 40;
  app.innerHTML = `<div class="help"><header class="world w1"><div class="wrap"><button class="back">Справка</button><h1>Словарь</h1><p class="lead">${ws.length ? `Вы уже можете прочитать ${ws.length} ${plural(ws.length, 'слово', 'слова', 'слов')} из Корана. Прочитайте сами, потом нажмите и сверьтесь.` : 'Здесь появятся слова из Корана, как только вы сможете их прочитать. Первые откроются сразу после «а», «и», «у».'}</p></div></header><div class="wrap">${ws.length ? `<section><input id="dq" type="search" placeholder="Поиск по-русски" aria-label="Поиск слова по смыслу"><div class="dict" id="dl"></div><button class="btn alt" id="dm">Показать ещё</button></section>` : ''}</div>${NAV('help')}</div>`;
  scrollTo({ top: 0, behavior: 'instant' }); $('.back').onclick = () => location.hash = 'help'; if (!ws.length) return;
  const draw = () => { const q = $('#dq').value.trim().toLowerCase(), f = q ? ws.filter(w => w.g.toLowerCase().includes(q)) : ws; $('#dl').innerHTML = dsp(f.slice(0, n).map(w => `<div class="line"><button class="de" data-k="${w.k}"><span class="ar">${w.t}</span><span>${w.g}</span></button></div>`).join('') || '<p>Такого слова пока нет среди тех, что вы можете прочитать.</p>'); $('#dm').hidden = f.length <= n; bindWords(); };
  $('#dq').oninput = () => { n = 40; draw(); }; $('#dm').onclick = () => { n += 60; draw(); }; draw();
};

/* ---------- слово, которое сейчас звучит: точное время каждого слова у Quran.com ---------- */
const REC_ID = [12, 6, 7], SEGS = new Map();
const segsOf = s => { const key = S.reciter + ':' + s; if (!SEGS.has(key)) SEGS.set(key, fetch(`https://api.quran.com/api/v4/recitations/${REC_ID[S.reciter]}/by_chapter/${s}?fields=segments&per_page=300`).then(r => r.json()).then(j => Object.fromEntries(j.audio_files.map(f => [f.verse_key.split(':')[1], (f.segments || []).map(x => x.length === 4 ? [x[0], x[2], x[3]] : [x[0] - 1, x[1], x[2]])]))).catch(() => { SEGS.delete(key); return null; })); return SEGS.get(key); };
const follow = async (el, s, a) => { if (!S.kar) return; const id = playId, m = await segsOf(s), sg = m?.[a]; if (!sg?.length || id !== playId || !el.isConnected) return; const ws = $$('.word', el); let cur = -1; const off = () => ws[cur]?.classList.remove('now');
  const tickF = () => { if (id !== playId || !el.isConnected || player.ended) return off(); const t = player.currentTime * 1000; let x = -1; for (const [w, f, e] of sg) if (t >= f - 40 && t < e + 120) x = w; if (x !== cur && x >= 0) { off(); cur = x; ws[cur]?.classList.add('now'); } requestAnimationFrame(tickF); }; tickF(); };

/* ---------- справочник ---------- */
const viewHelp = () => {
  const sec = (id, t, body) => `<section id="${id}"><h2>${t}</h2>${body}</section>`;
  app.innerHTML = `<div class="help"><header class="world w1"><div class="wrap"><h1>Справка</h1><p class="lead">Все буквы, слова, знаки и правила в одном месте. Нажмите на букву: увидите, как она звучит, пишется и выглядит в слове.</p><button class="btn alt" id="dc">Словарь прочитанных слов</button></div></header><div class="wrap">
    ${sec('h-let', 'Буквы', `<div class="grid28">${LET.map(l => `<button data-l="${l.c}"${done('l' + LET.indexOf(l)) ? '' : ' class="new"'}><span class="ar">${l.c}</span><small>${l.name}</small></button>`).join('')}</div>`)}
    ${sec('h-har', 'Огласовки и знаки', `<div class="signs">${[...L.reading.filter(r => !['signs', 'tajwid', 'al'].includes(r.kind)).map(r => [r.sign, r.name]), ...L.reading.find(r => r.signs).signs].map(s => `<div><span class="ar">${s[0]}</span><span>${s[1]}</span></div>`).join('')}</div>`)}
    ${sec('h-taj', 'Правила таджвида', [L.reading.find(r => r.kind === 'tajwid'), ...TAJWID.filter(r => !r.exam), SILENT, SPECIAL].map(r => `<details><summary>${r.name}</summary>${r.text.map(t => `<p>${ara(t)}</p>`).join('')}${r.rules ? r.rules.map(x => `<p><b>${x[0]}</b> <span class="ar">${[...x[1]].join(' ')}</span><br>${x[2]}</p>`).join('') : ''}${r.places ? r.places.map(([s, a, k, d]) => `<p><b>${k}</b>, ${SURAHS[s - 1][0]} ${s}:${a}. ${d}</p>`).join('') : ''}</details>`).join(''))}
    ${sec('h-stop', 'Знаки остановки', `<div class="signs">${TAJWID.find(r => r.signs).signs.map(s => `<div><span class="ar">${s[0]}</span><span>${s[1]}</span></div>`).join('')}</div>`)}
    ${sec('h-col', 'Цвета таджвида', `<p>Включаются во время чтения, в окне «Вид и звук».</p>${LEGEND()}`)}
    ${sec('h-ter', 'Словарик', `<dl>${TERMS.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`)}
  </div>${NAV('help')}</div>`;
  scrollTo({ top: 0, behavior: 'instant' });
  $('#dc').onclick = () => location.hash = 'dict'; $$('[data-l]').forEach(b => b.onclick = () => location.hash = 'b-' + LET.findIndex(x => x.c === b.dataset.l));
};

/* ---------- настройки, перенос прогресса, источники ---------- */
const viewSet = () => {
  app.innerHTML = `<div class="help"><header class="world w1"><div class="wrap"><h1>Настройки</h1></div></header><div class="wrap">
    <section><h2>Обучение</h2><label class="sw"><span><b>Открыть все уровни</b><small>Если хотите идти не по порядку</small></span><input type="checkbox" role="switch" id="all"${S.all ? ' checked' : ''}></label><label class="sw"><span><b>Звуки ответов</b><small>Тихий сигнал после ответа</small></span><input type="checkbox" role="switch" id="fx"${S.fx ? ' checked' : ''}></label><div class="pick"><b>Занятий в день</b><div class="seg" id="gl2">${[1, 2, 3, 5].map(v => `<button data-v="${v}" aria-pressed="${v === S.goal}">${v}</button>`).join('')}</div></div><div class="pick"><b>Оформление</b><div class="seg" id="thm">${[['auto', 'Как в телефоне'], ['light', 'Светлое'], ['dark', 'Тёмное']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${v === S.theme}">${t}</button>`).join('')}</div></div><p style="margin-top:18px"><button class="btn alt" id="plc">Проверить свой уровень</button></p></section>
    <section><h2>Перенести прогресс</h2><p>Прогресс хранится только в этом браузере. Скопируйте код и вставьте его на другом устройстве.</p><p><button class="btn alt" id="cp">Скопировать мой код</button></p><label class="pick"><b>Код с другого устройства</b><textarea id="code" rows="3" autocomplete="off" spellcheck="false"></textarea></label><p><button class="btn alt" id="ld">Загрузить прогресс</button></p></section>
    <section><h2>Показать другим</h2><p>Игра бесплатная, без рекламы и регистрации. Каждый учится со своим прогрессом.</p><div class="ex" style="justify-content:start;margin-top:12px"><button class="btn" id="shr">Поделиться</button>${isApp() ? '' : '<button class="btn alt" id="ins">Поставить на телефон</button>'}</div></section>
    <section><h2>Что мы храним</h2><p>Ничего о вас. Прогресс лежит только в вашем браузере, запись голоса не покидает устройство. Игра загружает шрифты с Google Fonts, голос чтеца, перевод и время слов с Quran.com и EveryAyah.com; эти сайты, как любой сайт, видят обычный запрос вашего браузера.</p></section>
    <section><h2>О курсе</h2><p>Игра показывает и объясняет, но не слышит ваше произношение. Время от времени читайте учителю.</p><ul><li>Текст Корана: Quran.com и Tanzil.</li><li>Чтение аятов: EveryAyah.com. Слова и время каждого слова: Quran.com.</li><li>Смысл отдельных слов: краткие подписи, составленные для этой игры по пословным данным Quran.com. Это не перевод Корана.</li><li>Перевод смыслов: Эльмир Кулиев, через Quran.com.</li><li>Записи букв: муфтий Мухаммад Гияс Мохиуддин, курс «Аль-Каида ан-Нурания», <a href="https://qamarapps.com" target="_blank" rel="noopener">Qamar Apps</a>, лицензия <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ru" target="_blank" rel="noopener">CC BY-SA 4.0</a>. В названиях букв убран шум.</li></ul></section>
    <section><h2>Начать заново</h2><p>Сотрёт звёзды, закладку и повторение на этом устройстве.</p><p><button class="btn alt" id="wipe">Стереть прогресс</button></p></section></div>${NAV('set')}</div>`;
  scrollTo({ top: 0, behavior: 'instant' });
  $('#all').onchange = e => { S.all = e.target.checked; save(); }; $('#fx').onchange = e => { S.fx = e.target.checked; save(); ding(true); }; $$('#gl2 button').forEach(b => b.onclick = () => { S.goal = +b.dataset.v; save(); $$('#gl2 button').forEach(x => x.setAttribute('aria-pressed', x === b)); }); bindOut(); $('#plc').onclick = () => location.hash = 'place'; $$('#thm button').forEach(b => b.onclick = () => { S.theme = b.dataset.v; save(); theme(); $$('#thm button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#cp').onclick = async () => { const c = 'ALIF1.' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); try { await navigator.clipboard.writeText(c); toast('Код скопирован.'); } catch { $('#code').value = c; $('#code').select(); toast('Скопируйте код из поля.'); } };
  $('#ld').onclick = () => { try { const t = $('#code').value.trim(); if (!t.startsWith('ALIF1.')) throw 0; const d = JSON.parse(decodeURIComponent(escape(atob(t.slice(6))))); const ok = d && [d.stars, d.steps, d.pages, d.read, d.rev, d.err].every(x => x && typeof x === 'object') && Array.isArray(d.days) && d.bm > 0 && d.bm < 605; if (!ok) throw 0; for (const k of Object.keys(S)) if (typeof d[k] === typeof S[k] && d[k] !== null) S[k] = d[k]; if (!RECITERS[S.reciter]) S.reciter = 0; save(); theme(); toast('Прогресс загружен.'); location.hash = 'map'; } catch { toast('Код не подошёл. Скопируйте его целиком.'); } };
  let sure = 0; $('#wipe').onclick = e => { if (!sure++) { e.target.textContent = 'Нажмите ещё раз, чтобы стереть'; return; } Object.assign(S, { stars: {}, err: {}, days: [], read: {}, steps: {}, pages: {}, rev: {}, log: {}, mem: {}, use: {}, met: {}, best: 0, best2: 0, bm: 1, marks: {} }); save(); location.hash = 'map'; };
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
  clearInterval(tick); stop(); dropRec(); const h = location.hash.slice(1), i = LEVELS.findIndex(l => l.id === h), m = /^(st|s|q)(\d+)(?:-(\d+(?:_\d+)?))?$/.exec(h), n = m && +m[2];
  if (i >= 0 && open(i)) return viewLevel(i);
  if (m && m[1] === 'st' && STAGES[n - 1]) return viewStage(n);
  if (m && m[1] === 's' && SHORT.includes(n)) return need(() => viewSurah(n));
  if (m && m[1] === 'q' && n > 0 && n < 605) return need(() => viewPage(n, m[3]));
  if (h.startsWith('game-')) return viewGame(h.slice(5));
  if (/^m\d+$/.test(h) && SHORT.includes(+h.slice(1))) return need(() => viewLearn(+h.slice(1)));
  if (h === 'review') return viewReview();
  if (h === 'help') return viewHelp();
  if (h === 'dict') return viewDict();
  if (/^b-\d+$/.test(h) && LET[+h.slice(2)]) return viewLetter(+h.slice(2));
  if (h === 'set') return viewSet();
  if (h === 'place') return viewPlace();
  viewMap(); scrollTo({ top: 0, behavior: 'instant' });
};
addEventListener('hashchange', route); route();
window.ALIF = { wordSheet, writer, marks, player, ctxAt, ctxDone, plainFor, dsp, get C() { return C; }, runT: t => run(t, () => {}), KIND, T, GAMES, tasksOf, pairTasks, due, plan, tint, LEVELS, need, pageAyahs, pageOf, juzPages, LET, AL, parts, S, SHORT, goal };
}
