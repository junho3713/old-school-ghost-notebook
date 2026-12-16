"""Reusable formed plywood, glassware and pressed metal. Local dimensions in m."""
from math import pi, tau, radians, cos, sin, sqrt
import bpy
from mathutils import Vector

KIT = ("chair", "apothecary", "flask", "testRack", "enamelTray", "pianoSeat", "fader",
       "stockBottle", "rolledDoor", "drawerPull", "lockerPull", "bedRail", "journal", "gauze")


def perimeter(w, d, radius, steps):
    """Rounded rectangle, counterclockwise in the local XZ plane."""
    r=min(radius, w*.45, d*.45)
    for i,(sx,sz) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
        for j in range(steps+1):
            a=(i+j/steps)*pi*.5
            yield sx*(w*.5-r)+r*cos(a),sz*(d*.5-r)+r*sin(a)


def pressing(loft,name,x,y,z,w,h,d,r,roll,material,steps=5):
    """Stamp a shell with a separately controlled lip and plan radius."""
    b=min(roll,h*.49,r*.88)
    levels=[(b,0),(.293*b,.293*b),(0,b),(0,h-b),(.293*b,h-.293*b),(b,h)]
    rows=[[(x+a,y-h*.5+lift,z+c) for a,c in perimeter(w-2*inset,d-2*inset,r-inset,steps)]
          for inset,lift in levels]
    return loft(name,rows,material)


def sweep(loft,name,points,radii,mat,n=10):
    """Parallel transport, including the bends in chair frames and cast parts."""
    path=list(map(Vector,points))
    if isinstance(radii,(float,int)):
        radii=[radii]*len(path)
    right=(path[1]-path[0]).orthogonal().normalized()
    rows=[]
    for i,(p,r) in enumerate(zip(path,radii)):
        tangent=(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized()
        up=tangent.cross(right).normalized()
        right=up.cross(tangent)
        rows.append([tuple(p+r*(cos(j*tau/n)*right+sin(j*tau/n)*up)) for j in range(n)])
    return loft(name,rows,mat)


def forms(tools):
    asset,loft,profiles,box,oval=(tools[k] for k in ("asset","loft","profiles","box","oval"))
    tools["MATERIALS"].update({
        "School birch":("a07349",2),"Birch edge":("b98b5f",2),
        "Bottle wall":("769da0",6),"Flint glass":("b5ceca",6),
        "Phenolic":("393433",3),"Seat vinyl":("4c3933",9),
        "Bottle closure":("d3cdb6",3),"Welt":("8e6542",9),
        "Graduation":("eae2bf",10),"Chair steel":("6a766f",3),
        "Ferrule":("88857b",3),"Brass stud":("bea47e",3),
        "Patinated enamel":("d9d5b8",3),"Pressed enamel":("92a59c",3),
        "Raised seam":("3b5b57",3),"Capillary":("a0976c",6),
        "Grey enamel":("65786b",3),"Old nickel":("b7b096",3),"Rail enamel":("adb4a5",3),
        "Cloth binding":("6d433b",9),"Old pages":("d4c79e",7),"Page edge":("af9879",7),
        "Paper wrapper":("dbceaa",7),"Folded seam":("bdad8d",7),"Seal band":("9a8662",7),
    })
    def turn(name,x,y,z,profile,mat,n=24):
        return profiles(name,[(x,y+h,z,r,r) for h,r in profile],mat,n)
    def pipe(*args):
        return sweep(loft,*args)
    asset("chair",11.82)
    # Bent school plywood, a dished seat with a waterfall leading edge.
    # Keep the two sloping backrest leaves independent of the seat.
    def seat(a,b):
        return (a,.459+.012*(a/.25)**2-.026*(max(0,b-.105)/.14)**2+.007*(b/.22)**2,.028+b)
    def back(a,b):
        return (a,.761+b,-.198-.165*b+.061*(a/.246)**2)
    def wood_panel(name,profile,fn,position):
        # Sections are closed across the thickness, with continuous rounded
        # transitions on the loaded edges. More loops on the ends for fillets.
        rows=[]
        for u in (-1,-.986,-.954,-.90,-.76,-.46,0,.46,.76,.90,.954,.986,1):
            x=.247*u
            r=.031
            trim=r-sqrt(max(0,r*r-max(0,abs(x)-.247+r)**2))
            row=[]
            for a,b in profile:
                y=a*(1-trim/position)
                thick=b*(.43 if abs(u)==1 else 1)
                p=Vector(fn(x,y))
                p+=Vector((0,thick,0)) if fn==seat else Vector((0,0,thick))
                row.append(tuple(p))
            rows.append(row)
        obj=loft(name,rows,"School birch")
        obj.data.materials.append(tools["material"]("Birch edge"))
        for poly in obj.data.polygons:
            if abs(poly.normal.z if fn==seat else poly.normal.y)<.54:
                poly.material_index=1
    section=list(perimeter(.434,.027,.011,2))
    stations=(.181,.15,.11,.032,-.055,-.125,-.179)
    section[9:9]=[(z,-.0135) for z in reversed(stations)]
    section[3:3]=[(z,.0135) for z in stations]
    wood_panel("Seat shell",section,seat,.217)
    wood_panel("Curved back",list(perimeter(.190,.024,.010,2)),back,.095)
    for side in (-1,1):
        x=side*.181
        pipe("Seat rail",[(x,.423,-.14),(x,.423,.176)],.017,"Chair steel",8)
        for f in (-1,1):
            pipe("Flared leg",[(x*1.04,.025,.208*f),(x,.338,.146*f),(x,.391,.136*f),(x,.425,.112*f)],
                 .0165,"Chair steel",8)
            turn("Vinyl glide",x*1.04,0,.208*f,[(0,.016),(.005,.021),(.033,.020),(.038,.017)],"Rubber foot",8)
        pipe("Back bow",[(x,.404,.061),(x,.407,-.110),(x,.424,-.144),(x,.461,-.165),
                         (x,.635,-.173),(x,.833,-.189)],.016,"Chair steel",8)
        for y in (-.054,.054):
            a,h,z=back(x,y)
            # Single rivet spans both the wood and the support.
            pipe("Through rivet",[(x,h,z-.044),(x,h,z-.041),(x,h,z+.012),(x,h,z+.015)],
                 [.006,.009,.009,.006],"Brass stud",8)
        pipe("Stretchers",[(x*1.026,.192,-.175),(x*1.026,.192,.175)],.011,"Chair steel",7)
    pipe("Tie rod",[(-.184,.192,-.175),(.184,.192,-.175)],.012,"Chair steel",8)

    # Moulded reagent bottle with a shoulder, a recessed base and a rolled cap.
    # A single design can be tinted to match the label on any shelf.
    asset("apothecary",12.33)
    turn("Glass shoulder",0,0,0,[(0,.045),(.003,.052),(.008,.056),(.015,.057),(.117,.057),(.127,.056),
         (.135,.053),(.143,.047),(.149,.036),(.153,.028),(.158,.025),(.173,.025)],"Bottle wall",20)
    turn("Bottle collar",0,0,0,[(.159,.026),(.16,.03),(.163,.031),(.166,.03),(.167,.026)],"Flint glass",20)
    turn("Screw cap",0,0,0,[(.169,.029),(.17,.032),(.173,.034),(.194,.034),(.198,.032),(.2,.028)],"Bottle closure",20)
    turn("Seal line",0,0,0,[(.175,.0345),(.178,.0345)],"Phenolic",20)

    asset("flask",12.61)
    # The inner wall folds back inside the mouth so there is a dark throat
    # when looking down from a standing viewpoint. No uncapped faces.
    turn("Borosilicate body",0,0,0,[(0,.084),(.003,.099),(.009,.108),(.018,.114),(.029,.116),
         (.042,.115),(.051,.112),(.182,.046),(.196,.04),(.211,.036),(.225,.034),(.383,.034),
         (.39,.035),(.394,.041),(.399,.044),(.404,.043),(.408,.039),(.4085,.034),
         (.406,.031),(.398,.030),(.231,.030),(.209,.031),(.194,.035),(.174,.044),(.042,.108),(.015,.098)],"Bottle wall",32)
    turn("Level meniscus",0,0,0,[(.001,.084),(.004,.101),(.013,.113),(.025,.117),(.041,.117),
         (.052,.114),(.121,.079),(.124,.076)],"Capillary",32)
    turn("Measuring band",0,0,0,[(.263,.0347),(.268,.0347)],"Graduation",28)
    for k in range(7):
        y=.059+.016*k
        z=.111-(y-.051)*.504
        # Calibrated paint lines conform to the conical body.
        pts=[(z*sin(a),y,z*cos(a)+.0018) for a in (-.31,-.16,0,.16,.31)[:3 if k%2 else 5]]
        pipe("Graduation",pts,.00155,"Graduation",5)

    asset("testRack",13.10)
    pressing(loft,"Rack base",0,.018,0,.555,.036,.169,.025,.008,"Walnut veneer",4)
    pressing(loft,"Rack top",0,.142,0,.54,.026,.136,.022,.008,"Flamed boxwood",4)
    for s in (-1,1):
        pressing(loft,"End upright",s*.251,.091,0,.024,.153,.146,.011,.006,"Walnut veneer",3)
        pipe("Fastener",[(s*.246,.137,.064),(s*.246,.137,.076)],.007,"Brass stud",10)
    for i in range(6):
        x=(i-2.5)*.081
        h=.242+.011*sin(i*2.72)
        turn("Test tube",x,0,0,[(.03,.012),(.037,.019),(.046,.023),(h-.009,.023),(h-.007,.027),
             (h-.003,.028),(h,.026),(h,.021),(h-.005,.019),(.048,.019),(.039,.012)],"Flint glass",16)
        turn("Sample",x,0,0,[(.034,.015),(.039,.021),(.047,.024),(.162+i%3*.023,.024)],
             ["Capillary","Optical glass","Bronze reveal"][i%3],16)
        turn("Lip seat",x,0,0,[(.154,.031),(.158,.03),(.159,.026)],"Dark mahogany",12)

    asset("enamelTray",13.79)
    tray=[(.515,.274,.0),(.54,.295,.004),(.554,.311,.013),(.561,.322,.038),
          (.566,.327,.046),(.563,.324,.05),(.555,.316,.051),(.55,.311,.048),
          (.543,.304,.028),(.536,.297,.019),(.518,.279,.012),(.5,.26,.011)]
    obj=loft("Rolled rim tray",[[(a,y,b) for a,b in perimeter(w,d,.061,6)] for w,d,y in tray],"Pressed enamel")
    obj.data.materials.append(tools["material"]("Raised seam"))
    for f in obj.data.polygons:
        if f.center.z>.043:f.material_index=1

    asset("pianoSeat",14.98)
    # Upholstered buttoned leather. Sample a rounded rectangle as a warped
    # grid. Deep dimples blend into a milder diamond crease around each button.
    from math import exp
    def cover(u,v):
        x=.571*u*(1-.088*abs(v)**12*abs(u)**6)
        z=.209*v*(1-.173*abs(u)**12*abs(v)**6)
        dx=x-.20*max(-2,min(2,round(x/.20)))
        dz=abs(z)-.071
        radius=dx*dx+dz*dz
        y=.107-.034*(abs(u)**13+abs(v)**11)-.027*exp(-radius/.00135)
        y-=.006*exp(-((abs(dx)-abs(dz))/.013)**2)*exp(-radius/.011)
        return (x,y,z)
    nx,nz=41,19
    pts=[cover(2*i/(nx-1)-1,2*j/(nz-1)-1) for j in range(nz) for i in range(nx)]
    faces=[(i,i+1,i+nx+1,i+nx) for i in range(nx*(nz-1)) if i%nx!=nx-1]
    rim=[*range(nx),*range(2*nx-1,nx*nz,nx),*range(nx*nz-2,nx*(nz-1)-1,-1),*range(nx*(nz-2),0,-nx)]
    for span,y in ((1.012,.051),(1.01,.018),(.98,.0)):
        ring=[]
        for i in rim:
            x,_,z=pts[i]
            ring.append(len(pts))
            pts.append((x*span,y,z*span))
        faces.extend((rim[i-1],rim[i],ring[i],ring[i-1]) for i in range(len(rim)))
        rim=ring
    faces.append(tuple(rim))
    tools["mesh"]("Button tufted hide",pts,faces,"Seat vinyl")
    for k in range(-2,3):
        for s in (-1,1):
            oval("Leather covered button",k*.20,.084,s*.071,.014,.011,.014,"Dark mahogany",10)
    # A contrasting welt sits just proud of the cushion.
    seam=[(x,.032,z) for x,z in perimeter(1.166,.431,.067,6)]
    welt=[]
    for i,p in enumerate(seam):
        pt=Vector(p)
        tangent=(Vector(seam[(i+1)%len(seam)])-Vector(seam[i-1])).normalized()
        side=Vector((tangent.z,0,-tangent.x))
        for j in range(6):
            welt.append(tuple(pt+.0038*(side*cos(j*tau/6)+Vector((0,sin(j*tau/6),0)))))
    tools["mesh"]("Piping",welt,[(i*6+j,i*6+(j+1)%6,((i+1)*6+(j+1)%6)%len(welt),((i+1)*6+j)%len(welt))
                  for i in range(len(seam)) for j in range(6)],"Welt")

    asset("fader",15.77)
    pressing(loft,"Fader cap",0,.016,0,.064,.032,.059,.014,.007,"Faded enamel",4)
    box("Fader line",0,.032,0,.047,.003,.005,"Phenolic",.001)
    for s in (-1,1):
        for j in range(2):
            box("Finger grip",0,.032,s*(.013+.006*j),.043,.0033,.002,"Nickel trim")

    # The shorter profile on shelves is repeated across 42 bottles. Keep
    # the label area cylindrical and the shoulder tangent to the neck.
    asset("stockBottle",15.98)
    turn("Stock flask",0,0,0,[(0,.047),(.009,.057),(.119,.057),(.132,.055),(.142,.047),
         (.15,.029),(.16,.026),(.177,.026)],"Bottle wall",16)
    turn("Stock lid",0,0,0,[(.169,.033),(.195,.033),(.2,.029)],"Bottle closure",16)

    asset("rolledDoor",16.42)
    # A pressed steel return around the enamel face. Local front = +Z.
    loft("Pressed door skin",[[(a,b+.5,z) for a,b in perimeter(.5-2*i,1-2*i,.019-i,3)]
         for i,z in ((.002,0),(0,.003),(0,.021),(.0024,.027),(.008,.029))],"Grey enamel")

    def handle(vertical):
        # Swept returns fit into the sockets on the painted door.
        reach=.060 if vertical else .042
        half=.066 if vertical else .064
        rad=.024 if vertical else .018
        points=[(-half,0)]
        for i in range(6):
            a=pi*.5*i/5
            points.append((-half+rad*(1-cos(a)),reach-rad+rad*sin(a)))
        points.extend([(-u,v) for u,v in reversed(points)])
        def local(u,v):
            return (0,u+half+.019,v) if vertical else (u,.019,v)
        pipe("Bent nickel pull",[local(*p) for p in points],.013 if vertical else .011,"Old nickel",10)
        for side in (-half,half):
            pipe("Flared socket",[local(side,v) for v in (.001,.006,.010)],
                 [.019,.018,.014],"Ferrule",10)
    asset("drawerPull",16.89)
    handle(False)
    asset("lockerPull",17.12)
    handle(True)

    asset("bedRail",17.92)
    half=.632
    arc=[(-half,0,0),(-half,.567,0)]
    for i in range(1,9):
        a=pi*i/16
        arc.append((-half+.093*(1-cos(a)),.567+.093*sin(a),0))
    pipe("Bent bed end",arc+[(-x,y,z) for x,y,z in reversed(arc)],.031,"Rail enamel",14)

    asset("journal",18.82)
    for y in (.003,.039):
        pressing(loft,"Cloth cover",0,y,0,.302,.006,.24,.012,.002,"Cloth binding",3)
    # Convex spine, three uneven signatures, and short brass bands at the ends.
    def spine(name,lo,hi,r,mat):
        loft(name,[[(-.146+r*.59*cos(tau*i/14),.021+r*sin(tau*i/14),z)
                    for i in range(14)] for z in (lo,hi)],mat)
    spine("Rounded cloth spine",-.118,.118,.0208,"Cloth binding")
    for z in (-.102,.096):
        spine("Gilt band",z,z+.006,.0218,"Brass stud")
    # One closed section avoids buried faces between the signatures.
    bands=[(.0055,.001),(.007,0),(.014,0),(.016,.0018),(.018,.0008),
           (.024,.0008),(.026,.0018),(.028,0),(.035,0),(.0365,.001)]
    pages=loft("Sewn pages",[[(.003+x,y,z) for x,z in perimeter(.282-2*r,.228-2*r,.007-r,2)]
               for y,r in bands],"Old pages")
    pages.data.materials.append(tools["material"]("Page edge"))
    for poly in pages.data.polygons:
        if .015<poly.center.z<.027:poly.material_index=1

    asset("gauze",19.24)
    # Soft-edged paper packets under a paper strap. Separate end folds.
    for j in range(3):
        x,y=(j-1)*.003,.016+j*.031
        pressing(loft,"Rolled gauze",x,y,0,.277,.032,.182,.018,.011,"Paper wrapper",3)
        for side in (-1,1):
            pipe("Creased corners",[(x-.127,y+.005,.089*side),(x-.091,y-.004,.091*side),
                 (x+.094,y-.004,.091*side),(x+.128,y+.005,.089*side)],.002,"Folded seam",6)
    pressing(loft,"Brown paper band",0,.0475,0,.072,.096,.188,.008,.007,"Seal band",3)


def finish(names):
    """Keep the editable modifiers. Only export the evaluated objects."""
    for name in names:
        for obj in bpy.data.collections[name].objects:
            if obj.type!="MESH":
                continue
            data=obj.data
            data.shade_smooth()
            angle=68 if name in ("plasterStudy","pianoSeat") else 51
            data.set_sharp_from_angle(angle=radians(angle))
            for mod in list(obj.modifiers):
                if mod.type!='BEVEL':continue
                if mod.width>=.006:mod.segments=4
                elif mod.width>=.0025:mod.segments=3
                else:mod.segments=2
                mod.profile=.5
                mod.use_clamp_overlap=True
                mod.harden_normals=True
                if len(data.vertices)==8 and not any(m.type=='WEIGHTED_NORMAL' for m in obj.modifiers):
                    normal=obj.modifiers.new("Flat panels and radiused borders","WEIGHTED_NORMAL")
                    normal.keep_sharp=True
                    normal.weight=50
            data.update()
