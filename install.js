(function(){
  if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js').catch(function(){});}
  var btn=document.getElementById('installapp'), help=document.getElementById('insthelp');
  if(!btn) return;
  var standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  if(standalone){btn.hidden=true;return;}
  var deferred=null;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;});
  window.addEventListener('appinstalled',function(){btn.hidden=true;if(help)help.hidden=true;});
  var ua=navigator.userAgent||'';
  var ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var mac=/Macintosh/.test(ua)&&!ios&&/Safari/.test(ua)&&!/Chrome|Edg/.test(ua);
  btn.addEventListener('click',function(){
    if(deferred){deferred.prompt();deferred.userChoice.finally(function(){deferred=null;});return;}
    if(!help) return;
    var t;
    if(ios) t='<b>iPhone / iPad:</b> tap Share <span aria-hidden="true">⬆︎</span> then “Add to Home Screen”.<br><span class="es">Toca Compartir y luego “Agregar a inicio”.</span>';
    else if(mac) t='<b>Mac (Safari):</b> File → “Add to Dock”.<br><span class="es">Archivo → “Agregar al Dock”.</span>';
    else t='<b>Browser menu ⋮</b> → “Install app” or “Add to Home screen”.<br><span class="es">Menú ⋮ del navegador → “Instalar app” o “Agregar a la pantalla principal”.</span>';
    help.innerHTML=t; help.hidden=!help.hidden;
  });
})();
