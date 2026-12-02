'use strict';
/* ===== 100차(디자인 — 기획자 12-02 22:04·22:05: '사냥 요리 아예 삭제하자 몬스터들 좀 삭제하고 사냥 상점 요리 상점 있는 섬 자체를 삭제시키자 그쪽 다리도', '아니 적용하라고') =====
   ① 몬스터·사냥 모두 없앰: 몹 7종(흰뇌조·큰뇌조·공작새·독두꺼비·파수꾼·거대 동굴게·미니 동굴게)·설원 사냥꾼이 안 생겨요.
      사냥 도감·몹 전리품·뇌조고기·사냥꾼 모자 없앰, 관리자 몹 버튼 숨김. 거대 동굴게가 주던 강화원석·버섯 밭 키트는 특수 보급 상자에서 나와요.
   ② 요리 모두 없앰: 굽기·구운 것·양념 구이·향신료(소금·후추·설탕) 없앰. 모닥불·벽난로·화덕·난로는 따뜻하게만(추위 막기·쉬기).
      날물고기는 바로 먹어요(예전에 구웠을 때만큼 에너지). 작물(감자·밀·토마토·양파·옥수수·카카오·버섯)도 바로 먹어요.
      예전 저장의 구운 생선·양념 구이는 날것으로 돌려줘요(MERGED).
   ③ 수달섬과 다리 없앰: 땅(core.js ISLE_OFF)·안전 구역(core.js)·사냥꾼 상점·철조망·문·나무 다리·설치 금지 원·지도 점·흙길.
      그 둘레에서 땅이 멀어져 낚을 수 없게 된 낚시 포인트는 뺐어요. */

const R100={gone:{},fishOut:[]};
const r100Gone=id=>{const it=ITEMS[id];if(!it)return;R100.gone[id]=it.n;REMOVED.n[id]=it.n;delete ITEMS[id]};
const r100N=f=>(f/10).toFixed(1).replace('.0','');

/* ---------- ① 몬스터·사냥 ---------- */
updSpawns=function(){};                                   /* 몹이 안 생겨요(옛 무작위·86차 몹·경계병 모두) */
if(typeof snowSlots!=='undefined')snowSlots.length=0;    /* 동북섬 설원 사냥꾼도 */
for(const k of Object.keys(ENEMY))delete ENEMY[k];
{const i=DEXT.findIndex(d=>d[0]==='hunt');if(i>=0)DEXT.splice(i,1)}
{const _dx=dexHtml;dexHtml=function(){if(typeof BAGT!=='undefined'&&(BAGT.d==='hunt'||BAGT.d==='cook'))BAGT.d='fish';return _dx.apply(this,arguments)}}
Object.keys(ITEMS).filter(k=>ITEMS[k].trophy||/^tr_/.test(k)).forEach(r100Gone);
r100Gone('meat');r100Gone('hat_hunter');
if(typeof NPC94!=='undefined'){delete NPC94.hunt;for(const k in NPC94)if(Array.isArray(NPC94[k]))NPC94[k]=NPC94[k].filter(r=>ITEMS[Array.isArray(r)?r[0]:r]||/^ammo/.test(Array.isArray(r)?r[0]:r))}
if(typeof SHOP94!=='undefined')delete SHOP94.hunt;
if(typeof r94SpecialIds==='function'){const _f=r94SpecialIds;r94SpecialIds=function(){const L=_f.apply(this,arguments);for(const k of['att_stone','kit_mushbed'])if(ITEMS[k]&&!L.includes(k))L.push(k);return L}}
{const st=document.createElement('style');st.textContent='[data-a="dtool"][data-k="mob"],[data-a="dtool"][data-k="raid"],[data-a="dtool"][data-k="clear"]{display:none!important}';document.head.appendChild(st)}
/* 혹시 남아 있는 적(예전 장면)은 치워요 */
setInterval(()=>{try{if(typeof enemies!=='undefined'&&enemies.length)for(const e of enemies.slice())dropEnemy(e)}catch(e){}},1000);

/* ---------- ② 요리 ---------- */
const EAT100={potato:1,wheat:1,tomato:1,onion:1,corn:1,cacao:1,mush:1};
/* 날물고기 = 예전 구운 값만큼 에너지, 설명 다시 */
for(const k of Object.keys(ITEMS)){const it=ITEMS[k];if(it.ty!=='fish')continue;const c=ITEMS['c'+k];if(c&&c.food)it.food=c.food;
 const d=String(it.d||''),tag=(/^\[[^\]]+\]\s*/.exec(d)||[''])[0],leg=/전설의 물고기!/.test(d)?'전설의 물고기! ':'';it.d=`${tag}${leg}먹으면 에너지 +${r100N(it.food)}칸`}
for(const k in EAT100){const it=ITEMS[k];if(!it)continue;const f=Math.max(6,Math.min(30,Math.round((it.p||20)/3)));it.food=f;{let d=String(it.d||'작물').replace(/\.?\s*먹으면 에너지[^.]*$/,'').replace(/\s*\(식물 도감\)/,'(식물 도감)').trim();if(!/[.!]$/.test(d))d+='.';it.d=`${d} 먹으면 에너지 +${r100N(f)}칸`}}
/* 구운 것·양념 구이 → 예전 저장은 날것으로 */
for(const k of Object.keys(ITEMS)){if(!/^(cf_|gr_|ss_)/.test(k))continue;const base=k.startsWith('cf_')?k.slice(1):k.slice(3);if(ITEMS[base]&&base!==k)MERGED[k]=base;r100Gone(k)}
['salt','pepper','sugar'].forEach(r100Gone);
if(typeof CK91!=='undefined'){CK91.q.length=0;CK91.spice=[];CK91.ids=[]}
{const _sl=sLabel;sLabel=function(s){if(s&&(s.t==='fire'||(typeof HEAT99!=='undefined'&&HEAT99[s.t])))return null;return _sl.apply(this,arguments)}}
{const _ui=useItem;useItem=function(id){const it=ITEMS[id];
 if(it&&(it.ty==='fish'||EAT100[id])&&it.food>0){if(!invN(id))return;if(S.hp>=99.5){toast('⚡ 에너지가 가득해요');return}
  take(id,1);S.hp=Math.min(100,S.hp+it.food);if(!P.moving)P.a.play('Use_Item',{once:1,lock:.45,force:1,speed:1.7});sfx(520,.1);hudDirty=true;return}
 return _ui.apply(this,arguments)}}
{const _bt=bagTap;bagTap=function(k){if(EAT100[k]&&ITEMS[k]&&invN(k)){selItem=null;useItem(k);if(panel==='bag')renderPanel();return}return _bt.apply(this,arguments)}}
/* 설명 글 */
const TX100=[['모닥불처럼 굽고, ',''],['밤을 밝히고 생선을 구워요.','밤을 밝히고 몸을 녹여요.'],['모닥불에 구워 먹어요','바로 먹어요']];
for(const T of[ITEMS,BUILDS])for(const k in T){const o=T[k];if(!o||typeof o.d!=='string')continue;for(const [a,b] of TX100)o.d=o.d.split(a).join(b)}
if(typeof help99==='function'){const _h=help99;help99=function(){return _h.apply(this,arguments).map(s=>s
 .replace(/날생선은 모닥불[^.]*에서 구워야 먹어요\. 향신료를 같이 넣으면 양념 구이/,'잡은 물고기와 작물(감자·밀·토마토 등)은 가방에서 누르면 바로 먹어요')
 .replace('가운데 바위섬 동굴엔 광물과 거대 동굴게가 있어요','가운데 바위섬 동굴엔 광물이 있어요'))}}

/* ---------- ③ 수달섬과 다리 ---------- */
if(typeof otBuild!=='undefined')otBuild=function(){};
if(typeof otWorn!=='undefined')otWorn=function(){return 0};
{const _bn=buildNoBuild;buildNoBuild=function(){_bn.apply(this,arguments);for(let i=NOB.length-1;i>=0;i--)if(NOB[i].k==='otter')NOB.splice(i,1)}}
if(typeof PLACES!=='undefined')for(let i=PLACES.length-1;i>=0;i--)if(PLACES[i].k==='otter')PLACES.splice(i,1);
/* 섬이 사라져 던질 땅이 없어진 낚시 포인트(옛 섬 가운데 90m 안, 둘레 9.5m 안에 마른 땅 없음)는 빼요 */
{const _fi=fishSpotsInit;fishSpotsInit=function(){if(!FSP.length&&typeof OTR!=='undefined'){
  const landNear=(x,z)=>{for(let r=0;r<=9.5;r+=.5){const n=r?Math.max(12,Math.round(Math.PI*2*r/.6)):1;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;if(hAt(x+Math.cos(a)*r,z+Math.sin(a)*r)>.35)return true}}return false};
  for(const L of[FISH_PTS_A,FISH_PTS_B])for(let i=L.length-1;i>=0;i--){const q=L[i];if(dist(q[0],q[1],OTR.x,OTR.z)<90&&!landNear(q[0],q[1])){R100.fishOut.push([q[0],q[1]]);L.splice(i,1)}}}
 return _fi.apply(this,arguments)}}
/* 예전 저장: 낀 장비 중 없어진 것(사냥꾼 모자) 빼기 */
{const _dr=dropRemoved;dropRemoved=function(){const got=_dr.apply(this,arguments);try{if(S&&S.eq)for(const k in S.eq)if(S.eq[k]&&!ITEMS[S.eq[k]])S.eq[k]=null}catch(e){console.warn('100차 정리',e)}return got}}
/* 예전 저장에서 수달섬 위에 서 있었으면(이제 바다) 첫 장면에 항구 앞으로 */
{const _up=updPlayer;updPlayer=function(dt){if(R100.ck!==S&&mode==='play'&&S){R100.ck=S;try{if(typeof OTR!=='undefined'&&!INT.on&&dist(P.x,P.z,OTR.x,OTR.z)<60&&hAt(P.x,P.z)<.3){const p=portSpawn();P.x=p.x;P.z=p.z;P.a.set(P.x,P.z,P.rot||0)}}catch(e){console.warn('100차 자리',e)}}return _up.apply(this,arguments)}}
