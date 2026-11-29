"""The music-room accompanist. All dimensions are in the game's Y-up metres."""
from math import cos, sin, sqrt, tau

from mathutils import Vector


def pianist(tools):
    tools["asset"]("pianist", 6.0)
    tools["MATERIALS"].update({
        "Pressed school serge": ("434953", 9),
        "Concert skirt": ("383941", 9),
        "Uniform folds": ("50545b", 9),
        "Smoke-stained collar": ("c6c1a6", 9),
        "Recital ribbon": ("74504a", 9),
        "Faded music club felt": ("64575c", 9),
        "Tarnished music pin": ("b09a72", 3),
        "Dusty stockings": ("636763", 9),
        "Cracked shoe leather": ("363833", 10),
        "Ash skin": ("a1a1b4", 0),
        "Cold knuckles": ("b8b7c8", 0),
        "Wasted cheek": ("817f94", 0),
        "Under-eye shadow": ("656174", 0),
        "Unlit socket": ("2d2933", 0),
        "Clouded eye": ("d5d2b8", 22),
        "Soot-black hair": ("25292b", 10),
        "Hair ridges": ("34383a", 10),
    })
    loft, mesh = tools["loft"], tools["mesh"]
    oval, tube, profiles = tools["oval"], tools["tube"], tools["profiles"]

    for sign in (-1, 1):
        # One heel has slid behind the other. The feet still carry the body's weight.
        x = sign * .080
        z = -.084 if sign < 0 else .045
        profiles("Scuffed school loafer", [
            (x,.000,z+.048,.047,.105), (x,.018,z+.048,.053,.114),
            (x,.047,z+.053,.053,.108), (x,.076,z+.017,.044,.077),
            (x,.085,z-.003,.036,.048)], "Cracked shoe leather")
        profiles("Worn stocking", [
            (x,.055,z-.003,.032,.038), (x,.133,z,.033,.040),
            (x+sign*.010,.315,z-.016,.047,.053),
            (x+sign*.013,.456,z+.009,.043,.049),
            (x+sign*.002,.566,z+.002,.048,.050),
            (x,.710,z-.006,.045,.044)], "Dusty stockings", 10)

    # The box pleats and their broken hem read even when the figure is backlit.
    skirt = []
    for y, width, depth, fold in [(.475,.218,.157,.020),(.51,.215,.155,.020),
                                  (.79,.187,.144,.014),(.99,.145,.119,.005),
                                  (1.055,.122,.103,.002)]:
        row = []
        for i in range(32):
            a = i*tau/32
            crease = fold * (1 if i % 4 in (1,2) else -.65)
            hem = (.035*sin(a-.35) + .010*cos(8*a)) if y < .6 else 0
            row.append((-.018+(width+crease)*cos(a), y+hem, -.013+(depth+crease)*sin(a)))
        skirt.append(row)
    loft("Concert skirt with pressed pleats", skirt, "Concert skirt")
    torso = []
    for y,w,d,lean in [(.938,.149,.111,-.018),(1.01,.158,.115,-.014),
                        (1.16,.135,.103,-.012),(1.31,.161,.117,-.004),
                        (1.413,.188,.122,.002),(1.463,.151,.091,.017),
                        (1.493,.064,.057,.028)]:
        torso.append([(lean+w*cos(a*tau/16),y-.031*cos(a*tau/16),
                       .010+d*sin(a*tau/16)) for a in range(16)])
    loft("Sloping uniform shoulders", torso, "Pressed school serge")

    def appliqué(name, outline, thickness, mat):
        """A folded patch with a back embedded in the garment."""
        loft(name, [[(x,y,z-thickness) for x,y,z in outline], outline], mat)

    # Fold each collar over the convex breast, including a raised central ridge.
    def collar(name, corners, ridge):
        back=[(x,y,z-.032) for x,y,z in corners]
        faces=[(3,2,1,0)]
        for i in range(4):
            j=(i+1)%4
            faces.extend([(i,j,4+j,4+i),(4+i,4+j,8)])
        mesh(name,back+corners+[ridge],faces,"Smoke-stained collar")

    collar("Left starched collar", [(-.110,1.456,.111),(.005,1.466,.130),
           (.021,1.394,.148),(-.046,1.363,.144)],(-.048,1.412,.153))
    collar("Right starched collar", [(.033,1.464,.128),(.130,1.422,.110),
           (.094,1.350,.139),(.020,1.393,.145)],(.073,1.406,.148))
    appliqué("Narrow recital ribbon", [(.005,1.402,.136),(.030,1.402,.137),
            (.021,1.364,.141),(.037,1.283,.127),(.008,1.254,.128),
            (-.008,1.286,.136),(.003,1.366,.141)],.019,"Recital ribbon")
    appliqué("Faded name strip", [(-.142,1.330,.098),(-.077,1.336,.119),
            (-.080,1.353,.121),(-.143,1.345,.093)],.020,"Hem")
    # A brass eighth-note pin on the faded shield of the school music club.
    def badge_surface(points, offset):
        return [(.099+x,1.293+y,.113-.59*x+.04*y+offset) for x,y in points]

    shield=[(-.024,.021),(.020,.023),(.022,-.002),(.011,-.017),
            (-.002,-.026),(-.020,-.014)]
    appliqué("Music club shield",badge_surface(shield,0),.019,"Faded music club felt")
    note=[(-.010,-.014),(-.016,-.011),(-.016,-.006),(-.012,-.002),
          (-.005,-.001),(-.005,.016),(.010,.011),(.013,.003),
          (.008,.006),(.000,.009),(.000,-.007),(-.003,-.012)]
    appliqué("Tarnished eighth-note pin",badge_surface(note,.0025),.011,
             "Tarnished music pin")

    # The left hand is still holding a chord in the air; the right hand hangs.
    for hanging in (False, True):
        if hanging:
            sleeve=[(.150,1.388,.012),(.212,1.320,.004),(.245,1.035,-.018),
                    (.263,.901,.009),(.300,.764,.038)]
            wrist=(.305,.748,.042)
            palm=(.312,.701,.054)
        else:
            sleeve=[(-.146,1.443,.005),(-.226,1.353,-.008),(-.288,1.136,.018),
                    (-.306,1.203,.115),(-.327,1.325,.231)]
            wrist=(-.332,1.331,.237)
            palm=(-.345,1.313,.300)
        tube("Uniform sleeve",sleeve,[.070,.072,.049,.046,.054],"Pressed school serge",9)
        before = sleeve[-2]
        cuff_start = tuple(a*.16+b*.84 for a,b in zip(before,wrist))
        tube("Exposed shirt cuff",[cuff_start,wrist],[.043,.040],"Smoke-stained collar",9)
        tube("Wrist tendon",[wrist,palm],[.029,.025],"Ash skin",8)
        x,y,z = palm
        oval("Pianist palm",x,y,z,.039,.054 if hanging else .024,
             .026 if hanging else .046,"Ash skin",10)
        for finger,(spread,length) in enumerate([(-.030,.090),(-.010,.122),(.010,.114),(.029,.081)]):
            curl = (.016,.003,-.010,.020)[finger]
            if hanging:
                joints=[(x+spread,y-.026,z+.004),
                        (x+1.15*spread,y-.028-length*.63,z+.014),
                        (x+1.22*spread,y-.026-length,z+.031+curl)]
            else:
                joints=[(x+spread,y+.005,z+.024),
                        (x+spread*1.46,y+.022+curl,z+.058+length*.23),
                        (x+spread*1.61,y-.028-curl*.7,z+.074+length*.30)]
            # Each bent finger lies almost in the YZ plane. Use one stable frame
            # along its entire length, including the forward-pointing knuckle.
            pts=[Vector(p) for p in joints]
            rings=[]
            for i,(point,rad) in enumerate(zip(pts,(.009,.008,.0045))):
                d=(pts[min(2,i+1)]-pts[max(0,i-1)]).normalized()
                u=d.cross(Vector((1,0,0))).normalized()
                v=d.cross(u)
                rings.append([tuple(point+rad*(u*cos(k*tau/6)+v*sin(k*tau/6))) for k in range(6)])
            digit=loft("Long piano finger",rings,"Cold knuckles")
            if not hanging:
                digit["pianist_joint"]=3
        side = -1 if hanging else 1
        tube("Folded thumb",[(x+side*.026,y,z),(x+side*.063,y-.028,z+.031),
             (x+side*.053,y-.055,z+.047)],[.013,.011,.006],"Ash skin",7)
        # The hanging sleeve has one frayed pennant still sewn to the seam.
        if hanging:
            tube("Loose strand of serge",[(.315,.797,.005),(.342,.740,.017),
                 (.349,.691,.027)],[.014,.009,.0026],"Uniform folds",5)

    neck=tube("Neck with forward cant",[(.021,1.434,.031),(.034,1.504,.047),
         (.069,1.565,.082),(.080,1.609,.091)],
         [.056,.048,.046,.061],"Ash skin",12)
    neck["pianist_joint"]=1
    body=set(tools["collection"].objects)

    # Work in the skull's own coordinates so eyes, hair and jaw share one cant.
    def head(p):
        x,y,z=p
        yaw=.14
        xx=x*cos(yaw)+z*sin(yaw)
        zz=z*cos(yaw)-x*sin(yaw)
        cant=.43
        return (.118+xx*cos(cant)+y*sin(cant),1.695-xx*sin(cant)+y*cos(cant),.097+zz)

    # Cut the mouth into the face. Its inner rim shares the outer lip's edges;
    # the lower jaw drags to one side and the cheek collapses below the orbit.
    levels=[(-.150,.030,.038,.035),(-.133,.051,.057,.033),
            (-.104,.066,.073,.025),(-.084,.074,.077,.024),
            (-.064,.079,.079,.024),(-.042,.085,.084,.020),
            (-.010,.097,.096,.008),(.018,.101,.093,.007),
            (.047,.100,.094,.004),(.085,.098,.100,.001),
            (.127,.079,.085,-.003),(.148,.034,.045,-.006)]
    sides=24
    verts=[]
    for row,(y,rx,rz,offset) in enumerate(levels):
        for i in range(sides):
            u,v=cos(i*tau/sides),sin(i*tau/sides)
            x=rx*u+.022*min(1,max(0,(-.053-y)/.084))
            z=offset+rz*v
            cheek=max(0,1-abs(u+.60)/.46)*max(0,1-abs(y+.037)/.049)
            z-=.023*cheek*max(0,v)
            h=y
            if row in (2,3,4) and 4<=i<=8:
                spread=(1-abs(i-6)/2)**.72
                h=-.081+.015*u+(y+.084)*(.24+.76*spread)
                if row==2:
                    x+=.004*spread
            verts.append((x,h,z))
    faces=[tuple(reversed(range(sides)))]
    cheek_faces=set()
    for row in range(len(levels)-1):
        for i in range(sides):
            if row in (2,3) and 4<=i<8:
                continue
            j=(i+1)%sides
            quad=(row*sides+i,row*sides+j,(row+1)*sides+j,(row+1)*sides+i)
            faces.append(quad)
            if (row==5 and i in (8,9)) or (row==4 and i==8):
                cheek_faces.add(frozenset(quad))
    top=(len(levels)-1)*sides
    faces.append(tuple(top+i for i in range(sides)))
    lip=[2*sides+i for i in range(4,9)]+[3*sides+8]+[
        4*sides+i for i in range(8,3,-1)]+[3*sides+4]
    well=len(verts)
    for index in lip:
        x,y,z=verts[index]
        verts.append((x*.87+.002,-.082+(y+.082)*.80,z-.025))
    for i,a in enumerate(lip):
        j=(i+1)%len(lip)
        faces.append((a,lip[j],well+j,well+i))
    faces.append(tuple(well+i for i in range(len(lip))))
    # Discard the three unused surface vertices behind the mouth opening.
    used=sorted({i for polygon in faces for i in polygon})
    compact={old:new for new,old in enumerate(used)}
    face=mesh("Hollow face and displaced jaw",[head(verts[i]) for i in used],
              [tuple(compact[i] for i in polygon) for polygon in faces],"Ash skin")
    for mat in ("Wasted cheek","Under-eye shadow","Unlit socket"):
        face.data.materials.append(tools["material"](mat))
    for p in face.data.polygons:
        indices=[used[i] for i in p.vertices]
        if min(indices)>=well:
            p.material_index=3
        elif max(indices)>=well:
            p.material_index=2
        elif frozenset(indices) in cheek_faces:
            p.material_index=1

    def facial_inset(name, levels, mat):
        loft(name,[[head(p) for p in ring] for ring in levels],mat)

    # Dark, deep eye surrounds. The gum-coloured lids enclose one faded eye.
    def eye_shape(name,cx,cy,cz,rx,ry,tilt,mat):
        outline=[(-1,-.13),(-.57,.72),(.08,1),(.65,.67),(1,.04),
                 (.55,-.58),(-.06,-.80),(-.63,-.60)]
        rim=[(cx+u*rx,cy+v*ry+u*tilt,cz+.094*(sqrt(max(.06,1-((cx+u*rx)/.101)**2))-1)) for u,v in outline]
        front=[(x,y,z+.003) for x,y,z in rim]
        back=[(x,y,z-.021) for x,y,z in rim]
        facial_inset(name,[back,front],mat)

    eye_shape("Sleepless lower eyelid",-.046,.025,.105,.037,.027,.005,"Under-eye shadow")
    eye_shape("Exposed eye socket",-.047,.032,.108,.033,.016,.004,"Unlit socket")
    eye_shape("Clouded crescent",-.049,.032,.111,.020,.008,-.001,"Clouded eye")
    eye_shape("Pinpoint pupil",-.053,.033,.116,.004,.006,0,"Unlit socket")
    eye_shape("Other hollow socket",.044,.034,.104,.032,.012,-.006,"Unlit socket")
    facial_inset("Narrow nasal bridge", [
        [(-.015,-.027,.089),(.018,-.027,.090),(.012,.046,.091),(-.008,.045,.091)],
        [(-.018,-.020,.111),(.011,-.025,.124),(.009,.037,.110),(-.006,.034,.110)]
    ],"Cold knuckles")

    # Solid shell with an uneven bob, cut high above one temple and long over the other eye.
    count=28
    bands=[[],[],[],[],[]]
    for i in range(count):
        a=tau*i/count
        xx,zz=cos(a),sin(a)
        # Rear and sides drape to the neck; an off-centre diagonal fringe crosses one eye.
        fringe=max(0,zz)**3
        hem=-.215+fringe*(.265-.129*xx)+.013*cos(7*a)
        for band,(y,rx,rz) in zip(bands,[(hem,.124,.115),
                (hem*.53+.044,.129,.124),(.093,.117,.119),
                (.139,.091,.101),(.162,.044,.052)]):
            band.append(head((rx*xx,y,-.013+rz*zz)))
    # Use a thin lip with the inside drawn toward the temple, rather than a cap across the face.
    inner=[head((.106*cos(tau*i/count),
                 -.205+max(0,sin(tau*i/count))**3*(.265-.129*cos(tau*i/count))+.013*cos(7*tau*i/count),
                 -.013+.100*sin(tau*i/count))) for i in range(count)]
    crown=head((0,.167,-.014))
    verts=sum(bands,[])+inner+[crown]
    faces=[]
    for k in range(4):
        for i in range(count):
            j=(i+1)%count
            faces.append((k*count+i,k*count+j,(k+1)*count+j,(k+1)*count+i))
    inner_base=5*count
    for i in range(count):
        j=(i+1)%count
        faces.extend([(4*count+i,4*count+j,len(verts)-1),
                      (i,inner_base+i,inner_base+j,j)])
    # Inner surface rises behind the visible face into the scalp.
    inner_top=len(verts)
    verts.append(head((0,.143,-.020)))
    for i in range(count):
        faces.append((inner_base+i,inner_top,inner_base+(i+1)%count))
    hair=mesh("Uneven ink-black bob",verts,faces,"Soot-black hair")
    hair.data.materials.append(tools["material"]("Hair ridges"))
    for poly in hair.data.polygons:
        if poly.index < 4*count and poly.index%count in (1,6,9,15,21,24):
            poly.material_index=1

    # Two clumped locks break the cheek outline without making eyes glow in the dark.
    for number,(u,v) in enumerate([(.056,.080),(.088,.032)]):
        rows=[(u*.70,.137,v*.75,.030,.023),(u,.060,v+.016,.027,.021),
              (u+.006,-.004,v+.026,.025,.015),(u-.013,-.079,v+.040,.016,.011),
              (u-.021,-.123-number*.044,v+.035,.003,.004)]
        loft("Separated fringe lock",[[head((x+rx*cos(i*tau/8),y,z+rz*sin(i*tau/8)))
             for i in range(8)] for x,y,z,rx,rz in rows],"Soot-black hair")
    for part in set(tools["collection"].objects)-body:
        part["pianist_joint"]=2
