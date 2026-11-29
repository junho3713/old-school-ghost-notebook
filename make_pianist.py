"""A posed school accompanist, sculpted in local game metres (Y up, +Z forward)."""
from math import asin, cos, exp, pi, sin, sqrt, tau
from mathutils import Vector


def pianist(tools):
    tools["asset"]("pianist",6.)
    materials={
        "Blazer wool":("343d46",25),"Pressed lapel":("454e57",25),"Skirt wool":("363940",25),
        "Collar cotton":("aaa9a2",25),"Old school tie":("68505a",25),"Club felt":("64515b",25),
        "Music pin":("a38c66",29),"Jacket button":("615c57",29),"Ink stockings":("53565b",25),
        "Loafer leather":("383a39",28),"Sole":("292b2d",28),"Ash skin":("aaa5a9",23),
        "Under-eye mauve":("817683",23),"Pale eyelid":("aaa0a4",23),"Chapped lips":("87777f",23),
        "Inner lip":("5d4d5b",23),"Mouth well":("342d36",23),
        "Lashes":("474147",24),"Clouded eye":("bcbdb5",22),"Old iris":("8a8e86",22),
        "Ink pupil":("303036",22),"Soot-black hair":("25292c",24),"Hair ribbons":("33363a",24),
        "Wet locks":("292b2e",24),
    }
    tools["MATERIALS"].update(materials)
    loft,mesh,oval,profiles=tools["loft"],tools["mesh"],tools["oval"],tools["profiles"]

    def sweep(name,controls,widths,mat,sides=10,samples=3,wrinkled=False):
        """Transport an elliptical section along a sampled Catmull-Rom guide."""
        pts=[Vector(p) for p in controls]
        path=[];sizes=[]
        for j in range(len(pts)-1):
            a,b,c,d=pts[max(0,j-1)],pts[j],pts[j+1],pts[min(len(pts)-1,j+2)]
            for k in range(samples):
                t=k/samples
                path.append(.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t))
                sizes.append(tuple(v*(1-t)+w*t for v,w in zip(widths[j],widths[j+1])))
        path.append(pts[-1]);sizes.append(widths[-1])
        u=Vector((1,0,0))
        if abs((path[1]-path[0]).normalized().dot(u))>.90:u=Vector((0,1,0))
        rings=[]
        for j,(c,(w,h)) in enumerate(zip(path,sizes)):
            direction=(path[min(j+1,len(path)-1)]-path[max(0,j-1)]).normalized()
            u=(u-u.dot(direction)*direction).normalized()
            v=direction.cross(u); t=j/(len(path)-1)
            ring=[]
            for k in range(sides):
                angle=tau*k/sides
                fold=1.
                if wrinkled:
                    fold+=.028*sin(angle*5+t*9)+.086*sin(t*49+2*sin(angle))*(
                        exp(-((t-.57)/.16)**2)+.6*exp(-((t-.87)/.13)**2))
                ring.append(tuple(c+fold*(w*cos(angle)*u+h*sin(angle)*v)))
            rings.append(ring)
        return loft(name,rings,mat)

    def patch(name,outline,thickness,mat):
        return loft(name,[[(x,y,z-thickness) for x,y,z in outline],outline],mat)

    for sign in (-1,1):
        x=sign*.080
        z=-.084 if sign<0 else .045
        profiles("Stitched loafer sole",[(x,.000,z+.04,.040,.108),(x,.011,z+.04,.049,.116),
                 (x,.020,z+.04,.050,.116),(x,.026,z+.04,.046,.107)],"Sole",14)
        profiles("Leather school loafer",[(x,.017,z+.044,.046,.109),(x,.033,z+.047,.050,.110),
                 (x,.050,z+.042,.051,.101),(x,.060,z+.033,.049,.087),(x,.078,z+.012,.044,.067),
                 (x,.086,z-.001,.037,.048)],"Loafer leather",14)
        profiles("Fine rib stocking",[(x,.058,z,.029,.037),(x,.108,z,.033,.039),
                 (x+sign*.004,.18,z-.007,.034,.043),(x+sign*.013,.315,z-.022,.047,.054),
                 (x+sign*.012,.398,z-.010,.043,.049),(x+sign*.006,.473,z+.009,.040,.045),
                 (x+sign*.004,.54,z,.045,.048),(x,.705,z-.005,.045,.045)],"Ink stockings",12)

    skirt=[]
    for y,w,d,fold in [(.472,.215,.152,.017),(.488,.215,.154,.017),(.55,.210,.151,.016),
                         (.69,.192,.143,.016),(.80,.18,.137,.011),(.93,.155,.12,.006),
                         (1.00,.145,.115,.003),(1.052,.130,.10,.001)]:
        ring=[]
        for i in range(60):
            a=tau*i/60
            crease=fold*(.80*cos(12*a+.82*y)+.33*cos(24*a+1.64*y))
            hem=(.033*sin(a-.36)+.009*cos(5*a))*max(0,1-(y-.472)/.40)
            ring.append((-.018+(w+crease)*cos(a),y+hem,-.014+(d+crease)*sin(a)))
        skirt.append(ring)
    loft("Pressed knife pleats and sagging hem",skirt,"Skirt wool")
    torso=[]
    sections=[(.928,.151,.110,-.018),(.95,.156,.112,-.018),(1.00,.154,.111,-.016),
        (1.056,.143,.104,-.014),(1.115,.133,.098,-.013),(1.172,.137,.099,-.012),
        (1.228,.146,.108,-.010),(1.29,.157,.118,-.006),(1.35,.172,.12,-.003),
        (1.40,.181,.115,.003),(1.426,.182,.107,.007),(1.449,.155,.094,.015),
        (1.472,.109,.073,.022),(1.489,.061,.051,.026)]
    for y,w,d,bias in sections:
        ring=[]
        for i in range(28):
            a=tau*i/28;front=max(0,sin(a))
            fold=.004*sin(7*a+y*21)*exp(-((y-1.11)/.19)**2)
            chest=.007*front*exp(-((y-1.32)/.077)**2)*cos(2*a)**2
            ring.append((bias+(w+fold)*cos(a),y-.031*cos(a),.010+(d+fold)*sin(a)+chest))
        torso.append(ring)
    loft("Fitted single-breasted blazer",torso,"Blazer wool")

    # Project garment patterns over the convex chest, then turn their edges
    # under. A planar front would pierce the lapel halfway along its length.
    def jacket_front(x,y):
        h=y
        for attempt in range(3):
            for low,high in zip(sections,sections[1:]):
                if h<=high[0] or high==sections[-1]:break
            t=max(0,min(1,(h-low[0])/(high[0]-low[0])))
            w,d,b=[a+(v-a)*t for a,v in zip(low[1:],high[1:])]
            angle=asin(max(-.99,min(.99,(x-b)/w)))
            h=y+.031*sin(angle)
        a=pi/2-angle
        drape=.004*sin(7*a+h*21)*exp(-((h-1.11)/.19)**2)
        chest=.007*sin(a)*exp(-((h-1.32)/.077)**2)*cos(2*a)**2
        return .010+(d+drape)*sin(a)+chest
    def pattern(name,rows,mat,offset):
        rings=[]
        for y,left,right in rows:
            front=[]
            for k in range(6):
                x=left+(right-left)*k/5
                front.append((x,y,jacket_front(x,y)+offset+.0018*sin(pi*k/5)))
            rings.append(front+[(x,h,z-.011) for x,h,z in reversed(front)])
        cloth=loft(name,rings,mat)
        for face in cloth.data.polygons:
            if len(face.vertices)==4 and all(i%12<6 for i in face.vertices):
                face.use_smooth=True
        return cloth
    pattern("Old poplin shirtfront",[(1.237,.004,.008),(1.280,-.010,.028),
            (1.352,-.030,.044),(1.413,-.046,.059),(1.450,-.037,.064),
            (1.471,-.021,.048)],"Collar cotton",.003)
    stand=[]
    for y,w,d,x,z in [(1.449,.068,.057,.023,.041),(1.462,.062,.052,.026,.041),
                       (1.493,.053,.047,.031,.042),(1.502,.048,.045,.032,.044)]:
        stand.append([(x+w*sin(k*tau/24),y-.008*sin(k*tau/24),z+d*cos(k*tau/24)) for k in range(24)])
    loft("Collar stand around the neck",stand,"Collar cotton")
    for sign in (-1,1):
        def cut(rows):
            return [(y-.012*sign,sign*x,sign*z) for y,x,z in rows]
        pattern("Turned wool lapel",cut([(1.226,.010,.014),(1.307,.014,.046),
                (1.370,.024,.087),(1.377,.025,.066),(1.405,.027,.092),
                (1.431,.030,.083),(1.455,.035,.060)]),"Pressed lapel",.0060)
        pattern("Starched shirt point",cut([(1.380,.046,.048),(1.403,.027,.055),
                (1.435,.016,.066),(1.453,.015,.055),(1.468,.021,.042)]),"Collar cotton",.0130)
        pattern("Angled pocket welt",cut([(1.080,.074,.079),(1.092,.074,.12),
                (1.103,.093,.135),(1.112,.128,.135)]),"Pressed lapel",.004)
    pattern("Slim worn tie",[(1.270,.007,.012),(1.282,-.004,.022),(1.340,.001,.019),
            (1.391,.006,.016),(1.407,.001,.023),(1.422,.001,.024)],"Old school tie",.015)
    for y,z in [(1.209,.118),(1.134,.111),(1.058,.111)]:
        oval("Dull horn blazer button",.009,y,z,.007,.007,.0045,"Jacket button",9)
    def badge(points,dz):
        return [(.102+x,1.306+y,.111-.62*x+.025*y+dz) for x,y in points]
    patch("Cloth school music shield",badge([(-.022,.020),(.019,.019),(.021,-.002),
          (.010,-.016),(-.002,-.023),(-.021,-.012)],0),.013,"Club felt")
    patch("Brass eighth-note pin",badge([(-.011,-.012),(-.015,-.008),(-.012,-.003),
          (-.005,-.002),(-.005,.014),(.010,.009),(.011,.002),(0,.007),
          (0,-.007),(-.003,-.012)],.003),.008,"Music pin")

    for hanging in (False,True):
        if hanging:
            sleeve=[(.108,1.422,.010),(.159,1.391,.002),(.198,1.347,-.007),
                    (.23,1.211,-.013),(.252,1.046,-.018),(.270,.914,.008),(.301,.765,.038)]
            wrist=(.305,.748,.042);palm=(.312,.701,.054)
        else:
            sleeve=[(-.100,1.452,.002),(-.165,1.423,-.001),(-.215,1.358,-.005),
                    (-.254,1.239,.001),(-.282,1.144,.021),(-.302,1.196,.106),(-.327,1.323,.232)]
            wrist=(-.332,1.331,.237);palm=(-.345,1.313,.300)
        sweep("Set-in sleeve with compressed elbow",sleeve,[(.047,.047),(.066,.069),
              (.063,.062),(.051,.054),(.044,.045),(.045,.046),(.039,.041)],
              "Blazer wool",14,3,True)
        before=Vector(sleeve[-2]); cuff=Vector(wrist).lerp(before,.14)
        sweep("Exposed cotton cuff",[cuff,Vector(wrist)],[(.040,.042),(.036,.038)],"Collar cotton",14)
        sweep("Wrist tendon",[wrist,palm],[(.027,.022),(.030,.023)],"Ash skin",12)
        x,y,z=palm
        oval("Palm and metacarpals",x,y,z,.038,.049 if hanging else .019,
             .023 if hanging else .047,"Ash skin",12)
        for finger,(spread,length) in enumerate([(-.029,.086),(-.010,.118),(.010,.110),(.028,.080)]):
            curl=(.016,.003,-.010,.020)[finger]
            if hanging:
                root=Vector((x+spread,y-.022,z+.004))
                knuckle=Vector((x+1.14*spread,y-.025-length*.60,z+.014))
                tip=Vector((x+1.28*spread,y-.024-length,z+.035+curl))
            else:
                root=Vector((x+spread,y+.004,z+.025))
                knuckle=Vector((x+spread*1.44,y+.021+curl,z+.056+length*.23))
                tip=Vector((x+spread*1.61,y-.028-curl*.7,z+.074+length*.30))
            middle=knuckle.lerp(tip,.61);middle.z+=.004
            finger=sweep("Bent piano finger",[root,root.lerp(knuckle,.60),knuckle,middle,tip],
                  [(.0085,.0080),(.0081,.0078),(.0085,.0079),(.0065,.0064),(.0037,.0038)],
                  "Ash skin",8,2)
            if not hanging:finger["pianist_joint"]=3
        side=-1 if hanging else 1
        sweep("Adducted thumb",[(x+side*.021,y+.001,z),(x+side*.047,y-.010,z+.021),
              (x+side*.055,y-.028,z+.033),(x+side*.050,y-.047,z+.046)],
              [(.014,.013),(.011,.011),(.0095,.0085),(.0056,.005)],"Ash skin",10,2)

    neck=sweep("Canted neck",[(.021,1.435,.030),(.033,1.503,.049),
               (.063,1.554,.077),(.084,1.617,.092)],[(.054,.049),(.041,.042),
               (.039,.043),(.052,.056)],"Ash skin",16)
    neck["pianist_joint"]=1
    body=set(tools["collection"].objects)
    def head(p):
        x,y,z=p; yaw=.09; lean=.34
        y+=.012*min(1,max(0,(-.075-y)/.052))
        lateral=x*cos(yaw)+z*sin(yaw)
        return (.098+lateral*cos(lean)+y*sin(lean),1.689-lateral*sin(lean)+y*cos(lean),
                .093+z*cos(yaw)-x*sin(yaw))

    # The front of the skull and the nose are one continuous surface. The
    # transverse profiles locate the jaw angle, zygoma, temples and occiput.
    levels=[(-.128,.014,.048,.029),(-.121,.034,.063,.037),(-.112,.045,.071,.043),
            (-.101,.054,.071,.052),(-.089,.060,.068,.062),(-.080,.063,.068,.071),
            (-.071,.065,.073,.081),(-.066,.066,.077,.086),(-.062,.067,.079,.087),
            (-.058,.068,.079,.089),(-.054,.069,.080,.091),(-.049,.070,.080,.094),
            (-.044,.071,.078,.096),(-.037,.073,.077,.098),(-.030,.074,.077,.099),
            (-.023,.076,.078,.100),(-.016,.079,.080,.101),(-.011,.080,.080,.102),
            (-.006,.081,.081,.104),(.000,.082,.083,.106),(.007,.082,.085,.107),
            (.014,.082,.086,.108),(.021,.081,.087,.110),(.029,.081,.087,.110),
            (.037,.081,.090,.110),(.044,.082,.092,.109),(.053,.082,.093,.107),
            (.066,.081,.093,.104),(.080,.078,.091,.099),(.096,.072,.085,.091),
            (.110,.061,.073,.077),(.122,.044,.049,.054),(.128,.019,.024,.025)]
    def profile(y):
        for j in range(1,len(levels)):
            if y<=levels[j][0]:
                low,high=levels[j-1],levels[j]
                t=max(0,(y-low[0])/(high[0]-low[0]))
                return [a+(b-a)*t for a,b in zip(low[1:],high[1:])]
        return levels[-1][1:]
    def bump(x,y,cx,cy,wx,wy):
        return exp(-((x-cx)/wx)**2-((y-cy)/wy)**2)
    def surface_z(x,y):
        w,z,_=profile(y)
        f=sqrt(max(.002,1-(x/w)**2))
        side=abs(x)
        # Submalar hollows, high bony cheek and infraorbital hollow.
        relief=.010*bump(side,y,.052,-.003,.021,.014)-.013*bump(side,y,.052,-.042,.018,.025)
        relief-=.014*bump(side,y,.036,.018,.024,.015)
        relief+=.009*bump(side,y,.033,.039,.026,.008)
        relief-=.004*bump(side,y,.030,.001,.023,.005)
        # Piriform opening, bridge, tip, alar wings, columella and nostrils.
        relief+=.018*bump(x,y,0,.007,.011,.033)+.028*bump(x,y,.000,-.019,.013,.012)
        relief+=.012*bump(side,y,.014,-.022,.007,.006)-.006*bump(side,y,.010,-.027,.005,.004)
        relief+=.006*bump(x,y,0,-.029,.004,.006)
        relief+=.004*bump(side,y,.005,-.040,.0028,.011)-.0028*bump(x,y,0,-.040,.003,.010)
        relief+=.004*bump(x,y,.004,-.108,.022,.011)-.003*bump(x,y,0,-.082,.024,.006)
        return z*f+relief*min(1,2.8*f)
    def jaw_shift(y):
        return .009*min(1,max(0,(-.048-y)/.075))
    def skin(x,y,d=0):
        return head((x+jaw_shift(y),y,surface_z(x,y)+d))
    sides=64
    mouth_left,mouth_right=-5,5
    below,lower,upper,above=7,8,10,11
    verts=[];faces=[];face_mats={}
    for j,(y,w,front,back) in enumerate(levels):
        for i in range(sides):
            col=i-sides//2
            phi=tau*col/sides
            magnitude=abs(phi)
            phi=(1 if phi>=0 else -1)*(.8*magnitude if magnitude<pi/2 else .4*pi+1.2*(magnitude-pi/2))
            x=w*sin(phi)
            h=y
            if mouth_left<=col<=mouth_right and below-1<=j<=above+1:
                t=col/5;arc=max(0,1-t*t)**.65
                # The jaw hangs lower on one side. Cupid's bow pinches at centre.
                line=-.059+.0027*t-.0016*cos(t*pi*1.14)
                bottom=line-.0066*arc*(1-.28*t)
                top=line+.0042*arc+.0016*arc*exp(-((abs(t)-.28)/.18)**2)
                values={below-1:bottom-.009,above+1:top+.011,below:bottom-.0032*arc-.001,lower:bottom-.0007,
                        lower+1:(bottom+top)*.5,upper:top+.0007,above:top+.0036*arc+.001}
                h=values[j]
            z=surface_z(x,h) if cos(phi)>=0 else cos(phi)*back
            if mouth_left<=col<=mouth_right and j in (lower,upper):
                z+=.0027*max(0,1-(col/5)**2)
            verts.append((x+jaw_shift(h),h,z))
    def add(face,mat=0):
        faces.append(face)
        if mat:face_mats[frozenset(face)]=mat
    add(tuple(reversed(range(sides))))
    for j in range(len(levels)-1):
        for i in range(sides):
            col=i-sides//2
            if lower<=j<upper and mouth_left<=col<mouth_right:continue
            k=(i+1)%sides
            pigment=1 if (j in (below,upper) and mouth_left<=col<mouth_right) else 0
            add((j*sides+i,j*sides+k,(j+1)*sides+k,(j+1)*sides+i),pigment)
    add(tuple((len(levels)-1)*sides+i for i in range(sides)))
    lip=[lower*sides+sides//2+i for i in range(mouth_left,mouth_right+1)]
    lip+=[(lower+1)*sides+sides//2+mouth_right]
    lip+=[upper*sides+sides//2+i for i in range(mouth_right,mouth_left-1,-1)]
    lip+=[(lower+1)*sides+sides//2+mouth_left]
    well=len(verts)
    for index in lip:
        x,y,z=verts[index]
        verts.append((x*.89,-.059+(y+.059)*.89,z-.012))
    for i,a in enumerate(lip):
        k=(i+1)%len(lip)
        add((a,lip[k],well+k,well+i),2)
    add(tuple(well+i for i in range(len(lip))),3)
    used=sorted({i for face in faces for i in face})
    compact={old:new for new,old in enumerate(used)}
    skull=mesh("Sculpted cranium with recessed lips",[head(verts[i]) for i in used],
               [tuple(compact[i] for i in f) for f in faces],"Ash skin")
    for m in ("Chapped lips","Inner lip","Mouth well"):skull.data.materials.append(tools["material"](m))
    # Grade pigment around the eyes, temples and hollow cheeks in the baked palette.
    for step in range(1,9):
        color="".join(f"{round(a+(b-a)*step/9):02x}" for a,b in zip((170,165,169),(116,109,127)))
        name=f"Orbital complexion {step}"
        tools["MATERIALS"][name]=(color,23)
        skull.data.materials.append(tools["material"](name))
    for poly in skull.data.polygons:
        ids=[used[i] for i in poly.vertices]
        poly.material_index=3 if min(ids)>=well else face_mats.get(frozenset(ids),0)
        if not poly.material_index:
            x,y,z=(sum(verts[i][k] for i in ids)/len(ids) for k in range(3))
            if z>.025:
                stain=.86*bump(abs(x),y,.035,.016,.025,.018)
                stain+=.50*bump(abs(x),y,.054,-.034,.023,.025)
                stain+=.24*bump(abs(x),y,.068,.042,.018,.032)
                band=min(8,round(9*stain))
                if band:poly.material_index=3+band
    def facial_loft(label,rings,mat):
        return loft(label,[[skin(x,y,z) for x,y,z in r] for r in rings],mat)
    def disc(label,cx,cy,wx,hy,offset,mat,curvature=0.,segments=16):
        rings=[]
        for scale,d in [(.80,-.006),(1.,offset-.0006),(.80,offset+curvature*.60),(.25,offset+curvature)]:
            rings.append([(cx+wx*scale*cos(i*tau/segments),cy+hy*scale*sin(i*tau/segments),d)
                         for i in range(segments)])
        return facial_loft(label,rings,mat)
    for sign in (-1,1):
        cx=sign*.034; cy=.018+(sign+1)*.0006
        def lid(t,height):
            # Both inner tear ducts are lower than their temporal corners.
            k=sin(pi*t)
            return (sign*(.015+.040*t),cy+.002*(t-.5)+height*k**.8)
        upper_lid=.0074 if sign<0 else .0047
        lower_lid=-.0050 if sign<0 else -.0034
        def rim(t,height):
            x,y=lid(t,height)
            return x,y,.0034+.0025*sin(pi*t)
        # An almond of milky cornea tucked into the socket; the two eyelids
        # overlap the sclera. The iris sits on the curved surface of the eye.
        outline=[rim(k/16,upper_lid) for k in range(17)]
        outline +=[rim(k/16,lower_lid) for k in range(15,0,-1)]
        centre=Vector((cx,cy,.0080))
        rings=[]
        for scale,d in [(.86,-.008),(1.,-.0018),(.68,.001),(.19,.0003)]:
            rings.append([tuple(centre+(Vector(p)-centre)*scale+Vector((0,0,d))) for p in outline])
        facial_loft("Cornea inside eyelid margins",rings,"Clouded eye")
        pupil_x=cx-.0028
        disc("Clouded iris",pupil_x,cy+.0005,.0051,.0049,.0098,"Old iris",.0006,16)
        disc("Deep iris pupil",pupil_x-.0003,cy+.0009,.0027,.0032,.012,"Ink pupil",.0004,16)
        for top in (True,False):
            # A closed, tapered fold with a darker wet lash margin.
            rows=[]
            for k in range(19):
                t=.005+.99*k/18
                x,y,z=rim(t,upper_lid if top else lower_lid)
                thickness=(.0018+.0041*sin(pi*t))*(1 if top else -1)
                rows.append([(x,y,z+.0005),(x,y+thickness*.38,z+.0022),
                             (x,y+thickness*1.25,z-.001),(x,y+thickness*1.80,-.003),
                             (x,y,-.005)])
            eyelid=facial_loft("Folded upper lid" if top else "Tear trough",rows,
                               "Pale eyelid" if top else "Under-eye mauve")
            if top:
                eyelid.data.materials.append(tools["material"]("Lashes"))
                for poly in eyelid.data.polygons:
                    if len(poly.vertices)==4 and all(i%5 in (0,1) for i in poly.vertices):poly.material_index=1
        # A thin brow following the supraorbital shelf, separated from the eyelid.
        brow=[]
        for k in range(14):
            t=k/13;x=sign*(.016+t*.044);y=.035+.008*sin(pi*t)-.002*t
            h=.0012+.0023*sin(pi*t)**.65
            brow.append([(x,y-h,.0016),(x,y,.0027),(x,y+h,.0014),(x,y,-.003)])
        facial_loft("Damp tapered eyebrow",brow,"Lashes")
        disc("Nostril hollow",sign*.010,-.027,.0033,.0019,.0064,"Inner lip",.0003,12)

        # External ear, bowl and rolled helix remain visible in profile.
        ear=[]
        for scale,rise in [(.20,.002),(.61,.004),(1.,.003),(.88,.010),(.59,.008),(.38,.004)]:
            ring=[]
            for i in range(20):
                a=tau*i/20
                ring.append(head((sign*(.074+rise),.003+scale*.027*sin(a),
                                  -.010+scale*(.015*cos(a)+.005*sin(a)))))
            ear.append(ring)
        loft("Auricle and conchal bowl",ear,"Ash skin")


    # A scalp volume with a visible off-centre part. The front hem recedes at
    # the exposed eye, while the opposite side follows the malar plane.
    def hair_point(angle,t,outer=0.):
        sa,ca=sin(angle),cos(angle)
        fringe=max(0,ca)**3
        hem=-.150+.225*fringe+.072*max(0,-sa)*fringe-.072*max(0,sa)*fringe
        hem+=.006*sin(5*angle+.6)+.004*sin(11*angle)
        # First part is a cranium-conforming dome, below that the damp locks
        # hang close to the cheeks and slightly forward at the nape.
        y=.148+(hem-.148)*t**1.22
        if y>.020:
            radius=sqrt(max(.003,1-((y-.020)/.129)**2))
            w=.100*radius;d=(.123+.016*max(0,ca))*radius
        else:
            q=min(1,(.02-y)/.19)
            w=.100+q*.005;d=.123+.016*max(0,ca)-q*.008
        ridges=.0020*sin(17*angle-2.1*t+.45*sin(3*angle))+.0012*cos(27*angle+3*t)
        scale=max(.12,min(1,t*4))
        w+=scale*ridges+outer;d+=scale*ridges+outer
        return (w*sa-.012*(1-t)**2+.007*sa*t*t,y,-.011+d*ca+.011*t*t)
    sections=(.008,.062,.13,.21,.29,.37,.46,.55,.66,.78,.90,1.)
    n=38
    rings=[[head(hair_point(tau*i/n,t)) for i in range(n)] for t in sections]
    # A narrow turned-under opening prevents a cap cutting across the cheeks.
    inner=[[head(hair_point(tau*i/n,t,-.009)) for i in range(n)] for t in (1.,.72,.45,.23)]
    hverts=sum(rings+inner,[])
    hfaces=[tuple(reversed(range(n)))]
    for j in range(len(rings)+len(inner)-1):
        for i in range(n):
            k=(i+1)%n;off=j*n
            hfaces.append((off+i,off+k,off+n+k,off+n+i))
    centre=len(hverts);hverts.append(head((0,.114,-.018)))
    last=(len(rings)+len(inner)-1)*n
    for i in range(n):hfaces.append((last+i,last+(i+1)%n,centre))
    mesh("Parted scalp and nape undergrowth",hverts,hfaces,"Soot-black hair")

    # Ribbon-shaped locks sit partly beneath the scalp. Their wavy guides
    # split near the jaw, with tapered ends that break up the bouffant outline.
    for k in range(20):
        a=(k+.43)*tau/20
        final=a if a<pi else a-tau
        flank=abs(sin(a));front=max(0,cos(a))
        length=.018+.027*(.5+.5*cos(k*2.26))+.020*flank
        if front>.55 and sin(a)<0:length*=.15
        rings=[]
        for j in range(10):
            t=j/9
            travel=.11+.89*t
            ang=final+.35*(1-t)*sin(a+.57)+.105*sin(pi*t)*sin(2*a)+.045*sin(2*pi*t+k)
            stand_off=.0015+.0020*sin(k*.77)
            if k in (2,18):stand_off+=.0027
            px,py,pz=hair_point(ang,travel,stand_off)
            fall=max(0,(t-.59)/.41)**1.8
            py-=length*fall
            px+=.007*sin(k+1.6*t)*fall;pz+=.012*sin(a+.8)*fall
            width=(.010+.004*flank)*(.25+.75*sin(pi*t)**.65)*(1-.78*t**4)
            depth=.0026+.0037*sin(pi*t)
            if j==9:depth=.0015
            tangent=Vector((cos(ang),.08*sin(k*.7),-sin(ang)))
            radial=Vector((sin(ang),.08,cos(ang)))
            c=Vector((px,py,pz))
            rings.append([head(c+width*cos(i*tau/6)*tangent+depth*sin(i*tau/6)*radial) for i in range(6)])
        loft("Separated wet lock",rings,"Hair ribbons" if k%5==1 else "Wet locks")

    # Three strands have sprung loose across one cheek. The roots lead to
    # the part rather than appearing to grow from the sides of the face.
    for k in range(3):
        track=[(-.007+k*.015,.113,.071+k*.002),(.017+k*.014,.084,.106),
               (.044+k*.014,.048,.108-k*.004),(.052+k*.013,.002,.094-k*.005),
               (.048+k*.014,-.034,.098-k*.006),(.040+k*.016,-.077-k*.005,.093-k*.006),
               (.031+k*.017,-.098-k*.014,.086-k*.006)]
        sweep("Loose temple strand",[head(p) for p in track],[(.0026,.004),(.0048,.005),
              (.0058,.005),(.0047,.004),(.0033,.0035),(.0020,.0020),(.0009,.001)],
              "Wet locks" if k!=1 else "Hair ribbons",6,2)
    for part in set(tools["collection"].objects)-body:
        part["pianist_joint"]=2
    for part in tools["collection"].objects:
        if part.type!="MESH":continue
        # Keep garment folds, hard buttons and badge embroidery sharply edged.
        mat=part.data.materials[0].name
        organic=mat in ("Ash skin","Lashes","Pale eyelid","Under-eye mauve","Clouded eye","Old iris",
                        "Ink pupil","Inner lip","Ink stockings","Loafer leather","Soot-black hair",
                        "Wet locks","Hair ribbons")
        if organic or part.name.startswith(("Set-in sleeve","Fitted single","Pressed knife","Palm","Collar stand")):
            for poly in part.data.polygons:
                poly.use_smooth=True
