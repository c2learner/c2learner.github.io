/* Brightword: the page for visitors who are not signed in. A magazine that scrolls. */
(function () {
  'use strict';
  const I = 'assets/img/';
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (v, a, b) => clamp((v - a) / (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const back = t => { const c = 1.35; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  const WORDS = [
    { w: 'a far cry from', d: 'very different from something', e: ['The hotel was ', 'a far cry from', ' the photos on the website.'] },
    { w: 'at a loose end', d: 'with nothing to do', e: ['I was ', 'at a loose end', ', so I learned twenty idioms.'] },
    { w: 'by the skin of your teeth', d: 'only just, with almost no margin', e: ['She caught the last train ', 'by the skin of her teeth', '.'] },
    { w: 'to sweep under the carpet', d: 'to hide a problem instead of dealing with it', e: ['They ', 'swept', ' the mistake ', 'under the carpet', '.'] },
  ];
  const TYPED = [['serendipity', 'noun', 'finding something good by chance'], ['to nitpick', 'verb', 'to criticise tiny, unimportant details'], ['outlandish', 'adjective', 'very strange and unusual'], ['a close call', 'noun', 'something bad that nearly happened']];

  /* the melting watch: one picture, bent in a shader; the hands are drawn in the same space, so they melt too */
  const WATCH = `#version 300 es
precision highp float; uniform sampler2D T; uniform vec2 R; uniform vec4 Q; uniform float M, H; out vec4 o;
float hand(vec2 q, float a, float l, float w){ vec2 d = vec2(sin(a),-cos(a)); float t = dot(q,d); float s = abs(dot(q,vec2(-d.y,d.x))); float k = clamp(t/l,0.,1.); float bulge = w*(.45+1.15*exp(-pow((k-.62)/.13,2.)))*(1.-smoothstep(.72,1.,k)*.86); return max(s-bulge, max(-t-.045, t-l)); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, R.y-gl_FragCoord.y); vec2 uv = (p-Q.xy)/Q.zw;
  float k = smoothstep(.16,1.05,uv.y);
  uv.x += M*k*(.20*sin(uv.y*3.1-.55) - .12) + M*.02*sin(uv.y*13.);
  float drip = .16 + .30*exp(-pow((uv.x-.70)/.15,2.)) + .17*exp(-pow((uv.x-.26)/.10,2.));
  uv.y -= M*k*k*drip;
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){ o=vec4(0.); return; }
  vec4 c = texture(T,uv);
  c.rgb = pow(c.rgb, vec3(.86,.88,.92))*1.05;
  vec2 q = vec2(uv.x-.498,(uv.y-.6085)*1.2544); float px = fwidth(q.x)*1.2;
  float hh = hand(q, H/12., .185, .013), mm = hand(q, H, .285, .0095);
  float sd = min(hand(q-vec2(.004,.007), H/12., .185, .016), hand(q-vec2(.004,.007), H, .285, .012));
  c.rgb *= 1.-.30*smoothstep(.012,-.004,sd)*c.a;
  float ink = max(smoothstep(px,-px,hh), smoothstep(px,-px,mm));
  c.rgb = mix(c.rgb, vec3(.115,.043,.032), ink*c.a);
  float hub = length(q); c.rgb = mix(c.rgb, mix(vec3(.62,.35,.2),vec3(.30,.14,.08),smoothstep(.004,.026,length(q+vec2(.006,.008)))), smoothstep(.026+px,.026-px,hub)*c.a);
  o = vec4(c.rgb*c.a, c.a);
}`;

  window.BrightLanding = function ({ h, start, signIn, speak }) {
    const still = calm(), T = [], every = (f, ms) => { const t = setInterval(f, ms); T.push(t); return t; };
    const img = (n, cls, alt, w, hh, eager) => h('img', { src: I + n + '.webp', class: cls, alt: alt || '', width: w, height: hh, loading: eager ? 'eager' : 'lazy', decoding: 'async', draggable: 'false' });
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
    let wi = 0;
    const face = h('div', { class: 'gc-face' });
    const card = h('div', { class: 'glasscard', role: 'group', 'aria-label': 'Try a word card' }, h('div', { class: 'gc-grip', 'aria-hidden': 'true' }), face);
    const say = (acc, t) => h('button', { class: 'gc-say', type: 'button', 'aria-label': 'Listen, ' + acc, onclick: () => speak(t, acc) }, h('svg-play'), acc);
    function drawCard(open, enter) {
      const x = WORDS[wi];
      const grade = (t, when) => h('button', { type: 'button', onclick: () => { face.classList.add('out'); setTimeout(() => { wi = (wi + 1) % WORDS.length; drawCard(false, true); }, still ? 0 : 170); } }, h('b', {}, t), h('span', {}, when));
      face.replaceChildren(...[
        h('div', { class: 'gc-w' }, x.w),
        h('div', { class: 'gc-prons' }, say('UK', x.w), say('US', x.w)),
        open ? h('div', { class: 'gc-open' }, h('p', { class: 'gc-d' }, x.d), h('p', { class: 'gc-e' }, x.e.map((s, i) => i % 2 ? h('b', {}, s) : s)))
          : h('button', { class: 'gc-show', type: 'button', onclick: () => { drawCard(true); const b = face.querySelector('.gc-g button:nth-child(3)'); if (b) b.focus({ preventScroll: true }); } }, 'Show the meaning'),
        open ? h('div', { class: 'gc-g', role: 'group', 'aria-label': 'How well did you know it?' }, grade('Again', '1 min'), grade('Hard', '1 day'), grade('Good', '4 days'), grade('Easy', '9 days')) : null].filter(Boolean));
      face.querySelectorAll('svg-play').forEach(p => { const s = document.createElement('i'); s.className = 'tri'; p.replaceWith(s); });
      face.classList.remove('out'); if (enter && !still) face.animate([{ opacity: 0, transform: 'translateY(10px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' });
      if (pic) pic.dirty = true;
    }
    const picBox = h('div', { class: 'bw-pic' });
    const look = h('section', { class: 'bw-look', 'data-tone': 'dark' }, h('div', { class: 'bw-pin' }, picBox,
      h('div', { class: 'bw-look-t' }, h('h2', { class: 'bw-h2' }, 'Look closer', h('br'), 'at every word'), h('p', {}, 'Meaning, example and UK and US audio on one card. This one works: open it, grade yourself, drag it over the flowers.')), card));
    let pic = null; drawCard(false);
    /* drag the glass: follows the finger 1:1, keeps its speed on release and settles inside the picture */
    const pos = { x: 0, y: 0, vx: 0, vy: 0, on: false };
    const place = () => { card.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`; };
    card.addEventListener('pointerdown', ev => {
      if (ev.target.closest('button') || ev.button) return; card.setPointerCapture(ev.pointerId); pos.on = true; card.classList.add('drag');
      let lx = ev.clientX, ly = ev.clientY, lt = performance.now(); pos.vx = pos.vy = 0;
      const mv = e => { const n = performance.now(), dt = Math.max(8, n - lt); pos.vx = .7 * (e.clientX - lx) / dt + .3 * pos.vx; pos.vy = .7 * (e.clientY - ly) / dt + .3 * pos.vy; pos.x += e.clientX - lx; pos.y += e.clientY - ly; lx = e.clientX; ly = e.clientY; lt = n; place(); };
      const up = () => { pos.on = false; card.classList.remove('drag'); card.removeEventListener('pointermove', mv); card.removeEventListener('pointerup', up); card.removeEventListener('pointercancel', up); };
      card.addEventListener('pointermove', mv); card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
    });

    /* ---------- 3 the watch ---------- */
    const wc = h('canvas', { class: 'bw-watch', 'aria-hidden': 'true' });
    const t1 = h('h2', { class: 'bw-h2 a' }, 'Memory', h('br'), 'melts'), t2 = h('p', { class: 'bw-h2 b' }, 'We wind', h('br'), 'it back');
    const melt = h('section', { class: 'bw-melt', 'data-tone': 'dark' }, h('div', { class: 'bw-pin' }, h('div', { class: 'bw-melt-t' }, t1, t2), wc,
      h('p', { class: 'bw-melt-p' }, 'Every word comes back right before it would be forgotten. A few minutes a day, and the course stays in your head long after the test.')));

    /* ---------- 4 typewriter ---------- */
    const roll = h('div', { class: 'tw-roll', 'aria-hidden': 'true' });
    const type = h('section', { class: 'bw-type', 'data-tone': 'light' }, h('div', { class: 'tw-head' }, h('h2', { class: 'bw-h2' }, 'Type the words. The course writes itself.'),
      h('p', {}, 'Meanings, examples, transcription and recordings are filled in for you. Or import a set from Quizlet, Anki or your notes.')),
      h('div', { class: 'tw-stage' }, roll, h('div', { class: 'tw-img' }, img('typewriter', '', 'A red typewriter with a sheet of paper in it', 2200, 1627)), h('div', { class: 'tw-dark', 'data-tone': 'dark' })));

    /* ---------- 5 phone ---------- */
    const wave = h('span', { class: 'vm-w', 'aria-hidden': 'true' }, [5, 9, 14, 8, 17, 22, 13, 19, 10, 6, 12, 20, 16, 9, 14, 7, 11, 5].map(v => h('i', { style: { height: v + 'px' } })));
    const vm = h('div', { class: 'bw-vm', 'aria-hidden': 'true' }, h('span', { class: 'vm-b' }, h('i', { class: 'tri' })), wave, h('span', { class: 'vm-t' }, '0:42'));
    const phone = h('div', { class: 'bw-phone' }, img('phone', '', '', 900, 1559), vm);
    const talk = h('section', { class: 'bw-talk', 'data-tone': 'light' }, phone, h('div', { class: 'bw-talk-t' }, h('h2', { class: 'bw-h2' }, 'They speak', h('br'), 'you ', h('em', {}, 'listen')),
      h('p', {}, 'After every topic students record a voice message and send it to your Telegram, or your assistant’s. You decide how long you check them.')));

    /* ---------- 6 teachers ---------- */
    const tulip = img('tulip', 'bw-tulip', '', 1001, 978);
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
    const prices = h('section', { class: 'bw-prices', id: 'bw-prices', 'data-tone': 'light' }, h('div', { class: 'pr-head' }, h('h2', { class: 'bw-h2' }, 'Simple prices'), h('p', {}, '14 days free with everything open. Then choose what fits.')),
      h('div', { class: 'pr-list' }, price('Free', '0 ₽', '', 'Up to 2 students, forever.'), price('Tutor', 'from 590 ₽', 'a month', 'For 5, 10, 20 or 40 of your own students.'), price('Author', '200 ₽', 'a student', 'Paid once for each student who joins your course. No monthly fee, no limit.')));

    /* ---------- 9 end ---------- */
    const endPic = h('div', { class: 'bw-pic' }), b1 = h('button', { class: 'bw-glassbtn', type: 'button', onclick: start }, 'Create an account'), b2 = h('button', { class: 'bw-glassbtn', type: 'button', onclick: signIn }, 'I already have one');
    const end = h('section', { class: 'bw-end', 'data-tone': 'dark' }, endPic, h('div', { class: 'end-in' }, h('h2', { class: 'bw-h2' }, 'Say it like', h('br'), 'you mean it'), h('div', { class: 'bw-row' }, b1, b2)),
      h('footer', { class: 'bw-foot' }, h('span', {}, 'Brightword'), h('a', { href: '#/privacy' }, 'Политика конфиденциальности'), h('a', { href: '#/consent' }, 'Согласие на обработку данных'), h('span', { class: 'cr' }, 'Painting: Jan Davidsz. de Heem, Vase of Flowers, c. 1660, National Gallery of Art. Photographs: Unsplash.')));

    const page = h('div', { class: 'bw' }, nav, hero, look, melt, type, talk, teach, exams, prices, end);

    /* ================= motion: one loop, runs only while the page is on screen ================= */
    let raf = 0, y = 0, first = true, W = null, endS = null, hours = 0, meltNow = 0, tone = '', swing = 0, swingV = 0;
    const cols = (p, seed) => { /* the next page arrives in vertical strips, like a cut-up photograph */
      const n = innerWidth < 760 ? 5 : 9; let s = '';
      for (let i = 0; i < n; i++) { const r = (Math.sin((i + 1) * 12.9898 * seed) * 43758.5453) % 1, d = Math.abs(r) * .55, t = inOut(span(p, d, d + .45)), top = (1 - t) * 100; s += `${(i / n * 100).toFixed(3)}% ${top.toFixed(2)}%, ${((i + 1) / n * 100).toFixed(3)}% ${top.toFixed(2)}%, `; }
      return `polygon(${s}100% 100%, 0% 100%)`; };
    /* no WebGL: the same watch as an ordinary picture, it just does not melt */
    function plainWatch() { if (wc.isConnected) wc.replaceWith(img('watch', 'bw-watch flat', '', 900, 1129)); }
    function watchGL() {
      const g = wc.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!window.__shoot }); if (!g) return null;
      const p = window.BrightGlass.program(g, `#version 300 es\nin vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`, WATCH), u = n => g.getUniformLocation(p, n), U = { R: u('R'), Q: u('Q'), M: u('M'), H: u('H') }; let ok = false, key = '';
      window.BrightGlass.picture(I + 'watch.webp').then(im => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); ok = true; key = ''; }).catch(plainWatch);
      return { draw(m, hr) { if (!ok) return; const D = Math.min(devicePixelRatio || 1, 2), w = Math.round(wc.clientWidth * D), hh = Math.round(wc.clientHeight * D), k = [w, hh, m.toFixed(4), hr.toFixed(3)].join(); if (k === key || !w) return; key = k; if (wc.width !== w || wc.height !== hh) { wc.width = w; wc.height = hh; } g.viewport(0, 0, w, hh);
        const iw = Math.min(w * (w < hh * .8 ? .7 : .84), hh * .78 / 1.2544), ih = iw * 1.2544; g.uniform2f(U.R, w, hh); g.uniform4f(U.Q, (w - iw) / 2, hh * .10, iw, ih); g.uniform1f(U.M, m); g.uniform1f(U.H, hr); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); } };
    }
    const near = (r, m = .3) => r.bottom > -innerHeight * m && r.top < innerHeight * (1 + m);
    function frameLoop() {
      raf = 0; if (!page.isConnected) { stop(); return; }
      const vh = innerHeight, vw = innerWidth; y = first || still ? scrollY : mix(y, scrollY, .16); if (Math.abs(y - scrollY) < .3) y = scrollY; first = false; const lag = y - scrollY;
      const rect = el => { const r = el.getBoundingClientRect(); return { top: r.top - lag, bottom: r.bottom - lag, height: r.height }; };
      /* hero: the poppy is let down on its stem, then swings away as the page turns */
      if (y < vh * 1.6) { const p = clamp(y / vh, 0, 1.6); if (!still) { poppy.style.transform = `translate3d(${(-9 * p).toFixed(2)}vw,${(30 * p).toFixed(2)}vh,0) rotate(${(p * 24).toFixed(2)}deg)`; w1.style.transform = `translate3d(${(-7 * p).toFixed(2)}vw,0,0)`; w2.style.transform = `translate3d(${(7 * p).toFixed(2)}vw,0,0)`; fly.style.transform = `translate3d(${(p * 34).toFixed(2)}vw,${(-p * 46).toFixed(2)}vh,0) rotate(${(p * 50).toFixed(1)}deg)`; } }
      /* painting */
      let r = rect(look);
      if (near(r)) { const pin = look.firstChild, inP = span(y, vh * .02, vh * .8); pin.style.clipPath = still || inP >= 1 ? 'none' : cols(inP, 1);
        if (!pic) pic = window.BrightGlass.scene(picBox, { src: I + 'bouquet.webp', tall: I + 'bouquet-tall.webp', focus: [0, .42], focusTall: [.5, .1], scrim: true, text: [...look.querySelectorAll('.bw-look-t h2, .bw-look-t p')], lenses: () => [{ el: card, r: 34, rim: 34, dim: .3, blur: .9 }] });
        const s = span(-r.top, -vh, r.height - vh); pic.zoom = still ? 1.04 : mix(1.16, 1.02, inOut(s));
        if (!pos.on && (pos.x || pos.y || pos.vx || pos.vy)) { const c = card.getBoundingClientRect(), b = pin.getBoundingClientRect(), pad = 14; let fx = 0, fy = 0; if (c.left < b.left + pad) fx = b.left + pad - c.left; else if (c.right > b.right - pad) fx = b.right - pad - c.right; if (c.top < b.top + 74) fy = b.top + 74 - c.top; else if (c.bottom > b.bottom - pad) fy = b.bottom - pad - c.bottom; pos.vx = pos.vx * .93 + fx * .0016; pos.vy = pos.vy * .93 + fy * .0016; if (fx) pos.vx *= .86; if (fy) pos.vy *= .86; if (Math.abs(pos.vx) + Math.abs(pos.vy) > .004) { pos.x += pos.vx * 16; pos.y += pos.vy * 16; place(); } else pos.vx = pos.vy = 0; }
        pic.draw(); }
      /* watch */
      r = rect(melt);
      if (near(r)) { if (!W) { try { W = watchGL(); } catch (e) { W = null; } if (!W) { plainWatch(); W = { draw() {} }; } } const s = clamp(-r.top / (r.height - vh)), a = inOut(span(s, .04, .5)), b = back(span(s, .56, .84)); meltNow = still ? 0 : a * (1 - Math.min(b, 1.06)); hours = still ? 5.5 : mix(5.6, 5.6 + 28, a) - 28 * inOut(span(s, .54, .84)); W.draw(meltNow, hours);
        const q = still ? 0 : inOut(span(s, .5, .64)); if (!still) { t1.style.clipPath = `inset(0 0 ${(q * 100).toFixed(1)}% 0)`; t2.style.clipPath = `inset(${((1 - q) * 100).toFixed(1)}% 0 0 0)`; } }
      /* typewriter keeps its own time */
      r = rect(type); typing(near(r, -.25));
      /* phone: a pendulum pushed by scrolling */
      r = rect(talk); if (near(r) && !still) { const push = clamp((scrollY - y) * .0011, -.35, .35); swingV += (-swing * .012 - swingV * .035) + push * .05; swing = clamp(swing + swingV, -9, 9); phone.style.transform = `translate3d(0,${((r.top / vh) * -6).toFixed(2)}vh,0) rotate(${swing.toFixed(3)}deg)`; }
      r = rect(teach); if (near(r) && !still) { const s = span(-r.top, -vh, r.height); teach.style.clipPath = r.top > 0 ? cols(span(-r.top, -vh, -vh * .12), 3) : 'none'; tulip.style.transform = `translate3d(${mix(16, -6, s).toFixed(2)}vw,${mix(6, -8, s).toFixed(2)}vh,0) rotate(${mix(-30, 8, s).toFixed(2)}deg)`; }
      r = rect(end); if (near(r)) { if (!endS) endS = window.BrightGlass.scene(endPic, { src: I + 'bouquet.webp', tall: I + 'bouquet-tall.webp', focus: [0, .95], focusTall: [.3, .98], lenses: () => [{ el: b1, r: 40, rim: 20, dim: .16, blur: 1 }, { el: b2, r: 40, rim: 20, dim: .3, blur: 1 }] }); endS.zoom = still ? 1.1 : mix(1.34, 1.1, span(-r.top, -vh, 0)); endS.draw(); }
      /* the nav reads the page under it */
      let tn = 'light'; for (const s of page.querySelectorAll('[data-tone]')) { const b = s.getBoundingClientRect(); if (b.top <= 44 && b.bottom > 44) tn = s.dataset.tone; } if (tn !== tone) { tone = tn; nav.dataset.on = tn; }
      raf = requestAnimationFrame(frameLoop);
    }
    /* typing */
    let twOn = false, twT = 0, ti = 0;
    function typing(on) { if (on === twOn) return; twOn = on; clearTimeout(twT); if (on) { if (still) { roll.replaceChildren(...TYPED.slice(0, 2).map(entry)); return; } step(); } }
    const entry = x => h('div', { class: 'tw-e' }, h('b', {}, x[0]), h('span', {}, x[1] + '. ' + x[2]));
    function step() {
      if (!twOn) return; const x = TYPED[ti++ % TYPED.length], b = h('b', {}), s = h('span', {}), e = h('div', { class: 'tw-e' }, b, s); while (roll.children.length > 3) roll.firstChild.remove(); roll.append(e);
      const line = x[1] + '. ' + x[2]; let i = 0;
      const key = () => { if (!twOn) return; if (i < x[0].length) { b.textContent = x[0].slice(0, ++i); twT = setTimeout(key, 75 + Math.random() * 90); if (i === x[0].length) { i = 1000; clearTimeout(twT); twT = setTimeout(key, 420); } }
        else if (i - 1000 < line.length) { i = Math.min(1000 + line.length, i + 2); s.textContent = line.slice(0, i - 1000); twT = setTimeout(key, 22); } else twT = setTimeout(step, 1500); };
      twT = setTimeout(key, 260);
    }
    function stop() { cancelAnimationFrame(raf); raf = -1; T.forEach(clearInterval); clearTimeout(twT); if (pic) pic.stop(); if (endS) endS.stop(); }
    requestAnimationFrame(() => { window.BrightGlass.dom(nav, { rim: 20, scale: 54, blur: 5 }); window.BrightGlass.dom(vm, { rim: 18, scale: 50, blur: .8 }); page.classList.add('ready'); frameLoop(); });
    return page;
  };
})();
