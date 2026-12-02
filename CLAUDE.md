# Corpus · Atlas de Anatomia 3D

Instruções para o Claude ao trabalhar neste repositório.

## Sobre o dono e o projeto
- O dono fala português do Brasil. Responda sempre em PT-BR, com passos simples e links diretos.
- Ele usa celular com frequência, e o celular dele trava com o modelo 3D completo. Teste também no tamanho de celular.
- Leia `PROXIMOS-PASSOS.md` no início de cada sessão: é onde fica o que já está pronto e o que vem a seguir.

## ⚠️ Lembrete obrigatório
- **O repositório está PRIVADO de propósito** (pedido do dono em 2026-12-02).
- Quando o app estiver pronto para lançar, **lembre o dono de deixar o repositório público** em Settings → Danger Zone → Change visibility, ou de publicar pela Vercel.
- Com o repositório privado, o GitHub Pages grátis fica fora do ar. Isso é esperado.

## Comandos
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # checa os tipos (tsc) e gera dist/
```
Antes de commitar, rode `npm run build`. Ele precisa passar sem erros.

## Estrutura
- `src/main.ts`: roteador por hash (`#/`, `#/atlas/<id>/<modo>`, `#/movimento/<id>`, `#/quiz`, `#/creditos`).
- `src/atlas/scene.ts`: motor 3D (three.js).
  - As malhas são agrupadas por sistema.
  - Estado de cada parte em DataTexture (visível, selecionada, marcas do quiz).
  - Articulações (`setPose`): cotovelo, joelho e tornozelo, por rotação no vertex shader. O mesmo cálculo é repetido na CPU para o toque funcionar com o corpo dobrado.
- `src/views/`: telas `home`, `atlas` (inspetor e painel Mexer), `movimento` (vídeo medido e modo 3D), `quiz` e `creditos`.
- `src/data/fichas.ts`: fichas escritas à mão.
- `src/data/funcao.ts`: explicação automática de qualquer estrutura, por tipo e região.
- `src/data/movimentos.ts`: textos dos exercícios.
- `src/data/systems.ts`: sistemas e cores.
- `public/models/`: `atlas.json` mais 15 blocos `.bin.gz` (cerca de 33 MB).
- `public/mov/`: vídeos e dados medidos dos exercícios.
- `scripts/`: tradução dos nomes para PT e montagem do atlas.

## Regras
- Mantenha as atribuições de licença:
  - BodyParts3D, CC BY 4.0 (texto exato em `src/views/creditos.ts`).
  - ashemag/human-atlas, MIT.
  - Nyxera0x/anatomy, MIT.
- Conteúdo médico ainda **sem revisão de professor**: mantenha os avisos na interface.
- Design: escuro, fundo `#0a0a0c`, coral `#ff5b47`, verde-água `#4fd6c8` e dourado `#f2c36b`. Títulos em serifa (Instrument Serif), rótulos em mono.
- Não use React. O projeto é TypeScript puro com Vite e three.js.
