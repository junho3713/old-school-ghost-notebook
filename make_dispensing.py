"""Enamel specimen door and its removable instrument tray, drawn in mm.
The door origin is the knuckle axis. Local +Z faces out into the ward.
"""
from math import sin, cos, tau
from make_curved_props import perimeter, sweep, pressing

DISPENSING = ("dispensaryDoor", "specimenTray")


def dispensing(t):
    loft = t["loft"]
    # Keep the existing 8-bit school palette intact.
    paint, edge, patina, black, brass, bright, steel, felt, bottle = [
        "Ward | " + name for name in ("enamel", "nickel", "seal", "slot",
                                      "brass", "rim", "steel", "cloth", "glass")]
    t["MATERIALS"].update({
        paint: ("809f92", 4), edge: ("b5c2c0", 3), patina: ("45645c", 3),
        black: ("212427", 3), brass: ("b38341", 3), bright: ("e2be79", 3),
        steel: ("67746a", 3), felt: ("476562", 9), bottle: ("3b5b57", 3)
    })

    def mm(xyz):
        return tuple(q*.001 for q in xyz)

    def panel(name, mat, x, y, w, h, rad, back, front, roll=2, steps=4):
        # A shallow rolled lip on the exposed edge of a pressed part.
        return loft(name, [[mm((x+a, y+b, z)) for a,b in
                            perimeter(w-2*r, h-2*r, rad-r, steps)]
                           for z,r in [(back,0),(front-roll,0),
                                       (front-.29*roll,.29*roll),(front,roll)]], mat)

    def spindle(name, mat, x, y, rows, sides=20):
        return loft(name, [[mm((x+r*cos(i*tau/sides), y+r*sin(i*tau/sides), z))
                            for i in range(sides)] for z,r in rows],mat)

    def pipe(name, mat, points, radii, sides=12):
        return sweep(loft, name, [mm(p) for p in points], [q*.001 for q in radii], mat, sides)

    def screw(x, y, z):
        spindle("Countersunk screw", edge, x, y, [(z-1,5.6),(z+1,5.6),(z+2.2,4)], 10)
        t["box"]("Screw slot",x*.001,y*.001,(z+2.2)*.001,.007,.0018,.0008,black)

    t["asset"]("dispensaryDoor", 52.08)
    panel("Enamel leaf",paint,348,817,686,1562,22,-24,19,7,6)
    panel("Window gasket",patina,348,1354,594,371,36,17,34,7,6)
    panel("Polished frame",edge,348,1354,577,354,30,32,39,3)
    panel("Rubber edge",black,348,1354,560,338,25,37,43,2)
    panel("Smoke glass",bottle,348,1354,543,320,19,41,47,2)
    for x in range(96,610,21):
        # Raised vertical half-rounds catch narrow highlights from the torch.
        pipe("Fluted glass",bottle,[(x,1205,46),(x,1213,46),(x,1495,46),(x,1503,46)],
             [2,7,7,2],8)
    panel("Nameplate frame",brass,347,1070,417,126,12,17,39,4)
    panel("Label well",black,347,1070,388,104,6,38,42,2)
    for x in (146,548):
        screw(x,1070,39)
    for y in (165,817,1470):
        panel("Hinge strap",steel,42,y,76,87,8,18,27,3)
        pipe("Hinge pin",edge,[(7,y+d,21) for d in (-57,-54,-45,45,54,57)],
             [7,11,12,12,11,7])
        for dy in (-22,22):
            screw(60,y+dy,27)

    # Bolt and its swept swan-neck handle. The 03 key seats at (594,794,66).
    panel("Oxidised keeper",patina,594,759,112,410,34,16,30,5)
    panel("Lock backing",brass,594,795,92,149,36,29,36,3)
    spindle("Inset cylinder",black,594,794,[(34,38),(39,38),(43,35)])
    spindle("Burnished bezel",brass,594,794,[(41,33),(47,36),(53,35),(60,28)],32)
    spindle("Catch light",bright,594,794,[(58,29),(61,28),(64,24)],32)
    spindle("Key seat",brass,594,794,[(62,22),(66,21)],28)
    # One continuous keyway, with no coplanar throat over the circular bore.
    outline=[(6,-22)]+[(9*cos(tau*i/24),9*sin(tau*i/24)) for i in range(-4,17)]+[(-6,-22)]
    loft("Keyhole",[[mm((594+x,794+y,z)) for x,y in outline] for z in [65,67]],black)
    for y in (743,849,941,579):
        screw(594,y,36 if 730<y<860 else 30)
    for y in (636,909):
        spindle("Pull collar",steel,594,y,[(28,28),(33,29),(38,24),(41,19)])
    pipe("Swan neck pull",edge,[
        (594,636,38),(594,636,56),(608,641,78),(635,653,93),(649,674,98),
        (650,718,99),(650,834,99),(649,871,98),(636,892,93),(608,904,78),
        (594,909,56),(594,909,38)],
        [15,13,11,10,11,13,13,11,10,11,13,15],16)
    # Stamped cooling louvres with a recessed dark throat.
    for y in (231,271,311,351):
        panel("Vent well",patina,348,y,342,29,13,17,23,2)
        panel("Pressed slat",paint,348,y+4,350,23,10,21,36,6)

    # Bottom of the leaf is the reference. The cabinet has a 36 mm plinth.
    for part in t["collection"].objects:
        if part.type == "MESH":
            part.location.z -= .036
    t["asset"]("specimenTray",53.18)
    # Curved upturned rim and a flat foot. The resting plane is 37 mm up.
    ring_rows=[(290,202,0),(308,220,4),(330,242,21),(350,262,43),
               (354,266,48),(350,262,51),(341,253,51),(336,248,47),
               (315,227,22),(300,212,13)]
    loft("Rolled kidney tray", [[mm((x,y,z)) for x,z in perimeter(w,d,33,7)]
                                 for w,d,y in ring_rows], paint)
    pressing(loft,"Surgical felt",0,.024,0,.301,.026,.213,.032,.006,felt,5)
    for sign in (-1,1):
        pipe("Cradle stop",steel,[(sign*114,32,-72),(sign*114,48,-64),
              (sign*114,53,-51),(sign*114,53,51),(sign*114,48,64),(sign*114,32,72)],
             [7,8,8,8,8,7])
    pipe("Drawer ring",edge,[(-64,38,117),(-64,38,144),(-51,38,155),
          (51,38,155),(64,38,144),(64,38,117)],[6,5,5,5,5,6])
