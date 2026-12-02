'''100차 검사: 몬스터·사냥 없앰 · 요리 없앰(날것 바로 먹기) · 수달섬과 다리 없앰
python3 tools/gt.py tools/p100_check.py   (SHOTS=0이면 사진 없이)'''
import json,os
async def steps(pg):
    ev=pg.evaluate;R={};SH=os.environ.get('SHOTS','1')!='0'
    W="const W=ms=>new Promise(r=>setTimeout(r,ms));"
    await ev("()=>{DEV.on=false;S.coins=99999}")
    # ① 몬스터·사냥
    R['mobs']=await ev("""async()=>{"""+W+"""const r={};r.enemyKinds=Object.keys(ENEMY).length;r.snow=snowSlots.length;
      for(let i=0;i<40;i++){updSpawns(1);updWorld(.05)}await W(1500);r.enemies=enemies.length;
      r.dex=DEXT.map(d=>d[0]).join(',');r.trophy=Object.keys(ITEMS).filter(k=>/^tr_/.test(k)||ITEMS[k].trophy).length;
      r.meat=!!ITEMS.meat;r.hatHunter=!!ITEMS.hat_hunter;r.npcHunt=typeof NPC94!=='undefined'&&!!NPC94.hunt;
      const sp=r94SpecialIds();r.spStone=sp.includes('att_stone');r.spMush=sp.includes('kit_mushbed');
      BAGT.d='hunt';const h=dexHtml();r.dexFallback=BAGT.d;r.dexHtmlOk=h.length>50;
      // 동굴에 들어가도 몹 없음
      const cave=structs.find(s=>s.t==='cave');if(cave){P.x=cave.x;P.z=cave.z+2.6;await W(200);if(typeof caveEnter==='function')caveEnter(cave);await W(1500);for(let i=0;i<20;i++)updSpawns(.5);r.caveIn=INT.on&&INT.kind;r.caveEnemies=enemies.length;intOut();await W(300)}
      return r}""")
    R['mobs']['ok']=R['mobs']['enemyKinds']==0 and R['mobs']['snow']==0 and R['mobs']['enemies']==0 and 'hunt' not in R['mobs']['dex'] and R['mobs']['trophy']==0 and not R['mobs']['meat'] and not R['mobs']['hatHunter'] and not R['mobs']['npcHunt'] and R['mobs']['spStone'] and R['mobs']['spMush'] and R['mobs']['dexFallback']=='fish' and R['mobs'].get('caveEnemies',0)==0
    # ② 요리
    R['cook']=await ev("""async()=>{"""+W+"""const r={};const K=Object.keys(ITEMS);
      r.cooked=K.filter(k=>/^(cf_|gr_|ss_)/.test(k)).length;r.spice=['salt','pepper','sugar'].filter(k=>ITEMS[k]).length;
      const re=/굽기|구워|구우면|구운 |양념|요리|사냥|동굴게|두꺼비|파수꾼|뇌조/;r.badDesc=[];for(const [nm,T] of [['I',ITEMS],['B',BUILDS]])for(const k in T){const d=T[k]&&T[k].d;if(d&&re.test(d))r.badDesc.push(nm+':'+k+' '+d)}
      r.help=help99().filter(s=>re.test(s));
      r.trout=[ITEMS.f_trout.food,ITEMS.f_trout.d];r.potato=[ITEMS.potato.food,ITEMS.potato.d];
      // 모닥불·벽난로: 이름표 없음, 따뜻함은 그대로
      const fire=structs.find(s=>s.t==='fire');r.fireLab=fire?sLabel(fire):'nofire';
      if(fire){P.x=fire.x+1.2;P.z=fire.z+1.2;r.warm=nearWarm();const t=findTarget();r.fireTarget=t&&t.s===fire}
      // 날물고기·감자 바로 먹기(가방 누르기)
      S.hp=30;give('f_trout',1);const h0=S.hp;bagTap('f_trout');r.eatFish=+(S.hp-h0).toFixed(1);r.troutLeft=invN('f_trout');
      give('potato',1);const h1=S.hp;bagTap('potato');r.eatPotato=+(S.hp-h1).toFixed(1);r.potatoLeft=invN('potato');
      give('poppy',1);const h2=S.hp;bagTap('poppy');r.eatPoppy=+(S.hp-h2).toFixed(1);
      // 예전 저장 정리: 구운 것 → 날것, 향신료·고기·전리품·사냥꾼 모자 정리
      S.inv.cf_trout=2;S.inv.ss_f_salmon=1;S.inv.salt=3;S.inv.meat=1;S.inv.tr_toad=2;S.inv.hat_hunter=1;if(!S.eq)S.eq={};S.eq.hat='hat_hunter';const t0=invN('f_trout'),s0=invN('f_salmon');
      const got=dropRemoved();r.merged=[invN('f_trout')-t0,invN('f_salmon')-s0];r.purged=['cf_trout','ss_f_salmon','salt','meat','tr_toad','hat_hunter'].filter(k=>S.inv[k]).length;r.eqHat=S.eq.hat;r.got=got;
      return r}""")
    c=R['cook'];c['ok']=c['cooked']==0 and c['spice']==0 and not c['badDesc'] and not c['help'] and c['fireLab'] is None and c.get('warm')==2 and not c.get('fireTarget') and c['eatFish']>0 and c['troutLeft']==0 and c['eatPotato']>0 and c['potatoLeft']==0 and c['eatPoppy']==0 and c['merged']==[2,1] and c['purged']==0 and not c['eqHat']
    # ③ 수달섬과 다리
    R['otter']=await ev("""()=>{const r={};r.isl=ISL.some(I=>I.n==='수달섬');r.h=+hAt(OTR.x,OTR.z).toFixed(2);r.deep=typeof seaDeep==='function'?seaDeep(OTR.x,OTR.z):null;
      let land=0;for(let x=OTR.x-50;x<=OTR.x+50;x+=2)for(let z=OTR.z-50;z<=OTR.z+50;z+=2)if(hAt(x,z)>.35&&dist(x,z,OTR.x,OTR.z)<48)land++;r.landCells=land;
      r.safe=PORT_SAFE.length;r.inSafe=!!inSafe(OTR.x,OTR.z);r.nob=NOB.filter(n=>n.k==='otter').length;r.places=PLACES.filter(p=>p.k==='otter').length;
      const near=(x,z,R)=>structs.filter(s=>dist(s.x,s.z,x,z)<R).map(s=>s.t);r.structs=near(OTR.x,OTR.z,60);
      const b0=OTR.b0,b1=OTR.b1;let br=[];for(let t=0;t<=1;t+=.05){const x=b0[0]+(b1[0]-b0[0])*t,z=b0[1]+(b1[1]-b0[1])*t;br.push(...near(x,z,4));if(onDock(x,z))br.push('dock')}r.bridge=[...new Set(br)];
      r.gates=structs.filter(s=>s.t==='cgate'&&dist(s.x,s.z,OTR.x,OTR.z)<120).length;
      r.fishOut=R100.fishOut.length;let bad=0;for(const s of FSP){let ok=false;for(let rr=0;rr<=9.5&&!ok;rr+=.5){const n=rr?Math.max(12,Math.round(Math.PI*2*rr/.6)):1;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;if(hAt(s.x+Math.cos(a)*rr,s.z+Math.sin(a)*rr)>.35){ok=true;break}}}if(!ok&&dist(s.x,s.z,OTR.x,OTR.z)<120)bad++}r.fishBadNear=bad;r.fsp=FSP.length;
      // 예전 저장에서 섬 위였으면 항구 앞으로
      R100.ck=null;P.x=OTR.x;P.z=OTR.z;updPlayer(.016);r.moved=+dist(P.x,P.z,OTR.x,OTR.z).toFixed(1);r.landAfter=hAt(P.x,P.z)>.3;
      return r}""")
    o=R['otter'];o['ok']=not o['isl'] and o['h']<0 and o['landCells']==0 and o['safe']==7 and not o['inSafe'] and o['nob']==0 and o['places']==0 and not o['structs'] and not o['bridge'] and o['gates']==0 and o['fishBadNear']==0 and o['moved']>60 and o['landAfter']
    if SH:
        await ev("()=>{P.x=OTR.x+40;P.z=OTR.z-40;camT.x=OTR.x;camT.z=OTR.z;zoomK=1.3}")
        await pg.wait_for_timeout(1500);await pg.screenshot(path='tools/out/p100_otter_gone.jpg',type='jpeg',quality=80)
    R['ALL']=all(v.get('ok') for v in R.values() if isinstance(v,dict))
    print(json.dumps(R,ensure_ascii=False,indent=1))
