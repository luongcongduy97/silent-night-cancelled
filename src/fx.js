// Effects that live on the graphics card. Spawning writes one slot of a buffer; where a particle is, how it turns and how it fades is worked out in the shader from the clock, so a thousand of them cost one draw call.
import * as THREE from 'three';
import { TAU, cl, rr } from './kit.js';
const V3 = THREE.Vector3;
export const PUFF = 0, DOT = 1, STAR = 2, SPARK = 3, RING = 4, FLAKE = 5, PAPER = 6, NOTE = 7, NEEDLE = 8, SPLAT = 9, WAVE = 10, STEP = 11;
// kinds: puff of smoke or snow, round dot, twinkling star, spark that stretches along its flight, ring that faces the camera, six-armed snowflake, tumbling confetti, music note, tree needle, dark spot on the floor, shock wave on the floor, footprint
export class Particles {
  constructor(n = 1500) {
    this.n = n; this.i = 0; this.k = 1; const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.instanceCount = n;
    const mk = (k, f) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); if (f) for (let i = 0; i < n; i++) a.array[i * 4 + 3] = f; g.setAttribute(k, a); return a; };
    this.B = [mk('aP', -1e6), mk('aV', 1), mk('aC'), mk('aD'), mk('aE')]; this.u = { t: { value: 0 }, wind: { value: new THREE.Vector2() } };
    this.obj = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 aP,aV,aC,aD,aE;uniform float t;uniform vec2 wind;varying vec4 vC;varying vec4 vK;varying vec2 vU;
        void main(){float a=t-aP.w,L=aV.w,k=clamp(a/L,0.,1.),K=floor(aD.w+.5),dr=max(aD.z,.001);vU=position.xy*2.;vK=vec4(K,k,aE.z,a);
        if(a<0.||a>L){gl_Position=vec4(2.,2.,2.,1.);return;}
        float ek=exp(-dr*a);vec3 vt=vec3(wind.x*aE.w,aD.y/dr,wind.y*aE.w),v=vt+(aV.xyz-vt)*ek,p=aP.xyz+vt*a+(aV.xyz-vt)*(1.-ek)/dr;               // drag pulls every speed towards the speed of falling through moving air
        float air=clamp((p.y-aE.x)*3.,0.,1.),land=1.-air,sd=aE.z*6.2831;p.xz+=vec2(sin(a*2.1+sd),cos(a*1.7+sd*1.7))*aE.w*.16*min(a,1.5)*air;p.y=max(p.y,aE.x);
        float fade=1.-k*k,sz=aD.x;if(K<.5){fade=(1.-k)*smoothstep(0.,.1,k);sz*=mix(.55,1.9,1.-pow(1.-k,2.2));}else if(K<2.5)sz*=1.-.55*k;else if(K>3.5&&K<4.5){fade=pow(1.-k,1.5);sz*=mix(.12,1.,1.-pow(1.-k,2.4));}else if(K>4.5&&K<8.5){fade=smoothstep(1.,.75,k)*smoothstep(0.,.05,k);if(K>6.5&&K<7.5)sz*=smoothstep(0.,.12,k)*(1.+.12*sin(a*7.+sd));}
        else if(K>8.5&&K<9.5)fade=smoothstep(1.,.5,k);else if(K>9.5&&K<10.5){fade=pow(1.-k,1.6);sz*=mix(.15,1.,1.-pow(1.-k,2.6));}else if(K>10.5)fade=smoothstep(1.,.35,k);
        vC=vec4(aC.rgb,aC.a*fade);vec2 c=position.xy;vec4 m;
        if(K>8.5){float y=aE.y,s=sin(y),o=cos(y);c*=K>10.5?vec2(.55,1.):vec2(1.);m=modelViewMatrix*vec4(p+vec3(c.x*o+c.y*s,0.,-c.x*s+c.y*o)*sz,1.);}
        else{m=modelViewMatrix*vec4(p,1.);
          if(K>2.5&&K<3.5){vec2 w=(modelViewMatrix*vec4(v,0.)).xy;float l=length(w);w=l>1e-3?w/l:vec2(0.,1.);c=vec2(w.y,-w.x)*c.x*sz*(1.-.5*k)+w*c.y*(sz+min(l*.055,.5));}
          else{float an=sd+aE.y*a*air,s=sin(an),o=cos(an);if(K>5.5&&K<6.5||K>7.5){float f=cos(a*(3.+aE.z*5.)*air+sd*3.);c.x*=mix(f,1.,land);c.y*=mix(1.,.55,land);vC.rgb*=.62+.5*abs(f);}if(K>6.5&&K<7.5){an=.28*sin(a*2.4+sd);s=sin(an);o=cos(an);}c=vec2(c.x*o-c.y*s,c.x*s+c.y*o)*sz;}
          m.xy+=c;}
        gl_Position=projectionMatrix*m;}`,
      fragmentShader: `uniform float t;varying vec4 vC,vK;varying vec2 vU;
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
        void main(){float K=vK.x,k=vK.y,d=length(vU),a=0.,add=0.;vec3 c=vC.rgb;
        if(K<.5){float q=n(vU*1.7+vK.z*31.+vec2(0.,-vK.w*.35))*.6+n(vU*3.9+vK.z*17.)*.4;a=smoothstep(1.,.0,d+(q-.5)*1.1*(.35+k))*.95;c*=.80+.34*smoothstep(-.8,.9,vU.y+(q-.5));}                     // lit from above, torn at the edge
        else if(K<1.5){a=smoothstep(1.,.4,d);add=.25;}
        else if(K<2.5){vec2 q=abs(vU);float tw=.72+.28*sin(vK.w*14.+vK.z*40.);a=exp(-d*d*15.)+(exp(-q.x*q.x*220.)*exp(-q.y*q.y*4.5)+exp(-q.y*q.y*220.)*exp(-q.x*q.x*4.5))*.8*tw;a*=smoothstep(1.,.7,d);add=.9;c=mix(c,vec3(max(max(c.r,c.g),c.b)),exp(-d*d*28.)*.7);}
        else if(K<3.5){a=exp(-vU.x*vU.x*5.)*smoothstep(1.,.2,abs(vU.y));add=.85;c=mix(c,c.rrr*vec3(1.,.92,.7),exp(-d*d*6.)*.6);}
        else if(K<4.5){float r=(d-.86)/.07;a=exp(-r*r)*.9+smoothstep(.2,.86,d)*step(d,.86)*.035;add=.8;}
        else if(K<5.5){float A=atan(vU.y,vU.x),s=6.2831/6.;A=abs(mod(A+s*.5,s)-s*.5);vec2 q=d*vec2(cos(A),sin(A));float w=.055,e=min(seg(q,vec2(0.),vec2(.9,0.)),min(seg(q,vec2(.42,0.),vec2(.60,.2)),seg(q,vec2(.64,0.),vec2(.78,.15))));a=smoothstep(w+.05,w-.02,e);add=.35;}
        else if(K<6.5){a=step(max(abs(vU.x),abs(vU.y)*1.45),1.);}
        else if(K<7.5){float two=step(.5,fract(vK.z*7.));vec2 q=vU*1.05,b=q-vec2(-.34,-.56);b=mat2(.92,-.38,.38,.92)*b;float s=length(b*vec2(1.,1.45))-.26;s=min(s,seg(q,vec2(-.12,-.5),vec2(-.12,.72))-.055);
          if(two>.5){b=q-vec2(.42,-.42);b=mat2(.92,-.38,.38,.92)*b;s=min(s,min(length(b*vec2(1.,1.45))-.26,min(seg(q,vec2(.64,-.36),vec2(.64,.86))-.055,seg(q,vec2(-.12,.72),vec2(.64,.86))-.11)));}else s=min(s,min(seg(q,vec2(-.12,.72),vec2(.24,.36)),seg(q,vec2(.24,.36),vec2(.26,.08)))-.06);
          a=smoothstep(.03,-.03,s);float g=smoothstep(.34,-.02,s);c*=1.+.35*vU.y;a=max(a,g*.12);add=mix(.85,.0,smoothstep(.05,-.03,s));}
        else if(K<8.5){a=smoothstep(1.,.75,length(vU*vec2(3.4,1.)));}
        else if(K<9.5){a=smoothstep(1.,.15,d+(n(vU*3.+vK.z*20.)-.5)*.5)*.8;}
        else if(K<10.5){float r=(d-.84)/(.05+.10*k),q=n(vec2(atan(vU.y,vU.x)*4.,vK.z*9.));a=exp(-r*r)*(.55+.6*q);add=.35;}
        else{vec2 q=vU*vec2(1.25,1.);float s=min(length((q-vec2(0.,.34))*vec2(1.,.82))-.46,length(q-vec2(0.,-.58))-.32);a=smoothstep(.08,-.08,s)*.9;}
        a=clamp(a,0.,1.5)*vC.a;if(a<.004)discard;gl_FragColor=vec4(c*a,min(a,1.)*(1.-add));
        #include <colorspace_fragment>
        }` }));
    this.obj.frustumCulled = false; this.obj.renderOrder = 8;
  }
  clear() { const a = this.B[0]; for (let i = 0; i < this.n; i++) a.array[i * 4 + 3] = -1e6; a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true; }
  // o: delay, g gravity, drag, alpha, floor (where it comes to rest), spin, sway (how much the wind gets hold of it), hot (brighter than white: it will glow)
  add(x, y, z, vx, vy, vz, life, color, size, kind = PUFF, o = {}) {
    const i = this.i++ % this.n, k = i * 4, c = Particles.col.set(color), h = o.hot || 1, [P, V, C, D, E] = this.B;
    P.array.set([x, y, z, this.u.t.value + (o.delay || 0)], k); V.array.set([vx, vy, vz, life], k); C.array.set([c.r * h, c.g * h, c.b * h, o.alpha ?? 1], k); D.array.set([size, o.g || 0, o.drag ?? 1, kind], k); E.array.set([o.floor ?? -50, o.spin || 0, Math.random(), o.sway || 0], k);
    for (const b of this.B) { b.addUpdateRange(k, 4); b.needsUpdate = true; }
  }
  burst(n, x, y, z, spd, life, color, size, kind, o = {}) { n = Math.max(1, Math.round(n * this.k)); for (let i = 0; i < n; i++) { const a = rr(0, TAU), u = rr(o.up ?? -0.3, 1), s = spd * rr(0.4, 1); if (o.whirl) o.spin = rr(-o.whirl, o.whirl); this.add(x + rr(-1, 1) * (o.r || 0), y + rr(-1, 1) * (o.ry || 0), z + rr(-1, 1) * (o.rz ?? o.r ?? 0), Math.cos(a) * s + (o.vx || 0), u * s + (o.vy || 0), Math.sin(a) * s * (o.flat ?? 1) + (o.vz || 0), life * rr(0.6, 1.1), Array.isArray(color) ? color[i % color.length] : color, size * rr(0.6, 1.25), kind, o); } }
  ring(x, y, z, size, life, color, o = {}) { this.add(x, y, z, 0, 0, 0, life, color, size, o.air ? RING : WAVE, { alpha: 0.7, ...o }); }
  // dust thrown outwards along the floor by something heavy
  thud(x, y, z, k = 1, color = '#cdb49a') { const n = Math.round(10 + 8 * k); for (let i = 0; i < n * this.k; i++) { const a = i / n * TAU + rr(-0.2, 0.2), s = rr(1.4, 2.6) * k; this.add(x + Math.cos(a) * 0.25, y + 0.06, z + Math.sin(a) * 0.2, Math.cos(a) * s, rr(0.1, 0.5), Math.sin(a) * s * 0.8, rr(0.5, 0.95), color, rr(0.3, 0.55) * (0.7 + 0.3 * k), PUFF, { drag: 3.2, alpha: 0.4 }); } this.ring(x, y + 0.02, z, 1.7 * k + 0.6, 0.5, color, { alpha: 0.5 }); }
}
Particles.col = new THREE.Color();

// ---- snow in the air ----
export class Snowfall {   // flakes in a box of air that wraps around; the wind moves the whole box, so a gust never makes them jump. None of them fall inside the house
  constructor(S, n) {
    const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aS', new THREE.BufferAttribute(a, 4)); this.n = n;
    this.u = { t: { value: 0 }, px: { value: 600 }, w: { value: new V3() }, warm: { value: 1 } };
    this.obj = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: `attribute vec4 aS;uniform float t,px,warm;uniform vec3 w;varying vec4 vC;varying float vB;
      void main(){float s=aS.w,f=.65+.9*s;vec3 B=vec3(40.,14.5,32.),p=mod(aS.xyz*B+vec3(w.x*(.6+.7*s),-w.y*f,w.z*(.6+.7*s)),B)+vec3(-20.,-.6,-19.);
      p.xz+=vec2(sin(t*(.5+s)+s*40.),cos(t*(.4+.8*s)+s*70.))*(.18+.3*s);
      float roof=mix(7.6,4.2,smoothstep(-6.2,-3.2,p.z)),inside=step(abs(p.x),6.95)*step(-6.6,p.z)*step(p.z,3.7)*step(p.y,roof),front=step(3.7,p.z)*step(abs(p.x),7.4);
      vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float z=-m.z,big=.045+.065*s*s,sz=px*big/z;vB=smoothstep(13.,7.,z);
      gl_PointSize=min(sz*(1.+vB*1.2),48.);float a=(.9-.35*s)*(1.-inside)*mix(1.,.34,front)*mix(1.,.12*step(.6,s),vB)*smoothstep(-.6,.1,p.y)*smoothstep(3.,5.5,z)*smoothstep(13.9,12.5,p.y);
      float lamp=exp(-dot((p-vec3(9.35,1.9,-.1))*vec3(.5,.42,.5),(p-vec3(9.35,1.9,-.1))*vec3(.5,.42,.5)))*warm;vC=vec4(mix(vec3(.78,.87,1.),vec3(1.9,1.35,.75),lamp),a);if(a<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
      fragmentShader: `varying vec4 vC;varying float vB;void main(){float d=length(gl_PointCoord*2.-1.),a=mix(smoothstep(1.,.25,d),smoothstep(1.,.82,d)*(.7+.3*d),vB)*vC.a;if(a<.01)discard;gl_FragColor=vec4(vC.rgb,a);
      #include <colorspace_fragment>
      }` })); this.obj.frustumCulled = false; this.obj.renderOrder = 7; S.add(this.obj);
  }
  update(T, dt, wx, wz, fall, px) { const u = this.u; u.t.value = T; u.px.value = px; const w = u.w.value; w.x = (w.x + wx * dt) % 4000; w.y = (w.y + fall * dt) % 4000; w.z = (w.z + wz * dt) % 4000; }
}

// ---- light in the air ----
const NZ = 'float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
export class Moonbeam {   // moonlight through the window: slanting sheets of lit air, the window's own shape on the floor, dust that shows up only where there is light
  constructor(S, W, motes) {   // W: { x, z, w, y0, y1 } the window
    const D = this.D = new V3(0.3, -0.62, 0.72).normalize(), mk = (geo, fs, ro) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader: 'attribute float aL;varying vec2 v;varying float vL;varying vec3 vW;void main(){v=uv;vL=aL;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;varying float vL;varying vec3 vW;uniform float t,k,open,day;uniform vec3 fire;${NZ}void main(){${fs}\n#include <colorspace_fragment>\n}` })); m.frustumCulled = false; m.renderOrder = ro; S.add(m); return m; };
    this.u = { t: { value: 0 }, k: { value: 1 }, open: { value: 0 }, fire: { value: new V3() }, px: { value: 600 }, day: { value: 0 } };
    const P = [], U = [], L = [], I = [], sheets = 7; for (let i = 0; i < sheets; i++) { const y = W.y0 + 0.08 + (W.y1 - W.y0 - 0.16) * (i + 0.5) / sheets, l = y / -D.y, b = P.length / 3; for (const [s, q] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { P.push(W.x + s * W.w / 2 * 0.94 + D.x * l * q, y + D.y * l * q + 0.02, W.z + 0.12 + D.z * l * q); U.push(s * 0.5 + 0.5, q); L.push(i); } I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aL', new THREE.Float32BufferAttribute(L, 1)); g.setIndex(I);
    mk(g, `float e=smoothstep(0.,.10,v.x)*smoothstep(1.,.90,v.x),bars=mix(1.-.75*smoothstep(.035,.0,abs(v.x-.5)),1.,max(open,smoothstep(.1,.9,v.y))),s=.55+.6*n(vec2(v.x*7.+vL*3.7,v.y*1.3-t*.05))*n(vec2(v.x*15.-vL*2.1+t*.03,v.y*.7+4.));gl_FragColor=vec4(mix(vec3(.46,.64,1.),vec3(1.25,.95,.55),day)*e*bars*s*smoothstep(.04,.42,v.y)*pow(1.-v.y,.7)*k*(1.-.45*open)*.19,1.);`, 5);   // starts a little way into the room: whoever stands behind the window stays clear
   
    const at = (s, y) => { const l = y / -D.y; return [W.x + s * W.w / 2 * 0.96 + D.x * l, 0.05, W.z + D.z * l]; }, f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute([...at(-1, W.y0), ...at(1, W.y0), ...at(-1, W.y1), ...at(1, W.y1)], 3)); f.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); f.setAttribute('aL', new THREE.Float32BufferAttribute([0, 0, 0, 0], 1)); f.setIndex([0, 1, 2, 1, 3, 2]);
    mk(f, `float w=.012+.03*v.y;vec2 q=vec2(abs(v.x-.5)*2.,v.y);float fr=smoothstep(0.,.05+w,q.y)*smoothstep(1.,.95-w,q.y)*smoothstep(1.,.95-w,q.x),x=smoothstep(.03,.03+w*2.,q.x),c=smoothstep(.018,.02+w*2.,abs(q.x-.51)),r=smoothstep(.012,.014+w,abs(q.y-.345))*smoothstep(.012,.014+w,abs(q.y-.655)),m=mix(x*c*r,1.,open);gl_FragColor=vec4(mix(vec3(.40,.60,1.),vec3(1.5,1.05,.55),day)*fr*mix(.25,1.,m)*(.85+.25*n(v*9.))*k*.30,1.);`, 2);
    // dust
    const a = new Float32Array(motes * 4); for (let i = 0; i < motes * 4; i++) a[i] = Math.random(); const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(motes * 3), 3)); mg.setAttribute('aS', new THREE.BufferAttribute(a, 4));
    const c = new V3(W.x, (W.y0 + W.y1) / 2, W.z), F = v => v.toArray().map(q => q.toFixed(3)).join(','); this.dust = new THREE.Points(mg, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 aS;uniform float t,k,px;uniform vec3 fire;varying vec3 vC;
      void main(){float s=aS.w*6.2831;vec3 p=vec3(-6.3,.1,-3.2)+aS.xyz*vec3(12.6,3.7,6.4);p+=vec3(sin(t*.11+s*3.),.6*sin(t*.17+s*5.),cos(t*.13+s*2.))*vec3(.8,.45,.6)+vec3(sin(t*.5+s),cos(t*.43+s*2.),sin(t*.37+s))*.07;
      vec3 q=p-vec3(${F(c)}),D=vec3(${F(D)});q-=D*dot(q,D);float beam=exp(-dot(q*vec3(.75,1.,1.),q*vec3(.75,1.,1.))*1.3)*k,lamp=exp(-dot(p-vec3(-6.,1.3,.1),p-vec3(-6.,1.3,.1))*.7),fr=exp(-dot(p-vec3(.9,.8,-1.9),p-vec3(.9,.8,-1.9))*.55)*fire.x;
      vC=(vec3(.6,.8,1.)*beam*1.5+vec3(1.,.72,.36)*lamp*1.5+vec3(1.,.5,.2)*fr*1.7+.05)*(.55+.45*sin(t*(.7+aS.w)+s*9.));vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(.03+.032*aS.w)/-m.z;}`,
      fragmentShader: 'varying vec3 vC;void main(){float d=length(gl_PointCoord*2.-1.);gl_FragColor=vec4(vC*exp(-d*d*4.)*smoothstep(1.,.7,d),1.);\n#include <colorspace_fragment>\n}' })); this.dust.frustumCulled = false; this.dust.renderOrder = 7; S.add(this.dust);
  }
}

// ---- the sleeper's nose bubble: thin film, swells with every breath ----
export function bubble() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 1 } }, vertexShader: 'uniform float t;varying vec3 N,V;varying vec3 vP;void main(){vec3 p=position*(1.+.035*sin(position.y*4.+t*5.)+.025*sin(position.x*5.-t*4.));vP=p;N=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(p,1.);V=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: `uniform float t,a;varying vec3 N,V,vP;void main(){vec3 n=normalize(N),v=normalize(V);float f=1.-max(dot(n,v),0.),r=pow(f,2.4);vec3 film=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+f*1.5+vP.y*.25+t*.12));vec3 h=normalize(vec3(-.45,.75,.55)),h2=normalize(vec3(.5,-.35,.75));float s=pow(max(dot(n,h),0.),70.)*3.2+pow(max(dot(n,h2),0.),40.)*.55;
      vec3 c=mix(vec3(.62,.86,1.),film,.45)*(.10+1.05*r)+s;gl_FragColor=vec4(c*a,(.10+.55*r+min(s,1.)*.8)*a);\n#include <colorspace_fragment>\n}`, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); m.renderOrder = 9; return m;
}

// ---- loose things with weight: one instanced mesh for each kind, moved by the physics world ----
export class Loose {
  constructor(S, world, kinds) { this.w = world; this.K = {}; this.m = new THREE.Matrix4(); this.p = new V3(); this.q = new THREE.Quaternion(); this.s = new V3(); this.c = new THREE.Color(); for (const k in kinds) { const { geo, mat, n, shadow, ...o } = kinds[k], m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = !!shadow; m.receiveShadow = true; m.setColorAt(0, this.c.set('#fff')); S.add(m); this.K[k] = { m, n, o }; } }
  throw(kind, x, y, z, vx, vy, vz, o = {}) { const K = this.K[kind], mine = this.w.L.filter(b => b.kind === kind); if (mine.length >= K.n) this.w.drop(mine[0]); return this.w.add({ kind, x, y, z, vx, vy, vz, wx: rr(-9, 9), wy: rr(-5, 5), wz: rr(-9, 9), sc: 1, color: '#ffffff', ...K.o, life: (K.o.life || 7) * rr(0.8, 1.2), ...o }); }
  draw() { for (const k in this.K) this.K[k].i = 0; for (const b of this.w.L) { const K = b.kind && this.K[b.kind]; if (!K || b.t < 0 || K.i >= K.n) continue; const s = b.sc * cl((b.life - b.t) / 0.5, 0, 1) * cl(b.t / 0.08, 0.2, 1); K.m.setMatrixAt(K.i, this.m.compose(this.p.set(b.x, b.y, b.z), this.q.set(b.q[0], b.q[1], b.q[2], b.q[3]), this.s.setScalar(s))); K.m.setColorAt(K.i++, this.c.set(b.color)); } for (const k in this.K) { const { m, i } = this.K[k]; m.count = i; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
}
