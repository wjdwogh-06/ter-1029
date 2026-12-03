'use strict';
/* ===== 105차(규칙 — 기획자 12-03 23:11) =====
   '광물류도 돌 제외 전부 일단은 없애 보자, 울타리랑 울타리 문도 시멘트류 없애 버려, 최대한 심플하게 정리해 보자'
   ① 광물: 석탄·철·구리·은·금·티타늄 광석과 주괴 12종을 없앴어요(예전 저장은 가방·상자에서 정리). 겨울 섬·동굴의 광물 바위는 모두
      그냥 바위(캐면 돌)로. 광석을 녹이던 제련기도 할 일이 없어서 없앴어요(지어 둔 것은 재료로 돌려받아요).
   ② 콘크리트 울타리·콘크리트 울타리 문 없앰(지어 둔 것은 재료로 돌려받아요).
   ③ 광물이 들어가던 재료·제작법은 돌로: 모터보트 키트(철 광석 → 돌), 스탠드 조명(구리·철 → 돌), 수류탄 = 돌 2·기름 1,
      자동 포탑 = 포탑 키트·반자동 소총·돌 3. */

const R105={gone:{},bld:{}};
const R105_ORE=['coal','ore_iron','copper','ore_ti','ore_silver','ore_gold','bar_iron','bar_copper','bar_ti','bar_silver','bar_gold','bar_coal'];
const r105Gone=id=>{const it=ITEMS[id];if(!it)return;R105.gone[id]=it.n;REMOVED.n[id]=it.n;delete ITEMS[id]};
/* 재료 묶음에서 광물을 같은 개수의 돌로 */
const r105Fix=c=>{if(!c)return c;let st=0;for(const k of R105_ORE)if(c[k]){st+=c[k];delete c[k]}if(st)c.stone=(c.stone||0)+st;return c};

/* ---------- ① 광물 바위 → 그냥 바위 ---------- */
if(typeof ORE79!=='undefined')for(const k in ORE79)if(k!=='rock')ORE79[k].w=0;
if(typeof MO79!=='undefined')MO79.W={rock:100};

/* ---------- 재료 정리(설치물·업그레이드·돌려받기 표) ---------- */
for(const b in BUILDS){const d=BUILDS[b];r105Fix(d.c);if(d.upg)r105Fix(d.upg.c);if(Array.isArray(d.upgs))for(const u of d.upgs)r105Fix(u.c)}
for(const t in REMOVED.c)r105Fix(REMOVED.c[t]);

/* ---------- ①② 제련기 · 콘크리트 울타리·문 ---------- */
for(const t of['smelter','fence_conc','gate_conc']){const b=BUILDS[t];if(!b)continue;const c={};for(const k in (b.c||{}))if(ITEMS[k]&&!R105_ORE.includes(k))c[k]=b.c[k];
 REMOVED.c[t]=c;REMOVED.n[t]=b.n;R105.bld[t]=b.n;if(b.kit)r105Gone(b.kit);delete BUILDS[t]}
for(const k of['kit_smelter','kit_fconc','kit_gconc'])r105Gone(k);
for(const id of R105_ORE)r105Gone(id);
if(typeof SM95!=='undefined')SM95.ore={};

/* ---------- ③ 제작법 ---------- */
for(const r of RECIPES){if(r.pat)continue;
 if(r.id==='grenade')r.c={stone:2,fuel:1};
 else if(r.id==='turret_auto')r.c={kit_turret:1,rifle:1,stone:3};
 else r105Fix(r.c)}
for(let i=RECIPES.length-1;i>=0;i--){const r=RECIPES[i];if(!ITEMS[r.id]||Object.keys(r.c||{}).some(k=>!ITEMS[k]))RECIPES.splice(i,1)}
{const seen={};for(const r of RECIPES){if(r.pat)continue;const k=crKey(r.c);if(seen[k])console.error('105차 제작법 재료가 같아요:',seen[k],r.id);seen[k]=r.id}}
for(const L of[typeof basicVendStock!=='undefined'?basicVendStock:null,typeof PV79!=='undefined'?PV79.items:null])if(Array.isArray(L))for(let i=L.length-1;i>=0;i--){const k=Array.isArray(L[i])?L[i][0]:L[i];if(!ITEMS[k])L.splice(i,1)}
if(typeof NPC94!=='undefined')for(const k in NPC94)if(Array.isArray(NPC94[k]))NPC94[k]=NPC94[k].filter(r=>ITEMS[Array.isArray(r)?r[0]:r]);

/* ---------- 설명 글 ---------- */
{const fix=s=>typeof s!=='string'?s:s.replace(/바위·광물/g,'바위').replace(/광물·바위/g,'바위').replace(/광석·?/g,'').replace(/·?광물/g,'');
 if(ITEMS.kit_turret)ITEMS.kit_turret.d='자동 포탑 부품이 든 상자. 작업대에서 반자동 소총·돌 3과 합쳐 자동 포탑을 만들어요';
 for(const id of['pick_adv','pick_elec'])if(ITEMS[id])ITEMS[id].d=fix(ITEMS[id].d);}

/* 도움말: 104차에 등대·등대 앞바다가 없어졌고, 동굴엔 이제 바위만 */
if(typeof help99==='function'){const _h=help99;help99=function(){return _h.apply(this,arguments).map(s=>s
  .replace('등대 앞바다에선 영웅·전설이 나와요','동북섬 겨울 바다엔 전설 개복치가 나와요')
  .replace('바다 위 등대에 불을 켜면 등대끼리 빠르게 오갈 수 있어요. 가운데 바위섬 동굴엔 광물이 있어요','가운데 바위섬엔 동굴이 있어요. 배를 타면 다른 항구로 빨리 가요'))}}

/* ---------- 예전 저장 ---------- */
{const _dr=dropRemoved;dropRemoved=function(){try{if(S)S.sm95={}}catch(e){}return _dr.apply(this,arguments)}}

/* ===== 105차 렉 줄이기(기획자: '뭔가 렉이 좀 걸리고') — 보이는 모습은 그대로 =====
   재 보니(tools/prof105.py) 리트리버·오리너구리 캐릭터 하나가 한 장면에 피부 입힌 삼각형 약 11만 개를 그려요
   (몸 + 털 껍질 + 건물 뒤 실루엣 + 그림자 — 탐험가의 약 10배, 맵 전체와 비슷). 실루엣(한 가지 색)과 그림자(흐린 그림자)는
   털 껍질용 낮은 해상도 몸으로 그려도 똑같아 보여서 그걸로 바꿔요 → 캐릭터 그리기 약 40% 줄어요.
   화면 위 알약(동전·탄알·물)은 0.15초마다 그림을 새로 만들고 지우던 것을, 바뀔 때만 바꿔요. */
const LAG105={dog:0,hud:0};
{const _da=dogApply;dogApply=function(a,v){const r=_da.apply(this,arguments);try{lag105Dog(a,v)}catch(e){console.error('105차 캐릭터',e)}return r}}
function lag105Skip(r,sc,c,g){g.userData.dc105=g.drawRange.count;g.drawRange.count=0}
function lag105Back(r,sc,c,g){g.drawRange.count=g.userData.dc105==null?Infinity:g.userData.dc105}
function lag105Dog(a,v){const d=a&&a.dog;if(!d||d.l105)return;const G=DOG.GS[v];if(!G)return;d.l105=1;
 const low=new Map();for(const p of G.parts)if(p.sg&&(p.skin||p.pv))low.set(p.g,p);
 if(!LAG105.mS)LAG105.mS=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,skinning:true});
 if(!LAG105.mM)LAG105.mM=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
 const L=[],band=new Set(G.parts.filter(p=>p.skin&&!p.sg).map(p=>p.g));a.root.traverse(o=>{if(o.isMesh&&o.userData)L.push(o)});
 for(const o of L){if(o.material===XRAY&&band.has(o.geometry)){o.visible=false;continue}   /* 반다나 실루엣은 몸 실루엣에 가려져 안 보여요 */
  const p=low.get(o.geometry);if(!p)continue;
  if(o.material===XRAY||o.material===DOG.XR){o.geometry=p.sg;LAG105.dog++;continue}          /* 건물 뒤 실루엣 */
  if(o.castShadow&&o.userData.dog){o.castShadow=false;let s;                                    /* 그림자만 내는 보이지 않는 몸 */
   if(o.isSkinnedMesh){s=new THREE.SkinnedMesh(p.sg,LAG105.mS);s.bind(o.skeleton,o.bindMatrix)}else s=new THREE.Mesh(p.sg,LAG105.mM);
   s.position.copy(o.position);s.quaternion.copy(o.quaternion);s.scale.copy(o.scale);s.castShadow=true;s.frustumCulled=false;s.userData.dog=1;s.userData.l105=1;
   s.onBeforeRender=lag105Skip;s.onAfterRender=lag105Back;   /* 보통 그리기에서는 건너뛰고 그림자 그리기에서만(그림자 쪽은 onBeforeRender를 부르지 않아요) */
   o.parent.add(s);d.add.push(s);LAG105.dog++}}}
/* 화면 위 알약: hud()가 쓰는 동안만 #pills·#quest 대신 보이지 않는 칸에 쓰고, 끝난 뒤 달라졌을 때만 옮겨요 */
{const T=document.createElement('template'),box={},real={},gid=document.getElementById.bind(document);
 for(const k of['pills','quest'])box[k]=T.content.appendChild(document.createElement('div'));
 const _h=hud;hud=function(){const dE=document.getElementById;let ok=false;
  try{for(const k in box){real[k]=gid(k);if(real[k])box[k].innerHTML=real[k].innerHTML}
   document.getElementById=id=>box[id]&&real[id]?box[id]:gid(id);ok=true;return _h.apply(this,arguments)}
  finally{document.getElementById=dE;if(ok)for(const k in box){const r=real[k];if(r&&r.innerHTML!==box[k].innerHTML){r.innerHTML=box[k].innerHTML;LAG105.hud++}}}}}
