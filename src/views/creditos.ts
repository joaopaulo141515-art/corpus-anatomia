export function mountCreditos(root: HTMLElement) {
  root.innerHTML = `
  <article class="page">
    <span class="mono eyebrow">Créditos e licenças</span>
    <h1>De onde vem cada parte</h1>
    <p>O Corpus é um protótipo de estudo. Ele junta bases abertas de anatomia com código aberto, e cada uma tem sua licença.</p>

    <h2>Modelo 3D do corpo</h2>
    <p><b>BodyParts3D</b>, © The Database Center for Life Science, licenciado sob <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC Attribution 4.0 International</a>. As malhas foram simplificadas e agrupadas por sistema. Os nomes seguem a ontologia FMA (Foundational Model of Anatomy).</p>

    <h2>Carregamento do atlas</h2>
    <p>O formato das malhas e parte do código de carregamento foram adaptados do projeto <a href="https://github.com/ashemag/human-atlas" target="_blank" rel="noopener">ashemag/human-atlas</a>, sob licença MIT.</p>

    <h2>Anatomia em movimento</h2>
    <p>Vídeos, imagens e medições dos exercícios vêm do projeto <a href="https://github.com/Nyxera0x/anatomy" target="_blank" rel="noopener">Nyxera0x/anatomy</a>, sob licença MIT. Os vídeos foram gerados por IA e as posições das articulações foram medidas quadro a quadro com OpenCV. O braço de alavanca da rosca bíceps é uma estimativa geométrica a partir do ângulo do cotovelo.</p>

    <h2>Textos e traduções</h2>
    <ul>
      <li>Os 2.234 nomes em português foram gerados por um tradutor automático com dicionário de termos anatômicos e regras da Terminologia Anatômica. Alguns podem soar estranhos.</li>
      <li>As fichas (origem, inserção, ação, inervação, irrigação e notas clínicas) foram escritas para este protótipo.</li>
      <li><b>Nada disso foi revisado por um professor ainda.</b> Use para explorar, não como fonte única para prova ou prática clínica.</li>
    </ul>

    <h2>Tecnologia</h2>
    <p>Three.js (MIT), Vite (MIT), fontes Instrument Serif, Inter e JetBrains Mono (SIL Open Font License).</p>
    <p style="margin-top:40px"><a class="btn" href="#/">← Voltar ao início</a></p>
  </article>`;
}
