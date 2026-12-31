"""Blender asset source. Run with blender -b -noaudio -P make-school-props.py.

To export hand-edited models open the .blend instead and pass -- --export-only.
All coordinates in the modeling helpers follow the game (X, height, forward).
"""
import base64
import json
import math
import struct
import sys
from tempfile import TemporaryDirectory
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

OUT = Path(__file__).resolve().parent
sys.path.insert(0,str(OUT))
from make_curved_props import KIT, forms, finish
from make_foyer import FOYER, foyer, YARD, yard_lamp
from make_rooms import ROOMS, rooms
from make_wing import WING, wing
from make_entrance import ENTRANCE, entrance
from make_wall_fan import wall_fan
from make_curtain import curtain
from make_hydrant import hydrant
from make_globe import globe
from make_evidence import EVIDENCE, evidence, TAG_PARTS, name_tag, REGISTER_TOOLS, register_tools
from make_seal_stamps import STAMPS, seal_stamps
from make_pane_hand import PANE, pane_hand
from make_chalk import CHALK, chalk
from make_trace_board import TRACE, trace_board
from make_vermilion import INK, vermilion
from make_mirror_fingers import MIRROR_FINGERS, mirror_fingers
from make_music_pull import PULL, music_pull
from make_linen import LINEN, linen
from make_ritual_tools import TOOLS, ritual_tools
from make_indoor_shoes import indoor_shoes
from make_lockup import lockup
from make_rescuer import rescuer
from make_cardiac import cardiac
from make_watch_lamp import watch_lamp
from make_dispensing import DISPENSING, dispensing
from make_stall_latch import LATCH, stall_latch
import make_keybed
import make_tape

ASSETS = ("grand", "mannequin", "heart", "shroud", "notebook", "washbasin", "toilet", "stallDoor", "tapHandle", "basinPlug", "pianist")
ASSETS += ("pendulum", "firstAid", "paConsole", "microscope", "plasterStudy") + KIT + FOYER + ROOMS + WING
ASSETS += ENTRANCE
CAMPUS = ("wallFan", "schoolCurtain", "fireCabinet", "deskGlobe")
SHOES = ("pupilShoes",)
LOCKUP = ("lockupDoor",)
RESCUER = ("rescuer",)
CARDIAC = ("cardiacInsert",)
WATCH = ("watchLamp",)
ASSETS += CAMPUS + EVIDENCE + TOOLS + SHOES + LOCKUP + RESCUER + CARDIAC + WATCH + DISPENSING
ASSETS += LATCH
ASSETS += make_tape.TRANSPORT
ASSETS += TAG_PARTS
ASSETS += STAMPS
ASSETS += PANE
ASSETS += CHALK
ASSETS += REGISTER_TOOLS
ASSETS += YARD
ASSETS += TRACE
ASSETS += INK
ASSETS += MIRROR_FINGERS
ASSETS += PULL
ASSETS += LINEN
MATERIALS = {
    "Ebonised pearwood": ("302d2c", 2), "Polished lid": ("423c37", 2),
    "Walnut edge": ("705443", 2), "Burr walnut": ("866148", 2),
    "Aged brass": ("ae8655", 3), "High brass": ("d1b480", 3),
    "Iron": ("414949", 3), "Felt": ("784642", 9), "Ivory": ("e6ddc5", 10),
    "Ebony": ("2d2c2a", 10), "Spruce": ("b18a59", 2), "Paper": ("d5c7a3", 7),
    "Medical enamel": ("a3b5aa", 4), "Bottle green": ("4c695f", 4),
    "Bakelite": ("424c48", 10), "Teaching plaster": ("c3b69c", 0),
    "Chalk highlights": ("d6cbb4", 0), "Painted muscle": ("aa766a", 4),
    "Muscle grooves": ("8b5e55", 4), "Bronchial blue": ("698889", 4),
    "Lung model": ("bd9387", 4), "Cutaway well": ("625c57", 4),
    "Liver model": ("966a52", 4), "Intestine model": ("b6a386", 4),
    "Heart red": ("ad6256", 4), "Sheet": ("c4cabc", 9),
    "Hem": ("a8b0a2", 9), "Cavity gasket": ("82735e", 4),
}
materials = {}
collection = root = None
TAU = math.tau


def campus(t):
    wall_fan(t)
    curtain(t)
    hydrant(t)
    globe(t)


def local(p):
    return (p[0], -p[2], p[1])


def asset(name, display_x):
    global collection, root
    collection = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(collection)
    root = bpy.data.objects.new(name + " | origin", None)
    collection.objects.link(root)
    root.empty_display_size = .09
    root.location.x = display_x


def material(name):
    if name not in materials:
        color, surface = MATERIALS[name]
        mat = bpy.data.materials.new(name)
        mat["game_hex"], mat["game_surface"] = color, surface
        rgb = [int(color[i:i+2], 16)/255 for i in (0, 2, 4)]
        rgba = tuple(((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in rgb) + (1,)
        mat.diffuse_color = rgba
        shader = next(node for node in mat.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
        shader.inputs["Base Color"].default_value = rgba
        shader.inputs["Metallic"].default_value = .65 if surface == 3 else .05
        shader.inputs["Roughness"].default_value = {2:.30,3:.30,22:.18}.get(surface,.67)
        if 22<=surface<=29:
            finish_figure_material(mat,shader,surface)
        materials[name] = mat
    return materials[name]


def finish_figure_material(mat,shader,surface):
    # Keep a native, editable equivalent of the game's glass, serge and casting finishes.
    roughness={22:(.12,.23),23:(.49,.66),24:(.25,.44),25:(.69,.89),
               26:(.78,.95),27:(.30,.54),28:(.35,.58),29:(.27,.52)}[surface]
    shader.inputs["Metallic"].default_value=1 if surface==29 else 0
    if surface==23:
        shader.inputs["Subsurface Weight"].default_value=.075
        shader.inputs["Subsurface Scale"].default_value=.004
    if surface==25:
        shader.inputs["Sheen Weight"].default_value=.22
    if surface in (22,27):
        shader.inputs["Coat Weight"].default_value=.32 if surface==22 else .14
        shader.inputs["Coat Roughness"].default_value=roughness[0]
    nodes,links=mat.node_tree.nodes,mat.node_tree.links
    coord=nodes.new("ShaderNodeTexCoord")
    coord.location=(-650,60)
    noise=nodes.new("ShaderNodeTexNoise")
    noise.location=(-440,60)
    noise.inputs["Scale"].default_value=65 if surface in (23,25,26) else 23
    noise.inputs["Detail"].default_value=2
    links.new(coord.outputs["Object"],noise.inputs["Vector"])
    remap=nodes.new("ShaderNodeMapRange")
    remap.location=(-205,65)
    remap.inputs["To Min"].default_value,remap.inputs["To Max"].default_value=roughness
    links.new(noise.outputs["Fac"],remap.inputs["Value"])
    links.new(remap.outputs["Result"],shader.inputs["Roughness"])
    if surface in (25,26):
        bump=nodes.new("ShaderNodeBump")
        bump.location=(-205,-175)
        bump.inputs["Strength"].default_value=.15
        bump.inputs["Distance"].default_value=.0006
        links.new(noise.outputs["Fac"],bump.inputs["Height"])
        links.new(bump.outputs["Normal"],shader.inputs["Normal"])


def mesh(name, vertices, faces, mat, bevel=0):
    data = bpy.data.meshes.new(name)
    data.from_pydata([local(v) for v in vertices], [], faces)
    data.update()
    bm = bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    caps=[face for face in bm.faces if len(face.verts)>4]
    if caps:
        bmesh.ops.triangulate(bm,faces=caps)
    bm.to_mesh(data)
    bm.free()
    # A non-overlapping face atlas in the editable source. The runtime uses
    # projected school-wall materials, so it does not need to ship these UVs.
    uv = data.uv_layers.new(name="Face atlas")
    cells = math.ceil(math.sqrt(len(data.polygons)))
    for poly in data.polygons:
        axis = max(range(3),key=lambda k:abs(poly.normal[k]))
        axes = [k for k in range(3) if k!=axis]
        coords = [(data.vertices[data.loops[i].vertex_index].co[axes[0]],data.vertices[data.loops[i].vertex_index].co[axes[1]]) for i in poly.loop_indices]
        u0, v0 = min(u for u,v in coords), min(v for u,v in coords)
        span = max(.000001,max(u for u,v in coords)-u0,max(v for u,v in coords)-v0)
        for i,(u,v) in zip(poly.loop_indices,coords):
            uv.data[i].uv=((poly.index%cells+.04+.92*(u-u0)/span)/cells,(poly.index//cells+.04+.92*(v-v0)/span)/cells)
    obj = bpy.data.objects.new(name, data)
    collection.objects.link(obj)
    obj.parent = root
    obj.data.materials.append(material(mat))
    if bevel:
        mod = obj.modifiers.new("Worn edge", "BEVEL")
        mod.width, mod.segments = bevel, 1
        mod.limit_method = 'ANGLE'
        mod.harden_normals = True
    return obj


def loft(name, rings, mat, bevel=0):
    sides = len(rings[0])
    faces = [tuple(range(sides))]
    for row in range(len(rings)-1):
        a, b = sides*row, sides*(row+1)
        for i in range(sides):
            j = (i+1) % sides
            faces.append((a+i, b+i, b+j, a+j))
    top = sides * (len(rings)-1)
    faces.append(tuple(top+i for i in reversed(range(sides))))
    return mesh(name, [p for row in rings for p in row], faces, mat, bevel)


def profiles(name, rows, mat, sides=12):
    return loft(name, [[(x+rx*math.cos(i*TAU/sides),y,z+rz*math.sin(i*TAU/sides))
                        for i in range(sides)] for x,y,z,rx,rz in rows], mat)


def oval(name,x,y,z,rx,ry,rz,mat,sides=12):
    return profiles(name,[(x,y+ry*h,z,rx*r,rz*r) for h,r in
                          [(-.985,.16),(-.7,.71),(-.28,.96),(.28,.96),(.7,.71),(.985,.16)]],mat,sides)


def box(name,x,y,z,w,h,d,mat,bevel=0):
    outline = [(x+s*w/2, z+t*d/2) for s,t in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    return loft(name,[[(a,y+dy,b) for a,b in outline] for dy in [-h/2,h/2]],mat,bevel)


def tube(name, points, radius, mat, sides=6):
    pts = [Vector(p) for p in points]
    radius = [radius]*len(pts) if isinstance(radius,(int,float)) else radius
    rings = []
    for i,p in enumerate(pts):
        direction = (pts[min(len(pts)-1,i+1)]-pts[max(0,i-1)]).normalized()
        axis = Vector((0,0,1)) if abs(direction.z)<.85 else Vector((0,1,0))
        u = direction.cross(axis).normalized()
        v = direction.cross(u)
        rings.append([tuple(p+radius[i]*(math.cos(TAU*k/sides)*u+math.sin(TAU*k/sides)*v)) for k in range(sides)])
    return loft(name,rings,mat)


def piano():
    asset("grand",-2)
    outline=[(-1.25,.638),(1.25,.638),(1.25,.24),(1.23,.10),(1.18,-.05),
             (1.10,-.16),(.96,-.24),(.75,-.32),(.58,-.40),(.43,-.52),
             (.29,-.70),(.15,-.88),(-.02,-1.02),(-.23,-1.07),(-.65,-1.08),
             (-.91,-1.06),(-1.08,-1.00),(-1.20,-.88),(-1.25,-.70)]
    def surface(name, points, y, thickness, mat, bevel=0):
        return loft(name,[[(x,y(x)-t,z) for x,z in points] for t in [thickness,0]],mat,bevel)
    surface("Soundboard / spruce",[(x*.985,z*.985) for x,z in outline],lambda x:1.025,.266,"Spruce")
    # The outer wall rises above the soundboard; its upper edge catches the torchlight.
    rim=outline[1:]+[outline[0]]
    loft("Bent rim / ebony", [[(x,.73,z),(x,1.11,z),(x*.974,1.11,z*.974),(x*.974,.73,z*.974)] for x,z in rim], "Ebonised pearwood")
    moulding=[(1.005,1.102),(1.005,1.117),(1.000,1.124),(.975,1.124),(.969,1.117),(.969,1.102)]
    # The trim stops just short of the keybed at both ends of the bent rim.
    trim=list(rim)
    for end,adjacent in [(0,1),(-1,-2)]:
        trim[end]=tuple(a*.975+b*.025 for a,b in zip(rim[end],rim[adjacent]))
    loft("Bent rim / upper piping",[[(x*s,y,z*s) for s,y in moulding] for x,z in trim],"Walnut edge")
    tube("Rim / lower binding",[(x*1.002,.766,z*1.002) for x,z in rim],.011,"Aged brass",7)
    lid=lambda x:1.24+(x/2.62+.48)*.68
    surface("Grand lid / raised",outline,lid,.050,"Polished lid",.012)
    tube("Lid perimeter / inlay",[(x*1.002,lid(x)-.017,z*1.002) for x,z in rim],.008,"Walnut edge",6)
    for z in [-.64,.12,.48]:
        box("Spine hinge",-1.225,1.148,z,.072,.065,.16,"Aged brass",.008)
    tube("Lid prop",[(.67,1.047,.15),(.85,lid(.85)-.05,-.02)],.027,"Walnut edge",8)
    for z in [-.02,.15]:
        box("Prop shoe",.85 if z<0 else .67,lid(.85)-.055 if z<0 else 1.048,z,.125,.026,.085,"High brass",.008)
    for x,z in [(-1.07,.60),(1.07,.60),(-.49,-.86)]:
        profiles("Tapered leg with carved collars",[(x,h,z,r,r*.87) for h,r in
            [(.115,.047),(.16,.061),(.21,.069),(.25,.053),(.50,.078),(.64,.091),(.68,.115),(.73,.104),(.78,.11)]],"Ebonised pearwood",10)
        for h,r in [(.14,.057),(.68,.114)]:
            profiles("Leg ferrule",[(x,h,z,r,r*.88),(x,h+.019,z,r,r*.88)],"Aged brass",10)
        oval("Brass caster",x,.06,z,.073,.061,.049,"Aged brass",10)
    box("Keybed",0,.817,.805,2.59,.145,.585,"Ebonised pearwood",.018)
    box("Keyslip moulding",0,.863,1.086,2.56,.049,.045,"Walnut edge",.007)
    for s in [-1,1]:
        box("Cheek block",s*1.216,.944,.820,.16,.18,.501,"Polished lid",.023)
    make_keybed.finish_keys(make_keybed.keys(loft))
    box("Red key felt",0,.941,.626,2.30,.035,.031,"Felt")
    box("Fallboard lip",0,1.014,.590,2.42,.155,.102,"Polished lid",.015)
    # Cast harp, bridges and overstrung bass strings are visible under the lifted lid.
    box("Treble string terminations",0,1.044,.457,2.29,.032,.051,"Aged brass",.007)
    for i in range(41):
        x=-1.08+i*.052
        end_z=-.93+.69*((i/40)**1.6)
        tube("Bass winding" if i<12 else "Steel string",[(x,1.053,.46),(x*.87-.08,1.056,end_z)],
             .006 if i<12 else .0037,"Aged brass" if i<12 else "High brass",4)
    for x,end_z in [(-1.06,-.89),(-.22,-.84),(.61,-.38)]:
        tube("Cast plate brace",[(x,1.074,.46),(x-.03,1.102,.03),(x-.13,1.09,end_z)], [.044,.033,.035],"Aged brass",7)
    tube("Bass bridge",[(-1.12,1.061,-.82),(-.66,1.074,-.84),(-.20,1.069,-.67),(.51,1.058,-.32)],.029,"Burr walnut",7)
    for s in [-1,1]:
        tube("Pedal lyre upright",[(s*.17,.74,.515),(s*.13,.29,.55),(s*.12,.17,.60)],.025,"Walnut edge",8)
        tube("Pedal lyre brace",[(s*.35,.73,.04),(s*.12,.19,.60)],.014,"Iron",6)
    box("Lyre foot",0,.16,.60,.39,.09,.115,"Ebonised pearwood",.012)
    for i in [-1,0,1]:
        oval("Pedal spoon",i*.092,.116,.713,.033,.029,.10,"High brass",10)
        tube("Pedal rod",[(i*.092,.18,.595),(i*.092,.72,.545)],.008,"High brass",6)
    for x in [-.44,.44]:
        tube("Desk brace",[(x,1.053,.26),(x,1.415,.402)],.018,"Aged brass",6)
    box("Music desk rail",0,1.067,.57,1.15,.057,.17,"Walnut edge",.008)
    for s in [-1,1]:
        board=[(s*.012,1.083,.595),(s*.528,1.068,.566),(s*.528,1.451,.413),(s*.012,1.472,.445)]
        loft("Open score leaf", [board,[(x,y,z-.012) for x,y,z in board]], "Paper")


def fit_cast(anchor, head, eye, iris, pupil):
    """The three glass components move as one inside the rigid head."""
    for obj in head:
        obj["cast_joint"] = 2 if obj in (eye, iris, pupil) else 1
    # Both pivots are in model-local game coordinates (X, height, forward).
    # The glass centre follows the permanent cant baked into the casting.
    verts = eye.data.vertices
    x, depth, y = sum((v.co for v in verts), Vector()) / len(verts)
    anchor["cast_neck_pivot"] = (.004, 1.546, .004)
    anchor["cast_eye_pivot"] = (x, y, -depth)


def mannequin():
    asset("mannequin",.25)
    box("Museum plinth / enamel",0,.065,0,.64,.13,.53,"Bottle green",.025)
    box("Plinth top rim",0,.135,0,.598,.036,.494,"Medical enamel",.012)
    box("Inventory plate",0,.077,.267,.22,.052,.008,"Aged brass",.003)
    for x in [-.086,.086]:
        oval("Rivet",x,.077,.273,.009,.009,.005,"Iron",8)
    # This is a classroom torso on a turned pedestal, with a solid cast back.
    profiles("Tabletop support",[(0,h,-.01,r,r) for h,r in
             [(.151,.17),(.18,.17),(.207,.115),(.22,.068),(.59,.043),(.642,.095)]],"Bakelite",12)
    from make_anatomy import torso, brain_insert, face_castings, smooth
    torso(globals())
    MATERIALS.update({"Calcined porcelain":("a7afa8",27), "Waxed calvarium":("b2a995",26),
                      "Exposed grey plaster":("918c7c",26), "Faded shell edge":("858575",26),
                      "Raw chalk chip":("c8c4b1",26), "Section line":("645f52",28),
                      "Orbital recess":("383a36",28), "Unpainted dental cast":("bdb59f",27),
                      "Eye enamel":("b7c6be",22), "Smoked glass":("4a6160",22),
                      "Aged lip pigment":("8e7b73",27)})
    head_start=set(collection.objects)
    # Keep the saw cut, bone, undercut lips and orbital rim in the continuous
    # molding. Surface wear is assigned to these same faces inside the mesh.
    rows=[(1.508,.052,.057,.022),(1.537,.055,.062,.025),(1.552,.058,.069,.036),
          (1.562,.063,.077,.040),(1.574,.072,.085,.040),(1.584,.079,.091,.037),
          (1.595,.086,.093,.035),(1.603,.089,.094,.033),(1.611,.093,.097,.031),
          (1.617,.095,.098,.028),(1.621,.096,.099,.026),(1.626,.097,.100,.025),
          (1.631,.098,.100,.024),(1.636,.099,.101,.024),(1.643,.100,.103,.023),
          (1.650,.102,.106,.021),(1.656,.104,.108,.020),(1.662,.106,.110,.018),
          (1.669,.109,.111,.017),(1.678,.112,.113,.013),(1.686,.114,.114,.012),
          (1.696,.116,.115,.010),(1.703,.118,.116,.009),(1.709,.119,.117,.008),
          (1.716,.120,.117,.008),(1.726,.121,.117,.007),(1.735,.123,.118,.005),
          (1.746,.124,.119,.003),(1.758,.124,.120,.001),(1.769,.124,.119,0),
          (1.779,.124,.117,-.002),(1.782,.122,.114,-.004),(1.786,.121,.113,-.004),
          (1.789,.125,.116,-.002),(1.795,.125,.117,-.003),(1.808,.124,.116,-.005),
          (1.825,.121,.113,-.007),(1.846,.112,.107,-.011),(1.868,.096,.093,-.012),
          (1.883,.072,.073,-.013),(1.893,.042,.046,-.012)]
    angles=[math.pi*i/36 for i in range(36)]+[math.pi+math.pi*i/16 for i in range(16)]
    sides=len(angles)
    def hill(x,y,cx,cy,w,h):
        return math.exp(-((x-cx)/w)**2-((y-cy)/h)**2)
    def limit(value):
        return max(0,min(1,value))
    def socket(x,y):
        # The bare bony orbit is rounder and substantially deeper than the
        # slot left between the two eyelids on the glazed half.
        skeleton=x>0
        eye_y=1.716+(.005 if skeleton else -.004)
        u=(abs(x)-.052)/(.045 if skeleton else .040)
        v=(y-eye_y-.004*u)/(.029 if skeleton else .019)
        return math.hypot(u,v)
    def mouth(x):
        u=(x-.002)/.047
        arch=max(.055,1-min(1,u*u))
        return 1.626-.095*x-.003*u*u,(.003+.009*limit((x+.018)/.051))*arch
    def shell_point(row,a):
        h,rx,rz,cz=row
        x=rx*math.cos(a)
        front=math.sin(a)
        y=h
        z=cz+rz*front
        # The original mold opens at a downward-sloping rear cut. The exposed
        # corner above the empty temple has broken in a short scallop.
        if h>=1.758:
            chip=math.exp(-((math.atan2(math.sin(a-.69),math.cos(a-.69)))/.14)**2)
            influence=limit((h-1.758)/.021)*limit((1.846-h)/.051)
            y+=influence*(.014*math.sin(a-.33)+.004*math.cos(2*a)-.010*chip)
            if 1.779<=h<=1.795:
                x-=.006*chip
                z-=.008*chip
            # Only the intact hemisphere retains its calvarium. The lip and
            # outer table surround the seated wax teaching insert on the right.
            if math.cos(a)>0:
                cut=limit((h-1.779)/.016)
                cut=cut*cut*(3-2*cut)
                x=(1-cut)*x-cut*.0025*math.cos(a)
        if front>.01:
            intact=x<0
            if 1.703<=h<=1.735:
                u=(abs(x)-.052)/(.045 if not intact else .040)
                arc=math.sqrt(max(.07,1-u*u))
                span=(.029 if not intact else .019)*arc
                middle=1.716+(.005 if not intact else -.004)+.004*max(-1,min(1,u))
                offset={1.703:-1.0,1.709:-.62,1.716:0,1.726:.70,1.735:1.0}[h]
                y=middle+offset*span if abs(u)<=1.18 else h
            centre,gap=mouth(x)
            if abs(x)<.051 and 1.617<=h<=1.636:
                offset={1.617:-1.2,1.621:-.82,1.626:0,1.631:.8,1.636:1.25}[h]
                y=centre+offset*gap
            # Cleanly separated supraorbital, malar and masseter planes. The
            # shell on its anatomical half is cut back into the cheek and jaw.
            r=socket(x,y)
            # Clear the separate recessed insert even under a frontal inspection light.
            relief=-(.041 if intact else .087)*math.exp(-r**4/.81)
            relief+=(.008 if intact else .014)*math.exp(-((r-1.06)/.23)**2)
            relief+=.015*hill(abs(x),y,.048,1.747,.048,.018)
            relief+=.016*hill(abs(x),y,.072,1.678,.032,.019)
            relief-=.015*hill(abs(x),y,.080,1.644,.027,.033)
            if not intact:
                relief-=.015*hill(x,y,.078,1.649,.035,.024)
            relief+=.029*hill(x,y,-.003,1.698,.014,.053)
            relief+=.035*hill(x,y,-.005,1.666,.020,.014)
            relief+=.013*hill(abs(x+.003),y,.017,1.660,.010,.008)
            relief-=.012*hill(abs(x+.003),y,.014,1.655,.006,.004)
            relief-=.005*hill(x,y,-.002,1.645,.006,.012)
            relief+=.005*hill(abs(x),y,.012,1.635,.012,.006)
            if abs(x-.002)<.050:
                width=limit((.050-abs(x-.002))/.012)
                relief-=.036*width*math.exp(-((y-centre)/(gap+.0007))**4/.68)
            relief+=.011*hill(x,y,-.015,1.617,.027,.006)
            relief+=.014*hill(x,y,.008,1.585,.044,.014)
            z+=relief*front
            # The medial edge of the removable face plate is an actual
            # continuous mesh meridian that diverts around the nose and mouth.
            # Both cast materials meet exactly on that curved edge.
            meridian=.013*hill(0,y,0,1.661,1,.019)+.025*hill(0,y,0,1.627,1,.017)
            weight=math.exp(-(x/.033)**2)*front**3
            z-=.0038*math.exp(-(x/.0055)**2)*front
            x+=meridian*weight
            # The loose lower jaw has shifted toward the mounted side.
            x+=.010*limit((1.632-y)/.044)*front
            y-=.009*limit((x+.01)/.088)*limit((1.635-y)/.043)*front
        return x,y,z
    rings=[[shell_point(row,a) for a in angles] for row in rows]
    head=smooth(loft("Slipped skull cap and hinged face",rings,"Calcined porcelain"))
    palette=["Calcined porcelain","Waxed calvarium","Exposed grey plaster","Faded shell edge",
             "Raw chalk chip","Section line","Orbital recess","Aged lip pigment"]
    for name in palette[1:]:
        head.data.materials.append(material(name))
    for face in head.data.polygons:
        x,depth,y=face.center
        ring=min(face.vertices)//sides
        h=rows[ring][0]
        tone=0
        if h>=1.789:
            tone=1
        elif h>=1.779:
            tone=5 if h<=1.782 else 2
        elif -depth>.035:
            # The removable left facial mask follows the nasal ala, mouth
            # corner, and mandible. Its other half is a grey sectioned casting.
            side=sum(math.cos(angles[i%sides]) for i in face.vertices)
            if side>0:
                tone=2
            r=socket(x,y)
            if r<.67:
                tone=5 if x<0 else 6
            centre,gap=mouth(x)
            if abs(x-.002)<.047 and abs(y-centre)<.88*gap:
                tone=6
            elif -.045<x<.016 and abs(y-centre)<.004+gap:
                tone=7
            if -.026<x<.021 and .60<hill(abs(x+.003),y,.014,1.656,.007,.004):
                tone=5
        face.material_index=tone
    used={p.material_index for p in head.data.polygons}
    for i in reversed(range(len(head.data.materials))):
        if i not in used:
            head.data.materials.pop(index=i)
    brain_insert(globals())
    face_castings(globals())
    # All fittings enter the cast, including the back of the recessed eye.
    eye=oval("Clouded prosthetic eye",-.052,1.711,.083,.026,.014,.022,"Eye enamel",16)
    iris=oval("Off-centre iris",-.058,1.713,.102,.009,.009,.004,"Smoked glass",12)
    pupil=oval("Prosthetic pupil",-.059,1.713,.105,.004,.005,.002,"Orbital recess",10)
    # A short teaching section displays three modeled upper teeth. The mouth
    # closes to a hairline at the intact corner and has no continuous toothbar.
    for n,(x,y,z,w) in enumerate([(.010,1.626,.113,.007),(.023,1.625,.112,.0065),(.035,1.622,.109,.0045)]):
        profiles("Dental cast / incisor" if n<2 else "Dental cast / canine",
                 [(x,y-.005,z+.001,w*.64,.003),(x,y,z,w,.006),(x,y+.009,z-.006,w,.008),
                  (x,y+.014,z-.012,w*.55,.003)],"Unpainted dental cast",8)
    # A threaded plug at the mandibular hinge and its smaller brass retainer
    # explain how this specimen is assembled when seen in profile.
    tube("cast jaw hinge",[(.101,1.644,.027),(.109,1.644,.029)],.010,"Section line",12)
    tube("cast jaw hinge screw",[(.108,1.644,.029),(.111,1.644,.030)],.005,"Aged brass",10)
    # Cant the complete head about the upper neck while keeping the shoulder
    # casting and cardiac socket aligned with the game's fitting animation.
    angle=math.radians(9)
    c,s=math.cos(angle),math.sin(angle)
    for obj in set(collection.objects)-head_start:
        if obj!=head:
            smooth(obj)
        for vertex in obj.data.vertices:
            x,depth,y=vertex.co
            h=(y-1.690)*.94
            x*=.94
            vertex.co=(x*c-h*s,depth-.009*limit((y-1.536)/.19),1.682+x*s+h*c)
        obj.data.update()
    fit_cast(root, set(collection.objects)-head_start, eye, iris, pupil)



def heart():
    asset("heart",.86)
    profiles("Removable heart",[(.011,0,0,.015,.012),(.010,.034,0,.037,.027),
             (-.006,.084,-.004,.059,.043),(-.009,.125,-.004,.066,.046),
             (-.014,.151,-.001,.05,.035)],"Heart red",12)
    oval("Right atrium",-.04,.145,.004,.030,.035,.029,"Painted muscle",10)
    tube("Aortic arch",[(.006,.129,-.007),(.014,.171,-.008),(.004,.186,.006),(-.020,.179,.014),
         (-.027,.162,.015)],[.019,.019,.016,.013,.012],"Heart red",8)
    tube("Pulmonary vein",[(-.026,.138,.017),(-.006,.153,.038),(.027,.173,.025)],
         [.014,.015,.013],"Bronchial blue",8)
    tube("Coronary branch",[(-.035,.133,.03),(-.010,.109,.047),(.002,.074,.037),(.017,.046,.027)],
         [.005,.0045,.003,.0015],"High brass",6)


def shroud():
    asset("shroud",1.65)
    box("Draped plinth",0,.065,0,.64,.13,.53,"Bottle green",.025)
    profiles("Stand in shadow",[(0,.107,0,.16,.16),(0,.16,0,.16,.16),(0,.205,0,.065,.07),(0,.56,0,.045,.05)],"Bakelite",12)
    rings=[]
    for row,(y,rx,rz) in enumerate([(.39,.314,.235),(.412,.318,.234),(.69,.308,.218),(1.1,.299,.207),
                (1.385,.31,.19),(1.47,.265,.165),(1.52,.166,.144),(1.65,.138,.14),
                (1.80,.135,.141),(1.89,.089,.093),(1.908,.041,.044)]):
        ring=[]
        for i in range(28):
            a=TAU*i/28; fold=(.055 if y<1.5 else .013)*math.cos(7*a+.22*row)
            scallop=(.045*math.sin(5*a)+.023*math.cos(7*a)) if row<2 else 0
            ring.append(((rx+fold)*math.cos(a),y+scallop,(rz+fold*.7)*math.sin(a)))
        rings.append(ring)
    cloth=loft("Linen with gravity folds",rings,"Sheet")
    cloth.data.materials.append(material("Hem"))
    for polygon in list(cloth.data.polygons)[1:29]:
        polygon.material_index=1


def surface_buffers(collection, inverse_anchor, deps, palette_index, portrait_parts=None):
    """Export split corner normals, not just positions. Preserve sharp edges."""
    figure = collection.name if collection.name in ("pianist", "mannequin") else None
    positions, normals, faces = [], [], []
    face_uv, hair_uv = [], []
    known = {}
    indices, joints = bytearray(), bytearray()
    for obj in sorted((o for o in collection.objects if o.type=='MESH'),key=lambda o:o.name):
        evaluated = obj.evaluated_get(deps)
        first = len(positions)
        layer = obj.get("portrait_layer", 0) if portrait_parts is not None else 0
        if figure:
            joint = obj.get("cast_joint" if figure=="mannequin" else "pianist_joint", 0)
        data = evaluated.to_mesh()
        try:
            data.calc_loop_triangles()
            transform = inverse_anchor @ evaluated.matrix_world
            normal_transform = transform.to_3x3().inverted().transposed()
            points = []
            for v in data.vertices:
                x,y,z = transform @ v.co
                points.append((round(x*10000),round(z*10000),round(-y*10000)))
            corners = []
            hair = data.uv_layers.get("Hair flow") if figure else None
            uvs = (hair or data.uv_layers.get("Complexion")) if figure else None
            if collection.name == "rescuer":
                uvs = data.uv_layers.get("Investigator")
            for loop,cn in zip(data.loops,data.corner_normals):
                x,y,z = (normal_transform @ cn.vector).normalized()
                normal = (round(x*127),round(z*127),round(-y*127))
                point = points[loop.vertex_index]
                texel = tuple(round(max(0,min(1,v))*65535) for v in uvs.data[loop.index].uv) if uvs else None
                key = (point,normal,texel,layer)
                if key not in known:
                    if texel:
                        if hair:
                            card=int(not obj.name.startswith("Combed hair from part"))
                            hair_uv.append(struct.pack('<HHHB',len(positions),*texel,card))
                        else:
                            face_uv.append(struct.pack('<HHH',len(positions),*texel))
                    known[key] = len(positions)
                    positions.append(point)
                    normals.append(normal)
                corners.append(known[key])
            # Separate face, ears and locks by their actual UV charts. Their
            # positions overlap and can't reliably identify the surface.
            if layer and len(positions)>first:
                if not uvs:
                    raise ValueError(f"Missing Investigator UV for {obj.name}")
                if portrait_parts and portrait_parts[-1][1:]==[first,layer]:
                    portrait_parts[-1][1]=len(positions)
                else:
                    portrait_parts.append([first,len(positions),layer])
            for tri in data.loop_triangles:
                a,b,c = (corners[i] for i in tri.loops)
                if len({positions[a],positions[b],positions[c]})<3:
                    continue
                faces.append((a,b,c))
                mat = data.materials[tri.material_index]
                indices.extend(struct.pack('<HHHB',a,b,c,palette_index(mat,figure)))
                if figure:
                    joints.append(joint)
        finally:
            evaluated.to_mesh_clear()
    points = [Vector(p)*.0001 for p in positions]
    surface = BVHTree.FromPolygons(points, faces, all_triangles=True)
    samples = []
    count = 32 if figure else 16
    reach = .092 if figure else .053
    for i in range(count):
        radius = math.sqrt((i+.5)/count)
        angle = i*2.3999632297
        samples.append((radius*math.cos(angle),radius*math.sin(angle),math.sqrt(1-radius*radius)))
    attributes = bytearray()
    for point, packed_normal in zip(points,normals):
        n = Vector(packed_normal).normalized()
        tangent = n.orthogonal().normalized()
        axis = n.cross(tangent)
        origin = point+n*.0011
        occlusion = 0.
        for x,y,z in samples:
            distance = surface.ray_cast(origin,x*tangent+y*axis+z*n,reach)[3]
            if distance is not None:
                occlusion += (1-distance/reach)**1.4
        visibility = 1-.82*occlusion/len(samples)
        attributes.extend(struct.pack('<bbbB',*packed_normal,round(255*visibility)))
    vertices = b''.join(struct.pack('<hhh',*v) for v in positions)
    blocks = [vertices,indices]
    if joints:
        blocks.append(joints)
    return blocks, attributes, b''.join(face_uv), b''.join(hair_uv)


def investigator_jpeg():
    """Encode the reference at native resolution without changing the source scene."""
    image = bpy.data.images["Investigator reference"]
    scene = bpy.data.scenes.new("Investigator JPEG export")
    try:
        scene.display_settings.display_device = 'sRGB'
        scene.view_settings.view_transform = 'Standard'
        scene.view_settings.look = 'None'
        scene.render.dither_intensity = 0
        settings = scene.render.image_settings
        settings.file_format = 'JPEG'
        settings.color_mode = 'RGB'
        with TemporaryDirectory() as folder:
            path = Path(folder) / 'investigator.jpg'
            for quality in (89, 85):
                settings.quality = quality
                image.save_render(filepath=str(path), scene=scene)
                data = path.read_bytes()
                if len(data) <= 360000:
                    break
            print("Investigator JPEG", tuple(image.size), len(data), "bytes at quality", quality)
            return base64.b64encode(data).decode()
    finally:
        bpy.data.scenes.remove(scene)


def export():
    palette=[]; packed={}
    figure_attributes={}
    prop_attributes={}
    eye_centres=[]
    complexion=set()
    material_indices={}
    investigator={}

    def palette_index(mat,figure=None):
        key=(mat,figure)
        if key not in material_indices:
            color=mat.get("game_hex")
            if color is None:
                rgb=[12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055 for v in mat.diffuse_color[:3]]
                color=''.join('%02x'%round(max(0,min(1,v))*255) for v in rgb)
            surface=mat.get("game_surface",10)
            if figure and surface<22:
                # Shared Blender materials still render as wood/metal/plaster on school furniture.
                surface={0:23 if figure=="pianist" else 26,3:29,4:27,9:25,7:25}.get(surface,28)
            entry=["#"+color,surface]
            if entry not in palette:
                if len(palette)>=256:
                    raise ValueError(f"Material {mat.name} exceeds the 8-bit palette. Reuse a color/surface pair.")
                palette.append(entry)
            material_indices[key]=palette.index(entry)
            if figure=="pianist" and (mat.name in ("Ash skin","Accompanist complexion","Chapped lips") or mat.name.startswith("Orbital complexion ")):
                complexion.add(material_indices[key])
        return material_indices[key]

    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    for name in ASSETS:
        coll=bpy.data.collections[name]
        anchor=next(o for o in coll.objects if o.type=='EMPTY')
        inv=anchor.matrix_world.inverted()
        parts=[] if name=="rescuer" else None
        blocks,attributes,uv,flow=surface_buffers(coll,inv,deps,palette_index,parts)
        if name=="pianist":
            if not uv:raise ValueError("Missing Complexion UV map")
            face_map=base64.b64encode(uv).decode()
            hair_map=base64.b64encode(flow).decode()
            eye_centres=[round(v,6) for key in ("gaze_near_pivot","gaze_far_pivot") for v in anchor[key]]
        elif name=="mannequin":
            cast_pivots=[round(v,6) for key in ("cast_neck_pivot","cast_eye_pivot") for v in anchor[key]]
            if set(blocks[2])!={0,1,2}:
                raise ValueError("Expected a fixed base, a rigid head and a glass eye in mannequin")
        elif name=="rescuer" and uv:
            investigator={"investigatorUV":base64.b64encode(uv).decode(),
                          "investigatorParts":parts,
                          "investigatorJPEG":investigator_jpeg()}
        packed[name]=[base64.b64encode(block).decode() for block in blocks]
        destination=figure_attributes if name in ("pianist","mannequin") else prop_attributes
        destination[name]=base64.b64encode(attributes).decode()
        print(name,len(blocks[0])//6,"vertices,",len(blocks[1])//7,"triangles")
    skin=bpy.data.images["Accompanist complexion"]
    if tuple(skin.size)!=(1024,1536):raise ValueError("Expected the 1024 x 1536 costume plate")
    def encode(v):
        value=12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055
        return round(max(0,min(1,value))*255)
    # Pack only the two UV regions used by the model. Blender pixels are
    # bottom-up linear RGBA, the game samples bottom-up sRGB triples.
    from array import array
    rgba=array('f',[0.0])*(1024*1536*4)
    skin.pixels.foreach_get(rgba)
    def swatch(left,top,width,height):
        data=bytearray()
        for row in range(1536-top-height,1536-top):
            start=4*(1024*row+left)
            data.extend(encode(v) for i,v in enumerate(rgba[start:start+4*width]) if i%4!=3)
        return bytes(data)
    colors=swatch(334,0,256,256)
    tailoring=swatch(372,268,256,512)
    payload=json.dumps({"palette":palette,"models":packed,"figureAttributes":figure_attributes,
                        "propAttributes":prop_attributes,
                        "hairUV":hair_map,"knitRGB":base64.b64encode(tailoring).decode(),
                        "faceRGB":base64.b64encode(colors).decode(),"faceUV":face_map,
                        "eyeCentres":eye_centres,"castPivots":cast_pivots,
                        "complexion":sorted(complexion), **investigator},separators=(',',':'))
    (OUT/'school-props.js').write_text('/* Blender export; positions are signed tenths of a millimetre. */\nconst SCHOOL_PROPS='+payload+';\n',encoding='utf-8',newline='\n')


if "--fit-rescuer" in sys.argv:
    # Rebuild the investigator without regenerating the hand-edited school.
    old = bpy.data.collections["rescuer"]
    members = list(old.objects)
    if old.children or sum(o.type == "EMPTY" for o in members) != 1 or any(
            o.type not in {"EMPTY", "MESH"} or len(o.users_collection) != 1 for o in members):
        raise ValueError("Inspect shared objects or nested collections in rescuer before replacing it")
    meshes = {o.data for o in members if o.type == "MESH"}
    swatches = {mat for data in meshes for mat in data.materials if mat}
    for obj in members:
        bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.collections.remove(old)
    for data in meshes:
        if not data.users:
            bpy.data.meshes.remove(data)
    for mat in swatches:
        if not mat.users:
            bpy.data.materials.remove(mat)
    rescuer(globals())
    finish(RESCUER)
elif "--append-evidence" in sys.argv or any(flag in sys.argv for flag in ("--append-tools","--append-shoes","--append-lockup","--append-cardiac","--append-dispensary","--append-latch")):
    pending=[(names,fn) for names,fn in ((EVIDENCE,evidence),(TOOLS,ritual_tools),(SHOES,indoor_shoes),
                                        (LOCKUP,lockup),(RESCUER,rescuer),(CARDIAC,cardiac),(WATCH,watch_lamp),
                                        (DISPENSING,dispensing),(LATCH,stall_latch))
             if not any(name in bpy.data.collections for name in names)]
    if not pending:
        raise ValueError("This file already contains the investigation props")
    for names,fn in pending:
        fn(globals())
        finish(names)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--fit-linen" in sys.argv:
    linen(globals())
    finish(LINEN)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--fit-pull" in sys.argv:
    music_pull(globals())
    finish(PULL)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--fit-mirror" in sys.argv:
    mirror_fingers(globals())
    finish(MIRROR_FINGERS)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--fit-ink" in sys.argv:
    vermilion(globals())
    finish(INK)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--fit-trace" in sys.argv:
    trace_board(globals())
    finish(TRACE)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--fit-yard" in sys.argv:
    yard_lamp(globals())
    finish(YARD)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--fit-chalk" in sys.argv:
    chalk(globals())
    finish(CHALK)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--fit-pane" in sys.argv:
    pane_hand(globals())
    finish(PANE)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--fit-stamps" in sys.argv:
    seal_stamps(globals())
    finish(STAMPS)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--fit-tag" in sys.argv:
    name_tag(globals())
    finish(TAG_PARTS)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--fit-tape" in sys.argv:
    make_tape.upgrade(globals())
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--shape-keyboard" in sys.argv:
    make_keybed.replace_originals(globals())
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
elif "--export-only" not in sys.argv:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.scene.unit_settings.system='METRIC'
    from make_notebook import notebook
    from make_pianist import pianist
    from make_washroom import washroom
    from make_classroom_props import classroom
    piano();mannequin();heart();shroud()
    notebook(globals())
    washroom(globals())
    pianist(globals())
    classroom(globals())
    forms(globals())
    foyer(globals())
    rooms(globals())
    wing(globals())
    entrance(globals())
    campus(globals())
    evidence(globals())
    name_tag(globals())
    seal_stamps(globals())
    ritual_tools(globals())
    pane_hand(globals())
    indoor_shoes(globals())
    lockup(globals())
    rescuer(globals())
    cardiac(globals())
    watch_lamp(globals())
    dispensing(globals())
    stall_latch(globals())
    chalk(globals())
    register_tools(globals())
    yard_lamp(globals())
    trace_board(globals())
    vermilion(globals())
    mirror_fingers(globals())
    music_pull(globals())
    linen(globals())
    finish(name for name in ASSETS if name not in ("pianist", "mannequin"))
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.shading.color_type='MATERIAL'
            space.overlay.show_floor=False
            space.overlay.show_extras=False
            space.region_3d.view_distance=11.
            space.region_3d.view_location=(1.05,0,.91)
            space.region_3d.view_rotation=Vector((-.48,.82,-.36)).to_track_quat('-Z','Y')
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
export()
if "--fit-rescuer" in sys.argv:
    # Leave the original .blend intact if e.g. the eight-bit palette overflows.
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'school-props.blend'),compress=True)
