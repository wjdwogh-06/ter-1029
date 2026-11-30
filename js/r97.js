/* 97차(디자인, 기획자 요청 11-30 18:16·18:33: '텐트 들어가기·문 여는 판정이 근처에만 있으면 되는 게 아니라 문 쪽이어야지',
   '보트도 설치도 안 되고', '기본 조작법·편의성 같은 너무 당연한 것들은 알아서')
   ① 문 쪽에서만: 텐트·집·산장·동굴은 문 앞(정면 +z, 문 폭 안)에서만 [들어가기], 낚시섬·식물섬 문은 문 폭 안(앞·뒤 어느 쪽이든),
      자판기·쓰레기통은 앞에서, 작업대·보관 상자·제련기·도색 작업대는 뒤에서는 안 돼요. 옆이나 뒤에 붙어 있으면 '🚪 문은 앞쪽' 안내.
      내가 놓은 울타리 문짝도 문 폭 안(앞·뒤 2m)에 들어와야 열려요(예전: 둘레 1.9m 네모 안이면 울타리 옆을 지나가도 열림).
   ② 배(카약·모터보트): 앞이 얕은 물이면 둘레 7m 안에서 띄울 수 있는 가장 가까운 물을 찾아 미리보기를 옮겨요(먼저 지금 방향, 안 되면 다른 방향).
   ③ 텐트·집 안에서 가방의 가구 키트를 누르면 '밖에 나가서 설치해요'로 막히던 것(가구 43종) → 바로 설치 모드. 설치 안내 글도 지금 조작으로.
   (기획자 11-30 19:00: 튜토리얼·당연한 조작법 설명은 안 해도 돼요 → 조작법 창·처음 안내 카드는 넣지 않음) */

/* ================= ① 문 쪽에서만 ================= */
const SIDE97={
 door:{lodge79:1.55,cave:1.9},   /* 문 폭 반(정면에서만). 집·텐트(df.home)는 1.25 */
 gate:{cgate:1,pgate:1},         /* 문 폭 안(앞·뒤) */
 face:{vend:1,pvend:1,fbuy:1,recycle:1,pv84r:1,pv84b:1,pv84g:1},   /* 앞에서 */
 noback:{bench:1,bench2:1,stash:1,smelter:1,paintbench:1}           /* 뒤에서는 안 돼요 */
};
function side97Kind(s){if(!s)return null;const df=sdef(s);if(df&&df.home&&!s.in)return'door';if(SIDE97.door[s.t])return'door';if(SIDE97.gate[s.t])return'gate';if(SIDE97.face[s.t])return'face';if(SIDE97.noback[s.t])return'noback';return null}
function side97Loc(s,x,z){const dx=x-s.x,dz=z-s.z,c=Math.cos(s.r||0),sn=Math.sin(s.r||0);return[dx*c-dz*sn,dx*sn+dz*c]}
/* 그 자리(x,z)에서 이 구조물을 써도 되는 쪽인가 */
function side97Ok(s,x,z){const k=side97Kind(s);if(!k)return true;const d=sdef(s),[lx,lz]=side97Loc(s,x,z);
 if(k==='door'){const hw=SIDE97.door[s.t]||1.25;return lz>=d.bz-.3&&Math.abs(lx)<=hw}
 if(k==='gate')return Math.abs(lx)<=d.bx-.05;
 if(k==='face')return lz>=d.bz*.2&&Math.abs(lx)<=d.bx+.75;
 if(k==='noback')return lz>=-d.bz*.25;
 return true}
const R97={hint:null,hintT:0,raw:0};
{const _sl=sLabel;sLabel=function(s){const r=_sl.apply(this,arguments);if(!r||R97.raw||!s)return r;if(s.in||INT.on&&!SIDE97.face[s.t])return r;
  if(curId()==='dhammer'&&/철거/.test(r))return r;return side97Ok(s,P.x,P.z)?r:null}}
function side97Msg(s){const k=side97Kind(s);return k==='door'?'🚪 문은 앞쪽이에요':k==='gate'?'🚪 문 앞으로 가요':k==='face'?'앞쪽에서 써요':'앞쪽으로 가요'}
/* 바짝 붙었는데 쪽이 안 맞으면 안내(0.15초마다 찾음) */
function side97Find(){if(mode!=='play'||P.dead||bmode||busy||(typeof RIDE!=='undefined'&&RIDE.on)||target)return null;let best=null,bd=TREACH+.15;
 for(const s of structs){if(!side97Kind(s)||s.in&&!INT.on||Math.abs(s.x-P.x)>8||Math.abs(s.z-P.z)>8)continue;const g=sGap(P.x,P.z,s);if(g>bd)continue;
  if(side97Ok(s,P.x,P.z))continue;R97.raw=1;let lab=null;try{lab=sLabel(s)}finally{R97.raw=0}if(!lab)continue;bd=g;best=s}return best}
{const _up=updPlayer;updPlayer=function(dt){_up.apply(this,arguments);R97.hintT-=dt;if(R97.hintT<=0){R97.hintT=.15;R97.hint=side97Find()}}}
{const _df=drawFx;drawFx=function(dt){_df.apply(this,arguments);try{const s=R97.hint;if(!s||mode!=='play'||target||!structs.includes(s))return;const d=sdef(s),k=Math.max(.8,UIS*1.25);
  const p=scr(s.x,(s.m?s.m.position.y:groundY(s.x,s.z))+Math.min(3,1.2+(d.s||1)*.6),s.z);if(p[2])uiPill(fctx,side97Msg(s),p[0],p[1],12*k,UIC.brn||'#5B3D2B','#fff')}catch(e){}}}
/* 화면을 눌렀는데 쪽이 안 맞는 문·자판기면 '더 가까이' 대신 쪽 안내 */
{const _t=tap96;tap96=function(e){try{if(mode==='play'&&!P.dead&&!busy&&!(panel&&!sidePanel())){const g=groundAt(e.clientX,e.clientY);if(g){let b=null,bd=1.4;
   for(const s of structs){if(!side97Kind(s)||s.in&&!INT.on||Math.abs(s.x-g[0])>9||Math.abs(s.z-g[1])>9)continue;const q=sGap(g[0],g[1],s);if(q<bd){bd=q;b=s}}
   if(b&&sGap(P.x,P.z,b)<=TREACH+.2&&!side97Ok(b,P.x,P.z)){R97.raw=1;let lab=null;try{lab=sLabel(b)}finally{R97.raw=0}
    if(lab){const d=sdef(b);ftext(b.x,groundY(b.x,b.z)+Math.min(3,1.2+(d.s||1)*.6),b.z,side97Msg(b),'#fff3d6');sfx(300,.05,'sine',.03);return}}}}}catch(x){}
  return _t.apply(this,arguments)}}
/* 울타리 문짝: 문 폭 안(앞·뒤 2m)에 들어와야 열려요 */
lkGates=function(dt){const ps=[P];if(typeof NET!=='undefined'&&NET.on)NET.players.forEach(p=>{if(p.hp>0)ps.push(p)});const k=Math.min(1,dt*8);
 for(const s of structs){const d=s.lk&&s.lk.parts.door;if(!d||Math.abs(s.x-P.x)>45||Math.abs(s.z-P.z)>45)continue;const df=sdef(s);
  const t=ps.some(p=>{const[lx,lz]=side97Loc(s,p.x,p.z);return Math.abs(lx)<=df.bx+.15&&Math.abs(lz)<2})?-1.5:0;if(Math.abs(t-d.rotation.y)>.002)d.rotation.y+=(t-d.rotation.y)*k}};

/* ================= ② 배: 띄울 수 있는 가장 가까운 물 찾기 ================= */
const W97={key:'',t:0,res:null};
/* 98차(기획자 11-30 19:10: '배는 띄울 수 있게 해야지'): 배는 항구·수달섬 설치 금지 원 안 물에도 띄워요(부두·통통배·다른 구조물과 겹치는 건 그대로 안 돼요).
   등대 둘레 원은 그대로. 배를 들고 있을 땐 빨간 원을 안 보여요 */
const BOAT98_NOB={port:1,otter:1};
function boat98Free(b,fn){if(!b||!b.boat)return fn();const keep=NOB.slice();try{for(let i=NOB.length-1;i>=0;i--)if(BOAT98_NOB[NOB[i].k])NOB.splice(i,1);return fn()}finally{NOB.length=0;for(const n of keep)NOB.push(n)}}
/* 배 몸 전체(가로 3·세로 5점)가 다른 구조물(통통배 등)에 걸리면 안 돼요 — 원래 검사는 배 가운데 한 점만 봐서 긴 배 끝이 겹칠 수 있었어요 */
function boat98Hit(b,g){const c=Math.cos(g.r||0),sn=Math.sin(g.r||0);for(const s of structs){if(s.in||Math.abs(s.x-g.x)>9||Math.abs(s.z-g.z)>9)continue;const d=sdef(s);if(!d||d.pass)continue;
  for(let ax=-1;ax<=1;ax++)for(let az=-2;az<=2;az++){const lx=ax*b.bx,lz=az*b.bz/2,px=g.x+lx*c+lz*sn,pz=g.z-lx*sn+lz*c;if(inStruct(s,px,pz,.25))return true}}return false}
{const _gp=ghostPos;ghostPos=function(){const b=BUILDS[bmode];if(!b||!b.water||INT.on||bmode==='demo')return _gp.apply(this,arguments);
  const _g0=_gp;const _gpOk=function(){const g=boat98Free(b,()=>_g0.apply(this,arguments));if(g&&g.ok&&b.boat&&boat98Hit(b,g)){g.ok=false;g.why='다른 배·구조물과 겹쳐요'}return g};
  return W97run.call(this,b,_gpOk,arguments)}}
function W97run(b,_gp,args){
  const pr=_gp.apply(this,args);if(pr.ok||/재료|안에서|안에는/.test(pr.why||''))return pr;
  const R0=Math.max(b.bx,b.bz),dd=R0+1.6,bx=BPIN.on?BPIN.x:P.x+Math.sin(P.rot)*dd,bz=BPIN.on?BPIN.z:P.z+Math.cos(P.rot)*dd,k0=typeof BLD96!=='undefined'?BLD96.k:0;
  const key=[Math.round(bx*2),Math.round(bz*2),Math.round(P.x),Math.round(P.z),k0,bmode,BPIN.on?1:0].join(','),now=performance.now();
  if(W97.key===key&&now-W97.t<500)return W97.res?Object.assign({},W97.res):pr;
  const pin={on:BPIN.on,x:BPIN.x,z:BPIN.z};let best=null;const pts=[];
  for(let rr=.7;rr<=7.01;rr+=.7){const n=Math.max(8,Math.round(rr*7));for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=bx+Math.cos(a)*rr,z=bz+Math.sin(a)*rr;
   if(hAt(x,z)>-.3||dist(x,z,P.x,P.z)>15.5+R0||dist(x,z,P.x,P.z)<=R0+.6)continue;pts.push([x,z])}}
  const tryK=ks=>{for(const q of pts){for(const kk of ks){if(typeof BLD96!=='undefined')BLD96.k=kk;BPIN.on=1;BPIN.x=q[0];BPIN.z=q[1];const g=_gp.apply(this,args);if(g.ok)return g}}return null};
  try{best=tryK([k0]);if(!best)best=tryK([0,2,-2,1,-1,3,-3,4].filter(k=>k!==k0))}finally{BPIN.on=pin.on;BPIN.x=pin.x;BPIN.z=pin.z;if(typeof BLD96!=='undefined')BLD96.k=k0}
  W97.key=key;W97.t=now;W97.res=best;return best?Object.assign({},best):pr}
{const _u=updNoBuild;updNoBuild=function(){_u.apply(this,arguments);const b=BUILDS[bmode];if(b&&b.boat&&typeof nobG!=='undefined'&&nobG)nobG.visible=false}}

/* ================= ③ 가방 키트 → 설치 모드 ================= */
const BUILD97_TIP='🔨 놓을 곳을 누르고 망치(오른쪽 조이스틱)를 톡';
{const _p=primary;primary=function(k){const it=ITEMS[k];if(!it||it.ty!=='kit')return _p.apply(this,arguments);const bk=BUILDS[it.b];if(!bk)return _p.apply(this,arguments);
  closePanel();if(INT.on&&!bk.indoor&&!bk.inok){toast(jo(bk.n,'은','는')+' 밖에 나가서 설치해요');return}
  if(!INT.on&&bk.indoor){toast(jo(bk.n,'은','는')+' 텐트·집 안에서 설치해요. 들어가서 가방에서 눌러요');return}
  setBuild(it.b);toast(BUILD97_TIP)}}

/* ================= 98차: 일반 자판기에 텐트 ================= */
/* 기획자 11-30 19:10: '일반 자판기에 팔 수 있게' — 항구 일반 자판기·가게 빨간 자판기(같은 목록 basicVendStock, 88차)의 맨 앞에 텐트. 값은 원래 가격(ITEMS.kit_tent.p) */
if(typeof basicVendStock!=='undefined'&&ITEMS.kit_tent&&!basicVendStock.some(q=>q[0]==='kit_tent'))basicVendStock.unshift(['kit_tent']);
