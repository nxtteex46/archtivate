import sys,json,base64,io; sys.path.append(__import__('os').path.expanduser('~')+'/Library/Python/3.9/lib/python/site-packages')
import numpy as np
from PIL import Image
D,OUT,RES,Q=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); BK=sys.argv[5] if len(sys.argv)>5 else D
m=json.load(open(D+'/mesh.json')); P0=np.array([-.1,-.1,-.1]); K=8.7
def grp(g):
    r,i=g; a=np.array(r,float); q=np.clip(np.round((a[:,:3]-P0)/K*65535),0,65535).astype('<u2'); n=np.clip(np.round(a[:,3:6]*127),-127,127).astype('i1'); uv=np.clip(np.round(a[:,6:8]*65535),0,65535).astype('<u2'); b=np.zeros((len(a),16),'u1')
    b[:,0:6]=q.view('u1').reshape(-1,6); b[:,8:11]=n.view('u1').reshape(-1,3); b[:,11]=a[:,8].astype('u1'); b[:,12:16]=uv.view('u1').reshape(-1,4); return b,np.array(i,'<u4')
A,B,C=(grp(m[k]) for k in 'abc'); base=0; V=[];I=[];off=[0]
for v,i in (A,B,C): V.append(v); I.append(i+base); base+=len(v); off.append(off[-1]+len(i))
assert base<65536; V=np.concatenate(V); I=np.concatenate(I).astype('<u2')
def soften(a): # ลดเม็ดสัญญาณรบกวน: เกลี่ยเฉพาะเพื่อนบ้านที่ค่าใกล้กัน และไม่ข้ามขอบชิ้น
    a=a.astype(np.float32); g=np.cbrt(np.maximum(a,0)); mask=(a.sum(2)>0)
    for rad in (1,2,3):
        s=np.zeros_like(g); w=np.zeros(g.shape[:2],np.float32); y0=g.mean(2)
        for dy in (-rad,0,rad):
            for dx in (-rad,0,rad):
                h=np.roll(g,(dy,dx),(0,1)); d=(h.mean(2)-y0)/.030; k=np.exp(-d*d)*np.roll(mask,(dy,dx),(0,1))*(1 if dx or dy else 1.2); s+=h*k[...,None]; w+=k
        g=np.where(mask[...,None],s/np.maximum(w,1e-6)[...,None],g)
    return g**3
out=[]
for k,S in (('day',1.2),('night',6.0)):
    import os
    f=f'{BK}/{k}.dn.npy'; a=np.maximum(np.load(f).astype(np.float32),0) if os.path.exists(f) else soften(np.load(f'{BK}/{k}.npy')); a=np.cbrt(np.clip(a/S,0,1)); im=Image.fromarray((a*255+.5).astype('u1'))
    if RES!=im.width: im=im.resize((RES,RES),Image.BOX if im.width%RES==0 else Image.LANCZOS)
    b=io.BytesIO(); im.save(b,'WEBP',quality=Q,method=6); out.append(base64.b64encode(b.getvalue()).decode()); print(k,len(b.getvalue())//1024,'KB'); im.save(f'{D}/{k}.png')
mem=[[[[round(c,3) for c in p] for p in q[0]],round(q[1],4),round(q[2],4)] for q in m['mem']]
js='/* โมเดลแผนกศัลยกรรม: ผังถอดจากแบบจริง แสงอบจาก Blender  สร้างใหม่ด้วย tools/model */\nwindow.THAKSIN='+json.dumps(dict(v=base64.b64encode(V.tobytes()).decode(),i=base64.b64encode(I.tobytes()).decode(),o=off,p=P0.tolist(),k=K,m=mem,day=out[0],night=out[1]),separators=(',',':'))+';\n'
open(OUT,'w').write(js); print('verts',len(V),'tris',len(I)//3,'mem',len(mem),'file',len(js)//1024,'KB')
