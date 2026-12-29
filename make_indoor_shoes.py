"""Pupil 13's indoor shoes. All profile and pattern measurements below are mm."""
from math import cos, sin, tau, exp, sqrt


def indoor_shoes(t):
    asset, loft, mesh = (t[k] for k in ("asset", "loft", "mesh"))
    asset("pupilShoes", 48.46)
    # Exact matches from the existing 8-bit palette.
    t["MATERIALS"].update({
        "Pupil | blue rubber": ("344258", 9),
        "Pupil | worn tread": ("46536a", 9),
        "Pupil | deep lining": ("171e2b", 9),
        "Pupil | elastic": ("e1dcc8", 9),
        "Pupil | white toe": ("e5e6d4", 10),
        "Pupil | yellowed trim": ("d2d4c3", 10),
        "Pupil | insole": ("908570", 9),
        "Pupil | scuff": ("a3a494", 10),
    })
    n = 32
    angles = [j*tau/n for j in range(n)]

    for foot in (-1, 1):
        origin = 62*foot

        def position(xyz):
            x, y, z = xyz
            return ((origin+x)*.001, y*.001, z*.001)

        def part(name, rows, mat):
            loft(name, [[position(p) for p in row] for row in rows], "Pupil | "+mat)

        # A broad forefoot, a narrow waist and a slightly medial big toe.
        def outline(c):
            half = (1-c*c)**.36 * (49 + 8*c + 9*c*c - 5*exp(-((c+.16)/.31)**2))
            offset = foot*(4*exp(-((c+.15)/.31)**2) - 6*max(0,c)**2)
            return offset, half

        def last(a, scale):
            c = cos(a)
            center, half = outline(c)
            return center + (half if sin(a)>0 else -half)*scale, 137*c*scale

        def sole(name, profile, mat):
            part(name, [[(last(a,k)[0], y, last(a,k)[1]) for a in angles] for y,k in profile], mat)

        sole("Navy outsole", [(4,.970), (6,1), (12,1), (14,.983)], "blue rubber")
        sole("Rolled foxing", [(12.8,.991), (15,1.004), (24,1.004), (26,.968)], "yellowed trim")
        sole("Pinstripe", [(16,.998), (16.6,1.009), (18.4,1.009), (19,.998)], "blue rubber")

        # A row has torn off the right heel. The exposed backing sits 4 mm
        # above the contact plane, so the gap is visible in profile as well.
        for j in range(15):
            if foot == 1 and j == 1:
                continue
            def rib(y, dz, inset):
                row = []
                for end, side in ((-1,-1), (-1,1), (1,1), (1,-1)):
                    z = (j-7)*17 + end*dz
                    center, half = outline(z/137)
                    row.append((center+side*(half-inset), y, z))
                return row
            part("Heel cleat" if j<5 else "Tread", [
                rib(0,5,4.7), rib(1.1,6.3,3.1), rib(5.5,6.6,2.2)], "worn tread")

        def upper(a, u):
            # The outer wall turns in over the toes and rises into the
            # instep, before dropping back down to the recessed footbed.
            c = cos(a)
            x0, z0 = last(a,.956)
            h = 61 + (14 if c>0 else 20)*c*c
            x = (1-u*u)*x0 + u*u*33*sin(a)
            y = 23 + (h-23)*sqrt(u) + 5*max(0,c)**3*sin(.5*tau*u)
            z = (1-u)*z0 + u*(-60+58*c)
            return x,y,z

        def mouth(a, inset=0, rise=0):
            _, h, z = upper(a,1)
            return ((33-inset)*sin(a), h+rise, z-inset*cos(a))

        shell = [[upper(a,u) for a in angles] for u in (0,.03,.13,.25,.39,.57,.77,1)]
        shell += [[mouth(a,3.5,-1) for a in angles],
                  [(30*sin(a),27,-60+55*cos(a)) for a in angles]]
        part("Ivory school slipper", shell, "elastic")
        part("Shadow inside heel", [
            [(30.5*sin(a),27.5,-60+55.5*cos(a)) for a in angles],
            [mouth(a,3,-1.5) for a in angles],
            [mouth(a,4,-3) for a in angles],
            [(28*sin(a),29,-60+53*cos(a)) for a in angles],
        ], "deep lining")

        part("Cork sock liner", [[(r*27.9*sin(a),y,-60+r*52.6*cos(a)) for a in angles[::2]]
                                 for r,y in ((1,28), (1,30), (.93,31.5))], "insole")
        # Continuous rolled binding with no seam cap across the opening.
        vertices, faces = [], []
        for j,a in enumerate(angles):
            for k in range(6):
                b = k*tau/6
                vertices.append(position(mouth(a,1.5+4*cos(b),3*sin(b))))
                p, q = j*6+k, j*6+(k+1)%6
                faces.append((p, q, (q+6)%(n*6), (p+6)%(n*6)))
        mesh("Padded navy binding", vertices, faces, "Pupil | blue rubber")

        # A pressed white cap follows the actual vamp. Its folded edges
        # wrap down into the rubber instead of floating above the toes.
        def rubber(a,u,d):
            x,y,z = upper(a,u)
            return x+d*sin(a), y+d*.72, z+d*cos(a)
        cap = [(0,-1), (0,2), (.03,2.3), (.13,2.4), (.25,2.3), (.39,1.8),
               (.39,-1), (.25,-1), (.13,-1), (.03,-1)]
        part("White toe bumper", [[rubber(a,u,d) for u,d in cap] for a in angles[-6:]+angles[:7]], "white toe")
        part("Toe cap roll", [[rubber(a,u,d) for u,d in ((.36,1),(.37,2.8),(.39,2.9),(.408,.3))]
                             for a in angles[-5:]+angles[:6]], "yellowed trim")

        def band(x, h, z, w, depth):
            return [(x,h+dy,z+dz) for dy,dz in
                    ((-depth,-w),(-.9,-w),(0,1-w),(0,w-1),(-.9,w),(-depth,w))]
        arc = [(-46,35),(-43,49),(-36,61),(-26,69),(-17,74),(0,76),
               (17,74),(26,69),(36,61),(43,49),(46,35)]
        part("Wide elastic", [band(x,h,22,16,10) for x,h in arc], "white toe")
        for z in (9,35):
            part("Elastic selvedge", [band(x,h+1.4,z,1.6,2.6) for x,h in arc[1:-1]], "yellowed trim")
        # Runtime number centre: (+/-0.062, 0.078, 0.022), up +Y.
        # Flat, unrotated 34 x 21 mm printable area on each woven label.
        part("Number patch", [band(x,h,22,12,5) for x,h in
                              ((-19,76),(-18,78),(18,78),(19,76))], "elastic")

        # The pair has different scuffs. Each mark hugs the toe cap.
        for a, u, size in ((foot*.59,.25,.092), (foot*.8,.228,.043), (-foot*.21,.135,.07)):
            a += .125*foot if foot==1 else -.07
            outline_uv = [(-1,-.3),(-.6,-.7),(.9,-.1),(1,.45),(.5,.65),(-.54,.33)]
            part("Grey abrasion", [[rubber(a+du*size,u+dv*size*.39,d) for du,dv in outline_uv]
                                   for d in (1,3.15)], "scuff")
