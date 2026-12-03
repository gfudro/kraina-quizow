// Kraina Quizów - główna logika
(function () {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[rnd(a.length)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const today = () => new Date().toLocaleDateString('sv-SE');
  const D = window.QUIZ_DATA, R = window.REWARDS;

  // ---------- Zapis lokalny ----------
  const KEY = 'kraina-quizow-v1';
  function newProfile(name, avatar) {
    return { name, avatar, stars: 0, xp: 0, quizzes: 0, perfect: 0, totalCorrect: 0, totalAnswered: 0, bestStreak: 0,
      cats: {}, badges: {}, owned: [], seen: {}, story: newStory(), dayStreak: 0, lastDay: null, created: Date.now() };
  }
  function newStory() { return { intro: false, chapter: 1, keys: {}, announced: false, rescued: [], pendingRescue: false }; }
  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
  if (!state || !state.profiles) {
    state = { profiles: { artur: newProfile('Artur', '🦁') }, current: 'artur', settings: { voice: true, sound: true, rate: 0.95, perRound: 10 } };
  }
  Object.values(state.profiles).forEach((p) => { if (!p.story) p.story = newStory(); });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  const P = () => state.profiles[state.current];
  window.APP = { get settings() { return state.settings; } };
  save();

  // ---------- Kategorie ----------
  const CATS = [
    { id: 'minecraft', name: 'Minecraft', sub: 'Świat z klocków', e: '⛏️', deco: ['🟩', '💎', '🧟', '🪵'], land: 'Kraina Klocków', gen: 'Krainy Klocków', cls: 'mc', make: (n) => fixedRound('minecraft', n) },
    { id: 'math', name: 'Matematyka', sub: 'Liczę jak mistrz', e: '🔢', deco: ['➕', '🍎', '🎲', '➖'], land: 'Kraina Liczb', gen: 'Krainy Liczb', cls: 'math', make: (n) => D.mathRound(n) },
    { id: 'flags', name: 'Flagi świata', sub: 'Podróż dookoła świata', e: '🌍', deco: ['🇵🇱', '🇧🇷', '🇯🇵', '🇨🇦'], land: 'Kraina Flag', gen: 'Krainy Flag', cls: 'flags', make: (n) => flagsRound(n) },
    { id: 'football', name: 'Piłka nożna', sub: 'Gol! Gol! Gol!', e: '⚽', deco: ['🥅', '🏆', '🧤', '👟'], land: 'Kraina Piłki', gen: 'Krainy Piłki', cls: 'ball', make: (n) => fixedRound('football', n) },
  ];
  const catById = (id) => CATS.find((c) => c.id === id);

  // Pytania stałe - najpierw te, których jeszcze nie było
  function fixedRound(id, n) {
    const pool = D[id], p = P();
    let seen = p.seen[id] || [];
    let avail = pool.map((_, i) => i).filter((i) => !seen.includes(i));
    if (avail.length < n) { seen = []; avail = pool.map((_, i) => i); }
    const chosen = shuffle(avail).slice(0, n);
    p.seen[id] = [...seen, ...chosen];
    return chosen.map((i) => {
      const [e, q, ok, w1, w2] = pool[i];
      return { visual: `<div class="bigemoji">${e}</div>`, q, options: [{ text: ok, correct: true }, { text: w1 }, { text: w2 }] };
    });
  }

  // Flagi
  const FLAG = (code) => `https://flagcdn.com/${code}.svg`;
  const flagImg = (code, cls = '') => `<img class="flag ${cls}" src="${FLAG(code)}" alt="" draggable="false">`;
  const country = (code) => D.countries.find((c) => c[0] === code);
  function similar(code) {
    const s = new Set([code]);
    D.flagGroups.forEach((g) => { if (g.includes(code)) g.forEach((x) => s.add(x)); });
    (D.flagHintExclude[code] || []).forEach((x) => s.add(x));
    return s;
  }
  function distractors(code, k = 2) {
    const bad = similar(code), out = [];
    let guard = 0;
    while (out.length < k && guard++ < 200) {
      const tier = Math.random() < 0.75 ? 1 : 2;
      const c = pick(D.countries.filter((x) => x[3] === tier));
      if (bad.has(c[0])) continue;
      out.push(c); similar(c[0]).forEach((x) => bad.add(x));
    }
    return out;
  }
  function flagsRound(n) {
    const p = P(); const used = new Set(); const out = [];
    const hintsSeen = p.seen.flagHints || [];
    let hintAvail = D.flagHints.map((_, i) => i).filter((i) => !hintsSeen.includes(i));
    if (hintAvail.length < 3) hintAvail = D.flagHints.map((_, i) => i), p.seen.flagHints = [];
    hintAvail = shuffle(hintAvail);
    const pickCountry = () => {
      let c, guard = 0;
      do { const tier = Math.random() < 0.75 ? 1 : 2; c = pick(D.countries.filter((x) => x[3] === tier)); } while (used.has(c[0]) && guard++ < 100);
      used.add(c[0]); return c;
    };
    for (let i = 0; i < n; i++) {
      const r = Math.random();
      if (r < 0.22 && hintAvail.length) {
        const hi = hintAvail.pop(); const [code, q, e] = D.flagHints[hi];
        if (used.has(code)) { i--; continue; }
        used.add(code); p.seen.flagHints = [...(p.seen.flagHints || []), hi];
        out.push({ visual: `<div class="bigemoji">${e}</div>`, q, kind: 'flag',
          options: [code, ...distractors(code).map((c) => c[0])].map((c, j) => ({ html: flagImg(c), say: '', correct: j === 0, name: country(c)[1] })) });
      } else if (r < 0.62) {
        const c = pickCountry();
        out.push({ visual: flagImg(c[0], 'big'), q: 'Czyja to flaga?',
          options: [c, ...distractors(c[0])].map((x, j) => ({ text: x[1], correct: j === 0 })) });
      } else {
        const c = pickCountry();
        out.push({ visual: `<div class="bigemoji">🌍</div>`, q: `Gdzie jest flaga ${c[2]}?`, kind: 'flag',
          options: [c, ...distractors(c[0])].map((x, j) => ({ html: flagImg(x[0]), say: '', correct: j === 0, name: x[1] })) });
      }
    }
    // wczytaj obrazki zawczasu
    out.forEach((q) => (q.visual + q.options.map((o) => o.html || '').join('')).replace(/src="([^"]+)"/g, (_, u) => { new Image().src = u; }));
    return out;
  }

  // ---------- Ekrany ----------
  let currentScreen = null;
  function show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === `screen-${id}`));
    currentScreen = id;
    document.body.dataset.screen = id;
    window.scrollTo(0, 0);
  }

  // ---------- Modal (kolejka) ----------
  const modalQueue = []; let modalOpen = false;
  function modal(html, bind) {
    return new Promise((resolve) => { modalQueue.push({ html, bind, resolve }); if (!modalOpen) nextModal(); });
  }
  function nextModal() {
    const m = modalQueue.shift();
    if (!m) { modalOpen = false; $('#modal').classList.add('hidden'); return; }
    modalOpen = true;
    $('#modalbox').innerHTML = m.html;
    $('#modal').classList.remove('hidden');
    $('#modalbox').classList.remove('pop'); void $('#modalbox').offsetWidth; $('#modalbox').classList.add('pop');
    const close = (val) => { FX.play('tap'); m.resolve(val); nextModal(); };
    $$('#modalbox [data-close]').forEach((b) => b.addEventListener('click', () => close(b.dataset.close)));
    if (m.bind) m.bind($('#modalbox'), close);
  }

  // ---------- Profil ----------
  function renderProfiles() {
    $('#profile-list').innerHTML = Object.entries(state.profiles).map(([id, p]) => {
      const li = R.levelInfo(p.xp);
      return `<button class="profile" data-id="${id}"><span class="avatar huge">${p.avatar}${p.owned.includes('crown') ? '<i class="crown">👑</i>' : ''}</span>
        <b>${esc(p.name)}</b><small>Poziom ${li.level} · ${li.title}</small><span class="play">Graj! ▶</span></button>`;
    }).join('');
    $$('#profile-list .profile').forEach((b) => b.addEventListener('click', () => {
      FX.unlockAudio(); FX.play('whoosh');
      state.current = b.dataset.id; save();
      enterHub(true);
    }));
  }

  // ---------- Hub ----------
  function avatarHtml(p) { return `${p.avatar}${p.owned.includes('crown') ? '<i class="crown">👑</i>' : ''}`; }
  function renderHeader() {
    const p = P(), li = R.levelInfo(p.xp);
    $('#hub-avatar').innerHTML = avatarHtml(p);
    $('#hub-name').textContent = p.name;
    $('#hub-title').textContent = li.title;
    $('#hub-xp').style.width = Math.round(li.progress * 100) + '%';
    $('#hub-level').textContent = `Poziom ${li.level}`;
    $('#hub-stars').textContent = p.stars;
    $('#hub-logo').innerHTML = `Kraina <span>${esc(p.name)}a</span>`;
    const nb = Object.keys(p.badges).length;
    $('#badge-count').textContent = nb ? nb : '';
    const nc = buildable(p).length;
    $('#build-count').textContent = nc ? '🔨' : '';
    $('#world').classList.toggle('magic', p.owned.includes('sparkles'));
  }
  function renderCats() {
    const p = P();
    const medal = (b, cls) => `<i class="medal ${cls} ${p.badges[b] ? 'on' : ''}"></i>`;
    $('#cat-grid').innerHTML = CATS.map((c, i) => {
      const s = p.cats[c.id] || { correct: 0, played: 0 };
      const key = !p.story.keys[c.id];
      return `<button class="cat ${c.cls} ${key ? 'haskey' : ''}" data-id="${c.id}" style="animation-delay:${i * 0.4}s">
        <span class="keytag ${key ? '' : 'done'}">${key ? '🗝️ Klucz · ⭐×2' : '✔ Klucz zdobyty'}</span>
        <span class="cat-deco">${c.deco.map((d) => `<span>${d}</span>`).join('')}</span>
        <span class="cat-emoji">${c.e}</span>
        <span class="cat-name">${c.name}</span>
        <span class="cat-sub">${c.sub}</span>
        <span class="medals">${medal(c.id + '_b', 'bronze')}${medal(c.id + '_s', 'silver')}${medal(c.id + '_g', 'gold')}</span>
        <span class="catstat">${s.played ? `✔ ${s.correct} ${STORY.pl(s.correct, 'dobra odpowiedź', 'dobre odpowiedzi', 'dobrych odpowiedzi')}` : '✨ Nowa przygoda!'}</span>
      </button>`;
    }).join('') + `<button class="cat soon" id="cat-soon"><span class="cat-emoji">🔒</span><span class="cat-name">Wkrótce…</span><span class="cat-sub">Nowe krainy w budowie!</span></button>`;
    $$('#cat-grid .cat[data-id]').forEach((b) => b.addEventListener('click', () => { FX.play('tap'); startQuiz(b.dataset.id); }));
    $('#cat-soon').addEventListener('click', () => { FX.play('tap'); FX.toast('🔨 Tata buduje nowe quizy!'); FX.speak('Tata buduje już nowe quizy! Niedługo tu będą.'); });
  }

  // ---------- Fabuła ----------
  const pendingCats = () => CATS.filter((c) => !P().story.keys[c.id]);
  function keysLeftText() {
    const n = pendingCats().length;
    return `${n} ${STORY.pl(n, 'klucz', 'klucze', 'kluczy')}`;
  }
  function renderQuest() {
    const st = P().story, [e, nom] = STORY.friend(st.chapter);
    $('#quest').innerHTML = `<div class="cage ${st.pendingRescue ? 'ready' : ''}"><span class="friend">${e}</span><span class="bars"></span></div>
      <div class="quest-info"><small>Rozdział ${st.chapter}</small><b>Uratuj: ${nom}</b>
        <div class="keys">${CATS.map((c) => `<span class="keyslot ${st.keys[c.id] ? 'got' : ''}"><i>${c.e}</i><em>🗝️</em></span>`).join('')}</div></div>
      <div class="owl-mini">🦉</div>`;
  }
  function hubHint() {
    const st = P().story, [, nom, acc] = STORY.friend(st.chapter), left = pendingCats();
    if (!left.length) return `Masz wszystkie klucze! Uwolnijmy ${acc}!`;
    const next = left[rnd(left.length)];
    if (left.length === 4) return `Pomóż uratować ${acc}! Klucze czekają w czterech krainach.`;
    return `Brakuje jeszcze ${keysLeftText()}. Zajrzyj do ${next.gen}!`;
  }
  function storyIntro() {
    const p = P(); if (p.story.intro) return;
    const text = `Hu hu! Cześć ${p.name}! Jestem Sowa Mądrala. Psotny czarodziej Zamieszaj pozamykał zwierzątka w klatkach! Każdą klatkę otwierają cztery magiczne klucze: z Krainy Klocków, Krainy Liczb, Krainy Flag i Krainy Piłki. Pomożesz mi?`;
    modal(`<div class="story"><div class="story-owl">🦉</div><h2>Hu hu! Cześć ${esc(p.name)}!</h2>
      <p>Jestem <b>Sowa Mądrala</b>. Psotny czarodziej <b>Zamieszaj</b> 🧙 pozamykał zwierzątka w klatkach!</p>
      <p>Każdą klatkę otwierają <b>4 magiczne klucze</b> 🗝️ – po jednym z każdej krainy:</p>
      <div class="story-lands">${CATS.map((c) => `<span>${c.e}<small>${c.land}</small></span>`).join('')}</div>
      <button class="btn primary" data-close>Pomogę! 💪</button></div>`, () => FX.speak(text))
      .then(() => { p.story.intro = true; save(); });
  }
  function chapterStart() {
    const p = P(), st = p.story;
    if (st.announced || st.pendingRescue) return;
    st.announced = true; save();
    const [e, nom, acc, f] = STORY.friend(st.chapter);
    const intro = st.chapter === 1 ? '' : pick(['Ojej! Czarodziej Zamieszaj znowu psoci!', 'Hu hu! Mamy nową przygodę!', 'O nie! Kolejna klatka!']);
    modal(`<div class="story"><div class="chapter">Rozdział ${st.chapter}</div>
      <div class="cage big"><span class="friend">${e}</span><span class="bars"></span></div>
      <h2>Uratuj: ${nom}</h2><p>${intro} Zamieszaj ${f ? 'zamknął ją' : 'zamknął go'} w klatce. Zdobądź <b>4 klucze</b> – po jednym z każdej krainy!</p>
      <div class="story-lands">${CATS.map((c) => `<span>${c.e}<em>🗝️</em></span>`).join('')}</div>
      <button class="btn primary" data-close>Ruszamy! 🚀</button></div>`, () => FX.speak(`Rozdział ${st.chapter}. ${intro} Czarodziej Zamieszaj zamknął w klatce ${acc}! Zdobądź cztery klucze, po jednym z każdej krainy!`));
  }
  let rescueOpen = false;
  function rescue() {
    const p = P(), st = p.story;
    if (!st.pendingRescue || rescueOpen) return;
    rescueOpen = true;
    const [e, nom, acc, f] = STORY.friend(st.chapter);
    const bonus = 15;
    modal(`<div class="story"><div class="rays"></div><h2>Masz 4 klucze!</h2>
      <div class="cage big ready" id="rescue-cage"><span class="friend">${e}</span><span class="bars"></span></div>
      <button class="btn primary" id="open-cage">🗝️ Otwórz klatkę!</button>
      <div class="hidden" id="rescue-done"><h2>Hurra! ${nom} ${f ? 'jest wolna' : 'jest wolny'}!</h2>
        <p>Zamieszka w Twojej krainie. Nagroda: <b>+${bonus} ⭐</b></p>
        <button class="btn primary" data-close>Do krainy! 🏰</button></div></div>`, (box) => {
      FX.speak(`Brawo! Masz wszystkie cztery klucze! Otwórz klatkę i uwolnij ${acc}!`);
      box.querySelector('#open-cage').addEventListener('click', (ev) => {
        ev.target.classList.add('hidden');
        const cage = box.querySelector('#rescue-cage'); cage.classList.add('open');
        FX.play('unlock'); setTimeout(() => FX.play('fanfare'), 300);
        FX.burstFrom(cage, { count: 120, emoji: e });
        box.querySelector('#rescue-done').classList.remove('hidden');
        FX.speak(`Hurra! Uratowałeś ${acc}! Dziękuję, ${p.name}! ${nom} zamieszka w Twojej krainie.`);
      });
    }).then(() => {
      const lb = R.level(p.xp);
      st.rescued.push(st.chapter); st.justRescued = st.chapter;
      st.chapter++; st.keys = {}; st.pendingRescue = false; rescueOpen = false; st.announced = false;
      p.stars += bonus; p.xp += bonus; save();
      enterLand({ friend: st.chapter - 1 });
      checkAfter(lb);
    });
  }

  function enterHub(greet) {
    renderHeader(); renderQuest(); renderCats();
    show('hub');
    const p = P();
    if (greet && p.story.intro) FX.speak(`Cześć ${p.name}! ${hubHint()}`);
    else if (greet === 'hint') FX.speak(hubHint());
    storyIntro();
    dailyChest();
    if (p.story.pendingRescue) rescue(); else chapterStart();
  }

  // Codzienna skrzynia ze skarbem
  function dailyChest() {
    const p = P(), t = today();
    if (p.lastDay === t) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    p.dayStreak = p.lastDay === y.toLocaleDateString('sv-SE') ? p.dayStreak + 1 : 1;
    p.lastDay = t;
    const bonus = 10 + Math.min(p.dayStreak - 1, 5) * 2;
    save();
    modal(`<div class="chest-wrap"><h2>Codzienny skarb!</h2>
        <p>${p.dayStreak > 1 ? `🔥 Grasz już <b>${p.dayStreak}</b> dni z rzędu!` : 'Dotknij skrzyni, żeby ją otworzyć!'}</p>
        <button class="chest" id="chest">🎁</button><div class="chest-reward hidden" id="chest-reward">+${bonus} ⭐</div>
        <button class="btn primary hidden" id="chest-ok" data-close>Super!</button></div>`, (box) => {
      FX.speak('Codzienny skarb! Dotknij prezentu!');
      const ch = box.querySelector('#chest');
      ch.addEventListener('click', () => {
        if (ch.classList.contains('open')) return;
        ch.classList.add('open'); FX.play('fanfare');
        setTimeout(() => {
          ch.textContent = '💰';
          box.querySelector('#chest-reward').classList.remove('hidden');
          box.querySelector('#chest-ok').classList.remove('hidden');
          FX.burstFrom(ch, { count: 80, emoji: '⭐' });
          const lb = R.level(p.xp);
          p.stars += bonus; p.xp += bonus; save(); renderHeader();
          FX.speak(`Hurra! Dostajesz ${bonus} gwiazdek!`);
          checkAfter(lb);
        }, 700);
      }, { once: false });
    });
  }

  // ---------- Quiz ----------
  let Q = null;
  function startQuiz(catId) {
    const n = state.settings.perRound || 10;
    const cat = catById(catId);
    const keyHere = !P().story.keys[catId] && !P().story.pendingRescue;
    Q = { cat, list: cat.make(n), i: 0, correct: 0, streak: 0, maxStreak: 0, earned: 0, results: [], mult: keyHere ? 2 : 1, keyHere };
    $('#quiz-key').innerHTML = keyHere ? '🗝️<b>⭐×2</b>' : '';
    save();
    $('#screen-quiz').className = `screen theme-${cat.cls}`;
    show('quiz');
    $('#screen-quiz').classList.add('active');
    renderDots();
    showQuestion();
  }
  function renderDots() {
    $('#quiz-dots').innerHTML = Q.list.map((_, i) => `<i class="${Q.results[i] === true ? 'ok' : Q.results[i] === false ? 'bad' : i === Q.i ? 'cur' : ''}"></i>`).join('');
    $('#quiz-streak').innerHTML = Q.streak >= 2 ? `🔥<b>${Q.streak}</b>` : '';
  }
  function showQuestion() {
    const q = Q.list[Q.i];
    Q.locked = false;
    q.options = shuffle(q.options);
    $('#q-visual').innerHTML = q.visual;
    $('#q-text').textContent = q.q;
    const colors = ['c1', 'c2', 'c3', 'c4'];
    $('#answers').className = `answers ${q.options[0].html ? 'pics-mode' : ''}`;
    $('#answers').innerHTML = q.options.map((o, i) => `<button class="ans ${colors[i]}" data-i="${i}">${o.html || `<span>${esc(o.text)}</span>`}</button>`).join('');
    $$('#answers .ans').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.i, b)));
    $('#btn-next').classList.add('hidden');
    const card = $('#qcard'); card.classList.remove('enter'); void card.offsetWidth; card.classList.add('enter');
    if (Q.i === 0) {
      const t = Q.keyHere ? `Witaj w ${Q.cat.land.replace('Kraina', 'Krainie')}! Gdzieś tu jest klucz!` : pick(['Klucz stąd już masz. Gramy dla zabawy!', 'Tu klucz już zdobyty. Ale pogramy!']);
      mascotSay(t); FX.speak(t);
    } else mascotSay(pick(['Następne!', 'Uwaga…', 'Hmm, ciekawe…', 'Myśl, myśl!', 'Dasz radę!']));
    renderDots();
  }
  function mascotSay(t, mood = '') {
    const b = $('#bubble'); b.textContent = t;
    const m = $('#mascot'); m.className = `mascot ${mood}`; void m.offsetWidth; m.classList.add('talk');
  }
  const PRAISE = ['Super!', 'Brawo!', 'Świetnie!', 'Doskonale!', 'Ekstra!', 'Tak jest!', 'Rewelacja!', 'Wow!', 'Mistrz!', 'Bomba!'];
  const STREAK_PRAISE = { 3: 'Trzy z rzędu! 🔥', 5: 'Pięć z rzędu! Jesteś w ogniu!', 7: 'Siedem! Niesamowite!', 10: 'Dziesięć z rzędu! Mistrz!' };
  function answer(i, btn) {
    if (Q.locked) return; Q.locked = true;
    const q = Q.list[Q.i], opt = q.options[i];
    const btns = $$('#answers .ans');
    btns.forEach((b) => b.classList.add('done'));
    if (opt.correct) {
      Q.correct++; Q.streak++; Q.maxStreak = Math.max(Q.maxStreak, Q.streak);
      const gain = (2 + (Q.streak >= 3 ? 1 : 0)) * Q.mult;
      Q.earned += gain; Q.results[Q.i] = true;
      btn.classList.add('right');
      FX.play('correct'); FX.burstFrom(btn); FX.flyStar(btn, $('#quiz-dots'), `+${gain}⭐`);
      const sp = STREAK_PRAISE[Q.streak] || pick(PRAISE);
      mascotSay(sp, 'happy'); FX.speak(sp.replace('🔥', ''));
      renderDots();
      setTimeout(nextQuestion, 1500);
    } else {
      Q.streak = 0; Q.results[Q.i] = false;
      btn.classList.add('wrong');
      const ci = q.options.findIndex((o) => o.correct);
      btns[ci].classList.add('right', 'reveal');
      FX.play('wrong');
      const name = q.options[ci].text || q.options[ci].name;
      const comfort = pick(['Prawie!', 'Ojej, nie tym razem.', 'Nic nie szkodzi!', 'Następnym razem się uda!']);
      mascotSay(`${comfort} Dobra odpowiedź: ${name}`, 'sad');
      FX.speak(comfort);
      renderDots();
      setTimeout(() => $('#btn-next').classList.remove('hidden'), 600);
    }
  }
  function nextQuestion() {
    if (!Q) return;
    Q.i++;
    if (Q.i >= Q.list.length) finishQuiz(); else showQuestion();
  }

  function finishQuiz() {
    const p = P(), n = Q.list.length, id = Q.cat.id;
    const perfect = Q.correct === n;
    const lvlBefore = R.level(p.xp);
    let bonus = 3 + (perfect ? 5 : 0);
    const total = Q.earned + bonus;
    p.stars += total; p.xp += total; p.quizzes++; p.totalCorrect += Q.correct; p.totalAnswered += n;
    if (perfect) p.perfect++;
    p.bestStreak = Math.max(p.bestStreak, Q.maxStreak);
    const c = p.cats[id] = p.cats[id] || { played: 0, correct: 0, answered: 0, perfect: 0, best: 0 };
    c.played++; c.correct += Q.correct; c.answered += n; if (perfect) c.perfect++; c.best = Math.max(c.best, Q.correct);
    const st = p.story; let keyText = '';
    if (Q.keyHere) {
      st.keys[id] = true;
      if (!pendingCats().length) st.pendingRescue = true;
      keyText = st.pendingRescue ? `Masz klucz z ${Q.cat.gen}! To już wszystkie cztery!` : `Masz klucz z ${Q.cat.gen}! Brakuje jeszcze ${keysLeftText()}.`;
    }
    save();

    const ratio = Q.correct / n;
    const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
    $('#res-trophy').textContent = perfect ? '🏆' : stars === 3 ? '🥇' : stars === 2 ? '🥈' : '🎖️';
    const title = perfect ? 'Bezbłędnie! Mistrz!' : stars === 3 ? 'Wspaniale!' : stars === 2 ? 'Bardzo dobrze!' : 'Dobra robota!';
    $('#res-title').textContent = title;
    $('#res-stars').innerHTML = [1, 2, 3].map((s) => `<span class="${s <= stars ? 'on' : ''}" style="animation-delay:${0.3 + s * 0.35}s">★</span>`).join('');
    $('#res-score').innerHTML = `<b>${Q.correct}</b> / ${n} dobrych odpowiedzi`;
    $('#res-earned').innerHTML = `<div>Odpowiedzi${Q.mult > 1 ? ' (×2 🗝️)' : ''} <b>+${Q.earned} ⭐</b></div><div>Ukończony quiz <b>+3 ⭐</b></div>${perfect ? '<div class="gold">Bez błędu <b>+5 ⭐</b></div>' : ''}<div class="sum">Razem <b>+${total} ⭐</b></div>`;
    $('#res-key').innerHTML = Q.keyHere ? `<div class="keygot"><span class="bigkey">🗝️</span><div><b>Klucz z ${Q.cat.gen}!</b><div class="keys">${CATS.map((x) => `<span class="keyslot ${st.keys[x.id] ? 'got' : ''}"><i>${x.e}</i><em>🗝️</em></span>`).join('')}</div></div></div>` : '';
    show('result');
    FX.play('fanfare');
    setTimeout(() => FX.confetti({ x: 0.5, y: 0.3, count: perfect ? 220 : 120, emoji: perfect ? '⭐' : null }), 300);
    FX.speak(`${title} ${Q.correct} na ${n}! ${keyText}`);
    setTimeout(() => checkAfter(lvlBefore), 2200);
  }

  // Sprawdź odznaki i poziom, pokaż okienka
  function checkAfter(lvlBefore) {
    const p = P();
    const fresh = R.checkBadges(p);
    const lvlNow = R.level(p.xp);
    save();
    if (lvlBefore != null && lvlNow > lvlBefore) {
      const li = R.levelInfo(p.xp);
      const newAv = R.AVATARS.filter(([, l]) => l > lvlBefore && l <= lvlNow).map(([a]) => a);
      FX.play('fanfare');
      modal(`<div class="levelup"><div class="rays"></div><div class="lvlnum">${lvlNow}</div><h2>Nowy poziom!</h2><p class="lvltitle">${li.title}</p>
        ${newAv.length ? `<p>Nowe postacie do wyboru:</p><div class="newav">${newAv.map((a) => `<span>${a}</span>`).join('')}</div>` : ''}
        <button class="btn primary" data-close>Hura! 🎉</button></div>`, () => {
        FX.confetti({ count: 150 }); FX.speak(`Nowy poziom ${lvlNow}! Jesteś teraz: ${li.title}!`);
      });
    }
    if (fresh.length) {
      modal(`<div class="newbadges"><div class="rays"></div><h2>${fresh.length > 1 ? 'Nowe odznaki!' : 'Nowa odznaka!'}</h2>
        <div class="nb-list">${fresh.map((b) => `<div class="nb"><div class="badge big on ${b.tier || ''}"><span>${b.e}</span></div><b>${b.name}</b><small>${b.desc}</small></div>`).join('')}</div>
        <button class="btn primary" data-close>Super! 🏆</button></div>`, () => {
        FX.play('unlock'); FX.confetti({ count: 120, emoji: '🏆' });
        FX.speak(fresh.length > 1 ? `Wow! ${fresh.length} nowe odznaki!` : `Nowa odznaka: ${fresh[0].name}!`);
      });
    }
    if (P().story.pendingRescue) rescue();
    if (currentScreen === 'hub') { renderHeader(); renderCats(); renderQuest(); }
  }

  // ---------- Odznaki ----------
  function renderBadges() {
    const p = P();
    const got = R.BADGES.filter((b) => p.badges[b.id]).length;
    $('#badges-progress').textContent = `${got} / ${R.BADGES.length}`;
    $('#badge-grid').innerHTML = R.BADGES.map((b) => {
      const on = !!p.badges[b.id];
      return `<div class="bcell ${on ? 'on' : ''}" data-id="${b.id}"><div class="badge ${on ? 'on' : ''} ${b.tier || ''}"><span>${on ? b.e : '❔'}</span></div><b>${b.name}</b><small>${b.desc}</small></div>`;
    }).join('');
    $$('#badge-grid .bcell').forEach((c) => c.addEventListener('click', () => {
      const b = R.BADGES.find((x) => x.id === c.dataset.id);
      FX.play('tap'); FX.speak(`${b.name}. ${b.desc}.`);
      c.classList.remove('poke'); void c.offsetWidth; c.classList.add('poke');
    }));
  }

  // ---------- Moja kraina ----------
  const BYID = Object.fromEntries(R.ITEMS.map((it) => [it.id, it]));
  const buildable = (p) => R.ITEMS.filter((it) => !p.owned.includes(it.id) && it.price <= p.stars);
  // Place budowy: do 3 rzeczy, na które już stać + najbliższy cel (reszta w Katalogu)
  function sites(p) {
    const left = R.ITEMS.filter((it) => !p.owned.includes(it.id)).sort((a, b) => a.price - b.price);
    const can = left.filter((it) => it.price <= p.stars).slice(0, 3);
    return [...can, ...left.filter((it) => it.price > p.stars).slice(0, can.length ? 1 : 2)];
  }
  // Polana Przyjaciół: 2 rzędy po 8 miejsc
  const friendSpot = (i) => ({ l: 59.5 + (i % 8) * 4.9 + (i >= 8 ? 2.2 : 0), b: i >= 8 ? 2 : 10 });
  // Trawka i kwiatki – im więcej zbudowane, tym bujniej
  const TUFTS = [[12, 15, '🌼'], [33, 17, '🌱'], [16, 25, '🌿'], [50, 14, '🌼'], [25, 6, '🌸'], [40, 3, '🌱'], [8, 1, '🌿'], [36, 41, '🌼'],
    [14, 43, '🌱'], [48, 36, '🌸'], [66, 38, '🌿'], [83, 41, '🌼'], [97, 33, '🌱'], [3, 45, '🌸'], [52, 47, '🌼'], [78, 26, '🌸'],
    [27, 47, '🌿'], [64, 27, '🌼'], [44, 18, '🌸'], [18, 5, '🌼'], [96, 44, '🌸'], [70, 45, '🌱'], [1, 30, '🌼'], [55, 24, '🌱']];
  const SIGNS = [['Łąka', 5, 19.5], ['Wioska', 16, 48], ['Wesołe Miasteczko', 66, 47], ['Zamkowe Wzgórze', 45, 59], ['Polana Przyjaciół', 78, 20]];

  function place(el, pos, s, center = true) {
    if (pos.l != null) el.style.left = pos.l + '%';
    el.style.bottom = pos.b + '%';
    el.style.fontSize = s + 'cqw';
    el.style.zIndex = Math.round(200 - pos.b * 2);
    if (center && pos.l != null) el.classList.add('spot');
  }
  function itemEl(it, fresh) {
    const d = document.createElement('div');
    d.className = `deco a-${it.a || 'none'}${fresh ? ' fresh' : ''}`;
    d.textContent = it.id === 'train' ? '🚂🚃🚃' : it.e;
    // Świeżo zbudowane rzeczy ruchome wyskakują na swoim placu budowy, potem zaczynają chodzić/latać
    place(d, fresh && it.site ? it.site : it.pos, it.s);
    d.addEventListener('click', () => {
      FX.play('coin'); d.classList.remove('poke'); void d.offsetWidth; d.classList.add('poke');
      FX.speak(it.name);
    });
    return d;
  }
  function siteEl(it, p) {
    const can = it.price <= p.stars;
    const d = document.createElement('button');
    d.className = `site ${can ? 'can' : 'cant'}`;
    d.dataset.id = it.id;
    d.innerHTML = `<span class="ghost">${it.e}</span><span class="tag">${can ? '🔨 ' : ''}⭐ ${it.price}</span>`;
    place(d, it.site || it.pos, Math.min(it.s, 8));
    d.addEventListener('click', () => buy(it.id));
    return d;
  }
  function friendEl(ch, i, fresh) {
    const d = document.createElement('div');
    d.className = `deco friend a-bounce${fresh ? ' fresh' : ''}`;
    d.textContent = STORY.friend(ch)[0];
    place(d, friendSpot(i), 4);
    d.style.animationDelay = `-${(i * 0.37) % 2.4}s`;
    d.addEventListener('click', () => {
      FX.play('coin'); d.classList.remove('poke'); void d.offsetWidth; d.classList.add('poke');
      const [, nom] = STORY.friend(ch);
      FX.speak(`${nom}: ${pick(['Dziękuję za ratunek!', 'Hej! Ale tu pięknie!', 'Jesteś moim bohaterem!', 'Lubię tu mieszkać!'])}`);
    });
    return d;
  }
  function renderLandBar() {
    const p = P(), n = p.owned.length, si = R.stage(n), [from, name] = R.STAGES[si], nxt = R.STAGES[si + 1];
    $('#land-name').textContent = `Kraina ${p.name}a`;
    $('#land-stage').textContent = name;
    $('#land-bar').style.width = nxt ? `${Math.round(((n - from) / (nxt[0] - from)) * 100)}%` : '100%';
    $('#land-count').textContent = `${n} / ${R.ITEMS.length}`;
    $('#land-stars').textContent = p.stars;
  }
  // opts.build = id rzeczy, którą właśnie budujemy; opts.friend = indeks świeżo uratowanego zwierzątka
  function renderLand(opts = {}) {
    const p = P(), box = $('#land-items');
    box.innerHTML = '';
    $('#scene').classList.toggle('magic', p.owned.includes('sparkles'));
    $('#scene').dataset.stage = R.stage(p.owned.length);
    renderLandBar();
    TUFTS.slice(0, Math.min(TUFTS.length, p.owned.length * 2)).forEach(([l, b, e]) => {
      const t = document.createElement('span'); t.className = 'tuft'; t.textContent = e; place(t, { l, b }, 1.8); box.appendChild(t);
    });
    SIGNS.forEach(([txt, l, b]) => { const g = document.createElement('span'); g.className = 'sign'; g.textContent = txt; place(g, { l, b }, 1.25); g.style.zIndex = 190; box.appendChild(g); });
    p.owned.forEach((id) => { if (id !== opts.build && BYID[id]) box.appendChild(itemEl(BYID[id])); });
    p.story.rescued.forEach((ch, i) => box.appendChild(friendEl(ch, i, opts.friend === i)));
    if (!p.story.rescued.length) {
      const e = document.createElement('span'); e.className = 'emptyhint'; e.textContent = '🐾 Tu zamieszkają uratowane zwierzątka'; place(e, { l: 78, b: 8 }, 1.4); box.appendChild(e);
    }
    sites(p).forEach((it) => { if (it.id !== opts.build) box.appendChild(siteEl(it, p)); });
    if (opts.friend != null) { const f = box.querySelector('.friend.fresh'); if (f) setTimeout(() => FX.burstFrom(f, { count: 50 }), 400); }
    if (opts.build) construct(BYID[opts.build]);
  }
  // Animacja budowy: plac z kurzem i młotkiem, potem rzecz wyskakuje
  function construct(it) {
    const p = P(), box = $('#land-items');
    const stBefore = R.stage(p.owned.length - 1);
    const w = document.createElement('div');
    w.className = 'site building';
    w.innerHTML = `<span class="ghost">${it.e}</span><span class="dust">💨</span><span class="dust d2">💨</span><span class="hammer">🔨</span>`;
    place(w, it.site || it.pos, Math.min(it.s, 8));
    box.appendChild(w);
    FX.speak('Budujemy!');
    [0, 450, 900].forEach((t) => setTimeout(() => FX.play('tap'), t + 200));
    setTimeout(() => {
      w.remove();
      const d = itemEl(it, true);
      box.appendChild(d);
      FX.play('coin'); FX.play('unlock');
      setTimeout(() => { FX.burstFrom(d, { count: 70 }); FX.confetti({ count: 90, emoji: it.e }); }, 250);
      const extra = it.special === 'crown' ? ' Masz też koronę przy swojej postaci!' : it.special === 'sparkles' ? ' Cała kraina błyszczy!' : '';
      FX.speak(`Hurra! ${it.name} stoi w Twojej krainie!${extra}`);
      $('#scene').classList.toggle('magic', p.owned.includes('sparkles'));
      const stNow = R.stage(p.owned.length);
      setTimeout(() => {
        if (stNow > stBefore) {
          const name = R.STAGES[stNow][1];
          FX.play('fanfare');
          modal(`<div class="levelup"><div class="rays"></div><div class="item-e huge bounce">🏰</div><h2>Kraina rośnie!</h2><p class="lvltitle">${name}</p>
            <p>Twoja kraina jest teraz: <b>${name}</b>!</p><button class="btn primary" data-close>Hura! 🎉</button></div>`, () => {
            FX.confetti({ count: 150 }); FX.speak(`Kraina rośnie! Twoja kraina to teraz: ${name}!`);
          }).then(() => checkAfter());
        } else checkAfter();
        renderLand();
      }, 2600);
    }, 1500);
  }
  function landHint() {
    const p = P(), can = buildable(p);
    if (can.length) return `Masz ${p.stars} gwiazdek! Dotknij placu budowy z młotkiem i zbuduj coś nowego!`;
    const next = sites(p)[0];
    if (!next) return 'Zbudowałeś całą krainę! Jest najcudowniejsza na świecie!';
    return `Twoja kraina: ${R.STAGES[R.stage(p.owned.length)][1]}. Następna budowa to ${next.name}. Brakuje jeszcze ${next.price - p.stars} ${STORY.pl(next.price - p.stars, 'gwiazdki', 'gwiazdek', 'gwiazdek')}. Zagraj w quiz!`;
  }
  function enterLand(opts = {}) {
    renderLand(opts);
    show('land');
    if (!opts.build && opts.friend == null && !opts.quiet) FX.speak(landHint());
  }

  // ---------- Katalog (sklepik) ----------
  function renderShop() {
    const p = P();
    $('#shop-stars').textContent = p.stars;
    $('#shop-grid').innerHTML = R.ITEMS.map((it) => {
      const own = p.owned.includes(it.id), can = p.stars >= it.price;
      return `<button class="item ${own ? 'owned' : can ? 'can' : 'cant'}" data-id="${it.id}">
        <span class="item-e">${it.e}</span><b>${it.name}</b>
        <span class="price">${own ? '✔ W krainie' : `⭐ ${it.price}`}</span>
        ${!own && !can ? `<small>Brakuje ${it.price - p.stars} ⭐</small>` : ''}</button>`;
    }).join('');
    $$('#shop-grid .item').forEach((b) => b.addEventListener('click', () => buy(b.dataset.id)));
  }
  function buy(id) {
    const p = P(), it = R.ITEMS.find((x) => x.id === id);
    FX.play('tap');
    if (p.owned.includes(id)) { FX.speak(`${it.name} jest już w Twojej krainie!`); return; }
    if (p.stars < it.price) {
      FX.speak(`${it.name} kosztuje ${it.price} gwiazdek. Brakuje jeszcze ${it.price - p.stars}. Zagraj w quiz!`);
      FX.toast(`${it.e} Brakuje ${it.price - p.stars} ⭐ – zagraj w quiz!`); return;
    }
    FX.speak(`Zbudować ${it.name} za ${it.price} gwiazdek?`);
    modal(`<div class="buy"><div class="item-e huge">${it.e}</div><h2>${it.name}</h2><p>Zbudować za <b>⭐ ${it.price}</b>?</p>
      <div class="resbtns"><button class="btn primary" data-close="yes">🔨 Buduj!</button><button class="btn" data-close="no">✖ Nie</button></div></div>`).then((v) => {
      if (v !== 'yes') return;
      p.stars -= it.price; p.owned.push(id); save();
      FX.play('coin');
      renderHeader();
      enterLand({ build: id });
    });
  }

  // ---------- Postać ----------
  function avatarPicker() {
    const p = P(), lvl = R.level(p.xp);
    modal(`<h2>Wybierz postać</h2><div class="avgrid">${R.AVATARS.map(([a, l]) => `<button class="av ${l > lvl ? 'locked' : ''} ${a === p.avatar ? 'sel' : ''}" data-a="${a}" data-l="${l}">${l > lvl ? `<span class="lock">🔒<small>Poz. ${l}</small></span>` : a}</button>`).join('')}</div>
      <button class="btn" data-close>Gotowe</button>`, (box, close) => {
      box.querySelectorAll('.av').forEach((b) => b.addEventListener('click', () => {
        if (b.classList.contains('locked')) { FX.play('wrong'); FX.speak(`Ta postać odblokuje się na poziomie ${b.dataset.l}!`); return; }
        p.avatar = b.dataset.a; save(); FX.play('coin'); renderHeader(); close();
      }));
    });
  }

  // ---------- Ustawienia (dla rodzica) ----------
  function parentGate() {
    const a = 6 + rnd(4), b = 6 + rnd(4), ok = a * b;
    const opts = shuffle([ok, ok + a, ok - b]);
    modal(`<h2>👨‍👩‍👦 Dla rodzica</h2><p>Ile to jest ${a} × ${b}?</p><div class="resbtns">${opts.map((o) => `<button class="btn" data-close="${o}">${o}</button>`).join('')}</div>
      <button class="btn ghost" data-close="x">Anuluj</button>`).then((v) => { if (+v === ok) { renderSettings(); show('settings'); } else if (v !== 'x') FX.toast('To nie to 🙂'); });
  }
  function renderSettings() {
    const s = state.settings, p = P();
    const tog = (k, label) => `<label class="row"><span>${label}</span><button class="switch ${s[k] ? 'on' : ''}" data-k="${k}"><i></i></button></label>`;
    $('#settings').innerHTML = `
      <div class="panel">
        ${tog('voice', '🦉 Głos sowy (pochwały i opowieść)')}
        ${tog('sound', '🎵 Dźwięki')}
        <label class="row"><span>🐢 Szybkość mowy</span><span class="seg" data-k="rate">${[[0.8, 'Wolno'], [0.95, 'Normalnie'], [1.1, 'Szybko']].map(([v, l]) => `<button data-v="${v}" class="${s.rate == v ? 'on' : ''}">${l}</button>`).join('')}</span></label>
        <label class="row"><span>❓ Pytań w quizie</span><span class="seg" data-k="perRound">${[5, 8, 10, 15].map((v) => `<button data-v="${v}" class="${s.perRound == v ? 'on' : ''}">${v}</button>`).join('')}</span></label>
        <div class="row"><span>🗣️ Test głosu</span><button class="btn small" id="test-voice">Posłuchaj</button></div>
      </div>
      <div class="panel">
        <div class="row"><span>✏️ Imię gracza</span><input id="pname" value="${esc(p.name)}" maxlength="16"></div>
        <div class="row"><span>🎁 Nagroda od rodzica</span><span><button class="btn small" data-gift="20">+20 ⭐</button> <button class="btn small" data-gift="50">+50 ⭐</button></span></div>
        <div class="stats">
          <div><b>${p.quizzes}</b><small>quizów</small></div><div><b>${p.totalCorrect}</b><small>dobrych odp.</small></div>
          <div><b>${p.totalAnswered ? Math.round((p.totalCorrect / p.totalAnswered) * 100) : 0}%</b><small>skuteczność</small></div><div><b>${p.xp}</b><small>gwiazdek łącznie</small></div>
        </div>
        <div class="catstats">${CATS.map((c) => { const x = p.cats[c.id]; return `<div>${c.e} ${c.name}: <b>${x ? `${x.correct}/${x.answered}` : '–'}</b> ${x && x.answered ? `(${Math.round((x.correct / x.answered) * 100)}%)` : ''}</div>`; }).join('')}</div>
      </div>
      <div class="panel danger"><div class="row"><span>🗑️ Wyzeruj postępy</span><button class="btn small red" id="reset">Wyzeruj</button></div></div>
      <p class="note">Postępy zapisują się tylko na tym urządzeniu (w przeglądarce). Wskazówka: w Safari użyj „Udostępnij → Do ekranu początkowego”, aby mieć ikonkę jak aplikacja.</p>`;
    $$('#settings .switch').forEach((b) => b.addEventListener('click', () => { s[b.dataset.k] = !s[b.dataset.k]; save(); b.classList.toggle('on'); FX.play('tap'); }));
    $$('#settings .seg button').forEach((b) => b.addEventListener('click', () => { s[b.parentElement.dataset.k] = +b.dataset.v; save(); renderSettings(); FX.play('tap'); }));
    $('#test-voice').addEventListener('click', () => FX.speak(`Cześć ${p.name}! Jestem Sowa Mądrala. Razem uratujemy zwierzątka!`));
    $('#pname').addEventListener('change', (e) => { const v = e.target.value.trim(); if (v) { p.name = v; save(); FX.toast('Zapisano ✔'); } });
    $$('#settings [data-gift]').forEach((b) => b.addEventListener('click', () => { const g = +b.dataset.gift; p.stars += g; p.xp += g; save(); FX.play('coin'); FX.toast(`Dodano ${g} ⭐`); renderSettings(); }));
    let armed = false;
    $('#reset').addEventListener('click', (e) => {
      if (!armed) { armed = true; e.target.textContent = 'Na pewno? Kliknij znowu'; setTimeout(() => { armed = false; if (e.target.isConnected) e.target.textContent = 'Wyzeruj'; }, 4000); return; }
      state.profiles[state.current] = newProfile(p.name, p.avatar); state.profiles[state.current].lastDay = p.lastDay; save(); FX.toast('Wyzerowano'); renderSettings();
    });
  }

  // ---------- Przyciski ----------
  $('#quest').addEventListener('click', () => { FX.play('tap'); if (P().story.pendingRescue) rescue(); else FX.speak(hubHint()); });
  $('#btn-avatar').addEventListener('click', () => { FX.play('tap'); avatarPicker(); });
  $('#btn-stars').addEventListener('click', () => { FX.play('tap'); enterLand(); });
  $('#btn-shop').addEventListener('click', () => { FX.play('tap'); enterLand(); });
  $('#land-back').addEventListener('click', () => { FX.play('tap'); FX.stopSpeak(); enterHub(false); });
  $('#btn-catalog').addEventListener('click', () => { FX.play('tap'); renderShop(); show('shop'); FX.speak('Katalog budowy. Wybierz, co chcesz zbudować!'); });
  $('#shop-back').addEventListener('click', () => { FX.play('tap'); FX.stopSpeak(); enterLand({ quiet: true }); });
  $('#btn-badges').addEventListener('click', () => { FX.play('tap'); renderBadges(); show('badges'); });
  $('#btn-settings').addEventListener('click', () => { FX.play('tap'); parentGate(); });
  $$('[data-back]').forEach((b) => b.addEventListener('click', () => { FX.play('tap'); FX.stopSpeak(); enterHub(false); }));
  $('#btn-next').addEventListener('click', () => { FX.play('tap'); nextQuestion(); });
  $('#btn-quit').addEventListener('click', () => {
    FX.play('tap');
    modal(`<h2>Wyjść z quizu?</h2><p>Gwiazdki z tego quizu przepadną.</p><div class="resbtns"><button class="btn primary" data-close="stay">Gram dalej! 💪</button><button class="btn" data-close="quit">Wyjdź</button></div>`)
      .then((v) => { if (v === 'quit') { Q = null; FX.stopSpeak(); enterHub(false); } });
  });
  $('#btn-again').addEventListener('click', () => { FX.play('tap'); startQuiz(Q.cat.id); });
  $('#btn-home').addEventListener('click', () => { FX.play('tap'); FX.stopSpeak(); enterHub('hint'); });

  // Blokada przypadkowego przybliżania (iOS)
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  // Start
  renderProfiles();
  show('profiles');
})();
