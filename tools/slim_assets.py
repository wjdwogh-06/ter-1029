'''모델 묶음 줄이기: 안 쓰는 모델·동작을 빼서 받는 양을 줄여요. 되돌리려면 git에서 assets/를 꺼내면 돼요.
 python3 tools/slim_assets.py   → assets/pack.json·pack_bin.json(쓰는 모델만), hero_glb.json(쓰는 동작만, 변하지 않는 채널은 뺌)'''
import json,base64,struct,re,glob,os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src=''.join(open(f,encoding='utf-8').read() for f in glob.glob('js/*.js') if 'three' not in f and 'GLTF' not in f)
P=json.load(open('assets/pack.json'));b=base64.b64decode(json.load(open('assets/pack_bin.json'))['b64'])
KEEP=[k for k in P['m'] if re.search(r"GEO\."+re.escape(k)+r"\b|g:'"+re.escape(k)+"'|OBJT.*'"+re.escape(k)+"'",src)]
DROP={'home_A','home_B','well','blacksmith','market','lumbermill','windmill','tower_A','tavern','tower_A_red','building_destroyed','tent','weaponrack','wheelbarrow','chest','keg','key','wall_straight','resource_lumber','resource_stone'}
ALSO={'crate_open','mountain_A','waterlily_A','tree_single_A','tree_single_B'}   # 이름을 이어 붙여 부르는 것
KEEP=[k for k in P['m'] if (k in KEEP or k in ALSO or k.startswith('rock_single')) and k not in DROP]
o0,o1,o2,o3=P['off'];nv=P['nv'];pos=norm=col=b'';idx=b'';m={};v=i=0
for k in KEEP:
    q=P['m'][k];a,n=q['v'],q['vc'];pos+=b[o0+a*12:o0+(a+n)*12];norm+=b[o1+a*3:o1+(a+n)*3];col+=b[o2+a*3:o2+(a+n)*3];idx+=b[o3+q['i']*4:o3+(q['i']+q['ic'])*4]
    m[k]=dict(q,v=v,i=i);v+=n;i+=q['ic']
pad=lambda x:x+b'\0'*(-len(x)%4)
norm=pad(norm);col=pad(col);off=[0,len(pos),len(pos)+len(norm),len(pos)+len(norm)+len(col)]
json.dump({'nv':v,'ni':i,'off':off,'m':m},open('assets/pack.json','w'),separators=(',',':'));json.dump({'b64':base64.b64encode(pos+norm+col+idx).decode()},open('assets/pack_bin.json','w'))
print('pack',len(KEEP),os.path.getsize('assets/pack_bin.json'))
# 캐릭터
G=base64.b64decode(json.load(open('assets/hero_glb.json'))['b64']);n=struct.unpack('<I',G[12:16])[0];g=json.loads(G[20:20+n]);B=G[20+n+8:]
A,BV=g['accessors'],g['bufferViews'];S={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def rd(i):
    a=A[i];o=BV[a['bufferView']].get('byteOffset',0)+a.get('byteOffset',0);w=S[a['type']];f=struct.unpack_from('<%df'%(w*a['count']),B,o);return [f[j*w:j*w+w] for j in range(a['count'])]
REST={'translation':[0,0,0],'rotation':[0,0,0,1],'scale':[1,1,1]};n0=n1=0;an=[]
for a in g['animations']:
    if not re.search(r"['\"`]"+re.escape(a['name'])+r"['\"`]",src):continue
    ch=[]
    for c in a['channels']:
        n0+=1;p=c['target']['path'];r=g['nodes'][c['target']['node']].get(p,REST[p]);vals=rd(a['samplers'][c['sampler']]['output'])
        if all(max(abs(x-y) for x,y in zip(q,r))<1e-4 or p=='rotation' and max(abs(x+y) for x,y in zip(q,r))<1e-4 for q in vals):continue
        ch.append(c);n1+=1
    ks=sorted({c['sampler'] for c in ch});mp={k:j for j,k in enumerate(ks)};a['samplers']=[a['samplers'][k] for k in ks]
    # 이름 없는 끝 시간 보존: 가장 긴 채널이 빠지면 동작 길이가 달라져요 → 확인
    for c in ch:c['sampler']=mp[c['sampler']]
    a['channels']=ch;an.append(a)
dur0={};g['animations']=an
skin={i for i,x in enumerate(g['meshes']) if any('JOINTS_0' in p['attributes'] for p in x['primitives'])}
for nd in g['nodes']:
    if 'mesh' in nd and nd['mesh'] not in skin:del nd['mesh']
ms=sorted({nd['mesh'] for nd in g['nodes'] if 'mesh' in nd});mp={k:j for j,k in enumerate(ms)};g['meshes']=[g['meshes'][k] for k in ms]
for nd in g['nodes']:
    if 'mesh' in nd:nd['mesh']=mp[nd['mesh']]
use=[];amap={}
def ac(i):
    if i not in amap:amap[i]=len(use);use.append(i)
    return amap[i]
for x in g['meshes']:
    for p in x['primitives']:
        p['attributes']={k:ac(v) for k,v in p['attributes'].items()}
        if 'indices' in p:p['indices']=ac(p['indices'])
for s in g['skins']:
    if 'inverseBindMatrices' in s:s['inverseBindMatrices']=ac(s['inverseBindMatrices'])
for a in an:
    for s in a['samplers']:s['input']=ac(s['input']);s['output']=ac(s['output'])
out=b'';nbv=[];seen={}
def view(i):
    global out
    if i in seen:return seen[i]
    q=BV[i];o=q.get('byteOffset',0);d=B[o:o+q['byteLength']]
    if d in cache:seen[i]=cache[d];return seen[i]
    out+=b'\0'*(-len(out)%4);e={k:v for k,v in q.items() if k!='byteOffset'};e['byteOffset']=len(out);out+=d;nbv.append(e);seen[i]=cache[d]=len(nbv)-1;return seen[i]
cache={};na=[]
for i in use:
    a=dict(A[i]);a['bufferView']=view(a['bufferView']);na.append(a)
for im in g['images']:im['bufferView']=view(im['bufferView'])
g['accessors']=na;g['bufferViews']=nbv;out+=b'\0'*(-len(out)%4);g['buffers']=[{'byteLength':len(out)}]
j=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(-len(j)%4)
glb=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(out))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(out),b'BIN\0')+out
json.dump({'b64':base64.b64encode(glb).decode()},open('assets/hero_glb.json','w'));print('hero 채널',n0,'→',n1,'동작',len(an),os.path.getsize('assets/hero_glb.json'))
