'''105차 렉 줄이기 검사: 리트리버·오리너구리 실루엣·그림자 = 낮은 해상도 몸 · 화면 알약은 바뀔 때만 · 해상도 낮추기 시험·되돌리기
python3 tools/gt.py tools/lag105_check.py   (SHOTS=0이면 사진 없이) → tools/out/lag105_<캐릭터>_<before|after>.jpg'''
import json,os
async def steps(pg):
    ev=pg.evaluate;R={};SH=os.environ.get('SHOTS','1')!='0'
    await ev("()=>{DEV.on=false}")
    # ① 캐릭터
    TRI="""()=>{let main=0,xr=0,sh=0,px=0;const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
      P.a.root.traverse(o=>{if(!o.isMesh||!vis(o))return;const g=o.geometry,t=(g.index?g.index.count:g.attributes.position.count)/3;
        if(o.material===XRAY||o.material===DOG.XR)xr+=t;else if(o.userData.l105)px+=t;else main+=t;if(o.castShadow)sh+=t});return {main:Math.round(main),xray:Math.round(xr),shadow:Math.round(sh),proxy:Math.round(px)}}"""
    R['dog']={}
    for ch in ['dog','plat']:
        await ev("(c)=>{dgSet(c)}",ch);await pg.wait_for_timeout(2500)
        # 건물(가게) 뒤에 서서 실루엣이 보이게
        await ev("""()=>{const s=structs.find(s=>s.t==='market');P.x=s.x;P.z=s.z-(sdef(s).bz||2)-1.4;P.rot=0;P.yv=undefined}""")
        await pg.wait_for_timeout(2000)
        after=await ev(TRI)
        if SH: await pg.screenshot(path=f'tools/out/lag105_{ch}_after.jpg',type='jpeg',quality=85)
        # 예전 모습(되돌려 보기): 실루엣을 원래 몸으로, 그림자 대신 원래 몸
        await ev("""()=>{const G=DOG.GS[DOG.sel];const hi=new Map();for(const p of G.parts)if(p.sg)hi.set(p.sg,p.g);
          P.a.root.traverse(o=>{if(!o.isMesh)return;if((o.material===XRAY||o.material===DOG.XR)&&hi.has(o.geometry)){o.userData.lg=o.geometry;o.geometry=hi.get(o.geometry)}
            if(o.userData.l105){o.visible=false}else if(o.material===XRAY&&!o.visible&&G.parts.some(p=>p.skin&&!p.sg&&p.g===o.geometry)){o.visible=true;o.userData.bv=1}else if(o.userData.dog&&!o.castShadow&&hi.size&&[...hi.values()].includes(o.geometry)){o.castShadow=true;o.userData.cs=1}})}""")
        await pg.wait_for_timeout(1200)
        before=await ev(TRI)
        if SH: await pg.screenshot(path=f'tools/out/lag105_{ch}_before.jpg',type='jpeg',quality=85)
        await ev("""()=>{P.a.root.traverse(o=>{if(o.userData.lg){o.geometry=o.userData.lg;delete o.userData.lg}if(o.userData.l105)o.visible=true;if(o.userData.bv){o.visible=false;delete o.userData.bv}if(o.userData.cs){o.castShadow=false;delete o.userData.cs}})}""")
        R['dog'][ch]={'after':after,'before':before,'cut%':round(100*(1-(after['main']+after['xray']+after['shadow'])/(before['main']+before['xray']+before['shadow'])),1)}
    d=R['dog'];d['ok']=all(v['cut%']>20 and v['after']['shadow']>0 and v['after']['xray']>0 for v in d.values() if isinstance(v,dict) and 'after' in v)
    # 다시 고르기(벗기고 입히기) 해도 덧붙인 것이 쌓이지 않아요
    R['reapply']=await ev("""async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));dgSet('hero');await W(800);const h=[];P.a.root.traverse(o=>{if(o.userData.l105)h.push(o)});dgSet('dog');await W(1500);dgSet('plat');await W(1500);dgSet('dog');await W(1500);
      let n=0;P.a.root.traverse(o=>{if(o.userData.l105)n++});return {heroLeft:h.length,proxies:n}}""")
    rr=R['reapply'];rr['ok']=rr['heroLeft']==0 and 0<rr['proxies']<=6
    # ② 화면 알약
    R['hud']=await ev("""async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const pl=$('pills');let mut=0;const mo=new MutationObserver(m=>mut+=m.length);mo.observe(pl,{childList:true,subtree:true,characterData:true});
      const n0=LAG105.hud;await W(3000);const still=mut;S.inv.ammoS=(S.inv.ammoS||0);S.quick[S.sel]='pistol';S.inv.pistol=1;S.inv.ammoS=17;hudDirty=true;await W(600);const t1=pl.textContent;S.inv.ammoS=9;hudDirty=true;await W(600);const t2=pl.textContent;
      S.quick[S.sel]=null;hudDirty=true;await W(600);const t3=pl.textContent.trim();mo.disconnect();return {mutStill:still,ammo17:t1.includes('17'),ammo9:t2.includes('9'),empty:t3,changes:LAG105.hud-n0,gid:document.getElementById===Document.prototype.getElementById||document.getElementById.toString().includes('native')}}""")
    h=R['hud'];h['ok']=h['mutStill']==0 and h['ammo17'] and h['ammo9'] and h['empty']=='' and h['gid']
    # ③ 해상도 낮추기: 시험해 보고 안 빨라지면 되돌림(절전 30fps), 빨라지면 그대로(그림이 무거운 폰)
    R['aq']=await ev("""()=>{const pn=performance.now.bind(performance),rr=R.render;let now=pn();performance.now=()=>now;R.render=()=>{};DPR=2;AQ80.on=true;AQ80.lv=0;AQ80.sh=0;AQ80.lock=0;AQ80.tr=null;AQ80.acc=AQ80.sq=AQ80.n=AQ80.t=0;AQ80.last=0;aq80Apply();
      const run=(f,sec)=>{const end=now+sec*1000;while(now<end){now+=f();tick(.016)}};const out={};
      try{run(()=>33.3,9);out.capped={lv:AQ80.lv,sh:AQ80.sh,lock:!!AQ80.lock,pr:R.getPixelRatio()};
        AQ80.lv=0;AQ80.sh=0;AQ80.lock=0;AQ80.tr=null;aq80Apply();run(()=>{const k=R.getPixelRatio()/2;return 9+24*k*k},20);out.heavy={lv:AQ80.lv,sh:AQ80.sh,lock:!!AQ80.lock,pr:+R.getPixelRatio().toFixed(2)};
        AQ80.lock=0;run(()=>8,12);out.fast={lv:AQ80.lv,pr:+R.getPixelRatio().toFixed(2)}}
      finally{performance.now=pn;R.render=rr;AQ80.on=false;DPR=1;AQ80.lv=0;AQ80.sh=0;aq80Apply()}return out}""")
    a=R['aq'];a['ok']=a['capped']['lv']==0 and a['capped']['lock'] and a['heavy']['lv']>=2 and a['heavy']['pr']<1.6 and a['fast']['lv']<a['heavy']['lv']
    R['ALL']=all(v.get('ok') for v in R.values() if isinstance(v,dict))
    print(json.dumps(R,ensure_ascii=False,indent=1))
