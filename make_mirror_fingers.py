"""A single continuous hand reaching around the vertical mirror rail.

All dimensions in mm. The dorsal surface faces +Z, with glass at Z=0.
The wet folded cuff curls behind the glass at the right end of the model.
"""
from math import cos, sin, tau
from mathutils import Vector

MIRROR_FINGERS = ("mirrorFingers",)


def mirror_fingers(t):
    import bpy
    if MIRROR_FINGERS[0] in bpy.data.collections:
        raise ValueError("Edit the existing mirrorFingers collection")
    t["asset"](MIRROR_FINGERS[0], 60.5)
    # Reuse pairs that are already in the game's eight-bit palette.
    shades = {
        "lit": ("dbdccc", 10), "skin": ("cacbbc", 10),
        "cool": ("bfc0b1", 10), "shade": ("a9aa9d", 10),
        "crease": ("949589", 10), "lunula": ("d8d5bc", 3),
        "nail": ("b5c2c0", 3), "tip": ("7f8984", 3),
        "wool": ("292e2e", 9), "rib": ("353b37", 9),
        "welt": ("476562", 9), "piping": ("89aa9d", 9)
    }
    names = {key: "Silvered hand | "+key for key in shades}
    t["MATERIALS"].update({names[key]: value for key, value in shades.items()})
    vertices, faces, tint = [], [], {}

    def point(x, y, z):
        vertices.append((.001*x, .001*y, .001*z))
        return len(vertices)-1

    def patch(ids, paint):
        faces.append(tuple(ids))
        tint[tuple(sorted(ids))] = paint

    def bands(previous, ring, colors, omit=()):
        for i, paint in enumerate(colors):
            if i not in omit:
                patch((previous[i-1], previous[i], ring[i], ring[i-1]), paint)

    # Twenty rails run over the fabric folds and continue into paired
    # extensor tendons. The returns underneath follow the cupped palm.
    rows = []
    for k, (x, y, z, w, depth, sweep, paint) in enumerate([
            (34, 2, -45, 33, 23, 1, "wool"),
            (33, 1, -23, 35, 24, 1, "rib"),
            (29, 0, -7, 37, 26, .96, "wool"),
            (24, -1, 7, 36, 26, .83, "welt"),
            (15, -1, 18, 36, 25, .68, "rib"),
            (7, 0, 24, 35, 23, .49, "piping"),
            (2, 0, 27, 36, 23, .40, "welt"),
            (-3, 1, 29, 34, 21, .33, "rib"),
            (-4, 1, 30, 27, 16, .28, "wool"),
            (-12, 2, 33, 26, 16, .20, "shade"),
            (-25, 2, 35, 28, 16, .07, "cool"),
            (-38, 1, 36, 33, 18, .03, "skin"),
            (-52, 0, 36, 37, 19, 0, "skin"),
            (-66, 1, 36, 41, 17, 0, "skin"),
            (-82, 2, 37, 43, 15, 0, "skin"),
            (-96, 2, 37, 44, 15, 0, "skin"),
            (-106, 2, 36, 43, 11, 0, "skin")]):
        ring = [None]*20
        for i in range(20):
            if k == 12 and i == 19:
                continue
            a = tau*(i-4)/20
            fold = 1.65*sin(5*a+k*.29)+.67*cos(8*a-k*.27) if k < 8 else 0
            u = sin(a)
            h = (depth+fold)*cos(a)
            lead = 0
            if k >= 10:
                j = i if i < 10 else 18-i
                u = (-.941,-.755,-.526,-.26,.015,.28,.53,.752,.948,1.025)[j] if i < 19 else -1.025
                lead = min(1, (k-10)/6)*(11*u*u+6*u-3)
                if i < 9:
                    h = depth*(1-.77*u*u)**.5
                    h += (i%2-.47)*(5.4 if k >= 14 else 2.5)
                elif i in (9, 19):
                    h = 0
                else:
                    h = -depth*(1-.73*u*u)**.5+max(0, 1-abs(u)*2.5)*5
            ring[i] = point(x+lead+sweep*h, y+(w+fold)*u, z+h*(1-sweep*sweep)**.5)
        if rows:
            colors = [paint]*20
            if k >= 10:
                for i in range(20):
                    if i in (19, 0, 9, 10):
                        colors[i] = "cool"
                    elif 10 < i < 19:
                        colors[i] = "shade"
                    elif i in (2, 4, 6) and k >= 12:
                        colors[i] = "lit" if k == 15 else "cool"
            bands(rows[-1], ring, colors, (0, 19) if k in (12, 13) else ())
        rows.append(ring)
    patch(rows[0], "wool")

    def finger(root, guide, size):
        # Tangent-aligned hoops keep the finger pads round through the
        # bent joints. Nails share edges with the skin, including the cuticle.
        path = [Vector(p[:3]) for p in guide]
        for k, p in enumerate(path):
            tangent = (path[min(len(path)-1, k+1)]-path[max(0, k-1)]).normalized()
            across = Vector((tangent.y, -tangent.x, 0)).normalized()
            up = across.cross(tangent)
            radius = guide[k][3]*size
            ring = []
            for i in range(8):
                a = (i-1)*tau/8
                rise = cos(a)
                if k >= 10 and i in (0,1,2):
                    rise = 1.03 if i == 1 else .83
                v = p + across*(radius*sin(a)) + up*(radius*rise)
                ring.append(point(v.x, v.y, max(v.z, 2.9)))
            colors = ["cool","skin","skin","cool","shade","shade","shade","shade"]
            if k in (2, 6):
                colors[1:3] = ["lit", "lit"]
            if k in (4, 8):
                colors[1:3] = ["shade","shade"]
            if k >= 10:
                colors[1:3] = [("crease","lunula","nail","nail","tip","tip")[k-10]]*2
            bands(root, ring, colors)
            root = ring
        patch(root, "tip")

    end = rows[-1]
    web = {0:end[19], 8:end[9]}
    for i in (2, 4, 6):
        mid = (Vector(vertices[end[i]])+Vector(vertices[end[18-i]]))*500
        web[i] = point(mid.x+2, mid.y, mid.z)
    # Index to little finger. Different PIP/DIP angles leave two fingertips
    # just touching the glass while the other two are poised above it.
    for n, (x, y, dx, dy, hump, lift, scale) in enumerate([
            (-110,-31,-109,-32,15,0,1),
            (-114,-9,-121,-9,20,1,1.03),
            (-109,14,-111,15,14,7,.94),
            (-97,34,-84,35,9,15,.83)]):
        a = 2*n
        base = [end[a],end[a+1],end[a+2],web[a+2],end[16-a],end[17-a],end[18-a],web[a]]
        path = []
        for f, h, r in [
                (0,36,10.4),(.22,37+.65*hump,8.1),(.34,36+hump,9.3),
                (.39,35+hump,9.45),(.43,32+hump,8.4),(.56,27+.8*hump,7.1),
                (.66,22+.58*hump,7.95),(.70,21+.48*hump,7.8),
                (.74,18+.4*hump,6.9),(.78,16+.25*hump,6.4),
                (.81,14+.18*hump,6.55),(.845,12+.1*hump,6.5),
                (.90,10.8,6.75),(.95,9.8,6.2),(.983,9.4,4.6),(1,9.5,2.8)]:
            path.append((x+dx*f,y+dy*f+(n-1.4)*3*sin(tau*.5*f),h+lift*f*f,r))
        finger(base, path, scale)
    thumb = [rows[11][0],rows[12][0],rows[13][0],rows[13][19],
             rows[13][18],rows[12][18],rows[11][18],rows[11][19]]
    finger(thumb, [
        (-56,-43,33,14), (-67,-51,31,12), (-76,-57,31,11.5),
        (-81,-61,32,11.7), (-85,-64,32,10), (-95,-74,29,8.8),
        (-101,-79,26,9.5), (-105,-82,24,9.6), (-109,-84,21,9),
        (-113,-85,18,8.2), (-116,-86,16,8.25), (-119,-86,14,8.1),
        (-123,-86,12,8.1), (-127,-86,11,7.5), (-130,-85,10,5.5),
        (-132,-84,10,3.4)], 1)

    hand = t["mesh"]("Missing reflection | folded cuff and tapping hand", vertices, faces, names["wool"])
    data = hand.data
    for key in list(shades)[::-1]:
        if key != "wool":
            data.materials.append(t["material"](names[key]))
    for p in data.polygons:
        key = tint.get(tuple(sorted(p.vertices)), "tip" if max(p.vertices) > 20 else "wool")
        p.material_index = data.materials.find(names[key])
    smooth = hand.modifiers.new("Knuckles, webbing and nail beds", "SUBSURF")
    smooth.levels = smooth.render_levels = 1
