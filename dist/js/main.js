function run(THREE){
const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const TEST = !!window.__TEST;

document.documentElement.classList.add('js');
document.body.classList.add('locked');

/* ---------- kinetic type ---------- */
function splitKin(el) {
  let i = 0;
  el.setAttribute('aria-label', el.textContent.trim());
  const walk = node => {
    for (const ch of [...node.childNodes]) {
      if (ch.nodeType !== 3) { walk(ch); continue; }
      const frag = document.createDocumentFragment();
      for (const part of ch.textContent.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(' '); continue; }
        const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
        for (const c of part) {
          const s = document.createElement('span'); s.className = 'ch';
          s.style.setProperty('--i', i++); s.textContent = c; w.append(s);
        }
        frag.append(w);
      }
      ch.replaceWith(frag);
    }
  };
  walk(el);
}
document.querySelectorAll('.kin').forEach(splitKin);

/* ---------- rooms list (also the no-WebGL fallback) ---------- */
const roomsEl = $('rooms');
ROOMS.forEach((r, i) => {
  const li = document.createElement('li');
  const b = document.createElement('button');
  b.innerHTML = `<span class="no">${String(i + 1).padStart(2, '0')}</span><span class="nm"></span><span class="ln"></span>`;
  b.querySelector('.nm').textContent = r.name;
  b.querySelector('.ln').textContent = r.line;
  b.addEventListener('click', () => { roomsEl.classList.remove('on'); openRoom(i); });
  li.append(b); $('rooms-list').append(li);
});
{
  const li = document.createElement('li'), b = document.createElement('button');
  b.innerHTML = '<span class="no">00</span><span class="nm">Vault home</span><span class="ln">Back up to the desk and the vault door.</span>';
  b.addEventListener('click', () => { roomsEl.classList.remove('on'); goHome(); });
  li.append(b); $('rooms-list').prepend(li);
}
$('open-rooms').onclick = $('finale-rooms').onclick = () => roomsEl.classList.add('on');
$('close-rooms').onclick = () => roomsEl.classList.remove('on');

/* ---------- renderer ---------- */
THREE.ColorManagement.enabled = false; // every colour below is written as it should appear on screen
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('well'), antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  $('gate').classList.add('gone'); document.body.classList.remove('locked');
  roomsEl.classList.add('on');
  $('rooms-note').textContent = 'This device could not draw the 3D well, so here are the nine rooms as a list.';
  throw e;
}
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
camera.rotation.order = 'YXZ';

const FOG = new THREE.Vector3(0.020, 0.016, 0.016); // #050404
const shared = { uTime: { value: 0 }, uDim: { value: 1 }, uFog: { value: 0.024 }, uFogCol: { value: FOG } };

/* ---------- well layout ---------- */
const COUNTS = [12, 11, 11, 10, 10, 9, 9, 8, 8];
const HG = 2.3; // full sheet length, in visible-screen heights
const rings = [];
{
  let y = 0;
  COUNTS.forEach((n, i) => {
    const R = lerp(10, 5.4, i / 8), w = (2 * Math.PI * R / n) * 0.86, h = w * 1.05;
    if (i) y -= rings[i - 1].h / 2 + h / 2 + 0.55;
    rings.push({ R, n, w, h, y, dir: i % 2 ? -1 : 1 });
  });
}
const topY = rings[0].y + rings[0].h / 2;
const floorY = rings[8].y - rings[8].h / 2 - 6.2;
const WALL = 0.75;

/* ---------- screens ---------- */
const screenVS = `
uniform float uR,uBend,uUnroll,uH,uHg,uRoll;
varying vec2 vUv; varying float vDist; varying float vDepth;
void main(){
  vec3 p=position; float top=uH*.5; float dist=top-p.y;
  float L=mix(uH,uHg,uUnroll);
  if(dist>L){ float a=(dist-L)/uRoll; float r=uRoll+.002*a; p.y=top-L-r*sin(a); p.z=-(uRoll-r*cos(a)); }
  float th=p.x/uR;
  p.x=mix(p.x,uR*sin(th),uBend); p.z+=uBend*uR*(1.-cos(th));
  vUv=uv; vDist=dist/uHg;
  vec4 mv=modelViewMatrix*vec4(p,1.); vDepth=-mv.z; gl_Position=projectionMatrix*mv;
}`;
const screenFS = `
uniform sampler2D uMap; uniform float uScroll,uSpan,uHover,uDim,uOpen,uFog; uniform vec3 uFogCol;
varying vec2 vUv; varying float vDist; varying float vDepth;
void main(){
  vec3 c=texture2D(uMap,vec2(vUv.x,1.-(uScroll+vDist*uSpan))).rgb;
  float ex=min(vUv.x,1.-vUv.x);
  c*=.72+.28*smoothstep(0.,.02,ex);
  c+=vec3(.95,.9,.8)*(1.-smoothstep(0.,.006,min(ex,vDist*2.4)))*.55;
  if(!gl_FrontFacing) c=vec3(.05,.045,.042);
  c*=(1.0+.45*uHover+.15*uOpen)*mix(uDim,1.,uOpen);
  float f=mix(exp(-uFog*vDepth),1.,uOpen);
  gl_FragColor=vec4(mix(uFogCol,c,f),1.);
}`;
const screens = [], hits = [];
const hitMat = new THREE.MeshBasicMaterial({ visible: false });
const blank = new THREE.DataTexture(new Uint8Array([12, 11, 10, 255]), 1, 1); blank.needsUpdate = true;
const pageTex = ROOMS.map(() => blank);

rings.forEach((ri, i) => {
  const g = ri.group = new THREE.Group(); g.position.y = ri.y; g.rotation.y = i * 0.7; scene.add(g);
  const geo = new THREE.PlaneGeometry(ri.w, ri.h * HG, 16, 64); geo.translate(0, ri.h / 2 - ri.h * HG / 2, 0);
  const hitGeo = new THREE.PlaneGeometry(ri.w, ri.h);
  for (let j = 0; j < ri.n; j++) {
    const site = j%3===0?i:(i+j)%9, a = (j / ri.n) * Math.PI * 2;
    const mat = new THREE.ShaderMaterial({
      vertexShader: screenVS, fragmentShader: screenFS, side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: blank }, uScroll: { value: (i * 0.37 + j * 0.61) % 1 }, uSpan: { value: (HG * 1.05) / 4 },
        uHover: { value: 0 }, uOpen: { value: 0 }, uBend: { value: 1 }, uUnroll: { value: 0 },
        uR: { value: ri.R }, uH: { value: ri.h }, uHg: { value: ri.h * HG }, uRoll: { value: 0.14 },
        uDim: shared.uDim, uFog: shared.uFog, uFogCol: shared.uFogCol,
      },
    });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false;
    mesh.position.set(ri.R * Math.sin(a), 0, ri.R * Math.cos(a)); mesh.rotation.y = a + Math.PI;
    const hit = new THREE.Mesh(hitGeo, hitMat); mesh.add(hit);
    const s = { mesh, hit, mat, site, ring: i, kRaw: 0, target: 0, hover: 0, rate: 0.8 + ((j * 7 + i * 3) % 5) * 0.1,
      slotPos: mesh.position.clone(), slotQuat: mesh.quaternion.clone() };
    hit.userData.s = s; g.add(mesh); screens.push(s); hits.push(hit);
  }
});

/* ---------- wall, floor, pool, rim ---------- */
const worldVS = `varying vec3 vW; varying vec2 vUv; varying float vDepth; varying vec3 vN; varying vec3 vV;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vUv=uv; vec4 mv=viewMatrix*w; vDepth=-mv.z;
  vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
const wallH = topY + 1 - floorY;
const wall = new THREE.Mesh(
  new THREE.CylinderGeometry(rings[0].R + WALL, rings[8].R + WALL, wallH, 96, 1, true),
  new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: worldVS, uniforms: { uFloor: { value: floorY }, uFog: shared.uFog, uFogCol: shared.uFogCol },
    fragmentShader: `uniform float uFloor,uFog; uniform vec3 uFogCol; varying vec3 vW; varying float vDepth;
    void main(){ float a=atan(vW.z,vW.x); float rib=smoothstep(.9,1.,abs(sin(a*36.)));
      float seam=smoothstep(.97,1.,abs(sin(vW.y*1.3)));
      vec3 c=vec3(.058,.052,.049)*(1.-rib*.55)+vec3(.03,.027,.022)*seam;
      c=mix(uFogCol,c,exp(-uFog*vDepth));
      c+=vec3(0.,.19,.325)*exp(-(vW.y-uFloor)*.26)*.55;
      gl_FragColor=vec4(c,1.); }` }));
wall.position.y = floorY + wallH / 2; scene.add(wall);

const FIG = new THREE.Vector3(0, floorY, -1.3);
const floor = new THREE.Mesh(new THREE.CircleGeometry(rings[8].R + WALL, 96),
  new THREE.ShaderMaterial({ vertexShader: worldVS, uniforms: { uC: { value: FIG }, uTime: shared.uTime, uFog: shared.uFog, uFogCol: shared.uFogCol },
    fragmentShader: `uniform vec3 uC,uFogCol; uniform float uTime,uFog; varying vec3 vW; varying float vDepth;
    void main(){ if(length(vW.xz-vec2(.86,-3.65))<.81)discard; float r=length(vW.xz-uC.xz);
      vec3 pool=mix(vec3(.10,.50,.84),vec3(0.,.19,.325),smoothstep(0.,2.3,r));
      pool*=1.-smoothstep(1.5,3.9,r); pool*=1.+.07*sin(r*8.-uTime*1.1);
      pool*=1.-.75*(1.-smoothstep(.0,.34,length((vW.xz-uC.xz)*vec2(1.,.6)-vec2(0.,-.12)))); // the figure's shadow
      vec3 c=vec3(.03,.028,.027)+pool;
      gl_FragColor=vec4(mix(uFogCol,c,exp(-uFog*.3*vDepth)),1.); }` }));
floor.rotation.x = -Math.PI / 2; floor.position.y = floorY; scene.add(floor);

const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 2.5, 15, 48, 1, true),
  new THREE.ShaderMaterial({ vertexShader: worldVS, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    fragmentShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    void main(){ float e=pow(abs(dot(normalize(vN),normalize(vV))),1.6); float h=pow(1.-vUv.y,1.7);
      gl_FragColor=vec4(vec3(.04,.33,.6)*e*h*.34,1.); }` }));
shaft.position.set(FIG.x, floorY + 7.5, FIG.z); scene.add(shaft);

const rim = new THREE.Mesh(new THREE.TorusGeometry(rings[0].R + WALL, 0.07, 8, 160), new THREE.MeshBasicMaterial({ color: 0xfff3dc }));
rim.rotation.x = Math.PI / 2; rim.position.y = topY + 1; scene.add(rim);
rings.forEach(ri => {
  const t = new THREE.Mesh(new THREE.TorusGeometry(ri.R + WALL - 0.04, 0.014, 6, 120), new THREE.MeshBasicMaterial({ color: 0x5b4a2a }));
  t.rotation.x = Math.PI / 2; t.position.y = ri.y + ri.h / 2 + 0.27; scene.add(t);
});

/* ---------- dust ---------- */
{
  const N = 900, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt(Math.random()) * 8, a = Math.random() * 6.283;
    pos.set([r * Math.cos(a), Math.random(), r * Math.sin(a)], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: shared.uTime, uY0: { value: floorY }, uSpanY: { value: topY + 6 - floorY }, uPx: { value: 1 } },
    vertexShader: `uniform float uTime,uY0,uSpanY,uPx; varying float vA;
    void main(){ vec3 p=position; p.y=uY0+fract(p.y+uTime*.004)*uSpanY; float k=1.-(p.y-uY0)/uSpanY*.42; p.xz*=k;
      vec4 mv=modelViewMatrix*vec4(p,1.); vA=exp(-.07*-mv.z)*smoothstep(.3,1.5,-mv.z); gl_PointSize=uPx*26./-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(.95,.9,.82)*smoothstep(.5,.0,d)*vA*.5,1.); }` }));
  dust.frustumCulled = false; scene.add(dust); shared.dust = dust;
}

/* ---------- the figure ---------- */
const figure = new THREE.Group(); figure.position.copy(FIG); scene.add(figure);
const head = new THREE.Group(); head.position.y = 1.6; figure.add(head);
{
  const m = new THREE.ShaderMaterial({ vertexShader: worldVS,
    fragmentShader: `varying vec3 vN; varying vec3 vV;
    void main(){ float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.4); gl_FragColor=vec4(vec3(.012,.012,.015)+vec3(.05,.4,.74)*f,1.); }` });
  const part = (geo, x, y, z, sx = 1, sy = 1, sz = 1, parent = figure) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); parent.add(o); return o; };
  const leg = new THREE.CylinderGeometry(0.085, 0.06, 0.88, 10);
  part(leg, -0.095, 0.44, 0); part(leg, 0.095, 0.44, 0);
  part(new THREE.CylinderGeometry(0.2, 0.165, 0.66, 14), 0, 1.16, 0, 1, 1, 0.62);
  part(new THREE.SphereGeometry(0.2, 14, 10), 0, 1.47, 0, 1.2, 0.36, 0.64);
  const arm = new THREE.CylinderGeometry(0.052, 0.042, 0.66, 8);
  part(arm, -0.235, 1.15, 0).rotation.z = -0.07; part(arm, 0.235, 1.15, 0).rotation.z = 0.07;
  part(new THREE.CylinderGeometry(0.045, 0.052, 0.12, 8), 0, 1.56, 0);
  part(new THREE.SphereGeometry(0.105, 16, 12), 0, 0.1, 0.01, 0.92, 1.12, 1, head);
}

/* ---------- the big screen (zoetrope) ---------- */
const RB = rings[8].R + 0.45, SLITS = 26;
const bigMat = new THREE.ShaderMaterial({
  uniforms: { uA: { value: blank }, uB: { value: blank }, uProg: { value: 0 }, uN: { value: SLITS }, uR: { value: RB }, uFog: shared.uFog, uFogCol: shared.uFogCol },
  vertexShader: `uniform float uR; varying vec2 vUv; varying float vDepth;
  void main(){ vec3 p=position; float th=p.x/uR; p.x=uR*sin(th); p.z+=uR*(1.-cos(th)); vUv=uv;
    vec4 mv=modelViewMatrix*vec4(p,1.); vDepth=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D uA,uB; uniform float uProg,uN,uFog; uniform vec3 uFogCol; varying vec2 vUv; varying float vDepth;
  void main(){ float k=floor(vUv.x*uN), l=fract(vUv.x*uN);
    float q=clamp((uProg*(uN+4.)-k)/4.,0.,1.); q=q*q*(3.-2.*q);
    float open=step(abs(l-.5),.5*q);
    vec3 a=texture2D(uA,vUv).rgb, b=texture2D(uB,vUv+vec2(0.,(1.-q)*.05)).rgb;
    vec3 c=mix(a,b,open);
    c+=vec3(.95,.92,.85)*(1.-smoothstep(0.,.07,abs(abs(l-.5)-.5*q)))*step(.002,q)*step(q,.998)*.7;
    c*=mix(.5,1.,smoothstep(0.,.04,l)*smoothstep(0.,.04,1.-l));
    float ey=min(vUv.y,1.-vUv.y); c*=.6+.4*smoothstep(0.,.03,ey);
    gl_FragColor=vec4(mix(uFogCol,c*1.08,exp(-uFog*.5*vDepth)),1.); }` });
const big = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.5, 48, 1), bigMat);
big.position.set(0, floorY + 3.2, -RB); big.frustumCulled = false; scene.add(big);
const heroTex = ROOMS.map(() => blank);
const zoe = { idx: 0, prog: 0, hold: 1.2, lastSlit: -1 };

/* ---------- the elevator pod, riding with the camera ---------- */
const pod = new THREE.Group(); scene.add(pod);
{
  const gold = new THREE.MeshBasicMaterial({ color: 0xbc955a });
  const glass = new THREE.ShaderMaterial({ vertexShader: worldVS, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),3.); gl_FragColor=vec4(vec3(.5,.62,.8)*f*.16,1.); }` });
  const hoop = (r, y, t) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 96), gold); m.rotation.x = Math.PI / 2; m.position.y = y; pod.add(m); };
  hoop(1.49,-.67,.019); hoop(1.49,-.715,.006); hoop(1.5, -1.55, 0.016); hoop(1.05, -1.55, 0.008); hoop(1.5, 1.3, 0.016);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.5, 64), glass); disc.rotation.x = -Math.PI / 2; disc.position.y = -1.55; pod.add(disc);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.85, 64, 1, true), glass); tube.position.y = -0.125; pod.add(tube);
  for (const a of [1.25, -1.25, 2.2, -2.2, Math.PI]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.85, 6), gold);
    post.position.set(1.5 * Math.sin(a), -0.125, -1.5 * Math.cos(a)); pod.add(post);
  }
}

/* ---------- a floor you get off at: curved walls of that room, far from the shaft ---------- */
const ROOM_Y = 300, PANEL_R = 11, PANEL_W = 9.4, PANEL_H = PANEL_W * 536 / 960;
const strand=installStrand(THREE,scene,floorY,topY,reduced);
const roomGroup = new THREE.Group(); roomGroup.position.y = ROOM_Y; scene.add(roomGroup);
const panels = [];
{
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 11, 64, 1, false),
    new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: worldVS, uniforms: { uY: { value: ROOM_Y } },
      fragmentShader: `uniform float uY; varying vec3 vW;
      void main(){ float a=atan(vW.x,-vW.z); float col=pow(abs(sin(a*7.)),60.); float h=vW.y-uY;
        float wallMask=step(13.5,length(vW.xz));
        vec3 c=vec3(.03,.027,.025)+vec3(.8,.55,.25)*col*wallMask*(.25+.5*exp(-abs(h-2.)*.5));
        float r=length(vW.xz); c+=vec3(.10,.075,.04)*(1.-wallMask)*exp(-abs(r-9.5)*.5)*step(h,1.);
        gl_FragColor=vec4(c,1.); }` }));
  shell.position.y = 4.5; roomGroup.add(shell);
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_W, PANEL_H, 40, 1), new THREE.ShaderMaterial({
      uniforms: { uA: { value: blank }, uR: { value: PANEL_R } },
      vertexShader: `uniform float uR; varying vec2 vUv; void main(){ vec3 p=position; float th=p.x/uR; p.x=uR*sin(th); p.z+=uR*(1.-cos(th)); vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform sampler2D uA; varying vec2 vUv; void main(){ vec3 c=texture2D(uA,vUv).rgb; float e=min(min(vUv.x,1.-vUv.x)*1.8,min(vUv.y,1.-vUv.y)); c*=.55+.45*smoothstep(0.,.02,e); c+=vec3(.9,.72,.4)*(1.-smoothstep(0.,.006,e))*.5; gl_FragColor=vec4(c,1.); }` }));
    m.frustumCulled = false; roomGroup.add(m); panels.push(m);
  }
}
const room = { site: 0, yaw: 0, pitch: 0, maxYaw: 0.3, spots: [], drag: null };
const SPOT_UV = [[0.3, 0.42], [0.7, 0.56], [0.5, 0.3]];
const texByName = {};

/* ---------- post: bloom, speed streak, grain ---------- */
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false;
const quadScene = new THREE.Scene(); quadScene.add(quad);
const QVS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const pass = (fs, uniforms) => new THREE.ShaderMaterial({ vertexShader: QVS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
const mBright = pass(`uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c=texture2D(t,vUv).rgb; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.5,.95,l),1.); }`, { t: { value: null } });
const mBlur = pass(`uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
  void main(){ vec3 c=texture2D(t,vUv).rgb*.227; c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316; c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.070; gl_FragColor=vec4(c,1.); }`,
  { t: { value: null }, d: { value: new THREE.Vector2() } });
const mFinal = pass(`uniform sampler2D tS,tB1,tB2; uniform float uSpeed,uSign,uTime,uGrain; uniform vec2 uRes; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec2 d=vUv-.5; float r2=dot(d,d);
    float s=uSpeed*(.05+r2*1.5)*.5; vec3 c=vec3(0.);
    for(int i=0;i<8;i++){ float t=float(i)/7.; vec2 u=.5+d*(1.-s*t*uSign);
      c.r+=texture2D(tS,u+d*s*.10).r; c.g+=texture2D(tS,u).g; c.b+=texture2D(tS,u-d*s*.10).b; }
    c/=8.;
    c+=texture2D(tB1,vUv).rgb*.55+texture2D(tB2,vUv).rgb*.75;
    c*=1.-.6*pow(length(d)*1.22,2.4);
    c+=(h(vUv*uRes+fract(uTime)*91.7)-.5)*uGrain;
    gl_FragColor=vec4(max(c,0.),1.); }`,
  { tS: { value: null }, tB1: { value: null }, tB2: { value: null }, uSpeed: { value: 0 }, uSign: { value: 1 }, uTime: shared.uTime, uGrain: { value: 0.06 }, uRes: { value: new THREE.Vector2() } });
let rtS, rtA, rtB, rtC, rtD, zFloor = 3.4;
function runPass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); }

let pixelLimit=1700000,slow=0;function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.25,Math.sqrt(pixelLimit/(w*h))));
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w < h ? 72 : 56; camera.updateProjectionMatrix();
  zFloor = w < h ? 5.0 : 3.4;
  const b = renderer.getDrawingBufferSize(new THREE.Vector2());
  [rtS, rtA, rtB, rtC, rtD].forEach(r => r && r.dispose());
  rtS = new THREE.WebGLRenderTarget(b.x, b.y, { samples: 0 });
  const half = () => new THREE.WebGLRenderTarget(b.x >> 1, b.y >> 1, { depthBuffer: false });
  const quarter = () => new THREE.WebGLRenderTarget(b.x >> 2, b.y >> 2, { depthBuffer: false });
  rtA = half(); rtB = half(); rtC = quarter(); rtD = quarter();
  mFinal.uniforms.uRes.value.set(b.x, b.y);
  shared.dust.material.uniforms.uPx.value = b.y / 900;
}
resize(); addEventListener('resize', resize);

/* ---------- camera path ---------- */
const P = { intro: 0.06, desc: 0.70, settle: 0.775, hold: 0.865 };
const yStart = rings[0].y + 0.3, yEnd = rings[8].y - 0.4, yStand = floorY + 1.62;
function camAt(p) {
  let y, z = 0, pitch, yaw = 0;
  if (p < P.intro) { const t = ease(p / P.intro); y = lerp(topY + 6.5, yStart, t); pitch = lerp(-0.95, -0.34, t); }
  else if (p < P.desc) { y = lerp(yStart, yEnd, (p - P.intro) / (P.desc - P.intro)); pitch = -0.34; }
  else if (p < P.settle) { const t = ease((p - P.desc) / (P.settle - P.desc)); y = lerp(yEnd, yStand, t); z = lerp(0, zFloor, t); pitch = lerp(-0.34, 0.13, t); }
  else if (p < P.hold) { y = yStand; z = zFloor; pitch = 0.13; }
  else { const t = (p - P.hold) / (1 - P.hold); y = lerp(yStand, topY + 75, ease(t)); z = lerp(zFloor, 0, smooth(0, 0.3, t)); pitch = lerp(0.13, -Math.PI / 2 + 0.002, smooth(0, 0.42, t)); yaw = 1.3 * ease(t); }
  return { y, z, pitch, yaw };
}
const pForRing = i => lerp(P.intro, P.desc, clamp((yStart - rings[i].y) / (yStart - yEnd)));

/* ---------- state ---------- */
const sound = new Sound();
let mode = 'gate', ps = 0, vel = 0, speed = 0, forceP = null, clock = 0, frame = 0;
let current = null, openScrollY = 0, hovered = null, gazed = null, clickAcc = 0, lastClick = 0, figYaw = 0, figPitch = 0;
const pointer = { x: 0, y: 0, nx: 0, ny: 0, has: false, moved: false };
const ray = new THREE.Raycaster(); const v2 = new THREE.Vector2();
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpQ2 = new THREE.Quaternion();
const caps = [...document.querySelectorAll('.cap')].map(el => ({ el, from: +el.dataset.from, to: +el.dataset.to, kin: el.querySelector('.kin') }));
const levelEl = $('level'), railDot = $('rail-dot'), crankEl = $('crank');
for (let i = 0; i < 10; i++) { const t = document.createElement('i'); t.style.top = (i / 9) * 100 + '%'; $('rail').append(t); }
let levelText = '', nearFloor = -1;
const buzz=controls(i=>{if(mode==='home')arrive();closeScreen();if(mode==='room')leaveRoom(true);scrollTo({top:pForRing(i)*(document.documentElement.scrollHeight-innerHeight),behavior:'instant'})},asset)
const getoffBtn = $('getoff');
getoffBtn.onclick = () => { if (nearFloor >= 0) enterRoom(nearFloor); };
$('sheet-off').onclick = () => { if (current) enterRoom(current.site); };

function pick(x, y) {
  v2.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(v2, camera);
  const hit = ray.intersectObjects(hits, false)[0];
  return hit ? hit.object.userData.s : null;
}

function openScreen(s) {
  if (current && current !== s) current.target = 0;
  current = s; s.target = 1; scene.add(s.mesh); openScrollY = scrollY;
  const r = ROOMS[s.site];
  $('sheet-tag').textContent = `${String(s.site + 1).padStart(2, '0')} / 09  ·  ${r.tag}`;
  $('sheet-name').textContent = r.name; $('sheet-line').textContent = r.line;
  $('sheet').classList.add('on');
  sound.click(0.9, true);
}
function closeScreen() {
  if (!current) return;
  current.target = 0; current = null; $('sheet').classList.remove('on'); sound.click(0.6, true);
}
function openRoom(site) {
  if (mode === 'room') leaveRoom(true);
  if (mode !== 'ride' && mode !== 'room') arrive();
  const cy = camera.position.y;
  let ri = 0; rings.forEach((r, i) => { if (Math.abs(r.y - cy) < Math.abs(rings[ri].y - cy)) ri = i; });
  const cands = screens.filter(s => s.site === site).sort((a, b) => Math.abs(a.ring - ri) - Math.abs(b.ring - ri));
  const s = cands[0]; if (!s) return;
  const max = document.documentElement.scrollHeight - innerHeight;
  if (ps < P.intro || ps > P.desc || s.ring !== ri) scrollTo(0, pForRing(s.ring) * max);
  openScreen(s); openScrollY = scrollY;
}

function updateOpen(s, dt) {
  s.kRaw = clamp(s.kRaw + (s.target ? dt : -dt) / (reduced ? 0.01 : 0.95));
  const k = ease(s.kRaw), ri = rings[s.ring], u = s.mat.uniforms;
  ri.group.updateMatrixWorld();
  tmpV.copy(s.slotPos).applyMatrix4(ri.group.matrixWorld);
  tmpQ.copy(ri.group.quaternion).multiply(s.slotQuat);
  const D = 3, vh = 2 * D * Math.tan((camera.fov * Math.PI) / 360), vw = vh * camera.aspect, sh = ri.h * HG, wide = camera.aspect > 1.2;
  const sc = wide ? Math.min((vh * 0.9) / sh, (vw * 0.44) / ri.w) : Math.min((vw * 0.88) / ri.w, (vh * 0.96) / sh);
  tmpV2.set(wide ? -vw * 0.2 : 0, (sc * (sh - ri.h)) / 2, -D).applyQuaternion(camera.quaternion).add(camera.position);
  s.mesh.position.lerpVectors(tmpV, tmpV2, k);
  s.mesh.quaternion.slerpQuaternions(tmpQ, camera.quaternion, k);
  s.mesh.scale.setScalar(lerp(1, sc, k));
  u.uBend.value = 1 - k; u.uUnroll.value = smooth(0.3, 1, s.kRaw); u.uOpen.value = k;
  if (!s.target && s.kRaw <= 0) {
    ri.group.add(s.mesh); s.mesh.position.copy(s.slotPos); s.mesh.quaternion.copy(s.slotQuat); s.mesh.scale.setScalar(1);
    u.uBend.value = 1; u.uUnroll.value = 0; u.uOpen.value = 0;
  }
}

/* ---------- frame ---------- */
function step(dt) {
  clock += dt; frame++; shared.uTime.value = clock;
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const riding = mode === 'ride';
  const pT = forceP !== null ? forceP : riding || mode === 'room' ? clamp(scrollY / max) : 0;
  const prev = ps; ps += (pT - ps) * (forceP !== null ? 1 : 1 - Math.exp(-dt * 5.5));
  vel = lerp(vel, (ps - prev) / dt, 0.35);
  speed = lerp(speed, clamp(Math.abs(vel) / 0.2), 0.2);
  if (current && Math.abs(scrollY - openScrollY) > 90) closeScreen();

  // camera
  const c = camAt(ps);
  pointer.nx = lerp(pointer.nx, pointer.x, 0.06); pointer.ny = lerp(pointer.ny, pointer.y, 0.06);
  const sway = reduced ? 0 : Math.sin(clock * 0.21) * 0.05, look = ps > P.hold ? 1 - smooth(P.hold, P.hold + 0.04, ps) : 1;
  camera.position.set(0, c.y, c.z);
  camera.rotation.set(c.pitch - pointer.ny * 0.2 * look, c.yaw + (sway - pointer.nx * 0.42) * look, 0);
  pod.position.set(0, c.y, c.z); pod.visible = mode !== 'room' && ps < P.hold + 0.012;
  if (mode === 'room') {
    camera.position.set(0, ROOM_Y + 1.6, 0); camera.rotation.set(0.1 + room.pitch, room.yaw, 0);
    if (!room.drag && !reduced) room.yaw += Math.sin(clock * 0.3) * 0.0004;
  }
  camera.updateMatrixWorld();
  if (mode === 'room') updateRoom();

  // rings: scroll speed drives the turning, deeper rings turn faster
  const base = reduced ? 0.006 : 0.022;
  rings.forEach((ri, i) => { ri.group.rotation.y += ri.dir * (base * (1 + i * 0.3) + vel * 7.5 * (1 + i * 0.22)) * dt; });
  // playback: every screen scrolls its page top to bottom, faster with scroll speed
  const play = (0.014 + vel * 1.1) * dt;
  for (const s of screens) {
    const u = s.mat.uniforms; u.uScroll.value += play * s.rate * (s === current ? 1.6 : 1);
    s.hover = lerp(s.hover, s === hovered ? 1 : 0, 0.15); u.uHover.value = s.hover;
    if (s.kRaw > 0 || s.target) updateOpen(s, dt);
  }
  shared.uDim.value = lerp(shared.uDim.value, current ? 0.2 : 1, 0.08);

  // gaze: hovered screen, else whatever sits at the centre of view
  if (pointer.moved) { pointer.moved = false; hovered = current || !riding ? null : pick(pointer.px, pointer.py); document.body.style.cursor = hovered ? 'pointer' : ''; }
  if (frame % 6 === 0) gazed = pick(innerWidth / 2, innerHeight / 2);
  const g = current || hovered || gazed;
  if (g) g.hit.getWorldPosition(tmpV); else big.getWorldPosition(tmpV);
  const dx = tmpV.x - FIG.x, dz = tmpV.z - FIG.z, dy = tmpV.y - (floorY + 1.7);
  let dYaw = Math.atan2(dx, dz) - figYaw; dYaw = Math.atan2(Math.sin(dYaw), Math.cos(dYaw));
  figYaw += dYaw * (1 - Math.exp(-dt * 2.2)); figure.rotation.y = figYaw;
  figPitch = lerp(figPitch, clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.75, 0.2), 0.05); head.rotation.x = figPitch;

  // zoetrope: runs while you stand at the bottom; scrolling cranks it faster
  const atFloor = ps > P.desc - 0.03 && ps < P.hold + 0.05;
  if (atFloor) {
    const rate = 1 + speed * 5;
    if (zoe.hold > 0) zoe.hold -= dt * rate;
    else {
      zoe.prog += (dt * rate) / 1.9;
      const slit = Math.floor(zoe.prog * (SLITS + 4));
      if (slit !== zoe.lastSlit && slit < SLITS) { zoe.lastSlit = slit; sound.click(0.55, true); }
      if (zoe.prog >= 1) { zoe.idx = (zoe.idx + 1) % 9; zoe.prog = 0; zoe.hold = 1.7; zoe.lastSlit = -1; }
    }
  }
  bigMat.uniforms.uA.value = heroTex[zoe.idx]; bigMat.uniforms.uB.value = heroTex[(zoe.idx + 1) % 9]; bigMat.uniforms.uProg.value = zoe.prog;
  const shown = zoe.prog > 0.5 ? (zoe.idx + 1) % 9 : zoe.idx, crank = `${String(shown + 1).padStart(2, '0')} / 09  ·  ${ROOMS[shown].name}`;
  if (crankEl.textContent !== crank) crankEl.textContent = crank;

  // sound: ratchet pawls as the rings turn, wind with speed and height
  clickAcc += Math.abs(vel) * dt * 190;
  if (clickAcc >= 1 && clock - lastClick > 0.03) { clickAcc = 0; lastClick = clock; sound.click(0.25 + speed * 0.6); }
  const height = smooth(P.hold + 0.02, 1, ps);
  sound.update(speed, height);

  // captions, level, rail
  for (const cp of caps) {
    const on = riding && ps >= cp.from && ps < cp.to && !current;
    if (cp.on !== on) { cp.on = on; cp.el.classList.toggle('on', on); cp.kin && cp.kin.classList.toggle('on', on); }
  }
  let lt = '';
  let near = -1;
  if (mode === 'room') lt = `Floor <b>${String(room.site + 1).padStart(2, '0')}</b> · ${ROOMS[room.site].name}`;
  else if (ps < P.intro) lt = 'Elevator · top of the shaft';
  else if (ps < P.desc) { let ri = 0; rings.forEach((r, i) => { if (Math.abs(r.y - c.y) < Math.abs(rings[ri].y - c.y)) ri = i; }); near = ri; lt = `Floor <b>${String(ri + 1).padStart(2, '0')}</b> · ${ROOMS[ri].name}`; }
  else if (ps < P.hold + 0.02) lt = 'The bottom of the shaft';
  if (!riding || current) near = -1;
  $('previews').hidden=!riding||!!current||ps>.015;strand(clock, riding && !current && ps<P.hold+.015)
  $('dock').hidden=!riding||!!current
  $('liftview').hidden=!riding||!!current||ps>.043
  $('liftview').style.opacity=1-smooth(.002,.043,ps)
  if (near !== nearFloor) { if(near>=0)buzz(); nearFloor = near; getoffBtn.hidden = near < 0; }
  if (lt !== levelText) { levelText = lt; levelEl.innerHTML = lt; }
  railDot.style.top = clamp((topY - c.y) / (topY - yStand)) * 100 + '%';

  // render: scene, bloom at half and quarter size, then the lens pass
  renderer.setRenderTarget(rtS); renderer.render(scene, camera);
  mBright.uniforms.t.value = rtS.texture; runPass(mBright, rtA);
  mBlur.uniforms.t.value = rtA.texture; mBlur.uniforms.d.value.set(1 / rtA.width, 0); runPass(mBlur, rtB);
  mBlur.uniforms.t.value = rtB.texture; mBlur.uniforms.d.value.set(0, 1 / rtA.height); runPass(mBlur, rtA);
  mBlur.uniforms.t.value = rtA.texture; mBlur.uniforms.d.value.set(1.6 / rtC.width, 0); runPass(mBlur, rtC);
  mBlur.uniforms.t.value = rtC.texture; mBlur.uniforms.d.value.set(0, 1.6 / rtC.height); runPass(mBlur, rtD);
  const f = mFinal.uniforms; f.tS.value = rtS.texture; f.tB1.value = rtA.texture; f.tB2.value = rtD.texture;
  f.uSpeed.value = reduced ? 0 : speed; f.uSign.value = vel >= 0 ? 1 : -1; f.uGrain.value = reduced ? 0.03 : 0.06;
  runPass(mFinal, null);
}

let last = performance.now();
function loop(now) {
  if(mode==='ride'&&now-last>85&&++slow===4){pixelLimit=420000;resize()}const dt = Math.min(0.12, (now - last) / 1000) || 0.016; last = now;
  if((mode==='ride'||mode==='room')&&!document.getElementById("drawer").open)step(dt);else sound.update(0,0);requestAnimationFrame(loop);
}

/* ---------- input ---------- */
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1;
  pointer.px = e.clientX; pointer.py = e.clientY; pointer.moved = true;
});
addEventListener('click', e => {
  if (mode !== 'ride' || (!current && ps<.043) || e.target.closest('button, a, .rooms, #gate, dialog')) return;
  if (current) { if (!e.target.closest('.sheet')) closeScreen(); return; }
  if(!current && ps>.043 && strand.pick(e.clientX,e.clientY,camera))return; const s = pick(e.clientX, e.clientY);
  if (s) openScreen(s);
});
addEventListener('keydown', e => { if (!$('drawer').open && e.key === 'Escape') { closeScreen(); roomsEl.classList.remove('on'); } });
$('sheet-close').onclick = closeScreen;
$('again').onclick = () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });

const soundBtn = $('toggle-sound');
function setSoundLabel() { soundBtn.textContent = sound.on ? 'Sound on' : 'Sound off'; soundBtn.setAttribute('aria-pressed', String(sound.on)); }
soundBtn.onclick = () => { if (sound.on) sound.setOn(false); else sound.start(); setSoundLabel(); };

/* ---------- vault home: the founder's desk-and-vault film, held on the closed door ---------- */
const video = $('home-video'), homeEl = $('home'), HOLD = 6.6;
let opened = false, videoOk = false, holdTimer = 0;
function showOpen() { if(opened||mode!=='home')return; clearTimeout(holdTimer); homeEl.classList.add('ready'); $('home-title').classList.add('on'); }
video.addEventListener('timeupdate', () => { if (mode === 'home' && !opened && video.currentTime >= HOLD) { video.pause(); showOpen(); } });
function enter(withSound) {
  if (mode !== 'gate') return;
  mode = 'home';
  if (withSound) sound.start();
  setSoundLabel();
  $('gate').classList.add('gone'); homeEl.classList.add('on');
  video.loop = false; video.muted = !withSound;
  try { video.currentTime = 0; } catch {}
  video.play().then(() => { videoOk = true; }).catch(showOpen);
  holdTimer = setTimeout(showOpen, 9500);
}
$('skip').onclick=()=>{video.pause();try{video.currentTime=HOLD}catch{}showOpen()};function goHome() {
  if (mode === 'room') leaveRoom(true);
  closeScreen(); mode = 'home'; opened = false; video.ontimeupdate=null; document.body.classList.add('locked');
  video.pause(); video.loop = false; video.muted = !sound.on;
  try { video.currentTime = HOLD; } catch {}
  homeEl.classList.add('on'); showOpen();
}
function arrive() {
  if (mode === 'ride') return; ps=0;
  mode = 'ride'; opened = true; video.pause(); clearTimeout(holdTimer);
  homeEl.classList.remove('on', 'ready'); $('gate').classList.add('gone');
  document.body.classList.remove('locked'); scrollTo(0, 0);
  setTimeout(() => { // afterwards the film loops, silent, on the big screen at the bottom
    if (mode === 'home') return;
    video.muted = true; video.loop = true;
    video.play().then(() => { if (!heroVideo) { heroVideo = new THREE.VideoTexture(video); heroTex[0] = heroVideo; } }).catch(() => {});
  }, 1400);
}
let heroVideo = null;
$('open-vault').onclick = () => {
  if (opened) return;
  opened = true; homeEl.classList.remove('ready');
  for (let i = 0; i < 7; i++) setTimeout(() => sound.click(0.9, true), i * 130);
  if (videoOk || video.readyState >= 2) {
    const left = Math.max(1, (video.duration || 15) - video.currentTime);
    video.play().catch(() => {});
    video.ontimeupdate=()=>{if(mode==='home'&&opened&&video.currentTime>=10.55)arrive()};
    clearTimeout(holdTimer); holdTimer=setTimeout(()=>{if(mode==='home'&&opened)arrive()},4600);
  } else arrive();
};

/* ---------- getting off at a floor ---------- */
const fadeEl = $('fade'), roomEl = $('room'), hotsEl = $('hots'), canvas = $('well');
function fade(fn) { fadeEl.classList.add('on'); setTimeout(() => { fn(); fadeEl.classList.remove('on'); }, reduced ? 0 : 470); }
function enterRoom(site) {
  closeScreen(); sound.click(0.8, true);
  fade(() => {
    mode = 'room'; room.site = site; room.yaw = 0; room.pitch = 0;
    const r = ROOMS[site], n = r.imgs.length;
    room.maxYaw = n > 1 ? 1.15 : 0.32;
    const angles = n === 1 ? [0] : n === 2 ? [-0.46, 0.46] : [0, -0.92, 0.92];
    panels.forEach((m, i) => {
      m.visible = i < n; if (i >= n) return;
      const th = angles[i];
      m.position.set(PANEL_R * Math.sin(th), 2.9, -PANEL_R * Math.cos(th)); m.rotation.y = -th;
      m.material.uniforms.uA.value = texByName[r.imgs[i]] || blank; m.updateMatrixWorld();
    });
    hotsEl.textContent = '';
    room.spots = r.feats.map((text, i) => {
      const panel = panels[i % n], [u, v] = SPOT_UV[i % 3];
      const th = ((u - 0.5) * PANEL_W) / PANEL_R;
      const pos = new THREE.Vector3(PANEL_R * Math.sin(th), (v - 0.5) * PANEL_H, PANEL_R * (1 - Math.cos(th)) + 0.05).applyMatrix4(panel.matrixWorld);
      const el = document.createElement('button'); el.className = 'hot'; el.setAttribute('aria-label', text);
      el.onclick = () => { room.spots.forEach(sp => sp.el.classList.toggle('sel', sp.el === el)); $('room-spot').textContent = text; sound.click(0.6); };
      hotsEl.append(el); return { pos, el };
    });
    $('room-tag').textContent = `Floor ${String(site + 1).padStart(2, '0')}  ·  ${r.tag}`;
    $('room-name').textContent = r.name;
    $('room-spot').textContent = r.line + ' Drag to look around, then tap a gold marker.';
    $('game').hidden = site !== 2; game.shots = 0; game.goals = 0; $('game-score').textContent = 'Stop the marker inside the gold.';
    roomEl.classList.add('on'); document.body.classList.add('locked'); canvas.style.touchAction = 'none';
  });
}
function leaveRoom(now) {
  const done = () => { mode = 'ride'; roomEl.classList.remove('on'); hotsEl.textContent = ''; room.spots = []; document.body.classList.remove('locked'); canvas.style.touchAction = ''; };
  if (now) done(); else { sound.click(0.8, true); fade(done); }
}
$('room-back').onclick = () => leaveRoom(false);
function updateRoom() {
  for (const sp of room.spots) {
    tmpV.copy(sp.pos).project(camera);
    const vis = tmpV.z < 1 && Math.abs(tmpV.x) < 1.05 && Math.abs(tmpV.y) < 1.05;
    sp.el.style.display = vis ? '' : 'none';
    if (vis) { sp.el.style.left = (tmpV.x * 0.5 + 0.5) * innerWidth + 'px'; sp.el.style.top = (-tmpV.y * 0.5 + 0.5) * innerHeight + 'px'; }
  }
  if (!$('game').hidden) { game.mark = 0.5 + 0.5 * Math.sin(clock * 3.1); $('game-mark').style.left = game.mark * 100 + '%'; }
}
canvas.addEventListener('pointerdown', e => { if (mode === 'room') { room.drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener('pointermove', e => {
  if (mode !== 'room' || !room.drag) return;
  room.yaw = clamp(room.yaw + (e.clientX - room.drag.x) * 0.0045, -room.maxYaw, room.maxYaw);
  room.pitch = clamp(room.pitch + (e.clientY - room.drag.y) * 0.002, -0.18, 0.22);
  room.drag.x = e.clientX; room.drag.y = e.clientY;
});
for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { room.drag = null; });
const game = { mark: 0.5, zone: 0.5, shots: 0, goals: 0 };
function placeZone() { game.zone = 0.15 + Math.random() * 0.7; $('game-zone').style.left = (game.zone - 0.13) * 100 + '%'; }
placeZone();
$('game-shoot').onclick = () => {
  const hit = Math.abs(game.mark - game.zone) < 0.13; game.shots++; if (hit) game.goals++;
  $('game-score').textContent = `${hit ? 'Goal.' : 'Wide.'} ${game.goals} of ${game.shots}`;
  sound.click(hit ? 1 : 0.4, hit); placeZone();
};

$('enter-sound').onclick = () => enter(true);
$('enter-quiet').onclick = () => enter(false);

/* ---------- assets ---------- */
async function boot() {
  const fonts = document.fonts ? Promise.race([
    Promise.all([document.fonts.load('600 58px "Bodoni Moda"'), document.fonts.load('italic 500 46px "Bodoni Moda"'), document.fonts.load('400 22px Jost'), document.fonts.load('500 14px Jost')]),
    new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve();
  const [images] = await Promise.all([loadImages(), fonts]);
  const k = innerWidth >= 900 && !coarse ? 1.5 : 1, aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  ROOMS.forEach((r, i) => {
    const t = new THREE.CanvasTexture(drawPage(r, i, images, k));
    t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; pageTex[i] = t;
  });
  for (const [n, im] of Object.entries(images)) if (im) { const t = new THREE.Texture(im); t.needsUpdate = true; texByName[n] = t; }
  ROOMS.forEach((r, i) => { if (texByName[r.imgs[0]]) heroTex[i] = texByName[r.imgs[0]]; });
  for (const s of screens) s.mat.uniforms.uMap.value = pageTex[s.site];
  $('enter-sound').disabled = $('enter-quiet').disabled = false;
  $('gate-status').textContent = 'Nine floors';
}
boot().catch(()=>{location.hash='flat';location.reload()});

window.__well = { step, seek: p => { forceP = p; }, enter, arrive, enterRoom, leaveRoom, goHome, open: i => openScreen(screens[i]), close: closeScreen, state: () => ({ ps, zoe }) };
if (!TEST) requestAnimationFrame(loop);

}
