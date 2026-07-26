let enabled = false;
let ctx = null;

export function setAudioEnabled(v){ enabled=!!v; }

function ac(){
  if(!enabled) return null;
  ctx ||= new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==='suspended') ctx.resume();
  return ctx;
}

export function ping(freq=360,duration=.05,gain=.025){
  const c=ac(); if(!c) return;
  const o=c.createOscillator(), g=c.createGain();
  o.type='sine';o.frequency.value=freq;g.gain.value=gain;
  o.connect(g);g.connect(c.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);o.stop(c.currentTime+duration);
}
