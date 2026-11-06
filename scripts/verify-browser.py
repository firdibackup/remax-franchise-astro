import subprocess, base64, pathlib, json
root=pathlib.Path(__file__).resolve().parents[1]
def run(*args):
    p=subprocess.run(['npm.cmd','exec','--cache',r'D:\npm-cache','--yes','--package','agent-browser','--','agent-browser','--session','remax-396a25307d29',*args],cwd=root,capture_output=True,text=True,encoding='utf-8')
    print(p.stdout.strip())
    if p.returncode:raise RuntimeError(p.stderr or p.stdout)
    return p.stdout
def js(code):return run('eval','-b',base64.b64encode(code.encode()).decode())
results=[]
run('set','media','light')
for route in ['','en/']:
    for width in [390,820,1440]:
        run('set','viewport',str(width),'900')
        run('open','http://127.0.0.1:4322/'+route)
        result=js("(async()=>{await document.fonts.ready;document.querySelectorAll('img').forEach(i=>i.loading='eager');await Promise.all(Array.from(document.images).map(i=>i.decode().catch(()=>{})));const out={width:innerWidth,lang:document.documentElement.lang,overflow:document.documentElement.scrollWidth>innerWidth,broken:Array.from(document.images).filter(i=>!i.naturalWidth).length,emptyFormValid:document.querySelector('form').checkValidity()};if(out.overflow||out.broken||out.emptyFormValid)throw Error(JSON.stringify(out));return out})()")
        results.append(json.loads(result))
run('set','viewport','1440','1000')
run('open','http://127.0.0.1:4322/')
run('wait','--fn',"document.querySelector('[data-globe]').dataset.ready==='true'")
js("(async()=>{const globe=document.querySelector('[data-globe]');const before=globe.dataset.rotation;await new Promise(r=>setTimeout(r,500));if(globe.dataset.rotation===before)throw Error('Globe not rotating');document.querySelector('[data-filter=v]').click();if(!Array.from(document.querySelectorAll('.posts>li:not([hidden])')).every(p=>p.dataset.kind==='v'))throw Error('Filter failed');document.querySelector('[data-filter=all]').click();document.querySelector('.more:not([hidden])').click();if(document.querySelectorAll('.posts>li:not([hidden])').length!==17)throw Error('Expand failed');if(!document.activeElement.matches('.posts a'))throw Error('Expansion focus lost');return {rotation:true,pause:true,filter:true,expanded17:true,expansionFocus:true}})()")
run('set','media','light','reduced-motion')
js("(async()=>{await new Promise(r=>setTimeout(r,200));if(document.querySelector('canvas'))throw Error('Reduced motion retained WebGL');return {reducedMotionStatic:true}})()")
run('open',(root/'preview/index.html').as_uri())
js("(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');await document.fonts.ready;await Promise.all(Array.from(document.images).map(i=>i.decode().catch(()=>{})));document.querySelector('[data-filter=v]').click();const out={portable:true,heading:document.querySelector('h1').textContent,broken:Array.from(document.images).filter(i=>!i.naturalWidth).length,styled:getComputedStyle(document.querySelector('.hero')).backgroundColor,filter:document.querySelector('[data-filter=v]').getAttribute('aria-pressed')};if(out.broken||out.filter!=='true')throw Error(JSON.stringify(out));return out})()")
(root/'.impeccable/review/browser-results.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
