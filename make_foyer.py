"""Foyer props in metres. The front faces +Z in game space."""
from math import sin, cos, pi, tau, sqrt
from make_curved_props import sweep, pressing, perimeter

FOYER = ("schoolBag", "indoorShoes", "schoolPhone", "gateLock", "heaterFin", "gatePull")
YARD = ("yardLamp",)


def yard_lamp(t):
    """Cast schoolyard gooseneck. Origin on paving, lamp over the +X side."""
    import bpy
    if YARD[0] in bpy.data.collections:
        raise ValueError("Edit the existing yardLamp collection")
    t["asset"](YARD[0],57.3)
    green, seam, paint = "Undercoat", "Raised seam", "Hall | green enamel"
    worn, iron, rust = "Hall | chipped enamel", "Iron", "Hall | patina"
    stone, grit, chalk = "Chisel shadow", "Cast relief", "Cast eyelid"
    reflector, glass = "Faded enamel", "Graduation"
    for key in (green,seam,paint,worn,iron,rust,stone,grit,chalk,reflector,glass):
        if key in bpy.data.materials:
            t["materials"][key] = bpy.data.materials[key]

    # Profiles are in millimetres. The band colour belongs to the slope
    # ending at each station, including bevels and recessed washer seats.
    def form(name,rings,mats,weather=None):
        n=len(rings[0])
        rows=[[(.001*x,.001*y,.001*z) for x,y,z in ring] for ring in rings]
        data=t["loft"](name,rows,mats[0]).data
        slots=[mats[0]]
        for face in data.polygons:
            band=max(face.vertices)//n
            mat=mats[band]
            if weather and len(face.vertices)==4:
                mat=weather(band,min(face.vertices)%n,mat)
            if mat not in slots:
                data.materials.append(t["material"](mat))
                slots.append(mat)
            face.material_index=slots.index(mat)

    def turned(name,x,z,stations,n=16,weather=None):
        form(name,[[(x+r*cos(i*tau/n),y,z+r*sin(i*tau/n)) for i in range(n)]
                   for y,r,_ in stations],[m for _,_,m in stations],weather)

    # Rounded square plinth. The form board seam is uneven and a tool
    # strike interrupts the right arris under one of the anchor nuts.
    def aggregate(band,i,mat):
        if band in (2,3) and i in (1,4,12):
            return grit
        if band==4 and i in (0,2,8,13):
            return stone
        return mat

    rows=[]
    for k,(h,w,r) in enumerate(((0,426,44),(12,432,47),(38,430,46),
                                (150,406,39),(168,398,37),(181,371,30))):
        ring=[]
        for i,(x,z) in enumerate(perimeter(w,w,r,3)):
            chip=8 if k>=3 and i==1 else 0
            noise=3.5*sin(i*5.4+k) if k in (2,3,4) else 0
            ring.append((x-chip,h+noise-chip*.7,z-chip))
        rows.append(ring)
    form("Foot | spalled concrete",rows,[stone,stone,stone,grit,chalk,grit],aggregate)

    def patina(band,i,mat):
        if mat==paint and (i+band*3)%13==0:
            return rust
        if mat==seam and (i+band*5)%17==0:
            return worn
        return mat

    # Socket, ogee shoulders and tapered shaft are one continuous casting.
    turned("Column | socket, shoulders and tapered post",0,0,[
        (177,175,iron),(185,181,green),(201,181,seam),(207,173,paint),
        (207,131,green),(216,119,seam),(234,110,paint),(262,101,green),
        (270,101,rust),(274,105,paint),(285,105,seam),(291,98,green),
        (740,85,green),(752,87,seam),(756,93,paint),(772,93,green),
        (778,85,paint),(783,85,iron),(816,68,seam),(866,57,green),
        (882,57,paint),(889,52,seam),(2663,38,green),(2669,42,paint),
        (2691,42,seam),(2697,37,paint),(2739,37,green),(2748,30,seam)
    ],16,patina)
    for i in range(4):
        a=(i+.5)*tau/4
        turned("Foot | captive anchor nut",151*cos(a),151*sin(a),[
            (204,20,iron),(211,20,rust),(212,16,worn),(229,16,iron),
            (232,13,paint),(232,8,rust),(239,8,iron)],6)

    # Flattened inspection door seated in the cast socket with an inset
    # reveal and raised lip. The seamed edge faces the school.
    hatch=[(69,124,292,23,iron),(86,124,292,23,green),(95,116,284,20,paint),
           (96,106,274,16,iron),(93,99,267,14,iron),(101,95,263,13,seam)]
    form("Panel | recessed fuse access",
         [[(x,515+y,z) for x,y in perimeter(w,h,r,2)] for z,w,h,r,_ in hatch],
         [m for *_,m in hatch])
    for y in (414,616):
        sweep(t["loft"],"Panel | oxidised screw",[(0,.001*y,z) for z in (.098,.104,.107)],
              [.009,.009,.006],rust,8)
    for y in (476,502,528,554):
        t["box"]("Panel | vent",0,y*.001,.101,.058,.008,.006,iron)

    # Parallel transport avoids twisting at the tight overhang above
    # the socket. The 3.26 m crown fits a signed, tenth-millimetre buffer.
    path=[(0,2.73,0)]
    for i in range(9):
        a=i*pi/16
        path.append((.330*(1-cos(a)),2.874+.358*sin(a),0))
    for i in range(7):
        a=i*pi/12
        path.append((.574+.146*sin(a),3.086+.146*cos(a),0))
    path.append((.720,3.053,0))
    sweep(t["loft"],"Arm | bent conduit",path,.028,green,12)

    # Drawn steel enamel bell, rolled rain rim, pale concave reflector.
    turned("Shade | flared bonnet and reflector",720,0,[
        (3074,42,iron),(3069,46,paint),(3052,46,seam),(3041,58,iron),
        (3034,70,paint),(3011,72,green),(3003,85,seam),(2971,102,green),
        (2941,125,green),(2917,160,seam),(2895,210,green),(2878,271,green),
        (2873,285,seam),(2867,290,paint),(2855,290,green),(2850,285,paint),
        (2851,266,iron),(2863,259,reflector),(2871,225,reflector),
        (2880,162,reflector),(2875,154,iron),(2861,151,green)
    ],20,patina)
    # One palette entry on this mesh only. Runtime lights the opal glass
    # independently so that the reflector and steel retain their shading.
    turned("Shade | pressed opal glass",720,0,[
        (2870,144,glass),(2856,154,glass),(2849,159,glass),
        (2836,159,glass),(2830,153,glass),(2818,151,glass),
        (2783,137,glass),(2759,105,glass),(2746,71,glass),(2740,32,glass)
    ],20)


def foyer(t):
    t["MATERIALS"].update({
        "Bag leather":("74362a",9), "Bag piping":("af6741",9), "Webbing":("402725",9),
        "Buckles":("d1a363",3), "Brown soles":("916744",9), "Shoe canvas":("dfd7bb",9),
        "Rubber caps":("34485d",9), "Footbed":("908570",9), "Dark welt":("312725",9),
        "Payphone enamel":("37866b",3), "Undercoat":("163f37",3), "Receiver":("212427",3),
        "Dial plate":("a5afa2",3), "Cord":("4e504b",3), "Call box":("466059",3),
        "Old bronze":("946b39",3), "Red binding":("a5251c",9), "Radiator":("b0aa90",3),
        "Escutcheon":("443e36",3), "Silver edge":("ccc6a6",3)
    })
    asset,box,loft,oval=(t[k] for k in ("asset","box","loft","oval"))
    def shell(name,x,y,z,w,h,d,r,b,mat,n=3):
        return pressing(loft,name,x,y,z,w,h,d,r,b,mat,n)
    def pipe(name,path,r,mat,n=8):
        return sweep(loft,name,path,r,mat,n)
    def face(name,x,y,z,w,h,d,r,mat,n=4):
        e=min(.006,d*.35,r*.65)
        return loft(name,[[(x+a,y+b,z+dz) for a,b in perimeter(w-2*k,h-2*k,r-k,n)]
                         for k,dz in [(e,-d/2),(0,-d/2+e),(0,d/2-e),(e*.32,d/2-e*.2),(e,d/2)]],mat)
    def button(name,x,y,z,r,mat):
        return pipe(name,[(x,y,z),(x,y,z+.004),(x,y,z+.006)],[r,r,r*.7],mat,12)

    asset("schoolBag",20.0)
    # Two gussets, a sagging leather flap, rolled seams and pinched handle.
    for i in (-1,1):
        shell("Bellows",0,.164,.041*i,.45,.322,.091,.038,.024,"Webbing")
        shell("Gusset",0,.164,.041*i,.463,.29,.071,.033,.017,"Bag leather")
    face("Flap",0,.215,.088,.465,.232,.03,.04,"Bag leather",6)
    shell("Turned top",0,.308,-.002,.452,.054,.187,.038,.026,"Bag leather",5)
    shell("Reinforced bottom",0,.02,0,.452,.04,.176,.028,.013,"Webbing")
    face("Front pocket",0,.096,.091,.353,.147,.034,.023,"Webbing")
    for side in (-1,1):
        x=side*.137
        face("Buckle tongue",x,.137,.111,.044,.2,.012,.016,"Bag piping")
        face("Brass clasp",x,.143,.122,.047,.062,.013,.009,"Buckles")
        face("Clasp inset",x,.141,.131,.034,.043,.009,.006,"Old bronze")
        button("Spring stud",x,.137,.135,.009,"Buckles")
        for y in (.069,.087,.205):button("Punch",x,y,.116,.0033,"Dark welt")
        box("Handle mount",side*.079,.333,0,.035,.018,.047,"Buckles",.004)
        pipe("Hanging strap",[(side*.124,.288,-.071),(side*.125,.23,-.124),
            (side*.126,.122,-.151),(side*.123,.049,-.123),(side*.12,.044,-.078)],.017,"Webbing")
    pipe("Carrying grip",[(-.079,.339,0),(-.077,.36,0),(-.063,.377,0),(-.048,.38,0),
          (.048,.38,0),(.063,.377,0),(.077,.36,0),(.079,.339,0)],
         [.008,.012,.014,.015,.015,.014,.012,.008],"Webbing",12)
    pipe("Edge piping",[(a,.215+b,.104) for a,b in perimeter(.455,.218,.039,5)]+[(.2275,.285, .104)],.0029,"Bag piping",6)
    face("Name window",0,.239,.107,.132,.055,.009,.01,"Old bronze")
    for j in range(5):pipe("Crease",[(-.069,.082-j*.009,.109),(.045,.08-j*.009,.109)],.0015,"Bag leather",5)

    asset("indoorShoes",20.52)
    # Shape the uppers around the opening. Toes, heel pads and soles stay separate.
    for s in (-1,1):
        x=s*.065
        def ring(y,rx,rz,z=0):
            return [(x+rx*sin(a)*(1+.14*cos(a)),y,z+rz*cos(a)) for a in (j*tau/16 for j in range(16))]
        loft("Crepe sole",[ring(0,.047,.119),ring(.005,.053,.126),ring(.021,.053,.126)],"Brown soles")
        loft("Foxing",[ring(.015,.054,.126),ring(.028,.055,.127),ring(.032,.052,.124)],"Shoe canvas")
        loft("Slipper",[ring(.028,.051,.123),ring(.053,.050,.115),ring(.074,.045,.094,-.014),
             ring(.09,.042,.061,-.042),ring(.09,.036,.056,-.042),ring(.052,.032,.048,-.042)],"Shoe canvas")
        oval("Insole",x,.054,-.042,.034,.005,.050,"Footbed")
        oval("Toe bumper",x,.044,.083,.051,.023,.042,"Rubber caps",16)
        pipe("Instep",[(x-.044,.06,.02),(x-.034,.079,.02),(x,.084,.02),(x+.034,.079,.02),(x+.044,.06,.02)],.008,"Rubber caps")

    asset("schoolPhone",21.32)
    # Wall box, coin return, a rain hood with a diffuser and a cradled receiver.
    face("Mounting plate",0,.593,-.153,.59,1.048,.055,.067,"Call box")
    shell("Hood",0,1.097,0,.654,.065,.382,.068,.02,"Undercoat")
    shell("Canopy lip",0,1.066,.005,.656,.022,.39,.065,.007,"Silver edge")
    shell("Directory ledge",0,.117,0,.638,.043,.38,.052,.014,"Call box")
    face("Lower casing",0,.416,-.012,.482,.523,.248,.047,"Undercoat")
    face("Emerald face",0,.468,.03,.47,.574,.213,.047,"Payphone enamel",6)
    face("Top cover",0,.754,-.015,.471,.161,.197,.043,"Payphone enamel")
    face("Coin surround",.114,.757,.095,.158,.079,.034,.017,"Dial plate")
    face("Coin slot",.114,.757,.115,.103,.013,.009,.005,"Receiver",2)
    face("Selector",.072,.537,.143,.228,.335,.028,.026,"Dial plate")
    face("Display bezel",.072,.65,.162,.196,.069,.018,.01,"Receiver")
    for row in range(4):
        for col in range(3):
            face("Key",.072+(col-1)*.059,.568-.051*row,.17,.047,.04,.025,.008,"Silver edge",2)
    face("Refund frame",.067,.276,.145,.157,.098,.027,.016,"Silver edge")
    face("Refund flap",.067,.278,.16,.134,.073,.014,.012,"Receiver")
    button("Return lever",-.068,.737,.113,.04,"Buckles")
    for s in (-1,1):
        cy=.543+.169*s
        face("Cradle",-.135,cy,.147,.123,.105,.062,.03,"Undercoat")
        pipe("Ear cap",[(-.145,cy,.161),(-.145,cy,.17),(-.145,cy,.19),(-.145,cy,.219),(-.145,cy,.23)],
             [.056,.067,.067,.055,.042],"Receiver",22)
        pipe("Receiver ring",[(-.145,cy,.176),(-.145,cy,.182)],.068,"Cord",22)
    pipe("Bakelite handset",[(-.145,.37,.209),(-.145,.403,.227),(-.145,.447,.235),(-.145,.578,.238),
          (-.145,.648,.232),(-.145,.689,.221),(-.145,.71,.204)],[.042,.036,.027,.026,.03,.036,.042],"Receiver",16)
    cord=[(-.142,.345,.212),(-.16,.268,.213),(-.218,.146,.213),(-.277,.05,.222),(-.314,.016,.213),
          (-.346,.012,.18),(-.361,.035,.141),(-.35,.119,.12),(-.319,.239,.099),(-.232,.295,.062)]
    pipe("Armoured cable",cord,.011,"Cord",10)
    for j in range(5):
        x=.165+.012*j
        box("Coin vault slot",x,.332,.138,.005,.046,.006,"Undercoat")

    asset("gateLock",22.1)
    # Bow rises through the cord. A tarnished bronze escutcheon and a
    # proper key slot remain visible even at a grazing angle.
    path=[(-.059,.141,0),(-.059,.224,0)]
    path.extend((-.059*cos(i*pi/14),.224+.059*sin(i*pi/14),0) for i in range(1,15))
    pipe("Lock shackle",path+[(.059,.141,0)],.013,"Silver edge",12)
    shell("Padlock body",0,.084,.001,.188,.168,.078,.02,.014,"Old bronze")
    for y in (.018,.15):shell("Lip",0,y,.001,.195,.013,.085,.022,.005,"Buckles")
    button("Lock surround",0,.082,.039,.045,"Escutcheon")
    button("Key plate",0,.082,.044,.035,"Buckles")
    button("Key hole",0,.09,.049,.011,"Receiver")
    box("Key slot",0,.076,.054,.011,.028,.007,"Receiver")
    for s in (-1,1):button("Pin",s*.068,.083,.039,.007,"Buckles")
    for j in range(3):
        curve=[(.218*cos(t),.218+.012*j+.013*sin(2*t+j),-.06+.129*sin(t)) for t in (k*tau/32 for k in range(33))]
        # Ends pass behind the ironwork.
        pipe("Binding",curve[:-1],.007,"Red binding",7)

    asset("heaterFin",22.45)
    loft("Cast radiator section",[[ (x,y,z) for x,z in perimeter(w,d,.027,2)]
         for y,w,d in [(0,.063,.113),(.012,.081,.142),(.036,.087,.157),(.096,.076,.151),
             (.397,.076,.151),(.457,.087,.157),(.481,.081,.142),(.493,.063,.113)]],"Radiator")
    asset("gatePull",22.69)
    face("Backplate",0,.219,0,.098,.438,.019,.029,"Escutcheon")
    for y in (.035,.403):
        button("Machine screw",0,y,.009,.007,"Silver edge")
    pipe("Door pull",[(0,.078,0),(0,.078,.068),(0,.086,.088),(0,.106,.096),
         (0,.331,.096),(0,.351,.088),(0,.359,.068),(0,.359,0)],.021,"Buckles",16)
    for y in (.078,.359):
        pipe("Socket",[(0,y,.009),(0,y,.022),(0,y,.032)],[.036,.032,.022],"Old bronze",16)
