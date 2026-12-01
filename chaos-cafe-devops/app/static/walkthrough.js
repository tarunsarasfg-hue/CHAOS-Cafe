import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector("#cafe-world");
const progressLabel = document.querySelector("#progress");
let scene, camera, renderer, clock, cafe;
let progress = 0, mouseX = 0, mouseY = 0, lookX = 0, lookY = 0;
const spinObjects = [];
const animatedPeople = [];

function material(color, roughness=.55, metalness=.12) {
  return new THREE.MeshStandardMaterial({color, roughness, metalness});
}
function box(parent, size, position, mat, edgeColor=null) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  mesh.position.set(...position); parent.add(mesh);
  if (edgeColor) {
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry),
      new THREE.LineBasicMaterial({color: edgeColor, transparent:true, opacity:.55}));
    edges.position.copy(mesh.position); parent.add(edges);
  }
  return mesh;
}
function makeRoom() {
  // Warm timber floor and long central aisle.
  box(cafe,[32,.3,100],[0,-.2,-38],material(0x5b402d));
  const floorGrid = new THREE.GridHelper(32,32,0x98734c,0x74583e);
  floorGrid.position.set(0,-.035,-38); floorGrid.material.transparent=true; floorGrid.material.opacity=.16; cafe.add(floorGrid);
  // Walls and ceiling beams create a traversable café interior.
  box(cafe,[.35,8,100],[-12,4,-38],material(0x30271f));
  box(cafe,[.35,8,100],[12,4,-38],material(0x30271f));
  for(let z=7;z>-85;z-=12){
    box(cafe,[24,.22,.28],[0,7.6,z],material(0x9a754f));
    box(cafe,[.22,7.5,.22],[-11.6,3.7,z],material(0x876644));
    box(cafe,[.22,7.5,.22],[11.6,3.7,z],material(0x876644));
  }
  // Warm hanging lamps.
  for(let z=2;z>-80;z-=17){
    const cord=box(cafe,[.035,1.1,.035],[0,6.9,z],material(0x171713));
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(.25,16,12),new THREE.MeshBasicMaterial({color:0xffd69a}));
    lamp.position.set(0,6.25,z); cafe.add(lamp);
    const light=new THREE.PointLight(0xffbd75,17,13);light.position.set(0,6,z);cafe.add(light);
  }
}
function makeCounter() {
  const wood=material(0x6e4930,.72), dark=material(0x292b25,.3,.3), brass=material(0xb38a52,.35,.7);
  // Counter on the right side of the aisle.
  box(cafe,[7,1.15,2.3],[6.8,.65,-18],wood,0xc49a65);
  box(cafe,[7,.12,2.4],[6.8,1.27,-18],brass);
  // Espresso machine silhouette on counter.
  box(cafe,[2.4,2.2,1.5],[6.8,2.95,-18],dark,0xb8a17b);
  box(cafe,[1.75,.72,.12],[6.8,3.15,-17.2],material(0x8f9e83,.25,.25));
  box(cafe,[.32,.75,.32],[6.8,1.85,-17.2],brass);
  // Cups and grinder.
  for(let i=0;i<3;i++){
    const cup=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,.32,18),material(0xe7ddca));
    cup.position.set(5.45+i*.55,1.52,-17.7);cafe.add(cup);
  }
  box(cafe,[.85,1.7,.9],[9.5,2.15,-18],material(0x343a32),0x9e8a69);

  // A customer-facing POS computer with a readable menu on its screen.
  const pos = new THREE.Group();
  pos.position.set(3.9,1.38,-18.0);
  cafe.add(pos);
  const posFrame=material(0x171a16,.32,.38);
  box(pos,[1.55,1.05,.16],[0,.78,0],posFrame,0xc4a574);
  box(pos,[1.39,.88,.025],[0,.79,.095],material(0xf0e7d7,.8,0));
  const menuCanvas=document.createElement('canvas');menuCanvas.width=900;menuCanvas.height=600;
  const mctx=menuCanvas.getContext('2d');
  mctx.fillStyle='#f4ecdc';mctx.fillRect(0,0,900,600);
  mctx.fillStyle='#4c3324';mctx.font='bold 58px Georgia';mctx.fillText('CHAOS CAFE',58,82);
  mctx.fillStyle='#9a7045';mctx.font='24px Arial';mctx.fillText('COUNTER MENU  /  FRESHLY BREWED',60,122);
  mctx.strokeStyle='#c9b394';mctx.lineWidth=3;mctx.beginPath();mctx.moveTo(60,150);mctx.lineTo(840,150);mctx.stroke();
  const menuRows=[['HOUSE ESPRESSO','₹160'],['BROWN SUGAR LATTE','₹220'],['CAPPUCCINO','₹190'],['BUTTER CROISSANT','₹180']];
  menuRows.forEach((row,i)=>{const y=235+i*82;mctx.fillStyle='#33271f';mctx.font='bold 34px Arial';mctx.fillText(row[0],62,y);mctx.textAlign='right';mctx.fillStyle='#80552f';mctx.font='bold 34px Arial';mctx.fillText(row[1],835,y);mctx.textAlign='left';});
  const menuTexture=new THREE.CanvasTexture(menuCanvas);menuTexture.colorSpace=THREE.SRGBColorSpace;
  const posScreen=new THREE.Mesh(new THREE.PlaneGeometry(1.36,.85),new THREE.MeshBasicMaterial({map:menuTexture}));
  posScreen.position.set(0,.79,.115);pos.add(posScreen);
  const stand=box(pos,[.22,.45,.22],[0,.22,-.03],material(0x77766b,.28,.55));
  box(pos,[.72,.08,.48],[0,.04,-.02],posFrame);

  // Replace blank-looking black display panels with illuminated Chaos Café brand banners.
  function addBrandBanner(x,y,z,w,h,rotationY=0){
    const banner=new THREE.Group();banner.position.set(x,y,z);banner.rotation.y=rotationY;cafe.add(banner);
    box(banner,[w+.18,h+.18,.12],[0,0,0],material(0x33251b,.35,.35),0xc59b62);
    const art=document.createElement('canvas');art.width=1200;art.height=420;
    const ctx=art.getContext('2d');
    const grad=ctx.createLinearGradient(0,0,1200,420);grad.addColorStop(0,'#171d17');grad.addColorStop(.55,'#3a291d');grad.addColorStop(1,'#171d17');
    ctx.fillStyle=grad;ctx.fillRect(0,0,1200,420);
    ctx.strokeStyle='#c9a16b';ctx.lineWidth=7;ctx.strokeRect(22,22,1156,376);
    ctx.textAlign='center';ctx.fillStyle='#f4e7d0';ctx.font='bold 118px Georgia';ctx.fillText('CHAOS CAFÉ',600,205);
    ctx.fillStyle='#d7b98b';ctx.font='30px Arial';ctx.letterSpacing='9px';ctx.fillText('COFFEE  •  COMMUNITY  •  A LITTLE CHAOS',600,285);
    ctx.fillStyle='#b9a58a';ctx.font='22px Arial';ctx.fillText('FRESHLY BREWED UNCERTAINTY',600,340);
    const tex=new THREE.CanvasTexture(art);tex.colorSpace=THREE.SRGBColorSpace;
    const plane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));plane.position.z=.071;banner.add(plane);
    const glow=new THREE.PointLight(0xffc77f,4,7);glow.position.set(0,0,1.1);banner.add(glow);
  }
  addBrandBanner(6.8,5.15,-19.35,5.2,1.8,0);
  addBrandBanner(6.8,3.95,-19.32,3.7,.72,0);

  // Back shelves.
  box(cafe,[.25,3.4,6],[11.35,3.2,-22],wood);
  for(let y=2;y<5;y+=1.2){
    box(cafe,[.55,.12,5.5],[11.05,y,-22],brass);
    for(let i=0;i<5;i++){
      const jar=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.42,12),material(i%2?0x8d7659:0xbbb09b));
      jar.position.set(10.95,y+.27,-24+i*1.05);cafe.add(jar);
    }
  }
}
function makeSeating() {
  const seat=material(0x8b6043), table=material(0x49372a), leg=material(0x242720,.35,.4);
  for(const z of [-4,-31,-48,-66]){
    // Left-side two-seat tables.
    const x=-6.8;
    box(cafe,[2.7,.16,1.8],[x,1.45,z],table);
    for(const dx of [-1,1])for(const dz of [-.6,.6])box(cafe,[.12,1.4,.12],[x+dx, .7,z+dz],leg);
    for(const dx of [-2.1,2.1]){
      box(cafe,[1.15,.35,1.05],[x+dx,.9,z],seat);
      box(cafe,[1.15,.12,1.05],[x+dx,1.65,z],seat);
      box(cafe,[.12,1.35,.12],[x+dx-.48,1.05,z-.42],leg);
      box(cafe,[.12,1.35,.12],[x+dx+.48,1.05,z-.42],leg);
    }
    const mug=new THREE.Mesh(new THREE.CylinderGeometry(.15,.17,.23,16),material(0xe5d9c6));
    mug.position.set(x,1.65,z);cafe.add(mug);
  }
}
function makeWindowsAndPlants() {
  const glass=new THREE.MeshBasicMaterial({color:0x8eb2a0,transparent:true,opacity:.22});
  for(const side of [-1,1]){
    for(let z=0;z>-80;z-=18){
      box(cafe,[.08,3.4,6],[side*11.78,4,z],glass,0xd0b98f);
      // Simple leafy plant: stem and clustered spheres.
      const pot=new THREE.Mesh(new THREE.CylinderGeometry(.38,.28,.65,16),material(0x9c7553));
      pot.position.set(side===-1?-10.4:10.4,.35,z-4);cafe.add(pot);
      for(let i=0;i<6;i++){
        const leaf=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),material(0x47664a));
        leaf.position.set((side===-1?-10.4:10.4)+(Math.random()-.5)*.8,1.15+Math.random()*.5,z-4+(Math.random()-.5)*.8);
        leaf.scale.set(.8,1.5,.8);cafe.add(leaf);
      }
    }
  }
}

function makePerson(x, z, outfit, skin, hair, role='guest', rotation=0) {
  const person = new THREE.Group();
  person.position.set(x, 0, z); person.rotation.y = rotation; cafe.add(person);
  const clothes = material(outfit, .82), skinMat = material(skin, .9), hairMat = material(hair, .95);
  const dark = material(0x29231e, .9);
  // Legs, shoes and torso are deliberately simple but proportioned like people.
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.105,.13,.78,10), dark);
    leg.position.set(side*.13,.48,0); person.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(.22,.11,.34), dark);
    shoe.position.set(side*.13,.09,.07); person.add(shoe);
  }
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(.25,.31,.82,12), clothes);
  torso.position.y=1.28; person.add(torso);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.09,.1,.16,10),skinMat);
  neck.position.y=1.78;person.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.235,16,14),skinMat);
  head.position.y=2.02;person.add(head);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(.24,14,10,0,Math.PI*2,0,Math.PI*.55),hairMat);
  hairCap.position.set(0,2.08,-.015);person.add(hairCap);
  const arms=[];
  for(const side of [-1,1]){
    const pivot=new THREE.Group();pivot.position.set(side*.29,1.58,0);person.add(pivot);
    const arm=new THREE.Mesh(new THREE.CylinderGeometry(.085,.105,.68,10),clothes);
    arm.position.y=-.32;arm.rotation.z=side*.12;pivot.add(arm);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),skinMat);hand.position.y=-.68;pivot.add(hand);
    arms.push(pivot);
  }
  if(role==='barista'){
    const apron=new THREE.Mesh(new THREE.BoxGeometry(.39,.58,.035),material(0xd6c7aa));
    apron.position.set(0,1.24,.27);person.add(apron);
  }
  if(role==='guest'){
    const cup=new THREE.Mesh(new THREE.CylinderGeometry(.075,.09,.15,12),material(0xf0e7d7));
    cup.position.set(.4,1.03,.05);person.add(cup);
  }
  animatedPeople.push({person,arms,phase:Math.random()*Math.PI*2,role});
  return person;
}
function makeFloatingMenuBoard(){
  const board=new THREE.Group();board.position.set(6.7,5.15,-21.1);board.rotation.y=-.08;cafe.add(board);
  const frame=material(0x241b15,.4,.35), face=material(0x171b16,.8);
  box(board,[4.5,2.35,.2],[0,0,0],frame);
  box(board,[4.28,2.13,.04],[0,0,.13],face);
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#171b16';ctx.fillRect(0,0,1024,512);
  ctx.fillStyle='#d7b98b';ctx.font='bold 42px Georgia';ctx.fillText('CHAOS CAFÉ',55,82);
  ctx.fillStyle='#f4eee2';ctx.font='34px Georgia';
  ctx.fillText('HOUSE ESPRESSO',55,175);ctx.fillText('BROWN SUGAR LATTE',55,260);ctx.fillText('BUTTER CROISSANT',55,345);
  ctx.fillStyle='#d7b98b';ctx.font='32px monospace';ctx.textAlign='right';
  ctx.fillText('₹160',950,175);ctx.fillText('₹220',950,260);ctx.fillText('₹180',950,345);
  ctx.textAlign='left';ctx.fillStyle='#a99d89';ctx.font='20px monospace';ctx.fillText('FRESHLY BREWED · ALWAYS A LITTLE UNPREDICTABLE',55,435);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(4.15,2.02),new THREE.MeshBasicMaterial({map:texture}));sign.position.z=.17;board.add(sign);
  const glow=new THREE.PointLight(0xffc77f,7,8);glow.position.set(0,-1.3,1);board.add(glow);
  spinObjects.push({object:board,speed:.00012});
}
function populateCafe(){
  // Barista behind the counter, a guest ordering, and two friends chatting in the aisle.
  makePerson(9.25,-18,0x526653,0xc88e68,0x30251e,'barista',Math.PI/2);
  makePerson(3.35,-14.4,0x9b6349,0xd7a27d,0x241c18,'guest',-Math.PI/2);
  makePerson(-3.2,-33,0x536b83,0x9d674b,0x171513,'guest',.3);
  makePerson(-5.1,-33.8,0xb17b43,0xe0b58f,0x39271e,'guest',-.5);
  makePerson(-7.4,-51,0x765b78,0xb97e5c,0x211b19,'guest',Math.PI);
}

function makeDust() {
  const n=850, positions=new Float32Array(n*3);
  for(let i=0;i<n;i++){
    positions[i*3]=(Math.random()-.5)*23;
    positions[i*3+1]=Math.random()*7;
    positions[i*3+2]=Math.random()*-95+10;
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const points=new THREE.Points(geo,new THREE.PointsMaterial({color:0xffd8a0,size:.035,transparent:true,opacity:.45}));
  cafe.add(points);spinObjects.push({object:points,speed:.0007});
}
function init(){
  scene=new THREE.Scene();scene.background=new THREE.Color(0x090b09);scene.fog=new THREE.FogExp2(0x090b09,.022);
  camera=new THREE.PerspectiveCamera(57,innerWidth/innerHeight,.1,160);camera.position.set(0,4.6,15);
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
  scene.add(new THREE.HemisphereLight(0xffe2bd,0x24180f,1.65));
  const key=new THREE.DirectionalLight(0xffd4a0,2.1);key.position.set(-5,12,6);scene.add(key);
  const fill=new THREE.PointLight(0xb1c8a0,28,40);fill.position.set(-7,5,-23);scene.add(fill);
  cafe=new THREE.Group();scene.add(cafe);
  makeRoom();makeCounter();makeSeating();makeWindowsAndPlants();makeFloatingMenuBoard();populateCafe();makeDust();
  clock=new THREE.Clock();
  addEventListener("resize",resize);
  addEventListener("scroll",updateProgress,{passive:true});
  addEventListener("pointermove",e=>{mouseX=(e.clientX/innerWidth-.5)*2;mouseY=(e.clientY/innerHeight-.5)*2},{passive:true});
  updateProgress();animate();
}
function updateProgress(){
  const max=document.documentElement.scrollHeight-innerHeight;
  progress=max>0?scrollY/max:0;
  const el=document.querySelector("#progress");if(el)el.textContent=String(Math.round(progress*100)).padStart(2,"0")+"%";
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))}
function animate(){
  requestAnimationFrame(animate);
  const t=clock.getElapsedTime();
  // Each scroll moves the camera deeper into the café. Pointer movement changes the view.
  const targetZ=15-progress*91;
  camera.position.z+=(targetZ-camera.position.z)*.045;
  camera.position.y+=(4.6+Math.sin(t*.25)*.08-mouseY*.65-camera.position.y)*.025;
  lookX+=(mouseX*1.8-lookX)*.025;lookY+=(-mouseY*.45-lookY)*.025;
  camera.position.x+=(lookX-camera.position.x)*.025;
  camera.lookAt(lookX*.55,2.6+lookY,camera.position.z-15);
  spinObjects.forEach(item=>{item.object.rotation.y+=item.speed});
  animatedPeople.forEach(({person,arms,phase,role})=>{
    const sway=Math.sin(t*1.15+phase); person.position.y=(role==='barista'?0.015:0.025)*sway;
    arms[0].rotation.x=.12+sway*.045; arms[1].rotation.x=-.08-sway*.04;
  });
  renderer.render(scene,camera);
}
init();

// Fetch the Flask status endpoint independently from the visual 3D scene.
async function refreshMachineStatus(){
  const stateEl=document.querySelector("#machineState");
  const messageEl=document.querySelector("#machineMessage");
  const checkedEl=document.querySelector("#checkedAt");
  try{
    const response=await fetch("/api/status",{cache:"no-store"});
    if(!response.ok)throw new Error("Status endpoint returned "+response.status);
    const data=await response.json();
    stateEl.className="machine-state "+data.machine;
    stateEl.innerHTML=data.machine.toUpperCase()+"<span>.</span>";
    messageEl.textContent=data.message;
    checkedEl.textContent=new Date(data.checked_at).toLocaleTimeString();
  }catch(error){
    stateEl.className="machine-state down";
    stateEl.innerHTML='OFFLINE<span>.</span>';
    messageEl.textContent="The status service could not be reached.";
    checkedEl.textContent="CHECK FAILED";
  }
}
document.querySelector("#refreshStatus")?.addEventListener("click",refreshMachineStatus);
refreshMachineStatus();
