(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// estrellas que titilan + satélite ocasional
const c=document.getElementById('tw'),x=c.getContext('2d');let W,H,st=[],sat=null,dpr=Math.min(devicePixelRatio||1,2);
function init(){W=c.width=innerWidth*dpr;H=c.height=innerHeight*dpr;st=[];const n=Math.round(innerWidth*innerHeight/9000);
 for(let j=0;j<n;j++)st.push([Math.random()*W,Math.random()*H,(Math.random()*.9+.3)*dpr,Math.random()*6.28,.6+Math.random()*1.6,Math.random()<.12?'255,214,170':(Math.random()<.3?'190,215,255':'255,255,255')]);}
init();addEventListener('resize',init);
const fl=[],shoot=[];let nextShoot=900;
function spawnFly(){const ang=Math.random()*6.283,r=Math.random()*40*dpr;fl.push({x:W/2+Math.cos(ang)*r,y:H*.45+Math.sin(ang)*r,a:ang,v:(.15+Math.random()*.35)*dpr,z:Math.random()*.5});}
let last=0;
function frame(t){requestAnimationFrame(frame);if(document.hidden||t-last<33)return;last=t;
 x.clearRect(0,0,W,H);
 for(const a of st){const al=.25+.75*Math.pow(.5+.5*Math.sin(a[3]+t/1000*a[4]),2);x.fillStyle=`rgba(${a[5]},${al*.85})`;x.beginPath();x.arc(a[0],a[1],a[2],0,6.283);x.fill();}
 if(!sat&&Math.random()<.0015)sat={x:-20,y:Math.random()*H*.5,vx:(1.2+Math.random())*dpr,vy:(.25+Math.random()*.3)*dpr};
 if(sat){x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.arc(sat.x,sat.y,1.1*dpr,0,6.283);x.fill();sat.x+=sat.vx;sat.y+=sat.vy;if(sat.x>W+20||sat.y>H+20)sat=null;}
 // viaje: estrellas que salen del centro hacia el espectador
 while(fl.length<Math.round(innerWidth*innerHeight/7000))spawnFly();
 for(let j=fl.length-1;j>=0;j--){const f=fl[j];f.z+=.012;const sp=f.v*(1+f.z*f.z*6);f.x+=Math.cos(f.a)*sp;f.y+=Math.sin(f.a)*sp;
  const sz=(.4+f.z*2.2)*dpr,al=Math.min(1,f.z*1.6)*.9;
  if(f.z>.55){x.strokeStyle=`rgba(220,235,255,${al*.5})`;x.lineWidth=sz*.7;x.beginPath();x.moveTo(f.x,f.y);x.lineTo(f.x-Math.cos(f.a)*sp*4,f.y-Math.sin(f.a)*sp*4);x.stroke();}
  x.fillStyle=`rgba(235,242,255,${al})`;x.beginPath();x.arc(f.x,f.y,sz,0,6.283);x.fill();
  if(f.x<-30||f.x>W+30||f.y<-30||f.y>H+30||f.z>1.6)fl.splice(j,1);}
 // estrellas fugaces
 if(t>nextShoot){nextShoot=t+1400+Math.random()*1600;const fromLeft=Math.random()<.5;
  shoot.push({x:fromLeft?Math.random()*W*.6:W*.4+Math.random()*W*.6,y:Math.random()*H*.45,vx:(fromLeft?1:-1)*(9+Math.random()*7)*dpr,vy:(4+Math.random()*4)*dpr,life:0,max:38+Math.random()*25});}
 for(let j=shoot.length-1;j>=0;j--){const m=shoot[j];m.life++;m.x+=m.vx;m.y+=m.vy;const fade=Math.sin(Math.PI*m.life/m.max);
  const g=x.createLinearGradient(m.x,m.y,m.x-m.vx*9,m.y-m.vy*9);g.addColorStop(0,`rgba(255,255,255,${.95*fade})`);g.addColorStop(.3,`rgba(190,220,255,${.45*fade})`);g.addColorStop(1,'rgba(190,220,255,0)');
  x.strokeStyle=g;x.lineWidth=1.8*dpr;x.lineCap='round';x.beginPath();x.moveTo(m.x,m.y);x.lineTo(m.x-m.vx*9,m.y-m.vy*9);x.stroke();
  x.fillStyle=`rgba(255,255,255,${fade})`;x.beginPath();x.arc(m.x,m.y,1.6*dpr,0,6.283);x.fill();
  if(m.life>=m.max)shoot.splice(j,1);}
}
if(!reduce)requestAnimationFrame(frame);else{frame(0);}
})();
