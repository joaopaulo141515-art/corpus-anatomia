import type { Atlas, Especie, Part } from '../atlas/scene';
import type { SystemId } from './systems';
import { norm } from '../ui';

export type Animal = Exclude<Especie, 'humano'>;
export interface InfoEspecie { id: Animal; nome: string; artigo: string; cientifico: string; destaque: string; dica: string }
export const ANIMAIS: InfoEspecie[] = [
  { id: 'cachorro', nome: 'Cachorro', artigo: 'do cachorro', cientifico: 'Canis lupus familiaris', destaque: 'Apoia só os dedos no chão (digitígrado)', dica: 'Procure o osso peniano e a clavícula: um existe, a outra quase sumiu.' },
  { id: 'gato', nome: 'Gato', artigo: 'do gato', cientifico: 'Felis catus', destaque: 'Clavícula solta e coluna muito flexível', dica: 'A clavícula do gato flutua entre os músculos e não encosta em nenhum osso.' },
  { id: 'cavalo', nome: 'Cavalo', artigo: 'do cavalo', cientifico: 'Equus caballus', destaque: 'Anda sobre um único dedo (ungulígrado)', dica: 'Abra os órgãos e veja o ceco: é nele que o cavalo fermenta o capim.' },
  { id: 'vaca', nome: 'Vaca', artigo: 'da vaca', cientifico: 'Bos taurus', destaque: 'Estômago dividido em quatro câmaras', dica: 'Rúmen, retículo, omaso e abomaso: só o último é o estômago "de verdade", com ácido.' },
];
export const infoAnimal = (id: string) => ANIMAIS.find((a) => a.id === id);

export interface FichaAnimal { t: string; r?: string; g?: string; k?: string[]; o?: string; i?: string; a?: string; n?: string; c?: string; rev?: string; d?: string[] }
export interface Fichas { fichas: Record<string, FichaAnimal>; doencas: Record<string, { t: string; r: string }> }

const SUB: Record<string, string> = {
  cranial: 'parte cranial', caudal: 'parte caudal', cleidobrachialis: 'cleidobraquial', cleidocephalicus: 'cleidocefálico',
  brainstem: 'tronco encefálico', cerebellum: 'cerebelo', cerebrum: 'cérebro', distal: 'distal', proximal: 'proximal',
  acromial: 'parte acromial', scapular: 'parte escapular', lateral: 'cabeça lateral', medial: 'cabeça medial', long: 'cabeça longa',
  pelvic: 'membro pélvico', thoracic: 'membro torácico', profundus: 'profundo', superficiales: 'superficiais',
  'rectus-femoris': 'reto femoral', 'vastus-intermedius': 'vasto intermédio', 'vastus-lateralis': 'vasto lateral', 'vastus-medialis': 'vasto medial',
  xiphoid: 'processo xifoide', cervical: 'parte cervical', arch: 'arco costal',
};
const nomeSub = (p: Part): string => {
  const s = p.sub ?? '';
  if (!s) return '';
  if (p.slug === 'trapezius' && s === 'thoracic') return 'parte torácica';
  if (p.slug === 'ribs' && /^\d+$/.test(s)) return `${s}ª`;
  const v = /^(cd|c|t|l)(\d+)$/.exec(s); if (v) return v[0].toUpperCase();
  const e = /^s(\d+)$/.exec(s); if (e) return `estérnebra ${e[1]}`;
  return SUB[s] ?? s;
};
export async function carregarFichas(atlas: Atlas): Promise<Fichas> {
  const r = await fetch(`${import.meta.env.BASE_URL}models/${atlas.especie}/fichas.json`);
  if (!r.ok) throw new Error('As fichas deste animal não carregaram.');
  const f = (await r.json()) as Fichas;
  for (const p of atlas.parts) {
    const sub = nomeSub(p), t = f.fichas[p.slug!]?.t ?? p.name;
    const base = p.slug === 'ribs' && /^\d/.test(sub) ? `${sub} costela` : sub ? `${t}: ${sub}` : t;
    p.pt = base + (p.lado === 'E' ? ' (lado esquerdo)' : p.lado === 'D' ? ' (lado direito)' : '');
  }
  return f;
}

export const VISIVEL_ANIMAL: SystemId[] = ['skeletal', 'muscular', 'anexos', 'sensory'];
export const FIDELIDADE: Record<string, string> = { scan: 'Malha de escaneamento real', modeled: 'Modelado à mão a partir de referências', illustrative: 'Forma esquemática: mostra posição e ligações, não o contorno exato' };

/** estrutura do animal → trecho do nome (em inglês) da estrutura equivalente no corpo humano */
const IGUAL: Record<string, string> = {
  skull: 'frontal bone', mandible: 'mandible', 'os-coxae': 'left hip bone', sacrum: 'sacrum', atlas: 'atlas', axis: 'axis', femur: 'left femur', tibia: 'left tibia', fibula: 'left fibula', patella: 'left patella',
  humerus: 'left humerus', radius: 'left radius', ulna: 'left ulna', scapula: 'left scapula', clavicle: 'left clavicle', manubrium: 'manubrium', tarsus: 'left calcaneus', carpus: 'left scaphoid', metacarpus: 'left third metacarpal bone', metatarsus: 'left third metatarsal bone', ribs: 'left fifth rib', 'vertebra-c7': 'seventh cervical vertebra', 'vertebra-l1': 'first lumbar vertebra',
  'gluteus-superficialis': 'left gluteus maximus', 'gluteus-medius': 'left gluteus medius', 'gluteus-profundus': 'left gluteus minimus', 'tibialis-cranialis': 'left tibialis anterior', 'serratus-ventralis': 'left serratus anterior', 'extensor-digitorum-communis': 'left extensor digitorum',
  'latissimus-dorsi': 'left latissimus dorsi', 'biceps-brachii': 'long head of left biceps brachii', 'biceps-femoris': 'long head of left biceps femoris', 'triceps-brachii': 'long head of left triceps brachii', brachialis: 'left brachialis', brachioradialis: 'left brachioradialis', deltoideus: 'acromial part of left deltoid', pectorales: 'sternocostal part of left pectoralis major', trapezius: 'transverse part of left trapezius',
  'quadriceps-femoris': 'left rectus femoris', sartorius: 'left sartorius', gracilis: 'left gracilis', semitendinosus: 'left semitendinosus', semimembranosus: 'left semimembranosus', gastrocnemius: 'medial head of left gastrocnemius', soleus: 'left soleus', popliteus: 'left popliteus', pectineus: 'left pectineus', adductor: 'left adductor magnus', iliopsoas: 'left psoas major', 'tensor-fasciae-latae': 'left tensor fasciae latae',
  supraspinatus: 'left supraspinatus', infraspinatus: 'left infraspinatus', 'teres-major': 'left teres major', rhomboideus: 'left rhomboid major', anconeus: 'left anconeus', masseter: 'left masseter', temporalis: 'left temporalis', 'rectus-abdominis': 'left rectus abdominis', 'obliquus-externus-abdominis': 'left external oblique', diaphragm: 'diaphragm',
  stomach: 'stomach', liver: 'liver', spleen: 'spleen', pancreas: 'pancreas', kidneys: 'left kidney', 'urinary-bladder': 'urinary bladder', esophagus: 'esophagus', trachea: 'trachea', prostate: 'prostate', thyroid: 'thyroid gland', cecum: 'cecum', aorta: 'ascending aorta', lungs: 'left lung', heart: 'wall of left ventricle',
};
export const temEquivalente = (slug = '') => slug in IGUAL;
export function equivalente(humano: Atlas, slug: string): Part | undefined {
  const q = norm(IGUAL[slug] ?? ''); if (!q) return;
  const n = humano.parts.map((p) => [p, norm(p.name)] as const);
  return (n.find(([, x]) => x === q) ?? n.filter(([, x]) => x.includes(q)).sort((a, b) => a[1].length - b[1].length)[0] ?? n.find(([, x]) => x.includes(q.replace(/^(left|.* of left) /, 'left '))))?.[0];
}
