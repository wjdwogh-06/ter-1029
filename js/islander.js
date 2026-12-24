'use strict';
/* ===== 섬사람(기본 캐릭터) =====
   큰 머리 + 짧은 몸 + 부풀린 파카 + 털실 모자 + 작은 배낭. 위에서 멀리 봐도 재킷·모자·배낭 색만으로 누군지 알아보게 했어요.
   dog.js와 같은 방식(거리 함수 → 메시, 같은 뼈대·스프링)이라 총·낚싯대·모자·신발·앉기가 모두 그대로 돼요.
   색 묶음은 ISL_COL, 비율은 ISLV. 한 사람 = 그리기 3번(몸 한 장 + 머리 한 장 + 털실 모자). */
const ISLV={human:1,hip:.36,legTop:.4,knee:.25,ankle:.11,sh:1.0,hy:1.55,ax:-.02,lx:.145,T:[[0,.62,0,.38,.36,.33],[0,.95,0,.31,.3,.28]],tk:.2,legR:[.14,.135],eye:[.05,.07,.028],wag:[0,0,0]};
const ISL_COL={
 isl_r:{n:'빨강',dot:'#d8432f',coat:0xd8432f,coat2:0xb03224,hat:0x2f4470,hat2:0xf3ead6,hair:0x4a2c1e,pant:0x37456a,boot:0x80502f,pack:0xe2b04a,mitt:0x2f4470},
 isl_y:{n:'노랑',dot:'#eab12f',coat:0xeab12f,coat2:0xc98d1d,hat:0xc9483a,hat2:0xf3ead6,hair:0x241d1c,pant:0x4a5a6b,boot:0x5a4034,pack:0x3a8088,mitt:0xc9483a},
 isl_b:{n:'파랑',dot:'#2f68bf',coat:0x2f68bf,coat2:0x224f98,hat:0xeaa23a,hat2:0xf3ead6,hair:0xc77a2f,pant:0x3b3f4c,boot:0x7a4a2c,pack:0xcf5f3c,mitt:0xeaa23a},
 isl_g:{n:'초록',dot:'#3f8f58',coat:0x3f8f58,coat2:0x2c6f42,hat:0xf0e4c8,hat2:0xd9763a,hair:0xe0b45c,pant:0x6b5138,boot:0x4b3a30,pack:0xd9763a,mitt:0xf0e4c8}};
for(const k in ISL_COL){DGV[k]=Object.assign({n:'섬사람',col:k,lo:1.3},ISLV);DGV[k+'_lo']=Object.assign({n:'섬사람',col:k,lo:1.75},ISLV)}   /* _lo = 같이 하는 다른 사람용(조각 약 1/3) */

function islShapes(V){const S={},Q=V.lo||1,e2=.018*Q,mixE=(a,b,v)=>dgMix(a,b,dgSm(-e2,e2,v)),K=ISL_COL[V.col],c=h=>dgC(h),HY=V.hy,sh=V.sh,X=V.lx,A=V.ax,CO=c(K.coat),CO2=c(K.coat2),HA=c(K.hat),HA2=c(K.hat2),HR=c(K.hair),PA=c(K.pant),BO=c(K.boot),PK=c(K.pack),MI=c(K.mitt),SK=c(0xf2bd92),SK2=c(0xe58f70),CRM=c(0xf5ead2),DK=c(0x2a2320),SO=c(0xe9dcc2);
 const sq=(x,z)=>z*1.1;
 /* 몸통(파카): 아래가 살짝 넓은 통 + 가로 누빔 */
 const torso=(x,y,z)=>{let d=dgRC(x,y,sq(x,z),0,.62,0,0,.98,0,.385,.29);d=dgX(d,.36-y,.07);return d},
  arm=(ax,y,z)=>dgRC(ax,y,z,.24+A,sh,0,.62+A,sh-.005,0,.17,.135);
 const coat0=(x,y,z)=>dgS(torso(x,y,z),arm(Math.abs(x),y,z),.1);
 const coat=(x,y,z)=>{const ax=Math.abs(x),t=Math.min(1,Math.max(0,(ax-.3)*9)),g1=Math.pow(Math.abs(Math.cos((y-.36)*Math.PI/.185)),8),g2=Math.pow(Math.abs(Math.cos((ax-.27)*Math.PI/.13)),8);return coat0(x,y,z)+.016*(g1*(1-t)+g2*t)};
 S.coat={F:coat,F0:coat0,b0:[-.86,.3,-.42],b1:[.86,1.3,.42],cell:.042*Q,skin:1,grp:'b',C:(x,y,z,nx,ny,nz)=>{const ax=Math.abs(x);let q=CO;if(z>.12&&ax<.028&&y<1.02)q=CO2;if(y<.43)q=dgMix(CO,CO2,.8);
   const pz=z>.14&&ax>.12&&ax<.27&&y>.56&&y<.7;if(pz&&(y>.665||y<.585||ax<.145||ax>.245))q=dgMix(CO,CO2,.75);return q}};
 /* 소매 끝 + 벙어리장갑 */
 S.mitt={F:(x,y,z)=>{const ax=Math.abs(x);let d=dgE(ax,y,z,.79+A,sh-.01,0,.135,.118,.13);d=dgS(d,dgE(ax,y,z,.75+A,sh+.01,.115,.055,.052,.06),.05);return dgS(d,Math.hypot(Math.max(0,Math.abs(ax-.665-A)-.02),Math.hypot(y-sh+.005,z)-.115)-.03,.012)},b0:[-1,.8,-.2],b1:[1,1.2,.24],cell:.04*Q,skin:1,grp:'b',
  C:(x,y,z)=>mixE(CRM,MI,Math.abs(x)-.7-A)};
 /* 바지 + 장화 */
 S.leg={F:(x,y,z)=>{const ax=Math.abs(x);let d=dgRC(ax,y,z,X,.46,0,X,.2,0,.165,.15);d=dgX(d,.19-y,.03);return dgS(d,dgE(x,y,z,0,.5,0,.3,.16,.26),.08)},b0:[-.36,.12,-.3],b1:[.36,.68,.3],cell:.05*Q,skin:1,grp:'b',C:()=>PA};
 S.boot={F:(x,y,z)=>{const ax=Math.abs(x);let d=dgRC(ax,y,z,X,.23,-.005,X,.1,0,.15,.14);d=dgX(d,y-.25,.03);d=dgS(d,dgE(ax,y,z,X,.095,.09,.148,.1,.19),.06);d=dgS(d,Math.hypot(Math.max(0,Math.abs(y-.245)-.012),Math.hypot(ax-X,z)-.135)-.03,.01);return dgX(d,-y,.02)},b0:[-.36,-.03,-.2],b1:[.36,.31,.32],cell:.04*Q,skin:1,grp:'b',
  C:(x,y,z)=>mixE(mixE(SO,BO,y-.052),CRM,y-.212)};
 /* 털 깃 */
 S.collar={F:(x,y,z)=>{const r=Math.hypot(x,z*1.06);return Math.hypot(r-.215,(y-1.165-.03*z)*.95)-.088+dgNz(x,y,z,22,.022)},b0:[-.34,1.03,-.33],b1:[.34,1.3,.33],cell:.045*Q,skin:1,bodyOnly:1,grp:'b',C:(x,y,z)=>dgFur(CRM,x,y,z,.7)};
 /* 배낭 + 아래 말아 둔 담요 */
 S.pack={F:(x,y,z)=>{const q=(px,py,pz,hx,hy,hz,r)=>{const a=Math.max(0,Math.abs(x-px)-hx),b=Math.max(0,Math.abs(y-py)-hy),e=Math.max(0,Math.abs(z-pz)-hz);return Math.hypot(a,b,e)-r};
   let d=q(0,.82,-.42,.15,.15,.06,.075);d=dgS(d,q(0,.74,-.53,.1,.06,.02,.045),.02);return Math.min(d,Math.max(Math.hypot(y-.565,z+.42)-.092,Math.abs(x)-.27))},b0:[-.31,.44,-.64],b1:[.31,1.1,-.24],cell:.042*Q,skin:1,bodyOnly:1,grp:'b',
  C:(x,y,z)=>y<.655&&Math.hypot(y-.565,z+.42)<.105?(Math.abs(Math.abs(x)-.16)<.028?DK:CRM):(y>.945||Math.abs(Math.abs(x)-.1)<.02&&z<-.5&&y>.78)?dgMix(PK,DK,.35):PK};
 /* 머리 */
 const headM=(x,y,z)=>{const Y=y-HY;let d=dgE(x,Y,z,0,0,0,.475,.43,.44);d=dgS(d,Math.min(dgE(x,Y,z,.2,-.15,.16,.2,.17,.2),dgE(x,Y,z,-.2,-.15,.16,.2,.17,.2)),.1);
  d=dgS(d,dgE(x,Y,z,0,-.075,.445,.045,.04,.045),.03);return dgS(d,Math.min(dgE(x,Y,z,.47,-.06,.02,.05,.085,.065),dgE(x,Y,z,-.47,-.06,.02,.05,.085,.065)),.04)};
 S.head={F:headM,b0:[-.56,HY-.5,-.5],b1:[.56,HY+.48,.54],cell:.044*Q,bone:'head',grp:'h',C:(x,y,z)=>{const Y=y-HY,ax=Math.abs(x),bl=1-dgSm(.05,.12,Math.hypot(ax-.27,(Y+.13)*1.25,(z-.33)*.6));let q=dgMix(SK,SK2,bl*.75);if(z>.46&&Math.abs(Y+.075)<.05&&ax<.05)q=dgMix(SK,SK2,.35);return q}};
 /* 머리카락: 뒤통수를 덮는 단발 + 이마 앞머리 */
 const hair=(x,y,z)=>{const Y=y-HY;let d=dgE(x,Y,z,0,.03,-.045,.53,.475,.475);d=dgX(d,-dgE(x,Y,z,0,-.26,.42,.455,.4,.4),.05);d=dgX(d,-.34-Y,.05);
   for(const[a,b,r]of[[-.24,.17,.09],[-.08,.145,.1],[.1,.16,.095],[.25,.18,.085]])d=dgS(d,dgE(x,Y,z,a,b,.365,r,.085,.07),.04);return d+.007*Math.sin(Math.atan2(x,z+.05)*26)*dgSm(.5,-.1,Y)};
 S.hair={F:hair,b0:[-.6,HY-.42,-.58],b1:[.6,HY+.56,.52],cell:.048*Q,bone:'head',grp:'h',C:(x,y,z)=>dgMix(HR,[HR[0]*.6,HR[1]*.6,HR[2]*.6],dgSm(.1,-.35,y-HY)*.6)};
 /* 눈썹·입 */
 const R0=(x,y)=>dgRay(headM,[x,y,1.4],[0,0,-1]),line=(P,r)=>{const L=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];L.push(lkRod(a,b,r,null,5))}return L},g=[];
 for(const s of[-1,1])g.push(...line([[s*.235,HY+.075],[s*.185,HY+.092],[s*.13,HY+.082]].map(p=>{const q=R0(...p);return[q[0],q[1],q[2]+.004]}),.013).map(q=>pt(q,K.hair)));
 g.push(...line([[-.05,HY-.183],[-.02,HY-.198],[.02,HY-.198],[.05,HY-.183]].map(p=>{const q=R0(...p);return[q[0],q[1],q[2]+.003]}),.011).map(q=>pt(q,0x8a3f30)));
 S.face={geo:mg(g),bone:'head',mat:'fur',grp:'h'};
 S.eyes=[1,-1].map(s=>{const p=R0(s*.175,HY-.03),n=dgGrad(headM,p[0],p[1],p[2],.003);return{p,n}});
 /* 털실 모자(진짜 모자를 쓰면 숨겨요) */
 const tl=.16,hatY=(y,z)=>(y-HY-.235)+z*tl;
 S.beanie={F:(x,y,z)=>{const Y=y-HY,h=hatY(y,z),an=Math.atan2(x,z+.03),rb=.006*Math.cos(an*30)*(V.lo>1.5?0:1);let d=dgE(x,Y,z,0,.1,-.04,.555,.52,.515);d=dgX(d,-h+.02,.04)+rb;
   const R=Math.hypot(x/.545,(z+.045)/.505),br=Math.hypot((R-1)*.52,Math.max(0,Math.abs(h-.03)-.055))-.05;d=dgS(d,br+rb*1.6,.02);return dgS(d,Math.hypot(x,Y-.7,z+.12)-.125+dgNz(x,y,z,20,.05),.02)},
  b0:[-.68,HY+.02,-.66],b1:[.68,HY+.9,.62],cell:.04*Q,bone:'head',grp:'c',C:(x,y,z)=>{const Y=y-HY,h=hatY(y,z);if(Math.hypot(x,Y-.7,z+.12)<.165)return dgFur(HA2,x,y,z,1);return mixE(HA2,mixE(HA2,HA,Math.abs(h-.24)-.04),h-.115)}};
 S.all=(x,y,z)=>Math.min(coat0(x,y,z),headM(x,y,z),hair(x,y,z),S.beanie.F(x,y,z),S.boot.F(x,y,z),S.leg.F(x,y,z),S.pack.F(x,y,z));S.neckY=1.15;return S}

/* 조각 합치기: 몸(피부) 한 장, 머리 한 장, 털실 모자 한 장 */
function islMerge(L){const names=Object.keys(L[0].attributes),out=new THREE.BufferGeometry();let n=0;const I=[];for(const g of L){const N=g.attributes.position.count;if(g.index)for(const v of g.index.array)I.push(v+n);else for(let i=0;i<N;i++)I.push(i+n);n+=N}
 for(const k of names){const a0=L[0].attributes[k],A=new a0.array.constructor(n*a0.itemSize);let o=0;for(const g of L){A.set(g.attributes[k].array,o);o+=g.attributes[k].array.length}out.setAttribute(k,new THREE.BufferAttribute(A,a0.itemSize))}out.setIndex(I);out.computeBoundingSphere();return out}
{const _db=dgBuild;dgBuild=function(v){if(DOG.GS[v])return DOG.GS[v];const G=_db.apply(this,arguments);if(!DGV[v].human)return G;const by={};const GR={coat:'b',mitt:'b',leg:'b',boot:'b',collar:'b',pack:'b',head:'h',hair:'h',face:'h',beanie:'c'};
  for(const p of G.parts)(by[GR[p.k]]=by[GR[p.k]]||[]).push(p);
  G.parts=Object.keys(by).map(k=>{const L=by[k],b=L[0];return{k:k==='c'?'beanie':k,bone:b.bone,g:L.length>1?islMerge(L.map(p=>p.g)):b.g,sg:null,pv:null,skin:b.skin,shell:false,mat:'fur'}});return G}}
/* 모자 아이템을 쓰면 털실 모자는 벗어요 */
{const _hs=hatSync;hatSync=function(){_hs.apply(this,arguments);const a=P&&P.a;if(!a||!a.dog||!DGV[a.dog.v].human)return;const G=DOG.GS[a.dog.v],g=G&&G.parts.find(p=>p.k==='beanie');if(!g)return;const on=!!a._hat;if(a._bnK===on&&a._bnD===a.dog)return;a._bnK=on;a._bnD=a.dog;a.root.traverse(o=>{if(o.geometry===g.g)o.visible=!on})}}
for(const k0 in ISL_COL)for(const k of[k0,k0+'_lo']){HAT_FIT[k]={y:.36,z:-.04,s:1.08};SHOE_FIT[k]={s:[1.42,1.45,1.12],L:SHOE_FIT.dog.L,R:SHOE_FIT.dog.R};carryFit[k]={gripX:.33,forward:.4,scale:.78,body:carryFit.dog.body};
 PAW80.t[k]={pistol:[.1,0],smg:[.13,.14],ar:[.12,.1],burst:[.13,.14],rifle:[.05,.09],sniper:[.13,.12],shotgun:[.1,.1],crossbow:[.07,.07]}}
/* 예전 '탐험가'(hero)를 골랐거나 처음이면 섬사람으로. 다른 사람 화면·저장 그림에서도 hero는 섬사람 */
if(!DGV[DOG.sel])DOG.sel='isl_r';
{const _da=dogApply;dogApply=function(a,v){if(v==='hero')v='isl_r';const ns=DOG.noShell;if(DGV[v]&&DGV[v].human)DOG.noShell=true;try{return _da.call(this,a,v)}finally{DOG.noShell=ns}}}

/* ---------- 시작 화면: 카드 셋 + 섬사람 재킷 색 점 ---------- */
const DGCH=[{id:'isl',n:'섬사람'},{id:'dog',n:'리트리버'},{id:'plat',n:'오리너구리'}];
const islOn=()=>!!(DGV[DOG.sel]&&DGV[DOG.sel].human),islLast=()=>{let v='isl_r';try{v=localStorage.getItem('frontisle_isl')||v}catch(e){}return ISL_COL[v]?v:'isl_r'};
function dgMark(){document.querySelectorAll('#chSel .chC').forEach(b=>b.classList.toggle('on',b.dataset.c==='isl'?islOn():b.dataset.c===DOG.sel));document.querySelectorAll('#chSel .chD').forEach(b=>b.classList.toggle('on',b.dataset.v===DOG.sel));const r=document.querySelector('#chSel .chDots');if(r)r.style.visibility=islOn()?'visible':'hidden'}
function dgAva(){const im=$('ava')&&$('ava').querySelector('img'),u=DOG.img&&DOG.img[DOG.sel];if(im&&u)im.src=u}
/* 캐릭터 그림은 미리 그려 둔 파일(assets/ch_*.png, tools/portraits.py) — 못 받으면 그 자리에서 그려요 */
function islShow(v){if(!DOG.img[v]){DOG.img[v]=`assets/ch_${v}.png`;const t=new Image();t.onerror=()=>{try{DOG.img[v]=dgPortrait(v);islShow(v)}catch(e){console.warn(e)}};t.src=DOG.img[v]}const el=document.querySelector(`#chSel [data-c="${ISL_COL[v]?'isl':v}"] .chI`);if(el&&DOG.img[v]){el.style.backgroundImage=`url(${DOG.img[v]})`;el.classList.add('ok')}dgAva()}
function dgUI(){if(DOG.ui)return;const t=$('title');if(!t||t.classList.contains('hide')||typeof CH==='undefined'||!CH.hero)return;DOG.ui=1;DOG.img={};
 const box=document.createElement('div');box.id='chSel';box.innerHTML='<div class="chT">캐릭터 고르기</div><div class="chRow">'+DGCH.map(c=>`<button class="chC" data-c="${c.id}"><span class="chI"></span><b>${c.n}</b></button>`).join('')+'</div><div class="chDots">'+Object.keys(ISL_COL).map(k=>`<button class="chD" data-v="${k}" aria-label="${ISL_COL[k].n} 재킷" style="background:${ISL_COL[k].dot}"></button>`).join('')+'</div>';
 $('survivor').append(box);box.addEventListener('click',e=>{const b=e.target.closest('.chC'),d=e.target.closest('.chD');if(!b&&!d)return;e.stopPropagation();const v=d?d.dataset.v:b.dataset.c==='isl'?islLast():b.dataset.c;if(ISL_COL[v])try{localStorage.setItem('frontisle_isl',v)}catch(x){}dgSet(v);setTimeout(()=>islShow(v),20)});dgMark();
 const L=[islOn()?DOG.sel:islLast(),'dog','plat'];const next=()=>{const v=L.shift();if(!v)return;islShow(v);setTimeout(next,40)};setTimeout(next,80)}
setInterval(dgUI,350);
{const st=document.createElement('style');st.textContent='#title #chSel .chDots{display:flex;gap:10px;justify-content:center;padding:5px 0 1px}#title #chSel .chD{width:26px;height:26px;border-radius:50%;border:3px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.35);padding:0;cursor:pointer}#title #chSel .chD.on{outline:3px solid #52866b}';document.head.appendChild(st)}
