'use strict';
/* ===== 집 모양(cabin) — 일반 집·농사 기지·전투 기지·항구 가게 =====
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

/* 농사 기지: 빨간 헛간(앞이 박공, 꺾인 지붕) + 옆 곡식 저장탑 + 건초 */
function cabGable(prof,z0,z1,c){const s=new THREE.Shape();prof.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));const g=new THREE.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false});g.translate(0,0,z0);return pt(g,c)}
function cabHay(p,x,y,z,r,s=1){const g=mg([pt(lkRb(.72,.42,.46,.06,.04),0xe2bd5c,[0,.21,0]),...[-.2,.2].map(a=>pt(box(.035,.44,.48),0xa8622f,[a,.21,0])),...Array.from({length:7},(_,i)=>pt(box(.5,.012,.012),i%2?0xcfa445:0xf0d27c,[(hash(i,1,7)-.5)*.2,.07+i*.05,.235]))]);g.scale(s,s,s);g.rotateY(r);g.translate(x,y,z);p.push(g)}
function cabBarn(){const p=[],gl=[],W=1.5,D=1.62,Y=.22,H=1.75,X=-.38,zc=-.12,ZF=zc+D,R=0xc4473a,R2=0xa5372d,WH=CABC.white,q=[];
 q.push(pt(lkRb(2*W+.36,Y+.46,2*D+.36,.08,.04),CABC.stone,[0,Y/2-.23,zc]));
 const pf=[[-W,Y],[W,Y],[W,Y+H],[W*.62,Y+H+.95],[0,Y+H+1.42],[-W*.62,Y+H+.95],[-W,Y+H]];q.push(cabGable(pf,zc-D,ZF,R));
 for(let i=1;i<9;i++){const x=-W+i*2*W/9,t=Math.abs(x),yt=t<W*.62?Y+H+1.42-t/(W*.62)*.47:Y+H+.95-(t-W*.62)/(W*.38)*.95;q.push(pt(box(.028,yt-Y-.1,.03),R2,[x,(Y+yt)/2,ZF+.005]))}
 for(const s of[-1,1])for(let i=1;i<8;i++)q.push(pt(box(.03,H-.05,.028),R2,[s*W,Y+H/2,zc-D+i*2*D/8]));
 /* 꺾인 지붕: 비탈 넷 + 골 */
 const TL=[0x59616e,0x4e5663,0x646d7b],zr0=zc-D-.24,zr1=ZF+.34,L=zr1-zr0,zm=(zr0+zr1)/2;
 for(const s of[-1,1])for(const [a,b] of[[[W+.2,Y+H-.24],[W*.62+.05,Y+H+1.0]],[[W*.62+.09,Y+H+.96],[-.02,Y+H+1.5]]]){const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),an=Math.atan2(dy,-dx);
  const g=mg([pt(box(len,.09,L),TL[1]),...Array.from({length:9},(_,i)=>pt(box(len,.05,.07),TL[i%2?0:2],[0,.06,-L/2+.12+i*(L-.24)/8]))]);g.rotateZ(-an);g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,zm);if(s<0){g.rotateY(Math.PI);g.translate(0,0,2*zm)}q.push(g)}
 q.push(pt(lkRb(.26,.12,L+.04,.04,.03),TL[2],[0,Y+H+1.54,zm]));
 for(const s of[-1,1])q.push(lkBeam([s*(W+.2),Y+H-.22,zr1],[s*(W*.62+.06),Y+H+1.0,zr1],.14,.1,WH),lkBeam([s*(W*.62+.06),Y+H+1.0,zr1],[0,Y+H+1.47,zr1],.14,.1,WH),pt(lkRb(.15,H+.1,.15,.03,.02),WH,[s*W,Y+H/2,ZF]));
 /* 큰 문: 흰 틀 + X */
 q.push(pt(lkRb(1.62,1.6,.08,.03,.02),WH,[0,Y+.8,ZF+.02]));for(const s of[-1,1]){const x=s*.37;q.push(pt(lkRb(.66,1.42,.06,.02,.015),R2,[x,Y+.75,ZF+.06]));for(const y of[.08,.75,1.42])q.push(pt(box(.68,.085,.05),WH,[x,Y+y,ZF+.095]));for(const e of[-.32,.32])q.push(pt(box(.08,1.42,.05),WH,[x+e,Y+.75,ZF+.095]));
  q.push(lkBeam([x-.28,Y+.12,ZF+.1],[x+.28,Y+.71,ZF+.1],.07,.03,WH),lkBeam([x+.28,Y+.12,ZF+.1],[x-.28,Y+.71,ZF+.1],.07,.03,WH),pt(lkRb(.05,.2,.05,.01,.01),0xe2b04a,[s*.08,Y+.85,ZF+.13]))}
 q.push(pt(lkRb(1.5,.1,.5,.03,.02),CABC.stone2,[0,.05,ZF+.34]));
 /* 다락 창(건초) + 도르래 보 */
 q.push(pt(lkRb(.86,.74,.07,.03,.02),WH,[0,Y+H+.5,ZF+.02]),pt(lkRb(.68,.56,.05,.02,.01),0x5a3322,[0,Y+H+.5,ZF+.05]));cabHay(q,0,Y+H+.23,ZF+.02,0,.8);q.push(pt(lkRb(.14,.14,.85,.02,.015),CABC.wood2,[0,Y+H+1.2,ZF+.3]),pt(cyl(.012,.012,.5,4),0xd9c79a,[0,Y+H+.92,ZF+.62]));
 cabLamp(q,gl,0,Y+H+.02,ZF+.24);for(const s of[-1,1]){const a=[],b=[];cabWin(a,b,0,Y+1.0,0,.5,.5,{});for(const g of a){g.rotateY(s*Math.PI/2);g.translate(s*(W+.02),0,zc);q.push(g)}for(const g of b){g.rotateY(s*Math.PI/2);g.translate(s*(W+.02),0,zc);gl.push(g)}}
 for(const g of q){g.translate(X,0,0);p.push(g)}for(const g of gl)g.translate(X,0,0);
 /* 저장탑 */
 {const x=1.62,z=-.95,r=.56;p.push(pt(cyl(r+.08,r+.12,.24,16),CABC.stone,[x,.1,z]),pt(cyl(r,r,3.0,18),0xd8dde2,[x,1.6,z]));for(let i=0;i<8;i++)p.push(pt(new THREE.TorusGeometry(r+.005,.022,5,18),0xaab2ba,[x,.4+i*.37,z],[Math.PI/2,0,0]));p.push(pt(new THREE.SphereGeometry(r+.05,16,8,0,6.3,0,Math.PI/2),0xc4473a,[x,3.1,z],0,[1,.85,1]),pt(cyl(.1,.12,.14,8),WH,[x,3.62,z]));
  for(const s of[-.09,.09])p.push(pt(box(.03,2.9,.03),0x7a828c,[x+s,1.6,z+r+.05]));for(let i=0;i<10;i++)p.push(pt(box(.2,.025,.03),0x7a828c,[x,.35+i*.29,z+r+.05]))}
 cabHay(p,1.72,0,.55,.35);cabHay(p,1.62,0,1.12,-.15);cabHay(p,1.66,.42,.84,.1,.9);
 /* 손수레 대신 우유통 둘 */
 for(const[x,z]of[[-2.1,1.55],[-2.12,1.16]])p.push(pt(cyl(.13,.15,.36,12),0xc3cad1,[x,.18,z]),pt(cyl(.08,.12,.1,12),0xaab2ba,[x,.41,z]),pt(cyl(.1,.1,.05,12),0xdfe4e8,[x,.48,z]));
 cabDone('pfarm',p,gl)}

/* 전투 기지: 콘크리트 벙커 + 국방색 철판 + 모래주머니 옥상 + 안테나 */
function cabFort(){const p=[],gl=[],W=1.82,D=1.6,Y=.16,H=2.15,zc=-.16,ZF=zc+D,C=0x9aa08f,C2=0x868c7c,OL=0x5f6e4a,OL2=0x4d5a3c,DK=0x363b40,YL=0xf0b73a,SB=[0xcdb486,0xbfa474,0xd8c295];
 const slope=(w0,d0,w1,d1,h,c,y)=>{const g=new THREE.CylinderGeometry(Math.SQRT1_2*2,Math.SQRT1_2*2,h,4,1);g.rotateY(Math.PI/4);const a=g.attributes.position;for(let i=0;i<a.count;i++){const t=a.getY(i)>0;a.setX(i,Math.sign(a.getX(i))*(Math.abs(a.getX(i))>.01?(t?w1:w0):0));a.setZ(i,Math.sign(a.getZ(i))*(Math.abs(a.getZ(i))>.01?(t?d1:d0):0))}g.computeVertexNormals();return pt(g,c,[0,y+h/2,zc])};
 p.push(slope(W+.36,D+.3,W+.06,D+.06,.62,C2,-.12),slope(W+.02,D+.02,W-.08,D-.08,H,C,Y+.1));
 for(const y of[.95,1.6])p.push(pt(box(2*W-.02,.03,2*D-.02),C2,[0,Y+y,zc]));
 const yR=Y+H+.1;p.push(pt(lkRb(2*W+.16,.2,2*D+.16,.05,.04),OL,[0,yR+.06,zc]),pt(box(2*W-.3,.04,2*D-.3),0x7b8171,[0,yR+.17,zc]));
 for(let i=0;i<10;i++)for(const z of[ZF+.085,zc-D-.085])p.push(pt(new THREE.SphereGeometry(.032,6,4),OL2,[-W+.18+i*(2*W-.36)/9,yR+.06,z]));
 /* 옥상 모래주머니: 앞·양옆 두 단 */
 const bag=(x,y,z,r,k)=>p.push(pt(new THREE.SphereGeometry(.2,8,6),SB[k%3],[x,y,z],[0,r,0],[1.22,.55,.72]));let n=0;
 for(let j=0;j<2;j++){for(let i=0;i<8-j;i++)bag(-W+.26+(i+j*.5)*(2*W-.52)/7,yR+.27+j*.19,ZF-.14,(hash(i,j,3)-.5)*.2,n++);for(const s of[-1,1])for(let i=0;i<6-j;i++)bag(s*(W-.16),yR+.27+j*.19,ZF-.5-(i+j*.5)*.46,Math.PI/2+(hash(i,j,4)-.5)*.2,n++)}
 /* 철문 + 위험 줄무늬 */
 p.push(pt(lkRb(1.34,1.86,.18,.04,.03),OL2,[0,Y+.9,ZF+.02]),pt(lkRb(1.06,1.66,.1,.03,.02),DK,[0,Y+.83,ZF+.1]),pt(lkRb(.94,1.54,.06,.03,.02),OL,[0,Y+.8,ZF+.15]));
 for(const y of[.32,.82,1.32])p.push(pt(box(.86,.07,.04),OL2,[0,Y+y,ZF+.19]));p.push(pt(new THREE.TorusGeometry(.12,.028,6,14),YL,[.22,Y+.98,ZF+.24]),pt(lkRb(.34,.1,.04,.02,.01),DK,[0,Y+1.42,ZF+.2]));gl.push(pt(box(.26,.04,.02),0xffb84a,[0,Y+1.42,ZF+.225]));
 for(let i=0;i<9;i++)p.push(pt(box(.15,.13,.03),i%2?0x2b2f33:YL,[-.6+i*.15,Y+1.93,ZF+.1],[0,0,0]));
 p.push(pt(lkRb(1.5,.12,.6,.03,.02),C2,[0,.05,ZF+.42]));
 /* 총안: 불빛 새는 가로 틈 */
 for(const s of[-1,1]){p.push(pt(lkRb(.78,.36,.16,.04,.03),OL2,[s*1.24,Y+1.42,ZF+.0]),pt(box(.62,.17,.03),DK,[s*1.24,Y+1.42,ZF+.075]));gl.push(pt(box(.58,.1,.02),0xffb84a,[s*1.24,Y+1.42,ZF+.095]));cabLamp(p,gl,s*.85,Y+1.98,ZF+.3);
  p.push(pt(lkRb(.16,.34,.66,.03,.02),OL2,[s*(W-.02),Y+1.42,zc]));gl.push(pt(box(.02,.1,.48),0xffb84a,[s*(W+.075),Y+1.42,zc]));
  /* 앞 모래주머니 무더기 */
  for(let j=0;j<3;j++)for(let i=0;i<3-(j>1);i++)bag(s*(1.02+i*.4+(j%2)*.18),.12+j*.19,ZF+.5,(hash(i,j,6)-.5)*.3,n++)}
 /* 옥상: 환기통 · 안테나 · 경광등 */
 p.push(pt(cyl(.2,.22,.36,12),0x8b9297,[-.95,yR+.36,zc-.6]),pt(cone(.3,.2,12),DK,[-.95,yR+.66,zc-.6]),pt(lkRb(.6,.34,.5,.04,.03),OL2,[.75,yR+.34,zc-.75]),pt(cyl(.03,.045,1.9,6),DK,[1.0,yR+1.3,zc-.85]));
 for(const [y,w] of[[1.5,.5],[1.8,.36],[2.08,.22]])p.push(pt(box(w,.03,.03),DK,[1.0,yR+y,zc-.85]));p.push(pt(new THREE.SphereGeometry(.075,8,6),0xe0402f,[1.0,yR+2.28,zc-.85]));
 {const g=new THREE.SphereGeometry(.3,12,5,0,6.3,0,1.1);g.rotateX(1.1);p.push(pt(g,0xdfe3e0,[.55,yR+.72,zc-.62]),pt(cyl(.02,.02,.3,5),DK,[.55,yR+.7,zc-.5],[1.1,0,0]))}
 cabDone('pfort',p,gl)}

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
{const _bp=buildProc;buildProc=function(){const r=_bp.apply(this,arguments);try{cabHouse();cabBarn();cabFort();cabShop()}catch(e){console.error('집 모양',e)}return r}}
