# Pesquisa que guia o app (dezembro de 2026)

## O que as pessoas valorizam nos concorrentes
- Estudo com alunos e professores comparando Visible Body, Complete Anatomy e Primal Pictures ([PMC11102696](https://pmc.ncbi.nlm.nih.gov/articles/PMC11102696/)): elogios para navegação simples e qualidade visual; críticas a pouco detalhe e falta de recursos.
- [Medscape, 8 apps](https://www.medscape.com/viewarticle/virtual-anatomy-apps-revolutionize-medical-education-look-8-2025a1000cu3): o Complete Anatomy é descrito como complexo, ocupa muito espaço e vai melhor em tela grande. O que ajuda a aprender: isolar, girar, camadas com nome, quiz, casos clínicos e repetição.
- **Decisão**: ser leve, em português e direto no celular, com quiz que repete os erros.

## Aprender com 3D funciona?
- Meta-análise Yammine e Violato 2014 (doi 10.1002/ase.1510) e revisão de 27 ensaios de 2025 (PMC12743628): ferramentas virtuais iguais ou melhores, principalmente em temas espaciais. Há estudos sem ganho.
- Veterinária, IVALA (PMC6024603): notas maiores com o 3D, mas não substitui dissecação. Schirone 2025 (PMC12108517): peças reais foram melhores que impressões 3D.
- **Decisão**: apresentar como complemento, sem prometer substituir aula prática.

## Qualidade visual
- **Sombra de contato assada por vértice** (raios com [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh)): dá volume e separa os músculos, sem custo no celular e sem precisar de UV. Referência do método: [Mint AO baker](https://mint.gg/ambient-occlusion-baker).
- **Fibras no shader** só em músculos compridos, seguindo o eixo real. Músculos em leque ou placa ficam sem fibra, porque a direção sairia errada.
- **Tendão** marcado onde a espessura medida cai em direção à ponta. É estimativa, avisada nos créditos.

## Fontes de modelos
- [Ketbome/vet-atlas](https://github.com/Ketbome/vet-atlas): em uso (animais).
- [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy): atlas humano aberto e mais detalhado, em Blender.
- Anatomia feminina, CC BY no Sketchfab: [CVallance](https://sketchfab.com/3d-models/0ba41334eb384f5b999d7469f906d3ae), [The Period App](https://sketchfab.com/3d-models/89fbe9c118404161acb3e9c1b427a2c8), [audreybyrd, pelve por ressonância](https://sketchfab.com/3d-models/8c12064abe744fc7b13fe9aded2d4b02).
