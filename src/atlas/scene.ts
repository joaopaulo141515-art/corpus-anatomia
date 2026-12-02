// Visualizador 3D do atlas. Carregamento das malhas adaptado de ashemag/human-atlas (MIT).
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SYSTEMS, type SystemId } from '../data/systems';

export interface Part {
  id: string; name: string; pt: string; conceptId: string; system: SystemId; chunk: number;
  positions: number; normals: number; indices: number; vertexCount: number; indexCount: number; bounds: [number[], number[]];
}
export interface Atlas { version: string; parts: Part[]; chunks: { url: string; bytes: number }[]; triangles: number }
export type View = 'frente' | 'costas' | 'lado' | 'tres-quartos';

let atlasPromise: Promise<Atlas> | null = null;
export function loadAtlas(): Promise<Atlas> {
  atlasPromise ??= fetch(`${import.meta.env.BASE_URL}models/atlas.json`).then((r) => {
    if (!r.ok) throw new Error('Não foi possível carregar o atlas.');
    return r.json();
  });
  return atlasPromise;
}

async function decode(response: Response, expected: number): Promise<ArrayBuffer> {
  if (!response.ok) throw new Error('Um arquivo do modelo não carregou.');
  const payload = await response.arrayBuffer();
  const sig = new Uint8Array(payload, 0, Math.min(2, payload.byteLength));
  const gz = sig[0] === 0x1f && sig[1] === 0x8b;
  const buf = gz ? await new Response(new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : payload;
  if (buf.byteLength !== expected) throw new Error('Um arquivo do modelo veio incompleto. Recarregue a página.');
  return buf;
}

interface Options {
  onSelect?: (id: string | null) => void;
  onHover?: (id: string | null, x: number, y: number) => void;
  onProgress?: (pct: number) => void;
  onReady?: () => void;
  onError?: (msg: string) => void;
}

export class AtlasScene {
  readonly el: HTMLElement;
  readonly atlas: Atlas;
  private renderer!: T.WebGLRenderer;
  private scene = new T.Scene();
  private camera = new T.PerspectiveCamera(32, 1, 0.005, 100);
  private controls!: OrbitControls;
  private data: Float32Array;
  private sel: Uint8Array;
  private stateTex: T.DataTexture;
  private selTex: T.DataTexture;
  private width: number;
  private pickers: (T.Mesh | undefined)[] = [];
  private bounds: T.Box3[];
  private visible = new Set<SystemId>();
  private selected = new Set<string>();
  private marks = new Map<string, 'certo' | 'errado' | 'alvo'>();
  private isolate = false;
  private focus = 0;
  private focusTarget = 0;
  private dirty = true;
  private disposed = false;
  private frame = 0;
  private ready = false;
  private abort = new AbortController();
  private uniforms = { focus: { value: 0 }, hasSel: { value: 0 }, time: { value: 0 } };
  private camAnim: { from: T.Vector3; to: T.Vector3; tFrom: T.Vector3; tTo: T.Vector3; t: number } | null = null;
  private opts: Options;
  private index = new Map<string, number>();
  private observer: ResizeObserver;
  private clock = new T.Clock();

  constructor(el: HTMLElement, atlas: Atlas, opts: Options = {}) {
    this.el = el; this.atlas = atlas; this.opts = opts;
    atlas.parts.forEach((p, i) => this.index.set(p.id, i));
    this.width = T.MathUtils.ceilPowerOfTwo(atlas.parts.length);
    this.data = new Float32Array(this.width * 4);
    this.sel = new Uint8Array(this.width * 4);
    this.stateTex = new T.DataTexture(this.data, this.width, 1, T.RGBAFormat, T.FloatType);
    this.selTex = new T.DataTexture(this.sel, this.width, 1);
    this.bounds = atlas.parts.map((p) => new T.Box3(new T.Vector3().fromArray(p.bounds[0]), new T.Vector3().fromArray(p.bounds[1])));
    try {
      this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      opts.onError?.('Este navegador não conseguiu abrir o 3D. Tente o Chrome ou ative o WebGL.');
      this.observer = new ResizeObserver(() => {});
      return;
    }
    const r = this.renderer;
    r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1.5 : 2));
    r.setClearColor(0x000000, 0);
    r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    el.appendChild(r.domElement);
    r.domElement.setAttribute('aria-label', 'Corpo humano em 3D. Arraste para girar, use dois dedos ou a roda do mouse para ampliar e toque em uma estrutura para ver o nome.');

    this.controls = new OrbitControls(this.camera, r.domElement);
    const c = this.controls;
    c.enableDamping = true; c.dampingFactor = 0.08; c.minDistance = 0.08; c.maxDistance = 9; c.maxPolarAngle = Math.PI * 0.97;
    c.screenSpacePanning = true;
    c.addEventListener('change', () => (this.dirty = true));
    c.addEventListener('start', () => (this.camAnim = null));

    const pmrem = new T.PMREMGenerator(r);
    const room = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose(); pmrem.dispose();
    this.scene.add(new T.HemisphereLight(0xfff4ea, 0x1a1c22, 0.9));
    const key = new T.DirectionalLight(0xfff2e6, 2.2); key.position.set(-2, 4, 3); this.scene.add(key);
    const rim = new T.DirectionalLight(0x9fc4ff, 2.0); rim.position.set(2.5, 2, -3); this.scene.add(rim);
    const fill = new T.DirectionalLight(0xff8a70, 0.5); fill.position.set(3, 0.5, 2); this.scene.add(fill);

    // pedestal discreto
    const disc = new T.Mesh(new T.CircleGeometry(0.62, 96), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.035 }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = -0.012; this.scene.add(disc);
    const ring = new T.Mesh(new T.RingGeometry(0.6, 0.603, 160), new T.MeshBasicMaterial({ color: 0xff6a55, transparent: true, opacity: 0.35, side: T.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -0.01; this.scene.add(ring);

    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(el);
    this.bindPointer();
    this.load();
    this.animate();
  }

  private material(system: SystemId) {
    const info = SYSTEMS.find((s) => s.id === system)!;
    const skin = system === 'integumentary';
    const m = new T.MeshStandardMaterial({
      color: info.cor, metalness: 0.05, roughness: system === 'skeletal' ? 0.62 : 0.48, side: T.DoubleSide,
      transparent: skin, opacity: skin ? 0.12 : 1, depthWrite: !skin,
    });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.partState = { value: this.stateTex };
      sh.uniforms.selState = { value: this.selTex };
      sh.uniforms.stateWidth = { value: this.width };
      sh.uniforms.uFocus = this.uniforms.focus;
      sh.uniforms.uHasSel = this.uniforms.hasSel;
      sh.uniforms.uTime = this.uniforms.time;
      sh.vertexShader = 'attribute float partIndex; uniform sampler2D partState; uniform sampler2D selState; uniform float stateWidth; varying float vVis; varying vec4 vSel;\n' + sh.vertexShader;
      sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec2 suv = vec2((partIndex + 0.5) / stateWidth, 0.5); vec4 st = texture2D(partState, suv); transformed += st.xyz; vVis = st.w; vSel = texture2D(selState, suv);');
      sh.fragmentShader = 'varying float vVis; varying vec4 vSel; uniform float uFocus; uniform float uHasSel; uniform float uTime;\n' + sh.fragmentShader;
      sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vVis < 0.5) discard;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float pulse = 0.5 + 0.5 * sin(uTime * 4.0);
        // r = selecionado, g = certo, b = errado, a = alvo
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.08, 0.55, 0.52), vSel.r * (0.78 + 0.12 * pulse));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.32, 0.85, 0.45), vSel.g * 0.85);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.30, 0.28), vSel.b * 0.85);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.78, 0.30), vSel.a * (0.55 + 0.35 * pulse));
        float marked = max(max(vSel.r, vSel.g), max(vSel.b, vSel.a));
        float dim = uFocus * uHasSel * (1.0 - marked);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * 0.32, dim * 0.85);`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(0.02, 0.12, 0.11) * vSel.r * (0.5 + 0.5 * pulse);`);
    };
    return m;
  }

  private async load() {
    const mats = new Map(SYSTEMS.map((s) => [s.id, this.material(s.id)]));
    const { atlas } = this;
    let done = 0;
    const loadChunk = async (ci: number) => {
      const ch = atlas.chunks[ci];
      const buf = await decode(await fetch(`${import.meta.env.BASE_URL}${ch.url}`, { signal: this.abort.signal }), ch.bytes);
      if (this.disposed) return;
      const groups = new Map<SystemId, T.BufferGeometry[]>();
      atlas.parts.forEach((p, i) => {
        if (p.chunk !== ci) return;
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(new Float32Array(buf, p.positions, p.vertexCount * 3), 3));
        g.setAttribute('normal', new T.BufferAttribute(new Int16Array(buf, p.normals, p.vertexCount * 3), 3, true));
        g.setIndex(new T.BufferAttribute(new Uint32Array(buf, p.indices, p.indexCount), 1));
        g.boundingBox = this.bounds[i].clone(); g.computeBoundingSphere();
        const pick = new T.Mesh(g); pick.matrixAutoUpdate = false; this.pickers[i] = pick;
        g.setAttribute('partIndex', new T.BufferAttribute(new Float32Array(p.vertexCount).fill(i), 1));
        const list = groups.get(p.system) ?? []; list.push(g); groups.set(p.system, list);
      });
      groups.forEach((gs, sys) => {
        const merged = mergeGeometries(gs, false);
        if (!merged) return;
        const mesh = new T.Mesh(merged, mats.get(sys)); mesh.frustumCulled = false;
        if (sys === 'integumentary') mesh.renderOrder = 5;
        this.scene.add(mesh);
      });
      done++; this.opts.onProgress?.(Math.round((done / atlas.chunks.length) * 100)); this.dirty = true;
    };
    try {
      let cursor = 0;
      await Promise.all(Array.from({ length: 4 }, async () => { while (cursor < atlas.chunks.length) await loadChunk(cursor++); }));
      if (!this.disposed) { this.ready = true; this.sync(); this.opts.onReady?.(); }
    } catch (e) {
      if (!this.disposed && (e as Error).name !== 'AbortError') this.opts.onError?.((e as Error).message);
    }
  }

  // ---------------- estado ----------------
  setVisible(systems: SystemId[]) { this.visible = new Set(systems); this.sync(); }
  setSelected(ids: string[]) { this.selected = new Set(ids); this.sync(); }
  setMarks(marks: Map<string, 'certo' | 'errado' | 'alvo'>) { this.marks = new Map(marks); this.sync(); }
  setIsolate(on: boolean) { this.isolate = on; this.sync(); if (on) this.frameParts([...this.selected]); }
  setFocus(on: boolean) { this.focusTarget = on ? 1 : 0; this.dirty = true; }
  isVisible(id: string) { const i = this.index.get(id); return i !== undefined && this.data[i * 4 + 3] > 0.5; }

  private sync() {
    const { atlas } = this;
    atlas.parts.forEach((p, i) => {
      const s = this.selected.has(p.id);
      const vis = this.isolate ? s : this.visible.has(p.system) || s || this.marks.has(p.id);
      this.data[i * 4 + 3] = vis ? 1 : 0;
      const m = this.marks.get(p.id);
      this.sel[i * 4] = s ? 255 : 0;
      this.sel[i * 4 + 1] = m === 'certo' ? 255 : 0;
      this.sel[i * 4 + 2] = m === 'errado' ? 255 : 0;
      this.sel[i * 4 + 3] = m === 'alvo' ? 255 : 0;
    });
    this.uniforms.hasSel.value = this.selected.size || this.marks.size ? 1 : 0;
    this.stateTex.needsUpdate = true; this.selTex.needsUpdate = true; this.dirty = true;
  }

  // ---------------- câmera ----------------
  private bodyBox() {
    const box = new T.Box3();
    this.atlas.parts.forEach((p, i) => { if (this.data[i * 4 + 3] > 0.5) box.union(this.bounds[i]); });
    if (box.isEmpty()) box.set(new T.Vector3(-0.3, 0, -0.15), new T.Vector3(0.3, 1.75, 0.15));
    return box;
  }

  private dirFor(v: View) {
    return v === 'frente' ? new T.Vector3(0, 0.03, 1) : v === 'costas' ? new T.Vector3(0, 0.03, -1) : v === 'lado' ? new T.Vector3(1, 0.03, 0) : new T.Vector3(0.42, 0.1, 1).normalize();
  }

  private moveCamera(target: T.Vector3, position: T.Vector3, instant = false) {
    if (instant) { this.controls.target.copy(target); this.camera.position.copy(position); this.controls.update(); this.dirty = true; return; }
    this.camAnim = { from: this.camera.position.clone(), to: position, tFrom: this.controls.target.clone(), tTo: target, t: 0 };
  }

  private distanceFor(size: T.Vector3) {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    const fov = T.MathUtils.degToRad(this.camera.fov);
    const mobile = w < 760;
    const usableH = mobile ? 0.62 : 0.84;
    const dH = (size.y / usableH) / (2 * Math.tan(fov / 2));
    const dW = (Math.max(size.x, size.z) / (mobile ? 0.9 : 0.7)) / (2 * Math.tan(fov / 2)) / this.camera.aspect;
    return Math.max(dH, dW, 0.12);
  }

  setView(v: View, instant = false) {
    const box = new T.Box3(new T.Vector3(-0.3, 0, -0.15), new T.Vector3(0.3, 1.75, 0.15));
    const center = box.getCenter(new T.Vector3());
    const mobile = this.el.clientWidth < 760;
    if (mobile) center.y -= 0.12;
    const d = this.distanceFor(box.getSize(new T.Vector3()));
    this.moveCamera(center, center.clone().addScaledVector(this.dirFor(v), d), instant);
  }

  frameParts(ids: string[]) {
    const box = new T.Box3();
    ids.forEach((id) => { const i = this.index.get(id); if (i !== undefined) box.union(this.bounds[i]); });
    if (box.isEmpty()) return;
    const center = box.getCenter(new T.Vector3());
    const size = box.getSize(new T.Vector3()).max(new T.Vector3(0.06, 0.06, 0.06));
    const d = this.distanceFor(size.multiplyScalar(1.5));
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    if (this.el.clientWidth < 760) center.y -= size.y * 0.12;
    this.moveCamera(center, center.clone().addScaledVector(dir, d));
  }

  zoom(f: number) {
    const dir = this.camera.position.clone().sub(this.controls.target);
    const len = T.MathUtils.clamp(dir.length() * f, this.controls.minDistance, this.controls.maxDistance);
    this.moveCamera(this.controls.target.clone(), this.controls.target.clone().add(dir.setLength(len)));
  }

  /** posição na tela do centro de uma estrutura (para etiquetas) */
  screenOf(id: string): { x: number; y: number } | null {
    const i = this.index.get(id); if (i === undefined) return null;
    const c = this.bounds[i].getCenter(new T.Vector3()).project(this.camera);
    if (c.z > 1) return null;
    return { x: ((c.x + 1) / 2) * this.el.clientWidth, y: ((1 - c.y) / 2) * this.el.clientHeight };
  }

  // ---------------- ponteiro ----------------
  private bindPointer() {
    const dom = this.renderer.domElement;
    const ray = new T.Raycaster(), ptr = new T.Vector2(), hit = new T.Vector3();
    let down: { x: number; y: number; id: number; moved: boolean } | null = null, touches = 0;
    let hoverTimer = 0;
    const pick = (cx: number, cy: number) => {
      if (!this.ready) return -1;
      const rect = dom.getBoundingClientRect();
      ptr.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ptr, this.camera);
      let best = Infinity, found = -1;
      const solid = this.atlas.parts.some((p, i) => p.system !== 'integumentary' && this.data[i * 4 + 3] > 0.5);
      this.pickers.forEach((mesh, i) => {
        if (!mesh || this.data[i * 4 + 3] < 0.5) return;
        if (solid && this.atlas.parts[i].system === 'integumentary') return;
        if (!ray.ray.intersectBox(this.bounds[i], hit)) return;
        const h = ray.intersectObject(mesh, false);
        if (h[0] && h[0].distance < best) { best = h[0].distance; found = i; }
      });
      return found;
    };
    dom.addEventListener('pointerdown', (e) => { touches++; down = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: touches > 1 }; this.opts.onHover?.(null, 0, 0); });
    dom.addEventListener('pointermove', (e) => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > (e.pointerType === 'touch' ? 10 : 5)) down.moved = true;
      if (e.pointerType !== 'mouse' || e.buttons) return;
      clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => {
        const i = pick(e.clientX, e.clientY);
        const rect = this.el.getBoundingClientRect();
        dom.style.cursor = i >= 0 ? 'pointer' : 'grab';
        this.opts.onHover?.(i >= 0 ? this.atlas.parts[i].id : null, e.clientX - rect.left, e.clientY - rect.top);
      }, 40);
    });
    dom.addEventListener('pointerleave', () => this.opts.onHover?.(null, 0, 0));
    const end = (e: PointerEvent) => {
      touches = Math.max(0, touches - 1);
      if (!down || down.id !== e.pointerId) return;
      const tap = !down.moved; down = null;
      if (!tap) return;
      const i = pick(e.clientX, e.clientY);
      this.opts.onSelect?.(i >= 0 ? this.atlas.parts[i].id : null);
    };
    dom.addEventListener('pointerup', end);
    dom.addEventListener('pointercancel', () => { touches = Math.max(0, touches - 1); down = null; });
  }

  private resize() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, w < 768 ? 1.5 : 2));
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (!this.started) { this.started = true; this.setView('tres-quartos', true); }
    this.dirty = true;
  }
  private started = false;

  private animate = () => {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.uniforms.time.value += dt;
    if (Math.abs(this.focus - this.focusTarget) > 0.001) { this.focus = T.MathUtils.damp(this.focus, this.focusTarget, 9, dt); this.uniforms.focus.value = this.focus; this.dirty = true; }
    if (this.camAnim) {
      const a = this.camAnim; a.t = Math.min(1, a.t + dt * 1.6);
      const k = 1 - Math.pow(1 - a.t, 3);
      this.camera.position.lerpVectors(a.from, a.to, k); this.controls.target.lerpVectors(a.tFrom, a.tTo, k);
      if (a.t >= 1) this.camAnim = null;
      this.dirty = true;
    }
    this.controls.update();
    const animated = this.selected.size > 0 || [...this.marks.values()].includes('alvo');
    if (this.dirty || animated) { this.renderer.render(this.scene, this.camera); this.dirty = false; }
  };

  dispose() {
    this.disposed = true; this.abort.abort(); cancelAnimationFrame(this.frame); this.observer.disconnect();
    this.controls?.dispose();
    this.scene.traverse((o) => { if (o instanceof T.Mesh) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); } });
    this.pickers.forEach((p) => p?.geometry.dispose());
    this.stateTex.dispose(); this.selTex.dispose();
    this.renderer?.dispose(); this.renderer?.domElement.remove();
  }
}
