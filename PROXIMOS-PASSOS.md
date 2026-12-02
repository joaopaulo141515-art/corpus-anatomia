# Onde paramos e próximos passos

> ⚠️ **Repositório PRIVADO** desde 2026-12-02, por pedido do dono. O site do GitHub Pages fica fora do ar enquanto isso.
> **Quando estiver pronto para lançar: deixar público** (Settings → Danger Zone → Change visibility) ou publicar pela Vercel.

Site (quando público): https://joaopaulo141515-art.github.io/corpus-anatomia/
Cada `git push` na branch `main` publica sozinho pelo GitHub Actions (cerca de 1 minuto), desde que o repositório esteja público.

## Já pronto
- **Corpo 3D** (`#/atlas`): 2.234 estruturas em português, 15 sistemas, busca, ficha ao tocar.
- **Mexer** (`#/atlas//mover`): cotovelos, joelhos e tornozelos dobram em 3D; o toque funciona no corpo dobrado.
- **O que faz**: toda estrutura explica sua função (`src/data/fichas.ts` à mão + `src/data/funcao.ts` automático).
- **Movimento** (`#/movimento/...`): flexão, panturrilha e rosca, com vídeo medido, capítulos, mapa de tecidos e modo 3D sincronizado.
- **Quiz** (`#/quiz`): ossos, músculos e órgãos, respondendo no modelo 3D.

## Problema conhecido
- **Celulares mais fracos travam**: o modelo completo tem cerca de 33 MB e 15 sistemas.

## Próximos passos sugeridos
1. **Modo leve para celular**: carregar só ossos e músculos primeiro e o resto sob demanda, com malhas mais simples e qualidade gráfica menor.
2. **Mexer cada lado separado** (esquerdo e direito) e adicionar ombro, quadril, punho e coluna.
3. **Mostrar quais músculos trabalham** em cada movimento enquanto o corpo dobra.
4. **Tutor com IA**: perguntar sobre a estrutura selecionada.
5. **Fichas detalhadas** para mais estruturas e **revisão por professor**.
6. **Escolher o público** (medicina, fisioterapia ou educação física) e o **nome definitivo** do app.

## Rodar no PC
```bash
git clone https://github.com/joaopaulo141515-art/corpus-anatomia
cd corpus-anatomia
npm install
npm run dev   # abre em http://localhost:5173
```
