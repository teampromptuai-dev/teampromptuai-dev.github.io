(function(){
  if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js').catch(function(){});}
  var deferred=null, waiting=null;
  // Catch the browser's install offer as early as possible, on every page.
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();deferred=e;
    if(waiting){var w=waiting;waiting=null;w();}
  });
  var btn=document.getElementById('installapp'), help=document.getElementById('insthelp');
  if(!btn) return;
  var label=btn.innerHTML;
  function done(){btn.hidden=true;if(help)help.hidden=true;}
  var standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  if(standalone){done();return;}
  window.addEventListener('appinstalled',done);
  // If the app is already installed on this device, say so instead of offering it again.
  if(navigator.getInstalledRelatedApps){
    navigator.getInstalledRelatedApps().then(function(a){
      if(a&&a.length){btn.innerHTML='✓ App installed<small>App instalada · Ábrela desde tu pantalla de inicio</small>';btn.disabled=true;if(help)help.hidden=true;}
    }).catch(function(){});
  }
  var ua=navigator.userAgent||'';
  var ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var mac=/Macintosh/.test(ua)&&!ios&&/Safari/.test(ua)&&!/Chrome|Edg/.test(ua);
  function prompt(){
    btn.innerHTML=label;
    deferred.prompt();
    deferred.userChoice.then(function(c){if(c&&c.outcome==='accepted')done();}).finally(function(){deferred=null;});
  }
  function manual(){
    btn.innerHTML=label;
    if(!help) return;
    var t;
    if(ios) t='<b>iPhone / iPad:</b> tap Share <span aria-hidden="true">⬆︎</span> then “Add to Home Screen”.<br><span class="es">Toca Compartir y luego “Agregar a inicio”.</span>';
    else if(mac) t='<b>Mac (Safari):</b> File → “Add to Dock”.<br><span class="es">Archivo → “Agregar al Dock”.</span>';
    else t='<b>Browser menu ⋮</b> → “Install app”.<br><span class="es">Menú ⋮ del navegador → “Instalar app”.</span>';
    help.innerHTML=t; help.hidden=false;
  }
  btn.addEventListener('click',function(){
    if(deferred){prompt();return;}
    if(ios||mac){manual();return;}
    // The browser's offer can arrive a few seconds after the page opens: wait for it, then show it.
    btn.innerHTML='⏳ One moment…<small>Un momento…</small>';
    var timer=setTimeout(function(){waiting=null;manual();},5000);
    waiting=function(){clearTimeout(timer);prompt();};
  });
})();
