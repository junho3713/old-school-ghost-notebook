"""Extension A, reusable props in game metres. Local +Z faces the viewer."""
from math import pi, sin, cos, tau
from make_curved_props import sweep, pressing, perimeter

WING = ("pupilDesk", "dutyPC", "dutyChair", "phoneLamp", "beamScale", "janitor", "linkLock", "medChest")


def wing(t):
    asset, loft, box, profiles, oval = (t[k] for k in ("asset","loft","box","profiles","oval"))
    t["MATERIALS"].update({
        "Case ABS":("c9bea1",3),"ABS trim":("988e75",3),"Bakelite":("292b27",3),
        "Screen":("344343",6),"Desk edge":("8e613e",2),"Moss enamel":("567267",3),
        "Ivory enamel":("bec5ae",3),"Fitting brass":("b38341",3),"Padded hide":("563931",9),
        "Safety lip":("282d29",9),"Scale dial":("e3d4aa",7),"Old paper":("d0c6a5",7),
        "Drawer enamel":("67746a",3), "Worn chrome":("898b78",3), "Desk ply":("906440",2),
    })
    abs_,trim,dark,metal="Case ABS","ABS trim","Bakelite","Chair steel"
    wood,iron,ivory="School birch","Stand","Ivory enamel"

    def pipe(name,pts,r,mat=metal,n=8):
        sweep(loft,name,pts,r,mat,n)

    def pad(name,x,y,z,w,h,d,r,mat,steps=3):
        pressing(loft,name,x,y,z,w,h,d,r,min(.009,h*.38,r*.55),mat,steps)

    def turn(name,x,y,z,rows,mat,n=16):
        profiles(name,[(x,y+dy,z,r,r) for dy,r in rows],mat,n)

    def face(name,x,y,rows,mat,n=4):
        loft(name,[[(x+a,y-b,z) for a,b in perimeter(w,h,r,n)] for z,w,h,r in rows],mat)

    asset("pupilDesk",27)
    # Folded steel cubby, with separate hollow legs cradling the corners of the top.
    pad("Birch top",0,.813,0,.792,.034,.519,.032,wood,3)
    pad("Plywood end grain",0,.793,0,.776,.012,.501,.024,"Desk ply",2)
    tray="Drawer enamel"
    box("Book shelf",0,.669,0,.612,.013,.386,tray,.003)
    box("Lip",0,.674,-.194,.62,.022,.013,"Worn chrome",.004)
    box("Apron",0,.733,.185,.608,.122,.014,tray,.003)
    for s in [-1,1]:
        x=s*.333
        box("Side",s*.301,.732,-.002,.014,.116,.384,tray,.004)
        pipe("Bent leg",[(x,.027,-.218),(x,.683,-.192),(x,.725,-.187),(x,.748,-.173),
             (x,.762,-.15),(x,.768,-.122),(x,.768,.125),(x,.761,.152),(x,.742,.177),
             (x,.713,.19),(x,.026,.218)],.018,metal,8)
        pipe("Side brace",[(x,.208,-.204),(x,.208,.208)],.012,metal,7)
        pipe("Bag hook",[(s*.301,.715,.073),(x,.708,.073),(x+s*.037,.677,.073),(x+s*.057,.681,.073),
             (x+s*.057,.712,.073)],.006,"Worn chrome",6)
        for z in (-.218,.218):
            turn("Vinyl shoe",x,0,z,[(0,.024),(.012,.025),(.041,.023),(.044,.02)],dark,8)
    pipe("Tie bar",[(-.333,.206,.184),(.333,.206,.184)],.014,metal,8)

    asset("dutyPC",28)
    turn("Foot",0,0,0,[(0,.162),(.018,.174),(.033,.17),(.045,.118),(.072,.109)],trim,20)
    face("Flyback",0,.245,[(-.403,.247,.233,.038),(-.376,.267,.259,.038),
         (-.142,.389,.337,.035),(-.088,.397,.361,.029)],abs_)
    face("Bezel",0,.242,[(-.094,.42,.35,.033),(-.073,.446,.377,.032),
         (.086,.446,.377,.033),(.102,.436,.37,.028),(.108,.408,.351,.026)],abs_)
    face("Gasket",0,.257,[(.107,.376,.291,.028),(.115,.362,.28,.028)],dark)
    face("Curved tube",0,.257,[(.114,.347,.265,.03),(.126,.307,.224,.036),
         (.135,.201,.157,.044),(.14,.091,.068,.023)],"Screen",6)
    for s in [-1,1]:
        for j in range(9):
            box("Louvre",s*.223,.172+.012*j,-.017,.002,.005,.103,dark)
    for j in range(5):
        box("Trim dial",.046+.025*j,.086,.111,.017,.009,.01,trim,.002)
    box("Power",.182,.087,.113,.024,.018,.014,metal,.003)
    box("Maker plate",-.133,.086,.111,.092,.016,.007,trim)
    pad("Keyboard",0,.016,.315,.449,.026,.167,.012,abs_)
    for row in range(5):
        for j in range(17):
            if row==4 and 2<j<10:
                continue
            box("Keycap",-.198+j*.024,.036,.261+row*.024,.021,.018,.019,
                abs_ if j%5 else trim,.002)
    box("Space bar",-.054,.036,.357,.164,.018,.019,abs_,.003)
    oval("Mouse",.303,.024,.289,.038,.027,.059,abs_)
    pipe("Mouse cord",[(.303,.022,.239),(.327,.016,.124),(.318,.014,.002),(.243,.027,-.101),(.119,.081,-.192)],.004,dark)

    asset("dutyChair",29)
    for i in range(5):
        x,z=.293*cos(tau*i/5),.293*sin(tau*i/5)
        pipe("Swivel foot",[(0,.156,0),(.81*x,.124,.81*z),(x,.083,z)],.024,dark)
        oval("Wheel",x,.046,z,.036,.046,.046,dark,8)
    turn("Lift",0,.096,0,[(0,.056),(.184,.051),(.196,.037),(.302,.036)],iron)
    pad("Seat seam",0,.421,0,.574,.096,.548,.087,dark)
    pad("Seat cushion",0,.47,.01,.565,.118,.551,.085,"Padded hide")
    face("Back",0,.734,[(-.364,.45,.573,.097),(-.332,.532,.61,.095),(-.255,.54,.59,.083),(-.218,.495,.561,.081)],dark)
    for y,h in [(.642,.351),(.92,.194)]:
        face("Roll",0,y,[(-.262,.504,h,.068),(-.192,.503,h,.055),(-.15,.457,h-.037,.062),
            (-.134,.357,h-.085,.044)],"Padded hide")
    for s in [-1,1]:
        x=.295*s
        pipe("Arm loop",[(x,.408,.159),(x,.603,.175),(x,.677,.134),(x,.672,-.16),
             (x,.6,-.21),(x,.412,-.189)],.019,dark)
        pad("Armrest",x,.686,0,.081,.057,.371,.036,"Padded hide")

    asset("phoneLamp",30)
    turn("Weighted base",0,0,0,[(0,.119),(.015,.122),(.026,.111),(.034,.051),(.049,.037)],"Fitting brass")
    pipe("Gooseneck",[(0,.036,0),(0,.211,0),(.011,.386,0),(-.019,.453,0),
         (-.089,.496,0),(-.168,.489,0),(-.201,.422,0)],.012,"Fitting brass",10)
    turn("Bell shade",-.2,.324,0,[(0,.136),(.011,.137),(.019,.129),(.085,.068),
        (.115,.041),(.13,.026)],"Fitting brass",24)
    oval("Bulb",-.2,.32,0,.047,.039,.047,"Scale dial")
    x=-1.45
    pad("Handset base",x,.054,.168,.298,.105,.222,.023,ivory)
    for j in range(4):
        for i in range(3):
            box("Telephone key",x+.017+i*.037,.115,.119+j*.035,.028,.018,.027,trim,.004)
    pipe("Receiver",[(x-.072,.14,.05),(x-.072,.165,.082),(x-.072,.176,.221),
        (x-.072,.135,.256)],[.046,.028,.026,.043],ivory,12)
    pipe("Receiver cable",[(x-.069+.016*sin(i*.86),.054+.016*cos(i*.86),.269+i*.0053)
        for i in range(21)],.004,dark,5)
    asset("beamScale",31)
    pad("Platform",0,.0565,.103,.48,.113,.58,.065,ivory)
    pad("Rubber",0,.126,.138,.432,.03,.457,.047,dark)
    for i in range(10):
        box("Rib",0,.142,-.054+.041*i,.385,.006,.01,iron)
    turn("Column",0,.108,-.16,[(0,.08),(.10,.079),(.152,.043),(.89,.043),(.945,.083)],ivory)
    pad("Balance",0,1.088,-.16,.541,.083,.143,.026,ivory)
    for s in [-1,1]:
        box("Scale bracket",s*.23,1.214,-.16,.034,.184,.064,iron,.009)
    for y,x in [(1.255,-.119),(1.177,.074)]:
        pipe("Measure",[(-.22,y,-.16),(.22,y,-.16)],.012,"Fitting brass")
        box("Balance slider",x,y,-.16,.058,.052,.055,dark,.009)
    for i in range(31):
        box("Mark",-.192+i*.0128,1.091,-.087,.003,.013 if i%5 else .027,.004,dark)

    asset("janitor",32)
    enamel="Moss enamel"
    for s in [-1,1]:
        box("Side",s*.35,.968,0,.025,1.831,.479,enamel,.006)
        for z in [-.198,.19]:
            box("Raised foot",s*.318,.049,z,.042,.098,.048,iron,.006)
    box("Backing",0,.97,-.224,.677,1.785,.02,iron)
    for h in [.093,1.556,1.884]:
        box("Shelf",0,h,.005,.716,.036,.49,enamel,.008)
    for x in [-.177,.053]:
        pipe("Towel",[(x,1.655,-.13),(x,1.655,.14)],.088,"Old paper",12)
    pipe("Broom stick",[(.136,.203,.048),(-.124,1.465,-.11)],.018,wood)
    pad("Broom head",.128,.192,.049,.328,.062,.102,.024,wood)
    for i in range(16):
        pipe("Straw",[(.126+(i-7.5)*.022,.116,.048),(.128+(i-7.5)*.019,.177,.05)],
             [.016,.011],"Bristle",6)

    asset("linkLock",33)
    # Elliptical links alternate their plane around the chain tangent.
    for i in range(15):
        x=(i-7)*.039
        y=.138+2.39*x*x
        a=4.78*x
        inv=(1+a*a)**-.5
        ring=[]
        for k in range(17):
            u=.031*cos(k*tau/16)
            v=.018*sin(k*tau/16)
            ring.append((x+inv*(u-a*v*(i%2)), y+inv*(a*u+v*(i%2)), .035+v*(1-i%2)))
        pipe("Oxidised link",ring[:-1],.0055,iron,6)
    pipe("Shackle",[(.045*cos(i*pi/12),.107+.062*sin(i*pi/12),.046)
          for i in range(13)],.011,"Zinc",10)
    pad("Lock",0,.059,.046,.144,.118,.069,.018,"Fitting brass")
    oval("Keyway",0,.066,.081,.012,.013,.003,dark,8)
    box("Slot",0,.047,.081,.011,.025,.003,dark)

    asset("medChest",34)
    for s in (-1,1):
        box("Side",s*.509,.997,0,.049,1.831,.44,ivory,.009)
        for z in (-.175,.173):
            box("Foot",s*.483,.085,z,.055,.17,.058,metal,.006)
        x=s*.247
        box("Lower door",x,.379,.205,.486,.473,.044,ivory,.009)
        for h in (.695,1.854):
            box("Bead",x,h,.207,.488,.054,.038,ivory,.007)
        for edge in [-1,1]:
            box("Sash",x+edge*.221,1.275,.209,.043,1.129,.039,ivory,.006)
        for y in (.443,1.279):
            pipe("Nickel grip",[(s*.056,y-.059,.221),(s*.056,y-.054,.262),
                 (s*.056,y+.054,.262),(s*.056,y+.059,.221)],.011,iron)
        for h in [.228,.549,.81,1.692]:
            pipe("Hinge",[(s*.498,h,.229),(s*.498,h+.085,.229)],.014,metal)
    box("Back",0,1,-.205,.997,1.79,.022,metal)
    for h in [.119,.648,1.036,1.427,1.899]:
        box("Shelf",0,h,-.012,.979,.032,.397,ivory,.004)
    pad("Cap",0,1.933,0,1.106,.044,.478,.022,ivory)
