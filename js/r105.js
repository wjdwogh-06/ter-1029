'use strict';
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
 const L=[],band=new Set(G.parts.filter(p=>p.k==='band').map(p=>p.g));a.root.traverse(o=>{if(o.isMesh&&o.userData)L.push(o)});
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
