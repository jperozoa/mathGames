/* Addition and subtraction game. One file drives both: the page sets
   window.GAME = { op: 'add' } or { op: 'sub' } before loading this script.
   Levels 1 to 5 are small sums answered by picking one of four; levels 6 to 10 are
   written stacked (one number on top of the other) and answered digit by digit. */
(function () {
  'use strict';
  const OP = (globalThis.GAME || {}).op === 'sub' ? 'sub' : 'add';
  const SIGN = OP === 'add' ? '+' : '−';
  const calc = (a, b) => OP === 'add' ? a + b : a - b;
  const STACK_FROM = 6;                       // first level written stacked
  const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  const R = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };
  const pairs = (as, bs, ok) => { const o = []; as.forEach(a => bs.forEach(b => { if (ok(a, b)) o.push([a, b]); })); return o; };
  const u = n => n % 10;                      // units digit
  const tensOnly = n => n >= 10 && u(n) === 0;

  // Every question a level can ask, as [a, b]. Ten are drawn at random each time.
  const POOLS = {
    add: [
      () => pairs(R(1, 9), R(1, 9), (a, b) => a + b <= 10 && (a <= 2 || b <= 2)),
      () => pairs(R(1, 9), R(1, 9), (a, b) => a + b <= 10),
      () => R(1, 10).map(n => [n, n]),
      () => pairs(R(1, 10), R(1, 10), (a, b) => a + b === 10 || a === 10 || b === 10),
      () => pairs(R(2, 9), R(2, 9), (a, b) => a + b > 10),
      () => pairs(R(1, 90), R(1, 90), (a, b) => a + b <= 99 && ((tensOnly(a) && tensOnly(b)) || (tensOnly(a) && b <= 9) || (tensOnly(b) && a <= 9))),
      () => pairs(R(11, 98), R(1, 9), (a, b) => u(a) >= 1 && u(a) + b <= 9),
      () => pairs(R(11, 89), R(1, 9), (a, b) => u(a) + b >= 10),
      () => pairs(R(10, 89), R(10, 89), (a, b) => a + b <= 99 && u(a) + u(b) <= 9 && (u(a) > 0 || u(b) > 0)),
      () => pairs(R(11, 89), R(11, 89), (a, b) => a + b <= 99 && u(a) + u(b) >= 10)
    ],
    sub: [
      () => pairs(R(2, 10), R(1, 2), (a, b) => b <= a),
      () => pairs(R(2, 10), R(1, 10), (a, b) => b <= a),
      () => R(1, 10).map(n => [10, n]),
      () => pairs(R(2, 20), R(1, 10), (a, b) => a === 2 * b || (b === 10 && a > 10)),
      () => pairs(R(11, 18), R(2, 9), (a, b) => u(a) < b),
      () => pairs(R(10, 99), R(1, 90), (a, b) => b <= a && ((tensOnly(a) && tensOnly(b)) || (b <= 9 && u(a) === b))),
      () => pairs(R(11, 99), R(1, 9), (a, b) => u(a) >= 1 && b <= u(a)),
      () => pairs(R(20, 98), R(1, 9), (a, b) => u(a) < b),
      () => pairs(R(11, 99), R(10, 99), (a, b) => b < a && u(a) >= u(b) && (u(a) > 0 || u(b) > 0)),
      () => pairs(R(21, 98), R(11, 89), (a, b) => b < a && u(a) < u(b))
    ]
  }[OP];
  const EXAMPLES = {
    add: ['6 + 2', '4 + 5', '7 + 7', '3 + 7', '8 + 5', '30 + 40', '23 + 4', '28 + 5', '23 + 45', '38 + 47'],
    sub: ['7 − 2', '9 − 4', '10 − 6', '14 − 7', '13 − 5', '70 − 30', '27 − 4', '32 − 5', '58 − 23', '52 − 27']
  }[OP];

  if (typeof document === 'undefined') { module.exports = { OP, POOLS, calc }; return; }   // lets the pools be tested in Node

  const T = {
    es: {
      title: OP === 'add' ? 'Sumas' : 'Restas',
      lead: 'Elige un nivel. Acierta las 10 preguntas para abrir el siguiente.',
      names: OP === 'add'
        ? ['Sumar 1 y 2', 'Sumas hasta 10', 'Dobles', 'Amigos del 10', 'Pasar de 10', 'Decenas', 'Dos cifras más una, sin llevar', 'Dos cifras más una, llevando', 'Dos cifras más dos, sin llevar', 'Dos cifras más dos, llevando']
        : ['Restar 1 y 2', 'Restas hasta 10', 'Restar de 10', 'Mitades y quitar 10', 'Pasar por el 10', 'Decenas', 'Dos cifras menos una, sin llevar', 'Dos cifras menos una, llevando', 'Dos cifras menos dos, sin llevar', 'Dos cifras menos dos, llevando'],
      level: n => 'Nivel ' + n, back: '← Niveles', menu: '← Juegos', next: 'Siguiente', check: 'OK', del: 'Borrar',
      good: ['¡Muy bien!', '¡Eso es!', '¡Genial!', '¡Correcto!'],
      bad: (a, b, p) => 'Casi. ' + a + ' ' + SIGN + ' ' + b + ' = ' + p + '. Te la pregunto otra vez luego.',
      done: n => '¡Nivel ' + n + ' completado!', allDone: '¡Has completado todos los niveles!',
      miss: k => k === 0 ? 'Sin fallos.' : k === 1 ? '1 fallo.' : k + ' fallos.',
      nextLevel: 'Siguiente nivel', again: 'Repetir', home: 'Todos los niveles',
      sound: on => 'Sonido: ' + (on ? 'sí' : 'no'),
      seeProg: 'Ver progreso', prog: 'Progreso', byLevel: 'Por nivel', chart: 'Niveles 1 a 5, operación por operación',
      lgOk: 'Hecha', lgTwin: 'Hecha por su pareja (2 + 3 = 3 + 2)', lgMiss: 'Fallada, aún sin acertar', lgNone: 'Sin hacer',
      overall: (r, n, pc) => 'Aciertos en total: ' + pc + ' % (' + r + ' de ' + n + ' respuestas).',
      hint: 'En cada casilla: aciertos (✓) y fallos (✗). La barra de abajo es la proporción.'
    },
    en: {
      title: OP === 'add' ? 'Addition' : 'Subtraction',
      lead: 'Pick a level. Get all 10 questions right to open the next one.',
      names: OP === 'add'
        ? ['Adding 1 and 2', 'Sums up to 10', 'Doubles', 'Making 10', 'Going past 10', 'Tens', 'Two digits plus one, no carrying', 'Two digits plus one, carrying', 'Two digits plus two, no carrying', 'Two digits plus two, carrying']
        : ['Taking away 1 and 2', 'Within 10', 'Taking away from 10', 'Halves and minus 10', 'Back past 10', 'Tens', 'Two digits minus one, no carrying', 'Two digits minus one, carrying', 'Two digits minus two, no carrying', 'Two digits minus two, carrying'],
      level: n => 'Level ' + n, back: '← Levels', menu: '← Games', next: 'Next', check: 'OK', del: 'Delete',
      good: ['Well done!', 'That\'s it!', 'Great!', 'Correct!'],
      bad: (a, b, p) => 'Almost. ' + a + ' ' + SIGN + ' ' + b + ' = ' + p + '. I\'ll ask you this one again later.',
      done: n => 'Level ' + n + ' done!', allDone: 'You have finished every level!',
      miss: k => k === 0 ? 'No mistakes.' : k === 1 ? '1 mistake.' : k + ' mistakes.',
      nextLevel: 'Next level', again: 'Play again', home: 'All levels',
      sound: on => 'Sound: ' + (on ? 'on' : 'off'),
      seeProg: 'See progress', prog: 'Progress', byLevel: 'By level', chart: 'Levels 1 to 5, one by one',
      lgOk: 'Done', lgTwin: 'Done through its pair (2 + 3 = 3 + 2)', lgMiss: 'Missed, not right yet', lgNone: 'Not tried',
      overall: (r, n, pc) => 'Right overall: ' + pc + '% (' + r + ' of ' + n + ' answers).',
      hint: 'In each square: right (✓) and wrong (✗) answers. The bar underneath is the proportion.'
    }
  };

  // ---------- saved data (this browser only) ----------
  const KEY = (OP === 'add' ? 'sumas' : 'restas') + '-notebook-v1';
  const PREFS = 'mathgames-prefs-v1';          // language and sound, shared by the games
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const save = Object.assign({ stars: {}, levels: {}, facts: {} }, read(KEY));
  ['stars', 'levels', 'facts'].forEach(k => { if (!save[k] || typeof save[k] !== 'object') save[k] = {}; });
  const prefs = Object.assign({ lang: null, sound: true }, read(PREFS));
  if (prefs.lang !== 'es' && prefs.lang !== 'en') prefs.lang = /^en/i.test(navigator.language || '') ? 'en' : 'es';
  const persist = () => write(KEY, save);

  const $ = id => document.getElementById(id);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const starsOf = k => save.stars[k] | 0;
  const unlocked = k => k === 1 || starsOf(k) > 0 || starsOf(k - 1) > 0;
  const starHtml = k => '<b>' + '★'.repeat(k) + '</b>' + '★'.repeat(3 - k);
  const cnt = (o, k) => { const f = o[k] || {}; return { r: f.r | 0, w: f.w | 0 }; };
  const levelStat = k => cnt(save.levels, k);
  const fact = (a, b) => cnt(save.facts, a + ',' + b);
  function record(level, a, b, right) {
    const s = levelStat(level); right ? s.r++ : s.w++; save.levels[level] = s;
    if (level < STACK_FROM) { const f = fact(a, b); right ? f.r++ : f.w++; save.facts[a + ',' + b] = f; }
    persist();
  }
  // ok: answered right itself. twin: only its mirror (b + a) was answered right. miss: tried, never right.
  function status(a, b) {
    const f = fact(a, b), m = OP === 'add' ? fact(b, a) : { r: 0, w: 0 };
    return f.r ? 'ok' : m.r ? 'twin' : (f.w || m.w) ? 'miss' : '';
  }

  // Everything needed to redraw the screen; plain JSON so it survives a page update.
  let state = { screen: 'home', level: 1, queue: [], cur: [1, 1], options: [], picked: null, digits: [null, null], active: 1, done: 0, mistakes: 0, lastStars: 0, praise: 0 };
  let timer = null;

  function makeOptions(a, b) {
    const p = calc(a, b), c = new Set();
    [p + 1, p - 1, p + 2, p - 2, p + 10, p - 10, OP === 'add' ? Math.abs(a - b) : a + b].forEach(v => { if (v >= 0 && v !== p) c.add(v); });
    return shuffle([p, ...shuffle([...c]).slice(0, 3)]);
  }

  let ac = null;
  function tone(notes) {
    if (!prefs.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      let t = ac.currentTime;
      notes.forEach(([f, d]) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.8;
      });
    } catch (e) {}
  }

  // ---------- game flow ----------
  function startLevel(k) {
    Object.assign(state, { screen: 'play', level: k, queue: shuffle(POOLS[k - 1]()).slice(0, 10), done: 0, mistakes: 0 });
    nextQuestion();
  }
  function nextQuestion() {
    clearTimeout(timer);
    if (!state.queue.length) return finish();
    state.cur = state.queue.shift();
    state.options = makeOptions(state.cur[0], state.cur[1]);
    Object.assign(state, { picked: null, digits: [null, null], active: 1 });
    render();
  }
  function answer(v) {
    if (state.screen !== 'play' || state.picked !== null) return;
    const [a, b] = state.cur, right = v === calc(a, b);
    state.picked = v;
    record(state.level, a, b, right);
    if (right) {
      state.done++; state.praise = Math.floor(Math.random() * 4);
      tone([[660, 0.12], [880, 0.2]]);
      timer = setTimeout(nextQuestion, 1100);
    } else {
      state.mistakes++; state.queue.push(state.cur);
      tone([[196, 0.3]]);
    }
    render();
    $('nextBtn').focus();
  }
  function finish() {
    const s = state.mistakes === 0 ? 3 : state.mistakes <= 2 ? 2 : 1;
    state.lastStars = s; state.screen = 'result';
    if (s > starsOf(state.level)) { save.stars[state.level] = s; persist(); }
    tone([[523, 0.14], [659, 0.14], [784, 0.14], [1047, 0.35]]);
    render();
  }
  function goHome() { clearTimeout(timer); state.screen = 'home'; render(); }

  // Stacked answers are typed the way they are worked out: units first, then tens.
  function typeDigit(n) {
    if (state.picked !== null) return;
    state.digits[state.active] = n;
    if (state.active === 1) state.active = 0;
    render();
  }
  function eraseDigit() {
    if (state.picked !== null) return;
    if (state.digits[0] !== null) { state.digits[0] = null; state.active = 0; }
    else { state.digits[1] = null; state.active = 1; }
    render();
  }
  function checkDigits() {
    if (state.picked !== null || state.digits[1] === null) return;
    answer((state.digits[0] || 0) * 10 + state.digits[1]);
  }

  // ---------- drawing ----------
  function render() {
    const t = T[prefs.lang], k = state.level, [a, b] = state.cur, p = calc(a, b);
    document.documentElement.lang = prefs.lang;
    document.title = t.title;
    $('menuLink').textContent = t.menu;
    $('langEs').setAttribute('aria-pressed', prefs.lang === 'es'); $('langEn').setAttribute('aria-pressed', prefs.lang === 'en');
    $('soundBtn').textContent = t.sound(prefs.sound); $('soundBtn').setAttribute('aria-pressed', !!prefs.sound);
    ['home', 'play', 'result', 'progress'].forEach(s => { $(s).hidden = state.screen !== s; });

    if (state.screen === 'home') {
      $('hTitle').textContent = t.title; $('hLead').textContent = t.lead; $('progBtn').textContent = t.seeProg;
      let total = 0;
      document.querySelectorAll('.tile').forEach(el => {
        const n = +el.dataset.level; total += starsOf(n);
        el.disabled = !unlocked(n);
        el.querySelector('.tile-k').textContent = t.level(n);
        el.querySelector('.tile-d').textContent = t.names[n - 1];
        el.querySelector('.stars').innerHTML = starHtml(starsOf(n));
        el.setAttribute('aria-label', t.level(n) + ': ' + t.names[n - 1] + ', ' + starsOf(n) + ' / 3');
      });
      $('totalStars').textContent = total;
    }

    if (state.screen === 'play') {
      const answered = state.picked !== null, right = state.picked === p, stack = k >= STACK_FROM;
      $('play').style.setProperty('--c', 'var(--l' + k + ')');
      $('backBtn').textContent = t.back; $('pTitle').textContent = t.level(k) + ' · ' + t.names[k - 1]; $('pCount').textContent = state.done + ' / 10';
      [...$('steps').children].forEach((el, i) => el.classList.toggle('on', i < state.done));
      $('frames').hidden = stack; $('eq').hidden = stack; $('opts').hidden = stack;
      $('stack').hidden = !stack; $('pad').hidden = !stack || answered;

      if (!stack) {
        // Counters: a sum shows both groups; a subtraction crosses out what is taken away.
        document.querySelectorAll('#frames i').forEach((el, i) => {
          el.className = OP === 'add' ? (i < a ? 'a' : i < a + b ? 'b' : '') : (i < a - b ? 'a' : i < a ? 'x' : '');
        });
        $('eqA').textContent = a; $('eqS').textContent = SIGN; $('eqB').textContent = b;
        $('eqP').textContent = answered ? p : '?'; $('eqP').classList.toggle('shown', answered);
        [...$('opts').children].forEach((el, i) => {
          const v = state.options[i];
          el.textContent = v; el.disabled = answered;
          el.classList.toggle('good', answered && v === p);
          el.classList.toggle('bad', answered && v === state.picked && !right);
        });
      } else {
        const tens = n => n >= 10 ? Math.floor(n / 10) : '';
        const unitsIn = answered || state.digits[1] !== null;
        const carry = (OP === 'add' ? u(a) + u(b) >= 10 : u(a) < u(b)) && unitsIn;   // the "llevada", shown once the units are written
        const shown = answered ? [tens(p), u(p)] : state.digits.map(d => d === null ? '' : d);
        const box = i => '<button type="button" class="box' + (answered ? ' shown' : state.active === i ? ' active' : '') + '" data-i="' + i + '"' + (answered ? ' disabled' : '') + '>' + shown[i] + '</button>';
        $('stack').innerHTML =
          '<span></span><span class="cy">' + (OP === 'add' && carry ? 1 : '') + '</span><span class="cy"></span>' +
          '<span></span><span>' + tens(a) + '</span><span>' + u(a) + '</span>' +
          '<span>' + SIGN + '</span><span class="bt' + (b < 10 ? ' solo' : '') + '">' + (OP === 'sub' && carry ? '<small>1</small>' : '') + tens(b) + '</span><span>' + u(b) + '</span>' +
          '<i class="rule"></i><span></span>' + box(0) + box(1);
        $('stack').setAttribute('aria-label', a + ' ' + SIGN + ' ' + b);
        document.querySelectorAll('#pad .key').forEach(el => { if (el.dataset.k === 'ok') { el.textContent = t.check; el.disabled = state.digits[1] === null; } if (el.dataset.k === 'del') el.setAttribute('aria-label', t.del); });
      }
      $('say').className = 'say' + (answered ? (right ? ' good' : ' bad') : '');
      $('say').textContent = !answered ? '' : right ? t.good[state.praise] : t.bad(a, b, p);
      $('nextBtn').textContent = t.next; $('nextBtn').hidden = !answered;
    }

    if (state.screen === 'result') {
      const all = LEVELS.every(n => starsOf(n) > 0);
      $('result').style.setProperty('--c', 'var(--l' + k + ')');
      $('rStars').innerHTML = starHtml(state.lastStars);
      $('rTitle').textContent = k === 10 && all ? t.allDone : t.done(k);
      $('rNote').textContent = t.miss(state.mistakes);
      $('rNext').textContent = t.nextLevel; $('rNext').hidden = k >= 10;
      $('rAgain').textContent = t.again; $('rHome').textContent = t.home;
    }

    if (state.screen === 'progress') {
      $('pgBack').textContent = t.back; $('pgTitle').textContent = t.prog;
      $('pgByLevel').textContent = t.byLevel; $('pgChart').textContent = t.chart; $('pgHint').textContent = t.hint;
      $('lgOk').textContent = t.lgOk; $('lgTwin').textContent = t.lgTwin; $('lgMiss').textContent = t.lgMiss; $('lgNone').textContent = t.lgNone;
      $('lgTwinItem').hidden = OP !== 'add';
      const counts = (f, n) => n ? '<span class="r">✓' + f.r + '</span>' + (f.w ? '<span class="w">✗' + f.w + '</span>' : '') : '';
      let allR = 0, allN = 0;
      $('lvList').innerHTML = LEVELS.map(n => {
        const s = levelStat(n), tot = s.r + s.w; allR += s.r; allN += tot;
        return '<li class="' + (starsOf(n) ? 'done' : '') + '" style="--c:var(--l' + n + ')"><span class="lk">' + n + '</span><span class="ln">' + t.names[n - 1] + '</span>' +
          '<span class="stars">' + starHtml(starsOf(n)) + '</span><span class="lc">' + counts(s, tot).replace('</span><span', '</span> <span') + '</span>' +
          (tot ? '<b class="lb" style="--g:' + Math.round(100 * s.r / tot) + '%"></b>' : '') + '</li>';
      }).join('');
      $('pgOverall').textContent = allN ? t.overall(allR, allN, Math.round(100 * allR / allN)) : '';
      let h = '<span class="ph">' + SIGN + '</span>' + CHART.cols.map(c => '<span class="ph">' + c + '</span>').join('');
      CHART.rows.forEach(x => {
        h += '<span class="ph">' + x + '</span>';
        CHART.cols.forEach(y => {
          if (!CHART.valid.has(x + ',' + y)) { h += '<span></span>'; return; }
          const f = fact(x, y), n = f.r + f.w, st = status(x, y);
          h += '<span class="pc' + (st ? ' ' + st : '') + '" title="' + x + ' ' + SIGN + ' ' + y + '">' + counts(f, n) + (n ? '<b style="--g:' + Math.round(100 * f.r / n) + '%"></b>' : '') + '</span>';
        });
      });
      $('pgrid').innerHTML = h;
    }
  }

  // The chart covers every question of the small-sum levels (1 to 5).
  const CHART = (() => {
    const valid = new Set(), rows = new Set(), cols = new Set();
    for (let k = 1; k < STACK_FROM; k++) POOLS[k - 1]().forEach(([a, b]) => { valid.add(a + ',' + b); rows.add(a); cols.add(b); });
    const sort = s => [...s].sort((x, y) => x - y);
    return { valid, rows: sort(rows), cols: sort(cols) };
  })();

  // ---------- page ----------
  const tile = k => '<button class="tile" type="button" data-level="' + k + '" style="--c:var(--l' + k + ')"><span class="tile-k"></span><span class="tile-n">' + EXAMPLES[k - 1] + '</span><span class="tile-d"></span><span class="stars" aria-hidden="true"></span><svg aria-hidden="true"><use href="#lock"/></svg></button>';
  const key = (k, label, cls) => '<button class="key' + (cls || '') + '" type="button" data-k="' + k + '">' + label + '</button>';
  $('app').innerHTML =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="lock" viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="currentColor"/></symbol></svg>' +
    '<div class="bar"><a class="chip menu" id="menuLink" href="../index.html"></a>' +
      '<div class="seg" role="group" aria-label="Idioma / Language"><button class="chip" id="langEs" type="button">ES</button><button class="chip" id="langEn" type="button">EN</button></div>' +
      '<button class="chip" id="soundBtn" type="button"></button></div>' +
    '<main id="home"><h1><span id="hTitle"></span></h1><p class="lead" id="hLead"></p>' +
      '<p class="total"><span><span id="totalStars">0</span> / 30 <span class="gold">★</span></span><button class="chip" id="progBtn" type="button"></button></p>' +
      '<div class="tiles" id="tiles">' + LEVELS.map(tile).join('') + '</div></main>' +
    '<main id="play" hidden><div class="phead"><button class="chip" id="backBtn" type="button"></button><h2 id="pTitle"></h2><span class="count" id="pCount"></span></div>' +
      '<div class="steps" id="steps" aria-hidden="true">' + '<i></i>'.repeat(10) + '</div>' +
      '<div class="stage">' +
        '<div class="frames" id="frames" aria-hidden="true"><div class="frame">' + '<i></i>'.repeat(10) + '</div><div class="frame">' + '<i></i>'.repeat(10) + '</div></div>' +
        '<div class="stack" id="stack" role="group" hidden></div>' +
        '<div class="side">' +
          '<p class="eq" id="eq"><span id="eqA"></span> <span id="eqS"></span> <span id="eqB"></span> = <span class="p" id="eqP">?</span></p>' +
          '<div class="opts" id="opts">' + '<button class="opt" type="button"></button>'.repeat(4) + '</div>' +
          '<div class="pad" id="pad" hidden>' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => key(n, n)).join('') + key('del', '⌫') + key(0, 0) + key('ok', 'OK', ' ok') + '</div>' +
          '<p class="say" id="say" aria-live="polite"></p><button class="btn" id="nextBtn" type="button" hidden></button>' +
        '</div></div></main>' +
    '<main id="result" class="result" hidden><p class="big" id="rStars" aria-hidden="true"></p><h2><span id="rTitle"></span></h2><p class="say" id="rNote" style="min-height:0;margin-top:8px"></p>' +
      '<div class="acts"><button class="btn" id="rNext" type="button"></button><button class="btn ghost" id="rAgain" type="button"></button><button class="btn ghost" id="rHome" type="button"></button></div></main>' +
    '<main id="progress" hidden><div class="phead"><button class="chip" id="pgBack" type="button"></button><h2 id="pgTitle"></h2></div>' +
      '<p class="note"><b id="pgOverall"></b></p>' +
      '<h3 class="sub" id="pgByLevel"></h3><ul class="lv" id="lvList"></ul>' +
      '<h3 class="sub" id="pgChart"></h3><p class="note" id="pgHint" style="margin:0 0 10px"></p>' +
      '<div class="pgrid' + (OP === 'sub' ? ' wide' : '') + '" id="pgrid" style="grid-template-columns:repeat(' + (CHART.cols.length + 1) + ',1fr)"></div>' +
      '<ul class="legend"><li><i class="pc ok"></i><span id="lgOk"></span></li><li id="lgTwinItem"><i class="pc twin"></i><span id="lgTwin"></span></li><li><i class="pc miss"></i><span id="lgMiss"></span></li><li><i class="pc"></i><span id="lgNone"></span></li></ul></main>';

  $('tiles').addEventListener('click', e => { const el = e.target.closest('.tile'); if (el && !el.disabled) startLevel(+el.dataset.level); });
  [...$('opts').children].forEach((el, i) => el.addEventListener('click', () => answer(state.options[i])));
  $('pad').addEventListener('click', e => {
    const el = e.target.closest('.key'); if (!el) return;
    el.dataset.k === 'ok' ? checkDigits() : el.dataset.k === 'del' ? eraseDigit() : typeDigit(+el.dataset.k);
  });
  $('stack').addEventListener('click', e => { const el = e.target.closest('.box'); if (el && state.picked === null) { state.active = +el.dataset.i; render(); } });
  $('nextBtn').addEventListener('click', nextQuestion);
  $('backBtn').addEventListener('click', goHome);
  $('pgBack').addEventListener('click', goHome);
  $('rHome').addEventListener('click', goHome);
  $('progBtn').addEventListener('click', () => { state.screen = 'progress'; render(); });
  $('rAgain').addEventListener('click', () => startLevel(state.level));
  $('rNext').addEventListener('click', () => startLevel(Math.min(10, state.level + 1)));
  const setLang = l => { prefs.lang = l; write(PREFS, prefs); render(); };
  $('langEs').addEventListener('click', () => setLang('es'));
  $('langEn').addEventListener('click', () => setLang('en'));
  $('soundBtn').addEventListener('click', () => { prefs.sound = !prefs.sound; write(PREFS, prefs); render(); if (prefs.sound) tone([[660, 0.12]]); });
  addEventListener('keydown', e => {
    if (state.screen !== 'play' || state.picked !== null || e.ctrlKey || e.metaKey || e.altKey) return;
    if (state.level < STACK_FROM) { if (e.key >= '1' && e.key <= '4') answer(state.options[+e.key - 1]); return; }
    if (e.key >= '0' && e.key <= '9') { e.preventDefault(); typeDigit(+e.key); }
    else if (e.key === 'Backspace') { e.preventDefault(); eraseDigit(); }
    else if (e.key === 'Enter') { e.preventDefault(); checkDigits(); }
  });

  function start(d) {
    if (d && d.screen && Array.isArray(d.queue) && Array.isArray(d.cur) && Array.isArray(d.digits)) state = Object.assign(state, d);
    render();
  }
  window.claude?.hot?.snapshot(() => state);
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
})();
