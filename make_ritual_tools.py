"""Three portable ritual props. X is the long axis, Y is height, Z points forward."""
from math import sin, cos, pi, tau

TOOLS = ("cabinetKey", "specimenPin", "paintDriver")


def key_fittings(t):
    """Double-sided medicine key tag and milled wards. Dimensions in mm."""
    from mathutils import Vector
    from mathutils.geometry import tessellate_polygon
    brass, oxide, glint, steel, chrome = ["Hardware | "+k for k in (
        "rubbed ochre", "oxidised brass", "exposed rim", "black steel", "nickelled")]
    leather, edge, thread = "Tools | leather tag", "Ledger | cloth tape", "Bag | cord"

    def build(name,verts,faces,materials):
        obj=t["mesh"](name,[(x*.001,y*.001,z*.001) for x,y,z in verts],faces,materials[0])
        slots=[materials[0]]
        for f,m in zip(obj.data.polygons,materials):
            if m not in slots:
                obj.data.materials.append(t["material"](m))
                slots.append(m)
            f.material_index=slots.index(m)
        return obj

    # A folded leather tongue. Both faces share an actual punched bore.
    outline=[(-84.5,-14),(-84.5,-4),(-85.5,0),(-96,14),(-99,17),(-103,18),
             (-175,18),(-179,17),(-181,14),(-181.5,10),(-181.5,-28),(-181,-32),
             (-179,-35),(-175,-36),(-103,-36),(-99,-35),(-96,-32),(-85.5,-18)]
    n=len(outline)
    bore=[(-94+4*cos(-tau*j/16),-8+4*sin(-tau*j/16)) for j in range(16)]
    verts=[]; faces=[]; mats=[]
    loops=[]
    for h,s in [(1.7,.958),(2.65,1),(5.4,1),(6.6,1),(9.35,1),(10.3,.958)]:
        loop=[(-133+(x+133)*s,-9+(z+9)*s) for x,z in outline]
        loops.append(loop)
        verts.extend((x,3.45 if x>-101 and h<3.45 else h,z) for x,z in loop)
    for k in range(5):
        for i in range(n):
            a=k*n+i
            b=k*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
            mats.append(edge if k==2 or (k==4 and i in (3,8,12)) else leather)
    for k in (0,5):
        indices=list(range(k*n,k*n+n))+list(range(len(verts),len(verts)+16))
        verts.extend((x,3.45 if k==0 else 10.3,z) for x,z in bore)
        cap=tessellate_polygon([[Vector(p) for p in ring] for ring in (loops[k],bore)])
        for tri in cap:
            faces.append(tuple(indices[j] for j in tri))
            mats.append(leather)
    for j in range(16):
        a=6*n+j; b=6*n+(j+1)%16
        faces.append((a,b,b+16,a+16))
        mats.append(edge)
    build("Leather fob",verts,faces,mats)

    def torus(name,rows,colors):
        n=len(rows[0]); faces=[]; mats=[]
        for i in range(len(rows)):
            for j in range(n):
                a=i*n+j; b=i*n+(j+1)%n
                faces.append((a,b,(b+n)%(n*len(rows)),(a+n)%(n*len(rows))))
                mats.append(colors[i])
        return build(name,[v for row in rows for v in row],faces,mats)

    def rim(name,profile):
        torus(name,[[(-94+r*cos(j*tau/16),h,-8+r*sin(j*tau/16)) for j in range(16)]
                    for h,r,_ in profile],[m for _,_,m in profile])
    rim("Eyelet bore",[(3.2,3.35,steel),(10.6,3.35,oxide),(10.6,4.2,brass),(3.2,4.2,oxide)])
    for side in (-1,1):
        rim("Rolled eyelet",[(6.85+(h-.85)*side,r,m) for h,r,m in (
            (3.8,3.1,oxide),(4.8,3.1,glint),(5.2,3.7,brass),
            (5.2,5.3,glint),(4.6,6,oxide),(3.8,6,brass))])
        # 0.7 mm print clearance on each face of the original cream insert.
        t["box"]("Fob insert",-.139,.006+side*.0038,-.009,.077,.0028,.047,"Paper",.0012)
        # A saddle stitch. The flattened diamonds bite into the leather.
        verts=[]; faces=[]
        def stitch(x,z,dx,dz):
            i=len(verts)
            h=6+side*4.25
            verts.extend([(x+dx,h,z+dz),(x-dz*.19,h,z+dx*.19),(x-dx,h,z-dz),
                          (x+dz*.19,h,z-dx*.19),(x,h+.48*side,z),(x,6+side,z)])
            for j in range(4):
                for cap in (4,5):
                    faces.append((i+j,i+(j+1)%4,i+cap))
        for z in (-33.6,15.6):
            for j in range(12):
                stitch(-174.4+j*6.36,z,2.42,.12)
        for j in range(7):
            stitch(-178.75,-28.5+j*6.5,.09,2.27)
        build("Fob | waxed saddle stitch",verts,faces,[thread]*len(faces))

    # The stainless link passes through both holes. Its flattened lower
    # arc runs along the desk, then rises behind the bow.
    path=[(-96,6),(-96,10.5),(-95,13),(-88,15.7),(-78,19.5),(-70,21),
          (-63,20.8),(-57,19),(-54,16),(-53,11),(-54,7),(-57,4.5),
          (-63,2.5),(-72,1.6),(-87,1.12),(-92,1.12),(-95,2.25),(-96,4)]
    lateral=(0,0,1.2,3.3,6.4,7.2,6.8,5.4,3.5,1,-1,-2.5,-4,-5,-3,-1,0,0)
    rows=[]
    for i,(x,y) in enumerate(path):
        dx,dy=(Vector(path[(i+1)%len(path)])-Vector(path[i-1])).normalized()
        rows.append([(x-dy*cos(j*tau/8),y+dx*cos(j*tau/8),-8+lateral[i]+sin(j*tau/8)) for j in range(8)])
    torus("Tether",rows,[chrome]*len(rows))

    # Individually relieved teeth with square cuts and a bright milled edge.
    for outline in ([(87,4),(98,4),(98,18),(95,18),(95,23),(98,23),(98,27),(87,27)],
                    [(99,4),(113,4),(113,19),(108,19),(108,15),(104,15),(104,20),(99,20)],
                    [(114,4),(124,4),(124,36),(115,36),(115,30),(119,30),
                     (119,24),(114,24)]):
        cx=sum(x for x,z in outline)/len(outline)
        cz=sum(z for x,z in outline)/len(outline)
        rings=[[(.001*(cx+(x-cx)*s),.001*h,.001*(cz+(z-cz)*s)) for x,z in outline]
               for h,s in ((6,.87),(7,1),(14,1),(15,.87))]
        data=t["loft"]("Wards",rings,brass).data
        for m in (oxide,glint):
            data.materials.append(t["material"](m))
        for f in data.polygons:
            if len(f.vertices)==4:
                f.material_index=1 if max(f.vertices)//len(outline)==2 else 2


def ritual_tools(t):
    asset, loft, mesh, box, profiles = (t[k] for k in ("asset", "loft", "mesh", "box", "profiles"))
    # Reuse swatches from the school's 8-bit material index.
    t["MATERIALS"].update({
        "Hardware | rubbed ochre": ("b38341",3),
        "Hardware | oxidised brass": ("81522b",3),
        "Hardware | exposed rim": ("e2be79",3),
        "Hardware | black steel": ("393433",3),
        "Hardware | nickelled": ("b5c2c0",3),
        "Tools | cobalt": ("34485d",9),
        "Tools | cherry grip": ("be4e37",4),
        "Tools | dark rubber": ("2d2c2a",10),
        "Tools | amber inlay": ("d1a363",3),
        "Tools | leather tag": ("763e32",9),
    })
    brass, oxide, glint, steel, chrome = ["Hardware | "+k for k in (
        "rubbed ochre", "oxidised brass", "exposed rim", "black steel", "nickelled")]
    blue, cherry, rubber, amber, leather = ["Tools | "+k for k in (
        "cobalt", "cherry grip", "dark rubber", "amber inlay", "leather tag")]

    def turn(name, height, stations, mat, count=24):
        rings=[]
        for x,ry,rz,*flute in stations:
            ring=[]
            for j in range(count):
                a=tau*j/count
                f=1-(flute[0] if flute else 0)*(.5+.5*cos(8*a))
                ring.append((x,height+ry*f*cos(a),rz*f*sin(a)))
            rings.append(ring)
        return loft(name,rings,mat)

    def disc(name, x, height, stations, mat, segments=24):
        return turn(name,height,[(x+dx,r,r) for dx,r in stations],mat,segments)

    def loop(name, centre, u, v, radius, wire, mat, steps=32):
        # A closed path and closed cross section, with no coincident seam caps.
        verts=[]; faces=[]
        for i in range(steps):
            a=tau*i/steps
            for j in range(8):
                b=tau*j/8
                span=radius+wire*cos(b)
                verts.append((centre[0]+span*u*cos(a),centre[1]+wire*sin(b),centre[2]+span*v*sin(a)))
                k=i*8+j; l=i*8+(j+1)%8
                faces.append((k,l,(l+8)%(steps*8),(k+8)%(steps*8)))
        mesh(name,verts,faces,mat)

    asset("cabinetKey",46.8)
    h=.011
    loop("Bow",(-.036,h,0),1.10,.98,.030,.0066,brass)
    loop("Inner bead",(-.036,h,0),1.10,.98,.024,.002,glint)
    disc("Turned shank",0,h,[(-.012,.007),(-.004,.011),(.009,.011),(.013,.0075),(.122,.0075),(.127,.0055)],brass)
    for x in (.008,.02,.083):
        disc("Reeded collar",x,h,[(-.003,.008),(-.002,.0106),(.002,.0106),(.003,.008)],glint)
    key_fittings(t)
    box("Shank groove",.053,.0184,.001,.05,.0016,.0024,oxide)
    for z in (-.019,.019):
        box("Key lug",-.012,h,z,.009,.022,.010,oxide,.002)

    asset("specimenPin",47.32)
    h=.0362
    disc("Locating spindle",0,h,[(-.067,.018),(.024,.018),(.035,.016),(.096,.016),
         (.10,.013),(.111,.013),(.119,.016),(.127,.012),(.132,.008)],brass)
    disc("Shoulder",-.064,h,[(-.018,.027),(-.015,.035),(.009,.035),(.014,.031),(.016,.023)],oxide,32)
    # Split the crown in two. The visible slot really has depth.
    disc("Dark slot bed",-.084,h,[(-.002,.0295),(.004,.0295)],steel,32)
    for side in (-1,1):
        outline=[(side*.0045,-.0295)]
        outline.extend((side*.031*cos(a),.031*sin(a)) for a in (-1.40+j*2.8/16 for j in range(17)))
        outline.append((side*.0045,.0295))
        loft("Split crown",[[(x,h+dy,z) for dy,z in outline] for x in (-.095,-.084)],glint)
    for i in range(24):
        a=tau*i/24
        x=-.067
        t["tube"]("Knurl",[(x+dx,h+.0346*cos(a),.0346*sin(a)) for dx in (-.010,.009)],.0016,glint,6)
    disc("Sleeve",-.025,h,[(-.022,.018),(-.02,.022),(.018,.022),(.022,.019)],glint,24)
    # The blue stripe matches the paint on the flat tip.
    disc("Cobalt residue",-.008,h,[(-.002,.021),(-.001,.0226),(.002,.0226),(.004,.019)],blue)
    for i in range(7):
        disc("Thread",.04+i*.008,h,[(-.0032,.0155),(-.001,.019),(.001,.019),(.0036,.0155)],glint,18)

    asset("paintDriver",47.84)
    h=.036
    turn("Fluted cellulose grip",h,[(-.142,.016,.016),(-.139,.024,.024),(-.129,.033,.033,.025),
        (-.110,.036,.036,.082),(-.093,.036,.036,.11),(-.045,.035,.035,.11),
        (-.025,.030,.030,.08),(-.018,.027,.027),(-.008,.027,.027),(.003,.030,.030)],cherry,48)
    for i in range(8):
        a=tau*i/8
        t["tube"]("Grip flute",[(-.119,h+.032*cos(a),.032*sin(a)),
          (-.099,h+.0316*cos(a),.0316*sin(a)),(-.045,h+.0309*cos(a),.0309*sin(a)),
          (-.026,h+.0264*cos(a),.0264*sin(a))],.0029,rubber,8)
    disc("Bumper",0,h,[(-.012,.026),(-.009,.032),(-.005,.035),(.002,.035),(.008,.029),(.012,.019)],rubber)
    disc("Yellow band",-.001,h,[(-.002,.034),(-.001,.0357),(.002,.0357),(.003,.034)],amber)
    disc("Steel socket",.014,h,[(-.008,.017),(.007,.017),(.011,.013),(.014,.012)],chrome)
    disc("Chromed shaft",0,h,[(.021,.009),(.118,.009),(.124,.008)],chrome,16)
    turn("Flat ground blade",h,[(.122,.008,.008),(.134,.005,.013),(.148,.003,.015),(.158,.002,.015)],steel,16)
    disc("Hanging cap",-.142,h,[(-.004,.011),(-.002,.017),(.004,.018)],rubber)
    for i,(x,z,w,d) in enumerate(((-.082,.012,.014,.008),(-.067,.015,.007,.005),
                                  (-.092,.017,.006,.006),(-.049,.014,.004,.003))):
        t["oval"]("Dried paint",x,.0675,z,w,.0034,d,blue,10)
    box("Blue stain on tip",.149,.039,.008,.013,.0018,.005,blue)
