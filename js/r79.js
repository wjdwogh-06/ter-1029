/* ===== 79차(규칙, 기획자 11-24 22:08) =====
   ① 작살·설치형 미끼 아예 없앰 — 아이템·키트·제작법을 지우고, 예전 저장은 dropRemoved가 가방·보관 상자에서 치우고 띄워 둔 미끼 부표는 재료로 돌려줘요.
   ② 겨울 땅 추위 — 겨울 섬(winter.js WNT_NAMES: 동북섬·동북섬 동쪽·띠섬·해달섬) 밖에 있으면 10초마다 에너지 0.1칸씩 줄고, 쉬어도 안 차요.
      괜찮은 곳: 텐트·집·산장 안, 모닥불·횃불 옆(nearWarm), 보드카(추위 안 탐, buffs.js bufNoCold). 음식·드링크·무지개 신발 회복은 그대로 돼요.
   ③ 나무·바위 줄이기 — 맵 전체 나무 약 62%·바위 약 66%만 남겨요. 겨울 섬은 나무를 22%만 남기고, 광물 바위를 더 놓아요.
      겨울 섬 바위 = 바위 25 · 석탄 25 · 철 20 · 구리 10 · 티타늄 10 · 은 7 · 금 3 (%), 기획자 11-24. 캐면 그 광석이 나와요(곡괭이도 그대로 3·5배).
   ④ 항구마다 일반 자판기(pvend) — 모양만 먼저(기획자: '그냥 모양만이고 내가 나중에 지정할게, 물건을 살 수 있게').
      파는 물건은 PV79.items에 넣으면 창에 저절로 나와요: [아이템 id, 묶음 개수(없으면 1), 가격(없으면 원래 가격 p × 묶음)]. 지금은 비어 있어요. */

/* ---------- ④ 항구마다 일반 자판기 ---------- */
const PV79={items:[],free:0,pi:0};   /* items: [[아이템 id, 묶음 개수, 가격], …] — 기획자가 정해 주면 채우기 */
DECO.pvend={g:'pv79',s:1,bx:.5,bz:.4,hp:1e9,n:'일반 자판기'};
function pv79Geo(){const p=[],gl=[],R=(w,h,d,c=.04,b=.02)=>lkRb(w,h,d,c,b),W=.98,D=.76,F=D/2;
 const BODY=0xf2eee4,SIDE=0xe3ddd0,TRIM=0x4b525b,RED=0xd9493a,DK=0x2c3036;
 p.push(pt(R(W,.09,D,.02,.015),TRIM,[0,.045,0]),pt(R(W-.02,1.86,D-.02,.05,.025),BODY,[0,.09+.93,0]),pt(R(W+.02,.32,D+.02,.06,.03),RED,[0,1.95+.16-.02,0]));
 for(const sx of[-1,1])p.push(pt(box(.012,1.7,D-.1),SIDE,[sx*(W/2-.004),1.02,0]),pt(box(.014,.09,D-.08),RED,[sx*(W/2-.003),1.3,0]));   /* 옆 판 + 빨간 띠 */
 p.push(pt(box(W-.06,.05,.02),0xffffff,[0,2.07,F+.012]),pt(box(W*.62,.03,.02),0xffffff,[-.06,1.99,F+.012]));   /* 위 간판 흰 줄 */
 /* 앞 왼쪽 진열창: 오목하게 → 뒤판(빛) + 칸 4줄 + 깡통·병 */
 const wx=-.12,ww=.6,wy0=.62,wh=1.12;p.push(pt(box(ww+.06,.04,.08),TRIM,[wx,wy0-.02,F-.02]),pt(box(ww+.06,.04,.08),TRIM,[wx,wy0+wh+.02,F-.02]));
 for(const sx of[-1,1])p.push(pt(box(.04,wh+.08,.08),TRIM,[wx+sx*(ww/2+.03),wy0+wh/2,F-.02]));
 gl.push(pt(box(ww,wh,.01),0xdff1f6,[wx,wy0+wh/2,F-.2]));
 const CAN=[0xe0533f,0x3f7fd0,0x5bae5f,0xf7c948,0xf28c38,0x8b5cc9,0xffffff,0x33363b];
 for(let r=0;r<4;r++){const y=wy0+.06+r*.27;p.push(pt(box(ww,.025,.2),0xcfd4d9,[wx,y,F-.1]));for(let c=0;c<4;c++){const x=wx-ww/2+.09+c*.14,col=CAN[(r*3+c*5)%CAN.length];
  if((r+c)%3===1){p.push(pt(cyl(.04,.045,.15,10),col,[x,y+.09,F-.09]),pt(cyl(.018,.03,.05,8),col,[x,y+.19,F-.09]),pt(cyl(.019,.019,.02,8),0xf4f1ea,[x,y+.225,F-.09]))}
  else p.push(pt(cyl(.05,.05,.16,12),col,[x,y+.093,F-.09]),pt(cyl(.051,.051,.035,12),0xf4f1ea,[x,y+.11,F-.09]),pt(cyl(.04,.05,.012,12),0xb9c0c9,[x,y+.178,F-.09]));
  p.push(pt(box(.06,.03,.008),r%2?0xf7c948:0xffffff,[x,y-.002,F-.004]))}}   /* 값표 */
 /* 앞 오른쪽: 버튼 판·돈 넣는 곳·작은 화면 */
 const bx=.33;p.push(pt(R(.22,1.02,.03,.02,.01),TRIM,[bx,1.2,F+.006]));gl.push(pt(box(.15,.08,.01),0x8fe3b0,[bx,1.6,F+.024]));
 for(let r=0;r<5;r++)for(let c=0;c<2;c++)p.push(pt(cyl(.022,.022,.02,10),r===4?0xe0533f:0xf4f1ea,[bx-.045+c*.09,1.45-r*.1,F+.026],[Math.PI/2,0,0]));
 p.push(pt(box(.07,.12,.02),0x1f2226,[bx,.9,F+.024]),pt(box(.012,.07,.01),0x9aa3ab,[bx,.9,F+.036]),pt(box(.1,.05,.02),0x1f2226,[bx,.76,F+.024]));
 /* 아래 꺼내는 곳 */
 p.push(pt(R(.66,.24,.05,.02,.01),TRIM,[-.06,.3,F+.006]),pt(box(.58,.16,.02),DK,[-.06,.3,F+.03]),pt(box(.56,.03,.02),0x5a616a,[-.06,.37,F+.042]));
 p.push(pt(box(.3,.02,.01),RED,[.2,.15,F+.01]));
 const g=mg(p);GEO.pv79=g;GEO.pv79_glow=mg(gl);return g}
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg();try{pv79Geo();if(typeof lkAOnew==='function'){const b0=Object.assign({},GEO);delete b0.pv79;lkAOnew(b0)}}catch(e){console.error('79차 자판기 모양',e)}}}
{const _as=addStruct;addStruct=function(s){const r=_as(s);try{if(r&&r.t==='pvend'&&r.m&&GEO.pv79_glow&&typeof HGLOW!=='undefined'){const host=r.m.children[0]||r.m;host.add(mesh(GEO.pv79_glow,HGLOW,false));
   if(typeof PLAMPS!=='undefined'){const l=glow(0xd8f0ff,2.1,.42);l.position.set(-.12,1.25,.6);l.visible=false;r.m.add(l);PLAMPS.push(l)}}}catch(e){}return r}}
const pv79Fits=(x,z,p)=>{const B=DECO.pvend,x0=x-B.bx,x1=x+B.bx,z0=z-B.bz,z1=z+B.bz;let lo=1e9,hi=-1e9;
 for(let u=0;u<=4;u++)for(let v=0;v<=5;v++){const px=x0-.25+(x1-x0+.5)*u/4,pz=z0-.25+(z1-z0+1.9)*v/5,h=hAt(px,pz);if(h<1.0||onDock(px,pz))return false;if(pz<=z1+.3){lo=Math.min(lo,h);hi=Math.max(hi,h)}}
 if(hi-lo>.2)return false;
 for(const q of structs){if(Math.abs(q.x-x)>14||Math.abs(q.z-z)>14)continue;const d=sdef(q);if(!d||d.pass)continue;
  if(q.t==='vend'||q.t==='recycle'||q.t==='fbuy'){if(q.x+d.bx>x0-.22&&q.x-d.bx<x1+.22&&q.z+d.bz>z0-.22&&q.z-d.bz<z1+.22)return false;continue}
  const e=Math.max(d.bx,d.bz),C=.9;if(q.x+e>x0-C&&q.x-e<x1+C&&q.z+e>z0-C&&q.z-e<z1+C+1.2)return false}
 for(const P2 of PORTS)for(const [qx,qz,qr] of P2.pp||[])if(qx+qr>x0-.9&&qx-qr<x1+.9&&qz+qr>z0-.9&&qz-qr<z1+2.1)return false;
 for(const b of PBOATS)if(Math.abs(b.m.position.x-x)<6.5&&Math.abs(b.m.position.z-z)<6.5)return false;
 if(p&&!p.town){const w=(p.v&&p.v.w)||2.8;for(const [cx,cz] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1],[x,z]]){const ex=cx-p.x,ez=cz-p.z,lx=ex*p.dz-ez*p.dx,lz=ex*p.dx+ez*p.dz;if(Math.abs(lx)<w/2+1.4&&lz>-16)return false}}
 return true};
function placePv79(p){const B=DECO.pvend,row=['fbuy','recycle','vend'].map(t=>structs.find(q=>q.t===t&&q.pi===p.i)).filter(Boolean),C=[];
 for(const q of row){const d=sdef(q);C.push([q.x+d.bx+.3+B.bx,q.z+d.bz-B.bz],[q.x-d.bx-.3-B.bx,q.z+d.bz-B.bz])}   /* 같은 줄 옆(앞을 맞춰요) */
 const o=row[0]||p;for(let r=2.5;r<=14;r+=.75)for(let k=0;k<20;k++){const a=k/20*Math.PI*2;C.push([o.x+Math.cos(a)*r,o.z+Math.sin(a)*r])}
 for(const [x,z] of C)if(pv79Fits(x,z,p)){addStruct({t:'pvend',x,z,r:0,pi:p.i,hp:1e9});return true}
 console.warn('일반 자판기 자리를 못 찾음',p.n);return false}
{const _pf=placeFishBuyer;placeFishBuyer=function(p){const r=_pf.apply(this,arguments);try{placePv79(p)}catch(e){console.error('79차 일반 자판기',e)}return r}}
{const _sl=sLabel;sLabel=function(s){if(s.t==='pvend')return'일반 자판기';return _sl(s)}}
{const _it=interact;interact=function(){const t=target;if(t&&t.k==='s'&&t.s.t==='pvend'){if(inp.actEdge){PV79.pi=t.s.pi|0;openPanel('pvend')}return}return _it.apply(this,arguments)}}
const pv79List=()=>PV79.items.filter(q=>q&&ITEMS[q[0]]).map(q=>{const it=ITEMS[q[0]],n=q[1]||1;return{k:q[0],n,pr:PV79.free?0:(q[2]!=null?q[2]:(it.p||0)*n)}});
function pv79Html(){const L=pv79List();if(!L.length)return'<div class="row"><div class="tx">아직 파는 물건이 없어요<small>곧 물건이 채워질 예정이에요 (준비 중)</small></div></div>';
 return L.map(q=>{const it=ITEMS[q.k],has=it.one&&invN(q.k),ok=!has&&S.coins>=q.pr;
  return`<div class="row">${invIcon(q.k)}<div class="tx">${it.n}${q.n>1?' ×'+q.n:''}<small>${it.d||''}</small></div><button class="btn" data-a="pv79buy" data-k="${q.k}" ${ok?'':'disabled'}>${has?'보유 중':q.pr?q.pr+' 동전':'무료로 받기'}</button></div>`}).join('')}
{const _rp=renderPanel;renderPanel=function(){_rp.apply(this,arguments);if(panel!=='pvend')return;$('ptabs').innerHTML='<div class="tab on">🥤 일반 자판기</div>';$('pbody').innerHTML=pv79Html()}}
$('pbody').addEventListener('click',e=>{const b=e.target.closest('[data-a="pv79buy"]');if(!b||b.disabled||panel!=='pvend')return;const q=pv79List().find(v=>v.k===b.dataset.k);if(!q)return;const it=ITEMS[q.k];
 if(!bagHas(q.k)){bagFullMsg();return}if(it.one&&invN(q.k)){toast('이미 갖고 있어요')}else if(S.coins<q.pr){toast('동전이 모자라요')}else{S.coins-=q.pr;give(q.k,q.n);sfx(880,.07);sfx(1320,.05,'sine',.03);toast(`${it.n}${q.n>1?' ×'+q.n:''} 샀어요`);hudDirty=true}renderPanel()});

