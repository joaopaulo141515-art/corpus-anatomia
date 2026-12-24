import { ANIMAIS } from '../data/especies';
import { icon } from '../ui';

const NUM: Record<string, string> = { cachorro: '259', gato: '269', cavalo: '249', vaca: '218' };
export function mountAnimais(root: HTMLElement) {
  root.innerHTML = `
  <section class="home animais">
    <span class="mono eyebrow">Anatomia veterinária · 3D</span>
    <h1>Animais por dentro,<br/><em>osso por osso.</em></h1>
    <p class="lead">Escolha um animal, tire a pele e os músculos e toque em cada parte. Dá para comparar com a mesma estrutura no corpo humano.</p>
    <div class="cards bichos">
      ${ANIMAIS.map((a) => `<a class="card" href="#/animais/${a.id}"><div class="bg" style="background-image:url(${import.meta.env.BASE_URL}animais/${a.id}.webp)"></div>
        <span class="mono muted">${a.cientifico}</span><h3>${a.nome}</h3><p><b>${a.destaque}.</b> ${a.dica}</p><span class="go">Abrir ${NUM[a.id]} estruturas</span></a>`).join('')}
    </div>
    <div class="hero-cta"><a class="btn primary" href="#/quiz/cachorro">${icon('target')} Quiz de ossos dos animais</a><a class="btn" href="#/creditos">De onde vêm os modelos</a></div>
    <p class="review-note">Material de estudo. Alguns músculos e órgãos são formas esquemáticas, e a ficha de cada parte avisa quando é o caso. Não serve para diagnóstico.</p>
  </section>`;
}
