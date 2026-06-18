// ════════════════════════════════
//  THREE.JS 3D SCENE
// ════════════════════════════════
const canvas = document.getElementById('three');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 0, 180);

// ── STARFIELD ──
const starGeo = new THREE.BufferGeometry();
const starCount = 4000;
const starPos = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  starPos[i*3]   = (Math.random() - 0.5) * 1800;
  starPos[i*3+1] = (Math.random() - 0.5) * 1800;
  starPos[i*3+2] = (Math.random() - 0.5) * 1800;
  const r = Math.random();
  if (r < 0.15)      { starColors[i*3]=1;    starColors[i*3+1]=0.82; starColors[i*3+2]=0.4; }  // gold
  else if (r < 0.28) { starColors[i*3]=0.66; starColors[i*3+1]=0.33; starColors[i*3+2]=1; }    // purple
  else if (r < 0.4)  { starColors[i*3]=0;    starColors[i*3+1]=0.83; starColors[i*3+2]=1; }    // cyan
  else               { starColors[i*3]=1;    starColors[i*3+1]=1;    starColors[i*3+2]=1; }    // white
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('color',    new THREE.BufferAttribute(starColors, 3));
const starMat = new THREE.PointsMaterial({ size: 0.9, vertexColors: true, transparent: true, opacity: 0.88, sizeAttenuation: true });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// ── NEBULA PARTICLES ──
const nebGeo = new THREE.BufferGeometry();
const nebCount = 300;
const nebPos = new Float32Array(nebCount * 3);
const nebColors = new Float32Array(nebCount * 3);
for (let i = 0; i < nebCount; i++) {
  const theta = Math.random() * Math.PI * 2;
  const r = 200 + Math.random() * 400;
  nebPos[i*3]   = Math.cos(theta) * r + (Math.random()-0.5)*100;
  nebPos[i*3+1] = (Math.random()-0.5) * 300;
  nebPos[i*3+2] = Math.sin(theta) * r + (Math.random()-0.5)*100;
  nebColors[i*3]   = Math.random() * 0.2;
  nebColors[i*3+1] = Math.random() * 0.3 + 0.2;
  nebColors[i*3+2] = Math.random() * 0.5 + 0.5;
}
nebGeo.setAttribute('position', new THREE.BufferAttribute(nebPos, 3));
nebGeo.setAttribute('color',    new THREE.BufferAttribute(nebColors, 3));
const nebMat = new THREE.PointsMaterial({ size: 3.5, vertexColors: true, transparent: true, opacity: 0.18, sizeAttenuation: true });
const nebula = new THREE.Points(nebGeo, nebMat);
scene.add(nebula);

// ── EARTH ──
const earthGeo  = new THREE.SphereGeometry(42, 64, 64);
const earthMat  = new THREE.MeshPhongMaterial({ color: 0x0a1a4a, emissive: 0x020820, specular: 0x334488, shininess: 25 });
const earthMesh = new THREE.Mesh(earthGeo, earthMat);
earthMesh.position.set(70, -20, -80);
scene.add(earthMesh);

const glowMesh = new THREE.Mesh(
  new THREE.SphereGeometry(45, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0x0044aa, transparent: true, opacity: 0.08, side: THREE.BackSide })
);
glowMesh.position.copy(earthMesh.position);
scene.add(glowMesh);

const wireMesh = new THREE.Mesh(
  new THREE.SphereGeometry(42.5, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0x0066ff, transparent: true, opacity: 0.07, wireframe: true })
);
wireMesh.position.copy(earthMesh.position);
scene.add(wireMesh);

// ── FLIGHT PATH ARCS ──
function makeArc(start, end, earthPos, color, height) {
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const mid = new THREE.Vector3().lerpVectors(start, end, t);
    mid.normalize().multiplyScalar(42 + height * Math.sin(Math.PI * t));
    pts.push(mid.clone().add(earthPos));
  }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.12, 4, false);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 });
  return new THREE.Mesh(geo, mat);
}

const ep = earthMesh.position;
[
  { a: new THREE.Vector3(0.3,0.9,-0.3),  b: new THREE.Vector3(-0.5,0.5,0.7),   c: 0x00d4ff, h: 9 },
  { a: new THREE.Vector3(0.6,0.5,0.6),   b: new THREE.Vector3(-0.7,0.3,-0.6),  c: 0xffd166, h: 7 },
  { a: new THREE.Vector3(-0.2,0.8,0.5),  b: new THREE.Vector3(0.7,-0.2,-0.7),  c: 0xa855f7, h: 11 },
  { a: new THREE.Vector3(0.1,0.6,-0.8),  b: new THREE.Vector3(-0.8,0.4,0.4),   c: 0x00ffaa, h: 8 },
  { a: new THREE.Vector3(0.9,0.3,0.3),   b: new THREE.Vector3(-0.1,-0.5,0.9),  c: 0xff88cc, h: 10 },
].forEach(r => {
  r.a.normalize().multiplyScalar(42);
  r.b.normalize().multiplyScalar(42);
  scene.add(makeArc(r.a, r.b, ep, r.c, r.h));
});

// ── DESTINATION DOTS ──
[[0.3,0.88,-0.37],[0.62,0.48,0.62],[-0.18,0.78,0.6],[0.71,-0.22,-0.67],
 [-0.72,0.42,-0.55],[0.88,0.32,0.35],[-0.1,-0.48,0.87],[0.55,0.65,-0.52]
].forEach(([x,y,z]) => {
  const v = new THREE.Vector3(x,y,z).normalize().multiplyScalar(43.2);
  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x00d4ff })
  );
  dot.position.copy(v).add(ep);
  scene.add(dot);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.7, 1.1, 16),
    new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
  );
  ring.position.copy(dot.position);
  ring.lookAt(ep);
  scene.add(ring);
});

// ── AIRPLANES ──
function makePlane(color, scale) {
  const group = new THREE.Group();
  const mat = new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.3, shininess: 80 });
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(0.28*scale, 0.18*scale, 3.2*scale, 8), mat);
  fus.rotation.z = Math.PI / 2;
  group.add(fus);
  group.add(new THREE.Mesh(new THREE.BoxGeometry(0.2*scale, 5.5*scale, 0.08*scale),
    new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.2 })));
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.15*scale, 1.8*scale, 0.06*scale),
    new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.2 }));
  tail.position.set(-1.3*scale, 0, 0.2*scale);
  tail.rotation.x = 0.5;
  group.add(tail);
  const eMat = new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.8 });
  [-1.2, 1.2].forEach(y => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.25*scale, 8, 8), eMat);
    e.position.set(0.2*scale, y*scale, 0);
    group.add(e);
  });
  return group;
}

const planes = [];
[
  { radius: 100, speed: 0.0018, yOff: 15,  phase: 0,            color: 0xffffff, scale: 1.1 },
  { radius: 130, speed: 0.0013, yOff: -8,  phase: Math.PI,      color: 0x00d4ff, scale: 0.9 },
  { radius: 80,  speed: 0.0024, yOff: 25,  phase: Math.PI*0.7,  color: 0xffd166, scale: 0.75 },
  { radius: 155, speed: 0.001,  yOff: -30, phase: Math.PI*1.4,  color: 0xa855f7, scale: 1.2 },
  { radius: 115, speed: 0.0016, yOff: 40,  phase: Math.PI*0.3,  color: 0x00ffaa, scale: 0.85 },
].forEach(pd => {
  const p = makePlane(pd.color, pd.scale);
  p.userData = { ...pd, angle: pd.phase };
  scene.add(p);
  planes.push(p);
  const trailPts = [];
  for (let i = 0; i < 30; i++) {
    const a = pd.phase - i * 0.04;
    trailPts.push(new THREE.Vector3(Math.cos(a)*pd.radius, pd.yOff, Math.sin(a)*pd.radius));
  }
  const trail = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(trailPts),
    new THREE.LineBasicMaterial({ color: pd.color, transparent: true, opacity: 0.25 })
  );
  p.userData.trail = trail;
  scene.add(trail);
});

// ── CLOUDS ──
function makeCloud(x, y, z, s) {
  const g = new THREE.Group();
  [[0,0,0,1.8],[1.8,0.5,0,1.4],[-1.8,0.3,0,1.3],[0.9,-0.4,1.2,1],[0,-0.5,-1.1,1.1]].forEach(([cx,cy,cz,cr]) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(cr*s, 7, 7),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.07 })
    );
    m.position.set(cx*s, cy*s, cz*s);
    g.add(m);
  });
  g.position.set(x, y, z);
  return g;
}
[[-60,30,-40,2.2],[50,20,-90,1.8],[-90,15,20,2.5],[30,40,60,1.6],[-40,-25,80,2],
 [100,10,-30,1.7],[-70,-20,-70,2.1],[80,35,40,1.5],[0,50,100,2.3],[-110,5,-50,1.9]
].forEach(([x,y,z,s]) => scene.add(makeCloud(x,y,z,s)));

// ── LIGHTS ──
scene.add(new THREE.AmbientLight(0x112244, 1.2));
const sun = new THREE.DirectionalLight(0x8899ff, 1.5);
sun.position.set(200, 100, 50);
scene.add(sun);
const fill = new THREE.PointLight(0x00d4ff, 0.6, 300);
fill.position.set(-80, 50, 80);
scene.add(fill);
const warm = new THREE.PointLight(0xffd166, 0.3, 200);
warm.position.set(80, -40, -50);
scene.add(warm);

// ── MOUSE PARALLAX ──
let mx = 0, my = 0, tmx = 0, tmy = 0;
document.addEventListener('mousemove', e => {
  mx = (e.clientX / window.innerWidth  - 0.5) * 2;
  my = (e.clientY / window.innerHeight - 0.5) * 2;
});

// ── RESIZE ──
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ── SCROLL ──
let scrollY = 0;
window.addEventListener('scroll', () => { scrollY = window.scrollY; });

// ── ANIMATION LOOP ──
let t = 0;
function animate() {
  requestAnimationFrame(animate);
  t += 0.008;
  tmx += (mx - tmx) * 0.04;
  tmy += (my - tmy) * 0.04;

  stars.rotation.y = t * 0.015 + tmx * 0.08;
  stars.rotation.x = tmy * 0.06;
  nebula.rotation.y = t * 0.005;

  earthMesh.rotation.y = t * 0.12;
  wireMesh.rotation.y  = t * 0.12;
  glowMesh.rotation.y  = t * 0.12;

  camera.position.x = tmx * 12;
  camera.position.y = -tmy * 8 - scrollY * 0.04;
  camera.lookAt(0, -scrollY * 0.02, 0);

  planes.forEach(p => {
    const d = p.userData;
    d.angle += d.speed;
    p.position.set(Math.cos(d.angle)*d.radius, d.yOff, Math.sin(d.angle)*d.radius);
    p.rotation.y = Math.atan2(-Math.sin(d.angle), Math.cos(d.angle));
    p.rotation.z = 0.15 * Math.sin(t * 2 + d.phase);
    if (d.trail) {
      const pts = [];
      for (let i = 0; i < 30; i++) {
        const a = d.angle - i * 0.045;
        pts.push(new THREE.Vector3(Math.cos(a)*d.radius, d.yOff, Math.sin(a)*d.radius));
      }
      d.trail.geometry.setFromPoints(pts);
      d.trail.geometry.attributes.position.needsUpdate = true;
    }
  });

  scene.children.filter(c => c.isGroup && c.children[0]?.geometry?.type === 'SphereGeometry')
    .forEach((c, i) => { c.position.y += Math.sin(t * 0.3 + i) * 0.01; });

  renderer.render(scene, camera);
}
animate();

// ════════════════════════════════
//  2D GLOBE (Canvas API)
// ════════════════════════════════
(function() {
  const gc = document.getElementById('globe-canvas');
  if (!gc) return;
  const gctx = gc.getContext('2d');
  const gR = 200, cx = 230, cy = 230;
  let gRot = 0;

  const gRoutes = [
    {lat1:19,lon1:73,lat2:25,lon2:55}, {lat1:19,lon1:73,lat2:1,lon2:104},
    {lat1:19,lon1:73,lat2:51,lon2:-0.1},{lat1:19,lon1:73,lat2:35,lon2:139},
    {lat1:19,lon1:73,lat2:28,lon2:77},  {lat1:28,lon1:77,lat2:40,lon2:116},
    {lat1:28,lon1:77,lat2:-34,lon2:151},{lat1:19,lon1:73,lat2:1,lon2:37},
    {lat1:19,lon1:73,lat2:48,lon2:2},   {lat1:19,lon1:73,lat2:-26,lon2:28}
  ];

  function ll2xyz(lat, lon, r, rot) {
    const phi   = (90 - lat) * Math.PI / 180;
    const theta = (lon + rot) * Math.PI / 180;
    return {
      x: cx + r * Math.sin(phi) * Math.cos(theta),
      y: cy - r * Math.cos(phi),
      z: Math.sin(phi) * Math.sin(theta)
    };
  }

  function drawGlobe() {
    gctx.clearRect(0, 0, 460, 460);

    // Ocean
    const og = gctx.createRadialGradient(cx-40, cy-40, 20, cx, cy, gR);
    og.addColorStop(0, '#0a1a5a'); og.addColorStop(0.5, '#040e30'); og.addColorStop(1, '#020718');
    gctx.beginPath(); gctx.arc(cx, cy, gR, 0, Math.PI*2);
    gctx.fillStyle = og; gctx.fill();

    // Grid
    gctx.strokeStyle = 'rgba(0,180,255,0.08)'; gctx.lineWidth = 0.6;
    for (let lat = -60; lat <= 60; lat += 30) {
      gctx.beginPath();
      for (let lon = -180; lon <= 180; lon += 3) {
        const p = ll2xyz(lat, lon, gR, gRot);
        if (p.z > 0) lon === -180 ? gctx.moveTo(p.x, p.y) : gctx.lineTo(p.x, p.y);
      }
      gctx.stroke();
    }
    for (let lon = 0; lon < 360; lon += 30) {
      gctx.beginPath();
      for (let lat = -80; lat <= 80; lat += 3) {
        const p = ll2xyz(lat, lon, gR, gRot);
        if (p.z > 0) lat === -80 ? gctx.moveTo(p.x, p.y) : gctx.lineTo(p.x, p.y);
      }
      gctx.stroke();
    }

    // Routes
    const routeColors = ['#00d4ff','#ffd166','#a855f7','#00ffaa','#ff88cc'];
    gRoutes.forEach((r, i) => {
      let started = false;
      gctx.beginPath();
      for (let s = 0; s <= 50; s++) {
        const t2  = s / 50;
        const lat = r.lat1 + (r.lat2 - r.lat1) * t2;
        const lon = r.lon1 + (r.lon2 - r.lon1) * t2;
        const p   = ll2xyz(lat, lon, gR + 4 * Math.sin(Math.PI * t2), gRot);
        if (p.z > 0) {
          if (!started) { gctx.moveTo(p.x, p.y); started = true; }
          else gctx.lineTo(p.x, p.y);
        } else started = false;
      }
      gctx.strokeStyle = routeColors[i % routeColors.length];
      gctx.lineWidth = 1.2; gctx.globalAlpha = 0.7; gctx.stroke(); gctx.globalAlpha = 1;
    });

    // Cities
    [[19,73],[28,77],[25,55],[51,-0.1],[35,139],[1,104],[40,116],[-34,151],[48,2],[1,37]]
    .forEach(([lat, lon]) => {
      const p = ll2xyz(lat, lon, gR+1, gRot);
      if (p.z > 0) {
        gctx.beginPath(); gctx.arc(p.x, p.y, 2.5, 0, Math.PI*2);
        gctx.fillStyle = '#00d4ff'; gctx.fill();
        gctx.beginPath(); gctx.arc(p.x, p.y, 5 + 2*Math.sin(Date.now()*0.003+lat), 0, Math.PI*2);
        gctx.strokeStyle = 'rgba(0,212,255,0.35)'; gctx.lineWidth = 1; gctx.stroke();
      }
    });

    // Atmosphere rim
    const rim = gctx.createRadialGradient(cx, cy, gR*0.92, cx, cy, gR);
    rim.addColorStop(0, 'rgba(0,80,200,0)');
    rim.addColorStop(0.6, 'rgba(0,100,220,0.08)');
    rim.addColorStop(1, 'rgba(0,150,255,0.3)');
    gctx.beginPath(); gctx.arc(cx, cy, gR, 0, Math.PI*2);
    gctx.fillStyle = rim; gctx.fill();

    gRot += 0.15;
    requestAnimationFrame(drawGlobe);
  }
  drawGlobe();
})();

// ════════════════════════════════
//  UI INTERACTIONS
// ════════════════════════════════
function setTab(el) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('on'));
  el.classList.add('on');
}

// Scroll reveal
const ro = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('vis'); });
}, { threshold: 0.1 });
document.querySelectorAll('.rev').forEach(el => ro.observe(el));

// Nav solid on scroll
window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('solid', window.scrollY > 60);
});

// Counter animation
const co = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('[data-t]').forEach(el => {
        const target = parseFloat(el.dataset.t);
        const isDec  = 'dec' in el.dataset;
        const sfx    = el.dataset.sfx || '';
        let cur = 0;
        const step = target / 80;
        const timer = setInterval(() => {
          cur += step;
          if (cur >= target) { cur = target; clearInterval(timer); }
          el.textContent = isDec ? (cur * 0.1 + 4).toFixed(1) : Math.floor(cur) + sfx;
        }, 18);
      });
      co.unobserve(e.target);
    }
  });
}, { threshold: 0.4 });
const statsEl = document.getElementById('stats');
if (statsEl) co.observe(statsEl);

// HUD altimeter
let hudAlt = 35000;
setInterval(() => {
  hudAlt += (Math.random() * 200 - 100);
  hudAlt  = Math.max(34200, Math.min(36800, hudAlt));
  document.getElementById('hud-alt').textContent = (Math.round(hudAlt / 100) / 10).toFixed(1) + 'K';
}, 1200);
