/* ===== 81차(규칙, 기획자 11-25 20:13) =====
   ① 수상 텐트·채굴 텐트 없앰('채굴 텐트나 수상 텐트 걍 없애 버립시다'): 키트·업그레이드(채굴 기지·낚시집·석유 시추 기지)까지.
      예전 저장에 지어 둔 것은 dropRemoved가 치우고 재료를 돌려줘요(텐트 재료 + 업그레이드 재료 + 넣어 둔 재료). 안에 놓았던 것은 44차 hkMigrate가 가방으로.
   ② 상인이 있는 곳마다 항구처럼 자판기 묶음(랜덤 자판기 · 재활용 쓰레기통 · 일반 자판기, 생선 자판기는 빼고):
      낚시섬(까마귀섬 낚시 캠프) · 식물섬(pis81.js가 놓아요) · 수달섬(요리·사냥 상인이 같은 섬이라 한 묶음).
      랜덤 자판기 물건은 자리 번호(pi 8·9·10)로 정해요(항구 0~7과 따로). 겨울 광물 줄이기는 r79.js THIN79.wRock. */
const R81_GONE={wtent:'수상 텐트',minetent:'채굴 텐트',minebase:'채굴 기지',fhouse:'낚시집',oilbase:'석유 시추 기지'};
const R81_BASE={minebase:'minetent',fhouse:'wtent',oilbase:'wtent'};
{const G={kit_wtent:'수상 텐트',kit_minetent:'채굴 텐트'};for(const k in G)delete ITEMS[k];Object.assign(REMOVED.n,G);
 const add=(a,b)=>{for(const k in b||{})a[k]=(a[k]||0)+b[k];return a};
 for(const t in R81_GONE){const b=BUILDS[t];if(!b)continue;const c=add({},b.c);if(R81_BASE[t]&&BUILDS[R81_BASE[t]])add(c,BUILDS[R81_BASE[t]].c);for(const k in c)if(!ITEMS[k])delete c[k];
  REMOVED.n[t]=R81_GONE[t];REMOVED.c[t]=c}
 for(const t in R81_GONE){const b=BUILDS[t];if(!b)continue;b.hide=1;delete b.kit;delete b.upg;delete b.upgs}   /* 정의는 멀티·옛 저장 읽기용으로만(지뢰와 같음) */
 if(typeof RECIPES!=='undefined')for(let i=RECIPES.length-1;i>=0;i--){const r=RECIPES[i];if(!ITEMS[r.id]||Object.keys(r.c||{}).some(k=>!ITEMS[k]))RECIPES.splice(i,1)}}
/* 예전 저장: 업그레이드하려고 넣어 둔 재료(s.upc)도 돌려주고, 내 기지·서 있던 자리가 없앤 집 앞이면 항구마을로 */
{const _dr=dropRemoved;dropRemoved=function(){const gone=(S.built||[]).filter(b=>R81_GONE[b.t]);
  for(const b of gone)if(b.upc)for(const k in b.upc)if(ITEMS[k]&&b.upc[k]>0)give(k,b.upc[k]);
  const r=_dr.apply(this,arguments);
  if(gone.length){const near=(x,z)=>gone.some(b=>Math.hypot(b.x-x,b.z-z)<9);
   if(S.home&&near(S.home.x,S.home.z))S.home={x:VIL.x,z:VIL.z};if(S.px!=null&&near(S.px,S.pz)){S.px=VIL.x;S.pz=VIL.z}}
  return r}}

