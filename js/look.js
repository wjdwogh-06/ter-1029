'use strict';
/* ===== look: 롱빈터풍 새 디자인 — 집, 아이템, 설치형, 아이콘, 자연, 분위기 =====
   기획자가 준 파일(4차)에서 캐릭터 부분만 뺀 것. 다른 파일은 고치지 않고 위에 "덮어씌우는" 파일이에요.
   index.html에서 이 파일 한 줄만 빼면 예전 모습으로 돌아가요. 로드 순서: interior.js 다음, ui.js 앞.

   - 캐릭터는 바꾸지 않아요(기획자 결정: 원래 KayKit 캐릭터 유지). 이 파일에 캐릭터 코드는 없어요.
   - 집: home_A / home_B / 플레이어 오두막(home)을 주황 기와지붕 오두막 4색으로. 충돌 크기(bx,bz)는 예전 그대로예요.
   - 아이템: 텐트, 나무, 돌, 산딸기, 통조림, 손도끼 모델.
   - 설치형 외형(1단계): 울타리 4종 + 문 4종. 움직이는 부품과 효과 자리는 lkModel 설명 참고, 목록은 LKB.
   - 아이콘: 분류별 색 원판 + 크게 삐져나온 물건 + 굵은 외곽선 + 셀 음영 (LK_CAT).
   - 분위기(LK_MOOD): 매끈한 음영, 따뜻한 햇빛 + 보랏빛 그림자, 진한 잔디, 롱빈터풍 나무·바위·덤불, 파란 바다.
   - 마을·항구(LK_MOOD): 자판기 가게, 바, 창고, 컨테이너 작업장, 탱크, 철탑, 드럼통, 팔레트, 콘크리트·나무 부두, 통통배, 가로등.
   - 센터(4차): 건물은 가게 하나, 흰 철조망(cfence)과 소품으로 꾸밈(lkCenter). 보급지에도 철조망(lkSupplyFence).
   - 설치형 2·3단계 외형(4차): 작업대, 모닥불, 난로, 표지판, 텃밭, 발전기, 배터리, 스프링클러.
   - (게임 쪽 추가) 문짝은 사람이 가까이 오면 열려요: 맨 아래 lkGates.
   새 전역 이름은 전부 LK / lk 로 시작해요. */

const LK_ICON_DISC=true;   /* false 로 바꾸면 아이콘 뒤 색 원판 없이 테두리만 */
const LK_MOOD=true;        /* 롱빈터 분위기: 매끈한 음영, 따뜻한 햇빛 + 보랏빛 그림자, 진한 초록 잔디 + 흰 점. false 면 예전 화면 */

/* ---------- 집: 주황 기와지붕 오두막 ---------- */
/* W,D = 벽 크기, H = 벽 높이, RH = 지붕 높이. 문은 +z(카메라 쪽) */
function lkCottage(W,D,H,RH,wall,door,acc,o){o=o||{};const T=0xf7efe2,BS=0x9c7b76,BS2=0x86655f,RF=o.roof||[0xee7d34,0xe56f2c,0xf28a3e],RF2=o.roof2||0xcf5f26,GL=0x9fd6ea,p=[],B=.26,yT=B+H,yR=yT+RH,hw=W/2,hd=D/2;
 p.push(pt(box(W+.26,B,D+.26),BS,[0,B/2,0]),pt(box(W,H,D),wall,[0,B+H/2,0]));
 for(const sx of[-1,1])for(const sz of[-1,1])p.push(pt(box(.17,H,.17),T,[sx*hw,B+H/2,sz*hd]));
 for(const sz of[-1,1])p.push(pt(box(W+.12,.15,.15),T,[0,yT-.02,sz*hd]));
 for(const sx of[-1,1])p.push(pt(box(.15,.15,D+.12),T,[sx*hw,yT-.02,0]));
 for(const sz of[-1,1])p.push(pt(ex([[-hw,0],[hw,0],[0,RH]],.12,.005),wall,[0,yT,sz*(hd-.06)],[0,Math.PI/2,0]));
 p.push(pt(ex([[-.46,0],[.46,0],[0,.52]],.04,.005),T,[0,yT+.22,hd+.02],[0,Math.PI/2,0]),pt(ex([[-.3,0],[.3,0],[0,.34]],.04,.005),0xc49a72,[0,yT+.3,hd+.05],[0,Math.PI/2,0]));
 /* 지붕: 판 + 기와 줄(겹쳐 보이게 살짝 덜 기울임) + 흰 박공 테두리 + 용마루 */
 const a=Math.atan2(RH,hw),sl=Math.hypot(hw,RH),OV=.32,OF=.34,Ls=sl+OV,RD=D+OF*2,ca=Math.cos(a),sa=Math.sin(a);
 for(const s of[-1,1]){const at=(t,off)=>[s*(t*ca+off*sa),yR-t*sa+off*ca];
  {const[x,y]=at(Ls/2-.04,.08);p.push(pt(box(Ls,.16,RD),RF2,[x,y,0],[0,0,-s*a]))}
  const nR=5,nC=Math.max(6,Math.round(RD/.6));for(let i=0;i<nR;i++){const[x,y]=at((i+.6)*Ls/nR-.04,.2);for(let j=0;j<nC;j++)p.push(pt(box(Ls/nR+.07,.09,RD/nC-.035),RF[(i*3+j*5+(s>0?1:0))%3],[x,y,-RD/2+(j+.5)*RD/nC],[0,0,-s*(a-.07)]))}
  if(o.solar&&s>0)for(const z of[-.52,.5]){const[x,y]=at(Ls*.5,.29);p.push(pt(box(Ls*.46,.05,.84),0xe3e8ee,[x,y-.015,z],[0,0,-s*a]),pt(box(Ls*.46-.08,.05,.76),0x2a3d92,[x,y+.01,z],[0,0,-s*a]))}
  for(const sz of[-1,1]){const[x,y]=at(Ls/2-.04,.1);p.push(pt(box(Ls+.04,.22,.17),T,[x,y,sz*(RD/2+.02)],[0,0,-s*a]))}}
 p.push(pt(cyl(.14,.14,RD+.1,8),RF2,[0,yR+.22,0],[Math.PI/2,0,0]));
 {const cx=W*.24,cz=-hd*.35,yb=yR-cx*RH/hw;p.push(pt(box(.42,1.25,.42),0x8f8a86,[cx,yb+.4,cz]),pt(box(.52,.12,.52),0x77726e,[cx,yb+1.06,cz]),pt(box(.26,.02,.26),0x2a2a2a,[cx,yb+1.125,cz]))}
 /* 문: 흰 문틀, 색 문, 마름모 창, 손잡이 + 디딤돌, 우편함, 양옆 창문 */
 const zf=hd;p.push(pt(box(1.12,1.95,.12),T,[0,B+.975,zf+.03]),pt(box(.86,1.78,.1),door,[0,B+.89,zf+.07]),pt(box(.3,.3,.04),0x6b4a3a,[0,B+1.33,zf+.12],[0,0,Math.PI/4]),pt(box(.22,.22,.05),0xeadbb8,[0,B+1.33,zf+.13],[0,0,Math.PI/4]),
  pt(box(.13,.045,.06),0x3a2a22,[.25,B+.88,zf+.14]),pt(box(.04,.08,.05),0x3a2a22,[.2,B+.88,zf+.13]),pt(box(1.3,.15,.6),BS2,[0,.075,zf+.42]),pt(box(.2,.3,.14),acc,[-.82,B+1.15,zf+.08]),pt(box(.22,.05,.16),0x3a3f46,[-.82,B+1.32,zf+.08]));
 if(o.upper)for(const sx of[-1,1])p.push(pt(box(.82,.82,.1),T,[sx*W*.26,B+H-.72,hd+.03]),pt(box(.64,.64,.1),GL,[sx*W*.26,B+H-.72,hd+.05]),pt(box(.64,.05,.11),T,[sx*W*.26,B+H-.72,hd+.06]));
 for(const sx of[-1,1])p.push(pt(box(.1,.82,.82),T,[sx*(hw+.03),B+1.2,-.05]),pt(box(.1,.64,.64),GL,[sx*(hw+.05),B+1.2,-.05]),pt(box(.11,.05,.64),T,[sx*(hw+.06),B+1.2,-.05]),pt(box(.11,.64,.05),T,[sx*(hw+.06),B+1.2,-.05]));
 return mg(p)}
const LK_COT=[[0xf2b6c4,0xe9c27c,0x4f7fd6],[0x9edcc2,0xe9c27c,0xc9543a],[0xf6c95c,0xf7efe2,0x5468c8],[0xdc4a40,0x3f8fd2,0xf2b33d]];   /* [벽, 문, 우편함] 분홍, 민트, 노랑, 빨강 */
const LK_HOUSE={home_A:'lk_cotA_',home_B:'lk_cotB_',home:'lk_cotA_',barrel:'lk_drum_'};
function lkHouseVar(s){const b=LK_HOUSE[s.t];if(!b||!s.m)return;const v=(hash(Math.round(s.x),Math.round(s.z),77)*LK_COT.length)|0,m=s.m.children[0];if(m&&GEO[b+v])m.geometry=GEO[b+v]}

/* ---------- 아이템 ---------- */
function lkTent(){const Y=0xf2b33a,Y2=0xe39a26,OR=0xc9702a,DK=0x4a2e1e,WD=0x9a6a42,p=[],hw=1.18,ht=1.62,L=2.5,yb=.04,sl=Math.hypot(hw,ht),a=Math.atan2(ht,hw);
 p.push(pt(box(2.7,.04,2.8),0x6f7a52,[0,.02,0]),pt(ex([[-hw,0],[hw,0],[0,ht]],L,.015),Y,[0,yb,0],[0,Math.PI/2,0]));
 for(const s of[-1,1]){const nx=s*ht/sl,ny=hw/sl;for(const z of[-.62,.62])p.push(pt(box(sl,.02,.06),Y2,[s*hw/2+nx*.02,yb+ht/2+ny*.02,z],[0,0,-s*a]))}
 for(const s of[-1,1])p.push(pt(box(.07,.12,L+.03),OR,[s*(hw-.02),yb+.05,0]));
 p.push(pt(box(.09,.06,L+.04),OR,[0,yb+ht,0]),pt(ex([[-.56,0],[.56,0],[0,1.08]],.02,.004),DK,[0,yb,L/2+.012],[0,Math.PI/2,0]));
 for(const s of[-1,1])p.push(pt(cyl(.065,.065,1.16,8),Y2,[s*.3,yb+.55,L/2+.05],[0,0,s*.482]),pt(box(.05,.05,.1),OR,[s*.3,yb+.55,L/2+.1],[0,0,s*.482]));
 p.push(pt(cyl(.045,.045,L+.5,6),WD,[0,yb+ht+.03,0],[Math.PI/2,0,0]),pt(ex([[0,0],[.34,.09],[0,.18]],.015,.003),0xd9483e,[0,yb+ht+.08,L/2+.2],[0,Math.PI/2,0]));
 for(const[x0,y0,z0,x1,z1]of[[0,yb+ht,L/2+.22,0,L/2+.55],[0,yb+ht,-L/2-.22,0,-L/2-.55],[hw*.55,yb+ht*.45,0,hw+.28,0],[-hw*.55,yb+ht*.45,0,-hw-.28,0]]){const dv=new THREE.Vector3(x1-x0,.05-y0,z1-z0),Lr=dv.length(),eu=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dv.normalize()));
  p.push(pt(cyl(.01,.01,Lr,3),0xe8dfc8,[(x0+x1)/2,(y0+.05)/2,(z0+z1)/2],[eu.x,eu.y,eu.z]),pt(box(.05,.14,.05),0x9aa3ad,[x1,.06,z1]))}
 return mg(p)}
function lkCan(){const SV=0xd8dee5,SV2=0xaab3bd;return mg([pt(cyl(.17,.17,.32,14),SV),pt(cyl(.176,.176,.2,14),0xf08a3c,[0,-.01,0]),pt(cyl(.178,.178,.05,14),0xfff1d6,[0,-.01,0]),
 pt(new THREE.TorusGeometry(.165,.014,4,14),SV2,[0,.16,0],[Math.PI/2,0,0]),pt(new THREE.TorusGeometry(.165,.014,4,14),SV2,[0,-.16,0],[Math.PI/2,0,0]),pt(box(.1,.012,.05),SV2,[.05,.167,0]),pt(new THREE.TorusGeometry(.03,.008,4,8),SV2,[.1,.168,0],[Math.PI/2,0,0]),
 pt(new THREE.SphereGeometry(.05,8,6),0x5a8fd6,[0,-.01,.17],0,[1.2,.6,.4]),pt(cone(.03,.05,3),0x5a8fd6,[-.075,-.01,.165],[0,0,Math.PI/2])])}
/* 손도끼: 예전 axe_m과 같은 배치(자루는 y축, 날은 -x 쪽)라 손에 쥐는 위치가 그대로예요 */
/* ---------- 설치형 외형: 움직이는 부품 + 효과 자리 ----------
   lkModel(키, 고정 조각들, 부품, 효과자리)로 만들어요.
   - GEO[키]        : 전부 합친 모양 (건설 미리보기 고스트, 아이콘용)
   - GEO[키+'_b']   : 고정 부분만. 실제로 설치되면 이걸 쓰고, 부품은 따로 붙여요
   - 부품(parts)    : {이름:{g:[조각], pv:[회전 중심], glow:빛나는 재질?, par:부모 부품}} → 설치되면 s.lk.parts.이름 (Mesh, 회전 중심에 놓임)
   - 효과자리(anchors): {이름:[x,y,z]} → s.lk.anchors.이름 (빈 Object3D, 불꽃·연기·물보라 같은 효과를 붙일 자리)
   애니메이션은 예) s.lk.parts.door.rotation.y = -Math.PI/2 (문이 앞쪽 +z로 열림) 처럼 부품만 돌리면 돼요. */
const LKP={},LKGLOW=new THREE.MeshBasicMaterial({vertexColors:true});
function lkModel(key,base,parts,anchors){const full=base.slice(),R={parts:[],anchors:anchors||{}},wp={};
 for(const n in parts||{}){const P=parts[n],o=P.par?wp[P.par]:[0,0,0],w=[o[0]+P.pv[0],o[1]+P.pv[1],o[2]+P.pv[2]];wp[n]=w;GEO[key+'_'+n]=mg(P.g);R.parts.push({n,pv:P.pv,glow:!!P.glow,par:P.par||null});
  P.g.forEach(q=>{const c=q.clone();c.translate(w[0],w[1],w[2]);full.push(c)})}
 GEO[key+'_b']=mg(base);GEO[key]=mg(full);LKP[key]=R}
function lkAttach(s){const d=sdef(s);if(!d||!s.m)return;const R=LKP[d.g],m=s.m.children[0];if(!R||!m)return;m.geometry=GEO[d.g+'_b'];s.lk={parts:{},anchors:{}};
 for(const q of R.parts){const pm=mesh(GEO[d.g+'_'+q.n],q.glow?LKGLOW:MAT,!q.glow);pm.name=q.n;pm.position.fromArray(q.pv);(q.par?s.lk.parts[q.par]:m).add(pm);s.lk.parts[q.n]=pm}
 for(const n in R.anchors){const o=new THREE.Object3D();o.name='@'+n;o.position.fromArray(R.anchors[n]);m.add(o);s.lk.anchors[n]=o}}
/* 두 점을 잇는 각목(단면 w×d)과 둥근 막대(반지름 r). 손으로 짠 듯한 뼈대를 만들 때 써요 */
const _lkU=new THREE.Vector3(0,1,0),_lkV=new THREE.Vector3(),_lkQ=new THREE.Quaternion(),_lkE=new THREE.Euler();
function lkAim(a,b){_lkV.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=_lkV.length();_lkE.setFromQuaternion(_lkQ.setFromUnitVectors(_lkU,_lkV.normalize()));return{L,pos:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],rot:[_lkE.x,_lkE.y,_lkE.z]}}
const lkBeam=(a,b,w,d,c)=>{const q=lkAim(a,b);return pt(box(w,q.L,d),c,q.pos,q.rot)},lkRod=(a,b,r,c,n=6)=>{const q=lkAim(a,b);return pt(cyl(r,r,q.L,n),c,q.pos,q.rot)},lkMix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
/* 철망 무늬: 너비 W, 높이 H 사각형 안에 ±45° 철사 */
function lkLattice(W,H,x0,y0,z,step,col,th){const p=[],add=(u0,v0,u1,v1,sg)=>{const L=Math.hypot(u1-u0,v1-v0);if(L<.03)return;p.push(pt(box(L,th,th),col,[x0+(u0+u1)/2,y0+(v0+v1)/2,z],[0,0,sg*Math.PI/4]))};
 for(let k=-H;k<=W;k+=step){const u0=Math.max(0,k),u1=Math.min(W,H+k);if(u1>u0)add(u0,u0-k,u1,u1-k,1)}
 for(let k=step/2;k<=W+H;k+=step){const u0=Math.max(0,k-H),u1=Math.min(W,k);if(u1>u0)add(u0,k-u0,u1,k-u1,-1)}return p}

/* 설치형 카탈로그: 나중에 BUILDS나 ITEMS에 연결할 때 쓰는 정보. lkDefOf(id)는 BUILDS에 바로 넣을 수 있는 모양으로 돌려줘요
   예) BUILDS.fence_iron=Object.assign(lkDefOf('fence_iron'),{c:{scrap:4},d:'설명'})  ← 재료와 설명은 기획에 맞게 */
const LKB={
 fence_wood: {n:'나무 울타리',g:'lk_fence_wood',bx:1,bz:.25,hp:70,grid:1},
 fence_stone:{n:'돌 울타리',g:'lk_fence_stone',bx:1,bz:.4,hp:420,grid:1},
 fence_iron: {n:'철제 울타리',g:'lk_fence_iron',bx:1,bz:.25,hp:650,grid:1},
 fence_ti:   {n:'티타늄 울타리',g:'lk_fence_ti',bx:1,bz:.25,hp:1000,grid:1},
 gate_wood:  {n:'나무 울타리 문',g:'lk_gate_wood',bx:1,bz:.25,hp:60,grid:1,gate:1},
 gate_stone: {n:'돌 울타리 문',g:'lk_gate_stone',bx:1,bz:.4,hp:380,grid:1,gate:1},
 gate_iron:  {n:'철제 울타리 문',g:'lk_gate_iron',bx:1,bz:.25,hp:600,grid:1,gate:1},
 gate_ti:    {n:'티타늄 울타리 문',g:'lk_gate_ti',bx:1,bz:.25,hp:950,grid:1,gate:1},
 /* 2·3단계. indoor:1 = 텐트·집 안에서만, outdoor:1 = 밖에서만 (규칙 구현은 아직 — 표시만 해 둔 값) */
 stove:    {n:'난로',g:'lk_stove',bx:.5,bz:.45,hp:150,indoor:1},
 sign:     {n:'표지판',g:'lk_sign',bx:.3,bz:.15,hp:40},
 garden:   {n:'텃밭 (3×3)',g:'lk_garden',bx:1.5,bz:1.5,hp:120},
 battery:  {n:'배터리',g:'lk_battery',bx:.5,bz:.4,hp:120},
 sprinkler:{n:'스프링클러',g:'lk_sprinkler',bx:.3,bz:.3,hp:60}};
const lkDefOf=id=>{const b=LKB[id];const o={n:b.n,g:b.g,s:1,bx:b.bx,bz:b.bz,hp:b.hp,c:{}};['grid','gate','pass','indoor','outdoor'].forEach(k=>{if(b[k])o[k]=b[k]});return o};

/* 둥근 모서리 상자: w×h×d, cr = 앞에서 본 모서리 둥글기, bv = 테두리 깎기. 아기자기한 덩어리감의 기본 조각 */
function lkRb(w,h,d,cr,bv){bv=Math.min(bv===undefined?.03:bv,w/2-.002,h/2-.002,d/2-.002);const W=w/2-bv,H=h/2-bv,c=Math.max(.001,Math.min(cr===undefined?.04:cr,W-.001,H-.001)),s=new THREE.Shape();
 s.moveTo(-W+c,-H);s.lineTo(W-c,-H);s.quadraticCurveTo(W,-H,W,-H+c);s.lineTo(W,H-c);s.quadraticCurveTo(W,H,W-c,H);s.lineTo(-W+c,H);s.quadraticCurveTo(-W,H,-W,H-c);s.lineTo(-W,-H+c);s.quadraticCurveTo(-W,-H,-W+c,-H);
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.002,d-2*bv),bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:2,steps:1,curveSegments:4});g.translate(0,0,-Math.max(.002,d-2*bv)/2);return g}
/* 울타리: 한 칸은 x축으로 2m(-1~1), 앞은 +z. 굵고 둥근 덩어리 몇 개로 단순하게 */
const LKW={post:0xa9652f,cap:0x8e5226,rail:0xb8703a,pl:[0xeda353,0xe0913f,0xf0ab5c,0xe69a48]},LKS={bl:[0xcdb6b5,0xbea7a7,0xd8c4c3],cap:0xa8918f,moss:0x7cbf5a},LKI={post:0x8f99a4,cap:0x6c7580,wire:0xbfc8d1},LKT={post:0xf3f6f8,cap:0x5d6974,pn:0xe2e9ef,in:0xcbd6df,g:0x67d6ff};
/* 나무 울타리: 가는 말뚝 널(끝이 뾰족) 7장 + 뒤쪽 가로대 2개 + 네모 기둥(뾰족 모자). 널마다 색과 키가 조금씩 달라요 */
/* 롱빈터식 널 울타리(23차, 기획자: '울타리 좀 보고 배워라'): 널을 틈 거의 없이 촘촘히 세우고 위는 평평하게(모서리만 살짝 둥글게),
   기둥은 널보다 조금 높고 작은 네모 갓. 뒤에 가로대 둘. 한 칸 길이 2(기둥 ±0.95), 바닥 y=0, 정면 +z. */
/* 23차: 롱빈터식 울타리 널 — 가벼운 둥근 판(굽은 면 2·모서리 1단) */
function lkBoardG(w,h,d,cr,bv){bv=Math.min(bv,w/2-.002,h/2-.002,d/2-.002);const W=w/2-bv,H=h/2-bv,c=Math.max(.001,Math.min(cr,W-.001,H-.001)),s=new THREE.Shape();s.moveTo(-W+c,-H);s.lineTo(W-c,-H);s.quadraticCurveTo(W,-H,W,-H+c);s.lineTo(W,H-c);s.quadraticCurveTo(W,H,W-c,H);s.lineTo(-W+c,H);s.quadraticCurveTo(-W,H,-W,H-c);s.lineTo(-W,-H+c);s.quadraticCurveTo(-W,-H,-W+c,-H);const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.002,d-2*bv),bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:1,steps:1,curveSegments:2});g.translate(0,0,-Math.max(.002,d-2*bv)/2);return g}
function lkBoardRun(x0,x1,H,cols,z=0,th=.06){const p=[],n=Math.max(2,Math.round((x1-x0)/.19)),w=(x1-x0)/n;for(let i=0;i<n;i++)p.push(pt(lkBoardG(w-.016,H,th,.03,.012),cols[i%cols.length],[x0+w*(i+.5),H/2+.02,z]));return p}
function lkBoardPost(x,H,c,cap){return[pt(lkRb(.15,H,.15,.035,.02),c,[x,H/2,0]),pt(lkRb(.2,.05,.2,.03,.018),cap,[x,H+.025,0])]}
function lkFenceWood(){const WC=[0xb96a40,0xab5f38,0xc27548],p=[...lkBoardPost(-.95,1.06,0x9e5833,0xc98a5a),...lkBoardPost(.95,1.06,0x9e5833,0xc98a5a),
  pt(lkRb(1.78,.08,.05,.025,.015),0x8f4f2e,[0,.3,-.055]),pt(lkRb(1.78,.08,.05,.025,.015),0x8f4f2e,[0,.74,-.055]),...lkBoardRun(-.86,.86,.94,WC)];return p}
/* 돌담: 반듯하게 다듬은 돌을 세 단으로 엇갈려 쌓고 덮개돌을 얹어요 (말랑한 덩어리 대신 또렷한 모서리) */
const LKSB=[0xb7a59c,0xa8958c,0xc4b3aa,0xae9c93,0xbcab9f];
function lkStoneCourse(p,x0,x1,y,h,d,ws,k0,z=0){const sc=(x1-x0)/ws.reduce((a,b)=>a+b,0);let x=x0;ws.forEach((w,i)=>{const W=w*sc;p.push(pt(lkRb(W-.03,h-.03,d-(i%2?.03:0),.03,.022),LKSB[(k0+i*2)%5],[x+W/2,y+h/2,z]));x+=W})}
function lkFenceStone(){const p=[];lkStoneCourse(p,-1,1,0,.3,.52,[.7,.55,.75],0);lkStoneCourse(p,-1,1,.3,.3,.5,[.4,.7,.5,.4],1);lkStoneCourse(p,-1,1,.6,.28,.5,[.6,.8,.6],3);
 lkStoneCourse(p,-1.02,1.02,.88,.1,.6,[1,1.1,.9],2);p.push(pt(new THREE.SphereGeometry(.1,7,4),LKS.moss,[-.5,.97,.14],0,[1.5,.45,1.1]),pt(new THREE.SphereGeometry(.07,7,4),LKS.moss,[.62,.97,-.12],0,[1.5,.45,1.1]));return p}
/* 철제 울타리: 가는 둥근 기둥과 틀에 촘촘한 철망 */
const lkIPost=(x,h,r=.045)=>[pt(cyl(r,r,h,8),LKI.post,[x,h/2,0]),pt(cyl(r+.02,r+.02,.04,8),LKI.cap,[x,h,0]),pt(cyl(r+.035,r+.045,.04,8),LKI.cap,[x,.02,0])];
/* 티타늄 울타리: 골이 진 금속판 + 강철 틀 + 볼트. 밝은 은청색에 가는 하늘색 표시등 줄 */
const LKTI={post:0x8e9cab,cap:0x566270,sheet:0xc9d4de,rib:0xe0e8ef,rail:0x73808e,bolt:0x4a5560};
function lkTiPanel(x0,x1,y0,y1,z){const p=[],W=x1-x0,n=Math.max(4,Math.round(W/.2));p.push(pt(box(W,y1-y0,.03),LKTI.sheet,[(x0+x1)/2,(y0+y1)/2,z]));for(let i=0;i<n;i++)p.push(pt(box(W/n*.5,y1-y0,.06),LKTI.rib,[x0+(i+.5)*W/n,(y0+y1)/2,z]));
 for(const y of[y0,y1])p.push(pt(box(W+.04,.08,.1),LKTI.rail,[(x0+x1)/2,y,z]),...[x0+.08,(x0+x1)/2,x1-.08].map(x=>pt(new THREE.SphereGeometry(.028,6,5),LKTI.bolt,[x,y,z+.055])));return p}
/* 문: 경첩이 왼쪽. 문짝은 부품 'door' (경첩 기준 +x로 뻗음) */
function lkGateWood(){const WC=[0xb96a40,0xab5f38,0xc27548],base=[...lkBoardPost(-.95,1.16,0x9e5833,0xc98a5a),...lkBoardPost(.95,1.16,0x9e5833,0xc98a5a)],
  door=[...lkBoardRun(.02,1.7,.98,WC,0),pt(lkRb(1.64,.08,.05,.025,.015),0x8f4f2e,[.86,.3,-.055]),pt(lkRb(1.64,.08,.05,.025,.015),0x8f4f2e,[.86,.78,-.055]),pt(lkRb(.06,.07,.04,.02,.01),0x3d4456,[1.6,.56,.05])];
 lkModel('lk_gate_wood',base,{door:{g:door,pv:[-.86,0,0]}})}
function lkGateStone(){const base=[],door=[];for(const sx of[-1,1]){const x=sx*.8;for(let r=0;r<4;r++)lkStoneCourse(base,x-.2,x+.2,r*.32,.32,.5,r%2?[1]:[.55,.45],r+(sx>0?2:0));lkStoneCourse(base,x-.25,x+.25,1.28,.1,.58,[1],1)}
 [.17,.47,.77,1.07].forEach((u,i)=>door.push(pt(box(.28,1.12,.07),[0x9a6236,0x8c582f,0xa66b3d,0x93603a][i],[u,.62,0])));for(const y of[.3,.94])door.push(pt(box(1.2,.09,.1),0x4a4f57,[.62,y,0]),...[.1,.62,1.14].map(u=>pt(new THREE.SphereGeometry(.03,6,5),0x8a9099,[u,y,.055])));
 door.push(pt(new THREE.TorusGeometry(.075,.02,6,12),0x4a4f57,[1.02,.62,.07]));lkModel('lk_gate_stone',base,{door:{g:door,pv:[-.6,0,0]}})}
function lkGateIron(){const base=[...lkIPost(-.95,1.7,.055),...lkIPost(.95,1.7,.055)],door=[];
 for(const y of[1.5,.16])door.push(lkRod([.04,y,0],[1.72,y,0],.028,LKI.post,6));for(const u of[.04,1.72])door.push(lkRod([u,.16,0],[u,1.5,0],.028,LKI.post,6));
 door.push(lkRod([.04,.16,0],[1.72,1.5,0],.02,LKI.post,5),pt(box(.1,.18,.08),0x4a5058,[1.72,.84,.05]),...[.4,1.26].map(y=>pt(box(.1,.06,.09),LKI.cap,[.0,y,0])));
 }
function lkGateTi(){const base=[],door=[];for(const x of[-.95,.95])base.push(pt(box(.14,1.76,.14),LKTI.post,[x,.88,0]),pt(box(.19,.05,.19),LKTI.cap,[x,1.78,0]),pt(box(.21,.04,.21),LKTI.cap,[x,.02,0]));
 door.push(...lkTiPanel(.04,1.7,.18,1.5,0),lkBeam([.06,.22,.05],[1.68,1.46,.05],.07,.03,LKTI.rail),pt(box(.14,.2,.08),0x2b3138,[1.56,.86,.07]),...[.4,1.3].map(y=>pt(box(.1,.07,.12),LKTI.cap,[.0,y,0])));
 }
function lkBuildStage1(){
 lkModel('lk_fence_wood',lkFenceWood());lkModel('lk_fence_stone',lkFenceStone());
 lkGateWood();lkGateStone();lkGateIron();lkGateTi();
 Object.assign(BUILDS.fence,{g:'lk_fence_wood',s:1});Object.assign(BUILDS.wall,{g:'lk_fence_stone',s:1});Object.assign(BUILDS.gate,{g:'lk_gate_stone',s:1})}

/* ---------- 마을·항구: 롱빈터풍 (LK_MOOD) ----------
   예전 중세풍 모델(KayKit)을 같은 자리·같은 충돌 크기로 바꿔요. 구조물 종류(t)와 기능은 그대로: market=자판기 가게(상인), tavern=바, lumbermill=창고, blacksmith/forge=컨테이너 작업장, well=탱크, towerB=철탑 */
const LKH={conc:0xd6d0cc,conc2:0xb0a8a6,red:0xdb5a4c,wood:[0xd18a50,0xc47d45,0xdb9659],dk:0x3a3f4f,cream:0xeee3cc};
function lkContainer(w,h,d,c,c2,pos){const [X,Y,Z]=pos||[0,0,0],y=Y+h/2+.08,p=[pt(box(w,h,d),c,[X,y,Z]),pt(box(w+.06,.12,d+.06),c2,[X,Y+.14,Z]),pt(box(w+.06,.12,d+.06),c2,[X,Y+h+.02,Z])];
 const nx=Math.round(w/.36),nz=Math.round(d/.36);for(let i=0;i<nx;i++){const x=X-w/2+(i+.5)*w/nx;for(const sz of[-1,1])p.push(pt(box(.15,h-.34,.06),c2,[x,y,Z+sz*d/2]))}
 for(let i=0;i<nz;i++){const z=Z-d/2+(i+.5)*d/nz;for(const sx of[-1,1])p.push(pt(box(.06,h-.34,.15),c2,[X+sx*w/2,y,z]))}return p}
function lkLatTower(h,w,pos){const [X,Y,Z]=pos||[0,0,0],n=Math.round(h/1.15),sh=h/n,p=[],an=Math.atan2(sh,w),L=Math.hypot(w,sh);
 for(let i=0;i<n;i++){const c=i%2?0xf3efe8:0xdb4a3e,y=Y+i*sh;for(const sx of[-1,1])for(const sz of[-1,1])p.push(pt(box(.1,sh,.1),c,[X+sx*w/2,y+sh/2,Z+sz*w/2]));
  for(const sg of[-1,1]){p.push(pt(box(w,.07,.07),c,[X,y+sh,Z+sg*w/2]),pt(box(.07,.07,w),c,[X+sg*w/2,y+sh,Z]),pt(box(L,.055,.055),c,[X,y+sh/2,Z+sg*w/2],[0,0,(i%2?1:-1)*sg*an]),pt(box(.055,.055,L),c,[X+sg*w/2,y+sh/2,Z],[(i%2?1:-1)*sg*an,0,0]))}}
 p.push(pt(cyl(.04,.04,1.3,5),0x3a3f4f,[X,Y+h+.65,Z]),pt(new THREE.SphereGeometry(.1,8,6),0xff5a4a,[X,Y+h+1.34,Z]),pt(cyl(.26,.26,.07,10),0xf3efe8,[X+w/2+.1,Y+h-.5,Z],[0,0,Math.PI/2]),pt(cyl(.2,.2,.07,10),0xf3efe8,[X,Y+h-1.3,Z+w/2+.1],[Math.PI/2,0,0]));return p}
function lkDrum(c,pos,s=1){const [X,Y,Z]=pos||[0,0,0];return[lkShade(pt(cyl(.38*s,.38*s,1.05*s,12),c,[X,Y+.525*s,Z]),.85,1.06),pt(cyl(.4*s,.4*s,.07*s,12),c,[X,Y+.36*s,Z]),pt(cyl(.4*s,.4*s,.07*s,12),c,[X,Y+.72*s,Z]),pt(cyl(.33*s,.33*s,.03*s,12),0x4a4f5c,[X,Y+1.055*s,Z])]}
function lkPallet(pos,ry=0,boxes=2){const [X,Y,Z]=pos||[0,0,0],W=0xdcae6e,W2=0xc9985a,BX=[0xdcb77c,0xd0a96e,0xe6c68e],p=[],c=Math.cos(ry),sn=Math.sin(ry),T=(x,y,z)=>[X+x*c+z*sn,Y+y,Z-x*sn+z*c];
 for(const x of[-.42,0,.42])p.push(pt(box(.12,.1,1.0),W2,T(x,.05,0),[0,ry,0]));for(let i=0;i<5;i++)p.push(pt(box(1.0,.05,.16),W,T(0,.125,-.42+i*.21),[0,ry,0]));
 [[-.2,.37,-.1,.5,.44,.6],[.26,.3,.16,.4,.3,.44],[-.16,.74,-.06,.36,.28,.4]].slice(0,boxes).forEach(([x,y,z,w,h,d],i)=>p.push(pt(lkRb(w,h,d,.03,.02),BX[i],T(x,y,z),[0,ry+i*.3,0]),pt(box(w+.01,.05,d*.3),0xf3e6c8,T(x,y+h/2-.02,z),[0,ry+i*.3,0])));return p}
/* 부두: 넓은 것은 콘크리트 + 빨간 테두리, 좁은 것은 통통한 나무 판자 (윗면 높이는 예전과 같아요) */
const LKPG={};
function lkPier(L,W){const k='p'+L.toFixed(1)+'_'+W.toFixed(1);if(LKPG[k])return LKPG[k];const p=[];
 if(W>=3){p.push(pt(box(W,.34,L),LKH.conc,[0,.59,0]),pt(box(W-.2,2.4,L-.2),LKH.conc2,[0,-.75,0]));for(const sx of[-1,1])p.push(pt(box(.24,.035,L),LKH.red,[sx*(W/2-.12),.765,0]));for(const sz of[-1,1])p.push(pt(box(W,.035,.24),LKH.red,[0,.765,sz*(L/2-.12)]));
  for(let z=-L/2+3;z<L/2-1;z+=3)p.push(pt(box(W-.5,.012,.05),0xbdb6b2,[0,.763,z]));for(const sx of[-1,1])for(let z=-L/2+1.5;z<L/2;z+=3)p.push(pt(lkRb(.2,.5,.6,.08,.04),0x3f4450,[sx*(W/2+.08),.42,z]))}
 else{const n=Math.max(2,Math.round(L/.8));const yo=((L*7.3+W*3.1)%1)*.018;for(let i=0;i<n;i++)p.push(pt(lkRb(W,.13,L/n-.07,.04,.03),LKH.wood[i%3],[0,.695-yo,-L/2+(i+.5)*L/n]));
  for(const sx of[-1,1]){p.push(pt(box(.18,.2,L),0x9a5a30,[sx*(W/2-.14),.56,0]));const m=Math.max(2,Math.round(L/3.6)+1);for(let i=0;i<m;i++){const z=-L/2+.3+i*(L-.6)/(m-1);p.push(pt(cyl(.17,.19,3.5,8),0xa5622f,[sx*(W/2+.02),-.6,z]),pt(cyl(.2,.2,.1,8),0x7d4824,[sx*(W/2+.02),1.18,z]))}}}
 const g=mg(p);lkSmooth(g,50);return LKPG[k]=g}
function lkQuay(L,W){const p=[pt(box(W+.24,.36,L),LKH.conc,[0,.62,0]),pt(box(W,2.3,L),LKH.conc2,[0,-.7,0]),pt(box(.26,.035,L),LKH.red,[-(W/2-.02),.805,0])];for(const sz of[-1,1])p.push(pt(box(W+.24,.035,.26),LKH.red,[0,.805,sz*(L/2-.13)]));
 const n=Math.round(L/3);for(let i=1;i<n;i++)p.push(pt(box(W,.012,.05),0xbdb6b2,[0,.803,-L/2+i*L/n]));
 for(let i=0;i<n;i++){const z=-L/2+(i+.5)*L/n;p.push(pt(lkRb(.22,.55,.7,.08,.04),0x3f4450,[-(W/2+.2),.3,z]));if(i%2)p.push(pt(cyl(.16,.2,.42,8),0x3f4450,[-(W/2-.5),1.0,z]),pt(new THREE.SphereGeometry(.24,8,5),0xe9c046,[-(W/2-.5),1.24,z],0,[1,.6,1]))}
 const g=mg(p);lkSmooth(g,50);return g}
/* 선체: 고물(t=0)→뱃머리(t=1)로 단면 15개를 이어 붙여요. 단면은 용골 → 둥근 배 밑 → 옆판 → 크림색 띠 */
/* 통통배(항구마다 한 척): 짧고 넓은 어선. 위로 벌어지는 빨간 선체 + 둥근 흰 난간 + 초록 갑판 + 팔각 조타실(앞 세 면이 빛나는 창) + 돛대.
   선체는 고물(t=0)→뱃머리(t=1)로 단면을 이어 붙인 곡면. 길이 6, 폭 3. 창은 따로 빛나는 조각(GEO.lk_fboat_glow)이라 밤에도 밝아요 */
function lkHullParts(){const W=1.5,Z0=-2.7,LEN=6.0,NS=18,NK=6,C={low:[],side:[],in:[],deck:[],rail:[]},st=[];
 for(let i=0;i<=NS;i++){const t=i/NS,u=Math.max(0,(t-.42)/.58),w=Math.max(.03,t<.42?W*(.8+.2*Math.sin(t/.42*Math.PI/2)):W*Math.pow(Math.max(0,Math.cos(u*Math.PI/2)),.6)),d=.75*(1-.45*u*u),h=.5+.42*u*u+.1*Math.pow(1-Math.min(1,t/.42),2),z=Z0+LEN*t,p=[];
  /* 단면: 용골(0,-d) → 둥근 배 밑 → 물 위에서 바깥으로 벌어지며 난간 높이 h까지 */
  for(let k=0;k<=NK;k++){const q=k/NK,x=w*(.62*Math.pow(Math.sin(q*Math.PI/2),.7)+.38*q*q),y=-d+(d+h)*Math.pow(q,1.7);p.push([x,y])}st.push({z,w,h,p})}
 const tri=(L,a,b,c,ox,oy,oz)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nx*nx+ny*ny+nz*nz<1e-10)return;
  if(nx*ox+ny*oy+nz*oz<0)L.push(...a,...c,...b);else L.push(...a,...b,...c)},quad=(L,a,b,c,d,ox,oy,oz)=>{tri(L,a,b,c,ox,oy,oz);tri(L,a,c,d,ox,oy,oz)},Lk=k=>k<3?C.low:C.side,DY=.2,IN=.86;
 for(let i=0;i<NS;i++){const A=st[i],B=st[i+1];for(const sx of[-1,1]){for(let k=0;k<NK;k++)quad(Lk(k),[sx*A.p[k][0],A.p[k][1],A.z],[sx*A.p[k+1][0],A.p[k+1][1],A.z],[sx*B.p[k+1][0],B.p[k+1][1],B.z],[sx*B.p[k][0],B.p[k][1],B.z],sx,k<2?-1:.1,0);
   quad(C.in,[sx*A.w*.97,A.h,A.z],[sx*A.w*IN,DY,A.z],[sx*B.w*IN,DY,B.z],[sx*B.w*.97,B.h,B.z],-sx,.3,0)}
  quad(C.deck,[-A.w*IN,DY,A.z],[A.w*IN,DY,A.z],[B.w*IN,DY,B.z],[-B.w*IN,DY,B.z],0,1,0)}
 {const A=st[0];for(const sx of[-1,1])for(let k=0;k<NK;k++)quad(Lk(k),[0,A.p[k][1],A.z],[sx*A.p[k][0],A.p[k][1],A.z],[sx*A.p[k+1][0],A.p[k+1][1],A.z],[0,A.p[k+1][1],A.z],0,0,-1);
  quad(C.in,[-A.w*.97,A.h,A.z],[A.w*.97,A.h,A.z],[A.w*IN,DY,A.z+.14],[-A.w*IN,DY,A.z+.14],0,.3,1)}
 const G=(L,c)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L,3));return pt(g,c)},parts=[G(C.low,0x8f2f2a),G(C.side,0xcf4a40),G(C.in,0xe9dcc0),G(C.deck,0xcfa56e)];
 /* 갑판 널 이음줄, 흰 난간(가는 관), 그 아래 짙은 붉은 띠와 물가의 흰 줄 */
 for(const x of[-1.05,-.7,-.35,0,.35,.7,1.05]){let z1=st[0].z;for(const q of st)if(q.w*IN>Math.abs(x)+.06)z1=q.z;if(z1-st[0].z>.4)parts.push(pt(box(.022,.012,z1-st[0].z-.16),0xa9824e,[x,DY+.007,(z1+st[0].z)/2+.06]))}
 const loop=(f,r,c)=>{const rim=[];for(const sx of[1,-1]){const L=st.map(q=>new THREE.Vector3(sx*f(q)[0],f(q)[1],q.z));rim.push(sx>0?L:L.reverse())}parts.push(pt(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...rim[0],...rim[1].slice(1),rim[0][0].clone()],false,'catmullrom',.25),96,r,6,false),c))};
 loop(q=>[q.w,q.h],.07,0xf3ead6);loop(q=>[q.p[5][0]*1.005,q.p[5][1]],.04,0x9a2f2a);loop(q=>[q.p[4][0]*1.005,q.p[4][1]],.03,0xf3ead6);
 return{parts,st,W,DY}}
function lkTug(){const H=lkHullParts(),CR=0xf0e6d0,CR2=0xd4c8ae,DKB=0x3a3f4f,TL=0x3f8f8a,WDd=0x9a5a36,OR=0xf08a3c,p=H.parts,dk=H.DY,cz=-.8,R=.9,HT=1.12,glow=[],oct=(r,h,n=8)=>{const g=new THREE.CylinderGeometry(r,r,h,n);g.rotateY(Math.PI/n);return g},
  face=(a,rr)=>[Math.sin(a)*rr,Math.cos(a)*rr],AP=R*.925;
 /* 조타실: 팔각 기둥(아래는 나무 띠) + 청록 지붕과 난간. 앞 세 면은 빛나는 창, 옆면은 둥근 창, 뒤는 문 */
 p.push(pt(oct(R,HT),CR,[0,dk+HT/2,cz]),pt(oct(R+.025,.22),WDd,[0,dk+.11,cz]),pt(oct(R+.025,.05),CR2,[0,dk+HT-.2,cz]),pt(oct(R+.2,.1),TL,[0,dk+HT+.05,cz]),pt(oct(R+.1,.07),0x357a76,[0,dk+HT+.13,cz]));
 for(const a of[-Math.PI/4,0,Math.PI/4]){const[sn,c]=face(a,AP);glow.push(pt(lkRb(.56,.5,.05,.06,.02),0xffe08a,[sn,dk+.72,cz+c+.012],[0,a,0]),pt(lkRb(.46,.22,.03,.04,.01),0xfff3c4,[sn*1.012,dk+.64,cz+c*1.012+.02],[0,a,0]));
  p.push(pt(lkRb(.66,.6,.04,.08,.015),DKB,[sn*.985,dk+.72,cz+c*.985],[0,a,0]),pt(box(.035,.5,.06),DKB,[sn*1.01,dk+.72,cz+c*1.01],[0,a,0]))}
 for(const a of[Math.PI/2,-Math.PI/2,Math.PI*.75,-Math.PI*.75]){const[sn,c]=face(a,AP);p.push(pt(cyl(.17,.17,.05,14),DKB,[sn,dk+.74,cz+c],[Math.PI/2,0,-a]));glow.push(pt(cyl(.125,.125,.06,14),0xffe08a,[sn*1.01,dk+.74,cz+c*1.01],[Math.PI/2,0,-a]))}
 {const[sn,c]=face(Math.PI,AP);p.push(pt(lkRb(.46,.84,.05,.06,.02),WDd,[sn,dk+.46,cz+c-.01]),pt(cyl(.1,.1,.06,12),DKB,[sn,dk+.66,cz+c-.02],[Math.PI/2,0,0]),pt(new THREE.SphereGeometry(.04,8,6),0xe9c046,[.15,dk+.44,cz+c-.05]));glow.push(pt(cyl(.07,.07,.07,12),0xffe08a,[sn,dk+.66,cz+c-.025],[Math.PI/2,0,0]))}
 {const[sn,c]=face(Math.PI/2,AP);p.push(pt(new THREE.TorusGeometry(.17,.055,7,14),OR,[sn+.04,dk+.34,cz+c],[0,Math.PI/2,0]),...[0,1.57,3.14,4.71].map(q=>pt(box(.05,.06,.12),0xf3ead6,[sn+.045,dk+.34+Math.sin(q)*.17,cz+c+Math.cos(q)*.17],[q,0,0])))}
 /* 지붕 난간과 작은 조명, 돛대(가로대, 줄, 붉은 깃발) */
 const ry=dk+HT+.17,rr=R-.02;for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8,b=a+Math.PI/4;p.push(lkRod([Math.sin(a)*rr,ry,cz+Math.cos(a)*rr],[Math.sin(a)*rr,ry+.2,cz+Math.cos(a)*rr],.016,DKB,5));if(i!==7&&i!==0)p.push(lkRod([Math.sin(a)*rr,ry+.2,cz+Math.cos(a)*rr],[Math.sin(b)*rr,ry+.2,cz+Math.cos(b)*rr],.016,DKB,5))}
 p.push(pt(cyl(.1,.12,.14,10),DKB,[0,ry+.1,cz+.62],[.5,0,0]));glow.push(pt(cyl(.085,.085,.03,10),0xfff3c4,[0,ry+.135,cz+.69],[.5+Math.PI/2,0,0]));
 const mz=cz-.2,mt=ry+2.0;p.push(pt(cyl(.04,.055,2.0,8),DKB,[0,ry+1.0,mz]),lkRod([-.42,mt-.45,mz],[.42,mt-.45,mz],.024,DKB,6),lkRod([0,mt,mz],[0,H.st[H.st.length-1].h+.12,3.22],.012,DKB,4),lkRod([0,mt,mz],[0,H.st[0].h+.1,-2.66],.012,DKB,4),
  pt(box(.012,.2,.3),0xcf4a40,[0,mt-.12,mz-.17]),pt(new THREE.SphereGeometry(.03,6,5),DKB,[.42,mt-.45,mz]),pt(new THREE.SphereGeometry(.03,6,5),DKB,[-.42,mt-.45,mz]));glow.push(pt(new THREE.SphereGeometry(.075,10,8),0x7cf0a8,[0,mt+.05,mz]));
 /* 갑판 살림: 뱃머리 계선주·밧줄 타래·닻, 가운데 화물 뚜껑, 고물의 생선 상자·그물 더미·주황 부표 */
 p.push(pt(cyl(.07,.09,.3,10),DKB,[0,dk+.15,2.5]),pt(cyl(.12,.12,.05,10),DKB,[0,dk+.31,2.5]),pt(new THREE.TorusGeometry(.2,.05,6,14),0xe6d6b0,[.34,dk+.05,1.75],[Math.PI/2,0,0]),pt(new THREE.TorusGeometry(.13,.045,6,12),0xe6d6b0,[.34,dk+.11,1.75],[Math.PI/2,0,0]),
  pt(lkRb(.9,.12,.8,.04,.03),0xb9834c,[0,dk+.06,.75]),pt(box(.92,.03,.06),WDd,[0,dk+.125,.5]),pt(box(.92,.03,.06),WDd,[0,dk+.125,1.0]),pt(new THREE.TorusGeometry(.05,.014,5,10),DKB,[0,dk+.14,.75],[Math.PI/2,0,0]),
  lkBeam([-.2,H.st[H.st.length-2].h+.02,2.95],[-.2,H.st[H.st.length-2].h-.5,2.95],.04,.04,DKB),lkBeam([-.36,H.st[H.st.length-2].h-.46,2.95],[-.04,H.st[H.st.length-2].h-.46,2.95],.04,.04,DKB));
 const sz=cz-1.42;[[-.5,0,0x4a8fd6],[-.5,.24,0x4a8fd6],[.02,0,0x3f7fc4]].forEach(([x,y,c],i)=>{p.push(pt(lkRb(.46,.22,.34,.03,.02),c,[x,dk+.11+y,sz],[0,i*.12,0]),pt(box(.4,.02,.28),0xdfe6ec,[x,dk+.215+y,sz],[0,i*.12,0]));
  if(i)for(let k=0;k<3;k++)p.push(pt(new THREE.SphereGeometry(.07,6,4),0xaeb9c4,[x-.1+k*.1,dk+.235+y,sz+(k%2?.05:-.04)],[0,k,0],[1.6,.35,.7]))});
 p.push(lkShade(pt(new THREE.SphereGeometry(.34,9,6),0x2f6f6a,[.62,dk+.1,sz+.05],0,[1.1,.5,.9]),.8,1.1),pt(new THREE.SphereGeometry(.2,8,5),0x357a76,[.5,dk+.26,sz+.02],0,[1,.6,1]),...[[.8,.2,.1],[.45,.36,-.05],[.66,.3,.22]].map(([x,y,z])=>pt(new THREE.SphereGeometry(.07,7,5),OR,[x,dk+y,sz+z])));
 for(const[sx,z]of[[1,.2],[-1,.2],[1,-1.6],[-1,-1.6]]){const q=H.st.reduce((a,b)=>Math.abs(b.z-z)<Math.abs(a.z-z)?b:a);p.push(pt(new THREE.SphereGeometry(.13,8,6),OR,[sx*(q.w+.12),q.h-.36,z],0,[1,1.25,1]),lkRod([sx*(q.w+.1),q.h-.2,z],[sx*q.w,q.h,z],.012,0xe6d6b0,4))}
 return{p,glow}}
function lkPortGeo(){const S=(k,p)=>{const g=mg(p);lkSmooth(g,50);g.computeBoundingSphere();GEO[k]=g},hull=(sx,sy,sz)=>{const g=new THREE.SphereGeometry(1,14,6,0,6.3,Math.PI/2,Math.PI/2);g.scale(sx,sy,sz);return g},rim=(sx,sz,t)=>{const g=new THREE.TorusGeometry(1,t,6,20);g.rotateX(Math.PI/2);g.scale(sx,1,sz);return g},disc=(sx,sz)=>{const g=cyl(1,1,.05,16);g.scale(sx,1,sz);return g};
 /* 통통배: 빨간 선체, 초록 갑판, 크림색 조타실에 노란 창 */
 /* 통통배(항구마다 한 척): 단면을 이어 붙여 만든 매끈한 선체(뱃머리가 솟고 고물은 둥글게), 둥근 조타실 */
 {const T=lkTug(),g=mg(T.p);lkSmooth(g,62);g.computeBoundingSphere();GEO.fboat=g;GEO.lk_fboat_glow=mg(T.glow)}
 {/* 생선 덕장: 양 끝 가위다리 + 장대 셋, 밧줄 매듭, 꼬리에 줄 묶어 넌 생선, 발치에 양동이 */
  const W1=0xa9753f,W2=0x8d5f36,RP=0xd9c9a0,p=[];for(const sx of[-1,1]){const x=sx*1.12;p.push(lkBeam([x,0,-.46],[x,2.02,.05],.075,.075,W2),lkBeam([x,0,.46],[x,2.02,-.05],.075,.075,W1),lkBeam([x,.5,-.36],[x,.5,.36],.05,.05,W1),pt(new THREE.TorusGeometry(.085,.022,4,8),RP,[x,1.86,0],[0,Math.PI/2,0]),pt(new THREE.TorusGeometry(.085,.022,4,8),RP,[x,1.78,0],[0,Math.PI/2,0]))}
  p.push(lkRod([-1.32,1.95,0],[1.32,1.95,0],.04,W1),lkRod([-1.26,1.36,.13],[1.26,1.36,.13],.032,W2),lkRod([-1.26,1.36,-.13],[1.26,1.36,-.13],.032,W2));
  if(GEO.f_herring&&GEO.f_herring)for(let i=0;i<6;i++){const x=-.85+i*.34,o=(hash(i,1,31)-.5)*.2;if(i!==2)p.push(pt(box(.012,.14,.012),RP,[x,1.87,0]),pt(GEO.f_herring,null,[x,1.6,0],[Math.PI/2,0,Math.PI/2+o],[.5,.5,.5]));if(i!==4)p.push(pt(box(.012,.12,.012),RP,[x+.1,1.3,.13]),pt(GEO.f_herring,null,[x+.1,1.08,.13],[Math.PI/2,0,Math.PI/2-o],[.5,.5,.5]))}
  p.push(pt(cyl(.17,.13,.26,10),0x8f99a4,[.72,.13,.5]),pt(cyl(.175,.175,.03,10),0x6f7884,[.72,.25,.5]),pt(new THREE.TorusGeometry(.15,.012,4,10,Math.PI),0x4a4f5a,[.72,.26,.5]));S('prack',p)}
 {/* 부표: 빨간 원뿔 몸통 + 흰 띠, 쇠막대 넷으로 세운 등 받침, 꼭대기 노란 등, 번호판 */
  const RD=0xcf4a40,p=[pt(cyl(.3,.2,.2,10),0x7a2f2a,[0,-.08,0]),pt(cyl(.36,.3,.26,10),RD,[0,.15,0]),pt(cyl(.365,.365,.07,10),0xf2efe6,[0,.2,0]),pt(cyl(.3,.36,.06,10),0xb53f36,[0,.31,0])];
  for(let k=0;k<4;k++){const a=k*Math.PI/2+.78;p.push(lkRod([Math.cos(a)*.26,.33,Math.sin(a)*.26],[Math.cos(a)*.07,.98,Math.sin(a)*.07],.018,0x4a4f5a,5))}
  p.push(pt(new THREE.TorusGeometry(.17,.014,4,10),0x4a4f5a,[0,.66,0],[Math.PI/2,0,0]),pt(cyl(.1,.1,.03,8),0x4a4f5a,[0,.99,0]),pt(cyl(.055,.065,.11,8),0xffe14a,[0,1.06,0]),pt(cone(.075,.06,8),0x4a4f5a,[0,1.145,0]),pt(box(.2,.16,.015),0xf2efe6,[0,.6,.2],[-.26,0,0]),pt(box(.1,.03,.006),RD,[0,.61,.21],[-.26,0,0]));S('pbuoy',p)}
 
 
 S('plamp',lkLampParts(2.72));
 S('pboll',[pt(cyl(.15,.2,.5,8),0x3f4450,[0,.25,0]),pt(new THREE.SphereGeometry(.24,8,5),0xe9c046,[0,.52,0],0,[1,.6,1])]);
 S('pnet',[...[-1.25,1.25].flatMap(x=>[pt(lkRb(.14,2.0,.14,.06,.03),LKI.post,[x,1,0]),pt(new THREE.SphereGeometry(.1,8,6),LKI.cap,[x,2.04,0])]),pt(lkRb(2.4,.09,.09,.04,.025),LKI.post,[0,1.84,0]),pt(lkRb(2.4,.09,.09,.04,.025),LKI.post,[0,.14,0]),...lkLattice(2.36,1.62,-1.18,.18,0,.3,LKI.wire,.035)]);
 S('psign',[pt(lkRb(.16,2.3,.16,.06,.03),0xa5622f,[0,1.15,0]),pt(lkRb(1.6,.9,.12,.12,.04),0xd99a5c,[0,2.05,.05]),pt(lkRb(1.36,.66,.04,.08,.015),0xf0d9a8,[0,2.05,.12]),pt(lkRb(.1,.3,.03,.04,.01),0xdb5a4c,[-.42,2.1,.15]),pt(lkRb(.1,.1,.03,.04,.01),0xdb5a4c,[-.42,1.86,.15]),...[2.2,2.05,1.9].map((y,i)=>pt(box(i==2?.4:.62,.07,.03),0x8a5a36,[i==2?.09:.2,y,.15]))]);
 S('pstack',[...lkPallet([0,0,0],.2,3),...lkPallet([1.25,0,.3],.9,1),...lkDrum(0xe9c046,[-1.05,0,.35]),...lkDrum(0x4a8fd6,[-.75,0,-.55]),...lkPallet([.5,0,1.25],-.3,0)]);
 S('pcrane',lkLatTower(6.2,.85,[0,.1,0]).concat([pt(box(1.3,.2,1.3),LKH.conc2,[0,.1,0])]))}
/* ---------- 랜덤 자판기 + 재활용 쓰레기통 (기획자 요청 6차, 겉모습은 7차에 다시) ----------
   자판기: 장터 뽑기 궤짝. 청록 철판 몸통(리벳·옆 환기 틈) + 줄무늬 차양 + 유리창 안 캡슐(조각 `glow`, 밤에 빛남) + 동전 구멍·돌리는 손잡이·꺼내는 곳 + 위에 노란 '?' 간판과 전구.
   쓰레기통: 위가 넓은 바퀴 통 둘(초록·파랑, 하나는 뚜껑이 들려 빈 병·깡통이 보임) + 재활용 딱지 + 사이에 동전 그림 팻말(여기서 팔아요). 정면은 +z. 충돌 크기(ports.js DECO)는 그대로 */
function lkTaper(wt,dt,k,h){const g=cyl(.7071,.7071*k,h,4);g.rotateY(Math.PI/4);g.scale(wt,1,dt);return g}
function lkVendGeo(){const TL=0x2f8f9d,TL2=0x277b88,CR=0xf1ece2,YL=0xe9c046,DK=0x2c3346,ST=0x8f99a4,RD=0xcf4a40,FZ=.46;
 const base=[...[[-.52,-.34],[.52,-.34],[-.52,.34],[.52,.34]].map(q=>pt(box(.12,.14,.12),DK,[q[0],.07,q[1]])),pt(box(1.3,.16,.92),TL2,[0,.22,0]),pt(box(1.26,1.5,.88),TL,[0,1.05,0]),pt(box(1.34,.07,.96),CR,[0,1.835,0]),
  /* 앞: 유리창(안이 어두워 캡슐이 도드라짐) + 크림 창틀 */
  pt(box(.98,.66,.02),0x1f2a3a,[0,1.36,FZ-.01]),...[[0,.36,1.06,.06],[0,-.36,1.06,.06],[.52,0,.06,.78],[-.52,0,.06,.78]].map(q=>pt(box(q[2],q[3],.17),CR,[q[0],1.36+q[1],FZ+.07])),pt(box(.03,.66,.03),CR,[0,1.36,FZ+.14]),
  ...[[-.6,1.74],[.6,1.74],[-.6,.36],[.6,.36]].map(q=>pt(cyl(.022,.022,.02,6),ST,[q[0],q[1],FZ-.01],[Math.PI/2,0,0])),
  /* 동전 구멍 · 돌리는 손잡이 · 가격표 · 꺼내는 곳 */
  pt(box(.3,.34,.03),YL,[-.36,.74,FZ]),pt(box(.035,.15,.02),DK,[-.36,.79,FZ+.02]),pt(box(.16,.05,.02),CR,[-.36,.63,FZ+.02]),
  pt(cyl(.13,.13,.05,14),ST,[.3,.76,FZ+.01],[Math.PI/2,0,0]),pt(box(.06,.22,.04),CR,[.3,.76,FZ+.05],[0,0,.5]),pt(cyl(.035,.035,.08,8),RD,[.355,.855,FZ+.09],[Math.PI/2,0,0]),
  pt(box(.18,.13,.012),CR,[-.02,.86,FZ],[0,0,-.06]),pt(box(.11,.02,.006),DK,[-.02,.88,FZ+.01],[0,0,-.06]),pt(box(.07,.02,.006),RD,[-.035,.84,FZ+.01],[0,0,-.06]),
  pt(box(.5,.24,.03),DK,[0,.44,FZ-.01]),pt(box(.54,.04,.1),CR,[0,.31,FZ+.03]),pt(box(.46,.1,.02),ST,[0,.5,FZ+.02],[.35,0,0]),
  /* 줄무늬 차양 */
  ...[0,1,2,3,4,5,6].map(k=>pt(box(.2,.03,.4),k%2?CR:RD,[-.6+k*.2,1.86,FZ+.14],[.42,0,0])),...[0,1,2,3,4,5,6].map(k=>pt(box(.2,.09,.02),k%2?CR:RD,[-.6+k*.2,1.735,FZ+.325])),
  lkRod([-.66,1.5,FZ],[-.66,1.75,FZ+.3],.014,DK,5),lkRod([.66,1.5,FZ],[.66,1.75,FZ+.3],.014,DK,5),
  /* 위 간판: 노란 판에 '?' + 전구 넷 */
  pt(box(.05,.2,.05),DK,[-.34,1.96,-.1]),pt(box(.05,.2,.05),DK,[.34,1.96,-.1]),pt(box(.96,.44,.07),YL,[0,2.26,-.1]),pt(box(1.02,.05,.1),CR,[0,2.5,-.1]),pt(box(1.02,.05,.1),CR,[0,2.02,-.1]),
  pt(box(.16,.05,.02),DK,[0,2.4,-.055]),pt(box(.05,.1,.02),DK,[.07,2.34,-.055]),pt(box(.1,.05,.02),DK,[.03,2.28,-.055]),pt(box(.05,.07,.02),DK,[0,2.23,-.055]),pt(box(.05,.05,.02),DK,[0,2.13,-.055]),pt(box(.05,.07,.02),DK,[-.07,2.37,-.055]),
  /* 옆 환기 틈 · 뒤 전선 · 붙은 쪽지 */
  ...[-1,1].flatMap(sx=>[0,1,2,3].map(k=>pt(box(.012,.03,.5),TL2,[sx*.632,.6+k*.09,0]))),pt(box(.012,.22,.18),CR,[.632,1.4,.1],[.08,0,0]),pt(box(.012,.03,.1),RD,[.64,1.44,.1],[.08,0,0]),
  lkRod([.4,.5,-.44],[.56,.03,-.6],.02,DK,5),lkRod([.56,.03,-.6],[.9,.03,-.5],.02,DK,5)];
 const cap=[],CC=[0xff8a5c,0xffd35c,0x7fe08a,0x7cc7ff,0xff9ac2,0xb79cff];for(let i=0;i<16;i++){const x=-.4+(i%6)*.16+(hash(i,3,51)-.5)*.06,row=i/6|0,y=1.11+row*.15+(hash(i,5,51)-.5)*.03;if(row===2&&i%6>3)continue;cap.push(pt(new THREE.SphereGeometry(.07,8,6),CC[(i*5+row)%CC.length],[x+(row%2)*.07,y,FZ+.06+hash(i,7,51)*.03]))}
 lkModel('lk_vend',base,{glow:{g:cap,pv:[0,0,0],glow:true}});Object.assign(DECO.vend,{g:'lk_vend'});
 const bin=(cx,c,cd,open)=>{const p=[pt(lkTaper(.84,.78,.84,.92),c,[cx,.6,0]),pt(box(.88,.06,.82),cd,[cx,1.04,0]),
   ...[-.26,0,.26].map(u=>pt(box(.05,.62,.02),cd,[cx+u,.56,.365],[-.065,0,0])),...[-.3,.3].map(u=>pt(cyl(.11,.11,.07,10),0x2c3036,[cx+u,.11,-.36],[0,0,Math.PI/2])),pt(cyl(.02,.02,.7,5),0x2c3036,[cx,.11,-.36],[0,0,Math.PI/2]),
   pt(box(.6,.05,.05),cd,[cx,1.0,-.44]),pt(box(.05,.05,.1),cd,[cx-.27,1.0,-.4]),pt(box(.05,.05,.1),cd,[cx+.27,1.0,-.4]),
   /* 재활용 딱지: 크림 종이에 세모 화살 */
   pt(box(.34,.34,.012),0xf1ece2,[cx,.72,.385],[-.065,0,0]),pt(box(.2,.035,.008),cd,[cx,.645,.392],[-.065,0,0]),pt(box(.2,.035,.008),cd,[cx-.052,.735,.386],[-.065,0,Math.PI/3]),pt(box(.2,.035,.008),cd,[cx+.052,.735,.386],[-.065,0,-Math.PI/3])];
  if(open)p.push(pt(box(.92,.06,.88),cd,[cx,1.36,-.3],[-.95,0,0]),pt(box(.3,.04,.06),c,[cx,1.62,-.1],[-.95,0,0]),
   pt(cyl(.05,.05,.26,7),0x7fb86a,[cx-.2,1.12,.1],[.3,0,.2]),pt(cyl(.02,.03,.08,6),0x7fb86a,[cx-.225,1.28,.15],[.3,0,.2]),pt(cyl(.05,.05,.24,7),0x9fd0e6,[cx+.05,1.1,-.05],[-.3,0,-.3]),pt(cyl(.02,.03,.08,6),0x9fd0e6,[cx+.1,1.25,-.1],[-.3,0,-.3]),
   pt(cyl(.055,.055,.13,8),0xd9d4cc,[cx+.24,1.1,.16],[0,0,1.3]),pt(cyl(.055,.055,.13,8),RD,[cx-.02,1.1,.22],[1.2,0,.3]),pt(box(.3,.02,.24),0xe6dcc0,[cx+.18,1.08,-.2],[.2,.4,.1]));
  else p.push(pt(box(.92,.06,.88),cd,[cx,1.1,-.01],[-.03,0,0]),pt(box(.3,.04,.06),c,[cx,1.12,.43]));return p};
 {const WD=0xa9753f,g=mg([...bin(-.5,0x4c9a62,0x35784a,1),...bin(.5,0x4a86c4,0x35669c,0),
   /* 사이 팻말: 동전 그림 = 파는 곳 */
   pt(box(.06,1.5,.06),WD,[0,.75,-.42]),pt(box(.46,.36,.04),0xf1ece2,[0,1.62,-.4]),pt(box(.5,.04,.06),WD,[0,1.82,-.4]),pt(cyl(.1,.1,.03,12),0xe9c046,[-.06,1.62,-.37],[Math.PI/2,0,0]),pt(cyl(.06,.06,.035,10),0xf6dc7a,[-.06,1.62,-.365],[Math.PI/2,0,0]),
   pt(box(.1,.03,.01),0x4c9a62,[.13,1.62,-.375]),pt(box(.05,.03,.01),0x4c9a62,[.16,1.65,-.375],[0,0,-.8]),pt(box(.05,.03,.01),0x4c9a62,[.16,1.59,-.375],[0,0,.8]),
   pt(box(2.0,.05,1.0),0xb9b4ac,[0,.025,0]),pt(box(.3,.2,.3),0xc89258,[0,.15,.3]),pt(cyl(.04,.04,.2,6),0x7fb86a,[-.06,.33,.32]),pt(cyl(.04,.04,.2,6),0xc98a4a,[.06,.33,.26]),pt(cyl(.04,.04,.2,6),0x9fd0e6,[.05,.33,.37])]);
  g.computeBoundingSphere();GEO.lk_recycle=g;Object.assign(DECO.recycle,{g:'lk_recycle'})}}
function lkBuildTown(){
 /* 자판기 가게 (market): 파란 벽 + 주황 지붕 + 태양광판, 오른쪽 앞에 빛나는 자판기 */
 {const G=0xbff3ff,vx=2.35,vz=.7,base=[pt(lkCottage(4.3,3.3,2.3,1.35,0x4f74c8,0xf0d9a8,0xe9c046,{solar:1}),null,[-.75,0,-.45]),pt(lkRb(1.05,1.95,.8,.1,.05),0xd9483e,[vx,1.0,vz]),pt(lkRb(.5,.2,.04,.04,.015),0x2c3038,[vx,.34,vz+.41]),...lkDrum(0xe9c046,[-2.7,0,1.25],.9),...lkDrum(0x4a8fd6,[-2.05,0,1.5],.9),...lkPallet([2.5,0,-.9],.4,2)];
  const gl=[pt(lkRb(.84,1.12,.04,.06,.015),G,[vx,1.3,vz+.41])];[[0xff8a5c,0xffd35c,0x7fe08a],[0x7cc7ff,0xff8a5c,0xffd35c],[0x7fe08a,0x7cc7ff,0xff9ac2]].forEach((r,j)=>r.forEach((c,i)=>gl.push(pt(lkRb(.18,.22,.03,.04,.01),c,[vx-.26+i*.26,1.62-j*.32,vz+.44]))));
  lkModel('lk_shop',base,{glow:{g:gl,pv:[0,0,0],glow:true}});Object.assign(DECO.market,{g:'lk_shop',s:1})}
 /* 바 (tavern): 벽돌색 2층 + 짙은 지붕 + 빛나는 간판과 창 */
 
 /* 창고 (lumbermill): 초록 창고 + 흰 셔터문 */
 
 /* 컨테이너 작업장 (blacksmith, 플레이어 대장간): 파란 컨테이너 + 주황 차양 + 모루 */
 
 /* 탱크 (well): 콘크리트 판 위 크림색 가로 탱크 둘. 받침대, 이음 띠, 위쪽 뚜껑과 빨간 밸브, 앞쪽 연결관과 계기 */
 {const CRM=LKH.cream,BD=0xd3c9b2,STL=0x6c7580,p=[pt(box(2.0,.12,2.2),0xa39d99,[0,.06,0]),pt(box(1.9,.012,.05),0x8f8986,[0,.122,0])];
  for(const x of[-.5,.5]){p.push(lkShade(pt(cyl(.42,.42,1.1,14),CRM,[x,.72,0],[Math.PI/2,0,0]),.88,1.04));for(const z of[-.55,.55])p.push(pt(new THREE.SphereGeometry(.42,14,8),CRM,[x,.72,z],0,[1,1,.6]));
   for(const z of[-.36,0,.36])p.push(pt(cyl(.43,.43,.045,14),BD,[x,.72,z],[Math.PI/2,0,0]));for(const z of[-.4,.4])p.push(pt(box(.62,.34,.1),STL,[x,.29,z]),pt(box(.7,.05,.16),STL,[x,.145,z]));
   p.push(pt(cyl(.1,.1,.08,10),BD,[x,1.16,-.1]),pt(cyl(.03,.03,.14,6),STL,[x,1.22,.22]),pt(new THREE.TorusGeometry(.07,.016,5,10),0xcf4a40,[x,1.3,.22],[Math.PI/2,0,0]),lkRod([x,.72,.8],[x,.3,.92],.035,STL,6))}
  p.push(lkRod([-.5,.3,.92],[.5,.3,.92],.035,STL,6),pt(cyl(.05,.05,.1,8),0xcf4a40,[0,.3,.92],[0,0,Math.PI/2]),pt(cyl(.07,.07,.03,10),0xf3ead6,[0,.42,.92],[Math.PI/2,0,0]),pt(cyl(.02,.02,.1,5),STL,[0,.36,.92]));
  const g=mg(p);lkSmooth(g,50);GEO.lk_tank=g;Object.assign(DECO.well,{g:'lk_tank',s:1})}
 /* 철탑 (towerB) */
 {const g=mg(lkLatTower(8.6,1.25,[0,.2,0]).concat([pt(box(2.9,.2,3.2),0x9c9794,[0,.1,0]),...lkContainer(1.3,1.2,1.0,0xe9c046,0xd0a630,[.6,.2,1.0])]));lkSmooth(g,50);GEO.lk_tower=g;Object.assign(DECO.towerB,{g:'lk_tower',s:1})}
 [0xe9c046,0x4a8fd6,0xdb5a4c,0x5fae7a].forEach((c,i)=>{const g=mg(lkDrum(c));lkSmooth(g,50);GEO['lk_drum_'+i]=g});Object.assign(DECO.barrel,{g:'lk_drum_0',s:1});
 {const g=mg(lkPallet([0,0,0],0,2));lkSmooth(g,50);GEO.lk_pallet=g;Object.assign(DECO.crate,{g:'lk_pallet',s:1})}
 Object.assign(DECO.lumber,{g:'lk_logs',s:3.4});Object.assign(DECO.tent,{g:'mtent',s:1.15});
 /* 모닥불 받침: 둥근 흰 돌 + 엇갈린 장작 (불꽃은 예전 그대로 위에 붙어요) */
 }

/* ---------- 센터·항구·보급지의 흰 철조망 (LK_MOOD) ----------
   기획자 요청: 마을 대신 '센터'. 건물은 가게 하나, 나머지는 철조망과 소품으로만 꾸며요. 철조망(cfence)은 지나갈 수 없는 구조물이고, 땅이 물가이거나 다른 구조물과 겹치는 자리는 자동으로 건너뛰어요 */
function lkFenceGeo(){const PO=0xe9ecef,WI=0xd3d9df,p=[];for(const x of[-1.25,1.25])p.push(pt(lkRb(.13,1.95,.13,.05,.03),PO,[x,.975,0]),pt(new THREE.SphereGeometry(.09,8,6),0xc3cad1,[x,1.98,0]));
 p.push(pt(lkRb(2.5,.08,.08,.035,.02),PO,[0,1.8,0]),pt(lkRb(2.5,.08,.08,.035,.02),PO,[0,.14,0]),...lkLattice(2.38,1.6,-1.19,.18,0,.3,WI,.03));const g=mg(p);lkSmooth(g,50);GEO.lk_cfence=g;DECO.cfence={g:'lk_cfence',s:1,bx:1.25,bz:.14}}
function lkFence(x,z,r){const c=Math.cos(r),sn=Math.sin(r);for(const u of[-1.25,0,1.25]){const X=x+c*u,Z=z-sn*u;if(hAt(X,Z)<.95||onDock(X,Z))return null;for(const q of structs)if(q.t!=='cfence'&&inStruct(q,X,Z,.3))return null}
 const hs=[];for(const u of[-1.25,0,1.25])for(const v of[-.3,.3])hs.push(hAt(x+c*u+sn*v,z-sn*u+c*v));for(const q of[[-1.25,-.14],[1.25,-.14],[-1.25,.14],[1.25,.14]])hs.push(hAt(x+q[0],z+q[1]));if(Math.max(...hs)-Math.min(...hs)>.25)return null;return addStruct({t:'cfence',x,z,r})}   /* 기울기: 실제 발자국 + 축 정렬 모서리(check_world 기준) */
function lkCenter(){for(const p of PORTS){const sx=p.town?1:p.sx,W=(lx,lz)=>{lx*=sx;return[p.x+p.dz*lx+p.dx*lz,p.z-p.dx*lx+p.dz*lz]},F=(lx,lz,q)=>{const[x,z]=W(lx,lz);lkFence(x,z,p.r+(q?Math.PI/2:0))},D=(t,lx,lz,r=0)=>{const[x,z]=W(lx,lz);for(const q of structs)if(inStruct(q,x,z,sdef({t}).bx+.2))return;if(hAt(x,z)<.95)return;addStruct({t,x,z,r})};
  if(p.town){for(let lx=-13.75;lx<14;lx+=2.5)if(Math.abs(lx)>4)F(lx,-21);for(const s of[-1,1])for(const lz of[-19.75,-17.25,-14.75,-9.75,-7.25,-4.75])F(s*15.25,lz,1);
   D('well',-10.5,-17.5,.2);D('towerB',10.2,-16.6);D('barrel',-12.7,-5.5);D('barrel',-11.0,-7.3);D('barrel',11.6,-5.0);D('barrel',5.8,-18.6);D('crate',11.2,-10.6,.3);D('crate',-12.6,-12.2,-.2);D('crate',-6.6,-18.6,.5)}
  else if(p.i%2===0){for(const lx of[1.25,3.75,6.25,8.75])F(lx,-12.5);for(const lz of[-11.25,-8.75])F(10,lz,1);D('barrel',8.0,-10.2);D('crate',5.6,-9.9)}}}
function lkSupplyFence(){SUPS.forEach(s=>{const m=s.i%2?-1:1;for(const dx of[-2.5,0,2.5])lkFence(s.x+dx,s.z-5.4,0);lkFence(s.x-3.9*m,s.z-4.0,Math.PI/2);lkFence(s.x-3.9*m,s.z-1.5,Math.PI/2)})}

/* ---------- 설치형 2·3단계: 작업대, 모닥불, 난로, 표지판, 텃밭, 발전기, 배터리, 스프링클러 (외형만) ----------
   부품(s.lk.parts)과 효과 자리(s.lk.anchors): 모닥불 flame/smoke, 난로 fire(빛)·smoke, 표지판 text, 텃밭 p0~p8(심는 자리), 발전기 led(빛)·exhaust, 배터리 charge(빛), 스프링클러 head(돌리는 부품)·spray */
function lkBuildStage2(){const WD=0xd18a50,WD2=0xa9652f,DKM=0x3f4450,ST=0x8f99a4;
 
 {const p=lkFireParts();
  lkModel('lk_fire',p,{}, {flame:[0,.2,0],smoke:[0,1.5,0]});Object.assign(BUILDS.fire,{g:'lk_fire',s:1,outdoor:1})}
 
 /* 표지판: 각목 기둥에 널 세 장을 못으로 박고 종이를 압정으로 붙였어요 */
 lkModel('lk_sign',[pt(box(.1,1.62,.1),WD2,[0,.81,0]),pt(cone(.09,.09,4),0x8a4e28,[0,1.66,0],[0,Math.PI/4,0]),...[0,1,2].map(i=>pt(box(1.2+[0,.06,-.04][i],.23,.05),[0xd99a55,0xcc8b47,0xe0a662][i],[[0,.02,-.02][i],1.24+i*.245,.075],[0,0,[.012,-.015,.01][i]])),
  ...[-.52,.52].flatMap(x=>[1.24,1.485,1.73].map(y=>pt(new THREE.SphereGeometry(.018,5,4),0x5e3e22,[x,y,.105]))),pt(box(.86,.5,.012),0xf6efdc,[0,1.48,.108],[0,0,-.02]),pt(new THREE.SphereGeometry(.03,6,5),0xcf4a40,[0,1.7,.12])],{},{text:[0,1.48,.12]});
 
 /* 휴대용 발전기: 검은 관 틀 안에 엔진(냉각 핀) + 은색 발전부, 위에 빨간 연료통, 앞에 크림색 조작판, 뒤에 소음기와 배기관 */
 {const FR=0x2a2e35,EN=0x4a505a,FN=0x6a717c,SV=0xb9c1c9,RD=0xcf4a3c,CRM=0xe9e2d0,p=[],X=.62,Z=.36,T=.84;
  for(const sx of[-1,1])for(const sz of[-1,1])p.push(lkRod([sx*X,.08,sz*Z],[sx*X,T,sz*Z],.03,FR,8),pt(new THREE.SphereGeometry(.03,8,6),FR,[sx*X,T,sz*Z]));
  for(const sz of[-1,1])p.push(lkRod([-X,T,sz*Z],[X,T,sz*Z],.03,FR,8),pt(box(1.36,.06,.09),FR,[0,.05,sz*Z]),lkRod([-X,.2,sz*Z],[X,.2,sz*Z],.022,FR,6));for(const sx of[-1,1])p.push(lkRod([sx*X,T,-Z],[sx*X,T,Z],.03,FR,8),lkRod([sx*X,.2,-Z],[sx*X,.2,Z],.022,FR,6));
  p.push(pt(box(.42,.42,.5),EN,[.3,.36,0]));for(let i=0;i<5;i++)p.push(pt(box(.46,.022,.54),FN,[.3,.2+i*.075,0]));
  p.push(pt(cyl(.17,.17,.06,14),FR,[.54,.36,0],[0,0,Math.PI/2]),pt(cyl(.07,.07,.07,10),FN,[.56,.36,0],[0,0,Math.PI/2]),pt(lkRb(.05,.05,.14,.02,.012),RD,[.59,.5,.08]),
   pt(cyl(.2,.2,.44,14),SV,[-.28,.34,0],[0,0,Math.PI/2]),pt(cyl(.215,.215,.05,14),FN,[-.5,.34,0],[0,0,Math.PI/2]),pt(cyl(.215,.215,.05,14),FN,[-.07,.34,0],[0,0,Math.PI/2]),pt(box(.5,.05,.4),EN,[-.28,.11,0]),
   pt(lkRb(1.04,.26,.6,.1,.06),RD,[0,.69,0]),pt(box(1.045,.045,.605),0xf3ead6,[0,.64,0]),pt(cyl(.075,.075,.05,10),FR,[.26,.845,0]),pt(cyl(.06,.06,.02,10),0xf3ead6,[-.22,.83,.1]),pt(box(.045,.006,.01),RD,[-.22,.842,.1],[0,.6,0]),
   pt(box(.4,.3,.04),CRM,[-.3,.38,.34]),pt(lkRb(.1,.1,.02,.03,.008),FR,[-.4,.33,.365]),pt(lkRb(.1,.1,.02,.03,.008),FR,[-.27,.33,.365]),pt(box(.05,.08,.03),RD,[-.15,.42,.365]),pt(box(.3,.02,.01),FN,[-.3,.5,.362]),
   pt(lkRb(.34,.15,.14,.05,.03),0x8f99a4,[.24,.3,-.38]),...[0,1,2,3].map(i=>pt(box(.02,.09,.01),FR,[.13+i*.07,.3,-.455])),lkRod([.38,.3,-.4],[.42,.62,-.44],.03,0x8f99a4,8),pt(cyl(.04,.04,.05,8),FR,[.424,.64,-.442]));
  lkModel('lk_gen',p,{led:{g:[pt(cyl(.03,.03,.02,8),0x7cf08a,[-.42,.45,.365],[Math.PI/2,0,0]),pt(cyl(.03,.03,.02,8),0xffd35c,[-.34,.45,.365],[Math.PI/2,0,0])],pv:[0,0,0],glow:true}},{exhaust:[.43,.72,-.45]});Object.assign(BUILDS.gen,{g:'lk_gen',s:1})}
 /* 배터리: 짙은 남회색 통, 밝은 뚜껑에 노란 마개 여섯 개, 빨강·검정 단자와 집게 전선, 앞에 번개 딱지와 충전 칸, 들 손잡이 */
 
 /* 스프링클러: 낮은 세 발 받침 + 놋쇠 물기둥, 머리(도는 부품)는 몸통·분사 팔·노즐·추, 땅에는 초록 호스 타래 */
 }

/* ---------- 남은 설치물·보급 상자 (외형만, 붙는 자리와 크기는 예전과 같아요) ----------
   보관 상자 mstash, 보급 상자 supcrate(+열린 것), 보급지 등 suplamp, 횃불 torch, 모래주머니 sandbag, 가시 함정 spike, 지뢰 mine,
   탐조등 slbase/slhead(머리 중심 y 2.3, 렌즈 +z), 포탑 tbase/thead/tbrl(머리 중심 y 1.17, 총열 +z), 등대는 매끈하게만 */
function lkSupplyGeo(){const DKM=0x3a3f4f,YL=0xe9c046,S=(k,p,d=50)=>{const g=mg(p);lkSmooth(g,d);g.computeBoundingSphere();GEO[k]=g};
 /* 보급 상자: 각목 뼈대에 널을 댄 나무 궤짝. 가운데 널은 청록 페인트 + 흰 표식, 밧줄 손잡이, 받침목. 열면 뚜껑이 뒤로 젖혀지고 짚과 통조림이 보여요 */
 {const W=[0xd6a868,0xc99a5a,0xdfb478],FRM=0xa87a42,TEAL=0x2f9a93,RP=0xe8dab4,body=()=>{const p=[pt(box(.84,.56,.84),0x4a3a2a,[0,.38,0])];for(const sx of[-1,1])for(const sz of[-1,1])p.push(pt(box(.09,.64,.09),FRM,[sx*.44,.4,sz*.44]));for(const z of[-.3,.3])p.push(pt(box(.94,.07,.12),FRM,[0,.045,z]));
   for(let r=0;r<3;r++){const y=.2+r*.2,c=r===1?TEAL:W[r];for(const sz of[-1,1])p.push(pt(box(.84,.17,.035),c,[0,y,sz*.455]));for(const sx of[-1,1])p.push(pt(box(.035,.17,.84),c,[sx*.455,y,0]))}
   p.push(pt(box(.2,.11,.01),0xf3ead6,[-.16,.4,.476]),pt(box(.07,.07,.012),0xf3ead6,[.12,.4,.476]),pt(box(.07,.07,.012),0xf3ead6,[.24,.4,.476]),...[-1,1].map(sx=>pt(new THREE.TorusGeometry(.1,.022,5,10,Math.PI),RP,[sx*.48,.42,0],[0,Math.PI/2,Math.PI])));return p},
   lid=mg([...[-.3,0,.3].map((x,i)=>pt(box(.29,.05,.98),W[i],[x,0,0])),pt(box(.98,.045,.1),FRM,[0,.045,-.3]),pt(box(.98,.045,.1),FRM,[0,.045,.3])]);
  S('supcrate',[...body(),pt(lid,null,[0,.72,0])],30);S('supcrate_open',[...body(),lkShade(pt(new THREE.SphereGeometry(.36,8,5),0xe6cf8a,[0,.6,0],0,[1.1,.3,1.1]),.8,1.1),pt(cyl(.09,.09,.16,10),0xd8dee5,[.15,.7,.1],[.4,0,.3]),pt(cyl(.09,.09,.16,10),0xcf4a40,[-.16,.7,-.08],[.2,0,-.5]),pt(lid,null,[0,.62,-.66],[-1.25,0,0])],30)}
 S('suplamp',lkLampParts(2.12));
}
function lkBuildStage3(){const DKM=0x3a3f4f,ST=0x8f99a4,YL=0xe9c046,WD=0xd18a50,WD2=0xa9652f,S=(k,p,d=50)=>{const g=mg(p);lkSmooth(g,d);g.computeBoundingSphere();GEO[k]=g};
 /* 보관 상자: 쇠띠를 두른 나무 궤. 널 이음줄, 모서리 쇠붙이, 놋쇠 걸쇠와 자물쇠, 옆에 밧줄 손잡이 */
 {const W1=0xc98a4c,W2=0xb9783e,IR=0x4a4f57,BR=0xd6a84a,p=[pt(box(1.36,.56,.9),W1,[0,.34,0]),pt(box(1.42,.16,.96),W2,[0,.7,0]),pt(box(1.42,.02,.96),0x8a5a2c,[0,.615,0])];
  for(const y of[.25,.43])p.push(pt(box(1.365,.012,.905),0x8a5a2c,[0,y,0]));for(const z of[-.24,.0,.24])p.push(pt(box(1.425,.012,.012),0x8a5a2c,[0,.781,z]));for(const z of[-.36,.36])for(const x of[-.5,.5])p.push(pt(box(.12,.07,.12),W2,[x,.035,z]));
  for(const x of[-.42,.42])p.push(pt(box(.1,.6,.925),IR,[x,.34,0]),pt(box(.1,.18,.985),IR,[x,.7,0]),...[-1,1].flatMap(sz=>[.14,.52,.7].map(y=>pt(new THREE.SphereGeometry(.02,5,4),0x9aa3ad,[x,y,sz*(y>.6?.495:.465)]))));
  for(const sx of[-1,1])for(const sz of[-1,1])p.push(pt(box(.07,.12,.07),IR,[sx*.66,.12,sz*.43]));
  p.push(pt(box(.16,.2,.03),BR,[0,.6,.47]),pt(box(.12,.12,.05),BR,[0,.46,.48]),pt(new THREE.TorusGeometry(.045,.014,5,10,Math.PI),IR,[0,.52,.49]),...[-1,1].map(sx=>pt(new THREE.TorusGeometry(.11,.024,5,10,Math.PI),0xe8dab4,[sx*.69,.4,0],[0,Math.PI/2,Math.PI])));S('mstash',p,30)}
 /* 횃불: 대나무 느낌 막대 + 감은 천 + 물방울 모양 불꽃 */
 
 
 
 /* 지뢰: 둥근 판 + 누름쇠 4개 + 빨간 경고등 + 노란 경고 띠 */
 
 /* 손으로 짠 나무 삼발이: 각목 다리 3개(뒤 하나, 앞 둘) + 가로대 + 꼭대기 밧줄 매듭. 탐조등과 포탑이 같이 써요 */
 const WDa=0xb9783e,WDb=0x9c6230,WDc=0xc98a4c,RP=0xe8dab4,MT=0x3b4048,MT2=0x2a2e35,OLV=0x66803f,YB=0xe2ad36,
  tripod=(H,R,w,brs)=>{const p=[],F=[],T=[];[Math.PI,Math.PI/3,-Math.PI/3].forEach((a,i)=>{F[i]=[Math.sin(a)*R,0,Math.cos(a)*R];T[i]=[Math.sin(a)*.06,H,Math.cos(a)*.06];p.push(lkBeam(F[i],T[i],w,w,[WDa,WDb,WDc][i]),pt(box(w*1.7,.05,w*1.7),MT,[F[i][0],.025,F[i][2]]))});
   for(const t of brs)for(let i=0;i<3;i++)p.push(lkBeam(lkMix(F[i],T[i],t),lkMix(F[(i+1)%3],T[(i+1)%3],t),w*.7,w*.4,WDb));
   for(const y of[H-.1,H-.04])p.push(pt(new THREE.TorusGeometry(.085,.028,5,12),RP,[0,y,0],[Math.PI/2,0,0]));p.push(pt(cyl(.15,.15,.05,10),WDb,[0,H+.03,0]),pt(cyl(.05,.05,.07,8),MT,[0,H+.07,0]));return{p,F,T}};
 /* 탐조등: 높은 삼발이 + 발치의 축전지 상자와 전선, 머리는 노란 작업등(검은 테, 보호 살, 뒤쪽 냉각 핀, 손잡이, U자 받침) */
 
 
 /* 포탑 '보초 허수아비': 나무 삼발이 위에 나무 상자 머리(청록 외눈) + 어깨 가로대(탄통, 붉은 천) + 상자 밑에 매단 소총. 고철과 나무로 손수 만든 느낌.
    머리 중심은 받침 위 y 1.17, 총은 머리 기준 (0,.24,.4), 상태등은 머리 기준 (.14,.66,.02) — 게임 쪽 값 그대로라 상자 뚜껑 위에 불이 얹혀요 */
 {const t=tripod(1.08,.5,.075,[.4]),p=t.p,B=lkMix(t.F[2],t.T[2],.52),bg=[B[0]-.1,B[1],B[2]+.07];
  p.push(pt(lkRb(.24,.28,.13,.05,.03),YB,bg,[0,-.5,0]),pt(lkRb(.25,.11,.14,.04,.02),0xc9952a,[bg[0],bg[1]+.1,bg[2]],[0,-.5,0]),pt(box(.05,.05,.02),MT,[bg[0]-.06,bg[1]+.05,bg[2]+.045],[0,-.5,0]),lkBeam([bg[0]+.02,bg[1]+.14,bg[2]-.02],t.T[2],.03,.012,0x7d5a2c));S('tbase',p)}
 {const p=[pt(box(.08,.36,.08),WDb,[0,.17,-.06]),lkBeam([-.54,.19,-.07],[.54,.24,-.07],.065,.065,WDa),pt(new THREE.TorusGeometry(.07,.024,5,10),RP,[0,.215,-.07],[0,Math.PI/2,0]),
   pt(box(.42,.29,.38),WDc,[0,.485,0]),pt(box(.46,.03,.42),WDb,[0,.645,0]),pt(box(.425,.012,.385),0x8a5a2c,[0,.44,0]),pt(box(.425,.012,.385),0x8a5a2c,[0,.54,0]),...[-1,1].flatMap(sx=>[-1,1].map(sz=>pt(box(.045,.3,.045),WDb,[sx*.2,.485,sz*.18]))),
   pt(box(.3,.22,.02),0x263038,[0,.49,.195]),pt(cyl(.1,.1,.03,14),0x4a525c,[0,.49,.205],[Math.PI/2,0,0]),...[-1,1].flatMap(sx=>[-1,1].map(sy=>pt(new THREE.SphereGeometry(.016,5,4),0x9aa3ad,[sx*.125,.49+sy*.085,.207]))),
   lkRod([-.15,.66,-.12],[-.2,1.14,-.17],.012,MT2,5),pt(new THREE.SphereGeometry(.035,7,5),0xe0483c,[-.2,1.16,-.17]),pt(box(.14,.05,.22),MT,[0,.315,.12]),
   pt(lkRb(.2,.2,.3,.03,.02),OLV,[-.42,.04,-.07]),pt(box(.205,.04,.305),0x55702f,[-.42,.15,-.07]),pt(box(.205,.05,.12),YB,[-.42,.03,-.07]),lkBeam([-.42,.14,-.07],[-.42,.22,-.07],.03,.03,RP),
   ...[0,1,2,3].map(i=>pt(box(.035,.05,.03),0xd6a84a,[-.3+i*.075,.19+Math.sin(i*.9)*.035,.02+i*.06],[0,.6,0])),
   pt(box(.2,.26,.012),0xc8483c,[.45,.07,-.07],[0,0,.1]),pt(box(.2,.05,.014),0xe9ded0,[.447,.02,-.07],[0,0,.1]),pt(new THREE.SphereGeometry(.035,6,5),0xc8483c,[.44,.21,-.07])];S('thead',p)}
 GEO.lk_teye=mg([pt(cyl(.075,.075,.03,14),0x7cf0d8,[0,.49,.218],[Math.PI/2,0,0])]);
 S('tbrl',[pt(box(.1,.13,.36),MT,[0,0,-.12]),pt(box(.085,.09,.26),WDb,[0,-.005,.18]),pt(cyl(.028,.028,.5,8),MT2,[0,.01,.48],[Math.PI/2,0,0]),pt(cyl(.045,.045,.1,8),MT2,[0,.01,.7],[Math.PI/2,0,0]),pt(box(.02,.05,.03),MT2,[0,.06,.6]),
  pt(box(.06,.2,.1),MT,[0,-.14,-.08],[.2,0,0]),pt(box(.07,.1,.22),WDb,[0,-.02,-.4])]);
 /* 수류탄: 둥근 파인애플 수류탄 (던지는 모델과 아이콘 공용) / 고철: 톱니바퀴 + 굽은 철판 + 볼트 */
 S('grenade',[lkShade(pt(new THREE.SphereGeometry(.15,10,8),0x4f6a3a,[0,.02,0],0,[1,1.2,1]),.8,1.1),...[-.06,.06].map(y=>pt(new THREE.TorusGeometry(.148,.014,4,12),0x3d5530,[0,.02+y,0],[Math.PI/2,0,0])),pt(cyl(.06,.07,.08,8),ST,[0,.22,0]),pt(lkRb(.05,.22,.03,.02,.01),ST,[.09,.16,0],[0,0,-.35]),pt(new THREE.TorusGeometry(.055,.012,5,10),YL,[-.1,.26,0])]);
 
 }

function lkBuildGeo(){const _before=Object.assign({},GEO);
 
 Object.assign(DECO.home_A,{g:'lk_cotA_0',s:1});Object.assign(DECO.home_B,{g:'lk_cotB_1',s:1});
 GEO.mtent=lkTent();GEO.can=lkCan();
 lkBuildStage1();if(LK_MOOD){lkBuildTown();lkFenceGeo()}lkBuildStage2();if(LK_MOOD)try{lkBuildStage3()}catch(e){console.error('look: 3단계 모델 실패',e)}try{lkVendGeo()}catch(e){console.error('look: 자판기 모델 실패',e)}
 if(LK_MOOD)for(const k in GEO)if(/^lk_/.test(k)||k==='mtent'||k==='can'||k==='axe_m')lkSmooth(GEO[k],50);
 lkAOnew(_before);
 for(const k in GEO)if(!GEO[k].boundingSphere)GEO[k].computeBoundingSphere()}

/* ---------- 아이콘: 분류별 색 원판 + 크게 삐져나온 물건 + 굵은 외곽선 + 3단 셀 음영 ----------
   분류: build 설치형(산호) / tool 도구(하늘) / food 음식·회복(연두) / gun 무기·탄약(회청) / res 재료(베이지) / rare 고급(보라)
   ICON[아이템 id] 에 들어가요. 설치형 카탈로그(LKB)도 ICON['fence_iron'] 처럼 같은 id로 미리 만들어 둬요. */
const LK_CAT={build:['#f9a08a','#ec735a'],tool:['#b6dbef','#86b9d8'],food:['#b7e6c4','#82cc9c'],gun:['#d3d8e0','#a9b3c0'],res:['#f8ebcd','#e6cf9f'],rare:['#cdb4f0','#a386dc']};
const lkCatOf=id=>{const it=ITEMS[id];if(!it)return'build';const t=it.ty;if(/^gkit_|^att_|^gp_/.test(id))return'gun';if(/^seed_/.test(id))return'food';if(id==='charm'||/^hat_|^shoes_/.test(id)||it.rare)return'rare';   /* 56차: 모자는 보라 원판 · 61차: 신발도 */return t==='kit'?'build':(t==='tool')?'tool':(t==='food'||t==='heal'||t==='fish')?'food':(t==='gun'||t==='throw'||t==='ammo')?'gun':'res'};
const lkRotOf=id=>{const it=ITEMS[id];return /^gkit_/.test(id)?[.42,-.5,0]:/^seed_/.test(id)?[.28,-.42,0]:/^(pick_|dhammer)/.test(id)?[.15,.5,-.7]:/^gp_.barrel$|^att_scope$/.test(id)?[.45,-.45,0]:/^gp_.stock$/.test(id)?[.2,-.3,0]:id==='charm'?[.12,-.35,0]:it.ty==='gun'?[.3,-1.0,.25]:/^c?f_hammer/.test(id)?[.85,-Math.PI/2+.5,0]:/^c?f_/.test(id)?[.32,-Math.PI/2+.32,0]:/^rod([23]|_lucky)?$/.test(id)?[0,-1.57,-.25]:(it.ty==='tool'||id==='grenade')?[.2,.3,-.6]:[.5,-.7,0]};
let LKR=null;
function lkIconKit(){if(LKR)return LKR;const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.outputEncoding=THREE.sRGBEncoding;r.setPixelRatio(1);r.setSize(128,128);
 const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0xb4bccb,1.0));const d=new THREE.DirectionalLight(0xfff6e6,1.0);d.position.set(2,4,3);sc.add(d);
 const gm=new THREE.DataTexture(new Uint8Array([150,215,255]),3,1,THREE.LuminanceFormat);gm.minFilter=gm.magFilter=THREE.NearestFilter;gm.generateMipmaps=false;gm.needsUpdate=true;
 const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})),
  e=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x3b2a1f,transparent:true,opacity:.45})),piv=new THREE.Group();piv.add(m,e);sc.add(piv);
 const cv=document.createElement('canvas');cv.width=cv.height=128;return LKR={r,sc,m,e,piv,cv,cx:cv.getContext('2d'),c:new THREE.OrthographicCamera(-1,1,1,-1,.1,60)}}
/* 1) 한 번 그려서 실루엣 크기를 재고 2) 원판 안에 꼭 들어가게 카메라를 맞춰 다시 그려요 */
function lkIconFrom(g,rot,cat){const L=lkIconKit(),N=128,DR=N*.44,v=new THREE.Vector3(),bx=new THREE.Box3();L.m.geometry=g;g.computeBoundingBox();g.boundingBox.getCenter(v);L.m.position.copy(v).multiplyScalar(-1);L.e.position.copy(L.m.position);
 L.piv.rotation.set(rot[0],rot[1],rot[2]);L.piv.updateMatrixWorld(true);bx.setFromObject(L.m);bx.getSize(v);let rr=Math.max(v.x,v.y)*.5;bx.getCenter(v);let px=v.x,py=v.y;
 const shot=()=>{Object.assign(L.c,{left:-rr,right:rr,top:rr,bottom:-rr});L.c.position.set(px,py,20);L.c.updateProjectionMatrix();L.r.render(L.sc,L.c)};
 L.e.visible=false;shot();L.cx.clearRect(0,0,N,N);L.cx.drawImage(L.r.domElement,0,0);const a=L.cx.getImageData(0,0,N,N).data;let x0=N,x1=0,y0=N,y1=0;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(a[(y*N+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1>=x0){const mx=(x0+x1)/2,my=(y0+y1)/2;let mr=1;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(a[(y*N+x)*4+3]>24){const d=Math.hypot(x-mx,y-my);if(d>mr)mr=d}
  const wp=2*rr/N;px+=(mx-N/2)*wp;py-=(my-N/2)*wp;rr*=mr/(DR-6)}
 const eg=new THREE.EdgesGeometry(g,40);L.e.geometry=eg;L.e.visible=true;shot();eg.dispose();
 const c=document.createElement('canvas');c.width=c.height=N;const k=c.getContext('2d');
 if(LK_ICON_DISC){const cc=LK_CAT[cat]||LK_CAT.res,gr=k.createRadialGradient(N*.42,N*.38,4,N/2,N/2,DR);gr.addColorStop(0,cc[0]);gr.addColorStop(1,cc[1]);k.fillStyle=gr;k.beginPath();k.arc(N/2,N/2,DR,0,Math.PI*2);k.fill()}
 const sl=document.createElement('canvas');sl.width=sl.height=N;const sq=sl.getContext('2d');sq.drawImage(L.r.domElement,0,0);sq.globalCompositeOperation='source-in';sq.fillStyle='#3b2a1f';sq.fillRect(0,0,N,N);
 for(let i=0;i<16;i++)k.drawImage(sl,Math.cos(i*.3927)*3,Math.sin(i*.3927)*3);k.drawImage(L.r.domElement,0,0);return c.toDataURL()}
const lkLazy=(id,f)=>Object.defineProperty(ICON,id,{configurable:true,enumerable:true,get(){let u='';try{u=f()}catch(e){console.error('아이콘 '+id,e)}Object.defineProperty(ICON,id,{configurable:true,enumerable:true,writable:true,value:u});return u}});
function lkIcons(){for(const id in ITEMS){const g=GEO[ITEMS[id].ic];if(g)lkLazy(id,()=>lkIconFrom(g,lkRotOf(id),lkCatOf(id)))}
 lkLazy('coin',()=>lkIconFrom(GEO.coin_stack_small,[.6,-.6,0],'res'));for(const id in BUILDS)if(!(id in ICON)&&GEO[BUILDS[id].g])lkLazy(id,()=>lkIconFrom(GEO[BUILDS[id].g],[.42,-.62,0],'build'))}
function lkIconDone(){if(LKR){LKR.r.dispose();LKR.r.forceContextLoss();LKR=null}}

/* ---------- 분위기 (LK_MOOD) ---------- */
/* 매끈한 음영: 같은 자리의 꼭짓점끼리 노멀을 평균 (각도 deg 이상 꺾인 모서리는 그대로 또렷하게) */
function lkSmooth(g,deg){const P=g.attributes.position,n=P.count;if(!n||n%3)return;const fn=new Float32Array(n*3),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 for(let i=0;i<n;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1).sub(a);c.fromBufferAttribute(P,i+2).sub(a);b.cross(c);b.divideScalar(b.length()||1);for(let k=0;k<3;k++){fn[(i+k)*3]=b.x;fn[(i+k)*3+1]=b.y;fn[(i+k)*3+2]=b.z}}
 const map=new Map(),Q=1e4;for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*Q)+','+Math.round(P.getY(i)*Q)+','+Math.round(P.getZ(i)*Q);let L=map.get(k);if(!L)map.set(k,L=[]);L.push(i)}
 const cs=Math.cos(deg*Math.PI/180),out=new Float32Array(n*3);
 map.forEach(L=>{for(const i of L){let x=0,y=0,z=0;for(const j of L)if(fn[i*3]*fn[j*3]+fn[i*3+1]*fn[j*3+1]+fn[i*3+2]*fn[j*3+2]>=cs){x+=fn[j*3];y+=fn[j*3+1];z+=fn[j*3+2]}const l=Math.hypot(x,y,z)||1;out[i*3]=x/l;out[i*3+1]=y/l;out[i*3+2]=z/l}});
 g.setAttribute('normal',new THREE.BufferAttribute(out,3))}
/* 구운 음영(AO): 모델을 격자로 나눠 '면이 있는 칸'을 표시하고, 꼭짓점마다 바깥쪽 반구의 칸이 얼마나 막혔는지 세어 색을 어둡게 해요.
   틈·맞닿은 곳·땅에 닿는 밑동이 자연스럽게 어두워져서 덩어리가 '도형'이 아니라 물건처럼 보여요. 로딩 때 한 번만 계산 */
const LK_AOD=[[0,1,0],[.89,.45,0],[.28,.45,.85],[-.72,.45,.53],[-.72,.45,-.53],[.28,.45,-.85],[.53,.85,0],[-.53,.85,0],[.6,0,.8],[-.6,0,.8],[.6,0,-.8],[-.6,0,-.8],[1,0,0],[-1,0,0]];
function lkAO(g,str,ng){const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color;if(!P||!N||!C||g.lkAO||g.index)return;g.lkAO=1;str=str||.62;g.computeBoundingBox();
 const b=g.boundingBox,cell=Math.max(.03,Math.max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z)/34),ox=b.min.x-cell*2,oy=b.min.y-cell*2,oz=b.min.z-cell*2,nx=Math.ceil((b.max.x-ox)/cell)+3,ny=Math.ceil((b.max.y-oy)/cell)+3,nz=Math.ceil((b.max.z-oz)/cell)+3;
 if(nx*ny*nz>4e6)return;const occ=new Uint8Array(nx*ny*nz),n=P.count,p=P.array,mark=(x,y,z)=>{occ[((x-ox)/cell|0)+nx*(((y-oy)/cell|0)+ny*((z-oz)/cell|0))]=1};
 for(let i=0;i<n;i+=3){const a=i*3,ax=p[a],ay=p[a+1],az=p[a+2],ux=p[a+3]-ax,uy=p[a+4]-ay,uz=p[a+5]-az,vx=p[a+6]-ax,vy=p[a+7]-ay,vz=p[a+8]-az,m=Math.min(40,Math.ceil(Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz))/cell*1.5)+1);
  for(let u=0;u<=m;u++)for(let v=0;v<=m-u;v++)mark(ax+(ux*u+vx*v)/m,ay+(uy*u+vy*v)/m,az+(uz*u+vz*v)/m)}
 const nr=N.array,c=C.array,grd=!ng&&b.min.y<.2;
 for(let i=0;i<n;i++){const X=p[i*3],Y=p[i*3+1],Z=p[i*3+2],nX=nr[i*3],nY=nr[i*3+1],nZ=nr[i*3+2],bx=X+nX*cell*1.6,by=Y+nY*cell*1.6,bz=Z+nZ*cell*1.6;let hit=0,tot=0;
  for(const d of LK_AOD){let dx=d[0],dy=d[1],dz=d[2];const dn=dx*nX+dy*nY+dz*nZ;if(dn<.2){if(dn>-.2)continue;dx=-dx;dy=-dy;dz=-dz}
   for(const r of[1.5,4,8]){const x=bx+dx*cell*r,y=by+dy*cell*r,z=bz+dz*cell*r,w=r<2?1:r<5?.8:.6;tot+=w;if(grd&&y<0){hit+=w*.9;continue}
    const ix=(x-ox)/cell|0,iy=(y-oy)/cell|0,iz=(z-oz)/cell|0;if(ix>=0&&iy>=0&&iz>=0&&ix<nx&&iy<ny&&iz<nz&&occ[ix+nx*(iy+ny*iz)])hit+=w}}
  const k=1-str*Math.min(1,tot?hit/tot*2.2:0);c[i*3]*=k;c[i*3+1]*=k*(1-.04*(1-k));c[i*3+2]*=k+(1-k)*.12}
 C.needsUpdate=true}
const LK_NOAO=/glow|teye|_fire$|_led$|_charge$|_flame/;
function lkAOnew(before){if(!LK_MOOD)return;for(const k in GEO)if(GEO[k]!==before[k]&&!LK_NOAO.test(k))try{lkAO(GEO[k])}catch(e){}}
/* 땅: 진하고 선명한 잔디 + 짧은 연두색 붓자국, 얼룩무늬는 약하게, 모래·흙은 따뜻한 노란빛 */
/* 땅 셰이더는 nature.js가 맡아요 */
/* ---------- 자연: 롱빈터풍 나무·바위·덤불 (LK_MOOD) ----------
   기존 GEO 키를 그대로 덮어써서 배치·충돌·채집은 하나도 안 바뀌어요. 크기도 예전 모델과 비슷하게 맞췄어요(높이 약 1.1, 월드에서 ×3.4~5.2). */
function lkShade(g,lo,hi){g.computeBoundingBox();const b=g.boundingBox,P=g.attributes.position,c=g.attributes.color.array,h=(b.max.y-b.min.y)||1;for(let i=0;i<P.count;i++){const k=lo+(hi-lo)*(P.getY(i)-b.min.y)/h;c[i*3]*=k;c[i*3+1]*=k;c[i*3+2]*=k}return g}
/* 우산처럼 처진 침엽수 층: 꼭대기 → 볼록한 중간 고리 → 들쭉날쭉한 치맛단 */
function lkBoulder(r,c,s,pos,sy=.72){const g=new THREE.IcosahedronGeometry(r,r<.13?0:1),P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i)/r,y=P.getY(i)/r,z=P.getZ(i)/r;const f=1+.17*Math.sin(x*3.1+s)+.13*Math.sin(y*4.3+s*2.1)+.12*Math.sin(z*3.7+s*3.3);y=Math.max(y*f*sy,-.3);P.setXYZ(i,x*f*r,(y+.3)*r,z*f*r)}
 return lkShade(pt(g,c,pos,[0,s,0]),.8,1.08)}
const lkBlob=(r,c,pos,sy=.82)=>lkShade(pt(new THREE.SphereGeometry(r,7,4),c,pos,[0,pos[0]*9,0],[1,sy,1]),.76,1.1);
function lkDT(k,g){lkSmooth(g,60);DT[k]={p:g.attributes.position.array,c:g.attributes.color.array,n:g.attributes.normal.array,cnt:g.attributes.position.count}}
function lkNature(){const S=(k,p,deg=55)=>{const g=mg(p);lkSmooth(g,deg);g.computeBoundingSphere();GEO[k]=g};
 S('bush',[lkBlob(.62,0x3a9552,[-.32,.42,0]),lkBlob(.6,0x44a25c,[.34,.42,.1]),lkBlob(.66,0x3f9a55,[0,.66,-.1])]);
 lkDT('shrub',mg([lkBlob(.34,0x3f9a55,[0,.22,0],.78),lkBlob(.25,0x4aa85e,[.3,.17,.1],.78),lkBlob(.2,0x55b266,[-.2,.26,-.08],.8)]));
}

/* 빛: 낮에는 햇빛을 따뜻한 크림색, 그늘(하늘빛)을 보랏빛 남색으로. 밤과 텐트 안은 그대로 */
const LKC1=new THREE.Color(),LKC2=new THREE.Color();
function lkMood(){if(!LK_MOOD||(typeof INT!=='undefined'&&INT.on))return;const nt=dark(),day=1-nt;
 if(day>0){hemi.color.lerp(LKC1.setRGB(.6,.62,1.0),.8*day);hemi.groundColor.lerp(LKC2.setRGB(.52,.42,.76),.8*day);sun.color.lerp(LKC1.setRGB(1.0,.87,.68),.7*day);sun.intensity*=1+.14*day;scene.fog.near*=1+.35*day;scene.fog.far*=1+.3*day}
 /* 밤: 깜깜한 대신 보랏빛 남색으로 은은하게 보이게 */
 if(nt>0){hemi.color.lerp(LKC1.setRGB(.6,.52,1.0),.75*nt);hemi.groundColor.lerp(LKC2.setRGB(.36,.28,.66),.75*nt);hemi.intensity*=1+.7*nt;sun.color.lerp(LKC1.setRGB(.66,.62,1.0),.6*nt);
  if(!WX.b){scene.background.lerp(LKC1.setRGB(.035,.03,.12),.6*nt);scene.fog.color.copy(scene.background)}}}

/* ---------- 다듬기(기획자 요청: 도형 티 나는 것들) ----------
   모닥불: 둥근 돌 고리 + 숯 바닥 + 기대 세운 장작(티피) / 불꽃: 물방울 모양 혀 여러 개가 따로 일렁이고, 앞쪽에 밝은 속불, 위로 불티
   가로등(항구 plamp, 보급지 suplamp): 콘크리트 받침 + 가늘어지는 기둥 + 팔 + 둥근 갓과 따뜻한 유리. 불빛 자리(H)는 예전과 같아요 */
function lkFireParts(){const p=[],up=new THREE.Vector3(0,1,0),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3();
 for(let a=0;a<10;a++){const an=a/10*Math.PI*2+.15;p.push(lkBoulder(a%3?.19:.22,a%2?0xdedbd6:0xcbc6bf,a,[Math.cos(an)*.72,-.02,Math.sin(an)*.72]))}
 p.push(pt(cyl(.5,.55,.06,16),0x3a2a22,[0,.03,0]));
 for(let i=0;i<5;i++){const an=i/5*Math.PI*2+.4,bx=Math.cos(an)*.38,bz=Math.sin(an)*.38;v.set(-bx*.85,.74,-bz*.85);const len=v.length();q.setFromUnitVectors(up,v.normalize());e.setFromQuaternion(q);
  p.push(pt(cyl(.06,.078,len,7),i%2?0x9a5a30:0x86502a,[bx+v.x*len/2,.05+v.y*len/2,bz+v.z*len/2],[e.x,e.y,e.z]),pt(cyl(.07,.07,.025,7),0xd9a86a,[bx-v.x*.01,.05-v.y*.01,bz-v.z*.01],[e.x,e.y,e.z]))}
 return p}
const LK_TONGUE=new THREE.LatheGeometry([[0,0],[.42,.06],[.55,.22],[.5,.42],[.36,.62],[.2,.8],[.08,.94],[0,1.02]].map(a=>new THREE.Vector2(a[0],a[1])),10);
function lkFlames(g,y,s){s*=1.15;const G=new THREE.Group();G.position.y=y;g.add(G);const T=[];
 const bed=new THREE.Mesh(new THREE.CircleGeometry(.4*s,16),new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,.42,.08)}));bed.rotation.x=-Math.PI/2;bed.position.y=.075;G.add(bed);
 const add=(m,sc,h,x,z,lx,lz,ph)=>{const pv=new THREE.Group();pv.position.set(x,.08,z);const me=new THREE.Mesh(LK_TONGUE,flameMat[m]);pv.add(me);pv.rotation.set(lx,0,lz);G.add(pv);T.push({pv,me,sc,h,lx,lz,ph})};
 add(0,.34*s,.95*s,0,0,0,0,0);add(0,.22*s,.62*s,.19*s,.05*s,.1,-.34,1.7);add(0,.21*s,.56*s,-.18*s,.06*s,.12,.36,3.1);add(0,.19*s,.5*s,.02*s,-.17*s,-.32,0,4.4);
 add(1,.24*s,.7*s,0,.07*s,.06,0,2.2);add(2,.13*s,.42*s,0,.15*s,.12,0,5.3);
 const sm=new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.1,.6)}),sg=new THREE.SphereGeometry(.032*s,6,4),SP=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(sg,sm);G.add(m);SP.push({m,o:i/4,a:i*2.1})}
 const gl=glow(0xff7a2a,5*s,.26);gl.material.depthTest=false;gl.position.y=y+.9*s;g.add(gl);
 T[0].me.onBeforeRender=()=>{const t=gt;for(const q of T){const f=1+Math.sin(t*(8+q.ph)+q.ph*3)*.12+Math.sin(t*(13.7+q.ph*.7)+q.ph)*.06,w=q.sc*(1.05-.05*f);q.me.scale.set(w,q.h*f,w);q.pv.rotation.x=q.lx+Math.sin(t*3.1+q.ph)*.07;q.pv.rotation.z=q.lz+Math.sin(t*2.6+q.ph*1.3)*.08}
  for(const p of SP){const u=(t*.7+p.o)%1;p.m.position.set(Math.sin(p.a+t*1.3)*.2*s*u,.45*s+u*1.7*s,Math.cos(p.a+t)*.14*s*u);p.m.scale.setScalar(Math.max(.01,1-u))}};
 return []}   /* 예전 일렁임 루프(s.fl)는 쓰지 않고 스스로 움직여요 */
if(LK_MOOD)flames=lkFlames;
function lkLampParts(H){const DK=0x39425a,DK2=0x2c3346,CR=0xf1ece2,GLs=0xffe2a0,top=H+.32,z=.49,p=[pt(cyl(.2,.25,.16,12),0xc9c4bd,[0,.08,0]),pt(cyl(.13,.16,.1,12),DK2,[0,.21,0]),pt(cyl(.045,.07,top-.2,10),DK,[0,.2+(top-.2)/2,0]),pt(new THREE.SphereGeometry(.07,10,8),DK,[0,top,0])];
 p.push(pt(cyl(.034,.034,.5,8),DK,[0,top+.03,z/2],[Math.PI/2-.12,0,0]),pt(cyl(.022,.022,.12,6),DK,[0,top-.02,z]));
 p.push(pt(new THREE.SphereGeometry(.21,16,8,0,Math.PI*2,0,Math.PI/2),DK,[0,H+.1,z],0,[1,.72,1]),pt(new THREE.TorusGeometry(.205,.026,6,18),CR,[0,H+.1,z],[Math.PI/2,0,0]),pt(new THREE.SphereGeometry(.15,14,8),GLs,[0,H+.05,z],0,[1,.55,1]));
 return p}
/* ---------- 연결: 기존 함수 감싸기 ---------- */
/* makeIcons는 ui.js(이 파일 뒤)에 있어서, boot()가 buildProc을 부를 때(ui.js가 다 읽힌 뒤) 감싸요 */
{const _bp=buildProc;buildProc=function(){_bp();try{lkBuildGeo()}catch(e){console.error('look: 모델 만들기 실패',e)}
}}
{const _ue=updEnv;updEnv=function(dt,px,pz){_ue(dt,px,pz);try{lkMood()}catch(e){}}}
if(LK_MOOD){const _bpo=buildPorts;buildPorts=function(){_bpo();try{for(const b of PBOATS)if(b.m.geometry===GEO.fboat)b.m.add(mesh(GEO.lk_fboat_glow,LKGLOW,false));lkSupplyFence();lkCenter()}catch(e){console.error('look: 철조망 실패',e)}}}
if(LK_MOOD){pierGeo=lkPier;quayGeo=lkQuay;const _pg=buildPortGeo;buildPortGeo=function(){_pg();try{const b0=Object.assign({},GEO);lkPortGeo();lkAOnew(b0)}catch(e){console.error('look: 항구 모델 실패',e)}}}
{const _bd=buildDressGeo;buildDressGeo=function(){_bd();if(LK_MOOD)try{const b0=Object.assign({},GEO);lkNature();lkSupplyGeo();lkAOnew(b0)}catch(e){console.error('look: 자연 모델 실패',e)}}}
{const _ir=initRenderer;initRenderer=function(){_ir();if(LK_MOOD)R.toneMappingExposure=1.06}}
{const _as=addStruct;addStruct=function(s){const r=_as(s);try{lkHouseVar(r);lkAttach(r);if(r&&r.head&&sdef(r).tur&&GEO.lk_teye)r.head.add(mesh(GEO.lk_teye,LKGLOW,false))}catch(e){console.error('look: 구조물 부품 실패',e)}return r}}
/* 문 부품 움직이기: 나(또는 멀티의 다른 플레이어)가 문 1.9m 안에 오면 앞쪽(+z)으로 열리고, 멀어지면 닫혀요.
   문은 원래 플레이어가 지나갈 수 있어서(blocked) 모양만 맞춰 줘요. 적은 문을 못 지나가니 열리지 않아요 */
function lkGates(dt){const ps=[P];if(typeof NET!=='undefined'&&NET.on)NET.players.forEach(p=>{if(p.hp>0)ps.push(p)});const k=Math.min(1,dt*8);
 for(const s of structs){const d=s.lk&&s.lk.parts.door;if(!d||Math.abs(s.x-P.x)>45||Math.abs(s.z-P.z)>45)continue;const t=ps.some(p=>Math.abs(p.x-s.x)<1.9&&Math.abs(p.z-s.z)<1.9)?-1.5:0;if(Math.abs(t-d.rotation.y)>.002)d.rotation.y+=(t-d.rotation.y)*k}}
{const _ud=updDress;updDress=function(dt,px,pz){_ud(dt,px,pz);try{lkGates(dt)}catch(e){}}}

/* ---------- 식물 12종: 도감 그림 + 땅에 자라는 모습 (18차 디자인, 기획자 요청) ----------
   기획자가 보여준 참고(롱빈터 꽃·덤불): 말랑한 점토 같은 둥근 잎, 또렷한 꽃잎, 2~3가지 색. 단순하게, 하지만 대충 말고.
   만드는 GEO (id = potato grape strawberry avocado wheat poppy flower_blue flower_yellow flower_black mush_poison mush_censer mush):
   - GEO['pi_'+id]  도감·가방 그림용 모델(부팅 때 ITEMS[id].ic 가 비어 있으면 넣어요 → 아이콘이 알아서 그려져요)
   - GEO['pw_'+id]  땅에 자라는 모습(따기 전). 바닥 y=0, 정면 +z, 크기 1배
   - GEO['pw_'+id+'_e']  딴 뒤 모습(감자·포도·딸기·아보카도만: 열매 없이 잎만)
   규칙 담당이 다른 id를 쓰면 이름(n)에 든 말('감자'·'파란 … 꽃' 등)로 찾아서 그 id 이름으로도 같은 GEO를 걸어 둬요(lkFloraIc). */
function lkFloraGeo(){
 const S_=(r,c,p,s,rot,w=7,h=5)=>pt(new THREE.SphereGeometry(r,w,h),c,p,rot,s),
  G1=0x3f9a4f,G2=0x4fae5a,G3=0x358a46,G4=0x2f7a3e,SOIL=0x7a5236,SOIL2=0x5e3d27,
  fin=(p,deg=62)=>{const g=mg(p);lkSmooth(g,deg);g.computeBoundingSphere();return g},
  /* 잎: 밑동 b 에서 방향(yaw: y축, pitch: 위로 드는 각)으로 뻗는 둥근 타원. cup>0 이면 끝이 살짝 들려요 */
  leaf=(b,len,wid,c,yaw,pitch,th=.035)=>{const g=new THREE.SphereGeometry(1,7,4);g.scale(wid/2,th,len/2);g.translate(0,0,len/2);g.rotateX(-pitch);g.rotateY(yaw);return pt(g,c,b)},
  rod=(a,b,r,c,n=5)=>lkRod(a,b,r,c,n),
  lathe=(prof,c,pos,rot,scl,seg=12,ps=0,pl=Math.PI*2)=>pt(new THREE.LatheGeometry(prof.map(q=>new THREE.Vector2(q[0],q[1])),seg,ps,pl),c,pos,rot,scl),
  ring=(n,f)=>{const o=[];for(let i=0;i<n;i++)o.push(...[].concat(f(i,i/n*Math.PI*2)));return o},
  H=(i,k)=>hash(i,k,77);
 /* 작은 꽃(감자·딸기 꽃): 흰 꽃잎 5 + 노란 가운데 */
 const tiny=(p,r,cp,cc,tilt=0)=>[...ring(5,(i,a)=>S_(r*.55,cp,[p[0]+Math.cos(a)*r*.6,p[1],p[2]+Math.sin(a)*r*.6],[1,.32,.75],[0,-a,0],6,4)),S_(r*.32,cc,[p[0],p[1]+r*.12,p[2]],[1,.7,1],0,6,4)];
 /* ① 감자: 흙 둔덕 + 덩굴 잎 + 흰 꽃, 둔덕 가장자리로 감자 둘이 빼꼼 */
 
 /* ② 포도: 나무 말뚝 + 가로대, 감긴 덩굴, 세 갈래 큰 잎, 늘어진 보라 송이 */
 
 /* ③ 딸기: 짚 깔개 위 낮은 포기, 세 장 잎, 흰 꽃, 바닥 쪽으로 늘어진 빨간 딸기(하나는 덜 익음) */
 
 /* ④ 아보카도: 작은 나무(살짝 휜 줄기, 짙은 잎 덩이 + 삐죽 나온 긴 잎), 가지 밑에 매달린 배 모양 열매 */
 
 /* ⑤ 밀: 금빛 줄기 아홉 + 낟알 이삭 + 까끄라기, 아래쪽 가는 잎 */
 
 /* 꽃 머리들 */
 const poppyHead=(p,s,yaw,tilt)=>{const o=[],q=new THREE.Euler(tilt,yaw,0,'YXZ');for(let k=0;k<4;k++){const a=k*Math.PI/2+.4;const g=new THREE.SphereGeometry(1,8,5,0,Math.PI*2,0,Math.PI*.55);g.scale(.085*s,.06*s,.07*s);g.rotateX(-1.15);g.translate(0,.01*s,.06*s);g.rotateY(a);g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(q));o.push(pt(g,k%2?0xe2402f:0xd5372a,p))}
   const c=new THREE.Vector3(0,.035*s,0).applyEuler(q);o.push(S_(.032*s,0x2a2a33,[p[0]+c.x,p[1]+c.y,p[2]+c.z],[1,.8,1]),S_(.018*s,0x5a6a3a,[p[0]+c.x*1.25,p[1]+c.y*1.25,p[2]+c.z*1.25],[1,.6,1]));
   for(let k=0;k<6;k++){const a=k*1.047,v=new THREE.Vector3(Math.cos(a)*.04*s,.03*s,Math.sin(a)*.04*s).applyEuler(q);o.push(S_(.009*s,0x1f1f26,[p[0]+v.x,p[1]+v.y,p[2]+v.z],0,0,4,3))}return o},
  cornHead=(p,s,yaw,tilt)=>{const o=[],q=new THREE.Euler(tilt,yaw,0,'YXZ');for(let k=0;k<9;k++){const a=k/9*Math.PI*2;const g=new THREE.ConeGeometry(.034*s,.1*s,6,1,false);g.rotateX(Math.PI);g.translate(0,.05*s,0);g.rotateZ(-1.25);g.rotateY(a);g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(q));o.push(pt(g,k%2?0x3f6fe0:0x5a86f0,p))}
   for(let k=0;k<9;k++){const a=k/9*Math.PI*2+.35;const g=new THREE.ConeGeometry(.024*s,.07*s,5,1,false);g.rotateX(Math.PI);g.translate(0,.035*s,0);g.rotateZ(-.8);g.rotateY(a);g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(q));o.push(pt(g,0x2f58c8,p))}
   const c=new THREE.Vector3(0,.02*s,0).applyEuler(q);o.push(S_(.034*s,0x35307a,[p[0]+c.x,p[1]+c.y,p[2]+c.z],[1,.6,1],0,8,5),S_(.034*s,0x5a8a4a,[p[0]-c.x*2,p[1]-c.y*2,p[2]-c.z*2],[1,1.2,1],0,7,5));
   for(let k=0;k<5;k++){const a=k*1.257,v=new THREE.Vector3(Math.cos(a)*.016*s,.04*s,Math.sin(a)*.016*s).applyEuler(q);o.push(S_(.008*s,0xb7c8ff,[p[0]+v.x,p[1]+v.y,p[2]+v.z],0,0,4,3))}return o},
  yelHead=(p,s,yaw,tilt)=>{const o=[],q=new THREE.Euler(tilt,yaw,0,'YXZ');for(let k=0;k<6;k++){const a=k/6*Math.PI*2;const g=new THREE.SphereGeometry(1,8,6);g.scale(.045*s,.014*s,.085*s);g.translate(0,0,.07*s);g.rotateX(-.25);g.rotateY(a);g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(q));o.push(pt(g,k%2?0xf5c63a:0xf7d14e,p))}
   const cup=new THREE.LatheGeometry([[0,0],[.035,0],[.04,.03],[.05,.065],[.046,.07],[.032,.04],[0,.035]].map(v=>new THREE.Vector2(v[0]*s,v[1]*s)),12);cup.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(q));o.push(pt(cup,0xf29a24,p));return o},
  tulHead=(p,s,yaw)=>{const pr=[[0,0],[.028,.004],[.055,.026],[.071,.062],[.074,.104],[.066,.142],[.058,.16]].map(v=>new THREE.Vector2(v[0]*s,v[1]*s)),cup=new THREE.LatheGeometry(pr,12);
   const o=[pt(cup,0x2c2138,p),S_(.05*s,0x1c1424,[p[0],p[1]+.13*s,p[2]],[1,.25,1],0,8,4)];
   for(let k=0;k<6;k++){const a=k/6*Math.PI*2+yaw,r=(k%2?.05:.062)*s,h=(k%2?.15:.165)*s;const g=new THREE.SphereGeometry(1,6,5);g.scale(.032*s,.05*s,.014*s);g.rotateX(k%2?.12:.22);g.rotateY(-a+Math.PI/2);o.push(pt(g,k%2?0x3a2b4c:0x46345c,[p[0]+Math.cos(a)*r,p[1]+h,p[2]+Math.sin(a)*r]))}
   return o};
 const stemTo=(a,b,c=0x5a9a4a,r=.009)=>{const m=[a[0]*.6+b[0]*.4+(b[0]-a[0])*.1,(a[1]+b[1])*.55,a[2]*.6+b[2]*.4];return [rod(a,m,r,c,4),rod(m,b,r*.9,c,4)]};
 /* ⑥ 양귀비 */
 
 /* ⑦ 파란 꽃(수레국화) */
 
 /* ⑧ 노란 꽃(참고 그림처럼: 둥근 잎 로제트 + 별 꽃잎 + 주황 나팔) */
 
 /* ⑨ 검은 꽃(검은 튤립) */
 
 /* 버섯 */
 const cap=(p,r,h,c,c2,spots)=>{const g=new THREE.SphereGeometry(r,12,7,0,Math.PI*2,0,Math.PI/2);g.scale(1,h/r,1);const o=[pt(g,c,p),pt(new THREE.CircleGeometry(r*.98,12),c2,[p[0],p[1]+.002,p[2]],[Math.PI/2,0,0])];
   if(spots)for(let k=0;k<spots;k++){const a=k*2.39,t=.25+((k*.61)%1)*.55,v=new THREE.Vector3(Math.cos(a)*Math.sin(t*1.5)*r,Math.cos(t*1.5)*h,Math.sin(a)*Math.sin(t*1.5)*r);o.push(S_(r*.13*(k%3?1:1.3),0xf7f2e8,[p[0]+v.x*1.01,p[1]+v.y*1.01,p[2]+v.z*1.01],[1,.45,1],[Math.atan2(v.z,v.y)*0,0,0],7,4))}return o},
  stalk=(p,h,r,c)=>lathe([[0,0],[r*1.35,0],[r*1.4,h*.12],[r,h*.3],[r*.9,h*.8],[r*.95,h],[0,h]],c,p,0,0,10);
 /* ⑩ 독버섯(빨간 갓 흰 점) */
 
 /* ⑪ 향로버섯: 받침 줄기 + 위로 벌어진 그릇 갓(청동빛, 가장자리 물결, 둘레에 구멍 줄), 그릇 안은 연한 빛 포자 + 위로 피어오르는 포자 연기 */
 
 /* ⑫ 버섯(갈색 갓 셋, 떨어진 잔가지) */
 
 /* 캐릭터 옆에 두고 본 크기 맞춤(꽃·버섯은 무릎 높이쯤까지 키워 멀리서도 보이게) */
 for(const [id,k] of [['potato',1.25],['grape',1.1],['strawberry',1.35],['wheat',1.2],['poppy',1.35],['flower_blue',1.5],['flower_yellow',1.35],['flower_black',1.4],['mush_poison',1.5],['mush_censer',1.45],['mush',1.5]])
  for(const sf of['','_e'])if(GEO['pw_'+id+sf]){GEO['pw_'+id+sf].scale(k,k,k);GEO['pw_'+id+sf].computeBoundingSphere()}
}
/* 규칙 담당의 아이템과 이어 붙이기: 같은 id면 그대로, 다르면 이름으로 찾아 그 id로도 GEO를 걸고, ic 가 비어 있으면 넣어요 */
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg();const b0=Object.assign({},GEO);try{lkFloraGeo()}catch(e){console.error('look: 식물 모델 실패',e)}try{lkAOnew(b0)}catch(e){}}}

/* ---------- 새 아이템 15종 모양 (20차 디자인, 기획자 요청 11-18) ----------
   기획자 피드백 세 번째 버전: 롱빈터 사진처럼 매끈하고 둥글둥글한 장난감 디오라마(첫 소파 기준). 색은 2~3가지 + 크림, 밝고 따뜻하게.
   GEO 이름 = 'lk_'+id. 아이템: chainsaw crossbow arrow fuel / 설치형: sign(이미 있는 lk_sign) fireplace lamp(이미 있는 항구 가로등 모양) fence_garden
   seat_bench chair oven_garden table_round vase sofa boat2. 설치형은 바닥 y=0·정면 +z(벽에 붙는 것은 뒤가 −z). 캐릭터 키 약 2.3 기준.
   움직이는 조각·효과 자리(lkModel): fireplace·oven_garden 조각 fire(빛) + 기준점 smoke / chainsaw 조각 chain(체인 돌리기) / crossbow 기준점 bolt(화살 나가는 곳)
   boat2 조각 motor(모터 흔들기, 회전축 = 뒤판) + 기준점 seat1·seat2(앉는 자리)·wake(물보라) — 보트는 물 높이 y=0, 바닥 y=−0.22. */
const LK_PROPS=[['chainsaw',n=>/전기\s*톱|체인\s*톱/.test(n),'ITEMS'],['crossbow',n=>/석궁/.test(n),'ITEMS'],['arrow',n=>/화살/.test(n),'ITEMS'],['fuel',n=>/연료|기름통/.test(n),'ITEMS'],
 ['sign',n=>/표지판|팻말/.test(n),'BUILDS'],['fireplace',n=>/벽난로/.test(n),'BUILDS'],['lamp',n=>/가로등/.test(n),'BUILDS'],['fence_garden',n=>/정원\s*울타리/.test(n),'BUILDS'],
 ['seat_bench',n=>/벤치/.test(n),'BUILDS'],['chair',n=>/의자/.test(n)&&!/벤치/.test(n),'BUILDS'],['oven_garden',n=>/화덕/.test(n),'BUILDS'],['table_round',n=>/테이블|탁자/.test(n),'BUILDS'],
 ['vase',n=>/꽃병/.test(n),'BUILDS'],['sofa',n=>/소파/.test(n),'BUILDS'],['boat2',n=>/보트|2인승/.test(n),'BUILDS']];
function lkProps20(){
 /* 기획자 피드백 순서: ① 첫 버전 '너무 현실적'(가는 막대·못·박음질) → ② 두 번째 '단순한데 너무 투박'(각진 두꺼운 판).
    지금(③) = 롱빈터 사진처럼 '매끈하고 둥글둥글한 장난감 디오라마': 기획자가 낫다고 한 첫 소파처럼 모서리를 부드럽게 굴린 상자(lkRb)와
    매끈한 원기둥·돌림체, 적당히 가는 비율, 읽히는 만큼의 작은 디테일(널 사이 틈, 둥근 기둥 머리, 꽃), 밝고 따뜻한 색. */
 const R_=(w,h,d,c,p,r,cr=.035,bv=.02)=>pt(lkRb(w,h,d,cr,bv),c,p,r),C=(a,b,h,c,p,r,n=12)=>pt(cyl(a,b,h,n),c,p,r),S_=(r,c,p,s,rot,w=12,h=8)=>pt(new THREE.SphereGeometry(r,w,h),c,p,rot,s),
  beam=(a,b,w,d,c)=>{const q=lkAim(a,b);return pt(lkRb(w,q.L,d,Math.min(w,d)*.4,Math.min(w,d)*.22),c,q.pos,q.rot)},rod=(a,b,r,c,n=8)=>lkRod(a,b,r,c,n),
  lathe=(prof,c,p,seg=14)=>pt(new THREE.LatheGeometry(prof.map(q=>new THREE.Vector2(q[0],q[1])),seg),c,p),
  fin=(p,deg=60)=>{const g=mg(p);lkSmooth(g,deg);g.computeBoundingSphere();return g},
  WD=0xd6965a,WD2=0xb57a45,WD3=0x8f5d36,WDL=0xe8b47a,IR=0x3d4456,ST=0xd0d6dd,CR=0xf7f0e3,RD=0xe0533f,TL=0x3aa6b0;
 /* ① 전기톱: 둥근 주황 몸통 + 검은 손잡이 + 끝이 둥근 은빛 날(짙은 체인 테두리 = 조각 chain) */
 
 /* ② 석궁: 매끈한 나무 몸통 + 검은 활대 + 크림 시위 + 화살 */
 {const p=[R_(.08,.09,.7,WD2,[0,0,0],0,.035,.025),R_(.09,.17,.2,WD,[0,-.06,-.36],[.22,0,0],.05,.03),beam([0,.03,.3],[-.42,.02,.18],.05,.045,IR),beam([0,.03,.3],[.42,.02,.18],.05,.045,IR),
   rod([-.42,.04,.18],[0,.07,-.1],.01,CR,5),rod([.42,.04,.18],[0,.07,-.1],.01,CR,5),rod([0,.075,-.08],[0,.075,.34],.012,0xc0925a,6),pt(cone(.026,.06,8),ST,[0,.075,.38],[Math.PI/2,0,0]),R_(.01,.045,.07,RD,[0,.095,-.05],0,.006,.004)];
  lkModel('lk_crossbow',p,{},{bolt:[0,.075,.4]});
  {const ri=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.3,-1.0,.25)),rd=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(1.05,-.55,0));GEO.lk_crossbow_i=GEO.lk_crossbow.clone().applyMatrix4(ri.clone().invert().multiply(rd));GEO.lk_crossbow_i.computeBoundingSphere()}}
 /* ③ 화살: 화살 세 발 + 빨강·크림 깃 + 가죽 띠 */
 {const p=[];for(let i=0;i<3;i++){const x=(i-1)*.055,y=(i===1?.035:0);p.push(rod([x,y,-.22],[x,y,.22],.013,0xc0925a,6),pt(cone(.028,.07,8),ST,[x,y,.255],[Math.PI/2,0,0]),R_(.01,.06,.09,i===1?CR:RD,[x,y+.028,-.18],0,.02,.004))}
  p.push(R_(.2,.07,.06,0x8a5a3c,[0,.017,.02],0,.03,.02));GEO.lk_arrow=fin(p)}
 /* ④ 연료: 둥근 빨간 기름통 + 손잡이 + 노란 뚜껑 + 옆 X */
 {const RD2=0xc23c30,p=[R_(.36,.44,.18,RD,[0,.22,0],0,.07,.04),R_(.22,.06,.06,RD2,[-.04,.49,0],0,.03,.02),C(.045,.05,.06,0xf6d24a,[.12,.47,0],0,12),
   beam([-.1,.12,.09],[.1,.32,.09],.04,.016,RD2),beam([.1,.12,.09],[-.1,.32,.09],.04,.016,RD2)];GEO.lk_fuel=fin(p)}
 /* ⑤ 벽난로(기획자가 고른 C): 회색 돌 몸체 앞에 벽돌을 엇갈려 쌓고, 돌 아치 불구멍 + 나무 선반(촛불·액자·화분) + 벽돌 굴뚝, 옆에 장작 상자. 불 = 조각 fire */
 
 /* ⑥ 가로등: 항구에 이미 있는 가로등 모양 그대로 */
 if(typeof lkLampParts==='function')GEO.lk_lamp=fin(lkLampParts(2.72),50);
 /* ⑦ 정원 울타리(롱빈터 크림색 울타리처럼): 촘촘한 크림 널 + 평평한 머리 + 작은 네모 갓 기둥 (길이 2, 높이 0.78) */
 
 /* ⑧ 벤치의자: 사이가 뜬 널 셋(앉는 판) + 등받이 널 둘 + 둥근 짙은 다리·팔걸이 */
 
 /* ⑨ 일반의자: 살짝 가늘어지는 다리 + 둥근 앉는 판 + 폭신한 방석 + 등판 둘 */
 
 /* ⑩ 정원화덕: 벽돌색 받침 + 매끈한 흙 돔(둥근 돌 아치 입구, 불 = 조각 fire) + 굴뚝, 밑에 장작 */
 
 /* ⑪ 원형 테이블: 가장자리가 둥근 판 + 잘록한 기둥 + 둥근 발 셋 */
 
 /* ⑫ 꽃병: 매끈한 청록 도자기(크림 띠) + 꽃잎 달린 꽃 셋 + 잎 */
 
 /* ⑬ 소파: 기획자가 낫다고 한 첫 소파 그대로(박음질 줄만 뺌) */
 
 /* ⑭ 보트 2인승: 매끈한 크림 선체 + 청록 뱃전 관 + 나무 안쪽·앉는 판 둘 + 노 + 둥근 모터(조각 motor) */
 
 for(const k of['lk_chainsaw','lk_crossbow','lk_fireplace','lk_oven_garden','lk_boat2'])for(const s of['','_b'])if(GEO[k+s])lkSmooth(GEO[k+s],55);
}
/* 규칙 담당의 아이템·설치형과 이어 붙이기: 같은 id면 그대로, 다르면 이름(n)으로 찾아 모델이 비어 있을 때만 넣어요 */
function lkPropsIc(){for(const [id,mt,where] of LK_PROPS){const key='lk_'+id;if(!GEO[key])continue;const T=where==='ITEMS'?(typeof ITEMS!=='undefined'&&ITEMS):(typeof BUILDS!=='undefined'&&BUILDS);if(!T)continue;
  const ks=T[id]?[id]:Object.keys(T).filter(k=>T[k]&&typeof T[k].n==='string'&&mt(T[k].n));for(const k of ks){const d=T[k];if(where==='ITEMS'){if(!d.ic||!GEO[d.ic]||(d.ic===key&&GEO[key+'_i']))d.ic=GEO[key+'_i']?key+'_i':key}else if(!d.g||!GEO[d.g])d.g=key}}}
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg();const b0=Object.assign({},GEO);try{lkProps20()}catch(e){console.error('look: 20차 모델 실패',e)}try{lkAOnew(b0)}catch(e){}try{lkPropsIc()}catch(e){}}}

/* ===== 35차(디자인, 기획자: '총은 전부 키트 — 적당히 상자 안에 총 그림, 이름은 총 이름 뒤에 키트. 중급 낚싯대는 철제, 고급도 철제인데 더 밝은 느낌.
   자판기 랜덤 목록에 다 있어야 해'): 그림·모양만(설치형 아님).
   - 총 키트 4종 `lk_gkit_pistol/rifle/shotgun/smg`: 둥근 크라프트 종이 상자 + 윗면 뚜껑 이음매 + 총마다 다른 색 테이프(권총 파랑·소총 초록·산탄총 빨강·기관단총 보라)
     + 앞면 크림 라벨에 그 총의 실루엣(납작하게 돋은 짙은 갈색) + 라벨 귀퉁이 같은 색 동그라미 + 옆면 손잡이 구멍. 작은 글씨는 넣지 않아요.
   - 낚싯대 `lk_rod2`(중급: 쇠빛 강철 대·짙은 회색 손잡이·강철 릴·파란 쇠 띠) · `lk_rod3`(고급: 밝은 은빛 크롬 대·금색 띠·금빛 스풀·밝은 손잡이).
     기본 낚싯대(water.js GEO.rod)와 길이·기울기·줄 끝(userData.tip)이 똑같아서 손에 들면 같은 자리에서 줄이 나가요. ===== */
function lkKits35(){
 const R_=(w,h,d,c,p,r,cr=.04,bv=.022)=>pt(lkRb(w,h,d,cr,bv),c,p,r);
 const KR=0xcf9a5c,KRD=0xb47f45,KRL=0xe0b277,LB=0xf7f0e3,SIL=0x3a2c26;
 /* 총 실루엣(라벨 평면, 총구가 +x): [모양 여러 개] → 납작하게 돋은 판 */
 const poly=(pts,holes)=>{const s=new THREE.Shape();pts.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));if(holes)for(const h of holes){const p=new THREE.Path();h.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));s.holes.push(p)}return s};
 const rect=(x0,y0,x1,y1)=>poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]),ring=(cx,cy,r1,r2,n=14)=>{const s=new THREE.Shape();s.absarc(cx,cy,r1,0,Math.PI*2,false);const h=new THREE.Path();h.absarc(cx,cy,r2,0,Math.PI*2,true);s.holes.push(h);return s},
  disc=(cx,cy,r)=>{const s=new THREE.Shape();s.absarc(cx,cy,r,0,Math.PI*2,false);return s};
 const SH={
  pistol:[rect(-.17,.02,.17,.085),rect(-.17,-.005,.13,.025),poly([[-.17,0],[-.065,0],[-.09,-.17],[-.205,-.17]]),poly([[-.07,0],[.035,0],[.035,-.025],[0,-.065],[-.06,-.065]],[[[-.05,-.012],[.02,-.012],[.012,-.03],[-.01,-.052],[-.045,-.052]]]),rect(.12,.085,.14,.1),rect(-.16,.085,-.135,.1)],
  rifle:[poly([[-.31,-.03],[-.31,.04],[-.14,.03],[-.1,-.012],[-.17,-.055],[-.29,-.075]]),rect(-.14,-.012,.06,.034),rect(.06,-.006,.17,.024),rect(.06,.011,.31,.025),rect(-.095,.052,.035,.074),rect(.03,.046,.07,.08),rect(-.12,.049,-.09,.077),rect(-.07,.034,-.05,.052),rect(.0,.034,.02,.052),disc(-.115,.0,.014),
   poly([[-.07,-.012],[-.03,-.012],[-.03,-.03],[-.05,-.05],[-.075,-.04]],[[[-.062,-.018],[-.038,-.018],[-.038,-.028],[-.051,-.04],[-.066,-.033]]])],
  shotgun:[poly([[-.31,-.03],[-.31,.04],[-.15,.032],[-.11,-.01],[-.18,-.055],[-.29,-.075]]),rect(-.15,-.016,.0,.036),rect(.0,.016,.31,.036),rect(.0,-.006,.25,.013),rect(.06,-.022,.17,.02),
   ...[.08,.105,.13,.155].map(x=>rect(x,-.026,x+.008,.024)),poly([[-.08,-.016],[-.035,-.016],[-.035,-.034],[-.055,-.055],[-.085,-.044]],[[[-.072,-.022],[-.043,-.022],[-.043,-.032],[-.056,-.045],[-.076,-.038]]]),rect(.29,.036,.3,.046)],
  smg:[rect(-.11,0,.12,.058),rect(.12,.018,.2,.044),rect(.2,.024,.235,.038),poly([[.0,0],[.048,0],[.065,-.145],[.018,-.145]]),poly([[-.075,0],[-.03,0],[-.05,-.105],[-.095,-.105]]),
   poly([[-.24,-.012],[-.11,-.012],[-.11,.045],[-.24,.045]],[[[-.225,.004],[-.125,.004],[-.125,.03],[-.225,.03]]]),rect(-.09,.058,-.07,.072),rect(.09,.058,.11,.072),poly([[-.03,0],[.0,0],[-.005,-.022],[-.025,-.03]])]};
 const silGeo=(k,z)=>{const g=mg(SH[k].map(s=>{const e=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1,curveSegments:6});return pt(e,SIL,[0,0,z])}));return g};
 const TAPE={pistol:0x3f8fd6,rifle:0x4fa150,shotgun:0xe0533f,smg:0x8b5cc9};
 
 /* 낚싯대: water.js GEO.rod와 같은 배치(T=-.62, 길이 2.3), 색만 철제로 */
 const rodGeo=(P,rl=2.3,K=1)=>{const T=-.62,A=(d,o=0)=>[0,Math.sin(-T)*d+o,Math.cos(-T)*d+.12],X=Math.PI/2+T,c=(a,b,h,n)=>cyl(a*K,b*K,h,n);
  const p=[pt(c(.05,.054,.34,12),P.grip,[0,0,-.12],[X,0,0]),pt(c(.058,.058,.04,12),P.cap,[0,Math.sin(-T)*-.3,Math.cos(-T)*-.3],[X,0,0]),pt(c(.036,.036,.16,12),P.seat,A(-.02),[X,0,0]),
   pt(c(.042,.046,.2,12),P.grip,A(.16),[X,0,0]),pt(c(.03,.034,.03,12),P.acc,A(.27),[X,0,0]),pt(c(.012,.03,rl,8),P.blank,A(rl/2+.28),[X,0,0]),
   pt(c(.016,.016,.11,6),P.stem,[0,-.06,.06]),pt(c(.058,.058,.12,14),P.body,[0,-.14,.1],[X,0,0]),pt(c(.068,.06,.08,14),P.spool,[0,-.12,.2],[X,0,0]),pt(c(.07,.07,.015,14),P.acc,[0,-.11,.245],[X,0,0]),
   pt(box(.1,.012,.012),P.hand,[.06,-.15,.1]),pt(box(.012,.07,.012),P.hand,[.11,-.18,.1]),pt(box(.04,.025,.025),P.knob,[.11,-.22,.1]),
   ...[[.62,.035],[1.05,.026],[1.5,.02],[1.95,.016],[2.3,.014]].filter(q=>q[0]<=rl).map(([d,r])=>pt(new THREE.TorusGeometry(r*K,.006*K,4,10),P.guide,A(d+.28,-r*K-.012*K),[X,0,0]))];
  /* 대에 감은 띠(장식): 중급은 파란 쇠 띠, 고급은 금색 띠 + 밝은 마디 */
  for(const d of P.bands)if(d<rl)p.push(pt(c(.033-d*.006,.034-d*.006,.03,10),P.band,A(.3+d),[X,0,0]));
  if(P.hi)for(const d of[.55,.95,1.35,1.75].filter(d=>d<rl))p.push(pt(c(.026-d*.006,.027-d*.006,.08,8),P.hi,A(.3+d),[X,0,0]));
  const g=mg(p);g.userData.tip=A(rl+.28);return g};
 const P2={grip:0x4a525c,cap:0x66707b,seat:0xb4bcc5,acc:0x4f86c4,blank:0x8e99a6,stem:0x9aa4ae,body:0xa7b0ba,spool:0xccd3db,hand:0xb0b8c2,knob:0x3b424b,guide:0xdfe3e8,band:0x4f7fb8,bands:[.04,.1,.62]},P3={grip:0xc9ced5,cap:0xe6b84a,seat:0xf0f3f6,acc:0xe6b84a,blank:0xd5dbe2,stem:0xe8ecf0,body:0xe3e8ed,spool:0xe9bd52,hand:0xf2f5f8,knob:0xe6b84a,guide:0xf6f8fa,band:0xe6b84a,bands:[.04,.1,.62,1.12],hi:0xf4f7fa};
 GEO.lk_rod2=rodGeo(P2);GEO.lk_rod3=rodGeo(P3);
 /* 37차: 기본 낚싯대 = 나무 낚싯대(기획자: '일반 낚시대는 그냥 나무 낚시대로'). 밝은 나무 대 + 대나무 마디 + 실 감은 띠 + 코르크 손잡이 + 나무 릴·놋쇠 고리 */
 {const P1={grip:0xd2a26a,cap:0x7d5232,seat:0xd9a441,acc:0x8c3a2f,blank:0xc98f55,stem:0x9c6a3d,body:0xa8744a,spool:0xdba068,hand:0xd9a441,knob:0x7d5232,guide:0xe0b45a,band:0x8c3a2f,bands:[.04,.1,.62,1.12,1.62],hi:0xa8744a};
  GEO.lk_rod1=rodGeo(P1);GEO.lk_rod1_i=rodGeo(P1,1.2,1.75);GEO.lk_rod1.computeBoundingSphere();GEO.lk_rod1_i.computeBoundingSphere()}
 /* 가방·자판기 아이콘: 짧고 굵게 그려서 쇠 색이 보이게 */
 GEO.lk_rod2_i=rodGeo(P2,1.2,1.75);GEO.lk_rod3_i=rodGeo(P3,1.2,1.75);
 for(const k of['lk_rod2','lk_rod3','lk_rod2_i','lk_rod3_i'])GEO[k].computeBoundingSphere()}
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg();const b0=Object.assign({},GEO);try{lkKits35()}catch(e){console.error('look: 35차 모델 실패',e)}try{lkAOnew(b0)}catch(e){}}}

/* ===== 37차(디자인): 나무 낚싯대 · 금속부품 · 구리 =====
   - 기본 낚싯대(ITEMS.rod) = 나무 낚싯대: water.js가 만든 GEO.rod(카본)를 같은 배치·같은 줄 끝(userData.tip)의 나무 대(lk_rod1, 35차 rodGeo)로 바꿔 끼워요.
     가방·자판기 아이콘은 짧고 굵은 lk_rod1_i.
   - 금속부품 lk_mparts: 톱니바퀴 + 육각 볼트·너트 + 스프링 + ㄱ자 쇠붙이. 구리 lk_copper: 구리 괴 셋(위가 좁은 괴) + 구리선 타래 + 작은 덩이. */
function lkItems37(){const R=(w,h,d,c,b)=>lkRb(w,h,d,c===undefined?.02:c,b===undefined?.012:b);
 
 }
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg();const b0=Object.assign({},GEO);try{lkItems37()}catch(e){console.error('look: 37차 모델 실패',e)}try{lkAOnew(b0)}catch(e){}}}
if(typeof ITEMS!=='undefined'&&ITEMS.rod)ITEMS.rod.ic='lk_rod1_i';
if(typeof buildWaterGeo==='function'){const _bw=buildWaterGeo;buildWaterGeo=function(){_bw();if(GEO.lk_rod1){GEO.rod=GEO.lk_rod1}}}

/* ===== 47차(디자인): 새 아이템 그림 10종 · 씨앗 9종(봉투) + 심은 모양 3단계 · 곡괭이 2 · 철거 망치 · 랜턴 가로등 · 고급 작업대 · 고기잡이 그물 · 흰 울타리 =====
   기획자 11-21 13:50. 모양 기준은 21차 ③(매끈하고 둥근 장난감 디오라마, 색 2~3가지 + 크림 테두리).
   - 그림만(쓰는 곳은 아직): lk_bulb 전구, lk_plank 나무판, lk_wbottle 물병, lk_ebottle 빈병, lk_aabatt 건전지, lk_splate 철판, lk_pcb 회로기판,
     lk_att_laser 레이저 부착물, lk_att_grip 손잡이(그립) 부착물, lk_att_supp 소음기
   - 씨앗 봉투 lk_seed_<식물 id>(버섯 빼고 9종: 앞면에 그 식물 그림 pi_<id>를 작게 붙임) + 심은 모양 pc_<id>_0(씨앗)·_1(중간)·_2(다 자람 = pw_<id>를 흙 둔덕 위에)
   - 손에 드는 것: lk_pick_adv 고급 곡괭이, lk_pick_elec 전기 곡괭이, lk_dhammer 철거 망치(손도끼 lkAxe와 같은 배치: 자루 y축, 머리는 x축)
   - 설치: lk_lamp2 랜턴 가로등(등불이 앞 z .48, 높이 2.42), lk_bench2 고급 작업대, lk_fnet 고기잡이 그물(물 높이 y=0), lk_fence_white 흰 울타리(길이 2) */
const LK47={W:0xd6965a,W2:0xc08550,W3:0xa9743f,CR:0xf7f0e3,RD:0xe0533f,TL:0x3aa6b0,ST:0xa7b0ba,ST2:0x8e99a6,SH:0xd3d9df,DK:0x3b424b,DK2:0x2b2f36,GO:0xe0b84a,
 PC:{potato:0xc9a06a,wheat:0xe6c25a,strawberry:0xe0533f,grape:0x8b5cc9,avocado:0x5f9a3c,poppy:0xe8453c,flower_blue:0x4f7fe0,flower_yellow:0xffcf3a,flower_black:0x4a3352},
 SEEDS:['potato','wheat','strawberry','grape','avocado','poppy','flower_blue','flower_yellow','flower_black']};
function lkItems47(){const K=LK47,R=(w,h,d,c,b)=>lkRb(w,h,d,c===undefined?.03:c,b===undefined?.015:b),S=(r,a=12,b=8)=>new THREE.SphereGeometry(r,a,b),IC=(r,d=1)=>new THREE.IcosahedronGeometry(r,d),
  TO=(r,t,a=6,b=14,arc)=>new THREE.TorusGeometry(r,t,a,b,arc),put=(k,p,sm=40)=>{const g=mg(p);lkSmooth(g,sm);GEO[k]=g;return g},
  lathe=(pts,n=16)=>new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),n);
 /* ---------------- 그림만 10종 ---------------- */
 /* 전구: 서양배 모양 유리 + 은빛 나사 꼭지 + 검은 절연 + 놋쇠 끝, 안에 주황 필라멘트가 비쳐 보이게(유리를 크림빛으로) */
 
 /* 나무판: 세 장을 엇갈려 쌓음(널마다 색 조금씩) + 끝 나뭇결 */
 
 /* 물병: 투명 파랑 병(물 든 아래가 진하게) + 잡는 홈 + 파란 띠 라벨 + 파란 뚜껑 */
 
 /* 빈병: 초록 유리병(긴 목·입구 테) + 흰 반짝 줄, 뚜껑 없음 */
 
 /* 건전지 셋: 검은 몸통 + 주황 머리띠 + 은빛 +극·−극(둘은 눕히고 하나는 세움) */
 
 /* 철판 두 장: 모서리 볼트 + 미끄럼 막는 마름모 돌기 */
 
 /* 회로기판: 초록 판 + 금빛 길 + 검은 칩(은빛 다리) + 축전기 + 빨간 불 + 핀 줄 */
 
 /* 레이저 부착물: 둥근 짙은 쇠 상자 + 빨간 렌즈(빛) + 레일 죔쇠 + 주황 단추 + 짧은 빨간 빛줄 */
 
 /* 손잡이(그립) 부착물: 손가락 홈 둥근 손잡이 + 레일 받침 + 모래빛 띠 + 끝 마개 */
 
 /* 소음기: 긴 검은 원통(홈 줄) + 두 끝 마개 + 은빛 나사산 + 총구 구멍 */
 
 /* ---------------- 씨앗 봉투 9종 ---------------- */
 
 /* ---------------- 심은 모양 3단계 ---------------- */
 const mound=(id)=>{const col=K.PC[id],p=[pt(new THREE.SphereGeometry(.44,18,8,0,Math.PI*2,0,Math.PI/2),0x5f4230,[0,-.03,0],[0,0,0],[1,.38,1])];
  for(let k=0;k<11;k++){const a=k/11*Math.PI*2+hash(k,3,11)*.3,r=.4+hash(k,4,11)*.06;p.push(pt(IC(.07+hash(k,5,11)*.04,0),[0x6b4a35,0x5b4636,0x7a5a40][k%3],[Math.cos(a)*r,-.01,Math.sin(a)*r],[k,k*2,0],[1.3,.55,1]))}
  for(let k=0;k<3;k++)p.push(pt(R(.5,.012,.03,.008,.005),0x4e3626,[0,.125+(k===1?.015:0),(k-1)*.13],[0,0,0],[1-Math.abs(k-1)*.25,1,1]));
  for(let k=0;k<9;k++){const a=k*2.3,r=.18+hash(k,1,11)*.22;p.push(pt(IC(.035+hash(k,2,11)*.02,0),[0x5b4636,0x7d5a40,0x8a6a4a][k%3],[Math.cos(a)*r,.09-r*.12,Math.sin(a)*r],[k,k,0]))}
  p.push(pt(R(.025,.42,.025,.006,.004),0xc08d5c,[.3,.18,.26],[0,0,-.06]),pt(R(.16,.09,.02,.02,.008),0xf7f0e3,[.31,.38,.27],[0,-.3,-.06]),pt(cyl(.03,.03,.022,12),col,[.31,.38,.284],[Math.PI/2,-.3,0]));return p};
 const LF=[0x5f9a3c,0x6ea844,0x4f8a3c],leaf=(p,x,y,z,s,ry,rz,c,sh=[1,.18,.55])=>p.push(pt(IC(s,1),c,[x,y,z],[0,ry,rz],sh)),stem=(p,a,b,r,c=0x6f9a4a)=>p.push(lkRod(a,b,r,c,6));
 const S0={potato:p=>{p.push(pt(S(.09,12,8),0xb98b5a,[0,.12,0],[.3,0,.2],[1.2,.8,1]));for(const [x,c] of [[-.03,0x9fd06a],[.04,0xb86ab8]])p.push(pt(cyl(.012,.018,.05,6),c,[x,.21,.02],[0,0,x*4]))},
  wheat:p=>{p.push(pt(R(.6,.02,.1,.01,.008),0x4e3626,[0,.13,0],[0,.3,0]));for(let k=0;k<9;k++)p.push(pt(S(.018,8,6),0xe6c25a,[(k-4)*.06*Math.cos(.3),.145,-(k-4)*.06*Math.sin(.3)+(hash(k,3,12)-.5)*.04],[0,k,0],[1.5,.8,.9]))},
  strawberry:p=>{for(let k=0;k<10;k++)p.push(pt(R(.12,.008,.012,.004,.002),0xe8d48a,[(hash(k,1,13)-.5)*.5,.13+hash(k,4,13)*.02,(hash(k,2,13)-.5)*.4],[0,k*1.1,0]));for(let k=0;k<6;k++)p.push(pt(S(.014,6,4),0xc0402f,[(hash(k,5,13)-.5)*.2,.15,(hash(k,6,13)-.5)*.2]))},
  grape:p=>{p.push(lkRod([0,.1,0],[.02,.42,.01],.02,0x7d5232,8));for(const y of[.25,.36])p.push(pt(S(.022,8,6),0x9fd06a,[.03,y,.02]))},
  avocado:p=>{p.push(pt(S(.1,14,10),0x8a5a36,[0,.15,0],[0,0,0],[1,1.2,1]),pt(S(.07,10,8),0xa8744a,[.03,.2,.05]),pt(cyl(.01,.012,.08,6),0x9fd06a,[0,.29,0]))},
  poppy:p=>{p.push(pt(S(.05,10,8),0xb8b08a,[.08,.15,.05],[0,0,1.2],[1,1.25,1]),pt(cyl(.035,.03,.02,8),0x9a9270,[.14,.17,.05],[0,0,1.2]));for(let k=0;k<8;k++)p.push(pt(S(.01,5,4),0x22262c,[(hash(k,1,14)-.5)*.25,.14,(hash(k,2,14)-.5)*.2]))},
  flower_blue:p=>{for(let k=0;k<7;k++)p.push(pt(S(.016,6,4),0x8a8478,[(hash(k,1,15)-.5)*.26,.14,(hash(k,2,15)-.5)*.22],[0,k,0],[1.6,.8,1]))},
  flower_yellow:p=>{for(let k=0;k<6;k++){const x=(hash(k,1,16)-.5)*.28,z=(hash(k,2,16)-.5)*.22,r=k*1.1;p.push(pt(S(.03,10,6),0x2b2f36,[x,.145,z],[0,r,0],[1.8,.55,1]),pt(R(.05,.008,.006,.003,.002),0xf7f0e3,[x,.162,z],[0,r,0]))}},
  flower_black:p=>{p.push(pt(lathe([[0,0],[.07,.02],[.085,.07],[.06,.13],[.02,.18],[0,.2]],14),0x7a5a6a,[0,.07,0]),pt(cyl(.004,.01,.05,6),0x9fd06a,[0,.27,0]));for(let k=0;k<5;k++)p.push(pt(cyl(.003,.003,.05,4),0xd9c49a,[Math.cos(k)*.04,.07,Math.sin(k)*.04],[Math.cos(k),0,Math.sin(k)]))}};
 const S1={potato:p=>{for(let k=0;k<5;k++){const a=k/5*Math.PI*2+.4,b=[Math.cos(a)*.1,.1,Math.sin(a)*.1],t=[Math.cos(a)*.2,.36+hash(k,1,21)*.06,Math.sin(a)*.2];stem(p,b,t,.014);for(let q=0;q<3;q++)leaf(p,t[0]+Math.cos(a+q*2.1)*.06,t[1]+.02-q*.06,t[2]+Math.sin(a+q*2.1)*.06,.07,a+q,.3,LF[(k+q)%3])}
   leaf(p,0,.36,0,.08,0,0,LF[1])},
  wheat:p=>{for(let k=0;k<16;k++){const a=k*2.4,r=.05+hash(k,1,22)*.12,h=.32+hash(k,2,22)*.14,b=[Math.cos(a)*r,.1,Math.sin(a)*r],t=[Math.cos(a)*(r+.08),h,Math.sin(a)*(r+.08)];const q=lkAim(b,t);p.push(pt(cone(.016,q.L,4),k%3?0x7fb24a:0x6ea844,q.pos,q.rot))}},
  strawberry:p=>{for(let k=0;k<5;k++){const a=k/5*Math.PI*2,t=[Math.cos(a)*.2,.24,Math.sin(a)*.2];stem(p,[0,.1,0],t,.01);for(let q=0;q<3;q++){const b=a+(q-1)*.7;leaf(p,t[0]+Math.cos(b)*.06,t[1]+.01,t[2]+Math.sin(b)*.06,.06,b,0,LF[q])}}
   for(const [x,z] of [[.08,.12],[-.12,-.06]]){for(let q=0;q<5;q++){const b=q/5*Math.PI*2;p.push(pt(S(.022,8,6),0xf7f0e3,[x+Math.cos(b)*.025,.27,z+Math.sin(b)*.025],[0,0,0],[1,.4,1]))}p.push(pt(S(.016,8,6),0xffd35c,[x,.28,z]))}},
  grape:p=>{p.push(pt(R(.04,.72,.04,.01,.008),0xb98556,[-.06,.38,-.06]),pt(R(.04,.04,.04,.01,.008),0xc08d5c,[-.06,.75,-.06]));const pts=[];for(let i=0;i<=24;i++){const t=i/24,a=t*Math.PI*3;pts.push(new THREE.Vector3(-.06+Math.cos(a)*.06,.1+t*.58,-.06+Math.sin(a)*.06))}
   p.push(pt(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.014,5,false),0x7d5232));for(let k=0;k<5;k++){const t=.25+k*.15,a=t*Math.PI*3,x=-.06+Math.cos(a)*.14,z=-.06+Math.sin(a)*.14;p.push(pt(ex([[0,0],[.06,.04],[.08,.1],[.03,.09],[0,.14],[-.03,.09],[-.08,.1],[-.06,.04]],.012,.004),LF[k%3],[x,.1+t*.58,z],[.4,a,0],[1.1,1.1,1.1]))}},
  avocado:p=>{p.push(pt(cyl(.018,.026,.62,8),0x7a5236,[0,.4,0]));for(let k=0;k<6;k++){const a=k/6*Math.PI*2,e=.5+hash(k,1,24)*.3;p.push(pt(IC(.1,1),LF[k%3],[Math.cos(a)*.12,.66+hash(k,2,24)*.08,Math.sin(a)*.12],[0,-a,e],[1.5,.16,.55]))}p.push(pt(IC(.06,1),0x7fb24a,[0,.74,0],[0,0,0],[.6,1.2,.6]))},
  poppy:p=>{for(let k=0;k<6;k++){const a=k*1.05;leaf(p,Math.cos(a)*.13,.13,Math.sin(a)*.13,.07,a,.1,LF[k%3],[1.3,.2,.5])}for(let k=0;k<3;k++){const a=k*2.1+.3,b=[Math.cos(a)*.05,.12,Math.sin(a)*.05],t=[Math.cos(a)*.1,.44+k*.04,Math.sin(a)*.1];stem(p,b,t,.01,0x7aa652);p.push(pt(S(.04,10,8),0x6ea844,[t[0]+Math.cos(a)*.03,t[1]-.03,t[2]+Math.sin(a)*.03],[Math.cos(a)*.8,0,Math.sin(a)*.8],[1,1.4,1]))}},
  flower_blue:p=>{for(let k=0;k<5;k++){const a=k*1.25,b=[Math.cos(a)*.05,.12,Math.sin(a)*.05],t=[Math.cos(a)*.11,.36+hash(k,1,26)*.08,Math.sin(a)*.11];stem(p,b,t,.008,0x8aae74);p.push(pt(S(.03,10,8),0x7f9a6a,[t[0],t[1]+.02,t[2]]),pt(S(.02,8,6),0x4f7fe0,[t[0],t[1]+.045,t[2]]));for(let q=0;q<2;q++)leaf(p,b[0]+(t[0]-b[0])*(.3+q*.3),.18+q*.08,b[2]+(t[2]-b[2])*(.3+q*.3),.06,a+q,.4,0x8aae74,[1.4,.12,.3])}},
  flower_yellow:p=>{p.push(pt(cyl(.022,.03,.66,8),0x6f9a4a,[0,.43,0]));for(let k=0;k<4;k++){const a=k*1.6,y=.26+k*.12;p.push(pt(ex([[0,0],[.08,.05],[.1,.12],[.05,.17],[0,.13],[-.05,.17],[-.1,.12],[-.08,.05]],.014,.005),LF[k%3],[Math.cos(a)*.03,y,Math.sin(a)*.03],[.9,a,0],[1.2,1.2,1.2]))}
   p.push(pt(S(.07,12,8),0x6ea844,[0,.8,.02],[.5,0,0],[1,.8,1]));for(let k=0;k<8;k++){const a=k/8*Math.PI*2;p.push(pt(cone(.03,.07,4),0x5f9a3c,[Math.cos(a)*.06,.8+Math.sin(a)*.02,.02+Math.sin(a)*.05],[.5+Math.sin(a)*.6,0,-Math.cos(a)*.6]))}},
  flower_black:p=>{for(let k=0;k<3;k++){const a=k*2.1+.2;p.push(pt(IC(.1,1),LF[k%3],[Math.cos(a)*.06,.24,Math.sin(a)*.06],[0,-a,1.25],[1.9,.13,.55]))}p.push(pt(cyl(.012,.015,.32,8),0x6f9a4a,[0,.3,0]),pt(lathe([[0,0],[.04,.02],[.05,.07],[.035,.12],[0,.15]],12),0x3a2a3f,[0,.44,0]))}};
 
 /* ---------------- 손에 드는 것(손도끼와 같은 배치: 자루 y축 -0.3~1.0, 머리는 위에서 x축) ---------------- */
 /* 고급 곡괭이: 짙은 호두나무 자루 + 가죽 감은 손잡이 + 빨간 쇠 띠 + 날렵하게 휜 짙은 쇠 머리, 끝은 밝게 간 쇠 */
 
 /* 전기 곡괭이: 노랑·검정 모터 머리 + 빛나는 파란 줄 + 쇠 날 둘 + 배터리 팩 손잡이 */
 
 /* 철거 망치: 큰 쇠 망치 머리(양쪽 주황·검정 경고 띠) + 노란 자루 + 검은 고무 손잡이 */
 
 /* ---------------- 설치 ---------------- */
 /* 랜턴 가로등: 둥근 돌 받침 + 짙은 초록 쇠기둥 + 앞으로 휜 팔 끝에 매단 육각 랜턴(유리 등불은 z .48, 높이 2.42) + 걸이 화분 */
 
 /* 고급 작업대: 철제 틀 + 두꺼운 나무 상판 + 빨간 공구 서랍 + 바이스 + 구멍판(공구 걸이) + 작업등 */
 
 /* 고기잡이 그물(물 위): 대나무 말뚝 넷 + 마름모 밧줄 그물(물 위로 0.6m) + 위 밧줄의 주황·흰 찌 + 깃발 하나 (물 높이 y=0, 물속으로 1m) */
 
 /* 흰 울타리(길이 2): 끝이 뾰족한 흰 말뚝 + 가로대 둘 + 둥근 갓 기둥(23차 널 울타리처럼 촘촘하게) */
 
}
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg();const b0=Object.assign({},GEO);try{lkItems47()}catch(e){console.error('look: 47차 모델 실패',e)}try{lkAOnew(b0)}catch(e){}}}

/* ================= 49차 (디자인, 기획자 11-21 22:18: '소금 후추 나무개머리판 강철개머리판 장총포신 산탄총포신 부적 금 금주괴 포탑키트 방수포 못 고급 회로기판 플라스틱
   조준경스코프 시멘트 콘크리트 울타리 콘크리트 울타리문 화약 구리주괴 철 철주괴 은 은주괴 석탄 석탄주괴 티타늄 티타늄주괴 이렇게 추가해버려') =================
   정의는 core.js 맨 끝 49차 덩어리. 모양 기준은 지금처럼 매끈하고 둥근 장난감 디오라마(§6-3-1 ③). 색은 한 물건에 2~3가지 + 크림·흰 테두리.
   - 양념: lk_salt(흰 항아리 + 파란 뚜껑·띠 + 소금 더미·알갱이), lk_pepper(나무 후추 갈이 + 은 고리 + 통후추)
   - 총 부품: lk_gp_wstock(나무 개머리판: 결 줄·검은 고무 패드·멜빵 고리), lk_gp_sstock(뼈대만 남은 강철 개머리판 + 완충 관·고정 고리·빨간 단추),
     lk_gp_rbarrel(길고 가는 소총 총열: 나사산·가늠쇠·소염기·크라프트 꼬리표), lk_gp_sbarrel(굵은 산탄총 총열: 통풍 리브·놋쇠 구슬 가늠쇠·아래 탄창 관), lk_att_scope(검은 조준경: 파란 렌즈·다이얼·받침 고리)
   - 부적 lk_charm: 살짝 휜 노란 종이 + 붉은 테두리·도장·붓 획(글자가 아닌 무늬) + 붉은 매듭 술
   - 광석: 바위 + 금속 — lk_ore_gold(둥근 금 알갱이), lk_ore_silver(흰 은 알갱이), lk_ore_iron(붉은 녹빛 바위 + 쇳빛 혹), lk_copper(구리 = 초록 녹 + 주황 구리 알갱이, 37차 괴 모양을 광석으로 바꿈),
     lk_ore_ti(푸른 결정 기둥), lk_coal(각진 까만 덩이 넷)
   - 주괴: 위가 좁은 괴 셋을 쌓은 같은 모양(lk_bar_gold·silver·iron·copper·coal·ti), 색과 윗면 무늬로 구별(석탄은 거칠게 눌린 자국)
   - 재료: lk_tarp(접은 파란 방수포 + 쇠 고리·끈), lk_nails(크라프트 못 상자 + 흩어진 못), lk_pcb2(남색 기판 + 금 단자·은빛 큰 칩·냉각 팬·파란 불), lk_plastic(알록달록한 판 셋 + 알갱이),
     lk_cement(회색 시멘트 포대 + 빨간 띠 라벨 + 쏟아진 가루), lk_powder(화약 = 빨간 띠 나무 화약통 + 심지 + 까만 가루 더미, ITEMS.powder 그림만 바꿈)
   - 설치: lk_kit_turret(포탑 키트 = 총 키트와 같은 크라프트 상자 + 노란 테이프 + 라벨에 포탑 그림), lk_fence_conc(콘크리트 기둥 + 판 셋 + 갓·바닥 띠), lk_gate_conc(같은 기둥 + 철문 부품 door) */
const LK49={CR:0xf7f0e3,RD:0xe0533f,TL:0x3aa6b0,BL:0x3f7fd0,YL:0xf2c230,DK:0x2b2f36,DK2:0x3b424b,ST:0xa7b0ba,ST2:0x8e99a6,SH:0xd3d9df,W:0xc98a52,W2:0xa9703f,KR:0xcf9a5c,KRD:0xb47f45,
 CON:0xc4c2bb,CON2:0xb3b1aa,CON3:0xd6d4cd};
function lkItems49(){const K=LK49,R=(w,h,d,c,b)=>lkRb(w,h,d,c===undefined?.03:c,b===undefined?.015:b),S=(r,a=12,b=8)=>new THREE.SphereGeometry(r,a,b),IC=(r,d=1)=>new THREE.IcosahedronGeometry(r,d),
  TO=(r,t,a=6,b=14,arc)=>new THREE.TorusGeometry(r,t,a,b,arc),put=(k,p,sm=40)=>{const g=mg(p);lkSmooth(g,sm);GEO[k]=g;return g},
  lathe=(pts,n=16)=>new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),n),
  shp=(pts,holes)=>{const s=new THREE.Shape();pts.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));if(holes)for(const h of holes){const p=new THREE.Path();h.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));s.holes.push(p)}return s},
  ext=(s,d,bv=.01,cs=8)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:2,curveSegments:cs});g.translate(0,0,-d/2);return g},
  X=[0,0,Math.PI/2];
 /* ---------------- 양념 ---------------- */
 /* 50차(기획자: '소금 후추가 살짝 아쉽다'): 소금 = 각진 유리 소금통(아래 2/3은 하얀 소금, 위는 맑은 유리) + 구멍 뚫린 은빛 뚜껑 + 쏟아진 소금 더미·반짝이는 알갱이 */
 
 /* 50차: 후추 = 통통한 호두나무 후추 갈이(아래 짙은 나무·위 밝은 나무 머리, 은 띠·은 꼭지 너트) + 나무 접시에 소복한 통후추 + 흩어진 알갱이 */
 
 /* ---------------- 총 부품 ---------------- */
 /* 나무 개머리판(+x가 총 쪽, -x가 어깨): 옆모습 판을 두껍게 돋우고 둥글게 + 결 줄 + 고무 패드 + 쇠 덧판 + 멜빵 고리 */
 
 /* 강철 개머리판: 구멍 뚫린 뼈대 판 + 완충 관(고리·빨간 단추) + 고무 패드 */
 
 /* 장총 포신: 뒤(-x) 약실 쪽이 굵고 앞으로 가늘어짐 + 나사산 + 가늠쇠 + 홈 파인 소염기 + 크라프트 꼬리표 */
 
 /* 산탄총 포신: 굵은 총열 + 위 통풍 리브(작은 기둥) + 놋쇠 구슬 가늠쇠 + 아래 탄창 관(띠 고리) + 뒤쪽 고정 쇠 + 꼬리표 */
 
 /* 조준경 스코프: 검은 관 + 앞(대물) 넓은 종 + 뒤(접안) + 파란 렌즈·반짝 점 + 위·옆 다이얼(홈) + 받침 고리 둘 + 빨간 띠 */
 
 /* ---------------- 부적: 살짝 휜 노란 종이 + 붉은 테두리·도장·붓 획 + 붉은 매듭 술 ---------------- */
 
 /* ---------------- 광석: 바위 + 금속 ---------------- */
 const nug=(p,c,hi,list,sc=1)=>{for(const [x,y,z,r] of list){p.push(pt(IC(r*sc,1),c,[x,y,z],[x*7,y*5,z*3],[1,.85,1]));if(hi)p.push(pt(S(r*sc*.32,8,6),hi,[x-r*.25,y+r*.55,z+r*.35]))}};
 const crys=(p,x,y,z,h,r,c,c2,rx,rz)=>{const g=mg([pt(cyl(r,r,h*.75,6),c,[0,h*.375,0]),pt(cyl(0,r,h*.3,6),c2,[0,h*.75+h*.15,0])]);p.push(pt(g,null,[x,y,z],[rx,0,rz]))};
 
 
 
 
 
 
 /* ---------------- 주괴: 위가 좁은 괴 셋을 쌓음 ---------------- */
 const bars=(key,C,C2,C3,rough)=>{const p=[];const ingot=(x,y,z,ry)=>{const sh=shp([[-.17,0],[.17,0],[.135,.1],[-.135,.1]]);const g=new THREE.ExtrudeGeometry(sh,{depth:.13,bevelEnabled:true,bevelThickness:.014,bevelSize:.014,bevelSegments:2,curveSegments:2});g.translate(0,0,-.065);
   p.push(pt(g,C,[x,y,z],[0,ry,0]),pt(R(.22,.012,.085,.01,.004),C2,[x,y+.113,z],[0,ry,0]));const cx=Math.cos(ry),sx=Math.sin(ry);
   if(rough){for(const [u,v] of [[-.07,-.025],[0,.02],[.07,-.02],[-.03,.03],[.05,.03]])p.push(pt(S(.014,8,5),C3,[x+cx*u+sx*v,y+.118,z-sx*u+cx*v],0,[1,.35,1]))}
   else p.push(pt(R(.07,.008,.04,.01,.003),C3,[x,y+.122,z],[0,ry,0]),pt(R(.03,.006,.012,.004,.002),C2,[x+cx*.0,y+.128,z],[0,ry,0]))};
  ingot(-.1,.014,-.05,.05);ingot(.12,.014,.02,-.08);ingot(.0,.14,-.01,1.45);put(key,p,30)};
 bars('lk_bar_gold',0xefb734,0xffd967,0xd99a1e);bars('lk_bar_silver',0xd2d8df,0xf2f5f8,0xb3bcc6);bars('lk_bar_iron',0x767f8a,0x99a2ac,0x5d6570);
 bars('lk_bar_copper',0xc8713e,0xe08c55,0xa85a2e);bars('lk_bar_coal',0x2e3034,0x45484e,0x1c1e21,1);bars('lk_bar_ti',0x7f9cc6,0xb9cfea,0x56709e);
 /* ---------------- 재료 ---------------- */
 /* 방수포: 접은 파란 천 세 겹 + 모서리 쇠 고리 + 노끈 두 줄 + 들린 귀퉁이 */
 
 /* 못: 크라프트 상자(빨간 띠) + 꽂힌 못 머리 + 흩어진 못 셋 */
 
 /* 고급 회로기판: 남색 판 + 금 단자 줄 + 금빛 길 + 은빛 큰 칩 + 냉각 팬 + 축전기 + 파란 불 */
 
 /* 51차(기획자: '플라스틱도 좀 아쉽다'): 플라스틱 = 알록달록한 플라스틱 조각 더미 — 찌그러진 파란 페트병(흰 뚜껑·크림 띠) + 병뚜껑 셋 + 휜 주황 조각 + 알갱이 */
 
 /* 시멘트 포대: 통통한 회색 종이 포대 + 접힌 양 끝 + 빨간 띠·흰 라벨 + 쏟아진 가루 */
 
 /* 화약(그림만 바꿈): 빨간 띠 두른 나무 화약통 + 쇠 테 + 심지 + 까만 가루 더미 */
 
 /* ---------------- 포탑 키트: 총 키트(35차)와 같은 크라프트 상자 + 노란 테이프 + 라벨에 포탑 그림 ---------------- */
 
 /* ---------------- 콘크리트 울타리 · 문 (2m 칸, 정면 +z) ---------------- */
 const cPost=x=>[pt(R(.2,1.5,.2,.025,.02),K.CON2,[x,.75,0]),pt(R(.26,.07,.26,.02,.015),K.CON3,[x,1.535,0]),pt(R(.27,.08,.27,.02,.015),0xa4a29b,[x,.04,0]),pt(R(.21,.012,.006,.004,.002),0x9a9891,[x,1.2,.101]),pt(R(.21,.012,.006,.004,.002),0x9a9891,[x,.5,.101])];
 
 
}
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg();const b0=Object.assign({},GEO);try{lkItems49()}catch(e){console.error('look: 49차 모델 실패',e)}try{lkAOnew(b0)}catch(e){}}}
if(typeof ITEMS!=='undefined'&&ITEMS.powder)ITEMS.powder.ic='lk_powder';

/* ================= 51차 (디자인, 기획자 11-21 22:52: '페인트 아이템, 도색 작업대도 하나, 페인트 8종류 정도 — 대중적인 색들 색감 괜찮게') =================
   - 페인트 lk_paint_<색>(PAINTS, core.js 51차): 은빛 페인트 통 + 크림 라벨(그 색 띠·짙은 줄·앞 동그라미) + 뚜껑을 넘쳐 흘러내린 그 색 페인트 + 철사 손잡이 + 발치 작은 웅덩이
   - 도색 작업대 lk_paintbench(앞 +z, 폭 1.8m): 나무 상판(알록달록 페인트 자국) + 쇠다리 + 아래 선반 페인트 통 넷 + 뒤 구멍판(붓 셋·롤러·팔레트·색 견본 줄·스프레이 선반) + 위에 연 페인트 통·젓는 막대·롤러 쟁반·붓 */
function lkItems51(){const R=(w,h,d,c,b)=>lkRb(w,h,d,c===undefined?.03:c,b===undefined?.015:b),S=(r,a=12,b=8)=>new THREE.SphereGeometry(r,a,b),
  TO=(r,t,a=6,b=14,arc)=>new THREE.TorusGeometry(r,t,a,b,arc),put=(k,p,sm=40)=>{const g=mg(p);lkSmooth(g,sm);GEO[k]=g;return g};
 const MET=0xc9d0d8,MET2=0xa7b0ba,CR=0xf7f0e3,DK=0x3b424b;
 /* 페인트 통 한 개(크기 k, 놓는 자리 o) — 작업대에서도 다시 씀 */
 const can=(c,k=1,o=[0,0,0],open=0,lite=0)=>{const p=[],A=(x,y,z)=>[o[0]+x*k,o[1]+y*k,o[2]+z*k],C=(rt,rb,h,n)=>cyl(rt*k,rb*k,h*k,lite?12:n);
  if(lite){p.push(pt(C(.13,.13,.25,12),MET,A(0,.125,0)),pt(C(.133,.133,.16,12),CR,A(0,.12,0)),pt(C(.134,.134,.055,12),c,A(0,.13,0)),pt(C(.122,.122,.02,12),c,A(0,.255,0)));return p}
  p.push(pt(C(.13,.13,.25,24),MET,A(0,.125,0)),pt(C(.133,.133,.16,24),CR,A(0,.12,0)),pt(C(.134,.134,.055,24),c,A(0,.13,0)));
  for(const y of[.1,.16])p.push(pt(C(.1345,.1345,.008,24),DK,A(0,y,0)));
  p.push(pt(cyl(.05*k,.05*k,.006*k,18),c,A(0,.13,.134),[Math.PI/2,0,0]),pt(cyl(.038*k,.038*k,.007*k,16),CR,A(0,.13,.136),[Math.PI/2,0,0]),pt(cyl(.026*k,.026*k,.008*k,14),c,A(0,.13,.138),[Math.PI/2,0,0]));
  for(const y of[.005,.25])p.push(pt(TO(.128*k,.009*k,5,24),MET2,A(0,y,0),[Math.PI/2,0,0]));
  if(open){p.push(pt(C(.12,.12,.01,22),c,A(0,.247,0)),pt(C(.006,.006,.34,6),0xd6965a,A(.03,.36,.02),[.25,0,-.2]))}
  else{p.push(pt(C(.122,.122,.014,22),MET2,A(0,.257,0)),pt(S(.1*k,16,8),c,A(.01,.262,.0),0,[1,.16,1]));
   for(const [a,len] of [[.35,.07],[1.1,.045],[-.5,.055],[2.3,.06]]){p.push(pt(R(.022*k,len*k,.012*k,.01*k,.004*k),c,A(Math.sin(a)*.134,.25-len/2,Math.cos(a)*.134),[0,a,0]),pt(S(.012*k,8,6),c,A(Math.sin(a)*.134,.25-len,Math.cos(a)*.134),0,[1,1.2,.7]))}}
  p.push(pt(TO(.13*k,.005*k,4,18,Math.PI),MET2,A(0,.255,0),[0,0,0],[1,.9,1]),pt(R(.02*k,.03*k,.02*k,.006*k,.004*k),MET2,A(.13,.2,0)),pt(R(.02*k,.03*k,.02*k,.006*k,.004*k),MET2,A(-.13,.2,0)));
  return p};
 /* 도색 작업대 */
 }
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg();const b0=Object.assign({},GEO);try{lkItems51()}catch(e){console.error('look: 51차 모델 실패',e)}try{lkAOnew(b0)}catch(e){}}}
