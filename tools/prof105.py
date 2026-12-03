'''105차 렉 찾기: 한 장면마다 무엇이 시간을 쓰는지 재요(헤드리스라 그리기 시간은 휴대폰과 달라요 — JS 쪽만 보세요).
python3 tools/gt.py tools/prof105.py   (SPOTS=village,forest,ne  SEC=6)
 · tick 안의 큰 함수마다 걸린 시간(ms/장면)
 · CDP 프로파일러로 함수마다 자기 시간(상위 40)
 · 그리는 수(draw calls)·삼각형·장면 물건 수'''
import json,os,collections
async def steps(pg):
    ev=pg.evaluate;SEC=float(os.environ.get('SEC','6'));SP=os.environ.get('SPOTS','village,forest,ne').split(',')
    await ev("()=>{DEV.on=false}")
    await ev("""()=>{window.PF={t:{},n:0};const names=['updStats','updWorld','updRaid','updSpawns','updPlayer','intUpd','findTarget','updFx','updFishFx','updWeather','updEnv','updPorts','updDress','updCamera','bagView','cullRegions','updNoBuild','drawFx','hud','updEnemy'];
      for(const n of names){let f;try{f=eval(n)}catch(e){continue}if(typeof f!=='function')continue;const w=function(){const t=performance.now();try{return f.apply(this,arguments)}finally{PF.t[n]=(PF.t[n]||0)+performance.now()-t}};try{eval(n+'=w')}catch(e){}}
      const r0=R.render;R.render=function(){const t=performance.now();try{return r0.apply(this,arguments)}finally{PF.t.render=(PF.t.render||0)+performance.now()-t;PF.n++}};
      if(typeof NET!=='undefined'){const u=NET.upd;NET.upd=function(){const t=performance.now();try{return u.apply(this,arguments)}finally{PF.t['NET.upd']=(PF.t['NET.upd']||0)+performance.now()-t}}}
      const t0=tick;tick=function(){const t=performance.now();try{return t0.apply(this,arguments)}finally{PF.t.TICK=(PF.t.TICK||0)+performance.now()-t}};
      return 1}""")
    spots={'village':'VIL.x,VIL.z','forest':'360,420','ne':'(LG79.s?LG79.s.x-25:760),(LG79.s?LG79.s.z+8:215)','cave':'0,0'}
    cdp=await pg.context.new_cdp_session(pg)
    out={}
    for sp in SP:
        await ev("()=>{const [x,z]=["+spots[sp]+"];P.x=x;P.z=z;P.yv=undefined;keys.KeyW=false;keys.KeyD=false}")
        await pg.wait_for_timeout(2500)
        await ev("()=>{PF.t={};PF.n=0;keys.KeyD=true}")
        await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{'interval':200});await cdp.send('Profiler.start')
        await pg.wait_for_timeout(int(SEC*1000/2))
        await ev("()=>{keys.KeyD=false;keys.KeyW=true}")
        await pg.wait_for_timeout(int(SEC*1000/2))
        prof=(await cdp.send('Profiler.stop'))['profile']
        await ev("()=>{keys.KeyW=false}")
        r=await ev("""()=>{const o={frames:PF.n,ms:{}};for(const k in PF.t)o.ms[k]=+(PF.t[k]/Math.max(1,PF.n)).toFixed(3);
          const i=R.info.render;o.calls=i.calls;o.tris=i.triangles;let n=0,v=0;scene.traverse(c=>{n++;if(c.visible)v++});o.objs=n;o.vis=v;o.structs=structs.length;o.enemies=enemies.length;
          o.fps=+(PF.n/"""+str(SEC)+""").toFixed(1);return o}""")
        # 자기 시간
        nodes={n['id']:n for n in prof['nodes']};dt=collections.Counter()
        samples=prof.get('samples',[]);deltas=prof.get('timeDeltas',[])
        for sid,d in zip(samples,deltas):
            n=nodes[sid];cf=n['callFrame'];key=(cf['functionName'] or '(anon)')+' '+cf['url'].split('/')[-1]+':'+str(cf['lineNumber']+1)
            dt[key]+=d/1000
        tot=sum(dt.values()) or 1
        r['self']=[(k,round(v,1),round(100*v/tot,1)) for k,v in dt.most_common(40)]
        # 파일별
        fl=collections.Counter()
        for k,v in dt.items():fl[k.split(' ')[-1].split(':')[0]]+=v
        r['files']=[(k,round(100*v/tot,1)) for k,v in fl.most_common(20)]
        out[sp]=r
    print(json.dumps(out,ensure_ascii=False,indent=1))
