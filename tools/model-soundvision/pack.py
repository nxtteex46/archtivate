# รวมโมเดลกับแสงที่อบแล้วเป็นไฟล์เดียว: python3 -I pack.py <โฟลเดอร์> <ไฟล์ .js> <ขนาดภาพแสง> <คุณภาพ>
import sys,json,base64,io,os; sys.path.append(os.path.expanduser('~')+'/Library/Python/3.9/lib/python/site-packages')
import numpy as np
from PIL import Image,ImageFilter
D,OUT,RES,Q=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); P0=np.array([-34.5,-2,-52.5]); K=93.
G=json.load(open(D+'/mesh.json'))
def seam(r,i,x=10.1,z=2.6,d=.05): # รอยต่อแผ่นข้างชายคาโกดัง: อ่านแสงถัดเข้าไปในแผ่น d หน่วย ไม่ให้เห็นเส้นดำจากขอบแผ่น
    a=np.array(r,float); T=np.array(i).reshape(-1,3); T=T[(a[T[:,0],9]==6)&(a[T[:,0],8]==15)&(a[T[:,0],3]<-.9)&(abs(a[T[:,0],0]-x)<.01)]; T=T[a[T][:,:,2].min(1)>-14.41-z]; n=0
    for sd in (-1,1):
        k=np.unique(T[sd*(a[T][:,:,2].mean(1)-z)>0]); e=k[abs(a[k,2]-z)<.003]
        if len(e)==0: continue
        A=np.c_[a[k][:,[2,1]],np.ones(len(k))]; C,res,_,_=np.linalg.lstsq(A,a[k][:,6:8],rcond=None); assert abs(A@C-a[k][:,6:8]).max()<2e-4,'แผ่นไม่ได้อยู่ชิ้นเดียว'
        for v in e: r[v][6],r[v][7]=(np.array([a[v,2]+sd*d,a[v,1],1.])@C).tolist(); n+=1
    return n
print('รอยต่อที่ปรับ',seam(*G[0]),'จุด'); V=[];I=[];off=[0];base=0
for r,i in G:
    a=np.array(r,float); q=np.round((a[:,:3]-P0)/K*65535); assert q.min()>=0 and q.max()<=65535
    b=np.zeros((len(a),16),'u1'); b[:,0:6]=q.astype('<u2').view('u1').reshape(-1,6); b[:,6]=a[:,9]; b[:,8:11]=np.clip(np.round(a[:,3:6]*127),-127,127).astype('i1').view('u1'); b[:,11]=a[:,8]; b[:,12:16]=np.clip(np.round(a[:,6:8]*65535),0,65535).astype('<u2').view('u1').reshape(-1,4)
    V.append(b); I.append(np.array(i,'<u4')+base); base+=len(a); off.append(off[-1]+len(i))
assert base<65536; V=np.concatenate(V); I=np.concatenate(I).astype('<u2'); out={}
for k,S in (('day',2.4),('night',6.0)):
    f=f'{D}/{k}.dn.npy'; a=np.maximum(np.load(f if os.path.exists(f) else f'{D}/{k}.npy').astype(np.float32),0); print(k,'p50 p95 p99',np.percentile(a[a.sum(2)>0],[50,95,99]).round(2))
    a=a.copy(); r=np.array(G[0][0],float); T=np.array(G[0][1]).reshape(-1,3); L=r[T[:,0]]; n=a.shape[0]
    mix=(L[:,9]==1)&(L[:,8]==8)&(L[:,3]>.98)&(r[T][:,:,0].min(1)>1.2)&(r[T][:,:,0].max(1)<1.26)&(r[T][:,:,2].min(1)<-4.5)&(r[T][:,:,2].max(1)>-3)&(r[T][:,:,2].max(1)<-2.3); assert mix.sum()==2,mix.sum()
    T=T[((L[:,9]==8)&(L[:,8]==0))|mix] # ฝ้าและหน้าเคาน์เตอร์มิกเซอร์เป็นแผ่นเรียบ เกลี่ยแสงให้เนียน
    seen=set()
    for t in T:
        u=r[t][:,6:8]*n; x0,y0=np.floor(u.min(0)).astype(int); x1,y1=np.ceil(u.max(0)).astype(int); key=(x0//6,y0//6)
        if key in seen: continue
        seen.add(key); m=2; z=np.cbrt(a[y0+m:y1-m,x0+m:x1-m]); g=min(z.shape[:2])*.13; R=int(g*3); ker=np.exp(-.5*(np.arange(-R,R+1)/g)**2); ker/=ker.sum(); z=np.pad(z,((R,R),(R,R),(0,0)),'edge')
        for ax in (0,1): z=np.apply_along_axis(lambda v:np.convolve(v,ker,'valid'),ax,z)
        a[y0-3:y1+3,x0-3:x1+3]=np.pad(z,((m+3,m+3),(m+3,m+3),(0,0)),'edge')**3
    im=Image.fromarray((np.cbrt(np.clip(a/S,0,1))*255+.5).astype('u1'))
    if RES!=im.width: im=im.resize((RES,RES),Image.LANCZOS)
    b=io.BytesIO(); im.save(b,'WEBP',quality=Q,method=6); out[k]=base64.b64encode(b.getvalue()).decode(); print(k,len(b.getvalue())//1024,'KB'); im.save(f'{D}/{k}.png')
js='/* โมเดล Soundvision: ถอดจากแปลนและรูปถ่าย แสงอบจาก Blender  สร้างใหม่ด้วย tools/model-soundvision */\nwindow.SOUNDVISION='+json.dumps(dict(v=base64.b64encode(V.tobytes()).decode(),i=base64.b64encode(I.tobytes()).decode(),o=off,p=P0.tolist(),k=K,**out),separators=(',',':'))+';\n'
open(OUT,'w').write(js); print('verts',len(V),'tris',len(I)//3,'file',len(js)//1024,'KB')
