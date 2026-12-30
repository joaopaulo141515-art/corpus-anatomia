"""Traduz as fichas do Vet Atlas (espanhol, CC BY-SA 4.0) para português e grava
public/models/<animal>/fichas.json. Guarda cada frase em scripts/cache-traducao.json,
então pode parar e continuar de onde parou.
    pip install transformers sentencepiece torch sacremoses
    python scripts/traduzir_animais.py <clone do vet-atlas> [minutos máximos]
"""
import json, os, re, sys, time, glob
R, LIMITE = sys.argv[1], float(sys.argv[2]) * 60 if len(sys.argv) > 2 else 1e9
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI)
CACHE = os.path.join(AQUI, 'cache-traducao.json')
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
SP = {'dog': 'cachorro', 'cat': 'gato', 'horse': 'cavalo', 'cow': 'vaca'}
GLOSS = json.load(open(os.path.join(AQUI, 'glossario-animais.json')))

# Origem, inserção e nervos usam o dicionário, que não inventa; só o que falta nele vai para o tradutor.
sys.path.insert(0, AQUI)
from dicionario_anatomia import traduz as dicionario
fato = lambda f: REVISADAS.get(f) or dicionario(f)[0]
# Frases revisadas à mão mandam sobre a tradução automática.
REVISADAS = json.load(open(os.path.join(AQUI, 'traducoes-revisadas.json')))
# Termos que confundem o tradutor: trocados no espanhol ANTES de traduzir.
D = dict(craneal='cranial', caudal='caudal', medial='medial', lateral='lateral', dorsal='dorsal', ventral='ventral', distal='distal', proximal='proximal', craneodorsal='craniodorsal', caudodorsal='caudodorsal')
ANTES = [(r'\bhacia (?:el |la )?(' + '|'.join(D) + r')\b', lambda m: 'en sentido ' + D[m.group(1)]), (r'\b[Mm]enudillo\b', 'boleto'), (r'\b[Mm]enudillos\b', 'boletos'),
    (r'\bla babilla\b', 'la rodilla'), (r'\bbabilla\b', 'rodilla'), (r'\b[Zz]arpa\b', 'pata'), (r'\b[Zz]arpas\b', 'patas'), (r'\ben la estación\b', 'cuando el animal está de pie'),
    (r'\bapófisis\b', 'proceso'), (r'^Cara\b', 'Superficie'), (r'\bcara (?=craneal|caudal|medial|lateral|dorsal|ventral|palmar|plantar|articular|interna|externa)', 'superficie '),
    (r'^Vientre\b', 'El vientre muscular'), (r'^Rama\b', 'La rama'), (r'^Cresta\b', 'La cresta'), (r'^Cursa con\b', 'La enfermedad se presenta con'), (r'\bcraneal(es)?\b', r'cranial\1'), (r'^Úlcera\b', 'La úlcera'), (r'^Única\b', 'La única'), (r'^Última\b', 'La última'),
    (r'^(Articula|Cubre|Apoya|Flexiona|Extiende|Recibe|Rodea|Cruza|Drena|Llena|Gira|Lleva|Descansa|Evalúa|Une|Abduce|Sigue|Contacta|Emite)\b', lambda m: 'Este ' + m.group(1).lower())]
def antes(f):
    for a, b in ANTES: f = re.sub(a, b, f)
    return f

def campos(t):
    """front matter simples + seções de um .mdx"""
    m = re.match(r'---\n(.*?)\n---\n?(.*)', t, re.S); cab, corpo = m.group(1), m.group(2)
    um = lambda k: (lambda x: x.group(1).strip().strip('"') if x else '')(re.search(rf'^{k}: (.*)$', cab, re.M))
    kp = re.search(r'^keyPoints:\n((?:  - .*\n?)+)', cab, re.M)
    pontos = [re.sub(r'^\s*- ', '', l).strip().strip('"') for l in kp.group(1).splitlines()] if kp else []
    sec = {h.strip(): b.strip() for h, b in re.findall(r'^## (.*?)\n(.*?)(?=^## |\Z)', corpo, re.M | re.S)}
    return um('title'), um('summary'), pontos, sec
def limpo(s):
    s = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', s); s = re.sub(r'<[^>]+>', '', s)
    s = re.sub(r'\*+([^*]+)\*+', r'\1', s); s = re.sub(r'^\s*(#+|-|\d+\.)\s*', '', s, flags=re.M)
    return re.sub(r'\s+', ' ', s).strip()
paras = lambda b: [limpo(p) for p in re.split(r'\n\s*\n|\n(?=\s*- )', b) if limpo(p)]
frases = lambda p: [f for f in re.split(r'(?<=[.;:!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])', p) if f]

fichas, patol = {}, {}
for sp in SP:
    fichas[sp] = {}
    for f in sorted(glob.glob(f'{R}/content/species/{sp}/structures/*/es.mdx')):
        d = os.path.dirname(f); t, r, k, sec = campos(open(f).read()); meta = json.load(open(d + '/meta.json'))
        fichas[sp][os.path.basename(d)] = dict(t=t, r=r, k=[limpo(x) for x in k], nav=meta['nav'], fid=meta.get('fidelity'), rev=meta['review']['status'], d=meta.get('pathologies', []),
            geral=paras(sec.get('Descripción general', '')), o=paras(sec.get('Origen', '')), i=paras(sec.get('Inserción', '')), a=paras(sec.get('Acción', '')), n=paras(sec.get('Inervación', '')), c=paras(sec.get('Relevancia clínica', '')))
for f in sorted(glob.glob(f'{R}/content/pathologies/*/es.mdx')):
    t, r, k, _ = campos(open(f).read()); patol[f.split('/')[-2]] = dict(t=t, r=r)

if os.environ.get("DUMP"):
    ac = {f: 1 for s in fichas.values() for x in s.values() for c in os.environ['DUMP'] for p in ([x[c]] if isinstance(x[c], str) else x[c]) for f in frases(limpo(p))}
    ti = {x["t"] + ".": 1 for x in patol.values()}
    print(json.dumps([[f, cache.get(f)] for f in ac], ensure_ascii=False)); print(json.dumps([[f, cache.get(f)] for f in ti], ensure_ascii=False)); sys.exit()
fila, vistos = [], set()
def pede(p, fatos=False):
    for f in frases(limpo(p)):
        if fatos and fato(f): continue
        if f not in REVISADAS and antes(f) not in cache and f not in vistos: vistos.add(f); fila.append(antes(f))
# do mais útil para o menos: resumo, fatos, texto geral, clínica
for campo in (('r',), ('a', 'o', 'i', 'n'), ('geral',), ('k',), ('c',)):
    for sp in fichas:
        for x in fichas[sp].values():
            for c in campo:
                v = x[c]
                for p in ([v] if isinstance(v, str) else v): pede(p, c in ('o', 'i', 'n'))
    if campo == ('r',):
        for x in patol.values(): pede(x['t'] + '.'); pede(x['r'])
print(len(fila), 'frases para traduzir,', len(cache), 'prontas', flush=True)

def gravar():
    json.dump(cache, open(CACHE, 'w'), ensure_ascii=False, indent=0)
if fila:
    import torch
    from transformers import MarianMTModel, MarianTokenizer
    N = 'Helsinki-NLP/opus-mt-tc-big-itc-itc'
    tok = MarianTokenizer.from_pretrained(N); mod = MarianMTModel.from_pretrained(N).eval(); ini = time.time(); B = 24
    for g in range(0, len(fila), B * 20):  # ordena por tamanho em grupos, mantendo a prioridade
        grupo = sorted(fila[g:g + B * 20], key=len)
        for j in range(0, len(grupo), B):
            l = grupo[j:j + B]
            with torch.inference_mode():
                e = tok(['>>pob<< ' + s for s in l], return_tensors='pt', padding=True, truncation=True, max_length=300)
                o = tok.batch_decode(mod.generate(**e, num_beams=3, max_length=320), skip_special_tokens=True)
            cache.update(zip(l, o))
        gravar(); print(min(len(fila), g + B * 20), '/', len(fila), f'{time.time() - ini:.0f}s', flush=True)
        if time.time() - ini > LIMITE: print('tempo esgotado; rode de novo para continuar'); break

def troca(a, b, s):  # mantém a maiúscula de quem estava em maiúscula
    def um(m): x = m.expand(b); return x[:1].upper() + x[1:] if m.group(0)[:1].isupper() else x
    return re.sub(a, um, s)
def por_origem(es, s):
    """corrige só quando a palavra em espanhol confirma o sentido (ex.: abomaso, que virou "abobrinha")"""
    for e, a, b in GLOSS['por_origem']:
        if re.search(e, es, re.I): s = troca(a, b, s)
    return s
def arruma(s):
    s = re.sub(r'^(Este|Esta|Isto|Isso|Ele|Ela) (?=[a-zç])', '', s); return s[:1].upper() + s[1:]
def corrige(s):
    for a, b in GLOSS['trocas']: s = troca(a, b, s)
    return s[:1].upper() + s[1:]
def tr(p):
    fs = frases(limpo(p))
    return corrige(' '.join(REVISADAS.get(f) or arruma(por_origem(f, cache[antes(f)])) for f in fs)) if fs and all(f in REVISADAS or antes(f) in cache for f in fs) else ''
trl = lambda v: ' '.join(x for x in (tr(p) for p in v) if x)
def trf(v):
    t, fora = [], []
    for p in v:
        for f in frases(limpo(p)):
            x = fato(f)
            if not x: fora.append(f); x = tr(f)
            if x: t.append(x if re.search(r'[.:;!?]$', x) else x + ';')
    if fora: print('fora do dicionário:', fora)
    return re.sub(r';$', '.', ' '.join(t))
faltam = 0
for sp, pt in SP.items():
    out = {}
    for slug, x in fichas[sp].items():
        titulo = GLOSS['titulos'].get(slug)
        if not titulo: faltam += 1; titulo = x['nav']
        y = dict(t=GLOSS['por_animal'].get(f'{pt}/{slug}', titulo), r=tr(x['r']), g=trl(x['geral']), k=[q for q in (tr(p) for p in x['k']) if q], o=trf(x['o']), i=trf(x['i']), a=trl(x['a']), n=trf(x['n']), c=trl(x['c']), rev=x['rev'], d=x['d'])
        out[slug] = {k: v for k, v in y.items() if v}
    usadas = {d for x in fichas[sp].values() for d in x['d']}
    doencas = {d: dict(t=tr(patol[d]['t'] + '.').rstrip('.'), r=tr(patol[d]['r'])) for d in sorted(usadas) if d in patol}
    json.dump(dict(fichas=out, doencas=doencas), open(f'{RAIZ}/public/models/{pt}/fichas.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(pt, len(out), 'fichas', len(doencas), 'doenças')
print('títulos sem tradução:', faltam)
