// Generator zadań matematycznych dla klasy 1 (liczby do 10, czasem do 20)
window.QUIZ_DATA = window.QUIZ_DATA || {};
(function () {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // [emoji, dopełniacz l.mn. ("ile jest ...")]
  const THINGS = [
    ['🍎', 'jabłek'], ['⭐', 'gwiazdek'], ['⚽', 'piłek'], ['🦆', 'kaczek'], ['🐟', 'rybek'],
    ['🚗', 'samochodów'], ['🎈', 'balonów'], ['🌸', 'kwiatków'], ['❤️', 'serduszek'], ['🧸', 'misiów'],
    ['🍪', 'ciastek'], ['🦋', 'motyli'], ['🐞', 'biedronek'], ['🍓', 'truskawek'], ['🐣', 'kurczaczków'],
    ['💎', 'diamentów'], ['🐸', 'żabek'], ['🍩', 'pączków'],
  ];
  // odmiana: 1 / 2-4 / 5+
  const pl = (n, one, few, many) => (n === 1 ? one : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? few : many);
  const STORIES = [
    ['🐦', (a, b) => `Na drzewie ${pl(a, 'siedział', 'siedziały', 'siedziało')} ${a} ${pl(a, 'ptaszek', 'ptaszki', 'ptaszków')}. ${b} ${pl(b, 'odleciał', 'odleciały', 'odleciało')}. Ile ptaszków zostało?`],
    ['🎈', (a, b) => `Artur miał ${a} ${pl(a, 'balon', 'balony', 'balonów')}. ${b} ${pl(b, 'pękł', 'pękły', 'pękło')}. Ile balonów zostało?`],
    ['🍪', (a, b) => `Na talerzu ${pl(a, 'było', 'były', 'było')} ${a} ${pl(a, 'ciastko', 'ciastka', 'ciastek')}. Artur zjadł ${b}. Ile ciastek zostało?`],
    ['🐟', (a, b) => `W stawie ${pl(a, 'pływała', 'pływały', 'pływało')} ${a} ${pl(a, 'rybka', 'rybki', 'rybek')}. ${b} ${pl(b, 'schowała', 'schowały', 'schowało')} się pod liściem. Ile rybek widać?`],
    ['🍎', (a, b) => `Na jabłonce ${pl(a, 'wisiało', 'wisiały', 'wisiało')} ${a} ${pl(a, 'jabłko', 'jabłka', 'jabłek')}. ${b} ${pl(b, 'spadło', 'spadły', 'spadło')} na trawę. Ile jabłek zostało na drzewie?`],
    ['⚽', (a, b) => `W koszu ${pl(a, 'była', 'były', 'było')} ${a} ${pl(a, 'piłka', 'piłki', 'piłek')}. Trener zabrał ${b}. Ile piłek zostało w koszu?`],
  ];
  const ADD_STORIES = [
    ['🐱', (a, b) => `W koszyku ${pl(a, 'spał', 'spały', 'spało')} ${a} ${pl(a, 'kotek', 'kotki', 'kotków')}. ${pl(b, 'Przyszedł', 'Przyszły', 'Przyszło')} jeszcze ${b}. Ile jest kotków?`],
    ['🚗', (a, b) => `Na parkingu ${pl(a, 'stało', 'stały', 'stało')} ${a} ${pl(a, 'auto', 'auta', 'aut')}. ${pl(b, 'Przyjechało', 'Przyjechały', 'Przyjechało')} jeszcze ${b}. Ile jest aut?`],
    ['🦆', (a, b) => `Na stawie ${pl(a, 'pływała', 'pływały', 'pływało')} ${a} ${pl(a, 'kaczka', 'kaczki', 'kaczek')}. ${pl(b, 'Przypłynęła', 'Przypłynęły', 'Przypłynęło')} jeszcze ${b}. Ile jest kaczek?`],
    ['⭐', (a, b) => `Artur zdobył ${a} ${pl(a, 'gwiazdkę', 'gwiazdki', 'gwiazdek')} rano i ${b} wieczorem. Ile ma gwiazdek razem?`],
    ['💎', (a, b) => `Steve znalazł ${a} ${pl(a, 'diament', 'diamenty', 'diamentów')}, a potem jeszcze ${b}. Ile diamentów ma Steve?`],
  ];
  const NUM_WORDS = ['zero', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć',
    'jedenaście', 'dwanaście', 'trzynaście', 'czternaście', 'piętnaście', 'szesnaście', 'siedemnaście', 'osiemnaście', 'dziewiętnaście', 'dwadzieścia'];
  const HOUR_WORDS = ['dwunasta', 'pierwsza', 'druga', 'trzecia', 'czwarta', 'piąta', 'szósta', 'siódma', 'ósma', 'dziewiąta', 'dziesiąta', 'jedenasta', 'dwunasta'];

  function numOptions(correct, min = 0, max = 20) {
    const set = new Set([correct]);
    const deltas = [1, -1, 2, -2, 3, -3];
    let guard = 0;
    while (set.size < 3 && guard++ < 50) {
      const v = correct + pick(deltas);
      if (v >= min && v <= max) set.add(v);
    }
    return [...set].map((v) => ({ text: String(v), say: NUM_WORDS[v] || String(v), correct: v === correct }));
  }

  const pics = (emoji, n, cls = '') => `<div class="pics ${cls}">${Array.from({ length: n }, () => `<span>${emoji}</span>`).join('')}</div>`;

  function dice(n) {
    const pos = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }[n];
    return `<div class="dice">${Array.from({ length: 9 }, (_, i) => `<i class="${pos.includes(i + 1) ? 'on' : ''}"></i>`).join('')}</div>`;
  }

  function clock(h) {
    const ticks = Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      const x = 50 + Math.sin(a) * 38, y = 50 - Math.cos(a) * 38;
      return `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10" font-weight="800" fill="#4c1d95">${i === 0 ? 12 : i}</text>`;
    }).join('');
    const ha = ((h % 12) * 30 * Math.PI) / 180;
    const hx = 50 + Math.sin(ha) * 22, hy = 50 - Math.cos(ha) * 22;
    return `<svg class="clock" viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#7c3aed" stroke-width="5"/>${ticks}
      <line x1="50" y1="50" x2="50" y2="17" stroke="#ec4899" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="50" y1="50" x2="${hx}" y2="${hy}" stroke="#1e1b4b" stroke-width="5.5" stroke-linecap="round"/>
      <circle cx="50" cy="50" r="4" fill="#1e1b4b"/></svg>`;
  }

  const SHAPES = {
    'koło': '<circle cx="50" cy="50" r="40" fill="#f472b6"/>',
    'kwadrat': '<rect x="12" y="12" width="76" height="76" rx="4" fill="#60a5fa"/>',
    'trójkąt': '<polygon points="50,8 92,88 8,88" fill="#facc15"/>',
    'prostokąt': '<rect x="4" y="25" width="92" height="50" rx="4" fill="#34d399"/>',
    'gwiazda': '<polygon points="50,5 61,38 95,38 67,58 78,92 50,72 22,92 33,58 5,38 39,38" fill="#fb923c"/>',
    'serce': '<path d="M50 88 C10 60 5 35 25 20 C38 11 48 20 50 28 C52 20 62 11 75 20 C95 35 90 60 50 88Z" fill="#ef4444"/>',
  };
  const SHAPE_ACC = { 'koło': 'koło', 'kwadrat': 'kwadrat', 'trójkąt': 'trójkąt', 'prostokąt': 'prostokąt', 'gwiazda': 'gwiazdę', 'serce': 'serce' };
  const shapeSvg = (name) => `<svg class="shape" viewBox="0 0 100 100">${SHAPES[name]}</svg>`;

  const gens = {
    count() {
      const [e, gen] = pick(THINGS); const n = rnd(2, 10);
      return { visual: pics(e, n, 'big'), q: `Ile jest ${gen}?`, options: numOptions(n, 1, 12) };
    },
    addPics() {
      const [e] = pick(THINGS); const a = rnd(1, 5), b = rnd(1, 5);
      return { visual: `<div class="eq">${pics(e, a)}<b>+</b>${pics(e, b)}</div>`, q: 'Ile jest razem?', options: numOptions(a + b, 1, 12) };
    },
    add() {
      const a = rnd(1, 9), b = rnd(1, 10 - a);
      return { visual: `<div class="bignum">${a} + ${b} = ?</div>`, q: `Ile to jest ${a} + ${b}?`, say: `Ile to jest ${NUM_WORDS[a]} dodać ${NUM_WORDS[b]}?`, options: numOptions(a + b, 0, 20) };
    },
    add20() {
      const a = rnd(10, 15), b = rnd(1, 19 - a);
      return { visual: `<div class="bignum">${a} + ${b} = ?</div>`, q: `Ile to jest ${a} + ${b}?`, say: `Ile to jest ${NUM_WORDS[a]} dodać ${NUM_WORDS[b]}?`, options: numOptions(a + b, 0, 20) };
    },
    sub() {
      const a = rnd(2, 10), b = rnd(1, a - 1);
      return { visual: `<div class="bignum">${a} − ${b} = ?</div>`, q: `Ile to jest ${a} − ${b}?`, say: `Ile to jest ${NUM_WORDS[a]} odjąć ${NUM_WORDS[b]}?`, options: numOptions(a - b, 0, 20) };
    },
    subStory() {
      const [e, t] = pick(STORIES); const a = rnd(3, 8), b = rnd(1, a - 1);
      const items = Array.from({ length: a }, (_, i) => (i >= a - b ? `<span class="gone"><i>${e}</i></span>` : `<span>${e}</span>`)).join('');
      return { visual: `<div class="pics">${items}</div>`, q: t(a, b), options: numOptions(a - b, 0, 12) };
    },
    addStory() {
      const [e, t] = pick(ADD_STORIES); const a = rnd(2, 4), b = rnd(2, 4);
      return { visual: `<div class="eq">${pics(e, a)}<b>+</b>${pics(e, b)}</div>`, q: t(a, b), options: numOptions(a + b, 1, 12) };
    },
    compare() {
      const bigger = Math.random() < 0.6;
      const set = new Set(); while (set.size < 3) set.add(rnd(1, 20));
      const vals = [...set]; const target = bigger ? Math.max(...vals) : Math.min(...vals);
      return { visual: '<div class="bigemoji">⚖️</div>', q: bigger ? 'Która liczba jest największa?' : 'Która liczba jest najmniejsza?',
        options: vals.map((v) => ({ text: String(v), say: NUM_WORDS[v], correct: v === target })) };
    },
    nextNum() {
      const after = Math.random() < 0.6; const n = rnd(1, 19);
      const ans = after ? n + 1 : n - 1;
      return { visual: `<div class="bignum">${after ? `${n} ➜ ?` : `? ➜ ${n}`}</div>`, q: after ? `Jaka liczba jest zaraz po ${n}?` : `Jaka liczba jest tuż przed ${n}?`,
        say: after ? `Jaka liczba jest zaraz po ${NUM_WORDS[n]}?` : `Jaka liczba jest tuż przed ${NUM_WORDS[n]}?`, options: numOptions(ans, 0, 20) };
    },
    sequence() {
      const type = pick(['+1', '+1', '+2', '-1', '+10']);
      let seq, ans;
      if (type === '+10') { const s = rnd(1, 5) * 10; seq = [s, s + 10, s + 20]; ans = s + 30; return { visual: `<div class="bignum">${seq.join(', ')}, ?</div>`, q: 'Jaka liczba będzie następna?', options: [ans, ans + 10, ans - 5].map((v) => ({ text: String(v), correct: v === ans })) }; }
      if (type === '+2') { const s = rnd(0, 6) * 2 + (Math.random() < 0.5 ? 0 : 1); seq = [s, s + 2, s + 4]; ans = s + 6; }
      else if (type === '-1') { const s = rnd(5, 15); seq = [s, s - 1, s - 2]; ans = s - 3; }
      else { const s = rnd(1, 14); seq = [s, s + 1, s + 2]; ans = s + 3; }
      return { visual: `<div class="bignum">${seq.join(', ')}, ?</div>`, q: 'Jaka liczba będzie następna?', options: numOptions(ans, 0, 20) };
    },
    more() {
      const [e, gen] = pick(THINGS); const fewer = Math.random() < 0.35;
      const set = new Set(); while (set.size < 3) set.add(rnd(1, 8));
      const vals = [...set]; const target = fewer ? Math.min(...vals) : Math.max(...vals);
      return { visual: `<div class="bigemoji">${e}</div>`, q: fewer ? `Gdzie jest najmniej ${gen}?` : `Gdzie jest najwięcej ${gen}?`,
        options: vals.map((v) => ({ html: pics(e, v, 'small'), say: '', correct: v === target })) };
    },
    shape() {
      const names = Object.keys(SHAPES); const target = pick(names);
      const others = names.filter((n) => n !== target && !(target === 'kwadrat' && n === 'prostokąt') && !(target === 'prostokąt' && n === 'kwadrat'));
      const opts = [target, ...others.sort(() => Math.random() - 0.5).slice(0, 2)];
      return { visual: '<div class="bigemoji">📐</div>', q: `Pokaż ${SHAPE_ACC[target]}.`, options: opts.map((n) => ({ html: shapeSvg(n), say: '', correct: n === target })) };
    },
    corners() {
      const [name, n] = pick([['trójkąt', 3], ['kwadrat', 4], ['prostokąt', 4]]);
      return { visual: shapeSvg(name).replace('class="shape"', 'class="shape big"'), q: `Ile rogów ma ${name}?`, options: numOptions(n, 2, 8) };
    },
    dice1() {
      const n = rnd(1, 6);
      return { visual: `<div class="dicerow">${dice(n)}</div>`, q: 'Ile oczek jest na kostce?', options: numOptions(n, 1, 8) };
    },
    dice2() {
      const a = rnd(1, 6), b = rnd(1, 4);
      return { visual: `<div class="dicerow">${dice(a)}${dice(b)}</div>`, q: 'Ile oczek jest razem na obu kostkach?', options: numOptions(a + b, 1, 12) };
    },
    clock() {
      const h = rnd(1, 12);
      const set = new Set([h]); while (set.size < 3) set.add(rnd(1, 12));
      return { visual: clock(h), q: 'Która jest godzina?', options: [...set].map((v) => ({ text: `${v}:00`, say: `${HOUR_WORDS[v]}`, correct: v === h })) };
    },
    missing() {
      const a = rnd(1, 6), b = rnd(1, 4);
      return { visual: `<div class="bignum">${a} + ? = ${a + b}</div>`, q: 'Jakiej liczby brakuje?', say: `${NUM_WORDS[a]} dodać ile, równa się ${NUM_WORDS[a + b]}?`, options: numOptions(b, 0, 10) };
    },
    doubles() {
      const a = rnd(1, 5); const [e] = pick(THINGS);
      return { visual: `<div class="eq">${pics(e, a)}<b>+</b>${pics(e, a)}</div>`, q: `Ile to jest ${a} + ${a}?`, say: `Ile to jest ${NUM_WORDS[a]} dodać ${NUM_WORDS[a]}?`, options: numOptions(a + a, 0, 12) };
    },
  };

  // Wagi - łatwiejsze zadania częściej
  const WEIGHTS = { count: 10, addPics: 10, add: 10, add20: 3, sub: 8, subStory: 8, addStory: 7, compare: 6, nextNum: 7, sequence: 5, more: 7, shape: 6, corners: 3, dice1: 5, dice2: 5, clock: 3, missing: 3, doubles: 5 };

  window.QUIZ_DATA.mathRound = function (n) {
    const keys = Object.keys(WEIGHTS);
    const total = keys.reduce((s, k) => s + WEIGHTS[k], 0);
    const out = []; const used = {};
    while (out.length < n) {
      let r = Math.random() * total, key = keys[0];
      for (const k of keys) { r -= WEIGHTS[k]; if (r <= 0) { key = k; break; } }
      if ((used[key] || 0) >= 2) continue;
      used[key] = (used[key] || 0) + 1;
      out.push(gens[key]());
    }
    return out;
  };
})();
