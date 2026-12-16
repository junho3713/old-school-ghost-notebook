"""Fitted rib-knit cardigan with set-in sleeves, in metres."""
from math import asin, atan2, cos, exp, pi, sin, tau

from mathutils import Vector


def cardigan(tools):
    swatches={"Bone rib knit":("b1a996",25),"Ivory binding":("c3b9a5",25),
              "Placket shadow":("776f64",25),"Cream undershirt":("d1c9b7",25),
              "Washed ribbing":("a19786",25),"Ash skin":("aaa5a9",23),
              "Horn button":("604c3c",28),"Old brass":("a58962",29)}
    tools["MATERIALS"].update(swatches)
    wool,binding,seam,shirt,rib,skin=range(6)
    fabric=list(swatches)[:6]
    # Six measurements per station give the sloping shoulder, bowed spine
    # and forward balance at the chest without changing the hand pivots.
    levels=[
        (1.085,.153,.121,.116,.002,.009),(1.092,.154,.123,.117,.002,.009),
        (1.117,.151,.116,.113,.002,.011),(1.125,.149,.111,.112,.003,.012),
        (1.132,.152,.113,.115,.004,.011),(1.143,.148,.112,.112,.005,.011),
        (1.170,.139,.107,.107,.005,.011),(1.204,.143,.115,.110,.006,.013),
        (1.227,.158,.137,.113,.006,.015),(1.248,.166,.156,.115,.007,.016),
        (1.268,.171,.162,.118,.007,.016),(1.287,.172,.163,.119,.007,.016),
        (1.314,.172,.160,.118,.006,.016),(1.329,.171,.153,.118,.006,.016),
        (1.339,.17,.143,.118,.006,.016),(1.362,.169,.132,.115,.005,.016),
        (1.369,.169,.128,.114,.005,.016),(1.386,.172,.122,.111,.005,.016),
        (1.392,.173,.113,.111,.006,.016),(1.407,.174,.108,.110,.006,.016),
        (1.414,.174,.107,.108,.006,.016),(1.425,.174,.105,.105,.006,.017),
        (1.435,.165,.101,.100,.006,.019),(1.445,.144,.095,.095,.006,.020),
        (1.456,.119,.085,.084,.006,.024),(1.465,.093,.075,.071,.006,.028),
        (1.477,.064,.061,.058,.006,.031),(1.489,.049,.049,.049,.006,.037),
        (1.497,.042,.041,.041,.006,.040)]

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
        hem=max(0,1-(y-1.085)/.09)
        tilt=.007*side*high*min(1,width/.17)
        fold=.0022*cos(6*a+14*y)*exp(-((y-1.10)/.12)**2)
        x=side*width
        if depth>0:
            fullness=exp(-((y-1.286)/.061)**2)
            fold+=fullness*(.029*exp(-((abs(x)-.079)/.047)**2)-.017*exp(-(x/.034)**2))
            fold+=.0034*sin(78*y+7*side)*exp(-((y-1.162)/.06)**2)
            fold+=.0026*exp(-((y-1.416-.29*abs(x))/.004)**2)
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
    # Two symmetric strips form the button stand and the opening of the V.
    for row in levels:
        y,width,*_=row
        gap=max(0,min(.104,(y-1.329)*1.71))
        gap=min(.624*width,max(.006,gap))
        edge=min(.775*width,gap+.016)
        front_x=[0,gap*.4,gap*.79,gap,gap+.18*(edge-gap),gap+.73*(edge-gap),edge,edge+min(.003,width*.043)]
        fractions=[asin(min(.88,x/width)) for x in front_x]
        side_front=[fractions[-1]+(1.07-fractions[-1])*i/5 for i in range(1,5)]
        angles=fractions+side_front+[1.07+(pi-1.07)*i/14 for i in range(15)]
        n=len(angles)-1
        line=angles+[-a for a in angles[-2:0:-1]]
        ring=[]
        for i,a in enumerate(line):
            col=min(i,len(line)-i)
            relief=(0,0,.0008,.0016,.0065,.006,.0016,0)[col] if col<8 else 0
            if y>=1.477:relief*=max(0.,(1.489-y)/.012)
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
            mat=rib if y<1.125 else wool
            if col<3:mat=skin if y>=1.386 else shirt if y>=1.329 else binding
            elif col==3:mat=seam
            elif col<6:mat=binding
            if y>=1.456:mat=skin
            face((torso[j][i],torso[j][k],torso[j+1][k],torso[j+1][i]),mat)
    face(tuple(reversed(torso[0])),wool)
    face(tuple(torso[-1]),skin)

    hand_poses=[]
    for hanging,(lo,hi) in ((False,left),(True,right)):
        rim=(torso[start][lo:hi+1]+[torso[j][hi] for j in range(start+1,end+1)]
             +list(reversed(torso[end][lo:hi]))+[torso[j][lo] for j in range(end-1,start,-1)])
        origin=sum((Vector(vertices[i]) for i in rim),Vector())/len(rim)
        if hanging:
            path=[(.179,1.381,.012),(.190,1.367,.011),(.198,1.34,.009),(.205,1.294,.005),
                  (.219,1.223,-.004),(.234,1.171,-.008),(.251,1.129,.003),
                  (.274,1.072,.027),(.304,1.007,.046),(.317,.977,.062)]
            radii=[(.046,.058),(.047,.059),(.046,.057),(.043,.051),(.044,.05),
                   (.047,.051),(.049,.05),(.044,.047),(.038,.038),(.034,.035)]
            wrist,palm=(.328,.954,.068),(.356,.895,.074)
        else:
            path=[(-.167,1.383,.021),(-.18,1.362,.024),(-.188,1.329,.026),
                  (-.196,1.282,.024),(-.205,1.234,.042),(-.219,1.193,.063),
                  (-.246,1.17,.091),(-.28,1.176,.125),(-.309,1.2,.157),
                  (-.33,1.227,.183),(-.345,1.253,.216),(-.353,1.278,.241)]
            radii=[(.053,.058),(.051,.058),(.045,.056),(.041,.05),(.043,.05),
                   (.047,.05),(.054,.052),(.053,.055),(.051,.052),(.046,.048),
                   (.039,.041),(.033,.035)]
            wrist,palm=(-.358,1.289,.265),(-.372,1.285,.312)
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
                ease=1+elbow*(.085*cos(2*a+j*.68)+.093*cos(4*a-j*1.05))
                ring.append(vertex(p+ease*(axis*w*cos(a)+cross*d*sin(a))))
            for i in range(len(ring)):
                k=(i+1)%len(ring)
                face((prev[i],prev[k],ring[k],ring[i]),wool)
            prev=ring
        cuff_start=controls[-1]
        cuff_end=cuff_start.lerp(Vector(wrist),1.19)
        for p,r,mat in ((cuff_start.lerp(cuff_end,.34),.033,wool),
                        (cuff_start.lerp(cuff_end,.43),.029,rib),(cuff_end,.0265,rib)):
            ring=[vertex(p+r*(axis*cos(a)+cross*sin(a))) for a in uniform]
            for i in range(len(ring)):
                k=(i+1)%len(ring)
                face((prev[i],prev[k],ring[k],ring[i]),mat)
            prev=ring
        face(tuple(prev),rib)
        hand_poses.append((hanging,wrist,palm))

    # Press the ease out of the sleeve caps without rounding the neckline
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
    sewn=tools["mesh"]("Cardigan, bound placket and joined sleeves",[vertices[i] for i in used],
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

    for y in (1.164,1.218,1.271,1.325):
        x,h,z=pattern_point(0,y,.004)
        tools["oval"]("Ivory rim",x,h,z,.007,.007,.003,"Old brass",12)
        tools["oval"]("Horn button",x,h,z+.003,.0057,.0057,.003,"Horn button",10)
    return hand_poses
