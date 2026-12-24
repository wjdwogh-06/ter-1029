'use strict';
/* ===== 다 같이 겨루는 것: 보급 상자 · 보급 낙하 · 들판 랜덤 자판기 (111차, 기획자 12-24 20:22) =====
   '맵에 랜덤 자판기 몇 개를 두고 계속 경쟁하는 구도', '주기적으로 고정으로 나오는 보급 지역과 랜덤으로 떨어지는 보급 낙하선', 적정 60명 · 최대 80명.
   서버가 없어서 '언제·어디'는 시계(Date.now)와 hash로 정해 누구에게나 같고, '누가 먼저 가져갔나'는 약탈 기록(r107 acts)에 '@w' 줄로 남겨 모두가 봐요.
   같은 순간에 두 사람이 열어도 한 명만 가져가요(claim112). */
const W111={boxT:15*60e3,spT:30*60e3,dropT:10*60e3,vendT:30*60e3,vends:6,vendN:4,open:5,
 got:new Map(),sold:new Set(),src:null,n:0,cr:[],v:[],drop:null,plane:null,op:null,say:{}};

/* ---------- 함께 보는 기록 ---------- */
const w111Key=(k,a)=>k+'|'+a;
function w111Log(k,a){if(!S)return;S.w111=S.w111||{};S.w111[w111Key(k,a)]=Date.now();W111.got.set(w111Key(k,a),R107.uid||'me');
 if(R107.on&&R107.dbOk!==false){const seq=Math.max(Date.now(),R107.lastSeq+1);R107.lastSeq=seq;R107.log.push([seq,Math.floor(Date.now()/1000),'@w','w',k,a]);R107.logDirty=true;R107.nextA=Math.min(R107.nextA,performance.now()+100)}
 if(R106.on)r106Push(['w',k,a]);save()}
function w111Sync(){if(!S)return;const now=Date.now();S.w111=S.w111||{};for(const k in S.w111)if(now-S.w111[k]>2*3600e3)delete S.w111[k];
 for(const k in S.w111)if(!W111.got.has(k))W111.got.set(k,'me');
 if(R107.on&&W111.src!==R107.acts||W111.n!==R107.acts.size){W111.src=R107.acts;W111.n=R107.acts.size}
 for(const [id,A] of R107.acts)if(A&&Array.isArray(A.L))for(const e of A.L.slice(-120))if(e[2]==='@w'&&now/1000-e[1]<7200)W111.got.set(w111Key(e[4],String(e[5]).slice(0,60)),id)}
const w111Got=(k,a)=>W111.got.has(w111Key(k,a)),w111Mine=(k,a)=>!!(S.w111&&S.w111[w111Key(k,a)]);
{const _e=r106Ev;r106Ev=function(R,e){if(e[1]==='w'){if(typeof e[2]==='string'&&typeof e[3]==='string')W111.got.set(w111Key(e[2],e[3].slice(0,60)),R.id);return}return _e.apply(this,arguments)}}

/* ---------- 한 명만 (112차, 기획자: '상자 버그 고치고 한 명만 열 수 있게') ----------
   ① 같이 켜 둔 사람끼리: 'q'(내가 먼저!)를 알리고 0.45초 들어 봐요. 먼저 알린 사람, 거의 같으면 작은 숫자가 이겨요.
   ② db: claims/<이름> 문서를 잠그고(acquire) 이번 차례(ep) 주인이 없을 때만 내 이름을 적어요 → 방이 달라도 한 명만.
   못 물어봤으면(연결이 끊김) 열지 않고 다시 누르게 해요. */
const Q112={seen:new Map(),my:new Map(),busy:new Set()};
const q112Key=k=>k.replace(/[^A-Za-z0-9_\-:]/g,'_').slice(0,150);
{const _e=r106Ev;r106Ev=function(R,e){if(e[1]==='q'){const k=String(e[2]).slice(0,200),r=+e[3];if(!isFinite(r))return;Q112.seen.set(k,{r,t:performance.now()});const m=Q112.my.get(k);if(m&&r<m.r)m.lose=1;return}return _e.apply(this,arguments)}}
const q112Wait=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no({code:'slow'}),ms))]);
async function claim112(k,ep){const id=k+'#'+ep,sn=Q112.seen.get(id);if(sn&&performance.now()-sn.t<8000)return'lost';
 if(R106.on&&[...R106.peers.values()].some(q=>q.ok)){const m={r:Math.random(),lose:0};Q112.my.set(id,m);r106Push(['q',id,m.r]);await new Promise(r=>setTimeout(r,450));Q112.my.delete(id);if(m.lose)return'lost'}
 if(!R107.on||R107.dbOk===false||!R107.db)return'ok';
 try{const d=R107.db.doc('claims/'+q112Key(k));if(typeof d.acquire!=='function')return'ok';const a=await q112Wait(d.acquire({holder:R107.uid,ttlMs:4000}),5000);if(!a.acquired)return'lost';
  const s=await q112Wait(d.get(),5000),v=s.exists?s.data():null;if(v&&v.ep===ep&&v.by&&v.by!==R107.uid)return'lost';await q112Wait(d.set({ep,by:R107.uid}),5000);return'ok'}
 catch(e){const c=e&&e.code;if(c==='invalid_argument'||c==='not_granted'||c==='capability_disabled'||c==='capability_removed')return'ok';console.warn('112차 한 명만',c);return'slow'}}
/* 눌렀을 때: 이미 물어보는 중이면 무시, 이기면 ok() */
function once112(k,ep,ok,lost){const id=k+'#'+ep;if(Q112.busy.has(id))return;Q112.busy.add(id);claim112(k,ep).then(r=>{if(r==='ok')ok();else if(r==='slow')toast('연결이 느려요. 다시 눌러요');else{W111.got.set(w111Key(k[0],k[0]==='c'?k.slice(2)+':'+ep:ep),'?');toast(lost);sfx(240,.08,'square',.03)}}).catch(e=>console.error(e)).finally(()=>Q112.busy.delete(id))}
/* 남의 보관함·쓰러진 가방: 한 번에 한 사람만 뒤져요. still()이 참인 동안 자리를 이어 가고, 닫으면 곧 놓아줘요 */
function lease112(k,ok,still){if(Q112.busy.has(k))return;if(!R107.on||!R107.db||R107.dbOk===false){ok();return}const d=R107.db.doc('claims/'+q112Key(k));if(typeof d.acquire!=='function'){ok();return}Q112.busy.add(k);const get=ms=>q112Wait(d.acquire({holder:R107.uid,ttlMs:ms}),5000);
 get(9000).then(a=>{if(!a.acquired){toast('다른 사람이 뒤지는 중이에요');sfx(240,.08,'square',.03);return}ok();if(!still){setTimeout(()=>get(1000).catch(()=>{}),2500);return}
  const t=setInterval(()=>{if(still())get(9000).catch(()=>{});else{clearInterval(t);setTimeout(()=>get(1000).catch(()=>{}),1500)}},4000)}).catch(e=>{if(e&&e.code==='invalid_argument')ok();else toast('연결이 느려요. 다시 눌러요')}).finally(()=>Q112.busy.delete(k))}

/* ---------- 보급 상자: 정해진 시각마다 다시 차고, 먼저 연 사람이 가져가요 ---------- */
const w111Per=s=>sdef(s).loot===4?W111.spT:W111.boxT;
const w111Ep=s=>s.ep111||Math.floor(Date.now()/w111Per(s));
const w111Id=s=>s.li+':'+w111Ep(s);
function boxGet(s){if(!S.box)S.box={};const b=S.box[s.li];if(b&&b.d!==w111Ep(s)){delete S.box[s.li];return null}return b||null}
function w111State(s){const b=boxGet(s),l=boxLeft(b);if(l&&Date.now()-b.at<60e3)return'mine';return b||w111Got('c',w111Id(s))?'gone':'full'}
function boxOpen(s,won){const st=w111State(s);if(st==='gone'){toast('누가 먼저 열었어요');return}
 if(st==='full'){if(!won&&sdef(s).loot===4&&!(W111.op&&W111.op.s===s&&W111.op.t<=0)){if(!W111.op||W111.op.s!==s){W111.op={s,t:W111.open,x:P.x,z:P.z,hp:S.hp};sfx(300,.1,'square',.04);P.a.play('Interact',{force:1})}return}
  if(!won){W111.op=null;const ep=w111Ep(s);once112('c-'+s.li,ep,()=>{if(structs.includes(s)&&w111State(s)==='full'&&w111Ep(s)===ep&&!P.dead&&dist(P.x,P.z,s.x,s.z)<6)boxOpen(s,1)},'누가 먼저 열었어요');return}
  W111.op=null;const got=lootGen(s),c=Array(20).fill(null),free=[...Array(20).keys()];for(const k in got){const j=free.splice(Math.random()*free.length|0,1)[0];c[j]=[k,got[k]]}
  S.box[s.li]={d:w111Ep(s),at:Date.now(),c};w111Log('c',w111Id(s));const d=sdef(s);if(s.m&&s.m.children[0]&&GEO[d.og])s.m.children[0].geometry=GEO[d.og];
  P.a.play('PickUp',{once:1,lock:.5,force:1});jingle(d.loot===4?[659,880,1175]:[659,880])}
 else sfx(520,.05,'sine',.03);BOX.s=s;BOX.msg='';openPanel('box')}
/* 특수 상자는 5초 동안 옆에서 버텨야 열려요. 움직이거나 맞으면 처음부터 */
function w111OpTick(dt){const o=W111.op;if(!o)return;if(P.dead||!structs.includes(o.s)||dist(P.x,P.z,o.x,o.z)>.8||S.hp<o.hp-.5||w111State(o.s)!=='full'){W111.op=null;toast('📦 상자 열기가 끊겼어요');return}
 o.hp=Math.max(o.hp,S.hp);const a=Math.ceil(o.t);o.t-=dt;if(Math.ceil(o.t)!==a)sfx(420+(W111.open-a)*60,.05,'square',.03);if(o.t<=0&&!Q112.busy.has('c-'+o.s.li+'#'+w111Ep(o.s)))boxOpen(o.s)}
{const _sl=sLabel;sLabel=function(s){const d=sdef(s);if(d.loot&&s.li!=null){if(s.gone111)return null;return w111State(s)==='gone'?null:W111.op&&W111.op.s===s?`여는 중… ${Math.max(1,Math.ceil(W111.op.t))}`:d.loot===4?'열기 (5초)':'열기'}return _sl.apply(this,arguments)}}
function w111Show(s,on){if(on===!s.gone111)return;const y=s.m?s.m.position.y:0;if(on){s.gone111=0;s.x=s.ox111;s.z=s.oz111;if(s.m){s.m.visible=true;const d=sdef(s);if(s.m.children[0]&&GEO[d.g])s.m.children[0].geometry=GEO[d.g]}}
 else{s.gone111=1;s.ox111=s.x;s.oz111=s.z;if(target&&target.s===s)target=null;if(panel==='box'&&BOX.s===s){closePanel();toast('보급 상자가 사라졌어요')}if(s.m)s.m.visible=false}
 if(dist(s.ox111||s.x,s.oz111||s.z,P.x,P.z)<60)puff(s.ox111,y+.6,s.oz111,on?0xffffff:0xd9c9a4,8,.7);if(!on)s.x+=9000}
let w111T=0;
function w111CrTick(){for(const s of structs){if(s.li==null||!sdef(s).loot)continue;w111Show(s,w111State(s)!=='gone')}}

/* ---------- 알림(모두 같은 시각) ---------- */
const w111Dir=(x,z)=>{const a=Math.atan2(x-P.x,-(z-P.z)),n=['북','북동','동','남동','남','남서','서','북서'][Math.round(a/(Math.PI/4)+8)%8];return`${n}쪽 ${Math.round(dist(x,z,P.x,P.z)/10)*10}m`};
function w111Say(k,ep,t){if(W111.say[k]===ep)return;const first=W111.say[k]===undefined;W111.say[k]=ep;if(first&&k!=='drop')return;toast(t);if(R106.on)r106Say(t,'#ffd27a');sfx(740,.12,'sine',.05);sfx(988,.16,'sine',.04)}

/* ---------- 보급 낙하: 10분마다 비행기가 지나가며 상자 하나를 아무 데나 떨어뜨려요 ---------- */
const DROP111={fly:60e3,fall:90e3};   /* 칸이 시작하면 알림 → 60초 뒤 떨어뜨림 → 90초에 땅 */
function drop111At(ep){for(let k=0;k<400;k++){const x=90+hash(ep,k,1111)*760,z=130+hash(k,ep,1112)*660;if(hAt(x,z)<1||Math.abs(hAt(x+2,z)-hAt(x-2,z))>.3||riverD(x,z)<9||mesaAt(x,z,4))continue;
  if(PORT_SAFE.some(q=>dist(q[0],q[1],x,z)<q[2]+25)||SUPS.some(q=>dist(q.x,q.z,x,z)<30))continue;let ok=true;const cx=(x/CELL)|0,cz=(z/CELL)|0;
  for(let j=-2;j<=2&&ok;j++)for(let i=-2;i<=2;i++){const o=objs.get((cz+j)*CN+cx+i);if(o&&dist(o.x,o.z,x,z)<2.6){ok=false;break}}if(ok)return{x,z,a:hash(ep,7,1113)*Math.PI*2}}return null}
function drop111Geo(){if(GEO.w111_plane)return;const W=0xece6d6,O=0xd9632f,D=0x3c414d,p=[pt(cyl(1.15,1.15,8,14),W,[0,0,0],[Math.PI/2,0,0]),pt(new THREE.SphereGeometry(1.15,14,10),O,[0,0,4],0,[1,1,1.3]),pt(cone(1.15,4,14),W,[0,.35,-6],[-Math.PI/2,0,0],[1,1,.8]),
  pt(lkRb(15,.22,2.1,.08,.05),O,[0,1.05,.8]),pt(lkRb(5.4,.18,1.3,.06,.04),O,[0,.7,-7]),pt(lkRb(.2,2.3,1.6,.06,.04),O,[0,1.7,-7]),pt(box(1.7,.5,.6),0x8fc4d8,[0,.62,4.2])];
  for(const s of[-1,1])p.push(pt(cyl(.42,.36,1.9,12),D,[s*3.1,.85,1.9],[Math.PI/2,0,0]),pt(box(.16,2.4,.06),0x5a616a,[s*3.1,.85,2.95]));let g=mg(p);lkSmooth(g,40);GEO.w111_plane=g;
  const q=[];for(let i=0;i<10;i++){const s=new THREE.SphereGeometry(2.3,4,6,i*Math.PI/5,Math.PI/5,0,Math.PI*.46);q.push(pt(s,i%2?0xf4efe2:0xd9632f,[0,3.4,0],0,[1,.8,1]))}
  for(let i=0;i<6;i++){const a=i*Math.PI/3;q.push(lkRod([Math.cos(a)*2.2,3.75,Math.sin(a)*2.2],[Math.cos(a)*.4,.9,Math.sin(a)*.4],.02,0xe8e2d2,4))}g=mg(q);GEO.w111_chute=g}
const PL111={k:'drop',n:'보급 낙하',x:-99,z:-99,c:'#ff3b30'};
function drop111Tick(){const now=Date.now(),ep=Math.floor(now/W111.dropT),t=now-ep*W111.dropT;let D=W111.drop;
 if(!D||D.ep!==ep){if(D){if(D.s&&structs.includes(D.s)){w111Show(D.s,true);removeStruct(D.s)}for(const m of[D.plane,D.box])if(m)scene.remove(m)}const q=drop111At(ep);W111.drop=D={ep,q};}
 const q=D.q;if(!q)return;const id='ad:'+ep,gone=w111Got('c',id)&&!(D.s&&w111State(D.s)==='mine');
 if(gone){PL111.x=-99;if(!D.over){D.over=1;if(D.s&&t>DROP111.fall+5000)toast('🪂 보급 낙하 상자를 누가 가져갔어요')}}else{PL111.x=q.x;PL111.z=q.z}
 if(t<DROP111.fall)w111Say('drop',ep,`🪂 보급 낙하! ${w111Dir(q.x,q.z)} · 지도의 빨간 표시`);
 drop111Geo();
 if(t<DROP111.fall+20e3){const k=(t-DROP111.fly)/1000,sx=Math.sin(q.a),sz=Math.cos(q.a),X=q.x+sx*k*22,Z=q.z+sz*k*22,on=dist(X,Z,P.x,P.z)<230;if(!D.plane){D.plane=mesh(GEO.w111_plane,MATT);D.plane.rotation.y=q.a;scene.add(D.plane)}D.plane.visible=on&&!INT.on;D.plane.position.set(X,10.5,Z)}
 else if(D.plane){scene.remove(D.plane);D.plane=null}
 if(t>=DROP111.fly&&t<DROP111.fall){const k=(t-DROP111.fly)/(DROP111.fall-DROP111.fly);if(!D.box){D.box=mesh(GEO.pl_spcrate,MATT);D.box.add(mesh(GEO.w111_chute,PLM2()));scene.add(D.box)}
  D.box.position.set(q.x+Math.sin(now/900)*.8*(1-k),hAt(q.x,q.z)+10.5*(1-k),q.z);D.box.rotation.y=now/2600}
 else if(t>=DROP111.fall){if(D.box){scene.remove(D.box);D.box=null;if(dist(q.x,q.z,P.x,P.z)<70){puff(q.x,hAt(q.x,q.z)+.4,q.z,0xd9c9a4,14,1.1);sfx(90,.25,'sine',.09)}}
  if(!D.s&&!gone){D.s=addStruct({t:'spsupply',x:q.x,z:q.z,r:q.a%1.2-.6,hp:1e9});D.s.li='ad';D.s.ep111=ep}}}
/* 떨어진 상자 위로 연기 기둥(멀리서 보여요) */
function drop111Smoke(){const D=W111.drop;if(!D||!D.s||D.s.gone111||INT.on)return;const s=D.s;if(dist(s.x,s.z,P.x,P.z)>95)return;puff(s.x,hAt(s.x,s.z)+1.4,s.z,0xff8a3d,1,1.6)}

/* ---------- 들판 랜덤 자판기: 항구 밖 길가 여섯 곳, 30분마다 네 가지, 하나씩만 ---------- */
function vend111Sites(){const C=[];for(const r of ROADS)for(let i=6;i<r.p.length-6;i+=3){const a=r.p[i-1],b=r.p[i+1],l=dist(a[0],a[1],b[0],b[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;
  for(const s of[1,-1]){const x=r.p[i][0]+nx*s*5.2,z=r.p[i][1]+nz*s*5.2,h=hAt(x,z);if(h<1.02||Math.abs(hAt(x,z+2)-h)>.15||Math.abs(hAt(x+1.5,z)-h)>.15||riverD(x,z)<12||mesaAt(x,z,5)||pathD(x,z+1.4)<2.6)continue;
   if(PORT_SAFE.some(q=>dist(q[0],q[1],x,z)<q[2]+45)||SUPS.some(q=>dist(q.x,q.z,x,z)<42))continue;C.push([x,z])}}
 const O=[];while(O.length<W111.vends&&C.length){let b=null,bd=-1;for(const q of C){let d=O.length?1e9:hash(q[0]|0,q[1]|0,1115)*100;for(const o of O)d=Math.min(d,dist(o[0],o[1],q[0],q[1]));if(d>bd){bd=d;b=q}}if(O.length&&bd<90)break;O.push(b)}return O}
function vend111Place(){W111.v=vend111Sites().map(([x,z],i)=>{const s=addStruct({t:'vend',x,z,r:0,pi:100+i,hp:1e9});CLEARS.push([x,z+.8,3]);PLACES.push({k:'vend',n:'랜덤 자판기',x,z,c:'#b065e0'});return s})}
{const _bs=buildSupply;buildSupply=function(){const r=_bs.apply(this,arguments);try{vend111Place();PLACES.push(PL111)}catch(e){console.error('들판 자판기',e)}return r}}
NOB_N.vend='자판기 둘레';{const _bn=buildNoBuild;buildNoBuild=function(){_bn.apply(this,arguments);for(const s of W111.v)NOB.push({k:'vend',x:s.x,z:s.z,r:7})}}
VEND.per=W111.vendT;VEND.n=W111.vendN;
vendItems=function(pi,now){const hr=Math.floor((now||Date.now())/VEND.per),out=[],L=CAT.rare.slice();for(let i=0;i<VEND.n;i++){let t=0;for(const q of L)t+=q[2];let r=hash(hr,pi*131+i,77)*t;let b=L[0];for(const q of L){r-=q[2];if(r<=0){b=q;break}}out.push(b[0]);L.splice(L.indexOf(b),1)}return out};
const vend111Id=(pi,k)=>pi+':'+Math.floor(Date.now()/VEND.per)+':'+k;
function vend111Html(){const mn=Math.ceil(vendLeft()/60000);return`<div class="sec" style="margin-top:0">하나씩만 팔아요 · <span id="vLeft">다음 교체까지 ${mn}분</span></div>`+vendItems(VENDAT).map(k=>{const it=ITEMS[k],sold=w111Got('v',vend111Id(VENDAT,k)),has=it.one&&invN(k),ok=!sold&&!has&&S.coins>=it.p;
  return`<div class="row"${sold?' style="opacity:.5"':''}>${invIcon(k)}<div class="tx">${it.n}<small>${it.d}</small></div><button class="btn" data-a="v111" data-k="${k}" ${ok?'':'disabled'}>${sold?'품절':has?'보유 중':it.p+' 동전'}</button></div>`}).join('')}
{const _rp=renderPanel;renderPanel=function(){_rp.apply(this,arguments);if(panel==='vend')$('pbody').innerHTML=vend111Html()}}
$('pbody').addEventListener('click',e=>{const b=e.target.closest('[data-a="v111"]');if(!b||b.disabled||panel!=='vend')return;const k=b.dataset.k,it=ITEMS[k];if(!it||!vendItems(VENDAT).includes(k)){toast('자판기 물건이 바뀌었어요');renderPanel();return}
 if(w111Got('v',vend111Id(VENDAT,k)))toast('누가 먼저 사 갔어요');else if(!bagHas(k)){bagFullMsg();return}else if(S.coins<it.p)toast('동전이 모자라요');else{const id=vend111Id(VENDAT,k);once112('v-'+VENDAT+'-'+k,id,()=>{if(S.coins<it.p||!bagHas(k)||w111Got('v',id))return;S.coins-=it.p;give(k,1);w111Log('v',id);sfx(880,.07);sfx(1320,.05,'sine',.03);toast(`${it.n} 샀어요`);hudDirty=true;if(panel==='vend')renderPanel()},'누가 먼저 사 갔어요');return}renderPanel()});

/* ---------- 매 장면 ---------- */
{const _ue=updEnv;updEnv=function(dt){const r=_ue.apply(this,arguments);if(mode!=='play'||!S)return r;try{w111OpTick(dt||0);drop111Tick();w111T-=dt||0;if(w111T<=0){w111T=.5;w111Sync();w111CrTick();drop111Smoke();
   const now=Date.now(),b=Math.floor(now/W111.boxT),s=Math.floor(now/W111.spT),v=Math.floor(now/W111.vendT);w111Say('sp',s,'⭐ 야적장 특수 보급이 다시 찼어요 · 랜덤 자판기도 바뀌었어요');if(b!==s*2)w111Say('box',b,'📦 보급지 상자가 다시 찼어요');else W111.say.box=b}}
  catch(e){if(!W111.err){W111.err=1;console.error('111차 세계',e)}}return r}}
