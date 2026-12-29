"""Entry hall furniture, in metres. Local +Z points toward the visitor."""
from math import cos, pi, sin, tau

from make_curved_props import pressing, sweep
from make_locker_coat import locker_coat


ENTRANCE = ("entryBench", "hallClock", "lockerVents", "lockerCoat")


def entrance(tools):
    tools["MATERIALS"].update({
        "Hall | green enamel": ("45645c", 3),
        "Hall | chipped enamel": ("849387", 3),
        "Hall | aged nickel": ("b7ad91", 3),
        "Hall | ferrule": ("353b37", 9),
        "Hall | oak": ("a56838", 2),
        "Hall | honey": ("b07b46", 2),
        "Hall | end grain": ("764628", 2),
        "Hall | lacquer": ("633621", 2),
        "Hall | dark moulding": ("3d271f", 2),
        "Hall | brass": ("c8974f", 3),
        "Hall | polished bevel": ("e2be79", 3),
        "Hall | patina": ("81522b", 3),
        "Hall | shadow": ("222821", 10),
        "Hall | parchment": ("ede0bc", 7),
        "Hall | red hand": ("ae342b", 4),
    })
    bench(tools)
    clock(tools)
    vents(tools)
    locker_coat(tools)
    tools["root"].location.z = 1.15


def bench(t):
    t["asset"]("entryBench", 35.65)
    loft, box = t["loft"], t["box"]
    enamel, nickel = "Hall | green enamel", "Hall | aged nickel"
    chipped, rubber = "Hall | chipped enamel", "Hall | ferrule"

    # Five eased slats share the contact plane of the bag and notebook.
    for row in range(-2, 3):
        z = row * .116
        timber = "Hall | oak" if row % 2 else "Hall | honey"
        plank = pressing(loft, "Varnished ash slat", 0, .504, z,
                         1.7, .052, .108, .021, .009, timber, 4)
        plank.data.materials.append(t["material"]("Hall | end grain"))
        for face in plank.data.polygons:
            if abs(face.normal.x) > .84:
                face.material_index = 1
        for side in (-1, 1):
            x = side * .645
            t["profiles"]("Recessed seat bolt", [
                (x, .529, z, .013, .013), (x, .531, z, .013, .013),
                (x, .533, z, .010, .010), (x, .534, z, .007, .007)
            ], nickel, 10)
            box("Slot", x, .5341, z, .012, .0006, .002, rubber)

    # The bent steel uprights taper inward before meeting the seat rails.
    for side in (-1, 1):
        x = side * .645
        path = [(x, .026, -.234), (x, .366, -.208), (x, .397, -.203),
                (x, .419, -.19), (x, .434, -.168), (x, .44, -.133),
                (x, .44, .133), (x, .434, .168), (x, .419, .19),
                (x, .397, .203), (x, .366, .208), (x, .026, .234)]
        sweep(loft, "Continuous bow leg", path, .027, enamel, 12)
        pressing(loft, "Seat saddle", x, .47, 0, .088, .016, .542,
                 .017, .004, chipped, 2)
        sweep(loft, "Shoe rack bearer", [(x, .139, -.225), (x, .139, .225)],
              .018, enamel, 10)
        for sign in (-1, 1):
            z = sign * .234
            t["profiles"]("Non-slip boot", [
                (x, 0, z, .028, .028), (x, .006, z, .035, .035),
                (x, .016, z, .035, .035), (x, .052, z, .032, .032),
                (x, .056, z, .029, .029)
            ], rubber, 12)
            sweep(loft, "Rolled ferrule", [(x, .054, z), (x, .066, z)],
                  .031, nickel, 12)
            # Short welded arch, tucked under each long rail.
            sweep(loft, "Gusset", [
                (x, .265, sign * .215), (x - side * .03, .337, sign * .192),
                (x - side * .09, .39, sign * .171), (x - side * .19, .44, sign * .162)
            ], .013, chipped, 8)
            sweep(loft, "Bearer cap", [(x, .139, sign * .225),
                  (x + side * .029, .139, sign * .225),
                  (x + side * .032, .139, sign * .225)], [.012, .012, .008], nickel, 8)
    for sign in (-1, 1):
        sweep(loft, "Seat rail", [(-.645, .444, sign * .162), (.645, .444, sign * .162)],
              .019, enamel, 10)
    for row in range(-3, 4):
        sweep(loft, "Shoe rail", [(-.664, .164, row * .055), (.664, .164, row * .055)],
              .009, chipped if abs(row) < 3 else enamel, 8)


def clock(t):
    """Octagonal regulator. The origin is the spindle projected onto the wall."""
    t["asset"]("hallClock", 37)
    t["root"].location.z = .94
    loft, box = t["loft"], t["box"]
    walnut, dark = "Hall | lacquer", "Hall | dark moulding"
    gold, polish, bronze = "Hall | brass", "Hall | polished bevel", "Hall | patina"
    black = "Hall | shadow"

    def turn(name, x, y, sections, finish, sides=36):
        phase = pi / sides
        rings = [[(x + r * cos(phase + i * tau / sides),
                   y + r * sin(phase + i * tau / sides), z)
                  for i in range(sides)] for z, r in sections]
        return loft(name, rings, finish)

    # Real recess behind the pendulum, fluted stiles and projecting ogee sill.
    box("Regulator back", 0, -.39, .029, .39, .615, .055, dark, .009)
    box("Pendulum well", 0, -.44, .058, .316, .426, .01, black)
    for s in (-1, 1):
        x = .175 * s
        box("Door stile", x, -.426, .102, .054, .435, .137, walnut, .005)
        for offset in (-.015, .015):
            sweep(loft, "Staff bead", [(x + offset, -.63, .171),
                  (x + offset, -.242, .171)], .006, bronze, 8)
        box("Inner brass filet", .145 * s, -.431, .154, .008, .407, .011, gold)
        for y in (-.60, -.355):
            turn("Brass pin", x, y, [(.168, .006), (.174, .007), (.177, .004)], gold, 8)
    for y, w, h, d, finish in [
            (-.644, .412, .039, .167, walnut), (-.666, .432, .012, .179, gold),
            (-.691, .46, .042, .202, dark), (-.719, .417, .022, .171, walnut),
            (-.738, .36, .019, .155, dark)]:
        pressing(loft, "Stepped cornice", 0, y, d / 2, w, h, d, .014, .005, finish, 2)
    for s in (-1, 1):
        sweep(loft, "Pendulum harp", [(s * .022, -.211, .098),
              (s * .013, -.522, .098)], .005, gold, 8)
    box("Pendulum stem", 0, -.412, .095, .012, .399, .012, bronze)
    turn("Brushed pendulum", 0, -.505, [(.081, .089), (.092, .103), (.115, .104),
         (.119, .10), (.126, .091), (.137, .023)], gold, 32)
    turn("Pendulum boss", 0, -.505, [(.134, .024), (.14, .023), (.145, .012)], polish, 20)
    turn("Octagonal walnut case", 0, 0, [(.001, .309), (.014, .322), (.066, .322),
         (.082, .305), (.146, .305), (.16, .315), (.175, .315), (.187, .298)], walnut, 8)
    turn("Octagonal inset", 0, 0, [(.186, .291), (.193, .287), (.199, .278)], dark, 8)
    turn("Face surround", 0, 0, [(.198, .252), (.214, .248), (.223, .241)], bronze, 48)
    # An annulus keeps the dial behind the raised bezel.
    sections = [(.213, .236), (.222, .244), (.231, .243),
                (.239, .237), (.24, .226), (.234, .219), (.218, .218)]
    points = [(r * sin(i * tau / 48), r * cos(i * tau / 48), z)
              for z, r in sections for i in range(48)]
    faces = []
    for j in range(len(sections)):
        a, b = j * 48, (j + 1) % len(sections) * 48
        for i in range(48):
            k = (i + 1) % 48
            faces.append((a + i, a + k, b + k, b + i))
    t["mesh"]("Bezel", points, faces, gold)
    turn("Ivory dial", 0, 0, [(.222, .219), (.225, .219)], "Hall | parchment", 48)
    for i in range(8):
        a = i * tau / 8
        turn("Case stud", .263 * sin(a), .263 * cos(a),
             [(.199, .006), (.204, .008), (.208, .003)], polish, 8)

    # Match the stopped time on the classroom clocks and the payphone.
    for mark, length, width, depth in [(4 + 44 / 60, .132, .015, .231),
                                      (44 / 5, .187, .010, .237)]:
        a = tau * mark / 12
        shape = [(-width, -.027), (-width * .5, length * .46),
                 (-width, length * .74), (0, length), (width, length * .74),
                 (width * .5, length * .46), (width, -.027)]
        loft("Spade hand", [[(x * cos(a) + y * sin(a), y * cos(a) - x * sin(a), z)
                            for x, y in shape] for z in (depth, depth + .003)], black)
    sweep(loft, "Second hand", [(-.023, -.033, .244), (.108, .151, .244)],
          .0025, "Hall | red hand", 6)
    turn("Spindle", 0, 0, [(.224, .015), (.246, .015), (.25, .009)], polish, 12)


def vents(t):
    """Stamped hoods sit over the existing dark cutouts in the enamel print."""
    t["asset"]("lockerVents", 37.52)
    t["root"].location.z = .64
    for i in range(-1, 2):
        y = i * .043
        rows = []
        for x, bulge in [(-.144, .02), (-.139, .64), (-.129, 1),
                         (.129, 1), (.139, .64), (.144, .02)]:
            rows.append([(x, y + dy, z * bulge) for dy, z in [
                (.016, 0), (.015, .005), (.010, .013),
                (-.001, .017), (-.004, .016), (-.003, 0)]])
        hood = t["loft"]("Pressed louvre", rows, "Hall | chipped enamel")
        hood.data.materials.append(t["material"]("Hall | shadow"))
        for polygon in hood.data.polygons:
            if polygon.normal.z < -.45:
                polygon.material_index = 1
