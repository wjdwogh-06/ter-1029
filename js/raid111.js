'use strict';
/* ===== 집 털기 (111차, 기획자 12-24: '계속 집털고 낚시하고 약탈하고 난장판 24시간 서버') =====
   남의 텐트·집은 문에 체력이 있어요. 총·석궁·수류탄으로 부수면 10분 동안 누구나 들어가 보관함을 털 수 있어요.
   한 번 털리기 시작하면 10분 뒤 닫히고 4시간 동안 보호돼요. 물건 종류마다 절반까지만 가져가요 → 하루 자고 와도 다 잃지는 않아요.
   처음 시작한 사람은 1시간 보호(남의 집을 털거나 부수면 바로 끝). 주인이 꺼져 있어도 똑같아요.
   기록은 r107의 acts('o' = 문 부숨, 't' = 꺼내 감), 주인이 들어오면 자기 기지 문서(rd)에 옮겨 적어요. */
const RAID={hp:{ptent:200,phouse:600,phouse2:800},open:10*60e3,shield:4*3600e3,start:3600e3,half:.5,dmg:new Map()};
const raidDoorKey=s=>homeKey(s);
/* 남의 기지 상태: {open: 문별 열린 끝 시각, rs: 이번 약탈이 시작된 시각, np: 새내기 보호 끝, tk: 이번에 이미 빠진 물건} */
function raidState(uid){const B=R107.bases.get(uid),now=Date.now(),o={open:{},rs:0,np:0,tk:{}};if(!B)return o;const rd=B.rd&&typeof B.rd==='object'?B.rd:{};
 const life=RAID.open+RAID.shield;if(+rd.rs>0&&now-rd.rs<life){o.rs=+rd.rs;o.tk=r107Items(rd.tk)}o.np=Math.min(+rd.np||0,now+RAID.start);
 const od=rd.o&&typeof rd.o==='object'?rd.o:{};for(const k in od)if(+od[k]>now&&+od[k]<now+RAID.open+60e3)o.open[k]=+od[k];
 for(const[,e]of r107Pend(uid,B).sort((a,b)=>a[1][0]-b[1][0])){const t=e[1]*1000;if(e[4]==='o'&&t+RAID.open>now)o.open[String(e[5])]=Math.max(o.open[String(e[5])]||0,t+RAID.open);
  if(e[4]==='t'){if(!o.rs&&now-t<life)o.rs=t;const it=r107Items(e[5]);if(o.rs&&t>=o.rs)for(const k in it)o.tk[k]=(o.tk[k]||0)+it[k]}}
 return o}
const raidShield=(st,now=Date.now())=>st.rs&&now>=st.rs+RAID.open?st.rs+RAID.open+RAID.shield:st.np>now?st.np:0;
const raidLeft=ms=>{const m=Math.ceil(ms/60e3);return m>=60?Math.floor(m/60)+'시간'+(m%60?` ${m%60}분`:''):m+'분'};
function door111Open(s){if(!s||!s.r107||!isZoneT(s.t))return false;const st=raidState(s.r107);return !raidShield(st)&&(st.open[raidDoorKey(s)]||0)>Date.now()}
/* 문 맞히기(r107 r95HitStruct에서 불러요). 체력은 때린 사람마다 따로 세고, 2분 안 때리면 다시 차요 */
function raidHit(s,dmg,x,z){const y=(s.m?s.m.position.y:hAt(x,z))+1.4;puff(x,y,z,0xb9a27a,4,.5);if(!R95.shooting)return;
 if(R107.dbOk===false){r107NoW();return}const st=raidState(s.r107),sh=raidShield(st);
 if(sh){ftext(x,y+.8,z,'🛡 보호 중 '+raidLeft(sh-Date.now()),'#9fe0ff');return}if(door111Open(s))return;
 const M=RAID.hp[s.t]||600,k=r107Key(s),now=Date.now();let d=RAID.dmg.get(k);if(!d||now-d.t>120e3)d={hp:M,t:now};d.hp-=dmg;d.t=now;RAID.dmg.set(k,d);S.np111=0;
 s.dhp111=Math.max(0,d.hp);s.dht111=performance.now();
 if(d.hp<=0){RAID.dmg.delete(k);if(r107Act(s.r107,'o',raidDoorKey(s))){puff(s.x,y,s.z,0x8a7a62,16,1.3);boom(x,y-.6,z,2);jingle([392,523,784]);toast(`🚪 ${s.by||'누군가'}의 문을 부쉈어요 · 10분 동안 들어갈 수 있어요`);if(R106.on)r106Push(['r',s.r107.slice(0,60),Math.round(s.x),Math.round(s.z)])}}}
/* 같이 켜 둔 주인에게 바로 알리기 */
{const _e=r106Ev;r106Ev=function(R,e){if(e[1]==='r'){if(R107.uid&&e[2]===R107.uid.slice(0,60)&&isFinite(+e[3])&&isFinite(+e[4])){const t=`🚨 ${R.nm||'누군가'} 님이 내 집 문을 부쉈어요! ${w111Dir(+e[3],+e[4])}`;toast(t);r106Say(t,'#ff7a6e');sfx(880,.2,'square',.06);sfx(660,.3,'square',.06)}return}return _e.apply(this,arguments)}}
/* 문 체력 막대 · 보호 표시 */
{const _df=drawFx;drawFx=function(dt){_df.apply(this,arguments);if(mode!=='play'||INT.on)return;const c=fctx,k=Math.max(.8,UIS*1.25),now=performance.now();
 for(const s of structs){if(!s.r107||!isZoneT(s.t))continue;const d=dist(s.x,s.z,P.x,P.z);if(d>15)continue;const hit=s.dht111&&now-s.dht111<4000;if(!hit&&now-(s.rck111||0)>1000){s.rck111=now;const st=raidState(s.r107),sh=raidShield(st);s.rlb111=sh?['🛡 '+raidLeft(sh-Date.now()),0]:door111Open(s)?['🚪 문이 부서졌어요',1]:null}
  if(!hit&&!s.rlb111)continue;const p=scr(s.x,hAt(s.x,s.z)+3.6,s.z);if(!p[2])continue;
  if(hit){const M=RAID.hp[s.t]||600,f=clamp((s.dhp111||0)/M,0,1),w=84*k;uiPill(c,`🚪 ${Math.ceil(s.dhp111||0)} / ${M}`,p[0],p[1],12*k,UIC.pn,UIC.tx,UIC.pn3);c.fillStyle='rgba(40,28,20,.55)';c.fillRect(p[0]-w/2,p[1]+13*k,w,6*k);c.fillStyle=f>.5?'#f2a33a':'#e0533f';c.fillRect(p[0]-w/2,p[1]+13*k,w*f,6*k)}
  else uiPill(c,s.rlb111[0],p[0],p[1],11.5*k,s.rlb111[1]?UIC.red:'rgba(63,143,154,.92)','#fff')}}}
/* 꺼낼 수 있는 양: 털리기 시작했을 때 양의 절반까지 */
function raidMax(uid,inv){const B=R107.bases.get(uid),st=raidState(uid),o={},now=Date.now();if(!B||raidShield(st,now))return o;
 for(const k in inv){const all=inv[k]+(st.tk[k]||0),m=Math.min(inv[k],Math.ceil(all*RAID.half)-(st.tk[k]||0));if(m>0)o[k]=m}return o}
/* 주인 쪽: 받은 기록을 내 기지 문서에 옮겨 적기 */
function raidMineDoc(){const now=Date.now(),R=S.rd111=S.rd111||{o:{},rs:0,tk:{}},o={};for(const k in R.o)if(R.o[k]>now)o[k]=R.o[k];R.o=o;if(R.rs&&now-R.rs>RAID.open+RAID.shield){R.rs=0;R.tk={}}
 return{o:Object.assign({},R.o),rs:R.rs,tk:Object.assign({},R.tk),np:S.np111>now?S.np111:0}}
function raidMine(e){raidMineDoc();const R=S.rd111,t=e[1]*1000,now=Date.now();if(e[4]==='o'){if(t+RAID.open>now)R.o[String(e[5])]=t+RAID.open}
 else if(e[4]==='t'){if(!R.rs&&now-t<RAID.open+RAID.shield)R.rs=t;if(R.rs){const it=r107Items(e[5]);for(const k in it)R.tk[k]=(R.tk[k]||0)+it[k]}}}
/* 수류탄은 지은 것과 문도 크게 깎아요 */
{const _ex=explode;explode=function(x,z,r,dmg){const out=_ex.apply(this,arguments);if(mode!=='play'||!dmg||INT.on)return out;const L=structs.filter(s=>BUILDS[s.t]&&!s.in&&!s.own&&dist(s.x,s.z,x,z)<r+Math.max(sdef(s).bx,sdef(s).bz)&&sGap(x,z,s)<r*.6),was=R95.shooting;R95.shooting=1;
 try{for(const s of L)r95HitStruct(s,isZoneT(s.t)?200:150,clamp(x,s.x-1,s.x+1),clamp(z,s.z-1,s.z+1))}finally{R95.shooting=was}return out}}
{const _sp=startPlay;startPlay=function(){const r=_sp.apply(this,arguments);if(S&&S.np111===undefined)S.np111=Date.now()+RAID.start;return r}}
