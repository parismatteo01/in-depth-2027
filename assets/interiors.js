/* Interior explorer for eight planets and moons. Plain WebGL, no libraries.
   Per layer: t = real outer radius / body radius, s = radius as shown by default (thin layers enlarged),
   m = material in the shader, c = rock colour (materials 10 and 13 only). At most 6 layers per body.
   Materials: 0 molten iron, 1 Io mantle, 2 partial melt, 3 Io lithosphere, 4 uncertain core, 5 cool rock, 6 ocean,
   7 ice, 8 solid iron, 10 mantle, 11 high-pressure ice, 12 high-pressure ice with meltwater, 13 crust. */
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
    kimura: ['Kimura 2024', 'https://doi.org/10.1016/j.pss.2024.105868'],
    genova19:['Genova et al. 2019', 'https://doi.org/10.1029/2018GL081135'],
    bertone:['Bertone et al. 2021', 'https://doi.org/10.1029/2020JE006683'],
    goossens:['Goossens et al. 2022', 'https://doi.org/10.3847/PSJ/ac4bb8'],
    margot07:['Margot et al. 2007', 'https://doi.org/10.1126/science.1140514'],
    genova23:['Genova et al. 2023', 'https://doi.org/10.1016/j.icarus.2022.115332'],
    margot21:['Margot et al. 2021', 'https://doi.org/10.1038/s41550-021-01339-7'],
    shah:   ['Shah et al. 2022', 'https://doi.org/10.3847/1538-4357/ac410d'],
    petricca22:['Petricca et al. 2022', 'https://doi.org/10.3847/PSJ/ac7878'],
    bi:     ['Bi et al. 2025', 'https://doi.org/10.1038/s41586-025-09361-9'],
    khan:   ['Khan et al. 2023', 'https://doi.org/10.1038/s41586-023-06586-4'],
    broquet:['Broquet et al. 2025', 'https://doi.org/10.1038/s41586-024-08565-9'],
    knap:   ['Knapmeyer-Endrun et al. 2021', 'https://doi.org/10.1126/science.abf8966'],
    anderson:['Anderson et al. 1996', 'https://doi.org/10.1038/384541a0'],
    vance:  ['Vance et al. 2018', 'https://doi.org/10.1002/2017JE005341'],
    vanhoolst:['Van Hoolst et al. 2024', 'https://doi.org/10.1007/s11214-024-01085-y'],
    saur:   ['Saur et al. 2015', 'https://doi.org/10.1002/2014JA020778'],
    park24: ['Park et al. 2024', 'https://doi.org/10.1029/2023JE008054'],
    thomas: ['Thomas et al. 2016', 'https://doi.org/10.1016/j.icarus.2015.08.037'],
    iess14: ['Iess et al. 2014', 'https://doi.org/10.1126/science.1250551'],
    genova24:['Genova et al. 2024', 'https://doi.org/10.3847/PSJ/ad16df'],
    titan:  ['Petricca et al. 2025', 'https://doi.org/10.1038/s41586-025-09818-x'],
    iess12: ['Iess et al. 2012', 'https://doi.org/10.1126/science.1219631']
  };
  // Layers from the centre outwards. t = outer radius / body radius, real proportions; s = as shown by default.
  const BODY = {
    io: { map:'assets/map_io.jpg', lon:16, start:2, lum:1.12, bump:.9, warm:1, alt:'Cutaway of Io',
      note:'Real proportions for Io: radius 1820 km, with the reference model of Paris et al. 2026 (core radius 950 km, partially molten layer 166 km, lithosphere 50 km). Map: Voyager and Galileo.',
      layers:[
        { name:'Core', t:950/1820, m:0, s:.47, colour:'#FF9A3C',
          text:'Iron and iron sulphide, probably liquid. The radius depends on the composition, from about 650 km for pure iron to 950 km for an iron and sulphur mixture.',
          how:'Moment of inertia. The factor of 0.378 is lower than the 0.4 of a uniform sphere, so mass is concentrated towards the centre.', refs:['breuer','park'] },
        { name:'Mantle', t:1604/1820, m:1, s:.77, colour:'#8A2E12',
          text:'Silicate rock, mostly solid. Io is heated from within by the tides raised by Jupiter.',
          how:'Tidal response. Juno and Galileo data give a Love number Re(k₂) of 0.125 ± 0.047, consistent with a mostly solid mantle.', refs:['park'] },
        { name:'Partially molten layer', t:1770/1820, m:2, s:.93, colour:'#E2571B',
          text:'Part of the rock is molten here and feeds the volcanoes. In the reference model of Paris et al. this layer is 166 km thick and the melt fraction peaks at 18%. The real amount and depth are still debated.',
          how:'Magnetic induction and tides. Galileo data were read as a layer with at least 20% melt. The Love number measured later rules out a shallow global magma ocean, and in the models of Paris et al. that reproduce it the melt stays below about 20%, held in the pores of solid rock like water in a sponge.', refs:['khurana','park','paris'] },
        { name:'Lithosphere', t:1, m:3, s:1, colour:'#C9B26A',
          text:'Cold, rigid rock covered by lava and sulphur. Estimates of its thickness go from 12 km to about 100 km.',
          how:'Topography. Mountains up to 17 km high need a thick, strong lid to support them.', refs:['breuer','park'] }
      ]},
    europa: { map:'assets/map_europa.jpg', lon:215, start:2, lum:.72, bump:.9, warm:0, alt:'Cutaway of Europa',
      note:'Real proportions for Europa: radius 1561 km, core radius 500 km, 135 km of water and ice, ice shell 29 km. This is one example within the published ranges. Map: Voyager and Galileo, colour added.',
      layers:[
        { name:'Core (uncertain)', t:500/1561, m:4, s:.33, colour:'#C98A5A',
          text:'Europa may not have a separate iron core. Its interior may never have been hot enough for metal to sink out of the rock. Models that do include a core give it a radius between about 180 and 680 km.',
          how:'Mean density and moment of inertia. Two numbers cannot fix the size and the density of every layer, which is why the solution is not unique.', refs:['petricca25','kimura','gomez'] },
        { name:'Rocky mantle', t:1426/1561, m:5, s:.77, colour:'#8B7365',
          text:'Silicate rock. It is the floor of the ocean, where water and rock may react.',
          how:'Moment of inertia. The updated factor of 0.3547 ± 0.0024 points to a less dense interior than earlier estimates.', refs:['gomez'] },
        { name:'Ocean', t:1532/1561, m:6, s:.92, colour:'#2F8FCB',
          text:'Salty liquid water. Ice and ocean together are about 135 km thick. A joint analysis of Galileo gravity and magnetic data gives about 110 km for the ocean alone, uncertain by 20 to 30 km.',
          how:'Gravity and magnetic induction. Gravity gives the total thickness but cannot tell ice from water. Jupiter’s changing magnetic field induces currents in the salty ocean and not in the ice, so the two measurements together separate the layers.', refs:['petricca23','gomez','kivelson'] },
        { name:'Ice shell', t:1, m:7, s:1, colour:'#CFE6F2',
          text:'Juno measured 29 ± 10 km for the cold, conductive part, assuming pure water ice. A warmer convecting layer below would make the shell thicker.',
          how:'Microwave radiometry, which reads the temperature of the ice at different depths.', refs:['levin'] }
      ]},
    mercury: { map:'assets/map_mercury.jpg', lon:60, start:0, lum:1, bump:.9, warm:0, alt:'Cutaway of Mercury',
      note:'Real proportions for Mercury: radius 2440 km, with the values of Genova et al. 2019 (liquid core radius 1985 km, inner core at 0.54 of it, crust 35 km). Map: MESSENGER, enhanced colours toned down.',
      layers:[
        { name:'Solid inner core', t:1068/2440, m:8, s:.40, colour:'#F2C48D',
          text:'Solid iron at the centre of a liquid iron core. Its radius is poorly known, between about 0.3 and 0.7 of the radius of the liquid core.',
          how:'Gravity and rotation. MESSENGER tracking gives a polar moment of inertia factor of 0.333 ± 0.005, which requires a large solid inner core. Laser altimetry gives 0.343 ± 0.006 instead, so the size of the inner core is still debated.', refs:['genova19','bertone','goossens'] },
        { name:'Liquid outer core', t:1985/2440, m:0, s:.76, colour:'#FF9A3C',
          text:'Molten iron. The core reaches 1985 ± 39 km from the centre, more than 80% of the radius of the planet.',
          how:'Libration. The small oscillations in Mercury’s spin are too large for a planet that is solid throughout. The rocky shell slides over a liquid layer.', refs:['margot07','genova19'] },
        { name:'Mantle', t:2405/2440, m:10, c:[.24,.19,.16], s:.93, colour:'#8A7466',
          text:'Silicate rock, only about 400 km thick.',
          how:'Tides raised by the Sun. The Love number k₂ of 0.569 ± 0.025 depends on the size of the core and on how stiff the mantle is.', refs:['genova19','goossens'] },
        { name:'Crust', t:1, m:13, c:[.36,.32,.29], s:1, colour:'#B8ADA3',
          text:'Volcanic rock, broken and made porous by impacts. The models of Genova et al. 2019 assume a thickness of 35 km.',
          how:'Gravity and topography read together. They show how density and porosity change from region to region.', refs:['genova23','genova19'] }
      ]},
    venus: { map:'assets/map_venus.jpg', lon:20, start:0, lum:1, bump:.7, warm:.5, alt:'Cutaway of Venus',
      note:'Real proportions for Venus: radius 6052 km, core radius 3500 km (Margot et al. 2021), with the 670 km mantle boundary and the 60 km crust used by Petricca et al. 2022. Map: Magellan radar, colour added.',
      layers:[
        { name:'Core (state unknown)', t:3500/6052, m:4, s:.55, colour:'#C98A5A',
          text:'Iron, with a radius of about 3500 km, uncertain by 500 km. We do not know whether it is liquid, solid or a mixture of the two. Venus has almost the size of the Earth, but its core is much less known than that of Mars.',
          how:'Precession. Radar measurements of the slow motion of the spin axis give a moment of inertia factor of 0.337 ± 0.024, which leaves a wide range of core sizes.', refs:['margot21','shah'] },
        { name:'Lower mantle', t:5382/6052, m:10, c:[.26,.06,.02], s:.82, colour:'#8F3A17',
          text:'Silicate rock under high pressure. Its viscosity, which controls how the planet loses heat, is still poorly constrained.',
          how:'Response to the atmosphere. The massive atmosphere loads the surface, and the interior deforms. Petricca et al. show that this response depends on the core and on the viscosity of the mantle. VERITAS and EnVision could measure it for the first time.', refs:['petricca22'] },
        { name:'Upper mantle', t:5992/6052, m:10, c:[.50,.19,.055], s:.945, colour:'#C4602A',
          text:'Silicate rock above a depth of about 670 km, the boundary used in the models of Petricca et al.',
          how:'Tides raised by the Sun. The Love number k₂ from Magellan tracking lies between about 0.21 and 0.40. This range is too wide to tell a liquid core from a solid one.', refs:['petricca22'] },
        { name:'Crust', t:1, m:13, c:[.62,.45,.24], s:1, colour:'#E0A55C',
          text:'Mostly volcanic rock. The model shown here has a 60 km crust, a value that Petricca et al. assume.',
          how:'Gravity and topography read together. They show where the crust is thicker or thinner, while the average thickness needs further assumptions.', refs:['petricca22'] }
      ]},
    mars: { map:'assets/map_mars.jpg', lon:60, start:2, lum:1, bump:.7, warm:0, alt:'Cutaway of Mars',
      note:'Real proportions for Mars: radius 3390 km, inner core 613 km (Bi et al. 2025), liquid core 1675 km and molten silicate layer 150 km (Khan et al. 2023), crust 50 km as an example. Map: Viking, colours adjusted.',
      layers:[
        { name:'Solid inner core', t:613/3390, m:8, s:.19, colour:'#F2C48D',
          text:'A solid centre with a radius of 613 ± 67 km, reported in 2025. The result is recent and needs independent confirmation.',
          how:'Seismology. The InSight lander recorded waves from marsquakes that crossed the core, and others reflected by the surface of the inner core.', refs:['bi'] },
        { name:'Liquid core', t:1675/3390, m:0, s:.46, colour:'#FF9A3C',
          text:'Liquid iron with lighter elements. With a molten silicate layer above it, the core has a radius of 1675 ± 30 km. Estimates without that layer gave about 1830 km.',
          how:'Seismology, together with the mean density, the moment of inertia and the tides of the planet.', refs:['khan','petricca22'] },
        { name:'Molten silicate layer', t:1825/3390, m:2, s:.55, colour:'#E2571B',
          text:'About 150 km of molten rock at the base of the mantle. Its presence changes the size and the density inferred for the core below.',
          how:'Seismic waves that travelled along the top of the core. They were slower than expected for solid rock.', refs:['khan'] },
        { name:'Mantle', t:3340/3390, m:10, c:[.27,.13,.075], s:.945, colour:'#94512F',
          text:'Silicate rock that flows very slowly. The upper mantle is 10 to 100 times more viscous than that of the Earth.',
          how:'The north polar ice cap. The ground still sinks under its weight, and the speed of the sinking depends on the viscosity below.', refs:['broquet'] },
        { name:'Crust', t:1, m:13, c:[.47,.23,.12], s:1, colour:'#D48A5C',
          text:'The average thickness is between 24 and 72 km.',
          how:'Seismology and gravity. InSight measured the crust below the lander, and gravity and topography extend the result to the whole planet.', refs:['knap'] }
      ]},
    ganymede: { map:'assets/map_ganymede.jpg', lon:70, start:3, lum:1.2, bump:.8, warm:0, alt:'Cutaway of Ganymede',
      note:'Real proportions for Ganymede: radius 2631 km, with one of the models of Vance et al. 2018 (core radius 629 km, rock up to 1750 km, high-pressure ice 501 km, ocean 288 km, ice shell 95 km). Map: Voyager and Galileo, gaps near the poles filled.',
      layers:[
        { name:'Iron core', t:629/2631, m:0, s:.27, colour:'#FF9A3C',
          text:'Ganymede is the only moon known to have its own magnetic field, which points to a liquid metal core. The radius depends on the composition, from about 500 to 900 km.',
          how:'Gravity and magnetic field. The moment of inertia factor of about 0.31 shows that the interior is strongly separated into layers.', refs:['anderson','vance','vanhoolst'] },
        { name:'Rocky mantle', t:1750/2631, m:5, s:.58, colour:'#8B7365',
          text:'Silicate rock. In the models of Vance et al. it ends between about 1730 and 1810 km from the centre.',
          how:'Mean density and moment of inertia. As for Europa, they do not fix a single solution.', refs:['vance'] },
        { name:'High-pressure ice', t:2251/2631, m:11, s:.76, colour:'#5F86A8',
          text:'At this depth the pressure turns water into forms of ice that are denser than the liquid, so they sit below the ocean. This layer may separate the ocean from the rock.',
          how:'Laboratory data on water and ice, combined with the gravity of the moon. The thickness depends on the temperature and on the salt in the ocean.', refs:['vance'] },
        { name:'Ocean', t:2536/2631, m:6, s:.90, colour:'#2F8FCB',
          text:'Salty liquid water between two layers of ice. In the models of Vance et al. the thickness goes from 75 to 650 km.',
          how:'The aurora. Hubble saw the auroral ovals rock by about 2°, while the models without an ocean predict about 6°. A salty ocean reduces the effect of Jupiter’s changing magnetic field.', refs:['saur','vance'] },
        { name:'Ice shell', t:1, m:7, s:1, colour:'#CFE6F2',
          text:'Expected to be thinner than about 150 km. JUICE will orbit Ganymede and measure how much the surface rises and falls with the tides.',
          how:'Models, and indirectly magnetic data. An analysis of Galileo and Juno measurements, quoted by Petricca et al. 2025, suggests a thick shell of about 150 km. A thin shell deforms more than a thick one, so the tides measured by JUICE will help.', refs:['vanhoolst','titan'] }
      ]},
    enceladus: { map:'assets/map_enceladus.jpg', lon:0, start:1, lum:.95, bump:.5, warm:0, alt:'Cutaway of Enceladus',
      note:'Real proportions for Enceladus: radius 252 km, with central values from Park et al. 2024 (ice shell 30 km, ocean 23.5 km). Map: Cassini, colour added.',
      layers:[
        { name:'Rocky core', t:198.5/252, m:5, s:.66, colour:'#8B7365',
          text:'Rock with a radius of about 200 km. The density is low, 2270 to 2330 kg/m³, which suggests pores filled with water or minerals that contain water.',
          how:'Gravity and shape from Cassini. A spacecraft in orbit would measure the radius and the density of the core much better, as Genova et al. show with simulations.', refs:['park24','iess14','genova24'] },
        { name:'Ocean', t:222/252, m:6, s:.84, colour:'#2F8FCB',
          text:'A global ocean of salty water, 21 to 26 km thick on average. It feeds the jets that come out of the south pole.',
          how:'Libration. The ice shell swings by 0.091° as Enceladus orbits Saturn. This is too much for a shell attached to the core, so a liquid layer must separate them.', refs:['thomas','park24'] },
        { name:'Ice shell', t:1, m:7, s:1, colour:'#CFE6F2',
          text:'On average 27 to 33 km thick.',
          how:'Libration and gravity. A thinner shell swings more, so the size of the oscillation gives the average thickness.', refs:['park24','thomas'] }
      ]},
    titan: { map:'assets/map_titan.jpg', lon:215, start:1, lum:.9, bump:.35, warm:0, alt:'Cutaway of Titan',
      note:'Real proportions for Titan: radius 2575 km, with the model of Petricca et al. 2025 (rocky core 2026 km, high-pressure ice 378 km, ice shell 170 km). Map: Cassini near-infrared images, which see through the haze, colour added.',
      layers:[
        { name:'Rocky core', t:2026/2575, m:5, s:.66, colour:'#8B7365',
          text:'A large core with a radius of 2026 ± 147 km. Its density, about 2600 kg/m³, is low for rock and suggests hydrated minerals or organic matter.',
          how:'Gravity measured by Cassini. It gives a moment of inertia factor of 0.343, a sign that rock and ice are only partly separated.', refs:['titan'] },
        { name:'High-pressure ice', t:2405/2575, m:12, s:.88, colour:'#6E9DBF',
          text:'Is there an ocean here? The strong tides seen by Cassini were first read as a global ocean below the ice. In 2025 Petricca et al. found that Titan also loses a lot of tidal energy, and proposed 378 ± 150 km of ice close to melting, with pockets of water and no global ocean.',
          how:'Tides. The Love number k₂ has a real part of about 0.6 and an imaginary part of 0.135 ± 0.035. The second number measures the energy lost, and an ocean would make it smaller.', refs:['titan','iess12'] },
        { name:'Ice shell', t:1, m:7, s:1, colour:'#CFE6F2',
          text:'Ordinary water ice, 170 ± 17 km thick in the model of Petricca et al. Above it are lakes of methane and a dense atmosphere.',
          how:'Tides and gravity. The Dragonfly mission will land on Titan and could test the model.', refs:['titan'] }
      ]}
  };
  const MAX = 6;
  const $ = s => root.querySelector(s), canvas = $('canvas'), list = $('.in-layers'), box = $('.in-detail'), pic = $('.in-view img'), note = $('.in-body-note');
  let cur = 'io', sel = BODY.io.start, real = false, touched = false, visible = false, raf = 0, last = 0;
  let whole = false, cut = 0, t0 = 0, seen = false;   // cut: 0 closed globe, 1 open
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
      b.onclick = ()=>{ if(whole && i<BODY[cur].layers.length-1){ whole = $('.in-whole').checked = false; } pick(i); }; list.append(b);
    });
  }
  function pick(i){ sel = i; list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', +b.dataset.i===i)); detail(); wake(); }
  function body(k){
    cur = k; sel = BODY[k].start; root.querySelectorAll('[data-body]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.body===k));
    radii = BODY[k].layers.map(l=>real?l.t:l.s); canvas.setAttribute('aria-label', BODY[k].alt); note.textContent = BODY[k].note;
    if(!prog){ pic.src = 'assets/interior_'+k+'.webp'; pic.alt = BODY[k].alt; } layers(); detail(); load(k); if(!calm){ cut = 0; t0 = performance.now()+250; } wake();
  }
  root.querySelectorAll('[data-body]').forEach(b=>{ b.onclick = ()=>body(b.dataset.body); b.onpointerenter = ()=>load(b.dataset.body); });
  $('.in-whole').onchange = e=>{ whole = e.target.checked; t0 = 0; wake(); };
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
  uniform vec2 res; uniform mat3 rot; uniform float R[6], M[6]; uniform vec3 C[6]; uniform vec2 S, surf; uniform float cnt, core, warm, lon, ready, aa; uniform sampler2D map;
  const float PI=3.14159265;
  // cut: a wedge between two half planes through the polar axis (object frame, z = north)
  uniform vec2 D1, D2; uniform vec3 N1, N2;
  float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
  bool wedge(vec3 p){return dot(D1,D2)<.9999&&dot(p,N1)>0.&&dot(p,N2)>0.;}
  float face(vec3 o,vec3 d,vec3 N,vec2 D){float k=dot(d,N);if(k>-1e-4)return 1e3;float t=-dot(o,N)/k;vec3 p=o+t*d;return (t>1e-3&&dot(p.xy,D)>0.&&dot(p,p)<1.)?t:1e3;}
  float ball(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,q=b*b-c;if(q<0.)return 1e3;float t=-b-sqrt(q);return t>1e-3?t:1e3;}
  // returns distance; id 1 surface, 2 face 1, 3 face 2, 4 core
  float hit(vec3 o,vec3 d,out float id){id=0.;float t=ball(o,d,1.);if(t>9e2)return 1e3;
    if(!wedge(o+t*d)){id=1.;return t;}
    float a=face(o,d,N1,D1),b=face(o,d,N2,D2),c=ball(o,d,R[0]),m=min(c,min(a,b));if(m>9e2)return 1e3;id=m==c?4.:(m==a?2.:3.);return m;}
  vec3 tex(vec3 p){float u=fract(atan(p.y,p.x)/(2.*PI)+lon/360.);float v=.5+asin(clamp(p.z,-1.,1.))/PI;vec3 c=texture2D(map,vec2(u,v)).rgb;return c*c;}
  vec3 inside(vec3 p,float r,out vec3 glow){glow=vec3(0.);float a=fbm(p*7.),b=fbm(p*34.),rr=r+(a-.47)*.018,ro=r+(a-.47)*.012;float g=.55+.95*b;
    float m=M[0],lo=0.,hi=R[0],prev=0.;vec3 c=C[0];bool done=false;
    for(int i=0;i<6;i++){if(float(i)>cnt-.5)break;
      if(!done&&((M[i]>5.5&&M[i]<6.5?ro:rr)<R[i]||float(i)>cnt-1.5)){done=true;m=M[i];c=C[i];lo=prev;hi=R[i];} prev=R[i];}
    float k=clamp((r-lo)/max(hi-lo,1e-3),0.,1.);
    if(m<.5){float q=smoothstep(.25,.7,fbm(p*5.+a*2.));glow=mix(vec3(.75,.16,.01),vec3(1.,.55,.13),q)*.85;return vec3(.3,.08,.02);}
    if(m<1.5){glow=vec3(.55,.05,.0)*smoothstep(.52,.75,b)*.55;return vec3(.23,.055,.022)*g;}
    if(m<2.5){float q=smoothstep(.38,.62,fbm(p*17.+a*3.));glow=mix(vec3(.2,.015,0.),vec3(1.,.27,.03),q)*.62;return vec3(.35,.09,.025)*g;}
    if(m<3.5)return mix(vec3(.17,.12,.075),vec3(.46,.38,.18),smoothstep(lo,1.,r))*g;
    if(m<4.5){glow=vec3(.30,.09,.02)*smoothstep(.3,.7,a)*.5;return vec3(.42,.25,.15)*(.7+.6*a);}
    if(m<5.5)return mix(vec3(.13,.105,.09),vec3(.25,.20,.165),r/hi)*g;
    if(m<6.5){glow=vec3(.0,.09,.17)*(.35+.65*k);return mix(vec3(.004,.04,.10),vec3(.02,.20,.36),k)*(.85+.3*a);}
    if(m<7.5)return vec3(.55,.74,.85)*(.72+.5*b);
    if(m<9.5){float q=abs(fbm(p*11.)-.47);glow=vec3(1.,.62,.30)*.42;return vec3(.62,.47,.34)*(.72+2.2*q);}
    if(m<10.5){glow=vec3(.5,.07,.01)*(1.-k)*.35*smoothstep(.35,.65,a);return c*(.72+.4*k)*g;}
    if(m<11.5)return vec3(.17,.27,.38)*(.62+.8*b);
    if(m<12.5){float q=smoothstep(.55,.66,fbm(p*19.+a*2.));glow=vec3(.0,.13,.24)*q;return mix(vec3(.27,.38,.47)*(.62+.75*b),vec3(.01,.13,.26),q);}
    return c*g;
  }
  vec4 shade(vec2 q){
    vec3 o=rot*vec3(q.x,-3.,q.y),d=rot*vec3(0.,1.,0.),L=rot*normalize(vec3(-.62,-.68,.46));float id;float t=hit(o,d,id);
    if(id<.5)return vec4(0.);
    vec3 p=o+t*d,N,c,g=vec3(0.);float r=length(p),sh=1.,amb=.05;
    if(id<1.5){N=p;c=ready>.5?tex(p):vec3(.45,.40,.30);
      vec3 e=normalize(cross(vec3(0.,0.,1.),p)+1e-4),nn=cross(p,e);float s=.004;float l0=dot(c,vec3(.33)),lx=dot(tex(normalize(p+e*s)),vec3(.33)),ly_=dot(tex(normalize(p+nn*s)),vec3(.33));
      if(ready>.5)N=normalize(p-surf.y*((lx-l0)*e+(ly_-l0)*nn)); c*=surf.x;
    }else{
      N=id<2.5?N1:id<3.5?N2:p/r; c=inside(p,id>3.5?r-.05:r,g); amb=.30;
      float z;float w=hit(p+N*.004,L,z); // self shadow inside the cut
      vec3 s0=p+N*.004;float a=face(s0,L,N1,D1),b=face(s0,L,N2,D2),k=ball(s0,L,R[0]);sh=min(k,min(a,b))<9e2?(id>3.5?.6:.25):1.;
      if(id>3.5){float lim=max(dot(p/r,-d),0.);g*=.55+.6*lim;c*=.62+.45*lim;}
      if(id<3.5)c+=warm*vec3(.55,.13,.02)*.16*R[0]/max(r-R[0]*.6,.12);
    }
    float df=max(dot(N,L),0.)*sh;vec3 col=c*(amb+1.75*df)+g;
    if(id>1.5){float on=id>3.5?core:(r>S.x&&r<=S.y?1.:0.);col*=mix(.42,1.18,on);}
    if(id>1.5&&id<3.5){float w=.0035,near=min(abs(r-S.x),abs(r-S.y));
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
    ['res','rot','R','M','C','S','surf','cnt','core','warm','lon','ready','aa','map','D1','D2','N1','N2'].forEach(n=>U[n] = gl.getUniformLocation(prog,n));
  }
  // Every body gets a 512 px map as soon as the section is near, so a change is immediate; the sharp maps follow one at a time.
  const full = {};
  function fetchMap(k, small){
    return new Promise(done=>{ const im = new Image();
      im.onload = ()=>(im.decode?im.decode().catch(()=>{}):Promise.resolve()).then(()=>{
        if(!(small && tex[k])){ const old = tex[k], t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
          tex[k] = {ok:true,t}; if(old) gl.deleteTexture(old.t); if(k===cur) wake(); }
        done(); });
      im.onerror = done; im.src = small ? BODY[k].map.replace('.jpg','_small.jpg') : BODY[k].map; });
  }
  function load(k){ if(gl && prog && visible && !full[k]) full[k] = fetchMap(k); return full[k]; }
  let started = false;
  async function loadAll(){
    if(started || !gl || !prog) return; started = true; const all = Object.keys(BODY);
    load(cur); await Promise.all(all.map(k=>fetchMap(k,true))); await full[cur];
    if(navigator.connection && navigator.connection.saveData) return;
    for(const k of all){ if(!full[k]) full[k] = fetchMap(k); await full[k]; }
  }
  function matrix(){ // view -> object, rows act on (right, into the screen, up)
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return [[cy,-sy*cp,-sy*sp],[sy,cy*cp,cy*sp],[0,-sp,cp]]; }
  const T0 = now => now < t0;   // short pause on the closed globe before it opens
  function draw(now){
    raf = 0; const dt = Math.min(60, now-last); last = now; const L = BODY[cur].layers; let anim = false;
    radii = radii.map((r,i)=>{ const g = real?L[i].t:L[i].s, d = g-r; if(Math.abs(d)<2e-4) return g; anim = true; return r+d*Math.min(1,dt*.007); });
    const goal = whole||!seen?0:1; if(cut!==goal && !(goal && T0(now))){ cut = calm?goal:Math.max(0,Math.min(1,cut+Math.sign(goal-cut)*dt/900)); anim = true; } else if(cut!==goal) anim = true;
    const spin = !touched && !calm && visible; if(spin){ yaw = -.12 + .30*Math.sin(now*.00035); anim = true; }
    const fine = !anim && !moving, dpr = Math.min(window.devicePixelRatio||1, fine?2:1.5), w = Math.round(canvas.clientWidth*dpr);
    if(canvas.width!==w){ canvas.width = w; canvas.height = w; }
    gl.viewport(0,0,w,w); const M = matrix(), b = BODY[cur], T = tex[cur];
    gl.uniform2f(U.res,w,w); gl.uniformMatrix3fv(U.rot,false,[M[0][0],M[1][0],M[2][0],M[0][1],M[1][1],M[2][1],M[0][2],M[1][2],M[2][2]]);
    const pad = (a,v)=>a.concat(Array(MAX-a.length).fill(v));
    gl.uniform1fv(U.R,pad(radii,1)); gl.uniform1fv(U.M,pad(L.map(l=>l.m),0)); gl.uniform3fv(U.C,pad(L.map(l=>l.c||[.2,.16,.13]),[0,0,0]).flat());
    gl.uniform2f(U.S,sel?radii[sel-1]:-9,radii[sel]); gl.uniform2f(U.surf,b.lum,b.bump); gl.uniform1f(U.cnt,L.length); gl.uniform1f(U.core,sel?0:1); gl.uniform1f(U.warm,b.warm); gl.uniform1f(U.lon,b.lon); gl.uniform1f(U.aa,fine?1:0);
    const W = wedge(); gl.uniform2fv(U.D1,W.D1); gl.uniform2fv(U.D2,W.D2); gl.uniform3fv(U.N1,W.N1); gl.uniform3fv(U.N2,W.N2);
    gl.uniform1f(U.ready,T&&T.ok?1:0); if(T&&T.ok) gl.bindTexture(gl.TEXTURE_2D,T.t);
    gl.drawArrays(gl.TRIANGLES,0,3); if(anim && visible) wake();
  }
  function wedge(){ // half planes of the cut, opening around longitude -51 degrees
    const h = 1.0996*cut*cut*(3-2*cut), a = -.8901-h, b = -.8901+h;
    return { D1:[Math.cos(a),Math.sin(a)], D2:[Math.cos(b),Math.sin(b)], N1:[-Math.sin(a),Math.cos(a),0], N2:[Math.sin(b),-Math.cos(b),0] };
  }
  function wake(){ if(gl && prog && !raf) raf = requestAnimationFrame(draw); }
  if(gl){ try{ init(); }catch(e){ console.warn('Interior explorer:', e.message); prog = null; } }
  if(!prog){ root.classList.add('no-gl'); }

  /* ---- pointer: drag to rotate, click to select ---- */
  function probe(e){
    const b = canvas.getBoundingClientRect(), k = 2.12/b.width, x = (e.clientX-b.left-b.width/2)*k, z = -(e.clientY-b.top-b.height/2)*k, M = matrix();
    const mul = v=>M.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]), o = mul([x,-3,z]), d = mul([0,1,0]), dot = (a,c)=>a[0]*c[0]+a[1]*c[1]+a[2]*c[2], at = t=>o.map((v,i)=>v+t*d[i]);
    const ball = r=>{ const q = dot(o,d)**2-dot(o,o)+r*r; return q<0?1e3:-dot(o,d)-Math.sqrt(q); }, t = ball(1); if(t>900) return -1;
    const {N1,N2,D1,D2} = wedge(), p = at(t); if(cut<.05||!(dot(p,N1)>0&&dot(p,N2)>0)) return radii.length-1;
    const face = (N,D)=>{ const q = dot(d,N); if(q>-1e-4) return 1e3; const s = -dot(o,N)/q, c = at(s); return c[0]*D[0]+c[1]*D[1]>0&&dot(c,c)<1?s:1e3; };
    const m = Math.min(ball(radii[0]),face(N1,D1),face(N2,D2)); if(m>900) return -1;
    const r = Math.sqrt(dot(at(m),at(m))); const i = r<=radii[0]+1e-3?0:radii.findIndex(q=>r<q); return i<0?radii.length-1:i;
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
  new IntersectionObserver(es=>{ visible = es[es.length-1].isIntersecting; if(visible){ load(cur); loadAll(); wake(); } },{rootMargin:'200px'}).observe(canvas);
  new IntersectionObserver((es,o)=>{ if(es.some(e=>e.isIntersecting)){ seen = true; t0 = performance.now()+350; o.disconnect(); wake(); } },{threshold:.45}).observe(canvas);
  addEventListener('resize',wake);
  body('io');
})();
