import sys,glob,os,json,struct
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glbx import load
import numpy as np
from PIL import Image
A='/tmp/claude-0/s/675807547825/scratchpad/assets/'
KITS={'com':'kenney-city-kit-commercial/3D/city','ind':'kenney-city-kit-industrial/3D/city','sub':'kenney-city-kit-suburban/3D/city',
 'fan':'kenney-fantasy-town-kit/3D/fantasy','wat':'kenney-watercraft-pack/3D/vehicles-racing'}
SEL={'com':['building-[a-n]','building-skyscraper-*','low-detail-building-*','detail-awning*','detail-parasol-*'],
 'ind':['building-*','chimney-*','detail-tank'],
 'sub':['building-type-*','tree-large','tree-small','planter'],
 'fan':['tree*','roof-*','wall-*','fountain-round*','lantern','windmill','watermill','pillar-stone','rock-*','stall*','hedge*'],
 'wat':['boat-*','ship-*','cargo-*','buoy']}
out=[];man={};blob=bytearray()
def align():
  while len(blob)%4: blob.append(0)
for k,path in KITS.items():
  d=A+path+'/Models/GLB format';cm=np.array(Image.open(d+'/Textures/colormap.png').convert('RGB')).astype(np.float32)
  H,W=cm.shape[:2];files=set()
  for pat in SEL[k]: files|=set(glob.glob(d+'/'+pat+'.glb'))
  for p in sorted(files):
    name=k+':'+os.path.basename(p)[:-4]
    P,N,U,I=load(p)
    if len(P)>65535: print('skip',name);continue
    # per-vertex colour from texture: sample at uv (nearest), clamp inside
    x=np.clip((U[:,0]%1.0001)*W,0,W-1).astype(int);y=np.clip((U[:,1]%1.0001)*H,0,H-1).astype(int)
    C=cm[y,x]
    mn=P.min(0);mx=P.max(0);sc=float(np.abs(np.r_[mn,mx]).max())/32000+1e-9
    Q=np.round(P/sc).astype(np.int16)
    Nn=np.round(N*127).astype(np.int8)
    align();vo=len(blob)
    v=np.zeros((len(P),),dtype=[('p','<i2',3),('pad','<i2'),('n','i1',3),('n4','i1'),('c','u1',4)])
    v['p']=Q;v['n']=Nn;v['c'][:,:3]=np.clip(C,0,255).astype(np.uint8);v['c'][:,3]=0
    blob+=v.tobytes();align();io=len(blob);blob+=I.astype('<u2').tobytes()
    man[name]={'vo':vo,'vc':len(P),'io':io,'ic':len(I),'s':sc,'min':[round(float(a),3) for a in mn],'max':[round(float(a),3) for a in mx]}
hdr=json.dumps(man,separators=(',',':')).encode();pad=(4-len(hdr)%4)%4;hdr+=b' '*pad
open(sys.argv[1],'wb').write(b'MDB1'+struct.pack('<I',len(hdr))+hdr+bytes(blob))
print(len(man),'models',round((8+len(hdr)+len(blob))/1e6,2),'MB')
