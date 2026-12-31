# ตึก Soundvision: ถอดจากแปลน 2 ชั้นและรูปถ่าย แยกเป็นชั้น แล้วอบแสง 2 ชุด (กลางวัน / เปิดไฟ)
# หน่วยในแปลนเป็นเมตร x จากแนวเสาซ้าย d ลึกจากแนวเสาหน้า  หน่วยโลก = เมตร x 1.216 ให้ตรงกับมุมกล้องในรูปถ่าย
import bpy, bmesh, math, sys, json, time, collections
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:]; OUT=A[0]; RES=int(A[1]); SPP=int(A[2])
(WALL,CAP,FL1,FL2,CARPET,DARKF,TILE,WOOD,TOP,DARK,FAB,GREY,SKIN,CANO,ROOF,CORR,STEP,GROUND,WHFL,GLASS,LED,SCREEN,SPK,MET,SOFA,PLANT,FRAME)=range(27)
S=1.216; GY=-1.35; Y1=-.86; Y2=3.5; X=lambda p:(p-2.35)*S; Z=lambda d:-.83-d*S
parts=[]; LY=0
def add(v,f,m,g='m'): parts.append((v,f,m if isinstance(m,list) else [m]*len(f),g,LY))
def box(x0,x1,z0,z1,y0,y1,m,top=None,g='m',skip=''):
    x0,x1=sorted((x0,x1)); z0,z1=sorted((z0,z1))
    v=[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1),(x0,y1,z0),(x1,y1,z0),(x1,y1,z1),(x0,y1,z1)]
    F={'n':[1,0,4,5],'s':[3,2,6,7],'w':[0,3,7,4],'e':[2,1,5,6],'t':[7,6,5,4],'b':[0,1,2,3]}
    ks=[k for k in F if k not in skip]; add(v,[F[k] for k in ks],[(top if k=='t' and top is not None else m) for k in ks],g)
def prism(poly,y0,y1,m,top=None,g='m',bottom=False,sides=True):
    n=len(poly); a=sum(poly[i][0]*poly[(i+1)%n][1]-poly[(i+1)%n][0]*poly[i][1] for i in range(n))
    if a>0: poly=poly[::-1]
    v=[(x,y0,z) for x,z in poly]+[(x,y1,z) for x,z in poly]; f=[]; mm=[]
    if sides:
        for i in range(n): j=(i+1)%n; f.append([i,j,n+j,n+i]); mm.append(m)
    f.append([n+i for i in range(n)]); mm.append(m if top is None else top)
    if bottom: f.append([n-1-i for i in range(n)]); mm.append(m)
    add(v,f,mm,g)
def rr(x0,x1,z0,z1,r,n=6,c='abcd'):
    x0,x1=sorted((x0,x1)); z0,z1=sorted((z0,z1)); P=[]
    for k,(cx,cz,a) in zip('abcd',[(x1-r,z1-r,0),(x0+r,z1-r,90),(x0+r,z0+r,180),(x1-r,z0+r,270)]):
        if k in c: P+=[(cx+r*math.cos(math.radians(a+90*i/n)),cz+r*math.sin(math.radians(a+90*i/n))) for i in range(n+1)]
        else: P.append({'a':(x1,z1),'b':(x0,z1),'c':(x0,z0),'d':(x1,z0)}[k])
    return P
def circ(x,z,r,n=14): return [(x+r*math.cos(2*math.pi*i/n),z+r*math.sin(2*math.pi*i/n)) for i in range(n)]
# ---- คำสั่งในหน่วยแปลน h = สูงจากพื้นชั้นนั้น
F0=Y1
def b(p0,p1,d0,d1,h0,h1,m,top=None,g='m',skip='b'): box(X(p0),X(p1),Z(d1),Z(d0),F0+h0*S,F0+h1*S,m,top,g,skip if h0<=.001 else skip.replace('b',''))
def r(p0,p1,d0,d1,h0,h1,m,rad=.06,top=None,n=5,c='abcd'): prism(rr(X(p0),X(p1),Z(d1),Z(d0),rad*S,n,c),F0+h0*S,F0+h1*S,m,top,bottom=h0>.001)
def cyl(p,d,rad,h0,h1,m,n=14): prism(circ(X(p),Z(d),rad*S,n),F0+h0*S,F0+h1*S,m,bottom=h0>.001)
def wall(p0,p1,d0,d1,ops=(),H=2.8,m=WALL,glass=()): # ops = [เริ่ม,จบ,สูงจาก,สูงถึง]
    ax=(p1-p0)>=(d1-d0); a,e=(p0,p1) if ax else (d0,d1); cur=a
    def seg(s,t,h0,h1,top):
        if t-s<1e-4 or h1-h0<1e-4: return
        (b(s,t,d0,d1,h0,h1,m,top) if ax else b(p0,p1,s,t,h0,h1,m,top))
    for o in sorted(ops):
        o0,o1,h0,h1=o[:4]; seg(cur,o0,0,H,CAP); seg(o0,o1,0,h0,m); seg(o0,o1,h1,H,CAP); cur=o1
        if len(o)>4:
            c=(d0+d1)/2 if ax else (p0+p1)/2; q=.012
            (b(o0,o1,c-q,c+q,h0,h1,GLASS,g='g') if ax else b(c-q,c+q,o0,o1,h0,h1,GLASS,g='g'))
            k=max(1,round((o1-o0)/1.1))
            for i in range(k+1):
                t=o0+(o1-o0)*i/k; t=min(max(t,o0+.025),o1-.025); (b(t-.025,t+.025,d0+.01,d1-.01,h0,h1,FRAME) if ax else b(p0+.01,p1-.01,t-.025,t+.025,h0,h1,FRAME))
    seg(cur,e,0,H,CAP)
def chair(p,d,a,m=FAB,h=.46):
    c,s=math.cos(math.radians(a)),math.sin(math.radians(a)); x,z=X(p),Z(d); w=.23*S
    prism(rr(x-w,x+w,z-w,z+w,.1,4),F0+(h-.07)*S,F0+h*S,m,bottom=True); cyl(p,d,.03,.05,h-.07,MET,6); prism(circ(x,z,.24*S,5),F0+.02,F0+.07*S,MET)
    q=[]; w2=.21*S
    for u,v in ((-1,1),(1,1),(1,.72),(-1,.72)): q.append((x+(u*c-v*s)*w2*1.05,z+(u*s+v*c)*w2*1.05))
    prism(q,F0+(h+.02)*S,F0+(h+.42)*S,m,bottom=True)
def stool(p,d,h=.72,m=WOOD): cyl(p,d,.17,h-.05,h,m,12); [cyl(p+a,d+c,.018,0,h-.05,MET,5) for a in(-.1,.1) for c in (-.1,.1)]
def desk(p0,p1,d0,d1,m=WOOD,h=.74): b(p0,p1,d0,d1,h-.04,h,m,skip=''); [b(p,p+.05,d0+.04,d1-.04,0,h-.04,MET) for p in (p0+.04,p1-.09)]
def mon(p,d,a=0): # จอบนโต๊ะ
    (b(p-.26,p+.26,d-.015,d+.015,.86,1.18,DARK,skip='') if a==0 else b(p-.015,p+.015,d-.26,d+.26,.86,1.18,DARK,skip='')); b(p-.05,p+.05,d-.05,d+.05,.74,.86,DARK)
def plant(p,d): cyl(p,d,.17,0,.38,TOP); [prism(circ(X(p)+.14*math.cos(k*2.1),Z(d)+.14*math.sin(k*2.1),.21,7),F0+(.4+.17*k)*S,F0+(.62+.17*k)*S,PLANT,bottom=True) for k in range(4)]
def toilet(p,d): r(p,p+.2,d-.2,d+.2,0,.75,TOP,.03); r(p+.18,p+.62,d-.18,d+.18,0,.42,TOP,.15)
def door(p0,p1,d,a='x',m=WOOD): (b(p0,p1,d-.03,d+.03,0,2.1,m) if a=='x' else b(d-.03,d+.03,p0,p1,0,2.1,m))

# ================= ชั้น 0: พื้นดิน บันไดหน้า พื้นโกดัง =================
LY=0
add([(-34,GY,-52),(58,GY,-52),(58,GY,40),(-34,GY,40)],[[3,2,1,0]],GROUND)
prism(rr(-4.5,11.4,-3,3.9,1.5,10,'b'),GY,GY+.14,STEP); prism(rr(-4.15,11.4,-3,3.55,1.3,10,'b'),GY+.14,GY+.28,STEP); prism(rr(-3.8,11.4,-3,3.2,1.1,10,'b'),GY+.28,GY+.42,STEP)
box(11.62,26.4,-18.0,2.68,GY,GY+.06,WHFL,skip='b')
# ================= ชั้น 1: โชว์รูม =================
LY=1; F0=Y1; SL=.30
b(.06,11,-.35,15,-.38/S,0,FL1); b(11,14.55,.0,5,-.38/S,0,FL1); b(11,18,5,15,-.38/S,0,FL2)
def pad(p0,p1,d0,d1,m,e=.004): b(p0,p1,d0,d1,0,e,m)
pad(7.08,10.94,.08,4.86,CARPET); pad(7.08,12.92,5.06,8.82,DARKF); pad(3.08,6.92,10.08,14.92,TILE)
H1=(2.6-Y1)/S
# ผนังเทาด้านนอก มุมโค้ง และช่องแสงแนวตั้ง: วัดจากรูปถ่าย (x -3.49, z -.40) ตรงกับแปลนชั้น 2 ที่แนวนอกยื่นจากเสา .5 ม.
ZF=-.40; XG=-3.49; XE=.66; XW=11.4; ZG=-20.2
def greypath(o,zb,t=None): # เส้นรอบนอก เลื่อนเข้า o (t = ความหนาด้านหน้า ถ้าไม่เท่าด้านข้าง)
    t=o if t is None else t; x0,z1=XG+o,ZF-t; R=max(1.0-o,.3); return [(x0,zb)]+[(x0+R-R*math.cos(q),z1-R+R*math.sin(q)) for q in [math.pi/2*i/12 for i in range(13)]]+[(XE,z1)]
def strip(P,Q,y0,y1,m,top,g='m',ends=True): # แถบหนาจากเส้น P (นอก) ถึง Q (ใน)
    n=len(P); f=[];mm=[]; v=[(x,y,z) for y in (y0,y1) for L in (P,Q) for x,z in L]
    for i in range(n-1):
        f+=[[i,i+1,2*n+i+1,2*n+i],[n+i+1,n+i,3*n+i,3*n+i+1],[2*n+i,2*n+i+1,3*n+i+1,3*n+i],[i+1,i,n+i,n+i+1]]; mm+=[m,WALL if m==GREY else m,top,m]
    if ends: f+=[[n,0,2*n,3*n],[2*n-1,n-1,3*n-1,4*n-1]]; mm+=[m,m]
    add(v,f,mm,g)
SLIT=[(-11.79,-11.10),(-9.73,-9.07),(-5.51,-4.81),(-3.53,-2.83)]; T=.17; TI=.70
cur=ZG
for a0,a1 in SLIT+[(None,None)]:
    if a0 is None: strip(greypath(0,cur),greypath(TI,cur,T),GY,2.6,GREY,CAP); break
    box(XG,XG+TI,cur,a0,GY,2.6,GREY,CAP,skip='b'); box(XG,XG+TI,a0,a1,GY,-.83,GREY,skip='b'); box(XG,XG+TI,a0,a1,1.945,2.6,GREY,CAP); box(XG+.16,XG+.18,a0,a1,-.83,1.945,GLASS,g='g'); cur=a1
# หน้าทางเข้า: ประตูกระจกบานเปลือย 4 ช่อง ผนังขาว และหน้าต่างกรอบดำ 2 ช่อง (ตำแหน่งจากรูปถ่าย)
def fbox(x0,x1,y0,y1,m,dz0=0,dz1=.15,g='m',top=None): box(x0,x1,ZF-dz1,ZF-dz0,y0,y1,m,top,g)
DX=[XE,1.78,3.01,4.27,5.46]; DT=2.06; WT=1.875; WB=-.62
fbox(DX[0],DX[4],Y1,DT,GLASS,.05,.07,'g')
for x in DX[1:4]: fbox(x-.008,x+.008,Y1+.02,DT,FRAME,.045,.075)
for x in (3.01-.13,3.01+.13): fbox(x-.018,x+.018,-.30,1.24,FRAME,-.03,.02)
for x in (DX[1],DX[3]): fbox(x-.06,x+.06,DT-.09,DT,MET,.04,.08)
fbox(DX[0],DX[4],Y1,Y1+.03,MET,.04,.09); fbox(DX[0],XW,DT,2.6,WALL,top=CAP); cur=DX[4]
for x0,x1 in ((5.98,8.08),(8.52,10.63)):
    fbox(cur,x0,Y1,DT,WALL); fbox(x0,x1,Y1,WB,WALL); fbox(x0,x1,WT,DT,WALL); fbox(x0,x1,WB,WT,GLASS,.08,.10,'g')
    for a,c in ((x0,x0+.07),(x0+(x1-x0)*.28,x0+(x1-x0)*.28+.06),(x0+(x1-x0)*.64,x0+(x1-x0)*.64+.06),(x1-.07,x1)): fbox(a,c,WB,WT,FRAME,.04,.12)
    fbox(x0,x1,WT-.06,WT,FRAME,.04,.12); fbox(x0,x1,WB,WB+.06,FRAME,.04,.12); cur=x1
fbox(cur,XW,Y1,DT,WALL)
box(XW,11.575,ZF-.15,2.5,GY,2.79,WALL,CAP,skip='b') # ผนังเตี้ยข้างบันได
wall(6.94,7.06,-.23,4.95,[(.12,3.3,.0,2.4,1),(3.45,4.25,0,2.2)],H1); wall(6.94,7.06,4.95,8.9,H=H1); wall(.2,6.94,9.94,10.06,H=H1); wall(4.4,7.06,8.78,8.9,H=H1)
wall(7.06,13.0,8.82,8.94,[(7.6,8.4,0,2.1)],H1); wall(7.06,14.55,4.93,5.05,[(7.5,8.3,0,2.1)],H1); wall(10.94,11.06,-.23,4.93,H=H1); wall(12.94,13.06,5.05,10.0,H=H1); wall(14.45,14.55,0,4.93,H=H1); wall(11.06,14.45,.0,.1,[(1+11.5,13.6,0,2.2)],H1)
wall(11,18,9.94,10.08,[(12.0,12.9,0,2.1),(16.9,17.8,0,2.1)],H1); wall(10.94,11.08,10.08,15,H=H1); wall(11.08,18,14.9,15.02,[(13.6,15.6,1.0,2.3,1)],H1); wall(17.9,18.02,5,15,[(5.4,9.6,1.0,2.4,1)],H1); wall(14.55,18,4.95,5.05,H=1.0)
wall(2.96,3.06,10.06,15,H=H1); wall(6.94,7.06,10.06,15,[(10.4,11.2,0,2.1),(12.4,13.2,0,2.1)],H1); wall(3.06,6.94,11.95,12.05,H=H1); wall(3.06,11,14.9,15.02,[(7.2,8.0,0,2.1)],H1)
for d in (11.0,13.0,14.0): wall(3.06,5.0,d-.03,d+.03,H=2.1)
for d in (10.55,11.5,12.5,13.5,14.45): toilet(3.1,d); b(5.0,5.05,d-.42,d+.1,.1,2.0,TOP)
for d in (10.6,13.7,14.5): r(6.4,6.92,d-.3,d+.3,.72,.86,TOP,.08)
b(5.0,5.05,10.06,14.9,2.0,2.1,TOP)
# บันได
for i in range(9): b(8.95,10.0,12.9+i*.23,13.13+i*.23,0,.17*(i+1),TOP)
wall(8.85,8.93,12.9,14.9,H=1.1); wall(10.0,10.08,11.9,14.9,H=H1); b(10.12,10.9,13.0,14.8,0,.4,WOOD)
# ----- ผนังโชว์สินค้าซ้าย -----
def slant(d0,d1,h0,h1,p0,p1,m): # เคาน์เตอร์ที่ไต่ขึ้นเฉียง
    x0,x1=X(p0),X(p1); y=F0; v=[(x0,y,Z(d0)),(x1,y,Z(d0)),(x1,y,Z(d1)),(x0,y,Z(d1)),(x0,y+h0*S,Z(d0)),(x1,y+h0*S,Z(d0)),(x1,y+h1*S,Z(d1)),(x0,y+h1*S,Z(d1))]; add(v,[[0,1,5,4],[1,2,6,5],[4,5,6,7]],[m,m,TOP])
b(.2,.92,1.05,5.0,0,.16,TOP); slant(5.0,5.75,.16,.92,.2,.92,TOP); b(.2,.92,5.75,9.4,0,.92,TOP); b(.92,.935,5.8,9.4,.03,.08,LED,g='n'); b(.92,.935,1.1,4.95,.02,.05,LED,g='n')
for d in (6.45,7.15,7.85,8.55): b(.92,.926,d-.006,d+.006,.1,.88,MET,skip='')
b(.2,.86,1.0,9.4,2.42,H1-.012,TOP,CAP,skip=''); b(.80,.84,1.0,9.4,2.39,2.42,LED,g='n'); b(.2,.24,1.05,9.4,.16,2.42,MET); b(.2,1.0,9.4,9.935,0,H1-.012,TOP,CAP)
b(.24,.30,6.6,8.4,1.0,2.3,TOP)
for k in range(4): b(.30,.40,7.2,7.8,1.28+k*.24,1.40+k*.24,SPK)
for d in (6.95,8.05): b(.30,.36,d-.05,d+.05,1.3,2.0,TOP)
for d in (6.2,8.9): r(.30,.55,d-.14,d+.14,1.55,1.95,SPK,.04)
for k in range(4): r(.32,.78,2.75,3.45,.16+k*.36,.50+k*.36,SPK,.03)
for d in (2.2,3.95): r(.32,.80,d-.28,d+.28,.16,.70,SPK,.03); cyl(.56,d,.02,.7,1.3,MET,6); r(.48,.64,d-.07,d+.07,1.3,2.35,SPK,.02)
def tripod(p,d,h,b_=True):
    cyl(p,d,.018,.16,h,MET,6)
    for a in (0,2.1,4.2):
        x,z=X(p),Z(d); c,s=math.cos(a),math.sin(a); y=F0+.16*S; q=.02; v=[(x+c*.33*S-s*q,y,z+s*.33*S+c*q),(x+c*.33*S+s*q,y,z+s*.33*S-c*q),(x+s*q,y+.55*S,z-c*q),(x-s*q,y+.55*S,z+c*q)]; add(v+[(a_,b1+.02,c_) for a_,b1,c_ in v],[[3,2,1,0],[4,5,6,7]],MET)
    if b_: r(p-.17,p+.17,d-.2,d+.2,h,h+.66,SPK,.06)
tripod(.6,4.7,1.35)
# ไมค์ไร้สายหน้า
r(.3,3.05,.05,.67,0,.92,TOP,.2,c='a'); b(.3,3.0,.04,.09,.92,2.42,MET); b(.25,3.05,.04,.57,2.42,H1-.012,TOP,CAP,skip=''); b(.3,3.0,.50,.54,2.39,2.42,LED,g='n')
for k in range(7):
    for j in range(2): b(.95+k*.3,1.05+k*.3,.09,.17,1.3+j*.45,1.6+j*.45,SPK)
b(2.2,2.5,.17,.37,.93,1.12,DARK)
# เคาน์เตอร์มิกเซอร์ เสา โต๊ะสูง
r(2.7,3.36,1.4,3.6,0,.95,TOP,.12); r(2.66,3.40,1.36,3.64,.95,1.0,DARK,.14); r(2.78,3.3,1.7,2.75,1.0,1.14,SPK,.03); b(2.9,3.2,3.0,3.3,1.0,1.02,MET); b(2.88,2.90,3.0,3.3,1.02,1.22,SCREEN,g='n')
b(2.78,3.26,4.7,5.2,0,H1,GREY,CAP)
for k in range(3): b(2.9,3.14,4.68,4.70,1.1+k*.42,1.42+k*.42,WOOD)
r(2.56,3.48,5.3,8.0,1.0,1.06,DARK,.2); b(2.7,3.34,7.5,7.62,0,1.0,DARK); [stool(2.2,d) for d in (5.8,6.5,7.2)]; [b(2.9,3.1,d-.17,d+.17,1.06,1.30,DARK) for d in (5.9,6.7,7.4)]
# จอ LED หลัง ฉากหลังเฉียง และเคาน์เตอร์ต้อนรับ
b(1.05,4.2,9.86,9.94,.35,2.5,DARK); b(1.12,4.13,9.85,9.86,.42,2.43,SCREEN,g='n')
def slab(p0,p1,q0,q1,d0,d1,h0,h1,m): # แผ่นเฉียง p ล่าง q บน
    v=[(X(p),F0+h*S,Z(d)) for d in (d0,d1) for p,h in ((p0,h0),(p1,h0),(q1,h1),(q0,h1))]; add(v,[[0,1,2,3],[7,6,5,4],[4,0,3,7],[1,5,6,2],[3,2,6,7]],m)
slab(4.55,6.9,5.5,6.9,8.5,8.62,.3,2.6,TOP); slab(4.4,4.5,5.35,5.45,8.45,8.5,.25,2.65,LED); parts[-1]=(parts[-1][0],parts[-1][1],parts[-1][2],'n',1)
r(4.5,6.9,6.2,6.85,0,1.05,TOP,.25,c='bc'); r(4.45,6.92,6.15,6.9,1.05,1.10,DARK,.28,c='bc'); b(4.7,6.9,6.13,6.15,.03,.07,LED,g='n'); [chair(p,7.35,0,DARK) for p in (5.2,6.1)]; [b(p-.22,p+.22,6.55,6.58,1.1,1.42,DARK) for p in (5.2,6.1)]
b(6.7,6.94,4.35,5.9,.0,2.2,TOP); [b(6.68,6.70,4.45,5.8,.5+k*.42,.52+k*.42,MET) for k in range(4)]
# ห้องประชุมเล็ก
r(8.0,9.45,1.25,3.45,.70,.76,TOP,.12); b(8.45,9.0,1.7,3.0,0,.70,TOP); b(8.55,8.9,1.75,2.95,.76,.86,GREY)
for d in (1.65,2.35,3.05): chair(7.65,d,90,SOFA); chair(9.8,d,-90,SOFA); [b(p-.05,p+.05,d-.05,d+.05,.76,.80,SPK) for p in (8.2,9.25)]
chair(8.72,3.85,0,SOFA); b(7.5,10.3,.14,.4,.35,.62,WOOD); b(8.1,9.6,.12,.18,.85,1.75,DARK); b(8.14,9.56,.18,.185,.89,1.71,SCREEN,g='n')
for i in range(14): b(7.15+i*.06,7.18+i*.06,4.78,4.86,0,2.5,WOOD); b(8.5+i*.14,8.56+i*.14,4.78,4.86,0,2.5,WOOD)
b(10.35,10.94,.35,4.7,0,.9,TOP); b(10.55,10.94,.35,4.7,.9,2.5,GREY,CAP); b(10.35,10.55,.35,4.7,2.15,2.5,GREY)
for i in range(6): b(10.35,10.56,.35+i*.86,.43+i*.86,.9,2.15,TOP); b(10.34,10.35,.375+i*.86,.40+i*.86,.95,2.1,LED,g='n')
# ห้อง KTV
r(8.3,9.8,5.75,8.2,0,.03,GREY,.03); 
def sofa(p0,p1,d0,d1,bk,m=SOFA): r(p0,p1,d0,d1,.08,.42,m,.05); {'e':lambda:r(p1-.2,p1,d0,d1,.42,.8,m,.05),'w':lambda:r(p0,p0+.2,d0,d1,.42,.8,m,.05),'n':lambda:r(p0,p1,d1-.2,d1,.42,.8,m,.05),'s':lambda:r(p0,p1,d0,d0+.2,.42,.8,m,.05)}[bk]()
sofa(9.2,10.0,5.9,8.4,'e'); sofa(8.0,9.2,7.6,8.4,'n'); cyl(8.75,6.8,.32,.28,.34,DARK); cyl(8.35,6.45,.2,.34,.40,TOP); b(7.1,7.45,5.6,8.4,.25,.55,WOOD); b(7.08,7.14,6.0,8.0,.8,1.95,DARK); b(7.14,7.145,6.05,7.95,.85,1.9,SCREEN,g='n'); [r(7.12,7.42,d-.17,d+.17,.55,1.5,SPK,.03) for d in (5.65,8.4)]
b(9.4,12.3,5.08,5.6,0,.9,WOOD,DARK); b(9.4,12.3,5.06,5.3,1.5,2.2,WOOD); r(12.7,12.93,5.9,8.2,0,2.4,WOOD,.05); b(12.68,12.70,5.9,8.2,2.2,2.24,LED,g='n'); b(7.1,12.9,8.74,8.82,2.3,2.34,LED,g='n')
# ล็อกเกอร์ สำนักงานสโตร์ ห้องเก็บเสียง
for p0,p1 in ((11.08,11.55),(13.97,14.43)):
    b(p0,p1,.15,4.85,0,2.1,WOOD)
    for i in range(1,8): q=p1 if p0<12 else p0; b(q-.006,q+.006,.15+i*.587-.008,.15+i*.587+.008,.05,2.05,DARK)
r(12.45,13.05,1.6,3.3,0,.42,TOP,.04)
for p in (14.6,16.25): desk(p,p+.75,5.7,8.6); [mon(p+.38,d,1) for d in (6.2,7.15,8.1)]; [chair(p-.35,d,90,DARK) for d in (6.2,7.15,8.1)]
b(13.08,13.55,5.2,9.2,0,.85,TOP,WOOD); b(14.0,16.2,9.88,9.94,1.0,2.0,TOP); 
desk(12.1,13.4,13.3,13.9); desk(12.7,13.4,11.6,13.3); desk(12.1,13.4,11.4,11.95); chair(12.4,12.6,90,DARK); mon(13.1,12.6,1); desk(17.2,17.85,11.6,13.9)
for i in range(9): b(11.4+i*.6,11.7+i*.6,14.84,14.9,.3,.95,SPK)
# เสาเหล็กโกดัง
for p in (18.05,):
    for d in (0,5,10,15): b(p,p+.2,d-.1,d+.1,-.2,2.75,DARK,CAP)
# ================= ชั้น 2: หลังคาต่ำ + กันสาด =================
LY=2
strip(greypath(0,ZG),greypath(T,ZG),2.6,4.10,GREY,GREY); prism(greypath(T-.02,ZG)+[(XE,-1.0),(.05,-1.0),(.05,ZG)],3.5,3.62,ROOF,bottom=True); box(XG,.6,ZG-.17,ZG,2.6,4.10,GREY); fbox(XE,XW,2.6,2.98,WALL)
def canopy(o): # ขอบกันสาดจากรูปถ่าย: โค้งซ้าย เฉียงเข้าหาตึกทางขวา
    P=[(11.58,-.42),(11.58,2.12-o),(3.55,2.57-o)]+[(-1.15-(2.3-o)*math.sin(t),-.05+(2.70-o)*math.cos(t)) for t in [math.pi/2*i/20 for i in range(21)]]
    return P+[(x,z) for x,z in greypath(.06,0)[8:14]]
prism(canopy(0),2.98,3.33,CANO,bottom=True); prism(canopy(.26),2.87,2.98,WALL,bottom=True)
def rod(a,c,rd):
    a,c=Vector(a),Vector(c); d=(c-a).normalized(); u=d.cross(Vector((0,1,0))).normalized(); w=d.cross(u); n=8; v=[tuple(q+(u*math.cos(k*math.tau/n)+w*math.sin(k*math.tau/n))*rd) for q in (a,c) for k in range(n)]; add(v,[[k,(k+1)%n,n+(k+1)%n,n+k] for k in range(n)],SKIN,'m')
LY=7
for a,c in (((0,5.39,-.39),(-2.60,3.33,1.68)),((.93,5.13,0),(-1.38,3.33,2.55)),((5.64,5.6,-.2),(3.60,3.33,2.48))): rod(a,c,.045)
# ================= ชั้น 3: สำนักงานชั้น 2 =================
LY=3; F0=Y2; H2=(6.45-Y2)/S; P3=3.06
box(X(P3),X(18),Z(15),Z(0),Y2-.3,Y2,WALL,FL2); pad(P3+.08,10.94,.08,3.84,DARKF); pad(3.12,6.92,10.08,14.92,TILE)
WX=lambda x:x/S+2.35; WD=lambda z:-(z+.83)/S; WH=lambda y:(y-Y2)/S
wall(P3,11,0,.12,[(3.5,5.0,WH(4.75),WH(6.2),1),(5.25,6.75,WH(4.75),WH(6.2),1),(WX(5.93),WX(7.06),WH(4.75),WH(6.2),1),(WX(7.42),WX(8.78),WH(4.75),WH(6.2),1)],H2); wall(11,18,0,.12,[(13.3,15.8,.9,2.0,1)],H2)
wall(P3,P3+.12,.12,14.99,[(1.2,3.0,WH(4.75),WH(6.2),1),(WD(-4.22),3.78,WH(4.75),WH(6.17),1),(WD(-6.22),WD(-8.08),WH(4.75),WH(6.17),1)],H2)
wall(P3+.02,17.98,14.9,15.012,[(7.6,9.4,1.0,2.2,1),(13.6,15.6,1.0,2.2,1)],H2); wall(17.9,18.02,.12,15.0,[(.6,4.4,1.0,2.2,1),(5.6,9.4,1.0,2.2,1)],H2)
wall(P3+.06,11,3.84,3.96,[(7.2,8.1,0,2.1),(8.2,10.8,.0,2.2,1)],H2); wall(6.94,7.06,3.96,14.9,[(8.4,9.3,0,2.1),(10.5,11.3,0,2.1),(12.5,13.3,0,2.1)],H2); wall(10.94,11.06,.12,14.9,[(2.8,3.6,0,2.1),(9.0,9.8,0,2.1),(3.96,8.0,1.0,2.2,1)],H2)
wall(11.06,18,4.94,5.06,[(11.7,12.5,0,2.1),(12.8,17.6,.9,2.2,1)],H2); wall(P3+.06,7,9.94,10.06,H=H2); wall(7.06,11,9.94,10.06,[(7.2,8.0,0,2.1)],H2); wall(11.06,18,9.94,10.04,[(12.0,12.9,0,2.1)],H2); wall(3.12,6.94,11.95,12.05,H=H2)
for d in (11.0,13.0,14.0): wall(3.12,5.0,d-.03,d+.03,H=2.0)
for d in (10.55,11.5,12.5,13.5,14.45): toilet(3.16,d)
for d in (10.6,13.7,14.5): r(6.4,6.92,d-.3,d+.3,.72,.86,TOP,.08)
# ผู้บริหาร
r(4.4,6.3,.35,2.95,0,.02,GREY,.02); sofa(5.8,6.65,.7,2.4,'e',FAB); [r(p,p+.7,d,d+.65,.1,.42,FAB,.08) or r(p,p+.7,e,e+.14,.42,.75,FAB,.05) for p,d,e in ((4.85,2.35,2.86),(4.75,.3,.3))]; cyl(5.2,1.55,.36,.3,.36,DARK); b(3.2,3.5,.5,2.6,0,.5,TOP); b(3.19,3.22,.7,2.4,.75,1.7,DARK); b(4.0,6.9,3.4,3.84,0,.9,TOP,DARK); b(4.0,6.9,3.55,3.84,1.5,2.2,WOOD)
desk(8.55,9.35,.15,2.1,DARK); chair(9.75,1.1,-90,DARK); [chair(8.15,d,90,FAB) for d in (.7,1.5)]; b(10.4,10.92,.2,2.4,0,1.9,WOOD); plant(7.5,3.4)
# จัดซื้อ ฝ่ายขาย
desk(4.2,5.6,5.6,8.3); [chair(3.8,d,90,DARK) for d in (6.1,6.95,7.8)]; [chair(6.0,d,-90,DARK) for d in (6.1,6.95,7.8)]; [mon(p,d,1) for p in (4.6,5.2) for d in (6.1,6.95,7.8)]; b(4.85,4.95,5.6,8.3,.74,1.1,DARK); desk(4.1,5.5,4.4,5.1); chair(4.8,4.15,180,DARK); [chair(6.0,d,-90,FAB) for d in (4.45,5.05)]; b(3.7,5.6,9.4,9.9,0,1.9,TOP); b(5.9,6.7,9.3,9.9,0,1.0,MET)
desk(8.8,9.5,4.9,7.9); desk(9.5,10.92,5.6,7.0); [chair(8.45,d,90,DARK) for d in (5.4,7.3)]; [chair(p,7.35,0,DARK) for p in (10.0,10.6)]; [chair(p,5.25,180,DARK) for p in (10.0,10.6)]; [mon(9.15,d,1) for d in (5.4,7.3)]; [mon(p,d) for p in (10.0,10.6) for d in (6.05,6.55)]; plant(7.4,9.5); plant(8.4,9.5); [chair(p,9.4,a,FAB) for p,a in ((9.1,90),(10.3,-90))]; cyl(9.7,9.4,.26,.5,.54,WOOD)
# ดิจิทัล ทดสอบสินค้า ถ่ายภาพ พักผ่อน
prism(rr(X(12.7),X(16.3),Z(8.2),Z(6.8),.68*S,10,'bc'),F0+.70*S,F0+.74*S,WOOD,bottom=True); [b(p,p+.06,7.0,8.0,0,.7,MET) for p in (13.6,16.1)]; desk(16.3,17.0,6.2,8.8); [chair(p,8.6,0,DARK) for p in (14.4,15.4)]; [chair(p,6.4,180,DARK) for p in (14.4,15.4)]; [chair(17.35,d,-90,DARK) for d in (6.8,8.2)]; [chair(12.35+.3*abs(k),7.5+k*.75,90+k*40,DARK) for k in (-1,0,1)]; b(14.0,16.2,7.47,7.53,.74,1.1,DARK); [mon(p,d) for p in (14.4,15.4) for d in (7.15,7.85)]
b(13.6,16.7,1.9,2.95,0,.86,TOP,WOOD); b(17.25,17.88,.14,4.9,0,.86,TOP,WOOD); b(12.3,17.25,.14,.75,0,.86,TOP,WOOD); [stool(p,1.35,.6) for p in (14,15.1,16.2)]; [stool(16.95,d,.6) for d in (3.5,4.5)]; [b(p,p+.35,.25,.6,.86,1.05,SPK) for p in (12.8,14.2,15.6)]; b(11.15,11.6,.2,1.0,0,1.8,DARK); plant(11.5,4.5)
b(12.4,16.6,10.4,13.6,0,.012,TOP); desk(13.6,14.5,11.3,13.2,TOP); [chair(15.0,d,-90,FAB) for d in (11.8,12.7)]; b(17.3,17.5,10.3,14.6,0,2.35,TOP); [tripod(p,d,1.6,False) or prism(circ(X(p),Z(d),.42,8),F0+1.6*S,F0+1.66*S,m,bottom=True) for p,d,m in ((12.1,14.2,TOP),(16.7,13.9,DARK),(16.6,10.9,TOP))]; tripod(12.0,12.4,1.4,False); r(11.88,12.12,12.3,12.5,1.4,1.6,SPK,.02)
b(9.3,9.85,11.9,14.8,1.0,1.06,WOOD,skip=''); b(9.4,9.75,12.0,12.08,0,1.0,WOOD); b(9.4,9.75,14.6,14.68,0,1.0,WOOD); [stool(8.95,d) for d in (12.5,13.3,14.1)]; b(7.08,7.6,12.6,14.8,0,.9,TOP,DARK); b(7.08,7.7,14.0,14.85,.9,1.9,TOP)
for i in range(10): b(9.95,10.9,11.0+i*.24,11.24+i*.24,-.17*0,.02+.0*i,TOP)
wall(9.88,9.95,10.8,14.0,H=1.0,m=GLASS) if False else b(9.90,9.92,10.8,13.6,0,1.0,GLASS,g='g')
for p in (11.0,18.0):
    for d in (0.12,5,10,15): b(p-.11,p+.11,d-.11,d+.11,0,H2+.12,WALL,CAP)
# ================= ชั้น 8: ฝ้าชั้นล่าง เห็นเฉพาะจากข้างใต้ =================
LY=8; F0=Y1
def ceil(p0,p1,d0,d1): y=2.585; add([(X(p0),y,Z(d0)),(X(p1),y,Z(d0)),(X(p1),y,Z(d1)),(X(p0),y,Z(d1))],[[3,2,1,0]],WALL)
ceil(.06,7,0,10); ceil(7,11,0,4.95); ceil(7,13,4.95,8.9)
def spot(p,d,q=.07): add([(x,2.58,z) for x,z in circ(X(p),Z(d),q*S,10)],[list(range(10))],LED,'n')
for p in (1.5,2.3,3.9,4.9,5.9): [spot(p,d) for d in ((1.2,2.6,4.0,5.6,7.0,8.4) if p<3 or p>3.5 else ())]
for p in (8.0,9.4): [spot(p,d) for d in (1.2,2.6,4.0)]
b(3.9,4.75,4.55,5.4,(2.56-Y1)/S,(2.584-Y1)/S,TOP,skip='t'); b(4.0,4.65,4.65,5.3,(2.55-Y1)/S,(2.56-Y1)/S,MET,skip='t')
# ================= ชั้น 4: ผนังเจาะรู =================
LY=4; HT,HF,LO=9.18,6.89,3.3; TH=.1; XR=10.52; ZB=-19.45; R=1.07
def sk(o,rec): # เส้นนอกของผนัง o = เลื่อนเข้า  rec = ผนังล่างถอยเข้าทีละน้อย
    P=[(0,ZB+(-8.1-ZB)*i/14) for i in range(14)]+[(0,-8.1+(8.1-R)*i/9) for i in range(9)]+[(R-R*math.cos(t),-R+R*math.sin(t)) for t in [math.pi/2*i/12 for i in range(13)]]+[(R+(8.92-R)*i/11,0) for i in range(1,12)]+[(8.92+(XR-8.92)*(1-math.cos(math.pi/2*j/9)),0) for j in range(1,10)]; Q=[]
    def dx(z): z=-z; return max(z-1.6,0)*.0468 if z<8.1 else .3042*(z+ZB)/(8.1+ZB)
    def dz(x): return max(x-1.6,0)*.0633 if x<=8.921 else .4634*(1-math.sqrt(max(0,1-((XR-x)/(XR-8.92))**2)))
    for x,z in P:
        if rec: x,z=(max(x,dx(z)) if x<R else x),(min(z,-dz(x)) if x>=R else z)
        if rec and o and x>8.9: Q.append((x,-.4634-o)); continue
        ix=1 if x<R and z<=-R else 0; iz=1 if x>=R else 0
        if not ix and not iz: a=math.atan2(z+R,R-x); x+=o*math.cos(a); z-=o*math.sin(a)
        else: x+=o*ix; z-=o*iz
        Q.append((x,z))
    return Q
a0,a1,c0,c1=sk(0,0),sk(TH,0),sk(0,1),sk(TH,1); n=len(a0)
def quad(P,Q,yp,yq,m,flip=False): f=[[i,i+1,n+i+1,n+i] for i in range(n-1)]; add([(x,yp,z) for x,z in P]+[(x,yq,z) for x,z in Q],[q[::-1] for q in f] if flip else f,m)
quad(a0,a0,HF,HT,SKIN); quad(a1,a1,HF,HT,SKIN,True); quad(a0,a1,HT,HT,CAP); quad(c0,c0,LO,HF,SKIN); quad(c1,c1,LO,HF,SKIN,True); quad(c1,c0,LO,LO,CAP); quad(c0,a0,HF,HF,CAP); 
box(XR-.1,XR-.004,ZB+.004,-.02,6.7,HT-.006,WALL,CAP); box(0,XR-.004,ZB-.1,ZB,LO,HT-.004,WALL,CAP); add([(XR,LO,c0[-1][1]),(XR,LO,c1[-1][1]),(XR,HF,c1[-1][1]),(XR,HF,c0[-1][1])],[[3,2,1,0]],SKIN)
# ================= ชั้น 5: หลังคา =================
LY=5
prism([(XR-.12,-.12),(XR-.12,ZB+.05)]+[(x+.03,z-.03) for x,z in a1[:n-14]],7.15,7.4,ROOF,bottom=True)
for x,z in ((3,-6),(3,-10),(7,-8)): box(x,x+1.5,z,z+.9,7.4,8.35,TOP); prism(circ(x+.75,z+.45,.34,16),8.35,8.4,DARK)
# ================= ชั้น 6: โกดัง =================
# ชายคาวัดจากรูปถ่าย: ขอบล่างขนานหลังคา แล้วหักลงเป็นกล่องที่ปลายหน้า z 2.6 ถึง 4.05 ด้านหลังทำสมมาตร
LY=6; YR=lambda z:11.60-.0224*(z+7.2)**2; ZA,ZE,YB=2.6,4.05,7.18; MZ=lambda z:-14.4-z; EB=lambda z:YB if z>ZA+.001 or z<MZ(ZA)-.001 else YR(z)-1.675
def face(v,m,n): # หน้าเรียบ หันตามทิศ n
    a=[0,0,0]
    for k in range(len(v)): p,q=v[k],v[(k+1)%len(v)]; a[0]+=(p[1]-q[1])*(p[2]+q[2]); a[1]+=(p[2]-q[2])*(p[0]+q[0]); a[2]+=(p[0]-q[0])*(p[1]+q[1])
    f=list(range(len(v))); add(v,[f if sum(x*y for x,y in zip(a,n))>0 else f[::-1]],m)
x0,x1,z0,z1=11.6,26.48,-18.08,2.70; ZS=-.15
zs=[z0,MZ(ZA)-.002,MZ(ZA)]+[MZ(ZA)+(ZS-MZ(ZA))*i/18 for i in range(1,19)]+[ZS+(ZA-ZS)*i/4 for i in range(1,5)]+[ZA+.002,z1]
for p,q in zip(zs,zs[1:]):
    for x,n in ((x0,-1),(x1,1),(x0+.12,1),(x1-.12,-1)):
        if x!=x0 or p<ZS-.01: face([(x,GY,p),(x,GY,q),(x,EB(q),q),(x,EB(p),p)],CORR,(n,0,0))
wz=[z for z in zs if z>=ZS-.001]; face([(x0,GY,ZS),(x0,GY,z1+.03),(x0,YB,z1+.03)]+[(x0,EB(z),z) for z in wz[-2::-1]],WALL,(-1,0,0)); face([(XR-.1,3.34,ZS),(x0,3.34,ZS),(x0,EB(ZS),ZS),(XR-.1,EB(ZS),ZS)],WALL,(0,0,1))
for z,n in ((z1,1),(z0,-1),(z1-.12,-1),(z0+.12,1)): face([(x0,GY,z),(x1,GY,z),(x1,YB,z),(x0,YB,z)],CORR,(0,0,n))
box(15.2,20.6,z1,z1+.10,GY,5.45,WALL); [box(15.42,20.4,z1+.10,z1+.17,.02+k*.49-1.2,.02+k*.49-.86,CORR) for k in range(13)]
box(x0,x0+.25,z1,z1+.03,GY,YB,WALL,skip='w'); box(x0+.25,x1,z1,z1+.07,6.94,7.12,WALL) # ครอบมุมและคานหัวผนังหน้า
bz=wz[:-2]; face([(x0-.10,EB(z)-.25,z) for z in bz]+[(x0-.10,EB(z)-.045,z) for z in bz[::-1]],WALL,(-1,0,0)); [face([(x0-.10,EB(p)-.25,p),(x0-.10,EB(q)-.25,q),(x0,EB(q)-.25,q),(x0,EB(p)-.25,p)],WALL,(0,-1,0)) or face([(x0-.02,EB(p)-.05,p),(x0-.02,EB(q)-.05,q),(x0-.02,EB(q),q),(x0-.02,EB(p),p)],DARK,(-1,0,0)) for p,q in zip(bz,bz[1:])]
x0,x1=10.1,26.7; N=22; zs=[MZ(ZA)+(ZA-MZ(ZA))*i/N for i in range(N+1)]
NZ,NB=3.60,8.42; NC=YR(NZ)-.0448*(NZ+7.2)*(ZE-NZ); nose=[((1-t)**2*ZE+2*t*(1-t)*ZE+t*t*NZ,(1-t)**2*NB+2*t*(1-t)*NC+t*t*YR(NZ)) for t in [i/7 for i in range(8)]]  # สันโค้งปลายหลังคา
for p,q in zip(zs,zs[1:]):
    face([(x0,YR(p),p),(x0,YR(q),q),(x1,YR(q),q),(x1,YR(p),p)],ROOF,(0,1,0)); [face([(xa,EB(p),p),(xa,EB(q),q),(xb,EB(q),q),(xb,EB(p),p)],CORR,(0,-1,0)) for xa,xb in ((x0,11.62),(11.62,x1))]
for x,n in ((x0,-1),(x1,1)): face([(x,YR(z)-1.675,z) for z in zs]+[(x,YR(z),z) for z in zs[::-1]],CORR,(n,0,0))
for g,sg in ((lambda z:z,1),(MZ,-1)):
    pr=[(ZA,YB),(ZE,YB)]+nose+[(3.1,YR(3.1)),(ZA,YR(ZA))]
    for x,n in ((x0,-1),(x1,1)): face([(x,y,g(z)) for z,y in pr],CORR,(n,0,0))
    ln=[(ZE,YB)]+nose
    for (za,ya),(zb,yb) in zip(ln,ln[1:]): face([(x0,ya,g(za)),(x1,ya,g(za)),(x1,yb,g(zb)),(x0,yb,g(zb))],CORR,(0,za-zb+.001,sg*(yb-ya)+0))
    for za,zb in ((nose[-1][0],3.1),(3.1,ZA)): ya=nose[-1][1] if za>3.5 else YR(za); face([(x0,ya,g(za)),(x1,ya,g(za)),(x1,YR(zb),g(zb)),(x0,YR(zb),g(zb))],ROOF,(0,1,0))
    zq=ZE+.03 if sg>0 else ZE; xq=x0-.05 if sg>0 else x0; face([(xq,YB,g(ZA)),(x1,YB,g(ZA)),(x1,YB,g(zq)),(xq,YB,g(zq))],CORR,(0,-1,0)); face([(x0,YB,g(ZA)),(x1,YB,g(ZA)),(x1,YR(ZA)-1.675,g(ZA)),(x0,YR(ZA)-1.675,g(ZA))],WALL,(0,0,-sg))
# ครอบขอบ: วิ่งตามสันหลังคา อ้อมปลายโค้ง ลงมาถึงมุมล่าง
tp=[(z,YR(z)) for z in zs]+[(3.1,YR(3.1))]+nose[::-1]+[(ZE,7.8),(ZE,YB)]; xo=x0-.05; Tt=[]
for k,(z,y) in enumerate(tp):
    a,c=tp[max(0,k-1)],tp[min(len(tp)-1,k+1)]; dz,dy=c[0]-a[0],c[1]-a[1]; l=math.hypot(dz,dy); nz,ny=-dy/l,dz/l; Tt.append(((z+nz*.03,y+ny*.03),(z-nz*.12,y-ny*.12),(nz,ny)))
for (o1,i1,n1),(o2,i2,n2) in zip(Tt,Tt[1:]):
    face([(xo,o1[1],o1[0]),(xo,o2[1],o2[0]),(x0+.22,o2[1],o2[0]),(x0+.22,o1[1],o1[0])],WALL,(0,n1[1],n1[0])); face([(xo,i1[1],i1[0]),(xo,i2[1],i2[0]),(x0,i2[1],i2[0]),(x0,i1[1],i1[0])],WALL,(0,-n1[1],-n1[0]))
face([(xo,o[1],o[0]) for o,_,_ in Tt]+[(xo,i[1],i[0]) for _,i,_ in Tt[::-1]],WALL,(-1,0,0)); face([(xo+.015,EB(z)-.01,z) for z in zs]+[(xo+.015,EB(z)+.08,z) for z in zs[::-1]],WALL,(-1,0,0))
for p,q in zip(zs,zs[1:]): face([(xo+.015,EB(p)+.08,p),(xo+.015,EB(q)+.08,q),(x0,EB(q)+.08,q),(x0,EB(p)+.08,p)],WALL,(0,1,0))
box(xo+.015,x0+.02,ZA,ZE,YB,YB+.08,WALL,skip='b'); box(xo-.01,x0+.10,ZA-.05,ZA+.07,YB-.05,EB(ZA)+.09,WALL); box(x0+.22,x1,ZE,ZE+.03,YB,YB+.08,WALL,skip='b')

# ---------- เข้า Blender ----------
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
to=lambda p:(p[0],-p[2],p[1])
def mk(name,g_):
    bm=bmesh.new(); 
    for v,f,m,g,ly in parts:
        if g!=g_: continue
        t=bmesh.new(); tl=t.faces.layers.int.new('mid'); ll=t.faces.layers.int.new('ly'); vs=[t.verts.new(to(p)) for p in v]
        for q,mm in zip(f,m):
            try: fc=t.faces.new([vs[i] for i in q]); fc[tl]=mm; fc[ll]=ly
            except ValueError: pass
        bmesh.ops.remove_doubles(t,verts=t.verts[:],dist=1e-5); me=bpy.data.meshes.new('t'); t.to_mesh(me); t.free()
        if not bm.faces.layers.int.get('mid'): bm.faces.layers.int.new('mid'); bm.faces.layers.int.new('ly')
        bm.from_mesh(me); bpy.data.meshes.remove(me)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(32)); return o
M=mk('model','m'); N_=mk('nolm','n'); G=mk('glass','g'); print('faces',len(M.data.polygons),len(N_.data.polygons),len(G.data.polygons))
att=lambda me,k:[a.value for a in me.attributes[k].data]
# ---------- UV ----------
bpy.ops.object.select_all(action='DESELECT'); M.select_set(True); bpy.context.view_layer.objects.active=M; M.data.uv_layers.new(name='lm')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=0,correct_aspect=True,scale_to_bounds=False); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
me=M.data; uv=me.uv_layers.active.data; mids=att(me,'mid'); lys=att(me,'ly'); par=list(range(len(me.polygons)))
k_=[(sum(abs((uv[p.loop_indices[i]].uv-uv[p.loop_indices[0]].uv).cross(uv[p.loop_indices[i+1]].uv-uv[p.loop_indices[0]].uv))/2 for i in range(1,len(p.loop_indices)-1)),p.area) for p in me.polygons]; k_=math.sqrt(sum(a for a,_ in k_)/sum(a for _,a in k_)) # แผ่นใต้ชายคาคลี่เป็นชิ้นเดียว
for p in me.polygons:
    if lys[p.index]==6 and mids[p.index]==CORR and p.normal.z<-.8 and p.center.z>7.3 and p.center.x<11.6:
        for li in p.loop_indices: v=me.vertices[me.loops[li].vertex_index].co; uv[li].uv=(v.x*k_,-v.y*k_*1.04)
pf=[(ZE,YB)]+nose; pl=[0]
for a_,b_ in zip(pf,pf[1:]): pl.append(pl[-1]+math.dist(a_,b_))
for p in me.polygons: # หน้าชายคากับสันโค้ง คลี่ต่อกันเป็นชิ้นเดียว
    if lys[p.index]==6 and mids[p.index]==CORR and p.normal.y<-.1 and -p.center.y>3.5 and p.center.z>7.2:
        for li in p.loop_indices: v=me.vertices[me.loops[li].vertex_index].co; uv[li].uv=(v.x*k_,k_*pl[min(range(len(pf)),key=lambda i:math.dist(pf[i],(-v.y,v.z)))])
def find(a):
    while par[a]!=a: par[a]=par[par[a]]; a=par[a]
    return a
ed=collections.defaultdict(list)
for p in me.polygons:
    for li in p.loop_indices: u=uv[li].uv; ed[(me.loops[li].vertex_index,round(u.x,5),round(u.y,5))].append(p.index)
for v in ed.values():
    for q in v[1:]: par[find(q)]=find(v[0])
isl=collections.defaultdict(list); [isl[find(i)].append(i) for i in range(len(par))]
for fs in isl.values():
    c=Vector((0,0,0)); ar=0; nm=Vector((0,0,0))
    for i in fs: p=me.polygons[i]; c+=p.center*p.area; ar+=p.area; nm+=p.normal*p.area
    c/=max(ar,1e-9); x,z,y=c.x,-c.y,c.z; m=mids[fs[0]]; ly=lys[fs[0]]; up=nm.normalized().z if nm.length else 0
    s=.8
    if ly==1 and x<X(11): s=1.15 if x<X(7) and z>Z(10) else .95
    if ly==3: s=.75
    if m in (FL1,FL2,CARPET,DARKF,TILE): s*=1.1
    if m==GROUND: s=.085
    elif ly==0: s=.4
    if ly==6: s=(.34 if m==ROOF and z>2.5 else .16) if m in (CORR,ROOF,WHFL) else 1.1 if ar<5 and y>5 else .65 # ขอบครอบแคบ ต้องละเอียดกว่าผนัง
    if ly==6 and m==CORR and y>5 and (x<11.6 or z>2.5): s=.34 if x>10.3 and z>2.5 else .5
    if ly==6 and m==CORR and abs(z-2.7)<.02: s=.30
    if ly in (4,5): s=.42
    if ly==2: s=.6
    if m==CAP: s=.25
    if up<-.9 and not (ly==6 and (m==WALL or y>5)): s*=.8 if m==CANO else .6 if ly==4 else .25
    if ly!=6 and (z<Z(14.95) or x>X(18)): s=min(s,.15)
    ls=[li for i in fs for li in me.polygons[i].loop_indices]; cu=sum((uv[l].uv for l in ls),Vector((0,0)))/len(ls)
    for l in ls: uv[l].uv=cu+(uv[l].uv-cu)*s
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True,rotate_method='AXIS_ALIGNED',scale=True,margin_method='FRACTION',margin=2.5/RES,shape_method='AABB' if len(isl)>9000 else 'CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT'); print('islands',len(isl))
me=M.data; uv=me.uv_layers.active.data; mids=att(me,'mid'); lys=att(me,'ly'); q=[(sum(abs((uv[p.loop_indices[i]].uv-uv[p.loop_indices[0]].uv).cross(uv[p.loop_indices[i+1]].uv-uv[p.loop_indices[0]].uv))/2 for i in range(1,len(p.loop_indices)-1)),p.area) for p in me.polygons if mids[p.index]==FL1 and lys[p.index]==1]; print('จุดภาพต่อหน่วย',round(RES*math.sqrt(sum(a for a,_ in q)/sum(a for _,a in q)),1))
# ---------- ส่งออก ----------
def dump(o,lm):
    me=o.data; me.calc_loop_triangles(); ids,ly=att(me,'mid'),att(me,'ly'); cn=me.corner_normals; uv=me.uv_layers.active.data if lm else None; V={}; I=[]; rows=[]
    for t in me.loop_triangles:
        for l in t.loops:
            p=me.vertices[me.loops[l].vertex_index].co; n=cn[l].vector; u=uv[l].uv if lm else (0,0); k=(round(p.x,4),round(p.z,4),round(-p.y,4),round(n.x,2),round(n.z,2),round(-n.y,2),round(u[0],5),round(1-u[1],5) if lm else 0,ids[t.polygon_index],ly[t.polygon_index])
            if k not in V: V[k]=len(rows); rows.append(k)
            I.append(V[k])
    return rows,I
D=[dump(M,True),dump(N_,False),dump(G,False)]; json.dump(D,open(f'{OUT}/mesh.json','w')); print('VERTS',[len(d[0]) for d in D],'TRIS',[len(d[1])//3 for d in D])
if not SPP: bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/sv.blend')
if not SPP: sys.exit(0)
# ---------- แยกชั้น ----------
O={}
for k in range(9):
    c=M.data.copy(); bm=bmesh.new(); bm.from_mesh(c); q=bm.faces.layers.int['ly']; bmesh.ops.delete(bm,geom=[f for f in bm.faces if f[q]!=k],context='FACES'); bm.to_mesh(c); bm.free(); O[k]=bpy.data.objects.new(f'L{k}',c); sc.collection.objects.link(O[k])
M.data.attributes; O[9]=O[1].copy(); O[9].data=O[1].data.copy(); sc.collection.objects.link(O[9])
for o,keep in ((O[1],False),(O[9],True)):
    bm=bmesh.new(); bm.from_mesh(o.data); bm.normal_update(); sh=lambda f:f.normal.z<.9 and (all(-v.co.y>-.60 for v in f.verts) or all(v.co.x<-2.78 for v in f.verts)); bmesh.ops.delete(bm,geom=[f for f in bm.faces if sh(f)!=keep],context='FACES'); bm.to_mesh(o.data); bm.free()
print('SHELL',len(O[9].data.polygons),'of',len(O[1].data.polygons))
bpy.data.objects.remove(M); G.hide_render=True
COL={WALL:.80,CAP:.8,FL1:.62,FL2:.6,CARPET:.30,DARKF:.10,TILE:.5,WOOD:.42,TOP:.84,DARK:.04,FAB:.5,GREY:.42,SKIN:.84,CANO:.5,ROOF:.5,CORR:.62,STEP:.45,GROUND:.12,WHFL:.4,SPK:.05,MET:.25,SOFA:.4,PLANT:.2,FRAME:.05,LED:.8,SCREEN:.1,GLASS:.8}
img=bpy.data.images.new('lm',RES,RES,float_buffer=True,alpha=False); img.colorspace_settings.name='Non-Color'
def setmat(o,mode):
    me=o.data; me.materials.clear(); ids=att(me,'mid'); idx={}
    for m in sorted(set(ids)):
        mt=bpy.data.materials.new(f'{mode}{m}'); mt.use_nodes=True; nt=mt.node_tree; nt.nodes.clear(); out=nt.nodes.new('ShaderNodeOutputMaterial'); a=COL[m]
        if mode=='night' and m in (LED,SCREEN): q=nt.nodes.new('ShaderNodeEmission'); q.inputs[0].default_value=(1,.86,.66,1) if m==LED else (.7,.82,1,1); q.inputs[1].default_value=9 if m==LED else .8
        else: q=nt.nodes.new('ShaderNodeBsdfDiffuse'); q.inputs[0].default_value=((a,a*.80,a*.6,1) if m==WOOD else (a,a,a,1))
        nt.links.new(q.outputs[0],out.inputs[0]); t=nt.nodes.new('ShaderNodeTexImage'); t.image=img; nt.nodes.active=t; idx[m]=len(me.materials); me.materials.append(mt)
    me.polygons.foreach_set('material_index',[idx[i] for i in ids]); me.update()
sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices()
for d in pr.devices: d.use=(d.type=='METAL')
sc.cycles.device='GPU'; sc.cycles.samples=SPP; sc.cycles.max_bounces=6; sc.cycles.diffuse_bounces=5; sc.cycles.sample_clamp_indirect=6; sc.cycles.use_denoising=False
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']
sl=bpy.data.lights.new('sun','SUN'); so=bpy.data.objects.new('sun',sl); sc.collection.objects.link(so); so.rotation_mode='QUATERNION'; so.rotation_quaternion=Vector(to((-.72,.66,.3))).to_track_quat('Z','Y'); sl.angle=math.radians(3)
LAMPS=[]
def lamp(p0,p1,d0,d1,y,pw,c=(1,.93,.84)):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=(p1-p0)*S; l.size_y=(d1-d0)*S; l.energy=pw*l.size*l.size_y; l.color=c; o=bpy.data.objects.new('a',l); o.location=to((X((p0+p1)/2),y,Z((d0+d1)/2))); sc.collection.objects.link(o); LAMPS.append(o)
yl=2.55
lamp(1.2,6.4,.8,9.2,yl,1.1); lamp(7.5,10.2,.6,4.4,yl,1.3)
def down(p,d,pw,tp=None,tilt=0,ang=78):
    l=bpy.data.lights.new('d','SPOT'); l.energy=pw; l.color=(1,.90,.76); l.spot_size=math.radians(ang); l.spot_blend=.7; l.shadow_soft_size=.09; o=bpy.data.objects.new('d',l); o.location=to((X(p),yl+.01,Z(d))); o.rotation_euler=(0,-math.radians(tilt),0) if tilt else (0,0,0); sc.collection.objects.link(o); LAMPS.append(o)
for d in (1.2,2.6,4.0,5.6,7.0,8.4): down(1.5,d,150,tilt=-24); down(2.3,d,90)
for p in (3.9,4.9,5.9): [down(p,d,105) for d in (1.2,2.6,4.0,5.6,7.0,8.4)]
for p in (8.0,9.4): [down(p,d,115) for d in (1.2,2.6,4.0)]
lamp(7.5,12.4,5.4,8.5,yl,1.6,(1,.82,.62)); lamp(11.8,13.8,.6,4.4,yl,3.5); lamp(13.8,17.4,5.6,9.4,yl,3.8,(.95,.97,1)); lamp(11.8,17.2,10.6,14.4,yl,2.6,(.95,.97,1)); lamp(3.5,6.5,10.5,14.5,yl,3); lamp(7.4,8.7,10.4,14.5,yl,3); lamp(7.2,12.6,9.1,9.8,yl,4)
yl=6.4
lamp(3.6,10.4,.6,3.4,yl,2.4,(1,.86,.7)); lamp(3.6,6.5,4.5,9.4,yl,3.8); lamp(7.5,10.4,4.5,9.4,yl,3.8); lamp(11.7,17.2,.8,4.4,yl,3.8); lamp(11.7,17.2,5.6,9.4,yl,3.8); lamp(11.7,17.2,10.6,14.4,yl,4.4,(.96,.98,1)); lamp(7.4,9.6,10.6,14.4,yl,3.4); lamp(3.5,6.5,10.5,14.5,yl,3)
lamp(5,10.6,-2.4,-.6,2.84,1.4)
sc.render.bake.margin=5; sc.render.bake.margin_type='EXTEND'
import numpy as np
def bake(mode):
    t=time.time(); night=mode=='night'; [setmat(o,mode) for o in list(O.values())+[N_]]; [setattr(o,'hide_render',not night) for o in LAMPS]
    bg.inputs[0].default_value=(.80,.90,1,1); bg.inputs[1].default_value=.012 if night else .75; sl.energy=2.6; sl.color=(1,.97,.93); so.hide_render=night; first=True
    for k,o in O.items():
        vis=set(O) if night else {0:{0,1,2,4},1:{0,1},2:{0,1,2,4},3:{3},4:{0,4},5:{5},6:{0,6},7:{0,2,4,7},8:{8},9:{0,1,2,4}}[k]
        vis.add(k); vis|={9} if 1 in vis else set()
        for j,q in O.items(): q.hide_render=j not in vis
        N_.hide_render=not night
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},use_clear=first); first=False
    a=np.empty(RES*RES*4,np.float32); img.pixels.foreach_get(a); np.save(f'{OUT}/{mode}.npy',a.reshape(RES,RES,4)[::-1,:,:3].astype(np.float16)); print('BAKE',mode,round(time.time()-t,1),'s',flush=True)
for k_ in (A[3:] or ['day','night']): bake(k_) # ใส่ day หรือ night ต่อท้ายคำสั่งเพื่ออบทีละชุด
