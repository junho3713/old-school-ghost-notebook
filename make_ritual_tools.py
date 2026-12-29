"""Three portable ritual props. X is the long axis, Y is height, Z points forward."""
from math import sin, cos, pi, tau

TOOLS = ("cabinetKey", "specimenPin", "paintDriver")


def ritual_tools(t):
    asset, loft, mesh, box, profiles = (t[k] for k in ("asset", "loft", "mesh", "box", "profiles"))
    # Reuse swatches from the school's 8-bit material index.
    t["MATERIALS"].update({
        "Hardware | rubbed ochre": ("b38341",3),
        "Hardware | oxidised brass": ("81522b",3),
        "Hardware | exposed rim": ("e2be79",3),
        "Hardware | black steel": ("393433",3),
        "Hardware | nickelled": ("b5c2c0",3),
        "Tools | cobalt": ("34485d",9),
        "Tools | cherry grip": ("be4e37",4),
        "Tools | dark rubber": ("2d2c2a",10),
        "Tools | amber inlay": ("d1a363",3),
        "Tools | leather tag": ("763e32",9),
    })
    brass, oxide, glint, steel, chrome = ["Hardware | "+k for k in (
        "rubbed ochre", "oxidised brass", "exposed rim", "black steel", "nickelled")]
    blue, cherry, rubber, amber, leather = ["Tools | "+k for k in (
        "cobalt", "cherry grip", "dark rubber", "amber inlay", "leather tag")]

    def turn(name, height, stations, mat, count=24):
        rings=[]
        for x,ry,rz,*flute in stations:
            ring=[]
            for j in range(count):
                a=tau*j/count
                f=1-(flute[0] if flute else 0)*(.5+.5*cos(8*a))
                ring.append((x,height+ry*f*cos(a),rz*f*sin(a)))
            rings.append(ring)
        return loft(name,rings,mat)

    def disc(name, x, height, stations, mat, segments=24):
        return turn(name,height,[(x+dx,r,r) for dx,r in stations],mat,segments)

    def loop(name, centre, u, v, radius, wire, mat, steps=32):
        # A closed path and closed cross section, with no coincident seam caps.
        verts=[]; faces=[]
        for i in range(steps):
            a=tau*i/steps
            for j in range(8):
                b=tau*j/8
                span=radius+wire*cos(b)
                verts.append((centre[0]+span*u*cos(a),centre[1]+wire*sin(b),centre[2]+span*v*sin(a)))
                k=i*8+j; l=i*8+(j+1)%8
                faces.append((k,l,(l+8)%(steps*8),(k+8)%(steps*8)))
        mesh(name,verts,faces,mat)

    asset("cabinetKey",46.8)
    h=.011
    loop("Bow",(-.036,h,0),1.10,.98,.030,.0066,brass)
    loop("Inner bead",(-.036,h,0),1.10,.98,.024,.002,glint)
    disc("Turned shank",0,h,[(-.012,.007),(-.004,.011),(.009,.011),(.013,.0075),(.122,.0075),(.127,.0055)],brass)
    for x in (.008,.02,.083):
        disc("Reeded collar",x,h,[(-.003,.008),(-.002,.0106),(.002,.0106),(.003,.008)],glint)
    for x,z,depth,w in ((.092,.014,.026,.011),(.105,.010,.018,.016),(.119,.019,.034,.009)):
        box("Wards",x,.0105,z,w,.009,depth,oxide,.0011)
    box("Shank groove",.053,.0184,.001,.05,.0016,.0024,oxide)
    loop("Tether",(-.081,.009,-.006),1.35,1,.014,.002,chrome,20)
    # Printed on top in the game, with a recessed eyelet in the exposed end.
    box("Leather fob",-.133,.005,-.009,.097,.010,.054,leather,.0035)
    box("Fob insert",-.139,.0098,-.009,.077,.0028,.047,"Paper",.0012)
    profiles("Rolled eyelet",[(-.094,y,-.008,r,r) for y,r in
             [(.0075,.006),(.011,.006),(.012,.0049)]],glint,14)
    profiles("Eyelet bore",[(-.094,y,-.008,.0028,.0028) for y in (.0115,.0128)],steel,12)
    for z in (-.019,.019):
        box("Key lug",-.012,h,z,.009,.022,.010,oxide,.002)

    asset("specimenPin",47.32)
    h=.0362
    disc("Locating spindle",0,h,[(-.067,.018),(.024,.018),(.035,.016),(.096,.016),
         (.10,.013),(.111,.013),(.119,.016),(.127,.012),(.132,.008)],brass)
    disc("Shoulder",-.064,h,[(-.018,.027),(-.015,.035),(.009,.035),(.014,.031),(.016,.023)],oxide,32)
    # Split the crown in two. The visible slot really has depth.
    disc("Dark slot bed",-.084,h,[(-.002,.0295),(.004,.0295)],steel,32)
    for side in (-1,1):
        outline=[(side*.0045,-.0295)]
        outline.extend((side*.031*cos(a),.031*sin(a)) for a in (-1.40+j*2.8/16 for j in range(17)))
        outline.append((side*.0045,.0295))
        loft("Split crown",[[(x,h+dy,z) for dy,z in outline] for x in (-.095,-.084)],glint)
    for i in range(24):
        a=tau*i/24
        x=-.067
        t["tube"]("Knurl",[(x+dx,h+.0346*cos(a),.0346*sin(a)) for dx in (-.010,.009)],.0016,glint,6)
    disc("Sleeve",-.025,h,[(-.022,.018),(-.02,.022),(.018,.022),(.022,.019)],glint,24)
    # The blue stripe matches the paint on the flat tip.
    disc("Cobalt residue",-.008,h,[(-.002,.021),(-.001,.0226),(.002,.0226),(.004,.019)],blue)
    for i in range(7):
        disc("Thread",.04+i*.008,h,[(-.0032,.0155),(-.001,.019),(.001,.019),(.0036,.0155)],glint,18)

    asset("paintDriver",47.84)
    h=.036
    turn("Fluted cellulose grip",h,[(-.142,.016,.016),(-.139,.024,.024),(-.129,.033,.033,.025),
        (-.110,.036,.036,.082),(-.093,.036,.036,.11),(-.045,.035,.035,.11),
        (-.025,.030,.030,.08),(-.018,.027,.027),(-.008,.027,.027),(.003,.030,.030)],cherry,48)
    for i in range(8):
        a=tau*i/8
        t["tube"]("Grip flute",[(-.119,h+.032*cos(a),.032*sin(a)),
          (-.099,h+.0316*cos(a),.0316*sin(a)),(-.045,h+.0309*cos(a),.0309*sin(a)),
          (-.026,h+.0264*cos(a),.0264*sin(a))],.0029,rubber,8)
    disc("Bumper",0,h,[(-.012,.026),(-.009,.032),(-.005,.035),(.002,.035),(.008,.029),(.012,.019)],rubber)
    disc("Yellow band",-.001,h,[(-.002,.034),(-.001,.0357),(.002,.0357),(.003,.034)],amber)
    disc("Steel socket",.014,h,[(-.008,.017),(.007,.017),(.011,.013),(.014,.012)],chrome)
    disc("Chromed shaft",0,h,[(.021,.009),(.118,.009),(.124,.008)],chrome,16)
    turn("Flat ground blade",h,[(.122,.008,.008),(.134,.005,.013),(.148,.003,.015),(.158,.002,.015)],steel,16)
    disc("Hanging cap",-.142,h,[(-.004,.011),(-.002,.017),(.004,.018)],rubber)
    for i,(x,z,w,d) in enumerate(((-.082,.012,.014,.008),(-.067,.015,.007,.005),
                                  (-.092,.017,.006,.006),(-.049,.014,.004,.003))):
        t["oval"]("Dried paint",x,.0675,z,w,.0034,d,blue,10)
    box("Blue stain on tip",.149,.039,.008,.013,.0018,.005,blue)
