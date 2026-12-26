(function(){
  var html=document.documentElement, btns=document.querySelectorAll('.langue button');
  function set(l){
    html.lang=l;
    btns.forEach(function(b){b.setAttribute('aria-pressed', b.dataset.lang===l ? 'true':'false');});
    document.title = document.body.dataset[l==='en'?'titleEn':'titleFr'] || document.title;
    try{localStorage.setItem('lc-lang',l);}catch(e){}
  }
  var p=new URLSearchParams(location.search).get('lang'), s=null;
  try{s=localStorage.getItem('lc-lang');}catch(e){}
  var nav=(navigator.language||'fr').slice(0,2);
  set(p==='en'||p==='fr' ? p : (s || (nav==='fr' ? 'fr' : 'en')));
  btns.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.lang);});});
})();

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
