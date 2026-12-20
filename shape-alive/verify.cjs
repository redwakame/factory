'use strict';
// Run with node shape-alive/verify.cjs. Only steering inputs are scripted.
const assert = require('node:assert/strict');
const E = require('./engine.js');
const hold = (key, ticks = 480) => Array(ticks).fill(key);

assert.equal(E.delay / E.hz, 1.3);
assert.throws(() => E.collision(E.newRide(), E.newRide()), /Incomplete/);
const mounts = ['strap', 'brace', 'weight'];
assert.equal(E.mass(mounts), 6);
assert.equal(E.fit(mounts, 'basket', 0), null);
assert.deepEqual(E.fit(mounts, 'strap', 2), [null, 'brace', 'strap']);
assert.deepEqual(mounts, ['strap', 'brace', 'weight']);
assert.throws(() => E.evaluate({}, ['basket', 'spring', 'weight']), /Invalid rig/);
assert.throws(() => E.evaluate({}, ['strap', 'strap', null]), /Invalid rig/);

// Enumerate all legal placements independently of the editor, then build each in it.
const options = [null, ...Object.keys(E.parts)], rigs = [];
for (const rear of options) for (const mid of options) for (const front of options) {
  const rig = [rear, mid, front], used = rig.filter(Boolean);
  if (new Set(used).size !== used.length || E.mass(rig) > 6) continue;
  assert.deepEqual(rig.reduce((a, k, i) => k ? E.fit(a, k, i) : a, E.empty()), rig);
  rigs.push(rig);
}
assert.equal(rigs.length, 193);

// Waiting before braking or accelerating reaches every possible first gate tick.
const starts = new Map();
for (let pause = 0; pause <= 54; pause++) for (const key of [-1, 1]) {
  const ride = E.run([...hold(0, pause), ...hold(key)]).ride;
  assert.ok(ride.x >= E.finish && ride.path[ride.tick - 1] < E.finish);
  assert.ok(ride.path[ride.gateAt - 1] < E.gate && ride.path[ride.gateAt] >= E.gate);
  starts.set(ride.gateAt, ride);
}
assert.deepEqual([...starts.keys()].sort((a, b) => a - b), Array.from({length: 48}, (_, i) => 38 + i));

// Same second trip, different echo. Same echo, three different accidents.
const fault = (a, b) => E.replay(hold(a), hold(b), E.empty()).result.fault;
assert.deepEqual([-1, 0, 1].map(b => fault(0, b)), [2, 0, 1]);
assert.notEqual(fault(-1, 0), fault(1, 0));

const wins = rigs.map(() => 0), faults = [0, 0, 0];
let total = 0, fewest = rigs.length;
// Four consecutive 0.7 s input windows, all 3^4 brake/coast/throttle sequences.
for (const first of starts.values()) for (let pattern = 0; pattern < 81; pattern++) {
  const ride = E.newRide();
  let event;
  while (!event && ride.x < E.finish) {
    const window = Math.min(3, Math.floor(ride.tick / 42));
    E.step(ride, Math.floor(pattern / 3 ** window) % 3 - 1);
    event = E.collision(ride, first);
    const triggered = ride.x >= 735 || (ride.x >= 500 && ride.tick >= first.gateAt + E.delay);
    assert.equal(Boolean(event), triggered);
  }
  const id = `gate=${first.gateAt}, pattern=${pattern}`;
  assert.ok(event, id);
  assert.equal(event.difference, ride.tick - first.gateAt - E.delay);
  const crash = E.evaluate(event, E.empty());
  assert.ok(!crash.success && [0, 1, 2].includes(crash.fault), id);
  faults[crash.fault]++;
  let fixes = 0, repair;
  for (const [i, rig] of rigs.entries()) {
    if (!E.evaluate(event, rig).success) continue;
    wins[i]++;
    fixes++;
    repair ??= rig;
  }
  assert.ok(fixes > 0, `No repair for ${id}`);
  fewest = Math.min(fewest, fixes);
  // Replay the actual recorded inputs, including the final partial input window.
  const retry = E.replay(first.tape, ride.tape, repair);
  assert.deepEqual(retry.yesterday, first, id);
  assert.deepEqual(retry.ride, ride, id);
  assert.deepEqual(retry.event, event, id);
  assert.equal(retry.result.success, true, id);
  total++;
}
assert.ok(faults.every(n => n > 0));
assert.ok(Math.max(...wins) < total, 'One rig solves every accident');
console.log(`PASS: ${total} rides, faults ${faults.join('/')}, ${rigs.length} legal rigs, at least ${fewest} fixes per ride, no universal rig.`);
