"""2-B centre locker door. Dimensions below are in millimetres, front is +Z."""
from math import cos, sin, tau

from make_curved_props import perimeter, sweep


def lockup(t):
    asset, mesh, loft, material = (t[k] for k in ("asset", "mesh", "loft", "material"))
    asset("lockupDoor", 49.35)
    t["MATERIALS"].update({
        "Lockup | grey enamel": ("65786b", 3),
        "Lockup | folded edge": ("45645c", 3),
        "Lockup | worn enamel": ("849387", 3),
        "Lockup | inner seam": ("384648", 3),
        "Lockup | nickel": ("b7ad91", 3),
        "Lockup | steel": ("6a766f", 3),
        "Lockup | rust": ("81522b", 3),
        "Lockup | brass": ("b38341", 3),
        "Lockup | recess": ("212427", 3),
        "Lockup | paper": ("bdad8d", 7),
    })
    enamel, edge, wear, seam, nickel, steel, rust, brass, dark, paper = (
        "Lockup | "+k for k in ("grey enamel", "folded edge", "worn enamel", "inner seam",
                               "nickel", "steel", "rust", "brass", "recess", "paper"))

    def metres(p):
        return tuple(v*.001 for v in p)

    def part(name, rows, mat):
        return loft(name, [[metres(p) for p in row] for row in rows], mat)

    def plate(name, x, y, z0, z1, width, height, r, mat):
        roll = min(abs(z1-z0)*.35, r*.55)
        relief = roll if z1>z0 else -roll
        part(name, [[(x+i,y+j,z) for i,j in perimeter(width-2*b,height-2*b,r-b,2)]
                    for z,b in ((z0,0), (z1-relief,0), (z1,roll))], mat)

    def screw(x, y, z, side=1, r=4):
        # Slotted fasteners with differing clock angles.
        part("Pan head", [[(x+k*r*cos(a*tau/8), y+k*r*sin(a*tau/8), z+side*h) for a in range(8)]
                          for h,k in ((-.7,1),(.9,1),(1.8,.76))], nickel)
        c, s = cos(x+y), sin(x+y)
        part("Driver slot", [[(x+u*c-v*s, y+u*s+v*c, z+side*h)
                              for u,v in ((-.6*r,-.5),(.6*r,-.5),(.6*r,.5),(-.6*r,.5))]
                             for h in (1,2.15)], dark)

    # One closed, pierced panel. Each band shares its boundary vertices
    # with the next. No surface, including the back skin, spans a vent.
    vents = [(214+43*i, 272, 25) for i in range(3)]
    vents += [(1394+50*i, 378, 40) for i in range(5)]
    points, faces, lookup = [], [], {}
    def face(*corners):
        ids = []
        for p in corners:
            if p not in lookup:
                lookup[p] = len(points)
                points.append(metres(p))
            ids.append(lookup[p])
        faces.append(ids)

    def band(y0, y1, aperture=None):
        for x in (-273,273):
            face((x,y0,0), (x,y1,0), (x,y1,28), (x,y0,28))
        for z in (0,28):
            outside = [(273,y1,z), (-273,y1,z), (-273,y0,z), (273,y0,z)]
            if not aperture:
                face(*outside)
                continue
            cy,w,h = aperture
            mouth = [(x,cy+y,z) for x,y in perimeter(w+3,h+3,8,2)]
            for j,p in enumerate(outside):
                a,b,c = mouth[j*3:j*3+3]
                face(p,a,b)
                face(p,b,c)
                face(p,c,mouth[(j*3+3)%12],outside[(j+1)%4])
        if aperture:
            # Drawn lip on both sides of the die cut.
            loops = [[(x,cy+y,z) for x,y in perimeter(w+2*b,h+2*b,6.5+b,2)]
                     for z,b in ((0,1.5),(1.8,0),(26.2,0),(28,1.5))]
            for lower,upper in zip(loops,loops[1:]):
                for j in range(12):
                    face(lower[j-1],lower[j],upper[j],upper[j-1])

    start = 75
    for vent in vents:
        half_pitch = 21.5 if vent[0]<1000 else 25
        low, high = vent[0]-half_pitch, vent[0]+half_pitch
        if start < low:
            band(start, low)
        band(low, high, vent)
        start = high
    band(start,1790)
    for y in (75,1790):
        face((-273,y,0), (273,y,0), (273,y,28), (-273,y,28))
    door = mesh("Die cut locker skin",points,faces,enamel)
    for mat in (edge,seam,wear):
        door.data.materials.append(material(mat))
    for f in door.data.polygons:
        if abs(f.normal.y)<.1:
            f.material_index = 2
        elif abs(f.normal.y)<.95:
            f.material_index = 3
        elif f.normal.y>0:
            f.material_index = 1

    # Folded louvres taper back to the stamping at either end. The small
    # return on the lower lip leaves the central sightline unobstructed.
    for cy,w,h in vents:
        profile = [(4.4,-1), (4.4,5), (3.2,9), (0,13.3), (-6.5,16.6),
                   (-8.4,15.2), (-1.6,11.5), (1.5,7.2), (1.5,-1)]
        hood = part("Pressed rain hood", [[(u,cy+h*.5+dy,27+reach*scale) for dy,reach in profile]
                     for u,scale in ((-w/2-4,.14),(-w/2+1,.72),(-w/2+10,1),
                                     (w/2-10,1),(w/2-1,.72),(w/2+4,.14))],wear)
        hood.data.materials.append(material(seam))
        for f in hood.data.polygons:
            if f.normal.z<-.2:
                f.material_index = 1

    def frame(name, x, y, width, height, r, section, mat):
        # Concentric rounded rectangles stitched in both directions,
        # retaining the hollow centre of each raised bead.
        pts = [metres((x+u,y+v,z)) for inset,z in section
               for u,v in perimeter(width-2*inset,height-2*inset,r-inset,2)]
        quads = []
        for j in range(len(section)):
            for k in range(12):
                a, b = 12*j+k, 12*j+(k+1)%12
                quads.append((a,b,(b+12)%len(pts),(a+12)%len(pts)))
        mesh(name,pts,quads,mat)

    frame("Pressed perimeter",0,932.5,530,1699,17,
          [(0,27),(2,30),(5,31),(8,30),(10,27)],edge)
    frame("Inside rolled seam",0,932.5,536,1705,26,
          [(0,1),(1,-6),(4,-9),(13,-9),(17,-6),(18,1)],seam)
    frame("Inner vent surround",0,1494,420,277,18,
          [(0,1),(1,-2),(4,-4),(8,-4),(10,1)],wear)
    for x in (-204,204):
        for y in (1368,1620):
            screw(x,y,-3.7,-1)
    # Lost-property title: 280 x 84 print centred on z = 36.
    plate("Name card carrier",0,1210,27,36,316,108,8,steel)
    frame("Nickel ticket rim",0,1210,313,105,10,
          [(0,34),(1,37),(5,38),(7,35)],nickel)
    for x in (-146,146):
        screw(x,1210,36)
    # Captive's note: 220 x 85 print centred on z = -8.
    plate("Backing board",0,1285,1,-6,254,108,8,seam)
    plate("Worn paper edge",0,1285,-5,-8,226,91,2,paper)
    for x in (-119,119):
        screw(x,1285,-6,-1)

    # Three split barrel hinges. Brass pins peek through the clearances.
    for y in (378,935,1675):
        plate("Hinge leaf",-243,y,26,34,48,85,6,edge)
        for dy in (-24,24):
            screw(-230,y+dy,34)
        for dy in (-29,0,29):
            part("Hinge knuckle", [[(-264+r*cos(a*tau/10),y+dy+h,34+r*sin(a*tau/10))
                  for a in range(10)] for h,r in ((-13,7),(-12,8),(12,8),(13,7))],steel)
        t["profiles"]("Hinge pin",[(-.264,(y+i)*.001,.034,.0048,.0048) for i in (-44,44)],brass,8)

    plate("Pull backplate",204,923,27,34,70,256,13,edge)
    plate("Finger recess",204,941,33,35,47,137,16,seam)
    screw(204,1039,34,1,5)
    for x in (182,226):
        screw(x,811,34)
    # Bent tube with two short end returns and raised mounting bosses.
    path = [(204,941+dy,z) for dy,z in
            ((-80,37),(-80,55),(-77,64),(-71,70),(-62,73),
             (62,73),(71,70),(77,64),(80,55),(80,37))]
    sweep(loft,"Brushed steel pull",list(map(metres,path)),.009, nickel,10)
    for y in (861,1021):
        plate("Grip socket",204,y,32,41,30,29,13,steel)
    part("Brass cylinder", [[(204+r*cos(k*tau/16),818+r*sin(k*tau/16),z) for k in range(16)]
                           for z,r in ((33,15),(39,15),(41,12),(42,10))],brass)
    part("Keyway", [[(204+dx,818+dy,z) for dx,dy in
                    ((-2,-7),(2,-7),(2,0),(4,3),(2,6),(-2,6),(-4,3),(-2,0))]
                   for z in (41,42.8)],dark)

    # Interior catch box and bolt are clear of the note and sightline.
    plate("Lock case",208,862,2,-23,95,164,9,edge)
    plate("Slide bed",224,818,-22,-26,82,38,5,dark)
    plate("Sliding latch",234,818,-25,-35,78,23,3,steel)
    plate("Bolt tab",205,818,-34,-45,14,31,3,nickel)
    for x in (173,243):
        for y in (794,930):
            screw(x,y,-23,-1)

    # Rust blooms, flaking around vent corners and along the foot of the door.
    for x,y,w,z in ((-184,1366,16,0),(172,1519,18,0),(-138,1619,13,0),
                    (-234,1302,27,0),(220,1115,12,0),(-184,517,29,28),
                    (208,156,24,28),(-229,336,14,28),(178,1693,18,28)):
        sign = 1 if z else -1
        outline = [(-.5,.03),(-.36,.13),(.13,.05),(.46,.09),(.27,-.08),
                   (-.17,-.06),(-.32,-.14)]
        part("Oxidised chip", [[(x+u*w*size,y+v*w*size,z+sign*lift) for u,v in outline]
                                for lift,size in ((-.5,1),(.27,1),(.75,.68))],rust)
