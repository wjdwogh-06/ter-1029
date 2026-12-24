/* 71차(디자인, 기획자 11-23 16:33): 항구
   ① 생선 상인 → 생선 자판기: 판매대 + 뒤에 선 사람(fbuy + fbuy_npc) 대신 자판기 한 대(fbuy, 모양 hb_fvend).
      하는 일은 그대로(가방의 일반·희귀 날물고기를 원래 가격에 사요, ui.js 48차 창). 자리는 재활용 쓰레기통 바로 옆(없으면 자판기 옆 → 둘레).
      기획자가 나중에 관리자 [구조물 배치]로 다시 놓을 예정.
      항구 설치 금지 원·안전 구역(PORT_SAFE) 크기에는 넣지 않아요. 동북섬(겨울) 항구는 눈 덮인 모양. */

const HBC={rk:0xb9b3a8,rk2:0xa39d92,rk3:0xcfc9bd,rk4:0x958f85,gr:0x7cbf5a,gr2:0x6aae4c,gr3:0x8fcc66,ms:0x7fa65a,dt:0xa77b52,
 tk:0x8a5a36,lf:0x5f9a45,lf2:0x6fae4d,lf3:0x82c25c,sn:0xf3f7fb,sn2:0xdfe8f1,sn3:0xc9d6e3,
 bl:0x2f6fae,bl2:0x27598c,cr:0xf7f0e3,or:0xf28c38,cn:0xc9c4b8,dk:0x26313c,gd:0xf2c230,rd:0xe0533f,ice:0xbfe3ea};
const hbH=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};

/* ---------------- ① 생선 자판기 ---------------- */
Object.assign(DECO.fbuy,{g:'hb_fvend',bx:.66,bz:.5,n:'생선·농작물 자판기'});
function hbFvendGeo(){const C=HBC,R=(w,h,d,c=.05,b=.025)=>lkRb(w,h,d,c,b),S=(r,a=10,b=7)=>new THREE.SphereGeometry(r,a,b),p=[];
 p.push(pt(R(1.32,.12,1.0,.04,.02),C.cn,[0,.06,0]));                                   // 받침
 p.push(pt(R(1.16,1.78,.8,.1,.045),C.bl,[0,1.01,-.02]));                               // 몸통
 p.push(pt(R(1.22,.07,.86,.04,.02),C.bl2,[0,1.92,-.02]),pt(R(1.18,.1,.82,.04,.02),C.cr,[0,.17,-.02]));   // 위 테·아래 띠
 // 왼쪽 큰 진열창: 크림 틀 + 얼음빛 유리 + 얼음 위 생선 두 줄
 p.push(pt(R(.78,1.06,.05,.05,.02),C.cr,[-.15,1.2,.39]),pt(R(.66,.94,.03,.04,.012),C.ice,[-.15,1.2,.415]));
 for(const y of [.86,1.3]){p.push(pt(R(.62,.04,.05,.015,.01),C.cr,[-.15,y,.44]));
  for(let i=0;i<6;i++)p.push(pt(S(.055,8,5),i%2?0xffffff:0xe8f4f8,[-.42+i*.11,y+.04,.45],0,[1,.55,.7]));
  for(let k=0;k<2;k++){const x=-.31+k*.3,c=(k+(y>1?1:0))%2?C.or:0xc9d3dc,b=pt(S(.1,10,7),c,[x,y+.13,.46],0,[1.25,.55,.32]),t=cone(.075,.12,4);t.rotateZ(Math.PI/2);
   p.push(b,pt(t,c,[x+.17,y+.13,.46],0,[1,1,.35]),pt(S(.018,6,4),C.dk,[x-.07,y+.15,.49]))}}
 // 오른쪽 조작판: 금액 화면·단추 셋·동전 넣는 곳
 p.push(pt(R(.3,1.0,.04,.04,.015),C.bl2,[.39,1.2,.395]),pt(R(.22,.13,.03,.02,.01),0x2f5a3a,[.39,1.55,.42]),pt(R(.16,.03,.01,.01,.004),0x8fe3a0,[.39,1.56,.437]));
 [[C.or,1.36],[C.cr,1.25],[C.rd,1.14]].forEach(([c,y])=>{const g=cyl(.04,.04,.035,10);g.rotateX(Math.PI/2);p.push(pt(g,c,[.39,y,.425]))});
 p.push(pt(R(.14,.1,.03,.02,.01),C.cr,[.39,.98,.42]),pt(box(.07,.012,.01),C.dk,[.39,.99,.437]));
 // 아래 꺼내는 곳(어두운 구멍 + 크림 턱)
 p.push(pt(R(.86,.26,.04,.04,.015),C.cr,[0,.44,.39]),pt(R(.74,.17,.03,.03,.01),C.dk,[0,.45,.41]));
 // 위 간판: 파란 테 + 크림 판 + 주황 물고기 + 금화
 p.push(pt(R(1.32,.54,.1,.1,.03),C.bl2,[0,2.17,.08]),pt(R(1.2,.44,.06,.08,.02),C.cr,[0,2.17,.14]));
 {const f=pt(S(.13,12,8),C.or,[-.16,2.17,.18],0,[1.9,1,.4]),t=cone(.11,.17,4);t.rotateZ(Math.PI/2);
  p.push(f,pt(t,C.or,[-.48,2.17,.18],0,[1,1,.4]),pt(S(.025,6,4),C.dk,[-.01,2.2,.22]),pt(cone(.04,.08,3),0xe07a2a,[-.18,2.29,.18],[0,0,-.3],[1,1,.4]));
  const coin=cyl(.11,.11,.035,16);coin.rotateX(Math.PI/2);const ci=cyl(.075,.075,.04,14);ci.rotateX(Math.PI/2);
  p.push(pt(coin,C.gd,[.34,2.17,.18]),pt(ci,0xe0ad24,[.34,2.17,.185]),pt(box(.03,.08,.01),0xfff1b0,[.34,2.17,.207]))}
 // 옆에 걸린 구명환(주황·흰)
 for(let k=0;k<4;k++){const g=new THREE.TorusGeometry(.19,.055,6,8,Math.PI/2);g.rotateZ(k*Math.PI/2);g.rotateY(Math.PI/2);p.push(pt(g,k%2?0xffffff:C.or,[.6,1.3,-.02]))}
 p.push(pt(box(.02,.06,.06),C.dk,[.6,1.51,-.02]));
 return mg(p)}

const hbFvFits=(x,z,p)=>{const bx=DECO.fbuy.bx,bz=DECO.fbuy.bz,x0=x-bx,x1=x+bx,z0=z-bz,z1=z+bz;let lo=1e9,hi=-1e9;
 for(let u=0;u<=4;u++)for(let v=0;v<=5;v++){const px=x0-.25+(x1-x0+.5)*u/4,pz=z0-.25+(z1-z0+1.9)*v/5,h=hAt(px,pz);if(h<1.0||onDock(px,pz))return false;if(pz<=z1+.3){lo=Math.min(lo,h);hi=Math.max(hi,h)}}
 if(hi-lo>.2)return false;
 for(const q of structs){if(Math.abs(q.x-x)>14||Math.abs(q.z-z)>14)continue;const d=sdef(q);if(d.pass)continue;
  if(q.t==='vend'||q.t==='recycle'){if(q.x+d.bx>x0-.22&&q.x-d.bx<x1+.22&&q.z+d.bz>z0-.22&&q.z-d.bz<z1+.22)return false;continue}
  const e=Math.max(d.bx,d.bz),C=.9;if(q.x+e>x0-C&&q.x-e<x1+C&&q.z+e>z0-C&&q.z-e<z1+C+1.2)return false}
 for(const P2 of PORTS)for(const [qx,qz,qr] of P2.pp||[])if(qx+qr>x0-.9&&qx-qr<x1+.9&&qz+qr>z0-.9&&qz-qr<z1+2.1)return false;
 for(const b of PBOATS)if(Math.abs(b.m.position.x-x)<6.5&&Math.abs(b.m.position.z-z)<6.5)return false;
 if(p&&!p.town){const w=(p.v&&p.v.w)||2.8;for(const [cx,cz] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1],[x,z]]){const ex=cx-p.x,ez=cz-p.z,lx=ex*p.dz-ez*p.dx,lz=ex*p.dx+ez*p.dz;if(Math.abs(lx)<w/2+1.4&&lz>-16)return false}}
 return true};
placeFishBuyer=function(p){const v=structs.find(q=>q.t==='vend'&&q.pi===p.i),rc=structs.find(q=>q.t==='recycle'&&q.pi===p.i),B=DECO.fbuy,C=[];
 if(rc)C.push([rc.x+DECO.recycle.bx+.32+B.bx,rc.z+DECO.recycle.bz-B.bz]);
 if(v)C.push([v.x-DECO.vend.bx-.32-B.bx,v.z+DECO.vend.bz-B.bz]);
 const o=rc||v||p;for(let r=2.5;r<=14;r+=.75)for(let k=0;k<20;k++){const a=k/20*Math.PI*2;C.push([o.x+Math.cos(a)*r,o.z+Math.sin(a)*r])}
 for(const [x,z] of C)if(hbFvFits(x,z,p)){addStruct({t:'fbuy',x,z,r:0,pi:p.i,hp:1e9});return true}
 console.warn('생선 자판기 자리를 못 찾음',p.n);return false};
/* 이름표·창 제목: '생선 자판기'(사람은 없어서 ui.js 48차의 상인 만들기·'생선 상인' 알약은 저절로 안 생겨요) */
{const _sl=sLabel;sLabel=function(s){if(s.t==='fbuy')return'생선·농작물 자판기';return _sl(s)}}
{const _ft=findTarget;findTarget=function(){const t=_ft();if(t&&t.k==='s'&&t.s&&t.s.t==='fbuy')t.lab='생선·농작물 자판기';return t}}
{const _rp=renderPanel;renderPanel=function(){_rp();if(panel==='fishbuy'){const t=$('ptabs').querySelector('.tab');if(t)t.textContent='🐟 생선·농작물 자판기'}}}

function hbModels(){GEO.hb_fvend=hbFvendGeo()}
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg();const b0=Object.assign({},GEO);try{hbModels()}catch(e){console.error('harbor 모델',e)}try{lkAOnew(b0)}catch(e){}}}


