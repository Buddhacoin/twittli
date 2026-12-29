const T=THREE,$=id=>document.getElementById(id),scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,155)
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
const canvas=renderer.domElement
document.body.append(canvas)
const V=(x,y,z)=>new T.Vector3(x,y,z),pi=Math.PI
// Keep CSS viewport, drawing buffer and hit coordinates together, including Safari bar changes.
let vw=0,vh=0,ratio=0
function resize(){
 const w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio,1.6)
 if(!w||!h||w===vw&&h===vh&&ratio===r)return
 vw=w;vh=h;ratio=r
 camera.aspect=w/h;camera.updateProjectionMatrix()
 renderer.setDrawingBufferSize(w,h,r)
 canvas.style.width=w+'px';canvas.style.height=h+'px'
}
resize()
window.addEventListener('resize',resize)
window.visualViewport?.addEventListener('resize',resize)
window.addEventListener('pageshow',resize)
window.addEventListener('orientationchange',()=>{cancelInput();requestAnimationFrame(resize)})
canvas.addEventListener('webglcontextrestored',()=>{vw=0;resize()})
scene.background=new T.Color(0x74c3ff)
scene.fog=new T.Fog(0xc3e6ff,14,57)
scene.add(new T.HemisphereLight(0xfffaff,0xffdeca,1.7))
const sun=new T.DirectionalLight(0xffedc4,3.05)
scene.add(sun,sun.target)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:1,far:90})
sun.shadow.normalBias=.023
const cube=new T.BoxGeometry(),m=new T.Matrix4(),base=new T.MeshLambertMaterial()
const texels=new Uint8Array(16*16*4)
for(let i=0;i<256;i++){
 const l=229+Math.floor(26*Math.abs(Math.sin(i*7301.83)))
 texels.set([l,l,l,255],i*4)
}
base.map=new T.DataTexture(texels,16,16)
base.map.needsUpdate=true
let blocks=[],terrain,solids=[],water
function box(x,y,z,w,h,d,color){blocks.push([x,y,z,w,h,d,color])}
function assemble(data,mat){
 const obj=new T.InstancedMesh(cube,mat,data.length)
 data.forEach(([x,y,z,w,h,d,c,angle=0,roll=false],i)=>{obj.setMatrixAt(i,(roll?m.makeRotationZ(angle):m.makeRotationY(angle)).scale(V(w,h,d)).setPosition(x,y,z));obj.setColorAt(i,new T.Color(c))})
 obj.receiveShadow=obj.castShadow=true;scene.add(obj);return obj
}
const {sin,cos,abs,floor,round,max,min}=Math
function rnd(x,z){let a=sin(x*42.31+z*79.4)*43758;return a-floor(a)}
function land(x,z){
 return ground.surface(x,z)-(globalThis.digs?.get(x+','+z)||0)
}
// Include the canopy, roof overhangs and small props in the camera sweep.
const cameraCells=new Map()
function indexScenery(data){
 cameraCells.clear()
 for(const [x,y,z,w,h,d,,angle,roll] of data){
  if(h<.08||y+h/2<.35)continue
  const W=(angle?Math.hypot(w,roll?h:d):w)/2+.13
  const H=(roll?Math.hypot(w,h):h)/2+.13
  const D=(angle&&!roll?Math.hypot(w,d):d)/2+.13
  const bounds=[x-W,x+W,y-H,y+H,z-D,z+D]
  for(let i=round(x-W);i<=round(x+W);i++)for(let j=round(z-D);j<=round(z+D);j++){
   const k=i+','+j
   if(!cameraCells.has(k))cameraCells.set(k,[])
   cameraCells.get(k).push(bounds)
  }
 }
}
function cameraBlocked(x,y,z){
 const cells=cameraCells.get(round(x)+','+round(z))
 return cells?.some(b=>x>b[0]&&x<b[1]&&y>b[2]&&y<b[3]&&z>b[4]&&z<b[5])
}
function tree(x,y,z,r){
 box(x,y+1.4,z,.66,2.8,.66,0x754427)
 const palette=r>.85?[0xf8a1b0,0xffc7ba]:r>.46?[0x519b37,0x89bf30]:[0x267d50,0x47af56]
 box(x,y+2.7,z,2.8,1.7,2.8,palette[0]);box(x+.22,y+3.8,z,1.95,1.2,2,palette[1])
 if(abs(x)<19&&abs(z)<18){
  for(let i=0;i<112;i++){
   const t=i*.62,R=.5+rnd(x+i,z)*1.44
   const c=palette[i%2]
   box(x+R*cos(t),y+4.4-R*.75+rnd(i,7)*.55,z+R*sin(t),.46,.36,.48,new T.Color(c).multiplyScalar(.65+.9*rnd(i,18)))
  }
 }
 for(let i=0;i<24;i++){
  const t=i*.79
  box(x+1.41*cos(t),y+2.6+rnd(x+i,z)*1.24,z+1.41*sin(t),.67,.66,.68,palette[i%2])
 }
}
function home(x,y,z,r,tower=false){
 const h=tower?7.3:3+r*2,w=tower?4:5
 box(x,y+h/2,z,w,h,4,0xffe7bb)
 for(let k of [-1,1]){
  const front=z+k*2.08
  for(let i=0;i<h/.36-1;i++){
   for(let j of [-1,1])box(x+j*(w/2-.16),y+.18+.36*i,front,.36+(i%2)*.22,.345,.19,i%2?0xa99885:0xe1ccb1)
  }
  for(let i of [-1,1]){
   box(x+i*1.35,y+1,front,.97,.16,.41,0x783c28)
   box(x+i*1.35,y+2.32,front,1,.13,.43,0x914726)
   for(let j of [-1,1])box(x+i*1.35+j*.43,y+1.65,front,.084,1.29,.148,0x603329)
  }
  for(let i=0;i<5;i++){
   const count=12-2*i
   const width=(w+1-i*.94)/count
   for(let j=0;j<count;j++){
    const c=[0xc04627,0xd95634,0xe05b37,0xaa301d][floor(4*rnd(x+j,i))]
    box(x+(j-count/2+.5)*width,y+h+.45*i,z+k*(tower?2.51-i*.41:2.56),width-.016,.44,.157,c)
   }
  }
  if(tower){
   for(let u of [2.77,4.59]){
    box(x,y+u,z,w+.4,.18,4.6,0x885236)
    box(x,y+u+.14,z,w+.26,.12,4.48,0xf6d8a1)
   }
   for(let i=-1;i<=1;i++){
    box(x+i*.93,y+3.68,front,.59,1.23,.12,0x382935)
    box(x+i*.93,y+3.68,front+k*.08,.064,1.23,.1,0xc3894e)
    box(x+i*.93,y+4.27,front,.75,.115,.32,0xc3894e)
   }
  }
 }
 for(const i of [-1,1])for(const k of [-1,1])box(x+i*w*.48,y+h/2,z+k*1.94,.26,h,.3,0x713e2c)
 for(let n=0;n<5;n++){
   for(let k of [-1,1])box(x+k*((w+1-n*.94)/2-.09),y+h+.45*n+.09,z,.2,.4,tower?5-n*.82:5.2,0xf07849)
 }
 for(let n=0;n<5;n++)box(x,y+h+.45*n,z,w+1-n*.94,.55,tower?5-n*.82:5.1,n%2?0xb63220:0xdc5032)
 for(let k of [-1,1]){
  box(x,y+1,z+k*2.03,.86,2,.11,0x703e28)
  for(let i of [-1,1]){
   box(x+i*1.35,y+1.65,z+k*2.03,.77,1.15,.12,0x42566a)
   box(x+i*1.35,y+1.64,z+k*2.11,.11,1.12,.1,0xffdb87)
   box(x+i*1.35,y+1.64,z+k*2.11,.77,.09,.1,0xffdb87)
  }
  if(tower){
   box(x,y+6,z+k*2.04,2.38,2.38,.14,0x793f2a)
   box(x,y+6,z+k*2.13,2.12,2.12,.14,0xfff3d9)
   for(let j=0;j<12;j++)box(x+.87*cos(j*pi/6),y+6+.87*sin(j*pi/6),z+k*2.23,.12,.12,.1,0x3c2426)
   box(x,y+6.32,z+k*2.26,.12,.8,.09,0x462e27)
   box(x+.33,y+6,z+k*2.26,.7,.11,.09,0x462e27)
  }
 }
 box(x,y+h-.2,z,w+.2,.24,4.23,0x793d20);box(x,y+.25,z,w+.17,.52,4.21,0x938e87);if(tower){box(x,y+h+3,z,.12,3,.12,0x513028);box(x+.7,y+h+4,z,1.4,.8,.11,0xf65533)}
}
const edits=new Map(),placed=new Map(),peers=new Map(),party=new Map()
const mats=[0xba7135,0x999ca4,0x85bc37,0x85e2e8,0xd66b47,0xffcd56]
let pick=0,px=0,pz=7.6,yaw=0,pitch=.095,centerX=999,centerZ=999
function town(cx,cz){
 blocks=[]
 // Keep the summit silhouette in view while the far terrain chunks stream in.
 const farZ=abs(cx)<50&&cz<18&&cz>-22?min(cz-37,-43):cz-37
 for(let x=cx-37;x<=cx+37;x++)for(let z=farZ;z<=cz+37;z++){
  const h=land(x,z),r=rnd(x,z),street=abs(x)<16&&z<=-5&&z>=-17&&(x===0||z===-7)
  const ridge=z<=-22&&h>4&&abs(x)<=42
  // Extend only exposed columns. A shaft costs the same at any depth.
  const bottom=min(h-1,-3,land(x+1,z),land(x-1,z),land(x,z+1),land(x,z-1))
  box(x,(h+bottom)/2-.02,z,1,h-bottom-.04,1,ridge?[0x7485a0,0x8995a8,0x646e81][floor(r*3)]:0x936743)
  box(x,h-.16,z,1,.32,1,h>=13?0xffffff:h<0?(ground.surface(x,z)<0?0x72aa96:0x84796c):street||h===0?0xe1bb7d:[0x8ac534,0x9aca45,0x80b934,0x89bf38][floor(r*4)])
  if(h<1||street&&z!==-11)continue
  if(abs(x)<=15&&z>=-17&&z<=-6){
   if(z===-11&&x%7===0)home(x+3,h,z,r,x===0)
   if(z===-16&&ground.treeAt(x,z))tree(x,h,z,r)
  }else if(abs(x)<7&&z<16&&z>4)continue;else if(ground.treeAt(x,z))tree(x,h,z,r)
  else if(r<.055){box(x,h+.16,z,.08,.32,.08,0x3c8b32);box(x,h+.34,z,.26,.18,.26,r>.03?0xfff8d3:0xf786a9)}
 }
 if(abs(cx)<50&&abs(cz)<50)valley(cx,cz)
 for(let i=0;i<36;i++)box(cx+floor(rnd(i,7)*74)-37,19+rnd(i,2)*5,cz+floor(rnd(i,18)*74)-37,6,1,2.8,0xffffff)
 if(terrain){scene.remove(terrain);terrain.dispose()}
 indexScenery(blocks)
 terrain=assemble(blocks,base)
 if(!water)water=lake()
 // Water covers the natural river only, never excavations.
 if(water.position.y!==-.14||water.position.x!==cx||water.position.z!==cz){
  const vertices=[]
  for(let i=-52;i<=52;i++)for(let j=-52;j<=52;j++){
   if(ground.surface(cx+i,cz+j)>=0)continue
   const x=i-.5,z=-j-.5
   vertices.push(x,z,0,x+1,z,0,x+1,z+1,0,x,z,0,x+1,z+1,0,x,z+1,0)
  }
  water.geometry.dispose()
  water.geometry=new T.BufferGeometry()
  water.geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  water.position.set(cx,-.14,cz)
 }
}
// Six materials share the same grid and colliders. Cache faces across players.
function blockFace(id,cap){
 const size=16,data=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const ring=max(abs(x-7.5),abs(y-7.5))
  const line=y%5===0||(x+floor(y/5)*4)%8===0
  let c=mats[id],l=.83+.25*rnd(x,y)
  if(id===0){
   if(cap)c=[0x9a5427,0xfcb561,0xe68c3f,0xb8652e,0xffc877,0xd18c45,0xf5b356,0x965228][floor(ring)]
   else l*=.5+.66*rnd(x,1)+.14*rnd(x,floor(y/6))
  }else if(id===1||id===4){
   l*=line?.58:.93+.2*rnd(floor((x+floor(y/5)*4)/8),floor(y/5))
  }else if(id===2&&!cap&&y<11+floor(rnd(x,3)*3))c=0x875032
  else if(id===3)c=ring>7||x===y?0xeaffff:0x47acb8
  else if(id===5)c=ring>6?0xa35e1c:0xffe990
  const i=4*(x+y*size)
  data.set([min(255,(c>>16)*l),min(255,((c>>8)&255)*l),min(255,(c&255)*l),255],i)
 }
 const map=new T.DataTexture(data,size,size)
 map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 return new T.MeshLambertMaterial({map,transparent:id===3,opacity:id===3?.48:1,emissive:id===5?0x995c11:0})
}
const faces=mats.map((_,i)=>{
 const side=blockFace(i,false),top=blockFace(i,true)
 return [side,side,top,i===2?side:top,side,side]
})
let hero=actor(),heading=-.62
function turnPlayer(showFace=!front){
 front=showFace
 heading=-yaw+(front?pi+.15:-.62)
}
const ghost=new T.LineSegments(new T.EdgesGeometry(cube),new T.LineBasicMaterial({color:0xddffff}))
ghost.add(new T.Mesh(cube,new T.MeshBasicMaterial({color:0x00ffff,transparent:true,opacity:.22})));scene.add(ghost)
const panel=$('panel'),names=['Дерево','Камень','Дёрн','Стекло','Кирпич','Свет']
let fading;function say(t){clearTimeout(fading);$('tip').textContent=t;$('tip').style.opacity=1;fading=setTimeout(()=>$('tip').style.opacity=0,2800)}
let user,key='',pattern,teach=false,shown=0,repeat=false,loading=false
let api,login,profile
function toggleTools(open){
 $('tools').hidden=!open
 $('menu').setAttribute('aria-expanded',String(open))
 if(open){cancelInput();close()}
}
$('menu').onclick=()=>toggleTools($('tools').hidden)
$('tools').onclick=e=>{if(e.target.closest('button'))toggleTools(false)}
function modal(title,text,actions){
 toggleTools(false);cancelInput()
 panel.hidden=false;panel.scrollTop=0;panel.innerHTML='<h2></h2><p></p>';panel.firstChild.textContent=title;panel.children[1].textContent=text
 for(const [label,action] of actions){
  let b=document.createElement('button');b.textContent=label;b.onclick=async()=>{b.disabled=true;try{await action()}catch(e){if(panel.hidden)say(e.message);else{const error=panel.querySelector('small')||document.createElement('small');error.textContent=e.message;panel.append(error);error.scrollIntoView({block:'nearest'})}}finally{b.disabled=false}};panel.append(b)
 }
 const dismiss=document.createElement('button')
 dismiss.id='dismiss';dismiss.textContent='×';dismiss.setAttribute('aria-label',ru?'Свернуть':'Dismiss')
 dismiss.onclick=close;panel.append(dismiss)
}
function close(){panel.hidden=true;panel.replaceChildren()}
const ru=document.documentElement.lang==='ru'
async function enter(){
 user=await api('login');setPlayer(user.look);pattern=user.skill;close();await sync()
 say(ru?'Выберите точку и нажмите кнопку действия':'Pick a spot and press the action button')
}
$('pet').onclick=()=>{
 if(!user)return login()
 const actions=teach?[['Запомнить',async()=>{if(shown<2)throw Error('Покажите ещё один блок');pattern=(await api('learn',{skill:shown})).pattern;teach=false;close();say('Питомец запомнил '+shown+' блоков')}]]:[['Показать',()=>{teach=true;repeat=false;shown=0;close();say('Поставьте 2–6 блоков рядом. Затем нажмите «Питомец»')}]]
 if(pattern)actions.push(['Повторить',()=>{repeat=true;teach=false;close();say('Выберите место для копии')}])
 actions.push(['Закрыть',close])
 const styles=['sprout','onyx','jade','bunny']
 const labels=ru?['Росток','Оникс','Нефрит','Зефир']:['Sprout','Onyx','Jade','Mallow']
 modal(labels[styles.indexOf(user.pet||'sprout')],teach?'Показано блоков — '+shown:'Питомец запоминает форму и материалы постройки. Затем сможет повторить её на новом месте.',actions)
}
$('reset').onclick=()=>{cancelInput();px=0;pz=7.6;height=support(px,pz,1);speedY=0;unstick();yaw=0;pitch=.095;zoom=1;turnPlayer(false)}
const draw=()=>{
 $('bar').replaceChildren()
 mats.forEach((c,i)=>{
  const b=document.createElement('button')
  b.className=pick===i?'active':''
  b.innerHTML='<svg viewBox="0 0 40 40"><path fill="#'+c.toString(16).padStart(6,'0')+'" d="M20 2L38 11V29L20 38L2 29V11Z"/><path fill="#fff5" d="M20 2L38 11L20 20L2 11Z"/><path fill="#0003" d="M20 20L38 11V29L20 38Z"/></svg>'+names[i]
  b.setAttribute('aria-label',names[i]);b.title=names[i]
  b.onclick=()=>{pick=i;draw();if(user&&hero.look[9])equipTool(0)};$('bar').append(b)
 })
}
draw()
function replaceBlocks(records){
 const next=new Set()
 for(const r of records){
  const k=[r.x,r.y,r.z].join()
  next.add(k)
  if(placed.get(k)?.userData.material===r.material)continue
  if(placed.has(k))scene.remove(placed.get(k))
  const b=new T.Mesh(cube,faces[r.material])
  b.position.set(r.x,r.y+.5,r.z);b.scale.setScalar(.995)
  b.castShadow=b.receiveShadow=true;scene.add(b)
  b.userData=r;placed.set(k,b)
 }
 for(const [k,b] of placed)if(!next.has(k)){scene.remove(b);placed.delete(k)}
}
async function sync(){
 if(!user||loading)return
 loading=true
 try{
  const state=await api('sync',{x:round(px),z:round(pz),angle:-hero.a.rotation.y,lift:height-level(px,pz)})
  if(state.item!==user.item){user.item=state.item;setPlayer(hero.look)}
  const next=new Map(state.digs.map(d=>[d.x+','+d.z,d.depth]))
  if(next.size!==(globalThis.digs?.size||0)||[...next].some(([k,v])=>globalThis.digs?.get(k)!==v)){globalThis.digs=next;centerX=Infinity}
  replaceBlocks(state.blocks)
  unstick()
  for(const [id,v] of peers)if(!state.peers.some(p=>p.id===id)){for(const obj of [v.a,v.p]){scene.remove(obj);obj.traverse(b=>{if(b.isInstancedMesh)b.dispose()})}peers.delete(id)}
  for(const r of state.peers){
   const look=r.look||initial
   if(peers.get(r.id)?.item!==r.item||String(peers.get(r.id)?.look)!==String(look)){
    if(peers.has(r.id))release(peers.get(r.id))
    peers.set(r.id,actor(look,scene,r.item));peers.get(r.id).item=r.item
   }
   const v=peers.get(r.id);v.name=r.name
   v.a.visible=v.p.visible=Math.hypot(r.x-px,r.z-pz)>1.9;v.a.position.set(r.x,level(r.x,r.z)+r.lift,r.z);v.a.rotation.y=-r.angle;v.p.position.copy(v.a.position).add(V(1,.8,0))
  }
  $('team').textContent='Союз · '+(peers.size+1)
 }catch(e){say(e.message)}finally{loading=false}
}
setInterval(sync,500)
function floorY(x,z){return ground.bridge(x,z)?1:ground.surface(x,z)<0?0:land(x,z)}
function level(x,z){
 x=round(x);z=round(z)
 let h=floorY(x,z)
 while(placed.has([x,h,z].join()))h++
 return h
}
const reach=4.5,ray=new T.Raycaster()
function nearby(x,y,z){return Math.hypot(x-px,y-height-.55,z-pz)<=reach}
function emptyCell(x,y,z){
 return y>=floorY(x,z)&&y<=45&&!ground.obstruction(x,z)&&!placed.has([x,y,z].join())&&
  !(abs(px-x)<.78&&abs(pz-z)<.78&&y<height+2.35&&y+1>height)
}
// Walk the exact voxel boundaries, stopping at the first occupied cell.
// This does not depend on mesh count or triangle ordering.
function target(x,y,remove=false){
 camera.updateMatrixWorld()
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera)
 const {origin:o,direction:d}=ray.ray
 const cell=[round(o.x),floor(o.y),round(o.z)]
 const delta=d.toArray(),step=delta.map(Math.sign)
 const edge=cell.map((c,i)=>!step[i]?Infinity:(c+(i===1?0:-.5)+(step[i]>0?1:0)-o.getComponent(i))/delta[i])
 const mode=teach||repeat?0:hero.look[9]
 let axis=-1
 for(let count=0;count<64;count++){
  const [X,Y,Z]=cell
  const wall=ground.obstruction(X,Z)
  if(wall&&Y<max(wall,floorY(X,Z)+3))return
  const block=placed.get(cell.join())?.userData
  if(block||Y<floorY(X,Z)){
   if(axis===-1)return
   if(remove||mode===1){
    if(block&&nearby(X,Y,Z))return block
    return
   }
   if(mode===4){
    if(block||!ground.canDig(X,Z)||Y!==land(X,Z)-1)return
    if(nearby(X,Y,Z))return {x:X,y:Y,z:Z,dig:true}
    return
   }
   if(mode===2){
    if(nearby(X,Y,Z))return block||{x:X,y:floorY(X,Z),z:Z}
    return
   }
   cell[axis]-=step[axis]
   if(nearby(...cell)&&emptyCell(...cell))return {x:cell[0],y:cell[1],z:cell[2]}
   return
  }
  axis=edge.indexOf(min(...edge))
  if(edge[axis]>15)return
  cell[axis]+=step[axis]
  edge[axis]+=abs(1/delta[axis])
 }
}
let busy=false
async function excavate(b,down=false){
 if(busy||!user||draft||!panel.hidden)return
 busy=true
 try{
  await sync()
  await api('dig',{x:b.x,y:b.y,z:b.z})
  if(down&&round(px)===b.x&&round(pz)===b.z&&freeBody(b.x,height,b.z)){
   px=b.x;pz=b.z;hover=null
  }
  say((ru?'Глубина · ':'Depth · ')+(ground.surface(b.x,b.z)-b.y))
 }catch(e){say(e.message)}finally{await sync();busy=false}
}
function digDown(){
 if(!user)return login()
 const x=round(px),z=round(pz)
 if(hero.look[9]!==4||draft||!panel.hidden||busy||speedY)return
 if(!ground.canDig(x,z)||height!==floorY(x,z))return say(ru?'Встаньте на грунт':'Stand on diggable ground')
 return excavate({x,y:height-1,z},true)
}
$('down').onclick=digDown
$('down').textContent=ru?'↓ Копать вниз':'↓ Dig down'
async function build(x,y,remove,locked){
 if(!user||!panel.hidden||busy)return
 const b=target(x,y,remove)
 if(!b)return say('Подойдите ближе')
 if(locked!==undefined&&(!locked||b.x!==locked.x||b.y!==locked.y||b.z!==locked.z))return
 if(b.dig)return excavate(b)
 if(!remove&&!repeat&&!teach&&hero.look[9]===2){
  if(!mark){mark=b;return say('Выберите вторую точку')}
  say('Расстояние в блоках · '+Math.hypot(b.x-mark.x,b.y-mark.y,b.z-mark.z).toFixed(1));mark=null;return
 }
 if(!repeat&&!teach&&hero.look[9]===1)remove=true
 const h=b.y
 const actions=repeat?pattern:[[0,0,0,remove?-1:pick]]
 if(actions.some(([dx,dy,dz,m])=>!nearby(b.x+dx,h+dy,b.z+dz)||(m>=0&&!emptyCell(b.x+dx,h+dy,b.z+dz))))return say('Подойдите ближе')
 busy=true
 try{
  await sync()
  for(const [dx,dy,dz,material] of actions){
   await api('place',{x:b.x+dx,y:h+dy,z:b.z+dz,material})
   if(teach&&material>=0)shown=min(6,shown+1)
  }
  say(repeat?(ru?'Питомец повторил постройку':'Pet copied the build'):teach?'Показано '+shown+' из 6':remove?'Блок убран':'Блок сохранён · Правая кнопка убирает блок')
 }catch(e){say(e.message)}finally{repeat=false;busy=false;await sync()}
}
let height=1,speedY=0
const radius=.26,bodyHeight=2.34
function support(x,z,y){
 let top=-Infinity
 for(let i=round(x-radius);i<=round(x+radius);i++)for(let k=round(z-radius);k<=round(z+radius);k++){
  top=max(top,floorY(i,k))
  if(y-top>16){
   for(const b of placed.values()){
    const r=b.userData
    if(r&&r.x===i&&r.z===k&&r.y+1<=y+.0001)top=max(top,r.y+1)
   }
  }else for(let j=floor(y+.0001)-1;j>=top;j--)if(placed.has([i,j,k].join())){top=j+1;break}
 }
 return top
}
function freeBody(x,y,z){
 for(let i=round(x-radius);i<=round(x+radius);i++)for(let k=round(z-radius);k<=round(z+radius);k++){
  if(ground.obstruction(i,k)||floorY(i,k)>y+.0001)return false
  for(let j=floor(y+.0001);j<y+bodyHeight;j++)if(placed.has([i,j,k].join()))return false
 }
 return true
}
// A remote edit can intersect the avatar, including at the home position.
function unstick(){
 if(freeBody(px,height,pz))return
 const x=round(px),z=round(pz)
 for(let r=0;r<=12;r++){
  for(let i=-r;i<=r;i++)for(let k=-r;k<=r;k++){
   if(max(abs(i),abs(k))!==r)continue
   const a=x+i,b=z+k,h=level(a,b)
   if(!freeBody(a,h,b))continue
   if(![[0,-1],[1,0],[0,1],[-1,0]].some(([u,v])=>freeBody(a+u,h,b+v)))continue
   px=a;pz=b;height=h;speedY=0
   return
  }
 }
}
function jump(){
 if(!panel.hidden||draft||speedY!==0||height>support(px,pz,height)+.01)return
 speedY=8
}
function advance(dt,dx,dz){
 const scale=(keys.has('ShiftLeft')||keys.has('ShiftRight')?8:5)/max(1,Math.hypot(dx,dz))
 const vx=scale*(dx*cos(yaw)-dz*sin(yaw)),vz=scale*(dz*cos(yaw)+dx*sin(yaw))
 if((dx||dz)&&panel.hidden){front=false;heading=-yaw+Math.atan2(-dx,-dz)}
 // Small steps keep the fast run from crossing a wall between animation frames.
 const parts=Math.ceil(dt*120)
 for(let i=0;i<parts;i++){
  const t=dt/parts
  if(panel.hidden&&(dx||dz)){
   const nx=px+t*vx,nz=pz+t*vz
   if(freeBody(nx,height,pz))px=nx
   if(freeBody(px,height,nz))pz=nz
   // Walk up natural terraces while moving. Built cubes require a deliberate jump.
   if(!speedY&&(px!==nx||pz!==nz)){
    const x=round(nx+Math.sign(vx)*radius),z=round(nz+Math.sign(vz)*radius)
    if(!ground.obstruction(x,z)&&floorY(x,z)===height+1)jump()
   }
  }
  const next=height+speedY*t-10*t*t,baseY=support(px,pz,height)
  if(next<=baseY){height=baseY;speedY=0}
  else if(next>height&&!freeBody(px,next,pz))speedY=0
  else {height=next;speedY=max(-32,speedY-20*t)}
 }
}
let pointer=null,joy=[0,0],hover=null,zoom=1,pinch=null
const touches=new Map()
function spacing(){
 const [a,b]=touches.values()
 return max(1,Math.hypot(a.x-b.x,a.y-b.y))
}
function scaleCamera(value){
 zoom=min(1.48,max(.35,value))
}
canvas.onwheel=e=>{
 if(draft||!panel.hidden)return
 e.preventDefault()
 scaleCamera(zoom*Math.exp(e.deltaY*(e.deltaMode ? .04 : .0018)))
}
function clearTouch(id){
 touches.delete(id)
 if(!touches.size)pinch=null
}
const keys=new Set()
onkeydown=e=>{
 if(e.code==='Escape'){if(draft)exitStudio();else if(!panel.hidden)close();else toggleTools($('tools').hidden);return}
 if(draft||!panel.hidden||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.code==='KeyF'&&!e.repeat&&hero.look[9]===4){digDown();return}
 if(e.code==='KeyE'&&!e.repeat){act();return}
 if(e.code==='KeyQ'&&!e.repeat){$('equip').click();return}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)jump();return}
 if(e.code==='KeyC'&&!e.repeat)turnPlayer()
 if(e.target.tagName!=='INPUT'){keys.add(e.code);if(+e.key>0&&+e.key<=6){$('bar').children[+e.key-1].click()}}}
onkeyup=e=>keys.delete(e.code)
function cancelInput(){
 keys.clear();joy=[0,0];touches.clear();pinch=pointer=hover=null
 $('pad').firstChild.style.transform=''
}
window.addEventListener('blur',cancelInput)
document.addEventListener('visibilitychange',cancelInput)
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(!panel.hidden)return
 if(typeof toggleTools==='function')toggleTools(false)
 canvas.setPointerCapture(e.pointerId)
 if(e.pointerType==='touch'&&!draft){
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(touches.size>=2){
   pointer=hover=null
   pinch={distance:spacing(),zoom}
   return
  }
 }
 if(pointer||pinch)return
 const x=e.clientX,y=e.clientY
 hover={x,y}
 pointer={id:e.pointerId,right:e.button===2,x,y,rot:yaw,tilt:pitch,spin,t:Date.now(),drag:false,
  placement:target(x,y),removal:target(x,y,true)}
}
canvas.onpointermove=e=>{
 if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pinch){
  if(touches.size===2)scaleCamera(pinch.zoom*pinch.distance/spacing())
  return
 }
 if(!pointer)return
 if(e.pointerId!==pointer.id)return
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
 if(!pointer.drag&&Math.hypot(dx,dy)<7)return
 pointer.drag=true;hover=null
 if(draft){spin=pointer.spin-dx*.012;return}
 yaw=pointer.rot-dx*.006
 pitch=min(1.33,max(-1.32,pointer.tilt+dy*.005))
}
canvas.onpointercancel=e=>{clearTouch(e.pointerId);if(pointer?.id===e.pointerId)pointer=null}
function aim(){return hover||{x:innerWidth*.56,y:innerHeight*.68}}
function act(){
 if(!user)return login()
 if(!panel.hidden||draft)return
 toggleTools(false)
 const {x,y}=aim()
 build(x,y,false)
}
canvas.onpointerup=e=>{
 clearTouch(e.pointerId)
 if(e.pointerId!==pointer?.id)return
 const tap=pointer
 pointer=null
 if(!draft&&!tap.drag&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<7){
  // A tap only aims. Commit via action, E or secondary mouse button.
  hover={x:tap.x,y:tap.y}
  if(tap.right&&user&&e.pointerType==='mouse')build(tap.x,tap.y,true,tap.removal)
 }
}
const pad=$('pad')
pad.onpointerdown=e=>{toggleTools(false);pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return
 const b=pad.getBoundingClientRect(),x=e.clientX-b.left-46,z=e.clientY-b.top-46,d=max(29,Math.hypot(x,z))
 joy=[x/d,z/d];pad.firstChild.style.transform='translate('+joy[0]*29+'px,'+joy[1]*29+'px)'
}
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=()=>{joy=[0,0];pad.firstChild.style.transform=''}
let last=0
function frame(t){
 resize()
 const dt=min(.08,(t-last)/1000);last=t
 if(draft){renderLook();requestAnimationFrame(frame);return}
 const dx=joy[0]+(keys.has('KeyD')||keys.has('ArrowRight'))-(keys.has('KeyA')||keys.has('ArrowLeft'))
 const dz=joy[1]+(keys.has('KeyS')||keys.has('ArrowDown'))-(keys.has('KeyW')||keys.has('ArrowUp'))
 advance(dt,dx,dz)
 if(abs(px-centerX)>9||abs(pz-centerZ)>9){centerX=round(px);centerZ=round(pz);town(centerX,centerZ)}
 const h=support(px,pz,height)
 hero.a.position.set(px,height,pz)
 hero.a.rotation.y=heading
 torch.visible=hero.look[9]===3;torch.position.set(px+1,height+1.9,pz-.6)
 water.material.uniforms.time.value=t*.001
 const step=(dx||dz)?.15*sin(t*.014):0
 hero.a.legs.forEach((b,i)=>b.rotation.x=(i?1:-1)*(speedY?.54:(dx||dz)?step*2.7:.17))
 hero.p.position.lerp(V(px+1.21*cos(yaw),h+.66+.09*sin(t*.004),pz+1.21*sin(yaw)),.135)
 for(const [id,v] of peers){
  const phase=t+id*233
  v.p.position.y=v.a.position.y+.72+.09*sin(phase*.004)
  v.p.rotation.y=-yaw+.3*sin(phase*.0016)
  v.p.rotation.z=.09*sin(phase*.002)
  v.p.userData.eyes.scale.y=max(.1,min(1,abs((phase%4700)-2350)/105))
 }
 hero.p.rotation.y=-yaw+.24+.24*sin(t*.0016)
 hero.p.rotation.z=.09*sin(t*.002)
 hero.p.userData.eyes.scale.y=max(.1,min(1,abs((t%4700)-2350)/105))
 const D=(innerWidth<600?5.65:5.06)*zoom
 const offset=min(1.66,innerWidth/innerHeight*1.1)*min(zoom,1)
 const eye=V(px,height+1.71,pz)
 const dir=V(sin(yaw)*cos(pitch),-sin(pitch),-cos(yaw)*cos(pitch))
 const desired=V(offset*cos(yaw),0,offset*sin(yaw)).addScaledVector(dir,-D)
 // Stop the orbit in front of obstacles. Steep upward aim transitions to eye level.
 camera.position.copy(eye)
 let fraction=0
 for(let i=1;i<=80;i++){
  const point=eye.clone().addScaledVector(desired,i/80)
  const X=round(point.x),Z=round(point.z),Y=floor(point.y)
  if(point.y<floorY(X,Z)+.2||cameraBlocked(point.x,point.y,point.z)||placed.has([X,Y,Z].join()))break
  fraction=i/80
 }
 if(height<ground.surface(round(px),round(pz))-1||fraction*D<2.1||pitch<-.45||zoom<.45)fraction=0
 camera.position.addScaledVector(desired,fraction)
 hero.a.visible=fraction>0
 camera.lookAt(camera.position.clone().add(dir))
 sun.position.set(px+14,h+24,pz+11);sun.target.position.set(px,h,pz)
 const removing=pointer?.right
 const next=target(hover?.x??innerWidth*.56,hover?.y??innerHeight*.68,removing)
 ghost.visible=Boolean(user&&next&&panel.hidden&&!busy&&!pointer?.drag)
 $('act').classList.toggle('ready',ghost.visible)
 $('down').hidden=hero.look[9]!==4
 if(next)ghost.position.set(next.x,next.y+(next.dig ? .518 : .5),next.z)
 renderer.render(scene,camera)
 requestAnimationFrame(frame)
}
