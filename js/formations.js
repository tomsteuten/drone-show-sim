// Coordinates are relative to the center of the show, in meters.
const tau = 2 * Math.PI;
const golden = Math.PI * (3 - Math.sqrt(5));
const {sin, cos, sqrt} = Math;
const frac = x => x - Math.floor(x);

function sphere(i, u) {
  const y = 1 - 2*u, r = sqrt(1-y*y);
  return [39*r*cos(i*golden), 39*y, 39*r*sin(i*golden)];
}

// Tabulate arc length so the two cusps don't collect a mass of lights.
function heartCurve(a) {
  return [16*sin(a)**3,13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2.5];
}
const lengths=[0];
for(let j=1;j<=1024;j++){
  const [x,y]=heartCurve(j*tau/1024);
  const [x0,y0]=heartCurve((j-1)*tau/1024);
  lengths.push(lengths[j-1]+Math.hypot(x-x0,y-y0));
}

function heart(i,u) {
  const distance=u*lengths[1024];
  let lo=0, hi=1024;
  while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(lengths[mid]<distance) lo=mid;
    else hi=mid;
  }
  const a = tau*(lo+(distance-lengths[lo])/(lengths[hi]-lengths[lo]))/1024;
  const [x,y]=heartCurve(a);
  const b=i*golden, r=1.95+.62*cos(b);
  return [r*x,r*y,12*sin(b)];
}

function galaxy(i,u) {
  const r = 51*sqrt(u), a = 5.4*sqrt(u) + tau*(i%4)/4 + .44*sin(i*golden);
  const z = r*sin(a), x = r*cos(a);
  return [.92*x-.2*z, .35*x+.51*z+5*cos(i*golden)*(1-u), .79*z];
}

function cube(i) {
  const face = i%6, p = [48*(frac(i*.754877666)-.5),48*(frac(i*.569840296)-.5)];
  p.splice(Math.floor(face/2),0,face%2 ? 24 : -24);
  const [x,y,z] = p, depth = .8*z-.6*x;
  return [.8*x+.6*z,.93*y+.36*depth,.93*depth-.36*y];
}

function torus(i,u) {
  const a = tau*u, b = i*golden, r = 32+11*cos(b);
  const x = r*cos(a), y = r*sin(a), z = 11*sin(b);
  return [.94*x-.25*y+.23*z,.34*x+.67*y-.66*z,.7*y+.71*z];
}

function wave(i) {
  const x = (i%40-19.5)*2.5, z = (Math.floor(i/40)-12)*2.7;
  return [x, 14*sin(x*.087+z*.056)+.33*z, z];
}

function rocket(i,u) {
  let x,y,z;
  const a = golden*i;
  if(u<.55){
    const t = u/.55, r = 12*sqrt(1-t**3);
    x=r*cos(a); z=r*sin(a); y=50*t-9;
  } else if(u<.81){
    const t = (u-.55)/.26;
    x=(i%2?1:-1)*(10+12*t);
    y=5-27*t-13*frac(i*.618034); z=2*sin(a);
  } else {
    const t=(u-.81)/.19;
    x=8*(1-t)*cos(a); z=8*(1-t)*sin(a); y=-12-33*t;
  }
  return [.866*x+.5*y,.866*y-.5*x,z];
}

function tree(i,u) {
  if(u>.95) return [4*cos(i*golden),-30-200*(u-.95),4*sin(i*golden)];
  const tier = u<.2?0:u<.52?1:2;
  const t = sqrt((u-[0,.2,.52][tier])/[.2,.32,.43][tier]);
  const r = (17+7*tier)*t;
  return [r*cos(i*golden),42-19*tier-34*t,r*sin(i*golden)];
}

function fireworks(i,u) {
  const a = (i%64)*golden, t = .17+.83*u;
  const r = (38+9*sin(17*(i%64)))*t;
  const z = .82*sin(37*(i%64)), k=sqrt(1-z*z);
  return [r*k*cos(a),r*k*sin(a)+10-8*t*t,r*z];
}

export const formations = {Sphere:sphere, Heart:heart, Galaxy:galaxy, Cube:cube,
  Torus:torus, Wave:wave, Rocket:rocket, Tree:tree, Fireworks:fireworks};

export function generate(name,count) {
  const points = new Float32Array(count*3);
  for(let i=0;i<count;i++) points.set(formations[name](i,(i+.5)/count),3*i);
  return points;
}
