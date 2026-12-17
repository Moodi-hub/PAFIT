import json,struct,glob,sys,os
import numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
  f=open(p,'rb').read();l=struct.unpack('<I',f[12:16])[0];j=json.loads(f[20:20+l])
  o=20+l;bl=struct.unpack('<I',f[o:o+4])[0];b=f[o+8:o+8+bl]
  def acc(i):
    a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];n=NC[a['type']];dt=CT[a['componentType']]
    off=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',0);cnt=a['count']
    isz=np.dtype(dt).itemsize*n
    if st and st!=isz:
      arr=np.stack([np.frombuffer(b,dt,n,off+k*st) for k in range(cnt)])
    else: arr=np.frombuffer(b,dt,cnt*n,off).reshape(cnt,n)
    return arr.astype(np.float32) if dt==np.float32 else arr
  def mat(nd):
    if 'matrix' in nd: return np.array(nd['matrix'],np.float32).reshape(4,4).T
    t=nd.get('translation',[0,0,0]);r=nd.get('rotation',[0,0,0,1]);s=nd.get('scale',[1,1,1])
    x,y,z,w=r;R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]],np.float32)
    M=np.eye(4,dtype=np.float32);M[:3,:3]=R*np.array(s,np.float32);M[:3,3]=t;return M
  P=[];N=[];U=[];I=[];base=0
  def walk(ni,M):
    nonlocal base
    nd=j['nodes'][ni];W=M@mat(nd)
    if 'mesh' in nd:
      for pr in j['meshes'][nd['mesh']]['primitives']:
        p=acc(pr['attributes']['POSITION']);n=acc(pr['attributes']['NORMAL']);u=acc(pr['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in pr['attributes'] else np.zeros((len(p),2),np.float32)
        ph=np.c_[p,np.ones(len(p))]@W.T;nn=n@W[:3,:3].T;nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
        idx=acc(pr['indices']).reshape(-1).astype(np.int64) if 'indices' in pr else np.arange(len(p))
        P.append(ph[:,:3]);N.append(nn);U.append(u);I.append(idx+base);base+=len(p)
    for c in nd.get('children',[]): walk(c,W)
  for r in j['scenes'][j.get('scene',0)]['nodes']: walk(r,np.eye(4,dtype=np.float32))
  return np.concatenate(P),np.concatenate(N),np.concatenate(U),np.concatenate(I)
if __name__=='__main__':
  for p in sorted(glob.glob(sys.argv[1]+'/*.glb')):
    P,N,U,I=load(p);mn=P.min(0);mx=P.max(0)
    print(os.path.basename(p)[:-4].ljust(34),'v',len(P),'t',len(I)//3,'size',np.round(mx-mn,2),'min',np.round(mn,2))
