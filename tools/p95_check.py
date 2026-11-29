'''95차 검사: 총 쏘는 간격(DPS 약 절반·순서) · 총알이 나무/바위/구조물에 막힘 · 설치물 체력 300(내 것·텐트·포탑·맵 것은 안 깎임) ·
 보급 상자 겹침 옮기기 · 겨울 분지 보이지 않는 벽 · 제련기(내 구역 안 밖에만 · 기름 3·석탄 2 · 광석 하나 = 5분에 주괴 둘) ·
 설치 격자 · 철거 망치 없음 → 가방 [🔨 철거] → 그 자리 보따리 · 모든 보따리 3분 · 총알 그림
 (사진 tools/out/p95_*.jpg, SHOTS=0이면 사진 없이)'''
import json,os
OUTD='tools/out';SH=os.environ.get('SHOTS','1')!='0'
async def steps(pg):
    res={}
    def ok(k,c,v=''): res[k]=bool(c);print('OK ' if c else 'BAD',k,json.dumps(v,ensure_ascii=False)[:700])
    ev=pg.evaluate
    await pg.wait_for_timeout(2500)
    # ② 총 간격 · DPS
    r=await ev('''()=>{const d=id=>{const w=WEAP[id];const n=w.pel||1;if(w.fm==='burst')return w.dmg*w.bn/((w.bn-1)*w.cd+w.bp);return w.dmg*n*(w.use&&id==='smg'?1:1)/w.cd};
      const ids=['pistol','rifle','ar','burst','smg','sniper','shotgun'];return{cd:ids.map(i=>WEAP[i].cd),dps:Object.fromEntries(ids.map(i=>[i,+d(i).toFixed(1)]))}}''')
    D=r['dps'];ok('gunCd',r['cd']==[.55,.5,.17,.1,.15,2.6,3.0] and D['smg']>D['ar']>D['rifle']>D['pistol']>D['sniper'] and D['smg']<70,r)
    # ⑤ 총알이 막힘 · 설치물 체력
    r=await ev('''()=>{DEV.on=0;const free=(dx,dz)=>{for(let t=.5;t<14;t+=.25)if(walk(P.x+dx*t,P.z+dz*t,.5,P)!==null)return false;return !r95Block(P.x,P.z,dx,dz,14)};
      let dir=null;for(let a=0;a<16&&!dir;a++){const an=a/16*Math.PI*2,dx=Math.sin(an),dz=Math.cos(an);if(free(dx,dz))dir=[dx,dz]}if(!dir)return{err:'no dir'};
      const [dx,dz]=dir,o={};const c=addStruct({t:'crate_sq',x:P.x+dx*6,z:P.z+dz*6,r:0,own:0});o.hp0=c.hp;
      R95.shooting=1;const t=hitscan(P.x,P.z,dx,dz,20,10);R95.shooting=0;o.t=+t.toFixed(2);o.hp1=c.hp;
      R95.shooting=1;for(let i=0;i<40&&structs.includes(c);i++)hitscan(P.x,P.z,dx,dz,20,10);R95.shooting=0;o.gone=!structs.includes(c);
      const m=addStruct({t:'crate_sq',x:P.x+dx*6,z:P.z+dz*6,r:0,own:1});R95.shooting=1;hitscan(P.x,P.z,dx,dz,20,10);R95.shooting=0;o.own=m.hp;
      DEV.on=1;R95.shooting=1;hitscan(P.x,P.z,dx,dz,20,10);R95.shooting=0;DEV.on=0;o.ownDev=m.hp;removeStruct(m);
      const tn=addStruct({t:'ptent',x:P.x+dx*9,z:P.z+dz*9,r:0,own:0});o.tent=r95Breakable(tn);removeStruct(tn);
      o.turret=r95Breakable({t:'turret'});o.hpBuilds=['fence','wall','gate','sign','lamp','chair','smelter','stash'].filter(k=>BUILDS[k]).map(k=>BUILDS[k].hp);o.tentHp=BUILDS.ptent.hp;
      /* 나무·바위 */
      let tree=null,rock=null;for(const ob of objs.values()){if(ob.re>0)continue;const d=dist(P.x,P.z,ob.x,ob.z);if(d<4||d>140)continue;const T=OBJT[ob.t];if(!T.r)continue;const ddx=(ob.x-P.x)/d,ddz=(ob.z-P.z)/d,B=r95Block(P.x,P.z,ddx,ddz,d+2);
        if(B&&B.o===ob){if(ob.t===3&&!rock)rock={d:+d.toFixed(1),t:+B.t.toFixed(1)};else if(ob.t!==3&&!tree)tree={d:+d.toFixed(1),t:+B.t.toFixed(1)}}if(tree&&rock)break}
      o.tree=tree;o.rock=rock;return o}''')
    ok('bulletStruct',r.get('hp0')==300 and r.get('t',99)<6 and r.get('hp1')==290 and r.get('gone') and r.get('own')==300 and r.get('ownDev')==290,r)
    ok('notBreakable',r.get('tent')==False and r.get('turret')==False and r.get('tentHp',0)>=1e9 and all(h==300 for h in r.get('hpBuilds',[])),r)
    ok('bulletTreeRock',r.get('tree') and r['tree']['t']<r['tree']['d'] and r.get('rock') and r['rock']['t']<r['rock']['d'],r)
    # ③ 보급 상자
    r=await ev('''()=>{const crates=structs.filter(s=>s.t==='supply'||s.t==='chest'||s.t==='spsupply'),skip=new Set(crates.map(s=>s.m).filter(Boolean)),bad=[];
      for(const [li] of R95.moved){const c=structs.find(s=>s.li===li);if(!c){bad.push([li,'gone']);continue}const ms=r95Meshes(c.x,c.z,4,skip),d=sdef(c);
        if(r95Occ(ms,c.x,c.z,c.m.position.y,c.r,(d.bx||.45)+.3,(d.bz||.45)+.3))bad.push([li,'occ'])}
      const ar=structs.filter(s=>/^sx94a_/.test(s.li)).map(s=>s.yo);return{moved:R95.moved,bad,ar}}''')
    ok('supplyFix',all(m[1] for m in r['moved']) and not r['bad'] and all(y and y>.1 for y in r['ar']),r)
    # ④ 겨울 분지 벽
    r=await ev('''()=>{const X=SPSUP.x,Z=SPSUP.z,bad=[];for(const s of structs){if(Math.hypot(s.x-X,s.z-Z)>24)continue;if(!(s.t==='iblk'||(/^pb_/.test(s.t)&&DECO[s.t].bz>.39&&DECO[s.t].bz<.41&&DECO[s.t].bx>.5)))continue;
       const d=DECO[s.t],c=Math.cos(s.r),sn=Math.sin(s.r),W=(lx,lz)=>[s.x+lx*c+lz*sn,s.z-lx*sn+lz*c];let mn=9;for(let u=-.9;u<=.91;u+=.3){const a=W(u*d.bx,d.bz+.5),b=W(u*d.bx,-d.bz-.5);mn=Math.min(mn,Math.abs(stepY(...a)-stepY(...b)))}
       if(mn<.3)bad.push([+(s.x-X).toFixed(1),+(s.z-Z).toFixed(1),+mn.toFixed(2)])}return{cut:CW95.cut.length,bad}}''')
    ok('craterWalls',r['cut']>=8 and len(r['bad'])==0,r)
    # ⑥ 제련기
    r=await ev('''()=>{DEV.on=0;const o={};let tx=null,tz=null;for(let a=0;a<24&&tx===null;a++){const an=a/24*Math.PI*2;for(const R of[30,45,60]){const x=P.x+Math.sin(an)*R,z=P.z+Math.cos(an)*R;
        if(hAt(x,z)>.9&&!nobAt(x,z)&&!structs.some(s=>dist(s.x,s.z,x,z)<22)){tx=x;tz=z;break}}}if(tx===null)return{err:'no spot'};
      const tn=addStruct({t:'ptent',x:tx,z:tz,r:0,own:1});o.inZone=zoneWhy('smelter',tx+3,tz+6,0,1);o.outZone=zoneWhy('smelter',tx+40,tz+40,0,1);
      INT.on=1;o.indoor=zoneWhy('smelter',tx+3,tz+6,0,1);INT.on=0;o.kit=!!ITEMS.kit_smelter&&ITEMS.kit_smelter.b==='smelter';
      const s=addStruct({t:'smelter',x:tx+3,z:tz+6,r:0,own:1});o.hp=s.hp;o.label=sLabel(s);SM95.cur=s;const st=sm95St(s);
      give('coal',1);give('fuel',1);sm95Act('sm95f',{dataset:{k:'coal'}});o.fuCoal=st.fu;sm95Act('sm95f',{dataset:{k:'fuel'}});o.fuBoth=st.fu;
      const b0=invN('bar_iron');give('ore_iron',3);sm95Act('sm95o',{dataset:{k:'ore_iron',n:'all'}});o.q=st.q.length;o.running=!!st.t0;o.label2=sLabel(s);
      st.t0-=SM95.T-1000;sm95Run(st,Date.now());o.before=Object.assign({},st.out);st.t0-=2*SM95.T+1000;sm95Run(st,Date.now());o.out=Object.assign({},st.out);o.fuLeft=st.fu;
      sm95Act('sm95c',{dataset:{}});o.got=invN('bar_iron')-b0;o.empty=!Object.keys(st.out).length;
      give('coal',1);sm95Act('sm95f',{dataset:{k:'coal'}});give('ore_gold',1);sm95Act('sm95o',{dataset:{k:'ore_gold',n:'1'}});
      R95.demo=1;const g0=invN('ore_gold');removeStruct(s);R95.demo=0;o.refund=invN('ore_gold')-g0;removeStruct(tn);return o}''')
    ok('smelterZone',r.get('inZone')=='' and r.get('outZone') and r.get('indoor') and r.get('kit'),r)
    ok('smelterRun',r.get('fuCoal')==2 and r.get('fuBoth')==5 and r.get('q')==3 and r.get('running') and r.get('before')=={} and r.get('out')=={'bar_iron':6} and r.get('fuLeft')==2 and r.get('got')==6 and r.get('empty') and r.get('refund')==1 and r.get('hp')==300,r)
    # ⑦ 격자
    r=await ev('''()=>{const o={};const g0=grid95;bmode='crate_sq';BPIN.on=true;BPIN.x=Math.floor(P.x)+.37;BPIN.z=Math.floor(P.z)+.71;
      for(const g of[0,.5,1,2]){grid95=g;const p=ghostPos();o[g]=[+(p.x%Math.max(g,1e-9)).toFixed(3),+(p.z%Math.max(g,1e-9)).toFixed(3),+p.x.toFixed(2),+p.z.toFixed(2)]}
      grid95=g0;BPIN.on=false;bmode=null;setBuild('crate_sq');o.btn=!!document.querySelector('#bbar [data-b="grid95"]');setBuild(null);return o}''')
    snap=all(abs(r[k][0])<1e-6 or abs(abs(r[k][0])-float(k))<1e-6 for k in ('0.5','1','2'))
    ok('grid',snap and r['btn'],r)
    # ⑧ 철거 망치 없음 · 가방 철거 → 보따리
    r=await ev('''()=>{const o={};o.noHammer=!ITEMS.dhammer&&!WEAP.dhammer&&!!REMOVED.n.dhammer;openPanel('bag');o.tab=!!document.querySelector('#ptabs [data-a="demo95"]');
      document.querySelector('#ptabs [data-a="demo95"]').click();o.mode=bmode;o.panel=panel;
      const x=P.x+Math.sin(P.rot)*2,z=P.z+Math.cos(P.rot)*2;const c=addStruct({t:'crate_sq',x,z,r:0,own:1,kit:1});const n0=drops.length,w0=invN('wood'),k0=invN('kit_crate_sq');placeBuild();
      o.removed=!structs.includes(c);const d=drops[drops.length-1];o.newDrop=drops.length-n0;o.at=d?+dist(d.x,d.z,x,z).toFixed(2):null;o.items=d?d.items:null;o.life=d?d.life:null;o.bag=[invN('wood')-w0,invN('kit_crate_sq')-k0];setBuild(null);
      /* 모든 보따리 3분 */
      bagSack({wood:1},0,1);const q=drops[drops.length-1];o.sackLife=q.life;q.t=179;updEnv(.016);o.alive179=drops.includes(q);q.t=181;
      for(let i=0;i<3;i++)try{updDrops&&updDrops(.016)}catch(e){}return o}''')
    ok('demoBundle',r['noHammer'] and r['tab'] and r['mode']=='demo' and r['removed'] and r['newDrop']==1 and r['at'] is not None and r['at']<.01 and r['life']==180 and r['bag']==[0,0],r)
    await pg.wait_for_timeout(600)
    r2=await ev('''()=>({n:drops.filter(d=>d.t>180).length,lifes:[...new Set(drops.map(d=>d.life))]})''')
    ok('bundle3min',r['sackLife']==180 and r['alive179'] and r2['n']==0 and r2['lifes'] in ([180],[]),[r['sackLife'],r2])
    # ① 총알 그림
    r=await ev('''()=>{give('ammoS',30);const o={};S.quick[S.sel]='pistol';S.inv.pistol=Math.max(S.inv.pistol||0,1);if(typeof weapon==='function')try{weapon()}catch(e){}
      o.n0=R95.shotN||0;P.cd=0;inp.fire=1;attack();inp.fire=0;return o}''')
    await pg.wait_for_timeout(400)
    r2=await ev("()=>({n:R95.shotN||0,shot:R95.shot,lines:TR95.pool.length})")
    ok('tracer',r2['n']>r['n0'] and r2['shot']==[95,3.2,0.075] and r2['lines']>=1,[r,r2])
    if SH:
        await ev('''()=>{DEV.on=0;const a=P.rot,x=P.x+Math.sin(a)*3,z=P.z+Math.cos(a)*3;addStruct({t:'smelter',x,z,r:0,own:1});const s=structs[structs.length-1];if(s.m&&s.m.userData.fire95)s.m.userData.fire95.visible=true}''')
        await pg.wait_for_timeout(500);await pg.screenshot(path=f'{OUTD}/p95_smelter.jpg',quality=80,type='jpeg')
        await ev('''()=>{const X=SPSUP.x,Z=SPSUP.z;P.x=X-4;P.z=Z-4;P.y=groundY(P.x,P.z);DEV.on=0}''');await pg.wait_for_timeout(900)
        await pg.screenshot(path=f'{OUTD}/p95_crater.jpg',quality=80,type='jpeg')
        for li in ['s14_4','s15_2','s16_2']:
            await ev(f'''()=>{{const c=structs.find(s=>s.li==='{li}');if(c){{P.x=c.x;P.z=c.z+3;P.y=groundY(P.x,P.z)}}}}''');await pg.wait_for_timeout(800)
            await pg.screenshot(path=f'{OUTD}/p95_sup_{li}.jpg',quality=80,type='jpeg')
    errs=await ev('()=>window.__errs||[]')
    print('ALL',all(res.values()),[k for k,v in res.items() if not v])
