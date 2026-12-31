"""Solid hairline with raised, tapered locks anchored to the head sections."""
from math import cos, sin, radians, hypot, pi
from random import Random


def hair(mapped, section_at, depth):
    # The angle travels from the forehead to the nape. The other three
    # coordinates are down the head, lift from the scalp, and half width.
    # A second layer of finer tips breaks the silhouette at grazing angles.
    rng = Random(513)
    patches = (
        ((174,108),(152,153),(151,184),(154,240)),
        ((310,72),(346,122),(366,181),(370,228)),
        ((884,148),(913,182),(935,233),(910,305)),
        ((1145,114),(1120,190),(1133,258),(1173,323)),
        ((1373,121),(1399,178),(1390,248),(1376,300))
    )

    def bezier(knots,t):
        u=1-t
        return [u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d
                for a,b,c,d in zip(*knots)]

    def layer(name, guides, fine=False):
        points, faces, texels = [], [], {}
        across=(-1.,0.,1.) if fine else (-1.,-.43,0.,.43,1.)
        n=len(across)
        for path in guides:
            angle=path[-1][0]
            chart=patches[(angle>0) if abs(angle)<54 else rng.randint(2,4)]
            offset=rng.uniform(-9,9)
            length=rng.uniform(.68,.98)
            steps=9 if fine else 13
            for i in range(steps+1):
                k=i/steps
                a,y,lift,w=bezier(path,k)
                a0,y0,*_=bezier(path,k-.01)
                a1,y1,*_=bezier(path,k+.01)
                radius=section_at(y)[1]
                da,dy=radius*radians(a1-a0),y1-y0
                span=hypot(da,dy) or 1.
                tu,tv=bezier(chart,k*length)
                # One shared tip survives the game's 0.1 mm position grid.
                # A narrow strip of separate vertices would collapse on export.
                tip=i==steps
                for f in ((0.,) if tip else across):
                    lateral=f*w
                    theta=radians(a)+lateral*dy/(radius*span)
                    h=y-lateral*da/span
                    row=section_at(h)
                    x=row[1]*sin(theta)
                    z=depth(x,row) if cos(theta)>=0 else row[4]+(row[4]-row[3])*cos(theta)
                    # Bury both edges of each broad lock. Only its last few
                    # millimetres lift clear, tapering into a fine point.
                    scale=.91 if abs(angle)<51 else .65 if abs(angle)<107 else .38
                    rise=lift*scale-(.40 if fine else .51)*w*f*f
                    p=(x+rise*sin(theta),h,z+rise*cos(theta))
                    points.append(p)
                    texels[p]=(tu+offset+f*(2 if fine else 10),tv)
                if tip:
                    end=len(points)-1
                    for j in range(end-n,end-1):
                        faces.append((j,j+1,end))
                elif i:
                    start=len(points)-n*2
                    for j in range(start,start+n-1):
                        faces.append((j,j+1,j+n+1,j+n))
        def strand(x,y,z):
            return texels[(x,y,z)]
        mapped("Hair | "+name,points,faces,[strand]*len(faces))

    # Two soft curtains diverge from the off-centre part. Never cover the iris.
    front=[
        [(-12,55,-7,2),(-40,93,17,23),(-38,193,9,22),(-49,280,4,.5)],
        [(-15,62,-6,3),(-33,121,11,19),(-26,204,16,13),(-37,255,6,.4)],
        [(-18,84,-6,3),(-20,139,16,9),(-20,203,8,8),(-27,240,5,.4)],
        [(-11,47,-7,3),(24,87,26,24),(-9,184,24,17),(-2,270,11,.5)],
        [(-9,57,-6,2),(20,107,16,17),(-4,189,16,13),(14,271,6,.5)],
        [(0,41,-6,3),(25,76,23,27),(10,177,18,23),(26,243,14,.5)],
        [(5,39,-5,2),(39,81,19,23),(24,195,22,20),(42,263,4,.6)],
        [(23,62,-6,2),(41,88,14,15),(32,171,22,15),(45,247,5,.5)]
    ]
    layer("part and fringe",front)
    sides=[]
    for s in (-1,1):
        for path in [
            [(17,45,-4,2),(47,76,19,23),(48,181,18,21),(62,272,5,.4)],
            [(28,43,-5,3),(62,97,13,24),(47,166,13,29),(69,294,3,.6)],
            [(28,66,-5,2),(68,74,22,27),(67,217,19,23),(89,245,2,.5)],
            [(50,73,-6,2),(77,106,16,20),(90,167,22,26),(112,236,6,.4)],
            [(62,61,-5,2),(80,81,21,24),(115,177,16,24),(126,283,4,.6)],
            [(81,76,-6,3),(116,95,15,25),(142,183,13,24),(165,310,3,.5)],
            [(96,74,-6,1),(136,102,13,23),(162,172,12,20),(150,300,4,.5)],
            [(93,178,-5,1),(104,221,9,16),(115,264,14,17),(119,378,4,.4)],
            [(119,168,-4,2),(139,219,16,24),(125,297,17,20),(132,416,5,.5)],
            [(157,157,-7,2),(140,233,15,25),(162,343,12,29),(155,452,4,.5)],
            [(172,172,-7,2),(154,254,11,27),(185,333,14,23),(172,463,3,.5)],
        ]:
            sides.append([(a*s,y,d,w) for a,y,d,w in path])
    layer("swept crown",sides)
    tips=[]
    for path in front+sides:
        for side in (-1,1):
            lock=[]
            for i,(a,y,d,w) in enumerate(path):
                drift=side*rng.uniform(1.2,3.7)
                end=i==3
                length=rng.uniform(-15,8) if end else 0
                lift=d if i==0 else (d*.83+rng.uniform(0,6))
                width=0. if end else rng.uniform(.65,1.95)
                lock.append((a+drift,y+length,lift,width))
            tips.append(lock)
    for s in (-1,1):
        # Follow the existing sideburn on the plate, just before the ear.
        for a in (76,80):
            tips.append([(s*a,216,-4,1),(s*(a+5),257,4,3),
                         (s*(a+2),296,3,1.8),(s*(a-1),rng.uniform(327,346),-.8,.12)])
        for a in range(127,180,7):
            tips.append([(s*a,327,-6,2),(s*(a-4),388,9,5),
                         (s*(a+3),425,6,3),(s*a,rng.uniform(457,480),2,.26)])
    layer("temples and fine ends",tips,True)

    # A few fine arches at the part and the temples catch the light beyond
    # the silhouette. Each starts and ends inside the hair mass. A tapered
    # triangular cross-section keeps the side view from losing the strand.
    arches=[
        [(-48,50,100),(-10,-14,120),(96,3,47),(139,86,37)],
        [(-55,52,55),(-30,1,78),(103,-15,3),(151,98,22)],
        [(-39,50,105),(-65,6,114),(-120,10,73),(-151,92,76)],
        [(5,50,115),(10,7,160),(-96,32,257),(-88,155,217)],
        [(12,43,101),(22,-2,125),(139,68,245),(105,186,209)],
    ]
    for s in (-1,1):
        arches.append([(88*s,66,66),(183*s,22,100),(237*s,155,69),(166*s,216,54)])
        arches.append([(131*s,111,26),(232*s,76,36),(223*s,239,68),(149*s,231,65)])
    curves,tris,chart=[],[],{}
    segments=15
    for a,path in enumerate(arches):
        for strand in range(3):
            stroke=[(x+rng.uniform(-9,9),y+rng.uniform(-9,9),z+rng.uniform(-16,16))
                    for x,y,z in path]
            start=len(curves)
            for j in range(segments+1):
                t=j/segments
                x,y,z=bezier(stroke,t)
                x0,y0,z0=bezier(stroke,t-.01)
                x1,y1,z1=bezier(stroke,t+.01)
                dx,dy,dz=x1-x0,y1-y0,z1-z0
                r=hypot(dx,dy) or 1.
                length=hypot(r,dz)
                u,v=bezier(patches[a%len(patches)],t)
                for k in range(3):
                    w=(.63-.10*strand)*(.68+.32*sin(t*pi))
                    l=w*cos(radians(120*k))
                    m=w*sin(radians(120*k))
                    p=(x-l*dy/r-m*dx*dz/(r*length),
                       y+l*dx/r-m*dy*dz/(r*length),z+m*r/length)
                    curves.append(p)
                    chart[p]=(u+k,v)
                    if j:
                        left=start+(j-1)*3
                        one,two=left+k,left+(k+1)%3
                        tris.append((one,two,two+3,one+3))
    mapped("Hair | crown wisps",curves,tris,lambda x,y,z:chart[(x,y,z)])
