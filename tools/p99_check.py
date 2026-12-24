'''99차 검사: 울타리 문 직접 열고 닫기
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
    # 성문도 같은 규칙
    R['gateAll']=await ev("""()=>{const out={};for(const t of Object.keys(BUILDS).filter(k=>BUILDS[k].gate&&!BUILDS[k].hide)){const s=addStruct({t,x:B99[0]+6,z:B99[1]-4,r:0,own:1});out[t]={lab:sLabel(s)!==undefined,blocks:walk(s.x,s.z,.42,P)!==null};removeStruct(s)}return out}""")
    print(json.dumps(R,ensure_ascii=False));g=R['gate'];print('ALL',g.get('placed') and not g['passClosed'] and g['openAfter'] and g['passOpen'] and g['closeBlocked'] and g['closedAgain'] and not g['otherOpened'] and R['gateTouch']['open'] and all(v['blocks'] for v in R['gateAll'].values()))
