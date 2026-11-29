"""A posed school accompanist, sculpted in local game metres (Y up, +Z forward)."""
from math import cos, exp, pi, sin, sqrt, tau
from mathutils import Vector
from make_uniform import jacket


def pianist(tools):
    tools["asset"]("pianist",6.)
    materials={
        "Ink stockings":("53565b",25),"Polished saddle":("4a4545",28),
        "Graphite serge":("575963",25),"Shadow check":("50515b",25),"Slate yarn":("646670",25),
        "Crossed yarn":("70717a",25),"Oxblood thread":("63585f",25),"Skirt lining":("34363f",25),
        "Loafer leather":("383a39",28),"Sole":("292b2d",28),"Ash skin":("aaa5a9",23),
        "Under-eye mauve":("817683",23),"Pale eyelid":("aaa0a4",23),"Chapped lips":("87777f",23),
        "Inner lip":("403942",23),"Mouth well":("211e26",23),"Vellum enamel":("a5a093",27),
        "Lashes":("474147",24),"Clouded eye":("b4bdc2",22),"Old iris":("909790",22),
        "Ink pupil":("303036",22),"Soot-black hair":("25292c",24),"Hair ribbons":("33363a",24),
        "Wet locks":("292b2e",24),
    }
    tools["MATERIALS"].update(materials)
    loft,mesh,oval,profiles=tools["loft"],tools["mesh"],tools["oval"],tools["profiles"]

    def sweep(name,controls,widths,mat,sides=10,samples=3):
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
            v=direction.cross(u)
            ring=[]
            for k in range(sides):
                angle=tau*k/sides
                ring.append(tuple(c+(w*cos(angle)*u+h*sin(angle)*v)))
            rings.append(ring)
        return loft(name,rings,mat)

    # A low stacked heel, welt and saddle give the school shoes a readable
    # profile even when only one foot has stepped into the light.
    for sign in (-1,1):
        x=sign*.080
        z=-.067 if sign<0 else .045
        angle=sign*(.14 if sign<0 else .085)
        def foot(s,h,t):
            return (x+s*cos(angle)+t*sin(angle),h,z+t*cos(angle)-s*sin(angle))
        # Width, instep height and medial toe offset along the shoemaker's last.
        last=[(-.082,.019,.058,0),(-.076,.034,.084,0),(-.054,.039,.091,0),
              (-.024,.038,.097,0),(-.017,.038,.099,0),(.015,.038,.102,0),
              (.037,.040,.094,-.001*sign),(.043,.041,.091,-.002*sign),
              (.046,.042,.089,-.002*sign),(.065,.045,.080,-.003*sign),
              (.068,.046,.078,-.004*sign),(.099,.049,.064,-.004*sign),
              (.133,.047,.053,-.005*sign),(.156,.036,.048,-.007*sign),
              (.164,.019,.041,-.008*sign),(.165,.009,.036,-.008*sign)]
        section=[(-.97,.03),(-1,.26),(-.92,.51),(-.74,.76),(-.42,.93),(0,1),
                 (.42,.93),(.74,.76),(.92,.51),(1,.26),(.97,.03)]
        rings=[]
        for t,w,top,b in last:
            arch=.015 if -.020<t<.031 else .001
            saddle=.004 if .045<t<.067 else 0
            leather=[foot(b+s*w,.026+(top-.026)*h+saddle*h,t) for s,h in section]
            # From the vamp, around the welt, across the outsole and back to the vamp.
            sole=[foot(b+s*(w+extra),h,t) for s,extra,h in
                  ((1,.002,.026),(1,.003,.019),(1,.000,arch),
                   (-1,.000,arch),(-1,.003,.019),(-1,.002,.026))]
            rings.append(leather+sole)
        shoe=loft("Leather saddle loafer with stacked heel",rings,"Sole")
        for name in ("Loafer leather","Polished saddle"):
            shoe.data.materials.append(tools["material"](name))
        size=len(rings[0])
        for face in shoe.data.polygons:
            if len(face.vertices)!=4:continue
            row=min(face.vertices)//size
            cols={i%size for i in face.vertices}
            side=size-1 if cols=={0,size-1} else min(cols)
            if side<len(section)-1:
                face.material_index=2 if .043<=last[row][0]<.068 and 0<side<9 else 1
                face.use_smooth=True
        profiles("Fine rib stocking",[(x,.063,z-.024,.030,.035),(x,.106,z-.017,.030,.037),
                 (x+sign*.003,.154,z-.018,.029,.038),(x+sign*.008,.215,z-.024,.033,.043),
                 (x+sign*.014,.300,z-.037,.045,.053),(x+sign*.013,.351,z-.033,.048,.055),
                 (x+sign*.010,.408,z-.012,.042,.047),(x+sign*.005,.469,z+.007,.039,.043),
                 (x+sign*.004,.512,z+.010,.045,.047),(x,.583,z-.002,.050,.054),
                 (x,.66,z-.006,.049,.051)],"Ink stockings",16)

    # Each pleat has an outer blade and a return folded under the next one.
    # Lay the overcheck into the same panels so it bends into their recesses.
    cut=[(.000,-.68),(.090,-.28),(.240,.38),(.315,.47),(.720,.76),
         (.790,.81),(.955,1),(.785,-.83)]
    tiers=[(.522,.008),(.514,.002)]
    for y in (.522,.577,.632,.687,.742,.797,.852,.907,.962):
        tiers.extend((h,0.) for h in (y,y+.0045,y+.013,y+.015))
    tiers.extend([(1.008,0.),(1.025,0.)])
    pleats=12;steps=len(cut);sides=pleats*steps;skirt=[]
    for h,hem_return in tiers:
        u=max(0.,min(1.,(h-.514)/.51))
        tuck=max(0.,min(1.,(h-.862)/.076))
        tuck=tuck*tuck*(3-2*tuck)
        rx=.210-.069*u-.016*tuck;rz=.146-.045*u-.014*tuck
        fullness=(1-u**1.25)*.0135+.0006
        fall=max(0,1-u)
        ring=[]
        for i in range(pleats):
            for station,(phase,fold) in enumerate(cut):
                # At the stitched hip the pleat lies flat and has no return.
                phase+=(station/steps-phase)*tuck
                a=tau*(i+phase)/pleats+.125+.036*fall
                ripple=fall*(.004*cos(3*a+.29)+.002*sin(5*a-.8))
                radius=fullness*fold+ripple-hem_return
                hem=fall**1.6*(.009*cos(a-.34)+.004*sin(3*a))
                ring.append((-.016+(rx+radius)*cos(a),h+hem,
                             -.003+(rz+radius)*sin(a)+.008*fall*cos(a-.8)))
        skirt.append(ring)
    # Return the fabric inside the hem. From below, the skirt has a lining
    # around the legs and an open waistband under the jacket.
    outside_rows=len(skirt)
    for row in (outside_rows-1, outside_rows-5, 24, 12, 5):
        inner=[]
        for col,(x,h,z) in enumerate(skirt[row]):
            # A separate smooth bias lining hangs inside the pleat returns.
            a=tau*col/sides+.125+.036*max(0,1-(h-.514)/.51)
            u=max(0.,min(1.,(h-.514)/.51))
            tuck_in=max(0.,min(1.,(h-.862)/.076))
            tuck_in=tuck_in*tuck_in*(3-2*tuck_in)
            inner.append((-.016+(.188-.064*u-.016*tuck_in)*cos(a),h,
                          -.003+(.122-.034*u-.014*tuck_in)*sin(a)))
        skirt.append(inner)
    faces=[]
    for row in range(len(skirt)):
        lower=row*sides;upper=(row+1)%len(skirt)*sides
        for col in range(sides):
            following=(col+1)%sides
            faces.append((lower+col,upper+col,upper+following,lower+following))
    wool=mesh("School skirt with pressed knife pleats",[p for ring in skirt for p in ring],faces,"Graphite serge")
    checks=["Shadow check","Slate yarn","Crossed yarn","Oxblood thread","Skirt lining"]
    for name in checks:
        wool.data.materials.append(tools["material"](name))
    for face in wool.data.polygons:
        rows={v//sides for v in face.vertices}
        if max(rows)>=outside_rows:
            face.material_index=5
            continue
        lo=min(rows)
        cols={v%sides for v in face.vertices}
        col=sides-1 if cols=={0,sides-1} else min(cols)
        blade=col%steps
        band=(lo-2)%4 if 2<=lo<len(tiers)-3 else -1
        if blade==2 or band==0:
            shade=3 if blade==2 and band==0 else 2
        elif band==2 or blade==4:
            shade=4
        elif (col//steps)%2==0 and blade<4:
            shade=1
        else:
            shade=0
        face.material_index=shade
        # A pressed lip needs a sharp normal at the turn-under.
        face.use_smooth=blade<6 and lo>0
    for hanging,wrist,palm in jacket(tools):
        sweep("Wrist tendon",[wrist,palm],[(.027,.022),(.030,.023)],"Ash skin",12)
        x,y,z=palm
        oval("Palm and metacarpals",x,y,z,.038,.049 if hanging else .019,
             .023 if hanging else .047,"Ash skin",12)
        for finger,(spread,length) in enumerate([(-.029,.086),(-.010,.118),(.010,.110),(.028,.080)]):
            if hanging:
                root=Vector((x+spread,y-.022,z+.004))
                knuckle=Vector((x+1.12*spread,y-.025-length*.59,z+.008))
                tip=Vector((x+1.26*spread,y-.024-length,z+(.035,.012,.019,.046)[finger]))
            else:
                root=Vector((x+spread,y+.004,z+.025))
                knuckle=Vector((x+spread*1.64,y+(.029,.041,.037,.052)[finger],
                                z+(.064,.091,.087,.065)[finger]))
                tip=Vector((x+spread*(2.28,2.18,2.48,2.25)[finger],
                            y+(-.045,-.065,-.023,-.049)[finger],
                            z+(.087,.111,.136,.078)[finger]))
            middle=knuckle.lerp(tip,.62)
            middle.z+=.002 if hanging else .013
            finger=sweep("Bent piano finger",[root,root.lerp(knuckle,.60),knuckle,middle,tip],
                  [(.0085,.0080),(.0081,.0078),(.0085,.0079),(.0065,.0064),(.0037,.0038)],
                  "Ash skin",8,2)
            if not hanging:finger["pianist_joint"]=3
        side=-1 if hanging else 1
        sweep("Adducted thumb",[(x+side*.021,y+.001,z),(x+side*.047,y-.010,z+.021),
              (x+side*.055,y-.028,z+.033),(x+side*.050,y-.047,z+.046)],
              [(.014,.013),(.011,.011),(.0095,.0085),(.0056,.005)],"Ash skin",10,2)

    # The cervical spine meets the skull at the nape. Keep the throat behind
    # the oral cavity, including when the head is turned at the upper joint.
    neck=sweep("Canted neck",[(.021,1.435,.030),(.033,1.503,.044),
               (.059,1.554,.049),(.082,1.617,.046)],[(.054,.049),(.041,.040),
               (.039,.038),(.045,.038)],"Ash skin",16)
    neck["pianist_joint"]=1
    body=set(tools["collection"].objects)
    def lip_height(t):
        return -.059+.003*t+.004*t*abs(t)-.002*cos(t*pi*1.14)
    def head(p,articulate=False):
        x,y,z=p; yaw=.09; lean=.42
        if articulate:
            # Open at the first molars. The left mandibular hinge has slipped:
            # the lower lip hangs more on that side, while the upper teeth stay put.
            t=max(-1,min(1,x/.031))
            lip_line=lip_height(t)
            opening=max(0,min(1,(lip_line+.0015-y)/.0083))
            opening*=opening*(3-2*opening)
            hinge=max(0,min(1,(z+.044)/.091))
            hinge*=hinge*(3-2*hinge)
            drag=opening*hinge
            x+=.015*drag
            # The mouth corners remain tethered to the cheek when the chin falls.
            corner=.58*t*t*exp(-((y+.058)/.020)**2)
            y-=(.038-.013*t)*drag*(1-corner)
            z-=(.010+.005*t)*drag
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
        relief=.013*bump(side,y,.052,-.003,.023,.012)-.020*bump(side,y,.052,-.042,.020,.028)
        relief-=(.021 if x<0 else .016)*bump(side,y,.036,.018,.026,.019)
        relief+=.011*bump(side,y,.033,.039,.027,.008)
        relief-=.008*bump(side,y,.068,.051,.014,.032)
        # A tendon pulls from the open corner toward the zygoma.
        relief+=.0037*bump(side+.23*y,y,.032,-.043,.006,.021)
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
        return head((x+jaw_shift(y),y,surface_z(x,y)+d),True)
    sides=64
    mouth_left,mouth_right=-6,6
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
                t=col/6;arc=max(0,1-t*t)**.65
                # The jaw hangs lower on one side. Cupid's bow pinches at centre.
                line=lip_height(t)
                bottom=line-.0066*arc*(1-.28*t)
                top=line+.0042*arc+.0016*arc*exp(-((abs(t)-.28)/.18)**2)
                values={below-1:bottom-.009,above+1:top+.011,below:bottom-.0032*arc-.001,lower:bottom-.0007,
                        lower+1:(bottom+top)*.5,upper:top+.0007,above:top+.0036*arc+.001}
                h=max(levels[below-2][0]+.001,min(levels[above+2][0]-.001,values[j]))
            z=surface_z(x,h) if cos(phi)>=0 else cos(phi)*back
            if mouth_left<=col<=mouth_right and j in (lower,upper):
                z+=.0027*max(0,1-(col/6)**2)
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
        # The inner floor continues backwards from the lower rim at full height.
        # A compressed inner ring would rise like a shelf once the jaw opens.
        verts.append((x*.90,y+(-.0012 if index//sides==lower else 0.),z-.035))
    for i,a in enumerate(lip):
        k=(i+1)%len(lip)
        add((a,lip[k],well+k,well+i),2)
    add(tuple(well+i for i in range(len(lip))),3)
    used=sorted({i for face in faces for i in face})
    compact={old:new for new,old in enumerate(used)}
    skull=mesh("Cranium and slipped mandible",[head(verts[i],True) for i in used],
               [tuple(compact[i] for i in f) for f in faces],"Ash skin")
    for m in ("Chapped lips","Inner lip","Mouth well"):skull.data.materials.append(tools["material"](m))
    # Grade pigment around the eyes, temples and hollow cheeks in the baked palette.
    for step in range(1,17):
        color="".join(f"{round(a+(b-a)*step/17):02x}" for a,b in zip((170,165,169),(81,80,92)))
        name=f"Orbital complexion {step}"
        tools["MATERIALS"][name]=(color,23)
        skull.data.materials.append(tools["material"](name))
    for poly in skull.data.polygons:
        ids=[used[i] for i in poly.vertices]
        poly.material_index=3 if min(ids)>=well else face_mats.get(frozenset(ids),0)
        if not poly.material_index:
            x,y,z=(sum(verts[i][k] for i in ids)/len(ids) for k in range(3))
            if z>.025:
                stain=.89*bump(abs(x),y,.035,.012,.028,.022)
                stain+=.51*bump(abs(x),y,.053,-.035,.022,.027)
                stain+=.24*bump(abs(x),y,.068,.042,.018,.032)
                stain+=.30*bump(abs(x),y,.032,-.061,.012,.024)
                band=min(16,round(17*stain))
                if band:poly.material_index=3+band
    last_tone=max(poly.material_index for poly in skull.data.polygons)
    while len(skull.data.materials)>last_tone+1:
        skull.data.materials.pop(index=len(skull.data.materials)-1)
    def facial_loft(label,rings,mat):
        return loft(label,[[skin(x,y,z) for x,y,z in r] for r in rings],mat)
    def disc(label,cx,cy,wx,hy,offset,mat,curvature=0.,segments=16):
        rings=[]
        for scale,d in [(.80,-.006),(1.,offset-.0006),(.80,offset+curvature*.60),(.25,offset+curvature)]:
            rings.append([(cx+wx*scale*cos(i*tau/segments),cy+hy*scale*sin(i*tau/segments),d)
                         for i in range(segments)])
        return facial_loft(label,rings,mat)
    # The ends of four upper incisors just catch the light at the lip. Their
    # roots enter the upper mouth wall; the mandible opens independently.
    for cx,tooth_width,drop in [(-.015,.0037,.0040),(-.0075,.0041,.0065),
                                (.0007,.0041,.0058),(.0083,.0035,.0030)]:
        t=cx/.031
        lip_y=lip_height(t)+.0042*max(0,1-t*t)
        tooth=[]
        for height,width,depth,back in [(lip_y+.005,.72,.0028,.008),
                                        (lip_y+.001,1.,.0034,.006),
                                        (lip_y-drop+.002,.93,.0022,.0058),
                                        (lip_y-drop,.57,.0014,.0062)]:
            tooth.append([head((cx+width*tooth_width*cos(i*tau/10),height+.0007*cos(i*tau/10),
                          surface_z(cx,lip_y)-back+depth*sin(i*tau/10))) for i in range(10)])
        loft("Upper incisor seated in maxilla",tooth,"Vellum enamel")
    anchor=next(o for o in tools["collection"].objects if o.type=="EMPTY")
    gaze_parts=[]
    for sign in (-1,1):
        exposed=sign<0
        cx=sign*.034; cy=.0195 if exposed else .0145
        def lid(t,height):
            # Both inner tear ducts are lower than their temporal corners.
            k=sin(pi*t)
            tilt=.004 if exposed else -.005
            return (sign*(.014+.042*t),cy+tilt*(t-.5)+height*k**.72)
        upper_lid=.0137 if exposed else .0028
        lower_lid=-.0088 if exposed else -.0046
        radius=.0235
        centre_z=surface_z(cx,cy)-.0058
        def globe_z(x,y,layer=0):
            return centre_z+sqrt(max(.000006,(radius+layer)**2-(x-cx)**2-(y-cy)**2))
        def rim(t,height):
            x,y=lid(t,height)
            return x,y,globe_z(x,y)+.0005-surface_z(x,y)
        # All visible eye layers follow concentric spheres. The irises can pivot
        # under their lids without passing under the surface of the static eye.
        outline=[rim(k/16,upper_lid) for k in range(17)]
        outline +=[rim(k/16,lower_lid) for k in range(15,0,-1)]
        rings=[]
        for scale,back in [(.91,.014),(1.018,.0006),(.80,0.),(.60,0.),(.42,0.),(.23,0.),(.09,0.)]:
            ring=[]
            for x,y,_ in outline:
                px=cx+(x-cx)*scale;py=cy+(y-cy)*scale
                ring.append(head((px,py,globe_z(px,py)-back)))
            rings.append(ring)
        loft("Cornea inside eyelid margins",rings,"Clouded eye")
        pupil_x=cx+(.0018 if exposed else -.0025);pupil_y=cy+(.002 if exposed else -.0015)
        def iris_cap(name,rx,ry,layer,mat):
            rings=[]
            for scale,depth in [(.79,-.002),(1.,layer),(.69,layer),(.32,layer)]:
                ring=[]
                for i in range(24):
                    x=pupil_x+rx*scale*cos(i*tau/24);y=pupil_y+ry*scale*sin(i*tau/24)
                    ring.append(head((x,y,globe_z(x,y,depth))))
                rings.append(ring)
            return loft(name,rings,mat)
        iris=iris_cap("Fixed pallid iris",.0052,.0053,.00115,"Old iris")
        pupil=iris_cap("Pinprick pupil",.0021,.0023,.00225,"Ink pupil")
        gaze_parts.extend([(iris,4 if exposed else 5),(pupil,4 if exposed else 5)])
        anchor["gaze_near_pivot" if exposed else "gaze_far_pivot"]=head((cx,cy,centre_z))
        for top in (True,False):
            # A closed, tapered fold with a darker wet lash margin.
            rows=[]
            for k in range(19):
                t=.005+.99*k/18
                x,y,z=rim(t,upper_lid if top else lower_lid)
                thickness=(.0018+.0041*sin(pi*t))*(1 if top else -1)
                # Lids fold from their raised margin into the surrounding skin.
                # At the canthi, the sphere is already behind the face.
                margin=max(.0017,z+.0012)
                rows.append([(x,y,margin),(x,y+thickness*.38,margin+.0018),
                             (x,y+thickness*1.12,.47*margin+.0010),
                             (x,y+thickness*1.74,-.002),
                             (x,y+thickness*.96,-.008),(x,y+thickness*.13,-.010)])
            eyelid=facial_loft("Folded upper lid" if top else "Tear trough",rows,
                               "Pale eyelid" if top else "Under-eye mauve")
            if top:
                eyelid.data.materials.append(tools["material"]("Lashes"))
                for poly in eyelid.data.polygons:
                    if len(poly.vertices)==4 and all(i%6 in (0,1) for i in poly.vertices):poly.material_index=1
        # A thin brow following the supraorbital shelf, separated from the eyelid.
        brow=[]
        for k in range(14):
            t=k/13;x=sign*(.016+t*.044)
            y=(.043+.010*sin(pi*t)-.008*t) if exposed else (.034+.004*sin(pi*t)-.013*t)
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
        if k==0:
            track[2:]=[(.034,.048,.103),(.030,.006,.099),(.032,-.029,.109),
                       (.040,-.082,.093),(.030,-.128,.078)]
        sweep("Loose temple strand",[head(p) for p in track],[(.0026,.004),(.0048,.005),
              (.0058,.005),(.0047,.004),(.0033,.0035),(.0020,.0020),(.0009,.001)],
              "Wet locks" if k!=1 else "Hair ribbons",6,2)
    for part in set(tools["collection"].objects)-body:
        part["pianist_joint"]=2
    for part,joint in gaze_parts:
        part["pianist_joint"]=joint
    for part in tools["collection"].objects:
        if part.type!="MESH":continue
        # Keep garment folds, hard buttons and badge embroidery sharply edged.
        mat=part.data.materials[0].name
        organic=mat in ("Ash skin","Lashes","Pale eyelid","Under-eye mauve","Clouded eye","Old iris",
                        "Ink pupil","Inner lip","Ink stockings","Loafer leather","Soot-black hair",
                        "Wet locks","Hair ribbons")
        if organic:
            for poly in part.data.polygons:
                poly.use_smooth=True
