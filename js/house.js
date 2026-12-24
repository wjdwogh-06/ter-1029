'use strict';
/* ===== 내 땅 (112차, 기획자 12-24 22:27) =====
   '텐트에서 집 업그레이드 개념도 없애고, 자기만의 땅을 설치하면 원래 내 집처럼. 집은 무조건 하나, 유지하려면 골드를 꾸준히, 부수려면 제작대에서 철거하기'.
   - 땅문서 셋(land_home 일반 집 · land_farm 농사 기지 · land_fort 전투 기지)을 놓으면 바로 다 지은 집이 서요. 값·나오는 곳은 catalog.js, 하는 일은 core.js BUILDS.
   - s.at = 유지비를 낸 끝 시각. 처음 하루는 공짜, 제작대에서 하루치씩 7일까지 미리 낼 수 있어요. 지나면 허물어져요(안에 있던 상자는 가방으로, 보관함 내용은 그대로).
   - 철거하면 땅문서는 돌아오지 않아요('신중하게 해야겠지'). */
const LAND={day:86400e3,max:7,arm:0,warn:0,t:0};
const HGLOW=new THREE.MeshBasicMaterial({vertexColors:true});
{const _as=addStruct;addStruct=function(s){const r=_as(s);try{if(r&&isZoneT(r.t)&&!r.in){if(r.own&&!(r.at>0))r.at=Date.now()+LAND.day;const d=sdef(r),gl=GEO[d.g+'_glow'];
  if(r.m&&gl){r.m.children[0].add(mesh(gl,HGLOW,false));for(const [x,y,z,c] of LAND_LAMP[r.t]||[]){const l=glow(c,2.4,.6);l.position.set(x*d.s,y*d.s,z*d.s);l.visible=false;r.m.add(l);PLAMPS.push(l)}}}}catch(e){console.error('집 불빛',e)}return r}}
const LAND_LAMP={phouse:[[.78,2.0,1.96,0xffc46a]],pfarm:[[-.35,2.75,1.75,0xffc46a]],pfort:[[-.85,2.1,1.75,0xffb04a],[.85,2.1,1.75,0xffb04a]]};
const homeIn=()=>INT.on&&INT.s&&structs.includes(INT.s)?INT.s:null;
const landMine=()=>structs.find(s=>s.own&&!s.in&&isZoneT(s.t))||null;
const landLeftTx=ms=>{const m=Math.max(0,Math.ceil(ms/60e3)),h=(m/60)|0,d=(h/24)|0;return d?`${d}일 ${h%24}시간`:h?`${h}시간 ${m%60}분`:`${m}분`};
/* 예전 저장(텐트·2층 집)은 일반 집으로 한 번만 바꿔요 */
function landMigrate(){if(S.lv112||!S.built)return;S.lv112=1;const at=Date.now()+LAND.day;for(const b of S.built)if(b.t==='ptent'||b.t==='phouse'||b.t==='phouse2'){b.t='phouse';b.at=at;b.kit='land_home'}}
function landPlaced(s){S.home={x:s.x,z:s.z+sdef(s).bz+1.1};save();const n=BUILDS[s.t].n;jingle([523,659,784,1047]);
 toast(`🏠 ${jo(n,'이','가')} 섰어요! 둘레 ${+(ZONE.hw*2).toFixed(1)}m가 내 땅이에요 · 하루 안에 제작대에서 유지비를 내요`)}
/* ---- 제작대: 집 안 뒤 벽 오른쪽 ---- */
DECO.int_desk={g:'int_desk',s:1,bx:.85,bz:.4,hp:1e9};
function landDesk(s){const x=INT.x+INT.hw-1.25,z=INT.z-INT.hd+.55;return addStruct({t:'int_desk',x,z,r:0,yo:INT.y-hAt(x,z),hp:1e9,in:1,hk:homeKey(s)})}
{const _sl=sLabel;sLabel=function(s){if(s.t==='int_desk')return INT.on&&INT.s&&INT.s.own?'🛠 제작대':null;return _sl.apply(this,arguments)}}
{const _ia=interact;interact=function(){const t=target;if(t&&t.k==='s'&&t.s.t==='int_desk'){if(inp.actEdge){LAND.arm=0;openPanel('bench')}return}return _ia.apply(this,arguments)}}
function landDeskGeo(){const W=0xb9743f,W2=0x96592f,D=0x3a3f4d,p=[pt(lkRb(1.7,.1,.78,.03,.02),W,[0,.86,0]),pt(lkRb(1.56,.12,.62,.02,.01),W2,[0,.76,0])];
 for(const x of[-.72,.72])for(const z of[-.28,.28])p.push(pt(lkRb(.11,.8,.11,.02,.01),W2,[x,.4,z]));p.push(pt(lkRb(1.5,.06,.55,.02,.01),W2,[0,.2,0]));
 p.push(pt(lkRb(.5,.34,.42,.03,.02),0xd9483e,[-.42,.4,0]),pt(box(.16,.05,.03),0xf6f0e4,[-.42,.46,.22]));                                   // 빨간 공구함
 p.push(pt(lkRb(1.6,.72,.05,.03,.02),0xc98a55,[0,1.32,-.34]),pt(lkRb(.06,.8,.06,.01,.01),W2,[-.78,1.3,-.34]),pt(lkRb(.06,.8,.06,.01,.01),W2,[.78,1.3,-.34]));   // 공구 걸이판
 p.push(pt(cyl(.022,.022,.36,6),W2,[-.52,1.3,-.29]),pt(lkRb(.2,.09,.08,.02,.01),D,[-.52,1.5,-.29]),pt(lkRb(.05,.34,.03,.01,.006),0xaeb4ba,[-.26,1.34,-.29],[0,0,.15]),pt(new THREE.TorusGeometry(.06,.02,6,12),0xaeb4ba,[-.24,1.54,-.29]));
 p.push(pt(lkRb(.5,.42,.02,.01,.005),0x4a72c0,[.36,1.34,-.3]));for(const [x,y,w,h] of[[.24,1.28,.02,.2],[.48,1.28,.02,.2],[.36,1.18,.26,.02],[.36,1.38,.26,.02]])p.push(pt(box(w,h,.01),0xe9f0fb,[x,y,-.285]));p.push(pt(box(.02,.17,.01),0xe9f0fb,[.3,1.44,-.285],[0,0,-.9]),pt(box(.02,.17,.01),0xe9f0fb,[.42,1.44,-.285],[0,0,.9]));   // 청사진(집)
 p.push(pt(lkRb(.42,.03,.3,.01,.006),0xf3ead2,[.32,.925,.08],[0,.2,0]),pt(lkRb(.24,.14,.2,.02,.01),D,[-.2,.97,-.04]),pt(lkRb(.34,.05,.12,.01,.008),0x6c737c,[-.2,1.06,-.04]),pt(cyl(.012,.012,.26,5),0xc9ced4,[-.2,.98,.1],[0,0,Math.PI/2]));   // 도면·바이스
 const g=mg(p);lkSmooth(g,40);g.computeBoundingSphere();GEO.int_desk=g}
{const _bp=buildProc;buildProc=function(){const r=_bp.apply(this,arguments);try{landDeskGeo()}catch(e){console.error('제작대',e)}return r}}
/* ---- 제작대 창: 유지비 → (농사 기지) 농작물 팔기 → 비밀번호(r91) → 전력(r96) → 철거 ---- */
function upCard(){const s=homeIn();if(!s||!s.own)return'';const d=sdef(s),left=Math.max(0,(s.at||0)-Date.now()),room=Math.floor((LAND.max*LAND.day-left)/LAND.day+.04),ic=ICON[d.kit];
 let r=`<div class="upc"><div class="uphd">${ic?`<img src="${ic}">`:''}</div><div class="upn">${d.n}</div><small>${d.d}</small></div>
 <div class="upr" style="display:block"><div class="upl"><b>🪙 유지비</b><span>${landLeftTx(left)} 남음</span></div><div class="upbar"><i style="width:${Math.min(100,left/(LAND.max*LAND.day)*100).toFixed(1)}%"></i></div>
 <small>하루 ${d.fee}동전 · ${LAND.max}일까지 미리 낼 수 있어요. 다 떨어지면 집이 허물어져요</small></div>
 <div class="upbtns"><button class="btn" data-a="landpay" data-n="1" ${room>=1&&S.coins>=d.fee?'':'disabled'}>1일 내기 · ${d.fee}</button><button class="btn g" data-a="landpay" data-n="${room}" ${room>=2&&S.coins>=d.fee*2?'':'disabled'}>${room>=2?`가득 내기 · ${Math.min(room,Math.floor(S.coins/d.fee))||room}일`:'가득 찼어요'}</button></div>`;
 if(s.t==='pfarm')r+=cropSellHtml();return r}
function landDemoHtml(){const s=homeIn();if(!s||!s.own)return'';const arm=Date.now()-LAND.arm<6000;
 return`<div class="sec">🔨 철거하기</div><div class="row"><div class="tx">${arm?'<b style="color:var(--red)">정말 철거할까요?</b>':'이 집을 없애요'}<small>땅문서는 돌아오지 않아요. 안에 둔 상자는 가방으로 와요</small></div><button class="btn${arm?'':' g'}" data-a="landdemo">${arm?'철거':'철거하기'}</button></div>`}
$('pbody').addEventListener('click',e=>{const b=e.target.closest('[data-a="landpay"],[data-a="landdemo"]');if(!b||b.disabled||panel!=='bench')return;const s=homeIn();if(!s||!s.own)return;const d=sdef(s),now=Date.now();
 if(b.dataset.a==='landpay'){let n=0;const t=+b.dataset.n;while(n<t&&S.coins>=d.fee&&Math.max(now,s.at||0)+LAND.day<=now+LAND.max*LAND.day+.05*LAND.day){S.coins-=d.fee;s.at=Math.max(now,s.at||0)+LAND.day;n++}
  if(n){sfx(880,.07);sfx(1320,.05,'sine',.03);toast(`🪙 유지비 ${n}일치를 냈어요 · ${landLeftTx(s.at-now)} 남음`);LAND.warn=0;save()}hudDirty=true;renderPanel();return}
 if(now-LAND.arm>6000){LAND.arm=now;renderPanel();return}LAND.arm=0;closePanel();landEnd(s,`🔨 ${jo(d.n,'을','를')} 철거했어요. 이제 새 땅문서를 쓸 수 있어요`)});
function landEnd(s,msg){if(INT.on&&INT.s===s)intOut();const x=s.x,z=s.z;if(S.hpw)delete S.hpw[homeKey(s)];removeStruct(s);S.home={x:VIL.x,z:VIL.z};
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;puff(x+Math.cos(a)*1.8,groundY(x,z)+.5+(i%3)*.6,z+Math.sin(a)*1.8,0xd8c6a2,5,.9)}sfx(140,.3,'sawtooth',.05,.4);toast(msg);hudDirty=true;save()}
/* ---- 1초마다: 유지비가 끝났나 · 세 시간 전 알림 ---- */
{const _h=hud;hud=function(){_h.apply(this,arguments);if(mode!=='play'||!S||busy||P.dead)return;const n=performance.now();if(n-LAND.t<1000)return;LAND.t=n;const s=landMine();if(!s)return;const l=s.at-Date.now();
  if(l<=0){landEnd(s,'🏚 유지비가 떨어져 집이 허물어졌어요');return}if(l<3*3600e3&&n-LAND.warn>30*60e3||!LAND.warn&&l<3*3600e3){LAND.warn=n;toast(`🪙 집 유지비가 ${landLeftTx(l)} 남았어요 · 집 안 제작대에서 내요`)}}}
{const _d=drawFx;drawFx=function(dt){_d.apply(this,arguments);if(mode!=='play'||INT.on||!S)return;const s=landMine();if(!s||dist(P.x,P.z,s.x,s.z)>9)return;const l=s.at-Date.now();if(l>LAND.day)return;const k=Math.max(.8,UIS*1.25),q=scr(s.x,groundY(s.x,s.z)+4.3,s.z);
  if(q[2])uiPill(fctx,'🪙 유지비 '+landLeftTx(l)+' 남음',q[0],q[1],10.5*k,l<3*3600e3?'rgba(229,83,75,.92)':'rgba(91,61,43,.86)','#fff','rgba(255,255,255,.35)')}}
