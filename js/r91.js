'use strict';
/* ===== 91차(기획자 11-29 12:54 — 디자인 대화에서 기획자 요청으로 규칙 일) =====
   ① 요리 상점 없앰(shop84.js 한 줄) · 요리 30종 아이템 없앰(향신료 소금·후추·설탕은 남김) · 요리 도감 없앰
   ② 모닥불 굽기 다시: 칸 4개, 4개까지, 하나 굽는 데 6초.
      물고기·작물·버섯·고기 → '구운 ○○'. 같은 판에 향신료(소금·후추·설탕)가 하나라도 있으면 → '양념 구운 ○○'(에너지 1.5배).
      날물고기는 이제 바로 먹지 못해요('구워 먹거나 향신료랑 조합했을 때만 음식').
   ③ 총 탄퍼짐: 쏠수록 넓어지고(sp0 → sp1, core.js 91차) 멈추면 좁아져요.
   ④ 자동 포탑: 전기 30을 써요(탄알 필요 없음), 사거리 8m(놓을 때 둘레 원), 체력 120,
      다 맞으면 부서지지 않고 1분 기절 → 체력 120으로 다시 지켜요. 주인만 철거해서 없앨 수 있어요.
   ⑤ 집 비밀번호 6자리: 주인은 안 쳐도 되고 작업대 창에서 바꿔요. 다른 사람은 한 번 맞히면 그다음부터 안 쳐요
      (주인이 바꾸면 다시). 텐트는 주인만 들어가요(비밀번호 없음). */

/* ---------- ③ 총 탄퍼짐(쏠수록 넓어짐) ---------- */
const BL91={h:0,t:9,w:null};
{const _at=attack;attack=function(){const id=curId(),w=WEAP[id];if(!w||w.sp0==null||!w.ammo)return _at.apply(this,arguments);
 if(BL91.w!==id){BL91.w=id;BL91.h=0}const n0=invN(w.ammo),s0=w.spread;w.spread=(w.sp0+(w.sp1-w.sp0)*BL91.h)*Math.PI/360;let r;try{r=_at.apply(this,arguments)}finally{w.spread=s0}
 if(invN(w.ammo)<n0){BL91.h=Math.min(1,BL91.h+(w.fm==='burst'?.17:id==='smg'?.125:.1));BL91.t=0}return r}}

/* ---------- ④ 자동 포탑 ---------- */
const TUR91={hp:120,stun:60,range:8,elec:30};
if(BUILDS.turret){const B=BUILDS.turret;B.hp=TUR91.hp;B.elec=TUR91.elec;B.tur.range=TUR91.range;B.d=`전기 ${TUR91.elec}을 써서 사거리 ${TUR91.range}m 안의 적을 쏴요(탄알 필요 없음). 체력 ${TUR91.hp} · 다 맞으면 1분 기절했다가 다시 지켜요`}
if(ITEMS.turret_auto)ITEMS.turret_auto.d=BUILDS.turret.d;
/* 전투 기지 구역 안의 포탑은 체력·공격력 1.2배(112차) */
const turFort=s=>{const n=performance.now();if(!(n-s.ftT<1000)){s.ftT=n;s.ft=structs.some(h=>h.t==='pfort'&&!h.in&&!!h.own===!!s.own&&h.r107===s.r107&&zoneIn(zoneRect(h.x,h.z,h.r,h.t),s.x,s.z,0))}return s.ft};
const turHp=s=>TUR91.hp*(turFort(s)?1.2:1),turDmg=s=>9*(turFort(s)?1.2:1);
const isTur91=s=>s&&BUILDS[s.t]&&BUILDS[s.t].tur&&s.t==='turret';
{const _pb=placeBuild;placeBuild=function(){TUR91.rm=bmode==='demo';try{return _pb.apply(this,arguments)}finally{TUR91.rm=false}}}
{const _rs=removeStruct;removeStruct=function(s){if(isTur91(s)&&(s.hp<=0||s.stun>0)&&!TUR91.rm){if(!(s.stun>0)){s.stun=TUR91.stun;s.hp=0;if(dist(s.x,s.z,P.x,P.z)<40)toast('💫 포탑이 기절했어요 · 1분 뒤 다시 일어나요');sfx(220,.25,'square',.03,.5)}return}return _rs.apply(this,arguments)}}
function tur91Tick(dt){for(const s of structs){if(!isTur91(s))continue;{const M=turHp(s);if(s.max!==M){s.hp=s.max?Math.min(M,s.hp*M/s.max):Math.min(s.hp,M);s.max=M}}
  if(s.stun>0){s.stun-=dt;s.ammo=0;if(s.head){s.head.rotation.x=lerp(s.head.rotation.x,.55,Math.min(1,dt*4))}
   if(s.stun<=0){s.stun=0;s.hp=turHp(s);if(dist(s.x,s.z,P.x,P.z)<40)toast('🛡 포탑이 다시 일어났어요');sfx(700,.08,'square',.03)}continue}
  s.ammo=s.pw?999:0}}
{const _sl=sLabel;sLabel=function(s){if(isTur91(s)){if(s.stun>0)return'💫 기절 '+Math.ceil(s.stun)+'초';return s.pw?null:'⚡ 전기 필요'}return _sl.apply(this,arguments)}}
{const _ia=interact;interact=function(){const t=target;if(t&&t.k==='s'&&isTur91(t.s)){if(inp.actEdge)toast(t.s.stun>0?`💫 기절했어요 · ${Math.ceil(t.s.stun)}초 뒤 다시 지켜요`:t.s.pw?`🛡 작동 중 · 체력 ${Math.round(t.s.hp)} · 공격력 ${turDmg(t.s).toFixed(1).replace('.0','')} · 사거리 ${TUR91.range}m · 전기 ${TUR91.elec}`:`⚡ 전기 ${TUR91.elec}이 필요해요(내 구역 안 기름 든 발전기)`);return}return _ia.apply(this,arguments)}}
/* 놓을 때 사거리 원 */
let tur91Ring=null;
function tur91RingUpd(){const on=bmode==='turret'&&ghost;if(!on){if(tur91Ring)tur91Ring.visible=false;return}
 if(!tur91Ring){const g=new THREE.RingGeometry(TUR91.range-.12,TUR91.range,72);g.rotateX(-Math.PI/2);const f=new THREE.CircleGeometry(TUR91.range,72);f.rotateX(-Math.PI/2);
  tur91Ring=new THREE.Group();tur91Ring.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:.9,depthWrite:false})),new THREE.Mesh(f,new THREE.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:.12,depthWrite:false})));
  tur91Ring.renderOrder=6;scene.add(tur91Ring)}
 tur91Ring.visible=true;const p=ghost.position;tur91Ring.position.set(p.x,(INT.on?p.y:Math.max(groundY(p.x,p.z),0))+.06,p.z)}
{const _ue=updEnv;updEnv=function(dt){const r=_ue.apply(this,arguments);if(mode==='play'){try{tur91Tick(dt||0)}catch(e){console.error('91차 포탑',e)}try{tur91RingUpd()}catch(e){}
  BL91.t+=dt||0;if(BL91.t>.25)BL91.h=Math.max(0,BL91.h-(dt||0)*1.6)}return r}}

/* ---------- ⑤ 집 비밀번호 ---------- */
const PW91={n:6,mode:null,s:null,buf:''};
const pw91House=s=>s&&isHouseT(s.t);
function pw91Get(s){const hk=homeKey(s);S.hpw=S.hpw||{};if(s.pw91)return{pw:s.pw91,v:s.pwv91||1};   /* 멀티: 남의 집은 서버가 넣어 줄 자리 */
 if(!S.hpw[hk]&&s.own)S.hpw[hk]={pw:String(Math.floor(Math.random()*1e6)).padStart(6,'0'),v:1};return S.hpw[hk]||null}
function pw91Ok(s){if(!s||s.own||DEV.on)return true;if(!pw91House(s))return false;const g=pw91Get(s);if(!g)return false;S.pwOk=S.pwOk||{};return S.pwOk[homeKey(s)]===g.v}
{const _ie=intEnter;intEnter=function(s){if(s&&isZoneT(s.t)&&!pw91Ok(s)&&!(typeof door111Open==='function'&&door111Open(s))){PW91.mode='in';PW91.s=s;PW91.buf='';openPanel('pw91');return}
 if(s&&!s.own&&isZoneT(s.t)){const h0=S.home;let n=0;const k=setInterval(()=>{if(INT.on&&INT.s===s){S.home=h0;clearInterval(k)}else if(++n>40)clearInterval(k)},100)}   /* 남의 집에 들어가도 내 기지는 그대로 */
 return _ie.apply(this,arguments)}}
{const _sl=sLabel;sLabel=function(s){const df=sdef(s);if(df&&df.home&&!s.own&&!INT.on)return pw91House(s)?(pw91Ok(s)?'들어가기':'🔒 들어가기'):null;return _sl.apply(this,arguments)}}
function pw91Html(){const set=PW91.mode==='set',dots=Array.from({length:PW91.n},(_,i)=>`<b style="display:inline-block;width:26px;height:26px;margin:0 4px;border-radius:50%;border:3px solid var(--pn3);background:${i<PW91.buf.length?'var(--brn)':'#fff'}"></b>`).join('');
 const k=(t,a,v)=>`<button class="btn ${a==='pw91ok'?'':'g'}" data-a="${a}" data-k="${v}" style="min-height:52px;font-size:22px">${t}</button>`;
 return`<div class="sec" style="margin-top:0">${set?'새 비밀번호 6자리를 눌러요':'이 집의 비밀번호 6자리를 눌러요 · 한 번 맞히면 다음부터는 안 쳐도 돼요'}</div>
 <div style="text-align:center;margin:10px 0 14px">${dots}</div>
 <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:330px;margin:0 auto">${[1,2,3,4,5,6,7,8,9].map(n=>k(n,'pw91k',n)).join('')}${k('⌫','pw91del','')}${k(0,'pw91k',0)}${k(set?'저장':'확인','pw91ok','')}</div>`}
{const _rp=renderPanel;renderPanel=function(){_rp.apply(this,arguments);if(panel!=='pw91')return;$('ptabs').innerHTML=`<div class="tab on">🔒 ${PW91.mode==='set'?'비밀번호 바꾸기':'집 비밀번호'}</div>`;$('pbody').innerHTML=pw91Html()}}
$('pbody').addEventListener('click',e=>{if(panel!=='pw91')return;const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a==='pw91k'){if(PW91.buf.length<PW91.n)PW91.buf+=b.dataset.k;sfx(880,.03)}else if(a==='pw91del'){PW91.buf=PW91.buf.slice(0,-1);sfx(500,.03)}
 else if(a==='pw91ok'){if(PW91.buf.length<PW91.n){toast('6자리를 다 눌러요');return}const s=PW91.s;
  if(PW91.mode==='set'){const hk=homeKey(s);S.hpw=S.hpw||{};const o=S.hpw[hk]||{v:0};S.hpw[hk]={pw:PW91.buf,v:(o.v|0)+1};save();toast('🔒 집 비밀번호를 바꿨어요 · 다른 사람은 새 비밀번호를 쳐야 들어와요');sfx(990,.08);closePanel();return}
  const g=pw91Get(s);if(g&&PW91.buf===g.pw){S.pwOk=S.pwOk||{};S.pwOk[homeKey(s)]=g.v;save();closePanel();toast('🔓 문이 열렸어요');sfx(1200,.08);setTimeout(()=>intEnter(s),60);return}
  PW91.buf='';toast('비밀번호가 틀렸어요');sfx(180,.15,'square',.04)}
 renderPanel()});
function pw91Card(){const s=INT.on&&INT.s;if(!s||!pw91House(s)||!s.own)return'';const g=pw91Get(s);
 return`<div class="sec">🔒 집 비밀번호</div><div class="row"><div class="tx">${g.pw}<small>주인은 안 쳐도 돼요 · 다른 사람은 한 번 맞히면 들어와요 · 바꾸면 다시 쳐야 해요</small></div><button class="btn g" data-a="pw91set">바꾸기</button></div>`}
{const _uc=upCard;upCard=function(){return _uc.apply(this,arguments)+pw91Card()}}
$('pbody').addEventListener('click',e=>{const b=e.target.closest('[data-a="pw91set"]');if(!b||panel!=='bench')return;PW91.mode='set';PW91.s=INT.s;PW91.buf='';openPanel('pw91')});
