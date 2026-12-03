// Efekty: dźwięki (Web Audio, bez plików), lektor (mowa), konfetti
window.FX = (function () {
  let ctx = null;
  const settings = () => (window.APP && APP.settings) || { sound: true, voice: true };

  function ac() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, dur, type = 'sine', vol = 0.18) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    const t = c.currentTime + start;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }

  const sounds = {
    tap: () => tone(660, 0, 0.08, 'triangle', 0.12),
    correct: () => { tone(784, 0, 0.15, 'triangle'); tone(988, 0.1, 0.15, 'triangle'); tone(1319, 0.2, 0.3, 'triangle'); },
    wrong: () => { tone(330, 0, 0.18, 'sine', 0.15); tone(262, 0.16, 0.3, 'sine', 0.15); },
    coin: () => { tone(1319, 0, 0.08, 'square', 0.06); tone(1760, 0.07, 0.2, 'square', 0.06); },
    fanfare: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, i === 5 ? 0.6 : 0.16, 'triangle', 0.16)); },
    unlock: () => { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.07, 0.25, 'sine', 0.12)); },
    whoosh: () => { [400, 600, 900].forEach((f, i) => tone(f, i * 0.04, 0.12, 'sine', 0.08)); },
  };

  function play(name) { if (settings().sound && sounds[name]) try { sounds[name](); } catch (e) {} }

  // --- Lektor ---
  let voice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith('pl'));
    // Preferuj ładniejsze głosy, jeśli są
    voice = vs.find((v) => /zosia|ewa|maja|enhanced|premium|natural/i.test(v.name)) || vs[0] || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

  function speak(text, { interrupt = true } = {}) {
    if (!settings().voice || !('speechSynthesis' in window) || !text) return;
    try {
      if (interrupt) speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ''));
      u.lang = 'pl-PL'; if (voice) u.voice = voice;
      u.rate = settings().rate || 0.95; u.pitch = 1.1;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function stopSpeak() { try { speechSynthesis.cancel(); } catch (e) {} }

  // --- Konfetti ---
  const cv = document.getElementById('confetti');
  const cx = cv.getContext('2d');
  let parts = [], running = false;
  const COLORS = ['#f472b6', '#facc15', '#60a5fa', '#34d399', '#a78bfa', '#fb923c', '#f87171'];
  function resize() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
  addEventListener('resize', resize); resize();

  function confetti({ x = 0.5, y = 0.5, count = 80, spread = 1, emoji = null } = {}) {
    const W = cv.width, H = cv.height, d = devicePixelRatio;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, s = (4 + Math.random() * 9) * spread * d;
      parts.push({ x: x * W, y: y * H, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6 * d, r: (5 + Math.random() * 6) * d,
        c: COLORS[i % COLORS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, life: 1, e: emoji && Math.random() < 0.35 ? emoji : null });
    }
    if (!running) { running = true; requestAnimationFrame(loop); }
  }
  function loop() {
    cx.clearRect(0, 0, cv.width, cv.height);
    const d = devicePixelRatio;
    parts.forEach((p) => {
      p.vy += 0.35 * d; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.008;
      cx.save(); cx.globalAlpha = Math.max(0, Math.min(1, p.life * 2)); cx.translate(p.x, p.y); cx.rotate(p.rot);
      if (p.e) { cx.font = `${p.r * 3}px serif`; cx.fillText(p.e, -p.r, p.r); }
      else { cx.fillStyle = p.c; cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); }
      cx.restore();
    });
    parts = parts.filter((p) => p.life > 0 && p.y < cv.height + 50);
    if (parts.length) requestAnimationFrame(loop); else { running = false; cx.clearRect(0, 0, cv.width, cv.height); }
  }

  function burstFrom(el, opts = {}) {
    const r = el.getBoundingClientRect();
    confetti({ x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight, count: 40, spread: 0.7, ...opts });
  }

  // Latająca gwiazdka do licznika
  function flyStar(fromEl, toEl, text = '⭐') {
    if (!fromEl || !toEl) return;
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const s = document.createElement('div');
    s.className = 'flystar'; s.textContent = text;
    s.style.left = a.left + a.width / 2 + 'px'; s.style.top = a.top + a.height / 2 + 'px';
    document.body.appendChild(s);
    requestAnimationFrame(() => {
      s.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.6)`;
      s.style.opacity = '0.2';
    });
    setTimeout(() => s.remove(), 900);
  }

  let toastT;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200);
  }

  return { play, speak, stopSpeak, confetti, burstFrom, flyStar, toast, unlockAudio: ac };
})();
