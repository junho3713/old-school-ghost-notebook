"""Three palm-sized relief buttons for the piano lid.

The editable profile and ornaments below use millimetres. The origin of each
complete button is the centre of its seating surface, in metres at export.
"""
from math import cos, sin, tau

STAMPS = ("sealSun", "sealMoon", "sealFlower")


def seal_stamps(t):
    import bpy
    if any(name in bpy.data.collections for name in STAMPS):
        raise ValueError("These stamps already exist. Edit the existing stamp collections.")

    walnut = "Globe | walnut"
    dark = "Globe | patina"
    red = "Fan | index"
    gold = "Globe | bright brass"
    brass = "Aged brass"
    for name in (walnut, dark, red, gold, brass):
        if name in bpy.data.materials:
            t["materials"][name] = bpy.data.materials[name]

    def body():
        # A single turned solid. Band material belongs to the slope ending
        # at that profile point, including the inset enamel and its fillet.
        profile = [
            (32.2,0,walnut), (34.1,.9,dark), (34.1,2.4,brass),
            (32.6,3.2,gold), (32.6,5.1,walnut), (35.7,6.9,dark),
            (36,12.7,walnut), (35.3,14.8,brass), (33.8,16.5,gold),
            (31.3,16.9,brass), (30.4,16.1,dark), (28.8,16.65,gold),
            (27.4,16,brass)]
        n = 32
        rings = [[(.001*r*cos(tau*i/n),.001*y,.001*r*sin(tau*i/n))
                  for i in range(n)] for r,y,_ in profile]
        mesh = t["loft"]("Walnut barrel and chased rim",rings,walnut).data
        mats = (walnut,dark,brass,gold,red)
        for material in mats[1:]:
            mesh.materials.append(t["material"](material))
        # N-gon caps have already been triangulated by the shared helper.
        for face in mesh.polygons:
            band = max(face.vertices) // n
            mat = profile[band][2]
            if len(face.vertices)==3 and band:
                mat = red
            face.material_index = mats.index(mat)

    def motif(label,outline,cx=0,cz=0,taper=.87,top=19.0):
        # The back of each brass appliqué is sunk just into the lacquer.
        # Shrinking towards the local centre rolls each petal's outer edge.
        rings = [[((cx+(x-cx)*k)*.001,y*.001,(cz+(z-cz)*k)*.001)
                  for x,z in outline]
                 for k,y in ((1,15.58),(1,top-.82),(taper,top))]
        return t["loft"](label,rings,gold)

    def disk(label,x,z,r,n,h):
        t["profiles"](label,[(x*.001,y*.001,z*.001,r*k*.001,r*k*.001)
                       for k,y in ((1,15.6),(1,h-1),(.9,h-.25),(.68,h))],gold,n)

    def radial(label,a,outline,c):
        motif(label,[(cos(a)*r-sin(a)*u,sin(a)*r+cos(a)*u) for r,u in outline],
              c*cos(a),c*sin(a))

    t["asset"](STAMPS[0],55.0)
    body()
    disk("Solar disc",0,0,10.3,20,19)
    for i in range(12):
        length=24 if i%2==0 else 19.7
        radial("Tapered sunray",tau*i/12,
               [(12.8,-2.46),(length,-.44),(length,.44),(12.8,2.46)],15.8)

    t["asset"](STAMPS[1],55.095)
    body()
    # Two arcs meeting in the upward and downward horns. Avoid a uniform
    # inset on a concave silhouette by tapering towards the centre of mass.
    moon=[]
    for i in range(27):
        a=tau*(.16+.68*i/26)
        moon.append((22.6*cos(a),22.6*sin(a)))
    for i in range(1,17):
        a=tau*(.75-.5*i/17)
        moon.append((moon[0][0]+15.7*cos(a),moon[0][1]*sin(a)))
    motif("Waning crescent",moon,-12,0,.964)
    star=[]
    for i in range(8):
        r=9.1 if i%2==0 else 3.4
        star.append((11.5+r*cos(tau*i/8),-2+r*sin(tau*i/8)))
    motif("Evening star",star,11.5,-2)
    disk("Satellite",3.8,8.4,1.85,8,18.35)

    t["asset"](STAMPS[2],55.19)
    body()
    for i in range(5):
        radial("Plum blossom petal",tau*(i/5-.25),[
            (5.7,-1.5),(11.8,-6.8),(17,-8.1),(21,-6.7),(23.3,-3.4),
            (23.6,-1.6),(22,0),(23.6,1.6),(23.3,3.4),(21,6.7),
            (17,8.1),(11.8,6.8),(5.7,1.5)],15)
    disk("Flower centre",0,0,4.55,12,19)
