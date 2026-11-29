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

/* ---------- ① 요리 30종 · 요리 도감 · 날물고기 먹기 없앰 ---------- */
for(const [id,n] of DISHES){if(ITEMS[id]){delete ITEMS[id];REMOVED.n[id]=n}}
{const i=DEXT.findIndex(d=>d[0]==='cook');if(i>=0)DEXT.splice(i,1)}
cookDexHtml=function(){return fishDexHtml()};
{const _ui=useItem;useItem=function(id){const it=ITEMS[id];if(it&&it.ty==='fish'){toast('🔥 모닥불에서 구워야 먹을 수 있어요');sfx(300,.06);return}return _ui.apply(this,arguments)}}

/* ---------- ② 굽기 ---------- */
const CK91={n:4,T:6,spice:['salt','pepper','sugar'],q:[],crops:['potato','grape','strawberry','avocado','wheat','tomato','onion','corn','cacao','chili','mush']};
const ck91Fish=()=>Object.keys(ITEMS).filter(k=>ITEMS[k].ty==='fish'&&!ITEMS[k].old&&ITEMS['c'+k]);
const ck91Base=id=>id==='meat'||CK91.crops.includes(id)||(ITEMS[id]&&ITEMS[id].ty==='fish'&&!ITEMS[id].old&&!!ITEMS['c'+id]);
const ck91Spice=id=>CK91.spice.includes(id);
const ck91Grill=id=>ITEMS[id]&&ITEMS[id].ty==='fish'?'c'+id:'gr_'+id;
const ck91Seas=id=>'ss_'+id;
/* 구운 것·양념한 것 아이템(먹으면 에너지; 값·에너지는 임시) */
for(const id of[...CK91.crops,'meat'])if(ITEMS[id]){const b=ITEMS[id],f=id==='meat'?24:Math.max(6,Math.min(30,Math.round((b.p||20)/3)));
 ITEMS['gr_'+id]={n:'구운 '+b.n,ty:'food',food:f,p:Math.round((b.p||20)*1.5),d:'모닥불에 구운 '+b.n+'. 에너지 +'+(f/10).toFixed(1).replace('.0','')+'칸'}}
for(const id of[...CK91.crops,'meat',...ck91Fish()]){const g=ITEMS[ck91Grill(id)];if(!g)continue;const f=Math.round(g.food*1.5);
 ITEMS[ck91Seas(id)]={n:'양념 '+g.n,ty:'food',food:f,p:Math.round((g.p||30)*1.5),d:'향신료를 넣어 구운 것. 에너지 +'+(f/10).toFixed(1).replace('.0','')+'칸'}}
CK91.ids=Object.keys(ITEMS).filter(k=>/^(gr_|ss_)/.test(k));
for(const k of CK91.ids)restrictedSupplyIds&&restrictedSupplyIds.add&&restrictedSupplyIds.add(k);   /* 자판기·보급에는 안 나와요(굽기로만) */
cookSlots.length=CK91.n;cookSlots.fill(null);
function ck91Result(slots){const ids=slots.filter(Boolean),bases=ids.filter(ck91Base),sp=ids.some(ck91Spice);return bases.map(b=>sp?ck91Seas(b):ck91Grill(b))}
cookResult=function(slots){return ck91Result(slots)[0]||null};
function ck91Left(){const now=Date.now();return CK91.q.map(e=>Math.max(0,(e.end-now)/1000))}
cookPanelHtml=function(){const res=ck91Result(cookSlots),counts=cookCounts(),full=cookSlots.every(Boolean),nb=cookSlots.filter(Boolean).length;
 const slots=cookSlots.map((id,i)=>id?`<button class="slot" aria-label="${ITEMS[id].n} 빼기" data-a="cookRemove" data-i="${i}" style="width:64px;height:64px">${invIcon(id)}</button>`:'<div class="slot bxe" aria-label="빈 칸" style="width:64px;height:64px"></div>').join('');
 const rows=bagList().filter(id=>ck91Base(id)||ck91Spice(id)).map(id=>{const left=invN(id)-(counts[id]||0);
  return `<div class="row">${invIcon(id)}<div class="tx">${ITEMS[id].n} ×${left}<small>${ck91Spice(id)?'향신료 · 같이 넣으면 양념 구이':'구울 수 있어요'}</small></div><button class="btn g" data-a="cookAdd" data-k="${id}" ${left<=0||full?'disabled':''}>넣기</button></div>`}).join('');
 const L=ck91Left(),q=CK91.q.map((e,i)=>`<div class="row">${invIcon(e.id)}<div class="tx">${ITEMS[e.id].n}<small>${i===0||L[i-1]<=0?'굽는 중 · ':'기다리는 중 · '}${Math.ceil(L[i])}초</small></div></div>`).join('');
 const msg=res.length?res.map(r=>ITEMS[r].n).join(' · '):nb?'구울 재료(물고기·작물·고기)를 넣어요':'가방에서 재료를 넣어요';
 return `<div class="sec" style="margin-top:0">굽기 칸 · ${nb}/${CK91.n} · 하나에 ${CK91.T}초 · 향신료(소금·후추·설탕)를 같이 넣으면 양념 구이</div><div class="grid" style="grid-template-columns:repeat(4,64px);justify-content:center;gap:10px;margin:6px 0 4px">${slots}</div>
 <div class="row"><div class="tx">${msg}<small>한 칸에 1개 · 넣은 것을 누르면 빼요</small></div><button class="btn" data-a="cookFinish" ${res.length?'':'disabled'}>🔥 굽기${res.length?' · '+res.length*CK91.T+'초':''}</button></div>
 ${q?'<div class="sec">모닥불 위</div>'+q:''}${rows||'<div class="sec">가방에 구울 재료가 없어요</div>'}`};
cookAction=function(action,b){if(panel!=='cook')return;
 if(action==='cookRemove'){cookSlots[+b.dataset.i]=null;return}
 const counts=cookCounts();
 if(action==='cookAdd'){const id=b.dataset.k,i=cookSlots.indexOf(null);if(i>=0&&(ck91Base(id)||ck91Spice(id))&&invN(id)>(counts[id]||0))cookSlots[i]=id;return}
 const res=ck91Result(cookSlots);if(!res.length||Object.entries(counts).some(([id,n])=>invN(id)<n))return;
 for(const [id,n] of Object.entries(counts))take(id,n);
 let t=Math.max(Date.now(),CK91.q.length?CK91.q[CK91.q.length-1].end:0);for(const r of res){t+=CK91.T*1000;CK91.q.push({id:r,end:t})}
 cookSlots.fill(null);sfx(260,.25,'sawtooth',.02,.5);toast(`🔥 굽기 시작 · ${res.length*CK91.T}초`);hudDirty=true};
function ck91Tick(){if(!CK91.q.length)return;const now=Date.now();let ch=0;
 while(CK91.q.length&&CK91.q[0].end<=now){const e=CK91.q.shift();give(e.id,1);if(S&&S.st)S.st.cook=(S.st.cook||0)+1;sfx(660,.08);sfx(990,.06,'sine',.03);toast(ITEMS[e.id].n+' 완성!');ch=1}
 if(ch&&typeof save==='function')save();if(panel==='cook'&&mode==='play'){const B=$('pbody'),sc=B?B.scrollTop:0;renderPanel();if(B)B.scrollTop=sc}}
setInterval(()=>{try{if(mode==='play')ck91Tick()}catch(e){console.error('91차 굽기',e)}},500);
{const _sl=sLabel;sLabel=function(s){if(s.t==='fire')return CK91.q.length?'🔥 굽는 중':'🔥 굽기';return _sl.apply(this,arguments)}}
/* 구운 것 그림: 그 재료 그림 + 구운 자국(양념은 하얀·빨간 알갱이) */
function ck91Icon(id,base,seas){const src=ICON[base];if(!src)return;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  x.drawImage(im,0,0,128,128);x.save();x.globalCompositeOperation='source-atop';x.fillStyle='rgba(120,55,15,.28)';x.fillRect(0,0,128,128);x.strokeStyle='rgba(60,25,8,.55)';x.lineWidth=7;
  for(const o of[-26,0,26]){x.beginPath();x.moveTo(30+o,96);x.lineTo(70+o,36);x.stroke()}x.restore();
  if(seas){for(let i=0;i<26;i++){const a=hash(i,3,91)*6.28,r=14+hash(i,5,91)*34;x.fillStyle=i%3?'#fffaf0':'#c8321e';x.beginPath();x.arc(64+Math.cos(a)*r,60+Math.sin(a)*r*.8,2.6,0,6.28);x.fill()}
   x.fillStyle='#fff';x.strokeStyle='#8a4a1e';x.lineWidth=4;x.beginPath();x.arc(104,24,15,0,6.28);x.fill();x.stroke();x.fillStyle='#c8321e';x.font='bold 20px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('✦',104,25)}
  ICON[id]=c.toDataURL()};im.src=src}
function ck91Icons(){for(const id of[...CK91.crops,'meat'])if(ITEMS['gr_'+id])ck91Icon('gr_'+id,id,0);
 for(const id of[...CK91.crops,'meat',...ck91Fish()]){const g=ck91Grill(id);if(!ITEMS[ck91Seas(id)])continue;const isF=ITEMS[id].ty==='fish';ck91Icon(ck91Seas(id),isF?g:id,1)}}
{const _mi=makeIcons;makeIcons=function(){const r=_mi.apply(this,arguments);setTimeout(()=>{try{ck91Icons()}catch(e){console.error('91차 그림',e)}},300);return r}}

/* ---------- ③ 총 탄퍼짐(쏠수록 넓어짐) ---------- */
const BL91={h:0,t:9,w:null};
{const _at=attack;attack=function(){const id=curId(),w=WEAP[id];if(!w||w.sp0==null||!w.ammo)return _at.apply(this,arguments);
 if(BL91.w!==id){BL91.w=id;BL91.h=0}const n0=invN(w.ammo),s0=w.spread;w.spread=(w.sp0+(w.sp1-w.sp0)*BL91.h)*Math.PI/360;let r;try{r=_at.apply(this,arguments)}finally{w.spread=s0}
 if(invN(w.ammo)<n0){BL91.h=Math.min(1,BL91.h+(w.fm==='burst'?.17:id==='smg'?.125:.1));BL91.t=0}return r}}

/* ---------- ④ 자동 포탑 ---------- */
const TUR91={hp:120,stun:60,range:8,elec:30};
if(BUILDS.turret){const B=BUILDS.turret;B.hp=TUR91.hp;B.elec=TUR91.elec;B.tur.range=TUR91.range;B.d=`전기 ${TUR91.elec}을 써서 사거리 ${TUR91.range}m 안의 적을 쏴요(탄알 필요 없음). 체력 ${TUR91.hp} · 다 맞으면 1분 기절했다가 다시 지켜요`}
if(ITEMS.turret_auto)ITEMS.turret_auto.d=BUILDS.turret.d;
const isTur91=s=>s&&BUILDS[s.t]&&BUILDS[s.t].tur&&s.t==='turret';
{const _pb=placeBuild;placeBuild=function(){TUR91.rm=bmode==='demo';try{return _pb.apply(this,arguments)}finally{TUR91.rm=false}}}
{const _rs=removeStruct;removeStruct=function(s){if(isTur91(s)&&(s.hp<=0||s.stun>0)&&!TUR91.rm){if(!(s.stun>0)){s.stun=TUR91.stun;s.hp=0;if(dist(s.x,s.z,P.x,P.z)<40)toast('💫 포탑이 기절했어요 · 1분 뒤 다시 일어나요');sfx(220,.25,'square',.03,.5)}return}return _rs.apply(this,arguments)}}
function tur91Tick(dt){for(const s of structs){if(!isTur91(s))continue;if(s.max!==TUR91.hp){s.max=TUR91.hp;s.hp=Math.min(s.hp,TUR91.hp)}
  if(s.stun>0){s.stun-=dt;s.ammo=0;if(s.head){s.head.rotation.x=lerp(s.head.rotation.x,.55,Math.min(1,dt*4))}
   if(s.stun<=0){s.stun=0;s.hp=TUR91.hp;if(dist(s.x,s.z,P.x,P.z)<40)toast('🛡 포탑이 다시 일어났어요');sfx(700,.08,'square',.03)}continue}
  s.ammo=s.pw?999:0}}
{const _sl=sLabel;sLabel=function(s){if(isTur91(s)){if(s.stun>0)return'💫 기절 '+Math.ceil(s.stun)+'초';if(s.own&&s.hp<s.max-1&&invN('wood')>0)return'수리';return s.pw?null:'⚡ 전기 필요'}return _sl.apply(this,arguments)}}
{const _ia=interact;interact=function(){const t=target;if(t&&t.k==='s'&&isTur91(t.s)&&!(t.s.own&&t.s.hp<t.s.max-1&&invN('wood')>0&&!(t.s.stun>0))){if(inp.actEdge)toast(t.s.stun>0?`💫 기절했어요 · ${Math.ceil(t.s.stun)}초 뒤 다시 지켜요`:t.s.pw?`🛡 작동 중 · 사거리 ${TUR91.range}m · 전기 ${TUR91.elec}`:`⚡ 전기 ${TUR91.elec}이 필요해요(전기 배선한 집 구역 + 기름 든 발전기)`);return}return _ia.apply(this,arguments)}}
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
{const _ie=intEnter;intEnter=function(s){if(s&&isZoneT(s.t)&&!pw91Ok(s)){if(!pw91House(s)){toast('⛺ 텐트는 주인만 들어갈 수 있어요');return}PW91.mode='in';PW91.s=s;PW91.buf='';openPanel('pw91');return}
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
