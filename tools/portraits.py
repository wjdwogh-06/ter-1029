# 캐릭터 고르는 그림(assets/ch_*.png) 다시 만들기: 캐릭터 모양을 고쳤을 때 python3 tools/gt.py tools/portraits.py
import base64
async def steps(pg):
    for v in [k for k in (await pg.evaluate("()=>[...Object.keys(ISL_COL),'dog','plat']"))]:
        if not await pg.evaluate("v=>!!DGV[v]",v):print('없음',v);continue
        u=await pg.evaluate("v=>dgPortrait(v)",v);open(os.path.join(ROOT,'assets','ch_'+v+'.png'),'wb').write(base64.b64decode(u.split(',')[1]));print(v,len(u))
    print(await pg.evaluate("()=>Object.keys(ISL_COL)"))
