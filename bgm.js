/* PROMPTU AI STUDIOS — música de fondo (Eriluz, muestra de 45 s en bucle) */
(function(){
  var SRC = 'listen/audio/w16-eriluz.mp3', VOL = 0.22, XF = 2.5, KEY = 'promptu_bgm';
  var off = false; try { off = localStorage.getItem(KEY) === 'off'; } catch(e){}
  var ctx = null, master = null, buf = null, raw = null, playing = false, timer = null, nextAt = 0;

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
  var btn = document.createElement('button');
  btn.id = 'bgm'; btn.type = 'button';
  function paint(){
    var live = playing && ctx && (ctx.state === 'running' || document.hidden);
    btn.innerHTML = live ? ON : MUTE;
    btn.className = (!live && !off) ? 'wait' : '';
    btn.setAttribute('aria-label', playing ? 'Mute music / Silenciar música' : 'Play music / Activar música');
  }
  document.body.appendChild(btn); paint();

  // Precarga ligera, después de que la página terminó de cargar
  function prefetch(){ if (raw) return raw;
    raw = fetch(SRC).then(function(r){ return r.arrayBuffer(); }); return raw; }
  if (document.readyState === 'complete') setTimeout(prefetch, 1500);
  else addEventListener('load', function(){ setTimeout(prefetch, 1500); });

  function schedule(){
    if (!playing || !buf) return;
    var now = ctx.currentTime, d = buf.duration;
    while (nextAt < now + 4) {
      var s = ctx.createBufferSource(), g = ctx.createGain(), t = Math.max(nextAt, now + 0.05);
      s.buffer = buf; s.connect(g); g.connect(master);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(1, t + XF);
      g.gain.setValueAtTime(1, t + d - XF);
      g.gain.linearRampToValueAtTime(0, t + d);
      s.start(t); s.stop(t + d + 0.05);
      nextAt = t + d - XF;
    }
  }

  function start(){
    if (playing) return;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination); ctx.onstatechange = paint; }
    ctx.resume();
    playing = true; paint();
    var go = function(){
      if (!playing) return;
      var t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(VOL, t + 3);
      if (nextAt < t) nextAt = t + 0.05;
      schedule(); clearInterval(timer); timer = setInterval(schedule, 1000);
    };
    if (buf) go();
    else prefetch().then(function(a){ return new Promise(function(ok, ko){ ctx.decodeAudioData(a, ok, ko); }); })
      .then(function(b){ buf = b; go(); }).catch(function(){ playing = false; paint(); });
  }

  function stop(){
    if (!playing) return; playing = false; paint();
    if (ctx) { var t = ctx.currentTime;
      master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(0, t + 0.6);
      setTimeout(function(){ if (!playing) { ctx.suspend(); clearInterval(timer); nextAt = 0; } }, 700); }
  }

  btn.addEventListener('click', function(e){
    e.stopPropagation();
    if (playing && ctx && ctx.state === 'running') { off = true; stop(); }
    else { off = false; if (playing) ctx.resume().then(paint); else start(); }
    try { localStorage.setItem(KEY, off ? 'off' : 'on'); } catch(e){}
    paint();
  });

  // Primer gesto válido de la persona (toque, clic, tecla; el scroll se intenta donde el navegador lo permita)
  function first(e){
    if (e.target === btn || btn.contains(e.target)) return;
    if (!off) { if (!playing) start(); else if (ctx && ctx.state !== 'running') ctx.resume().then(paint); }
    if (ctx && ctx.state === 'running') ['pointerdown','touchend','click','keydown','scroll','wheel'].forEach(function(n){ removeEventListener(n, first, true); });
  }
  ['pointerdown','touchend','click','keydown','scroll','wheel'].forEach(function(n){ addEventListener(n, first, {capture:true, passive:true}); });

  // Pausa al cambiar de pestaña o bloquear el celular
  document.addEventListener('visibilitychange', function(){
    if (!ctx || !playing) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });
})();
