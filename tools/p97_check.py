'''97차 검사: 문 쪽에서만 상호작용 · 울타리 문짝 · 배 띄울 자리 찾기 · 텐트 안 가구 키트 · 모든 키트 설치
python3 tools/gt.py tools/p97_check.py   (SHOTS=0이면 사진 없이)'''
import json,os
async def steps(pg):
    ev=pg.evaluate;R={};SH=os.environ.get('SHOTS','1')!='0'
    async def shot(n):
        if SH: await pg.screenshot(path=f'tools/out/{n}.jpg',type='jpeg',quality=80)
    await ev("()=>{DEV.on=false}")
    # ① 텐트 문 쪽
    R['tent']=await ev("""async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));
      let base=null;for(let i=0;i<6000&&!base;i++){const x=120+Math.random()*760,z=120+Math.random()*760;if(hAt(x,z)<.95||nobAt(x,z,16)||walk(x,z,.42,P)!==null)continue;let ok=1;for(let a=0;a<16;a++){if(hAt(x+Math.cos(a)*9,z+Math.sin(a)*9)<.95){ok=0;break}}
        if(ok&&!structs.some(s=>dist(s.x,s.z,x,z)<14))base=[x,z]}
      for(const k of[0,1]){}
      const out={};
      for(const rk of[0,1,-1]){const r=rk*Math.PI/4;const s=addStruct({t:'ptent',x:base[0]+rk*20,z:base[1],r,own:1});await W(50);
        const at=(lx,lz)=>{const c=Math.cos(r),sn=Math.sin(r);P.x=s.x+lx*c+lz*sn;P.z=s.z-lx*sn+lz*c;P.rot=Math.atan2(s.x-P.x,s.z-P.z);const t=findTarget();return t&&t.s===s?t.lab:null};
        const d=sdef(s);out[rk]={front:at(0,d.bz+.5),frontEdge:at(1.0,d.bz+.5),side:at(d.bx+.5,0),sideFront:at(d.bx+.45,d.bz-.6),back:at(0,-d.bz-.5),wide:at(1.7,d.bz+.5)};
        at(0,-d.bz-.5);target=null;R97.hintT=0;updPlayer(0.016);out[rk].hint=R97.hint===s;removeStruct(s)}
      return out}""")
    t=R['tent'];R['tentOK']=all(t[k]['front']=='들어가기' and t[k]['frontEdge']=='들어가기' and t[k]['side'] is None and t[k]['back'] is None and t[k]['wide'] is None and t[k]['hint'] for k in t)
    # ② 세계의 문·자판기·문: 앞에서 됨·뒤/옆에서 안 됨, 모두 닿는 자리가 있음
    R['world']=await ev("""()=>{const kinds={};const bad=[];let n=0;
      for(const s of structs){const k=side97Kind(s);if(!k||s.in)continue;R97.raw=1;let lab=null;try{lab=sLabel(s)}finally{R97.raw=0}if(!lab)continue;n++;kinds[s.t]=(kinds[s.t]||0)+1;
        const d=sdef(s),c=Math.cos(s.r||0),sn=Math.sin(s.r||0);let reach=0,wrong=0;
        for(let lx=-d.bx-1.5;lx<=d.bx+1.5&&!reach;lx+=.15)for(let lz=-d.bz-1.4;lz<=d.bz+1.4;lz+=.15){const x=s.x+lx*c+lz*sn,z=s.z-lx*sn+lz*c;if(sGap(x,z,s)>TREACH||walk(x,z,.42,P)!==null||waterDepth(x,z)>DEEP-.05)continue;if(side97Ok(s,x,z)){reach=1;break}}
        if(!reach)bad.push([s.t,Math.round(s.x),Math.round(s.z)])}
      return{n,kinds,bad}}""")
    R['vend']=await ev("""()=>{const v=structs.find(s=>s.t==='vend'&&!s.in);const d=sdef(v),c=Math.cos(v.r||0),sn=Math.sin(v.r||0);
      const at=(lx,lz)=>{P.x=v.x+lx*c+lz*sn;P.z=v.z-lx*sn+lz*c;P.rot=Math.atan2(v.x-P.x,v.z-P.z);const t=findTarget();return t&&t.s===v?t.lab:null};
      return{front:at(0,d.bz+.6),back:at(0,-d.bz-.6),side:at(d.bx+.6,0)}}""")
    R['gates']=await ev("""()=>{const o={};for(const tt of['cgate','pgate']){const g=structs.find(s=>s.t===tt);if(!g){o[tt]='none';continue}g.open=0;const d=sdef(g),c=Math.cos(g.r||0),sn=Math.sin(g.r||0);
      const at=(lx,lz)=>{P.x=g.x+lx*c+lz*sn;P.z=g.z-lx*sn+lz*c;P.rot=Math.atan2(g.x-P.x,g.z-P.z);const t=findTarget();return t&&t.s===g?t.lab:null};
      o[tt]={front:at(0,.75),back:at(0,-.75),end:at(d.bx+.55,0)}}return o}""")
    R['gate']=await ev("""async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));let base=null;for(let i=0;i<6000&&!base;i++){const x=120+Math.random()*760,z=120+Math.random()*760;if(hAt(x,z)<.95||nobAt(x,z,10)||structs.some(s=>dist(s.x,s.z,x,z)<10))continue;base=[x,z]}
      const g=addStruct({t:'gate_wood',x:base[0],z:base[1],r:0,own:1});const f=addStruct({t:'fence',x:base[0]+2,z:base[1],r:0,own:1});await W(100);const door=g.lk&&g.lk.parts.door;if(!door)return'nodoor';
      P.x=base[0]+2.2;P.z=base[1]+1.0;for(let i=0;i<40;i++)lkGates(.05);const along=+door.rotation.y.toFixed(2);
      P.x=base[0]+.2;P.z=base[1]+1.4;for(let i=0;i<40;i++)lkGates(.05);const front=+door.rotation.y.toFixed(2);
      P.x=base[0];P.z=base[1]-1.4;for(let i=0;i<40;i++)lkGates(.05);const back=+door.rotation.y.toFixed(2);
      P.x=base[0];P.z=base[1]+5;for(let i=0;i<60;i++)lkGates(.05);const far=+door.rotation.y.toFixed(2);removeStruct(g);removeStruct(f);return{along,front,back,far}}""")
    # ③ 모든 키트: 밖에서 설치 · 텐트 안에서 가구 설치
    R['kits']=await ev("""async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));for(const k of Object.keys(S.inv))if(ITEMS[k]&&ITEMS[k].ty==='kit')delete S.inv[k];
      const kits=Object.keys(ITEMS).filter(k=>ITEMS[k].ty==='kit'&&ITEMS[k].b&&BUILDS[ITEMS[k].b]);
      let base=null;for(let i=0;i<6000&&!base;i++){const x=120+Math.random()*760,z=120+Math.random()*760;if(hAt(x,z)<.95||nobAt(x,z,16)||walk(x,z,.42,P)!==null)continue;let ok=1;for(let a=0;a<12;a++){if(hAt(x+Math.cos(a)*10,z+Math.sin(a)*10)<.95){ok=0;break}}if(ok&&!structs.some(s=>dist(s.x,s.z,x,z)<16))base=[x,z]}
      const tryPlace=k=>{const b=ITEMS[k].b,n0=invN(k);selItem=null;primary(k);if(bmode!==b)return'nomode';let ok=null;for(let rr=1.5;rr<9&&!ok;rr+=.5)for(let a=0;a<24&&!ok;a++){BPIN.on=1;BPIN.x=P.x+Math.cos(a/24*6.283)*rr;BPIN.z=P.z+Math.sin(a/24*6.283)*rr;const g=ghostPos();if(g.ok)ok=g}
        if(!ok){setBuild(null);BPIN.on=0;return'nospot'}const ns=structs.length;placeBuild();const placed=structs.length>ns;setBuild(null);BPIN.on=0;return placed&&invN(k)<n0?'ok':'fail'};
      const out={ok:0,bad:{}},inn={ok:0,bad:{}};
      for(const k of kits){const b=BUILDS[ITEMS[k].b];if(b.indoor||b.water||isZoneT(ITEMS[k].b)||b.tur||ITEMS[k].b==='smelter')continue;give(k,2);P.x=base[0];P.z=base[1];for(const s of structs.slice())if(s.own&&dist(s.x,s.z,P.x,P.z)<14)removeStruct(s);
        const v=tryPlace(k);delete S.inv[k];if(v==='ok')out.ok++;else out.bad[k]=v}
      for(const s of structs.slice())if(s.own&&dist(s.x,s.z,base[0],base[1])<20)removeStruct(s);
      P.x=base[0];P.z=base[1];give('kit_tent',1);const tv=tryPlace('kit_tent');const tent=structs.find(s=>s.t==='ptent'&&s.own);delete S.inv.kit_tent;
      intEnter(tent);await W(2600);
      for(const k of kits){const b=BUILDS[ITEMS[k].b];if(!(b.indoor||b.inok))continue;give(k,2);P.x=INT.x;P.z=INT.z+INT.hd-1.6;for(const s of structs.slice())if(s.in&&s.hk===curHK())removeStruct(s);
        const v=tryPlace(k);delete S.inv[k];if(v==='ok')inn.ok++;else inn.bad[k]=v}
      const inside=INT.on;intOut();removeStruct(tent);return{tent:tv,inside,out,inn}}""")
    # ④ 배: 바닷가에서 앞이 얕아도 띄움 + 실제 터치(가방 → 망치) + 타기
    R['boatRate']=await ev("""()=>{give('kit_kayak',5);give('kit_mboat',5);const o={kayak:[0,0],mboat:[0,0]};let tries=0,ms=0,cnt=0;
      for(let i=0;i<6000&&tries<80;i++){const x=40+Math.random()*920,z=40+Math.random()*920,h=hAt(x,z);if(h<.5||h>1.1)continue;let dir=null;for(let k=0;k<16;k++){const a=k/16*Math.PI*2;if(hAt(x+Math.sin(a)*5,z+Math.cos(a)*5)<-.4){dir=a;break}}
        if(dir===null||walk(x,z,.42,P)!==null||nobAt(x,z,18))continue;tries++;P.x=x;P.z=z;P.rot=dir;for(const t of['kayak','mboat']){setBuild(t);BPIN.on=0;W97.key='';const t0=performance.now();const g=ghostPos();ms+=performance.now()-t0;cnt++;o[t][1]++;if(g.ok)o[t][0]++;setBuild(null)}}
      return{o,avgMs:+(ms/cnt).toFixed(2)}}""")
    R['boatPerf']=await ev("""()=>{let best=null;for(const p of PORTS){for(let a=0;a<48&&!best;a++)for(let r=6;r<34&&!best;r+=1){const an=a/48*6.283,x=p.x+Math.sin(an)*r,z=p.z+Math.cos(an)*r;if(hAt(x,z)>.6&&walk(x,z,.42,P)===null&&hAt(x+Math.sin(an)*4,z+Math.cos(an)*4)<-.4)best=[x,z,an]}if(best)break}
      if(!best)return'none';P.x=best[0];P.z=best[1];P.rot=best[2];setBuild('mboat');BPIN.on=0;W97.key='';let t0=performance.now();const g=ghostPos();const first=performance.now()-t0;t0=performance.now();for(let i=0;i<60;i++)ghostPos();const cached=(performance.now()-t0)/60;setBuild(null);return{first:+first.toFixed(1),cached:+cached.toFixed(3),why:g.why}}""")
    pos=await ev("""async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));for(const s of structs.slice())if(s.own&&(s.t==='kayak'||s.t==='mboat'))removeStruct(s);
      let sp=null;for(let i=0;i<8000&&!sp;i++){const x=60+Math.random()*880,z=60+Math.random()*880,h=hAt(x,z);if(h<.55||h>1.05||walk(x,z,.42,P)!==null||nobAt(x,z,20))continue;for(let k=0;k<16;k++){const a=k/16*Math.PI*2;if(hAt(x+Math.sin(a)*4,z+Math.cos(a)*4)<-.5&&hAt(x+Math.sin(a)*1.6,z+Math.cos(a)*1.6)>-.2){sp=[x,z,a];break}}}
      P.x=sp[0];P.z=sp[1];P.rot=sp[2];setBuild(null);delete S.inv.kit_kayak;delete S.inv.kit_mboat;give('kit_kayak',1);openPanel('bag');await W(400);const el=document.querySelector('#pbody [data-k="kit_kayak"]');const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,sp}}""")
    await pg.touchscreen.tap(pos['x'],pos['y']);await pg.wait_for_timeout(700)
    R['boatTouch']=await ev("()=>({bmode,panel,g:(g=>[g.ok,g.why])(ghostPos())})")
    await shot('p97_boat_ghost')
    rj=await ev("()=>{const r=$('rjoy').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}")
    await pg.touchscreen.tap(rj[0],rj[1]);await pg.wait_for_timeout(500)
    R['boatPlaced']=await ev("()=>{const s=structs.find(q=>q.t==='kayak'&&q.own);return s?{x:+s.x.toFixed(1),z:+s.z.toFixed(1),bmode,kit:invN('kit_kayak')}:null}")
    if R['boatPlaced']:
        await shot('p97_boat_placed')
        bp=await ev("""async()=>{const s=structs.find(q=>q.t==='kayak'&&q.own);for(let r=.8;r<4;r+=.2){let ok=0;for(let a=0;a<24;a++){const x=s.x+Math.cos(a/24*6.283)*r,z=s.z+Math.sin(a/24*6.283)*r;if(walk(x,z,.42,P)===null&&hAt(x,z)>-.2&&!onDock(x,z)){P.x=x;P.z=z;ok=1;break}}if(ok)break}
          P.rot=Math.atan2(s.x-P.x,s.z-P.z);await new Promise(r=>setTimeout(r,500));const p=scr(s.x,.3,s.z);return{px:p[0],py:p[1],d:+dist(P.x,P.z,s.x,s.z).toFixed(2),tg:(findTarget()||{}).lab}}""")
        await pg.touchscreen.tap(bp['px'],bp['py']);await pg.wait_for_timeout(500)
        bp['panel']=await ev("()=>panel");R['boatTap']=bp
        await ev("()=>{const b=$('pbody').querySelector('[data-a=b96r]');if(b)b.click()}");await pg.wait_for_timeout(900)
        R['boatRide']=await ev("()=>({ride:typeof RIDE!=='undefined'&&RIDE.on})")
        await shot('p97_boat_ride')
        await ev("()=>{try{if(RIDE.on)b81Off()}catch(e){};closePanel()}")
    # 판정
    k=R['kits'];bt=R.get('boatTap',{})
    R['ALL']={'tent':R['tentOK'],'worldReach':R['world']['bad']==[] and R['world']['n']>20,'vend':R['vend']['front'] is not None and R['vend']['back'] is None and R['vend']['side'] is None,
      'gates':all(isinstance(v,dict) and v['front'] and v['back'] and v['end'] is None for v in R['gates'].values()),
      'gateDoor':R['gate']!='nodoor' and R['gate']['along']==0 and R['gate']['front']>-.05 and R['gate']['back']>-.05 and R['gate']['far']>-.05,   # 99차: 가까이 가도 안 열려요(주인이 눌러야, p99_check)
      'kitsOut':k['out']['bad']=={} and k['out']['ok']>60,'kitsIn':k['inside'] and k['inn']['bad']=={} and k['inn']['ok']>40,
      'boatRate':R['boatRate']['o']['kayak'][0]>=R['boatRate']['o']['kayak'][1]*.9 and R['boatRate']['o']['mboat'][0]>=R['boatRate']['o']['mboat'][1]*.85,
      'boatPerf':isinstance(R['boatPerf'],dict) and R['boatPerf']['cached']<1,
      'boatTouch':R['boatTouch']['bmode']=='kayak' and R['boatTouch']['g'][0],'boatPlaced':bool(R['boatPlaced']) and R['boatPlaced']['kit']==0,
      'boatTap':bt.get('panel')=='boat96','boatRide':R.get('boatRide',{}).get('ride',False)}
    print(json.dumps(R,ensure_ascii=False,indent=0));print('ALL',all(R['ALL'].values()))
