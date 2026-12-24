import { AtlasScene, loadAtlas, type Atlas, type Especie, type Part, type View, type PoseParcial } from '../atlas/scene';
import { JUNTAS } from '../atlas/pose';
import { NOMES, limitarAoLeve, preferencia, qualidade, setPreferencia, travouAntes, type Preferencia } from '../atlas/qualidade';
import { SYSTEMS, SYSTEM_BY_ID, DEFAULT_VISIBLE, PRESETS, type SystemId } from '../data/systems';
import { ANIMAIS, FIDELIDADE, VISIVEL_ANIMAL, carregarFichas, equivalente, infoAnimal, temEquivalente, type Fichas } from '../data/especies';
import { INFO_JUNTAS } from '../data/juntas';
import { fichaFor } from '../data/fichas';
import { explicar } from '../data/funcao';
import { esc, icon, norm } from '../ui';

const VIEWS: [View, string][] = [['frente', 'Frente'], ['tres-quartos', '3/4'], ['lado', 'Lado'], ['costas', 'Costas']];
type Lado = 'ambos' | 'E' | 'D';

export function mountAtlas(root: HTMLElement, especie: Especie = 'humano', initialId = '', modo = '') {
  const humano = especie === 'humano', animal = infoAnimal(especie);
  const BASE = humano ? '#/atlas' : `#/animais/${especie}`;
  const PADRAO = humano ? DEFAULT_VISIBLE : VISIVEL_ANIMAL;
  root.innerHTML = `
  <section class="atlas">
    <div class="grid-bg"></div>
    <div class="stage"></div>
    <div class="loading"><div class="serif">${humano ? 'Montando o corpo…' : `Montando ${animal!.id === 'vaca' ? 'a vaca' : `o ${animal!.nome.toLowerCase()}`}…`}</div><div class="mono muted" data-pct>0%</div><div class="bar"><i></i></div></div>
    <aside class="side panel" aria-label="Sistemas e busca">
      <div class="side-head">
        <div class="search">${icon('search')}<input type="search" placeholder="${humano ? 'Buscar: fêmur, bíceps, aorta…' : 'Buscar: fêmur, estômago…'}" aria-label="Buscar estrutura" autocomplete="off" /><div class="results" hidden></div></div>
      </div>
      <div class="side-body">
        <div class="especies">${[['humano', 'Humano'], ...ANIMAIS.map((a) => [a.id, a.nome])].map(([id, n]) => `<a class="chip ${id === especie ? 'on' : ''}" href="${id === 'humano' ? '#/atlas' : `#/animais/${id}`}">${n}</a>`).join('')}</div>
        <div class="mono muted">Atalhos</div>
        <div class="presets"></div>
        <div class="systems"></div>
        <div class="mono group-title">Qualidade do 3D</div>
        <div class="quali">${(Object.keys(NOMES) as Preferencia[]).map((q) => `<button class="chip ${q === preferencia() ? 'on' : ''}" data-quali="${q}">${NOMES[q]}</button>`).join('')}</div>
        <p class="quali-nota">Em uso: <b>${NOMES[qualidade()].toLowerCase()}</b>. Se o aparelho esquentar ou travar, escolha Leve.</p>
      </div>
    </aside>
    <div class="mobile-sys"></div>
    <aside class="inspector panel" aria-live="polite"></aside>
    <div class="pose panel" hidden>
      <div class="pose-head"><b>Mexer as articulações</b><button class="icon-btn" data-act="pose" title="Fechar">${icon('x')}</button></div>
      <div class="seg lados">${([['ambos', 'Os dois lados'], ['E', 'Esquerdo'], ['D', 'Direito']] as const).map(([l, n]) => `<button data-lado="${l}" class="${l === 'ambos' ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="pose-lista">${INFO_JUNTAS.map((j) => `<label class="pose-row"><span><b>${j.nome}</b><small>${j.dica}</small></span><output data-out="${j.id}">0°</output><input type="range" min="0" max="${j.max}" value="0" step="1" data-pose="${j.id}" aria-label="${j.nome}" /></label>`).join('')}</div>
      <p class="pose-motor" hidden><i></i><span></span></p>
      <div class="pose-actions"><button class="btn sm" data-act="anima">${icon('play')}<span>Animar</span></button><button class="btn sm" data-act="zera">${icon('reset')}<span>Esticar tudo</span></button></div>
      <p class="pose-note">Em dourado: os músculos que fazem o movimento. Toque em qualquer parte para ver o que ela faz.</p>
    </div>
    <div class="toolbar panel">
      <div class="seg views"></div>
      <span class="sep"></span>
      <button class="icon-btn hide-m" data-act="zoomin" title="Aproximar">${icon('plus')}</button>
      <button class="icon-btn hide-m" data-act="zoomout" title="Afastar">${icon('minus')}</button>
      ${humano ? `<button class="btn sm pose-btn" data-act="pose" title="Dobrar as articulações">${icon('joint')}<span>Mexer</span></button>` : ''}
      <button class="icon-btn" data-act="focus" title="Modo foco: escurece o resto">${icon('focus')}</button>
      <button class="icon-btn" data-act="reset" title="Recomeçar">${icon('reset')}</button>
    </div>
    <div class="aviso" hidden></div>
  </section>`;
  const $ = <T extends Element>(s: string) => root.querySelector(s) as T;
  const stage = $<HTMLDivElement>('.stage');
  let scene: AtlasScene | null = null;
  let atlas: Atlas | null = null;
  let fichas: Fichas | null = null;
  let visible: SystemId[] = [...PADRAO];
  let selected: Part | null = null;
  let isolate = false, focus = true, view: View = humano ? 'tres-quartos' : 'lado', avisoT = 0;
  let disposed = false;
  const tip = document.createElement('div'); tip.className = 'hover-tip'; tip.hidden = true; root.querySelector('.atlas')!.appendChild(tip);
  const label = document.createElement('div'); label.className = 'label3d'; label.hidden = true; label.innerHTML = '<span class="mono"></span>'; root.querySelector('.atlas')!.appendChild(label);

  const aviso = (t: string, ms = 5000) => { const a = $<HTMLElement>('.aviso'); clearTimeout(avisoT); a.hidden = !t; a.textContent = t; if (t && ms) avisoT = window.setTimeout(() => (a.hidden = true), ms); };
  const presets = () => PRESETS.map((p) => ({ ...p, sistemas: p.id === 'tudo' && !humano ? [...VISIVEL_ANIMAL] : p.sistemas.filter((s) => atlas!.parts.some((x) => x.system === s)) })).filter((p) => humano || (p.sistemas.length > 1 || p.id === 'ossos'))
    .filter((p, i, l) => l.findIndex((q) => q.sistemas.join() === p.sistemas.join()) === i).map((p) => (p.id === 'tudo' && !humano ? { ...p, nome: 'Animal inteiro' } : p));
  // ---------- painel de sistemas ----------
  const renderSystems = () => {
    if (!atlas) return;
    const counts = new Map<SystemId, number>();
    atlas.parts.forEach((p) => counts.set(p.system, (counts.get(p.system) ?? 0) + 1));
    const groups = ['Locomotor', 'Circulação', 'Órgãos', 'Controle'] as const;
    $('.systems').innerHTML = groups.map((g) => `<div class="mono group-title">${g}</div>` + SYSTEMS.filter((s) => s.grupo === g && counts.has(s.id)).map((s) => `
      <button class="sys ${visible.includes(s.id) ? 'on' : ''}" data-sys="${s.id}" aria-pressed="${visible.includes(s.id)}">
        <span class="sw" style="background:${s.cor}"></span>${s.nome}<span class="count">${counts.get(s.id) ?? 0}</span><span class="tog"></span>
      </button>`).join('')).join('');
    const active = presets().find((p) => p.sistemas.length === visible.length && p.sistemas.every((s) => visible.includes(s)))?.id;
    const chips = presets().map((p) => `<button class="chip ${p.id === active ? 'on' : ''}" data-preset="${p.id}">${p.nome}</button>`).join('');
    $('.presets').innerHTML = chips;
    $('.mobile-sys').innerHTML = chips + `<button class="chip" data-open-side>${icon('search')} Buscar e sistemas</button>`;
  };
  const applyVisible = () => { scene?.setVisible(visible); renderSystems(); };
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const sys = t.closest<HTMLElement>('[data-sys]');
    if (sys) { const id = sys.dataset.sys as SystemId; visible = visible.includes(id) ? visible.filter((v) => v !== id) : [...visible, id]; applyVisible(); }
    const pre = t.closest<HTMLElement>('[data-preset]');
    if (pre) { visible = [...presets().find((p) => p.id === pre.dataset.preset)!.sistemas]; applyVisible(); $('.side').classList.remove('sheet-open'); }
    if (t.closest('[data-open-side]')) { $('.side').classList.add('sheet-open'); ($('.search input') as HTMLInputElement).focus(); }
    const act = t.closest<HTMLElement>('[data-act]')?.dataset.act;
    if (act === 'zoomin') scene?.zoom(0.75);
    if (act === 'zoomout') scene?.zoom(1.33);
    const q = t.closest<HTMLElement>('[data-quali]')?.dataset.quali as Preferencia | undefined;
    if (q) { setPreferencia(q); location.reload(); }
    const ld = t.closest<HTMLElement>('[data-lado]')?.dataset.lado as Lado | undefined;
    if (ld) { lado = ld; root.querySelectorAll<HTMLElement>('[data-lado]').forEach((b) => b.classList.toggle('on', b.dataset.lado === ld)); mostrarPose(); if (junta) destacar(junta); }
    if (act === 'pose') togglePose();
    if (act === 'anima') toggleAnim();
    if (act === 'zera') { stopAnim(); setPose(Object.fromEntries([...JUNTAS, 'pescoco'].map((j) => [j, 0])) as PoseParcial); destacar(null); }
    if (act === 'focus') { focus = !focus; scene?.setFocus(focus); syncToolbar(); }
    if (act === 'reset') { select(null); isolate = false; scene?.setIsolate(false); visible = [...PADRAO]; applyVisible(); setView(humano ? 'tres-quartos' : 'lado'); }
    const v = t.closest<HTMLElement>('[data-view]')?.dataset.view as View | undefined;
    if (v) setView(v);
  });
  // ---------- articulações ----------
  const posePanel = $<HTMLDivElement>('.pose');
  let animRaf = 0, animT = 0, lado: Lado = 'ambos', junta: string | null = null;
  const mostrarPose = () => {
    const cur = scene?.getPose(); if (!cur) return;
    INFO_JUNTAS.forEach((j) => {
      const par = j.id === 'pescoco' ? cur.pescoco : cur[j.id][lado === 'D' ? 1 : 0], v = Math.round(par);
      const inp = posePanel.querySelector<HTMLInputElement>(`[data-pose=${j.id}]`)!; inp.value = String(v);
      inp.style.setProperty('--p', `${(v / j.max) * 100}%`);
      posePanel.querySelector(`[data-out=${j.id}]`)!.textContent = `${v}°`;
    });
  };
  const setPose = (p: PoseParcial) => { scene?.setPose(p); mostrarPose(); };
  /** pinta de dourado quem faz o movimento */
  const destacar = (id: string | null) => {
    junta = id;
    const info = INFO_JUNTAS.find((j) => j.id === id), nota = posePanel.querySelector<HTMLElement>('.pose-motor')!;
    nota.hidden = !info;
    if (!info || !atlas) { scene?.setMarks(new Map()); return; }
    nota.querySelector('span')!.textContent = `Quem faz: ${info.dica.toLowerCase()}`;
    const fora = lado === 'E' ? /right/i : lado === 'D' ? /left/i : null;
    scene?.setMarks(new Map(atlas.parts.filter((x) => x.system === 'muscular' && info.motor.test(x.name) && !fora?.test(x.name)).map((x) => [x.id, 'alvo'] as const)));
  };
  const togglePose = (on = posePanel.hidden) => {
    if (!humano) return;
    posePanel.hidden = !on; $('[data-act=pose].pose-btn').classList.toggle('on', on); if (!on && junta) destacar(null);
    if (on) { insp.classList.remove('open'); margens(); setView(view === 'frente' || view === 'costas' ? 'lado' : view); } else margens();
  };
  const stopAnim = () => { cancelAnimationFrame(animRaf); animRaf = 0; $('[data-act=anima]').innerHTML = `${icon('play')}<span>Animar</span>`; };
  const toggleAnim = () => {
    if (animRaf) return stopAnim();
    $('[data-act=anima]').innerHTML = `${icon('pause')}<span>Parar</span>`; destacar(null);
    let last = performance.now();
    const step = (t: number) => {
      animT += (t - last) / 1000; last = t;
      const k = (1 - Math.cos(animT * 1.6)) / 2, k2 = (1 - Math.cos(animT * 1.6 + 1.2)) / 2;
      setPose({ cotovelo: [k * 125, k2 * 125], ombro: [k * 45, k2 * 45], joelho: [k2 * 95, k * 95], quadril: [k2 * 55, k * 55], tornozelo: [k * 25, k2 * 25] });
      animRaf = requestAnimationFrame(step);
    };
    animRaf = requestAnimationFrame(step);
  };
  posePanel.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement; if (!t.dataset.pose) return;
    stopAnim();
    const id = t.dataset.pose, v = +t.value, atual = scene?.getPose();
    if (id === 'pescoco') setPose({ pescoco: v });
    else if (atual) { const [e0, d0] = atual[id as (typeof JUNTAS)[number]]; setPose({ [id]: [lado === 'D' ? e0 : v, lado === 'E' ? d0 : v] } as PoseParcial); }
    if (junta !== id) destacar(id);
  });

  /** conta quanto cada painel cobre, para o modelo ficar sempre à vista */
  const margens = () => {
    const mob = innerWidth < 760, H = stage.clientHeight || innerHeight;
    const aberto = insp.classList.contains('open'), pose = !posePanel.hidden;
    if (!mob) { scene?.setMargens({ t: 72, b: 76, l: 324, r: aberto || pose ? 380 : 20 }); return; }
    const alt = pose ? posePanel.offsetHeight + 70 : aberto ? Math.min(insp.offsetHeight + 12, H * 0.62) : 74;
    scene?.setMargens({ t: 112, b: alt, l: 6, r: 6 });
  };
  const FUNDO: SystemId[] = ['cardiac', 'arterial', 'venous', 'nervous', 'respiratory', 'digestive', 'urinary', 'reproductive', 'lymphatic', 'endocrine'];
  /** quem chega por busca ou link precisa enxergar a estrutura: liga o sistema dela e abre caminho */
  const revelar = (p: Part) => {
    if (!visible.includes(p.system)) visible = [...visible, p.system];
    if (FUNDO.includes(p.system) && visible.includes('muscular')) { visible = visible.filter((s) => s !== 'muscular' && s !== 'integumentary'); aviso('Escondi os músculos para esta parte aparecer.'); }
    applyVisible();
  };
  const setView = (v: View) => { view = v; scene?.setView(v); syncToolbar(); };
  const syncToolbar = () => {
    $('.views').innerHTML = VIEWS.map(([id, n]) => `<button data-view="${id}" class="${id === view ? 'on' : ''}">${n}</button>`).join('');
    $('[data-act=focus]').classList.toggle('on', focus);
  };
  syncToolbar();

  // ---------- busca ----------
  const input = $<HTMLInputElement>('.search input');
  const results = $<HTMLDivElement>('.results');
  let hits: Part[] = [], cursor = 0;
  const search = () => {
    const q = norm(input.value.trim());
    if (!atlas || q.length < 2) { results.hidden = true; return; }
    const words = q.split(/\s+/);
    const scored = atlas.parts.map((p) => {
      const pt = norm(p.pt), en = norm(p.name);
      if (!words.every((w) => pt.includes(w) || en.includes(w))) return null;
      const score = (pt.startsWith(q) ? 0 : pt.includes(q) ? 1 : 2) + pt.length / 200 + (/(esquerdo)/.test(pt) ? 0.001 : 0);
      return { p, score };
    }).filter(Boolean) as { p: Part; score: number }[];
    scored.sort((a, b) => a.score - b.score);
    hits = scored.slice(0, 30).map((s) => s.p); cursor = 0;
    results.hidden = false;
    results.innerHTML = hits.length ? hits.map((p, i) => `<button data-hit="${i}" class="${i === cursor ? 'on' : ''}"><b><span class="dot" style="background:${SYSTEM_BY_ID[p.system].cor}"></span>${esc(p.pt)}</b><small>${esc(p.name)} · ${SYSTEM_BY_ID[p.system].nome}</small></button>`).join('')
      : `<button disabled><small>Nada encontrado para “${esc(input.value)}”.</small></button>`;
  };
  input.addEventListener('input', search);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cursor = (cursor + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % Math.max(1, hits.length); results.querySelectorAll('[data-hit]').forEach((b, i) => b.classList.toggle('on', i === cursor)); }
    if (e.key === 'Enter' && hits[cursor]) pickHit(hits[cursor]);
    if (e.key === 'Escape') { results.hidden = true; input.blur(); }
  });
  results.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-hit]'); if (b) pickHit(hits[+b.dataset.hit!]); });
  const pickHit = (p: Part) => {
    results.hidden = true; input.value = ''; $('.side').classList.remove('sheet-open');
    revelar(p); select(p, true);
  };

  // ---------- inspetor ----------
  const insp = $<HTMLElement>('.inspector');
  const select = (p: Part | null, frame = false) => {
    selected = p;
    scene?.setSelected(p ? [p.id] : []);
    if (!p) { insp.classList.remove('open'); margens(); label.hidden = true; if (isolate) { isolate = false; scene?.setIsolate(false); } history.replaceState(null, '', BASE); return; }
    history.replaceState(null, '', `${BASE}/${encodeURIComponent(p.id)}`);
    enquadrarDepois = frame || isolate;
    if (isolate) scene?.setIsolate(true);
    const sys = SYSTEM_BY_ID[p.system];
    if (!humano) return inspAnimal(p, sys);
    const f = fichaFor(p.name);
    const g = explicar(p);
    const faz = f?.acao ?? g.faz;
    const row = (k: string, v?: string) => (v ? `<div><dt class="mono">${k}</dt><dd>${esc(v)}</dd></div>` : '');
    const facts = f ? [row('Origem', f.origem), row('Inserção', f.insercao), row('Inervação', f.inervacao), row('Irrigação', f.irrigacao), row('Articula-se com', f.articula)].join('') : '';
    insp.innerHTML = `
      <div class="insp-head">
        <span class="sysbadge mono"><i style="background:${sys.cor}"></i>${sys.nome}</span>
        <h2>${esc(p.pt)}</h2>
        <div class="en">${esc(p.name)}</div>
        <button class="icon-btn close" data-close title="Fechar">${icon('x')}</button>
      </div>
      <div class="insp-actions">
        <button class="btn sm ${isolate ? 'on' : ''}" data-isolate>${icon('isolate')} ${isolate ? 'Mostrar tudo' : 'Isolar'}</button>
        <button class="btn sm" data-frame>${icon('focus')} Centralizar</button>
        <button class="btn sm" data-copy>${icon('arrow')} Compartilhar</button>
      </div>
      <div class="insp-body">
        <div class="faz"><span class="mono">O que faz</span><p>${esc(faz)}</p></div>
        <p>${esc(f?.resumo ?? g.resumo)}</p>
        ${facts ? `<dl class="facts">${facts}</dl>` : ''}
        ${f?.clinica ? `<div class="clinic"><span class="mono">Correlação clínica</span><p>${esc(f.clinica)}</p></div>` : ''}
        ${!f ? `<p class="review-note">Explicação gerada pelo tipo e pela região da estrutura. A ficha detalhada (origem, inserção, inervação) ainda vai ser escrita.</p>` : ''}
        <div class="ask"><b>${icon('spark')} Tutor com IA <span class="mono" style="color:var(--gold)">em breve</span></b>
          <p>Pergunte qualquer coisa sobre esta estrutura e receba a resposta apontando no modelo.</p>
          <div class="qs"><span class="chip">O que acontece se lesionar?</span><span class="chip">Como cai na prova?</span></div></div>
        <p class="review-note">Nome traduzido automaticamente do inglês e conteúdo gerado para o protótipo. Revisão por professor de anatomia pendente.</p>
      </div>`;
    abrirInsp(p);
  };
  let enquadrarDepois = false;
  const abrirInsp = (p: Part) => {
    insp.scrollTop = 0; insp.classList.add('open'); if (innerWidth < 760) togglePose(false);
    margens(); if (enquadrarDepois) scene?.frameParts([p.id]);
    (label.firstElementChild as HTMLElement).textContent = p.pt.replace(/ \(lado (esquerdo|direito)\)/, '');
  };
  const inspAnimal = (p: Part, sys: (typeof SYSTEMS)[number]) => {
    const f = fichas?.fichas[p.slug!];
    const row = (k: string, v?: string) => (v ? `<div><dt class="mono">${k}</dt><dd>${esc(v)}</dd></div>` : '');
    const facts = f ? [row('Origem', f.o), row('Inserção', f.i), row('Inervação', f.n)].join('') : '';
    const doencas = (f?.d ?? []).map((d) => fichas!.doencas[d]).filter((d) => d?.t);
    insp.innerHTML = `
      <div class="insp-head">
        <span class="sysbadge mono"><i style="background:${sys.cor}"></i>${sys.nome} · ${animal!.nome}</span>
        <h2>${esc(p.pt)}</h2>
        <div class="en">${esc(p.name)}</div>
        <button class="icon-btn close" data-close title="Fechar">${icon('x')}</button>
      </div>
      <div class="insp-actions">
        <button class="btn sm ${isolate ? 'on' : ''}" data-isolate>${icon('isolate')} ${isolate ? 'Mostrar tudo' : 'Isolar'}</button>
        <button class="btn sm" data-frame>${icon('focus')} Centralizar</button>
        ${temEquivalente(p.slug) ? `<button class="btn sm" data-humano>${icon('body')} Ver no humano</button>` : ''}
      </div>
      <div class="insp-body">
        <div class="faz"><span class="mono">${f?.a ? 'O que faz' : 'O que é'}</span><p>${esc(f?.a || f?.r || sys.descricao)}</p></div>
        ${f?.a && f.r ? `<p>${esc(f.r)}</p>` : ''}
        ${f?.k?.length ? `<ul class="pontos">${f.k.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}
        ${facts ? `<dl class="facts">${facts}</dl>` : ''}
        ${f?.g ? `<details><summary>Descrição completa</summary><p>${esc(f.g)}</p></details>` : ''}
        ${f?.c ? `<details><summary>Importância clínica</summary><p>${esc(f.c)}</p></details>` : ''}
        ${doencas.length ? `<div class="clinic"><span class="mono">Doenças ligadas a esta parte</span>${doencas.map((d) => `<details><summary>${esc(d.t)}</summary><p>${esc(d.r)}</p></details>`).join('')}</div>` : ''}
        <p class="review-note">${FIDELIDADE[p.fid ?? ''] ?? ''}. Texto do Vet Atlas (CC BY-SA 4.0) traduzido automaticamente. Não foi revisado por veterinário e não serve para diagnóstico.</p>
      </div>`;
    abrirInsp(p);
  };
  insp.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-close]')) select(null);
    if (t.closest('[data-humano]') && selected) loadAtlas('humano').then((h) => { const e = equivalente(h, selected!.slug!); if (e) location.hash = `#/atlas/${encodeURIComponent(e.id)}`; });
    if (t.closest('[data-frame]') && selected) scene?.frameParts([selected.id]);
    if (t.closest('[data-isolate]') && selected) { isolate = !isolate; scene?.setIsolate(isolate); if (!isolate) scene?.setView(view); select(selected); }
    if (t.closest('[data-copy]') && selected) { navigator.clipboard?.writeText(location.href).catch(() => {}); const b = t.closest('[data-copy]')!; b.innerHTML = `${icon('arrow')} Link copiado`; }
  });
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && document.activeElement !== input) select(null); };
  addEventListener('keydown', onKey);

  // ---------- etiqueta que acompanha a estrutura ----------
  let raf = 0;
  const follow = () => {
    raf = requestAnimationFrame(follow);
    if (!scene || !selected || innerWidth < 760) { label.hidden = true; return; }
    const s = scene.screenOf(selected.id);
    if (!s) { label.hidden = true; return; }
    label.hidden = false; label.style.left = `${s.x}px`; label.style.top = `${s.y - 6}px`;
  };
  follow();

  // ---------- inicia ----------
  const erro = (m: string) => {
    let l = root.querySelector<HTMLElement>('.loading');
    if (!l) { l = document.createElement('div'); l.className = 'loading'; root.querySelector('.atlas')!.appendChild(l); }
    l.innerHTML = `<div class="serif">O 3D parou</div><p class="muted">${esc(m)}</p><button class="btn primary" data-leve>Abrir no modo leve</button>`;
    l.querySelector('[data-leve]')!.addEventListener('click', () => { limitarAoLeve(); location.reload(); });
  };
  loadAtlas(especie).then(async (a) => {
    if (!humano) fichas = await carregarFichas(a);
    if (disposed) return;
    atlas = a; renderSystems();
    visible = visible.filter((s) => a.parts.some((p) => p.system === s));
    scene = new AtlasScene(stage, a, {
      onBusy: (on) => aviso(on ? 'Carregando mais estruturas…' : '', 0),
      onProgress: (n) => { ($('[data-pct]') as HTMLElement).textContent = `${n}%`; ($('.loading .bar i') as HTMLElement).style.width = `${n}%`; },
      onReady: () => {
        root.querySelector('.loading')?.remove();
        if (!humano) scene?.setView('lado', true);
        if (travouAntes()) aviso('Na última vez o aparelho não aguentou, então abri no modo leve.', 7000);
        if (modo === 'mover') { togglePose(true); setTimeout(() => !animRaf && toggleAnim(), 600); }
        if (initialId) { const p = a.parts.find((x) => x.id === initialId); if (p) { revelar(p); select(p, true); } }
      },
      onError: erro,
      onSelect: (id) => select(id ? a.parts.find((p) => p.id === id) ?? null : null),
      onHover: (id, x, y) => {
        if (!id) { tip.hidden = true; return; }
        const p = a.parts.find((q) => q.id === id)!;
        tip.hidden = false; tip.innerHTML = `${esc(p.pt)}<small>${SYSTEM_BY_ID[p.system].nome}</small>`;
        tip.style.left = `${x}px`; tip.style.top = `${y}px`;
      },
    });
    scene.setVisible(visible); scene.setFocus(focus); margens();
  }).catch((e) => { if (!disposed) erro((e as Error).message); });

  return () => { disposed = true; clearTimeout(avisoT); cancelAnimationFrame(raf); removeEventListener('keydown', onKey); cancelAnimationFrame(animRaf); scene?.dispose(); };
}
