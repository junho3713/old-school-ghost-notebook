"""Head study from the approved four-view turnaround.

Coordinates in the profiles are measured on the 2022 x 778 plate. The
front gives widths and landmarks, the profiles give depth, and the back
gives the taper from crown to nape. The mesh and UV seams are editable.
"""
from math import sin, cos, pi, exp, sqrt
from pathlib import Path
import bpy
from make_investigator_ears import ears
from make_investigator_hair import hair


# Vertical pixel, half breadth, depth of face, depth behind ear, temple
# depth, projection of nose, bridge radius. Depth is relative to the ear.
SECTIONS = [
    (13, 18, 99, 62, 81, 0, 14), (19, 59, 136, 20, 71, 0, 14),
    (32,100,173,-28, 66,0,14), (48,139,204,-66,58,0,14),
    (72,156,223,-99,55,0,14), (102,179,247,-131,51,0,14),
    (135,193,256,-154,50,0,14), (164,198,258,-170,50,0,14),
    (190,197,255,-179,50,0,14), (211,193,250,-183,48,0,14),
    (235,185,242,-186,43,0,14), (252,175,236,-185,40,0,14),
    (267,164,232,-184,39,3,25), (275,157,230,-183,37,5,25),
    (279,154,228,-183,35,7,24), (282,152,227,-182,33,9,23),
    (286,150,226,-181,32,11,22), (290,148,225,-181,31,12,21),
    (294,147,224,-180,31,13,21), (298,146,224,-179,31,15,20),
    (303,145,224,-178,30,17,20), (315,144,224,-175,29,24,20),
    (327,143,225,-170,28,29,21), (340,142,226,-165,25,34,24),
    (347,140,227,-162,24,36,26), (353,138,228,-158,22,39,27),
    (358,137,228,-155,21,41,28), (362,136,228,-153,20,42,29),
    (366,135,228,-151,20,42,29), (370,134,228,-148,19,41,29),
    (374,133,228,-146,19,39,28), (378,132,228,-143,18,35,24),
    (382,131,229,-141,17,29,19), (386,130,230,-138,17,20,16),
    (390,129,231,-136,17,17,16), (397,127,232,-132,16,14,17),
    (405,125,234,-129,16,12,19), (410,124,236,-127,15,11,21),
    (414,123,237,-126,15,10,22), (418,122,238,-124,15,9,22),
    (422,120,239,-122,14,7,21), (426,119,239,-121,14,5,19),
    (431,118,239,-120,14,4,15), (435,117,239,-120,14,3,13),
    (440,116,239,-119,14,0,10), (445,115,239,-118,13,0,10),
    (450,114,237,-118,13,0,10), (458,112,234,-117,12,0,10),
    (465,110,232,-116,11,0,10), (474,109,234,-115,10,0,10),
    (483,108,236,-114,9,0,10), (492,107,237,-113,9,0,10),
    (501,106,235,-112,8,0,10), (508,105,231,-111,8,0,10),
    (513,104,225,-110,7,0,10), (516,104,216,-109,7,0,10),
    (518,104,203,-109,7,0,10), (519,104,182,-109,7,0,10),
    (521,104,159,-109,7,0,10), (524,104,145,-109,7,0,10),
    (531,103,137,-109,7,0,10),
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
    if y>=378:
        throat=min(front,135.)
        width=max(55.,107.-.78*(y-449))
        chin=c*(throat-temple+(front-throat)*exp(-(x/width)**2))
        if y>=493:
            return temple+chin
    # Flatten the face across the eyes. Round the forehead, cranium and chin.
    flat = min(1,max(0,(y-198)/68))*min(1,max(0,(494-y)/58))
    # Project a rounder alar wing and keep the crease below the lower lip.
    # Two low ridges follow the arcs of the upper and lower eyelids.
    eyelid = ((abs(x)-64)/31)**2
    relief = (nose*exp(-(x/bridge)**2)
              + 16*bump(x,y,25,370,11,14) - 7*bump(x,y,17,378,7,4)
              - 4*bump(x,y,36,368,6,12) + 2*bump(x,y,0,363,20,13)
              - 10*bump(x,y,65,286,37,23) + 9*bump(x,y,64,288,24,12)
              + 3*bump(x,y-8*eyelid,64,279,27,4) + 2*bump(x,y+7*eyelid,64,298,25,4)
              + 7*bump(x,y,64,259,47,14) + 14*bump(x,y,88,327,42,34)
              + 3*bump(x,y,9,399,6,12))
    result=(front-temple)*c**(1-.32*flat)+c*relief
    if y>=378:
        k=(y-378)/115
        result+=(chin-result)*k*k*(3-2*k)
        # Keep both lips proud of the muzzle as the cheek turns underneath.
        result+=c*(8*bump(x,y,11,414,25,12) + 8*bump(x,y,0,443,31,12)
                   - 4*bump(x,y,44,435,10,9) - 3*bump(x,y,0,458,28,8)
                   - 1.5*bump(x,y,0,432,33,5))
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
    nodes,links=mat.node_tree.nodes,mat.node_tree.links
    # Keep the individual UV islands editable for the exporter. In the
    # Blender viewport the skull also blends the three continuous projections
    # across the cheek and nape, just as the game's neutral pose does.
    def plate(name,y):
        tex=nodes.new("ShaderNodeTexImage")
        tex.image=image
        tex.label=name
        tex.location=(-1190,y)
        uv=nodes.new("ShaderNodeUVMap")
        uv.uv_map=name
        uv.location=(-1400,y)
        links.new(uv.outputs["UV"],tex.inputs["Vector"])
        return tex.outputs["Color"]

    weights=nodes.new("ShaderNodeAttribute")
    weights.attribute_name="Portrait weights"
    weights.location=(-1360,950)
    separate=nodes.new("ShaderNodeSeparateColor")
    separate.location=(-1080,950)
    links.new(weights.outputs["Color"],separate.inputs[0])
    def combine(label,a,b,index,x,y):
        node=nodes.new("ShaderNodeMix")
        node.data_type='RGBA'
        node.label=label
        node.location=(x,y)
        links.new(separate.outputs[index],node.inputs[0])
        links.new(a,node.inputs[6])
        links.new(b,node.inputs[7])
        return node.outputs[2]

    primary=plate("Investigator",-485)
    side=combine("Nape",plate("Portrait sides",365),plate("Portrait back",715),1,-840,465)
    face=combine("Cheeks",side,plate("Portrait front",0),0,-615,210)
    colour=combine("Head, ears and hair",primary,face,2,-390,140)
    bsdf=next(n for n in nodes if n.type=="BSDF_PRINCIPLED")
    bsdf.inputs["Roughness"].default_value=.72
    bsdf.inputs["Metallic"].default_value=0.
    bsdf.inputs["Specular IOR Level"].default_value=.22
    links.new(colour,bsdf.inputs["Base Color"])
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


def under_ear(x,y,z):
    # Route the editable skull UVs around the ear painted on the reference.
    # The separate pinna has its own continuous profile and rear charts.
    hair=max(0.,min(1.,(y-213)/40,(375-y-.3*z)/36))
    skin=max(0.,min(1.,(y+.33*z-300)/40,(409-y)/72))
    front=max(0.,min(1.,(z+60)/43))
    return project("left" if x>0 else "right",x,y+56*skin*front,
                   z-.81*max(0,z+53)*hair)


def preview_projections(mesh,points,views):
    """Neutral-pose charts for native Blender materials only, in plate pixels."""
    def fade(lo,hi,x):
        k=min(1.,max(0.,(x-lo)/(hi-lo)))
        return k*k*(3-2*k)

    for name in ("Portrait front","Portrait sides","Portrait back"):
        mesh.uv_layers.new(name=name,do_init=False)
    front,side,back=(mesh.uv_layers[n].data for n in
                     ("Portrait front","Portrait sides","Portrait back"))
    weights=mesh.color_attributes.new(name="Portrait weights",type='FLOAT_COLOR',domain='POINT')
    charts=[]
    for i,(x,y,z) in enumerate(points):
        neck=fade(500,586,y)
        split=129+19*(1-fade(184,258,y))+42*fade(439,510,y)
        f=fade(split-38,split+38,z)
        f+=(1-f)*neck
        b=(1-fade(-109,-48,z))*(1-fade(508,557,y))
        weights.data[i].color=(f,b,1.,1.)
        fx,ty=project("front",x,y,z)
        uv_front=((fx-.57*neck*x)/2022,1-(ty-.52*max(0,ty-576))/778)
        uv_back=((1274-x*.92)/2022,1-min(ty+3,509)/778)
        sx=.978*z+.9*fade(463,502,y)*max(0,-.978*z-58)
        sy=min(ty-.45*max(0,ty-474),536)
        charts.append((uv_front,sx,sy,uv_back))
    # Select the profile and the hidden ear patch per polygon. Interpolating
    # UVs across the displaced patch would draw a sliver of the printed ear.
    for poly in mesh.polygons:
        left=sum(points[j][0] for j in poly.vertices)>0
        patch=views[poly.index] is under_ear
        for j in poly.loop_indices:
            i=mesh.loops[j].vertex_index
            a,sx,sy,b=charts[i]
            u=819-sx if left else 1712+sx
            if patch:
                u,sy=under_ear(*points[i])
            front[j].uv=a
            side[j].uv=(u/2022,1-sy/778)
            back[j].uv=b
    mesh.uv_layers.active=mesh.uv_layers["Investigator"]
    mesh.uv_layers.active.active_render=True


def head(t, body, pad, cord, material):
    surface=portrait_material(t)
    def mapped(name,points,faces,views):
        ob=t["mesh"](name,[local(*p) for p in points],faces,surface)
        if name.startswith("Hair |"):
            ob["portrait_layer"]=2
        elif name=="Portrait | ear":
            ob["portrait_layer"]=1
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
            if y<267:
                grain=sin(12*a-y*.021)+.67*sin(21*a+y*.033)
                gain=min(1,(267-y)/55)
                x+=cos(a)*grain*2.1*gain
                z+=sin(a)*grain*2.7*gain
            # Follow the angle of the jaw up toward the ear. The throat
            # rejoins the unchanged shirt collar below the jaw.
            jaw=exp(-((y-515)/48)**2)*min(1,max(0,(z+8)/100))
            ring.append((x,y-30*jaw*min(1,(x/85)**2),z))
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
            if 210<y<417 and -57<z<25:
                view=under_ear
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
    skull=mapped("Portrait | continuous head",vertices,faces,views)
    preview_projections(skull.data,vertices,views)

    ears(mapped)
    hair(mapped,section_at,depth)
