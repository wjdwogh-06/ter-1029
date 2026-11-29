/* 93차(디자인 — 기획자 요청으로 규칙 일, 11-29 14:09)
   ① 집 구역 16.8m(core.js 93차) · 텐트를 칠 때부터 '다 지은 크기'(땅 = 2층 집, 물 = 낚시집)로 겹침을 봐요(core.js zoneClash):
      남의 구역과는 4m 넘게 떨어져야 하고, 내 것끼리는 한 변에서 3m까지만 겹칠 수 있어요.
   ② 자동 포탑은 내 집 구역 안에만(텐트 구역·구역 밖은 안 됨). 설치 미리보기 사거리 원 = 놓을 수 있으면 초록, 아니면 빨강.
   ③ 보급 다시 채우기 = 실제 시간: 특수 보급 30분, 일반 보급지 상자 4개 = 10분, 5개 넘게 = 15분. */
const R93={cdSp:30*60e3,cd4:10*60e3,cdMore:15*60e3};

/* ① 구역 겹침 */
{const _zw=zoneWhy;zoneWhy=function(t,x,z,r,R0){
  if(isZoneT(t)){for(const s of structs){if(!isZoneT(s.t)||s.in)continue;if(zoneClash(t,x,z,r,s,!!s.own))
    return s.own?'내 구역과 너무 붙어 있어요. 내 집끼리는 조금만 겹칠 수 있어요':'다른 사람 구역과 너무 가까워요. 다 지은 집 구역끼리 4m 넘게 떨어져야 해요'}return''}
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

/* ③ 보급 다시 채우기 */
const R93N={};   /* 보급지 번호 → 상자 수 */
function r93Count(i){if(R93N[i]!==undefined)return R93N[i];const pre='s'+i+'_';let n=0;for(const s of structs)if(typeof s.li==='string'&&s.li.startsWith(pre))n++;return R93N[i]=n}
function r93Cd(li){if(typeof li!=='string')return 0;const s=structs.find(o=>o.li===li);if(!s)return 0;const d=sdef(s);
 if(d.loot===4)return R93.cdSp;const m=/^s(\d+)_\d+$/.exec(li);if(!m)return 0;return r93Count(+m[1])<=4?R93.cd4:R93.cdMore}
function r93Left(li){const cd=r93Cd(li),t=S.lootT&&S.lootT[li];return cd&&t?Math.max(0,cd-(Date.now()-t)):0}
let r93T=0;
function r93Tick(dt){r93T-=dt;if(r93T>0)return;r93T=1;if(!S.lootT)S.lootT={};const now=Date.now();
 for(const li in S.looted){const cd=r93Cd(li);if(!cd)continue;if(!S.lootT[li]){S.lootT[li]=now;continue}
  if(now-S.lootT[li]<cd)continue;delete S.looted[li];if(S.box)delete S.box[li];delete S.lootT[li];
  const s=structs.find(o=>o.li===li);if(s){const d=sdef(s);if(s.m&&s.m.children[0]&&GEO[d.g])s.m.children[0].geometry=GEO[d.g];if(s.lk&&s.lk.parts&&s.lk.parts.glow)s.lk.parts.glow.visible=true}hudDirty=true}
 for(const li in S.lootT)if(!S.looted[li])delete S.lootT[li]}
const r93Min=ms=>{const m=Math.ceil(ms/60e3);return m<=1?'1분 안에':m+'분 뒤'};
{const _t=toast;toast=function(m){if(typeof m==='string'&&m.indexOf('며칠 뒤 다시 채워져요')>=0&&typeof P!=='undefined'){let best=null,bd=4;
  for(const s of structs){if(!s.li||!(S.lootT&&S.lootT[s.li]))continue;const d=dist(s.x,s.z,P.x,P.z);if(d<bd){bd=d;best=s}}
  m=best?'비어 있어요. '+r93Min(r93Left(best.li))+' 다시 채워져요':m.replace('며칠 뒤','조금 뒤')}return _t.call(this,m)}}

{const _ue=updEnv;updEnv=function(dt){const r=_ue.apply(this,arguments);if(mode==='play'){try{r93Tick(dt||0)}catch(e){console.error('93차 보급',e)}try{r93Ring()}catch(e){}}return r}}
