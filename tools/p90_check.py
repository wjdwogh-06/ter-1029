'''90차 검사: 난파선 자리 옮김·크게 · 동굴 안 단순하게(입구 → 세 갈래·작은 동굴 → 메인) · 동굴 안 확대·축소
 - 난파선: (874,776), 길이 약 47m, 걷는 높이 표, 카메라 쪽 부서진 틈으로 헤엄쳐 올라옴, 반대쪽 난간 막힘, 선실 옆으로 고물까지,
   물에 잠긴 뱃머리로 헤엄쳐 들어옴, 몸통은 모두 부두(배가 못 지나감), 고래 길이 난파선을 피함, 설치 금지 원
 - 동굴: 방 8개(입구 둘·서브 둘·작은 동굴·메인 셋), 소품 없음(레일·빛 소품·수직갱 없음), 입구에서 1m 칸 채우기로 모든 방 닿음,
   세 갈래(왼쪽·오른쪽 서브는 입구 방에서 바로, 메인은 작은 동굴을 지나야), 광물 수·종류·모두 닿음·방 안에만, 보물 상자 넷,
   보스 길 격자 = 작은 동굴·메인(서브·입구 둘레 아님), 미니 동굴게 서브에도, 카메라 = 밖과 같은 식·두 손가락 확대가 동굴에서도
 사진 tools/out/p90_wreck_far/near/deck/night.jpg · p90_cave_top/junc/left/right/small/main.jpg (SHOTS=0이면 사진 없이)'''
import json,os
OUTD='tools/out'
SIM='''window.WK=(n,mx,mz,dt=.05)=>{const b0=busy;busy=false;DEV.on=false;for(let i=0;i<n;i++){inp.mx=mx;inp.mz=mz;try{updWaterState(dt)}catch(e){}updPlayer(dt)}inp.mx=0;inp.mz=0;busy=b0;const L=WL(P.x,P.z);return{lx:+L[0].toFixed(2),lz:+L[1].toFixed(2),y:+groundY(P.x,P.z).toFixed(2),st:WTR.st}};
window.WW=(a,b)=>wr89L2W(a,b);window.WL=(x,z)=>{const c=Math.cos(WR89.r),s=Math.sin(WR89.r),dx=x-WR89.x,dz=z-WR89.z;return[dx*c-dz*s,dx*s+dz*c]};
window.DIR=(a,b)=>{const c=Math.cos(WR89.r),s=Math.sin(WR89.r);return[a*c+b*s,-a*s+b*c]};
window.PUT=(a,b)=>{const [x,z]=WW(a,b);P.x=x;P.z=z;P.dead=false;S.hp=100;P.yv=0;P.auto=null;enemies.slice().forEach(dropEnemy)};'''
async def steps(pg):
    res={};ev=pg.evaluate
    def ok(k,c,v): res[k]=bool(c);print('OK ' if c else 'BAD',k,json.dumps(v,ensure_ascii=False)[:700])
    await pg.wait_for_timeout(2000)
    await ev("()=>{"+SIM+";WX.t=1e9;WX.on=false;WX.b=0;window.updSpawns=()=>{}}")
    # ---------- 난파선 ----------
    r=await ev("""()=>{const out={};const D=(a,b)=>{const [x,z]=WW(a,b),d=onDock(x,z);return d?+d.y.toFixed(2):null};
      out.pos=[WR89.x,WR89.z,+(2*WR89.L).toFixed(1),+(2*WR89.B).toFixed(1)];
      out.walk={bow:D(-20,0),mid:D(0,0),gapEdge:D(0,6.2),railN:D(0,-6.5),railS:D(6,6.5),cabin:D(17,0),stern:D(22.5,0),sea:D(0,8),sea2:D(-26,0),mast:D(1.55,0),hatch:D(-5,0)};
      out.geo={tris:GEO.wr89.attributes.position.count/3,sail:GEO.wr89_sail.attributes.position.count/3};
      const s=I89.s;out.struct=!!(s&&s.m&&s.m.parent);const nb=NOB.find(n=>n.k==='wr89');out.nob=nb?Math.round(nb.r):0;out.place=PLACES.some(p=>p.k==='wreck'&&p.x===874&&p.z===776);
      let hullPts=0,hullDock=0;for(let a=-20;a<=22;a+=1.5)for(const b of[-5.5,0,5.5]){if(Math.abs(b)>wr89W(a)-.1)continue;hullPts++;if(D(a,b)!==null)hullDock++}out.hull=[hullPts,hullDock];
      let land=1e9;for(let x=WR89.x-120;x<=WR89.x+120;x+=3)for(let z=WR89.z-120;z<=WR89.z+120;z+=3)if(hAt(x,z)>0)land=Math.min(land,Math.hypot(x-WR89.x,z-WR89.z));out.land=Math.round(land);
      out.deep=seaDeep(WR89.x,WR89.z);
      if(!WH.path)whBuild();let wd=1e9;for(const p of WH.path)wd=Math.min(wd,Math.hypot(p[0]-WR89.x,p[1]-WR89.z));out.whale=Math.round(wd);
      return out}""")
    w=r['walk']
    ok('wreck_place',r['struct'] and r['place'] and r['nob']>=30 and r['pos'][2]>45 and r['deep'],r)
    ok('wreck_walkmap',w['bow']<-.8 and abs(w['mid']-.6)<.05 and w['gapEdge']<.45 and w['railN']==9 and w['railS']==9 and w['cabin']==9 and w['mast']==9 and w['hatch']==9 and w['sea'] is None and w['sea2'] is None and 2.3<w['stern']<2.8 and r['hull'][0]==r['hull'][1],r)
    ok('wreck_size',r['geo']['tris']<40000,r['geo'])
    ok('whale_avoids',r['whale']>28,{'whale':r['whale']})
    r=await ev("""()=>{PUT(0,10);WK(10,0,0);const d=DIR(0,-1);return WK(160,d[0],d[1])}""")
    ok('wreck_board_gap',r['lz']<6.2 and r['y']>.15 and r['st']!='swim',r)
    r=await ev("""()=>{PUT(-2.4,-1);WK(5,0,0);const d=DIR(0,-1);return WK(140,d[0],d[1])}""")
    ok('wreck_rail_blocks',-6.4<r['lz']<-5.4 and r['y']>.3,r)
    r=await ev("""()=>{PUT(2.6,-1);WK(5,0,0);let d=DIR(1,0);const a=WK(120,d[0],d[1]);d=DIR(0,-1);const b=WK(80,d[0],d[1]);d=DIR(1,0);const c=WK(200,d[0],d[1]);return{a,b,c}}""")
    c=r['c']
    ok('wreck_to_stern',r['a']['lx']>12.4 and r['a']['lx']<13.3 and c['lx']>21 and c['y']>2.2 and c['st']=='land' and not (13.1<c['lx']<21.6 and abs(c['lz'])<4.1),r)
    r=await ev("""()=>{PUT(-31,.8);WK(10,0,0);const d=DIR(1,0);return WK(320,d[0],d[1])}""")
    ok('wreck_board_bow',r['lx']>-8 and r['st']!='swim' and abs(r['lz'])<5,r)
    # 카약으로 와서 내리면 난파선 갑판(부서진 틈 쪽)
    r=await ev("""()=>{const [x,z]=WW(0,8.7);const s=addStruct({t:'kayak',x,z,r:WR89.r+Math.PI/2,own:1,hp:300,kit:'kit_kayak'});P.x=x+1;P.z=z;P.dead=false;b81Board(s);for(let i=0;i<20;i++)updPlayer(.05);b81Off(true);for(let i=0;i<10;i++)updPlayer(.05);
      const L=WL(P.x,P.z),d=onDock(P.x,P.z);const o={lx:+L[0].toFixed(2),lz:+L[1].toFixed(2),dock:d?+d.y.toFixed(2):null,ride:RIDE.on};removeStruct(s);return o}""")
    ok('wreck_kayak_land',r['dock'] is not None and r['dock']<5 and abs(r['lz'])<6.4 and not r['ride'],r)
    # ---------- 동굴 ----------
    await ev("()=>{P.x=CAVE.s.x;P.z=CAVE.s.z+3;DEV.on=false;caveEnter(CAVE.s)}")
    await pg.wait_for_timeout(2600)
    await ev("()=>{if(!M86.cave.on)m86CaveIn()}")
    r=await ev("""()=>{const o={on:INT.on&&INT.kind==='cave',halls:M74.halls.length,tun:M74.tun.length,lakes:M74.lakes.length,rails:M74.rails.length,shaft:!!M74.shaft,
       solidsNoOre:0,lights:M74.lights.length,built:Math.round(CV90.built),tris:CV90.tris,floorTiles:CV90.floorTiles};
      const oreKeys=new Set(MO79.list.map(m=>m.sol));for(const L of M74.solids.values())for(const s of L)if(!oreKeys.has(s)&&!MO79.chests.some(c=>Math.hypot(c.lx-s[0],c.lz-s[1])<.1))o.solidsNoOre++;
      o.props=INT.gr.cave.children.filter(c=>c.isMesh&&!c.isInstancedMesh&&!(c.geometry&&c.geometry.attributes.aEm)&&!(c.geometry&&c.geometry.type==='PlaneGeometry')).length;
      /* 입구에서 1m 칸 채우기 */
      const seen=new Set(),q=[[0,124]],key=(x,z)=>x+','+z;seen.add(key(0,124));
      while(q.length){const [x,z]=q.pop();for(const [dx,dz] of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,k=key(a,b);if(seen.has(k))continue;if(!mineOpen(a,b,.42))continue;seen.add(k);q.push([a,b])}}
      /* 방마다: 바닥이고 광물·상자에서 1.6m 넘게 떨어진 칸 중 닿은 칸 비율 */
      const nearSolid=(x,z)=>m74hitSolid(x,z,1.6);
      o.area=seen.size;o.reach=M74.halls.map(h=>{let c=0,t=0;for(let x=Math.floor(h[0]-h[2]);x<h[0]+h[2];x++)for(let z=Math.floor(h[1]-h[3]);z<h[1]+h[3];z++)if(m74hall(x+.5,z+.5,h)>1.5&&mineOpen(x,z,.42)&&!nearSolid(x,z)){t++;if(seen.has(key(x,z)))c++}return+(c/Math.max(1,t)).toFixed(3)});
      /* 세 갈래: 입구 방(0)을 막으면 서브 둘은 끊기고, 작은 동굴(4)을 막으면 메인은 끊겨요 */
      const reachWithout=(bh,tx,tz)=>{const S2=new Set(),Q=[[0,124]];S2.add(key(0,124));while(Q.length){const [x,z]=Q.pop();for(const [dx,dz] of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,k=key(a,b);if(S2.has(k)||!seen.has(k))continue;if(bh(a,b))continue;S2.add(k);Q.push([a,b])}}return S2.has(key(tx,tz))};
      const H=M74.halls,cx=(i)=>{let b=null,bd=1e9;for(const k of seen){const [x,z]=k.split(',').map(Number),d=Math.hypot(x-H[i][0],z-H[i][1]);if(d<bd){bd=d;b=[x,z]}}return b};
      const noSmall=(x,z)=>m74hall(x,z,H[4])>-3,noLeft=(x,z)=>x<-30&&x>-50&&z>85,noRight=(x,z)=>x>30&&x<50&&z>85;o.branch={leftNoSmall:reachWithout(noSmall,...cx(2)),rightNoSmall:reachWithout(noSmall,...cx(3)),mainNoSmall:reachWithout(noSmall,...cx(5)),mainNoSubs:reachWithout((x,z)=>noLeft(x,z)||noRight(x,z),...cx(5)),leftNoLeftTun:reachWithout(noLeft,...cx(2)),
       left:seen.has(key(...cx(2))),right:seen.has(key(...cx(3))),small:seen.has(key(...cx(4))),main:seen.has(key(...cx(5)))};
      o.ore={n:MO79.list.length,k:{}};for(const m of MO79.list)o.ore.k[m.ore||'rock']=(o.ore.k[m.ore||'rock']||0)+1;
      o.ore.reach=MO79.list.filter(m=>{for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(seen.has(key(Math.round(m.lx)+a,Math.round(m.lz)+b)))return true;return false}).length;
      o.ore.inRoom=MO79.list.filter(m=>cv90InRoom(m.lx,m.lz)).length;
      o.chests=MO79.chests.map(c=>c.room);o.chestReach=MO79.chests.filter(c=>{for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(seen.has(key(Math.round(c.lx)+a,Math.round(c.lz)+b)))return true;return false}).length;
      const N=M86.cave.nav;o.nav=N?{n:N.n,pts:N.pts.map(p=>p[2])}:null;
      const ms=M86.cave.mini.map(e=>{const lx=e.x-INT.x-MINE.ox,lz=e.z-INT.z-MINE.oz;return m74hall(lx,lz,H[2])>-2?'L':m74hall(lx,lz,H[3])>-2?'R':'-'});o.mini=ms.join('');
      return o}""")
    ok('cave_simple',r['on'] and r['halls']==8 and r['tun']==5 and r['lakes']==0 and r['rails']==0 and not r['shaft'] and r['solidsNoOre']==0 and r['props']==0,r)
    ok('cave_reach',all(x>.995 for x in r['reach']) and r['area']>13000,{'reach':r['reach'],'area':r['area']})
    b=r['branch']
    ok('cave_branches',b['left'] and b['right'] and b['small'] and b['main'] and b['leftNoSmall'] and b['rightNoSmall'] and not b['mainNoSmall'] and b['mainNoSubs'] and not b['leftNoLeftTun'],b)
    o=r['ore']
    ok('cave_ores',o['n']>=110 and o['reach']==o['n'] and o['inRoom']==o['n'] and len(o['k'])==7,o)
    ok('cave_chests',r['chests']==[2,3,4,5] and r['chestReach']==4,{'chests':r['chests'],'reach':r['chestReach']})
    ok('cave_boss_nav',r['nav'] and r['nav']['pts']==[4,5,6,7],r['nav'])
    ok('cave_mini_subs','L' in r['mini'] and 'R' in r['mini'],r['mini'])
    # 카메라: 밖과 같은 식, 두 손가락 확대가 동굴에서도
    r=await ev("""()=>{const f=(k)=>{ZOOM.t=k;for(let i=0;i<120;i++)updCamera(1/30,P.x,INT.y,P.z,false);const pr=innerWidth<innerHeight?1.45:1;return{zk:+zoomK.toFixed(3),dy:+(cam.position.y-camT.y).toFixed(2),dz:+(cam.position.z-camT.z).toFixed(2),wantY:+(15.5*zoomK*pr*CAMK).toFixed(2),wantZ:+(14*zoomK*pr*CAMK).toFixed(2)}};
      const a=f(1.0),b=f(1.3),c=f(.74);ZOOM.t=null;return{a,b,c}}""")
    ok('cave_camera',all(abs(v['dy']-v['wantY'])<.05 and abs(v['dz']-v['wantZ'])<.05 for v in r.values()) and r['b']['zk']>1.29 and r['c']['zk']<.75 and r['b']['dy']>r['a']['dy']*1.25,r)
    # 사진
    if os.environ.get('SHOTS','1')!='0':
        await ev("()=>{DEV.on=true;DEV.god=true;S.time=.42;enemies.slice().forEach(e=>{if(e.m86==='boss')dropEnemy(e)})}")
        for n,x,z,zk in [('junc',0,96,1.3),('left',-82,96,1.3),('right',82,96,1.3),('small',0,42,1.3),('main',0,-40,1.3)]:
            await ev(f"()=>{{P.x=INT.x+MINE.ox+{x};P.z=INT.z+MINE.oz+{z};P.rot=Math.PI;zoomK={zk};ZOOM.t=null;updCamera(0,P.x,INT.y,P.z,true)}}")
            await pg.wait_for_timeout(900)
            await pg.screenshot(path=os.path.join(OUTD,f'p90_cave_{n}.jpg'),type='jpeg',quality=82)
        await ev("""()=>{const _c=intCam;intCam=function(ct){cam.fov=62;cam.updateProjectionMatrix();cam.position.set(INT.x+MINE.ox,INT.y+235,INT.z+MINE.oz+30);cam.lookAt(INT.x+MINE.ox,INT.y,INT.z+MINE.oz+22)};P.x=INT.x+MINE.ox;P.z=INT.z+MINE.oz+20;updCamera(0,P.x,INT.y,P.z,true);window.__ic=_c}""")
        await pg.wait_for_timeout(1200)
        await pg.screenshot(path=os.path.join(OUTD,'p90_cave_top.jpg'),type='jpeg',quality=82)
        await ev("()=>{intCam=window.__ic;intLeave&&intLeave()}")
        await pg.wait_for_timeout(1800)
        await ev("()=>{WX.t=1e9;WX.on=false;WX.b=0;S.time=.42;resize()}")
        L=[('p90_wreck_far','WR89.x-2','WR89.z+8',1.3,.42),('p90_wreck_near','WR89.x+6','WR89.z+4',1.0,.42),('p90_wreck_night','WR89.x+2','WR89.z+8',1.3,.92)]
        for n,x,z,zk,t in L:
            await ev(f"()=>{{S.time={t};DEV.on=true;P.x={x};P.z={z};P.rot=Math.PI;P.auto=null;zoomK={zk};updCamera(0,P.x,groundY(P.x,P.z),P.z,true)}}");await pg.wait_for_timeout(1400)
            await pg.screenshot(path=os.path.join(OUTD,n+'.jpg'),type='jpeg',quality=82)
        await ev("()=>{S.time=.42;PUT(4,0.6);WK(4,0,0);DEV.on=false;zoomK=1.05;updCamera(0,P.x,groundY(P.x,P.z),P.z,true)}");await pg.wait_for_timeout(1400)
        await pg.screenshot(path=os.path.join(OUTD,'p90_wreck_deck.jpg'),type='jpeg',quality=82)
    print('ALL',all(res.values()),json.dumps(res))
