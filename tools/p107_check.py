'''107차 같이 하기 — 나가도 집 그대로·약탈·쓰러진 가방 줍기 검사.
페이지마다 ?who=A 처럼 이름을 붙여 저장(localStorage)을 따로 쓰고, db·user·room 은 흉내(BroadcastChannel + 같은 브라우저 저장)로 이어요.
사용: python3 tools/p107_check.py   (SHOTS=0이면 사진 없이, FAKE=40 가짜 기지 수, CHROME=경로)
보는 것: A가 지은 것(텐트·울타리·보관함·집·포탑·발전기·집 안 상자·쓰러진 가방)이 db 기지에 저장(비밀번호는 해시만) →
B 화면에 보임·부딪힘·라벨 → A가 꺼져도·B가 다시 켜도 그대로 → A가 없는 동안 B가 울타리를 총으로 부숨·텐트 구역 철거·보관함 털기·가방 줍기·
집 비밀번호(틀리면 안 열림·맞으면 들어감·안에서 놓기 막힘)·남의 포탑에 맞음·포탑 기절 → B가 다시 켜도 부서진 그대로 →
A가 다시 들어오면 내 기지에 반영(설치물 없어짐·보관함/가방 빠짐·알림)·ack → B의 약탈 줄 지움 → room 같이 켜도 겹쳐 안 보임 →
보기 권한(C)은 약탈 못 함 → 가짜 기지 여럿일 때 계산 시간·150m 밖은 안 만듦, 오류 없음.'''
import asyncio,os,sys,time,json,subprocess,re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=os.path.join(ROOT,'tools','out');os.makedirs(OUT,exist_ok=True)
from playwright.async_api import async_playwright
SHOTS=os.environ.get('SHOTS','1')!='0';FAKE=int(os.environ.get('FAKE','40'))
RSTUB=re.search(r"STUB=r'''(.*?)'''",open(os.path.join(ROOT,'tools','p106_check.py'),encoding='utf-8').read(),re.S).group(1)
DSTUB=r'''
(()=>{const u=new URL(location.href),who=u.searchParams.get('who')||'',ro=u.searchParams.get('ro')==='1';
 const SP=Storage.prototype,gi=SP.getItem,si=SP.setItem,ri=SP.removeItem;
 window.__raw107={get:k=>gi.call(localStorage,k),set:(k,v)=>si.call(localStorage,k,v)};
 if(who){SP.getItem=function(k){return gi.call(this,who+'|'+k)};SP.setItem=function(k,v){return si.call(this,who+'|'+k,v)};SP.removeItem=function(k){return ri.call(this,who+'|'+k)}}
 const bc=new BroadcastChannel('db107'),subs=new Set();
 const load=()=>{try{return JSON.parse(gi.call(localStorage,'__db107')||'{}')}catch(e){return{}}};const keep=o=>si.call(localStorage,'__db107',JSON.stringify(o));
 const deliver=()=>{for(const f of [...subs])try{f()}catch(e){console.error(e)}};bc.onmessage=()=>setTimeout(deliver,5);window.__db107deliver=()=>{deliver();bc.postMessage(1)};
 const mk=(p,d)=>Object.freeze({id:p.split('/').pop(),exists:d!=null,data:()=>d==null?undefined:JSON.parse(JSON.stringify(d)),metadata:{fromCache:false,hasPendingWrites:false}});
 window.__db107st={sets:0,bytes:0,max:0};
 const db={doc(path){if(path.split('/').length%2)throw new TypeError('doc path');return{id:path.split('/').pop(),path,get:()=>Promise.resolve(mk(path,load()[path])),
   set(d){if(ro)return Promise.reject({code:'invalid_argument',message:'view only'});const sg=path.split('/');if((sg[0]==='bases'||sg[0]==='acts')&&sg[1]!=='u'+who)return Promise.reject({code:'invalid_argument',message:'not self'});
    const js=JSON.stringify(d);if(js.length>262144)return Promise.reject({code:'invalid_argument',message:'big'});const o=load();o[path]=JSON.parse(js);keep(o);const S=window.__db107st;S.sets++;S.bytes+=js.length;S.max=Math.max(S.max,js.length);bc.postMessage(1);setTimeout(deliver,5);return Promise.resolve()},
   update(d){return this.get().then(s=>s.exists?this.set(Object.assign(s.data(),d)):Promise.reject({code:'invalid_argument'}))},delete(){const o=load();delete o[path];keep(o);bc.postMessage(1);setTimeout(deliver,5);return Promise.resolve()},
   acquire(q){return ro?Promise.reject({code:'invalid_argument'}):window.__acq107(path,q.holder,q.ttlMs||30000).then(a=>({acquired:a}))},
   onSnapshot(next){const f=()=>next(mk(path,load()[path]));subs.add(f);setTimeout(f,10);return()=>subs.delete(f)}}},
  collection(cp){return{path:cp,doc:id=>db.doc(cp+'/'+id),onSnapshot(next){const f=()=>{const o=load(),docs=Object.keys(o).filter(k=>k.split('/').length===2&&k.startsWith(cp+'/')).sort().map(k=>mk(k,o[k]));
     next({docs,size:docs.length,empty:!docs.length,docChanges:()=>[],metadata:{fromCache:false,hasPendingWrites:false}})};subs.add(f);setTimeout(f,10);return()=>subs.delete(f)}}}};
 const user={id:()=>Promise.resolve(who?'u'+who:null),can:()=>Promise.resolve(!ro),isOwner:()=>Promise.resolve(false),canEdit:()=>Promise.resolve(false)};
 window.claude={use:n=>Promise.resolve(n==='db'?db:n==='user'?user:n==='room'&&window.__mkRoom106?window.__mkRoom106('t107',who||'x'):null)};
})();
'''
async def boot(c,errs,tag,q):
    pg=await c.new_page();pg.set_default_timeout(120000)
    pg.on('console',lambda m: errs.append(tag+' '+m.text[:300]) if m.type=='error' and 'GPU stall' not in m.text else None)
    pg.on('pageerror',lambda e: errs.append(tag+' PAGE '+str(e)[:400]))
    await pg.add_init_script(RSTUB+DSTUB)
    await pg.goto('http://localhost:8765/index.html?'+q);await play(pg);return pg
async def play(pg):
    await pg.wait_for_selector('#title:not(.hide)',timeout=180000);await pg.wait_for_timeout(600)
    await pg.evaluate("()=>{window.__toasts=[];const _t=toast;toast=function(s){__toasts.push(String(s));return _t.apply(this,arguments)}}")
    if await pg.evaluate("()=>!$('tCont').classList.contains('hide')"):await pg.click('#tCont')
    else:await pg.click('#tNew')
    await pg.wait_for_function("()=>mode==='play'",timeout=180000);await pg.wait_for_timeout(2500)
    await pg.evaluate("()=>{DEV.on=false;P.inv=0}")
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8765','--directory',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);R={};errs=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
            c=await b.new_context(viewport={'width':880,'height':400},device_scale_factor=1,has_touch=True,is_mobile=True)
            LS={}
            def acq(k,h,ttl):
                v=LS.get(k);n=time.time()*1000
                if v and v[0]!=h and v[1]>n:return False
                LS[k]=(h,n+ttl);return True
            await c.expose_function('__acq107',acq)
            try:
              await body(c,R,errs)
            except Exception as ex:
              import traceback;R['EXC']=traceback.format_exc()[-900:];R['errs']=errs[:10]
            await b.close()
    finally: srv.kill()
    oks=[k for k in R if k.endswith('_ok')];R['ALL']=all(R[k] for k in oks) and not errs and 'EXC' not in R
    for k,v in R.items():print(k,json.dumps(v,ensure_ascii=False) if not isinstance(v,str) else v)
async def put(pg,x,z):await pg.evaluate(f"()=>{{if(INT.on)intOut();P.x={x};P.z={z};P.rot=0;P.auto=null;updCamera(0,P.x,groundY(P.x,P.z),P.z,true)}}")
async def body(c,R,errs):
    A=await boot(c,errs,'A','who=A');Bp=await boot(c,errs,'B','who=B')
    R['on']=await A.evaluate("()=>({on:R107.on,uid:R107.uid,born:S.r107born||null})")
    # A: 텐트·울타리 셋·보관함·집·포탑·발전기·집 안 상자·쓰러진 가방
    sp=await A.evaluate("""()=>{const good=(x,z)=>{for(let i=-9;i<=9;i+=1.5)for(let j=-7;j<=13;j+=1.5){if(hAt(x+i,z+j)<1.04||onDock(x+i,z+j)||waterDepth(x+i,z+j)>0||walk(x+i,z+j,.6,P)!==null)return false}return!PORT_SAFE.some(q=>dist(q[0],q[1],x,z)<q[2]+40)&&!structs.some(s=>dist(s.x,s.z,x,z)<24)&&!NOB.some(n=>dist(n.x,n.z,x,z)<n.r+12)};
      for(let r=0;r<420;r+=6)for(let a=0;a<6.28;a+=.35){const x=480+Math.cos(a)*r,z=520+Math.sin(a)*r;if(!good(x,z))continue;for(let b=0;b<6.28;b+=.5){const hx=x+Math.cos(b)*42,hz=z+Math.sin(b)*42;if(good(hx,hz))return{x,z,hx,hz}}}return null}""")
    R['spot']=sp
    setup=await A.evaluate("""(sp)=>{const ad=o=>{const s=addStruct(Object.assign({r:0,own:1},o));return s};
      const T=ad({t:'pfarm',x:sp.x,z:sp.z,at:Date.now()+864e5}),F1=ad({t:'fence',x:sp.x-3,z:sp.z+5}),F3=ad({t:'fence',x:sp.x+3,z:sp.z+5}),ST1=ad({t:'stash',x:sp.x+4.5,z:sp.z+1});
      const H=ad({t:'phouse',x:sp.hx,z:sp.hz});const F2=ad({t:'fence',x:sp.hx+5,z:sp.hz+6}),TU=ad({t:'turret',x:sp.hx-5,z:sp.hz+6}),G=ad({t:'gen',x:sp.hx+5,z:sp.hz-1.5});G.fe=Date.now()+3600e3;
      const ix=INT.x+1.5,iz=INT.z-1,ST2=ad({t:'stash',x:ix,z:iz,in:1,hk:homeKey(H),yo:INT.y-hAt(ix,iz)});if(ST2.m)ST2.m.visible=false;
      S.np111=0;S.stash={ammoS:30,fuel:12};S.hpw=S.hpw||{};S.hpw[homeKey(H)]={pw:'123456',v:1};S.bag={x:sp.x+8,z:sp.z-4,inv:{kit_wall:5,ammoS:20}};placeBag();
      pw82Solve();save();P.x=sp.x;P.z=sp.z+9;return{tu:TU.pw||0,hk:homeKey(H),n:structs.filter(s=>s.own).length}}""",sp)
    R['setup']=setup
    await A.wait_for_timeout(5000)
    st=await A.evaluate("""()=>{const o=JSON.parse(__raw107.get('__db107')||'{}'),B=o['bases/uA'];if(!B)return{none:1,dbOk:R107.dbOk,lb:R107.lb,la:R107.la};const js=JSON.stringify(B);
      return{L:B.L.length,T:B.T,st:B.st,bag:!!B.bag&&B.bag.i,pw:Object.values(B.pw||{}).map(p=>[p[0].length,p[1].length,p[2]]),plain:js.includes('123456'),b:B.b,n:B.n,dbOk:R107.dbOk,turPe:B.L.filter(q=>B.T[q[0]]==='turret').map(q=>q[8]>Date.now()/1000),in:B.L.filter(q=>q[4]&2).length,size:js.length}}""")
    R['saved']=st;R['saved_ok']=not st.get('none') and st['L']>=9 and st['st']=={'ammoS':30,'fuel':12} and st['bag']=={'kit_wall':5,'ammoS':20} and st['pw']==[[16,32,1]]*2 and not st['plain'] and st['dbOk'] is True and st['turPe']==[True] and st['in']==1
    # B 가 A 기지 앞으로
    await put(Bp,sp['x']+1,sp['z']+10);await Bp.wait_for_timeout(1800)
    SEE="""()=>{const M=R107.rend.get('uA');const L=M?[...M.values()]:[];const f=t=>L.filter(s=>s.t===t);const H=f('phouse')[0],st=L.filter(s=>s.t==='stash'),bag=R107.bags.get('uA');
      const out=st.find(s=>!s.in),F=f('fence');return{n:L.length,types:L.map(s=>s.t).sort().join(','),pw:H?String(H.pw91).slice(0,2):null,stashLab:out?sLabel(out):null,bag:bag?sLabel(bag):null,
       demo:F.map(s=>canDemo(s)),block:F.length?inStruct(F[0],F[0].x,F[0].z,.2):null,by:F[0]&&F[0].by,houseLab:H?(()=>{const x0=P.x,z0=P.z;P.x=H.x;P.z=H.z+3.2;const l=sLabel(H);P.x=x0;P.z=z0;return l})():null}}"""
    s1=await Bp.evaluate(SEE);R['seeB']=s1
    R['see_ok']=s1['n']==9 and s1['pw']=='h:' and s1['stashLab']=='📦 보관함 털기' and s1['bag'] and '가방 줍기' in s1['bag'] and s1['demo'].count(True)==0 and s1['block'] is True and s1['houseLab']=='🔒 들어가기'
    if SHOTS:await Bp.screenshot(path=os.path.join(OUT,'p107_see.jpg'),type='jpeg',quality=85)
    # A 가 나가요 → B 에는 그대로 → B 가 다시 켜도 그대로
    await A.close();await Bp.wait_for_timeout(2500)
    s2=await Bp.evaluate(SEE);R['afterAleft']=s2['n']
    await Bp.reload();await play(Bp);await put(Bp,sp['x']+1,sp['z']+10);await Bp.wait_for_timeout(2500)
    s3=await Bp.evaluate(SEE);R['afterBreload']=s3['n']
    R['persist_ok']=s2['n']==9 and s3['n']==9
    # 약탈 ① 울타리 총으로 부수기(텐트 구역 앞 왼쪽)
    r1=await Bp.evaluate("""()=>{const M=R107.rend.get('uA'),F=[...M.values()].filter(s=>s.t==='fence').sort((a,b)=>a.x-b.x),F1=F[0];const h0=F1.hp;R95.shooting=true;try{r95HitStruct(F1,120,F1.x,F1.z);var h1=F1.hp;r95HitStruct(F1,200,F1.x,F1.z)}finally{R95.shooting=false}
      return{h0,h1,gone:!structs.includes(F1),log:R107.log.map(e=>e[4]+':'+e[5])}}""")
    R['shoot']=r1;R['shoot_ok']=r1['h0']==300 and r1['h1']==180 and r1['gone'] and len(r1['log'])==1 and r1['log'][0].startswith('x:fence@')
    # ② 집 문을 총으로 부수기 → 비밀번호 없이 들어가기
    r2=await Bp.evaluate("()=>{const H=[...R107.rend.get('uA').values()].find(s=>s.t==='phouse');let n=0;R95.shooting=true;try{while(!door111Open(H)&&n<200){r95HitStruct(H,12,H.x,H.z+2);n++}}finally{R95.shooting=false}return{n,open:door111Open(H),lab:sLabel(H),still:structs.includes(H),log:R107.log.length}}")
    R['door']=r2;R['door_ok']=r2['n']==50 and r2['open'] and '들어가기' in r2['lab'] and r2['still'] and r2['log']==2
    # ③ 보관함 털기
    await put(Bp,sp['x']+4.5,sp['z']+2.3)
    await Bp.evaluate("()=>{const st=[...R107.rend.get('uA').values()].find(s=>s.t==='stash'&&!s.in);R107.st={s:st,uid:'uA'};openPanel('r107st')}")
    await Bp.wait_for_timeout(300);t0=await Bp.evaluate("()=>$('pbody').textContent")
    await Bp.click('[data-a=r107all]');await Bp.wait_for_timeout(300)
    r3=await Bp.evaluate("()=>({fuel:S.inv.fuel||0,ammoS:S.inv.ammoS||0,txt:$('pbody').textContent.slice(0,60),log:R107.log.map(e=>e[4])})")
    if SHOTS:await Bp.screenshot(path=os.path.join(OUT,'p107_stash.jpg'),type='jpeg',quality=85)
    await Bp.evaluate("()=>closePanel()")
    R['stash']=r3;R['stash_ok']=('탄알' in t0) and r3['fuel']==6 and r3['ammoS']>=15 and '다 가져갔어요' in r3['txt'] and r3['log'][-1]=='t'
    # ④ 쓰러진 가방 줍기
    r4=await Bp.evaluate("""()=>{const s=R107.bags.get('uA');if(!s)return{none:1};const a0=S.inv.ammoS||0;P.x=s.x;P.z=s.z+.8;r107TakeBag(s);return{ammo:(S.inv.ammoS||0)-a0,gone:!R107.bags.has('uA'),log:R107.log.map(e=>e[4])}}""")
    R['bag']=r4;R['bag_ok']=r4.get('ammo')==20 and r4.get('gone') and r4['log'][-1]=='g'
    # ⑤ 집 비밀번호(부서진 문은 10분 동안 그냥 들어가지니 닫힌 것으로 두고 확인)
    await Bp.evaluate("()=>{window.__do=door111Open;door111Open=()=>false}")
    await put(Bp,sp['hx'],sp['hz']+3.4)
    await Bp.evaluate("()=>{const H=[...R107.rend.get('uA').values()].find(s=>s.t==='phouse');intEnter(H)}");await Bp.wait_for_timeout(300)
    k1=await Bp.evaluate("()=>panel");
    await Bp.evaluate("()=>{PW91.buf='000000'}");await Bp.click('[data-a=pw91ok]');await Bp.wait_for_timeout(1200)
    wrong=await Bp.evaluate("()=>({int:INT.on,panel,t:__toasts.slice(-1)[0]})")
    home0=await Bp.evaluate("()=>JSON.stringify(S.home)")
    await Bp.evaluate("()=>{PW91.buf='123456'}");await Bp.click('[data-a=pw91ok]');await Bp.wait_for_timeout(2600)
    inside=await Bp.evaluate("""()=>{const H=[...R107.rend.get('uA').values()].find(s=>s.t==='phouse'),st2=[...R107.rend.get('uA').values()].find(s=>s.t==='stash'&&s.in);S.inv.kit_stash=1;P.rot=Math.PI;setBuild('stash');const g=ghostPos();setBuild(null);
      return{int:INT.on,isH:INT.s===H,vis:!!(st2&&st2.m&&st2.m.visible),lab:st2?sLabel(st2):null,place:g.ok,why:g.why||'',home:JSON.stringify(S.home)}}""")
    if SHOTS:await Bp.screenshot(path=os.path.join(OUT,'p107_inside.jpg'),type='jpeg',quality=85)
    R['pw']={'kp':k1,'wrong':wrong,'inside':inside}
    R['pw_ok']=k1=='pw91' and not wrong['int'] and '틀렸' in (wrong['t'] or '') and inside['int'] and inside['isH'] and inside['vis'] and inside['lab']=='📦 보관함 털기' and not inside['place'] and ('다른 사람 집' in inside['why']) and inside['home']==home0
    await Bp.evaluate("()=>{intOut();door111Open=__do}");await Bp.wait_for_timeout(1500)
    # ⑥ 남의 포탑 — 사거리 안이면 맞고, 총으로 맞히면 기절
    await put(Bp,sp['hx']-5,sp['hz']+11);await Bp.evaluate("()=>{S.hp=100;P.inv=0}");await Bp.wait_for_timeout(2200)
    t1=await Bp.evaluate("()=>{const T=R107.turs[0];return{hp:S.hp,n:R107.turs.length,pe:T?T.pe107>Date.now():null}}")
    await Bp.evaluate("()=>{const T=R107.turs[0];R95.shooting=true;try{for(let i=0;i<3;i++)r95HitStruct(T,50,T.x,T.z)}finally{R95.shooting=false}S.hp=100}");await Bp.wait_for_timeout(1800)
    t2=await Bp.evaluate("()=>{const T=R107.turs[0];return{hp:S.hp,stun:T?Math.round(T.stun):0,still:T?structs.includes(T):false,log:R107.log.length}}")
    R['turret']=[t1,t2];R['turret_ok']=t1['n']==1 and t1['pe'] and t1['hp']<100 and t2['stun']>50 and t2['hp']==100 and t2['still'] and t2['log']==4
    # B 다시 켜도 부서진 그대로
    await Bp.reload();await play(Bp);await put(Bp,sp['x']+1,sp['z']+10);await Bp.wait_for_timeout(2500)
    s4=await Bp.evaluate(SEE+"")
    acts=await Bp.evaluate("()=>{const o=JSON.parse(__raw107.get('__db107')||'{}');const a=o['acts/uB'];return a?a.L.map(e=>e[4]):null}")
    R['afterRaid']={'see':{k:s4[k] for k in('n','types','stashLab','bag')},'acts':acts}
    R['raidpersist_ok']=s4['n']==8 and s4['bag'] is None and acts==['x','o','t','g']
    # A 가 다시 들어와요 → 내 기지에 반영
    A2=await boot(c,errs,'A2','who=A');await A2.wait_for_timeout(3500)
    a2=await A2.evaluate("""()=>({fence:structs.filter(s=>s.own&&s.t==='fence').length,stash:S.stash,bag:S.bag,ack:S.r107ack,toasts:__toasts.filter(t=>t.includes('🏚')),house:structs.filter(s=>s.own&&s.t==='phouse').length})""")
    R['ownerBack']=a2;R['owner_ok']=a2['fence']==2 and a2['stash']=={'ammoS':15,'fuel':6} and a2['bag'] is None and 'uB' in (a2['ack'] or {}) and len(a2['toasts'])==1 and '문을 부쉈어요' in a2['toasts'][0] and '설치물 1개' in a2['toasts'][0] and '보관함에서 21개' in a2['toasts'][0] and '가방에서 25개' in a2['toasts'][0] and a2['house']==1
    for _ in range(20):
        await Bp.wait_for_timeout(700)
        if await Bp.evaluate("()=>{const o=JSON.parse(__raw107.get('__db107')||'{}');return R107.log.length===0&&o['acts/uB']&&o['acts/uB'].L.length===0}"):break
    pr=await Bp.evaluate("()=>{const o=JSON.parse(__raw107.get('__db107')||'{}');const B=o['bases/uA'];return{dirty:R107.logDirty,wA:R107.wA,na:Math.round(R107.nextA-performance.now()),init:R107.logInit,dbOk:R107.dbOk,log:R107.log.length,acts:(o['acts/uB']||{}).L?o['acts/uB'].L.length:null,ackB:B&&B.ack&&B.ack.uB>0,L:B&&B.L.length}}")
    s5=await Bp.evaluate(SEE);R['prune']=pr;R['afterAck']=s5['n']
    R['prune_ok']=pr['log']==0 and pr['acts']==0 and pr['ackB'] and s5['n']==8
    # room 같이 켜도 겹쳐 안 보임(106차 presence 대신 db)
    rm=await Bp.evaluate("()=>({r106:R106.on,peers:[...R106.peers.values()].filter(r=>r.ok).map(r=>({nm:r.nm,bd:r.pres&&r.pres.bd,u:r.pres&&r.pres.u})),bs:[...R106.bs.keys()],dup:structs.filter(s=>s.r106&&!s.r107).length})")
    R['room']=rm;R['room_ok']=rm['r106'] and any(p['u']=='uA' and p['bd']==1 for p in rm['peers']) and rm['dup']==0
    # 같은 순간에 두 사람이 열면 한 명만(112차): 같이 켠 방으로 / db 로만
    async def both(k,ep):
        import asyncio as aio
        return await aio.gather(*[q.evaluate(f"()=>claim112('{k}',{ep})") for q in (A2,Bp)])
    c1=[await both('c-t%d'%i,7) for i in range(3)]
    for q in (A2,Bp):await q.evaluate("()=>{window.__o106=R106.on;R106.on=false}")
    c2=[await both('c-u%d'%i,7) for i in range(4)];late=await A2.evaluate("()=>claim112('c-u0',7)"),await Bp.evaluate("()=>claim112('c-u0',7)");nxt=await A2.evaluate("()=>claim112('c-u0',8)")
    for q in (A2,Bp):await q.evaluate("()=>{R106.on=window.__o106}")
    le=await A2.evaluate("()=>new Promise(r=>lease112('s-uX',()=>r('open'),()=>true))");lb=await Bp.evaluate("()=>{const n=__toasts.length;let o=0;lease112('s-uX',()=>{o=1},()=>true);return new Promise(r=>setTimeout(()=>r([o,__toasts.slice(n)]),600))}")
    R['claim']=[c1,c2,late,nxt,le,lb];R['claim_ok']=all(sorted(x)==['lost','ok'] for x in c1+c2) and sorted(late)==['lost','ok'] and le=='open' and lb[0]==0
    # 보기 권한(C): 약탈 못 함
    C=await boot(c,errs,'C','who=C&ro=1');await put(C,sp['hx']+5,sp['hz']+8);await C.wait_for_timeout(2500)
    cv=await C.evaluate("""()=>{const M=R107.rend.get('uA');const L=M?[...M.values()]:[];const F=L.find(s=>s.t==='fence');if(!F)return{n:L.length,dbOk:R107.dbOk};const h0=F.hp;R95.shooting=true;try{r95HitStruct(F,400,F.x,F.z)}finally{R95.shooting=false}
      return{n:L.length,dbOk:R107.dbOk,hp:F.hp===h0,still:structs.includes(F),demo:canDemo(F),log:R107.log.length,warn:__toasts.some(t=>t.includes('참여'))}}""")
    R['viewer']=cv;R['viewer_ok']=cv.get('dbOk') is False and cv.get('still') and cv.get('hp') and cv.get('demo') is False and cv.get('log')==0 and cv['n']==8
    await C.close()
    # 가짜 기지 여럿 — 계산 시간, 150m 밖은 안 만듦
    pf=await Bp.evaluate("""async(N)=>{const o=JSON.parse(__raw107.get('__db107')||'{}');let s=1;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
      for(let i=0;i<N;i++){const cx=100+rnd()*800,cz=100+rnd()*800,L=[];for(let j=0;j<300;j++)L.push([0,Math.round((cx+rnd()*30)*10),Math.round((cz+rnd()*30)*10),0,0,0,0,0,0]);o['bases/fake'+i]={v:3,b:'f'+i,n:'가짜'+i,T:['fence'],L,st:{fuel:3},bag:null,pw:{},ack:{}}}
      __raw107.set('__db107',JSON.stringify(o));__db107deliver();await new Promise(r=>setTimeout(r,1500));
      const t0=performance.now();for(let i=0;i<5;i++){R107.rdirty=true;R107.cx=P.x;R107.cz=P.z;r107Render()}const tr=(performance.now()-t0)/5;
      let mx=0,n=0;const _u=r107Tick;let tt=0;for(let i=0;i<40;i++){const a=performance.now();r107Tick(.016);tt+=performance.now()-a}
      const made=structs.filter(s=>s.r107&&String(s.r107).startsWith('fake'));const far=made.filter(s=>dist(s.x,s.z,P.x,P.z)>R107.R+2).length;
      const o2=JSON.parse(__raw107.get('__db107'));for(let i=0;i<N;i++)delete o2['bases/fake'+i];__raw107.set('__db107',JSON.stringify(o2));__db107deliver();
      return{N,render:+tr.toFixed(2),tick:+(tt/40).toFixed(3),made:made.length,far,bases:R107.bases.size}}""",FAKE)
    await Bp.wait_for_timeout(1500)
    left=await Bp.evaluate("()=>structs.filter(s=>s.r107&&String(s.r107).startsWith('fake')).length")
    pf['left']=left;R['perf']=pf;R['perf_ok']=pf['render']<60 and pf['tick']<2 and pf['far']==0 and left==0
    R['dbstats']=await Bp.evaluate("()=>__db107st")
    R['errs']=errs[:10]
asyncio.run(main())
