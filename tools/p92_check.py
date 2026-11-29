'''92차 검사: 이름 000 · 모닥불 굽기 이름표 · 굽기 칸 간격 · 창 크기 · 텃밭 3×3 등 넷 · 동굴 보물 상자 없음 ·
 보급 상자 4~8 · 특수 보급 3 · 모터보트 기름 · 표적 허수아비 (사진 tools/out/p92_*.jpg, SHOTS=0이면 사진 없이)'''
import json,os
OUTD='tools/out';SH=os.environ.get('SHOTS','1')!='0'
async def steps(pg):
    res={}
    def ok(k,c,v=''): res[k]=bool(c);print('OK ' if c else 'BAD',k,json.dumps(v,ensure_ascii=False)[:500])
    await pg.wait_for_timeout(2500)
    r=await pg.evaluate('''()=>{const o={title:document.title,load:document.querySelector('#load b').textContent};
     const f=structs.find(s=>s.t==='fire');o.fireLab=f?sLabel(f):'(없음)';
     const by={},sp={};for(const s of structs){const d=sdef(s);if(!d||!d.loot||!s.li)continue;const m=s.li.match(/^s(\\d+)_/);if(m)by[m[1]]=(by[m[1]]||0)+1;if(s.t==='spsupply')sp[s.li.replace(/\\d+$/,'')]=(sp[s.li.replace(/\\d+$/,'')]||0)+1}
     o.by=by;o.sp=sp;o.kits=['garden','stove','battery','sprinkler','dummy92'].map(k=>!!(BUILDS[k]&&ITEMS['kit_'+k]&&GEO[BUILDS[k].g]&&ICON['kit_'+k]));
     o.mc=typeof MO79_ROOMS!=='undefined'?MO79_ROOMS.length:-1;return o}''')
    ok('title',r['title']=='000' and r['load']=='000',r)
    ok('fireLabel',r['fireLab'] in('🔥 굽기','(없음)'),r['fireLab'])
    by=r['by'];ok('supply4to8',all(4<=v<=8 for v in by.values()) and len(set(by.values()))>=3,by)
    ok('special3',r['sp'].get('sp')==3 and all(v==2 for k,v in r['sp'].items() if k!='sp'),r['sp'])   # 94차: 겨울 분지 3 · 투기장·설원 창고 2
    ok('kits',all(r['kits']),r['kits'])
    ok('noCaveChest',r['mc']==0,r['mc'])
    # 창 크기
    r=await pg.evaluate('''()=>{const o={};for(const p of['cook','bench','box','vend']){try{openPanel(p)}catch(e){}const b=$('panel').getBoundingClientRect();o[p]=[Math.round(b.width/innerWidth*100),Math.round(b.height/innerHeight*100)];closePanel()}return o}''')
    ok('panelSmall',all(v[0]<=72 and v[1]<=85 for v in r.values()),r)
    # 굽기 칸
    r=await pg.evaluate('''()=>{give('potato',3);openPanel('cook');const s=[...document.querySelectorAll('#pbody .grid')[0].children].map(e=>e.getBoundingClientRect());closePanel();return s.map(b=>Math.round(b.left))}''')
    gaps=[r[i+1]-r[i] for i in range(len(r)-1)]
    ok('cookSlotsClose',len(r)==4 and max(gaps)<95,r)
    if SH:
        await pg.evaluate("()=>{give('salt',1);openPanel('cook');cookSlots[0]='potato';cookSlots[1]='salt';renderPanel()}");await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUTD+'/p92_cook.jpg');await pg.evaluate("()=>{cookSlots.fill(null);closePanel()}")
    # 모터보트 기름
    r=await pg.evaluate('''()=>{let s=null;for(let a=0;a<64&&!s;a++){const x=P.x+Math.cos(a)*(6+a*.6),z=P.z+Math.sin(a)*(6+a*.6);if(hAt(x,z)<-.8&&!onDock(x,z)){s=addStruct({t:'mboat',x,z,r:0,own:true,kit:1})}}
      if(!s)return{no:1};const o={lab0:sLabel(s)};P.x=s.x+1.3;P.z=s.z;b81Board(s);o.on=RIDE.on;o.f0=s.fuel||0;
      const x0=s.x,z0=s.z;for(let i=0;i<60;i++){inp.mx=0;inp.mz=1;b81Ride(.05)}inp.mx=inp.mz=0;o.moved0=Math.hypot(s.x-x0,s.z-z0);
      give('fuel',2);bagTap('fuel');o.f1=s.fuel;const x1=s.x,z1=s.z;for(let i=0;i<60;i++){inp.mx=0;inp.mz=1;b81Ride(.05)}inp.mx=inp.mz=0;o.moved1=Math.hypot(s.x-x1,s.z-z1);o.f2=s.fuel;o.lab1=sLabel(s);b81Off(false);window._mb=s;return o}''')
    ok('mboatNoFuel',r.get('on') and r['f0']==0 and r['moved0']<.3,r)
    ok('mboatFuel',r.get('f1')==600 and r['moved1']>.5 and 596<=r['f2']<600,r)
    if SH:
        await pg.evaluate("()=>{const s=_mb;P.x=s.x+1.3;P.z=s.z;b81Board(s)}");await pg.wait_for_timeout(700)
        await pg.screenshot(path=OUTD+'/p92_boat.jpg');await pg.evaluate("()=>b81Off(false)")
    # 허수아비
    r=await pg.evaluate('''()=>{P.x=VIL.x+3;P.z=VIL.z+3;const s=addStruct({t:'dummy92',x:P.x,z:P.z-4,r:0,own:true,kit:1});
      const o={};const t=hitscan(P.x,P.z,0,-1,20,12);o.t=+t.toFixed(2);o.alive=structs.includes(s);o.tot=s.tot;
      give('axe',1);primary('axe');P.x=s.x;P.z=s.z+1.4;P.rot=Math.PI;P.cd=0;attack();o.tot2=s.tot;window._dm=s;return o}''')
    ok('dummy',abs(r['t']-4)<.6 and r['alive'] and r['tot']==12 and r['tot2']>12,r)
    if SH:
        await pg.evaluate("()=>{const s=_dm;P.x=s.x;P.z=s.z+3;give('pistol',1);give('ammoS',30);primary('pistol')}");await pg.wait_for_timeout(300)
        for i in range(3):
            await pg.evaluate("()=>{const s=_dm;hitscan(P.x,P.z,0,-1,20,8)}");await pg.wait_for_timeout(120)
        await pg.screenshot(path=OUTD+'/p92_dummy.jpg')
    print('ALL',all(res.values()),[k for k,v in res.items() if not v])
