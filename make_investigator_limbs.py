"""Tailored sleeves, trousers and the investigator's torch. Local units are mm."""
from math import cos, sin, tau


def limbs(t, body, pad, cord, material):
    def cloth(name, shade, side, rows, pressed=False):
        # Offset the cross sections of the cloth along the diagonal of each
        # fold. The crease line stays on the front of the moving kneecap.
        rings = []
        sides=16 if pressed else 24
        for y, x, z, width, depth, rake in rows:
            ring = []
            for j in range(sides):
                a = j * tau / sides
                u, v = cos(a), sin(a)
                taper = 1 + .027 * sin(3*a + y*.007) + .02 * cos(5*a-y*.009)
                if not pressed:
                    # Small diagonal folds form between the armhole and the
                    # elbow. Fade them before the smooth sleeve head.
                    tension=max(0,1-abs(y-1235)/106)
                    taper+=.056*tension*sin(4*a+y*.051)
                crease = 4 if pressed and j in (4, 12) else 0
                lift = rake * (u*.76 + v*.40)
                ring.append((side*(x+width*u*taper)*.001, (y+lift)*.001,
                             (z+(depth*taper+crease)*v)*.001))
            rings.append(ring)
        t["loft"](name, rings, material(shade))
        return rings

    def sneaker(s, x, z):
        # The heel is narrower than the toe. Both shoes turn slightly out.
        turn = s * (.16 if s < 0 else .085)
        c, a = cos(turn), sin(turn)

        def local(u, y, v):
            return x+u*c+v*a, y, z+v*c-u*a

        def line(name, shade, path, r, sides=5):
            cord(name, shade, [local(*p) for p in path], [r]*len(path), sides)

        outline = [(0,-79), (30,-74), (43,-59), (47,-30), (46,18),
                   (54,82), (53,135), (45,162), (27,179), (0,183),
                   (-28,180), (-46,163), (-54,125), (-53,80), (-46,22),
                   (-46,-25), (-43,-57), (-29,-74)]

        def sole(name, shade, levels):
            rings = []
            for h, k in levels:
                ring = []
                for u, v in outline:
                    toe = max(0, (v-115)/68)**2
                    p = local(u*k, h+toe*9, 45+(v-45)*k)
                    ring.append(tuple(q*.001 for q in p))
                rings.append(ring)
            t["loft"](name, rings, material(shade))

        sole("Gum outsole", "crown", [(0,.956),(5,1.0),(10,1.0)])
        sole("Canvas foxing", "piping", [(8,1.),(12,1.015),(26,1.),(30,.967)])
        sole("Foxing stripe", "wine", [(16,1.014),(20,1.014)])
        # Model the instep lengthwise so the vamp rounds down onto the toe.
        def upper(name, shade, sections):
            rings = []
            for v, w, h, bottom in sections:
                row = [(-w*.92,bottom),(-w,bottom+8),(-w*.92,h*.70+bottom*.30),
                       (-w*.65,h-4),(-w*.28,h),(w*.28,h),(w*.65,h-4),
                       (w*.92,h*.70+bottom*.30),(w,bottom+8),(w*.92,bottom)]
                rings.append([tuple(q*.001 for q in local(u,y,v)) for u,y in row])
            t["loft"](name, rings, material(shade))

        upper("School sneaker", "webbing", [(-74,17,83,26),(-64,36,98,26),
              (-38,44,106,26),(-6,44,117,26),(28,45,127,26),(65,49,108,25),
              (94,51,87,25),(123,50,68,26),(153,46,58,28),(177,24,49,34)])
        upper("Scuffed toe cap", "ivory", [(118,52,73,27),(147,49,63,27),
              (165,41,57,30),(178,23,51,33),(180,12,47,34)])
        upper("Laced tongue", "fold", [(39,24,133,94),(62,28,113,84),
              (96,30,90,72),(120,30,72,53)])
        for edge in (-1, 1):
            line("Side quarter", "piping", [(43*edge,49,-42),(45*edge,64,-11),
                 (46*edge,71,8),(48*edge,63,32),(51*edge,48,75)], 3.5)
            line("Eyelet welt", "serge", [(26*edge,116,48),(30*edge,94,79),
                 (33*edge,70,114)], 5)
        for i in range(4):
            v = 63+14*i
            h = 112-10*i
            for edge in (-1, 1):
                line("Cotton laces", "piping", [(-30*edge,h-4,v-5),(0,h+2,v+1),
                     (30*edge,h-11,v+7)], 2.4)

    body("Trouser seat", "fold", [(795,0,-17,94,73),(830,0,-8,145,98),
         (878,0,-10,164,111),(939,0,-5,151,105),(985,0,-5,142,100)], 16)
    body("Trouser belt", "leather", [(948,0,-5,154,107),(980,0,-5,149,104)], 16)
    for s in (-1, 1):
        x, z = 105, s*49
        sneaker(s, s*x, z)
        cloth("Pressed trousers", "fold", s, [
            (92,x,z-3,52,58,4),(104,x,z,57,61,6),(123,x,z+4,53,55,11),
            (137,x+3,z+8,59,60,9),(147,x+1,z+6,54,55,4),
            (168,x,z,54,59,-7),(180,x,z-4,57,60,-9),(223,x,z-9,50,55,-3),
            (335,x-3,z*.80-4,59,67,3),(417,x-5,z*.72+15,55,63,9),
            (448,x-4,z*.68+21,54,59,13*s),(462,x-5,z*.68+19,60,66,14*s),
            (474,x-4,z*.66+24,56,62,13*s),(496,x-5,z*.65+26,60,67,4*s),
            (536,x-6,z*.6+24,59,67,-8),(605,96,z*.48+13,66,73,-12),
            (723,89,z*.34+3,78,88,7),(806,82,z*.22-1,85,98,10),
            (885,78,z*.07-9,84,104,-2),(948,73,-5,78,92,0)], pressed=True)
        # Fine raised side seams catch grazing light at either silhouette.
        cord("Trouser seam", "navy", [(s*153,814,z*.20+51),(s*153,726,z*.34+49),
             (s*151,604,z*.48+48),(s*147,515,z*.65+59)], [1.5]*4, 5)

        upper = [(1042,226,22 if s > 0 else -21,41,43,-4),
                 (1067,226,28 if s > 0 else -25,57,61,6),
                 (1085,225,24 if s > 0 else -28,61,66,10),
                 (1108,223,20 if s > 0 else -29,55,59,15),
                 (1121,222,19 if s > 0 else -28,59,64,14),
                 (1136,221,17 if s > 0 else -26,55,60,10),
                 (1174,216,7 if s > 0 else -22,57,64,-6),
                 (1205,213,1 if s > 0 else -21,59,65,-9),
                 (1236,209,-3 if s > 0 else -20,59,68,-10),
                 (1261,206,-6 if s > 0 else -18,61,71,-10),
                 (1295,202,-11,62,73,-10),(1323,199,-12,62,74,-10),
                 (1350,194,-13,60,70,-12),(1368,190,-13,54,62,-12),
                 (1382,184,-13,45,52,-11),(1391,176,-13,35,39,-9),
                 (1397,166,-13,20,24,-6),(1399,161,-13,10,13,-3)]
        if s < 0:
            # Relaxed elbow and a cuff with a slight outward break.
            upper = [(864,220,40,47,50,2),(875,221,36,48,51,2),
                     (923,224,19,48,53,0),(1001,227,-9,53,57,-7),
                     (1033,226,-16,59,62,-3),(1044,226,-20,55,59,4)] + upper[1:]
        sleeve=cloth("Blazer sleeve", "navy", s, upper)
        # Use the cloth's own points to wrap the seam over the crown.
        seam=[r[6] for r in sleeve[-9:-3]]+[sleeve[-3][j] for j in (6,18)]
        seam.insert(7,(s*.180,1.394,-.013))
        seam+=[r[18] for r in reversed(sleeve[-9:-3])]
        cord("Shoulder seam","navy",[tuple(c*1000 for c in p) for p in seam],
             [.4,.7]+[1.15]*(len(seam)-4)+[.7,.4],8)
    body("Left cuff vent", "fold", [(859,-220,40,46,51),(865,-220,40,48,52)])
    body("Left shirt cuff", "ivory", [(838,-218,45,38,41),(843,-218,45,39,44),
         (868,-220,40,42,46)])
    for i in range(3):
        pad("Sleeve button", "gold", -265-i, 880+15*i, 49-5*i, 4,6,6, 6)
    # Thumb leads the relaxed hand; each finger bends inward independently.
    body("Left palm", "warm", [(754,-208,69,15,34),(766,-211,67,20,41),
         (797,-215,59,23,42),(821,-218,52,22,32),(855,-218,44,25,33)])
    cord("Left thumb", "warm", [(-213,804,83),(-208,784,103),(-200,765,113),
         (-193,749,111),(-192,746,109)], [15,13,10,8,5])
    for i, length in enumerate((75,83,79,63)):
        z = 99-20*i
        cord("Relaxed finger", "warm", [(-211,768,z),(-209,751,z),
             (-205,760-length*.56,z-4),(-195,760-length*.86,z-9),
             (-186,760-length,z-14),(-183,763-length,z-16)],
             [10,9.5,9,8,7,4], 7)

    # Tight, folded wool below the raised elbow, then an angled cuff.
    cord("Bent sleeve", "navy", [(227,1106,5),(227,1086,51),(222,1096,97),
         (216,1119,134),(213,1130,150),(211,1144,163),(209,1155,177),
         (204,1176,196),(194,1211,220),(183,1260,239),(181,1271,243)],
         [52,58,60,56,60,54,58,55,53,49,49], 14)
    cord("Right cuff vent", "fold", [(181,1267,242),(180,1274,245)], [50,49], 12)
    cord("Right shirt cuff", "ivory", [(183,1263,240),(176,1286,249),(173,1302,251)],
         [42,43,40], 12)
    for i in range(3):
        pad("Sleeve button", "gold", 230+i*4, 1254-15*i, 247-6*i, 5,6,6, 6)
    # Glove and flashlight use the wrist material tags in render.js.
    body("Torch glove", "webbing", [(1286,173,249,32,35),(1302,171,251,36,39),
         (1321,165,250,44,46),(1344,159,250,47,48),(1367,154,251,39,45),
         (1382,149,251,25,39)])
    cord("Gloved thumb", "rubber", [(185,1322,238),(194,1343,254),(193,1364,266),
         (188,1382,276),(179,1391,279)], [17,18,15,13,9])
    for i in range(4):
        z = 220+20*i
        cord("Wrapped grip", "rubber", [(134,1342,z),(125,1365,z),(132,1391,z),
             (151,1402,z),(173,1399,z),(185,1388,z)], [11,11,10,10,9,7], 8)
        cord("Glove welt", "webbing", [(116,1366,z),(123,1395,z),(148,1411,z)],
             [2,2,1.5], 5)

    def tube(name, mat, levels, sides=16):
        cord(name, mat, [(158,1368,z) for z,r in levels], [r for z,r in levels], sides)

    tube("Enamel torch", "torch", [(139,23),(148,28),(299,28),(319,37),(339,42)])
    tube("Tail switch", "rubber", [(132,16),(139,20),(146,20)])
    for i in range(3):
        tube("Grip ring", "rubber", [(161+11*i,29),(166+11*i,29)])
    tube("Focus ring", "ring", [(295,29),(302,30)])
    tube("Torch bezel", "rubber", [(329,41),(334,45),(367,45),(373,42)], 20)
    tube("Metal trim", "ring", [(340,46),(347,46)], 20)
    for i in range(12):
        x, y = 158+44*cos(i*tau/12), 1368+44*sin(i*tau/12)
        cord("Focus knurl", "webbing", [(x,y,349),(x,y,365)], [3,3], 5)
    tube("Lens socket", "ring", [(371,38),(375,37)], 20)
    tube("Unlit glass", "rubber", [(374,34),(376,34)], 20)
