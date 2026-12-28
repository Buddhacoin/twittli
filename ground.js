// Canonical, unedited grid. Used by the Node authority and by the browser.
;(()=>{
 const {abs,round,sin,cos,min,max,floor}=Math
 const random=(x,z)=>{const a=sin(x*42.31+z*79.4)*43758;return a-floor(a)}
 const bridge=(x,z)=>z>=-6&&z<=6&&abs(x-1-(6-z)*11/12)<1.36
 function surface(x,z){
  const d=abs(z-round(2.4*sin(x*.164)))
  if((abs(x)<19&&z<6&&z>=-5)||d<=3)return -1
  if(d<5)return 0
  if(abs(x)<16&&abs(z)<18)return 1
  if(abs(x+2)<=2&&z<=-17&&z>=-24)return max(1,-z-21)
  const hills=1+floor(min(1,(d-4)*.14)*max(0,2+2*sin(x*.26)+1.6*cos(z*.24)+1.4*cos(x*.4+z*.11)))
  // A terraced ridge. Every visible summit is made of playable ground.
  if(z<=-22&&z>=-53&&abs(x)<=42){
   const peak=10+floor(3*cos(x*.33)+4*sin(.19*x)+4*abs(sin(x*.24)))
   return max(hills,min(peak,-z-21,z+54,43-abs(x)))
  }
  return hills
 }
 function treeAt(x,z){
  if(surface(x,z)<1)return false
  if(abs(x)<=15&&z>=-17&&z<=-6)return (z===-16&&x!==0&&x%6===0)||(z===-7&&x%5===0&&abs(x)>3)
  if(abs(x)<7&&z<16&&z>4)return x===-5&&z===6
  return (z>-22||z< -53||abs(x)>42)&&random(x,z)>.965
 }
 function obstruction(x,z){
  if(treeAt(x,z))return 5
  if(z>=-13&&z<=-9){
   const anchor=round((x-3)/7)*7
   if(abs(anchor)<=14&&abs(x-anchor-3)<=2)return anchor===0?11:Math.ceil(surface(anchor,-11)+5+2*random(anchor,-11))
  }
  if(z>=-21&&z<=-17&&x>=-24&&x<=20&&abs(x+2)>2){
   const center=round((x+22)/5)*5-22
   return Math.ceil(6+floor(2*random(center,1))+2*random(center,2))
  }
  if(z===-6&&abs(x-8)<=2)return 4
  return 0
 }
 const canDig=(x,z)=>Number.isSafeInteger(x)&&Number.isSafeInteger(z)&&!(z===-11&&x%7===0&&abs(x)<=14)&&surface(x,z)>=0&&!bridge(x,z)&&!obstruction(x,z)&&!(z===-6&&abs(x)<=25)
 globalThis.ground=Object.freeze({surface,bridge,treeAt,obstruction,canDig})
})()
