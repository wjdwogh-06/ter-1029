/* 110차(기획자 12-05 '색이 미래 느낌이라 별로, 20세기 느낌', 12-24 '포탑도 개편'): 모양·색을 20세기 군용으로 바꿨어요 —
   나무 팔레트 위 가는 쇠 삼발이 + 네모난 올리브색 철 머리(리벳·흰 별·놋쇠 테 호박색 외눈) + 구멍 뚫린 총열 + 채찍 안테나 + 바늘 계기 축전지.
   움직임(꺼짐·켜짐·살피기·조준·기절)은 아래 108차 그대로예요. */
/* 108차(기획자 12-05 16:51): 자동 포탑 새 모양 + 상태마다 움직임
   기획자: '포탑 디자인을 다시 만들어 봐. 꺼져서 시들어졌을 때랑 활성화되어서 자연스럽게 경계 태세하는 거까지, 지금보다 살짝 더 크게. 지금 것도 나쁘지 않은데 너무 투박해'
   - 모양: 둥근 금속 삼발이(크림 덮개·고무 발) + 가운데 축 + 발치 노란 배터리 상자와 전선 → 주름 목 → 둥근 머리(크림·청록, 큰 외눈 렌즈, 귀 원판, 뒤 방열판) + 청록 눈썹 판 + 턱 밑 총 + 안테나(끝이 상태등)
     예전(나무 삼발이 + 나무 상자 머리)보다 조금 크게(모델 전체 1.1배, 머리 꼭대기 약 2.2m = 캐릭터 키의 94%). 충돌 반폭 .6 → .7
   - 꺼짐(전기 없음): 렌즈가 먼저 꺼지고 → 목과 머리가 천천히 앞으로 시들어 숙여져요(눈썹 판도 내려와 졸린 눈, 안테나 처짐, 아주 느린 숨쉬기, 상태등은 어둡게 빨강 숨쉬기)
   - 켜짐: 렌즈가 깜박이며 켜지고 → 목이 통 하고 일어나요(살짝 넘쳤다 돌아옴, 안테나 흔들) → 둘레를 살피는 경계 태세
     (천천히 돌아보고 멈춰 보기, 가끔 고개 갸웃·살짝 숙여 보기·뒤돌아 보기·다시 보기, 초록 상태등 깜박)
   - 조준: 사거리 안에 사람(같이 하기)이나 적이 오면 빠르게 돌아 노려봐요(눈썹 판 내림, 렌즈 빨강·조금 커짐, 상태등 빨강 빠르게). 놓치면 잠깐 그쪽을 보며 주황 → 다시 살피기
   - 기절(91차): 머리가 옆으로 털썩, 렌즈·상태등 노랗게 지직, 머리 위 별 셋이 빙글, 가끔 불똥. 깨어나면 머리를 부르르 털어요
   - 규칙(전기·사거리·체력·기절·누가 쏘는지)은 그대로. 내 포탑이 같이 하기 중 다른 사람을 쏘는 건 맞는 사람 화면이 판정(107차) — 내 화면엔 같은 조건으로 총알 줄만 보여요
   - 움직임은 updEnv 맨 끝(모든 규칙 다음)에 한 번에 정해요. actors.js가 바꾼 머리 방향·상태등 색은 여기서 덮어써요 */
const T108={K:1.1,H0:1.1,NB:.36,HY:.235,EZ:.282,GUN:[0,-.012,.16],MUZ:.6,VIS:[0,.443,.2],ANT:[-.15,.43,-.115],ANTL:.455,R:.58,
 C:{cr:0x7f8452,cr2:0x686c42,tl:0xc79c42,tl2:0x9d7830,dk:0x43464b,dk2:0x2d2f33,mt:0xb9b3a4,yl:0x5e6239,rb:0x33312e,rb2:0x4a4742,wd:0xd3a566,wd2:0xb98a4e,ow:0xf1ead6},
 LC:{on:new THREE.Color(0xffb34a),al:new THREE.Color(0xff3324),se:new THREE.Color(0xffa62e),st:new THREE.Color(0xffd23a),off:new THREE.Color(0x201a12)},
 L:[],old:null,c0:new THREE.Color(),v0:new THREE.Vector3(),star:null};

/* ---------- 모양 ---------- */
function t108Rb(w,h,d,cr,bv){bv=Math.min(bv,w/2-.002,h/2-.002,d/2-.002);const W=w/2-bv,H=h/2-bv,c=Math.max(.001,Math.min(cr,W-.001,H-.001)),s=new THREE.Shape();   /* lkRb와 같은 모양, 조각만 적게 */
 s.moveTo(-W+c,-H);s.lineTo(W-c,-H);s.quadraticCurveTo(W,-H,W,-H+c);s.lineTo(W,H-c);s.quadraticCurveTo(W,H,W-c,H);s.lineTo(-W+c,H);s.quadraticCurveTo(-W,H,-W,H-c);s.lineTo(-W,-H+c);s.quadraticCurveTo(-W,-H,-W+c,-H);
 const dd=Math.max(.002,d-2*bv),g=new THREE.ExtrudeGeometry(s,{depth:dd,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:1,steps:1,curveSegments:2});g.translate(0,0,-dd/2);return g}
function t108Rod(a,b,r0,r1,col,n){const q=lkAim(a,b);return pt(cyl(r1,r0,q.L,n||10),col,q.pos,q.rot)}
function t108Sph(r,col,pos,scl,w,h){return pt(new THREE.SphereGeometry(r,w||12,h||8),col,pos,0,scl)}
function t108Ring(a,b,t,r,tube,col){const g=new THREE.TorusGeometry(r,tube,4,12);g.rotateX(Math.PI/2);const q=lkAim(a,b);return pt(g,col,lkMix(a,b,t),q.rot)}
function t108Fin(p,deg){const g=mg(p);lkSmooth(g,deg||50);if(typeof LK_MOOD!=='undefined'&&LK_MOOD)try{lkAO(g,.5)}catch(e){}g.computeBoundingSphere();return g}
function t108Bolt(col){const s=new THREE.Shape(),P=[[-.022,.062],[.03,.062],[.004,.012],[.036,.012],[-.026,-.068],[-.002,-.014],[-.034,-.014]];s.moveTo(P[0][0],P[0][1]);for(const v of P.slice(1))s.lineTo(v[0],v[1]);
 return pt(new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false}),col)}
function t108Base(){const C=T108.C,p=[],R=.52,Y=.17,F=[],T=[];
 /* 나무 팔레트 */
 for(const x of[-.56,0,.56])p.push(pt(t108Rb(.14,.1,1.24,.02,.015),C.wd2,[x,.05,0]));for(let i=0;i<6;i++)p.push(pt(t108Rb(1.28,.055,.17,.02,.015),i%2?C.wd:0xc99a5a,[0,.128,-.53+i*.212],[0,(i%3-1)*.012,0]));
 /* 가는 쇠 삼발이 */
 [Math.PI,Math.PI/3,-Math.PI/3].forEach((a,i)=>{const sx=Math.sin(a),cz=Math.cos(a);F[i]=[sx*R,Y+.03,cz*R];T[i]=[sx*.1,.93,cz*.1];const m=lkMix(F[i],T[i],.52);
  p.push(t108Rod(F[i],m,.03,.03,C.dk,8),t108Rod(m,T[i],.045,.05,C.cr,10),t108Ring(F[i],T[i],.52,.048,.014,C.tl),pt(cyl(.075,.085,.04,10),C.dk2,[sx*R,Y+.01,cz*R]),t108Sph(.022,C.mt,[sx*R,Y+.05,cz*R],0,6,4))});
 for(let i=0;i<3;i++)p.push(t108Rod(lkMix(F[i],T[i],.36),lkMix(F[(i+1)%3],T[(i+1)%3],.36),.012,.012,C.dk2,6));
 p.push(pt(cyl(.12,.1,.08,12),C.dk,[0,.89,0]),pt(cyl(.17,.15,.17,16),C.cr2,[0,.99,0]),pt(cyl(.178,.178,.04,16),C.tl,[0,1.02,0]),pt(cyl(.15,.17,.035,16),C.dk,[0,1.085,0]),...[0,1,2,3,4,5].map(i=>t108Sph(.014,C.mt,[Math.sin(i*1.047)*.172,.95,Math.cos(i*1.047)*.172],0,5,3)));
 /* 발치 축전지 상자(바늘 계기) + 탄통 + 천 감은 전선 */
 {const bp=[pt(t108Rb(.36,.25,.24,.03,.02),C.cr2,[0,.125,0]),pt(t108Rb(.38,.05,.26,.02,.015),C.cr,[0,.255,0]),pt(cyl(.065,.065,.02,16),C.tl,[-.07,.14,.125],[Math.PI/2,0,0]),pt(cyl(.052,.052,.024,16),C.ow,[-.07,.14,.126],[Math.PI/2,0,0]),pt(box(.008,.05,.006),0xb03a2c,[-.06,.155,.14],[0,0,-.5]),
   pt(cyl(.03,.03,.05,8),0xb03a2c,[.08,.3,0]),pt(cyl(.03,.03,.05,8),C.dk2,[-.08,.3,0]),pt(box(.1,.1,.006),C.ow,[.09,.13,.122]),pt(t108Bolt(C.dk2),null,[.09,.13,.124],0,[.7,.7,.6])];p.push(pt(mg(bp),null,[-.36,Y-.01,.3],[0,.32,0]))}
 p.push(pt(mg([pt(t108Rb(.3,.24,.17,.02,.015),C.yl,[0,.12,0]),pt(box(.31,.03,.18),C.cr2,[0,.235,0]),pt(new THREE.TorusGeometry(.05,.012,4,8,Math.PI),C.dk,[0,.25,0]),pt(box(.16,.05,.004),C.ow,[0,.13,.087])]),null,[.4,Y-.01,.36],[0,-.5,0]));
 {const L=[[-.34,.46,.27],[-.25,.52,.1],[-.12,.62,-.02],[-.09,.8,-.08],[-.06,.96,-.14]];for(let i=0;i<L.length-1;i++)p.push(t108Rod(L[i],L[i+1],.015,.015,C.rb,5),t108Sph(.015,C.rb,L[i+1],0,5,3))}
 return t108Fin(p,48)}
function t108Neck(){const C=T108.C,p=[t108Sph(.095,C.dk,[0,0,0],0,10,6),pt(cyl(.058,.058,.3,10),C.rb2,[0,.17,0])];
 for(let i=0;i<5;i++)p.push(pt(new THREE.TorusGeometry(.07,.024,5,14),C.rb,[0,.05+i*.056,0],[Math.PI/2,0,0]));
 p.push(pt(cyl(.112,.098,.06,16),C.cr,[0,.325,0]),pt(cyl(.115,.115,.02,16),C.tl,[0,.33,0]));return t108Fin(p,55)}
function t108Head(){const C=T108.C,Y=T108.HY,p=[pt(lkRb(.66,.4,.5,.09,.05),C.cr,[0,Y,-.01]),pt(t108Rb(.68,.07,.52,.05,.03),C.cr2,[0,Y-.17,-.01]),pt(t108Rb(.6,.05,.44,.06,.03),C.cr2,[0,Y+.2,-.02]),
  pt(cyl(.186,.19,.06,24),C.dk2,[0,Y,.216],[Math.PI/2,0,0]),pt(new THREE.TorusGeometry(.19,.026,6,24),C.tl,[0,Y,.245]),pt(new THREE.TorusGeometry(.138,.012,4,20),C.dk,[0,Y,.252]),t108Sph(.02,0xffffff,[-.05,Y+.056,.27],[1,1,.3],8,6)];
 for(let k=0;k<8;k++){const a=k*.785+.39;p.push(t108Sph(.013,C.mt,[Math.cos(a)*.19,Y+Math.sin(a)*.19,.268],0,5,3))}
 /* 모서리 리벳 */
 for(const sx of[-1,1])for(const sy of[-1,1])p.push(t108Sph(.014,C.mt,[sx*.27,Y+sy*.13,.242],0,5,3));
 /* 옆: 흰 별 + 귀마개 같은 청음기 */
 {const st=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.042:.1;st[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}for(const sx of[-1,1]){const g=new THREE.ExtrudeGeometry(st,{depth:.008,bevelEnabled:false});g.rotateY(sx*Math.PI/2);p.push(pt(g,C.ow,[sx*.33,Y+.01,-.06]))}}
 /* 뒤 방열 틈 + 위 손잡이 + 앞 아래 총 받침 */
 for(const x of[-.15,-.05,.05,.15])p.push(pt(box(.03,.2,.05),C.dk2,[x,Y,-.262]));p.push(pt(new THREE.TorusGeometry(.09,.016,5,10,Math.PI),C.dk,[.12,Y+.215,-.08],[0,.3,0]));
 const A=T108.ANT;p.push(t108Sph(.036,C.tl,A,0,8,5),pt(cyl(.034,.046,.05,8),C.rb,[A[0],A[1]-.02,A[2]]),pt(t108Rb(.24,.08,.28,.03,.02),C.dk,[0,.02,.1]));
 return t108Fin(p,46)}
function t108Visor(){const C=T108.C,g=mg([pt(lkRb(.5,.035,.16,.04,.015),C.cr2,[0,0,.05]),pt(t108Rb(.5,.03,.02,.01,.008),C.dk,[0,-.012,.128]),...[-.2,.2].map(x=>t108Sph(.014,C.mt,[x,.02,.03],0,5,3))]);g.rotateX(.1);return t108Fin([pt(g,null)],55)}
function t108Gun(){const C=T108.C,p=[pt(t108Rb(.14,.13,.3,.025,.02),C.dk,[0,0,-.02]),pt(box(.06,.02,.22),C.dk2,[0,.075,-.02]),pt(cyl(.05,.05,.3,12),C.rb2,[0,0,.27],[Math.PI/2,0,0]),pt(cyl(.024,.024,.16,8),C.dk2,[0,0,.47],[Math.PI/2,0,0]),pt(cyl(.045,.032,.08,10),C.dk,[0,0,.555],[Math.PI/2,0,0]),pt(cyl(.054,.054,.02,12),C.tl,[0,0,.41],[Math.PI/2,0,0]),pt(cyl(.054,.054,.02,12),C.tl,[0,0,.13],[Math.PI/2,0,0])];
 for(let r=0;r<3;r++)for(let k=0;k<6;k++){const a=k*1.047+r*.52;p.push(t108Sph(.011,0x141210,[Math.cos(a)*.047,Math.sin(a)*.047,.19+r*.08],0,5,3))}
 p.push(pt(t108Rb(.09,.15,.15,.015,.012),C.yl,[.13,-.02,-.03]),pt(box(.095,.02,.155),C.cr,[.13,.06,-.03]));for(let k=0;k<4;k++)p.push(pt(cyl(.011,.011,.07,6),C.tl,[.085-.012*k,.055+.012*k,-.03],[Math.PI/2,0,0]));return t108Fin(p,48)}
function t108Ant(){const C=T108.C,L=T108.ANTL;return t108Fin([pt(cyl(.011,.015,L-.03,6),C.dk,[0,(L-.03)/2,0]),pt(cyl(.022,.022,.03,8),C.tl,[0,L*.45,0]),pt(cyl(.027,.02,.032,8),C.dk,[0,L-.02,0])],60)}
function t108Lens(){/* 살짝 볼록한 렌즈: 가운데 눈동자는 어둡게(꼭짓점 색), 바깥 고리는 밝게 → 재질 색이 렌즈 빛이 돼요 */
 const g=new THREE.SphereGeometry(.215,24,8,0,Math.PI*2,0,Math.PI*.2);g.rotateX(Math.PI/2);const n=g.toNonIndexed(),P=n.attributes.position,c=new Float32Array(P.count*3);
 for(let i=0;i<P.count;i++){const d=Math.hypot(P.getX(i),P.getY(i)),k=d<.044?.07:d<.06?.07+(d-.044)/.016*.93:d>.114?.82:1;c[i*3]=c[i*3+1]=c[i*3+2]=k}
 n.setAttribute('color',new THREE.BufferAttribute(c,3));n.translate(0,0,-.215);n.computeVertexNormals();n.computeBoundingSphere();return n}
function t108StarMat(){/* 기절 별: 늘 화면을 보는 그림(별 모양 + 진한 테두리 + 흰 반짝) */const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d');k.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?12:28;k.lineTo(32+Math.cos(a)*r,33+Math.sin(a)*r)}k.closePath();
 k.lineJoin='round';k.lineWidth=5;k.strokeStyle='#9a5a08';k.stroke();k.fillStyle='#ffc21a';k.fill();k.fillStyle='rgba(255,255,255,.85)';k.beginPath();k.arc(26,24,4,0,7);k.fill();
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false})}
/* 놓을 때 미리보기·아이콘: 켜진 자세 그대로 한 덩어리 */
function t108Full(){const H=T108.H0,B=H+T108.NB,V=T108.VIS,A=T108.ANT,G=T108.GUN,lens=GEO.tur108_lens.clone(),c=lens.attributes.color.array,tc=T108.LC.on;
 for(let i=0;i<c.length;i+=3){c[i]*=tc.r;c[i+1]*=tc.g;c[i+2]*=tc.b}
 const lamp=pt(new THREE.SphereGeometry(.045,10,8),0x55ff77,[A[0],B+A[1]+T108.ANTL,A[2]]);
 return mg([pt(GEO.tbase,null),pt(GEO.tur108_neck,null,[0,H,0]),pt(GEO.thead,null,[0,B,0]),pt(GEO.tur108_visor,null,[0,B+V[1],V[2]]),pt(GEO.tur108_ant,null,[A[0],B+A[1],A[2]]),pt(GEO.tbrl,null,[G[0],B+G[1],G[2]]),pt(lens,null,[0,B+T108.HY,T108.EZ]),lamp])}
function t108Geo(){T108.old={tbase:GEO.tbase,thead:GEO.thead,tbrl:GEO.tbrl,teye:GEO.lk_teye};
 GEO.tbase=t108Base();GEO.tur108_neck=t108Neck();GEO.thead=t108Head();GEO.tur108_visor=t108Visor();GEO.tbrl=t108Gun();GEO.tur108_ant=t108Ant();GEO.tur108_lens=t108Lens();GEO.tur108_full=t108Full();
 const B=BUILDS.turret;if(B){B.bx=B.bz=.7;B.ic='tur108_full';if(B.tur){B.tur.bz=T108.GUN[2];B.tur.fl=T108.MUZ}}}
{const _bp=buildProc;buildProc=function(){const r=_bp.apply(this,arguments);try{t108Geo()}catch(e){console.error('108차 포탑 모양',e)}return r}}
/* 아이콘: look.js가 부팅 때 makeIcons를 감싸 맨 마지막에 lkIcons(옛 포탑 합친 그림)를 부르니, lkIcons 뒤에 그려요 */
function t108Icons(){if(!GEO.tur108_full||typeof lkIconFrom!=='function')return;ICON.turret=lkIconFrom(GEO.tur108_full,[.22,-.62,0],'build');if(ITEMS.turret_auto)ICON.turret_auto=lkIconFrom(GEO.tur108_full,[.22,-.62,0],typeof lkCatOf==='function'?lkCatOf('turret_auto'):'build')}
if(typeof lkIcons==='function'){const _li=lkIcons;lkIcons=function(){const r=_li.apply(this,arguments);try{t108Icons()}catch(e){console.error('108차 포탑 그림',e)}return r}}
{const _sb=setBuild;setBuild=function(m){const r=_sb.apply(this,arguments);try{if(m==='turret'&&ghost&&GEO.tur108_full){ghost.geometry=GEO.tur108_full;ghost.scale.setScalar((BUILDS.turret.s||1)*T108.K)}}catch(e){}return r}}

/* ---------- 포탑마다 관절 ---------- */
function t108Rig(s){const h=s.head;if(!h||s.q108)return;
 for(const c of h.children.slice())if(c!==s.brl&&c!==s.lamp&&c!==s.flash)h.remove(c);
 h.position.y=T108.H0;h.rotation.x=h.rotation.z=0;if(!(s.dep<1))s.m.scale.setScalar(T108.K);
 const nA=new THREE.Group();h.add(nA);nA.add(mesh(GEO.tur108_neck,MATT));
 const nB=new THREE.Group();nB.position.y=T108.NB;nA.add(nB);nB.add(mesh(GEO.thead,MATT));
 const nV=new THREE.Group();nV.position.set(0,T108.VIS[1],T108.VIS[2]);nB.add(nV);nV.add(mesh(GEO.tur108_visor,MATT));
 const nT=new THREE.Group();nT.position.fromArray(T108.ANT);nB.add(nT);nT.add(mesh(GEO.tur108_ant,MATT));
 nT.add(s.lamp);s.lamp.position.set(0,T108.ANTL,0);s.lamp.castShadow=false;
 nB.add(s.brl);s.brl.position.fromArray(T108.GUN);s.brl.rotation.set(0,0,0);
 nB.add(s.flash);s.flash.position.set(0,T108.GUN[1],T108.GUN[2]+T108.MUZ);
 const lm=new THREE.MeshBasicMaterial({vertexColors:true,color:T108.LC.off.clone(),toneMapped:false}),lens=mesh(GEO.tur108_lens,lm,false);lens.position.set(0,T108.HY,T108.EZ);nB.add(lens);
 const lg=glow(0x63f2da,.8,0);lg.position.set(0,T108.HY,T108.EZ+.06);lg.visible=false;nB.add(lg);
 if(!T108.star)T108.star=t108StarMat();
 const st=new THREE.Group();st.position.set(0,T108.NB+.62,.06);st.visible=false;nA.add(st);for(let i=0;i<3;i++){const m=new THREE.Sprite(T108.star);m.scale.setScalar(.2);m.position.set(Math.sin(i*2.094)*.3,0,Math.cos(i*2.094)*.3);st.add(m)}
 const side=Math.random()<.5?-1:1,on=s.fresh?false:t108Powered(s),up=on?0:1;
 s.q108={nA,nB,nV,nT,lens,lm,lg,st,side,ph:Math.random()*6,on,tr:9,init:false,
  na:up*.64,nb:up*.5,rl:up*.13*side,vs:up*.35,ax:up*.6,az:up*.28*side,yaw:h.rotation.y,lb:on?1:0,al:0,lost:9,sm:'hold',t:Math.random()*1.5,yT:h.rotation.y,nodT:0,tilt:0,rec:0,flT:0,fcd:0,spT:1,shake:0,boot:0};
 T108.L.push(s)}
{const _as=addStruct;addStruct=function(s){const r=_as.apply(this,arguments);try{if(r&&r.t==='turret'&&r.head)t108Rig(r)}catch(e){console.error('108차 포탑 관절',e)}return r}}

/* ---------- 상태 ---------- */
function t108Powered(s){if(s.pwF108!==undefined)return!!s.pwF108;if(s.r107)return s.pe107>Date.now();if(s.r106)return false;return!!s.pw}
const t108W=a=>{a%=6.2832;return a>3.1416?a-6.2832:a<-3.1416?a+6.2832:a};
function t108Target(s,rg){if(s.tgt108)return s.tgt108;
 if(s.aim108&&!P.dead&&!INT.on)return{x:P.x,z:P.z,y:groundY(P.x,P.z)+1.1,k:'test'};
 if(typeof enemies!=='undefined'&&enemies.length&&typeof nearestEnemy==='function'){const e=nearestEnemy(s.x,s.z,rg);if(e)return{x:e.x,z:e.z,y:groundY(e.x,e.z)+1.1,k:'e'}}
 const safe=(x,z)=>typeof inSafe==='function'&&inSafe(x,z);
 if(s.r107){if(!P.dead&&!INT.on&&!busy&&dist(s.x,s.z,P.x,P.z)<=rg&&!safe(P.x,P.z)&&!safe(s.x,s.z))return{x:P.x,z:P.z,y:groundY(P.x,P.z)+1.1,k:'me'};return null}
 if(s.own&&typeof R106!=='undefined'&&R106.on&&!safe(s.x,s.z)){let b=null,bd=rg;for(const R of R106.peers.values()){if(!R.ok||(R.fl&3))continue;const d=dist(s.x,s.z,R.x,R.z);if(d<=bd&&!safe(R.x,R.z)){bd=d;b=R}}
  if(b)return{x:b.x,z:b.z,y:(b.y||groundY(b.x,b.z))+1.1,k:'peer',R:b}}
 return null}
function t108Near(s,r){return mode==='play'&&dist(s.x,s.z,P.x,P.z)<r}
function t108State(s,q,dt){const T=sdef(s).tur||{},rg=(typeof TUR91!=='undefined'?TUR91.range:T.range)||8,pw=t108Powered(s),stn=s.stun>0;
 if(s.r107)s.pw=pw?1:0;   /* 남의 포탑(107차)도 전기 있으면 '작동 중' 알약 */
 else if(s.pwF108!==undefined&&s.own)s.pw=s.pwF108?1:0;   /* 관리자 보기로 켠 포탑도 알약이 같게 */
 if(pw!==q.on){q.on=pw;q.tr=0;if(pw)q.boot=1.3;if(q.init&&t108Near(s,16)){if(pw){sfx(660,.07,'square',.022);setTimeout(()=>sfx(990,.09,'square',.022),90)}else sfx(520,.4,'sine',.03,.45)}}
 q.tr+=dt;q.init=true;if(q.boot>0)q.boot-=dt;
 if(stn&&!q.stn)q.stn=1;else if(!stn&&q.stn){q.stn=0;q.shake=1}if(q.shake>0)q.shake=Math.max(0,q.shake-dt*1.1);
 q.awake=pw?q.tr>.45:q.tr<.6;
 const tg=pw&&!stn&&s.dep>=1?t108Target(s,rg):null;
 if(tg){if(q.al<.5&&t108Near(s,18))sfx(1250,.05,'square',.018);q.ty=tg;q.lost=0;q.al=Math.min(1,q.al+dt*7)}
 else{q.lost+=dt;if(q.lost>1.7)q.al=Math.max(0,q.al-dt*2.5)}
 /* 내 포탑이 같이 하기 중 다른 사람을 겨눌 때: 맞는 사람 화면(107차)과 같은 조건·간격으로 총알 줄만 보여요 */
 if(tg&&tg.k==='peer'&&typeof R107!=='undefined'&&R107.on&&R107.dbOk){q.fcd-=dt;if(q.fcd<=0){q.fcd=R107.TCD||.5;const d=dist(s.x,s.z,tg.x,tg.z),dx=(tg.x-s.x)/(d||1),dz=(tg.z-s.z)/(d||1);let B=null;
   if(d>1.2&&typeof r95Block==='function')try{B=r95Block(s.x+dx*.9,s.z+dz*.9,dx,dz,d-.9)}catch(e){}
   if(!B||B.s===s){const m=t108Muzzle(s);try{tracer(m.x,m.y,m.z,tg.x,tg.y+.2,tg.z)}catch(e){}tur108Shot(s);if(t108Near(s,28))try{shotSfx('smg')}catch(e){}}}}
 else if(tg&&tg.k==='test'){q.fcd-=dt;if(q.fcd<=0){q.fcd=.5;const m=t108Muzzle(s);try{tracer(m.x,m.y,m.z,tg.x,tg.y+.2,tg.z)}catch(e){}tur108Shot(s);if(t108Near(s,28))try{shotSfx('smg')}catch(e){}}}   /* 관리자 '나를 겨눔' 보기: 피해 없이 총알 줄만 */
 else q.fcd=Math.min(q.fcd,.15)}
/* 다른 코드가 쓰는 것: 총구 위치(107차 총알 줄), 쏠 때 반동·불빛 */
function t108Muzzle(s){const v=new THREE.Vector3();if(s.flash&&s.flash.parent){s.flash.updateWorldMatrix(true,false);s.flash.getWorldPosition(v)}else v.set(s.x,groundY(s.x,s.z)+1.45,s.z);return v}
function tur108Shot(s){const q=s.q108;if(!q)return;q.rec=1;q.flT=.06;if(s.flash){s.flash.visible=true;s.flash.scale.setScalar(1.25+Math.random()*.5)}}

/* ---------- 자세 ---------- */
function t108Spr(q,k,tg,K,C,dt){const v=(q[k+'v']||0)+(K*(tg-q[k])-C*(q[k+'v']||0))*dt;q[k+'v']=v;q[k]+=v*dt}
function t108Pose(s,q,dt,dk){const T=sdef(s).tur||{},stn=s.stun>0,al=q.al>.45&&q.ty&&q.lost<.001,aw=q.awake&&!stn;
 /* 머리 방향 */
 if(s.dep<1){q.yaw=s.head.rotation.y;q.yawv=0;q.yT=q.yaw}
 else{let tg=q.yaw,K=3,C=3.5;
  if(aw&&al){tg=q.yaw+t108W(Math.atan2(q.ty.x-s.x,q.ty.z-s.z)-(s.r||0)-q.yaw);K=120;C=17}
  else if(aw&&q.lost<1.7&&q.ty){tg=q.yaw+t108W(Math.atan2(q.ty.x-s.x,q.ty.z-s.z)-(s.r||0)-q.yaw);K=40;C=12}
  else if(aw){/* 둘레 살피기: 천천히 돌아보고 → 멈춰 보기(가끔 갸웃·숙여 보기) → 다음 곳. 가끔 뒤돌아 보기·다시 보기 */
   if(q.sm==='hold'){q.t-=dt;if(Math.random()<dt*.7)q.yT+=(Math.random()-.5)*.09;
    if(q.t<=0){const r=Math.random();let c=r<.13?(Math.random()<.5?-1:1)*(2.1+Math.random()*.8):(Math.random()*2-1)*1.35;if(Math.abs(t108W(c-q.yaw))<.45)c+=(c>=t108W(q.yaw)?1:-1)*.6;
     q.yT=q.yaw+t108W(c-q.yaw);q.dsg=Math.sign(q.yT-q.yaw)||1;q.sm='move';q.dbl=Math.random()<.15;q.snap=0;q.nodT=0;q.tilt=0}}
   else if(Math.abs(q.yT-q.yaw)<.05&&Math.abs(q.yawv||0)<.22){if(q.dbl&&!q.snap){q.snap=1;q.yT=q.yaw-q.dsg*.38}else{q.snap=0;q.dbl=false;q.sm='hold';q.t=.7+Math.random()*1.3;q.nodT=Math.random()<.4?.04+Math.random()*.09:0;q.tilt=Math.random()<.35?(Math.random()-.5)*.34:0}}
   tg=q.yT;K=q.snap?34:15;C=q.snap?11:7.7}
  const py=q.yawv||0;t108Spr(q,'yaw',tg,K,C,dt);q.ya=((q.yawv||0)-py)/Math.max(dt,1e-3);
  if(Math.abs(q.yaw)>3.1416){const w=t108W(q.yaw);q.yT+=w-q.yaw;q.yaw=w}
  s.head.rotation.y=q.yaw}
 /* 목·머리·눈썹·안테나 */
 let NA,NB,RL,VS,AX,AZ,KN,CN;const br=Math.sin(gt*1.5+q.ph);
 if(stn){NA=.42+.035*Math.sin(gt*6.5+q.ph);NB=.3;RL=.52*q.side+.07*Math.sin(gt*8.3);VS=.2;AX=.62;AZ=.42*q.side;KN=38;CN=6}
 else if(!q.awake){NA=.64+.018*br;NB=.5+.01*br;RL=.13*q.side;VS=.35;AX=.62;AZ=.28*q.side;KN=5.5;CN=4.6}
 else{NA=-.02+.012*br;NB=-.08+q.nodT;RL=q.tilt;VS=-.12;AX=0;AZ=0;KN=q.boot>0?70:26;CN=q.boot>0?6.2:9;
  if(al){const hy=s.m.position.y+T108.H0+T108.NB+T108.HY,d=Math.max(.6,dist(s.x,s.z,q.ty.x,q.ty.z));NA=-.06;NB=Math.max(-.15,Math.min(.45,Math.atan2(hy-q.ty.y,d)*.85));RL=0;VS=.32;AX=-.14}
  else if(q.lost<1.7){VS=.15}}
 if(q.shake>0)RL+=Math.sin(gt*30)*.32*q.shake;
 t108Spr(q,'na',NA,KN,CN,dt);t108Spr(q,'nb',NB,KN*1.15,CN,dt);t108Spr(q,'rl',RL,q.shake>0?90:KN,q.shake>0?6:CN,dt);t108Spr(q,'vs',VS,40,10,dt);
 const aa=Math.max(-40,Math.min(40,q.ya||0));q.azv=(q.azv||0)-aa*.006*dt*60;q.axv=(q.axv||0)-(q.nav||0)*.05*dt*60;
 t108Spr(q,'ax',AX,58,3.2,dt);t108Spr(q,'az',AZ,58,3.2,dt);q.ax=Math.max(-1.2,Math.min(1.25,q.ax));q.az=Math.max(-1.1,Math.min(1.1,q.az));
 if(q.rec>0)q.rec=Math.max(0,q.rec-dt*9);const rec=Math.max(s.rec||0,q.rec);
 if(q.flT>0){q.flT-=dt;if(q.flT<=0&&s.flash)s.flash.visible=false}
 q.nA.rotation.x=q.na;q.nB.rotation.set(q.nb-.075*rec,0,q.rl);q.nV.rotation.x=q.vs;q.nT.rotation.set(q.ax,0,q.az);
 s.head.rotation.x=0;s.head.rotation.z=0;
 const K=T108.K;if(s.dep<1){const u=s.dep,e=1-Math.pow(1-u,3);s.m.scale.set((.55+.45*e)*K,Math.max(.05,e*(1+.18*Math.sin(u*Math.PI)))*K,(.55+.45*e)*K);s.head.position.y=T108.H0-(1-e)*.5}
 else{if(s.m.scale.x!==K)s.m.scale.setScalar(K);s.head.position.y=T108.H0}
 if(s.brl)s.brl.position.z=T108.GUN[2]-.085*rec;
 /* 렌즈 빛: 켜질 땐 깜박깜박 → 켜짐, 꺼질 땐 서서히(끝에 한 번 지직) */
 let lb;const t=q.tr;
 if(stn)lb=Math.random()<dt*9?(q.sflk=Math.random()<.5?0:.3+Math.random()*.7):(q.sflk===undefined?.5:q.sflk);
 else if(q.on)lb=t<.08?1:t<.16?0:t<.26?.65:t<.34?.08:Math.min(1,.4+(t-.34)*3);
 else lb=t<.45?1-t*.5:t<.62?(Math.random()<.5?.55:.05):Math.max(0,.4-(t-.62)*1.4);
 q.lb=lb;const LC=T108.LC,sc=stn?LC.st:al?LC.al:q.on&&q.lost<1.7&&q.ty?LC.se:LC.on;
 q.lm.color.copy(LC.off).lerp(sc,lb);if(rec>.5)q.lm.color.lerp(TC108W,.35);
 const ls=1+(al?.1+.03*Math.sin(gt*14):0);q.lens.scale.set(ls,ls,1);
 const go=lb*(.14+.5*dk)*(al?1.25:1);q.lg.visible=go>.01;if(q.lg.visible){q.lg.material.opacity=go;q.lg.material.color.copy(sc)}
 /* 안테나 끝 상태등 */
 const L=s.lamp&&s.lamp.material;if(L){if(stn){const f=Math.random()<.5;L.color.setRGB(f?1:.25,f?.85:.2,f?.25:.05)}
  else if(!q.on){const v=.16+.24*(.5+.5*Math.sin(gt*1.9+q.ph));L.color.setRGB(v,v*.1,v*.06)}
  else if(al){const f=Math.sin(gt*30)>0;L.color.setRGB(f?1:.35,f?.2:.05,f?.12:.03)}
  else if(q.lost<1.7&&q.ty){L.color.setRGB(1,.62,.15)}
  else{const ph=(gt+q.ph)%1.8;L.color.setRGB(ph<.12?.5:.08,ph<.12?1:.42,ph<.12?.55:.16)}}
 /* 기절: 별 셋이 머리 위에서 빙글, 가끔 불똥 */
 q.st.visible=stn;if(stn){q.st.rotation.y+=dt*3.4;q.st.children.forEach((m,i)=>{m.position.y=.035*Math.sin(gt*5+i*2.1);m.scale.setScalar(.2*(1+.16*Math.sin(gt*9+i*2)))});T108.star.rotation=Math.sin(gt*3)*.3;
  q.spT-=dt;if(q.spT<=0){q.spT=.9+Math.random()*1.1;if(t108Near(s,24)){q.nB.updateWorldMatrix(true,false);const v=T108.v0.set(0,T108.HY+.3,0).applyMatrix4(q.nB.matrixWorld);puff(v.x,v.y,v.z,0xffe27a,3,.45)}}}}
const TC108W=new THREE.Color(1,.95,.8);
function t108Tick(dt){if(!T108.L.length)return;dt=Math.min(dt||0,.05);const dk=typeof dark==='function'?dark():0,cx=camT.x,cz=camT.z;
 for(let i=T108.L.length-1;i>=0;i--){const s=T108.L[i];if(!s.m||!s.m.parent){T108.L.splice(i,1);continue}const q=s.q108;
  try{t108State(s,q,dt);if(Math.abs(s.x-cx)>95||Math.abs(s.z-cz)>95||!s.m.visible)continue;t108Pose(s,q,dt,dk)}catch(e){if(!T108.err){T108.err=1;console.error('108차 포탑 움직임',e)}}}}
{const _ue=updEnv;updEnv=function(dt){const r=_ue.apply(this,arguments);t108Tick(dt);return r}}

/* 관리자 모드: 내 포탑을 누르면 보기 바꾸기(켜짐 → 나를 겨눔(피해 없음) → 기절 → 꺼짐 → 원래대로) — 전기 없이도 상태를 휴대폰에서 바로 보려고 */
const T108V=[['켜짐(경계)',1,0,0],['나를 겨눔 · 피해 없음',1,1,0],['기절',1,0,1],['꺼짐(시듦)',0,0,0],['원래대로(전기 따라)',undefined,0,0]];
const t108Dev=s=>typeof DEV!=='undefined'&&DEV.on&&s&&s.t==='turret'&&s.own&&!s.r107&&!s.r106;
{const _sl=sLabel;sLabel=function(s){if(t108Dev(s))return'🛠 포탑 보기 바꾸기';return _sl.apply(this,arguments)}}
{const _ia=interact;interact=function(){const t=target;if(t&&t.k==='s'&&t108Dev(t.s)){if(inp.actEdge){const s=t.s,i=((s.v108===undefined?-1:s.v108)+1)%T108V.length,v=T108V[i];s.v108=i;s.pwF108=v[1];s.aim108=!!v[2];if(v[3]){s.stun=6;s.hp=0}else if(s.stun>0){s.stun=0;s.hp=typeof TUR91!=='undefined'?TUR91.hp:s.max}
   toast('🛠 포탑 보기: '+v[0]);sfx(820,.05,'square',.02)}return}return _ia.apply(this,arguments)}}
/* 관리자 모드에서는 포탑을 집 구역 밖에도 놓아 볼 수 있어요(보기용, 보통 규칙은 93차 그대로) */
if(typeof turret93Why==='function'){const _tw=turret93Why;turret93Why=function(){if(typeof DEV!=='undefined'&&DEV.on)return'';return _tw.apply(this,arguments)}}
