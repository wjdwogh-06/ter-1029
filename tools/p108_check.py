'''108차 자동 포탑 새 모양 + 꺼짐(시듦)·켜짐(경계)·조준·기절 동작 검사 (js/turret108.js)
사진: tools/out/p108_states.png(예전·꺼짐·켜짐·조준·기절), p108_boot.png(켜지는 순서), p108_game_day.jpg·p108_game_night.jpg·p108_game_aim.jpg (SHOTS=0이면 사진 없이)'''
import os,base64,json
OUTD='tools/out';SH=os.environ.get('SHOTS','1')!='0'
RES={}
def ok(k,c,info=''):
    RES[k]=bool(c);print(('OK  ' if c else 'BAD ')+k,info if not c or os.environ.get('V') else '')
SETUP=r"""()=>{window.SIM8=(list,sec,fn,dt=.02)=>{const n=Math.round(sec/dt);for(let k=0;k<n;k++){gt+=dt;for(const s of list){if(s.stun>0){s.stun-=dt;if(s.stun<=0)s.stun=0}t108State(s,s.q108,dt);t108Pose(s,s.q108,dt,0)}if(fn)fn((k+1)*dt)}};
 window.MK8=(dx,dz,o)=>{const s=addStruct(Object.assign({t:'turret',x:P.x+dx,z:P.z+dz,r:0,own:true,hp:120},o||{}));if(!s.fresh)s.dep=1;return s};
 window.LC8=s=>{const c=s.q108.lm.color;return[+c.r.toFixed(2),+c.g.toFixed(2),+c.b.toFixed(2)]};return 1}"""
async def steps(pg):
    await pg.wait_for_timeout(1500)
    await pg.evaluate(SETUP)
    # 1) 모양·정의
    r=await pg.evaluate("""()=>{const B=BUILDS.turret,ks=['tbase','thead','tbrl','tur108_neck','tur108_visor','tur108_ant','tur108_lens','tur108_full'];
      return{keys:ks.filter(k=>!GEO[k]),old:!!(T108.old&&T108.old.tbase&&T108.old.tbase!==GEO.tbase),bx:B.bx,bz:B.bz,ic:B.ic,auto:ITEMS.turret_auto&&ITEMS.turret_auto.ic,
       icon:typeof ICON.turret==='string'&&ICON.turret.length>2000,iconA:typeof ICON.turret_auto==='string'&&ICON.turret_auto.length>2000,tri:Math.round(GEO.tur108_full.attributes.position.count/3),
       triOld:Math.round(['tbase','thead','tbrl'].reduce((a,k)=>a+T108.old[k].attributes.position.count,0)/3)}}""")
    ok('geo',not r['keys'] and r['old'] and r['bx']==.7 and r['ic']=='tur108_full' and r['auto']=='tur108_full' and r['icon'] and r['iconA'],r)
    ok('tri',r['tri']<7600,r)
    # 2) 크기(켜진 자세) — 예전보다 조금 크게
    r=await pg.evaluate("""()=>{mode='photo';const A=MK8(2,-2);A.pwF108=1;SIM8([A],3);A.m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(A.m),gy=A.m.position.y;
      const o=new THREE.Group();o.add(mesh(T108.old.tbase,MAT));const h=new THREE.Group();h.position.y=1.17;o.add(h);h.add(mesh(T108.old.thead,MATT));const br=mesh(T108.old.tbrl,MATT);br.position.set(0,.24,.4);h.add(br);o.updateMatrixWorld(true);const ob=new THREE.Box3().setFromObject(o);
      const q=A.q108;q.nB.updateWorldMatrix(true,false);const ht=new THREE.Vector3(0,T108.HY+.21,0).applyMatrix4(q.nB.matrixWorld).y-gy;
      const pb=new THREE.Box3().setFromObject(P.a.root);window.A8=A;mode='play';
      return{h:+(b.max.y-gy).toFixed(2),w:+(b.max.x-b.min.x).toFixed(2),hOld:+ob.max.y.toFixed(2),wOld:+(ob.max.x-ob.min.x).toFixed(2),head:+ht.toFixed(2),player:+(pb.max.y-pb.min.y).toFixed(2)}}""")
    ok('size',1.05<=r['h']/r['hOld']<=1.25 and 2.0<=r['head']<=2.35 and r['head']<r['player'],r)
    # 3) 관절: 총·불빛은 머리 관절에, 상태등은 안테나 끝, 예전 머리·눈 없음
    r=await pg.evaluate("""()=>{const A=A8,q=A.q108;return{brl:A.brl.parent===q.nB,flash:A.flash.parent===q.nB,lamp:A.lamp.parent===q.nT,lens:q.lens.parent===q.nB,
      oldHead:A.head.children.some(c=>c.geometry&&(c.geometry===T108.old.thead||c.geometry===T108.old.teye||c.geometry===GEO.lk_teye)),scale:+A.m.scale.x.toFixed(2),list:T108.L.includes(A)}}""")
    ok('rig',r['brl'] and r['flash'] and r['lamp'] and r['lens'] and not r['oldHead'] and r['scale']==1.1 and r['list'],r)
    # 4) 꺼짐: 렌즈가 먼저 꺼지고 → 천천히 시듦
    r=await pg.evaluate("""()=>{mode='photo';const A=A8,q=A.q108;A.pwF108=0;const T={};SIM8([A],4,t=>{for(const k of[.3,.6,1.2,2,4])if(Math.abs(t-k)<.011)T[k]=[+q.na.toFixed(2),+q.lb.toFixed(2)]});
      const L=A.lamp.material.color;mode='play';return{T,lens:LC8(A),lamp:[+L.r.toFixed(2),+L.g.toFixed(2)],vs:+q.vs.toFixed(2),ax:+q.ax.toFixed(2),nb:+q.nb.toFixed(2)}}""")
    T=r['T']
    ok('off',T['0.3'][0]<.12 and T['0.3'][1]>.5 and T['2'][0]>.35 and T['4'][0]>.58 and r['nb']>.42 and max(r['lens'])<.16 and r['lamp'][0]>r['lamp'][1]*3 and r['vs']>.25 and r['ax']>.4,r)
    # 5) 켜짐: 렌즈 깜박깜박 → 목이 통 하고 일어남(조금 넘쳤다 돌아옴)
    r=await pg.evaluate("""()=>{mode='photo';const A=A8,q=A.q108;A.pwF108=1;const lb=[],na=[];let mn=9;SIM8([A],2.6,t=>{lb.push(+q.lb.toFixed(2));na.push(+q.na.toFixed(2));mn=Math.min(mn,q.na)});mode='play';
      return{flick:lb.slice(0,18),zeroEarly:lb.slice(0,18).some(v=>v<.1),na05:na[24],mn:+mn.toFixed(3),end:+q.na.toFixed(3),lens:LC8(A),boot:q.boot}}""")
    ok('boot',r['zeroEarly'] and r['na05']>.3 and r['mn']<-.05 and abs(r['end'])<.08 and r['lens'][1]>.6 and r['lens'][2]<.5,r)   # 110차: 호박색 외눈
    # 6) 경계: 멈춰 보기와 돌아보기를 번갈아, 갸웃·숙여 보기도
    r=await pg.evaluate("""()=>{mode='photo';const A=A8,q=A.q108;let holds=0,pm=q.sm,mnY=9,mxY=-9,still=0,n=0,tilt=0,nod=0,mxV=0;SIM8([A],24,t=>{if(q.sm==='hold'&&pm!=='hold')holds++;pm=q.sm;mnY=Math.min(mnY,q.yaw);mxY=Math.max(mxY,q.yaw);n++;if(Math.abs(q.yawv||0)<.05)still++;if(Math.abs(q.tilt)>.03)tilt++;if(q.nodT>.03)nod++;mxV=Math.max(mxV,Math.abs(q.yawv||0))});mode='play';
      return{holds,span:+(mxY-mnY).toFixed(2),still:+(still/n).toFixed(2),tilt,nod,mxV:+mxV.toFixed(2),lens:LC8(A)}}""")
    ok('scan',r['holds']>=5 and r['span']>=1.2 and r['still']>=.2 and (r['tilt']>0 or r['nod']>0) and r['mxV']<5.5 and r['lens'][1]>.6,r)
    # 7) 조준 → 놓침(주황) → 다시 살피기
    r=await pg.evaluate("""()=>{mode='photo';const A=A8,q=A.q108;const b=1.0,d=5;A.tgt108={x:A.x+Math.sin(b)*d,z:A.z+Math.cos(b)*d,y:groundY(A.x,A.z)+1.1};SIM8([A],.55);
      const yawE=+Math.abs(t108W(q.yaw-b)).toFixed(3),lens1=LC8(A),vs=+q.vs.toFixed(2),ls=+q.lens.scale.x.toFixed(2);A.tgt108=null;SIM8([A],1);const lens2=LC8(A),hold=+Math.abs(t108W(q.yaw-b)).toFixed(2);SIM8([A],2.6);mode='play';
      return{yawE,lens1,vs,ls,lens2,hold,lens3:LC8(A),al:+q.al.toFixed(2)}}""")
    ok('aim',r['yawE']<.1 and r['lens1'][0]>.8 and r['lens1'][1]<.4 and r['vs']>.2 and r['ls']>1.05 and r['lens2'][0]>.8 and .35<r['lens2'][1]<.85 and r['hold']<.15 and r['lens3'][1]>.6 and r['al']<.1,r)
    # 8) 기절: 머리 털썩·별·지직 → 깨어나면 부르르
    r=await pg.evaluate("""()=>{mode='photo';const A=A8,q=A.q108;A.stun=3;SIM8([A],1.2);const st={stars:q.st.visible,rl:+Math.abs(q.rl).toFixed(2),na:+q.na.toFixed(2)};SIM8([A],1.9);const sh=+q.shake.toFixed(2);SIM8([A],2);mode='play';
      return{st,shake:sh,after:{stars:q.st.visible,shake:q.shake,na:+q.na.toFixed(2),rl:+q.rl.toFixed(2)}}}""")
    ok('stun',r['st']['stars'] and r['st']['rl']>.3 and r['st']['na']>.25 and r['shake']>.05 and not r['after']['stars'] and r['after']['shake']==0 and abs(r['after']['na'])<.1,r)
    # 9) 쏠 때(107차 남의 포탑 포함): 반동·불빛, 총구 자리
    r=await pg.evaluate("""()=>{const A=A8;tur108Shot(A);const q=A.q108,m=t108Muzzle(A),gy=groundY(A.x,A.z);const o={rec:q.rec,fl:A.flash.visible,dh:+Math.hypot(m.x-A.x,m.z-A.z).toFixed(2),y:+(m.y-gy).toFixed(2)};mode='photo';SIM8([A],.3);mode='play';o.fl2=A.flash.visible;o.rec2=+q.rec.toFixed(2);return o}""")
    ok('shot',r['rec']==1 and r['fl'] and .55<=r['dh']<=1.1 and 1.3<=r['y']<=1.95 and not r['fl2'] and r['rec2']<.1,r)
    # 10) 남의 포탑(107차): 전기 끝 시각으로 켜짐/꺼짐, 사거리 안의 나를 노려봄, 알약도 '작동 중'
    r=await pg.evaluate("""()=>{mode='photo';const R=MK8(-3,-5,{own:0,r106:'u:t',by:'남'});R.r107='u:t';R.pe107=Date.now()+6e5;const q=R.q108;
      const px=P.x,pz=P.z;P.x=R.x+3;P.z=R.z+3;const inS=typeof inSafe==='function'&&(inSafe(P.x,P.z)||inSafe(R.x,R.z));SIM8([R],1.4);const b=Math.atan2(P.x-R.x,P.z-R.z),o={on:q.on,pw:R.pw,yawE:+Math.abs(t108W(q.yaw-b)).toFixed(2),al:+q.al.toFixed(2),inS};
      R.pe107=Date.now()-1000;SIM8([R],4);o.off={on:q.on,pw:R.pw,na:+q.na.toFixed(2)};P.x=px;P.z=pz;removeStruct(R);mode='play';return o}""")
    ok('remote',r['on'] and r['pw']==1 and (r['inS'] or (r['yawE']<.12 and r['al']>.9)) and not r['off']['on'] and r['off']['pw']==0 and r['off']['na']>.5,r)
    # 11) 내 포탑 + 같이 하기 다른 사람(맞는 사람 화면이 판정, 내 화면은 노려보기)
    r=await pg.evaluate("""()=>{if(typeof R106==='undefined')return{skip:1};mode='photo';const A=A8,q=A.q108,on0=R106.on;R106.on=true;const F={ok:true,fl:0,x:A.x-2.5,z:A.z+3.5,y:groundY(A.x-2.5,A.z+3.5),id:'fake8'};R106.peers.set('fake8',F);
      const inS=typeof inSafe==='function'&&(inSafe(F.x,F.z)||inSafe(A.x,A.z));SIM8([A],1);const b=Math.atan2(F.x-A.x,F.z-A.z),o={yawE:+Math.abs(t108W(q.yaw-b)).toFixed(2),al:+q.al.toFixed(2),inS};
      F.x=A.x+20;SIM8([A],3);o.away=+q.al.toFixed(2);R106.peers.delete('fake8');R106.on=on0;mode='play';return o}""")
    ok('peer',r.get('skip') or ((r['inS'] or (r['yawE']<.12 and r['al']>.9)) and r['away']<.1),r)
    # 12) 관리자 모드: 내 포탑 누르면 보기 바꾸기
    r=await pg.evaluate("""()=>{const A=A8,d0=DEV.on;DEV.on=true;const lab=sLabel(A),seen=[];target={k:'s',s:A,x:A.x,z:A.z,rr:1};for(let i=0;i<5;i++){inp.actEdge=true;interact();inp.actEdge=false;seen.push([A.pwF108===undefined?'u':A.pwF108,A.aim108?1:0,A.stun>0?1:0])}
      DEV.on=false;const lab2=sLabel(A);DEV.on=d0;target=null;A.stun=0;return{lab,lab2,seen}}""")
    ok('admin',r['lab']=='🛠 포탑 보기 바꾸기' and r['lab2']!=r['lab'] and r['seen']==[[1,0,0],[1,1,0],[1,0,1],[0,0,0],['u',0,0]],r)
    r=await pg.evaluate("""()=>{const d0=DEV.on;DEV.on=false;const a=turret93Why(P.x+40,P.z+40);DEV.on=true;const b=turret93Why(P.x+40,P.z+40);DEV.on=d0;return{a,b}}""")
    ok('adminPlace',r['a']!='' and r['b']=='',r)
    # 13) 놓을 때 미리보기 = 켜진 포탑 한 덩어리
    r=await pg.evaluate("""()=>{setBuild('turret');const o={g:ghost&&ghost.geometry===GEO.tur108_full,s:ghost&&+ghost.scale.x.toFixed(2)};setBuild(null);return o}""")
    ok('ghost',r['g'] and r['s']==1.1,r)
    # 14) 막 놓은 포탑: 튀어나오며 펴진 뒤 크기 1.1·머리 높이 그대로(실제 게임 화면 진행)
    r=await pg.evaluate("""()=>{const F=MK8(-4,1.5,{fresh:1});F.pwF108=1;window.F8=F;return F.dep}""")
    await pg.wait_for_timeout(7000)
    r=await pg.evaluate("""()=>{const F=F8,o={dep:F.dep,sc:+F.m.scale.x.toFixed(2),sy:+F.m.scale.y.toFixed(2),hy:+F.head.position.y.toFixed(2)};removeStruct(F);return o}""")
    ok('deploy',r['dep']==1 and r['sc']==1.1 and r['sy']==1.1 and r['hy']==1.1,r)
    # 15) 무게: 포탑 30개 켜 둔 한 장면
    r=await pg.evaluate("""()=>{const L=[];for(let i=0;i<30;i++){const s=MK8(-8+(i%6)*2.4,-8-Math.floor(i/6)*2.4);s.pwF108=i%3?1:0;L.push(s)}mode='photo';SIM8(L,1);let t0=performance.now();for(let k=0;k<200;k++){gt+=.016;t108Tick(.016)}const ms=(performance.now()-t0)/200;
      for(const s of L)removeStruct(s);t108Tick(.016);mode='play';return{ms:+ms.toFixed(3),left:T108.L.length}}""")
    ok('perf',r['ms']<1.5 and r['left']<=2,r)
    # 16) 오래 돌려도 오류 없음(실제 화면)
    await pg.wait_for_timeout(3000)
    r=await pg.evaluate("()=>({err:!!T108.err})")
    ok('noerr',not r['err'],r)
    if SH:
        await shots(pg)
    print('ALL',all(RES.values()),json.dumps({k:v for k,v in RES.items() if not v}))

STUDIO=r"""([W,H,view,labels,frames])=>{
 const objs=frames.map(f=>f.o),n=objs.length,pw=Math.floor(W/n),ph=H;
 const sc=new THREE.Scene();sc.background=new THREE.Color(0xeee6d6);
 sc.add(new THREE.HemisphereLight(0xe2ebff,0x9c8f74,.9));const dl=new THREE.DirectionalLight(0xfff0d6,1.1);dl.position.set(-2.5,6,4.5);dl.castShadow=true;dl.shadow.mapSize.set(2048,2048);const c2=dl.shadow.camera;c2.left=-3;c2.right=3;c2.top=3.4;c2.bottom=-3;c2.near=.5;c2.far=20;dl.shadow.bias=-.0006;sc.add(dl);sc.add(dl.target);dl.target.position.set(0,1,0);
 const gd=new THREE.Mesh(new THREE.CircleGeometry(4,48),new THREE.MeshLambertMaterial({color:0xd8ccb2}));gd.rotation.x=-Math.PI/2;gd.receiveShadow=true;sc.add(gd);
 const cam=new THREE.PerspectiveCamera(30,pw/ph,.1,60);const a=view[0],el=view[1],D=view[2];cam.position.set(Math.sin(a)*Math.cos(el)*D,1.25+Math.sin(el)*D,Math.cos(a)*Math.cos(el)*D);cam.lookAt(0,1.22,0);
 const out=document.createElement('canvas');out.width=W;out.height=H+38;const c=out.getContext('2d');c.fillStyle='#eee6d6';c.fillRect(0,0,W,H+38);
 const pr=R.getPixelRatio();R.setPixelRatio(1);R.setSize(pw,ph,false);
 for(let i=0;i<n;i++){const f=frames[i],o=f.o,par=o.parent,pos=o.position.clone();if(f.pre)f.pre();sc.add(o);o.position.set(0,0,0);R.render(sc,cam);c.drawImage(R.domElement,i*pw,0);sc.remove(o);if(par)par.add(o);o.position.copy(pos)}
 c.fillStyle='#5B3D2B';c.font='800 19px '+(typeof UIF!=='undefined'?UIF:'sans-serif');c.textAlign='center';for(let i=0;i<n;i++)c.fillText(labels[i]||'',i*pw+pw/2,H+27);
 R.setPixelRatio(pr);resize();return out.toDataURL('image/png')}"""
async def shots(pg):
    # 상태 다섯(예전·꺼짐·켜짐·조준·기절): 미리 자세를 정해 둔 포탑 넷 + 예전 모델
    await pg.evaluate("""()=>{mode='photo';const old=new THREE.Group();const O=T108.old;old.add(mesh(O.tbase,MAT));const h=new THREE.Group();h.position.y=1.17;old.add(h);h.add(mesh(O.thead,MATT));const b=mesh(O.tbrl,MATT);b.position.set(0,.24,.4);h.add(b);if(O.teye)h.add(mesh(O.teye,LKGLOW,false));const L=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshBasicMaterial({color:0x55ff77}));L.position.set(.14,.66,.02);h.add(L);h.rotation.y=.35;
      window.SO8=[old];const st=['off','on','alert','stun'];for(let i=0;i<4;i++){const s=MK8(6+i*3,-6);s.st8=st[i];s.pwF108=st[i]==='off'?0:1;if(st[i]==='alert')s.tgt108={x:s.x-2.6,z:s.z+4.2,y:groundY(s.x,s.z)+1.1};if(st[i]==='stun')s.stun=60;SO8.push(s)}
      const L4=SO8.slice(1);for(const s of L4){s.q108.side=1}SIM8(L4,3.2,()=>{const s=L4[1],q=s.q108;q.sm='hold';q.t=99;q.yT=.5;q.tilt=.12;q.nodT=.04});return 1}""")
    await pg.evaluate("(f)=>{window.ST8=eval('('+f+')');return 1}",STUDIO)
    url=await pg.evaluate("(a)=>ST8([a[0],a[1],a[2],a[3],SO8.map(s=>({o:s.m||s}))])",[1600,560,[.42,.4,6.8],['예전','꺼짐 (시듦)','켜짐 (경계)','조준','기절']])
    open(f'{OUTD}/p108_states.png','wb').write(base64.b64decode(url.split(',')[1]))
    # 켜지는 순서: 같은 포탑을 시간마다 다시 찍기(꺼짐 → 렌즈 깜박 → 렌즈 켜짐 → 목이 통 → 넘쳤다 → 경계)
    await pg.evaluate("""()=>{const s=SO8[1],q=s.q108;q.yaw=q.yT=.4;q.yawv=0;s.pwF108=0;SIM8([s],4);s.pwF108=1;q.sm='hold';q.t=99;q.yT=.4;window.BT8=[0,.14,.4,.66,.9,1.8];window.BS8=s;return 1}""")
    url=await pg.evaluate("(a)=>{const s=BS8;let t=0;const fr=BT8.map(T=>({o:s.m,pre:()=>{const q=s.q108;q.sm='hold';q.t=99;q.yT=.4;SIM8([s],Math.max(0,T-t));t=T}}));return ST8([a[0],a[1],a[2],a[3],fr])}",[1500,470,[.5,.36,7.2],['0초 · 꺼짐','0.14초 · 렌즈 깜박','0.4초 · 렌즈 켜짐','0.66초 · 목이 일어남','0.9초 · 살짝 넘침','1.8초 · 경계']])
    open(f'{OUTD}/p108_boot.png','wb').write(base64.b64decode(url.split(',')[1]))
    await pg.evaluate("()=>{for(const s of SO8.slice(1))removeStruct(s);mode='play'}")
    # 게임 화면: 켜진 포탑(경계) + 꺼진 포탑(시듦)
    await pg.evaluate("""()=>{const A=A8;A.pwF108=1;A.x=P.x+1.9;A.z=P.z-1.7;A.m.position.set(A.x,hAt(A.x,A.z)-.04,A.z);A.r=0;A.m.rotation.y=0;const B=MK8(-2.3,-1.5);B.pwF108=0;window.B8=B;zoomK=.74;S.time=.42;return 1}""")
    await pg.wait_for_timeout(4500)
    await pg.screenshot(path=f'{OUTD}/p108_game_day.jpg',type='jpeg',quality=90)
    await pg.evaluate("()=>{S.time=.02}")
    await pg.wait_for_timeout(3000)
    await pg.screenshot(path=f'{OUTD}/p108_game_night.jpg',type='jpeg',quality=90)
    # 관리자 '나를 겨눔' 보기: 빨간 눈·총알 줄
    await pg.evaluate("()=>{S.time=.42;A8.aim108=true;B8.pwF108=1}")
    await pg.wait_for_timeout(2600)
    await pg.screenshot(path=f'{OUTD}/p108_game_aim.jpg',type='jpeg',quality=90)
    await pg.evaluate("()=>{A8.aim108=false}")
    print('shots done')
