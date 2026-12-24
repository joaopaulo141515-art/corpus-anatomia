// Converte os modelos do Vet Atlas (github.com/Ketbome/vet-atlas) para o formato do app.
//   node scripts/modelos/animais.mjs <clone do vet-atlas> public/models
import fs from 'node:fs'; import path from 'node:path';
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { gravar } from './pacote.mjs';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const [, , R, saida] = process.argv;
const TAM = 1.6; // todos os bichos cabem no mesmo palco; a altura real vai em "real"
const NC = { dog: ['tibia', 'fibula', 'radius', 'atlas', 'carpus', 'metacarpus', 'phalanges-thoracic'] }; // fontes CC BY-NC
const sistema = (s, reg, slug) => {
  if (s === 'skeletal' || s === 'muscular') return s;
  if (s === 'integumentary') return slug === 'skin' || slug === 'udder' ? 'integumentary' : slug === 'eyes' ? 'sensory' : 'anexos';
  if (slug === 'heart') return 'cardiac'; if (/venae|veins/.test(slug)) return 'venous';
  if (reg === 'cardiovascular') return 'arterial'; if (reg === 'nervous') return 'nervous'; if (reg === 'respiratory') return 'respiratory';
  if (reg === 'digestive') return slug === 'pancreas' ? 'endocrine' : 'digestive'; if (reg === 'urinary') return 'urinary'; if (reg === 'genital') return 'reproductive';
  return slug === 'spleen' ? 'lymphatic' : 'endocrine';
};
for (const [sp, pt] of [['dog', 'cachorro'], ['cat', 'gato'], ['horse', 'cavalo'], ['cow', 'vaca']]) {
  const dirS = path.join(R, 'content/species', sp, 'structures'), porMalha = new Map();
  for (const d of fs.readdirSync(dirS)) { const m = JSON.parse(fs.readFileSync(path.join(dirS, d, 'meta.json'))); (m.meshes ?? []).forEach((x) => porMalha.set(x.replaceAll('.', '_'), [m, x, d])); }
  const partes = []; const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const s of ['skeletal', 'muscular', 'visceral', 'integumentary']) {
    const doc = await io.read(path.join(R, 'public/models', sp, s + '.glb'));
    doc.getRoot().listScenes()[0].traverse((n) => {
      const me = n.getMesh(); if (!me) return;
      const [m, x, slug] = porMalha.get(n.getName()); const M = n.getWorldMatrix();
      const pos = [], nor = [], idx = [];
      for (const pr of me.listPrimitives()) {
        const base = pos.length / 3, P = pr.getAttribute('POSITION'), N = pr.getAttribute('NORMAL'), e = [0, 0, 0];
        for (let i = 0; i < P.getCount(); i++) {
          P.getElement(i, e); // gira 180° para olhar para +z, como o corpo humano do app
          const v = [M[0] * e[0] + M[4] * e[1] + M[8] * e[2] + M[12], M[1] * e[0] + M[5] * e[1] + M[9] * e[2] + M[13], M[2] * e[0] + M[6] * e[1] + M[10] * e[2] + M[14]];
          pos.push(-v[0], v[1], -v[2]);
          if (N) { N.getElement(i, e); const w = [M[0] * e[0] + M[4] * e[1] + M[8] * e[2], M[1] * e[0] + M[5] * e[1] + M[9] * e[2], M[2] * e[0] + M[6] * e[1] + M[10] * e[2]], l = Math.hypot(...w) || 1; nor.push(-w[0] / l, w[1] / l, -w[2] / l); } else nor.push(0, 1, 0);
        }
        for (const i of pr.getIndices().getArray()) idx.push(i + base);
      }
      for (let i = 0; i < pos.length; i++) { mn[i % 3] = Math.min(mn[i % 3], pos[i]); mx[i % 3] = Math.max(mx[i % 3], pos[i]); }
      const lado = /\.L$/.test(x) ? 'E' : /\.R$/.test(x) ? 'D' : ''; const sub = x.split('.').slice(3).filter((k) => k !== 'L' && k !== 'R').join('.');
      partes.push({ id: x.split('.').slice(1).join('.'), slug, sub, lado, name: m.nav, system: sistema(s, m.region, slug), fid: m.fidelity, ...(NC[sp]?.includes(slug) ? { nc: 1 } : {}), pos, nor, idx });
    });
  }
  const k = TAM / Math.max(...mx.map((v, i) => v - mn[i])), cx = (mn[0] + mx[0]) / 2, cz = (mn[2] + mx[2]) / 2;
  for (const p of partes) { for (let i = 0; i < p.pos.length; i += 3) { p.pos[i] = (p.pos[i] - cx) * k; p.pos[i + 1] = (p.pos[i + 1] - mn[1]) * k; p.pos[i + 2] = (p.pos[i + 2] - cz) * k; } p.pos = Float32Array.from(p.pos); p.nor = Float32Array.from(p.nor); p.idx = Uint32Array.from(p.idx); }
  gravar(saida, pt, partes, { versao: 'Vet Atlas', especie: pt, real: { altura: +(mx[1] - mn[1]).toFixed(2), comprimento: +(mx[2] - mn[2]).toFixed(2) } });
}
