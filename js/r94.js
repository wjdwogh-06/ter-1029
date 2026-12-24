/* 94차(디자인 — 기획자 요청으로 규칙 일, 11-29 15:29)
   ① 특수 보급지는 셋만: 투기장(보급지 6, 본섬 457·704 — 옛 큰 보급 기지 자리) 상자 2 · 설원 창고(보급지 3, 동북섬 683·175) 상자 2 · 겨울 분지(SPSUP) 상자 3
   ② 보급 아이템 표: 특수 = 정해 준 목록만(같은 확률, 상자 하나에 1~4가지) / 일반 = 그 밖 전부(상자 하나에 1~6가지, 새 아이템도 저절로)
   ③ 군장(가방 +20칸, 25% 느려짐)
   ④ 낚시: 새 포인트 41곳 · 구역 테마(겨울·공작새 섬·가을) · 새 물고기 · 던지면 1~3분 뒤 떼가 사라지고 2~3분 뒤 다시(행운의 낚싯대는 안 사라지게)
   ⑤ 가게: 들어가려면 그 도감 다 채우기 · 상인이 파는 것 · 파란 자판기(5가지 사들임) · 초록 자판기(비싸게 사들임) · 어부·사냥꾼·농부 모자
   ⑥ 몹: 자연스럽게 쓰러지고 사라짐 · 다 쓰러진 뒤 전리품 1~2개(몹마다 하나씩, 뇌조는 깃털 + 뇌조고기) · 동전 없음 */
const r94R=(a,b)=>a+Math.random()*(b-a),r94I=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const r94Put=(k,p,sm=40)=>{const g=mg(p);lkSmooth(g,sm);g.computeBoundingSphere();GEO[k]=g;return g};

/* ================= 아이템 ================= */
Object.assign(ITEMS,{
 bag_mil:{n:'군장',ic:'lk_bag_mil',ty:'res',eq:'bag',one:1,p:6000,d:'가방 칸에 끼면 인벤토리가 20칸 늘어나요(20 → 40칸). 대신 25% 느려져요 (특수 보급)'},
 hat_fisher:{n:'어부 모자',ic:'lk_hat_fisher',ty:'res',eq:'hat',one:1,p:3500,d:'물고기를 낚을 때 40% 확률로 한 번에 3마리 (가방이 꽉 차면 발밑에 떨어져요) — 낚시 가게 상인'}});

/* ================= ① 특수 보급지 ================= */
if(typeof NOB_N!=='undefined')NOB_N.sx94='특수 보급지';
if(typeof PLACES!=='undefined'){for(const i of[6]){const q=SUPPLY_SITES[i];if(q)PLACES.push({k:'sx94_'+i,n:'컨테이너 야적장',x:q[0],z:q[1],c:'#ff7a3d'})}}
{const _bn=buildNoBuild;buildNoBuild=function(){_bn.apply(this,arguments);for(const n of NOB){if(n.k!=='sup')continue;for(const i of[6]){const q=SUPPLY_SITES[i];if(q&&Math.abs(q[0]-n.x)<.6&&Math.abs(q[1]-n.z)<.6)n.k='sx94'}}}}
/* ================= ③ 군장 ================= */
if(typeof DC_BAG!=='undefined')DC_BAG.add.bag_mil=20;
{const _bs=bufSpeed;bufSpeed=function(){const v=_bs.apply(this,arguments);return (typeof eqGet==='function'&&S&&S.eq&&eqGet('bag')==='bag_mil'&&invN('bag_mil')>0)?Math.max(.1,v-.25):v}}
{const _s=eqSet;eqSet=function(slot,id){if(slot==='bag'&&typeof DC_BAG!=='undefined'){const cur=eqGet('bag'),nb=DC_BAG.base+((id&&DC_BAG.add[id])||0);if(cur&&cur!==id&&bagList().length>nb){toast(`🎒 ${ITEMS[id]?ITEMS[id].n:'가방'}으로 바꾸면 ${nb}칸이 돼요 — 먼저 ${bagList().length-nb}칸을 비워요`);sfx(240,.06,'square',.03);return}}return _s.apply(this,arguments)}}

/* ================= ④ 낚시 ================= */
/* 새 물고기 둘. 모두 본섬 바닷가에서 낚여요: 일반 넷 · 희귀 둘 · 전설 개복치 */
for(const f of[{id:'f_achar',n:'북극곤들매기',g:1,k:'trout',str:3,p:260,food:30,cm:[35,70],back:0x51604c,belly:0xe5683a,len:.9,h:.27,w2:.17},
 {id:'f_mola',n:'개복치',g:3,k:'mola',str:5,p:1800,food:70,cm:[150,300],back:0x8f9aa3,belly:0xdde3e6,len:1.25,h:1.1,w2:.28}]){FISH.push(f);FISHD[f.id]=f;ITEMS[f.id]={n:f.n,ic:f.id,ty:'fish',food:f.food,p:f.p,d:''}}
FISH_ZONES.B.t=[['f_trout',26],['f_anch',26],['f_herring',26],['f_flying',14],['f_achar',6.5],['f_mola',1.5]];FISH_ZONES.B.e='🏝';FISH_ZONES.B.n='바닷가';delete FISH_ZONES.A;FISH_ZK.length=0;FISH_ZK.push('B');
FISH_LIST.length=0;for(const q of FISH_ZONES.B.t)FISH_LIST.push(FISHD[q[0]]);for(const f of FISH)if(!FISH_LIST.includes(f))f.old=1;FISH_LIST.sort((a,b)=>(a.g-b.g)||(a.p-b.p));
for(const f of FISH_LIST){const it=ITEMS[f.id];it.food=f.food;it.d=`[${FGRADE[f.g][0]}] 먹으면 에너지 +${(f.food/10).toFixed(1).replace('.0','')}칸`}
/* 낚싯대를 던진 순간 1~3분 뒤 사라짐이 정해지고, 사라지면 2~3분 뒤 같은 자리에 다시 생겨요. 행운의 낚싯대로 던지면 안 정해져요 */
const FD94={die:[60,180],back:[120,180],hid:[],t:0};
function fd94Save(){S.fd94={d:{},h:{}};for(const s of FSP)if(s.dieAt)S.fd94.d[s.lb]=s.dieAt;for(const q of FD94.hid)S.fd94.h[q.s.lb]=q.back}
function fd94Load(){const o=S.fd94;if(!o)return;const now=Date.now();for(const s of[...FSP]){if(o.h&&o.h[s.lb]>now){fd94Hide(s,o.h[s.lb])}else if(o.d&&o.d[s.lb])s.dieAt=o.d[s.lb]}}
function fd94Hide(s,back){const i=FSP.indexOf(s);if(i<0)return;FSP.splice(i,1);FD94.hid.push({s,back:back||Date.now()+r94R(FD94.back[0],FD94.back[1])*1000});delete s.dieAt;
 if(typeof fishing!=='undefined'&&fishing&&fishing.spot===s){endFish('🐟 물고기 떼가 떠났어요');}fd94Save()}
function fd94Tick(dt){if(FD94.ld!==S&&FSP.length){FD94.ld=S;for(const q of FD94.hid)FSP.push(q.s);FD94.hid.length=0;for(const q of FSP)delete q.dieAt;fd94Load()}FD94.t-=dt;if(FD94.t>0)return;FD94.t=.5;const now=Date.now();
 for(const s of[...FSP])if(s.dieAt&&now>=s.dieAt){const nr=typeof P!=='undefined'&&P&&dist(P.x,P.z,s.x,s.z)<30;fd94Hide(s);if(nr){try{ripple(s.x,s.z,1.2)}catch(e){}}}
 for(let i=FD94.hid.length-1;i>=0;i--){const q=FD94.hid[i];if(now<q.back)continue;FD94.hid.splice(i,1);FSP.push(q.s);if(typeof P!=='undefined'&&P&&dist(P.x,P.z,q.s.x,q.s.z)<30){try{ripple(q.s.x,q.s.z,1.4);splash(q.s.x,q.s.z,6)}catch(e){}}fd94Save()}}
{const _c=castAt;castAt=function(x,z,sp){_c.apply(this,arguments);if(typeof fishing!=='undefined'&&fishing&&fishing.spot){const s=fishing.spot;if(curId()!=='rod_lucky'&&!s.dieAt){s.dieAt=Date.now()+r94R(FD94.die[0],FD94.die[1])*1000;fd94Save()}}}}
/* 어부 모자: 40% 확률로 같은 물고기 2마리 더(가방이 꽉 차면 give가 발밑에 내려놔요) */
{const _cf=catchFish;catchFish=function(fi){const r=_cf.apply(this,arguments);try{if(fi&&hatOn()==='hat_fisher'&&Math.random()<.4){give(fi.id,2);S.caught[fi.id]=(S.caught[fi.id]||0)+2;ftext(P.x,P.y+2.6,P.z,'🎣 어부 모자! ×3','#ffe08a');sfx(880,.08,'sine',.05)}}catch(e){}return r}}
/* 새 물고기 모양 */
{const _fk=fishGeoK;fishGeoK=function(f,cooked){const K=f.k;if(K!=='mola')return _fk.apply(this,arguments);
  const ck=(c,t)=>cooked?new THREE.Color(c).lerp(new THREE.Color(t),.72).getHex():c,back=ck(f.back,0x9a5a2c),belly=ck(f.belly,0xd08a45),fin=cooked?0x6b3d1e:new THREE.Color(f.back).multiplyScalar(.75).getHex(),L=f.len,H=f.h,Wd=f.w2,p=[],S2=(a=16,b=12)=>new THREE.SphereGeometry(.5,a,b);
  const eye=(x,y,z,r)=>{for(const s of[1,-1])p.push(pt(ico(r,1),0xf4f4f0,[s*x,y,z]),pt(ico(r*.6,1),0x15171b,[s*(x+r*.45),y,z+r*.1]))};
  {p.push(pt(S2(),back,[0,0,0],0,[Wd,H,L]),pt(S2(),belly,[0,-H*.12,.02],0,[Wd*.92,H*.75,L*.9]));
   p.push(pt(cone(.18,H*.7,4),fin,[0,H*.62,-L*.22],[-.25,0,0],[.25,1,1]),pt(cone(.18,H*.7,4),fin,[0,-H*.62,-L*.22],[Math.PI+.25,0,0],[.25,1,1]),pt(box(Wd*.5,H*.62,.14),fin,[0,0,-L*.47]),pt(cone(.06,.2,4),fin,[Wd*.5,0,L*.12],[0,0,-Math.PI/2],[.2,1,1]),pt(cone(.06,.2,4),fin,[-Wd*.5,0,L*.12],[0,0,Math.PI/2],[.2,1,1]));
   p.push(pt(cyl(.05,.05,.06,10),cooked?0x5a3a20:0x3a3f44,[0,-H*.02,L*.5],[Math.PI/2,0,0]));eye(Wd*.36,H*.12,L*.32,.06)}
  return mg(p)}}

/* 모자 셋 */
if(typeof HATFX!=='undefined')Object.assign(HATFX,{hat_fisher:{fish3:.4}});

{const _ue=updEnv;updEnv=function(dt){const r=_ue.apply(this,arguments);if(mode==='play'){try{fd94Tick(dt||0)}catch(e){console.error('94 낚시',e)}}return r}}

/* ================= 그림(모자 셋·군장·전리품) ================= */
{const _lb=lkBuildGeo;lkBuildGeo=function(){const r=_lb.apply(this,arguments);try{r94Models()}catch(e){console.error('94 그림',e)}return r}}
function r94Models(){const PI=Math.PI;
 /* 어부 모자: 노란 비옷 모자(앞은 짧고 뒤로 넓게 처진 챙) + 턱끈 */
 {const Y=0xf2c230,Y2=0xd9a91f,p=[pt(new THREE.SphereGeometry(.47,22,10,0,PI*2,0,PI/2),Y,[0,.1,0],0,[1,.8,1.04])];
  const brim=new THREE.CylinderGeometry(.74,.8,.05,30,1,true);const P=brim.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),a=Math.atan2(x,z),bk=.5-.5*Math.cos(a);P.setY(i,P.getY(i)-bk*.18);const s=.78+.18*bk;P.setX(i,x*s);P.setZ(i,z*s)}brim.computeVertexNormals();
  p.push(pt(brim,Y2,[0,.12,-.02]),pt(cyl(.62,.66,.04,30),Y,[0,.11,-.02],0,[1,1,1]),pt(new THREE.TorusGeometry(.47,.035,6,26),Y2,[0,.12,0],[PI/2,0,0]));
  for(const s of[-1,1])p.push(pt(cyl(.016,.016,.5,5),0x6b4a2a,[s*.43,-.12,.06],[0,0,s*.25]));p.push(pt(cyl(.016,.016,.5,5),0x6b4a2a,[0,-.36,.18],[0,0,PI/2]));
  r94Put('lk_hat_fisher',p,48)}
 /* 군장: 국방색 큰 배낭 + 위 침낭 + 옆 주머니 + 끈 */
 {const G=0x5d6b3c,G2=0x4a5530,BR=0x6b4a2a,p=[pt(lkRb(.62,.82,.42,.12,.06),G,[0,.5,0]),pt(lkRb(.66,.18,.44,.06,.04),G2,[0,.86,.01]),pt(lkRb(.5,.36,.14,.06,.04),G2,[0,.42,.25])];
  for(const s of[-1,1])p.push(pt(lkRb(.14,.34,.3,.05,.03),G2,[s*.37,.38,0]),pt(lkRb(.05,.72,.04,.02,.01),BR,[s*.18,.5,-.23]));
  p.push(pt(cyl(.14,.14,.72,16),0x8d8a5e,[0,1.02,-.02],[0,0,PI/2]),pt(cyl(.15,.15,.05,16),BR,[-.2,1.02,-.02],[0,0,PI/2]),pt(cyl(.15,.15,.05,16),BR,[.2,1.02,-.02],[0,0,PI/2]),pt(lkRb(.16,.08,.05,.02,.01),0xd9c48a,[0,.48,.33]));
  r94Put('lk_bag_mil',p,40)}}
