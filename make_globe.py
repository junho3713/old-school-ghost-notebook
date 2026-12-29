"""Desk globe. Coordinates are metres above the centre of the wooden foot."""
from math import cos, pi, radians, sin, tau


def globe(t):
    t["asset"]("deskGlobe", 42)
    loft, mesh = t["loft"], t["mesh"]
    paper = "Globe | printed gores"
    brass, gold, patina = "Globe | brass", "Globe | bright brass", "Globe | patina"
    walnut, edge, felt = "Globe | walnut", "Globe | oiled edge", "Globe | felt"
    t["MATERIALS"].update({
        paper: ("729fa8", 7), brass: ("c8974f", 3), gold: ("e2be79", 3),
        patina: ("81522b", 3), walnut: ("633621", 2), edge: ("3d271f", 2),
        felt: ("353b37", 9),
    })

    # The renderer projects the map onto this surface in local coordinates.
    # Its central meridian faces +Z and east is to the right when viewed head-on.
    centre, radius, tilt = .264, .145, radians(23.5)
    cs, sn = cos(tilt), sin(tilt)

    def axis(x, y, z):
        return x*cs+y*sn, centre+y*cs-x*sn, z

    latitudes, longitudes = 16, 32
    vertices = [axis(0, -radius, 0)]
    faces = []
    for row in range(1, latitudes):
        latitude = pi*(row/latitudes-.5)
        width, height = radius*cos(latitude), radius*sin(latitude)
        for col in range(longitudes):
            longitude = tau*(col/longitudes-.5)
            vertices.append(axis(width*sin(longitude), height, width*cos(longitude)))
    north = len(vertices)
    vertices.append(axis(0, radius, 0))
    for col in range(longitudes):
        a, b = col+1, (col+1) % longitudes+1
        faces.append((0, b, a))
        for row in range(latitudes-2):
            faces.append((a, b, b+longitudes, a+longitudes))
            a, b = a+longitudes, b+longitudes
        faces.append((a, b, north))
    mesh("Varnished paper globe", vertices, faces, paper)

    # The machined half-meridian cradles both poles. Its broad front edge
    # carries the latitude graduations and the bright chamfer catches light.
    def arc(radius, angle, depth):
        return axis(radius*sin(angle), radius*cos(angle), depth)

    section = [(.154, -.005), (.156, -.007), (.169, -.007), (.172, -.004),
               (.172, .004), (.169, .007), (.156, .007), (.154, .005)]
    meridian = loft("Cast half meridian", [
        [arc(r, i*pi/36, depth) for r, depth in section] for i in range(37)
    ], brass)
    meridian.data.materials.append(t["material"](gold))
    for face in meridian.data.polygons:
        if .5 < abs(face.normal.y) < .95:
            face.material_index = 1

    ticks, marks = [], []
    for sign in (-1, 1):
        for degree in range(5, 180, 5):
            angle = radians(degree)
            half = .007 if degree % 15 == 0 else .004
            end = .168 if degree % 15 == 0 else .163 if degree % 10 == 0 else .16
            index = len(ticks)
            for r, offset in [(.156, -half), (end, -half), (end, half), (.156, half)]:
                ticks.append(arc(r, angle+offset, sign*.0074))
            face = (index, index+1, index+2, index+3)
            marks.append(face[::-1] if sign == 1 else face)
    # 24-hour scale on the small disc immediately above the north pole.
    for hour in range(24):
        angle = tau*hour/24
        inner = .019 if hour % 6 == 0 else .024 if hour % 3 == 0 else .027
        index = len(ticks)
        for r, offset in [(inner, .018), (.03, .018), (.03, -.018), (inner, -.018)]:
            ticks.append(axis(r*cos(angle+offset), .1525, r*sin(angle+offset)))
        marks.append((index, index+1, index+2, index+3))
    mesh("Engraved latitude scale", ticks, marks, patina)

    def spindle(name, side, profile, material, count=12):
        loft(name, [[axis(r*cos(j*tau/count), side*height, r*sin(j*tau/count))
                     for j in range(count)] for height, r in profile], material)

    for side in (-1, 1):
        spindle("Pole washer", side, [(.144, .019), (.146, .018), (.149, .012)], patina)
        spindle("Brass spindle", side, [(.148, .007), (.174, .007)], gold)
        spindle("Pivot nut", side, [(.171, .01), (.179, .01), (.181, .007)], brass, 6)
    spindle("Hour circle", 1, [(.148, .021), (.15, .032), (.152, .032)], gold, 20)
    spindle("Domed finial", 1, [(.18, .007), (.184, .009), (.19, .007), (.193, .003)], gold)

    def turn(name, profile, count):
        # Each row sets the finish up to the next cut of the lathe. The inlay
        # shares edges with the wood so that no internal end caps are needed.
        obj = t["profiles"](name, [(0, h, 0, r, r) for h, r, _ in profile], profile[0][2], count)
        materials = list(dict.fromkeys(mat for _, _, mat in profile))
        for mat in materials[1:]:
            obj.data.materials.append(t["material"](mat))
        for face in obj.data.polygons:
            row = min(face.vertices)//count
            face.material_index = materials.index(profile[row][2])

    turn("Stepped walnut plinth", [
        (0, .099, felt), (.003, .099, walnut), (.003, .108, walnut),
        (.009, .114, brass), (.012, .114, walnut), (.017, .11, edge),
        (.02, .106, edge), (.022, .1, walnut), (.025, .097, walnut),
        (.029, .089, walnut), (.032, .073, walnut), (.033, .045, walnut),
    ], 24)
    turn("Baluster and socket", [
        (.032, .045, walnut), (.035, .047, walnut), (.04, .044, walnut),
        (.042, .038, gold), (.045, .037, gold), (.047, .032, walnut),
        (.054, .025, walnut), (.064, .021, walnut), (.075, .024, walnut),
        (.084, .035, brass), (.09, .035, brass), (.097, .026, brass),
    ], 20)
