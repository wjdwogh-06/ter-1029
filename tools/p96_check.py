# 96차 검사: python3 tools/gt.py tools/p96_check.py   (SHOTS=0이면 사진 없이)
import os,json
SHOTS=os.environ.get('SHOTS','1')!='0'
async def steps(pg):
    R={}
    ev=lambda s:pg.evaluate(s)
    async def shot(n):
        if SHOTS: await pg.screenshot(path=f'tools/out/{n}.jpg',type='jpeg',quality=80)
    R['defs']=await ev("""()=>({charm:!!ITEMS.charm,stone:!!ITEMS.att_stone,mush:!!ITEMS.kit_mushbed,plants:PLANTS.map(p=>p.id),gone:['strawberry','chili','avocado','grape'].filter(k=>ITEMS[k]||ITEMS['seed_'+k]||BUILDS['crop_'+k]).length,
      sites:PLANT_SITES.length,grCrop:Object.keys(ITEMS).filter(k=>/^(gr_|ss_)/.test(k)&&!/^ss_f_/.test(k)&&!/^gr_meat|ss_meat/.test(k)),rec:RECIPES.filter(r=>!ITEMS[r.id]||Object.keys(r.c).some(k=>!ITEMS[k])).length,
      gen:PW82.gen,hunt:HUNT96().includes('m86_crab'),thin:THIN79.tree,icons:['att_stone','kit_mushbed'].every(k=>!!ICON[k])})""")
    R['vend']=await ev("""()=>{let bad=0,n=0;for(let h=0;h<300;h++)for(const pi of[0,1,2,3,4,5,6,8,9,11]){for(const id of vendItems(pi,h*VEND.per+5))if(fp96(id))bad++;n++}
      let bb=0;for(const k of['fish','plant','hunt'])for(const id of blue94Items(k))if(fp96(id))bb++;return{bad,n,bb}}""")
    # ① 터치로 자판기
    R['tap']=await ev("""async()=>{const v=structs.find(s=>s.t==='vend');P.x=v.x;P.z=v.z+(sdef(v).bz||.5)+.75;P.rot=Math.PI;await new Promise(r=>setTimeout(r,600));
      const tg=findTarget();const p=scr(v.x,groundY(v.x,v.z)+.9,v.z);return{tg:tg&&tg.lab,px:p[0],py:p[1]}}""")
    await pg.touchscreen.tap(R['tap']['px'],R['tap']['py']);await pg.wait_for_timeout(500)
    R['tap']['panel']=await ev("()=>panel");await shot('p96_tapvend')
    await ev("()=>closePanel()")
    R['tapFar']=await ev("""async()=>{P.x+=6;await new Promise(r=>setTimeout(r,400));return 0}""")
    await pg.touchscreen.tap(R['tap']['px'],R['tap']['py']-40);await pg.wait_for_timeout(400)
    R['tapFar']=await ev("()=>panel")
    # 배
    R['boat']=await ev("""async()=>{const f=FSP.find(q=>q.zone==='B');let s=null;for(let a=0;a<40&&!s;a++){const x=f.x+Math.cos(a)*3,z=f.z+Math.sin(a)*3;if(waterDepth(x,z)>.8){s=addStruct({t:'mboat',x,z,r:0,own:1})}}
      if(!s)return'no water';P.x=s.x;P.z=s.z+2.6;give('fuel',2);BOAT96.s=s;openPanel('boat96');await new Promise(r=>setTimeout(r,200));const h=$('pbody').innerHTML;
      const b=$('pbody').querySelector('[data-a=b96f]');b.click();await new Promise(r=>setTimeout(r,100));const f1=s.fuel;const hasRide=!!$('pbody').querySelector('[data-a=b96r]');closePanel();removeStruct(s);return{ride:hasRide,fill:h.includes('기름 넣기'),fuel:f1}}""")
    # ③ 건설: 화면 톡 = 미리보기만, 망치 = 설치
    R['build']=await ev("""async()=>{DEV.on=true;P.x=VIL.x+30;P.z=VIL.z+30;let L=0;for(let i=0;i<30&&L<1;i++){P.x+=3;if(!nobAt(P.x,P.z,3)&&hAt(P.x,P.z)>.9)L=1}
      setBuild('chair');await new Promise(r=>setTimeout(r,1800));const n0=structs.length;let q=null;for(let a=0;a<24&&!q;a++){const x=P.x+Math.cos(a)*2.5,z=P.z+Math.sin(a)*2.5;BPIN.on=1;BPIN.x=x;BPIN.z=z;if(ghostPos().ok)q=[x,z]}BPIN.on=0;q=q||[P.x+2,P.z+2];const p=scr(q[0],groundY(q[0],q[1]),q[1]);return{n0,px:p[0],py:p[1],rot:[...Array(9)].map(()=>{const a=Math.round(placementAngle()*180/Math.PI);rotNext();return a})}}""")
    await pg.touchscreen.tap(R['build']['px'],R['build']['py']);await pg.wait_for_timeout(400)
    R['build']['afterTap']=await ev("()=>({g:(g=>[g.ok,g.why])(ghostPos()),n:structs.length,pin:BPIN.on,bar:$('bbar').innerHTML.includes('⟳'),grid:!!$('bbar').querySelector('[data-b=grid95]')})")
    await shot('p96_build')
    rj=await ev("()=>{const r=$('rjoy').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}")
    await pg.touchscreen.tap(rj[0],rj[1]);await pg.wait_for_timeout(400)
    R['build']['afterHammer']=await ev("()=>structs.length")
    R['tentRot']=await ev("()=>{setBuild(null);setBuild('ptent');const a=[];for(let i=0;i<6;i++){a.push(Math.round(placementAngle()*180/Math.PI));rotNext()}setBuild(null);return a}")
    # 딱 붙이기: 상자 둘
    R['snap']=await ev("""()=>{const s1=addStruct({t:'crate_sq',x:P.x+3,z:P.z+3,r:0,own:1});setBuild('crate_sq');BPIN.on=1;BPIN.x=s1.x+BUILDS.crate_sq.bx*2+.6;BPIN.z=s1.z+.1;const g=ghostPos();setBuild(null);return{gap:+(g.x-s1.x).toFixed(2),need:BUILDS.crate_sq.bx*2,ok:g.ok}}""")
    # ④ 부착물
    R['att']=await ev("""()=>{for(const k of['pistol','att_laser','att_grip','att_supp','att_stone'])give(k,k==='pistol'?1:2);give('ammoS',50);G96.g='pistol';G96.a='att_laser';att96Act('a96a');
      const one=att96Why('pistol','att_grip');G96.a='att_stone';att96Act('a96a');G96.a='att_grip';att96Act('a96a');G96.a='att_supp';att96Act('a96a');const o=JSON.parse(JSON.stringify(S.att96.pistol));
      G96.g='pistol';att96Act('a96d','att_grip');const after=S.att96.pistol.a.slice();
      S.quick[S.sel]='pistol';P.cd=0;const w=WEAP.pistol;const cd0=w.cd;enemies.forEach(e=>e.dead=1);attack();const cd=P.cd;
      inp.aiming=true;att96Laser();const lz=LZ96&&LZ96.visible;inp.aiming=false;att96Laser();return{one,o,after,cd:+cd.toFixed(3),want:+(cd0*.8).toFixed(3),lz,off:LZ96&&LZ96.visible}}""")
    await ev("()=>{setBuild(null);G96.g='pistol';CG.adv=1;openPanel('att96')}");await pg.wait_for_timeout(300);await shot('p96_att')
    R['attPanel']=await ev("()=>({tabs:$('ptabs').innerText,has:$('pbody').innerHTML.includes('붙이기')})");await ev("()=>closePanel()")
    # ⑥ 도색
    R['paint']=await ev("""async()=>{const s=addStruct({t:'chair',x:P.x+1.5,z:P.z,r:0,own:1});give('paint_blue',2);openPanel('paint96');await new Promise(r=>setTimeout(r,200));
      const L=pt96List(),i=L.indexOf(s);const m=pt96Meshes(s)[0],c0=Array.from(m.geometry.attributes.color.array.slice(0,30));pt96Act('p96c',i,'paint_blue');const m2=pt96Meshes(s)[0];
      const c1=m2.geometry.attributes.color.array;let bl=0;for(let j=0;j<c1.length;j+=3)if(c1[j+2]>c1[j]+.15)bl++;const k=pt96Key(s),saved=S.pc96[k];const shared=m2.geometry===GEO[sdef(s).g];
      return{i,saved,blue:bl,shared,paint:invN('paint_blue')}}""")
    await shot('p96_paint');await ev("()=>closePanel()")
    # ⑦ 체력 표시·회복
    R['hp']=await ev("""async()=>{const s=addStruct({t:'sign',x:P.x-1.5,z:P.z,r:0,own:0});R95.shooting=1;r95HitStruct(s,60,s.x,s.z);R95.shooting=0;const h1=s.hp,t=!!s.hpT96;
      s.hit96=Date.now()-61000;await new Promise(r=>setTimeout(r,2200));const h2=s.hp;s.hit96=Date.now();const h3=s.hp;await new Promise(r=>setTimeout(r,1200));return{h1,t,h2:+h2.toFixed(1),still:+(s.hp-h3).toFixed(2)}}""")
    # ⑧ 전력
    R['pw']=await ev("""()=>{const h=addStruct({t:'phouse',x:P.x+20,z:P.z+20,r:0,own:1});h.el=1;const g=addStruct({t:'gen',x:h.x+4,z:h.z+3,r:0,own:1});g.fe=Date.now()+3600e3;const l=addStruct({t:'lamp',x:h.x-4,z:h.z+3,r:0,own:1});
      pw82Solve();const I=pw96Info(h);return{total:I.total,gens:I.gens.length,users:I.users.length,sup:h.pwS&&h.pwS.sup,lampOn:l.pw}}""")
    # ⑨ 제련기
    R['smelt']=await ev("""()=>{const s=addStruct({t:'smelter',x:P.x+3,z:P.z-3,r:0,own:1});SM95.cur=s;give('coal',3);give('ore_iron',5);give('ore_gold',1);const st=sm95St(s);
      sm96Act('s96b','coal','all');sm96Act('s96a','ore_iron','all');const mix=invN('ore_gold');sm96Act('s96a','ore_gold','1');const blocked=invN('ore_gold')===mix;
      const a={in:st.in&&st.in.n,fs:st.fs&&st.fs.n,fu:st.fu,t0:!!st.t0};st.t0-=5*SM95.T+1000;sm95Run(st,Date.now());return{a,blocked,out:st.out.bar_iron,left:st.in,fs:st.fs&&st.fs.n,fu:st.fu}}""")
    await ev("()=>{openPanel('smelt95')}");await pg.wait_for_timeout(300);await shot('p96_smelt');await ev("()=>closePanel()")
    # ⑩ 미끼
    R['bait']=await ev("""()=>{give('bait_shrimp',1);give('bait_worm',1);S.quick[S.sel]='rod';let a=0,b=0;for(let i=0;i<2000;i++)a+=rodBite();bagTap('bait_shrimp');for(let i=0;i<2000;i++)b+=rodBite();
      const sp=FSP.find(q=>q.zone==='A');let l0=0,l1=0;for(let i=0;i<20000;i++)if(pickFish(sp).g>=2)l0++;bagTap('bait_worm');for(let i=0;i<20000;i++)if(pickFish(sp).g>=2)l1++;
      return{k:+(b/a).toFixed(2),epic:[l0,l1],r:+(l1/l0).toFixed(2),buffs:S.buffs.map(x=>x.k)}}""")
    # ⑪ 보따리 · 나무 · 보급
    R['bundle']=await ev("()=>{addDrop(P.x+1,P.z+1,{wood:1});return drops[drops.length-1].m.geometry===GEO.r96_bundle}")
    R['tree']=await ev("""()=>{let o=null;objs.forEach(q=>{if(!o&&q.t<3&&!q.re&&dist(q.x,q.z,P.x,P.z)<120)o=q});if(!o)return'none';give('axe',1);S.quick[S.sel]='axe';const out=[];
      for(let i=0;i<6;i++){P.x=o.x;P.z=o.z+1.2;o.hp=.5;o.re=0;P.cd=0;target={k:'o',o,x:o.x,z:o.z,key:[...objs.entries()].find(e=>e[1]===o)[0]};const w0=invN('wood');interact();out.push(invN('wood')-w0)}return out}""")
    R['supply']=await ev("""async()=>{const s=structs.find(q=>q.li&&/^s\\d+_\\d+$/.test(q.li)&&!S.looted[q.li]);P.x=s.x;P.z=s.z+1.4;boxOpen(s);const op=panel;S.lootT[s.li]=Date.now()-61000;
      await new Promise(r=>setTimeout(r,1600));const gone=!!s.gone96,pan=panel,lab=sLabel(s);delete S.looted[s.li];await new Promise(r=>setTimeout(r,900));
      const back=!s.gone96&&s.m.visible;const s2=structs.find(q=>q.li&&/^s\\d+_\\d+$/.test(q.li)&&!S.looted[q.li]&&q!==s);P.x=s2.x;P.z=s2.z+1.4;boxOpen(s2);
      if(panel==='box')$('pbody').querySelector('[data-a=boxall]')&&$('pbody').querySelector('[data-a=boxall]').click();closePanel();await new Promise(r=>setTimeout(r,1600));
      return{op,gone,pan,lab,back,emptyGone:!!s2.gone96||!(S.box[s2.li]&&boxLeft(S.box[s2.li]))&&s2.gone96}}""")
    # ⑫ 텃밭
    R['garden']=await ev("""()=>{P.x=VIL.x+60;P.z=VIL.z+40;for(let i=0;i<40;i++){if(!nobAt(P.x,P.z,6)&&hAt(P.x,P.z)>.9&&!blocked(P.x+2,P.z+2))break;P.x+=4}
      const g=addStruct({t:'garden',x:P.x+3,z:P.z,r:0,own:1});give('seed_potato',3);setBuild('crop_potato');BPIN.on=1;BPIN.x=g.x+.9;BPIN.z=g.z-1.1;const p=ghostPos();placeBuild();
      const c=structs[structs.length-1];setBuild(null);return{ok:p.ok,why:p.why,yo:p.yo,cx:+(c.x-g.x).toFixed(2),cz:+(c.z-g.z).toFixed(2),k:cropK96(c),t:c.t}}""")
    await shot('p96_garden')
    # ⑬ 분지 테두리에서 들어가기
    R['crater']=await ev("""()=>{const X=SPSUP.x,Z=SPSUP.z;const iw=structs.filter(s=>s.t==='iblk'&&Math.hypot(s.x-X,s.z-Z)<24);let inner=0;for(const s of iw)if(Math.abs(spIn(s.x,s.z))<.5)inner++;return{iblk:iw.length,inner}}""")
    # 창 맞추기
    R['layout']=await ev("""async()=>{const o=[];for(const k of['bench','bag','paint96','smelt95','vend']){openPanel(k);await new Promise(r=>setTimeout(r,120));const r=$('panel').getBoundingClientRect(),c=$('pclose').getBoundingClientRect();o.push([k,Math.round(r.top),Math.round(r.bottom),innerHeight,c.top>=0&&c.bottom<=innerHeight]);closePanel()}return o}""")
    print(json.dumps(R,ensure_ascii=False,indent=0))
    ok={'defs':not R['defs']['charm'] and R['defs']['stone'] and R['defs']['gone']==0 and R['defs']['sites']==0 and R['defs']['rec']==0 and R['defs']['gen']==40 and not R['defs']['hunt'] and R['defs']['icons'],
        'vend':R['vend']['bad']==0 and R['vend']['bb']==0,'tap':R['tap']['panel']=='vend','tapFar':R['tapFar'] is None,
        'boat':isinstance(R['boat'],dict) and R['boat']['ride'] and R['boat']['fuel']>=599,
        'build':R['build']['afterTap']['n']==R['build']['n0'] and R['build']['afterTap']['pin'] and R['build']['afterHammer']==R['build']['n0']+1 and not R['build']['afterTap']['grid'],
        'rot':R['build']['rot'][:8]==[0,45,90,135,180,-135,-90,-45],'tentRot':set(R['tentRot'])<= {-45,0,45},
        'snap':abs(R['snap']['gap']-R['snap']['need'])<.05,
        'att':R['att']['one']!='' and R['att']['o']['st']==1 and len(R['att']['o']['a'])==3 and 'att_grip' not in R['att']['after'] and R['att']['cd']==R['att']['want'] and R['att']['lz'] and not R['att']['off'],
        'paint':R['paint']['blue']>10 and not R['paint']['shared'] and R['paint']['paint']==1,
        'hp':R['hp']['h1']==240 and R['hp']['t'] and R['hp']['h2']>241 and R['hp']['still']==0,
        'pw':R['pw']['total']==40 and R['pw']['lampOn']==1,
        'smelt':R['smelt']['blocked'] and R['smelt']['out']==10 and R['smelt']['left'] is None,
        'bait':R['bait']['k']<.85 and R['bait']['r']>1.3,'bundle':R['bundle'],'tree':isinstance(R['tree'],list) and all(4<=v<=8 for v in R['tree']),
        'supply':R['supply']['gone'] and R['supply']['pan']!='box' and R['supply']['back'],
        'garden':R['garden']['ok'] and R['garden']['k']==1.2 and abs(R['garden']['cx']-1)<.01,
        'crater':R['crater']['inner']==0,'layout':all(x[4] for x in R['layout'])}
    print('OK',ok);print('ALL',all(ok.values()))
