"""One classroom drape, in metres from the outermost ring on the rail."""
from math import cos, pi, sin, tau


def curtain(t):
    t["asset"]("schoolCurtain", 40)
    t["root"].location.z = 2.77
    linen, facing, tie = "Drape | celadon", "Drape | selvedge", "Drape | tieback"
    thread, ring, stud = "Drape | thread", "Drape | bone", "Drape | snap"
    t["MATERIALS"].update({
        linen: ("89aa9d", 9), facing: ("698f83", 9), tie: ("31584f", 9),
        thread: ("a8b0a2", 9), ring: ("e5e6d4", 10), stud: ("bea47e", 3),
    })

    # Drop, outside edge, leading edge, pleat depth, drift of the fold line.
    # The leading edge hangs loose under the rings, then sweeps to the tie.
    rows = [
        (.029, 0, .648, .030, 0),
        (.083, 0, .649, .036, .024),
        (.088, 0, .650, .038, .027),
        (.305, .002, .628, .058, .10),
        (.626, .012, .564, .063, .23),
        (.955, .027, .448, .056, .12),
        (1.208, .035, .326, .051, -.09),
        (1.342, .045, .223, .040, -.15),
        (1.420, .054, .210, .035, -.17),
        (1.502, .042, .220, .042, -.14),
        (1.664, .009, .317, .055, -.04),
        (1.956, -.009, .387, .061, .13),
        (2.316, -.015, .424, .065, .14),
        (2.322, -.015, .425, .065, .13),
        (2.379, -.014, .43, .067, .08),
        (2.385, -.013, .43, .059, .08),
    ]
    columns = 24
    cloth = []
    for drop, left, right, depth, drift in rows:
        row = []
        for i in range(columns+1):
            u = i/columns
            angle = 4*tau*u
            slack = min(1, (drop-.029)*4)
            phase = angle + drift + .19*sin(tau*u+2*drop)*sin(angle)
            phase += .26*slack*sin(pi*u)**2*cos(3*pi*u+drop)
            # Pinch at each of the five suspension points. The deep folds
            # change direction at the waist and settle into an uneven hem.
            x = left + (right-left)*(u+.009*sin(angle)*cos(2*drop+pi*u)
                                    + .016*slack*sin(pi*u)*cos(3*pi*u+2*drop))
            sag = .013*sin(angle*.5)**2*max(0, 1-drop)
            lift = max(0, drop-1.5)*(.049*u*u + .014*cos(phase+.8))
            z = depth*sin(phase)*(.94+.13*sin(3*pi*u+drop))
            z += .009*sin(2*drop+tau*u)*slack
            row.append((x, -drop-sag+lift, z))
        # Turn each selvedge back toward the glass.
        for side, index in [(-1, 0), (1, -1)]:
            x, y, z = row[index]
            roll = [(x+side*.012, y, z-.002), (x+side*.014, y, z-.013)]
            row = roll[::-1]+row if side < 0 else row+roll
        cloth.append(row)

    stride = len(cloth[0])
    faces, shades = [], []
    for j in range(len(rows)-1):
        for i in range(stride-1):
            a = j*stride+i
            faces.append((a, a+stride, a+stride+1, a+1))
            border = i < 2 or i >= stride-3 or j == 0 or j >= len(rows)-3
            shades.append(2 if j in (1, len(rows)-4) else int(border))
    panel = t["mesh"]("Gathered linen and turned hems", [v for row in cloth for v in row], faces, linen)
    panel.data.materials.append(t["material"](facing))
    panel.data.materials.append(t["material"](thread))
    for face, shade in zip(panel.data.polygons, shades):
        face.material_index = shade
    # Fabric turns more sharply than the automatic smoothing threshold used
    # on furniture. Keep the pleats continuous even at the gathered waist.
    panel.data.normals_split_custom_set_from_vertices([v.normal for v in panel.data.vertices])

    # Flat-section runners leave an open 48 mm bore for the round rail.
    for i in range(5):
        path = []
        for j in range(8):
            a = tau*j/8
            for dx, radius in [(-.006, .026), (-.006, .035), (.006, .035), (.006, .026)]:
                path.append((.162*i+dx, radius*cos(a), radius*sin(a)))
        faces = []
        for j in range(8):
            for k in range(4):
                a, b = j*4+k, j*4+(k+1)%4
                faces.append((a, b, (b+4)%32, (a+4)%32))
        t["mesh"]("Ivory runner", path, faces, ring)

    # A slightly sloping broad canvas belt with a stitched line at each lip.
    belt, faces = [], []
    for j, drop in enumerate([1.363, 1.372, 1.376, 1.459, 1.463, 1.472]):
        for i in range(12):
            a = tau*i/12
            belt.append((.132+.117*sin(a), -drop+.013*sin(a), .064*cos(a)*(1+.47*sin(a)**2)))
            if j:
                a, b = (j-1)*12+i, (j-1)*12+(i+1)%12
                faces.append((a, b, b+12, a+12))
    sash = t["mesh"]("Cotton tieback", belt, faces, tie)
    if sash.data.polygons[0].normal.y > 0:
        sash.data.flip_normals()
    sash.data.materials.append(t["material"](thread))
    for face in sash.data.polygons:
        face.material_index = int(face.index//12 in (1, 3))
    profile = [(.061, .017), (.068, .017), (.072, .011)]
    snap = [[(.132+r*sin(i*tau/8), -1.418+r*cos(i*tau/8), z)
             for i in range(8)] for z, r in profile]
    t["loft"]("Antique snap", snap, stud)
