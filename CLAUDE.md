# Corpus · Atlas de Anatomia 3D

Instruções para o Claude ao trabalhar neste repositório.

## Sobre o dono e o projeto
- O dono fala português do Brasil. Responda sempre em PT-BR, com passos simples e links diretos.
- Ele usa celular com frequência, e o celular dele trava com o modelo 3D completo. Teste também no tamanho de celular.
- Leia `RETOMADA.md` no início de cada sessão: é onde fica o que já está pronto e o que vem a seguir.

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
- `src/main.ts`: roteador por hash (`#/`, `#/atlas/<id>/<modo>`, `#/animais`, `#/animais/<especie>/<id>`, `#/movimento/<id>`, `#/quiz/<modo>`, `#/creditos`).
- `src/atlas/scene.ts`: motor 3D único para humano e animais.
  - Baixa um arquivo por sistema, só quando ele aparece na tela. Toque lido pela placa de vídeo (desenha os ids em 9×9 pontos).
  - Estado de cada parte em DataTexture (visível, selecionada, marcas, articulação, eixo da fibra).
  - Materiais calculados no shader (`FRAG_TECIDO`, `FRAG_COR`): fibra, tendão, osso e sombra de contato. No modo leve só entram a sombra e o tendão.
- `src/atlas/pose.ts`: 7 articulações, cada lado separado. A mesma conta existe em GLSL e em TypeScript: mude as duas juntas.
- `src/atlas/qualidade.ts`: leve, média ou máxima, e a trava que cai para leve quando o aparelho não aguenta.
- `src/views/`: `home`, `atlas` (humano e animais), `animais` (lista), `movimento`, `quiz`, `creditos`.
- `src/data/`: `fichas.ts` e `funcao.ts` (humano), `especies.ts` (animais e comparação com o humano), `juntas.ts`, `movimentos.ts`, `systems.ts`.
- `public/models/<especie>/`: `atlas.json`, `<sistema>-<qualidade>.bin.gz` e, nos animais, `fichas.json`.
- `public/sw.js`: funciona sem internet. Mude `CACHE` se alterar o formato dos modelos.

## Refazer modelos e textos
```bash
npm install --prefix scripts/modelos
node scripts/modelos/humano.mjs <pasta do atlas original> public/models   # original: git show 54db800:public/models/atlas.json e body-*.bin.gz
node scripts/modelos/animais.mjs <clone de Ketbome/vet-atlas> public/models
node scripts/modelos/sombra.mjs public/models        # SEMPRE depois de converter: sombra, tendões e fibras (demora minutos)
python3 scripts/traduzir_animais.py <clone de vet-atlas>
```
Tradução errada? Corrija em `scripts/traducoes-revisadas.json` (frase em espanhol → português) e rode o último comando. Nunca edite `fichas.json` à mão.

## Testar de verdade
`npm run build`, `npx vite preview --host 127.0.0.1 --port 4173` e, em outro terminal, `node scripts/testes/telas.cjs fotos` (abre 13 telas, clica e tira fotos). Olhe as fotos.

## Regras
- Mantenha as atribuições de licença:
  - BodyParts3D, CC BY 4.0 (texto exato em `src/views/creditos.ts`).
  - ashemag/human-atlas, MIT.
  - Nyxera0x/anatomy, MIT.
  - Ketbome/vet-atlas: código MIT, textos CC BY-SA 4.0 (a tradução também), cada malha com a sua licença.
- **Antes de cobrar pelo app**: 7 estruturas do cachorro (`nc: 1` no atlas.json) são de uso não comercial e precisam ser trocadas, e as licenças dos animais precisam ser conferidas uma a uma.
- Conteúdo médico ainda **sem revisão de professor**: mantenha os avisos na interface.
- Design: escuro, fundo `#0a0a0c`, coral `#ff5b47`, verde-água `#4fd6c8` e dourado `#f2c36b`. Títulos em serifa (Instrument Serif), rótulos em mono.
- Não use React. O projeto é TypeScript puro com Vite e three.js.
