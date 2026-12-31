# ถอดผังจากไฟล์นำเสนอ เป็นโมเดล + อบแสงสองชุด (กลางวันเปิดหลังคา / เปิดไฟข้างใน)
import bpy, bmesh, math, sys, struct, json, time
from mathutils import Vector, geometry
OUT=sys.argv[sys.argv.index('--')+1]; RES=int(sys.argv[sys.argv.index('--')+2]); SPP=int(sys.argv[sys.argv.index('--')+3])
WALL,FLOOR,WOOD,CEIL,CUSH,LED,LAMP,DARK,TOP,GLASS,SIGN,GREY,BASE,GROUND,NAVY,CAP,DADO,FURN,GREEN=range(19)
H,UP=.877,.92
MEM=[] # แท่งสำหรับท่อนโลโก้บินมาเป็นผนัง [จุดแนวแกน, ครึ่งหนา, ครึ่งสูง]
parts=[] # (verts[(x,y,z)], faces[[i..]], mat per face, group)
# ของจริงลึกกว่าผังในไฟล์: ส่วนที่อยู่ใต้ผนังโถง (z เกิน 1.21) เลื่อนออก .17  ค่าที่วัดจากรูปถ่ายแล้วใช้ RAW=True
RAW=False
def zm(z): return z if RAW or z<=1.13 else z+.17 if z>=1.21 else z+.17*(z-1.13)/.08
def add(v,f,m,g='m'): parts.append(([(p[0],p[1],zm(p[2])) for p in v],f,m if isinstance(m,list) else [m]*len(f),g))
def box(x0,x1,z0,z1,y0,y1,m,top=None,g='m',skip=''):
    v=[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1),(x0,y1,z0),(x1,y1,z0),(x1,y1,z1),(x0,y1,z1)]
    F={'n':[1,0,4,5],'s':[3,2,6,7],'w':[0,3,7,4],'e':[2,1,5,6],'t':[7,6,5,4],'b':[0,1,2,3]}
    if y0<=0 and 'B' not in skip: skip+='b'
    ks=[k for k in F if k not in skip]; add(v,[F[k] for k in ks],[(top if k=='t' and top is not None else m) for k in ks],g)
def prism(poly,y0,y1,m,top=None,g='m',bottom=False,sides=True):
    n=len(poly); a=sum(poly[i][0]*poly[(i+1)%n][1]-poly[(i+1)%n][0]*poly[i][1] for i in range(n))
    if a>0: poly=poly[::-1]          # หมุนให้หน้าออกด้านนอก
    v=[(x,y0,z) for x,z in poly]+[(x,y1,z) for x,z in poly]
    f=[];mm=[]
    if sides:
        for i in range(n): j=(i+1)%n; f.append([i,j,n+j,n+i]); mm.append(m)
    f.append([n+i for i in range(n)]); mm.append(m if top is None else top)
    if bottom: f.append([n-1-i for i in range(n)]); mm.append(m)
    add(v,f,mm,g)
def rr(x0,x1,z0,z1,r,n=8,c='abcd'):
    P=[]
    for k,(cx,cz,a) in zip('abcd',[(x1-r,z1-r,0),(x0+r,z1-r,90),(x0+r,z0+r,180),(x1-r,z0+r,270)]):
        if k in c: P+=[(cx+r*math.cos(math.radians(a+90*i/n)),cz+r*math.sin(math.radians(a+90*i/n))) for i in range(n+1)]
        else: P.append({'a':(x1,z1),'b':(x0,z1),'c':(x0,z0),'d':(x1,z0)}[k])
    return P
def wall(x0,x1,z0,z1,ops=(),m=WALL,y1=1.0):
    ax=(x1-x0)>=(z1-z0); a,b=(x0,x1) if ax else (z0,z1); cur=a
    def seg(p,q,ya,yb,top):
        if q-p<1e-4 or yb-ya<1e-4: return
        c=(ya+yb)/2; mid=(z0+z1)/2 if ax else (x0+x1)/2; e=min(.002,(q-p)*.1); MEM.append([[[p+e,c,zm(mid)],[q-e,c,zm(mid)]] if ax else [[mid,c,zm(p+e)],[mid,c,zm(q-e)]],((z1-z0) if ax else (x1-x0))/2-.002,(yb-ya)/2-.002])
        (box(p,q,z0,z1,ya,yb,m,top,skip='B' if ya>0 else '') if ax else box(x0,x1,p,q,ya,yb,m,top,skip='B' if ya>0 else ''))
    for o0,o1,oy0,oy1 in sorted(ops):
        seg(cur,o0,0,y1,CAP); seg(o0,o1,0,oy0,m); seg(o0,o1,oy1,y1,CAP); cur=o1
    seg(cur,b,0,y1,CAP)
def arc(cx,cz,r,a0,a1,n): return [(cx+r*math.cos(math.radians(a0+(a1-a0)*i/n)),cz+r*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def band(path,t,y0,y1,m,top=None,g='m',bottom=False): # แถบหนา t ไปทางซ้ายของเส้น
    L=offs(path,t,False); poly=path+L[::-1]; prism(poly,y0,y1,m,top,g,bottom)
def offs(P,t,closed):
    n=len(P); o=[]
    for i in range(n):
        a=P[(i-1)%n] if closed or i>0 else P[i]; b=P[(i+1)%n] if closed or i<n-1 else P[i]
        dx,dz=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dz) or 1; o.append((P[i][0]-dz/l*t,P[i][1]+dx/l*t))
    return o
# พื้น
FP=[(-.08,-.08),(8.42,-.08),(8.42,2.66),(7.18,2.66),(7.18,4.05),(2.34,4.05),(2.34,3.02),(-.08,3.02)]
add([(x,0,z) for x,z in FP],[list(range(len(FP)))[::-1]],FLOOR)
prism([(x,z) for x,z in FP],-.07,-.001,GROUND)
# ผนังรอบนอก
wall(-.08,8.42,-.08,0,[(.25,1.0,.36,.74),(1.45,2.2,.36,.74),(5.0,5.62,.36,.74),(7.35,8.2,.45,.8)])
wall(-.08,0,0,2.94); wall(-.08,2.42,2.94,3.02,[(.25,.95,.4,.74)])
wall(2.34,2.42,3.02,3.97,[(3.035,3.66,0,.63)],DADO); wall(2.34,2.42,2.62,2.94,m=DADO); wall(2.34,7.18,3.97,4.05,[(4.7,5.3,.42,.74),(5.5,6.1,.42,.74)])
wall(7.1,7.18,2.6,3.97); wall(7.06,7.14,1.4,2.6,[(1.55,2.47,0,.862)],DADO); box(7.07,7.13,1.55,2.47,.61,.668,TOP); wall(8.34,8.42,0,2.58,[(1.45,2.35,.2,.84)]); wall(7.18,8.42,2.58,2.66,[(7.45,8.1,0,.78)])
# ผนังใน
wall(1.12,1.18,0,1.38); wall(2.38,2.45,0,1.20,m=WOOD); wall(.46,2.30,1.38,1.46,[(.80,1.06,0,.62),(1.32,1.58,0,.62)],DADO)
wall(4.64,4.72,0,1.24,m=WOOD); wall(6.04,6.10,0,1.34); wall(6.99,7.06,0,1.34); wall(4.72,7.1,1.34,1.40,[(5.60,5.92,0,.62),(6.12,6.38,0,.62)],DADO)
wall(.90,1.26,1.70,1.76); prism(arc(.90,1.50,.26,90,180,10)+arc(.90,1.50,.20,180,90,10),0,1,WALL,CAP); wall(.64,.70,1.46,1.50)
wall(1.20,1.26,1.76,2.94,[(1.95,2.52,0,.78)],DADO)
wall(4.19,4.225,2.57,3.97,m=DADO); RAW=True; box(4.225,4.84,2.95,3.0,0,1,WALL,CAP)
box(4.488,4.66,2.68,2.95,.0,.685,TOP); box(4.474,4.488,2.675,2.95,0,.692,WOOD); box(4.488,4.70,2.675,2.95,.685,.692,WOOD); box(4.56,4.60,2.678,2.68,.235,.365,DARK); box(4.488,4.66,2.678,2.68,.402,.406,GREY)
box(4.225,4.474,2.775,2.95,.02,.228,TOP); box(4.225,4.474,2.785,2.95,0,.02,WOOD); box(4.225,4.474,2.765,2.95,.228,.240,TOP); box(4.225,4.474,2.94,2.95,.24,.47,WOOD); box(4.225,4.474,2.78,2.94,.397,.406,WOOD)
box(4.225,4.474,2.77,2.95,.47,.685,TOP,skip=''); box(4.225,4.474,2.765,2.95,.685,.692,WOOD); box(4.349,4.3505,2.768,2.77,.47,.685,GREY); box(4.349,4.3505,2.773,2.775,.02,.228,GREY); RAW=False
wall(4.80,7.1,2.57,2.62,m=DADO); wall(6.46,6.51,2.62,3.97,[(2.72,3.0,0,.62)]); box(3.44,3.68,3.73,3.97,0,1,DADO,CAP)
box(2.30,2.505,2.60,2.76,0,1,DADO,CAP)
for x0,x1,z0,z1 in [(1.03,1.27,0,.22),(5.93,6.21,0,.22),(5.0,5.35,3.78,3.97),(6.25,6.6,3.72,3.97),(.0,.2,2.75,2.94)]: box(x0,x1,z0,z1,0,.999,WALL,CAP)
# เสามน
prism(rr(3.33,3.74,-.02,.30,.10,10,'ab'),0,1,WOOD,CAP); RAW=True; prism(rr(2.18,2.50,1.36,1.67,.13,12),0,1,WOOD,CAP); prism(rr(4.59,4.93,1.375,1.68,.13,12,'abd'),0,1,WOOD,CAP); RAW=False
prism(rr(6.90,7.10,1.38,1.55,.12,8,'b'),0,1,WOOD,CAP); prism(rr(4.70,4.84,2.34,2.60,.09,8,'bc'),0,1,WOOD,CAP); prism(rr(6.60,6.72,2.36,2.60,.09,8,'cd'),0,1,WOOD,CAP); prism(rr(6.96,7.10,2.44,2.60,.10,8,'c'),0,1,WOOD,CAP)
# ผนังจุดพักคอย
box(2.45,4.64,0,.10,0,.93,WOOD)
def arch(x0,x1,y0,y1,z,r,m):
    P=[(x0,y0),(x1,y0)]+[(x1-r+r*math.cos(a),y1-r+r*math.sin(a)) for a in [math.pi/2*i/10 for i in range(11)]]+[(x0+r-r*math.sin(a),y1-r+r*math.cos(a)) for a in [math.pi/2*i/10 for i in range(11)]]
    n=len(P); add([(x,y,.10) for x,y in P]+[(x,y,z) for x,y in P],[[n+i for i in range(n)]]+[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)],m)
arch(2.702,3.196,.15,.866,.117,.085,GREY); arch(3.905,4.385,.15,.866,.117,.085,GREY)
def led(x,z,y0,y1,w=.0045): box(x-w,x+w,z,z+.004,y0,y1,LED,g='n')
for x in (2.694,3.204,3.897,4.393): led(x,.112,.235,.79)
for x in (2.556,3.322,3.752,4.532): led(x,.101,.235,.87)
for x0,x1 in ((2.45,2.545),(4.545,4.64)): box(x0,x1,.10,.20,0,.93,WOOD)
led(2.4555,.201,.02,H); led(4.6345,.201,.02,H); RAW=True; box(4.628,4.6335,1.355,1.364,.04,H,LED,g='n'); RAW=False
for a,b,c,d in ((2.51,3.355,2.556,3.335),(3.735,4.58,3.76,4.532)):
    box(a,b,.10,.275,0,.088,WOOD); w=(b-a)/4
    for i in range(4): prism(rr(a+i*w+.002,a+(i+1)*w-.002,.165,.285,.012,3),.088,.137,CUSH)
    w=(d-c)/4
    for i in range(4): prism(rr(c+i*w+.002,c+(i+1)*w-.002,.10,.162,.012,3),.137,.236,CUSH)
box(2.45,2.4535,.49,1.115,.035,H,GREY); box(4.6365,4.64,.484,1.128,.035,H,GREY)
box(2.4535,2.468,.573,.972,.402,.646,DARK); box(4.622,4.6365,.562,.977,.411,.648,DARK)
# ม้านั่งทางเดิน
box(4.84,6.60,2.40,2.57,0,.10,WOOD)
for i in range(8):
    if i==4: continue
    x=4.845+i*.2195; prism(rr(x,x+.216,2.392,2.52,.012,3),.10,.148,CUSH); prism(rr(x,x+.216,2.52,2.57,.012,3),.148,.262,CUSH)
# ประตู
def door(x0,x1,z,s): box(x0,x1,z,z+s,0,.615,WOOD); box(x0+.05,x0+.11,z+s,z+s*1.12,.33,.50,DARK)
door(5.40,5.74,1.402,.022); door(6.34,6.60,1.402,.022); box(5.36,5.98,1.40,1.432,.62,.65,WOOD); box(6.08,6.64,1.40,1.432,.62,.65,WOOD)
door(.62,.88,1.462,.02); door(1.58,1.84,1.462,.02)
# เคาน์เตอร์
C1=[(1.45,2.14),(1.7,2.14),(1.98,2.14)]+arc(1.98,1.63,.51,90,0,16)[1:]+[(2.49,1.50)]
C2=[(3.38,3.03)]+arc(3.82,3.02,.44,180,270,20)+[(4.0,2.58),(4.19,2.58)]
def counter(P,s):
    band(offs(P,s*.012,False),s*.17,0,.024,WOOD); band(P,s*.19,.024,.196,TOP); band(offs(P,s*.008,False),s*.18,.196,.204,WOOD); band(offs(P,-s*.010,False),s*.20,.204,.218,TOP,bottom=True)
counter(C1,-1); counter(C2,1)
for P,s,t in ((C1,-1,.19),(C2,1,.19)): MEM.append([[[x,.105,zm(z)] for x,z in offs(P,s*t/2,False)],t/2-.004,.10])
MEM.append([[[x,.5,zm(z)] for x,z in arc(.90,1.50,.23,90,180,10)],.028,.497])
for x0,x1,z0,z1,y in ((3.36,3.71,.0,.28,1),(2.22,2.44,1.21,1.47,1),(4.65,4.90,1.24,1.48,1),(3.45,3.67,3.74,3.96,1),(4.46,4.66,2.60,2.76,.69),(4.85,6.59,2.41,2.56,.1),(2.52,3.35,.11,.27,.09),(3.74,4.57,.11,.27,.09),(6.92,7.05,1.40,1.53,1)): MEM.append([[[x0,y/2,zm((z0+z1)/2)],[x1,y/2,zm((z0+z1)/2)]],(z1-z0)/2,y/2-.003])
RAW=True # ม้านั่งมุมตัว L ฝั่งตะวันตก
box(1.26,2.34,2.962,3.11,0,.10,WOOD); box(1.26,1.41,2.72,2.962,0,.10,WOOD)
for i in range(4): x=1.41+i*.2325; prism(rr(x,x+.229,2.955,3.065,.012,3),.10,.148,CUSH); prism(rr(x,x+.229,3.065,3.11,.012,3),.148,.285,CUSH)
prism(rr(1.30,1.418,2.725,3.065,.012,3),.10,.148,CUSH); prism(rr(1.26,1.305,2.725,3.11,.012,3),.148,.285,CUSH)
# ผนังไม้หลังเคาน์เตอร์ แผ่นโค้งสีเทา เสามุม และรางประตูเลื่อน
box(2.59,3.445,4.10,4.14,0,.93,WOOD); box(2.42,2.59,4.04,4.14,0,.93,WOOD); box(3.68,4.19,4.125,4.14,0,1,DADO,CAP)
def arch2(x0,x1,y1,z,r,m):
    P=[(x0,0),(x0,y1-r)]+[(x0+r-r*math.cos(a),y1-r+r*math.sin(a)) for a in [math.pi/2*i/10 for i in range(1,11)]]+[(x1-r+r*math.sin(a),y1-r+r*math.cos(a)) for a in [math.pi/2*i/10 for i in range(11)]]+[(x1,0)]
    n=len(P); add([(x,y,4.10) for x,y in P]+[(x,y,z) for x,y in P],[[n+i for i in range(n)]]+[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)],m)
arch2(2.717,3.215,.852,4.0965,.072,DARK); arch2(2.724,3.208,.845,4.090,.068,GREY); box(2.9955,2.997,4.0885,4.090,0,.845,DARK)
box(2.42,2.452,2.945,4.04,.630,.680,TOP)
for z in (3.205,3.83): box(2.41,2.428,z-.006,z+.006,0,.63,DARK)
RAW=False
box(4.077,4.19,2.75,3.9,.204,.218,TOP,skip='B'); box(4.09,4.19,2.75,3.9,0,.204,TOP)
box(1.62,2.30,1.46,1.62,0,.30,TOP); box(1.86,2.18,1.46,1.56,.44,.80,TOP)
# เฟอร์นิเจอร์ห้องต่างๆ
def chair(x,z,a=0):
    P=rr(x-.075,x+.075,z-.075,z+.075,.05,5); prism(P,.13,.17,FURN); r=.085; ca=math.radians(a)
    band([(x+r*math.cos(ca+t),z+r*math.sin(ca+t)) for t in [math.radians(k) for k in range(-80,81,20)]],-.02,.13,.30,FURN); prism(rr(x-.02,x+.02,z-.02,z+.02,.01,3),0,.13,FURN)
def bed(x,z):
    prism(rr(x-.15,x+.15,z-.36,z+.36,.03,4),.11,.16,FURN); prism(rr(x-.135,x+.135,z-.33,z+.34,.04,5),.16,.215,FURN); prism(rr(x-.10,x+.10,z+.19,z+.32,.04,5),.215,.25,FURN)
    box(x-.15,x+.15,z+.35,z+.37,.10,.36,FURN); box(x-.15,x+.15,z-.375,z-.355,.10,.30,FURN); [box(x+a-.012,x+a+.012,z+b-.012,z+b+.012,0,.11,FURN) for a in (-.12,.12) for b in (-.3,.3)]
for x in (5.15,5.70,6.18): bed(x,3.42)
def rail(P): band(P,.018,.80,.812,FURN,bottom=True)
for x0,x1 in ((4.86,5.42),(5.45,5.98),(6.01,6.44)): rail([(x0,3.95),(x0,2.98)]+arc(x0+.08,2.98,.08,180,270,5)[1:]+[(x1,2.90)])
box(4.26,6.44,3.93,3.97,0,.30,WOOD); box(4.26,6.44,3.945,3.97,.30,.36,FURN)
box(4.3,4.62,2.86,3.0,0,.3,TOP)
def desk(x0,x1,z0,z1): prism(rr(x0,x1,z0,z1,.05,5),.25,.275,WOOD,bottom=True); box(x0+.02,x0+.05,z0+.02,z1-.02,0,.25,FURN); box(x1-.05,x1-.02,z0+.02,z1-.02,0,.25,FURN)
desk(4.82,5.22,.62,.88); chair(5.02,.46,270); chair(4.95,1.04,90); box(4.99,5.05,.70,.712,.275,.40,DARK); box(5.66,6.02,.24,1.24,0,.30,TOP); prism(rr(5.42,5.58,.9,1.3,.05,5),.12,.19,FURN)
desk(6.2,6.6,.45,.72); chair(6.4,.30,270); chair(6.32,.9,90); chair(6.52,.9,90); box(6.84,6.99,.05,1.0,0,.78,TOP)
box(0,.13,0,1.36,0,.8,TOP); box(.13,.135,.33,.36,0,.8,WOOD); prism(rr(.28,.86,.42,.80,.06,6),.25,.275,TOP,bottom=True); box(.54,.60,.58,.64,0,.25,WOOD)
for x in (.38,.57,.76): chair(x,.33,270); chair(x,.90,90)
box(1.18,2.38,.02,.18,0,.30,TOP); prism(rr(1.42,1.62,.50,1.02,.06,6),.13,.20,FURN); prism(rr(1.42,1.62,.36,.52,.05,5),.18,.34,FURN); chair(1.86,.75,0); desk(2.0,2.32,.55,.85)
box(0,.24,1.40,2.6,0,.30,TOP); box(0,.12,1.40,2.6,.44,.8,TOP); prism(rr(.52,.74,2.0,2.52,.06,6),.13,.20,FURN); prism(rr(.52,.74,2.46,2.62,.05,5),.18,.34,FURN); desk(.86,1.1,1.85,2.1); chair(.98,2.24,90)
box(6.52,7.09,3.72,3.96,0,.30,WOOD); box(6.52,7.09,3.84,3.96,.44,.8,TOP); box(6.52,7.09,2.63,2.78,0,.3,TOP)
for i in range(10): box(7.30+i*.10,7.40+i*.10,.62,1.18,0,.03+i*.045,FURN); 
for i in range(9): box(7.35+i*.10,7.45+i*.10,.02,.58,.48,.53+(8-i)*.05,FURN)
box(7.36,7.40,.58,.62,0,.95,WALL)

# ฝ้า: ชั้นล่างเจาะช่องโค้ง ชั้นบนอยู่เหนือช่อง
def cr(P,n=10):
    o=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(n):
            t=k/n; o.append(tuple(.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t**3) for j in (0,1)))
    return o+[P[-1]]
RAW=True
L=[(2.955,.02),(2.955,.4),(2.955,.9),(2.955,1.5),(2.95,1.88),(2.905,2.13),(2.84,2.29),(2.75,2.42),(2.645,2.54),(2.52,2.655),(2.43,2.76),(2.40,2.90),(2.40,3.2),(2.40,3.7),(2.40,4.05),(2.44,4.155),(2.60,4.16),(2.80,4.155),(2.95,4.05),(3.01,3.6),(3.01,3.25),(3.02,3.05),(3.06,2.85),(3.175,2.655),(3.32,2.505),(3.44,2.41),(3.59,2.33),(3.76,2.28),(4.05,2.268),(4.4,2.272),(5.6,2.285),(6.95,2.285)]
Rr=[(6.95,2.04),(5.8,2.04),(5.15,2.03),(4.80,1.985),(4.58,1.87),(4.41,1.71),(4.31,1.54),(4.275,1.38),(4.265,1.2),(4.265,.8),(4.265,.4),(4.265,.02)]
HOLE=cr(L)+cr(Rr)
def signed(P): return sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P)))
if signed(HOLE)<0: HOLE=HOLE[::-1]
def outw(t): # ขยายออกจากช่อง ยกเว้นด้านผนังหลัง
    o=offs(HOLE,-t,True); return [(x,max(z,.02) if h[1]>.03 else .02) for (x,z),h in zip(o,HOLE)]
def tess(polys,y,down,m,g='c'):
    v=[(x,y,z) for P in polys for x,z in P]; T=geometry.tessellate_polygon([[Vector((x,z,0)) for x,z in P] for P in polys]); f=[]
    for t in T:
        a,b,c=[v[i] for i in t]; ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]); f.append(list(t) if (ny<0)==down else list(t)[::-1])
    add(v,f,m,g)
IN=[(-.02,-.02),(7.12,-.02),(7.12,4.17),(2.36,4.17),(2.36,2.99),(-.02,2.99)]
tess([IN,HOLE],H,True,CEIL)
O=outw(.075); tess([O],UP,True,CEIL)
def ring(P,Q,y0,y1,m,g,flip=False):
    n=len(P); f=[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)]; add([(x,y0,z) for x,z in P]+[(x,y1,z) for x,z in Q],[q[::-1] for q in f] if flip else f,m,g)
ring(HOLE,HOLE,H,H+.012,CEIL,'c'); ring(O,O,H,UP,CEIL,'c')
A,B=outw(.028),outw(.044); n=len(A); add([(x,H+.006,z) for x,z in A]+[(x,H+.006,z) for x,z in B],[[i,(i+1)%n,n+(i+1)%n,n+i][::-1] for i in range(n) if not(HOLE[i][1]<.05 and HOLE[(i+1)%n][1]<.05)],LED,'n')
def lamp(x,z,y,s=.11): add([(x-s,y,z-s),(x+s,y,z-s),(x+s,y,z+s),(x-s,y,z+s)],[[0,1,2,3]],LAMP,'n')
for x,z in [(3.19,1.35),(4.015,1.32),(3.18,.49),(4.015,.46),(3.20,2.16),(4.015,2.11),(2.64,3.055),(2.60,3.985),(4.99,2.155),(6.1,2.16)]: lamp(x,z,UP-.0015,.086)
lamp(6.99,2.16,H-.0015,.05)
for x,z in [(3.91,2.985),(3.35,3.02),(3.30,4.02),(3.88,3.985)]: lamp(x,z,H-.0015,.086)
RAW=False
for x,z in [(1.9,1.85),(1.9,2.4),(.62,.6),(1.75,.6),(5.35,.65),(6.55,.65),(.6,2.2),(4.8,3.1),(5.4,3.1),(6.0,3.1),(5.1,3.6),(5.8,3.6),(6.8,3.3),(6.9,2.06)]: lamp(x,z,H-.0015)
def disc(x,z,y,r=.018): P=rr(x-r,x+r,z-r,z+r,r*.98,4); add([(a,y,b) for a,b in P],[list(range(len(P)))],LAMP,'n')
RAW=True; add([(3.79,H-.001,3.375),(4.0,H-.001,3.375),(4.0,H-.001,3.575),(3.79,H-.001,3.575)],[[0,1,2,3]],DARK,'n')
for x,z in [(2.688,1.21),(4.48,1.19),(2.688,.27),(4.48,.30),(5.29,1.80),(6.35,1.80),(5.32,2.43),(6.39,2.44),(4.38,2.41)]: disc(x,z,H-.0015,.015)
for x,z0,z1 in ((2.688,.35,1.12),(4.476,.35,1.12)): 
    for k in (-.012,0,.012): add([(x+k-.004,H-.001,z0),(x+k+.004,H-.001,z0),(x+k+.004,H-.001,z1),(x+k-.004,H-.001,z1)],[[0,1,2,3]],DARK,'n')
add([(3.51,UP-.001,1.225),(3.73,UP-.001,1.225),(3.73,UP-.001,1.445),(3.51,UP-.001,1.445)],[[0,1,2,3]],DARK,'n')
for z0 in (1.80,2.435):
    for k in (-.012,0,.012): add([(5.40,H-.001,z0+k-.004),(6.22,H-.001,z0+k-.004),(6.22,H-.001,z0+k+.004),(5.40,H-.001,z0+k+.004)],[[0,1,2,3]],DARK,'n')
for x,z,y,q in [(3.18,.925,UP,.02),(3.60,.89,UP,.017),(4.005,.89,UP,.02),(3.20,1.76,UP,.02),(4.0,1.74,UP,.02),(3.94,2.40,H,.02),(4.84,2.42,H,.02),(3.15,2.457,UP,.02),(3.62,3.014,H,.018)]: P_=rr(x-q,x+q,z-q,z+q,q*.98,4); add([(a,y-.0012,b) for a,b in P_],[list(range(len(P_)))],SIGN,'n')
box(3.596,3.614,2.068,2.186,.846,.908,GREEN,g='n',skip=''); box(2.546,2.646,3.69,3.708,.85,.905,GREEN,g='n',skip='')
RAW=False
# กระจก
for x0,x1,z0,z1,y0,y1 in [(1.225,1.235,1.95,2.52,0,.78),(2.375,2.385,3.035,3.66,0,.63),(7.095,7.105,1.55,2.47,0,.61),(7.095,7.105,1.55,2.47,.668,.862),(8.375,8.385,1.45,2.35,.2,.84),(7.45,8.1,2.615,2.625,0,.78),(.25,1.0,-.045,-.035,.36,.74),(1.45,2.2,-.045,-.035,.36,.74),(5.0,5.62,-.045,-.035,.36,.74)]: box(x0,x1,z0,z1,y0,y1,GLASS,g='g')
for z in (2.235,): box(1.215,1.245,z-.012,z+.012,0,.78,FURN)
for z in (1.555,1.755,2.265,2.465): box(7.08,7.12,z-.008,z+.008,0,.61,FURN); box(7.08,7.12,z-.006,z+.006,.668,.862,FURN)
box(7.09,7.11,2.008,2.012,0,.61,FURN)
for z in (3.3475,): box(2.372,2.388,z-.004,z+.004,0,.63,DARK)

# ---------- เข้า Blender ----------
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
to=lambda p:(p[0],-p[2],p[1])
def mk(name,groups):
    bm=bmesh.new(); lay=bm.faces.layers.int.new('mid')
    for v,f,m,g in parts:
        if g not in groups: continue
        t=bmesh.new(); tl=t.faces.layers.int.new('mid'); vs=[t.verts.new(to(p)) for p in v]
        for q,mm in zip(f,m):
            try: fc=t.faces.new([vs[i] for i in q]); fc[tl]=mm
            except ValueError: pass
        bmesh.ops.remove_doubles(t,verts=t.verts[:],dist=1e-5); me=bpy.data.meshes.new('t'); t.to_mesh(me); t.free(); bm.from_mesh(me); bpy.data.meshes.remove(me)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o)
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(32)); return o
M=mk('model',('m','c')); N=mk('nolm',('n',)); G=mk('glass',('g',))
def text(s,x0,x1,y,z,f):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.font=bpy.data.fonts.load(f); c.extrude=0; c.resolution_u=2; o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); bpy.context.view_layer.update()
    w=o.dimensions.x; k=(x1-x0)/w; me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    a=me.attributes.new('mid','INT','FACE'); a.data.foreach_set('value',[SIGN]*len(me.polygons)); xm=min(v.co.x for v in me.vertices)
    for v in me.vertices: p=v.co.copy(); v.co=Vector(((p.x-xm)*k+x0,-(z+(p.z+.004)),y+p.y*k))
    o=bpy.data.objects.new('sign',me); sc.collection.objects.link(o); return o
K=__import__('os').path.expanduser('~/Library/Fonts/Kanit-Medium.ttf')
S=[text('คลินิกศัลยกรรมเฉพาะทาง',2.713,3.184,.512,.118,K),text('Surgical Specialty Clinic',2.754,3.143,.472,.118,K),text('โรงพยาบาลทักษิณ',3.925,4.359,.513,.118,K),text('THAKSIN HOSPITAL',3.992,4.289,.478,.118,K)]
bpy.ops.object.select_all(action='DESELECT')
for o in S+[N]: o.select_set(True)
bpy.context.view_layer.objects.active=N; bpy.ops.object.join(); N=bpy.context.view_layer.objects.active
print('faces',len(M.data.polygons),len(N.data.polygons))
# ---------- UV ----------
bpy.ops.object.select_all(action='DESELECT'); M.select_set(True); bpy.context.view_layer.objects.active=M
M.data.uv_layers.new(name='lm')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=0,correct_aspect=True,scale_to_bounds=False); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
me=M.data; uv=me.uv_layers.active.data; mids=[a.value for a in me.attributes['mid'].data]
# ให้พื้นที่กับจุดที่กล้องเดินผ่านมากกว่า
import collections
par=list(range(len(me.polygons)))
def find(a):
    while par[a]!=a: par[a]=par[par[a]]; a=par[a]
    return a
ed=collections.defaultdict(list)
for p in me.polygons:
    for li in p.loop_indices:
        l=me.loops[li]; u=uv[li].uv; ed[(l.vertex_index,round(u.x,5),round(u.y,5))].append(p.index)
for v in ed.values():
    for b in v[1:]: par[find(b)]=find(v[0])
isl=collections.defaultdict(list); [isl[find(i)].append(i) for i in range(len(par))]
for fs in isl.values():
    c=Vector((0,0,0)); ar=0; nm=Vector((0,0,0))
    for i in fs: p=me.polygons[i]; c+=p.center*p.area; ar+=p.area; nm+=p.normal*p.area
    c/=max(ar,1e-9); x,z,y=c.x,-c.y,c.z; m=mids[fs[0]]
    main=(2.42<x<4.9 and 0<z<4.2) or (4.6<x<7.12 and 1.5<z<2.8) or (1.2<x<2.6 and 1.35<z<3)
    s=1.15 if main else .62
    if m==GROUND: s=.12
    if m==CAP: s=.35
    if m==FLOOR: s=1.25
    if m==CEIL: s=1.0
    if y<-.01: s=.12
    if x<-.079 or x>8.41 or z<-.079 or z>4.21: s=.2
    if nm.length and nm.normalized().z<-.9 and m!=CEIL: s=.1
    ls=[li for i in fs for li in me.polygons[i].loop_indices]; cu=sum((uv[l].uv for l in ls),Vector((0,0)))/len(ls)
    for l in ls: uv[l].uv=cu+(uv[l].uv-cu)*s
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True,rotate_method='AXIS_ALIGNED',scale=True,margin_method='FRACTION',margin=3.0/RES,shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
print('islands',len(isl))
# ---------- วัสดุ ----------
COL={WALL:(.80,.80,.79),FLOOR:(.62,.62,.62),WOOD:(.56,.42,.28),CEIL:(.82,.82,.82),CUSH:(.45,.34,.23),DARK:(.03,.03,.03),TOP:(.84,.84,.83),GREY:(.58,.57,.56),GROUND:(.6,.6,.6),CAP:(.85,.85,.85),DADO:(.74,.70,.64),FURN:(.80,.80,.80),SIGN:(.1,.1,.1),NAVY:(.02,.05,.2),BASE:(.4,.4,.4),GREEN:(.02,.35,.08),GLASS:(.8,.8,.8),LED:(.8,.8,.8),LAMP:(.8,.8,.8)}
img=bpy.data.images.new('lm',RES,RES,float_buffer=True,alpha=False); img.colorspace_settings.name='Non-Color'
mats={}
def setmat(o,mode):
    me=o.data; me.materials.clear(); ids=[a.value for a in me.attributes['mid'].data]; idx={}
    for m in sorted(set(ids)):
        mt=bpy.data.materials.new(f'{mode}{m}'); mt.use_nodes=True; nt=mt.node_tree; nt.nodes.clear(); out=nt.nodes.new('ShaderNodeOutputMaterial')
        if mode=='day':
            if m in (CEIL,LED,LAMP): b=nt.nodes.new('ShaderNodeBsdfTransparent')
            else: b=nt.nodes.new('ShaderNodeBsdfDiffuse'); b.inputs[0].default_value=(.72,.72,.72,1)
        elif m in (LED,LAMP):
            b=nt.nodes.new('ShaderNodeEmission'); b.inputs[0].default_value=(1,.62,.33,1) if m==LED else (.93,.97,1,1); b.inputs[1].default_value=22 if m==LED else 7.5
        else: b=nt.nodes.new('ShaderNodeBsdfDiffuse'); b.inputs[0].default_value=(*COL[m],1)
        nt.links.new(b.outputs[0],out.inputs[0]); t=nt.nodes.new('ShaderNodeTexImage'); t.image=img; nt.nodes.active=t
        idx[m]=len(me.materials); me.materials.append(mt)
    me.polygons.foreach_set('material_index',[idx[i] for i in ids]); me.update()
sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices()
for d in pr.devices: d.use=(d.type=='METAL')
sc.cycles.device='GPU'; sc.cycles.samples=SPP; sc.cycles.max_bounces=8; sc.cycles.diffuse_bounces=6; sc.cycles.sample_clamp_indirect=6; sc.cycles.use_denoising=True
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']
sl=bpy.data.lights.new('sun','SUN'); so=bpy.data.objects.new('sun',sl); sc.collection.objects.link(so); so.rotation_euler=(math.radians(38),math.radians(-24),0); sl.angle=math.radians(7)
G.hide_render=True; sc.render.bake.margin=6; sc.render.bake.margin_type='EXTEND'
import numpy as np
def bake(mode):
    t=time.time(); setmat(M,mode); setmat(N,mode)
    if mode=='day': bg.inputs[0].default_value=(.86,.92,1,1); bg.inputs[1].default_value=.62; sl.energy=1.9; sl.color=(1,.97,.93); so.hide_render=False
    else: bg.inputs[0].default_value=(.35,.5,.9,1); bg.inputs[1].default_value=.05; so.hide_render=True
    bpy.ops.object.select_all(action='DESELECT'); M.select_set(True); bpy.context.view_layer.objects.active=M
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},use_clear=True)
    a=np.empty(RES*RES*4,np.float32); img.pixels.foreach_get(a); np.save(f'{OUT}/{mode}.npy',a.reshape(RES,RES,4)[::-1,:,:3].astype(np.float16)); print('BAKE',mode,round(time.time()-t,1),'s')
if SPP: bake('day'); bake('night')
bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/thaksin.blend')
# ---------- ส่งออก ----------
def dump(o,lm):
    me=o.data; me.calc_loop_triangles(); ids=[a.value for a in me.attributes['mid'].data]; cn=me.corner_normals; uv=me.uv_layers.active.data if lm else None; V={}; I=[]; rows=[]
    for t in me.loop_triangles:
        for l in t.loops:
            p=me.vertices[me.loops[l].vertex_index].co; n=cn[l].vector; u=uv[l].uv if lm else (0,0)
            k=(round(p.x,4),round(p.z,4),round(-p.y,4),round(n.x,2),round(n.z,2),round(-n.y,2),round(u[0],5),round(1-u[1],5) if lm else 0,ids[t.polygon_index])
            if k not in V: V[k]=len(rows); rows.append(k)
            I.append(V[k])
    return rows,I
r1,i1=dump(M,True); r2,i2=dump(N,False); r3,i3=dump(G,False)
json.dump(dict(a=[r1,i1],b=[r2,i2],c=[r3,i3],hole=HOLE,mem=MEM),open(f'{OUT}/mesh.json','w')); print('VERTS',len(r1),len(r2),len(r3),'TRIS',len(i1)//3,len(i2)//3,len(i3)//3)
