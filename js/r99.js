/* 99차(디자인 — 기획자 요청으로 규칙 일, 11-30 19:40): '울타리 문은 직접 눌러야지', '내가 말한 것 외에도 설정 안 한 모든 것·어색한 것들'
   ① 울타리 문: 주인이 눌러서 열고 다시 누르면 닫혀요. 닫힌 문은 주인도 못 지나가요(예전: 나는 늘 통과·가까이 가면 저절로 열림)
   ② 25차 가구 7종(소파·의자·원형 테이블·꽃병·벽난로·정원화덕·벤치) 키트 — 휴대폰에선 키트로만 지을 수 있어서 못 짓던 것. 옛 '오두막' 숨김
   ③ 앉기: 의자·스툴·정원 의자·안락의자·소파·벤치
   ④ 벽난로·정원화덕·난로 = 모닥불처럼 굽기 + 옆에 있으면 추위를 안 타요
   ⑤ 표지판 글 쓰기(위에 보여요)
   ⑥ 고기잡이 그물: 8분마다 물고기 한 마리(4마리까지) → [그물 걷기]
   ⑦ 스프링클러: 둘레 3.5m 밭 20% 빨리 / 배터리: 발전기가 돌 때 충전(4시간까지), 멈추면 전력 20
   ⑧ 설명 글·도움말에서 (임시)·준비 중·없앤 것·틀린 말 정리, 조사 '을(를)' 고치기, 장비 칸 그림
   ⑨ 고급 낚싯대는 얻는 곳이 없었어요 → 낚시 가게 상인이 팔아요 */

/* ---------- 상태 저장(S.r99, 구조물 종류@자리) ---------- */
function k99(s){return s.t+'@'+Math.round(s.x*10)+','+Math.round(s.z*10)+(s.in?'i':'')}
function st99(){if(!S)return null;const R=S.r99||(S.r99={});for(const k of['g','sg','nt','bc'])R[k]=R[k]||{};return R}
const R99={placing:0};
const TRACK99=s=>isGate99(s)||s.t==='sign'||s.t==='fnet'||s.t==='battery';
{const _pb=placeBuild;placeBuild=function(){R99.placing=1;try{return _pb.apply(this,arguments)}finally{R99.placing=0}}}
{const _as=addStruct;addStruct=function(s){const r=_as.apply(this,arguments);try{const o=r||s;if(o&&o.own&&S&&TRACK99(o)){const R=st99(),k=k99(o);
  if(R99.placing){delete R.g[k];delete R.sg[k];delete R.bc[k];if(o.t==='fnet')R.nt[k]=Date.now()}
  if(isGate99(o)&&R.g[k])o.open=1;if(o.t==='sign'&&R.sg[k])o.txt99=R.sg[k];if(o.t==='fnet'&&!R.nt[k])R.nt[k]=Date.now();if(o.t==='battery')o.bc=R.bc[k]||0}}catch(e){console.error('99차 상태',e)}return r}}
/* 저장할 때 없어진 구조물의 상태는 지워요 */
{const _sv=save;save=function(){try{if(S&&S.r99&&mode==='play'){const live=new Set(structs.filter(s=>s.own).map(k99)),R=st99();for(const g of['g','sg','nt','bc'])for(const k in R[g])if(!live.has(k))delete R[g][k];
  for(const s of structs)if(s.own&&s.t==='battery')R.bc[k99(s)]=Math.round(s.bc||0)}}catch(e){}return _sv.apply(this,arguments)}}

/* ---------- 조사 고치기('을(를)' → 받침에 맞게) · 장비 칸 그림 ---------- */
function hasJong99(w){const m=String(w).match(/[가-힣](?=[^가-힣]*$)/);if(!m)return false;return(m[0].charCodeAt(0)-0xac00)%28>0}
function jong99(w){const m=String(w).match(/[가-힣](?=[^가-힣]*$)/);if(!m)return -1;return(m[0].charCodeAt(0)-0xac00)%28}
function fixJosa99(t){return String(t).replace(/([^\s(]+)(을\(를\)|이\(가\)|은\(는\)|와\(과\)|\(으\)로)/g,(m,w,p)=>{const j=jong99(w),b=j>0;
  if(p==='을(를)')return w+(b?'을':'를');if(p==='이(가)')return w+(b?'이':'가');if(p==='은(는)')return w+(b?'은':'는');if(p==='와(과)')return w+(b?'과':'와');return w+(b&&j!==8?'으로':'로')})}
const TX99=[['제작하거나 상인에게 사요','자판기·보급 상자에서 구해요'],['상인에게 받거나 제작해요','손도끼는 자판기에서 사요'],['상점에서 받을 수 있어요','자판기·보급 상자에서 구해요']];   /* 없어진 상인·제작법을 가리키던 안내 */
{const _t=toast;toast=function(m){let s=fixJosa99(m);for(const[a,b]of TX99)if(s.includes(a))s=s.replace(a,b);const q=s.match(/^🗡 (.+?)(?: ↔ .+?)? — (모자|가방|신발|장비|탄약) 칸에 꼈어요/);
  if(q){let e={모자:'🧢',가방:'🎒',신발:'👟',탄약:'🔸'}[q[2]];if(!e){const id=Object.keys(ITEMS).find(k=>ITEMS[k].n===q[1]),w=id&&WEAP[id];e=w&&w.rod?'🎣':w&&(w.ammo||w.nade)?'🔫':id&&/axe|saw|pick|hammer/.test(id)?'🪓':'🗡'}s=e+s.slice(2)}
  return _t.call(this,s)}}

/* ================= ① 울타리 문: 주인이 눌러서 열고 닫기 ================= */
function isGate99(s){const d=s&&BUILDS[s.t];return !!(d&&d.gate)}
function gate99In(s,x,z,r){const o=s.open;s.open=0;try{return inStruct(s,x,z,r)}finally{s.open=o}}
if(typeof SIDE97!=='undefined')for(const k in BUILDS)if(BUILDS[k].gate)SIDE97.gate[k]=1;   /* 문 폭 안에서만(97차 규칙) */
/* 닫힌 문은 나도 막아요(예전엔 플레이어는 늘 통과). 이미 문 안에 서 있으면(문을 내 자리에 놓았을 때) 빠져나갈 수 있게 그 문은 봐 줘요 */
{const _b=blocked;blocked=function(x,z,r,wm=0,pl=0){const v=_b(x,z,r,wm,pl);if(v||!pl)return v;
  for(const s of structs){if(s.open||Math.abs(s.x-x)>6||Math.abs(s.z-z)>6||!isGate99(s))continue;if(inStruct(s,x,z,r)&&!inStruct(s,P.x,P.z,Math.max(.05,r-.12)))return s}return null}}
function gate99Toggle(s){if(!s.own){toast('🔒 주인만 열고 닫을 수 있어요');sfx(240,.06,'square',.03);return}
  if(s.open){const who=[P,...enemies].find(e=>e&&!(e.hp<=0)&&!e.dead&&gate99In(s,e.x,e.z,.4));if(who){toast('문 사이에 누가 있어요');sfx(240,.06,'square',.03);return}}
  s.open=s.open?0:1;const R=st99();if(R){const k=k99(s);if(s.open)R.g[k]=1;else delete R.g[k]}
  P.rot=Math.atan2(s.x-P.x,s.z-P.z);P.a.play('Interact',{once:1,lock:.3,force:1,speed:1.6});sfx(s.open?330:250,.12,'triangle',.05,s.open?.6:.4);hudDirty=true;if(typeof save==='function')save()}
{const _sl=sLabel;sLabel=function(s){if(isGate99(s)&&!s.in){if(typeof R97!=='undefined'&&!R97.raw&&typeof side97Ok==='function'&&!side97Ok(s,P.x,P.z))return null;
   return s.own?(s.open?'🚪 문 닫기':'🚪 문 열기'):(s.open?null:'🔒 잠긴 문')}return _sl.apply(this,arguments)}}
/* 문짝: 울타리 문은 열림 상태를 따라, 그 밖의 문짝은 97차처럼 문 폭 안에 들어오면 */
lkGates=function(dt){const ps=[P];if(typeof NET!=='undefined'&&NET.on)NET.players.forEach(p=>{if(p.hp>0)ps.push(p)});const k=Math.min(1,dt*8);
 for(const s of structs){const d=s.lk&&s.lk.parts.door;if(!d||Math.abs(s.x-P.x)>45||Math.abs(s.z-P.z)>45)continue;const df=sdef(s);let t;
  if(isGate99(s))t=s.open?-1.5:0;else t=ps.some(p=>{const[lx,lz]=side97Loc(s,p.x,p.z);return Math.abs(lx)<=df.bx+.15&&Math.abs(lz)<2})?-1.5:0;
  if(Math.abs(t-d.rotation.y)>.002)d.rotation.y+=(t-d.rotation.y)*k}};

/* ================= ② 25차 가구 키트 · 옛 오두막 숨김 ================= */
const KIT99={seat_bench:200,oven_garden:700,fireplace:900,sofa:400,chair:120,table_round:200,vase:80};
for(const b in KIT99){const d=BUILDS[b];if(!d||d.kit)continue;const id='kit_'+b;ITEMS[id]={n:d.n,ic:d.g,ty:'kit',b,p:KIT99[b],d:''};d.kit=id}
if(BUILDS.home)BUILDS.home.hide=1;

/* ================= ③ 앉기 ================= */
const SEAT99={chair:[[0,.47,-.04]],stool_wood:[[0,.46,0]],chair_garden:[[0,.42,-.06]],armchair:[[0,.44,-.02]],sofa:[[-.42,.44,-.02],[.42,.44,-.02]],seat_bench:[[-.36,.45,0],[.36,.45,0]]};
const SIT99={s:null,k:0,tw:1,from:null};
function sit99Pos(s,k){const q=SEAT99[s.t][k],c=Math.cos(s.r||0),sn=Math.sin(s.r||0),sc=(sdef(s).s||1);return{x:s.x+q[0]*sc*c+q[2]*sc*sn,z:s.z-q[0]*sc*sn+q[2]*sc*c,y:(s.m?s.m.position.y+.04:groundY(s.x,s.z))+q[1]*sc}}
function sit99Down(s){if(P.dead||SIT99.s)return;if(typeof fishing!=='undefined'&&fishing&&typeof endFish==='function')endFish();if(bmode)setBuild(null);
  let k=0,bd=1e9;SEAT99[s.t].forEach((q,i)=>{const p=sit99Pos(s,i),d=dist(p.x,p.z,P.x,P.z);if(d<bd){bd=d;k=i}});
  SIT99.s=s;SIT99.k=k;SIT99.tw=0;SIT99.from={x:P.x,z:P.z,y:P.yv===undefined?groundY(P.x,P.z):P.yv};P.auto=null;inp.fire=false;P.a.holder.visible=false;P.a.play('Sit_Floor_Idle',{force:1,fade:.2});sfx(240,.08,'sine',.03,.6);hudDirty=true}
function sit99Up(){const s=SIT99.s;SIT99.s=null;if(!s){P.a.holder.visible=true;return}
  const c=Math.cos(s.r||0),sn=Math.sin(s.r||0),d=sdef(s),q=SEAT99[s.t]?SEAT99[s.t][SIT99.k]:[0,0,0],cand=[[q[0],d.bz+.62],[q[0],d.bz+1],[-d.bx-.6,0],[d.bx+.6,0],[q[0],-d.bz-.6]];
  let p=null;for(const [lx,lz] of cand){const x=s.x+lx*c+lz*sn,z=s.z-lx*sn+lz*c;if(walk(x,z,.42,P)===null){p=[x,z];break}}
  if(p){P.x=p[0];P.z=p[1]}else if(SIT99.from){P.x=SIT99.from.x;P.z=SIT99.from.z}
  P.yv=groundY(P.x,P.z);P.vy=0;P.a.holder.visible=true;P.a.root.rotation.set(0,P.rot,0);P.a.play('Idle',{force:1,fade:.2});hudDirty=true}
function sit99Tick(dt){const s=SIT99.s,a=P.a;if(!s)return false;
  if(structs.indexOf(s)<0||P.dead||busy){sit99Up();return false}
  if(typeof restoreGrip==='function')restoreGrip(a);P.cd-=dt;P.inv-=dt;P.lastHurt+=dt;a.lock-=dt;P.moving=false;
  const q=sit99Pos(s,SIT99.k);if(SIT99.tw<1){SIT99.tw=Math.min(1,SIT99.tw+dt/.32);const u=sm(0,1,SIT99.tw),f=SIT99.from;P.x=lerp(f.x,q.x,u);P.z=lerp(f.z,q.z,u);P.yv=lerp(f.y,q.y,u)+Math.sin(u*Math.PI)*.18}
  else{P.x=q.x;P.z=q.z;P.yv=q.y}P.vy=0;P.rot=s.r||0;
  a.play('Sit_Floor_Idle',{fade:.25});if(a.wid!==curId())a.weapon(curId());a.holder.visible=false;a.set(P.x,P.z,P.rot);a.root.position.y=P.yv;a.root.rotation.set(0,P.rot,0);
  if(typeof unpose==='function')unpose(a);a.mixer.update(dt);
  if(SIT99.tw>=1&&Math.hypot(inp.mx,inp.mz)>.4){sit99Up();return false}   /* 조이스틱을 밀면 일어나서 그대로 걸어요 */
  if(inp.actEdge||inp.act){inp.act=false;inp.actEdge=false;if(SIT99.tw>=1)sit99Up();return true}
  inp.fire=false;return true}
{const _up=updPlayer;updPlayer=function(dt){if(SIT99.s&&sit99Tick(dt))return;return _up.apply(this,arguments)}}
{const _ft=findTarget;findTarget=function(){if(SIT99.s)return{k:'sit99',s:SIT99.s,x:P.x,z:P.z-.6,lab:'⬆ 일어나기',rr:2};return _ft.apply(this,arguments)}}
/* 죽거나 순간 이동(배편·부활·텐트)하면 일어나요 */
{const _ie=intEnter;intEnter=function(){if(SIT99.s)sit99Up();return _ie.apply(this,arguments)}}
{const _il=intLeave;intLeave=function(){if(SIT99.s)sit99Up();return _il.apply(this,arguments)}}

/* ================= ④ 벽난로·정원화덕·난로: 굽기 + 따뜻함 ================= */
const HEAT99={fireplace:4.5,oven_garden:4.5,stove:4};
{const _nw=nearWarm;nearWarm=function(){const v=_nw.apply(this,arguments);if(v>=2)return v;for(const s of structs){const r=HEAT99[s.t];if(r&&!s.in&&dist(s.x,s.z,P.x,P.z)<r)return 2}return v}}

/* ================= ⑤ 표지판 글 쓰기 ================= */
const SIGN99={cur:null,max:24};
function sign99Html(){const s=SIGN99.cur,t=(s&&s.txt99)||'';const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  return`<div style="max-width:460px;margin:0 auto;display:flex;flex-direction:column;gap:12px"><input id="sign99in" maxlength="${SIGN99.max}" value="${esc(t)}" placeholder="표지판에 쓸 글 (${SIGN99.max}자까지)" style="font:800 18px var(--f);padding:12px 14px;border-radius:14px;border:2px solid var(--bd);background:var(--pn2);color:var(--tx);width:100%;box-sizing:border-box">
  <div style="display:flex;gap:10px"><button class="btn" data-a="sign99s" style="flex:1">저장</button><button class="btn g" data-a="sign99c">지우기</button></div></div>`}
function sign99Set(v){const s=SIGN99.cur;if(!s)return;v=String(v||'').replace(/\s+/g,' ').trim().slice(0,SIGN99.max);s.txt99=v;const R=st99();if(R){const k=k99(s);if(v)R.sg[k]=v;else delete R.sg[k]}sfx(520,.05);if(typeof save==='function')save()}
{const _rp=renderPanel;renderPanel=function(){if(panel==='sign99'){if($('ptabs'))$('ptabs').innerHTML='<div class="tab on">🪧 표지판</div>';const b=$('pbody');b.innerHTML=sign99Html();const inp9=$('sign99in');
   if(inp9){['keydown','keyup','keypress'].forEach(ev=>inp9.addEventListener(ev,e=>{e.stopPropagation();if(ev==='keydown'&&e.key==='Enter'){sign99Set(inp9.value);closePanel();toast('🪧 표지판에 썼어요')}}));setTimeout(()=>{try{inp9.focus()}catch(e){}},60)}
   b.querySelectorAll('[data-a^=sign99]').forEach(x=>x.onclick=()=>{if(x.dataset.a==='sign99s'){sign99Set($('sign99in').value);closePanel();toast(SIGN99.cur&&SIGN99.cur.txt99?'🪧 표지판에 썼어요':'🪧 표지판을 비웠어요')}else{$('sign99in').value='';sign99Set('');renderPanel()}});return}
  return _rp.apply(this,arguments)}}
{const _df=drawFx;drawFx=function(dt){_df.apply(this,arguments);try{if(mode!=='play')return;const k=Math.max(.8,UIS*1.15);
  for(const s of structs){if(s.t!=='sign'||!s.txt99||!s.m||!s.m.visible)continue;if(INT.on?!(s.in&&s.hk===(typeof curHK==='function'?curHK():null)):s.in)continue;if(dist(s.x,s.z,P.x,P.z)>20)continue;
   const p=scr(s.x,s.m.position.y+1.75,s.z);if(p[2])uiPill(fctx,s.txt99,p[0],p[1],11.5*k,'#fff8ea',UIC.brn||'#5B3D2B',UIC.brn||'#5B3D2B')}}catch(e){}}}

/* ================= ⑥ 고기잡이 그물 ================= */
const NET99={per:8*60e3,cap:4};
function net99N(s){const R=st99();if(!R)return 0;const t0=R.nt[k99(s)]||Date.now();return Math.min(NET99.cap,Math.max(0,Math.floor((Date.now()-t0)/NET99.per)))}
function net99Next(s){const R=st99(),t0=R&&R.nt[k99(s)]||Date.now(),n=net99N(s);if(n>=NET99.cap)return 0;return Math.max(0,t0+(n+1)*NET99.per-Date.now())}
function net99Fish(s){let best=null,bd=1e9;for(const p of(typeof FSP!=='undefined'?FSP:[])){const d=dist(p.x,p.z,s.x,s.z);if(d<bd){bd=d;best=p}}
  const zn=best&&FISH_ZONES[best.zone]?best.zone:'B',t=FISH_ZONES[zn].t.filter(q=>FISHD[q[0]]&&(FISHD[q[0]].g|0)<=1&&!FISHD[q[0]].old),L=t.length?t:[['f_trout',1]];
  let tot=0;for(const q of L)tot+=q[1];let r=Math.random()*tot;for(const q of L){r-=q[1];if(r<=0)return q[0]}return L[0][0]}
function net99Take(s){const n=net99N(s);if(!n){const m=Math.ceil(net99Next(s)/60e3);toast(`🕸 아직 걸린 물고기가 없어요 · ${m}분쯤 뒤 한 마리`);return}
  const got=[];for(let i=0;i<n;i++){const id=net99Fish(s);if(typeof bagFits==='function'&&!bagFits({[id]:1})){break}give(id,1);got.push(id);if(S.caught&&!S.caught[id]){S.caught[id]=1}}
  if(!got.length){toast('가방이 꽉 찼어요');return}const R=st99(),k=k99(s),t0=R.nt[k]||Date.now();R.nt[k]=n>=NET99.cap?Date.now()-(got.length<n?(n-got.length)*NET99.per:0):t0+got.length*NET99.per;
  P.a.play('PickUp',{once:1,lock:.45,force:1,speed:1.4});sfx(520,.08,'sine',.04);sfx(780,.06,'sine',.03,.1);toast('🐟 그물에서 '+got.map(id=>ITEMS[id].n).join('·')+' 꺼냈어요');hudDirty=true;if(typeof save==='function')save()}
/* 그물은 물 위라 헤엄치는 중에도 바짝 붙으면 잡혀요 */
{const _ft=findTarget;findTarget=function(){const t=_ft.apply(this,arguments);if(t||bmode||P.dead||SIT99.s||typeof WTR==='undefined'||WTR.st!=='swim')return t;
  let b=null,bd=1.2;for(const s of structs){if(s.t!=='fnet'||dist(s.x,s.z,P.x,P.z)>6)continue;const g=sGap(P.x,P.z,s);if(g<bd){bd=g;b=s}}return b?{k:'s',s:b,x:b.x,z:b.z,lab:sLabel(b),rr:2}:null}}

/* ================= ⑦ 스프링클러 · 배터리 ================= */
const SPR99={r:3.5,k:1.2};
if(typeof cropK96==='function'){const _ck=cropK96;cropK96=function(s){const v=_ck.apply(this,arguments);if(!s)return v;const now=performance.now();if(!(s.skT99&&now-s.skT99<2000)){s.skT99=now;s.sk99=structs.some(o=>o.t==='sprinkler'&&!!o.in===!!s.in&&dist(o.x,o.z,s.x,s.z)<SPR99.r)?SPR99.k:1}return v*s.sk99}}
const BAT99={cap:4*3600e3,pw:20,last:0};
function bat99Txt(ms){const m=Math.floor(ms/60e3);return m>=60?`${Math.floor(m/60)}시간 ${m%60}분`:`${m}분`}
if(typeof pw82Solve==='function'){const _ps=pw82Solve;pw82Solve=function(){_ps.apply(this,arguments);try{const now=Date.now(),dt=BAT99.last?Math.min(60e3,now-BAT99.last):0;BAT99.last=now;
  for(const h of pw82Homes()){if(!(h.el>0)||!h.pwS)continue;const z=zoneRect(h.x,h.z,h.r,h.t),hk=homeKey(h);const bats=structs.filter(b=>b.t==='battery'&&!b.in&&b.own&&zoneIn(z,b.x,b.z,0));h.pwS.bats=bats.length;h.pwS.bat=0;if(!bats.length)continue;
   if(h.pwS.gens>0){for(const b of bats)b.bc=Math.min(BAT99.cap,(b.bc||0)+dt);continue}
   const act=bats.filter(b=>(b.bc||0)>0);if(!act.length)continue;for(const b of act)b.bc=Math.max(0,b.bc-dt);
   const sup=Math.min(h.pwS.cap,act.length*BAT99.pw);h.pwS.sup=sup;h.pwS.bat=act.length;
   const users=structs.filter(s=>{const d=sdef(s);return d&&d.elec&&s!==h&&(s.in?s.hk===hk:zoneIn(z,s.x,s.z,0))});let use=0;for(const s of users){const e=sdef(s).elec;s.pw=0;if(use+e<=sup){use+=e;s.pw=1}}
   h.pwS.use=use;h.pwS.on=users.filter(s=>s.pw).length}}catch(e){console.error('99차 배터리',e)}}}
/* 작업대 창 전력 칸 아래에 배터리 */
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);try{if(panel==='bench'&&typeof pw82Homes==='function'&&INT.on){const hk=curHK(),h=pw82Homes().find(q=>homeKey(q)===hk);
   if(h&&h.el>0){const z=zoneRect(h.x,h.z,h.r,h.t),bats=structs.filter(b=>b.t==='battery'&&!b.in&&b.own&&zoneIn(z,b.x,b.z,0));if(bats.length){const sum=bats.reduce((a,b)=>a+(b.bc||0),0),b=$('pbody'),d=document.createElement('div');d.className='row';
    d.innerHTML=`<div class="tx">🔋 배터리 ${bats.length}개 · 저장 ${bat99Txt(sum/bats.length)}<small>${h.pwS&&h.pwS.bat?`발전기가 멈춰서 배터리가 전력 ${h.pwS.sup}을 주는 중`:h.pwS&&h.pwS.gens?'발전기가 돌아서 충전 중':'발전기가 멈추면 배터리 하나에 전력 20'}</small></div>`;if(b)b.appendChild(d)}}}}catch(e){}return r}}

/* ---------- 이름표·누르기(④⑤⑥⑦ + 앉기) ---------- */
function side99(s){return s.in||typeof R97==='undefined'||R97.raw||typeof side97Ok!=='function'||side97Ok(s,P.x,P.z)}
{const _sl=sLabel;sLabel=function(s){
  if(SEAT99[s.t])return side99(s)?'🪑 앉기':null;
  if(HEAT99[s.t])return side99(s)?(typeof CK91!=='undefined'&&CK91.q.length?'🔥 굽는 중':'🔥 굽기'):null;
  if(s.t==='sign')return s.own?(s.txt99?'✏ 글 고치기':'✏ 글 쓰기'):null;
  if(s.t==='fnet'){const n=net99N(s);return n?`🐟 그물 걷기 · ${n}마리`:`🕸 그물 · ${Math.max(1,Math.ceil(net99Next(s)/60e3))}분 뒤`}
  if(s.t==='battery')return s.own?`🔋 배터리 · ${bat99Txt(s.bc||0)}`:null;
  return _sl.apply(this,arguments)}}
for(const k in SEAT99)if(typeof SIDE97!=='undefined'&&BUILDS[k])SIDE97.noback[k]=1;
for(const k in HEAT99)if(typeof SIDE97!=='undefined'&&BUILDS[k])SIDE97.face[k]=1;
{const _it=interact;interact=function(){const t=target;
  if(t&&t.k==='sit99'){if(inp.actEdge)sit99Up();return}
  if(t&&t.k==='s'&&t.s){const s=t.s;
   if(isGate99(s)&&!s.in){if(inp.actEdge)gate99Toggle(s);return}
   if(SEAT99[s.t]){if(inp.actEdge)sit99Down(s);return}
   if(HEAT99[s.t]){if(inp.actEdge){openPanel('cook');sfx(300,.06)}return}
   if(s.t==='sign'&&s.own){if(inp.actEdge){SIGN99.cur=s;openPanel('sign99')}return}
   if(s.t==='fnet'){if(inp.actEdge)net99Take(s);return}
   if(s.t==='battery'){if(inp.actEdge)toast(`🔋 저장 ${bat99Txt(s.bc||0)} / 4시간 · 전기 배선한 집 구역에서 발전기가 돌면 충전, 멈추면 전력 20을 줘요`);return}}
  return _it.apply(this,arguments)}}

/* ================= ⑧ 설명 글 정리 ================= */
const D99={
 bench:'제작 칸에서 총·수류탄 같은 것을 만들고, 텐트를 집으로 업그레이드해요',
 bench2:'작업대처럼 제작·업그레이드를 하고, [🔧 부착물]에서 총에 부착물을 달아요. 텐트·집 안에 놓아요',
 kit_bench2:'텐트·집 안에 놓아요. 작업대처럼 제작·업그레이드를 하고, [🔧 부착물]에서 총에 부착물을 달아요',
 fnet:'바닷가·강가 물 위에 쳐 두면 8분마다 물고기가 한 마리씩 걸려요(4마리까지). 바짝 붙어 [그물 걷기]',
 kit_fnet:'바닷가·강가 물 위에 쳐 두면 8분마다 물고기가 한 마리씩 걸려요(4마리까지). 바짝 붙어 [그물 걷기]',
 rod_lucky:'네잎클로버 부적이 달린 낚싯대. 입질이 4~8초로 빠르고, 던져도 물고기 떼가 흩어지지 않아요',
 garden:'3×3 나무 텃밭 상자. 위에 씨앗을 심으면 20% 빨리 자라요',kit_garden:'3×3 나무 텃밭 상자. 위에 씨앗을 심으면 20% 빨리 자라요. 가방에서 눌러 놓아요',
 stove:'무쇠 난로. 모닥불처럼 굽고, 옆에 있으면 추위를 안 타요',kit_stove:'무쇠 난로. 모닥불처럼 굽고, 옆에 있으면 추위를 안 타요. 밖에도, 텐트·집 안에도 놓아요',
 fireplace:'벽돌 벽난로. 모닥불처럼 굽고, 옆에 있으면 추위를 안 타요. 텐트·집 안에도 놓아요',kit_fireplace:'벽돌 벽난로. 모닥불처럼 굽고, 옆에 있으면 추위를 안 타요. 밖에도, 텐트·집 안에도 놓아요',
 oven_garden:'벽돌 화덕. 모닥불처럼 굽고, 옆에 있으면 추위를 안 타요',kit_oven_garden:'벽돌 화덕. 모닥불처럼 굽고, 옆에 있으면 추위를 안 타요. 밖에 놓아요',
 battery:'발전기가 돌 때 충전되고(4시간까지), 발전기가 멈추면 전력 20을 대신 줘요. 전기 배선한 집 구역에 놓아요',kit_battery:'발전기가 돌 때 충전되고(4시간까지), 발전기가 멈추면 전력 20을 대신 줘요. 전기 배선한 집 구역에 놓아요',
 sprinkler:'둘레 3.5m 안 밭이 20% 빨리 자라요(텃밭과 같이 쓰면 더 빨리)',kit_sprinkler:'둘레 3.5m 안 밭이 20% 빨리 자라요(텃밭과 같이 쓰면 더 빨리). 가방에서 눌러 놓아요',
 sign:'세워 두는 나무 표지판. 눌러서 글을 쓰면 위에 보여요',kit_sign:'세워 두는 나무 표지판. 눌러서 글을 쓰면 위에 보여요. 가방에서 눌러 놓아요',
 sofa:'푹신한 소파. 둘이 앉을 수 있어요. 텐트·집 안에도 놓아요',kit_sofa:'푹신한 소파. 둘이 앉을 수 있어요. 밖에도, 텐트·집 안에도 놓아요',
 chair:'나무 의자. 앉을 수 있어요. 텐트·집 안에도 놓아요',kit_chair:'나무 의자. 앉을 수 있어요. 밖에도, 텐트·집 안에도 놓아요',
 seat_bench:'바깥에 두는 긴 의자. 둘이 앉을 수 있어요',kit_seat_bench:'바깥에 두는 긴 의자. 둘이 앉을 수 있어요. 가방에서 눌러 놓아요',
 table_round:'둥근 탁자. 텐트·집 안에도 놓아요',kit_table_round:'둥근 탁자. 밖에도, 텐트·집 안에도 놓아요',
 vase:'꽃을 꽂은 병. 텐트·집 안에도 놓아요',kit_vase:'꽃을 꽂은 병. 밖에도, 텐트·집 안에도 놓아요',
 kit_turret:'자동 포탑 부품 상자. 작업대 제작 칸에 구리·반자동 소총·철 광석·티타늄과 함께 놓으면 자동 포탑이 돼요',
 coal:'까만 석탄 덩이. 제련기 연료(광석 2개분)로 쓰거나, 녹여서 석탄 주괴로 만들어요',
 salt:'하얀 소금. 모닥불에서 구울 때 같이 넣으면 양념 구이가 돼요(에너지 1.5배)',pepper:'통후추와 후추 갈이. 모닥불에서 구울 때 같이 넣으면 양념 구이가 돼요(에너지 1.5배)',sugar:'하얀 설탕 한 봉지. 모닥불에서 구울 때 같이 넣으면 양념 구이가 돼요(에너지 1.5배)',
 kit_paintbench:'페인트로 둘레 내 물건을 칠하는 작업대. 밖에도, 텐트·집 안에도 놓아요',paintbench:'페인트로 둘레 내 물건을 칠하는 작업대. 밖에도, 텐트·집 안에도 놓아요',
 gp_wstock:'나무로 깎은 총 개머리판. 작업대 제작 칸에서 총 키트·포신과 맞춰 총을 만들어요',gp_sstock:'가볍고 튼튼한 강철 개머리판. 작업대 제작 칸에서 총 키트·포신과 맞춰 총을 만들어요',
 bait_worm:'꿈틀거리는 지렁이. 가방에서 누르면 5분 동안 영웅·전설 물고기가 1.5배 잘 걸려요',bait_shrimp:'얼음에 담은 새우. 가방에서 누르면 3분 동안 입질이 20% 빨라요',
 gp_rbarrel:'길고 가는 소총 총열. 작업대 제작 칸에서 개머리판·총 키트와 맞춰 총을 만들어요',gp_sbarrel:'굵은 산탄총 총열. 작업대 제작 칸에서 개머리판·총 키트와 맞춰 총을 만들어요'};
function desc99(){const strip=d=>String(d).replace(/\s*\((?:임시[:：][^)]*|[^()]*임시)\)/g,'').replace(/\s*\(임시\)/g,'').replace(/ \./g,'.').trim();
 for(const k in ITEMS){const it=ITEMS[k];if(D99[k]){it.d=D99[k];continue}if(it.d)it.d=strip(it.d);
  if(/^gkit_/.test(k)){const g=k.slice(5),gn=ITEMS[g]?ITEMS[g].n:it.n.replace(/ 키트$/,'');it.d=`${gn} 부품 상자. 작업대 제작 칸 윗줄에 개머리판·이 키트·포신을 나란히 놓으면 ${gn}${hasJong99(gn)?'이':'가'} 돼요`}
  if(/^paint_/.test(k))it.d=`${it.n} 한 통. 도색 작업대에서 내 물건을 이 색으로 칠해요`;
  if(it.ty==='plant'&&it.d)it.d=it.d.replace('섬에서 자라요',/^mush/.test(k)?'버섯 밭에서 자라요':'씨앗을 심어 길러요');
  if(it.ty==='kit'&&it.b&&BUILDS[it.b]&&BUILDS[it.b].gate)it.d=`${BUILDS[it.b].n}. 울타리에 이어 놓아요. 주인이 눌러서 열고 닫고, 닫혀 있으면 아무도 못 지나가요`;
  if(it.ty==='kit'&&!it.d&&it.b&&BUILDS[it.b])it.d=strip(BUILDS[it.b].d||BUILDS[it.b].n)}
 for(const k in BUILDS){const d=BUILDS[k];if(D99[k]){d.d=D99[k];continue}if(d.gate){d.d='주인이 눌러서 열고 닫아요. 닫혀 있으면 아무도 못 지나가요';continue}if(d.d)d.d=strip(d.d)}}
desc99();
/* 도움말: 틀린 줄(약탈자 무리·탐조등·가시 함정·건설 탭·몸이 식어요·권총탄 포탑·등대 8개 등)을 지금 규칙으로 */
function help99(){const L=opt.leftHand?'오른쪽':'왼쪽',Rt=opt.leftHand?'왼쪽':'오른쪽';return[
 `${L} 아래 조이스틱을 밀면 이동해요. 살짝 밀면 걷고 끝까지 밀면 달려요 (PC: WASD)`,
 `${Rt} 아래 조이스틱 가운데를 톡 = 바짝 붙은 대상과 상호작용(화면에서 그 대상을 톡 해도 돼요). 총·석궁·수류탄은 끌어서 조준하고 떼면 쏴요. 손도끼·전기톱은 끝까지 당기면 계속 휘둘러요. 낚싯대는 톡(꾹 누르면 감기)`,
 '나무는 손도끼·전기톱을 들어야 벨 수 있어요. 낚싯대를 들면 던지기만 돼요(배는 탈 수 있어요)',
 '항구마다 랜덤 자판기·일반 자판기·생선 자판기·재활용 쓰레기통이 있어요. 랜덤 자판기는 1시간마다 물건 5개가 바뀌고, 쓰레기통에서는 무엇이든 원래 가격의 20%로 팔아요',
 '키트·씨앗은 🎒 가방에서 누르면 놓을 준비가 돼요. 놓을 곳을 누르고 망치(오른쪽 조이스틱)를 톡. 철거는 가방의 [🔨 철거]',
 '울타리 문은 주인이 눌러서 열고 닫아요. 닫혀 있으면 아무도 못 지나가요',
 '텐트는 실제 12시간 뒤 사라져요. 안의 작업대에 나무 120개를 넣고 집으로 올리면 남아요',
 '물고기는 그림자가 맴도는 곳에서만 낚여요(8m 안, 물 밖에서). 등대 앞바다에선 영웅·전설이 나와요. 날생선은 모닥불·벽난로·화덕·난로에서 구워야 먹어요. 향신료를 같이 넣으면 양념 구이',
 '얕은 물에선 느려지고 깊은 물에선 헤엄쳐요. 헤엄치면 에너지가 줄고, 진한 파랑 깊은 바다에선 두 배로 줄어요',
 '겨울 섬에선 10초마다 에너지가 0.1칸씩 줄어요. 모닥불·난로 옆, 텐트·집 안은 따뜻해요',
 '발전기(기름 1통 = 4시간)는 전기 배선한 집 구역에서 전력 40을 줘요. 가로등·전기 장식·자동 포탑이 그 전기로 움직여요',
 '바다 위 등대에 불을 켜면 등대끼리 빠르게 오갈 수 있어요. 가운데 바위섬 동굴엔 광물과 거대 동굴게가 있어요',
 '쓰러지면 가방을 그 자리에 떨어뜨리고, 잠시 뒤 무작위 항구 앞에서 깨어나요. 지도의 보라색 점으로 가서 되찾아요',
 '⚡ 에너지는 10칸이에요. 맞거나 헤엄치면 줄고, 먹으면 차요. 텐트·집 안에서 쉬면 빨리 차요',
 '자동 저장돼요 (이 기기의 브라우저에만)']}
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);try{if(panel==='help'){const b=$('pbody');if(b)b.innerHTML=help99().map(s=>`<div class="row"><div class="tx" style="font-size:17px;font-weight:600">${s}</div></div>`).join('')}}catch(e){}return r}}
/* 집 업그레이드 끝 단계: '준비 중' → '가장 높은 단계' */
if(typeof upCard==='function'){const _uc=upCard;upCard=function(){return String(_uc.apply(this,arguments)).replace('다음 업그레이드는 준비 중이에요','가장 높은 단계예요')}}

/* ================= ⑨ 고급 낚싯대 얻는 곳 ================= */
if(typeof NPC94!=='undefined'){for(const id of['rod2','rod3'])if(ITEMS[id]&&!NPC94.fish.some(e=>e[0]===id))NPC94.fish.splice(1,0,[id,1])}
