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
  // pos: l = left %, b = bottom %, t = top %; s = rozmiar (vmin); a = animacja
  const ITEMS = [
    { id: 'flowers', e: '🌷', name: 'Tulipany', price: 15, pos: { l: 6, b: 3 }, s: 6, a: 'sway' },
    { id: 'tree', e: '🌳', name: 'Drzewo', price: 20, pos: { l: 88, b: 7 }, s: 11, a: 'sway' },
    { id: 'mushroom', e: '🍄', name: 'Muchomorek', price: 25, pos: { l: 22, b: 2 }, s: 6, a: 'bounce' },
    { id: 'sunflower', e: '🌻', name: 'Słonecznik', price: 30, pos: { l: 33, b: 4 }, s: 7, a: 'sway' },
    { id: 'balloon', e: '🎈', name: 'Balonik', price: 35, pos: { l: 10, t: 30 }, s: 7, a: 'float' },
    { id: 'dog', e: '🐕', name: 'Piesek', price: 40, pos: { b: 2 }, s: 8, a: 'walk' },
    { id: 'butterfly', e: '🦋', name: 'Motylek', price: 45, pos: { l: 70, t: 42 }, s: 6, a: 'flutter' },
    { id: 'cat', e: '🐈', name: 'Kotek', price: 45, pos: { l: 74, b: 3 }, s: 7, a: 'bounce' },
    { id: 'snowman', e: '⛄', name: 'Bałwanek', price: 50, pos: { l: 46, b: 2 }, s: 8, a: 'bounce' },
    { id: 'tent', e: '⛺', name: 'Namiot', price: 55, pos: { l: 58, b: 4 }, s: 9, a: '' },
    { id: 'house', e: '🏡', name: 'Domek', price: 60, pos: { l: 2, b: 8 }, s: 12, a: '' },
    { id: 'fountain', e: '⛲', name: 'Fontanna', price: 80, pos: { l: 50, b: 7 }, s: 10, a: 'shine' },
    { id: 'plane', e: '✈️', name: 'Samolot', price: 90, pos: { t: 14 }, s: 8, a: 'fly' },
    { id: 'rainbow', e: '🌈', name: 'Tęcza', price: 100, pos: { l: 2, t: 14 }, s: 18, a: 'float' },
    { id: 'sparkles', e: '✨', name: 'Magiczne iskierki', price: 110, special: 'sparkles' },
    { id: 'carousel', e: '🎠', name: 'Karuzela', price: 120, pos: { l: 36, b: 9 }, s: 11, a: 'bounce' },
    { id: 'ferris', e: '🎡', name: 'Diabelski młyn', price: 150, pos: { l: 79, b: 11 }, s: 15, a: '' },
    { id: 'diamond', e: '💎', name: 'Wielki diament', price: 150, pos: { l: 91, t: 38 }, s: 8, a: 'shine' },
    { id: 'train', e: '🚂', name: 'Ciuchcia', price: 180, pos: { b: 0 }, s: 9, a: 'train' },
    { id: 'volcano', e: '🌋', name: 'Wulkan', price: 180, pos: { l: 92, b: 15 }, s: 12, a: 'shine' },
    { id: 'stadium', e: '🏟️', name: 'Stadion', price: 200, pos: { l: 16, b: 10 }, s: 13, a: '' },
    { id: 'castle', e: '🏰', name: 'Zamek', price: 220, pos: { l: 62, b: 12 }, s: 17, a: 'shine' },
    { id: 'unicorn', e: '🦄', name: 'Jednorożec', price: 240, pos: { l: 27, b: 3 }, s: 10, a: 'gallop' },
    { id: 'dino', e: '🦖', name: 'Dinozaur', price: 260, pos: { b: 3 }, s: 11, a: 'walkback' },
    { id: 'ufo', e: '🛸', name: 'UFO', price: 280, pos: { l: 42, t: 11 }, s: 10, a: 'ufo' },
    { id: 'dragon', e: '🐉', name: 'Smok', price: 320, pos: { t: 24 }, s: 13, a: 'flyback' },
    { id: 'rocket', e: '🚀', name: 'Rakieta', price: 360, pos: { l: 95, b: 22 }, s: 9, a: 'rocket' },
    { id: 'crown', e: '👑', name: 'Korona króla', price: 500, special: 'crown' },
  ];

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

  return { levelInfo, level, AVATARS, ITEMS, BADGES, checkBadges };
})();
