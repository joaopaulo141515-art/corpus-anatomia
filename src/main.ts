import './style.css';
import { mountHome } from './views/home';
import { mountAtlas } from './views/atlas';
import { mountAnimais } from './views/animais';
import { infoAnimal } from './data/especies';
import { mountMovimento } from './views/movimento';
import { mountQuiz } from './views/quiz';
import { mountCreditos } from './views/creditos';
import { icon } from './ui';

type Cleanup = (() => void) | void;
const app = document.getElementById('app')!;

app.innerHTML = `
  <header class="topbar">
    <a class="brand" href="#/" aria-label="Corpus, início"><span class="brand-mark"></span><span class="brand-name">Corpus<em>.</em></span></a>
    <nav class="nav" aria-label="Seções">
      <a href="#/atlas" data-r="atlas"><span class="ico">${icon('body')}</span><span class="lbl-m">Corpo <span class="txt-long">3D</span></span></a>
      <a href="#/animais" data-r="animais"><span class="ico">${icon('paw')}</span><span class="lbl-m">Animais</span></a>
      <a href="#/movimento" data-r="movimento"><span class="ico">${icon('play')}</span><span class="lbl-m">Movimento</span></a>
      <a href="#/quiz" data-r="quiz"><span class="ico">${icon('target')}</span><span class="lbl-m">Quiz</span></a>
    </nav>
  </header>
  <main id="view"></main>`;

const view = document.getElementById('view')!;
let cleanup: Cleanup;

function route() {
  const [, name = '', arg = '', extra = ''] = location.hash.replace(/^#/, '').split('/');
  cleanup?.();
  view.innerHTML = '';
  document.querySelectorAll<HTMLAnchorElement>('.nav a').forEach((a) => a.classList.toggle('on', a.dataset.r === name));
  window.scrollTo(0, 0);
  if (name === 'atlas') cleanup = mountAtlas(view, 'humano', decodeURIComponent(arg), extra);
  else if (name === 'animais') { const a = infoAnimal(arg); cleanup = a ? mountAtlas(view, a.id, decodeURIComponent(extra)) : mountAnimais(view); }
  else if (name === 'movimento') cleanup = mountMovimento(view, arg);
  else if (name === 'quiz') cleanup = mountQuiz(view, arg);
  else if (name === 'creditos') cleanup = mountCreditos(view);
  else cleanup = mountHome(view);
}
addEventListener('hashchange', route);
route();

// Funciona sem internet depois da primeira visita e pode ser instalado na tela inicial.
if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}));
