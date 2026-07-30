import { drawKokeshi, drawTargetOutline } from '../render/kokeshi.js';
import { SLICES } from '../data/styles.js';
import { ping } from '../audio.js';
import { drawWorkshop, drawLathe } from '../render/workshop.js';
import { KOKESHI_GEOMETRY, lathePartLayout, partSliceRange, verticalKokeshiLayout } from '../render/geometry.js';
import { CARVE, DX_UNIT, sweepBlade } from '../data/carve.js';

const TOLERANCE=.02*CARVE.R0;
const HEAD_END=Math.round((SLICES-1)*KOKESHI_GEOMETRY.jointAt);

export default class CarvePhase {
  constructor(env){Object.assign(this,env)}
  enter(game,payload={}){
    this.game=game;this.pointer=null;this.spin=0;this.mode=payload?.part||'assemble';this.assembleTime=0;
    if(!this.game.profile){
      this.game.profile=new Float32Array(SLICES).fill(CARVE.R0);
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
      <div class="control-row carve-actions">
        <button class="ghost" data-action="retry">${part}をやり直す</button>
        <button class="secondary" data-action="next">色の線へ</button>
      </div>`;
    this.controls.querySelector('[data-action="retry"]').onclick=()=>this.resetCarving();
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
    if(this.pointer?.down) this.cut(dt);
    for(const p of this.particles){if(p.life>0){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=180*dt;}}
  }
  resetCarving(){
    this.pointer=null;
    const {start,end}=this.range();
    this.game.profile.fill(CARVE.R0,start,end+1);
    for(const p of this.particles) p.life=0;
    ping(310,.05,.018);
    this.toast(`${this.mode==='head'?'頭':'胴体'}を白木からやり直します`);
  }
  cut(dt){
    const {left,width}=this.layout();
    const {start,end}=this.range();
    const t=Math.max(0,Math.min(1,(this.pointer.x-left)/width));
    const x=(start+t*(end-start))*DX_UNIT;
    const target=Math.max(0,Math.min(CARVE.R0,Math.abs(this.pointer.y-this.layout().cy)/this.layout().maxRadius*CARVE.R0));
    const depth=target<this.pointer.depth?Math.max(target,this.pointer.depth-CARVE.MAX_PLUNGE*dt):target;
    sweepBlade(this.game.profile,this.pointer.bladeX,this.pointer.depth,x,depth,start,end);
    this.pointer.bladeX=x;this.pointer.depth=depth;
    this.spawn(this.pointer.x,this.layout().cy);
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
      const rCur=cur/CARVE.R0*L.maxRadius,rTar=tar/CARVE.R0*L.maxRadius;
      ctx.beginPath();ctx.moveTo(x-3,L.cy-rCur);ctx.lineTo(x+3,L.cy-rTar);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x-3,L.cy+rTar);ctx.lineTo(x+3,L.cy+rCur);ctx.stroke();
    }
    ctx.restore();

    drawTargetOutline(ctx,target,{...L,orientation:'horizontal',alpha:.95});

    if(this.pointer?.down){
      const bladeRadius=CARVE.RHO/CARVE.L*L.width;
      const side=this.pointer.side||-1;
      const bladeY=L.cy+side*(this.pointer.depth/CARVE.R0*L.maxRadius+bladeRadius);
      ctx.save();
      ctx.fillStyle='rgba(192,198,198,.78)';ctx.strokeStyle='rgba(255,249,237,.9)';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.arc(this.pointer.x,bladeY,bladeRadius,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(67,51,31,.72)';ctx.beginPath();ctx.arc(this.pointer.x,bladeY,Math.max(2,bladeRadius*.2),0,Math.PI*2);ctx.fill();
      ctx.restore();
    }

    this.drawHighlight(ctx,L,start,end);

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
      const L=this.layout(),{start,end}=this.range();
      const t=Math.max(0,Math.min(1,(e.x-L.left)/L.width));
      const c=Math.round(start+t*(end-start));
      this.pointer={down:true,x:e.x,y:e.y,side:e.y<L.cy?-1:1,bladeX:c*DX_UNIT,depth:this.game.profile[c]}; ping(260,.035,.015);
      if(this.game.settings.haptics && navigator.vibrate) navigator.vibrate(8);
    } else if(e.type==='pointermove' && this.pointer){
      this.pointer.x=e.x;this.pointer.y=e.y;this.pointer.side=e.y<this.layout().cy?-1:1;
    }
    else if(e.type==='pointerup'||e.type==='pointercancel'){if(this.pointer)this.pointer.down=false;}
  }
  exit(){
    let err=0;for(let i=0;i<SLICES;i++) err+=Math.abs(this.game.profile[i]-this.game.targetProfile[i]);
    const meanErr=err/SLICES;
    this.game.scores.shape=Math.max(0,Math.min(1,1-meanErr/(.15*CARVE.R0)));
    return {shape:this.game.scores.shape};
  }

  drawHighlight(ctx,L,start,end){
    ctx.save();ctx.lineWidth=3;ctx.lineCap='round';
    for(let i=start+1;i<end;i++){
      const slope=(this.game.profile[i+1]-this.game.profile[i-1])/(2*DX_UNIT);
      const intensity=1/(1+Math.abs(slope)*CARVE.HIGHLIGHT_K);
      if(intensity<.12) continue;
      const x0=L.left+(i-1-start)/(end-start)*L.width,x1=L.left+(i-start)/(end-start)*L.width;
      const y0=L.cy-this.game.profile[i-1]/CARVE.R0*L.maxRadius*.48;
      const y1=L.cy-this.game.profile[i]/CARVE.R0*L.maxRadius*.48;
      ctx.strokeStyle=`rgba(255,255,245,${.12+.72*intensity})`;
      ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
    }
    ctx.restore();
  }
}

function label(ctx,text,x,y){ctx.font='700 13px "Zen Kaku Gothic New"';ctx.fillStyle='#fff9ed';ctx.textAlign='center';ctx.fillText(text,x,y)}
