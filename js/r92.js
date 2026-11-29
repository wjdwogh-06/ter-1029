'use strict';
/* ===== 92차(기획자 11-29 13:35 — 디자인 대화에서 기획자 요청으로 규칙 일) =====
   ① 상호작용 창(작업대·굽기·상자·자판기…)이 화면을 다 가리지 않게 작게
   ② 관리자 아이템 목록: look.js에 모양만 있고 안 들어가 있던 설치물(텃밭 3×3·난로·배터리·스프링클러)을 키트로
   ③ 동굴 9999 보물 상자 없앰
   ④ 일반 보급지 상자 4~8개(곳마다 섞어서), 큰 보급 기지도 8개. 특수 보급지(동북섬 동쪽 겨울 분지)는 3개 그대로
   ⑤ 모터보트 = 기름 1통에 10분(달릴 때만 닳아요), 기름이 없으면 못 움직여요
   ⑥ 표적용 허수아비: 때리면 피해 숫자만 떠요(안 부서짐) */

/* ---------- ① 창 크기 ---------- */
{const _l=layoutPanel;layoutPanel=function(){_l.apply(this,arguments);const el=$('panel');if(!panel||el.classList.contains('side'))return;
 const port=VW<=VH,big=panel==='devitem'||panel==='dev'||panel==='map';if(big)return;
 const w=port?Math.min(VW-24,520):Math.round(clamp(VW*.6,340,700)),h=port?Math.round(clamp(VH*.6,320,620)):Math.round(clamp(VH*.8,240,440));
 Object.assign(el.style,{width:w+'px',height:h+'px',left:'',top:port?Math.round((VH-h)/2)+'px':Math.round((VH-h)/2)+'px',transform:'translateX(-50%)'});
 if(panel==='box'&&typeof boxFit==='function')try{boxFit()}catch(e){}}}

/* ---------- ② 설치물 넷 (텃밭 3×3 · 난로 · 배터리 · 스프링클러) — 기능은 아직, 놓기만 ---------- */
for(const [id,p,c,d] of[['garden',600,{wood:6},'3×3 나무 텃밭 상자. 지금은 꾸밈용이에요 (기능·가격 임시)'],['stove',900,{stone:4,ore_iron:2},'무쇠 난로. 지금은 꾸밈용이에요 (임시)'],
 ['battery',800,{copper:2,ore_iron:1},'큰 배터리 상자. 지금은 꾸밈용이에요 (임시)'],['sprinkler',400,{ore_iron:1,copper:1},'물 뿌리개. 지금은 꾸밈용이에요 (임시)']]){
 if(typeof LKB==='undefined'||!LKB[id])continue;const b=LKB[id];
 if(!BUILDS[id]||BUILDS[id].hide)BUILDS[id]={n:b.n,g:b.g,s:1,bx:b.bx,bz:b.bz,hp:b.hp,c,kit:'kit_'+id,inok:id==='stove'?1:undefined,d};
 ITEMS['kit_'+id]={n:b.n,ic:b.g,ty:'kit',b:id,p,d:d+'. 가방에서 눌러 놓아요'}}

/* ---------- ③ 동굴 보물 상자 없앰 ---------- */
if(typeof MO79_ROOMS!=='undefined')MO79_ROOMS.length=0;

/* ---------- ④ 보급지 상자 수 ---------- */
const SUP92={min:4,max:8,big:8};
const sup92Want=i=>SUP92.min+Math.floor(hash(i,7,92)*(SUP92.max-SUP92.min+1));
{const _sb=spBuild;spBuild=function(s){const r=_sb.apply(this,arguments);try{sup92More(s)}catch(e){console.error('92차 보급 상자',e)}return r}}
function sup92More(s){const i=s.i,T=SPT[SP_THEME[i]%SPT.length],m=i%2?-1:1,th=spGateDir(s),c=Math.cos(th),sn=Math.sin(th),F=SPF[SPF.length-1]||{hx:7.4,hz:7};
 const W=(lx,lz)=>{lx*=m;return[s.x+lx*c+lz*sn,s.z-lx*sn+lz*c]},want=sup92Want(i),have=s.cr?s.cr.length:0;if(have>=want)return;
 const keep=[];for(const d of T.de||[])keep.push([d[1],d[2],1.5]);for(const q of T.sb||[])keep.push([q[0],q[1],2.2]);if(T.tw)keep.push([T.tw[0],T.tw[1],2.4]);
 for(const q of[T.lamp,T.smoke,T.sign])if(q)keep.push([q[0],q[1],1.2]);for(const q of T.st||[])keep.push([q[1],q[2],2.2]);for(const q of T.cr)keep.push([q[0],q[1],0]);
 const hx=(F.hx||7.4)-1.5,hz=(F.hz||7)-1.5,y0=hAt(s.x,s.z),C=[];
 for(let lx=-hx;lx<=hx+.01;lx+=1.15)for(let lz=-hz;lz<=hz+.01;lz+=1.15){if(Math.abs(lx)<2.1&&lz>hz-3.2)continue;   /* 문에서 들어오는 길은 비워요 */
  if(keep.some(k=>Math.hypot(k[0]-lx,k[1]-lz)<k[2]))continue;C.push([lx,lz,hash(Math.round(lx*10),Math.round(lz*10),i*7+3)])}
 C.sort((a,b)=>a[2]-b[2]);let k=have;
 for(const [lx,lz] of C){if(k>=want)break;const [x,z]=W(lx,lz),h=hAt(x,z);if(h<.5||Math.abs(h-y0)>.3||onDock(x,z))continue;
  if(s.cr.some(o=>Math.hypot(o.x-x,o.z-z)<1.75))continue;if(blocked(x,z,.75))continue;
  const o=addStruct({t:'supply',x,z,r:th+hash(k,i,5)*1.2-.6,yo:0});o.li='s'+i+'_'+k;s.cr.push(o);k++}}
{const _bs=buildSupply;buildSupply=function(){const r=_bs.apply(this,arguments);try{if(typeof SUP_BIG!=='undefined')for(const s of structs.slice())if(typeof s.li==='string'&&s.li.startsWith('s'+SUP_BIG.i+'_')&&+s.li.split('_')[1]>=SUP92.big)removeStruct(s)}catch(e){console.error('92차 큰 보급 기지',e)}return r}}

/* ---------- ⑤ 모터보트 기름 ---------- */
const MB92={per:600,cap:6000};   /* 기름 1통 = 달리는 시간 10분, 100분까지 */
const mb92Fmt=t=>{t=Math.max(0,Math.ceil(t));return t>=60?Math.floor(t/60)+'분'+(t%60?' '+t%60+'초':''):t+'초'};
function mb92Fill(s){if(!s||s.t!=='mboat')return false;if((s.fuel||0)>MB92.cap-MB92.per){toast('⛽ 기름이 가득 찼어요');return false}
 if(!take('fuel',1)){toast('⛽ 기름이 없어요 — 자판기·보급 상자에서 구해요');return false}s.fuel=(s.fuel||0)+MB92.per;sfx(420,.12,'sine',.03);toast('⛽ 모터보트에 기름 1통 · '+mb92Fmt(s.fuel)+' 달릴 수 있어요');hudDirty=true;return true}
const mb92Near=()=>{if(RIDE.on&&RIDE.s&&RIDE.s.t==='mboat')return RIDE.s;let b=null,bd=4.5;for(const s of structs)if(s.t==='mboat'){const d=dist(s.x,s.z,P.x,P.z);if(d<bd){bd=d;b=s}}return b};
{const _bt=bagTap;bagTap=function(k){if(k==='fuel'){const s=mb92Near();if(s){mb92Fill(s);if(panel==='bag')renderPanel();return}}return _bt.apply(this,arguments)}}
{const _bd=b81Board;b81Board=function(s){const r=_bd.apply(this,arguments);if(s&&s.t==='mboat'&&RIDE.on&&!((s.fuel||0)>0)){if(invN('fuel')>0)mb92Fill(s);else toast('⛽ 기름이 없어서 움직일 수 없어요 — 가방의 기름을 누르면 넣어요')}return r}}
{const _br=b81Ride;b81Ride=function(dt){const s=RIDE.s,mb=s&&s.t==='mboat';let mx,mz;
 if(mb&&!((s.fuel||0)>0)&&!DEV.on){mx=inp.mx;mz=inp.mz;inp.mx=inp.mz=0;if((MB92.nt=(MB92.nt||0)-dt)<=0&&Math.hypot(mx,mz)>.3){MB92.nt=5;toast('⛽ 기름이 없어요 — 가방의 기름을 누르면 넣어요')}}
 let r;try{r=_br.apply(this,arguments)}finally{if(mx!==undefined){inp.mx=mx;inp.mz=mz}}
 if(mb&&RIDE.s===s&&RIDE.thr>.05&&!DEV.on&&s.fuel>0){const f0=s.fuel;s.fuel=Math.max(0,s.fuel-dt);if(f0>60&&s.fuel<=60)toast('⛽ 기름이 1분 남았어요');if(s.fuel<=0)toast('⛽ 기름이 떨어졌어요')}return r}}
{const _sl=sLabel;sLabel=function(s){if(s.t==='mboat')return'🚤 모터보트 타기 · ⛽ '+((s.fuel||0)>0?mb92Fmt(s.fuel):'없음');return _sl.apply(this,arguments)}}
{const _df=drawFx;drawFx=function(dt){_df.apply(this,arguments);try{if(mode!=='play'||!RIDE.on||!RIDE.s||RIDE.s.t!=='mboat')return;const s=RIDE.s,c=fctx,k=Math.max(.8,UIS*1.25),p=scr(s.x,1.9,s.z),f=s.fuel||0;
 uiPill(c,'⛽ '+(f>0?mb92Fmt(f):'기름 없음'),p[0],p[1],12*k,f>60?UIC.pn:UIC.red,f>60?UIC.tx:'#fff',f>60?UIC.pn3:undefined)}catch(e){}}}
if(ITEMS.fuel)ITEMS.fuel.d='기름통. 발전기·전력 증설한 집(작업대 기름 칸)·모터보트에 넣어요. 발전기 1통 = 4시간, 모터보트 1통 = 달리는 시간 10분(배 옆이나 탄 채로 가방에서 누르기)';
if(ITEMS.kit_mboat)ITEMS.kit_mboat.d='3인승 모터보트. 기름 1통 = 달리는 시간 10분, 기름이 없으면 못 움직여요 (가격 임시)';

/* ---------- ⑥ 표적용 허수아비 ---------- */
BUILDS.dummy92={n:'표적 허수아비',g:'dummy92',s:1,bx:.4,bz:.4,hp:1e9,c:{wood:3},kit:'kit_dummy92',inok:undefined,d:'때리면 피해 숫자만 떠요. 부서지지 않아요'};
ITEMS.kit_dummy92={n:'표적 허수아비',ic:'dummy92',ty:'kit',b:'dummy92',p:200,d:'총·근접 무기 피해를 시험해 보는 허수아비. 가방에서 눌러 놓아요'};
function dummy92Geo(){const W=0x9a6b3e,S=0xd9b25a,S2=0xc79a44,R=0xe0533f,CR=0xf7f0e3,P=[];
 P.push(pt(cyl(.07,.08,1.9,8),W,[0,.95,0]),pt(cyl(.26,.3,.08,12),0x7a5634,[0,.04,0]));              /* 기둥·받침 */
 P.push(pt(cyl(.05,.05,1.25,6),W,[0,1.45,0],[0,0,Math.PI/2]));                                      /* 팔 막대 */
 P.push(pt(cyl(.27,.23,.75,10),S,[0,1.2,0]),pt(cyl(.29,.29,.06,10),S2,[0,1.05,0]),pt(cyl(.29,.29,.06,10),S2,[0,1.4,0]));   /* 짚 몸통·끈 */
 for(const x of[-.55,.55])P.push(pt(cyl(.1,.07,.18,8),S,[x,1.45,0],[0,0,Math.PI/2]));
 P.push(pt(new THREE.SphereGeometry(.2,10,8),0xe8d3a6,[0,1.78,0]),pt(cyl(.21,.21,.05,10),S2,[0,1.62,0]));   /* 자루 머리 */
 P.push(pt(cyl(.2,.2,.03,20),CR,[0,1.22,.27],[Math.PI/2,0,0]),pt(cyl(.14,.14,.035,20),R,[0,1.22,.275],[Math.PI/2,0,0]),pt(cyl(.075,.075,.04,16),CR,[0,1.22,.28],[Math.PI/2,0,0]),pt(cyl(.03,.03,.045,10),R,[0,1.22,.285],[Math.PI/2,0,0]));   /* 앞 과녁 */
 GEO.dummy92=mg(P)}
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg.apply(this,arguments);try{dummy92Geo()}catch(e){console.error('92차 허수아비',e)}}}
function dummy92Hit(s,d){if(!s||!s.m)return;const y=groundY(s.x,s.z);ftext(s.x,y+2.3,s.z,String(Math.round(d)),'#ffe08a');puff(s.x,y+1.2,s.z,0xd9b25a,3,.6);s.wob=1;s.tot=(s.tot||0)+d;s.tt=3;if(Math.random()<.5)sfx(180+Math.random()*60,.05,'square',.02)}
{const _hs=hitscan;hitscan=function(ox,oz,dx,dz,range,dmg){let bt=_hs.apply(this,arguments);let best=null,b2=bt;
 for(const s of structs){if(s.t!=='dummy92')continue;const rx=s.x-ox,rz=s.z-oz,t=rx*dx+rz*dz;if(t<0||t>b2)continue;if(Math.abs(rx*dz-rz*dx)<.5){b2=t;best=s}}
 if(best){dummy92Hit(best,dmg);return b2}return bt}}
{const _at=attack;attack=function(){const id=curId(),w=WEAP[id],c0=P.cd;const r=_at.apply(this,arguments);try{if(c0<=0&&P.cd>0&&(!w||w.melee||!id)){const rg=(w&&w.range||1.6)+.5,fx=Math.sin(P.rot),fz=Math.cos(P.rot);
 for(const s of structs){if(s.t!=='dummy92')continue;const dx=s.x-P.x,dz=s.z-P.z,d=Math.hypot(dx,dz);if(d>rg||d<.01||(dx*fx+dz*fz)/d<.35)continue;dummy92Hit(s,(P.hitW&&P.hitW.dmg)||(w&&w.dmg)||5);break}}}catch(e){}return r}}
{const _ue=updEnv;updEnv=function(dt){const r=_ue.apply(this,arguments);for(const s of structs)if(s.t==='dummy92'&&s.m){if(s.wob>0){s.wob=Math.max(0,s.wob-(dt||0)*2.2);s.m.rotation.z=Math.sin(s.wob*14)*.12*s.wob}if(s.tt>0){s.tt-=dt||0;if(s.tt<=0)s.tot=0}}return r}}
{const _sl=sLabel;sLabel=function(s){if(s.t==='dummy92')return null;return _sl.apply(this,arguments)}}
