"""A posed school accompanist, sculpted in local game metres (Y up, +Z forward)."""
from math import cos, exp, pi, sin, sqrt, tau
from mathutils import Vector
from make_uniform import cardigan
from make_pianist_hair import groom


def pianist(tools):
    tools["asset"]("pianist",6.)
    materials={
        "Tailored graphite":("383940",25),"Folded cuff":("45444b",25),
        "Black belt":("332f2e",28),"Boot welt":("4a4140",28),
        "Tarnished buckle":("af9264",29),"Leg complexion":("b1a09b",23),
        "Boot leather":("383a39",28),"Sole":("292b2d",28),"Ash skin":("b9a59d",23),
        "Under-eye mauve":("817683",23),"Pale eyelid":("826c70",23),"Chapped lips":("5a2a33",23),
        "Inner lip":("403942",23),"Mouth well":("211e26",23),"Vellum enamel":("a5a093",27),
        "Limbal shadow":("54474a",22),
        "Lashes":("372327",24),"Clouded eye":("72676a",22),"Old iris":("a6a2a3",22),
        "Ink pupil":("20191c",22),"Soot-black hair":("25292c",24),"Hair ribbons":("33363a",24),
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

    # Ankle boots built around the last, welt and sole.
    for sign in (-1,1):
        x=sign*.163
        z=-.018 if sign<0 else .006
        angle=sign*(.14 if sign<0 else .085)
        def foot(s,h,t):
            return (x+s*cos(angle)+t*sin(angle),h*1.16,z+t*cos(angle)-s*sin(angle))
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
        shoe=loft("Leather ankle boot with stacked heel",rings,"Sole")
        for name in ("Boot leather","Boot welt"):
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
        def sectioned(name,rows,mat,n=18):
            obj=profiles(name,rows,mat,n)
            for face in obj.data.polygons:
                face.use_smooth=len(face.vertices)==4
            return obj
        sectioned("Fitted ankle boot shaft",[(x,.052,z-.019,.037,.058),(x,.080,z-.018,.041,.065),
            (x,.102,z-.013,.039,.055),(x,.126,z-.016,.035,.047),(x,.148,z-.018,.036,.045),
            (x,.212,z-.019,.039,.045),(x,.224,z-.019,.041,.048)],"Boot leather")
        sectioned("Boot top binding",[(x,.216,z-.019,.04,.048),(x,.22,z-.019,.042,.05),
            (x,.23,z-.019,.042,.05),(x,.234,z-.019,.037,.044)],"Boot welt")
        oval("Zip pull",x+sign*.041,.201,z-.022,.003,.018,.006,"Tarnished buckle",8)
        leg=[(.204,.032,.038,-.017),(.245,.034,.042,-.021),(.312,.038,.051,-.028),
             (.407,.052,.062,-.027),(.458,.058,.07,-.022),(.506,.054,.066,-.011),
             (.55,.053,.059,.004),(.58,.055,.062,.012),(.609,.058,.066,.013),
             (.639,.063,.067,.009),(.716,.074,.082,.002),(.801,.091,.096,-.004),
             (.852,.097,.104,-.004),(.892,.101,.106,-.002),(.916,.1,.106,0)]
        def thigh(h):
            return sign*(.163-.061*min(1,max(0,(h-.224)/.622)))+.005*exp(-((h-.55)/.12)**2)
        sectioned("Calf, patella and thigh",[(thigh(h),h,z*min(1,(1.046-h)/.51)+a,r,d)
            for h,r,d,a in leg],"Leg complexion",24)
        # Split the trouser leg at the inseam. At the hip it becomes half
        # of one ellipse, with the inner return forming a flat centre seam.
        rows=[]
        for h,w,d,b,mix in [(.839,.104,.115,0,0),(.857,.106,.118,.001,0),
               (.874,.105,.120,.002,0),(.905,.105,.129,.001,.24),(.929,.104,.135,.001,.65),
               (.961,.102,.139,.001,1),(.996,.096,.137,.003,1),(1.029,.09,.132,.004,1),
               (1.054,.084,.122,.006,1),(1.076,.079,.115,.008,1)]:
            ring=[]
            for i in range(32):
                a=(i-3)*tau/32
                v=min(pi,i*pi/22)
                outer=i<=22
                s=sin(v) if outer else 0.
                t=cos(v) if outer else -cos((i-22)*pi/10)
                bias=-.002+sign*.0008
                px=(1-mix)*(thigh(h)+sign*w*sin(a)) + mix*(bias+sign*w*2*s)
                pz=b+(1-mix)*(z*max(0,(1.046-h)/.51)+d*cos(a))+mix*d*t
                pz+=.0027*sin(6*a+1.9*h)*sin(21*h)
                ring.append((px,h+.006*sin(a)*max(0,(.926-h)/.1),pz))
            rows.append(ring)
        shorts=loft("Tailored shorts, pressed centre seam",rows,"Tailored graphite")
        shorts.data.materials.append(tools["material"]("Folded cuff"))
        for face in shorts.data.polygons:
            face.use_smooth=len(face.vertices)==4
            if max(face.vertices)<64:face.material_index=1
    sectioned("Leather belt", [(-.002,1.041,.006,.179,.133),(-.002,1.046,.006,.178,.133),
        (-.002,1.082,.008,.163,.126),(-.002,1.088,.008,.161,.123)],"Black belt",40)
    for a in (-2.6,-1.5,-.58,.58,1.5,2.6):
        sweep("Belt keeper", [(-.002+w*sin(a),y,.006+d*cos(a)) for y,w,d in
              [(1.035,.173,.122),(1.047,.181,.134),(1.082,.166,.127),(1.094,.147,.11)]],
              [(.008,.005)]*4,"Folded cuff",6,2)
    for h in (1.048,1.078):
        sweep("Brass frame", [(-.019,h,.14),(.019,h,.14)],[(.002,.002)]*2,"Tarnished buckle",8,1)
    for x in (-.019,.019):
        sweep("Brass post", [(x,1.048,.14),(x,1.078,.14)],[(.002,.002)]*2,"Tarnished buckle",8,1)
    for hanging,wrist,palm in cardigan(tools):
        sweep("Wrist tendon",[wrist,palm],[(.027,.022),(.028,.019)],"Ash skin",12)
        x,y,z=palm
        oval("Palm and metacarpals",x,y,z,.036,.053 if hanging else .021,
             .023 if hanging else .047,"Ash skin",12)
        for finger,(spread,length) in enumerate([(-.029,.086),(-.010,.118),(.010,.110),(.028,.080)]):
            if hanging:
                root=Vector((x+spread+.006,y-.022,z+.004))
                knuckle=Vector((x+1.08*spread+.017,y-.018-length*.53,z+.008))
                tip=Vector((x+1.12*spread+.004,y-.018-length*.84,z+(.035,.012,.019,.046)[finger]))
            else:
                root=Vector((x+spread,y+.004,z+.025))
                knuckle=Vector((x+spread*1.32-.014,y+(.003,.009,.01,.016)[finger],
                                z+(.057,.079,.073,.059)[finger]))
                tip=Vector((x-.025+spread*(1.95,1.94,2.1,1.89)[finger],
                            y+(-.041,-.061,-.039,-.052)[finger],
                            z+(.084,.105,.116,.084)[finger]))
            middle=knuckle.lerp(tip,.62)
            middle.z+=.002 if hanging else .013
            finger=sweep("Bent piano finger",[root,root.lerp(knuckle,.60),knuckle,middle,tip],
                  [(.0094,.0090),(.0081,.0078),(.0085,.0079),(.0065,.0064),(.0048,.0048)],
                  "Ash skin",8,2)
            if not hanging:finger["pianist_joint"]=3
        side=-1 if hanging else 1
        sweep("Adducted thumb",[(x+side*.021,y+.001,z),(x+side*.047,y-.010,z+.021),
              (x+side*.055,y-.028,z+.033),(x+side*.050,y-.047,z+.046)],
              [(.014,.013),(.011,.011),(.0095,.0085),(.0056,.005)],"Ash skin",10,2)

    # The cervical spine meets the skull at the nape. Keep the throat behind
    # the oral cavity, including when the head is turned at the upper joint.
    neck=sweep("Sternomastoid and nape",[(.006,1.441,.026),(.004,1.482,.036),
               (-.008,1.533,.041),(-.034,1.581,.048)],[(.061,.055),(.053,.047),
               (.046,.044),(.052,.044)],"Ash skin",22)
    neck["pianist_joint"]=1
    body=set(tools["collection"].objects)
    def lip_height(t):
        return -.0568+.0007*t-.0029*t*t-.0015*cos(t*pi*1.24)
    def head(p,articulate=False):
        # Local origin is the midpoint of the eye line. The tilt goes
        # towards the raised hand; only its dynamic component is animated.
        x,y,z=p
        lean=-.396
        chin=max(0,min(1,(-.055-y)/.065))
        x=x*(1-.105*chin)
        y=(y-.019)*(.978-.209*chin)
        if articulate and y<-.08:
            z-=.003*chin
        return (-.041+x*cos(lean)+y*sin(lean),1.616-x*sin(lean)+y*cos(lean),.079+z)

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
        relief=.004*bump(side,y,.052,-.003,.023,.012)-.003*bump(side,y,.052,-.042,.020,.028)
        relief-=(.012 if x<0 else .011)*bump(side,y,.036,.018,.026,.019)
        relief+=.0035*bump(side,y,.033,.039,.027,.008)
        relief-=.008*bump(side,y,.068,.051,.014,.032)
        # A tendon pulls from the open corner toward the zygoma.
        relief+=.0011*bump(side+.23*y,y,.032,-.043,.006,.021)
        relief-=.004*bump(side,y,.030,.001,.023,.005)
        # Piriform opening, bridge, tip, alar wings, columella and nostrils.
        relief+=.008*bump(x,y,0,.007,.012,.033)+.016*bump(x,y,.000,-.019,.013,.012)
        relief+=.004*bump(x,y,0,-.052,.021,.005)+.0044*bump(x,y,0,-.065,.022,.005)
        relief+=.012*bump(side,y,.014,-.022,.007,.006)-.006*bump(side,y,.010,-.027,.005,.004)
        relief+=.006*bump(x,y,0,-.029,.004,.006)
        relief+=.004*bump(side,y,.005,-.040,.0028,.011)-.0028*bump(x,y,0,-.040,.003,.010)
        relief+=.004*bump(x,y,.004,-.108,.022,.011)-.003*bump(x,y,0,-.082,.024,.006)
        return z*f+relief*min(1,2.8*f)
    def jaw_shift(y):
        return .002*min(1,max(0,(-.048-y)/.075))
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
            x=w*sin(phi)*(1-.226*exp(-((y+.059)/.014)**2)*exp(-(phi/.78)**4))
            h=y
            if mouth_left<=col<=mouth_right and below-1<=j<=above+1:
                t=col/6;arc=max(0,1-t*t)**.65
                # The jaw hangs lower on one side. Cupid's bow pinches at centre.
                line=lip_height(t)
                bottom=line-.0019*arc*(1-.28*t)
                top=line+.0013*arc+.0015*arc*exp(-((abs(t)-.28)/.18)**2)
                values={below-1:bottom-.012,above+1:top+.013,below:bottom-.006*arc-.001,lower:bottom-.0007,
                        lower+1:(bottom+top)*.5,upper:top+.0007,above:top+.005*arc+.001}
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
    skull=mesh("Cheek planes and parted mouth",[head(verts[i],True) for i in used],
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
    # Register the actual costume plate onto the sculpt. Landmark distances
    # are measured along the tilted eye line, in source image pixels.
    bpy=tools["bpy"]
    texture=bpy.data.images.load(str(tools["OUT"]/"accompanist-skin.png"))
    texture.name="Accompanist complexion"
    texture.pack()
    texture.use_fake_user=True
    face_map=skull.data.uv_layers.new(name="Complexion")
    knots=[(-.128,95),(-.100,86),(-.080,77),(-.057,61.5),(-.026,41),(-.009,29),
           (.0195,0),(.040,-16.5),(.061,-34),(.090,-59),(.128,-89)]
    for loop in skull.data.loops:
        x,y,z=verts[used[loop.vertex_index]]
        v=knots[-1][1]
        for (a,u),(b,t) in zip(knots,knots[1:]):
            if y<b:
                v=u+(t-u)*max(0,(y-a)/(b-a))
                break
        across=x*(878.-114.*max(0.,min(1.,(-y-.026)/.07)))
        px=465+across*cos(.428)+v*sin(.428)
        py=155-across*sin(.428)+v*cos(.428)
        face_map.data[loop.index].uv=(px/1024.,1-py/1536.)
    skin_mat=tools["material"]("Ash skin").copy()
    skin_mat.name="Accompanist complexion"
    nodes=skin_mat.node_tree.nodes
    shader=next(n for n in nodes if n.type=="BSDF_PRINCIPLED")
    tex=nodes.new("ShaderNodeTexImage")
    tex.image=texture
    tex.location=(-410,260)
    skin_mat.node_tree.links.new(tex.outputs["Color"],shader.inputs["Base Color"])
    index=len(skull.data.materials)
    skull.data.materials.append(skin_mat)
    for poly in skull.data.polygons:
        if poly.material_index in (1,2,3):continue
        if all(verts[used[i]][2]>.025 for i in poly.vertices):
            poly.material_index=index
    used_slots={p.material_index for p in skull.data.polygons}
    for i in reversed(range(len(skull.data.materials))):
        if i not in used_slots:skull.data.materials.pop(index=i)
    def facial_loft(label,rings,mat):
        return loft(label,[[skin(x,y,z) for x,y,z in r] for r in rings],mat)
    def disc(label,cx,cy,wx,hy,offset,mat,curvature=0.,segments=16):
        rings=[]
        for scale,d in [(.80,-.006),(1.,offset-.0006),(.80,offset+curvature*.60),(.25,offset+curvature)]:
            rings.append([(cx+wx*scale*cos(i*tau/segments),cy+hy*scale*sin(i*tau/segments),d)
                         for i in range(segments)])
        return facial_loft(label,rings,mat)
    anchor=next(o for o in tools["collection"].objects if o.type=="EMPTY")
    gaze_parts=[]
    for sign in (-1,1):
        exposed=sign<0
        cx=sign*.0325; cy=.0195 if exposed else .017
        def lid(t,height):
            # Both inner tear ducts are lower than their temporal corners.
            k=sin(pi*t)
            tilt=.002 if exposed else -.003
            return (sign*(.017+.031*t),cy+tilt*(t-.5)+height*k**.72)
        upper_lid=.0058 if exposed else .0043
        lower_lid=-.0054 if exposed else -.0038
        radius=.0179
        centre_z=surface_z(cx,cy)-.0117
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
        pupil_x=cx+.001;pupil_y=cy+.0007
        def iris_cap(name,rx,ry,layer,mat):
            rings=[]
            for scale,depth in [(.79,-.002),(1.,layer),(.904,layer),(.68,layer),(.32,layer)]:
                ring=[]
                for i in range(24):
                    x=pupil_x+rx*scale*cos(i*tau/24);y=pupil_y+ry*scale*sin(i*tau/24)
                    ring.append(head((x,y,globe_z(x,y,depth))))
                rings.append(ring)
            return loft(name,rings,mat)
        iris=iris_cap("Fixed pallid iris",.00725,.00725,.00107,"Old iris")
        iris.data.materials.append(tools["material"]("Limbal shadow"))
        for polygon in iris.data.polygons:
            if max(polygon.vertices)<72:polygon.material_index=1
        pupil=iris_cap("Pinprick pupil",.00265,.00265,.00196,"Ink pupil")
        gaze_parts.extend([(iris,4 if exposed else 5),(pupil,4 if exposed else 5)])
        anchor["gaze_near_pivot" if exposed else "gaze_far_pivot"]=head((cx,cy,centre_z))
        for top in (True,False):
            # A closed, tapered fold with a darker wet lash margin.
            rows=[]
            for k in range(19):
                t=.005+.99*k/18
                x,y,z=rim(t,upper_lid if top else lower_lid)
                thickness=(.001+.0018*sin(pi*t))*(1 if top else -1)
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
        disc("Nostril hollow",sign*.010,-.027,.0025,.0012,.0024,"Inner lip",.0003,12)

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


    groom(tools,head,profile,surface_z)
    for part in set(tools["collection"].objects)-body:
        part["pianist_joint"]=2
    for part,joint in gaze_parts:
        part["pianist_joint"]=joint
    for part in tools["collection"].objects:
        if part.type!="MESH":continue
        # Keep garment folds, hard buttons and badge embroidery sharply edged.
        mat=part.data.materials[0].name
        organic=mat in ("Ash skin","Lashes","Pale eyelid","Under-eye mauve","Clouded eye","Old iris",
                        "Ink pupil","Inner lip","Ink stockings","Boot leather","Soot-black hair",
                        "Wet locks","Hair ribbons")
        if organic:
            for poly in part.data.polygons:
                poly.use_smooth=True
