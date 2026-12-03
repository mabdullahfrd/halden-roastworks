// Halden Roastworks demo: coffee chooser, buy bar, week marker, pinned run, the air.
(() => {
  const coffees = {
    1: { no: 'No. 1', short: 'Sidama', name: 'Sidama, Ethiopia', meta: 'Natural process, light roast', notes: 'Blueberry, jasmine and black tea.', price: { 250: 19, 1000: 64 } },
    2: { no: 'No. 2', short: 'Huila', name: 'Huila, Colombia', meta: 'Washed, medium-light roast', notes: 'Red apple, panela and cocoa.', price: { 250: 17, 1000: 58 } },
    3: { no: 'No. 3', short: 'Cerrado', name: 'Cerrado, Brazil', meta: 'Pulped natural, medium roast', notes: 'Hazelnut, milk chocolate and caramel.', price: { 250: 15, 1000: 50 } },
    4: { no: 'No. 4', short: 'Decaf', name: 'Decaf, Peru', meta: 'Sugarcane process, medium roast', notes: 'Brown sugar, orange peel and almond.', price: { 250: 16, 1000: 54 } },
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Chooser and buy bar
  const state = () => ({ c: coffees[$('input[name="coffee"]:checked').value], size: $('input[name="size"]:checked').value });
  const render = () => {
    const { c, size } = state();
    const sizeLabel = size === '1000' ? '1 kg' : '250 g';
    $('[data-f="no"]').textContent = c.no;
    $('[data-f="name"]').textContent = c.name;
    $('[data-f="meta"]').textContent = c.meta;
    $('[data-f="notes"]').textContent = c.notes;
    $('[data-f="price"]').textContent = '$' + c.price[size];
    $('[data-b="name"]').textContent = c.no + ' ' + c.short;
    $('[data-b="size"]').textContent = sizeLabel;
    $('[data-b="price"]').textContent = '$' + c.price[size];
    $('[data-help]').textContent = '';
  };
  $$('input[name="coffee"], input[name="size"]').forEach((i) => i.addEventListener('change', render));
  $$('[data-add]').forEach((b) => b.addEventListener('click', () => {
    const { c, size } = state();
    const msg = 'This is a demo, so nothing was added. You picked ' + c.short + ', ' + (size === '1000' ? '1 kg' : '250 g') + '.';
    $('[data-help]').textContent = msg;
    if (b.closest('.buybar')) document.getElementById('coffees').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }));
  render();

  const bar = $('.buybar');
  const hero = $('.hero');
  new IntersectionObserver(([e]) => bar.classList.toggle('is-shown', !e.isIntersecting), { threshold: 0.05 }).observe(hero);

  // Today in the week of a bag
  const d = String(new Date().getDay());
  $$('.timetable li').forEach((li) => { if (li.dataset.days.split(' ').includes(d)) li.classList.add('is-today'); });

  // Pinned run: each panel changes the crop
  const frame = $('.pinned__frame');
  const cap = $('[data-caption]');
  const caps = { 1: 'Green coffee, before the drum', 2: 'A lot sized to last one season', 3: 'Weighed out for Tuesday’s drum' };
  const pio = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { const n = e.target.dataset.panel; frame.dataset.stage = n; cap.textContent = caps[n]; }
  }), { rootMargin: '-45% 0px -45% 0px' });
  $$('.panel').forEach((p) => pio.observe(p));

  // The air: a slow warm noise field behind the hero
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = $('.air__field');
  const gl = canvas && canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false });
  if (!gl || reduce) return;
  const toRGB = (v) => {
    const c = document.createElement('canvas').getContext('2d');
    c.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(v).trim();
    c.fillRect(0, 0, 1, 1);
    const p = c.getImageData(0, 0, 1, 1).data;
    return [p[0] / 255, p[1] / 255, p[2] / 255];
  };
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 a;uniform vec3 b;uniform vec3 c;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,s=.5;for(int i=0;i<5;i++){v+=s*n(p);p*=2.02;s*=.5;}return v;}
  void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*2.2;p.y-=t*.035;
  vec2 q=vec2(fbm(p+t*.02),fbm(p+vec2(5.2,1.3)));float f=fbm(p+2.4*q);
  float d=length(uv-m);f-=.18*exp(-d*d*18.);
  vec3 col=mix(c,a,smoothstep(.25,.75,f));col=mix(col,b,smoothstep(.55,.95,f)*.8);
  gl_FragColor=vec4(pow(col,vec3(1.)),1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (k) => gl.getUniformLocation(pr, k);
  gl.uniform3fv(U('a'), toRGB('--air-1')); gl.uniform3fv(U('b'), toRGB('--air-2')); gl.uniform3fv(U('c'), toRGB('--color-paper'));
  const mouse = [0.7, 0.6], target = [0.7, 0.6];
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); target[0] = (e.clientX - r.left) / r.width; target[1] = 1 - (e.clientY - r.top) / r.height; });
  const size = () => { canvas.width = Math.max(1, canvas.clientWidth / 2); canvas.height = Math.max(1, canvas.clientHeight / 2); gl.viewport(0, 0, canvas.width, canvas.height); };
  size(); addEventListener('resize', size);
  let visible = true, raf = 0; const t0 = performance.now();
  const frameFn = (now) => {
    mouse[0] += (target[0] - mouse[0]) * 0.04; mouse[1] += (target[1] - mouse[1]) * 0.04;
    gl.uniform2f(U('r'), canvas.width, canvas.height); gl.uniform1f(U('t'), (now - t0) / 1000); gl.uniform2f(U('m'), mouse[0], mouse[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    raf = visible ? requestAnimationFrame(frameFn) : 0;
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frameFn); }).observe(hero);
  document.fonts.ready.then(() => canvas.classList.add('is-on'));
})();
