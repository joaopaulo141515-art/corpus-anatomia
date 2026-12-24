// Converte o atlas original (BodyParts3D via human-atlas: atlas.json + body-N.bin.gz) para o formato do app.
//   node scripts/modelos/humano.mjs <pasta com atlas.json original e body-*.bin.gz> public/models
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import { gravar } from './pacote.mjs';
const [, , origem, saida] = process.argv;
const a = JSON.parse(fs.readFileSync(path.join(origem, 'atlas.json')));
const blocos = a.chunks.map((c) => { const b = zlib.gunzipSync(fs.readFileSync(path.join(origem, path.basename(c.url)))); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); });
const partes = a.parts.map((p) => {
  const b = blocos[p.chunk];
  return { id: p.id, name: p.name, pt: p.pt, system: p.system, pos: new Float32Array(b, p.positions, p.vertexCount * 3), nor: Float32Array.from(new Int16Array(b, p.normals, p.vertexCount * 3), (x) => x / 32767), idx: new Uint32Array(b, p.indices, p.indexCount) };
});
gravar(saida, 'humano', partes, { versao: a.version, especie: 'humano' });
