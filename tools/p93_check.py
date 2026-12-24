'''93차 검사: 집 구역 16.8m · 다 지은 크기로 겹침(남 4m 거리·내 것 3m까지 겹침) · 포탑은 내 집 구역만·원 색
 (사진 tools/out/p93_turret_ok.jpg·p93_turret_no.jpg, SHOTS=0이면 사진 없이)'''
import json,os
OUTD='tools/out';SH=os.environ.get('SHOTS','1')!='0'
async def steps(pg):
    res={}
    def ok(k,c,v=''): res[k]=bool(c);print('OK ' if c else 'BAD',k,json.dumps(v,ensure_ascii=False)[:500])
    await pg.wait_for_timeout(2500)
    r=await pg.evaluate('''()=>{const o={};const q=zoneRect(0,0,0,'ptent'),m=zoneMaxRect(0,0,0,'ptent'),w=zoneMaxRect(0,0,0,'wtent');
     o.side=+(q.hw*2).toFixed(2);o.depth=+(q.b+q.f).toFixed(2);o.maxSide=+(m.hw*2).toFixed(2);o.wMax=+(w.hw*2).toFixed(2);o.h2=+(zoneRect(0,0,0,'phouse2').hw*2).toFixed(2);return o}''')
    ok('size',r['side']==16.8 and r['depth']==16.8 and r['maxSide']==r['h2'] and r['maxSide']>20,r)
    # 겹침: 다 지은 크기(2층 집 한 변 약 20.6m) 기준
    r=await pg.evaluate('''()=>{const o={},S0=zoneMaxRect(0,0,0,'ptent').hw*2,mk=(x,own,t)=>({t:t||'ptent',x,z:0,r:0,own});
     const c=(x,own,t)=>zoneClash('ptent',0,0,0,mk(x,own,t),own);o.S=S0;
     o.otherTouch=c(S0+1,0);o.otherGap3=c(S0+3,0);o.otherGap5=c(S0+5,0);
     o.ownOver2=c(S0-2,1);o.ownOver4=c(S0-4,1);o.ownApart=c(S0+.5,1);
     o.tentVsHouse2=zoneClash('ptent',0,0,0,{t:'phouse2',x:S0+3,z:0,r:0},false);return o}''')
    ok('otherNeedsGap',r['otherTouch'] and r['otherGap3'] and not r['otherGap5'],r)
    ok('ownSlightOk',not r['ownOver2'] and r['ownOver4'] and not r['ownApart'],r)
    # 실제 zoneWhy 문구 + 텐트끼리 지금 크기로는 안 겹쳐도 막힘
    r=await pg.evaluate('''()=>{const x=P.x+60,z=P.z;const h=addStruct({t:'ptent',x,z,r:0,own:1});const o={};
     o.own18=zoneWhy('ptent',x+18,z,0,1);o.own16=zoneWhy('ptent',x+16,z,0,1);h.own=0;o.oth22=zoneWhy('ptent',x+22,z,0,1);o.oth26=zoneWhy('ptent',x+26,z,0,1);removeStruct(h);return o}''')
    ok('zoneWhy','하나만' in r['own18'] and '하나만' in r['own16'] and '다른 사람' in r['oth22'] and r['oth26']=='',r)
    # 포탑: 집 구역 안만
    r=await pg.evaluate('''()=>{let sp=null;const clear=(x,z)=>{for(const o of objs.values())if(dist(o.x,o.z,x,z)<11)return false;return !mesaAt(x,z,11)&&!structs.some(s=>dist(s.x,s.z,x,z)<12)};for(let a=0;a<4000&&!sp;a++){const x=200+(a*37.7)%600,z=200+(a*53.3)%600;if(hAt(x,z)>.6&&clear(x,z)&&!nobAt(x,z,3)&&Math.abs(hAt(x+5,z)-hAt(x,z))<.1)sp={x,z}}
     const o={sp};const t=addStruct({t:'ptent',x:sp.x,z:sp.z,r:0,own:1});o.tent=turret93Why(sp.x,sp.z+5);removeStruct(t);
     const h=addStruct({t:'phouse',x:sp.x,z:sp.z,r:0,own:1});o.house=turret93Why(sp.x,sp.z+5);o.out=turret93Why(sp.x,sp.z+20);o.zw=zoneWhy('turret',sp.x,sp.z+20,0,1);
     h.own=0;o.other=turret93Why(sp.x,sp.z+5);h.own=1;window._h93=h;return o}''')
    ok('turretRule',r['house']=='' and '텐트' in r['tent'] and '내 집 구역' in r['out'] and r['zw']==r['out'] and r['other']!='',r)
    r=await pg.evaluate('''()=>{const h=window._h93;P.x=h.x;P.z=h.z+3;give('turret_auto',1);setBuild('turret');BPIN.on=true;BPIN.x=h.x;BPIN.z=h.z+6;const g=ghostPos();ghost.userData.g=g;tur91RingUpd();r93Ring();
     const c1=tur91Ring&&tur91Ring.children[0].material.color.getHex();BPIN.x=h.x;BPIN.z=h.z+16;let g2;for(let k=0;k<12;k++){BPIN.x=h.x+(k-6)*1.3;g2=ghostPos();if(g2.why.indexOf('내 집')>=0)break};ghost.userData.g=g2;r93Ring();const c2=tur91Ring.children[0].material.color.getHex();
     return{ok:g.ok,why:g.why,why2:g2.why,c1:c1.toString(16),c2:c2.toString(16)}}''')
    ok('turretGhost',r['ok'] and r['c1']=='14c43c' and r['why2'].find('내 집 구역')>=0 and r['c2']=='f01e10',r)
    if SH:
        await pg.evaluate("()=>{const h=window._h93;give('stone',30);give('wood',10);P.x=h.x+4;P.z=h.z+4;BPIN.x=h.x+1;BPIN.z=h.z+5}");await pg.wait_for_timeout(700);await pg.screenshot(path=OUTD+'/p93_turret_ok.jpg')
        await pg.evaluate("()=>{const h=window._h93;BPIN.x=h.x+10.5;BPIN.z=h.z+4}");await pg.wait_for_timeout(700);await pg.screenshot(path=OUTD+'/p93_turret_no.jpg')
    await pg.evaluate("()=>{setBuild(null);BPIN.on=false;removeStruct(window._h93)}")
    print('ALL',all(res.values()))
