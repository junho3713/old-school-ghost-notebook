"""The playable investigator, shared between the mirrors and co-op. +Z faces forward."""
from math import cos, sin, tau
from make_curved_props import sweep
from make_investigator_head import head
from make_investigator_jacket import jacket
from make_investigator_limbs import limbs


def rescuer(t):
    t["asset"]("rescuer", 50.5)
    loft = t["loft"]
    # Share the old school palette, including the notebook's textile swatches.
    shades = {
        "navy": ("344258", 9), "fold": ("171e2b", 9), "serge": ("46536a", 9),
        "webbing": ("272929", 9), "canvas": ("476562", 9), "sage": ("698f83", 9),
        "piping": ("dfd7bb", 9), "amber": ("af6741", 9), "warm": ("c7b78d", 9),
        "shadow": ("916744", 9), "fringe": ("312725", 9), "crown": ("393632", 9),
        "rubber": ("1e2325", 10), "torch": ("39756b", 3), "ring": ("b5c2c0", 3),
        "wine": ("592637", 9), "red": ("903746", 9), "ivory": ("e1dcc8", 9),
        "gold": ("cba463", 3), "leather": ("482d29", 9), "ocher": ("bc9e73", 9),
        "hair": ("1e2524", 10), "ink": ("2d2c2a", 10), "glint": ("e5e6d4", 10),
        "lip": ("834c47", 9), "iris": ("543f3d", 9), "blush": ("a88770", 7)
    }
    t["MATERIALS"].update({"Rescuer | "+name: pair for name, pair in shades.items()})

    def material(key):
        return "Rescuer | "+key

    def body(name, mat, rows, sides=12):
        loops = [[((x+rx*cos(i*tau/sides))*.001, y*.001, (z+rz*sin(i*tau/sides))*.001)
                  for i in range(sides)] for y,x,z,rx,rz in rows]
        return loft(name, loops, material(mat))

    def pad(name, mat, x, y, z, rx, ry, rz, sides=8):
        return body(name, mat, [(y+ry*h,x,z,rx*r,rz*r)
                    for h,r in ((-.98,.23),(-.62,.82),(0,1),(.62,.82),(.98,.23))], sides)

    def cord(name, mat, pts, radii, sides=8):
        if isinstance(radii, (int, float)):
            radii = [radii]*len(pts)
        if len(radii) != len(pts):
            raise ValueError(name + " needs a radius for each point")
        return sweep(loft,name,[tuple(q*.001 for q in p) for p in pts],
                     [r*.001 for r in radii],material(mat),sides)

    jacket(t, body, pad, cord, material)
    limbs(t, body, pad, cord, material)
    head(t, body, pad, cord, material)
