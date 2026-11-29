"""Hand-shaped castings for the science-room teaching torso. Coordinates are X, height, forward."""
from math import cos, exp, pi, sin, sqrt, tau


def smooth(obj):
    for polygon in obj.data.polygons:
        polygon.use_smooth=True
    return obj


def ease(x):
    t=max(0,min(1,x))
    return t*t*(3-2*t)


def lofted(g,name,rings,mat):
    return smooth(g["loft"](name,rings,mat))


def facet_palette(g,obj,names,select):
    for name in names[1:]:
        obj.data.materials.append(g["material"](name))
    for poly in obj.data.polygons:
        x,back,y=poly.center
        poly.material_index=select(x,y,-back)


def curve(points,steps=4):
    """An interpolating spline including the ends, with no doubled knots."""
    out=[]
    for i in range(len(points)-1):
        a,b,c,d=(points[min(len(points)-1,max(0,j))] for j in (i-1,i,i+1,i+2))
        for k in range(steps):
            t=k/steps
            out.append(tuple(.5*(2*p+(-q+r)*t+(2*q-5*p+4*r-s)*t*t+(-q+3*p-3*r+s)*t*t*t)
                             for q,p,r,s in zip(a,b,c,d)))
    return out+[points[-1]]


def cord(g,name,path,radii,mat,sides=8,steps=3):
    contour=curve([(*p,r) for p,r in zip(path,radii)],steps)
    return smooth(g["tube"](name,[p[:3] for p in contour],[p[3] for p in contour],mat,sides))


def cast_patch(g,name,shape,material,segments=20,bands=10,thickness=.034):
    """An anatomical plate with a vaulted front, inset back, and closed cut edge."""
    cols=segments+1
    panel=[shape(i/segments,j/bands) for j in range(bands+1) for i in range(cols)]
    verts=panel.copy()
    faces=[(j*cols+i,j*cols+i+1,(j+1)*cols+i+1,(j+1)*cols+i)
           for j in range(bands) for i in range(segments)]
    rim=([i for i in range(cols)]+[j*cols+segments for j in range(1,bands+1)]+
         [bands*cols+i for i in reversed(range(segments))]+[j*cols for j in reversed(range(1,bands))])
    root=(sum(panel[i][0] for i in rim)/len(rim),sum(panel[i][1] for i in rim)/len(rim))
    first=len(verts)
    for i in rim:
        x,y,z=panel[i]
        verts.append((.90*x+.10*root[0],.90*y+.10*root[1],z-thickness))
    center=len(verts)
    verts.append((root[0],root[1],min(panel[i][2] for i in rim)-thickness))
    for k,a in enumerate(rim):
        t=(k+1)%len(rim)
        faces.extend([(a,rim[t],first+t,first+k),(first+k,first+t,center)])
    obj=smooth(g["mesh"](name,verts,faces,material))
    for poly in obj.data.polygons:
        if min(poly.vertices)>=first:
            poly.use_smooth=False
    return obj


def torso(g):
    g["MATERIALS"].update({
        "Aged ivory lacquer":("b2a589",27), "Oiled cut bone":("ad9e80",26), "Bone section rim":("c6bba1",26),
        "Manganese muscle":("84574f",27), "Venetian red fascicles":("9a6960",27),
        "Umber fascia":("694944",27), "Smoked alizarin":("785d59",27),
        "Cast tendon":("b9a78d",27), "Verdigris airway":("697d78",27),
        "Specimen bay":("605852",28), "Specimen oxidised brass":("89724c",29),
        "Wax mesentery":("9e8b70",27), "Dried gall umber":("6f5b52",27),
        "Rib shadow":("766b5b",27), "Bone marrow insert":("8e7d65",27),
        "Cortical wax":("a48b84",27), "Cortical sulci":("816f70",27),
    })
    # A continuous pelvis, flank, thorax and trapezius. The shell folds inward
    # behind the removable teaching organs, leaving a real negative space at the sternum.
    outline=[(.575,.095,.075,-.014),(.597,.139,.100,-.016),(.631,.168,.114,-.014),
             (.682,.185,.132,-.016),(.73,.195,.145,-.018),(.783,.183,.132,-.018),
             (.84,.164,.118,-.019),(.925,.151,.109,-.034),(1.01,.170,.119,-.033),
             (1.096,.195,.145,-.024),(1.19,.209,.154,-.026),(1.28,.231,.167,-.028),
             (1.36,.241,.155,-.030),(1.405,.241,.140,-.028),(1.443,.211,.119,-.024),
             (1.477,.142,.099,-.020),(1.507,.084,.071,-.011),(1.553,.058,.057,0)]
    rings=[]
    for y,rx,rz,cz in outline:
        section=[]
        for i in range(36):
            a=tau*i/36; u,f=cos(a),sin(a)
            x=rx*u
            cavity=ease((y-.745)/.15)*ease((1.49-y)/.11)*max(0,f)**2
            iliac=exp(-((y-(.77+.06*abs(u)))/.025)**2)
            scapula=exp(-((y-(1.26+.13*abs(u)))/.082)**2)*exp(-((abs(x)-.126)/.080)**2)
            spine=exp(-(x/.019)**2)*ease((y-.86)/.32)*ease((1.55-y)/.08)
            z=cz+rz*f-.080*cavity+.015*iliac*max(0,f)-(.027*scapula+.015*spine)*max(0,-f)
            section.append((x,y,z))
        rings.append(section)
    lofted(g,"Cast back with scapulae and iliac crest",rings,"Aged ivory lacquer")

    # Arm stumps are a single tapered mould from deltoid origin to saw-cut shaft.
    # The negative side exposes three deltoid heads, the other has an enamel skin.
    for side in (-1,1):
        sections=[(1.165,.253,.052,.056,.000),(1.172,.254,.055,.059,0.),
                  (1.212,.253,.061,.068,-.001),(1.262,.254,.069,.080,-.006),
                  (1.308,.249,.073,.098,-.009),(1.347,.242,.081,.106,-.012),
                  (1.389,.234,.080,.102,-.015),(1.427,.222,.068,.090,-.018),
                  (1.447,.205,.053,.061,-.018),(1.452,.188,.030,.031,-.013)]
        shell=[]
        for y,cx,rx,rz,cz in sections:
            row=[]
            for i in range(24):
                a=tau*i/24;f=sin(a);u=cos(a)
                fibers=(.0015*sin(11*a+12*y)+.0025*cos(3*a-5*y))*ease((1.45-y)/.05) if side<0 else 0
                cut=ease((1.24-y)/.07)
                row.append((side*(cx+(rx+fibers)*u),y+cut*(.023*u-.014*f),cz+(rz+fibers)*f))
            shell.append(row)
        arm=lofted(g,"Sectioned deltoid fascicles" if side<0 else "Varnished upper-arm casting",
                   shell,"Manganese muscle" if side<0 else "Aged ivory lacquer")
        # The humeral plug sits in the tilted lower section and keys into the cut surface.
        cord(g,"Humeral canal ferrule",[(side*.252,1.186,.002),(side*.251,1.165,.002),
             (side*.249,1.157,.003)],[.022,.022,.016],"Bone marrow insert",12,2)

    def chest(u,v):
        x=(.036+.040*(1-v))*(1-u)+(.228+.002*v)*u
        top=1.451-.038*u+.010*sin(pi*u)
        bottom=1.245+.104*u-.009*sin(pi*u)
        y=bottom+(top-bottom)*v
        a=pi*u
        z=.129-.076*u**2+.034*sin(a)+.031*sin(pi*v)*(.65+.35*sin(a))
        z-=.017*(1-v)**5+.018*v**7
        ridge=sin(tau*(v*7+.44*u+.29*sin(pi*u)))
        z+=.0032*ridge*(.24+.76*(1-u))*sin(pi*v)
        return x,y,z
    cast_patch(g,"Pectoralis major with converging fascicles",chest,"Manganese muscle",18,25)
    for row in range(4):
        path=[]
        for j in range(9):
            u=.02+.95*j/8
            v=.15+row*.192+.15*u-.09*sin(pi*u)
            x,y,z=chest(u,v)
            path.append((x,y,z-.0004))
        cord(g,"Pectoral fascial strand",path,[.0009,.0013,.0015,.0019,.0015,.0013,.0013,.0011,.0008],
             "Venetian red fascicles",6,2)
    # A separate aponeurosis follows the oblique border of the pectoral insert.
    path=[chest(i/9,0) for i in range(10)]
    cord(g,"Pectoral fold of aponeurosis",path,[.003,.005,.006,.005,.005,.005,.004,.004,.003,.002],
         "Cast tendon",7,2)

    # A flattened rib cross-section rolls from a dorsal costovertebral attachment
    # around the outer flank, then curves up into a cut end at the open anterior bay.
    for n in range(7):
        h=1.384-n*.045
        span=.177+.044*sin((n+1)*pi/8)
        start=.25+(.043*max(0,n-4))
        stop=2.83-.026*n
        shell=[]
        for j in range(24):
            t=j/23;a=start+(stop-start)*t
            rx=span+.012*sin(pi*t)
            x=-rx*sin(a)
            y=h+.030*(1-t)-(.023+.006*n)*sin(pi*t)+.020*t**5
            f=max(0,-cos(a))
            z=-.005-.188*cos(a)+.045*sqrt(f)*sin(a)**2+.011*f
            radY=.0095+.0028*sin(pi*t)
            radH=.0075+.0025*sin(pi*t)
            shell.append([(x-radH*cos(tau*k/8)*sin(a),y+radY*sin(tau*k/8),
                           z-radH*cos(tau*k/8)*cos(a)) for k in range(8)])
        rib=lofted(g,"Costal arch %02d"%(n+2),shell,"Oiled cut bone")
        facet_palette(g,rib,["Oiled cut bone","Bone section rim"],lambda x,y,z: int(z>.150))
    for side in (-1,1):
        path=[(side*.014,1.423,.108),(side*.054,1.417,.122),(side*.107,1.430,.121),
              (side*.156,1.443,.100),(side*.197,1.440,.071),(side*.214,1.428,.053)]
        cord(g,"Sigmoid clavicle",path,[.013,.014,.011,.010,.009,.008],"Bone section rim",9)

    # A lobulated lung with a sloping base and an oblique incised fissure.
    lung=[]
    for y,cx,rx,rz,cz in curve([(1.059,-.140,.030,.029,.078),(1.078,-.132,.071,.046,.083),
             (1.125,-.129,.080,.056,.086),(1.195,-.128,.083,.061,.087),
             (1.277,-.123,.069,.059,.090),(1.35,-.11,.044,.046,.088),
             (1.394,-.099,.020,.018,.082)],2):
        row=[]
        for i in range(24):
            a=tau*i/24;u,f=cos(a),sin(a);x=cx+rx*u
            groove=.010*exp(-((y-(1.181+.47*(x+.13)+.15*f*rz))/.007)**2)
            row.append((x,y+.013*u*ease((1.14-y)/.07),cz-.023+(rz-groove)*f))
        lung.append(row)
    obj=lofted(g,"Upper and lower lobe with oblique fissure",lung,"Smoked alizarin")
    facet_palette(g,obj,["Smoked alizarin","Umber fascia"],lambda x,y,z:
                  int(abs(y-1.181-.47*(x+.13)-.15*(z-.087))<.005))
    airway=[(0,1.514,.055),(0,1.478,.085),(-.005,1.437,.103),
            (-.004,1.387,.114),(.004,1.335,.121)]
    cord(g,"Tracheal mould",airway,[.025,.023,.021,.019,.016],"Verdigris airway",12)
    for n in range(6):
        y=1.475-.019*n;t=n/5
        z=.085+.029*t;x=-.005*sin(pi*t);r=.024-.005*t
        # Cartilaginous rings are open behind and flatten into the soft airway.
        path=[(x+r*cos(a),y,z+r*sin(a)) for a in [(-.22+i*.144)*pi for i in range(11)]]
        cord(g,"Cartilage ring",path,[.0034]*11,"Cast tendon",6,1)
    for s in (-1,1):
        cord(g,"Carina and bronchus",[(.004,1.34,.115),(s*.026,1.307,.130),
             (s*.062,1.286,.12),(s*.088,1.256,.114)],[.016,.013,.010,.006],"Verdigris airway",9)

    # True recessed socket. The dark inner floor is behind the surrounding lip,
    # and the existing removable heart projects from its unchanged central pin.
    socket=[]
    for rx,ry,z,offset in [(.065,.093,.105,-.002),(.076,.106,.139,0),
                           (.075,.103,.159,0),(.066,.094,.164,0),
                           (.060,.088,.151,0),(.056,.081,.126,0)]:
        ring=[]
        for i in range(32):
            a=tau*i/32;u,f=cos(a),sin(a)
            ring.append((.022+rx*u*(.95+.11*f)+.010*f,1.242+offset+ry*f,z-.009*u*u-.006*f))
        socket.append(ring)
    socket_obj=lofted(g,"Keyed cardiac insert well",socket,"Specimen bay")
    facet_palette(g,socket_obj,["Specimen bay","Rib shadow"],lambda x,y,z:int(z>.1505))
    cord(g,"Socket locating stud",[(.02,1.231,.121),(.020,1.231,.150),(.021,1.231,.160)],
         [.009,.011,.008],"Specimen oxidised brass",10,1)

    def mediastinum(u,v):
        x=-.050+.181*u
        y=1.041+.334*v+.020*u
        z=.090+.023*sin(pi*v)+.014*sin(pi*u)-.018*u
        z-=.032*exp(-((x-.022)/.087)**2-((y-1.242)/.112)**2)
        return x,y,z
    cast_patch(g,"Recessed mediastinal organ bed",mediastinum,"Smoked alizarin",10,8,.041)

    def rectus(u,v):
        x=.066+.063*u+.051*v+.012*sin(pi*v)
        y=.773+.519*v+.013*u
        z=.078+.052*sin(v*pi)+.024*sin(pi*u)*(.66+.34*sin(pi*v))-.015*u**3
        for level in (.27,.48,.67):
            z-=.009*exp(-((v-level-.019*u)/.022)**2)
        return x,y,z
    cast_patch(g,"Rectus abdominis and anterior sheath",rectus,"Venetian red fascicles",12,23,.051)
    # The lower removable organs are built as individual forms; the bowel snakes
    # diagonally underneath an asymmetric liver, leaving deep contact shadows.
    liver=[]
    for j in range(15):
        t=j/14;x=-.169+.270*t
        center=1.057+.026*t+.015*sin(pi*t)
        height=.007+.049*sin(pi*t)**.62*(1.13-.43*t)
        dep=.010+.045*sin(pi*t)**.57
        liver.append([(x,center+height*sin(tau*k/18)*(1 if sin(tau*k/18)>0 else .79),
                       .109+dep*cos(tau*k/18)) for k in range(18)])
    lofted(g,"Sloped hepatic and caudate lobes",liver,"Dried gall umber")
    bowel=[(-.095,.980,.102),(-.117,.962,.112),(-.077,.950,.126),(-.022,.976,.131),
           (.032,.962,.130),(.028,.935,.131),(-.021,.924,.145),(-.090,.924,.126),
           (-.125,.905,.112),(-.097,.884,.131),(-.049,.895,.151),(.007,.900,.135),
           (.040,.879,.113),(.004,.858,.126),(-.057,.861,.132),(-.090,.838,.106),
           (-.053,.812,.103),(.009,.824,.113),(.060,.803,.090)]
    bowel=[(x*1.08-.008,.787+(y-.787)*1.10,z+.011) for x,y,z in bowel]
    cord(g,"Folded jejunal teaching insert",bowel,[.024 if i%4 else .021 for i in range(len(bowel))],
         "Wax mesentery",9,3)
    bowel_rim=[(-.105,.805,.103),(-.138,.836,.108),(-.147,.904,.101),(-.151,.968,.101),
               (-.139,1.000,.118),(-.101,1.004,.139),(-.032,.996,.143),(.033,1.012,.137),
               (.077,1.013,.119),(.093,.978,.111),(.084,.907,.121),(.064,.849,.111),
               (.057,.815,.109),(.030,.789,.109),(.005,.773,.104),(-.022,.761,.094)]
    colon=curve(bowel_rim,4)
    sizes=[(.021+.005*cos(1.52*i-.4)+.002*cos(.29*i))*min(1,.62+min(i,len(colon)-1-i)*.14)
           for i in range(len(colon))]
    smooth(g["tube"]("Haustrated ascending and transverse colon",colon,sizes,"Dried gall umber",10))
    for side in (-1,1):
        cord(g,"Sternocleidomastoid origin",[(side*.061,1.569,.004),(side*.052,1.535,.041),
             (side*.039,1.492,.068),(side*.016,1.449,.107)],[.016,.019,.014,.007],
             "Cast tendon" if side>0 else "Venetian red fascicles",9)


def brain_insert(g):
    # A sagittal half-casting seats in the open skull. Four broad banks travel
    # from the anterior pole to the lateral surface. The valleys are carved
    # in all three axes, so they still change silhouette in a frontal torch.
    rings=[]
    for j in range(26):
        phi=-.06+1.606*j/25
        row=[]
        for i in range(49):
            # The lower half seats inside its carrier; close underneath the
            # skull ledge instead of tessellating an invisible brain interior.
            a=-1.74+3.48*i/48
            nx=sin(phi);ny=cos(a)*cos(phi);nz=sin(a)*cos(phi)
            x=.006+.111*nx;h=1.788+.098*ny;z=-.010+.124*nz
            valleys=[]
            for k in range(4):
                bend=.009*sin(37*z+.69*k)+.0045*sin(71*z+1.31*k)
                height=1.799+.020*k+.15*x+bend+.003*sin(53*x-22*z)
                valleys.append(exp(-((h-height)/.0047)**2))
            central=.88*exp(-((z+.021+.24*(h-1.835)+.004*cos(59*x))/.006)**2)
            relief=.0022-.0135*max(max(valleys),central)
            row.append((x+relief*nx,h+relief*ny,z+relief*nz))
        rings.append(row)
    lofted(g,"Removable wax cerebral hemisphere",rings,"Cortical wax")


def face_castings(g):
    # The sectioned orbit has a thick, asymmetric lip and a deep inner wall.
    # Use nested contours for its material boundary, like a molded insert.
    eye=[]
    for scale,recess in [(1.09,-.075),(1.03,.004),(.96,.008),(.86,.001),(.74,-.016),
                          (.56,-.039),(.30,-.050),(.10,-.051)]:
        ring=[]
        for k in range(32):
            a=tau*k/32;u,f=cos(a),sin(a)
            x=.052+.044*scale*u
            y=1.720+(.023+.004*max(0,f))*scale*f+.003*u
            dome=.008+.116*sqrt(max(.01,1-(x/.121)**2))
            ring.append((x,y,dome+recess+.002*max(0,f)))
        eye.append(ring)
    orbit=lofted(g,"Undercut dry orbital rim and bony floor",eye,"Exposed grey plaster")
    for mat in ("Faded shell edge","Section line","Orbital recess"):
        orbit.data.materials.append(g["material"](mat))
    for poly in orbit.data.polygons:
        ring=min(poly.vertices)//32
        poly.material_index=3 if ring>=5 else 2 if ring==4 else 1 if ring==3 else 0
    # The external ear is a single shell folded around its recessed concha.
    # Looking from the front still reveals a sliver of helix off the silhouette.
    for side,body in ((-1,"Calcined porcelain"),(1,"Exposed grey plaster")):
        contours=[]
        for extent,bulge in [(.52,-.012),(.94,-.006),(1,.004),(.92,.011),
                             (.76,.012),(.65,.003),(.44,.001),(.18,.003)]:
            row=[]
            for k in range(20):
                a=tau*k/20
                dy=.034*sin(a)*extent
                dz=.021*cos(a)*extent*(.90+.16*sin(a))-.17*dy
                row.append((side*(.112+bulge+.004*sin(a)),1.694+dy,.009+dz))
            contours.append(row)
        ear=lofted(g,"Pinna with recessed concha",contours,body)
        facet_palette(g,ear,[body,"Faded shell edge"],lambda x,y,z:
                      int(abs(x)>.110 and abs(y-1.693)<.011 and abs(z-.009)<.009))
        cord(g,"Antihelix",[(side*.116,1.679,.012),(side*.120,1.689,.006),
             (side*.119,1.704,.001),(side*.119,1.710,.004)],[.0028,.0035,.0026,.0016],body,7)

    # Maxillary and zygomatic buttresses bound an exposed cheek recess. Both
    # end in the skull shell; the narrow bridge casts a real profile shadow.
    cord(g,"Dissected zygomatic arch",[(.052,1.698,.097),(.068,1.689,.102),
         (.085,1.686,.086),(.102,1.691,.060),(.106,1.696,.037)],
         [.004,.007,.007,.005,.003],"Oiled cut bone",9)
    cord(g,"Temporal bone to angle of mandible",[(.103,1.681,.035),(.100,1.660,.044),
         (.095,1.633,.055),(.082,1.609,.072),(.056,1.594,.092)],
         [.004,.006,.005,.006,.003],"Oiled cut bone",8)
    # Small otological fastener enters the sidewall instead of resembling a pupil.
    cord(g,"Temporal mounting screw",[(.111,1.712,.012),(.120,1.713,.010)],
         [.005,.004],"Specimen oxidised brass",8,1)
    # A narrow upper lid is cast in relief on the intact side. Its corners
    # disappear under the rim of the orbit and do not float in front of the glass.
    cord(g,"Upper lid of porcelain mask",[(-.080,1.710,.084),(-.069,1.720,.097),
         (-.053,1.725,.102),(-.036,1.723,.106),(-.025,1.714,.108)],
         [.002,.0038,.0042,.0033,.002],"Aged lip pigment",7)
    # Carved nasal wings sit low and lateral to the nose tip, leaving two
    # distinct dark hollows visible beneath a side light.
    for side in (-1,1):
        wing=[(side*.008-.003,1.671,.151),(side*.015-.003,1.669,.147),
              (side*.020-.003,1.663,.146),(side*.018-.003,1.659,.149)]
        cord(g,"Carved nasal ala",wing,[.002,.0045,.004,.002],
             "Calcined porcelain" if side<0 else "Oiled cut bone",8)
