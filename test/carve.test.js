import test from 'node:test';
import assert from 'node:assert/strict';

import { CARVE, DX_UNIT, applyBlade, sweepBlade } from '../src/data/carve.js';

test('blade uses a circular envelope and never removes more on a repeated pass', () => {
  const profile=new Float32Array(CARVE.SLICES).fill(CARVE.R0);
  applyBlade(profile,.5,.06);
  const first=profile.slice();
  applyBlade(profile,.5,.06);
  assert.deepEqual(profile,first);

  const center=Math.round(.5/DX_UNIT);
  assert.ok(Math.abs(profile[center]-.06)<1e-6);
  const offset=5;
  const dx=offset*DX_UNIT;
  const expected=.06+CARVE.RHO-Math.sqrt(CARVE.RHO**2-dx**2);
  assert.ok(Math.abs(profile[center+offset]-expected)<1e-6);
});

test('a fast constant-depth sweep leaves a straight surface without gaps', () => {
  const profile=new Float32Array(CARVE.SLICES).fill(CARVE.R0);
  sweepBlade(profile,.15,.055,.85,.055);
  const from=Math.ceil((.15+CARVE.RHO)/DX_UNIT);
  const to=Math.floor((.85-CARVE.RHO)/DX_UNIT);
  for(let i=from;i<=to;i++) assert.ok(Math.abs(profile[i]-.055)<2e-4,`slice ${i}`);
});

test('sweep respects the active part boundaries', () => {
  const profile=new Float32Array(CARVE.SLICES).fill(CARVE.R0);
  const untouched=profile[0];
  sweepBlade(profile,.45,.04,.55,.04,250,280);
  assert.equal(profile[249],untouched);
  assert.equal(profile[281],untouched);
  assert.ok(profile[260]<CARVE.R0);
});
