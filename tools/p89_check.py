'''89차 검사: 섬 넷 없앰 · 겨울 특수 보급지(동북섬 동쪽) · 난파선
 - 섬: 조약돌섬·안개섬·이끼섬·물개섬 없음, 그 자리 깊은 바다(seaDeep), 항구 7곳·안전 구역 표 맞음, 보급지 4·5·17·18 없음,
   특수 보급섬(si3·si5)·옛 특수 보급지(sx17·sx18) 흔적 없음(지도 점·설치 금지·상자)
 - 특수 보급지: 동북섬 동쪽, 상자 3개, 설치 금지 원, 겨울(눈 테두리·고드름·눈 더미), 추위 적용, 길(경사로 → 테두리 → 계단 → 분지) 걸어서
 - 난파선: 걷는 높이, 카메라 쪽 부서진 난간 틈으로 헤엄쳐 올라옴, 물에 잠긴 뱃머리로 올라옴, 난간·선실에 막힘, 고물 쪽까지 걸어감, 카약 못 지나감
 사진 tools/out/p89_wreck_far/wreck_near/wreck_night/wreck_deck/cr_front/cr_in/cr_far.jpg·p89_map.png (SHOTS=0이면 사진 없이)'''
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
    r=await ev("""()=>{const gone=['조약돌섬','안개섬','이끼섬','물개섬'],C=[[335,142],[862,413],[875,721],[696,834]];
      return{isl:ISL.filter(I=>gone.includes(I.n)).map(I=>I.n),deep:C.map(([x,z])=>[+hAt(x,z).toFixed(2),seaDeep(x,z)]),
       land:C.map(([x,z])=>{let n=0;for(let a=-40;a<=40;a+=4)for(let b=-40;b<=40;b+=4)if(hAt(x+a,z+b)>.3)n++;return n}),
       ports:PORTS.map(p=>p.n),safe:PORT_SAFE.length,safeOk:PORTS.every((p,i)=>dist(p.x,p.z,PORT_SAFE[i][0],PORT_SAFE[i][1])<10),
       sups:SUPS.map(s=>s.i),si:SI73.length,places:PLACES.map(p=>p.k),nob:NOB.filter(n=>/^(si3|si5|sx77)$/.test(n.k)).length,
       sxCrates:structs.filter(s=>/^(si3|si5|sx17|sx18)_/.test(s.li||'')).length,ferry:structs.filter(s=>s.t==='ferry').length,vend:structs.filter(s=>s.t==='vend'&&s.pi!=null&&s.pi<8).length}}""")
    ok('islands_gone',not r['isl'] and all(d[0]<-1 and d[1] for d in r['deep']) and all(n==0 for n in r['land']),r)
    ok('ports7',len(r['ports'])==7 and '이끼섬 항구' not in r['ports'] and r['safe']==8 and r['safeOk'] and r['ferry']==7,r['ports'])
    ok('supplies',not any(i in r['sups'] for i in (4,5,17,18)) and r['si']==0 and r['nob']==0 and r['sxCrates']==0 and not any(k in r['places'] for k in('si3','si5','sx17','sx18')) and 'wreck' in r['places'],r)
    r=await ev("""()=>{const S2=SPSUP,cr=structs.filter(s=>s.t==='spsupply'&&dist(s.x,s.z,S2.x,S2.z)<15).length,nob=NOB.find(n=>n.k==='sp');
      P.x=S2.x;P.z=S2.z+2;P.dead=false;const cold=typeof coldNow==='function'?coldNow():null;
      let white=0,n=0;for(let a=-14;a<=14;a+=2){const x=S2.x+a,z=S2.z-S2.AZ+1.2;n++}
      return{isl:islAt(S2.x,S2.z).n,cr,nob:nob&&[Math.round(nob.x),Math.round(nob.z),Math.round(nob.r)],cold,I89:{snowed:I89.snowed,terr:I89.terr,ice:I89.icicles,drift:I89.drifts,ground:I89.ground,crater:I89.crater,snowman:!!GEO.dc_snowman},
       hb:+hAt(S2.x,S2.z).toFixed(2),rim:spSurf(S2.x,S2.z-S2.AZ+1.5)}}""")
    ok('crater_moved',r['isl']=='동북섬 동쪽' and r['cr']==3 and r['nob'] and abs(r['nob'][0]-906)<2,r)
    ok('crater_winter',r['I89']['crater'] and r['I89']['terr']==2 and r['I89']['ice']>100 and r['I89']['drift']>15 and r['I89']['snowed']>10 and r['I89']['ground']>100 and r['cold'] is True,r)
    # 분지 길: 경사로 아래 → 꼭대기 → 테두리 → 계단 → 바닥 (places_check와 같은 방식으로 걸음 높이 차 검사)
    r=await ev("""()=>{const S2=SPSUP,R=S2.rp,T=S2.st,X=S2.x,Z=S2.z,rz=S2.AZ+R.z0+R.w/2,pts=[[R.x0-3,rz],[R.x0+.5,rz],[R.x1,rz],[R.x1+.8,S2.AZ-1.2],[R.x1+.8,(S2.AZ+S2.BZ)/2],[S2.AX-1.7,(S2.AZ+S2.BZ)/2],[S2.AX-1.7,-(S2.AZ+S2.BZ)/2],[T.x0+.6,-(S2.AZ+S2.BZ)/2],[T.x0+.6,-S2.BZ+T.w/2],[T.x2+1,-S2.BZ+T.w/2],[0,0]];
      let bad=[],mx=0;for(let i=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b),n=Math.ceil(L/.2);let y0=groundY(X+a,Z+b);for(let k=1;k<=n;k++){const t=k/n,x=X+a+(c-a)*t,z=Z+b+(d-b)*t,y=groundY(x,z);if(y-y0>mx)mx=y-y0;if(y-y0>.55)bad.push([+(x-X).toFixed(1),+(z-Z).toFixed(1)]);y0=y}}
      return{bad:bad.slice(0,6),maxStep:+mx.toFixed(2)}}""")
    ok('crater_path',not r['bad'],r)
    # 난파선
    r=await ev("""()=>{const out={};const D=(a,b)=>{const [x,z]=WW(a,b),d=onDock(x,z);return d?+d.y.toFixed(2):null};
      out.walk={bow:D(-14,0),mid:D(0,0),gapEdge:D(0,4.1),railN:D(0,-4.1),railS:D(4,4.2),cabin:D(11,0),stern:D(14,0),sea:D(0,6),sea2:D(-17,0),mast:D(1,0)};
      out.geo={tris:GEO.wr89.attributes.position.count/3,sail:GEO.wr89_sail.attributes.position.count/3};
      const s=I89.s;out.struct=!!(s&&s.m&&s.m.parent);out.nob=NOB.some(n=>n.k==='wr89');
      /* 카약이 못 지나감: 배 둘레 몸통 점은 모두 부두 */
      let hullPts=0,hullDock=0;for(let a=-13;a<=14;a+=1)for(const b of[-3.5,0,3.5]){if(Math.abs(b)>wr89W(a)-.1)continue;hullPts++;if(D(a,b)!==null)hullDock++}out.hull=[hullPts,hullDock];
      return out}""")
    w=r['walk']
    ok('wreck_walkmap',r['struct'] and r['nob'] and w['bow']<-.8 and abs(w['mid']-.5)<.05 and w['gapEdge']<.45 and w['railN']==9 and w['railS']==9 and w['cabin']==9 and w['mast']==9 and w['sea'] is None and w['sea2'] is None and 1.9<w['stern']<2.5 and r['hull'][0]==r['hull'][1],r)
    ok('wreck_size',r['geo']['tris']<40000,r['geo'])
    # 헤엄쳐서 카메라 쪽 부서진 틈으로 올라오기
    r=await ev("""()=>{PUT(0,7.5);WK(10,0,0);const d=DIR(0,-1);const a=WK(140,d[0],d[1]);return a}""")
    ok('wreck_board_gap',r['lz']<3.9 and r['y']>.15 and r['st']!='swim',r)
    # 갑판에서 반대쪽 난간으로 걸어가면 막힘
    r=await ev("""()=>{PUT(-0.5,-.8);WK(5,0,0);const d=DIR(0,-1);return WK(120,d[0],d[1])}""")
    ok('wreck_rail_blocks',r['lz']>-4.0 and r['y']>.3,r)
    # 고물 쪽으로: 선실은 막히고 옆 좁은 길로 돌아 고물까지(미끄러지며)
    r=await ev("""()=>{PUT(.2,-.65);WK(5,0,0);const d=DIR(1,0);return WK(160,d[0],d[1])}""")
    ok('wreck_to_stern',r['lx']>6.6 and r['y']>1.1 and r['st']=='land' and not (8.45<r['lx']<13.95 and abs(r['lz'])<2.72),r)
    # 물에 잠긴 뱃머리로 헤엄쳐 들어와 갑판까지
    r=await ev("""()=>{PUT(-21,.6);WK(10,0,0);const d=DIR(1,0);const a=WK(200,d[0],d[1]);return a}""")
    ok('wreck_board_bow',r['lx']>-6.5 and r['st']!='swim' and abs(r['lz'])<3.5,r)
    # 사진
    if os.environ.get('SHOTS','1')!='0':
        await ev("()=>{WX.t=1e9;WX.on=false;WX.b=0;S.time=.42;enemies.slice().forEach(dropEnemy);DEV.god=true}")
        L=[('p89_wreck_far','WR89.x-1','WR89.z+5',1.3,.42,1),('p89_wreck_near','WR89.x+3','WR89.z+3',.9,.42,1),('p89_wreck_night','WR89.x-1','WR89.z+5',1.3,.92,1),
           ('p89_cr_front','SPSUP.x-3','SPSUP.z+SPSUP.AZ+8',1.25,.42,1),('p89_cr_in','SPSUP.x+1','SPSUP.z+.5',1.0,.42,1),('p89_cr_far','SPSUP.x-2','SPSUP.z+SPSUP.AZ+3',1.3,.42,1)]
        for n,x,z,zk,t,dv in L:
            await ev(f"()=>{{S.time={t};DEV.on={'true' if dv else 'false'};P.x={x};P.z={z};P.rot=Math.PI;P.auto=null;zoomK={zk};updCamera(0,P.x,groundY(P.x,P.z),P.z,true)}}");await pg.wait_for_timeout(1500)
            await pg.screenshot(path=os.path.join(OUTD,n+'.jpg'),type='jpeg',quality=85)
        # 갑판 위에 선 모습(관리자 모드 끔)
        await ev("()=>{S.time=.42;PUT(3,0.6);WK(4,0,0);DEV.on=false;zoomK=1.05;updCamera(0,P.x,groundY(P.x,P.z),P.z,true)}");await pg.wait_for_timeout(1500)
        await pg.screenshot(path=os.path.join(OUTD,'p89_wreck_deck.jpg'),type='jpeg',quality=85)
        # 지도
        b=await ev("""()=>{const c=document.createElement('canvas');c.width=c.height=500;const k=c.getContext('2d');k.drawImage(MAPC,0,0,500,500);
          const m=(x,z,col,t)=>{k.fillStyle=col;k.beginPath();k.arc(x/2,z/2,5,0,7);k.fill();k.fillStyle='#000';k.font='12px sans-serif';k.fillText(t,x/2+7,z/2+4)};
          m(WR89.x,WR89.z,'#9c6b3f','난파선');m(SPSUP.x,SPSUP.z,'#ff7a3d','특수 보급지');for(const [x,z] of [[335,142],[862,413],[875,721],[696,834]]){k.strokeStyle='#e33';k.beginPath();k.arc(x/2,z/2,14,0,7);k.stroke()}
          return c.toDataURL('image/png')}""")
        import base64
        open(os.path.join(OUTD,'p89_map.png'),'wb').write(base64.b64decode(b.split(',')[1]))
    print('ALL',all(res.values()),json.dumps(res))
