// Movimentos baseados nos exemplos de Nyxera0x/anatomy (MIT). Números medidos quadro a quadro no próprio vídeo.
export interface Capitulo { tag: string; titulo: string; texto: string; rotulos: { key: string; texto: string; dx: number; dy: number }[]; tecido?: boolean }
export interface Movimento {
  id: string; nome: string; curto: string; articulacao: string; musculo: string; atlasBusca: string;
  resumo: string; slider: { serie: string; nome: string; unidade: string; mono: string; tempo: string; decimais: number };
  alavanca?: { pivo: string; puxa: string; carga?: string };
  leituras: { serie: string; nome: string; unidade: string; decimais: number; destaque?: boolean; prefixo?: string }[];
  capitulos: Capitulo[];
}

export const MOVIMENTOS: Movimento[] = [
  {
    id: 'flexao', nome: 'Flexão de braço', curto: 'Flexão', articulacao: 'Cotovelo', musculo: 'Tríceps braquial', atlasBusca: 'triceps',
    resumo: 'O cotovelo estende, o tríceps encurta e puxa a ponta do cotovelo. Todo ângulo e milímetro desta tela foi medido no próprio vídeo.',
    slider: { serie: 'ang', nome: 'Ângulo do cotovelo', unidade: '°', mono: 'ang_mono', tempo: 'ang_t', decimais: 0 },
    alavanca: { pivo: 'elbow', puxa: 'olecranon', carga: 'hand' },
    leituras: [
      { serie: 'ratio', nome: 'O tríceps puxa', unidade: '× a força da mão', decimais: 1, destaque: true },
      { serie: 'ang', nome: 'Cotovelo', unidade: '°', decimais: 0 },
      { serie: 'unit', nome: 'Encurtamento', unidade: 'mm', decimais: 1 },
      { serie: 'armA', nome: 'Alavanca do tríceps', unidade: 'cm', decimais: 2 },
      { serie: 'armB', nome: 'Alavanca da mão', unidade: 'cm', decimais: 1 },
    ],
    capitulos: [
      { tag: 'Visão geral', titulo: 'A flexão, por dentro', texto: 'O cotovelo abre, o tríceps encurta e puxa a ponta do cotovelo.', rotulos: [{ key: 'triceps', texto: 'TRÍCEPS', dx: 150, dy: -70 }, { key: 'olecranon', texto: 'OLÉCRANO', dx: -190, dy: -60 }, { key: 'elbow', texto: 'COTOVELO', dx: 150, dy: 90 }] },
      { tag: '01 · Tríceps', titulo: 'Três cabeças, um tendão', texto: 'Ele corre pela parte de trás do braço e termina em um único tendão na ponta do cotovelo. É o músculo que estica o braço.', rotulos: [{ key: 'triceps', texto: 'TRÍCEPS BRAQUIAL', dx: 150, dy: -80 }, { key: 'tri_tendon', texto: 'TENDÃO DO TRÍCEPS', dx: 140, dy: -90 }, { key: 'humerus', texto: 'ÚMERO', dx: 160, dy: 90 }] },
      { tag: '02 · Olécrano', titulo: 'A ponta do cotovelo é uma alça', texto: 'O tendão puxa o olécrano a cerca de 2 cm da dobradiça. Do ponto mais baixo ao mais alto, o tríceps encurta 30 mm.', rotulos: [{ key: 'olecranon', texto: 'OLÉCRANO', dx: -190, dy: -90 }, { key: 'tri_tendon', texto: 'TENDÃO', dx: 160, dy: -80 }, { key: 'ulna', texto: 'ULNA', dx: -150, dy: 80 }] },
      { tag: '03 · Cotovelo', titulo: 'Uma dobradiça sobre cartilagem', texto: 'A ulna gira na ponta do úmero: 83° no ponto mais baixo da flexão, 163° no alto.', rotulos: [{ key: 'elbow', texto: 'ÚMERO · CARTILAGEM', dx: 170, dy: -90 }, { key: 'ulna', texto: 'ULNA', dx: -150, dy: 60 }, { key: 'radius', texto: 'RÁDIO', dx: 150, dy: 60 }] },
      { tag: '04 · A alavanca', titulo: 'O tríceps puxa 13× o seu empurrão', texto: 'A mão empurra a 25 cm do cotovelo; o tendão puxa a 2 cm. Essa diferença é o multiplicador de força.', rotulos: [{ key: 'hand', texto: 'EMPURRÃO NA MÃO ↓', dx: 130, dy: -90 }, { key: 'elbow', texto: 'PIVÔ', dx: 140, dy: 80 }, { key: 'olecranon', texto: 'O TRÍCEPS PUXA AQUI', dx: -200, dy: -70 }] },
      { tag: '05 · Mapa de tecidos', titulo: 'Separado por tecido', texto: 'Cada quadro é classificado pela cor em osso, tendão e cartilagem, músculo, gordura e pele. Arraste a divisória.', rotulos: [], tecido: true },
    ],
  },
  {
    id: 'panturrilha', nome: 'Elevação de panturrilha', curto: 'Panturrilha', articulacao: 'Tornozelo', musculo: 'Tríceps sural', atlasBusca: 'gastrocnemio',
    resumo: 'O calcanhar sobe, a panturrilha encurta e o tendão do calcâneo puxa. Todo ângulo e milímetro desta tela foi medido no próprio vídeo.',
    slider: { serie: 'heel', nome: 'Elevação do calcanhar', unidade: 'mm', mono: 'heel_mono', tempo: 'heel_t', decimais: 0 },
    alavanca: { pivo: 'ankle', puxa: 'insertion', carga: 'ball' },
    leituras: [
      { serie: 'ratio', nome: 'O tendão puxa', unidade: '× o peso do corpo', decimais: 2, destaque: true },
      { serie: 'ang', nome: 'Flexão plantar', unidade: '°', decimais: 1 },
      { serie: 'heel', nome: 'Calcanhar sobe', unidade: 'mm', decimais: 0 },
      { serie: 'unit', nome: 'Encurtamento', unidade: 'mm', decimais: 1 },
      { serie: 'armA', nome: 'Alavanca do tendão', unidade: 'cm', decimais: 1 },
    ],
    capitulos: [
      { tag: 'Visão geral', titulo: 'A panturrilha, por dentro', texto: 'O calcanhar sobe, a panturrilha encurta e o tendão do calcâneo puxa.', rotulos: [{ key: 'calf', texto: 'PANTURRILHA', dx: 170, dy: -60 }, { key: 'achilles', texto: 'TENDÃO DO CALCÂNEO', dx: -200, dy: 60 }, { key: 'ankle', texto: 'TORNOZELO', dx: 140, dy: -80 }] },
      { tag: '01 · Músculos', titulo: 'Dois músculos, um tendão', texto: 'O gastrocnêmio por cima e o sóleo por baixo terminam no tendão do calcâneo. Juntos, levantam o calcanhar.', rotulos: [{ key: 'calf', texto: 'GASTROCNÊMIO', dx: 200, dy: -80 }, { key: 'soleus', texto: 'SÓLEO', dx: 190, dy: 70 }, { key: 'tibia', texto: 'TÍBIA', dx: 150, dy: 90 }] },
      { tag: '02 · Tendão do calcâneo', titulo: 'O tendão mais forte do corpo', texto: 'Liga os dois músculos ao osso do calcanhar, 5,6 cm atrás do tornozelo. Na ponta dos pés, o conjunto fica 22 mm mais curto.', rotulos: [{ key: 'achilles', texto: 'TENDÃO DO CALCÂNEO', dx: 190, dy: -90 }, { key: 'insertion', texto: 'CALCÂNEO', dx: 170, dy: 90 }, { key: 'fatpad', texto: 'COXIM GORDUROSO', dx: -170, dy: 80 }] },
      { tag: '03 · Tornozelo', titulo: 'Uma dobradiça sob a canela', texto: 'O tálus gira sob a tíbia sobre cartilagem branca: 22° de giro levantam o calcanhar 69 mm.', rotulos: [{ key: 'ankle', texto: 'TÁLUS · CARTILAGEM', dx: 170, dy: -90 }, { key: 'tibia_lo', texto: 'TÍBIA', dx: 150, dy: -60 }, { key: 'heel', texto: 'CALCANHAR', dx: -150, dy: 70 }] },
      { tag: '04 · A alavanca', titulo: 'O tendão puxa 2,3× o seu peso', texto: 'Em um pé só, a parte da frente do pé fica 12,8 cm à frente do tornozelo e o tendão 5,6 cm atrás. Essa diferença é o multiplicador.', rotulos: [{ key: 'ball', texto: 'APOIO NO ANTEPÉ', dx: 120, dy: -110 }, { key: 'ankle', texto: 'PIVÔ', dx: 130, dy: -90 }, { key: 'insertion', texto: 'O TENDÃO PUXA AQUI', dx: -200, dy: -70 }] },
      { tag: '05 · Mapa de tecidos', titulo: 'Separado por tecido', texto: 'Cada quadro é classificado pela cor em osso, tendão e cartilagem, músculo, gordura e pele. Arraste a divisória.', rotulos: [], tecido: true },
    ],
  },
  {
    id: 'rosca', nome: 'Rosca bíceps', curto: 'Rosca', articulacao: 'Cotovelo', musculo: 'Bíceps braquial', atlasBusca: 'biceps braquial',
    resumo: 'O cotovelo dobra, o bíceps encurta e engrossa. O ângulo desta tela foi medido no próprio vídeo; a alavanca segue a curva dos livros.',
    slider: { serie: 'theta', nome: 'Flexão do cotovelo', unidade: '°', mono: 'flex_mono', tempo: 'flex_t', decimais: 0 },
    alavanca: { pivo: 'elbow', puxa: 'insertion' },
    leituras: [
      { serie: 'lever', nome: 'Alavanca do bíceps (estimada)', unidade: 'cm', decimais: 1, destaque: true },
      { serie: 'theta', nome: 'Flexão do cotovelo', unidade: '°', decimais: 0 },
    ],
    capitulos: [
      { tag: 'Visão geral', titulo: 'A rosca, por dentro', texto: 'O cotovelo dobra e o bíceps encurta e engrossa.', rotulos: [{ key: 'biceps', texto: 'BÍCEPS BRAQUIAL', dx: -150, dy: -120 }, { key: 'elbow', texto: 'COTOVELO', dx: 120, dy: 110 }, { key: 'humerus', texto: 'ÚMERO', dx: -170, dy: 120 }] },
      { tag: '01 · Duas cabeças', titulo: 'Duas cabeças, um ventre', texto: 'A cabeça longa nasce acima da articulação do ombro e a curta no processo coracoide. Elas se juntam antes do cotovelo.', rotulos: [{ key: 'biceps', texto: 'BÍCEPS · UM VENTRE', dx: 140, dy: -150 }, { key: 'bic_up', texto: 'CABEÇAS LONGA + CURTA', dx: -200, dy: -110 }, { key: 'head', texto: 'CABEÇA DO ÚMERO', dx: 90, dy: 70 }] },
      { tag: '02 · O tendão', titulo: 'Um tendão puxa o rádio', texto: 'A alavanca do bíceps no cotovelo cresce de ~1,6 cm com o braço esticado para ~4,5 cm a 90°.', rotulos: [{ key: 'tendon', texto: 'TENDÃO DISTAL DO BÍCEPS', dx: -230, dy: -90 }, { key: 'insertion', texto: 'TUBEROSIDADE DO RÁDIO', dx: 110, dy: 100 }, { key: 'artery', texto: 'ARTÉRIA BRAQUIAL', dx: -210, dy: 120 }] },
      { tag: '03 · Braquial', titulo: 'O flexor por baixo do bíceps', texto: 'O braquial fica sobre o úmero e puxa a ulna. Ele dobra o cotovelo para qualquer lado que a palma esteja virada.', rotulos: [{ key: 'brachialis', texto: 'BRAQUIAL · FLEXOR PRINCIPAL', dx: -250, dy: 120 }, { key: 'triceps', texto: 'TRÍCEPS · ALONGA', dx: -120, dy: 250 }] },
      { tag: '04 · Dobradiça', titulo: 'Um eixo, de 0 a ~145°', texto: 'A ulna rola em torno da tróclea do úmero sobre cartilagem lisa: uma dobradiça com um só grau de liberdade.', rotulos: [{ key: 'elbow', texto: 'TRÓCLEA · CARTILAGEM', dx: -260, dy: 110 }, { key: 'ulna', texto: 'ULNA', dx: 140, dy: 90 }, { key: 'radius', texto: 'RÁDIO', dx: -170, dy: 70 }] },
      { tag: '05 · Mapa de tecidos', titulo: 'Separado por tecido', texto: 'Cada quadro é classificado pela cor em osso, cartilagem, músculo, gordura e pele. Arraste a divisória.', rotulos: [], tecido: true },
    ],
  },
];

export const TECIDOS_PT: Record<string, string> = { MUSCLE: 'Músculo', BONE: 'Osso', FAT: 'Gordura', 'TENDON · CARTILAGE': 'Tendão · cartilagem', CARTILAGE: 'Cartilagem', SKIN: 'Pele' };
