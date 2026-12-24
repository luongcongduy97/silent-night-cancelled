// One surface shader for the whole cast and set. Each vertex says what it is made of (roughness, metal, rim fuzz, pattern: see M in kit.js); weave, knit, fur, grain, frost and printed paper are painted per pixel, so there are no textures to load.
import * as THREE from 'three';
const HEAD = `varying vec4 vM;varying vec2 vQ;varying vec3 vO;
float hS(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hS(i),hS(i+vec3(1,0,0)),f.x),mix(hS(i+vec3(0,1,0)),hS(i+vec3(1,1,0)),f.x),f.y),mix(mix(hS(i+vec3(0,0,1)),hS(i+vec3(1,0,1)),f.x),mix(hS(i+vec3(0,1,1)),hS(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 bmp(vec3 p,vec3 N,float h){vec3 a=dFdx(p),b=dFdy(p),r=cross(b,N),s=cross(N,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*s);return normalize(max(abs(d),1e-12)*N-g);}
float rows(float x,float w,float a){float s=abs(fract(x)-.5)*2.;return smoothstep(w-a,w+a,s);}
#define FADE(s) smoothstep(.75,.2,gP/(s))
`;
// gH height for the bump, gR roughness, gE light of its own; FADE(s) lets a detail of size s disappear before it can shimmer.
// Every pattern makes do with the same two noise reads (n, m): first pick where to read them, then paint.
const LEAF = `else if(id==18){float s=abs(vQ.y),k=smoothstep(.9,.3,fQ.x),t=abs(fract(vQ.x-s*1.15)-.5)*2.;if(t>mix(1.1,1.08-.75*s,k)&&s>.1)discard;C*=.72+.4*s+.12*(1.-t)*k;}   // boughs: the strip is cut into needles`;
const SPOTS = `if(id==4){a=vO*vec3(44.,15.,44.);b=vO*vec3(95.,30.,95.);}else if(id==5){a=vec3(vQ.x*1.1,vQ.y*6.,2.);b=vec3(vQ.x*4.,vQ.y*70.,1.);}else if(id==6){a=vO*2.7;b=vO*8.;}else if(id==13){a=vO*6.;b=vO*24.;}else if(id==17)a=vO*vec3(56.,22.,34.);`;
const FULL = `if(id==1||id==7){float k=FADE(.021),w=sin(vO.x*300.+vO.z*110.)*sin(vO.y*300.);
  if(id==7){float a=atan(vO.x,vO.z)*3.5,aa=clamp(gP*9.,.05,.5);C=mix(C,vec3(.86,.91,.97),rows(a,.62,aa));}
  C*=(.94+.11*n)*(1.+.028*w*k);gH=.0002*w*k;}
else if(id==2||id==3){vec2 q=id==2?vec2(atan(vO.x,vO.z)*6.5,vO.y*25.):vQ;float c=fract(q.x)-.5,r=fract(q.y+abs(c)*1.1),k=id==2?FADE(.045):smoothstep(.6,.2,max(fQ.x,fQ.y));
  float y=sin(r*3.14159)*smoothstep(.0,.13,abs(c))*smoothstep(.54,.36,abs(c));C*=mix(.92,.52+.66*y,k);gH=.008*y*k;}
else if(id==4){float k=FADE(.03);C*=mix(1.,.90+.12*n+.07*m,k);gH=(.0035*n+.0016*m)*k;}
else if(id==5){float g=sin((vQ.y*6.+n*3.4)*6.28318)*.5+.5,k=smoothstep(.75,.2,fQ.y*40.);C*=.80+.17*mix(.5,g,smoothstep(.9,.25,fQ.y*7.))+.15*n+.14*(m-.5)*k;gR+=.12*(1.-g);gH=(.0016*m+.0012*g)*k;}
else if(id>=8&&id<=12){vec2 q=vQ;vec3 I=mix(C,vec3(1.,.93,.80),.78);float a=0.,w=max(fQ.x,fQ.y);
  if(id==8)a=rows(q.x,.6,fQ.x*2.);
  else if(id==9){vec2 g=vec2(q.x,q.y+.5*step(.5,fract(q.x*.5)));a=smoothstep(.25+w,.25-w,length(fract(g)-.5));}
  else if(id==10)a=rows(q.x+q.y,.55,(fQ.x+fQ.y)*1.5);
  else if(id==11){float u=rows(q.x,.62,fQ.x*2.),v=rows(q.y,.62,fQ.y*2.),t=max(rows(q.x+.5,.93,fQ.x*2.),rows(q.y+.5,.93,fQ.y*2.));C*=1.-.24*(u+v);a=t*.75;}
  else{vec2 p=fract(vec2(q.x,q.y+.5*step(.5,fract(q.x*.5))))-.5;float r=length(p),t=atan(p.x,p.y),s=.10+.24*pow(abs(cos(t*3.)),7.);a=smoothstep(s+w,s-w,r)*smoothstep(.40+w,.40-w,r);}
  C=mix(C,I,a*smoothstep(1.1,.35,w));C*=.95+.08*n;}
else if(id==13){float k=FADE(.05);C*=.80+.24*n+.16*(m-.4)*k;gH=(.012*n+.009*m)*k;}
else if(id==15){gE+=C*.38;}
else if(id==17){float k=FADE(.03);C*=mix(1.,.91+.17*n,k);gH=.0016*n*k;}
else `;
const BOTH = `if(id==6){C*=.94+.05*n+.03*m;vec3 u=vO*38.,c=floor(u);float s=hS(c+3.);gE+=vec3(.75,.9,1.)*step(.975,s)*smoothstep(.42,.12,length(u-c-.5))*pow(.5+.5*sin(s*900.+vViewPosition.x*5.+vViewPosition.y*4.),6.)*.9*FADE(.05);gH=.02*n+.008*m;}
else if(id==16){float k=FADE(.06),r=smoothstep(0.,.32,abs(n-.5));C*=.55+.38*r+.2*m;gH=(.012*r+.003*m)*k;}
`;
const paint = leaf => `int id=int(vM.w*255.+.5);float gH=0.,gR=vM.x;vec3 gE=vec3(0.);float gP=max(length(dFdx(vO)),length(dFdy(vO)));vec2 fQ=max(fwidth(vQ),vec2(1e-4));
{vec3 C=diffuseColor.rgb,a=vO*9.,b=a;if(id==16){a=vec3(vQ.x*3.,vQ.y*7.,1.);b=vec3(vQ.x*9.,vQ.y*16.,4.);}${leaf ? '' : 'else ' + SPOTS}
float n=vN(a),m=vN(b);
${leaf ? '' : FULL}${BOTH}${leaf ? LEAF : ''}
diffuseColor.rgb=C;}`;
const RIM = `{float f=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);vec3 up=mix(vec3(1.,.50,.26),vec3(.62,.80,1.),smoothstep(-.4,.6,normal.y));
if(id==14)gE+=vec3(.36,.11,.06)*f*.45;if(id==6)gE+=diffuseColor.rgb*vec3(.05,.09,.2)*(1.-.6*max(normal.y,0.));totalEmissiveRadiance+=(diffuseColor.rgb*.75+.07)*up*f*vM.z*.55+gE;}`;
function toy(o = {}, leaf = false, more) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, ...o });
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec4 aM;attribute vec2 aQ;varying vec4 vM;varying vec2 vQ;varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vQ=aQ;vO=position;');
    const F = (a, b) => { s.fragmentShader = s.fragmentShader.replace(`#include <${a}>`, b); };
    F('common', '#include <common>\n' + HEAD); F('color_fragment', '#include <color_fragment>\n' + paint(leaf)); F('roughnessmap_fragment', 'float roughnessFactor=clamp(gR,.05,1.);'); F('metalnessmap_fragment', 'float metalnessFactor=vM.y;');
    F('normal_fragment_maps', leaf ? 'normal=normalize(vNormal);' : 'normal=bmp(-vViewPosition,normal,gH);'); F('emissivemap_fragment', RIM);
    F('lights_fragment_maps', leaf ? '' : '#ifdef USE_ENVMAP\nif(material.roughness<.62)radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);\n#endif');   // only what shines looks at the reflections
    if (more) more(s);
  };
  m.customProgramCacheKey = () => 'toy' + (leaf ? 'L' : '') + (more ? 'M' : ''); return m;
}
// the wood outside never sees the lamps in the house, so its light is worked out once per vertex: a whole forest for the price of a few pixels
function grove() {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec4 aM;attribute vec2 aQ;varying vec3 vL;\n' + s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
vL=vec3(aQ,aM.w*255.);{vec3 N=normalize(mat3(instanceMatrix)*normal);vColor.rgb*=mix(vec3(.10,.07,.07),vec3(.23,.29,.47),.5+.5*N.y)+vec3(.60,.49,.37)*max(dot(N,vec3(-.281,.703,.656)),0.);}`);
    s.fragmentShader = 'varying vec3 vL;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{float w=fwidth(vL.x);if(vL.z>17.5){float s=abs(vL.y),k=smoothstep(.9,.3,w),t=abs(fract(vL.x-s*1.15)-.5)*2.;if(t>mix(1.1,1.08-.75*s,k)&&s>.1)discard;diffuseColor.rgb*=.72+.4*s+.12*(1.-t)*k;}}`);
  };
  m.customProgramCacheKey = () => 'grove'; return m;
}
export const MAT = { grove: grove(), toy: toy(), leaf: toy({ side: THREE.DoubleSide }, true), sheet: toy({ side: THREE.DoubleSide }), glow: new THREE.MeshBasicMaterial({ vertexColors: true }), cast: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }) };   // cast: plain shapes that only throw a shadow, so a crowd is not drawn twice
export const toyWith = more => toy({}, false, more);

// what the shiny things see: a night-blue window side, a fire, a ceiling of warm little lights
export function reflections(renderer) {
  const S = new THREE.Scene(), add = (g, c, x, y, z, k = 1) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); S.add(m); };
  const g = new THREE.SphereGeometry(20, 24, 16), p = g.attributes.position, C = [], a = new THREE.Color('#3b2418'), b = new THREE.Color('#5d77b4'), w = new THREE.Color('#b9824f'), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 20; q.copy(a).lerp(w, Math.max(0, 1 - Math.abs(h + 0.15) * 2.2)).lerp(b, Math.max(0, Math.min(1, h * 1.5))); C.push(q.r, q.g, q.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  add(new THREE.PlaneGeometry(9, 6), '#fff0d8', -8, 13, 9, 7); add(new THREE.PlaneGeometry(4, 9), '#a9c8ff', -14, 6, -8, 3); add(new THREE.PlaneGeometry(5, 4), '#ff9a4a', 3, -5, -12, 5); add(new THREE.PlaneGeometry(3, 8), '#ffd9a8', 14, 4, 6, 2.5);
  for (let i = 0; i < 12; i++) add(new THREE.CircleGeometry(0.5, 8), ['#ff8a6a', '#ffe08a', '#8fd4ff', '#a8f0b0'][i % 4], 13 * Math.cos(i * 0.52), 7 + 2 * Math.sin(i * 1.7), 13 * Math.sin(i * 0.52), 9);
  const G = new THREE.PMREMGenerator(renderer), t = G.fromScene(S, 0.03).texture; G.dispose(); S.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); return t;
}
