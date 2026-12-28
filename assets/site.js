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
