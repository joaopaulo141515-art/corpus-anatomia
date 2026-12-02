"""Gera public/models/atlas.json a partir do atlas do human-atlas (BodyParts3D 4.0, CC BY 4.0)
com os nomes em português e correções de sistema.
    python3 scripts/build_atlas.py <atlas.json original> <pt_names.json>
"""
import json, sys
src, ptf = sys.argv[1], sys.argv[2]
a = json.load(open(src)); pt = json.load(open(ptf))
MUSC = ('fibularis', 'levator scapulae', 'subscapularis', 'tibialis', 'iliotibial')
for p in a['parts']:
    p['pt'] = pt.get(p['name'], p['name'])
    if p['system'] == 'skeletal' and any(k in p['name'].lower() for k in MUSC):
        p['system'] = 'muscular'
for c in a['chunks']:
    c['url'] = c['gzip'].replace('/models/', 'models/'); c['gzip'] = c['url']
a['concepts'] = []  # não usado no app; reduz o download
json.dump(a, open('public/models/atlas.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(a['parts']), 'estruturas')
