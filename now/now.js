/* PROMPTU · Now Showing: lee /now/now.json (Now Showing, página principal) o el archivo de data-src (Current Shows en Films: /now/current.json), lo más nuevo primero, y reproduce los videos aquí mismo. */
(()=>{const box=document.getElementById('now');if(!box)return;const SRC=box.dataset.src||'/now/now.json';
fetch(SRC,{cache:'no-cache'}).then(r=>r.json()).then(d=>{
 box.textContent='';
 (d.videos||[]).forEach(v=>{const a=document.createElement('figure');
  const vid=document.createElement('video');vid.src=v.src;vid.poster=v.poster;vid.preload='none';vid.controls=true;vid.playsInline=true;vid.setAttribute('playsinline','');
  vid.addEventListener('play',()=>box.querySelectorAll('video').forEach(o=>{if(o!==vid)o.pause()}));
  const c=document.createElement('figcaption');
  const s=document.createElement('small');s.textContent=v.series||'';
  const b=document.createElement('b');b.textContent=v.title||'';
  const e=document.createElement('em');e.textContent=v.time?('▶ '+v.time):'';
  c.append(s,b,e);a.append(vid,c);box.append(a);});
}).catch(()=>{box.closest('section')&&(box.closest('section').hidden=true)});})();
