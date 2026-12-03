'''105차 검사: 해달섬·띠섬·산장·돌다리 다시 · 광물(돌 빼고)·주괴·제련기·콘크리트 울타리/문 없앰 · 제작법 · 예전 저장 돌려받기
python3 tools/gt.py tools/p105_check.py'''
import json
async def steps(pg):
    ev=pg.evaluate;R={}
    W="const W=ms=>new Promise(r=>setTimeout(r,ms));"
    await ev("()=>{DEV.on=false}")
    # ① 해달섬·띠섬·산장·돌다리·낚시 포인트
    R['isle']=await ev("""()=>{const r={};r.isl=ISL.map(I=>I.n).filter(n=>n==='해달섬'||n==='띠섬');
      r.lodge=structs.filter(s=>s.t==='lodge79').length;r.lodgeLand=LG79.s?hAt(LG79.s.x,LG79.s.z)>.3:false;
      r.bridge=(SB73.built||[]).length;r.nob=NOB.filter(n=>n.k==='lodge79').length;r.place=PLACES.some(p=>p.k==='lodge');
      r.winter=['해달섬','띠섬'].map(n=>WNT_NAMES.includes(n));
      const I=ISL.find(I=>I.n==='해달섬');r.fishNear=I?FSP.filter(q=>Math.hypot(q.x-875,q.z-53)<80).length:0;
      r.fishZ=[...new Set(FSP.filter(q=>Math.hypot(q.x-875,q.z-53)<80).map(q=>q.zone))];
      return r}""")
    o=R['isle'];o['ok']=len(o['isl'])==2 and o['lodge']==1 and o['lodgeLand'] and o['bridge']==2 and o['nob']==1 and all(o['winter']) and o['fishNear']>0 and o['fishZ']==['W']
    # ② 산장 들어가기·랜덤 상자 사기
    R['lodge']=await ev("""async()=>{"""+W+"""const r={};const s=structs.find(s=>s.t==='lodge79');P.x=s.x;P.z=s.z+(sdef(s).bz||3)+1.2;P.ry=Math.PI;await W(400);
      const t=findTarget();r.lab=t&&t.s?sLabel(t.s):null;
      try{lg79Enter(s)}catch(e){try{interact(t)}catch(e2){r.err=String(e2)}}await W(2500);r.in=INT.on;
      S.coins=(S.coins||0)+2000;const n0=invN('rbox');try{openPanel('lodge79');await W(300);document.querySelector('[data-a="lg79buy"][data-n="1"]').click()}catch(e){r.buyErr=String(e)}r.bought=invN('rbox')-n0;closePanel();
      try{intOut()}catch(e){}await W(1500);r.out=!INT.on;return r}""")
    l=R['lodge'];l['ok']=l['in'] and l['out'] and l.get('bought',0)>=1
    # ③ 광물·주괴·제련기·콘크리트 없음
    R['gone']=await ev("""()=>{const r={};const ORE=['coal','ore_iron','copper','ore_ti','ore_silver','ore_gold','bar_iron','bar_copper','bar_ti','bar_silver','bar_gold','bar_coal'];
      r.items=ORE.concat(['kit_smelter','kit_fconc','kit_gconc']).filter(k=>ITEMS[k]);r.blds=['smelter','fence_conc','gate_conc'].filter(k=>BUILDS[k]);
      r.oreObjs=[...objs.values()].filter(o=>o&&o.ore&&o.ore!=='rock').length;
      r.winterRocks=[...objs.values()].filter(o=>o&&o.t===3&&WNT_NAMES.includes((islAt(o.x,o.z)||{}).n)).length;
      r.useBld=Object.entries(BUILDS).filter(([k,b])=>Object.keys(b.c||{}).concat(Object.keys((b.upg||{}).c||{})).concat(...(b.upgs||[]).map(u=>Object.keys(u.c||{}))).some(x=>!ITEMS[x])).map(([k])=>k);
      r.useRec=RECIPES.filter(x=>!ITEMS[x.id]||Object.keys(x.c||{}).some(k=>!ITEMS[k])).map(x=>x.id);
      r.grenade=(RECIPES.find(x=>x.id==='grenade')||{}).c;r.turret=(RECIPES.find(x=>x.id==='turret_auto')||{}).c;
      const seen={};r.dup=[];for(const x of RECIPES){if(x.pat)continue;const k=crKey(x.c);if(seen[k])r.dup.push(seen[k]+'/'+x.id);seen[k]=x.id}
      r.vend=[];for(let h=0;h<300;h++)for(const p of PORTS)for(const it of vendItems(p.i,h*VEND.per+5)){const id=Array.isArray(it)?it[0]:(it.id||it);if(ORE.includes(id))r.vend.push(id)}
      const got={},sN=structs.find(s=>sdef(s).loot===1),sS=structs.find(s=>sdef(s).loot===4);for(let i=0;i<3000;i++){for(const k in lootGen(i%3?sN:sS))if(ORE.includes(k))got[k]=1}r.loot=Object.keys(got);
      r.text=[];for(const k in ITEMS){const d=(ITEMS[k].d||'')+(ITEMS[k].n||'');if(/광석|주괴|광물|제련/.test(d))r.text.push(k)}
      for(const k in BUILDS){const d=(BUILDS[k].d||'')+(BUILDS[k].n||'');if(/광석|주괴|광물|제련|시멘트|콘크리트/.test(d)&&!BUILDS[k].hide)r.text.push(k)}
      r.help=help99().filter(s=>/광물|광석|등대/.test(s));
      return r}""")
    g=R['gone'];g['ok']=not g['items'] and not g['blds'] and g['oreObjs']==0 and g['winterRocks']>50 and not g['useBld'] and not g['useRec'] and not g['dup'] and not g['vend'] and not g['loot'] and not g['text'] and not g['help']
    # ④ 겨울 바위·동굴 바위 캐면 돌
    R['mine']=await ev("""()=>{const r={};const o=[...objs.values()].find(o=>o&&o.t===3&&WNT_NAMES.includes((islAt(o.x,o.z)||{}).n));
      r.k=o?o.ore||'rock':null;const s0=invN('stone');let key=null;objs.forEach((v,k)=>{if(v===o)key=k});P.x=o.x;P.z=o.z+1.3;for(let i=0;i<40&&o.hp>0;i++){P.cd=0;target={k:'o',o,key};try{interact()}catch(e){r.err=String(e);break}}
      r.stone=invN('stone')-s0;r.ore=['coal','ore_iron','copper'].some(k=>invN(k));return r}""")
    m=R['mine'];m['ok']=not m['ore']
    # ⑤ 예전 저장: 광석·주괴 정리, 제련기·콘크리트 울타리/문 돌려받기
    R['save']=await ev("""()=>{const r={};const s0=invN('stone');S.inv.coal=5;S.inv.bar_iron=3;S.inv.kit_smelter=1;
      S.built.push({t:'smelter',x:440,z:560,r:0},{t:'fence_conc',x:446,z:560,r:0},{t:'gate_conc',x:450,z:560,r:0});S.sm95={k:{}};
      const got=dropRemoved();r.n=Object.keys(got.n||got.removed||{});r.coal=!!S.inv.coal;r.bar=!!S.inv.bar_iron;r.kit=!!S.inv.kit_smelter;
      r.left=S.built.filter(b=>['smelter','fence_conc','gate_conc'].includes(b.t)).length;r.stone=invN('stone')-s0;r.sm=Object.keys(S.sm95||{}).length;r.got=JSON.stringify(got).slice(0,300);return r}""")
    v=R['save'];v['ok']=not v['coal'] and not v['bar'] and not v['kit'] and v['left']==0 and v['stone']>0 and v['sm']==0
    R['ALL']=all(x.get('ok') for x in R.values() if isinstance(x,dict))
    print(json.dumps(R,ensure_ascii=False,indent=1))
