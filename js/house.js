'use strict';
/* ===== 집 업그레이드 (15차, 기획자) =====
   텐트 안 작업대를 누르면 왼쪽은 제작, 오른쪽은 업그레이드. 지금은 '텐트 → 집' 하나뿐.
   - 필요한 것: BUILDS.ptent.upg = {to:'phouse', c:{wood:120}} (core.js). 나무는 작업대에서 [넣기]로 조금씩 넣어 두고(텐트에 s.upc로 저장),
     다 넣으면 [업그레이드] → 로딩 화면('집을 짓는 중…') → 같은 자리에 통통한 통나무 집(BUILDS.phouse)이 서고, 그 앞에서 깨어나요.
   - 집 안은 더 넓은 방(interior.js INT_ROOM.house). 작업대 등 안에 놓은 것은 그대로.
   - 집을 철거하면 텐트 키트 + 나무 절반, 업그레이드 전에 텐트를 철거하면 넣어 둔 나무를 모두 돌려받아요(actors.js placeBuild).
   - 멀티 서버는 아직 받지 않아요(서버 마무리 때 같이).
   집 모양: 우리 숲 컨셉의 통나무 집. 둥근 통나무 벽 + 돌 기단 + 짙은 청록 지붕(크림색 테두리) + 앞쪽 박공(삼각형) 아래 문, 양옆 덧창 달린 창, 돌 굴뚝.
   문·정면은 +z(카메라 쪽). 롱빈터의 주황 기와 오두막·마름모 창 문과 다르게 만들었어요. */
const HUP={on:false};let HOUSE_IC;
/* 집 모양은 cabin.js */
/* the windows and the door lantern glow (always a little, like the boat's windows); the lantern lights up at night */
const HGLOW=new THREE.MeshBasicMaterial({vertexColors:true});
{const _as=addStruct;addStruct=function(s){const r=_as(s);try{if(r&&r.t==='phouse'&&r.m&&GEO.phouse_glow){r.m.children[0].add(mesh(GEO.phouse_glow,HGLOW,false));const l=glow(0xffc46a,2.4,.6);l.position.set(.78,2.0,1.62+.34);l.visible=false;r.m.add(l);PLAMPS.push(l)}}catch(e){console.error(e)}return r}}
{const _u=updPlayer;updPlayer=function(dt){if(HUP.on)return;_u(dt)}}   /* 집 짓는 동안은 움직이지 않아요 */

/* ---- upgrade state: the home you entered (INT.s) ---- */
const homeIn=()=>INT.on&&INT.s&&structs.includes(INT.s)?INT.s:null;
function upInfo(){const s=homeIn();if(!s)return null;const d=sdef(s),u=d.upg||null,have=s.upc||{};return{s,d,u,to:u&&BUILDS[u.to],have,ok:!!u&&Object.keys(u.c).every(k=>(have[k]||0)>=u.c[k])}}
function upPut(k,n){const I=upInfo();if(!I||!I.u||!I.u.c[k])return;const need=I.u.c[k]-(I.have[k]||0),m=Math.min(n,need,invN(k));
 if(m<=0){toast(need<=0?'이미 다 넣었어요':jo(ITEMS[k].n,'이','가')+' 없어요');return}
 take(k,m);I.s.upc=Object.assign({},I.s.upc);I.s.upc[k]=(I.s.upc[k]||0)+m;const now=I.s.upc[k];sfx(300,.08,'square',.04);sfx(460,.06,'sine',.03);
 toast(`${ITEMS[k].n} ×${m} 넣었어요 · ${now}/${I.u.c[k]}`+(now>=I.u.c[k]?' — 이제 [업그레이드]를 눌러요':''));if(now>=I.u.c[k])jingle([523,659,784]);save();hudDirty=true}
function upGo(){const I=upInfo();if(!I||!I.u||HUP.on)return;if(!I.ok){toast('나무를 다 넣어야 업그레이드할 수 있어요');return}if(window.MP){toast('멀티에서는 아직 업그레이드할 수 없어요');return}
 closePanel();joyEnd();P.auto=null;HUP.on=true;busy=true;const s=I.s,to=I.u.to,T=3600,f=$('respawn'),bar=$('rsBar'),st=$('rsSt');
 f.classList.add('house','on');f.querySelector('.rsT').textContent='🏠 집을 짓는 중…';f.querySelector('.rsH').textContent='넣어 둔 나무로 통나무 집을 지어요';bar.style.width='0%';st.textContent='';
 const msgs=[[0,'텐트를 걷어요'],[.28,'통나무를 쌓는 중…'],[.62,'지붕을 올려요'],[.88,'문을 달아요']];sfx(180,.12,'square',.04);let t0=0,k0=-1;
 const step=now=>{if(!t0)t0=now;const k=Math.min(1,(now-t0)/T);bar.style.width=(k*100).toFixed(1)+'%';let m='',mi=0;msgs.forEach(([a,q],i)=>{if(k>=a){m=q;mi=i}});if(mi!==k0){k0=mi;sfx(220+mi*60,.07,'square',.035)}if(st.textContent!==m)st.textContent=m;if(k<1){requestAnimationFrame(step);return}
  const inn=INT.on&&INT.s===s;if(!inn)intOut();const ns=addStruct({t:to,x:s.x,z:s.z,r:s.r,own:1,kit:s.kit,hp:BUILDS[to].hp});ns.hk=homeKey(s);removeStruct(s);   /* 83차: 안에서 올리면 밖으로 안 나가요(upStay) */
  if(!inn||!upStay(s,ns)){S.home={x:ns.x,z:ns.z+BUILDS[to].bz+1.1};P.x=S.home.x;P.z=S.home.z;P.rot=0;P.auto=null;unstuck();updCamera(0,P.x,groundY(P.x,P.z),P.z,true)}st.textContent='다 지었어요!';save();
  setTimeout(()=>{f.classList.remove('on');busy=false;HUP.on=false;const ix=inn&&INT.on,cx=ix?P.x:ns.x,cz=ix?P.z:ns.z,y=groundY(cx,cz),rr=ix?1.2:2.2;for(let i=0;i<9;i++){const a=i/9*Math.PI*2;puff(cx+Math.cos(a)*rr,y+.5,cz+Math.sin(a)*rr,0xd8c6a2,5,.8)}
   ftext(cx,y+(ix?2.6:4.8),cz,'🏠 집 완성!','#ffe08a');jingle([523,659,784,1047]);toast(ix?'🏠 텐트가 집이 됐어요! 방이 더 넓어졌어요':'🏠 텐트가 집이 됐어요! 들어가 보면 안이 더 넓어요');hudDirty=true;setTimeout(()=>f.classList.remove('house'),700)},700)};
 requestAnimationFrame(step)}
/* 83차(기획자: '업그레이드할 때마다 집 밖에 나가지는데 안에 계속 그 자리에 있게'): 안에서 업그레이드하면 방만 새 건물 방으로 바꾸고 그 자리에 그대로 서 있어요(텐트 → 집, 집 → 2층 집) */
function upStay(s,ns){if(!(INT.on&&INT.s===s))return false;const df=sdef(ns),px=P.x,pz=P.z,pr=P.rot;
 intRoom(df.room);INT.s=ns;INT.ret={x:ns.x+Math.sin(ns.r||0)*(df.bz+1.1),z:ns.z+Math.cos(ns.r||0)*(df.bz+1.1)};S.home={x:INT.ret.x,z:INT.ret.z};
 INT.it.forEach(removeStruct);INT.it=[addStruct({t:'int_exit',x:INT.x,z:INT.z+INT.door-.2,yo:INT.y-hAt(INT.x,INT.z+INT.door-.2),hp:1e9})];INT.dock.hw=INT.full;INT.g.visible=true;intShow(true);
 P.x=px;P.z=pz;P.rot=pr;P.auto=null;for(let k=0;k<40&&intWalk(P.x,P.z,.42)===true;k++)P.z+=.12;   /* 새 방의 계단 자리에 서 있었으면 앞으로 비켜요 */
 return true}
function houseIcon(){if(HOUSE_IC===undefined){try{HOUSE_IC=typeof lkIconFrom==='function'&&GEO.phouse?lkIconFrom(GEO.phouse,[.42,-.55,0],'build'):null}catch(e){HOUSE_IC=null}}return HOUSE_IC}
/* the upgrade column of the workbench window (ui.js renderPanel 'bench') */
function upCard(){const I=upInfo(),hd='<div class="sec" style="margin-top:0">⬆ 업그레이드</div>',hi=houseIcon(),him=hi?`<img src="${hi}">`:'<span class="upe">🏠</span>';
 if(!I)return hd+'<div class="upc"><small>텐트나 집 안의 작업대에서 업그레이드해요</small></div>';
 if(!I.u)return hd+`<div class="upc"><div class="uphd">${him}</div><div class="upn">🏠 ${I.d.n}</div><small>집으로 업그레이드했어요. 다음 업그레이드는 준비 중이에요</small></div>`;
 const tim=ICON.kit_tent?`<img src="${ICON.kit_tent}">`:'<span class="upe">⛺</span>';
 const rows=Object.keys(I.u.c).map(k=>{const need=I.u.c[k],have=Math.min(need,I.have[k]||0),inv=invN(k),can=have<need&&inv>0;
  return`<div class="upr">${invIcon(k)}<div class="grow"><div class="upl"><b>${ITEMS[k].n}</b><span>${have} / ${need}</span></div><div class="upbar"><i style="width:${(have/need*100).toFixed(1)}%"></i></div><small>가방에 ${inv}개${have>=need?' · 다 넣었어요 ✔':''}</small></div></div>
   <div class="upbtns"><button class="btn g" data-a="upput" data-k="${k}" data-n="10" ${can?'':'disabled'}>10개 넣기</button><button class="btn g" data-a="upput" data-k="${k}" data-n="9999" ${can?'':'disabled'}>전부 넣기</button></div>`}).join('');
 return hd+`<div class="upc"><div class="uphd">${tim}<span class="uparr">➜</span>${him}</div><div class="upn">${I.d.n} → ${I.to.n}</div><small>${I.to.d}</small>${rows}
  <button class="btn" data-a="upgo" ${I.ok?'':'disabled'} style="width:100%;margin-top:10px">⬆ 업그레이드</button>${I.ok?'':'<small style="text-align:center;display:block;margin-top:6px">나무를 다 넣으면 누를 수 있어요</small>'}</div>`}
