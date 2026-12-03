'''103차(규칙) 동굴 테마 시안 — 전체 구조 지도 그림.
tools/cave103_layout.js(방·동굴길·호수·광차 철길·역·보급지)를 node로 재서 위에서 본 지도를 그려요.
사용: python3 tools/cave103_map.py  → tools/out/cave103_map.png (게임은 안 바꿔요)
필요: node, numpy, scipy, Pillow, fontTools(게임 글꼴 woff2 → ttf)'''
import os,json,subprocess,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy import ndimage
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=os.path.join(ROOT,'tools','out');TMP='/tmp/cave103';os.makedirs(OUT,exist_ok=True);os.makedirs(TMP,exist_ok=True)
JS=r'''const vm=require('vm'),fs=require('fs');const ROOT=process.argv[2],TMP=process.argv[3];const sb={console,Math};vm.createContext(sb);
vm.runInContext(fs.readFileSync(ROOT+'/js/core.js','utf8'),sb);
vm.runInContext(fs.readFileSync(ROOT+'/tools/cave103_layout.js','utf8')+';this.CV103=CV103;this.cv103field=cv103field;',sb);
const CV=sb.CV103,R=CV.R,c=CV.c,n=Math.floor(2*R/c)+1;const W=new Float32Array(n*n),L=new Float32Array(n*n),T=new Uint8Array(n*n);
for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=sb.cv103field(-R+i*c,-R+j*c),k=j*n+i;W[k]=Math.min(o.f,-1-o.lk);L[k]=o.lk;T[k]=o.th}
fs.writeFileSync(TMP+'/W.bin',Buffer.from(W.buffer));fs.writeFileSync(TMP+'/L.bin',Buffer.from(L.buffer));fs.writeFileSync(TMP+'/T.bin',Buffer.from(T.buffer));
fs.writeFileSync(TMP+'/meta.json',JSON.stringify({n,c,R,rails:CV.rails,stations:CV.stations,supply:CV.supply,lakes:CV.lakes,thF:CV.thF,tun:CV.tun.map(t=>({w:t.w,p:t.p,rail:t.rail||0}))}));'''
open(TMP+'/sample.js','w').write(JS)
subprocess.run(['node',TMP+'/sample.js',ROOT,TMP],check=True)
M=json.load(open(TMP+'/meta.json'));n=M['n'];c=M['c'];R=M['R']
W=np.fromfile(TMP+'/W.bin',np.float32).reshape(n,n);L=np.fromfile(TMP+'/L.bin',np.float32).reshape(n,n);T=np.fromfile(TMP+'/T.bin',np.uint8).reshape(n,n)
floor0=W>0;area=float(floor0.sum()*c*c);lakeA=float(((L>0)&(W<=0)).sum()*c*c)

# ---- 글꼴(게임 글꼴 나눔스퀘어라운드) ----
def font(w,sz):
    p=f'{TMP}/nsr{w}.ttf'
    if not os.path.exists(p):
        from fontTools.ttLib import TTFont
        f=TTFont(f'{ROOT}/assets/fonts/NanumSquareRound{w}.woff2');f.flavor=None;f.save(p)
    return ImageFont.truetype(p,sz)

PX=1.45;MS=int(2*R*PX);PAD=40;TOP=150;BOT=300;IW=MS+PAD*2;IH=MS+TOP+BOT
def P(x,z):return(PAD+(x+R)*PX,TOP+(z+R)*PX)
k=PX*c
Wz=ndimage.zoom(W,k,order=1)[:MS,:MS];Lz=ndimage.zoom(L,k,order=1)[:MS,:MS];Tz=ndimage.zoom(T,k,order=0)[:MS,:MS]
rng=np.random.default_rng(7);nz=ndimage.gaussian_filter(rng.random((MS,MS)),3);nz=(nz-nz.mean())/nz.std()
nz2=ndimage.gaussian_filter(rng.random((MS,MS)),14);nz2=(nz2-nz2.mean())/nz2.std()
def hexc(h):return np.array([(h>>16)&255,(h>>8)&255,h&255],np.float32)
# 지도용 바닥 색(게임 색을 조금 밝게)
FL=[0xd6a868,0xd99b5c,0x86b46e,0xa59ccc,0xe2c995,0xc8a77c,0xc77f62,0xa3a9b4,0x94b0c6,0xe0b783]
img=np.zeros((MS,MS,3),np.float32)
rock=np.array([44,42,52],np.float32);img[:]=rock*(1+.05*nz2[...,None])[...,0:1]
pal=np.stack([hexc(h) for h in FL])
fl=pal[Tz]*(1+.035*nz[...,None]+.04*nz2[...,None])
a=np.clip(Wz*1.6+.5,0,1)[...,None]
# 벽 그늘(바닥 가장자리)과 벽 윗면 띠(바위 쪽)
rim=np.clip(1-Wz/1.8,0,1)[...,None]*(Wz>0)[...,None];fl=fl*(1-.28*rim)
wallTop=((Wz<0)&(Wz>-3.2))[...,None]*np.clip(1+Wz/3.2,0,1)[...,None];img=img*(1-wallTop)+np.array([96,90,104],np.float32)*wallTop
img=img*(1-a)+fl*a
lake=(Lz>0)&(Wz<=0);la=np.clip(Lz*1.2,0,1)[...,None]
water=np.array([58,150,190],np.float32)*(1-la)+np.array([34,96,140],np.float32)*la
img=np.where(lake[...,None],water*(1+.03*nz[...,None]),img)
shore=((Lz>-1.2)&(Lz<=0.4)&(Wz>-1))[...,None];img=img*(1-.35*shore)+np.array([235,230,200],np.float32)*.35*shore
im=Image.new('RGB',(IW,IH),(250,244,230));im.paste(Image.fromarray(np.clip(img,0,255).astype(np.uint8)),(PAD,TOP))
d=ImageDraw.Draw(im)
# 지도 테두리
d.rounded_rectangle([PAD-4,TOP-4,PAD+MS+4,TOP+MS+4],radius=10,outline=(91,61,43),width=4)

# ---- 광차 철길 ----
def poly_smooth(p,step=3.0):
    pts=[];P_=np.array(p,float)
    for i in range(len(P_)-1):
        p0=P_[max(i-1,0)];p1=P_[i];p2=P_[i+1];p3=P_[min(i+2,len(P_)-1)]
        L_=np.linalg.norm(p2-p1);m=max(2,int(L_/step))
        for t in np.linspace(0,1,m,endpoint=False):
            t2,t3=t*t,t*t*t;pts.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3))
    pts.append(P_[-1]);return pts
for r in M['rails']:
    pts=[P(x,z) for x,z in poly_smooth(r)]
    for i in range(0,len(pts)-1,2):
        (x0,y0),(x1,y1)=pts[i],pts[i+1];dx,dy=x1-x0,y1-y0;l=math.hypot(dx,dy) or 1;nx,ny=-dy/l*5.5,dx/l*5.5
        d.line([(x0-nx,y0-ny),(x0+nx,y0+ny)],fill=(120,78,44),width=3)
    for s in(-1,1):
        q=[]
        for i in range(len(pts)):
            a_=pts[max(i-1,0)];b_=pts[min(i+1,len(pts)-1)];dx,dy=b_[0]-a_[0],b_[1]-a_[1];l=math.hypot(dx,dy) or 1
            q.append((pts[i][0]-dy/l*3.2*s,pts[i][1]+dx/l*3.2*s))
        d.line(q,fill=(58,63,79),width=2,joint='curve')

# ---- 글자 도우미 ----
def text(x,y,s,sz,fill=(255,255,255),stroke=(59,40,28),sw=5,w='EB',anchor='mm'):
    d.text((x,y),s,font=font(w,sz),fill=fill,stroke_width=sw,stroke_fill=stroke,anchor=anchor)
def pill(x,y,s,sz,bg,fg=(255,255,255),pad=10):
    f=font('EB',sz);b=d.textbbox((0,0),s,font=f);w_=b[2]-b[0];h_=b[3]-b[1]
    d.rounded_rectangle([x-w_/2-pad,y-h_/2-pad*.7,x+w_/2+pad,y+h_/2+pad*.8],radius=(h_+pad*1.5)/2,fill=bg,outline=(255,255,255),width=3)
    d.text((x,y+1),s,font=f,fill=fg,anchor='mm')
def cart_icon(x,y,s=1.0,body=(58,166,176)):
    w_=18*s;h_=11*s
    d.polygon([(x-w_,y-h_),(x+w_,y-h_),(x+w_*.78,y+h_*.55),(x-w_*.78,y+h_*.55)],fill=body,outline=(247,240,227))
    d.rectangle([x-w_-2,y-h_-4*s,x+w_+2,y-h_],fill=(247,240,227))
    for e in(-1,1):d.ellipse([x+e*w_*.5-5*s,y+h_*.3,x+e*w_*.5+5*s,y+h_*.3+10*s],fill=(44,51,70))
def crate(x,y,s,col):
    d.rounded_rectangle([x-s,y-s,x+s,y+s],radius=4,fill=col,outline=(255,255,255),width=3);d.line([(x-s+4,y),(x+s-4,y)],fill=(255,255,255),width=2)

# ---- 구역 이름 ----
Z=[('중앙 광부 마을',0,-34,48),('옛 광산',258,-2,44),('지하 호수',222,-246,46),('수정 동굴',-282,-178,44),('버섯 숲',-246,206,46),
   ('지하 투기장',266,344,36),('북쪽 깊은 갱도',12,-304,32),('서쪽 웅덩이',-330,-46,30),('남쪽 사암 동굴',34,214,30)]
for s,x,z,sz in Z:
    X,Y=P(x,z);text(X,Y,s,sz)
for s,x,z in[('특수 보급',266,276),('특수 보급',12,-232)]:
    X,Y=P(x,z);pill(X,Y,s,22,(219,90,76))
for s,x,z,ang in[('긴 동굴길',-374,-70,90),('긴 동굴길',372,-104,-90),('긴 동굴길',-46,334,0),('긴 동굴길',90,300,0)]:
    X,Y=P(x,z);f=font('B',24);b=d.textbbox((0,0),s,font=f);tw,th_=b[2]-b[0]+12,b[3]-b[1]+12
    t=Image.new('RGBA',(tw,th_),(0,0,0,0));ImageDraw.Draw(t).text((6,4),s,font=f,fill=(236,226,206),stroke_width=3,stroke_fill=(44,42,52));t=t.rotate(ang,expand=True)
    im.paste(t,(int(X-t.width/2),int(Y-t.height/2)),t)
d=ImageDraw.Draw(im)
# 낚시 표시
for (x,z) in[(250,-210),(-196,282),(-352,40),(-246,-218)]:
    X,Y=P(x,z);pill(X,Y,'낚시',20,(47,143,153))
# ---- 보급지 ----
for x,z,sp in M['supply']:
    X,Y=P(x,z)
    if sp:crate(X,Y,15,(219,90,76))
    else:crate(X,Y,11,(58,166,176))
# ---- 광차 역 ----
for nm,x,z,a_ in M['stations']:
    X,Y=P(x,z);r=30 if nm=='중앙 역' else 25
    d.ellipse([X-r,Y-r,X+r,Y+r],fill=(91,61,43),outline=(255,244,214),width=4);cart_icon(X,Y-1,1.0 if r==30 else .82)
    pill(X,Y+r+24,nm,24,(91,61,43))
# 시작·안전 구역 표시(중앙 역)
X,Y=P(0,32);text(X,Y+92,'시작 · 안전 구역',22,fill=(255,247,210),sw=4)
# ---- 나침반·축척 ----
cx,cy=PAD+MS-64,TOP+70
d.ellipse([cx-40,cy-40,cx+40,cy+40],fill=(250,244,230),outline=(91,61,43),width=3);d.polygon([(cx,cy-30),(cx-12,cy+8),(cx+12,cy+8)],fill=(219,90,76));text(cx,cy+22,'북',22,fill=(91,61,43),stroke=(250,244,230),sw=2)
sx,sy=PAD+30,TOP+MS-40;L100=100*PX
d.rectangle([sx-10,sy-34,sx+L100*2+60,sy+20],fill=(250,244,230));
for i in range(2):d.rectangle([sx+i*L100,sy-6,sx+(i+1)*L100,sy+6],fill=(91,61,43) if i%2==0 else (250,244,230),outline=(91,61,43),width=2)
text(sx,sy-20,'0',18,fill=(91,61,43),stroke=(250,244,230),sw=2);text(sx+L100,sy-20,'100m',18,fill=(91,61,43),stroke=(250,244,230),sw=2);text(sx+L100*2,sy-20,'200m',18,fill=(91,61,43),stroke=(250,244,230),sw=2)
# ---- 제목 ----
d.text((PAD,38),'동굴 맵 구조 (시안)',font=font('EB',54),fill=(91,61,43))
d.text((PAD,104),f'840m × 840m (지금 맵보다 넓이 30% 작게) · 걸어 다니는 바닥 약 {area/1e4:.1f}만㎡ + 지하 호수 {lakeA/1e4:.1f}만㎡',font=font('B',27),fill=(140,104,80))
# ---- 범례 ----
ly=TOP+MS+40;col=[PAD,PAD+IW//2-20]
items=[('station','광차 역 (6곳) — 항구 대신, 역끼리 광차로 이동'),('rail','광차 철길 — 중앙 역에서 다섯 갈래'),('tunnel','긴 동굴길 — 걸어서 도는 바깥 고리'),
       ('big','큰 동굴 6 · 중간·작은 동굴 30여 곳'),('supply','보급지'),('special','특수 보급지 (투기장·깊은 갱도)'),('lake','지하 호수·웅덩이 4곳 — 동굴 물고기 낚시'),('pillar','큰 동굴 속 점 = 돌기둥')]
f=font('B',27)
for i,(kd,s) in enumerate(items):
    x=col[i%2] if False else PAD;y=ly+i*32
for i,(kd,s) in enumerate(items):
    cxl=PAD+(i//4)*(IW//2-10);y=ly+(i%4)*60+14;ix=cxl+26
    if kd=='station':d.ellipse([ix-22,y-22,ix+22,y+22],fill=(91,61,43),outline=(255,244,214),width=3);cart_icon(ix,y-1,.7)
    elif kd=='rail':
        for t in range(-20,21,8):d.line([(ix+t,y-6),(ix+t,y+6)],fill=(120,78,44),width=3)
        d.line([(ix-24,y-3),(ix+24,y-3)],fill=(58,63,79),width=2);d.line([(ix-24,y+3),(ix+24,y+3)],fill=(58,63,79),width=2)
    elif kd=='tunnel':d.line([(ix-24,y+6),(ix-6,y-4),(ix+8,y+5),(ix+24,y-5)],fill=(200,167,124),width=10,joint='curve')
    elif kd=='big':d.ellipse([ix-24,y-16,ix+24,y+16],fill=(214,168,104))
    elif kd=='supply':crate(ix,y,11,(58,166,176))
    elif kd=='special':crate(ix,y,14,(219,90,76))
    elif kd=='lake':d.ellipse([ix-24,y-14,ix+24,y+14],fill=(46,120,166),outline=(235,230,200),width=3)
    elif kd=='pillar':d.ellipse([ix-24,y-16,ix+24,y+16],fill=(214,168,104));d.ellipse([ix-6,y-6,ix+6,y+6],fill=(44,42,52))
    d.text((ix+40,y),s,font=f,fill=(91,61,43),anchor='lm')
im.save(os.path.join(OUT,'cave103_map.png'),optimize=True)
print('map',IW,IH,'floor',round(area),'lake',round(lakeA))
