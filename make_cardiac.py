"""An old painted teaching insert. The eight stops are 45 degrees apart.
Units below are millimetres. Origin matches the original removable heart.
"""
from math import sin, cos, tau
from make_curved_props import sweep


def cardiac(t):
    t["asset"]("cardiacInsert", 51.12)
    loft = t["loft"]
    swatches = {
        "resin": ("ad6256",4), "warm": ("aa766a",4), "vein": ("698889",4),
        "rim": ("e2be79",3), "ochre": ("b38341",3), "iron": ("393433",3),
        "stripe": ("b5c2c0",3), "stain": ("923c32",4), "oxide": ("81522b",3),
    }
    t["MATERIALS"].update({"Cardiac | "+k: v for k,v in swatches.items()})

    def mat(k):
        return "Cardiac | "+k

    def mm(p):
        return tuple(q*.001 for q in p)

    def tube(name, shade, points, radii, sides=9):
        return sweep(loft, name, list(map(mm,points)), [r*.001 for r in radii], mat(shade), sides)

    def lobe(name, shade, rows):
        return loft(name,[[mm((x+rx*cos(i*tau/24),y,z+rz*sin(i*tau/24))) for i in range(24)]
                          for y,x,z,rx,rz in rows],mat(shade))

    lobe("Painted resin ventricle","resin",[
        (0,18,1,6,6),(6,16,2,16,12),(20,11,4,28,21),(39,7,4,41,28),
        (62,2,1,54,38),(81,0,-2,60,44),(106,-3,-4,63,46),(124,-4,-1,62,43),
        (142,-9,0,54,34),(152,-12,0,39,26),(159,-12,1,22,15)])
    lobe("Right atrium","warm",[(104,-41,5,19,17),(117,-43,7,23,22),(127,-45,10,24,26),
        (137,-45,11,25,26),(145,-44,11,24,24),(155,-40,8,20,22),(162,-37,6,14,14),(164,-35,6,8,8)])
    lobe("Pulmonary atrium","warm",[(112,29,1,21,14),(133,38,1,23,25),(149,35,-2,20,21),
        (161,31,-6,13,15),(163,31,-5,7,7)])
    tube("Aortic arch","stain",[(8,125,1),(10,157,-4),(7,174,-4),(-4,183,0),
        (-18,183,3),(-27,173,8),(-30,145,12)],[17,17,16,15,15,14,13],16)
    tube("Pulmonary trunk","vein",[(-29,130,19),(-22,144,30),(-8,154,35),
        (12,158,31),(28,160,22),(45,161,14)],[15,14,14,13,12,11],16)
    # Contrasting hollow cap faces are separate paint layers on the cast vessels.
    for x,y,z,dx,r in [(-14,204,6,-3,5),(-2,210,3,0,5),(11,203,0,4,5),(-47,177,1,-3,9),(39,170,-6,3,10)]:
        tube("Vessel stub","resin",[(x-dx,y-20,z-4),(x,y-3,z),(x,y,z)],[r+1,r,r+.5],12)
        tube("Inlet recess","iron",[(x,y-.5,z),(x,y+.6,z)],[r*.74,r*.69],12)
    for shade,pts,r in [
        ("rim",[(-27,133,23),(-19,119,43),(-6,103,43),(2,88,43),(5,63,39),
                (13,42,32),(16,19,24),(17,10,14)],[4,4,3.7,3.3,3,2.6,1.7,1]),
        ("rim",[(4,75,39),(-12,62,38),(-18,54,31),(-30,49,21)],[3,2,1.6,.9]),
        ("rim",[(-6,104,43),(14,106,41),(35,104,34),(48,93,22)],[3.6,2.8,2,1]),
        ("vein",[(-35,130,31),(-29,111,38),(-20,95,41),(-4,81,43),
                 (-2,65,39),(8,46,35),(8,29,24)],[4,4,3.3,3,2.7,2,1]),
        ("vein",[(-20,95,41),(-34,89,34),(-46,79,25),(-53,77,17)],[3,2.1,1.6,1]),
        ("vein",[(28,141,24),(44,129,24),(52,110,18),(56,99,7)],[5,4,3,1.7])]:
        tube("Raised painted branch",shade,pts,r)
    # One lathed, bevelled cross section. Its recessed centre is the seat for
    # the actual specimen pin, inserted by the player in the assembly screen.
    def lathe(name, shade, profile, x=0,y=100,n=48):
        return loft(name,[[mm((x+r*cos(i*tau/n),y+r*sin(i*tau/n),-d)) for i in range(n)]
                          for r,d in profile],mat(shade))
    lathe("Mounting bed","iron",[(35,23),(40,31),(41,47),(39,52)])
    lathe("Lock plate","ochre",[(38,49),(39,51),(39,55),(37,58),(21,58),
                               (19,56),(19,53),(14,51)])
    lathe("Key well","iron",[(18.6,51.5),(18.6,54),(17.5,55),(14,55),(11,53)])
    lathe("Recessed tube","oxide",[(10,52.5),(10,55),(8,55.5),(7,53.6)])
    tube("Empty keyway","iron",[(-6,100,-53.4),(6,100,-53.4)],[1.1,1.1],8)
    for i in range(8):
        a=i*tau/8
        def xy(u,v,z):
            return mm((u*cos(a)-v*sin(a),100+u*sin(a)+v*cos(a),-z))
        def mark(name,shape,d,h,key):
            loft(name,[[xy(u,v,z) for u,v in shape] for z in [d,h]],mat(key))
        mark("Index line",[(26,-1),(34,-1),(34,1),(26,1)],57,58.5,"iron")
        if i%2==0:
            for s in [-1,1]:
                mark("Double index",[(30,s*3),(34,s*3),(34,s*4.1),(30,s*4.1)],57.5,58.6,"rim")
        else:
            b=a+tau/16
            x,y=30*cos(b),100+30*sin(b)
            lathe("Plate screw","stripe",[(3.5,57),(3.5,58.7),(2.6,60)],x,y,12)
            tube("Screw slot","iron",[(x-2,y-1,-59.9),(x+2,y+1,-59.9)],[.56,.56],6)
    # A subtle seam follows the two halves of the mould.
    for s in (-1,1):
        tube("Casting seam","stain",[(s*37+6,39,2),(s*53+2,63,1),(s*60,81,-2),
             (s*63-3,106,-4),(s*62-4,124,-1),(s*54-9,142,1)],[1.2,1.4,1.5,1.5,1.4,1.2],6)
