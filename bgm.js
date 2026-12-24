/* PROMPTU AI STUDIOS — música de fondo de la página principal: Aurelia Lounge (desde 0:17, volumen bajo, fade al final, en bucle). Página principal y /cloud (sala de espera), nunca en /listen. */
(function(){
  var SRC = '/bgm/aurelia-lounge.mp3?v=1', VOL = 1, KEY = 'promptu_bgm';
  var off = false; try { off = localStorage.getItem(KEY) === 'off'; } catch(e){}

  var au = new Audio(); au.loop = true; au.preload = 'none'; au.src = SRC;
  var playing = false, fadeT = null;

  var css = document.createElement('style');
  css.textContent =
    '#bgm{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:50;' +
    'width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,215,140,.45);background:rgba(10,14,30,.55);' +
    'backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#f3d38a;display:flex;align-items:center;justify-content:center;' +
    'cursor:pointer;padding:0;box-shadow:0 4px 18px rgba(0,0,0,.45)}' +
    '#bgm svg{width:22px;height:22px}#bgm.wait{animation:bgmp 2.2s ease-in-out infinite}' +
    '@keyframes bgmp{0%,100%{box-shadow:0 0 0 0 rgba(243,211,138,.55)}50%{box-shadow:0 0 0 10px rgba(243,211,138,0)}}' +
    '@media (prefers-reduced-motion:reduce){#bgm.wait{animation:none}}';
  document.head.appendChild(css);

  var ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  var MUTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  var btn = document.createElement('button'); btn.id = 'bgm'; btn.type = 'button';
  function paint(){
    var live = playing && !au.paused;
    btn.innerHTML = live ? ON : MUTE;
    btn.className = (!live && !off) ? 'wait' : '';
    btn.setAttribute('aria-label', live ? 'Mute music / Silenciar música' : 'Play music / Activar música');
  }
  document.body.appendChild(btn); paint();
  au.addEventListener('playing', paint); au.addEventListener('pause', paint);

  // Empieza a bajar el audio en cuanto se ve la página (no espera a la imagen 4K)
  function warm(){ if (au.preload !== 'auto') { au.preload = 'auto'; au.load(); } }
  if (document.readyState !== 'loading') setTimeout(warm, 600);
  else document.addEventListener('DOMContentLoaded', function(){ setTimeout(warm, 600); });

  // Subida y bajada suave (en iPhone el volumen no cambia por código: el archivo ya viene bajo)
  function fade(to, ms, done){
    clearInterval(fadeT); var from = au.volume, t0 = Date.now();
    fadeT = setInterval(function(){
      var k = Math.min(1, (Date.now() - t0) / ms); au.volume = from + (to - from) * k;
      if (k >= 1) { clearInterval(fadeT); if (done) done(); }
    }, 50);
  }
  function start(){
    if (playing && !au.paused) return;
    playing = true; au.volume = 0;
    var p = au.play();
    if (p && p.then) p.then(function(){ fade(VOL, 2500); paint(); }).catch(function(){ playing = false; paint(); });
    else fade(VOL, 2500);
  }
  function stop(){ playing = false; fade(0, 500, function(){ au.pause(); paint(); }); paint(); }

  btn.addEventListener('click', function(e){
    e.stopPropagation();
    if (playing && !au.paused) { off = true; stop(); } else { off = false; start(); }
    try { localStorage.setItem(KEY, off ? 'off' : 'on'); } catch(e){}
    paint();
  });

  // Primer gesto de la persona: toque, clic o tecla (el scroll se intenta donde el navegador lo permita)
  var EV = ['pointerdown','touchstart','touchend','click','keydown','scroll','wheel'];
  function first(e){
    if (btn.contains(e.target)) return;
    if (e.target && e.target.closest && e.target.closest('video,#now')) return;
    if (!off && !(playing && !au.paused)) start();
    if (!au.paused) EV.forEach(function(n){ removeEventListener(n, first, true); });
  }
  EV.forEach(function(n){ addEventListener(n, first, {capture:true, passive:true}); });

  // Pausa al cambiar de pestaña o bloquear el celular; sigue al volver
  document.addEventListener('visibilitychange', function(){
    if (!playing) return;
    if (document.hidden) au.pause(); else au.play().catch(function(){});
  });
  // Si la persona reproduce un video de la página, la música de fondo se apaga
  document.addEventListener('play', function(e){
    if (e.target !== au && e.target.tagName === 'VIDEO' && playing) stop();
  }, true);
})();
