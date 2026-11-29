/* 94차(디자인 — 기획자 요청으로 규칙 일, 11-29 15:29)
   ① 특수 보급지는 셋만: 투기장(보급지 6, 본섬 457·704 — 옛 큰 보급 기지 자리) 상자 2 · 설원 창고(보급지 3, 동북섬 683·175) 상자 2 · 겨울 분지(SPSUP) 상자 3
   ② 보급 아이템 표: 특수 = 정해 준 목록만(같은 확률, 상자 하나에 1~4가지) / 일반 = 그 밖 전부(상자 하나에 1~6가지, 새 아이템도 저절로)
   ③ 군장(가방 +20칸, 25% 느려짐)
   ④ 낚시: 새 포인트 41곳 · 구역 테마(겨울·공작새 섬·가을) · 새 물고기 · 던지면 1~3분 뒤 떼가 사라지고 2~3분 뒤 다시(행운의 낚싯대는 안 사라지게)
   ⑤ 가게: 들어가려면 그 도감 다 채우기 · 상인이 파는 것 · 파란 자판기(5가지 사들임) · 초록 자판기(비싸게 사들임) · 어부·사냥꾼·농부 모자
   ⑥ 몹: 자연스럽게 쓰러지고 사라짐 · 다 쓰러진 뒤 전리품 1~2개(몹마다 하나씩, 뇌조는 깃털 + 뇌조고기) · 동전 없음 */
const r94R=(a,b)=>a+Math.random()*(b-a),r94I=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const r94Sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const r94Put=(k,p,sm=40)=>{const g=mg(p);lkSmooth(g,sm);g.computeBoundingSphere();GEO[k]=g;return g};

/* ================= 아이템 ================= */
Object.assign(ITEMS,{
 bag_mil:{n:'군장',ic:'lk_bag_mil',ty:'res',eq:'bag',one:1,p:6000,d:'가방 칸에 끼면 인벤토리가 20칸 늘어나요(20 → 40칸). 대신 25% 느려져요 (특수 보급)'},
 hat_fisher:{n:'어부 모자',ic:'lk_hat_fisher',ty:'res',eq:'hat',one:1,p:3500,d:'물고기를 낚을 때 40% 확률로 한 번에 3마리 (가방이 꽉 차면 발밑에 떨어져요) — 낚시 가게 상인'},
 hat_hunter:{n:'사냥꾼 모자',ic:'lk_hat_hunter',ty:'res',eq:'hat',one:1,p:3500,d:'탄퍼짐이 절반으로 줄고, 느려짐·독에 걸리지 않아요 — 사냥꾼 상점 상인'},
 hat_farmer:{n:'농부 모자',ic:'lk_hat_farmer',ty:'res',eq:'hat',one:1,p:3000,d:'씨앗으로 키운 것을 거둘 때 늘 2개씩 — 식물 가게 상인'},
 /* 몹 전리품(값은 임시, 사냥꾼 상점 초록 자판기가 비싸게 사요) */
 tr_ptar:{n:'흰뇌조 깃털',ic:'r94_tr_ptar',ty:'res',trophy:1,p:60,d:'흰뇌조의 하얀 겨울 깃털 (전리품)'},
 tr_caper:{n:'큰뇌조 깃털',ic:'r94_tr_caper',ty:'res',trophy:1,p:90,d:'큰뇌조의 흰 점 꼬리깃 (전리품)'},
 tr_peac:{n:'공작 깃털',ic:'r94_tr_peac',ty:'res',trophy:1,p:150,d:'눈무늬가 있는 공작새 꼬리깃 (전리품)'},
 tr_toad:{n:'독샘',ic:'r94_tr_toad',ty:'res',trophy:1,p:220,d:'독두꺼비의 빛나는 독샘 (전리품)'},
 tr_guard:{n:'수호자의 심장석',ic:'r94_tr_guard',ty:'res',trophy:1,p:900,d:'파수꾼 가슴에서 빛나던 이끼 낀 돌 (전리품)'},
 tr_crab:{n:'거대 집게',ic:'r94_tr_crab',ty:'res',trophy:1,p:3000,d:'거대 동굴게의 커다란 집게 (전리품)'},
 tr_minic:{n:'작은 게 껍데기',ic:'r94_tr_minic',ty:'res',trophy:1,p:40,d:'미니 동굴게의 산호빛 껍데기 (전리품)'},
 tr_hunter:{n:'사냥꾼 인식표',ic:'r94_tr_hunter',ty:'res',trophy:1,p:400,d:'설원 사냥꾼이 목에 걸던 은빛 인식표 (전리품)'}});
/* 뇌조고기 = 예전 '고기'(이제 뇌조만 떨어뜨려요, 모닥불에 구워 먹어요) */
if(ITEMS.meat){ITEMS.meat.n='뇌조고기';ITEMS.meat.d='뇌조에게서 얻은 고기. 모닥불에 구워 먹어요'}
if(ITEMS.gr_meat)ITEMS.gr_meat.n='구운 뇌조고기';if(ITEMS.ss_meat)ITEMS.ss_meat.n='양념 구운 뇌조고기';
const R94TR={m86_ptar:[['tr_ptar',1,2],['meat',1,2]],m86_caper:[['tr_caper',1,2],['meat',1,2]],m86_peac:[['tr_peac',1,2]],m86_toad:[['tr_toad',1,2]],
 m86_guard:[['tr_guard',1,2]],m86_crab:[['tr_crab',1,2]],m86_minic:[['tr_minic',1,2]],snowHunter:[['tr_hunter',1,2]]};
for(const k in ENEMY){ENEMY[k].loot=[];if(ENEMY[k].coin)ENEMY[k].coin=0}   /* 동전·옛 전리품 없음 — 쓰러진 뒤 R94TR만 */

/* ================= ① 특수 보급지 ================= */
const SX94={arena:6,wh:3};
if(typeof NOB_N!=='undefined')NOB_N.sx94='특수 보급지';
if(typeof PLACES!=='undefined'){for(const i of[6,3]){const q=SUPPLY_SITES[i];if(q)PLACES.push({k:'sx94_'+i,n:i===6?'투기장 특수 보급지':'설원 창고 특수 보급지',x:q[0],z:q[1],c:'#ff7a3d'})}}
{const _bn=buildNoBuild;buildNoBuild=function(){_bn.apply(this,arguments);for(const n of NOB){if(n.k!=='sup')continue;for(const i of[6,3]){const q=SUPPLY_SITES[i];if(q&&Math.abs(q[0]-n.x)<.6&&Math.abs(q[1]-n.z)<.6)n.k='sx94'}}}}
/* --- 투기장 --- */
const AR94={A:16.5,B:12.5,T:1.1,gd:.15,st:.2,n:30};   /* 바깥 벽 가운데 타원 반지름·두께, 문 각도 반폭(라디안), 관중석 끝 여유 */
function ar94Frame(parts,mx,y,mz,r){const g=mg(parts);g.applyMatrix4(new THREE.Matrix4().makeRotationY(r).setPosition(mx,y,mz));return g}
function ar94Arcs(){const g=AR94.gd,PI=Math.PI;return[[PI/2+g,3*PI/2-g],[3*PI/2+g,5*PI/2-g]]}
const ar94P=(t,d=0)=>[(AR94.A-d)*Math.cos(t),(AR94.B-d)*Math.sin(t)];
const ar94H=t=>1.15+3.35*r94Sm(.22,-.38,Math.sin(t));
function ar94Geo(){const C={st:0xdcbc8c,st2:0xe9d6ad,dk:0x6b543f,cap:0xceab7a,sand:0xe7cc95,sand2:0xd5b47c,red:0xb5332c,gold:0xe3b33f,wood:0x8a5a33,wood2:0xa8743f,iron:0x4a4c52,cream:0xf2e6c8};
 const p=[],A=AR94.A,B=AR94.B,T=AR94.T;
 /* 바닥 모래 + 안쪽 흰 선 + 가운데 단 */
 p.push(pt(cyl(1,1,.04,56),C.sand,[0,.02,0],0,[A-.4,1,B-.4]),pt(cyl(1,1,.045,56),C.sand2,[0,.024,0],0,[A-3.6,1,B-3.6]),pt(cyl(1,1,.05,56),C.sand,[0,.027,0],0,[A-3.85,1,B-3.85]));
 p.push(pt(cyl(2.75,2.9,.14,32),C.st,[0,.07,0]),pt(cyl(2.45,2.45,.16,32),C.st2,[0,.08,0]),pt(cyl(1.55,1.55,.17,32),C.red,[0,.085,0]),pt(cyl(.6,.6,.18,20),C.gold,[0,.09,0]));
 for(let k=0;k<8;k++){const a=k/8*Math.PI*2;p.push(pt(lkRb(.5,.06,.18,.03,.02),C.gold,[Math.cos(a)*2.05,.17,Math.sin(a)*2.05],[0,-a,0]))}
 /* 벽 */
 for(const [t0,t1] of ar94Arcs()){const N=AR94.n;for(let i=0;i<N;i++){const ta=t0+(t1-t0)*i/N,tb=t0+(t1-t0)*(i+1)/N,tm=(ta+tb)/2,[ax,az]=ar94P(ta),[bx,bz]=ar94P(tb),L=Math.hypot(bx-ax,bz-az)+.06,r=Math.atan2(-(bz-az),bx-ax),h=ar94H(tm),mx=(ax+bx)/2,mz=(az+bz)/2,q=[];
   q.push(pt(box(L,h+.5,T),i%2?C.st:0xd6b585,[0,(h-.5)/2,0]),pt(lkRb(L+.1,.22,T+.24,.05,.03),C.cap,[0,h+.06,0]));
   if(h>3){q.push(pt(box(L*.62,h*.48,.08),C.dk,[0,h*.3,T/2+.01]),pt(new THREE.CylinderGeometry(L*.31,L*.31,.09,14,1,false,0,Math.PI),C.dk,[0,h*.54,T/2+.012],[Math.PI/2,0,Math.PI/2]),
     pt(lkRb(L*.74,.12,.16,.03,.02),C.st2,[0,h*.06+.05,T/2+.06]),pt(lkRb(.2,h*.9,.18,.04,.02),C.st2,[L/2,h*.46,T/2+.04]),pt(lkRb(L+.08,.16,.16,.03,.02),C.st2,[0,h*.78,T/2+.05]));
    for(let c=0;c<3;c++)q.push(pt(lkRb(L/3.6,.3,T+.1,.03,.02),C.cap,[-L/3+c*L/3,h+.32,0]));                     /* 위 성가퀴 */
    if(i%3===1)q.push(pt(cyl(.035,.035,1.9,6),C.iron,[0,h+1.05,0]),pt(box(.05,1.0,.62),C.red,[0,h+1.35,.33]),pt(box(.055,.12,.64),C.gold,[0,h+.92,.33]));   /* 깃발 */
    if(i%5===2)q.push(pt(box(L*.5,1.5,.04),C.red,[0,h*.62,T/2+.1]),pt(box(L*.52,.12,.05),C.gold,[0,h*.62+.72,T/2+.11]),pt(cyl(.2,.2,.05,12),C.gold,[0,h*.6,T/2+.13],[Math.PI/2,0,0]))}   /* 걸린 깃발 */
   else q.push(pt(lkRb(.26,h+.5,T+.18,.04,.02),C.st2,[L/2,(h-.5)/2+.02,0]));
   p.push(ar94Frame(q,mx,0,mz,r))}}
 /* 관중석(북쪽 반, 벽 안쪽 계단 셋) */
 for(const [t0,t1] of ar94Arcs()){const N=AR94.n;for(let i=0;i<N;i++){const ta=t0+(t1-t0)*i/N,tb=t0+(t1-t0)*(i+1)/N,tm=(ta+tb)/2;if(Math.sin(tm)>-.3||Math.abs(tm-3*Math.PI/2)<AR94.gd+AR94.st)continue;
   const [ax,az]=ar94P(ta,T/2+1.35),[bx,bz]=ar94P(tb,T/2+1.35),L=Math.hypot(bx-ax,bz-az)*1.12+.05,r=Math.atan2(-(bz-az),bx-ax),[mx,mz]=ar94P(tm,0),q=[];
   for(let k=0;k<3;k++){const hk=(3-k)*.5,zo=T/2+.45+k*.9;q.push(pt(box(L*(1-k*.06),hk,.92),k%2?0xcfae7f:C.st,[0,hk/2,zo]),pt(box(L*(1-k*.06),.07,.3),k%2?C.wood:C.wood2,[0,hk+.035,zo+.2]))}
   p.push(ar94Frame(q,mx,0,mz,r))}}
 /* 북문: 탑 둘 + 아치 + 들어 올린 쇠창살 */
 {const g=AR94.gd,PI=Math.PI;for(const s of[-1,1]){const t=3*PI/2+s*(g+.06),[x,z]=ar94P(t);p.push(pt(lkRb(2.1,6.1,2.1,.08,.04),C.st2,[x,2.65,z]),pt(lkRb(2.4,.3,2.4,.06,.03),C.cap,[x,5.75,z]));
   for(const [a,b] of[[-1,-1],[-1,1],[1,-1],[1,1]])p.push(pt(lkRb(.5,.45,.5,.04,.02),C.cap,[x+a*.85,6.1,z+b*.85]));p.push(pt(box(.6,1.2,.05),C.dk,[x,3.8,z+1.06]),pt(new THREE.CylinderGeometry(.3,.3,.06,12,1,false,0,PI),C.dk,[x,4.4,z+1.07],[PI/2,0,PI/2]));
   p.push(pt(cyl(.04,.04,2.2,6),C.iron,[x,7.2,z]),pt(box(.05,1.0,.8),C.red,[x,7.55,z+.42],[0,PI/2,0]))}
  const [x0,z0]=ar94P(3*PI/2-g-.06),[x1]=ar94P(3*PI/2+g+.06),zg=-AR94.B;p.push(pt(lkRb(x1-x0+.4,.9,1.6,.08,.04),C.st2,[0,4.75,zg]),pt(lkRb(x1-x0+.6,.28,1.8,.06,.03),C.cap,[0,5.3,zg]));
  for(let k=0;k<9;k++){const a=k/8*PI,rx=(x1-x0)/2-.35;p.push(pt(lkRb(.5,.34,1.5,.05,.03),k%2?C.st:C.st2,[Math.cos(a)*rx,3.35+Math.sin(a)*1.05,zg],[0,0,a-PI/2]))}
  for(let k=-3;k<=3;k++)p.push(pt(cyl(.045,.045,.9,6),C.iron,[k*.55,4.05,zg+.55]));p.push(pt(box(3.8,.08,.08),C.iron,[0,3.65,zg+.55]),pt(box(1.6,.5,.06),C.cream,[0,4.75,zg+.82]))}
 /* 남문: 기둥 둘 + 나무 아치 */
 {const g=AR94.gd,PI=Math.PI;for(const s of[-1,1]){const [x,z]=ar94P(PI/2+s*(g+.02));p.push(pt(lkRb(.85,2.5,.85,.06,.03),C.st2,[x,1.2,z]),pt(lkRb(1.05,.22,1.05,.05,.03),C.cap,[x,2.5,z]),pt(new THREE.SphereGeometry(.28,14,10),C.gold,[x,2.86,z]))}
  const [xa,za]=ar94P(PI/2-g-.02),[xb]=ar94P(PI/2+g+.02);p.push(pt(lkRb(Math.abs(xb-xa)+.6,.26,.3,.05,.03),C.wood,[0,3.0,za]),pt(lkRb(Math.abs(xb-xa)+.3,.16,.26,.04,.02),C.red,[0,3.2,za]))}
 return mg(p)}
function ar94PropsGeo(){const C={wood:0x8a5a33,wood2:0xb07a44,iron:0x4a4c52,st:0xdcbc8c,st2:0xe9d6ad,red:0xb5332c,blue:0x3a6fb0,gold:0xe3b33f,straw:0xe0c070,sack:0xcdb48a,cream:0xf2e6c8},P={};
 /* 화로 */
 P.braz=[pt(cyl(.36,.48,.95,12),C.st,[0,.47,0]),pt(lkRb(.9,.12,.9,.05,.03),C.st2,[0,.98,0]),pt(cyl(.55,.32,.34,14),C.iron,[0,1.2,0]),pt(cyl(.5,.5,.06,14),0x2a2a2e,[0,1.34,0])];
 for(let k=0;k<4;k++){const a=k/4*Math.PI*2+.4;P.braz.push(pt(cone(.07,.25,5),C.iron,[Math.cos(a)*.5,1.42,Math.sin(a)*.5]))}
 /* 무기 걸이(창·칼·방패) */
 P.rack=[pt(lkRb(.14,1.5,.14,.04,.02),C.wood,[-1.0,.75,0]),pt(lkRb(.14,1.5,.14,.04,.02),C.wood,[1.0,.75,0]),pt(lkRb(2.2,.12,.16,.04,.02),C.wood2,[0,1.35,0]),pt(lkRb(2.2,.1,.14,.04,.02),C.wood2,[0,.35,0])];
 for(const x of[-.7,-.35,0]){P.rack.push(pt(cyl(.03,.03,2.0,6),C.wood2,[x,1.05,.08],[.12,0,0]),pt(cone(.06,.28,4),0xc9ccd2,[x,2.08,.2],[.12,0,0]))}
 for(const x of[.35,.65]){P.rack.push(pt(lkRb(.08,1.0,.025,.02,.01),0xd6d9de,[x,.95,.1],[.1,0,0]),pt(lkRb(.3,.06,.06,.02,.01),C.gold,[x,.42,.07]),pt(lkRb(.06,.24,.06,.02,.01),C.wood,[x,.27,.05]))}
 for(const [x,c] of[[-.5,C.red],[.55,C.blue]]){P.rack.push(pt(cyl(.42,.42,.07,18),c,[x,.62,.32],[Math.PI/2-.25,0,0]),pt(cyl(.13,.13,.1,12),C.gold,[x,.63,.36],[Math.PI/2-.25,0,0]),pt(new THREE.TorusGeometry(.4,.035,6,22),C.gold,[x,.62,.33],[-.25,0,0]))}
 /* 연습 허수아비 */
 P.dum=[pt(cyl(.07,.08,1.9,8),C.wood,[0,.95,0]),pt(cyl(.3,.26,.8,12),C.straw,[0,1.25,0]),pt(new THREE.SphereGeometry(.24,12,10),C.sack,[0,1.86,0]),pt(cyl(.05,.05,1.3,6),C.wood,[0,1.45,0],[0,0,Math.PI/2]),pt(cyl(.32,.32,.04,16),C.red,[0,1.25,.27],[Math.PI/2,0,0]),pt(cyl(.15,.15,.05,12),C.cream,[0,1.25,.29],[Math.PI/2,0,0]),pt(cyl(.32,.36,.12,12),C.wood,[0,.06,0])];
 /* 통·상자 */
 P.barr=[pt(cyl(.32,.32,.8,14),C.wood2,[0,.4,0]),pt(cyl(.335,.335,.06,14),C.iron,[0,.15,0]),pt(cyl(.335,.335,.06,14),C.iron,[0,.65,0]),pt(cyl(.32,.32,.8,14),C.wood,[.7,.4,.15]),pt(cyl(.335,.335,.06,14),C.iron,[.7,.65,.15]),pt(lkRb(.7,.6,.7,.04,.03),C.wood2,[-.2,.3,.75]),pt(lkRb(.72,.08,.08,.02,.01),C.wood,[-.2,.6,1.1])];
 const out={};for(const k in P)out[k]=r94Put('ar94_'+k,P[k],38);return out}
function sx94Arena(s){if(!GEO.pl_spcrate&&typeof plGeoParts==='function')plGeoParts();const X=s.x,Z=s.z,Y=hAt(X,Z)-.02,A=AR94.A,B=AR94.B,T=AR94.T;
 if(!GEO.ar94_main){const g=ar94Geo();lkSmooth(g,30);GEO.ar94_main=g;ar94PropsGeo()}
 const m=plAdd(GEO.ar94_main,X,Y,Z,0);m.userData.layoutName='투기장';m.receiveShadow=true;
 const bl=[],seg=(a,b,th)=>sx77Seg(bl,X+a[0],Z+a[1],X+b[0],Z+b[1],th),blk=(lx,lz,hx,hz,r=0)=>bl.push(addStruct({t:PLB(hx,hz),x:X+lx,z:Z+lz,r,hp:1e9}));
 /* 벽(문 둘만 비움) */
 for(const [t0,t1] of ar94Arcs()){const N=AR94.n;for(let i=0;i<N;i++){const a=ar94P(t0+(t1-t0)*i/N),b=ar94P(t0+(t1-t0)*(i+1)/N);seg(a,b,.6)}}
 /* 관중석 안쪽 가장자리 + 끝 막이 */
 const ST=[[Math.PI+.18,3*Math.PI/2-AR94.gd-AR94.st],[3*Math.PI/2+AR94.gd+AR94.st,2*Math.PI-.18]];
 for(const [t0,t1] of ST){const N=16;for(let i=0;i<N;i++){const a=ar94P(t0+(t1-t0)*i/N,T/2+1.3),b=ar94P(t0+(t1-t0)*(i+1)/N,T/2+1.3);seg(a,b,1.5)}}   /* 관중석 띠 전체를 막아요(갇힌 칸 없게) */
 /* 북문 탑 */
 for(const sg of[-1,1]){const [x,z]=ar94P(3*Math.PI/2+sg*(AR94.gd+.06));blk(x,z,1.05,1.05)}
 for(const sg of[-1,1]){const [x,z]=ar94P(Math.PI/2+sg*(AR94.gd+.02));blk(x,z,.45,.45)}
 /* 소품 */
 const prop=(k,lx,lz,ry,hx,hz)=>{const o=plAdd(GEO['ar94_'+k],X+lx,hAt(X+lx,Z+lz)-.02,Z+lz,ry);o.userData.layoutName='투기장 소품';if(hx)blk(lx,lz,hx,hz,ry);return o};
 const BZ=[[-10.4,-3.6],[10.4,-3.6],[-11.2,4.6],[11.2,4.6]];
 for(const [x,z] of BZ){prop('braz',x,z,0,.5,.5);const Gp=new THREE.Group();Gp.position.set(X+x,hAt(X+x,Z+z)+1.33,Z+z);scene.add(Gp);try{lkFlames(Gp,0,.62)}catch(e){}}
 prop('rack',-6.2,-6.4,0,1.15,.4);prop('rack',6.2,-6.4,0,1.15,.4);
 prop('dum',-6.4,6.3,.3,.35,.35);prop('dum',-4.2,7.1,-.2,.35,.35);prop('barr',7.2,6.6,-.4,1.1,.9);prop('barr',-9.6,.6,.8,1.1,.9);
 /* 특수 보급 상자 둘(가운데 단) */
 {const C=[[-1.35,.1,.12],[1.35,-.1,-.12]];s.cr=[];C.forEach(([x,z,r],i)=>{const c=addStruct({t:'spsupply',x:X+x,z:Z+z,r,yo:.19});c.li='sx94a_'+i;s.cr.push(c)})}
 /* 간판(남문 밖) + 밤 불빛 */
 try{const sg=plSignText('⚔ 투기장 · 특수 보급',4.2,.5);sg.position.set(X,hAt(X,Z+B)+3.0,Z+B+.2);scene.add(sg)}catch(e){}
 for(const sg of[-1,1]){const [x,z]=ar94P(Math.PI/2+sg*(AR94.gd+.02)),l=glow(0xffc46a,2.8,.6);l.position.set(X+x,Y+3.1,Z+z);l.visible=false;scene.add(l);if(typeof PLAMPS!=='undefined')PLAMPS.push(l)}
 m.userData.layoutBlocks=bl;CLEARS.push([X,Z,A+3]);
 const posts=[];for(let k=0;k<36;k++){const [x,z]=ar94P(k/36*Math.PI*2);posts.push([X+x,Z+z])}
 SPF.push({i:s.i,x:X,z:Z,th:Math.PI,m:1,theme:'투기장',hx:A,hz:B,posts,mesh:m,cols:0,special:1})}
/* --- 설원 창고 --- */
const WH94={hx:12,hz:9};
function sx94WhGeo(){const g=sx77WhGeo(WH94.hx,WH94.hz),HX=WH94.hx,HZ=WH94.hz,EV=3.6;
 /* 지붕 위 눈 + 처마 고드름 */
 const r=g.roof;if(!r.attributes.normal)r.computeVertexNormals();const N=r.attributes.normal,Cc=r.attributes.color,sw=new THREE.Color(0xf3f7fb);
 for(let i=0;i<N.count;i++)if(N.getY(i)>.45){const c=new THREE.Color(Cc.getX(i),Cc.getY(i),Cc.getZ(i)).lerp(sw,.9);Cc.setXYZ(i,c.r,c.g,c.b)}
 const ic=[];for(const zs of[1,-1])for(let k=0;k<26;k++){const x=-HX+.3+k*(2*HX-.6)/25,L=.18+.32*((k*7)%5)/4;ic.push(pt(cone(.06,L,5),0xdff0fa,[x,EV-.05-L/2,zs*(HZ+.42)],[Math.PI,0,0]))}
 g.roof=mg([r,...ic]);
 return g}
function sx94Wh(s){if(!GEO.pl_spcrate&&typeof plGeoParts==='function')plGeoParts();const HX=WH94.hx,HZ=WH94.hz,key='spwh94',DW=SX77_DW,th=0;
 if(!GEO[key+'_base']){const g=sx94WhGeo();for(const k in g){GEO[key+'_'+k]=g[k];if(k!=='roof')try{lkAO(g[k],.5,1)}catch(e){}}}
 const c=Math.cos(th),sn=Math.sin(th),W=(lx,lz)=>[s.x+lx*c+lz*sn,s.z-lx*sn+lz*c],y=hAt(s.x,s.z)-.03,b=mesh(GEO[key+'_base'],MATT);b.position.set(s.x,y,s.z);b.rotation.y=th;b.userData.layoutName='설원 창고';scene.add(b);
 const mk=k=>{const mt=MATT.clone();const m=mesh(GEO[key+'_'+k],mt);b.add(m);m.userData.mt=mt;return m},parts={};for(const k of['roof','front','back','left','right'])parts[k]=mk(k);
 let sign=null;try{sign=plSignText('❄ 특수 보급 창고',2.6,.44);sign.position.set(-(DW+HX)/2,2.3,HZ+.1);b.add(sign);sign.material.transparent=true}catch(e){}
 const bl=[],seg=(a,bb,t)=>{const A=W(a[0],a[1]),Bp=W(bb[0],bb[1]);sx77Seg(bl,A[0],A[1],Bp[0],Bp[1],t)},box2=(lx,lz,hx,hz,r=0)=>{const [x,z]=W(lx,lz);bl.push(addStruct({t:PLB(hx,hz),x,z,r:r+th,hp:1e9}))};
 seg([-HX,-HZ+.07],[HX,-HZ+.07],.16);for(const sx of[-1,1]){seg([sx*(HX-.07),-HZ],[sx*(HX-.07),HZ],.16);seg([sx*DW,HZ-.07],[sx*HX,HZ-.07],.16)}
 {const w=sx77Nb(HX)*2.05/2;seg([-w,-HZ+.5],[w,-HZ+.5],.42)}
 for(const sx of[-1,1])seg([sx*(HX-.55),-HZ+2.9],[sx*(HX-.55),-HZ+7.0],.42);
 box2(0,-HZ+2.8,.72,.62);box2(-(HX-2.6),HZ-3.0,.62,1.15);box2(HX-1.05,HZ-1.17,.95,1.02);
 /* 특수 보급 상자 둘 */
 {const C=[[-3.0,0,.15],[3.0,.2,-.18]];s.cr=[];C.forEach(([x,z,r],i)=>{const [X2,Z2]=W(x,z),q=addStruct({t:'spsupply',x:X2,z:Z2,r:r+th});q.li='sx94w_'+i;s.cr.push(q)})}
 /* 바깥: 눈 더미·신호등·등·눈사람 */
 {const p=[];const lump=(lx,lz,sc)=>{const [x,z]=W(lx,lz),h=hAt(x,z);p.push(pt(ico(.5,1),0xf2f6fa,[x-s.x,h-y+.05,z-s.z],0,sc))};
  for(let k=0;k<12;k++){const t=k/11;lump(-HX-.5,-HZ+t*2*HZ,[1.2,.5+((k*3)%4)*.12,1.6]);lump(HX+.5,-HZ+t*2*HZ,[1.2,.45+((k*5)%4)*.12,1.6])}
  for(let k=0;k<10;k++){const t=k/9;lump(-HX+t*2*HX,-HZ-.55,[1.6,.5+((k*7)%4)*.1,1.1])}
  for(const sx of[-1,1])for(let k=0;k<4;k++)lump(sx*(DW+1.2+k*2.3),HZ+.6,[1.3,.4+k%2*.15,.9]);
  const g=mg(p);lkSmooth(g,50);const sm=plAdd(g,s.x,y,s.z,0);sm.userData.layoutName='설원 창고 눈'}
 {const [x,z]=W(DW+1.2,HZ+1.4);addStruct({t:'spbeacon',x,z,r:0,hp:1e9});const l=glow(0xff8a3d,3.6,.7);l.position.set(x,hAt(x,z)+3.25,z);l.visible=false;scene.add(l);if(typeof PLAMPS!=='undefined')PLAMPS.push(l)}
 if(GEO.dc_snowman){const [x,z]=W(-HX-2.4,HZ+2.2);plAdd(GEO.dc_snowman,x,hAt(x,z),z,.4);box2(-HX-2.4,HZ+2.2,.5,.5)}
 CLEARS.push([s.x,s.z,Math.hypot(HX,HZ)+2.5]);b.userData.layoutBlocks=bl;
 SPWH.push({s,b,roof:parts.roof,front:parts.front,parts,sign,op:1,hx:HX,hz:HZ,v:94});
 const posts=[[-HX,-HZ],[HX,-HZ],[HX,HZ],[-HX,HZ]].map(([a,bq])=>W(a,bq));
 SPF.push({i:s.i,x:s.x,z:s.z,th,m:1,theme:'설원 창고',hx:HX,hz:HZ,posts,mesh:b,cols:0,special:1})}
{const _bb=spBigBuild;spBigBuild=function(s){if(s.i===SX94.arena)return sx94Arena(s);return _bb.apply(this,arguments)}}
{const _sb=spBuild;spBuild=function(s){if(s.i===SX94.wh)return sx94Wh(s);return _sb.apply(this,arguments)}}

/* ================= ② 보급 아이템 표 ================= */
const R94NO=new Set(['coin','ammoS','rod3','charm','meat','hat_fisher','hat_hunter','hat_farmer']);   /* 일반 보급에 안 나오는 것(그 밖에 날물고기·식물·음식·전리품) */
function r94SpecialIds(){const K=Object.keys(ITEMS);
 return['ammo100',...K.filter(k=>/^gkit_/.test(k)),'kit_floor2','kit_wiring','kit_power','chainsaw',...K.filter(k=>/^att_/.test(k)),'pick_elec',...K.filter(k=>ITEMS[k].ty==='gun'&&k!=='crossbow'),
  'vodka','rod_lucky','shoes_boot','shoes_mil','shoes_light','shoes_rainbow','bag_travel','bag_mil','turret_auto','kit_mboat','kit_bench2','hat_plunder','hat_lumber','hat_combat','hat_pumpkin'].filter(k=>k==='ammo100'||ITEMS[k])}
const r94CookedFish=id=>{const m=/^(?:c|ss_)(f_.+)$/.exec(id);return!!(m&&FISHD[m[1]]&&!FISHD[m[1]].old)};
function r94NormIds(){const sp=new Set(r94SpecialIds());sp.delete('chainsaw');const pl=new Set(PLANTS.map(q=>q.id));
 const out=Object.keys(ITEMS).filter(id=>{const it=ITEMS[id];if(!it||sp.has(id)||R94NO.has(id)||it.old||it.trophy||it.nov||it.hide94||id==='rbox')return false;
  if(it.ty==='fish'||it.ty==='plant'||pl.has(id)||/^mush/.test(id))return false;
  if(it.ty==='food'&&!r94CookedFish(id))return false;
  if(r94CookedFish(id)&&!it.n)return false;
  if(it.b&&BUILDS[it.b]&&BUILDS[it.b].hide)return false;
  if(typeof ICON!=='undefined'&&ICON&&!ICON[id]&&!it.ic&&!it.txt)return false;
  return true});out.push('ammo_pk');return out}
const r94Qty=id=>{const it=ITEMS[id];if(id==='arrow')return 10;if(it.one||it.eq||/^(gkit_|kit_|att_)/.test(id))return 1;if(it.ty==='res')return r94I(1,3);return 1};
lootGen=function(s){const d=sdef(s),sp=d.loot===4,pool=sp?r94SpecialIds():r94NormIds(),n=sp?r94I(1,4):r94I(1,6),o={},left=[...pool];
 for(let tries=0;Object.keys(o).length<n&&left.length&&tries<80;tries++){const id=left.splice(Math.floor(Math.random()*left.length),1)[0];
  if(id==='ammo100'){o.ammoS=100;continue}if(id==='ammo_pk'){o.ammoS=Math.random()<.5?25:50;continue}
  const it=ITEMS[id];if(!it)continue;if(it.one&&invN(id)>0)continue;o[id]=(o[id]||0)+(sp?1:r94Qty(id))}
 return o};
mainlandSupply=function(){return false};   /* 94차: 상자 속 아이템은 위 표 그대로(예전 '본섬 보급은 고급 품목 빼기' 규칙은 이 표로 바뀜) */

/* ================= ③ 군장 ================= */
if(typeof DC_BAG!=='undefined')DC_BAG.add.bag_mil=20;
{const _bs=bufSpeed;bufSpeed=function(){const v=_bs.apply(this,arguments);return (typeof eqGet==='function'&&S&&S.eq&&eqGet('bag')==='bag_mil'&&invN('bag_mil')>0)?Math.max(.1,v-.25):v}}
{const _s=eqSet;eqSet=function(slot,id){if(slot==='bag'&&typeof DC_BAG!=='undefined'){const cur=eqGet('bag'),nb=DC_BAG.base+((id&&DC_BAG.add[id])||0);if(cur&&cur!==id&&bagList().length>nb){toast(`🎒 ${ITEMS[id]?ITEMS[id].n:'가방'}으로 바꾸면 ${nb}칸이 돼요 — 먼저 ${bagList().length-nb}칸을 비워요`);sfx(240,.06,'square',.03);return}}return _s.apply(this,arguments)}}

/* ================= ④ 낚시 ================= */
/* 새 물고기 9종(넙치는 예전 물고기를 다시 써요) */
{const NF=[
  {id:'f_smelt',n:'빙어',g:0,k:'anch',str:1,p:40,food:12,cm:[8,15],back:0x8fb6b4,belly:0xf1f6f6,len:.46,h:.11,w2:.08},
  {id:'f_achar',n:'북극곤들매기',g:1,k:'trout',str:3,p:260,food:30,cm:[35,70],back:0x51604c,belly:0xe5683a,len:.9,h:.27,w2:.17},
  {id:'f_mola',n:'개복치',g:3,k:'mola',str:5,p:1800,food:70,cm:[150,300],back:0x8f9aa3,belly:0xdde3e6,len:1.25,h:1.1,w2:.28},
  {id:'f_bass',n:'농어',g:0,k:'bass',str:2,p:110,food:28,cm:[40,90],back:0x5e6b62,belly:0xe9ece6,len:.95,h:.3,w2:.19},
  {id:'f_squid',n:'오징어',g:1,k:'squid',str:3,p:230,food:24,cm:[25,50],back:0xe39a8e,belly:0xf6d3c8,len:.85,h:.22,w2:.22,cn:'구운 오징어'},
  {id:'f_mack',n:'고등어',g:1,k:'mack',str:3,p:220,food:28,cm:[30,45],back:0x2f6f74,belly:0xe8eef0,len:.85,h:.24,w2:.17},
  {id:'f_redcat',n:'붉은메기',g:2,k:'cat',str:4,p:750,food:46,cm:[60,130],back:0xa1453a,belly:0xe9c2a6,len:1.15,h:.26,w2:.3},
  {id:'f_gtrout',n:'황금송어',g:3,k:'trout',str:5,p:1700,food:55,cm:[50,90],back:0xd8a033,belly:0xf8e08e,len:.95,h:.28,w2:.18}];
 const hal=FISHD.f_halibut;if(hal){delete hal.old;hal.g=1;hal.k='flat';hal.str=3;hal.p=320;hal.h=.14;hal.w2=.55;hal.len=.95}
 for(const f of NF){FISH.push(f);FISHD[f.id]=f;FISH_LIST.push(f)}if(hal)FISH_LIST.push(hal);
 for(const f of[...NF,...(hal?[hal]:[])]){const gtag=`[${FGRADE[f.g][0]}] `;ITEMS[f.id]={n:f.n,ic:f.id,ty:'fish',food:6,p:f.p,d:`${gtag}${f.g>=3?'전설의 물고기! ':''}날로는 못 먹어요. 모닥불에 구우면 에너지 +${(f.food/10).toFixed(1).replace('.0','')}칸`};
  ITEMS['c'+f.id]={n:f.cn||'구운 '+f.n,ic:'c'+f.id,ty:'food',food:f.food,p:Math.round(f.p*1.5),d:`잘 익힌 ${f.n}. 에너지 +${(f.food/10).toFixed(1).replace('.0','')}칸`};
  const g=ITEMS['c'+f.id],fs=Math.round(g.food*1.5);ITEMS['ss_'+f.id]={n:'양념 '+g.n,ty:'food',food:fs,p:Math.round(g.p*1.5),ic:'c'+f.id,d:'향신료를 넣어 구운 것. 에너지 +'+(fs/10).toFixed(1).replace('.0','')+'칸'}}
 FISH_LIST.sort((a,b)=>(a.g-b.g)||(a.p-b.p))}
/* 구역: 겨울(W)·공작새 섬(P)·가을(F) 더하기, 본섬 둘레 해안(B)에서 연어 빼기 */
FISH_ZONES.B.t=[['f_trout',27.34],['f_anch',27.33],['f_herring',27.33],['f_flying',18]];
FISH_ZONES.B.e='🏝';FISH_ZONES.A.e='🗼';
FISH_ZONES.W={n:'겨울 바다',e:'❄',R:.85,t:[['f_smelt',82],['f_achar',15],['f_mola',3]]};
FISH_ZONES.P={n:'공작새 섬 바다',e:'🦚',R:.85,t:[['f_bass',75],['f_squid',12.5],['f_halibut',12.5]]};
FISH_ZONES.F={n:'가을 바다',e:'🍁',R:.85,t:[['f_salmon',60],['f_mack',25],['f_redcat',12],['f_gtrout',3]]};
FISH_ZK.length=0;FISH_ZK.push('B','W','P','F','A');
const FP94=[[525,920],[529,917],[484,873],[470,853],[466,856],[461,859],[441,888],[503,110],[498,107],[478,103],[442,142],[472,148],[192,191],[197,188],[219,150],[217,143],[108,130],
 [150,900],[146,904],[144,909],[153,895],[155,850],[155,843],[152,811],[58,839],[47,812],[64,777],[63,726],[99,940],[94,941],[54,913],[853,335],[849,336],[945,243],[962,179],[900,153],[875,22],[869,23],[627,135],[617,161],[642,219]];
const FP94_B0=FISH_PTS_B.length;for(const q of FP94)FISH_PTS_B.push([q[0],q[1]]);
const FP94_PEAC=['거북섬','갈매기섬'];
function fp94Zone(x,z){let I=null;for(let r=0;r<=48&&!I;r+=3)for(let a=0;a<16;a++){const X=x+Math.cos(a*.3927)*r,Z=z+Math.sin(a*.3927)*r;if(hAt(X,Z)>.3){I=islAt(X,Z);if(I)break}}
 const n=I&&I.n;if(!n)return'B';if(typeof WNT_NAMES!=='undefined'&&WNT_NAMES.includes(n))return'W';if(typeof AUT_NAMES!=='undefined'&&AUT_NAMES.includes(n))return'F';if(FP94_PEAC.includes(n))return'P';return'B'}
{const _fi=fishSpotsInit;fishSpotsInit=function(){const had=FSP.length;_fi.apply(this,arguments);if(had||!FSP.length)return;const nA=FISH_PTS_A.length;
  FSP.forEach((s,i)=>{if(s.zone==='A')return;const j=i-nA;if(j>=FP94_B0)s.lb='새 포인트 '+(j-FP94_B0+1);s.zone=fp94Zone(s.x,s.z)});FD94.ld=null}}
/* 낚싯대를 던진 순간 1~3분 뒤 사라짐이 정해지고, 사라지면 2~3분 뒤 같은 자리에 다시 생겨요. 행운의 낚싯대로 던지면 안 정해져요 */
const FD94={die:[60,180],back:[120,180],hid:[],t:0};
function fd94Save(){S.fd94={d:{},h:{}};for(const s of FSP)if(s.dieAt)S.fd94.d[s.lb]=s.dieAt;for(const q of FD94.hid)S.fd94.h[q.s.lb]=q.back}
function fd94Load(){const o=S.fd94;if(!o)return;const now=Date.now();for(const s of[...FSP]){if(o.h&&o.h[s.lb]>now){fd94Hide(s,o.h[s.lb])}else if(o.d&&o.d[s.lb])s.dieAt=o.d[s.lb]}}
function fd94Hide(s,back){const i=FSP.indexOf(s);if(i<0)return;FSP.splice(i,1);FD94.hid.push({s,back:back||Date.now()+r94R(FD94.back[0],FD94.back[1])*1000});delete s.dieAt;
 if(typeof fishing!=='undefined'&&fishing&&fishing.spot===s){endFish('🐟 물고기 떼가 떠났어요');}fd94Save()}
function fd94Tick(dt){if(FD94.ld!==S&&FSP.length){FD94.ld=S;for(const q of FD94.hid)FSP.push(q.s);FD94.hid.length=0;for(const q of FSP)delete q.dieAt;fd94Load()}FD94.t-=dt;if(FD94.t>0)return;FD94.t=.5;const now=Date.now();
 for(const s of[...FSP])if(s.dieAt&&now>=s.dieAt){const nr=typeof P!=='undefined'&&P&&dist(P.x,P.z,s.x,s.z)<30;fd94Hide(s);if(nr){try{ripple(s.x,s.z,1.2)}catch(e){}}}
 for(let i=FD94.hid.length-1;i>=0;i--){const q=FD94.hid[i];if(now<q.back)continue;FD94.hid.splice(i,1);FSP.push(q.s);if(typeof P!=='undefined'&&P&&dist(P.x,P.z,q.s.x,q.s.z)<30){try{ripple(q.s.x,q.s.z,1.4);splash(q.s.x,q.s.z,6)}catch(e){}}fd94Save()}}
{const _c=castAt;castAt=function(x,z,sp){_c.apply(this,arguments);if(typeof fishing!=='undefined'&&fishing&&fishing.spot){const s=fishing.spot;if(curId()!=='rod_lucky'&&!s.dieAt){s.dieAt=Date.now()+r94R(FD94.die[0],FD94.die[1])*1000;fd94Save()}}}}
/* 어부 모자: 40% 확률로 같은 물고기 2마리 더(가방이 꽉 차면 give가 발밑에 내려놔요) */
{const _cf=catchFish;catchFish=function(fi){const r=_cf.apply(this,arguments);try{if(fi&&hatOn()==='hat_fisher'&&Math.random()<.4){give(fi.id,2);S.caught[fi.id]=(S.caught[fi.id]||0)+2;ftext(P.x,P.y+2.6,P.z,'🎣 어부 모자! ×3','#ffe08a');sfx(880,.08,'sine',.05)}}catch(e){}return r}}
/* 새 물고기 모양 */
{const _fk=fishGeoK;fishGeoK=function(f,cooked){const K=f.k;if(!['mola','squid','cat','flat','mack','bass'].includes(K))return _fk.apply(this,arguments);
  const ck=(c,t)=>cooked?new THREE.Color(c).lerp(new THREE.Color(t),.72).getHex():c,back=ck(f.back,0x9a5a2c),belly=ck(f.belly,0xd08a45),fin=cooked?0x6b3d1e:new THREE.Color(f.back).multiplyScalar(.75).getHex(),L=f.len,H=f.h,Wd=f.w2,p=[],S2=(a=16,b=12)=>new THREE.SphereGeometry(.5,a,b);
  const eye=(x,y,z,r)=>{for(const s of[1,-1])p.push(pt(ico(r,1),0xf4f4f0,[s*x,y,z]),pt(ico(r*.6,1),0x15171b,[s*(x+r*.45),y,z+r*.1]))};
  if(K==='mola'){p.push(pt(S2(),back,[0,0,0],0,[Wd,H,L]),pt(S2(),belly,[0,-H*.12,.02],0,[Wd*.92,H*.75,L*.9]));
   p.push(pt(cone(.18,H*.7,4),fin,[0,H*.62,-L*.22],[-.25,0,0],[.25,1,1]),pt(cone(.18,H*.7,4),fin,[0,-H*.62,-L*.22],[Math.PI+.25,0,0],[.25,1,1]),pt(box(Wd*.5,H*.62,.14),fin,[0,0,-L*.47]),pt(cone(.06,.2,4),fin,[Wd*.5,0,L*.12],[0,0,-Math.PI/2],[.2,1,1]),pt(cone(.06,.2,4),fin,[-Wd*.5,0,L*.12],[0,0,Math.PI/2],[.2,1,1]));
   p.push(pt(cyl(.05,.05,.06,10),cooked?0x5a3a20:0x3a3f44,[0,-H*.02,L*.5],[Math.PI/2,0,0]));eye(Wd*.36,H*.12,L*.32,.06)}
  else if(K==='squid'){p.push(pt(cone(Wd*.5,L*.62,12),back,[0,0,-L*.12],[-Math.PI/2,0,0],[1,1,.85]),pt(S2(),belly,[0,0,L*.2],0,[Wd*.75,H*.85,L*.26]));
   p.push(pt(cone(.01,L*.24,3),back,[Wd*.32,0,-L*.38],[-Math.PI/2,0,-.9],[3.5,1,.3]),pt(cone(.01,L*.24,3),back,[-Wd*.32,0,-L*.38],[-Math.PI/2,0,.9],[3.5,1,.3]));
   for(let k=0;k<8;k++){const a=k/8*Math.PI*2;p.push(pt(cone(.025,L*.3,5),belly,[Math.cos(a)*Wd*.2,Math.sin(a)*H*.2,L*.45],[Math.PI/2,0,0]))}
   for(const s of[1,-1])p.push(pt(cyl(.012,.012,L*.5,5),belly,[s*Wd*.12,0,L*.58],[Math.PI/2,0,0]));eye(Wd*.34,H*.12,L*.26,.055)}
  else if(K==='flat'){p.push(pt(S2(20,10),back,[0,0,0],0,[Wd*1.9,H,L*.86]),pt(S2(20,10),belly,[0,-H*.15,0],0,[Wd*1.85,H*.7,L*.84]),pt(S2(20,8),fin,[0,-.01,0],0,[Wd*2.15,H*.35,L*.95]));
   p.push(pt(cone(.15,.28,4),fin,[0,0,-L*.5],[Math.PI/2,0,0],[1.3,1,.25]));if(!cooked)for(let k=0;k<9;k++){const a=k*2.4,r=.25+.5*((k*5)%7)/7;p.push(pt(ico(.035,0),0x473a2a,[Math.cos(a)*Wd*r*.8,H*.48,Math.sin(a)*L*r*.32]))}
   for(const s of[1,-1])p.push(pt(ico(.04,1),0xf4f4f0,[s*.06,H*.52,L*.28]),pt(ico(.024,1),0x15171b,[s*.06,H*.55+.01,L*.3]))}
  else{/* bass·mack·cat: 기본 몸 + 특징 */
   const base=K==='cat'?{...f,h:H*.85}:f;const g0=_fk.call(this,{...base,k:K==='mack'?'tuna':'trout'},cooked);p.push(g0);
   if(K==='bass')for(let k=0;k<6;k++)p.push(pt(cone(.03,.16,4),fin,[0,H*.5+.03,L*(.12-k*.07)],[-.35,0,0],[.25,1,1]));
   if(K==='mack'&&!cooked)for(let k=0;k<7;k++)p.push(pt(box(Wd*.92,.025,.035),0x173a3e,[0,H*.28,L*(.25-k*.075)],[0,0,0],[1,1,1]),pt(box(Wd*.96,.02,.03),0x173a3e,[0,H*.18,L*(.21-k*.075)+.02],[0,(k%2?.3:-.3),0]));
   if(K==='cat'){for(const s of[1,-1]){p.push(pt(cyl(.008,.008,L*.45,4),cooked?0x5a3a20:0x2a2220,[s*Wd*.32,-H*.05,L*.62],[Math.PI/2,0,s*.35]),pt(cyl(.006,.006,L*.22,4),cooked?0x5a3a20:0x2a2220,[s*Wd*.18,-H*.32,L*.52],[Math.PI/2+.3,0,s*.2]))}p.push(pt(S2(),back,[0,H*.05,L*.32],0,[Wd*1.1,H*.75,L*.32]))}}
  return mg(p)}}

/* ================= ⑤ 가게 ================= */
const SHOP94={fish:{dex:'물고기',n:()=>FISH_LIST.filter(f=>S.caught[f.id]).length,m:()=>FISH_LIST.length},
 plant:{dex:'식물',n:()=>PLANTS.filter(q=>S.pdex&&S.pdex[q.id]).length,m:()=>PLANTS.length},
 hunt:{dex:'사냥',n:()=>Object.keys(ENEMY).filter(k=>S.hdex&&S.hdex[k]).length,m:()=>Object.keys(ENEMY).length}};
const shop94Open=k=>{const q=SHOP94[k];return !q||(typeof DEV!=='undefined'&&DEV.on)||q.n()>=q.m()};
{const _e=sh84Enter;sh84Enter=function(k){if(!shop94Open(k)){const q=SHOP94[k];toast(`🔒 ${q.dex} 도감을 다 채워야 들어갈 수 있어요 (${q.n()}/${q.m()})`);sfx(240,.06,'square',.03);return}return _e.apply(this,arguments)}}
/* 상인이 파는 것: [아이템, 개수, 가격(없으면 원래 가격 × 개수)] — 값은 임시 */
const NPC94={fish:[['hat_fisher',1],['bait_worm',5],['bait_shrimp',5],['kit_mboat',1],['kit_floor2',1],['kit_bench2',1]],
 hunt:[['hat_hunter',1],['charm',1],['kit_wiring',1],['shoes_mil',1],['ammoS',50,Math.round((ITEMS.ammoS.p||15)*50*.6)],['ammoS',100,Math.round((ITEMS.ammoS.p||15)*100*.55)],...Object.keys(ITEMS).filter(k=>/^att_/.test(k)).map(k=>[k,1])],
 plant:[['hat_farmer',1],['kit_power',1],['shoes_light',1],['kit_turret',1],['kit_bench2',1]]};
const npc94Price=e=>e[2]!=null?e[2]:Math.max(1,(ITEMS[e[0]].p||0)*e[1]);
/* 파란 자판기: 한 시간마다 아무 아이템 5가지를 원래 가격에 사들여요(상점마다 다름) */
const BLUE94={n:5,shop:{fish:1,plant:2,hunt:3}};
function blue94Items(k){const pool=Object.keys(ITEMS).filter(id=>{const it=ITEMS[id];return it&&id!=='coin'&&!it.old&&(it.p||0)>0&&!it.hide94}).sort(),hr=Math.floor(Date.now()/3600000),out=[];
 for(let i=0;out.length<BLUE94.n&&i<60;i++){const id=pool[Math.floor(hash(hr*7+i,BLUE94.shop[k]||0,940)*pool.length)];if(!out.includes(id))out.push(id)}return out}
/* 초록 자판기: 그 가게 것을 비싸게 사요 */
function green94Items(k){if(k==='fish')return FISH.filter(f=>!f.old&&f.g>=2).map(f=>f.id);if(k==='hunt')return Object.keys(ITEMS).filter(id=>ITEMS[id].trophy);if(k==='plant')return PLANTS.map(q=>q.id);return[]}
const green94Price=(k,id)=>Math.round((ITEMS[id].p||10)*(id==='mush_censer'?4:2));
const SELL94={k:null,mode:null};
function sell94Html(){const k=SELL94.k,md=SELL94.mode,ids=md==='b'?blue94Items(k):green94Items(k),pr=id=>md==='b'?(ITEMS[id].p||0):green94Price(k,id);
 const m=60-new Date().getMinutes(),head=md==='b'?`<div style="font-size:12.5px;color:var(--mut);font-weight:700;margin:0 2px 6px">이 5가지를 원래 가격에 사요 · ${m}분 뒤 바뀌어요</div>`:`<div style="font-size:12.5px;color:var(--mut);font-weight:700;margin:0 2px 6px">${k==='fish'?'영웅·전설 물고기':k==='hunt'?'몹 전리품':'식물(향로버섯은 특히)'}를 원래 가격의 2배에 사요</div>`;
 return head+ids.map(id=>{const it=ITEMS[id],have=invN(id),eqd=typeof eqGet==='function'&&S.eq&&Object.values(S.eq||{}).includes(id);
  return `<div class="row">${invIcon(id)}<div class="tx">${it.n}${have?` ×${have}`:''}<small>${pr(id).toLocaleString()} 동전${id==='mush_censer'&&md==='g'?' · 특히 비싸게':''}</small></div><button class="btn g" data-a="sell94" data-k="${id}" data-n="1" ${have>0?'':'disabled'}>1개</button><button class="btn" data-a="sell94" data-k="${id}" data-n="all" ${have>0?'':'disabled'}>전부</button></div>`}).join('')}
function npc94Html(){const k=SELL94.k,L=NPC94[k]||[],nm=k==='fish'?'낚시 가게':k==='hunt'?'사냥꾼 상점':'식물 가게';
 return L.map((e,i)=>{const it=ITEMS[e[0]];if(!it)return'';const pr=npc94Price(e),own=it.one&&invN(e[0])>0;
  return `<div class="row">${invIcon(e[0])}<div class="tx">${it.n}${e[1]>1?` ×${e[1]}`:''}<small>${it.d?it.d.slice(0,46):''}</small></div><button class="btn" data-a="npc94" data-i="${i}" ${(S.coins>=pr&&!own)?'':'disabled'}>${own?'있어요':pr.toLocaleString()+' 동전'}</button></div>`}).join('')}
function sell94Do(id,n){const have=invN(id);if(have<=0)return;const c=n==='all'?have:1,k=SELL94.k,pr=SELL94.mode==='b'?(ITEMS[id].p||0):green94Price(k,id);
 if(typeof eqGet==='function'&&S.eq)for(const sl in S.eq)if(S.eq[sl]===id&&c>=have)try{eqOff(sl)}catch(e){}
 take(id,c);S.coins+=pr*c;toast(`💰 ${ITEMS[id].n} ×${c} → ${(pr*c).toLocaleString()} 동전`);sfx(760,.06,'sine',.04);hudDirty=true;renderPanel()}
function npc94Do(i){const e=(NPC94[SELL94.k]||[])[i];if(!e)return;const pr=npc94Price(e),it=ITEMS[e[0]];if(S.coins<pr){toast('동전이 모자라요');return}if(it.one&&invN(e[0])>0){toast('이미 가지고 있어요');return}
 if(typeof bagFits==='function'&&!bagFits({[e[0]]:e[1]})){toast('가방이 꽉 찼어요');return}S.coins-=pr;give(e[0],e[1]);toast(`🛒 ${it.n}${e[1]>1?' ×'+e[1]:''}을(를) 샀어요`);sfx(700,.06,'sine',.04);hudDirty=true;renderPanel()}
{const _rp=renderPanel;renderPanel=function(){if(panel==='sell94'||panel==='npc94'){const b=$('pbody'),k=SELL94.k,nm=k==='fish'?'낚시 가게':k==='hunt'?'사냥꾼 상점':'식물 가게';if($('ptabs'))$('ptabs').innerHTML=`<div class="tab on">${panel==='npc94'?'🛒 '+nm+' 상인':SELL94.mode==='b'?'🔵 파란 자판기':'🟢 초록 자판기'}</div>`;b.innerHTML=panel==='npc94'?npc94Html():sell94Html();
  b.querySelectorAll('[data-a=sell94]').forEach(x=>x.onclick=()=>sell94Do(x.dataset.k,x.dataset.n));b.querySelectorAll('[data-a=npc94]').forEach(x=>x.onclick=()=>npc94Do(+x.dataset.i));if(typeof $('pcoin')!=='undefined'&&$('pcoin'))$('pcoin').textContent='🪙 '+S.coins.toLocaleString();return}return _rp.apply(this,arguments)}}
{const _it=interact;interact=function(){const t=target,k=typeof sh84In==='function'?sh84In():null;if(k&&t&&t.k==='s'&&t.s){const s=t.s;
  if((s.t==='pv84b'||s.t==='pv84g')&&!(s.in&&s.hk!==curHK())){if(inp.actEdge){SELL94.k=k;SELL94.mode=s.t==='pv84b'?'b':'g';openPanel('sell94');sfx(620,.05,'sine',.03)}return}
  if(s.t==='sh84_ctr'&&s.sk===k){if(inp.actEdge){SELL94.k=k;try{sh84Say(k)}catch(e){}openPanel('npc94')}return}}return _it.apply(this,arguments)}}
{const _sl=sLabel;sLabel=function(s){if(s&&s.t==='sh84_door'&&!INT.on&&s.sk&&SHOP94[s.sk]&&!shop94Open(s.sk)){const q=SHOP94[s.sk];return `🔒 ${q.dex} 도감 ${q.n()}/${q.m()}`}
  const o=_sl.apply(this,arguments);if(o&&s&&typeof sh84In==='function'&&sh84In()){if(s.t==='pv84b')return'🔵 파란 자판기 · 팔기';if(s.t==='pv84g')return'🟢 초록 자판기 · 비싸게 팔기';if(s.t==='sh84_ctr')return'🛒 상인'}return o}}
/* 모자 셋 */
if(typeof HATFX!=='undefined')Object.assign(HATFX,{hat_fisher:{fish3:.4},hat_hunter:{spreadK:.5,noSlow:1},hat_farmer:{crop2:1}});
{const _mp=m86Poison;m86Poison=function(){if(hatOn()==='hat_hunter'){if(!P.dead)ftext(P.x,groundY(P.x,P.z)+2.6,P.z,'🎩 독 막음','#d8f5b0');return}return _mp.apply(this,arguments)}}
{const _ba=bufAdd;bufAdd=function(k){if((k==='poi86'||k==='root86')&&hatOn()==='hat_hunter')return;return _ba.apply(this,arguments)}}
{const _at=attack;attack=function(){const w=WEAP[curId()];if(w&&hatOn()==='hat_hunter'&&(w.ammo||w.spread)){const a=w.sp0,b=w.sp1,sd=w.spread;if(a!=null)w.sp0=a*.5;if(b!=null)w.sp1=b*.5;if(sd!=null)w.spread=sd*.5;try{return _at.apply(this,arguments)}finally{if(a!=null)w.sp0=a;if(b!=null)w.sp1=b;if(sd!=null)w.spread=sd}}return _at.apply(this,arguments)}}
{const _ch=cropHarvest;cropHarvest=function(s){const q=typeof cropQ==='function'?cropQ(s):null;if(q&&hatOn()==='hat_farmer'){const o=q.n1;q.n1=2;try{return _ch.apply(this,arguments)}finally{q.n1=o}}return _ch.apply(this,arguments)}}

/* ================= ⑥ 몹이 쓰러지는 모습·전리품 ================= */
const LOOT94=[];
const R94DEAD={m86_ptar:[3.6,1.0],m86_caper:[3.6,1.0],m86_peac:[3.8,1.1],m86_toad:[2.6,1.15],m86_guard:[5.2,1.9],m86_crab:[7.0,2.6],m86_minic:[2.8,.85],snowHunter:[3.4,1.6]};   /* [쓰러져 있는 시간, 전리품 주는 때] */
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;const r=_ke.apply(this,arguments);if(!e||was)return r;
  const D=R94DEAD[e.kind];if(D){e.deadT=Math.max(e.deadT||0,D[0]);e.dt94=0;const L=R94TR[e.kind];if(L)LOOT94.push({e,x:e.x,z:e.z,t:D[1],items:L.map(([id,a,b])=>[id,r94I(a,b)])})}
  if(e.a&&e.a.root&&/^m86_(ptar|caper|peac)$/.test(e.kind)){const y=groundY(e.x,e.z)+.6;try{puff(e.x,y,e.z,e.kind==='m86_ptar'?0xf4f6f8:e.kind==='m86_peac'?0x2e7fbf:0x6d6a66,10,.35)}catch(x){}}
  return r}}
function loot94Tick(dt){for(let i=LOOT94.length-1;i>=0;i--){const q=LOOT94[i];q.t-=dt;if(q.t>0)continue;LOOT94.splice(i,1);const x=q.e?q.e.x:q.x,z=q.e?q.e.z:q.z,y=groundY(x,z);
  q.items.forEach(([id,n],j)=>{if(!ITEMS[id])return;give(id,n);try{ftext(x,y+1.6+j*.5,z,`+${n} ${ITEMS[id].n}`,'#ffe6a8')}catch(e){}});try{puff(x,y+.3,z,0xd9c9a4,7,.4)}catch(e){}sfx(660,.05,'sine',.04);sfx(990,.05,'sine',.03,.06)}}
/* 쓰러질 때: 천천히 넘어지며 살짝 튕기고, 다 누운 뒤 땅으로 가라앉으며 작아져요 */
if(typeof M86Rig!=='undefined'){const _tk=M86Rig.prototype.tick;M86Rig.prototype.tick=function(dt){if(this.dead){this.dkr=Math.min(1,(this.dkr||0)+dt*1.05);const t=this.dkr,f=t<.72?(t/.72)**2:1-.1*Math.sin((t-.72)/.28*Math.PI);this.dk=f-dt*2.2}return _tk.apply(this,arguments)}}
function corpse94Tick(dt){if(typeof enemies==='undefined')return;for(const e of enemies){if(!e.dead||!e.a||!e.a.root||!R94DEAD[e.kind])continue;e.dt94=(e.dt94||0)+dt;const R=e.a.root;
  if(e.deadT<1.1){if(!e.sk94){e.sk94=1;e.y94=R.position.y;try{puff(e.x,groundY(e.x,e.z)+.25,e.z,0xbfae8e,e.kind==='m86_crab'||e.kind==='m86_guard'?16:7,e.kind==='m86_crab'?1.1:.45)}catch(x){}}
   const k=Math.max(0,e.deadT/1.1);R.position.y=(e.y94||R.position.y)-(1-k)*(e.kind==='m86_crab'?1.6:e.kind==='m86_guard'?1.4:.5);const sc=R.userData.sc94||(R.userData.sc94=R.scale.x);R.scale.setScalar(sc*(.55+.45*k))}
  if(e.kind==='m86_guard'&&e.dt94<1.4&&Math.random()<dt*6)try{puff(e.x+r94R(-1.5,1.5),groundY(e.x,e.z)+.4,e.z+r94R(-1.5,1.5),0x8a8f7a,3,.5)}catch(x){}}}
{const _ue=updEnv;updEnv=function(dt){const r=_ue.apply(this,arguments);if(mode==='play'){try{fd94Tick(dt||0)}catch(e){console.error('94 낚시',e)}try{loot94Tick(dt||0)}catch(e){console.error('94 전리품',e)}try{corpse94Tick(dt||0)}catch(e){}}return r}}

/* ================= 그림(모자 셋·군장·전리품) ================= */
{const _lb=lkBuildGeo;lkBuildGeo=function(){const r=_lb.apply(this,arguments);try{r94Models()}catch(e){console.error('94 그림',e)}return r}}
function r94Models(){const PI=Math.PI;
 /* 어부 모자: 노란 비옷 모자(앞은 짧고 뒤로 넓게 처진 챙) + 턱끈 */
 {const Y=0xf2c230,Y2=0xd9a91f,p=[pt(new THREE.SphereGeometry(.47,22,10,0,PI*2,0,PI/2),Y,[0,.1,0],0,[1,.8,1.04])];
  const brim=new THREE.CylinderGeometry(.74,.8,.05,30,1,true);const P=brim.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),a=Math.atan2(x,z),bk=.5-.5*Math.cos(a);P.setY(i,P.getY(i)-bk*.18);const s=.78+.18*bk;P.setX(i,x*s);P.setZ(i,z*s)}brim.computeVertexNormals();
  p.push(pt(brim,Y2,[0,.12,-.02]),pt(cyl(.62,.66,.04,30),Y,[0,.11,-.02],0,[1,1,1]),pt(new THREE.TorusGeometry(.47,.035,6,26),Y2,[0,.12,0],[PI/2,0,0]));
  for(const s of[-1,1])p.push(pt(cyl(.016,.016,.5,5),0x6b4a2a,[s*.43,-.12,.06],[0,0,s*.25]));p.push(pt(cyl(.016,.016,.5,5),0x6b4a2a,[0,-.36,.18],[0,0,PI/2]));
  r94Put('lk_hat_fisher',p,48)}
 /* 사냥꾼 모자: 국방색 챙 모자 + 주황 띠 + 깃털 */
 {const G=0x5f6b3a,O=0xf07a2a,p=[pt(cyl(.4,.46,.36,24),G,[0,.3,0]),pt(new THREE.SphereGeometry(.4,22,8,0,PI*2,0,PI/2),G,[0,.47,0],0,[1,.45,1]),pt(cyl(.74,.74,.04,30),0x515c30,[0,.12,0]),pt(cyl(.47,.47,.1,24),O,[0,.17,0])];
  p.push(pt(cone(.05,.5,5),0x8a5a33,[.36,.42,-.12],[.3,0,-.7],[.35,1,1]),pt(cone(.08,.42,6),0xe8e0c8,[.42,.5,-.14],[.3,0,-.75],[.3,1,1]),pt(new THREE.SphereGeometry(.05,8,6),0xc0392b,[.33,.2,.4]));
  r94Put('lk_hat_hunter',p,46)}
 /* 농부 모자: 밀짚모자(엮은 결) + 빨간 띠 */
 {const ST=0xd7ab55,ST2=0xb98b3c,p=[];const crown=pt(cyl(.38,.44,.3,24,3),ST,[0,.27,0]),top=pt(cyl(.38,.38,.04,24),ST2,[0,.43,0]),brim=pt(cyl(.82,.82,.05,32),ST,[0,.12,0]);
  for(const g of[crown,brim]){const P=g.attributes.position,C=g.attributes.color;for(let i=0;i<P.count;i++){const a=Math.atan2(P.getX(i),P.getZ(i)),r=Math.hypot(P.getX(i),P.getZ(i)),v=(Math.floor((a+PI)/(PI*2)*28)+Math.floor(r*9+P.getY(i)*12))%2;const c=new THREE.Color(v?ST:ST2);C.setXYZ(i,c.r,c.g,c.b)}}
  p.push(crown,top,brim,pt(cyl(.447,.447,.13,24),0xc8402f,[0,.19,0]),pt(lkRb(.16,.1,.05,.02,.01),0xc8402f,[.3,.17,.36],[0,.7,0]));
  r94Put('lk_hat_farmer',p,46)}
 /* 군장: 국방색 큰 배낭 + 위 침낭 + 옆 주머니 + 끈 */
 {const G=0x5d6b3c,G2=0x4a5530,BR=0x6b4a2a,p=[pt(lkRb(.62,.82,.42,.12,.06),G,[0,.5,0]),pt(lkRb(.66,.18,.44,.06,.04),G2,[0,.86,.01]),pt(lkRb(.5,.36,.14,.06,.04),G2,[0,.42,.25])];
  for(const s of[-1,1])p.push(pt(lkRb(.14,.34,.3,.05,.03),G2,[s*.37,.38,0]),pt(lkRb(.05,.72,.04,.02,.01),BR,[s*.18,.5,-.23]));
  p.push(pt(cyl(.14,.14,.72,16),0x8d8a5e,[0,1.02,-.02],[0,0,PI/2]),pt(cyl(.15,.15,.05,16),BR,[-.2,1.02,-.02],[0,0,PI/2]),pt(cyl(.15,.15,.05,16),BR,[.2,1.02,-.02],[0,0,PI/2]),pt(lkRb(.16,.08,.05,.02,.01),0xd9c48a,[0,.48,.33]));
  r94Put('lk_bag_mil',p,40)}
 /* 전리품 */
 const feather=(k,c1,c2,eye)=>{const p=[pt(cyl(.015,.012,.9,5),0xf1ead8,[0,.45,0],[0,0,.12])];for(let i=0;i<10;i++){const y=.2+i*.07,w=.18-Math.abs(i-4)*.025;for(const s of[-1,1])p.push(pt(lkRb(w,.06,.02,.01,.005),i%2?c1:c2,[s*w/2+.012*(i/10),y,0],[0,0,s*-.35]))}
  if(eye){p.push(pt(cyl(.1,.1,.03,14),0x1f5e9c,[.03,.66,.012],[PI/2,0,0]),pt(cyl(.065,.065,.035,12),0x2aa18a,[.03,.66,.02],[PI/2,0,0]),pt(cyl(.035,.035,.04,10),0x2b2248,[.03,.66,.03],[PI/2,0,0]))}r94Put(k,p,30)};
 feather('r94_tr_ptar',0xf7f8fa,0xe6e9ee);feather('r94_tr_caper',0x5c5f66,0x45484f);feather('r94_tr_peac',0x3a8f5f,0x2f7a56,1);
 r94Put('r94_tr_toad',[pt(new THREE.SphereGeometry(.3,16,12),0xf28c38,[0,.3,0],0,[1,.85,1]),pt(new THREE.SphereGeometry(.18,12,10),0xffd24a,[.08,.42,.12]),pt(new THREE.SphereGeometry(.09,10,8),0xfff2a0,[.1,.48,.2]),pt(cyl(.32,.36,.06,16),0x4b5a2e,[0,.03,0])],40);
 r94Put('r94_tr_guard',[pt(ico(.36,1),0x7d8478,[0,.36,0]),pt(ico(.2,1),0x7ee7c7,[0,.4,.2],0,[1,1.2,.5]),pt(new THREE.SphereGeometry(.2,10,6,0,PI*2,0,PI/2),0x5f8a3c,[0,.58,-.04],0,[1.2,.6,1]),pt(cone(.05,.3,5),0x6aa648,[.12,.7,-.05],[0,0,-.3])],30);
 r94Put('r94_tr_crab',[pt(lkRb(.3,.24,.62,.1,.06),0x4f4f8f,[0,.22,0],[0,.3,0]),pt(cone(.14,.5,6),0x5a5aa0,[.18,.3,.42],[PI/2,0,-.4]),pt(cone(.11,.42,6),0x5a5aa0,[-.1,.42,.4],[PI/2-.3,0,.3]),pt(new THREE.SphereGeometry(.06,8,6),0xe9c2ff,[0,.36,-.05])],40);
 r94Put('r94_tr_minic',[pt(new THREE.SphereGeometry(.3,16,10,0,PI*2,0,PI/2),0xf07f5f,[0,.05,0],0,[1.2,.55,1]),pt(cyl(.36,.36,.04,18),0xe9b49a,[0,.05,0],0,[1,1,.85])],40);
 r94Put('r94_tr_hunter',[pt(lkRb(.34,.5,.05,.08,.02),0xc9ced6,[0,.4,0]),pt(lkRb(.24,.36,.06,.06,.02),0xe9ecf0,[0,.4,.01]),pt(new THREE.TorusGeometry(.06,.015,6,12),0xb0b5bd,[0,.7,0]),pt(cyl(.008,.008,.7,4),0x8a8f96,[.18,.9,0],[0,0,.5]),pt(cyl(.008,.008,.7,4),0x8a8f96,[-.18,.9,0],[0,0,-.5])],30)}
