import * as THREE from 'three';
import { latLonToPosition } from '../lib/behavior.mjs';
import points from '../data/handoff/globe-points.json';

const AUTO_SPEED=.04, DRAG_YAW=.0045, DRAG_TILT=.003, TILT_MIN=-.9, TILT_MAX=.5, INERTIA=.9;

export async function mountGlobe(host:HTMLElement){
  const mount=host.querySelector<HTMLElement>('.globe-render')!;
  let renderer:THREE.WebGLRenderer;
  try {renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{return ()=>{};}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(38,1,.1,100);
  camera.position.set(0,0,4.9);
  const group=new THREE.Group();scene.add(group);group.rotation.set(-.24,-(115+90)*Math.PI/180,-.12);
  const loader=new THREE.TextureLoader();
  let texture:THREE.Texture,sprite:THREE.Texture;
  try{[texture,sprite]=await Promise.all([loader.loadAsync('/assets/globe/earth-dark-2048.webp'),loader.loadAsync('/assets/logo/balloon-sprite.png')]);}catch{renderer.dispose();return ()=>{};}
  texture.colorSpace=THREE.SRGBColorSpace;sprite.colorSpace=THREE.SRGBColorSpace;
  const geometry=new THREE.SphereGeometry(1.55,64,40);
  const material=new THREE.MeshPhongMaterial({map:texture,color:0x6b8eb9,emissive:0x719bca,emissiveMap:texture,emissiveIntensity:.5,shininess:4});
  group.add(new THREE.Mesh(geometry,material));
  scene.add(new THREE.AmbientLight(0xb2ceff,.7));
  const sun=new THREE.DirectionalLight(0xa6d7ff,1.1);sun.position.set(-3,4,3);scene.add(sun);
  const atmosphereGeometry=new THREE.SphereGeometry(1.58,48,32);
  const atmosphereMaterial=new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,vertexShader:'varying vec3 vNormal; varying vec3 vPosition; void main(){vNormal=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.0);vPosition=p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 vNormal; varying vec3 vPosition; void main(){float rim=pow(1.0-abs(dot(normalize(vNormal),normalize(-vPosition))),3.0);gl_FragColor=vec4(0.64,0.83,0.95,rim*0.42);}'});
  group.add(new THREE.Mesh(atmosphereGeometry,atmosphereMaterial));
  const narrow=host.clientWidth<900;
  // Logo seragam: satu Balon per titik. Points selalu menghadap kamera, jadi logo tidak miring.
  const nodes=points.map(p=>new THREE.Vector3(...latLonToPosition(p.lat,p.lng,1)));
  const markerGeometry=new THREE.BufferGeometry().setFromPoints(nodes.map(n=>n.clone().multiplyScalar(1.575)));
  const markerMaterial=new THREE.PointsMaterial({map:sprite,size:narrow?22:30,sizeAttenuation:false,transparent:true,alphaTest:.35,depthWrite:false});
  group.add(new THREE.Points(markerGeometry,markerMaterial));
  // Jaringan: tiap titik tersambung ke 2 tetangga terdekat, Indonesia (indeks 0) ke titik yang tersebar. Denyut dihitung di shader.
  const seen=new Set<string>(),links:[THREE.Vector3,THREE.Vector3][]=[];
  const link=(i:number,j:number)=>{const key=i<j?`${i}-${j}`:`${j}-${i}`;if(i!==j&&!seen.has(key)){seen.add(key);links.push([nodes[i],nodes[j]]);}};
  nodes.forEach((n,i)=>nodes.map((m,j)=>[n.angleTo(m),j]).filter(([,j])=>j!==i).sort((a,b)=>a[0]-b[0]).slice(0,2).forEach(([,j])=>link(i,j)));
  for(let j=1;j<nodes.length;j+=5)link(0,j);
  const STEPS=36,arcPos:number[]=[],arcT:number[]=[],arcPhase:number[]=[],arcSpeed:number[]=[];
  const arcPoint=(a:THREE.Vector3,b:THREE.Vector3,w:number,t:number)=>a.clone().multiplyScalar(Math.sin((1-t)*w)).add(b.clone().multiplyScalar(Math.sin(t*w))).divideScalar(Math.sin(w)).multiplyScalar(1.565+(.025+.15*w/Math.PI)*Math.sin(Math.PI*t));
  links.forEach(([a,b],k)=>{const w=a.angleTo(b),phase=(k*.61803)%1,speed=.09+.07*((k*.37)%1);for(let i=0;i<STEPS;i++)for(const t of [i/STEPS,(i+1)/STEPS]){const p=arcPoint(a,b,w,t);arcPos.push(p.x,p.y,p.z);arcT.push(t);arcPhase.push(phase);arcSpeed.push(speed);}});
  const arcGeometry=new THREE.BufferGeometry();
  arcGeometry.setAttribute('position',new THREE.Float32BufferAttribute(arcPos,3));arcGeometry.setAttribute('aT',new THREE.Float32BufferAttribute(arcT,1));arcGeometry.setAttribute('aPhase',new THREE.Float32BufferAttribute(arcPhase,1));arcGeometry.setAttribute('aSpeed',new THREE.Float32BufferAttribute(arcSpeed,1));
  const arcMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:{value:0}},vertexShader:'uniform float uTime;attribute float aT;attribute float aPhase;attribute float aSpeed;varying float vA;void main(){float head=fract(uTime*aSpeed+aPhase)*1.6-.3;float d=aT-head;vA=.16+.84*smoothstep(-.3,0.,d)*step(d,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float vA;void main(){gl_FragColor=vec4(.64,.83,.95,vA);}'});
  group.add(new THREE.LineSegments(arcGeometry,arcMaterial));
  let visible=true,disposed=false,last=0,dragging=false,lastX=0,lastY=0,spin=0;
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera);};
  const tick=(time:number)=>{if(disposed)return;const delta=last?Math.min((time-last)/1000,.05):0;last=time;if(!visible||document.hidden)return;arcMaterial.uniforms.uTime.value+=delta;if(!dragging){group.rotation.y+=spin;spin*=INERTIA;group.rotation.y+=delta*AUTO_SPEED;}host.dataset.rotation=group.rotation.y.toFixed(4);renderer.render(scene,camera);};
  // Geser untuk memutar. Di layar sentuh geser vertikal tetap menggulir halaman (touch-action: pan-y).
  const down=(e:PointerEvent)=>{dragging=true;spin=0;lastX=e.clientX;lastY=e.clientY;host.dataset.dragging='true';host.setPointerCapture(e.pointerId);};
  const move=(e:PointerEvent)=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;spin=dx*DRAG_YAW*.5;group.rotation.y+=dx*DRAG_YAW;group.rotation.x=Math.min(TILT_MAX,Math.max(TILT_MIN,group.rotation.x+dy*DRAG_TILT));};
  const up=()=>{dragging=false;host.dataset.dragging='false';};
  host.addEventListener('pointerdown',down);host.addEventListener('pointermove',move);host.addEventListener('pointerup',up);host.addEventListener('pointercancel',up);
  mount.append(renderer.domElement);resize();host.dataset.ready='true';
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});observer.observe(host.closest('.hero')!);
  const lose=(event:Event)=>{event.preventDefault();cleanup();};renderer.domElement.addEventListener('webglcontextlost',lose);
  renderer.setAnimationLoop(tick);
  function cleanup(){if(disposed)return;disposed=true;renderer.setAnimationLoop(null);resizeObserver.disconnect();observer.disconnect();host.removeEventListener('pointerdown',down);host.removeEventListener('pointermove',move);host.removeEventListener('pointerup',up);host.removeEventListener('pointercancel',up);renderer.domElement.removeEventListener('webglcontextlost',lose);renderer.domElement.remove();geometry.dispose();material.dispose();texture.dispose();sprite.dispose();atmosphereGeometry.dispose();atmosphereMaterial.dispose();markerGeometry.dispose();markerMaterial.dispose();arcGeometry.dispose();arcMaterial.dispose();renderer.dispose();host.dataset.ready='false';}
  return cleanup;
}
