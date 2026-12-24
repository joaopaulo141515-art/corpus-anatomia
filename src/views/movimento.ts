import { MOVIMENTOS, TECIDOS_PT, type Movimento } from '../data/movimentos';
import { esc, icon, norm } from '../ui';
import { AtlasScene, loadAtlas, type Atlas, type PoseParcial } from '../atlas/scene';
import { fichaFor } from '../data/fichas';
import { explicar } from '../data/funcao';

type Data = Record<string, any> & { sw: number; sh: number; fps: number; n: number; anchors: Record<string, [number, number][]>; chapters: { cam: [number, number, number] }[]; tissue: { name: string; ref: number[]; out: number[] }[] };
const BASE = import.meta.env.BASE_URL;

export function mountMovimento(root: HTMLElement, id: string) {
  const mov = MOVIMENTOS.find((m) => m.id === id) ?? MOVIMENTOS[0];
  root.innerHTML = `
  <section class="mov">
    <div class="mov-tabs">${MOVIMENTOS.map((m) => `<a class="mov-tab ${m.id === mov.id ? 'on' : ''}" href="#/movimento/${m.id}"><img src="${BASE}mov/${m.id}.webp" alt="" />${m.nome}</a>`).join('')}</div>
    <div class="mov-grid">
      <div class="viewer" style="aspect-ratio:1244/1660">
        <div class="cam">
          <video muted playsinline loop preload="auto" poster="${BASE}mov/${mov.id}.webp" src="${BASE}mov/${mov.id}.mp4" crossorigin="anonymous"></video>
          <canvas class="tissue"></canvas>
          <svg class="ov" xmlns="http://www.w3.org/2000/svg"></svg>
        </div>
        <div class="divider"></div>
        <div class="stage3d" hidden><div class="loading"><div class="serif">Montando o 3D…</div><div class="bar"><i></i></div></div></div>
        <div class="info3d" hidden></div>
        <div class="modo seg"><button data-modo="video" class="on">${icon('play')}Vídeo</button><button data-modo="3d">${icon('body')}3D</button></div>
        <div class="hud"><span class="mono live">Medido ao vivo</span><span class="mono muted" data-view></span></div>
        <button class="icon-btn play" title="Pausar">${icon('pause')}</button>
      </div>
      <div class="side-mov">
        <div class="mov-title"><span class="mono eyebrow">${esc(mov.articulacao)} · ${esc(mov.musculo)}</span><h1>${esc(mov.nome)}</h1><p>${esc(mov.resumo)}</p></div>
        <div class="readouts"></div>
        <div class="scrub panel">
          <div class="scrub-top"><span class="mono muted">${esc(mov.slider.nome)} · arraste</span><b data-sv>—</b></div>
          <input type="range" step="0.1" aria-label="${esc(mov.slider.nome)}" />
          <div class="scrub-scale mono"><span data-min></span><span data-max></span></div>
          <svg class="spark" viewBox="0 0 400 56" preserveAspectRatio="none"></svg>
        </div>
        <div class="chapters"></div>
        <div class="tissue-legend" hidden></div>
        <a class="btn" href="#/atlas" data-atlas>${icon('body')} Ver o ${esc(mov.musculo.toLowerCase())} no Atlas 3D</a>
        <p class="credit-line">Imagens e vídeo gerados por IA e medidos com OpenCV, a partir do projeto aberto Nyxera0x/anatomy (licença MIT). Conteúdo para estudo; revisão por professor pendente.</p>
      </div>
    </div>
  </section>`;

  const $ = <T extends Element>(s: string) => root.querySelector(s) as T;
  const video = $<HTMLVideoElement>('video');
  const viewer = $<HTMLDivElement>('.viewer');
  const cam = $<HTMLDivElement>('.cam');
  const svg = $<SVGSVGElement>('svg.ov');
  const range = $<HTMLInputElement>('input[type=range]');
  let data: Data | null = null;
  let chapter = 0, dragging = false, raf = 0, disposed = false, lastFrame = -1, tissueSplit = 0.5;
  let tissue: TissueGL | null = null;

  const series = (name: string): number[] => {
    if (!data) return [];
    if (name === 'lever') return (data.theta as number[]).map((t) => 1.6 + 2.9 * Math.sin((t * Math.PI) / 180));
    return data[name] ?? [];
  };

  fetch(`${BASE}mov/${mov.id}.json`).then((r) => r.json()).then((d: Data) => {
    if (disposed) return;
    data = d;
    viewer.style.aspectRatio = `${d.sw}/${d.sh}`;
    svg.setAttribute('viewBox', `0 0 ${d.sw} ${d.sh}`);
    svg.style.aspectRatio = `${d.sw}/${d.sh}`;
    const s = series(mov.slider.serie);
    const min = Math.floor(Math.min(...s)), max = Math.ceil(Math.max(...s));
    range.min = String(min); range.max = String(max);
    $('[data-min]').textContent = `${min}${mov.slider.unidade}`; $('[data-max]').textContent = `${max}${mov.slider.unidade}`;
    drawSpark(s);
    renderChapters();
    $('.tissue-legend').innerHTML = d.tissue.map((t) => `<span><i style="background:rgb(${t.out.join(',')})"></i>${TECIDOS_PT[t.name] ?? t.name}</span>`).join('');
    try { tissue = new TissueGL($<HTMLCanvasElement>('canvas.tissue'), d.tissue); } catch { tissue = null; }
    video.play().catch(() => setPlaying(false));
    loop();
  });

  // ---------- modo 3D: o mesmo controle dobra o boneco ----------
  const POSE: Record<string, (d: Data, f: number) => PoseParcial> = {
    flexao: (d, f) => ({ cotovelo: 180 - d.ang[f] }),
    rosca: (d, f) => ({ cotovelo: d.theta[f] }),
    panturrilha: (d, f) => ({ tornozelo: (Math.max(0, d.heel[f]) / (d.maxHeel || 70)) * 40 }),
  };
  const stage3d = $<HTMLDivElement>('.stage3d'), info3d = $<HTMLDivElement>('.info3d');
  let scene3d: AtlasScene | null = null, atlas3d: Atlas | null = null, modo3d = false, alvo3d: string[] = [];
  const abrir3d = () => {
    if (scene3d || !atlas3d) return;
    const a = atlas3d;
    const q = norm(mov.atlasBusca);
    alvo3d = a.parts.filter((p) => norm(p.pt).includes(q)).map((p) => p.id);
    scene3d = new AtlasScene(stage3d, a, {
      onProgress: (n) => { const i = stage3d.querySelector<HTMLElement>('.bar i'); if (i) i.style.width = `${n}%`; },
      onReady: () => {
        stage3d.querySelector('.loading')?.remove();
        scene3d!.setView('lado', true);
        const esq = alvo3d.filter((id) => /esquerdo/.test(a.parts.find((p) => p.id === id)!.pt));
        setTimeout(() => scene3d?.frameParts(esq.length ? esq : alvo3d), 200);
        lastFrame = -1;
      },
      onError: (m) => { stage3d.innerHTML = `<div class="loading"><p class="muted">${esc(m)}</p><button class="btn primary" onclick="location.reload()">Tentar de novo</button></div>`; },
      onSelect: (id) => {
        const p = id ? a.parts.find((x) => x.id === id) : null;
        scene3d!.setSelected(p ? [p.id] : alvo3d);
        if (!p) { info3d.hidden = true; return; }
        const f = fichaFor(p.name), g = explicar(p);
        info3d.hidden = false;
        info3d.innerHTML = `<b>${esc(p.pt)}</b><p>${esc(f?.acao ?? g.faz)}</p><a href="#/atlas/${encodeURIComponent(p.id)}">Ficha completa →</a>`;
      },
    });
    scene3d.setVisible(['skeletal', 'muscular', 'connective']);
    scene3d.setSelected(alvo3d);
    scene3d.setFocus(false);
  };
  const setModo = (m: 'video' | '3d') => {
    modo3d = m === '3d';
    viewer.classList.toggle('is3d', modo3d);
    stage3d.hidden = !modo3d; if (!modo3d) info3d.hidden = true;
    root.querySelectorAll<HTMLElement>('[data-modo]').forEach((b) => b.classList.toggle('on', b.dataset.modo === m));
    if (modo3d) { if (atlas3d) abrir3d(); else loadAtlas().then((a) => { atlas3d = a; if (modo3d && !disposed) abrir3d(); }); }
    lastFrame = -1;
  };
  root.querySelector('.modo')!.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-modo]'); if (b) setModo(b.dataset.modo as 'video' | '3d'); });

  // O botão do atlas abre direto no músculo do exercício (lado esquerdo).
  loadAtlas().then((a) => {
    const q = norm(mov.atlasBusca);
    const hit = a.parts.find((p) => norm(p.pt).includes(q) && /esquerdo/.test(p.pt)) ?? a.parts.find((p) => norm(p.pt).includes(q));
    if (hit && !disposed) $<HTMLAnchorElement>('[data-atlas]').href = `#/atlas/${encodeURIComponent(hit.id)}`;
  }).catch(() => {});

  // ---------- leituras ----------
  const readouts = $<HTMLDivElement>('.readouts');
  readouts.innerHTML = mov.leituras.map((l, i) => `<div class="${l.destaque ? 'big' : ''}"><span class="mono muted">${esc(l.nome)}</span><b data-r="${i}">—<small>${esc(l.unidade)}</small></b></div>`).join('');
  const fmt = (v: number, d: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

  // ---------- capítulos ----------
  const renderChapters = () => {
    $('.chapters').innerHTML = mov.capitulos.map((c, i) => `<button class="chapter ${i === chapter ? 'on' : ''}" data-ch="${i}"><span class="mono">${esc(c.tag)}</span><b>${esc(c.titulo)}</b><p>${esc(c.texto)}</p></button>`).join('');
    const c = mov.capitulos[chapter];
    $('[data-view]').textContent = c.tag;
    viewer.classList.toggle('tissue-on', !!c.tecido && !!tissue);
    ($('.tissue-legend') as HTMLElement).hidden = !c.tecido;
    applyCam(); lastFrame = -1;
    svg.animate([{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], { duration: 1100, easing: 'ease-out' });
  };
  $('.chapters').addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-ch]'); if (b) { chapter = +b.dataset.ch!; renderChapters(); } });

  const applyCam = () => {
    if (!data) return;
    const [s, cx, cy] = data.chapters[chapter]?.cam ?? [1, data.sw / 2, data.sh / 2];
    const W = viewer.clientWidth, H = viewer.clientHeight, k = W / data.sw;
    let tx = W / 2 - s * cx * k, ty = H / 2 - s * cy * k;
    tx = Math.min(0, Math.max(W - s * W, tx)); ty = Math.min(0, Math.max(H - s * data.sh * k, ty));
    cam.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
  };
  const ro = new ResizeObserver(applyCam); ro.observe(viewer);

  // ---------- reprodução e controle deslizante ----------
  const playBtn = $<HTMLButtonElement>('.play');
  const setPlaying = (on: boolean) => { if (on) video.play().catch(() => {}); else video.pause(); playBtn.innerHTML = icon(on ? 'pause' : 'play'); playBtn.title = on ? 'Pausar' : 'Reproduzir'; };
  playBtn.addEventListener('click', () => setPlaying(video.paused));
  range.addEventListener('pointerdown', () => { dragging = true; setPlaying(false); });
  range.addEventListener('input', () => {
    if (!data) return;
    setPlaying(false);
    const v = +range.value, m: number[] = data[mov.slider.mono], t: number[] = data[mov.slider.tempo];
    let i = 0; while (i < m.length - 1 && m[i + 1] < v) i++;
    const a = m[i], b = m[Math.min(i + 1, m.length - 1)];
    const f = b === a ? 0 : Math.min(1, Math.max(0, (v - a) / (b - a)));
    video.currentTime = t[i] + (t[Math.min(i + 1, t.length - 1)] - t[i]) * f;
  });
  addEventListener('pointerup', () => (dragging = false));

  // ---------- divisória do mapa de tecidos ----------
  const divider = $<HTMLDivElement>('.divider');
  divider.addEventListener('pointerdown', (e) => {
    divider.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => { const r = viewer.getBoundingClientRect(); tissueSplit = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)); lastFrame = -1; };
    divider.addEventListener('pointermove', move);
    divider.addEventListener('pointerup', () => divider.removeEventListener('pointermove', move), { once: true });
  });

  // ---------- gráfico ----------
  const drawSpark = (s: number[]) => {
    const min = Math.min(...s), max = Math.max(...s);
    const pts = s.map((v, i) => `${(i / (s.length - 1)) * 400},${52 - ((v - min) / (max - min || 1)) * 46}`).join(' ');
    $('.spark').innerHTML = `<polyline points="${pts}" fill="none" stroke="rgba(79,214,200,0.9)" stroke-width="1.6" vector-effect="non-scaling-stroke"/><line data-ph x1="0" x2="0" y1="0" y2="56" stroke="#fff" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  };

  // ---------- desenho a cada quadro ----------
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!data) return;
    const f = Math.min(data.n - 1, Math.max(0, Math.round(video.currentTime * data.fps)));
    if (tissue && viewer.classList.contains('tissue-on')) {
      tissue.draw(video, tissueSplit);
      const c = $<HTMLCanvasElement>('canvas.tissue');
      c.style.clipPath = `inset(0 ${100 - tissueSplit * 100}% 0 0)`;
      divider.style.left = `${tissueSplit * 100}%`;
    } else ($<HTMLCanvasElement>('canvas.tissue')).style.clipPath = 'inset(0 100% 0 0)';
    if (f === lastFrame) return;
    lastFrame = f;
    mov.leituras.forEach((l, i) => { const v = series(l.serie)[f]; const el = root.querySelector(`[data-r="${i}"]`); if (el && v !== undefined) el.innerHTML = `${fmt(Math.abs(v) < 0.05 && l.decimais ? 0 : v, l.decimais)}<small>${esc(l.unidade)}</small>`; });
    const sv = series(mov.slider.serie)[f];
    $('[data-sv]').textContent = `${fmt(sv, mov.slider.decimais)}${mov.slider.unidade}`;
    if (!dragging) range.value = String(sv);
    range.style.setProperty('--p', `${((sv - +range.min) / (+range.max - +range.min)) * 100}%`);
    const ph = root.querySelector('[data-ph]'); if (ph) { const x = (f / (data.n - 1)) * 400; ph.setAttribute('x1', String(x)); ph.setAttribute('x2', String(x)); }
    drawOverlay(f);
    if (modo3d && scene3d && POSE[mov.id]) scene3d.setPose(POSE[mov.id](data, f));
  };

  const drawOverlay = (f: number) => {
    if (!data) return;
    const c = mov.capitulos[chapter];
    const A = (k: string) => data!.anchors[k]?.[f];
    const s = data.chapters[chapter]?.cam?.[0] ?? 1;
    const inv = 1 / s; // afastamento dos rótulos acompanha o zoom
    const px = data.sw / Math.max(1, viewer.clientWidth * s); // 1 pixel de tela em unidades do vídeo
    let out = '';
    if (mov.alavanca && (chapter === 0 || c.tag.includes('alavanca'))) {
      const p = A(mov.alavanca.pivo), q = A(mov.alavanca.puxa), l = mov.alavanca.carga ? A(mov.alavanca.carga) : undefined;
      if (p && q) out += `<line class="lever-a" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" style="stroke-width:${3 * px}"/>`;
      if (p && l) out += `<line class="lever-b" x1="${p[0]}" y1="${p[1]}" x2="${l[0]}" y2="${l[1]}" style="stroke-width:${3 * px}"/>`;
      if (p) out += `<circle class="pivot" cx="${p[0]}" cy="${p[1]}" r="${6 * px}" style="stroke-width:${2 * px}"/>`;
    }
    if (!c.tecido) c.rotulos.forEach((r) => {
      const a = A(r.key); if (!a) return;
      const lx = a[0] + r.dx * inv, ly = a[1] + r.dy * inv;
      const fs = 11 * px, padX = 8 * px, w = r.texto.length * fs * 0.68 + padX * 2, hgt = fs * 2.1;
      const bx = r.dx < 0 ? lx - w : lx;
      out += `<g>
        <circle class="ring" cx="${a[0]}" cy="${a[1]}" r="${9 * px}" style="stroke-width:${1.6 * px}"/><circle class="core" cx="${a[0]}" cy="${a[1]}" r="${3 * px}"/>
        <polyline class="lead" points="${a[0]},${a[1]} ${lx},${ly}" style="stroke-width:${1 * px}"/>
        <rect class="lbl-bg" x="${bx}" y="${ly - hgt / 2}" width="${w}" height="${hgt}" rx="${5 * px}" style="stroke-width:${1 * px}"/>
        <text class="lbl" x="${bx + padX}" y="${ly + fs * 0.35}" style="font-size:${fs}px">${esc(r.texto)}</text></g>`;
    });
    svg.innerHTML = out;
  };

  return () => { disposed = true; cancelAnimationFrame(raf); ro.disconnect(); video.pause(); video.removeAttribute('src'); video.load(); tissue?.dispose(); scene3d?.dispose(); };
}

/** Classifica cada pixel do vídeo pelo tecido mais próximo em cor (osso, músculo, gordura, tendão, pele). */
class TissueGL {
  private gl: WebGL2RenderingContext;
  private tex: WebGLTexture;
  private prog: WebGLProgram;
  constructor(private canvas: HTMLCanvasElement, tissues: { ref: number[]; out: number[] }[]) {
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: false });
    if (!gl) throw new Error('sem webgl2');
    this.gl = gl;
    const vs = `#version 300 es
      in vec2 p; out vec2 uv; void main(){ uv = vec2(p.x*0.5+0.5, 0.5-p.y*0.5); gl_Position = vec4(p,0.,1.); }`;
    const n = tissues.length;
    const fs = `#version 300 es
      precision mediump float; in vec2 uv; out vec4 o; uniform sampler2D v; uniform vec3 refs[${n}]; uniform vec3 outs[${n}];
      void main(){ vec3 c = texture(v, uv).rgb; float best = 1e9; vec3 col = vec3(0.);
        float lum = dot(c, vec3(0.299,0.587,0.114));
        for(int i=0;i<${n};i++){ vec3 d = c - refs[i]; float e = dot(d,d); if(e<best){best=e; col=outs[i];} }
        if (lum < 0.07) col = vec3(0.02);
        o = vec4(col * (0.55 + 0.6*lum), 1.); }`;
    const sh = (t: number, src: string) => { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? ''); return s; };
    const prog = gl.createProgram()!; gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
    this.prog = prog; gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.uniform3fv(gl.getUniformLocation(prog, 'refs'), tissues.flatMap((t) => t.ref.map((x) => x / 255)));
    gl.uniform3fv(gl.getUniformLocation(prog, 'outs'), tissues.flatMap((t) => t.out.map((x) => x / 255)));
    this.tex = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  draw(video: HTMLVideoElement, _split: number) {
    if (video.readyState < 2) return;
    const { gl, canvas } = this;
    if (canvas.width !== video.videoWidth) { canvas.width = video.videoWidth; canvas.height = video.videoHeight; }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
    gl.useProgram(this.prog);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  dispose() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}

export type { Movimento };
