const FONTES: [string, string, string][] = [
  [
    "3D Dog Bone Project, Massey University (School of Veterinary Science and Institute of Natural and Mathematical Sciences), nzfauna on Sketchfab",
    "CC BY-SA 4.0",
    "https://sketchfab.com/3d-models/3d-dog-bone-project-partial-dog-skeleton-65a6c5db1c4c477aba475af5d86d59a5"
  ],
  [
    "VetAgro Sup Anatomy, Lyon (VASAnatomy on Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/VASAnatomy"
  ],
  [
    "Chair of Anatomy, Histology and Embryology, LMU Munich (vetanatMunich on Sketchfab)",
    "CC BY 4.0 (manúbrio do esterno)",
    "https://sketchfab.com/vetanatMunich"
  ],
  [
    "Canine Model by Lova Dahn (lovadahn on Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/canine-model-5e9bd77e509c4b58aebab6385feae68c"
  ],
  [
    "Vet Atlas procedural musculature",
    "CC BY-SA 4.0",
    "https://github.com/ketbome/vet-atlas"
  ],
  [
    "3D Canine Anatomy: Normal Abdomen by pixelbeaker (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/3d-canine-anatomy-normal-abdomen-962de878d2e94b75b10075931f0edaa3"
  ],
  [
    "Normal Canine Heart Anatomy by pixelbeaker (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/normal-canine-heart-anatomy-5b4dec17040248948059e998b46f0b86"
  ],
  [
    "Cortical Atlas of the Canine Brain (Johnson & Barry 2019, Cornell University eCommons)",
    "CC0 1.0",
    "https://doi.org/10.7298/4t8z-aw34"
  ],
  [
    "Vet Atlas procedural organs",
    "CC BY-SA 4.0",
    "https://github.com/ketbome/vet-atlas"
  ],
  [
    "Greyhound pelvic limb CT scan, John Hutchinson (Royal Veterinary College), figshare",
    "CC BY 4.0",
    "https://figshare.com/articles/dataset/greyhound_pelvic_limb_CT_scan/7240520"
  ],
  [
    "Reconstructed 3D anatomy of greyhound hindlimb, John Hutchinson (Royal Veterinary College), figshare",
    "CC BY 4.0",
    "https://doi.org/10.6084/m9.figshare.7240529.v2"
  ],
  [
    "Front leg of a dog, Scan the World (MyMiniFactory), Zenodo record 21487908",
    "CC BY-NC-SA 4.0",
    "https://zenodo.org/records/21487908"
  ],
  [
    "Dog Baculum, SusanElaineJones on Sketchfab",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/dog-baculum-5b9ab71b1e4f43b0a70a2e9a86f177ac"
  ],
  [
    "Feline Skeleton Dec by westerly (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/feline-skeleton-dec-a5d0bb8f55dc4f49b103cd20d65e0b17"
  ],
  [
    "Feline Ecorche Dec by westerly (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/feline-ecorche-dec-4c08824eb4914ff4b6e71b4dc2ba080e"
  ],
  [
    "Edna Lawrence Nature Lab, Rhode Island School of Design (RISD Nature Lab on Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/risdnaturelab"
  ],
  [
    "Cat Model by Lova Dahn (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/cat-model-f79fccece2d2403586ac7407c4fe582b"
  ],
  [
    "Normal Feline Anatomy – Digestive System by pixelbeaker (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/normal-feline-anatomy-digestive-system-ab92a2a9d9024447b0ed4c080ad17106"
  ],
  [
    "Diffusion Tensor Imaging White Matter Atlas for the Domestic Feline (Cornell eCommons)",
    "CC0 1.0",
    "https://doi.org/10.7298/X48W3BHQ.2"
  ],
  [
    "Skelet jonge koe | skeleton young cow (800-1000) by Archeologiemuseum Huis van Hilde (Sketchfab)",
    "CC BY-SA 4.0",
    "https://sketchfab.com/3d-models/skelet-jonge-koe-skeleton-young-cow-800-1000-f35da42a9d0243d483b437646985f757"
  ],
  [
    "Elk carpal bones (specimen KB18 03) by Wesleyan University (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/wesUdigital"
  ],
  [
    "Metacarpo de vaca/buey - VIRTARMED by Grupo PRINMA, Universidad de Granada (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/metacarpo-de-vacabuey-virtarmed-3ca7725a74d349d5bdc585c5fdf6075e"
  ],
  [
    "Bovine Rumen by OVCanatomy, Ontario Veterinary College (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/bovine-rumen-ec58bb93101448349c4551c89a41429c"
  ],
  [
    "Whole Cow Heart Fixed by Visible Heart Lab, University of Minnesota (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/whole-cow-heart-fixed-c49f873ba4be4193b880bdf624957dc4"
  ],
  [
    "Cow by Thunk3D (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/cow-1e35eed0788649228388b39b8ea2da13"
  ],
  [
    "Horse Skeleton by Diego Luján García (diegoluga on Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/horse-skeleton-eaca504567604e879b8ab2cf2763025e"
  ],
  [
    "Horse (Equus ferus caballus) by The University of Edinburgh Open.Ed, Royal (Dick) School of Veterinary Studies (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/horse-equus-ferus-caballus-ea9a974658fc4cab9860b75024f51791"
  ],
  [
    "Equine Model by Lova Dahn (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/equine-model-06efca4a943b48fdaa99973c674c8aa3"
  ],
  [
    "Heart (horse) Plastinated by the Veterinary Faculty, University of Sarajevo (UNSA-VF on Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/heart-horse-plastinated-fce338c614f44b5aae3ddd38226b97b7"
  ],
  [
    "Equine Colon by OVCanatomy, Ontario Veterinary College (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/equine-colon-b89f51941d4e4b67a73639f3c810ad96"
  ],
  [
    "Horse Stomach-4 by shiftstudio (Sketchfab)",
    "CC BY 4.0",
    "https://sketchfab.com/3d-models/horse-stomach-4-f0be7126022941999d4232e27bcbf477"
  ]
];

export function mountCreditos(root: HTMLElement) {
  root.innerHTML = `
  <article class="page">
    <span class="mono eyebrow">Créditos e licenças</span>
    <h1>De onde vem cada parte</h1>
    <p>O Corpus é um protótipo de estudo. Ele junta bases abertas de anatomia com código aberto, e cada uma tem sua licença.</p>

    <h2>Modelo 3D do corpo</h2>
    <p><b>BodyParts3D</b>, © The Database Center for Life Science, licenciado sob <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC Attribution 4.0 International</a>. As malhas foram simplificadas e agrupadas por sistema. Os nomes seguem a ontologia FMA (Foundational Model of Anatomy).</p>

    <h2>Acabamento do 3D</h2>
    <p>As sombras, as fibras dos músculos e a textura dos ossos são calculadas por este app. A cor de tendão é uma estimativa pela espessura de cada músculo. São ilustração, não medida.</p>

    <h2>Animais</h2>
    <p>Os modelos e textos vêm do <a href="https://github.com/Ketbome/vet-atlas" target="_blank" rel="noopener">Vet Atlas</a> (código MIT; textos <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>). As malhas foram simplificadas e convertidas. Os textos foram traduzidos do espanhol por programa e a tradução segue a mesma licença CC BY-SA 4.0. O Vet Atlas reúne estas fontes:</p>
    <ul>${FONTES.map(([n, l, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a> · ${l}</li>`).join('')}</ul>
    <p><b>Uso não comercial no cachorro:</b> tíbia, fíbula, rádio e atlas (Massey, CC BY-NC) e carpo, metacarpo e falanges da frente (Scan the World, CC BY-NC-SA) não podem ser usados em produto pago.</p>

    <h2>Carregamento do atlas</h2>
    <p>A organização do corpo em estruturas e a ideia do carregamento foram adaptadas do projeto <a href="https://github.com/ashemag/human-atlas" target="_blank" rel="noopener">ashemag/human-atlas</a>, sob licença MIT.</p>

    <h2>Anatomia em movimento</h2>
    <p>Vídeos, imagens e medições dos exercícios vêm do projeto <a href="https://github.com/Nyxera0x/anatomy" target="_blank" rel="noopener">Nyxera0x/anatomy</a>, sob licença MIT. Os vídeos foram gerados por IA e as posições das articulações foram medidas quadro a quadro com OpenCV. O braço de alavanca da rosca bíceps é uma estimativa geométrica a partir do ângulo do cotovelo.</p>

    <h2>Textos e traduções</h2>
    <ul>
      <li>Os 2.234 nomes em português foram gerados por um tradutor automático com dicionário de termos anatômicos e regras da Terminologia Anatômica. Alguns podem soar estranhos.</li>
      <li>As fichas (origem, inserção, ação, inervação, irrigação e notas clínicas) foram escritas para este protótipo.</li>
      <li><b>Nada disso foi revisado por um professor ainda.</b> Use para explorar, não como fonte única para prova ou prática clínica.</li>
    </ul>

    <h2>Tecnologia</h2>
    <p>Three.js (MIT), meshoptimizer (MIT), Vite (MIT), tradução com OPUS-MT da Universidade de Helsinque (CC BY 4.0), fontes Instrument Serif, Inter e JetBrains Mono (SIL Open Font License).</p>
    <p style="margin-top:40px"><a class="btn" href="#/">← Voltar ao início</a></p>
  </article>`;
}
