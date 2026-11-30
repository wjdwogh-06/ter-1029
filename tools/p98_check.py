'''98차 검사: 항구 물에도 배 띄우기 · 등대 원은 그대로 · 일반 자판기에 텐트 · 97차 문 쪽 판정을 진짜 터치로 다시 확인
python3 tools/gt.py tools/p98_check.py   (SHOTS=0이면 사진 없이)'''
import json,os
async def steps(pg):
    ev=pg.evaluate;R={};SH=os.environ.get('SHOTS','1')!='0'
    async def shot(n):
        if SH: await pg.screenshot(path=f'tools/out/{n}.jpg',type='jpeg',quality=80)
    W="const W=ms=>new Promise(r=>setTimeout(r,ms));"
    await ev("()=>{DEV.on=false}")
    # ① 항구마다 부두·바닷가에서 배 띄우기(설치 금지 원 안)
    R['harbor']=await ev("""()=>{const out=[];for(const k of Object.keys(S.inv))if(ITEMS[k]&&ITEMS[k].ty==='kit')delete S.inv[k];give('kit_kayak',3);give('kit_mboat',3);
      for(const n of NOB.filter(q=>q.k==='port')){let res={n:n.n,stand:0,kayak:0,mboat:0,inCircle:0,hitFerry:0};
        // 원 안에서 물 쪽을 보는 마른 땅·부두 자리 찾기
        for(let a=0;a<64&&!res.stand;a++)for(let r=4;r<n.r-2&&!res.stand;r+=1.5){const an=a/64*6.283,x=n.x+Math.sin(an)*r,z=n.z+Math.cos(an)*r;if(walk(x,z,.42,P)!==null)continue;if(!(onDock(x,z)||hAt(x,z)>.5))continue;
          let dir=null;for(let k=0;k<16;k++){const b=k/16*6.283;if(hAt(x+Math.sin(b)*6,z+Math.cos(b)*6)<-.6&&!onDock(x+Math.sin(b)*6,z+Math.cos(b)*6)){dir=b;break}}if(dir===null)continue;res.stand=1;P.x=x;P.z=z;P.rot=dir}
        if(!res.stand){out.push(res);continue}
        for(const t of['kayak','mboat']){setBuild(t);BPIN.on=0;W97.key='';const g=ghostPos();if(g.ok){res[t]=1;if(dist(g.x,g.z,n.x,n.z)<n.r)res.inCircle++;
            const s=structs.find(q=>(q.t==='fboat'||sdef(q).g==='fboat')&&dist(q.x,q.z,g.x,g.z)<6);if(s)res.hitFerry=+dist(s.x,s.z,g.x,g.z).toFixed(1)}else res[t+'Why']=g.why;setBuild(null)}
        out.push(res)}
      return out}""")
    # 진짜로 놓기: 센터 항구에서
    R['harborPlace']=await ev("""async()=>{"""+W+"""const n=NOB.find(q=>q.k==='port');const r=R98pick(n);if(!r)return'nospot';P.x=r[0];P.z=r[1];P.rot=r[2];setBuild('kayak');BPIN.on=0;W97.key='';const g=ghostPos();if(!g.ok){setBuild(null);return g.why}
      const ns=structs.length;placeBuild();const s=structs.find(q=>q.t==='kayak'&&q.own);setBuild(null);await W(300);return{placed:structs.length>ns,inCircle:s?dist(s.x,s.z,n.x,n.z)<n.r:false,dock:s?!!onDock(s.x,s.z):null,deep:s?+waterDepth(s.x,s.z).toFixed(2):null}}""".replace('R98pick(n)',"""(()=>{for(let a=0;a<64;a++)for(let r=4;r<n.r-2;r+=1.5){const an=a/64*6.283,x=n.x+Math.sin(an)*r,z=n.z+Math.cos(an)*r;if(walk(x,z,.42,P)!==null||!(onDock(x,z)||hAt(x,z)>.5))continue;for(let k=0;k<16;k++){const b=k/16*6.283;if(hAt(x+Math.sin(b)*6,z+Math.cos(b)*6)<-.6&&!onDock(x+Math.sin(b)*6,z+Math.cos(b)*6))return[x,z,b]}}return null})()"""))
    await shot('p98_harbor_boat')
    # 배를 들고 있으면 빨간 원 숨김, 다른 것을 들면 보임
    R['nobVis']=await ev("""async()=>{"""+W+"""setBuild('kayak');await W(150);const a=nobG?nobG.visible:null;setBuild(null);setBuild('chair');await W(150);const b=nobG?nobG.visible:null;setBuild(null);return{boat:a,chair:b}}""")
    # ② 등대 원 안은 그대로 막힘
    R['lighthouse']=await ev("""()=>{const n=NOB.find(q=>q.k==='lh');if(!n)return'none';let res=null;for(let a=0;a<48&&!res;a++){const an=a/48*6.283;for(let r=6;r<n.r-4;r+=1){const x=n.x+Math.sin(an)*r,z=n.z+Math.cos(an)*r;if(hAt(x,z)>.5&&walk(x,z,.42,P)===null){P.x=x;P.z=z;P.rot=an;res=1;break}}}
      if(!res)return'nostand';setBuild('kayak');BPIN.on=1;BPIN.x=P.x+Math.sin(P.rot)*5;BPIN.z=P.z+Math.cos(P.rot)*5;W97.key='';const g=ghostPos();BPIN.on=0;setBuild(null);return{ok:g.ok,why:g.why,inCircle:dist(g.x,g.z,n.x,n.z)<n.r}}""")
    # ③ 일반 자판기에 텐트 → 사기
    R['vendTent']=await ev("""async()=>{"""+W+"""delete S.inv.kit_tent;S.coins=5000;const v=structs.find(s=>s.t==='pvend'&&!s.in);const d=sdef(v),c=Math.cos(v.r||0),sn=Math.sin(v.r||0);P.x=v.x+(d.bz+.6)*sn;P.z=v.z+(d.bz+.6)*c;P.rot=Math.atan2(v.x-P.x,v.z-P.z);await W(300);
      const tg=findTarget();const lab=tg&&tg.s===v?tg.lab:null;target=tg;inp.actEdge=true;interact();inp.actEdge=false;await W(300);const pnl=panel;const html=$('pbody').innerHTML;
      const c0=S.coins;const b=document.querySelector('[data-a=pv79buy][data-k=kit_tent]');if(b)b.click();await W(200);const r={lab,panel:pnl,listed:html.includes('텐트'),first:pv79List()[0]&&pv79List()[0].k,got:invN('kit_tent'),paid:c0-S.coins,price:ITEMS.kit_tent.p,red:PV84.items.r[0][0]};closePanel();return r}""")
    # ④ 문 쪽 판정을 진짜 터치로: 텐트 뒤에서 텐트를 톡 → 들어가지 않고 안내, 앞에서 오른쪽 조이스틱 톡 → 들어감
    base=await ev("""async()=>{"""+W+"""for(const k of Object.keys(S.inv))if(ITEMS[k]&&ITEMS[k].ty==='kit')delete S.inv[k];
      let b=null;for(let i=0;i<6000&&!b;i++){const x=120+Math.random()*760,z=120+Math.random()*760;if(hAt(x,z)<.95||nobAt(x,z,16)||walk(x,z,.42,P)!==null)continue;let ok=1;for(let a=0;a<16;a++){if(hAt(x+Math.cos(a)*9,z+Math.sin(a)*9)<.95){ok=0;break}}if(ok&&!structs.some(s=>dist(s.x,s.z,x,z)<14))b=[x,z]}
      for(const s of structs.slice())if(s.t==='ptent'&&s.own)removeStruct(s);const t=addStruct({t:'ptent',x:b[0],z:b[1],r:0,own:1,at:Date.now()});const d=sdef(t);
      P.x=t.x;P.z=t.z-d.bz-.55;P.rot=0;camT.x=P.x;camT.z=P.z;await W(1800);const p=scr(t.x,groundY(t.x,t.z)+1.2,t.z);return{x:t.x,z:t.z,px:p[0],py:p[1],tg:(findTarget()||{}).lab||null,hint:R97.hint===t}}""")
    await shot('p98_tent_back')
    await pg.touchscreen.tap(base['px'],base['py']);await pg.wait_for_timeout(700)
    base['afterTapBack']=await ev("()=>({int:INT.on,panel,busy})")
    side=await ev("""async()=>{"""+W+"""const t=structs.find(s=>s.t==='ptent'&&s.own);const d=sdef(t);P.x=t.x+d.bx+.5;P.z=t.z;P.rot=-Math.PI/2;await W(400);return{tg:(findTarget()||{}).lab||null,hint:R97.hint===t}}""")
    base['side']=side
    front=await ev("""async()=>{"""+W+"""const t=structs.find(s=>s.t==='ptent'&&s.own);const d=sdef(t);P.x=t.x;P.z=t.z+d.bz+.55;P.rot=Math.PI;await W(400);return{tg:(findTarget()||{}).lab||null}}""")
    base['front']=front
    await shot('p98_tent_front')
    rj=await ev("()=>{const r=$('rjoy').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}")
    await pg.touchscreen.tap(rj[0],rj[1]);await pg.wait_for_timeout(2600)
    base['afterJoyFront']=await ev("()=>({int:INT.on,kind:INT.kind})")
    # 텐트 안: 가구 키트를 가방에서 진짜 터치로 고르고 → 화면 톡 → 망치 톡
    if base['afterJoyFront']['int']:
        pos=await ev("""async()=>{"""+W+"""give('kit_armchair',1);openPanel('bag');await W(400);const el=document.querySelector('#pbody [data-k="kit_armchair"]');const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}""")
        await pg.touchscreen.tap(pos[0],pos[1]);await pg.wait_for_timeout(600)
        base['sofaMode']=await ev("()=>({bmode,panel})")
        spot=await ev("""()=>{const x=INT.x-1.5,z=INT.z-INT.hd+1.4;const p=scr(x,INT.y,z);return[p[0],p[1]]}""")
        await pg.touchscreen.tap(spot[0],spot[1]);await pg.wait_for_timeout(400)
        base['sofaGhost']=await ev("()=>(g=>[g.ok,g.why])(ghostPos())")
        await pg.touchscreen.tap(rj[0],rj[1]);await pg.wait_for_timeout(500)
        base['sofaPlaced']=await ev("()=>structs.some(s=>s.t==='armchair'&&s.in&&s.hk===curHK())")
        await shot('p98_tent_sofa')
        await ev("()=>{setBuild(null);intOut()}");await pg.wait_for_timeout(400)
    R['tentTouch']=base
    # ⑤ 집·2층 집·산장·동굴·자판기 정면/뒤 라벨
    R['labels']=await ev("""async()=>{"""+W+"""const o={};const at=(s,lx,lz)=>{const c=Math.cos(s.r||0),sn=Math.sin(s.r||0);P.x=s.x+lx*c+lz*sn;P.z=s.z-lx*sn+lz*c;P.rot=Math.atan2(s.x-P.x,s.z-P.z);const t=findTarget();return t&&t.s===s?t.lab:null};
      const t=structs.find(s=>s.t==='ptent'&&s.own);for(const ty of['phouse','phouse2']){const h=addStruct({t:ty,x:t.x+(ty==='phouse'?24:-24),z:t.z,r:0,own:1});await W(50);const d=sdef(h);o[ty]={front:at(h,0,d.bz+.5),back:at(h,0,-d.bz-.5),side:at(h,d.bx+.5,0)};removeStruct(h)}
      for(const ty of['lodge79','cave','vend','recycle','fbuy','pvend']){const s=structs.find(q=>q.t===ty&&!q.in);if(!s){o[ty]='none';continue}const d=sdef(s);o[ty]={front:at(s,0,d.bz+.55),back:at(s,0,-d.bz-.55)}}
      removeStruct(t);return o}""")
    # 판정
    H=R['harbor'];tt=R['tentTouch'];L=R['labels'];V=R['vendTent'];hp=R['harborPlace']
    R['ALL']={'harbor':all(h['stand'] and h['kayak'] and h['mboat'] for h in H) and sum(h['inCircle'] for h in H)>=len(H),
      'harborPlace':isinstance(hp,dict) and hp['placed'] and hp['inCircle'] and not hp['dock'],
      'nobVis':R['nobVis']['boat'] is False and R['nobVis']['chair'] is True,
      'lighthouse':isinstance(R['lighthouse'],dict) and not R['lighthouse']['ok'] and '등대' in R['lighthouse']['why'],
      'vendTent':V['lab'] is not None and V['panel']=='pvend' and V['first']=='kit_tent' and V['got']==1 and V['paid']==V['price'] and V['red']=='kit_tent',
      'tentBack':tt['tg'] is None and tt['hint'] and not tt['afterTapBack']['int'],'tentSide':tt['side']['tg'] is None and tt['side']['hint'],
      'tentFront':tt['front']['tg']=='들어가기' and tt['afterJoyFront']['int'],
      'sofa':tt.get('sofaMode',{}).get('bmode')=='armchair' and tt.get('sofaPlaced',False),
      'houses':all(L[k]['front']=='들어가기' and L[k]['back'] is None and L[k]['side'] is None for k in ['phouse','phouse2']),
      'world':all(isinstance(L[k],dict) and L[k]['front'] and L[k]['back'] is None for k in ['lodge79','cave','vend','recycle','fbuy','pvend'])}
    print(json.dumps(R,ensure_ascii=False,indent=0));print('ALL',all(R['ALL'].values()))
