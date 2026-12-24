export type SystemId =
  | 'skeletal' | 'muscular' | 'arterial' | 'venous' | 'nervous' | 'digestive' | 'respiratory' | 'urinary'
  | 'reproductive' | 'lymphatic' | 'endocrine' | 'integumentary' | 'connective' | 'sensory' | 'cardiac' | 'anexos';

export interface SystemInfo { id: SystemId; nome: string; cor: string; grupo: 'Locomotor' | 'Circulação' | 'Órgãos' | 'Controle'; descricao: string }

export const SYSTEMS: SystemInfo[] = [
  { id: 'skeletal', nome: 'Esquelético', cor: '#e6dcc0', grupo: 'Locomotor', descricao: 'Os ossos formam a estrutura de sustentação do corpo, protegem órgãos e servem de alavanca para os músculos. A medula óssea produz as células do sangue.' },
  { id: 'muscular', nome: 'Muscular', cor: '#b5574b', grupo: 'Locomotor', descricao: 'Os músculos esqueléticos movem as articulações puxando seus pontos de inserção. Também estabilizam a postura e produzem calor.' },
  { id: 'connective', nome: 'Ligamentos e tendões', cor: '#b9cfc6', grupo: 'Locomotor', descricao: 'Cartilagens, ligamentos, tendões e membranas unem e estabilizam as estruturas e distribuem as cargas mecânicas.' },
  { id: 'cardiac', nome: 'Coração', cor: '#c4645b', grupo: 'Circulação', descricao: 'Bomba muscular de quatro câmaras. As valvas garantem que o sangue siga sempre em frente, pelas circulações pulmonar e sistêmica.' },
  { id: 'arterial', nome: 'Artérias', cor: '#d0493c', grupo: 'Circulação', descricao: 'As artérias levam o sangue do coração para os tecidos. Na circulação pulmonar, levam o sangue pobre em oxigênio até os pulmões.' },
  { id: 'venous', nome: 'Veias', cor: '#5a86ad', grupo: 'Circulação', descricao: 'As veias trazem o sangue de volta ao coração. Há redes superficiais e profundas; as veias pulmonares trazem o sangue oxigenado dos pulmões.' },
  { id: 'lymphatic', nome: 'Linfático', cor: '#8fae83', grupo: 'Circulação', descricao: 'Baço e timo participam da defesa do organismo. Os vasos linfáticos devolvem à circulação o líquido que sai dos tecidos.' },
  { id: 'nervous', nome: 'Nervoso', cor: '#e2bd68', grupo: 'Controle', descricao: 'Encéfalo, medula espinal e nervos recebem, processam e enviam sinais para sensação, movimento e controle automático do corpo.' },
  { id: 'sensory', nome: 'Órgãos dos sentidos', cor: '#b6d0d6', grupo: 'Controle', descricao: 'Estruturas do olho, da orelha e anexos que captam estímulos e os transmitem ao sistema nervoso.' },
  { id: 'endocrine', nome: 'Endócrino', cor: '#d0a7a0', grupo: 'Controle', descricao: 'Glândulas que liberam hormônios no sangue para coordenar metabolismo, crescimento, estresse e reprodução.' },
  { id: 'respiratory', nome: 'Respiratório', cor: '#c18f98', grupo: 'Órgãos', descricao: 'As vias aéreas conduzem o ar até os pulmões, onde o oxigênio entra no sangue e o gás carbônico sai.' },
  { id: 'digestive', nome: 'Digestório', cor: '#c29a73', grupo: 'Órgãos', descricao: 'O tubo digestório quebra os alimentos e absorve nutrientes e água. Fígado e pâncreas fornecem bile e enzimas.' },
  { id: 'urinary', nome: 'Urinário', cor: '#bd8069', grupo: 'Órgãos', descricao: 'Os rins filtram o sangue e regulam água, sais e acidez. A urina desce pelos ureteres até a bexiga e sai pela uretra.' },
  { id: 'reproductive', nome: 'Genital', cor: '#c6a79f', grupo: 'Órgãos', descricao: 'As estruturas genitais masculinas deste modelo produzem, amadurecem e conduzem os espermatozoides e produzem hormônios sexuais.' },
  { id: 'integumentary', nome: 'Pele', cor: '#c3a283', grupo: 'Órgãos', descricao: 'A superfície do corpo serve de referência externa. A pele protege, participa da sensibilidade e regula a temperatura.' },
  { id: 'anexos', nome: 'Cascos, garras e chifres', cor: '#8d7a63', grupo: 'Órgãos', descricao: 'Estruturas derivadas da pele: unhas, garras, cascos e chifres.' },
];

export const SYSTEM_BY_ID = Object.fromEntries(SYSTEMS.map((s) => [s.id, s])) as Record<SystemId, SystemInfo>;

export const DEFAULT_VISIBLE: SystemId[] = ['skeletal', 'muscular', 'cardiac', 'nervous', 'respiratory', 'digestive', 'urinary', 'sensory', 'endocrine', 'lymphatic', 'reproductive', 'connective', 'anexos'];

export const PRESETS: { id: string; nome: string; sistemas: SystemId[] }[] = [
  { id: 'tudo', nome: 'Corpo inteiro', sistemas: DEFAULT_VISIBLE },
  { id: 'ossos', nome: 'Só ossos', sistemas: ['skeletal'] },
  { id: 'locomotor', nome: 'Locomotor', sistemas: ['skeletal', 'muscular', 'connective'] },
  { id: 'circulacao', nome: 'Circulação', sistemas: ['skeletal', 'cardiac', 'arterial', 'venous'] },
  { id: 'visceras', nome: 'Vísceras', sistemas: ['skeletal', 'respiratory', 'digestive', 'urinary', 'cardiac', 'lymphatic', 'endocrine', 'reproductive'] },
  { id: 'neuro', nome: 'Neuro', sistemas: ['skeletal', 'nervous', 'sensory'] },
];
