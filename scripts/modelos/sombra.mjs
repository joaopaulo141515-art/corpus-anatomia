// "Assa" detalhes dentro dos modelos prontos, sem custo na hora de mostrar:
//  1. sombra de contato (oclusão ambiente) em cada vértice, no 4º byte da normal;
//  2. tendão: trecho em que um músculo comprido fica bem mais fino que o ventre, nos 4 bits altos do índice da estrutura;
//  3. eixo principal dos músculos compridos (parts[].ax), usado para desenhar as fibras.
//   node scripts/modelos/sombra.mjs public/models [especie|todas] [qualidade]      (pode rodar de novo sobre arquivos já assados)
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import os from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import * as T from 'three'; import { MeshBVH } from 'three-mesh-bvh';
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const RAIOS = { leve: 64, media: 40, alta: 28 }, ALCANCE = 0.055;

function ler(raiz, a) {
  const b = zlib.gunzipSync(fs.readFileSync(path.join(raiz, a.url.replace(/^models\//, '')))), [x, y, z] = a.p;
  const P = new Uint8Array(a.v * 8), N = new Uint8Array(a.v * 4), I = new Uint8Array(a.i * 4);
  MeshoptDecoder.decodeVertexBuffer(P, a.v, 8, b.subarray(0, x)); MeshoptDecoder.decodeVertexBuffer(N, a.v, 4, b.subarray(x, x + y)); MeshoptDecoder.decodeIndexBuffer(I, a.i, 4, b.subarray(x + y, x + y + z));
  const p = new Uint16Array(P.buffer); for (let v = 0; v < a.v; v++) p[v * 4 + 3] &= 4095;
  return { P: p, N: new Int8Array(N.buffer), I: new Uint32Array(I.buffer) };
}
const malha = (pos, idx) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(idx, 1)); return new MeshBVH(g, { targetLeafSize: 6 }); };
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** eixo de maior variação e quanto o segundo eixo pesa (0 = fuso, 1 = placa) */
function eixo(pos, vs) {
  const c = [0, 0, 0]; for (const v of vs) for (let e = 0; e < 3; e++) c[e] += pos[v * 3 + e] / vs.length;
  const M = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const v of vs) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[i * 3 + j] += (pos[v * 3 + i] - c[i]) * (pos[v * 3 + j] - c[j]);
  const potencia = (m) => { let x = [0.5, 0.7, 0.4], l = 0; for (let k = 0; k < 80; k++) { const y = [0, 1, 2].map((i) => m[i * 3] * x[0] + m[i * 3 + 1] * x[1] + m[i * 3 + 2] * x[2]); l = Math.hypot(...y) || 1e-12; x = y.map((q) => q / l); } return [x, l]; };
  const [a, l1] = potencia(M), [, l2] = potencia(M.map((m, k) => m - l1 * a[(k / 3) | 0] * a[k % 3]));
  return { c, a, chato: Math.sqrt(l2 / l1) };
}
function tendoes(m, pos, semTendao) {
  const nv = m.P.length / 4, porParte = new Map(), tris = new Map();
  for (let v = 0; v < nv; v++) { const i = m.P[v * 4 + 3]; (porParte.get(i) ?? porParte.set(i, []).get(i)).push(v); }
  for (let t = 0; t < m.I.length; t += 3) { const i = m.P[m.I[t] * 4 + 3]; (tris.get(i) ?? tris.set(i, []).get(i)).push(m.I[t], m.I[t + 1], m.I[t + 2]); }
  const eixos = {}, nivel = new Uint8Array(nv), raio = new T.Ray(), F = 36;
  for (const [i, vs] of porParte) {
    if (vs.length < 40 || !tris.has(i)) continue;
    const e = eixo(pos, vs); if (e.chato > 0.38) continue; // músculo em placa ou leque: a fibra não segue o eixo
    eixos[i] = e.a.map((x) => +x.toFixed(3));
    const bvh = malha(pos, Uint32Array.from(tris.get(i))), t = vs.map((v) => (pos[v * 3] - e.c[0]) * e.a[0] + (pos[v * 3 + 1] - e.c[1]) * e.a[1] + (pos[v * 3 + 2] - e.c[2]) * e.a[2]);
    const t0 = t.reduce((a, b) => Math.min(a, b)), t1 = t.reduce((a, b) => Math.max(a, b)), fatias = Array.from({ length: F }, () => []), pular = Math.max(1, Math.floor(vs.length / 2500));
    if (t1 - t0 < 0.05) continue;
    for (let k = 0; k < vs.length; k += pular) {
      const v = vs[k], n = [m.N[v * 4], m.N[v * 4 + 1], m.N[v * 4 + 2]], l = Math.hypot(...n) || 1;
      raio.direction.set(-n[0] / l, -n[1] / l, -n[2] / l); raio.origin.set(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]).addScaledVector(raio.direction, 2e-4);
      const h = bvh.raycastFirst(raio, T.DoubleSide); if (h) fatias[Math.min(F - 1, Math.floor(((t[k] - t0) / (t1 - t0)) * F))].push(h.distance);
    }
    let esp = fatias.map((f) => (f.length ? f.sort((a, b) => a - b)[f.length >> 1] : NaN));
    esp = esp.map((x, k) => { const viz = [esp[k - 1], x, esp[k + 1]].filter((q) => q === q); return viz.length ? viz.reduce((a, b) => a + b) / viz.length : NaN; });
    for (let k = 1; k < F; k++) if (esp[k] !== esp[k]) esp[k] = esp[k - 1]; for (let k = F - 2; k >= 0; k--) if (esp[k] !== esp[k]) esp[k] = esp[k + 1]; // fatia sem amostra copia a vizinha
    const ventre = [...esp].sort((a, b) => b - a)[3]; if (ventre < 0.0065 || semTendao.includes(i)) continue;
    const ten = esp.map((x) => 1 - suave(0.24, 0.5, x / ventre));
    // só conta como tendão o trecho ligado a uma ponta
    let a = 0; while (a < F && ten[a] > 0.15) a++; let b = F - 1; while (b >= 0 && ten[b] > 0.15) b--;
    if (b - a < F * 0.2) continue;
    for (let k = a; k <= b; k++) ten[k] = 0;
    if (a < 2) for (let k = 0; k < a; k++) ten[k] = 0; if (b > F - 3) for (let k = b + 1; k < F; k++) ten[k] = 0; // ponta fina de 1 fatia é só o fim da malha
    vs.forEach((v, k) => { const x = ((t[k] - t0) / (t1 - t0)) * F - 0.5, j = Math.floor(x), f = x - j, q = (u) => ten[Math.max(0, Math.min(F - 1, u))]; nivel[v] = Math.round((q(j) * (1 - f) + q(j + 1) * f) * 15); });
  }
  return { eixos, nivel };
}
function assar({ raiz, sis, qual, arq, quant, semTendao }) {
  const m = ler(raiz, arq), nv = arq.v, pos = new Float32Array(nv * 3);
  for (let i = 0; i < nv * 3; i++) pos[i] = quant.min[i % 3] + m.P[((i / 3) | 0) * 4 + (i % 3)] * quant.passo;
  const ten = sis === 'muscular' ? tendoes(m, pos, semTendao) : null;
  const n = RAIOS[qual], dirs = [];
  for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, f = k * 2.39996323, r = Math.sqrt(u); dirs.push([r * Math.cos(f), r * Math.sin(f), Math.sqrt(1 - u)]); }
  const bvh = malha(pos, Uint32Array.from(m.I)), raio = new T.Ray(), ao = new Float32Array(nv);
  for (let v = 0; v < nv; v++) {
    let nx = m.N[v * 4], ny = m.N[v * 4 + 1], nz = m.N[v * 4 + 2]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const s = nz >= 0 ? 1 : -1, a = -1 / (s + nz), b = nx * ny * a, tx = [1 + s * nx * nx * a, s * b, -s * nx], ty = [b, s + ny * ny * a, -ny];
    const giro = (((v * 2654435761) >>> 0) / 4294967296) * 6.2832, cg = Math.cos(giro), sg = Math.sin(giro); let luz = 0;
    raio.origin.set(pos[v * 3] + nx * 6e-4, pos[v * 3 + 1] + ny * 6e-4, pos[v * 3 + 2] + nz * 6e-4);
    for (const [p, q, z] of dirs) {
      const x = p * cg - q * sg, y = p * sg + q * cg;
      raio.direction.set(tx[0] * x + ty[0] * y + nx * z, tx[1] * x + ty[1] * y + ny * z, tx[2] * x + ty[2] * y + nz * z);
      const h = bvh.raycastFirst(raio, T.DoubleSide, 0, ALCANCE); luz += h ? Math.sqrt(h.distance / ALCANCE) : 1;
    }
    ao[v] = luz / n;
  }
  // tira o granulado: média com os vizinhos
  const soma = Float32Array.from(ao, (x) => x * 3), peso = new Float32Array(nv).fill(3);
  for (let t = 0; t < m.I.length; t += 3) for (let e = 0; e < 3; e++) { const a = m.I[t + e], b = m.I[t + ((e + 1) % 3)]; soma[a] += ao[b]; peso[a]++; soma[b] += ao[a]; peso[b]++; }
  for (let v = 0; v < nv; v++) { m.N[v * 4 + 3] = Math.round((soma[v] / peso[v]) * 31) * 4; if (ten) m.P[v * 4 + 3] |= ten.nivel[v] << 12; }
  const by = (t) => new Uint8Array(t.buffer, t.byteOffset, t.byteLength);
  const ev = MeshoptEncoder.encodeVertexBufferLevel(by(m.P), nv, 8, 2, 0), en = MeshoptEncoder.encodeVertexBufferLevel(by(m.N), nv, 4, 2, 0), ei = MeshoptEncoder.encodeIndexBuffer(by(m.I), m.I.length, 4);
  const gz = zlib.gzipSync(Buffer.concat([ev, en, ei]), { level: 9 }); fs.writeFileSync(path.join(raiz, arq.url.replace(/^models\//, '')), gz);
  return { sis, qual, arq: { ...arq, p: [ev.length, en.length, ei.length], kb: Math.round(gz.length / 1024) }, eixos: ten?.eixos };
}
if (!isMainThread) parentPort.on('message', (t) => parentPort.postMessage(assar(t)));
else {
  const raiz = process.argv[2], especies = process.argv[3] && process.argv[3] !== 'todas' ? [process.argv[3]] : fs.readdirSync(raiz).filter((d) => fs.existsSync(path.join(raiz, d, 'atlas.json')));
  const atl = Object.fromEntries(especies.map((e) => [e, JSON.parse(fs.readFileSync(path.join(raiz, e, 'atlas.json')))]));
  const fila = especies.flatMap((e) => Object.entries(atl[e].arquivos).filter(([q]) => !process.argv[4] || q === process.argv[4]).flatMap(([qual, s]) => Object.entries(s).map(([sis, arq]) => ({ raiz, especie: e, sis, qual, arq, /* fitas finas por inteiro, não tendões */ quant: atl[e].quant, semTendao: atl[e].parts.flatMap((p, i) => (/sartori|gracil/i.test(p.name) ? [i] : [])) })))).sort((a, b) => b.arq.v - a.arq.v);
  const ini = Date.now();
  await Promise.all(Array.from({ length: Math.min(os.availableParallelism(), fila.length) }, () => new Promise((ok, erro) => {
    const w = new Worker(new URL(import.meta.url)); let atual;
    const prox = () => { atual = fila.shift(); if (atual) w.postMessage(atual); else { w.terminate(); ok(); } };
    w.on('message', (r) => { const a = atl[atual.especie]; a.arquivos[r.qual][r.sis] = r.arq; if (r.eixos && (r.qual === 'media' || process.argv[4]) && r.qual !== 'leve') a.parts.forEach((p, i) => { if (p.system === 'muscular') { delete p.ax; if (r.eixos[i]) p.ax = r.eixos[i]; } }); prox(); });
    w.on('error', erro); prox();
  })));
  for (const e of especies) { fs.writeFileSync(path.join(raiz, e, 'atlas.json'), JSON.stringify({ ...atl[e], sombra: 1 })); console.log(e, Object.entries(atl[e].arquivos).map(([q, s]) => `${q} ${Object.values(s).reduce((t, x) => t + x.kb, 0)} KB`).join(', '), atl[e].parts.filter((p) => p.ax).length, 'músculos com fibra'); }
  console.log(((Date.now() - ini) / 1000).toFixed(0) + 's');
}
