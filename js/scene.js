import {createFlight} from './choreography.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {harbor} from './harbor.js';
import {water} from './water.js';

const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),powerPreference:'high-performance'});
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(39,1,.1,3200);
camera.position.set(0,17,220);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.set(0,52,0);
controls.enablePan=false;
controls.enableDamping=true;
controls.minDistance=90;
controls.maxDistance=290;
controls.maxPolarAngle=Math.PI*.553;
controls.minPolarAngle=.45;
controls.update();
controls.saveState();
harbor(scene);

const flight=createFlight(1000);
export const selectFormation=flight.select;
const geometry=new T.BufferGeometry();
const position=new T.BufferAttribute(flight.positions,3).setUsage(T.DynamicDrawUsage);
geometry.setAttribute('position',position);
geometry.boundingSphere=new T.Sphere(new T.Vector3(),75);
const uniforms={time:{value:0},size:{value:1}};
const drones=new T.Points(geometry,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
    uniform float time,size;
    varying vec3 tint;
    void main(){
      vec3 p=position;
      p.y+=.35*sin(time*(1.1+.012*p.z)+float(gl_VertexID)*2.4);
      p.x+=.15*sin(time*.8+float(gl_VertexID)*1.7);
      vec4 view=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*view;
      gl_PointSize=size*clamp(220./-view.z,.65,2.);
      float t=clamp(.5+dot(position,vec3(.38,-.92,.08))/78.,0.,1.);
      tint=mix(vec3(.01,.71,1.),vec3(.075,.19,1.),smoothstep(.04,.51,t));
      tint=mix(tint,vec3(.53,.055,1.),smoothstep(.45,.73,t));
      tint=mix(tint,vec3(1.,.032,.46),smoothstep(.68,.98,t));
      tint*=.75+.38*p.z/39.;
    }`,
  fragmentShader:`
    varying vec3 tint;
    void main(){
      vec2 uv=gl_PointCoord-.5;
      float r=dot(uv,uv);
      gl_FragColor=vec4(tint*(4.4*exp(-125.*r)+.23*exp(-22.*r)),1.);
    }`
}));
drones.position.y=71;
scene.add(drones);
const composer=new EffectComposer(renderer);
const waves=new ShaderPass(water);
const bloom=new UnrealBloomPass(new T.Vector2(1,1),.64,.16,.42);
composer.addPass(new RenderPass(scene,camera));
composer.addPass(waves);
// From above, the formation can overlap the water in screen space.
// Composite it after the water pass when looking down over the harbor.
const foreground=new T.Scene();
const overlay=new RenderPass(foreground,camera);
overlay.clear=false;
overlay.clearDepth=true;
composer.addPass(overlay);
composer.addPass(bloom);
composer.addPass(new OutputPass());
function resize(){
  const scale=Math.min(devicePixelRatio,1.65,Math.sqrt(2600000/(innerWidth*innerHeight)));
  const w=Math.round(innerWidth*scale), h=Math.round(innerHeight*scale);
  renderer.setSize(w,h,false);
  composer.setSize(w,h);
  bloom.setSize(w*.75,h*.75);
  camera.aspect=w/h;
  const fit=Math.min(1,camera.aspect*1.35);
  camera.fov=T.MathUtils.radToDeg(2*Math.atan(.354/fit));
  camera.updateProjectionMatrix();
  uniforms.size.value=Math.max(7,h*fit*.019);
}
resize();
window.addEventListener('resize',resize);
let paused=false, last=performance.now();
const edge=new T.Vector3();
renderer.setAnimationLoop(now=>{
  const dt=paused || document.hidden ? 0 : Math.min(.5,(now-last)/1000);
  uniforms.time.value+=dt;
  if(flight.advance(dt)) position.needsUpdate=true;
  last=now;
  controls.update();
  waves.uniforms.time.value=uniforms.time.value;
  edge.set(-camera.position.x,0,-camera.position.z).setLength(900);
  waves.uniforms.shore.value=.5+.5*edge.project(camera).y;
  overlay.enabled=camera.position.y>31;
  const layer=overlay.enabled?foreground:scene;
  if(drones.parent!==layer) layer.add(drones);
  composer.render();
});
export function togglePause(){return paused=!paused}
export function reset(){
  controls.enableDamping=false;
  controls.update();
  controls.reset();
  controls.enableDamping=true;
}
