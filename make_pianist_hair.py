"""Comb the accompanist's jaw-length bob from an offset scalp part to the nape."""
from math import cos, exp, pi, sin, sqrt
from mathutils import Vector


def groom(tools, head, profile, surface_z):
    material=tools["material"]
    tools["MATERIALS"].update({
        "Hair / undyed black":("191819",24),
        "Hair / shadowed roots":("131316",24),
        "Hair / outer lengths":("252427",24),
        "Hair / loose ends":("282428",24),
        "Hair / parting":("816760",24),
    })
    pieces=[]
    def finish(name,points,faces,uv,colors,tones):
        obj=tools["mesh"](name,[head(p) for p in points],faces,colors[0])
        pieces.append(obj)
        for color in colors[1:]:
            obj.data.materials.append(material(color))
        # U selects a bundle in the strand atlas. V follows the root to tip.
        # This lets the game illuminate a swept fringe along its actual fibres.
        flow=obj.data.uv_layers.new(name="Hair flow")
        for poly in obj.data.polygons:
            poly.use_smooth=True
            poly.material_index=tones.get(frozenset(poly.vertices),0)
            for i in poly.loop_indices:
                flow.data[i].uv=uv[obj.data.loops[i].vertex_index]
        return obj

    def smooth(x):
        x=min(1,max(0,x))
        return x*x*(3-2*x)

    def comb(side,u,t):
        """Interpolate a fan of scalp guides. Frontmost guides form the hairline."""
        # The part starts left of the forehead and stops at the rear whorl.
        # The first two millimetres have very little lift between the roots.
        rx=.004-.006*u+.0026*sin(6*pi*u)+.0011*sin(47*u)
        rz=.091-.172*u
        unit=Vector((rx/.093,0,(rz+.006)/.119))
        unit.y=sqrt(max(.008,1-unit.x**2-unit.z**2))
        near=side<0
        edge=.987 if near else .825
        angle=edge+(pi-edge)*u+.055*sin(2*pi*u)
        temple=exp(-(u/.23)**2)
        low_y=.013+(.023 if near else -.008)*temple
        target=Vector((side*sin(angle), (low_y-.014)/.130, cos(angle))).normalized()
        q=min(1,t/.54)
        n=unit.slerp(target,q)
        crest=sin(pi*q)**.85
        crown=.0047*crest*(1 if near else 1.22)
        x=n.x*(.109+crown)
        y=.014+n.y*(.167+crown)
        z=-.006+n.z*((.133 if n.z<0 else .12)+crown)
        if t>.54:
            drop=(t-.54)/.46
            # Cut short over the ear on the tucked side; the other front
            # section follows the far cheek all the way to the mandibular angle.
            end= -.137 + (-.029 if near else .044)*exp(-(u/(.22 if near else .27))**2)
            end+=.006*sin(5*pi*u+.4)+.003*cos(13*pi*u)+.004*sin(19*pi*u+.7)
            end+=.027*u**2
            y+=(end-y)*drop
            sag=smooth(drop)
            x-=.027*sag*(1-.32*u)
            x+=side*(.018*sin(pi*drop)-.011*sag)*sin(angle)
            z+=.013*sag*(.35+u)+.005*sin(pi*drop)
            if near:
                z+=.011*temple*sin(pi*drop*.8)
        # Keep the roots flush against the skull, while adding a little lift
        # above the parietal bone and the back of the head.
        if -.076<y<.128:
            width,front,back=profile(y)
            depth=front if z>=0 else back
            room=sqrt((x/(width+.003))**2+(z/(depth+.003))**2)
            if .01<room<1:
                x/=room;z/=room
            elif room>=1:
                # The front hairline grows out of the forehead. Taper the
                # volume into skin at this margin, especially above the brow.
                hug=(1-smooth(u/.14))*(1-smooth((t-.40)/.22))
                shrink=1-hug*(1-.988/room)
                x*=shrink;z*=shrink
        outward=Vector((sin(angle)*side,max(0,1-t/.64)*.93,cos(angle))).normalized()
        if t<.5:
            outward=n.normalized()
        if near:
            x-=.0048*exp(-((y-.005)/.024)**2-((z+.003)/.024)**2)
        # Wide groupings cradle fine shallow ridges of mixed widths. They
        # flatten at the part and strengthen very slightly near the cut ends.
        ridge=(.0014*sin(17*pi*u+.71*sin(5*u+4*t)+side)+
               .0008*sin(31*pi*u+1.3*sin(9*u-3*t)))
        ridge*=smooth(t/.15)*sin(pi*u)**.33
        return Vector((x,y,z))+outward*ridge,outward

    def guide(side,u,t):
        # Continue the root tangent smoothly into gravity at the temples.
        c,n=comb(side,u,t)
        width=.087*max(0,1-abs(t-.55)/.21)
        if width:
            left,_=comb(side,u,t-width)
            right,_=comb(side,u,t+width)
            c=.48*c+.26*(left+right)
        return c,n

    # One closed underlayer, parted into two banks and joined on the occiput.
    columns=40
    rows=(0.,.012,.038,.087,.15,.22,.30,.39,.47,.54,.60,.66,.73,.83,.92,1.)
    points=[];tex=[];faces=[];tones={}
    def point(p,u,v):
        i=len(points);points.append(p);tex.append((u,v));return i
    def face(ids,tone=0):
        ids=tuple(dict.fromkeys(ids))
        if len(ids)<3:return
        faces.append(ids)
        if tone:tones[frozenset(ids)]=tone
    top={};inside={}
    for side in (-1,1):
        for r,t in enumerate(rows):
            for i in range(columns+1):
                key=(side,r,i)
                if side==1 and (r==0 or i==columns):
                    top[key]=top[-1,r,i]
                    inside[key]=inside[-1,r,i]
                    continue
                u=i/columns
                # End the solid undercoat short of the jaw so individual
                # soft, broken ends can show the neck between strands.
                end=.838+.023*sin(13*pi*u)+.025*sin(7*pi*u+side)
                end-=.094*(1.-smooth(u/.22))
                travel=t-(1-end)*smooth((t-.44)/.56)
                pos,n=guide(side,u,travel)
                part=.0014*exp(-(t/.056)**2)*sin(pi*u)
                pos.y-=part
                top[key]=point(pos,u,t)
                # More depth beneath the lengths, much less at the forehead.
                # Squash the buried shell against the skull to form a lip
                # rather than a horizontal cap across the open end of the cut.
                inner=pos-n*(.0045+.003*smooth((t-.5)/.3)-.0050*smooth((t-.91)/.085))
                inside[key]=point(inner,u,t)
    for side in (-1,1):
        for r in range(len(rows)-1):
            for i in range(columns):
                quad=[(side,r,i),(side,r+1,i),(side,r+1,i+1),(side,r,i+1)]
                dye=4 if r==0 and i<columns*.65 else 1 if r<=1 else 0
                face([top[k] for k in quad],dye)
                face([inside[k] for k in reversed(quad)],1)
        for r in range(len(rows)-1):
            a,b=(side,r,0),(side,r+1,0)
            face([top[a],inside[a],inside[b],top[b]],1)
        for i in range(columns):
            a,b=(side,len(rows)-1,i),(side,len(rows)-1,i+1)
            face([top[a],inside[a],inside[b],top[b]],1)
    colors=("Hair / undyed black","Hair / shadowed roots","Hair / outer lengths",
            "Hair / loose ends","Hair / parting")
    # The base palette only needs root, body and scalp.
    root_tones={f:2 if v==4 else v for f,v in tones.items()}
    finish("Combed hair from part to blunt nape",points,faces,tex,
           (colors[0],colors[1],colors[4]),root_tones)

    def lock(name,path,normals,widths,band):
        # A cambered top with a closed underside. The shader cuts fibres
        # out of the same UV strip on both sides all the way down to the tip.
        p=[];faces=[];uv=[]
        size=6
        for j,(c,n,w) in enumerate(zip(path,normals,widths)):
            axis=(path[min(j+1,len(path)-1)]-path[max(0,j-1)]).normalized()
            across=axis.cross(n).normalized()
            out=across.cross(axis).normalized()
            depth=min(.0023,max(.00048,w*.14))
            for a,b in ((-1,0),(-.48,.78),(.18,1),(.72,.64),(1,0),(0,-.72)):
                p.append(c+w*a*across+depth*b*out)
                uv.append(((band+.5+.492*a)/8,j/(len(path)-1)))
            if j:
                for k in range(size):
                    i=(j-1)*size
                    a=i+k;b=i+(k+1)%size
                    faces.append((a,b,b+size,a+size))
        faces.append(tuple(reversed(range(size))))
        faces.append(tuple(range(len(p)-size,len(p))))
        finish(name,p,faces,uv,(colors[2 if band<4 else 3],),{})

    # Two staggered layers. The first breaks the silhouette at the jaw.
    # The second lifts off the main cut and separates into flying strands.
    for side in (-1,1):
        for layer,count in ((0,18),(1,10)):
            for k in range(count):
                path=[];normals=[];widths=[]
                phase=1.74*k+side*2.13+layer*.56
                u=(k+.39+.156*sin(phase))/count
                for j in range(19):
                    t=j/18
                    start=.015+.098*layer+.042*(1+cos(phase))
                    travel=start+(.984-start+.014*cos(phase))*t
                    s=u+.016*sin(7*t+phase)*sin(pi*t)
                    c,n=guide(side,s,travel)
                    f=smooth((t-.6)/.4)
                    crown=sin(pi*t)
                    separation=.007*layer+.002*sin(phase+4*t)
                    # Lift the bundle immediately above the tucked ear.
                    if not layer and side<0 and k==6:
                        separation+=.0027*sin(pi*t)
                    c+=n*(-.006+(.010+separation)*smooth(t/.22)+layer*.004*crown)
                    c+=Vector((.014*sin(phase+9*t)*f,-(.005+.02*sin(phase*1.9)+layer*.012)*f,
                               .014*sin(5*t+phase)*f))
                    w=(.016+.003*cos(phase)) if layer==0 else (.012+.004*sin(phase))
                    width=w*(.35+.67*sin(2.6*t))*(1.-.821*f)
                    path.append(c);normals.append(n);widths.append(width)
                lock("Layered damp lengths" if not layer else "Fine outer filaments",
                     path,normals,widths,layer*4+k%4)
    # Rooted at the part, thin locks follow the brow before falling free.
    # Controls are local to the tilted cranium. Z clears the eyelid and cheek.
    bangs=[
        (2,.011,[(-.007,.135,.049),(-.013,.118,.088),(-.025,.103,.103),(-.048,.085,.098),
                  (-.066,.06,.089),(-.072,.034,.075),(-.078,.006,.072)]),
        (6,.012,[(.002,.145,.042),(-.013,.121,.089),(-.026,.099,.109),(-.047,.079,.102),
                  (-.055,.062,.092),(-.055,.037,.08),(-.058,.021,.066)]),
        (5,.004,[(.002,.136,.047),(.007,.118,.084),(.016,.101,.106),(.018,.076,.111),
                  (.016,.053,.11),(.026,.029,.112),(.021,.004,.11)]),
        (2,.012,[(.009,.138,.051),(.019,.12,.084),(.037,.101,.106),(.05,.073,.101),
                  (.059,.05,.096),(.068,.028,.089),(.085,-.013,.065)]),
        (4,.0025,[(-.014,.136,.039),(-.01,.121,.076),(-.01,.104,.106),(-.016,.068,.116),
                  (-.01,.042,.113),(-.002,.018,.113),(-.008,-.005,.107)]),
        (5,.0032,[(.001,.138,.044),(.007,.114,.086),(.014,.086,.104),(.015,.049,.115),
                  (.011,.017,.117),(.010,-.026,.115),(.003,-.061,.11)]),
        (4,.007,[(.013,.141,.055),(.022,.108,.087),(.033,.075,.105),(.027,.025,.108),
                  (.030,-.009,.108),(.033,-.043,.104),(.036,-.081,.099),(.020,-.125,.07)]),
        (1,.012,[(.023,.137,.047),(.032,.103,.099),(.04,.063,.105),(.039,.024,.106),
                  (.046,-.016,.091),(.043,-.054,.08),(.038,-.102,.074),(.021,-.155,.046)]),
        (3,.018,[(.033,.117,.047),(.049,.085,.091),(.053,.054,.102),(.059,.015,.095),
                  (.066,-.036,.071),(.051,-.091,.065),(.02,-.132,.059)]),
        (6,.014,[(.038,.121,.046),(.061,.084,.084),(.076,.063,.081),(.072,.014,.086),
                  (.068,-.027,.083),(.068,-.060,.06),(.037,-.116,.047)]),
        (2,.013,[(-.024,.109,.051),(-.043,.084,.079),(-.058,.06,.081),(-.067,.022,.068),
                  (-.069,-.022,.061),(-.083,-.076,.061),(-.118,-.117,.042)]),
        (7,.011,[(-.03,.125,.053),(-.056,.09,.077),(-.065,.068,.087),(-.063,.034,.082),
                  (-.061,-.008,.073),(-.067,-.046,.064),(-.102,-.086,.054)]),
        (6,.009,[(-.056,.106,.048),(-.084,.072,.075),(-.095,.028,.069),(-.106,-.043,.074),
                  (-.1,-.091,.065),(-.142,-.16,.043),(-.167,-.171,.021)]),
        (5,.006,[(-.052,.114,.061),(-.082,.068,.085),(-.092,.027,.076),(-.083,-.005,.076),
                  (-.091,-.059,.07),(-.096,-.097,.059),(-.118,-.143,.024),(-.12,-.169,.028)]),
        (4,.005,[(-.054,.107,.025),(-.084,.082,.064),(-.121,.02,.033),(-.124,-.033,.038),
                  (-.136,-.09,.062),(-.146,-.127,.047),(-.141,-.149,.039)]),
        (5,.005,[(.058,.085,.06),(.098,.034,.044),(.118,.005,.048),(.133,-.046,.025),
                  (.123,-.072,.029),(.134,-.093,.011),(.157,-.097,.001)]),
        (4,.005,[(.029,.104,.068),(.048,.054,.104),(.06,.007,.106),(.057,-.038,.096),
                  (.042,-.073,.083),(.016,-.109,.092),(-.004,-.161,.091)]),
    ]
    for j,(band,width,controls) in enumerate(bangs):
        pts=list(map(Vector,controls));path=[]
        for i,(b,c) in enumerate(zip(pts,pts[1:])):
            a,d=pts[max(0,i-1)],pts[min(len(pts)-1,i+2)]
            for k in range(3):
                t=k/3
                path.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t))
        path.append(pts[-1])
        widths=[];normals=[]
        for i,c in enumerate(path):
            t=i/(len(path)-1)
            widths.append(width*(.28+.73*sin(pi*(t*.87+.1)))*(1-.59*t**3))
            normals.append(Vector((c.x*5,.15,1)).normalized())
        lock("Broken fringe",path,normals,widths,band)
    separate_layers(pieces)


def separate_layers(pieces):
    """Separate nearly parallel strips at sub-millimetre contacts."""
    import bmesh
    from mathutils.bvhtree import BVHTree
    vertices=[]; triangles=[]
    for piece in pieces:
        data=piece.data
        # Fix diagonal choices before measuring separation on curved strips.
        bm=bmesh.new()
        bm.from_mesh(data)
        bmesh.ops.triangulate(bm,faces=bm.faces[:])
        bm.to_mesh(data)
        bm.free()
        start=len(vertices)
        vertices.extend(data.vertices)
        data.calc_loop_triangles()
        triangles.extend(tuple(i+start for i in tri.vertices) for tri in data.loop_triangles)
    for iteration in range(12):
        coords=[v.co.copy() for v in vertices]
        tree=BVHTree.FromPolygons(coords,triangles,all_triangles=True,epsilon=.00027)
        normals={}
        def direction(i):
            if i not in normals:
                a,b,c=(coords[v] for v in triangles[i])
                normals[i]=(b-a).cross(c-a).normalized()
            return normals[i]
        offsets={}
        close=set(tree.overlap(tree))
        if iteration>0:
            # Planar contact may have no line of intersection. Sample a
            # strip's interior as well as the two triangles' bounding boxes.
            for i,tri in enumerate(triangles):
                a,b,c=(coords[v] for v in tri)
                center=(a+b+c)/3
                for p in (center,center.lerp(a,.56),center.lerp(b,.56),center.lerp(c,.56)):
                    for _,_,j,_ in tree.find_nearest_range(p,.0003):
                        if j>i and direction(i).dot(direction(j))**2>.995:
                            close.add((i,j))
        for i,j in sorted(close):
            if i>=j or not set(triangles[i]).isdisjoint(triangles[j]):continue
            n=direction(i)
            if abs(n.dot(direction(j)))<.997:continue
            a=coords[triangles[i][0]]
            # Move the more superficial strip, retaining its fibre UV.
            distances=[(coords[index]-a).dot(n) for index in triangles[j]]
            side=1 if sum(distances)>0 else -1
            if min(side*d for d in distances)>.00036:continue
            for index,d in zip(triangles[j],distances):
                if side*d<.00036 and index not in offsets:
                    offsets[index]=n*side*min(.00068,.00051-side*d)
        if not offsets:break
        for index,v in offsets.items():
            vertices[index].co+=v
    for piece in pieces:piece.data.update()
