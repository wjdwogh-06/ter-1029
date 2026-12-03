'''99차 검사: 울타리 문 직접 열고 닫기 · 가구 키트 · 앉기 · 벽난로·화덕·난로 굽기/따뜻함 · 표지판 글 · 고기잡이 그물 · 스프링클러 · 배터리 · 설명 글 · 도움말 · 고급 낚싯대 · 조사
python3 tools/gt.py tools/p99_check.py   (SHOTS=0이면 사진 없이)'''
import json,os
async def steps(pg):
    ev=pg.evaluate;R={};SH=os.environ.get('SHOTS','1')!='0'
    async def shot(n):
        if SH: await pg.screenshot(path=f'tools/out/{n}.jpg',type='jpeg',quality=80)
    W="const W=ms=>new Promise(r=>setTimeout(r,ms));"
    SPOT="""const spot=(rr=10)=>{for(let i=0;i<8000;i++){const x=120+Math.random()*760,z=120+Math.random()*760;if(hAt(x,z)<.95||nobAt(x,z,rr+4)||walk(x,z,.42,P)!==null)continue;let ok=1;for(let a=0;a<16;a++){const xx=x+Math.cos(a)*rr,zz=z+Math.sin(a)*rr;if(hAt(xx,zz)<.95||walk(xx,zz,.42,P)!==null){ok=0;break}}if(ok&&!structs.some(s=>dist(s.x,s.z,x,z)<rr+4))return[x,z]}return null};"""
    await ev("()=>{DEV.on=false;S.coins=99999}")
    base=await ev("()=>{"+SPOT+"const b=spot(12);window.B99=b;P.x=b[0];P.z=b[1];P.rot=0;camT.x=P.x;camT.z=P.z;return b}")
    # ① 울타리 문: 키트로 놓기 → 닫힘(나도 못 지나감) → 앞에서 [문 열기] → 지나감 → 안에 서 있으면 못 닫음 → 닫기 → 적도 막힘
    R['gate']=await ev("""async()=>{"""+W+"""const[bx,bz]=B99;for(const k of Object.keys(S.inv))if(ITEMS[k]&&ITEMS[k].ty==='kit')delete S.inv[k];give('kit_gwood',1);
      P.x=bx;P.z=bz;P.rot=0;setBuild('gate_wood');BPIN.on=1;BPIN.x=bx;BPIN.z=bz+3;const g=ghostPos();const ok=g.ok,why=g.why;placeBuild();setBuild(null);BPIN.on=0;
      const s=structs.find(q=>q.t==='gate_wood'&&q.own&&dist(q.x,q.z,bx,bz+3)<1.5);if(!s)return{ok,why,placed:false};const d=sdef(s);
      const r={ok,placed:true,open0:!!s.open,kitUsed:invN('kit_gwood')===0};
      // 문을 가로질러 걷기(앞 → 뒤)
      const across=()=>{let x=s.x,z=s.z+1.6;for(let i=0;i<40;i++){const nz=z-.1;if(walk(x,nz,.42,P)!==null)return false;z=nz}return true};
      r.passClosed=across();r.enemyClosed=walk(s.x,s.z,.42,{pl:0})!==null;
      P.x=s.x;P.z=s.z+d.bz+.7;P.rot=Math.PI;await W(300);const t1=findTarget();r.labFront=t1&&t1.s===s?t1.lab:(t1&&t1.lab);
      P.x=s.x+d.bx+.5;P.z=s.z+.8;await W(250);const t2=findTarget();r.labSide=t2&&t2.s===s?t2.lab:null;
      P.x=s.x;P.z=s.z+d.bz+.7;P.rot=Math.PI;await W(250);target=findTarget();inp.actEdge=true;interact();inp.actEdge=false;r.openAfter=!!s.open;r.saved=!!(S.r99&&S.r99.g[k99(s)]);
      await W(500);r.doorRot=s.lk&&s.lk.parts.door?+s.lk.parts.door.rotation.y.toFixed(2):null;
      r.passOpen=across();r.enemyOpen=walk(s.x,s.z,.42,{pl:0})!==null;r.labOpen=(findTarget()||{}).lab;
      // 문 한가운데 서서 닫기 → 막힘
      P.x=s.x;P.z=s.z;const t3={k:'s',s};target=t3;inp.actEdge=true;interact();inp.actEdge=false;r.closeBlocked=!!s.open;
      P.x=s.x;P.z=s.z+d.bz+.7;target=findTarget();inp.actEdge=true;interact();inp.actEdge=false;r.closedAgain=!s.open;r.savedClosed=!(S.r99.g[k99(s)]);
      // 남의 문: 못 열어요
      s.own=0;r.labOther=sLabel(s);target={k:'s',s};inp.actEdge=true;interact();inp.actEdge=false;r.otherOpened=!!s.open;s.own=1;
      return r}""")
    await shot('p99_gate_closed')
    # 진짜 터치: 오른쪽 조이스틱 톡으로 열기
    rj=await ev("()=>{const r=$('rjoy').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}")
    await ev("""()=>{const s=structs.find(q=>q.t==='gate_wood'&&q.own);const d=sdef(s);P.x=s.x;P.z=s.z+d.bz+.7;P.rot=Math.PI;camT.x=P.x;camT.z=P.z}""")
    await pg.wait_for_timeout(500)
    await pg.touchscreen.tap(rj[0],rj[1]);await pg.wait_for_timeout(900)
    R['gateTouch']=await ev("()=>{const s=structs.find(q=>q.t==='gate_wood'&&q.own);return{open:!!s.open,rot:+s.lk.parts.door.rotation.y.toFixed(2)}}")
    await shot('p99_gate_open')
    # 예전 '성문'·콘크리트·흰 울타리 문도 같은 규칙
    R['gateAll']=await ev("""()=>{const out={};for(const t of Object.keys(BUILDS).filter(k=>BUILDS[k].gate&&!BUILDS[k].hide)){const s=addStruct({t,x:B99[0]+6,z:B99[1]-4,r:0,own:1});out[t]={lab:sLabel(s)!==undefined,blocks:walk(s.x,s.z,.42,P)!==null,desc:BUILDS[t].d};removeStruct(s)}return out}""")
    # ② 가구 키트 7종: 밖에 놓기
    R['kits']=await ev("""()=>{const out={};const ks=['kit_seat_bench','kit_oven_garden','kit_fireplace','kit_sofa','kit_chair','kit_table_round','kit_vase'].filter(k=>ITEMS[k]);   /* 101차: 없앤 것은 빼요 */let i=0;
      for(const k of ks){for(const q of Object.keys(S.inv))if(ITEMS[q]&&ITEMS[q].ty==='kit')delete S.inv[q];give(k,1);const b=ITEMS[k].b;setBuild(b);BPIN.on=0;let g=null;for(let j=0;j<60;j++){P.x=B99[0]-6+(i%4)*3.2+(j%8)*1.7;P.z=B99[1]-6-Math.floor(i/4)*3.2-Math.floor(j/8)*1.7;P.rot=0;g=ghostPos();if(g.ok)break}i++;
        const ok=g.ok;if(ok)placeBuild();setBuild(null);out[k]={ok,why:g.why,placed:structs.some(s=>s.t===b&&s.own&&dist(s.x,s.z,P.x,P.z)<3.5),used:invN(k)===0,icon:!!ICON[k],vend:vendPool().includes(k)}}
      out.homeHidden=!!BUILDS.home.hide;return out}""")
    # ③ 앉기: 의자 · 소파 · 벤치
    R['sit']=await ev("""async()=>{"""+W+"""const out={};const[bx,bz]=B99;for(const s of structs.slice())if(s.own&&['chair','sofa','seat_bench','fireplace','oven_garden','table_round','vase'].includes(s.t))removeStruct(s);
      const mk=(t,x,z)=>addStruct({t,x,z,r:0,own:1});const ch=mk('chair',bx-5,bz+8),so=mk('sofa',bx-1,bz+8),be=BUILDS.seat_bench?mk('seat_bench',bx+4,bz+8):null;
      for(const s of[ch,so,be].filter(Boolean)){const d=sdef(s);P.x=s.x;P.z=s.z+d.bz+.6;P.rot=Math.PI;await W(200);const t=findTarget();const lab=t&&t.s===s?t.lab:null;target=t;inp.actEdge=true;interact();inp.actEdge=false;for(let i=0;i<40&&SIT99.tw<1;i++)await W(60);await W(150);
        const q=sit99Pos(s,SIT99.k);out[s.t]={lab,sat:SIT99.s===s,dx:+dist(P.x,P.z,q.x,q.z).toFixed(2),y:+(P.yv-s.m.position.y).toFixed(2),rot:+P.rot.toFixed(2),anim:P.a.cur,tgt:(findTarget()||{}).lab};
        if(s===so){camT.x=P.x;camT.z=P.z;await W(900)}
        if(s!==be){keys.KeyS=1;for(let i=0;i<30&&SIT99.s;i++)await W(60);await W(200);keys.KeyS=0;await W(200);out[s.t].stoodByJoy=!SIT99.s;out[s.t].afterY=+(P.yv-groundY(P.x,P.z)).toFixed(2)}}
      // 뒤에서는 앉기 없음
      P.x=ch.x;P.z=ch.z-sdef(ch).bz-.5;P.rot=0;await W(250);const tb=findTarget();out.backLab=tb&&tb.s===ch?tb.lab:null;
      return out}""")
    await shot('p99_sit_bench')
    R['sitStand']=await ev("""async()=>{"""+W+"""target={k:'sit99'};inp.actEdge=true;interact();inp.actEdge=false;await W(200);return{stood:!SIT99.s,holder:P.a.holder.visible}}""")
    # 앉은 모습 사진(소파에 앉기)
    await ev("""async()=>{"""+W+"""const so=structs.find(s=>s.t==='sofa'&&s.own);const d=sdef(so);P.x=so.x;P.z=so.z+d.bz+.6;P.rot=Math.PI;target={k:'s',s:so};inp.actEdge=true;interact();inp.actEdge=false;camT.x=so.x;camT.z=so.z;await W(1200)}""")
    await shot('p99_sit_sofa')
    await ev("()=>{target={k:'sit99'};inp.actEdge=true;interact();inp.actEdge=false}")
    # ④ 벽난로·화덕·난로: 굽기 창 + 따뜻함(겨울 섬)
    R['heat']=await ev("""async()=>{"""+W+"""const out={};const[bx,bz]=B99;for(const t of['fireplace','oven_garden','stove'].filter(t=>BUILDS[t])){const s=addStruct({t,x:bx+8,z:bz-8,r:0,own:1}),d=sdef(s);P.x=s.x;P.z=s.z+d.bz+.6;P.rot=Math.PI;await W(200);const tg=findTarget();
        const lab=tg&&tg.s===s?tg.lab:null;target=tg;inp.actEdge=true;interact();inp.actEdge=false;await W(150);out[t]={lab,panel};closePanel();removeStruct(s)}
      // 겨울 섬: 난로 옆이면 추위 없음
      const I=wntIsls()[0];let w=null;for(let i=0;i<6000&&!w;i++){const x=I.x+(Math.random()-.5)*160,z=I.z+(Math.random()-.5)*160;if(islAt(x,z)===I&&hAt(x,z)>.95&&walk(x,z,.42,P)===null&&walk(x+2,z,.42,P)===null)w=[x,z]}
      P.x=w[0];P.z=w[1];out.coldAlone=coldNow();const st=addStruct({t:BUILDS.stove?'stove':'fireplace',x:w[0]+2,z:w[1],r:0,own:1});out.coldStove=coldNow();removeStruct(st);P.x=B99[0];P.z=B99[1];return out}""")
    # ⑤ 표지판
    R['sign']=await ev("""async()=>{"""+W+"""const[bx,bz]=B99;const s=addStruct({t:'sign',x:bx+3,z:bz-3,r:0,own:1}),d=sdef(s);P.x=s.x;P.z=s.z+d.bz+.7;P.rot=Math.PI;camT.x=s.x;camT.z=s.z;await W(250);const tg=findTarget();const lab=tg&&tg.s===s?tg.lab:null;
      target=tg;inp.actEdge=true;interact();inp.actEdge=false;await W(250);const pn=panel,hasIn=!!$('sign99in');$('sign99in').value='  낚시 캠프 →   이쪽  ';document.querySelector('[data-a=sign99s]').click();await W(200);
      const r={lab,panel:pn,hasIn,txt:s.txt99,saved:S.r99.sg[k99(s)],panelAfter:panel,lab2:(findTarget()||{}).lab};s.own=0;r.otherLab=sLabel(s);s.own=1;await W(600);return r}""")
    await shot('p99_sign')
    # ⑥ 고기잡이 그물
    R['net']=await ev("""async()=>{"""+W+"""if(!BUILDS.fnet)return{skip:1};for(const k of Object.keys(S.inv))if(ITEMS[k]&&ITEMS[k].ty==='kit')delete S.inv[k];give('kit_fnet',1);
      // 바닷가 찾기
      let st=null;for(let i=0;i<9000&&!st;i++){const x=120+Math.random()*760,z=120+Math.random()*760;if(hAt(x,z)<1||hAt(x,z)>1.3||nobAt(x,z,20)||walk(x,z,.42,P)!==null)continue;for(let k=0;k<16;k++){const a=k/16*6.283;if(hAt(x+Math.sin(a)*7,z+Math.cos(a)*7)<-.5){st=[x,z,a];break}}}
      if(!st)return'nostand';P.x=st[0];P.z=st[1];P.rot=st[2];setBuild('fnet');BPIN.on=0;W97.key='';const g=ghostPos();const ok=g.ok,why=g.why;if(ok)placeBuild();setBuild(null);
      const s=structs.find(q=>q.t==='fnet'&&q.own);if(!s)return{ok,why};const R9=st99(),k=k99(s);const out={ok,placed:true,t0set:!!R9.nt[k],lab0:sLabel(s)};
      R9.nt[k]=Date.now()-NET99.per*2-1000;out.lab2=sLabel(s);const before=Object.keys(FISHD).reduce((a,f)=>a+invN(f),0);target={k:'s',s};inp.actEdge=true;interact();inp.actEdge=false;
      out.got=Object.keys(FISHD).reduce((a,f)=>a+invN(f),0)-before;out.lab3=sLabel(s);R9.nt[k]=Date.now()-NET99.per*9;out.cap=net99N(s);
      // 헤엄치는 중에도 바짝 붙으면 잡혀요
      P.x=s.x+Math.sin(st[2])*0;P.z=s.z;const c=Math.cos(s.r||0),sn=Math.sin(s.r||0);P.x=s.x+(sdef(s).bz+.6)*sn;P.z=s.z+(sdef(s).bz+.6)*c;await W(500);out.swim=WTR.st;out.swimTgt=(findTarget()||{}).lab||null;camT.x=s.x;camT.z=s.z;return out}""")
    await shot('p99_net')
    # ⑦ 스프링클러 · 배터리
    R['spr']=await ev("""()=>{if(!BUILDS.sprinkler)return{skip:1,k0:1,k1:1.2};const[bx,bz]=B99;const c=addStruct({t:'crop_wheat',x:bx-8,z:bz-2,r:0,own:1,at:Date.now()});const k0=cropK96(c);c.skT99=0;const sp=addStruct({t:'sprinkler',x:bx-8,z:bz-.5,r:0,own:1});c.skT99=0;c.gkT96=0;const k1=cropK96(c);removeStruct(sp);removeStruct(c);return{k0,k1}}""")
    R['bat']=await ev("""async()=>{"""+W+"""if(!BUILDS.battery)return{skip:1};const[bx,bz]=B99;for(const s of structs.slice())if(s.own&&(s.t==='ptent'||s.t==='phouse'))removeStruct(s);const h=addStruct({t:'phouse',x:bx,z:bz-20,r:0,own:1});h.el=1;
      const gen=addStruct({t:'gen',x:bx+3,z:bz-16,r:0,own:1});gen.fe=Date.now()+3600e3;gen.fuel=3600;const bat=addStruct({t:'battery',x:bx-3,z:bz-16,r:0,own:1});const lamp=addStruct({t:'lamp',x:bx,z:bz-14,r:0,own:1});
      BAT99.last=0;pw82Solve();BAT99.last=Date.now()-30*60e3;pw82Solve();const out={charged:Math.round(bat.bc/60e3),lampGen:lamp.pw,lab:sLabel(bat)};
      gen.fe=Date.now()-1;gen.fuel=0;BAT99.last=Date.now()-60e3;pw82Solve();out.lampBat=lamp.pw;out.sup=h.pwS.sup;out.batOn=h.pwS.bat;out.drained=Math.round(bat.bc/60e3);
      bat.bc=0;BAT99.last=Date.now()-1000;pw82Solve();out.lampEmpty=lamp.pw;[h,gen,bat,lamp].forEach(removeStruct);return out}""")
    # ⑧ 설명 글 · 도움말 · ⑨ 고급 낚싯대 · 조사 · 장비 그림
    R['text']=await ev("""async()=>{"""+W+"""const bad=/임시|준비 중|나중에|아직/;const out={itemBad:Object.keys(ITEMS).filter(k=>ITEMS[k].d&&bad.test(ITEMS[k].d)).length,buildBad:Object.keys(BUILDS).filter(k=>!BUILDS[k].hide&&BUILDS[k].d&&bad.test(BUILDS[k].d)).length};
      openPanel('help');await W(150);const h=$('pbody').innerText;out.helpBad=/약탈자|탐조등|가시 함정|건설\\] 탭|몸이 식|권총탄|등대 8/.test(h);out.helpGate=h.includes('울타리 문은 주인이');closePanel();
      out.rod3=NPC94.fish.some(e=>e[0]==='rod3');SELL94.k='fish';S.coins=99999;delete S.inv.rod3;openPanel('npc94');await W(150);const i=NPC94.fish.findIndex(e=>e[0]==='rod3');npc94Do(i);out.boughtRod3=invN('rod3');closePanel();
      const tl=[];const _t=$('toast');toast('지렁이 미끼을(를) 끼웠어요');tl.push(_t.textContent);toast('돌 울타리 문이(가) 부서졌어요');tl.push(_t.textContent);toast('구리(으)로 바꿨어요 · 집(으)로');tl.push(_t.textContent);
      give('shoes_boot',1);openPanel('bag');bagTap('shoes_boot');tl.push(_t.textContent);closePanel();give('rod2',1);openPanel('bag');bagTap('rod2');tl.push(_t.textContent);closePanel();out.toasts=tl;return out}""")
    # 저장 → 다시 켜기: 문 열림·표지판 글·그물 시간이 남는지
    await ev("()=>{const s=structs.find(q=>q.t==='gate_wood'&&q.own);if(!s.open){target={k:'s',s};inp.actEdge=true;P.x=s.x;P.z=s.z+1;interact();inp.actEdge=false}save()}")
    await pg.reload();await pg.wait_for_selector('#title:not(.hide)',timeout=120000);await pg.wait_for_timeout(1200)
    await pg.click('#tCont');await pg.wait_for_timeout(3500)
    R['reload']=await ev("()=>{const g=structs.find(q=>q.t==='gate_wood'&&q.own),s=structs.find(q=>q.t==='sign'&&q.own),n=structs.find(q=>q.t==='fnet'&&q.own);return{gateOpen:g?!!g.open:null,gatePass:g?walk(g.x,g.z,.42,P)===null:null,sign:s?s.txt99:null,net:n?net99N(n):null}}")
    ok=lambda c:bool(c)
    G=R['gate'];S_=R['sit'];T=R['text']
    R['ALL']=all([G.get('placed'),not G.get('open0'),not G.get('passClosed'),G.get('enemyClosed'),G.get('labFront')=='🚪 문 열기',G.get('labSide') is None,G.get('openAfter'),G.get('saved'),G.get('passOpen'),not G.get('enemyOpen'),
        G.get('labOpen')=='🚪 문 닫기',G.get('closeBlocked'),G.get('closedAgain'),G.get('labOther')=='🔒 잠긴 문',not G.get('otherOpened'),R['gateTouch']['open'],
        all(v['blocks'] for v in R['gateAll'].values()),all(v['ok'] and v['placed'] and v['used'] and v['icon'] for k,v in R['kits'].items() if k!='homeHidden'),R['kits']['homeHidden'],
        all(S_[k]['sat'] and S_[k]['lab']=='🪑 앉기' and S_[k]['dx']<.05 for k in ['chair','sofa','seat_bench'] if k in S_),S_['chair']['stoodByJoy'],S_['sofa']['stoodByJoy'],S_['backLab'] is None,R['sitStand']['stood'],
        all(R['heat'][t]['panel'] is None and R['heat'][t]['lab'] is None for t in ['fireplace','oven_garden','stove'] if t in R['heat']),R['heat']['coldAlone'],not R['heat']['coldStove'],
        R['sign']['txt']=='낚시 캠프 → 이쪽',R['sign']['otherLab'] is None,(R['net'].get('skip') or (R['net'].get('got')==2 and R['net'].get('cap')==4 and R['net'].get('swimTgt') is not None)),abs(R['spr']['k1']/R['spr']['k0']-1.2)<.01,
        (R['bat'].get('skip') or (R['bat']['lampGen']==1 and R['bat']['lampBat']==1 and R['bat']['lampEmpty']==0 and R['bat']['charged']>=1)),
        T['itemBad']==0,T['buildBad']==0,not T['helpBad'],T['helpGate'],T['boughtRod3']==1,T['toasts'][0].startswith('지렁이 미끼를'),'문이 부서' in T['toasts'][1],'구리로' in T['toasts'][2] and '집으로' in T['toasts'][2],T['toasts'][3].startswith('👟'),T['toasts'][4].startswith('🎣'),
        R['reload']['gateOpen'],R['reload']['gatePass'],R['reload']['sign']=='낚시 캠프 → 이쪽',(R['net'].get('skip') or R['reload']['net']==4)])
    print(json.dumps(R,ensure_ascii=False,indent=1))
