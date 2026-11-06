import json, zipfile
from pathlib import Path
root = Path(__file__).resolve().parents[1]
z = zipfile.ZipFile(root.parent / 'remax-franchise-landing-v2/remax-landing-v2.figcraft')
d = json.loads(z.read('document.json'))
for n in d['nodes'].values():
    if n.get('parent') != 2: continue
    t = n.get('transform', [1,0,0,1,0,0])
    images = [f['image'] for f in n.get('fills',[]) if f.get('type') == 'image']
    if images or n.get('characters'):
        print(n['id'], round(t[4]), round(t[5]), round(n['width']), round(n['height']), 'IMG '+','.join(images) if images else n['characters'][:160].replace('\n',' / '))
