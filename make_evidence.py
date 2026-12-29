"""School attendance belongings. All dimensions in metres (X, height, forward).
Prints are separate atlas patches so the paper can be localized in the browser.
"""
from math import sin, cos, pi, tau

EVIDENCE = ("rollBook", "rollTape", "rollTag", "nightLog", "dutySlip")
TAG_PARTS = ("tagSpine", "tagLeaf")
REGISTER_TOOLS = ("redPencil",)


def register_tools(t):
    """Keep the print clear and the writing point at the local origin. Sizes in mm."""
    import bpy
    if REGISTER_TOOLS[0] in bpy.data.collections:
        raise ValueError("Existing pencil. Edit the register and redPencil in place.")
    ink, faded, core = "Fire | vermilion", "Hall | red hand", "Oxblood paint"
    cedar, grain, foil = "Birch edge", "Spruce", "Hall | parchment"
    brass, gold, brown = "Aged brass", "High brass", "Hall | patina"
    rubber, blush = "Claret bookcloth", "Maroon ribbon"
    for key in (ink,faded,core,cedar,grain,foil,brass,gold,brown,rubber,blush):
        if key in bpy.data.materials:
            t["materials"][key] = bpy.data.materials[key]

    def shell(name,rings,mats,paint=None):
        n=len(rings[0])
        rows=[[(.001*x,.001*y,.001*z) for x,y,z in row] for row in rings]
        data=t["loft"](name,rows,mats[0]).data
        slots=[mats[0]]
        for face in data.polygons:
            band=max(face.vertices)//n
            mat=mats[band]
            if paint and len(face.vertices)==4:
                i=min(face.vertices)%n
                mat=paint(band,i,mat)
            if mat not in slots:
                data.materials.append(t["material"](mat))
                slots.append(mat)
            face.material_index=slots.index(mat)
            face.use_smooth=True
        data.set_sharp_from_angle(angle=pi*.275)
        data.update()

    # Rolled corner brass follows the radius of the existing book. Shallow
    # stamped rivets and the rolled lip stay below the height of the spine studs.
    book=bpy.data.collections["rollBook"]
    t["collection"]=book
    t["root"]=next(o for o in book.objects if o.type=='EMPTY')
    outline=[(128,125),(128,120),(132,116),(140,116),(143,113),
             (143,109),(150,102),(154,102),(157,99),(157,91),
             (161,87),(167,87),(167,114)]
    for k in range(1,6):
        a=pi*k/10
        outline.append((156+11*cos(a),114+11*sin(a)))
    for side in (-1,1):
        rows=[[(155+(x-155)*s,h,side*(113+(z-113)*s)) for x,z in outline]
              for h,s in ((34.2,.96),(35.9,1),(37.2,.985),(37.8,.92))]
        shell("Worn rolled corner",rows,[brown,brass,gold,brass],
              lambda k,i,m: brown if k==2 and i in (1,6,10) else m)
        for x,z in ((134,120),(161.8,94),(155,113)):
            r=3.3 if x==155 else 1.7
            shell("Worn pin head",
                  [[(x+s*r*cos(tau*j/10),h,side*z+s*r*sin(tau*j/10)) for j in range(10)]
                   for h,s in ((37.1,1),(38.2,1),(38.8,.78),(39.2,.38))],
                  [brown,brown,brass,gold])

    # Trade only the straight end of the bookmark for torn woven fibres.
    # The longest fibre preserves the original +Z extent of 184.5 mm.
    ribbon=book.objects["Thirteenth red ribbon"].data
    for v in ribbon.vertices:
        if v.co.y<-.17:
            v.co.y=-.176
    ribbon.update()
    for i,length in enumerate((8.5,7,7.6,6.8,4.3,2.8,3.1,5.2,6.4,6,8,7)):
        x=56+2*i
        runs=[(x,19,175,.52,.44),(x,19,176.6,.89,.66),
              (x+.35*sin(i),19+.6*cos(i),176+length,.54,.33)]
        shell("Worn ribbon | loose warp",
              [[(a+w*dx,b+h*dy,z) for dx,dy in ((-1,-1),(1,-1),(1,1),(-1,1))]
               for a,b,z,w,h in runs], [blush,rubber if i%4==0 else blush,blush])

    t["asset"](REGISTER_TOOLS[0],56.4)
    # Two vertices per corner give a flat-sided pencil with six narrow
    # highlights. The hexagon blends into round cedar, metal and rubber.
    profile=[(0,.25,core),(.45,.58,faded),(4.4,1.45,core),
             (5,1.77,grain),(14,4.24,cedar),(17,5.03,cedar),
             (22,5.03,ink),(48,5.03,ink),(52,5.03,ink),(108,5.03,ink),
             (112,5.03,ink),(115,5.03,ink),(116,5.03,foil),(117.1,5.03,faded),
             (120,5.03,foil),(121,5.03,ink),(122,5.03,foil),(127.2,5.03,ink),
             (128,4.84,faded),(128.3,5.08,brown),(129.2,5.08,gold),
             (129.6,4.77,brass),(130.3,4.77,brown),(130.7,5.04,gold),
             (131.5,5.04,brass),(132,4.88,gold),(136,4.88,brass),
             (136.4,5.04,gold),(137,5.04,brass),(137.3,4.77,brown),
             (137.9,4.77,brown),(138.2,5.06,gold),(139.4,5.06,brass),
             (139.8,4.79,gold),(139.8,4.52,brown),(140.5,4.44,rubber),
             (146,4.41,blush),(149,3.96,blush),(150,2.8,rubber)]
    rings=[]
    for i,(x,r,_) in enumerate(profile):
        ring=[]
        for j in range(12):
            a=tau*(j-.5)/12
            if 5<=i<=18:
                a=tau*(j//2)/6+(.048 if j%2 else -.048)
            h=x
            if i==5:
                h+=1.8*cos(3*a)+.64*sin(a)
            elif 7<=i<=8 or 9<=i<=10:
                h+=2.3*sin(2*a+i)
            elif i>=36:
                h-=1.25*(1+sin(a))+.38*(1-cos(3*a))
            ring.append((h,r*cos(a),r*sin(a)))
        rings.append(ring)

    def patina(k,j,m):
        if k in (3,4,5) and j in (3,8,9):
            return grain
        if k in (8,10) and j==(4 if k==8 else 10):
            return cedar
        if 6<=k<=17 and m==ink and j%2==0:
            return faded
        if k==26 and j%3==0:
            return brown
        return m

    shell("Vermilion | teacher's marking pencil",rings,[m for _,_,m in profile],patina)
    # Foil pressed onto two opposite flats. Short worn dashes flank the
    # three stars so the grading mark survives a turn of the barrel.
    for side in (-1,1):
        for x in (87,94,101):
            depth=1.8 if x==94 else 1.24
            star=[(x+(2.9 if i%2==0 else 1.1)*cos(tau*i/8),
                   depth*(1 if i%2==0 else .46)*sin(tau*i/8)) for i in range(8)]
            shell("Vermilion | foil star",
                  [[(px,py,side*z) for px,py in star] for z in (4.24,4.61)],
                  [gold,foil])
        for x in (.078,.109):
            t["box"]("Vermilion | rule",x,0,side*.00442,.007,.00059,.00038,foil)


def name_tag(t):
    """Privacy cover for the 2-A bag. Both origins sit on the brass axle."""
    import bpy
    if any(k in bpy.data.collections for k in TAG_PARTS):
        raise ValueError("Existing name tag. Edit tagLeaf and tagSpine in Blender instead.")
    base = next(o for o in bpy.data.collections["rollTag"].objects if o.type == 'EMPTY')
    box, tube, profiles = (t[k] for k in ("box", "tube", "profiles"))
    leather, seam, lining = "Ledger | oxblood", "Ledger | cloth tape", "Ledger | warm ivory"
    brass, patina = "High brass", "Aged brass"
    for key in (leather, seam, lining, brass, patina):
        if key in bpy.data.materials:
            t["materials"][key] = bpy.data.materials[key]

    def part(key):
        t["asset"](key, base.location.x-.067)
        t["root"].location.y = base.location.y-.033
        t["root"].location.z = base.location.z+.0845

    part("tagSpine")
    box("Sewn binding", -.0038,-.0035,0, .014,.0046,.072, seam,.0008)
    tube("Tarnished axle", [(0,0,-.034),(0,0,.034)], .0015, patina,12)
    for side in (-1,1):
        z = side*.024
        tube("Brass knuckle", [(0,0,z-.008),(0,0,z+.008)],.0034,brass,14)
        profiles("Binding tack", [(-.007,h,z,r,r) for h,r in
                 ((-.0018,.0023),(-.0008,.0023),(-.0003,.0016))],patina,10)

    part("tagLeaf")
    # Oxblood edge with rounded corners and a subtly rolled lip. The two
    # flat centres receive the printed canvas patches in mystery-art.js.
    rows = []
    for y, inset in ((-.0025,.0012),(-.002,.0003),(-.001,0),(.001,0),(.002,.0003),(.0025,.0012)):
        ring = []
        for i,(x,z) in enumerate(((.131,.031),(.008,.031),(.008,-.031),(.131,-.031))):
            for k in range(5):
                a=(i+k/4)*pi/2
                ring.append((x+(.005-inset)*cos(a),y,z+(.005-inset)*sin(a)))
        rows.append(ring)
    t["loft"]("Russet leather cover",rows,leather)
    tube("Turning sleeve", [(0,0,-.015),(0,0,.015)],.0036,patina,16)
    box("Sleeve seam",.0045,0,0,.0055,.004,.027,seam,.0006)
    box("Canvas front",.0695,.00255,0,.121,.0013,.062,lining,.0005)
    box("Hidden lining",.0695,-.00255,0,.121,.0013,.062,lining,.0005)
    # A short woven loop with a pressed brass snap at the free edge.
    tube("Loop of red cord",[(.134,0,-.009),(.145,.001,-.008),(.151,.002,-.004),
         (.152,.002,0),(.151,.002,.004),(.145,.001,.008),(.134,0,.009)],.0018,leather,8)
    box("Pull tab",.138,0,0,.012,.0038,.023,seam,.001)
    for side in (-1,1):
        profiles("Pressed snap",[(.139,side*h,0,r,r) for h,r in
                 ((.0016,.0035),(.0026,.0035),(.0034,.0026),(.0037,.0012))],brass,12)


def evidence(t):
    asset, box, loft, tube, profiles = (t[k] for k in ("asset", "box", "loft", "tube", "profiles"))
    t["MATERIALS"].update({
        "Ledger | oxblood": ("763e32", 9), "Ledger | cloth tape": ("482d29", 9),
        "Ledger | cut edges": ("b7a27a", 7), "Ledger | warm ivory": ("e3d4b0", 7),
        "Recorder | enamel": ("7c8879", 4), "Recorder | abs": ("363c3d", 10),
        "Recorder | graphite": ("1e2325", 10), "Recorder | brushed nickel": ("b1aa90", 3),
        "Recorder | record": ("be4e37", 4), "Bag | twill": ("476562", 9),
        "Bag | facing": ("2c4646", 9), "Bag | cord": ("c7b78d", 9),
    })
    cream, cut, leather, tape = "Ledger | warm ivory", "Ledger | cut edges", "Ledger | oxblood", "Ledger | cloth tape"
    green, grey, black, metal, red = ("Recorder | "+k for k in ("enamel","abs","graphite","brushed nickel","record"))
    cloth, facing, cord = "Bag | twill", "Bag | facing", "Bag | cord"

    def rounded(name, x, y, z, w, d, r, steps, mat, n=4):
        # Horizontal profiles with independent edge radii, incl. the top lip.
        rows=[]
        for dy,inset in steps:
            row=[]
            for j,(sx,sz) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
                for k in range(n+1):
                    a=(j+k/n)*pi/2
                    row.append((x+sx*(w/2-r)+(r-inset)*cos(a), y+dy,
                                z+sz*(d/2-r)+(r-inset)*sin(a)))
            rows.append(row)
        return loft(name,rows,mat)

    asset("rollBook",44)
    rounded("Oxblood attendance binder",0,0,0,.337,.253,.012,
            [(0,.003),(.001,0),(.008,0),(.010,.002)],leather)
    rounded("Top board",0,.027,0,.337,.252,.012,
            [(0,.002),(.002,0),(.007,0),(.009,.003)],leather)
    box("Deckled page edges",.004,.018,0,.313,.020,.236,cut,.0012)
    for i in range(3):
        box("Compressed signatures",.005,.0125+i*.0055,.0002,.313,.0015,.237,cream)
    box("Cloth hinge",-.157,.018,0,.036,.035,.248,tape,.005)
    box("Brass spine line",-.136,.036,0,.003,.0017,.240,"Aged brass")
    for z in (-.087,0,.087):
        profiles("Stud",[(-.155,h,z,r,r) for h,r in ((.034,.006),(.037,.006),(.039,.0045),(.0396,.002))],"High brass",12)
    for i in range(3):
        box("Index divider",.164,.015+i*.0055,-.085+i*.045,.033,.0016,.033,[green,red,cream][i])
    box("Register title mount",.015,.036,0,.212,.002,.146,tape)
    box("Printed cover label",.015,.0372,0,.202,.0016,.136,cream)
    # The evidence strip projects from the book over the desk.
    box("Thirteenth red ribbon",.067,.019,.14,.024,.0018,.089,red)
    for i in (-1,1):
        box("Worn gilt corners",.154,.035,i*.115,.023,.003,.013,"Aged brass",.001)

    asset("rollTape",44.55)
    rounded("Rubber bottom",0,0,0,.294,.167,.016,
            [(0,.006),(.002,.002),(.006,0),(.024,0),(.031,.004)],grey)
    rounded("Case split",0,.026,0,.293,.166,.016,[(0,.001),(.008,.001)],black)
    rounded("Cast aluminium shell",0,.032,0,.298,.173,.017,
            [(0,.003),(.002,0),(.022,0),(.026,.0015),(.029,.005),(.030,.009)],green)
    # Perforated loudspeaker and a narrow metal bezel.
    rounded("Speaker bezel",-.082,.061,-.012,.108,.112,.010,[(0,0),(.003,.001)],metal,3)
    rounded("Speaker recess",-.082,.0635,-.012,.103,.107,.008,[(0,0),(.0015,0)],black,2)
    for i in range(15):
        l=.084 if i in (0,14) else .095
        box("Louvre",-.082,.066,-.059+i*.0067,l,.0034,.0036,grey)
    box("Maker badge",-.084,.063,.060,.083,.0036,.019,black,.001)
    rounded("Cartridge bezel",.057,.060,-.021,.131,.098,.009,[(0,0),(.006,0),(.009,.003)],grey)
    box("Tape compartment",.057,.070,-.021,.116,.004,.082,black,.001)
    box("Cream cassette",.057,.072,-.020,.107,.003,.069,cream,.001)
    for i,x in enumerate((.032,.082)):
        radius=(.021,.014)[i]
        profiles("Coil",[(x,h,-.016,r,r) for h,r in ((.073,radius),(.075,radius),(.076,radius-.001))],tape,20)
    box("Tape window",.060,.074,-.016,.011,.002,.009,grey)
    box("Mechanical key well",.057,.062,.055,.136,.0048,.042,black,.0014)
    for sign in (-1,1):
        x=.150*sign
        tube("Handle pin",[(x*.93,.029,-.011),(x*1.072,.029,-.011)],.010,metal,12)
        box("Strap arm",sign*.158,.029,.048,.008,.018,.127,grey,.002)
    box("Carry grip",0,.029,.109,.323,.023,.017,grey,.0035)
    box("Leather grip sleeve",0,.029,.109,.204,.0265,.022,black,.004)
    profiles("Pilot bezel",[(-.019,h,.062,.005,.005) for h in (.061,.064)],metal,12)
    profiles("Red jewel",[(-.019,h,.062,r,r) for h,r in ((.063,.0038),(.065,.0038),(.067,.002))],red,10)
    t["make_tape"].transport(t)

    asset("rollTag",45.1)
    # Flattened drawstring sack. The changing cross-sections form two uneven
    # toe bulges, a pinched throat and folds that fan out from the cord.
    rows=[]
    for j,(z,w,h,amp) in enumerate([
        (-.171,.058,.031,.006),(-.157,.069,.039,.007),(-.139,.056,.035,.005),
        (-.126,.064,.039,.005),(-.099,.097,.053,.008),(-.064,.117,.065,.006),
        (-.013,.125,.073,.002),(.041,.128,.086,.003),(.087,.136,.093,.006),
        (.126,.134,.083,.007),(.151,.123,.062,.003),(.166,.103,.038,.002),(.172,.085,.021,.001)]):
        ring=[]
        for i in range(36):
            a=tau*i/36
            u=cos(a)
            v=sin(a)
            pleat=amp*sin(7*a+.32*j)*min(1,abs(v)*3)
            x=w*u+.004*sin(.36*j)+pleat*.36
            y=h*(.5+.5*v)+max(0,v)*(pleat-.014*cos(u*pi*1.8)*max(0,(j-5)/6))
            if j in (5,6,7,8) and v>.1:
                y=min(y,.076)
            ring.append((x,y,z+.0035*cos(a*3+j*.27)))
        rows.append(ring)
    loft("Gathered cotton and shoe tips",rows,cloth)
    # Cord, knot and returning loops laid over the gathered neck.
    for sign in (-1,1):
        pts=[(sign*(.051+.051*sin(a)),.018+.007*cos(a),-.14-.073*sin(a/2)) for a in [k*pi/14 for k in range(15)]]
        tube("Braided cotton loop",pts,.0035,cord,8)
        tube("Return cord",[pts[-1],(sign*.034,.027,-.20),(sign*.018,.033,-.181),(sign*.014,.034,-.147)],.0034,cord,8)
        tube("Side gusset",[row[0 if sign>0 else 18] for row in rows[2:]],.0032,facing,6)
        tube("Woven piping",[row[3 if sign>0 else 15] for row in rows[4:-1]],.0023,cord,6)
    tube("Drawstring",[(-.053,.027,-.137),(-.033,.036,-.137),(0,.043,-.137),(.032,.036,-.137),(.052,.026,-.137)],.0041,cord,8)
    t["oval"]("Knot",.001,.041,-.139,.010,.008,.010,cream,10)
    box("Name pocket",0,.075,.033,.16,.006,.081,facing,.0025)
    box("Stitched canvas label",0,.078,.033,.151,.0028,.072,cream,.001)
    for x in (-.064,.064):
        for i in range(4):
            box("Frayed stitches",x,.0795,.009+i*.016,.0015,.0019,.008,cut)

    asset("nightLog",45.65)
    # Left-handed helical wire, worn book cloth and an exposed stack of
    # carbon copies. Keep a clear centre for the dated loan table.
    rounded("Patrol log cloth",0,0,0,.34,.269,.012,
            [(0,.002),(.002,0),(.009,0),(.011,.003)],facing)
    rounded("Night shift page block",.004,.009,0,.319,.245,.007,
            [(0,.001),(.017,0),(.018,.001)],cut)
    for i in range(3):
        box("Copy edges",.004,.012+i*.005,0,.321,.0016,.246,cream)
    box("Carbon paper",.004,.025,0,.321,.003,.248,grey)
    box("Carbon copy sheet",.004,.0275,0,.32,.003,.245,cream,.0011)
    box("Book marker",.086,.020,.139,.022,.002,.079,red)
    for sign in (-1,1):
        box("Corner plate",.155,.011,.128*sign,.025,.004,.009,"Aged brass",.0014)
    for i in range(9):
        z=-.103+.025*i
        profiles("Reinforced ring",[(-.137,h,z,r,r) for h,r in
                 ((.028,.006),(.030,.006),(.031,.004))],"Aged brass",12)
        pts=[]
        for j in range(17):
            a=-.65+4.36*j/16
            pts.append((-.159+.024*cos(a),.023+.019*sin(a),z+.003*j/16))
        tube("Brass C ring",pts,.0021,metal,6)
    # Two exposed index flags just outside the printed sheet.
    for i in (0,1):
        box("Catalog flag",.16,.015+i*.005,-.072+.041*i,.041,.002,.03,(green,red)[i])

    asset("dutySlip",46.22)
    # A paper bundle folded once. The turned corner and the clip cross the
    # print margins; nothing is suspended above the desktop.
    box("Backing sheet",0,.0016,0,.327,.0032,.235,cut)
    box("Ink stained fold",.002,.0036,-.002,.322,.002,.235,tape)
    box("Folded slip",-.001,.0058,0,.324,.0038,.233,cream,.0012)
    for sign in (-1,1):
        # angular fold with genuine paper thickness
        pts=[(-.164,.006,-.116),(-.108,.007,-.116),(-.164,.007,-.067)]
        if sign>0:
            pts=[(.161,.007,.116),(.161,.007,.081),(.117,.007,.116)]
        pts[0]=(pts[0][0]-.006*sign,.022,pts[0][2]-.009*sign)
        loft("Raised corners",[pts,[(x,y+.001,z) for x,y,z in pts]],cut if sign>0 else cream)
    # A continuous clip returning to the underside of the folded slip.
    wire=[(-.081,.0065,-.097),(-.081,.011,-.114),(-.084,.012,-.121),(-.09,.012,-.124),
          (-.096,.012,-.121),(-.099,.011,-.114),(-.099,.010,-.06),(-.097,.010,-.055),
          (-.091,.010,-.052),(-.086,.010,-.054),(-.0845,.010,-.060),(-.0845,.010,-.098)]
    tube("Oxidised paper clip",wire,.00175,"Aged brass",8)
