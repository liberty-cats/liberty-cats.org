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

/* page contact : le sujet et la commune sont déjà choisis si on vient d'un bouton ou de la carte ; envoi sans quitter la page */
(function(){
  var f=document.querySelector('.formulaire'); if(!f) return;
  var T=JSON.parse(f.dataset.t), q=new URLSearchParams(location.search), e=f.elements, com=q.get('commune'), pour=q.get('pour'), r=f.querySelector('.retour'), b=f.querySelector('button[type=submit]'), mot=b.querySelector('span'), envoyer=mot.textContent, jeton=null;
  if(T.communes.indexOf(com)>=0){ e.commune.value=com; if(!pour) pour='aide'; }
  if(pour&&pour in T.conseils) e.sujet.value=pour;
  function conseil(){ f.querySelector('.conseil').textContent=T.conseils[e.sujet.value]||''; }
  e.sujet.addEventListener('change',conseil); conseil(); window.addEventListener('pageshow',conseil);
  /* l'anti-robot n'est chargé que si l'on commence à écrire */
  f.addEventListener('focusin',function(){
    if(!f.dataset.cle||document.getElementById('anti-robot')) return;
    window.robotPret=function(){ jeton=turnstile.render(f.querySelector('.robot'),{sitekey:f.dataset.cle,appearance:'interaction-only',size:'flexible',language:document.documentElement.lang==='eo'?'auto':document.documentElement.lang}); };
    var s=document.createElement('script'); s.id='anti-robot'; s.async=true; s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=robotPret'; document.head.appendChild(s);
  });
  /* photos : réduites sur l'appareil du visiteur (1600 px, JPEG), ce qui retire aussi le lieu caché dans le fichier */
  var photos=[], suite=Promise.resolve(), choix=document.getElementById('f-photos'), avis=f.querySelector('.avis'), vues=f.querySelector('.vignettes');
  function allege(o){ return new Promise(function(oui,non){
    var u=URL.createObjectURL(o), i=new Image(); i.onerror=function(){ URL.revokeObjectURL(u); non(); };
    i.onload=function(){ var cote=1600, qualite=.8, x;
      do{ var k=Math.min(1,cote/Math.max(i.naturalWidth,i.naturalHeight)), z=document.createElement('canvas'), g; z.width=Math.max(1,Math.round(i.naturalWidth*k)); z.height=Math.max(1,Math.round(i.naturalHeight*k));
        g=z.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,z.width,z.height); g.drawImage(i,0,0,z.width,z.height); x=z.toDataURL('image/jpeg',qualite); cote*=.8; qualite=Math.max(.6,qualite-.1);
      } while(x.length>5.5e5&&cote>400);
      URL.revokeObjectURL(u); x.indexOf('data:image/jpeg;base64,/9j/')===0?oui(x):non(); }; i.src=u; }); }
  function montre(){ vues.textContent=''; photos.forEach(function(p,n){ var l=document.createElement('li'), i=new Image(), s=document.createElement('button'); i.src=p; i.alt=''; s.type='button'; s.setAttribute('aria-label',T.retirer+' '+(n+1)); s.addEventListener('click',function(){ photos.splice(photos.indexOf(p),1); avis.textContent=''; montre(); choix.focus(); }); l.appendChild(i); l.appendChild(s); vues.appendChild(l); }); }
  choix.addEventListener('change',function(){
    var l=[].slice.call(choix.files), dits=[]; choix.value=''; if(!l.length) return;
    suite=suite.then(function(){ avis.textContent=T.prepare; });
    l.forEach(function(o){ suite=suite.then(function(){
      if(photos.length>=5){ if(dits.indexOf(T.trop)<0) dits.push(T.trop); return; }
      if(o.size>20*1024*1024){ dits.push(T.lourd+' '+o.name); return; }
      return allege(o).then(function(x){ photos.push(x); montre(); },function(){ dits.push(T.illisible+' '+o.name); }); }); });
    suite=suite.then(function(){ avis.textContent=dits.join(' '); });
  });
  function dit(x,rate){ r.classList.toggle('rate',!!rate); r.textContent=x+(rate&&photos.length?' '+T.joindre:''); if(rate){
      var m=document.querySelector('.contacts a[href^="mailto:"]'), a=document.createElement('a'), nl=String.fromCharCode(13,10); a.className='bouton'; a.textContent=T.mail;
      a.href=(m?m.getAttribute('href').split('?')[0]:'mailto:')+'?subject='+encodeURIComponent(e.sujet.options[e.sujet.selectedIndex].text+(e.commune.value?' – '+e.commune.value:''))+'&body='+encodeURIComponent(e.message.value+nl+nl+e.nom.value+(e.telephone.value?nl+e.telephone.value:'')); r.appendChild(a); }
    r.focus({preventScroll:true}); r.scrollIntoView({block:'nearest'}); }
  f.addEventListener('submit',function(x){
    x.preventDefault(); if(b.disabled) return; r.textContent='';
    var d={langue:document.documentElement.lang}; ['sujet','nom','commune','courriel','telephone','message','site'].forEach(function(n){ d[n]=e[n].value.trim(); });
    if(jeton!==null&&window.turnstile) d.jeton=turnstile.getResponse(jeton)||'';
    b.disabled=true; mot.textContent=T.envoi; var stop=new AbortController(), t;
    suite.then(function(){ d.photos=photos.map(function(p){ return p.slice(23); }); t=setTimeout(function(){ stop.abort(); },photos.length?90000:20000); return fetch(f.getAttribute('action'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d),signal:stop.signal}); })
      .then(function(a){ return a.json(); }).then(function(a){ if(!a.ok) throw 0; f.reset(); photos=[]; montre(); avis.textContent=''; conseil(); dit(T.ok); })
      .catch(function(){ dit(T.non,true); })
      .then(function(){ clearTimeout(t); b.disabled=false; mot.textContent=envoyer; if(jeton!==null&&window.turnstile) turnstile.reset(jeton); });
  });
})();
/* carte du réseau : infobulles, traces de pattes, visite des 19 communes */
(function(){
  var c=document.querySelector('.carte'); if(!c) return;
  var svg=c.querySelector('.plan'), b=c.querySelector('.bulle'), piste=c.querySelector('.piste'), g=[].slice.call(c.querySelectorAll('.commune')), v=document.querySelector('.visite');
  var W=svg.viewBox.baseVal.width, H=svg.viewBox.baseVal.height, d=g[0], cours=null, minuterie=null, doigt=false, attente=null, NS='http://www.w3.org/2000/svg';
  c.addEventListener('pointerdown',function(x){ doigt=x.pointerType!=='mouse'; b.classList.toggle('tactile',doigt); },true);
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
    b.innerHTML=''; var t=document.createElement('strong'); t.textContent=e.dataset.nom; b.appendChild(t); b.appendChild(document.createTextNode(e.dataset.texte)); var o=document.createElement('a'); o.href=e.getAttribute('href'); o.textContent=c.dataset.ecrire+' →'; o.tabIndex=-1; b.appendChild(o); b.hidden=false;
    var r=svg.getBoundingClientRect(), k=r.width/W, x=xy(e)[0]*k, y=xy(e)[1]*k, q=e.querySelector('path').getBBox(), haut=q.y*k, bas=(q.y+q.height)*k, h=b.offsetHeight+15, tete=document.querySelector('.tete'), libre=r.top+haut-(tete?Math.max(0,tete.getBoundingClientRect().bottom):0), sous=innerHeight-r.top-bas, dessous=libre<h&&sous>libre, w=b.offsetWidth/2, m=Math.min(Math.max(x,w),r.width-w);
    b.style.left=m+'px'; b.style.top=(dessous?bas:haut)+'px'; b.style.setProperty('--p',(x-m+w)+'px'); b.classList.toggle('dessous',dessous); b.classList.remove('gauche','droite');
    if(Math.max(libre,sous)<h){   /* ni au-dessus ni au-dessous : on se met à côté */
      var g0=q.x*k, d0=(q.x+q.width)*k, l=2*w+15, cote=r.left+g0>=l?'gauche':(innerWidth-r.left-d0>=l?'droite':'');
      if(cote){ var hy=b.offsetHeight/2, mi=Math.min(Math.max(y,-r.top+(tete?Math.max(0,tete.getBoundingClientRect().bottom):0)+hy+8),innerHeight-r.top-hy-8); b.classList.remove('dessous'); b.classList.add(cote); b.style.top=mi+'px'; b.style.left=(cote==='gauche'?g0:d0)+'px'; }
    } traces(e);
  }
  function cache(){ if(cours) cours.classList.remove('vue'); cours=null; b.hidden=true; c.querySelector('.cerne').setAttribute('d',''); piste.textContent=''; }
  function arrete(){ if(!minuterie) return; clearTimeout(minuterie); minuterie=null; v.querySelector('span').textContent=v.dataset.aller; v.setAttribute('aria-pressed','false'); }
  g.forEach(function(e){
    e.addEventListener('pointerenter',function(x){ if(x.pointerType!=='mouse') return; clearTimeout(attente); if(cours===e) return; if(!cours||minuterie){ arrete(); montre(e); } else attente=setTimeout(function(){ montre(e); },260); });
    e.addEventListener('click',function(x){ arrete(); if(x.detail&&doigt&&cours!==e){ x.preventDefault(); montre(e); } });
    e.addEventListener('focus',function(){ if(e.matches(':focus-visible')){ arrete(); montre(e); } });
  });
  /* la souris a le temps d'aller jusqu'à l'infobulle, même en passant sur une commune voisine */
  b.addEventListener('pointerenter',function(){ clearTimeout(attente); });
  c.addEventListener('pointerleave',function(x){ if(x.pointerType==='mouse'&&!minuterie){ clearTimeout(attente); attente=setTimeout(cache,350); } });
  svg.addEventListener('pointerout',function(x){ if(x.pointerType==='mouse'&&!minuterie&&!(x.relatedTarget&&x.relatedTarget.closest&&x.relatedTarget.closest('.commune,.bulle'))){ clearTimeout(attente); attente=setTimeout(cache,500); } });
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
