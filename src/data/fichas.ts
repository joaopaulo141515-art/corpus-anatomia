// Fichas de estudo escritas para este protótipo. Conteúdo original, baseado em conhecimento anatômico padrão.
// IMPORTANTE: precisa ser revisado por professor de anatomia antes do lançamento.
export interface Ficha {
  resumo: string;
  origem?: string;
  insercao?: string;
  acao?: string;
  inervacao?: string;
  irrigacao?: string;
  articula?: string;
  clinica?: string;
}

// chave = termo em inglês (minúsculo) contido no nome do BodyParts3D
export const FICHAS: Record<string, Ficha> = {
  // ---------------- ossos ----------------
  femur: { resumo: 'Maior e mais resistente osso do corpo. Forma a coxa e transmite o peso do tronco para a perna.', articula: 'Quadril (com o acetábulo) e joelho (com a tíbia e a patela).', clinica: 'A fratura do colo do fêmur é comum em idosos com osteoporose e pode lesar a irrigação da cabeça do fêmur, levando à necrose.' },
  humerus: { resumo: 'Osso longo do braço, entre o ombro e o cotovelo.', articula: 'Ombro (com a cavidade glenoidal da escápula) e cotovelo (com o rádio e a ulna).', clinica: 'Fraturas da diáfise podem lesar o nervo radial, que passa no sulco do nervo radial, causando "mão caída".' },
  tibia: { resumo: 'Osso medial e principal da perna; é ele que sustenta o peso do corpo.', articula: 'Joelho (com o fêmur), fíbula e tornozelo (com o tálus).', clinica: 'Sua face medial fica logo abaixo da pele, por isso as fraturas expostas da tíbia são frequentes.' },
  fibula: { resumo: 'Osso fino e lateral da perna. Quase não sustenta peso, mas dá inserção a músculos e estabiliza o tornozelo.', articula: 'Tíbia (em cima e embaixo) e tálus (maléolo lateral).', clinica: 'O nervo fibular comum contorna o colo da fíbula e pode ser lesado em fraturas ou por compressão de gesso, causando pé caído.' },
  radius: { resumo: 'Osso lateral do antebraço (do lado do polegar). Gira em torno da ulna na pronação e na supinação.', articula: 'Úmero, ulna e ossos do carpo.', clinica: 'A fratura da extremidade distal (fratura de Colles) é a fratura mais comum do antebraço, típica de queda com a mão estendida.' },
  ulna: { resumo: 'Osso medial do antebraço (do lado do dedo mínimo). Seu olécrano forma a ponta do cotovelo.', articula: 'Úmero (tróclea), rádio e, indiretamente, o carpo.' },
  scapula: { resumo: 'Osso plano e triangular nas costas, que liga o braço ao tronco. Serve de base para 17 músculos.', articula: 'Úmero (ombro) e clavícula (acromioclavicular).', clinica: 'A "escápula alada" aparece na lesão do nervo torácico longo, que paralisa o músculo serrátil anterior.' },
  clavicle: { resumo: 'Osso em forma de S que liga o membro superior ao tronco e mantém o ombro afastado do tórax.', articula: 'Esterno (esternoclavicular) e escápula (acromioclavicular).', clinica: 'É um dos ossos mais fraturados do corpo, geralmente no terço médio, por queda sobre o ombro.' },
  patella: { resumo: 'Maior osso sesamoide do corpo, dentro do tendão do quadríceps. Aumenta a alavanca do quadríceps na extensão do joelho.', articula: 'Face patelar do fêmur.' },
  calcaneus: { resumo: 'Osso do calcanhar, o maior osso do pé. Recebe o tendão do calcâneo (de Aquiles).', articula: 'Tálus e cuboide.', clinica: 'Fraturas por queda de altura sobre os pés costumam vir acompanhadas de fratura da coluna lombar.' },
  talus: { resumo: 'Osso do tornozelo que recebe o peso da tíbia e o distribui para o pé. Não tem inserção muscular.', articula: 'Tíbia, fíbula, calcâneo e navicular.' },
  mandible: { resumo: 'Único osso móvel do crânio. Abriga os dentes inferiores e permite a mastigação e a fala.', articula: 'Osso temporal (articulação temporomandibular).' },
  maxilla: { resumo: 'Osso par que forma a maxila superior, parte do palato, da órbita e da cavidade nasal. Abriga os dentes superiores.' },
  sacrum: { resumo: 'Cinco vértebras fundidas que formam a parede posterior da pelve e transmitem o peso da coluna aos quadris.', articula: 'Quinta vértebra lombar, cóccix e ossos do quadril (articulações sacroilíacas).' },
  'hip bone': { resumo: 'Osso do quadril, formado pela fusão de ílio, ísquio e púbis. Junto com o sacro, forma a pelve.', articula: 'Sacro, fêmur (acetábulo) e o outro osso do quadril (sínfise púbica).' },
  sternum: { resumo: 'Osso plano no meio do tórax, formado por manúbrio, corpo e processo xifoide. Ancora as costelas pela frente.', clinica: 'É o ponto de compressão na massagem cardíaca (metade inferior do esterno).' },
  manubrium: { resumo: 'Parte superior do esterno. Articula-se com as clavículas e com as primeiras costelas.', clinica: 'O ângulo do esterno (entre manúbrio e corpo) marca a segunda costela e é referência para contar as costelas.' },
  rib: { resumo: 'Osso curvo que forma a caixa torácica, protegendo coração e pulmões e participando da respiração.', clinica: 'Fraturas de costela doem muito na respiração; as costelas médias são as mais atingidas.' },
  'thoracic vertebra': { resumo: 'Vértebra da região torácica (são 12). Articula-se com as costelas e tem processo espinhoso longo e inclinado.' },
  'cervical vertebra': { resumo: 'Vértebra do pescoço (são 7). Tem forames transversários por onde passa a artéria vertebral.' },
  'lumbar vertebra': { resumo: 'Vértebra da região lombar (são 5). É a mais robusta, porque suporta mais peso.', clinica: 'A hérnia de disco é mais comum entre L4-L5 e L5-S1 e pode comprimir raízes do nervo isquiático.' },
  atlas: { resumo: 'Primeira vértebra cervical (C1). Não tem corpo; sustenta o crânio e permite o movimento de "sim".', articula: 'Osso occipital e áxis.' },
  axis: { resumo: 'Segunda vértebra cervical (C2). Seu dente funciona como eixo para a rotação da cabeça (movimento de "não").' },
  'intervertebral disk': { resumo: 'Disco de fibrocartilagem entre os corpos vertebrais. O núcleo pulposo central amortece cargas.', clinica: 'Na hérnia de disco, o núcleo pulposo atravessa o anel fibroso e pode comprimir a medula ou as raízes nervosas.' },
  phalanx: { resumo: 'Osso dos dedos. Cada dedo tem três falanges (proximal, média e distal), exceto polegar e hálux, que têm duas.' },
  'metacarpal bone': { resumo: 'Osso da palma da mão. São cinco, numerados do polegar ao dedo mínimo.', clinica: 'A fratura do colo do quinto metacarpal ("fratura do boxeador") ocorre ao socar com o punho fechado.' },
  'metatarsal bone': { resumo: 'Osso do meio do pé. São cinco, numerados do hálux ao quinto dedo.', clinica: 'O segundo metatarsal é o mais atingido por fraturas de estresse em corredores e militares.' },
  scaphoid: { resumo: 'Osso do carpo do lado do polegar, na "tabaqueira anatômica".', clinica: 'É o osso do carpo mais fraturado. Sua irrigação entra pela parte distal, por isso a parte proximal pode necrosar após a fratura.' },
  'frontal bone': { resumo: 'Osso da testa. Forma o teto das órbitas e contém os seios frontais.' },
  'occipital bone': { resumo: 'Osso da parte posterior e da base do crânio. O forame magno, por onde passa a medula, fica nele.' },
  'temporal bone': { resumo: 'Osso das laterais do crânio. Abriga as orelhas média e interna e articula-se com a mandíbula.' },
  'parietal bone': { resumo: 'Osso par que forma o teto e as laterais do crânio.' },
  'hyoid bone': { resumo: 'Osso em U no pescoço que não se articula com nenhum outro osso. Sustenta a língua e participa da deglutição.' },

  // ---------------- músculos ----------------
  'biceps brachii': { resumo: 'Músculo da frente do braço, com duas cabeças (longa e curta).', origem: 'Cabeça longa: tubérculo supraglenoidal da escápula. Cabeça curta: processo coracoide.', insercao: 'Tuberosidade do rádio e aponeurose do bíceps.', acao: 'Principal supinador do antebraço e flexor do cotovelo; ajuda a flexionar o ombro.', inervacao: 'Nervo musculocutâneo (C5–C6).', irrigacao: 'Ramos da artéria braquial.', clinica: 'A ruptura da cabeça longa produz o sinal do "Popeye", uma bola no meio do braço.' },
  'triceps brachii': { resumo: 'Músculo da parte de trás do braço, com três cabeças. É o único extensor importante do cotovelo.', origem: 'Cabeça longa: tubérculo infraglenoidal da escápula. Cabeças lateral e medial: face posterior do úmero.', insercao: 'Olécrano da ulna.', acao: 'Estende o cotovelo; a cabeça longa ajuda a estender e aduzir o ombro.', inervacao: 'Nervo radial (C6–C8).', irrigacao: 'Artéria braquial profunda.' },
  brachialis: { resumo: 'Músculo profundo, abaixo do bíceps. É o flexor mais forte do cotovelo.', origem: 'Metade distal da face anterior do úmero.', insercao: 'Processo coronoide e tuberosidade da ulna.', acao: 'Flexiona o cotovelo em qualquer posição do antebraço.', inervacao: 'Nervo musculocutâneo (e parte do radial).' },
  brachioradialis: { resumo: 'Músculo superficial da lateral do antebraço.', origem: 'Crista supraepicondilar lateral do úmero.', insercao: 'Processo estiloide do rádio.', acao: 'Flexiona o cotovelo, principalmente com o antebraço em meia pronação (como ao segurar um copo).', inervacao: 'Nervo radial.' },
  deltoid: { resumo: 'Músculo que dá o contorno arredondado do ombro, com partes clavicular, acromial e espinal.', origem: 'Terço lateral da clavícula, acrômio e espinha da escápula.', insercao: 'Tuberosidade deltóidea do úmero.', acao: 'A parte acromial abduz o braço; a clavicular flexiona e a espinal estende o ombro.', inervacao: 'Nervo axilar (C5–C6).', clinica: 'Fraturas do colo cirúrgico do úmero ou luxações do ombro podem lesar o nervo axilar e paralisar o deltoide.' },
  'pectoralis major': { resumo: 'Músculo grande em leque na frente do tórax.', origem: 'Clavícula, esterno, cartilagens costais e aponeurose do oblíquo externo.', insercao: 'Lábio lateral do sulco intertubercular do úmero.', acao: 'Aduz e roda medialmente o braço; a parte clavicular flexiona o ombro.', inervacao: 'Nervos peitorais medial e lateral.' },
  trapezius: { resumo: 'Músculo superficial grande e plano que cobre a parte de trás do pescoço e do tórax.', origem: 'Osso occipital, ligamento nucal e processos espinhosos de C7 a T12.', insercao: 'Clavícula, acrômio e espinha da escápula.', acao: 'Eleva, retrai e roda a escápula para cima (ajuda a levantar o braço acima da cabeça).', inervacao: 'Nervo acessório (NC XI).' },
  'serratus anterior': { resumo: 'Músculo da lateral do tórax, em forma de serra.', origem: 'Face externa das 8 ou 9 primeiras costelas.', insercao: 'Margem medial da escápula.', acao: 'Puxa a escápula para frente (protração) e a mantém junto ao tórax.', inervacao: 'Nervo torácico longo.', clinica: 'Sua paralisia causa a escápula alada.' },
  diaphragm: { resumo: 'Músculo em cúpula que separa tórax e abdome. É o principal músculo da respiração.', origem: 'Processo xifoide, seis últimas costelas e vértebras lombares.', insercao: 'Centro tendíneo.', acao: 'Ao contrair, desce e aumenta o volume do tórax, puxando o ar para dentro.', inervacao: 'Nervo frênico (C3–C5).', clinica: '"C3, 4 e 5 mantêm o diafragma vivo": lesões altas da medula podem parar a respiração.' },
  sternocleidomastoid: { resumo: 'Músculo da lateral do pescoço, que divide o pescoço em trígonos anterior e posterior.', origem: 'Manúbrio do esterno e terço medial da clavícula.', insercao: 'Processo mastoide do temporal.', acao: 'Sozinho, inclina a cabeça para o mesmo lado e gira a face para o lado oposto; os dois juntos flexionam o pescoço.', inervacao: 'Nervo acessório (NC XI).' },
  'gluteus maximus': { resumo: 'Músculo mais volumoso do corpo, forma a nádega.', origem: 'Ílio, sacro, cóccix e ligamento sacrotuberal.', insercao: 'Trato iliotibial e tuberosidade glútea do fêmur.', acao: 'Estende e roda lateralmente o quadril; essencial para subir escadas e levantar da cadeira.', inervacao: 'Nervo glúteo inferior.' },
  'gluteus medius': { resumo: 'Músculo da lateral do quadril, abaixo do glúteo máximo.', origem: 'Face externa do ílio.', insercao: 'Trocanter maior do fêmur.', acao: 'Abduz o quadril e mantém a pelve nivelada ao apoiar em uma perna só.', inervacao: 'Nervo glúteo superior.', clinica: 'Sua fraqueza causa o sinal de Trendelenburg: a pelve cai do lado oposto ao apoio.' },
  'rectus femoris': { resumo: 'Única parte do quadríceps que cruza duas articulações (quadril e joelho).', origem: 'Espinha ilíaca anteroinferior e acima do acetábulo.', insercao: 'Patela e, pelo ligamento da patela, tuberosidade da tíbia.', acao: 'Estende o joelho e flexiona o quadril.', inervacao: 'Nervo femoral (L2–L4).' },
  'vastus lateralis': { resumo: 'Maior parte do quadríceps, na lateral da coxa.', origem: 'Trocanter maior e linha áspera do fêmur.', insercao: 'Patela e tuberosidade da tíbia.', acao: 'Estende o joelho.', inervacao: 'Nervo femoral.', clinica: 'Local comum para injeção intramuscular em bebês.' },
  'vastus medialis': { resumo: 'Parte medial do quadríceps, em forma de gota acima do joelho.', origem: 'Linha intertrocantérica e linha áspera do fêmur.', insercao: 'Patela e tuberosidade da tíbia.', acao: 'Estende o joelho e estabiliza a patela, impedindo que ela escape para fora.', inervacao: 'Nervo femoral.' },
  'vastus intermedius': { resumo: 'Parte profunda do quadríceps, abaixo do reto femoral.', origem: 'Faces anterior e lateral do fêmur.', insercao: 'Patela e tuberosidade da tíbia.', acao: 'Estende o joelho.', inervacao: 'Nervo femoral.' },
  sartorius: { resumo: 'Músculo mais longo do corpo, em faixa, cruzando a coxa na diagonal.', origem: 'Espinha ilíaca anterossuperior.', insercao: 'Face medial da tíbia (pata de ganso).', acao: 'Flexiona, abduz e roda lateralmente o quadril e flexiona o joelho (a posição de sentar de pernas cruzadas).', inervacao: 'Nervo femoral.' },
  gastrocnemius: { resumo: 'Músculo superficial da panturrilha, com duas cabeças.', origem: 'Côndilos medial e lateral do fêmur.', insercao: 'Calcâneo, pelo tendão do calcâneo.', acao: 'Flexão plantar do tornozelo (ficar na ponta dos pés) e flexão do joelho.', inervacao: 'Nervo tibial (S1–S2).' },
  soleus: { resumo: 'Músculo largo e plano, abaixo do gastrocnêmio. Funciona como "bomba" que ajuda o sangue a voltar das pernas.', origem: 'Cabeça e colo da fíbula e linha do músculo sóleo na tíbia.', insercao: 'Calcâneo, pelo tendão do calcâneo.', acao: 'Flexão plantar do tornozelo; mantém a postura em pé.', inervacao: 'Nervo tibial.' },
  'tibialis anterior': { resumo: 'Músculo da frente da perna, palpável ao lado da tíbia.', origem: 'Côndilo lateral e metade superior da face lateral da tíbia.', insercao: 'Cuneiforme medial e base do primeiro metatarsal.', acao: 'Flexão dorsal do tornozelo e inversão do pé.', inervacao: 'Nervo fibular profundo.', clinica: 'Sua paralisia (lesão do nervo fibular) faz o pé arrastar no chão: a marcha escarvante.' },
  'fibularis longus': { resumo: 'Músculo da lateral da perna cujo tendão passa por baixo do pé.', origem: 'Cabeça e face lateral da fíbula.', insercao: 'Cuneiforme medial e base do primeiro metatarsal.', acao: 'Eversão do pé e flexão plantar; sustenta o arco transverso.', inervacao: 'Nervo fibular superficial.' },
  'biceps femoris': { resumo: 'Músculo lateral do grupo dos isquiotibiais, na parte de trás da coxa.', origem: 'Cabeça longa: túber isquiático. Cabeça curta: linha áspera do fêmur.', insercao: 'Cabeça da fíbula.', acao: 'Flexiona o joelho; a cabeça longa também estende o quadril.', inervacao: 'Nervo isquiático (parte tibial na cabeça longa e fibular comum na curta).', clinica: 'Os isquiotibiais são locais frequentes de estiramento em velocistas.' },
  semitendinosus: { resumo: 'Isquiotibial medial com tendão longo e fino.', origem: 'Túber isquiático.', insercao: 'Face medial da tíbia (pata de ganso).', acao: 'Flexiona o joelho e estende o quadril.', inervacao: 'Parte tibial do nervo isquiático.', clinica: 'Seu tendão é muito usado como enxerto na reconstrução do ligamento cruzado anterior.' },
  semimembranosus: { resumo: 'Isquiotibial medial e profundo, de tendão achatado.', origem: 'Túber isquiático.', insercao: 'Côndilo medial da tíbia.', acao: 'Flexiona o joelho e estende o quadril.', inervacao: 'Parte tibial do nervo isquiático.' },
  'adductor magnus': { resumo: 'Maior dos adutores, na face medial da coxa.', origem: 'Ramo isquiopúbico e túber isquiático.', insercao: 'Linha áspera e tubérculo do adutor do fêmur.', acao: 'Aduz o quadril; a parte isquiotibial também estende o quadril.', inervacao: 'Nervo obturatório e parte tibial do isquiático.' },
  'psoas major': { resumo: 'Músculo longo ao lado da coluna lombar; junto com o ilíaco forma o iliopsoas.', origem: 'Corpos e processos transversos das vértebras T12–L5.', insercao: 'Trocanter menor do fêmur.', acao: 'Principal flexor do quadril.', inervacao: 'Ramos anteriores de L1–L3.' },
  supraspinatus: { resumo: 'Músculo do manguito rotador, acima da espinha da escápula.', origem: 'Fossa supraespinal da escápula.', insercao: 'Tubérculo maior do úmero.', acao: 'Inicia a abdução do braço e estabiliza a cabeça do úmero.', inervacao: 'Nervo supraescapular.', clinica: 'Seu tendão é o mais lesado do manguito rotador (síndrome do impacto).' },
  'infraspinatus muscle': { resumo: 'Músculo do manguito rotador, abaixo da espinha da escápula.', origem: 'Fossa infraespinal.', insercao: 'Tubérculo maior do úmero.', acao: 'Roda lateralmente o braço e estabiliza o ombro.', inervacao: 'Nervo supraescapular.' },
  'teres minor': { resumo: 'Pequeno músculo do manguito rotador.', origem: 'Margem lateral da escápula.', insercao: 'Tubérculo maior do úmero.', acao: 'Roda lateralmente o braço.', inervacao: 'Nervo axilar.' },
  subscapularis: { resumo: 'Músculo do manguito rotador na face anterior da escápula.', origem: 'Fossa subescapular.', insercao: 'Tubérculo menor do úmero.', acao: 'Roda medialmente o braço.', inervacao: 'Nervos subescapulares.' },
  'external oblique': { resumo: 'Músculo mais superficial da parede lateral do abdome.', origem: 'Face externa das oito últimas costelas.', insercao: 'Linha alba, tubérculo púbico e crista ilíaca.', acao: 'Flexiona e gira o tronco e comprime o abdome.', inervacao: 'Nervos toracoabdominais (T7–T11) e subcostal.' },

  // ---------------- órgãos ----------------
  stomach: { resumo: 'Bolsa muscular entre o esôfago e o duodeno. Armazena o alimento e o mistura com ácido e enzimas.', irrigacao: 'Ramos do tronco celíaco (artérias gástricas e gastromentais).', clinica: 'A úlcera péptica está ligada à bactéria H. pylori e ao uso de anti-inflamatórios.' },
  esophagus: { resumo: 'Tubo muscular que leva o alimento da faringe ao estômago, atravessando o diafragma.', clinica: 'No refluxo gastroesofágico, o ácido do estômago volta para o esôfago e causa azia.' },
  pancreas: { resumo: 'Glândula atrás do estômago com duas funções: produz enzimas digestivas e hormônios como insulina e glucagon.', irrigacao: 'Artérias pancreaticoduodenais e ramos da artéria esplênica.', clinica: 'A pancreatite aguda é causada principalmente por cálculos biliares e álcool.' },
  gallbladder: { resumo: 'Bolsa sob o fígado que armazena e concentra a bile.', irrigacao: 'Artéria cística.', clinica: 'Os cálculos biliares podem causar cólica e inflamação (colecistite); a dor pode irradiar para o ombro direito.' },
  duodenum: { resumo: 'Primeira parte do intestino delgado, em forma de C. Recebe a bile e o suco pancreático.' },
  appendix: { resumo: 'Tubo estreito e fechado ligado ao ceco, rico em tecido linfoide.', clinica: 'A apendicite começa com dor ao redor do umbigo que migra para a fossa ilíaca direita (ponto de McBurney).' },
  colon: { resumo: 'Parte do intestino grosso que absorve água e sais e forma as fezes.' },
  rectum: { resumo: 'Parte final do intestino grosso, que armazena as fezes antes da evacuação.' },
  tongue: { resumo: 'Órgão muscular da boca que participa da mastigação, deglutição, fala e paladar.', inervacao: 'Motora: nervo hipoglosso (NC XII). Sensibilidade geral: lingual (V3) e glossofaríngeo (IX). Paladar: corda do tímpano (VII) e glossofaríngeo.' },
  kidney: { resumo: 'Órgão em forma de feijão atrás do abdome. Filtra o sangue, produz urina e regula pressão e equilíbrio de sais.', irrigacao: 'Artéria renal, ramo da aorta abdominal.', clinica: 'Os cálculos renais causam dor forte na lombar que irradia para a virilha.' },
  ureter: { resumo: 'Tubo muscular que leva a urina do rim até a bexiga.', clinica: 'Tem três estreitamentos onde os cálculos costumam travar.' },
  'urinary bladder': { resumo: 'Reservatório muscular na pelve que armazena a urina.' },
  spleen: { resumo: 'Órgão linfoide no lado esquerdo do abdome. Filtra o sangue e remove hemácias velhas.', clinica: 'É o órgão abdominal mais lesado em traumas fechados e pode sangrar muito.' },
  trachea: { resumo: 'Tubo que leva o ar da laringe aos brônquios. Anéis de cartilagem em C a mantêm aberta.', clinica: 'Objetos aspirados costumam ir para o brônquio direito, que é mais largo e mais vertical.' },
  'main bronchus': { resumo: 'Primeira divisão da traqueia, que leva o ar a cada pulmão.' },
  epiglottis: { resumo: 'Lâmina de cartilagem que fecha a entrada da laringe durante a deglutição.' },
  'thyroid cartilage': { resumo: 'Maior cartilagem da laringe. Sua proeminência forma o "pomo de Adão".' },
  prostate: { resumo: 'Glândula abaixo da bexiga que envolve a uretra e produz parte do líquido seminal.', clinica: 'A hiperplasia prostática comprime a uretra e dificulta a micção em homens mais velhos.' },
  testis: { resumo: 'Gônada masculina, produz espermatozoides e testosterona.' },
  'adrenal gland': { resumo: 'Glândula sobre cada rim. Produz cortisol, aldosterona e adrenalina.' },
  'pituitary gland': { resumo: 'Glândula do tamanho de uma ervilha sob o encéfalo; controla várias outras glândulas.', clinica: 'Tumores da hipófise podem comprimir o quiasma óptico e causar perda da visão lateral.' },

  // ---------------- coração e vasos ----------------
  'wall of ventricle': { resumo: 'Parede muscular de um ventrículo. A do ventrículo esquerdo é cerca de três vezes mais espessa, porque bombeia para todo o corpo.' },
  'wall of atrium': { resumo: 'Parede de um átrio, a câmara que recebe o sangue que volta ao coração.' },
  'mitral valve': { resumo: 'Valva entre o átrio e o ventrículo esquerdos, com duas válvulas.', clinica: 'O prolapso da valva mitral é uma das alterações valvares mais comuns.' },
  'tricuspid valve': { resumo: 'Valva entre o átrio e o ventrículo direitos, com três válvulas.' },
  'aortic valve': { resumo: 'Valva na saída do ventrículo esquerdo para a aorta, com três válvulas semilunares.', clinica: 'A estenose aórtica é a doença valvar mais comum em idosos.' },
  'coronary artery': { resumo: 'Artéria que irriga o próprio músculo do coração.', clinica: 'A obstrução de uma artéria coronária causa o infarto do miocárdio.' },
  aorta: { resumo: 'Maior artéria do corpo. Sai do ventrículo esquerdo e distribui o sangue oxigenado.', clinica: 'O aneurisma de aorta abdominal pode romper e é uma emergência grave.' },
  'pulmonary trunk': { resumo: 'Grande artéria que sai do ventrículo direito e leva o sangue pobre em oxigênio aos pulmões.' },
  'common carotid artery': { resumo: 'Principal artéria do pescoço, que se divide em carótidas interna (encéfalo) e externa (face).', clinica: 'Placas de gordura na bifurcação carotídea são causa importante de AVC.' },
  'vena cava': { resumo: 'Grande veia que devolve o sangue ao átrio direito.' },
  'femoral artery': { resumo: 'Principal artéria da coxa, continuação da ilíaca externa.', clinica: 'Seu pulso é palpado na virilha e ela é muito usada como acesso para cateterismo.' },
  'brachial artery': { resumo: 'Artéria do braço, continuação da axilar.', clinica: 'É nela que se mede a pressão arterial, com o estetoscópio na fossa cubital.' },
  'radial artery': { resumo: 'Artéria lateral do antebraço.', clinica: 'É onde se sente o pulso no punho.' },
  'great saphenous vein': { resumo: 'Veia superficial mais longa do corpo, do pé até a virilha.', clinica: 'É usada como enxerto em pontes de safena e é a mais afetada por varizes.' },
  'median cubital vein': { resumo: 'Veia superficial na frente do cotovelo, ligando as veias cefálica e basílica.', clinica: 'É a veia mais usada para coleta de sangue.' },
  'internal jugular vein': { resumo: 'Principal veia do pescoço, que drena o encéfalo e a face.', clinica: 'Usada para acesso venoso central.' },

  // ---------------- sistema nervoso ----------------
  cerebellum: { resumo: 'Parte do encéfalo atrás do tronco encefálico que coordena movimento, equilíbrio e postura.', clinica: 'Lesões causam marcha cambaleante e falta de coordenação do mesmo lado.' },
  thalamus: { resumo: 'Centro de retransmissão: quase toda informação sensitiva passa por ele antes de chegar ao córtex.' },
  hypothalamus: { resumo: 'Controla temperatura, fome, sede, sono e a hipófise.' },
  hippocampus: { resumo: 'Estrutura do lobo temporal essencial para formar novas memórias.', clinica: 'É uma das primeiras regiões atingidas na doença de Alzheimer.' },
  amygdala: { resumo: 'Núcleo no lobo temporal ligado às emoções, principalmente ao medo.' },
  'corpus callosum': { resumo: 'Maior feixe de fibras do encéfalo, que conecta os dois hemisférios cerebrais.' },
  'precentral gyrus': { resumo: 'Giro do lobo frontal onde fica o córtex motor primário, que comanda os movimentos voluntários.', clinica: 'Um AVC aqui causa fraqueza no lado oposto do corpo.' },
  'postcentral gyrus': { resumo: 'Giro do lobo parietal onde fica o córtex somatossensitivo primário (tato, dor, temperatura).' },
  'medulla oblongata': { resumo: 'Parte inferior do tronco encefálico, onde ficam centros que controlam respiração e batimentos cardíacos.' },
  pons: { resumo: 'Parte do tronco encefálico entre o mesencéfalo e o bulbo; liga o cerebelo ao restante do encéfalo.' },
  midbrain: { resumo: 'Parte superior do tronco encefálico, envolvida com visão, audição e controle do movimento.' },
  'optic nerve': { resumo: 'Nervo craniano II, leva a informação visual da retina ao encéfalo.', clinica: 'No glaucoma, o aumento da pressão do olho lesa o nervo óptico.' },
  'optic chiasm': { resumo: 'Cruzamento das fibras nasais dos nervos ópticos.', clinica: 'Compressão do quiasma (por tumor da hipófise) causa perda da visão lateral dos dois olhos.' },
  'trochlear nerve': { resumo: 'Nervo craniano IV, o mais fino. Move o músculo oblíquo superior do olho.' },
  insula: { resumo: 'Região do córtex escondida no fundo do sulco lateral, ligada ao paladar e às sensações viscerais.' },
  'caudate nucleus': { resumo: 'Núcleo da base em forma de C que participa do controle do movimento e do aprendizado.' },
  putamen: { resumo: 'Núcleo da base que participa do controle dos movimentos.' },

  // ---------------- olho ----------------
  cornea: { resumo: 'Parte transparente da frente do olho, responsável pela maior parte da focalização da luz.' },
  lens: { resumo: 'Lente biconvexa atrás da íris que ajusta o foco para perto e longe.', clinica: 'A opacificação da lente é a catarata.' },
  iris: { resumo: 'Disco colorido do olho que controla o tamanho da pupila.' },
  'optic part of retina': { resumo: 'Camada do fundo do olho que contém os fotorreceptores (cones e bastonetes).' },
  'calcaneal tendon': { resumo: 'Tendão mais forte do corpo, une gastrocnêmio e sóleo ao calcâneo.', clinica: 'Sua ruptura é comum em esportes de arranque; o paciente não consegue ficar na ponta do pé.' },
};

const KEYS = Object.keys(FICHAS).sort((a, b) => b.length - a.length);

export function fichaFor(englishName: string): Ficha | undefined {
  const base = englishName.toLowerCase().replace(/\b(left|right)\s+/g, '').trim();
  if (FICHAS[base]) return FICHAS[base];
  for (const k of KEYS) if (new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(base)) return FICHAS[k];
  return undefined;
}
