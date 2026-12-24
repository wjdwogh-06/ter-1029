'use strict';
/* ===== 컨테이너 야적장(특수 보급지 6, 본섬 남쪽) =====
   투기장을 없애고(기획자 12-24: '투기장은 마음에 안 들어') 그 자리에 세운 곳이에요.
   노란 크레인이 멀리서 보이고, 색색 컨테이너 사이 골목이 숨을 곳이 돼요. 가운데 콘크리트 마당에 특수 보급 상자 둘(sx94a_0·1, 예전 저장 그대로).
   배치는 YARD 한 곳에서. 좌표는 야적장 가운데 기준(x 동쪽, z 남쪽), 길이 들어오는 북쪽과 남쪽이 트여 있어요. */
const YARD={R:17,
 /* 컨테이너 [x, z, 돌림, 색, 층(0 바닥·1 위), 문 열림] — 길이 6 · 폭 2.6 · 높이 2.6 */
 box:[[-13.2,-8.6,.04,'blue',0],[-13.0,-8.5,.1,'red',1],[-6.9,-9.4,-.05,'teal',0],[6.9,-9.4,.05,'yellow',0],[13.1,-8.5,-.05,'red',0],[12.8,-8.4,-.12,'blue',1],[-14.0,-1.4,1.52,'red',0],[14.3,-.6,1.6,'cream',0],
  [-9.0,6.6,.32,'yellow',0,1],[10.2,6.9,-.28,'teal',0]],
 col:{blue:[0x3f6fc4,0x335da8],red:[0xd2503f,0xb64234],teal:[0x3a9c93,0x2f837b],yellow:[0xe3b23c,0xc6972d],cream:[0xe6dcc4,0xcbbfa3]},
 /* 막는 소품 [x, z, 반폭x, 반폭z] */
 block:[[-7.2,-2.6,.62,.62],[-6.1,-3.6,.6,.6],[8.9,-3.4,1.7,.95],[4.4,9.7,.62,.62],[-4.0,10.3,.62,.62],[12.4,3.4,.42,.42],[13.2,2.9,.42,.42],[-13.6,3.6,.42,.42],[-12.8,3.9,.42,.42]]};
function yardBoxGeo(c,open){const k='yard_'+c+(open?'_o':'');if(GEO[k])return GEO[k];const [A,B]=YARD.col[c],w=6,h=2.5,d=2.6,D=0x3a3f4a,p=[],y=h/2+.12;
 if(open)p.push(pt(box(w,.12,d),A,[0,.18,0]),pt(box(w,.1,d),A,[0,h+.07,0]),pt(box(w,h,.1),A,[0,y,-d/2+.05]),pt(box(.1,h,d),A,[-w/2+.05,y,0]),pt(box(w-.2,h-.2,.02),0x6b5a46,[0,y,-d/2+.12]),pt(box(w-.2,.04,d-.2),0x8a6a48,[0,.26,0]),
   pt(box(.1,h-.1,1.28),B,[w/2+.52,y,d/2+.36],[0,-1.0,0]),...lkPallet([-1.6,.24,-.2],.1,3),...lkPallet([.5,.24,-.3],-.1,2),...lkDrum(0x3f7fd0,[2.1,.24,-.6],.95));
 else p.push(pt(box(w,h,d),A,[0,y,0]));
 const nx=15,nz=6;for(const sz of open?[-1]:[-1,1])for(let i=0;i<nx;i++)p.push(pt(box(.19,h-.36,.08),B,[-w/2+(i+.5)*w/nx,y,sz*d/2]));
 for(const sx of open?[-1]:[-1])for(let i=0;i<nz;i++)p.push(pt(box(.08,h-.36,.2),B,[sx*w/2,y,-d/2+(i+.5)*d/nz]));
 if(!open)for(const s of[-1,1]){p.push(pt(box(.07,h-.3,d/2-.08),B,[w/2+.02,y,s*d/4]));for(const o of[-.3,.3])p.push(pt(cyl(.03,.03,h-.3,5),0xd9d4c8,[w/2+.1,y,s*d/4+o*.9]));p.push(pt(box(.05,.06,.34),D,[w/2+.13,y-.1,s*d/4]))}
 /* 모서리 기둥과 테 */
 for(const sx of[-1,1])for(const sz of[-1,1]){if(open&&sz>0&&sx<0){}p.push(pt(box(.16,h+.06,.16),B,[sx*(w/2-.03),y,sz*(d/2-.03)]))}
 for(const yy of[.16,h+.12])for(const sz of[-1,1])p.push(pt(box(w+.06,.15,.14),B,[0,yy,sz*(d/2-.01)]));for(const yy of[.16,h+.12])for(const sx of[-1,1])p.push(pt(box(.14,.15,d+.06),B,[sx*(w/2-.01),yy,0]));
 const g=mg(p);lkSmooth(g,30);try{lkAO(g,.4)}catch(e){}g.computeBoundingSphere();return GEO[k]=g}
/* 문형 크레인: 노란 다리 넷 + 가로보 + 매달린 갈고리 */
function yardCrane(){const Y=0xf0b92f,Y2=0xd39a1e,D=0x3c414d,W=7.4,H=6.6,p=[];
 for(const sx of[-1,1]){for(const sz of[-1,1])p.push(lkBeam([sx*W,.35,sz*1.9],[sx*(W-.25),H,sz*.5],.34,.34,Y));p.push(pt(lkRb(.6,.36,4.6,.08,.05),D,[sx*W,.3,0]),pt(box(.24,.24,2.7),Y2,[sx*(W-.12),2.7,0]),pt(box(.2,.2,1.9),Y2,[sx*(W-.17),4.4,0]));for(const sz of[-1,1])p.push(pt(cyl(.26,.26,.3,12),0x2d313a,[sx*W,.24,sz*2.0],[0,0,Math.PI/2]))}
 p.push(pt(lkRb(W*2+2.4,.62,.5,.07,.05),Y,[0,H+.2,-.42]),pt(lkRb(W*2+2.4,.62,.5,.07,.05),Y,[0,H+.2,.42]));for(let i=-6;i<=6;i++)p.push(pt(box(.14,.16,.5),Y2,[i*1.25,H+.42,0]));
 for(let i=0;i<4;i++)p.push(pt(box(.5,.64,.02),i%2?0x2d313a:0xf6efe0,[-W-.2+i*.5-.4,H+.2,.68],[0,0,.3]));
 p.push(pt(lkRb(1.5,.66,1.4,.08,.05),0xd2503f,[2.4,H+.75,0]),pt(lkRb(1.1,1.1,1.1,.12,.06),0xf3ecdc,[-5.2,H-.75,.2]),pt(box(.9,.5,.04),0x7fc7e0,[-5.2,H-.65,.77]));
 for(const o of[-.22,.22])p.push(pt(cyl(.03,.03,1.5,5),D,[2.4+o,H-.6,0]));p.push(pt(lkRb(.7,.4,.4,.08,.05),Y2,[2.4,H-1.45,0]),pt(new THREE.TorusGeometry(.18,.06,6,12,4.4),D,[2.4,H-1.86,0],[0,0,-2.6]));
 const g=mg(p);lkSmooth(g,35);return g}
function yardProps(){const p=[],T=(g,x,z,r)=>{const m=mg(g);m.rotateY(r||0);m.translate(x,0,z);p.push(m)};
 /* 콘크리트 마당 + 빨간 테 + 노란 빗금 */
 const L=9.6,Z=5.6;p.push(pt(lkRb(L*2,.16,Z*2,.5,.03),LKH.conc,[0,.03,0]));for(const s of[-1,1])p.push(pt(box(L*2-1,.02,.24),LKH.red,[0,.118,s*(Z-.32)]),pt(box(.24,.02,Z*2-1),LKH.red,[s*(L-.32),.118,0]));for(const x of[-4.8,0,4.8])p.push(pt(box(.05,.02,Z*2-.9),0xbfb8b4,[x,.114,0]));
 for(let i=0;i<9;i++)p.push(pt(box(.22,.02,.9),0xf0c040,[-2.6+i*.65,.12,3.6],[0,.5,0]),pt(box(.22,.02,.9),0xf0c040,[-2.6+i*.65,.12,-3.6],[0,.5,0]));
 T(lkPallet([0,0,0],0,3),-7.2,-2.6,.2);T(lkPallet([0,0,0],0,2),-6.1,-3.6,-.3);T(lkPallet([0,0,0],0,3),4.4,9.7,.3);T(lkPallet([0,0,0],0,1),-4.0,10.3,.1);
 T([...lkDrum(0x3f7fd0,[0,0,0],.95),...lkDrum(0xd2503f,[.8,0,-.5],.95)],12.4,3.4);T([...lkDrum(0xe3b23c,[0,0,0],.95),...lkDrum(0x3a9c93,[.8,0,.3],.95)],-13.6,3.6);
 /* 누운 흰 탱크 */
 T([pt(cyl(.85,.85,2.6,20),0xeee9dd,[0,1.15,0],[0,0,Math.PI/2]),pt(new THREE.SphereGeometry(.85,18,10),0xeee9dd,[1.3,1.15,0],0,[.45,1,1]),pt(new THREE.SphereGeometry(.85,18,10),0xeee9dd,[-1.3,1.15,0],0,[.45,1,1]),pt(cyl(.87,.87,.16,20),0xd2503f,[-.7,1.15,0],[0,0,Math.PI/2]),pt(cyl(.87,.87,.16,20),0xd2503f,[.7,1.15,0],[0,0,Math.PI/2]),
   pt(lkRb(.3,.5,1.7,.05,.03),LKH.conc2,[-.9,.25,0]),pt(lkRb(.3,.5,1.7,.05,.03),LKH.conc2,[.9,.25,0]),pt(cyl(.2,.2,.24,10),0x3c414d,[0,2.04,0])],8.9,-3.4);
 const g=mg(p);lkSmooth(g,40);try{lkAO(g,.35)}catch(e){}return g}
function yardBuild(s){if(!GEO.pl_spcrate&&typeof plGeoParts==='function')plGeoParts();const X=s.x,Z=s.z,Y=hAt(X,Z)-.02,bl=[];
 const name=(m)=>{m.userData.layoutName='컨테이너 야적장';m.receiveShadow=true;return m},blk=(x,z,hx,hz,r)=>bl.push(addStruct({t:PLB(hx,hz),x:X+x,z:Z+z,r:r||0,hp:1e9}));
 const main=name(plAdd(yardProps(),X,Y,Z,0));name(plAdd(yardCrane(),X,Y,Z+.2,0));for(const sx of[-1,1])blk(sx*7.4,.2,.36,2.35);
 for(const [x,z,r,c,up,op] of YARD.box){name(plAdd(yardBoxGeo(c,op),X+x,Y+(up?2.66:0),Z+z,r));if(up)continue;const cs=Math.cos(r),sn=Math.sin(r);if(op){const at=(lx,lz)=>[x+lx*cs+lz*sn,z-lx*sn+lz*cs];for(const lx of[-1.5,1.5]){const q=at(lx,0);blk(q[0],q[1],1.52,1.3,r)}}else for(const lx of[-1.5,1.5])blk(x+lx*cs,z-lx*sn,1.52,1.32,r)}
 for(const [x,z,a,b] of YARD.block)blk(x,z,a,b);
 {const tw=mg(lkLatTower(9.2,1.5));lkSmooth(tw,30);name(plAdd(tw,X+17.2,hAt(X+17.2,Z-5.6)-.02,Z-5.6,0));blk(17.2,-5.6,.85,.85)}
 /* 남쪽 양옆 흰 철조망 */
 for(const sx of[-1,1])for(let i=0;i<3;i++){const x=sx*(6.6+i*2.5),z=12.2-i*.35;const f=addStruct({t:'cfence',x:X+x,z:Z+z,r:sx*.14});bl.push(f)}
 s.cr=[[-1.7,.1,.12],[1.7,-.1,-.12]].map(([x,z,r],i)=>{const c=addStruct({t:'spsupply',x:X+x,z:Z+z,r,yo:.12});c.li='sx94a_'+i;return c});
 for(const[x,z]of[[-5.4,-5.9],[5.4,5.9]])addStruct({t:'suplamp',x:X+x,z:Z+z,r:0,hp:1e9});
 main.userData.layoutBlocks=bl;CLEARS.push([X,Z,YARD.R+2]);const posts=[];for(let k=0;k<24;k++)posts.push([X+Math.cos(k*.2618)*YARD.R,Z+Math.sin(k*.2618)*12.6]);
 SPF.push({i:s.i,x:X,z:Z,th:Math.PI,m:1,theme:'컨테이너 야적장',hx:YARD.R,hz:12.6,posts,mesh:main,cols:0,special:1})}
{const _bb=spBigBuild;spBigBuild=function(s){return s.i===SX94.yard?yardBuild(s):_bb.apply(this,arguments)}}
