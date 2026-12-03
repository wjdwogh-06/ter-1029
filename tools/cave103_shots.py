'''103차(규칙) 동굴 테마 시안 — 동굴 안 모습 사진.
게임을 헤드리스로 띄우고 tools/cave103_layout.js + cave103_scene.js를 붙여 지금 동굴 자리에 새 동굴을 지은 뒤, 게임 카메라로 찍어요.
게임 파일은 안 바꿔요. 사용: python3 tools/cave103_shots.py  (SHOTS=hub,tunnel,mine,mush,crys,lake,air 중 고르기)
결과: tools/out/cave103_<이름>.jpg'''
import asyncio,subprocess,time,os,json
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=os.path.join(ROOT,'tools','out');os.makedirs(OUT,exist_ok=True)
SHOTS=os.environ.get('SHOTS','hub,tunnel,mine,mush,crys,lake,air').split(',')
VW,VH,DSF=int(os.environ.get('VW',900)),int(os.environ.get('VH',410)),float(os.environ.get('DSF',2))
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8765','--directory',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
            c=await b.new_context(viewport={'width':VW,'height':VH},device_scale_factor=DSF,has_touch=True,is_mobile=True)
            pg=await c.new_page();errs=[];pg.set_default_timeout(180000)
            pg.on('console',lambda m: errs.append(m.text[:300]) if m.type=='error' and 'GPU stall' not in m.text else None)
            pg.on('pageerror',lambda e: errs.append('PAGE '+str(e)[:400]))
            await pg.goto('http://localhost:8765/index.html')
            await pg.wait_for_selector('#title:not(.hide)',timeout=180000)
            await pg.evaluate("()=>localStorage.setItem('frontisle_char',%s)"%json.dumps(os.environ.get('CHAR','dog')))
            await pg.reload();await pg.wait_for_selector('#title:not(.hide)',timeout=180000);await pg.wait_for_timeout(800)
            await pg.click('#tNew');await pg.wait_for_timeout(2500)
            for f in('cave103_layout.js','cave103_scene.js'):
                await pg.add_script_tag(content=open(os.path.join(ROOT,'tools',f)).read())
            ev=pg.evaluate
            r=await ev("""()=>{DEV.on=false;P.x=CAVE.s.x;P.z=CAVE.s.z+3;caveEnter(CAVE.s);return 1}""")
            for i in range(240):
                await pg.wait_for_timeout(500)
                ok=await ev("()=>!!(INT.on&&INT.kind==='cave'&&INT.gr.cave&&CV3.built)")
                if ok:break
            info=await ev("()=>({built:Math.round(CV3.built),tris:CV3.tris,children:INT.gr.cave.children.length,spots:CV3.spots,st:CV3.st,lights:M74.lights.length})")
            print(json.dumps(info,ensure_ascii=False))
            await ev("""()=>{const u=document.getElementById('ui');if(u)u.style.display='none';for(const id of['toast','fx','mini','respawn'])if(document.getElementById(id))document.getElementById(id).style.visibility='hidden';
              DEV.on=true;DEV.god=true;enemies.slice().forEach(e=>{try{dropEnemy(e)}catch(_){}});if(window.CV3H)CV3.hemi=CV3H}""")
            if os.environ.get('HEMI'):await ev(f"()=>{{CV3.hemi={os.environ['HEMI']};CV3.sun={os.environ.get('SUN',os.environ['HEMI'])}}}")
            hold={'mine':'pick_adv','lake':'rod'}
            for n in SHOTS:
                if n=='air':
                    await ev("""()=>{window.__ic=intCam;intCam=function(ct){cam.fov=38;cam.far=3000;cam.updateProjectionMatrix();cam.position.set(INT.x+MINE.ox,INT.y+620,INT.z+MINE.oz+610);cam.lookAt(INT.x+MINE.ox,INT.y,INT.z+MINE.oz+96)};CV3.air=1;CV3.hemi=.5;CV3.sun=.4;
                       P.x=INT.x+MINE.ox;P.z=INT.z+MINE.oz+40;updCamera(0,P.x,INT.y,P.z,true)}""")
                    await pg.wait_for_timeout(2500)
                    await pg.screenshot(path=os.path.join(OUT,'cave103_air.jpg'),type='jpeg',quality=86)
                    await ev("()=>{intCam=window.__ic;cam.fov=24;cam.far=420;cam.updateProjectionMatrix();CV3.air=0;CV3.hemi=0;CV3.sun=0}")
                    continue
                sp=info['spots'].get(n)
                if not sp:print('no spot',n);continue
                it=hold.get(n,'')
                await ev(f"""()=>{{const id={json.dumps(it)};try{{if(id){{S.inv[id]=Math.max(1,S.inv[id]||0);S.quick[S.sel]=id}}else S.quick[S.sel]=null}}catch(e){{}}
                   P.x=INT.x+MINE.ox+{sp[0]};P.z=INT.z+MINE.oz+{sp[1]};P.rot=Math.PI*.15;zoomK={os.environ.get('ZK','1.3')};ZOOM.t=null;updCamera(0,P.x,INT.y,P.z,true)}}""")
                await pg.wait_for_timeout(2200)
                if os.environ.get('DBG'):print(await ev("()=>({P:[P.x,P.y,P.z],cam:[cam.position.x,cam.position.y,cam.position.z],camT:[camT.x,camT.y,camT.z],on:INT.on,kind:INT.kind,vis:INT.g.visible,cv:INT.gr.cave.visible,far:cam.far,tri:R.info.render.triangles})"))
                await pg.screenshot(path=os.path.join(OUT,f'cave103_{n}.jpg'),type='jpeg',quality=86)
                print('shot',n)
            print('errs',errs[:8])
            await b.close()
    finally: srv.kill()
asyncio.run(main())
