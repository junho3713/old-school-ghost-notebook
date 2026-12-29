"""A second investigator, carrying a torch at chest height. Local +Z is forward."""
from math import cos, sin, tau
from make_curved_props import sweep, perimeter


def rescuer(t):
    t["asset"]("rescuer", 50.5)
    loft = t["loft"]
    # Share the old school palette, including the notebook's textile swatches.
    shades = {
        "navy": ("344258", 9), "fold": ("171e2b", 9), "serge": ("46536a", 9),
        "webbing": ("272929", 9), "canvas": ("476562", 9), "sage": ("698f83", 9),
        "piping": ("dfd7bb", 9), "amber": ("af6741", 9), "warm": ("c7b78d", 9),
        "shadow": ("916744", 9), "fringe": ("312725", 9), "crown": ("393632", 9),
        "rubber": ("1e2325", 10), "torch": ("39756b", 3), "ring": ("b5c2c0", 3)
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
        return sweep(loft,name,[tuple(q*.001 for q in p) for p in pts],
                     [r*.001 for r in radii],material(mat),sides)

    def satchel(name, mat, z, levels):
        return loft(name, [[(x*.001,y*.001,(z+dz)*.001) for x,dz in perimeter(w,d,r,2)]
                           for y,w,d,r in levels],material(mat))

    # The shoulders, chest and tapered ribbed hem are one continuous jacket.
    body("Windbreaker", "navy", [
        (864,0,-7,148,98),(892,0,-8,165,108),(917,0,-6,180,116),(938,0,-3,169,114),
        (962,0,-4,176,118),(1044,0,-6,167,113),(1170,0,-8,179,123),(1274,0,-6,196,128),
        (1350,0,-13,208,120),(1395,0,-20,185,106),(1440,0,-13,93,86)],16)
    body("Rib waistband","fold",[(856,0,-7,149,99),(866,0,-7,158,105),(891,0,-7,166,110)])
    body("High collar","serge",[(1369,0,2,119,93),(1428,0,0,116,106),(1465,0,5,96,95)])
    body("Neck","shadow",[(1421,0,18,62,68),(1520,0,15,56,62)])
    cord("Metal zip","ring",[(0,871,98),(0,920,113),(0,970,114),(0,1050,107),
                              (0,1240,122),(0,1274,122),(0,1350,108),(0,1428,107),(0,1460,102)],
         [3,4,3,3,3,3,3,4,4],6)
    cord("Zip pull","amber",[(0,1429,110),(-9,1389,118)],[6,8],6)
    satchel("Book bag","canvas",-149,[(924,256,110,36),(955,329,176,58),(1230,329,178,53),
                                          (1310,304,159,60),(1350,240,132,50)])
    satchel("Stitched pocket","sage",-228,[(981,202,40,15),(997,253,81,33),(1124,250,76,30),
                                               (1139,227,57,23)])
    satchel("Pocket flap","canvas",-244,[(1093,255,67,20),(1106,264,77,25),(1148,243,67,20)])
    satchel("Retroreflector","piping",-275,[(1107,171,20,8),(1122,171,20,8)])
    for s in (-1,1):
        cord("Padded strap","webbing",[(s*111,971,77),(s*121,1149,84),(s*129,1292,86),
             (s*133,1383,53),(s*128,1413,-6),(s*122,1391,-97),(s*113,1311,-164)],
             [14,22,22,25,23,23,22])
        cord("Strap edging","sage",[(s*121,1147,105),(s*129,1293,108),
              (s*133,1384,78),(s*128,1435,-6),(s*122,1411,-101),(s*113,1320,-178)],
             [4,5,5,5,5,5],6)
        cord("Adjuster","rubber",[(s*121,1170,91),(s*125,1203,94)],[29,28],10)
        cord("Pocket welt","fold",[(s*61,980,101),(s*118,1089,76)],[9,8],6)
        # A staggered stance. The soles meet the walkable floor at y = 0.
        x=s*104
        z=s*43
        body("Canvas trousers","fold",[(82,x,z,55,58),(132,x,z,64,66),(155,x,z,59,58),
             (190,x,z,67,63),(325,x,z*.8,63,70),(446,x,z*.83+18,59,69),(478,x,z*.8+23,71,75),
             (524,x,z*.8+20,68,77),(705,s*91,z*.56,82,84),(827,s*81,z*.26,89,100),
             (927,s*76,0,82,87)])
        body("Sneaker sole","piping",[(0,x,z+45,51,120),(9,x,z+45,58,131),(28,x,z+45,58,133)])
        body("Sneaker upper","webbing",[(27,x,z+45,57,132),(49,x,z+46,57,127),
             (70,x,z+39,54,116),(94,x,z+4,50,78),(127,x,z-4,47,63)])
        for k in range(3):
            cord("Laces","piping",[(x-27,70+6*k,z+126-18*k),(x,81+6*k,z+127-18*k),
                 (x+27,70+6*k,z+126-18*k)],[3,3,3],5)

    # The right elbow is drawn in, leaving space between the bag and the forearm.
    for s in (-1,1):
        reach=s>0
        arm=[(s*146,1341,-19),(s*199,1327,-5),(s*228,1279,13),(s*247,1156,42),
             (s*254,1114,53)]
        arm+=([(249,1106,110),(231,1135,177),(204,1202,222),(180,1276,251)] if reach else
              [(-253,1060,51),(-249,948,63),(-240,876,78)])
        cord("Windbreaker sleeve","serge",arm,[78,81,76,67,69]+([62,60,54,44] if reach else [60,55,42]),12)
        cord("Shoulder stripe","piping",[(s*167,1390,23),(s*228,1385,37),(s*276,1325,39),
             (s*294,1198,74),(s*303,1142,88)],[7,8,8,8,6],6)
    cord("Left knit cuff","fold",[(-240,896,75),(-237,849,84)],[46,37],10)
    pad("Glove","webbing",-235,802,80,36,72,48)
    pad("Thumb","rubber",-212,806,119,18,38,21)
    cord("Right knit cuff","fold",[(187,1253,242),(170,1306,261)],[49,38],9)
    pad("Glove","webbing",164,1345,248,49,60,53)
    pad("Thumb","rubber",126,1359,262,18,29,41)
    for i in range(4):
        pad("Gripping finger","rubber",157,1390,223+i*20,36,16,12,7)
    def tube(name, mat, levels):
        cord(name,mat,[(158,1368,z) for z,r in levels],[r for z,r in levels],14)
    tube("Torch barrel","torch",[(139,23),(148,28),(299,28),(319,37),(339,42)])
    for i in range(3):
        tube("Grip ring","rubber",[(161+11*i,29),(166+11*i,29)])
    tube("Torch bezel","rubber",[(329,41),(334,45),(367,45),(373,42)])
    tube("Metal trim","ring",[(340,46),(347,46)])
    tube("Lens socket","ring",[(371,38),(375,37)])
    # The game adds the luminous lens only while this player has the light on.
    tube("Unlit glass","rubber",[(374,34),(376,34)])

    # A slim face under a curved peak, recessed eyes, individual fringe locks,
    # ear loops and a folded charcoal dust mask over the lower face.
    body("Face","warm",[(1486,0,64,33,49),(1508,0,49,57,73),(1552,0,35,78,84),
         (1590,0,25,84,97),(1638,0,19,85,102),(1690,0,11,82,98),
         (1730,0,8,57,72),(1744,0,7,33,47)],20)
    body("Nape","fringe",[(1496,0,-31,55,49),(1550,0,-39,81,63),
         (1620,0,-21,94,89),(1660,0,-13,94,95),(1717,0,-9,80,87)])
    body("Mask","webbing",[(1478,0,80,32,41),(1491,0,83,52,52),
         (1529,0,91,69,57),(1559,0,85,76,59),(1575,0,103,51,38),
         (1587,0,123,13,14)],16)
    for y in [1511,1534,1553]:
        cord("Mask fold","crown",[(-58,y,118),(0,y+6,148),(58,y,118)],[2,3,2],6)
    for s in (-1,1):
        pad("Ear","shadow",s*84,1562,14,14,28,20)
        cord("Ear loop","webbing",[(s*58,1514,111),(s*78,1521,81),(s*90,1542,20),
             (s*90,1569,6),(s*90,1584,17),(s*78,1565,81),(s*58,1558,111)],
             [3,3,3,3,3,3,3],6)
        pad("Eye socket","shadow",s*34,1599,111,24,10,8)
        pad("Eye","piping",s*34,1598,117,15,4,4)
        pad("Iris","rubber",s*31,1598,120,6,6,3)
        cord("Brow","fringe",[(s*14,1610,122),(s*39,1617,111),(s*57,1614,96)],[3,5,2],7)
        for k in range(3):
            cord("Side locks","fringe",[(s*(68+7*k),1660,85-21*k),(s*(71+7*k),1621,85-18*k),
                 (s*(69+6*k),1553+14*k,83-10*k)],[19,16,2],7)
    for i in range(6):
        x=-76+24*i
        z=121-.006*x*x
        cord("Fringe","fringe",[(x,1654,z-21),(x+7,1632,z-6),(x+17,1608+(i*13)%21,z+2)],[13,12,2],7)
    body("Baseball cap","canvas",[(1638,0,9,98,117),(1674,0,8,99,120),
          (1715,0,9,89,105),(1746,0,9,63,77),(1761,0,8,21,28)],16)
    body("Hat band","webbing",[(1640,0,8,100,120),(1654,0,8,101,122)],16)
    pad("Top button","sage",0,1762,8,13,6,13)
    loft("Curved peak", [[(x*.001,(1648-x*x*.0023-12*u+dy)*.001,
         (97+u*(109-.004*x*x)-.005*x*x)*.001) for u,dy in ((0,-5),(1,-5),(1,5),(0,5))]
         for x in range(-91,92,13)],material("canvas"))
    for s in [-1,1]:
        cord("Cap badge","piping",[(s*15,1674,128),(0,1700,121)],[4,5],7)
