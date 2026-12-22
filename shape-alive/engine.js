/* A run is two small input tapes. Positions are in board units at 60 ticks/s.
   Replaying a repair never resamples a key press or consults the wall clock. */
(function (scope, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else scope.PizzaEngine = api;
})(typeof window === 'object' ? window : globalThis, () => {
  'use strict';
  const hz = 60, start = 174, pivot = 560, gate = 333, finish = 1020;
  const delay = 78; // yesterday's rider appears 1.3 seconds into today's trip
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const parts = {
    // kg, preferred mount (cargo/rack/front), resistance to lift, slide and pitch
    strap:  {kg:1, mount:0, force:[56,19, 0]},
    basket: {kg:2, mount:0, force:[18,62, 9]},
    spring: {kg:2, mount:1, force:[51, 0,25]},
    brace:  {kg:2, mount:1, force:[ 7,21,54]},
    weight: {kg:3, mount:2, force:[ 5, 0,57]},
    chute:  {kg:2, mount:2, force:[ 2,55, 6]}
  };
  const empty = () => [null,null,null];
  const mass = layout => layout.reduce((s,k)=>s+(k ? parts[k].kg : 0),0);
  const newRide = () => ({x:start, v:178, tick:0, gateAt:null, tape:[], path:[start]});
  function step(ride, input) {
    const direction = Math.sign(input);
    const target = [110,178,285][direction+1];
    ride.v += clamp(target-ride.v,-440/hz,320/hz);
    ride.x += ride.v/hz;
    ride.tape.push(direction);
    ride.path.push(ride.x);
    ride.tick++;
    if (ride.gateAt===null && ride.x>=gate) ride.gateAt=ride.tick;
  }
  // The player reaches the right side at the instant of the echo, meets a
  // board already tipping up, or rolls off the end before the echo hits.
  function collision(ride, yesterday) {
    if (yesterday.gateAt===null) throw new Error('Incomplete first ride');
    const difference = ride.tick - yesterday.gateAt - delay;
    if (ride.x < 735 && (difference<0 || ride.x<500)) return null;
    const offset = ride.x-pivot;
    const lever = clamp((offset+85)/212,0,1);
    const overlap = Math.max(0,1-Math.abs(difference)/37);
    const speed = (ride.v-110)/175;
    const brake = (ride.x-ride.path[Math.max(0,ride.tick-18)]-ride.v*.30)/20;
    // Distribute a finite impact budget across three independent axes.
    const raw = [
      26+86*overlap*lever+8*speed,
      17+92*speed*speed+14*clamp(brake,0,1),
      21+76*(1-lever)*(1-overlap*.45)+27*(1-speed)
    ];
    const scale=Math.min(1,206/raw.reduce((a,b)=>a+b));
    const impulses=raw.map(n=>Math.round(n*scale));
    return {x:ride.x, tick:ride.tick, v:ride.v, difference, impulses};
  }
  function checkLayout(layout) {
    if (!Array.isArray(layout) || layout.length!==3 ||
        !layout.every(k=>k===null||Object.hasOwn(parts,k)) ||
        new Set(layout.filter(Boolean)).size!==layout.filter(Boolean).length ||
        mass(layout)>6) throw new Error('Invalid rig');
  }
  function fit(layout, key, slot) {
    if (!Object.hasOwn(parts,key) || !Number.isInteger(slot) || slot<0 || slot>2) return null;
    const next=layout.map(k=>k===key?null:k);
    next[slot]=key;
    return mass(next)<=6 ? next : null;
  }
  function evaluate(event,layout) {
    checkLayout(layout);
    const kg=mass(layout);
    // Components are less effective away from their intended mounting point.
    // A heavy rear mount also increases the pitching moment at launch.
    const moment=(layout[0]?parts[layout[0]].kg:0)-(layout[2]?parts[layout[2]].kg:0);
    const resistance=[30+kg,32,32-4*moment];
    layout.forEach((key,slot)=>{
      if(!key)return;
      const part=parts[key];
      const leverage=[1,.48,.24][Math.abs(part.mount-slot)];
      part.force.forEach((v,i)=>resistance[i]+=v*leverage);
    });
    const stress=event.impulses.map((v,i)=>Math.round(v-resistance[i]));
    const peak=Math.max(...stress);
    const fault=peak<=0 ? -1 : stress.indexOf(peak);
    return {kg, moment, stress, fault, success:fault===-1, resistance:resistance.map(Math.round)};
  }
  // Search the workshop's legal edits in breadth-first order. Even after an
  // unexpected placement, each hint shortens the remaining solution by one.
  function suggest(event,layout) {
    const {fault}=evaluate(event,layout);
    if(fault<0)return null;
    const edits=[];
    for(let slot=0;slot<3;slot++){
      for(const key of [...Object.keys(parts),null]){
        const part=parts[key];
        edits.push({key,slot,preferred:part?.mount===slot,power:part?.force[fault]??0});
      }
    }
    // Break equal-length ties in favour of the matching socket and the part
    // that best counters the current accident.
    edits.sort((a,b)=>b.preferred-a.preferred||b.power-a.power);
    const queue=[{rig:layout,first:null}], seen=new Set([layout.join()]);
    for(const {rig,first} of queue){
      for(const {key,slot} of edits){
        if(rig[slot]===key)continue;
        const next=key?fit(rig,key,slot):rig.map((k,i)=>i===slot?null:k);
        if(!next||seen.has(next.join()))continue;
        seen.add(next.join());
        const move=first??{key,slot};
        if(evaluate(event,next).success)return move;
        queue.push({rig:next,first:move});
      }
    }
    throw new Error('No repair fits this impact');
  }
  function run(tape, yesterday=null) {
    const ride=newRide();
    while(ride.x<finish) {
      step(ride,tape[ride.tick]||0);
      if(yesterday){
        const event=collision(ride,yesterday);
        if(event)return {ride,event};
      }
    }
    return {ride};
  }
  function replay(first,second,layout) {
    const {ride:yesterday}=run(first);
    const {ride,event}=run(second,yesterday);
    return {yesterday,ride,event,result:evaluate(event,layout)};
  }
  return {hz,start,pivot,gate,finish,delay,parts,empty,mass,fit,newRide,step,collision,evaluate,suggest,run,replay};
});
