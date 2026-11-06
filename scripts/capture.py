import subprocess, base64, pathlib, json
root=pathlib.Path(__file__).resolve().parents[1]
out=root/'.impeccable/review';out.mkdir(parents=True,exist_ok=True)
def run(*args):
    p=subprocess.run(['npm.cmd','exec','--cache',r'D:\npm-cache','--yes','--package','agent-browser','--','agent-browser','--session','remax-396a25307d29',*args],cwd=root,capture_output=True,text=True,encoding='utf-8')
    print(p.stdout.strip());
    if p.returncode: raise RuntimeError(p.stderr or p.stdout)
    return p.stdout
def js(code):return run('eval','-b',base64.b64encode(code.encode()).decode())
run('set','viewport','1440','1000')
run('open','http://127.0.0.1:4322/')
js("(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');await document.fonts.ready;await Promise.all(Array.from(document.images).map(i=>i.decode().catch(()=>{})));return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth}})()")
run('screenshot',str(out/'hero-repro.png'))
run('screenshot','--full',str(out/'desktop.png'))
run('set','viewport','390','844')
run('open','http://127.0.0.1:4322/')
js("(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');await document.fonts.ready;await Promise.all(Array.from(document.images).map(i=>i.decode().catch(()=>{})));return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,canvas:document.querySelectorAll('canvas').length}})()")
run('screenshot','--full',str(out/'mobile.png'))
run('screenshot',str(out/'mobile-hero.png'))
run('a11y','--json')
