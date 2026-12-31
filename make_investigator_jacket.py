"""Tailored blazer, shirt, school tie and the investigator's satchel.

Dimensions in millimetres. Positive Z faces the glass. The chest trim follows
the same set of sections as the jacket, so it stays put in profile views.
"""
from math import cos, sin, sqrt, tau
from mathutils import Vector
from make_curved_props import perimeter


def jacket(t, body, pad, cord, material):
    def form(name, shade, rings):
        return t["loft"](name, [[tuple(k*.001 for k in p) for p in ring]
                                for ring in rings], material(shade))

    # Y, half width, half depth, centre Z. Pinch at the fastened button,
    # flare over the hips, soften from the upper chest onto the shoulders.
    cuts = [(858,177,115,-5),(864,179,117,-5),(913,177,116,-6),
            (960,170,112,-5),(1008,165,110,-5),(1051,162,108,-6),
            (1083,157,106,-8),(1112,156,109,-8),(1149,163,109,-8),
            (1197,171,114,-9),(1256,181,121,-8),(1302,189,120,-10),
            (1348,196,116,-11),(1374,191,110,-12),(1392,172,104,-12),
            (1410,134,94,-10),(1429,89,78,-3),(1439,67,69,1)]

    def front(x,y):
        for a,b in zip(cuts,cuts[1:]):
            if y<=b[0]:
                f=(y-a[0])/(b[0]-a[0])
                return sum(w*(z+rz*sqrt(max(0,1-(x/rx)**2)))
                           for w,(_,rx,rz,z) in ((1-f,a),(f,b)))
        return 5+sqrt(max(0,69**2-x*x))

    def point(x,y,d):
        return x,y,front(x,y)+d

    def strip(name,shade,edges,thick=3):
        rings=[]
        for a,b in edges:
            u,v=point(*a),point(*b)
            rings.append([u,v,(*v[:2],v[2]-thick),(*u[:2],u[2]-thick)])
        return form(name,shade,rings)

    def seam(name,shade,path,r=1.4,n=5):
        cord(name,shade,[point(*p) for p in path],r,n)

    def drape(path):
        # Half steps on a Catmull-Rom curve keep a supple edge at close range.
        knots=[path[0], *path, path[-1]]
        for a,b,c,d in zip(knots,knots[1:],knots[2:],knots[3:]):
            yield b
            yield tuple((9*(v+w)-u-z)/16 for u,v,w,z in zip(a,b,c,d))
        yield path[-1]

    def collar(name,shade,pattern,thickness,roll):
        # One complete collar from point to point over the nape. At the front
        # the fabric faces the glass. At the shoulder the same strip faces out
        # to the side. Extrude along its local normal throughout the turn.
        right=list(drape(pattern))
        left=[(-x,y,z,-u,v,w) for x,y,z,u,v,w in right[-2::-1]]
        ends=[(Vector(p[:3]),Vector(p[3:])) for p in right+left]
        rings=[]
        for i,(a,b) in enumerate(ends):
            before,after=ends[max(0,i-1)],ends[min(i+1,len(ends)-1)]
            along=after[0]+after[1]-before[0]-before[1]
            n=(b-a).cross(along).normalized()
            bulge=roll*min(1.,(b-a).length/36)
            upper=[a.lerp(b,u)+n*(4*u*(1-u)*bulge) for u in (0,.25,.5,.75,1)]
            rings.append(upper+[b-n*thickness,upper[2]-n*thickness,a-n*thickness])
        form(name,shade,rings)
        return rings

    shell=[]
    for y,rx,rz,z in cuts:
        ring=[]
        for i in range(36):
            a=i*tau/36
            # Slightly cut away front corners and the centre vent at back.
            cut=max(0,1-abs(cos(a))*3.7)*max(0,1-(y-858)/65)
            fold=sin(a*9+.016*y)*max(0,1-abs(y-1088)/180)*abs(cos(a))
            # Recess the front of the neck opening under both shirt leaves.
            # The high back of the coat never crosses the wearer's throat.
            throat=max(0,sin(a))**3*max(0,min(1,(y-1374)/54))
            tuck=max(0,min(1,(y-1392)/47))*max(0,min(1,sin(a)*3+.9))
            ring.append(((rx+3*fold)*cos(a),y+23*cut-20*tuck,z+(rz+4*fold)*sin(a)-47*throat))
        shell.append(ring)
    form("Blazer | darted body","navy",shell)
    # Follow the curved chest even across the broadest part of the bib.
    bib=[(1124,6),(1197,38),(1256,55),(1302,67),(1348,71),(1375,66)]
    shirt=[]
    for y,w in bib:
        # One curved piece avoids internal walls casting vertical stripes.
        top=[point(u*w,y,6+1.8*sin(3.5*u+.024*y)*abs(u))
             for u in (-1,-.75,-.5,-.25,0,.25,.5,.75,1)]
        shirt.append(top+[(x,y,z-6) for x,y,z in top[::-1]])
    form("Shirt | bib","ivory",shirt)
    # Match the rise of the folded school shirt to the actual throat rings.
    # The wool collar overlaps its outer edge but leaves a visible white band.
    poplin=collar("Shirt | rolled collar","ivory",[
        (29,1387,114,44,1343,133), (34,1397,103,54,1354,124),
        (44,1412,78,65,1370,108), (52,1425,54,72,1387,84),
        (58,1437,31,78,1397,57), (60,1446,10,80,1402,23),
        (59,1452,-11,80,1406,-8), (54,1457,-30,72,1411,-43),
        (42,1461,-47,56,1416,-69), (23,1464,-59,31,1418,-83),
        (0,1465,-62,0,1419,-89)],3,2.6)
    # Eight sides keep adjacent face normals within the garment's smoothing
    # angle, so the exporter shares each vertex around the piping.
    cord("Shirt | turned edge","piping",[row[0] for row in poplin],1.05,8)
    wool=collar("Blazer | notched collar","navy",[
        (63,1384,110,99,1370,101), (64,1395,100,105,1382,90),
        (63,1410,77,107,1395,69), (63,1425,49,105,1403,43),
        (66,1435,23,101,1408,14), (67,1443,-4,99,1410,-18),
        (62,1450,-29,92,1412,-48), (48,1454,-51,77,1413,-76),
        (27,1456,-65,46,1413,-99), (0,1457,-70,0,1412,-107)],6,2.9)
    cord("Blazer | collar roll","navy",[row[4] for row in wool],1.85,8)

    # A slightly slack four-in-hand, worn off centre. Stripes share the
    # inclination of the blade and stop just short of its stitched edges.
    strip("Tie | silk","wine",[
        ((-6,1127,9),(5,1127,9)),((-23,1182,10),(23,1182,10)),
        ((-22,1260,11),(22,1260,11)),((-14,1316,12),(18,1316,12)),
        ((-10,1356,13),(13,1356,13))],6)
    for y,w,d in [(1195,23,13),(1248,21,14),(1301,16,15)]:
        for dy,shade,h in [(0,"piping",3),(6,"ocher",2)]:
            strip("Tie | bias weave",shade,[
                ((-w,y+11+dy,d),(-w,y+11+dy+h,d)),
                ((w,y-11+dy,d),(w,y-11+dy+h,d))],2)
    body("Tie | knot","wine",[(1331,2,117,12,9),(1336,2,119,15,11),
         (1358,1,121,23,15),(1368,0,119,25,15),(1375,0,118,24,13),
         (1379,-1,117,19,10),(1380,-1,115,14,7)],18)
    for dy,h,shade in [(0,2.3,"piping"),(4,1.1,"ocher")]:
        form("Tie | bias on knot",shade,[
            [(x,y+dy,z),(x,y+dy+h,z),(x,y+dy+h,z-2),(x,y+dy,z-2)]
            for x,y,z in [(-16,1368,130),(-7,1360,136),(3,1353,137),
                          (12,1347,132),(16,1343,127)]])
    seam("Tie | silk dimple","red",[(3,1338,14),(3,1322,15),(-1,1307,14)],[3,2,.6])

    for s in (-1,1):
        def side(x,y,d):
            return s*x,y,d

        def panel(name,shade,rows,thick=5):
            return strip(name,shade,[(side(*a),side(*b)) for a,b in rows],thick)

        def leaf(name,shade,rows,thickness):
            rings=[]
            for (x,y,z),(u,v,w) in rows:
                rings.append([(s*x,y,z),(s*u,v,w),(s*u,v,w-thickness),(s*x,y,z-thickness)])
            form(name,shade,rings)

        leaf("Shirt | underplacket","ivory",[
            ((0,1363,114),(65,1357,111)),((0,1378,114),(66,1374,105)),
            ((17,1390,105),(68,1386,94)),((35,1408,77),(67,1401,76)),
            ((51,1435,26),(68,1414,41))],5)
        leaf("Tie | loop","wine",[
            ((10,1373,122),(17,1354,121)),((25,1382,118),(35,1362,121)),
            ((33,1388,107),(43,1372,111)),((48,1405,80),(56,1388,95)),
            ((55,1416,58),(66,1401,66))],5)
        if s<0:
            pad("Collar | button","piping",-24,1391,105,5,5,2)
        panel("Blazer | rolled lapel","serge",[
            ((5,1122,8),(9,1126,9)),((24,1183,11),(56,1209,9)),
            ((42,1246,12),(87,1282,8)),((54,1295,14),(102,1324,11)),
            ((60,1337,16),(115,1354,12)),((62,1361,17),(83,1370,16)),
            ((62,1388,18),(78,1381,17))])
        seam("Blazer | lapel piping","ocher",[side(*p) for p in [
            (9,1126,10),(56,1209,10),(87,1282,10),(102,1324,13),
            (115,1354,14),(83,1370,17)]],1.45)
        seam("Blazer | roll","navy",[side(*p) for p in [
            (5,1122,10),(24,1183,12),(42,1246,14),(54,1295,16),
            (60,1337,18),(62,1361,19),(62,1388,20)]],2.2)

        # Pocket flaps and the pull creases either side of the fastening.
        panel("Blazer | welt pocket","fold",[
            ((55,984,4),(56,994,5)),((99,974,5),(99,985,5)),
            ((149,952,6),(149,963,6))])
        panel("Blazer | pocket flap","serge",[
            ((56,964,7),(55,991,8)),((67,954,8),(66,989,8)),
            ((100,948,8),(100,982,8)),((140,932,8),(140,966,8)),
            ((149,938,7),(149,960,8))])
        seam("Blazer | crease","serge",[side(*p) for p in [
            (13,1105,3),(66,1094,2),(104,1071,2),(140,1040,2)]],[.5,3.5,3,.6])
        seam("Blazer | dart","fold",[side(*p) for p in [
            (86,1185,1),(82,1121,1),(87,1058,2),(95,986,2)]],1.6)

    seam("Blazer | overlap","fold",[(5,1120,2),(7,1064,2),(9,995,2),
         (8,961,2),(13,913,2),(29,877,2),(42,870,2)],2)
    for y in (1116,1019):
        z=front(0,y)
        pad("Blazer | button facing","fold",0,y,z+6,11,11,3)
        pad("Blazer | gilt button","gold",0,y,z+10,8,8,4)

    # Shield appliqué on the breast pocket. An ivory open book and the
    # brass diamond above it stay legible in a mirror at arm's length.
    strip("Breast pocket | welt","fold",[
        ((-137,1184,5),(-137,1196,6)),((-98,1180,5),(-98,1192,6)),
        ((-54,1178,6),(-54,1190,6))])
    for d,mat,w in [(8,"ocher",1),(11,"wine",.86)]:
        strip("Crest | shield",mat,[
            ((-96-w*x,1229+w*y,d),(-96+w*x,1229+w*y,d))
            for x,y in [(2,-32),(19,-21),(27,-8),(29,23),(3,29)]],4)
    seam("Crest | open book","ivory",[
        (-114,1230,15),(-105,1229,15),(-96,1223,15),(-87,1229,15),(-78,1230,15)],2.6)
    seam("Crest | binding","ocher",[(-113,1221,15),(-96,1215,15),(-79,1221,15)],1.8)
    pad("Crest | star","gold",-96,1240,front(-96,1240)+16,4,6,2,5)

    # Broad, flat straps arc over the shoulders. Each binding turns with
    # the strap above the scapula instead of cutting through the shoulder.
    for s in (-1,1):
        # Centre line, half width, outward fall and twist. The inside
        # turns up the trapezius while the outside follows the sleeve.
        path=list(drape([
            (160,996,12,12,0,11),(163,1070,26,15,0,15),(155,1152,44,18,0,18),
            (149,1225,61,19,0,17),(146,1304,73,19,0,15),(142,1362,67,19,2,12),
            (138,1390,55,19,5,9),(136,1408,28,19,9,4),(135,1414,-7,19,9,0),
            (134,1409,-47,19,8,-4),(132,1390,-80,19,5,-9),
            (125,1357,-117,18,3,-7),(106,1301,-168,18,1,0)]))
        rings=[]
        for i,(x,y,z,w,slope,bevel) in enumerate(path):
            a,b=path[max(i-1,0)],path[min(i+1,len(path)-1)]
            dy,dz=b[1]-a[1],b[2]-a[2]
            length=sqrt(dy*dy+dz*dz)
            rings.append([(s*(x+u*w),y-v*dz/length-u*slope,z+v*dy/length-u*bevel)
                          for u,v in ((-1,3),(0,4),(1,3),(1,-6),(0,-7),(-1,-6))])
        form("Satchel | bridle strap","leather",rings)
        for j in (0,2):
            cord("Satchel | turned edge","shadow",[r[j] for r in rings],1.2,8)
        for y,z in [(1128,52),(1148,57)]:
            cord("Satchel | buckle rail","gold",[(136*s,y,z+20),(177*s,y,z-20)],3.4,6)
        for x,d in [(137,20),(176,-20)]:
            cord("Satchel | buckle","gold",[(s*x,1128,52+d),(s*x,1148,57+d)],3,6)

    def bag(name,shade,levels):
        form(name,shade,[[(x,y,z+dz) for x,dz in perimeter(w,d,r,2)]
                         for y,z,w,d,r in levels])
    bag("Satchel | leather shell","leather",[
        (926,-169,276,101,24),(943,-169,323,154,32),(970,-167,331,167,41),
        (1222,-169,322,154,41),(1310,-166,302,130,34),(1330,-165,284,87,28)])
    bag("Satchel | outer pocket","fringe",[
        (968,-249,242,38,15),(988,-252,264,64,21),(1130,-248,269,62,16),
        (1148,-246,238,49,15)])
    bag("Satchel | folded flap","leather",[
        (1091,-273,226,21,9),(1103,-273,272,36,13),
        (1144,-264,273,54,19),(1156,-256,256,35,16)])
    cord("Satchel | handle","leather",[(-63,1310,-163),(-54,1363,-164),
         (-33,1378,-164),(34,1378,-164),(55,1363,-164),(62,1310,-163)],9,7)
    cord("Satchel | pocket welt","shadow",[(-121,1100,-287),(-92,1097,-289),
         (92,1097,-289),(121,1100,-287)],2,6)
    for s in (-1,1):
        x=s*78
        t["box"]("Satchel | tab",.001*x,1.087,-.291,.028,.11,.009,material("shadow"))
        t["box"]("Satchel | clasp",.001*x,1.058,-.297,.035,.019,.007,material("gold"))
