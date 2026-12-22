import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib
a=sys.argv[sys.argv.index('--')+1:]; px,sam=int(a[0]),int(a[1]); chon=a[2].split(',') if len(a)>2 else None
rad=math.radians
F='/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf'
def nen():
    bpy.ops.mesh.primitive_plane_add(size=8); o=bpy.context.object; o.is_shadow_catcher=True
giay=lambda: mat('giay','#fbf5e6',.8)
muc=lambda: mat('chu','#2a211b',.6)
def chu3d(t,x,y,z,s,m,r=0,phong=F):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.size=s; c.extrude=.012; c.align_x='CENTER'; c.align_y='CENTER'; c.font=bpy.data.fonts.load(phong)
    o=bpy.data.objects.new('t',c); o.location=(x,y,z); o.rotation_euler=(math.pi/2,0,r); bpy.context.collection.objects.link(o); o.data.materials.append(m)
def the():
    ms=['#e8501c','#0e6b45','#f2b61e','#fbf5e6','#2c6a68']
    for i in range(12): c=ms[(i*2)%5] if i%2 else '#fbf5e6'; hop(R.uniform(-.02,.02),-.45+R.uniform(-.02,.02),.034*i,1.05,.7,.031,mat('t'+c,c,.7),.006,(0,0,R.uniform(-.07,.07)))
    r=(rad(-12),0,.04); hop(.02,-.16,.42,.86,.03,.80,giay(),.02,r); y=-.20
    cau(.02,y-.03,.94,.17,mat('tao','#d2371f',.35),(1,.3,.95)); hop(.02,y-.03,1.08,.02,.02,.10,mat('cg','#5b3a1c',.7),.004); o=cau(.10,y-.03,1.13,.06,mat('lat','#4c8a3c',.6),(1.4,.3,.5)); hop(.02,y-.075,.55,.40,.02,.05,muc(),.004,r)
def dai():
    g=mat('gd','#9c5a2c',.4,0,.2,12,.28,ax='x'); hop(0,-.24,.08,1.5,.5,.86,g,.09); hop(0,-.262,.16,1.34,.03,.70,mat('md','#f1e4c8',.6),.05)
    hop(-.30,-.285,.23,.62,.03,.56,mat('vai','#b98f5c',.9,0,.9,120,.2),.02); [hop(-.30,-.31,.27+i*.08,.58,.02,.016,g,.004) for i in range(7)]
    tru(.36,-.29,.60,.2,.03,mat('mat','#23302b',.3),'y',64); tru(.36,-.31,.60,.17,.02,mat('matd','#fff0c4',.4),'y',64); tru(.36,-.325,.60,.02,.02,mat('kim','#c02a14',.4),'y'); hop(.40,-.33,.60,.014,.01,.14,mat('kim','#c02a14',.4),.002,(0,.5,0))
    for x in(.24,.48): tru(x,-.31,.29,.06,.08,mat('num','#c99a45',.3,.9),'y',32,.01)
    k=mat('ang','#d8dadd',.2,1); tru(.40,-.02,1.16,.013,.56,k,rot=(0,rad(24),0)); cau(.515,-.02,1.415,.03,k); [tru(x,-.05,.04,.05,.08,mat('chan','#2a211b',.6)) for x in(-.6,.6)]
def so():
    b=mat('biaso','#24504e',.55,0,.4,60,.1); d=mat('bia2','#b9502a',.55,0,.4,60,.1); hop(-.05,-.52,0,1.02,.70,.045,b,.02,(0,0,.10)); hop(-.04,-.51,.045,.97,.64,.12,giay(),.01,(0,0,.10)); hop(-.05,-.52,.165,1.02,.70,.04,b,.02,(0,0,.10))
    r=(rad(-12),0,-.03); hop(0,-.10,.20,.84,.10,1.05,d,.02,r); hop(0,-.105,.74,.50,.10,.28,mat('nhanso','#f6ecd4',.7),.008,r); [hop(0,-.115,.82+q*.075,.36-.1*(q==0),.10,.02,muc(),.002,r) for q in(0,1)]; hop(.33,-.11,.20,.035,.115,1.06,mat('chun','#17110f',.6),.004,r)
    # bút chì nằm ngang trên cuốn dưới
    y=-.80; L=.72; c=mat('chi','#e8b21a',.4); tru(-.02,y,.245,.036,L,c,'x',6,.002); tru(-.44,y,.245,.036,.12,mat('gochi','#e6c9a0',.7),rot=(0,-math.pi/2,0),seg=12,r2=.006,b=0); tru(.375,y,.245,.038,.07,mat('kimchi','#c9ccd0',.3,.9),'x',16); tru(.44,y,.245,.035,.07,mat('tay','#e58a8a',.7),'x',16)
def dien():
    d=mat('dt','#c3261c',.22); hop(0,-.62,.03,1.10,.86,.26,d,.11); tru(0,-.30,.36,.40,.42,d,seg=64,r2=.26,b=.05)
    n=(rad(38),0,0); C=Vector((0,-.60,.42)); f=Vector((0,-math.sin(n[0]),math.cos(n[0]))); u=Vector((0,math.cos(n[0]),math.sin(n[0])))
    P=lambda x,v,h: C+Vector((x,0,0))+u*v+f*h
    tru(*P(0,0,-.06),.36,.16,d,rot=n,seg=64,b=.03); tru(*P(0,0,.03),.29,.04,mat('dia','#f4ead6',.35),rot=n,seg=64); tru(*P(0,0,.06),.12,.04,d,rot=n,seg=48)
    for i in range(10): t=i*.55+.6; tru(*P(.205*math.cos(t),.205*math.sin(t),.05),.042,.02,mat('lo','#2a1512',.5),rot=n,seg=24,b=0)
    for x in(-.24,.24): hop(x,-.30,.52,.10,.18,.20,d,.03)
    day_cong([(-.52,-.2,.68),(-.36,-.2,.82),(0,-.2,.86),(.36,-.2,.82),(.52,-.2,.68)],.066,d)
    for x in(-.54,.54): cau(x,-.2,.64,.135,d,(.95,.95,.8))
def choi():
    m=mat('mc','#e9b81f',.35); r=(rad(-10),0,0); y=lambda z:-.24+math.tan(rad(10))*(z-.05)*1.0
    hop(-.12,-.24,.05,.86,.22,1.24,m,.09,r); dd=lambda x,z,w,h,c,s=.04,b=.01,k=0: hop(-.12+x,-.24-.022-k+math.tan(rad(10))*(z+h/2-.67),z,w,s,h,c,b,r)
    dd(0,.62,.66,.52,mat('vienmc','#2a2f36',.4),.05,.02); dd(0,.68,.54,.40,mat('manmc','#a9c86a',.25),.05,.006,.012)
    k=mat('kmc','#2c5a22',.4); [dd(-.19+i*.055,.72+z*.055,.05,.05,k,.05,.002,.022) for i,z in((1,0),(2,0),(3,0),(2,1),(5,0),(5,1),(6,1),(7,1),(6,2),(1,5))]
    q=mat('dmc','#23262b',.4); dd(-.2,.36,.24,.08,q,.06,.012,.02); dd(-.2,.28,.08,.24,q,.06,.012,.02); 
    for x,z in((.12,.30),(.27,.38)): dd(x,z,.13,.13,mat('nd','#c3261c',.35),.06,.05,.02)
    for x,yy,g,c in((.56,-.72,.45,'#fbf5e6'),(.70,-.36,.95,'#c3261c')):
        hop(x,yy,0,.27,.27,.27,mat('xx'+c,c,.35),.04,(0,0,g)); c_,s_=math.cos(g),math.sin(g)
        for dx,dz in((0,.135),(-.07,.20),(.07,.07)): qx,qy=dx,-.135; cau(x+qx*c_-qy*s_,yy+.135+qx*s_+qy*c_,dz,.025,mat('cham'+c,'#17110f' if c=='#fbf5e6' else '#fbf5e6',.4))
        for dx,dz in((0,.135),): qx,qy=-.135,0; cau(x+qx*c_-qy*s_,yy+.135+qx*s_+qy*c_,.135,.03,mat('cham'+c,'#fbf5e6',.4))
def thi():
    r=(rad(-12),0,0); k=lambda z: math.tan(rad(12))*(z-.70); X=-.16
    e=lambda x,z,w,h,c,y=0,s=.02,b=.003: hop(X+x,-.06-y+k(z+h/2),z,w,s,h,c,b,r)
    e(0,.05,.98,1.30,mat('bang','#8a5a32',.5,0,.2,14,.2,ax='z'),0,.05,.03); e(0,.11,.84,1.12,giay(),.014); e(0,1.24,.34,.13,mat('kep','#c9ccd0',.25,.95),.03,.07,.02)
    for i in range(6): e(.08,.27+i*.145,.50-.12*(i%2),.026,muc(),.026); e(-.30,.25+i*.145,.07,.07,mat('ot','#c3261c',.5) if i in(1,3,4) else mat('ot2','#d9ccb4',.7),.026,.02,.006)
    k2=mat('dh','#d9a441',.25,.9); tru(.50,-.55,.34,.31,.10,k2,'y',64,.02); tru(.50,-.605,.34,.26,.02,mat('mdh','#fffaf0',.4),'y',64); hop(.50,-.63,.34,.018,.012,.19,muc(),.002); hop(.57,-.63,.33,.14,.012,.018,mat('kd','#c3261c',.4),.002); tru(.50,-.55,.70,.05,.11,k2,b=.01); [hop(.50+.22*math.sin(i*math.pi/6),-.62,.325+.22*math.cos(i*math.pi/6),.015,.012,.032,muc(),0) for i in range(12)]
def but():
    r=(rad(-14),0,.0); X=-.18; k=lambda z: math.tan(rad(14))*(z-.55)
    hop(X,-.10,.04,.96,.03,1.04,mat('khungb','#7c2a20',.5,0,.2,14,.15),.02,r); hop(X,-.125,.10,.84,.03,.90,giay(),.004,r)
    do_=mat('ome','#d98a7a',.7); [hop(X+x,-.140+k(z+h/2)*0-(0),z,w,.03,h,do_,0,r) for x,z,w,h in((0,.10,.008,.90),(0,.55,.84,.008))]
    m=mat('muc','#17110f',.4); Y=lambda z:-.150+k(z)*1.0
    for p in(((-.27,.72),(0,.75),(.27,.72)),((0,.92),(0,.6),(-.02,.22)),((-.03,.70),(-.14,.44),(-.32,.28)),((.03,.70),(.14,.44),(.34,.28))): day_cong([(X+x,Y(z),z) for x,z in p],.036,m)
    tru(.52,-.36,.24,.17,.48,mat('ong','#2b5c8a',.25),seg=48,b=.02,r2=.18); [xuyen(.52,-.36,z,.178,.012,mat('ongt','#f0f3ee',.3)) for z in(.10,.40)]
    for g,c in((-.20,'#b98a45'),(.02,'#7c2a20'),(.22,'#c99d5a')): bx=.52+g*.3; tru(bx+math.sin(g)*.45,-.36,.80,.026,.75,mat('can'+c,c,.4),rot=(0,g,0)); q=bx+math.sin(g)*.45+math.sin(g)*.46; tru(q,-.36,.80+.46*math.cos(g),.048,.2,mat('long','#3a2a1e',.9),rot=(0,g,0),r2=.006,b=0)
    hop(-.02,-.86,0,.5,.30,.08,mat('nghien','#2b2f33',.35,0,.3,30,.2),.03); tru(.06,-.71,.082,.09,.01,mat('mucn','#0c0a09',.06),seg=48,b=0)
def cap():
    d=mat('da','#7a4526',.5,0,.4,40,.18); hop(0,-.26,.04,1.40,.46,.88,d,.07); hop(0,-.285,.50,1.42,.5,.44,mat('da2','#8f5430',.48,0,.4,40,.15),.06); kl=mat('kl','#d3b06a',.25,.95)
    for x in(-.40,.40): hop(x,-.31,.18,.12,.05,.76,mat('da3','#5b3018',.5),.01); hop(x,-.33,.42,.17,.04,.13,kl,.01)
    day_cong([(-.24,-.03,.92),(-.2,-.03,1.08),(0,-.03,1.12),(.2,-.03,1.08),(.24,-.03,.92)],.035,d); hop(0,-.32,.47,.2,.04,.13,kl,.02)
    hop(.40,.02,.80,.5,.02,.36,giay(),.004,(0,.12,0)); hop(.46,-.0,.80,.3,.02,.30,mat('gx','#f2c94c',.7),.004,(0,.2,0))
def abc():
    mm=['#d8431a','#0e6b45','#b3230a']; k=mat('kg','#ecd6ab',.6,0,.2,12,.12,ax='x')
    for (x,y,z,r,i,t) in((-.36,-.50,0,.10,0,'A'),(.22,-.50,0,-.12,1,'b'),(-.08,-.44,.49,.04,2,'c')):
        hop(x,y,z,.48,.48,.48,k,.035,(0,0,r)); chu3d(t,x+math.sin(r)*.245,y+.24-math.cos(r)*.245,z+.24,.42,mat('mk%d'%i,mm[i],.5),r)
def cau_():
    ds=['#ecd6ab','#dcb77d','#c99d5a']
    for i in range(6):
        for j,(x,w) in enumerate((((-.42,.5),(.12,.52),(.56,.3)),((-.46,.4),(.0,.46),(.5,.46)))[i%2]): hop(x+R.uniform(-.012,.012),-.34,.165*i,w-.02,.32,.155,mat('th%d'%((i+j)%3),ds[(i+j)%3],.6,0,.2,12,.18,ax='x'),.02); hop(x,-.354,.165*i+.062,(w-.02)*.5,.02,.028,muc(),.002)
    hop(.1,-.40,1.0,.52,.30,.155,mat('thdo','#d8431a',.5),.02,(0,0,.22))
def coc():
    for x,y,c,c2 in((-.38,-.60,'#f4ead6','#c43a17'),(.36,-.30,'#2c6a68','#f4ead6')):
        m=mat('coc'+c,c,.25); tru(x,y,.03,.36,.05,m,seg=64,r2=.38,b=.01); tru(x,y,.32,.20,.52,m,seg=64,r2=.28,b=.01); tru(x,y,.583,.255,.01,mat('caphe','#3a1d0e',.15),seg=48,b=0); s=1 if x>0 else -1; xuyen(x+s*.28,y,.34,.12,.03,m,'y'); xuyen(x,y,.46,.262,.014,mat('cocv'+c2,c2,.3))
def thu():
    r=(rad(-12),0,.0); k=lambda z: math.tan(rad(12))*(z-.45)
    hop(-.02,.06,.36,.90,.02,.92,giay(),.004,(rad(-12),0,-.05)); ch=mat('xh','#0e6b45',.5)
    for i,h in enumerate((.12,.20,.16,.26,.32)): hop(-.30+i*.15,.035+math.tan(rad(12))*.17+h*.1,.88,.10,.03,h,ch if i<4 else mat('ot','#d8431a',.5),.004,(rad(-12),0,-.05))
    hop(0,-.14,.03,1.16,.04,.78,mat('bi','#e3c795',.75),.012,r); g=mat('nep','#b9995f',.8); day_cong([(-.55,-.15+k(.78),.78),(0,-.155+k(.40),.40),(.55,-.15+k(.78),.78)],.008,g); tru(0,-.165+k(.42),.42,.10,.04,mat('sap','#b3230a',.35),rot=(rad(78),0,0),seg=40,b=.012)
def sach():
    ms=['#c43a17','#0e6b45','#f2b61e','#2c6a68','#7c2a20']; v=mat('vangs','#ecd6ab',.5)
    for i,(w,h) in enumerate(((.18,1.08),(.14,.94),(.21,1.16),(.16,1.0))): x=-.54+[0,.175,.365,.565][i]; hop(x,-.40,0,w,.62,h,mat('s%d'%i,ms[i],.55,0,.3,40,.1),.015); hop(x,-.406,h*.72,w*.99,.02,.05,v,.002); hop(x,-.406,h*.16,w*.99,.02,.03,v,.002)
    hop(.32,-.40,.01,.17,.62,1.0,mat('s4',ms[4],.55,0,.3,40,.1),.015,(0,rad(15),0))
DS={'the':the,'dai':dai,'so':so,'dien':dien,'choi':choi,'thi':thi,'but':but,'cap':cap,'abc':abc,'cau':cau_,'coc':coc,'thu':thu,'sach':sach}
for t,f in DS.items():
    if chon and t not in chon: continue
    xoa(); lib._m.clear(); lib.DEN.clear(); R.seed(3); nen(); f(); may_anh(1.85,1.95,16,px,.66); nang('ngay')
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.9
    xuat(f'{os.path.dirname(os.path.abspath(__file__))}/do-{t}.png',sam)
