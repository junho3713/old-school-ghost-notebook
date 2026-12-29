"""The same school linen, concertina folded for storage and draped on the cast.
All dimensions are in metres. The embroidery uses a shared in-game fabric print.
"""
from math import cos, sin, exp, tau

LINEN = ("vigilLinen", "foldedLinen")


def linen(t):
    import bpy
    if any(name in bpy.data.collections for name in LINEN):
        raise ValueError("Linen already fitted")
    red, blue, cream, ochre = "Linen | madder", "Linen | indigo", "Linen | selvedge", "Linen | aged"
    t["MATERIALS"].update({red: ("a5251c", 9), blue: ("34485d", 9),
                           cream: ("e1dcc8", 9), ochre: ("b0a585", 9)})

    def bands(ob, n, colors):
        for shade in ("Hem", red, blue, cream, ochre):
            ob.data.materials.append(t["material"](shade))
        for face in ob.data.polygons:
            row = min(face.vertices)//n
            face.material_index = colors.get(row, 0) if len(face.vertices) == 4 else 1

    t["asset"]("vigilLinen", 62)
    t["box"]("Vigil | plinth", 0,.065,0,.64,.13,.53,"Bottle green",.025)
    t["profiles"]("Vigil | stem", [(0,.107,0,.16,.16),(0,.16,0,.16,.16),
                                  (0,.205,0,.065,.07),(0,.56,0,.045,.05)],"Bakelite",12)

    # Relaxed front panel, tight folds along the shoulders. The crests drift
    # downwards with the bias of the fabric, terminating at the uneven hem.
    rings = []
    for y, rx, rz, strength in [
        (.382,.382,.289,.042),(.390,.387,.292,.043),(.400,.388,.292,.043),
        (.406,.388,.292,.043),(.416,.388,.292,.043),(.435,.387,.291,.043),
        (.441,.387,.291,.043),(.460,.386,.290,.043),(.55,.380,.287,.042),
        (.68,.373,.280,.041),(.80,.367,.276,.039),(.94,.359,.270,.036),
        (1.07,.358,.266,.033),(1.18,.359,.259,.030),(1.29,.358,.250,.029),
        (1.37,.351,.235,.025),(1.418,.343,.221,.022),(1.451,.322,.205,.020),
        (1.482,.273,.194,.018),(1.511,.222,.186,.017),(1.558,.183,.182,.015),
        (1.585,.164,.183,.012),(1.616,.157,.185,.011),(1.636,.154,.183,.010),
        (1.661,.151,.185,.009),(1.68,.148,.184,.008),(1.704,.146,.180,.007),
        (1.731,.144,.181,.006),(1.76,.141,.180,.005),(1.80,.138,.174,.004),
        (1.846,.128,.156,.003),(1.878,.111,.134,.002),
        (1.906,.080,.099,.001),(1.921,.047,.059,.001),(1.926,.019,.025,0)]:
        ring = []
        for i in range(64):
            a = tau*i/64
            side, front = sin(a), cos(a)
            bias = a+.13*sin(y*3+a*2)+.06*cos(5*a+y*2)
            fold = strength*(.72*sin(9*bias)+.36*sin(16*bias+.3)+.24*sin(5*a+y))
            fold *= 1-.78*max(0, front)**10
            fall = max(0,(1.34-y))**2
            wave = (.046*cos(3*a)+.032*sin(6*a)+.031*side+.018*cos(9*a))*fall
            x = (rx+fold)*side+.025*fall
            z = (rz+fold)*front
            if front > 0 and y > 1.52:
                # Impressions of a nose bridge, lips, sockets and brow ridge.
                z += .041*exp(-((y-1.676)/.038)**2-(x/.029)**2)
                z += .019*exp(-((y-1.618)/.017)**2-(x/.045)**2)
                z -= .015*exp(-((y-1.704)/.022)**2-((abs(x)-.047)/.021)**2)
                z += .010*exp(-((y-1.739)/.023)**2-(x/.08)**2)
            ring.append((x, y+wave, z))
        rings.append(ring)
    ob = t["loft"]("Vigil | cast impression and bias folds", rings, "Sheet")
    bands(ob, 64, {0:5, 1:4, 2:3, 3:4, 4:2, 5:4, 6:1})

    # One continuous two-sided strip. Close each end with a narrow row of
    # quads instead of triangulating an almost self-touching spiral cap.
    t["asset"]("foldedLinen", 63)
    path = [(-.092,.007,0),(-.071,.007,0),(-.036,.007,0),(.042,.007,0),(.094,.007,0)]
    for i in range(1,9):
        a = tau*i/16
        path.append((.094+.011*sin(a),.018-.011*cos(a),a))
    path += [(.06,.029,tau/2),(-.025,.029,tau/2),(-.092,.029,tau/2)]
    for i in range(1,9):
        a = tau*i/16
        path.append((-.092-.011*sin(a),.040-.011*cos(a),tau/2-a))
    path += [(z,.051,0) for z in (-.082,-.045,.0,.045,.067,.08,.088,.094)]
    vertices, faces = [], []
    width = [-.155,-.151,-.148,-.145,-.141,-.133,-.13,-.119,-.095,-.07,-.045,
             -.02,.01,.04,.07,.096,.116,.129,.132,.140,.144,.147,.150,.154]
    for x in width:
        row = []
        for z,y,a in path:
            q = x/.155
            ripple = .0015*(sin(q*8+z*18)+cos(4*q-z*12))
            curl = max(0,q)**3*max(0,z*10)**3*max(0,(y-.029)/.022)
            for d in (-.0064,.0064):
                row.append((x+.004*sin(32*z+q)+.004*cos(67*y),
                            y+d*cos(a)+ripple+.003+.032*curl,
                            z-d*sin(a)+.005*sin(7*q+y*63)-.019*curl))
        vertices += row
    n = len(path)*2
    for i in range(len(width)):
        start = i*n
        for j in range(0,n-2,2):
            k = start+j
            if i in (0,len(width)-1):
                faces.append((k,k+1,k+3,k+2))
            if i:
                for u in (k,k+1):
                    faces.append((u,u+2,u+2-n,u-n))
        if i:
            for k in (start,start+n-2):
                faces.append((k,k+1,k+1-n,k-n))
    ob = t["mesh"]("Vigil | rolled edges and lifted corner", vertices, faces, "Sheet")
    bands(ob, n, {0:5,1:4,2:3,3:4,4:2,5:4,6:1,16:1,17:4,18:2,19:4,20:3,21:4,22:5})
    for face in ob.data.polygons:
        if len({i//n for i in face.vertices}) == 1:
            face.material_index = 1
