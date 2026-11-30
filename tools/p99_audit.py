'''99차 점검: 아이템·설치물·라벨에서 빠진 설정·어색한 것 찾기 (python3 tools/gt.py tools/p99_audit.py) → tools/out/p99_audit.json'''
import json,os
async def steps(pg):
    r=await pg.evaluate(r"""()=>{
 const out={};const bad=/임시|준비 중|나중에|아직|기획자/;
 const ids=Object.keys(ITEMS);out.nItems=ids.length;
 out.descBad=ids.filter(k=>ITEMS[k].d&&bad.test(ITEMS[k].d)).map(k=>k+' | '+ITEMS[k].n+' | '+ITEMS[k].d);
 out.noDesc=ids.filter(k=>!ITEMS[k].d&&!ITEMS[k].old).map(k=>k+' '+ITEMS[k].n);
 out.noIcon=ids.filter(k=>!ICON[k]).map(k=>k+' '+ITEMS[k].n);
 out.kitNoBuild=ids.filter(k=>ITEMS[k].ty==='kit'&&!BUILDS[ITEMS[k].b]).map(k=>k+' -> '+ITEMS[k].b);
 const bk=Object.keys(BUILDS);
 out.buildBad=bk.filter(k=>BUILDS[k].d&&bad.test(BUILDS[k].d)&&!BUILDS[k].hide).map(k=>k+' | '+BUILDS[k].n+' | '+BUILDS[k].d);
 // 휴대폰에선 키트로만 지어요: 숨김 아닌 설치물 중 키트가 없는 것
 const kitOf={};ids.forEach(k=>{const it=ITEMS[k];if(it.ty==='kit'&&it.b)kitOf[it.b]=k;if(it.b&&BUILDS[it.b])kitOf[it.b]=kitOf[it.b]||k});
 Object.keys(BUILDS).forEach(b=>{const d=BUILDS[b];if(d.kit&&ITEMS[d.kit])kitOf[b]=kitOf[b]||d.kit});
 out.buildNoKit=bk.filter(k=>!BUILDS[k].hide&&!kitOf[k]).map(k=>k+' '+BUILDS[k].n);
 // 얻는 곳
 const src=new Set();const add=a=>a&&a.forEach(x=>src.add(Array.isArray(x)?x[0]:x));
 try{for(let h=0;h<600;h++)for(let pi=0;pi<12;pi++)add(vendItems(pi,h*VEND.per+5))}catch(e){out.vendErr=String(e)}
 try{add(r94NormIds());add(r94SpecialIds())}catch(e){}
 try{Object.values(NPC94).forEach(add)}catch(e){}
 try{Object.values(PV84.items).forEach(add)}catch(e){}
 try{add(PV79.items)}catch(e){}
 try{CR_LIST.forEach(r=>src.add(r.id||r.o||r.out))}catch(e){}
 try{RECIPES.forEach(r=>src.add(r.id))}catch(e){}
 try{FISH_LIST.forEach(f=>{src.add(f.id);src.add('c'+f.id)})}catch(e){}
 try{PLANTS.forEach(p=>{src.add(p.id);src.add('seed_'+p.id)})}catch(e){}
 try{Object.values(R94TR).forEach(a=>a.forEach(q=>src.add(q[0])))}catch(e){}
 try{Object.values(SM95.ore).forEach(x=>src.add(x));Object.keys(SM95.ore).forEach(x=>src.add(x))}catch(e){}
 try{GEM82.ids.forEach(x=>src.add(x))}catch(e){}
 try{SHOP.sell.forEach(x=>src.add(x.id||x[0]||x))}catch(e){}
 ['wood','stone','coin','rbox','meat','mush','mush_poison','mush_censer'].forEach(x=>src.add(x));
 ids.forEach(k=>{if(/^gr_|^ss_|^c[a-z_]*f_/.test(k))src.add(k)});
 out.noSource=ids.filter(k=>!src.has(k)&&!ITEMS[k].old&&!ITEMS[k].hide).map(k=>k+' '+ITEMS[k].n+' ('+ITEMS[k].ty+')');
 // 가방에서 누르면 무엇이 되나
 const toasts=[];const _t=toast;toast=function(m){toasts.push(String(m));return _t.apply(this,arguments)};
 const tap=[];
 for(const k of ids){const it=ITEMS[k];if(it.old||k==='coin')continue;
  toasts.length=0;S.inv={};S.inv[k]=1;try{if(typeof bmode!=='undefined')bmode=null}catch(e){}
  let err='';try{openPanel('bag');bagTap(k)}catch(e){err=String(e).slice(0,80)}
  let bm='';try{bm=bmode?(bmode.id||bmode.b||bmode.t||'on'):''}catch(e){}
  tap.push([k,it.n,it.ty,toasts.join(' / ').slice(0,120),bm,err,curId()]);
  try{closePanel()}catch(e){};try{bmode=null}catch(e){};S.quick=[null,null,null,null,null];S.sel=0}
 toast=_t;out.tap=tap;
 out.tapNothing=tap.filter(t=>!t[3]&&!t[4]&&t[6]!==t[0]).map(t=>t.slice(0,3).join(' '));
 out.tapErr=tap.filter(t=>t[5]).map(t=>t[0]+' '+t[5]);
 return out}""")
    open(os.path.join(OUT,'p99_audit.json'),'w').write(json.dumps(r,ensure_ascii=False,indent=1))
    for k,v in r.items():
        if k=='tap':continue
        print('##',k,len(v) if isinstance(v,list) else v)
        if isinstance(v,list):
            for x in v[:200]:print('  ',x)
