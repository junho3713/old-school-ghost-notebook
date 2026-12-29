"""Field clipboard. The local XZ sheet plane faces up and runs to 354 mm.

Profiles below are in millimetres. Keep the upper sheet perfectly flat.
"""
from math import cos, sin, tau
from make_curved_props import perimeter, sweep

TRACE = ("traceBoard",)


def trace_board(t):
    import bpy
    from mathutils import Vector
    from mathutils.geometry import tessellate_polygon
    if TRACE[0] in bpy.data.collections:
        raise ValueError("Edit the existing traceBoard collection")
    t["asset"](TRACE[0],58.8)
    core, hardboard, worn = "Hall | end grain", "Burr walnut", "School birch"
    cream, buff, shadow = "Hall | parchment", "Paper wrapper", "Page edge"
    steel, nickel, blue = "Dull nickel", "Nickel trim", "Blued steel"
    oxide, brass, rim = "Hall | patina", "Aged brass", "High brass"
    cedar, honey, pine = "Birch edge", "Hall | honey", "Spruce"
    lead, rubber, rose = "Shadowed recess", "Claret bookcloth", "Maroon ribbon"
    for key in (core,hardboard,worn,cream,buff,shadow,steel,nickel,blue,oxide,
                brass,rim,cedar,honey,pine,lead,rubber,rose):
        if key in bpy.data.materials:
            t["materials"][key]=bpy.data.materials[key]

    def loft(name,rows,swatches,tint=None):
        # Each swatch describes the slope ending at that row.
        n=len(rows[0])
        data=t["loft"](name,[[(.001*x,.001*y,.001*z) for x,y,z in row] for row in rows],
                       swatches[0]).data
        slots=[swatches[0]]
        for f in data.polygons:
            k=max(f.vertices)//n
            m=swatches[k]
            if tint and len(f.vertices)==4:
                m=tint(k,min(f.vertices)%n,m)
            if m not in slots:
                data.materials.append(t["material"](m))
                slots.append(m)
            f.material_index=slots.index(m)

    def wire(name,path,r,m,n=8):
        return sweep(t["loft"],name,[(x*.001,y*.001,z*.001) for x,y,z in path],r*.001,m,n)

    # Scuffed radius, exposed pressed fibre and a rolled top edge.
    rows=[]
    for k,(h,b) in enumerate(((0,1.4),(.8,.3),(1.4,0),(4.3,0),(5.4,.6),(6,1.7))):
        row=[]
        for j,(x,z) in enumerate(perimeter(288-2*b,420-2*b,15-b,4)):
            chip=1.4 if k>1 and j in (1,8,16) else 0
            row.append((x-chip*cos(j*tau/20),h,z-chip*sin(j*tau/20)))
        rows.append(row)
    loft("Masonite | rubbed edge",rows,[core,hardboard,worn,core,worn,hardboard],
         lambda k,j,m: cedar if k in (3,4) and j in (1,6,8,16) else m)

    # Short polished scars outside the paper footprint, with tapered ends.
    for x,z,dx,dz in ((-136,122,1.6,13),(-138,125,1.1,7),(134,-27,-1.8,8),
                       (136,-24,-.9,4),(-97,197,21,-3),(-93,201,10,-1.4)):
        sweep(t["loft"],"Masonite | burnished scratch",
              [((x+dx*u)*.001,.00597,(z+dz*u)*.001) for u in (-1,-.25,1)],
              [.00010,.00038,.00013],worn,5)

    # A single sealed paper block with irregular projecting signatures.
    stack=[(5.7,-1.5,.8,249,355,shadow),(7.2,-1.5,.8,249,355,buff),
           (7.4,-.7,-.4,249,354,shadow),(8.6,-.7,-.4,249,354,cream),
           (8.8,1.3,.5,249,355,shadow),(10,1.3,.5,249,355,buff),
           (10.2,.5,.3,246,353,shadow),(11,.5,.3,246,353,buff),
           (11.25,0,0,248,354,shadow),(12,0,0,248,354,cream)]
    loft("Records | staggered leaves",
         [[(x+i*w/2,y,z+j*d/2) for i,j in ((1,1),(-1,1),(-1,-1),(1,-1))]
          for y,x,z,w,d,_ in stack],[m for *_,m in stack])

    # Folded backplate and two mushroom rivets above the edge of the sheet.
    loft("Clip | nickel foot",
         [[(x,y,z-191) for x,z in perimeter(175-b,25-b,6-b/2,3)]
          for y,b in ((5.6,1),(6.5,0),(8,0),(8.9,2))],[blue,steel,steel,nickel])
    for sign in (-1,1):
        rivet=[(8,6.6,oxide),(9.4,6.6,brass),(9.9,5.7,rim),
               (9.9,4.8,oxide),(11.2,4.1,brass),(11.7,2.7,rim)]
        loft("Clip | mushroom rivet",
             [[(sign*77+r*cos(tau*i/12),h,-191+r*sin(tau*i/12)) for i in range(12)]
              for h,r,_ in rivet],[m for _,_,m in rivet])
        # A pressed ear around either end of the hinge.
        ear=[(7.7,-201),(7.7,-181),(22,-183),(25,-186),(26,-190),(25,-195),(21,-198)]
        loft("Clip | pivot cheek",[[(sign*x,h,z) for h,z in ear] for x in (59,64)],[blue,steel])
    spindle=[(-67,3.5,oxide),(-66,5,brass),(-63,5,rim),(-62,3.4,blue),
             (62,3.4,steel),(63,5,blue),(66,5,brass),(67,3.5,rim)]
    loft("Clip | captive axle",
         [[(x,19+r*cos(tau*i/12),-190+r*sin(tau*i/12)) for i in range(12)]
          for x,r,_ in spindle],[m for _,_,m in spindle])
    wire("Clip | folded hinge sleeve",[(-30,19,-190),(30,19,-190)],5.25,steel,12)

    # Opposed torsion springs. Each fixed tail seats in the base and the
    # other bears against the folded upper jaw.
    for sign in (-1,1):
        coil=[(sign*56,8.5,-196)]
        for j in range(39):
            a=tau*(j/10+.5)
            coil.append((sign*(55-j*.57),19+5.15*cos(a),-190+5.15*sin(a)))
        coil.extend([(sign*32,20,-180),(sign*31,19,-171)])
        wire("Clip | torsion winding",coil,1.14,blue,6)

    # Shallow pressing, two longitudinal folds and a rolled contact shoe.
    jaw=[(-191,24,31,steel),(-185,24.8,34,nickel),(-179,24,51,steel),
         (-173,22,60,steel),(-160,17,65,steel),(-155,15.7,65,nickel),
         (-151,15.4,63,steel),(-150,14.4,60,nickel)]
    loft("Clip | pressed lid",
         [[(x,h+dy,z) for x,dy in perimeter(2*w,2.8,1,2)] for z,h,w,_ in jaw],
         [m for *_,m in jaw])
    wire("Clip | rolled contact",[(-59,13.5,-151),(59,13.5,-151)],1.9,blue,10)
    for sign in (-1,1):
        wire("Clip | relief bead",[(sign*x,h,z) for x,h,z in
             ((23,25.6,-183),(38,24.5,-177),(54,19.1,-161),(56,17.3,-157))],1.1,nickel,6)

    # Punched finger tab. Hole and surrounding lip are visible from both sides.
    outside=[(-30,-187),(-32,-191),(-31,-198),(-25,-205),(-13,-211),
             (-7,-213),(7,-213),(13,-211),(25,-205),(31,-198),(32,-191),(30,-187)]
    inside=[(7*cos(-tau*i/20),-201+7*sin(-tau*i/20)) for i in range(20)]
    flat=outside+inside
    verts=[(x*.001,(h-(z+187)*.37)*.001,z*.001) for h in (22.4,25) for x,z in flat]
    cap=tessellate_polygon([[Vector(p) for p in row] for row in (outside,inside)])
    n=len(flat)
    faces=[tuple(k+i for i in tri) for k in (0,n) for tri in cap]
    for start,end in ((0,len(outside)),(len(outside),n)):
        for i in range(start,end):
            j=i+1 if i+1<end else start
            faces.append((i,j,j+n,i+n))
    t["mesh"]("Clip | pierced thumb tab",verts,faces,steel,.00046)

    # Hexagonal cedar pencil beside the board. Two samples per corner
    # describe the planed edge. Both ferrule and barrel rest on the desk.
    profile=[(0,.22,lead),(.7,.65,lead),(5,1.07,lead),(6,1.44,pine),(14,3.48,cedar),
             (18,4.9,cedar),(24,4.9,honey),(52,4.9,honey),(101,4.9,honey),
             (127,4.9,honey),(138,4.9,honey),(139.5,4.9,blue),(142,4.9,brass),
             (143,4.9,blue),(148,4.9,honey),(148.6,4.28,oxide),(149,4.36,brass),
             (150,4.36,rim),(150.5,4.1,oxide),(151.5,4.1,brass),(152,4.36,rim),
             (156,4.36,brass),(156.5,4.1,oxide),(157.3,4.1,brass),(157.8,4.36,rim),
             (159,4.36,brass),(159.4,3.98,oxide),(160,3.88,rubber),
             (166,3.85,rose),(168.5,3.44,rose),(169.5,2.4,rubber)]
    rows=[]
    for k,(d,r,_) in enumerate(profile):
        row=[]
        for j in range(12):
            a=(tau*((j//2)+.5)/6+(.048 if j%2 else -.048) if 5<=k<=14
               else tau*(j+.5)/12)
            u=d
            if k==5:
                u+=1.9*cos(3*a+.45)+.42*sin(a)
            elif k in (7,8,9):
                u+=4.6*cos(2*a+k)
            elif k>27:
                u-=.68*(1+sin(a))
            cross=r*sin(a)
            row.append((183.5-.10*u+.995*cross,4.36+r*cos(a),-69+.995*u+.10*cross))
        rows.append(row)

    def grain(k,j,m):
        if 3<=k<=5 and j in (2,3,8):
            return pine
        if m==honey and j%2==0:
            return cedar if (j+k)%3 else worn
        if k==21 and j%3==0:
            return oxide
        return m
    loft("Cedar | worn marking pencil",rows,[m for _,_,m in profile],grain)
    # Three fine grain lines taper along the sky-facing flat of the pencil.
    for offset,start,end in ((-1.2,32,90),(-.6,68,109),(1.1,42,131)):
        points=[]
        for i in range(7):
            u=start+(end-start)*i/6
            cross=offset+.25*sin(u*.12)
            points.append(((183.5-.10*u+.995*cross)*.001,.00869,
                           (-69+.995*u+.10*cross)*.001))
        sweep(t["loft"],"Cedar | pencil grain",points,
              [.00009,.00018,.00016,.00022,.00018,.00015,.00009],worn,5)
