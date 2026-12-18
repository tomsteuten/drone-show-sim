import {generate} from './formations.js';

// Remove each nearest target from the candidate pool in constant time.
function assign(from, pool) {
  const to = new Float32Array(from.length);
  let end = pool.length;
  for(let i=0;i<from.length;i+=3) {
    let best=Infinity, match=0;
    for(let j=0;j<end;j+=3) {
      const dx=from[i]-pool[j], dy=from[i+1]-pool[j+1], dz=from[i+2]-pool[j+2];
      const d=dx*dx+dy*dy+dz*dz;
      if(d<best){best=d;match=j;}
    }
    end-=3;
    for(let k=0;k<3;k++){
      to[i+k]=pool[match+k];
      pool[match+k]=pool[end+k];
    }
  }
  return to;
}

export function createFlight(count) {
  const positions=generate('Sphere',count);
  let from, to, elapsed;
  const duration=3.6;
  function select(name){
    // A new selection can interrupt an in-flight morph without teleporting.
    from=positions.slice();
    to=assign(from,generate(name,count));
    elapsed=0;
  }
  function advance(dt){
    if(!to || dt<=0) return false;
    elapsed+=dt;
    if(elapsed>=duration){
      positions.set(to);
      to=null;
      return true;
    }
    for(let i=0;i<positions.length;i+=3){
      const delay=.75*((i*137)%997)/997;
      const t=Math.max(0,Math.min(1,(elapsed-delay)/(duration-.75)));
      const ease=t*t*(3-2*t);
      const dx=to[i]-from[i],dy=to[i+1]-from[i+1],dz=to[i+2]-from[i+2];
      const lift=Math.min(10,Math.sqrt(dx*dx+dy*dy+dz*dz)*.21)*4*ease*(1-ease);
      positions[i]=from[i]+dx*ease+lift*.52*Math.cos(i);
      positions[i+1]=from[i+1]+dy*ease+lift;
      positions[i+2]=from[i+2]+dz*ease+lift*.52*Math.sin(i);
    }
    return true;
  }
  return {positions,select,advance};
}
