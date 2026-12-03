'''101차 검사: 거북섬·갈매기섬·난파선 · 고래·보석·그물·스프링클러·배터리 · 총 부착물·강화원석·페인트·도색 작업대(고급 작업대 → 작업대) · 장식·가구 10종
python3 tools/gt.py tools/p101_check.py   (SHOTS=0이면 사진 없이)'''
import json,os
async def steps(pg):
    ev=pg.evaluate;R={};SH=os.environ.get('SHOTS','1')!='0'
    W="const W=ms=>new Promise(r=>setTimeout(r,ms));"
    await ev("()=>{DEV.on=false;S.coins=99999}")
    # ① 섬·장소
    R['isle']=await ev("""()=>{const r={};const C=[[487.8,894.2,'거북섬'],[475,124,'갈매기섬'],[874,776,'난파선']];
      r.isl=ISL.filter(I=>I.n==='거북섬'||I.n==='갈매기섬').map(I=>I.n);
      r.land={};r.deep={};for(const [cx,cz,n] of C){let L=0;for(let x=cx-55;x<=cx+55;x+=2)for(let z=cz-55;z<=cz+55;z+=2)if(hAt(x,z)>.35)L++;r.land[n]=L;r.deep[n]=typeof seaDeep==='function'?seaDeep(cx,cz):null}
      r.wreck=structs.filter(s=>s.t==='wr89').length;r.wreckNob=NOB.filter(n=>n.k==='wr89').length;r.wreckPlace=PLACES.filter(p=>p.k==='wreck').length;r.wreckPrf=typeof PRF!=='undefined'&&!!PRF.wr89;
      r.wreckDock=!!onDock(874,776);r.near=structs.filter(s=>dist(s.x,s.z,874,776)<40).map(s=>s.t);
      r.fishItems=['f_bass','f_squid','f_halibut'].filter(k=>ITEMS[k]);r.zoneP=!!FISH_ZONES.P||FISH_ZK.includes('P');r.fspP=FSP.filter(s=>s.zone==='P').length;
      r.fishList=FISH_LIST.length;r.fishOut=R101.fishOut.length;r.fsp=FSP.length;
      let bad=0;for(const s of FSP){if(!C.some(c=>dist(s.x,s.z,c[0],c[1])<100))continue;let ok=false;for(let rr=0;rr<=9.5&&!ok;rr+=.5){const n=rr?Math.max(12,Math.round(Math.PI*2*rr/.6)):1;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;if(hAt(s.x+Math.cos(a)*rr,s.z+Math.sin(a)*rr)>.35){ok=true;break}}}if(!ok){bad++;(r.noLand=r.noLand||[]).push([Math.round(s.x),Math.round(s.z),s.lb,s.zone])}}r.fspNoLand=bad;
      // 낚시는 남은 구역에서 그대로
      const zs={};for(const s of FSP)zs[s.zone]=(zs[s.zone]||0)+1;r.zones=zs;
      R101.ck=null;P.x=487.8;P.z=894.2;updPlayer(.016);r.moved=+dist(P.x,P.z,487.8,894.2).toFixed(1);r.landAfter=hAt(P.x,P.z)>.3;
      return r}""")
    o=R['isle'];o['ok']=not o['isl'] and all(v==0 for v in o['land'].values()) and all(o['deep'].values()) and o['wreck']==0 and o['wreckNob']==0 and o['wreckPlace']==0 and not o['wreckPrf'] and not o['wreckDock'] and not o['near'] and not o['fishItems'] and not o['zoneP'] and o['fspP']==0 and o['fishList']==15 and o['fspNoLand']==0 and o['moved']>60 and o['landAfter']
    # ② 고래·보석·그물·스프링클러·배터리 (허수아비 그대로)
    R['useless']=await ev("""async()=>{"""+W+"""const r={};await W(600);r.whale=typeof WH!=='undefined'&&!!WH.m;r.gems=Object.keys(ITEMS).filter(k=>/^gem_/.test(k)).length;r.gemP=GEM82.p;
      r.blds=['fnet','sprinkler','battery'].filter(k=>BUILDS[k]);r.kits=['kit_fnet','kit_sprinkler','kit_battery'].filter(k=>ITEMS[k]);
      r.dummy=!!BUILDS.dummy92&&!!ITEMS.kit_dummy92;
      // 광물 캐도 보석 없음
      let g=0;const oe=[...objs.entries()].find(([k,q])=>q.ore&&typeof k==='number'),o=oe&&oe[1];if(o){for(let i=0;i<200;i++){const was=o.re;o.re=0;target={k:'o',o,key:oe[0],x:o.x,z:o.z};inp.actEdge=true;try{interact()}catch(e){}o.re=0}g=Object.keys(S.inv).filter(k=>/^gem_/.test(k)&&S.inv[k]>0).length}r.gemGot=g;
      return r}""")
    u=R['useless'];u['ok']=not u['whale'] and u['gems']==0 and u['gemP']==0 and not u['blds'] and not u['kits'] and u['dummy'] and u['gemGot']==0
    # ③ 부착물·강화원석·페인트·도색 작업대·고급 작업대
    R['complex']=await ev("""async()=>{"""+W+"""const r={};const K=Object.keys(ITEMS);r.att=K.filter(k=>/^att_/.test(k));r.paint=K.filter(k=>/^paint_/.test(k)).length;r.pb=!!BUILDS.paintbench||!!ITEMS.kit_paintbench;
      r.bench2=!!BUILDS.bench2||!!ITEMS.kit_bench2;r.sp=r94SpecialIds().filter(k=>!ITEMS[k]&&k!=='ammo100');r.spAtt=r94SpecialIds().filter(k=>/^att_/.test(k)).length;
      r.norm=r94NormIds().filter(k=>!ITEMS[k]&&!/^ammo/.test(k));r.npcBad=Object.values(NPC94).flat().filter(e=>!ITEMS[e[0]]).length;
      r.vendBad=vendItems(0).filter(v=>!ITEMS[Array.isArray(v)?v[0]:v.id||v]).length;r.recBad=RECIPES.filter(q=>!ITEMS[q.id]||Object.keys(q.c).some(k=>!ITEMS[k])).length;
      // 작업대 창에 [🔧 부착물] 탭 없음
      openPanel('bench');await W(150);CG.adv=1;renderPanel();await W(100);r.attTab=!!document.querySelector('#ptabs [data-t96="att"]');CG.adv=0;closePanel();await W(100);
      // 예전 저장: 고급 작업대 → 작업대, 칠한 색·부착물 비움, 부착물·페인트·보석·키트 정리
      S.built.push({t:'bench2',x:1,z:1,r:0,in:1,hk:1});S.built.push({t:'sofa',x:2,z:2,r:0});S.built.push({t:'jukebox',x:3,z:3,r:0});S.built.push({t:'paintbench',x:4,z:4,r:0});
      S.inv.kit_bench2=2;S.inv.att_laser=1;S.inv.att_stone=1;S.inv.paint_red=3;S.inv.gem_ruby=1;S.inv.kit_jukebox=1;S.inv.kit_vase=1;S.inv.f_bass=2;S.att96={pistol:{st:1,a:['att_grip']}};S.pc96={'sofa@1,1':123};
      const kb=invN('kit_bench'),w0=invN('wood');const got=dropRemoved();
      r.b2=S.built.filter(b=>b.t==='bench2').length;r.b2bench=S.built.some(b=>b.t==='bench'&&b.x===1&&b.z===1);r.sofa=S.built.some(b=>b.t==='sofa'&&b.x===2);r.juke=S.built.some(b=>b.t==='jukebox');r.pbB=S.built.some(b=>b.t==='paintbench');
      r.kitBench=invN('kit_bench')-kb;r.purged=['kit_bench2','att_laser','att_stone','paint_red','gem_ruby','kit_jukebox','kit_vase','f_bass'].filter(k=>S.inv[k]).length;
      r.att96=JSON.stringify(S.att96);r.pc96=JSON.stringify(S.pc96);r.got=got;r.refund=!!got.refund;
      return r}""")
    c=R['complex'];c['ok']=not c['att'] and c['paint']==0 and not c['pb'] and not c['bench2'] and not c['sp'] and c['spAtt']==0 and not c['norm'] and c['npcBad']==0 and c['vendBad']==0 and c['recBad']==0 and not c['attTab'] and c['b2']==0 and c['b2bench'] and c['sofa'] and not c['juke'] and not c['pbB'] and c['kitBench']==2 and c['purged']==0 and c['att96']=='{}' and c['pc96']=='{}' and c['refund']
    # ④ 장식·가구 10종
    R['deco']=await ev("""async()=>{"""+W+"""const r={};const keep=['chair','sofa','table_round','table_wsq','crate_sq','rug_rect','rug_round','fireplace','lamp_floor','plant_big'];
      r.keepOk=keep.filter(k=>BUILDS[k]&&ITEMS['kit_'+k]).length;
      r.inok=Object.keys(BUILDS).filter(k=>BUILDS[k].inok&&!BUILDS[k].hide&&ITEMS['kit_'+k]&&!['bench','stash'].includes(k));
      const gone=['vase','seat_bench','oven_garden','stove','deco_bush','rug_oval','stool_wood','table_wround','chair_garden','snowman','xmas_tree','crate_rect','crate_stair','frame_map','frame_dog','jukebox','tv_crt','fountain','trunks','piano'];
      r.left=gone.filter(k=>BUILDS[k]||ITEMS['kit_'+k]);r.dcf=DCF.length;r.rugs=Object.keys(FRM.rugs);
      // 남은 10종 놓기(밖)
      let ok=0,why=[];const B=[400,420];for(let i=0;i<keep.length;i++){const k=keep[i];give('kit_'+k,1);setBuild(k);let done=false,last='';
        for(let j=0;j<160&&!done;j++){const a=j*2.39996,rr=3+j*.9,x=B[0]+Math.cos(a)*rr,z=B[1]+Math.sin(a)*rr;P.x=x;P.z=z+2.5;P.rot=Math.PI;BPIN.on=1;BPIN.x=x;BPIN.z=z;const g=ghostPos();last=g&&g.why;
          if(g&&g.ok){const n=structs.length;placeBuild();if(structs.length>n){ok++;done=true}}}
        if(!done)why.push(k+':'+last);setBuild(null);BPIN.on=0}
      r.placed=ok;r.why=why;
      // 설명·도움말에 없앤 것 이름 없음
      const re=/부착물|강화원석|페인트|도색|스프링클러|배터리|고기잡이 그물|보석|난파선|고래|거북섬|갈매기섬|[^벽]난로 옆/;r.badDesc=[];for(const [nm,T] of [['I',ITEMS],['B',BUILDS]])for(const k in T){const d=T[k]&&T[k].d;if(d&&re.test(d))r.badDesc.push(nm+':'+k+' '+d)}
      r.help=help99().filter(s=>re.test(s));
      return r}""")
    d=R['deco'];d['ok']=d['keepOk']==10 and not d['left'] and d['dcf']==0 and d['rugs']==['rug_rect','rug_round'] and d['placed']==10 and not d['badDesc'] and not d['help']
    if SH:
        await ev("()=>{P.x=487.8;P.z=860;camT.x=487.8;camT.z=894;zoomK=1.3}")
        await pg.wait_for_timeout(1500);await pg.screenshot(path='tools/out/p101_turtle_gone.jpg',type='jpeg',quality=80)
    R['ALL']=all(v.get('ok') for v in R.values() if isinstance(v,dict))
    print(json.dumps(R,ensure_ascii=False,indent=1))
