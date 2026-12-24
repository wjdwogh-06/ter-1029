'use strict';
/* ===== core: constants, math, data tables, state ===== */
const $=id=>document.getElementById(id);
const WS=1000,DAYLEN=600,SAVE='frontisle_v5',CELL=2.5,CN=WS/CELL,REG=50,RN=WS/REG,WORLD_SEED=20261114;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const pick=a=>a[(Math.random()*a.length)|0],dist=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
function hash(x,y,s){let h=(x*374761393+y*668265263+s*982451653)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296}
function noise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const fbm=(x,y,s)=>.5*noise(x,y,s)+.3*noise(x*2.1,y*2.1,s+1)+.2*noise(x*4.3,y*4.3,s+2);
/* ===== world layout: 2 main islands, 5 mid islands, 18 islets, river channels. Same seed = same world for every client ===== */
const VIL={x:0,z:0},ISL=[],RIV=[],RCELL=32,RGN=Math.ceil(WS/RCELL),IGS=4,IGN=WS/IGS+1;
let HG=null,IG=null,SEED=1,RG=null,_bi=-1;
function mkRiver(ax,az,bx,bz,amp,s,sd,w0=1,w1=5.5){const L=dist(ax,az,bx,bz),n=Math.ceil(L/2.5),px=-(bz-az)/L,pz=(bx-ax)/L,out=[];
 for(let i=0;i<=n;i++){const t=i/n,e=Math.sin(Math.min(1,t*1.15)*Math.PI),o=(noise(t*3.2+s,s*.7,sd+20)-.5)*2*amp*e+(noise(t*9+s,s,sd+21)-.5)*amp*.5*e+(noise(t*22+s,s,sd+24)-.5)*amp*.16;
  const wn=noise(t*7,s,sd+22),pool=sm(.62,.9,noise(t*10+s,3,sd+23)),w=lerp(w0,w1,Math.pow(t,.8))*(.7+wn*.7)+pool*2.2*t;
  const p={x:lerp(ax,bx,t)+px*o,z:lerp(az,bz,t)+pz*o,w,b:-(.12+.3*t+pool*(.4+t))};out.push(p);RIV.push(p)}return out}
/* 111차(기획자 12-24 20:17): 맵은 둥근 섬 하나. 옛 초승달(sp)은 그대로 두고, 열려 있던 동쪽 바다를 땅(sp2)으로 채워 둥글게 이었어요.
   가운데 항구마을 앞에는 작은 만(호수)만 남기고, 동쪽으로 얕은 물길 하나가 바다와 이어져요(걸어서 건널 수 있어요). */
const ISLE_SP=[[485,262,92],[340,315,138],[255,450,172],[330,590,166],[470,690,124],[612,648,72],[728,548,100]],ISLE_SP2=[[430,300,110],[540,318,136],[664,378,164],[712,470,150],[690,580,122],[560,640,124]];
function layout(sd){ISL.length=0;RIV.length=0;
 {const all=[...ISLE_SP,...ISLE_SP2];let cx=0,cz=0;ISLE_SP.forEach(p=>{cx+=p[0]/ISLE_SP.length;cz+=p[1]/ISLE_SP.length});let br=0;all.forEach(p=>br=Math.max(br,dist(cx,cz,p[0],p[1])+p[2]*1.4));
  ISL.push({n:'초승달섬',x:cx,z:cz,r:60,br,sp:ISLE_SP,sp2:ISLE_SP2,ax:1,az:1,ty:0,fo:1,ro:0,mx:250-cx,mz:440-cz,mr:115,mh:11,tint:0})}
 /* rivers: born inland, widen toward the sea, never cut the island in two */
 const r1=mkRiver(262,418,300,775,34,1.3,sd,.9,7),j=r1[(r1.length*.5)|0];mkRiver(165,545,j.x,j.z,16,4.1,sd,.8,3.2);
 mkRiver(292,400,452,470,22,6.6,sd,.9,5.5);mkRiver(372,335,352,170,18,2.7,sd,.8,4.6);const r4=mkRiver(205,395,95,470,14,9.2,sd,.8,4);
 mkRiver(418,655,470,566,12,5.2,sd,.8,4.2);mkRiver(530,452,846,458,20,8.4,sd,5.2,7.5);   /* 마지막 = 만에서 동쪽 바다로 나가는 얕은 물길 */
 RG=[];for(let i=0;i<RGN*RGN;i++)RG.push(null);RIV.forEach(p=>{const k=((p.z/RCELL)|0)*RGN+((p.x/RCELL)|0);if(k>=0&&k<RG.length)(RG[k]=RG[k]||[]).push(p)})}
/* ports: [x,z,town?,name] — rough spots; each one snaps to the nearest shoreline and faces the sea */
const PORT_SITES=[[438,526,1,'초승달 항구마을'],[815,352,0,'동쪽 항구',2],[293,696,0,'남서 항구',0,13],[308,229,0,'북쪽 항구',4,25]];
const PORTS=[];
/* supply spots (marked by hand in admin mode): cleared ground with a few supply crates */
/* 모서리 둥근 직사각형까지 거리(안쪽 음수) */
/* 고정 보급지 넷(번호는 예전 그대로): 6 남쪽 컨테이너 야적장(특수) · 10 서쪽 창고 · 11 북쪽 낙하 지점 · 13 동쪽 창고 */
const SUPPLY_SITES=[];SUPPLY_SITES[6]=[464,710];SUPPLY_SITES[10]=[216,401];SUPPLY_SITES[11]=[463,263];SUPPLY_SITES[13]=[741,547];const SUPS=[],SUP_BIG={i:6,x:464,z:710};
const SUP_WIDE={6:18,10:12.6,13:12.6};
function findSupply(sd){SUPS.length=0;SUPPLY_SITES.forEach((q,i)=>{let x=q[0],z=q[1];if(rawH(x,z,sd,1)<1){let ok=false;for(let r=2;r<40&&!ok;r+=2)for(let a=0;a<24;a++){const X=q[0]+Math.cos(a*.262)*r,Z=q[1]+Math.sin(a*.262)*r;if(rawH(X,Z,sd,1)>1.2){x=X;z=Z;ok=true;break}}if(!ok)return}
  let h=0;for(const[ox,oz]of[[0,0],[3,0],[-3,0],[0,3],[0,-3]])h+=rawH(x+ox,z+oz,sd,1)/5;SUPS.push({i,x,z,h:Math.max(1.05,h)})})}
const supD=(x,z)=>{let b=1e9;for(const s of SUPS){const ex=x-s.x,ez=z-s.z;if(ex>30||ex<-30||ez>30||ez<-30)continue;const d=Math.hypot(ex,ez);if(d<b)b=d}return b};
function findPorts(sd){PORTS.length=0;PORT_SITES.forEach((q,i)=>{const mx=q[0],mz=q[1],land=rawH(mx,mz,sd,1)>.25;let bx=0,bz=0,br=0;
  for(let r=2;r<110&&!br;r+=2)for(let a=0;a<40;a++){const x=mx+Math.cos(a*.157)*r,z=mz+Math.sin(a*.157)*r,h=rawH(x,z,sd,1);if(land?h<-1:h>.9){bx=x;bz=z;br=r;break}}
  if(!br)return;let dx=(bx-mx)/br,dz=(bz-mz)/br;if(!land){dx=-dx;dz=-dz}let x=land?mx:bx,z=land?mz:bz,k=0;while(k++<220&&rawH(x,z,sd,1)>.3){x+=dx;z+=dz}
  let gx=0,gz=0;for(const R of[5,9,14]){gx+=rawH(x+R,z,sd,1)-rawH(x-R,z,sd,1);gz+=rawH(x,z+R,sd,1)-rawH(x,z-R,sd,1)}const gl=Math.hypot(gx,gz);if(gl>.2&&-(gx*dx+gz*dz)/gl>.2){dx=-gx/gl;dz=-gz/gl}
  let wl=0,wr=0;for(let a=1;a<=40;a++){if(rawH(x-dx*8+dz*a,z-dz*8-dx*a,sd,1)<.4)break;wr=a}for(let a=1;a<=40;a++){if(rawH(x-dx*8-dz*a,z-dz*8+dx*a,sd,1)<.4)break;wl=a}
  PORTS.push({i,n:q[3],town:q[2],vi:q[4]||0,L:q[5]||0,wl,wr,sx:wl>=wr?1:-1,x,z,dx,dz,r:Math.atan2(dx,dz),R:q[2]?36:16})})}
let PG=null;const PATHS=[];
function mkPaths(sd){PG=[];for(let i=0;i<RGN*RGN;i++)PG.push(null);PATHS.length=0;const run=(pts,s)=>{for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1],L=dist(a[0],a[1],b[0],b[1]),n=Math.ceil(L/2),px=-(b[1]-a[1])/L,pz=(b[0]-a[0])/L;for(let i=0;i<=n;i++){const t=i/n,o=(noise(t*3+k*7+s,s,sd+40)-.5)*16*Math.sin(t*Math.PI),p={x:lerp(a[0],b[0],t)+px*o,z:lerp(a[1],b[1],t)+pz*o};PATHS.push(p);const c=((p.z/RCELL)|0)*RGN+((p.x/RCELL)|0);(PG[c]=PG[c]||[]).push(p)}}};
 /* no roads for now: run([[x,z],[x,z],...],seed) lays one */}
function pathD(x,z){const cx=(x/RCELL)|0,cz=(z/RCELL)|0;let bd=1e9;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=cx+i,Z=cz+j;if(X<0||Z<0||X>=RGN||Z>=RGN)continue;const L=PG[Z*RGN+X];if(!L)continue;for(const p of L){const d=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z);if(d<bd)bd=d}}return Math.sqrt(bd)}
let _rp=null;function riverD(x,z){const cx=(x/RCELL)|0,cz=(z/RCELL)|0;let bd=1e9;_rp=null;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=cx+i,Z=cz+j;if(X<0||Z<0||X>=RGN||Z>=RGN)continue;const L=RG[Z*RGN+X];if(!L)continue;for(const p of L){const d=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z);if(d<bd){bd=d;_rp=p}}}return Math.sqrt(bd)}
function spineD(I,x,z){return Math.min(spineD1(I.sp,x,z),I.sp2?spineD1(I.sp2,x,z):9)}
function spineD1(s,x,z){let b=1e9;for(let i=0;i<s.length-1;i++){const ax=s[i][0],az=s[i][1],ex=s[i+1][0]-ax,ez=s[i+1][1]-az,t=clamp(((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez),0,1),d=Math.hypot(x-ax-ex*t,z-az-ez*t)/(s[i][2]+(s[i+1][2]-s[i][2])*t);if(d<b)b=d}return b}
/* 55차: 다각형 섬 — 선까지 거리(밖 +, 안 −) */
function pgSD(pg,x,z){let d=1e9,inn=false;for(let i=0,j=pg.length-1;i<pg.length;j=i++){const a=pg[j],b=pg[i],ex=b[0]-a[0],ez=b[1]-a[1],t=clamp(((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez),0,1),dd=Math.hypot(x-a[0]-ex*t,z-a[1]-ez*t);if(dd<d)d=dd;if((a[1]>z)!==(b[1]>z)&&x<a[0]+(z-a[1])*ex/ez)inn=!inn}return inn?-d:d}
function pgK(I,x,z,sd){const s=pgSD(I.pg,x,z);if(s>I.cut)return 0;return sm(I.wo,-I.wi,s+(fbm(x*.045+3+I.x,z*.045+7,sd)-.5)*I.na+(fbm(x*.12,z*.12+I.z,sd+7)-.5)*I.nb)}
function islK(I,x,z,sd){if(I.pg)return pgK(I,x,z,sd);if(I.sp){const d=spineD(I,x,z);if(d>1.32)return 0;const f=I.ty===4?.045:.017;return sm(1,.6,d+(fbm(x*f+3+I.x,z*f+7,sd)-.5)*.46+(fbm(x*.05,z*.05+I.z,sd+7)-.5)*.16)}
 const dx=(x-I.x)/(I.r*I.ax),dz=(z-I.z)/(I.r*I.az),t=I.ty;let d0=Math.hypot(dx,dz);if(d0>(t===0?1.5:1.36))return 0;
 if(t<2){const an=Math.atan2(dz,dx);d0*=1+.11*Math.sin(an*3+I.x)+.07*Math.sin(an*5+I.z*.7)+.04*Math.sin(an*9+I.r);if(d0>1.3)return 0}
 const w=fbm(x*(t===2?.09:t===1?.022:.0085)+3+I.x,z*(t===2?.09:t===1?.022:.0085)+7,sd)+(t===0?(fbm(x*.028,z*.028+I.z,sd+7)-.5)*.34:0);
 return sm(1,.6,d0+(w-.5)*(t===2?.22:t===1?.4:.44))}
/* land above the beach is squeezed into a narrow band (there is no jump): UH() gives back the "natural" height for colouring and plant choice */
const FLAT=.25,UH=h=>{if(h<=1)return h;const u=(h-1)/FLAT;return u>=.998?20:1-3*Math.log(1-u)};
function rawH(x,z,sd,noVil){let land=0,bi=-1;for(let i=0;i<ISL.length;i++){const I=ISL[i],m=I.br||I.r*1.45;if(x-I.x>m||I.x-x>m||z-I.z>m||I.z-z>m)continue;const k=islK(I,x,z,sd);if(k>land){land=k;bi=i}}
 _bi=bi;if(bi<0)return-3.5;const I=ISL[bi];let h=-3.5+land*4.6;
 if(h>0){const inl=sm(.78,1,land);
  if(I.ty===2)h+=inl*(.25+fbm(x*.16,z*.16,sd+3)*1.3);
  else{h=h*.9+inl*(1+(fbm(x*.03,z*.03,sd+3)-.35)*3.2);const w=fbm(x*.012+3,z*.012+7,sd),m=sm(1,.25,dist(x,z,I.x+I.mx,I.z+I.mz)/I.mr+(w-.5)*.5);h+=m*inl*(1.5+fbm(x*.02+9,z*.02,sd+5)*I.mh)}}
 if(h>1)h=1+FLAT*(1-Math.exp(-(h-1)/3));
 if(I.ty===0&&h>-1.6){const rd=riverD(x,z);if(_rp&&rd<_rp.w*3+22){const p=_rp,v=p.w*3+10;if(h>1.2)h=lerp(h,1.2+(h-1.2)*.14,1-sm(p.w+4,p.w+v+8,rd));if(h>p.b)h=lerp(h,p.b,1-sm(p.w*.8,p.w+3.5,rd))}}
 if(!noVil){
  for(const p of PORTS){const ex=x-p.x,ez=z-p.z;if(ex>70||ex<-70||ez>70||ez<-70)continue;const al=ex*p.dx+ez*p.dz,la=Math.abs(ex*p.dz-ez*p.dx),dd=Math.hypot(ex,ez);
   if(al<0&&dd<p.R)h=lerp(h,1.15,(1-sm(p.R*.6,p.R,dd))*sm(-3,-6.5,al));const Lb=p.town?27:(p.L||22)+3,Wb=p.town?22:11;
   if(al>-6&&al<Lb+8&&la<Wb+6){const cap=al<-3?lerp(1.15,.5,(al+6)/3):al<1?lerp(.5,-.15,(al+3)/4):al<5?lerp(-.15,-1.6,(al-1)/4):-1.6;if(h>cap)h=lerp(h,cap,(1-sm(Wb,Wb+6,la))*(1-sm(Lb,Lb+8,al)))}}
  for(const s of SUPS){const ex=x-s.x,ez=z-s.z;if(ex>10||ex<-10||ez>10||ez<-10)continue;h=lerp(h,s.h,1-sm(4.5,9.5,Math.hypot(ex,ez)))}
  for(const s of SUPS){const W=SUP_WIDE[s.i];if(!W)continue;const ex=x-s.x,ez=z-s.z,d=Math.hypot(ex,ez)-W;if(d<6)h=lerp(h,s.h,(1-sm(0,6,d))*sm(.3,.95,h))}   /* 77차: 특수 보급지·보급 창고는 넓게(땅만) */
}
 return h}
function buildHeights(sd){SEED=sd;layout(sd);const A=ISL[0],B=ISL[1];
 findPorts(sd);{const p=PORTS[0];VIL.x=p.x-p.dz*1.6-p.dx*14.4;VIL.z=p.z+p.dx*1.6-p.dz*14.4;VIL.px=p.x-p.dx*13;VIL.pz=p.z-p.dz*13}   /* the hub (spawn, safe zone, merchant) is the harbour town */
 findSupply(sd);mkPaths(sd);
 const N=WS+1;HG=new Float32Array(N*N);IG=new Uint8Array(IGN*IGN);for(let z=0;z<=WS;z++)for(let x=0;x<=WS;x++){HG[z*N+x]=rawH(x,z,sd);if(x%IGS===0&&z%IGS===0)IG[(z/IGS)*IGN+x/IGS]=_bi+1}}
function hAt(x,z){x=clamp(x,0,WS-.001);z=clamp(z,0,WS-.001);const xi=x|0,zi=z|0,fx=x-xi,fz=z-zi,i=zi*(WS+1)+xi;return (HG[i]*(1-fx)+HG[i+1]*fx)*(1-fz)+(HG[i+WS+1]*(1-fx)+HG[i+WS+2]*fx)*fz}
const islAt=(x,z)=>{const v=IG[clamp(Math.round(z/IGS),0,IGN-1)*IGN+clamp(Math.round(x/IGS),0,IGN-1)];return v?ISL[v-1]:null};
const tundraAt=(x,z,h)=>sm(.5,.68,noise(x*.03+3,z*.03+9,2))*sm(5,2.5,h)*sm(.9,1.4,h);
/* ===== data ===== */
const ITEMS={
 wood:{n:'나무',ic:'resource_lumber',ty:'res',p:20,d:'건설과 제작의 기본 재료'},stone:{n:'돌',ic:'resource_stone',ty:'res',p:20,d:'바위에서 캐는 재료'},
 scrap:{n:'고철',ic:'scrap',ty:'res',p:60,d:'잔해와 상자에서 얻어요. 총과 탄약의 재료'},powder:{n:'화약',ic:'keg',ty:'res',p:90,d:'탄약과 수류탄에 들어가요'},
 cloth:{n:'천',ic:'cloth',ty:'res',p:50,d:'붕대에 써요'},
 berry:{n:'산딸기',ic:'berries',ty:'food',food:9,p:30,d:'덤불에서 따요. 배고픔 +9'},can:{n:'통조림',ic:'can',ty:'food',food:38,p:140,d:'든든한 전투식량. 배고픔 +38'},
 bandage:{n:'붕대',ic:'bandage',ty:'heal',heal:40,p:160,d:'체력 +40'},
 ammoS:{n:'탄알',ic:'ammoS',ty:'ammo',p:15,d:'모든 총·포탑·기관총 진지에 써요. 보급상에서 12발씩 사요'},
 grenade:{n:'수류탄',ic:'grenade',ty:'throw',p:280,d:'던지면 주변에 큰 피해'},
 axe:{n:'손도끼',ic:'axe_m',ty:'tool',p:200,d:'나무와 바위를 빨리 캐요. 근접 14',one:1},
 kit_tent:{n:'텐트',ic:'mtent',ty:'kit',b:'ptent',p:600,d:'어디든 펴면 내 기지가 돼요. 안에 들어갈 수 있어요'},kit_stash:{n:'보관 상자',ic:'mstash',ty:'kit',b:'stash',p:400,d:'튼튼한 보관함. 모든 상자가 이어져 있어요'},kit_bench:{n:'작업대',ic:'bench',ty:'kit',b:'bench',p:500,d:'텐트 안에 놓아요. 무기·탄약을 만들고, 텐트를 집으로 업그레이드해요'},
 pistol:{n:'권총',ic:'pistol',ty:'gun',p:900,d:'가볍고 빠른 기본 총. 피해 16',one:1},rifle:{n:'볼트액션 소총',ic:'rifle',ty:'gun',p:2600,d:'멀리서 한 발씩 강하게. 피해 48',one:1},
 smg:{n:'기관단총',ic:'smg',ty:'gun',p:4200,d:'빠르게 쏟아붓는 연사. 피해 10',one:1},shotgun:{n:'산탄총',ic:'shotgun',ty:'gun',p:3400,d:'가까울수록 강해요. 피해 9×6',one:1}};
/* 물고기. g=등급(FGRADE), k=생김새(water.js fishGeoK). old:1은 예전 물고기: 더 이상 낚이지 않고 저장 호환용으로 아이템만 남김 */
const FGRADE=[['일반','#8C9AA6'],['희귀','#3D8BE0'],['영웅','#9B5BD6'],['전설','#F08A24']];
const FISH=[{id:'f_herring',n:'청어',g:0,str:1,p:50,food:18,cm:[22,36],back:0x5f7f9f,belly:0xdfe7ef,len:.8,h:.26,w2:.17},
 {id:'f_cod',n:'대구',old:1,str:2,p:120,food:28,cm:[45,95],back:0x8a7d55,belly:0xe8e0c8,len:1,h:.34,w2:.25},
 {id:'f_lump',n:'도치',old:1,str:2,p:140,food:26,cm:[25,48],back:0x4f7a74,belly:0xa9c59a,len:.68,h:.52,w2:.38},
 {id:'f_salmon',n:'연어',g:0,str:2,p:120,food:30,cm:[55,100],back:0x7d8ea0,belly:0xf1e9e2,len:1.05,h:.32,w2:.21},
 {id:'f_halibut',n:'넙치',old:1,str:4,p:340,food:42,cm:[60,150],back:0x6b5a43,belly:0xece4d8,len:.95,h:.64,w2:.13},
 {id:'f_shark',n:'그린란드상어',old:1,str:5,p:1400,food:60,cm:[180,420],back:0x55606b,belly:0x9aa3ab,len:1.35,h:.36,w2:.3,legend:1},
 {id:'f_anch',n:'멸치',g:0,k:'anch',str:1,p:30,food:10,cm:[8,16],back:0x4d7aa8,belly:0xe6eef4,len:.5,h:.13,w2:.09},
 {id:'f_trout',n:'송어',g:0,k:'trout',str:2,p:80,food:22,cm:[28,60],back:0x6f7a4a,belly:0xeadfc0,len:.85,h:.26,w2:.17},
 {id:'f_flying',n:'날치',g:1,k:'flying',str:3,p:200,food:26,cm:[20,40],back:0x2f62b8,belly:0xe8f0f8,len:.78,h:.19,w2:.15},
 {id:'f_tuna',n:'참치',g:0,k:'tuna',str:2,p:160,food:36,cm:[80,200],back:0x24406e,belly:0xdde6ee,len:1.25,h:.36,w2:.27},
 {id:'f_jelly',n:'해파리',g:1,k:'jelly',str:3,p:240,food:20,cm:[25,70],back:0xf2a7dc,belly:0xffe1f3,len:.7,h:.5,w2:.7,cn:'데친 해파리'},
 {id:'f_sword',n:'황새치',g:2,k:'sword',str:4,p:700,food:48,cm:[150,320],back:0x3c5878,belly:0xdfe6ec,len:1.35,h:.3,w2:.2},
 {id:'f_hammer',n:'망치상어',g:3,k:'hammer',str:5,p:1600,food:64,cm:[220,480],back:0x7a8994,belly:0xe7ebee,len:1.5,h:.34,w2:.3}];
FISH.forEach(f=>{const gtag=f.old?'':`[${FGRADE[f.g][0]}] `;ITEMS[f.id]={n:f.n,ic:f.id,ty:'fish',food:6,p:f.p,d:`${gtag}${f.legend?'전설의 물고기! ':''}날로 먹으면 배고픔 +6. 모닥불에 구우면 +${f.food}`};ITEMS['c'+f.id]={n:f.cn||'구운 '+f.n,ic:'c'+f.id,ty:'food',food:f.food,p:Math.round(f.p*1.5),d:`잘 익힌 ${f.n}. 배고픔 +${f.food}`}});
/* 낚시 구역: 물고기와 나올 확률은 r94.js. R=물고기 떼가 도는 반지름 */
const FISH_ZONES={A:{n:'등대 앞바다',R:1.05,t:[['f_tuna',71],['f_jelly',18],['f_sword',8],['f_hammer',3]]},
 B:{n:'해안',R:.85,t:[['f_trout',20.5],['f_salmon',20.5],['f_anch',20.5],['f_herring',20.5],['f_flying',18]]}};   /* 24차: 무지개송어를 빼서 희귀는 날치 혼자 18% */
const FISH_LIST=FISH.filter(f=>!f.old).sort((a,b)=>(FISH_ZONES.A.t.some(q=>q[0]===a.id)-FISH_ZONES.A.t.some(q=>q[0]===b.id))||a.g-b.g);
ITEMS.rod={n:'낚싯대',ic:'rod',ty:'tool',p:300,d:'물고기 떼(물속 그림자)가 도는 곳에 던져요. 사거리 8m, 물 밖에서만',one:1};
const WEAP={rod:{rod:1,dmg:0,cd:1,range:0,h1:1},fist:{melee:1,dmg:6,cd:.5,range:2},axe:{melee:1,dmg:14,cd:.5,range:2.3},
 pistol:{dmg:16,cd:.32,range:16,ammo:'ammoS',spread:.03,h1:1},rifle:{dmg:48,cd:1.0,range:27,ammo:'ammoS',spread:.008},
 smg:{dmg:10,cd:.095,range:15,ammo:'ammoS',spread:.07},shotgun:{dmg:9,pel:6,cd:.9,range:11,ammo:'ammoS',spread:.17}};
/* builds: g=geometry, s=scale, bx/bz=half extents, hp */
const BUILDS={fire:{n:'모닥불',g:'firepit',s:1,bx:.8,bz:.8,hp:60,c:{wood:5,stone:3},d:'밤을 밝히고 생선을 구워요. 옆에 있으면 에너지가 조금 빨리 차요'},

 fence:{n:'나무 울타리',g:'fence',s:1,bx:1,bz:.25,hp:70,c:{wood:2},d:'값싼 방어선',grid:1},
 wall:{n:'석벽',g:'wall_straight',s:1,bx:1,bz:.4,hp:420,c:{stone:10,wood:2},d:'가장 단단한 벽',grid:1},
 gate:{n:'성문',g:'gateB',s:1,bx:1,bz:.4,hp:380,c:{stone:8,wood:6},d:'나는 지나가고 적은 막아요',grid:1,gate:1},
 gen:{n:'발전기',g:'gen',s:1,bx:.8,bz:.6,hp:160,c:{scrap:15,wood:5},d:'연료(기름통)를 넣으면 전기를 만들어요. 1통에 5분, 3통까지'},
 turret:{n:'자동 포탑',g:'tbase',s:1,bx:.6,bz:.6,hp:240,c:{scrap:24,wood:5},d:'사거리 안의 적을 스스로 찾아 쏴요. 탄알을 넣어요',tur:{head:'thead',brl:'tbrl',range:14,cd:.2,dmg:10,ammo:'ammoS',cap:240,load:60,snd:'smg',bz:.4,fl:.92}},
 ptent:{n:'텐트',g:'mtent',s:1.45,bx:1.8,bz:1.9,hp:220,c:{cloth:10,wood:6},kit:'kit_tent',home:1,fixR:1,foot:[2.05,2.1],tilt:.1,upg:{to:'phouse',c:{wood:120}},d:'내 기지가 돼요. 안에 들어갈 수 있어요'},
 phouse:{n:'집',g:'phouse',s:.85,bx:1.85,bz:1.9,hp:600,c:{wood:120},kit:'kit_tent',home:1,fixR:1,foot:[2.05,2.1],tilt:.1,room:'house',hide:1,d:'텐트를 업그레이드한 통나무 집. 안이 더 넓어요'},   /* 30차(기획자: '집 크기는 텐트와 같게'): s 1 → .85(폭 4.0m, 텐트 4.3m) */   /* 15차: 작업대에서 나무 120개를 넣고 [업그레이드]로만 생겨요(hide: 건설 목록에 없음). room: 안쪽 방 모양 */
 stash:{n:'보관 상자',g:'mstash',s:1,kit:'kit_stash',fixR:1,bx:.75,bz:.6,hp:160,c:{wood:8,scrap:2},d:'물건을 맡겨요. 쓰러져도 안전하고, 모든 상자가 이어져 있어요'}};
/* ===== 25차(기획자: '넣어봐라'): 새 아이템 15종. 모양·아이콘은 디자인 20·21·23차(look.js 'lk_'+id).
   기능·재료·가격·놓는 곳은 기획자가 아직 안 정해서 **임시값**이에요(이름 뒤 설명에 '임시'). 정해지면 여기 숫자만 고치면 돼요.
   - 손에 드는 것: 전기톱(손도끼처럼 나무를 베고 더 빨리), 석궁(화살을 쏨), 화살(석궁 탄약, 상점에서 10발 묶음), 연료(쓰는 곳 없음)
   - 설치형(건설 탭): inok:1 = 텐트·집 안에도 놓을 수 있는 가구(소파·의자·원형 테이블·꽃병·벽난로). water:1 = 물 위에만(보트 2인승, 타기는 아직 없음).
     가로등은 밤에 켜져요(lamp). 나머지는 놓아 두기만 해요. ===== */
Object.assign(ITEMS,{
 crossbow:{n:'석궁',ic:'lk_crossbow_i',hg:'lk_crossbow',hs:1.35,ty:'gun',p:1800,d:'화살을 쏴요. 피해 30, 사거리 22 (임시)',one:1},
 arrow:{n:'화살',ic:'lk_arrow',ty:'ammo',p:30,d:'석궁에 넣어 쏴요'},
 fuel:{n:'연료',ic:'lk_fuel',ty:'res',p:120,d:'발전기에 넣는 기름통. 1통에 5분 (임시)'}});
/* 27차: 배고픔·체온 대신 에너지 10칸 → 설명 글의 '배고픔 +N'·'체력 +N'·'구우면 +N'을 '에너지 +N칸'(10 = 1칸, 반 칸 단위)으로 */
/* 39차(기획자 11-19 22:57: '텐트 설치할 때 텐트 중앙 기준으로 텐트보다 더 넓게 내 구역, 텐트보다 한 12배 크게, 텐트 뒤보다 앞쪽 땅이 더 길게,
   설치할 때 내 구역이 표시되게, 내 구역에는 다른 텐트가 설치되면 안 되고, 직사각형 모서리 끝에 못으로 꼭짓점 박은 것처럼 표시,
   집으로 업그레이드해도 구역 크기는 그대로. 텐트일 때는 남도 내 구역에 물건을 설치하거나 없앨 수 있고, 집이면 남이 설치·철거 못 해')
   구역 = 텐트·집(ptent·phouse) 가운데 기준 직사각형. 텐트를 돌리면 같이 돌아요(지금 텐트는 fixR이라 늘 정면 +z). 숫자만 고치면 크기가 바뀌어요(임시). */
const ZONE={hw:6.3,back:4.2,front:8.4};   /* 40차(기획자 11-20: '텐트보다 아홉 배 큰 정도, 딱 정사각형'): 12.6×12.6m 정사각형 = 텐트 한 변(4.2m)의 3배 → 깔개(4.1×4.2m)의 약 9배. 텐트는 뒤에서 4.2m, 앞은 8.4m(앞이 더 길게). 39차엔 15×16m */
const isZoneT=t=>t==='ptent'||t==='phouse'||t==='phouse2'||t==='wtent'||t==='minetent'||t==='minebase'||t==='fhouse'||t==='oilbase';   /* 74차: 수상 텐트·채굴 텐트·채굴 기지도 내 기지(구역) */
const isHouseT=t=>t==='phouse'||t==='phouse2'||t==='minebase'||t==='fhouse'||t==='oilbase';   /* 78차: 집 구역 규칙(남이 설치·철거 못 함) = 집·채굴 기지·낚시집·석유 시추 기지 */
const ZONE_K={fhouse:Math.sqrt(1.3),oilbase:Math.sqrt(1.3)};   /* 78차(기획자: '집 바깥 구역 넓이도 1.3배'): 낚시집·석유 시추 기지는 구역 넓이 1.3배(한 변 √1.3배) */
/* 44차(기획자 11-20 22:25: '항구마다 표시해 둔 동그란 빨간 지역은 안전 구역. 안에 들어가면 서로 때려도 데미지를 안 입고, 거기서 누가 총을 쏘거나 근접 무기로 사람을 때리면
   투명 포탑이 데미지를 입혀. 퍼뎀 — 실수로 한 번이면 20% 한 번, 계속 때리면 계속 쌓이게'): 항구 8곳의 설치 금지 원(actors.js NOB의 항구 원과 같은 자리·반지름, 새 게임 때 계산되는 값을 적어 둠 —
   항구 소품을 옮겨 원이 바뀌면 tools/p44_check.py가 알려 줘요)이 곧 안전 구역. 서버(server.js)도 이 표로 판정해요. [x, z, 반지름] */
const PORT_SAFE=[[438.57,524.62,33.34],[791.35,357.98,24.3],[295.59,696.93,22.41],[306.9,221.27,25.18]];   /* 111차: 항구 넷의 설치 금지 원(순서 = PORT_SITES) */
const SAFE_PCT=.2;   /* 안전 구역에서 사람을 공격하면 공격한 사람이 최대 에너지의 20%씩(한 번마다, 쌓임) */
function inSafe(x,z){for(const q of PORT_SAFE)if((x-q[0])*(x-q[0])+(z-q[1])*(z-q[1])<q[2]*q[2])return q;return null}

const zoneRect=(x,z,r,t)=>{const k=(t&&ZONE_K[t])||1;return{x,z,r:r||0,hw:ZONE.hw*k,b:ZONE.back*k,f:ZONE.front*k}};   /* 78차: t = 종류(넓은 구역) */
function zoneIn(q,x,z,m){m=m||0;const dx=x-q.x,dz=z-q.z,c=Math.cos(q.r),sn=Math.sin(q.r),lx=dx*c-dz*sn,lz=dx*sn+dz*c;return Math.abs(lx)<=q.hw+m&&lz>=-q.b-m&&lz<=q.f+m}
function zoneCorners(q){const c=Math.cos(q.r),sn=Math.sin(q.r);return [[-q.hw,-q.b],[q.hw,-q.b],[q.hw,q.f],[-q.hw,q.f]].map(([lx,lz])=>[q.x+lx*c+lz*sn,q.z-lx*sn+lz*c])}
function zoneOverlap(a,b){const A=zoneCorners(a),B=zoneCorners(b);for(const P of[A,B])for(let i=0;i<4;i++){const p=P[i],q=P[(i+1)%4],nx=q[1]-p[1],nz=p[0]-q[0];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
  for(const v of A){const d=v[0]*nx+v[1]*nz;if(d<a0)a0=d;if(d>a1)a1=d}for(const v of B){const d=v[0]*nx+v[1]*nz;if(d<b0)b0=d;if(d>b1)b1=d}if(a1<=b0||b1<=a0)return false}return true}   /* 두 직사각형이 겹치나(분리축) */
const nrgTx=v=>'에너지 +'+(Math.round(v/5)/2)+'칸';
for(const T of [ITEMS,BUILDS])for(const k in T){const it=T[k];if(it.d)it.d=it.d.replace(/배고픔 \+(\d+)/g,(m,v)=>nrgTx(+v)).replace(/구우면 \+(\d+)/g,(m,v)=>'구우면 '+nrgTx(+v)).replace(/체력 \+(\d+)/g,(m,v)=>nrgTx(+v)).replace(/체력/g,'에너지')}
const GEN_PER=300,GEN_CAP=900;   /* 27차(기획자: '연료는 발전기 연료 넣을 때'): 연료 1통 = 5분, 최대 3통(임시) */
Object.assign(WEAP,{chainsaw:{melee:1,dmg:18,cd:.4,range:2.4},crossbow:{dmg:30,cd:1.1,range:22,ammo:'arrow',spread:.01}});
WEAP.grenade={nade:1,dmg:90,cd:.9,range:14,h1:1};ITEMS.grenade.d='손에 들고 오른쪽 조이스틱을 끌었다 떼면 그쪽으로 던져요(끈 만큼 멀리). 주변에 큰 피해';   /* 32차(기획자: '수류탄은 왜 장착하자마자 발사되냐'): 수류탄도 손에 드는 것 → 누를 때마다 하나씩 던져요(ui.js throwNadeAt) */
/* 경제(기획자 요청 6차): 아이템마다 p = 원래 가격(동전). 지금 값은 바로 쓸 수 있게 넣어 둔 임시값이라 기획자가 고치면 돼요.
   재활용 쓰레기통에서 팔면 원래 가격의 20%(ECON.sell). 랜덤 자판기는 원래 가격 그대로(VEND.free=1이면 무료). 동전은 10배 단위로 바꿨어요(cx:1). */
const ECON={sell:.2};
function sellPrice(id){return Math.max(1,Math.floor(ITEMS[id].p*ECON.sell))}
/* 랜덤 자판기: 항구마다 하나. 실제 시간으로 1시간마다(정각 기준) 모든 아이템 중 무작위 5개로 바뀌어요. 시간·항구 번호로만 정해서 누구에게나 같아요 */
const VEND={n:5,per:3600e3,free:0,pack:{ammoS:12}};
let vendItems=()=>[];   /* 들판 랜덤 자판기 물건은 catalog.js·world111.js */
const vendLeft=now=>VEND.per-((now||Date.now())%VEND.per);
/* ===== dev mode: god/no-clip/fast travel + map markers (kept apart from the save) ===== */
const MTYPE=[['⚓','항구','#4fc3ff'],['🏠','마을','#ffb547'],['👹','몬스터','#ff6b5e'],['⛏','자원','#7bd88f'],['📝','메모','#d0b4ff'],['🌱','식물','#9be37a']];
const DEV={on:false,sp:3,type:0,marks:[],mapMark:false,qty:1,q:''};
function devLoad(){try{const d=JSON.parse(localStorage.getItem('frontisle_dev'));if(d){DEV.on=!!d.on;DEV.marks=d.marks||[];DEV.sp=d.sp||3}}catch(e){}}
function devSave(){try{localStorage.setItem('frontisle_dev',JSON.stringify({on:DEV.on,marks:DEV.marks,sp:DEV.sp}))}catch(e){}}
/* ===== state ===== */
let S=null,opt={snd:true,gfx:1,leftHand:false,volume:100};
const PREF_KEY='frontisle-preferences-v1';
function readPreferences(){
 let prefs={};try{prefs=JSON.parse(localStorage.getItem(PREF_KEY))||{}}catch{}
 const v={...opt,...prefs};
 opt={...opt,snd:v.snd!==false,gfx:[0,1,2].includes(v.gfx)?v.gfx:1,leftHand:v.leftHand===true,
  volume:Number.isFinite(v.volume)?clamp(v.volume,0,100):100};
}
function storePreferences(){try{localStorage.setItem(PREF_KEY,JSON.stringify(opt))}catch{}}

function freshState(seed){return{seed,px:null,pz:null,hp:100,hunger:100,warm:100,time:.3,day:1,coins:300,cx:1,inv:{rod:1,kit_tent:1},quick:[null,null,null,null,null,null],sel:0,
 home:null,q:0,qv:1,st:{wood:0,stone:0,scrap:0,kills:0,raids:0,camps:0,boss:0,c_ammoS:0,c_ammoL:0,b_fire:0,b_ptent:0,b_sandbag:0,b_mg:0,b_tur:0,b_slight:0,bunk:0,fish:0,cook:0},caught:{},best:{},
 built:[],dep:{},looted:{},lh:{},campDay:{},bag:null,raidDone:0,stash:{}}}
const invN=id=>S.inv[id]||0;
function give(id,n){if(id==='coin'){S.coins+=n;return}S.inv[id]=(S.inv[id]||0)+n;if(S.st[id]!==undefined)S.st[id]+=n;if(ITEMS[id].ty!=='res'&&ITEMS[id].ty!=='ammo'&&ITEMS[id].ty!=='fish'&&!S.quick.includes(id)){const i=S.quick.indexOf(null);if(i>=0)S.quick[i]=id}}
function take(id,n){if(invN(id)<n)return false;S.inv[id]-=n;if(S.inv[id]<=0){delete S.inv[id];const i=S.quick.indexOf(id);if(i>=0)S.quick[i]=null}return true}
const canPay=c=>DEV.on||Object.keys(c).every(k=>invN(k)>=c[k]);
const pay=c=>{if(!DEV.on)Object.keys(c).forEach(k=>take(k,c[k]))};
/* 상점에서 산 설치 키트가 있으면 재료 대신 키트를 써요 */
const hasKit=k=>!!(BUILDS[k]&&BUILDS[k].kit&&invN(BUILDS[k].kit)>0),canBuild=k=>hasKit(k)||canPay(BUILDS[k].c),payBuild=k=>{if(hasKit(k)){if(!DEV.on)take(BUILDS[k].kit,1);return 1}pay(BUILDS[k].c);return 0};
const dark=()=>S?clamp((Math.cos(S.time*Math.PI*2)-.12)/.55,0,1):0;
let AC=null,masterGain=null;
function syncVolume(){if(masterGain)masterGain.gain.value=opt.snd?opt.volume/100:0}
function audioOutput(){
 if(!masterGain){masterGain=AC.createGain();masterGain.connect(AC.destination);syncVolume()}
 return masterGain;
}
function sfx(f,d=.09,ty='triangle',v=.06,slide=0){if(!opt.snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=f;if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),AC.currentTime+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(audioOutput());o.start();o.stop(AC.currentTime+d)}catch(e){}}
function shotSfx(k){if(!opt.snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate*.12,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.2);const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=k==='rifle'?900:k==='shotgun'?650:1600;const g=AC.createGain();g.gain.value=k==='smg'?.16:.28;s.connect(f);f.connect(g);g.connect(audioOutput());s.start()}catch(e){}}
let windG=null;function windInit(){if(windG)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate*3,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<n;i++){v=v*.985+(Math.random()*2-1)*.015;d[i]=v*7*Math.min(1,i/2000,(n-i)/2000)}const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=380;f.Q.value=.5;windG=AC.createGain();windG.gain.value=0;s.connect(f);f.connect(windG);windG.connect(audioOutput());s.start()}catch(e){}}
function windVol(v){if(windG)windG.gain.value=opt.snd?v:0}
const WX={b:0,on:false,t:200+Math.random()*200};
const jingle=a=>a.forEach((f,i)=>setTimeout(()=>sfx(f,.14),i*90));
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
/* 낚싯대 2·3단계 */
Object.assign(ITEMS,{
 rod2:{n:'중급 낚싯대',ic:'lk_rod2_i',hg:'lk_rod2',ty:'tool',p:900,d:'튼튼한 철제 낚싯대. 입질이 6~12초로 빨라요 (사거리 8m)',one:1},
 rod3:{n:'고급 낚싯대',ic:'lk_rod3_i',hg:'lk_rod3',ty:'tool',p:2400,d:'밝게 빛나는 고급 철제 낚싯대. 입질이 4~8초로 가장 빨라요 (사거리 8m)',one:1}});
/* ===== 46차(규칙, 기획자 11-21 13:14) =====
   ① 낚싯대 3단계 — 입질까지 기다리는 시간(초): 기본 8~15, 중급 6~12, 고급 4~8(WEAP[id].bite, water.js가 씀). 나머지(사거리 8m·감기)는 같아요. */
ITEMS.rod.d='물고기 떼(물속 그림자)가 도는 곳에 던져요. 사거리 8m, 물 밖에서만. 입질 8~15초';
WEAP.rod.bite=[8,15];Object.assign(WEAP,{rod2:{rod:1,dmg:0,cd:1,range:0,h1:1,bite:[6,12]},rod3:{rod:1,dmg:0,cd:1,range:0,h1:1,bite:[4,8]}});
const isRod=id=>!!(WEAP[id]&&WEAP[id].rod);
/* ===== 61차(디자인 담당이 새 줄만 덧붙임 — 기획자 11-22 22:09: '원래 있던 총 종류 없애 버리고 7종류 추가, 키트들도 다 이걸로 바꿔야 해.
   현대소총·점사소총·반자동소총·기관단총·저격총·쏘오프샷건·반자동권총. 권총을 제외한 모든 총은 쏘거나 조준하면서 이동속도가 50% 느려져야 해') =====
   옛 권총·볼트액션 소총·산탄총·기관단총은 없어지고 그 id 넷(pistol·rifle·shotgun·smg)을 새 총이 이어받아요 → 예전 저장·보급 상자·적·제작법·서버가 그대로 이어져요.
   새 id 셋: ar(현대 소총)·burst(점사 소총)·sniper(저격총). 모양·아이콘 GEO 'gn_<id>'(js/guns.js), 쏘는 방식은 js/guns.js가 오른쪽 조이스틱에 붙여요.
   WEAP 새 칸: fm 쏘는 방식('auto' 조준하는 동안 계속 · 'burst' 조준하는 동안 3발씩 끊어서 · 'semi' 조준하고 떼면 한 발), slow 조준·쏘는 동안 이동 속도 배율(권총 없음),
   bn·bp 점사 발 수·쉬는 시간, use 한 번에 쓰는 탄알, cam 조준할 때 화면이 밀리는 정도(저격총 크게), shk 화면 흔들림. 숫자·가격은 임시(기획자가 정하면 여기만). 서버도 이 표를 읽어요. */
Object.assign(ITEMS,{
 pistol:{n:'반자동 권총',ic:'gn_pistol',hg:'gn_pistol',ty:'gun',p:900,d:'조준하고 떼면 한 발. 들고 쏴도 느려지지 않아요. 피해 16',one:1},
 rifle:{n:'반자동 소총',ic:'gn_rifle',hg:'gn_rifle',ty:'gun',p:2600,d:'조준하고 떼면 한 발씩 묵직하게. 피해 36 · 조준·쏘는 동안 50% 느려져요',one:1},
 ar:{n:'현대 소총',ic:'gn_ar',hg:'gn_ar',ty:'gun',p:4200,d:'조준하는 동안 그쪽으로 계속 쏴요(떼면 멈춤). 피해 14 · 조준·쏘는 동안 50% 느려져요',one:1},
 burst:{n:'점사 소총',ic:'gn_burst',hg:'gn_burst',ty:'gun',p:3800,d:'조준하는 동안 3발씩 끊어서 쏴요(탕탕탕… 탕탕탕). 피해 18×3 · 조준·쏘는 동안 50% 느려져요',one:1},
 smg:{n:'기관단총',ic:'gn_smg',hg:'gn_smg',ty:'gun',p:4000,d:'조준하는 동안 계속 쏴요. 한 번에 탄알 2발, 피해 22로 세지만 많이 퍼져요 · 조준·쏘는 동안 50% 느려져요',one:1},
 sniper:{n:'저격총',ic:'gn_sniper',hg:'gn_sniper',ty:'gun',p:5200,d:'조준하고 떼면 한 발. 아주 멀리·아주 세게(피해 95), 조준하면 화면이 멀리까지 넓어져요 · 조준·쏘는 동안 50% 느려져요',one:1},
 shotgun:{n:'소드오프 샷건',ic:'gn_shotgun',hg:'gn_shotgun',ty:'gun',p:3000,d:'조준하고 떼면 한 발. 가까이에서 산탄 7알(피해 11×7) · 조준·쏘는 동안 50% 느려져요',one:1}});
Object.assign(WEAP,{
 pistol:{dmg:16,cd:.3,range:16,ammo:'ammoS',spread:.03,h1:1,fm:'semi',shk:.12},
 rifle:{dmg:36,cd:.42,range:26,ammo:'ammoS',spread:.012,fm:'semi',slow:.5,cam:1.15,shk:.22},
 ar:{dmg:14,cd:.12,range:22,ammo:'ammoS',spread:.05,fm:'auto',slow:.5,shk:.07},
 burst:{dmg:18,cd:.085,bn:3,bp:.55,range:24,ammo:'ammoS',spread:.025,fm:'burst',slow:.5,shk:.08},
 smg:{dmg:22,cd:.11,range:14,ammo:'ammoS',spread:.11,fm:'auto',use:2,slow:.5,shk:.08},
 sniper:{dmg:95,cd:1.25,range:44,ammo:'ammoS',spread:.002,fm:'semi',slow:.5,cam:2.2,shk:.42},
 shotgun:{dmg:11,pel:7,cd:.8,range:8,ammo:'ammoS',spread:.24,fm:'semi',slow:.5,shk:.34}});
/* ===== 91차(기획자 11-29 12:54, 디자인 대화에서 기획자 요청으로 규칙 일) =====
   ① 내 구역 넓게('지금 너무 좁아'): 12.6 → 18.9m 정사각형(한 변 1.5배, 넓이 2.25배). 뒤 6.3·앞 12.6·옆 9.45. 서버도 같은 값.
   ② 총 숫자(기획자가 정함): 한 발 피해 권총 8·저격총 30·반자동 소총 12·점사 9·기관단총 9·소드오프 40(산탄 8알 × 5 총합)·현대 소총 7.
      탄퍼짐(도, 원뿔 전체 각): 점사 0.5→3.5 · 기관단총 3→12 · 현대 소총 1.2→6.5(계속 쏘면 넓어지고 멈추면 좁아짐, js/r91.js) · 소드오프 20 고정.
      DPS 순서(기획자): 기관단총 > 점사 ≈ 현대 소총 > 반자동 소총 > (차이) 권총 > 저격총 ≈ 소드오프(장전이 길어서).
      기관단총 9 ÷ .085 ≈ 106 · 점사 27 ÷ (.07×2 + .22) = 75 · 현대 소총 7 ÷ .095 ≈ 74 · 반자동 소총 12 ÷ .3 = 40 · 권총 8 ÷ .4 = 20 · 저격총 30 ÷ 2.0 = 15 · 소드오프 40 ÷ 2.6 ≈ 15.4 */
Object.assign(ZONE,{hw:9.45,back:6.3,front:12.6});
{const R=d=>d*Math.PI/360;   /* 원뿔 전체 각(도) → 한쪽 반각(라디안) */
 Object.assign(WEAP.pistol,{dmg:8,cd:.4});Object.assign(WEAP.rifle,{dmg:12,cd:.3});
 Object.assign(WEAP.ar,{dmg:7,cd:.095,spread:R(1.2),sp0:1.2,sp1:6.5});Object.assign(WEAP.burst,{dmg:9,cd:.07,bp:.22,spread:R(.5),sp0:.5,sp1:3.5});
 Object.assign(WEAP.smg,{dmg:9,cd:.085,spread:R(3),sp0:3,sp1:12});Object.assign(WEAP.sniper,{dmg:30,cd:2.0});
 Object.assign(WEAP.shotgun,{dmg:5,pel:8,cd:2.6,spread:R(20)});
 const D={pistol:'조준하고 떼면 한 발. 들고 쏴도 느려지지 않아요. 피해 8',rifle:'조준하고 떼면 한 발씩. 피해 12 · 조준·쏘는 동안 50% 느려져요',
  ar:'조준하는 동안 계속 쏴요(떼면 멈춤). 피해 7 · 계속 쏘면 조금씩 퍼져요 · 조준·쏘는 동안 50% 느려져요',burst:'조준하는 동안 3발씩 끊어서 쏴요. 피해 9×3 · 계속 쏘면 조금 퍼져요 · 조준·쏘는 동안 50% 느려져요',
  smg:'조준하는 동안 계속 쏴요. 한 번에 탄알 2발, 피해 9 · 화력이 가장 세지만 쏠수록 많이 퍼져요 · 조준·쏘는 동안 50% 느려져요',sniper:'조준하고 떼면 한 발. 아주 멀리(피해 30), 장전이 길어요 · 조준하면 화면이 멀리까지 넓어져요 · 조준·쏘는 동안 50% 느려져요',
  shotgun:'조준하고 떼면 한 발. 가까이에서 산탄 8알(모두 맞으면 피해 40), 장전이 길어요 · 조준·쏘는 동안 50% 느려져요'};for(const k in D)if(ITEMS[k])ITEMS[k].d=D[k]}
/* 93차(기획자 11-29 14:09: '집 구역 살짝만 줄여', '텐트일 때랑 다 업글됐을 때 크기까지 계산해서 겹치면 안 돼, 내 집 둘은 살짝 겹치는 건 오케이지만 붙여서는 못 짓고,
   내 집이랑 남의 집은 조금도 겹치면 안 되고 어느 정도 거리가 있어야 해, 텐트 때부터 막아'). 서버도 같은 계산(server.js b가 zoneClash를 씀) */
Object.assign(ZONE,{hw:8.4,back:5.6,front:11.2});   /* 18.9 → 16.8×16.8m(넓이 약 79%) */
ZONE_K.phouse2=Math.sqrt(1.5);   /* 82차 2층 집(r82.js에도 같은 줄) — 서버도 알게 여기에도 */
const ZONE_GAP=4,ZONE_OWN=1.5;   /* 남과는 다 지은 구역 사이 4m 넘게 / 내 것끼리는 한 변에서 1.5m씩 안쪽(= 최대 3m까지 겹침 됨) */
/* 다 올렸을 때 종류: 땅 텐트·집 → 2층 집 */
const zoneMaxT=t=>(t==='ptent'||t==='phouse'||t==='phouse2')?(ZONE_K.phouse2?'phouse2':t):t;   /* 94차: 물 위 집(낚시집·석유 시추 기지)은 없어요 — 땅 텐트·집만 */
const zoneMaxRect=(x,z,r,t)=>{const a=zoneRect(x,z,r,t),b=zoneRect(x,z,r,zoneMaxT(t));return b.hw>a.hw?b:a};
const zoneGrow=(q,m)=>({x:q.x,z:q.z,r:q.r,hw:Math.max(.1,q.hw+m),b:Math.max(.1,q.b+m),f:Math.max(.1,q.f+m)});
/* 새 구역(t,x,z,r)이 이미 있는 구역 o와 부딪히나: same = 같은 주인 */
function zoneClash(t,x,z,r,o,same){const a=zoneMaxRect(x,z,r,t),b=zoneMaxRect(o.x,o.z,o.r,o.t);return same?zoneOverlap(zoneGrow(a,-ZONE_OWN),zoneGrow(b,-ZONE_OWN)):zoneOverlap(zoneGrow(a,ZONE_GAP/2),zoneGrow(b,ZONE_GAP/2))}

/* 94차(기획자 11-29 15:29): 물 위 집(낚시집·석유 시추 기지) 개념 없음 → 구역 배율도 지움(81차에 건물은 이미 없앰) */
delete ZONE_K.fhouse;delete ZONE_K.oilbase;
/* 94차: 특수 보급지 셋 = 투기장(보급지 6, 본섬 457·704 — 옛 큰 보급 기지 자리) · 설원 창고(보급지 3, 동북섬 683·175) · 겨울 분지(SPSUP). 둘레 땅을 넓게 다져요(서버도 같은 땅) */
/* 94차: 물고기 도감·메뉴에서 보이는 낚시 구역 순서(r94.js가 겨울·공작새 섬·가을 구역을 더해요) */
const FISH_ZK=['B','A'];
/* 95차(기획자 11-29 18:39: '총 쏘는 발사 속도나 DPS가 너무 빠름'): 피해는 그대로, 쏘는 간격만 늘려 DPS를 약 절반으로 — 순서는 그대로(기관단총 > 현대 소총 ≈ 점사 > 반자동 소총 > 권총 > 소드오프 ≈ 저격총) */
Object.assign(WEAP.pistol,{cd:.55});Object.assign(WEAP.rifle,{cd:.5});Object.assign(WEAP.ar,{cd:.17});Object.assign(WEAP.burst,{cd:.1,bp:.45});
Object.assign(WEAP.smg,{cd:.15});Object.assign(WEAP.sniper,{cd:2.6});Object.assign(WEAP.shotgun,{cd:3.0});
/* 111차(기획자 12-24 22:06 '총 7가지 적당히 밸런스 맞게'): 체력 100인 사람을 쓰러뜨리는 시간으로 다시 맞췄어요(가운데 조준, tools 없이 흉내 계산).
   권총 4.5초(기본) · 반자동 3.0초(멀리까지 고르게) · 현대 소총 2.2초(멀면 2.7) · 점사 2.4초(멀어도 정확) · 기관단총 1.5초(가까이만, 탄알 두 배) ·
   소드오프 1.9초(코앞 두 방, 7m면 5초) · 저격총 4.2초(세 방, 혼자만 44m). 설명 글도 여기서. */
{const R=d=>d*Math.PI/360,G=(k,o,d)=>{Object.assign(WEAP[k],o);ITEMS[k].d=d},S=' · 조준·쏘는 동안 50% 느려져요';
 G('pistol',{dmg:10,cd:.5},'한 발씩. 들고 쏴도 느려지지 않아요. 피해 10 · 사거리 16m');
 G('rifle',{dmg:15,cd:.5},'한 발씩, 멀리까지 고르게 정확해요. 피해 15 · 사거리 26m'+S);
 G('ar',{dmg:7,cd:.16,range:21,sp1:7.5},'계속 쏴요. 쏠수록 조금씩 퍼져요. 피해 7 · 사거리 21m'+S);
 G('burst',{dmg:9,cd:.1,bp:.55,range:23},'3발씩 끊어서. 멀어도 잘 맞아요. 피해 9×3 · 사거리 23m'+S);
 G('smg',{dmg:9,cd:.14,range:13,sp0:4,sp1:16},'가까이에서 가장 세요. 탄알을 두 배로 쓰고 많이 퍼져요. 피해 9 · 사거리 13m'+S);
 G('sniper',{dmg:45,cd:2.1},'아주 멀리 한 방. 세 방이면 쓰러져요. 피해 45 · 사거리 44m'+S);
 G('shotgun',{dmg:7,pel:8,cd:1.9,range:9,spread:R(24)},'코앞에서 두 방. 멀면 약해요. 피해 7×8 · 사거리 9m'+S)}
