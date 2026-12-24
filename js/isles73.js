'use strict';
/* ===== 73차(디자인, 기획자 11-23 21:07) =====
   ① 조약돌섬(333,141)·안개섬(865,417): 섬 전체가 특수 보급지. 섬을 다 덮는 빨간 설치 금지 원, 특수 보급 상자 6개,
      경계병(새 적 '경계병' sentry, 소총·철모)이 모래주머니 초소 네 곳에서 지켜요. 감시탑·깃발·신호등·천막·무전 책상·낙하산·드럼통·경고판.
      경계병: 플레이어가 섬 둘레 100m 안이면 나타나고 130m 밖이면 사라져요(살아 있는 수는 기억). 섬 위(또는 바로 앞 물)에서 18m 안이면
      같은 섬 경계병이 다 같이 덤비고, 섬을 떠나면 초소로 돌아가요. 쓰러뜨리면 실제 시간 20분 뒤 다시 서 있어요(임시).
   ② 깊은 바다(기획자: '해안가에서 대략 10m, 10캐릭터 정도. 가다가 다른 섬과 애매하게 만나면 깊은 바다는 만들되 얕은 바다 판정을 후하게'):
      땅(높이 0 위)에서 10m 넘게 떨어진 바다 = 깊은 바다. 좁은 물길에서 생기는 폭 12m 아래 깊은 띠는 얕은 바다로 쳐요(열림 연산, 반지름 6m)
      → 섬 사이 물길이 약 32m보다 좁으면 다 얕은 바다. 강·작은 만은 저절로 얕은 바다.
      74차(기획자 11-23 22:16: '등대 주변 제외하고 나머지 모든 섬들 해안가 기준으로 깊은 바다를 10m에서 30m로'): 섬 해안에서 30m,
      등대가 서 있는 바위섬(등대 6곳) 둘레만 10m. 섬 사이 물길이 약 72m보다 좁으면 다 얕은 바다.
      기획자 결정(물어봄): **색으로만 구분** — 얕은 바다는 밝게, 깊은 바다는 진한 파랑 + 경계에 옅은 테두리. 규칙(헤엄·에너지 등)은 그대로.
      규칙 담당이 쓸 수 있게: seaDeep(x,z) = 깊은 바다면 true, seaShore(x,z) = 가장 가까운 땅까지 m(255까지).
   ③ 겨울: winter.js가 동북섬 + 띠섬 + 해달섬(WNT_NAMES)을 겨울로 칠해요.
   ④ 돌다리: 동북섬 ↔ 띠섬(긴 다리) + 띠섬 ↔ 해달섬(짧은 다리). 띠섬이 가운데라 두 다리로 이어져요. 돌 아치·난간·등불·눈.
      걷는 바닥은 보이지 않는 부두(addDock), 양옆은 보이지 않는 벽(떨어지지 않음) — 69차 수달섬 나무 다리와 같은 방식. */

/* ---------- ② 깊은 바다 ---------- */
const SEA73={N:1000,R:30,RL:10,LHR:26,open:6,m:null,d:null,tex:null,nd:0,n0:0,map:0};   /* 74차(기획자 11-23 22:16): 해안 30m(R), 등대 바위섬 둘레만 10m(RL) — 등대 가운데 LHR 안 땅 = 등대 바위섬 */
function sea73EDT1(f,n,d,v,zz){let k=0;v[0]=0;zz[0]=-1e30;zz[1]=1e30;
 for(let q=1;q<n;q++){let s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);while(s<=zz[k]){k--;s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}k++;v[k]=q;zz[k]=s;zz[k+1]=1e30}
 k=0;for(let q=0;q<n;q++){while(zz[k+1]<q)k++;const dq=q-v[k];d[q]=dq*dq+f[v[k]]}}
function sea73EDT(g,N){const f=new Float64Array(N),d=new Float64Array(N),v=new Int32Array(N),zz=new Float64Array(N+1);   /* 정확한 거리 변환(Felzenszwalb), 칸 단위 제곱 거리 */
 for(let x=0;x<N;x++){for(let y=0;y<N;y++)f[y]=g[y*N+x];sea73EDT1(f,N,d,v,zz);for(let y=0;y<N;y++)g[y*N+x]=d[y]}
 for(let y=0;y<N;y++){const o=y*N;for(let x=0;x<N;x++)f[x]=g[o+x];sea73EDT1(f,N,d,v,zz);for(let x=0;x<N;x++)g[o+x]=d[x]}}
function sea73Build(){const N=SEA73.N,c=WS/N,INF=1e20,NN=N*N,g=new Float64Array(NN),land=new Uint8Array(NN);
 /* 등대가 서 있는 바위섬(등대 가운데 LHR 안의 땅)은 따로: 둘레 10m만, 나머지 섬 해안은 30m */
 const LH=LH_SITES.map((L,i)=>i).filter(i=>!LH_GONE.includes(i)&&!LH_ISLE.includes(i)).map(i=>LH_SITES[i]),lhr2=SEA73.LHR**2,lhl=new Uint8Array(NN);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=(i+.5)*c,z=(j+.5)*c;land[k]=hAt(x,z)>0?1:0;if(land[k])for(const L of LH)if((x-L[0])**2+(z-L[1])**2<lhr2){lhl[k]=1;break}}
 const gl=new Float64Array(NN);for(let k=0;k<NN;k++){g[k]=land[k]?0:INF;gl[k]=lhl[k]?0:INF}sea73EDT(g,N);sea73EDT(gl,N);
 const gm=new Float64Array(NN);for(let k=0;k<NN;k++)gm[k]=land[k]&&!lhl[k]?0:INF;sea73EDT(gm,N);
 const d=new Uint8Array(NN),deep0=new Uint8Array(NN),R2=(SEA73.R/c)**2,RL2=(SEA73.RL/c)**2;let n0=0;
 for(let k=0;k<NN;k++){const v=Math.sqrt(g[k]);d[k]=Math.min(255,Math.round(v*c));if(!land[k]&&gm[k]>R2&&gl[k]>RL2){deep0[k]=1;n0++}}
 /* 얕은 바다 후하게: 깊은 띠 중 폭이 좁은 것(반지름 open 원이 안 들어가는 곳)은 얕은 바다로 */
 const r2=(SEA73.open/c)**2;for(let k=0;k<NN;k++)g[k]=deep0[k]?INF:0;sea73EDT(g,N);
 for(let k=0;k<NN;k++)g[k]=g[k]>r2?0:INF;sea73EDT(g,N);
 const m=new Uint8Array(NN);let nd=0;for(let k=0;k<NN;k++)if(deep0[k]&&g[k]<=r2+1e-6){m[k]=1;nd++}
 SEA73.m=m;SEA73.d=d;SEA73.nd=nd;SEA73.n0=n0;
 /* 물 셰이더용 그림(경계를 2m쯤 부드럽게) */
 let a=new Float32Array(NN),b=new Float32Array(NN);for(let k=0;k<NN;k++)a[k]=m[k];
 for(let pass=0;pass<2;pass++){for(let j=0;j<N;j++){let s=0;const o=j*N;for(let i=-2;i<=2;i++)s+=a[o+Math.min(N-1,Math.max(0,i))];for(let i=0;i<N;i++){b[o+i]=s/5;s+=a[o+Math.min(N-1,i+3)]-a[o+Math.max(0,i-2)]}}
  for(let i=0;i<N;i++){let s=0;for(let j=-2;j<=2;j++)s+=b[Math.min(N-1,Math.max(0,j))*N+i];for(let j=0;j<N;j++){a[j*N+i]=s/5;s+=b[Math.min(N-1,j+3)*N+i]-b[Math.max(0,j-2)*N+i]}}}
 const px=new Uint8Array(NN);for(let k=0;k<NN;k++)px[k]=Math.round(a[k]*255);
 if(SEA73.tex)SEA73.tex.dispose();const t=new THREE.DataTexture(px,N,N,THREE.LuminanceFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;SEA73.tex=t}
function sea73K(x,z){const N=SEA73.N,i=Math.floor(x/WS*N),j=Math.floor(z/WS*N);return(i<0||j<0||i>=N||j>=N)?-1:j*N+i}
function seaDeep(x,z){if(!SEA73.m)return false;const k=sea73K(x,z);return k<0?true:SEA73.m[k]===1}
function seaShore(x,z){if(!SEA73.d)return 255;const k=sea73K(x,z);return k<0?255:SEA73.d[k]}
function sea73Water(){if(!water||!SEA73.tex)return;const M=water.material;let f=M.fragmentShader;
 const A='float t=smoothstep(0.,3.,d+n*.4);vec3 c=mix(cS,cD,t);';if(f.indexOf(A)<0||f.indexOf('tDp')>=0)return;
 f=f.replace('uniform sampler2D tH;','uniform sampler2D tH,tDp;').replace(A,
  /* 얕은 바다: 원래 색의 얕은 쪽만(최대 34%), 깊은 바다: 진한 파랑. 경계는 물결 잡음으로 살짝 들쭉날쭉 + 옅은 테두리 */
  'float dp=(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)?1.:texture2D(tDp,uv).r;float de=smoothstep(.34,.66,dp+(vn(vP.xz*.09+3.)-.5)*.34);'+
  'float t=mix(smoothstep(0.,3.,d+n*.4)*.34,.82+.18*smoothstep(4.,10.,d),de);vec3 c=mix(cS,cD,t);'+
  'float rim=max(0.,1.-abs(de-.42)*3.2);c=mix(c,mix(cS,vec3(.82,.94,1.),.3),rim*.2);');
 M.uniforms.tDp={value:SEA73.tex};M.fragmentShader=f;M.needsUpdate=true}
{const _bt=buildTerrain;buildTerrain=function(){_bt.apply(this,arguments);try{sea73Build();sea73Water()}catch(e){console.error('깊은 바다',e)}}}
/* 지도에도: 깊은 바다는 조금 더 진하게 */
function sea73Map(){if(!SEA73.m||!MAPC)return;const c=MAPC.getContext('2d'),im=c.getImageData(0,0,WS,WS),D=im.data;
 for(let j=0;j<WS;j++)for(let i=0;i<WS;i++){if(hAt(i+.5,j+.5)>=0)continue;const k=(j*WS+i)*4;if(seaDeep(i+.5,j+.5)){D[k]*=.8;D[k+1]*=.84;D[k+2]*=.9}else{D[k]=D[k]+(150-D[k])*.18;D[k+1]=D[k+1]+(214-D[k+1])*.18;D[k+2]=D[k+2]+(226-D[k+2])*.18}}
 c.putImageData(im,0,0);SEA73.map=1}

