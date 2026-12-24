// Formato dos modelos do app: 1 arquivo por sistema e por qualidade.
// posição uint16 (x, y, z, índice da estrutura) + normal int8 + índices, comprimidos com meshoptimizer e gzip.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
await MeshoptEncoder.ready; await MeshoptSimplifier.ready;

/** Erro máximo permitido em cada qualidade, em fração do tamanho do modelo (0,001 = 1,7 mm num adulto). */
export const QUALIDADES = { leve: 0.0007, media: 0.0002, alta: 0 };

/** Junta vértices na mesma posição e recalcula a normal média: deixa a malha contínua para simplificar. */
function soldar(pos, idx) {
  const mapa = new Map(), remap = new Uint32Array(pos.length / 3), out = [];
  for (let i = 0; i < remap.length; i++) {
    const k = `${Math.round(pos[i * 3] * 2e4)},${Math.round(pos[i * 3 + 1] * 2e4)},${Math.round(pos[i * 3 + 2] * 2e4)}`;
    let j = mapa.get(k);
    if (j === undefined) { j = out.length / 3; mapa.set(k, j); out.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); }
    remap[i] = j;
  }
  const ind = [];
  for (let t = 0; t < idx.length; t += 3) {
    const a = remap[idx[t]], b = remap[idx[t + 1]], c = remap[idx[t + 2]];
    if (a !== b && b !== c && a !== c) ind.push(a, b, c);
  }
  return { pos: Float32Array.from(out), idx: Uint32Array.from(ind) };
}
function normais(pos, idx) {
  const n = new Float32Array(pos.length);
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3];
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const o of [a, b, c]) { n[o] += x; n[o + 1] += y; n[o + 2] += z; }
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
function compactar(pos, nor, idx) {
  const mapa = new Int32Array(pos.length / 3).fill(-1); let k = 0; const p = [], n = [];
  const ind = idx.map((i) => { if (mapa[i] < 0) { mapa[i] = k++; p.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); n.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); } return mapa[i]; });
  return { pos: p, nor: n, idx: ind };
}

/**
 * partes: [{ system, pos: Float32Array, nor: Float32Array, idx: Uint32Array, ...metadados }]
 * Grava <saida>/<nome>/atlas.json e os .bin.gz.
 */
export function gravar(saida, nome, partes, extra = {}) {
  const dir = path.join(saida, nome); fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) if (f.endsWith('.bin.gz')) fs.rmSync(path.join(dir, f)); // fichas.json fica
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  const meta = partes.map((p) => {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (let i = 0; i < p.pos.length; i++) { const e = i % 3; a[e] = Math.min(a[e], p.pos[i]); b[e] = Math.max(b[e], p.pos[i]); }
    for (let e = 0; e < 3; e++) { min[e] = Math.min(min[e], a[e]); max[e] = Math.max(max[e], b[e]); }
    const { pos, nor, idx, ...m } = p; return { ...m, bounds: [a, b].map((v) => v.map((x) => +x.toFixed(4))) };
  });
  const tam = Math.max(...max.map((m, e) => m - min[e])), q = tam / 65535;
  const arquivos = {}, triangulos = {};
  const soldadas = partes.map((p) => { const s = soldar(p.pos, p.idx); return { ...s, nor: normais(s.pos, s.idx) }; });
  for (const [qual, err] of Object.entries(QUALIDADES)) {
    arquivos[qual] = {}; triangulos[qual] = 0;
    const porSis = new Map();
    partes.forEach((p, i) => {
      const s = soldadas[i]; let idx = s.idx, m;
      if (err) {
        const alvo = Math.min(idx.length, 3 * 24);
        idx = MeshoptSimplifier.simplify(s.idx, s.pos, 3, alvo, err * tam, ['ErrorAbsolute'])[0];
        m = compactar(s.pos, s.nor, Array.from(idx.length ? idx : s.idx));
      } else m = compactar(p.pos, p.nor, Array.from(p.idx));
      let g = porSis.get(p.system); if (!g) porSis.set(p.system, (g = { pos: [], nor: [], part: [], idx: [] }));
      const base = g.part.length;
      for (const x of m.pos) g.pos.push(x); for (const x of m.nor) g.nor.push(x); for (const x of m.idx) g.idx.push(x + base);
      for (let v = 0; v < m.pos.length / 3; v++) g.part.push(i);
      triangulos[qual] += m.idx.length / 3;
    });
    for (const [sis, g] of porSis) {
      const idx = Uint32Array.from(g.idx);
      const [remap, nv] = MeshoptEncoder.reorderMesh(idx, true, true); // também troca os índices em idx
      const P = new Uint16Array(nv * 4), N = new Int8Array(nv * 4);
      for (let v = 0; v < g.part.length; v++) {
        const d = remap[v]; if (d === 0xffffffff) continue;
        for (let e = 0; e < 3; e++) { P[d * 4 + e] = Math.round((g.pos[v * 3 + e] - min[e]) / q); N[d * 4 + e] = Math.round(g.nor[v * 3 + e] * 127); }
        P[d * 4 + 3] = g.part[v];
      }
      const bytes = (t) => new Uint8Array(t.buffer);
      const ev = MeshoptEncoder.encodeVertexBufferLevel(bytes(P), nv, 8, 2, 0), en = MeshoptEncoder.encodeVertexBufferLevel(bytes(N), nv, 4, 2, 0);
      const ei = MeshoptEncoder.encodeIndexBuffer(bytes(idx), idx.length, 4);
      const gz = zlib.gzipSync(Buffer.concat([ev, en, ei]), { level: 9 });
      const arq = `${sis}-${qual}.bin.gz`; fs.writeFileSync(path.join(dir, arq), gz);
      arquivos[qual][sis] = { url: `models/${nome}/${arq}`, v: nv, i: idx.length, p: [ev.length, en.length, ei.length], kb: Math.round(gz.length / 1024) };
    }
  }
  fs.writeFileSync(path.join(dir, 'atlas.json'), JSON.stringify({ ...extra, quant: { min, passo: q }, triangulos, arquivos, parts: meta }));
  console.log(nome, partes.length, 'estruturas', triangulos, Object.fromEntries(Object.entries(arquivos).map(([k, v]) => [k, Object.values(v).reduce((s, x) => s + x.kb, 0) + ' KB'])));
}
