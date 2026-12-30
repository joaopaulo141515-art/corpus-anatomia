// Visualizador 3D: um só motor para o corpo humano e os animais.
// Ideia original do carregamento por estruturas: ashemag/human-atlas (MIT).
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { SYSTEMS, type SystemId } from '../data/systems';
import { limitarAoLeve, marcarAbrindo, qualidade, type Qualidade } from './qualidade';
import { Articulacoes, classificar, POSE_GLSL, type Pose, type PoseParcial } from './pose';
export type { Pose, PoseParcial } from './pose';

export type Especie = 'humano' | 'cachorro' | 'gato' | 'cavalo' | 'vaca';
export interface Part {
  id: string; name: string; pt: string; system: SystemId; bounds: [number[], number[]];
  /** só nos animais: chave da ficha, subparte, lado, fidelidade da malha e licença não comercial */
  ax?: [number, number, number]; slug?: string; sub?: string; lado?: 'E' | 'D' | ''; fid?: 'scan' | 'modeled' | 'illustrative'; nc?: 1;
}
interface Arquivo { url: string; v: number; i: number; p: [number, number, number]; kb: number }
export interface Atlas {
  versao: string; especie: Especie; real?: { altura: number; comprimento: number }; parts: Part[];
  quant: { min: [number, number, number]; passo: number }; triangulos: Record<Qualidade, number>;
  arquivos: Record<Qualidade, Partial<Record<SystemId, Arquivo>>>;
}
export type View = 'frente' | 'costas' | 'lado' | 'tres-quartos';

const atlasPromises = new Map<Especie, Promise<Atlas>>();
export function loadAtlas(especie: Especie = 'humano'): Promise<Atlas> {
  let p = atlasPromises.get(especie);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}models/${especie}/atlas.json`).then((r) => {
      if (!r.ok) throw new Error('Não foi possível carregar o atlas.');
      return r.json();
    });
    p.catch(() => atlasPromises.delete(especie));
    atlasPromises.set(especie, p);
  }
  return p;
}

async function baixar(a: Arquivo, signal: AbortSignal) {
  const r = await fetch(`${import.meta.env.BASE_URL}${a.url}?v=${a.p.join('-')}`, { signal });
  if (!r.ok) throw new Error('Um arquivo do modelo não carregou. Confira a internet e tente de novo.');
  const bruto = await r.arrayBuffer(), sig = new Uint8Array(bruto, 0, Math.min(2, bruto.byteLength));
  // alguns servidores já entregam descompactado
  const gz = sig[0] === 0x1f && sig[1] === 0x8b;
  const buf = new Uint8Array(gz ? await new Response(new Blob([bruto]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : bruto);
  const [pv, pn, pi] = a.p;
  if (buf.length !== pv + pn + pi) throw new Error('Um arquivo do modelo veio incompleto. Recarregue a página.');
  await MeshoptDecoder.ready;
  const pos = new Uint8Array(a.v * 8), nor = new Uint8Array(a.v * 4), idx = new Uint8Array(a.i * 4);
  MeshoptDecoder.decodeVertexBuffer(pos, a.v, 8, buf.subarray(0, pv));
  MeshoptDecoder.decodeVertexBuffer(nor, a.v, 4, buf.subarray(pv, pv + pn));
  MeshoptDecoder.decodeIndexBuffer(idx, a.i, 4, buf.subarray(pv + pn));
  const i32 = new Uint32Array(idx.buffer);
  return { pos: new Uint16Array(pos.buffer), nor: new Int8Array(nor.buffer), idx: a.v < 65536 ? Uint16Array.from(i32) : i32 };
}

interface Options {
  onSelect?: (id: string | null) => void;
  onHover?: (id: string | null, x: number, y: number) => void;
  onProgress?: (pct: number) => void;
  onReady?: () => void;
  /** true enquanto baixa um sistema extra, depois de pronto */
  onBusy?: (on: boolean) => void;
  onError?: (msg: string) => void;
}

/** lado, em pontos da tela, da área testada em cada toque: dá uma folga para acertar estruturas finas */
const PICK = 9;
const VERT_COMUM = `attribute float pacote; attribute float ao; uniform sampler2D axState; varying float vAo; varying float vTendao; varying vec3 vRep; varying vec4 vEixo;
  // 12 bits baixos: estrutura; 4 bits altos: quanto é tendão
  #define partIndex float(int(pacote + .5) & 4095)
  uniform sampler2D partState; uniform sampler2D selState; uniform sampler2D limbState; uniform vec3 uQmin; uniform float uQ;${POSE_GLSL}`;
const VERT_POSICAO = `
  vec3 pPose = position * uQ + uQmin; vec3 nPose = normal;
  ivec2 suv = ivec2(int(partIndex + .5), 0); vec4 st = texelFetch(partState, suv, 0);
  vRep = pPose; vAo = ao; vTendao = float(int(pacote + .5) >> 12) / 15.; vEixo = texelFetch(axState, suv, 0);
  dobrar(pPose, nPose, texelFetch(limbState, suv, 0));`;
// Textura calculada na hora, sem imagens: fibras seguem o eixo real do músculo, osso ganha poros e manchas.
/** cubo de 32³ valores aleatórios que se repete: uma leitura por amostra, com mipmaps para não cintilar de longe */
function cuboRuido() {
  const d = new Uint8Array(32 ** 3); let x = 1234567;
  for (let i = 0; i < d.length; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; d[i] = x & 255; }
  const t = new T.Data3DTexture(d, 32, 32, 32); t.format = T.RedFormat; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}
const FRAG_TECIDO = `varying float vAo; varying float vTendao; varying vec3 vRep; varying vec4 vEixo; uniform float uAo;
  uniform mediump sampler3D uRuido; float ruido(vec3 p) { return texture(uRuido, p / 32.).r; }
  // a leitura comum da textura emenda as amostras em linha reta e a fibra ganha degraus de perto; esta curva tira os degraus
  float liso(vec3 p) { p -= .5; vec3 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6. - 15.) + 10.); return ruido(i + f + .5); }
  float feixe(vec3 p, vec3 e, float n) { float a = dot(p, e); return liso((p - e * a) * n + e * a * n * .014); }
  vec3 relevo(vec3 pos, vec3 n, float h, float lado) { vec3 dx = dFdx(pos), dy = dFdy(pos), r1 = cross(dy, n), r2 = cross(n, dx); float d = dot(dx, r1) * lado;
    vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * n - g); }
`;
const FRAG_COR = `float altura = 0., rugoso = 0.; float passo = length(fwidth(vRep));
  float luz = mix(1., clamp(vAo, 0., 1.), uAo);
  #ifdef MUSCULO
    float t = smoothstep(.15, .75, vTendao);
    diffuseColor.rgb *= .93 + .14 * ruido(vRep * 26.);
    #ifndef LEVE
    if (vEixo.w > .5) {
      float g = 1. - smoothstep(.0008, .0026, passo), f = 1. - smoothstep(.0002, .0008, passo);
      float c = feixe(vRep + 1.3, vEixo.xyz, 120.) - .5;
      float a = feixe(vRep, vEixo.xyz, 330.), b = f > .01 ? feixe(vRep + 3.7, vEixo.xyz, 1100.) : .5;
      float fibra = c * .55 + (a - .5) * .8 * g + (b - .5) * .45 * f;
      diffuseColor.rgb *= 1. + fibra * mix(.85, .25, t); altura = fibra * .0006;
    }
    #endif
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .74, .64) * (.94 + .12 * ruido(vRep * 60.)), t * .92); rugoso = -.10 * t;
    vec3 fundo = mix(vec3(.16, .022, .018), vec3(.33, .22, .15), t);
  #elif defined(OSSO)
    float mancha = ruido(vRep * 34.) * .6 + ruido(vRep * 90.) * .4;
    diffuseColor.rgb *= mix(vec3(.91, .87, .80), vec3(1.03, 1.025, 1.01), mancha);
    #ifndef LEVE
    float poro = ruido(vRep * 700.); float fp = 1. - smoothstep(.0004, .0016, passo); altura = (poro - .5) * .00022 * fp; rugoso = .1;
    #endif
    vec3 fundo = vec3(.24, .16, .105);
  #else
    vec3 fundo = diffuseColor.rgb * diffuseColor.rgb * .35;
  #endif
  diffuseColor.rgb = mix(fundo * .6, diffuseColor.rgb, smoothstep(.04, .82, luz));
  #ifdef LEVE
    // sem reflexo de luz branca a cor fica crua; mistura um pouco do tom de brilho que o modo completo tem
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.53, .42, .40), .13 * luz);
  #endif`;
interface Margens { t: number; r: number; b: number; l: number }
type Classe = [number, number, number, number];

export class AtlasScene {
  readonly el: HTMLElement;
  readonly atlas: Atlas;
  readonly qualidade: Qualidade = qualidade();
  private renderer!: T.WebGLRenderer;
  private scene = new T.Scene();
  private camera = new T.PerspectiveCamera(32, 1, 0.005, 100);
  private controls!: OrbitControls;
  private data: Float32Array;
  private sel: Uint8Array;
  private stateTex: T.DataTexture;
  private selTex: T.DataTexture;
  private limbTex: T.DataTexture;
  private axTex: T.DataTexture;
  private ruido = cuboRuido();
  private width: number;
  private bounds: T.Box3[];
  private corpo = new T.Box3();
  private classes: Classe[];
  private art = new Articulacoes();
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
  private uniforms: Record<string, T.IUniform>;
  private malhas = new Map<SystemId, T.Mesh>();
  private pedidos = new Map<SystemId, Promise<void>>();
  private pickMat: T.ShaderMaterial;
  private pickAlvo: T.WebGLRenderTarget;
  private camAnim: { from: T.Vector3; to: T.Vector3; tFrom: T.Vector3; tTo: T.Vector3; t: number } | null = null;
  private opts: Options;
  private index = new Map<string, number>();
  private observer: ResizeObserver;
  private clock = new T.Clock();
  private prMax = 1;
  private pr = 1;
  private lentos = 0;

  constructor(el: HTMLElement, atlas: Atlas, opts: Options = {}) {
    this.el = el; this.atlas = atlas; this.opts = opts;
    atlas.parts.forEach((p, i) => this.index.set(p.id, i));
    this.width = T.MathUtils.ceilPowerOfTwo(atlas.parts.length);
    this.data = new Float32Array(this.width * 4);
    this.sel = new Uint8Array(this.width * 4);
    this.stateTex = new T.DataTexture(this.data, this.width, 1, T.RGBAFormat, T.FloatType);
    this.selTex = new T.DataTexture(this.sel, this.width, 1);
    this.classes = atlas.parts.map((p): Classe => (atlas.especie === 'humano' ? classificar(p) : [0, 0, 0, 0]));
    const limb = new Float32Array(this.width * 4);
    this.classes.forEach((c, i) => limb.set(c, i * 4));
    this.limbTex = new T.DataTexture(limb, this.width, 1, T.RGBAFormat, T.FloatType); this.limbTex.needsUpdate = true;
    const eixos = new Float32Array(this.width * 4);
    atlas.parts.forEach((p, i) => p.ax && eixos.set([...p.ax, 1], i * 4));
    this.axTex = new T.DataTexture(eixos, this.width, 1, T.RGBAFormat, T.FloatType); this.axTex.needsUpdate = true;
    this.bounds = atlas.parts.map((p) => new T.Box3(new T.Vector3().fromArray(p.bounds[0]), new T.Vector3().fromArray(p.bounds[1])));
    if (atlas.especie === 'humano') this.corpo.set(new T.Vector3(-0.3, 0, -0.15), new T.Vector3(0.3, 1.75, 0.15));
    else this.bounds.forEach((b) => this.corpo.union(b));
    this.uniforms = {
      partState: { value: this.stateTex }, selState: { value: this.selTex }, limbState: { value: this.limbTex }, axState: { value: this.axTex }, uRuido: { value: this.ruido }, uAo: { value: 1 },
      uQmin: { value: new T.Vector3().fromArray(atlas.quant.min) }, uQ: { value: atlas.quant.passo },
      uFocus: { value: 0 }, uHasSel: { value: 0 }, uTime: { value: 0 }, ...this.art.uniforms,
    };
    this.pickMat = new T.ShaderMaterial({
      side: T.DoubleSide, uniforms: this.uniforms,
      vertexShader: `${VERT_COMUM} varying vec3 vId;
        void main() { ${VERT_POSICAO} gl_Position = projectionMatrix * modelViewMatrix * vec4(pPose, 1.); if (st.w < 0.5) gl_Position = vec4(2., 2., 2., 1.); float k = float(int(partIndex + .5) + 1); vId = vec3(mod(k, 256.), floor(k / 256.), 0.) / 255.; }`,
      fragmentShader: 'varying vec3 vId; void main() { gl_FragColor = vec4(vId, 1.); }',
    });
    this.pickAlvo = new T.WebGLRenderTarget(PICK, PICK, { depthBuffer: true });
    const leve = this.qualidade === 'leve';
    marcarAbrindo(true);
    try {
      this.renderer = new T.WebGLRenderer({ antialias: !leve || devicePixelRatio < 2, alpha: true, powerPreference: leve ? 'default' : 'high-performance' });
    } catch {
      marcarAbrindo(false);
      opts.onError?.('Este navegador não conseguiu abrir o 3D. Tente o Chrome ou ative o WebGL.');
      this.observer = new ResizeObserver(() => {});
      return;
    }
    const r = this.renderer;
    this.prMax = Math.min(devicePixelRatio, leve ? 1.25 : innerWidth < 768 ? 1.5 : 2); this.pr = this.prMax;
    r.setPixelRatio(this.pr);
    r.setClearColor(0x000000, 0);
    r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.NeutralToneMapping; // mantém a cor do tecido; o ACES deixava o músculo salmão
    r.toneMappingExposure = 1;
    el.appendChild(r.domElement);
    r.domElement.setAttribute('aria-label', `${atlas.especie === 'humano' ? 'Corpo humano' : 'Animal'} em 3D. Arraste para girar, use dois dedos ou a roda do mouse para ampliar e toque em uma estrutura para ver o nome.`);
    r.domElement.addEventListener('webglcontextlost', (e) => {
      if (this.disposed) return;
      e.preventDefault(); limitarAoLeve(); marcarAbrindo(false);
      opts.onError?.('O aparelho ficou sem memória para o 3D. O modo leve foi ligado.');
    });

    (el as HTMLElement & { cena?: AtlasScene }).cena = this; // usado pelos testes de tela
    this.controls = new OrbitControls(this.camera, r.domElement);
    const c = this.controls;
    c.enableDamping = true; c.dampingFactor = 0.08; c.minDistance = 0.08; c.maxDistance = 9; c.maxPolarAngle = Math.PI * 0.97;
    c.screenSpacePanning = true;
    c.addEventListener('change', () => (this.dirty = true));
    c.addEventListener('start', () => (this.camAnim = null));

    if (!leve) {
      const pmrem = new T.PMREMGenerator(r);
      const room = new RoomEnvironment();
      this.scene.environment = pmrem.fromScene(room, 0.04).texture;
      room.dispose(); pmrem.dispose();
    }
    this.scene.environmentIntensity = 0.42;
    this.scene.add(new T.HemisphereLight(0xfff4ea, 0x2a2426, leve ? 1.5 : 0.55));
    const alto = atlas.especie === 'humano' ? 0.87 : this.corpo.max.y / 2;
    const key = this.sol; key.position.set(-1.7, alto + 2.6, 2.7); key.target.position.set(0, alto, 0); this.scene.add(key, key.target);
    const rim = new T.DirectionalLight(0xa9c8ff, 1.5); rim.position.set(2.5, 2, -3); this.scene.add(rim);
    // luz fraca presa à câmera: as costas nunca ficam no escuro
    const testa = new T.DirectionalLight(0xffe9dc, leve ? 0.9 : 0.75); testa.position.set(0.3, 0.4, 1); testa.target.position.set(0, 0, -1); this.camera.add(testa, testa.target); this.scene.add(this.camera);
    if (!leve) {
      r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; // só refaz quando o corpo muda
      key.castShadow = true; const l = key.shadow, c2 = l.camera, m = atlas.especie === 'humano' ? 1.05 : 1.15;
      l.mapSize.setScalar(this.qualidade === 'alta' ? 4096 : 2048); l.normalBias = 0.006; l.bias = -0.0012; l.radius = 2.5;
      c2.left = c2.bottom = -m; c2.right = c2.top = m; c2.near = 1.5; c2.far = 6.5;
    }

    // pedestal discreto, com uma sombra suave sob o corpo
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const cx = cv.getContext('2d')!, gr = cx.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(0.5, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    const som = new T.Mesh(new T.PlaneGeometry(atlas.especie === 'humano' ? 0.75 : 0.8, atlas.especie === 'humano' ? 0.6 : 1.7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false }));
    som.rotation.x = -Math.PI / 2; som.position.y = -0.008; this.scene.add(som); this.chao.push(som);
    const raio = atlas.especie === 'humano' ? 0.6 : 0.95;
    const disc = new T.Mesh(new T.CircleGeometry(raio + 0.02, 96), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.035 }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = -0.012; this.scene.add(disc); this.chao.push(disc);
    const ring = new T.Mesh(new T.RingGeometry(raio, raio + 0.003, 160), new T.MeshBasicMaterial({ color: 0xff6a55, transparent: true, opacity: 0.35, side: T.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -0.01; this.scene.add(ring); this.chao.push(ring);

    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(el);
    this.bindPointer();
    queueMicrotask(() => this.inicio());
    this.animate();
  }
  /** câmera em um ponto exato (testes e capturas) */
  olhar(alvo: number[], de: number[]) { this.camAnim = null; this.controls.target.fromArray(alvo); this.camera.position.fromArray(de); this.dirty = true; }
  private chao: T.Mesh[] = [];
  private sol = new T.DirectionalLight(0xfff1e2, 2.5);
  /** a sombra usa o corpo dobrado e ignora o que está escondido */
  private matSombra() {
    const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, this.uniforms); sh.vertexShader = VERT_COMUM + '\n' + sh.vertexShader
      .replace('#include <begin_vertex>', `${VERT_POSICAO} vec3 transformed = pPose;`).replace('#include <project_vertex>', '#include <project_vertex>\n if (st.w < .5) gl_Position = vec4(2., 2., 2., 1.);'); };
    return m;
  }
  private refazSombra() { if (this.renderer) this.renderer.shadowMap.needsUpdate = true; this.dirty = true; }

  private material(system: SystemId) {
    const info = SYSTEMS.find((s) => s.id === system)!, cor = ({ muscular: '#84423f', skeletal: '#d9d4c8', connective: '#cbc6b2' } as Partial<Record<SystemId, string>>)[system] ?? info.cor;
    const skin = system === 'integumentary';
    const base = { color: cor, side: T.DoubleSide, transparent: skin, opacity: skin ? 0.12 : 1, depthWrite: !skin };
    const leve = this.qualidade === 'leve';
    const m = leve ? new T.MeshLambertMaterial(base) : new T.MeshStandardMaterial({ ...base, metalness: 0.05, roughness: system === 'skeletal' ? 0.6 : 0.42 });
    // sem esta chave o three.js usa o mesmo shader para todos os tecidos
    m.customProgramCacheKey = () => `tecido-${leve}-${system === 'muscular' || system === 'skeletal' ? system : 'outro'}`;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.uniforms);
      sh.vertexShader = `${VERT_COMUM} varying vec4 vSel;\n` + sh.vertexShader
        .replace('#include <beginnormal_vertex>', `${VERT_POSICAO} vec3 objectNormal = nPose;`)
        .replace('#include <begin_vertex>', 'vec3 transformed = pPose; vSel = texelFetch(selState, suv, 0);')
        // escondida: sai da tela aqui, sem "discard", para a placa pular o que está atrás de outra coisa
        .replace('#include <fog_vertex>', '#include <fog_vertex>\n if (st.w < .5) gl_Position = vec4(2., 2., 2., 1.);');
      sh.fragmentShader = `${leve ? '#define LEVE\n' : ''}#define ${system === 'muscular' ? 'MUSCULO' : system === 'skeletal' ? 'OSSO' : 'OUTRO'}\n${FRAG_TECIDO}` + 'varying vec4 vSel; uniform float uFocus; uniform float uHasSel; uniform float uTime;\n' + sh.fragmentShader;
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        ${FRAG_COR}
        float pulse = 0.5 + 0.5 * sin(uTime * 4.0);
        // r = selecionado, g = certo, b = errado, a = alvo
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.08, 0.55, 0.52), vSel.r * (0.78 + 0.12 * pulse));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.32, 0.85, 0.45), vSel.g * 0.85);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.30, 0.28), vSel.b * 0.85);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.78, 0.30), vSel.a * (0.55 + 0.35 * pulse));
        float marked = max(max(vSel.r, vSel.g), max(vSel.b, vSel.a));
        float dim = uFocus * uHasSel * (1.0 - marked);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * 0.4, dim * 0.72);`);
      if (!leve) sh.fragmentShader = sh.fragmentShader
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + rugoso, .2, 1.);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = relevo(-vViewPosition, normal, altura, faceDirection);')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectSpecular *= mix(1., luz * luz, .9); reflectedLight.directSpecular *= mix(1., luz, .8);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(0.02, 0.12, 0.11) * vSel.r * (0.5 + 0.5 * pulse);`);
    };
    return m;
  }

  /** baixa os sistemas pedidos que ainda não estão na memória */
  private pedir(sis: SystemId): Promise<void> {
    let p = this.pedidos.get(sis);
    if (p) return p;
    const arq = this.atlas.arquivos[this.qualidade][sis];
    p = !arq ? Promise.resolve() : baixar(arq, this.abort.signal).then(({ pos, nor, idx }) => {
      if (this.disposed) return;
      const g = new T.BufferGeometry(), ip = new T.InterleavedBuffer(pos, 4), n = new T.InterleavedBuffer(nor, 4), ind = new T.BufferAttribute(idx, 1);
      g.setAttribute('position', new T.InterleavedBufferAttribute(ip, 3, 0));
      g.setAttribute('pacote', new T.InterleavedBufferAttribute(ip, 1, 3));
      g.setAttribute('ao', new T.InterleavedBufferAttribute(n, 1, 3, true));
      g.setAttribute('normal', new T.InterleavedBufferAttribute(n, 3, 0, true));
      g.setIndex(ind);
      g.boundingSphere = new T.Sphere(this.corpo.getCenter(new T.Vector3()), 3);
      // depois de ir para a placa de vídeo, a cópia na memória não serve mais
      const soltar = function (this: { array: unknown }) { this.array = null; };
      for (const b of [ip, n, ind] as unknown as { onUploadCallback: () => void }[]) b.onUploadCallback = soltar as never;
      const mesh = new T.Mesh(g, this.material(sis)); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
      if (sis === 'integumentary') mesh.renderOrder = 5;
      else mesh.renderOrder = sis === 'muscular' ? 0 : sis === 'skeletal' ? 1 : 2; // de fora para dentro
      if (sis !== 'integumentary' && this.qualidade !== 'leve') { mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = this.matSombra(); }
      this.scene.add(mesh); this.malhas.set(sis, mesh); this.refazSombra();
    });
    p.catch(() => this.pedidos.delete(sis));
    this.pedidos.set(sis, p);
    return p;
  }
  private necessarios(): SystemId[] {
    const s = new Set<SystemId>(this.isolate ? [] : this.visible);
    [...this.selected, ...this.marks.keys()].forEach((id) => { const i = this.index.get(id); if (i !== undefined) s.add(this.atlas.parts[i].system); });
    return [...s];
  }
  private falhou(e: unknown) { if (!this.disposed && (e as Error).name !== 'AbortError') { marcarAbrindo(false); this.opts.onError?.((e as Error).message); } }
  private async inicio() {
    if (this.disposed) return;
    const lista = this.necessarios(); let feito = 0;
    try {
      await Promise.all(lista.map((s) => this.pedir(s).then(() => this.opts.onProgress?.(Math.round((++feito / lista.length) * 100)))));
      if (this.disposed) return;
      this.ready = true; this.sync(); this.opts.onReady?.();
      setTimeout(() => marcarAbrindo(false), 2500);
    } catch (e) { this.falhou(e); }
  }
  private completar() {
    if (!this.ready) return;
    const faltam = this.necessarios().filter((s) => !this.malhas.has(s) && this.atlas.arquivos[this.qualidade][s]);
    if (!faltam.length) return;
    this.opts.onBusy?.(true);
    Promise.all(faltam.map((s) => this.pedir(s))).catch((e) => this.falhou(e)).finally(() => { if (!this.disposed) this.opts.onBusy?.(false); });
  }

  // ---------------- estado ----------------
  setVisible(systems: SystemId[]) { this.visible = new Set(systems); this.sync(); }
  setSelected(ids: string[]) { this.selected = new Set(ids); this.sync(); }
  setMarks(marks: Map<string, 'certo' | 'errado' | 'alvo'>) { this.marks = new Map(marks); this.sync(); }
  setIsolate(on: boolean) { this.isolate = on; this.uniforms.uAo.value = on ? 0.35 : 1; // isolada, a peça não tem vizinhos que façam sombra
    this.sync(); if (on) this.frameParts([...this.selected]); }
  setFocus(on: boolean) { this.focusTarget = on ? 1 : 0; this.dirty = true; }
  getPose(): Pose { return structuredClone(this.art.pose); }
  /** Dobra as articulações (graus). Um número vale para os dois lados; [esquerdo, direito] separa. */
  setPose(p: PoseParcial) { this.art.set(p); this.refazSombra(); }
  private caixa(i: number) { return this.art.caixa(this.bounds[i], this.classes[i]); }

  isVisible(id: string) { const i = this.index.get(id); return i !== undefined && this.data[i * 4 + 3] > 0.5; }

  private sync() {
    this.refazSombra();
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
    this.uniforms.uHasSel.value = this.selected.size || this.marks.size ? 1 : 0;
    this.stateTex.needsUpdate = true; this.selTex.needsUpdate = true; this.dirty = true;
    this.completar();
  }

  // ---------------- câmera ----------------
  private dirFor(v: View) {
    return v === 'frente' ? new T.Vector3(0, 0.03, 1) : v === 'costas' ? new T.Vector3(0, 0.03, -1) : v === 'lado' ? new T.Vector3(1, 0.03, 0) : this.atlas.especie === 'humano' ? new T.Vector3(0.42, 0.1, 1).normalize() : new T.Vector3(1, 0.16, 0.55).normalize();
  }

  private moveCamera(target: T.Vector3, position: T.Vector3, instant = false) {
    if (instant) { this.controls.target.copy(target); this.camera.position.copy(position); this.controls.update(); this.dirty = true; return; }
    this.camAnim = { from: this.camera.position.clone(), to: position, tFrom: this.controls.target.clone(), tTo: target, t: 0 };
  }

  /** espaço coberto por painéis, em pontos da tela: o modelo se centraliza no que sobra */
  setMargens(m: Partial<Margens>) { Object.assign(this.alvoMargem, m); this.dirty = true; if (!this.ready) Object.assign(this.margem, this.alvoMargem); }
  private margem: Margens = { t: 20, r: 10, b: 20, l: 10 };
  private alvoMargem: Margens = { ...this.margem };
  private enquadrar(x = 0, y = 0, lw = this.el.clientWidth, lh = this.el.clientHeight) {
    const m = this.margem;
    this.camera.setViewOffset(this.el.clientWidth, this.el.clientHeight, (m.r - m.l) / 2 + x, (m.b - m.t) / 2 + y, lw, lh);
  }
  private distanceFor(size: T.Vector3) {
    const w = this.el.clientWidth, h = this.el.clientHeight, m = this.alvoMargem;
    const k = 2 * Math.tan(T.MathUtils.degToRad(this.camera.fov) / 2);
    const uH = Math.max(0.2, (h - m.t - m.b) / h) * 0.94, uW = Math.max(0.2, (w - m.l - m.r) / w) * 0.94;
    return Math.max(size.y / uH / k, Math.max(size.x, size.z) / uW / k / this.camera.aspect, 0.12);
  }

  setView(v: View, instant = false) {
    const box = this.corpo.clone();
    const center = box.getCenter(new T.Vector3());
    const size = box.getSize(new T.Vector3());
    if (this.atlas.especie !== 'humano') { if (v === 'lado' || v === 'tres-quartos') size.x = 0; else size.z = 0; }
    const d = this.distanceFor(size);
    this.moveCamera(center, center.clone().addScaledVector(this.dirFor(v), d), instant);
  }

  frameParts(ids: string[]) {
    const box = new T.Box3();
    ids.forEach((id) => { const i = this.index.get(id); if (i !== undefined) box.union(this.caixa(i)); });
    if (box.isEmpty()) return;
    const center = box.getCenter(new T.Vector3());
    const size = box.getSize(new T.Vector3()).max(new T.Vector3(0.06, 0.06, 0.06));
    const d = this.distanceFor(size.multiplyScalar(1.5));
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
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
    const c = this.caixa(i).getCenter(new T.Vector3()).project(this.camera);
    if (c.z > 1) return null;
    return { x: ((c.x + 1) / 2) * this.el.clientWidth, y: ((1 - c.y) / 2) * this.el.clientHeight };
  }

  // ---------------- ponteiro ----------------
  private bindPointer() {
    const dom = this.renderer.domElement;
    let down: { x: number; y: number; id: number; moved: boolean } | null = null, touches = 0;
    let hoverTimer = 0;
    const pick = (cx: number, cy: number) => this.pick(cx, cy);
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

  /** Desenha só um quadradinho sob o dedo, com o número de cada estrutura no lugar da cor. */
  private pick(cx: number, cy: number): number {
    if (!this.ready) return -1;
    const r = this.renderer, rect = r.domElement.getBoundingClientRect();
    const solido = this.atlas.parts.some((p, i) => p.system !== 'integumentary' && this.data[i * 4 + 3] > 0.5);
    const guardados: [T.Mesh, T.Material][] = [];
    this.malhas.forEach((m, s) => { guardados.push([m, m.material as T.Material]); m.material = this.pickMat; if (solido && s === 'integumentary') m.visible = false; });
    this.chao.forEach((m) => (m.visible = false));
    const meio = (PICK - 1) / 2;
    this.enquadrar(cx - rect.left - meio, cy - rect.top - meio, PICK, PICK);
    r.setRenderTarget(this.pickAlvo); r.clear(); r.render(this.scene, this.camera); 
    r.readRenderTargetPixels(this.pickAlvo, 0, 0, PICK, PICK, this.pickBuf);
    r.setRenderTarget(null); this.enquadrar();
    guardados.forEach(([m, mat]) => { m.material = mat; m.visible = true; }); this.chao.forEach((m) => (m.visible = true));
    let melhor = -1, dist = Infinity;
    for (let y = 0; y < PICK; y++) for (let x = 0; x < PICK; x++) {
      const o = (y * PICK + x) * 4, id = this.pickBuf[o] + this.pickBuf[o + 1] * 256 - 1, d = (x - meio) ** 2 + (y - meio) ** 2;
      if (id >= 0 && id < this.atlas.parts.length && d < dist) { dist = d; melhor = id; }
    }
    this.dirty = true;
    return melhor;
  }
  private pickBuf = new Uint8Array(PICK * PICK * 4);

  private resize() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h; this.enquadrar();
    this.renderer.setSize(w, h);
    if (!this.started) { this.started = true; this.setView('tres-quartos', true); }
    this.dirty = true;
  }
  private started = false;

  private animate = () => {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.animate);
    const real = this.clock.getDelta(), dt = Math.min(real, 0.05);
    this.uniforms.uTime.value += dt;
    if (Math.abs(this.focus - this.focusTarget) > 0.001) { this.focus = T.MathUtils.damp(this.focus, this.focusTarget, 9, dt); this.uniforms.uFocus.value = this.focus; this.dirty = true; }
    if (this.camAnim) {
      const a = this.camAnim; a.t = Math.min(1, a.t + dt * 1.6);
      const k = 1 - Math.pow(1 - a.t, 3);
      this.camera.position.lerpVectors(a.from, a.to, k); this.controls.target.lerpVectors(a.tFrom, a.tTo, k);
      if (a.t >= 1) this.camAnim = null;
      this.dirty = true;
    }
    const m = this.margem, am = this.alvoMargem;
    if ((['t', 'r', 'b', 'l'] as const).some((k) => Math.abs(m[k] - am[k]) > 0.5)) {
      for (const k of ['t', 'r', 'b', 'l'] as const) m[k] = Math.abs(m[k] - am[k]) < 1 ? am[k] : T.MathUtils.damp(m[k], am[k], 9, dt);
      this.enquadrar(); this.dirty = true;
    }
    this.controls.update();
    // no modo leve a cor não pulsa: a tela só é redesenhada quando algo muda, o que poupa bateria
    const animated = this.qualidade !== 'leve' && (this.selected.size > 0 || [...this.marks.values()].includes('alvo'));
    if (this.dirty || animated) { this.renderer.render(this.scene, this.camera); this.dirty = false; this.medir(real); } else this.lentos = 0;
  };

  /** se a animação engasgar, desenha com menos pontos */
  private medir(dt: number) {
    if (!this.ready || dt > 0.5) return;
    this.lentos = dt > 0.036 ? this.lentos + 1 : Math.max(0, this.lentos - 2);
    if (this.lentos > 24 && this.pr > 0.75) { this.lentos = 0; this.pr = Math.max(0.75, this.pr * 0.82); this.renderer.setPixelRatio(this.pr); this.renderer.render(this.scene, this.camera); }
  }

  dispose() {
    this.disposed = true; marcarAbrindo(false); this.abort.abort(); cancelAnimationFrame(this.frame); this.observer.disconnect();
    this.controls?.dispose();
    this.scene.traverse((o) => { if (o instanceof T.Mesh) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); } });
    this.stateTex.dispose(); this.selTex.dispose(); this.limbTex.dispose(); this.axTex.dispose(); this.ruido.dispose(); this.pickMat.dispose(); this.pickAlvo.dispose(); this.scene.environment?.dispose();
    this.renderer?.dispose(); this.renderer?.forceContextLoss(); this.renderer?.domElement.remove();
  }
}
