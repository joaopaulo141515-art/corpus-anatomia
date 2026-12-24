// Articulações do corpo humano. O cálculo existe duas vezes: em GLSL (desenho e toque) e em TS (caixas para câmera e etiquetas).
import * as T from 'three';
import type { Part } from './scene';

export const JUNTAS = ['ombro', 'cotovelo', 'punho', 'quadril', 'joelho', 'tornozelo'] as const;
export type Junta = (typeof JUNTAS)[number];
/** Graus de flexão. Um número vale para os dois lados; [esquerdo, direito] separa. Tornozelo positivo = ponta do pé para baixo. */
export type Pose = Record<Junta, [number, number]> & { pescoco: number };
export type PoseParcial = Partial<Record<Junta, number | [number, number]>> & { pescoco?: number };
export const poseZero = (): Pose => ({ ombro: [0, 0], cotovelo: [0, 0], punho: [0, 0], quadril: [0, 0], joelho: [0, 0], tornozelo: [0, 0], pescoco: 0 });

// Pivôs [y, z] e faixa de transição [de, até] em metros (y para cima; x positivo = lado esquerdo do corpo).
const P = {
  ombro: { y: 1.388, z: -0.022, a: 1.31, b: 1.43 },
  cotovelo: { y: 1.115, z: -0.015, a: 1.08, b: 1.15 },
  punho: { y: 0.885, z: 0.012, a: 0.865, b: 0.9 },
  quadril: { y: 0.885, z: -0.012, a: 0.82, b: 0.93 },
  joelho: { y: 0.45, z: -0.012, a: 0.405, b: 0.495 },
  tornozelo: { y: 0.075, z: -0.03, a: 0.05, b: 0.1 },
  pescoco: { y: 1.47, z: -0.035, a: 1.44, b: 1.54 },
} as const;
const D2R = Math.PI / 180;
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const abaixo = (j: keyof typeof P, y: number) => 1 - smooth(P[j].a, P[j].b, y);
const wPescoco = (y: number, z: number) => smooth(P.pescoco.a, P.pescoco.b, y + 0.8 * Math.max(0, Math.min(0.1, z))) * smooth(1.42, 1.45, y);

const CINTURA = /pectoralis major|latissimus|teres m|deltoid|coracobrach|biceps brachii|triceps brachii|subscapularis|supraspinatus|infraspinatus/i;

/** tipo (0 parado, 1 braço, 2 perna, 3 pele, 4 cabeça/pescoço) e três pesos rígidos (−1 = calcular por vértice) */
export function classificar(p: Part): [number, number, number, number] {
  const [[x0, y0, z0], [x1, y1, z1]] = p.bounds;
  if (p.system === 'integumentary') return [y1 - y0 > 1 ? 3 : y0 > 1.45 ? 4 : 3, -1, -1, -1];
  const lado = x0 * x1 > 0, ax1 = Math.max(Math.abs(x0), Math.abs(x1)), cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
  const osso = p.system === 'skeletal';
  const tronco = /scapula|clavicle|\brib\b/i.test(p.name) && osso;
  if (!tronco && y0 > 0.55 && y0 < 1.42 && ((lado && ax1 > 0.17) || CINTURA.test(p.name))) {
    if (!osso) return [1, -1, -1, -1];
    return [1, 1, cy < P.cotovelo.y ? 1 : 0, cy < P.punho.y ? 1 : 0];
  }
  const pelve = /reproductive|urinary|digestive/.test(p.system);
  if (!pelve && y0 < 0.829 && (lado || y1 < 0.829 || /gluteus/i.test(p.name))) {
    if (!osso) return [2, -1, -1, -1];
    if (/patella/i.test(p.name)) return [2, 1, 0.55, 0];
    return [2, cy < P.quadril.y ? 1 : 0, cy < P.joelho.y ? 1 : 0, cy < P.tornozelo.y ? 1 : 0];
  }
  if (y1 > 1.45) { const w = wPescoco(cy, cz); return [4, osso || (y0 > 1.46 && w > 0.9) ? w : -1, -1, -1]; }
  return [0, 0, 0, 0];
}

const f = (n: number) => n.toFixed(4);
const piv = (j: keyof typeof P) => `vec2(${f(P[j].y)}, ${f(P[j].z)})`;
/** GLSL: aplica a pose em posição e normal. Uniforms uBraco/uPerna: [0] = esquerdo, [1] = direito, em radianos. */
export const POSE_GLSL = `
  uniform vec3 uBraco[2]; uniform vec3 uPerna[2]; uniform float uPescoco;
  float abaixo(float a, float b, float y) { return 1.0 - smoothstep(a, b, y); }
  void girar(inout vec3 p, inout vec3 n, vec2 pv, float a) {
    float c = cos(a), s = sin(a); vec2 d = p.yz - pv;
    p.yz = vec2(c * d.x - s * d.y, s * d.x + c * d.y) + pv;
    n.yz = vec2(c * n.y - s * n.z, s * n.y + c * n.z);
  }
  void dobrar(inout vec3 p, inout vec3 n, vec4 cl) {
    float k = cl.x; if (k < 0.5) return;
    vec3 r = p; float ax = abs(r.x); int lado = r.x >= 0.0 ? 0 : 1; float pele = 0.0;
    if (k > 2.5 && k < 3.5) {
      pele = 1.0;
      if (r.y > 1.43 && ax < 0.13) k = 4.0; else if (ax > (r.y < 0.97 ? 0.185 : 0.13) && r.y > 0.6) k = 1.0; else if (r.y < 0.95) k = 2.0; else return;
    }
    if (k < 1.5) {
      vec3 a = uBraco[lado];
      float w3 = cl.w >= 0. ? cl.w : abaixo(${f(P.punho.a)}, ${f(P.punho.b)}, r.y);
      float w2 = cl.z >= 0. ? cl.z : abaixo(${f(P.cotovelo.a)}, ${f(P.cotovelo.b)}, r.y);
      float w1 = cl.y >= 0. ? cl.y : abaixo(${f(P.ombro.a)}, ${f(P.ombro.b)}, r.y) * (pele > .5 ? smoothstep(0.16, 0.19, ax) : smoothstep(0.10, 0.165, ax));
      if (pele > .5 && ax < 0.175) { w2 = 0.; w3 = 0.; }
      girar(p, n, ${piv('punho')}, -a.z * w3); girar(p, n, ${piv('cotovelo')}, -a.y * w2); girar(p, n, ${piv('ombro')}, -a.x * w1);
    } else if (k < 2.5) {
      vec3 a = uPerna[lado];
      float w3 = cl.w >= 0. ? cl.w : abaixo(${f(P.tornozelo.a)}, ${f(P.tornozelo.b)}, r.y);
      float w2 = cl.z >= 0. ? cl.z : abaixo(${f(P.joelho.a)}, ${f(P.joelho.b)}, r.y);
      float w1 = cl.y >= 0. ? cl.y : abaixo(${f(P.quadril.a)}, ${f(P.quadril.b)}, r.y) * (pele > .5 ? smoothstep(0.0, 0.03, ax) : 1.);
      girar(p, n, ${piv('tornozelo')}, a.z * w3); girar(p, n, ${piv('joelho')}, a.y * w2); girar(p, n, ${piv('quadril')}, -a.x * w1);
    } else {
      float w = cl.y >= 0. ? cl.y : smoothstep(${f(P.pescoco.a)}, ${f(P.pescoco.b)}, r.y + 0.8 * clamp(r.z, 0., 0.1)) * smoothstep(1.42, 1.45, r.y);
      girar(p, n, ${piv('pescoco')}, uPescoco * w);
    }
  }`;

export class Articulacoes {
  pose = poseZero();
  readonly uniforms = {
    uBraco: { value: [new T.Vector3(), new T.Vector3()] }, uPerna: { value: [new T.Vector3(), new T.Vector3()] }, uPescoco: { value: 0 },
  };
  set(p: PoseParcial) {
    for (const j of JUNTAS) { const v = p[j]; if (v !== undefined) this.pose[j] = typeof v === 'number' ? [v, v] : [v[0], v[1]]; }
    if (p.pescoco !== undefined) this.pose.pescoco = p.pescoco;
    const q = this.pose;
    for (const s of [0, 1] as const) {
      this.uniforms.uBraco.value[s].set(q.ombro[s], q.cotovelo[s], q.punho[s]).multiplyScalar(D2R);
      this.uniforms.uPerna.value[s].set(q.quadril[s], q.joelho[s], q.tornozelo[s]).multiplyScalar(D2R);
    }
    this.uniforms.uPescoco.value = q.pescoco * D2R;
  }
  get parada() { return !this.pose.pescoco && JUNTAS.every((j) => !this.pose[j][0] && !this.pose[j][1]); }
  /** caixa aproximada de uma estrutura depois de dobrada */
  caixa(b: T.Box3, cl: [number, number, number, number]): T.Box3 {
    if (this.parada || cl[0] === 0 || cl[0] === 3) return b;
    const out = new T.Box3(), v = new T.Vector3();
    for (let i = 0; i < 27; i++) {
      v.set(T.MathUtils.lerp(b.min.x, b.max.x, (i % 3) / 2), T.MathUtils.lerp(b.min.y, b.max.y, (Math.floor(i / 3) % 3) / 2), T.MathUtils.lerp(b.min.z, b.max.z, Math.floor(i / 9) / 2));
      out.expandByPoint(this.ponto(v, cl));
    }
    return out;
  }
  private ponto(p: T.Vector3, cl: [number, number, number, number]) {
    const y0 = p.y, z0 = p.z, s = p.x >= 0 ? 0 : 1, q = this.pose;
    const g = (j: keyof typeof P, ang: number) => { const a = ang * D2R, c = Math.cos(a), n = Math.sin(a), dy = p.y - P[j].y, dz = p.z - P[j].z; p.y = c * dy - n * dz + P[j].y; p.z = n * dy + c * dz + P[j].z; };
    const w = (i: 1 | 2 | 3, j: keyof typeof P) => (cl[i] >= 0 ? cl[i] : abaixo(j, y0));
    if (cl[0] === 1) { g('punho', -q.punho[s] * w(3, 'punho')); g('cotovelo', -q.cotovelo[s] * w(2, 'cotovelo')); g('ombro', -q.ombro[s] * (cl[1] >= 0 ? cl[1] : abaixo('ombro', y0) * smooth(0.1, 0.165, Math.abs(p.x)))); }
    else if (cl[0] === 2) { g('tornozelo', q.tornozelo[s] * w(3, 'tornozelo')); g('joelho', q.joelho[s] * w(2, 'joelho')); g('quadril', -q.quadril[s] * w(1, 'quadril')); }
    else if (cl[0] === 4) g('pescoco', q.pescoco * (cl[1] >= 0 ? cl[1] : wPescoco(y0, z0)));
    return p;
  }
}
