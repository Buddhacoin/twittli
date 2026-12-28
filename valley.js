function valley(cx,cz){
 const timber=0x875032,rock=0x98969b
 for(let x=-22;x<=22;x+=5){
  if(x===-2)continue
  const y=1+floor(2*rnd(x,1))
  box(x,y/2,-19,5,y,6,rock)
  home(x,y,-19,rnd(x,2),false)
 }
 for(let x=-18;x<=18;x++){
  for(let j=0;j<2;j++)box(x+j*.5,.25+j*.5,-6.5,.98,.49,1,rnd(x,j)>.5?0xaba7a0:0xc2bdb3)
  if(abs(x)<=15&&ground.treeAt(x,-7))tree(x,1,-7,rnd(x,2))
  if(x>-3&&x<6)for(let k=0;k<8;k++)box(x+rnd(k,x),1.25,-6-rnd(x,k),.12,.4+rnd(k,x)*.5,.12,k%2?0xffbe24:0xffe26b)
 }
 for(let x=-25;x<25;x++)for(let j=0;j<2;j++)box(x+j*.5,j*.52+.2,-5.55,.97,.499,.65,rnd(x,j)>.5?0xaba7a0:0xc2bdb3)
 for(let i=0;i<41;i++){
  const t=i/40,x=1+11*t,z=6-12*t
  for(let j=-1;j<2;j++){
   const X=x+.51*j,Z=z+.47*j
   blocks.push([X,.87,Z,.694,.26,.388,[0xd49355,0xe3aa6c,0xbd7845][floor(rnd(i,j)*3)],-.742])
   for(let l of [-1,1]){
    blocks.push([X+.17*l,1.007,Z+.157*l,.031,.009,.038,0x77402c,-.742])
    blocks.push([X-.072*l,1.004,Z+.078*l,.47,.013,.024,0xc17a40,-.742])
   }
  }
  if(i%8===0)for(let k of [-1,1]){
   const X=x+k*.71,Z=z+k*.65
   box(X,.1,Z,.33,2.7,.33,timber);box(X,-.12,Z,.5,.56,.5,rock)
   box(X,1.46,Z,.36,.06,.36,0xe5ac65)
   for(let j of [.45,1.19,1.36])box(X,j,Z,.35,.043,.35,0x492c25)
   for(let j=-2;j<=2;j++)box(X+j*.064,.63,Z+.163,.059,1.55,.012,[0x723417,0x91431a,0xb8662e][abs(j)])
   for(let j=0;j<3;j++)box(X,1.495+j*.006,Z,.285-.08*j,.01,.285-.08*j,j%2?0xffbe6f:0xb76a34)
   if(k===1){
    box(X,1.7,Z,.22,.38,.22,0xffff94)
    for(let s of [1.5,1.91])box(X,s,Z,.34,.07,.34,0x4b332c)
    for(let a of [-1,1])box(X+a*.12,1.7,Z+.12,.035,.4,.04,0x452a17)
   }
  }
 }
 for(let i=0;i<22;i++){
  const t=i*pi/11,X=8+1.85*cos(t),Y=1.88+1.85*sin(t)
  blocks.push([X,Y,-5.7,.32,.56,.86,timber,t])
  if(i%2===0)blocks.push([8+.88*cos(t),1.88+.88*sin(t),-5.7,1.8,.14,.23,0xa55d2e,t,true])
 }
 box(8,1.88,-5.45,.64,.64,1.35,0xf3b24a)
 for(let i=0;i<920;i++){
  const x=rnd(i,2)*9-4,z=5.56+rnd(i,3)*5,h=land(round(x),round(z))
  if(h<1)continue
  box(x,h+.007,z,.09+rnd(i,4)*.123,.013+rnd(i,6)*.021,.116,[0x638d23,0xaacc34,0xaedc32,0x87ab23][i%4])
 }
 for(let i=0;i<670;i++){
  const x=rnd(i,9)*15-8,z=6+rnd(i,22)*8,h=land(round(x),round(z))
  if(h<1||abs(x)<.6&&abs(z-8)<.65)continue
  box(x,h+.067,z,.075,.05+rnd(i,11)*.19,.07,i%2?0xbcdc38:0x649329)
  if(i%19===0){
   box(x,h+.22,z,.044,.44,.044,0x4b8824)
   for(let j=0;j<4;j++)box(x+.102*cos(j*pi/2),h+.39,z+.102*sin(j*pi/2),.107,.11,.11,i%3?0xfffafa:0xfb82d8)
   box(x,h+.435,z,.11,.12,.11,0xffb004)
  }
 }
 tree(-5,1,6,.6)
}
function lake(){
 const mat=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`
 varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
 fragmentShader:`
 varying vec3 v;uniform float time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(57.34,76.32)))*4134.43);}
 void main(){
 vec2 uv=v.xz;float d=length(cameraPosition-v);float k=hash(floor(uv*vec2(3.,16.)+vec2(time*.6,0.)));
 float a=sin(uv.y*22.+sin(uv.x*4.+time)+time*1.6)+k*.82;
 vec3 c=mix(vec3(.03,.52,.62),vec3(.04,.84,.83),.54+.28*sin(uv.x*1.5+uv.y)+k*.18);
 c=mix(c,vec3(.13,.41,.5),smoothstep(8.,18.,d));
 c+=.36*smoothstep(1.48,1.8,a)+.07*k+.15*sin(uv.y*11.+time+uv.x)*k;
 gl_FragColor=vec4(c,1.);}`})
 const lake=new T.Mesh(new T.PlaneGeometry(105,105),mat);lake.rotation.x=-pi/2;scene.add(lake);return lake
}
