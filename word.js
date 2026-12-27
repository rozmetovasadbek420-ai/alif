// Разбор слова: как читается каждая буква и из каких слогов оно состоит. Правила выводятся из знаков самого текста.
// READ(слово) -> { items: [буква за буквой], syl: [слоги] }. Общий файл для игры и для проверки tools/verify-words.mjs
{
  const RU = { 'ب': 'б', 'ت': 'т', 'ث': 'с', 'ج': 'дж', 'ح': 'х', 'خ': 'х', 'د': 'д', 'ذ': 'з', 'ر': 'р', 'ز': 'з', 'س': 'с', 'ش': 'ш', 'ص': 'с', 'ض': 'д', 'ط': 'т', 'ظ': 'з', 'ع': 'ъ', 'غ': 'г', 'ف': 'ф', 'ق': 'к', 'ك': 'к', 'ل': 'л', 'م': 'м', 'ن': 'н', 'ه': 'х', 'و': 'у', 'ي': 'й', 'ة': 'т' };
  const LAT = { 'ب': 'b', 'ت': 't', 'ث': 'θ', 'ج': 'j', 'ح': 'ḥ', 'خ': 'χ', 'د': 'd', 'ذ': 'δ', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'š', 'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': 'ʿ', 'غ': 'γ', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ة': 't' };
  const HAMZA = 'ءأإؤئ', NAME = { a: 'фатха', i: 'касра', u: 'дамма' }, V = { a: 'а', i: 'и', u: 'у' };
  const HEADS = { 'الم': 1, 'المص': 1, 'الر': 1, 'المر': 1, 'كهيعص': 1, 'طه': 1, 'طسم': 1, 'طس': 1, 'يس': 1, 'ص': 1, 'حم': 1, 'عسق': 1, 'ق': 1, 'ن': 1 };
  const split = w => { const out = []; for (const m of w.matchAll(/([\u0621-\u063a\u0641-\u064a\u0671]|\u0640)([\u064b-\u065f\u0670\u06df-\u06e8\u06ea-\u06ed\u06dc]*)/g)) {
    const [raw, b, k] = m; if (b === '\u0640' && /[\u06e7\u06e8]/.test(k)) { out.push({ b: k.includes('\u06e7') ? 'ي' : 'ن', m: k.replace(/[\u06e7\u06e8]/, ''), raw }); } else if (b === '\u0640' && !k.includes('\u0654')) { const p = out.at(-1); if (p) { p.raw += raw; p.m += k; } } else out.push({ b: b === '\u0640' ? 'ء' : b === 'آ' ? 'ا' : b, m: b === 'آ' ? '\u0653' + k : k, raw }); } return out; };
  const READ = word => {
    const w = word.replace(/^[۞\s]+|[\s\u06d6-\u06db\u06de\u06e9]+$/g, ''), t = split(w), items = [], head = !/[\u064b-\u0650]/.test(w) && HEADS[t.map(x => x.b === 'ى' ? 'ي' : x.b).join('')];
    if (head) return { head: true, items: t.map(x => ({ c: x.b === 'ى' ? 'ي' : x.b, g: x.raw, k: 'head', long: x.m.includes('\u0653') ? 6 : x.b === 'ا' ? 0 : 2 })), syl: [] };
    let pv = ''; const next = k => t[k + 1];
    t.forEach((x, k) => {
      const { b, m } = x, y = next(k), v = m.includes('\u064e') ? 'a' : m.includes('\u0650') ? 'i' : m.includes('\u064f') ? 'u' : '', tan = m.includes('\u064b') ? 'a' : m.includes('\u064d') ? 'i' : m.includes('\u064c') ? 'u' : '';
      const sh = m.includes('\u0651'), sk = m.includes('\u0652'), dag = m.includes('\u0670'), mad = m.includes('\u0653'), sil = m.includes('\u06df');
      const o = { b, g: x.raw, v, tan, sh, sk, long: 0 }, before = items.at(-1); items.push(o);
      const stretch = (l, k2) => { o.k = k2 || 'long'; o.l = l; o.long = mad ? 4 : 2; pv = ''; if (mad && y && (y.m.includes('\u0651') || y.m.includes('\u0652')) && !HAMZA.includes(y.b)) o.long = 6; };
      const cons = c => { o.k = 'cons'; o.c = c; o.first = !k; if (v || tan) { pv = tan ? 't' + tan : v; if (dag || /[\u06e5\u06e6\u06e7]/.test(m)) { o.long = mad ? 4 : 2; if (mad && y && y.m.includes('\u0651')) o.long = 6; pv = ''; } } else { pv = ''; if (dag) { o.v = 'a'; o.long = 2; } else o.join = m.includes('\u06e2') ? 'm' : !sk && !sh && y && y.m.includes('\u0651') ? 'into' : !sk && !sh && y && c === 'ن' ? 'hide' : ''; } if (m.includes('\u06e6') && v === 'a') { o.v = 'i'; o.long = 0; o.extra = 'a'; } if (m.includes('\u06ea')) { o.v = 'a'; o.imala = 1; pv = 'a'; } };
      if (sil) { o.k = 'mute'; o.why = b === 'ا' ? 'alif' : 'waw'; return; }
      if (b === 'ٱ') { if (k) { o.k = 'mute'; o.why = 'wasl'; } else { o.k = 'wasl'; const third = t[y && y.m.includes('\u0651') ? 1 : 2]; o.l = y && y.b === 'ل' && (y.m.includes('\u0651') || !y.m || y.m.includes('\u0650') || (t[2] && y.m.includes('\u0652') && t.length > 3 && !/^ٱلْتَ/.test(w))) ? 'a' : third && third.m.includes('\u064f') && !/^ٱ(سْم|بْن|مْر|ثْن|مْشُ|قْضُ|ئْتُ|مْضُ)/.test(w) ? 'u' : 'i'; pv = o.l; if (y && 'ئؤ'.includes(y.b)) o.turn = 1; } return; }
      if (HAMZA.includes(b)) { o.seat = { 'أ': 'алифе', 'إ': 'алифе', 'ؤ': 'вав', 'ئ': 'йа' }[b]; return cons('ء'); }
      if (b === 'ا') { if (pv === 'ta') { o.k = 'mute'; o.why = 'tan'; pv = ''; return; } if (m.includes('\u06e0')) { o.k = 'mute'; o.why = 'ana'; return; } if (pv === 'a') return stretch('a'); if (before && before.long && before.v === 'a') { o.k = 'mute'; o.why = 'alif'; return; } o.k = k ? 'mute' : 'bare'; o.why = 'alif'; return; }
      const semi = b === 'و' ? 'u' : b === 'ي' || b === 'ى' ? 'i' : '';
      if (semi && !v && !tan && !sh && !sk) {
        if (b === 'ى' && pv === 'ta') { o.k = 'mute'; o.why = 'tan'; pv = ''; return; }
        if (dag || (b === 'ى' && pv === 'a')) return stretch('a', 'seat'); if (pv === semi) return stretch(semi);
        if (before && before.long && before.v === semi) { o.k = 'mute'; o.why = 'alif'; return; }
      }
      if (b === 'ل' && k && t[k - 1].b === 'ٱ' && !v && !sk && !sh && y && y.m.includes('\u0651')) { o.k = 'mute'; o.why = y.b === 'ل' ? 'lam2' : 'sun'; return; }
      if (b === 'ل' && k > 0 && !m && y && y.b === 'ل' && y.m.includes('\u0651')) { o.k = 'mute'; o.why = 'lam2'; return; }
      cons(b === 'ى' ? 'ي' : b);
    });
    // имя Аллаха: после «а» и «у» лям твёрдый
const all = /^[\u0621-\u0671]{0,3}لله(م)?$/.test(t.map(x => x.b).join('')) && !/^[وف]?ضلله/.test(t.map(x => x.b).join(''));
    // слоги
    const syl = []; let cur = null; const lead = [], put = (o, ru, x, kind) => { cur.ru.push({ t: ru, x }); void kind; };
    const start = i => { cur = { i: [...lead, i], ru: [], lat: '', long: 0 }; lead.length = 0; syl.push(cur); };
    items.forEach((o, i) => {
      const c = o.c, hard = 'حخصضطظعغقثذه'.includes(c || ' '), r = c === 'ء' ? '' : RU[c] || '', la = LAT[c] || '';
      if (o.k === 'mute' || o.k === 'bare') { cur ? cur.i.push(i) : lead.push(i); return; }
      if (o.k === 'wasl') { start(i); put(o, V[o.l]); cur.lat += o.l; return; }
      if (o.k === 'long' || o.k === 'seat') { if (!cur) start(i); else cur.i.push(i); put(o, V[o.l]); cur.long = o.long; return; }
      if (o.join === 'into' && cur) { cur.i.push(i); return; }
      const vow = o.v || o.tan;
      if (vow) {
        const dbl = o.sh && cur, heavy = all && c === 'ل' && o.sh && (!cur || !/i$/.test(cur.lat));
        if (dbl) { put(o, r === 'л' ? (heavy ? 'л' : 'ль') : r, hard); cur.lat += la; }
        start(i); const soft = c === 'ل' && !heavy ? { a: 'я', i: 'и', u: 'ю' }[vow] : V[vow];
        if (r) put(o, r, hard); put(o, o.imala ? 'э' : soft); cur.lat += la + vow; cur.heavy = heavy; if (all && c === 'ل' && o.sh && vow === 'a' && !o.long) { o.god = heavy ? 2 : 1; o.long = 2; }
        if (o.long) { put(o, V[vow]); cur.long = o.long; } if (o.tan) { put(o, 'н'); cur.lat += 'n'; }
        if (o.extra) { start(i); put(o, 'йа'); cur.lat += 'ya'; }
      } else { if (!cur) start(i); else cur.i.push(i); const z = o.join === 'm' ? 'м' : c === 'ء' ? '’' : c === 'ل' ? 'ль' : r; put(o, z, hard); cur.lat += o.join === 'm' ? 'n' : la; if (o.sh) { put(o, z, hard); cur.lat += la; } }
    });
    return { items, syl };
  };
  Object.assign(globalThis.window || globalThis, { READ, SAY: { V, NAME, RU } });
}
