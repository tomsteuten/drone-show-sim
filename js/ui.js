import {togglePause,reset} from './scene.js';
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
