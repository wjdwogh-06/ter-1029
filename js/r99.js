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
function st99(){if(!S)return null;const R=S.r99||(S.r99={});R.g=R.g||{};return R}
const R99={placing:0};
const TRACK99=isGate99;
{const _pb=placeBuild;placeBuild=function(){R99.placing=1;try{return _pb.apply(this,arguments)}finally{R99.placing=0}}}
{const _as=addStruct;addStruct=function(s){const r=_as.apply(this,arguments);try{const o=r||s;if(o&&o.own&&S&&TRACK99(o)){const R=st99(),k=k99(o);
  if(R99.placing)delete R.g[k];
  if(R.g[k])o.open=1}}catch(e){console.error('99차 상태',e)}return r}}
/* 저장할 때 없어진 구조물의 상태는 지워요 */
{const _sv=save;save=function(){try{if(S&&S.r99&&mode==='play'){const live=new Set(structs.filter(s=>s.own).map(k99)),R=st99();for(const k in R.g)if(!live.has(k))delete R.g[k]}}catch(e){}return _sv.apply(this,arguments)}}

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
  if(s.open){const who=[P].find(e=>e&&!(e.hp<=0)&&!e.dead&&gate99In(s,e.x,e.z,.4));if(who){toast('문 사이에 누가 있어요');sfx(240,.06,'square',.03);return}}
  s.open=s.open?0:1;const R=st99();if(R){const k=k99(s);if(s.open)R.g[k]=1;else delete R.g[k]}
  P.rot=Math.atan2(s.x-P.x,s.z-P.z);P.a.play('Interact',{once:1,lock:.3,force:1,speed:1.6});sfx(s.open?330:250,.12,'triangle',.05,s.open?.6:.4);hudDirty=true;if(typeof save==='function')save()}
{const _sl=sLabel;sLabel=function(s){if(isGate99(s)&&!s.in){if(typeof R97!=='undefined'&&!R97.raw&&typeof side97Ok==='function'&&!side97Ok(s,P.x,P.z))return null;
   return s.own?(s.open?'🚪 문 닫기':'🚪 문 열기'):(s.open?null:'🔒 잠긴 문')}return _sl.apply(this,arguments)}}
/* 문짝: 울타리 문은 열림 상태를 따라, 그 밖의 문짝은 97차처럼 문 폭 안에 들어오면 */
lkGates=function(dt){const ps=[P];if(typeof NET!=='undefined'&&NET.on)NET.players.forEach(p=>{if(p.hp>0)ps.push(p)});const k=Math.min(1,dt*8);
 for(const s of structs){const d=s.lk&&s.lk.parts.door;if(!d||Math.abs(s.x-P.x)>45||Math.abs(s.z-P.z)>45)continue;const df=sdef(s);let t;
  if(isGate99(s))t=s.open?-1.5:0;else t=ps.some(p=>{const[lx,lz]=side97Loc(s,p.x,p.z);return Math.abs(lx)<=df.bx+.15&&Math.abs(lz)<2})?-1.5:0;
  if(Math.abs(t-d.rotation.y)>.002)d.rotation.y+=(t-d.rotation.y)*k}};

{const _it=interact;interact=function(){const t=target;if(t&&t.k==='s'&&t.s&&isGate99(t.s)&&!t.s.in){if(inp.actEdge)gate99Toggle(t.s);return}return _it.apply(this,arguments)}}

/* 도움말: 틀린 줄(약탈자 무리·탐조등·가시 함정·건설 탭·몸이 식어요·권총탄 포탑·등대 8개 등)을 지금 규칙으로 */
function help99(){const L=opt.leftHand?'오른쪽':'왼쪽',Rt=opt.leftHand?'왼쪽':'오른쪽';return[
 `${L} 아래 조이스틱으로 움직여요. ${Rt} 아래 조이스틱은 톡 = 바로 앞 물건 쓰기, 총은 끌어서 조준하고 떼면 쏴요`,
 '🎣 바닷가의 물고기 그림자에 낚싯대를 던져 잡고, 항구의 생선 자판기에 팔아 돈을 벌어요',
 '🥤 항구 자판기에서 텐트·울타리·총을 사요. 들판의 랜덤 자판기는 좋은 물건을 하나씩만 팔아요. 먼저 사는 사람이 임자',
 '🏠 텐트를 치면 내 구역이 생겨요. 안에서 [집 관리]로 집을 짓고 전기를 넣으면 자동 포탑을 세울 수 있어요',
 '💥 남의 집 문은 총이나 수류탄으로 부술 수 있어요. 들어가면 보관함의 절반까지 가져가요. 털린 집은 4시간 동안 못 털어요',
 '📦 보급지 상자는 15분마다, 야적장 특수 상자는 30분마다 다시 차요. 먼저 연 사람이 가져가요',
 '🪂 10분마다 보급 낙하 상자가 아무 데나 떨어져요. 지도의 주황 표시로 달려가요',
 '🛡 항구는 안전 구역이에요. 거기서 사람을 공격하면 내가 다쳐요',
 '☠ 쓰러지면 든 것을 모두 그 자리에 떨어뜨리고, 아무 항구에서 다시 시작해요. 보관 상자에 넣은 것은 안전해요']}
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);try{if(panel==='help'){const b=$('pbody');if(b)b.innerHTML=help99().map(s=>`<div class="row"><div class="tx" style="font-size:17px;font-weight:600">${s}</div></div>`).join('')}}catch(e){}return r}}

