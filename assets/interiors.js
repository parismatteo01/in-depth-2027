/* Interior explorer: Io and Europa. Plain WebGL, no libraries.
   Radii are in km. "true" = radii used for the real proportions, "shown" = enlarged thin layers. */
(function(){
  const root = document.getElementById('interiors'); if(!root) return;
  const REF = {
    park:   ['Park et al. 2025', 'https://doi.org/10.1038/s41586-024-08442-5'],
    khurana:['Khurana et al. 2011', 'https://doi.org/10.1126/science.1201425'],
    breuer: ['Breuer et al. 2022', 'https://doi.org/10.2138/gselements.18.6.385'],
    levin:  ['Levin et al. 2025', 'https://doi.org/10.1038/s41550-025-02718-0'],
    kivelson:['Kivelson et al. 2000', 'https://doi.org/10.1126/science.289.5483.1340'],
    gomez:  ['Gomez Casajus et al. 2021', 'https://doi.org/10.1016/j.icarus.2020.114187'],
    paris:  ['Paris et al. 2026', 'https://doi.org/10.1051/0004-6361/202660038'],
    petricca23:['Petricca et al. 2023', 'https://doi.org/10.1029/2023GL104016'],
    petricca25:['Petricca et al. 2025', 'https://doi.org/10.1038/s41550-024-02469-4'],
    kimura: ['Kimura 2024', 'https://doi.org/10.1016/j.pss.2024.105868']
  };
  // Layers from the centre outwards. t = outer radius / body radius, real proportions; s = as shown by default.
  const BODY = {
    io: { map:'assets/map_io.jpg', kind:0, lon:16, start:2, alt:'Cutaway of Io',
      layers:[
        { name:'Core', t:950/1820, s:.47, colour:'#FF9A3C',
          text:'Iron and iron sulphide, probably liquid. The radius depends on the composition, from about 650 km for pure iron to 950 km for an iron and sulphur mixture.',
          how:'Moment of inertia. The factor of 0.378 is lower than the 0.4 of a uniform sphere, so mass is concentrated towards the centre.', refs:['breuer','park'] },
        { name:'Mantle', t:1604/1820, s:.77, colour:'#8A2E12',
          text:'Silicate rock, mostly solid. Io is heated from within by the tides raised by Jupiter.',
          how:'Tidal response. Juno and Galileo data give a Love number Re(k₂) of 0.125 ± 0.047, consistent with a mostly solid mantle.', refs:['park'] },
        { name:'Partially molten layer', t:1770/1820, s:.93, colour:'#E2571B',
          text:'Part of the rock is molten here and feeds the volcanoes. In the reference model of Paris et al. this layer is 166 km thick and the melt fraction peaks at 18%. The real amount and depth are still debated.',
          how:'Magnetic induction and tides. Galileo data were read as a layer with at least 20% melt. The Love number measured later rules out a shallow global magma ocean, and in the models of Paris et al. that reproduce it the melt stays below about 20%, held in the pores of solid rock like water in a sponge.', refs:['khurana','park','paris'] },
        { name:'Lithosphere', t:1, s:1, colour:'#C9B26A',
          text:'Cold, rigid rock covered by lava and sulphur. Estimates of its thickness go from 12 km to about 100 km.',
          how:'Topography. Mountains up to 17 km high need a thick, strong lid to support them.', refs:['breuer','park'] }
      ]},
    europa: { map:'assets/map_europa.jpg', kind:1, lon:215, start:2, alt:'Cutaway of Europa',
      layers:[
        { name:'Core (uncertain)', t:500/1561, s:.33, colour:'#C98A5A',
          text:'Europa may not have a separate iron core. Its interior may never have been hot enough for metal to sink out of the rock. Models that do include a core give it a radius between about 180 and 680 km.',
          how:'Mean density and moment of inertia. Two numbers cannot fix the size and the density of every layer, which is why the solution is not unique.', refs:['petricca25','kimura','gomez'] },
        { name:'Rocky mantle', t:1426/1561, s:.77, colour:'#8B7365',
          text:'Silicate rock. It is the floor of the ocean, where water and rock may react.',
          how:'Moment of inertia. The updated factor of 0.3547 ± 0.0024 points to a less dense interior than earlier estimates.', refs:['gomez'] },
        { name:'Ocean', t:1532/1561, s:.92, colour:'#2F8FCB',
          text:'Salty liquid water. Ice and ocean together are about 135 km thick. A joint analysis of Galileo gravity and magnetic data gives about 110 km for the ocean alone, uncertain by 20 to 30 km.',
          how:'Gravity and magnetic induction. Gravity gives the total thickness but cannot tell ice from water. Jupiter’s changing magnetic field induces currents in the salty ocean and not in the ice, so the two measurements together separate the layers.', refs:['petricca23','gomez','kivelson'] },
        { name:'Ice shell', t:1, s:1, colour:'#CFE6F2',
          text:'Juno measured 29 ± 10 km for the cold, conductive part, assuming pure water ice. A warmer convecting layer below would make the shell thicker.',
          how:'Microwave radiometry, which reads the temperature of the ice at different depths.', refs:['levin'] }
      ]}
  };
  const $ = s => root.querySelector(s), canvas = $('canvas'), list = $('.in-layers'), box = $('.in-detail');
  let cur = 'io', sel = BODY.io.start, real = false, touched = false, visible = false, raf = 0, last = 0;
  let yaw = -.12, pitch = .2, radii = BODY.io.layers.map(l=>l.s), needs = true, moving = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function detail(){
    const l = BODY[cur].layers[sel];
    box.innerHTML = '<h3></h3><p class="in-text"></p><p class="in-how"><strong>What constrains it</strong><span></span></p><p class="in-refs">Sources: </p>';
    box.querySelector('h3').textContent = l.name; box.querySelector('.in-text').textContent = l.text; box.querySelector('.in-how span').textContent = l.how;
    l.refs.forEach((r,i)=>{ const a = document.createElement('a'); a.href = REF[r][1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = REF[r][0]; if(i) box.lastChild.append(', '); box.lastChild.append(a); });
  }
  function layers(){
    list.innerHTML = '';
    BODY[cur].layers.map((l,i)=>[l,i]).reverse().forEach(([l,i])=>{
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', i===sel); b.dataset.i = i;
      b.innerHTML = '<i></i><span></span>'; b.firstChild.style.background = l.colour; b.lastChild.textContent = l.name;
      b.onclick = ()=>pick(i); list.append(b);
    });
  }
  function pick(i){ sel = i; list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', +b.dataset.i===i)); detail(); wake(); }
  function body(k){
    cur = k; sel = BODY[k].start; root.querySelectorAll('[data-body]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.body===k));
    radii = BODY[k].layers.map(l=>real?l.t:l.s); canvas.setAttribute('aria-label', BODY[k].alt); layers(); detail(); load(k); wake();
  }
  root.querySelectorAll('[data-body]').forEach(b=>b.onclick = ()=>body(b.dataset.body));
  $('.in-real').onchange = e=>{ real = e.target.checked; wake(); };

  /* ---- WebGL ---- */
  const gl = canvas.getContext('webgl', {alpha:true, premultipliedAlpha:true, antialias:false});
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform vec2 res; uniform mat3 rot; uniform vec4 R; uniform float kind, sel, lon, ready, aa; uniform sampler2D map;
  const float PI=3.14159265;
  // cut: a wedge between two half planes through the polar axis (object frame, z = north)
  const vec2 D1=vec2(-0.4067,-0.9135), D2=vec2(0.9781,0.2079);
  const vec3 N1=vec3(0.9135,-0.4067,0.), N2=vec3(0.2079,-0.9781,0.);
  float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
  bool wedge(vec3 p){return dot(p,N1)>0.&&dot(p,N2)>0.;}
  float face(vec3 o,vec3 d,vec3 N,vec2 D){float k=dot(d,N);if(k>-1e-4)return 1e3;float t=-dot(o,N)/k;vec3 p=o+t*d;return (t>1e-3&&dot(p.xy,D)>0.&&dot(p,p)<1.)?t:1e3;}
  float ball(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,q=b*b-c;if(q<0.)return 1e3;float t=-b-sqrt(q);return t>1e-3?t:1e3;}
  // returns distance; id 1 surface, 2 face 1, 3 face 2, 4 core
  float hit(vec3 o,vec3 d,out float id){id=0.;float t=ball(o,d,1.);if(t>9e2)return 1e3;
    if(!wedge(o+t*d)){id=1.;return t;}
    float a=face(o,d,N1,D1),b=face(o,d,N2,D2),c=ball(o,d,R.x),m=min(c,min(a,b));if(m>9e2)return 1e3;id=m==c?4.:(m==a?2.:3.);return m;}
  vec3 tex(vec3 p){float u=fract(atan(p.y,p.x)/(2.*PI)+lon/360.);float v=.5+asin(clamp(p.z,-1.,1.))/PI;vec3 c=texture2D(map,vec2(u,v)).rgb;return c*c;}
  vec3 inside(vec3 p,float r,out vec3 glow){glow=vec3(0.);float a=fbm(p*7.),b=fbm(p*34.),rr=r+(a-.47)*.018;float g=.55+.95*b;
    if(kind<.5){
      if(rr<R.x){float k=smoothstep(.25,.7,fbm(p*5.+a*2.));glow=mix(vec3(.75,.16,.01),vec3(1.,.55,.13),k)*.85;return vec3(.3,.08,.02);}
      if(rr<R.y){glow=vec3(.55,.05,.0)*smoothstep(.52,.75,b)*.55;return vec3(.23,.055,.022)*g;}
      if(rr<R.z){float k=smoothstep(.38,.62,fbm(p*17.+a*3.));glow=mix(vec3(.2,.015,0.),vec3(1.,.27,.03),k)*.62;return vec3(.35,.09,.025)*g;}
      return mix(vec3(.17,.12,.075),vec3(.46,.38,.18),smoothstep(R.z,1.,r))*g;
    }
    if(rr<R.x){glow=vec3(.30,.09,.02)*smoothstep(.3,.7,a)*.5;return vec3(.42,.25,.15)*(.7+.6*a);}
    if(rr<R.y)return mix(vec3(.13,.105,.09),vec3(.25,.20,.165),r/R.y)*g;
    if(r+(a-.47)*.012<R.z){float k=(r-R.y)/max(R.z-R.y,1e-3);glow=vec3(.0,.09,.17)*(.35+.65*k);return mix(vec3(.004,.04,.10),vec3(.02,.20,.36),k)*(.85+.3*a);}
    return vec3(.55,.74,.85)*(.72+.5*b);
  }
  float layer(float r){return r<R.x?0.:r<R.y?1.:r<R.z?2.:3.;}
  vec4 shade(vec2 q){
    vec3 o=rot*vec3(q.x,-3.,q.y),d=rot*vec3(0.,1.,0.),L=rot*normalize(vec3(-.62,-.68,.46));float id;float t=hit(o,d,id);
    if(id<.5)return vec4(0.);
    vec3 p=o+t*d,N,c,g=vec3(0.);float r=length(p),ly=3.,sh=1.,amb=.05;
    if(id<1.5){N=p;c=ready>.5?tex(p):vec3(.45,.40,.30);
      vec3 e=normalize(cross(vec3(0.,0.,1.),p)+1e-4),nn=cross(p,e);float s=.004;float l0=dot(c,vec3(.33)),lx=dot(tex(normalize(p+e*s)),vec3(.33)),ly_=dot(tex(normalize(p+nn*s)),vec3(.33));
      if(ready>.5)N=normalize(p-.9*((lx-l0)*e+(ly_-l0)*nn)); c*=kind<.5?1.12:.72;
    }else{
      N=id<2.5?N1:id<3.5?N2:p/r; c=inside(p,id>3.5?r-.05:r,g); ly=id>3.5?0.:layer(r); amb=.30;
      float z;float w=hit(p+N*.004,L,z); // self shadow inside the cut
      vec3 s0=p+N*.004;float a=face(s0,L,N1,D1),b=face(s0,L,N2,D2),k=ball(s0,L,R.x);sh=min(k,min(a,b))<9e2?.25:1.;
      if(id>3.5){float lim=max(dot(p/r,-d),0.);g*=.55+.6*lim;}
      if(kind<.5&&id<3.5)c+=vec3(.55,.13,.02)*.16*R.x/max(r-R.x*.6,.12);
    }
    float df=max(dot(N,L),0.)*sh;vec3 col=c*(amb+1.75*df)+g;
    float on=1.-step(.5,abs(ly-sel));
    if(id>1.5||sel>2.5){float dim=id<1.5?1.:mix(.42,1.18,on);col*=dim;}
    if(id>1.5&&id<3.5){float w=.0035,e=min(abs(r-R.x),min(abs(r-R.y),abs(r-R.z)));float near=sel<.5?abs(r-R.x):sel<1.5?min(abs(r-R.x),abs(r-R.y)):sel<2.5?min(abs(r-R.y),abs(r-R.z)):min(abs(r-R.z),abs(r-1.));
      col=mix(col,vec3(1.,.95,.86),(1.-smoothstep(w*.4,w*1.6,near))*.85);}
    col=col/(1.+.18*col);
    return vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);
  }
  void main(){vec4 s=vec4(0.);float k=0.;float px=2.12/min(res.x,res.y);
    for(int i=0;i<2;i++)for(int j=0;j<2;j++){if(aa<.5&&(i+j)>0)continue;
      vec2 f=aa<.5?vec2(0.):(vec2(float(i),float(j))-.5)*.5;s+=shade((gl_FragCoord.xy+f-.5*res)*px);k+=1.;}
    gl_FragColor=s/k;}`;
  let U = {}, tex = {}, prog = null;
  function sh(t,s){ const x = gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
  function init(){
    prog = gl.createProgram(); gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog,'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    ['res','rot','R','kind','sel','lon','ready','aa','map'].forEach(n=>U[n] = gl.getUniformLocation(prog,n));
  }
  function load(k){
    if(!gl || tex[k] || !visible) return; tex[k] = {ok:false}; const im = new Image();
    im.onload = ()=>{ const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); tex[k] = {ok:true,t}; wake(); };
    im.src = BODY[k].map;
  }
  function matrix(){ // view -> object, rows act on (right, into the screen, up)
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return [[cy,-sy*cp,-sy*sp],[sy,cy*cp,cy*sp],[0,-sp,cp]]; }
  function draw(now){
    raf = 0; const dt = Math.min(60, now-last); last = now; const L = BODY[cur].layers; let anim = false;
    radii = radii.map((r,i)=>{ const g = real?L[i].t:L[i].s, d = g-r; if(Math.abs(d)<2e-4) return g; anim = true; return r+d*Math.min(1,dt*.007); });
    const spin = !touched && !calm && visible; if(spin){ yaw = -.12 + .30*Math.sin(now*.00035); anim = true; }
    const fine = !anim && !moving, dpr = Math.min(window.devicePixelRatio||1, fine?2:1.5), w = Math.round(canvas.clientWidth*dpr);
    if(canvas.width!==w){ canvas.width = w; canvas.height = w; }
    gl.viewport(0,0,w,w); const M = matrix(), b = BODY[cur], T = tex[cur];
    gl.uniform2f(U.res,w,w); gl.uniformMatrix3fv(U.rot,false,[M[0][0],M[1][0],M[2][0],M[0][1],M[1][1],M[2][1],M[0][2],M[1][2],M[2][2]]);
    gl.uniform4f(U.R,radii[0],radii[1],radii[2],1); gl.uniform1f(U.kind,b.kind); gl.uniform1f(U.sel,sel); gl.uniform1f(U.lon,b.lon); gl.uniform1f(U.aa,fine?1:0);
    gl.uniform1f(U.ready,T&&T.ok?1:0); if(T&&T.ok) gl.bindTexture(gl.TEXTURE_2D,T.t);
    gl.drawArrays(gl.TRIANGLES,0,3); if(anim && visible) wake();
  }
  function wake(){ if(gl && prog && !raf) raf = requestAnimationFrame(draw); }
  if(gl){ try{ init(); }catch(e){ console.warn('Interior explorer:', e.message); prog = null; } }
  if(!prog){ root.classList.add('no-gl'); }

  /* ---- pointer: drag to rotate, click to select ---- */
  function probe(e){
    const b = canvas.getBoundingClientRect(), k = 2.12/b.width, x = (e.clientX-b.left-b.width/2)*k, z = -(e.clientY-b.top-b.height/2)*k, M = matrix();
    const mul = v=>M.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]), o = mul([x,-3,z]), d = mul([0,1,0]), dot = (a,c)=>a[0]*c[0]+a[1]*c[1]+a[2]*c[2], at = t=>o.map((v,i)=>v+t*d[i]);
    const ball = r=>{ const q = dot(o,d)**2-dot(o,o)+r*r; return q<0?1e3:-dot(o,d)-Math.sqrt(q); }, t = ball(1); if(t>900) return -1;
    const N1 = [.9135,-.4067,0], N2 = [.2079,-.9781,0], p = at(t); if(!(dot(p,N1)>0&&dot(p,N2)>0)) return 3;
    const face = (N,D)=>{ const q = dot(d,N); if(q>-1e-4) return 1e3; const s = -dot(o,N)/q, c = at(s); return c[0]*D[0]+c[1]*D[1]>0&&dot(c,c)<1?s:1e3; };
    const m = Math.min(ball(radii[0]),face(N1,[-.4067,-.9135]),face(N2,[.9781,.2079])); if(m>900) return -1;
    const r = Math.sqrt(dot(at(m),at(m))); return r<=radii[0]+1e-3?0:r<radii[1]?1:r<radii[2]?2:3;
  }
  let from = null;
  canvas.addEventListener('pointerdown',e=>{ from = {x:e.clientX,y:e.clientY,yaw,pitch,far:false}; try{canvas.setPointerCapture(e.pointerId);}catch(_){} });
  canvas.addEventListener('pointermove',e=>{
    if(!from){ if(e.pointerType==='mouse') canvas.style.cursor = probe(e)<0?'default':'pointer'; return; }
    const dx = e.clientX-from.x, dy = e.clientY-from.y; if(!from.far && Math.hypot(dx,dy)<5) return;
    from.far = true; touched = true; moving = 1; canvas.style.cursor = 'grabbing'; const k = 2.4/canvas.clientWidth;
    yaw = from.yaw-dx*k; pitch = Math.max(-1.1,Math.min(1.1,from.pitch+(e.pointerType==='touch'?0:dy*k))); wake();
  });
  const up = e=>{ if(from && !from.far && e.type==='pointerup'){ const i = probe(e); if(i>=0){ touched = true; pick(i); } } from = null; moving = 0; wake(); };
  canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('keydown',e=>{ const k = {ArrowLeft:[.15,0],ArrowRight:[-.15,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key]; if(!k) return; e.preventDefault(); touched = true; yaw += k[0]; pitch = Math.max(-1.1,Math.min(1.1,pitch+k[1])); wake(); });
  new IntersectionObserver(es=>{ visible = es[es.length-1].isIntersecting; if(visible){ load(cur); wake(); } },{rootMargin:'200px'}).observe(canvas);
  addEventListener('resize',wake);
  body('io');
})();
