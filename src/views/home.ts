import { icon } from '../ui';

const BASE = import.meta.env.BASE_URL;

export function mountHome(root: HTMLElement) {
  root.innerHTML = `
  <section class="home">
    <div class="hero">
      <div>
        <span class="mono eyebrow">Atlas de anatomia 3D · em português</span>
        <h1>O corpo humano,<br/>por dentro e <em>em movimento.</em></h1>
        <p class="lead">Gire o corpo com o dedo, dobre um lado de cada vez e toque em qualquer uma das 2.234 estruturas para saber o que ela faz. Compare com o cachorro, o gato, o cavalo e a vaca.</p>
        <div class="hero-cta">
          <a class="btn primary" href="#/atlas//mover">${icon('joint')} Mexer no corpo 3D</a>
          <a class="btn" href="#/movimento/flexao">${icon('play')} Ver anatomia em movimento</a>
        </div>
      </div>
      <a class="hero-visual" href="#/movimento/flexao" aria-label="Abrir a flexão de braço">
        <video autoplay muted loop playsinline preload="auto" poster="${BASE}mov/flexao.webp" src="${BASE}mov/flexao.mp4"></video>
        <div class="tag">
          <div><span class="mono muted">Tríceps · cotovelo</span><b>Flexão de braço</b></div>
          <div class="readout" data-ang>—<small>ÂNGULO DO COTOVELO</small></div>
        </div>
      </a>
    </div>

    <div class="stats">
      <div><b>2.234</b><span>estruturas anatômicas</span></div>
      <div><b>4</b><span>animais em 3D</span></div>
      <div><b>7</b><span>articulações que dobram</span></div>
      <div><b>100%</b><span>em português</span></div>
    </div>

    <div class="cards">
      <a class="card" href="#/atlas"><div class="bg" style="background-image:radial-gradient(circle at 50% 35%, rgba(255,91,71,.35), transparent 60%)"></div>
        <span class="mono muted">01 · Explorar</span><h3>Corpo 3D</h3><p>Gire, dobre as articulações e toque em cada parte: osso, músculo, vaso ou nervo. Cada uma diz o que faz.</p><span class="go">Abrir o corpo 3D</span></a>
      <a class="card" href="#/animais"><div class="bg" style="background-image:url(${BASE}animais/cavalo.webp)"></div>
        <span class="mono muted">02 · Comparar</span><h3>Animais</h3><p>Cachorro, gato, cavalo e vaca, com ossos, músculos, órgãos e as doenças ligadas a cada parte.</p><span class="go">Abrir os animais</span></a>
      <a class="card" href="#/movimento"><div class="bg" style="background-image:url(${BASE}mov/rosca.webp)"></div>
        <span class="mono muted">03 · Entender</span><h3>Anatomia em movimento</h3><p>Arraste a articulação no vídeo ou no modo 3D e veja alavancas, tendões e tecidos reagindo em tempo real.</p><span class="go">Ver exercícios</span></a>
      <a class="card" href="#/quiz"><div class="bg" style="background-image:url(${BASE}mov/panturrilha.webp)"></div>
        <span class="mono muted">04 · Fixar</span><h3>Quiz no corpo</h3><p>“Toque no fêmur.” Responda direto no modelo 3D e descubra o que ainda precisa revisar.</p><span class="go">Começar quiz</span></a>
    </div>

    <div class="diffs">
      <div class="diff"><span class="mono muted">Dados reais</span><b>Medido, não desenhado</b><p>Ângulos e braços de alavanca saem do vídeo, quadro a quadro, por visão computacional.</p></div>
      <div class="diff"><span class="mono muted">Base aberta</span><b>Modelo científico</b><p>Malhas do BodyParts3D (DBCLS, Japão), com nomes ligados à ontologia anatômica FMA.</p></div>
      <div class="diff"><span class="mono muted">No navegador</span><b>Leve e sem internet</b><p>O 3D se ajusta ao aparelho. O que você já abriu continua funcionando offline.</p></div>
      <div class="diff"><span class="mono muted">Em breve</span><b>Tutor com IA</b><p>Pergunte sobre a estrutura que está vendo e receba uma explicação do seu nível.</p></div>
    </div>

    <footer class="foot">
      <span>Corpus · protótipo para estudo. Conteúdo em revisão por professores.</span>
      <a href="#/creditos">Créditos e licenças</a>
    </footer>
  </section>`;

  // O número no vídeo de capa acompanha o ângulo medido do cotovelo.
  const video = root.querySelector('video')!;
  const out = root.querySelector<HTMLElement>('[data-ang]')!;
  let raf = 0, ang: number[] | null = null, fps = 24;
  fetch(`${BASE}mov/flexao.json`).then((r) => r.json()).then((d) => { ang = d.ang; fps = d.fps; });
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!ang) return;
    const v = ang[Math.min(ang.length - 1, Math.round(video.currentTime * fps))];
    if (v !== undefined) out.innerHTML = `${Math.round(v)}°<small>ÂNGULO DO COTOVELO</small>`;
  };
  tick();
  return () => { cancelAnimationFrame(raf); video.pause(); };
}
