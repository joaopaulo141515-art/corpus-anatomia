# Retomada: comece por aqui

> ⚠️ **Repositório PRIVADO** desde 2026-12-02, por pedido do dono. O site do GitHub Pages fica fora do ar enquanto isso.
> **Quando estiver pronto para lançar, lembre o dono de deixar público** (Settings → Danger Zone → Change visibility) ou publicar pela Vercel.

Site, quando público: https://joaopaulo141515-art.github.io/corpus-anatomia/

## Próximo passo exato
1. Abrir o app no PC: `git pull`, `npm install`, `npm run dev` → http://localhost:5173
2. Na barra lateral, "Qualidade do 3D" → **Máxima**, e conferir corpo, cachorro e cavalo.
3. Abrir o app no celular que travava e confirmar que o modo leve aguenta. **Ainda não foi testado num celular de verdade**, só simulado.
4. Seguir para a lista "Falta fazer", na ordem.

## O que roda sozinho, fora do Claude (aba Actions do GitHub)
- **Testar o app**: a cada envio (menos quando a mensagem do commit tem `[skip ci]`, usado para poupar minutos), abre 13 telas no Chrome e guarda as fotos (Actions → a execução → Artifacts).
- **Atualizar animais**: toda segunda. Se o Vet Atlas mudou, converte, traduz e deixa no ramo `auto/animais` para conferir. Não mexe no `main`.
- **Publicar no GitHub Pages**: a cada envio, só quando o repositório estiver público.

## Pronto
- Motor novo: corpo humano abre com 0,9 MB no total no modo leve (antes 33 MB). Três qualidades, escolha automática e queda para o leve se travar.
- Sombra de contato, fibras, tendões e textura de osso no 3D, nas três qualidades de todas as espécies. Cores: músculo menos laranja, osso menos amarelo, fibra lisa de perto.
- 13 telas de teste passaram em 2026-12-30 (navegador simulado).
- Cachorro, gato, cavalo e vaca: 995 estruturas, fichas em português, doenças e botão "Ver no humano".
- 7 articulações com lado esquerdo e direito separados; músculos do movimento em dourado.
- Quiz com 4 modos de animais; o que você erra volta primeiro.
- Instalável no celular e funciona sem internet depois de aberto.

## Falta fazer
1. **Reler a parte clínica dos animais** ("Relevância clínica" e descrições). Origem, inserção e nervos já vêm do dicionário (`scripts/dicionario_anatomia.py`, 100% das frases). O texto longo ainda é tradução automática e pode ter palavra errada. Para corrigir: `scripts/glossario-animais.json` (`por_origem` só troca quando a palavra em espanhol confirma) ou `scripts/traducoes-revisadas.json`, e depois `python3 scripts/traduzir_animais.py <clone de vet-atlas>`.
2. **Anatomia feminina**: o modelo atual é só masculino. Candidatos CC BY no Sketchfab (baixar exige login, passo de PC), em `PESQUISA.md`.
3. **Revisão por professor** de medicina e de veterinária. Textos dos animais são tradução automática com correções.
4. **Trocar as 7 estruturas não comerciais do cachorro** antes de cobrar pelo app.
5. **Z-Anatomy** (Blender): avaliar para mais detalhe humano; conferir a licença.
6. **Tutor com IA** sobre a estrutura selecionada (precisa de servidor para guardar a chave).
7. Público-alvo e nome definitivo.
