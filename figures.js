// Small bevels catch sunlight on individual fabric panels and leather trim.
function chamferedCube(){
 const geo=new T.BoxGeometry(1,1,1,4,4,4)
 const pos=geo.attributes.position,n=geo.attributes.normal
 for(let i=0;i<pos.count;i++){
  const v=V().fromBufferAttribute(pos,i).multiplyScalar(1.8).clampScalar(-.5,.5)
  const core=v.clone().clampScalar(-.439,.439),normal=v.sub(core).normalize()
  core.addScaledVector(normal,.061)
  pos.setXYZ(i,core.x,core.y,core.z)
  n.setXYZ(i,normal.x,normal.y,normal.z)
 }
 return geo
}
let bevel,cloth
const initial=[0,0,0,0,0,0,0,0,0,0]
const dyes=[0xffb610,0x1089d0,0xe73756,0x10ac82,0x995bea,0xff783e,0x243650,0xf5ebda]
function release(v){
 for(const obj of [v.a,v.p]){
  obj.removeFromParent()
  obj.traverse(b=>{if(b.isInstancedMesh)b.dispose()})
 }
}
function actor(look=initial,stage=scene,serial,kind){
 const [girl,tone,cut,tint,face,style,dye,pants,extra,tool]=look,color=dyes[dye]
 bevel??=chamferedCube()
 cloth??=new T.MeshStandardMaterial({roughness:.8})
 const a=new T.Group(),p=new T.Group()
 stage.add(a,p)
 const batches=new Map()
 function tile(parent,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(!batches.has(parent))batches.set(parent,[])
  const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(V(w,h,d)).setPosition(x,y,z)
  batches.get(parent).push([mat,new T.Color(c)])
 }
 const body=(...v)=>tile(a,...v)
 const skin=[0xffaa70,0xffcca2,0xd78b56,0x99502d,0x613328][tone],ink=0x202542,gold=0xffbc47,navy=[0x333767,0x245482,0x405039,0x4e2e39,0x262537][pants],trim=new T.Color(navy).multiplyScalar(1.7)
 const orange=new T.Color(color).multiplyScalar(.62)
 const hair=[.82,1.1,.68,1.22].map(v=>new T.Color([0x39222a,0xeaa540,0xb13c19,0x181830,0x854ac4][tint]).multiplyScalar(v))
 body(skin,0,1.81,0,.745,.68,.707)
 body(hair[0],0,2.14,0,.85,.39,.84)
 if(cut===0){
 for(let row=0;row<3;row++)for(let i=0;i<12;i++){
  const t=(i+row*.43)*pi/6,r=.39-.065*row,f=rnd(i,row)
  if(!row&&sin(t)<-.28)continue
  body(hair[floor(f*4)],r*cos(t),1.96+row*.184+f*.115,r*sin(t),.227+.07*f,.28,.26,.45*sin(t),-t,.68*f-.34)
 }
 body(hair[1],0,2.39,0,.29,.26,.37,.15,.23,-.25)
 for(let i=-3;i<=3;i++)body(hair[abs(i)%4],i*.105,1.87+.02*abs(i),.366,.116,.28,.105,.15)
 }else{
  for(let i=-3;i<=3;i++){
   body(hair[abs(i)],i*.123,2.24+.03*i,.015,.15,.23,.84,0,0,.24)
   body(hair[abs(i)],i*.12,2.075+.03*i,-.37,.13,.16,.13,0,0,.18)
  }
  for(const k of [-1,1]){
   body(hair[2],k*.368,2,.07,.111,.341,.57)
   if(cut===2)for(let j=0;j<5;j++)body(hair[j%4],k*(.407+.027*j),1.926-j*.142,.295,.185,.183,.21,0,.26*j)
   if(cut===3)body(hair[1],k*.39,2.326,.203,.332,.343,.332,.4,.4,.5)
  }
 }
 if(cut===4)for(let i=-3;i<=3;i++)body(hair[abs(i)],0,2.44-.019*i*i,i*.121,.19,.33,.15,.13*i)
 if(cut===5)for(let i=0;i<6;i++)body(hair[i%4],.07*sin(i),2.29-i*.125,.48+.11*sin(i*.57),.3-i*.029,.19,.22,.33)
 if(cut===6)for(let i=-4;i<=4;i++)body(hair[abs(i)%4],i*.105,1.93,.36,.13,.8-.04*abs(i),.2)
 if(cut===7)for(let i=-2;i<=2;i++)body(hair[abs(i)],i*.145,2.35,.03,.18,.38,.72,.44,0,-.17*i)
 if(style===4)for(let i=0;i<3;i++)body(i===1?gold:0x34446a,0,1.03+i*.14,-.26,.654,.122,.084)
 if(style===5)for(let i=0;i<4;i++)body(0xfffaf3,0,1+i*.123,-.25,.67,.048,.045)
 for(const k of [-1,1]){
  if(style===6){
   body(0x653724,k*.18,1.17,-.265,.28,.59,.075,0,0,k*.065)
   for(let j=0;j<3;j++)body(gold,k*.084,1.03+j*.12,-.311,.038,.038,.028)
  }
  if(style===7)for(let i=0;i<4;i++)body(i===3?gold:color,k*(.36+i*.034),1.444-i*.158,.304,.24,.21,.17,-.24,0,k*.19)
  if(extra===4)for(let j=0;j<4;j++)body(j%2?0xa9d6ff:0xfffafa,k*(.48+j*.116),1.23+j*.103,.47,.16,.516-j*.072,.13,0,0,-.36*k)
  if(extra===5){
   body(0x243450,k*.196,1.854,-.441,.345,.21,.083)
   body(0x4bddff,k*.196,1.857,-.49,.28,.14,.026)
  }
  if(extra===6)body(gold,k*.32,2.51,0,.104,.21,.146)
  if(extra===7)body(0x33949c,k*.365,2.44,0,.206,.39,.166,0,0,-.312*k)
 }
 if(extra===6){body(gold,0,2.396,0,.846,.1,.79);body(0xff4040,0,2.46,-.406,.137,.16,.067,0,0,.78)}
 if(girl)a.scale.set(.93,.975,.97)
 // Jacket seams, bib, toggles and scarf
 body(orange,0,1.12,-.242,.03,.62,.025)
 if(style===1)body(navy,0,1.024,-.26,.485,.32,.052)
 for(const k of [-1,1]){
  if(style===1){
   body(navy,k*.198,1.33,-.25,.079,.32,.044)
   body(gold,k*.198,1.16,-.291,.052,.054,.021)
  }
  if(style===2)body(0xfaf1d1,k*.17,1.19,-.25,.32,.088,.028,0,0,k*.46)
  if(style===3)body(orange,k*.177,1.024,-.254,.202,.163,.044)
 }
 if(style===3)body(0xffc336,0,1.494,-.053,.75,.178,.58)
 body(color,0,1.14,0,.65,.67,.47)
 body(ink,0,.837,0,.69,.15,.52)
 body(navy,0,.73,0,.668,.153,.477)
 for(let i=-2;i<=2;i++){
  body(i%2?navy:0x42467b,i*.137,.856,.255,.128,.109,.034)
  if(!style)body(i%2?color:orange,i*.13,1.425+.029*abs(i),.323,.155,.235,.275,-.28,0,i*.16)
 }
 if(!style)body(color,0,1.54,.18,.84,.148,.506,-.08)
 if(!style)body(color,0,1.452,.351,.69,.131,.326,-.27)
 body(0x653119,0,1.047,.424,.606,.56,.272)
 body(0x884022,0,1.005,.56,.54,.386,.088)
 body(0x9c542b,0,1.126,.607,.582,.167,.064,.08)
 body(0x552617,0,1.028,.657,.086,.275,.04)
 for(let k of [-1,1]){
  body(gold,k*.059,1.007,.685,.021,.125,.02)
  body(gold,0,1.007+k*.056,.685,.13,.02,.02)
  body(0xffad31,k*.205,.92,.621,.062,.047,.03)
  body(0x242b52,k*.319,1.177,.225,.083,.676,.109,.18)
  body(navy,k*.338,1.414,.086,.111,.14,.42,-.35)
  body(skin,k*.39,1.818,-.082,.103,.188,.128)
  const eye=k*.164
  if(face===1&&k===1)body(ink,eye,1.826,-.364,.135,.032,.024,0,0,.13)
  else{
   body(0xfff8ee,eye,1.819,-.357,.127,.124,.023)
   body(ink,eye,1.819,-.374,.086,.124,.019)
   body(0xffffff,eye-.017,1.85,-.388,.031,.034,.013)
  }
  body(hair[0],eye,1.921,-.361,.137,.024,.021,0,0,k*(face===2?.29:.06))
  if(girl)body(ink,eye+k*.055,1.875,-.38,.066,.021,.022,0,0,k*.22)
  if(face===3)for(let j=0;j<3;j++)body(0xa34e31,k*(.193+j*.042),1.707+.011*(j%2),-.361,.019,.02,.02)
  body(0x672b25,k*.067,1.66,-.363,.045,.023,.02,0,0,k*.44)
  if(extra===1){
   for(const j of [-1,1]){
    body(ink,eye,1.819+j*.096,-.414,.259,.023,.028)
    body(ink,eye+j*.121,1.819,-.409,.024,.192,.032)
   }
  }
  if(extra===2)body(color,k*.445,1.84,0,.14,.302,.303)
  if(extra===3)body(gold,k*.34,2.395,0,.075,.29,.726)

  body(0x723418,k*.206,1.285,.595,.063,.205,.226)
 }
 body(0x672b25,0,1.646,-.364,.113,.025,.02)
 if(extra===1)body(ink,0,1.827,-.412,.09,.024,.028)
 if(extra===2)body(ink,0,2.45,0,.968,.083,.162)
 if(extra===3){
  body(0xffb013,0,2.33,0,1,.41,1)
  body(gold,0,2.136,-.152,1.077,.081,1.28)
 }
 // Blueprint roll, its end rings and fine blueprint grid.
 body(0x2155c6,0,1.285,.59,.79,.153,.155)
 for(let i=-7;i<=7;i++)body(0x719fef,i*.05,1.298,.67,.006,.136,.005)
 for(let i=-1;i<=1;i++)body(0x7ab9ff,0,1.298+.04*i,.67,.78,.004,.006)
 for(let k of [-1,1])for(let i=0;i<3;i++)body([0xfff1dc,0x765034,0xe8c799][i],k*(.4+i*.009),1.296,.59,.02,.155-.044*i,.155-.044*i)
 a.legs=[]
 for(const k of [-1,1]){
  const arm=new T.Group()
  a.add(arm);arm.position.set(k*.462,1.37,0);arm.rotation.x=k>0?.99:.36
  const sleeve=(...v)=>tile(arm,...v)
  for(let i=0;i<4;i++)sleeve(i===3?orange:color,0,-.116*i,0,.306+i*.008,.13,.315+i*.007)
  for(const [x,y] of [[0,0],[1,1],[2,2],[3,1],[4,0],[3,-1],[1,-1]])sleeve(0xfff2c4,k*.164,-.166+y*.042,(x-2)*.042,.016,.043,.043)
  sleeve(0x682f20,0,-.442,0,.25,.082,.268)
  sleeve(skin,0,-.552,0,.211,.176,.231)
  sleeve(skin,-k*.087,-.531,.119,.095,.135,.087)
  const leg=new T.Group();a.add(leg);a.legs.push(leg)
  leg.position.set(k*.211,.752,0)
  const boot=(...v)=>tile(leg,...v)
  boot(navy,0,-.23,0,.292,.492,.337)
  for(let j=-1;j<=1;j++){
   boot(j?navy:0x3f4277,j*.098,-.191,.167,.098,.327,.023)
   boot(j?trim:0x434579,0,-.427,j*.132,.339,.133,.132)
  }
  boot(0x34336b,k*.154,-.231,0,.088,.236,.258)
  boot(trim,k*.192,-.168,0,.051,.098,.267)
  for(let i of [-1,1])boot(gold,k*.207,-.222,i*.082,.026,.037,.04)
  boot(0xe4cdb0,0,-.527,0,.228,.088,.252)
  boot(0x75391f,0,-.609,-.024,.314,.15,.43)
  boot(0x99512c,0,-.631,-.166,.315,.115,.216)
  boot(gold,k*.156,-.592,.058,.025,.069,.075)
  boot(0xffebcc,0,-.703,-.043,.343,.098,.495)
  boot(0x5b382e,0,-.744,.118,.313,.019,.15)
 }
 if(tool){
  body(0x7d4325,.56,1.166,-.643,.067,.758,.067)
  if(tool===1){
   hammerParts(body,serial)
  }else if(tool===4){
   body(0xc5d5dc,.56,1.64,-.643,.065,.35,.32)
   body(0x688393,.56,1.84,-.643,.06,.06,.22)
  }else if(tool===2){
   body(gold,.56,1.536,-.643,.082,.148,.697)
   for(let j=-3;j<=3;j++)body(ink,.56,1.49,-.643+j*.086,.092,.057,.019)
  }else{
   body(0xfffba6,.56,1.502,-.643,.211,.292,.22)
   for(const j of [-1,1])body(ink,.56,1.502+j*.163,-.643,.27,.055,.271)
  }
 }else for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  body([0x8c4422,0xa65828,0x743c1c,0xa35a2d][(i+j+4)%4],.483+i*.089,1.238,-.755+j*.089,.089,.445,.089)
  body(max(abs(i),abs(j))===1?0xcc7735:0xf0af60,.483+i*.089,1.464,-.755+j*.089,.089,.017,.089)
 }
 companion(p,kind)
 for(const [parent,tiles] of batches){
  const mesh=new T.InstancedMesh(bevel,cloth,tiles.length)
  tiles.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)})
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
 }
 return {a,p,look}
}


// Same dimensions, trim and numbered inlay for the shop and equipped item.
function hammerParts(body,serial){
 const gold=0xffbc47
   const [sku,num]=String(serial||'base:0').split(':')
   const trim={quartz:0x67dcff,cedar:0xff863b,basalt:0xff5937,frost:0xa79bff,forge:0xffbf32}[sku]
   if(trim){
    const steel=sku==='frost'?0x5081b2:0x29354b
    body(steel,.56,1.53,-.643,.21,.21,.21)
    if(sku==='quartz'||sku==='frost'){
     for(const side of [-1,1])for(let i=1;i<=5;i++){
      body(i>3?trim:steel,.56,1.55-i*i*.009,-.643+side*i*.084,.159-i*.016,.16-i*.017,.113,side*.17*i)
      if(sku==='frost'&&i<4)body(0xa6fafa,.56,1.67-i*.026,-.643+side*i*.09,.093,.166-.022*i,.079)
     }
    }else if(sku==='cedar'){
     for(let i=1;i<=4;i++)body(i===4?trim:steel,.56,1.51-i*.014,-.643-i*.079,.164-.017*i,.163+.067*i,.09,-.08)
     body(trim,.56,1.531,-.493,.158,.14,.112)
    }else{
     body(steel,.56,1.505,-.643,.31,.324,.678)
     for(const side of [-1,1]){
      body(trim,.56,1.505,-.643+side*.285,.338,.349,.052)
      body(0x637185,.56,1.505,-.643+side*.377,.365,.373,.122)
      if(sku==='forge')for(let j=-1;j<2;j++)body(0xffed84,.56+side*.162,1.505,-.643+j*.105,.025,.225,.053,-.29)
     }
    }
    body((Number(num)*2654435761)&0xffffff,.56,1.281,-.643,.109,.105,.109)
    for(let i=0;i<6;i++)body(i%2?trim:steel,.56,.815+i*.064,-.643,.098,.061,.098)
    return
   }
   const bright=['beacon','aurora','atlas'].includes(sku),scan=['scope','aurora','atlas'].includes(sku)
   const accent=sku==='atlas'?0x71ffa2:sku==='aurora'?0xff8fe9:scan?0x28ebfe:gold
   body(serial?0x28365b:0x495567,.56,1.531,-.643,.203,.207,.506)
   body(serial?accent:0xcfd6df,.56,1.531,-.88,.216,.224,.103)
   if(serial){
    body(accent,.56,1.35,-.643,.12,.08,.12)
    body((Number(num)*2654435761)&0xffffff,.56,1.531,-.643,.239,.23,.113)
   }
   if(bright){
    body(0xfff0a3,.56,1.531,-.43,.245,.253,.095)
    body(gold,.56,1.531,-.355,.257,.262,.064)
   }
   if(sku==='atlas'){
    body(0x085342,.56,1.71,-.58,.22,.21,.21)
    for(const n of [-1,1]){
     body(accent,.56+n*.12,1.71,-.58,.022,.18,.042)
     body(accent,.56+n*.12,1.71,-.58,.022,.042,.18)
    }
   }
   if(scan)for(const d of [-1,1]){
    body(accent,.56,1.531+d*.112,-.72,.24,.055,.35)
    body(0x43f0ff,.56,1.531+d*.152,-.72,.198,.04,.16)
   }

 for(let i=0;i<5;i++)body(i%2?0x633520:0xb67743,.56,.852+i*.055,-.643,.084,.051,.084)
 body(serial?accent:0xb3cad7,.56,.795,-.643,.098,.054,.098)
 if(serial){
  for(const sign of [-1,1]){
   body(accent,.56+sign*.122,1.53,-.64,.022,.123,.123,Math.PI/4)
   body(0xfff9cd,.56+sign*.138,1.53,-.64,.022,.068,.068,Math.PI/4)
  }
 }
}

// Build the exposed surfaces once. All players share one geometry.
let shell,clay,midnightClay
const petModels=new Map()
function companion(group,kind='sprout'){
 group.userData.kind=kind
 if(kind!=='ember'&&kind!=='midnight'){
  if(!petModels.has(kind)){
   const tiles=[]
   function part(color,x,y,z,w,h,d,angle=0){
    tiles.push([new T.Matrix4().makeRotationZ(angle).scale(V(w,h,d)).setPosition(x,y,z),new T.Color(color)])
   }
   const jade=kind==='jade',bunny=kind==='bunny'
   const body=jade?0x2dc3a4:bunny?0xf78eac:0x202132
   if(kind==='ginger'){
    const palette=[0xd66a43,0xcf603c,0xdc704a,0xe57953,0xd97550]
    for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
     const ink=palette[Math.abs(i*13+j*23+i*j*7)%5]
     part(ink,i*.052,j*.052,0,.0525,.0525,Math.abs(i)===5&&Math.abs(j)===5?.456:.56)
    }
   }else if(jade){
    for(let i=-4;i<=4;i++){
     const w=.76-.146*Math.abs(i)
     part(i%2?0x1eae98:body,0,i*.083,0,w,.087,w*.8)
    }
    part(0x153844,0,0,.276,.442,.242,.112)
   }else{
    part(body,0,0,0,.577,.518,.474)
    part(bunny?0x54283e:0x141925,0,0,.224,.52,.45,.092)
   }
   for(const k of [-1,1]){
    if(kind==='sprout'){
     part(0x343347,k*.28,0,0,.054,.435,.387)
     for(let i=0;i<3;i++){
      part(0xd67c00,k*(.416-i*.03),.078-i*.065,0,.259-.062*i,.081,.099)
      part(i?0xffba04:0xffe142,k*(.416-i*.03),.102-i*.065,.028,.249-.062*i,.049,.09)
     }
     part(0x89d118,k*.091,.421+.024*k,0,.175,.064,.081,k*.46)
     part(0xc5e92e,k*.141,.456+.024*k,0,.087,.038,.071,k*.25)
    }
    if(bunny){
     part(body,k*.152,.38,0,.14,.356,.14,-k*.14)
     part(0xffcbd6,k*.152,.398,.073,.071,.227,.015,-k*.14)
     part(0xffccb9,k*.178,-.084,.274,.087,.032,.014)
    }
    if(!jade&&kind!=='ginger'){
     part(kind==='sprout'?0x18e1c4:bunny?0xffcbce:0x474454,k*.144,-.31,.025,.14,.094,.156)
     if(kind==='onyx')part(0x4c4866,k*.299,0,0,.062,.28,.234)
    }
   }
   if(kind==='sprout')part(0x62a631,0,.333,0,.04,.176,.04)
   const mesh=new T.InstancedMesh(bevel,cloth,tiles.length)
   tiles.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
   mesh.castShadow=true;petModels.set(kind,mesh)
  }
  group.add(petModels.get(kind).clone())
 }else{
 if(!shell){
  const vertices=[],colors=[],indices=[]
  const inside=(x,y,z)=>z<=8&&Math.hypot(x,y,z)<9.55
  for(let x=-9;x<=9;x++)for(let y=-9;y<=9;y++)for(let z=-9;z<=8;z++){
   if(!inside(x,y,z))continue
   const c=new T.Color([0xdc704a,0xd66c47,0xe57953,0xcd623e][Math.abs(x*31+y*11+z*13)%4])
   for(let k=0;k<3;k++)for(const d of [-1,1]){
    const center=[x,y,z];center[k]+=d
    if(inside(...center))continue
    center[k]-=d*.5
    const n=vertices.length/3
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     const pt=center.slice()
     pt[(k+1)%3]+=u*.5;pt[(k+2)%3]+=v*d*.5
     vertices.push(...pt.map(t=>t*.036));colors.push(c.r,c.g,c.b)
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
   }
  }
  shell=new T.BufferGeometry()
  shell.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  shell.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  shell.setIndex(indices);shell.computeVertexNormals()
  clay=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
 }
 midnightClay??=new T.MeshStandardMaterial({color:0x242334,roughness:.89})
 const orb=new T.Mesh(shell,kind==='midnight'?midnightClay:clay)
 orb.castShadow=true;group.add(orb)
 }
 const eyes=new T.Group()
 for(const sign of [-1,1]){
  const eye=new T.Mesh(cube,cloth)
  const round=kind==='midnight'||kind==='ember'
  eye.position.set(sign*(round?.09:.105),round?.036:.015,round?.31:kind==='jade'?.339:kind==='ginger'?.286:.279)
  eye.scale.set(.072,.18,.012)
  eyes.add(eye)
 }
 group.add(eyes);group.userData.eyes=eyes
}
