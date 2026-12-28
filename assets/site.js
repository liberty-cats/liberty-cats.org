(function(){
  var d=document.querySelector('.visionneuse'); if(!d||!d.showModal) return;
  var im=d.querySelector('img'), lg=d.querySelector('p');
  document.querySelectorAll('.photos a.zoom').forEach(function(a){
    a.addEventListener('click',function(e){
      e.preventDefault(); var t=a.querySelector('img');
      im.src=a.getAttribute('href'); im.alt=t.alt; lg.textContent=t.alt; d.showModal();
    });
  });
  d.addEventListener('click',function(){ d.close(); });
  d.addEventListener('close',function(){ im.src=''; });
})();

/* anciennes adresses en ?lang=en : vers la page anglaise */
if(/[?&]lang=en\b/.test(location.search)&&document.documentElement.lang==='fr'){ var en=document.querySelector('.langue a[lang=en]'); if(en) location.replace(en.href); }
/* liste des langues : se ferme en touchant ailleurs ou avec Échap */
(function(){
  var d=document.querySelector('.langue'); if(!d) return;
  document.addEventListener('click',function(e){ if(!d.contains(e.target)) d.open=false; });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&d.open){ d.open=false; d.querySelector('summary').focus(); } });
  d.addEventListener('focusout',function(e){ if(e.relatedTarget&&!d.contains(e.relatedTarget)) d.open=false; });
  window.addEventListener('pageshow',function(){ d.open=false; });
})();

/* menu du téléphone */
(function(){
  var b=document.querySelector('.ouvrir-menu'), m=document.getElementById('menu'); if(!b||!m) return;
  function etat(o){ b.setAttribute('aria-expanded',o?'true':'false'); m.classList.toggle('ouvert',o); }
  function ouvert(){ return b.getAttribute('aria-expanded')==='true'; }
  b.addEventListener('click',function(){ etat(!ouvert()); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&ouvert()){ etat(false); b.focus(); } });
  document.addEventListener('click',function(e){ if(ouvert()&&!e.target.closest('header.tete')) etat(false); });
  document.querySelector('header.tete').addEventListener('focusout',function(e){ if(ouvert()&&e.relatedTarget&&!e.relatedTarget.closest('header.tete')) etat(false); });
  window.addEventListener('pageshow',function(){ etat(false); });
})();

/* carte du réseau : infobulles, traces de pattes, visite des 19 communes */
(function(){
  var c=document.querySelector('.carte'); if(!c) return;
  var svg=c.querySelector('.plan'), b=c.querySelector('.bulle'), piste=c.querySelector('.piste'), g=[].slice.call(c.querySelectorAll('.commune')), v=document.querySelector('.visite');
  var W=svg.viewBox.baseVal.width, H=svg.viewBox.baseVal.height, d=g[0], cours=null, minuterie=null, NS='http://www.w3.org/2000/svg';
  function xy(e){ return [+e.dataset.x,+e.dataset.y]; }
  function traces(e){
    piste.textContent=''; if(e===d) return;
    var a=xy(d), z=xy(e), dx=z[0]-a[0], dy=z[1]-a[1], l=Math.hypot(dx,dy), n=Math.max(3,Math.round(l/34)), mx=(a[0]+z[0])/2-dy*.16, my=(a[1]+z[1])/2+dx*.16;
    for(var i=1;i<n;i++){
      var t=.2+.68*(i-1)/Math.max(1,n-2), u=1-t, x=u*u*a[0]+2*u*t*mx+t*t*z[0], y=u*u*a[1]+2*u*t*my+t*t*z[1], tx=2*u*(mx-a[0])+2*t*(z[0]-mx), ty=2*u*(my-a[1])+2*t*(z[1]-my), h=Math.hypot(tx,ty), s=i%2?6:-6;
      var p=document.createElementNS(NS,'use'); p.setAttribute('href','#patte'); p.style.setProperty('--i',i);
      p.setAttribute('transform','translate('+(x-ty/h*s)+' '+(y+tx/h*s)+') rotate('+(Math.atan2(ty,tx)*180/Math.PI+90)+') scale(.085) translate(-128 -128)'); piste.appendChild(p);
    }
  }
  function montre(e){
    if(cours===e) return; if(cours) cours.classList.remove('vue'); cours=e; e.classList.add('vue'); c.querySelector('.cerne').setAttribute('d',e.querySelector('path').getAttribute('d'));
    b.innerHTML=''; var t=document.createElement('strong'); t.textContent=e.dataset.nom; b.appendChild(t); b.appendChild(document.createTextNode(e.dataset.texte)); b.hidden=false;
    var r=svg.getBoundingClientRect(), k=r.width/W, x=xy(e)[0]*k, y=xy(e)[1]*k, w=b.offsetWidth/2, m=Math.min(Math.max(x,w),r.width-w);
    b.style.left=m+'px'; b.style.top=y+'px'; b.style.setProperty('--p',(x-m+w)+'px'); b.classList.toggle('dessous',y<b.offsetHeight+30); traces(e);
  }
  function cache(){ if(cours) cours.classList.remove('vue'); cours=null; b.hidden=true; c.querySelector('.cerne').setAttribute('d',''); piste.textContent=''; }
  function arrete(){ if(!minuterie) return; clearTimeout(minuterie); minuterie=null; v.querySelector('span').textContent=v.dataset.aller; v.setAttribute('aria-pressed','false'); }
  g.forEach(function(e){
    e.addEventListener('pointerenter',function(x){ if(x.pointerType==='mouse'){ arrete(); montre(e); } });
    e.addEventListener('click',function(){ arrete(); montre(e); });
    e.addEventListener('focus',function(){ if(e.matches(':focus-visible')){ arrete(); montre(e); } });
  });
  svg.addEventListener('pointerleave',function(x){ if(x.pointerType==='mouse'&&!minuterie) cache(); });
  document.addEventListener('click',function(e){ if(!c.contains(e.target)&&!(v&&v.contains(e.target))&&!minuterie) cache(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'){ arrete(); cache(); } });
  c.addEventListener('focusout',function(e){ if(!minuterie&&!(e.relatedTarget&&c.contains(e.relatedTarget))) cache(); });
  if(v) v.addEventListener('click',function(){
    if(minuterie){ arrete(); cache(); return; }
    var i=0; v.querySelector('span').textContent=v.dataset.stop; v.setAttribute('aria-pressed','true');
    if(innerWidth<=760) c.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    (function pas(){ if(i>=g.length){ arrete(); cache(); return; } montre(g[i++]); minuterie=setTimeout(pas,2600); })();
  });
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    c.classList.add('attend');
    new IntersectionObserver(function(x,o){ if(x[0].isIntersecting){ o.disconnect(); c.classList.remove('attend'); c.classList.add('part'); } },{threshold:.25}).observe(c);
  }
})();
