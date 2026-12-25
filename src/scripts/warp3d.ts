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
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type Colors = { gilt: string; ink: string; ground: string };
export interface Stage { canvas: HTMLCanvasElement; render: (t: number, dt: number, v: number, k: number, ox: number, oy: number) => void; focus: () => { x: number; y: number; w?: number }; dispose: () => void }

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

// ---------- Pictures, loaded once and kept ----------

const pictures: Record<string, THREE.Texture | null> = {};
const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
const FLAMMARION = 'images/flammarion-engraving.jpg';

/** Start loading the pictures now, so they are ready by the time a gate is clicked. */
export function warm() { picture(FLAMMARION); }

function picture(path: string): THREE.Texture | null {
  if (path in pictures) return pictures[path];
  pictures[path] = null;
  new THREE.TextureLoader().load(base + path, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; pictures[path] = t; }, undefined, () => {});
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
interface Journey { step: (t: number, k: number) => void; focus: THREE.Object3D; focusWidth?: number }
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
  const geo = new THREE.PlaneGeometry(W, H, 180, 180);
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
        float e = tear(uv);
        float lift = smoothstep(0.35, 0.0, e) * step(0.0, e) * min(uHole * 3.0, 1.0);
        transformed.z += lift * lift * 2.2;
        transformed.xy += normalize(transformed.xy + 0.0001) * lift * lift * 0.45;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vTearUv;\n' + shared)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float edge = tear(vTearUv);
        if (uHole > 0.001 && edge < 0.0) discard;`)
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
  const N = s.phone ? 14 : 22;
  const BEND = 0.045;       // the mirrors are a hair off parallel, so the corridor curves
  const frameShape = archShape(1.25, 1.55);
  const inner = new THREE.Path();
  inner.moveTo(-1.06, -1.55); inner.lineTo(1.06, -1.55); inner.lineTo(1.06, 0); inner.absarc(0, 0, 1.06, 0, Math.PI, false); inner.lineTo(-1.06, -1.55);
  frameShape.holes.push(inner);
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 48 });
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
    const glassMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#9fb8aa').lerp(green, tint), metalness: 0.6, roughness: 0.12, transparent: true, opacity: 0.05 + 0.012 * Math.min(i, 6), depthWrite: false, envMapIntensity: 0.18 * keep });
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
    cell.userData.flame = flame;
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

const BUILDS: Record<string, Build> = { trace: firmament, project: mirrors };

/** Which doors have a 3D journey yet. */
export const has3d = (verb?: string) => !!verb && verb in BUILDS;

export function stage(verb: string | undefined, vw: number, vh: number, c: Colors): Stage {
  const build = BUILDS[verb ?? ''];
  if (!build) throw new Error('no 3D journey for this door yet');
  const phone = vw < 700;
  const renderer = new THREE.WebGLRenderer({ antialias: !phone, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.25 : 1.5));
  renderer.setSize(vw, vh, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(c.ground);
  scene.fog = new THREE.FogExp2(c.ground, 0.03);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(55, vw / vh, 0.05, 120);
  camera.position.set(0, 0, 2);
  const j = build({ scene, camera, c, phone, aspect: vw / vh });

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(vw / 2, vh / 2), phone ? 0.35 : 0.45, 0.5, 0.9));
  composer.addPass(new OutputPass());
  composer.setSize(vw, vh);
  const p = new THREE.Vector3();

  return {
    canvas,
    render(t, _dt, _v, k, ox, oy) {
      camera.setViewOffset(vw, vh, vw / 2 - ox, vh / 2 - oy, vw, vh);
      j.step(t, k);
      composer.render();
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
      return { x, y, w: Math.abs((edge.x * 0.5 + 0.5) * vw - x) };
    },
    dispose() {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
      });
      env.dispose(); pmrem.dispose(); composer.dispose(); renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
