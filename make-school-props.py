"""Blender asset source. Run with blender -b -noaudio -P make-school-props.py.

To export hand-edited models open the .blend instead and pass -- --export-only.
All coordinates in the modeling helpers follow the game (X, height, forward).
"""
import base64
import json
import math
import struct
import sys
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector

OUT = Path(__file__).resolve().parent
ASSETS = ("grand", "mannequin", "heart", "shroud", "notebook", "washbasin", "toilet", "stallDoor", "tapHandle", "basinPlug")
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
        shader.inputs["Roughness"].default_value = .3 if surface in (2, 3) else .67
        materials[name] = mat
    return materials[name]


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
    step=2.255/52
    for i in range(52):
        x=(i-25.5)*step
        box("Ivory %02d"%(i+1),x,.912,.841,step-.0026,.054,.412,"Ivory")
        if i<51 and i%7 not in (1,4):
            box("Ebony accidental",x+step*.5,.958,.767,step*.56,.047,.244,"Ebony",.002)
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
    profiles("Pelvis / shell",[(0,.56,-.012,.12,.085),(0,.61,-.01,.17,.118),(0,.73,-.01,.205,.131),
             (0,.81,-.015,.184,.113),(0,.86,-.032,.159,.091)],"Teaching plaster",14)
    profiles("Posterior thorax",[(0,.77,-.039,.16,.101),(0,.90,-.05,.16,.101),
            (0,1.09,-.037,.191,.122),(0,1.24,-.024,.222,.128),(0,1.39,-.032,.244,.126),
            (0,1.45,-.02,.218,.109),(0,1.519,-.004,.10,.075)],"Teaching plaster",16)
    for s in [-1,1]:
        oval("Deltoid / shoulder",s*.222,1.365,-.012,.098,.112,.109,
             "Painted muscle" if s<0 else "Teaching plaster")
        profiles("Upper-arm cut",[(s*.245,1.182,0,.061,.060),(s*.26,1.21,0,.066,.065),
                 (s*.254,1.294,-.002,.079,.081),(s*.243,1.367,-.013,.086,.091)],
                 "Painted muscle" if s<0 else "Teaching plaster",10)
    # Recess, removable lung pieces and labeled chest cavity.
    oval("Recess / dark lining",.015,1.15,.071,.158,.272,.048,"Cutaway well",14)
    for s in [-1,1]:
        profiles("Removable lung lobe",[(s*.125,1.071,.09,.046,.035),(s*.14,1.107,.096,.062,.043),
             (s*.134,1.205,.103,.064,.050),(s*.105,1.315,.106,.054,.047),
             (s*.080,1.387,.080,.029,.027)],"Lung model",12)
    tube("Trachea",[(0,1.49,.076),(0,1.402,.109),(.006,1.317,.122)],.023,"Bronchial blue",8)
    for s in [-1,1]:
        tube("Primary bronchus",[(.006,1.317,.12),(s*.055,1.284,.133),(s*.099,1.207,.148)],[.016,.013,.006],"Bronchial blue",7)
        tube("Collar bone",[(s*.012,1.421,.109),(s*.074,1.409,.127),(s*.158,1.435,.092),(s*.213,1.423,.064)],
             [.018,.022,.02,.014],"Chalk highlights",7)
    for i in range(5):
        y=1.365-i*.048
        tube("Sectioned teaching rib", [(-.20,y+.018,.068),(-.174,y,.119),(-.128,y-.018,.168),(-.087,y-.012,.170)],
             [.011,.014,.012,.010],"Teaching plaster",7)
    oval("Vacant cardiac socket",.020,1.242,.143,.072,.100,.022,"Cavity gasket",14)
    oval("Socket shadow",.020,1.242,.158,.061,.084,.015,"Cutaway well",14)
    oval("Retaining stud",.020,1.234,.173,.014,.013,.007,"Aged brass",8)
    oval("Liver insert",-.055,1.048,.095,.122,.063,.066,"Liver model",14)
    for i in range(5):
        y=.994-i*.039
        tube("Intestinal coil", [(-.099,y,.079),(-.104,y+.012,.115),(-.050,y+.016,.135),
             (0,y,.150),(.063,y-.010,.142),(.106,y,.107)], [.018,.021,.022,.021,.019,.016],"Intestine model",8)
    for s in [-1,1]:
        tube("Neck tendon", [(s*.053,1.549,.037),(s*.041,1.49,.075),(s*.012,1.455,.106)],
             [.026,.021,.013],"Painted muscle" if s<0 else "Teaching plaster",8)
    profiles("Sectioned head", [(0,1.51,.024,.063,.070),(0,1.558,.043,.070,.075),
             (0,1.60,.039,.093,.095),(0,1.65,.019,.111,.113),(0,1.72,.008,.121,.121),
             (0,1.795,-.003,.123,.118),(0,1.854,-.008,.107,.106),(0,1.892,-.015,.057,.065)],
             "Teaching plaster",16)
    for s in [-1,1]:
        oval("Ear",s*.115,1.686,.004,.023,.039,.029,"Teaching plaster",9)
        oval("Eye socket",s*.048,1.717,.112,.032,.017,.010,"Cutaway well",10)
        oval("Glass eye",s*.048,1.716,.122,.022,.012,.008,"Chalk highlights",10)
        oval("Glass pupil",s*.048+.005,1.718,.13,.008,.009,.003,"Bakelite",8)
        tube("Brow ridge",[(s*.019,1.751,.118),(s*.052,1.752,.117),(s*.087,1.743,.095)], [.012,.014,.008],"Teaching plaster",7)
    oval("Nasal bridge",0,1.687,.131,.020,.043,.024,"Teaching plaster",10)
    oval("Nose",0,1.666,.145,.025,.016,.017,"Chalk highlights",10)
    tube("Mouth seam",[(-.033,1.618,.124),(-.007,1.62,.135),(.009,1.619,.137),(.033,1.618,.124)],.0035,"Cutaway well",6)
    tube("Removable cranial cap seam",[(-.118,1.758,-.017),(-.102,1.763,.071),(-.058,1.767,.11),
         (0,1.770,.128),(.059,1.766,.109),(.102,1.762,.071),(.119,1.757,-.014)],.003,"Cavity gasket",5)
    # Painted numbered inserts and tiny metal registry hardware stay part of the model.
    for x,y,z in [(-.144,1.332,.15),(.147,1.142,.140),(-.076,1.047,.160),(.064,.922,.154)]:
        oval("Insert pin",x,y,z,.01,.010,.006,"High brass",8)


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


def export():
    palette=[]; packed={}
    material_indices={}

    def palette_index(mat):
        if mat not in material_indices:
            color=mat.get("game_hex")
            if color is None:
                rgb=[12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055 for v in mat.diffuse_color[:3]]
                color=''.join('%02x'%round(max(0,min(1,v))*255) for v in rgb)
            entry=["#"+color,mat.get("game_surface",10)]
            if entry not in palette:
                palette.append(entry)
            material_indices[mat]=palette.index(entry)
        return material_indices[mat]

    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    for name in ASSETS:
        coll=bpy.data.collections[name]
        anchor=next(o for o in coll.objects if o.type=='EMPTY')
        inv=anchor.matrix_world.inverted()
        unique={};positions=[];indices=bytearray()
        for obj in sorted((o for o in coll.objects if o.type=='MESH'),key=lambda o:o.name):
            result=obj.evaluated_get(deps); data=result.to_mesh()
            data.calc_loop_triangles()
            matrix=inv @ result.matrix_world
            coords=[]
            for v in data.vertices:
                p=matrix @ v.co
                quantized=(round(p.x*10000),round(p.z*10000),round(-p.y*10000))
                if quantized not in unique:
                    unique[quantized]=len(positions);positions.append(quantized)
                coords.append(unique[quantized])
            for tri in data.loop_triangles:
                a,b,c=(coords[i] for i in tri.vertices)
                if len({a,b,c})<3: continue
                mat=data.materials[tri.material_index]
                indices.extend(struct.pack('<HHHB',a,b,c,palette_index(mat)))
            result.to_mesh_clear()
        vertices=b''.join(struct.pack('<hhh',*v) for v in positions)
        packed[name]=[base64.b64encode(block).decode() for block in (vertices,indices)]
        print(name,len(positions),"vertices,",len(indices)//7,"triangles")
    payload=json.dumps({"palette":palette,"models":packed},separators=(',',':'))
    (OUT/'school-props.js').write_text('/* Blender export; positions are signed tenths of a millimetre. */\nconst SCHOOL_PROPS='+payload+';\n',encoding='utf-8')


if "--export-only" not in sys.argv:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.scene.unit_settings.system='METRIC'
    sys.path.insert(0,str(OUT))
    from make_notebook import notebook
    from make_washroom import washroom
    piano();mannequin();heart();shroud()
    notebook(globals())
    washroom(globals())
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
