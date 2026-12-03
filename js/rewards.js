// Nagrody: poziomy, postacie, odznaki, przedmioty do krainy
window.REWARDS = (function () {
  // --- Poziomy (XP = wszystkie zdobyte gwiazdki, nie maleje przy zakupach) ---
  const TITLES = ['Mały Odkrywca', 'Ciekawski Zwiadowca', 'Bystry Poszukiwacz', 'Młody Mędrzec', 'Mistrz Zagadek',
    'Rycerz Wiedzy', 'Czarodziej Liczb', 'Kapitan Quizów', 'Smoczy Mędrzec', 'Legenda Krainy'];
  const xpFor = (lvl) => 15 * lvl * (lvl - 1); // L1:0, L2:30, L3:90, L4:180, L5:300 ...
  function level(xp) { let l = 1; while (xp >= xpFor(l + 1)) l++; return l; }
  function levelInfo(xp) {
    const l = level(xp), cur = xpFor(l), next = xpFor(l + 1);
    const title = l <= TITLES.length ? TITLES[l - 1] : `${TITLES[TITLES.length - 1]} ★${l - TITLES.length}`;
    return { level: l, title, progress: (xp - cur) / (next - cur), toNext: next - xp };
  }

  // --- Postacie (odblokowywane poziomem) ---
  const AVATARS = [
    ['🦁', 1], ['🐯', 1], ['🦊', 1], ['🐼', 1], ['🐶', 1], ['🐸', 2], ['🐵', 2], ['🐧', 3], ['🦖', 3],
    ['🐲', 4], ['🦈', 4], ['🤖', 5], ['🦸‍♂️', 6], ['🧙‍♂️', 7], ['👨‍🚀', 8], ['🦄', 9], ['🐙', 10], ['👾', 10],
  ];

  // --- Przedmioty do krainy ---
  // Każda rzecz ma stałe miejsce na scenie krainy (16:10).
  // pos: l = środek w % szerokości, b = dół w % wysokości; s = rozmiar w % szerokości sceny; a = animacja
  // Rzeczy, które się poruszają, nie mają pos.l – zamiast tego site = miejsce placu budowy.
  // Strefy: niebo, Zamkowe Wzgórze, Wioska (środek-lewo), Wesołe Miasteczko (środek-prawo), Łąka (przód-lewo), tory.
  const ITEMS = [
    { id: 'flowers', e: '🌷', name: 'Tulipany', price: 15, pos: { l: 5, b: 9 }, s: 4.2, a: 'sway' },
    { id: 'tree', e: '🌳', name: 'Drzewo', price: 20, pos: { l: 21, b: 37 }, s: 7.5, a: 'sway' },
    { id: 'mushroom', e: '🍄', name: 'Muchomorek', price: 25, pos: { l: 13, b: 3 }, s: 4.2, a: 'bounce' },
    { id: 'sunflower', e: '🌻', name: 'Słonecznik', price: 30, pos: { l: 20, b: 11 }, s: 5, a: 'sway' },
    { id: 'balloon', e: '🎈', name: 'Balonik', price: 35, pos: { l: 8, b: 74 }, s: 5, a: 'float' },
    { id: 'dog', e: '🐕', name: 'Piesek', price: 40, pos: { b: 16 }, site: { l: 40, b: 17 }, s: 4.5, a: 'trot' },
    { id: 'butterfly', e: '🦋', name: 'Motylek', price: 45, pos: { l: 27, b: 20 }, s: 3.5, a: 'flutter' },
    { id: 'cat', e: '🐈', name: 'Kotek', price: 45, pos: { l: 37, b: 10 }, s: 5, a: 'bounce' },
    { id: 'snowman', e: '⛄', name: 'Bałwanek', price: 50, pos: { l: 29, b: 2 }, s: 6, a: 'bounce' },
    { id: 'tent', e: '⛺', name: 'Namiot', price: 55, pos: { l: 31, b: 35 }, s: 6.5, a: '' },
    { id: 'house', e: '🏡', name: 'Domek', price: 60, pos: { l: 9, b: 33 }, s: 10, a: '' },
    { id: 'fountain', e: '⛲', name: 'Fontanna', price: 80, pos: { l: 42, b: 30 }, s: 7, a: 'shine' },
    { id: 'plane', e: '✈️', name: 'Samolot', price: 90, pos: { b: 88 }, site: { l: 30, b: 84 }, s: 5, a: 'fly' },
    { id: 'rainbow', e: '🌈', name: 'Tęcza', price: 100, pos: { l: 22, b: 55 }, s: 16, a: 'float' },
    { id: 'sparkles', e: '✨', name: 'Magiczne iskierki', price: 110, special: 'sparkles', pos: { l: 44, b: 80 }, s: 4.5, a: 'shine' },
    { id: 'carousel', e: '🎠', name: 'Karuzela', price: 120, pos: { l: 59, b: 31 }, s: 8, a: 'bounce' },
    { id: 'ferris', e: '🎡', name: 'Diabelski młyn', price: 150, pos: { l: 75, b: 32 }, s: 11, a: 'spinslow' },
    { id: 'diamond', e: '💎', name: 'Wielki diament', price: 150, pos: { l: 95, b: 50 }, s: 4, a: 'shine' },
    { id: 'train', e: '🚂', name: 'Ciuchcia', price: 180, pos: { b: 22.5 }, site: { l: 62, b: 22.5 }, s: 4.2, a: 'train' },
    { id: 'volcano', e: '🌋', name: 'Wulkan', price: 180, pos: { l: 87, b: 50 }, s: 9, a: 'shine' },
    { id: 'stadium', e: '🏟️', name: 'Stadion', price: 200, pos: { l: 91, b: 29 }, s: 8.5, a: '' },
    { id: 'castle', e: '🏰', name: 'Zamek', price: 220, pos: { l: 58, b: 51 }, s: 11, a: 'shine' },
    { id: 'unicorn', e: '🦄', name: 'Jednorożec', price: 240, pos: { l: 46, b: 4 }, s: 6.5, a: 'gallop' },
    { id: 'dino', e: '🦖', name: 'Dinozaur', price: 260, pos: { b: 40 }, site: { l: 49, b: 41 }, s: 6.5, a: 'walkback' },
    { id: 'ufo', e: '🛸', name: 'UFO', price: 280, pos: { l: 78, b: 80 }, s: 6, a: 'ufo' },
    { id: 'dragon', e: '🐉', name: 'Smok', price: 320, pos: { b: 68 }, site: { l: 63, b: 72 }, s: 8, a: 'flyback' },
    { id: 'rocket', e: '🚀', name: 'Rakieta', price: 360, pos: { l: 69, b: 51 }, s: 5.5, a: 'rocket' },
    { id: 'crown', e: '👑', name: 'Korona króla', price: 500, special: 'crown', pos: { l: 58, b: 70.5 }, s: 4.5, a: 'shine' },
  ];

  // Etapy rozwoju krainy (liczba zbudowanych rzeczy)
  const STAGES = [[0, 'Pusta łąka'], [3, 'Mała osada'], [7, 'Wioska'], [12, 'Miasteczko'], [18, 'Bajkowa kraina'], [24, 'Cudowna Kraina'], [ITEMS.length, 'Najcudowniejsza Kraina Świata']];
  function stage(n) { let i = 0; while (i + 1 < STAGES.length && n >= STAGES[i + 1][0]) i++; return i; }

  // --- Odznaki ---
  const CAT_MEDALS = { minecraft: ['⛏️', 'Górnik'], math: ['🔢', 'Matematyk'], flags: ['🚩', 'Podróżnik'], football: ['⚽', 'Piłkarz'] };
  const cat = (p, id) => p.cats[id] || { played: 0, correct: 0, perfect: 0 };
  const BADGES = [
    { id: 'first', e: '🎉', name: 'Pierwszy quiz', desc: 'Zagraj w pierwszy quiz', ok: (p) => p.quizzes >= 1 },
    { id: 'q5', e: '📚', name: 'Pilny uczeń', desc: 'Zagraj 5 quizów', ok: (p) => p.quizzes >= 5 },
    { id: 'q20', e: '🎓', name: 'Zapalony gracz', desc: 'Zagraj 20 quizów', ok: (p) => p.quizzes >= 20 },
    { id: 'q50', e: '🧠', name: 'Wielki mózg', desc: 'Zagraj 50 quizów', ok: (p) => p.quizzes >= 50 },
    { id: 'perfect1', e: '💯', name: 'Bez błędu!', desc: 'Odpowiedz dobrze na wszystkie pytania', ok: (p) => p.perfect >= 1 },
    { id: 'perfect5', e: '🌟', name: 'Gwiazda', desc: '5 razy bez ani jednego błędu', ok: (p) => p.perfect >= 5 },
    { id: 'perfect15', e: '🌠', name: 'Superstar', desc: '15 razy bez błędu', ok: (p) => p.perfect >= 15 },
    { id: 'streak5', e: '🔥', name: 'Ogień!', desc: '5 dobrych odpowiedzi z rzędu', ok: (p) => p.bestStreak >= 5 },
    { id: 'streak10', e: '☄️', name: 'Kometa', desc: '10 dobrych odpowiedzi z rzędu', ok: (p) => p.bestStreak >= 10 },
    { id: 'streak25', e: '🌋', name: 'Wulkan wiedzy', desc: '25 dobrych odpowiedzi z rzędu', ok: (p) => p.bestStreak >= 25 },
    { id: 'c50', e: '🎯', name: 'Celne oko', desc: '50 dobrych odpowiedzi', ok: (p) => p.totalCorrect >= 50 },
    { id: 'c200', e: '🏹', name: 'Łucznik', desc: '200 dobrych odpowiedzi', ok: (p) => p.totalCorrect >= 200 },
    { id: 'c500', e: '🚀', name: 'Rakieta', desc: '500 dobrych odpowiedzi', ok: (p) => p.totalCorrect >= 500 },
    { id: 'explorer', e: '🗺️', name: 'Odkrywca', desc: 'Zagraj w każdą kategorię', ok: (p) => ['minecraft', 'math', 'flags', 'football'].every((c) => cat(p, c).played > 0) },
    ...Object.entries(CAT_MEDALS).flatMap(([id, [e, who]]) => [
      { id: `${id}_b`, e, tier: 'bronze', name: `${who} – brąz`, desc: `15 dobrych odpowiedzi w tej kategorii`, ok: (p) => cat(p, id).correct >= 15, cat: id },
      { id: `${id}_s`, e, tier: 'silver', name: `${who} – srebro`, desc: `50 dobrych odpowiedzi w tej kategorii`, ok: (p) => cat(p, id).correct >= 50, cat: id },
      { id: `${id}_g`, e, tier: 'gold', name: `${who} – złoto`, desc: `120 dobrych odpowiedzi w tej kategorii`, ok: (p) => cat(p, id).correct >= 120, cat: id },
    ]),
    { id: 'rescue1', e: '🐰', name: 'Ratownik', desc: 'Uratuj pierwsze zwierzątko', ok: (p) => p.story && p.story.rescued.length >= 1 },
    { id: 'rescue5', e: '🦸', name: 'Bohater', desc: 'Uratuj 5 zwierzątek', ok: (p) => p.story && p.story.rescued.length >= 5 },
    { id: 'rescue10', e: '🏅', name: 'Superbohater', desc: 'Uratuj 10 zwierzątek', ok: (p) => p.story && p.story.rescued.length >= 10 },
    { id: 'rescue16', e: '🌈', name: 'Przyjaciel zwierząt', desc: 'Uratuj wszystkie 16 zwierzątek', ok: (p) => p.story && p.story.rescued.length >= 16 },
    { id: 'day3', e: '📅', name: 'Trzy dni', desc: 'Graj 3 dni z rzędu', ok: (p) => p.dayStreak >= 3 },
    { id: 'day7', e: '🗓️', name: 'Cały tydzień', desc: 'Graj 7 dni z rzędu', ok: (p) => p.dayStreak >= 7 },
    { id: 'shop1', e: '🛍️', name: 'Pierwszy zakup', desc: 'Kup coś do krainy', ok: (p) => p.owned.length >= 1 },
    { id: 'shop6', e: '🏗️', name: 'Budowniczy', desc: 'Kup 6 rzeczy do krainy', ok: (p) => p.owned.length >= 6 },
    { id: 'shop15', e: '🏙️', name: 'Architekt', desc: 'Kup 15 rzeczy do krainy', ok: (p) => p.owned.length >= 15 },
    { id: 'shopall', e: '👑', name: 'Król krainy', desc: 'Kup wszystko w sklepiku', ok: (p) => p.owned.length >= ITEMS.length },
    { id: 'lvl5', e: '⭐', name: 'Poziom 5', desc: 'Zdobądź 5. poziom', ok: (p) => level(p.xp) >= 5 },
    { id: 'lvl10', e: '🏅', name: 'Poziom 10', desc: 'Zdobądź 10. poziom', ok: (p) => level(p.xp) >= 10 },
  ];

  function checkBadges(p) {
    const fresh = [];
    BADGES.forEach((b) => { if (!p.badges[b.id] && b.ok(p)) { p.badges[b.id] = Date.now(); fresh.push(b); } });
    return fresh;
  }

  return { levelInfo, level, AVATARS, ITEMS, STAGES, stage, BADGES, checkBadges };
})();
