'use strict';
{
const D = window.QDATA, L = window.LESSONS, app = document.getElementById('app');
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const rnd = n => Math.floor(Math.random() * n);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const one = a => a[rnd(a.length)];

/* ---------- сохранение ---------- */
const KEY = 'alif.v1';
const S = Object.assign({ stars: {}, err: {}, days: [], read: {}, all: false, reciter: 0, gloss: true }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* без сохранения игра тоже работает */ } };
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => { if (!S.days.includes(day())) { S.days.push(day()); S.days = S.days.slice(-400); } };
const streak = () => { const d = new Date(); let n = 0; if (!S.days.includes(day(d))) d.setDate(d.getDate() - 1); while (S.days.includes(day(d))) { n++; d.setDate(d.getDate() - 1); } return n; };
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;

/* ---------- звук ---------- */
const RECITERS = [['Аль-Хусари, учебное чтение', 'Husary_Muallim_128kbps'], ['Аль-Хусари, обычное чтение', 'Husary_128kbps'], ['Мишари Аль-Афаси', 'Alafasy_128kbps']];
const player = new Audio(); let onEnd = null, litEl = null, playId = 0;
const lit = el => { litEl?.classList.remove('on'); litEl = el || null; litEl?.classList.add('on'); };
const stop = () => { playId++; onEnd = null; player.pause(); lit(); };
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3200); };
const play = (url, el, end) => {
  stop(); const id = playId; lit(el); onEnd = end || null; player.src = url;
  player.play().catch(e => { if (id !== playId || e.name === 'AbortError') return; lit(); toast(e.name === 'NotAllowedError' ? 'Нажмите на кнопку со звуком ещё раз.' : 'Звук не загрузился. Проверьте интернет.'); });
};
player.addEventListener('ended', () => { const f = onEnd; onEnd = null; lit(); f?.(); });
const wordUrl = k => `https://audio.qurancdn.com/wbw/${k}.mp3`;
const ayahUrl = (s, a) => `https://everyayah.com/data/${RECITERS[S.reciter][1]}/${String(s).padStart(3, '0')}${String(a).padStart(3, '0')}.mp3`;
const EAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';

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
const paint = (t, c) => parts(t).map(x => x[0] === c ? `<mark>${x}</mark>` : x).join('');

/* ---------- уровни ---------- */
const LEVELS = []; let at = 0;
L.groups.forEach((n, g) => {
  for (let i = 0; i < n; i++, at++) LEVELS.push({ id: 'l' + at, w: 1, kind: 'letter', i: at, label: LET[at].c, title: 'Буква ' + LET[at].name });
  LEVELS.push({ id: 'g' + g, w: 1, kind: 'gate', from: at - n, to: at, label: '★', title: 'Проверка: ' + LET.slice(at - n, at).map(l => l.name).join(', ') });
});
L.reading.forEach(r => LEVELS.push({ id: r.id, w: 2, kind: 'reading', r, label: r.sign, title: r.name }));
const open = i => S.all || i === 0 || !!S.stars[LEVELS[i - 1].id];
const next = () => LEVELS.findIndex(l => !S.stars[l.id]);
const known = () => { const n = LEVELS.filter(l => l.kind === 'letter' && S.stars[l.id]).length; return LET.slice(0, Math.max(n, 1)); };

/* ---------- задания ---------- */
const others = (right, pool, n = 3) => mix(pool.filter(x => x !== right)).slice(0, n);
const near = (l, pool) => { const p = pool.length >= 4 ? pool : LET.slice(0, Math.max(4, pool.length)); return mix([l, ...others(l, p)]); };
const T = {
  pickLetter: (l, pool) => ({ l: l.c, q: `Где буква «${l.name}»?`, ar: true, opts: near(l, pool).map(x => ({ t: x.c, ok: x === l })), tell: `«${l.name}» — это ${l.c}` }),
  pickName: (l, pool, p = rnd(4)) => ({ l: l.c, q: 'Как называется эта буква?', big: form(l.c, p), opts: near(l, pool).map(x => ({ t: x.name, ok: x === l })), tell: `Это «${l.name}»` }),
  inWord: l => { const r = one(D.letters[l.c]); return { l: l.c, q: `В каком слове есть «${l.name}»?`, big: l.c, ar: true, sayRight: r.k, opts: mix([{ t: r.t, ok: true }, ...mix(WORDS.filter(w => !maybe(w.t, l.c) && bare(w.t).length < 6)).slice(0, 3).map(w => ({ t: w.t }))]), tell: `«${l.name}» есть в слове ${r.t}` }; },
  hear: l => { const r = one(D.letters[l.c]); return { l: l.c, q: 'Послушайте и выберите слово', hint: `В нём есть «${l.name}» ${l.c}`, audio: r.k, ar: true, opts: mix([{ t: r.t, ok: true }, ...mix(WORDS.filter(w => !maybe(w.t, l.c) && bare(w.t).length < 6)).slice(0, 3).map(w => ({ t: w.t }))]), tell: `Прозвучало ${r.t}` }; },
  hearWord: (w, pool) => ({ q: 'Послушайте и выберите слово', audio: w.k, ar: true, opts: mix([{ t: w.t, ok: true }, ...mix(pool.filter(x => bare(x.t) !== bare(w.t))).slice(0, 3).map(x => ({ t: x.t }))]), tell: `Прозвучало ${w.t}` }),
  build: (w, model, l) => ({ l, q: model ? 'Соберите слово по образцу' : 'Послушайте и соберите слово', hint: 'Читаем справа налево', audio: w.k, model: model && w.t, build: w.t, tell: `Слово: ${w.t}` }),
  pairs: ls => ({ q: 'Соедините буквы с названиями', pairs: ls.map(l => [l.c, l.name]), tell: '' }),
  ask: (q, big, opts, tell, audio, ar) => ({ q, big, opts: mix(opts), tell, sayRight: audio, ar })
};
const buildable = w => { const n = parts(w.t).length; return n >= 2 && n <= 5; };
const letterTasks = i => {
  const l = LET[i], pool = LET.slice(0, i + 1), old = LET.slice(0, i), t = [T.pickLetter(l, pool), T.pickName(l, pool, 2), T.hear(l)];
  if (i > 0) t.push(T.pickName(one(old), pool));
  t.push(T.inWord(l));
  const b = D.letters[l.c].filter(buildable); if (i > 1 && b.length) t.push(T.build(one(b), true, l.c));
  if (i > 2) t.push(T.pairs(mix(LET.slice(i - 3, i + 1)))); else t.push(T.pickName(l, pool, 1));
  return t;
};
const reviewTasks = (set, pool, n = 8) => {
  const q = []; let bag = [];
  for (let i = 0; i < n; i++) { if (!bag.length) bag = mix(set); const l = bag.pop(); q.push([T.pickName, T.hear, T.pickLetter, T.inWord][i % 4](l, pool)); }
  if (pool.length > 3) { const p = [...new Set([...mix(set), ...mix(pool)])].slice(0, 4); q.splice(n >> 1, 0, T.pairs(p)); }
  const b = set.flatMap(l => D.letters[l.c]).filter(buildable); if (b.length) q.push(T.build(one(b), true));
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
  const core = r.kind === 'al' ? [alTask(), alTask(), alTask(), alTask()] : [readSyl(r.kind), findSyl(r.kind), readSyl(r.kind), findSyl(r.kind)];
  return [core[0], core[1], heard[0], core[2], heard[1], core[3], heard[2], ...(b ? [T.build(b, false)] : [])];
};

/* ---------- карта ---------- */
const stars = n => [1, 2, 3].map(i => `<i class="s${i <= n ? ' on' : ''}"></i>`).join('');
const mapNodes = (w) => {
  const ls = LEVELS.map((l, i) => ({ ...l, n: i })).filter(l => l.w === w), nx = next(), step = 104, H = ls.length * step + 10;
  const pos = ls.map((_, i) => [50 + 32 * Math.sin(i * .9), i * step + 52]);
  const d = pos.map(([x, y], i) => i ? `C${pos[i - 1][0]} ${pos[i - 1][1] + step / 2} ${x} ${y - step / 2} ${x} ${y}` : `M${x} ${y}`).join('');
  return `<div class="path" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#ffffff66" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${ls.map((l, i) => {
    const st = S.stars[l.id] || 0, ok = open(l.n);
    return `<button class="node ${l.kind}${st ? ' done' : ''}${l.n === nx ? ' now' : ''}" style="left:${pos[i][0]}%;top:${pos[i][1]}px" data-lv="${l.n}" aria-disabled="${!ok}" aria-label="${l.title}${ok ? '' : ', закрыто'}${st ? `, звёзд: ${st}` : ''}"><i></i><span class="ar">${l.label}</span>${st ? `<small>${stars(st)}</small>` : ''}</button>`;
  }).join('')}</div>`;
};
const viewMap = () => {
  const nx = next(), lv = LEVELS[nx], sum = Object.values(S.stars).reduce((a, b) => a + b, 0), n = streak(), begun = sum > 0;
  const letters = LEVELS.filter(l => l.kind === 'letter' && S.stars[l.id]).length;
  app.innerHTML = `<section class="hero"><div class="wrap"><div class="say">
    <h1>Чтение Корана с первой буквы</h1>
    <p>${lv ? (begun ? `Дальше: ${lv.title[0].toLowerCase() + lv.title.slice(1)}.` : 'Одна буква за раз, короткие задания и голос чтеца. Арабский знать не нужно.') : 'Все уровни пройдены. Читайте суры и повторяйте буквы.'}</p>
    <div class="ex" style="justify-content:start"><button class="btn" id="go">${lv ? (begun ? 'Продолжить' : 'Начать с алифа') : 'Повторить'}</button>${begun && lv ? '<button class="btn alt" id="rev">Повторить</button>' : ''}</div>
    <div class="stats"><span><b>${letters}</b>из 28 букв</span><span><b>${sum}</b>${plural(sum, 'звезда', 'звезды', 'звёзд')}</span><span><b>${n}</b>${plural(n, 'день', 'дня', 'дней')} подряд</span></div>
  </div><div class="arch"><svg viewBox="0 0 300 360" aria-hidden="true"><defs><pattern id="kh" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M22 3l5.6 5.4h7.8v7.8L41 22l-5.6 5.6v7.8h-7.8L22 41l-5.6-5.6H8.6v-7.8L3 22l5.6-5.6V8.6h7.8z" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/></pattern></defs>
    <path d="M0 0h300v360H0z" fill="#086664"/><path d="M0 0h300v360H0z" fill="url(#kh)"/><path d="M24 360V170C24 96 96 70 150 14c54 56 126 82 126 156v190z" fill="#ffd25e"/><path d="M40 360V174C40 108 104 84 150 38c46 46 110 70 110 136v186z" fill="#fff"/><path d="M40 360V174C40 108 104 84 150 38v22C108 100 58 118 58 180v180z" fill="#cfe9e6"/></svg><span class="ar">${lv && lv.kind === 'letter' ? lv.label : lv && lv.w === 2 ? lv.label : 'ق'}</span></div></div></section>
  <section class="world w1"><div class="wrap"><h2>Буквы</h2><p>28 букв и 7 проверок. Следующий уровень открывается после предыдущего.</p>${mapNodes(1)}</div></section>
  <section class="world w2"><div class="wrap"><h2>Чтение слогов и слов</h2><p>Огласовки, долгота, удвоение и первые правила таджвида.</p>${mapNodes(2)}</div></section>
  <section class="world w3"><div class="wrap"><h2>Суры</h2><p>Здесь нет очков и заданий: спокойное чтение вслед за чтецом. Нажмите на слово, чтобы услышать его. Слушать можно с первого дня.</p>
    <div class="list">${D.surahs.map(s => { const [t, m] = L.surahs[s.n]; return `<button class="row${S.read[s.n] ? ' done' : ''}" data-s="${s.n}"><span class="k"><i></i><span class="ar">${s.n}</span></span><span><b>${t}</b><small>${m}, ${s.ayahs.length} ${plural(s.ayahs.length, 'аят', 'аята', 'аятов')}</small></span><small>${S.read[s.n] ? 'Прочитана' : ''}</small></button>`; }).join('')}</div></div></section>
  <footer class="foot"><div class="wrap"><label><input type="checkbox" id="all"${S.all ? ' checked' : ''}> Открыть все уровни, я уже знаю часть букв</label>
    <p>Игра помогает запомнить буквы и правила чтения, но не слышит ваше произношение. Проверяйте его с учителем.</p>
    <p>Текст и слова: Quran.com. Чтение аятов: EveryAyah.com. Нужен интернет для звука.</p><button id="wipe">Начать заново</button></div></footer>`;
  $('#go').onclick = () => location.hash = lv ? lv.id : 'review';
  const rv = $('#rev'); if (rv) rv.onclick = () => location.hash = 'review';
  $$('[data-lv]').forEach(b => b.onclick = () => open(+b.dataset.lv) ? location.hash = LEVELS[b.dataset.lv].id : toast('Сначала пройдите предыдущий уровень.'));
  $$('[data-s]').forEach(b => b.onclick = () => location.hash = 's' + b.dataset.s);
  $('#all').onchange = e => { S.all = e.target.checked; save(); const y = scrollY; viewMap(); scrollTo({ top: y, behavior: 'instant' }); };
  let sure = 0; $('#wipe').onclick = e => { if (!sure++) { e.target.textContent = 'Нажмите ещё раз, чтобы стереть весь прогресс'; return; } S.stars = {}; S.err = {}; S.days = []; S.read = {}; save(); viewMap(); scrollTo({ top: 0, behavior: 'instant' }); };
};

/* ---------- экран урока ---------- */
const shell = (pct, body, under) => {
  app.innerHTML = `<div class="play"><div class="top"><button class="x" aria-label="Закрыть урок">×</button><div class="bar"><i style="width:${pct}%"></i></div></div><div class="body">${body}</div><div class="under">${under}</div></div>`;
  $('.x').onclick = () => location.hash = 'map'; scrollTo({ top: 0, behavior: 'instant' });
};
const wordBtns = (ws, c) => `<div class="words">${ws.map(w => `<button class="w ar" data-k="${w.k}" aria-label="Слушать слово ${w.t}">${c ? paint(w.t, c) : w.t}</button>`).join('')}</div>`;
const bindWords = () => $$('[data-k]').forEach(b => b.onclick = () => play(wordUrl(b.dataset.k), b));
const NEXT = t => `<button class="btn" id="next">${t}</button>`;

const introLetter = (i, go) => {
  const l = LET[i], nm = L.names[l.c], solo = L.nojoin.includes(l.c);
  shell(4, `<div class="board"><span class="glyph ar">${l.c}</span><b>${l.name}</b></div><p class="hint" style="color:inherit">${l.how}</p>
    <div class="forms">${['отдельно', 'начало', 'середина', 'конец'].map((t, p) => `<div><span class="ar">${form(l.c, p)}</span>${t}</div>`).join('')}</div>${solo ? '<p class="hint">Со следующей буквой не соединяется.</p>' : ''}
    <p class="hint">Нажмите на слово из Корана и послушайте, как звучит буква.</p>${wordBtns(D.letters[l.c], l.c)}
    ${nm ? `<button class="link" data-k="${D.names[nm[0]].k}">Название буквы голосом чтеца: ${nm[1]}</button>` : ''}`, NEXT('К заданиям'));
  bindWords(); $('#next').onclick = go;
};
const introReading = (r, go) => {
  const ws = r.kind === 'al' ? [...AL.filter(w => w.moon).slice(0, 3), ...AL.filter(w => !w.moon).slice(0, 3)] : r.words ? D.drills[r.words].slice(0, 6) : [];
  shell(4, `<h2>${r.name}</h2><div class="text">${r.text.map(t => `<p>${t}</p>`).join('')}</div>
    ${r.ex.length ? `<div class="ex">${r.ex.map(e => `<div><span class="ar">${e[0]}</span>${e[1]}</div>`).join('')}</div>` : ''}
    ${r.signs ? `<div class="signs">${r.signs.map(s => `<div><span class="ar">${s[0]}</span><span>${s[1]}</span></div>`).join('')}</div>` : ''}
    ${r.rules ? r.rules.map(x => `<div class="rule"><b>${x[0]}</b><span class="ar">${[...x[1]].join(' ')}</span>${x[2]}</div>`).join('') : ''}
    ${ws.length ? `<p class="hint">Прочитайте слово сами, потом нажмите и сверьтесь с чтецом.</p>${wordBtns(ws)}` : ''}`, NEXT('К заданиям'));
  bindWords(); $('#next').onclick = go;
};

const run = (tasks, done) => {
  const queue = [...tasks], total = tasks.length; let passed = 0, errors = 0;
  const step = () => {
    stop(); const t = queue.shift(); if (!t) return done(errors);
    let over = false, slipped = false;
    const finish = (ok, skip) => {
      if (over) return; over = true;
      if (skip) passed++; else if (ok) { passed++; if (t.l && S.err[t.l] && !t.again) S.err[t.l]--; }
      else { errors++; if (t.l) S.err[t.l] = Math.min(9, (S.err[t.l] || 0) + 2); queue.push({ ...t, again: true, opts: t.opts && mix(t.opts) }); }
      save(); $('.bar i').style.width = passed / total * 100 + '%';
      const m = $('#msg'); m.className = ok ? 'good' : 'wrong'; m.textContent = skip ? 'Пропущено' : ok ? one(['Верно', 'Правильно', 'Так и есть']) + (t.tell && ok ? '. ' + t.tell : '') : 'Пока нет. ' + t.tell + '. Повторим в конце';
      if (!skip && t.sayRight) play(wordUrl(t.sayRight));
      const n = $('#next'); n.hidden = false; n.focus({ preventScroll: true });
    };
    const sound = t.audio ? `<button class="ear" id="ear" aria-label="Послушать ещё раз">${EAR}</button>` : '';
    let inner = '';
    if (t.opts) inner = `<div class="opts">${t.opts.map((o, i) => `<button class="opt${t.ar ? ' ar' : ''}" data-i="${i}">${o.t}</button>`).join('')}</div>`;
    if (t.build) {
      const right = parts(t.build), extra = mix(WORDS.flatMap(w => parts(w.t)).filter(p => !right.includes(p))).slice(0, right.length > 3 ? 1 : 2);
      inner = `${t.model ? `<div class="ar" style="font-size:52px">${t.model}</div>` : ''}<button class="slot ar" id="slot" aria-label="Собранное слово, нажмите, чтобы убрать последнюю букву"></button><div class="tiles">${mix([...right, ...extra]).map(p => `<button class="opt ar" data-p="${p}">${p}</button>`).join('')}</div>`;
    }
    if (t.pairs) inner = `<div class="pairs"><div>${mix(t.pairs).map(p => `<button class="opt ar" data-a="${p[0]}">${p[0]}</button>`).join('')}</div><div>${mix(t.pairs).map(p => `<button class="opt" data-b="${p[0]}">${p[1]}</button>`).join('')}</div></div>`;
    shell(passed / total * 100, `<h2>${t.q}</h2>${t.hint ? `<p class="hint">${t.hint}</p>` : ''}${t.big ? `<div class="glyph ar"${bare(t.big).length > 3 ? ' style="font-size:76px"' : ''}>${t.big}</div>` : ''}${sound}${inner}${t.audio ? '<button class="link" id="skip">Не могу слушать, пропустить</button>' : ''}`, `<p id="msg" role="status"></p><button class="btn" id="next" hidden>Дальше</button>`);
    $('#next').onclick = step;
    if (t.audio) { const e = $('#ear'), p = () => play(wordUrl(t.audio), e); e.onclick = p; p(); $('#skip').onclick = () => finish(true, true); }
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
  if (id) S.stars[id] = Math.max(S.stars[id] || 0, n); save();
  const i = LEVELS.findIndex(l => l.id === id), nx = id && LEVELS[i + 1];
  shell(100, `<div class="win"><div class="three">${stars(n)}</div></div><h2>${title}</h2><p class="hint">${errors ? `Ошибок: ${errors}. ${n < 3 && id ? 'Пройдите ещё раз без ошибок, и будет три звезды.' : 'Эти буквы чаще встретятся в повторении.'}` : 'Без единой ошибки.'}</p>`,
    `${nx ? NEXT('Дальше: ' + nx.title) : NEXT('На карту')}<button class="btn alt" id="re">Ещё раз</button>`);
  $('#next').onclick = () => location.hash = nx ? nx.id : 'map'; $('#re').onclick = again;
};
const viewLevel = i => {
  const l = LEVELS[i], again = () => viewLevel(i), end = e => win(l.title + (l.kind === 'gate' ? '' : ': пройдено'), e, l.id, again);
  if (l.kind === 'letter') introLetter(l.i, () => run(letterTasks(l.i), end));
  else if (l.kind === 'gate') run(reviewTasks(LET.slice(l.from, l.to), LET.slice(0, l.to), 6), end);
  else introReading(l.r, () => run(readingTasks(l.r), end));
};
const viewReview = () => {
  const k = known(), weak = [...k].sort((a, b) => (S.err[b.c] || 0) - (S.err[a.c] || 0) || Math.random() - .5).slice(0, 6);
  run(reviewTasks(weak, k, 8), e => win('Повторение закончено', e, null, viewReview));
};

/* ---------- чтение сур ---------- */
const viewSurah = n => {
  const s = D.surahs.find(x => x.n === n), [t, m, about] = L.surahs[n]; let times = 1, all = false;
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>';
  app.innerHTML = `<div class="read${S.gloss ? '' : ' nogloss'}"><header><div class="wrap"><button class="x">К карте</button><h1>${t}</h1><p>${m}. ${about}</p></div></header>
  <div class="tools"><div class="wrap"><button class="t main" id="all">Слушать суру</button><button class="t" id="hide" aria-pressed="false">Скрыть слова</button><button class="t" id="gl" aria-pressed="${S.gloss}">Смысл слов</button>
    <select id="rep" aria-label="Сколько раз повторять аят"><option value="1">Аят 1 раз</option><option value="3">Аят 3 раза</option><option value="5">Аят 5 раз</option></select>
    <select id="rec" aria-label="Чтец">${RECITERS.map((r, i) => `<option value="${i}"${i === S.reciter ? ' selected' : ''}>${r[0]}</option>`).join('')}</select></div></div>
  <div class="wrap">${n === 1 ? '' : `<p class="basm" title="${L.basmala}">${D.surahs[0].ayahs[0].map(w => w.t).join(' ')}</p>`}
  ${s.ayahs.map((a, i) => { const g = L.gloss[n][i].split('|'); return `<div class="ayah" data-a="${i + 1}"><div class="line">${a.map((w, j) => `<button class="word" data-k="${w.k}"><span class="ar">${w.t}</span><small>${g[j]}</small></button>`).join('')}</div><button class="go" aria-label="Слушать аят ${i + 1}">${PLAY}Аят ${i + 1}</button></div>`; }).join('')}
  <div class="fin"><p>Подписи под словами передают смысл отдельных слов. Для полного понимания откройте перевод и толкование.</p><button class="btn" id="ok">${S.read[n] ? 'Сура отмечена прочитанной' : 'Я прочитал(а) суру сам(а)'}</button></div></div></div>`;
  scrollTo({ top: 0, behavior: 'instant' });
  const root = $('.read'), main = $('#all'), label = () => main.textContent = all ? 'Остановить' : 'Слушать суру';
  const ayah = (i, left, chain) => { const el = $(`[data-a="${i}"]`); if (chain) el.scrollIntoView({ block: 'center' });
    play(ayahUrl(n, i), el, () => left > 1 ? ayah(i, left - 1, chain) : chain && i < s.ayahs.length ? ayah(i + 1, times, true) : (all = false, label())); };
  const halt = () => { all = false; label(); stop(); };
  $('.x').onclick = () => location.hash = 'map';
  main.onclick = () => { if (all) return halt(); all = true; label(); if (n === 1) ayah(1, times, true); else play(ayahUrl(1, 1), null, () => ayah(1, times, true)); };
  $$('.go').forEach(b => b.onclick = () => { const el = b.parentNode, was = el.classList.contains('on'); halt(); if (!was) ayah(+el.dataset.a, times, false); });
  $$('.word').forEach(b => b.onclick = () => { b.classList.add('seen'); all = false; label(); play(wordUrl(b.dataset.k), b); });
  $('#hide').onclick = e => { const on = root.classList.toggle('hide'); e.target.setAttribute('aria-pressed', on); $$('.seen').forEach(x => x.classList.remove('seen')); if (on) toast('Читайте по памяти. Нажмите на слово, чтобы открыть его.'); };
  $('#gl').onclick = e => { S.gloss = !S.gloss; save(); root.classList.toggle('nogloss', !S.gloss); e.target.setAttribute('aria-pressed', S.gloss); };
  $('#rep').onchange = e => times = +e.target.value; $('#rec').onchange = e => { S.reciter = +e.target.value; save(); halt(); };
  $('#ok').onclick = e => { S.read[n] = S.read[n] ? 0 : 1; if (S.read[n]) today(); save(); e.target.textContent = S.read[n] ? 'Сура отмечена прочитанной' : 'Я прочитал(а) суру сам(а)'; };
};

/* ---------- переходы ---------- */
if (!RECITERS[S.reciter]) S.reciter = 0;
const route = () => {
  stop(); const h = location.hash.slice(1), i = LEVELS.findIndex(l => l.id === h), s = /^s(\d+)$/.exec(h);
  if (i >= 0 && open(i)) return viewLevel(i);
  if (s && L.surahs[s[1]]) return viewSurah(+s[1]);
  if (h === 'review') return viewReview();
  viewMap(); const now = $('.node.now'); if (h === 'map' && now && next() > 0) now.scrollIntoView({ block: 'center', behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
};
addEventListener('hashchange', route); route();
window.ALIF = { LEVELS, letterTasks, readingTasks, reviewTasks, LET, AL, parts, S };
}
