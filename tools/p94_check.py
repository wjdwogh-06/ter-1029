'''94차 검사: 물 위 집 없음 · 특수 보급지 셋(투기장·설원 창고 상자 2 · 겨울 분지 3) · 특수/일반 보급 표 · 군장 · 낚시(새 포인트 41·구역 테마·새 물고기·떼 사라짐/다시) ·
 가게(도감 잠금·상인 판매·파란/초록 자판기) · 어부·사냥꾼·농부 모자 · 몹 전리품(다 쓰러진 뒤·동전 없음)
 (사진 tools/out/p94_*.jpg, SHOTS=0이면 사진 없이)'''
import json,os
OUTD='tools/out';SH=os.environ.get('SHOTS','1')!='0'
async def steps(pg):
    res={}
    def ok(k,c,v=''): res[k]=bool(c);print('OK ' if c else 'BAD',k,json.dumps(v,ensure_ascii=False)[:700])
    ev=pg.evaluate
    await pg.wait_for_timeout(2500)
    # ① 물 위 집 없음
    r=await ev("()=>({fh:ZONE_K.fhouse,ob:ZONE_K.oilbase,mt:zoneMaxT('wtent'),h2:zoneMaxT('ptent')})")
    ok('noWaterHouse',r.get('fh') is None and r.get('ob') is None and r['mt']=='wtent' and r['h2']=='phouse2',r)
    # ② 특수 보급지 셋
    r=await ev('''()=>{const o={};const cr=structs.filter(s=>s.t==='spsupply');o.by={};for(const s of cr){const k=/^sp\\d$/.test(s.li)?'sp':s.li.replace(/_\\d+$/,'');o.by[k]=(o.by[k]||0)+1}
     o.loot4=cr.every(s=>sdef(s).loot===4);o.spf=SPF.filter(f=>f.special).map(f=>[f.i,f.theme]);o.nob=NOB.filter(n=>n.k==='sx94').map(n=>+n.r.toFixed(1));
     o.places=PLACES.filter(p=>/^sx94/.test(p.k)).length;o.s3=SUPS.find(s=>s.i===3).cr.length;o.s6=(SUPS.find(s=>s.i===6).cr||[]).length;
     o.normal=structs.filter(s=>s.t==='supply'&&typeof s.li==='string'&&/^s(3|6)_/.test(s.li)).length;o.wh=SPWH.filter(w=>w.v===94).length;
     o.refill=[r93Cd('sx94a_0')/6e4,r93Cd('sx94w_1')/6e4];return o}''')
    ok('specialSites',r['by']=={'sx94w':2,'sx94a':2,'sp':3} and r['loot4'] and len(r['spf'])==2 and len(r['nob'])==2 and r['places']==2 and r['normal']==0 and r['wh']==1 and r['refill']==[30,30],r)
    # 걸어서 닿기: 투기장 북문·남문 → 상자 둘·가운데 / 창고 문 → 상자 둘
    r=await ev('''()=>{DEV.on=0;const reach=(cx,cz,start,targets,R)=>{const D=.5,X0=cx-R,Z0=cz-R,N=Math.round(2*R/D),seen=new Uint8Array(N*N),free=new Int8Array(N*N).fill(-1);
      const okc=(i,j)=>{const k=j*N+i;if(free[k]<0){const x=X0+i*D,z=Z0+j*D;free[k]=(hAt(x,z)>.6&&walk(x,z,.42,P)===null)?1:0}return free[k]===1};
      const st=[[Math.round((start[0]-X0)/D),Math.round((start[1]-Z0)/D)]];seen[st[0][1]*N+st[0][0]]=1;let n=0;
      while(st.length){const [i,j]=st.pop();n++;for(const [di,dj] of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=N||b>=N||seen[b*N+a])continue;if(!okc(a,b))continue;
        if(stepY(X0+a*D,Z0+b*D)-stepY(X0+i*D,Z0+j*D)>.55)continue;seen[b*N+a]=1;st.push([a,b])}}
      const near=(x,z,rr)=>{for(let j=Math.max(0,Math.floor((z-rr-Z0)/D));j<=Math.min(N-1,Math.ceil((z+rr-Z0)/D));j++)for(let i=Math.max(0,Math.floor((x-rr-X0)/D));i<=Math.min(N-1,Math.ceil((x+rr-X0)/D));i++)if(seen[j*N+i]&&Math.hypot(X0+i*D-x,Z0+j*D-z)<=rr)return true;return false};
      return{cells:n,miss:targets.filter(t=>!near(t[0],t[1],t[2]||1.35)).map(t=>t.map(v=>+(+v).toFixed(1)))}};
     const A=SUPS.find(s=>s.i===6),W3=SUPS.find(s=>s.i===3),ca=structs.filter(s=>/^sx94a_/.test(s.li)),cw=structs.filter(s=>/^sx94w_/.test(s.li));
     const a1=reach(A.x,A.z,[A.x,A.z-AR94.B-4],[...ca.map(c=>[c.x,c.z]),[A.x,A.z,1.2],[A.x,A.z+AR94.B+3,1]],26);
     const w1=reach(W3.x,W3.z,[W3.x,W3.z+WH94.hz+3],cw.map(c=>[c.x,c.z]),20);DEV.on=1;return{a1,w1}}''')
    ok('reachArena',r['a1']['cells']>300 and not r['a1']['miss'],r['a1'])
    ok('reachWarehouse',r['w1']['cells']>200 and not r['w1']['miss'],r['w1'])
    # ③ 보급 아이템 표
    r=await ev('''()=>{const o={};const sp=structs.find(s=>s.t==='spsupply'),nm=structs.find(s=>s.t==='supply');const SP=new Set(r94SpecialIds());
     let spN=[1e9,0],seenSp=new Set(),bad=[];for(let i=0;i<4000;i++){const g=lootGen(sp),ks=Object.keys(g);spN=[Math.min(spN[0],ks.length),Math.max(spN[1],ks.length)];
      for(const k of ks){if(k==='ammoS'){if(g.ammoS!==100)bad.push('ammo'+g.ammoS);seenSp.add('ammo100')}else{seenSp.add(k);if(!SP.has(k))bad.push(k)}}}
     o.spN=spN;o.spMissing=[...SP].filter(k=>!seenSp.has(k));o.spBad=[...new Set(bad)].slice(0,10);o.spCount=SP.size;
     let nN=[1e9,0],seenN=new Set(),nbad=[],ammo=new Set();for(let i=0;i<6000;i++){const g=lootGen(nm),ks=Object.keys(g);nN=[Math.min(nN[0],ks.length),Math.max(nN[1],ks.length)];
      for(const k of ks){seenN.add(k);const it=ITEMS[k];if(k==='ammoS'){ammo.add(g[k]);continue}
       if(k==='coin'||(SP.has(k)&&k!=='chainsaw')||k==='rod3'||k==='charm'||it.ty==='fish'||it.ty==='plant'||it.trophy||(it.ty==='food'&&!/^(c|ss_)f_/.test(k)))nbad.push(k)}}
     o.nN=nN;o.nBad=[...new Set(nbad)].slice(0,10);o.ammo=[...ammo].sort();o.nKinds=seenN.size;o.pool=r94NormIds().length;
     o.has={chainsaw:seenN.has('chainsaw'),seed:[...seenN].some(k=>/^seed_/.test(k)),deco:[...seenN].some(k=>/^kit_(rug|frame|jukebox|piano)/.test(k)),cooked:[...seenN].some(k=>/^cf_/.test(k))};
     /* 앞으로 새 아이템도 저절로 일반 보급에 */ ITEMS.zz_test94={n:'시험',ty:'res',p:10,ic:'stone'};ICON.zz_test94=ICON.stone;o.auto=r94NormIds().includes('zz_test94');delete ITEMS.zz_test94;delete ICON.zz_test94;
     o.mainland=mainlandSupply(nm);return o}''')
    ok('specialLoot',r['spN']==[1,4] and not r['spMissing'] and not r['spBad'],r)
    ok('normalLoot',r['nN']==[1,6] and not r['nBad'] and r['ammo']==[25,50] and all(r['has'].values()) and r['auto'] and not r['mainland'],r)
    # 상자 창으로 열어 보기
    r=await ev('''()=>{const s=structs.find(x=>x.li==='sx94a_0');P.x=s.x;P.z=s.z+1.2;delete (S.box||{})[s.li];boxOpen(s);const b=S.box[s.li];const n=b?b.c.filter(Boolean).length:0;closePanel();return{n,panel}}''')
    ok('boxOpen',1<=r['n']<=4,r)
    # ④ 군장
    r=await ev('''()=>{const o={};const v0=bufSpeed();give('bag_mil',1);eqSet('bag','bag_mil');o.n=BAG_N;o.sp=+(bufSpeed()/v0).toFixed(3);o.icon=!!ICON.bag_mil;eqOff('bag');o.n2=BAG_N;o.sp2=+(bufSpeed()/v0).toFixed(3);
     give('bag_travel',1);eqSet('bag','bag_travel');o.n3=BAG_N;eqOff('bag');take('bag_mil',1);take('bag_travel',1);return o}''')
    ok('milBag',r['n']==40 and abs(r['sp']-.75)<.02 and r['n2']==20 and r['sp2']==1 and r['n3']==30 and r['icon'],r)
    # ⑤ 낚시
    r=await ev('''()=>{const o={};const z={};for(const s of FSP)z[s.zone]=(z[s.zone]||0)+1;o.zones=z;o.n=FSP.length;o.newN=FSP.filter(s=>/^새 포인트/.test(s.lb)).length;
     o.tabs={};for(const k of['W','P','F','B'])o.tabs[k]=FISH_ZONES[k].t.map(q=>FISHD[q[0]].n+':'+FGRADE[FISHD[q[0]].g][0]+':'+q[1]);
     o.sum=['W','P','F','B','A'].map(k=>Math.round(FISH_ZONES[k].t.reduce((a,q)=>a+q[1],0)));o.bSalmon=FISH_ZONES.B.t.some(q=>q[0]==='f_salmon');
     const cnt={};for(let i=0;i<20000;i++){const f=pickFish({zone:'W'});cnt[f.id]=(cnt[f.id]||0)+1}o.wPct=Object.fromEntries(Object.entries(cnt).map(([k,v])=>[k,+(v/200).toFixed(1)]));
     o.icons=['f_smelt','f_achar','f_mola','f_bass','f_squid','f_halibut','f_mack','f_redcat','f_gtrout','cf_mola'].filter(k=>!ICON[k]);o.dex=FISH_LIST.length;o.zk=FISH_ZK.join('');
     /* 섬 이름으로 구역 */ const isl=s=>{for(let r=0;r<=48;r+=3)for(let a=0;a<16;a++){const X=s.x+Math.cos(a*.3927)*r,Z=s.z+Math.sin(a*.3927)*r;if(hAt(X,Z)>.3){const I=islAt(X,Z);if(I)return I.n}}return'-'};
     o.byIsl={};for(const s of FSP){if(s.zone==='A')continue;const n=isl(s)+'→'+s.zone;o.byIsl[n]=(o.byIsl[n]||0)+1};return o}''')
    ok('fishZones',r['newN']==41 and r['sum']==[100,100,100,100,100] and not r['bSalmon'] and not r['icons'] and r['zk']=='BWPFA',r)
    w=r['wPct'];ok('winterPct',abs(w.get('f_smelt',0)-82)<1.5 and abs(w.get('f_achar',0)-15)<1.2 and abs(w.get('f_mola',0)-3)<.6,w)
    # 떼 사라짐: 던지면 1~3분 · 사라지면 2~3분 뒤 다시 · 행운의 낚싯대는 안 정함
    r=await ev('''()=>{const o={};const s=FSP.find(q=>q.zone==='B');const n0=FSP.length;give('rod',1);eqSet('gear','rod');P.x=s.x;P.z=s.z+3;WTR.st='land';
     const t0=Date.now();castAt(s.x,s.z,s);o.cast=!!fishing;o.die=s.dieAt?+((s.dieAt-t0)/1000).toFixed(0):null;endFish();
     const s2=FSP.find(q=>q!==s&&q.zone==='B');give('rod_lucky',1);eqSet('gear','rod_lucky');castAt(s2.x,s2.z,s2);o.lucky=s2.dieAt||0;endFish();
     /* 다른 사람(일반 낚싯대)이 정해 둔 시간은 행운의 낚싯대로도 그대로 */ s2.dieAt=Date.now()+5e3;castAt(s2.x,s2.z,s2);o.keep=!!s2.dieAt;endFish();delete s2.dieAt;
     s.dieAt=Date.now()-10;FD94.t=0;fd94Tick(.6);o.gone=!FSP.includes(s);o.n1=FSP.length;const h=FD94.hid.find(q=>q.s===s);o.back=h?+((h.back-Date.now())/1000).toFixed(0):null;
     o.saved=!!(S.fd94&&S.fd94.h&&S.fd94.h[s.lb]);h.back=Date.now()-10;FD94.t=0;fd94Tick(.6);o.backIn=FSP.includes(s);o.n2=FSP.length;o.n0=n0;
     /* 다시 켰을 때(저장에서) 숨김 되살리기 */ const s3=FSP.find(q=>q.zone==='F');fd94Hide(s3,Date.now()+150e3);FD94.ld=null;FD94.t=0;fd94Tick(.6);o.reload=!FSP.includes(s3)&&FD94.hid.some(q=>q.s===s3);
     FD94.hid.find(q=>q.s===s3).back=Date.now()-1;FD94.t=0;fd94Tick(.6);eqOff('gear');return o}''')
    ok('fishDeplete',r['cast'] and 60<=r['die']<=180 and r['lucky']==0 and r['keep'] and r['gone'] and r['n1']==r['n0']-1 and 120<=r['back']<=180 and r['saved'] and r['backIn'] and r['n2']==r['n0'] and r['reload'],r)
    # 어부 모자 3마리
    r=await ev('''()=>{give('hat_fisher',1);eqSet('hat','hat_fisher');const f=FISHD.f_bass,a=invN('f_bass');const R=Math.random;Math.random=()=>.1;try{catchFish(f)}finally{Math.random=R}const b=invN('f_bass');
     Math.random=()=>.9;try{catchFish(f)}finally{Math.random=R}const c=invN('f_bass');eqOff('hat');return{three:b-a,one:c-b}}''')
    ok('fisherHat',r['three']==3 and r['one']==1,r)
    # 사냥꾼 모자: 독·묶임 막음 · 탄퍼짐 절반
    r=await ev('''()=>{const o={};give('hat_hunter',1);eqSet('hat','hat_hunter');S.buffs=[];m86Poison();bufAdd('root86');o.poi=bufHas('poi86');o.root=bufHas('root86');
     give('ar',1);give('ammoS',60);eqSet('gear','ar');const w=WEAP.ar;const s0=w.sp0,s1=w.sp1;let seen=[];const R=hitscan;hitscan=function(){seen.push([w.sp0,w.sp1]);return R.apply(this,arguments)};
     try{P.cd=0;attack()}finally{hitscan=R}o.during=seen[0]||null;o.after=[w.sp0,w.sp1];o.orig=[s0,s1];eqOff('hat');S.buffs=[];bufAdd('root86');o.rootNoHat=bufHas('root86');S.buffs=[];eqOff('gear');return o}''')
    ok('hunterHat',not r['poi'] and not r['root'] and r['rootNoHat'] and r['during'] and abs(r['during'][0]-r['orig'][0]*.5)<1e-6 and r['after']==r['orig'],r)
    # 농부 모자: 거두면 2
    r=await ev('''()=>{const o={};const FC=Object.keys(BUILDS).filter(k=>/^crop_/.test(k)).map(k=>k.slice(5)).find(k=>PLD[k]&&PLD[k].n1===1),x=P.x+3,z=P.z;const mk=()=>{const s=addStruct({t:'crop_'+FC+'',x,z,r:0,own:1});s.at=Date.now()-11*60e3;return s};
     let a=invN(FC);P.cd=0;cropHarvest(mk());o.plain=invN(FC)-a;give('hat_farmer',1);eqSet('hat','hat_farmer');a=invN(FC);P.cd=0;cropHarvest(mk());o.farmer=invN(FC)-a;eqOff('hat');
     o.n1=PLD[FC].n1;o.fc=FC;return o}''')
    ok('farmerHat',r['farmer']==2 and r['plain']==1,r)
    # ⑥ 가게
    r=await ev('''()=>{const o={};DEV.on=0;const d=SH84.fish.door;S.caught={};o.lock=sLabel(d);o.open=shop94Open('fish');for(const f of FISH_LIST)S.caught[f.id]=1;o.open2=shop94Open('fish');o.lab2=sLabel(d);
     o.hunt=[SHOP94.hunt.n(),SHOP94.hunt.m()];o.plant=[SHOP94.plant.n(),SHOP94.plant.m()];
     /* 상인 */ o.npc={};for(const k of['fish','hunt','plant']){SELL94.k=k;openPanel('npc94');o.npc[k]=[...$('pbody').querySelectorAll('[data-a=npc94]')].length;closePanel()}
     SELL94.k='fish';S.coins=99999;take('hat_fisher',invN('hat_fisher'));const c0=S.coins;npc94Do(0);o.boughtHat=invN('hat_fisher')>0;o.paid=c0-S.coins;
     SELL94.k='hunt';const a=invN('ammoS');npc94Do(NPC94.hunt.findIndex(e=>e[0]==='ammoS'&&e[1]===50));o.ammo50=invN('ammoS')-a;o.ammoP=NPC94.hunt.find(e=>e[0]==='ammoS'&&e[1]===50)[2];o.ammoBase=ITEMS.ammoS.p*50;
     /* 파란 자판기 */ SELL94.k='fish';SELL94.mode='b';const bl=blue94Items('fish');o.blue=bl.length;o.blueDiff=blue94Items('hunt').join()!==bl.join();const id=bl[0];give(id,2);const c1=S.coins;sell94Do(id,'1');o.blueGot=S.coins-c1;o.blueP=ITEMS[id].p;
     /* 초록 자판기 */ SELL94.mode='g';SELL94.k='plant';give('mush_censer',1);const c2=S.coins;sell94Do('mush_censer','all');o.censer=[S.coins-c2,ITEMS.mush_censer.p];SELL94.k='fish';o.gFish=green94Items('fish').map(i=>FISHD[i].g);
     SELL94.k='hunt';o.gHunt=green94Items('hunt').length;openPanel('sell94');o.html=$('pbody').querySelectorAll('[data-a=sell94]').length;closePanel();DEV.on=1;return o}''')
    ok('shopLock','🔒' in (r['lock'] or '') and not r['open'] and r['open2'] and '🔒' not in (r['lab2'] or ''),r)
    ok('shopNpc',r['npc']['fish']==6 and r['npc']['plant']==5 and r['npc']['hunt']>=8 and r['boughtHat'] and r['paid']>0 and r['ammo50']==50 and r['ammoP']<r['ammoBase'],r)
    ok('shopVend',r['blue']==5 and r['blueGot']==r['blueP'] and r['censer'][0]==r['censer'][1]*4 and min(r['gFish'])>=2 and r['gHunt']==8 and r['html']>0,r)
    # ⑦ 몹: 다 쓰러진 뒤 전리품 · 동전 없음
    r=await ev('''()=>{const o={};const c0=S.coins,f0=invN('tr_ptar'),m0=invN('meat');const e=spawnEnemy('m86_ptar',P.x+3,P.z+2);killEnemy(e);o.now=[invN('tr_ptar')-f0,invN('meat')-m0];
     loot94Tick(.5);o.half=invN('tr_ptar')-f0;loot94Tick(.6);o.after=[invN('tr_ptar')-f0,invN('meat')-m0];o.coin=S.coins-c0;o.deadT=+e.deadT.toFixed(1);o.drops=drops.length;
     const g=spawnEnemy('m86_guard',P.x+8,P.z);const g0=invN('tr_guard');killEnemy(g);loot94Tick(1.2);o.guard1=invN('tr_guard')-g0;loot94Tick(1);o.guard=invN('tr_guard')-g0;
     o.noLoot=Object.keys(ENEMY).every(k=>!ENEMY[k].loot.length);o.meatN=ITEMS.meat.n;o.trophy=Object.keys(ITEMS).filter(k=>ITEMS[k].trophy).length;o.icons=Object.keys(ITEMS).filter(k=>ITEMS[k].trophy&&!ICON[k]);
     /* 쓰러지는 자세: 천천히(0.7초 넘게) */ const a=spawnEnemy('m86_caper',P.x-4,P.z);killEnemy(a);const dk=[];for(let i=0;i<10;i++){a.a.tick(.1);dk.push(+a.a.dk.toFixed(2))}o.dk=dk;return o}''')
    ok('mobLoot',r['now']==[0,0] and r['half']==0 and 1<=r['after'][0]<=2 and 1<=r['after'][1]<=2 and r['coin']==0 and r['guard1']==0 and 1<=r['guard']<=2 and r['noLoot'] and r['meatN']=='뇌조고기' and r['trophy']==8 and not r['icons'],r)
    ok('mobFall',r['dk'][2]<.5 and r['dk'][-1]>.85,r['dk'])
    if SH:
        await ev("()=>{DEV.on=true;S.time=.42;WX.on=false;FCB=null;for(const e of enemies.slice())if(!e.dead)dropEnemy(e);const d=document.getElementById('devbar');if(d)d.style.display='none'}")
        A=await ev("()=>{const s=SUPS.find(q=>q.i===6),w=SUPS.find(q=>q.i===3);return[s.x,s.z,w.x,w.z]}")
        for nm,x,z in [('arena',A[0],A[1]+15),('arena_in',A[0],A[1]+4),('wh_out',A[2],A[3]+13),('wh_in',A[2],A[3]+2)]:
            await ev(f"()=>{{P.x={x};P.z={z};P.y=groundY(P.x,P.z);P.yv=0;zoomK=1.3;updCamera(0,P.x,P.y,P.z,true)}}")
            await pg.wait_for_timeout(1500);await pg.screenshot(path=os.path.join(OUTD,'p94_'+nm+'.jpg'),type='jpeg',quality=82)
        await ev("()=>{P.x=SUPS.find(q=>q.i===6).x;P.z=SUPS.find(q=>q.i===6).z+15;S.time=.9;updCamera(0,P.x,P.y,P.z,true)}");await pg.wait_for_timeout(1500);await pg.screenshot(path=os.path.join(OUTD,'p94_arena_night.jpg'),type='jpeg',quality=82)
        await ev("()=>{S.time=.42;const ids=['f_smelt','f_achar','f_mola','f_bass','f_squid','f_halibut','f_mack','f_redcat','f_gtrout','hat_fisher','hat_hunter','hat_farmer','bag_mil','tr_ptar','tr_caper','tr_peac','tr_toad','tr_guard','tr_crab','tr_minic','tr_hunter'];for(const k of ids)give(k,1);openPanel('bag')}")
        await pg.wait_for_timeout(900);await pg.screenshot(path=os.path.join(OUTD,'p94_bag.jpg'),type='jpeg',quality=82)
        await ev("()=>{closePanel();SELL94.k='hunt';openPanel('npc94')}");await pg.wait_for_timeout(600);await pg.screenshot(path=os.path.join(OUTD,'p94_npc.jpg'),type='jpeg',quality=82)
        await ev("()=>{closePanel();SELL94.k='plant';SELL94.mode='g';openPanel('sell94')}");await pg.wait_for_timeout(600);await pg.screenshot(path=os.path.join(OUTD,'p94_green.jpg'),type='jpeg',quality=82);await ev("()=>closePanel()")
    print('ALL',all(res.values()))
    print('errs',await ev("()=>JSON.stringify((window.__errs||[]).slice(0,5))"))
