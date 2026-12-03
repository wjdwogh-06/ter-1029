'use strict';
/* ===== 104차(규칙 — 기획자 12-03 22:33) =====
   '동북섬이랑 메인섬, 그리고 가운데 동굴이랑 동굴 근처 섬을 제외 모든 섬을 다 제거하고, 섬 삭제한 곳 주변에 낚시 포인트도 삭제합시다.
    몬스터들 몹도 그냥 아예 삭제하고, 우리는 낚시가 메인, 농사는 기초만 있고, PvP에 올인해 보자'
   남는 땅: 초승달 본섬 · 동북섬(+ 동북섬 동쪽 덧붙인 땅) · 가운데 동굴 바위섬 · 그 둘레 반달섬 + 반달 바위섬 5.
   ① 땅(core.js — 서버도 같은 땅): 까마귀섬·바람섬·바람섬 남쪽·해달섬·띠섬(ISLE_OFF), 등대 바위섬 다섯(LH_ISLE)과 등대 모두(LH_GONE),
      그 위 항구 둘(바람섬·까마귀섬, PORT_SITES·PORT_SAFE)·보급지 셋(0·1·16).
   ② 그 위 장소(여기): 낚시 가게(까마귀섬 낚시섬)·식물 가게(바람섬 식물섬)·해달섬 산장·동북섬 → 띠섬 → 해달섬 돌다리 — 안 만들어요.
   ③ 낚시: 던질 땅이 없어진 낚시 포인트는 빼요(등대 앞바다 전부 + 없앤 섬 둘레). 그래서 등대 앞바다(A)·가을 바다(F) 구역과
      그 물고기 8종(참치·해파리·황새치·망치상어 / 연어·고등어·붉은메기·황금송어)도 없앴어요 → 물고기 도감 7종(해안 4 + 겨울 3).
   ④ 몹은 100차에 이미 모두 없앴어요(이번엔 확인만 — tools/p104_check.py).
   ⑤ 예전 저장: 없앤 섬 위에 서 있었으면 항구 앞으로, 없앤 섬 위에 지어 둔 것은 키트(없으면 재료)로 돌려받아요. */

const R104={gone:{},fishOut:[],built:[],
 /* 없앤 땅 자리(가운데·반지름) — 예전 저장 정리용 */
 isl:[[168,150,90],[104,723,128],[103,846,124],[875,53,62],[845,88,52],[250,892,24],[86,274,24],[563,68,24],[928,527,24],[836,889,24]]};
const r104Gone=id=>{const it=ITEMS[id];if(!it)return;R104.gone[id]=it.n;REMOVED.n[id]=it.n;delete ITEMS[id]};
const r104OnGone=(x,z)=>R104.isl.some(c=>Math.hypot(x-c[0],z-c[1])<c[2])&&hAt(x,z)<.3;

/* ---------- ② 없앤 섬 위 장소 ---------- */
if(typeof plFishCamp!=='undefined')plFishCamp=function(){};          /* 까마귀섬: 낚시섬 철조망·문·낚시 가게 */
if(typeof plPlantIsle!=='undefined')plPlantIsle=function(){};        /* 바람섬: 식물섬 바위 언덕·문·식물 가게 */
if(typeof lg79Place!=='undefined')lg79Place=function(){};            /* 해달섬 산장 */
if(typeof sb73Build!=='undefined')sb73Build=function(){SB73.built=[]};   /* 동북섬 → 띠섬 → 해달섬 돌다리 */
if(typeof PLACES!=='undefined')for(let i=PLACES.length-1;i>=0;i--)if(['fish','pis','lodge'].includes(PLACES[i].k))PLACES.splice(i,1);
{const _bn=buildNoBuild;buildNoBuild=function(){_bn.apply(this,arguments);for(let i=NOB.length-1;i>=0;i--)if(['fish','pis','lodge79'].includes(NOB[i].k))NOB.splice(i,1)}}
/* 가게 상인 목록은 가게가 없어져서 비워요(자판기 줄 안 '빨간 자판기'는 항구 일반 자판기와 같은 목록이라 그대로) */
if(typeof NPC94!=='undefined')for(const k of['fish','plant'])NPC94[k]=[];

/* ---------- ③ 낚시 포인트 · 구역 · 물고기 ---------- */
FISH_PTS_A.length=0;                         /* 등대 앞바다 포인트는 모두 등대 바위섬 둘레라 다 없어져요 */
const R104_FISH=[...FISH_ZONES.A.t,...(FISH_ZONES.F?FISH_ZONES.F.t:[])].map(q=>q[0]).filter(id=>!Object.keys(FISH_ZONES).some(z=>z!=='A'&&z!=='F'&&FISH_ZONES[z].t.some(q=>q[0]===id)));
for(const id of R104_FISH){r104Gone(id);const f=typeof FISHD!=='undefined'&&FISHD[id];if(f)f.old=1;const i=FISH_LIST.findIndex(q=>q.id===id);if(i>=0)FISH_LIST.splice(i,1)}
delete FISH_ZONES.A;delete FISH_ZONES.F;for(const z of['A','F']){const i=FISH_ZK.indexOf(z);if(i>=0)FISH_ZK.splice(i,1)}
/* 섬이 없어져 던질 땅이 없어진 포인트(둘레 9.5m 안에 마른 땅 없음)는 빼요 — 자리를 다 맞춘 뒤(FSP)에서 */
{const _fi=fishSpotsInit;fishSpotsInit=function(){const had=FSP.length;const r=_fi.apply(this,arguments);if(had||!FSP.length)return r;
  const landNear=(x,z)=>{for(let q=0;q<=9.5;q+=.5){const n=q?Math.max(12,Math.round(Math.PI*2*q/.6)):1;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;if(hAt(x+Math.cos(a)*q,z+Math.sin(a)*q)>.35)return true}}return false};
  for(let i=FSP.length-1;i>=0;i--){const s=FSP[i];if(!FISH_ZONES[s.zone])s.zone='B';if(!landNear(s.x,s.z)){R104.fishOut.push([Math.round(s.x),Math.round(s.z),s.lb]);FSP.splice(i,1)}}
  return r}}

/* ---------- 가게·산장에서만 얻던 것 → 보급 상자 ----------
   고급 낚싯대·어부 모자·농부 모자는 일반 보급 상자에서, 랜덤 상자(무엇이든 나와요)는 특수 보급 상자에서 나와요 */
if(typeof R94NO!=='undefined')for(const k of['rod3','hat_fisher','hat_farmer'])R94NO.delete(k);
if(typeof r94SpecialIds!=='undefined'){const _sp=r94SpecialIds;r94SpecialIds=function(){const a=_sp.apply(this,arguments);if(ITEMS.rbox&&!a.includes('rbox'))a.push('rbox');return a}}

/* ---------- 남은 목록 정리(없앤 물고기) ---------- */
for(const L of[typeof basicVendStock!=='undefined'?basicVendStock:null,typeof PV79!=='undefined'?PV79.items:null])if(Array.isArray(L))for(let i=L.length-1;i>=0;i--){const k=Array.isArray(L[i])?L[i][0]:L[i];if(!ITEMS[k])L.splice(i,1)}
if(typeof SHOP!=='undefined'&&Array.isArray(SHOP.sell))SHOP.sell=SHOP.sell.filter(k=>ITEMS[k.id||k]);
for(let i=RECIPES.length-1;i>=0;i--){const r=RECIPES[i];if(!ITEMS[r.id]||Object.keys(r.c||{}).some(k=>!ITEMS[k]))RECIPES.splice(i,1)}

/* ---------- ⑤ 예전 저장 ---------- */
{const _dr=dropRemoved;dropRemoved=function(){let refund=0;
  try{if(S){
   if(S.caught)for(const id of R104_FISH)delete S.caught[id];if(S.best)for(const id of R104_FISH)delete S.best[id];
   /* 없앤 섬 위에 지어 둔 것(텐트·집 안 물건 s.in, 물 위에 띄우는 것은 빼고) → 키트, 없으면 재료 */
   if(Array.isArray(S.built))S.built=S.built.filter(b=>{const d=b&&BUILDS[b.t];if(!d||b.in||d.water||!r104OnGone(b.x,b.z))return true;
     const kit=[d.kit,'kit_'+b.t,b.t==='phouse'||b.t==='phouse2'?'kit_tent':null].find(k=>k&&ITEMS[k]);
     if(kit)give(kit,1);else for(const k in (d.c||{}))if(ITEMS[k])give(k,d.c[k]);
     R104.built.push(d.n||b.t);refund=1;return false});
   if(S.home&&r104OnGone(S.home.x,S.home.z))S.home={x:VIL.x,z:VIL.z}}}catch(e){console.warn('104차 정리',e)}
  const got=_dr.apply(this,arguments);
  if(refund){got.push('없앤 섬 위에 지어 둔 것('+[...new Set(R104.built)].join('·')+')');got.refund=1}
  return got}}
/* 예전 저장에서 없앤 섬 위에 서 있었으면(이제 바다) 첫 장면에 항구 앞으로 */
{const _up=updPlayer;updPlayer=function(dt){if(R104.ck!==S&&mode==='play'&&S){R104.ck=S;try{if(!INT.on&&r104OnGone(P.x,P.z)){const p=portSpawn();P.x=p.x;P.z=p.z;P.a.set(P.x,P.z,P.rot||0)}}catch(e){console.warn('104차 자리',e)}}return _up.apply(this,arguments)}}
