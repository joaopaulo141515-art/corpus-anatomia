// Explicação automática do que cada estrutura faz, para as partes que ainda não têm ficha escrita à mão.
// Usa o nome em inglês (padrão FMA) para reconhecer o tipo da estrutura e a região do corpo.
import type { Part } from '../atlas/scene';
import { SYSTEM_BY_ID } from './systems';

export interface Explicacao { resumo: string; faz: string; regiao?: string }

const REGIOES: [RegExp, string][] = [
  [/\b(finger|thumb|digit\w* of (left |right )?hand|palmar digital)/, 'dos dedos da mão'],
  [/\b(toe|hallux|plantar digital|digit\w* of (left |right )?foot)/, 'dos dedos do pé'],
  [/\b(hand|palm\w*|metacarp\w*|carp\w*|wrist)\b/, 'da mão e do punho'],
  [/\b(foot|plantar|dorsalis pedis|metatars\w*|tars\w*|ankle|calcane\w*)\b/, 'do pé e do tornozelo'],
  [/\b(forearm|radial|ulnar|antebrachial|cubital|elbow)\b/, 'do antebraço e do cotovelo'],
  [/\b(arm|brachi\w*|humer\w*|axill\w*|subclavian)\b/, 'do braço e da axila'],
  [/\b(shoulder|scapul\w*|deltoid|suprascapular)\b/, 'do ombro'],
  [/\b(thigh|femor\w*|femur|profunda femoris|obturator)\b/, 'da coxa'],
  [/\b(knee|popliteal|genicular|patell\w*)\b/, 'do joelho'],
  [/\b(leg|tibial|fibular|peroneal|sural|crural|calf)\b/, 'da perna'],
  [/\b(glute\w*|hip|pelvi\w*|iliac|sacral|pudendal|perine\w*)\b/, 'do quadril e da pelve'],
  [/\b(coronary|ventric\w* of heart|atri\w*|cardiac|heart|interventricular|papillary)\b/, 'do coração'],
  [/\b(hepatic|liver|portal|biliary|cystic)\b/, 'do fígado'],
  [/\b(renal|kidney|suprarenal|adrenal)\b/, 'dos rins'],
  [/\b(gastric|gastro\w*|stomach|splenic|pancrea\w*)\b/, 'do estômago, baço e pâncreas'],
  [/\b(pulmonary|lung|bronch\w*|lobar|segmental)\b/, 'dos pulmões'],
  [/\b(jejun\w*|ile\w*|colic|colon|mesenteric|appendic\w*|rectal|sigmoid|duoden\w*)\b/, 'do intestino'],
  [/\b(cerebr\w*|cerebell\w*|brain|thalam\w*|pontine|basilar|vertebral artery|choroid\w*)\b/, 'do encéfalo'],
  [/\b(spinal|vertebr\w*|lumbar|intervertebral)\b/, 'da coluna'],
  [/\b(intercostal|thorac\w*|sternal|costal|mammary)\b/, 'do tórax'],
  [/\b(abdom\w*|epigastric|phrenic|lumbar)\b/, 'do abdome'],
  [/\b(ophthalm\w*|orbit\w*|eye|lacrimal|retin\w*|ciliary)\b/, 'do olho'],
  [/\b(lingual|tongue|dental|alveolar|palat\w*|tonsil\w*|pharyn\w*|labial)\b/, 'da boca e da garganta'],
  [/\b(nasal|ethmoid\w*|sphenopalatine)\b/, 'do nariz'],
  [/\b(facial|temporal|maxillary|mental|buccal|masseter\w*|auricular|occipital|parietal|frontal)\b/, 'da cabeça e da face'],
  [/\b(thyroid|laryn\w*|carotid|jugular|cervical|neck|vertebral)\b/, 'do pescoço'],
  [/\b(testic\w*|penis|penile|prostat\w*|scrot\w*|spermatic|vesical|bladder|ureter\w*)\b/, 'da pelve e dos órgãos urinários e genitais'],
];

const regiao = (en: string) => REGIOES.find(([r]) => r.test(en))?.[1];

/** Ações dos músculos pelo próprio nome (o nome anatômico quase sempre diz o que o músculo faz). */
const ACOES: [RegExp, string][] = [
  [/flexor/, 'Dobra (flexiona) as articulações que cruza'],
  [/extensor/, 'Estica (estende) as articulações que cruza'],
  [/abductor (pollicis|digiti|hallucis)/, 'Afasta o dedo dos outros (abdução)'],
  [/adductor (pollicis|hallucis)/, 'Aproxima o dedo dos outros, fechando a pinça (adução)'],
  [/abductor/, 'Afasta a parte da linha do meio do corpo (abdução)'],
  [/adductor/, 'Aproxima a parte da linha do meio do corpo (adução)'],
  [/levator/, 'Levanta (eleva) a estrutura em que se prende'],
  [/depressor/, 'Abaixa a estrutura em que se prende'],
  [/pronator/, 'Gira o antebraço deixando a palma para baixo (pronação)'],
  [/supinator/, 'Gira o antebraço deixando a palma para cima (supinação)'],
  [/rotator|rotatores/, 'Gira a articulação em torno do próprio eixo (rotação)'],
  [/opponens/, 'Leva o dedo em direção à palma para fazer a pinça'],
  [/sphincter/, 'Fecha uma abertura do corpo e controla o que passa por ela'],
  [/constrictor/, 'Aperta a faringe de cima para baixo e empurra o alimento ao engolir'],
  [/interosse/, 'Afasta e aproxima os dedos e ajuda nos movimentos finos'],
  [/lumbrical/, 'Dobra a base dos dedos e estica as pontas, como para segurar uma carta'],
  [/intercostal/, 'Move as costelas durante a respiração e enrijece a parede do tórax'],
  [/papillary/, 'Puxa as cordas das valvas do coração para que não virem ao contrário quando o ventrículo bate'],
  [/tensor/, 'Tensiona (estica) uma fáscia ou membrana'],
  [/oblique|transversus abdominis|rectus abdominis/, 'Firma o abdome, gira e flexiona o tronco e ajuda a expirar com força'],
  [/orbicularis/, 'Fecha a abertura que circunda (olho ou boca)'],
  [/zygomatic|risorius|buccinator|mentalis|nasalis|procerus|corrugator|platysma|occipitofrontalis/, 'Move a pele do rosto e cria as expressões faciais'],
  [/rectus (superior|inferior|medialis|lateralis)|superior oblique|inferior oblique/, 'Move o olho para olhar em uma direção'],
  [/pterygoid|masseter|temporalis/, 'Movimenta a mandíbula para mastigar'],
  [/genioglossus|hyoglossus|styloglossus|palatoglossus|longitudinal muscle of tongue|transverse muscle of tongue|vertical muscle of tongue/, 'Move e muda o formato da língua para falar e engolir'],
  [/hyoid|digastric|stylohyoid|mylohyoid|geniohyoid|sternothyroid|thyrohyoid|omohyoid/, 'Sobe ou desce o osso hioide e a laringe ao engolir e falar'],
  [/scalene|longus colli|longus capitis|splenius|semispinalis|capitis/, 'Move e estabiliza a cabeça e o pescoço'],
  [/erector|spinalis|longissimus|iliocostalis|multifidus|quadratus lumborum/, 'Mantém a coluna ereta e estende o tronco'],
  [/gemellus|obturator|piriformis|quadratus femoris/, 'Gira a coxa para fora e estabiliza o quadril'],
  [/vastus|quadriceps/, 'Estica o joelho; é parte do quadríceps'],
];

const has = (en: string, r: RegExp) => r.test(en);

export function explicar(p: Part): Explicacao {
  const en = p.name.toLowerCase();
  const reg = regiao(en);
  const onde = reg ? ` ${reg}` : '';
  const sys = SYSTEM_BY_ID[p.system];
  const ramo = /\bbranch|tributar/.test(en);

  // cavidades do encéfalo que vieram no grupo do coração
  if (/(lateral|third|fourth) ventricle|cerebral aqueduct/.test(en))
    return { resumo: 'Cavidade dentro do encéfalo cheia de líquor (líquido cefalorraquidiano).', faz: 'Produz e faz circular o líquor, que amortece o encéfalo e leva nutrientes.', regiao: 'do encéfalo' };

  switch (p.system) {
    case 'muscular': {
      const a = ACOES.find(([r]) => r.test(en));
      return {
        resumo: `Músculo esquelético${onde}. Ao contrair, encurta e puxa o osso onde se insere.`,
        faz: a ? `${a[1]}.` : `Move e estabiliza as articulações${onde} ao puxar os ossos em que se prende.`,
        regiao: reg,
      };
    }
    case 'arterial':
      if ((/pulmonary/.test(en) || reg === 'dos pulmões') && !/bronchial/.test(en)) return { resumo: `Artéria da circulação pulmonar${ramo ? ' (ramo)' : ''}.`, faz: 'Leva o sangue pobre em oxigênio do coração até os pulmões, onde ele recebe oxigênio.', regiao: 'dos pulmões' };
      if (/coronary|interventricular|marginal|circumflex/.test(en)) return { resumo: `${ramo ? 'Ramo de artéria' : 'Artéria'} do coração.`, faz: 'Irriga o próprio músculo do coração. Se entupir, causa infarto.', regiao: 'do coração' };
      return {
        resumo: ramo ? `Ramo arterial${onde}: uma artéria menor que sai de outra maior.` : `Artéria${onde}.`,
        faz: `Leva sangue rico em oxigênio, vindo do coração, para os tecidos${onde || ' da região'}.`,
        regiao: reg,
      };
    case 'venous':
      if ((/pulmonary/.test(en) || reg === 'dos pulmões') && !/bronchial/.test(en)) return { resumo: 'Veia pulmonar.', faz: 'Traz o sangue já oxigenado dos pulmões de volta ao coração (átrio esquerdo).', regiao: 'dos pulmões' };
      if (/portal/.test(en)) return { resumo: `${ramo ? 'Ramo da veia porta' : 'Veia porta'}.`, faz: 'Leva o sangue do intestino, baço e estômago até o fígado, que filtra e processa os nutrientes.', regiao: 'do fígado' };
      return {
        resumo: ramo ? `Tributária venosa${onde}: uma veia menor que desemboca em outra maior.` : `Veia${onde}.`,
        faz: `Traz de volta ao coração o sangue${onde || ' da região'}, depois que os tecidos usaram o oxigênio.`,
        regiao: reg,
      };
    case 'nervous':
      if (has(en, /nerve|plexus|ganglion|root/)) return { resumo: `Nervo${onde}.`, faz: `Leva comandos do sistema nervoso aos músculos${onde} e traz de volta as sensações de tato, dor e posição.`, regiao: reg };
      if (has(en, /gyrus|lobe|cortex|sulcus/)) return { resumo: 'Região do córtex cerebral, a camada externa do cérebro.', faz: 'Processa informação: cada giro participa de funções como movimento, sensação, linguagem ou memória.', regiao: 'do encéfalo' };
      if (has(en, /nucleus|putamen|pallidus|claustrum|body/)) return { resumo: 'Núcleo profundo do encéfalo: um grupo de neurônios.', faz: 'Faz parte de circuitos que controlam movimento, emoção ou funções automáticas.', regiao: 'do encéfalo' };
      if (has(en, /white matter|tract|fascicul|commissure|capsule|fornix|stria|lemniscus|peduncle|brachium/)) return { resumo: 'Feixe de fibras nervosas (substância branca).', faz: 'Conecta regiões do sistema nervoso, levando sinais de um ponto a outro.', regiao: 'do encéfalo' };
      if (has(en, /spinal cord/)) return { resumo: 'Medula espinal.', faz: 'Conduz os sinais entre o encéfalo e o corpo e comanda reflexos rápidos.', regiao: 'da coluna' };
      if (has(en, /dura|arachnoid|pia|tentorium|falx/)) return { resumo: 'Membrana que envolve o encéfalo (meninge).', faz: 'Protege e sustenta o encéfalo e separa suas partes.', regiao: 'do encéfalo' };
      return { resumo: 'Parte do sistema nervoso central.', faz: 'Participa do processamento dos sinais que controlam o corpo.', regiao: 'do encéfalo' };
    case 'skeletal':
      if (has(en, /incisor/)) return { resumo: 'Dente incisivo.', faz: 'Corta os alimentos, como uma tesoura.', regiao: 'da boca' };
      if (has(en, /canine/)) return { resumo: 'Dente canino.', faz: 'Rasga e segura os alimentos.', regiao: 'da boca' };
      if (has(en, /premolar|molar/)) return { resumo: 'Dente pré-molar ou molar.', faz: 'Tritura e mói os alimentos na mastigação.', regiao: 'da boca' };
      if (has(en, /gingiva/)) return { resumo: 'Gengiva.', faz: 'Cobre o osso ao redor dos dentes, ajuda a firmá-los e protege contra infecções.', regiao: 'da boca' };
      if (has(en, /cartilage/)) return { resumo: `Cartilagem${onde}.`, faz: 'Dá forma e flexibilidade e amortece o contato entre estruturas.', regiao: reg };
      if (has(en, /cuneiform|cuboid|navicular|talus/)) return { resumo: 'Osso do tarso (parte de trás e do meio do pé).', faz: 'Forma o arco do pé e distribui o peso do corpo ao andar.', regiao: 'do pé' };
      if (has(en, /lunate|triquetr|pisiform|trapezi|capitate|hamate/)) return { resumo: 'Osso do carpo (punho).', faz: 'Junto com os outros sete ossos do carpo, permite os movimentos do punho.', regiao: 'do punho' };
      if (has(en, /vertebra|sacrum|coccy/)) return { resumo: 'Vértebra, osso da coluna.', faz: 'Sustenta o tronco, protege a medula espinal e permite dobrar e girar a coluna.', regiao: 'da coluna' };
      if (has(en, /rib\b|costal/)) return { resumo: 'Costela.', faz: 'Protege o coração e os pulmões e se move a cada respiração.', regiao: 'do tórax' };
      return { resumo: `Osso${onde}.`, faz: `Dá forma e sustentação${onde || ' ao corpo'} e serve de alavanca para os músculos que se prendem nele.`, regiao: reg };
    case 'connective':
      if (has(en, /ligament/)) return { resumo: `Ligamento${onde}.`, faz: 'Faixa fibrosa que une ossos entre si e impede movimentos exagerados da articulação.', regiao: reg };
      if (has(en, /tendon|aponeuros/)) return { resumo: `Tendão${onde}.`, faz: 'Liga o músculo ao osso e transmite a força da contração.', regiao: reg };
      if (has(en, /retinacul/)) return { resumo: `Retináculo${onde}.`, faz: 'Faixa que segura os tendões no lugar, como um bracelete.', regiao: reg };
      if (has(en, /membrane/)) return { resumo: `Membrana fibrosa${onde}.`, faz: 'Une dois ossos lado a lado e dá área de fixação para músculos.', regiao: reg };
      if (has(en, /meniscus|disc|disk|labrum/)) return { resumo: `Estrutura de fibrocartilagem${onde}.`, faz: 'Amortece impactos e encaixa melhor os ossos da articulação.', regiao: reg };
      return { resumo: `Tecido conjuntivo${onde}.`, faz: 'Une, sustenta e separa estruturas, distribuindo as forças.', regiao: reg };
    case 'respiratory':
      if (has(en, /bronch/)) return { resumo: 'Ramificação dos brônquios.', faz: 'Conduz o ar até um segmento específico do pulmão.', regiao: 'dos pulmões' };
      if (has(en, /concha|nasal/)) return { resumo: 'Parte do nariz.', faz: 'Aquece, umedece e filtra o ar antes de ele chegar aos pulmões.', regiao: 'do nariz' };
      if (has(en, /laryn|vocal|arytenoid|cricoid|epiglott|thyroid cartilage/)) return { resumo: 'Parte da laringe.', faz: 'Protege a passagem do ar e produz a voz.', regiao: 'do pescoço' };
      if (has(en, /pharyn/)) return { resumo: 'Parte da faringe.', faz: 'Leva o ar para a laringe e o alimento para o esôfago.', regiao: 'da garganta' };
      return { resumo: 'Parte das vias aéreas.', faz: 'Leva o ar até os pulmões, onde acontece a troca de gases.', regiao: 'dos pulmões' };
    case 'digestive':
      if (has(en, /biliary|bile|cystic duct|hepatic duct/)) return { resumo: 'Canal biliar.', faz: 'Leva a bile produzida no fígado até a vesícula e o intestino, para digerir gorduras.', regiao: 'do fígado' };
      if (has(en, /jejun|ileum/)) return { resumo: 'Parte do intestino delgado.', faz: 'Absorve a maior parte dos nutrientes dos alimentos.', regiao: 'do intestino' };
      if (has(en, /colon|cecum|rect/)) return { resumo: 'Parte do intestino grosso.', faz: 'Absorve água e sais e forma as fezes.', regiao: 'do intestino' };
      if (has(en, /liver|lobe/)) return { resumo: 'Parte do fígado.', faz: 'Processa nutrientes, produz bile e neutraliza substâncias tóxicas.', regiao: 'do fígado' };
      if (has(en, /tooth|gingiva|salivary|parotid|submandibular|sublingual/)) return { resumo: `Estrutura da boca.`, faz: 'Participa da mastigação ou da produção de saliva.', regiao: 'da boca' };
      if (has(en, /mesentery|omentum|peritone/)) return { resumo: 'Dobra do peritônio.', faz: 'Prende os órgãos do abdome e leva vasos e nervos até eles.', regiao: 'do abdome' };
      return { resumo: `Parte do sistema digestório${onde}.`, faz: 'Participa da digestão e da absorção dos alimentos.', regiao: reg };
    case 'sensory':
      if (has(en, /iris/)) return { resumo: 'Íris, a parte colorida do olho.', faz: 'Abre e fecha a pupila para controlar quanta luz entra.', regiao: 'do olho' };
      if (has(en, /retina/)) return { resumo: 'Retina.', faz: 'Capta a luz e transforma em sinais elétricos que vão ao cérebro pelo nervo óptico.', regiao: 'do olho' };
      if (has(en, /choroid/)) return { resumo: 'Corioide.', faz: 'Camada cheia de vasos que nutre a retina.', regiao: 'do olho' };
      if (has(en, /sclera/)) return { resumo: 'Esclera, o "branco do olho".', faz: 'Protege o olho e mantém o seu formato.', regiao: 'do olho' };
      if (has(en, /ciliary/)) return { resumo: 'Corpo ciliar.', faz: 'Muda o formato do cristalino para focar perto e longe e produz o humor aquoso.', regiao: 'do olho' };
      if (has(en, /vitreous/)) return { resumo: 'Corpo vítreo.', faz: 'Gel transparente que preenche o olho e mantém sua forma.', regiao: 'do olho' };
      if (has(en, /lacrimal/)) return { resumo: 'Parte do aparelho lacrimal.', faz: 'Produz ou drena a lágrima, que limpa e protege o olho.', regiao: 'do olho' };
      if (has(en, /tarsus|eyelid|palpebr/)) return { resumo: 'Parte da pálpebra.', faz: 'Dá firmeza à pálpebra, que protege o olho e espalha a lágrima.', regiao: 'do olho' };
      if (has(en, /cochlea|vestibul|semicircular|malleus|incus|stapes|tympan|auricle|ear/)) return { resumo: 'Parte da orelha.', faz: 'Participa da audição ou do equilíbrio.', regiao: 'da orelha' };
      return { resumo: `Órgão dos sentidos${onde}.`, faz: 'Capta estímulos e envia ao sistema nervoso.', regiao: reg };
    case 'cardiac':
      if (has(en, /cavity/)) return { resumo: 'Cavidade (câmara) do coração.', faz: 'Espaço por onde o sangue passa a cada batimento.', regiao: 'do coração' };
      if (has(en, /valve|cusp|leaflet/)) return { resumo: 'Parte de uma valva do coração.', faz: 'Abre e fecha para o sangue andar sempre em um só sentido.', regiao: 'do coração' };
      if (has(en, /chorda/)) return { resumo: 'Cordas tendíneas.', faz: 'Seguram as valvas para que não virem ao contrário quando o coração contrai.', regiao: 'do coração' };
      return { resumo: 'Parte do coração.', faz: 'Contribui para o bombeamento do sangue.', regiao: 'do coração' };
    default:
      return { resumo: sys.descricao, faz: sys.descricao, regiao: reg };
  }
}
