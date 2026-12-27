// Что нужно знать, чтобы прочитать слово. Общий файл для игры и для сборки.
// NEEDS(слово) возвращает список букв и признаков или null, если в слове есть редкий знак.
{
  const LET = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي', MARK = { '\u064e': 'a', '\u0650': 'i', '\u064f': 'u', '\u0652': 'sk', '\u064b': 'tan', '\u064c': 'tan', '\u064d': 'tan', '\u0651': 'sh', '\u0670': 'sig', '\u0653': 'sig', '\u06e5': 'sig', '\u06e6': 'sig', '\u0654': 'sig' };
  const NEEDS = w => {
    const t = w.replace(/\u0640([\u064b-\u0651]*)\u0654/g, 'ء$1').replace(/\u0640/g, ''), c = [...t.matchAll(/([\u0621-\u063a\u0641-\u064a\u0671])([^\u0621-\u063a\u0641-\u064a\u0671]*)/g)].map(m => [m[1], m[2]]), out = new Set();
    if (!c.length || c.map(x => x[0] + x[1]).join('') !== t) return null;
    for (let i = 0; i < c.length; i++) {
      const [l, m] = c[i], p = c[i - 1], n = c[i + 1];
      for (const x of m) { if (!MARK[x]) return null; out.add(MARK[x]); }
      if (i === 0 && m.includes('\u0651')) return null;
      if (l === 'أ') out.add('ha'); else if (l === 'إ') out.add('hi'); else if ('ءآؤئةى'.includes(l)) out.add('sig');
      else if (l === 'ٱ') out.add(n && n[0] === 'ل' ? 'al' : 'sig'); else if (LET.includes(l)) out.add(l); else return null;
      if (/[\u064b-\u0650\u0652]/.test(m) || 'ٱآ'.includes(l)) continue;
      // буква без огласовки: долгая гласная, опора танвина, немой лям артикля
      if (l === 'ا' && p && p[1].includes('\u064b')) out.add('tan'); else if (l === 'ا' && p && p[1].includes('\u064e')) out.add('long');
      else if (l === 'و' && !m && p && p[1].includes('\u064f')) out.add('long'); else if (l === 'ي' && !m && p && p[1].includes('\u0650')) out.add('long');
      else if (l === 'ل' && p && p[0] === 'ٱ' && n && n[1].includes('\u0651')) out.add('al');
      else if ('ىو'.includes(l) && m.includes('\u0670')) continue; else if (l === 'ى' && p) continue; else return null;
    }
    return [...out];
  };
  const G = [4, 3, 4, 4, 4, 4, 5];
  // порядок, в котором вводятся новые элементы: после первых четырёх букв сразу идут три огласовки
  const ORDER = []; let at = 0; G.forEach((n, g) => { for (let i = 0; i < n; i++, at++) ORDER.push(['l' + at, [LET[at]]]); if (!g) ORDER.push(['r1', ['a', 'ha']], ['r2', ['i', 'hi']], ['r3', ['u']]); if (g === 3) ORDER.push(['r4', ['sk']]); });
  ORDER.push(['r5', ['long']], ['r6', ['tan']], ['r7', ['sh']], ['r8', ['al']], ['r9', ['sig']]);
  Object.assign(globalThis.window || globalThis, { NEEDS, ORDER });
}
