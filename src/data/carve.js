export const CARVE = Object.freeze({
  SLICES: 512,
  L: 1.0,
  R0: 0.11,
  RHO: 0.02,
  STEP_RATIO: 0.25,
  MAX_PLUNGE: 0.08,
  CUT_PER_PASS: 0.004,
  POLISH_LAMBDA: 0.15,
});

export const DX_UNIT = CARVE.L / CARVE.SLICES;

// A rigid, circular blade leaves the lower envelope of every position it visits.
export function applyBlade(profile, snapshot, xt, depth, start=0, end=profile.length-1) {
  const half=Math.ceil(CARVE.RHO/DX_UNIT);
  const c=Math.round(xt/DX_UNIT);
  for(let i=Math.max(start,c-half);i<=Math.min(end,c+half);i++){
    const dx=(i-c)*DX_UNIT;
    const s=CARVE.RHO*CARVE.RHO-dx*dx;
    if(s<=0) continue;
    const rBlade=Math.max(0,depth+CARVE.RHO-Math.sqrt(s));
    const passFloor=snapshot[i]-CARVE.CUT_PER_PASS;
    profile[i]=Math.min(profile[i],Math.max(rBlade,passFloor));
  }
}

export function sweepBlade(profile,snapshot,x0,d0,x1,d1,start=0,end=profile.length-1){
  const step=CARVE.RHO*CARVE.STEP_RATIO;
  const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,d1-d0)/step));
  for(let k=1;k<=n;k++){
    const t=k/n;
    applyBlade(profile,snapshot,x0+(x1-x0)*t,d0+(d1-d0)*t,start,end);
  }
}

export function polishAt(profile,xt,start=0,end=profile.length-1){
  const half=Math.ceil(CARVE.RHO/DX_UNIT);
  const c=Math.round(xt/DX_UNIT);
  const before=profile.slice();
  for(let i=Math.max(start+1,c-half);i<=Math.min(end-1,c+half);i++){
    const weight=1-Math.abs(i-c)/(half+1);
    const avg=(before[i-1]+before[i+1])/2;
    profile[i]+=CARVE.POLISH_LAMBDA*weight*(avg-before[i]);
  }
}

export function sweepPolish(profile,x0,x1,start=0,end=profile.length-1){
  const n=Math.max(1,Math.ceil(Math.abs(x1-x0)/(CARVE.RHO*CARVE.STEP_RATIO)));
  for(let k=1;k<=n;k++) polishAt(profile,x0+(x1-x0)*k/n,start,end);
}
