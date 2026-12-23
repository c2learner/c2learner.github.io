/* Brightword: the page for visitors who are not signed in. A magazine that scrolls. */
(function () {
  'use strict';
  const I = 'assets/img/';
  /* phones get their own lighter pictures (name-m.webp) */
  const small = () => matchMedia('(max-width: 860px)').matches, LIGHT = new Set(['poppy', 'typewriter', 'tulip-stem', 'phone', 'watch', 'bouquet-tall']);
  const pick = n => I + n + (small() && LIGHT.has(n) ? '-m' : '') + '.webp';
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (v, a, b) => clamp((v - a) / (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const back = t => { const c = 1.35; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  /* each has a recording by a real British and a real American speaker, in assets/audio */
  const WORDS = [
    { w: 'poetic justice', f: 'poetic-justice', d: 'when someone gets exactly what they deserve', e: ['He overslept on the day he banned alarm clocks. ', 'Poetic justice', '.'] },
    { w: 'for crying out loud', f: 'for-crying-out-loud', d: 'said when you are annoyed or have run out of patience', e: ['For crying out loud', ', just tell me the answer!'], hot: 0 },
    { w: 'sinking feeling', f: 'sinking-feeling', d: 'the feeling that something bad is about to happen', e: ['I got that ', 'sinking feeling', ' when I turned the page and saw part two.'] },
    { w: 'witching hour', f: 'witching-hour', d: 'midnight, when strange things are said to happen', e: ['She always writes her essays at the ', 'witching hour', '.'] },
  ];
  /* word, part of speech, transcription, meaning, example */
  const TYPED = [
    ['serendipity', 'noun', 'ˌserənˈdɪpəti', 'finding something good by chance', 'We met by pure serendipity.'],
    ['outlandish', 'adjective', 'aʊtˈlændɪʃ', 'very strange and unusual', 'He turned up in an outlandish hat.'],
    ['kerfuffle', 'noun', 'kəˈfʌfl', 'noise and fuss about very little', 'What was all that kerfuffle about?'],
    ['nitpick', 'verb', 'ˈnɪtpɪk', 'to criticise tiny, unimportant details', 'Don’t nitpick, read the whole essay.'],
    ['mellifluous', 'adjective', 'məˈlɪfluəs', 'smooth and pleasant to listen to', 'She has a mellifluous voice.'],
    ['skulduggery', 'noun', 'skʌlˈdʌɡəri', 'secret and dishonest behaviour', 'The vote was full of skulduggery.'],
    ['flabbergasted', 'adjective', 'ˈflæbəɡɑːstɪd', 'extremely surprised', 'I was flabbergasted by my result.'],
    ['nonchalant', 'adjective', 'ˈnɒnʃələnt', 'calm, as if nothing matters', 'He gave a nonchalant shrug.'],
    ['conundrum', 'noun', 'kəˈnʌndrəm', 'a confusing and difficult problem', 'Where to live is a real conundrum.'],
    ['gobbledygook', 'noun', 'ˈɡɒbldiɡuːk', 'language nobody can understand', 'The contract was pure gobbledygook.'],
    ['ephemeral', 'adjective', 'ɪˈfemərəl', 'lasting for a very short time', 'Fame on the internet is ephemeral.'],
    ['lackadaisical', 'adjective', 'ˌlækəˈdeɪzɪkl', 'without energy or effort', 'His revision was lackadaisical.'],
  ];

  /* the melting watch: one picture, bent in a shader; the hands are drawn in the same space, so they melt too */
  const WATCH = `#version 300 es
precision highp float; uniform sampler2D T; uniform vec2 R; uniform vec4 Q; uniform float M, H; out vec4 o;
float hand(vec2 q, float a, float l, float w){ vec2 d = vec2(sin(a),-cos(a)); float t = dot(q,d); float s = abs(dot(q,vec2(-d.y,d.x))); float k = clamp(t/l,0.,1.); float bulge = w*(.45+1.15*exp(-pow((k-.62)/.13,2.)))*(1.-smoothstep(.72,1.,k)*.86); return max(s-bulge, max(-t-.045, t-l)); }
/* the watch melts straight down: it hangs from its crown and the lower half runs, one wide heavy lobe and a smaller one beside it.
   The bends are wide, so the numerals stretch and never tear */
float lobe(float x){ return .12 + .19*exp(-pow(abs(x-.10)/.36,3.)) + .05*exp(-pow((x+.33)/.12,2.)); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, R.y-gl_FragCoord.y); vec2 q = (p-Q.xy)/Q.z - vec2(.5,.76);
  float y0 = q.y, run = max(y0+.16,0.); float w = run*run/(run+.34);
  float L = lobe(q.x); q.y -= M*w*L*1.75;
  float mid = exp(-pow((y0-.10)/.30,2.)), low = smoothstep(.25,1.05,y0);
  q.x *= 1. - M*(.09*mid - .24*low); q.x += M*.030*sin(y0*4.2)*smoothstep(-.1,.5,y0);
  vec2 uv = vec2(q.x+.5, (q.y+.76)/1.2544);
  vec4 c = texture(T, clamp(uv,.002,.998));
  vec2 su = uv + vec2(.055,-.06); float sh = textureLod(T, clamp(su,.002,.998), 5.2).a * .55; vec2 sf = smoothstep(vec2(-.02),vec2(.09),su)*smoothstep(vec2(-.02),vec2(.09),1.-su); sh *= sf.x*sf.y;
  vec2 e = smoothstep(vec2(0.),vec2(.004),uv)*smoothstep(vec2(0.),vec2(.004),1.-uv); c.a *= e.x*e.y; if(c.a<.004){ o=vec4(vec3(.12,.012,.024)*sh,sh); return; }
  c.rgb = pow(c.rgb, vec3(.86,.88,.92))*1.05;
  vec2 h = vec2(uv.x-.498,(uv.y-.6085)*1.2544); float px = fwidth(h.x)*1.2;
  float hh = hand(h, H/12., .185, .013), mm = hand(h, H, .285, .0095);
  float sd = min(hand(h-vec2(.004,.007), H/12., .185, .016), hand(h-vec2(.004,.007), H, .285, .012));
  c.rgb *= 1.-.30*smoothstep(.012,-.004,sd);
  float ink = max(smoothstep(px,-px,hh), smoothstep(px,-px,mm));
  c.rgb = mix(c.rgb, vec3(.115,.043,.032), ink);
  float hub = length(h); c.rgb = mix(c.rgb, mix(vec3(.62,.35,.2),vec3(.30,.14,.08),smoothstep(.004,.026,length(h+vec2(.006,.008)))), smoothstep(.026+px,.026-px,hub));
  /* light follows the folds: a face that turns down goes darker, one that turns up catches the lamp */
  float r = length(h)/.49, rim = smoothstep(.80,.90,r);
  float slope = (lobe(q.x+.02)-lobe(q.x-.02))/.04, wet = smoothstep(.0,.55,y0);
  c.rgb *= 1. + M*wet*clamp(slope*.75,-.34,.30)*mix(.45,1.,rim);
  c.rgb += M*rim*wet*vec3(.62,.44,.27)*(.34*smoothstep(.0,.8,slope) + .30*exp(-pow((r-.95)/.028,2.))*smoothstep(.2,.8,h.y/.49));
  o = vec4(c.rgb*c.a + vec3(.12,.012,.024)*sh*(1.-c.a), c.a + sh*(1.-c.a));
}`;

  window.BrightLanding = function ({ h, start, signIn, speak }) {
    const still = calm(), T = [], every = (f, ms) => { const t = setInterval(f, ms); T.push(t); return t; };
    const img = (n, cls, alt, w, hh, eager) => h('img', { src: pick(n), class: cls, alt: alt || '', width: w, height: hh, loading: eager ? 'eager' : 'lazy', decoding: 'async', fetchpriority: eager ? 'high' : null, draggable: 'false' });
    const jump = id => ev => { ev.preventDefault(); const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); };
    const cta = (text, cls) => h('button', { class: 'bw-btn ' + (cls || ''), type: 'button', onclick: start }, text);

    /* ---------- nav ---------- */
    const nav = h('header', { class: 'bw-nav' }, h('a', { class: 'bw-word', href: '#', onclick: ev => { ev.preventDefault(); window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); } }, 'Brightword'),
      h('nav', { class: 'bw-links', 'aria-label': 'On this page' }, h('a', { href: '#', onclick: jump('bw-teach') }, 'For teachers'), h('a', { href: '#', onclick: jump('bw-exams') }, 'Exams'), h('a', { href: '#', onclick: jump('bw-prices') }, 'Prices')),
      h('button', { class: 'bw-in', type: 'button', onclick: signIn }, 'Sign in'));

    /* ---------- 1 hero ---------- */
    const poppy = img('poppy', 'bw-poppy', '', 1122, 1533, true), fly = img('fly', 'bw-fly', '', 287, 220, true);
    const w1 = h('span', { class: 'l h1a' }, 'Words'), w2 = h('span', { class: 'l h1b' }, h('span', { class: 'that' }, 'that'), ' ', h('span', { class: 'stay' }, 'stay'));
    const hero = h('section', { class: 'bw-hero', 'data-tone': 'light' },
      h('h1', { class: 'bw-h1', 'aria-label': 'Words that stay' }, w1, w2),
      h('div', { class: 'bw-hang' }, poppy), fly,
      h('div', { class: 'bw-lede' }, h('p', {}, 'A home for English courses. Teachers build one in minutes. Students learn with spaced repetition, games and speaking tasks, and remember the words for good.'),
        h('div', { class: 'bw-row' }, cta('Start free for 14 days'), h('span', { class: 'bw-note' }, 'Students never pay.'))));

    /* ---------- 2 the painting and the glass card ---------- */
    let wi = 0, voice = null;
    /* a person's recording; the browser's own voice only if the file cannot be played */
    const play = (x, acc) => { if (msg) msg.pause(); if (voice) voice.pause(); voice = new Audio('assets/audio/' + x.f + '-' + acc.toLowerCase() + '.mp3'); const a = voice; let fell = false; const fall = e => { if (fell || a !== voice || (e && e.name === 'AbortError')) return; fell = true; speak(x.w, acc); }; a.onerror = () => fall(); a.play().catch(fall); };
    const face = h('div', { class: 'gc-face' });
    const card = h('div', { class: 'glasscard', role: 'group', 'aria-label': 'Try a word card' }, face);
    const say = (acc, t) => h('button', { class: 'gc-say', type: 'button', 'aria-label': 'Listen, ' + acc, onclick: () => play(t, acc) }, h('svg-play'), acc);
    function drawCard(open, enter) {
      const x = WORDS[wi];
      const grade = (t, when) => h('button', { type: 'button', onclick: () => { face.classList.add('out'); setTimeout(() => { wi = (wi + 1) % WORDS.length; drawCard(false, true); }, still ? 0 : 170); } }, h('b', {}, t), h('span', {}, when));
      face.replaceChildren(...[
        h('div', { class: 'gc-w' }, x.w),
        h('div', { class: 'gc-prons' }, say('UK', x), say('US', x)),
        open ? h('div', { class: 'gc-open' }, h('p', { class: 'gc-d' }, x.d), h('p', { class: 'gc-e' }, x.e.map((s, i) => i % 2 === (x.hot === 0 ? 0 : 1) ? h('b', {}, s) : s)))
          : h('button', { class: 'gc-show', type: 'button', onclick: () => { drawCard(true); const b = face.querySelector('.gc-g button:nth-child(3)'); if (b) b.focus({ preventScroll: true }); } }, 'Show the meaning'),
        open ? h('div', { class: 'gc-g', role: 'group', 'aria-label': 'How well did you know it?' }, grade('Again', '1 min'), grade('Hard', '1 day'), grade('Good', '4 days'), grade('Easy', '9 days')) : null].filter(Boolean));
      face.querySelectorAll('svg-play').forEach(p => { const s = document.createElement('i'); s.className = 'tri'; p.replaceWith(s); });
      face.classList.remove('out'); if (enter && !still) face.animate([{ opacity: 0, transform: 'translateY(10px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' });
      if (pic) pic.dirty = true; wake();
    }
    const picBox = h('div', { class: 'bw-pic' });
    const look = h('section', { class: 'bw-look', 'data-tone': 'dark' }, h('div', { class: 'bw-pin' }, picBox,
      h('div', { class: 'bw-look-t' }, h('h2', { class: 'bw-h2' }, 'Look closer', h('br'), 'at every word'), h('p', {}, 'Meaning, example and UK and US audio on one card. This one works: open it and grade yourself.')), card));
    let pic = null, raf = 0, still2 = 0; const wake = () => { still2 = 0; if (!raf && page && page.isConnected) raf = requestAnimationFrame(frameLoop); }; let page = null; drawCard(false);
    /* ---------- 3 the watch ---------- */
    const wc = h('canvas', { class: 'bw-watch', 'aria-hidden': 'true' });
    const t1 = h('h2', { class: 'bw-h2 a' }, 'Memory', h('br'), 'melts'), t2 = h('p', { class: 'bw-h2 b' }, 'We wind', h('br'), 'it back');
    const melt = h('section', { class: 'bw-melt', 'data-tone': 'dark' }, h('div', { class: 'bw-pin' }, h('div', { class: 'bw-melt-t' }, t1, t2), wc,
      h('p', { class: 'bw-melt-p' }, 'Every word comes back right before it would be forgotten. A few minutes a day, and the course stays in your head long after the test.')));

    /* ---------- 4 typewriter ---------- */
    const roll = h('div', { class: 'tw-roll', 'aria-hidden': 'true' });
    const slip = cls => { const el = h('div', { class: 'tw-card ' + cls, 'aria-hidden': 'true' }), p = ['w', 'i', 'd', 'e'].map(k => h('span', { class: 'tc-' + k })), n = h('span', { class: 'tc-n' }), a = h('span', { class: 'tc-a' }, h('span', {}, h('i', { class: 'tri' }), 'UK'), h('span', {}, h('i', { class: 'tri' }), 'US')); el.append(n, ...p, a); return { el, fill(x, no) { p[0].textContent = x[0]; p[1].textContent = '/' + x[2] + '/  ' + x[1]; p[2].textContent = x[3]; p[3].textContent = x[4]; n.textContent = 'Card ' + no; } }; };
    const was = slip('was'), now = slip('now');
    const type = h('section', { class: 'bw-type', 'data-tone': 'light' }, h('div', { class: 'tw-head' }, h('h2', { class: 'bw-h2' }, h('span', { class: 'tw-a' }, 'Type the words'), ' ', h('span', { class: 'tw-b' }, 'the course writes itself')),
      h('p', {}, 'Meanings, examples, transcription and recordings are filled in for you. Or import a set from Quizlet, Anki or your notes.')),
      h('div', { class: 'tw-stage' }, was.el, now.el, roll, h('div', { class: 'tw-img' }, img('typewriter', '', 'A red typewriter with a sheet of paper in it', 2200, 1627)), h('div', { class: 'tw-dark', 'data-tone': 'dark' })));

    /* ---------- 5 phone ---------- */
    /* a voice message about Brightword, 36 seconds, in a generated voice. The bars are the loudness of the recording itself */
    const LOUD = [24, 10, 16, 19, 19, 13, 20, 21, 6, 23, 18, 21, 18, 19, 18, 18, 20, 18, 19, 14, 18, 4, 20, 21, 21, 14, 15, 16, 20, 24, 18, 13], LEN = 36.1;
    const bars = LOUD.map(v => h('i', { style: { height: v + 'px' } })), vt = h('span', { class: 'vm-t' }, '0:36'), vb = h('span', { class: 'vm-b' }, h('i', { class: 'tri' }));
    let msg = null, vmT = 0;
    const vmDraw = () => { const at = msg ? msg.currentTime : 0, on = !!msg && !msg.paused, k = at / LEN * bars.length; bars.forEach((x, i) => x.classList.toggle('on', i < k)); vt.textContent = '0:' + String(Math.max(0, Math.round(on || at ? at : 36))).padStart(2, '0'); vm.classList.toggle('playing', on); vm.setAttribute('aria-label', on ? 'Pause the voice message' : 'Play a voice message, 36 seconds'); clearTimeout(vmT); if (on) vmT = setTimeout(vmDraw, 90); };
    const vm = h('button', { class: 'bw-vm', type: 'button', 'aria-label': 'Play a voice message, 36 seconds', onclick: () => { if (!msg) { msg = new Audio('assets/audio/about-brightword.mp3'); msg.onended = () => { msg.currentTime = 0; vmDraw(); }; msg.onpause = msg.onplay = vmDraw; } if (msg.paused) { if (voice) voice.pause(); msg.play().catch(() => {}); } else msg.pause(); } }, vb, h('span', { class: 'vm-w', 'aria-hidden': 'true' }, bars), vt);
    const phone = h('div', { class: 'bw-phone' }, img('phone', '', '', 900, 1559), vm);
    const talk = h('section', { class: 'bw-talk', 'data-tone': 'light' }, phone, h('div', { class: 'bw-talk-t' }, h('h2', { class: 'bw-h2' }, 'They speak', h('br'), 'you ', h('em', {}, 'listen')),
      h('p', {}, 'After every topic students record a voice message and send it to your Telegram, or your assistant’s. You decide how long you check them.')));

    /* ---------- 6 teachers ---------- */
    const tulip = img('tulip-stem', 'bw-tulip', '', 450, 2000);
    const teach = h('section', { class: 'bw-teach', id: 'bw-teach', 'data-tone': 'dark' }, h('h2', { class: 'bw-h2' }, 'Stop making', h('br'), 'cards by hand'), tulip,
      h('div', { class: 'bw-cols' },
        h('div', {}, h('h3', {}, 'One link for a whole group'), h('p', {}, 'Share it in your channel. Students sign up by themselves and you approve each one, so a forwarded link costs you nothing.')),
        h('div', {}, h('h3', {}, 'See who really studies'), h('p', {}, 'Words learned, last activity and test results for every student, with messages right on the site.')),
        h('div', {}, h('h3', {}, 'Exercises in one click'), h('p', {}, 'Texts with gaps, multiple choice and key word transformations, built from the words of each topic.'))));

    /* ---------- 7 exam frames ---------- */
    const gap = (() => { let on = false; const s = h('span', { class: 'fill' }, 'cry'); const b = h('button', { class: 'fr-in fr-gap', type: 'button', 'aria-label': 'The hotel was a far blank from the photos. Show the answer.', onclick: () => { on = !on; b.classList.toggle('on', on); } }, h('span', {}, 'The hotel was a far ', s, ' from the photos.'), h('small', {}, 'Press to fill the gap')); return b; })();
    const frame = (cls, inner, name) => h('figure', { class: 'fr ' + cls }, h('div', { class: 'fr-w' }, inner), name ? h('figcaption', {}, name) : null);
    const exams = h('section', { class: 'bw-exams', id: 'bw-exams', 'data-tone': 'light' }, h('div', { class: 'bw-ex-t' }, h('h2', { class: 'bw-h2' }, 'CPE and CAE,', h('br'), 'in the real format'), h('p', {}, 'Practise the papers the way the exam sets them, with the words your course has just taught.')),
      h('div', { class: 'wall' },
        frame('f1', gap, 'Use of English'),
        frame('f2 slim', h('div', { class: 'fr-in fr-write' }, h('b', {}, '17', h('small', {}, '/20')), h('ul', {}, [['Content', 5], ['Communication', 4], ['Organisation', 4], ['Language', 4]].map(([n, v]) => h('li', {}, n, h('span', {}, v))))), 'Writing, checked at once'),
        frame('f3', h('div', { class: 'fr-in fr-art' }), null),
        frame('f4 slim', h('div', { class: 'fr-in fr-speak' }, h('q', {}, 'Nobody should be allowed to work more than four days a week.'), h('small', {}, 'Argue against it. Two minutes.')), 'Speaking roulette'),
        frame('f5', h('div', { class: 'fr-in fr-form' }, h('b', {}, 'speak'), h('i', {}), h('b', {}, 'unspeakable')), 'Word formation')));

    /* ---------- 8 prices ---------- */
    const price = (n, p, u, t) => h('button', { class: 'pr', type: 'button', onclick: start }, h('span', { class: 'pr-n' }, n), h('span', { class: 'pr-p' }, p, u ? h('small', {}, u) : null), h('span', { class: 'pr-t' }, t));
    const prices = h('section', { class: 'bw-prices', id: 'bw-prices', 'data-tone': 'dark' }, h('div', { class: 'pr-head' }, h('h2', { class: 'bw-h2' }, 'Simple prices'), h('p', {}, '14 days free with everything open. Then choose what fits.')),
      h('div', { class: 'pr-list' }, price('Free', '0 ₽', '', 'Up to 2 students, forever.'), price('Tutor', 'from 590 ₽', 'a month', 'For 5, 10, 20 or 40 of your own students.'), price('Author', '200 ₽', 'a student', 'Paid once for each student who joins your course. No monthly fee, no limit.')));

    /* ---------- 9 end ---------- */
    const endPic = h('div', { class: 'bw-pic' }), b1 = h('button', { class: 'bw-glassbtn', type: 'button', onclick: start }, 'Create an account'), b2 = h('button', { class: 'bw-glassbtn', type: 'button', onclick: signIn }, 'I already have one');
    const end = h('section', { class: 'bw-end', 'data-tone': 'dark' }, endPic, h('div', { class: 'end-in' }, h('h2', { class: 'bw-h2' }, 'Say it like', h('br'), 'you mean it'), h('div', { class: 'bw-row' }, b1, b2)),
      h('footer', { class: 'bw-foot' }, h('span', {}, 'Brightword'), h('a', { href: '#/privacy' }, 'Политика конфиденциальности'), h('a', { href: '#/consent' }, 'Согласие на обработку данных'), h('span', { class: 'cr' }, 'Painting: Jan Davidsz. de Heem, Vase of Flowers, c. 1660, National Gallery of Art. Tulip: Johannes Simon Holtzbecher, c. 1650. Photographs: Unsplash. Voices: Vealhurl, Paul2520, Rubikfreak and others, Wikimedia Commons, CC BY-SA. Voice message: generated with MiniMax.')));

    page = h('div', { class: 'bw' }, nav, hero, look, melt, type, talk, teach, exams, prices, end);

    /* ================= motion: one loop, runs only while the page is on screen ================= */
    const touch = matchMedia('(pointer: coarse)').matches; let y = 0, first = true, atY = 0, W = null, endS = null, hours = 0, meltNow = 0, tone = '', swing = 0, swingV = 0;
    const cols = (p, seed) => { /* the next page arrives in vertical strips, like a cut-up photograph */
      const n = innerWidth < 760 ? 5 : 9; let s = '';
      for (let i = 0; i < n; i++) { const r = (Math.sin((i + 1) * 12.9898 * seed) * 43758.5453) % 1, d = Math.abs(r) * .55, t = inOut(span(p, d, d + .45)), top = (1 - t) * 100; s += `${(i / n * 100).toFixed(3)}% ${top.toFixed(2)}%, ${((i + 1) / n * 100).toFixed(3)}% ${top.toFixed(2)}%, `; }
      return `polygon(${s}100% 100%, 0% 100%)`; };
    /* no WebGL: the same watch as an ordinary picture, it just does not melt */
    function plainWatch() { if (wc.isConnected) wc.replaceWith(img('watch', 'bw-watch flat', '', 900, 1129)); }
    function watchGL() {
      const g = wc.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!window.__shoot }); if (!g) return null;
      const p = window.BrightGlass.program(g, `#version 300 es\nin vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`, WATCH), u = n => g.getUniformLocation(p, n), U = { R: u('R'), Q: u('Q'), M: u('M'), H: u('H') }; let ok = false, key = '';
      window.BrightGlass.picture(pick('watch')).then(im => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); ok = true; key = ''; wake(); }).catch(plainWatch);
      return { draw(m, hr) { if (!ok) return; const D = Math.min(devicePixelRatio || 1, 2), w = Math.round(wc.clientWidth * D), hh = Math.round(wc.clientHeight * D), k = [w, hh, m.toFixed(4), hr.toFixed(3)].join(); if (k === key || !w) return; key = k; if (wc.width !== w || wc.height !== hh) { wc.width = w; wc.height = hh; } g.viewport(0, 0, w, hh);
        const k0 = Math.max(0, m), iw = Math.min(w * (w < hh * .8 ? .7 : .84), hh * (small() ? .88 : .78) / 1.2544) * (1 - (small() ? .24 : .15) * k0), ih = iw * 1.2544; g.uniform2f(U.R, w, hh); g.uniform4f(U.Q, (w - iw) / 2, hh * (small() ? .03 : mix(.10, .085, k0)), iw, ih); g.uniform1f(U.M, m); g.uniform1f(U.H, hr); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); } };
    }
    const near = (r, m = .3) => r.bottom > -innerHeight * m && r.top < innerHeight * (1 + m);
    function frameLoop() {
      raf = 0; if (!page.isConnected) { stop(); return; }
      const vh = innerHeight, vw = innerWidth; y = first || still ? scrollY : mix(y, scrollY, touch ? .45 : .16); if (Math.abs(y - scrollY) < .3) y = scrollY; first = false; const lag = y - scrollY;
      const rect = el => { const r = el.getBoundingClientRect(); return { top: r.top - lag, bottom: r.bottom - lag, height: r.height }; };
      /* hero: the poppy is let down on its stem, then swings away as the page turns */
      if (y < vh * 1.6) { const p = clamp(y / vh, 0, 1.6); if (!still) { poppy.style.transform = `translate3d(${(-9 * p).toFixed(2)}vw,${(30 * p).toFixed(2)}vh,0) rotate(${(p * 24).toFixed(2)}deg)`; w1.style.transform = `translate3d(${(-7 * p).toFixed(2)}vw,0,0)`; w2.style.transform = `translate3d(${(7 * p).toFixed(2)}vw,0,0)`; fly.style.transform = `translate3d(${(p * 34).toFixed(2)}vw,${(-p * 46).toFixed(2)}vh,0) rotate(${(p * 50).toFixed(1)}deg)`; } }
      /* painting */
      let r = rect(look);
      if (near(r)) { const pin = look.firstChild, inP = span(y, vh * .02, vh * .8); pin.style.clipPath = still || inP >= 1 ? 'none' : cols(inP, 1);
        if (!pic) pic = window.BrightGlass.scene(picBox, { src: I + 'bouquet.webp', tall: pick('bouquet-tall'), focus: [0, .42], focusTall: [.5, .1], scrim: true, text: [...look.querySelectorAll('.bw-look-t h2, .bw-look-t p')], lenses: () => [{ el: card, r: 34, rim: 34, dim: .3, blur: .9 }] });
        const s = span(-r.top, -vh, r.height - vh); pic.zoom = still ? 1.04 : mix(1.16, 1.02, inOut(s));
        pic.draw(); }
      /* watch */
      r = rect(melt);
      if (near(r)) { if (!W) { try { W = watchGL(); } catch (e) { W = null; } if (!W) { plainWatch(); W = { draw() {} }; } } const s = clamp(-r.top / (r.height - vh)), a = inOut(span(s, .04, .5)), b = back(span(s, .56, .84)); meltNow = still ? 0 : a * (1 - Math.min(b, 1.06)); hours = still ? 10.15 : 10.15 + 26 * a - 26 * inOut(span(s, .54, .84)); W.draw(meltNow, hours);
        const q = still ? 0 : inOut(span(s, .5, .64)); if (!still) { t1.style.clipPath = `inset(0 0 ${(q * 100).toFixed(1)}% 0)`; t2.style.clipPath = `inset(${((1 - q) * 100).toFixed(1)}% 0 0 0)`; } }
      /* typewriter keeps its own time */
      r = rect(type); typing(near(r, -.25));
      /* phone: a pendulum pushed by scrolling */
      r = rect(talk); if (near(r) && !still) { const push = clamp((scrollY - atY) * .007, -.35, .35); swingV += (-swing * .012 - swingV * .035) + push * .05; swing = clamp(swing + swingV, -9, 9); phone.style.transform = `translate3d(0,${((r.top / vh) * -6).toFixed(2)}vh,0) rotate(${swing.toFixed(3)}deg)`; }
      r = rect(teach); if (near(r) && !still) { const s = span(-r.top, -vh, r.height); teach.style.clipPath = r.top > 0 ? cols(span(-r.top, -vh, -vh * .12), 3) : 'none'; tulip.style.transform = small() ? `rotate(${mix(5, -4, s).toFixed(2)}deg)` : `translate3d(0,${mix(20, -12, s).toFixed(2)}vh,0) rotate(${mix(13, 1, s).toFixed(2)}deg)`; }
      r = rect(end); if (near(r)) { if (!endS) endS = window.BrightGlass.scene(endPic, { src: I + 'bouquet.webp', tall: pick('bouquet-tall'), focus: [0, .95], focusTall: [.3, .98], lenses: () => [{ el: b1, r: 40, rim: 20, dim: .16, blur: 1 }, { el: b2, r: 40, rim: 20, dim: .3, blur: 1 }] }); endS.zoom = still ? 1.1 : mix(1.34, 1.1, span(-r.top, -vh, 0)); endS.draw(); }
      /* the nav reads the page under it */
      let tn = 'light'; for (const s of page.querySelectorAll('[data-tone]')) { const b = s.getBoundingClientRect(); if (b.top <= 44 && b.bottom > 44) tn = s.dataset.tone; } if (tn !== tone) { tone = tn; nav.dataset.on = tn; }
      /* nothing moves: the loop rests and the phone stays cool. Scrolling, a tap or a loaded picture wakes it */
      const busy = y !== scrollY || scrollY !== atY || Math.abs(swing) + Math.abs(swingV) > .02; atY = scrollY; still2 = busy ? 0 : still2 + 1;
      if (still2 < 20) raf = requestAnimationFrame(frameLoop);
    }
    /* typing: a word goes onto the paper, then its card fills itself in. Leaving the screen drops a half-typed word, so two never run together */
    let twOn = false, twT = 0, ti = 0;
    const EASE = 'cubic-bezier(.23,1,.32,1)';
    const at = i => TYPED[((i % TYPED.length) + TYPED.length) % TYPED.length];
    was.fill(at(-1), TYPED.length); now.fill(at(0), 1); roll.append(h('div', { class: 'tw-e' }, at(-1)[0]), h('div', { class: 'tw-e' }, at(0)[0])); ti = 1;
    function typing(on) { if (on === twOn) return; twOn = on; clearTimeout(twT); roll.querySelectorAll('.half').forEach(e => e.remove()); if (on && !still) twT = setTimeout(step, 700); }
    function step() {
      if (!twOn) return; const n = ti, x = at(n), e = h('div', { class: 'tw-e half' }), dots = x[0].length; while (roll.children.length > 2) roll.firstChild.remove(); roll.append(e); let i = 0;
      const key = () => { if (!twOn) return; e.textContent = x[0].slice(0, ++i); if (i < dots) { twT = setTimeout(key, 80 + Math.random() * 95); return; }
        e.classList.remove('half'); ti = n + 1; twT = setTimeout(() => { deal(n); twT = setTimeout(step, 2900); }, 380); };
      twT = setTimeout(key, 260);
    }
    function deal(n) {
      was.fill(at(n - 1), (n - 1) % TYPED.length + 1); now.fill(at(n), n % TYPED.length + 1);
      was.el.animate([{ opacity: 0, transform: 'translate(40px,-14px) rotate(3deg)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
      now.el.animate([{ opacity: 0, transform: 'translate(-60px,50px) rotate(-7deg)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: EASE });
      now.el.querySelectorAll('.tc-i, .tc-d, .tc-e, .tc-a').forEach((el, k) => el.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 -5% 0 0)' }], { duration: 480, delay: 260 + k * 210, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'backwards' }));
    }
    function stop() { cancelAnimationFrame(raf); raf = -1; removeEventListener('scroll', wake); removeEventListener('resize', wake); T.forEach(clearInterval); clearTimeout(twT); clearTimeout(vmT); if (msg) msg.pause(); if (voice) voice.pause(); if (pic) pic.stop(); if (endS) endS.stop(); }
    requestAnimationFrame(() => { window.BrightGlass.dom(nav, { rim: 20, scale: 54, blur: 5 }); window.BrightGlass.dom(vm, { rim: 18, scale: 50, blur: 2 }); page.classList.add('ready'); addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); page.addEventListener('load', wake, true); frameLoop();
      every(() => { if (!page.isConnected) stop(); }, 700);
      /* once the first screen is up, fetch the rest of the page quietly, so nothing is blank when the reader gets there */
      const rest = () => setTimeout(() => { page.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }); [pick(innerHeight > innerWidth * 1.05 ? 'bouquet-tall' : 'bouquet'), pick('watch')].forEach(u => { new Image().src = u; }); }, 250);
      if (poppy.complete) rest(); else { poppy.addEventListener('load', rest, { once: true }); poppy.addEventListener('error', rest, { once: true }); } });
    return page;
  };
})();
