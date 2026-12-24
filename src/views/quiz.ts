import { AtlasScene, loadAtlas, type Atlas, type Especie, type View } from '../atlas/scene';
import type { SystemId } from '../data/systems';
import { carregarFichas } from '../data/especies';
import { esc, icon } from '../ui';

interface Pergunta { nome: string; re: RegExp; slug?: string; vista?: View }
interface Modo { id: string; especie?: Especie; nome: string; desc: string; sistemas: SystemId[]; perguntas: Pergunta[] }

const MODOS: Modo[] = [
  {
    id: 'ossos', nome: 'Ossos', desc: 'Esqueleto', sistemas: ['skeletal'],
    perguntas: [
      { nome: 'o fêmur', re: /^(left|right) femur$/ }, { nome: 'o úmero', re: /^(left|right) humerus$/ },
      { nome: 'a tíbia', re: /^(left|right) tibia$/ }, { nome: 'a fíbula', re: /^(left|right) fibula$/, vista: 'lado' },
      { nome: 'o rádio', re: /^(left|right) radius$/ }, { nome: 'a ulna', re: /^(left|right) ulna$/ },
      { nome: 'a escápula', re: /^(left|right) scapula$/, vista: 'costas' }, { nome: 'a clavícula', re: /^(left|right) clavicle$/ },
      { nome: 'a patela', re: /^(left|right) patella$/ }, { nome: 'o calcâneo', re: /^(left|right) calcaneus$/, vista: 'lado' },
      { nome: 'a mandíbula', re: /^mandible$/ }, { nome: 'o sacro', re: /^sacrum$/, vista: 'costas' },
      { nome: 'o osso do quadril', re: /^(left|right) hip bone$/ }, { nome: 'o osso frontal', re: /^frontal bone$/ },
      { nome: 'o esterno', re: /sternum/ },
    ],
  },
  {
    id: 'musculos', nome: 'Músculos', desc: 'Músculos superficiais', sistemas: ['muscular', 'skeletal'],
    perguntas: [
      { nome: 'o bíceps braquial', re: /biceps brachii/ }, { nome: 'o tríceps braquial', re: /triceps brachii/, vista: 'costas' },
      { nome: 'o deltoide', re: /deltoid/ }, { nome: 'o peitoral maior', re: /pectoralis major/ },
      { nome: 'o trapézio', re: /trapezius/, vista: 'costas' }, { nome: 'o glúteo máximo', re: /gluteus maximus/, vista: 'costas' },
      { nome: 'o reto femoral', re: /rectus femoris/ }, { nome: 'o sartório', re: /sartorius/ },
      { nome: 'o gastrocnêmio', re: /gastrocnemius/, vista: 'costas' }, { nome: 'o tibial anterior', re: /tibialis anterior/ },
      { nome: 'o esternocleidomastóideo', re: /sternocleidomastoid/ }, { nome: 'o sóleo', re: /soleus/, vista: 'lado' },
    ],
  },
  {
    id: 'orgaos', nome: 'Órgãos', desc: 'Tórax e abdome', sistemas: ['digestive', 'respiratory', 'urinary', 'lymphatic', 'cardiac'],
    perguntas: [
      { nome: 'o estômago', re: /^stomach$/ }, { nome: 'o rim', re: /^(left|right) kidney$/, vista: 'costas' },
      { nome: 'o baço', re: /^spleen$/, vista: 'tres-quartos' }, { nome: 'o pâncreas', re: /pancreas/ },
      { nome: 'a bexiga urinária', re: /^urinary bladder$/ }, { nome: 'o esôfago', re: /^esophagus$/ },
      { nome: 'a traqueia', re: /^trachea$/ }, { nome: 'a vesícula biliar', re: /^gallbladder$/ },
      { nome: 'o duodeno', re: /^duodenum$/ }, { nome: 'o colo transverso', re: /^transverse colon$/ },
      { nome: 'o coração', re: /(wall|cavity) of (left|right) (ventricle|atrium)/ }, { nome: 'o intestino delgado', re: /jejunum|ileum/ },
    ],
  },
  ...([['cachorro', 'Cachorro'], ['gato', 'Gato'], ['cavalo', 'Cavalo'], ['vaca', 'Vaca']] as const).map(([especie, nome]): Modo => ({
    id: especie, especie, nome, desc: especie === 'vaca' ? 'Ossos e estômagos' : 'Ossos do animal', sistemas: especie === 'vaca' ? ['skeletal', 'digestive'] : ['skeletal'],
    perguntas: ([
      ['a escápula', 'scapula'], ['o úmero', 'humerus'], ['o rádio', 'radius'], ['a ulna', 'ulna'], ['o carpo', 'carpus'], ['o metacarpo', 'metacarpus'], ['o fêmur', 'femur'], ['a patela', 'patella'], ['a tíbia', 'tibia'],
      ['o tarso', 'tarsus'], ['o metatarso', 'metatarsus'], ['o osso do quadril', 'os-coxae'], ['a mandíbula', 'mandible'], ['o crânio', 'skull'], ['o atlas (C1)', 'atlas'], ['o sacro', 'sacrum'], ['o esterno', 'sternum'],
      ...(especie === 'vaca' ? [['o rúmen', 'rumen'], ['o retículo', 'reticulum'], ['o omaso', 'omasum'], ['o abomaso', 'abomasum']] : []),
    ] as [string, string][]).map(([n, slug]) => ({ nome: n, slug, re: /$^/, vista: 'lado' as View })),
  })),
];
const RODADAS = 10;

// Perguntas erradas voltam primeiro na próxima partida (prática de recuperação).
const CHAVE = 'corpus-erros';
const lerErros = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(CHAVE) ?? '{}'); } catch { return {}; } };
const anotar = (k: string, errou: boolean) => { const e = lerErros(); if (errou) e[k] = Math.min(3, (e[k] ?? 0) + 1); else if (e[k] && --e[k] <= 0) delete e[k]; try { localStorage.setItem(CHAVE, JSON.stringify(e)); } catch { /* sem armazenamento */ } };

export function mountQuiz(root: HTMLElement, inicial = '') {
  root.innerHTML = `
  <section class="atlas quiz">
    <div class="grid-bg"></div>
    <div class="stage"></div>
    <div class="loading"><div class="serif">Montando o corpo…</div><div class="mono muted" data-pct>0%</div><div class="bar"><i></i></div></div>
    <div class="quiz-hud panel" hidden>
      <div class="meta"><span class="mono muted" data-n></span><span class="mono" data-score></span></div>
      <div class="q" data-q></div>
      <div class="quiz-feedback" data-fb>Gire o modelo e toque na estrutura.</div>
      <div class="progress"><i></i></div>
    </div>
    <div class="quiz-start"><div class="box panel"></div></div>
  </section>`;

  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T;
  const hud = $('.quiz-hud'), start = $('.quiz-start'), box = $('.quiz-start .box');
  let scene: AtlasScene | null = null, atlas: Atlas | null = null, ready = false, disposed = false;
  let modo = MODOS.find((m) => m.id === inicial) ?? MODOS[0], fila: Pergunta[] = [], idx = 0, acertos = 0, tentativas = 0, travado = false, timer = 0;

  const pendentes = () => { const e = lerErros(); return modo.perguntas.filter((p) => e[`${modo.id}:${p.nome}`]).length; };
  const telaInicial = () => {
    start.hidden = false; hud.hidden = true;
    box.innerHTML = `<span class="mono eyebrow">Quiz no corpo</span><h1>Onde fica?</h1>
      <p>${RODADAS} perguntas. Gire o modelo e toque na estrutura pedida. Você tem duas chances em cada uma.${pendentes() ? ` <b>${pendentes()} para revisar</b> aparece${pendentes() === 1 ? '' : 'm'} primeiro.` : ''}</p>
      <div class="modes">${MODOS.map((m) => `<button class="mode ${m.id === modo.id ? 'on' : ''}" data-m="${m.id}"><b>${m.nome}</b><small>${m.desc}</small></button>`).join('')}</div>
      <button class="btn primary" data-go ${ready ? '' : 'disabled'}>${icon('target')} ${ready ? 'Começar' : 'Carregando o modelo…'}</button>`;
  };
  box.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const m = t.closest<HTMLElement>('[data-m]');
    if (m) { modo = MODOS.find((x) => x.id === m.dataset.m)!; if ((modo.especie ?? 'humano') !== atlas?.especie) carregar(); else scene?.setVisible(modo.sistemas); telaInicial(); }
    if (t.closest('[data-go]') && ready) comecar();
    if (t.closest('[data-again]')) telaInicial();
  });

  const ids = (p: Pergunta) => atlas!.parts.filter((x) => (p.slug ? x.slug === p.slug : p.re.test(x.name.toLowerCase()))).map((x) => x.id);

  const comecar = () => {
    const erros = lerErros();
    fila = [...modo.perguntas].filter((p) => ids(p).length).map((p) => ({ p, o: Math.random() - (erros[`${modo.id}:${p.nome}`] ?? 0) })).sort((a, b) => a.o - b.o).slice(0, RODADAS).map((x) => x.p);
    idx = 0; acertos = 0; start.hidden = true; hud.hidden = false;
    scene!.setVisible(modo.sistemas);
    pergunta();
  };

  const pergunta = () => {
    const p = fila[idx];
    tentativas = 0; travado = false;
    scene!.setMarks(new Map()); scene!.setSelected([]);
    scene!.setView(p.vista ?? 'frente');
    $('[data-n]').textContent = `Pergunta ${idx + 1} de ${fila.length}`;
    $('[data-score]').textContent = `${acertos} acerto${acertos === 1 ? '' : 's'}`;
    $('[data-q]').innerHTML = `Toque ${p.nome.startsWith('a ') ? 'na' : 'no'} <em>${esc(p.nome.replace(/^(o|a) /, ''))}</em>`;
    const fb = $('[data-fb]'); fb.className = 'quiz-feedback'; fb.textContent = 'Gire o modelo e toque na estrutura.';
    $<HTMLElement>('.progress i').style.width = `${(idx / fila.length) * 100}%`;
  };

  const responder = (id: string | null) => {
    if (!id || travado || start.hidden === false) return;
    const p = fila[idx], certos = ids(p), parte = atlas!.parts.find((x) => x.id === id)!;
    const fb = $('[data-fb]');
    const marks = new Map<string, 'certo' | 'errado' | 'alvo'>();
    if (certos.includes(id) || tentativas) anotar(`${modo.id}:${p.nome}`, !(certos.includes(id) && tentativas === 0));
    if (certos.includes(id)) {
      certos.forEach((c) => marks.set(c, 'certo'));
      acertos += tentativas === 0 ? 1 : 0.5;
      fb.className = 'quiz-feedback ok'; fb.textContent = tentativas === 0 ? 'Isso! Acertou de primeira.' : 'Agora sim. Meio ponto.';
      fim(marks);
    } else if (tentativas === 0) {
      tentativas = 1; marks.set(id, 'errado');
      fb.className = 'quiz-feedback bad'; fb.textContent = `Esse é: ${parte.pt}. Tente mais uma vez.`;
      scene!.setMarks(marks);
    } else {
      marks.set(id, 'errado'); certos.forEach((c) => marks.set(c, 'alvo'));
      fb.className = 'quiz-feedback bad'; fb.textContent = `Não foi dessa vez. Está piscando onde fica.`;
      fim(marks, true);
    }
  };

  const fim = (marks: Map<string, 'certo' | 'errado' | 'alvo'>, mostrar = false) => {
    travado = true; scene!.setMarks(marks);
    if (mostrar) scene!.frameParts(ids(fila[idx]));
    timer = window.setTimeout(() => { idx++; if (idx < fila.length) pergunta(); else resultado(); }, mostrar ? 2400 : 1300);
  };

  const resultado = () => {
    scene!.setMarks(new Map());
    hud.hidden = true; start.hidden = false;
    const pct = Math.round((acertos / fila.length) * 100);
    const frase = pct >= 90 ? 'Excelente. Você conhece bem esse sistema.' : pct >= 60 ? 'Bom resultado. Revise as que errou no atlas.' : 'Vale explorar o atlas e tentar de novo.';
    box.innerHTML = `<span class="mono eyebrow">${modo.nome} · resultado</span><div class="score-big">${pct}%</div>
      <p>${acertos.toLocaleString('pt-BR')} de ${fila.length} pontos. ${frase}</p>
      <div class="hero-cta" style="justify-content:center;margin-top:18px"><button class="btn primary" data-again>${icon('reset')} Jogar de novo</button><a class="btn" href="${modo.especie ? `#/animais/${modo.especie}` : '#/atlas'}">${icon('body')} Revisar no atlas</a></div>`;
  };

  let pedido = 0;
  const erro = (m: string) => { const l = $('.loading'); l.hidden = false; l.innerHTML = `<div class="serif">Algo deu errado</div><p class="muted">${esc(m)}</p><button class="btn primary" onclick="location.reload()">Tentar de novo</button>`; };
  const carregar = () => {
    const n = ++pedido, especie = modo.especie ?? 'humano';
    scene?.dispose(); scene = null; atlas = null; ready = false; fila = [];
    $('.loading').hidden = false;
    loadAtlas(especie).then(async (a) => {
      if (especie !== 'humano') await carregarFichas(a);
      if (disposed || n !== pedido) return;
      atlas = a;
      scene = new AtlasScene($('.stage'), a, {
        onProgress: (k) => { $('[data-pct]').textContent = `${k}%`; $('.loading .bar i').style.width = `${k}%`; },
        onReady: () => { $('.loading').hidden = true; ready = true; if (!start.hidden) telaInicial(); },
        onError: erro,
        onSelect: responder,
      });
      scene.setVisible(modo.sistemas);
      scene.setFocus(false);
      scene.setMargens({ t: innerWidth < 760 ? 16 : 200, b: 20 });
    }).catch((e) => { if (!disposed) erro(String((e as Error).message ?? e)); });
  };
  telaInicial(); carregar();

  return () => { disposed = true; clearTimeout(timer); scene?.dispose(); };
}
