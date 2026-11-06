import * as THREE from 'three';

// Perjalanan belajar: kamera maju menembus foto saat halaman digulir.
// Kamera tidak pernah berputar dan foto selalu sejajar layar, jadi foto tidak warp dan tampil utuh.
// Foto bergantian di jalur kiri dan kanan supaya tengah layar selalu kosong untuk kata besar.
const STEP=1.9, START_Z=8, END_GAP=9, FAR=18, NEAR=1.2, SMOOTH=.09;
const SLOT_Y=[1.3,-.35,.55,1.4,-.25,.75];
const SLOT_X=[0,.7,.25,.9,.1,.5];
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=(a:number,b:number,v:number)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};

export async function mountJourney(root:HTMLElement){
  const track=root.querySelector<HTMLElement>('[data-journey-track]')!;
  const stage=root.querySelector<HTMLElement>('.journey-stage')!;
  const mount=root.querySelector<HTMLElement>('.journey-canvas')!;
  const words=Array.from(root.querySelectorAll<HTMLElement>('.journey-words span'));
  const docks=Array.from(root.querySelectorAll<HTMLButtonElement>('[data-act-target]'));
  const sources=Array.from(root.querySelectorAll<HTMLImageElement>('.journey-photos img')).map(img=>img.getAttribute('src')!);
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(40,1,.1,60);
  const loader=new THREE.TextureLoader();
  const textures=await Promise.all(sources.map(src=>loader.loadAsync(src)));
  const geometry=new THREE.PlaneGeometry(1,1);
  const planes=textures.map((map,i)=>{
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    const material=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
    const mesh=new THREE.Mesh(geometry,material);mesh.position.z=-i*STEP;scene.add(mesh);
    const image=map.image as HTMLImageElement;
    return {mesh,material,aspect:image.width/image.height,home:0};
  });
  const lastZ=-(planes.length-1)*STEP;
  const layout=()=>{
    const w=stage.clientWidth,h=stage.clientHeight,aspect=w/h;
    renderer.setSize(w,h);camera.aspect=aspect;camera.updateProjectionMatrix();
    // Layar sempit: foto bergantian atas dan bawah. Layar lebar: kiri dan kanan.
    portrait=aspect<.8;
    const height=portrait?1.2:1.9,laneX=Math.max(2.4,1.65*aspect);
    planes.forEach((p,i)=>{const side=i%2?1:-1;p.mesh.scale.set(height*p.aspect,height,1);const k=Math.floor(i/2)%6;p.mesh.position.x=portrait?side*(.15+SLOT_X[k]*.6):side*(laneX+SLOT_X[k]);p.home=portrait?.35-side*(1.3+SLOT_X[k]*.5):SLOT_Y[k];});
  };
  const range=()=>Math.max(1,track.offsetHeight-stage.offsetHeight);
  const trackTop=()=>track.getBoundingClientRect().top+scrollY;
  const stickyTop=()=>parseFloat(getComputedStyle(stage).top)||0;
  let portrait=false,target=0,current=0,mouseX=0,mouseY=0,act=-1,time=0,last=0,disposed=false;
  const setAct=(index:number)=>{if(index===act)return;act=index;words.forEach((w,i)=>w.classList.toggle('active',i===index));docks.forEach((d,i)=>{d.classList.toggle('active',i===index);d.setAttribute('aria-pressed',String(i===index));});};
  const tick=(now:number)=>{
    if(disposed)return;const delta=last?Math.min((now-last)/1000,.05):0;last=now;time+=delta;
    target=clamp((stickyTop()-track.getBoundingClientRect().top)/range());
    current+=(target-current)*SMOOTH;
    const camZ=START_Z+current*(lastZ+END_GAP-START_Z);
    camera.position.x+=(mouseX*.45-camera.position.x)*.05;
    camera.position.y+=(.15-mouseY*.28-camera.position.y)*.05;
    camera.position.z=camZ;
    planes.forEach((p,i)=>{const d=camZ-p.mesh.position.z,far=portrait?13:FAR,o=smooth(far,far-5,d)*smooth(.3,NEAR,d);p.mesh.visible=o>.01;p.material.opacity=o;p.mesh.position.y=p.home+Math.sin(time*.5+i)*.05;});
    setAct(Math.min(2,Math.floor(current*3)));
    docks.forEach((d,i)=>d.style.setProperty('--p',String(clamp(current*3-i))));
    root.dataset.progress=current.toFixed(3);
    renderer.render(scene,camera);
  };
  const pointer=(e:PointerEvent)=>{const r=stage.getBoundingClientRect();mouseX=(e.clientX-r.left)/r.width*2-1;mouseY=(e.clientY-r.top)/r.height*2-1;};
  const go=(e:Event)=>{const i=Number((e.currentTarget as HTMLElement).dataset.actTarget);scrollTo({top:trackTop()-stickyTop()+(i+.5)/3*range(),behavior:'smooth'});};
  stage.addEventListener('pointermove',pointer);docks.forEach(d=>d.addEventListener('click',go));
  mount.append(renderer.domElement);layout();setAct(0);root.dataset.live='true';
  const resizeObserver=new ResizeObserver(layout);resizeObserver.observe(stage);
  const observer=new IntersectionObserver(([entry])=>{last=0;renderer.setAnimationLoop(entry.isIntersecting?tick:null);});observer.observe(stage);
  const lose=(event:Event)=>{event.preventDefault();cleanup();};renderer.domElement.addEventListener('webglcontextlost',lose);
  function cleanup(){if(disposed)return;disposed=true;renderer.setAnimationLoop(null);resizeObserver.disconnect();observer.disconnect();stage.removeEventListener('pointermove',pointer);docks.forEach(d=>d.removeEventListener('click',go));renderer.domElement.removeEventListener('webglcontextlost',lose);renderer.domElement.remove();planes.forEach(p=>{p.material.map?.dispose();p.material.dispose();});geometry.dispose();renderer.dispose();root.dataset.live='false';root.dataset.ready='false';}
  return cleanup;
}
