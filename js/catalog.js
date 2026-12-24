'use strict';
/* ===== 아이템 목록 한 곳 (111차, 기획자 12-24: '자판기에서 아이템을 사서 내 집을 구축하는 거', '효과 있는 거나 만들자', '도끼·전기톱도 없애') =====
   게임에 있는 아이템·설치물·값·파는 곳·상자 내용은 모두 여기서 정해요. 목록에 없는 것은 정의가 다른 파일에 있어도 지워요.
   값(p)은 동전. 낚시로 1분에 200~250동전쯤 벌어요. 재활용 통은 값의 20%로 사요(core.js ECON). */
const CAT={
 /* 항구 일반 자판기: [아이템, 묶음, 값] — 언제나 살 수 있어요 */
 shop:[['kit_stash',1,300],['kit_fence',5,150],['kit_gwood',1,120],['kit_wall',5,400],['kit_gate',1,300],['kit_fire',1,80],
  ['kit_gen',1,1200],['fuel',1,120],['turret_auto',1,3500],
  ['kit_field',1,500],...CROPS.map(c=>['seed_'+c.id,9,c.sp*9]),   /* 씨앗은 밭 하나(3×3)만큼씩 */
  ['pistol',1,900],['crossbow',1,1200],['ammoS',30,240],['arrow',10,150],['grenade',1,350],['drink_mild',1,150],
  ['rod',1,100],['rod2',1,1200],['bait_shrimp',1,60],['bait_worm',1,60]],
 /* 들판 랜덤 자판기: 좋은 것만, 하나씩만 [아이템, 값, 나올 무게] */
 rare:[['rifle',2600,10],['shotgun',3000,10],['smg',4000,8],['burst',3800,7],['ar',4500,6],['sniper',5500,5],
  ['land_home',3000,8],['land_farm',5000,6],['land_fort',6000,5],   /* 땅문서: 여기와 보급 상자에서만 가끔 */
  ['bag_travel',2200,7],['bag_mil',5000,3],['hat_combat',2000,6],['hat_plunder',2400,5],['hat_fisher',3000,5],['shoes_light',2000,6],['shoes_mil',2200,5],
  ['rod3',3500,6],['rod_lucky',3000,4],['drink_strong',300,8]],
 /* 보급 상자: [아이템, 적게, 많이, 무게] */
 box:[['ammoS',15,35,20],['arrow',5,12,8],['kit_fence',2,5,14],['kit_wall',2,4,12],['kit_gwood',1,1,6],['kit_gate',1,1,5],['fuel',1,2,12],['grenade',1,2,10],['drink_mild',1,2,12],['drink_strong',1,1,5],
  ['bait_shrimp',1,3,7],['bait_worm',1,3,7],['kit_fire',1,1,3],['kit_stash',1,1,3],['kit_gen',1,1,3],['pistol',1,1,5],['crossbow',1,1,4],['shotgun',1,1,1.5],['rifle',1,1,1.5],['land_home',1,1,1]],
 boxCoin:[80,260],spCoin:[600,1600],
 spGun:[['rifle',10],['shotgun',10],['smg',9],['burst',8],['ar',7],['sniper',5]],
 spMore:[['turret_auto',1,1,7],['land_home',1,1,4],['land_farm',1,1,3],['land_fort',1,1,3],['bag_travel',1,1,6],['bag_mil',1,1,2],['hat_combat',1,1,5],['hat_plunder',1,1,4],['hat_fisher',1,1,3],
  ['shoes_light',1,1,5],['shoes_mil',1,1,4],['rod3',1,1,4],['rod_lucky',1,1,3],['grenade',2,4,9],['kit_wall',5,10,9],['fuel',2,4,7],['drink_strong',1,3,7]],
 build:['phouse','pfarm','pfort','field','stash','fence','gate_wood','wall','gate','fire','gen','turret']};

{const P0={};for(const [k,n,p] of CAT.shop)P0[k]=Math.round(p/n);for(const [k,p] of CAT.rare)P0[k]=p;
 const D={land_home:'놓으면 내 집과 내 땅이 생겨요. 한 사람에 하나만! 유지비가 하루 600으로 가장 싸요',land_farm:'놓으면 내 땅 전체가 밭이에요. 작물이 2배 빨리 자라요. 한 사람에 하나만! 유지비 하루 900',land_fort:'내 땅의 포탑 체력과 공격력이 1.2배예요. 한 사람에 하나만! 유지비 하루 900',
  kit_field:'3×3칸 밭. 씨앗을 심으면 1.5배 빨리 자라요. 한 사람에 4개까지',kit_stash:'쓰러져도 물건이 안전해요. 집 안에 두어야 문이 지켜 줘요. 상자끼리 모두 이어져 있어요',
  kit_fence:'값싼 나무 벽',kit_gwood:'나무 울타리에 다는 문. 나만 열고 닫아요',kit_wall:'튼튼한 돌 벽',kit_gate:'돌 울타리에 다는 문. 나만 열고 닫아요',kit_fire:'옆에서 쉬면 에너지가 빨리 차요. 밤도 밝혀요',
  kit_gen:'기름을 넣으면 전력 40을 만들어요. 내 집 구역 안, 밖에 놓아요',fuel:'발전기에 넣어요. 1통이면 10시간',turret_auto:'내 집 구역에 들어온 사람을 쏴요. 전력 30이 필요해요',
  ammoS:'모든 총에 쓰는 탄알',arrow:'석궁에 쓰는 화살',rod:'물고기 그림자가 도는 곳에 던져요',grenade:'끌어서 던져요. 사람도 벽도 크게 다쳐요'};
 for(const k in P0)if(ITEMS[k])ITEMS[k].p=P0[k];for(const k in D)if(ITEMS[k])ITEMS[k].d=D[k];
 const keep=new Set(['coin',...Object.keys(P0),...CAT.box.map(q=>q[0]),...CAT.spMore.map(q=>q[0]),...FISH_LIST.map(f=>f.id),...CROPS.map(c=>'crop_'+c.id)]);
 for(const k of Object.keys(ITEMS))if(!keep.has(k))delete ITEMS[k];
 for(const k of Object.keys(BUILDS))if(!CAT.build.includes(k))delete BUILDS[k];
 for(const k of Object.keys(WEAP))if(k!=='fist'&&!ITEMS[k])delete WEAP[k];
 for(const k in ITEMS)if(ITEMS[k].d)ITEMS[k].d=ITEMS[k].d.replace(/\s*\([^()]*(임시|특수 보급|필요|예정)[^()]*\)/g,'').trim();
 for(const k in BUILDS){const b=BUILDS[k],kit=b.kit;b.c=kit?{[kit]:1}:{};const it=ITEMS[b.kit];if(it&&it.d)b.d=it.d}
 BUILDS.stash.inok=1;
 PV79.items=CAT.shop}

/* ---------- 뽑기 ---------- */
const catPick=(L,w=1)=>{let t=0;for(const q of L)t+=q[w];let r=Math.random()*t;for(const q of L){r-=q[w];if(r<=0)return q}return L[0]};
const catN=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
lootGen=function(s){const o={},sp=sdef(s).loot===4,add=(k,n)=>{if(ITEMS[k])o[k]=ITEMS[k].one?1:(o[k]||0)+n},L=sp?CAT.spMore.slice():CAT.box.slice();
 o.coin=catN(...(sp?CAT.spCoin:CAT.boxCoin));
 if(sp){add(catPick(CAT.spGun)[0],1);add('ammoS',catN(40,80))}
 for(let i=sp?catN(2,3):catN(1,3);i>0&&L.length;i--){const q=catPick(L,3);L.splice(L.indexOf(q),1);add(q[0],catN(q[1],q[2]))}return o};

/* ---------- 일반 자판기: 고른 물건 순서대로 ---------- */
{const G={kit_stash:'🧱 내 땅 꾸리기',kit_gen:'⚡ 전기와 포탑',kit_field:'🌱 농사',pistol:'🔫 무기',rod:'🎣 낚시'};
pv79Html=function(){return pv79List().map(q=>{const it=ITEMS[q.k],has=it.one&&invN(q.k),ok=!has&&S.coins>=q.pr;
  return(G[q.k]?`<div class="sec">${G[q.k]}</div>`:'')+`<div class="row">${invIcon(q.k)}<div class="tx">${it.n}${q.n>1?' ×'+q.n:''}<small>${it.d||''}</small></div><button class="btn" data-a="pv79buy" data-k="${q.k}" ${ok?'':'disabled'}>${has?'보유 중':q.pr+' 동전'}</button></div>`}).join('')}}
