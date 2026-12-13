// CONSCIÊNCIA 3D VIVA EM TEMPO REAL (WebGL Three.js + Shader GLSL Fluido + Partículas 3D — ZERO foto estática, zero estouro neon)
import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';

const CLUSTERS = [
  { id: 'ceo', label: 'CEO · DIRETORIA', color: 0xa3e635, hex: '#a3e635', tab: 'koba' },
  { id: 'growth', label: 'TRÁFEGO & DADOS', color: 0x22d3ee, hex: '#22d3ee', tab: 'trafego' },
  { id: 'fabrica', label: 'FÁBRICA INSTAGRAM', color: 0xf472b6, hex: '#f472b6', tab: 'fabrica' },
  { id: 'vendas', label: 'VENDAS · B2B', color: 0xc084fc, hex: '#c084fc', tab: 'b2b' },
  { id: 'financas', label: 'FINANÇAS', color: 0x34d399, hex: '#34d399', tab: 'conc' },
  { id: 'operacao', label: 'OPERAÇÃO · SKILLS', color: 0xeab308, hex: '#eab308', tab: 'rot' }
];

export function mountReal3D(container, onSelect, onOpenTab) {
  container.innerHTML = '';
  container.style.position = 'relative';
  container.style.background = '#05080e';

  const w = container.clientWidth || 980, h = container.clientHeight || 620;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05080e);

  const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 150);
  camera.position.set(0, 5.2, 18.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.06;
  controls.minDistance = 7; controls.maxDistance = 32;

  const labelLayer = document.createElement('div');
  labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
  container.appendChild(labelLayer);

  const hud = document.createElement('div');
  hud.style.cssText = 'position:absolute;left:12px;bottom:10px;background:rgba(5,8,14,.84);backdrop-filter:blur(8px);border:1px solid rgba(212,169,76,.3);padding:6px 12px;border-radius:9px;font:600 11px system-ui;color:#cbd5e1;pointer-events:none';
  hud.textContent = '🌌 Consciência 3D Viva (Tempo Real) · Arraste: Girar 360° · Rodinha: Zoom · Clique: Inspecionar · Duplo clique: Abrir';
  container.appendChild(hud);

  scene.add(new THREE.AmbientLight(0x94a3b8, 0.9));
  const pt = new THREE.PointLight(0xd4a94c, 18, 30);
  scene.add(pt);

  const mind = new THREE.Group();
  scene.add(mind);

  const clickables = [], labels = [];
  function addLabel(txt, obj, col, offY = 0) {
    const el = document.createElement('div');
    el.style.cssText = `position:absolute;transform:translate(-50%,-50%);background:rgba(5,8,14,.88);border:1px solid ${col};color:#f8fafc;font:700 10px monospace;padding:2px 8px;border-radius:5px;white-space:nowrap`;
    el.textContent = txt;
    labelLayer.appendChild(el);
    labels.push({ el, obj, offY });
  }

  // 1. Horizonte de Eventos (Esfera Negra Absoluta)
  const bh = new THREE.Mesh(new THREE.SphereGeometry(1.85, 48, 48), new THREE.MeshBasicMaterial({ color: 0x010204 }));
  bh.userData = { nodeId: 'core', tab: 'brain' };
  mind.add(bh); clickables.push(bh);

  // 2. Anel de Fótons Dourado Fino e Sóbrio (sem estourar!)
  const photon = new THREE.Mesh(
    new THREE.TorusGeometry(1.94, 0.036, 20, 96),
    new THREE.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0.85 })
  );
  mind.add(photon);

  // 3. Disco de Acreção Volumétrico em Shader GLSL Fluido (vivo em 60 FPS, tons dourado âmbar + verde-oliva)
  const uTime = { value: 0 };
  const diskMat = new THREE.ShaderMaterial({
    uniforms: { uTime },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y);
      }
      float fbm(vec2 p){
        float v = 0.0, a = 0.5;
        for(int i=0;i<4;i++){ v += a * noise(p); p *= 2.04; a *= 0.5; }
        return v;
      }
      void main(){
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if(r < 0.34 || r > 1.0) discard;
        float ang = atan(p.y, p.x);
        float n = fbm(vec2(r * 7.5 - uTime * 0.55, ang * 2.5 + r * 5.0 - uTime * 0.45));
        float band = smoothstep(0.34, 0.45, r) * (1.0 - smoothstep(0.56, 1.0, r));
        float glow = band * (0.28 + 0.85 * n);
        vec3 colIn = vec3(0.92, 0.74, 0.34);
        vec3 colOut = vec3(0.48, 0.68, 0.24);
        vec3 col = mix(colIn, colOut, smoothstep(0.42, 0.88, r));
        gl_FragColor = vec4(col * glow * 0.95, glow * 0.78);
      }
    `
  });
  const disk1 = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 11.6), diskMat);
  disk1.rotation.set(Math.PI * 0.41, 0.14, 0);
  mind.add(disk1);
  // Lente gravitacional superior/inferior (arco fino vertical estilo Interstellar)
  const lensRing = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), diskMat);
  mind.add(lensRing);

  // 4. 2.000 Partículas 3D Finas Orbitando em Espiral Viva
  const pCount = 2000;
  const pPos = new Float32Array(pCount * 3), pCol = new Float32Array(pCount * 3);
  const c1 = new THREE.Color(0xd4a94c), c2 = new THREE.Color(0x84cc16), c3 = new THREE.Color(0x94a3b8);
  for (let i = 0; i < pCount; i++) {
    const r = 2.2 + Math.pow(Math.random(), 0.75) * 5.8;
    const a = Math.random() * Math.PI * 2;
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * (0.24 + (r - 2.2) * 0.12);
    pPos[i * 3 + 2] = Math.sin(a) * r;
    const cc = r < 3.7 ? c1 : (i % 3 === 0 ? c3 : c2);
    pCol[i * 3] = cc.r; pCol[i * 3 + 1] = cc.g; pCol[i * 3 + 2] = cc.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const points = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false }));
  points.rotation.x = 0.24;
  mind.add(points);

  // Anéis giroscópicos sutis
  const g1 = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.012, 10, 96), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 }));
  const g2 = new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.01, 10, 96), new THREE.MeshBasicMaterial({ color: 0x84cc16, transparent: true, opacity: 0.24 }));
  g1.rotation.set(0.7, 0.4, 0); g2.rotation.set(-0.5, 0.9, 0.2);
  mind.add(g1, g2);

  addLabel('JARVIS · CONSCIÊNCIA', bh, '#d4a94c', 2.35);

  // 5. Nós 3D Orbitais dos 6 Departamentos + Feixes Vivos
  const pulses = [];
  CLUSTERS.forEach((cl, i) => {
    const a = (i / CLUSTERS.length) * Math.PI * 2;
    const nx = Math.cos(a) * 7.6, ny = Math.sin(a) * 4.2, nz = Math.sin(a * 2) * 2.2;
    const nd = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.45, 1),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: cl.color, emissiveIntensity: 0.9, metalness: 0.6, roughness: 0.25 })
    );
    nd.position.set(nx, ny, nz); nd.userData = { nodeId: cl.id, tab: cl.tab };
    mind.add(nd); clickables.push(nd);
    addLabel(cl.label, nd, cl.hex, 0.8);

    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(nx * 0.5, ny * 0.5 + 1.0, nz * 0.5 + 1.0), new THREE.Vector3(nx, ny, nz));
    mind.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.02, 6, false), new THREE.MeshBasicMaterial({ color: cl.color, transparent: true, opacity: 0.32 })));
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), new THREE.MeshBasicMaterial({ color: cl.color }));
    mind.add(p); pulses.push({ curve, p, off: i * 0.16 });
  });

  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let down = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
  function pickAt(e) {
    const r = renderer.domElement.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1; mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(mouse, camera);
    const hits = ray.intersectObjects(clickables, false);
    return hits.length ? hits[0].object.userData : null;
  }
  renderer.domElement.addEventListener('click', e => { if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return; const h = pickAt(e); if (h && onSelect) onSelect(h.nodeId); });
  renderer.domElement.addEventListener('dblclick', e => { const h = pickAt(e); if (h && h.tab && onOpenTab) onOpenTab(h.tab); });

  const clock = new THREE.Clock(), tmpV = new THREE.Vector3();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    uTime.value = t;
    photon.lookAt(camera.position);
    lensRing.lookAt(camera.position);
    points.rotation.y = t * 0.14;
    g1.rotation.z = t * 0.35; g2.rotation.x = -t * 0.28;
    pulses.forEach(x => x.p.position.copy(x.curve.getPoint((t * 0.26 + x.off) % 1)));
    controls.update();
    renderer.render(scene, camera);

    const rw = container.clientWidth, rh = container.clientHeight;
    labels.forEach(it => {
      it.obj.getWorldPosition(tmpV); tmpV.y += it.offY; tmpV.project(camera);
      if (tmpV.z > 1) { it.el.style.display = 'none'; return; }
      it.el.style.display = 'block';
      it.el.style.left = ((tmpV.x * 0.5 + 0.5) * rw) + 'px';
      it.el.style.top = ((-tmpV.y * 0.5 + 0.5) * rh) + 'px';
    });
  }
  animate();

  window.addEventListener('resize', () => {
    const nw = container.clientWidth || 980, nh = container.clientHeight || 620;
    camera.aspect = nw / nh; camera.updateProjectionMatrix(); renderer.setSize(nw, nh);
  });

  return {
    zoom(f) { camera.position.multiplyScalar(f); controls.update(); },
    reset() { camera.position.set(0, 5.2, 18.5); controls.target.set(0, 0, 0); controls.update(); },
    toggleSpin() { return false; }, rotateTower() {}
  };
}
