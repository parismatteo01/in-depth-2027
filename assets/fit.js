/* "Fit the interior of Io": two homogeneous layers against mean density and moment of inertia.
   Data: Anderson et al. 2001. Accepted ranges (tol) are about three times the published uncertainties. */
(function(){
  const root = document.getElementById('fit'); if(!root) return;
  const R = 1821.6, DATA = { rho:{v:3527.8, tol:10, span:230}, moi:{v:.37685, tol:.001, span:.024} };
  const LIM = { rc:[300,1200], dc:[5150,8000], dm:[3000,3500] };
  const $ = s => root.querySelector(s), el = { rc:$('#fit-rc'), dc:$('#fit-dc'), dm:$('#fit-dm') };
  const canvas = $('canvas'), g = canvas.getContext('2d'), say = $('.fit-say'), run = $('.fit-run'), res = $('.fit-res');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, css = getComputedStyle(document.documentElement), col = n => css.getPropertyValue(n).trim();
  let found = [], cloud = [], busy = 0;
  // forward model: mean density (kg/m3) and I/MR2 of a core (rc, dc) inside a mantle (dm)
  function model(rc,dc,dm){ const x = rc/R, x3 = x*x*x, rho = dm+(dc-dm)*x3; return { rho, moi:.4*(dm+(dc-dm)*x3*x*x)/rho }; }
  const ok = (o,k) => Math.abs(o[k]-DATA[k].v) <= DATA[k].tol, num = n => Math.round(n).toLocaleString('en-US');
  window.IOFIT = { model, DATA, LIM };

  function gauge(k, o, text){
    const d = DATA[k], q = Math.max(-1,Math.min(1,(o[k]-d.v)/d.span)), box = $('.fit-g[data-k="'+k+'"]'), good = ok(o,k);
    box.classList.toggle('good', good); box.querySelector('.fit-mark').style.left = (50+50*q)+'%';
    box.querySelector('.fit-val').textContent = text; box.querySelector('.fit-state').textContent = good ? 'fits' : q>0 ? 'too high' : 'too low'; return good;
  }
  function message(o, a, b){
    if(a && b){
      if(found.length<2) return 'This model fits both data. Now change the core density and look for another one that fits.';
      const r = found.map(f=>f.rc); return 'You found '+found.length+' different interiors that fit the same data, with core radii from '+num(Math.min(...r))+' to '+num(Math.max(...r))+' km. These two data cannot tell which one is right.';
    }
    if(!b) return o.moi>DATA.moi.v ? 'The moment of inertia is too high: more mass is needed near the centre. Try a larger or a denser core.' : 'The moment of inertia is too low: too much mass is near the centre. Try a smaller or a lighter core.';
    return o.rho>DATA.rho.v ? 'The moment of inertia fits, but this Io is too heavy. Try a lighter mantle.' : 'The moment of inertia fits, but this Io is too light. Try a denser mantle.';
  }
  function update(store){
    const p = { rc:+el.rc.value, dc:+el.dc.value, dm:+el.dm.value }, o = model(p.rc,p.dc,p.dm);
    $('#fit-rc-v').textContent = num(p.rc)+' km'; $('#fit-dc-v').textContent = num(p.dc)+' kg/m³'; $('#fit-dm-v').textContent = num(p.dm)+' kg/m³';
    const a = gauge('rho',o,num(o.rho)+' kg/m³'), b = gauge('moi',o,o.moi.toFixed(4));
    if(store && a && b && !found.some(f=>Math.abs(f.dc-p.dc)<200)) found.push(p);
    const t = message(o,a,b); if(say.textContent!==t) say.textContent = t;
    $('#fit-core').setAttribute('r', 58*p.rc/R); const k = (p.dc-LIM.dc[0])/(LIM.dc[1]-LIM.dc[0]), m = (p.dm-LIM.dm[0])/(LIM.dm[1]-LIM.dm[0]);
    $('#fit-core').setAttribute('fill','hsl('+(34-8*k)+' 88% '+(66-22*k)+'%)'); $('#fit-mantle').setAttribute('fill','hsl(18 34% '+(66-24*m)+'%)');
    draw(p, a&&b);
  }
  function draw(p, good){
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio||1,2); if(!w) return;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){ canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr); }
    g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,w,h);
    const L = 58, B = 50, T = 14, r = 24, X = v=>L+(v-LIM.rc[0])/(LIM.rc[1]-LIM.rc[0])*(w-L-r), Y = v=>h-B-(v-5000)/3150*(h-B-T);
    g.font = '13px "IBM Plex Sans",sans-serif'; g.fillStyle = col('--ink-soft'); g.strokeStyle = col('--line'); g.lineWidth = 1;
    g.textAlign = 'center'; for(let v=300;v<=1200;v+=w<420?300:150){ g.beginPath(); g.moveTo(X(v),T); g.lineTo(X(v),h-B); g.stroke(); g.fillText(v,X(v),h-B+19); }
    g.textAlign = 'right'; for(let v=5000;v<=8000;v+=1000){ g.beginPath(); g.moveTo(L,Y(v)); g.lineTo(w-r,Y(v)); g.stroke(); g.fillText(v,L-8,Y(v)+4); }
    g.fillStyle = col('--ink'); g.textAlign = 'center'; g.fillText('Core radius (km)',(L+w-r)/2,h-8);
    g.save(); g.translate(13,(T+h-B)/2); g.rotate(-Math.PI/2); g.fillText('Core density (kg/m³)',0,0); g.restore();
    g.fillStyle = 'rgba(38,98,150,.42)'; cloud.forEach(c=>{ g.beginPath(); g.arc(X(c[0]),Y(c[1]),2.1,0,7); g.fill(); });
    found.forEach(f=>{ g.beginPath(); g.arc(X(f.rc),Y(f.dc),6,0,7); g.fillStyle = col('--gold'); g.fill(); g.strokeStyle = col('--ink'); g.lineWidth = 1.5; g.stroke(); });
    g.beginPath(); g.arc(X(p.rc),Y(p.dc),9,0,7); g.strokeStyle = col('--accent'); g.lineWidth = 3; g.stroke(); if(good){ g.beginPath(); g.arc(X(p.rc),Y(p.dc),3,0,7); g.fillStyle = col('--accent'); g.fill(); }
  }
  // brute force: uniform random models, keep those inside both accepted ranges
  function sample(){
    if(busy) return; busy = 1; run.disabled = true; cloud = []; const N = 1e6, step = calm ? N : 2e4; let n = 0; const U = a=>a[0]+Math.random()*(a[1]-a[0]);
    (function go(){
      for(let i=0;i<step;i++){ const c = [U(LIM.rc),U(LIM.dc),U(LIM.dm)], o = model(c[0],c[1],c[2]); if(ok(o,'rho')&&ok(o,'moi')) cloud.push(c); }
      n += step; run.textContent = n<N ? num(n)+' models tried' : 'Try another million'; update(false);
      if(n<N) return requestAnimationFrame(go);
      const r = cloud.map(c=>c[0]).sort((a,b)=>a-b), q = f=>Math.round(r[Math.floor(f*(r.length-1))]/10)*10;
      res.textContent = 'Of 1,000,000 random models, '+num(r.length)+' fit both data (blue dots). For 95% of them the core radius is between '+q(.025)+' and '+q(.975)+' km. A small core of pure iron and a large one rich in sulphur fit equally well.';
      busy = 0; run.disabled = false;
    })();
  }
  Object.values(el).forEach(e=>{ e.addEventListener('input',()=>update(false)); e.addEventListener('change',()=>update(true)); });
  run.addEventListener('click',sample);
  $('.fit-reset').addEventListener('click',()=>{ if(busy) return; found = []; cloud = []; res.textContent = ''; run.textContent = 'Try a million random models'; el.rc.value = 500; el.dc.value = 6500; el.dm.value = 3400; update(false); });
  new ResizeObserver(()=>update(false)).observe(canvas); if(document.fonts) document.fonts.ready.then(()=>update(false));
  update(false);
})();
