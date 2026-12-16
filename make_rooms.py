"""Teaching aids and janitorial kit. X right, Y height and Z front in metres."""
from math import sin, cos, tau, pi
from make_curved_props import pressing, sweep

ROOMS = ("skeleton","specimen","cleaning","brushPot","dispense")


def rooms(t):
    t["MATERIALS"].update({
        "Bone cast":("e3d6ae",10),"Bone patina":("ac976f",10),"Cavity":("393632",9),
        "Stand":("414a48",3),"Spine rod":("949079",3),"Zinc":("888879",3),
        "Old handle":("875936",2),"Oak rust":("79503a",3),"Cotton":("b0a585",9),
        "Cotton grime":("84795f",9),"Wash water":("435654",6),"Wet glass":("6a9286",6),
        "Bottle edge":("aac4ae",6),"Ethanol":("526556",6),"Preserved":("ad8b5d",9),
        "Brush tin":("53645f",3),"Bristle":("483125",9),"Ceramic":("d8d5bc",3),
    })
    asset,box,oval,loft,profiles=(t[k] for k in ("asset","box","oval","loft","profiles"))
    bone,aged,iron="Bone cast","Bone patina","Stand"
    def pipe(name,points,r,mat=bone,n=7):
        return sweep(loft,name,points,r,mat,n)
    def turn(name,x,y,z,coords,mat,n=16):
        return profiles(name,[(x,y+h,z,r,r) for h,r in coords],mat,n)
    def joint(x,y,z,r=.021):
        oval("Epiphysis",x,y,z,r,r*.83,r,bone,8)
    asset("skeleton",23.29)
    # Castors, mounting pole and vertebral column.
    for i in range(5):
        a=i*tau/5
        x,z=.29*cos(a),.29*sin(a)
        pipe("Base strut",[(0,.132,-.088),(.76*x,.104,.76*z-.088),(x,.079,z-.088)],.017,iron)
        oval("Caster",x,.043,z-.088,.03,.043,.043,"Receiver",8)
    turn("Stand tube",0,.08,-.088,[(0,.047),(.094,.041),(.098,.012),(1.416,.012)],iron)
    for j in range(23):
        h=1.007+.027*j
        turn("Vertebra",0,h,-.064+.018*cos(j*.34),[(0,.025),(.014,.032),(.023,.021)],aged if j%4==0 else bone,8)
    pipe("Spine",[(0,1.01,-.061),(0,1.32,-.074),(0,1.625,-.031)],.02,"Spine rod")
    # Rib pairs descend from the spine to the sternum. Last ribs end freely.
    for j in range(11):
        k=j/10
        y=1.5-.0235*j
        w=.103+.069*sin(pi*(.10+.74*k))-.022*k
        for s in (-1,1):
            pts=[]
            for i in range(13):
                a=(.08+(pi-.18-(.3*(j-7) if j>7 else 0))*i/12)
                pts.append((s*w*sin(a),y-.062*sin(a*.65)-.016*i/12,.023-(.094+.027*k)*cos(a)))
            pipe("Costal arch",pts,.0079,bone,6)
    pipe("Sternum",[(0,1.489,.108),(0,1.454,.118),(0,1.315,.13),(0,1.27,.132)],
         [.022,.029,.017,.007])
    for s in (-1,1):
        oval("Ilium",s*.095,1.005,-.013,.083,.096,.044,bone,10)
        pipe("Pelvic rim",[(s*.007,.917,.085),(s*.052,.889,.058),(s*.112,.95,.014),
            (s*.142,1.066,.032),(s*.107,1.08,.051),(s*.055,.989,.038),(0,.978,.032)],
             [.016,.021,.029,.015,.017,.021,.02])
        pipe("Clavicle",[(0,1.488,.103),(s*.091,1.51,.089),(s*.183,1.515,.029),(s*.208,1.487,.002)],
             [.015,.011,.014,.022])
        oval("Scapula",s*.104,1.436,-.055,.079,.078,.019,aged,9)
        def limb(name,a,b,r):
            p=[tuple(u+(v-u)*k for u,v in zip(a,b)) for k in (0,.095,.37,.82,.96,1)]
            pipe(name,p,[r*1.4,r,r*.83,r,r*1.42,r*1.37],bone,9)
        joint(s*.207,1.477,.012,.034)
        limb("Humerus",(s*.21,1.472,.012),(s*.231,1.165,-.008),.016)
        joint(s*.23,1.157,0,.024)
        for sign in (-1,1):
            limb("Forearm",(s*(.23+sign*.01),1.145,0),(s*(.242+sign*.014),.902,.084),.009)
        joint(s*.242,.895,.086,.022)
        for j in range(5):
            x=s*(.24+(j-2)*.014)
            pipe("Finger",[(s*.24,.899,.088),(x,.844,.094),(x+.006*s,.80+abs(j-2)*.011,.11),
                (x+.005*s,.77+abs(j-2)*.018,.13)],[.005,.006,.005,.003],bone,5)
        joint(s*.112,.918,.024,.032)
        limb("Femur",(s*.13,.922,.02),(s*.089,.548,.043),.023)
        joint(s*.09,.534,.049,.036)
        oval("Patella",s*.09,.534,.083,.024,.031,.014,bone,8)
        limb("Tibia",(s*.087,.511,.035),(s*.096,.159,.034),.019)
        limb("Fibula",(s*.12,.514,.029),(s*.124,.157,.023),.01)
        joint(s*.106,.149,.037,.026)
        for j in range(5):
            x=s*(.109+(j-2)*.015)
            pipe("Foot",[(s*(.105+.012*(j-2)),.148,.02+.002*j),(x,.116,.105),(x,.099,.163),(x,.096,.201-.008*j)],
                 [.009,.008,.007,.006],bone,6)
    profiles("Cranium",[(0,h,z,rx,rz) for h,z,rx,rz in [
        (1.602,.026,.048,.05),(1.64,.019,.062,.078),(1.674,.012,.082,.094),
        (1.707,-.003,.084,.096),(1.742,.001,.091,.108),(1.79,-.008,.093,.102),
        (1.833,-.008,.077,.086),(1.858,-.01,.043,.053),(1.863,-.012,.02,.022)]],bone,20)
    for s in (-1,1):
        oval("Orbit",.039*s,1.703,.094,.031,.030,.013,"Cavity")
        pipe("Brow",[(s*.006,1.722,.105),(s*.035,1.737,.104),(s*.07,1.724,.08)],.009)
        pipe("Mandible",[(s*.071,1.671,.018),(s*.064,1.598,.036),(s*.044,1.581,.083),
             (0,1.577,.096)],[.012,.011,.015,.014])
    oval("Nasal aperture",0,1.665,.109,.012,.019,.007,"Cavity",8)
    for j in range(-4,5):
        for h in (1.604,1.618):
            oval("Tooth",j*.010,h,.107-.0013*j*j,.0047,.0068,.006,bone,6)

    asset("specimen",24.04)
    # Leave the front window uncovered. The peripheral glass arcs, liquid,
    # shoulder and threaded lid stay opaque for correct WebGL depth ordering.
    turn("Fluid base",0,0,0,[(0,.074),(.008,.086),(.029,.088),(.039,.078)],"Wet glass",16)
    turn("Jar shoulder",0,.224,0,[(0,.086),(.009,.088),(.028,.081),(.046,.061),(.06,.061)],"Wet glass")
    turn("Seal",0,.278,0,[(0,.066),(.007,.072),(.026,.072),(.03,.062)],"Zinc")
    turn("Lip",0,.266,0,[(0,.062),(.006,.065)],"Bottle edge")
    for y in (.026,.22):
        turn("Level",0,y,0,[(0,.086),(.007,.089),(.01,.085)],"Bottle edge")
    def shellArc(label,start,end,mat):
        pts=[(.088*sin(a),.088*cos(a)) for a in [start+(end-start)*i/16 for i in range(17)]]
        return loft(label,[[(x,y,z) for x,z in pts]+[(x*.95,y,z*.95) for x,z in reversed(pts)] for y in (.033,.226)],mat)
    shellArc("Spirit",1.07,tau-1.07,"Ethanol")
    pipe("Sample",[(.016,.05,.027),(.041,.077,.026),(.036,.126,.013),
         (-.009,.159,.021),(-.042,.171,.024),(-.041,.206,.02)],
        [.012,.019,.032,.04,.027,.009],"Preserved",10)
    pipe("Reflection",[(-.068,.041,.056),(-.068,.219,.056)],.003,"Bottle edge",5)

    asset("cleaning",25.03)
    turn("Galvanised bucket",.165,0,.014,[(0,.136),(.014,.152),(.289,.189),(.31,.19),
        (.316,.195),(.321,.19),(.32,.181),(.303,.179),(.025,.14)],"Zinc",28)
    turn("Rim",.165,.303,.014,[(0,.19),(.006,.196),(.011,.196),(.016,.19)],"Silver edge",28)
    turn("Pool",.165,.18,.014,[(0,.155),(.005,.165)],"Wash water",24)
    for y,r in ((.019,.154),(.212,.183),(.246,.187)):
        turn("Rolled bead",.165,y,.014,[(0,r),(.006,r+.002),(.011,r)],"Oak rust",24)
    pipe("Bail",[(.165+.193*cos(a),.245-.144*sin(a),.014+.201*sin(a)) for a in
         (i*pi/20 for i in range(21))],.006,iron)
    pipe("Mop shaft",[(-.268,.059,.026),(-.26,.201,0),(.067,1.45,-.19)],.022,"Old handle",12)
    pipe("Collar",[(-.268,.057,.024),(-.26,.20,0)],.029,"Brush tin")
    pressing(loft,"Clamp",-.27,.066,.032,.379,.055,.076,.02,.012,"Brush tin")
    for j in range(18):
        x=-.451+.020*j
        z=.127+.032*cos(j*14)
        h=.012+.004*sin(2*j)
        pipe("Mop yarn",[(x,.052,.04),(x,.034,.071),(x+.004*sin(j),h,.094),
             (x+.005,h+.001,z+.026)],.009,
             "Cotton grime" if j%4==0 else "Cotton",5)

    asset("brushPot",25.71)
    turn("Tin",0,0,0,[(0,.064),(.146,.068),(.15,.072),(.156,.069),(.155,.062),(.02,.058)],"Brush tin")
    for j in range(8):
        a=tau*j/8
        def tip(y):return (.268*y*cos(a),y,.269*y*sin(a))
        y=.304+.055*sin(19.43*j)
        pipe("Brush handle",[tip(.016),tip(y+.006)],.006,"Old handle",6)
        pipe("Ferrule",[tip(y),tip(y+.036)],.009,"Zinc",7)
        pipe("Brush hair",[tip(y+.035),tip(y+.054),tip(y+.082)],[.009,.013,.005],"Bristle",8)
    asset("dispense",26.10)
    box("Soap dispenser",0,.135,0,.168,.264,.105,"Ceramic",.034)
    box("Pump window",0,.105,.051,.034,.112,.009,"Brush tin",.004)
    box("Pump",0,.019,.046,.124,.038,.063,"Zinc",.012)
