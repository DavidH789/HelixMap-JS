const assert = require('node:assert/strict');
const { borderDistances, falloff, resolution } = require('../src/js/map-gradient');

for (const radius of [600, 900, 1200, 1800, 2600]) {
  for (const country of [true, false]) {
    let previous = 1;
    for (let km = country ? -800 : 0; km <= radius; km++) {
      const value = falloff(km, radius, country);
      assert.ok(value >= 0 && value <= previous, 'Intensity must decrease with distance');
      previous = value;
    }
    assert.equal(previous, 0);
    assert.equal(falloff(radius + 1, radius, country), 0);
  }
  assert.ok(Math.abs(falloff(0, radius, true) - falloff(.001, radius, true)) < .00001);
}

// A long, narrow test country with a separate island. Two points equally
// far beyond the border should match despite different centroid distances.
const w = 80, h = 21;
const mask = new Uint8Array(w*h);
for (let y=8; y<=12; y++) mask.fill(1, y*w+10, y*w+51);
mask[10*w+68]=1;
function distancesAt(lat) {
  const cosines = borderDistances(mask, w, h, (90-lat)*resolution-10);
  return (x,y) => 6371*Math.acos(Math.min(1,cosines[y*w+x]));
}
const equator = distancesAt(0);
assert.equal(equator(50,10), 0);
assert.equal(equator(68,10), 0);
assert.ok(equator(67,10) < 14);
assert.ok(Math.abs(equator(30,4)-equator(49,4)) < .01);
assert.ok(Math.abs(equator(58,10)-111.2) < .2);
assert.ok(Math.abs(distancesAt(60)(58,10)-55.6) < .3);
console.log('Map gradient checks passed');
