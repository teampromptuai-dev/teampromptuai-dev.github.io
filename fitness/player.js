/* AUREN FITNESS: reproductor propio de muestras de 45 s (sin descargar, transmitir ni velocidad; una canción a la vez). */
(function(){
  var au=new Audio(); au.preload='none'; var cur=null;
  function fmt(t){t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+('0'+t%60).slice(-2)}
  function paint(){document.querySelectorAll('.trk').forEach(function(c){
    var on=c===cur&&!au.paused; c.classList.toggle('on',on);
    c.querySelector('.pp').textContent=on?'❚❚':'▶\uFE0E';
    c.querySelector('.pp').setAttribute('aria-label',on?'Pause':'Play');
    if(c!==cur){c.querySelector('.bar i').style.width='0';c.querySelector('.tm').textContent='0:00 / 0:45'}
  })}
  au.addEventListener('timeupdate',function(){if(!cur)return;var d=au.duration||45;
    cur.querySelector('.bar i').style.width=(au.currentTime/d*100)+'%';
    cur.querySelector('.tm').textContent=fmt(au.currentTime)+' / '+fmt(d)});
  au.addEventListener('play',paint);au.addEventListener('pause',paint);
  au.addEventListener('ended',function(){au.currentTime=0;paint()});
  document.querySelectorAll('.trk').forEach(function(c){
    c.querySelector('.pp').addEventListener('click',function(){
      if(cur===c){au.paused?au.play():au.pause();return}
      cur=c;au.src=c.getAttribute('data-src');au.play().catch(function(){});paint()});
    c.querySelector('.bar').addEventListener('click',function(e){
      if(cur!==c||!au.duration)return;var r=this.getBoundingClientRect();
      au.currentTime=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*au.duration});
  });
  document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('.trk'))e.preventDefault()});
})();
