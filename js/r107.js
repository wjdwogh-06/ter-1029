'use strict';
/* ===== 107차(규칙): 같이 하기 — 나가도 집이 그대로 · 약탈 · 쓰러진 사람 가방 줍기 =====
   기획자(12-04 17:36): '다 적용해 봐, 그리고 집이 사라지는 게 말이 되니, 재접속하면…'.
   106차는 지금 같이 켜 둔 사람끼리만 지은 것을 보여 줘서, 주인이 나가면 집이 다른 화면에서 사라졌어요.
   107차는 게임 링크의 db(저장되는 공유 데이터)에 사람마다 '기지' 한 장을 두어서, 주인이 꺼져 있어도·다시 켜도 그대로 보여요.
   - bases/<내 id> : 내가 지은 것(집 안 물건 포함)·보관함·쓰러진 가방·집 비밀번호(해시)·받은 약탈 확인(ack). 나만 써요.
   - acts/<내 id>  : 내가 남의 기지에 한 일(부숨·보관함에서 가져감·가방 주움). 나만 써요. 모두가 읽고 그만큼 빼서 보여 줘요.
     주인이 들어오면 자기 기지에 그대로 반영하고(부서진 것 치움·보관함/가방에서 뺌) ack 를 올려요 → 한 사람이 그 줄을 지워요.
   - db 에 쓰려면 게임 링크에 '참여(Contributor)' 이상으로 초대돼 있어야 해요. 보기(Viewer)·공개 링크 손님은 106차처럼 같이 켜 둔 동안만 보이고 약탈은 못 해요.
   - db 가 없으면(로그인 안 함) 아무것도 바뀌지 않아요(혼자 하기).
   약탈 규칙(이미 있는 규칙을 남의 기지에도 그대로):
   ① 남이 놓은 설치물(텐트·집·포탑·밭 빼고)은 총으로 체력 300을 깎아 부술 수 있어요(95차) → 부서진 건 주인이 꺼져 있어도 계속 없어요.
   ② 텐트·집은 문을 부수고 들어가요(raid111.js).
   ③ 친구 집은 6자리 비밀번호를 맞히면 들어가요(91차). 3번 틀리면 20초 기다려요. 비밀번호는 해시로만 저장해요.
   ④ 보관 상자: 밖에 둔 상자는 언제든, 집 안 상자는 들어가서 털어요. 절반까지·보호 시간은 raid111.js(보관함은 사람마다 하나).
   ⑤ 쓰러진 사람의 가방은 누구나 주울 수 있어요(먼저 줍는 사람이 가져가요).
   ⑥ 자동 포탑: 전기가 들어오는 남의 포탑은 사거리(8m) 안의 다른 사람을 쏴요(맞는 사람 화면이 판정, 안전 구역 안은 안 쏴요). 총으로 체력 120을 깎으면 1분 기절(91차). */
const R107={on:false,db:null,user:null,uid:null,dbOk:null,canW:null,err:'',
 bases:new Map(),acts:new Map(),lb:false,la:false,t0:0,logInit:false,
 rend:new Map(),bags:new Map(),turs:[],
 log:[],lastSeq:0,logDirty:false,aSig:'',wA:false,nextA:0,
 bSig:'',wB:false,nextB:0,nextT:0,nextP:0,
 dirty:true,rdirty:true,cx:null,cz:null,R:150,
 raid:0,sync:0,pwc:new Map(),lost:new Map(),st:null,tries:new Map(),ackMerged:false,b106clr:false,warnW:0,
 IT:60000,TCD:.5,turWarn:0,MAXL:1800};
DECO.r107bag={g:'sack',s:9,bx:.45,bz:.45,pass:1,n:'가방'};

const r107Hex=u=>Array.from(u,b=>b.toString(16).padStart(2,'0')).join('');
function r107Unhex(h){const o=new Uint8Array(h.length>>1);for(let i=0;i<o.length;i++)o[i]=parseInt(h.substr(i*2,2),16);return o}
async function r107Pbk(pw,salt){const c=window.crypto&&crypto.subtle;if(!c)throw new Error('no crypto');
 const key=await c.importKey('raw',new TextEncoder().encode(String(pw)),'PBKDF2',false,['deriveBits']);
 const bits=await c.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:r107Unhex(salt),iterations:R107.IT},key,128);return r107Hex(new Uint8Array(bits))}
function r107Items(o){const r={};if(!o||typeof o!=='object'||Array.isArray(o))return r;let n=0;for(const k in o){if(++n>80)break;if(!ITEMS[k])continue;const v=Math.floor(+o[k]);if(v>0&&v<1e7)r[k]=v}return r}
const r107Key=s=>s.t+'@'+Math.round(s.x*10)+'@'+Math.round(s.z*10)+(s.in?'@'+s.hk:'');
const r107Name=()=>{let n=typeof R106!=='undefined'&&R106.name;if(!n)try{n=r106Clean(localStorage.getItem('fi_name'),12)}catch(e){}return n||'생존자'};
const r107Center=()=>INT.on&&INT.ret?INT.ret:{x:P.x,z:P.z};
function r107Born(){if(!S.r107born)S.r107born=Math.random().toString(36).slice(2,10);return S.r107born}

/* ---------- 켜기 ---------- */
function r107Boot(){if(window.MP)return;let n=0;const go=()=>{const c=window.claude;
  if(c&&typeof c.use==='function'){Promise.all([Promise.resolve().then(()=>c.use('db')),Promise.resolve().then(()=>c.use('user'))]).then(([db,user])=>{if(db&&user)r107Start(db,user)}).catch(()=>{});return}
  if(++n<45)setTimeout(go,300)};go()}
async function r107Start(db,user){if(R107.on||window.MP)return;let uid=null;try{uid=await user.id()}catch(e){}
 if(typeof uid!=='string'||!uid||uid.length>180||!/^[A-Za-z0-9_\-.~:@+]+$/.test(uid))return;
 try{db.doc('bases/'+uid);db.doc('acts/'+uid)}catch(e){return}
 R107.db=db;R107.user=user;R107.uid=uid;R107.on=true;R107.t0=performance.now();
 try{const c=await user.can('data.write');if(c===false){R107.canW=false;R107.dbOk=false}else if(c===true)R107.canW=true}catch(e){}
 const bad=w=>e=>{const c=e&&e.code;console.error('107차 db',w,c);if(c==='revoked')r107Stop(c);else{if(w==='b')R107.lb=true;else R107.la=true;R107.err=c||'?'}};
 try{db.collection('bases').onSnapshot(sn=>{try{r107Snap(sn,'b')}catch(e){console.error('107차 기지',e)}},bad('b'))}catch(e){console.error('107차',e)}
 try{db.collection('acts').onSnapshot(sn=>{try{r107Snap(sn,'a')}catch(e){console.error('107차 약탈',e)}},bad('a'))}catch(e){console.error('107차',e)}
 setTimeout(()=>{if(!R107.lb||!R107.la){R107.lb=R107.la=true;R107.dirty=true;if(!R107.logInit){R107.logInit=true;R107.logDirty=R107.log.length>0}}},10000)}   /* 10초 안에 답이 없으면 있는 것으로 시작 */
function r107Stop(code){if(!R107.on)return;R107.on=false;R107.err=code||'';for(const uid of [...R107.rend.keys()])r107Drop(uid);for(const uid of [...R107.bags.keys()])r107BagRm(uid)}
function r107Snap(sn,which){const M=which==='b'?R107.bases:R107.acts;M.clear();if(which==='a')R107.pidx=null;
 for(const d of sn.docs||[]){if(!d||!d.exists)continue;const v=d.data();if(v&&typeof v==='object'&&v.v===3)M.set(d.id,v)}
 const fin=!(sn.metadata&&sn.metadata.fromCache);
 if(which==='b'){if(fin)R107.lb=true}
 else{if(fin)R107.la=true;if(!R107.logInit&&(fin||M.has(R107.uid))){R107.logInit=true;const A=M.get(R107.uid),have=new Set(R107.log.map(e=>e[0]));
   if(A&&Array.isArray(A.L))for(const e of A.L)if(r107Ent(e)&&!have.has(e[0]))R107.log.push(e.slice());R107.log.sort((a,b)=>a[0]-b[0]);for(const e of R107.log)R107.lastSeq=Math.max(R107.lastSeq,e[0]);
   R107.aSig=A?JSON.stringify({v:3,n:A.n,L:A.L}):'';R107.logDirty=true}}
 R107.dirty=true}
/* 약탈 한 줄: [번호(시각 ms), 시각(초), 주인 id, 주인 기지 세대, 종류 'x'|'t'|'g', a, b] */
function r107Ent(e){return Array.isArray(e)&&e.length>=6&&e.length<=7&&typeof e[0]==='number'&&isFinite(e[0])&&typeof e[2]==='string'&&typeof e[3]==='string'&&('xtgocvh'.includes(e[4]))}

/* ---------- 아직 주인이 받지 않은 약탈 ---------- */
function r107Index(){const I=new Map();for(const[aid,A]of R107.acts){if(aid===R107.uid||!A||!Array.isArray(A.L))continue;let n=0;
  for(const e of A.L){if(++n>800)break;if(!r107Ent(e)||e[2]===aid)continue;let L=I.get(e[2]);if(!L){L=[];I.set(e[2],L)}L.push([aid,e,A])}}R107.pidx=I;R107.pidxOf=R107.acts}   /* 주인별로 한 번 모아 둬요 */
function r107Pend(owner,B){const mine=owner===R107.uid,ack=(mine?S.r107ack:B&&B.ack)||{},born=mine?S.r107born:B&&B.b,out=[];
 if(R107.pidxOf!==R107.acts||!R107.pidx)r107Index();
 for(const q of R107.pidx.get(owner)||[]){const e=q[1];if(e[3]===born&&e[0]>(+ack[q[0]]||0))out.push(q)}
 if(!mine){const ak=+ack[R107.uid]||0;for(const e of R107.log)if(e[2]===owner&&e[3]===born&&e[0]>ak)out.push([R107.uid,e,null])}
 return out}
function r107Act(owner,kind,a,b){const B=R107.bases.get(owner);if(!B)return false;const seq=Math.max(Date.now(),R107.lastSeq+1);R107.lastSeq=seq;
 const e=[seq,Math.floor(Date.now()/1000),owner,String(B.b||''),kind,a];if(b!==undefined)e.push(b);R107.log.push(e);R107.logDirty=true;R107.nextA=Math.min(R107.nextA,performance.now()+300);R107.dirty=true;return true}
function r107Prune(){const now=Date.now()/1000,n0=R107.log.length;
 R107.log=R107.log.filter(e=>{if(e[2]==='@w')return now-e[1]<7200;const B=R107.bases.get(e[2]);if(B){if(String(B.b||'')!==e[3])return false;return e[0]>(+(B.ack&&B.ack[R107.uid])||0)}return now-e[1]<86400});
 if(R107.log.length>600)R107.log=R107.log.slice(-600);if(R107.log.length!==n0)R107.logDirty=true}

/* ---------- 내가 주인: 꺼져 있던 동안의 약탈을 내 기지에 반영 ---------- */
function r107FindMine(key){for(const s of structs)if(s.own&&!s.in&&r107Key(s)===key)return s;return null}
function r107Rm(s){const was=typeof TUR91!=='undefined'?TUR91.rm:0;R107.sync++;try{if(typeof TUR91!=='undefined')TUR91.rm=1;if(structs.includes(s))removeStruct(s)}finally{R107.sync--;if(typeof TUR91!=='undefined')TUR91.rm=was}
 try{r106ObjShow(s)}catch(e){}if(typeof dressDirty==='function')try{dressDirty(s.x,s.z)}catch(e){}}
function r107ApplyMine(){r107Born();S.r107ack=S.r107ack||{};
 if(!R107.ackMerged){R107.ackMerged=true;const B=R107.bases.get(R107.uid);if(B&&B.b===S.r107born&&B.ack)for(const k in B.ack){const v=+B.ack[k];if(v>(S.r107ack[k]||0))S.r107ack[k]=v}}
 const L=r107Pend(R107.uid,null);if(!L.length)return;let ch=false;
 for(const[aid,e,A]of L){const nm=r106Clean(A&&A.n,12)||'누군가',lo=R107.lost.get(nm)||{x:0,t:0,g:0,o:0,h:0};if(e[4]==='o'||e[4]==='t')raidMine(e);if(e[4]==='o')lo.o++;
  if(e[4]==='x'){const s=r107FindMine(String(e[5]));if(s&&typeof r95Breakable==='function'&&r95Breakable(s)){r107Rm(s);lo.x++}}
  else if(e[4]==='t'){const o=r107Items(e[5]);S.stash=S.stash||{};for(const k in o){const n=Math.min(o[k],S.stash[k]||0);if(n>0){S.stash[k]-=n;if(S.stash[k]<=0)delete S.stash[k];lo.t+=n}}}
  else if(e[4]==='h')lo.h+=cropLost(e);
  else if(e[4]==='g'){if(S.bag&&S.bag.inv&&S.bag.at===e[5]){const o=r107Items(e[6]);for(const k in o){const n=Math.min(o[k],S.bag.inv[k]||0);if(n>0){S.bag.inv[k]-=n;if(S.bag.inv[k]<=0)delete S.bag.inv[k];lo.g+=n}}
    if(!Object.keys(S.bag.inv).some(k=>S.bag.inv[k]>0)){S.bag=null;try{placeBag()}catch(_){}}}}
  if(e[0]>(S.r107ack[aid]||0))S.r107ack[aid]=e[0];R107.lost.set(nm,lo);ch=true}
 if(ch){save();hudDirty=true;if(panel==='stash')renderPanel();r107LostSay()}}
function r107LostSay(){for(const[nm,lo]of R107.lost){const p=[];if(lo.o)p.push('문을 부쉈어요');if(lo.x)p.push(`설치물 ${lo.x}개를 부쉈어요`);if(lo.t)p.push(`보관함에서 ${lo.t}개를 가져갔어요`);if(lo.h)p.push(`밭에서 작물 ${lo.h}개를 훔쳐 갔어요`);if(lo.g)p.push(`가방에서 ${lo.g}개를 주워 갔어요`);
  if(!p.length)continue;const s=`🏚 ${nm} 님이 ${p.join(' · ')}`;toast(s);if(typeof R106!=='undefined'&&R106.on)r106Say(s,'#ffb38a')}R107.lost.clear()}

/* ---------- 남의 기지 그리기(내 둘레 150m 안만) ---------- */
function r107Render(){const c={x:R107.cx,z:R107.cz},RR=R107.R,now=Date.now(),seen=new Set();R107.turs=[];
 for(const[uid,B]of R107.bases){if(uid===R107.uid||!B||!Array.isArray(B.L)||!Array.isArray(B.T))continue;seen.add(uid);
  const pend=r107Pend(uid,B),gone=new Set();for(const[,e]of pend)if(e[4]==='x')gone.add(String(e[5]));
  const nm=r106Clean(B.n,12)||'누군가',T=B.T.slice(0,96),want=new Map();let n=0;
  for(const q of B.L){if(++n>R107.MAXL)break;if(!Array.isArray(q))continue;const t=T[q[0]];if(typeof t!=='string'||!BUILDS[t]||R106_BS_SKIP(t))continue;
   const x=Math.round(+q[1]),z=Math.round(+q[2]),r=+q[3],f=(+q[4])|0;if(!isFinite(x)||!isFinite(z)||!isFinite(r)||x<0||z<0||x>WS*10||z>WS*10)continue;
   const inr=!!(f&2),hk=inr?String(q[5]||''):'';if(inr&&!/^\d{1,5}:\d{1,5}$/.test(hk))continue;
   const key=t+'@'+x+'@'+z+(inr?'@'+hk:'');if(gone.has(key))continue;
   const at=+q[7]||0;if(isZoneT(t)&&at>0&&now>at)continue;   /* 유지비가 끝난 집은 주인이 꺼져 있어도 허물어져요(112차) */
   let px=x/10,pz=z/10;if(inr){const h=hk.split(':');px=+h[0]/10;pz=+h[1]/10}if(dist(px,pz,c.x,c.z)>RR)continue;
   want.set(key,{t,x:x/10,z:z/10,r:r106Num(r,-700,700)/100,open:f&1,inr,hk,yo:inr?r106Num(q[6],-20000,20000)/100:0,at:at>0?at:0,pe:r106Num(q[8],0,1e10)*1000,cr:q[9]})}
  let M=R107.rend.get(uid);if(!M){M=new Map();R107.rend.set(uid,M)}
  for(const[k,s]of M){const w=want.get(k);if(!w||!structs.includes(s)&&!(s.stun>0)||Math.abs((s.r||0)-w.r)>.02){r106BsRm2(s);M.delete(k)}}
  for(const[k,w]of want){let s=M.get(k);
   if(!s){try{s=addStruct({t:w.t,x:w.x,z:w.z,r:w.r,own:0,by:nm,r106:'u:'+uid,in:w.inr?1:undefined,hk:w.inr?w.hk:undefined,yo:w.yo||undefined,at:w.at||undefined,hp:BUILDS[w.t].hp||100})}catch(e){console.error('107차 기지 놓기',e);continue}
    s.r106='u:'+uid;s.r107=uid;s.own=0;s.by=nm;M.set(k,s);
    if(s.in){if(s.m)s.m.visible=INT.on&&s.hk===curHK()}else{try{r106ObjHide(s)}catch(e){}if(!INT.on&&!sdef(s).pass&&inStruct(s,P.x,P.z,.3))try{unstuck()}catch(e){}}}
   if(cropHost(s))cropRecv(s,w.cr,pend,k);s.by=nm;if(BUILDS[w.t].gate)s.open=w.open;if(w.t==='turret'){s.pe107=w.pe;R107.turs.push(s)}
   if(isHouseT(w.t)&&!w.inr){const pw=B.pw&&B.pw[homeKey(s)];if(Array.isArray(pw)&&/^[0-9a-f]{16}$/.test(pw[0])&&/^[0-9a-f]{32}$/.test(pw[1])){s.pws107=pw[0];s.pw91='h:'+pw[1];s.pwv91=Math.max(1,Math.floor(+pw[2])||1)}else{s.pw91=undefined;s.pws107=undefined}}}
  r107BagUpd(uid,B,pend,nm,c)}
 for(const uid of [...R107.rend.keys()])if(!seen.has(uid))r107Drop(uid);
 for(const uid of [...R107.bags.keys()])if(!seen.has(uid))r107BagRm(uid);
 if(panel==='r107st')renderPanel()}
function r106BsRm2(s){if(structs.includes(s))r107Rm(s);else try{r106ObjShow(s)}catch(e){}}
function r107Drop(uid){const M=R107.rend.get(uid);if(!M)return;for(const s of M.values())r106BsRm2(s);R107.rend.delete(uid)}
/* 쓰러진 사람의 가방 */
function r107BagUpd(uid,B,pend,nm,c){const g=B.bag;let inv=null,x=0,z=0,at=0;
 if(g&&typeof g==='object'&&!Array.isArray(g)){x=r106Num(g.x,0,WS*10)/10;z=r106Num(g.z,0,WS*10)/10;at=+g.at||0;inv=r107Items(g.i);
  for(const[,e]of pend)if(e[4]==='g'&&e[5]===at){const o=r107Items(e[6]);for(const k in o){inv[k]=(inv[k]||0)-o[k];if(inv[k]<=0)delete inv[k]}}}
 let s=R107.bags.get(uid);const has=inv&&Object.keys(inv).length&&at>0;
 if(!has||dist(x,z,c.x,c.z)>R107.R){if(s)r107BagRm(uid);return}
 if(s&&(s.at107!==at||dist(s.x,s.z,x,z)>.2||!structs.includes(s))){r107BagRm(uid);s=null}
 if(!s){try{s=addStruct({t:'r107bag',x,z,r:0,own:0})}catch(e){console.error('107차 가방',e);return}s.u107=uid;s.at107=at;
  try{const gl=glow(0xff8a5c,3,.5);gl.position.y=1.2;s.m.add(gl)}catch(e){}R107.bags.set(uid,s)}
 s.nm107=nm;s.inv107=inv}
function r107BagRm(uid){const s=R107.bags.get(uid);R107.bags.delete(uid);if(s&&structs.includes(s))r107Rm(s)}

/* ---------- 내 기지를 db 에 (바뀌었을 때만, 한 번에 하나씩) ---------- */
function r107TurPe(s){let z=null;for(const h of structs)if(h.own&&!h.in&&isHouseT(h.t)){const zr=zoneRect(h.x,h.z,h.r,h.t);if(zoneIn(zr,s.x,s.z,0)){z=zr;break}}if(!z)return 0;
 const now=Date.now();let m=Infinity;for(const g of structs)if(g.own&&g.t==='gen'&&!g.in&&(g.fe||0)>now&&zoneIn(z,g.x,g.z,0))m=Math.min(m,g.fe);return isFinite(m)?Math.floor(m/1000):0}
function r107Hash(hk,g){const c={pw:g.pw,v:g.v,busy:true,salt:r107Hex(crypto.getRandomValues(new Uint8Array(8))),hash:''};R107.pwc.set(hk,c);
 r107Pbk(g.pw,c.salt).then(h=>{if(R107.pwc.get(hk)!==c)return;c.hash=h;c.busy=false;R107.nextB=0}).catch(()=>{c.busy=false;c.fail=1})}
function r107BaseDoc(){r107Born();const T=[],ix={},L=[];
 const own=structs.filter(s=>s.own&&BUILDS[s.t]&&!R106_BS_SKIP(s.t)),homes=new Map(),tents=new Set();for(const s of own)if(!s.in&&isZoneT(s.t)){tents.add(homeKey(s));if(isHouseT(s.t))homes.set(homeKey(s),s)}
 const hx=S.home?S.home.x:P.x,hz=S.home?S.home.z:P.z;own.sort((a,b)=>(isZoneT(b.t)?1:0)-(isZoneT(a.t)?1:0)||dist(a.x,a.z,hx,hz)-dist(b.x,b.z,hx,hz));
 for(const s of own){if(L.length>=R107.MAXL)break;let f=s.open?1:0,hk=0,yo=0;if(s.in){if(!tents.has(s.hk))continue;f|=2;hk=s.hk;yo=Math.round((s.yo||0)*100)}
  if(!(s.t in ix)){ix[s.t]=T.length;T.push(s.t)}
  L.push([ix[s.t],Math.round(s.x*10),Math.round(s.z*10),Math.round((s.r||0)*100),f,hk,yo,isZoneT(s.t)&&s.at?s.at:0,s.t==='turret'&&!s.in&&s.pw?r107TurPe(s):0]);if(s.cr&&Object.keys(s.cr).length)L[L.length-1].push(cropEnc(s))}
 const st={};for(const k in S.stash||{})if(S.stash[k]>0&&ITEMS[k])st[k]=Math.floor(S.stash[k]);
 let bag=null;if(S.bag&&S.bag.inv){const i=r107Items(S.bag.inv);if(Object.keys(i).length){if(!S.bag.at)S.bag.at=Date.now();bag={x:Math.round(S.bag.x*10),z:Math.round(S.bag.z*10),at:S.bag.at,i}}}
 const pw={};if(window.crypto&&crypto.subtle)for(const[hk,h]of homes){const g=typeof pw91Get==='function'?pw91Get(h):null;if(!g||!/^\d{6}$/.test(String(g.pw)))continue;const c=R107.pwc.get(hk);
  if(!c||c.pw!==g.pw||c.v!==g.v){r107Hash(hk,g);continue}if(c.hash)pw[hk]=[c.salt,c.hash,g.v]}
 return{v:3,b:S.r107born,n:r107Name(),c:typeof DOG!=='undefined'&&DGV[DOG.sel]?DOG.sel:'hero',T,L,st,bag,pw,ack:Object.assign({},S.r107ack||{}),rd:raidMineDoc()}}
function r107WriteBase(){R107.nextB=performance.now()+2000;if(R107.wB||R107.dbOk===false)return;const doc=r107BaseDoc(),sig=JSON.stringify(doc);if(sig===R107.bSig)return;
 doc.at=Date.now();R107.wB=true;
 R107.db.doc('bases/'+R107.uid).set(doc).then(()=>{R107.bSig=sig;if(R107.dbOk!==true){R107.dbOk=true;R107.last106=0}},e=>{const c=e&&e.code;
   if(c==='invalid_argument'||c==='not_granted'||c==='revoked'||c==='capability_disabled'){R107.dbOk=false;console.warn('107차: 기지를 저장할 수 없어요(보기 권한?)',c)}else R107.nextB=performance.now()+10000}).finally(()=>{R107.wB=false})}
function r107WriteActs(){if(R107.wA||!R107.logDirty||R107.dbOk===false)return;r107Prune();const doc={v:3,n:r107Name(),L:R107.log.map(e=>e.slice())},sig=JSON.stringify(doc);
 if(sig===R107.aSig){R107.logDirty=false;return}R107.wA=true;R107.logDirty=false;
 R107.db.doc('acts/'+R107.uid).set(doc).then(()=>{R107.aSig=sig},e=>{R107.logDirty=true;const c=e&&e.code;if(c==='invalid_argument'||c==='not_granted'){R107.dbOk=false}else R107.nextA=performance.now()+8000}).finally(()=>{R107.wA=false;R107.nextA=Math.max(R107.nextA,performance.now()+500)})}

/* ---------- 매 장면 ---------- */
function r107Tick(dt){if(!R107.on)return;const now=performance.now();if(mode==='play')try{r107TurTick(dt)}catch(e){if(!R107.e2){R107.e2=1;console.error('107차 포탑',e)}}
 if(now<R107.nextT||mode!=='play')return;R107.nextT=now+250;const ready=R107.lb&&R107.la;if(!ready)return;
 if(R107.dirty){R107.dirty=false;r107ApplyMine();r107Prune();R107.rdirty=true}
 const c=r107Center();if(R107.cx==null||dist(c.x,c.z,R107.cx,R107.cz)>25)R107.rdirty=true;
 if(R107.rdirty){R107.rdirty=false;R107.cx=c.x;R107.cz=c.z;r107Render()}
 if(now>=R107.nextB)r107WriteBase();if(R107.logInit&&now>=R107.nextA)r107WriteActs();
 if(now>=R107.nextP){R107.nextP=now+1000;r107Fix106()}}

/* ---------- 106차(같이 켜 둔 사람)와 겹치지 않게 ---------- */
function r107Has(q){return R107.on&&q&&(q.bd===1||typeof q.u==='string'&&R107.bases.has(q.u))}
function r107Fix106(){if(typeof R106==='undefined'||!R106.on)return;for(const id of [...R106.bs.keys()]){const R=R106.peers.get(id.replace(/#b$/,''));if(R&&r107Has(R.pres))r106BsDrop(id)}}
if(typeof r106State==='function'){const _s=r106State;r106State=function(){const o=_s.apply(this,arguments);if(R107.on&&R107.uid){o.u=R107.uid.slice(0,180);if(R107.dbOk===true)o.bd=1}return o}}
if(typeof r106BsSend==='function'){const _b=r106BsSend;r106BsSend=function(){if(R107.on&&R107.dbOk===null&&performance.now()-R107.t0<9000)return;
  if(R107.on&&R107.dbOk===true){if(!R107.b106clr&&typeof R106!=='undefined'&&R106.on){R107.b106clr=true;R106.bsLobby=null;R106.last='';if(R106.br)R106.br.presence({v:null,T:null,s:null}).catch(()=>{})}return}
  return _b.apply(this,arguments)}}
if(typeof r106BsApply==='function'){const _a=r106BsApply;r106BsApply=function(peer,lob){const R=peer&&R106.peers.get(peer.peer);if(R&&r107Has(R.pres)){const id=peer.peer+(lob?'#b':'');if(R106.bs.has(id))r106BsDrop(id);return}return _a.apply(this,arguments)}}

/* ---------- 약탈: 부수기 · 철거 · 보관함 · 가방 · 집 비밀번호 ---------- */
function r107NoW(){const n=performance.now();if(n-R107.warnW<8000)return;R107.warnW=n;toast('약탈은 게임 링크에 \'참여\' 권한으로 초대된 사람만 할 수 있어요')}
function r107StashOk(s){if(R107.dbOk===false)return false;if(raidShield(raidState(s.r107)))return false;return !s.in||INT.on&&curHK()===s.hk}   /* 밖에 둔 상자, 또는 들어간 집 안의 상자 */
{const _rs=removeStruct;removeStruct=function(s){const r=_rs.apply(this,arguments);
  try{if(s&&s.r107&&R107.raid>0&&!R107.sync&&!structs.includes(s)){if(r107Act(s.r107,'x',r107Key(s))){const M=R107.rend.get(s.r107);if(M)for(const[k,v]of M)if(v===s){M.delete(k);break}}try{r106ObjShow(s)}catch(e){}}}catch(e){console.error('107차 부숨',e)}
  return r}}
{const _pb=placeBuild;placeBuild=function(){const d=bmode==='demo';if(d)R107.raid++;try{return _pb.apply(this,arguments)}finally{if(d)R107.raid--}}}
if(typeof r95HitStruct==='function'){const _h=r95HitStruct;r95HitStruct=function(s,dmg,x,z){if(!(s&&s.r107)||s.in)return _h.apply(this,arguments);
  if(R107.dbOk===false){try{puff(x,(s.m?s.m.position.y:hAt(x,z))+1,z,0xb9a27a,4,.5)}catch(e){}r107NoW();return}
  if(isZoneT(s.t)){raidHit(s,dmg,x,z);return}
  if(typeof isTur91==='function'&&isTur91(s)){try{puff(x,(s.m?s.m.position.y:hAt(x,z))+1,z,0xb9a27a,4,.5)}catch(e){}if(!(typeof R95!=='undefined'&&R95.shooting)||s.stun>0)return;
   s.hp=(s.hp>0?s.hp:turHp(s))-dmg;ftext(x,(s.m?s.m.position.y:hAt(x,z))+1.6,z,'-'+Math.round(dmg),'#ffd2a0');if(s.hp<=0)removeStruct(s);return}   /* 남의 포탑은 맞히면 기절(91차) — 내 화면에서만 */
  const k=s.r106;s.r106=null;R107.raid++;try{return _h.apply(this,arguments)}finally{R107.raid--;s.r106=k}}}
{const _sl=sLabel;sLabel=function(s){if(s&&s.t==='r107bag')return INT.on?null:`🎒 ${s.nm107||'누군가'}의 가방 줍기`;
  if(s&&s.r107){if(s.in&&s.hk!==curHK())return null;
   if(s.t==='stash')return r107StashOk(s)?'📦 보관함 털기':null;
   if(typeof isTur91==='function'&&isTur91(s))return s.stun>0?'💫 기절 '+Math.ceil(s.stun)+'초':null;
   if(isZoneT(s.t)&&!INT.on&&door111Open(s))return'🚪 들어가기';
   if(isZoneT(s.t)||BUILDS[s.t].gate){const k=s.r106;s.r106=null;try{return _sl(s)}finally{s.r106=k}}   /* 집 = 🔒 들어가기(91차) · 텐트 = 없음 · 울타리 문 = 🔒 잠긴 문 */
   return null}
  return _sl.apply(this,arguments)}}
{const _ia=interact;interact=function(){const t=target;if(t&&t.k==='s'&&t.s){const s=t.s;
  if(s.t==='r107bag'){if(inp.actEdge)lease112('b-'+s.u107,()=>r107TakeBag(s));return}
  if(s.r107&&s.t==='stash'){if(inp.actEdge){if(r107StashOk(s))lease112('s-'+s.r107,()=>{R107.st={s,uid:s.r107};openPanel('r107st')},()=>panel==='r107st'&&R107.st&&R107.st.s===s);else if(R107.dbOk===false)r107NoW()}return}}
 return _ia.apply(this,arguments)}}
/* 남의 집 안에서는 아무것도 못 놓아요(39차 집 구역 규칙) */
{const _g=ghostPos;ghostPos=function(){const g=_g.apply(this,arguments);if(INT.on&&INT.s&&INT.s.r107&&g&&g.ok){g.ok=false;g.why='다른 사람 집이에요. 집 주인만 놓을 수 있어요'}return g}}
function r107TakeBag(s){if(s.taken107)return;const inv=s.inv107||{},got={};let full=false,n=0;
 for(const k in inv){const v=inv[k];if(!(v>0)||!ITEMS[k])continue;if(typeof bagFits==='function'&&!bagFits({[k]:v})){full=true;continue}give(k,v);got[k]=v;n+=v}
 if(!n){toast(full?'가방이 꽉 찼어요':'빈 가방이에요');return}
 r107Act(s.u107,'g',s.at107,got);for(const k in got){inv[k]-=got[k];if(inv[k]<=0)delete inv[k]}
 if(!Object.keys(inv).length){s.taken107=1;r107BagRm(s.u107)}
 try{P.a.play('PickUp',{once:1,lock:.5,force:1})}catch(e){}toast(`🎒 ${s.nm107||'누군가'}의 가방에서 ${n}개를 주웠어요${full?' · 가방이 꽉 차서 남은 게 있어요':''}`);try{jingle([523,784])}catch(e){}hudDirty=true}
function r107StInv(uid){const B=R107.bases.get(uid);if(!B)return{};const inv=r107Items(B.st);
 for(const[,e]of r107Pend(uid,B))if(e[4]==='t'){const o=r107Items(e[5]);for(const k in o){inv[k]=(inv[k]||0)-o[k];if(inv[k]<=0)delete inv[k]}}return inv}
function r107Take(keys){const st=R107.st;if(!st||!st.s||!structs.includes(st.s)){closePanel();return}const inv=raidMax(st.uid,r107StInv(st.uid)),got={};let full=false,n=0;
 for(const k of keys){const v=inv[k];if(!(v>0))continue;if(typeof bagFits==='function'&&!bagFits(Object.assign({},got,{[k]:v}))){full=true;continue}got[k]=v}
 if(!Object.keys(got).length){toast(full?'가방이 꽉 찼어요':'가져갈 게 없어요');return}
 for(const k in got){give(k,got[k]);n+=got[k]}r107Act(st.uid,'t',got);S.np111=0;sfx(620,.06,'square',.03);toast(`📦 ${n}개를 가져왔어요${full?' · 가방이 꽉 차서 남은 게 있어요':''}`);hudDirty=true;renderPanel()}
{const _rp=renderPanel;renderPanel=function(){_rp.apply(this,arguments);if(panel!=='r107st')return;const st=R107.st,B=st&&R107.bases.get(st.uid),nm=B?r106Clean(B.n,12)||'누군가':'누군가';
  $('ptabs').innerHTML='';const tb=document.createElement('div');tb.className='tab on';tb.textContent=`📦 ${nm}의 보관함`;$('ptabs').appendChild(tb);
  const all=st?r107StInv(st.uid):{},inv=st?raidMax(st.uid,all):{},ks=Object.keys(inv);let h='<div class="sec">종류마다 절반까지 가져갈 수 있어요</div>';
  for(const k of ks)h+=`<div class="row">${invIcon(k)}<div class="tx">${ITEMS[k].n} ×${inv[k]}</div><button class="btn" data-a="r107t" data-k="${k}">가져가기</button></div>`;
  if(!ks.length)h+=`<div class="row"><div class="tx">${Object.keys(all).length?'가져갈 수 있는 만큼 다 가져갔어요':'비었어요'}</div></div>`;else h+='<div style="text-align:center;margin-top:10px"><button class="btn" data-a="r107all">모두 가져가기</button></div>';
  $('pbody').innerHTML=h}}
$('pbody').addEventListener('click',e=>{if(panel!=='r107st')return;const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a==='r107t'&&ITEMS[b.dataset.k])r107Take([b.dataset.k]);else if(a==='r107all')r107Take(Object.keys(r107StInv((R107.st||{}).uid)))});
/* 남의 집 비밀번호: 해시로 맞춰 봐요(3번 틀리면 20초) */
$('pbody').addEventListener('click',e=>{if(panel!=='pw91'||PW91.mode!=='in'||!PW91.s||!PW91.s.r107)return;const b=e.target.closest('[data-a="pw91ok"]');if(!b)return;e.stopPropagation();e.preventDefault();r107PwTry(PW91.s)},true);
async function r107PwTry(s){if(PW91.buf.length<PW91.n){toast('6자리를 다 눌러요');return}const hk=homeKey(s),tr=R107.tries.get(hk)||{n:0,until:0},now=Date.now();
 if(now<tr.until){toast(`잠시 뒤에 다시 쳐요 · ${Math.ceil((tr.until-now)/1000)}초`);return}
 if(!s.pw91||!s.pws107){toast('이 집은 아직 문이 잠겨 있지 않아요 · 주인이 들어오면 열려요');return}
 if(R107.pwBusy)return;R107.pwBusy=true;const buf=PW91.buf;let h='';try{h=await r107Pbk(buf,s.pws107)}catch(e){R107.pwBusy=false;toast('비밀번호를 확인할 수 없어요');return}R107.pwBusy=false;
 if(panel!=='pw91'||PW91.s!==s)return;
 if('h:'+h===s.pw91){S.pwOk=S.pwOk||{};S.pwOk[hk]=s.pwv91||1;R107.tries.delete(hk);save();closePanel();toast('🔓 문이 열렸어요');sfx(1200,.08);setTimeout(()=>intEnter(s),60);return}
 tr.n++;if(tr.n>=3){tr.n=0;tr.until=now+20000;toast('3번 틀렸어요 · 20초 뒤에 다시 쳐요')}else toast('비밀번호가 틀렸어요');R107.tries.set(hk,tr);PW91.buf='';renderPanel();sfx(180,.15,'square',.04)}

/* ---------- 남의 자동 포탑이 나를 쏴요(맞는 내 화면이 판정) ---------- */
function r107TurTick(dt){if(!R107.turs.length||P.dead||busy||INT.on)return;const now=Date.now();
 for(const s of R107.turs){if(!structs.includes(s)||s.stun>0||!(s.pe107>now))continue;const d=dist(s.x,s.z,P.x,P.z);if(d>TUR91.range){s.cd107=Math.max(s.cd107||0,.35);continue}
  if(inSafe(P.x,P.z)||inSafe(s.x,s.z))continue;const dx=(P.x-s.x)/(d||1),dz=(P.z-s.z)/(d||1);
  if(s.head){const want=Math.atan2(dx,dz)-(s.r||0);s.head.rotation.y=turn(s.head.rotation.y,want,Math.min(1,dt*8))}
  s.cd107=(s.cd107||0)-dt;if(s.cd107>0)continue;
  let B=null;if(d>1.2)try{B=r95Block(s.x+dx*.9,s.z+dz*.9,dx,dz,d-.9)}catch(e){}if(B&&B.s!==s){s.cd107=.3;continue}   /* 나무·바위·벽 뒤면 못 쏴요 */
  s.cd107=R107.TCD;const y=groundY(s.x,s.z)+1.2,mz=typeof t108Muzzle==='function'?t108Muzzle(s):null;try{tracer(mz?mz.x:s.x+dx*.9,mz?mz.y:y,mz?mz.z:s.z+dz*.9,P.x,groundY(P.x,P.z)+1.3,P.z)}catch(e){}if(typeof tur108Shot==='function')tur108Shot(s);try{shotSfx('smg')}catch(e){}
  if(performance.now()-R107.turWarn>15000){R107.turWarn=performance.now();toast(`🛡 ${s.by||'누군가'}의 포탑이 쏘고 있어요 · 총으로 맞히면 1분 기절해요`)}
  if(typeof R106!=='undefined')R106.lastBy=null;hurtPlayer(turDmg(s))}}

{const _nu=NET.upd;NET.upd=function(dt){_nu.call(this,dt);try{r107Tick(dt)}catch(e){if(!R107.e1){R107.e1=1;console.error('107차',e)}}}}
{const _st=startPlay;startPlay=function(){R107.dirty=true;R107.rdirty=true;R107.bSig='';return _st.apply(this,arguments)}}
r107Boot();
