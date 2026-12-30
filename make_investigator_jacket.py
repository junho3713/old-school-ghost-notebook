"""Tailored blazer, shirt, school tie and the investigator's satchel.

Dimensions in millimetres. Positive Z faces the glass. The chest trim follows
the same set of sections as the jacket, so it stays put in profile views.
"""
from math import cos, sin, sqrt, tau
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

    shell=[]
    for y,rx,rz,z in cuts:
        ring=[]
        for i in range(28):
            a=i*tau/28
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
    for i in range(-2,2):
        strip("Shirt | bib","ivory",[
            ((w*i/2,y,6),(w*(i+1)/2,y,6)) for y,w in bib],6)
    # The two nested bands run continuously across the back of the neck.
    # Cross-sections are listed bottom-outside to bottom-inside.
    for name,shade,bands in [
        ("Shirt | neckband","ivory",[(1405,73,75),(1459,60,64),
                                      (1459,56,60),(1405,58,64)]),
        ("Blazer | back collar","navy",[(1400,97,103),(1408,97,102),
                                         (1452,65,70),(1451,62,65),(1400,71,85)])]:
        rings=[]
        for i in range(25):
            a=tau*(.446+.608*i/24)
            fall=(sin(a)+1)*14
            rings.append([(rx*cos(a),y-fall,rz*sin(a)) for y,rx,rz in bands])
        form(name,shade,rings)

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
         (1358,1,121,23,15),(1367,0,119,24,14),(1373,0,117,22,12)],16)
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
            ((2,1363,114),(65,1357,111)),((15,1384,107),(67,1380,103)),
            ((35,1408,77),(65,1407,79)),((51,1435,26),(68,1414,41))],5)
        leaf("Tie | loop","wine",[
            ((8,1367,121),(17,1354,121)),((24,1379,118),(33,1366,117)),
            ((43,1393,86),(51,1382,92)),((52,1410,52),(58,1406,55))],4)
        leaf("Shirt | pointed collar","ivory",[
            ((25,1392,111),(46,1360,128)),((33,1408,91),(61,1378,117)),
            ((46,1421,65),(70,1397,91)),((55,1434,31),(71,1404,54)),
            ((58,1441,10),(73,1404,15))],5)
        cord("Collar | turned edge","piping",[
            (s*26,1392,112),(s*33,1408,92),(s*46,1421,66),
            (s*55,1434,32),(s*58,1441,11)],1.7,5)
        if s<0:
            pad("Collar | button","piping",-22,1385,107,5,5,2)
        leaf("Blazer | notched collar","navy",[
            ((66,1376,112),(109,1359,103)),((66,1398,94),(109,1384,88)),
            ((63,1418,67),(103,1401,65)),((60,1430,32),(97,1400,35)),
            ((63,1436,12),(96,1396,10))],7)
        panel("Blazer | rolled lapel","serge",[
            ((5,1122,8),(9,1126,9)),((24,1183,11),(56,1209,9)),
            ((42,1246,12),(87,1282,8)),((59,1320,14),(112,1349,8)),
            ((63,1379,17),(84,1368,15))])
        seam("Blazer | lapel piping","ocher",[side(*p) for p in [
            (9,1126,10),(56,1209,10),(87,1282,10),(112,1349,10),(84,1368,17)]],1.5)
        seam("Blazer | roll","navy",[side(*p) for p in [
            (5,1122,10),(24,1183,12),(42,1246,14),(59,1320,16),(63,1379,19)]],2.2)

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
        path=[(160,996,12,12),(163,1070,28,15),(155,1152,49,18),
              (149,1225,70,19),(146,1304,84,19),(142,1367,79,19),
              (138,1391,57,19),(136,1409,10,19),(135,1408,-39,19),
              (133,1381,-85,19),(119,1331,-146,18),(103,1307,-175,18)]
        rings=[]
        for i,(x,y,z,w) in enumerate(path):
            a,b=path[max(i-1,0)],path[min(i+1,len(path)-1)]
            dy,dz=b[1]-a[1],b[2]-a[2]
            length=sqrt(dy*dy+dz*dz)
            bevel=[11,15,18,16,14,12,9,4,0,0,0,0][i]
            slope=[0,0,0,0,0,1,4,7,6,3,0,0][i]
            rings.append([(s*(x+u*w),y-v*dz/length-u*slope,z+v*dy/length-u*bevel)
                          for u,v in ((-1,4),(1,4),(1,-7),(-1,-7))])
        form("Satchel | bridle strap","leather",rings)
        for j in (0,1):
            cord("Satchel | turned edge","shadow",[r[j] for r in rings],1.7,5)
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
