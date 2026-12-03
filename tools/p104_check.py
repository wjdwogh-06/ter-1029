'''104차 검사(105차: 해달섬·띠섬·산장·돌다리는 다시 있어요): 본섬·동북섬·가운데 동굴·동굴 둘레 섬만 남기고 섬 모두 없앰 · 그 둘레 낚시 포인트·구역·물고기 · 항구·보급지·등대 · 몹 0 · 예전 저장
python3 tools/gt.py tools/p104_check.py   (SHOTS=0이면 사진 없이) → tools/out/p104_map.png'''
import json,os,base64
async def steps(pg):
    ev=pg.evaluate;R={};SH=os.environ.get('SHOTS','1')!='0'
    W="const W=ms=>new Promise(r=>setTimeout(r,ms));"
    await ev("()=>{DEV.on=false}")
    # ① 땅
    R['land']=await ev("""()=>{const r={};r.isl=ISL.map(I=>I.n);
      const GONE=[[168,150,'까마귀섬'],[104,723,'바람섬'],[103,846,'바람섬 남쪽'],[250,892,'남서 등대'],[86,274,'서쪽 바다 등대'],[563,68,'북쪽 바다 등대'],[928,527,'동쪽 바다 등대'],[836,889,'남동 등대']];
      r.land={};for(const [cx,cz,n] of GONE){let L=0;for(let x=cx-60;x<=cx+60;x+=2)for(let z=cz-60;z<=cz+60;z+=2)if(hAt(x,z)>.35){const I=islAt(x,z);if(!I||!['초승달 본섬','동북섬','동북섬 동쪽','반달섬','반달 바위섬','해달섬','띠섬'].includes(I.n))L++};r.land[n]=L}
      r.cave=hAt(563,453)>.3;r.caveEnt=structs.filter(s=>s.t==='cave').length;r.ne=hAt(760,215)>.3;r.main=hAt(VIL.x,VIL.z)>.3;
      r.keep=['초승달 본섬','동북섬','동북섬 동쪽','반달섬','해달섬','띠섬'].every(n=>ISL.some(I=>I.n===n));r.rocks=ISL.filter(I=>I.n==='반달 바위섬').length;
      r.deep=GONE.filter(c=>typeof seaDeep==='function'&&!seaDeep(c[0],c[1])).map(c=>c[2]);
      return r}""")
    o=R['land'];o['ok']=all(v==0 for v in o['land'].values()) and o['cave'] and o['caveEnt']==1 and o['ne'] and o['main'] and o['keep'] and o['rocks']==5 and not o['deep']
    # ② 항구·보급지·등대·장소
    R['sites']=await ev("""()=>{const r={};r.ports=PORTS.map(p=>p.n);r.safe=PORT_SAFE.length;
      r.safeOk=PORTS.every((p,i)=>{const q=PORT_SAFE[i],n=NOB.find(o=>o.k==='port'&&o.n===p.n);return q&&n&&Math.abs(q[0]-n.x)<1.5&&Math.abs(q[1]-n.z)<1.5&&Math.abs(q[2]-n.r)<1.5});
      r.boats=structs.filter(s=>s.t==='ferry').length;r.sups=SUPS.map(s=>s.i);r.supOff=SUPS.filter(s=>hAt(s.x,s.z)<.5).map(s=>s.i);
      r.lh=structs.filter(s=>s.t==='lighthouse').length;r.nobLh=NOB.filter(n=>n.k==='lh').length;r.nobK=[...new Set(NOB.map(n=>n.k))];
      r.places=PLACES.map(p=>p.k);r.shopDoors=structs.filter(s=>s.t==='sh84_door').length;r.gates=structs.filter(s=>s.t==='cgate'||s.t==='pgate').length;
      r.lodge=structs.filter(s=>s.t==='lodge79').length;r.bridge=(SB73.built||[]).length;r.winterPort=wntPortK(PORT_SAFE[1][0],PORT_SAFE[1][1])<1;
      r.wet=structs.filter(s=>!s.own&&!s.in&&s.t!=='ferry'&&!sdef(s).water&&!sdef(s).flat&&!onDock(s.x,s.z)&&hAt(s.x,s.z)<0&&s.y==null&&!(s.yo>5)).map(s=>s.t+'@'+(s.x|0)+','+(s.z|0)).slice(0,20);
      return r}""")
    s=R['sites'];s['ok']=len(s['ports'])==5 and s['safe']==5 and s['safeOk'] and s['boats']==5 and not s['supOff'] and s['lh']==0 and s['shopDoors']==0 and s['gates']==0 and s['lodge']==1 and s['bridge']==2 and s['winterPort'] and not set(s['places'])&{'fish','pis'} and not set(s['nobK'])&{'fish','pis'}
    # ③ 낚시
    R['fish']=await ev("""()=>{const r={};r.fsp=FSP.length;r.out=R104.fishOut.length;const zs={};for(const q of FSP)zs[q.zone]=(zs[q.zone]||0)+1;r.zones=zs;r.zk=FISH_ZK.slice();r.zoneKeys=Object.keys(FISH_ZONES);
      r.list=FISH_LIST.map(f=>f.id);r.gone=R104_FISH.filter(k=>ITEMS[k]);r.goneN=R104_FISH.length;
      let bad=0;for(const q of FSP){let ok=false;for(let rr=0;rr<=9.5&&!ok;rr+=.5){const n=rr?Math.max(12,Math.round(Math.PI*2*rr/.6)):1;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;if(hAt(q.x+Math.cos(a)*rr,q.z+Math.sin(a)*rr)>.35){ok=true;break}}}if(!ok)bad++}r.noLand=bad;
      // 남은 포인트에서 실제로 뽑히는 물고기
      const got={};for(const q of FSP.slice(0,40))for(let i=0;i<30;i++){const f=pickFish(q);const id=f&&(f.id||f);got[id]=1}r.picked=Object.keys(got);
      r.dexOk=r.picked.every(k=>r.list.includes(k));
      return r}""")
    f=R['fish'];f['ok']=f['fsp']>40 and f['out']>0 and set(f['zones'])<= {'B','W'} and f['zk']==['B','W'] and f['zoneKeys']==['B','W'] and len(f['list'])==7 and not f['gone'] and f['noLand']==0 and f['dexOk']
    # ④ 몹 0 (100차에 없앰 — 확인)
    R['mobs']=await ev("""async()=>{"""+W+"""const r={};r.kinds=Object.keys(ENEMY).length;const n0=enemies.length;
      for(let i=0;i<600;i++){S.time=(i%2)?.95:.4;updSpawns(.5);updRaid(.5)}r.afterSim=enemies.length;
      // 동굴 안에서도
      try{caveEnter(structs.find(s=>s.t==='cave'));await W(2500);for(let i=0;i<120;i++)updSpawns(.5);r.cave=enemies.length;intOut();await W(1500)}catch(e){r.caveErr=String(e)}
      r.n0=n0;return r}""")
    m=R['mobs'];m['ok']=m['kinds']==0 and m['n0']==0 and m['afterSim']==0 and m.get('cave',1)==0
    # ⑤ 예전 저장: 없앤 섬 위 텐트·발전기 → 키트, 내 기지·자리
    R['save']=await ev("""()=>{const r={};const k0=invN('kit_tent'),g0=invN('kit_gen');
      S.built.push({t:'ptent',x:104,z:700,r:0,at:Date.now()},{t:'gen',x:110,z:705,r:0},{t:'ptent',x:440,z:560,r:0,at:Date.now()});S.home={x:104,z:703};
      S.inv.f_tuna=3;S.caught=Object.assign(S.caught||{},{f_tuna:2,f_trout:1});
      const got=dropRemoved();r.got=got;r.refund=!!got.refund;r.kitTent=invN('kit_tent')-k0;r.kitGen=invN('kit_gen')-g0;
      r.left=S.built.filter(b=>Math.hypot(b.x-104,b.z-703)<20).length;r.mainKept=S.built.some(b=>b.x===440&&b.z===560);r.home=[S.home.x|0,S.home.z|0];r.tuna=!!S.inv.f_tuna;r.caught=Object.keys(S.caught);
      R104.ck=null;P.x=104;P.z=723;updPlayer(.016);r.moved=+dist(P.x,P.z,104,723).toFixed(1);r.landAfter=hAt(P.x,P.z)>.3;
      return r}""")
    v=R['save'];v['ok']=v['refund'] and v['kitTent']==1 and v['kitGen']==1 and v['left']==0 and v['mainKept'] and not v['tuna'] and 'f_tuna' not in v['caught'] and v['moved']>50 and v['landAfter']
    # ⑥ 얻는 곳 없는 아이템(가게·산장이 없어져서) — 알림용
    R['src']=await ev("""()=>{const src=new Set(),add=a=>a&&a.forEach(x=>src.add(Array.isArray(x)?x[0]:(x&&x.id)||x));
      for(let h=0;h<600;h++)for(const p of PORTS)add(vendItems(p.i,h*VEND.per+5));try{add(r94NormIds());add(r94SpecialIds())}catch(e){}try{add(PV79.items)}catch(e){}
      try{CR_LIST.forEach(r=>src.add(r.id||r.o||r.out))}catch(e){}RECIPES.forEach(r=>src.add(r.id));FISH_LIST.forEach(f=>src.add(f.id));
      try{FARM.ids.forEach(id=>{src.add(id);src.add('seed_'+id)})}catch(e){}try{Object.values(SM95.ore).forEach(x=>src.add(x));Object.keys(SM95.ore).forEach(x=>src.add(x))}catch(e){}
      try{SHOP.sell.forEach(x=>src.add(x.id||x))}catch(e){}['wood','stone','coin','ammoS','arrow'].forEach(x=>src.add(x));
      if(structs.some(s=>s.t==='lodge79'))src.add('rbox');try{src.add('mushbed');['mush','mush_poison','mush_censer'].forEach(x=>src.add(x))}catch(e){}
      return Object.keys(ITEMS).filter(k=>!src.has(k)&&!ITEMS[k].old&&!ITEMS[k].hide&&ITEMS[k].ty!=='fish').map(k=>k+' '+ITEMS[k].n)}""")
    if SH:
        img=await ev("""()=>{const c=document.createElement('canvas');c.width=c.height=1000;const x=c.getContext('2d');x.drawImage(MAPC,0,0,1000,1000);x.font='bold 16px sans-serif';x.textAlign='center';
          for(const p of PORTS){x.fillStyle='#e0533f';x.beginPath();x.arc(p.x,p.z,7,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=2;x.stroke();x.fillStyle='#000';x.fillText(p.n,p.x,p.z-11)}
          for(const s of SUPS){x.fillStyle='#e07a2c';x.beginPath();x.arc(s.x,s.z,5,0,7);x.fill()}
          for(const q of FSP){x.fillStyle=q.zone==='W'?'#9ad8ff':'#1f6fd0';x.beginPath();x.arc(q.x,q.z,3,0,7);x.fill()}
          return c.toDataURL('image/png')}""")
        open('tools/out/p104_map.png','wb').write(base64.b64decode(img.split(',')[1]))
    R['srcOk']={'ok':not R['src']}
    R['ALL']=all(v.get('ok') for v in R.values() if isinstance(v,dict))
    print(json.dumps(R,ensure_ascii=False,indent=1))
