"""Retro inspection torch and articulated clamp. X, height, forward in mm."""
from math import cos, sin, tau
from mathutils import Vector


def watch_lamp(t):
    asset, mesh, loft = (t[k] for k in ("asset", "mesh", "loft"))
    asset("watchLamp", 51.65)
    t["MATERIALS"].update({
        "Watch | enamel": ("45645c", 3),
        "Watch | steel": ("384648", 3),
        "Watch | nickel": ("b5c2c0", 3),
        "Watch | brass": ("b38341", 3),
        "Watch | grip": ("923c32", 4),
        "Watch | rubber": ("1e2524", 10),
        "Watch | ivory": ("eae2bf", 10),
    })
    enamel, steel, nickel, brass, red, rubber, ivory = (
        "Watch | "+k for k in ("enamel", "steel", "nickel", "brass", "grip", "rubber", "ivory"))

    def turned(name, center, axis, section, mat, sides=12, hollow=False):
        # Hollow profiles return to the first station, leaving a true bore.
        u = axis.orthogonal().normalized()
        v = axis.cross(u)
        rim = [u*cos(k*tau/sides)+v*sin(k*tau/sides) for k in range(sides)]
        rows = [[tuple((center+axis*z+d*r)*.001) for d in rim] for z,r in section]
        if not hollow:
            return loft(name,rows,mat)
        pts = [p for row in rows for p in row]
        faces = []
        for j in range(len(section)):
            for i in range(sides):
                a,b = j*sides+i,j*sides+(i+1)%sides
                faces.append((a,b,(b+sides)%len(pts),(a+sides)%len(pts)))
        return mesh(name,pts,faces,mat)

    def rod(name, a, b, radius, mat, sides=10):
        return turned(name,a,(b-a).normalized(),[(0,radius),((b-a).length,radius)],mat,sides)

    # The lamp tracks the left prosthetic eye after the head's nine-degree cant.
    lens = Vector((-308,1176,320))
    axis = (Vector((-58,1695,113))-lens).normalized()
    pivot = Vector((-axis.z,0,axis.x)).normalized()
    across = axis.cross(pivot)

    def barrel(name, profile, mat, sides=16, hollow=False):
        return turned(name,lens,axis,profile,mat,sides,hollow)

    grip = [(-215,25),(-210,29),(-193,29)]
    for i in range(4):
        z = -190+i*7
        grip.extend(((z,30.8),(z+3,30.8),(z+5,29)))
    grip.extend(((-72,29),(-65,31),(-60,31)))
    barrel("Fluted battery tube",grip,red)
    barrel("Threaded end cap",[(-227,25),(-224,31),(-212,31),(-209,28)],rubber)
    barrel("Tail ring",[(-220,29),(-220,33),(-215,33),(-215,29)],brass,16,True)
    barrel("Flared lamp bell",[(-63,30),(-57,33),(-47,34),(-32,43),
                             (-27,45),(-12,45),(-9,43)],steel,20)
    barrel("Rolled bezel",[(-22,44),(-20,48),(-16,49),(-1,49),(2,46),
                          (2,40),(-1,39),(-12,39)],rubber,20,True)
    barrel("Bezel trim",[(-15,47),(-14,51),(-9,51),(-8,47)],brass,20,True)
    barrel("Silvered reflector",[(-14,38),(-1,41),(-1,35),(-7,18),(-7,8)],nickel,20)
    barrel("Domed bulb",[(-11,11),(-4,12),(-2,9),(0,5)],ivory,12)

    def slider(name, profile, mat):
        rows = []
        for height, half, length in profile:
            ring = []
            for x,z in ((half,length-3),(half-3,length),(-half+3,length),(-half,length-3),
                        (-half,-length+3),(-half+3,-length),(half-3,-length),(half,-length+3)):
                ring.append(tuple((lens+axis*(z-96)+pivot*height+across*x)*.001))
            rows.append(ring)
        loft(name,rows,mat)

    slider("Switch escutcheon",[(25,12,20),(32,12,20),(34,10,18)],rubber)
    slider("Amber thumb slide",[(32,8,13),(38,8,13),(40,6,11)],brass)
    for z in (-102,-96,-90):
        center = lens+axis*z+pivot*40
        rod("Thumb ridge",center-across*5,center+across*5,1.4,ivory,6)

    # Fit the tapered pedestal below the cast torso. The stem narrows from
    # 68 mm at y=220 to 43 mm at y=590 and is centred 10 mm behind the origin.
    up = Vector((0,1,0))
    front = Vector((0,0,1))
    base = Vector((0,380,-10))
    turned("Tapered clamp collar",base,up,
           [(-30,58),(-30,69),(-26,73),(26,69),(30,65),(30,54)],enamel,12,True)
    for y,r in ((-20,73),(20,70)):
        turned("Clamping band",base,up,[(y-4,r-4),(y-4,r+1),(y+4,r+1),(y+4,r-4)],
               steel,12,True)
    shoulder = Vector((-92,380,37))
    elbow = Vector((-415,673,175))
    saddle = lens-axis*141
    wrist = saddle-pivot*46
    rod("Clamp socket",base+Vector((-55,0,32)),shoulder,21,steel,12)
    turned("Clamp screw boss",base,front,[(64,15),(78,15),(82,12)],steel)
    turned("Thumb screw",base,front,[(80,7),(90,7),(92,15),(98,15),(100,13)],brass)
    rod("Tommy bar",base+Vector((-23,-7,95)),base+Vector((23,7,95)),3,nickel,8)
    barrel("Rubber-lined cradle",[(-158,27),(-158,33),(-155,36),(-127,36),
                                  (-124,33),(-124,27)],enamel,16,True)

    def joint(name, center, normal, r):
        turned(name,center,normal,[(-16,r-4),(-13,r),(13,r),(16,r-4)],enamel,14)
        turned("Pivot washer",center,normal,[(14,r*.66),(19,r*.66),(20,r*.60)],nickel)
        turned("Hex locknut",center,normal,[(18,10),(26,10),(28,8)],brass,6)
        turned("Axle stub",center,normal,[(26,5),(30,5)],steel,8)

    joint("Foot pivot",shoulder,front,32)
    joint("Elbow swivel",elbow,front,35)
    joint("Tilt head",wrist,-pivot,29)
    # Parallel links in the lower arm and a telescoping upper stay.
    side = (elbow-shoulder).cross(front).normalized()
    for s in (-18,18):
        rod("Parallel link",shoulder+side*s,elbow+side*s,9,steel)
    delta = wrist-elbow
    direction = delta.normalized()
    rod("Enamel extension tube",elbow,elbow+delta*.63,16,enamel,12)
    rod("Polished slide",elbow+delta*.57,wrist,11,nickel,12)
    turned("Compression ferrule",elbow+delta*.62,direction,
           [(-14,14),(-11,19),(5,19),(10,16),(10,9),(-14,9)],brass,12,True)
