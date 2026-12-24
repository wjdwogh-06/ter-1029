/* 93차(디자인 — 기획자 요청으로 규칙 일, 11-29 14:09)
   ① 집 구역 16.8m(core.js 93차) · 텐트를 칠 때부터 '다 지은 크기'(땅 = 2층 집, 물 = 낚시집)로 겹침을 봐요(core.js zoneClash):
      남의 구역과는 4m 넘게 떨어져야 하고, 내 것끼리는 한 변에서 3m까지만 겹칠 수 있어요.
   ② 자동 포탑은 내 집 구역 안에만(텐트 구역·구역 밖은 안 됨). 설치 미리보기 사거리 원 = 놓을 수 있으면 초록, 아니면 빨강. */

/* ① 구역 겹침 */
{const _zw=zoneWhy;zoneWhy=function(t,x,z,r,R0){
  if(isZoneT(t)){if(structs.some(s=>s.own&&!s.in&&isZoneT(s.t)))return'텐트·집은 한 사람에 하나만이에요. 옮기려면 먼저 걷어요';
   for(const s of structs){if(!isZoneT(s.t)||s.in)continue;if(zoneClash(t,x,z,r,s,!!s.own))
    return'다른 사람 구역과 너무 가까워요. 다 지은 집 구역끼리 4m 넘게 떨어져야 해요'}return''}
  const w=_zw.apply(this,arguments);if(w)return w;
  if(t==='turret')return turret93Why(x,z);return''}}

/* ② 자동 포탑 */
function turret93Why(x,z){if(INT.on)return'';
 for(const h of structs)if(isHouseT(h.t)&&h.own&&!h.in&&zoneIn(zoneRect(h.x,h.z,h.r,h.t),x,z,0))return'';
 for(const h of structs)if(isZoneT(h.t)&&h.own&&!h.in&&zoneIn(zoneRect(h.x,h.z,h.r,h.t),x,z,0))return'텐트일 땐 자동 포탑을 놓을 수 없어요. 집으로 올린 뒤 놓아요';
 return'자동 포탑은 내 집 구역 안에만 놓을 수 있어요'}
const R93C={ok:new THREE.Color(0x14c43c),no:new THREE.Color(0xf01e10)};
function r93Ring(){if(typeof tur91Ring==='undefined'||!tur91Ring||!tur91Ring.visible||!ghost)return;const g=ghost.userData.g,ok=g?g.ok:!turret93Why(ghost.position.x,ghost.position.z);   /* 미리보기와 같은 판정(나무·겹침 포함) */
 for(const m of tur91Ring.children){if(m.material.fog!==false){m.material.fog=false;m.material.toneMapped=false;m.material.needsUpdate=true}m.material.color.copy(ok?R93C.ok:R93C.no)}
 if(tur91Ring.children[1])tur91Ring.children[1].material.opacity=.3}

{const _ue=updEnv;updEnv=function(dt){const r=_ue.apply(this,arguments);if(mode==='play')try{r93Ring()}catch(e){}return r}}
