"""Head study from the approved four-view turnaround.

Coordinates in the profiles are measured on the 2022 x 778 plate. The
front gives widths and landmarks, the profiles give depth, and the back
gives the taper from crown to nape. The mesh and UV seams are editable.
"""
from math import sin, cos, pi, tau, exp, sqrt
from pathlib import Path
import bpy


# Vertical pixel, half breadth, depth of face, depth behind ear, temple
# depth, projection of nose, bridge radius. Depth is relative to the ear.
SECTIONS = [
    (13, 18, 99, 62, 81, 0, 14), (19, 59, 136, 20, 71, 0, 14),
    (32,100,173,-28, 66,0,14), (48,139,204,-66,58,0,14),
    (72,168,236,-100,55,0,14), (102,191,255,-136,51,0,14),
    (135,206,270,-157,50,0,14), (164,212,277,-171,50,0,14),
    (190,210,273,-179,50,0,14), (211,205,260,-183,48,0,14),
    (235,198,251,-186,43,0,14), (252,190,242,-185,40,0,14),
    (267,178,233,-184,39,0,14), (278,164,230,-183,35,3,24),
    (285,156,227,-182,32,6,22), (292,149,225,-181,31,9,21),
    (302,145,224,-178,30,12,20), (315,144,224,-175,29,19,19),
    (327,142,225,-170,28,25,20), (340,141,226,-165,25,33,22),
    (351,138,227,-159,22,41,24), (358,136,228,-155,21,43,26),
    (365,134,228,-151,20,43,26), (371,132,228,-147,19,41,25),
    (377,130,228,-143,18,35,22), (383,129,229,-140,17,25,19),
    (389,128,230,-136,17,15,14), (397,127,232,-132,16,10,12),
    (405,126,236,-129,16,7,14), (413,124,241,-126,15,5,14),
    (420,122,244,-123,14,4,14), (428,120,243,-121,14,2,14),
    (434,118,240,-120,14,1,10), (441,116,241,-119,14,0,10),
    (449,114,240,-118,13,0,10), (458,112,235,-117,12,0,10),
    (465,110,232,-116,11,0,10), (474,109,233,-115,10,0,10),
    (483,108,235,-114,9,0,10), (492,107,236,-113,9,0,10),
    (501,106,234,-112,8,0,10), (510,105,230,-111,8,0,10),
    (516,104,223,-110,7,0,10), (520,104,212,-109,7,0,10),
    (522,104,195,-109,7,0,10), (523,104,166,-109,7,0,10),
    (525,104,147,-109,7,0,10), (531,103,137,-109,7,0,10),
    (543,103,133,-110,7,0,10), (558,104,129,-111,6,0,10),
    (574,105,122,-112,5,0,10), (591,108,116,-111,4,0,10),
    (605,109,122,-102,10,0,10), (620,112,141,-72,35,0,10),
    (651,113,180,-40,70,0,10), (689,106,215,-8,103,0,10),
    (701,101,224,-5,111,0,10)
]
SCALE = .000484
WIDTH = .000511


def local(x, y, z):
    return x*WIDTH, 1.468+(521-y)*SCALE, z*SCALE


def bump(x, y, x0, y0, width, height):
    return exp(-((abs(x)-x0)/width)**2-((y-y0)/height)**2)


def depth(x, section):
    y, w, front, _, temple, nose, bridge = section
    c = sqrt(max(0, 1-(x/w)**2))
    # The mandible wraps around the throat. Rings continue through the
    # underside of the chin to the shirt, leaving no separate neck cap.
    if y>=531:
        return temple+(front-temple)*c
    if y>=397:
        throat=min(front,135.)
        width=max(41.,103.-.87*(y-449))
        chin=c*(throat-temple+(front-throat)*exp(-(x/width)**2))
        if y>=493:
            return temple+chin
    # Flatten the face across the eyes. Round the forehead, cranium and chin.
    flat = min(1,max(0,(y-198)/68))*min(1,max(0,(494-y)/58))
    relief = (nose*exp(-(x/bridge)**2)
              + 20*bump(x,y,23,369,12,14) - 5*bump(x,y,17,378,7,4)
              - 8*bump(x,y,65,286,33,23) + 7*bump(x,y,64,287,20,8)
              + 6*bump(x,y,64,259,47,14) + 16*bump(x,y,88,327,41,32)
              + 3*bump(x,y,18,418,21,11) + 3*bump(x,y,9,399,6,12)
              + 4*bump(x,y,0,444,32,8) - 3*bump(x,y,0,434,37,4))
    result=(front-temple)*c**(1-.32*flat)+c*relief
    if y>=397:
        k=(y-397)/96
        result+=(chin-result)*k*k*(3-2*k)
    return temple+result


def section_at(y):
    for a,b in zip(SECTIONS,SECTIONS[1:]):
        if y<=b[0]:
            k=max(0,(y-a[0])/(b[0]-a[0]))
            return [v+(w-v)*k for v,w in zip(a,b)]
    return SECTIONS[-1]


def portrait_material(t):
    name="Investigator reference"
    image=bpy.data.images.get(name)
    if not image:
        image=bpy.data.images.load(str(Path(__file__).with_name("investigator-face.png")))
        image.name=name
        image.pack()
        image.filepath="//investigator-face.png"
    if tuple(image.size)!=(2022,778):
        raise ValueError("The four-view plate must be 2022 by 778")
    key="Rescuer | portrait"
    t["MATERIALS"][key]=("c7b78d",9)
    mat=t["material"](key)
    nodes=mat.node_tree.nodes
    tex=nodes.new("ShaderNodeTexImage")
    tex.image=image
    tex.location=(-350,300)
    uv=nodes.new("ShaderNodeUVMap")
    uv.uv_map="Investigator"
    uv.location=(-570,300)
    bsdf=next(n for n in nodes if n.type=="BSDF_PRINCIPLED")
    bsdf.inputs["Roughness"].default_value=.62
    mat.node_tree.links.new(uv.outputs["UV"],tex.inputs["Vector"])
    mat.node_tree.links.new(tex.outputs["Color"],bsdf.inputs["Base Color"])
    return key


def project(view,x,y,z):
    # Crown texture pulls in evenly on all four views.
    y+=max(0,1-y/125)**2*37
    if view=="front":
        # Keep the outer locks inside the dark silhouette at the crown.
        inset=min(1,max(0,(185-y)/95))*max(0,abs(x)-94)*.32
        return 261+x-(inset if x>0 else -inset), y
    if view=="back":
        return 1274-x*.92, min(514,y+3)
    if view=="left":
        return 819-z*.978, y
    return 1712+z*.978, y


def head(t, body, pad, cord, material):
    surface=portrait_material(t)
    def mapped(name,points,faces,views):
        ob=t["mesh"](name,[local(*p) for p in points],faces,surface)
        mesh=ob.data
        layer=mesh.uv_layers.new(name="Investigator")
        mesh.uv_layers.active=layer
        for f in mesh.polygons:
            view=views[f.index] if isinstance(views,list) else views
            for j in f.loop_indices:
                pt=points[mesh.loops[j].vertex_index]
                u,v=project(view,*pt) if isinstance(view,str) else view(*pt)
                layer.data[j].uv=(u/2022,1-v/778)
        return ob

    body("Shirt | inside collar", "warm", [
        (1362,0,54,38,48),(1377,0,54,46,53),(1387,0,50,51,52)],32)

    rings,faces,views=[],[],[]
    around=96
    for row in SECTIONS:
        y,w,front,back,temple,_,_=row
        ring=[]
        for i in range(around):
            # Extra samples around the eyes and lips, fewer at the nape.
            a=pi*i/64 if i<=64 else pi+pi*(i-64)/32
            x=w*cos(a)
            z=depth(x,row) if i<=64 else temple+(temple-back)*sin(a)
            if y<257:
                grain=sin(12*a-y*.021)+.67*sin(21*a+y*.033)
                x+=cos(a)*grain*2.1
                z+=sin(a)*grain*2.7
            ring.append((x,y,z))
        rings.append(ring)
    for r,(top,bottom) in enumerate(zip(rings,rings[1:])):
        for i in range(around):
            j=(i+1)%around
            a=r*around+i
            b=r*around+j
            faces.append((a,b,b+around,a+around))
            x,y,z=(sum(q)/4 for q in zip(top[i],top[j],bottom[i],bottom[j]))
            view="left" if x>0 else "right"
            if 10<=i<54:
                view="front"
            if 70<=i<90 and y<531:
                view="back"
            if y>=531:
                view=lambda x,y,z:(261+x*.55, min(640,y+9))
            views.append(view)
    vertices=[p for row in rings for p in row]
    for r,view in [(0,lambda x,y,z:(261+x,48+z*.08)),(len(rings)-1,lambda x,y,z:(261+x*.5,661))]:
        centre=len(vertices)
        vertices.append((0,12 if not r else 702,79 if not r else 111))
        for i in range(around):
            faces.append((r*around+i,r*around+(i+1)%around,centre))
            views.append(view)
    mapped("Portrait | continuous head",vertices,faces,views)

    # Separate pinnae with recessed concha, projecting rim and attached lobe.
    for s in (-1,1):
        points,faces=[],[]
        for rx,rz,ry in [(129,24,46),(149,35,55),(164,34,54),
                          (170,28,47),(167,24,41),(161,17,33),(157,4,8)]:
            for i in range(24):
                a=tau*i/24
                points.append((s*(rx-6*cos(a)-4*sin(a)),321+ry*sin(a),rz*cos(a)+12*sin(a)))
        for i in range(6):
            for k in range(24):
                a=i*24+k
                b=i*24+(k+1)%24
                faces.append((a,b,b+24,a+24))
        centre=len(points)
        points.append((s*157,321,0))
        for k in range(24):
            faces.append((144+k,144+(k+1)%24,centre))
        # Turn the helix towards the camera gradually at the two rims.
        side="left" if s>0 else "right"
        def ear_front(x,y,z):
            return 261+s*min(169,abs(x)+3), y+7
        def ear_back(x,y,z):
            return 1270-s*min(168,abs(x)+1), y+6
        views=[]
        for face in faces:
            z=sum(points[i][2] for i in face)/len(face)
            views.append((ear_front if z>0 else ear_back) if min(face)<48 else side)
        mapped("Portrait | ear",points,faces,views)

    # Relief strips follow individual locks on the plate. Rounded ridges catch
    # light when the head turns, tapering to tips above the brows and ears.
    def fringe(path,tip=False):
        points,faces=[],[]
        for j in range(13):
            k=j/12
            x,y,w,d=[(1-k)**3*a+3*(1-k)**2*k*b+3*(1-k)*k*k*c+k**3*e
                      for a,b,c,e in zip(*path)]
            section=section_at(y)
            for q in [-1,-.48,0,.52,1]:
                u=x+w*q*(.38 if tip else 1.)
                lift=d*(.64-.09*q*q if tip else 1.-q*q)
                points.append((u,y,depth(u,section)+lift-1.4))
            if j:
                for i in range((j-1)*5,(j-1)*5+4):
                    faces.append((i,i+1,i+6,i+5))
        if tip:
            # Free ends borrow uninterrupted dark strands above the brows.
            def strand(u,y,z):
                k=(y-path[0][1])/(path[3][1]-path[0][1])
                column=(360+16*k if path[0][0]>0 else 169-18*k)
                return column+(u-path[0][0])*.42,y*.73+10
            mapped("Hair | tapered tip",points,faces,strand)
        else:
            mapped("Hair | fringe",points,faces,"front")
    for path in [
        [(-34,48,8,1),(-122,89,32,19),(-158,199,30,12),(-148,279,1,4)],
        [(-40,52,8,1),(-80,93,34,15),(-127,158,19,16),(-109,248,1,4)],
        [(-33,72,5,1),(-73,105,29,16),(-91,159,14,12),(-88,234,1,5)],
        [(-39,86,4,1),(-60,129,15,10),(-60,184,16,15),(-61,223,1,4)],
        [(-38,49,9,1),(46,61,43,18),(-46,178,16,12),(-15,253,1,5)],
        [(-17,58,7,1),(87,66,40,20),(-16,197,25,18),(32,263,1,4)],
        [(-9,43,6,1),(81,35,43,22),(66,160,23,15),(97,228,1,5)],
        [(7,51,8,1),(120,34,41,19),(128,150,33,18),(131,256,1,5)],
        [(40,53,6,1),(149,66,26,18),(150,202,25,14),(146,265,2,5)]
    ]:
        fringe(path)
    for path in [
        [(-65,111,3,-6),(-82,166,15,23),(-94,226,9,34),(-112,269,.4,21)],
        [(-62,116,4,-5),(-74,171,9,21),(-75,222,6,33),(-91,253,.4,25)],
        [(6,105,3,-8),(13,166,13,26),(-23,236,7,31),(-11,272,.4,16)],
        [(9,118,3,-9),(18,184,7,21),(-9,235,4,25),(-3,278,.4,10)],
        [(12,117,5,-6),(21,178,18,27),(1,244,9,39),(25,276,.4,15)],
        [(23,115,7,-7),(54,171,16,35),(32,214,13,47),(49,252,.4,27)],
        [(47,121,3,-6),(72,155,20,28),(70,230,9,36),(96,267,.4,28)]
    ]:
        fringe(path,True)
