"""Fixed classroom wall fan, in metres. The mounting plate meets the wall at Z=0."""
from math import cos, pi, radians, sin, tau

from make_curved_props import perimeter, sweep


def wall_fan(t):
    t["asset"]("wallFan", 39)
    t["root"].location.z = 1.12
    loft, mesh = t["loft"], t["mesh"]
    cream, enamel, jade = "Fan | porcelain", "Fan | motor green", "Fan | aged jade"
    steel, tarnish, trim = "Fan | wire", "Fan | rim", "Fan | brass"
    dark, red, twine = "Fan | slot", "Fan | index", "Fan | cord"
    oxide = "Fan | oxidation"
    t["MATERIALS"].update({
        cream: ("d8d5bc", 3), enamel: ("39756b", 3), jade: ("619e91", 4),
        steel: ("b7bcaf", 3), tarnish: ("65786b", 3), trim: ("b38341", 3),
        dark: ("29302f", 10), red: ("923c32", 4), twine: ("dfd7bb", 9),
        oxide: ("79503a", 3),
    })

    # Tilt the motor, impeller and guards together. The pull cords hang plumb.
    tilt = radians(17)
    cs, sn = cos(tilt), sin(tilt)

    def head(x, y, z):
        return x, y*cs-z*sn, .368+y*sn+z*cs

    def polar(radius, angle, z):
        return head(radius*cos(angle), radius*sin(angle), z)

    def turn(name, profile, material, count=20):
        return loft(name, [[polar(r, i*tau/count, z) for i in range(count)]
                           for r, z in profile], material)

    def hoop(name, profile, material, count=36):
        # Close both seams so the light can catch either side of the wire.
        n = len(profile)
        vertices = [polar(r, i*tau/count, z) for i in range(count) for r, z in profile]
        faces = []
        for i in range(count):
            a, b = i*n, ((i+1) % count)*n
            for j in range(n):
                k = (j+1) % n
                faces.append((a+j, a+k, b+k, b+j))
        mesh(name, vertices, faces, material)

    # Curve the two faces of each paddle around a common leading edge.
    # All four blade roots disappear into the hub.
    stations = [
        # radius, sweep, half angle, pitch at the trailing edge
        (.037, -.26, .33, .011), (.068, -.22, .41, .021),
        (.112, -.14, .445, .026), (.172, -.025, .468, .027),
        (.22, .058, .422, .025), (.249, .128, .334, .02),
        (.268, .196, .197, .012), (.273, .222, .078, .005),
    ]
    for i in range(4):
        rows = []
        for r, angle, width, pitch in stations:
            row = []
            for u, skin in [(-1, 0), (-.65, .002), (0, .002), (.65, .002),
                            (1, 0), (.65, -.002), (0, -.002), (-.65, -.002)]:
                z = pitch*(u+.38*(1-u*u))+skin
                row.append(polar(r, angle+i*pi/2+.38+u*width, z))
            rows.append(row)
        loft("Cambered jade blade", rows, jade)
    turn("Blade boss", [(.047, -.044), (.061, -.021), (.063, .022),
                        (.056, .043), (.032, .052)], enamel, 16)

    # One drawn metal can with a stepped end bell, rolled band and cooling slots.
    turn("Motor case", [(.046, -.24), (.068, -.232), (.085, -.214),
                        (.092, -.19), (.092, -.115), (.088, -.098),
                        (.073, -.087), (.072, -.059), (.031, -.051), (.029, -.03)], cream)
    turn("Motor seam", [(.093, -.17), (.094, -.157), (.093, -.153)], enamel)
    for i in range(12):
        a = i*tau/12
        sweep(loft, "Vent recess", [polar(.092, a, -.149), polar(.092, a, -.116)], .004, dark, 4)
    sweep(loft, "Oscillation pin", [head(0, .084, -.192), head(0, .119, -.192),
                                  head(0, .121, -.192), head(0, .14, -.192)],
          [.009, .009, .019, .018], enamel, 10)

    # Front and rear baskets meet under a folded channel and an enamel snap rim.
    hoop("Rolled basket rim", [(.299, -.014), (.305, -.017), (.31, -.01),
                              (.31, .012), (.305, .017), (.299, .014)], cream)
    hoop("Guard join", [(.309, -.005), (.312, 0), (.309, .005)], enamel)
    # Spring clips wrap over the join. Expose the undercoat near the worn folds.
    for i in range(3):
        a = pi/2+i*tau/3
        folds = [(.294, -.021), (.306, -.02), (.313, -.013),
                 (.313, .014), (.308, .021), (.294, .024)]
        loft("Basket clip", [[polar(r+dr, a+u, z) for dr, u in
             [(-.003, -.032), (.003, -.032), (.003, .032), (-.003, .032)]]
             for r, z in folds], tarnish)
        sweep(loft, "Clip rivet", [polar(.301, a, .02), polar(.302, a, .028)], .006, trim, 8)
        for sign in (-1, 1):
            flecks = [(.031, .005), (.064, .004), (.049, .0025),
                      (.085, .001), (.061, .0012), (.039, .0015), (.031, 0)]
            mesh("Worn edge", [polar(.299+dr, a+sign*w, .015+dr*.5)
                               for w, dr in flecks], [(0, 1, 2, 3, 4, 5, 6)], oxide)
    for i in range(36):
        a = i*tau/36
        sweep(loft, "Guard spoke", [polar(.065, a-.068, .091), polar(.194, a-.025, .075),
                                    polar(.272, a, .054), polar(.304, a, .012)], .0026, steel, 4)
        if i % 2 == 0:
            sweep(loft, "Rear guard spoke", [polar(.065, a, -.079), polar(.252, a, -.057),
                                              polar(.304, a, -.012)], .0029, tarnish, 4)
    for r, z, finish in [(.194, .075, steel), (.271, .054, cream), (.252, -.057, tarnish)]:
        hoop("Guard tie ring", [(r-.0036, z), (r+.002, z-.0035), (r+.002, z+.0035)], finish)
    turn("Badge surround", [(.068, .083), (.075, .088), (.074, .098),
                            (.067, .105), (.056, .105)], enamel, 24)
    turn("Brass bezel", [(.057, .104), (.055, .109), (.051, .11)], trim, 24)
    turn("Badge face", [(.048, .109), (.045, .112)], cream, 24)
    for i in range(3):
        a = i*tau/3
        petal = [(.004, 0), (.015, -.25), (.031, -.15), (.036, .26),
                 (.031, .74), (.026, .46), (.013, .33)]
        loft("Pinwheel inlay", [[polar(r, a+offset, z) for r, offset in petal]
                               for z in (.111, .114)], enamel)

    # Wall side. The upper fork pivots through the underside of the motor.
    def plate(name, profile, material):
        loft(name, [[(u, v-.114, z) for u, v in perimeter(w, h, radius, 3)]
                    for z, w, h, radius in profile], material)

    plate("Mounting plate", [(0, .182, .33, .042), (.017, .182, .33, .042),
                             (.022, .171, .319, .037)], enamel)
    plate("Switch housing", [(.021, .155, .3, .035), (.062, .153, .283, .042),
                             (.081, .137, .262, .044), (.089, .11, .24, .039)], cream)
    for side in (-1, 1):
        x = side*.044
        sweep(loft, "Tilting arm", [(x, -.168, .073), (x, -.122, .161),
                                    (x, -.092, .183), (x, -.032, .194)], .02, enamel, 8)
    sweep(loft, "Pivot barrel", [(-.071, -.033, .194), (.071, -.033, .194)], .036, enamel, 12)
    sweep(loft, "Pivot bolt", [(-.078, -.033, .194), (.078, -.033, .194)], .018, trim, 6)
    # Slack in the lead lets the head swivel without hauling on its socket.
    sweep(loft, "Motor flex", [(-.057, .06, .163), (-.077, .028, .158),
                               (-.092, -.046, .157), (-.095, -.115, .14),
                               (-.089, -.145, .11), (-.07, -.145, .053)], .0045, dark, 7)
    sweep(loft, "Speed selector", [(0, -.189, .086), (0, -.189, .099),
                                    (0, -.189, .104)], [.03, .03, .025], dark, 12)
    sweep(loft, "Speed marker", [(0, -.186, .104), (.014, -.17, .104)], .0035, red, 5)
    for side, length in [(-1, .928), (1, .804)]:
        x = side*.046
        t["profiles"]("Cord guide", [(x, y, .062, r, r)
                      for y, r in [(-.256, .007), (-.248, .01), (-.237, .011)]], trim, 8)
        sweep(loft, "Braided pull", [(x, -.226, .062), (x, -length, .062)], .003, twine, 5)
        t["profiles"]("Switch pull", [(x, -length+y, .062, r, r)
                       for y, r in [(-.023, .009), (-.017, .016), (.007, .014), (.031, .006)]],
                      enamel if side < 0 else cream, 10)
        t["profiles"]("Pull ferrule", [(x, -length+y, .062, .008, .008)
                       for y in (.026, .037)], trim, 8)
