'''91차 검사: 구역 18.9m · 총 숫자·DPS 순서·탄퍼짐 · 굽기 4칸·6초·양념 · 요리 30종·요리 도감·요리 상점 없음 ·
 자판기 물건 · 자동 포탑(전기·기절 1분·체력 120·주인 철거) · 집 비밀번호(남의 집 한 번·바꾸면 다시·텐트는 주인만)
 사진 tools/out/p91_cook.jpg·p91_turret.jpg·p91_pw.jpg (SHOTS=0이면 사진 없이)'''
import json,os
OUTD='tools/out';SH=os.environ.get('SHOTS','1')!='0'
async def steps(pg):
    res={}
    def ok(k,c,v=''): res[k]=bool(c);print('OK ' if c else 'BAD',k,json.dumps(v,ensure_ascii=False)[:500])
    await pg.wait_for_timeout(2500)
    r=await pg.evaluate("""()=>{const z=zoneRect(0,0,0,'ptent');const W=WEAP,dps={};
      for(const k of['smg','burst','ar','rifle','pistol','sniper','shotgun']){const w=W[k];dps[k]=+(w.fm==='burst'?3*w.dmg/(2*w.cd+w.bp):w.dmg*(w.pel||1)/w.cd).toFixed(1)}
      return{zone:[ZONE.hw*2,ZONE.back+ZONE.front],dps,dmg:{p:W.pistol.dmg,sn:W.sniper.dmg,r:W.rifle.dmg,b:W.burst.dmg,s:W.smg.dmg,sh:W.shotgun.dmg*W.shotgun.pel,ar:W.ar.dmg},
       sp:{b:[W.burst.sp0,W.burst.sp1],s:[W.smg.sp0,W.smg.sp1],ar:[W.ar.sp0,W.ar.sp1],sh:+(W.shotgun.spread*360/Math.PI).toFixed(1)},
       dish:Object.keys(ITEMS).filter(k=>k.startsWith('dish_')).length,dexCook:DEXT.some(d=>d[0]==='cook'),spice:['salt','pepper','sugar'].every(k=>ITEMS[k]),
       cookShop:structs.filter(s=>/cook/.test(s.t)).map(s=>s.t),hunt:structs.some(s=>s.t==='sh84_door'||/hunt/.test(s.t)),
       pv79:PV79.items.map(a=>a[0]),pv84r:(PV84.items.r||[]).map(a=>a[0])}}""")
    ok('zone',abs(r['zone'][0]-18.9)<.01 and abs(r['zone'][1]-18.9)<.01,r['zone'])
    d=r['dps'];ok('dmg',r['dmg']=={'p':8,'sn':30,'r':12,'b':9,'s':9,'sh':40,'ar':7},r['dmg'])
    ok('dpsOrder',d['smg']>d['burst']>=d['ar']*.95 and d['ar']>d['rifle']>d['pistol']*1.5 and d['pistol']>d['sniper'] and abs(d['sniper']-d['shotgun'])<1.5 and abs(d['burst']-d['ar'])<5,d)
    ok('spread',r['sp']=={'b':[.5,3.5],'s':[3,12],'ar':[1.2,6.5],'sh':20.0},r['sp'])
    ok('dishGone',r['dish']==0 and not r['dexCook'] and r['spice'],[r['dish'],r['dexCook']])
    ok('cookShopGone',not r['cookShop'],r['cookShop'])
    need=['axe','stash','bench','gen','fence_white','gate_white']
    ok('vend',all(any(n in x for x in r['pv79']) for n in['axe']) and len(r['pv79'])>=6 and len(r['pv84r'])>=6,[r['pv79'],r['pv84r']])
    # 탄퍼짐
    r=await pg.evaluate("""()=>{busy=false;give('ar',1);give('ammoS',200);primary('ar');const w=WEAP.ar,out=[];
      for(let i=0;i<12;i++){P.cd=0;attack();out.push(+BL91.h.toFixed(2))}const hi=BL91.h;BL91.t=1;updEnv(.3);updEnv(.3);updEnv(.3);return{out,hi,low:BL91.h,sp:w.spread}}""")
    ok('bloom',r['hi']>=.99 and r['low']<.1 and r['out'][0]>0,r)
    # 굽기
    r=await pg.evaluate("""()=>{const f=FISH_LIST.find(q=>ITEMS['c'+q.id]).id;give(f,2);give('salt',2);give('potato',2);give('meat',1);openPanel('cook');
      const o={n:cookSlots.length};cookSlots[0]=f;cookSlots[1]='potato';cookSlots[2]='salt';o.res=ck91Result(cookSlots);
      cookSlots[3]='meat';o.full=cookSlots.every(Boolean);cookSlots[3]=null;o.html=!!document.querySelector('[data-a="cookFinish"]');
      const t0=Date.now();cookAction('cookFinish',{dataset:{}});o.q=CK91.q.map(e=>[e.id,Math.round((e.end-t0)/1000)]);o.saltLeft=invN('salt');
      for(const e of CK91.q)e.end=Date.now()-1;ck91Tick();o.got=o.res.map(id=>invN(id));o.food=o.res.map(id=>ITEMS[id].food);
      cookSlots.fill(null);cookSlots[0]='potato';o.plain=ck91Result(cookSlots);o.plainFood=ITEMS[o.plain[0]].food;cookSlots.fill(null);
      const e0=S.hp;S.hp=10;useItem(f);o.rawEat=S.hp===10;S.hp=e0;o.raw=invN(f);return o}""")
    ok('cook4',r['n']==4 and r['full'] and r['html'],r)
    ok('cookSeason',all(x.startswith('ss_') for x in r['res']) and len(r['res'])==2 and r['saltLeft']==1,r['res'])
    ok('cook6s',[q[1] for q in r['q']]==[6,12] and r['got']==[1,1],r['q'])
    ok('cookPlain',r['plain']==['gr_potato'] and r['food'][1]>r['plainFood'],[r['plain'],r['food']])
    ok('rawNoEat',r['rawEat'] and r['raw']==1,r)
    if SH:
        await pg.evaluate("()=>{give('salt',1);give('corn',3);cookSlots[0]='corn';cookSlots[1]='corn';cookSlots[2]='salt';renderPanel()}");await pg.wait_for_timeout(700)
        await pg.screenshot(path=OUTD+'/p91_cook.jpg');await pg.evaluate("()=>{cookSlots.fill(null);closePanel()}")
    # 포탑
    r=await pg.evaluate("""()=>{const s=addStruct({t:'turret',x:P.x+3,z:P.z,r:0,own:true,hp:BUILDS.turret.hp});s.dep=1;const o={hp:s.hp,elec:BUILDS.turret.elec,range:BUILDS.turret.tur.range};
      s.pw=0;tur91Tick(.1);o.noPw=s.ammo;s.pw=1;tur91Tick(.1);o.pw=s.ammo;
      s.hp=0;removeStruct(s);o.alive=structs.includes(s);o.stun=s.stun;s.hp=-5;removeStruct(s);o.alive2=structs.includes(s);tur91Tick(30);o.mid=[s.stun,s.ammo];tur91Tick(31);o.after=[s.stun,s.hp];
      o.lab=sLabel(s);s.pw=0;o.lab2=sLabel(s);
      bmode='turret';ghost=ghost||null;return o}""")
    ok('turretStats',r['hp']==120 and r['elec']==30 and r['range']==8,r)
    ok('turretPower',r['noPw']==0 and r['pw']>0,r)
    ok('turretStun',r['alive'] and r['alive2'] and r['stun']==60 and r['mid'][1]==0 and r['after']==[0,120],r)
    await pg.evaluate("()=>{bmode=null;setBuild('turret')}")
    await pg.wait_for_timeout(500)
    r=await pg.evaluate("()=>({ring:!!(tur91Ring&&tur91Ring.visible),bm:bmode})")
    ok('turretRing',r['ring'],r)
    if SH: await pg.screenshot(path=OUTD+'/p91_turret.jpg')
    r=await pg.evaluate("""()=>{setBuild('demo');const s=structs.find(q=>q.t==='turret'&&q.own);s.stun=20;s.hp=0;P.x=s.x-1.5;P.z=s.z;placeBuild();const gone=!structs.includes(s);setBuild(null);return{gone,ghost:!!ghost}}""")
    ok('turretDemo',r['gone'],r)
    await pg.evaluate("()=>{setBuild(null)}")
    # 비밀번호
    r=await pg.evaluate("""()=>{const o={};const h=addStruct({t:'phouse',x:P.x+30,z:P.z+30,r:0,own:false});h.pw91='246810';h.pwv91=1;
      o.lab=sLabel(h);intEnter(h);o.panel=panel;o.inA=INT.on;
      PW91.buf='111111';document.querySelector('[data-a="pw91ok"]').click();o.wrong=INT.on;
      PW91.buf='246810';document.querySelector('[data-a="pw91ok"]').click();return o}""")
    await pg.wait_for_timeout(400)
    await pg.wait_for_timeout(1800)
    H="structs.find(q=>q.pw91)"
    r2={}
    r2['in']=await pg.evaluate("()=>INT.on&&INT.s===%s"%H)
    r2['home']=await pg.evaluate("()=>{const h=%s;return !S.home||Math.hypot(S.home.x-h.x,S.home.z-h.z)>5}"%H)
    await pg.evaluate("()=>intOut()");await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>intEnter(%s)"%H);await pg.wait_for_timeout(1800)
    r2['again']=await pg.evaluate("()=>INT.on&&panel!=='pw91'")
    await pg.evaluate("()=>intOut()");await pg.wait_for_timeout(1500)
    r2['changed']=await pg.evaluate("()=>{const h=%s;h.pwv91=2;intEnter(h);const c=panel==='pw91'&&!INT.on;closePanel();return c}"%H)
    r2.update(await pg.evaluate("""()=>{const h=%s,o={};const t=addStruct({t:'ptent',x:h.x+20,z:h.z,r:0,own:false,at:Date.now()});intEnter(t);o.tent=!INT.on&&panel!=='pw91';o.tentLab=sLabel(t);
      const m=addStruct({t:'phouse',x:h.x-20,z:h.z,r:0,own:true});window._m=m;o.mown=m.own;o.mhk=homeKey(m);intEnter(m);return o}"""%H))
    await pg.wait_for_timeout(1800)
    r2.update(await pg.evaluate("""()=>{const m=INT.s,o={own:INT.on};o.card=upCard().includes('pw91set');o.g=pw91Get(m);o.mown2=m.own;const g=o.g||{pw:""};o.pwLen=g.pw.length;
      PW91.mode='set';PW91.s=m;PW91.buf='135790';openPanel('pw91');document.querySelector('[data-a="pw91ok"]').click();o.newPw=S.hpw[homeKey(m)].pw;o.v=S.hpw[homeKey(m)].v;return o}"""))
    await pg.evaluate("()=>intOut()");await pg.wait_for_timeout(1500)
    ok('pwPrompt',r['lab']=='🔒 들어가기' and r['panel']=='pw91' and not r['inA'] and not r['wrong'],r)
    ok('pwEnter',r2['in'] and r2['again'] and r2['home'],r2)
    ok('pwChanged',r2['changed'],r2)
    ok('tentOwnerOnly',r2['tent'] and r2['tentLab'] is None,r2)
    ok('pwOwner',r2['own'] and r2['card'] and r2['pwLen']==6 and r2['newPw']=='135790' and r2['v']==2,r2)
    if SH:
        await pg.evaluate("()=>{const h=structs.find(q=>q.pw91);h.pwv91=3;intEnter(h);PW91.buf='24';renderPanel()}");await pg.wait_for_timeout(600)
        await pg.screenshot(path=OUTD+'/p91_pw.jpg');await pg.evaluate("()=>closePanel()")
    e=await pg.evaluate("()=>window.__errs||[]")
    print('ALL',all(res.values()),[k for k,v in res.items() if not v])
