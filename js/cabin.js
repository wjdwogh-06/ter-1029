'use strict';
/* ===== 집 모양(cabin) — 집·2층 집·항구 가게 =====
   둥근 기와지붕(앞으로 비탈져서 위에서도 지붕이 잘 보임) + 색칠한 널벽 + 흰 테두리 + 앞 작은 박공 + 벽돌 굴뚝.
   예전 통나무집(house.js·r82.js)을 대신해요. 크기·부딪힘·등불 자리·불 켜지는 창(phouse_glow)은 그대로 쓰고, 색은 CABC에서 바꿔요. */
const CABC={white:0xf6f0e4,line:0xdcd2c2,stone:0xb4aca6,stone2:0x9d9590,tile:[0xc95f43,0xbb5038,0xd6714f],ridge:0xa5442f,wood:0xb9743f,wood2:0x96592f,dark:0x3a3f4d,glass:0xffdf96,brick:[0xb4563f,0xa24a36,0xc26a50],leaf:[0x4f9a4a,0x3f8542],flower:[0xf2f0ea,0xe85d6a,0xf4c64a]};
/* 지붕: 용마루가 x 방향, 가운데 (0,y,0), 앞뒤 비탈. half = 용마루 반 길이, run = 반 깊이(처마 포함), rise = 높이 */
function cabRoof(half,run,rise,o={}){const p=[],an=Math.atan2(rise,run),L=Math.hypot(run,rise),T=o.tile||CABC.tile,cw=o.cw||.33,rh=o.rh||.46,nc=Math.round(half*2/cw),nr=Math.max(2,Math.round(L/rh)),W=half*2/nc,H=L/nr;
 for(const s of o.one?[1]:[1,-1]){const M=new THREE.Matrix4().makeRotationX(an),q=[pt(box(half*2,.1,L),0x8f3a28,[0,-.02,L/2])];
  for(let r=0;r<nr;r++)for(let c=0;c<nc;c++){if(o.gap&&s>0&&r>=nr-2&&Math.abs(-half+(c+.5)*W)<o.gap)continue;const g=new THREE.CylinderGeometry(W*.53,W*.44,H*1.12,6,1,true,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);g.scale(1,.8,1);q.push(pt(g,T[(hash(c,r,s+5)*3)|0],[-half+(c+.5)*W,.035+.012*(r%2),(r+.52)*H],[-.045,0,0]))}
  /* 처마 끝 동그란 기와 */
  for(let c=0;c<nc;c++){const g=new THREE.CircleGeometry(W*.5,8,0,Math.PI);g.scale(1,.8,1);q.push(pt(g,CABC.ridge,[-half+(c+.5)*W,.03,L+H*.09]))}
  const g=mg(q);g.applyMatrix4(M);g.translate(0,rise,0);if(s<0)g.rotateY(Math.PI);p.push(g)}
 const n=Math.round(half*2/.42);for(let i=0;i<n;i++){const g=new THREE.CylinderGeometry(.13,.15,half*2/n*1.08,8,1,true,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);g.rotateY(Math.PI/2);p.push(pt(g,i%2?CABC.ridge:0xb64d35,[-half+(i+.5)*half*2/n,rise+.05,0]))}
 /* 흰 박공널 */
 for(const sx of o.trim===0?[]:[-1,1])for(const s of o.one?[1]:[1,-1])p.push(lkBeam([sx*(half+.03),rise+.03,0],[sx*(half+.03),-.02,s*(run+.02)],.09,.24,CABC.white));
 return p}
const cabTri=(w,h,d,c)=>{const s=new THREE.Shape();s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(0,h);s.lineTo(-w,0);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return pt(g,c)};
/* 널벽 상자: 흰 모서리 + 가로 널 줄 */
function cabWall(w,h,d,c,c2,x,y,z){const p=[pt(box(w*2,h,d*2),c,[x,y+h/2,z])];const n=Math.round(h/.235);for(let i=1;i<n;i++){const Y=y+i*h/n;for(const s of[-1,1])p.push(pt(box(w*2-.1,.028,.03),c2,[x,Y,z+s*d]),pt(box(.03,.028,d*2-.1),c2,[x+s*w,Y,z]))}
 for(const sx of[-1,1])for(const sz of[-1,1])p.push(pt(lkRb(.2,h+.04,.2,.03,.02),CABC.white,[x+sx*w,y+h/2,z+sz*d]));p.push(pt(box(w*2+.12,.16,d*2+.12),CABC.white,[x,y+h-.06,z]));return p}
function cabWin(p,gl,x,y,z,w,h,o={}){const W=CABC.white;p.push(pt(lkRb(w+.24,h+.24,.12,.05,.03),W,[x,y,z]),pt(lkRb(w+.36,.09,.24,.03,.02),W,[x,y-h/2-.12,z+.06]));gl.push(pt(box(w,h,.02),CABC.glass,[x,y,z+.056]));p.push(pt(box(.06,h,.05),W,[x,y,z+.07]),pt(box(w,.06,.05),W,[x,y+h*.06,z+.07]));
 if(o.sh)for(const s of[-1,1]){p.push(pt(lkRb(.26,h+.18,.07,.03,.02),o.sh,[x+s*(w/2+.27),y,z+.02]));for(let k=0;k<4;k++)p.push(pt(box(.17,.03,.03),CABC.white,[x+s*(w/2+.27),y-h*.36+k*h*.24,z+.065]))}
 if(o.fb){p.push(pt(lkRb(w+.2,.22,.28,.04,.03),CABC.wood,[x,y-h/2-.3,z+.16]));for(let k=0;k<6;k++){const X=x-w/2+.02+k*(w-.04)/5;p.push(pt(ico(.095,1),CABC.leaf[k%2],[X,y-h/2-.17,z+.17+(k%2)*.05],0,[1,.85,1]),pt(ico(.055,1),CABC.flower[k%3],[X+.03,y-h/2-.09,z+.23]))}}}
function cabDoor(p,gl,x,y,z,c,h=1.86){p.push(pt(lkRb(1.12,h+.16,.14,.05,.03),CABC.white,[x,y+h/2+.04,z]),pt(lkRb(.86,h-.02,.08,.03,.02),c,[x,y+h/2-.01,z+.06]));const D=new THREE.Color(c).multiplyScalar(.8).getHex();for(const k of[-.2,.2])p.push(pt(box(.3,.62,.03),D,[x+k,y+.42,z+.1]));
 p.push(pt(lkRb(.66,.62,.04,.04,.02),CABC.white,[x,y+1.32,z+.09]),pt(new THREE.SphereGeometry(.05,10,8),0xe2b04a,[x+.31,y+.86,z+.14]));for(const a of[-.14,.14])for(const b of[-.13,.13])gl.push(pt(box(.23,.22,.02),CABC.glass,[x+a,y+1.32+b,z+.115]))}
function cabLamp(p,gl,x,y,z){const K=CABC.dark;p.push(pt(box(.05,.05,.24),K,[x,y+.2,z-.12]),pt(cone(.14,.1,8),K,[x,y+.17,z]),pt(cyl(.09,.07,.04,8),K,[x,y-.13,z]));gl.push(pt(cyl(.075,.06,.22,8),0xffc46a,[x,y,z]))}
function cabChimney(p,x,y,z,h){const B=CABC.brick;for(let j=0;j<Math.round(h/.17);j++)for(let k=0;k<2;k++){const o=j%2;p.push(pt(box(o?.3:.28,.15,.56),B[(j*2+k)%3],[x+(k-.5)*.29,y+.085+j*.17,z]))}p.push(pt(box(.54,h,.52),0xd8c9bb,[x,y+h/2,z]),pt(lkRb(.76,.14,.74,.04,.03),CABC.stone,[x,y+h+.05,z]),pt(cyl(.12,.15,.26,10),0xc4583d,[x,y+h+.24,z]))}
function cabPorchPots(p,L){for(const[x,y,z,s]of L){p.push(pt(cyl(.19*s,.14*s,.3*s,10),0xc7704a,[x,y+.15*s,z]),pt(cyl(.21*s,.21*s,.06*s,10),0xd98259,[x,y+.29*s,z]),pt(ico(.24*s,1),CABC.leaf[0],[x,y+.5*s,z]),pt(ico(.16*s,1),CABC.leaf[1],[x+.12*s,y+.62*s,z+.05*s]));for(let k=0;k<5;k++)p.push(pt(ico(.05*s,1),CABC.flower[(k+1)%3],[x+Math.cos(k*1.3)*.2*s,y+(.58+.1*(k%2))*s,z+.12*s+Math.sin(k*1.3)*.12*s]))}}
const cabDone=(k,p,gl)=>{const g=mg(p);lkSmooth(g,38);try{lkAO(g,.42)}catch(e){}g.computeBoundingSphere();GEO[k]=g;if(gl)GEO[k+'_glow']=mg(gl)};

/* 집(1층): 민트 벽 */
function cabHouse(){const p=[],gl=[],W=1.72,D=1.5,Y=.3,H=2.2,C=0x8ccbb3,C2=0x6fb097,zc=-.08,ZF=zc+D;
 p.push(pt(lkRb(2*W+.5,Y+.5,2*D+.5,.1,.05),CABC.stone,[0,Y/2-.25,zc]));for(let i=0;i<7;i++)p.push(pt(lkRb(.5,.2,.1,.05,.03),i%2?CABC.stone2:0xc4bcb4,[-1.68+i*.56,.13,ZF+.26]));
 p.push(pt(lkRb(1.5,.2,.62,.05,.03),CABC.stone2,[0,.1,ZF+.5]));p.push(...cabWall(W,H,D,C,C2,0,Y,zc));
 for(const sx of[-1,1]){const g=cabTri(D+.02,1.22,.1,C);g.rotateY(Math.PI/2);g.translate(sx*(W-.04),Y+H,zc);p.push(g);const c=pt(cyl(.2,.2,.06,16),CABC.white,[sx*(W+.03),Y+H+.45,zc],[0,0,Math.PI/2]);p.push(c)}
 for(const g of cabRoof(W+.32,D+.46,1.44,{gap:.62})){g.translate(0,Y+H-.16,zc);p.push(g)}
 /* 앞 작은 박공 */
 {const z0=ZF-.75,z1=ZF+.5,hw=.98,yy=Y+H-.26;const t=cabTri(hw-.1,.86,1.1,C);t.translate(0,yy+.12,z1-.72);p.push(t);p.push(pt(box(1.7,.42,.3),C,[0,yy-.02,ZF+.04]),pt(new THREE.TorusGeometry(.18,.05,6,18),CABC.white,[0,yy+.44,z1-.15]));gl.push(pt(new THREE.CircleGeometry(.16,16),CABC.glass,[0,yy+.44,z1-.155]));
  for(const g of cabRoof((z1-z0)/2,hw+.12,1.02,{cw:.31,rh:.42})){g.rotateY(Math.PI/2);g.translate(0,yy,(z0+z1)/2);p.push(g)}
  for(const s of[-1,1])p.push(pt(lkRb(.13,2.0,.13,.03,.02),CABC.white,[s*.82,Y+1.0-.08,z1-.2]),pt(lkRb(.24,.16,.24,.03,.02),CABC.stone2,[s*.82,.3,z1-.2]))}
 cabDoor(p,gl,0,Y,ZF+.02,0xe2a53a);cabLamp(p,gl,.78,2.0,1.96);
 for(const s of[-1,1])cabWin(p,gl,s*1.22,Y+1.26,ZF+.02,.5,.66,{fb:1});
 for(const s of[-1,1]){const a=[],b=[];cabWin(a,b,0,Y+1.26,0,.62,.7,{});for(const g of a){g.rotateY(s*Math.PI/2);g.translate(s*(W+.02),0,zc);p.push(g)}for(const g of b){g.rotateY(s*Math.PI/2);g.translate(s*(W+.02),0,zc);gl.push(g)}}
 cabChimney(p,-1.05,Y+H+.35,zc-.62,1.35);cabPorchPots(p,[[-1.62,0,ZF+.5,1],[1.66,0,ZF+.48,.9]]);cabDone('phouse',p,gl)}

/* 2층 집: 하늘색 위층 + 흰 발코니 */
function cabHouse2(){const p=[],gl=[],W=2.5,D=1.78,Y=.42,H1=2.2,H2=1.95,zc=-.6,ZF=zc+D,C=0xf0d491,C3=0xd8b970,B=0x7db3d6,B2=0x629abf,y2=Y+H1+.14,yT=y2+H2,BD=1.15,PZ=ZF+BD;H83.zf=ZF;H83.ZF=ZF+.08;H83.yB=y2;H83.y2=yT;
 p.push(pt(lkRb(2*W+.5,Y+.6,2*D+.5,.1,.05),CABC.stone,[0,Y/2-.3,zc]),pt(lkRb(4.3,Y+.6,BD+.3,.1,.05),CABC.stone,[0,Y/2-.3,ZF+BD/2]));for(let i=0;i<9;i++)p.push(pt(lkRb(.46,.2,.1,.05,.03),i%2?CABC.stone2:0xc4bcb4,[-1.95+i*.49,.16,PZ+.16]));
 p.push(pt(lkRb(1.6,.26,.4,.05,.03),CABC.stone2,[0,.13,PZ+.34]),pt(box(4.1,.05,BD),CABC.wood,[0,Y+.03,ZF+BD/2]));for(let k=1;k<7;k++)p.push(pt(box(4.1,.01,.02),CABC.wood2,[0,Y+.06,ZF+k*BD/7]));
 p.push(...cabWall(W,H1,D,C,C3,0,Y,zc),pt(lkRb(2*W+.3,.2,2*D+.3,.04,.03),CABC.white,[0,Y+H1+.05,zc]),...cabWall(W-.04,H2,D-.04,B,B2,0,y2,zc));
 for(const sx of[-1,1]){const g=cabTri(D,1.3,.1,B);g.rotateY(Math.PI/2);g.translate(sx*(W-.08),yT,zc);p.push(g,pt(cyl(.22,.22,.06,16),CABC.white,[sx*(W-.01),yT+.5,zc],[0,0,Math.PI/2]))}
 for(const g of cabRoof(W+.34,D+.48,1.62,{cw:.35,rh:.48,gap:.72})){g.translate(0,yT-.18,zc);p.push(g)}
 {const z0=ZF-.8,z1=ZF+.42,hw=1.12,yy=yT-.32;const t=cabTri(hw-.1,.98,1.0,B);t.translate(0,yy+.12,z1-.66);p.push(t,pt(box(1.96,.5,.26),B,[0,yy-.05,ZF+.02]),pt(new THREE.TorusGeometry(.2,.05,6,18),CABC.white,[0,yy+.5,z1-.14]));gl.push(pt(new THREE.CircleGeometry(.18,16),CABC.glass,[0,yy+.5,z1-.145]));for(const g of cabRoof((z1-z0)/2,hw+.12,1.14,{cw:.31,rh:.44})){g.rotateY(Math.PI/2);g.translate(0,yy,(z0+z1)/2);p.push(g)}}
 /* 발코니 */
 {const bw=2.0,zr=ZF+BD-.1,rh=.8;p.push(pt(lkRb(bw*2+.2,.16,BD+.1,.04,.03),CABC.white,[0,y2-.1,ZF+BD/2]),pt(box(bw*2,.05,BD),CABC.wood,[0,y2,ZF+BD/2]),pt(lkRb(bw*2+.12,.09,.13,.03,.02),CABC.white,[0,y2+rh,zr]));for(const s of[-1,1]){p.push(pt(lkRb(.17,H1+.1,.17,.04,.03),CABC.white,[s*(bw-.05),Y+H1/2,zr]),pt(lkRb(.13,.09,BD-.1,.03,.02),CABC.white,[s*bw,y2+rh,ZF+BD/2]),pt(lkRb(.17,rh+.14,.17,.04,.03),CABC.white,[s*bw,y2+rh/2,zr]));for(let k=0;k<4;k++)p.push(pt(box(.05,rh-.06,.08),CABC.white,[s*bw,y2+rh/2,ZF+.2+k*.24]))}
  for(let k=0;k<17;k++)p.push(pt(box(.08,rh-.06,.05),CABC.white,[-bw+.2+k*(bw*2-.4)/16,y2+rh/2,zr]));for(const x of[-1.05,1.05]){p.push(pt(lkRb(1.2,.22,.24,.04,.03),CABC.wood,[x,y2+rh-.18,zr+.17]));for(let k=0;k<7;k++)p.push(pt(ico(.1,1),CABC.leaf[k%2],[x-.5+k*.166,y2+rh-.05,zr+.18]),pt(ico(.06,1),CABC.flower[k%3],[x-.47+k*.16,y2+rh+.04,zr+.24]))}}
 cabDoor(p,gl,0,Y+.05,ZF+.02,0xd2543f);for(const s of[-1,1]){cabWin(p,gl,s*1.6,Y+1.28,ZF+.02,.66,.74,{sh:0x4d86ad});cabWin(p,gl,s*1.6,y2+1.08,ZF-.02,.6,.7,{sh:0xd2543f});cabLamp(p,gl,s*.88,Y+1.54,ZF+.32)}
 {const h=1.62;p.push(pt(lkRb(1.1,h+.16,.12,.05,.03),CABC.white,[0,y2+h/2+.04,ZF-.01]));gl.push(pt(box(.84,h-.14,.02),CABC.glass,[0,y2+h/2,ZF+.06]));p.push(pt(box(.07,h-.1,.05),CABC.white,[0,y2+h/2,ZF+.07]));for(const y of[.5,1.02])p.push(pt(box(.84,.06,.05),CABC.white,[0,y2+y,ZF+.07]))}
 for(const s of[-1,1])for(const[y,c]of[[Y+1.28,0],[y2+1.08,0]]){const a=[],b=[];cabWin(a,b,0,y,0,.7,.72,{});for(const g of a){g.rotateY(s*Math.PI/2);g.translate(s*(W+.02),0,zc);p.push(g)}for(const g of b){g.rotateY(s*Math.PI/2);g.translate(s*(W+.02),0,zc);gl.push(g)}}
 cabChimney(p,1.55,yT+.4,zc-.7,1.5);cabPorchPots(p,[[-1.7,Y+.05,PZ-.32,1],[1.7,Y+.05,PZ-.32,.9],[-2.5,0,ZF+.6,1.2],[2.5,0,ZF+.6,1.1]]);H83.RY=yT+1.5;cabDone('phouse2',p,gl)}
/* 항구 가게: 같은 지붕·창을 쓰는 짙은 파란 집 + 빨간 자판기 + 태양광판 */
function cabShop(){const p=[],gl=[],W=2.0,D=1.5,Y=.24,H=2.25,C=0x4a72c0,C2=0x3a5da6,zc=-.5,ZF=zc+D,X=-.7,q=[],ql=[];
 q.push(pt(lkRb(2*W+.5,Y+.4,2*D+.5,.1,.05),CABC.stone,[0,Y/2-.2,zc]),...cabWall(W,H,D,C,C2,0,Y,zc));for(const sx of[-1,1]){const g=cabTri(D+.02,1.22,.1,C);g.rotateY(Math.PI/2);g.translate(sx*(W-.04),Y+H,zc);q.push(g,pt(cyl(.2,.2,.06,16),CABC.white,[sx*(W+.03),Y+H+.45,zc],[0,0,Math.PI/2]))}
 for(const g of cabRoof(W+.32,D+.46,1.44)){g.translate(0,Y+H-.16,zc);q.push(g)}
 const an=Math.atan2(1.44,D+.46);for(const x of[-1.1,-.05]){const m=mg([pt(lkRb(.92,.07,.8,.03,.02),0xdfe4ec),pt(box(.84,.02,.72),0x223a7a,[0,.04,0]),...[-.14,.14].map(a=>pt(box(.02,.022,.72),0x7f9bd8,[a,.045,0])),pt(box(.84,.022,.02),0x7f9bd8,[0,.045,0])]);m.rotateX(an);m.translate(x,Y+H-.16+1.44*.52+.2,zc+(D+.46)*.48);q.push(m)}
 cabDoor(q,ql,-.35,Y,ZF+.02,0xf0d9a8);cabWin(q,ql,1.1,Y+1.28,ZF+.02,.86,.72,{sh:0,fb:1});q.push(pt(lkRb(1.4,.16,.5,.05,.03),CABC.stone2,[-.35,.08,ZF+.45]));cabLamp(q,ql,-1.2,Y+1.62,ZF+.3);cabChimney(q,1.35,Y+H+.35,zc-.6,1.2);
 for(const g of q){g.translate(X,0,0);p.push(g)}for(const g of ql){g.translate(X,0,0);gl.push(g)}
 const vx=2.35,vz=.7;p.push(pt(lkRb(1.05,1.95,.8,.1,.05),0xd9483e,[vx,1.0,vz]),pt(lkRb(.5,.2,.04,.04,.015),0x2c3038,[vx,.34,vz+.41]),...lkDrum(0xe9c046,[-2.75,0,1.35],.9),...lkDrum(0x4a8fd6,[-2.05,0,1.6],.9),...lkPallet([2.5,0,-.9],.4,2));
 gl.push(pt(lkRb(.84,1.12,.04,.06,.015),0xbff3ff,[vx,1.3,vz+.41]));[[0xff8a5c,0xffd35c,0x7fe08a],[0x7cc7ff,0xff8a5c,0xffd35c],[0x7fe08a,0x7cc7ff,0xff9ac2]].forEach((r,j)=>r.forEach((c,i)=>gl.push(pt(lkRb(.18,.22,.03,.04,.01),c,[vx-.26+i*.26,1.62-j*.32,vz+.44]))));
 lkModel('lk_shop',p,{glow:{g:gl,pv:[0,0,0],glow:true}});Object.assign(DECO.market,{g:'lk_shop',s:1})}
{const _bp=buildProc;buildProc=function(){const r=_bp.apply(this,arguments);try{cabHouse();cabHouse2();cabShop()}catch(e){console.error('집 모양',e)}return r}}
