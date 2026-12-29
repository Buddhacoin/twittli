import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const source=read('world.js')
function section(start,end){
 const i=source.indexOf(start),j=source.indexOf(end,i+1)
 assert(i>=0&&j>i,start)
 return source.slice(i,j)
}
const context=vm.createContext({console:{warn(){},log(){}}})
vm.runInContext(read('vendor/three.min.js'),context)
vm.runInContext(read('ground.js'),context)
vm.runInContext(`
const T=THREE,pi=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),camera=new T.PerspectiveCamera(54,16/9,.08,155)
const {sin,cos,abs,floor,round,max,min}=Math
const innerWidth=1600,innerHeight=900,placed=new Map(),digs=globalThis.digs=new Map(),keys=new Set()
const user={id:1},panel={hidden:true},hero={look:[0,0,0,0,0,0,0,0,0,0],a:{}},canvas={setPointerCapture(){}}
let yaw=0,pitch=.095,px=0,pz=7.6,front=false,draft=false,spin=0,heading=0,teach=false,repeat=false
${section('function land(','function tree(')}
${section('function floorY(','let busy=')}
${section('let height=1,speedY=0','const keys=new Set()')}
${section('canvas.onpointerdown=',"const pad=$('pad')")}
function orbit(){
 const h=support(px,pz,height)
 ${section(' const D=(innerWidth',' sun.position.set(')}
}
function start(x,z){
 placed.clear();digs.clear();px=x;pz=z;height=floorY(x,z);speedY=0;yaw=0;pitch=.095;hero.look[9]=0
}
function run(seconds,x,z){for(let i=0;i<round(seconds*120);i++)advance(1/120,x,z)}
`,context)
const run=code=>vm.runInContext(code,context)
test('default preview, misses and toolbar actions',()=>{
 run('start(0,7.6);orbit()')
 const point=run('target(896,612)')
 assert(point,'initial preview')
 console.log('Initial target',point)
 assert.equal(run('target(800,150)'),undefined)
 assert.equal(run('target(800,459)'),undefined)
 assert.equal(run('target(896,612,true)'),undefined)
 run('const first=target(896,612);placed.set([first.x,first.y,first.z].join(),{userData:{...first,owner:1}})')
 assert.equal(run('target(896,612,true)?.owner'),1)
 run('placed.clear();hero.look[9]=4')
 assert.equal(run('target(896,612)?.dig'),undefined)
 assert.equal(run('target(896,757)?.dig'),true)
})
test('swiping up looks skyward and out of ground, dragging back leaves eye mode',()=>{
 run('start(0,7.6);orbit();pointer={id:1,x:550,y:520,tilt:pitch,rot:yaw};canvas.onpointermove({pointerId:1,clientX:550,clientY:100});orbit()')
 assert(run('camera.getWorldDirection(V()).y>.9&&camera.position.y>height'))
 run('canvas.onpointermove({pointerId:1,clientX:550,clientY:560});orbit()')
 assert(run('hero.a.visible&&camera.getWorldDirection(V()).y<0'))
})
test('one block jump and landing, no walking into raised blocks',()=>{
 run("start(0,9);placed.set('1,1,9',{});run(.4,1,0)")
 assert(run('px<.25&&height===1'))
 run('jump();run(.26,1,0);run(1,0,0)')
 assert(run('round(px)===1&&height===2&&speedY===0'))
})
test('walls, trunks and raised towers stop movement',()=>{
 run('start(3,-7);run(2,0,-1)')
 assert(run('pz>-8.5'))
 run('start(-3,6);run(2,-1,0)')
 assert(run('px>-4.5'))
 run("start(0,8);placed.set('1,1,8',{});placed.set('1,2,8',{});jump();run(2,1,0)")
 assert(run('px<.25&&height===1'))
})
test('slope ascent reaches a playable peak',()=>{
 run('start(-2,-17);run(8,0,-1)')
 console.log('Climb',run('[px,pz,height]'))
 assert(run('height>=10'))
})
test('digging lowers the surface, respects no-dig areas',()=>{
 run("start(0,9);digs.set('0,9',1);run(.5,0,0)")
 assert.equal(run('height'),0)
 assert(run('!ground.canDig(3,-11)&&!ground.canDig(-5,6)&&!ground.canDig(1,6)'))
})

test('zoom, pinch and no accidental placement after a drag',()=>{
 run('start(0,7.6);pointer=null;zoom=1;canvas.onwheel({deltaY:-900,preventDefault(){}});orbit()')
 assert(run('!hero.a.visible&&zoom===.35'))
 run(`
  for(let id of [1,2])canvas.onpointerdown({pointerId:id,clientX:id*200,clientY:490,pointerType:'touch'})
  canvas.onpointermove({pointerId:2,clientX:242,clientY:490})
  for(let id of [1,2])canvas.onpointerup({pointerId:id})
  orbit()
 `)
 assert(run('hero.a.visible&&zoom>1&&!pointer&&!pinch'))
})
test('a canopy between the player and camera shortens the orbit',()=>{
 run('start(0,7.6);zoom=1;indexScenery([]);orbit()')
 const far=run('camera.position.z')
 run('indexScenery([[1,3,11,3,2,1]]);orbit()')
 assert.ok(run('camera.position.z')<far)
 assert.ok(run('hero.a.visible'))
 run('indexScenery([])')
})

test('home and a live edit inside the player leave a walkable exit',()=>{
 run('start(0,7.6);height=1;placed.set("0,2,8",{});for(let y=1;y<=3;y++)placed.set([-1,y,8].join(),{})')
 assert.equal(run('freeBody(px,height,pz)'),false)
 assert.ok(run('unstick();freeBody(px,height,pz)'))
 assert.equal(run('placed.size'),4)
 assert.ok(run('const prevZ=pz;run(.15,0,-1);pz!==prevZ'))
 assert.ok(run('placed.set([round(px),floor(height),round(pz)].join(),{});unstick();freeBody(px,height,pz)'))
})

test('deep shaft, negative floor, underground blocks and river collision',()=>{
 run("start(0,9);digs.set('0,9',1025);run(36,0,0);orbit()")
 assert.equal(run('height'),-1024)
 assert.ok(run('!hero.a.visible&&camera.position.y>height'))
 run("run(1,1,0)")
 assert.ok(run('px<.25'))
 run("px=0;hero.look[9]=4;pitch=1.33;orbit()")
 assert.equal(run('target(800,450)?.y'),-1025)
 run("placed.set('0,-100,9',{userData:{x:0,y:-100,z:9}})")
 assert.equal(run("support(0,9,1)"),-99)
 assert.equal(run("floorY(0,0)"),0)
})
