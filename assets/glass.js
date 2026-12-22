/* Brightword liquid glass.
   scene(): a picture drawn in WebGL with real lenses in it. Each lens bends the picture near its rim the way thick glass does,
            splits the colours a little and catches light on the edge. Works in Chrome, Safari (Mac and iPhone) and Firefox.
   dom():   the same lens for small controls that float over ordinary page content. Chrome bends the page behind them;
            other browsers get clear glass with the same rim, because they cannot run an SVG filter on a backdrop. */
(function () {
  'use strict';
  const VS = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
  const FS = `#version 300 es
precision highp float;
uniform sampler2D T, X; uniform vec2 R, IS, F; uniform float HX; uniform float Z, D; uniform vec2 O;
uniform vec4 B[4]; uniform vec4 P[4]; uniform int N;
out vec4 o;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec3 pic(vec2 p, float lod){ float s = max(R.x/IS.x, R.y/IS.y)*Z; vec2 v = IS*s; vec2 off = (R-v)*F + O; vec3 c = textureLod(T, clamp((p-off)/v, .001, .999), lod).rgb; if(HX>.5){ vec4 t = textureLod(X, p/R, lod*.55); c = c*(1.-t.a)+t.rgb; } return c; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, R.y-gl_FragCoord.y);
  vec3 c = pic(p, 0.);
  for(int i=0;i<4;i++){ if(i>=N) break;
    vec2 ctr = B[i].xy, hf = B[i].zw; float r = min(P[i].x, min(hf.x,hf.y)), rim = P[i].y, dim = P[i].z, bl = P[i].w;
    vec2 q = p-ctr; float d = box(q, hf, r);
    c *= 1. - .30*smoothstep(46.*D, 0., box(q-vec2(0.,16.*D), hf, r))*step(0.,d);
    if(d < 1.5*D){
      float e = .75;
      vec2 n = vec2(box(q+vec2(e,0.),hf,r)-box(q-vec2(e,0.),hf,r), box(q+vec2(0.,e),hf,r)-box(q-vec2(0.,e),hf,r)); n = length(n)>0. ? normalize(n) : vec2(0.);
      float t = clamp(-d/rim, 0., 1.);
      float slope = pow(1.-t, 2.2);                       /* a bevel: flat in the middle, steep at the rim */
      vec2 bend = -n*slope*rim*1.55;
      vec2 mag = -q*.035;                                 /* the flat part still enlarges slightly */
      float lod = bl*(1.-.55*slope);
      vec3 g; g.r = pic(p+mag+bend*1.07, lod).r; g.g = pic(p+mag+bend, lod).g; g.b = pic(p+mag+bend*.93, lod).b;
      g = mix(g, g*g*(3.-2.*g), .18);
      g = g*(1.-dim) + vec3(.055,.038,.03)*dim*.9;
      vec2 L = normalize(vec2(-.55,-.84));
      float k = dot(n,L);
      float edge = smoothstep(2.6*D, 0., abs(d+1.1*D));
      g += edge*(.16 + .74*pow(max(k,0.),1.6) + .5*pow(max(-k,0.),2.6));
      g += .13*pow(1.-t,5.)*max(k,0.);
      g -= .10*pow(1.-t,3.)*max(-k,0.);
      c = mix(c, g, smoothstep(1.*D, -.6*D, d));
    }
  }
  o = vec4(c,1.);
}`;
  const sh = (g, t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
  const program = (g, vs, fs) => { const p = g.createProgram(); g.attachShader(p, sh(g, g.VERTEX_SHADER, vs)); g.attachShader(p, sh(g, g.FRAGMENT_SHADER, fs)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); g.useProgram(p); return p; };
  const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  /* host: positioned element. lenses(): [{el, r, rim, dim, blur}] */
  function scene(host, opt) {
    const cv = document.createElement('canvas'); cv.className = 'glass-canvas'; cv.setAttribute('aria-hidden', 'true');
    host.prepend(cv);
    const S = { cv, zoom: 1, x: 0, y: 0, dirty: true, ready: false, dead: false };
    let g = null, u = {}, img = null, last = '';
    const tall = () => host.clientHeight > host.clientWidth * 1.05;
    let kind = null, inked = '', xt = null;
    /* the words on the picture are painted into the scene as well, so a lens moving over them bends the letters.
       The page keeps its real text for reading, selecting and screen readers; it is only made transparent. */
    const inkFonts = els => Promise.all(els.map(e => { const c = getComputedStyle(e); return document.fonts.load(`${c.fontWeight} ${c.fontSize} ${c.fontFamily}`).catch(() => {}); }));
    function ink(D, w, hh, hr) {
      const c = document.createElement('canvas'); c.width = w; c.height = hh; const x = c.getContext('2d'); x.scale(D, D);
      if (opt.scrim) { const W = w / D, H = hh / D, q = kind ? x.createLinearGradient(0, 0, 0, H * .5) : x.createRadialGradient(0, H, 0, 0, H, Math.max(W * .62, H * .8)); q.addColorStop(0, `rgba(22,12,8,${kind ? .82 : .74})`); q.addColorStop(kind ? .62 : .5, `rgba(22,12,8,${kind ? .62 : .46})`); q.addColorStop(1, 'rgba(22,12,8,0)'); x.fillStyle = q; x.fillRect(0, 0, W, H); }
      for (const el of opt.text) {
        const cs = getComputedStyle(el), up = cs.textTransform === 'uppercase', walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if ('letterSpacing' in x) x.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
        x.fillStyle = opt.ink || '#f3ead9'; x.shadowColor = 'rgba(20,10,6,.75)'; x.shadowBlur = 22 * D; x.shadowOffsetY = 2 * D; x.textBaseline = 'alphabetic';
        const m = x.measureText('Hg'), asc = m.fontBoundingBoxAscent, ch = asc + m.fontBoundingBoxDescent; let n;
        while ((n = walk.nextNode())) { const re = /\S+/g; let k; while ((k = re.exec(n.data))) { const r = document.createRange(); r.setStart(n, k.index); r.setEnd(n, k.index + k[0].length); const b = r.getBoundingClientRect(); x.fillText(up ? k[0].toUpperCase() : k[0], b.left - hr.left, b.top - hr.top + (b.height - ch) / 2 + asc); } }
        el.classList.add('inked');
      }
      if (!xt) xt = g.createTexture(); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, xt); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      g.uniform1i(u.X, 1); g.uniform1f(u.HX, 1); g.activeTexture(g.TEXTURE0);
    }
    const fallback = () => { (opt.text || []).forEach(e => e.classList.remove('inked')); host.classList.add('no-gl'); cv.remove(); host.style.backgroundImage = `url(${tall() && opt.tall ? opt.tall : opt.src})`; S.dead = true; };
    async function load() {
      const t = tall() && !!opt.tall; if (kind === t) return; kind = t;
      const im = await picture(t ? opt.tall : opt.src); if (opt.text) await inkFonts(opt.text); if (S.dead) return; img = im;
      const tx = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tx); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      S.ready = true; S.dirty = true; S.draw(); cv.classList.add('in');
    }
    S.draw = () => {
      if (S.dead || !S.ready || !cv.isConnected) return;
      const D = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(host.clientWidth * D), hh = Math.round(host.clientHeight * D);
      if (!w || !hh) return;
      const hr = host.getBoundingClientRect(), ls = (opt.lenses ? opt.lenses() : []).slice(0, 4), B = new Float32Array(16), P = new Float32Array(16);
      ls.forEach((l, i) => { const r = l.el.getBoundingClientRect(); B.set([(r.left - hr.left + r.width / 2) * D, (r.top - hr.top + r.height / 2) * D, r.width / 2 * D, r.height / 2 * D], i * 4); P.set([(l.r || 30) * D, (l.rim || 26) * D, l.dim == null ? .3 : l.dim, l.blur == null ? 1.2 : l.blur], i * 4); });
      const key = [w, hh, S.zoom.toFixed(4), S.x.toFixed(1), S.y.toFixed(1), Array.from(B).map(v => v.toFixed(1)).join()].join('|');
      if (key === last && !S.dirty) return; last = key; S.dirty = false;
      if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
      if (opt.text && inked !== w + 'x' + hh) { inked = w + 'x' + hh; ink(D, w, hh, hr); }
      g.viewport(0, 0, w, hh);
      const f = (kind ? opt.focusTall : opt.focus) || [.5, .5];
      g.uniform2f(u.R, w, hh); g.uniform2f(u.IS, img.naturalWidth, img.naturalHeight); g.uniform2f(u.F, f[0], f[1]); g.uniform1f(u.Z, S.zoom); g.uniform1f(u.D, D); g.uniform2f(u.O, S.x * D, S.y * D);
      g.uniform4fv(u.B, B); g.uniform4fv(u.P, P); g.uniform1i(u.N, ls.length); g.drawArrays(g.TRIANGLES, 0, 3);
    };
    try {
      g = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: !!window.__shoot });
      if (!g) throw new Error('no webgl2');
      const p = program(g, VS, FS); ['R', 'IS', 'F', 'Z', 'D', 'O', 'B', 'P', 'N', 'X', 'HX'].forEach(n => { u[n] = g.getUniformLocation(p, n); });
      cv.addEventListener('webglcontextlost', fallback);
      load().catch(fallback);
      const ro = new ResizeObserver(() => { S.dirty = true; load().catch(fallback); S.draw(); }); ro.observe(host);
      S.stop = () => { S.dead = true; ro.disconnect(); const x = g.getExtension('WEBGL_lose_context'); cv.removeEventListener('webglcontextlost', fallback); if (x) x.loseContext(); };
    } catch (e) { fallback(); S.stop = () => {}; }
    return S;
  }

  /* ---- small glass controls over the page ---- */
  const bendsBackdrop = !!window.chrome && 'backdropFilter' in document.documentElement.style && !/Firefox|FxiOS|CriOS/.test(navigator.userAgent);
  let svg = null, n = 0;
  function lensMap(w, hh, r, rim) {
    const c = document.createElement('canvas'); c.width = w; c.height = hh; const x = c.getContext('2d'), im = x.createImageData(w, hh), d = im.data, hx = w / 2, hy = hh / 2; r = Math.min(r, hx, hy);
    const sd = (px, py) => { const qx = Math.abs(px) - hx + r, qy = Math.abs(py) - hy + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
      const px = i + .5 - hx, py = j + .5 - hy, s = sd(px, py), t = Math.min(1, Math.max(0, -s / rim)), k = Math.pow(1 - t, 2.2);
      let nx = sd(px + .5, py) - sd(px - .5, py), ny = sd(px, py + .5) - sd(px, py - .5); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const o = (j * w + i) * 4; d[o] = 128 - nx * k * 127; d[o + 1] = 128 - ny * k * 127; d[o + 2] = 128; d[o + 3] = 255;
    }
    x.putImageData(im, 0, 0); return c.toDataURL();
  }
  function dom(el, o) {
    o = Object.assign({ r: 999, rim: 16, blur: 1.6, scale: 44 }, o); el.classList.add('bwglass');
    if (!bendsBackdrop) return;
    if (!svg || !svg.isConnected) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.append(svg); }
    const id = 'lg' + (++n); let size = '';
    const f = document.createElementNS('http://www.w3.org/2000/svg', 'filter'); svg.append(f);
    const make = () => {
      const w = Math.round(el.offsetWidth), hh = Math.round(el.offsetHeight); if (!w || !hh || size === w + 'x' + hh) return; size = w + 'x' + hh;
      const u = lensMap(w, hh, o.r, o.rim), fid = id + '-' + size;
      f.id = fid; f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', w); f.setAttribute('height', hh); f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('primitiveUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB');
      f.innerHTML = `<feImage href="${u}" x="0" y="0" width="${w}" height="${hh}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="${o.blur}" result="b"/><feDisplacementMap in="b" in2="m" scale="${o.scale}" xChannelSelector="R" yChannelSelector="G"/>`;
      el.style.backdropFilter = `url(#${fid}) saturate(1.35)`;
    };
    make(); new ResizeObserver(make).observe(el);
  }
  window.BrightGlass = { scene, dom, program, picture };
})();
