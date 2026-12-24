'use strict';
/* ===== 90차(디자인, 기획자 11-29 10:29): 동굴 안을 단순하게 · 동굴 안 확대·축소를 밖과 같게 =====
   기획자: '동굴 내부에 자잘한 구조물들 다 없애자, 광물들만 좀 배치하고, 크기는 좋거든 좀 더 단순하게',
           '입구에서 시작해서 세 가지 길로 나눠지고(왼쪽 서브·오른쪽 서브·앞), 앞으로 가면 작은 동굴, 한 번 더 가면 더 커진 공간(메인)',
           '동굴 안에 들어갔을 때 좀 많이 축소가 되는 경향이 있거든, 밖이랑 똑같이 확대·축소 적용 가능하게'.
   mine74.js(74·75차 지하 광산)의 땅 만들기(m74field·m74terrain·mineFloorAt·mineOpen)는 그대로 쓰고, 방·갱도 목록만 새로 바꿔요.
   - 방(M74.halls): 0·1 입구 방(보스가 못 오는 곳 = 86차 m86Forb 그대로), 2 왼쪽 서브, 3 오른쪽 서브, 4 작은 동굴, 5~7 메인(큰 방 + 양쪽 자락).
   - 갱도: 입구 → 입구 방, 입구 방 → 왼쪽·오른쪽 서브, 입구 방 → 작은 동굴 → 메인. 호수·웅덩이 없음.
   - 소품(권양탑·광차·레일·천막·등·버섯·수정·바위 더미 등) 모두 없앰. 광물(79차 MO79)만 방 안에 더 많이, 방마다 보물 상자(79차 그대로) 넷.
   - 빛: 소품 불빛이 없어져서 동굴 안을 조금 밝게, 방마다 은은한 색 빛을 바닥·벽에 구워요(보이는 등은 없음). 입구는 바깥 빛.
   - 카메라: 밖(world.js updCamera)과 같은 거리·각도라 두 손가락 확대·축소도 밖과 똑같이(예전엔 30·zoomK로 더 멀었어요). */
{const K=M74;
 K.halls=[[0,98,24,14,0,0],[0,85,13,8,0,0],
  [-82,92,30,21,.1,1],[82,92,30,21,-.1,2],
  [0,36,21,15,0,3],
  [0,-52,62,40,0,4],[-46,-70,30,22,.35,4],[48,-64,28,22,-.3,4]];
 K.tun=[{w:4.2,p:[[0,134],[0,106]],th:0},
  {w:4.2,p:[[-20,98],[-36,97],[-54,94]],th:1},{w:4.2,p:[[20,98],[36,97],[54,94]],th:2},
  {w:4.4,p:[[0,80],[-3,64],[0,50]],th:3},{w:4.8,p:[[0,22],[5,8],[0,-10]],th:4}];
 K.lakes=[];
 K.I0=-80;K.I1=80;K.J0=-72;K.J1=94;K.nI=K.I1-K.I0+1;K.nJ=K.J1-K.J0+1;K.W=null;
 for(const h of K.halls){h.c=Math.cos(h[4]);h.s=Math.sin(h[4])}
 /* 테마 색(바닥·바위): 0 입구 흙길, 1 왼쪽 서브 푸른 잿빛, 2 오른쪽 서브 이끼 낀 잿빛, 3 작은 동굴 모래빛, 4 메인 따뜻한 흙 (5~9는 안 씀) */
 K.thF=[0xb3874f,0x7a8494,0x7a9160,0xc09a62,0xb88c55,0xb88c55,0xb88c55,0xb88c55,0xb88c55,0xb88c55];
 K.thR=[0x8a8a94,0x7a8290,0x7c877a,0x908a86,0x8c8a92,0x8c8a92,0x8c8a92,0x8c8a92,0x8c8a92,0x8c8a92]}
/* 방마다 은은한 빛(구워 넣기만, 등은 없음): [x,z,높이,반지름,색,세기] */
const CV90_LIGHT=[[0,131,1.5,13,0xfff0d0,1.1],[0,100,3,20,0xfff0d8,.3],
 [-82,92,4,30,0x9cc8ff,.3],[82,92,4,30,0xb4ecb0,.3],[0,36,3.5,22,0xffd8a0,.36],
 [0,-50,5,44,0xffd8a8,.34],[-46,-70,4,30,0xffc890,.3],[48,-64,4,30,0xffc890,.3]];
const CV90={built:0,tris:0};
function caveRoom90(){
 if(INT.gr.cave)return;const t0=performance.now();m74sample();M74.solids.clear();M74.lights.length=0;M74.LG=null;M74.rails.length=0;M74.shaft=null;for(const k in M74.anim)M74.anim[k].length=0;
 const C=INT.gr.cave=new THREE.Group();C.position.set(MINE.ox,0,MINE.oz);C.visible=false;INT.g.add(C);
 for(const L of CV90_LIGHT)m74light(L[0],L[1],L[2],L[3],L[4],L[5]);
 const day=glow(0xfff6e0,9,.3);day.position.set(0,1.2,131.5);C.add(day);   /* 입구 바깥 빛 */
 m74terrain(C);cv90Floor(C);CV90.tris=M74.tris;M74.built=CV90.built=performance.now()-t0}
/* 바닥 얼룩: 소품이 없어진 넓은 바닥이 밋밋하지 않게 — 큰 젖은 얼룩(어둡게)·마른 흙(밝게)·잔 자갈 빛을 꼭짓점 색에 */
function cv90Floor(C){let n=0;for(const o of C.children){if(!o.isMesh||!o.geometry.attributes.aEm)continue;const P=o.geometry.attributes.position,Cc=o.geometry.attributes.color;let fl=true;for(let i=0;i<P.count;i+=7)if(P.getY(i)>.05){fl=false;break}if(!fl)continue;
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),a=noise(x*.045,z*.045,9001),b=noise(x*.12+5,z*.12,9003),d=noise(x*.5,z*.5,9005);
   let k=.9*(1-.16*sm(.52,.78,a))*(1+.07*sm(.45,.8,b))*(.97+.06*d);Cc.setXYZ(i,Cc.getX(i)*k,Cc.getY(i)*k*(1-.02*sm(.52,.78,a)),Cc.getZ(i)*k*(1+.03*sm(.52,.78,a)))}Cc.needsUpdate=true;n++}CV90.floorTiles=n}
caveRoom74=caveRoom90;
/* cave79.js가 감싼 caveRoom(처음이면 광산 만들고 광물·상자)을 맨 바깥에서 새 동굴로 */
{const _cr=caveRoom;caveRoom=function(){if(!INT.gr.cave){caveRoom90();try{mo79Build()}catch(e){console.error('90차 동굴 광물·상자',e)}return}return _cr.apply(this,arguments)}}
/* 보물 상자 방 = 왼쪽 서브 · 오른쪽 서브 · 작은 동굴 · 메인 */
MO79_ROOMS.length=0;MO79_ROOMS.push([2],[3],[4],[5,6,7]);
/* 광물: 방 안(입구 방·갱도 빼고)에만, 벽 가까이 조금 더 많이. 바위 20 · 석탄 20 · 철 20 · 구리 10 · 티타늄 10 · 은 14 · 금 6 (79차 그대로) */
const CV90_ORE={step:3,p:.12,pw:.09,cap:180,gap:4.2};
function cv90InRoom(x,z){for(let k=2;k<M74.halls.length;k++)if(m74hall(x,z,M74.halls[k])>2)return true;return false}
mo79Build=function(){const C=INT.gr.cave;if(!C||!M74.W)return;const taken=[];MO79.list.length=0;MO79.chests.length=0;
 MO79_ROOMS.forEach((g,k)=>{const h=M74.halls[g[0]],q=mo79Spot(h[0],h[1],1.9,3.2,taken,6,Math.min(h[2],h[3])*.8);if(!q){console.warn('동굴 보물 상자 자리 없음',k);return}taken.push(q);MO79.chests.push({k,lx:q[0],lz:q[1],room:g[0]})});
 const O=CV90_ORE,c=O.step;let n=0;
 for(let x=M74.I0*M74.c;x<=M74.I1*M74.c&&n<O.cap;x+=c)for(let z=M74.J0*M74.c;z<=M74.J1*M74.c&&n<O.cap;z+=c){const px=x+(hash(x|0,z|0,7903)-.5)*2,pz=z+(hash(x|0,z|0,7905)-.5)*2;
  if(!cv90InRoom(px,pz))continue;const w=m74wAt(px,pz),p=O.p+(w<6?O.pw:0);if(hash((x+200)|0,(z+200)|0,7901)>p)continue;
  if(!mineOpen(px,pz,1.6)||taken.some(q=>Math.hypot(q[0]-px,q[1]-pz)<O.gap))continue;
  taken.push([px,pz]);const t=mo79Pick(hash(px*3|0,pz*3|0,7907)),b=hash(px*5|0,pz*7|0,7909)<.3?'b':'e',base=b==='b'?'rockB':'rock_single_E',gk=t==='rock'?base:'mo79_'+t+'_'+b;
  if(!GEO[gk]){const g=ore79Geo(t,base,1);if(!g)continue;GEO[gk]=g}
  const T=OBJT[3],o={t:3,x:0,z:0,y:INT.y,hp:T.hp,re:0,sc:lerp(T.s[0],T.s[1],hash(px*9|0,pz*9|0,7911))*.92,rot:hash(px|0,pz*2|0,7913)*6.28,sh:0,gk,cave:1,lx:px,lz:pz,key:'m79:'+n};if(t!=='rock')o.ore=t;
  [o.x,o.z]=mo79W(px,pz);o.sol=[px,pz,1.0];o.sol0=1.0;m74solid(px,pz,0);{const L=M74.solids.get(Math.floor(px/8)+','+Math.floor(pz/8));L[L.length-1]=o.sol}
  MO79.list.push(o);n++}
 const cnt={};for(const o of MO79.list){o.ii=cnt[o.gk]=cnt[o.gk]||0;cnt[o.gk]++}
 for(const k in cnt){const im=new THREE.InstancedMesh(GEO[k],MAT,cnt[k]);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;for(let i=0;i<cnt[k];i++){C1.setRGB(1,1,1);im.setColorAt(i,C1)}C.add(im);MO79.im[k]=im}
 for(const o of MO79.list){const k=hash(o.lx*7|0,o.lz*7|0,3),b=.86+k*.24;C1.setRGB(b,b,b*.98);MO79.im[o.gk].setColorAt(o.ii,C1);refreshObj(o)}for(const k in MO79.im)MO79.im[k].instanceColor.needsUpdate=true;
 MO79.built=1;mo79Ensure()};
/* 빛: 소품 불빛이 없어져서 조금 밝게 */
{const _il=intLight;intLight=function(dk){_il(dk);if(INT.kind==='cave'&&INT.on){hemi.intensity=.55;sun.intensity=.56;INT.L.distance=12;INT.L.intensity=.5}}}
/* 카메라: 밖과 같은 거리·각도(두 손가락 확대·축소 범위도 밖과 같아요) */
{const _ic=intCam;intCam=function(ct){if(INT.kind!=='cave')return _ic(ct);const pr=innerWidth<innerHeight?1.45:1;
 cam.position.set(ct.x,ct.y+18.6*zoomK*pr*CAMK,ct.z+16.2*zoomK*pr*CAMK);cam.lookAt(ct.x,ct.y+1,ct.z-1)}}
/* 미니 동굴게: 9마리 중 셋은 서브 동굴 둘에(보스 길 격자는 입구 둘레로 서브와 끊겨 있어서 저절로는 안 가요) */
if(typeof m86CaveIn==='function'){const _ci=m86CaveIn;m86CaveIn=function(){const r=_ci.apply(this,arguments);try{const C=M86.cave,W=(lx,lz)=>[lx+INT.x+MINE.ox,lz+INT.z+MINE.oz];
  C.mini.slice(0,3).forEach((e,i)=>{const h=M74.halls[i===1?3:2];for(let k=0;k<60;k++){const lx=h[0]+rand(-h[2],h[2])*.6,lz=h[1]+rand(-h[3],h[3])*.6;if(!mineOpen(lx,lz,.45))continue;const[x,z]=W(lx,lz);e.x=x;e.z=z;if(e.a&&e.a.root)e.a.root.position.set(x,groundY(x,z),z);break}})}catch(e){console.error('90차 미니 동굴게',e)}return r}}
