"""Package the built routes as portable HTML, including fonts, images and JS."""
from pathlib import Path
from bs4 import BeautifulSoup
import base64, mimetypes, re, zipfile
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
target=root/'preview';target.mkdir(exist_ok=True)
def data(path):
    mime=mimetypes.guess_type(path.name)[0] or 'application/octet-stream'
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
code=(root/'preview.bundle.js').read_text(encoding='utf-8')
code=code.replace('"/assets/globe/earth-dark-2048.webp"','"'+data(dist/'assets/globe/earth-dark-2048.webp')+'"')
code=code.replace('"/assets/logo/balloon-sprite.png"','"'+data(dist/'assets/logo/balloon-sprite.png')+'"')
for locale in ['id','en']:
    source=dist/('index.html' if locale=='id' else 'en/index.html')
    soup=BeautifulSoup(source.read_text(encoding='utf-8'),'html.parser')
    for tag in soup.select('[src]'):
        src=tag.get('src','')
        if src.startswith('/'):
            path=dist/src.lstrip('/')
            if tag.name=='script':
                tag.attrs={};tag.string=code
            else:tag['src']=data(path)
    for tag in list(soup.select('link[href]')):
        href=tag['href']
        if tag.get('rel')==['stylesheet']:
            css=(dist/href.lstrip('/')).read_text(encoding='utf-8')
            css=re.sub(r'url\(([^)]+)\)',lambda m:'url('+data(dist/m[1].strip('"\'').lstrip('/'))+')' if m[1].strip('"\'').startswith('/') else m[0],css)
            style=soup.new_tag('style');style.string=css;tag.replace_with(style)
        elif href.startswith('/assets/'):tag['href']=data(dist/href.lstrip('/'))
        elif tag.get('rel')==['modulepreload']:tag.decompose()
    for tag in soup.select('[data-lang],link[rel=alternate]'):
        tag['href']=('index.html' if locale=='id' else '../index.html') if tag.get('href')=='/' else ('en/index.html' if locale=='id' else 'index.html')
    dest=target/('index.html' if locale=='id' else 'en/index.html');dest.parent.mkdir(exist_ok=True)
    dest.write_text(str(soup),encoding='utf-8')
with zipfile.ZipFile(root.parent/'remax-franchise-preview.zip','w',zipfile.ZIP_DEFLATED) as z:
    for file in target.rglob('*.html'):z.write(file,file.relative_to(target))
    z.write(root/'README.md','README.md')
with zipfile.ZipFile(root.parent/'remax-franchise-source.zip','w',zipfile.ZIP_DEFLATED) as z:
    for folder in ['src','public','tests','scripts']:
        for file in (root/folder).rglob('*'):
            if file.is_file():z.write(file,file.relative_to(root))
    for name in ['package.json','package-lock.json','astro.config.mjs','tsconfig.json','README.md','PRODUCT.md','DESIGN.md']:
        if (root/name).exists():z.write(root/name,name)
print('Portable preview and source archives created.')
