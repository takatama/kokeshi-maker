import { drawKokeshi, drawTargetOutline, profileRadiusAt } from '../render/kokeshi.js';
import { SLICES } from '../data/styles.js';
import { ping } from '../audio.js';
import { drawWorkshop, drawLathe } from '../render/workshop.js';
import { KOKESHI_GEOMETRY, lathePartLayout, partSliceRange, verticalKokeshiLayout } from '../render/geometry.js';

const TOLERANCE=.02;
const HEAD_END=Math.round((SLICES-1)*KOKESHI_GEOMETRY.jointAt);

export default class CarvePhase {
  constructor(env){Object.assign(this,env)}
  enter(game,payload={}){
    this.game=game;this.pointer=null;this.spin=0;this.mode=payload?.part||'assemble';this.assembleTime=0;
    if(!this.game.profile){
      this.game.profile=new Float32Array(SLICES).fill(1);
      this.game.overcut=new Uint8Array(SLICES);
    }
    this.particles=Array.from({length:28},()=>({life:0}));
    this.renderControls();
  }
  renderControls(){
    if(this.mode==='assemble'){
      this.controls.innerHTML='<div class="instruction">頭と胴体を組み付けています…</div>';
      return;
    }
    const part=this.mode==='head'?'頭':'胴体';
    this.controls.innerHTML=`<div class="instruction">緑の輪郭を目安に、${part}を削ります。</div>
      <div class="blade-picker" aria-label="刃の広さ">
        <button class="${this.game.settings.chiselRadius===6?'active':''}" data-blade="6">細い刃</button>
        <button class="${this.game.settings.chiselRadius===12?'active':''}" data-blade="12">広い刃</button>
        <span>削る強さ 20%</span>
      </div>
      <div class="control-row carve-actions">
        ${this.mode==='head'?'<button class="ghost" data-action="back">胴体の線に戻る</button>':''}
        <button class="ghost" data-action="retry">${part}をやり直す</button>
        <button class="secondary" data-action="next">色の線へ</button>
      </div>`;
    this.controls.querySelectorAll('[data-blade]').forEach(button=>button.onclick=()=>{
      this.game.settings.chiselRadius=Number(button.dataset.blade);
      this.renderControls();
    });
    this.controls.querySelector('[data-action="retry"]').onclick=()=>this.resetCarving();
    const back=this.controls.querySelector('[data-action="back"]');
    if(back) back.onclick=()=>this.next('line',{part:'body'});
    this.controls.querySelector('[data-action="next"]').onclick=()=>this.advance();
  }
  range(){
    return partSliceRange(SLICES,this.mode);
  }
  advance(){
    this.pointer=null;
    ping(410,.06,.02);
    this.next('line',{part:this.mode});
  }
  update(dt){
    this.spin+=dt*85;
    if(this.mode==='assemble'){
      this.assembleTime+=dt;
      if(this.assembleTime>=1) this.next('paint');
      return;
    }
    if(this.pointer?.down) this.cut(this.pointer.x,dt);
    for(const p of this.particles){if(p.life>0){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=180*dt;}}
  }
  resetCarving(){
    this.pointer=null;
    const {start,end}=this.range();
    this.game.profile.fill(1,start,end+1);
    this.game.overcut.fill(0,start,end+1);
    for(const p of this.particles) p.life=0;
    ping(310,.05,.018);
    this.toast(`${this.mode==='head'?'頭':'胴体'}を白木からやり直します`);
  }
  cut(x,dt){
    const {left,width}=this.layout();
    const t=Math.max(0,Math.min(1,(x-left)/width));
    const {start,end}=this.range();
    const c=Math.round(start+t*(end-start));
    const chiselWidth=this.game.settings.chiselRadius;
    const cutRate=.2;
    for(let i=Math.floor(c-chiselWidth);i<=Math.ceil(c+chiselWidth);i++){
      if(i<start||i>end) continue;
      const w=Math.exp(-((i-c)**2)/(2*Math.max(1,chiselWidth/2)**2));
      this.game.profile[i]=Math.max(0,this.game.profile[i]-cutRate*dt*w);
      if(this.game.profile[i] < this.game.targetProfile[i]-TOLERANCE) this.game.overcut[i]=1;
    }
    this.spawn(x,this.layout().cy);
  }
  spawn(x,y){
    for(let n=0;n<2;n++){
      const p=this.particles.find(q=>q.life<=0); if(!p) return;
      p.life=.3+Math.random()*.35;p.x=x;p.y=y+(Math.random()-.5)*30;p.vx=25+Math.random()*55;p.vy=30+Math.random()*80;
    }
  }
  layout(){
    return lathePartLayout(this.canvas.clientWidth,this.canvas.clientHeight,this.mode);
  }
  render(ctx){
    const L=this.layout();
    ctx.clearRect(0,0,this.canvas.clientWidth,this.canvas.clientHeight);
    drawWorkshop(ctx,this.canvas.clientWidth,this.canvas.clientHeight);
    if(this.mode==='assemble'){
      const p=Math.min(1,this.assembleTime/.75);
      const eased=1-Math.pow(1-p,3);
      const assembled=verticalKokeshiLayout(this.canvas.clientWidth,this.canvas.clientHeight,{cy:this.canvas.clientHeight*.43});
      const {length,maxRadius,cy}=assembled;
      const jointT=KOKESHI_GEOMETRY.jointAt,headLength=length*jointT,bodyLength=length*(1-jointT);
      const jointY=cy-length/2+headLength;
      const gap=(1-eased)*Math.min(120,this.canvas.clientHeight*.16);
      if(p<.98){
        const headProfile=this.game.profile.slice(0,HEAD_END+1);
        const bodyProfile=this.game.profile.slice(HEAD_END+1);
        const headBands=this.game.bands.filter(b=>b.t<=jointT).map(b=>({...b,t:b.t/jointT,width:b.width/jointT}));
        const bodyBands=this.game.bands.filter(b=>b.t>=jointT).map(b=>({...b,t:(b.t-jointT)/(1-jointT),width:b.width/(1-jointT)}));
        drawKokeshi(ctx,headProfile,{cx:L.cx,cy:jointY-headLength/2-gap*.65,length:headLength,maxRadius,orientation:'vertical',bands:headBands});
        drawKokeshi(ctx,bodyProfile,{cx:L.cx,cy:jointY+bodyLength/2+gap*.35,length:bodyLength,maxRadius,orientation:'vertical',bands:bodyBands});
      }else{
        drawKokeshi(ctx,this.game.profile,{cx:L.cx,cy,length,maxRadius,orientation:'vertical',bands:this.game.bands,jointAt:jointT});
      }
      label(ctx,p<1?'頭と胴体を組み付けています…':'組み上がりました',this.canvas.clientWidth/2,this.canvas.clientHeight*.78);
      return;
    }
    drawLathe(ctx,L);
    const {start,end}=this.range();
    const current=this.game.profile.slice(start,end+1);
    const target=this.game.targetProfile.slice(start,end+1);
    drawKokeshi(ctx,current,{...L,orientation:'horizontal',spin:this.spin});

    // まだ削る余地を薄いハッチングで示す。
    ctx.save();
    ctx.strokeStyle='rgba(239,227,200,.20)';ctx.lineWidth=1;
    for(let i=start+2;i<end-2;i+=4){
      const cur=this.game.profile[i],tar=this.game.targetProfile[i];
      if(cur<=tar+TOLERANCE) continue;
      const t=(i-start)/(end-start),x=L.left+t*L.width;
      const rCur=cur*L.maxRadius,rTar=tar*L.maxRadius;
      ctx.beginPath();ctx.moveTo(x-3,L.cy-rCur);ctx.lineTo(x+3,L.cy-rTar);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x-3,L.cy+rTar);ctx.lineTo(x+3,L.cy+rCur);ctx.stroke();
    }
    ctx.restore();

    drawTargetOutline(ctx,target,{...L,orientation:'horizontal',alpha:.95});

    if(this.pointer?.down){
      const bladeRadius=Math.max(8,this.game.settings.chiselRadius/(SLICES-1)*L.width);
      const t=Math.max(0,Math.min(1,(this.pointer.x-L.left)/L.width));
      const woodRadius=profileRadiusAt(current,t,L.maxRadius);
      const side=this.pointer.side||-1;
      const contact=this.mode==='body'?.88:.66;
      const bladeY=L.cy+side*(woodRadius+bladeRadius*contact);
      ctx.save();
      ctx.fillStyle='rgba(192,198,198,.78)';ctx.strokeStyle='rgba(255,249,237,.9)';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.arc(this.pointer.x,bladeY,bladeRadius,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(67,51,31,.72)';ctx.beginPath();ctx.arc(this.pointer.x,bladeY,Math.max(2,bladeRadius*.2),0,Math.PI*2);ctx.fill();
      ctx.restore();
    }

    ctx.save();ctx.strokeStyle='rgba(199,48,43,.85)';ctx.lineWidth=2;
    for(let i=start;i<=end;i++) if(this.game.overcut[i]){
      const t=(i-start)/(end-start),x=L.left+t*L.width,r=profileRadiusAt(current,t,L.maxRadius);
      ctx.beginPath();ctx.moveTo(x,L.cy-r-3);ctx.lineTo(x,L.cy+r+3);ctx.stroke();
    }
    ctx.restore();

    for(const p of this.particles) if(p.life>0){
      ctx.save();ctx.globalAlpha=Math.min(1,p.life*3);ctx.fillStyle='#E9D7B3';
      ctx.fillRect(p.x,p.y,4,2);ctx.restore();
    }
    const nextLabel='納得できたら「色の線へ」';
    label(ctx,nextLabel,this.canvas.clientWidth/2,this.canvas.clientHeight*.76);
  }
  handlePointer(e){
    if(this.mode==='assemble') return;
    if(e.type==='pointerdown'){
      this.pointer={down:true,x:e.x,y:e.y,side:e.y<this.layout().cy?-1:1}; ping(260,.035,.015);
      if(this.game.settings.haptics && navigator.vibrate) navigator.vibrate(8);
    } else if(e.type==='pointermove' && this.pointer){
      this.pointer.x=e.x;this.pointer.y=e.y;this.pointer.side=e.y<this.layout().cy?-1:1;
    }
    else if(e.type==='pointerup'||e.type==='pointercancel'){if(this.pointer)this.pointer.down=false;}
  }
  exit(){
    let err=0,over=0;for(let i=0;i<SLICES;i++){err+=Math.abs(this.game.profile[i]-this.game.targetProfile[i]);over+=this.game.overcut[i]?1:0;}
    const meanErr=err/SLICES;
    this.game.scores.shape=Math.max(0,Math.min(1,1-meanErr/.15)-.03*Math.min(over,10));
    return {shape:this.game.scores.shape};
  }
}

function label(ctx,text,x,y){ctx.font='700 13px "Zen Kaku Gothic New"';ctx.fillStyle='#fff9ed';ctx.textAlign='center';ctx.fillText(text,x,y)}
