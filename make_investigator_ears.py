"""Pinnae in the portrait's pixel coordinates. Positive Z faces the nose."""
from math import cos, exp, pi, sin


# Horizontal sections of the helix and lobule from the two profiles.
# Y, posterior Z, anterior Z, X at the rolled edge, X at the temple.
# The root lies inside the skull from the hairline to the attached lobe.
_OUTLINE = (
    (265, -14,   3, 157, 150),
    (268, -20,   9, 160, 148),
    (272, -25,  15, 163, 145),
    (276, -28,  19, 166, 143),
    (281, -31,  23, 168, 141),
    (286, -33,  27, 170, 139),
    (291, -34,  29, 171, 137),
    (296, -35,  31, 171, 136),
    (301, -35,  33, 171, 135),
    (306, -34,  35, 170, 134),
    (311, -33,  37, 169, 133),
    (316, -32,  39, 168, 132),
    (321, -30,  41, 167, 131),
    (325, -29,  42, 166, 130),
    (329, -27,  43, 165, 129),
    (333, -25,  43, 164, 129),
    (337, -23,  43, 162, 128),
    (341, -21,  43, 160, 127),
    (345, -18,  43, 158, 126),
    (349, -15,  43, 156, 125),
    (353, -12,  43, 154, 124),
    (357,  -8,  43, 152, 123),
    (361,  -4,  43, 150, 123),
    (365,   1,  43, 148, 123),
    (369,   7,  43, 146, 124),
    (373,  13,  42, 144, 126),
    (376,  18,  40, 142, 129),
    (378,  23,  37, 140, 132),
)


def _relief(y, z, distance):
    def fold(h, d, ry, rz):
        return exp(-((y-h)/ry)**2 - ((z-d)/rz)**2)

    # The outer roll turns in at the upper crus. The antihelix branches
    # just above the concha, then curves forward to meet the antitragus.
    rim = exp(-((y-309)/44)**4)
    helix = rim * (5*exp(-((distance-5)/5)**2) - 3*exp(-((distance-13)/5)**2))
    helix += 3*fold(270, -4, 5, 18) + 4*fold(300, 10, 6, 12)
    ridge = 5*fold(312, -10, 26, 7) + 4*fold(289, -5, 12, 7)
    ridge += 4*fold(333, -2, 11, 8) + 4*fold(345, 15, 6, 11)
    concha = -7*fold(324, 15, 12, 12) - 3*fold(312, 5, 7, 10)
    tragus = 6*fold(326, 33, 9, 6) - 3*fold(341, 30, 6, 7)
    return helix + ridge + concha + tragus


def _profile(x, y, z):
    # Stay a couple of source pixels inside the shadow at the helix.
    d = z*.95 + 1.6
    if x > 0:
        return 819-d, y-1
    return 1712+d, y+1


def _rear(x, y, z):
    # The narrow skin strip on the rear plate curves inwards below the
    # helix. Follow that strip without crossing into hair or grey backdrop.
    v = 301 + (y-264)*.54
    d = 10 + .0038*(v-308)**2 + .19*(178-abs(x))
    if x > 0:
        return 1080+d, v
    return 1460-d, v


def ears(mapped):
    """Closed pinnae, each with one profile chart and a hidden rear seam."""
    outer, inner = 16, 8
    count = outer + inner
    for side in (-1, 1):
        points, faces, views = [], [], []
        for y, lo, hi, rim, root in _OUTLINE:
            for j in range(count):
                angle = pi*j/outer if j < outer else pi*(1+(j-outer)/inner)
                u = .5 - .5*cos(angle)
                z = lo + (hi-lo)*u
                width = min(1., (hi-lo)/44) * (11 + 4*exp(-((y-363)/17)**2) if j<outer else 7)
                x = rim + (root-rim)*u + width*sin(angle)
                if j < outer:
                    x += min(1., 3*sin(angle))*_relief(y,z,z-lo)
                points.append((side*x, y, z))

        for row in range(len(_OUTLINE)-1):
            for j in range(count):
                a = row*count+j
                b = row*count+(j+1)%count
                faces.append((a,b,b+count,a+count))
                views.append(_profile if j < outer else _rear)
        for row, pole in ((0,(side*154,263,-5)),(len(_OUTLINE)-1,(side*136,380,30))):
            centre = len(points)
            points.append(pole)
            for j in range(count):
                faces.append((row*count+j,row*count+(j+1)%count,centre))
                views.append(_profile if j < outer else _rear)
        mapped("Portrait | ear", points, faces, views)
