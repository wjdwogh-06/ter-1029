# 111차: 섬 하나·자판기·보급·낙하·집 털기. 기대값: 마지막 줄 ALL True
async def steps(pg):
    ev=pg.evaluate;R={}
    async def w(ms): await pg.wait_for_timeout(ms)
    R['errs0']=await ev("()=>!W111.err")
    r=await ev("""()=>{const bad=[];for(const [k,n,p] of CAT.shop)if(!ITEMS[k]||!(p>0)||!ICON[k])bad.push(k);for(const q of [...CAT.rare,...CAT.box,...CAT.spGun,...CAT.spMore])if(!ITEMS[q[0]]||!ICON[q[0]])bad.push(q[0]);
      for(const k in ITEMS){if(!(ITEMS[k].p>0)||/임시|undefined/.test(ITEMS[k].d||''))bad.push('d:'+k)}for(const k in BUILDS)if(!GEO[BUILDS[k].g])bad.push('g:'+k);
      return{bad,items:Object.keys(ITEMS).length,isl:ISL.length,ports:PORTS.length,sup:SUPS.length,fish:FSP.length,vend:W111.v.length,crates:structs.filter(s=>s.li&&sdef(s).loot===1).length,sp:structs.filter(s=>/^sx/.test(s.li||'')).length,junk:Object.keys(ITEMS).filter(k=>/axe|chainsaw|^wood|^stone|pick_/.test(k))}}""")
    print(r);R['data']=not r['bad'] and r['isl']==1 and r['ports']==4 and r['sup']==4 and r['fish']>=40 and r['vend']==6 and r['crates']>=16 and r['sp']==2 and not r['junk']
    # 보급 상자
    await ev("()=>{window.__s=structs.find(s=>s.li==='s11_0');P.x=__s.x;P.z=__s.z+1.2;P.rot=Math.PI;unstuck()}");await w(400)
    r=await ev("""()=>{const o={lab:sLabel(__s),n0:S.coins};target={k:'s',s:__s,x:__s.x,z:__s.z,lab:'열기'};inp.actEdge=true;interact();inp.actEdge=false;o.panel=panel;const b=boxGet(__s);o.c=b&&b.c.filter(Boolean).length;return o}""");await w(200)
    await ev("()=>{const b=document.querySelector('[data-a=\"boxall\"]');b&&b.click()}");await w(1800)
    r2=await ev("()=>({gone:!!__s.gone111,coins:S.coins,panel,got:w111Got('c',w111Id(__s))})");print(r,r2)
    R['crate']=r['lab']=='열기' and r['panel']=='box' and r['c']>=2 and r2['gone'] and r2['coins']>r['n0'] and r2['got']
    r=await ev("()=>{const D=Date.now;Date.now=()=>D()+15*60e3;window.__D=D;w111CrTick();const o={back:!__s.gone111,lab:sLabel(__s)};return o}");print(r);R['refill']=r['back'] and r['lab']=='열기'
    await ev("()=>{Date.now=__D;w111CrTick()}")
    # 특수 상자 5초
    await ev("()=>{window.__p=structs.find(s=>s.li==='sx94a_0');P.x=__p.x;P.z=__p.z+1.3;unstuck();}");await w(500)
    r=await ev("()=>{target={k:'s',s:__p,x:__p.x,z:__p.z,lab:'x'};inp.actEdge=true;interact();inp.actEdge=false;return{panel,op:!!W111.op}}");
    await ev("()=>{for(let i=0;i<120&&W111.op;i++)w111OpTick(.05)}")
    r2=await ev("()=>({panel,guns:(boxGet(__p)||{c:[]}).c.filter(e=>e&&ITEMS[e[0]]&&ITEMS[e[0]].ty==='gun').length})");print(r,r2);R['special']=r['panel'] is None and r['op'] and r2['panel']=='box' and r2['guns']>=1
    await ev("()=>closePanel()")
    # 보급 낙하
    r=await ev("""()=>{const D=__D,T=W111.dropT,b=Math.ceil(D()/T)*T,o={};let t=b+30e3;Date.now=()=>t;drop111Tick();const q=W111.drop.q;o.q=!!q;o.land=q&&hAt(q.x,q.z)>1;P.x=q.x;P.z=q.z+6;unstuck();t=b+60e3;drop111Tick();o.plane=!!(W111.drop.plane&&W111.drop.plane.visible);t=b+75e3;drop111Tick();o.fall=!!W111.drop.box;t=b+92e3;drop111Tick();o.s=!!W111.drop.s;o.dot=PL111.x>0;window.__t=v=>t=v;window.__b=b;return o}""");print(r);R['drop']=all(r.values())
    await w(900);await pg.screenshot(path=os.path.join(OUT,'p111_drop.jpg'),type='jpeg',quality=85)
    r=await ev("""()=>{const s=W111.drop.s;P.x=s.x;P.z=s.z+1.3;W111.op={s,t:0,x:P.x,z:P.z,hp:S.hp};boxOpen(s);const o={p:panel,got:w111Got('c','ad:'+W111.drop.ep)};S.box[s.li].c.fill(null);closePanel();drop111Tick();w111CrTick();o.dot=PL111.x<0;__t(__b+W111.dropT+1000);drop111Tick();o.next=W111.drop.ep===Math.floor(__b/W111.dropT)+1;o.left=structs.filter(q=>q.li==='ad').length;Date.now=__D;return o}""");print(r);R['dropopen']=r['p']=='box' and r['got'] and r['dot'] and r['next'] and r['left']==0
    # 랜덤 자판기
    r=await ev("""()=>{const s=W111.v[0],o={};P.x=s.x;P.z=s.z+1.35;P.rot=Math.PI;unstuck();const t=findTarget();o.lab=t&&t.lab;target=t;inp.actEdge=true;interact();inp.actEdge=false;o.panel=panel;o.n=document.querySelectorAll('[data-a="v111"]').length;S.coins=20000;renderPanel();const b=document.querySelector('[data-a="v111"]');const k=b.dataset.k;b.click();o.has=invN(k)===1;o.sold=/품절/.test($('pbody').textContent);o.diff=JSON.stringify(vendItems(100))!==JSON.stringify(vendItems(101));return o}""");print(r);R['vend']=r['lab']=='자판기' and r['panel']=='vend' and r['n']==4 and r['has'] and r['sold'] and r['diff']
    await w(400);await pg.screenshot(path=os.path.join(OUT,'p111_vend.jpg'),type='jpeg',quality=85);await ev("()=>closePanel()")
    # 집: 텐트 → 집 키트
    r=await ev("""()=>{let ok=null;for(let r=0;r<200&&!ok;r+=4)for(let a=0;a<12;a++){P.x=600+Math.cos(a*.52)*r;P.z=600+Math.sin(a*.52)*r;if(hAt(P.x,P.z)<1)continue;S.inv.kit_tent=1;setBuild('ptent');P.rot=0;const g=ghostPos();if(g.ok){ok=g;break}setBuild(null)}if(!ok)return null;placeBuild();setBuild(null);window.__h=structs.find(s=>s.own&&s.t==='ptent');return{t:!!__h,used:!S.inv.kit_tent}}""");print(r)
    await w(600);await pg.screenshot(path=os.path.join(OUT,'p111_tent.jpg'),type='jpeg',quality=85)
    await ev("()=>intEnter(__h)");await w(2200);r2=await ev("()=>({on:INT.on,btn:$('bHome').style.display})");await ev("()=>{S.inv.kit_house=1;$('bHome').click()}");await w(400);await pg.screenshot(path=os.path.join(OUT,'p111_home.jpg'),type='jpeg',quality=85)
    r3=await ev("()=>{const b=document.querySelector('[data-a=\"upgo\"]');const o={en:b&&!b.disabled,tx:$('ptabs').textContent};b&&b.click();return o}");await w(9000)
    r4=await ev("()=>({h:structs.some(s=>s.own&&s.t==='phouse'),kit:invN('kit_house'),on:INT.on})");print(r2,r3,r4);R['home']=bool(r and r['t'] and r['used'] and r2['on'] and r2['btn']=='block' and r3['en'] and r4['h'] and r4['kit']==0)
    await ev("()=>openPanel('bench')");await w(400);await pg.screenshot(path=os.path.join(OUT,'p111_home2.jpg'),type='jpeg',quality=85);await ev("()=>{closePanel();if(INT.on)intOut()}");await w(800)
    r=await ev("()=>{const h=structs.find(s=>s.own&&s.t==='phouse');P.x=h.x;P.z=h.z+3;intEnter(h);return 1}");await w(2500)
    r=await ev("()=>{const n=structs.length;S.inv.kit_stash=1;S.inv.kit_wall=1;P.rot=Math.PI;setBuild('wall');const g0=ghostPos().why;setBuild('stash');const g=ghostPos();if(g.ok)placeBuild();setBuild(null);const s=structs.find(q=>q.in&&q.own&&q.t==='stash');const o={g0,ok:g.ok,why:g.why,s:!!s};intOut();return o}");print(r);R['stashIn']=r['ok'] and r['s'] and '보관 상자만' in r['g0'];await w(800)
    # 집 털기: 가짜 이웃
    r=await ev("""()=>{const h=structs.find(s=>s.own&&s.t==='phouse');P.x=h.x+30;P.z=h.z;unstuck();R107.on=true;R107.uid='me1';R107.dbOk=true;R107.lb=R107.la=true;R107.logInit=true;const okp=Promise.resolve();R107.db={doc:()=>({set:()=>okp})};
      let g=null;for(let r=30;r<200&&!g;r+=5)for(let a=0;a<16;a++){const x=600+Math.cos(a*.39)*r,z=600+Math.sin(a*.39)*r;if(hAt(x,z)<1||nobAt(x,z,3)||mesaAt(x,z,3)||structs.some(s=>dist(s.x,s.z,x,z)<22))continue;let ok=true;const cx=(x/CELL)|0,cz=(z/CELL)|0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(objs.get((cz+j)*CN+cx+i))ok=false;if(ok){g={x:Math.round(x),z:Math.round(z)};break}}
      if(!g)return null;const hk=(g.x*10)+':'+(g.z*10);window.__g2=g;
      R107.bases.set('u2',{v:2,b:'born2',n:'이웃',T:['phouse','stash'],L:[[0,g.x*10,g.z*10,0,0,0,0,0,0],[1,5000,5000,0,2,hk,0,0,0]],st:{ammoS:100,rifle:1,fuel:3},bag:null,pw:{},ack:{},rd:{o:{},rs:0,tk:{},np:0}});R107.dirty=true;P.x=g.x;P.z=g.z+7;unstuck();return g}""");await w(1200)
    r=await ev("""()=>{const o={};const h=structs.find(s=>s.r107==='u2'&&s.t==='phouse');window.__n=h;o.h=!!h;if(!h)return o;o.lab0=sLabel(h);S.inv.ar=1;S.inv.ammoS=900;o.dmg=0;R95.shooting=1;let k=0;while(!door111Open(h)&&k++<200)r95HitStruct(h,7,h.x,h.z+2);R95.shooting=0;o.shots=k;o.open=door111Open(h);o.lab=sLabel(h);o.log=R107.log.filter(e=>e[4]==='o').length;const inv={ammoS:100,rifle:1,fuel:3};o.max=raidMax('u2',inv);return o}""");print(r)
    await w(500);await pg.screenshot(path=os.path.join(OUT,'p111_door.jpg'),type='jpeg',quality=85)
    r2=await ev("""()=>{const o={};intEnter(__n);return o}""");await w(2500)
    r2=await ev("""()=>{const o={on:INT.on};const s=structs.find(q=>q.r107==='u2'&&q.t==='stash');o.st=!!s;o.ok=s&&r107StashOk(s);const f0=invN('fuel');R107.st={s,uid:'u2'};openPanel('r107st');r107Take(['ammoS','fuel']);o.fuel=invN('fuel')-f0;o.left=raidMax('u2',r107StInv('u2'));return o}""");await w(300);await pg.screenshot(path=os.path.join(OUT,'p111_loot.jpg'),type='jpeg',quality=85)
    r3=await ev("""()=>{closePanel();intOut();const D=__D,o={};Date.now=()=>D()+11*60e3;o.sh=raidShield(raidState('u2'))>0;o.open=door111Open(__n);o.can=Object.keys(raidMax('u2',r107StInv('u2'))).length;Date.now=()=>D()+(4*60+15)*60e3;o.sh2=raidShield(raidState('u2'));Date.now=D;return o}""");print(r2,r3)
    R['raid']=bool(r.get('h') and r['open'] and '들어가기' in (r['lab'] or '') and 60<r['shots']<120 and r['log']==1 and r['max']=={'ammoS':50,'rifle':1,'fuel':2} and r2['on'] and r2['ok'] and r2['fuel']==2 and r2['left']=={'rifle':1} and r3['sh'] and not r3['open'] and r3['can']==0 and r3['sh2']==0)
    # 주인 쪽에서 받기
    r=await ev("""()=>{const o={};S.stash={ammoS:100};S.r107ack={};S.rd111=null;const n=Math.floor(Date.now()/1000);R107.acts.set('u3',{v:2,n:'도둑',L:[[1,n,'me1',S.r107born,'o','1:1'],[2,n,'me1',S.r107born,'t',{ammoS:50}]]});R107.pidx=null;r107ApplyMine();o.st=S.stash.ammoS;const d=raidMineDoc();o.rs=d.rs>0;o.o=!!d.o['1:1'];o.tk=d.tk.ammoS;return o}""");print(r);R['victim']=r=={'st':50,'rs':True,'o':True,'tk':50}
    # 쓰러지면 낚싯대만
    await ev("()=>{R107.on=false;S.inv={rod:1,pistol:1,ammoS:50,fuel:2};die()}");await w(9000)
    r=await ev("()=>({inv:S.inv,bag:S.bag&&S.bag.inv,dead:P.dead})");print(r);R['death']=r['inv']=={'rod':1} and r['bag'] and r['bag'].get('pistol')==1 and not r['dead']
    print(R);print('ALL',all(R.values()))
