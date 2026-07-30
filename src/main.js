import { STYLES, getStyle, expandProfile } from './data/styles.js';
import { PARTS, getStyleDefaultPart } from './data/parts.js';
import CarvePhase from './phases/carve.js';
import PolishPhase from './phases/polish.js';
import LinePhase from './phases/line.js';
import PaintPhase from './phases/paint.js';
import FinishPhase from './phases/finish.js';
import { setAudioEnabled, ping } from './audio.js';

const canvas=document.querySelector('#gameCanvas');
const ctx=canvas.getContext('2d');
const screen=document.querySelector('#screen');
const controls=document.querySelector('#controls');
const phaseLabel=document.querySelector('#phaseLabel');
const toastEl=document.querySelector('#toast');
const hapticsToggle=document.querySelector('#hapticsToggle');
const soundToggle=document.querySelector('#soundToggle');

const game={
  styleId:'naruko',style:getStyle('naruko'),
  targetProfile:null,profile:null,bands:[],
  parts:{eyes:null,nose:null,hair:null,body:null},
  scores:{shape:0,line:0,style:0},creative:false,
  settings:{haptics:true,sound:false},
};

let current=null,currentName='title',last=performance.now();

function resize(){
  const dpr=Math.min(2,window.devicePixelRatio||1),w=canvas.clientWidth,h=canvas.clientHeight;
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
}
new ResizeObserver(resize).observe(canvas);resize();

const env={canvas,controls,screen,next:go,toast:showToast};
const phases={
  carve:new CarvePhase(env),
  polish:new PolishPhase(env),
  line:new LinePhase(env),
  assemble:new CarvePhase(env),
  paint:new PaintPhase(env),
  finish:new FinishPhase(env),
};

function resetRun(styleId){
  game.styleId=styleId;game.style=getStyle(styleId);game.targetProfile=expandProfile(game.style.profile);
  game.profile=null;game.bands=[];game.parts={
    eyes:getStyleDefaultPart('eyes',styleId).id,
    nose:getStyleDefaultPart('nose',styleId).id,
    hair:getStyleDefaultPart('hair',styleId).id,
    body:PARTS.body[0].id,
  };
  game.scores={shape:0,line:0,style:0};game.creative=false;
}

function go(name,payload){
  current?.exit?.();
  current=null;currentName=name;screen.innerHTML='';controls.innerHTML='';
  const labels={title:'こけしメーカー',styleSelect:'系統を選ぶ',carve:'削り出し',polish:'磨き',line:'色の線',assemble:'組み付け',paint:'絵付け',finish:'仕上げ'};
  phaseLabel.textContent=labels[name]||'こけしメーカー';

  if(name==='title') return showTitle();
  if(name==='styleSelect') return showStyleSelect();
  current=phases[name];current.enter(game,payload);
}

function showTitle(){
  screen.innerHTML=`<div class="panel">
    <h1>こけしメーカー</h1>
    <p>削って、描いて、あなただけのこけしを。</p>
    <button class="primary" id="startBtn">こけしを作る</button>
  </div>`;
  document.querySelector('#startBtn').onclick=()=>{ping(420);go('styleSelect')};
}
function showStyleSelect(){
  const cards=STYLES.map(s=>`<button class="style-card" data-style="${s.id}">
    <canvas class="style-preview" width="84" height="132" aria-hidden="true"></canvas>
    <span class="style-copy"><strong>${s.name}</strong><small>${s.origin}</small><span>${s.hint}</span></span>
  </button>`).join('');
  screen.innerHTML=`<div class="panel"><h2>どの系統を作る？</h2><div class="style-list">${cards}</div></div>`;
  screen.querySelectorAll('[data-style]').forEach(card=>{
    const style=getStyle(card.dataset.style);
    const preview=card.querySelector('.style-preview');
    const previewCtx=preview.getContext('2d');
    phases.finish.drawPreview(previewCtx,expandProfile(style.profile),style);
  });
  screen.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{resetRun(b.dataset.style);ping(390);go('carve',{part:'body'})});
}

function pointerEvent(e){
  if(!current?.handlePointer)return;
  const r=canvas.getBoundingClientRect();
  current.handlePointer({type:e.type,x:e.clientX-r.left,y:e.clientY-r.top,pointerId:e.pointerId,original:e});
  if(e.type==='pointerdown'){try{canvas.setPointerCapture(e.pointerId)}catch{}}
}
['pointerdown','pointermove','pointerup','pointercancel'].forEach(type=>canvas.addEventListener(type,pointerEvent,{passive:true}));

function loop(now){
  const dt=Math.min(.04,(now-last)/1000||0);last=now;
  current?.update?.(dt);current?.render?.(ctx);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

hapticsToggle.onchange=()=>game.settings.haptics=hapticsToggle.checked;
soundToggle.onchange=()=>{game.settings.sound=soundToggle.checked;setAudioEnabled(game.settings.sound);if(game.settings.sound)ping(480)};
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&currentName!=='title')go('styleSelect')});

let toastTimer=0;
function showToast(text){
  toastEl.textContent=text;toastEl.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('show'),1600);
}

go('title');
