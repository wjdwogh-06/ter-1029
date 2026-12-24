'use strict';
/* ===== 농사 (112차, 기획자 12-24 22:27·22:30) =====
   '농사 기지는 내 집 구역 전체가 밭, 2배 빨리', '밭도 만들어 줘 3×3 형태, 그 밭 위에서는 1.5배', '씨앗은 농사 기지 구역이나 밭 위에만', '씨앗은 8개 정도'.
   작물은 구조물이 아니라 밭 주인 구조물(pfarm·field)의 s.cr = {칸 번호: [작물 번호, 심은 시각(초)]} 에 적어요 → 저장·같이 하기(r107 기지 줄의 10번째 칸)가 그대로 따라와요.
   그리기는 종류·자람 단계마다 InstancedMesh 하나(가까운 것만). 남의 다 자란 작물은 훔칠 수 있어요(r107 'h' 기록). */
const CROPS=[   /* t = 원래 자라는 시간(분, 농사 기지는 ÷2·밭은 ÷1.5), sp = 씨앗 값, p = 파는 값, f = 먹으면 에너지 */
 {id:'carrot',n:'당근',t:20,sp:10,p:16,f:6},{id:'potato',n:'감자',t:40,sp:20,p:34,f:8},{id:'tomato',n:'토마토',t:60,sp:26,p:50,f:10},{id:'corn',n:'옥수수',t:90,sp:34,p:70,f:12},
 {id:'berry',n:'딸기',t:120,sp:44,p:94,f:12},{id:'pumpkin',n:'호박',t:180,sp:60,p:132,f:18},{id:'melon',n:'수박',t:240,sp:75,p:170,f:22},{id:'pine',n:'파인애플',t:480,sp:130,p:300,f:26}];
const FARM={sel:null,max:4,reach:2.1,n:3,im:{},t:0,dirty:1,K:{pfarm:2,field:1.5},cap:420};
const cropIx=id=>CROPS.findIndex(c=>c.id===id),isCrop=k=>/^crop_/.test(k),isSeed=k=>/^seed_/.test(k);
for(const c of CROPS){ITEMS['crop_'+c.id]={n:c.n,ic:'ci_'+c.id,ty:'fish',food:c.f,p:c.p,d:'농작물. 생선·농작물 자판기나 농사 기지 제작대에서 팔아요. 먹어도 돼요'};
 const tx=m=>m>=60?(m/60).toFixed(1).replace('.0','')+'시간':Math.round(m)+'분';
 ITEMS['seed_'+c.id]={n:c.n+' 씨앗',ic:'cs_'+c.id,ty:'res',p:c.sp,d:`농사 기지 땅에서 ${tx(c.t/2)}, 밭에서 ${tx(c.t/1.5)} 뒤 거둬요 · 하나에 ${c.p}동전`}}
BUILDS.field={n:'밭',g:'fm_field',s:1,bx:1.45,bz:1.45,pass:1,hp:300,c:{},kit:'kit_field',fixR:1,tilt:.22,foot:[1.4,1.4],d:'3×3칸 밭. 씨앗을 심으면 1.5배 빨리 자라요. 한 사람에 4개까지'};
const cropHost=s=>!!FARM.K[s.t]&&!s.in;

/* ---------- 칸 자리 ---------- */
function farmPlots(s){if(s.plots)return s.plots;const L=[],c=Math.cos(s.r||0),n=Math.sin(s.r||0),add=(i,lx,lz,up)=>{const x=s.x+lx*c+lz*n,z=s.z-lx*n+lz*c;L.push({i,x,z,y:(up?hAt(s.x,s.z):gridH(x,z))+(up||.17)})};
 if(s.t==='field'){for(let j=0;j<3;j++)for(let i=0;i<3;i++)add(j*3+i,(i-1)*.86,(j-1)*.86,.3)}
 else for(let j=0;j<10;j++)for(let i=0;i<10;i++){const lx=-7.2+i*1.6,lz=-4.6+j*1.6;if(Math.abs(lx)<2.9&&lz>-2.7&&lz<3.2||Math.abs(lx)<1.2&&lz>0)continue;const k=L.length;add(j*10+i,lx,lz,0);if(!farmSoil(L[k].x,L[k].z))L.length=k}
 return s.plots=L}
/* 밭이 될 수 있는 땅: 물가·길·바위 언덕·설치 금지 원이 아닌 곳 */
function farmSoil(x,z){return hAt(x,z)>.75&&!onDock(x,z)&&!nobAt(x,z)&&!(PATHS.length&&pathD(x,z)<1.9)&&!mesaAt(x,z,.5)}
const plotFree=(s,q)=>!(s.cr&&s.cr[q.i])&&!structs.some(o=>o!==s&&!o.in&&!sdef(o).pass&&Math.abs(o.x-q.x)<3&&Math.abs(o.z-q.z)<3&&inStruct(o,q.x,q.z,.3));
const cropDur=(s,ci)=>CROPS[ci].t*60/FARM.K[s.t];   /* 초 */
const cropAge=(s,e)=>Math.max(0,(Date.now()/1000-e[1])/cropDur(s,e[0]));
const cropLeftTx=(s,e)=>{const m=Math.ceil((1-cropAge(s,e))*cropDur(s,e[0])/60);return m>=60?`${(m/60)|0}시간${m%60?' '+m%60+'분':''}`:m+'분'};

/* ---------- 심기 · 거두기 ---------- */
{const _bt=bagTap;bagTap=function(k){if(!isSeed(k)||!invN(k))return _bt.apply(this,arguments);if(FARM.sel===k){FARM.sel=null;toast('씨앗을 넣었어요');sfx(500,.05);hudDirty=true;return}
  FARM.sel=k;closePanel();sfx(700,.05);const h=structs.some(s=>s.own&&cropHost(s));toast(h?`🌱 ${ITEMS[k].n}을 들었어요 · 밭에서 오른쪽 조이스틱을 톡`:'🌱 씨앗은 농사 기지 땅이나 밭 위에만 심을 수 있어요');hudDirty=true}}
function farmFind(){if(INT.on||bmode||P.dead||WTR.st==='swim'||fishing)return null;let ripe=null,bd=1.5,own=null,od=FARM.reach;const fx=P.x+Math.sin(P.rot)*.7,fz=P.z+Math.cos(P.rot)*.7,seed=FARM.sel&&invN(FARM.sel)>0?FARM.sel:null;
 for(const s of structs){if(!cropHost(s)||dist(s.x,s.z,P.x,P.z)>(s.t==='field'?4.5:15))continue;if(!s.own&&!s.r107)continue;
  if(s.cr)for(const q of farmPlots(s)){const e=s.cr[q.i];if(!e)continue;const d=dist(q.x,q.z,P.x,P.z);if(d<bd&&cropAge(s,e)>=1){bd=d;ripe={s,q,e}}}
  if(seed&&s.own)for(const q of farmPlots(s)){const d=dist(q.x,q.z,fx,fz);if(d<od&&plotFree(s,q)){od=d;own={s,q}}}}
 if(ripe){const s=ripe.s,L=farmPlots(s).filter(q=>s.cr[q.i]&&dist(q.x,q.z,P.x,P.z)<FARM.reach&&cropAge(s,s.cr[q.i])>=1);
  if(s.r107&&raidState(s.r107).np>Date.now())return null;return{k:'crop',s,L,x:ripe.q.x,z:ripe.q.z,rr:.55,gap:bd,lab:`${s.own?'🧺':'🥷'} ${CROPS[ripe.e[0]].n} ${s.own?'거두기':'훔치기'}${L.length>1?' ×'+L.length:''}`}}
 if(own){const n=Math.min(FARM.n,invN(seed)),L=farmPlots(own.s).filter(q=>dist(q.x,q.z,own.q.x,own.q.z)<1.75&&plotFree(own.s,q)).sort((a,b)=>dist(a.x,a.z,own.q.x,own.q.z)-dist(b.x,b.z,own.q.x,own.q.z)).slice(0,n);
  return{k:'plant',s:own.s,L,x:own.q.x,z:own.q.z,rr:.55,gap:od,lab:`🌱 ${ITEMS[seed].n} 심기${L.length>1?' ×'+L.length:''}`}}
 return null}
{const _ft=findTarget;findTarget=function(){const t=_ft.apply(this,arguments);if(t)return t;return farmFind()}}
{const _ia=interact;interact=function(){const t=target;if(!t||t.k!=='crop'&&t.k!=='plant')return _ia.apply(this,arguments);if(!inp.actEdge||P.cd>0||!structs.includes(t.s))return;const s=t.s;P.rot=Math.atan2(t.x-P.x,t.z-P.z);
  if(t.k==='plant'){const k=FARM.sel;if(!k)return;const ci=cropIx(k.slice(5)),now=Math.floor(Date.now()/1000);let n=0;s.cr=s.cr||{};for(const q of t.L){if(!invN(k)||!plotFree(s,q))continue;take(k,1);s.cr[q.i]=[ci,now];n++;puff(q.x,q.y+.1,q.z,0x7a5230,4,.4)}
   if(!n)return;P.cd=.28;P.a.play('Interact',{once:1,lock:.25,force:1,speed:1.8});sfx(260,.07,'triangle',.05,.7);ftext(t.x,groundY(t.x,t.z)+1.3,t.z,`🌱 ${invN(k)}개 남음`,'#d9f2c0');if(!invN(k))FARM.sel=null}
  else{if(s.r107&&R107.dbOk===false){r107NoW();return}const got={},ev=[];let full=false;for(const q of t.L){const e=s.cr&&s.cr[q.i];if(!e||cropAge(s,e)<1)continue;const id='crop_'+CROPS[e[0]].id;if(!bagHas(id)){full=true;continue}give(id,1);got[id]=(got[id]||0)+1;ev.push(q.i+':'+e[1]);delete s.cr[q.i];puff(q.x,q.y+.4,q.z,0x8fc46a,5,.45)}
   if(!ev.length){if(full)bagFullMsg();return}if(s.r107){r107Act(s.r107,'h',r107Key(s),ev.join(','));S.np111=0}
   P.cd=.35;P.a.play('PickUp',{once:1,lock:.32,force:1,speed:1.8});sfx(620,.06,'sine',.045);sfx(930,.05,'sine',.03);let j=0;for(const id in got)ftext(t.x,groundY(t.x,t.z)+1.5+j++*.5,t.z,`+${got[id]} ${ITEMS[id].n}`,'#b8f0c0')}
  FARM.dirty=1;target=null;hudDirty=true;if(s.own)save()}}

/* ---------- 같이 하기: 밭 내용을 숫자 한 줄로 ---------- */
const cropEnc=s=>{const o=[];for(const i in s.cr)o.push(+i,s.cr[i][0],s.cr[i][1]);return o};
function cropRecv(s,a,pend,key){const cr={};if(Array.isArray(a))for(let k=0;k+2<a.length&&k<360;k+=3){const i=+a[k],c=+a[k+1],t=+a[k+2];if(i>=0&&i<100&&CROPS[c]&&t>0)cr[i|0]=[c|0,Math.min(t,Date.now()/1000+60)]}
 for(const [,e] of pend)if(e[4]==='h'&&String(e[5])===key)for(const w of String(e[6]||'').split(',').slice(0,40)){const [i,t]=w.split(':');if(cr[i]&&cr[i][1]===+t)delete cr[i]}
 s.cr=cr;FARM.dirty=1}
/* 주인이 돌아왔을 때: 훔쳐 간 칸을 비워요 */
function cropLost(e){let n=0;const s=structs.find(o=>o.own&&cropHost(o)&&r107Key(o)===String(e[5]));if(!s||!s.cr)return 0;for(const w of String(e[6]||'').split(',').slice(0,40)){const [i,t]=w.split(':');if(s.cr[i]&&s.cr[i][1]===+t){delete s.cr[i];n++}}FARM.dirty=1;return n}

/* ---------- 설치 규칙 · 농사 기지 땅 ---------- */
{const _gp=ghostPos;ghostPos=function(){const g=_gp.apply(this,arguments);if(!g||!g.ok||g.in||bmode==='demo')return g;const no=w=>{g.ok=false;g.why=w;return g},b=BUILDS[bmode];
  if(bmode==='field'){if(structs.filter(s=>s.own&&s.t==='field').length>=FARM.max)return no(`밭은 한 사람에 ${FARM.max}개까지예요`);if(structs.some(s=>s.t==='pfarm'&&!s.in&&zoneIn(zoneRect(s.x,s.z,s.r,s.t),g.x,g.z,1.4)))return no('농사 기지 땅은 이미 모두 밭이에요')}
  if(b&&!isZoneT(bmode))for(const s of structs)if(s.cr&&cropHost(s)&&dist(s.x,s.z,g.x,g.z)<16)for(const q of farmPlots(s))if(s.cr[q.i]&&zoneIn({x:g.x,z:g.z,r:g.r||0,hw:b.bx,b:b.bz,f:b.bz},q.x,q.z,.25))return no('작물과 겹쳐요');return g}}
/* 땅 한 장: 이랑이 물결처럼 솟은 갈색 밭. 가장자리는 풀밭 아래로 스며들어 네모 자국이 안 보여요 */
function farmGround(s){const c=Math.cos(s.r||0),n=Math.sin(s.r||0),D=.4,X0=-ZONE.hw,Z0=-ZONE.back,NX=Math.round(ZONE.hw*2/D),NZ=Math.round((ZONE.back+ZONE.front)/D),P0=[],C=[],I=[],A=new THREE.Color(0x8a5c38).convertSRGBToLinear(),B=new THREE.Color(0x5f3c24).convertSRGBToLinear(),W=new THREE.Color(0xb98d5f).convertSRGBToLinear(),q=new THREE.Color();
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const lx=X0+i*D,lz=Z0+j*D,x=s.x+lx*c+lz*n,z=s.z-lx*n+lz*c,e=Math.min(lx-X0,-X0-lx,lz-Z0,Z0+NZ*D-lz)-hash(x*3|0,z*3|0,41)*.45,ed=clamp(e/.6,0,1),ok=farmSoil(x,z)?1:0,
   path=Math.abs(lx)<1.15&&lz>0||Math.abs(lx)<2.5&&lz>-2.4&&lz<2.7,rd=Math.pow(.5+.5*Math.cos((lz+4.6)/1.6*Math.PI*2),1.2),h=path?.1:.085+.12*rd,k=hash(i,j,42);
   P0.push(x-s.x,gridH(x,z)+(ok?lerp(-.12,h,ed):-.3),z-s.z);if(path)q.copy(W).multiplyScalar(.9+k*.18);else q.copy(B).lerp(A,rd).multiplyScalar(.88+k*.24);C.push(q.r,q.g,q.b)}
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,d=a+NX+1;I.push(a,d,b,b,d,d+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P0,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
 const m=new THREE.Mesh(g,MATT);m.position.set(s.x,0,s.z);m.receiveShadow=true;scene.add(m);s.fg=m}
function farmClear(s){const R=[],q=zoneRect(s.x,s.z,s.r,s.t),N=Math.ceil(14/CELL),cx=(s.x/CELL)|0,cz=(s.z/CELL)|0;for(let j=-N;j<=N;j++)for(let i=-N;i<=N;i++){const k=(cz+j)*CN+cx+i,o=objs.get(k);if(!o||o.re>=1e8||!zoneIn(q,o.x,o.z,.6))continue;o.re=1e9;depSet.delete(k);refreshObj(o);R.push(k)}s.clr=R}
{const _as=addStruct;addStruct=function(s){const r=_as.apply(this,arguments);try{if(r&&cropHost(r)){r.plots=null;FARM.dirty=1;if(r.t==='pfarm'){farmGround(r);if(regions.length&&regions[0].m)farmClear(r);if(mode==='play')dressDirty(r.x,r.z,14)}}}catch(e){console.error('농사 기지',e)}return r}}
{const _rs=removeStruct;removeStruct=function(s){const r=_rs.apply(this,arguments);if(s&&s.fg&&!structs.includes(s)){scene.remove(s.fg);s.fg.geometry.dispose();s.fg=null;for(const k of s.clr||[]){const o=objs.get(k);if(o){o.re=0;o.hp=OBJT[o.t].hp;refreshObj(o)}}s.clr=null;if(regions.length)dressDirty(s.x,s.z,14)}FARM.dirty=1;return r}}
/* 밭 위에는 풀·꽃이 안 나요 */
{const _di=dressItems;dressItems=function(r){const L=_di.apply(this,arguments),Z=structs.filter(s=>s.t==='pfarm'&&!s.in&&Math.abs(s.x-r.cx)<REG/2+14&&Math.abs(s.z-r.cz)<REG/2+14).map(s=>zoneRect(s.x,s.z,s.r,s.t));if(!Z.length)return L;
  const o=[];for(let i=0;i<L.length;i+=7)if(!Z.some(q=>zoneIn(q,L[i+1],L[i+3],-.3)))o.push(...L.slice(i,i+7));return o}}

/* ---------- 그리기 ---------- */
function cropMesh(key){let m=FARM.im[key];if(m)return m;const g=GEO[key];if(!g)return null;m=new THREE.InstancedMesh(g,MAT,FARM.cap);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;C1.setRGB(1,1,1);for(let i=0;i<FARM.cap;i++)m.setColorAt(i,C1);m.instanceColor.needsUpdate=true;m.count=0;scene.add(m);return FARM.im[key]=m}
function cropDraw(){const cnt={},q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),k=new THREE.Vector3(),M=new THREE.Matrix4();
 if(!INT.on)for(const s of structs){if(!s.cr||!cropHost(s)||dist(s.x,s.z,P.x,P.z)>55)continue;const K=s.t==='field'?.95:1.36;
  for(const p of farmPlots(s)){const c=s.cr[p.i];if(!c)continue;const a=cropAge(s,c),st=a>=1?2:a>=.3?1:0,key=st?'cp_'+CROPS[c[0]].id+'_'+st:'cp_sprout',m=cropMesh(key);if(!m)continue;const n=cnt[key]||0;if(n>=FARM.cap)continue;
   const z=K*(st===2?1:st===1?.55+.45*(a-.3)/.7:.6+a*1.5)*(.93+hash(p.i,s.x|0,43)*.14);e.set(0,hash(p.i,s.z|0,44)*.9-.45,0);m.setMatrixAt(n,M.compose(v.set(p.x,p.y,p.z),q.setFromEuler(e),k.set(z,z,z)));cnt[key]=n+1}}
 for(const key in FARM.im){const m=FARM.im[key],n=cnt[key]||0;if(n||m.count){m.count=n;m.instanceMatrix.needsUpdate=true}m.visible=n>0}}
/* 심을 칸 표시 */
function farmMark(){let G=FARM.mk;const t=target&&target.k==='plant'?target:null;if(!t){if(G)G.visible=false;return}if(!G){G=FARM.mk=new THREE.Group();const g=new THREE.RingGeometry(.26,.34,20);g.rotateX(-Math.PI/2);const m=new THREE.MeshBasicMaterial({color:0xf4ffd8,transparent:true,opacity:.9,depthWrite:false});for(let i=0;i<FARM.n;i++){const r=new THREE.Mesh(g,m);r.renderOrder=5;G.add(r)}scene.add(G)}
 G.visible=true;G.children.forEach((r,i)=>{const q=t.L[i];r.visible=!!q;if(q)r.position.set(q.x,q.y+.1,q.z)})}
{const _ue=updEnv;updEnv=function(dt){const r=_ue.apply(this,arguments);if(mode!=='play')return r;try{FARM.t-=dt||0;if(FARM.t<=0||FARM.dirty){FARM.t=1.5;FARM.dirty=0;cropDraw()}farmMark();if(FARM.sel&&!invN(FARM.sel))FARM.sel=null}catch(e){if(!FARM.err){FARM.err=1;console.error('농사',e)}}return r}}
/* 가장 가까운 작물 위: 남은 시간 */
{const _df=drawFx;drawFx=function(dt){_df.apply(this,arguments);if(mode!=='play'||INT.on||target&&target.k==='crop')return;let b=null,bd=1.7;for(const s of structs){if(!s.cr||!cropHost(s)||dist(s.x,s.z,P.x,P.z)>15)continue;for(const q of farmPlots(s)){const e=s.cr[q.i];if(!e)continue;const d=dist(q.x,q.z,P.x,P.z);if(d<bd){bd=d;b={s,q,e}}}}
  if(!b)return;const a=cropAge(b.s,b.e);if(a>=1)return;const p=scr(b.q.x,b.q.y+1.35,b.q.z),k=Math.max(.8,UIS*1.25);if(p[2])uiPill(fctx,`🌱 ${CROPS[b.e[0]].n} ${cropLeftTx(b.s,b.e)}`,p[0],p[1],10.5*k,'rgba(74,122,58,.9)','#fff','rgba(255,255,255,.3)')}}

/* ---------- 농사 기지 제작대: 어디 안 가도 팔 수 있어요 ---------- */
function cropSellHtml(){const L=bagList().filter(isCrop),all=L.reduce((a,k)=>a+ITEMS[k].p*invN(k),0);
 return`<div class="sec">🧺 농작물 팔기${L.length?` · <button class="btn" data-a="csell" data-k="*" style="padding:4px 10px;font-size:12.5px">모두 팔기 +${all}</button>`:''}</div>`+(L.map(k=>`<div class="row">${invIcon(k)}<div class="tx">${ITEMS[k].n} ×${invN(k)}<small>개당 ${ITEMS[k].p} 동전</small></div><button class="btn g" data-a="csell" data-k="${k}">팔기 +${ITEMS[k].p*invN(k)}</button></div>`).join('')||'<div class="row"><div class="tx">가방에 농작물이 없어요</div></div>')}
$('pbody').addEventListener('click',e=>{const b=e.target.closest('[data-a="csell"]');if(!b||panel!=='bench')return;let g=0,c=0;for(const k of b.dataset.k==='*'?bagList().filter(isCrop):[b.dataset.k]){const n=isCrop(k)?invN(k):0;if(n>0&&take(k,n)){g+=ITEMS[k].p*n;c+=n}}
 if(c){S.coins+=g;sfx(700,.07);sfx(980,.05,'sine',.03);toast(`🪙 농작물 ${c}개를 팔았어요 · +${g} 동전`);hudDirty=true;save()}renderPanel()});

/* ---------- 모양 ---------- */
function farmGeo(){const S=(r,c,p,s,a=8,b=6)=>pt(new THREE.SphereGeometry(r,a,b),c,p,0,s),rod=(a,b,r,c,n=5)=>lkRod(a,b,r,c,n),put=(k,p,d=48)=>{const g=mg(p);lkSmooth(g,d);g.computeBoundingSphere();GEO[k]=g},
  G1=0x4f9a45,G2=0x6fb552,G3=0x3f7f3c,ST=0x5d8f3e;
 /* 잎: 길쭉한 마름모(8면). at에서 yaw 쪽으로 pitch만큼 들려요 */
 const lf=(at,len,w,c,yaw,pit,th=.05)=>{const g=new THREE.OctahedronGeometry(1,0);g.scale(w/2,th*len/2,len/2);g.translate(0,0,len/2);g.rotateX(-pit);g.rotateY(yaw);return pt(g,c,at)};
 const ring=(at,n,len,w,cs,pit,o=0)=>Array.from({length:n},(_,i)=>lf(at,len*(.9+(i%3)*.1),w,cs[i%cs.length],o+i*Math.PI*2/n,pit+(i%2)*.12));
 const A={};
 A.sprout=[rod([0,-.04,0],[0,.12,0],.02,G2),lf([0,.1,0],.2,.11,G2,.4,.55,.1),lf([0,.1,0],.2,.11,0x86c765,.4+Math.PI,.55,.1)];put('cp_sprout',A.sprout);
 const crop={
  carrot:r=>{const p=[...ring([0,.05,0],6,.5,.12,[G1,G2],1.05),...ring([0,.05,0],4,.42,.1,[0x86c765],1.35,.4)];if(r)p.push(S(.13,0xf28a2e,[0,.06,0],[1,.85,1],10,7),pt(new THREE.TorusGeometry(.115,.014,5,12),0xd9701f,[0,.09,0],[Math.PI/2,0,0]));return p},
  potato:r=>{const p=[...ring([0,.1,0],7,.36,.2,[G3,G1,G2],.55),...ring([0,.2,0],5,.26,.16,[G1,G2],.95,.5)];if(r){for(const [x,z,s] of[[.24,.2,1],[-.26,.14,.85],[.04,.3,.75]])p.push(S(.11*s,0xc79a5c,[x,.05,z],[1.25,.85,1],9,6));for(const a of[.3,2.3,4.4])p.push(S(.045,0xf4eefc,[Math.cos(a)*.13,.42,Math.sin(a)*.13],[1,.6,1],6,4),S(.02,0xf2c14e,[Math.cos(a)*.13,.45,Math.sin(a)*.13],0,5,3))}return p},
  tomato:r=>{const p=[rod([0,0,0],[0,.95,0],.022,0xb98850),rod([.02,0,.03],[.02,.82,.03],.026,ST)];for(let i=0;i<4;i++)p.push(...ring([.01,.22+i*.18,.02],3,.32-.03*i,.17,[G1,G3,G2],.25,i*.9));if(r)for(const [x,y,z] of[[.15,.28,.14],[-.16,.36,.12],[.1,.52,.17],[-.1,.64,.13],[.17,.68,-.02]])p.push(S(.085,0xe2412f,[x,y,z],[1,.88,1],9,7),lf([x,y+.07,z],.07,.03,G3,1,.1),lf([x,y+.07,z],.07,.03,G3,3.1,.1),lf([x,y+.07,z],.07,.03,G3,5.2,.1));return p},
  corn:r=>{const p=[rod([0,0,0],[0,1.15,0],.036,0x7aa84a,6)];for(let i=0;i<6;i++)p.push(lf([0,.18+i*.14,0],.5-i*.03,.1,[G1,G2,0x86c765][i%3],i*2.5,.75,.06));for(let i=0;i<5;i++)p.push(rod([0,1.1,0],[Math.cos(i*1.26)*.12,1.36,Math.sin(i*1.26)*.12],.012,0xe2c069,4));
   if(r)for(const [x,y,a] of[[.12,.56,.5],[-.12,.72,-.5]]){p.push(pt(new THREE.SphereGeometry(.075,9,8),0xf6c833,[x,y+.05,.07],[0,0,-a*.7],[1,2.1,1]),lf([x*.8,y-.1,.04],.3,.13,0x9ccb68,x>0?.9:-.9,1.25,.1),lf([x*.8,y-.1,.0],.28,.13,0x86bd57,x>0?2.2:-2.2,1.2,.1))}return p},
  berry:r=>{const p=[...ring([0,.05,0],7,.32,.2,[G1,G3,G2],.42),...ring([0,.1,0],5,.24,.17,[G2,0x86c765],.85,.5)];if(r)for(const [x,z,s] of[[.26,.18,1],[-.22,.24,1.05],[.02,.33,.95],[-.32,.0,.85],[.33,-.06,.85]])p.push(pt(new THREE.ConeGeometry(.075*s,.14*s,8),0xe0333a,[x,.09,z],[Math.PI-.25,0,0]),S(.074*s,0xe0333a,[x,.145,z],[1,.5,1],8,4),lf([x,.18,z],.08,.045,G3,.5,.1),lf([x,.18,z],.08,.045,G3,2.6,.1),lf([x,.18,z],.08,.045,G3,4.7,.1));
   if(r)for(const a of[1.1,3.9])p.push(S(.05,0xffffff,[Math.cos(a)*.14,.3,Math.sin(a)*.14],[1,.4,1],6,4),S(.022,0xf2c14e,[Math.cos(a)*.14,.325,Math.sin(a)*.14],0,5,3));return p},
  pumpkin:r=>{const p=[rod([-.4,.03,-.2],[.38,.05,.16],.022,ST),...ring([-.3,.06,-.2],4,.34,.28,[G1,G3],.3),...ring([.34,.07,.14],3,.3,.26,[G2,G1],.3,.8)];if(r){for(let i=0;i<8;i++){const a=i*Math.PI/4;p.push(S(.15,i%2?0xee8a2b:0xe67b1f,[Math.cos(a)*.13,.2,Math.sin(a)*.13],[1,1.2,1],8,7))}p.push(rod([0,.34,0],[.05,.5,.02],.032,0x6d8b3c,6))}else p.push(...ring([0,.08,0],5,.3,.24,[G2],.6));return p},
  melon:r=>{const p=[rod([-.42,.03,.12],[.4,.05,-.18],.02,ST),...ring([-.34,.06,.1],4,.3,.2,[G2,G1],.35),...ring([.36,.07,-.16],4,.28,.18,[G1,G3],.35,.6)];if(r){p.push(S(.27,0x57a848,[0,.23,.02],[1.22,.95,1],16,10));for(let i=0;i<7;i++){const g=new THREE.TorusGeometry(.272,.018,4,16,Math.PI);g.rotateY(0);g.scale(1.22,.95,1);g.rotateX(i*Math.PI/7*2);p.push(pt(g,0x2c6b31,[0,.23,.02],[0,0,0],[1,1,1]))}p.push(rod([-.31,.25,.02],[-.42,.33,.06],.02,0x6d8b3c,5))}else p.push(...ring([0,.06,0],5,.28,.18,[G2],.5));return p},
  pine:r=>{const p=[...ring([0,.05,0],9,.52,.09,[0x4f8f5a,0x67a56a,0x3e7a4c],.6),...ring([0,.08,0],6,.42,.08,[0x67a56a,0x86bd80],1.0,.3)];if(r){p.push(pt(new THREE.SphereGeometry(.155,10,9),0xe6a52c,[0,.42,0],0,[1,1.35,1]));for(let j=0;j<5;j++)for(let i=0;i<7;i++){const y=.26+j*.08,w=.155*Math.sqrt(Math.max(.05,1-((y-.42)/.21)**2)),a=(i+j*.5)*Math.PI*2/7;p.push(pt(new THREE.OctahedronGeometry(.032,0),j%2?0xc98422:0xf2c14e,[Math.cos(a)*w,y,Math.sin(a)*w]))}
    p.push(...ring([0,.6,0],6,.26,.07,[0x4f8f5a,0x67a56a],.85),...ring([0,.6,0],4,.26,.06,[0x86bd80],1.3,.5))}return p}};
 for(const c of CROPS){put('cp_'+c.id+'_1',crop[c.id](0));put('cp_'+c.id+'_2',crop[c.id](1))}
 /* 가방 그림: 열매 */
 const I={carrot:()=>{const p=[pt(new THREE.ConeGeometry(.15,.7,12),0xf28a2e,[0,0,0],[Math.PI,0,0]),S(.15,0xf28a2e,[0,.35,0],[1,.45,1],12,6),...ring([0,.4,0],6,.42,.1,[G1,G2],1.15)];for(let i=0;i<4;i++)p.push(pt(new THREE.TorusGeometry(.13-i*.028,.008,4,12,2),0xd9701f,[0,.22-i*.14,0],[Math.PI/2,0,i]));return p},
  potato:()=>[S(.27,0xc99c5e,[-.12,0,0],[1.25,.9,1],14,9),S(.2,0xb98a4e,[.26,-.05,.12],[1.2,.9,1],12,8),...[[-.2,.1,.23],[-.02,-.04,.26],[-.32,-.02,.18],[.3,.02,.3]].map(([x,y,z])=>S(.022,0x8f6735,[x,y,z],[1.4,.7,.5],6,4))],
  tomato:()=>[S(.3,0xe2412f,[0,0,0],[1.08,.9,1.08],16,11),...ring([0,.24,0],5,.2,.08,[G3,G1],.12),rod([0,.24,0],[.02,.36,0],.025,G3)],
  corn:()=>{const p=[pt(new THREE.SphereGeometry(.15,12,10),0xf6c833,[0,.1,0],0,[1,2.5,1]),lf([0,-.36,.05],.62,.26,0x9ccb68,.9,1.25,.12),lf([0,-.36,0],.62,.26,0x7fb852,-.9,1.25,.12),lf([0,-.36,-.06],.6,.26,0x6ba544,Math.PI,1.3,.12)];for(let j=0;j<7;j++)for(let i=0;i<8;i++){const y=-.1+j*.075,w=.15*Math.sqrt(Math.max(.05,1-((y-.1)/.375)**2)),a=(i+j*.5)*Math.PI/4;p.push(S(.03,j%2?0xfadb5e:0xf0bb22,[Math.cos(a)*w,y,Math.sin(a)*w],0,5,4))}return p},
  berry:()=>{const p=[pt(new THREE.ConeGeometry(.27,.46,14),0xe0333a,[0,-.1,0],[Math.PI,0,0]),S(.27,0xe0333a,[0,.13,0],[1,.5,1],14,7),...ring([0,.24,0],7,.24,.1,[G3,G1],.1)];for(let j=0;j<4;j++)for(let i=0;i<7;i++){const y=.1-j*.1,w=.26*(1-j*.22),a=(i+j*.5)*Math.PI*2/7;p.push(S(.018,0xffe08a,[Math.cos(a)*w,y,Math.sin(a)*w],0,5,3))}return p},
  pumpkin:()=>{const p=[];for(let i=0;i<8;i++){const a=i*Math.PI/4;p.push(S(.2,i%2?0xee8a2b:0xe67b1f,[Math.cos(a)*.17,0,Math.sin(a)*.17],[1,1.1,1],11,9))}p.push(rod([0,.18,0],[.06,.38,.02],.045,0x6d8b3c,7),lf([.02,.24,0],.26,.2,G1,1.4,.2,.1));return p},
  melon:()=>{const p=[S(.33,0x57a848,[0,0,0],[1.18,1,1],18,12)];for(let i=0;i<8;i++){const g=new THREE.TorusGeometry(.332,.022,4,20,Math.PI);g.scale(1.18,1,1);g.rotateX(i*Math.PI/4);p.push(pt(g,0x2c6b31))}p.push(rod([-.38,.02,0],[-.5,.12,.04],.022,0x6d8b3c,5));return p},
  pine:()=>{const p=[pt(new THREE.SphereGeometry(.23,12,10),0xe6a52c,[0,-.08,0],0,[1,1.3,1]),...ring([0,.18,0],7,.34,.09,[0x4f8f5a,0x67a56a],.85),...ring([0,.18,0],5,.36,.08,[0x86bd80],1.25,.4)];for(let j=0;j<6;j++)for(let i=0;i<9;i++){const y=-.3+j*.09,w=.23*Math.sqrt(Math.max(.05,1-((y+.08)/.3)**2)),a=(i+j*.5)*Math.PI*2/9;p.push(pt(new THREE.OctahedronGeometry(.04,0),j%2?0xc98422:0xf2c14e,[Math.cos(a)*w,y,Math.sin(a)*w]))}return p}};
 const PK={carrot:0xf0a35a,potato:0xcfae7c,tomato:0xe87a63,corn:0xf2cf62,berry:0xef8f98,pumpkin:0xf0a04a,melon:0x86c57a,pine:0xf0cf6a};
 for(const c of CROPS){const f=I[c.id]();put('ci_'+c.id,f,50);
  const g=mg(I[c.id]());g.computeBoundingBox();const b=g.boundingBox,k=.4/Math.max(b.max.x-b.min.x,b.max.y-b.min.y);   /* 씨앗 봉투: 크라프트 봉투 + 작물 색 띠 + 앞면 그림 */
  put('cs_'+c.id,[pt(lkRb(.56,.78,.1,.03,.02),0xf3e6c8,[0,0,0]),pt(lkRb(.58,.14,.115,.02,.015),PK[c.id],[0,.35,0]),pt(lkRb(.58,.08,.115,.02,.015),PK[c.id],[0,-.37,0]),pt(lkRb(.44,.48,.03,.05,.01),0xffffff,[0,-.02,.045]),pt(g,null,[-(b.min.x+b.max.x)/2*k,-.02-(b.min.y+b.max.y)/2*k,.07],0,[k,k,k*.25]),...[-.12,0,.12].map(x=>S(.026,0x7a5230,[x,-.37,.062],[1,1.3,.5],6,4))],50)}
 /* 밭: 나무 틀 + 이랑 셋 + 모서리 말뚝 */
 {const W=0xb27a48,W2=0x8f5c33,D1=0x7a4f30,D2=0x603b23,p=[pt(lkRb(2.72,.2,2.72,.05,.03),D2,[0,.1,0])];
  for(let j=0;j<3;j++){const z=(j-1)*.86;p.push(pt(new THREE.CylinderGeometry(.3,.36,2.56,8,1),D1,[0,.13,z],[0,0,Math.PI/2],[.42,1,1]));for(let i=0;i<9;i++)p.push(pt(ico(.045+hash(i,j,3)*.03,0),i%2?0x8c5e3b:D2,[-1.15+i*.29,.27,z+(hash(i,j,5)-.5)*.3]))}
  for(const s of[-1,1])p.push(pt(lkRb(2.9,.3,.13,.03,.02),W,[0,.15,s*1.38]),pt(lkRb(.13,.3,2.64,.03,.02),W2,[s*1.38,.15,0]),pt(box(2.7,.02,.135),W2,[0,.17,s*1.38]));
  for(const x of[-1,1])for(const z of[-1,1])p.push(pt(lkRb(.2,.42,.2,.04,.025),W2,[x*1.36,.2,z*1.36]));put('fm_field',p,42)}}
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg.apply(this,arguments);try{farmGeo()}catch(e){console.error('농사 모양',e)}}}
