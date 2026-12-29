"""Open vermilion pad, loose lid and personal seal on the left of the sheet.

Station dimensions are in desk-local millimetres, with +Y up and +Z forward.
"""
from math import cos, sin, tau

INK = ("vermilionKit",)


def vermilion(t):
    import bpy
    if INK[0] in bpy.data.collections:
        raise ValueError("Edit the existing vermilionKit collection")
    t["asset"](INK[0],59.5)
    lacquer, paste, crimson = "Fire | oxide", "Fire | vermilion", "Hall | red hand"
    felt, wet, dry = "Ledger | oxblood", "Recorder | record", "Oxblood paint"
    brass, edge, tarnish = "Hardware | rubbed ochre", "Hall | polished bevel", "Hall | patina"
    warm, shade, ivory = "Hall | lacquer", "Hall | dark moulding", "Ivory"
    for key in (lacquer,paste,crimson,felt,wet,dry,brass,edge,tarnish,warm,shade,ivory):
        if key in bpy.data.materials:
            t["materials"][key]=bpy.data.materials[key]

    def shell(name,rows,bands,patina=None):
        n=len(rows[0])
        rings=[[(x*.001,y*.001,z*.001) for x,y,z in row] for row in rows]
        data=t["loft"](name,rings,bands[0]).data
        slots=[bands[0]]
        for f in data.polygons:
            k=max(f.vertices)//n
            m=bands[k]
            if patina and len(f.vertices)==4:
                m=patina(k,min(f.vertices)%n,m)
            if m not in slots:
                data.materials.append(t["material"](m))
                slots.append(m)
            f.material_index=slots.index(m)

    def plate(name,x,z,profile,n=28,wear=None):
        shell(name,[[(x+r*cos(tau*j/n),y,z+r*sin(tau*j/n)) for j in range(n)]
                    for y,r,_ in profile],[m for _,_,m in profile],wear)

    def rubbed(k,j,m):
        if m==edge and (7*k+5*j)%17<3:
            return brass
        if m==brass and (3*k+j)%19<2:
            return tarnish
        return m

    # The spun tin curls over a dark gasket. Its top lip is slightly
    # higher than the ink to keep the rim clean when the lid is closed.
    plate("Pad | lacquered tin and rolled lip",-250,-98,[
        (0,42,tarnish),(.6,45,brass),(1.8,46,edge),(2.4,48,tarnish),
        (4,50,brass),(6,51,lacquer),(13.6,51,lacquer),(14.8,51.4,brass),
        (15.8,51.3,edge),(16.6,49.5,tarnish),(19.8,49.5,brass),
        (21,48.7,edge),(21.3,46.8,brass),(21,45.2,edge),
        (20.1,44.6,tarnish),(15.4,44.6,felt),(14.7,43,felt)],wear=rubbed)

    # Eccentric pressure well left in the felt by the round stamp.
    textile=[(14.2,43.7,0,felt),(17.5,44,0,felt),(19,42.8,0,dry),
             (19.6,39,0,crimson),(19.9,29,.4,crimson),(19.5,17,.95,wet),
             (19.3,14.7,1,crimson),(18.6,14,1,dry),(18.8,12.7,1,crimson),
             (19,8.7,1,wet)]
    rows=[]
    for k,(h,r,d,_) in enumerate(textile):
        row=[]
        for j in range(24):
            a=j*tau/24
            nap=.19*sin(7*a+k)*cos(4*a-2*k) if 2<=k<9 else 0
            row.append((-250-6*d+r*cos(a),h+nap,-98+4*d+r*sin(a)))
        rows.append(row)
    shell("Pad | compressed vermilion felt",rows,[m for *_,m in textile],
          lambda k,j,m: wet if k in (3,4) and (k+2*j)%13==0 else m)

    # The detached lid is laid face up. The two fine circles and raised
    # shoulder are part of its profile, with no overlapping decal surfaces.
    plate("Lid | aged brass shoulder and chased rings",-262,17,[
        (0,48.7,tarnish),(.8,50.5,brass),(2.1,51.4,edge),(3.3,51,tarnish),
        (8.3,51,brass),(10,50.7,edge),(11.9,49.1,brass),(12.5,47.5,edge),
        (12.8,45,tarnish),(13.3,43,brass),(13.3,40.6,edge),(12.8,39.9,tarnish),
        (13,37.6,brass),(13.45,36.9,edge),(13.6,33.5,brass),(13.6,31.5,tarnish)],
        wear=rubbed)
    petal=[(6.7,-1.6),(12,-3.8),(20,-5.4),(24.8,-4.2),(27.9,-1.9),
           (29,0),(27.9,1.9),(24.8,4.2),(20,5.4),(12,3.8),(6.7,1.6)]
    for i in range(10):
        a=i*tau/10+.22
        rows=[]
        for h,scale in ((13.25,1),(14.1,.94),(14.6,.75)):
            row=[]
            for x,z in petal:
                u=17+(x-17)*scale
                v=z*scale
                row.append((-262+u*cos(a)-v*sin(a),h,17+u*sin(a)+v*cos(a)))
            rows.append(row)
        shell("Lid | stamped chrysanthemum petal",rows,[tarnish,brass,brass])
    plate("Lid | central boss",-262,17,[(13.3,6,tarnish),(14.1,6,edge),
          (15.2,5.2,brass),(15.7,3.2,edge)],16)

    # A diagonal turned seal rests on the back of the grip and on the
    # brass collar. The incised face points towards the front of the desk.
    dx,dz=cos(.78),sin(.78)

    def local(s,h,u):
        return (-254+s*dx-u*dz,15+h,126+s*dz+u*dx)

    handle=[(-55,7,shade),(-54,10,warm),(-51,13,warm),(-47,14.6,warm),
            (-42,15,warm),(-38,15,warm),(-35,14.8,warm),(-34,14.1,shade),
            (-33,14.1,brass),(-32,14.6,tarnish),(-27,14.4,warm),
            (-10,12.4,warm),(8,9.6,warm),(17,9.2,shade),(22,10.1,warm),
            (25,11.7,warm),(26,12.3,shade),(27,12.3,brass),(28.5,11.6,tarnish),
            (30,11.7,warm),(35,13.2,warm),(38,14.5,shade),(39.5,15,brass),
            (42,15,edge),(43,14.5,brass),(43.8,14,tarnish),(47,14.1,warm),
            (50,13.9,warm),(51,13.8,crimson),(52.6,13.8,dry),(53,13.2,paste),
            (53.6,12.4,wet),(53.6,11.3,paste),(52.4,10.9,dry)]
    shell("Seal | turned pearwood and inked die",
          [[local(s,r*cos(tau*j/16),r*sin(tau*j/16)) for j in range(16)]
           for s,r,_ in handle],[m for _,_,m in handle],rubbed)
    # Small registration stud for finding the upright face by touch.
    a,b,c=local(-20,13.55,0)
    t["oval"]("Seal | ivory register dot",a*.001,b*.001,c*.001,.0023,.0013,.0023,ivory,10)

    # Short bars and counters cut into the circular face. The high parts
    # retain fresh paste, with dull old pigment in the channels.
    for u,h,w,d in [(-5,6,4.5,1.7),(-6.5,-.8,1.6,10.8),(-3.7,.2,3,1.5),
                    (-3,-5.9,4.4,1.6),(.2,.5,1.8,15.2),(4.1,5.5,4.7,1.6),
                    (6.4,-.2,1.7,9.5),(4,-4.4,2.1,1.6),(3.5,.3,1.5,4.5)]:
        shell("Seal | inked relief",[[local(s,h+dy*d*k,u+du*w*k)
            for du,dy in ((1,1),(-1,1),(-1,-1),(1,-1))]
            for s,k in ((52.1,.50),(53.7,.44))],[dry,paste])
