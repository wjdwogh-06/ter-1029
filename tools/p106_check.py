'''106차 같이 하기(room) 검사 — 페이지 두 개를 띄우고, room 대신 BroadcastChannel 흉내로 이어서 봐요.
사용: python3 tools/p106_check.py   (SHOTS=0이면 사진 없이, FAKE=20 가짜 사람 수, CHROME=경로)
보는 것: 서로 보임·이름·움직임 따라옴, 채팅 말풍선·기록, 총으로 맞힘 → 상대 에너지 깎임 → 쓰러짐·킬 기록, 안전 구역(쏜 사람 20%·상대 그대로),
지은 것 보임·부딪힘·철거/라벨 안 됨·치우면 사라짐, 텐트 안이면 안 보임, 캐릭터(리트리버) 따라감, 낮밤 시계, 나가면 사라짐,
가짜 사람 여럿일 때 한 장면 계산 시간, 상태 크기(4KiB 아래), 오류 없음.'''
import asyncio,os,sys,time,json,subprocess
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=os.path.join(ROOT,'tools','out');os.makedirs(OUT,exist_ok=True)
from playwright.async_api import async_playwright
SHOTS=os.environ.get('SHOTS','1')!='0';FAKE=int(os.environ.get('FAKE','20'))
STUB=r'''
window.__mkRoom106=function(ch,me){
 const peers=new Map(),hs=new Set();let mine={},pend={joined:[],updated:[],left:[]},sched=false;const bc=new BroadcastChannel(ch);
 const mk=(id,pres,isMe)=>Object.freeze({peer:id,by:null,isMe:!!isMe,sameTab:!!isMe,kind:'viewer',guest:false,presence:Object.freeze(pres||{}),updatedAt:Date.now()});
 const snap=()=>Object.freeze([...peers.values()]);
 const fire=()=>{sched=false;const c={peers:snap(),joined:pend.joined,updated:pend.updated,left:pend.left};pend={joined:[],updated:[],left:[]};hs.forEach(f=>{try{f(c)}catch(e){console.error(e)}})};
 const q=(k,p)=>{pend[k].push(p);if(!sched){sched=true;setTimeout(fire,16)}};
 peers.set(me,mk(me,{},true));
 bc.onmessage=e=>{const m=e.data;if(!m||m.id===me)return;if(m.t==='p'){const had=peers.has(m.id);const p=mk(m.id,m.pres,false);peers.set(m.id,p);q(had?'updated':'joined',p)}
  else if(m.t==='hi'){bc.postMessage({t:'p',id:me,pres:mine})}else if(m.t==='bye'){const p=peers.get(m.id);if(p){peers.delete(m.id);q('left',p)}}};
 setTimeout(()=>bc.postMessage({t:'hi',id:me}),0);
 const api={sent:0,bytes:0,maxB:0,presence(patch){const nx=Object.assign({},mine);for(const k in patch){if(patch[k]===null)delete nx[k];else nx[k]=patch[k]}const js=JSON.stringify(nx),n=new TextEncoder().encode(js).length;
   if(n>4096)return Promise.reject({code:'invalid_argument',message:'too big '+n});mine=JSON.parse(js);api.sent++;api.bytes+=n;api.maxB=Math.max(api.maxB,n);const p=mk(me,mine,true);peers.set(me,p);q('updated',p);bc.postMessage({t:'p',id:me,pres:mine});return Promise.resolve()},
  peers:snap,onPeers(f){hs.add(f);setTimeout(()=>{const s=snap();f({peers:s,joined:s,updated:[],left:[]})},0);return()=>hs.delete(f)},
  connected:()=>true,onConnection(f){setTimeout(()=>f(true),0);return()=>{}},
  join(name){return Promise.resolve(window.__mkRoom106(ch+'_'+name,me))},emit(){return Promise.reject({code:'not_permitted'})},on(){return()=>{}},
  leave(){bc.postMessage({t:'bye',id:me});bc.close();return Promise.resolve()}};
 (window.__rooms106=window.__rooms106||[]).push(api);return api};
'''
async def boot(c,errs,tag):
    pg=await c.new_page();pg.set_default_timeout(120000)
    pg.on('console',lambda m: errs.append(tag+' '+m.text[:300]) if m.type=='error' and 'GPU stall' not in m.text else None)
    pg.on('pageerror',lambda e: errs.append(tag+' PAGE '+str(e)[:400]))
    await pg.add_init_script(STUB)
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_selector('#title:not(.hide)',timeout=180000)
    await pg.wait_for_timeout(800)
    if await pg.evaluate("()=>!$('tCont').classList.contains('hide')"):await pg.click('#tCont')
    else:await pg.click('#tNew')
    await pg.wait_for_function("()=>mode==='play'",timeout=180000);await pg.wait_for_timeout(2500);return pg
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8765','--directory',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);R={};errs=[]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
            c=await b.new_context(viewport={'width':880,'height':400},device_scale_factor=1,has_touch=True,is_mobile=True)
            A=await boot(c,errs,'A');Bp=await boot(c,errs,'B')
            try:
              await body(A,Bp,R,errs,b)
            except Exception as ex:
              R['EXC']=str(ex)[:600];R['errs']=errs[:10]
            await b.close()
    finally: srv.kill()
    oks=[k for k in R if k.endswith('_ok')];R['ALL']=all(R[k] for k in oks) and not errs and 'EXC' not in R
    for k,v in R.items():print(k,json.dumps(v,ensure_ascii=False) if not isinstance(v,str) else v)
async def body(A,Bp,R,errs,b):
            SH=SHOTS
            R['solo_off']=await A.evaluate("()=>R106.on===false&&!R106.room")
            for pg,me,nm in((A,'pA','가나'),(Bp,'pB','다라')):
                await pg.evaluate(f"()=>{{r106Start(__mkRoom106('t106','{me}'),{{stub:1}});R106.name='{nm}';DEV.on=false}}")
            # 둘 다 항구 안전 구역에서 먼 빈 땅으로
            spot=await A.evaluate("""()=>{for(let r=0;r<400;r+=7)for(let a=0;a<6.28;a+=.4){const x=500+Math.cos(a)*r,z=520+Math.sin(a)*r;let ok=hAt(x,z)>1.05&&hAt(x+6,z)>1.05&&!onDock(x,z);
              if(ok)for(let i=-2;i<=8;i+=1)for(let j=-3;j<=3;j++)if(walk(x+i,z+j,.6,P)!==null||waterDepth(x+i,z+j)>0)ok=false;
              if(ok&&!PORT_SAFE.some(q=>dist(q[0],q[1],x,z)<q[2]+40)&&!structs.some(s=>dist(s.x,s.z,x,z)<14))return{x,z}}return null}""")
            R['spot']=spot
            async def put(pg,x,z):await pg.evaluate(f"()=>{{if(INT.on)intOut();P.x={x};P.z={z};P.rot=0;P.auto=null;updCamera(0,P.x,groundY(P.x,P.z),P.z,true)}}")
            await put(A,spot['x'],spot['z']);await put(Bp,spot['x']+5,spot['z'])
            await A.wait_for_timeout(3500)
            seeB=await A.evaluate("""()=>{const L=[...R106.peers.values()].filter(r=>r.ok);const r=L[0];return{n:L.length,nm:r&&r.nm,vis:!!(r&&r.a&&r.a.root.parent),dx:r?+(r.x-P.x).toFixed(2):null,dz:r?+(r.z-P.z).toFixed(2):null,me:R106.me}}""")
            R['seeB']=seeB;R['see_ok']=seeB['n']==1 and seeB['nm']=='다라' and seeB['vis'] and abs(seeB['dx']-5)<.6 and abs(seeB['dz'])<.6 and seeB['me']=='pA'
            R['seeA']=await Bp.evaluate("()=>[...R106.peers.values()].filter(r=>r.ok).map(r=>r.nm)")
            if 0:R['dbgA']=await A.evaluate("()=>({rooms:__rooms106.map(r=>({sent:r.sent,peers:r.peers().map(p=>p.peer+':'+Object.keys(p.presence).join('')) })),pk:[...R106.peers.keys()],mode,on:R106.on})")
            if 0:R['dbgB']=await Bp.evaluate("()=>({rooms:__rooms106.map(r=>({sent:r.sent,peers:r.peers().map(p=>p.peer+':'+Object.keys(p.presence).join('')) })),pk:[...R106.peers.keys()],mode,on:R106.on,last:R106.last.slice(0,120)})")
            # 움직임
            await Bp.evaluate(f"()=>{{P.x={spot['x']+7};P.z={spot['z']+1.5}}}");await A.wait_for_timeout(900)
            mv=await A.evaluate("()=>{const r=R106.peers.get('pB');return{dx:+(r.x-P.x).toFixed(2),dz:+(r.z-P.z).toFixed(2)}}");R['move']=mv;R['move_ok']=abs(mv['dx']-7)<.5 and abs(mv['dz']-1.5)<.5
            # 채팅
            await Bp.evaluate("()=>{$('chatIn').value='안녕 <b>가나</b>';CHAT.cool=0;CHAT.send()}");await A.wait_for_timeout(900)
            ch=await A.evaluate("()=>({bub:CHAT.b.has('r:pB')?CHAT.b.get('r:pB').s:null,log:$('chat106')?$('chat106').textContent:'',html:$('chat106')?$('chat106').innerHTML.includes('<b>가나'):true})")
            R['chat']=ch;R['chat_ok']=ch['bub']=='안녕 <b>가나</b>' and '다라 안녕 <b>가나</b>' in ch['log'] and not ch['html']
            if SHOTS:await A.screenshot(path=os.path.join(OUT,'p106_see.jpg'),type='jpeg',quality=85)
            # 총으로 맞히기
            await Bp.evaluate("()=>{S.hp=100;P.inv=0}")
            await A.evaluate("()=>{S.inv.pistol=1;S.inv.ammoS=99;S.quick[S.sel]='pistol'}")
            async def shoot(n=1):
                return await A.evaluate(f"""async()=>{{let h=0;for(let i=0;i<{n};i++){{const r=R106.peers.get('pB');if(!r)break;const dx=r.x-P.x,dz=r.z-P.z,l=Math.hypot(dx,dz);P.adx=dx/l;P.adz=dz/l;P.rot=Math.atan2(dx,dz);P.cd=0;const s0=R106.seq;attack();
                  if(R106.ev.some(e=>e[0]>s0&&e[1]==='h'))h++;await new Promise(z=>setTimeout(z,260))}}return h}}""")
            h=await shoot(3);await A.wait_for_timeout(900)
            hpB=await Bp.evaluate("()=>S.hp");hpBA=await A.evaluate("()=>R106.peers.get('pB').hp")
            R['shot']={'hits':h,'hpB':hpB,'hpB_seenByA':hpBA};R['shot_ok']=h>=2 and hpB<100 and abs(hpBA-hpB)<=1
            # 쓰러질 때까지
            k0=await A.evaluate("()=>S.st.kills||0")
            for i in range(14):
                d=await Bp.evaluate("()=>P.dead")
                if d:break
                await shoot(2);await A.wait_for_timeout(400)
            await A.wait_for_timeout(1200)
            kd=await A.evaluate("()=>({k:S.st.kills||0,log:$('chat106').textContent,anim:(R106.peers.get('pB')||{}).animA})")
            R['kill']={'Bdead':await Bp.evaluate("()=>P.dead"),'kills':kd['k']-k0,'log':kd['log'][-80:],'anim':kd['anim']};R['kill_ok']=kd['k']-k0==1 and '가나 ▶ 다라' in kd['log']
            await Bp.wait_for_timeout(7000)   # 부활
            R['respawn']=await Bp.evaluate("()=>({dead:P.dead,hp:S.hp})")
            # 안전 구역: 첫 항구 원 안
            sz=await A.evaluate("""()=>{const q=PORT_SAFE[0];for(let r=3;r<q[2]-4;r+=1.5)for(let a=0;a<6.28;a+=.3){const x=q[0]+Math.cos(a)*r,z=q[1]+Math.sin(a)*r;let ok=true;for(let i=0;i<=5;i++)if(walk(x+i,z,.6,P)!==null||waterDepth(x+i,z)>0||onDock(x+i,z)&&false)ok=false;if(ok&&inSafe(x,z)&&inSafe(x+4,z))return{x,z}}return null}""")
            R['safe_spot']=sz
            await put(A,sz['x'],sz['z']);await put(Bp,sz['x']+4,sz['z']);await Bp.evaluate("()=>{S.hp=100;P.inv=0}");await A.evaluate("()=>{S.hp=100}");await A.wait_for_timeout(2500)
            hs=await shoot(1);await A.wait_for_timeout(900)
            sf={'A':await A.evaluate("()=>S.hp"),'B':await Bp.evaluate("()=>S.hp"),'h_events':hs}
            R['safe']=sf;R['safe_ok']=sf['A']==80 and sf['B']==100 and hs==0
            # 지은 것
            await put(A,spot['x'],spot['z']);await put(Bp,spot['x']+5,spot['z']);await A.wait_for_timeout(1500)
            tx,tz=spot['x']+3,spot['z']-9
            await Bp.evaluate(f"()=>{{const s=addStruct({{t:'phouse',x:{tx},z:{tz},r:0,own:1}});s.at=Date.now()+864e5;window.__t=s;const f=addStruct({{t:'fence',x:{tx-6},z:{tz},r:0,own:1}});window.__f=f}}")
            await A.wait_for_timeout(2600)
            st=await A.evaluate(f"""()=>{{const t=structs.find(s=>s.r106&&s.t==='phouse'),f=structs.find(s=>s.r106&&s.t==='fence');if(!t)return null;return{{x:+t.x.toFixed(1),z:+t.z.toFixed(1),own:t.own,demo:canDemo(t),lab:sLabel(t),blk:!!blocked({tx},{tz}+.2,.42,0,1),fence:!!f,mine:structs.filter(s=>s.own).length,zmk:!!(t.zm||t.zmk||true)}}}}""")
            R['build']=st;R['build_ok']=bool(st) and abs(st['x']-tx)<.11 and abs(st['z']-tz)<.11 and st['own']==0 and st['demo']==False and st['lab'] is None and st['blk'] and st['fence']
            # 남의 텐트 구역 안에 텐트 못 치기
            R['zone_block']=await A.evaluate(f"()=>{{setBuild('phouse');const g={{x:{tx}+2,z:{tz}+2}};const w=zoneWhy?zoneWhy('phouse',g.x,g.z,0):null;setBuild(null);return w}}")
            if SHOTS:
                await A.evaluate(f"()=>{{P.x={tx};P.z={tz}+7}}");await A.wait_for_timeout(1500);await A.screenshot(path=os.path.join(OUT,'p106_tent.jpg'),type='jpeg',quality=85);await put(A,spot['x'],spot['z'])
            await Bp.evaluate("()=>{removeStruct(window.__t);removeStruct(window.__f)}");await A.wait_for_timeout(2600)
            R['build_gone']=await A.evaluate("()=>structs.filter(s=>s.r106).length")
            # 텐트 안이면 안 보임
            await Bp.evaluate("()=>{INT.on=true;INT.ret={x:P.x,z:P.z}}");await A.wait_for_timeout(1800)
            hid=await A.evaluate("()=>{const r=R106.peers.get('pB');return !!(r&&r.a&&r.a.root.parent)}")
            await Bp.evaluate("()=>{INT.on=false}");await put(Bp,spot['x']+5,spot['z']);await A.wait_for_timeout(1200)
            back=await A.evaluate("()=>{const r=R106.peers.get('pB');return !!(r&&r.a&&r.a.root.parent)}")
            R['inside']={'visibleWhileInside':hid,'visibleAfter':back};R['inside_ok']=(not hid) and back
            # 캐릭터
            await Bp.evaluate("()=>{DOG.sel='dog'}");await A.wait_for_timeout(2500)
            R['char']=await A.evaluate("()=>{const r=R106.peers.get('pB');return{ch:r.chA,dog:!!(r.a&&r.a.dog),shell:r.a&&r.a.dog?r.a.dog.add.length:0}}")
            R['char_ok']=R['char']['ch']=='dog' and R['char']['dog']
            if SHOTS:await A.screenshot(path=os.path.join(OUT,'p106_dog.jpg'),type='jpeg',quality=85)
            # 낮밤
            R['time']=await A.evaluate("()=>{const ts=(Date.now()/1000/DAYLEN)%1;return Math.abs(S.time-ts)<.003}")
            R['time_B']=await Bp.evaluate("()=>{const ts=(Date.now()/1000/DAYLEN)%1;return Math.abs(S.time-ts)<.003}")
            R['size']=await Bp.evaluate("()=>__rooms106.map(r=>({sent:r.sent,maxB:r.maxB}))")
            # 나가기
            await Bp.evaluate("()=>{for(const r of __rooms106)r.leave()}");await A.wait_for_timeout(1500)
            R['leave']=await A.evaluate("()=>({peers:R106.peers.size,actorsLeft:scene.children.filter(o=>o.isObject3D&&o.userData&&o.userData.r106).length,structs:structs.filter(s=>s.r106).length})")
            R['leave_ok']=R['leave']['peers']==0 and R['leave']['structs']==0
            await Bp.close()
            # 가짜 사람 여럿 — 한 장면 계산 시간
            base=await A.evaluate("""async()=>{let n=0,t=0;const _u=r106Upd;r106Upd=function(dt){const a=performance.now();_u(dt);t+=performance.now()-a;n++};await new Promise(z=>setTimeout(z,3000));r106Upd=_u;
              const fr=[];let l=performance.now();await new Promise(z=>{let k=0;const f=()=>{const q=performance.now();fr.push(q-l);l=q;if(++k<60)requestAnimationFrame(f);else z()};requestAnimationFrame(f)});fr.sort((a,b)=>a-b);return{upd:+(t/Math.max(1,n)).toFixed(3),frame:+fr[30].toFixed(1)}}""")
            fk=await A.evaluate("""async(N)=>{const bc=new BroadcastChannel('t106'),bb=new BroadcastChannel('t106_b106');const T0=performance.now();
              const pres=(i,t)=>{const a=i/N*6.283+t*.3,rr=6+(i%5)*3;return{v:1,n:'가짜'+i,c:['hero','dog','plat'][i%3],s:[Math.round((P.x+Math.cos(a)*rr)*10),Math.round((P.z+Math.sin(a)*rr)*10),Math.round(groundY(P.x,P.z)*100),Math.round(a*100)%628,80,0],a:'Running_A',w:i%2?'pistol':'axe',b:null,e:[]}};
              for(let i=0;i<N;i++){const L=[];for(let j=0;j<20;j++)L.push('0,'+Math.round((P.x+40+i*6)*10)+','+Math.round((P.z+30+j*2.2)*10)+',0');bb.postMessage({t:'p',id:'f'+i,pres:{v:1,T:['fence'],s:L.join(';')}})}
              const iv=setInterval(()=>{const t=(performance.now()-T0)/1000;for(let i=0;i<N;i++)bc.postMessage({t:'p',id:'f'+i,pres:pres(i,t)})},100);
              await new Promise(z=>setTimeout(z,4000));let n=0,tt=0,dw=0,dn=0;const _u=r106Upd,_d=r106Draw;r106Upd=function(dt){const a=performance.now();_u(dt);tt+=performance.now()-a;n++};r106Draw=function(c,k){const a=performance.now();_d(c,k);dw+=performance.now()-a;dn++};
              await new Promise(z=>setTimeout(z,5000));r106Upd=_u;r106Draw=_d;
              const fr=[];let l=performance.now();await new Promise(z=>{let k=0;const f=()=>{const q=performance.now();fr.push(q-l);l=q;if(++k<60)requestAnimationFrame(f);else z()};requestAnimationFrame(f)});fr.sort((a,b)=>a-b);
              const vis=[...R106.peers.values()].filter(r=>r.a&&r.a.root.parent).length,dogs=[...R106.peers.values()].filter(r=>r.a&&r.a.dog).length;clearInterval(iv);
              for(let i=0;i<N;i++){bc.postMessage({t:'bye',id:'f'+i});bb.postMessage({t:'bye',id:'f'+i})}await new Promise(z=>setTimeout(z,800));
              return{N,upd:+(tt/Math.max(1,n)).toFixed(3),draw:+(dw/Math.max(1,dn)).toFixed(3),frame:+fr[30].toFixed(1),vis,dogs,structs:structs.filter(s=>s.r106).length,left:R106.peers.size,hid:R106.hid.size}}""",FAKE)
            R['perf_base']=base;R['perf_fake']=fk;R['perf_ok']=fk['upd']<6 and fk['left']==0 and fk['structs']==0 and 0<fk['vis']<=16
            if SHOTS:pass
            R['errs']=errs[:10]
asyncio.run(main())
