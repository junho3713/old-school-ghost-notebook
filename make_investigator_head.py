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
    (267,178,237,-184,39,0,14), (278,164,233,-183,35,3,24),
    (285,156,229,-182,32,6,22), (292,149,228,-181,31,9,21),
    (302,145,227,-178,30,12,20), (315,144,228,-175,29,17,19),
    (327,142,229,-170,28,23,19), (340,141,230,-165,25,29,20),
    (351,138,231,-159,22,39,21), (358,136,231,-155,21,45,22),
    (365,134,231,-151,20,46,23), (371,132,232,-147,19,42,22),
    (377,130,233,-143,18,34,20), (383,128,235,-140,17,22,16),
    (389,126,238,-136,17,10,12), (397,124,241,-132,16,5,10),
    (405,123,245,-127,16,4,10), (413,121,249,-122,15,3,10),
    (420,119,251,-116,14,3,10), (428,117,249,-110,14,2,10),
    (434,115,246,-105,14,1,10), (441,112,247,-97,16,0,10),
    (449,108,246,-84,19,0,10), (458,102,239,-72,24,0,10),
    (465,96,236,-61,34,0,10), (474,88,236,-45,55,0,10),
    (483,79,237,-17,86,0,10), (492,69,237,25,123,0,10),
    (501,58,235,83,159,0,10), (510,45,230,134,182,0,10),
    (517,30,223,169,193,0,10), (521,14,214,187,200,0,10)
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
    # Flatten the face across the eyes. Round the forehead, cranium and chin.
    flat = min(1,max(0,(y-198)/68))*min(1,max(0,(494-y)/58))
    relief = (nose*exp(-(x/bridge)**2)
              + 20*bump(x,y,23,369,12,14) - 5*bump(x,y,17,378,7,4)
              - 13*bump(x,y,65,286,33,23) + 5*bump(x,y,64,287,20,8)
              + 5*bump(x,y,64,259,47,14) + 12*bump(x,y,88,327,41,32)
              + 5*bump(x,y,18,418,21,11) + 4*bump(x,y,9,399,6,12)
              + 5*bump(x,y,0,444,32,8) - 3*bump(x,y,0,434,37,3))
    return temple+(front-temple)*c**(1-.25*flat)+c*relief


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
    if view=="front":
        # Keep the outer locks inside the dark silhouette at the crown.
        inset=min(1,max(0,(185-y)/95))*max(0,abs(x)-94)*.32
        return 261+x-(inset if x>0 else -inset), y
    if view=="back":
        return 1278-x*.94, min(454,y+3)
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

    # The neck extends into the jaw and the shirt. It turns gradually at the
    # collar, unlike the skull, which rotates as a rigid part.
    body("Neck | to shirt", "warm", [
        (1362,0,54,38,48),(1377,0,54,48,55),(1387,0,50,54,54),
        (1405,0,34,58,53),(1420,0,17,58,51),(1435,0,0,55,54),(1460,0,2,52,56),
        (1482,0,5,53,60),(1510,0,8,56,65),(1547,0,9,57,66)], 32)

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
            if 69<=i<91 and y<456:
                view="back"
            # UVs of the crown and jaw tuck inside their silhouettes.
            if y<=75:
                view=lambda x,y,z:(261+.90*x, y+24)
            elif y>=455 and i>=64:
                view="left" if x>0 else "right"
            views.append(view)
    vertices=[p for row in rings for p in row]
    for r,view in [(0,lambda x,y,z:(261+x,48+z*.08)),(len(rings)-1,"front")]:
        centre=len(vertices)
        vertices.append((0,12 if not r else 522,79 if not r else 200))
        for i in range(around):
            faces.append((r*around+i,r*around+(i+1)%around,centre))
            views.append(view)
    mapped("Portrait | continuous head",vertices,faces,views)

    # Separate pinnae with recessed concha, projecting rim and attached lobe.
    for s in (-1,1):
        points,faces=[],[]
        for rx,rz,ry in [(132,27,48),(153,38,56),(168,35,53),
                          (174,29,46),(170,24,40),(163,17,33),(158,4,8)]:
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
        # A profile alone stretches the helix into stripes in the front view.
        # Wrap the rim with the outer edge of the front and rear portraits.
        side="left" if s>0 else "right"
        def ear_front(x,y,z):
            return 261+s*min(176,abs(x)+6), y+8
        def ear_back(x,y,z):
            return 1270-s*min(177,abs(x)+4), y+7
        views=[]
        for face in faces:
            z=sum(points[i][2] for i in face)/len(face)
            views.append((ear_front if z>0 else ear_back) if min(face)<48 else side)
        mapped("Portrait | ear",points,faces,views)

    # Relief strips follow individual locks on the plate. Rounded ridges catch
    # light when the head turns, tapering to tips above the brows and ears.
    def fringe(path):
        points,faces=[],[]
        for j in range(13):
            k=j/12
            x,y,w,d=[(1-k)**3*a+3*(1-k)**2*k*b+3*(1-k)*k*k*c+k**3*e
                      for a,b,c,e in zip(*path)]
            section=section_at(y)
            for q in [-1,-.48,0,.52,1]:
                u=x+w*q
                points.append((u,y,depth(u,section)+d*(1-q*q)-1.4))
            if j:
                for i in range((j-1)*5,(j-1)*5+4):
                    faces.append((i,i+1,i+6,i+5))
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
