'''110차 검사(전체 개편): 없앤 것이 안 돌아옴 · 데이터가 서로 맞음 · 바위 언덕 · 캐릭터 고르기 · 야적장 · 밤에 습격 없음 · 때리기/먹기
python3 tools/gt.py tools/p110_check.py'''
import json
async def steps(pg):
    ev=pg.evaluate;res={}
    def ok(k,c,v=''): res[k]=bool(c);print('OK ' if c else 'BAD',k,json.dumps(v,ensure_ascii=False)[:700])
    await ev("()=>{DEV.on=false}")
    r=await ev("""()=>{const o={};const miss=new Set();const I=k=>{if(k&&!ITEMS[k]&&!/^ammo|^coin/.test(k))miss.add(k)};
      for(const q of RECIPES){I(q.id);Object.keys(q.c||{}).forEach(I)}o.rec=RECIPES.length;
      for(const k in BUILDS){const b=BUILDS[k];if(b.c&&!b.hide)Object.keys(b.c).forEach(I)}
      r94SpecialIds().forEach(I);r94NormIds().forEach(I);vendPool().forEach(I);pv79List().forEach(v=>I(v.k));o.miss=[...miss];
      o.kitNoBuild=Object.keys(ITEMS).filter(k=>ITEMS[k].ty==='kit'&&ITEMS[k].b&&!BUILDS[ITEMS[k].b]);
      o.noIcon=Object.keys(ITEMS).filter(k=>!ICON[k]);
      const re=/굽기|구워|구우면|양념|요리|사냥|부착물|페인트|도색|난파선|고래|투기장|까마귀섬|수달섬|거북섬|임시|준비 중/;o.bad=[];for(const T of[ITEMS,BUILDS])for(const k in T){const d=T[k].d;if(d&&!T[k].hide&&re.test(d))o.bad.push(k+':'+d)}
      o.places=PLACES.filter(p=>re.test(p.n)).map(p=>p.n);return o}""")
    ok('data',not r['miss'] and r['rec']>20 and not r['kitNoBuild'] and not r['bad'] and not r['places'],r)
    r=await ev("""()=>{const o={n:NAT.mesas.length,open:0,near:0,tree:0};for(const m of NAT.mesas){const x=m.x!==undefined?m.x:m[0],z=m.z!==undefined?m.z:m[1];if(!mesaAt(x,z,0)||!blocked(x,z,.42))o.open++;
        if(PORTS.some(p=>dist(p.x,p.z,x,z)<p.R)||SUPS.some(s=>dist(s.x,s.z,x,z)<10))o.near++}
      for(const q of objs.values())if(mesaAt(q.x,q.z,-.4))o.tree++;let c=[0,0,0,0];for(const q of objs.values())if(q.t<4)c[q.t]++;o.objs=c;return o}""")
    ok('nature',r['n']>5 and r['open']==0 and r['near']==0 and r['tree']==0 and sum(r['objs'])>1500,r)
    r=await ev("""async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),o={};const d0=S.day;S.time=.81;for(let i=0;i<240;i++){S.time=.81+i*.0008;updWorld(.05)}await W(900);o.toast=$('toast').textContent;S.time=.42;
      P.hitT=0;S.quick[S.sel]='axe';give('axe',1);P.cd=0;attack();o.hit=P.hitT>0&&!!P.hitW;S.hp=40;give('f_trout',1);bagTap('f_trout');o.eat=S.hp>40;return o}""")
    ok('night',not any(w in r['toast'] for w in ['습격','약탈']) and r['hit'] and r['eat'],r)
    r=await ev("""()=>{const o={sel:DOG.sel,own:0,ids:Object.keys(DGV).filter(k=>/^isl_/.test(k))};P.a.root.traverse(m=>{if(m.isMesh&&m.visible&&m.geometry.attributes.position){const g=m.geometry;o.own+=(g.index?g.index.count:g.attributes.position.count)/3}});
      const y=structs.filter(s=>dist(s.x,s.z,464,710)<22);o.yard=y.length;o.sp=y.filter(s=>s.t==='spsupply').length;return o}""")
    ok('look',len(r['ids'])>=4 and r['own']<60000 and r['yard']>10 and r['sp']==2,r)
    print('ALL',all(res.values()))
