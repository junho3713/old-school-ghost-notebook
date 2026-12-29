"""Music room blackboard tools. Profiles in mm, +Y up, +Z towards the pupil."""
from math import cos, sin, tau
from make_curved_props import perimeter

CHALK = ("chalkStub", "feltEraser")


def chalk(t):
    import bpy
    if any(k in bpy.data.collections for k in CHALK):
        raise ValueError("Edit the existing blackboard tools in place")

    white, chip, dust = "Gypsum", "Cast relief", "Cast eyelid"
    paper, ink, trim = "Ledger | cut edges", "Seal band", "Hall | parchment"
    oak, wax, groove = "Walnut veneer", "Burr walnut", "Hall | dark moulding"
    felt, fold, powder = "Bag | twill", "Bag | facing", "Hem"
    brass, edge, slot = "Aged brass", "High brass", "Old bronze"
    for name in (white,chip,dust,paper,ink,trim,oak,wax,groove,felt,fold,powder,brass,edge,slot):
        if name in bpy.data.materials:
            t["materials"][name] = bpy.data.materials[name]

    def lathe(name,rings,colors,paint=None):
        """Colour the band ending at each station without overlapping shells."""
        n=len(rings[0])
        rows=[[(x*.001,y*.001,z*.001) for x,y,z in row] for row in rings]
        data=t["loft"](name,rows,colors[0]).data
        mats=[colors[0]]
        for face in data.polygons:
            band=max(face.vertices)//n
            mat=colors[band]
            if paint:
                mat=paint(band,min(face.vertices)%n,mat)
            if mat not in mats:
                data.materials.append(t["material"](mat))
                mats.append(mat)
            face.material_index=mats.index(mat)

    t["asset"](CHALK[0],55.85)
    # The flattened nib touches the board at x=0. The half-torn paper
    # follows a shallow helix; compression of its rims catches the light.
    stick=[(0,2.6,white),(.8,4.5,white),(6,8.6,dust),(12,9.9,white),
           (30,9.9,white),(30.4,10.6,ink),(32,10.65,trim),(33,10.65,ink),
           (34,10.6,paper),(35.6,10.6,trim),(55.7,10.6,paper),(57.3,10.6,trim),
           (58.3,10.65,paper),(59.3,10.7,ink),(61,10.6,trim),(61.4,9.85,ink),
           (78,9.8,white),(85,9.5,white),(88,7.6,dust)]
    rings=[]
    for i,(x,r,_) in enumerate(stick):
        ring=[]
        for j in range(16):
            a=tau*j/16
            h=x
            radius=r
            if 1<=i<=3:
                h+=min(i,2)*(.5*cos(a)+.24*sin(3*a))
                radius-=max(0,cos(a-.9))**10*(1.7 if i==2 else .6)
            elif 4<=i<=15:
                h+=1.24*sin(a+.38)+(.8 if j==3 else 0)
            elif i>=16:
                # A chipped crescent on the broken end, with a dusted rim.
                loss=max(0,cos(a-1.45))**6
                h-=(3.5*loss+.6*(1-cos(5*a))) if i>16 else 0
                radius-=loss*(.6 if i==16 else 1.95)
            ring.append((h,radius*cos(a),radius*sin(a)))
        rings.append(ring)

    def crumbs(band,j,mat):
        if band==2 and j in (1,2,3) or band>=17 and j in (3,4):
            return chip
        if band==10 and j==3:
            return ink
        return mat

    lathe("Plaster | worn point and double-rule wrapper",rings,[m for _,_,m in stick],crumbs)

    t["asset"](CHALK[1],56.12)
    # The lower lip shelters the seams. The waist and its two dark grooves
    # are cut into the same walnut block, including around both ends.
    grip=[(21,174,71,10,groove),(23,180,76,12,oak),(26,180,76,12,wax),
          (27,177,74,11,groove),(29,177,74,11,groove),(30,180,76,12,wax),
          (34,180,76,12,oak),(36,178,72,11,wax),(39,174,63,10,oak),
          (42,172,60,10,groove),(46,172,60,10,groove),(49,174,63,10,oak),
          (52,177,69,11,oak),(55,178,70,12,wax),(58,176,68,11,oak),
          (60,172,64,10,wax),(60,162,54,9,oak),(59,159,51,8,groove),
          (59,156,48,8,groove),(60,153,45,7,wax),(60,149,41,6,oak)]
    lathe("Walnut | scooped finger grip and recessed line",
          [[(x,h,z) for x,z in perimeter(w,d,r,3)] for h,w,d,r,_ in grip],
          [m for *_,m in grip])

    # Soft cloth rolls, compressed under the wood. Each fold has a slightly
    # different worn length and a bleached, chalk-loaded contact strip.
    rolls=[(-4.8,23,fold),(-5.3,18,fold),(-5.3,7,felt),(-5.1,3,felt),
           (-3.2,.7,powder),(0,0,dust),(3.2,.7,dust),(5.1,3,powder),
           (5.3,7,felt),(5.3,18,fold),(4.8,23,fold)]
    for k in range(6):
        rings=[]
        middle=[-69,-65,-45,-24,-8,12,19,43,53,64,72] if k in (0,5) else [19]
        samples=[(-87,.69),(-86,.89),(-81,1)]+[(x,1) for x in middle]+[(79,1),(85,.9),(87,.69)]
        for x,s in samples:
            ring=[]
            for j,(z,y,_) in enumerate(rolls):
                wear=.55*(1+sin(.067*x+2*k)) if x!=19 else 0
                h=12+(y-12)*s+wear
                if j in (2,8):
                    h+=s*(1.4*sin(.19*x+k)+1.8*cos(.043*x+2*k)+1.4*sin(.6*x)**6)
                ring.append((x+.85*sin(3*k+.04*x),h,11.6*(k-2.5)+s*z))
            rings.append(ring)

        def fibre(band,j,mat):
            if band in (0,len(rings)-1):
                return fold
            if j in (2,7):
                return powder
            return rolls[j][2]

        lathe("Chalked felt | folded strip",rings,[felt]*len(rings),fibre)

    for x in (-65,65):
        profile=[(58.5,6.3,slot),(60.2,6.3,slot),(60.7,5.7,brass),
                 (60.7,4.9,edge),(61.3,4.5,brass),(61.7,3.2,edge)]
        lathe("Brass | domed slotted fastener",
              [[(x+r*cos(j*tau/12),y,r*sin(j*tau/12)) for j in range(12)]
               for y,r,_ in profile],[m for _,_,m in profile])
        t["box"]("Brass | recessed slot",x*.001,.0616,0,.007,.0007,.0014,groove)
