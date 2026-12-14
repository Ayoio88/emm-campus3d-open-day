import{ap as n,ci as m,bL as p,cn as h,am as u,cD as v}from"./three-core-4bYExWXo.js";const g={value:!1},r=new WeakSet;function c(e,o){if(r.has(e)||e.transparent||!(e instanceof m||e instanceof p||e instanceof h||e instanceof u))return;r.add(e);const a=e.onBeforeCompile,s=e.customProgramCacheKey();e.customProgramCacheKey=()=>s+"-mixed-"+o,e.onBeforeCompile=function(t,f){a.call(this,t,f),t.uniforms.mixedPass=g;const i=t.fragmentShader.lastIndexOf("}"),d=o==="person"?"0.0":"0.5";t.fragmentShader=`uniform bool mixedPass;
`+t.fragmentShader.slice(0,i)+`
if(mixedPass) gl_FragColor.a=`+d+`;
`+t.fragmentShader.slice(i)},e.needsUpdate=!0}function y(e){e.traverse(o=>{if(o instanceof n)for(const a of[o.material].flat())c(a,"person")})}function w(e){e.traverse(o=>{if(o instanceof n)for(const a of[o.material].flat())/^(Campus foliage|Campus tree bark|G01 foliage|G01 leaves)$/.test(a.name)&&c(a,"plant");/^(DioramaGroundLife|DioramaFloor\d+(?:Gym)?Life|SunshineTrackJoggers)$/.test(o.name)&&y(o)})}const l=[];function b(e){var a;if(!l[e]){const s=new v().load("./light/floor"+e+".png");s.flipY=!1,s.name="Campus daylight "+e,l[e]=s}const o=l[e];return(a=o.image)!=null&&a.width?o:null}const k=`
  uniform mat4 worldFromEye;
  uniform vec2 viewSlope;
  uniform float lighting, levelY, hasField;
  uniform sampler2D field;

  vec3 atmosphere(vec3 col,vec3 ray){
    vec3 dir=normalize(ray);
    float sky=clamp(dir.y,0.,1.);
    float glow=pow(max(dot(dir,vec3(-.54,.48,.69)),0.),5.);
    vec3 tone=mix(vec3(.98,.92,.80),vec3(.36,.74,.91),smoothstep(-.12,.44,sky));
    tone=mix(tone,vec3(.25,.55,.83),sky*.45);
    tone+=glow*vec3(.26,.16,.058);
    // Layered cloud banks at infinity, anchored to the viewing direction.
    float x=dir.x*7.+dir.z*5.;
    float hill=.19+.044*sin(x)+.033*cos(x*2.6)+.011*sin(x*5.4);
    float cloud=smoothstep(.064,.144,dir.y)*(1.-smoothstep(hill-.007,hill+.004,dir.y));
    float top=smoothstep(.14,.27,dir.y);
    float cover=.3+.23*sin(2.*dir.z+3.*dir.x)+.12*cos(12.*dir.z);
    tone=mix(tone,mix(vec3(.79,.89,.99),vec3(1.,.985,.92),top),cloud*clamp(cover,0.,.64));
    return mix(col,tone,.75);
  }

  vec3 finishLight(vec3 base,vec2 uv,float metres,float tag){
    vec3 ray=mat3(worldFromEye)*vec3((uv*2.-1.)*viewSlope,-1.);
    vec3 pos=worldFromEye[3].xyz+ray*metres;
    vec3 n=cross(dFdx(pos),dFdy(pos));
    n*=inversesqrt(max(dot(n,n),1.e-15));
    if(tag<.78)return base;
    if(metres>390.)return atmosphere(base,ray);
    float y=pos.y-levelY;
    float nearFloor=(1.-smoothstep(.032,.13,abs(y)))*smoothstep(.63,.97,n.y);
    float fade=1.-smoothstep(22.,55.,metres);
    float l=dot(base,vec3(.24,.64,.12));
    float pale=smoothstep(.38,.85,l);
    float wall=1.-abs(n.y);
    float elev=mod(pos.y+.01,4.);
    float soffit=wall*smoothstep(2.55,3.87,elev);
    float skirting=wall*(1.-smoothstep(.02,.47,elev));
    float rim=smoothstep(.65,1.,-n.y);
    float skylight=clamp(dot(n,vec3(-.53,.48,.7)),0.,1.);
    // Cool skylight on shaded elevations and peach bounce towards the court.
    vec3 col=base*(1.+(skylight-.45)*.065*wall);
    col*=1.-vec3(.19,.132,.059)*(soffit*.85+skirting*.79+rim*.64)*(.5+.5*pale);
    col+=vec3(.035,.014,-.008)*pale*wall*skylight;
    if(hasField>.5 && abs(y)<.15 && fade>0.){
      vec2 st=pos.xz/64.+.5;
      vec3 fieldValue=texture2D(field,st).rgb;
      float shadow=fieldValue.r*.31+fieldValue.g*.128;
      float sun=1.-fieldValue.b;
      vec3 cool=vec3(.14,.105,.051)*fieldValue.b;
      vec3 ground=base*(1.-cool-vec3(1.,.91,.71)*shadow);
      ground+=vec3(.049,.031,.003)*sun*(1.-fieldValue.g)*pale;
      col=mix(col,ground,nearFloor*fade);
    }
    return clamp(col,0.,1.);
  }
`;export{w as a,k as d,b as l,g as m,y as t};
