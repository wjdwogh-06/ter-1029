// 길 자리 찾기: node tools/road_route.js "이름" x1,z1 x2,z2 ... → roads.js ROAD_PTS 한 줄(2m 간격). 물은 되도록 좁고 얕은 곳으로 건너고, 살짝 구불구불하게.
const fs=require('fs'),vm=require('vm'),path=require('path');const c=vm.createContext({console,Math,document:{getElementById(){}},window:{}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/core.js'),'utf8')+';globalThis.G={buildHeights,PORTS,SUPS,WORLD_SEED,hAt,noise,inSafe};',c);const G=c.G;G.buildHeights(G.WORLD_SEED);
const N=500,S=2,K=(i,j)=>j*N+i;
function route(a,b){const cost=(i,j)=>{const x=i*S,z=j*S,h=G.hAt(x,z);if(h<-1)return 99;let k=1+Math.pow(G.noise(x*.028+7,z*.028+3,55),2)*3.4;if(h<.85)k+=h<.2?16:7;for(const s of G.SUPS){const d=Math.hypot(s.x-x,s.z-z);if(d<20&&Math.hypot(a[0]-x,a[1]-z)>16&&Math.hypot(b[0]-x,b[1]-z)>16)k+=12}return k};
 const g=new Float64Array(N*N).fill(1e18),from=new Int32Array(N*N).fill(-1),s=K(a[0]/S|0,a[1]/S|0),e=K(b[0]/S|0,b[1]/S|0),H=[[0,s]];g[s]=0;
 const push=v=>{H.push(v);let i=H.length-1;while(i){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let m=i,q=2*i+1;if(q<H.length&&H[q][0]<H[m][0])m=q;if(q+1<H.length&&H[q+1][0]<H[m][0])m=q+1;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return r};
 while(H.length){const[d,u]=pop();if(u===e)break;if(d>g[u])continue;const ui=u%N,uj=u/N|0;for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){if(!p&&!q)continue;const i=ui+p,j=uj+q;if(i<1||j<1||i>=N-1||j>=N-1)continue;const v=K(i,j),nd=d+cost(i,j)*(p&&q?1.414:1);if(nd<g[v]){g[v]=nd;from[v]=u;push([nd,v])}}}
 const L=[];for(let u=e;u>=0;u=from[u])L.push([u%N*S,(u/N|0)*S]);return L.reverse()}
const pts=process.argv.slice(3).map(q=>q.split(',').map(Number));let L=[];for(let i=0;i<pts.length-1;i++){const r=route(pts[i],pts[i+1]);r[0]=pts[i];r[r.length-1]=pts[i+1];L=L.concat(i?r.slice(1):r)}
for(let k=0;k<14;k++)L=L.map((p,i)=>i&&i<L.length-1?[(L[i-1][0]+p[0]*2+L[i+1][0])/4,(L[i-1][1]+p[1]*2+L[i+1][1])/4]:p);
const o=[L[0]];let acc=0;for(let i=1;i<L.length;i++){let a=L[i-1];const b=L[i];let d=Math.hypot(b[0]-a[0],b[1]-a[1]);while(acc+d>=2){const t=(2-acc)/d;a=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];o.push(a);d=Math.hypot(b[0]-a[0],b[1]-a[1]);acc=0}acc+=d}
let wet=0;for(const p of o)if(G.hAt(p[0],p[1])<.3)wet++;console.error(process.argv[2],'길이',o.length*2,'m · 물 위',wet*2,'m');
console.log(` ['${process.argv[2]}','${o.map(p=>p.map(v=>+v.toFixed(1)).join(',')).join(' ')}'],`);
