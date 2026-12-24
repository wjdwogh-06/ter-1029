'use strict';
/* ===== 92차(기획자 11-29 13:35 — 디자인 대화에서 기획자 요청으로 규칙 일) =====
   ① 상호작용 창(작업대·굽기·상자·자판기…)이 화면을 다 가리지 않게 작게
   ② 관리자 아이템 목록: look.js에 모양만 있고 안 들어가 있던 설치물(텃밭 3×3·난로·배터리·스프링클러)을 키트로
   ③ 동굴 9999 보물 상자 없앰
   ④ 일반 보급지 상자 4~8개(곳마다 섞어서), 큰 보급 기지도 8개. 특수 보급지(동북섬 동쪽 겨울 분지)는 3개 그대로
   ⑤ 모터보트 = 기름 1통에 10분(달릴 때만 닳아요), 기름이 없으면 못 움직여요
   ⑥ 표적용 허수아비: 때리면 피해 숫자만 떠요(안 부서짐) */

/* ---------- ① 창 크기 ---------- */
{const _l=layoutPanel;layoutPanel=function(){_l.apply(this,arguments);const el=$('panel');if(!panel||el.classList.contains('side'))return;
 const port=VW<=VH,big=panel==='devitem'||panel==='dev'||panel==='map';if(big)return;
 const w=port?Math.min(VW-24,520):Math.round(clamp(VW*.6,340,700)),h=port?Math.round(clamp(VH*.6,320,620)):Math.round(clamp(VH*.8,240,440));
 Object.assign(el.style,{width:w+'px',height:h+'px',left:'',top:port?Math.round((VH-h)/2)+'px':Math.round((VH-h)/2)+'px',transform:'translateX(-50%)'});
 if(panel==='box'&&typeof boxFit==='function')try{boxFit()}catch(e){}}}

/* ---------- ④ 보급지 상자 수 ---------- */
const SUP92={min:4,max:8,big:8};
const sup92Want=i=>SUP92.min+Math.floor(hash(i,7,92)*(SUP92.max-SUP92.min+1));
{const _sb=spBuild;spBuild=function(s){const r=_sb.apply(this,arguments);try{sup92More(s)}catch(e){console.error('92차 보급 상자',e)}return r}}
function sup92More(s){const i=s.i,T=SPT[SP_THEME[i]%SPT.length],m=i%2?-1:1,th=spGateDir(s),c=Math.cos(th),sn=Math.sin(th),F=SPF[SPF.length-1]||{hx:7.4,hz:7};
 const W=(lx,lz)=>{lx*=m;return[s.x+lx*c+lz*sn,s.z-lx*sn+lz*c]},want=sup92Want(i),have=s.cr?s.cr.length:0;if(have>=want)return;
 const keep=[];for(const d of T.de||[])keep.push([d[1],d[2],1.5]);for(const q of T.sb||[])keep.push([q[0],q[1],2.2]);if(T.tw)keep.push([T.tw[0],T.tw[1],2.4]);
 for(const q of[T.lamp,T.smoke,T.sign])if(q)keep.push([q[0],q[1],1.2]);for(const q of T.st||[])keep.push([q[1],q[2],2.2]);for(const q of T.cr)keep.push([q[0],q[1],0]);
 const hx=(F.hx||7.4)-1.5,hz=(F.hz||7)-1.5,y0=hAt(s.x,s.z),C=[];
 for(let lx=-hx;lx<=hx+.01;lx+=1.15)for(let lz=-hz;lz<=hz+.01;lz+=1.15){if(Math.abs(lx)<2.1&&lz>hz-3.2)continue;   /* 문에서 들어오는 길은 비워요 */
  if(keep.some(k=>Math.hypot(k[0]-lx,k[1]-lz)<k[2]))continue;C.push([lx,lz,hash(Math.round(lx*10),Math.round(lz*10),i*7+3)])}
 C.sort((a,b)=>a[2]-b[2]);let k=have;
 for(const [lx,lz] of C){if(k>=want)break;const [x,z]=W(lx,lz),h=hAt(x,z);if(h<.5||Math.abs(h-y0)>.3||onDock(x,z))continue;
  if(s.cr.some(o=>Math.hypot(o.x-x,o.z-z)<1.75))continue;if(blocked(x,z,T.wh?1.95:.75))continue;
  const o=addStruct({t:'supply',x,z,r:th+hash(k,i,5)*1.2-.6,yo:0});o.li='s'+i+'_'+k;s.cr.push(o);k++}}

