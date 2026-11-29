// The figures have their own surfaces. All material grain uses rest-pose metres.
const FIGURE_SURFACE_GLSL = `
  float figureHash(vec3 cell){
    vec3 a=fract(cell*vec3(.173,.137,.197)+vec3(.21,.49,.14));
    a+=dot(a,a.yzx+.53);
    return fract((a.x+a.y)*a.z*3.17);
  }
  float figureMottle(vec3 p){
    vec3 i=floor(p),f=fract(p);
    f*=f*(3.-2.*f);
    vec4 lower=vec4(figureHash(i),figureHash(i+vec3(1.,0.,0.)),
                    figureHash(i+vec3(0.,1.,0.)),figureHash(i+vec3(1.,1.,0.)));
    i.z+=1.;
    vec4 upper=vec4(figureHash(i),figureHash(i+vec3(1.,0.,0.)),
                    figureHash(i+vec3(0.,1.,0.)),figureHash(i+vec3(1.,1.,0.)));
    vec4 slice=mix(lower,upper,f.z);
    return mix(mix(slice.x,slice.y,f.x),mix(slice.z,slice.w,f.x),f.y);
  }
  // Scale the highlight with the light's incidence; deep painted creases stay dark.
  vec3 figureLight(float m,vec3 dye,vec3 n,vec3 view,vec3 l,
                   float exponent,vec3 reflection,float ao){
    float nl=max(0.,dot(n,l));
    vec3 sum=view+l;
    vec3 h=sum*inversesqrt(max(.001,dot(sum,sum)));
    float nh=max(0.,dot(n,h));
    float diffuse=.055+.945*nl;
    float lobe=pow(nh,exponent);
    if(m>22.5&&m<23.5){
      // Soft tissue catches a little light just beyond a convex cheek or knuckle.
      diffuse=.92*diffuse+.08*max(0.,(dot(n,l)+.38)/1.38);
    }else if(m>23.5&&m<24.5){
      vec3 guide=abs(n.y)<.95?vec3(0.,1.,0.):vec3(0.,0.,1.);
      vec3 tangent=normalize(guide-n*dot(guide,n));
      float along=dot(tangent,h)+.17-.26*nh;
      lobe=pow(max(0.,1.-along*along),13.)*nh*nh*nh;
    }else if(m>24.5&&m<25.5){
      // Small grazing reflection from the nap, strongest at a turned sleeve edge.
      lobe=pow(1.-max(0.,dot(n,view)),3.)*(.36+.64*nh);
    }
    float highlightMask=smoothstep(-.025,.28,dot(n,l))*(.28+.72*nl);
    return dye*diffuse*mix(.59,1.,ao)+reflection*lobe*highlightMask*mix(.42,1.,ao);
  }
  vec3 shadeFigure(float m,vec3 dye,vec3 p,vec3 n,vec3 view,vec4 fixture,
                   vec3 position,float beam,float d2,float ao){
    float distanceToEye=sqrt(d2);
    float fine=1.-smoothstep(1.1,3.4,distanceToEye);
    float middle=1.-smoothstep(3.5,8.,distanceToEye);
    float broad=figureMottle(p*8.4+vec3(2.7,.6,5.1))-.5;
    float exponent=13.;
    vec3 reflection=vec3(.045);
    if(m<22.5){
      // Clouded glass retains a small pale catchlight over a dark painted iris.
      exponent=78.;
      reflection=vec3(.76,.83,.86);
    }else if(m<23.5){
      float skin=smoothstep(.12,.42,dot(dye,vec3(.28,.57,.15)));
      float stain=smoothstep(.02,.37,broad)*middle*skin;
      dye*=mix(vec3(1.),vec3(.94,.955,1.008),stain);
      dye*=1.+broad*.035;
      exponent=23.;
      reflection=vec3(.044,.049,.054)*skin;
    }else if(m<24.5){
      float clumps=figureMottle(vec3(p.x*28.+p.z*8.,p.y*5.,p.z*23.))-.5;
      float fibres=sin(p.x*564.+p.z*219.+p.y*27.+9.*clumps);
      dye*=1.+middle*.24*clumps+.027*fibres*fine;
      reflection=vec3(.12,.132,.145)*(.89+.55*clumps);
    }else if(m<25.5){
      float across=p.x+.67*p.z;
      float twill=sin(across*388.+p.y*352.)*sin(p.y*225.-across*154.);
      dye*=1.+.087*broad*middle+.033*twill*fine;
      reflection=mix(vec3(.079,.085,.09),dye,.19);
    }else if(m<26.5){
      float pits=smoothstep(.72,.93,figureMottle(p*72.))*fine;
      dye*=1.+middle*.15*broad-.12*pits;
      reflection=vec3(.021,.023,.023);
    }else if(m<27.5){
      float scuff=smoothstep(.06,.41,broad)*middle;
      dye*=1.+.064*broad*middle;
      exponent=mix(29.,12.,scuff);
      reflection=mix(vec3(.12,.128,.123),vec3(.045,.05,.048),scuff);
    }else if(m<28.5){
      dye*=1.+.11*broad*middle;
      exponent=22.;
      reflection=vec3(.091,.087,.082)*(.83+.37*broad);
    }else{
      float patina=smoothstep(.02,.39,broad);
      dye*=1.-patina*.105*middle;
      exponent=mix(46.,18.,patina);
      reflection=mix(.16+.24*dye,.076+.08*dye,patina);
    }
    float upward=clamp(n.y*.5+.5,0.,1.);
    vec3 result=dye*mix(vec3(.079,.107,.133),vec3(.161,.213,.248),upward)*ao;
    if(beam>.001){
      // The torch sits just below the eye and to one side of the lens.
      vec3 l=normalize(view*distanceToEye+vec3(-direction.z*.15,-.12,direction.x*.15));
      result+=figureLight(m,dye,n,view,l,exponent,reflection,ao)
             *vec3(1.,.93,.82)*beam*1.73/(1.+d2*.075);
    }
    if(fixture.w>.5){
      vec3 delta=fixture.xyz-position;
      float d=max(.01,dot(delta,delta));
      result+=dye*vec3(.185,.207,.178)*ao;
      result+=figureLight(m,dye,n,view,delta*inversesqrt(d),exponent,reflection,ao)
             *vec3(.95,1.,.88)*1.38/(1.+d*.115);
    }
    return result;
  }
`;

/* A single static mesh per floor, with separate reusable meshes for moving actors. */
function createSchoolRenderer(canvas) {
  const gl = canvas.getContext('webgl', {alpha:false, antialias:false, powerPreference:'low-power'});
  if (!gl) throw new Error('WebGL을 시작할 수 없습니다. 브라우저의 그래픽 가속 설정을 확인해 주세요.');
  const hall=WORLD.floors[2].rooms.find(r=>r.id==='corridor2');
  const zones=[...WORLD.floors[1].rooms,...WORLD.floors[2].rooms];
  const powerSlots=Math.ceil(zones.length/4);
  // Emit the fixed floor plan once. Each fragment samples the lamps in its
  // own room, including rooms seen through a doorway from farther away.
  function lightingLayout(plan,floor){
    const rows=new Map();
    for(const room of plan.rooms){
      if(!rows.has(room.z1))rows.set(room.z1,[]);
      rows.get(room.z1).push(room);
    }
    const f=n=>n.toFixed(4);
    let code='';
    for(const [z,rooms] of rows){
      code+='if(p.z>='+f(z)+' && p.z<='+f(rooms[0].z2)+'){\n';
      for(const room of rooms){
        const index=zones.indexOf(room);
        const sources=plan.lights.filter(l=>(l.room||WORLD.roomAt(floor,l.x,l.z)?.id)===room.id).sort((a,b)=>a.x-b.x);
        if(!sources.length)continue;
        const state='power['+Math.floor(index/4)+'].'+'xyzw'[index%4];
        const first=sources[0],last=sources[sources.length-1];
        // On each corridor the original fluorescent fixtures are spaced evenly.
        let x=f(first.x);
        if(sources.length>1){
          const step=(last.x-first.x)/(sources.length-1);
          x+='+'+f(step)+'*clamp(floor((p.x-'+f(first.x)+')/'+f(step)+'+.5),0.,'+f(sources.length-1)+')';
        }
        code+='if(p.x>='+f(room.x1)+' && p.x<='+f(room.x2)+')return vec4('+x+','+
          f(2.99+(floor-1)*WORLD.floorHeight)+','+f(first.z)+','+state+');\n';
      }
      code+='}\n';
    }
    return code;
  }
  const vert = `
    attribute vec3 pos, norm, col;
    attribute vec2 uv, surface;
    uniform mediump vec3 eye;
    uniform vec3 offset;
    uniform vec4 basis;
    uniform vec2 scale, spin;
    uniform mediump vec4 basinShape, washMotion;
    uniform vec4 pianistPose;
    uniform vec3 pianistLook, eyeCentres[2];
    varying mediump vec4 figurePoint;
    varying vec3 world, normal, tint;
    varying vec2 coords, style;
    varying float depth;
    mat2 turnY(float a){
      float c=cos(a),s=sin(a);
      return mat2(c,-s,s,c);
    }
    void main(){
      vec3 localPos=pos;
      figurePoint=vec4(pos,uv.x);
      vec3 localNormal=norm;
      vec2 material=surface;
      // This mesh uses the otherwise unused emission slot for its Blender joint tags.
      if(surface.y < -4.5){
        float joint=-surface.y-4.;
        material.y=0.;
        if(joint<2.5 || joint>3.5){
          if(joint>3.5){
            vec3 centre=joint<4.5?eyeCentres[0]:eyeCentres[1];
            mat2 glance=turnY(pianistLook.x), lift=turnY(-pianistLook.y);
            localPos-=centre;
            localPos.yz=lift*localPos.yz;
            localPos.xz=glance*localPos.xz;
            localPos+=centre;
            localNormal.yz=lift*localNormal.yz;
            localNormal.xz=glance*localNormal.xz;
          }
          float w=joint>1.5?1.:smoothstep(1.44,1.565,pos.y);
          vec3 pivot=vec3(.069,1.565,.082);
          mat2 pitch=turnY(-pianistPose.w*w), yaw=turnY(pianistPose.x*w);
          mat2 cant=turnY(pianistLook.z*w);
          localPos-=pivot;
          localPos.xy=cant*localPos.xy;
          localPos.yz=pitch*localPos.yz;
          localPos.xz=yaw*localPos.xz;
          localPos+=pivot;
          localNormal.xy=cant*localNormal.xy;
          localNormal.yz=pitch*localNormal.yz;
          localNormal.xz=yaw*localNormal.xz;
        }else{
          vec2 knuckle=vec2(1.318,.324);
          float group=smoothstep(-.36,-.333,pos.x);
          float curl=mix(pianistPose.y,pianistPose.z,group)*smoothstep(.316,.36,pos.z);
          mat2 bend=turnY(-curl);
          localPos.yz=knuckle+bend*(pos.yz-knuckle);
          localNormal.yz=bend*localNormal.yz;
        }
      }
      if(surface.x>18.5&&surface.x<21.5){
        if(surface.x<19.5){
          localPos=vec3(pos.x*basinShape.x,basinShape.z,pos.z*basinShape.y);
        }else if(surface.x<20.5){
          float wave=sin(washMotion.x*15.-pos.y*16.)*.0018*(1.-pos.y);
          localPos=vec3((pos.x+wave)*basinShape.w,mix(basinShape.z,.9983,pos.y),-.0174+pos.z*basinShape.w);
        }else{
          float t=fract(washMotion.x*2.9+uv.x*.163),angle=uv.x*2.40;
          vec3 flight=vec3(.037*t*cos(angle),.046*4.*t*(1.-t),.037*t*sin(angle));
          localPos=vec3(0.,basinShape.z,-.0174)+basinShape.w*(pos+flight);
        }
      }
      vec3 p=vec3(localPos.x*spin.x+localPos.z*spin.y,localPos.y,-localPos.x*spin.y+localPos.z*spin.x)+offset;
      vec3 n=vec3(localNormal.x*spin.x+localNormal.z*spin.y,localNormal.y,-localNormal.x*spin.y+localNormal.z*spin.x);
      vec3 delta=p-eye;
      float ahead=dot(delta.xz,basis.xy);
      depth=ahead*basis.z+delta.y*basis.w;
      gl_Position=vec4((delta.z*basis.x-delta.x*basis.y)*scale.x,
        (delta.y*basis.z-ahead*basis.w)*scale.y,1.0004*depth-.085,depth);
      world=p; normal=n; tint=col; coords=uv; style=material;
    }`;
  const frag = `
    precision mediump float;
    varying vec3 world,normal,tint;
    varying mediump vec4 figurePoint;
    varying vec2 coords,style;
    varying float depth;
    uniform sampler2D tex, labels, mirrorInk;
    uniform vec3 eye, direction;
    uniform float lamp;
    uniform vec4 power[${powerSlots}];
    uniform vec4 basinShape,washMotion,stallPlanes[3];
    uniform vec2 mirrorState;
    vec4 roomLamp(vec3 p){
      if(p.y<${WORLD.floorHeight.toFixed(3)}){${lightingLayout(WORLD.floors[1],1)}}
      else{${lightingLayout(WORLD.floors[2],2)}}
      return vec4(0.);
    }
    float torchOnGlass(){
      vec3 ray=world-eye;
      float d2=max(.01,dot(ray,ray));
      return lamp*smoothstep(.90,.992,dot(ray*inversesqrt(d2),direction))/(1.+d2*.06);
    }
    ${FIGURE_SURFACE_GLSL}
    vec3 toneAndFog(vec3 color){
      float peak=max(max(color.r,color.g),color.b);
      float excess=max(0.,peak-.62);
      color*=1.-excess*excess/((.42+excess)*max(peak,.001));
      float fog=1.-exp(-max(0.,depth-3.)*.032);
      return mix(color,vec3(.055,.092,.113),min(.87,fog));
    }
    void main(){
      float m=style.x;
      vec4 fixture=roomLamp(world+.025*normal);
      if(m>=22. && m<30.){
        vec3 ray=world-eye;
        float d2=max(.008,dot(ray,ray));
        vec3 view=-ray*inversesqrt(d2);
        float angle=dot(-view,direction);
        float cone=smoothstep(.88,.972,angle)*(.32+.68*smoothstep(.955,.994,angle));
        vec3 paint=shadeFigure(m,tint,figurePoint.xyz,normalize(normal),view,fixture,world,lamp*cone,d2,figurePoint.w);
        gl_FragColor=vec4(toneAndFog(paint),1.);return;
      }
      if(m>18.5&&m<21.5){
        float lit=.19+.54*fixture.w+.64*torchOnGlass();
        if(m<19.5){
          vec2 meters=coords*basinShape.xy;
          float impact=length(meters+vec2(0.,.0174));
          float waves=cos(impact*169.-washMotion.x*14.)*exp(-9.*impact)*washMotion.y;
          float spin=sin(length(meters)*144.+atan(meters.y,meters.x+.00001)*2.+washMotion.x*6.)*washMotion.z;
          float edge=pow(min(1.,length(coords)),8.);
          vec3 water=vec3(.25,.39,.40)+vec3(.16,.17,.15)*(edge+.42*waves+.13*spin);
          water+=vec3(.32,.37,.32)*max(0.,waves-.56);
          gl_FragColor=vec4(water*lit,mix(.36,.73,edge)+.08*abs(waves));return;
        }
        float striation=.5+.5*sin(world.y*190.-washMotion.x*31.);
        float rim=1.-abs(dot(normalize(normal),normalize(eye-world)));
        vec3 jet=mix(vec3(.31,.50,.52),vec3(.81,.90,.86),.34*striation+.53*rim);
        gl_FragColor=vec4(jet*lit,m>20.5?.69:.63+.17*striation);return;
      }
      if(m>17.5&&m<18.5){
        vec3 view=normalize(eye-world);
        float grazing=pow(1.-abs(view.y),2.);
        float stripe=smoothstep(.92,.99,cos(world.z*108.+sin(world.x*36.)))*.018;
        vec3 sheen=mix(vec3(.17,.235,.22),vec3(.40,.48,.45),grazing)+stripe;
        gl_FragColor=vec4(sheen*(.38+.57*fixture.w+.25*torchOnGlass()),1.);return;
      }
      if(m>16.5&&m<17.5){
        float rib=sin(world.x*156.)*.028;
        float cloud=texture2D(tex,(vec2(2.,1.)+.018+fract(coords*.74)*.96)/4.).r;
        gl_FragColor=vec4(vec3(.22,.30,.31)*(.77+cloud*.32+rib)*(.58+.39*fixture.w),1.);return;
      }
      if(m>13.5&&m<14.5){
        // Reflect against the room shell and the partition planes, without a second scene pass.
        vec3 r=reflect(normalize(world-eye),normalize(normal));
        float dx=max(r.x,.001),dz=max(abs(r.z),.001),dy=max(abs(r.y),.001);
        float tx=(11.15-world.x)/dx;
        float tz=abs(mix(.10,7.10,step(0.,r.z))-world.z)/dz;
        float ty=abs(mix(.0,3.2,step(0.,r.y))-world.y)/dy;
        float t=min(tx,min(tz,ty));
        vec3 hit=world+r*t;
        vec2 tile=t==ty?hit.xz:(t==tx?hit.zy:hit.xy);
        vec3 silver=hit.y<1.18?vec3(.235,.325,.287):vec3(.40,.42,.35);
        if(t==ty)silver=r.y>0.?vec3(.26,.29,.28):vec3(.28,.30,.26);
        vec2 edgeUV=abs(fract(tile/.155)-.5);
        silver*=1.-.28*smoothstep(.42,.5,max(edgeUV.x,edgeUV.y));
        if(abs(hit.y-1.19)<.035)silver*=.52;
        if(t==tz && hit.z<.2 && hit.y>2.15 && hit.y<2.82 && abs(mod(hit.x,3.75)-1.875)<1.26)silver=vec3(.32,.45,.46);
        const float front=${WORLD.washroom.frontZ.toFixed(3)},pitch=${WORLD.washroom.pitch.toFixed(3)},halfPitch=pitch*.5;
        const float first=${WORLD.washroom.centres[0].toFixed(3)};
        for(int i=0;i<4;i++){
          float side=first-halfPitch+float(i)*pitch;
          float sideT=(side-world.x)/dx;
          vec3 a=world+sideT*r;
          if(sideT>0.&&sideT<t&&a.z>.14&&a.z<front&&a.y>.21&&a.y<2.14){
            t=sideT;silver=mix(vec3(.23,.33,.29),vec3(.34,.43,.37),a.y/2.14);
            if(a.y>2.09||a.z>front-.04)silver+=.075;
          }
        }
        float faceT=(front-world.z)/(r.z<0.?-dz:dz);
        vec3 a=world+faceT*r;
        float bay=(a.x-first+halfPitch)/pitch;
        if(faceT>0.&&faceT<t&&bay>=0.&&bay<3.&&a.y>.20&&a.y<2.08 &&
            ((bay>=2.&&mirrorState.x<.5)||abs(fract(bay)-.5)>.38)){
          t=faceT;silver=vec3(.22,.32,.28);
          if(abs(fract(bay)-.91)<.015)silver+=.11;
        }
        for(int i=0;i<3;i++){
          if(i==2&&mirrorState.x<.5)continue;
          vec4 leaf=stallPlanes[i];
          vec2 across=vec2(leaf.z,-leaf.w),perpendicular=vec2(leaf.w,leaf.z);
          float incidence=dot(r.xz,perpendicular);
          if(abs(incidence)>.001){
            float ht=dot(leaf.xy-world.xz,perpendicular)/incidence;
            vec3 point=world+ht*r;
            float localX=dot(point.xz-leaf.xy,across);
            if(ht>0.&&ht<t&&abs(localX)<.684&&point.y>.205&&point.y<2.065){
              t=ht;silver=mix(vec3(.215,.295,.254),vec3(.30,.37,.312),point.y*.48);
              if(abs(localX)>.652)silver+=.035;
              if(abs(localX-.484)<.018&&abs(point.y-1.16)<.088)silver=vec3(.42,.45,.40);
              if(abs(localX)<.105&&abs(point.y-1.72)<.050)silver=vec3(.54,.55,.44);
            }
          }
        }
        if(mirrorState.x>.5){
          // A pupil stands at the lip of the reflected last cubicle.
          float st=(first+2.*pitch-.07-world.x)/dx;
          vec3 ghost=world+st*r;
          float side=ghost.z-front-.085;
          if(st>0.&&st<t&&abs(side)<.32&&ghost.y>.09&&ghost.y<1.89){
            // The shoulders stay inside the door; the head leans into the gap.
            float lean=smoothstep(1.31,1.76,ghost.y);
            vec2 head=vec2((side+.12*lean+.037)/.114,(ghost.y-1.68)/.171);
            float shoulder=mix(.115,.192,smoothstep(.94,1.43,ghost.y));
            shoulder=mix(shoulder,.048,smoothstep(1.43,1.57,ghost.y));
            bool coat=ghost.y>.67&&ghost.y<1.58&&abs(side+.035*lean)<shoulder;
            bool legs=ghost.y<.71&&abs(abs(side)-.067)<.038;
            bool lock=ghost.y>1.39&&ghost.y<1.72&&abs(side+.21+(ghost.y-1.45)*.19)<.035;
            if(dot(head,head)<1.||coat||legs||lock){
              silver=vec3(.041,.055,.057);
              if(dot(head,head)<.92 && head.y<.26-head.x*.84 && head.x>-.58){
                silver=vec3(.39,.40,.34)*(.85+.15*head.x);
                if(abs(head.x-.21)<.26&&abs(head.y+.06)<.11)silver=vec3(.075,.083,.073);
              }
              t=st;
            }
          }
        }
        float grain=texture2D(tex,(vec2(.018)+fract(coords*vec2(5.,2.))*.96)/4.).r;
        float edge=min(min(coords.x,1.-coords.x)*2.8,min(coords.y,1.-coords.y));
        silver=mix(silver,vec3(.32,.35,.31),.18+min(.24,t*.016));
        silver=mix(vec3(.26,.24,.17)*grain,silver,smoothstep(.004,.012+(1.-grain)*.085,edge));
        vec3 reflected=silver*(.90+.10*grain)*(.37+.58*fixture.w+.27*torchOnGlass());
        vec2 at=vec2(coords.x,1.-coords.y);
        float mist=1.-smoothstep(.17,.58,length((at-vec2(.50,.52))*vec2(1.27,1.0))+.08*(grain-.5));
        reflected=mix(reflected,vec3(.34,.405,.38),mist*mirrorState.y*(.10+.32*torchOnGlass()));
        if(mirrorState.x>.5 && at.x>.18 && at.x<.82 && at.y>.24 && at.y<.78){
          float stroke=texture2D(mirrorInk,(at-vec2(.18,.24))/vec2(.64,.54)).a;
          reflected=mix(reflected,vec3(.73,.155,.104)*(.70+.30*torchOnGlass()),stroke);
        }
        gl_FragColor=vec4(reflected,1.);return;
      }
      if(m>14.5 && m<15.5){
        vec3 view=normalize(world-eye);
        float elev=max(view.y,0.);
        vec3 night=mix(vec3(.185,.275,.315),vec3(.038,.083,.143),smoothstep(0.,.65,elev));
        vec3 moon=normalize(vec3(.79,.155,.52));
        float radius=length(view-moon);
        float disk=1.-smoothstep(.011,.013,radius);
        float haze=exp(-radius*21.);
        night+=vec3(.20,.25,.26)*haze;
        night=mix(night,vec3(.86,.91,.86),disk);
        gl_FragColor=vec4(night,1.);return;
      }
      if(m>11.5 && m<12.5){
        float facing=abs(dot(normalize(normal),normalize(eye-world)));
        float streak=texture2D(tex,(vec2(2.,1.)+.01+fract(coords)*.98)/4.).r;
        gl_FragColor=vec4(tint*(.76+.16*streak),.018+.067*pow(1.-facing,2.));return;
      }
      if(m>12.5 && m<13.5){
        // A low-detail corridor reflection in oxidised silver. Trace the hallway
        // planes analytically: no second scene pass or reflection texture.
        vec3 r=reflect(normalize(world-eye),normalize(normal));
        float fy=world.y<${WORLD.floorHeight.toFixed(3)}?0.:${WORLD.floorHeight.toFixed(3)};
        float tz=abs((mix(${hall.z1.toFixed(3)},${hall.z2.toFixed(3)},step(0.,r.z))-world.z)/max(abs(r.z),.008));
        float ty=abs((fy+3.2*step(0.,r.y)-world.y)/max(abs(r.y),.008));
        float t=min(min(tz,ty),${WORLD.width.toFixed(1)});
        vec3 hit=world+t*r;
        vec3 silver=vec3(.21,.245,.238);
        if(ty<tz){
          if(r.y>0.){
            float tileLight=1.-smoothstep(.33,.71,abs(mod(hit.x-2.+2.85,5.7)-2.85));
            tileLight*=1.-smoothstep(.05,.26,abs(hit.z-8.98));
            silver+=vec3(.29,.31,.29)*tileLight*fixture.w;
          }else{
            silver=vec3(.13,.15,.146)+.023*smoothstep(.5,3.5,hit.x);
          }
        }else{
          silver=mix(vec3(.16,.20,.18),vec3(.29,.31,.28),smoothstep(.94,1.16,hit.y-fy));
          if(r.z>0.){
            float first=fy>1.?2.20:12.66;
            float pane=1.-smoothstep(1.68,1.82,abs(mod(hit.x-first+2.06,4.12)-2.06));
            pane*=smoothstep(.68,.77,hit.y-fy)*(1.-smoothstep(2.72,2.82,hit.y-fy))*step(first-1.8,hit.x);
            silver+=vec3(.07,.10,.12)*pane;
          }
        }
        silver=mix(silver,vec3(.16,.185,.18),smoothstep(13.,49.,t)*.82);
        float patina=texture2D(tex,(vec2(0.,0.)+.015+fract(coords*3.7)*.965)/4.).r;
        float edge=min(min(coords.x,1.-coords.x),min(coords.y,1.-coords.y)*2.);
        silver=mix(vec3(.22,.203,.163)*patina,silver,smoothstep(.003,.029+(1.-patina)*.028,edge));
        gl_FragColor=vec4(silver*(.93+.07*patina)*(.50+.49*fixture.w+.25*torchOnGlass()),1.);return;
      }
      vec3 base=tint;
      if(m<-.5) {
        vec4 ink=texture2D(labels,coords);
        if(ink.a<.31)discard;
        base*=ink.rgb;
      }
      else {
        float atlasIndex=m>15.5?14.:m;
        vec2 cell=vec2(mod(atlasIndex,4.),floor(atlasIndex/4.));
        base*=texture2D(tex,(cell+.008+fract(coords)*.984)/4.).rgb;
      }
      if(m>15.5 && m<16.5){
        // The floor darkens where water settles beneath the porcelain and at the drain.
        float sinkZ=min(abs(world.z-3.),abs(world.z-4.52));
        vec2 under=vec2((world.x-.40)*1.6,sinkZ*2.1);
        vec2 grate=(world.xz-vec2(2.02,3.75))*vec2(2.8,2.1);
        float damp=max(1.-smoothstep(.04,1.,dot(under,under)),1.-smoothstep(.02,1.,dot(grate,grate)));
        base*=mix(vec3(1.),vec3(.65,.73,.68),damp);
      }
      if(m>10.5 && m<11.5 && world.x<.11 && world.y<.87){
        float nearTap=min(abs(world.z-3.),abs(world.z-4.52));
        float drip=(1.-smoothstep(.04,.29,nearTap))*(.45+.55*cos(nearTap*114.));
        base*=mix(vec3(1.),vec3(.73,.72,.61),drip*smoothstep(.06,.38,world.y));
      }
      vec3 n=normalize(normal);
      vec3 illumination=vec3(.145,.198,.233)*(.77+.14*n.y+.085*n.z);
      if(fixture.w>.5){
        vec3 v=fixture.xyz-world;
        float d2=dot(v,v), diffuse=max(0.,dot(n,v*inversesqrt(max(d2,.02))));
        illumination+=vec3(.33,.36,.32)+vec3(.95,1.,.84)*1.32*(.34+.66*diffuse)/(1.+d2*.115);
      }
      vec3 ray=world-eye;
      float dist2=max(.008,dot(ray,ray));
      vec3 toSurface=ray*inversesqrt(dist2);
      float angle=dot(toSurface,direction);
      float cone=smoothstep(.88,.972,angle)*(.32+.68*smoothstep(.955,.994,angle));
      illumination+=vec3(1.,.90,.72)*lamp*cone*(.4+.6*max(0.,dot(n,-toSurface)))*2.1/(1.+dist2*.075);
      // Negative emission identifies a switch-controlled tube or pilot.
      float emission=style.y<0.?-style.y*fixture.w:style.y;
      vec3 color=base*(illumination+vec3(emission));
      gl_FragColor=vec4(toneAndFog(color),1.);
    }`;
  function shader(type,source) {
    const s=gl.createShader(type); gl.shaderSource(s,source); gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vert)); gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniforms={};
  for(const key of ['eye','offset','basis','scale','spin','tex','labels','lamp','direction','power[0]','basinShape','washMotion','stallPlanes[0]','mirrorInk','mirrorState','pianistPose','pianistLook','eyeCentres[0]']) uniforms[key]=gl.getUniformLocation(program,key);
  if(SCHOOL_PROPS.eyeCentres?.length===6)gl.uniform3fv(uniforms['eyeCentres[0]'],SCHOOL_PROPS.eyeCentres);
  const attributes=['pos','norm','col','uv','surface'].map(name=>gl.getAttribLocation(program,name));
  attributes.forEach(index=>gl.enableVertexAttribArray(index));
  function artboard(w,h){const c=document.createElement('canvas'); c.width=w;c.height=h;return c;}
  function upload(canvas,unit,mips) {
    gl.activeTexture(gl.TEXTURE0+unit);
    const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(mips) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  let seed=24937;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const atlas=artboard(512,512), ctx=atlas.getContext('2d');
  const PLASTER=0,TILE=1,WOOD=2,STEEL=3,PAINT=4,CEILING=5,GLASS=6,PAPER=7,CHALK=8,FABRIC=9,PLAIN=10;
  const GLAZED_TILE=11,OCTAGON_TILE=16;
  for(let m=0;m<16;m++){
    const c=artboard(128,128), k=c.getContext('2d');
    k.fillStyle=['#cbd1c9','#c4c7bd','#c4b6a2','#c5cac6','#c8c9bf','#b4bdb5','#c5dfdf','#e1dece','#c9d1bf','#c6c3b7'][m]||'#ecece7';
    k.fillRect(0,0,128,128);
    for(let i=0;i<(m===TILE?1650:800);i++){
      k.fillStyle=rnd()>.47?'rgba(255,255,250,.21)':'rgba(27,32,30,.15)';
      const s=m===TILE?1+rnd()*2:1;
      k.fillRect(rnd()*128,rnd()*128,s,s);
    }
    if(m===TILE||m===CEILING){
      k.fillStyle='rgba(24,31,26,.34)';k.fillRect(0,0,2,128);k.fillRect(0,0,128,2);
      if(m===CEILING){k.fillStyle='rgba(48,52,45,.28)';for(let x=4;x<128;x+=8)for(let y=4;y<128;y+=8)k.fillRect(x,y,1,2);}
    }
    if(m===WOOD||m===GLASS||m===PAINT||m===PLASTER){
      const lines=m===WOOD?80:m===GLASS?48:15;
      for(let i=0;i<lines;i++){
        k.fillStyle=m===GLASS?'rgba(242,250,246,.14)':'rgba(36,34,25,.055)';
        const h=7+rnd()*120;k.fillRect(rnd()*128,rnd()*128,1+rnd()*3,h);
      }
    }
    if(m===CHALK){k.strokeStyle='rgba(238,242,222,.18)';for(let i=0;i<12;i++){k.beginPath();let x=rnd()*128,y=rnd()*128;k.moveTo(x,y);k.lineTo(x+4+rnd()*11,y+rnd()*2);k.stroke();}}
    ctx.drawImage(c,(m%4)*128,Math.floor(m/4)*128);
  }
  // The Seoryeong washroom used glazed square wall tiles and octagonal floor
  // mosaics. Bake their bevels, grout and worn glaze into existing atlas slots.
  function washroomTiles(cell,octagons){
    const c=artboard(128,128),k=c.getContext('2d');
    let state=octagons?5939:7831;
    function noise(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;}
    k.fillStyle=octagons?'#70766d':'#aaaca3';k.fillRect(0,0,128,128);
    for(let row=0;row<4;row++)for(let col=0;col<4;col++){
      const x=col*32+1,y=row*32+1,size=30,cut=octagons?5:0;
      const shade=Math.round(228+noise()*18);
      k.fillStyle='rgb('+shade+','+shade+','+(shade-4)+')';
      k.beginPath();k.moveTo(x+cut,y);k.lineTo(x+size-cut,y);k.lineTo(x+size,y+cut);
      k.lineTo(x+size,y+size-cut);k.lineTo(x+size-cut,y+size);k.lineTo(x+cut,y+size);
      k.lineTo(x,y+size-cut);k.lineTo(x,y+cut);k.closePath();k.fill();
      k.fillStyle='#ffffef70';k.fillRect(x+cut+1,y,size-2*cut-2,1);
      k.fillStyle='#29342639';k.fillRect(x+cut,y+size-1,size-2*cut,1);
      for(let fleck=0;fleck<14;fleck++){
        k.fillStyle=fleck%2?'#fffffa24':'#343b3020';
        k.fillRect(x+4+noise()*21,y+4+noise()*21,1+noise()*1.5,1);
      }
      if(noise()<.14){
        k.strokeStyle='#66645260';k.lineWidth=.55;k.beginPath();k.moveTo(x+3,y+2);
        k.lineTo(x+6,y+7);k.lineTo(x+5,y+10);k.lineTo(x+9,y+15);k.stroke();
      }
    }
    ctx.drawImage(c,(cell%4)*128,Math.floor(cell/4)*128);
  }
  washroomTiles(GLAZED_TILE,false);washroomTiles(14,true);
  upload(atlas,0,true);gl.uniform1i(uniforms.tex,0);gl.uniform1i(uniforms.labels,1);
  const labelCanvas=artboard(2048,1024), lc=labelCanvas.getContext('2d'), labelIndex=new Map();
  function signTexture(text,type='room'){
    const key=type+text;if(labelIndex.has(key))return labelIndex.get(key);
    const i=labelIndex.size, x=(i%8)*256,y=Math.floor(i/8)*80;
    const palette=type==='exit'?['#286153','#e3f2d8']:type==='red'?['#773933','#f2ddbe']:type==='paper'?['#cec5a6','#383f37']:['#c9c3ac','#252e29'];
    lc.fillStyle=palette[0];lc.fillRect(x,y,256,80);lc.strokeStyle=palette[1];lc.lineWidth=2;
    lc.strokeRect(x+5,y+5,246,70);lc.fillStyle=palette[1];lc.textAlign='center';lc.textBaseline='middle';
    lc.font='bold '+(text.length>9?24:text.length>6?29:38)+'px Malgun Gothic, sans-serif';
    lc.fillText(text,x+128,y+42,224);
    for(const side of [12,244]){lc.beginPath();lc.arc(x+side,y+40,2.2,0,Math.PI*2);lc.fill();}
    if(type==='score'){
      lc.fillStyle='#d0c4a0';lc.fillRect(x,y,256,80);
      lc.strokeStyle='#514c40';lc.fillStyle='#413d34';lc.lineWidth=1;
      for(const left of [9,136])for(let j=0;j<3;j++){
        const top=y+10+j*22;
        for(let l=0;l<5;l++){lc.beginPath();lc.moveTo(x+left,top+l*2);lc.lineTo(x+left+108,top+l*2);lc.stroke();}
        for(let n=0;n<10;n++){const px=x+left+6+n*10,py=top+2+((n*7+j*3)%8);lc.fillRect(px,py,3,2);lc.fillRect(px+2,py-5,1,6);}
      }
      lc.fillStyle='#8c816b';lc.fillRect(x+127,y,2,80);
    }
    if(type==='study'){
      // Draw in portrait coordinates; the UV rectangle is stretched onto the easel sheet.
      lc.save();lc.translate(x,y);lc.scale(2.56,.8);
      lc.fillStyle='#c2b59b';lc.fillRect(0,0,100,100);
      const stroke=(pts,c,lw)=>{
        lc.strokeStyle=c;lc.lineWidth=lw;lc.beginPath();lc.moveTo(...pts[0]);
        for(const pt of pts.slice(1))lc.lineTo(...pt);
        lc.stroke();
      };
      const bust=[[16,88],[23,78],[42,70],[44,61],[38,58],[35,48],[32,42],[34,28],
        [39,20],[49,15],[59,17],[64,23],[66,32],[64,38],[68,45],[63,47],[62,55],
        [57,61],[56,67],[69,74],[79,80],[85,89]];
      stroke(bust,'#736b5d',2.7);stroke([[36,31],[43,23],[54,22],[63,28]],'#807665',3);
      stroke([[46,38],[54,35],[60,37]],'#6a6358',2.6);
      stroke([[52,39],[55,40],[59,39]],'#756c62',1.5);
      stroke([[57,42],[55,48],[59,49]],'#796f60',1.6);
      stroke([[53,53],[58,52],[61,53]],'#70675b',1.5);
      stroke([[40,47],[39,42],[36,42]],'#807563',1.3);
      stroke([[43,59],[49,63],[56,61]],'#847561',2.3);
      stroke([[43,69],[55,75],[69,74]],'#8d806b',2);
      for(let j=0;j<8;j++)stroke([[36+j*.77,32+j*.76],[39+j*.8,43+j*1.6]],'#958771',.8);
      stroke([[14,91],[89,91]],'#968978',1.2);
      lc.restore();
    }
    if(type==='tornSeal'){
      lc.save();lc.translate(x,y);lc.scale(2.56,.8);
      lc.fillStyle='#e3c68b';lc.fillRect(0,0,100,100);
      lc.strokeStyle='#b29464';lc.lineWidth=.6;
      for(let j=0;j<55;j++){
        const px=(j*37)%98,py=(j*23)%97;
        lc.beginPath();lc.moveTo(px,py);lc.lineTo(px+2,py-.4);lc.stroke();
      }
      lc.strokeStyle='#934334';lc.lineWidth=1.3;lc.strokeRect(6,6,88,88);
      lc.lineWidth=2.1;
      lc.beginPath();lc.arc(50,48,30,0,Math.PI*2);lc.stroke();
      lc.fillStyle='#9d3529';lc.font='bold 46px Batang, serif';lc.fillText('封',50,50);
      lc.beginPath();lc.moveTo(35,80);lc.lineTo(64,79);lc.stroke();
      lc.restore();
    }
    if(type==='fieldNote'){
      lc.fillStyle='#c9bd98';lc.fillRect(x,y,256,80);
      lc.fillStyle='#443e33';lc.font='bold 16px Malgun Gothic, sans-serif';
      lc.textAlign='left';lc.fillText(text,x+14,y+19);
      for(let j=0;j<5;j++){
        lc.fillStyle='#9e947b';lc.fillRect(x+13,y+27+j*10,224,1);
        lc.fillStyle='#706859';lc.fillRect(x+15,y+24+j*10,41+(j*73)%145,2);
      }
      lc.fillStyle='#8c5347';lc.strokeStyle='#8c5347';lc.strokeRect(x+207,y+49,28,19);
      lc.font='11px Malgun Gothic, sans-serif';lc.fillText('인',x+216,y+63);
    }
    if(type==='chalkMark'){
      lc.clearRect(x,y,256,80);
      lc.save();lc.translate(x+128,y+43);lc.scale(1.76,1);lc.rotate(-.035);
      lc.fillStyle='#d4d2b4';lc.font='bold 49px Batang, serif';lc.textAlign='center';
      lc.fillText(text,0,0);lc.restore();
    }
    const result=[(x+1)/2048,(y+1)/1024,(x+255)/2048,(y+79)/1024];labelIndex.set(key,result);return result;
  }
  const colorCache=new Map();
  function rgb(h){
    if(colorCache.has(h))return colorCache.get(h);
    const n=parseInt(h.slice(1),16), c=[(n>>16)/255,((n>>8)&255)/255,(n&255)/255];colorCache.set(h,c);return c;
  }
  const assetBuffers=new Map();
  function decodeBlock(encoded){
    return new DataView(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer);
  }
  function assetBuffersFor(name){
    if(!assetBuffers.has(name)){
      const blocks=SCHOOL_PROPS.models[name].map(decodeBlock);
      assetBuffers.set(name,blocks);
    }
    return assetBuffers.get(name);
  }
  // Preserve the sculpt's corner normals and AO with one indexed draw per figure.
  function figureMesh(name){
    const [position,triangles,joints]=assetBuffersFor(name);
    const shading=decodeBlock(SCHOOL_PROPS.figureAttributes[name]);
    const vertices=[],indices=new Uint16Array(triangles.byteLength/7*3);
    const known=new Map();
    // Interpolate the painted shadows under her eyes. The lip line and hair keep their own edges.
    const pigment=new Set(name==='pianist'?SCHOOL_PROPS.complexion:[]);
    const skin=pigment.size?new Float32Array(position.byteLength/6*4):null;
    if(skin){
      for(let i=0;i<triangles.byteLength;i+=7){
        const swatch=triangles.getUint8(i+6);
        if(joints.getUint8(i/7)!==2 || !pigment.has(swatch))continue;
        const color=rgb(SCHOOL_PROPS.palette[swatch][0]);
        for(let corner=0;corner<3;corner++){
          const row=triangles.getUint16(i+corner*2,true)*4;
          for(let axis=0;axis<3;axis++)skin[row+axis]+=color[axis];
          skin[row+3]++;
        }
      }
    }
    let next=0;
    for(let i=0;i<triangles.byteLength;i+=7){
      const swatch=triangles.getUint8(i+6),joint=joints?.getUint8(i/7)||0;
      const [hex,surface]=SCHOOL_PROPS.palette[swatch],color=rgb(hex);
      const painted=joint===2 && pigment.has(swatch);
      for(let corner=0;corner<3;corner++){
        const id=triangles.getUint16(i+2*corner,true),key=(id*257+(painted?256:swatch))*8+joint;
        if(!known.has(key)){
          const index=vertices.length/13;
          if(index>65535)throw new Error('Figure exceeds the WebGL vertex limit: '+name);
          known.set(key,index);
          const p=id*6,n=id*4;
          vertices.push(position.getInt16(p,true)*.0001,position.getInt16(p+2,true)*.0001,position.getInt16(p+4,true)*.0001,
            shading.getInt8(n)/127,shading.getInt8(n+1)/127,shading.getInt8(n+2)/127,
            painted?skin[n]/skin[n+3]:color[0],painted?skin[n+1]/skin[n+3]:color[1],painted?skin[n+2]/skin[n+3]:color[2],
            shading.getUint8(n+3)/255,0,surface,joint?-4-joint:0);
        }
        indices[next++]=known.get(key);
      }
    }
    const buffer=gl.createBuffer(),elements=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    return {buffer,elements,count:indices.length};
  }
  function meshBuilder(){
    const data=[];let originX=0,originZ=0,turn=0,co=1,si=0;
    function set(x=0,z=0,yaw=0){originX=x;originZ=z;turn=yaw;co=Math.cos(turn);si=Math.sin(turn);}
    function face(points,normal,color,mat=PLAIN,emit=0,customUV=null){
      const tint=rgb(color), nx=normal[0]*co+normal[2]*si,nz=-normal[0]*si+normal[2]*co,ny=normal[1];
      const density=mat===TILE?1.35:mat===GLAZED_TILE?1/.615:mat===OCTAGON_TILE?1/.56:.75;
      const vertex=points.map((p,i)=>{
        const px=p[0]*co+p[2]*si+originX, py=p[1],pz=-p[0]*si+p[2]*co+originZ;
        const horizontal=Math.abs(ny)>.7;
        const u=customUV?customUV[i][0]:(horizontal||Math.abs(nz)>Math.abs(nx)?px:pz)*density;
        const v=customUV?customUV[i][1]:(horizontal?pz:py)*density;
        return [px,py,pz,nx,ny,nz,...tint,u,v,mat,emit];
      });
      for(const i of points.length===3?[0,1,2]:[0,1,2,0,2,3])data.push(...vertex[i]);
    }
    function asset(name,scale=[1,1,1],offset=[0,0,0]){
      const [positions,triangles]=assetBuffersFor(name),points=[];
      for(let i=0;i<positions.byteLength;i+=6){
        points.push(scale.map((s,axis)=>positions.getInt16(i+axis*2,true)*.0001*s+offset[axis]));
      }
      for(let i=0;i<triangles.byteLength;i+=7){
        const a=points[triangles.getUint16(i,true)],b=points[triangles.getUint16(i+2,true)],c=points[triangles.getUint16(i+4,true)];
        const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
        const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,len=Math.hypot(nx,ny,nz);
        if(len<1e-9)continue;
        const [tint,mat]=SCHOOL_PROPS.palette[triangles.getUint8(i+6)];
        face([a,b,c],[nx/len,ny/len,nz/len],tint,mat);
      }
    }
    function box(x,y,z,w,h,d,c,m=PLAIN,e=0){
      const a=x-w/2,b=x+w/2,f=z-d/2,g=z+d/2,l=y-h/2,u=y+h/2;
      face([[a,l,g],[b,l,g],[b,u,g],[a,u,g]],[0,0,1],c,m,e);
      face([[b,l,f],[a,l,f],[a,u,f],[b,u,f]],[0,0,-1],c,m,e);
      face([[b,l,g],[b,l,f],[b,u,f],[b,u,g]],[1,0,0],c,m,e);
      face([[a,l,f],[a,l,g],[a,u,g],[a,u,f]],[-1,0,0],c,m,e);
      face([[a,u,g],[b,u,g],[b,u,f],[a,u,f]],[0,1,0],c,m,e);
      face([[a,l,f],[b,l,f],[b,l,g],[a,l,g]],[0,-1,0],c,m,e);
    }
    function beam(a,b,r,color,material=STEEL) {
      const v=b.map((n,i)=>n-a[i]), len=Math.hypot(...v);
      if(len<.001)return;
      const d=v.map(n=>n/len);
      const cross=(u,w)=>[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
      const u0=cross(d,Math.abs(d[1])>.92?[1,0,0]:[0,1,0]);
      const u=u0.map(n=>n/Math.hypot(...u0)), w=cross(d,u);
      const ends=[u,w,u.map(n=>-n),w.map(n=>-n)];
      for(let i=0;i<4;i++){
        const e=ends[i],f=ends[(i+1)%4],offset=(p,vec)=>p.map((x,j)=>x+vec[j]*r);
        face([offset(a,e),offset(b,e),offset(b,f),offset(a,f)],e.map((x,j)=>(x+f[j])*.707),color,material);
      }
    }
    function round(x,y,z,rx,ry,rz,c,m=PLAIN){
      const rings=5, slices=8;
      function point(a,b){const h=Math.cos(b);return[x+rx*h*Math.sin(a),y+ry*Math.sin(b),z+rz*h*Math.cos(a)];}
      for(let j=0;j<rings;j++)for(let i=0;i<slices;i++){
        const a=i*2*Math.PI/slices, b=-Math.PI/2+j*Math.PI/rings, da=2*Math.PI/slices,db=Math.PI/rings;
        face([point(a,b),point(a+da,b),point(a+da,b+db),point(a,b+db)],[Math.cos(b+db/2)*Math.sin(a+da/2),Math.sin(b+db/2),Math.cos(b+db/2)*Math.cos(a+da/2)],c,m);
      }
    }
    function label(x,y,z,w,h,text,type='room',emit=.07){
      const [u,v,r,b]=signTexture(text,type);
      // On the front (+Z) side of the plaque, the reader's right is local +X.
      face([[x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z]],[0,0,1],'#ffffff',-1,emit,[[u,v],[r,v],[r,b],[u,b]]);
    }
    function finish(){
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
      return {buffer,count:data.length/13};
    }
    return {set,face,asset,box,beam,round,label,finish};
  }
  const enamel='#587169',trim='#3c514c', wall='#a4a99a',iron='#394449',oak='#795e43',dark='#242d30',cream='#d2c8a5';
  function furniture(m,p){
    const {box:B,round:R,label:L}=m;
    const w=p.w||1,d=p.d||.65,y=p.y||0;
    const half=w/2;
    const leg=(x,z,h=.72)=>B(x,h/2,z,.064,h,.064,iron,STEEL);
    const table=(height,topColor)=>{
      B(0,height,0,w,.10,d,topColor,WOOD);
      B(0,height-.10,0,w*.86,.14,d*.83,'#514736',WOOD);
      for(const x of [-w*.42,w*.42])for(const z of [-d*.39,d*.39])leg(x,z,height-.1);
    };
    const cabinet=(height,c,lockers=false)=>{
      B(0,height*.5,0,w,height,d,c,STEEL);
      const count=Math.max(1,Math.round(w/(lockers?.50:.69))),step=w/count;
      for(let i=0;i<count;i++){
        const x=-half+step*(i+.5);
        B(x,height*.5,d/2+.012,step-.045,height-.08,.025,lockers?'#697b74':'#7c8373',STEEL);
        B(x+step*.30,height*.49,d/2+.045,.04,.12,.035,'#b6b3a2',STEEL);
        if(lockers){for(let j=0;j<3;j++)B(x,height*.88-j*.042,d/2+.032,step*.41,.016,.012,'#34413f');}
        else B(x,height*.77,d/2+.034,step*.65,height*.34,.009,'#3e5854',GLASS);
      }
      B(0,.05,.014,w+.026,.09,d+.045,trim);
    };
    switch(p.type){
      case 'piano':{
        m.asset('grand',[w/2.62,1,d/2.20]);
        // Printed score follows the fold of the two editable Blender leaves.
        const [u,v,r,b]=signTexture('악보','score'),middle=(u+r)/2;
        for(const s of [-1,1]){
          const edge=s*w*.193,spine=s*w*.007;
          const corners=[[spine,1.461,.454],[edge,1.440,.425],[edge,1.079,.571],[spine,1.094,.599]];
          const border=s<0?u:r;
          m.face(corners,[0,.36,.93],'#d7cdb1',-1,.045,[[middle,v],[border,v],[border,b],[middle,b]]);
        }
        break;
      }
      case 'metronome':
        B(0,y+.025,0,.22,.05,.18,'#59402e',WOOD);
        for(const s of [-1,1]){
          m.face([[s*.105,y+.05,.085],[s*.105,y+.05,-.085],[s*.039,y+.38,-.031],[s*.039,y+.38,.031]],[s,.13,0],oak,WOOD);
        }
        m.face([[-.105,y+.05,.085],[.105,y+.05,.085],[.039,y+.38,.031],[-.039,y+.38,.031]],[0,.15,1],'#ad9871',WOOD);
        m.beam([.001,y+.065,.096],[-.033,y+.36,.049],.009,'#3c352d',STEEL);
        B(-.018,y+.23,.074,.049,.027,.021,'#e2c77d',STEEL);break;
      case 'labtable':table(.86,'#79887c');B(0,.96,-d*.26,w*.80,.10,.2,'#52635d',STEEL);break;
      case 'desk':case 'broadcast':
        table(.78,oak);
        if(p.type==='broadcast'){
          B(0,.92,0,w*.74,.20,d*.63,'#48534e',STEEL);
          for(let i=0;i<7;i++)B((i-3)*w*.09,1.031,0,.035,.027,d*.34,'#b5b9a5');
          B(-w*.31,1.14,0,.04,.35,.04,iron);R(-w*.31,1.33,0,.07,.11,.07,dark);
        }break;
      case 'bench':
        B(0,.47,0,w,.12,d,oak,WOOD);for(const x of [-w*.36,w*.36])B(x,.22,0,.12,.44,d*.78,iron,STEEL);break;
      case 'pianoBench':
        B(0,.48,0,w,.095,d,'#342f2e',FABRIC);
        B(0,.409,0,w-.048,.065,d-.023,'#514537',WOOD);
        for(const x of [-w*.41,w*.41])for(const z of [-d*.33,d*.33])B(x,.205,z,.065,.41,.072,'#40382f',WOOD);
        for(const side of [-1,1])R(side*w*.50,.389,0,.045,.055,.055,'#968264',STEEL);
        break;
      case 'chair':
        B(0,.45,0,w,.08,d,oak,WOOD);B(0,.72,-d*.39,w,.33,.06,oak,WOOD);
        for(const x of [-w*.39,w*.39])for(const z of [-d*.35,d*.35])leg(x,z,z>0?.43:.64);
        break;
      case 'cabinet':if(p.room!=='infirmary')cabinet(1.64,'#677465');break;
      case 'locker':case 'rescue':
        cabinet(1.83,'#455e58',true);
        if(p.type==='rescue')L(0,1.4,d/2+.05,Math.min(w*.60,.48),.16,'분실물');break;
      case 'shelf':
        for(const x of [-half,half])B(x,.87,0,.09,1.74,d,'#6d634a',WOOD);
        for(const h of [.10,.62,1.14,1.68])B(0,h,0,w,.07,d,'#75694e',WOOD);
        for(let i=0;i<5;i++){B((i-2)*w*.15,.80,0,.12,.31,d*.66,i%2?'#78867c':'#977c56',PAPER);}
        break;
      case 'bed':
        B(0,.47,0,w,.20,d,'#bac1a9',FABRIC);B(0,.61,-d*.32,w*.73,.13,d*.22,'#d1c9af',FABRIC);
        B(0,.598,d*.12,w+.022,.065,d*.47,'#7c9184',FABRIC);
        for(const x of [-w*.45,w*.45])for(const z of [-d*.44,d*.44])leg(x,z,.48);
        B(0,.62,-d*.48,w,.39,.055,'#849087',STEEL);break;
      case 'washbasin':
        m.asset('washbasin',[1,1,1],[0,0,-d/2]);break;
      case 'toilet':{
        m.asset(p.type,[1,1,1],[0,0,-d/2]);
        // Use the Seoryeong castings' inner rings so the water meets the ceramic.
        const y=.2515,rx=.092,rz=.100,z=.429-d/2;
        for(let i=0;i<20;i++){
          const p1=i*Math.PI/10,p2=(i+1)*Math.PI/10;
          m.face([[0,y,z],[rx*Math.cos(p2),y,z+rz*Math.sin(p2)],[rx*Math.cos(p1),y,z+rz*Math.sin(p1)]],[0,1,0],'#97a99d',18);
        }break;
      }
      case 'stallDoor':
        m.asset('stallDoor');
        L(0,1.72,.053,.135,.094,String(p.number).padStart(2,'0'),'exit',.035);break;
      case 'stallSide':
        B(0,1.164,0,w,1.90,d,'#719186',PAINT);
        B(0,2.122,0,w+.024,.035,d+.008,'#a5afa1',STEEL);
        B(0,.216,0,w+.015,.024,d,'#667875',STEEL);
        for(const z of [d*.36,-d*.36]){
          B(0,.11,z,.038,.22,.044,'#939b8e',STEEL);
          B(0,.026,z,.091,.052,.09,iron,STEEL);
        }break;
      case 'stallJamb':
        B(0,1.16,0,w,1.91,d,'#829689',PAINT);
        B(0,2.127,0,w,.03,d+.013,'#a8afa4',STEEL);
        B(0,.108,0,.045,.216,.042,'#8f9a8c',STEEL);break;
      case 'rollHolder':
        B(0,.77,-.032,.20,.14,.08,'#777f79',STEEL);
        B(0,.79,.013,.205,.045,.115,'#a9aba0',STEEL);
        B(0,.738,.046,.15,.085,.055,'#d4d0b6',PAPER);
        B(0,.67,.078,.136,.083,.008,'#c9c5aa',PAPER);break;
      case 'washDrain':
        B(0,.011,0,w,.018,d,'#676f67',STEEL);
        for(let i=-3;i<=3;i++)B(0,.022,i*.024,w*.72,.006,.009,dark,STEEL);break;
      case 'lightSwitch':{
        const z=d*.5;
        B(0,y,0,w+.009,.161,d,'#6b6b5b',STEEL);
        B(0,y,z,w,.15,.015,'#c5bea6',PAINT);
        B(0,y,z+.009,.055,.093,.009,'#565b51',PLAIN);
        B(0,y-.003,z+.018,.048,.078,.013,'#e1d6b8',PAINT);
        B(0,y-.024,z+.027,.024,.006,.003,'#cfa06b',PLAIN,.47);
        B(0,y+.053,z+.011,.019,.008,.004,'#97b59a',PLAIN,-1);
        for(const yy of [-.063,.065])B(0,y+yy,z+.012,.008,.005,.003,'#777a70',STEEL);
        break;
      }
      case 'washMirror':{
        const z=d/2+.012,mid=1.73,low=1.22,high=2.24;
        B(0,mid,0,w,high-low,d,'#4f615d',STEEL);
        m.face([[-half+.04,low+.028,z],[half-.04,low+.028,z],[half-.04,high-.028,z],[-half+.04,high-.028,z]],
          [0,0,1],'#b2c2bb',14,0,[[0,0],[1,0],[1,1],[0,1]]);
        B(0,mid,z+.004,.012,high-low-.045,.008,'#868e83',STEEL);
        B(0,low-.015,.065,w+.07,.035,.16,'#8d988d',STEEL);
        B(0,high+.116,.009,1.12,.104,.095,'#43524f',STEEL);
        B(0,high+.104,.064,1.00,.042,.033,'#f0dcad',PLAIN,-.85);
        for(const x of [-half+.26,half-.25]){
          B(x,low+.126,.095,.128,.235,.09,'#bdb2a0',PAINT);
          B(x,low+.278,.085,.082,.067,.075,'#535c57',STEEL);
          B(x,low+.13,.145,.060,.070,.004,'#917654',PAPER);
        }break;
      }
      case 'janitorRack':{
        B(0,.35,-.085,.97,.70,.28,'#7f8879',STEEL);
        B(0,.705,-.06,1.02,.046,.34,'#a1a597',STEEL);
        B(0,.731,-.046,.81,.012,.22,'#58645b',STEEL);
        for(const x of [-.39,.39])B(x,.764,-.041,.074,.076,.32,'#a7ab9d',STEEL);
        B(.38,1.34,-.19,.036,1.16,.04,'#6f7d72',STEEL);
        m.beam([.38,.88,-.19],[.38,.88,.025],.025,'#8e9a8e',STEEL);
        m.beam([-.52,.08,.12],[-.69,1.52,-.17],.019,'#927856',WOOD);
        B(-.52,.079,.12,.29,.09,.12,'#767562',FABRIC);
        break;
      }
      case 'mirror':{
        if(!p.room?.startsWith('corridor')){
          B(0,1.43,0,w,1.60,Math.max(d,.1),trim,STEEL);B(0,1.43,d/2+.018,w-.10,1.51,.025,'#8ba6aa',GLASS,.17);break;
        }
        const low=.22,high=2.33,mid=(low+high)/2,z=d/2+.019;
        B(0,mid,0,w,high-low,d,'#615346',WOOD);
        B(0,mid,z-.011,w-.048,high-low-.050,.018,'#3c403c',STEEL);
        const h=(w-.077)/2;
        m.face([[-h,low+.04,z],[h,low+.04,z],[h,high-.04,z],[-h,high-.04,z]],
          [0,0,1],'#c3c8bb',13,0,[[0,0],[1,0],[1,1],[0,1]]);
        for(const side of [-1,1])for(const y of [low+.18,high-.19])
          B(side*(w/2-.029),y,z+.006,.057,.046,.013,'#a89f86',STEEL);
        break;
      }
      case 'board':
        B(0,1.67,0,w,1.1,d,oak,WOOD);B(0,1.67,d/2+.015,w-.09,1.0,.02,'#35584c',CHALK);
        B(0,1.10,d/2+.045,w+.07,.07,.15,oak,WOOD);B(-w*.22,1.16,d/2+.066,.13,.035,.035,cream);
        B(w*.31,1.166,d/2+.066,.17,.058,.080,'#927967',FABRIC);
        if(p.room==='music'){
          const z=d/2+.029,staff='#9ba899';
          for(let i=0;i<5;i++)B(0,1.68+i*.064,z,w*.81,.008,.004,staff);
          for(const [i,step] of [4,3,4,3,4,0,2,1,-1].entries()){
            const x=w*(-.32+i*.066),y=1.696+step*.032;
            B(x,y,z+.005,.052,.028,.005,'#c2c6b1');B(x+.024,y+.06,z+.005,.009,.12,.005,'#bdc2ac');
          }
        }
        break;
      case 'speaker':
        B(0,y||2.58,0,w,.4,d,'#6e7263',STEEL);
        for(let j=0;j<6;j++)B(0,(y||2.58)-.12+j*.05,d/2+.01,w*.78,.015,.013,dark);break;
      case 'stairs':{
        const n=9;for(let i=0;i<n;i++){
          const h=.11*(i+1),z=-d/2+d*(i+.5)/n;
          B(0,h/2,z,w,h,d/n+.002,'#8e978a',TILE);B(0,h+.006,z-d/n*.43,w,.012,.048,'#c3bb86',STEEL);
        }break;
      }
      case 'gate':
        B(0,1.25,0,w,2.5,d,trim,STEEL);
        for(const side of [-1,1]){
          const x=side*w*.245;
          B(x,1.23,d/2+.016,w*.475,2.36,.035,'#4c635b',STEEL);
          B(x,1.70,d/2+.041,w*.38,.92,.022,'#729397',GLASS,.13);
          B(x,.75,d/2+.047,w*.38,.70,.026,'#6b7769',PAINT);
          B(side*w*.055,1.20,d/2+.08,.04,.28,.06,'#bebca6',STEEL);
        }
        L(0,2.64,.02,1.02,.24,'비상구','exit',.45);break;
      case 'plinth':
        B(0,.40,0,w*.88,.80,d*.88,'#8f958a',PLASTER);
        B(0,.81,0,w,.065,d,'#b6baa8',PLASTER);B(0,.875,0,.48,.073,.32,'#9f9f90',PLASTER);
        R(0,1.06,0,.33,.20,.16,'#c7c5b6',PLASTER);R(.015,1.26,.006,.106,.175,.11,'#c6c1af',PLASTER);
        R(.022,1.50,.018,.164,.225,.15,'#d3ceba',PLASTER);
        R(.012,1.62,-.002,.171,.13,.152,'#b9b8a8',PLASTER);
        R(.025,1.51,.163,.036,.063,.041,'#d8d0b9',PLASTER);
        for(const s of [-1,1]){
          R(.022+s*.144,1.49,.002,.031,.061,.032,'#c4beaa',PLASTER);
          m.beam([.022+s*.04,1.566,.153],[.022+s*.101,1.558,.12],.018,'#c4bdab',PLASTER);
        }
        m.beam([-.263,1.115,.071],[.10,.963,.133],.023,'#b3b4a8',PLASTER);
        break;
      case 'easel':{
        for(const s of [-1,1])m.beam([s*w*.42,.018,d*.43],[s*w*.12,1.89,-d*.11],.039,oak,WOOD);
        m.beam([0,.018,-d*.47],[0,1.72,-d*.09],.043,oak,WOOD);
        m.beam([-w*.34,.59,d*.25],[w*.34,.59,d*.25],.037,'#745d42',WOOD);
        B(0,.77,d*.30,w*.86,.067,d*.25,'#82694b',WOOD);
        const hw=w*.35,lo=.80,hi=1.72,zLow=d*.28,zHigh=d*.045;
        const sheet=[[-hw,hi,zHigh],[hw,hi,zHigh],[hw,lo,zLow],[-hw,lo,zLow]];
        const [u,v,r,b]=signTexture('석고 소묘','study');
        m.face(sheet,[0,.20,1],'#ffffff',-1,.05,[[u,v],[r,v],[r,b],[u,b]]);
        m.face(sheet.map(([x,y,z])=>[x,y,z-.018]),[0,-.20,-1],'#9f906f',WOOD);
        for(const s of [-1,1])m.beam([s*hw,lo,zLow],[s*hw,hi,zHigh],.014,'#806c53',WOOD);
        B(0,hi+.014,zHigh,.14,.046,.084,trim,STEEL);
        break;
      }
      case 'cloth':{
        // A hem and one turned corner distinguish the folded rag at floor level.
        B(-.004,y+.005,.001,.268,.009,.168,'#aaa89a',FABRIC);
        const grid=[];
        for(let j=0;j<=3;j++)for(let i=0;i<=6;i++){
          const corner=Math.max(0,(i-4)/2)*Math.max(0,(j-1)/2);
          grid.push([(i-3)*.047-.045*corner,y+.015+.004*Math.sin(i*2.12+j*.54)+.033*corner,
            (j-1.5)*.059+.004*Math.sin(i*1.7)-.038*corner]);
        }
        for(let j=0;j<3;j++)for(let i=0;i<6;i++){
          const k=j*7+i;
          m.face([grid[k],grid[k+7],grid[k+8],grid[k+1]],[.05*Math.sin(i*2.12),1,.025],
            i===5?'#c5c3b1':'#dad7c3',FABRIC);
        }
        for(let i=0;i<6;i++)m.beam(grid[i],grid[i+1],.0018,'#abae9f',FABRIC);
        break;
      }
      case 'heart':
        m.asset('heart',[1.55,1.55,1.55],[0,y,0]);break;
      case 'notebook':
        m.asset('notebook',[w/.37,1,d/.26],[0,y,0]);break;
    }
  }
  const rise=WORLD.floorHeight;
  function floorSurface(m,r,y,up,color,material,cutStairs){
    const cuts=cutStairs?WORLD.stairs.filter(h=>h.x1<r.x2 && h.x2>r.x1 && h.z1<r.z2 && h.z2>r.z1):[];
    const xs=[r.x1,r.x2,...cuts.flatMap(h=>[Math.max(r.x1,h.x1),Math.min(r.x2,h.x2)])].sort((a,b)=>a-b);
    const zs=[r.z1,r.z2,...cuts.flatMap(h=>[Math.max(r.z1,h.z1),Math.min(r.z2,h.z2)])].sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const x1=xs[i-1],x2=xs[i],z1=zs[j-1],z2=zs[j],x=(x1+x2)/2,z=(z1+z2)/2;
      if(x2-x1<.001||z2-z1<.001||cuts.some(h=>x>h.x1 && x<h.x2 && z>h.z1 && z<h.z2))continue;
      m.face([[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]],[0,up?1:-1,0],color,material);
    }
  }
  function buildFloor(plan,floor){
    const m=meshBuilder(),g=meshBuilder(),{box:B,set:S,label:L,face:F}=m;
    const washroom=plan.rooms.find(r=>r.id==='restroom');
    function glazing(x,y,z,w,h,color){
      g.face([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],[0,0,1],color,12);
    }
    for(const r of plan.rooms){
      const cx=(r.x1+r.x2)/2,w=r.x2-r.x1;
      const hall=r.id.startsWith('corridor');
      const c=hall?'#96a099':r.id==='music'||r.id==='art'||r.id.startsWith('class')?'#9b8d76':'#a7aa99';
      S();floorSurface(m,r,0,true,r===washroom?'#93988a':c,r===washroom?OCTAGON_TILE:TILE,floor===2);
      floorSurface(m,r,3.2,false,'#b9beaf',CEILING,floor===1);
      if(hall){
        for(const z of [r.z1+.23,r.z2-.23])B(cx,.0025,z,w-.15,.005,.12,'#61796c',TILE);
        for(const z of [r.z1+.24,r.z1+.32])B(cx,3.15,z,w-.22,.043,.044,'#898d7c',STEEL);
        for(let x=r.x1+1;x<r.x2;x+=3.5)B(x,3.13,r.z1+.28,.082,.068,.18,'#727c74',STEEL);
      }
    }
    // Subtract each actual window aperture from every overlapping wall band.
    const bands=[[0,.18,.18,trim,STEEL],[.18,1.07,.15,enamel,PAINT],[1.07,1.13,.178,'#79867a',WOOD],[1.13,3.04,.14,wall,PLASTER],[3.04,rise,.16,'#93998b',PLASTER]];
    const washFinish=[[0,.055,'#374a41',STEEL],[.055,1.16,'#7e998b',GLAZED_TILE],
      [1.16,1.22,'#46574a',STEEL],[1.22,2.38,'#cecbb0',GLAZED_TILE],
      [2.38,2.405,'#c5c7b5',STEEL],[2.405,3.2,'#b7b7a8',PLASTER]];
    for(const s of plan.walls){
      const alongX=s.z1===s.z2, line=alongX?s.z1:s.x1;
      const washSide=!washroom?0:line===(alongX?washroom.z1:washroom.x1)?1:
        line===(alongX?washroom.z2:washroom.x2)?-1:0;
      const from=alongX?Math.min(s.x1,s.x2):Math.min(s.z1,s.z2), end=alongX?Math.max(s.x1,s.x2):Math.max(s.z1,s.z2);
      const holes=plan.windows.filter(o=>(o.axis==='x')===alongX && Math.abs((alongX?o.z:o.x)-line)<.02).map(o=>{
        const center=alongX?o.x:o.z;
        return {from:Math.max(from,center-o.width/2),to:Math.min(end,center+o.width/2),bottom:o.sill,top:o.head};
      }).filter(o=>o.from<o.to);
      const parts=[...new Set([from,end,...holes.flatMap(o=>[o.from,o.to])])].sort((a,b)=>a-b);
      for(let i=1;i<parts.length;i++){
        const center=(parts[i-1]+parts[i])/2,length=parts[i]-parts[i-1];
        const hole=holes.find(o=>center>o.from && center<o.to);
        S(alongX?center:line,alongX?line:center,alongX?0:Math.PI/2);
        for(const [low,hi,depth,c,mat] of bands){
          const chunks=hole?[[low,Math.min(hi,hole.bottom)],[Math.max(low,hole.top),hi]]:[[low,hi]];
          for(const [bot,top] of chunks)if(top>bot+.0001)B(0,(top+bot)/2,0,length,top-bot,depth,c,mat);
        }
        if(!washSide)continue;
        const a=Math.max(parts[i-1],alongX?washroom.x1:washroom.z1);
        const b=Math.min(parts[i],alongX?washroom.x2:washroom.z2);
        if(b<=a)continue;
        // Face only the washroom, across the same door/window cuts as the structure.
        const surface=line+washSide*.095,normal=alongX?[0,0,washSide]:[washSide,0,0];
        const point=(u,y)=>alongX?[u,y,surface]:[surface,y,u];
        S();
        for(const [low,high,tone,material] of washFinish){
          const strips=hole?[[low,Math.min(high,hole.bottom)],[Math.max(low,hole.top),high]]:[[low,high]];
          for(const [bot,top] of strips)if(top>bot+.0001){
            F([point(a,bot),point(b,bot),point(b,top),point(a,top)],normal,tone,material);
          }
        }
      }
    }
    for(const win of plan.windows){
      const {width:w,sill,head}=win, y=(sill+head)/2,h=head-sill;
      const yard=win.kind==='yard',inside=win.kind==='classroom',tone=inside?'#675640':'#526e6b';
      const yaw=win.yaw??(win.axis==='x'?0:Math.PI/2);
      S(win.x,win.z,yaw);g.set(win.x,win.z,yaw);
      const frameMaterial=inside?WOOD:STEEL;
      for(const side of [-1,1])B(side*(w/2-.032),y,0,.064,h,.20,tone,frameMaterial);
      B(0,head-.031,0,w,.062,.20,tone,frameMaterial);
      // The reveal runs through the single wall. Separate casing and sill lips
      // sit on each room face so the window retains depth from either approach.
      B(0,sill+.017,0,w+.07,.078,.30,inside?'#8b7559':'#8c9b91',frameMaterial);
      if(inside)for(const zFace of [-.112,.112]){
        for(const side of [-1,1])B(side*w/2,y,zFace,.067,h+.046,.029,'#927d60',WOOD);
        B(0,head,zFace,w+.07,.055,.029,'#927d60',WOOD);
      }
      B(0,sill+.068,0,w-.09,.023,.066,'#3f4842',STEEL);
      const divs=inside?(w>2.2?2:1):Math.max(2,Math.round(w/1.18));
      for(let j=1;j<divs;j++)B(w*(j/divs-.5),y,.018,.029,h-.08,.051,tone,frameMaterial);
      if(inside){
        B(w/2-.068,sill+.30,-.026,.054,.143,.051,'#887b5d',STEEL);
      }else B(0,head-h*.23,.024,w-.08,.029,.05,'#607b78',STEEL);
      if(win.clerestory){
        F([[-w/2+.05,sill+.046,0],[w/2-.05,sill+.046,0],[w/2-.05,head-.046,0],[-w/2+.05,head-.046,0]],[0,0,1],'#9faea1',17,.06);
      }else glazing(0,y,0,w-.10,h-.1,yard?'#779196':'#8e9f97');
      if(yard && win.axis==='x'){
        // Raking moonlight broken up by the window mullions.
        S();
        const near=win.z-.14,far=Math.max(win.z-2.7,win.z-head*.87);
        for(let j=0;j<divs;j++){
          const x1=win.x-w/2+j*w/divs+.09,x2=x1+w/divs-.19;
          F([[x1-.36,.013,near],[x2-.36,.013,near],[x2-2.2,.013,far],[x1-2.2,.013,far]],[0,1,0],'#97b1b1',TILE,.11);
        }
      }
    }
    for(const d of plan.doors){
      const dir=Math.atan2(d.normalX,d.normalZ),w=d.width;
      S(d.x,d.z,dir);g.set(d.x,d.z,dir);
      const localSign=(d.axis==='x'?Math.cos(dir):-Math.sin(dir));
      const side=(d.slide||-1)*Math.sign(localSign||1);
      B(0,2.99,0,w,.82,.16,wall,PLASTER);
      B(0,2.57,0,w+.12,.09,.22,oak,WOOD);B(0,2.25,0,w+.14,.12,.29,'#634e39',WOOD);
      for(const v of [-1,1]){
        B(v*(w/2-.023),1.275,0,.112,2.55,.255,'#715b43',WOOD);
        B(v*(w/2+.014),1.14,.144,.087,2.28,.074,'#937b59',WOOD);
      }
      if(d.room==='music'){
        const insidePull=side*(w/2-.08);
        B(insidePull,.96,-.132,.063,.190,.016,'#433d33',STEEL);
        B(insidePull,.96,-.146,.033,.142,.018,'#ab9774',STEEL);
      }
      glazing(0,2.41,0,w-.10,.23,'#788b88');
      B(0,2.42,0,.038,.24,.06,oak,WOOD);
      B(0,.012,0,w,.024,.26,'#897e68',STEEL);
      for(const z of [-.05,.038])B(0,.026,z,w,.013,.017,'#44483f',STEEL);
      const leaf=w*.52, xx=side*(w/2+leaf/2+.04);
      B(side*(leaf+.13)*.5,2.25,.158,w+leaf+.23,.067,.095,'#857961',STEEL);
      if(d.room==='restroom')continue;
      for(let k=0;k<2;k++){
        const off=xx+side*(1-k)*.105,z=.119+k*.066, low=1.04,top=2.11;
        B(off,.55,z,leaf,1.03,.055,'#86704f',WOOD);
        B(off,.51,z+.034,leaf-.13,.73,.018,'#6b5c44',WOOD);
        for(const v of [-1,1])B(off+v*(leaf/2-.033),1.58,z,.066,1.11,.055,oak,WOOD);
        B(off,top+.018,z,leaf,.07,.055,oak,WOOD);
        glazing(off,(low+top)/2,z,leaf-.11,top-low,'#91a197');
        B(off,1.83,z,leaf-.10,.032,.042,oak,WOOD);
        if(k===1){
          B(off-side*(leaf/2-.090),.96,z+.033,.074,.222,.019,'#342f29',STEEL);
          B(off-side*(leaf/2-.090),.96,z+.048,.041,.169,.017,'#b8a477',STEEL);
        }
      }
    }
    for(const s of plan.signs){
      S(s.x,s.z,s.yaw);
      if(s.type==='room'){
        // One enamel blade. The same lettering faces visitors from either end of the hall.
        B(0,s.y+.074,0,.13,.24,.065,'#545b52',STEEL);
        B(0,s.y+.166,.435,.059,.052,.90,'#64685b',STEEL);
        B(0,s.y,.458,.068,.294,.79,'#655f4f',STEEL);
        const cx=s.x+Math.sin(s.yaw)*.458,cz=s.z+Math.cos(s.yaw)*.458;
        for(const side of [-1,1]){
          S(cx,cz,s.yaw+side*Math.PI/2);
          L(0,s.y,.0355,.764,.26,s.text,'room',.12);
        }
      }else{
        B(0,s.y,.028,.64,.242,.068,'#515a50',STEEL);
        L(0,s.y,.065,.61,.208,s.text,'exit',.26);
      }
    }
    for(const [i,light] of plan.lights.entries()){
      S(light.x,light.z);const warm=(i%4===1||i%7===2);
      const len=1.22;
      B(0,3.135,0,len+.13,.11,.32,'#657169',STEEL);
      B(0,3.074,0,len+.08,.035,.27,'#b9c6b1',STEEL);
      for(const z of [-.063,.063])B(0,3.045,z,len,.047,.044,warm?'#efddba':'#d3e5d9',PLAIN,-1.);
    }
    const movable=new Set(['mannequin','notebook','heart','cloth']);
    for(const p of plan.props){
      if(movable.has(p.type)||p.type==='stallDoor'&&p.number<=2)continue;
      S(p.x,p.z,p.yaw);furniture(m,p);
    }
    return {opaque:m.finish(),glass:g.finish()};
  }
  function buildStairs(){
    const m=meshBuilder(),{box:B,beam,face:F}=m;
    const railWood='#795f45',railMetal='#68796d',concrete='#7e877e';
    // Posts end at the handrail. Horizontal runs also serve the two sides
    // of the turn, but never cross a walking lane on the half landing.
    function railing(x1,z1,y1,x2,z2,y2){
      const span=Math.hypot(x2-x1,z2-z1),count=Math.max(1,Math.ceil(span/.72));
      for(const [height,thickness,color,material] of [[.90,.050,railWood,WOOD],[.45,.023,railMetal,STEEL]])
        beam([x1,y1+height,z1],[x2,y2+height,z2],thickness,color,material);
      for(let i=0;i<=count;i++){
        const t=i/count,level=y1+(y2-y1)*t;
        B(x1+(x2-x1)*t,level+.43,z1+(z2-z1)*t,.033,.86,.033,railMetal,STEEL);
      }
    }
    for(const stair of WORLD.stairs){
      const {x1,x2,z1,z2,landing,flights}=stair,[lower,upper]=flights;
      const centerX=(x1+x2)/2,midY=landing.y,slab=.16;
      B(centerX,midY-slab/2,(landing.z1+landing.z2)/2,x2-x1,slab,landing.z2-landing.z1,'#a8a79a',TILE);
      for(const run of flights){
        const w=run.x2-run.x1,x=(run.x1+run.x2)/2;
        const going=(run.topZ-run.bottomZ)/run.steps,lift=run.rise/run.steps,sign=Math.sign(going);
        for(let i=0;i<run.steps;i++){
          const front=run.bottomZ+i*going,back=front+going,y=run.base+(i+1)*lift;
          F([[run.x1,y,front],[run.x2,y,front],[run.x2,y,back],[run.x1,y,back]],[0,1,0],'#a4a394',TILE);
          F([[run.x1,y-lift,front],[run.x2,y-lift,front],[run.x2,y,front],[run.x1,y,front]],[0,0,-sign],concrete,PLASTER);
          B(x,y+.004,front+sign*.036,w-.025,.008,.047,'#bcb48a',STEEL);
          for(const side of [-1,1]){
            const edge=side<0?run.x1:run.x2;
            F([[edge,y,front],[edge,y,back],[edge,y-slab,back],[edge,y-lift-slab,front]],
              [side,0,0],concrete,PLASTER);
          }
        }
        const bottom=run.base-slab,top=run.base+run.rise-slab;
        F([[run.x1,bottom,run.bottomZ],[run.x2,bottom,run.bottomZ],[run.x2,top,run.topZ],[run.x1,top,run.topZ]],
          [0,-1,run.rise/(run.topZ-run.bottomZ)],'#7d8981',PLASTER);
        for(const edge of [run.x1+.048,run.x2-.048])
          railing(edge,run.bottomZ,run.base,edge,run.topZ,run.base+run.rise);
      }
      for(const edge of [x1+.048,x2-.048]){
        railing(edge,z1+.05,midY,edge,landing.z2,midY);
        railing(edge,z1+.05,rise,edge,z2,rise);
      }
      railing(x1+.048,z1+.05,midY,x2-.048,z1+.05,midY);
      railing(x1+.048,z1+.05,rise,x2-.048,z1+.05,rise);
      // The two entrances share a threshold in plan and are on separate stories.
      // Guard only the adjacent drop at each level.
      railing(upper.x1+.048,z2,0,upper.x2-.048,z2,0);
      railing(lower.x1+.048,z2,rise,lower.x2-.048,z2,rise);
      for(const edge of [x1,x2])B(edge,rise-.10,(z1+z2)/2,.032,.20,z2-z1,concrete,PLASTER);
      for(const edge of [z1,z2])B(centerX,rise-.10,edge,x2-x1,.20,.032,concrete,PLASTER);
      // From either incoming flight this marker points to the two real runs.
      const text=lower.x1<upper.x1?'1층 ←   → 2층':'2층 ←   → 1층';
      m.set(centerX,0);
      B(0,midY+1.43,.101,1.05,.27,.044,'#545e52',STEEL);
      m.label(0,midY+1.43,.125,1.02,.24,text,'exit',.21);
      B(0,midY+1.87,.113,.64,.13,.085,'#566057',STEEL);
      B(0,midY+1.86,.165,.54,.078,.052,'#d1d8bd',PLAIN,.50);
      m.set();
    }
    return m.finish();
  }
  function buildYard(){
    const m=meshBuilder(),{box:B,face:F,beam}=m;
    const yardWindows=WORLD.floors[2].windows.filter(w=>w.kind==='yard');
    const edge=yardWindows[0]?.z??10.95;
    const yardZ=edge+26, mid=WORLD.width*.53, length=46, width=24, ground=-.43;
    const stripe='#bac1ac',ironwork='#81938c';
    for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
      m.set(mid,yardZ,a);F([[-121,-20,-121],[121,-20,-121],[121,100,-121],[-121,100,-121]],[0,0,1],'#ffffff',15);
    }
    m.set();F([[mid-130,ground,-110],[mid+130,ground,-110],[mid+130,ground,145],[mid-130,ground,145]],[0,1,0],'#62736d',PLASTER,.15);
    B(mid,ground+.011,yardZ,length+5,.02,width+5,'#8c8674',PLASTER,.17);
    const stripeY=ground+.032;
    for(const v of [-1,1])B(mid,stripeY,yardZ+v*width/2,length,.014,.095,stripe,PLAIN,.28);
    for(const x of [mid-length/2,mid,mid+length/2])B(x,stripeY,yardZ,.095,.014,width,stripe,PLAIN,.28);
    for(let i=0;i<28;i++){
      const t=i*2*Math.PI/28,t2=(i+1)*2*Math.PI/28;
      const a1=3.06,a2=3.16;
      F([[mid+Math.cos(t)*a1,stripeY+.01,yardZ+Math.sin(t)*a1],[mid+Math.cos(t2)*a1,stripeY+.01,yardZ+Math.sin(t2)*a1],[mid+Math.cos(t2)*a2,stripeY+.01,yardZ+Math.sin(t2)*a2],[mid+Math.cos(t)*a2,stripeY+.01,yardZ+Math.sin(t)*a2]],[0,1,0],stripe,PLAIN,.26);
    }
    for(const side of [-1,1]){
      const x=mid+side*length/2,back=x+side*1.42, goal='#c3c5b8', gw=4.1;
      for(const z of [yardZ-gw/2,yardZ+gw/2]){
        B(x,ground+1.02,z,.085,2.04,.085,goal,STEEL,.27);
        beam([x,ground+2.04,z],[back,ground+.06,z],.041,ironwork);
        B(x-side*2.55,stripeY,z+(z>yardZ?1.7:-1.7),5.1,.014,.087,stripe,PLAIN,.26);
      }
      B(x,ground+2.04,yardZ,.085,.085,gw+.085,goal,STEEL,.31);
      B(x-side*5.1,stripeY,yardZ,.087,.014,gw+3.4,stripe,PLAIN,.26);
      for(let j=0;j<=8;j++){
        const z=yardZ-gw/2+gw*j/8;beam([x,ground+2.02,z],[back,ground+.04,z],.012,'#83938a');
      }
      for(let j=0;j<=5;j++)B(x+(back-x)*j/5,ground+2.02-j*.39,yardZ,.023,.019,gw,'#83938a');
    }
    // The chain fence and trees belong to the outdoor scene at ground level on both floors.
    for(const fenceZ of [yardZ+width*.5+5.8]){
      for(let x=mid-58;x<mid+61;x+=3.5)B(x,ground+.88,fenceZ,.06,1.78,.06,ironwork,STEEL);
      for(const y of [.55,1.1,1.74])B(mid,ground+y,fenceZ,120,.034,.044,ironwork,STEEL);
    }
    function canopy(x,y,z,rx,h,rz){
      const layers=[[0,.58],[.25,1],[.66,.86],[1,.15]],slices=8;
      for(let l=1;l<layers.length;l++)for(let k=0;k<slices;k++){
        const angle=k*2*Math.PI/slices;
        function p(layer,side){
          const [dy,r]=layers[layer],a=angle+(side*2*Math.PI/slices)+.14*layer;
          return[x+rx*r*Math.cos(a),y+dy*h,z+rz*r*Math.sin(a)];
        }
        F([p(l-1,0),p(l-1,1),p(l,1),p(l,0)],[Math.cos(angle),l===1?-.32:.48,Math.sin(angle)],l===3?'#475d59':'#384e49',PLAIN,.15);
      }
    }
    for(let i=0;i<16;i++){
      const x=mid-57+i*7.55+rnd()*2.9,z=yardZ+width/2+9+rnd()*4,h=4.3+rnd()*2.6;
      B(x,ground+1.38,z,.38,2.76,.36,'#544d44',WOOD);
      canopy(x,ground+2.04,z,2.5+rnd()*1.2,h,2.4+rnd()*.7);
    }
    // Keep a second row in the oblique sightline down the gallery.
    for(let i=0;i<7;i++){
      const x=mid+length*.62+4+rnd()*3,z=edge-.5+i*5.6;
      B(x,ground+1.24,z,.32,2.48,.33,'#4d4b42',WOOD);
      canopy(x,ground+1.8,z,2.5,4.8+rnd()*1.4,2.2);
    }
    for(let i=0;i<7;i++){
      const x=mid-50+i*17,z=yardZ+width/2+27+i%3*6,h=4+i%4*1.1;
      B(x,ground+h/2,z,10+i%3*2,h,5,'#53666a',PLASTER,.16);
      for(let j=0;j<4;j++)if((i+j)%3!==1)B(x-3.6+j*2.2,ground+h-1.1,z-2.52,.72,.48,.02,'#bcad83',PLAIN,.55);
    }
    return m.finish();
  }
  function actor(kind){
    if(kind==='model')return figureMesh('mannequin');
    if(kind==='shadow')return figureMesh('pianist');
    const m=meshBuilder(), {box:B,round:R}=m;
    if(kind==='heart'){
      m.asset('heart',[1,1,1],[.022,1.145,.159]);
      return m.finish();
    }
    if(kind==='sheet'){
      m.asset('shroud');
      return m.finish();
    }
    const shirt='#697b88',head='#c6aa93',pants='#37464f';
    for(const s of [-1,1]){
      R(s*.118,.19,.038,.09,.13,.14,'#303435');
      R(s*.108,.52,0,.09,.31,.10,pants); R(s*.106,.84,0,.106,.21,.127,pants);
      R(s*.265,1.26,0,.083,.21,.093,shirt);R(s*.274,.99,.022,.065,.15,.074,head);
      R(s*.271,.848,.024,.065,.081,.055,head);
    }
    R(0,1.19,0,.22,.32,.15,shirt);R(0,1.48,0,.079,.082,.08,head);
    R(0,1.646,0,.135,.18,.122,head);
    R(0,1.76,-.014,.14,.086,.128,'#333434');
    B(0,1.19,-.139,.32,.36,.14,'#545640',FABRIC);
    B(.27,.94,.12,.09,.09,.20,'#5e6e70',STEEL);B(.27,.94,.221,.074,.073,.012,'#eee9ce',PLAIN,.8);
    return m.finish();
  }
  const plans={1:buildFloor(WORLD.floors[1],1),2:buildFloor(WORLD.floors[2],2)};
  const entry=WORLD.washEntry;
  const entryLeaves=entry.panels.map((_,index)=>{
    const m=meshBuilder(),B=m.box,w=entry.width;
    B(0,.56,0,w,1.05,.058,'#677e73',PAINT);
    for(const side of [-1,1]){
      B(side*(w/2-.027),1.57,0,.054,1.09,.066,trim,STEEL);
      B(0,.54,side*.032,w-.11,.88,.015,'#72887d',PAINT);
      if(index===1){
        const x=entry.handleX,z=side*.047;
        B(x,1.04,z,.080,.218,.016,'#444d47',STEEL);
        B(x,1.04,z+side*.016,.031,.142,.026,'#a39f88',STEEL);
      }
    }
    B(0,2.113,0,w,.058,.066,trim,STEEL);
    B(0,1.075,0,w,.062,.065,trim,STEEL);
    B(0,1.60,0,w-.09,1.00,.014,'#83958c',GLASS,.025);
    B(0,1.78,0,w-.035,.026,.035,trim,STEEL);
    return m.finish();
  });
  const stairsMesh=buildStairs(), yardMesh=buildYard();
  const actors={model:actor('model'),sheet:actor('sheet'),peer:actor('peer'),shadow:actor('shadow'),heart:actor('heart')}, pickups={};
  const piano=WORLD.floors[2].props.find(p=>p.type==='piano');
  const seal=meshBuilder();
  const stripY=x=>1.24+(x/piano.w+.48)*.68+.006;
  function paperMark(x,z,w,d,color,level=0){
    const a=x-w/2,b=x+w/2,f=z-d/2,t=z+d/2;
    seal.face([[a,stripY(a)+level,f],[b,stripY(b)+level,f],[b,stripY(b)+level,t],[a,stripY(a)+level,t]],[-.25,.97,0],color,PAPER,.12);
  }
  // The upper half sticks to the lid; the inscribed end folds over the rim
  // so the seal is still legible at a standing player's near-horizontal angle.
  const edgeZ=piano.d*.29+.007;
  paperMark(.35,edgeZ-.09,.22,.18,'#d7bf7e');
  paperMark(.35,edgeZ-.10,.016,.13,'#96372e',.002);
  function foldedPaper(x,y,w,h,color,z){
    const a=x-w/2,b=x+w/2;
    seal.face([[a,stripY(a)+y,z],[b,stripY(b)+y,z],[b,stripY(b)+y-h,z],[a,stripY(a)+y-h,z]],[0,0,1],color,PAPER,.15);
  }
  foldedPaper(.35,0,.22,.25,'#d7bf7e',edgeZ);
  for(const [dx,y,w,h] of [[0,-.012,.017,.205],[0,-.047,.115,.016],[-.043,-.075,.017,.064],[.033,-.132,.075,.018],[0,-.2,.105,.016]])
    foldedPaper(.35+dx,y,w,h,'#96372e',edgeZ+.003);
  const sealMesh=seal.finish(),barrier=meshBuilder(),secondary=WORLD.stairs.find(s=>s.id==='east');
  for(const [index,flight] of secondary.flights.entries()){
    const level=index===0?0:rise,z=index===0?flight.bottomZ:flight.topZ,center=(flight.x1+flight.x2)/2;
    for(const x of [flight.x1+.08,flight.x2-.08])barrier.box(x,level+.45,z,.063,.90,.063,trim,STEEL);
    barrier.beam([flight.x1+.08,level+.83,z],[center,level+.68,z],.023,'#985746',STEEL);
    barrier.beam([center,level+.68,z],[flight.x2-.08,level+.83,z],.023,'#985746',STEEL);
    barrier.box(center,level+.67,z,.10,.13,.065,'#a49065',STEEL);
  }
  const barrierMesh=barrier.finish();
  for(const plan of Object.values(WORLD.floors))for(const p of plan.props){
    if(!['notebook','heart','cloth'].includes(p.type))continue;
    const m=meshBuilder();furniture(m,{...p,y:0});pickups[p.type]={mesh:m.finish(),...p};
  }
  function hardwareAsset(name){
    const m=meshBuilder();m.asset(name);return m.finish();
  }
  const handleMesh=hardwareAsset('tapHandle'),plugMesh=hardwareAsset('basinPlug');
  const stallMeshes=WORLD.floors[1].props.filter(p=>p.type==='stallDoor'&&p.number<=2).map(p=>{
    const m=meshBuilder();furniture(m,p);return m.finish();
  });
  const fluids=meshBuilder(),waterTone='#a8c7bd';
  const circle=(i,n)=>[Math.cos(i*Math.PI*2/n),Math.sin(i*Math.PI*2/n)];
  for(let i=0;i<22;i++){
    const a=circle(i,22),b=circle(i+1,22);
    fluids.face([[0,0,0],[b[0],0,b[1]],[a[0],0,a[1]]],[0,1,0],waterTone,19,0,[[0,0],b,a]);
  }
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){
    const a=circle(i,7),b=circle(i+1,7);
    const point=(k,h)=>[k[0]*(.0064+.0033*h),h,k[1]*(.0064+.0033*h)];
    fluids.face([point(a,j/4),point(a,(j+1)/4),point(b,(j+1)/4),point(b,j/4)],
      [a[0],0,a[1]],waterTone,20);
  }
  for(let i=0;i<7;i++){
    const s=.0026,uv=Array(3).fill([i,0]);
    fluids.face([[-s,0,0],[0,.006,s],[s,0,0]],[0,.4,.9],waterTone,21,0,uv);
    fluids.face([[0,0,-s],[s,.005,0],[0,0,s]],[.8,.5,0],waterTone,21,0,uv);
  }
  const fluidMesh=fluids.finish();
  // Original elliptical inner casting, from the drain flange to the overflow.
  // Invert the volume of each tapered ring to keep the waterline on the glaze.
  const bowl=[[.657,.0324,.0261],[.6795,.1836,.09135],[.738,.270,.14355],
    [.801,.3186,.174],[.8253,.3310,.18105]];
  function ringVolume(a,b,t){
    const dx=b[1]-a[1],dz=b[2]-a[2];
    return (b[0]-a[0])*t*(a[1]*a[2]+t*((a[1]*dz+a[2]*dx)*.5+t*dx*dz/3));
  }
  const capacities=[0];
  for(let i=1;i<bowl.length;i++)capacities.push(capacities[i-1]+ringVolume(bowl[i-1],bowl[i],1));
  function waterline(volume){
    const v=Math.min(1,Math.max(0,volume))*capacities[capacities.length-1];
    let i=1;
    while(i<bowl.length-1&&v>capacities[i])i++;
    const a=bowl[i-1],b=bowl[i],slice=v-capacities[i-1];
    let low=0,high=1;
    for(let n=0;n<8;n++){
      const mid=(low+high)*.5;
      if(ringVolume(a,b,mid)<slice)low=mid;else high=mid;
    }
    const t=(low+high)*.5;
    return a.map((x,k)=>x+(b[k]-x)*t);
  }
  const stallPlanes=new Float32Array(12);
  // Only the mirror shader sees this alternate pose of the locked third door.
  const phantom=WORLD.stallPose(2,.74);
  stallPlanes.set([phantom.x,phantom.z,Math.cos(phantom.yaw),Math.sin(phantom.yaw)],8);
  const basinActors=[0,1].map(()=>({opened:1,handle:0,plug:0,ripple:0,volume:0,pose:null}));
  let lastFixtureTime=null,lastTick=null,snapshotTime=0;
  function updateWashroom(game,now,gameNow){
    const state=game?.washroom;
    if(game?.tickAt!==lastTick){lastTick=game?.tickAt;snapshotTime=now;}
    const gameTime=Number.isFinite(gameNow)?gameNow:(game?.tickAt??0)+(now-snapshotTime)*1000;
    const elapsed=lastFixtureTime==null?10:Math.max(0,now-lastFixtureTime);
    lastFixtureTime=now;
    const ease=1-Math.exp(-elapsed*10);
    for(let i=0;i<2;i++){
      const actor=basinActors[i],on=Boolean(state?.taps?.[i]),closed=Boolean(state?.plugs?.[i]);
      actor.opened+=((state?.stalls?.[i]===false?0:1)-actor.opened)*ease;
      actor.pose=WORLD.stallPose(i,actor.opened);
      const {x,z,yaw}=actor.pose;
      stallPlanes.set([x,z,Math.cos(yaw),Math.sin(yaw)],i*4);
      actor.handle+=(Number(on)-actor.handle)*ease;
      actor.plug+=(Number(closed)-actor.plug)*ease;
      actor.ripple+=(Number(on)-actor.ripple)*(1-Math.exp(-elapsed*(on?11:2.8)));
      actor.volume=state?WORLD.basinVolume(state,i,gameTime):0;
    }
    gl.uniform4fv(uniforms['stallPlanes[0]'],stallPlanes);
  }
  function drawBasinParts(){
    for(let i=0;i<2;i++){
      const a=basinActors[i],{x,z,yaw}=a.pose,basinZ=WORLD.washroom.basinZ[i];
      bind(stallMeshes[i],x,0,z,yaw);
      bind(handleMesh,WORLD.washroom.westFace+.1479,.8946,basinZ+.1134,Math.PI/2-a.handle*1.25);
      const lift=1-a.plug;
      bind(plugMesh,WORLD.washroom.westFace+.341-.241*lift,.6588+.182*lift+.055*Math.sin(lift*Math.PI),
        basinZ-.18*lift,Math.PI/2);
    }
  }
  function drawBasinWater(game,time){
    for(let i=0;i<2;i++){
      const actor=basinActors[i],on=game?.washroom?.taps?.[i];
      if(!on&&actor.volume<.00001)continue;
      const [y,rx,rz]=waterline(actor.volume);
      gl.uniform4f(uniforms.basinShape,rx*.994,rz*.994,y+.0015,on?Math.max(.14,actor.handle):0);
      gl.uniform4f(uniforms.washMotion,(time+i*.423)%120,actor.ripple,
        game.washroom.plugs?.[i]?0:Math.min(1,actor.volume*45),0);
      bind(fluidMesh,WORLD.washroom.westFace+.341,0,WORLD.washroom.basinZ[i],Math.PI/2);
    }
  }
  const investigation=makeInvestigationProps(WORLD,meshBuilder,signTexture,{paper:PAPER,metal:STEEL,paint:PAINT,wood:WOOD,glass:GLASS});
  upload(labelCanvas,1,true);
  const inkCanvas=artboard(512,128),ink=inkCanvas.getContext('2d');
  const inkTexture=upload(inkCanvas,2,false);
  gl.uniform1i(uniforms.mirrorInk,2);
  let lastInscription='';
  function prepareMirror(game,camera){
    const taps=game?.washroom?.taps;
    const wet=Boolean(taps?.[0]||taps?.[1]);
    const visible=wet&&typeof MYSTERY!=='undefined'&&MYSTERY.mirrorVisible(game,camera);
    const writing=visible?MYSTERY.mirrorText(game):'';
    if(writing&&writing!==lastInscription){
      ink.clearRect(0,0,512,128);
      ink.font='bold 67px Gungsuh, Batang, serif';
      ink.textAlign='center';ink.textBaseline='middle';
      ink.save();ink.translate(256,66);ink.rotate(-.037);ink.transform(1,0,-.11,1,0,0);
      ink.fillStyle='#fff';ink.fillText(writing,0,0,490);ink.restore();
      gl.activeTexture(gl.TEXTURE0+2);gl.bindTexture(gl.TEXTURE_2D,inkTexture);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,inkCanvas);
      lastInscription=writing;
    }
    gl.uniform2f(uniforms.mirrorState,visible?1:0,wet?1:0);
  }
  const roomPower=new Float32Array(powerSlots*4);
  let lastBuffer=null,lightsUploaded=false;
  let performanceStart=null,lastPoseTime=0,bodyYaw=0,lookYaw=0,playingHand=0;
  let irisYaw=0,irisPitch=0,neckRoll=0,headPitch=0;
  function drawAccompanist(game,camera,time,visible){
    const music=game.music,ghost=music.shadow;
    const watcher=game.players?.[music.guardBy] || game.players?.[music.playerStarted] || camera;
    const facing=Math.atan2(watcher.x-ghost.x,watcher.z-ghost.z);
    const shoulder=(music.door==='musicRearDoor'?-1:1)*.62*(1-ghost.progress);
    const playing=!(ghost.held || time<music.hushUntil || music.progress===3);
    const watching=Boolean(music.guardBy);
    // Eyes find the lamp first. Her face stays over the invisible keyboard for a beat.
    const beamAge=watching?Math.max(0,time-(music.guardSince||game.tickAt||time)):0;
    const t=Math.min(1,Math.max(0,(beamAge-170)/250)),turn=t*t*(3-2*t);
    const headTarget=facing-.27*(1-turn);
    const dt=Math.min(.25,Math.max(0,(time-lastPoseTime)/1000));
    const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
    const fresh=performanceStart!==music.startedAt || time<lastPoseTime || time-lastPoseTime>1500;
    if(fresh){
      bodyYaw=facing+shoulder;lookYaw=headTarget;playingHand=Number(playing);
      performanceStart=music.startedAt;
    }else{
      if(!watching || beamAge>=420)bodyYaw+=angleDelta(facing+shoulder,bodyYaw)*(1-Math.exp(-1.45*dt));
      lookYaw+=angleDelta(headTarget,lookYaw)*(1-Math.exp(-(watching?15:4)*dt));
      playingHand+=(Number(playing)-playingHand)*(1-Math.exp(-8*dt));
    }
    lastPoseTime=time;
    const round=Math.max(0,music.round-1);
    const duration=ELISE_SCORE.roundDurationsMs[round];
    const seconds=Math.max(0,(time-music.due+duration)/1000)*ELISE_SCORE.rates[round];
    // Two alternating keys followed by a rest. The fingers settle when the beam holds her.
    const beat=seconds/.30,phrase=beat%8;
    const press=phase=>Math.pow(Math.max(0,Math.sin(Math.PI*phase)),2);
    const release=Math.min(1,Math.max(0,5.5-phrase));
    const left=.12+.71*press(beat)*release,right=.04+.64*press(beat-1)*release;
    const neck=Math.max(-.84,Math.min(.84,angleDelta(lookYaw,bodyYaw)));
    const bow=.16+.02*Math.sin(seconds*1.8);
    const desiredPitch=watching?bow+(-.12-bow)*turn:bow*playingHand;
    const desiredRoll=.045+.25*turn;
    const neckBlend=fresh?1:1-Math.exp(-14*dt);
    headPitch+=(desiredPitch-headPitch)*neckBlend;
    neckRoll+=(desiredRoll-neckRoll)*neckBlend;
    const eyeBlend=fresh?1:1-Math.exp(-(watching?32:6)*dt);
    const desiredYaw=watching?Math.max(-.20,Math.min(.20,angleDelta(facing,bodyYaw+neck))):-.17;
    const separation=Math.hypot(watcher.x-ghost.x,watcher.z-ghost.z);
    const vertical=Math.atan2(1.71-(watcher.eyeHeight||1.59),Math.max(.01,separation))-headPitch;
    irisYaw+=(desiredYaw-irisYaw)*eyeBlend;
    irisPitch+=((watching?Math.max(-.12,Math.min(.12,vertical)):.10)-irisPitch)*eyeBlend;
    gl.uniform4f(uniforms.pianistPose,neck,.31+(left-.31)*playingHand,.20+(right-.20)*playingHand,headPitch);
    gl.uniform3f(uniforms.pianistLook,irisYaw,irisPitch,neckRoll);
    if(visible)bind(actors.shadow,ghost.x,rise,ghost.z,bodyYaw);
  }
  function bind(mesh,x=0,y=0,z=0,yaw=0){
    if(mesh.buffer!==lastBuffer){
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);lastBuffer=mesh.buffer;
      let offset=0;
      for(let i=0;i<attributes.length;i++){
        const n=i<3?3:2;
        gl.vertexAttribPointer(attributes[i],n,gl.FLOAT,false,52,offset*4);offset+=n;
      }
    }
    gl.uniform3f(uniforms.offset,x,y,z);gl.uniform2f(uniforms.spin,Math.cos(yaw),Math.sin(yaw));
    if(mesh.elements){
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.elements);
      gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);
    }else gl.drawArrays(gl.TRIANGLES,0,mesh.count);
  }
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.055,.092,.113,1);
  function draw(camera,game,peers=[],quality,gameNow){
    const {x,z,yaw,pitch=0,floor=1}=camera;
    const floorBase=(floor-1)*rise, feet=floorBase+WORLD.relativeHeight(floor,x,z),y=feet+(camera.eyeHeight||1.59);
    const cp=Math.cos(pitch),sp=Math.sin(pitch),sy=Math.sin(yaw),cy=Math.cos(yaw);
    const width=canvas.width,height=canvas.height;
    if(!width||!height||!plans[floor])return;
    gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(uniforms.scale,1.48*height/width,1.48);
    gl.uniform3f(uniforms.eye,x,y,z);gl.uniform4f(uniforms.basis,sy,cy,cp,sp);
    gl.uniform3f(uniforms.direction,sy*cp,sp,cy*cp);gl.uniform1f(uniforms.lamp,camera.lamp?1:0);
    let changed=!lightsUploaded;
    for(let i=0;i<zones.length;i++){
      const on=game?.lights?.[zones[i].id]===true?1:0;
      if(roomPower[i]!==on){roomPower[i]=on;changed=true;}
    }
    if(changed){
      gl.uniform4fv(uniforms['power[0]'],roomPower);
      lightsUploaded=true;
    }
    const nearStairs=Boolean(WORLD.stairAt(x,z,4.0)),other=floor===1?2:1;
    const viewWashroom=(floor===1||nearStairs)&&x<22;
    const now=performance.now()*.001;
    if(viewWashroom){updateWashroom(game,now,gameNow);prepareMirror(game,camera);}
    bind(yardMesh);
    if(nearStairs)bind(plans[other].opaque,0,(other-1)*rise);
    bind(plans[floor].opaque,0,floorBase);bind(stairsMesh);
    if(floor===1||nearStairs){
      const opening=entry.openness(game?.washroom,gameNow??game?.tickAt);
      for(let i=0;i<entryLeaves.length;i++)bind(entryLeaves[i],entry.panelX(i,opening),0,entry.panels[i].z);
    }
    if(!game?.eastOpen)bind(barrierMesh);
    if(viewWashroom)drawBasinParts();
    if(floor===2||nearStairs){
      // Both figures fit inside a 1.15 m sphere centred a metre above their base.
      // Test all four view planes, including the pitched camera on the stair landing.
      const halfX=width/(1.48*height),halfY=1/1.48,radius=1.15;
      const marginX=radius*Math.hypot(1,halfX),marginY=radius*Math.hypot(1,halfY);
      const figureVisible=(px,pz)=>{
        const dx=px-x,dz=pz-z,dy=rise+1-y;
        const forward=dx*sy+dz*cy,depth=forward*cp+dy*sp;
        return depth>-radius && Math.abs(dz*sy-dx*cy)<=depth*halfX+marginX
          && Math.abs(dy*cp-forward*sp)<=depth*halfY+marginY;
      };
      const model=WORLD.spots.mannequin;
      const modelX=game?.science?.x??model.targetX, modelZ=game?.science?.z??model.targetZ;
      if(figureVisible(modelX,modelZ)){
        bind(game?.science?.sealed?actors.sheet:actors.model,modelX,rise,modelZ);
        if(game?.science?.installed && !game.science.sealed)bind(actors.heart,modelX,rise,modelZ);
      }
      const ghost=game?.music?.shadow;
      if(ghost)drawAccompanist(game,camera,gameNow??game.tickAt,figureVisible(ghost.x,ghost.z));
      if(game?.music?.sealed)bind(sealMesh,piano.x,rise,piano.z,piano.yaw);
    }
    investigation.draw(camera,game,bind,gameNow??game?.tickAt??0,pickups.heart.mesh,pickups.cloth.mesh);
    if(!game?.book){
        const p=pickups.notebook;
        const drop=game?.bookDrop;
        if(!drop||drop.id==='book'){
          if(floor===WORLD.spots.book.floor)bind(p.mesh,p.x,floorBase+p.y,p.z,p.yaw);
        }else if(drop.floor===floor)bind(p.mesh,drop.x,floorBase+.03+WORLD.relativeHeight(floor,drop.x,drop.z),drop.z,p.yaw);
    }
    for(const peer of peers||[])if(peer&&(peer.floor===floor||nearStairs))bind(actors.peer,peer.x,(peer.floor-1)*rise+WORLD.relativeHeight(peer.floor,peer.x,peer.z),peer.z,peer.yaw||0);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    if(viewWashroom)drawBasinWater(game,now);
    if(nearStairs)bind(plans[other].glass,0,(other-1)*rise);
    bind(plans[floor].glass,0,floorBase);
    gl.depthMask(true);gl.disable(gl.BLEND);
  }
  return {draw};
}
