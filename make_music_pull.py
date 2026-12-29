"""A cast five-petal escutcheon and a free swinging brass drop for the music room.
The origins coincide on the spindle. Dimensions below are in millimetres.
"""
from math import cos, sin, tau, pi

PULL = ("musicRose", "musicBail")


def music_pull(t):
    import bpy
    if any(name in bpy.data.collections for name in PULL):
        raise ValueError("This school already has music-room door furniture")
    shades = dict(edge="e2be79", brass="c8974f", wear="d1a363", old="946b39",
                  under="443e36", oxide="3b5b57", lacquer="8a1e16", red="d22820",
                  shadow="212427", lip="d8d5bc")
    keys = {k: "Music-room brass | "+k for k in shades}
    t["MATERIALS"].update({keys[k]: (v, 3) for k, v in shades.items()})

    def part(name, vertices, faces, paints):
        obj = t["mesh"](name, [tuple(v*.001 for v in p) for p in vertices], faces, keys[paints[0]])
        slots = {paints[0]: 0}
        tones = {tuple(sorted(f)): shade for f, shade in zip(faces, paints)}
        for f in obj.data.polygons:
            color = tones[tuple(sorted(f.vertices))]
            if color not in slots:
                slots[color] = len(slots)
                obj.data.materials.append(t["material"](keys[color]))
            f.material_index = slots[color]
        return obj

    def turned(name, y, profile, segments=16, petals=0, x=0):
        # Radius, depth and finish of the band leading to the next ring.
        v, faces, colors = [(x, y, profile[0][1])], [], []
        for j, (r, z, paint) in enumerate(profile):
            for i in range(segments):
                a = i*tau/segments + pi/2
                radius = r*(1+petals*cos(5*(a-pi/2)))
                v.append((x+radius*cos(a), y+radius*sin(a), z))
                k, n = 1+j*segments+i, 1+j*segments+(i+1)%segments
                if not j:
                    faces.append((0,n,k))
                    colors.append("under")
                else:
                    faces.append((k-segments,n-segments,n,k))
                    colors.append(profile[j-1][2])
        v.append((x,y,profile[-1][1]))
        for i in range(segments):
            start = len(v)-1-segments
            faces.append((len(v)-1,start+i,start+(i+1)%segments))
            colors.append(profile[-1][2])
        return part(name, v, faces, colors)

    t["asset"](PULL[0], 61)
    turned("Fluted plum rose", 0, [
        (51,-.9,"under"),(53,1.7,"old"),(52,4.1,"brass"),(50,5.4,"edge"),
        (47,5.8,"old"),(45,4.3,"oxide"),(40,4.3,"wear"),(39,5,"under"),
        (36,5,"old"),(30,9,"brass"),(22,10,"under")], 40, .117)
    for j in range(5):
        angle = j*tau/5
        turned("Flower stud %02d"%(j+1), 35*cos(angle),
               [(3.5,5,"old"),(4.1,7,"brass"),(2.6,9,"lip")], 8, x=35*sin(angle))
    turned("Swivel spindle and knurled collar", 0, [
        (22,8,"old"),(24,10.5,"brass"),(23,13,"edge"),(20,14,"under"),
        (10,14,"old"),(10,37,"brass"),(22,37,"old"),(24,39,"edge"),
        (23,41,"brass"),(20,43,"under"),(16,43,"wear"),(15,44,"lacquer"),
        (12,47,"red"),(7,48,"lacquer")], 24)
    t["box"]("Patinated strap", 0, -.088, .0007, .026, .112, .003, keys["oxide"], .0009)
    for side in [-1, 1]:
        t["box"]("Strap beading", side*.010, -.088, .0023, .0024, .111, .0018, keys["wear"], .0006)
    turned("Hammered strike cup", -147, [
        (20,-.4,"under"),(22,1.5,"old"),(22,3,"edge"),(18,4,"old"),
        (10,5,"under"),(9,8,"brass"),(6,10.2,"wear")])
    # A single closed ring. The inner and outer curves are independent so
    # there is room for fingers, a narrow neck and a weighted lower grip.
    t["asset"](PULL[1], 61)
    right = [(0,21,0,11),(12,18,6,9),(20,10,10.5,4),(23,-1,12,-3),
             (24,-18,12,-18),(28,-32,14,-35),(36,-48,21,-52),(48,-66,30,-68),
             (57,-81,37,-83),(62,-99,40,-97),(62,-110,39,-108),(58,-125,35,-117),
             (52,-136,30,-124),(44,-144,24,-129),(34,-151,18,-132),(21,-156,13,-133),
             (12,-158,7,-134),(0,-159,0,-134)]
    path = right+[(-x,y,-u,v) for x,y,u,v in reversed(right[1:-1])]
    section = [(0,24,"old"),(.05,19,"under"),(.21,16,"oxide"),(.78,16,"old"),
               (.94,19,"brass"),(1,23,"wear"),(.96,29,"edge"),(.80,33,"brass"),
               (.64,34,"old"),(.54,33,"wear"),(.41,35,"brass"),(.22,34,"edge"),(.06,30,"brass")]
    points, faces, tones = [], [], []
    n = len(section)
    for i,(x,y,u,v) in enumerate(path):
        for j,(ratio,z,color) in enumerate(section):
            # The grip arches away from the door and rounds back to the knuckle.
            bow = 14*sin(pi*min(1,max(0,(-y-28)/119)))**2
            points.append((x+(u-x)*ratio,y+(v-y)*ratio,z+bow))
            k = (i+1)%len(path)
            h = (j+1)%n
            faces.append((i*n+j,i*n+h,k*n+h,k*n+j))
            if min(i,len(path)-i-1) in (5,12,14):
                color = "lacquer" if 6<=j<=10 else "under"
            tones.append(color)
    part("Vermilion inlaid drop", points, faces, tones)
