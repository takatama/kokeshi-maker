import test from 'node:test';
import assert from 'node:assert/strict';

import { CARVE, DX_UNIT, applyBlade, polishAt, sweepBlade } from '../src/data/carve.js';

test('blade uses a circular envelope and never removes more on a repeated pass', () => {
  const profile=new Float32Array(CARVE.SLICES).fill(CARVE.R0);
  const snapshot=profile.slice();
  applyBlade(profile,snapshot,.5,.06);
  const first=profile.slice();
  applyBlade(profile,snapshot,.5,.06);
  assert.deepEqual(profile,first);

  const center=Math.round(.5/DX_UNIT);
  assert.ok(Math.abs(profile[center]-(CARVE.R0-CARVE.CUT_PER_PASS))<1e-6);
  const offset=5;
  const dx=offset*DX_UNIT;
  const blade=.06+CARVE.RHO-Math.sqrt(CARVE.RHO**2-dx**2);
  const expected=Math.max(blade,CARVE.R0-CARVE.CUT_PER_PASS);
  assert.ok(Math.abs(profile[center+offset]-expected)<1e-6);
});

test('a fast constant-depth sweep leaves a straight surface without gaps', () => {
  const profile=new Float32Array(CARVE.SLICES).fill(CARVE.R0);
  for(let pass=0;pass<14;pass++) sweepBlade(profile,profile.slice(),.15,.055,.85,.055);
  const from=Math.ceil((.15+CARVE.RHO)/DX_UNIT);
  const to=Math.floor((.85-CARVE.RHO)/DX_UNIT);
  for(let i=from;i<=to;i++) assert.ok(Math.abs(profile[i]-.055)<2e-4,`slice ${i}`);
});

test('sweep respects the active part boundaries', () => {
  const profile=new Float32Array(CARVE.SLICES).fill(CARVE.R0);
  const untouched=profile[0];
  sweepBlade(profile,profile.slice(),.45,.04,.55,.04,250,280);
  assert.equal(profile[249],untouched);
  assert.equal(profile[281],untouched);
  assert.ok(profile[260]<CARVE.R0);
});

test('one carving pass cannot remove more than the configured thin layer',()=>{
  const profile=new Float32Array(CARVE.SLICES).fill(CARVE.R0),snapshot=profile.slice();
  sweepBlade(profile,snapshot,.1,0,.9,0);
  for(let i=0;i<profile.length;i++) assert.ok(profile[i]>=snapshot[i]-CARVE.CUT_PER_PASS-1e-7);
});

test('polishing moves a ridge toward its neighbours without creating a hole',()=>{
  const profile=new Float32Array(CARVE.SLICES).fill(.07),c=Math.round(.5/DX_UNIT);
  profile[c]=.09;polishAt(profile,.5);
  assert.ok(profile[c]<.09);
  assert.ok(profile[c]>=.07);
});
