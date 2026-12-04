'use strict';
/* ===== 106차(규칙): 같이 하기 — 게임 링크(artifact)의 room 기능으로 멀티 =====
   기획자(12-04 16:07): '멀티 서버를 먼저 열어 보자, 렉이나 이상한 점 없이 점검해서 잘 실행되게'.
   이 세션에서는 바깥 서버(Node)를 띄울 수 없어서, 게임 링크 안에서 지금 같이 열어 둔 사람끼리 바로 이어지는 room 기능을 써요.
   - 들어올 수 있는 사람: 게임 링크에 초대된(공유 메뉴에서 추가된) 로그인한 사람. 공개 링크로만 들어온 사람·로그인 안 한 사람은 혼자 하기 그대로.
   - room 이 없으면(null) 아무것도 바뀌지 않아요(혼자 하기). 예전 Node 서버(window.MP, js/net.js)로 켜졌으면 이 파일은 쉬어요.
   - 서버가 없으니 '보낸 사람이 자기 상태를 알리고, 맞은 사람이 자기 피해를 판정'해요(아래 ③). 모두 presence(사람마다 한 덩어리 상태)로만 주고받아서
     보기 권한(Viewer)으로 초대된 사람도 다 돼요(emit 은 편집자만이라 안 써요).
   주고받는 것
   ① 로비 presence(0.1초마다, 바뀌었을 때만): {v:1, n:이름, c:캐릭터, s:[x*10,z*10,y*100,방향*100,에너지,깃발], a:동작, w:손에 든 것, b:탄 배, e:최근 일(3초)}
      깃발: 1 쓰러짐 · 2 텐트·집·동굴 안(안 보이게) · 8 채팅 쓰는 중
      e(최근 일): [번호,'f',dx,dz,거리] 쏘기 · [번호,'h',맞은 사람,피해,'g'|'m'|'n'] 맞힘 · [번호,'k',쓰러뜨린 사람] 쓰러짐 · [번호,'c',글] 채팅 · [번호,'x',x,z,r] 폭발 · [번호,'z'] 안전 구역 포탑
   ② 이름 붙은 방 'b106'의 presence(바뀔 때만): 내가 밖에 지은 것 {v:1,T:[종류],s:'종류번호,x*10,z*10,방향*100[,1=문 열림];…'} → 다른 사람 화면에 보이고 부딪혀요(철거·부수기·들어가기는 안 돼요)
   ③ 피해: 쏜 사람이 내 화면에서 맞았는지 계산해 [맞힘]을 알리고, 맞은 사람이 거리·안전 구역을 다시 보고 자기 에너지를 깎아요. 안전 구역(44차)에서 사람을 공격하면 쏜 사람이 20%.
   ④ 낮밤: 같이 하는 동안 모두 같은 시계(Date.now)로 맞춰요. */
const R106={on:false,room:null,br:null,me:'',peers:new Map(),bs:new Map(),hid:new Map(),seq:0,ev:[],acc:new Map(),zap:false,shoot:false,
 nextS:0,last:'',sentPlay:false,bsig:null,nextB:0,evT:new Map(),MAXV:16,name:'',log:[],conn:false,t0:0,greet:false,lastBy:null,VIEW:95,DELAY:150,err:'',stub:false,
 cnt:0,pillT:0};
const R106_PM=new THREE.Matrix4(),R106_FR=new THREE.Frustum(),R106_SP=new THREE.Sphere();
const R106_ONCE=/Attack|Shoot|Throw|Hit_|^Death_[AB]$|Interact|Use_Item|PickUp|Chop|Slice|Stab|Punch|Swing/;
const R106_COL=['#F0A23A','#45B864','#E8609E','#7C6FE0','#4A9BE0','#E5534B','#2FB3A6','#C98A2E'];
function r106Col(id){let h=0;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))|0;return R106_COL[Math.abs(h)%R106_COL.length]}
function r106Clean(s,n){return String(s==null?'':s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,'').trim().slice(0,n)}
const r106Num=(v,a,b,d=0)=>{v=+v;return isFinite(v)?Math.max(a,Math.min(b,v)):d};

/* ---------- 켜기 ---------- */
function r106Boot(){if(window.MP)return;let n=0;const go=()=>{if(R106.room||R106.tried)return;const c=window.claude;
  if(c&&typeof c.use==='function'){R106.tried=1;Promise.resolve().then(()=>c.use('room')).then(r=>{if(r)r106Start(r)}).catch(()=>{});return}if(++n<45)setTimeout(go,300)};go()}
function r106Start(room,opt){if(R106.room||window.MP||!room)return;R106.room=room;R106.on=true;R106.t0=performance.now();R106.nextB=0;R106.stub=!!(opt&&opt.stub);
 try{R106.name=r106Clean(localStorage.getItem('fi_name'),12)}catch(e){}
 const bad=e=>{if(!e)return;const c=e.code||'';if(['revoked','not_granted','capability_disabled','capability_removed','transform_error'].includes(c))r106Stop(c)};
 try{room.onConnection(c=>{R106.conn=!!c},bad)}catch(e){}
 try{room.onPeers(ch=>{try{r106Peers(ch,0)}catch(e){console.error('106차 사람',e)}},bad)}catch(e){console.error('106차',e)}
 if(typeof room.join==='function')room.join('b106').then(br=>{if(!R106.on)return;R106.br=br;R106.bsig=null;try{br.onPeers(ch=>{try{r106Peers(ch,1)}catch(e){console.error('106차 지은 것',e)}},()=>{R106.br=null;R106.bsig=null})}catch(e){}}).catch(()=>{R106.br=null});
 r106NameUI();r106LogUI()}
function r106Stop(code){if(!R106.on)return;R106.on=false;R106.err=code||'';for(const id of [...R106.peers.keys()])r106Drop(id,1);for(const id of [...R106.bs.keys()])r106BsDrop(id);r106Pill()}

/* ---------- 받기 ---------- */
function r106Peers(ch,which){for(const p of ch.peers||[])if(p.sameTab)R106.me=p.peer;
 const one=p=>{if(!p||p.sameTab||p.kind==='agent')return;if(which)r106BsApply(p);else r106Pres(p)};
 for(const p of ch.joined||[])one(p);for(const p of ch.updated||[])one(p);
 for(const p of ch.left||[]){if(!p||p.sameTab)continue;if(which)r106BsDrop(p.peer);else r106Drop(p.peer)}}
function r106Pres(peer){const q=peer.presence;let R=R106.peers.get(peer.peer);
 if(!q||q.v!==1||!Array.isArray(q.s)||q.s.length<6){if(R){R.ok=false;r106Hide(R)}return}
 if(R&&R.pres===q)return;const isNew=!R||!R.ok;
 if(!R){R={id:peer.peer,buf:[],seq:-1,init:false,ok:false,a:null,ch:'hero',chA:null,w:'fist',wA:null,anim:'Idle',animA:'',hp:100,fl:0,x:0,z:0,y:0,r:0,nm:'생존자',dw:[],col:r106Col(peer.peer)};R106.peers.set(peer.peer,R)}
 R.pres=q;R.nm=r106Clean(q.n,12)||'생존자';R.ch=typeof DGV!=='undefined'&&DGV[q.c]?q.c:'hero';
 const s=q.s,x=r106Num(s[0],0,WS*10)/10,z=r106Num(s[1],0,WS*10)/10,y=r106Num(s[2],-3000,9000)/100,r=r106Num(s[3],-700,700)/100;
 R.hp=r106Num(s[4],0,100,100);R.fl=r106Num(s[5],0,255)|0;R.anim=r106Clean(q.a,40)||'Idle';R.w=typeof q.w==='string'&&WEAP[q.w]?q.w:'fist';
 R.boat=Array.isArray(q.b)&&BUILDS[q.b[0]]&&BUILDS[q.b[0]].boat?{t:q.b[0],x:r106Num(q.b[1],0,WS*10)/10,z:r106Num(q.b[2],0,WS*10)/10,y:r106Num(q.b[3],-500,500)/100,r:r106Num(q.b[4],-700,700)/100}:null;
 const now=performance.now(),L=R.buf[R.buf.length-1];if(L&&Math.hypot(L.x-x,L.z-z)>12)R.buf.length=0;R.buf.push({t:now,x,z,y,r});if(R.buf.length>8)R.buf.shift();R.lx=x;R.lz=z;
 R.ok=true;if(isNew&&R106.greet)r106Say(`➕ ${R.nm} 님이 들어왔어요`,'#A9B6C6');
 /* 지은 것을 로비로 보내는 사람(이름 붙은 방이 안 될 때) */if(q.bs)r106BsApply({peer:peer.peer,presence:q.bs},1);else if(R106.bs.has(peer.peer+'#b'))r106BsDrop(peer.peer+'#b');
 if(Array.isArray(q.e)){let mx=R.seq;for(const e of q.e){if(!Array.isArray(e)||!(e[0]>R.seq))continue;if(e[0]>mx)mx=e[0];if(R.init)try{r106Ev(R,e)}catch(err){console.error('106차 일',err)}}R.seq=mx}R.init=true}
function r106Drop(id,quiet){const R=R106.peers.get(id);if(!R)return;r106Hide(R,1);if(R.a){R.a.dispose();R.a=null}if(R.bm){scene.remove(R.bm);R.bm=null}R106.peers.delete(id);if(R.ok&&!quiet)r106Say(`➖ ${R.nm} 님이 나갔어요`,'#A9B6C6');r106BsDrop(id+'#b');r106BsDrop(id)}
function r106Hide(R,full){if(R.a&&R.a.root.parent)R.a.root.parent.remove(R.a.root);if(R.bm&&R.bm.parent)R.bm.parent.remove(R.bm)}
function r106Last(R){return{x:R.lx!=null?R.lx:R.x,z:R.lz!=null?R.lz:R.z}}
function r106PeerName(id){if(id===R106.me)return R106.name||'나';const R=R106.peers.get(id);return R?R.nm:'누군가'}

/* ---------- 일(쏘기·맞힘·채팅…) ---------- */
function r106Ev(R,e){const k=e[1];
 if(k==='f'){const dx=r106Num(e[2],-100,100)/100,dz=r106Num(e[3],-100,100)/100,l=Math.hypot(dx,dz)||1,d=r106Num(e[4],1,60,20);if(!R.a||!R.a.root.parent||INT.on)return;const y=R.y+1.35;
  tracer(R.x+dx/l*1.2,y,R.z+dz/l*1.2,R.x+dx/l*d,y-.1,R.z+dz/l*d);if(dist(R.x,R.z,P.x,P.z)<45)shotSfx(R.w);return}
 if(k==='h'){const t=String(e[2]||''),d=r106Num(e[3],0,300);if(t===R106.me){r106Hurt(R,d,e[4]);return}const T=R106.peers.get(t);if(T&&T.a&&T.a.root.parent&&!INT.on){ftext(T.x,T.y+2.9,T.z,String(Math.round(d)),'#fff');puff(T.x,T.y+1.4,T.z,0xb3352b,3,.7)}return}
 if(k==='k'){const by=String(e[2]||'');if(e[3]){r106Say(`🛡 ${R.nm} 님이 안전 구역에서 사람을 공격하다 쓰러졌어요`,'#dfe8f2');return}
  if(by===R106.me){S.st.kills=(S.st.kills||0)+1;r106Say(`⚔ ${R106.name||'나'} ▶ ${R.nm}`,'#ffe08a');try{jingle([659,880])}catch(_){}}else r106Say(by?`⚔ ${r106PeerName(by)} ▶ ${R.nm}`:`☠ ${R.nm} 님이 쓰러졌어요`,'#dfe8f2');return}
 if(k==='c'){const s=r106Clean(e[2],CHAT.max);if(!s)return;CHAT.say('r:'+R.id,s);r106Say(s,'#fff',R.nm,R.col);if(!INT.on&&dist(R.x,R.z,P.x,P.z)<60)sfx(900,.04,'sine',.02);return}
 if(k==='x'){const x=r106Num(e[2],0,WS*10)/10,z=r106Num(e[3],0,WS*10)/10,r=r106Num(e[4],10,120,40)/10;if(INT.on||dist(x,z,P.x,P.z)>80)return;boom(x,groundY(x,z)+.6,z,r);if(dist(x,z,P.x,P.z)<20)shake=Math.max(shake,.4);return}
 if(k==='z'){if(R.a&&R.a.root.parent&&!INT.on)zapFx(R,false)}}
/* 맞은 사람(나) 쪽 판정: 쏜 사람의 마지막 위치에서 닿을 거리인지, 안전 구역인지, 1초에 너무 많이 맞지는 않는지 */
function r106Hurt(R,d,kind){if(!(d>0)||P.dead||busy||INT.on||mode!=='play')return;const L=r106Last(R),w=WEAP[R.w]||{};
 const far=kind==='n'?22:kind==='m'?((w.melee?w.range:2)+3):((w.range||30)+6);if(dist(L.x,L.z,P.x,P.z)>far)return;
 if(inSafe(P.x,P.z)||inSafe(L.x,L.z))return;   /* 44차: 안전 구역에서는 사람끼리 다치지 않아요(쏜 사람 쪽 화면이 포탑을 맞아요) */
 const now=performance.now();R.dw=R.dw.filter(q=>now-q[0]<1000);const got=R.dw.reduce((a,q)=>a+q[1],0);if(got>=180)return;d=Math.min(d,180-got);R.dw.push([now,d]);
 R106.lastBy={id:R.id,t:now};hurtPlayer(d)}

/* ---------- 보내기 ---------- */
function r106Push(e){const now=performance.now();R106.ev.push([++R106.seq,...e]);R106.evT.set(R106.seq,now);R106.nextS=Math.min(R106.nextS,now+34)}
function r106State(){const a=P.a,rt=a&&a.root;let x=P.x,z=P.z,y=rt?rt.position.y:groundY(P.x,P.z),r=rt?rt.rotation.y:P.rot,fl=0;
 if(INT.on){fl|=2;const q=INT.ret||(S.home||{x:P.x,z:P.z});x=q.x;z=q.z;y=groundY(x,z)}else if(rt){x=rt.position.x;z=rt.position.z}
 if(P.dead)fl|=1;if(CHAT.open)fl|=8;let b=null;
 if(typeof RIDE!=='undefined'&&RIDE.on&&RIDE.s&&RIDE.s.m&&!INT.on){const m=RIDE.s.m;b=[RIDE.s.t,Math.round(m.position.x*10),Math.round(m.position.z*10),Math.round(m.position.y*100),Math.round(m.rotation.y*100)]}
 const now=performance.now();for(const[k,t]of R106.evT)if(now-t>3000)R106.evT.delete(k);R106.ev=R106.ev.filter(e=>R106.evT.has(e[0])).slice(-10);
 const o={v:1,n:R106.name||'생존자',c:typeof DOG!=='undefined'&&DGV[DOG.sel]?DOG.sel:'hero',s:[Math.round(x*10),Math.round(z*10),Math.round(y*100),Math.round(r*100),Math.round(clamp(S.hp,0,100)),fl],
  a:P.dead?'Death_A':(a&&a.cur)||'Idle',w:curId(),b,e:R106.ev};
 if(!R106.br&&R106.bsLobby)o.bs=R106.bsLobby;return o}
function r106Send(dt){if(!R106.on)return;const now=performance.now();if(now<R106.nextS)return;R106.nextS=now+100;
 if(mode!=='play'){if(R106.sentPlay){R106.sentPlay=false;R106.last='';R106.room.presence({v:null,s:null,e:null,bs:null}).catch(()=>{})}return}
 let o=r106State(),js=JSON.stringify(o);while(js.length>3800&&o.e.length){o.e.shift();js=JSON.stringify(o)}
 if(js===R106.last)return;R106.last=js;R106.sentPlay=true;R106.room.presence(o).catch(e=>{if(e&&e.code==='invalid_argument'&&!R106.warn){R106.warn=1;console.error('106차 상태가 너무 커요',js.length)}})}
/* 내가 밖에 지은 것(1초마다 바뀌었는지 봐요) */
const R106_BS_SKIP=t=>{const d=BUILDS[t];return !d||d.crop||/^crop_/.test(t)};
function r106BsMine(){const L=structs.filter(s=>s.own&&!s.in&&!s.r106&&BUILDS[s.t]&&!R106_BS_SKIP(s.t)&&!(typeof RIDE!=='undefined'&&RIDE.on&&RIDE.s===s));
 const hx=S.home?S.home.x:P.x,hz=S.home?S.home.z:P.z;L.sort((a,b)=>(isZoneT(b.t)?1:0)-(isZoneT(a.t)?1:0)||dist(a.x,a.z,hx,hz)-dist(b.x,b.z,hx,hz));return L}
function r106BsEnc(L,cap){const T=[],ix={},out=[];let len=40;for(const s of L){if(!(s.t in ix)){ix[s.t]=T.length;T.push(s.t);len+=s.t.length+3}
  const one=ix[s.t]+','+Math.round(s.x*10)+','+Math.round(s.z*10)+','+Math.round((s.r||0)*100)+(s.open?',1':'');if(len+one.length+1>cap)break;len+=one.length+1;out.push(one)}return{v:1,T,s:out.join(';')}}
function r106BsSend(dt){if(!R106.on||mode!=='play')return;const now=performance.now();if(now<R106.nextB)return;if(!R106.nextB&&now-R106.t0<1500)return;R106.nextB=now+1000;const L=r106BsMine();
 if(R106.br){const o=r106BsEnc(L,3600),sig=JSON.stringify(o);if(sig===R106.bsig)return;R106.bsig=sig;R106.br.presence(o).catch(()=>{R106.bsig=null})}
 else{const o=r106BsEnc(L.filter(s=>isZoneT(s.t)).slice(0,12),600),sig=JSON.stringify(o);R106.bsLobby=o.s?o:null;if(sig!==R106.bsig){R106.bsig=sig;R106.last=''}}}
/* 다른 사람이 지은 것: 보이고 부딪혀요. 나무·바위가 그 안에 있으면 그동안 숨겨요(내 화면에서만) */
function r106BsApply(peer,lob){const id=peer.peer+(lob?'#b':''),q=peer.presence;let M=R106.bs.get(id);
 if(!q||q.v!==1||!Array.isArray(q.T)||typeof q.s!=='string'){if(M)r106BsDrop(id);return}
 const sig=q.T.join(',')+'|'+q.s;if(M&&M.sig===sig)return;if(!M){M={sig:'',map:new Map()};R106.bs.set(id,M)}M.sig=sig;
 const want=new Map(),T=q.T.slice(0,64),nm=(R106.peers.get(peer.peer)||{}).nm||'누군가';let n=0;
 for(const one of q.s.split(';')){if(++n>400)break;const f=one.split(','),t=T[+f[0]];if(typeof t!=='string'||!BUILDS[t]||R106_BS_SKIP(t))continue;
  const x=+f[1],z=+f[2],r=+f[3];if(!isFinite(x)||!isFinite(z)||!isFinite(r)||x<0||z<0||x>WS*10||z>WS*10)continue;want.set(t+'@'+x+'@'+z,{t,x:x/10,z:z/10,r:r/100,open:f[4]==='1'?1:0})}
 for(const[k,s]of M.map){const w=want.get(k);if(!w||Math.abs((s.r||0)-w.r)>.02){r106BsRm(s);M.map.delete(k)}}
 for(const[k,w]of want){let s=M.map.get(k);if(!s){try{s=addStruct({t:w.t,x:w.x,z:w.z,r:w.r,own:0,by:nm,r106:id,hp:BUILDS[w.t].hp||100})}catch(e){console.error('106차 지은 것 놓기',e);continue}s.r106=id;s.own=0;M.map.set(k,s);r106ObjHide(s);if(!INT.on&&mode==='play'&&!sdef(s).pass&&inStruct(s,P.x,P.z,.3))try{unstuck()}catch(e){}}
  if(BUILDS[w.t].gate)s.open=w.open}}
function r106BsRm(s){const was=typeof TUR91!=='undefined'?TUR91.rm:0;try{if(typeof TUR91!=='undefined')TUR91.rm=1;if(structs.includes(s))removeStruct(s)}finally{if(typeof TUR91!=='undefined')TUR91.rm=was}r106ObjShow(s)}
function r106BsDrop(id){const M=R106.bs.get(id);if(!M)return;for(const s of M.map.values())r106BsRm(s);R106.bs.delete(id)}
function r106ObjHide(s){if(sdef(s).pass||typeof objs==='undefined')return;const N=4,cx=(s.x/CELL)|0,cz=(s.z/CELL)|0,L=[];
 for(let j=-N;j<=N;j++)for(let i=-N;i<=N;i++){const k=(cz+j)*CN+cx+i,o=objs.get(k);if(!o||o.re>0||depSet.has(k))continue;if(!inStruct(s,o.x,o.z,(OBJT[o.t].r||.5)*.75+.35))continue;
  o.re=1e9;o.h106=1;L.push([k,o]);try{refreshObj(o)}catch(e){}}if(L.length)R106.hid.set(s,L)}
function r106ObjShow(s){const L=R106.hid.get(s);if(!L)return;R106.hid.delete(s);for(const[k,o]of L){if(!o.h106)continue;let still=false;for(const[s2,L2]of R106.hid)if(L2.some(q=>q[1]===o)){still=true;break}if(still)continue;o.h106=0;if(o.re>=1e9&&!depSet.has(k)){o.re=0;o.hp=OBJT[o.t].hp;try{refreshObj(o)}catch(e){}}}}

/* ---------- 매 장면: 다른 사람 그리기 ---------- */
function r106Upd(dt){if(!R106.on)return;
 if(!R106.greet&&performance.now()-R106.t0>2500){R106.greet=true;const n=[...R106.peers.values()].filter(R=>R.ok).length;r106Say(n?`🌐 같이 하기에 들어왔어요 · ${n+1}명`:'🌐 같이 하기 연결됨 · 지금은 혼자예요','#7BD88F')}
 if(mode==='play'&&R106.conn){const ts=(Date.now()/1000/DAYLEN)%1;if(Math.abs(S.time-ts)>.0005)S.time=ts}   /* 낮밤을 모두 같은 시계로 */
 r106Send(dt);r106BsSend(dt);
 const rt=performance.now()-R106.DELAY,cx=camT?camT.x:P.x,cz=camT?camT.z:P.z;
 cam.updateMatrixWorld();R106_PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);R106_FR.setFromProjectionMatrix(R106_PM);const vis=[];
 for(const R of R106.peers.values()){R.show=false;if(!R.ok||!R.buf.length)continue;const b=R.buf;let i=b.length-1;while(i>0&&b[i-1].t>rt)i--;const A=b[Math.max(0,i-1)],B=b[i],u=B.t>A.t?clamp((rt-A.t)/(B.t-A.t),0,1.25):1;
  R.x=lerp(A.x,B.x,u);R.z=lerp(A.z,B.z,u);R.y=lerp(A.y,B.y,u);R.r=turn(A.r,B.r,u);R.cd=dist(R.x,R.z,cx,cz);
  if((R.fl&2)||INT.on||mode!=='play'||R.cd>R106.VIEW)continue;R106_SP.center.set(R.x,R.y+1.1,R.z);R106_SP.radius=R.boat?3.2:1.9;if(!R106_FR.intersectsSphere(R106_SP))continue;vis.push(R)}
 /* 화면 안에 있는 사람만 그려요(가까운 사람부터 MAXV명) — 많이 모여도 휴대폰이 버티게 */
 vis.sort((a,b)=>a.cd-b.cd);for(let i=0;i<vis.length&&i<R106.MAXV;i++)vis[i].show=true;
 for(const R of R106.peers.values()){if(!R.show){r106Hide(R);continue}
  if(!R.a){R.a=new Actor('hero');R.a.helmet();scene.remove(R.a.root);R.chA='hero';R.wA=null;R.animA=''}
  if(R.a.root.parent!==scene)scene.add(R.a.root);
  if(R.chA!==R.ch){try{if(R.ch==='hero')dogApply(R.a,null);else{const ns=DOG.noShell;DOG.noShell=true;try{dogApply(R.a,R.ch)}finally{DOG.noShell=ns}}}catch(e){console.error('106차 캐릭터',e)}R.chA=R.ch;R.wA=null}
  if(R.wA!==R.w){R.a.weapon(R.w==='fist'?null:R.w);R.wA=R.w}
  const an=(R.fl&1)?'Death_A':R.anim;if(an!==R.animA){R.animA=an;if(CLIPS[an]){R.a.lock=0;R.a.play(an,{force:1,once:R106_ONCE.test(an)?1:0})}else if(R.a.cur!=='Idle'&&!CLIPS[an])R.a.play('Idle',{force:1})}
  R.a.root.position.set(R.x,R.y,R.z);R.a.root.rotation.y=R.r;R.a.mixer.update(dt);
  if(R.boat){if(!R.bm||R.bm.userData.t!==R.boat.t){if(R.bm)scene.remove(R.bm);const g=GEO[BUILDS[R.boat.t].g];R.bm=g?mesh(g,MATT):null;if(R.bm)R.bm.userData.t=R.boat.t}
   if(R.bm){if(R.bm.parent!==scene)scene.add(R.bm);R.bm.position.set(R.boat.x,R.boat.y,R.boat.z);R.bm.rotation.y=R.boat.r}}else if(R.bm&&R.bm.parent)scene.remove(R.bm)}
 R106.pillT-=dt;if(R106.pillT<=0){R106.pillT=.5;r106Pill()}
 let ch=false;const nw=performance.now();for(const l of R106.log){l.t=12-(nw-l.at)/1000;if(l.t<2)ch=true}while(R106.log.length&&R106.log[0].t<=0){R106.log.shift();ch=true}if(ch)r106DrawLog()}
function r106Draw(c,k){if(!R106.on||mode!=='play'||INT.on)return;for(const R of R106.peers.values()){if(!R.a||!R.a.root.parent||R.hp<=0)continue;const s=scr(R.x,R.y+3.25,R.z);if(!s[2])continue;
  uiPill(c,R.nm,s[0],s[1]-4*k,11.5*k,R.col,'#fff');const w=32*k;c.fillStyle='rgba(59,42,32,.75)';c.fillRect(s[0]-w/2-1,s[1]+8*k-1,w+2,4*k+2);c.fillStyle=R.hp<25?'#E5534B':'#45B864';c.fillRect(s[0]-w/2,s[1]+8*k,w*clamp(R.hp/100,0,1),4*k);
  if(R.fl&8)uiPill(c,'…',s[0]+30*k,s[1]-18*k,11*k,'#FBF4E6','#5B3D2B')}}

/* ---------- 이름 칸 · 채팅 기록 · 접속 알약 ---------- */
function r106NameUI(){if($('nameIn')||!$('survivor'))return;const ni=document.createElement('input');ni.id='nameIn';ni.maxLength=12;ni.placeholder='이름 (같이 하기 · 12자까지)';ni.value=R106.name;ni.autocomplete='off';
 ni.style.cssText='width:min(70vw,270px);padding:12px;border-radius:14px;border:2.5px solid #E2CDA8;background:#FBF4E6;color:#5B3D2B;font-family:inherit;font-size:17px;font-weight:800;text-align:center;box-sizing:border-box;box-shadow:0 4px 0 rgba(120,86,52,.25)';
 ni.addEventListener('input',()=>{R106.name=r106Clean(ni.value,12);try{localStorage.setItem('fi_name',R106.name)}catch(e){}});ni.addEventListener('keydown',e=>e.stopPropagation());$('survivor').prepend(ni)}
function r106LogUI(){if($('chat106'))return;const cb=document.createElement('div');cb.id='chat106';cb.style.cssText='position:absolute;left:12px;bottom:200px;width:min(340px,46vw);pointer-events:none;font-size:13px;font-weight:800;line-height:1.35;z-index:4';
 const ui=$('ui'),sh=$('shade');if(ui)ui.insertBefore(cb,sh||null)}
function r106Say(s,col,who,wc){R106.log.push({s:String(s),col:col||'#fff',who:who||'',wc:wc||'#8fd3ff',at:performance.now(),t:12});if(R106.log.length>6)R106.log.shift();r106DrawLog()}
function r106DrawLog(){const c=$('chat106');if(!c)return;c.textContent='';for(const l of R106.log){const d=document.createElement('div');d.style.opacity=String(Math.min(1,l.t/2));const sp=document.createElement('span');
  sp.style.cssText=`display:inline-block;margin-top:3px;padding:3px 10px;border-radius:10px;background:rgba(59,42,32,.82);color:${l.col}`;if(l.who){const b=document.createElement('b');b.style.color=l.wc;b.textContent=l.who+' ';sp.appendChild(b)}sp.appendChild(document.createTextNode(l.s));d.appendChild(sp);c.appendChild(d)}}
function r106Pill(){let el=$('mp106');const show=R106.on&&mode==='play';if(!el){if(!show)return;const w=$('mmw');if(!w)return;el=document.createElement('div');el.id='mp106';
  el.style.cssText='position:absolute;left:50%;bottom:7px;transform:translateX(-50%);padding:2px 8px;border-radius:10px;background:rgba(59,42,32,.82);color:#fff;font-size:11.5px;font-weight:900;pointer-events:none;white-space:nowrap;z-index:2';w.appendChild(el)}
 el.style.display=show?'':'none';if(!show)return;const n=[...R106.peers.values()].filter(R=>R.ok).length+1;el.textContent=R106.conn?'🌐 '+n+'명':'🌐 …';R106.cnt=n}

/* ---------- 내 공격이 다른 사람에게 닿기 ---------- */
function r106Hit(R,d,kind){if(!(d>0))return;if(inSafe(P.x,P.z)||inSafe(R.x,R.z)){R106.zap=true;return}
 R106.acc.set(R.id,{d:((R106.acc.get(R.id)||{}).d||0)+d,k:kind});ftext(R.x,R.y+2.9,R.z,String(Math.round(d)),'#ffe08a');puff(R.x,R.y+1.4,R.z,0xb3352b,3,.7)}
function r106Flush(){for(const[id,v]of R106.acc)r106Push(['h',id,Math.round(v.d*10)/10,v.k]);R106.acc.clear();if(R106.zap){R106.zap=false;r106Zap()}}
function r106Zap(){if(typeof DEV!=='undefined'&&DEV.on)return;r106Push(['z']);S.hp-=Math.round(100*SAFE_PCT);P.lastHurt=0;hurtFx();zapFx(P,true);if(S.hp<=0){R106.zapK=true;die()}}
function r106Targets(){const L=[];if(!R106.on||INT.on)return L;for(const R of R106.peers.values())if(R.ok&&R.buf.length&&!(R.fl&3)&&R.hp>0&&R.cd!=null&&R.cd<=R106.VIEW)L.push(R);return L}
{const _hs=hitscan;hitscan=function(ox,oz,dx,dz,range,dmg){const bt=_hs.apply(this,arguments);if(!R106.shoot)return bt;let best=null,b2=bt;
  for(const R of r106Targets()){const rx=R.x-ox,rz=R.z-oz,t=rx*dx+rz*dz;if(t<0||t>b2)continue;if(Math.abs(rx*dz-rz*dx)<.8){b2=t;best=R}}
  if(best){r106Hit(best,dmg,'g');return b2}return bt}}
{const _at=attack;attack=function(){const c0=P.cd,id=curId(),w=WEAP[id];R106.shoot=R106.on;try{return _at.apply(this,arguments)}finally{R106.shoot=false;
  if(R106.on&&c0<=0&&P.cd>0&&w&&!w.melee&&!w.rod&&!w.nade&&mode==='play')r106Push(['f',Math.round(P.adx*100),Math.round(P.adz*100),Math.round(w.range||20)]);if(R106.on)r106Flush()}}}
{const _up=updPlayer;updPlayer=function(dt){const hit=R106.on&&P.hitT>0&&P.hitT-dt<=0&&P.hitW&&!P.dead&&!busy,W=P.hitW,rot=P.rot;const r=_up.apply(this,arguments);
  if(hit&&P.hitT<=0&&W){const fx=Math.sin(rot),fz=Math.cos(rot);for(const R of r106Targets()){const dx=R.x-P.x,dz=R.z-P.z,d=Math.hypot(dx,dz);if(d<(W.range||1.6)+.4&&(dx*fx+dz*fz)/(d||1)>.3)r106Hit(R,W.dmg,'m')}r106Flush()}return r}}
{const _ex=explode;explode=function(x,z,r,dmg){const out=_ex.apply(this,arguments);if(R106.on&&mode==='play'){r106Push(['x',Math.round(x*10),Math.round(z*10),Math.round(r*10)]);
  for(const R of r106Targets()){const d=dist(x,z,R.x,R.z);if(d<r)r106Hit(R,dmg*(1-d/r*.6),'n')}r106Flush()}return out}}
{const _die=die;die=function(){const was=P.dead;const r=_die.apply(this,arguments);if(R106.on&&!was&&P.dead){const lb=R106.lastBy,by=lb&&performance.now()-lb.t<5000?lb.id:'';r106Push(R106.zapK?['k','',1]:['k',by]);if(R106.zapK)r106Say(`🛡 ${R106.name||'나'} 님이 안전 구역에서 사람을 공격하다 쓰러졌어요`,'#ff7a6e');else r106Say(by?`⚔ ${r106PeerName(by)} ▶ ${R106.name||'나'}`:`☠ ${R106.name||'나'} 님이 쓰러졌어요`,'#ff7a6e');R106.zapK=false;R106.lastBy=null}return r}}

/* ---------- 다른 사람이 지은 것은 내 화면에서 건드리지 않아요 ---------- */
{const _cd=canDemo;canDemo=function(s){if(s&&s.r106)return false;return _cd.apply(this,arguments)}}
{const _sl=sLabel;sLabel=function(s){if(s&&s.r106)return null;return _sl.apply(this,arguments)}}
if(typeof r95HitStruct==='function'){const _h=r95HitStruct;r95HitStruct=function(s,dmg,x,z){if(s&&s.r106){try{puff(x,(s.m?s.m.position.y:hAt(x,z))+1,z,0xb9a27a,4,.5)}catch(e){}return}return _h.apply(this,arguments)}}

/* ---------- 채팅 · 말풍선 자리 ---------- */
{const _cs=CHAT.send;CHAT.send=function(){const ci=$('chatIn'),raw=ci?ci.value:'',c0=this.cool;const r=_cs.apply(this,arguments);
  if(R106.on&&this.cool>c0){const s=r106Clean(raw.replace(/[\u0000-\u001f]/g,''),this.max);if(s){r106Push(['c',s]);r106Say(s,'#fff',R106.name||'나','#ffe08a')}}return r}}
{const _an=CHAT.anchor;CHAT.anchor=function(key){if(typeof key==='string'&&key.startsWith('r:')){const R=R106.peers.get(key.slice(2));if(!R||!R.a||!R.a.root.parent||R.hp<=0||INT.on||dist(R.x,R.z,P.x,P.z)>40)return null;return{x:R.x,z:R.z,y:R.y+3.55}}return _an.apply(this,arguments)}}

/* ---------- 매 장면에 끼우기 · 부활 자리 ---------- */
{const _nu=NET.upd;NET.upd=function(dt){_nu.call(this,dt);try{r106Upd(dt)}catch(e){if(!R106.e1){R106.e1=1;console.error('106차',e)}}}}
{const _fx=drawFx;drawFx=function(dt){_fx(dt);if(mode==='play')try{r106Draw(fctx,Math.max(.8,UIS*1.25))}catch(e){}}}
{const _ps=portSpawn;portSpawn=function(only){const sp=_ps.apply(this,arguments);if(!R106.on||only!=null)return sp;for(let i=0;i<6;i++){if(![...R106.peers.values()].some(R=>R.ok&&dist(R.x,R.z,sp.x,sp.z)<2.5))return sp;const s2=_ps.apply(this,arguments);sp.x=s2.x;sp.z=s2.z;sp.p=s2.p}return sp}}
{const _st=startPlay;startPlay=function(){const ni=$('nameIn');if(ni&&R106.on){R106.name=r106Clean(ni.value,12);try{localStorage.setItem('fi_name',R106.name)}catch(e){}}R106.last='';R106.bsig=null;return _st.apply(this,arguments)}}
if(typeof toTitle==='function'){const _tt=toTitle;toTitle=function(){const r=_tt.apply(this,arguments);if(R106.on&&R106.sentPlay){R106.sentPlay=false;R106.last='';R106.room.presence({v:null,s:null,e:null,bs:null}).catch(()=>{})}return r}}
r106Boot();
