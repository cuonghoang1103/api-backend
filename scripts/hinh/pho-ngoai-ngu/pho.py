import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *; import lib
a=sys.argv[sys.argv.index('--')+1:]; tiem,luot,px,sam=a[0],a[1],int(a[2]),int(a[3])
TRONG=len(a)>4   # nhà ga, tham số thứ năm: bỏ cánh chắn ở cổng soát vé, ra tệp <tiệm>-<lượt>-trong.png
MO=luot=='mo'   # lượt "mo": cửa đã mở (không cánh cửa, không cánh chắn, không rèm), đèn trong tiệm sáng ⇒ phần nhìn thấy qua khung cửa
xoa(); via_he()
den_sat=mat('sat','#1b1a19',.45,.6); 
def khung_cua(x,z,w,h,m,day=.09,y=-.02,sau=.12):
    hop(x-w/2+day/2,y,z,day,sau,h,m); hop(x+w/2-day/2,y,z,day,sau,h,m); hop(x,y-.004,z,w+.004,sau,day,m); hop(x,y-.004,z+h-day,w+.004,sau,day,m)
def o_kinh(x,z,w,h,y=.05): hop(x,y,z,w,.015,h,kinh(),0)
def tuong_lo(x0,x1,z0,z1,lo,m,y=0,d=.25):
    """tường có các ô trống lo=[(x0,x1,z0,z1)] (không chồng nhau theo x)"""
    lo=sorted(lo); c=x0
    for (a,b,u,v) in lo:
        if a>c: hop((c+a)/2,y,z0,a-c,d,z1-z0,m,0)
        if u>z0: hop((a+b)/2,y,z0,b-a,d,u-z0,m,0)
        if v<z1: hop((a+b)/2,y,v,b-a,d,z1-v,m,0)
        c=b
    if c<x1: hop((c+x1)/2,y,z0,x1-c,d,z1-z0,m,0)
def den_co_ngong(x,z,m,k=7):
    day_cong([(x,-.0,z),(x,-.28,z+.16),(x,-.5,z+.02)],.018,m); tru(x,-.5,z-.06,.13,.12,m,'z',r2=.04,b=0); cau(x,-.5,z-.12,.05,phat('bong','#ffd9a0',14)); den(x,-.52,z-.2,k)
def chau(x,y,m,la,s=1):
    tru(x,y,.17*s,.15*s,.34*s,m,r2=.19*s,b=.01)
    for i in range(46):
        t=R.random()*6.28; r=.24*s*R.random()**.5; cau(x+r*math.cos(t),y+r*math.sin(t)*.7,.42*s+R.random()*.42*s,(.05+.05*R.random())*s,la,(1,.8,.65))

if tiem=='anh':
    tuong=mat('tuong','#e9cfa2',.9,0,.5,26,.12); son=mat('son','#c23f16',.42,0,.12,40,.10,ax='z'); sond=mat('sond','#8e2a0c',.45,0,.12,40,.1); kem=mat('kem','#f4e8d4',.6); go=mat('go','#7a4a26',.55,0,.3,14,.3,ax='x'); den_=mat('den','#17110f',.3); vang=mat('vang','#f2b61e',.45)
    # tầng trên
    cs=[(-1.55,-.62,3.62,4.86),(.62,1.55,3.62,4.86)]
    tuong_lo(-2,2,3.05,5.25,cs,tuong)
    hop(0,-.10,5.25,4,.42,.14,kem,.02); hop(0,-.05,5.12,4,.32,.13,kem,.02); hop(0,-.16,5.39,4,.5,.08,sond,.01)
    for s in (-1,1):
        x=s*1.085; khung_cua(x,3.62,.93,1.24,kem,.07,.02); hop(x,.05,4.2,.8,.06,.05,kem); hop(x,.05,3.7,.045,.05,1.1,kem); o_kinh(x,3.68,.8,1.12,.09)
        hop(x,-.12,3.54,1.1,.26,.08,kem,.015); hop(x,.6,3.5,1.1,.05,1.5,mat('t_trong','#8d6a44',.9)); 
        for q in (-1,1):
            for i in range(5): tru(x+q*(.40-i*.045),.2+.012*(i%2),4.24,.03,1.14,vang if s<0 else mat('rem','#d8492a',.8),b=0)
        den(x,.4,4.3,16)
        hop(x,-.30,3.60,.9,.2,.13,go,.01)
        for i in range(26): cau(x-.42+.84*R.random(),-.3+.14*R.random(),3.76+.12*R.random(),.035+.03*R.random(),mat('la1','#4f7a3a',.8) if i%4 else vang,(1,1,.8))
    # biển đĩa than khổng lồ
    tru(0,-.16,4.28,.62,.07,den_,'y',96,.012); 
    for i,r in enumerate([.57,.52,.47,.42,.37,.32]): xuyen(0,-.196,4.28,r,.005,mat('ranh','#4a413b',.25,.3),'y',96)
    tru(0,-.20,4.28,.235,.02,vang,'y',64,.003); xuyen(0,-.212,4.28,.17,.008,son,'y'); tru(0,-.215,4.28,.035,.03,kem,'y',24,.003); tru(0,-.05,4.28,.05,.2,den_sat,'y')
    # mặt tiền gỗ sơn cam
    hop(0,-.12,2.42,3.96,.26,.62,son,.02); hop(0,-.17,3.02,4,.38,.10,sond,.02); hop(0,-.15,2.36,3.98,.32,.07,sond,.015)
    hop(0,-.145,2.50,3.5,.04,.46,mat('nenbien','#201713',.5),.006)
    for x in (-1.9,.52,1.9): hop(x,-.12,0,.2,.3,2.42,son,.015); hop(x,-.15,0,.24,.34,.22,sond,.015); hop(x,-.155,.4,.09,.05,1.8,sond,.01)
    hop(-.69,-.08,0,2.26,.24,.62,son,.012)
    for x in (-1.42,-.69,.04): hop(x,-.10,.12,.6,.05,.4,sond,.012); hop(x,-.115,.18,.48,.05,.28,son,.01)
    hop(-.69,-.14,.62,2.3,.3,.07,sond,.012)
    khung_cua(-.69,.68,2.26,1.72,kem,.06,-.02); hop(-.69,-.0,2.0,2.2,.06,.05,kem); [hop(x,0,2.03,.04,.05,.34,kem) for x in (-1.25,-.69,-.13)]; o_kinh(-.69,.72,2.16,1.62,.06)
    # trong cửa kính: bục + máy hát + kệ bìa đĩa
    hop(-.69,.12,.62,2.26,1.1,.06,go); tnen=mat('trong','#6d4a2e',.9,0,.2,20,.15); hop(-.1,1.7,0,3.8,.05,2.5,tnen,0); hop(0,.3,-.02,3.8,1.5,.04,go,0); hop(0,.3,2.42,3.8,1.45,.05,tnen,0); [hop(q*1.88,.3,0,.05,1.45,2.42,tnen,0) for q in(-1,1)]
    ms=['#e8501c','#f2b61e','#17110f','#efa5b4','#9e2213','#f2e6d2','#2c6a68','#d8492a']; bia=[mat('bia%d'%i,c,.6) for i,c in enumerate(ms)]
    for h,z in enumerate((1.36,1.80)):
        hop(-.69,1.18,z-.03,2.2,.3,.03,go)
        for i in range(6):
            x=-1.62+i*.373; b=bia[(i*3+h*2)%8]; k=bia[(i*3+h*2+1+(i%2))%8]; o=hop(x,1.18,z,.335,.012,.335,b,.002,(math.radians(-9),0,0))
            t=i%3; yy=1.155
            if t==0: tru(x,yy,z+.17,.105,.012,k,'y',40,0)
            elif t==1: [hop(x,yy,z+.05+j*.09,.335,.008,.045,k,0) for j in range(3)]
            else: tru(x+.05,yy,z+.12,.14,.012,k,'y',3,0)
    hop(-1.02,.30,.68,.86,.62,.20,son,.03); tru(-1.12,.60,.90,.27,.03,den_,'z',64,.004); tru(-1.12,.6,.92,.09,.012,vang,'z'); tru(-.72,.72,.94,.05,.12,kem,'z'); o=hop(-.80,.44,1.0,.03,.42,.025,kem,.004,(0,0,.45))
    o=tru(-.18,.52,.98,.30,.02,den_,'y',64,.004,rot=(math.radians(80),0,0)); tru(-.18,.505,.982,.11,.02,bia[0],'y',40,.002,rot=(math.radians(80),0,0)); tru(-.18,.53,.7,.2,.03,go,'z')
    # loa
    hop(.22,.5,.68,.26,.3,.52,go,.015); tru(.22,.49,.84,.09,.03,den_,'y'); tru(.22,.49,1.05,.05,.03,den_,'y')
    # cửa ra vào
    khung_cua(1.21,.0,1.18,2.36,sond,.07,-.04)
    if not MO: hop(1.21,.05,.06,1.02,.07,.62,son,.012); hop(1.21,.03,.16,.8,.05,.42,sond,.01); khung_cua(1.21,.68,1.02,1.62,son,.085,.05,.07); o_kinh(1.21,.74,.88,1.5,.08); hop(.80,-.03,1.0,.03,.05,.34,mat('dong','#c99a45',.3,.9),.008)
    else: # nhìn qua cửa mở: kệ đĩa sát tường trong, thảm, đèn treo
        for h,z in enumerate((.92,1.36,1.80)):
            hop(1.21,1.42,z-.03,1.3,.26,.03,go)
            for i in range(3):
                x=.83+i*.373; hop(x,1.40,z,.335,.012,.335,bia[(i*3+h)%8],.002,(math.radians(-9),0,0)); tru(x,1.375,z+.17,.09,.012,bia[(i+h*3+2)%8],'y',40,0)
        hop(1.21,1.42,0,1.3,.26,.80,go,.01); hop(1.21,.30,.022,1.02,1.1,.012,mat('sanan','#a9693a',.55,0,.3,14,.3,ax='x'),0); hop(1.21,.45,.036,.78,.8,.012,mat('tham','#9e2213',.95,0,.5,60,.2),.004)
        tru(1.21,.8,2.12,.012,.3,den_); tru(1.21,.8,1.98,.13,.1,vang,r2=.05); den(1.21,.7,1.85,12); den(1.21,.5,.75,16)
    hop(1.21,-.32,-.0,1.3,.34,.09,mat('da','#a79f93',.85,0,.3,30,.15),.012)
    for x in (-1.2,-.1,1.2): den_co_ngong(x,3.12,den_sat,9)
    # thùng đĩa ngoài vỉa hè + chậu cây
    hop(-1.32,-.78,.0,.86,.44,.06,go); [hop(-1.32,-.78+q*.4,.06,.86,.03,.32,go,.006) for q in(0,1)]; [hop(-1.32+q*.42,-.78,.06,.03,.44,.32,go,.006) for q in(-1,1)]
    for i in range(13): hop(-1.32+(.02 if i%2 else -.02),-.74+i*.028,.1,.72,.012,.42+.03*(i%3),bia[(i*5)%8],.002,(math.radians(-8),0,0))
    chau(.55,-.45,mat('chau','#3b3029',.7),mat('la2','#3f6b3a',.75),1.0)
    den(-.7,.75,2.1,42); den(1.2,.9,2.0,34); den(-1.4,.7,2.1,14)

if tiem=='nhat':
    trang=mat('tr','#eef1ea',.7,0,.25,22,.06); xanh=mat('xanh','#0e6b45',.45,0,.1,30,.05); xanhn=mat('xanhn','#a5d046',.5); ngoi=mat('ngoi','#3a4744',.5,0,.3,40,.2); go=mat('gon','#a9764a',.6,0,.3,14,.25,ax='x'); goc=mat('goc','#6b4a30',.6,0,.3,14,.25,ax='z'); xam=mat('xam','#8d978f',.5,.2); vang=mat('vg','#f5c518',.55); kem=mat('kemn','#dfe4da',.6); toi_=mat('toi','#26332d',.5)
    # mái ngói đầu hồi + đồng hồ
    tuong_lo(-2,2,2.95,3.75,[],trang,.0); 
    mai(-1.98,1.98,-.72,.5,3.66,4.42,ngoi,30,.0,.068); hop(0,-.70,3.58,3.96,.1,.09,goc); hop(0,.44,4.40,3.9,.2,.15,ngoi,.03)
    for i in range(16): hop(-1.86+i*.248,-.66,3.52,.06,.7,.07,goc,.006)
    # chòi đồng hồ
    hop(0,-.52,3.72,1.22,.6,.92,trang,.012); [hop(q*.59,-.55,3.72,.1,.1,.95,goc) for q in(-1,1)]; hop(0,-.55,3.74,1.2,.06,.08,goc); hop(0,-.55,4.58,1.28,.1,.08,goc)
    mai(-.86,.86,-.86,.0,4.58,4.80,ngoi,13,.08,.062); hop(0,-.06,4.80,1.72,.14,.11,ngoi,.03)
    tru(0,-.56,4.16,.36,.08,toi_,'y',64,.012); tru(0,-.605,4.16,.32,.02,phat('matdh','#fdf6df',1.1),'y',64,.002)
    for i in range(12):
        t=i*math.pi/6; hop(.265*math.sin(t),-.625,4.16+.265*math.cos(t)-.02,.022,.01,.04 if i%3 else .06,toi_,0)
    # bảng hiệu
    hop(0,-.34,2.98,3.7,.14,.66,mat('bien','#fafcf8',.45),.02); hop(0,-.352,2.98,3.7,.03,.15,xanh,.002); hop(0,-.356,2.98,.34,.04,.15,xanhn,.002); [hop(x,-.3,3.6,.05,.05,.5,goc) for x in(-1.4,1.4) if 0]
    # cột gỗ và sân ga nhìn xuyên vào trong
    for x in (-1.9,.72,1.9): hop(x,-.12,0,.18,.22,2.95,goc,.015); hop(x,-.15,0,.26,.3,.16,mat('dach','#9a9b92',.85,0,.3,30,.15),.015)
    hop(0,-.14,2.70,4,.26,.24,goc,.02)
    for x in(-1.72,.54): day_cong([(x,-.02,2.2),(x+(.12 if x<0 else -.12),-.02,2.58),(x+(.42 if x<0 else -.42),-.02,2.7)],.045,goc)
    hop(0,.1,-.02,4,1.7,.06,mat('san','#b8bcb0',.8,0,.3,24,.12),0)
    for i in range(24): 
        hop(-1.96+i*.17,1.34,.035,.15,.3,.02,vang,.004)
    # tàu đỗ trong ga (y≈2.1)
    hop(-.4,2.05,.12,6,1.2,1.95,mat('votau','#f4f6f1',.28,.1),.09); hop(-.4,2.03,.75,6,.05,.20,xanh,.0); hop(-.4,2.03,.69,6,.05,.05,xanhn,0); hop(-.4,2.4,-.2,6,.8,.4,toi_,0)
    ks=phat('cuaso','#ffe7b0',1.6)
    for x in(-1.62,-.98,.32,.98): hop(x,2.02,1.13,.52,.04,.52,ks,.03)
    for x in(-.52,-.14): hop(x,2.02,.2,.35,.04,1.68,kem,.02); hop(x,2.0,1.08,.23,.04,.58,ks,.03)
    hop(0,3.4,0,5,.05,3,mat('tuongsau','#c3cdc0',.9),0); hop(0,.1,2.92,4,2.6,.05,mat('tranga','#cfd6c9',.9),0)
    # hai máy soát vé
    for x in(-1.35,-.62,.10):
        hop(x,-.06,.04,.17,.75,.80,mat('may','#dfe5de',.35,.3),.03); hop(x,-.075,.60,.12,.02,.09,phat('hientk','#58d68a',3),.004); hop(x,.05,.835,.12,.3,.012,xanh,.002)
    for x in(() if MO or TRONG else (-1.14,-.44)): hop(x,.32,.40,.22,.02,.26,vang,.01); hop(x+.0,.32,.40,.02,.03,.26,toi_,0)
    # máy bán nước tự động
    hop(1.32,-.18,.0,.92,.62,1.86,mat('mbn','#c9302a',.3,.1),.035); hop(1.32,-.195,.78,.78,.03,.92,mat('trongmbn','#e9f2ee',.4),.01)
    dem=phat('denmbn','#f3fbff',2.6); hop(1.32,-.20,1.60,.78,.03,.1,dem,.004)
    cl=['#1a8f5a','#e8501c','#f5c518','#2f7fb0','#f2f2ee','#7a4a26']
    for h in range(3):
        for i in range(6): tru(1.02+i*.12,-.225,.92+h*.26,.036,.15,mat('lon%d'%((i*2+h)%6),cl[(i*2+h)%6],.3,.2),'z',20,.006); 
        hop(1.32,-.24,.81+h*.26,.76,.06,.02,kem,.002)
    hop(1.32,-.205,.14,.56,.03,.2,toi_,.01); hop(1.62,-.21,.44,.12,.03,.2,mat('khenh','#d8dcd6',.3,.6),.005)
    den(1.32,-.45,1.35,3.2,'#eaf6ff',.3)
    # noren xanh treo trên lối vào
    for i in range(4): hop(-1.50+i*.49,-.06,2.12,.465,.02,.52,xanh,.006,(math.radians(3),0,0))
    tru(-.6,-.05,2.66,.02,2.3,goc,'x',b=0)
    # ghế chờ + đèn lồng giấy
    for x in(-1.0,.0,): pass
    for x,z in((.72,2.35),(-1.74,2.35)): cau(x,-.34,z,.15,phat('long','#fff0cf',2.2),(1,1,1.25)); tru(x,-.34,z+.19,.05,.03,goc); tru(x,-.34,z-.19,.05,.03,goc); den(x,-.4,z,3)
    chau(-1.72,-.62,mat('chaun','#2f4a5a',.4),mat('tung','#2f5a3c',.8),.9)
    den(-.9,.6,2.6,34,'#fff0d2'); den(.6,1.2,2.6,26,'#fff0d2'); den(0,1.7,2.7,18,'#fff0d2')

if tiem=='trung':
    do=mat('do','#8c1f19',.45,0,.2,14,.18,ax='z'); dod=mat('dod','#5e130f',.5,0,.2,14,.18,ax='x'); goT=mat('goT','#7c4522',.45,0,.3,10,.3,ax='x'); goD=mat('goD','#4a2412',.5,0,.3,12,.25,ax='x'); ngoi=mat('ngoiT','#3f4a48',.55,0,.4,40,.22); vangk=mat('vangk','#d9a441',.28,.9); den_=mat('sonmai','#150d0b',.2); giay=mat('giay','#f1dfb8',.8); tuong=mat('tuongT','#d9c6a4',.92,0,.5,24,.14); dong=mat('dongT','#c08a35',.3,.95)
    # tầng trên: lan can + cửa chấn song
    tuong_lo(-2,2,2.9,4.3,[(-1.3,1.3,3.16,4.02)],tuong); hop(0,.5,3.0,3,.05,1.2,mat('gt','#a86a35',.9),0)
    for i in range(27): hop(-1.26+i*.097,.02,3.16,.022,.03,.86,do,.003)
    for z in(3.4,3.6,3.8): hop(0,.02,z,2.6,.03,.022,do,.003)
    khung_cua(0,3.12,2.68,.96,do,.07,-.02); [hop(x,-.03,3.12,.07,.12,.94,do) for x in(-.44,.44)]; den(0,.3,3.6,26)
    mai(-1.96,1.96,-.86,.35,4.20,4.66,ngoi,30,.18,.068); 
    day_cong([(-1.92,.3,4.86),(-1.2,.3,4.72),(0,.3,4.68),(1.2,.3,4.72),(1.92,.3,4.86)],.09,ngoi); [cau(q*1.86,.28,4.96,.08,vangk) for q in(-1,1)]
    hop(0,-.72,4.06,3.9,.08,.08,do); 
    for i in range(15): hop(-1.82+i*.26,-.70,4.02,.07,.75,.07,goD,.006)
    # mái hiên thấp
    mai(-1.97,1.97,-.80,.02,2.84,3.14,ngoi,30,.10,.062); hop(0,-.72,2.74,3.9,.07,.07,do)
    # hoành phi: chữ in bằng HTML
    hop(0,-.98,2.20,2.36,.09,.60,vangk,.02); hop(0,-1.0,2.245,2.24,.05,.51,den_,.008)
    # cột đỏ
    for x in(-1.84,1.84): tru(x,-.34,1.36,.115,2.72,do,'z',40,.0); tru(x,-.34,.09,.18,.18,mat('dachT','#a39b8d',.85,0,.3,30,.15),b=.03)
    hop(0,-.36,2.50,3.6,.14,.2,do,.015); 
    for q in(-1,1):
        for i in range(4): hop(q*(1.62-i*.12),-.36,2.36-0*i,.03,.06,.14-.03*i+.02,vangk,.004)
    # tủ trăm chữ trong cùng
    CX,CW,CH=-1.30,.74,1.72   # ô cửa: tâm x, rộng, cao
    hop(.465,1.02,0,2.77,.5,2.45,goD,.01); hop(-1.30,1.02,CH,.78,.5,2.45-CH,goD,.01); hop(-1.77,1.02,0,.18,.5,2.45,goD,.01)
    n,m_=9,6; w=3.36/n; h=1.40/m_
    for i in range(n):
        for j in range(m_):
            x=-1.68+w*(i+.5); z=.98+h*j
            if i<2 and z<CH+.02: continue
            hop(x,.965,z+.012,w-.022,.08,h-.024,goT,.008); hop(x,.952,z+h*.46,w*.42,.02,h*.40,giay,.002); tru(x,.94,z+h*.24,.017,.035,dong,'y',16,.003)
    hop(0,.9,2.40,3.7,.66,.08,goT,.015); hop(0,.3,-.02,3.9,1.4,.05,goD,0); hop(0,.3,2.46,3.9,1.3,.04,goD,0); [hop(q*1.92,-.1,0,.12,1.6,2.72,tuong,0) for q in(-1,1)]
    khung_cua(CX,0,CW+.10,CH+.05,do,.055,.93,.10); hop(CX,.90,CH+.02,CW+.22,.10,.05,vangk,.01)
    if MO: # phòng trong: tường ấm, tủ thuốc nhỏ, đèn lồng
        hop(CX,2.5,0,1.6,.05,2.2,mat('phongtrong','#c98a4e',.9,0,.2,20,.12),0); hop(CX,.98,.034,1.6,1.6,.012,mat('santrong','#a9693a',.55,0,.3,14,.3,ax='x'),0); hop(CX+.52,2.1,0,.5,.3,1.1,goT,.01); [tru(CX+.36+q*.16,2.05,1.2,.06,.18,mat('su','#eef0ea',.18)) for q in range(3)]
        cau(CX-.12,1.9,1.42,.14,phat('longdo','#c8201a',1.15),(1,1,.86)); den(CX,1.5,1.5,20,'#ffbe78'); den(CX,1.4,.6,12,'#ffbe78'); hop(CX-.10,2.42,.95,.34,.03,.5,vangk,.01); hop(CX-.10,2.40,.98,.28,.03,.44,mat('tranh','#f2e6d2',.8),.004); cau(CX-.10,2.39,1.20,.09,do,(1,.2,1))
    else: # rèm vải hai cánh, xếp nếp
        hop(CX,1.04,0,CW+.16,.03,CH+.12,goD,0); rem=mat('rem','#a8241c',.85,0,.25,60,.12); tru(CX,.88,CH-.06,.016,CW+.02,vangk,'x',b=0)
        for i in range(18):
            x=CX-CW/2+.03+i*(CW-.06)/17; tru(x,.90+.012*(i%2),CH/2-.02,.0245,CH-.14,rem,b=.004)
        for q in(-1,1): hop(CX+q*CW/4,.868,.10,CW/2-.05,.008,.05,vangk,.002); hop(CX+q*CW/4,.866,.95,.17,.008,.17,vangk,.002,(0,math.radians(45),0)); hop(CX+q*CW/4,.862,.965,.13,.008,.13,rem,.002,(0,math.radians(45),0))
    # quầy + cân + bình sứ + gói thuốc
    QX=.42; hop(QX,.02,0,2.02,.46,.86,goT,.012); hop(QX,-.05,.84,2.18,.6,.07,goD,.015); [hop(QX+x,.0,.12,.86,.04,.6,goD,.012) for x in(-.49,.49)]; [hop(QX+x,-.012,.18,.72,.04,.48,goT,.01) for x in(-.49,.49)]
    tru(QX-.12,.2,1.18,.018,.56,dong); tru(QX-.12,.2,.93,.10,.03,dong); tru(QX-.12,.2,1.44,.014,.72,dong,'x')
    for q in(-1,1): 
        tru(QX-.12+q*.34,.2,1.14,.13,.025,dong,'z',40,.004); [day_cong([(QX-.12+q*.34+d,.2,1.15),(QX-.12+q*.34,.2,1.43)],.004,dong) for d in(-.11,.11)]
    su=mat('su','#eef0ea',.18); lam=mat('lam','#2b5c8a',.25)
    for x in(-.50,-.24,1.36): tru(x,.18,1.05,.11,.28,su,'z',40,.02); xuyen(x,.18,1.0,.112,.012,lam); xuyen(x,.18,1.12,.112,.008,lam); cau(x,.18,1.2,.085,su,(1,1,.55)); cau(x,.18,1.26,.025,su)
    for i,(x,z) in enumerate(((.90,.91),(1.06,.91),(.98,1.02))): hop(x,.06,z,.17,.14,.1,giay,.012); hop(x,.055,z,.012,.15,.105,do,0)
    # đèn lồng đỏ
    for x in(-1.42,1.42):
        z=2.02; cau(x,-.62,z,.235,phat('longdo','#c8201a',1.15),(1,1,.86)); [xuyen(x,-.62,z+q*.19,.10,.016,vangk) for q in(-1,1)]; tru(x,-.62,z+.32,.008,.3,den_); tru(x,-.62,z-.34,.02,.26,vangk,r2=.035,b=0); den(x,-.95,z,6,'#ff9a6a',.2)
    # câu đối hai bên cột: nền giấy đỏ
    for x in(-1.84,1.84): hop(x,-.475,.75,.17,.02,1.3,mat('lien','#b3261c',.7),.004)
    # thềm đá, bao tải thảo dược, chậu trúc
    hop(0,-.58,0,3.0,.4,.09,mat('daT','#a79f93',.85,0,.3,30,.15),.012)
    for i,(x,c) in enumerate(((.12,'#b3643a'),(.48,'#7d8a45'))):
        tru(x,-.86,.17,.17,.34,mat('bao','#cdb68c',.95,0,.6,50,.15),r2=.19,b=.02); cau(x,-.86,.34,.165,mat('thuoc%d'%i,c,.95,0,.9,70,.4),(1,1,.35))
    tru(1.42,-.8,.2,.17,.4,lam,r2=.2,b=.015)
    for i in range(7):
        x=1.42+R.uniform(-.1,.1); y=-.8+R.uniform(-.06,.06); hh=R.uniform(.9,1.5); tru(x,y,.35+hh/2,.014,hh,mat('truc','#6d8f3f',.5),b=0)
        for k in range(10): 
            o=cau(x+R.uniform(-.16,.16),y+R.uniform(-.08,.08),.5+hh*R.random(),.09,mat('latruc','#4f7f3b',.7),(1,.25,.16)); o.rotation_euler=(0,R.uniform(-.6,.9),R.uniform(0,3))
    den(-.8,.35,2.1,24,'#ffbe78'); den(.8,.35,2.1,24,'#ffbe78'); den(0,.6,2.2,14,'#ffbe78')

may_anh(px=px); nang(luot); xuat(f'{os.path.dirname(os.path.abspath(__file__))}/{tiem}-{luot}{"-trong" if TRONG else ""}.png',sam)
