import {togglePause,reset,selectFormation} from './scene.js?v=2';
import {formations,generate} from './formations.js';
const byId=id=>document.getElementById(id);
for(const radius of [0,8,15]){
  const n=radius===15?12:radius?6:1;
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n;
    byId('mark').innerHTML+=`<circle cx="${radius*Math.sin(a)}" cy="${radius*Math.cos(a)}" r="${2.8-radius*.06}"/>`;
  }
}
const play=byId('play');
play.onclick=()=>{
  const paused=togglePause();
  const label=paused?'Play':'Pause';
  play.setAttribute('aria-label',label);
  play.title=label+' (Space)';
  play.querySelector('path').setAttribute('d',paused?'M6 4L20 12L6 20Z':'M6 5h4v14H6zM14 5h4v14h-4z');
};
byId('reset').onclick=reset;
byId('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
byId('full').hidden=!document.fullscreenEnabled;
byId('hide').onclick=()=>document.body.classList.toggle('hidden');
document.querySelector('canvas').onclick=()=>document.body.classList.remove('hidden');
window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code==='Space'&&e.target.tagName==='BUTTON')return;
  const id={Space:'play',KeyR:'reset',KeyH:'hide',KeyF:'full'}[e.code];
  if(id){ e.preventDefault(); byId(id).click(); }
});

const gallery=document.querySelector('nav');
const names=Object.keys(formations);
let current=0;
function choose(index){
  if(index===current)return;
  gallery.children[current].setAttribute('aria-pressed','false');
  current=index;
  const button=gallery.children[index];
  button.setAttribute('aria-pressed','true');
  button.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
  selectFormation(names[index]);
  if(play.getAttribute('aria-label')==='Play') play.click();
}

names.forEach((name,index)=>{
  const button=document.createElement('button');
  button.title=name+' ('+(index+1)+')';
  button.setAttribute('aria-pressed',String(index===0));
  const preview=document.createElement('canvas');
  preview.width=160;
  preview.height=110;
  const ctx=preview.getContext('2d');
  const points=generate(name,1000);
  for(let i=0;i<points.length;i+=3){
    const x=points[i], y=points[i+1], z=points[i+2];
    ctx.fillStyle=`hsla(${250+.99*(.38*x-.92*y)},100%,73%,${.62+z*.008})`;
    ctx.beginPath();
    ctx.arc(80+x*1.17,55-y*1.12-z*.19,1.32,0,Math.PI*2);
    ctx.fill();
  }
  button.append(preview,name);
  button.onclick=()=>choose(index);
  gallery.append(button);
});
window.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey)return;
  const step=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;
  if(step){
    event.preventDefault();
    choose((current+step+names.length)%names.length);
    if(gallery.contains(document.activeElement))gallery.children[current].focus();
  } else if(/^[1-9]$/.test(event.key))choose(Number(event.key)-1);
});
