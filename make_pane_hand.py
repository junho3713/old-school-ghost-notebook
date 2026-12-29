"""A single continuous hand cage posed against the classroom pane.

All control points are in millimetres. The glass is Z=0 in game space.
"""
from math import cos, sin, tau
from mathutils import Vector

PANE = ("paneHand",)


def pane_hand(t):
    import bpy
    if PANE[0] in bpy.data.collections:
        raise ValueError("Edit the existing paneHand collection")
    t["asset"](PANE[0],55.5)
    # Use ordinary matte and textile surfaces so torchlight controls the
    # apparition. The pianist's own materials use a separate figure shader.
    skin, wool, rib = "Cast relief", "Cotton", "Footbed"
    for name in (skin, wool, rib):
        if name in bpy.data.materials:
            t["materials"][name] = bpy.data.materials[name]
    verts, faces = [], []

    def point(x,y,z):
        verts.append((x*.001,y*.001,z*.001))
        return len(verts)-1

    def bridge(row,top,skip=()):
        for i in range(len(row)):
            if i not in skip:
                faces.append((row[i-1],row[i],top[i],top[i-1]))

    # The two pads at the heel of the palm flatten against the window.
    # Keep a hollow above the carpal crease and scallop the interdigital web.
    rows=[]
    for k,(y,cx,w,z,d) in enumerate([
            (-102,6,25,-48,21),(-64,3,23,-27,16),
            (-55,2,25,-24,16),(-44,1,29,-19,17),(-29,0,34,-17,17),
            (-12,0,38,-16,16),(4,0,39,-15,15),(18,0,40,-14,13),
            (30,0,40,-12,12),(40,0,39,-12,11)]):
        ring=[None]*20
        for i,u in enumerate((-.94,-.77,-.54,-.27,0,.26,.51,.74,.94)):
            x=cx+w*u
            h=y+min(1,max(0,(y-15)/25))*(2-6*u-10*u*u+(1 if i%2 else -2))
            f=(.54,.96,1,.91,.87,.93,1,.92,.54)[i]
            if k<4:
                f=(1-u*u)**.5
            hollow=(0,0,.4,2,5,2,.5,0,0)[i] if k in (5,6,7) else 0
            if k==5 and i==3 or k==6 and i==2:
                hollow+=3.6
            if k==8 and i%2==0:
                hollow+=2.7
            ring[i]=point(x,h,z+d*f-hollow)
            ring[18-i]=point(x,h,z-d*(1-u*u*.82)**.5-(i%2)*1.3)
        ring[9]=point(cx+w*1.035,h,z)
        if k!=5:
            ring[19]=point(cx-w*1.035,y,z)
        if rows:
            bridge(rows[-1],ring,(0,19) if k in (5,6) else ())
        rows.append(ring)
    faces.append(tuple(rows[0]))

    def digit(base,path,pressed=False):
        # Transport each oval perpendicular to its phalanx. The final
        # two pads flatten into a contact patch rather than piercing glass.
        guide=[Vector(p[:3]) for p in path]
        for i,(_,_,_,r) in enumerate(path):
            tangent=(guide[min(i+1,len(path)-1)]-guide[max(0,i-1)]).normalized()
            width=Vector((tangent.y,-tangent.x,0)).normalized()
            depth=width.cross(tangent)
            ring=[]
            for j in range(8):
                a=tau*(j-1)/8
                p=guide[i]+width*(r*sin(a))+depth*(.98*r*cos(a))
                if pressed and i in (len(path)-4,len(path)-3,len(path)-2) and j in (0,1,2):
                    p.z=0
                ring.append(point(p.x,p.y,min(0,p.z)))
            bridge(base,ring)
            base=ring
        faces.append(tuple(base))

    # One loop around each root, sharing the edges between neighbouring fingers.
    top=rows[-1]
    web={0:top[19],8:top[9]}
    for i in (2,4,6):
        p=Vector(verts[top[i]]).lerp(Vector(verts[top[18-i]]),.5)*1000
        web[i]=point(p.x,p.y-1.5,p.z)
    for n,(x,y,tx,ty,r) in enumerate([(-30,44,-49,109,9.3),(-11,47,-14,122,9.4),
                                        (10,44,23,112,8.7),(30,36,54,85,7.5)]):
        a=2*n
        base=[top[a],top[a+1],top[a+2],web[a+2],top[16-a],top[17-a],top[18-a],web[a]]
        if n==3:
            digit(base,[(32,40,-13,8),(42,55,-22,7.3),(47,61,-25,8),
                        (50,68,-25,6.5),(51,75,-21,6.8),(50,79,-16,6.1),
                        (49,81,-11,5.1),(48,82,-9,2.8)])
        else:
            digit(base,[(x,y,-12,r),(x+(tx-x)*.42,y+(ty-y)*.41,-11,r*1.03),
                        (x+(tx-x)*.56,y+(ty-y)*.54,-9,r*.78),
                        (tx-(tx-x)*.18,ty-14,-8,r*.82),(tx-1,ty-6,-7,r*.83),
                        (tx,ty,-6.5,r*.82),(tx,ty+4,-6,r*.66),
                        (tx,ty+6.8,-6,r*.36)],True)
    digit([rows[4][0],rows[5][0],rows[6][0],rows[6][19],
           rows[6][18],rows[5][18],rows[4][18],rows[4][19]],
          [(-44,-9,-15,15),(-51,-2,-17,12),(-58,6,-19,11),
           (-67,15,-20,11.4),(-71,23,-17,8.9),(-71,28,-14,9),
           (-71,32,-12,7.5),(-70,35,-11,4.5)])
    hand=t["mesh"]("Accompanist | palm, wrist and splayed fingers",verts,faces,skin)
    sub=hand.modifiers.new("Rounded phalanges and webbing","SUBSURF")
    sub.levels=sub.render_levels=1

    # A fitted cuff, then asymmetric knitted folds collecting above the wrist.
    def cloth(label,profile,mat,amount):
        loops=[]
        for k,(y,r) in enumerate(profile):
            ring=[]
            for i in range(16):
                a=tau*i/16
                pleat=amount*(sin(5*a+.48*k)+.55*cos(8*a-.41*k))
                h=y+amount*1.5*sin(2*a+.34*k)
                x=4-.095*(h+80)+(r+pleat)*cos(a)
                depth=(r*.84+pleat)*sin(a)
                ring.append((x*.001,(h-depth*.50)*.001,(-34+.59*(h+80)+depth)*.001))
            loops.append(ring)
        t["loft"](label,loops,mat)
    cloth("Folded cuff | turned hem",
          [(-113,31),(-101,32),(-84,31),(-79,32),(-76,32),(-74,29),(-75,25)],rib,.55)
    cloth("Cardigan | draped forearm",
          [(-495,51),(-459,55),(-398,58),(-331,55),(-261,50),(-207,43),(-172,44),
           (-159,42),(-148,45),(-140,43),(-134,38),(-125,40),(-115,41),
           (-107,39),(-103,35),(-105,29)],wool,2.3)
