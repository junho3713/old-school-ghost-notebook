"""Winter school jacket in metres, cut and sewn on the accompanist's posed body."""
from math import asin, atan2, cos, exp, pi, sin, tau

from mathutils import Vector


def jacket(tools):
    tools["MATERIALS"].update({
        "Jacket / indigo serge": ("353d49",25),
        "Lapel / pressed indigo serge": ("414957",25),
        "Felled seam / blue-black": ("2e3541",25),
        "Shirt / old ivory poplin": ("b7b6ae",25),
        "Collar / ivory twill": ("c6c3b8",25),
        "Tie / school oxblood": ("6e414d",25),
        "Tie / Windsor fold": ("764654",25),
        "Washed name tape": ("99978b",25),
        "Name tape stitching": ("444850",25),
        "Rimmed horn button": ("4e4b47",28),
        "Button dimple": ("353536",28),
    })
    wool,lapel,seam,shirt,collar,tie,knot=range(7)
    fabric=("Jacket / indigo serge","Lapel / pressed indigo serge","Felled seam / blue-black",
            "Shirt / old ivory poplin","Collar / ivory twill","Tie / school oxblood","Tie / Windsor fold")
    # Each section is height, half-width, front depth, back depth, lateral
    # and forward balance. A little ease over the hip lets the skirt hang free.
    levels=[
        (.929,.163,.118,.119,-.016,.004),(.938,.164,.119,.120,-.016,.004),
        (.970,.163,.121,.122,-.015,.004),(1.028,.157,.121,.118,-.013,.007),
        (1.081,.146,.114,.113,-.012,.009),(1.126,.140,.108,.109,-.010,.010),
        (1.163,.140,.111,.109,-.008,.011),(1.204,.147,.119,.111,-.006,.013),
        (1.230,.151,.125,.113,-.005,.015),(1.258,.157,.132,.117,-.003,.016),
        (1.287,.162,.136,.120,-.001,.016),(1.314,.166,.135,.121,.001,.016),
        (1.339,.169,.129,.120,.003,.016),(1.369,.171,.119,.117,.005,.016),
        (1.392,.173,.110,.113,.006,.016),(1.407,.174,.108,.110,.008,.016),
        (1.414,.174,.107,.108,.009,.016),(1.425,.174,.105,.105,.010,.017),
        (1.435,.165,.101,.100,.012,.019),(1.445,.144,.095,.095,.014,.020),
        (1.456,.119,.085,.084,.018,.024),(1.465,.093,.075,.071,.021,.028),
        (1.477,.064,.061,.058,.025,.031),(1.489,.048,.047,.047,.028,.037),
        (1.497,.045,.043,.044,.031,.040)]
    # Widths of blade, near and far edge of the folded collar leaf, shirt V,
    # and outer edge of the revers. The gorge cuts into each lapel above the chest.
    design=[
        (.929,.002,.004,.006,.008,.012),(1.204,.002,.004,.006,.008,.012),
        (1.230,.003,.005,.007,.009,.013),(1.258,.008,.010,.013,.016,.028),
        (1.287,.011,.014,.018,.022,.043),(1.339,.012,.018,.027,.034,.064),
        (1.392,.009,.026,.029,.044,.092),(1.407,.008,.030,.033,.046,.097),
        (1.414,.007,.031,.035,.047,.074),(1.425,.007,.024,.038,.049,.091),
        (1.435,.007,.020,.040,.050,.092),(1.445,.007,.016,.041,.050,.082),
        (1.456,.007,.012,.040,.049,.071),(1.465,.009,.0105,.036,.042,.064),
        (1.477,.012,.0135,.032,.040,.049),(1.489,.015,.0165,.031,.035,.040),
        (1.497,.008,.010,.021,.030,.035)]

    def profile(rows,y):
        low,high=rows[-2:]
        for low,high in zip(rows,rows[1:]):
            if y<=high[0]:
                break
        t=max(0.,min(1.,(y-low[0])/(high[0]-low[0])))
        return [a+t*(b-a) for a,b in zip(low[1:],high[1:])]

    def shell(row,a,relief=0.):
        y,width,front,back,bias,forward=row
        side,depth=sin(a),cos(a)
        high=max(0,min(1,(y-1.17)/.22))
        hem=max(0,1-(y-.929)/.16)
        tilt=-.035*side*high*min(1,width/.17)
        fold=.0022*cos(6*a+14*y)*exp(-((y-1.10)/.12)**2)
        lift=.010*max(0,-side)*high-.008*max(0,side)*high
        return (bias+(width+fold)*side,y+tilt+hem*.011*side,
                forward+lift+(front if depth>0 else back)*depth+fold*depth+relief)

    vertices=[]; faces=[]; tones={}
    def vertex(p):
        vertices.append(p)
        return len(vertices)-1
    def face(indices,mat):
        faces.append(indices)
        if mat!=wool:
            tones[tuple(sorted(indices))]=mat

    torso=[]
    # Columns 0..7 run down the centre, tie, shirt and lapel. Columns 8..22
    # go from the side-front panel around the back seam.
    for row in levels:
        y,width,*_=row
        blade,inner,point,shirt_edge,outer=profile(design,y)
        roll=shirt_edge+(outer-shirt_edge)*.32
        front_x=[0,blade,inner,point,shirt_edge,roll,outer,min(.85*width,outer+.002)]
        fractions=[asin(min(.88,x/width)) for x in front_x]
        side_front=[fractions[-1]+(1.07-fractions[-1])*i/5 for i in range(1,5)]
        angles=fractions+side_front+[1.07+(pi-1.07)*i/14 for i in range(15)]
        n=len(angles)-1
        line=angles+[-a for a in angles[-2:0:-1]]
        ring=[]
        for i,a in enumerate(line):
            col=min(i,len(line)-i)
            relief=0
            if y>=1.230 and col<8:
                knot_ridge=.008*exp(-((y-1.478)/.012)**2)
                ridge=(.003+knot_ridge,.0017+.35*knot_ridge,.001,.001,.0002,.004,.0018,0)[col]
                relief=ridge*min(1,(y-1.229)/.028)
            ring.append(vertex(shell(row,a,relief)))
        torso.append(ring)
    sides=len(torso[0])
    start=next(i for i,row in enumerate(levels) if row[0]==1.287)
    end=next(i for i,row in enumerate(levels) if row[0]==1.435)
    right=(12,19)
    left=(sides-right[1],sides-right[0])
    for j in range(len(torso)-1):
        y=levels[j][0]
        for i in range(sides):
            if start<=j<end and any(lo<=i<hi for lo,hi in (left,right)):
                continue
            k=(i+1)%sides
            col=min(i,sides-1-i)
            mat=wool
            if y>=1.230:
                if col==0: mat=knot if y>=1.465 else tie
                elif col<4: mat=shirt
                elif col<6: mat=lapel
                elif col==6: mat=seam
            if y>=1.489: mat=collar
            face((torso[j][i],torso[j][k],torso[j+1][k],torso[j+1][i]),mat)
    face(tuple(reversed(torso[0])),wool)
    face(tuple(torso[-1]),shirt)

    hand_poses=[]
    for hanging,(lo,hi) in ((False,left),(True,right)):
        rim=(torso[start][lo:hi+1]+[torso[j][hi] for j in range(start+1,end+1)]
             +list(reversed(torso[end][lo:hi]))+[torso[j][lo] for j in range(end-1,start,-1)])
        origin=sum((Vector(vertices[i]) for i in rim),Vector())/len(rim)
        if hanging:
            path=[(.174,1.325,.010),(.189,1.317,.007),(.203,1.300,.004),(.217,1.245,-.007),
                  (.220,1.155,-.022),(.225,1.055,-.034),(.231,.985,-.039),
                  (.236,.897,-.040),(.242,.812,-.036),(.249,.737,-.029)]
            radii=[(.065,.072),(.063,.071),(.059,.064),(.055,.058),(.050,.053),
                   (.044,.050),(.047,.048),(.041,.044),(.038,.038),(.034,.035)]
            wrist,palm=(.251,.706,-.026),(.251,.656,-.016)
        else:
            path=[(-.177,1.392,.025),(-.199,1.395,.026),(-.223,1.395,.019),
                  (-.253,1.397,.009),(-.292,1.359,.003),(-.333,1.312,.012),
                  (-.353,1.287,.032),(-.358,1.281,.052),(-.362,1.283,.076),
                  (-.360,1.296,.106),(-.348,1.316,.160),(-.335,1.330,.212)]
            radii=[(.069,.070),(.064,.069),(.060,.064),(.055,.059),(.051,.054),
                   (.047,.050),(.044,.049),(.043,.046),(.044,.045),(.044,.046),
                   (.040,.042),(.035,.035)]
            wrist,palm=(-.332,1.331,.237),(-.345,1.313,.300)
        controls=[origin]+[Vector(p) for p in path]
        initial=Vector((1. if hanging else -1.,0.,0.))
        axis=Vector((0.,0.,1.));cross=initial.cross(axis)
        theta=[atan2((Vector(vertices[i])-origin).dot(cross),(Vector(vertices[i])-origin).dot(axis)) for i in rim]
        # The armhole row spacing follows tailoring features in the chest. Even
        # it out around the sleeve so the cloth at the very top does not pinch.
        turn=sum(sin(b-a) for a,b in zip(theta,theta[1:]+theta[:1]))
        uniform=[theta[0]+(1 if turn>0 else -1)*tau*i/len(rim) for i in range(len(rim))]
        prev=rim
        for j,(w,d) in enumerate(radii,1):
            p=controls[j]
            tangent=(controls[min(j+1,len(controls)-1)]-controls[j-1]).normalized()
            axis=(axis-axis.dot(tangent)*tangent).normalized()
            cross=tangent.cross(axis)
            ratio=min(1,j/4)
            ring=[]
            for i,t in enumerate(theta):
                a=t+atan2(sin(uniform[i]-t),cos(uniform[i]-t))*ratio
                elbow=exp(-((j-(5 if hanging else 7))/2.2)**2)
                ease=1+elbow*(.033*cos(2*a+j*.68)+.040*cos(4*a-j*1.05))
                ring.append(vertex(p+ease*(axis*w*cos(a)+cross*d*sin(a))))
            for i in range(len(ring)):
                k=(i+1)%len(ring)
                face((prev[i],prev[k],ring[k],ring[i]),wool)
            prev=ring
        cuff_start=controls[-1]
        cuff_end=cuff_start.lerp(Vector(wrist),1.19)
        for p,r,mat in ((cuff_start.lerp(cuff_end,.34),.033,wool),
                        (cuff_start.lerp(cuff_end,.43),.029,shirt),(cuff_end,.0265,shirt)):
            ring=[vertex(p+r*(axis*cos(a)+cross*sin(a))) for a in uniform]
            for i in range(len(ring)):
                k=(i+1)%len(ring)
                face((prev[i],prev[k],ring[k],ring[i]),mat)
            prev=ring
        face(tuple(prev),shirt)
        hand_poses.append((hanging,wrist,palm))

    # Press the ease out of the sleeve caps without rounding the lapel gorge
    # or the hem. Shared edges carry the slope of the shoulder over the seam.
    neighbours={}
    for poly in faces:
        for a,b in zip(poly,poly[1:]+poly[:1]):
            neighbours.setdefault(a,set()).add(b)
            neighbours.setdefault(b,set()).add(a)
    for _ in range(4):
        adjusted={}
        for i,near in neighbours.items():
            p=Vector(vertices[i]);x,y,z=p
            if .113<abs(x)<.300 and 1.22<y<1.50:
                fade=min(1,(abs(x)-.113)/.027,(.300-abs(x))/.035,
                         (y-1.22)/.043,(1.50-y)/.030)
                adjacent=sum((Vector(vertices[k]) for k in near),Vector())/len(near)
                adjusted[i]=p.lerp(adjacent,.52*fade)
        for i,p in adjusted.items():vertices[i]=p
    # Interior armhole grid points are absent from the finished pattern.
    used=sorted({i for poly in faces for i in poly})
    remap={old:new for new,old in enumerate(used)}
    sewn=tools["mesh"]("Winter blazer, shirt and sewn sleeves",[vertices[i] for i in used],
                       [tuple(remap[i] for i in poly) for poly in faces],fabric[wool])
    for name in fabric[1:]:
        sewn.data.materials.append(tools["material"](name))
    for poly in sewn.data.polygons:
        key=tuple(sorted(used[i] for i in poly.vertices))
        poly.material_index=tones.get(key,wool)
        poly.use_smooth=True

    def pattern_point(x,y,rise=0.):
        dims=profile(levels,y)
        angle=asin(max(-.998,min(.998,x/dims[0])))
        return shell((y,*dims),angle,rise)

    # Each collar leaf turns at the neckband, over the edge of the knot, and
    # narrows to a point over the shirt. The underside folds back into the bib.
    for side in (-1,1):
        collar_rows=[(.010,1.491,.033,1.492,.0040),(.013,1.477,.044,1.475,.0065),
                     (.018,1.460,.046,1.463,.0070),(.023,1.446,.039,1.445,.0055),
                     (.029,1.425,.030,1.426,.0045)]
        rows=[]
        for a,h,b,k,rise in collar_rows:
            rows.append([pattern_point(side*a,h,-.003),pattern_point(side*a,h,rise),
                         pattern_point(side*(a+b)*.5,(h+k)*.5,rise+.0015),
                         pattern_point(side*b,k,rise-.001),pattern_point(side*b,k,-.003)])
        leaf=tools["loft"]("Folded poplin collar leaf",rows,fabric[collar])
        for poly in leaf.data.polygons:poly.use_smooth=False

    knot_sections=[]
    for y,w,depth in ((1.457,.0060,.0045),(1.464,.0085,.010),
                      (1.477,.014,.014),(1.484,.0145,.011),(1.489,.010,.004)):
        knot_sections.append([pattern_point(w*s,y,h) for s,h in
                              ((-1,-.002),(-1,depth*.58),(-.29,depth),
                               (.58,depth*.86),(1,depth*.48),(1,-.002))])
    tools["loft"]("Four-in-hand school tie knot",knot_sections,fabric[knot])

    # Dark embroidery on a faded cotton name strip. The small number of grid
    # cells keeps all stitches on the pocket face as a single piece of cloth.
    chars=(("01110","10001","01110","00100","11111","00000","00000"),
           ("00100","01010","10001","00000","11111","00100","00100"),
           ("11101","01001","10101","00001","10000","10000","11111"))
    legend=["0"+"00".join(glyph[row] for glyph in chars)+"0" for row in range(7)]
    legend=["0"*len(legend[0])]+legend+["0"*len(legend[0])]
    rows,cols=len(legend),len(legend[0])
    tape=[];panels=[];stitches=set()
    for row in range(rows+1):
        for col in range(cols+1):
            x=.054+col*.064/cols
            y=1.326-row*.013/rows+.003*col/cols
            tape.append(pattern_point(x,y,.0028))
    for r in range(rows):
        for c in range(cols):
            i=r*(cols+1)+c
            quad=(i,i+1,i+cols+2,i+cols+1)
            panels.append(quad)
            if legend[r][c]=="1":stitches.add(tuple(sorted(quad)))
    rim=(list(range(cols+1))+[(r+1)*(cols+1)-1 for r in range(1,rows+1)]
         +list(range((rows+1)*(cols+1)-2,rows*(cols+1)-1,-1))
         +[r*(cols+1) for r in range(rows-1,0,-1)])
    back=[]
    for i in rim:
        x,y,z=tape[i]
        back.append(len(tape));tape.append((x,y,z-.0055))
    for j,i in enumerate(rim):
        k=(j+1)%len(rim)
        panels.append((i,rim[k],back[k],back[j]))
    panels.append(tuple(back))
    name=tools["mesh"]("Stitched school name tape",tape,panels,"Washed name tape")
    name.data.materials.append(tools["material"]("Name tape stitching"))
    for poly in name.data.polygons:
        poly.material_index=int(tuple(sorted(poly.vertices)) in stitches)
        poly.use_smooth=True

    # Shallow domed horn buttons and the lips of the double-welt pockets sit
    # directly on the outer pattern; their backs enter the cloth.
    for y in (1.206,1.128,1.050):
        shape=profile(levels,y)
        x,py,z=shell((y,*shape),-.006)
        tools["oval"]("Two-hole horn jacket button",x,py,z+.002,.008,.008,.0046,
                      "Rimmed horn button",12)
        for sign in (-1,1):
            tools["oval"]("Inset horn thread hole",x+sign*.0023,py,z+.0057,.0009,.0011,.0007,
                          "Button dimple",8)
    for side,breast in ((-1,False),(1,False),(1,True)):
        rings=[]
        for j in range(9):
            t=j/8;y=1.303+t*.004 if breast else 1.070+t*.014
            shape=profile(levels,y)
            a=side*asin(((.048+.079*t) if breast else (.047+.082*t))/shape[0])
            x,py,z=shell((y,*shape),a)
            depth=.0035*sin(.12+(pi-.24)*t)
            rings.append([(x,py-.003,z-.003),(x,py+.0015,z+depth),
                          (x,py+.005,z+depth),(x,py+.0055,z-.004)])
        tools["loft"]("Folded welt pocket",rings,fabric[lapel])
    return hand_poses
