import { AtlasScene, loadAtlas, type Atlas, type Part, type View } from '../atlas/scene';
import { SYSTEMS, SYSTEM_BY_ID, DEFAULT_VISIBLE, PRESETS, type SystemId } from '../data/systems';
import { fichaFor } from '../data/fichas';
import { esc, icon, norm } from '../ui';

const VIEWS: [View, string][] = [['frente', 'Frente'], ['tres-quartos', '3/4'], ['lado', 'Lado'], ['costas', 'Costas']];

export function mountAtlas(root: HTMLElement, initialId = '') {
  root.innerHTML = `
  <section class="atlas">
    <div class="grid-bg"></div>
    <div class="stage"></div>
    <div class="loading"><div class="serif">Montando o corpo…</div><div class="mono muted" data-pct>0%</div><div class="bar"><i></i></div></div>
    <aside class="side panel" aria-label="Sistemas e busca">
      <div class="side-head">
        <div class="search">${icon('search')}<input type="search" placeholder="Buscar: fêmur, bíceps, aorta…" aria-label="Buscar estrutura" autocomplete="off" /><div class="results" hidden></div></div>
      </div>
      <div class="side-body">
        <div class="mono muted">Atalhos</div>
        <div class="presets"></div>
        <div class="systems"></div>
      </div>
    </aside>
    <div class="mobile-sys"></div>
    <aside class="inspector panel" aria-live="polite"></aside>
    <div class="toolbar panel">
      <div class="seg views"></div>
      <span class="sep"></span>
      <button class="icon-btn hide-m" data-act="zoomin" title="Aproximar">${icon('plus')}</button>
      <button class="icon-btn hide-m" data-act="zoomout" title="Afastar">${icon('minus')}</button>
      <button class="icon-btn" data-act="focus" title="Modo foco: escurece o resto">${icon('focus')}</button>
      <button class="icon-btn" data-act="reset" title="Recomeçar">${icon('reset')}</button>
    </div>
  </section>`;
  const $ = <T extends Element>(s: string) => root.querySelector(s) as T;
  const stage = $<HTMLDivElement>('.stage');
  let scene: AtlasScene | null = null;
  let atlas: Atlas | null = null;
  let visible: SystemId[] = [...DEFAULT_VISIBLE];
  let selected: Part | null = null;
  let isolate = false, focus = true, view: View = 'tres-quartos';
  let disposed = false;
  const tip = document.createElement('div'); tip.className = 'hover-tip'; tip.hidden = true; root.querySelector('.atlas')!.appendChild(tip);
  const label = document.createElement('div'); label.className = 'label3d'; label.hidden = true; label.innerHTML = '<span class="mono"></span>'; root.querySelector('.atlas')!.appendChild(label);

  // ---------- painel de sistemas ----------
  const renderSystems = () => {
    if (!atlas) return;
    const counts = new Map<SystemId, number>();
    atlas.parts.forEach((p) => counts.set(p.system, (counts.get(p.system) ?? 0) + 1));
    const groups = ['Locomotor', 'Circulação', 'Órgãos', 'Controle'] as const;
    $('.systems').innerHTML = groups.map((g) => `<div class="mono group-title">${g}</div>` + SYSTEMS.filter((s) => s.grupo === g).map((s) => `
      <button class="sys ${visible.includes(s.id) ? 'on' : ''}" data-sys="${s.id}" aria-pressed="${visible.includes(s.id)}">
        <span class="sw" style="background:${s.cor}"></span>${s.nome}<span class="count">${counts.get(s.id) ?? 0}</span><span class="tog"></span>
      </button>`).join('')).join('');
    const active = PRESETS.find((p) => p.sistemas.length === visible.length && p.sistemas.every((s) => visible.includes(s)))?.id;
    const chips = PRESETS.map((p) => `<button class="chip ${p.id === active ? 'on' : ''}" data-preset="${p.id}">${p.nome}</button>`).join('');
    $('.presets').innerHTML = chips;
    $('.mobile-sys').innerHTML = chips + `<button class="chip" data-open-side>${icon('search')} Buscar e sistemas</button>`;
  };
  const applyVisible = () => { scene?.setVisible(visible); renderSystems(); };
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const sys = t.closest<HTMLElement>('[data-sys]');
    if (sys) { const id = sys.dataset.sys as SystemId; visible = visible.includes(id) ? visible.filter((v) => v !== id) : [...visible, id]; applyVisible(); }
    const pre = t.closest<HTMLElement>('[data-preset]');
    if (pre) { visible = [...PRESETS.find((p) => p.id === pre.dataset.preset)!.sistemas]; applyVisible(); $('.side').classList.remove('sheet-open'); }
    if (t.closest('[data-open-side]')) { $('.side').classList.add('sheet-open'); ($('.search input') as HTMLInputElement).focus(); }
    const act = t.closest<HTMLElement>('[data-act]')?.dataset.act;
    if (act === 'zoomin') scene?.zoom(0.75);
    if (act === 'zoomout') scene?.zoom(1.33);
    if (act === 'focus') { focus = !focus; scene?.setFocus(focus); syncToolbar(); }
    if (act === 'reset') { select(null); isolate = false; scene?.setIsolate(false); visible = [...DEFAULT_VISIBLE]; applyVisible(); setView('tres-quartos'); }
    const v = t.closest<HTMLElement>('[data-view]')?.dataset.view as View | undefined;
    if (v) setView(v);
  });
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
    if (!visible.includes(p.system)) { visible = [...visible, p.system]; applyVisible(); }
    select(p, true);
  };

  // ---------- inspetor ----------
  const insp = $<HTMLElement>('.inspector');
  const select = (p: Part | null, frame = false) => {
    selected = p;
    scene?.setSelected(p ? [p.id] : []);
    if (!p) { insp.classList.remove('open'); label.hidden = true; if (isolate) { isolate = false; scene?.setIsolate(false); } history.replaceState(null, '', '#/atlas'); return; }
    history.replaceState(null, '', `#/atlas/${encodeURIComponent(p.id)}`);
    if (frame || isolate) scene?.frameParts([p.id]);
    if (isolate) scene?.setIsolate(true);
    const sys = SYSTEM_BY_ID[p.system];
    const f = fichaFor(p.name);
    const row = (k: string, v?: string) => (v ? `<div><dt class="mono">${k}</dt><dd>${esc(v)}</dd></div>` : '');
    const facts = f ? [row('Origem', f.origem), row('Inserção', f.insercao), row('Ação', f.acao), row('Inervação', f.inervacao), row('Irrigação', f.irrigacao), row('Articula-se com', f.articula)].join('') : '';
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
        <p>${esc(f?.resumo ?? sys.descricao)}</p>
        ${facts ? `<dl class="facts">${facts}</dl>` : ''}
        ${f?.clinica ? `<div class="clinic"><span class="mono">Correlação clínica</span><p>${esc(f.clinica)}</p></div>` : ''}
        ${!f ? `<p class="review-note">Ficha completa desta estrutura ainda não escrita. O texto acima descreve o sistema ${esc(sys.nome.toLowerCase())}.</p>` : ''}
        <div class="ask"><b>${icon('spark')} Tutor com IA <span class="mono" style="color:var(--gold)">em breve</span></b>
          <p>Pergunte qualquer coisa sobre esta estrutura e receba a resposta apontando no modelo.</p>
          <div class="qs"><span class="chip">O que acontece se lesionar?</span><span class="chip">Como cai na prova?</span></div></div>
        <p class="review-note">Nome traduzido automaticamente do inglês e conteúdo gerado para o protótipo. Revisão por professor de anatomia pendente.</p>
      </div>`;
    insp.classList.add('open');
    (label.firstElementChild as HTMLElement).textContent = p.pt.replace(/ \(lado (esquerdo|direito)\)/, '');
  };
  insp.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-close]')) select(null);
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
  loadAtlas().then((a) => {
    if (disposed) return;
    atlas = a; renderSystems();
    scene = new AtlasScene(stage, a, {
      onProgress: (n) => { ($('[data-pct]') as HTMLElement).textContent = `${n}%`; ($('.loading .bar i') as HTMLElement).style.width = `${n}%`; },
      onReady: () => {
        $('.loading').remove();
        if (initialId) { const p = a.parts.find((x) => x.id === initialId); if (p) { if (!visible.includes(p.system)) { visible.push(p.system); applyVisible(); } select(p, true); } }
      },
      onError: (m) => { $('.loading').innerHTML = `<div class="serif">Algo deu errado</div><p class="muted">${esc(m)}</p>`; },
      onSelect: (id) => select(id ? a.parts.find((p) => p.id === id) ?? null : null),
      onHover: (id, x, y) => {
        if (!id) { tip.hidden = true; return; }
        const p = a.parts.find((q) => q.id === id)!;
        tip.hidden = false; tip.innerHTML = `${esc(p.pt)}<small>${SYSTEM_BY_ID[p.system].nome}</small>`;
        tip.style.left = `${x}px`; tip.style.top = `${y}px`;
      },
    });
    scene.setVisible(visible); scene.setFocus(focus);
  }).catch((e) => { $('.loading').innerHTML = `<div class="serif">Não carregou</div><p class="muted">${esc((e as Error).message)}</p>`; });

  return () => { disposed = true; cancelAnimationFrame(raf); removeEventListener('keydown', onKey); scene?.dispose(); };
}
