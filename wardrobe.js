const presets=[
 ['Шторм',[0,2,4,3,2,4,6,4,5,1]],['Комета',[1,3,5,4,3,7,4,3,4,0]],
 ['Риф',[0,1,7,1,1,5,1,1,7,2]],['Амбра',[1,4,6,2,0,6,7,2,6,1]],
 ['Зодчий',initial],['Искра',[1,2,3,0,3,1,2,1,1,1]],
 ['Пилот',[0,3,1,4,0,2,1,4,2,0]],['Терра',[1,4,2,2,0,3,3,2,0,3]],
 ['Мастер',[0,1,1,1,2,1,5,0,3,2]],['Луна',[1,1,0,4,1,2,4,3,2,0]],
 ['Маяк',[0,4,0,3,3,3,7,1,1,3]],['Астра',[1,0,2,1,2,0,6,4,3,1]]
]
const fields=[
 ['Персонаж','Мальчик','Девочка'],['Тон кожи','Медовый','Светлый','Золотистый','Бронзовый','Тёмный'],
 ['Причёска','Кудри','Чёлка','Косы','Пучки','Ирокез','Хвост','Каре','Волна'],['Волосы','Каштан','Блонд','Медь','Чёрный','Сирень'],
 ['Лицо','Улыбка','Подмигивание','Решимость','Веснушки'],['Одежда','Худи','Комбинезон','Спортивная','Куртка с шарфом','Броня','Тельняшка','Жилет','Мантия'],
 ['Цвет','Янтарь','Небо','Коралл','Мята','Сирень','Апельсин','Синий','Сливки'],
 ['Брюки','Индиго','Джинсы','Хаки','Вишня','Графит'],['Аксессуар','Без аксессуара','Очки','Наушники','Каска','Крылья','Визор','Корона','Ушки'],
 ['В руках','Блок','Молоток','Линейка','Фонарь','Лопата']
]
let draft,preview,spin=.35,front=false,mark=null
const studio=new T.Scene(),lens=new T.PerspectiveCamera(33,1,.1,18)
studio.background=new T.Color(0x244651)
studio.add(new T.HemisphereLight(0xfffaff,0xffdbac,2))
const keyLight=new T.DirectionalLight(0xfff4da,2.4)
keyLight.position.set(-4,7,-4);studio.add(keyLight)
const plinth=new T.Mesh(new T.CylinderGeometry(1.13,1.18,.12,12),new T.MeshStandardMaterial({color:0x50898a}))
plinth.position.y=-.065;studio.add(plinth)
function renderLook(){
 const narrow=innerWidth<700&&innerHeight>500,side=narrow?0:Math.min(innerWidth*.42,390)
 lens.aspect=innerWidth/innerHeight
 lens.updateProjectionMatrix()
 const targetY=narrow?-.47:1.26
 const dist=narrow?11.2:Math.max(6.6,5.5*innerHeight/(innerWidth-side))
 const off=-dist*.292*side/innerHeight
 lens.position.set(off,targetY+.45,-dist);lens.lookAt(off,targetY,0)
 preview.a.rotation.y=spin
 renderer.render(studio,lens)
}
function updatePreview(){
 if(preview)release(preview)
 preview=actor(draft,studio,user?.item);preview.p.visible=false
 document.querySelectorAll('#options select').forEach((el,i)=>el.value=draft[i])
 document.querySelectorAll('#styles button').forEach((el,i)=>el.classList.toggle('chosen',String(presets[i][1])===String(draft)))
}
function setPlayer(look){
 const old=hero
 hero=actor(look||initial,scene,user?.item,user?.pet)
 hero.a.position.copy(old.a.position);hero.p.position.copy(old.p.position)
 release(old);mark=null
 $('equip').textContent='↻ '+fields[9][hero.look[9]+1]
 $('act').querySelector('span').textContent=fields[9][hero.look[9]+1]
}
function exitStudio(){
 if(preview)release(preview)
 preview=null;draft=null
 document.body.classList.remove('editing')
}
function dress(){
 if(!user)return login()
 close();pointer=null;keys.clear();joy=[0,0]
 draft=hero.look.slice();spin=.35
 document.body.classList.add('editing')
 updatePreview()
}
for(const [label,look] of presets){
 const b=document.createElement('button');b.textContent=label
 b.style.setProperty('--swatch','#'+dyes[look[6]].toString(16).padStart(6,'0'))
 b.onclick=()=>{draft=look.slice();updatePreview()}
 $('styles').append(b)
}
fields.forEach(([label,...values],i)=>{
 const l=document.createElement('label'),select=document.createElement('select')
 l.textContent=label
 values.forEach((v,j)=>select.add(new Option(v,j)))
 select.onchange=()=>{draft[i]=+select.value;updatePreview()}
 l.append(select);$('options').append(l)
})
$('dress').onclick=dress
$('turn').onclick=()=>spin+=pi/2
$('cancel').onclick=exitStudio
$('save').onclick=async()=>{
 const b=$('save');b.disabled=true
 try{
  const {look}=await api('dress',{look:draft})
  user.look=look;setPlayer(look);exitStudio();turnPlayer(true)
  say([ru?'Выберите точку и нажмите кнопку действия':'Pick a spot and press the action button','Молоток убирает ваши блоки','Выберите две точки для замера','Фонарь освещает путь','Лопата снимает слой земли'][look[9]])
 }catch(e){b.textContent=e.message}
 finally{b.disabled=false}
}
$('face').onclick=()=>{turnPlayer()}
$('equip').onclick=()=>equipTool((hero.look[9]+1)%5)
async function equipTool(tool){
 if(!user)return login()
 const look=hero.look.slice();look[9]=tool
 try{setPlayer((await api('dress',{look})).look)}catch(e){say(e.message)}
}
const torch=new T.PointLight(0xffbc50,10,6)
scene.add(torch)
$('jump').onpointerdown=e=>{e.preventDefault();jump()}

$('act').onclick=act
$('act').querySelector('span').textContent=fields[9][1]
$('language').textContent=ru?'EN':'RU'
$('language').onclick=()=>location.search=ru?'?lang=en':'?lang=ru'
$('support').title=ru?'Магазин':'Shop'
$('support').setAttribute('aria-label',$('support').title)
$('menu').setAttribute('aria-label',ru?'Меню':'Menu')
if(key)enter().catch(()=>{key='';say(ru?'Войдите снова':'Please sign in again')})
else say(matchMedia('(any-pointer:coarse)').matches?(ru?'Слева движение · Свайп для обзора':'Move on the left · Swipe to look around'):(ru?'WASD · Пробел для прыжка · E для действия':'WASD · Space to jump · E for action'))
requestAnimationFrame(frame)
