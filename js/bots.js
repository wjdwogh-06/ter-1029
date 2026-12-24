'use strict';
/* ===== 돌아다니는 봇 10명 (111차, 기획자 12-24 22:06: '에이아이봇을 10명 정도만, 적당히 돌아다니는 봇') =====
   길을 따라 섬을 돌고 가끔 서서 두리번거려요. 어디 있는지는 시계(Date.now)로 정해서 같이 하는 사람 모두에게 같은 곳에 보여요.
   먼저 덤비지 않아요. 맞으면 8초 동안 멈춰 서서 총으로 되쏘고, 쓰러지면 가방을 떨어뜨리고 1분 반~3분 뒤 다시 나와요.
   쏘는 것·맞는 것은 각자 화면에서 계산해요(쓰러진 것만 world111 기록으로 모두에게). */
const BOTS={n:10,sp:2.7,hp:100,slot:90e3,L:[],on:true,names:['감자','두부','라떼','모찌','보리','설기','앙꼬','초코','호두','쿠키'],guns:['pistol','rifle','ar','pistol','burst','smg','rifle','pistol','shotgun','ar']};
const botDist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
/* 길을 이어 붙인 산책 길(번호마다 다르고 늘 같아요). 끝나면 되돌아와요 */
function botRoute(i){let R=null;for(let k=0;k<12&&!(R&&R.len>350);k++)R=botRoute1(i,k*50);return R}
function botRoute1(i,h){const E=ROADS.flatMap(r=>[{r,p:r.p},{r,p:r.p.slice().reverse()}]).filter(e=>e.p.length>3);let cur=E[Math.floor(hash(i,1+h,1201)*E.length)],P=cur.p.slice(),last=cur.r;
 for(let k=0;k<9;k++){const e=P[P.length-1],N=E.filter(q=>q.r!==last&&botDist(q.p[0],e)<7);if(!N.length)break;cur=N[Math.floor(hash(i,k+2+h,1202)*N.length)];P=P.concat(cur.p);last=cur.r}
 const L=[0];for(let k=1;k<P.length;k++)L.push(L[k-1]+botDist(P[k],P[k-1]));return{P,L,len:L[L.length-1]}}
/* 시각 → 길 위 자리. 45m마다 3~7초 쉬어요(쉬는 시간도 시각으로 정해요) */
function botPlan(b,ms){const R=b.R,seg=45,n=Math.max(1,Math.round(R.len/seg)),T=[];if(!b.T){let t=0;for(let k=0;k<n*2;k++){t+=R.len/n/BOTS.sp;T.push(t);t+=3+hash(b.i,k,1203)*4;T.push(t)}b.T=T;b.cyc=t}
 const t=(ms/1000+hash(b.i,9,1204)*b.cyc)%b.cyc;let k=0;while(b.T[k]<=t)k++;const leg=k>>1,rest=k&1,t0=k?b.T[k-1]:0,f=rest?1:(t-t0)/(b.T[k]-t0),u=(leg+f)*R.len/n,s=u<=R.len?u:2*R.len-u;
 let a=0,z=R.L.length-1;while(z-a>1){const m=(a+z)>>1;if(R.L[m]<=s)a=m;else z=m}const q=(s-R.L[a])/((R.L[z]-R.L[a])||1),off=(hash(b.i,5,1205)-.5)*1.6,dx=R.P[z][0]-R.P[a][0],dz=R.P[z][1]-R.P[a][1],l=Math.hypot(dx,dz)||1;
 return{x:R.P[a][0]+dx*q-dz/l*off,z:R.P[a][1]+dz*q+dx/l*off,rest}}
const botSlot=()=>Math.floor(Date.now()/BOTS.slot),botDead=b=>{const s=botSlot();return w111Got('b',b.i+':'+s)||w111Got('b',b.i+':'+(s-1))};
function botInit(){if(BOTS.L.length||!ROADS.length)return;const ch=Object.keys(ISL_COL);for(let i=0;i<BOTS.n;i++){const b={i,n:BOTS.names[i],gun:BOTS.guns[i],ch:ch[i%ch.length],hp:BOTS.hp,x:0,z:0,rot:0,cd:0,mad:0,dead:0,a:null,hitT:-9};b.R=botRoute(i);const p=botPlan(b,Date.now());b.x=p.x;b.z=p.z;BOTS.L.push(b)}}
function botShow(b,on){if(on&&!b.a){b.a=new Actor('hero');scene.remove(b.a.root);const ns=DOG.noShell;DOG.noShell=true;try{dogApply(b.a,b.ch+'_lo')}finally{DOG.noShell=ns}b.a.weapon(b.gun);b.a.play('Idle',{force:1})}
 if(b.a){if(on&&b.a.root.parent!==scene)scene.add(b.a.root);if(!on&&b.a.root.parent)scene.remove(b.a.root)}}
/* q = 내 포탑이 맞힘(나에게 되쏘지 않아요) */
function botHit(b,d,q){if(b.dead||b.hp<=0||!q&&inSafe(P.x,P.z)||inSafe(b.x,b.z))return;b.hp-=d;if(!q)b.mad=8;b.hitT=gt;const y=hAt(b.x,b.z);ftext(b.x,y+2.9,b.z,String(Math.round(d)),'#ffe08a');puff(b.x,y+1.4,b.z,0xb3352b,3,.7);if(b.hp>0){if(b.a)b.a.play('Hit_A',{once:1,lock:.2,force:1});return}
 b.dead=1;b.dt=0;b.mad=0;if(b.a)b.a.play('Death_A',{once:1,lock:9,force:1});w111Log('b',b.i+':'+botSlot());S.st.kills=(S.st.kills||0)+1;const o={coin:30+Math.floor(Math.random()*90),ammoS:8+Math.floor(Math.random()*18)};if(Math.random()<.35){const q=catPick(CAT.box,3);o[q[0]]=q[1]}
 addDrop(b.x,b.z,o);toast(q?`🛡 내 포탑이 봇 ${b.n}를 쓰러뜨렸어요`:`⚔ 봇 ${b.n} 쓰러뜨림 · 가방을 떨어뜨렸어요`);jingle([659,880])}
const botNear=()=>BOTS.on&&!INT.on?BOTS.L.filter(b=>!b.dead&&b.a&&b.a.root.parent===scene):[];
/* 내 총알·주먹·수류탄 */
{const _hs=hitscan;hitscan=function(ox,oz,dx,dz,range,dmg){const bt=_hs.apply(this,arguments);if(!R95.shooting)return bt;let best=null,b2=bt;for(const b of botNear()){const rx=b.x-ox,rz=b.z-oz,t=rx*dx+rz*dz;if(t<0||t>b2||Math.abs(rx*dz-rz*dx)>=.8)continue;b2=t;best=b}if(best){botHit(best,dmg);return b2}return bt}}
{const _up=updPlayer;updPlayer=function(dt){const hit=P.hitT>0&&P.hitT-dt<=0&&P.hitW&&!P.dead&&!busy,W=P.hitW,rot=P.rot,r=_up.apply(this,arguments);if(hit&&W)for(const b of botNear()){const dx=b.x-P.x,dz=b.z-P.z,d=Math.hypot(dx,dz);if(d<(W.range||1.6)+.4&&(dx*Math.sin(rot)+dz*Math.cos(rot))/(d||1)>.3)botHit(b,W.dmg)}return r}}
{const _ex=explode;explode=function(x,z,r,dmg){const o=_ex.apply(this,arguments);if(mode==='play'&&dmg)for(const b of botNear()){const d=dist(x,z,b.x,b.z);if(d<r)botHit(b,dmg*(1-d/r*.6))}return o}}
/* 되쏘기: 총마다 피해는 같고, 사람보다 느리고 덜 맞아요 */
function botShoot(b,d){const w=WEAP[b.gun],dx=(P.x-b.x)/(d||1),dz=(P.z-b.z)/(d||1);let B=null;try{B=r95Block(b.x+dx*.6,b.z+dz*.6,dx,dz,d-.6)}catch(e){}if(B){b.cd=.5;return}
 b.cd=Math.max(.75,w.cd*(w.fm==='auto'||w.fm==='burst'?6:1.7));const hit=Math.random()<clamp(.72-d*.018-(P.moving?.14:0),.2,.7),m=hit?0:(Math.random()<.5?-1:1)*(1+Math.random()),y=hAt(b.x,b.z);tracer(b.x+dx*.8,y+1.25,b.z+dz*.8,P.x+dz*m,groundY(P.x,P.z)+1.2,P.z-dx*m);if(d<24)shotSfx(b.gun);
 if(b.a)b.a.play(w.h1?'1H_Ranged_Shoot':'2H_Ranged_Shoot',{once:1,lock:.25,force:1,speed:1.5});if(hit)hurtPlayer(Math.min(22,w.dmg*(w.pel?3:w.bn||(w.fm==='auto'?2:1))))}
function botTick(dt){botInit();const now=Date.now(),vis=!INT.on&&mode==='play';for(const b of BOTS.L){const gone=botDead(b);
  if(b.dead){b.dt+=dt;if(!gone&&b.dt>4){b.dead=0;b.hp=BOTS.hp;const p=botPlan(b,now);b.x=p.x;b.z=p.z;if(b.a){b.a.lock=0;b.a.play('Idle',{force:1})}}else if(b.dt>6){botShow(b,false);continue}}else if(gone){b.dead=1;b.dt=0;if(b.a){b.a.play('Death_A',{once:1,lock:9,force:1})}}
  const d=dist(b.x,b.z,P.x,P.z),on=vis&&d<48;if(!b.dead){let mv=0;
   if(b.mad>0&&!P.dead&&!INT.on){b.mad-=dt;const want=Math.atan2(P.x-b.x,P.z-b.z);b.rot=turn(b.rot,want,Math.min(1,dt*7));b.cd-=dt;const w=WEAP[b.gun];if(d>Math.min(w.range,18)*.9){const nx=b.x+Math.sin(want)*2.6*dt,nz=b.z+Math.cos(want)*2.6*dt;if(!blocked(nx,nz,.4)&&hAt(nx,nz)>.4){b.x=nx;b.z=nz;mv=1}}else if(b.cd<=0&&!inSafe(P.x,P.z))botShoot(b,d)}
   else{if(b.hp<BOTS.hp&&gt-b.hitT>12)b.hp=Math.min(BOTS.hp,b.hp+dt*6);const p=botPlan(b,now),e=dist(p.x,p.z,b.x,b.z);if(e>40||!on&&e>.1){b.x=p.x;b.z=p.z}else if(e>.12){const v=Math.min(e,(e>1.2?Math.min(8,3.6+e*.45):BOTS.sp*1.05)*dt);b.rot=turn(b.rot,Math.atan2(p.x-b.x,p.z-b.z),Math.min(1,dt*7));b.x+=(p.x-b.x)/e*v;b.z+=(p.z-b.z)/e*v;mv=e>1.2?2:1}}
   if(b.a&&on)b.a.play(mv===2?'Running_A':mv?'Walking_A':'Idle')}
  botShow(b,on);if(on&&b.a){b.a.lock=Math.max(0,b.a.lock-dt);b.a.root.position.set(b.x,groundY(b.x,b.z),b.z);b.a.root.rotation.y=b.rot;b.a.mixer.update(dt)}}}
{const _ue=updEnv;updEnv=function(dt){const r=_ue.apply(this,arguments);if(mode==='play'&&BOTS.on)try{botTick(dt||0)}catch(e){if(!BOTS.err){BOTS.err=1;console.error('봇',e)}}return r}}
{const _df=drawFx;drawFx=function(dt){_df.apply(this,arguments);if(mode!=='play')return;const c=fctx,k=Math.max(.8,UIS*1.25);for(const b of botNear()){const s=scr(b.x,hAt(b.x,b.z)+3.2,b.z);if(!s[2])continue;uiPill(c,'🤖 '+b.n,s[0],s[1]-4*k,11*k,'rgba(91,61,43,.82)','#fff');
  if(b.hp<BOTS.hp){const w=32*k;c.fillStyle='rgba(59,42,32,.75)';c.fillRect(s[0]-w/2-1,s[1]+8*k-1,w+2,4*k+2);c.fillStyle=b.hp<25?'#E5534B':'#45B864';c.fillRect(s[0]-w/2,s[1]+8*k,w*clamp(b.hp/BOTS.hp,0,1),4*k)}}}}
