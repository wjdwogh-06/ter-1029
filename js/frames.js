/* 63차(디자인): 액자 그림 · 카페트 무늬 · 액자 붙이기
   기획자 11-23 08:29: '카페트 종류는 모양은 좋으나 무늬가 아쉽고, 액자들도 다 이상해'
   ① 액자 그림 = 진짜 게임 장면: 리트리버·오리너구리(고르는 캐릭터 그대로), 게임 지도, 등대·고래·텐트와 모닥불·통통배·망치상어 모델을 그린 그림 위에 찍어요.
      그림은 텍스처(캔버스)라서 구조물 모양(GEO, 꼭짓점 색만)에 못 넣고, 구조물에 '그림 판' 메시를 자식으로 붙여요.
   ② 카페트 무늬도 같은 방식: 네모 = 페르시아·킬림 무늬, 원형 = 꽃 만다라(후킹 러그), 타원형 = 땋은 천 러그.
   ③ 액자 붙이기: 텐트·집 안에서는 뒤 벽 면에, 밖에서는 구조물 앞면에 딱 붙어요(진짜 면을 광선으로 재서 높이도 맞춤).
      밖에서 붙일 곳이 없으면 나무 이젤에 세워요. 벽에 붙은 액자는 위에 못과 줄이 보여요.
   빼면: 그림·무늬 판이 없어지고(빈 틀·민무늬 판), 액자는 땅에서 1.22m 높이에 떠 있어요. */
const FRM={tex:{},mat:{},pic:{},ign:null,cache:null,q:[],busy:0,R:null,S:512,
 rugs:{rug_rect:{w:2.38,d:1.58,sh:'rect',tw:1024,th:512,nw:1200,nh:794},rug_round:{w:1.985,d:1.985,sh:'round',tw:512,th:512,nw:1000,nh:1000},rug_oval:{w:2.58,d:1.685,sh:'oval',tw:1024,th:512,nw:1300,nh:850}}};
const frIsF=t=>typeof t==='string'&&t.indexOf('frame_')===0&&!!BUILDS[t]&&!!BUILDS[t].wall;
const frDef=t=>DCF.find(q=>q[0]===t);
function frDims(t){const d=frDef(t),k=.204;return{FW:d[2],FH:d[3],pw:d[2]-k,ph:d[3]-k}}

/* ---------------- 2D 도우미 ---------------- */
function frCv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function frRng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function frLin(k,x0,y0,x1,y1,st){const g=k.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,c])=>g.addColorStop(o,c));return g}
function frGrain(k,w,h,a,seed,dark){const R=frRng(seed),im=k.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const n=(R()-.5)*a;d[i]=Math.max(0,Math.min(255,d[i]+n));d[i+1]=Math.max(0,Math.min(255,d[i+1]+n));d[i+2]=Math.max(0,Math.min(255,d[i+2]+n*(dark?1:.9)))}k.putImageData(im,0,0)}

/* ---------------- 3D 찍기: 게임 모델을 투명 배경에 찍어 캔버스로 ---------------- */
function frDone(){if(FRM.R){FRM.R.dispose();if(FRM.R.forceContextLoss)FRM.R.forceContextLoss();FRM.R=null}}
/* 한 모델(들)을 화면에 꼭 맞게: 방향(yaw·pitch)과 시야각으로 거리를 정해요 */
/* 투명 캔버스에서 그려진 곳의 상자 [x0,y0,x1,y1] */
/* 상자를 (cx, 바닥 by)에 높이 hh로 맞춰 그리기 */
/* 캐릭터 초상: dgPortrait과 같은 방식(Actor + dogApply), 머리·가슴만 크게 */

/* ---------------- 액자 그림 8종 (가로 576×397 · 세로 380×513) ---------------- */
const FRP={};

/* 그림 한 장 → 512×512 캔버스(텍스처) */
function frPaint(t){if(FRM.pic[t])return FRM.pic[t];if(t==='frame_map'&&!MAPC){const P=frCv(8,8),q=P.getContext('2d');q.fillStyle='#e8d4a6';q.fillRect(0,0,8,8);P.tmp=1;return P}const {pw,ph}=frDims(t),land=pw>ph,W=land?576:380,H=land?Math.round(576*ph/pw):Math.round(380*ph/pw),c=frCv(W,H),k=c.getContext('2d');
 try{FRP[t](k,W,H)}catch(e){console.error('frames: 그림 실패',t,e);k.fillStyle='#e8dcc4';k.fillRect(0,0,W,H)}
 /* 유리에 비친 빛 한 줄 */
 k.save();k.globalCompositeOperation='screen';k.fillStyle=frLin(k,0,0,W,H,[[0,'rgba(255,255,255,0)'],[.28,'rgba(255,255,255,0)'],[.33,'rgba(255,255,255,.12)'],[.4,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,0)']]);k.fillRect(0,0,W,H);k.restore();
 const P=frCv(FRM.S,FRM.S);P.getContext('2d').drawImage(c,0,0,FRM.S,FRM.S);P.src=c;return FRM.pic[t]=P}

/* ---------------- 카페트 무늬 3종 ---------------- */
const RUGC={red:'#b8433a',red2:'#a5372f',navy:'#2c3e63',cream:'#f1e3c3',must:'#e0a93b',teal:'#3b8c8f',rose:'#d9776a',brown:'#4a2f26',sage:'#8fae7a',denim:'#4d6f96',rust:'#c0573e',coral:'#e0705a'};
function rugStep(k,cx,cy,rx,ry,st,col){/* 계단 모양 마름모(킬림) */k.fillStyle=col;k.beginPath();const n=st;for(let i=0;i<=n;i++){const x=cx-rx+rx*i/n,y=cy-ry*i/n;k.lineTo(x,y);k.lineTo(x+rx/n,y)}for(let i=0;i<=n;i++){const x=cx+rx*i/n,y=cy-ry+ry*i/n;k.lineTo(x,y);k.lineTo(x,y+ry/n)}
 for(let i=0;i<=n;i++){const x=cx+rx-rx*i/n,y=cy+ry*i/n;k.lineTo(x,y);k.lineTo(x-rx/n,y)}for(let i=0;i<=n;i++){const x=cx-rx*i/n,y=cy+ry-ry*i/n;k.lineTo(x,y);k.lineTo(x,y-ry/n)}k.closePath();k.fill()}
function rugStar(k,cx,cy,r,col,ri){k.fillStyle=col;k.beginPath();for(let i=0;i<16;i++){const a=i/16*Math.PI*2,rr=i%2?r*(ri||.55):r;k.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}k.closePath();k.fill()}
function rugWeave(k,W,H,seed,clip){const R=frRng(seed);k.save();if(clip)clip();k.globalAlpha=1;for(let y=0;y<H;y+=3){k.fillStyle=`rgba(40,20,10,${.035+R()*.03})`;k.fillRect(0,y,W,1)}for(let x=0;x<W;x+=4){k.fillStyle=`rgba(255,250,240,${.02+R()*.02})`;k.fillRect(x,0,1,H)}k.restore();frGrain(k,W,H,16,seed+1)}
const RUGP={
 rug_rect(k,W,H){const C=RUGC,R=frRng(41);
  k.fillStyle=C.brown;k.fillRect(0,0,W,H);
  const band=(m,c)=>{k.fillStyle=c;k.fillRect(m,m,W-2*m,H-2*m)};band(14,C.navy);band(30,C.must);band(38,C.cream);
  /* 큰 테두리: 크림 바탕에 계단 마름모 줄 + 지그재그 덩굴 */
  const bw=96,b0=38,b1=b0+bw;k.fillStyle=C.red;k.fillRect(b1,b1,W-2*b1,H-2*b1);
  const along=(x0,y0,x1,y1,horiz)=>{const L=horiz?x1-x0:y1-y0,n=Math.round(L/86),st=L/n;k.strokeStyle=C.red;k.lineWidth=7;k.lineJoin='round';k.beginPath();for(let i=0;i<=n*2;i++){const t=i*st/2,o=(i%2?1:-1)*24;horiz?k.lineTo(x0+t,(y0+y1)/2+o):k.lineTo((x0+x1)/2+o,y0+t)}k.stroke();
   for(let i=0;i<n;i++){const t=(i+.5)*st,cx=horiz?x0+t:(x0+x1)/2,cy=horiz?(y0+y1)/2:y0+t;rugStep(k,cx,cy,30,30,4,i%2?C.navy:C.teal);rugStep(k,cx,cy,17,17,3,C.cream);rugStep(k,cx,cy,7,7,1,i%2?C.must:C.rose)}};
  along(b1,b0,W-b1,b1,1);along(b1,H-b1,W-b1,H-b0,1);along(b0,b1,b1,H-b1,0);along(W-b1,b1,W-b0,H-b1,0);
  for(const [x,y] of [[b0,b0],[W-b1,b0],[b0,H-b1],[W-b1,H-b1]]){k.fillStyle=C.navy;k.fillRect(x+6,y+6,bw-12,bw-12);rugStar(k,x+bw/2,y+bw/2,36,C.must,.62);rugStar(k,x+bw/2,y+bw/2,20,C.red,.6);k.fillStyle=C.cream;k.beginPath();k.arc(x+bw/2,y+bw/2,6,0,7);k.fill()}
  k.fillStyle=C.must;k.fillRect(b1,b1,W-2*b1,8);k.fillRect(b1,H-b1-8,W-2*b1,8);k.fillRect(b1,b1,8,H-2*b1);k.fillRect(W-b1-8,b1,8,H-2*b1);
  k.fillStyle=C.cream;k.fillRect(b1+8,b1+8,W-2*b1-16,4);k.fillRect(b1+8,H-b1-12,W-2*b1-16,4);k.fillRect(b1+8,b1+8,4,H-2*b1-16);k.fillRect(W-b1-12,b1+8,4,H-2*b1-16);
  /* 바탕: 빨강 얼룩(아브라시) + 작은 무늬 격자 */
  const f0=b1+12,fw=W-2*f0,fh=H-2*f0;for(let y=f0;y<f0+fh;y+=6){k.fillStyle=`rgba(${R()<.5?120:200},30,25,${.03+R()*.06})`;k.fillRect(f0,y,fw,6)}
  for(let j=0;j<7;j++)for(let i=0;i<12;i++){const x=f0+30+i*(fw-60)/11,y=f0+28+j*(fh-56)/6;if(Math.abs(x-W/2)<260&&Math.abs(y-H/2)<150)continue;if((i+j)%2){k.fillStyle=C.cream;k.fillRect(x-6,y-1.5,12,3);k.fillRect(x-1.5,y-6,3,12)}else rugStep(k,x,y,7,7,2,C.must)}
  /* 모서리 반 마름모 */
  for(const [sx,sy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){const cx=sx>0?f0:f0+fw,cy=sy>0?f0:f0+fh;k.save();k.beginPath();k.rect(f0,f0,fw,fh);k.clip();rugStep(k,cx,cy,150,110,6,C.cream);rugStep(k,cx,cy,136,96,6,C.navy);rugStep(k,cx,cy,90,64,5,C.teal);rugStep(k,cx,cy,44,32,3,C.must);k.restore()}
  /* 가운데 메달리온 + 양옆 펜던트 */
  for(const s of[-1,1]){rugStep(k,W/2+s*300,H/2,46,46,4,C.cream);rugStep(k,W/2+s*300,H/2,36,36,4,C.navy);rugStep(k,W/2+s*300,H/2,16,16,2,C.must);k.fillStyle=C.cream;k.fillRect(W/2+s*228-(s>0?0:24),H/2-4,24,8)}
  rugStep(k,W/2,H/2,250,150,8,C.cream);rugStep(k,W/2,H/2,236,138,8,C.navy);
  for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]]){const x=W/2+a*200,y=H/2+b*114;rugStep(k,x,y,22,22,2,C.rose)}
  rugStep(k,W/2,H/2,170,100,7,C.teal);rugStep(k,W/2,H/2,150,86,7,C.cream);rugStep(k,W/2,H/2,134,74,6,C.red);
  rugStar(k,W/2,H/2,66,C.must,.58);rugStar(k,W/2,H/2,42,C.navy,.6);rugStep(k,W/2,H/2,20,20,2,C.cream);k.fillStyle=C.red;k.fillRect(W/2-5,H/2-5,10,10);
  for(const s of[-1,1])for(const t of[-1,1]){rugStar(k,W/2+s*96,H/2+t*44,13,C.cream,.5)}
  rugWeave(k,W,H,43)},
 rug_round(k,W,H){const C=RUGC,cx=W/2,cy=H/2,R0=W/2-2,clip=()=>{k.beginPath();k.arc(cx,cy,R0,0,7);k.clip()};k.save();clip();
  const ring=(r,c)=>{k.fillStyle=c;k.beginPath();k.arc(cx,cy,r,0,7);k.fill()};
  ring(R0,C.cream);const ns=30;for(let i=0;i<ns;i++){const a=i/ns*Math.PI*2;k.fillStyle=i%2?C.coral:C.must;k.beginPath();k.arc(cx+Math.cos(a)*(R0-26),cy+Math.sin(a)*(R0-26),27,0,7);k.fill()}
  ring(R0-40,C.cream);ring(R0-50,C.navy);
  /* 남색 띠: 작은 꽃 + 잎 덩굴 */
  const vr=R0-92,nv=22;k.strokeStyle=C.sage;k.lineWidth=5;k.beginPath();for(let i=0;i<=200;i++){const a=i/200*Math.PI*2,r=vr+Math.sin(a*nv)*14;k.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}k.stroke();
  for(let i=0;i<nv;i++){const a=(i+.25)/nv*Math.PI*2,x=cx+Math.cos(a)*(vr+14),y=cy+Math.sin(a)*(vr+14);for(let j=0;j<5;j++){const b=j/5*Math.PI*2;k.fillStyle=i%2?C.cream:C.rose;k.beginPath();k.arc(x+Math.cos(b)*8,y+Math.sin(b)*8,7,0,7);k.fill()}k.fillStyle=C.must;k.beginPath();k.arc(x,y,5,0,7);k.fill();
   const a2=(i+.75)/nv*Math.PI*2,x2=cx+Math.cos(a2)*(vr-14),y2=cy+Math.sin(a2)*(vr-14);k.save();k.translate(x2,y2);k.rotate(a2);k.fillStyle=C.sage;k.beginPath();k.ellipse(0,0,7,14,0,0,7);k.fill();k.restore()}
  ring(R0-134,C.must);ring(R0-142,C.cream);
  /* 큰 꽃잎 바탕 */
  ring(R0-152,C.teal);const np=12,pr=R0-160;for(let i=0;i<np;i++){const a=i/np*Math.PI*2;k.save();k.translate(cx,cy);k.rotate(a);k.fillStyle=C.coral;k.beginPath();k.moveTo(0,0);k.bezierCurveTo(-pr*.45,-pr*.35,-pr*.32,-pr*.95,0,-pr);k.bezierCurveTo(pr*.32,-pr*.95,pr*.45,-pr*.35,0,0);k.fill();
   k.fillStyle=C.rose;k.beginPath();k.moveTo(0,-pr*.12);k.bezierCurveTo(-pr*.3,-pr*.38,-pr*.2,-pr*.82,0,-pr*.86);k.bezierCurveTo(pr*.2,-pr*.82,pr*.3,-pr*.38,0,-pr*.12);k.fill();
   k.fillStyle=C.cream;k.beginPath();k.ellipse(0,-pr*.6,pr*.05,pr*.16,0,0,7);k.fill();
   k.rotate(Math.PI/np);k.fillStyle=C.sage;k.beginPath();k.moveTo(0,-pr*.38);k.bezierCurveTo(-pr*.14,-pr*.55,-pr*.08,-pr*.8,0,-pr*.84);k.bezierCurveTo(pr*.08,-pr*.8,pr*.14,-pr*.55,0,-pr*.38);k.fill();k.restore()}
  ring(pr*.42,C.must);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;k.fillStyle=C.cream;k.beginPath();k.ellipse(cx+Math.cos(a)*pr*.24,cy+Math.sin(a)*pr*.24,pr*.07,pr*.13,a+Math.PI/2,0,7);k.fill()}
  ring(pr*.13,C.red);ring(pr*.06,C.cream);
  for(let i=0;i<60;i++){const a=i/60*Math.PI*2;k.fillStyle=C.cream;k.beginPath();k.arc(cx+Math.cos(a)*(R0-146),cy+Math.sin(a)*(R0-146),2.6,0,7);k.fill()}
  /* 고리 털(후킹) 결: 둥근 줄로 작은 점 */
  for(let r=8;r<R0;r+=7){const n=Math.round(r*Math.PI*2/7);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;k.fillStyle='rgba(30,20,10,.07)';k.beginPath();k.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r,1.6,0,7);k.fill()}}
  k.restore();frGrain(k,W,H,14,47)},
 rug_oval(k,W,H){const C=RUGC,cx=W/2,cy=H/2,A=W/2-3,B=H/2-3,R=frRng(53);k.save();k.beginPath();k.ellipse(cx,cy,A,B,0,0,7);k.clip();
  /* 9줄: 바깥 청바지색 → 크림 → 녹슨 빨강 → 크림 → 겨자 → 쑥 → 크림 → 장미 → 가운데 녹슨 빨강. 가닥은 70% 줄 색 + 30% 섞인 색(헌 천 느낌) */
  const pal=[[C.denim,'#5d82ab',C.navy],[C.cream,'#e9d9b4',C.denim],[C.rust,'#d06a4e',C.red2],[C.cream,'#efe0bf',C.must],[C.must,'#e9b95a','#c98f2a'],[C.sage,'#a3c08e','#78966a'],[C.cream,'#f3e7cb',C.sage],[C.rose,'#e69a8a','#c86a5c'],[C.rust,C.red2,C.must]];
  const N=pal.length,dd=Math.min(A,B)/(N+.6);k.fillStyle=pal[0][0];k.fillRect(0,0,W,H);
  for(let r=0;r<N;r++){const a=A-r*dd,b=Math.max(4,B-r*dd),am=a-dd/2,bm=Math.max(2,b-dd/2),P=pal[r];k.fillStyle=P[0];k.beginPath();k.ellipse(cx,cy,a,b,0,0,7);k.fill();
   /* 땋은 줄: 고리를 따라 비스듬한 가닥을 엇갈려 */
   const per=Math.PI*(3*(am+bm)-Math.sqrt((3*am+bm)*(am+3*bm))),n=Math.max(8,Math.round(per/(dd*.62)));
   for(let i=0;i<n;i++){const t=i/n*Math.PI*2,x=cx+Math.cos(t)*am,y=cy+Math.sin(t)*bm,tg=Math.atan2(Math.cos(t)*bm,-Math.sin(t)*am),side=i%2?1:-1,nx=Math.cos(tg+Math.PI/2),ny=Math.sin(tg+Math.PI/2);
    const col=R()<.72?P[0]:R()<.5?P[1]:P[2],ox=x+nx*side*dd*.17,oy=y+ny*side*dd*.17;k.save();k.translate(ox,oy);k.rotate(tg+side*.75);
    k.fillStyle=col;k.beginPath();k.ellipse(0,0,dd*.42,dd*.2,0,0,7);k.fill();k.fillStyle='rgba(255,255,255,.18)';k.beginPath();k.ellipse(-dd*.06,-dd*.05,dd*.26,dd*.07,0,0,7);k.fill();
    k.strokeStyle='rgba(40,25,15,.28)';k.lineWidth=1.4;k.beginPath();k.ellipse(0,0,dd*.42,dd*.2,0,0,7);k.stroke();k.restore()}
   k.strokeStyle='rgba(40,25,15,.25)';k.lineWidth=1.5;k.beginPath();k.ellipse(cx,cy,a,b,0,0,7);k.stroke()}
  k.restore();frGrain(k,W,H,12,55)}};
function rugPaint(t){if(FRM.pic[t])return FRM.pic[t];const g=FRM.rugs[t],c=frCv(g.nw,g.nh),k=c.getContext('2d');try{RUGP[t](k,g.nw,g.nh)}catch(e){console.error('frames: 카페트 무늬 실패',t,e)}
 const P=frCv(g.tw,g.th);P.getContext('2d').drawImage(c,0,0,g.tw,g.th);P.src=c;return FRM.pic[t]=P}

/* ---------------- 텍스처 · 재질 · 판 ---------------- */
function frTexOf(t){const o=FRM.tex[t];if(o&&!o._ftmp)return o;const c=FRM.rugs[t]?rugPaint(t):frPaint(t);if(o){if(!c.tmp){o.image=c;o._ftmp=0;o.needsUpdate=true}return o}const x=new THREE.CanvasTexture(c);x._ftmp=c.tmp?1:0;x.encoding=THREE.sRGBEncoding;x.anisotropy=Math.min(4,(typeof R!=='undefined'&&R&&R.capabilities)?R.capabilities.getMaxAnisotropy():1);return FRM.tex[t]=x}
function frMatOf(t){return FRM.mat[t]||(FRM.mat[t]=new THREE.MeshLambertMaterial({map:frTexOf(t)}))}
function frPlaneGeo(t){const g=FRM.rugs[t];if(g){const q=g.sh==='rect'?new THREE.PlaneGeometry(g.w,g.d):new THREE.CircleGeometry(.5,72);if(g.sh!=='rect')q.scale(g.w,g.d,1);q.rotateX(-Math.PI/2);q.translate(0,.0605,0);return q}
 const {pw,ph}=frDims(t),q=new THREE.PlaneGeometry(pw+.004,ph+.004);q.translate(0,DCFR.Yc,DCFR.zp);return q}
function frPlane(t,mat){const k='pg_'+t;FRM[k]=FRM[k]||frPlaneGeo(t);const m=new THREE.Mesh(FRM[k],mat||frMatOf(t));m.receiveShadow=true;m.castShadow=false;m.userData.frPic=1;return m}

/* ---------------- 이젤 · 못과 줄 ---------------- */
function frEaselGeo(land){const k=land?'dc_easel_l':'dc_easel_p';if(GEO[k])return GEO[k];const FH=land?.7:.82,Yc=DCFR.Yc,yb=Yc-FH/2,top=Yc+FH/2+.15,W1=0xcf9a62,W2=0xa8743f,p=[];
 const ROD=(a,b,r,c,n=8)=>{const q=lkAim(a,b);return pt(cyl(r,r,q.L,n),c,q.pos,q.rot)};
 for(const s of[1,-1])p.push(ROD([s*.05,top,-.078],[s*.34,0,-.078],.022,W1),pt(new THREE.SphereGeometry(.026,8,6),W2,[s*.34,.01,-.078]));
 p.push(ROD([0,top-.03,-.098],[0,0,-.56],.021,W2),pt(lkRb(.16,.05,.05,.015,.008),W2,[0,top-.02,-.085]));
 p.push(pt(lkRb(.66,.034,.1,.012,.006),W1,[0,yb-.019,-.035]),pt(lkRb(.66,.045,.016,.008,.004),W2,[0,yb-.004,.013]));
 for(const s of[1,-1])p.push(ROD([s*.2,yb-.03,-.075],[s*.24,yb-.12,-.078],.012,W2,6));
 p.push(ROD([-.27,.36,-.078],[.27,.36,-.078],.014,W2,6),ROD([0,.36,-.08],[0,.3,-.43],.006,0x6b4a35,4));
 const g=mg(p);lkSmooth(g,40);g.computeBoundingSphere();return GEO[k]=g}
function frHangGeo(t){const k='dc_hang_'+t;if(GEO[k])return GEO[k];const {FW,FH}=frDims(t),Yc=DCFR.Yc,ty=Yc+FH/2,ny=ty+.15,p=[];
 const ROD=(a,b,r,c,n=6)=>{const q=lkAim(a,b);return pt(cyl(r,r,q.L,n),c,q.pos,q.rot)};
 for(const s of[1,-1])p.push(ROD([s*FW*.3,ty-.03,-.047],[0,ny,-.047],.0045,0x5b4636));
 p.push(pt(new THREE.SphereGeometry(.016,10,8),0xd8b25e,[0,ny,-.044],0,[1,1,.6]),pt(new THREE.SphereGeometry(.007,6,4),0xa8853a,[0,ny-.004,-.035]));
 const g=mg(p);g.computeBoundingSphere();return GEO[k]=g}
function frExtras(o){const d=sdef(o);if(!o.m||!frIsF(o.t))return;const g=o.m,mm=g.children[0];for(const c of g.children.slice())if(c.userData.frX)g.remove(c);
 const land=d.bx>.4,easel=!o.in&&o.yo==null;const add=(geo)=>{const m=mesh(geo);m.userData.frX=1;g.add(m)};if(easel)add(frEaselGeo(land));else add(frHangGeo(o.t))}

/* ---------------- 붙일 면 찾기(광선) ----------------
   액자 앞(+z, 돌린 방향)에서 0.9m 앞에 서서 뒤로 광선을 쏴, 앞을 보는 면(벽·구조물)에 닿는지 봐요.
   밖: 그 자리 위로 0.15m마다 쏴서 면의 높이를 재고, 액자 가운데 = min(1.22, 면 꼭대기 − 액자 반 − 0.04).
   (광선은 액자 자리 1.4m 뒤까지 — 집처럼 충돌 상자보다 벽이 안쪽에 있는 것도 붙어요) 3×3 광선 중 6개 넘게 닿아야 붙어요(가는 기둥에는 안 붙음). 닿은 곳 중 가장 앞에 액자 뒤판을 대요. */
const FR_RC=new THREE.Raycaster(),FR_V=new THREE.Vector3(),FR_D=new THREE.Vector3(),FR_N=new THREE.Vector3();
function frMeshes(o,L,st){o.traverseVisible(c=>{if(c.isMesh&&!c.isSkinnedMesh&&!c.isInstancedMesh&&!(c.userData&&(c.userData.frPic||c.userData.frX))){c.userData.frS=st;L.push(c)}})}
function frTargets(x,z,inR){const L=[];if(inR){const G=INT.gr&&INT.gr[INT.kind];if(G){G.updateMatrixWorld(true);frMeshes(G,L,null)}}
 for(const s of structs){if(!s.m||!s.m.parent||!s.m.visible)continue;if(!!s.in!==inR)continue;if(inR&&s.hk!==curHK())continue;const d=sdef(s);if(!d||d.pass||d.floor||frIsF(s.t)||d.water)continue;
  const R0=Math.max(d.bx||1,d.bz||1)*(d.s||1)+2.6;if(Math.abs(s.x-x)>R0||Math.abs(s.z-z)>R0)continue;s.m.updateMatrixWorld(true);frMeshes(s.m,L,s)}return L}
function frCast(L,ox,oy,oz,fx,fz,far){FR_RC.set(FR_V.set(ox,oy,oz),FR_D.set(-fx,0,-fz));FR_RC.far=far||2.3;const h=FR_RC.intersectObjects(L,false);
 for(const q of h){if(!q.face)continue;FR_N.copy(q.face.normal).transformDirection(q.object.matrixWorld);if(Math.abs(FR_N.x*fx+FR_N.z*fz)<.35)continue;return{d:q.distance,s:q.object.userData.frS}}return null}
function frSupport(t,x,z,r,inR){const {FW,FH}=frDims(t),fx=Math.sin(r),fz=Math.cos(r),sx=Math.cos(r),sz=-Math.sin(r),L=frTargets(x,z,inR);if(!L.length)return null;
 const gy=inR?INT.y:hAt(x,z)-.04;let yc=DCFR.Yc;
 if(!inR){let i0=-1,top=-1;for(let i=0;i<16;i++){const h=.25+i*.15,c=frCast(L,x+fx*.9,gy+h,z+fz*.9,fx,fz);if(c){if(i0<0){if(h>.6)break;i0=i}top=h}else if(i0>=0)break}
  if(i0<0||top<.55)return null;yc=Math.min(DCFR.Yc,top+.07-FH/2-.04);yc=Math.max(yc,FH/2+.06)}
 let n=0,dmin=99;const hit=new Set(),far=inR?14:2.3;for(const u of[-.36,0,.36])for(const v of[-.36,0,.36]){const c=frCast(L,x+sx*u*FW+fx*.9,gy+yc+v*FH,z+sz*u*FW+fz*.9,fx,fz,far);if(c){n++;dmin=Math.min(dmin,c.d);if(c.s)hit.add(c.s)}}
 if(n<6)return null;const k=.9-dmin+.05;return{x:x+fx*k,z:z+fz*k,yc,hit}}

{const _g=ghostPos;ghostPos=function(){const pr=_g.apply(this,arguments);const b=BUILDS[bmode];if(!b||!b.wall||!frIsF(bmode))return pr;
 const key=[bmode,pr.x.toFixed(2),pr.z.toFixed(2),(pr.r||0).toFixed(3),pr.in?curHK():'o',structs.length].join('|');let sp;
 if(FRM.cache&&FRM.cache.k===key)sp=FRM.cache.sp;else{try{sp=frSupport(bmode,pr.x,pr.z,pr.r||0,!!pr.in)}catch(e){sp=null}FRM.cache={k:key,sp}}
 if(!sp){if(!pr.in)pr.easel=1;return pr}
 const sv=[BPIN.on,BPIN.x,BPIN.z];BPIN.on=true;BPIN.x=sp.x;BPIN.z=sp.z;FRM.ign=sp.hit;
 try{const p2=_g.apply(this,arguments);if(p2.ok||!pr.ok){p2.snap=1;if(!p2.in)p2.yo=(sp.yc-DCFR.Yc)||1e-4;return p2}if(!pr.in)pr.easel=1;return pr}finally{BPIN.on=sv[0];BPIN.x=sv[1];BPIN.z=sv[2];FRM.ign=null}}}
/* 붙는 면이 된 구조물과는 겹침을 안 봐요(벽보다 충돌 상자가 큰 집 등) */
{const _bh=bldHit;bldHit=function(b,x,z,r,s){if(FRM.ign&&FRM.ign.has(s))return false;return _bh.apply(this,arguments)}}

/* 구조물에 그림·무늬 판 + 이젤/못 */
{const _as=addStruct;addStruct=function(s){const r=_as.apply(this,arguments),o=r||s;try{if(o&&o.m&&(frIsF(o.t)||FRM.rugs[o.t])){o.m.add(frPlane(o.t));if(frIsF(o.t))frExtras(o)}}catch(e){console.error('frames: 판 붙이기 실패',e)}return r}}
/* 받치던 구조물을 치우면: 밖에 붙어 있던 액자는 다시 재 보고, 붙을 곳이 없으면 이젤로 */
{const _rs=removeStruct;removeStruct=function(s){const r=_rs.apply(this,arguments);try{if(s&&!frIsF(s.t)&&!s.in)for(const f of structs){if(!frIsF(f.t)||f.in||f.yo==null||!f.m)continue;if(Math.abs(f.x-s.x)>6||Math.abs(f.z-s.z)>6)continue;
  const sp=frSupport(f.t,f.x-Math.sin(f.r||0)*.05,f.z-Math.cos(f.r||0)*.05,f.r||0,false);if(!sp){f.yo=undefined;f.m.position.y=hAt(f.x,f.z)-.04;frExtras(f)}}}catch(e){}return r}}
/* 미리보기: 붙은 높이 · 이젤/못도 같이 */
function frGhost(){if(!ghost||!bmode||!frIsF(bmode))return;const g=ghost.userData.g;if(!g)return;if(!g.in&&g.yo!=null)ghost.position.y=hAt(g.x,g.z)-.04+g.yo;
 const want=g.easel?'e':g.snap||g.in?'h':'';if(ghost.userData.frw!==want){for(const c of ghost.children.slice())ghost.remove(c);ghost.userData.frw=want;if(want){const m=new THREE.Mesh(want==='e'?frEaselGeo(BUILDS[bmode].bx>.4):frHangGeo(bmode),ghost.material);ghost.add(m)}}}
function frHook(){if(!R||R._fr)return;R._fr=1;const _r=R.render;R.render=function(sc,ca){if(sc===scene&&ca===cam)try{frGhost()}catch(e){}return _r.apply(this,arguments)}}
if(typeof R!=='undefined'&&R)frHook();else{const _ir=initRenderer;initRenderer=function(){_ir();frHook()}}

/* ---------------- 아이콘: 그림 판을 같이 찍어요 ---------------- */
function frIcon(t){const L=lkIconKit(),m=frPlane(t,new THREE.MeshToonMaterial({map:frTexOf(t),gradientMap:L.m.material.gradientMap}));L.m.add(m);
 try{const k='kit_'+t,rot=frIsF(t)?[.06,-.32,0]:lkRotOf(k);ICON[k]=lkIconFrom(GEO[BUILDS[t].g],rot,lkCatOf(k))}finally{L.m.remove(m);m.material.dispose()}}
/* 게임을 켤 때: 카페트(가벼움)는 바로, 액자 그림(캐릭터·모델 찍기)은 지도를 그린 뒤 하나씩 천천히 */
function frWarm(){for(const t in FRM.rugs)try{frIcon(t)}catch(e){console.error('frames: 카페트 아이콘',e)}
 FRM.q=DCF.map(d=>d[0]).sort((a,b)=>(a==='frame_dog'||a==='frame_plat')-(b==='frame_dog'||b==='frame_plat'));const step=()=>{const t=FRM.q.shift();if(!t){frDone();return}try{frTexOf(t);frIcon(t)}catch(e){console.error('frames: 액자 그림',t,e)}if(typeof hudDirty!=='undefined')hudDirty=true;setTimeout(step,FRM.q.length?90:0)};setTimeout(step,400)}
{const _mm=makeMap;makeMap=function(){const r=_mm.apply(this,arguments);try{frWarm()}catch(e){console.error('frames: 준비 실패',e)}return r}}

/* 카페트(지나갈 수 있는 판) 위에는 풀·꽃·자갈 장식이 안 나게(dress.js는 지나갈 수 없는 구조물만 비워요) */
{const _di=dressItems;dressItems=function(r,ri){const out=_di.apply(this,arguments);const L=structs.filter(q=>FRM.rugs[q.t]&&!q.in&&Math.abs(q.x-r.cx)<REG/2+3&&Math.abs(q.z-r.cz)<REG/2+3);if(!L.length)return out;const o2=[];
 for(let i=0;i<out.length;i+=7){const x=out[i+1],z=out[i+3];let hide=false;for(const q of L){const g=FRM.rugs[q.t],c=Math.cos(q.r||0),sn=Math.sin(q.r||0),dx=x-q.x,dz=z-q.z,lx=dx*c-dz*sn,lz=dx*sn+dz*c,a=g.w/2+.18,b=g.d/2+.18;
   if(g.sh==='rect'?Math.abs(lx)<a+.12&&Math.abs(lz)<b:(lx*lx)/(a*a)+(lz*lz)/(b*b)<1){hide=true;break}}if(!hide)for(let j=0;j<7;j++)o2.push(out[i+j])}return o2}}
