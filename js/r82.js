/* ===== 보따리 줍기 · 발전기와 전기 (82차 → 112차) =====
   전기(112차, 기획자 12-24 22:27): 집은 처음부터 전기가 들어와요. 내 구역 안 발전기에 기름이 들어 있을 때만 켜져요. 기름 1통 = 10시간. */

/* ---------- ③ 보따리 · 직접 줍기 ---------- */
const BND82={reach:1.25};
function bnd82Near(){let best=null,bd=BND82.reach;for(const d of drops){const g=dist(d.x,d.z,P.x,P.z);if(g<bd){bd=g;best=d}}return best}
{const _ft=findTarget;findTarget=function(){const t=_ft.apply(this,arguments);if(bmode||P.dead||INT.on||(typeof RIDE!=='undefined'&&RIDE&&RIDE.on))return t;const d=bnd82Near();if(!d)return t;
  const dg=dist(d.x,d.z,P.x,P.z);if(t&&t.k!=='drop'&&typeof t.gap==='number'&&t.gap<dg-.5)return t;const n=Object.keys(d.items).length;return{k:'drop',d,key:'drop',x:d.x,z:d.z,lab:n>1?`보따리 줍기 (${n}가지)`:'보따리 줍기',rr:1.0,gap:dg}}}
{const _ia=interact;interact=function(){const t=target;if(!(t&&t.k==='drop'))return _ia.apply(this,arguments);const d=t.d;if(!drops.includes(d))return;if(!inp.actEdge&&!inp.act)return;
  if(typeof bagFits==='function'&&!bagFits(d.items)){bagFullMsg();return}let j=0;for(const k in d.items){if(k!=='coin'&&!ITEMS[k])continue;give(k,d.items[k]);ftext(d.x,groundY(d.x,d.z)+2+j++*.55,d.z,`+${d.items[k]} ${k==='coin'?'동전':ITEMS[k].n}`,'#ffe08a')}
  sfx(880,.06);sfx(660,.05,'sine',.03);if(P.a)P.a.play('PickUp',{once:1,lock:.45,force:1});scene.remove(d.m);drops.splice(drops.indexOf(d),1);target=null;hudDirty=true}}
if(typeof sLabel!=='undefined'){}   /* 보따리는 구조물이 아니라 findTarget에서 이름표를 만들어요 */

/* ---------- ④⑤ 기름 · 발전기 · 전기 ---------- */
const PW82={per:10*3600e3,genCap:6,gen:40,cap:120,t:0};
const pwLeft=ms=>{const m=Math.max(0,Math.round(ms/60000));return m>=60?`${Math.floor(m/60)}시간 ${m%60}분`:`${m}분`};
/* 발전기: 실제 시간으로 */
{const _sl=sLabel;sLabel=function(s){if(s.t==='gen'){const l=(s.fe||0)-Date.now(),n=Math.ceil(Math.max(0,l)/PW82.per);if(n>=PW82.genCap)return`⚡ ${pwLeft(l)} 남음`;return invN('fuel')>0?(l>0?`기름 넣기 · ${pwLeft(l)} 남음`:'기름 넣기'):(l>0?`⚡ ${pwLeft(l)} 남음`:'기름 필요')}
  const d=sdef(s);if(d&&d.elec&&!d.loot){const v=_sl(s);if(v)return v;if(s.in&&s.hk!==curHK())return null;return s.pw?null:'⚡ 전기 필요'}return _sl(s)}}
{const _ia=interact;interact=function(){const t=target;if(!(t&&t.k==='s'&&t.s&&t.s.t==='gen'))return _ia.apply(this,arguments);if(!inp.actEdge)return;const s=t.s,now=Date.now(),l=Math.max(0,(s.fe||0)-now),room=PW82.genCap-Math.ceil(l/PW82.per);
  if(!invN('fuel')){toast('발전기에는 기름을 넣어요. 자판기에서 살 수 있어요');sfx(240,.06,'square',.03);return}if(room<=0){toast('기름이 가득 찼어요');return}
  take('fuel',1);s.fe=Math.max(now,s.fe||0)+PW82.per;s.fuel=(s.fe-now)/1000;sfx(300,.1,'square',.04);ftext(s.x,groundY(s.x,s.z)+2.2,s.z,`⛽ ${pwLeft(s.fe-now)}`,'#ffe08a');pw82Solve();save();hudDirty=true}}
function pw82Homes(){return structs.filter(s=>isZoneT(s.t)&&!s.in&&s.own)}
function pw82Solve(){const now=Date.now();for(const s of structs){const d=sdef(s);if(d&&d.elec)s.pw=0;if(s.t==='gen'){if((s.fe||0)<=now&&s.fuel>0&&!s.fe)s.fe=now+s.fuel*1000;s.fuel=Math.max(0,((s.fe||0)-now)/1000)}}
 for(const h of pw82Homes()){const z=zoneRect(h.x,h.z,h.r,h.t),hk=homeKey(h);
  const gens=structs.filter(g=>g.t==='gen'&&!g.in&&(g.fe||0)>now&&zoneIn(z,g.x,g.z,0)),cap=PW82.cap,sup=Math.min(cap,gens.length*PW82.gen);
  const users=structs.filter(s=>{const d=sdef(s);return d&&d.elec&&s!==h&&(s.in?s.hk===hk:zoneIn(z,s.x,s.z,0))});let use=0;
  for(const s of users){const e=sdef(s).elec;if(use+e<=sup){use+=e;s.pw=1}}
  h.pwS={cap,sup,use,gens:gens.length,need:users.reduce((a,s)=>a+sdef(s).elec,0),n:users.length,on:users.filter(s=>s.pw).length}}}
/* 켜짐: 가로등 불빛(밤 + 전기), 82차 전기 장식 빛나는 조각 */
{const _as=addStruct;addStruct=function(s){const r=_as.apply(this,arguments);try{const d=r&&sdef(r);if(d&&d.elec&&r.m){const gl=r.m.children.find(c=>PLAMPS.includes(c));if(gl){PLAMPS.splice(PLAMPS.indexOf(gl),1);r.pwGl=gl;gl.visible=false}}}catch(e){console.error(e)}return r}}
function pw82Apply(){const dk=dark()>.3;for(const s of structs){const d=sdef(s);if(!d||!d.elec)continue;const on=!!s.pw;
  if(s.pwGl)s.pwGl.visible=on&&dk&&(!s.in||s.m.visible);if(d.lamp){const i=lightsrc.indexOf(s);if(on&&i<0)lightsrc.push(s);else if(!on&&i>=0)lightsrc.splice(i,1)}
  if(s.lk&&s.lk.parts&&s.lk.parts.gl)s.lk.parts.gl.visible=on}}
{const _ue=updEnv;updEnv=function(dt){_ue.apply(this,arguments);if(mode!=='play')return;PW82.t-=dt;if(PW82.t<=0){PW82.t=.5;try{pw82Solve()}catch(e){console.error(e)}}try{pw82Apply()}catch(e){}}}

/* ---------- 모양: 보석 · 보따리 · 키트 · 2층 집 ---------- */
function gm82Models(){const put=(k,g)=>{g.computeBoundingSphere();GEO[k]=g},tilt=g=>{g.rotateX(-.95);g.scale(1.15,1.15,1.15);g.translate(0,.32,0);return g};
 const BR=[[0,-.36],[.34,-.04],[.4,0],[.4,.04],[.3,.15],[.2,.18],[0,.18]];   /* 둥근 브릴리언트: 아래 뾰족 → 거들 → 윗면 */
 
 
 
 
 
 /* 보따리: 둥근 천 꾸러미 + 위 매듭(귀 둘) + 물방울 무늬, 색 셋 */
 [[0xd9534f,0xb03a37],[0x3f7fd0,0x2c5fa8],[0x5bae5f,0x3f8c45]].forEach(([c,c2],i)=>{const p=[pt(new THREE.SphereGeometry(.3,14,10),c,[0,.22,0],0,[1,.72,1]),pt(cyl(.09,.13,.12,10),c2,[0,.42,0]),pt(new THREE.SphereGeometry(.08,10,8),c2,[0,.5,0])];
  for(const s of[-1,1])p.push(pt(new THREE.ConeGeometry(.08,.26,8),c,[s*.1,.58,0],[0,0,-s*.75],[1,1,.55]));
  for(let k=0;k<9;k++){const a=k*2.4,h=.12+((k*37)%5)*.04,r=Math.sqrt(Math.max(.01,.3*.3-((h-.22)/.72)**2))*1.0;p.push(pt(new THREE.SphereGeometry(.03,6,4),0xf7f0e3,[Math.cos(a)*r,h,Math.sin(a)*r],0,[1,1,.4]))}
  const g=mg(p);lkSmooth(g,50);put('r82_bundle_'+i,g)});
}
{const _bg=lkBuildGeo;lkBuildGeo=function(){_bg.apply(this,arguments);try{gm82Models()}catch(e){console.error('82차 모양',e)}}}
/* 보따리로 떨어뜨리기 */
{const _ad=addDrop;addDrop=function(x,z,items){const n=drops.length;_ad.apply(this,arguments);const d=drops[drops.length-1];if(drops.length>n&&d&&GEO.r82_bundle_0){const k=(Math.abs(Math.round(x*3+z*7)))%3;d.m.geometry=GEO['r82_bundle_'+k];d.m.scale.setScalar(1);d.m.rotation.y=(x*13+z*7)%6.28;d.m.castShadow=true;d.bnd=1}}}

