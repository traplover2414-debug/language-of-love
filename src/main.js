import * as THREE from 'three';
const words=['I LOVE YOU','TE AMO','JE T’AIME','ICH LIEBE DICH','TI AMO','Я ТЕБЯ ЛЮБЛЮ','შენ მიყვარხარ','SENI SEVIYORUM','愛してる','사랑해','我爱你','أحبك','Σ’ΑΓΑΠΩ','EU TE AMO','IK HOU VAN JOU','VOLIM TE','KOCHAM CIĘ','TE QUIERO','MAHAL KITA','NAKUPENDA','NGIYAKUTHANDA','T’ESTIMO','SARANGHAE','MOHABBATAM','AŠ TAVE MYLIU','MINÄ RAKASTAN SINUA'];
const TOTAL=22186,stage=document.querySelector('#stage'),counter=document.querySelector('#count');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x070309);
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,100);
camera.position.set(0,6.7,7.8);camera.lookAt(0,0,0);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;stage.appendChild(renderer.domElement);
scene.add(new THREE.AmbientLight(0xffffff,.95));
const pink=new THREE.PointLight(0xff9bc8,2.4,18);pink.position.set(-2,4,5);scene.add(pink);
const green=new THREE.PointLight(0x72e8ad,1.2,12);green.position.set(1,-2,3);scene.add(green);

// Each particle is a tiny text tile. The atlas contains repeated love messages,
// and the flower is sampled as curved, overlapping petal surfaces.
const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=2048;
const ac=atlas.getContext('2d');ac.clearRect(0,0,2048,2048);ac.textAlign='center';ac.textBaseline='middle';
for(let i=0;i<64;i++){const w=words[i%words.length],x=(i%8)*256+128,y=Math.floor(i/8)*256+128;
 ac.font=(w.length>13?'500 27px':'600 36px')+' Arial,sans-serif';ac.fillStyle='#fff';ac.shadowColor='#fff';ac.shadowBlur=2;ac.fillText(w,x,y,238);}
const atlasTexture=new THREE.CanvasTexture(atlas);atlasTexture.colorSpace=THREE.SRGBColorSpace;
let seed=11722;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const range=(a,b)=>a+random()*(b-a);
const pos=new Float32Array(TOTAL*3),scatter=new Float32Array(TOTAL*3),uv=new Float32Array(TOTAL*2),rgb=new Float32Array(TOTAL*3),sizes=new Float32Array(TOTAL);
function put(i,x,y,z,type='petal'){
 const j=i*3;pos[j]=x;pos[j+1]=y;pos[j+2]=z;
 scatter[j]=range(-7,7);scatter[j+1]=range(-5,5);scatter[j+2]=range(-7,7);
 const tile=Math.floor(random()*64);uv[i*2]=(tile%8)/8;uv[i*2+1]=Math.floor(tile/8)/8;
 let color;
 if(type==='stem'||type==='leaf')color=new THREE.Color().setHSL(type==='stem'?.39:.34,.72,range(.42,.66));
 else if(type==='center')color=new THREE.Color().setHSL(.92,.56,range(.58,.78));
 else color=new THREE.Color().setHSL(.93+range(-.035,.035),.48,range(.52,.75));
 rgb[j]=color.r;rgb[j+1]=color.g;rgb[j+2]=color.b;
 sizes[i]=type==='stem'?range(8,12):range(9,15);
}
let n=0;
// Nine broad petals, built as thousands of text points on each curved surface.
// The outer layers are wider and flatter; inner layers curl upward into the bowl.
const layers=[
 {petals:9,count:3900,length:2.55,width:1.04,base:0.02,curl:.12},
 {petals:9,count:3400,length:2.18,width:.94,base:.10,curl:.22},
 {petals:9,count:3000,length:1.78,width:.82,base:.19,curl:.36},
 {petals:8,count:2600,length:1.38,width:.68,base:.29,curl:.52},
 {petals:7,count:2100,length:1.02,width:.52,base:.39,curl:.68}
];
for(const L of layers){
 for(let k=0;k<L.count;k++){
  const petal=Math.floor(random()*L.petals),u=range(.015,1),v=range(-1,1);
  const a=petal*Math.PI*2/L.petals+v*.32+range(-.018,.018);
  const halfWidth=L.width*Math.pow(Math.sin(Math.PI*u),.68);
  const side=v*halfWidth;
  const r=.10+u*L.length;
  const x=Math.cos(a)*r-Math.sin(a)*side;
  const z=Math.sin(a)*r+Math.cos(a)*side;
  const y=L.base+Math.pow(u,1.5)*.11+Math.pow(Math.abs(v),1.6)*L.curl+
    Math.sin(u*11+petal)*.035+Math.cos(v*3)*.025;
  put(n++,x,y,z,'petal');
 }
}
// Dense center made of short glowing pink text strokes.
while(n< TOTAL-1900){const a=range(0,Math.PI*2),r=Math.sqrt(random())*.43;put(n++,Math.cos(a)*r,.78+range(-.05,.08),Math.sin(a)*r,'center');}
// Stem extends down from the flower; leaves sweep out to both sides.
while(n<TOTAL){
 if(n<TOTAL-1200){const t=range(0,1);put(n++,.035*Math.sin(t*4),-.08-t*1.9,-.08,'stem');}
 else {const side=random()<.5?-1:1,t=range(0,1),v=range(-1,1);put(n++,side*(.06+t*1.12),-.42+Math.sin(t*Math.PI)*.17+v*.12,-.25-t*.38,'leaf');}
}
const geometry=new THREE.BufferGeometry();
geometry.setAttribute('position',new THREE.BufferAttribute(pos,3));
geometry.setAttribute('aScatter',new THREE.BufferAttribute(scatter,3));
geometry.setAttribute('aUv',new THREE.BufferAttribute(uv,2));
geometry.setAttribute('aColor',new THREE.BufferAttribute(rgb,3));
geometry.setAttribute('aSize',new THREE.BufferAttribute(sizes,1));
const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uForm:{value:0},uAtlas:{value:atlasTexture},uViewport:{value:new THREE.Vector2(innerWidth,innerHeight)}},
vertexShader:`attribute vec3 aScatter;attribute vec2 aUv;attribute vec3 aColor;attribute float aSize;uniform float uTime,uForm;uniform vec2 uViewport;varying vec2 vUv;varying vec3 vColor;void main(){vec3 p=mix(aScatter,position,uForm);p+=vec3(sin(uTime*.55+position.z*2.)*.012,cos(uTime*.7+position.x*2.)*.01,sin(uTime*.6+position.z*3.)*.012);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSize*(uViewport.y/850.)*(8.5/-mv.z),3.,26.);vUv=aUv;vColor=aColor;}`,
fragmentShader:`uniform sampler2D uAtlas;varying vec2 vUv;varying vec3 vColor;void main(){vec2 uv=vUv+gl_PointCoord/8.;vec4 tex=texture2D(uAtlas,uv);if(tex.a<.10)discard;gl_FragColor=vec4(vColor*tex.rgb,tex.a*.98);}`});
const flower=new THREE.Points(geometry,material);scene.add(flower);
// Fine dust adds depth without replacing the typography.
const dustGeo=new THREE.BufferGeometry(),dustPos=new Float32Array(500*3);
for(let i=0;i<500;i++){dustPos[i*3]=range(-5,5);dustPos[i*3+1]=range(-1,3);dustPos[i*3+2]=range(-5,5);}
dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));
scene.add(new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xf2a9cb,size:.012,transparent:true,opacity:.45})));
let dragging=false,lastX=0,lastY=0,rx=0,rz=0,targetX=0,targetZ=0,zoom=1;
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;targetZ+=(e.clientX-lastX)*.006;targetX+=(e.clientY-lastY)*.004;lastX=e.clientX;lastY=e.clientY});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);renderer.domElement.addEventListener('pointercancel',()=>dragging=false);
renderer.domElement.addEventListener('wheel',e=>{zoom=THREE.MathUtils.clamp(zoom-e.deltaY*.001,.72,1.35)},{passive:true});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);material.uniforms.uViewport.value.set(innerWidth,innerHeight)});
const clock=new THREE.Clock();let time=0;
function animate(){requestAnimationFrame(animate);time+=Math.min(clock.getDelta(),.05);material.uniforms.uTime.value=time;const form=THREE.MathUtils.smoothstep(time,1,7);material.uniforms.uForm.value=form;rx+=(targetX+Math.sin(time*.16)*.025-rx)*.025;rz+=(targetZ+Math.sin(time*.12)*.035-rz)*.025;flower.rotation.set(rx,0,rz);camera.position.set(0,6.7/zoom,7.8/zoom);camera.lookAt(0,0,0);counter.innerHTML=Math.floor(TOTAL*form).toLocaleString()+' <small>/ 22,186</small>';renderer.render(scene,camera);}
animate();
