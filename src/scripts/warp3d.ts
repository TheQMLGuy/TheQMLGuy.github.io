/**
 * The gates in real 3D, built with three.js: lit surfaces, depth, reflections and glow.
 * Loaded only after the page is idle, so the page itself stays light. warp.ts falls back to
 * its flat journeys where WebGL is missing, where this file has not arrived yet, and for any
 * door that has no 3D journey yet.
 *
 * The Model of Reality ("trace") is built from the picture on the home page's first band:
 * Camille Flammarion's wood engraving from L'atmosphère (1888), public domain, where a traveller
 * pushes his head through the sky at the edge of the world and sees the machinery behind it.
 * Here you do the same: the engraving, lit from the side so its cut lines stand up, tears open
 * from the middle with a burning edge, its paper curls back toward you, and you go through it
 * into wheels within wheels turning round a small sun behind the sky.
 *
 * The Projection Hypothesis ("project") is two mirrors facing each other: an arch of gilt and
 * glass, and a candle between. Each reflection is a projection of a projection, so the copies
 * go on and on, each a little darker and greener (real mirror glass soaks up some light at
 * every bounce and tints it green), and the corridor bends away because no two mirrors are
 * ever quite parallel. You fall through one reflection after another, and the page opens
 * out of one of them, in the shape of its arch.
 *
 * The Possibility Space ("stretch") is the map on the home page's second band: the Cantino
 * planisphere of 1502, public domain, the known world as far as its makers had seen it. You fly
 * low over the parchment toward its edge and out over the unknown sea. Gold lines of bearing run
 * out ahead of you, the way the map's own lines run out from its compass roses, and a new coast
 * draws itself in ink, as if the map were stretching to take in what you have just seen.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type Colors = { gilt: string; ink: string; ground: string };
export interface Stage {
  canvas: HTMLCanvasElement;
  render: (t: number, dt: number, v: number, k: number, ox: number, oy: number) => void;
  focus: () => { x: number; y: number; w?: number; h?: number; shape?: 'arch' | 'rect' };
  /** Draw at this quality from now on: 2 is everything, 1 is fewer pixels and no bloom, below 1 fewer pixels still. */
  setQuality: (q: number) => void;
  dispose: () => void;
}

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

// ---------- Pictures, loaded once and kept ----------

const pictures: Record<string, THREE.Texture | null> = {};
const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
const FLAMMARION = 'images/flammarion-engraving.jpg';
const CANTINO = 'images/cantino-planisphere.jpg';

/** Start loading the pictures now, so they are ready by the time a gate is clicked. */
// A phone gets the 960-pixel copies (tools/shrink-images.mjs): sharp enough for a journey that is moving, and a fraction to decode.
const sized = (path: string) => (window.innerWidth < 700 ? path.replace(/\.jpg$/, '-960.jpg') : path);
export function warm() { picture(FLAMMARION); picture(CANTINO); }

function picture(path: string): THREE.Texture | null {
  if (path in pictures) return pictures[path];
  pictures[path] = null;
  new THREE.TextureLoader().load(base + sized(path), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; pictures[path] = t; }, undefined, () => {});
  return null;
}

/** Used only if the engraving could not be loaded (it is fetched when the site is built):
 *  a night sky in fine engraved lines over a dark land, so the journey still reads. */
function standIn() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
  const x = cv.getContext('2d')!;
  x.fillStyle = '#efe4cc'; x.fillRect(0, 0, 1024, 1024);
  x.strokeStyle = 'rgba(30,20,20,0.6)'; x.lineWidth = 1.3;
  for (let y = 0; y < 700; y += 5) { x.beginPath(); x.moveTo(0, y); for (let i = 0; i <= 1024; i += 32) x.lineTo(i, y + Math.sin(i * 0.01 + y * 0.05) * 1.5); x.stroke(); }
  x.fillStyle = '#efe4cc';
  for (let i = 0; i < 260; i++) { x.beginPath(); x.arc(Math.random() * 1024, Math.random() * 660, Math.random() * 3 + 0.6, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(30,20,20,0.85)';
  x.beginPath(); x.moveTo(0, 1024); x.lineTo(0, 720); x.bezierCurveTo(300, 660, 700, 680, 1024, 740); x.lineTo(1024, 1024); x.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- The journeys ----------

interface World { scene: THREE.Scene; camera: THREE.PerspectiveCamera; c: Colors; phone: boolean; aspect: number }
interface Journey { step: (t: number, k: number) => void; focus: THREE.Object3D; focusWidth?: number; focusShape?: 'arch' | 'rect'; focusHeight?: number }
type Build = (s: World) => Journey;

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** A wheel like the ones in the engraving's sky: a rim, an inner ring, spokes and a hub, in brass. */
function wheel(r: number, spokes: number, mat: THREE.Material) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.035, 16, 160), mat));
  g.add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.86, r * 0.012, 8, 160), mat));
  const spoke = new THREE.CylinderGeometry(r * 0.012, r * 0.012, r * 1.72, 8);
  for (let i = 0; i < spokes; i++) { const s = new THREE.Mesh(spoke, mat); s.rotation.z = (i / spokes) * Math.PI; g.add(s); }
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.08, 24, 16), mat));
  return g;
}

/** trace, the Model of Reality: through Flammarion's sky to the machinery behind it. */
const firmament: Build = (s) => {
  const src = pictures[FLAMMARION] ?? standIn();
  const iw = (src.image as HTMLImageElement | HTMLCanvasElement | undefined)?.width ?? 1;
  const ih = (src.image as HTMLImageElement | HTMLCanvasElement | undefined)?.height ?? 1;
  // The sheet covers the whole view at the start; the engraving is cropped to fit, never stretched.
  const aspect = s.aspect;
  const H = 2 * 5.6 * Math.tan((27.5 * Math.PI) / 180) * 1.12, W = H * aspect;
  const img = src.clone(); img.needsUpdate = true;
  const ia = iw / ih;
  if (ia > aspect) { img.repeat.set(aspect / ia, 1); img.offset.set((1 - aspect / ia) / 2, 0); }
  else { img.repeat.set(1, ia / aspect); img.offset.set(0, (1 - ia / aspect) / 2); }
  const geo = new THREE.PlaneGeometry(W, H, 140, 140);
  const uniforms = { uHole: { value: 0 }, uEdge: { value: new THREE.Color(s.c.gilt) } };
  const paper = new THREE.MeshStandardMaterial({ map: img, bumpMap: img, bumpScale: 2.2, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.15, color: '#d9cdb6' });
  paper.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    const shared = `
      uniform float uHole; uniform vec3 uEdge;
      float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(hsh(i), hsh(i+vec2(1,0)), f.x), mix(hsh(i+vec2(0,1)), hsh(i+vec2(1,1)), f.x), f.y); }
      float tear(vec2 uv){ vec2 d = (uv - 0.5) * vec2(${aspect.toFixed(3)}, 1.0);
        float a = atan(d.y, d.x) + 3.1416;
        float rag = 0.55 * vn(vec2(a * 2.0, 1.7)) + 0.3 * vn(vec2(a * 7.0, 4.1)) + 0.15 * vn(vec2(a * 23.0, 9.3));
        return length(d) - uHole * (0.7 + 0.6 * rag); }`;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vTearUv;\n' + shared)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vTearUv = uv;
        float e = uHole > 0.001 ? tear(uv) : 1.0;
        float lift = smoothstep(0.35, 0.0, e) * step(0.0, e) * min(uHole * 3.0, 1.0);
        transformed.z += lift * lift * 2.2;
        transformed.xy += normalize(transformed.xy + 0.0001) * lift * lift * 0.45;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vTearUv;\n' + shared)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float edge = uHole > 0.001 ? tear(vTearUv) : 1.0;   // no noise to work out until the sky starts to tear
        if (edge < 0.0) discard;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float burn = smoothstep(0.018, 0.0, edge) * step(0.001, uHole);
        float scorch = smoothstep(0.09, 0.012, edge) * step(0.001, uHole);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.14, 0.07, 0.03), scorch * 0.9);
        totalEmissiveRadiance += uEdge * burn * 1.8;`);
  };
  const sky = new THREE.Mesh(geo, paper);
  sky.position.z = -3.4;
  s.scene.add(sky);

  // Behind the sky: wheels within wheels, turning on different axes, round a small sun.
  const brass = new THREE.MeshStandardMaterial({ color: s.c.gilt, metalness: 1, roughness: 0.3, envMapIntensity: 0.6 });
  const darkBrass = new THREE.MeshStandardMaterial({ color: '#7a5a22', metalness: 1, roughness: 0.4, envMapIntensity: 0.5 });
  const engine = new THREE.Group(); engine.position.z = -13;
  const wheels = [
    { w: wheel(3.2, 12, brass), ax: new THREE.Vector3(0.2, 1, 0.1), sp: 0.25, tilt: [1.2, 0, 0.3] },
    { w: wheel(2.4, 8, darkBrass), ax: new THREE.Vector3(1, 0.1, 0), sp: -0.4, tilt: [0.2, 0.9, 0] },
    { w: wheel(1.7, 6, brass), ax: new THREE.Vector3(0, 0, 1), sp: 0.7, tilt: [0.6, -0.5, 0.2] },
    { w: wheel(4.6, 18, darkBrass), ax: new THREE.Vector3(0.3, 0.2, 1), sp: -0.12, tilt: [-0.3, 0.2, 0] },
    { w: wheel(1.1, 6, brass), ax: new THREE.Vector3(1, 1, 0), sp: 1.1, tilt: [0, 0, 0.8] },
  ];
  for (const x of wheels) { x.w.rotation.set(x.tilt[0], x.tilt[1], x.tilt[2]); x.ax.normalize(); engine.add(x.w); }
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 32), new THREE.MeshStandardMaterial({ color: '#fff1c4', emissive: s.c.gilt, emissiveIntensity: 1.6 }));
  const sunLight = new THREE.PointLight('#ffd98a', 8, 30, 2);
  engine.add(sun, sunLight);
  s.scene.add(engine);

  // Far stars beyond the machinery.
  const n = s.phone ? 500 : 1200, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), r = rnd(5, 26); pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.sin(a) * r; pos[i * 3 + 2] = rnd(-42, -15); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  s.scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#fff4dc', size: 0.07, sizeAttenuation: true })));
  // Light raking across the paper from the side, so the engraved lines stand up.
  const raking = new THREE.DirectionalLight('#fff0d8', 1.1); raking.position.set(-6, 3, 1.5); s.scene.add(raking);
  s.scene.add(new THREE.AmbientLight('#ffffff', 0.12));

  return {
    focus: sun,
    step(t, k) {
      uniforms.uHole.value = 1.2 * Math.pow(ease((k - 0.32) / 0.48), 2.2);
      s.camera.position.z = 2.2 - 2.6 * ease(k / 0.5) - 9.5 * ease((k - 0.5) / 0.5);
      s.camera.rotation.z = Math.sin(t * 0.0011) * 0.03;
      for (const x of wheels) x.w.rotateOnAxis(x.ax, x.sp * 0.016 * (1 + 2.5 * k));
      engine.rotation.z = t * 0.00008;
      sunLight.intensity = 6 + 22 * k * k;
      raking.intensity = 1.1 * (1 - ease((k - 0.6) / 0.3));
    },
  };
};


/** An arch outline: straight legs, a round top, centred on the top's circle. */
function archShape(w: number, legs: number) {
  const sh = new THREE.Shape();
  sh.moveTo(-w, -legs); sh.lineTo(-w, 0); sh.absarc(0, 0, w, Math.PI, 0, true); sh.lineTo(w, -legs); sh.lineTo(-w, -legs);
  return sh;
}

/** project, the Projection Hypothesis: two facing mirrors, and the corridor of reflections between them. */
const mirrors: Build = (s) => {
  s.scene.fog = new THREE.FogExp2(s.c.ground, 0.06);
  (s.scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity = 0.3;
  const D = 2.6;            // the gap between the mirrors: each reflection sits one gap further on
  const N = s.phone ? 14 : 18;
  // Past about 45 units the fog has swallowed every reflection, so nothing beyond is drawn at all.
  s.camera.far = 45; s.camera.updateProjectionMatrix();
  const BEND = 0.045;       // the mirrors are a hair off parallel, so the corridor curves
  const frameShape = archShape(1.25, 1.55);
  const inner = new THREE.Path();
  inner.moveTo(-1.06, -1.55); inner.lineTo(1.06, -1.55); inner.lineTo(1.06, 0); inner.absarc(0, 0, 1.06, 0, Math.PI, false); inner.lineTo(-1.06, -1.55);
  frameShape.holes.push(inner);
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 32 });
  frameGeo.translate(0, 0.35, -0.08);
  const beadGeo = new THREE.TorusGeometry(1.15, 0.025, 10, 120, Math.PI); beadGeo.translate(0, 0.35, 0.12);
  const glassGeo = new THREE.ShapeGeometry(archShape(1.06, 1.55), 48); glassGeo.translate(0, 0.35, 0);
  const flameGeo = new THREE.SphereGeometry(0.07, 20, 14); flameGeo.scale(1, 2.4, 1);
  const candleGeo = new THREE.CylinderGeometry(0.07, 0.075, 0.5, 24);
  const wax = new THREE.MeshStandardMaterial({ color: '#cbb995', roughness: 0.55, envMapIntensity: 0.3 });

  // Each bounce keeps about 84% of the light, and pulls it toward the green of mirror glass.
  const green = new THREE.Color('#2e5a46'), gold = new THREE.Color(s.c.gilt);
  const cells: THREE.Group[] = [];
  let parent: THREE.Object3D = s.scene;
  for (let i = 0; i < N; i++) {
    const keep = Math.pow(0.84, i), tint = Math.min(1, i * 0.07);
    const frameMat = new THREE.MeshStandardMaterial({ color: gold.clone().lerp(green, tint).multiplyScalar(keep), metalness: 1, roughness: 0.25 + 0.02 * i, envMapIntensity: 0.55 * keep });
    const glassMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#9fb8aa').lerp(green, tint), metalness: 0.6, roughness: 0.12, transparent: true, opacity: 0.05 + 0.012 * Math.min(i, 6), depthWrite: false, envMapIntensity: 0.18 * keep });
    const cell = new THREE.Group();
    if (i > 0) { cell.position.z = -D; cell.rotation.y = BEND; }
    if (i % 2 === 1) cell.scale.x = -1;   // a reflection swaps left and right
    const frame = new THREE.Mesh(frameGeo, frameMat), bead = new THREE.Mesh(beadGeo, frameMat), glass = new THREE.Mesh(glassGeo, glassMat);
    cell.add(frame, bead, glass);
    // the candle stands between the mirrors, off to one side, so you can see each copy flip
    const candle = new THREE.Group();
    const stick = new THREE.Mesh(candleGeo, wax); stick.position.y = -1.0;
    const flame = new THREE.Mesh(flameGeo, new THREE.MeshStandardMaterial({ color: '#fff3c8', emissive: '#ffc864', emissiveIntensity: 3.2 * keep }));
    flame.position.y = -0.62;
    candle.add(stick, flame); candle.position.set(0.62, 0, D * 0.5);
    if (i < 2) { const l = new THREE.PointLight('#ffcf80', 3.2, 7, 2); l.position.y = -0.55; candle.add(l); }
    cell.add(candle);
    cell.userData.flame = flame; cell.userData.glass = glass; cell.userData.parts = [frame, bead, candle];
    parent.add(cell); cells.push(cell); parent = cell;
  }
  s.scene.add(new THREE.AmbientLight('#ffffff', 0.08));
  const key = new THREE.DirectionalLight('#ffe8c8', 0.9); key.position.set(-3, 4, 5); s.scene.add(key);

  const a = new THREE.Vector3(), b = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), sc = new THREE.Vector3();
  const look = new THREE.Vector3();
  let target = cells[2];
  return {
    get focus() { return target; },
    focusWidth: 1.06,
    step(t, k) {
      for (const c of cells) { const f = c.userData.flame as THREE.Mesh; f.scale.y = 1 + 0.08 * Math.sin(t * 0.02 + c.id); }
      // where the camera is along the corridor: a slow lean at first, then reflection after reflection
      const p = 0.55 * ease(k / 0.35) + 7.2 * Math.pow(ease((k - 0.25) / 0.75), 1.6);
      const i = Math.min(Math.floor(p), N - 3), f = p - i;
      // Only what can be seen is drawn: the faint glass of the next few reflections, and the frames until the fog takes them.
      cells.forEach((c, j) => {
        (c.userData.glass as THREE.Object3D).visible = j >= i && j < i + 6;
        for (const o of c.userData.parts as THREE.Object3D[]) o.visible = j >= i - 1 && j < i + 12;
      });
      cells[i].updateWorldMatrix(true, false); cells[i + 1].updateWorldMatrix(true, false);
      cells[i].matrixWorld.decompose(a, q1, sc); cells[i + 1].matrixWorld.decompose(b, q2, sc);
      s.camera.position.copy(a).lerp(b, f).add(new THREE.Vector3(0, 0.15, 0));
      const back = new THREE.Vector3(0, 0, 2.6 * (1 - ease(k / 0.35))).applyQuaternion(q1);
      s.camera.position.add(back);
      s.camera.quaternion.copy(q1).slerp(q2, f);
      cells[Math.min(i + 2, N - 1)].getWorldPosition(look);
      target = cells[Math.min(i + 2, N - 1)];
    },
  };
};

/** Used only if the Cantino map could not be loaded: parchment, lines of bearing and a few coasts. */
function parchment() {
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024;
  const x = cv.getContext('2d')!;
  const g = x.createRadialGradient(1024, 512, 100, 1024, 512, 1200);
  g.addColorStop(0, '#efe0bc'); g.addColorStop(1, '#c9ad7b'); x.fillStyle = g; x.fillRect(0, 0, 2048, 1024);
  x.strokeStyle = 'rgba(90,60,30,0.35)'; x.lineWidth = 1.2;
  for (const [cx, cy] of [[700, 480], [1350, 520]]) for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * 2400, cy + Math.sin(a) * 2400); x.stroke(); }
  x.fillStyle = 'rgba(70,110,60,0.55)'; x.strokeStyle = 'rgba(60,40,20,0.8)'; x.lineWidth = 2.5;
  for (const [cx, cy, r] of [[520, 380, 160], [900, 560, 220], [1400, 360, 260], [1650, 700, 180]]) {
    x.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, rr = r * (0.75 + 0.35 * Math.sin(a * 5 + cx)); i ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.7) : x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.7); }
    x.closePath(); x.fill(); x.stroke();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** A tile of gentle waves, used as the unknown sea's surface. */
function waves() {
  const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n;
  const x = cv.getContext('2d')!, img = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = (i / n) * Math.PI * 2, v = (j / n) * Math.PI * 2;
    const dx = Math.cos(u * 3 + Math.sin(v * 2)) * 0.5 + Math.cos(u * 7 + v * 3) * 0.25;
    const dy = Math.cos(v * 4 + Math.sin(u * 3)) * 0.5 + Math.cos(v * 9 - u * 2) * 0.2;
    const k = (j * n + i) * 4; img.data[k] = 128 + dx * 90; img.data[k + 1] = 128 + dy * 90; img.data[k + 2] = 255; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(18, 18); return t;
}

/** stretch, the Possibility Space: off the edge of the Cantino map, while a new coast draws itself. */
const coastline: Build = (s) => {
  s.scene.fog = new THREE.FogExp2(s.c.ground, 0.03);
  const src = pictures[CANTINO] ?? parchment();
  const iw = (src.image as HTMLImageElement | HTMLCanvasElement | undefined)?.width ?? 2;
  const ih = (src.image as HTMLImageElement | HTMLCanvasElement | undefined)?.height ?? 1;
  const H = 12, W = H * (iw / ih);

  // The known world: the map, lying flat like a chart on a table, its parchment gently uneven.
  const mapGeo = new THREE.PlaneGeometry(W, H, 120, 60);
  const mp = mapGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < mp.count; i++) mp.setZ(i, 0.06 * Math.sin(mp.getX(i) * 0.9) * Math.cos(mp.getY(i) * 1.3));
  mapGeo.computeVertexNormals();
  const map = new THREE.Mesh(mapGeo, new THREE.MeshStandardMaterial({ map: src, roughness: 0.92, metalness: 0, envMapIntensity: 0.2, color: '#e6dcc6' }));
  map.rotation.x = -Math.PI / 2;
  s.scene.add(map);
  const edge = -H / 2;

  // The unknown: dark water past the map's edge.
  const wv = waves();
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: '#0e1d26', metalness: 0.35, roughness: 0.28, normalMap: wv, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 0.6 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.03, edge - 80);
  s.scene.add(sea);

  // Lines of bearing running out from a compass rose at the map's edge, over the unknown sea.
  const rose = new THREE.Group(); rose.position.set(0, 0.02, edge);
  const rays: THREE.Mesh[] = [];
  const rayGeo = new THREE.BoxGeometry(0.012, 0.004, 1); rayGeo.translate(0, 0, -0.5);
  const rayMat = new THREE.MeshStandardMaterial({ color: s.c.gilt, emissive: s.c.gilt, emissiveIntensity: 0.9, metalness: 0.6, roughness: 0.4 });
  for (let i = 0; i < 32; i++) {
    const a = -Math.PI / 2 + ((i - 15.5) / 32) * Math.PI * 1.1;
    const r = new THREE.Mesh(rayGeo, rayMat); r.rotation.y = -(a + Math.PI / 2); r.scale.z = 0.001; rose.add(r); rays.push(r);
  }
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), rayMat); star.rotation.x = -Math.PI / 2; rose.add(star);
  s.scene.add(rose);

  // The new coast: a line of ink that draws itself, and the land behind it washing in.
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = -14 + (i / 60) * 28;
    const z = edge - 13 - 2.2 * Math.sin(x * 0.45) - 1.1 * Math.sin(x * 1.3 + 1) - 0.5 * Math.sin(x * 3.1);
    pts.push(new THREE.Vector3(x, 0.03, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tubeGeo = new THREE.TubeGeometry(curve, 400, 0.045, 8, false);
  const ink = new THREE.Mesh(tubeGeo, new THREE.MeshStandardMaterial({ color: s.c.gilt, emissive: s.c.gilt, emissiveIntensity: 1.6, metalness: 0.5, roughness: 0.3 }));
  const fullCount = tubeGeo.index!.count;
  tubeGeo.setDrawRange(0, 0);
  s.scene.add(ink);
  const land = new THREE.Shape();
  land.moveTo(pts[0].x, -pts[0].z);
  for (const p of pts) land.lineTo(p.x, -p.z);
  land.lineTo(14, -(edge - 40)); land.lineTo(-14, -(edge - 40)); land.closePath();
  const landMat = new THREE.MeshStandardMaterial({ color: '#d6c294', roughness: 0.95, transparent: true, opacity: 0, envMapIntensity: 0.15 });
  const landMesh = new THREE.Mesh(new THREE.ShapeGeometry(land, 2), landMat);
  landMesh.rotation.x = -Math.PI / 2; landMesh.position.y = 0.015;
  s.scene.add(landMesh);
  const pen = new THREE.Object3D(); s.scene.add(pen);   // where the ink is being laid: the page opens there

  const sunset = new THREE.DirectionalLight('#ffd6a0', 1.1); sunset.position.set(-6, 5, -20); s.scene.add(sunset);
  const fill = new THREE.HemisphereLight('#f4e6c8', '#1a0a12', 0.5); s.scene.add(fill);

  return {
    focus: pen,
    step(t, k) {
      // fly: high above the chart at first, then low over its edge and out over the water
      const fly = ease(k / 0.9);
      const z = 3 - (H / 2 + 3 + 4) * fly, y = 6.2 - 5.0 * ease(k / 0.75);
      s.camera.position.set(0, y, z);
      const pitch = -1.15 + 1.0 * ease((k - 0.05) / 0.7);
      s.camera.rotation.set(pitch, 0, Math.sin(t * 0.0013) * 0.02, 'YXZ');
      // the lines of bearing run out ahead once you near the edge
      const reach = 30 * ease((k - 0.3) / 0.5);
      for (const r of rays) r.scale.z = Math.max(0.001, reach);
      // the new coast draws from the middle outward, and the land washes in behind the ink
      const d = ease((k - 0.5) / 0.45);
      const mid = 0.5, half = 0.5 * d;
      const from = Math.floor((mid - half) * fullCount / 6) * 6, to = Math.floor((mid + half) * fullCount / 6) * 6;
      tubeGeo.setDrawRange(from, Math.max(0, to - from));
      landMat.opacity = 0.8 * ease((k - 0.72) / 0.28);
      pen.position.copy(curve.getPointAt(Math.min(1, mid + half * 0.2)));
      (sea.material as THREE.MeshStandardMaterial).normalMap!.offset.set(t * 0.00002, t * 0.00005);
    },
  };
};

/** A plain index card or note: paper with ruled lines and a few words. */
function noteTexture(words: string[], ruled = true, tint = '#f3ead6') {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320;
  const x = cv.getContext('2d')!;
  x.fillStyle = tint; x.fillRect(0, 0, 512, 320);
  if (ruled) { x.strokeStyle = 'rgba(120,140,170,0.35)'; x.lineWidth = 2; for (let y = 70; y < 320; y += 34) { x.beginPath(); x.moveTo(20, y); x.lineTo(492, y); x.stroke(); } x.strokeStyle = 'rgba(200,80,80,0.4)'; x.beginPath(); x.moveTo(60, 0); x.lineTo(60, 320); x.stroke(); }
  x.fillStyle = 'rgba(35,20,25,0.88)'; x.font = '600 30px Georgia, serif';
  words.forEach((w, i) => x.fillText(w, 76, 60 + i * 34));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/** read, Thoughts: a short note, and the threads that branch out of it to papers and links. */
const branching: Build = (s) => {
  s.scene.fog = new THREE.FogExp2(s.c.ground, 0.05);
  const paperMat = (words: string[]) => new THREE.MeshStandardMaterial({ map: noteTexture(words), roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.1, color: '#b8ad98' });
  const card = (w: number, h: number, words: string[]) => {
    const g = new THREE.PlaneGeometry(w, h, 8, 8);
    const pa = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.03 * pa.getX(i) * pa.getX(i));
    g.computeVertexNormals();
    return new THREE.Mesh(g, paperMat(words));
  };
  const root = card(1.6, 1.0, ['a thought,', 'before it is', 'ready']);
  root.position.set(0, 0, -2);
  s.scene.add(root);
  // the branches: gold threads out to papers, each branching again
  const threadMat = new THREE.MeshStandardMaterial({ color: s.c.gilt, emissive: s.c.gilt, emissiveIntensity: 1.2, metalness: 0.6, roughness: 0.3 });
  const labels = [['paper'], ['a link'], ['an older', 'note'], ['Wikipedia'], ['a paper'], ['a question'], ['a debate'], ['a model']];
  const tubes: { geo: THREE.TubeGeometry; n: number; at: number }[] = [];
  const leaves: THREE.Mesh[] = [];
  const grow = (from: THREE.Vector3, depth: number, dir: THREE.Vector3, delay: number) => {
    const count = depth === 0 ? 4 : 2;
    for (let i = 0; i < count; i++) {
      const d = dir.clone().add(new THREE.Vector3(rnd(-0.9, 0.9), rnd(-0.6, 0.6), -rnd(0.6, 1.2))).normalize();
      const to = from.clone().add(d.multiplyScalar(2.2 - depth * 0.5));
      const mid = from.clone().lerp(to, 0.5).add(new THREE.Vector3(rnd(-0.3, 0.3), rnd(-0.3, 0.3), 0));
      const geo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(from, mid, to), 40, 0.012, 6, false);
      const n = geo.index!.count; geo.setDrawRange(0, 0);
      s.scene.add(new THREE.Mesh(geo, threadMat)); tubes.push({ geo, n, at: delay });
      const leaf = card(0.7, 0.44, labels[(leaves.length) % labels.length]);
      leaf.position.copy(to); leaf.rotation.set(rnd(-0.3, 0.3), rnd(-0.5, 0.5), rnd(-0.2, 0.2)); leaf.scale.setScalar(0.001);
      leaf.userData.at = delay + 0.12; s.scene.add(leaf); leaves.push(leaf);
      if (depth < 2) grow(to, depth + 1, new THREE.Vector3(0, 0, -1), delay + 0.18);
    }
  };
  grow(new THREE.Vector3(0, 0, -2), 0, new THREE.Vector3(0, 0, -1), 0.12);
  const target = leaves[leaves.length - 1];
  s.scene.add(new THREE.AmbientLight('#ffffff', 0.1));
  const desk = new THREE.PointLight('#ffe2b0', 2.2, 20, 1.6); desk.position.set(-1.5, 2, 0); s.scene.add(desk);
  const look = new THREE.Vector3(), start = new THREE.Vector3(0, 0, 0.6);
  return {
    focus: target, focusWidth: 0.35, focusHeight: 0.22, focusShape: 'rect',
    step(t, k) {
      for (const tb of tubes) tb.geo.setDrawRange(0, Math.floor(tb.n * ease((k - tb.at) / 0.25) / 6) * 6);
      for (const l of leaves) { const g = ease((k - l.userData.at) / 0.2); l.scale.setScalar(Math.max(0.001, g)); l.rotation.z += 0.002; }
      root.rotation.y = Math.sin(t * 0.001) * 0.08;
      // the camera follows the threads out toward the last paper
      const f = ease((k - 0.45) / 0.55);
      target.getWorldPosition(look);
      s.camera.position.copy(start).lerp(look.clone().add(new THREE.Vector3(0, 0, 1.7)), f); s.camera.position.y += 0.9 * Math.sin(Math.PI * f);
      s.camera.lookAt(new THREE.Vector3(0, 0, -2).lerp(look, Math.min(1, f * 1.4)));
    },
  };
};

/** argue, AI Debates: a brass balance; points drop onto the pans as weights, and it tips. */
const balance: Build = (s) => {
  s.scene.fog = new THREE.FogExp2(s.c.ground, 0.05);
  const brass = new THREE.MeshStandardMaterial({ color: s.c.gilt, metalness: 1, roughness: 0.22 });
  const dark = new THREE.MeshStandardMaterial({ color: '#5a4022', metalness: 0.9, roughness: 0.35 });
  const g = new THREE.Group(); g.position.set(0, -0.6, -4); s.scene.add(g);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.6, 24), brass); post.position.y = 0.3; g.add(post);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 0.16, 48), dark); foot.position.y = -1.0; g.add(foot);
  const beam = new THREE.Group(); beam.position.y = 1.6; g.add(beam);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.07, 0.07), brass); beam.add(bar);
  const pivot = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 3), brass); pivot.rotation.z = Math.PI; pivot.position.y = 0.12; beam.add(pivot);
  const pans: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const hang = new THREE.Group(); hang.position.x = side * 1.55; beam.add(hang);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.1, 6), dark); c.position.set(Math.cos(a) * 0.22, -0.55, Math.sin(a) * 0.22); c.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); hang.add(c); }
    const pan = new THREE.Group(); pan.position.y = -1.12; hang.add(pan);
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 16, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), brass); dish.position.y = 0.34; pan.add(dish);
    pans.push(hang);
  }
  // the points: small weights, falling one by one onto the pans
  const weightGeo = new THREE.CylinderGeometry(0.07, 0.08, 0.12, 24);
  const drops = Array.from({ length: 7 }, (_, i) => ({ side: i % 3 === 2 ? 0 : 1, at: 0.08 + i * 0.07, m: new THREE.Mesh(weightGeo, i % 2 ? brass : dark), slot: i }));
  for (const d of drops) { d.m.visible = false; pans[d.side].add(d.m); }
  s.scene.add(new THREE.AmbientLight('#ffffff', 0.15));
  const spot = new THREE.SpotLight('#ffe6c0', 30, 20, 0.6, 0.5, 1.5); spot.position.set(0, 5, -1); spot.target = g; s.scene.add(spot, spot.target);
  let tilt = 0, vel = 0;
  return {
    focus: pans[1], focusWidth: 0.5, focusShape: 'arch',
    step(t, k) {
      let left = 0, right = 0;
      for (const d of drops) {
        const u = (k - d.at) / 0.08;
        d.m.visible = u > 0;
        const row = Math.floor(d.slot / 2), col = d.slot % 2;
        const restY = -1.1 + 0.08 + row * 0.12;
        d.m.position.set((col - 0.5) * 0.18, restY + Math.max(0, 1 - u) * 2.2, 0);
        if (u >= 1) (d.side ? right++ : left++);
      }
      // the beam swings toward the heavier side, and overshoots a little, like a real one
      const want = (left - right) * 0.07;
      vel += ((want - tilt) * 30 - vel * 4) / 60; tilt += vel / 60;
      beam.rotation.z = tilt; for (const p of pans) p.rotation.z = -tilt;
      g.rotation.y = Math.sin(t * 0.0008) * 0.15;
      // dive into the heavier pan
      const f = ease((k - 0.55) / 0.45);
      s.camera.position.set(1.2 * f, 0.4 - 1.6 * f, 1.5 - 4.2 * f);
      s.camera.lookAt(new THREE.Vector3(0, 0.4, -4).lerp(new THREE.Vector3(1.55, -0.2, -4), f));
    },
  };
};

/** ask, Catalogue: a library card catalogue; one drawer slides out and its cards flick past. */
const drawers: Build = (s) => {
  s.scene.fog = new THREE.FogExp2(s.c.ground, 0.06);
  const woodTex = (() => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const x = cv.getContext('2d')!;
    x.fillStyle = '#5a341c'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 140; i++) { x.strokeStyle = `rgba(${30 + Math.random() * 40},${15 + Math.random() * 20},8,${0.25 + Math.random() * 0.3})`; x.lineWidth = Math.random() * 3; const y = Math.random() * 512; x.beginPath(); x.moveTo(0, y); for (let j = 0; j <= 512; j += 16) x.lineTo(j, y + Math.sin(j * 0.02 + i) * 6); x.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  })();
  const wood = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55, metalness: 0, envMapIntensity: 0.5 });
  const brass = new THREE.MeshStandardMaterial({ color: s.c.gilt, metalness: 1, roughness: 0.25 });
  const cab = new THREE.Group(); cab.position.set(0, 0, -4); s.scene.add(cab);
  const cols = 5, rows = 4, dw = 0.62, dh = 0.42;
  const body = new THREE.Mesh(new THREE.BoxGeometry(cols * dw + 0.2, rows * dh + 0.2, 1.6), wood); body.position.z = -0.8; cab.add(body);
  let open: THREE.Group | null = null;
  const words = ['attention', 'entropy', 'Bayes', 'softmax', 'tick', 'query', 'novelty', 'analogy', 'shadow', 'edge', 'rule', 'map'];
  const cards: THREE.Mesh[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const d = new THREE.Group(); d.position.set((c - (cols - 1) / 2) * dw, ((rows - 1) / 2 - r) * dh, 0.02); cab.add(d);
    const front = new THREE.Mesh(new THREE.BoxGeometry(dw - 0.04, dh - 0.04, 0.05), wood); d.add(front);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.012), brass); plate.position.set(0, 0.08, 0.03); d.add(plate);
    const pull = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 8, 24, Math.PI), brass); pull.rotation.z = Math.PI; pull.position.set(0, -0.06, 0.04); d.add(pull);
    if (r === 2 && c === 3) {
      open = d;
      const tray = new THREE.Mesh(new THREE.BoxGeometry(dw - 0.08, dh - 0.12, 1.4), wood); tray.position.set(0, -0.02, -0.72); d.add(tray);
      for (let i = 0; i < 12; i++) {
        const cd = new THREE.Mesh(new THREE.PlaneGeometry(dw - 0.14, dh - 0.08), new THREE.MeshStandardMaterial({ map: noteTexture([words[i]], true, '#f1e7cf'), roughness: 0.85, side: THREE.DoubleSide }));
        cd.position.set(0, 0.06, -0.12 - i * 0.1); d.add(cd); cards.push(cd);
      }
    }
  }
  s.scene.add(new THREE.AmbientLight('#ffffff', 0.18));
  const lamp = new THREE.PointLight('#ffd9a0', 9, 14, 1.6); lamp.position.set(-1.2, 1.6, -1.5); s.scene.add(lamp);
  const focus = new THREE.Object3D(); s.scene.add(focus);
  return {
    focus, focusWidth: 0.24, focusHeight: 0.17, focusShape: 'rect',
    step(_t, k) {
      const d = open!;
      d.position.z = 0.02 + 1.2 * ease((k - 0.15) / 0.35);
      // the cards flick forward one after another, like a thumb running through them
      const flick = 12 * ease((k - 0.45) / 0.4);
      cards.forEach((c, i) => { const u = Math.min(1, Math.max(0, flick - i)); c.rotation.x = -u * 1.25; });
      const ci = Math.min(11, Math.floor(flick));
      cards[ci].getWorldPosition(focus.position); focus.quaternion.copy(d.getWorldQuaternion(new THREE.Quaternion()));
      const p = new THREE.Vector3(); d.getWorldPosition(p);
      const f = ease((k - 0.35) / 0.65);
      s.camera.position.set(p.x * f, p.y * f + 0.25 * f, 1.8 - (1.8 - (p.z + 0.25)) * f);
      s.camera.lookAt(new THREE.Vector3(0, 0, -4).lerp(new THREE.Vector3(p.x, p.y - 0.15, p.z - 0.7), f));
    },
  };
};

/** tinker, Tools: change one thing and watch: a brass knob turns, and the trace on a screen answers. */
const knob: Build = (s) => {
  s.scene.fog = new THREE.FogExp2(s.c.ground, 0.05);
  const brass = new THREE.MeshStandardMaterial({ color: s.c.gilt, metalness: 1, roughness: 0.2 });
  const panel = new THREE.MeshStandardMaterial({ color: '#2a1a14', metalness: 0.4, roughness: 0.55 });
  const box = new THREE.Group(); box.position.set(0, 0, -4); s.scene.add(box);
  box.add(new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 1.2), panel));
  // the screen: phosphor green glass with a live trace drawn on a canvas
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const cx = cv.getContext('2d')!;
  const screenTex = new THREE.CanvasTexture(cv); screenTex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.2), new THREE.MeshStandardMaterial({ map: screenTex, emissive: '#ffffff', emissiveMap: screenTex, emissiveIntensity: 1.1, roughness: 0.15, metalness: 0.2 }));
  screen.position.set(-0.55, 0.1, 0.61); box.add(screen);
  for (const [w, h, x, y] of [[2.06, 0.08, 0, 0.64], [2.06, 0.08, 0, -0.64], [0.08, 1.36, 0.99, 0], [0.08, 1.36, -0.99, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), brass); b.position.set(screen.position.x + x, screen.position.y + y, 0.63); box.add(b); }
  const dial = new THREE.Group(); dial.position.set(1.15, 0.1, 0.62); box.add(dial);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.22, 48), brass); cap.rotation.x = Math.PI / 2; dial.add(cap);
  for (let i = 0; i < 24; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.24), brass); const a = (i / 24) * Math.PI * 2; r.position.set(Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0); r.rotation.z = a; dial.add(r); }
  const mark = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.02), new THREE.MeshStandardMaterial({ color: '#1a0d08' })); mark.position.set(0, 0.17, 0.12); dial.add(mark);
  s.scene.add(new THREE.AmbientLight('#ffffff', 0.15));
  const key = new THREE.DirectionalLight('#ffe7c4', 1.4); key.position.set(2, 3, 3); s.scene.add(key);
  const focus = new THREE.Object3D(); screen.add(focus);
  return {
    focus, focusWidth: 0.95, focusHeight: 0.6, focusShape: 'rect',
    step(t, k) {
      const turn = 2.4 * ease((k - 0.1) / 0.5);
      dial.rotation.z = -turn;
      // the one thing you changed: the frequency follows the knob
      const freq = 2 + turn * 3, amp = 0.32 + 0.1 * Math.sin(t * 0.004);
      cx.fillStyle = 'rgba(4,22,12,0.55)'; cx.fillRect(0, 0, 512, 320);
      cx.strokeStyle = 'rgba(60,140,90,0.25)'; cx.lineWidth = 1;
      for (let i = 0; i <= 512; i += 64) { cx.beginPath(); cx.moveTo(i, 0); cx.lineTo(i, 320); cx.stroke(); }
      for (let j = 0; j <= 320; j += 64) { cx.beginPath(); cx.moveTo(0, j); cx.lineTo(512, j); cx.stroke(); }
      cx.strokeStyle = '#9dffb8'; cx.lineWidth = 3; cx.shadowColor = '#5dff8a'; cx.shadowBlur = 12; cx.beginPath();
      for (let i = 0; i <= 512; i += 4) { const y = 160 - Math.sin(i / 512 * Math.PI * 2 * freq + t * 0.006) * amp * 320; i ? cx.lineTo(i, y) : cx.moveTo(i, y); }
      cx.stroke(); cx.shadowBlur = 0;
      screenTex.needsUpdate = true;
      const f = ease((k - 0.5) / 0.5);
      s.camera.position.set(-0.55 * f + 0.4 * (1 - f), 0.1 * f, 1.6 - (1.6 - (-4 + 0.61 + 1.15)) * f);
      s.camera.lookAt(new THREE.Vector3(0.2, 0.1, -4).lerp(new THREE.Vector3(-0.55, 0.1, -3.4), f));
    },
  };
};

/**
 * TheQMLGuy: a qubit, drawn the way physicists draw one (a Bloch sphere), in glass.
 * Its state arrow spins up with weight, wobbling as it goes; then it is measured: the arrow
 * snaps to a pole and rings like a struck spring, and the sphere collapses to one point of light.
 */
const qubit: Build = (s) => {
  s.scene.fog = new THREE.FogExp2(s.c.ground, 0.02);
  const R = 1.4;
  const g = new THREE.Group(); g.position.set(0, 0, -5.5); s.scene.add(g);
  // a dim glow far behind, with faint graph-paper lines, so you can see the glass bend them
  const bcv = document.createElement('canvas'); bcv.width = bcv.height = 512; const bx = bcv.getContext('2d')!;
  const bg = bx.createRadialGradient(256, 256, 0, 256, 256, 256); bg.addColorStop(0, s.c.gilt); bg.addColorStop(0.2, 'rgba(110,60,40,1)'); bg.addColorStop(0.6, s.c.ground); bg.addColorStop(1, s.c.ground);
  bx.fillStyle = bg; bx.fillRect(0, 0, 512, 512); bx.strokeStyle = 'rgba(255,230,180,0.12)';
  for (let i = 0; i <= 512; i += 32) { bx.beginPath(); bx.moveTo(i, 0); bx.lineTo(i, 512); bx.stroke(); bx.beginPath(); bx.moveTo(0, i); bx.lineTo(512, i); bx.stroke(); }
  const bt = new THREE.CanvasTexture(bcv); bt.colorSpace = THREE.SRGBColorSpace;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), new THREE.MeshBasicMaterial({ map: bt, fog: false })); back.position.z = -22; s.scene.add(back);
  // Real glass bends what is behind it, which costs a second picture of the whole scene on every frame. A phone gets
  // clear glass with the same shine and rim instead: what is behind shows through straight, and the journey stays smooth.
  const glassMat = s.phone
    ? new THREE.MeshPhysicalMaterial({ color: '#fff6e0', roughness: 0.04, transparent: true, opacity: 0.07, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.7, depthWrite: false })
    : new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.03, transmission: 1, thickness: 1.2, ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.4, attenuationColor: new THREE.Color(s.c.gilt), attenuationDistance: 6 });
  const glass = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48), glassMat);
  const brass = new THREE.MeshStandardMaterial({ color: s.c.gilt, metalness: 1, roughness: 0.18 });
  const steel = new THREE.MeshStandardMaterial({ color: '#d9d2cc', metalness: 1, roughness: 0.3 });
  const eq = new THREE.Mesh(new THREE.TorusGeometry(R * 0.97, 0.016, 12, 200), brass); eq.rotation.x = Math.PI / 2;
  const ax = new THREE.CylinderGeometry(0.01, 0.01, R * 2.04, 12);
  const yA = new THREE.Mesh(ax, steel), xA = new THREE.Mesh(ax, steel), zA = new THREE.Mesh(ax, steel); xA.rotation.z = Math.PI / 2; zA.rotation.x = Math.PI / 2;
  const inner = new THREE.Group(); inner.add(eq, yA, xA, zA);
  const arrow = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, R * 0.8, 20), brass); shaft.position.y = R * 0.4;
  const tipMat = new THREE.MeshStandardMaterial({ color: s.c.gilt, emissive: s.c.gilt, emissiveIntensity: 1.2, metalness: 0.4, roughness: 0.3 });
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 32), tipMat); tip.position.y = R * 0.8 + 0.1;
  arrow.add(shaft, tip, new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), brass));
  const core = new THREE.PointLight(s.c.gilt, 1, 6, 2);
  g.add(inner, arrow, core, glass);
  const key = new THREE.DirectionalLight('#fff1d6', 2); key.position.set(-4, 5, 4); s.scene.add(key);
  const rim = new THREE.DirectionalLight('#c9b8ff', 1.1); rim.position.set(3, -2, -8); s.scene.add(rim);
  let phi = 0, omega = 1, theta = 1.05, thetaV = 0;
  return {
    focus: g,
    step(t, k) {
      omega += (2 + 24 * k * k - omega) * 0.06; phi += omega / 60;
      const measured = k > 0.58;
      const want = measured ? 0 : 1.05 + 0.12 * Math.sin(phi * 3);
      const stiff = measured ? 260 : 40, damp = measured ? 9 : 8;
      thetaV += ((want - theta) * stiff - thetaV * damp) / 60; theta += thetaV / 60;
      arrow.rotation.set(0, 0, 0); arrow.rotateY(phi); arrow.rotateZ(theta);
      inner.rotation.set(0.35, phi * 0.06, 0);
      g.rotation.set(0.15, -0.2 + Math.sin(t * 0.0012) * 0.08, 0);
      s.camera.position.z = 2 - 2.2 * ease(k / 0.8);
      const m = ease((k - 0.58) / 0.22); core.intensity = 1 + 26 * m; tipMat.emissiveIntensity = 1.2 + 4 * m;
      const c = ease((k - 0.8) / 0.2); g.scale.setScalar(1 - 0.97 * c * c);
    },
  };
};

const BUILDS: Record<string, Build> = { trace: firmament, project: mirrors, stretch: coastline, read: branching, argue: balance, ask: drawers, tinker: knob, home: qubit };

/** Which doors have a 3D journey yet. */
export const has3d = (verb?: string) => !!verb && verb in BUILDS;

// ---------- One renderer for every journey ----------
// Making a renderer, the room's reflections and the bloom is the heaviest thing a journey does, and none of it
// depends on which door was pressed. So it is made once (when the page is idle, see prime) and kept; a journey
// then only builds its own scene. If the browser takes the graphics context away, the kit is made again when needed.

type Kit = { renderer: THREE.WebGLRenderer; env: THREE.Texture; composer: EffectComposer; pass: RenderPass; bloom: UnrealBloomPass };
let kit: Kit | null = null;

function getKit(): Kit {
  if (kit) return kit;
  // Antialiasing on the canvas itself: used when a journey is drawn straight to it (no bloom), where it is nearly free on a phone's graphics chip.
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  renderer.domElement.addEventListener('webglcontextlost', () => { kit = null; });
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const composer = new EffectComposer(renderer);
  const pass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.45, 0.5, 0.9);
  // The glow is a blur, so it is worked out at half size and laid over the full picture: a quarter of the pixels, the same look.
  const fullSize = bloom.setSize.bind(bloom);
  bloom.setSize = (w: number, h: number) => fullSize(Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(h / 2)));
  composer.addPass(pass); composer.addPass(bloom); composer.addPass(new OutputPass());
  kit = { renderer, env, composer, pass, bloom };
  return kit;
}

/** Make the shared renderer now, while nothing is happening, and say how long it took (a measure of the device). */
export function prime() {
  const t0 = performance.now();
  try { getKit(); } catch { return Infinity; }
  return performance.now() - t0;
}

export function stage(verb: string | undefined, vw: number, vh: number, c: Colors, quality = 2): Stage {
  const build = BUILDS[verb ?? ''];
  if (!build) throw new Error('no 3D journey for this door yet');
  const phone = vw < 700;
  const { renderer, env, composer, pass, bloom } = getKit();
  const canvas = renderer.domElement;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(c.ground);
  scene.fog = new THREE.FogExp2(c.ground, 0.03);
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(55, vw / vh, 0.05, 120);
  camera.position.set(0, 0, 2);
  const j = build({ scene, camera, c, phone, aspect: vw / vh });
  pass.scene = scene; pass.camera = camera;

  // Quality: how many pixels are drawn for each point of the screen, and whether the light blooms.
  // A journey is fast and soft, so fewer pixels cost little to the eye and a great deal less to the device.
  // Whatever the screen, no more than about two million pixels are drawn: a large monitor gets the same work as a laptop.
  const dpr = window.devicePixelRatio || 1;
  const budget = Math.sqrt(2.1e6 / (vw * vh));
  let withBloom = true, ratio = 1, top = 1;
  const resize = (r: number) => {
    ratio = r;
    renderer.setPixelRatio(ratio);
    renderer.setSize(vw, vh, false);
    if (withBloom) { composer.setPixelRatio(ratio); composer.setSize(vw, vh); }
  };
  const setQuality = (q: number) => {
    top = Math.min(q >= 2 ? Math.min(dpr, 1.25) : q >= 1 ? Math.min(dpr, 1) : Math.min(dpr, 0.66), budget);
    withBloom = q >= 2;
    if (withBloom) bloom.strength = phone ? 0.35 : 0.45;
    resize(top);
  };
  setQuality(quality);
  // Build every shader now, before anything moves, so the first frames of the journey are not the ones that pay for it.
  try { renderer.compile(scene, camera); } catch {}

  // Keeping pace: the time between frames is watched all through the journey. If frames come slower than about
  // 45 a second, the glow goes first, then the picture is drawn at fewer pixels, step by step, down to half;
  // if there is room again, the pixels come back. The look stays; only its sharpness gives way.
  let pace = 16, seen = 0, lastChange = 0, lastDrop = -1e9;
  const keepPace = (t: number, dt: number) => {
    if (++seen < 4) return;                       // the first frames are always the dearest
    pace = pace * 0.8 + dt * 0.2;
    if (t - lastChange < 220) return;
    if (pace > 22) {
      if (withBloom) { withBloom = false; lastChange = lastDrop = t; return; }
      if (ratio > 0.5) { resize(Math.max(0.5, ratio * 0.8)); lastChange = lastDrop = t; }
    } else if (pace < 12 && ratio < top && t - lastDrop > 1200) {
      resize(Math.min(top, ratio * 1.12)); lastChange = t;
    }
  };
  const p = new THREE.Vector3();

  return {
    canvas,
    setQuality,
    render(t, dt, _v, k, ox, oy) {
      keepPace(t, dt);
      camera.setViewOffset(vw, vh, vw / 2 - ox, vh / 2 - oy, vw, vh);
      j.step(t, k);
      if (withBloom) composer.render(); else renderer.render(scene, camera);
    },
    /** Where on screen the journey's heart is (the sun, for trace): the page opens from there. */
    focus() {
      j.focus.updateWorldMatrix(true, false);
      j.focus.getWorldPosition(p);
      const edge = j.focusWidth ? new THREE.Vector3(j.focusWidth, 0, 0).applyMatrix4(j.focus.matrixWorld) : null;
      p.project(camera);
      const x = (p.x * 0.5 + 0.5) * vw, y = (-p.y * 0.5 + 0.5) * vh;
      if (!edge) return { x, y };
      edge.project(camera);
      const w = Math.abs((edge.x * 0.5 + 0.5) * vw - x);
      let h: number | undefined;
      if (j.focusHeight) {
        const top = new THREE.Vector3(0, j.focusHeight, 0).applyMatrix4(j.focus.matrixWorld).project(camera);
        h = Math.abs((-top.y * 0.5 + 0.5) * vh - y);
      }
      return { x, y, w, h, shape: j.focusShape ?? 'arch' };
    },
    /** The scene goes; the renderer, the room and the bloom stay for the next journey. */
    dispose() {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
      });
      canvas.remove();
      renderer.renderLists.dispose();
    },
  };
}
