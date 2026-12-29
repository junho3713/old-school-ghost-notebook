"""Recessed school fire hose cabinet. Local +Z faces the corridor."""
from math import cos, sin, sqrt, tau

from make_curved_props import perimeter, sweep


def hydrant(t):
    t["asset"]("fireCabinet", 41.2)
    loft, box = t["loft"], t["box"]
    body, door, rim = "Fire | chassis", "Fire | porcelain", "Fire | worn edge"
    dark, steel, nickel = "Fire | reveal", "Fire | steel", "Fire | nickel"
    red, wine, ivory = "Fire | vermilion", "Fire | oxide", "Fire | switch"
    lens, core = "Fire | ruby glass", "Fire | Fresnel crown"
    t["MATERIALS"].update({
        body: ("adb4a5", 3), door: ("d8d5bc", 3), rim: ("b7bcaf", 3),
        dark: ("1e2524", 10), steel: ("53645f", 3), nickel: ("d3cdb6", 3),
        red: ("d22820", 3), wine: ("8a1e16", 3), ivory: ("e6ddc5", 10),
        lens: ("bd1d18", 6), core: ("f34a30", 6),
    })

    def panel(name, x, y, width, height, radius, sections, mat, steps=2):
        rings = [[(x + u, y + v, z) for u, v in
                  perimeter(width - 2*inset, height - 2*inset, radius - inset, steps)]
                 for z, inset in sections]
        return loft(name, rings, mat)

    def turn(name, x, y, sections, mat, sides=20):
        rings = [[(x + r*cos(i*tau/sides), y + r*sin(i*tau/sides), z)
                  for i in range(sides)] for z, r in sections]
        return loft(name, rings, mat)

    def screw(x, y, z):
        turn("Slotted screw", x, y, [(z, .0058), (z+.002, .0043)], nickel, 6)
        box("Slot", x, y, z+.0021, .0075, .0015, .0005, dark)

    # A continuous return flange surrounds the two inset panels. The thin
    # black reveal is visible between them, including behind the hinge pins.
    panel("Folded wall flange", 0, .89, .732, 1.51, .016,
          [(0, 0), (.023, 0), (.03, .004), (.033, .011)], body)
    box("Door seal", 0, .89, .033, .68, 1.455, .002, dark)
    panel("Upper alarm panel", 0, 1.439, .67, .346, .009,
          [(.033, 0), (.037, 0), (.041, .004)], rim)
    panel("Enamel hose door", 0, .712, .67, 1.088, .009,
          [(.033, 0), (.037, 0), (.041, .004)], door)
    for side in (-1, 1):
        for y in (1.289, 1.589):
            screw(side*.311, y, .041)

    # The bell sits behind a bank of pressed vents. Each slit has a dark
    # throat and a folded, overhanging lip which catches the torch.
    for row in range(-5, 6):
        y = 1.441 + row*.016
        span = sqrt(.09**2 - (row*.016)**2)
        x = -.202
        box("Bell opening", x, y, .041, span*2-.002, .009, .0016, dark)
        sections = [(x-span, .08), (x-span+.006, 1),
                    (x+span-.006, 1), (x+span, .08)]
        loft("Louvred lip", [[(u, y+dy, .041+dz*scale) for dy, dz in
              ((.001, 0), (.001, .004), (.004, .003), (.006, 0))]
              for u, scale in sections], door)

    # Prismatic pilot lamp. Keep its two glass colours exclusive to the lens
    # so the game can light it independently of the call point.
    turn("Lamp gasket", 0, 1.479, [(.04, .065), (.047, .066)], dark)
    turn("Nickel lamp socket", 0, 1.479,
         [(.046, .063), (.052, .063), (.056, .058)], nickel)
    ruby = turn("Stepped ruby lens", 0, 1.479, [
        (.053, .052), (.065, .052), (.068, .049), (.07, .051),
        (.076, .049), (.079, .046), (.081, .0475), (.088, .043),
        (.096, .035), (.102, .024), (.106, .011)
    ], lens)
    ruby.data.materials.append(t["material"](core))
    for face in ruby.data.polygons:
        if -face.center.y > .091:
            face.material_index = 1
    for name in (lens, core):
        shader = next(n for n in t["material"](name).node_tree.nodes
                      if n.type == "BSDF_PRINCIPLED")
        shader.inputs["Roughness"].default_value = .19
        shader.inputs["Coat Weight"].default_value = .46

    # Flat rectangles for the inspection label and the enamel push button.
    panel("Inspection frame", 0, 1.345, .158, .056, .007,
          [(.04, 0), (.045, .002)], steel)
    box("Inspection label", 0, 1.345, .045, .143, .046, .002, ivory)
    x, y = .202, 1.441
    turn("Alarm switch base", x, y, [(.04, .094), (.046, .096), (.052, .093)], wine)
    turn("Call point bezel", x, y, [
        (.051, .091), (.058, .089), (.064, .083), (.066, .074),
        (.066, .058), (.069, .053), (.069, .048), (.061, .045)
    ], red, 28)
    turn("Break seal", x, y, [(.059, .045), (.066, .043)], dark)
    turn("Ivory push button", x, y, [(.065, .038), (.067, .038), (.068, .035)], ivory)
    for side in (-1, 1):
        screw(x+side*.071, y, .066)

    # Three knuckles on each hinge, with the centre knuckle fixed to the door.
    for y in (.356, 1.068):
        box("Fixed hinge leaf", -.346, y, .036, .022, .106, .007, steel)
        box("Door hinge leaf", -.324, y, .043, .027, .055, .005, nickel)
        for sign in (-1, 0, 1):
            h = y + sign*.043
            half = .027 if sign == 0 else .016
            t["profiles"]("Hinge barrel", [
                (-.338, h-half, .044, .009, .009),
                (-.338, h+half, .044, .009, .009)
            ], nickel if sign == 0 else steel, 8)

    # A raised escutcheon supports the bent pull and its quarter-turn lock.
    x, y = .255, .788
    panel("Stamped escutcheon", x, y, .082, .244, .014,
          [(.04, 0), (.046, 0), (.049, .005)], steel)
    panel("Finger recess", x, y+.021, .061, .172, .011,
          [(.048, 0), (.05, .003)], dark)
    sweep(loft, "Nickel grab handle", [
        (x, y-.05, .047), (x, y-.05, .074), (x, y-.044, .086),
        (x, y-.032, .091), (x, y+.074, .091), (x, y+.086, .086),
        (x, y+.092, .074), (x, y+.092, .047)
    ], .0095, nickel, 8)
    turn("Cylinder lock", x, y-.089, [(.048, .019), (.056, .019), (.059, .016)], nickel, 12)
    box("Keyway", x, y-.089, .059, .0035, .019, .001, dark)
