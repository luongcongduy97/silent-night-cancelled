// The lens. The scene is drawn in linear high dynamic range; bright things bleed light, the wood behind the house goes softly out of focus, hot air shimmers over the fire, and one last pass grades, tone-maps and dithers.
// Without floating-point render targets (very old GPUs) everything is drawn straight to the screen instead, and the game looks as it did without a lens.
import * as THREE from 'three';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', MIPS = 5;
const pass = (fs, u, o) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 v;\n' + fs, uniforms: u, depthTest: false, depthWrite: false, ...o });
export class Post {
  constructor(R) {
    this.R = R; this.ok = R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float'); if (!this.ok) return;
    const T = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.make = () => { this.scene = T({ depthBuffer: true, samples: this.samples, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }); }; this.samples = 4; this.make();
    this.down = Array.from({ length: MIPS }, () => T()); this.up = Array.from({ length: MIPS - 1 }, () => T());
    this.tri = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)).setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2))); this.tri.frustumCulled = false; this.S = new THREE.Scene(); this.S.add(this.tri); this.cam = new THREE.Camera();
    // 13 taps in five overlapping boxes: small lights do not flicker while they move. first: weigh every box by its brightness, so one hot pixel cannot take over
    this.mDown = pass(`uniform sampler2D t;uniform vec2 px;uniform float first;vec3 s(float x,float y){return min(texture2D(t,v+vec2(x,y)*px).rgb,vec3(40.));}float w(vec3 c){return mix(1.,1./(1.+dot(c,vec3(.3,.5,.2))),first);}
      void main(){vec3 a=s(-2.,2.),b=s(0.,2.),c=s(2.,2.),d=s(-2.,0.),e=s(0.,0.),f=s(2.,0.),g=s(-2.,-2.),h=s(0.,-2.),i=s(2.,-2.),j=s(-1.,1.),k=s(1.,1.),l=s(-1.,-1.),m=s(1.,-1.);
      vec3 A=(j+k+l+m)*.25,B=(a+b+d+e)*.25,C=(b+c+e+f)*.25,D=(d+e+g+h)*.25,E=(e+f+h+i)*.25;float wa=w(A)*.5,wb=w(B)*.125,wc=w(C)*.125,wd=w(D)*.125,we=w(E)*.125;
      gl_FragColor=vec4((A*wa+B*wb+C*wc+D*wd+E*we)/(wa+wb+wc+wd+we),1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.mUp = pass(`uniform sampler2D t,q;uniform vec2 px;uniform float k;vec3 s(float x,float y){return texture2D(t,v+vec2(x,y)*px).rgb;}
      void main(){vec3 b=(s(-1.,1.)+s(1.,1.)+s(-1.,-1.)+s(1.,-1.)+2.*(s(0.,1.)+s(-1.,0.)+s(1.,0.)+s(0.,-1.))+4.*s(0.,0.))/16.;gl_FragColor=vec4(mix(texture2D(q,v).rgb,b,k),1.);}`, { t: { value: null }, q: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 0.62 } });
    const u = this.u = { tS: { value: null }, tB: { value: null }, tN: { value: null }, tM: { value: null }, tD: { value: null }, time: { value: 0 }, asp: { value: 1.78 }, nf: { value: new THREE.Vector2(0.5, 90) }, focus: { value: new THREE.Vector4(10, 17, 29, 48) }, heat: { value: new THREE.Vector4(0, 0, 0.1, 0) }, glow: { value: 0.1 }, wake: { value: 0 }, soft: { value: 1 }, sleep: { value: 0 }, aa: { value: 0 }, px: { value: new THREE.Vector2() } };
    this.mOut = pass(`uniform sampler2D tS,tB,tN,tM,tD;uniform float time,asp,glow,wake,soft,sleep,aa;uniform vec2 nf,px;uniform vec4 focus,heat;
      float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float lu(vec3 c){float l=dot(c,vec3(.3,.59,.11));return l/(1.+l);}vec3 S(vec2 p){return texture2D(tS,p).rgb;}
      vec3 smoothed(vec2 p,vec3 m){float a=lu(S(p-px)),b=lu(S(p+vec2(px.x,-px.y))),c=lu(S(p+vec2(-px.x,px.y))),d=lu(S(p+px)),e=lu(m),lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));if(hi-lo<.03)return m;      // FXAA: only when multisampling had to go
      vec2 g=vec2(c+d-a-b,a+c-b-d);g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03125,.0078)),-8.,8.)*px;vec3 A=.5*(S(p-g/6.)+S(p+g/6.)),B=A*.5+.25*(S(p-g*.5)+S(p+g*.5));float l=lu(B);return l<lo||l>hi?A:B;}
      void main(){vec2 q=v,c0=v-.5;
      if(heat.w>.001){vec2 d=(q-heat.xy)*vec2(asp,1.)/heat.z;float h=exp(-dot(d*vec2(1.5,.8),d*vec2(1.5,.8)))*heat.w;q+=h*.0019*vec2(sin(q.y*150.-time*11.)+sin(q.y*83.-time*7.3+q.x*60.),.6*sin(q.y*110.-time*9.1+q.x*40.));}
      float z=texture2D(tD,q).r;z=nf.x*nf.y/(nf.y-z*(nf.y-nf.x));
      vec2 ab=c0*dot(c0,c0)*(.0035+.016*wake);vec3 c=vec3(texture2D(tS,q+ab).r,texture2D(tS,q).g,texture2D(tS,q-ab).b);if(aa>.5)c=smoothed(q,c);
      float coc=(smoothstep(focus.z,focus.w,z)+smoothstep(focus.y,focus.x,z))*soft;coc=clamp(coc+sleep*smoothstep(.12,.5,dot(c0*vec2(.85,1.),c0*vec2(.85,1.))*2.2),0.,1.);
      if(coc>.01){vec3 n=texture2D(tN,q).rgb,m=texture2D(tM,q).rgb;c=mix(mix(c,n,min(1.,coc*2.2)),m,smoothstep(.45,1.,coc));}
      vec3 b=texture2D(tB,q).rgb;c=mix(c,b,glow)+max(b-.75,0.)*glow*1.1;
      float l=dot(c,vec3(.25,.6,.15));c=mix(vec3(l),c,1.07);c*=mix(vec3(.93,.98,1.10),vec3(1.05,1.0,.94),smoothstep(.02,.6,l));                       // cool shadows, warm lights
      float e=dot(c0*vec2(1.05,1.12),c0*vec2(1.05,1.12));c*=1.-.62*smoothstep(.14,.72,e);c=mix(c,c*vec3(1.22,.78,.72),wake*smoothstep(.06,.4,e));
      gl_FragColor=vec4(max(c,0.),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(hash(gl_FragCoord.xy+fract(time)*61.)-.5)/255.;}`, u);
  }
  size(w, h) {   // in real pixels
    if (!this.ok || (w === this.w && h === this.h)) return; this.w = w; this.h = h; this.scene.setSize(w, h); this.u.asp.value = w / h; this.u.px.value.set(1 / w, 1 / h);
    for (let i = 0; i < MIPS; i++) { const a = Math.max(2, w >> (i + 1)), b = Math.max(2, h >> (i + 1)); this.down[i].setSize(a, b); if (i < MIPS - 1) this.up[i].setSize(a, b); }
  }
  lighter() { if (!this.ok || !this.samples) return; this.samples = 0; this.u.aa.value = 1; this.scene.dispose(); this.scene.depthTexture.dispose(); this.make(); this.w = 0; }   // a slow machine gives up the smooth edges before it gives up the glow
  blit(m, to) { this.tri.material = m; this.R.setRenderTarget(to); this.R.render(this.S, this.cam); }
  render(S, cam) {
    const R = this.R; if (!this.ok) { R.render(S, cam); return; } const v = this.v || (this.v = new THREE.Vector2()); R.getDrawingBufferSize(v); this.size(v.x, v.y);
    R.setRenderTarget(this.scene); R.render(S, cam); this.info = { calls: R.info.render.calls, triangles: R.info.render.triangles }; const auto = R.shadowMap.autoUpdate, need = R.shadowMap.needsUpdate; R.shadowMap.autoUpdate = R.shadowMap.needsUpdate = false;
    let src = this.scene; const d = this.mDown.uniforms, u = this.mUp.uniforms; for (let i = 0; i < MIPS; i++) { d.t.value = src.texture; d.px.value.set(1 / src.width, 1 / src.height); d.first.value = i ? 0 : 1; this.blit(this.mDown, this.down[i]); src = this.down[i]; }
    for (let i = MIPS - 2; i >= 0; i--) { u.t.value = src.texture; u.q.value = this.down[i].texture; u.px.value.set(1 / src.width, 1 / src.height); this.blit(this.mUp, this.up[i]); src = this.up[i]; }
    const o = this.u; o.tS.value = this.scene.texture; o.tD.value = this.scene.depthTexture; o.tB.value = this.up[0].texture; o.tN.value = this.down[0].texture; o.tM.value = this.up[1].texture; o.nf.value.set(cam.near, cam.far); this.blit(this.mOut, null); R.shadowMap.autoUpdate = auto; R.shadowMap.needsUpdate = need;
  }
}
