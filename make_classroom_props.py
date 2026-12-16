"""Editable still-life props. Local X is right, Y up, Z toward the player."""
from math import cos, sin, pi, tau, exp
from mathutils import Vector
from make_curved_props import pressing, perimeter, sweep


def classroom(tools):
    materials = {
        "Walnut veneer": ("75432c", 2), "Dark mahogany": ("4e3027", 2),
        "Piano lacquer": ("292424", 3), "Bronze reveal": ("9e7848", 3),
        "Nickel trim": ("b7bcaf", 3), "Dull nickel": ("7f8984", 3),
        "Faded enamel": ("c9cbb8", 3), "Microscope green": ("54716b", 3),
        "Blued steel": ("384648", 3), "Radio cloth": ("292e2e", 9),
        "Shadowed recess": ("1e2524", 10), "Rubber foot": ("272929", 9),
        "Oxblood paint": ("923c32", 4), "Optical glass": ("57797c", 6),
        "Flamed boxwood": ("99683f", 2), "Case leather": ("795640", 9),
        "Gypsum": ("d4d1bd", 0), "Chisel shadow": ("aba996", 0),
        "Cast relief": ("bfbdaa", 0), "Cast eyelid": ("c8c4af", 0),
    }
    tools["MATERIALS"].update(materials)
    asset, box, tube = (tools[k] for k in ("asset", "box", "tube"))
    loft, oval, profiles = (tools[k] for k in ("loft", "oval", "profiles"))
    dark, steel, brass = "Shadowed recess", "Blued steel", "Bronze reveal"
    chrome, nickel, offwhite = "Nickel trim", "Dull nickel", "Faded enamel"
    nut, green = "Walnut veneer", "Microscope green"

    def dial(label, x, y, z, rings, mat, n=16):
        n=max(28 if max(r for _,r in rings)>.045 else 16,n)
        return loft(label, [[(x+r*cos(i*tau/n), y+r*sin(i*tau/n), z+a)
                             for i in range(n)] for a,r in rings], mat)

    def lathe(label,x,y,z,rings,mat,n=16):
        return profiles(label,[(x,y+h,z,r,r) for h,r in rings],mat,max(n,20 if rings[0][1]>.03 else 12))

    def stamp(name,x,y,z,w,h,d,r,b,mat):
        return pressing(loft,name,x,y,z,w,h,d,r,b,mat)

    # An open-frame mahogany pendulum metronome. The inset scale is printed
    # in the game so its lettering stays sharp on the sloped plane.
    asset("pendulum", 6.71)
    for x in (-.084,.084):
        for z in (-.067,.067):
            lathe("Felt pad",x,0,z,[(0,.013),(.013,.014)],"Rubber foot",8)
    stamp("Plinth",0,.031,0,.218,.042,.182,.027,.009,"Dark mahogany")
    stamp("Pinstripe",0,.049,0,.215,.004,.179,.025,.0014,brass)
    stamp("Base moulding",0,.057,0,.203,.014,.168,.021,.005,nut)

    def taper(name,y0,y1,w0,w1,z0,z1,t0,t1,mat,x0=0,x1=0):
        return loft(name,[[(x+i,y,z+j) for i,j in perimeter(w,t,.018 if w>.045 else .005,4)]
                          for x,y,w,z,t in [(x0,y0,w0,z0,t0),(x1,y1,w1,z1,t1)]],mat)
    taper("Resonant case",.063,.387,.191,.068,-.010,-.007,.144,.049,nut)
    taper("Recessed timing track",.068,.385,.139,.033,.063,.019,.007,.005,dark)
    for s in (-1,1):
        taper("Bevelled stile",.059,.389,.021,.014,.070,.022,.027,.015,nut,.082*s,.026*s)
        tube("Boxwood inlay",[(.078*s,.067,.083),(.026*s,.386,.029)],.0016,brass,8)
    stamp("Crown",0,.389,0,.074,.015,.068,.013,.006,"Dark mahogany")
    lathe("Winding finial",0,.395,0,[(0,.011),(.005,.010),(.009,.006),(.018,.012),(.022,.009)],brass)
    tube("Pendulum rod",[(0,.083,.088),(-.034,.37,.047)],.0045,chrome,8)
    dial("Tempo bearing",0,.088,.069,[(0,.015),(.024,.015),(.029,.012)],brass)
    dial("Bearing screw",0,.088,.097,[(0,.007),(.004,.006)],dark,8)
    box("Sliding weight",-.018,.239,.067,.048,.037,.024,brass,.004)
    for j in range(3):
        box("Slider rib",-.018,.232+j*.005,.079,.039,.0018,.0022,"High brass")
    tube("Winding key stem",[(.082,.094,0),(.126,.094,0)],.005,brass)
    box("Winding key",.125,.094,0,.009,.044,.013,brass,.002)

    # First aid tin with a rolled rim, lifting handle, hasps and rear hinges.
    asset("firstAid", 7.22)
    stamp("Enamel body",0,.089,0,.447,.178,.299,.049,.024,offwhite)
    stamp("Lower seam",0,.009,0,.451,.015,.304,.049,.006,green)
    stamp("Lid gasket",0,.166,0,.453,.012,.306,.047,.004,steel)
    stamp("Domed lid",0,.190,0,.463,.042,.313,.051,.020,offwhite)
    stamp("Rolled lip",0,.174,0,.466,.009,.316,.051,.004,chrome)
    # Painted inset stripes follow the round profile of the lid.
    stamp("Inset lip",0,.210,0,.414,.005,.259,.043,.002,green)
    stamp("Recessed lid panel",0,.212,0,.406,.005,.251,.039,.002,offwhite)
    for x in (-.155,.155):
        box("Hinge plate",x,.149,-.152,.068,.058,.009,nickel,.002)
        tube("Lid hinge",[(x-.039,.165,-.159),(x+.039,.165,-.159)],.009,chrome,8)
        box("Hasp plate",x,.146,.153,.049,.091,.009,nickel,.004)
        box("Spring clip",x,.148,.164,.033,.068,.012,chrome,.003)
        box("Lift tab",x,.122,.172,.037,.014,.011,nickel,.002)
        dial("Latch rivet",x,.177,.169,[(0,.005),(.005,.004)],dark,8)
    for x in (-.096,.096):
        box("Handle foot",x,.2195,-.037,.044,.011,.034,nickel,.003)
        tube("Handle eye",[(x,.217,-.037),(x,.245,-.037)],.011,chrome,8)
    grip=[(-.104,.236,-.037),(-.102,.257,-.037),(-.094,.27,-.037),(-.078,.277,-.037),
          (-.048,.279,-.037),(.048,.279,-.037),(.078,.277,-.037),(.094,.27,-.037),
          (.102,.257,-.037),(.104,.236,-.037)]
    sweep(loft,"Carrying grip",grip,[.010,.012,.013,.015,.016,.016,.015,.013,.012,.010],"Case leather",16)
    for x in (-.086,.086):
        dial("Leather stud",x,.275,-.026,[(0,.005),(.003,.004)],brass,10)

    # Bakelite console and desk microphone. Panel scales, lettering and the
    # repeating controls are instanced by the room builder on these surfaces.
    asset("paConsole",8.69)
    for s in (-1,1):
        box("Desk skid",s*.82,.013,-.009,.129,.026,.641,"Rubber foot",.005)
        # One bent side panel. Its swept profile runs from the meter bridge
        # down to a round front corner and a low palm rest.
        side=[(-.39,.048),(-.386,.030),(-.373,.019),(-.354,.015),(.313,.015),
              (.342,.021),(.363,.039),(.37,.06),(.37,.128),(.362,.154),(.344,.17),
              (.316,.177),(.006,.177),(-.042,.188),(-.083,.218),(-.104,.264),
              (-.117,.416),(-.123,.449),(-.14,.481),(-.168,.496),(-.193,.501),
              (-.337,.501),(-.364,.494),(-.382,.474),(-.39,.45)]
        loft("Sculpted walnut cheeks",[[(x*s,y,z) for z,y in side] for x in (1.009,1.078)],nut,.007)
        path=[(1.08*s,y*.92+.009,z*.94) for z,y in side[5:24]]
        sweep(loft,"Side inlay",path,.003,brass,8)
    box("Fader chassis",0,.085,0,2.052,.125,.709,steel,.029)
    box("Fascia bead",0,.124,.354,2.013,.017,.009,nickel,.002)
    box("Slotted panel",0,.148,.084,2.022,.013,.505,"Bakelite",.003)
    box("Bridge",0,.312,-.26,2.039,.353,.24,steel,.034)
    box("Meter frame",0,.320,-.133,2.01,.292,.022,"Bakelite",.009)
    box("Bridge trim",0,.481,-.136,2.016,.009,.018,chrome)
    box("Speaker bevel",-.817,.32,-.117,.336,.264,.027,nickel,.009)
    box("Speaker gauze",-.817,.32,-.100,.316,.24,.012,"Radio cloth")
    for j in range(10):
        box("Speaker louvre",-.817,.225+j*.021,-.092,.304,.007,.013,steel)
    for i in range(4):
        x=-.516+i*.243
        box("VU housing",x,.336,-.1,.229,.20,.054,dark,.022)
        box("VU inner lip",x,.345,-.073,.208,.142,.012,brass,.005)
        dial("Trim screw",x,.255,-.074,[(0,.008),(.005,.007)],nickel,10)
        box("Calibration slot",x,.255,-.068,.011,.002,.003,dark)
    box("Reproducer",.660,.324,-.098,.639,.258,.065,dark,.01)
    box("Transport plate",.660,.333,-.064,.607,.231,.019,"Dull nickel",.004)
    for x in (.512,.802):
        dial("Tape pack",x,.342,-.06,[(0,.103),(.028,.103)],"Dark mahogany",24)
        dial("Spool",x,.342,-.034,[(0,.111),(.011,.111),(.016,.105)],chrome,24)
        dial("Spindle",x,.342,-.020,[(0,.031),(.012,.030),(.016,.023)],dark)
        dial("Spindle nut",x,.342,-.006,[(0,.013),(.009,.012)],brass,8)
    box("Playback head",.659,.242,-.031,.115,.046,.046,steel,.006)
    for x in (.584,.734):
        dial("Pinch roller",x,.223,-.058,[(0,.022),(.048,.021)],dark)
    tube("Quarter inch tape",[(.414,.341,-.037),(.574,.209,-.037),(.746,.209,-.037),
         (.902,.341,-.037)],.004,"Dark mahogany",4)
    lathe("Microphone base",-.801,.153,.135,[(0,.116),(.018,.119),(.034,.111),(.052,.045),(.071,.042)],dark,18)
    lathe("Base collar",-.801,.218,.135,[(0,.033),(.039,.028),(.043,.021)],chrome)
    stem=[(-.801,.249,.135),(-.810,.454,.125),(-.808,.50,.126),(-.802,.537,.137),
          (-.790,.568,.154),(-.767,.59,.171),(-.74,.603,.203),(-.719,.608,.245)]
    sweep(loft,"Flexible gooseneck",stem,.014,nickel,14)
    for i in range(8):
        lathe("Flex ring",-.804-i*.0006,.345+i*.017,.13-i*.0008,[(0,.015),(.005,.015)],steel,8)
    x,y,z=-.716,.611,.226
    dial("Carbon mic",x,y,z,[(0,.027),(.064,.049),(.097,.051)],steel,16)
    dial("Mic collar",x,y,z,[(.062,.052),(.079,.053)],chrome,16)
    dial("Wire head",x,y,z,[(.085,.049),(.091,.059),(.106,.066),(.138,.07),(.162,.067),
        (.183,.059),(.198,.046),(.21,.028),(.214,.014),(.215,.006)],"Radio cloth",32)
    dial("Grille ring",x,y,z,[(.114,.069),(.115,.072),(.123,.072),(.125,.069)],nickel,28)
    for dx in (-.042,-.021,0,.021,.042):
        ry=(.073**2-dx**2)**.5
        arc=[(x+dx,y-ry*cos(a*pi/16),z+.141+ry*1.045*sin(a*pi/16)) for a in range(17)]
        sweep(loft,"Grille brace",arc,.0017,nickel,6)
    # Cross-wires sit on the inside of the thicker vertical braces. The
    # shorter ends tuck into the cloth rather than meeting on tangent faces.
    for dy in (-.052,-.034,-.017,0,.017,.034,.052):
        r=(.0719**2-dy**2)**.5
        arch=[(x-r*cos(t),y+dy,z+.141+r*1.043*sin(t)) for t in (a*pi/20 for a in range(21))]
        sweep(loft,"Grille wire",arch,.00092,steel,8)

    # A cast iron C-arm microscope, with a mirror, rotating nosepiece and a
    # slightly raked eyepiece. The focus wheels are visible from either side.
    asset("microscope",10.19)
    for x in (-.113,.113):
        for z in (-.124,.157):
            lathe("Rubber mounting",x,0,z,[(0,.021),(.021,.025)],dark,8)
    # Rounded toes on a horseshoe casting, with a rolled inner opening.
    foot=[(-.164,.175),(-.164,-.058)]
    foot.extend((-.164*cos(i*pi/20),-.058-.125*sin(i*pi/20)) for i in range(1,11))
    foot.extend([(-x,z) for x,z in reversed(foot[:-1])])
    foot.extend((.118+.046*cos(i*pi/12),.175+.046*sin(i*pi/12)) for i in range(1,13))
    foot.extend((.072*cos(i*pi/14),.061-.075*sin(i*pi/14)) for i in range(15))
    foot.extend((-.118+.046*cos(i*pi/12),.175+.046*sin(i*pi/12)) for i in range(12))
    loft("Horseshoe foot",[[(x*s,y,z*s) for x,z in foot] for s,y in
         [(.978,.016),(1,.021),(1,.048),(.986,.056),(.957,.064),(.915,.069)]],green)
    stamp("Heel",0,.095,-.079,.147,.064,.116,.027,.014,green)
    tube("Tilt trunnion",[(-.088,.127,-.091),(.088,.127,-.091)],.046,steel,24)
    arm=[(0,.123,-.092),(0,.165,-.162),(0,.208,-.195),(0,.257,-.212),(0,.319,-.216),
         (0,.369,-.208),(0,.409,-.191),(0,.444,-.166),(0,.464,-.137),(0,.475,-.102),
         (0,.478,-.066),(0,.472,-.027),(0,.465,.012),(0,.462,.06)]
    sweep(loft,"Cast swan neck",arm,[.043,.046,.045,.043,.042,.041,.041,.041,.041,.042,.043,.042,.043,.043],green,20)
    for s in (-1,1):
        sweep(loft,"Cast moulding",[(s*.0437,y,z) for _,y,z in arm[1:-1]],.004,nickel,8)
    for s in (-1,1):
        def wheel(label,x,y,z,r,l,mat,n=14):
            return tube(label,[(x*s,y,z),((x+l)*s,y,z)],r,mat,n)
        wheel("Tilt screw",.085,.127,-.091,.032,.012,brass,8)
        wheel("Focus bearing",.039,.452,-.058,.034,.027,nickel)
        wheel("Coarse focus",.063,.452,-.058,.055,.034,dark,18)
        wheel("Fine focus",.096,.452,-.058,.026,.019,chrome)
        wheel("Central boss",.114,.452,-.058,.012,.004,brass)
    tube("Mirror bracket",[(-.097,.122,.085),(.097,.122,.085)],.005,chrome,6)
    box("Stage carrier",0,.231,-.111,.094,.039,.175,steel,.004)
    stamp("Stage",0,.267,.057,.28,.036,.234,.026,.006,dark)
    box("Slide glass",0,.288,.066,.164,.005,.055,"Optical glass")
    for s in (-1,1):
        box("Spring clip",s*.066,.292,.025,.016,.004,.127,chrome)
        lathe("Spring screw",s*.066,.284,-.032,[(0,.009),(.018,.009)],brass,8)
    lathe("Iris diaphragm",0,.253,.066,[(-.049,.038),(-.037,.053),(0,.053)],nickel)
    tube("Mirror stem",[(0,.102,-.076),(0,.122,.085)],.009,nickel,8)
    tube("Substage mirror",[(0,.115,.079),(0,.124,.088),(0,.127,.091),(0,.128,.092)],
         [.065,.071,.071,.069],chrome,36)
    tube("Silvering",[(0,.127,.091),(0,.129,.093)],.064,"Optical glass",36)
    lathe("Objective turret",0,.39,.066,[(0,.068),(.014,.071),(.022,.056),(.05,.042)],nickel,16)
    for j in range(3):
        a=j*tau/3+.75
        def barrel(h):
            return ((.041+h*.37)*cos(a),.396-h,.066+(.041+h*.37)*sin(a))
        tube("Objective barrel",[barrel(0),barrel(.014),barrel(.041),barrel(.052),barrel(.067)],
             [.018,.023,.022,.014,.014],chrome,10)
        tube("Objective band",[barrel(.024),barrel(.033)],.023,["Oxblood paint",brass,green][j],10)
        tube("Front element",[barrel(.066),barrel(.072)],.013,dark,10)
    lathe("Body tube",0,.427,.066,[(0,.046),(.004,.055),(.011,.06),(.02,.062),
          (.093,.062),(.108,.059),(.12,.052),(.134,.042),(.142,.031)],green,32)
    lathe("Brass objective seat",0,.447,.066,[(0,.063),(.007,.063)],brass,28)
    lathe("Housing stripe",0,.52,.066,[(0,.063),(.003,.063)],chrome,28)
    def lens(h):return (.42*h,.542+.83*h,.065+.37*h)
    for a,b,r,mat in [(0,.143,.036,steel),(.139,.186,.029,chrome),(.181,.237,.031,dark),
                      (.223,.25,.045,"Rubber foot"),(.248,.252,.027,"Optical glass")]:
        tube("Eyepiece",[lens(a),lens(a+.0008),lens(b-.0008),lens(b)],[r*.94,r,r,.94*r],mat,24)

    # Gypsum drawing model. Shape the features in transverse sections of one
    # closed head; the eyes are carved, not painted on a sphere.
    asset("plasterStudy",10.97)
    plaster,relief,shade="Gypsum","Cast relief","Chisel shadow"
    lathe("Turned socle",0,0,0,[(0,.144),(.018,.15),(.03,.143),(.034,.125),
          (.049,.106),(.063,.104),(.071,.116),(.082,.118)],relief,28)
    profiles("Draped shoulders",[(0,.065,0,.205,.120),(0,.101,0,.227,.124),(.002,.22,0,.332,.137),
             (0,.272,0,.314,.143),(0,.339,-.005,.172,.116),(.012,.398,-.013,.103,.098),
             (.019,.518,-.029,.093,.106)],plaster,22)
    for s in (-1,1):
        tube("Clavicle",[(s*.006,.295,.127),(s*.113,.333,.083),(s*.194,.311,.065)],[.008,.011,.005],relief,6)
    rings=[]
    def shape(x,y,cx,cy,rx,ry):
        return exp(-((x-cx)/rx)**2-((y-cy)/ry)**2)
    rows=[(.407,.047,.079,.056),(.427,.076,.110,.05),(.454,.093,.126,.032),
          (.505,.114,.144,.014),(.57,.144,.160,.002),(.648,.144,.156,-.001),
          (.703,.142,.165,-.012),(.781,.108,.129,-.021),(.824,.037,.075,-.032)]
    for j in range(37):
        y=.407+.417*(.5-.5*cos(j*pi/36))
        a,b=next((a,b) for a,b in zip(rows,rows[1:]) if a[0]<=y<=b[0]+.00001)
        rx,rz,cz=[a[k]+(b[k]-a[k])*(y-a[0])/(b[0]-a[0]) for k in (1,2,3)]
        ring=[]
        for i in range(48):
            angle=tau*i/48
            x=rx*sin(angle)
            z=cz+rz*cos(angle)
            if cos(angle)>.0:
                z+=.022*shape(abs(x),y,.059,.636,.052,.016)
                z-=.021*shape(abs(x),y,.057,.595,.036,.024)
                z+=.020*shape(abs(x),y,.071,.557,.044,.034)
                z+=.023*shape(x,y,0,.58,.025,.054)+.030*shape(x,y,0,.54,.026,.022)
                z+=.015*shape(abs(x),y,.018,.536,.018,.019)
                z+=.013*shape(x,y,0,.481,.052,.024)+.008*shape(x,y,0,.433,.042,.018)
            ring.append((x,y,z))
        rings.append(ring)
    loft("Cast head",rings,plaster)
    for s in (-1,1):
        oval("Sculpted ear",s*.141,.567,-.006,.023,.048,.032,relief)
        oval("Blank eye",s*.054,.593,.142,.030,.012,.010,relief)
        tube("Upper lid",[(s*.021,.590,.157),(s*.041,.606,.156),(s*.061,.607,.147),
             (s*.083,.596,.127),(s*.095,.590,.111)],[.004,.008,.009,.007,.003],"Cast eyelid",8)
        tube("Lower rim",[(s*.026,.589,.155),(s*.050,.582,.151),(s*.082,.594,.127)],.004,shade,6)
        tube("Upper lip",[(0,.493,.177),(s*.014,.495,.178),(s*.044,.487,.159)],[.006,.007,.002],relief,7)
        oval("Nostril",s*.016,.527,.187,.008,.004,.006,shade,8)
    tube("Lip crease",[(-.041,.485,.159),(0,.485,.18),(.041,.485,.159)],.003,shade,6)
    oval("Lower lip",0,.478,.174,.041,.007,.008,relief)
    oval("Crown",0,.726,-.025,.158,.136,.18,relief,20)
    for i in range(16):
        a=(i+.15)*tau/16
        tip=.677+.025*sin(4*a)-.068*(1-cos(a))
        pts=[(.065*sin(a-.53),.827,-.028+.078*cos(a-.53)),
             (.128*sin(a-.22),.79+.011*sin(a*6),-.022+.146*cos(a-.22)),
             (.146*sin(a+.08),.743-.032*(1-cos(a)),-.014+.164*cos(a+.08)),
             (.143*sin(a+.16),tip+.024,-.016+.153*cos(a+.16)),
             (.127*sin(a+.045),tip,-.008+.138*cos(a+.045))]
        # Transport the section through the bend without rolling at the crown.
        # Subdivide the crest and ends so the silhouette follows the wave.
        curve=[Vector((*p,r)) for p,r in zip(pts,(.022,.034,.033,.021,.009))]
        curve=[curve[0]]+[p.lerp(q,t) for p,q in zip(curve,curve[1:]) for t in (.25,.75)]+[curve[-1]]
        points=[p.xyz for p in curve]
        rings=[]
        across=Vector((cos(a),0,-sin(a)))
        for j,centre in enumerate(points):
            radius=curve[j].w
            tangent=(points[min(len(points)-1,j+1)]-points[max(0,j-1)]).normalized()
            outward=tangent.cross(across).normalized()
            across=outward.cross(tangent)
            rings.append([tuple(centre+radius*(across*cos(k*tau/9)+outward*sin(k*tau/9))) for k in range(9)])
        loft("Carved wave",rings,plaster if i%3 else relief)
        # Carved spiral locks wrap around the head in a local tangent plane.
        for layer in range(2):
            c=a+layer*.185
            radial=Vector((sin(c),0,cos(c)))
            horizontal=Vector((cos(c),0,-sin(c)))
            center=Vector((0,tip+.03+layer*.076,-.019))+radial*(.158-.019*layer)
            curl=[]
            for k in range(14):
                v=k/13
                ang=6.55*v+.72*sin(c*5)
                r=.041*(1-.82*v)
                q=center+horizontal*(r*cos(ang))+Vector((0,r*sin(ang),0))+radial*(.014*sin(pi*v))
                curl.append(tuple(q))
            sweep(loft,"Gypsum curl",curl,[.009+.009*sin(k*pi/13) for k in range(14)],plaster,7)
