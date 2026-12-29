"""Third cubicle. Cast brass pull and the original cleaner's plate, in mm.
The fixed piece starts at the door skin. The moving piece pivots on the X pin.
"""
from math import cos, sin, pi
from make_curved_props import perimeter, sweep

LATCH = ("stallEscutcheon", "stallBail")


def stall_latch(t):
    loft = t["loft"]
    brass, bright, aged, dark, nickel, enamel = [
        "Cubicle | " + name for name in ("brass", "wear", "oxide", "recess", "slot", "enamel")]
    t["MATERIALS"].update({
        brass: ("b38341", 3), bright: ("e2be79", 3), aged: ("79503a", 3),
        dark: ("212427", 3), nickel: ("b5c2c0", 3), enamel: ("163f37", 3)
    })

    def mm(point):
        return tuple(v*.001 for v in point)

    def stamp(name, mat, x, y, width, height, rad, back, front, lip):
        rows = [[mm((x+dx, y+dy, z)) for dx, dy in perimeter(
            width-2*inset, height-2*inset, rad-inset, 4)] for z, inset in
            ((back, 0), (front-lip, 0), (front-.29*lip, .29*lip), (front, lip))]
        loft(name, rows, mat)

    def disc(name, mat, x, y, levels, sides=16):
        loft(name, [[mm((x+r*cos(i*2*pi/sides), y+r*sin(i*2*pi/sides), z))
                     for i in range(sides)] for z, r in levels], mat)

    def rod(name, mat, points, radii, n=12):
        return sweep(loft, name, [mm(p) for p in points], [r*.001 for r in radii], mat, n)

    t["asset"]("stallEscutcheon", 54.1)
    stamp("Rubber bedding", dark, 0, -22, 228, 311, 25, -2, 3.2, 2)
    stamp("Deep pressed rim", aged, 0, -22, 224, 308, 24, 2.6, 9.6, 4)
    stamp("Worn brass lip", bright, 0, -22, 214, 298, 20, 9.1, 11.2, 1.2)
    stamp("Cast plate", brass, 0, -22, 208, 292, 17, 10.7, 13.1, 1.4)
    stamp("Enamel insert", enamel, 0, 69, 175, 73, 10, 12.5, 16.5, 2)
    for x in (-91, 91):
        for y in (-152, 109):
            disc("Domed flathead", nickel, x, y, [(12.6, 6.4), (14.4, 6.4), (16.8, 4.9)], 12)
            t["box"]("Driver slot", x*.001, y*.001, .0169, .0075, .0016, .00065, dark)
    for side in (-1, 1):
        x = side*43
        stamp("Hinge shoe", aged, x, 0, 25, 41, 9, 12.4, 22, 4)
        rod("Hinge cheek", brass, [(x, 0, 20), (x, 0, 30), (x, 0, 42), (x, 0, 49)],
            [10, 10, 10, 6])
        rod("Shouldered journal", aged, [(x+side*dx, 0, 39) for dx in (-10, -8, 7, 10)],
            [11, 14, 14, 11], 16)
        rod("Nickel cap", nickel, [(x+side*dx, 0, 39) for dx in (9, 11, 13)], [9, 9, 6])
    disc("Striker backing", dark, 0, -131, [(12.6, 22), (15, 24), (18, 24), (19, 19)], 24)
    disc("Bell metal striker", bright, 0, -131, [(18.4, 18), (22, 19), (27, 14), (28, 10)], 24)
    # Three chisel marks, close enough to be read through the opening in the ring.
    for x in (-16, 0, 16):
        rod("Notch", dark, [(x-3, -79, 13), (x-1, -66, 13.4), (x+4, -44, 13)],
            [.8, 2.5, .9], 6)

    t["asset"]("stallBail", 54.42)
    rod("Handle spindle", aged, [(x, 0, 0) for x in (-35, -28, -24, 24, 28, 35)],
        [7, 7, 10, 10, 7, 7], 16)
    # A forged loop with pinched shoulders and a heavier lower strike point.
    path = [(-22, 0, 0), (-23, -14, 0), (-31, -25, 0)]
    curve = [(-61*cos(a), -71+60*sin(a), 0) for a in [pi*(.27-1.54*i/24) for i in range(25)]]
    path += curve + [(31, -25, 0), (23, -14, 0), (22, 0, 0)]
    rod("Drop handle", brass, path, [7.3, 7.6, 7.9] +
        [8.2+2.65*sin(i*pi/24)**4 for i in range(25)] + [7.9, 7.6, 7.3], 12)
    for s in (-1, 1):
        rod("Turned collar", bright, [(s*x, 0, 0) for x in (26, 27, 31, 32)], [9, 11, 11, 9], 14)
