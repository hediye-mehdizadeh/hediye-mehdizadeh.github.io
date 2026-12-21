const $ = s => document.querySelector(s);
document.title = profile.name + ' — ' + profile.role;
$('h1').textContent=profile.name;
$('#role').textContent=profile.role;
$('#about p').textContent=profile.about;
$('#mail').textContent=profile.email+' ↗';
$('#mail').href='mailto:'+profile.email;
function fit(){
 const h=$("h1"), narrow=innerWidth<=760;
 h.textContent=narrow?profile.name.replace(" ","\n"):profile.name;
 h.style.fontSize="100px";
 const range=document.createRange();range.selectNodeContents(h);
 const width=Math.max(...Array.from(range.getClientRects(),rect=>rect.width),1);
 h.style.fontSize=Math.min(innerWidth*.30,98*h.clientWidth/width)+"px";
}
fit(); addEventListener('resize',fit);
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(profile.email);$('#copy').textContent='[ Copied ✓ ]'}
 catch{window.prompt('Copy email',profile.email)}
 setTimeout(()=>$('#copy').textContent='[ Copy email ]',2000);
};
const dialog=$('dialog'), drawings=new Map();
function artwork(project,index){
 const art=document.createElement(project.image?'img':'canvas');
 if(project.image){art.src=project.image;art.alt=project.title}
 else{
  art.width=1080;art.height=810;
  drawings.set(art,index);paint(art,index,0);
 }
 return art;
}
function paint(canvas,index,t){
 const c=canvas.getContext('2d'),flower=index%2;
 c.fillStyle=flower?'#ef9fba':'#19191c';c.fillRect(0,0,1080,810);
 c.strokeStyle=flower?'#251b25':'#a4dfdc';c.lineWidth=1.7;
 if(flower){
  for(let i=0;i<112;i++){
   const a=i*Math.PI/56;
   c.beginPath();c.ellipse(540+130*Math.cos(a),405+130*Math.sin(a),240,86+35*Math.sin(t+a*5),a+t*.24,0,Math.PI*2);c.stroke();
  }
 }else{
  for(let i=0;i<92;i++){
   c.beginPath();
   for(let x=0;x<=1080;x+=5){
    const y=135+i*6+88*Math.sin(x*.007+i*.039+t)+47*Math.cos(x*.013-i*.055-t*.65);
    c.lineTo(x,y)
   }c.stroke();
  }
 }
}
profile.projects.forEach((project,i)=>{
 const card=document.createElement('button');
 card.className='card';
 card.innerHTML='<span class="art"></span><span class="caption">0'+(i+1)+'<b></b><small></small>↗</span>';
 card.querySelector('b').textContent=project.title;
 card.querySelector('small').textContent=project.type;
 card.querySelector('.art').append(artwork(project,i));
 card.onclick=()=>{
  $('#viewer').replaceChildren(artwork(project,i));
  $('#title').textContent=project.title;
  $('article p').textContent=project.description;
  $('article a').hidden=!project.url;
  $('article a').href=project.url;
  dialog.showModal();dialog.scrollTop=0;
 };
 $('#gallery').append(card)
});
dialog.onclose=()=>{drawings.delete($('#viewer canvas'));$('#viewer').replaceChildren()};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
let running=false,frame,last=0,t=0;
const sky=$(".sky"), layer=$(".sky canvas"), ctx=layer.getContext("2d");
let target=null, halo=null;
function followPointer(event){
 const box=sky.getBoundingClientRect();
 target={x:event.clientX-box.left,y:event.clientY-box.top};
}
for(const type of ['pointerenter','pointermove','pointerdown'])sky.addEventListener(type,followPointer);
for(const type of ['pointerleave','pointercancel'])sky.addEventListener(type,()=>target=null);
sky.addEventListener('pointerup',event=>{if(event.pointerType!=='mouse')target=null});
addEventListener('blur',()=>target=null);
function animate(now){
 if(now-last>40){
  t+=Math.min(70,now-last)*.00065;last=now;
  if(sky.getBoundingClientRect().bottom>0)paintSky(t);
  drawings.forEach((i,canvas)=>{
   const rect=canvas.getBoundingClientRect();
   if(dialog.open===dialog.contains(canvas)&&rect.bottom>0&&rect.top<innerHeight)paint(canvas,i,t)
  })
 }
 frame=requestAnimationFrame(animate)
}
function motion(on){
 running=on;
 document.body.classList.toggle('still',!on);
 $('#motion').setAttribute('aria-pressed',String(on));
 $('#motion').textContent=on?'Motion on':'Motion off';
 $('#motion').ariaLabel=on?'Pause motion':'Play motion';
 cancelAnimationFrame(frame);
 if(on)frame=requestAnimationFrame(animate);
}
motion(!matchMedia('(prefers-reduced-motion: reduce)').matches);
$('#motion').onclick=()=>motion(!running);

function resizeSky(){
 halo=target=null;
 const scale=Math.min(devicePixelRatio,1.5);
 layer.width=Math.round(sky.clientWidth*scale);
 layer.height=Math.round(sky.clientHeight*scale);
 ctx.setTransform(scale,0,0,scale,0,0);
 paintSky(t);
}
addEventListener('resize',resizeSky);
function paintSky(time){
 const w=sky.clientWidth,h=sky.clientHeight, tau=Math.PI*2;
 ctx.clearRect(0,0,w,h);
 function aura(x,y,r){
  ctx.save();ctx.translate(x,y);
  const glow=ctx.createRadialGradient(0,0,0,0,0,r*1.7);
  glow.addColorStop(0,'#fffac4');
  glow.addColorStop(.48,'#ffbb475c');
  glow.addColorStop(1,'#ff932000');
  ctx.fillStyle=glow;
  ctx.fillRect(-1.7*r,-1.7*r,3.4*r,3.4*r);
  const g=ctx.createRadialGradient(0,0,0,0,0,r*1.16);
  [[0,'#ffffff'],[.16,'#fffffa'],[.28,'#fffbb2'],[.4,'#ffda52'],
   [.53,'#ff914b'],[.62,'#ff4392d4'],[.67,'#ff3998cf'],
   [.79,'#589fffc2'],[.84,'#55c9ffb4'],[1,'#52d6f400']]
   .forEach(([stop,color])=>g.addColorStop(stop,color));
  ctx.fillStyle=g;ctx.beginPath();
  for(let j=0;j<=320;j++){
   const a=tau*j/320;
   const d=r*(.91+.08*Math.sin(5*a+time*2)+.06*Math.cos(9*a-time*3)+.035*Math.sin(23*a+time*5)+.026*Math.sin(61*a-time*4));
   ctx.lineTo(d*Math.cos(a),d*Math.sin(a)*1.16)
  }
  ctx.closePath();ctx.fill();ctx.restore();
 }
 const wide=w>760,scale=Math.max(w/1881,h/836);
 const planet=w*.60+scale*(198-1881*.60);
 const x=wide&&planet>0?planet:w*.15,y=wide?h*.55:h*.74;
 const goal=target || {x:x+Math.sin(time*1.6)*h*.045,y:y+Math.cos(time*2)*h*.055};
 if(!halo)halo={...goal};
 const ease=target ? .34 : .15;
 halo.x+=(goal.x-halo.x)*ease;
 halo.y+=(goal.y-halo.y)*ease;
 aura(halo.x,halo.y,Math.min(w*.122,h*.195)*(1+.08*Math.sin(2*time)));
 for(let i=0;i<23;i++){
  const sx=i?w*((i*.618)%1):w*.905,sy=i?h*((i*.389)%1):h*.275;
  const glow=(1+Math.sin(time*3+i*43))*.5;
  const size=(i?2+5*glow:12+36*glow);
  ctx.save();ctx.translate(sx,sy);ctx.globalAlpha=.18+.8*glow;ctx.fillStyle='#fff5da';
  ctx.beginPath();ctx.moveTo(0,-size);
  for(let k=0;k<4;k++){ctx.quadraticCurveTo(0,0,size,0);ctx.rotate(tau/4)}
  ctx.fill();ctx.restore();
 }
}
resizeSky();
