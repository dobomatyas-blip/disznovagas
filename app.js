(() => {
'use strict';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, root = document.documentElement;
const debug = new URLSearchParams(location.search);

/* ---------- képkeretek ---------- */
const big = $('#big');
$$('figure').forEach((f, i) => {
  const cap = f.textContent.trim(), id = f.dataset.img, l = 'l' in f.dataset ? '-l' : '';
  f.innerHTML = `<${id ? 'button type="button"' : 'div'} class="fr">${id ? `<img class="ph" src="img/IMG_${id}.jpg" alt="" loading="lazy">` : ''}<img class="fm" src="f/${f.dataset.f}${l}.webp" alt="" loading="lazy"></${id ? 'button' : 'div'}><figcaption>${cap}</figcaption>`;
  if (id) { $('.ph', f).alt = cap; $('.fr', f).onclick = () => { $('img', big).src = `img/IMG_${id}.jpg`; $('img', big).alt = cap; $('p', big).textContent = cap; big.showModal(); }; }
  f._s = { a: 0, v: 0, rest: [-1.6, 1.2, -.7, 1.9, .5, -1.2][i % 6], k: 26 + i % 4 * 5 };
});
big.onclick = e => { if (e.target.tagName !== 'IMG') big.close(); };
$('#again').onclick = e => { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); };

/* ---------- recept ---------- */
const REC = [['Só', 200, 240], ['Édes paprika', 150, 200], ['Csípős paprika', 50, 100], ['Fokhagyma', 30, 50], ['Őrölt kömény', 20, 30]];
const g = x => x >= 1000 ? (x / 1000).toLocaleString('hu', { maximumFractionDigits: 1 }) + ' kg' : Math.round(x / 5) * 5 + ' g';
const kg = $('#kg'), rec = () => { const k = kg.value / 10; $('#kgv').textContent = kg.value + ' kg'; $('#rec').innerHTML = REC.map(([n, a, b]) => `<dt>${n}</dt><dd>${g(a * k)} – ${g(b * k)}</dd>`).join(''); };
kg.oninput = rec; rec();

/* ---------- darabok ---------- */
const NAMES = ['fej', 'tarja', 'karaj', 'hátszalonna', 'oldalas', 'hasaalja', 'lapocka', 'sonka', 'első csülök', 'hátsó csülök, köröm', 'belsőség'];
const PROD = [
  ['Disznósajt', 'Fejhús, bőrke és nyelv, a gyomorba töltve. Abálás után 1–2 napig súly alatt préselik.', 0],
  ['Pecsenye', 'A zsírral átszőtt tarja sütve marad szaftos.'],
  ['Karaj', 'A gerinc két oldalán fut. A legsoványabb szelet.'],
  ['Szalonna', 'Sóban érik, aztán hideg füstre megy. A nyesedéke a kolbászba kerül.', 1],
  ['Sült oldalas', 'Friss pecsenye a torra, vagy füstre az első bablevesig.'],
  ['Tepertő', 'A zsiradékot kockára vágják és kisütik. A zsír bödönbe, a tepertő azonnal elfogy.', 0],
  ['Kolbász', 'Lapocka, nyesedék és szalonna, nagyjából 7:3 arányban. Idén ez volt a főszereplő.', 1],
  ['Sonka', 'Páclében érik, füstön barnul, és húsvétkor vágják meg.', 0],
  ['Füstölt csülök', 'Pácolják, füstölik, és télen a bableves aljára kerül.', 0],
  ['Kocsonya', 'Köröm, fül és farok adja a kocsonyát. Lassan főzik, hidegben dermed.', 0],
  ['Hurka', 'Máj, tüdő, vér és rizs. A tor első fogása.', 1]];
const labC = $('#lab-cuts'), labP = $('#lab-prod'), note = $('.note');
let active = -1;
const setActive = k => { if (k === active) return; active = k; $$('button', labC).concat($$('button', labP)).forEach(b => b.classList.toggle('act', +b.dataset.k === k));
  if (k >= 0) { const [n, t, d] = PROD[k]; note.innerHTML = `<b>${n}</b>${t}` + (d === undefined ? '' : `<span class="did ${d ? 'yes' : 'no'}">${d ? 'idén is készült' : 'erről idén nincs fotó'}</span>`); } };
NAMES.forEach((n, k) => { for (const [box, h] of [[labC, n], [labP, `${PROD[k][0]}<small>${n}</small>`]]) { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.innerHTML = h; b.onclick = b.onfocus = b.onpointerenter = () => setActive(k); box.append(b); } });
const touch = matchMedia('(hover:none)').matches;
$('.hint').textContent = touch ? 'Koppints egy darabra!' : 'Vidd az egeret a darabokra!';

/* ---------- WebGL ---------- */
const cv = $('#ink'), gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
const secs = $$('main>section');
secs.forEach(s => { s.style.setProperty('--b', s.dataset.bg); s.style.setProperty('--s', `url(s/${s.dataset.scene}.webp)`); });
if (!gl) { root.classList.add('flat'); return; }
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 a0; layout(location=1) in vec4 a1; layout(location=2) in vec4 aq;
layout(location=3) in vec4 b0; layout(location=4) in vec4 b1; layout(location=5) in vec4 bq; layout(location=6) in vec2 st;
uniform vec4 camA, camB; uniform vec2 rotAB; uniform float uP,uT,uMin; uniform vec2 uR; uniform vec4 uM; uniform vec2 uN; uniform vec3 pal[256];
uniform vec4 gA[11], gB[11]; uniform vec2 cA[11], cB[11]; uniform vec2 useG, breathe; uniform float uBoil,uDp; uniform vec2 uMode;
out vec4 vC; out vec4 vS; out float vW;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
const float SEG=7.;
void pts(vec4 p0, vec4 p1, float t, out vec2 p, out vec2 d){
  vec2 a=p0.xy,b=p0.zw,c=p1.xy,e=p1.zw; float t1=t-1./3.,t2=t-2./3.,t3=t-1.;
  p=-4.5*a*t1*t2*t3+13.5*b*t*t2*t3-13.5*c*t*t1*t3+4.5*e*t*t1*t2;
  d=mix(mix(b-a,c-b,clamp(t*2.,0.,1.)),e-c,clamp(t*2.-1.,0.,1.)); }
vec2 place(vec2 p, vec4 cam, float rot, vec4 gg, vec2 cc, float on, float br){
  if(on>.5){ vec2 q=(p-cc)*gg.w; float s=sin(gg.z),c=cos(gg.z); p=cc+gg.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c); }
  if(br>.0&&p.y<860.){ float k=sin(uT*1.7)*br; p.y+=(860.-p.y)*-.007*k; p.x+=k*1.5*smoothstep(500.,100.,p.x); }
  if(rot!=0.){ vec2 q=p-vec2(800.,500.); float s=sin(rot),c=cos(rot); p=vec2(800.,500.)+vec2(q.x*c-q.y*s,q.x*s+q.y*c); }
  return p*cam.z+cam.xy; }
float tagm(float tag, float id, inout vec2 p, float w){
  if(tag<.5) return w; float f=fract(uT*(tag<1.5?.42:.3)+h(id+3.)); 
  if(tag<1.5){ p.y-=(f-.35)*52.; p.x+=sin(uT*2.1+p.y*.021+h(id)*2.)*7.; return w*(.35+sin(f*3.1416)*.95); }
  p.y+=f*110.-30.; return w*sin(f*3.1416); }
void main(){
  float id=float(gl_InstanceID), t=floor(float(gl_VertexID)*.5)/SEG, sd=float(gl_VertexID%2)*2.-1.;
  float cls=id<uN.x?0.:id<uN.y?1.:2.; int g=int(st.x);
  float ob=mod(bq.w,64.), oa=mod(aq.w,64.), r=h(id);
  float dl=ob>.5?(ob-1.)/62.:r*.55+.3*st.y, sp=.75;
  if(uMode.y>.5&&uMode.y<1.5){ dl=clamp((b0.x/12.-60.)/1480.,0.,1.)*.9+r*.1; sp=2.6; }   // hullám az orrtól a farokig
  else if(uMode.y>1.5&&uMode.y<2.5){ dl=st.x/11.*.82+r*.18; sp=1.5; }                     // darabról darabra
  else if(uMode.y>2.5){ dl=r*.5; sp=.12; }                                                 // egyben, szóródás nélkül
  float pp=clamp(uP*(1.+sp)-dl*sp,0.,1.); pp=pp*pp*(3.-2.*pp);
  vec2 pa,da,pb,db; pts(a0/12.,a1/12.,t,pa,da); pts(b0/12.,b1/12.,t,pb,db);
  float wa=tagm(floor(aq.w/64.),id,pa,aq.x/6.), wb=tagm(floor(bq.w/64.),id,pb,bq.x/6.);
  vec2 A=place(pa,camA,rotAB.x,gA[g],cA[g],useG.x,breathe.x), A2=place(pa+da*.05,camA,rotAB.x,gA[g],cA[g],useG.x,breathe.x);
  vec2 B=place(pb,camB,rotAB.y,gB[g],cB[g],useG.y,breathe.y), B2=place(pb+db*.05,camB,rotAB.y,gB[g],cB[g],useG.y,breathe.y);
  vec2 dA=normalize(A2-A+1e-5), dB=normalize(B2-B+1e-5);
  float fl=sin(pp*3.14159)*uMode.x; vec2 pos=mix(A,B,pp), go=B-A; float L=length(go);
  pos+=vec2(-go.y,go.x)*fl*(h(id+9.)-.5)*.42+vec2(sin(uT*.9+r*40.),cos(uT*.7+r*50.))*fl*min(L*.05,16.);
  vec2 d=normalize(mix(dA,dB,pp)+1e-4), n=vec2(-d.y,d.x);
  float al=1.; float w=mix(wa*camA.z*(useG.x>.5?gA[g].w:1.),wb*camB.z*(useG.y>.5?gB[g].w:1.),pp); 
  if(cls>1.5){ float b=floor(uT*6.); pos+=(vec2(h(id+b*7.1),h(id*1.7+b*3.3))-.5)*uBoil*min(1.,camB.z*1.3); if(w>.01&&w<uMin){ al=w/uMin; al*=al; w=uMin; } w*=1.-.45*fl; } else w*=1.-.55*fl;
  vec2 m=pos-uM.xy; float md=length(m), k=exp(-md*md/(2.*uM.w*uM.w))*uM.z; pos+=(m/(md+1.)*.75+vec2(-m.y,m.x)/(md+1.)*.55)*k*(.55+.9*r);
  float e2=2.*t-1.; float tp=cls>1.5?pow(sin(3.14159*(.1+.8*t)),.7):sqrt(max(0.,1.-e2*e2*e2*e2*.86)); float hw=w*.5*tp+.5/uDp; if(w<.02) hw=0.;
  pos+=n*sd*hw+d*(t-.5)*(cls<1.5?w*.38:0.);
  vS=vec4(t,sd*hw,hw,r); vW=cls; vC=vec4(mix(pal[int(aq.y)],pal[int(bq.y)],pp),al);
  gl_Position=vec4(pos/uR*2.-1.,0.,1.); gl_Position.y*=-1.; }`;
const FS = `#version 300 es
precision mediump float; in vec4 vC; in vec4 vS; in float vW; out vec4 o; uniform float uD;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.85);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){ float a=clamp((vS.z-abs(vS.y))*uD,0.,1.);
  if(vW<1.5){ float s=vn(vec2(vS.y*.55+vS.w*91.,vS.x*3.+vS.w*17.)); float e=smoothstep(.0,.16,vS.x)*smoothstep(1.,.8,vS.x); a*=smoothstep(.0,.35,e+s*.75-.12); vec3 c=vC.rgb+(s-.5)*.07; o=vec4(c*a,a); }
  else { a*=.93*vC.a; o=vec4(vC.rgb*a,a);} }`;
const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); root.classList.add('flat'); return; }
gl.useProgram(pr); const U = n => gl.getUniformLocation(pr, n), u = {}; ['camA', 'camB', 'rotAB', 'uP', 'uT', 'uMin', 'uR', 'uM', 'uN', 'pal', 'gA', 'gB', 'cA', 'cB', 'useG', 'breathe', 'uBoil', 'uD', 'uDp', 'uMode'].forEach(n => u[n] = U(n));
cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => location.reload());
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
const [NB, NT, NI] = INK.N, N = NB + NT + NI, SC = {}, CEN = {};
const pal = new Float32Array(768); INK.pal.forEach((c, i) => c.forEach((v, j) => pal[i * 3 + j] = v / 255)); gl.uniform3fv(u.pal, pal); gl.uniform2f(u.uN, NB, NB + NT);
const grp = new Uint8Array(N); { let i = 0; for (const c of 'bti') INK.quota[c].forEach((n, k) => { grp.fill(k, i, i + n); i += n; }); }
const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
{ const f = new Float32Array(N * 2); for (let i = 0; i < N; i++) { f[i * 2] = grp[i]; f[i * 2 + 1] = (i * 7 % 100) / 100; } const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, 2, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(6, 1); }
const load = name => { if (SC[name] || !INK.d[name]) return;
  const s = atob(INK.d[name]), by = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) by[i] = s.charCodeAt(i); delete INK.d[name];
  const dv = new DataView(by.buffer), out = new ArrayBuffer(N * 20), o = new Int16Array(out), q = new Uint8Array(out), bb = Array.from({ length: 11 }, () => [9e9, 9e9, -9e9, -9e9]);
  for (let i = 0; i < N; i++) { const p = i * 13; let x = dv.getUint16(p, true) / 20 - 400, y = dv.getUint16(p + 2, true) / 20 - 400; o[i * 10] = x * 12; o[i * 10 + 1] = y * 12; const z = by[p + 10], B = bb[grp[i]];
    if (z) { B[0] = Math.min(B[0], x); B[1] = Math.min(B[1], y); B[2] = Math.max(B[2], x); B[3] = Math.max(B[3], y); }
    for (let k = 1; k < 4; k++) { x += dv.getInt8(p + 2 + k * 2) / 2; y += dv.getInt8(p + 3 + k * 2) / 2; o[i * 10 + k * 2] = x * 12; o[i * 10 + k * 2 + 1] = y * 12; }
    q[i * 20 + 16] = z; q[i * 20 + 17] = by[p + 11]; q[i * 20 + 19] = by[p + 12]; }
  CEN[name] = bb; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW); SC[name] = b; };
/* kiinduló állapot: szétszórt vonások, ezekből áll össze a disznó */
{ const out = new ArrayBuffer(N * 20), o = new Int16Array(out), q = new Uint8Array(out); for (let i = 0; i < N; i++) { const x = Math.random() * 1900 - 150, y = Math.random() * 1200 - 100, a = Math.random() * 7; for (let k = 0; k < 4; k++) { o[i * 10 + k * 2] = (x + Math.cos(a) * k * 9) * 12; o[i * 10 + k * 2 + 1] = (y + Math.sin(a) * k * 9) * 12; } q[i * 20 + 16] = 0; q[i * 20 + 17] = 0; q[i * 20 + 19] = 0; }
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW); SC.dust = b; }
load('pig');
const later = () => { const l = INK.order.slice(1); const nx = () => { const n = l.shift(); if (n) { load(n); setTimeout(nx, 16); } }; nx(); };
if (INK.d.coil) later(); else INK.ready = later;
const bind = (name, at) => { gl.bindBuffer(gl.ARRAY_BUFFER, SC[name]); for (let k = 0; k < 2; k++) { gl.enableVertexAttribArray(at + k); gl.vertexAttribPointer(at + k, 4, gl.SHORT, false, 20, k * 8); gl.vertexAttribDivisor(at + k, 1); } gl.enableVertexAttribArray(at + 2); gl.vertexAttribPointer(at + 2, 4, gl.UNSIGNED_BYTE, false, 20, 16); gl.vertexAttribDivisor(at + 2, 1); };

/* ---------- elrendezés ---------- */
let W, H, D, port, tops = [];
const BB = { pig: [60, 130, 1540, 905], fire: [60, 130, 1560, 905], ust: [380, 30, 1230, 950], hurka: [230, 150, 1370, 890], daralo: [320, 140, 1370, 945], tekno: [180, 60, 1420, 945], szalonna: [220, 100, 1470, 900], toltes: [110, 60, 1510, 915], fust: [120, 60, 1480, 960], coil: [330, 50, 1270, 980] };
const measure = () => { W = innerWidth; H = cv.clientHeight; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D; gl.viewport(0, 0, cv.width, cv.height); port = W <= 820 || W < innerHeight; const y = scrollY; tops = secs.map(s => { const r = s.getBoundingClientRect(); return [r.top + y, r.height]; }); };
const fit = (b, x0, y0, x1, y1, cover) => { const f = cover ? Math.max : Math.min, s = f((x1 - x0) / (b[2] - b[0]), (y1 - y0) / (b[3] - b[1])); return [(x0 + x1) / 2 - s * (b[0] + b[2]) / 2, (y0 + y1) / 2 - s * (b[1] + b[3]) / 2, s, 0]; };
const cen = (n, k) => { const b = CEN[n][k]; return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; };
const EXL = [[-150, 60], [-95, -125], [10, -70], [40, -165], [10, 35], [30, 158], [-130, 62], [170, 0], [-225, 215], [170, 180], [10, 192]];
const EXP = [[190, 555], [560, 520], [500, 285], [500, 75], [520, 1035], [455, 1262], [540, 785], [845, 590], [165, 875], [865, 905], [500, 1470]];
/* darabok: mindegyik a maga idejében válik le, rugóval követi a görgetést */
const RANK = [5, 2, 1, 0, 9, 6, 7, 8, 3, 4, 10], EK = Array.from({ length: 11 }, () => ({ e: 0, v: 0 })), WAVE = [.02, .24];
const cutT = (k, q) => ss(.27 + RANK[k] * .034, .47 + RANK[k] * .034, q);
const stepCuts = (q, dt, snap) => { const n = snap ? 1 : 4; EK.forEach((s, k) => { const t = cutT(k, q); if (snap || calm) { s.e = t; s.v = 0; return; } for (let j = 0; j < n; j++) { const h = dt / n; s.v += ((t - s.e) * 46 - s.v * 10.5) * h; s.e += s.v * h; } }); };
const lay = (sec, q) => { /* kamera + csoportok egy fejezethez; q: haladás a fejezeten belül */
  const n = sec.dataset.scene, h = innerHeight, r = { n, cam: null, g: null, rot: 0, br: n === 'pig' ? 1 : 0 };
  if (n === 'pig' && !sec.dataset.zoom) { const ps = h * .5 / 775; r.cam = port ? [8 - 66 * ps, h * .29 - 130 * ps, ps, 0] : fit(BB.pig, W * .015, h * .165, W * .985, h * .915); if (port) { const e = ss(0, .55, q), z = fit(BB.pig, 4, h * .29, W - 4, h * .79); r.cam = r.cam.map((v, i) => lerp(v, z[i], e)); } }
  else if (n === 'pig') r.cam = port ? fit([60, 180, 700, 760], -W * .05, h * .08, W * 1.02, h * .8) : fit([60, 150, 900, 900], W * .44, h * .04, W * 1.02, h * 1.02, true);
  else if (n === 'cuts') { const E = EK.map(s => s.e), e = clamp(E.reduce((a, b) => a + b) / 11), fl = calm ? 0 : performance.now() / 1000; r.g = []; r.e = Math.min(...E);
    if (port) { const sc = .74; for (let k = 0; k < 11; k++) { const c = cen(n, k); const x = E[k], a = Math.sin(Math.PI * clamp(x)); r.g.push([(EXP[k][0] - c[0]) * x + a * 26 * (k % 2 ? 1 : -1), (EXP[k][1] - c[1]) * x + Math.sin(fl * .9 + k * 1.7) * 5 * x, a * .1 * (k % 2 ? 1 : -1), lerp(1, sc * (k === 2 || k === 3 || k === 5 ? 1.15 : k === 0 ? .82 : k === 7 ? .8 : 1), x)]); } r.g[10][3] *= clamp(E[10], 0, 1.1); const a = fit([60, 130, 1540, 905], 4, h * .25, W - 4, h * .9), b = fit([0, 30, 1000, 1560], 6, h * .2, W - 6, h * .975); r.cam = a.map((v, i) => lerp(v, b[i], e)); }
    else { for (let k = 0; k < 11; k++) { const x = E[k], [X, Y] = EXL[k], a = Math.sin(Math.PI * clamp(x)); r.g.push([X * x - Y * .22 * a, Y * x + X * .22 * a + Math.sin(fl * .9 + k * 1.7) * 6 * x, [-.09, -.07, .02, -.02, 0, .03, -.07, .07, -.12, .1, 0][k] * x + a * .07 * (k % 2 ? 1 : -1) + Math.sin(fl * .6 + k) * .008 * x, k === 10 ? Math.max(0, x) : 1 + a * .05]); } const a = fit(BB.pig, W * .08, h * .24, W * .97, h * .96), b = fit([-110, -40, 1700, 1255], W * .1, h * .1, W * .985, h * .985); r.cam = a.map((v, i) => lerp(v, b[i], e)); } }
  else if (n === 'products') { r.g = []; for (let k = 0; k < 11; k++) { const c = INK.cell[k]; r.g.push(port ? [190 + (k % 3) * 370 - c[0], 150 + (k / 3 | 0) * 372 - c[1], 0, 1] : [0, 0, 0, 1]); } r.cam = port ? fit([0, 20, 1120, 1480], 4, h * .13, W - 4, h * .8) : fit([-10, 40, 1610, 1000], W * .05, h * .14, W * .95, h * .95); }
  else if (n === 'tor') r.cam = port ? fit([260, 0, 1340, 1000], 0, 0, W, h, true) : fit([0, 0, 1600, 1000], 0, 0, W, h, true);
  else if (n === 'coil') { r.cam = port ? fit(BB.coil, -W * .1, h * .06, W * 1.1, h * .7) : fit(BB.coil, W * .3, h * .02, W * 1.02, h * .98); r.rot = -1.5 + q * 1.5; }
  else r.cam = port ? fit(BB[n], 10, h * .09, W - 10, h * .8) : sec.dataset.side === 'L' ? fit(BB[n], W * .025, h * .1, W * .54, h * .95) : fit(BB[n], W * .46, h * .1, W * .975, h * .95);
  if (r.g && active >= 0) r.g[active][3] *= 1 + .16 * lift;
  return r; };

/* ---------- mozgás ---------- */
let sy = scrollY, vel = 0, T0 = performance.now(), last = T0, born = 0, lift = 0, lastAct = -1; const M = { x: -999, y: -999, f: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => { const d = Math.hypot(e.clientX - M.tx, e.clientY - M.ty); if (M.tx || M.ty) M.f = Math.min(M.f + d * .35, 30); M.tx = e.clientX; M.ty = e.clientY; pick(e); }, { passive: true });
let cur = null;
const pick = e => { if (!cur || !cur.g || !cur.settled || e.pointerType === 'touch' && e.type === 'pointermove') return; let best = -1, bd = 1e9; const c = cur.cam, n = cur.n;
  for (let k = 0; k < 11; k++) { const b = CEN[n][k], m = cen(n, k), x = (m[0] + cur.g[k][0]) * c[2] + c[0], y = (m[1] + cur.g[k][1]) * c[2] + c[1], sx = (b[2] - b[0]) / 2 * c[2] * cur.g[k][3], sy2 = (b[3] - b[1]) / 2 * c[2] * cur.g[k][3], d = Math.max(Math.abs(e.clientX - x) / sx, Math.abs(e.clientY - y) / sy2); if (d < 1.05 && d < bd) { bd = d; best = k; } }
  if (best >= 0) setActive(best); };
addEventListener('click', pick);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mins = s => { const [a, b] = s.split(':'); return a * 60 + +b; };
const BG = secs.map(s => hex(s.dataset.bg)), TM = secs.map(s => mins(s.dataset.time));
const ident = new Float32Array(44); for (let k = 0; k < 11; k++) ident[k * 4 + 3] = 1;
const figs = $$('figure'), clock = $('#clock'), pin = $('.end .pin'), prodH = $('#termekek header'); let vis = new Set(); const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)), { rootMargin: '15% 0px' }); figs.forEach(f => io.observe(f));
const pre = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { $$('img', e.target).forEach(i => i.loading = 'eager'); pre.unobserve(e.target); } }), { rootMargin: '250% 0px' }); figs.forEach(f => pre.observe(f));
const placeLabels = (box, r, on) => { box.classList.toggle('on', on); if (!on) return; [...box.children].forEach((b, k) => { const B = CEN[r.n][k], m = cen(r.n, k), c = r.cam, x = (m[0] + r.g[k][0]) * c[2] + c[0]; let y = r.n === 'products' ? (INK.cell[k][1] + r.g[k][1]) * c[2] + c[1] + 116 * c[2] : (m[1] + r.g[k][1]) * c[2] + c[1]; const cut = r.n === 'cuts';
    if (cut) { if (k === 9 && port) b.textContent = 'hátsó láb'; const hh = (B[3] - B[1]) / 2 * r.g[k][3] * c[2]; y += hh - (port ? 6 : 0); if (!port && (k === 3 || k === 1)) y -= 2 * hh + b.offsetHeight; } const bx = clamp(x - b.offsetWidth / 2, 2, W - b.offsetWidth - 2); b.style.transform = `translate(${bx.toFixed(1)}px,${Math.min(y, innerHeight - b.offsetHeight).toFixed(1)}px)`; }); };
const frame = now => {
  requestAnimationFrame(frame); if (document.hidden) return;
  const dt = Math.min((now - last) / 1000, .05); last = now; const tgt = scrollY, k = calm ? 1 : 1 - Math.exp(-dt * 9), o = sy; sy += (tgt - sy) * k; if (Math.abs(tgt - sy) < .3) sy = tgt; vel = lerp(vel, (sy - o) / Math.max(dt, .008), .2);
  const h = innerHeight, tm = calm ? 0 : (now - T0) / 1000; born = Math.min(1, born + dt / 2.4); if (calm || debug.has('y')) born = 1;
  let i = 0; for (let j = 1; j < secs.length; j++) if (sy > tops[j][0] - h * .92) i = j;
  const sc = secs[i].dataset.scene, span = { coil: 2.4, products: 1.5, cuts: 1.15 }[sc] || .98, enter = i ? clamp((sy - (tops[i][0] - h * .92)) / (h * span)) : 1, q = j => clamp((sy - tops[j][0]) / Math.max(1, tops[j][1] - h));
  let p = calm ? Math.round(enter) : enter;
  if (active !== lastAct) { lift = 0; lastAct = active; } lift = lerp(lift, 1, 1 - Math.exp(-dt * 10));
  const qi = q(i), cutQ = sc === 'cuts' ? qi : sc === 'products' ? 1 : 0; stepCuts(cutQ, dt, !['cuts', 'products'].includes(sc));
  let mode = [1, 0];
  let B = lay(SC[secs[i].dataset.scene] ? secs[i] : secs[0], q(i)), A = i ? lay(SC[secs[i - 1].dataset.scene] ? secs[i - 1] : secs[0], q(i - 1)) : { ...B, n: 'dust' };
  if (i === 0) p = born; let done = p > .97;
  const fam = x => x === 'pig' || x === 'fire';
  if (fam(A.n) && fam(B.n)) mode = [0, 3];
  if (B.n === 'cuts') { const w = ss(WAVE[0], WAVE[1], qi);                    // előbb az egész disznó, aztán a hullám, aztán a darabok
    if (enter < 1) { B = { ...B, n: 'pig', g: null, br: 1 }; mode = [0, 3]; done = false; }
    else if (w < 1) { A = { ...B, n: 'pig', g: null, br: 1 - w }; mode = [.12, 1]; p = calm ? Math.round(w) : w; done = false; } }
  if (B.n === 'products') mode = [.4, 2];
  B.settled = done; cur = B;
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); bind(A.n, 0); bind(B.n, 3);
  const off = Math.min(0, tops[secs.length - 1][0] + tops[secs.length - 1][1] - h - sy);   // a végén együtt gördül ki
  gl.uniform4f(u.camA, A.cam[0], A.cam[1] + off, A.cam[2], 0); gl.uniform4f(u.camB, B.cam[0], B.cam[1] + off, B.cam[2], 0); gl.uniform2f(u.rotAB, A.rot, B.rot); gl.uniform1f(u.uP, p); gl.uniform1f(u.uT, tm); gl.uniform1f(u.uMin, .8); gl.uniform1f(u.uD, D); gl.uniform1f(u.uDp, D); gl.uniform1f(u.uBoil, calm ? 0 : .7); gl.uniform2f(u.uMode, mode[0], mode[1]);
  gl.uniform2f(u.uR, W, H); gl.uniform2f(u.useG, A.g ? 1 : 0, B.g ? 1 : 0); gl.uniform2f(u.breathe, calm ? 0 : A.br, calm ? 0 : B.br);
  gl.uniform4fv(u.gA, A.g ? new Float32Array(A.g.flat()) : ident); gl.uniform4fv(u.gB, B.g ? new Float32Array(B.g.flat()) : ident);
  const cc = n => { const f = new Float32Array(22); if (CEN[n]) for (let k = 0; k < 11; k++) { const c = n === 'products' ? INK.cell[k] : cen(n, k); f[k * 2] = c[0]; f[k * 2 + 1] = c[1]; } return f; }; gl.uniform2fv(u.cA, cc(A.n)); gl.uniform2fv(u.cB, cc(B.n));
  M.x = lerp(M.x, M.tx, .25); M.y = lerp(M.y, M.ty, .25); M.f *= Math.exp(-dt * 3.2); gl.uniform4f(u.uM, M.x, M.y, calm ? 0 : M.f, clamp(W * .075, 50, 120));
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 16, N);
  /* háttér, óra, feliratok */
  const e = ss(.1, .75, enter), bg = i ? BG[i].map((v, c) => Math.round(lerp(BG[i - 1][c], v, e))) : BG[0]; root.style.setProperty('--bg', `rgb(${bg})`);
  const dark = bg[0] * .3 + bg[1] * .59 + bg[2] * .11 > 140; clock.style.color = dark ? '#22130c' : '#f7ecda'; clock.classList.toggle('on', i > 0 && B.n !== 'tor' && sy < tops[secs.length - 1][0] + tops[secs.length - 1][1] - h * .9);
  const mn = i ? lerp(TM[i - 1], TM[i], e) : TM[0]; $('#hh').style.transform = `rotate(${mn / 2}deg)`; $('#mh').style.transform = `rotate(${mn * 6}deg)`; $('span', clock).textContent = `${mn / 60 | 0}:${String(Math.floor(mn % 60)).padStart(2, '0')}`;
  const st = B.settled; placeLabels(labC, B, B.n === 'cuts' && st && B.e > .9 && q(i) < .985); const po = B.n === 'products' && st && q(i) < .97; placeLabels(labP, B, po); note.classList.toggle('on', po && active >= 0); if (po && !port) { note.style.left = (1290 * B.cam[2] + B.cam[0]) + 'px'; note.style.top = (735 * B.cam[2] + B.cam[1]) + 'px'; } prodH.style.opacity = sc === 'cuts' ? 0 : sc === 'products' ? ss(.55, .85, enter) : 1;
  if (B.n !== 'cuts' && B.n !== 'products' && active >= 0) setActive(-1); if (po && active < 0) setActive(6);
  pin.style.setProperty('--o', B.n === 'coil' ? ss(.78, .95, enter) : 0);
  if (!calm) vis.forEach(f => { const s = f._s; s.v += (-s.k * s.a - 1.7 * s.v + clamp(vel * .012, -22, 22) * (s.rest > 0 ? 1 : -1)) * dt; s.a += s.v * dt; f.style.setProperty('--r', (s.rest + clamp(s.a, -7, 7)).toFixed(3) + 'deg'); });
};
measure(); addEventListener('resize', measure); addEventListener('load', measure); new ResizeObserver(measure).observe(document.body); document.fonts && document.fonts.ready.then(measure);
if (debug.has('y')) { history.scrollRestoration = 'manual'; addEventListener('load', () => setTimeout(() => { measure(); const [a, b] = debug.get('y').split('.'); scrollTo(0, sy = tops[a][0] + (+('0.' + (b || 0))) * tops[a][1]); }, 300)); }
requestAnimationFrame(frame);
})();
