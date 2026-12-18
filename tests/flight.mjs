// Run with Node 24: node tests/flight.mjs
import assert from 'node:assert/strict';
import {formations, generate} from '../js/formations.js';
import {createFlight} from '../js/choreography.js';

function coordinates(data){
  return Array.from({length:data.length/3},(_,i)=>data.slice(i*3,i*3+3).join(',')).sort();
}

for(const count of [1000,2000]){
  const flight=createFlight(count);
  for(const name of Object.keys(formations)){
    const target=generate(name,count);
    assert.equal(target.length,3*count);
    assert(target.every(Number.isFinite));
    assert.equal(new Set(coordinates(target)).size,count);
    flight.select(name);
    flight.advance(1.3);
    const paused=flight.positions.slice();
    flight.advance(0);
    assert.deepEqual(flight.positions,paused);
    flight.advance(2.4);
    assert.deepEqual(coordinates(flight.positions),coordinates(target));
    assert.equal(flight.advance(.1),false);
  }
  flight.select('Cube');
  const start=flight.positions.slice();
  flight.advance(.2);
  const unchanged=flight.positions.filter((v,i)=>v===start[i]).length;
  assert(unchanged>0 && unchanged<start.length);
  flight.advance(1);
  const midway=flight.positions.slice();
  flight.select('Tree');
  assert.deepEqual(flight.positions,midway);
  flight.advance(4);
  assert.deepEqual(coordinates(flight.positions),coordinates(generate('Tree',count)));
  console.log(count,'drones passed');
}
