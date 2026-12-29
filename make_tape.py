"""1-C cassette deck. Game coordinates are X, up, forward, in metres."""
from math import sin, cos, tau

TRANSPORT = ("tapeReel", "tapeKey")
metal = "Recorder | brushed nickel"
grey = "Recorder | abs"
black = "Recorder | graphite"


def transport(t):
    """A fixed counter and moving parts instanced around their own origins."""
    import bpy
    box, profiles, asset = (t[k] for k in ("box", "profiles", "asset"))
    deck = t["root"]
    x0 = deck.location.x
    # Raised dial spans the upper speaker slats. Leave a deep border so the
    # numerals remain legible in the lamp from a low angle.
    box("Counter plinth",-.082,.0705,-.041,.099,.007,.043,black,.002)
    box("Counter shoulder",-.082,.0749,-.041,.096,.004,.040,metal,.0018)
    box("Counter glass gasket",-.082,.0774,-.041,.073,.003,.034,black,.0013)
    for x in (-.093,-.071):
        box("Counter divider",x,.0794,-.041,.0014,.0014,.029,grey,.0004)
    for x in (-.124,-.040):
        profiles("Counter rivet",[(x,h,-.041,r,r) for h,r in ((.0768,.0036),(.0778,.0036),(.0786,.0027))],grey,12)
        box("Recessed slot",x,.0787,-.041,.0009,.0004,.004,black)
    for x in (.010,.104):
        for z in (-.047,.009):
            profiles("Cassette fastener",[(x,.0733,z,.002,.002),(x,.0741,z,.0016,.0016)],metal,10)
            box("Cassette screw notch",x,.07415,z,.002,.0003,.00055,black)
    # A ridged volume wheel and two guard rails on the right side of the case.
    box("Volume channel",.133,.062,-.009,.015,.003,.078,black,.001)
    box("Volume runner",.133,.064,-.009,.003,.002,.068,metal)
    box("Volume knob",.133,.067,-.004,.013,.006,.021,grey,.0018)
    for i in range(-2,3):
        box("Knurl",.133,.070,-.004+i*.0033,.009,.001,.001,metal if not i else black)
    # Collection instances in the authoring scene mirror the copies drawn by
    # the WebGL renderer. Only the two original meshes are exported.
    def copies(xs):
        for x in xs:
            ob = bpy.data.objects.new("Broadcast deck | linked "+t["collection"].name, None)
            ob.instance_type = 'COLLECTION'
            ob.instance_collection = t["collection"]
            ob.location.x = x
            bpy.context.scene.collection.objects.link(ob)
    asset("tapeReel",x0+.032)
    t["root"].location.y=.016
    t["root"].location.z=.076
    profiles("Spindle collar",[(0,h,0,r,r) for h,r in ((-.0004,.0108),(.001,.0108),(.0024,.0097))],metal,24)
    profiles("Black socket",[(0,h,0,r,r) for h,r in ((.0023,.0083),(.0032,.0083),(.0036,.0077))],black,24)
    for i in range(6):
        a=tau*i/6
        x,z=.0065*cos(a),.0065*sin(a)
        profiles("Drive tooth",[(x,h,z,r,r) for h,r in ((.0035,.0016),(.0047,.0016),(.005,.0012))],metal,8)
    profiles("Spindle pin",[(0,.0034,0,.002,.002),(0,.005,0,.0015,.0015)],metal,10)
    profiles("Index punch",[(0,.0021,.0091,.0013,.00065),(0,.0027,.0091,.0013,.00065)],black,10)
    copies([.05])
    asset("tapeKey",x0+.015)
    t["root"].location.y=-.055
    t["root"].location.z=.064
    box("Key skirt",0,.004,0,.040,.009,.032,black,.0013)
    box("Key cap",0,.011,0,.039,.011,.034,grey,.0024)
    for z in (.010,.013):
        box("Ribbed key lip",0,.0166,z,.032,.0011,.0014,black,.0004)
    copies([.042,.084])


def upgrade(t):
    """Replace only the old non-functional controls on an existing recorder."""
    import bpy
    coll=bpy.data.collections["rollTape"]
    expected={"Reel spindle":2,"Reel hub":2,"Reel tooth":12,"Transport key":6,"Key mark":6}
    found={k:[o for o in coll.objects if o.name.split('.')[0]==k] for k in expected}
    if any(k in bpy.data.collections for k in TRANSPORT) or any(len(found[k])!=n for k,n in expected.items()):
        raise ValueError("Recorder already upgraded or edited. Inspect rollTape before replacing parts.")
    t["collection"]=coll
    t["root"]=next(o for o in coll.objects if o.type=='EMPTY')
    for k in (metal,black,grey):
        t["materials"][k]=bpy.data.materials[k]
    for parts in found.values():
        for ob in parts:
            bpy.data.objects.remove(ob,do_unlink=True)
    transport(t)
    t["finish"](("rollTape",)+TRANSPORT)
