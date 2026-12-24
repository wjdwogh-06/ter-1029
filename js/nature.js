'use strict';
/* ===== 자연(nature) — 나무·바위·흙·절벽 언덕·물가 =====
   이 파일이 섬의 자연을 전부 맡아요(예전 genObjects 위에 겹겹이 쌓였던 덩어리 나누기·줄이기·광물 단계를 대신함).

   분위기 원칙(롱빈터 화면을 보고 정리한 '만드는 방식'):
   1. 넓은 잔디는 비워 두고, 나무는 갈색 흙 자리 위에 '무리'로 모아요. 고르게 흩뿌리지 않아요.
   2. 한 무리 = 큰 나무 몇 그루 + 물방울 모양 관목 + 둥근 바위 + 낮은 덤불.
   3. 걸어서 못 올라가는 바위 언덕(절벽 + 풀 덮개)이 땅을 나눠요 → 점프 없이도 높낮이와 숨을 곳이 생겨요.
   4. 물가에는 흰 점선 테두리와 반쯤 잠긴 바위.

   모두 해시로 정해서 누구 화면에서나 같은 섬이에요. 숫자는 NAT에서 바꿔요. */
const NAT={cell:15.5,p:.78,open:.40,mesaCell:47,mesas:[],patches:[],rocks:[],mg:null,gone:[]};

/* ---------- 모양 ---------- */
/* 처진 가지 층(치마): 끝이 들쭉날쭉, 안쪽은 어둡게 */
function natTier(r,h,n,sd){const v=[],top=[0,h,0],mid=[],rim=[];
 for(let i=0;i<n;i++){const a=i/n*6.283;mid.push([Math.cos(a)*r*.62,h*.52,Math.sin(a)*r*.62])}
 for(let j=0;j<2*n;j++){const a=j/(2*n)*6.283,k=j%2?1+.1*(hash(j,sd,31)-.5):.8;rim.push([Math.cos(a)*r*k,j%2?-h*.06*hash(j,sd,32):h*.12,Math.sin(a)*r*k])}
 const f=(a,b,c)=>v.push(...a,...c,...b);
 for(let i=0;i<n;i++){const k=(i+1)%n;f(top,mid[i],mid[k]);f(mid[i],rim[2*i],rim[2*i+1]);f(mid[i],rim[2*i+1],mid[k]);f(mid[k],rim[2*i+1],rim[(2*i+2)%(2*n)]);f([0,h*.2,0],rim[(2*i+2)%(2*n)],rim[2*i+1]);f([0,h*.2,0],rim[2*i+1],rim[2*i])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));return g}
const NATC={pine:[0x2a7d56,0x318a5e,0x256f4e],spruce:[0x2f8f58,0x37995f,0x2a8250],shrub:[0x5c9c43,0x6aa94c,0x528f3c],trunk:0x9a5233,soil:0x5d4a40,soil2:0x4b3a33,rock:[0x8c8a93,0x7f7d87,0x9b98a0],moss:[0x3c9152,0x47a05c,0x348449]};
function natModels(){const fin=(k,p,deg)=>{const g=mg(p);lkSmooth(g,deg||50);g.computeBoundingSphere();GEO[k]=g},sh=lkShade;
 /* 키 큰 소나무: 붉은 줄기가 드러나고 위에 우산 같은 가지 */
 {const p=[sh(pt(cyl(.03,.062,.86,7),NATC.trunk,[.01,.4,0],[0,0,-.035]),.72,1.12)];
  for(const[a,y]of[[.4,.02],[2.5,.02],[4.4,.02]])p.push(pt(cone(.03,.13,4),0x86452c,[Math.cos(a)*.05,y+.03,Math.sin(a)*.05],[Math.sin(a)*.5,0,-Math.cos(a)*.5]));
  [[.5,.30,.24,9],[.66,.25,.24,8],[.83,.19,.22,8],[.98,.115,.2,7]].forEach(([y,r,h,n],i)=>p.push(sh(pt(natTier(r,h,n,i+1),NATC.pine[i%3],[.02+(i%2?.018:-.014),y,i%2?.012:-.01],[0,i*.8,0]),.6,1.16)));
  fin('tree_single_A',p,46)}
 /* 가문비: 땅 가까이까지 내려온 뾰족한 원뿔 */
 {const p=[sh(pt(cyl(.04,.06,.3,7),NATC.trunk,[0,.12,0]),.75,1.05)];
  [[.15,.33,.3,10],[.34,.285,.28,9],[.52,.23,.27,9],[.7,.17,.25,8],[.87,.105,.23,7]].forEach(([y,r,h,n],i)=>p.push(sh(pt(natTier(r,h,n,i+11),NATC.spruce[i%3],[i%2?.008:-.008,y,0],[0,i*.65,0]),.58,1.16)));
  fin('tree_single_B',p,46)}
 /* 물방울 관목(사이프러스): 비늘 같은 층을 촘촘히 */
 {const p=[];for(let i=0;i<8;i++){const t=i/8,r=.3*Math.pow(Math.sin(Math.PI*Math.pow(.13+t*.84,.72)),.75);p.push(sh(pt(natTier(r,.3-.08*t,8,i+21),NATC.shrub[i%3],[0,.02+t*1.12,0],[0,i*.55,0]),.72,1.16))}
  fin('trees_A_small',p,50)}
 /* 잎나무: 둥근 잎 덩어리 넷. 잎은 회색(인스턴스 색으로 참나무·단풍), 줄기는 그 색으로 미리 나눈 값 */
 const leaf=(tr,cols,band)=>{const p=[sh(pt(cyl(.034,.058,.74,7),tr,[.01,.33,0],[0,0,-.05]),.85,1.05)];
  if(band)for(const y of[.12,.27,.41,.52])p.push(pt(cyl(.05,.053,.02,6),0x3a3a36,[.012,y,0],[0,y*9,0],[1.02,1,.8]));
  [[0,.9,0,.25],[.2,.74,.06,.2],[-.19,.78,-.07,.19],[.03,.68,.17,.17],[-.03,.7,-.18,.16]].forEach((b,i)=>p.push(sh(pt(new THREE.IcosahedronGeometry(b[3],i>2?1:2),cols[i%cols.length],[b[0],b[1],b[2]],[0,i,0],[1,.82,1]),.7,1.14)));return p};
 for(const[k,tc]of[['t_leaf',[2.4,.25,.7]],['t_fall',[.25,.2,.9]]]){const g=mg(leaf(0xff00ff,[0xffffff,0xe2e2e2,0xcccccc,0xf0f0f0])),c=g.attributes.color.array;
  for(let i=0;i<c.length;i+=3)if(c[i+2]>.5&&c[i]>c[i+1]*3){const q=c[i+2];c[i]=tc[0]*q;c[i+1]=tc[1]*q;c[i+2]=tc[2]*q}lkSmooth(g,85);g.computeBoundingSphere();GEO[k]=g}
 fin('t_birch',leaf(0xf2eee2,[0xbdd544,0xaac834,0xcbe052,0xb2cf3a],1),85);
 /* 바위: 큼직한 면이 살아 있는 둥근 돌 */
 const R=(r,c,s,pos,sy,lo)=>{const g=lo===1?new THREE.IcosahedronGeometry(r,1):new THREE.DodecahedronGeometry(r,lo===2?0:1),P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i)/r,y=P.getY(i)/r,z=P.getZ(i)/r;const f=1+.13*Math.sin(x*2.6+s)+.1*Math.sin(y*3.4+s*2.1)+.1*Math.sin(z*2.9+s*3.3);y=Math.max(y*f*sy,-.32);P.setXYZ(i,x*f*r,(y+.3)*r,z*f*r)}return sh(pt(g,c,pos,[0,s,0]),.72,1.16)};NAT.R=R;
 fin('rock_single_E',[R(.19,NATC.rock[0],1,[-.02,0,0],.82),R(.09,NATC.rock[2],4,[.2,0,.1],.8)],34);
 fin('rockB',[R(.21,NATC.rock[1],2,[0,0,0],1),R(.15,NATC.rock[0],5,[.27,0,.13],.85),R(.09,NATC.rock[2],8,[-.2,0,.21],.8)],34);
 for(let i=0;i<4;i++)lkDT('rk'+i,mg([R(.5+i*.1,NATC.rock[i%3],i*2+1,[0,0,0],.75+i*.06,1),R(.24,NATC.rock[2],i+11,[.6+i*.08,0,.2],.8,2)]));
 lkDT('rockS',mg([R(.26,NATC.rock[0],3,[0,0,0],.8),R(.16,NATC.rock[1],6,[.32,0,.12],.8),R(.11,NATC.rock[2],9,[-.2,0,.26],.8)]))}
{const _bd=buildDressGeo;buildDressGeo=function(){const r=_bd.apply(this,arguments);natModels();return r}}

/* ---------- 땅 배치 ---------- */
Object.assign(OBJT[0],{s:[4.7,5.9],r:.45});Object.assign(OBJT[1],{s:[4.9,6.1],r:.55});
Object.assign(OBJT[2],{g:'trees_A_small',s:[2.1,2.9],hp:4,r:.42,drop:['wood',2],re:260});
Object.assign(OBJT[3],{s:[4.6,7.4]});
/* 울퉁불퉁한 둥근 모양: 각도 a에서의 반지름 */
const natBlob=(B,a)=>B.r*(1+.15*Math.sin(a*2+B.s)+.11*Math.sin(a*3+B.s*1.7)+.055*Math.sin(a*7+B.s*2.3));
function natGap(B,x,z){const dx=(x-B.x)/(B.ax||1),dz=(z-B.z)/(B.az||1);return Math.hypot(dx,dz)-natBlob(B,Math.atan2(dz,dx))}   /* 안쪽 음수 */
/* 나무·바위를 놓아도 되는 땅(길·항구·보급지에서 떨어진 곳) */
function objSpotOk(x,z){return hAt(x,z)>=.85&&supD(x,z)>=8.5&&pathD(x,z)>=2.6&&!PORTS.some(p=>dist(x,z,p.x-p.dx*p.R*.4,p.z-p.dz*p.R*.4)<p.R*(p.town?1.05:.9))}
/* 48차: 덩어리를 낱그루로 바꾼 자리 둘레에 나무로 둘러싸인 작은 빈칸(못 들어가는 칸)이 생기면 가장 가까운 나무를 하나씩 빼서 열어요(최대 3그루) */
function objPockets(keys,wins){let cut=0;const free=(x,z)=>{if(hAt(x,z)<.12)return false;const cx=(x/CELL)|0,cz=(z/CELL)|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const o=objs.get((cz+j)*CN+cx+i);if(!o)continue;const rr=OBJT[o.t].r;if(rr&&(x-o.x)**2+(z-o.z)**2<(rr+.42)**2)return false}return true};
 const W=[];for(const k of keys){const c=objs.get(k);if(c)W.push([c.x,c.z,4,3])}for(const w of wins||[])W.push(w);
 for(const [wx,wz,H,TR] of W){for(let tries=0;tries<TR;tries++){const st=.5,N=Math.ceil(2*H/st)+1,x0=wx-H,z0=wz-H,G=new Uint8Array(N*N),q=[];
   for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(free(x0+i*st,z0+j*st))G[j*N+i]=1;
   for(let i=0;i<N;i++)for(const j of[0,N-1])for(const[a,b]of[[i,j],[j,i]]){const kk=b*N+a;if(G[kk]===1){G[kk]=2;q.push(kk)}}
   while(q.length){const kk=q.pop(),i=kk%N,j=(kk/N)|0;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=N||b>=N)continue;const m=b*N+a;if(G[m]===1){G[m]=2;q.push(m)}}}
   let n=0,sx=0,sz=0;{const sn=new Uint8Array(N*N);for(let k0=0;k0<N*N&&n<2;k0++){if(G[k0]!==1||sn[k0])continue;n=0;sx=sz=0;const s2=[k0];sn[k0]=1;while(s2.length){const c2=s2.pop(),i=c2%N,j=(c2/N)|0;n++;sx+=x0+i*st;sz+=z0+j*st;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=N||b>=N)continue;const m=b*N+a;if(G[m]===1&&!sn[m]){sn[m]=1;s2.push(m)}}}}}if(n<2)break;   /* 갇힌 칸 덩어리 하나씩 */
   const px=sx/n,pz=sz/n;let bk=null,bd=1e9;objs.forEach((o,kk)=>{if(o.t>2||Math.abs(o.x-px)>4||Math.abs(o.z-pz)>4)return;const d=dist(o.x,o.z,px,pz);if(d<bd){bd=d;bk=kk}});if(bk===null)break;objs.delete(bk);cut++}}return cut}
function natClear(x,z,r,sd,road){for(let k=0;k<12;k++){const a=k*.5236,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(!objSpotOk(X,Z,sd)||hAt(X,Z)<.97)return false;if(road&&pathD(X,Z)<road)return false}return objSpotOk(x,z,sd)}

function natMesas(sd){NAT.mesas=[];const C=NAT.mesaCell,n=Math.ceil(WS/C);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(hash(i,j,sd+901)>.72)continue;
  for(let t=0;t<5;t++){const x=(i+.12+.76*hash(i,j,sd+902+t*7))*C,z=(j+.12+.76*hash(i,j,sd+903+t*7))*C,I=islAt(x,z);if(!I||I.pg&&I.n!=='동북섬 동쪽')continue;
   const B={x,z,r:lerp(5.6,9.4,hash(i,j,sd+904+t)),ax:lerp(1,1.5,hash(i,j,sd+905+t)),az:lerp(.72,.95,hash(i,j,sd+906+t)),s:hash(i,j,sd+907+t)*6.28,h:lerp(1.9,2.6,hash(i,j,sd+908+t)),win:!!I.tint||I.n==='동북섬 동쪽'},R=B.r*Math.max(B.ax,B.az)*1.25;
   if(!natClear(x,z,R+3.5,sd,5)||!natClear(x,z,R*.55,sd,5))continue;
   if(PORT_SAFE.some(q=>dist(q[0],q[1],x,z)<q[2]+R+3)||SUPS.some(q=>dist(q.x,q.z,x,z)<21+R)||dist(VIL.x,VIL.z,x,z)<48+R)continue;
   if(NAT.mesas.some(m=>dist(m.x,m.z,x,z)<(m.r*Math.max(m.ax,m.az)*1.25)+R+4))continue;
   NAT.mesas.push(B);break}}
 NAT.mg=new Map();for(const m of NAT.mesas){const R=m.r*Math.max(m.ax,m.az)*1.4+1;for(let a=Math.floor((m.x-R)/16);a<=Math.floor((m.x+R)/16);a++)for(let b=Math.floor((m.z-R)/16);b<=Math.floor((m.z+R)/16);b++){const k=b*100+a;if(!NAT.mg.has(k))NAT.mg.set(k,[]);NAT.mg.get(k).push(m)}}}
/* (x,z)에서 반지름 r이 바위 언덕에 닿는지 — 걷기·총알·설치가 모두 이걸 봐요 */
function mesaAt(x,z,r){const L=NAT.mg&&NAT.mg.get(Math.floor(z/16)*100+Math.floor(x/16));if(!L)return null;for(const m of L)if(natGap(m,x,z)<(r||0))return m;return null}

function natPut(t,x,z,sd,gk,sc){const cx=(x/CELL)|0,cz=(z/CELL)|0,k=cz*CN+cx;if(objs.has(k))return null;const T=OBJT[t],o={t,x,z,hp:T.hp,re:0,sc:sc||lerp(T.s[0],T.s[1],hash(cx,cz,sd+11)),rot:hash(cx,cz,sd+12)*6.28,sh:0,gk:gk||T.g};
 const sp=['t_oak','t_maple','t_gold'].indexOf(o.gk);if(sp>=0){o.gk=sp?'t_fall':'t_leaf';o.sp=sp}objs.set(k,o);return o}
/* 나무 사이로 늘 사람이 지나갈 틈(2.15m)이 남게 */
function natRoom(x,z,d){const cx=(x/CELL)|0,cz=(z/CELL)|0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const o=objs.get((cz+j)*CN+cx+i);if(o&&dist(o.x,o.z,x,z)<(o.t===3?Math.max(d,OBJT[3].r+1.35+(d>2?0:-.4)):d))return false}return true}

genObjects=function(sd){objs=new Map();NAT.patches=[];natMesas(sd);
 const C=NAT.cell,n=Math.ceil(WS/C);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const h=(q)=>hash(i,j,sd+920+q),x=(i+.18+.64*h(1))*C,z=(j+.18+.64*h(2))*C;if(!objSpotOk(x,z,sd))continue;const I=islAt(x,z)||ISL[0];
  const wood=noise(x*.011+30,z*.011+12,sd+931),dens=wood>.6?1:wood>.44?.72:.42;if(h(3)>dens*Math.min(1.1,I.fo+.25))continue;
  let R=lerp(3,wood>.6?6.8:5,h(4));while(R>2.6&&!natClear(x,z,R+.6,sd,3.6))R-=.7;if(R<=2.6)continue;
  if(NAT.mesas.some(m=>natGap(m,x,z)<R+2.6))continue;
  const B={x,z,r:R,ax:lerp(.9,1.25,h(5)),az:lerp(.85,1.1,h(6)),s:h(7)*6.28},mix=h(8),grove=noise(x*.016+4,z*.016+9,sd+933);NAT.patches.push(B);
  /* 무리의 성격: 소나무·가문비 / 자작·잎나무 / 바위 많은 자리 */
  const kind=I.tint?(mix<.75?'pine':'rock'):grove>.63?'birch':mix<.16?'rock':mix<.3?'leaf':'pine',nT=Math.max(2,Math.round(R*R*(kind==='rock'?.06:.15))),nS=Math.round(R*(.6+.6*h(9))),nR=kind==='rock'?3+((R*.5)|0):1+(h(10)*2.2|0);
  const pick=(q,e)=>{const a=hash(i*31+q,j,sd+941)*6.283,r=Math.sqrt(hash(i*31+q,j,sd+942))*e;return[x+Math.cos(a)*natBlob(B,a)*r*B.ax,z+Math.sin(a)*natBlob(B,a)*r*B.az]};let got=0;
  for(let q=0;q<nT*6&&got<nT;q++){const[X,Z]=pick(q,.8);if(!natRoom(X,Z,2.15)||!objSpotOk(X,Z,sd))continue;const r2=hash(i*17+q,j*13,sd+943);
   if(kind==='birch')natPut(0,X,Z,sd,r2<.68?'t_birch':r2<.86?'t_oak':'tree_single_A');else if(kind==='leaf')natPut(1,X,Z,sd,r2<.4?'t_oak':r2<.58?'t_maple':r2<.68?'t_gold':'tree_single_B');else natPut(r2<.55?0:1,X,Z,sd);got++}
  got=0;for(let q=100;q<100+nR*5&&got<nR;q++){const[X,Z]=pick(q,.95);if(!natRoom(X,Z,2.6)||!objSpotOk(X,Z,sd))continue;natPut(3,X,Z,sd,hash(q,i+j,sd+944)<.45?'rockB':0);got++}
  got=0;for(let q=200;q<200+nS*5&&got<nS;q++){const[X,Z]=pick(q,1);if(!natRoom(X,Z,1.7)||!objSpotOk(X,Z,sd))continue;natPut(2,X,Z,sd);got++}}
 /* 빈 잔디: 아주 드물게 바위 하나·관목 하나(숨을 곳) */
 for(let j=0;j<WS/27;j++)for(let i=0;i<WS/27;i++){const x=(i+.1+.8*hash(i,j,sd+951))*27,z=(j+.1+.8*hash(i,j,sd+952))*27;if(hash(i,j,sd+953)>.4||!objSpotOk(x,z,sd)||mesaAt(x,z,3)||NAT.patches.some(B=>Math.abs(B.x-x)<14&&Math.abs(B.z-z)<14&&natGap(B,x,z)<2.5))continue;natPut(hash(i,j,sd+954)<.62?3:2,x,z,sd,0)}
 /* 언덕 발치 바위(부딪힘) */
 for(const m of NAT.mesas)for(let q=0;q<5;q++){const a=hash(m.x|0,q,sd+961)*6.283,rr=natBlob(m,a)+.9,x=m.x+Math.cos(a)*rr*m.ax,z=m.z+Math.sin(a)*rr*m.az;if(natRoom(x,z,2.8)&&objSpotOk(x,z,sd))natPut(3,x,z,sd,q%2?'rockB':0,3.6+hash(q,m.z|0,sd+962)*2)}
 const wins=[...PORT_SAFE.map(q=>[q[0],q[1],q[2]+6,12]),...SUPS.map(q=>[q.x,q.z,20,6]),...NAT.patches.map(B=>[B.x,B.z,Math.ceil(B.r*1.4)+2,4])];objPockets([],wins)};

/* ---------- 땅 위에 까는 것: 흙 자리 · 바위 언덕 ---------- */
const NATSOIL=new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
NATSOIL.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;float nh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}').replace('#include <alphamap_fragment>',`{vec2 q=vWP.xz*3.1,c=floor(q),f=fract(q)-.5-(vec2(nh(c),nh(c+7.))-.5)*.5;float s=step(.8,nh(c+3.))*(1.-smoothstep(.1,.15,length(f*vec2(1.,1.5))));diffuseColor.rgb*=1.+s*.45;}\n#include <alphamap_fragment>`)};
function natSoil(B,win){const N=34,P=[],C=[],put=(x,z,c,k)=>{P.push(x,hAt(x,z)+.035,z);C.push(c.r*k,c.g*k,c.b*k)},c1=new THREE.Color(NATC.soil).convertSRGBToLinear(),c2=new THREE.Color(NATC.soil2).convertSRGBToLinear();
 const at=(i,f)=>{const a=i/N*6.283,r=natBlob(B,a)*f+(f>.9?(hash(i,B.x|0,77)-.5)*.42:0);return[B.x+Math.cos(a)*r*B.ax,B.z+Math.sin(a)*r*B.az]},F=[0,.4,.78,1];
 for(let i=0;i<N;i++)for(let k=0;k<3;k++){const j=i+1,a=at(i,F[k]),b=at(j%N,F[k]),c=at(i,F[k+1]),d=at(j%N,F[k+1]),K=[1,1,.98,.9];
  put(a[0],a[1],k?c1:c2,K[k]);put(d[0],d[1],c1,K[k+1]);put(c[0],c[1],c1,K[k+1]);if(k){put(a[0],a[1],c1,K[k]);put(b[0],b[1],c1,K[k]);put(d[0],d[1],c1,K[k+1])}}
 return{P,C}}
/* 바위 언덕: 세로 결이 있는 절벽 + 살짝 넘쳐 나온 풀 덮개 */
function natMesaGeo(m){const N=56,wall=[],wc=[],top=[],tc=[],y0=()=>0,R=[0x8f7c78,0x7e6d6b,0xa18d86].map(h=>new THREE.Color(m.win?new THREE.Color(h).lerp(new THREE.Color(0x8f98aa),.55).getHex():h).convertSRGBToLinear()),lo=new THREE.Color(0x4d4148).convertSRGBToLinear();
 const base=hAt(m.x,m.z),Y=base+m.h;m.top=Y;
 const at=(i,out)=>{const a=i/N*6.283,r=natBlob(m,a)+out;return[m.x+Math.cos(a)*r*m.ax,m.z+Math.sin(a)*r*m.az]},jit=(i,q)=>(hash(i%N,q,(m.x|0)+71)-.5);
 const G=new THREE.Color(m.win?0xf3f7fb:0x74b545).convertSRGBToLinear(),G2=new THREE.Color(m.win?0xcfdcea:0x5f9f3c).convertSRGBToLinear();
 const tri=(A,Cc,a,b,c,ca,cb,cd)=>{A.push(...a,...b,...c);for(const q of[ca,cb,cd])Cc.push(q.r,q.g,q.b)};
 for(let i=0;i<N;i++){const j=(i+1)%N,L=[[.28,-.35],[.1,.42],[-.02,.86]].map(([o,f],q)=>{const f2=(k)=>{const p=at(k,o+jit(k,q)*.34);return[p[0],q?base+m.h*f:Math.min(base,hAt(p[0],p[1]))-.35,p[1]]};return[f2(i),f2(j)]});
  const s=R[(hash(i>>1,1,m.x|0)*3)|0];for(let q=0;q<2;q++){const[a,b]=L[q],[c,d]=L[q+1],k0=q?s:lo.clone().lerp(s,.35),k1=q?s.clone().multiplyScalar(1.1):s;tri(wall,wc,a,c,b,k0,k1,k0);tri(wall,wc,b,c,d,k0,k1,k1)}
  /* 풀 덮개: 위 면 + 둥근 처마 */
  const e0=at(i,.16+jit(i,5)*.2),e1=at(j,.16+jit(j,5)*.2),u0=at(i,-.35),u1=at(j,-.35),yb=k=>base+m.h*.8-.12+jit(k,6)*.34,ctr=[m.x,Y+.12,m.z],A=[u0[0],Y+.06,u0[1]],Bq=[u1[0],Y+.06,u1[1]],D=[e0[0],Y-.14,e0[1]],E=[e1[0],Y-.14,e1[1]],D2=[e0[0],yb(i),e0[1]],E2=[e1[0],yb(j),e1[1]];
  tri(top,tc,ctr,Bq,A,G,G,G);tri(top,tc,A,Bq,D,G,G,G);tri(top,tc,D,Bq,E,G,G,G);tri(top,tc,D,E,D2,G,G,G2);tri(top,tc,D2,E,E2,G2,G,G2)}
 const mk=(p,c,sm)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();if(sm)lkSmooth(g,sm);return g};
 return{wall:mk(wall,wc,26),top:mk(top,tc,48)}}
/* 언덕 위 나무(장식, 못 벰): 북쪽 뒤가 너무 가려지지 않게 앞쪽·가운데에 */
function natMesaTrees(m,add){const w=m.win?'_w':'',n=2+((m.r*m.ax*.42)|0),L=[];
 for(let q=0;q<n*7&&L.length<n;q++){const a=hash(q,m.x|0,81)*6.283,f=Math.sqrt(hash(q,m.z|0,82))*.74,x=m.x+Math.cos(a)*natBlob(m,a)*f*m.ax,z=m.z+Math.sin(a)*natBlob(m,a)*f*m.az;if(z<m.z-m.r*m.az*.3||L.some(p=>dist(p[0],p[1],x,z)<2.2))continue;L.push([x,z]);const r=hash(q,m.x|0,83);
  add((r<.42?'tree_single_B':r<.6?'tree_single_A':r<.86?'trees_A_small':'rockB')+w,x,m.top+.02,z,r<.42?4.4:r<.6?4.6:r<.86?1.8:4.2,r*40)}}
{const _br=buildRegions;buildRegions=function(){const r=_br.apply(this,arguments);
  const soil=new Map(),ri=(x,z)=>clamp((z/REG)|0,0,RN-1)*RN+clamp((x/REG)|0,0,RN-1),inst=new Map(),D=new THREE.Object3D();
  for(const B of NAT.patches){const k=ri(B.x,B.z),g=natSoil(B);let s=soil.get(k);if(!s)soil.set(k,s={P:[],C:[]});for(const v of g.P)s.P.push(v);for(const v of g.C)s.C.push(v)}
  soil.forEach((s,k)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(s.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(s.C,3));const n=new Float32Array(s.P.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(n,3));const m=new THREE.Mesh(g,NATSOIL);m.receiveShadow=true;m.frustumCulled=false;regions[k].g.add(m)});
  for(const m of NAT.mesas){const k=ri(m.x,m.z),g=natMesaGeo(m),a=mesh(g.wall,MATT),b=new THREE.Mesh(g.top,TERR);b.castShadow=b.receiveShadow=true;a.frustumCulled=b.frustumCulled=false;regions[k].g.add(a);regions[k].g.add(b);
   natMesaTrees(m,(key,x,y,z,s,rot)=>{if(!GEO[key]&&key.endsWith('_w')&&typeof wntGeo==='function')GEO[key]=wntGeo(GEO[key.slice(0,-2)]);if(!GEO[key])return;const kk=k+'|'+key;if(!inst.has(kk))inst.set(kk,[]);inst.get(kk).push([x,y,z,s,rot])})}
  inst.forEach((L,kk)=>{const[k,key]=kk.split('|'),im=new THREE.InstancedMesh(GEO[key],MAT,L.length);L.forEach((q,i)=>{D.position.set(q[0],q[1],q[2]);D.scale.setScalar(q[3]);D.rotation.set(0,q[4],0);D.updateMatrix();im.setMatrixAt(i,D.matrix);im.setColorAt(i,C1.setRGB(1,1,1))});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;regions[+k].g.add(im)});
  natShore();return r}}

/* 잔디·흙 위 작은 꾸밈(dress.js가 자리마다 물어봐요): 잔디는 비우고 꽃은 모아서, 흙 자리엔 둥근 덤불·버섯·고사리 */
function natPatchAt(x,z){const k=Math.floor(z/20)*60+Math.floor(x/20);if(!NAT.pg){NAT.pg=new Map();for(const B of NAT.patches)for(let a=Math.floor((B.x-11)/20);a<=Math.floor((B.x+11)/20);a++)for(let b=Math.floor((B.z-11)/20);b<=Math.floor((B.z+11)/20);b++){const q=b*60+a;if(!NAT.pg.has(q))NAT.pg.set(q,[]);NAT.pg.get(q).push(B)}}
 let m=9;for(const B of NAT.pg.get(k)||[])m=Math.min(m,natGap(B,x,z));return m}
function natDress(x,z,k,k2,k3){const g=natPatchAt(x,z);
 if(g<-.5)return k<.3?'bushy':k<.42?'fern':k<.5?'mush':k<.6?'rk'+((k2*4)|0):k<.64?'stump':k<.67?'log':k<.74?'peb':null;
 if(g<.7)return k<.34?'tuft':k<.44?'rk'+((k2*4)|0):k<.52?'bushy':k<.6?'peb':null;
 const f=noise(x*.13+7,z*.13+3,SEED+9);if(f>.7)return k<.5?'flw'+((noise(x*.03,z*.03,8)*5.9)|0):k<.66?'tuftL':null;
 return k<.13?'tuft':k<.16?'peb':k<.172?'rk'+((k2*4)|0):null}

/* ---------- 땅 셰이더: 모래선은 매끈하게, 잔디는 짧은 붓자국 ---------- */
const NATG={sand:0xf0d68e,sand2:0xdcbd72};
TERR.onBeforeCompile=sh=>{const V=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};sh.uniforms.tH={value:hTex};
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vWP;uniform sampler2D tH;float th(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}float tn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(th(i),th(i+vec2(1,0)),f.x),mix(th(i+vec2(0,1)),th(i+vec2(1,1)),f.x),f.y);}
 float dash(vec2 w,float k,float thr){vec2 q=w*k,ci=floor(q),f=fract(q),o=vec2(th(ci+3.7),th(ci+11.1))*.5+.25;float an=-.6+(th(ci+5.3)-.5)*.9;vec2 p=f-o;p=vec2(p.x*cos(an)-p.y*sin(an),p.x*sin(an)+p.y*cos(an));return(1.-smoothstep(.12,.17,abs(p.x)))*(1.-smoothstep(.028,.055,abs(p.y)))*step(thr,th(ci+23.9));}
 float hS(vec2 w){vec2 u=w/${WS}.,e=vec2(1.6/${WS}.,0.);return(texture2D(tH,u).r*2.+texture2D(tH,u+e).r+texture2D(tH,u-e).r+texture2D(tH,u+e.yx).r+texture2D(tH,u-e.yx).r)/6.*8.-4.;}`).replace('#include <alphamap_fragment>',`{vec3 c=diffuseColor.rgb;vec2 w=vWP.xz;float n1=tn(w*.27)*.6+tn(w*.8+7.3)*.4,h=min(hS(w),vWP.y+.6);
  float gr=smoothstep(-.01,.13,c.g-max(c.r,c.b)),snow=smoothstep(.3,.55,c.b);
  c=mix(c,c*vec3(.36,.76,.86),gr);c=mix(c,c*vec3(1.14,1.03,.66),(1.-gr)*smoothstep(.03,.2,c.r-c.b)*.85);c*=.95+.09*n1;
  c=mix(c,c*vec3(1.55,1.28,1.05),dash(w,2.1,.45)*gr*.75);c=mix(c,c*vec3(.72,.8,.8),dash(w+31.7,1.9,.55)*max(gr,snow*.7)*.6);
  float s=smoothstep(.79,.75,h+(tn(w*.55)-.5)*.16);vec3 sc=mix(mix(${V(NATG.sand)},${V(NATG.sand2)},smoothstep(.45,.75,tn(w*.35+4.))*.55),${V(0xd3dde2)},snow);sc=mix(sc,sc*.8,dash(w+9.,1.7,.62)*.6);
  float ed=smoothstep(.87,.79,h+(tn(w*.55)-.5)*.16)*(1.-s);c=mix(c,c*.8,ed*gr);c=mix(c,sc,s*step(-.35,vWP.y));
  c=mix(c*vec3(.72,.76,.78),c,smoothstep(.02,.3,vWP.y));diffuseColor.rgb=c;}
 #include <alphamap_fragment>`)};

/* ---------- 물가: 반쯤 잠긴 바위 + 물속에 비친 옅은 바위 그림자 ---------- */
function natShore(){if(NAT.rocks.length)return;const L=[],sd=WORLD_SEED;
 for(let j=0;j<WS/11;j++)for(let i=0;i<WS/11;i++){if(hash(i,j,sd+971)>.34)continue;const x=(i+hash(i,j,sd+972))*11,z=(j+hash(i,j,sd+973))*11,h=hAt(x,z);if(h>-.35||h<-1.9)continue;
  if(PORT_SAFE.some(q=>dist(q[0],q[1],x,z)<q[2]+3)||FSP.some(f=>dist(f.x,f.z,x,z)<5)||riverD(x,z)<2||structs.some(s=>Math.abs(s.x-x)<6&&Math.abs(s.z-z)<6))continue;const n=1+(hash(i,j,sd+974)*3|0);
  for(let q=0;q<n;q++){const a=hash(i*5+q,j,sd+975)*6.283,rr=q?1.2+hash(i,j*3+q,sd+976)*1.6:0,s=lerp(2.2,5.4,hash(i+q,j,sd+977))*(q?.7:1);L.push([x+Math.cos(a)*rr,z+Math.sin(a)*rr,s,a,hash(q,i*j,sd+978)<.45])}}
 NAT.rocks=L;if(!L.length)return;const D=new THREE.Object3D(),ch=new Map();
 for(const q of L){const k=((q[1]/100)|0)*10+((q[0]/100)|0);if(!ch.has(k))ch.set(k,[]);ch.get(k).push(q)}
 const HM=new THREE.MeshBasicMaterial({color:new THREE.Color(0x7fa6ea).convertSRGBToLinear(),transparent:true,opacity:.34,depthWrite:false}),HG=new THREE.CircleGeometry(1,14);HG.rotateX(-Math.PI/2);
 NAT.shore=[];ch.forEach((A,k)=>{const im=new THREE.InstancedMesh(GEO.rock_single_E,MAT,A.length),hm=new THREE.InstancedMesh(HG,HM,A.length);A.forEach((q,i)=>{const s=q[2];D.rotation.set(0,q[3],0);D.position.set(q[0],q[4]?-.12-s*.03:-s*.12-.05,q[1]);D.scale.setScalar(s);D.updateMatrix();im.setMatrixAt(i,D.matrix);im.setColorAt(i,C1.setRGB(1,1,1));
   D.position.y=.012;D.scale.set(s*.34,1,s*.29);D.updateMatrix();hm.setMatrixAt(i,D.matrix)});im.castShadow=im.receiveShadow=true;im.frustumCulled=hm.frustumCulled=false;hm.renderOrder=3;scene.add(im);scene.add(hm);NAT.shore.push({k,x:(k%10+.5)*100,z:((k/10|0)+.5)*100,im,hm})})}
{const _cr=cullRegions;cullRegions=function(x,z){_cr.apply(this,arguments);if(NAT.shore)for(const s of NAT.shore){const v=Math.abs(s.x-x)<130&&Math.abs(s.z-z)<130;s.im.visible=s.hm.visible=v}}}
/* 물 셰이더: 물가선(가는 흰 줄 + 조금 떨어진 점선)과 파란색 */
{const _bt=buildTerrain;buildTerrain=function(){const r=_bt.apply(this,arguments);const M=water.material;let f=M.fragmentShader;
  const i=f.indexOf('float f1='),j=f.indexOf('float a=mix(.7,.95');if(i<0||j<0){console.error('nature: 물 셰이더 자리를 못 찾음');return r}
  f=f.slice(0,i)+`vec2 e=vec2(1.2/${WS}.,0.);vec2 gd=vec2(texture2D(tH,uv+e.xy).r-texture2D(tH,uv-e.xy).r,texture2D(tH,uv+e.yx).r-texture2D(tH,uv-e.yx).r)*8./2.4;float sd=d/max(.12,length(gd));
   float wob=(vn(vP.xz*.8+uT*.12)-.5)*.34;float l1=smoothstep(.2,.1,abs(sd-.12+wob*.4));float dash=smoothstep(.46,.52,vn(vP.xz*.62+vec2(uT*.05,3.)));float l2=smoothstep(.085,.045,abs(sd-1.15-wob))*dash;
   float foam=clamp((l1*.95+l2*.85)*step(sd,3.),0.,1.);c+=step(.978,vn(vP.xz*2.1+vec2(uT*.3,-uT*.2)))*smoothstep(.6,1.6,d)*.34;c=mix(c,vec3(.95,.98,1.),foam);`+f.slice(j);
  M.fragmentShader=f;M.uniforms.cS.value.setHex(0x4f80dc).convertSRGBToLinear();M.uniforms.cD.value.setHex(0x2a4fae).convertSRGBToLinear();M.needsUpdate=true;return r}}


