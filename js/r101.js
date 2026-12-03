'use strict';
/* ===== 101차(디자인 — 기획자 12-03 18:46: '또 그냥 없앨만한게 뭐가있을까 좀 간단히가보자' → 고른 것 모두 없앰) =====
   ① 섬·장소: 거북섬·갈매기섬(땅은 core.js ISLE_OFF — 그 자리는 깊은 바다), 그 바다 물고기 3종(농어·오징어·넙치)과 '공작새 섬 바다' 구역,
      섬이 없어져 던질 땅이 없어진 낚시 포인트, 난파선(배·암초·잔해·설치 금지 원·지도 점·걷는 갑판).
   ② 쓸모없는 것: 고래, 보석 5종(광물에서 안 나옴), 고기잡이 그물·스프링클러·배터리. 표적 허수아비는 그대로(기획자: '허수아비 빼고').
   ③ 복잡한 것: 총 부착물 4종·강화원석(고급 작업대 [🔧 부착물] 탭·효과·레이저), 페인트 8색·도색 작업대(칠한 색도 원래대로).
      고급 작업대는 부착물 말고 하는 일이 없어서 그냥 작업대로 합쳤어요(지어 둔 것·키트도 작업대로).
   ④ 장식·가구 → 10종: 일반의자·소파·원형 테이블·네모 나무 테이블·나무 상자·네모 카페트·원형 카페트·벽난로·스탠드 조명·큰 화분.
      나머지(덤불 장식·타원형 카페트·둥근 나무 의자·둥근 나무 테이블·정원 의자·눈사람·트리·긴/계단 상자·액자 8·82차 장식 18·
      꽃병·벤치의자·정원화덕·난로)는 없앴어요. 지어 둔 것은 재료를 돌려줘요(dropRemoved). */

const R101={gone:{},bld:{},fishOut:[]};
const r101Gone=id=>{const it=ITEMS[id];if(!it)return;R101.gone[id]=it.n;REMOVED.n[id]=it.n;delete ITEMS[id]};
/* 설치물 없앰: 지어 둔 것은 재료로 돌려받고(REMOVED.c), 키트·짓기 목록·관리자 배치 목록에서 빠져요 */
const r101Bld=t=>{const b=BUILDS[t];if(!b)return;const c={};for(const k in (b.c||{}))if(ITEMS[k])c[k]=b.c[k];REMOVED.c[t]=c;REMOVED.n[t]=b.n;R101.bld[t]=b.n;
 if(b.kit)r101Gone(b.kit);r101Gone('kit_'+t);delete BUILDS[t]};

/* ---------- ① 거북섬·갈매기섬 바다 · 난파선 ---------- */
for(const id of['f_bass','f_squid','f_halibut']){r101Gone(id);const f=typeof FISHD!=='undefined'&&FISHD[id];if(f)f.old=1;const i=FISH_LIST.findIndex(q=>q.id===id);if(i>=0)FISH_LIST.splice(i,1)}
delete FISH_ZONES.P;{const i=FISH_ZK.indexOf('P');if(i>=0)FISH_ZK.splice(i,1)}
/* 섬이 없어져 던질 땅이 없어진 낚시 포인트(옛 섬 가운데 100m 안, 둘레 9.5m 안에 마른 땅 없음)는 빼요 — 자리를 다 맞춘 뒤(FSP)에서 */
const R101_ISL=[[487.8,894.2],[475,124]];
{const _fi=fishSpotsInit;fishSpotsInit=function(){const had=FSP.length;const r=_fi.apply(this,arguments);if(had||!FSP.length)return r;
  const landNear=(x,z)=>{for(let q=0;q<=9.5;q+=.5){const n=q?Math.max(12,Math.round(Math.PI*2*q/.6)):1;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;if(hAt(x+Math.cos(a)*q,z+Math.sin(a)*q)>.35)return true}}return false};
  for(let i=FSP.length-1;i>=0;i--){const s=FSP[i];if(s.zone==='P')s.zone='B';if(R101_ISL.some(c=>dist(s.x,s.z,c[0],c[1])<100)&&!landNear(s.x,s.z)){R101.fishOut.push([s.x,s.z,s.lb]);FSP.splice(i,1)}}
  return r}}
/* 난파선 */
if(typeof wr89Build!=='undefined')wr89Build=function(){};
if(typeof PRF!=='undefined')delete PRF.wr89;
if(typeof PLACES!=='undefined')for(let i=PLACES.length-1;i>=0;i--)if(PLACES[i].k==='wreck')PLACES.splice(i,1);
{const _bn=buildNoBuild;buildNoBuild=function(){_bn.apply(this,arguments);for(let i=NOB.length-1;i>=0;i--)if(NOB[i].k==='wr89')NOB.splice(i,1)}}

/* ---------- ② 고래 · 보석 · 그물·스프링클러·배터리 ---------- */
if(typeof whTick!=='undefined')whTick=function(){if(typeof WH!=='undefined'&&WH.m){scene.remove(WH.m);WH.m=null}};
if(typeof GEM82!=='undefined'){GEM82.p=0;for(const id of GEM82.ids)r101Gone(id)}
for(const t of['fnet','sprinkler','battery'])r101Bld(t);

/* ---------- ③ 총 부착물·강화원석 · 페인트·도색 작업대 · 고급 작업대 → 작업대 ---------- */
for(const id of Object.keys(ITEMS))if(/^att_/.test(id))r101Gone(id);
if(typeof LZ96!=='undefined'&&LZ96)LZ96.visible=false;
{const _rp=renderPanel;renderPanel=function(){if(panel==='att96'||panel==='paint96'){closePanel();return}const r=_rp.apply(this,arguments);
  try{if(panel==='bench'){const t=$('ptabs'),q=t&&t.querySelector('[data-t96="att"]');if(q)q.remove()}}catch(e){}return r}}
if(typeof PAINTS!=='undefined'){for(const p of PAINTS)r101Gone('paint_'+p[0]);PAINTS.length=0}
r101Bld('paintbench');
/* 고급 작업대: 지어 둔 것은 작업대로(dropRemoved 감싸기), 키트는 작업대 키트로 */
MERGED.kit_bench2='kit_bench';REMOVED.n.kit_bench2=ITEMS.kit_bench2?ITEMS.kit_bench2.n:'고급 작업대';delete ITEMS.kit_bench2;delete BUILDS.bench2;
if(typeof CG!=='undefined')CG.adv=0;

/* ---------- ④ 장식·가구 → 10종 ---------- */
const R101_KEEP=['chair','sofa','table_round','table_wsq','crate_sq','rug_rect','rug_round','fireplace','lamp_floor','plant_big'];
const R101_DECO=[
 'vase','seat_bench','oven_garden','stove',                                        /* 25·92차 */
 'deco_bush','rug_oval','stool_wood','table_wround','chair_garden','snowman','xmas_tree','crate_rect','crate_stair',   /* 62차 */
 ...(typeof DCF!=='undefined'?DCF.map(d=>d[0]):[]),                                /* 63차 액자 8 */
 ...(typeof D82!=='undefined'?D82.map(d=>d[0]).filter(id=>!R101_KEEP.includes(id)):[])];   /* 82차 장식 18 */
for(const t of R101_DECO)r101Bld(t);
if(typeof DCF!=='undefined')DCF.length=0;                 /* 액자 그림(캐릭터·모델 찍기)을 더는 안 그려요 */
if(typeof FRM!=='undefined'&&FRM.rugs)delete FRM.rugs.rug_oval;

/* ---------- 남은 목록 정리 ---------- */
if(typeof NPC94!=='undefined')for(const k in NPC94)if(Array.isArray(NPC94[k]))NPC94[k]=NPC94[k].filter(r=>ITEMS[Array.isArray(r)?r[0]:r]);
for(const L of[typeof basicVendStock!=='undefined'?basicVendStock:null,typeof PV79!=='undefined'?PV79.items:null])if(Array.isArray(L))for(let i=L.length-1;i>=0;i--){const k=Array.isArray(L[i])?L[i][0]:L[i];if(!ITEMS[k])L.splice(i,1)}
if(typeof SHOP!=='undefined'&&Array.isArray(SHOP.sell))SHOP.sell=SHOP.sell.filter(k=>ITEMS[k]);
for(let i=RECIPES.length-1;i>=0;i--){const r=RECIPES[i];if(!ITEMS[r.id]||Object.keys(r.c||{}).some(k=>!ITEMS[k]))RECIPES.splice(i,1)}
/* 설명·도움말 */
for(const k of['bench']){const b=BUILDS[k];if(b&&typeof b.d==='string')b.d=b.d.replace(/\s*\[🔧 부착물\][^.]*\./,'')}
if(typeof help99==='function'){const _h=help99;help99=function(){return _h.apply(this,arguments).map(s=>s.replace('모닥불·난로 옆','모닥불·벽난로 옆'))}}

/* ---------- 예전 저장 ---------- */
{const _dr=dropRemoved;dropRemoved=function(){try{if(S){if(Array.isArray(S.built))for(const b of S.built)if(b&&b.t==='bench2')b.t='bench';S.att96={};S.pc96={};
   if(S.caught)for(const id of['f_bass','f_squid','f_halibut'])delete S.caught[id];if(S.best)for(const id of['f_bass','f_squid','f_halibut'])delete S.best[id]}}catch(e){console.warn('101차 정리',e)}
  const got=_dr.apply(this,arguments);try{if(S&&S.eq)for(const k in S.eq)if(S.eq[k]&&!ITEMS[S.eq[k]])S.eq[k]=null}catch(e){}return got}}
/* 예전 저장에서 거북섬·갈매기섬·난파선 위에 서 있었으면(이제 바다) 첫 장면에 항구 앞으로 */
{const _up=updPlayer;updPlayer=function(dt){if(R101.ck!==S&&mode==='play'&&S){R101.ck=S;try{if(!INT.on&&hAt(P.x,P.z)<.3&&[...R101_ISL,[874,776]].some(c=>dist(P.x,P.z,c[0],c[1])<70)){const p=portSpawn();P.x=p.x;P.z=p.z;P.a.set(P.x,P.z,P.rot||0)}}catch(e){console.warn('101차 자리',e)}}return _up.apply(this,arguments)}}
