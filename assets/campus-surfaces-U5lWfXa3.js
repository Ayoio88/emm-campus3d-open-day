import{ap as f,cn as p,bL as u,br as v,bs as g,x as m,Z as y,K as d,a0 as b,ci as x,am as w,cD as S,L as F,a5 as k}from"./three-core-DpFQQbhY.js";const z={value:!1},i=new WeakSet,M={person:"0.0",sign:"0.25",plant:"0.62"};function n(e,a){if(i.has(e))return;if(e.transparent){a==="sign"&&e.blending===v&&(i.add(e),e.blending=g,e.blendEquation=m,e.blendSrc=y,e.blendDst=d,e.blendEquationAlpha=m,e.blendSrcAlpha=b,e.blendDstAlpha=d,e.needsUpdate=!0);return}if(!(e instanceof x||e instanceof u||e instanceof p||e instanceof w))return;i.add(e);const s=e.onBeforeCompile,o=e.customProgramCacheKey();e.customProgramCacheKey=()=>o+"-mixed-"+a;const t=M[a];e.onBeforeCompile=function(r,h){s.call(this,r,h),r.uniforms.mixedPass=z;const c=r.fragmentShader.lastIndexOf("}");r.fragmentShader=`uniform bool mixedPass;
`+r.fragmentShader.slice(0,c)+`
if(mixedPass) gl_FragColor.a=`+t+`;
`+r.fragmentShader.slice(c)},e.needsUpdate=!0}function L(e){e.traverse(a=>{if(a instanceof f)for(const s of[a.material].flat())n(s,"person")})}function P(e){e.traverse(a=>{var s;if(a instanceof f){const o=a.name||"";for(const t of[a.material].flat())t&&(/^(Campus foliage|Campus tree bark|G01 foliage|G01 leaves)$/.test(t.name)||/foliage|tree|palm|bush|hedge|plant/i.test(o)&&!/leaf/i.test(t.name)||t instanceof p&&t.flatShading?n(t,"plant"):((s=t.userData)!=null&&s.crispSign||/^(G02 school|Quest leaf|Quest footprint|Campus sign)/i.test(t.name)||/sign|plaque|emblem|motto|school-name|trail|leaf/i.test(o)||t instanceof u&&t.map&&!t.transparent&&t.toneMapped===!1)&&n(t,"sign"))}/^(DioramaGroundLife|DioramaFloor\d+(?:Gym)?Life|SunshineTrackJoggers)$/.test(a.name)&&L(a)})}const l=[];function E(e){var s;if(!l[e]){const o=new S().load("./light/floor"+e+".png");o.flipY=!1,o.generateMipmaps=!0,o.minFilter=F,o.magFilter=k,o.name="Campus daylight "+e,l[e]=o}const a=l[e];return(s=a.image)!=null&&s.width?a:null}const C=`
  uniform mat4 worldFromEye;
  uniform vec2 viewSlope;
  uniform float lighting, levelY, hasField, farPlane;
  uniform sampler2D field;

  vec3 atmosphere(vec3 col, vec3 ray) {
    vec3 dir = normalize(ray);
    float sky = clamp(dir.y, 0., 1.);
    float glow = pow(max(dot(dir, vec3(-.54, .48, .69)), 0.), 5.);
    vec3 tone = mix(vec3(.98, .92, .80), vec3(.36, .74, .91), smoothstep(-.12, .44, sky));
    tone = mix(tone, vec3(.25, .55, .83), sky * .45);
    tone += glow * vec3(.26, .16, .058);
    // Layered cloud banks at infinity, anchored to the viewing direction.
    float x = dir.x * 7. + dir.z * 5.;
    float hill = .19 + .044 * sin(x) + .033 * cos(x * 2.6) + .011 * sin(x * 5.4);
    float cloud = smoothstep(.064, .144, dir.y) * (1. - smoothstep(hill - .007, hill + .004, dir.y));
    float top = smoothstep(.14, .27, dir.y);
    float cover = .3 + .23 * sin(2. * dir.z + 3. * dir.x) + .12 * cos(12. * dir.z);
    tone = mix(tone, mix(vec3(.79, .89, .99), vec3(1., .985, .92), top), cloud * clamp(cover, 0., .64));
    return mix(col, tone, .75);
  }

  vec3 finishLight(
    vec3 base,
    vec2 uv,
    float metres,
    float rawDepth,
    float tag,
    float mL,
    float mR,
    float mD,
    float mU,
    vec2 texStep
  ) {
    vec3 ray = mat3(worldFromEye) * vec3((uv * 2. - 1.) * viewSlope, -1.);
    // Sky test uses raw hardware depth so dynamic near/far never breaks sky atmosphere.
    if (rawDepth > .99985 || metres > farPlane * .97) {
      return tag < .88 ? base : atmosphere(base, ray);
    }
    if (tag < .88) return base;

    vec3 eyeOrigin = worldFromEye[3].xyz;
    vec3 pos = eyeOrigin + ray * metres;

    // Subtle aerial perspective haze on distant surrounding Macau blocks (radial xz > 62m)
    float radial = length(pos.xz);
    if (radial > 62.) {
      float haze = smoothstep(62., 118., radial) * .38;
      vec3 hazeTone = mix(vec3(.82, .90, .94), vec3(.93, .94, .91), clamp(pos.y / 24., 0., 1.));
      base = mix(base, hazeTone, haze);
    }

    // Reconstruct a smooth, jitter-free world normal from symmetric 1-texel central depth taps
    // instead of coarse 2x2 quad dFdx/dFdy (eliminates 2px Mach-band floor/wall stripes on mobile GPUs).
    vec3 rayL = mat3(worldFromEye) * vec3(((uv - vec2(texStep.x, 0.)) * 2. - 1.) * viewSlope, -1.);
    vec3 rayR = mat3(worldFromEye) * vec3(((uv + vec2(texStep.x, 0.)) * 2. - 1.) * viewSlope, -1.);
    vec3 rayD = mat3(worldFromEye) * vec3(((uv - vec2(0., texStep.y)) * 2. - 1.) * viewSlope, -1.);
    vec3 rayU = mat3(worldFromEye) * vec3(((uv + vec2(0., texStep.y)) * 2. - 1.) * viewSlope, -1.);

    // Use the smoother side at depth discontinuities so silhouettes never produce false edge halos.
    vec3 dxPos = abs(mR - metres) < abs(metres - mL)
      ? (rayR * mR - ray * metres)
      : (ray * metres - rayL * mL);
    vec3 dyPos = abs(mU - metres) < abs(metres - mD)
      ? (rayU * mU - ray * metres)
      : (ray * metres - rayD * mD);

    vec3 n = cross(dxPos, dyPos);
    n *= inversesqrt(max(dot(n, n), 1.e-14));

    // Confidence weight: suppress derivative shading across depth cliffs or far grazing quantization
    float relJump = max(
      min(abs(mR - metres), abs(metres - mL)),
      min(abs(mU - metres), abs(metres - mD))
    ) / max(metres, .25);
    float normalTrust = (1. - smoothstep(.018, .075, relJump)) * (1. - smoothstep(42., 95., metres));

    // Pre-sample floor lightfield outside divergent branches for clean mip derivatives
    vec2 st = pos.xz / 64. + .5;
    vec3 fieldValue = texture2D(field, st).rgb;

    float y = pos.y - levelY;
    float nearFloor = (1. - smoothstep(.04, .16, abs(y))) * smoothstep(.58, .94, n.y);
    float fade = 1. - smoothstep(26., 64., metres);
    float l = dot(base, vec3(.24, .64, .12));
    float pale = smoothstep(.36, .84, l);
    float wall = (1. - abs(n.y)) * normalTrust;

    // Exclude G02 triple-height portico columns (x>15.4, z>14.2, y<11.8) & corner stair tower
    // from the 4m story-modulo soffit/skirting bands to prevent ghost bands across tall voids.
    float inPorticoVoid = step(15.4, pos.x) * step(14.2, pos.z) * (1. - step(11.8, pos.y));
    float inStairTower = (1. - step(2.2, abs(pos.x - 1.8))) * (1. - step(2.4, abs(pos.z - .1)));
    float storyMask = (1. - max(inPorticoVoid, inStairTower * .75)) * step(-.05, pos.y);

    float elev = mod(max(pos.y, 0.) + .01, 4.);
    float soffit = wall * smoothstep(2.65, 3.88, elev) * storyMask;
    float skirting = wall * (1. - smoothstep(.02, .44, elev)) * storyMask;
    float rim = smoothstep(.62, .98, -n.y) * normalTrust;
    float skylight = clamp(dot(n, vec3(-.53, .48, .7)), 0., 1.);

    // Enhanced directional contrast & architectural recess grounding without darkening midtones
    vec3 col = base * (1. + (skylight - .44) * .095 * wall);
    col *= 1. - vec3(.21, .148, .072) * (soffit * .88 + skirting * .76 + rim * .68) * (.48 + .52 * pale);
    col += vec3(.038, .016, -.007) * pale * wall * skylight;

    if (hasField > .5 && abs(y) < .17 && fade > 0.) {
      float shadow = fieldValue.r * .34 + fieldValue.g * .135;
      float sun = 1. - fieldValue.b;
      vec3 cool = vec3(.145, .108, .054) * fieldValue.b;
      vec3 ground = base * (1. - cool - vec3(1., .91, .72) * shadow);
      ground += vec3(.048, .030, .003) * sun * (1. - fieldValue.g) * pale;
      col = mix(col, ground, nearFloor * fade);
    }
    return clamp(col, 0., 1.);
  }
`;export{P as a,C as d,E as l,z as m,L as t};
