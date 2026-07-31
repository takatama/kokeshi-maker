import { drawKokeshi, profileRadiusAt } from '../render/kokeshi.js';
import { ping } from '../audio.js';
import { drawWorkshop, drawLathe } from '../render/workshop.js';
import { lathePartLayout, partRange, partSliceRange } from '../render/geometry.js';

export default class LinePhase{
  constructor(env){Object.assign(this,env)}
  enter(game,payload={}){
    this.game=game;this.part=payload?.part||'body';this.spin=0;this.hold=null;this.selected=game.style.palette[0];this.renderControls();
  }
  range(){return partRange(this.part)}
  bandBelongsToPart(band){
    if(band.part) return band.part===this.part;
    const {start,end}=this.range();
    return this.part==='head'?band.t>=start&&band.t<end:band.t>=start&&band.t<=end;
  }
  partBands(bands){
    const {start,end}=this.range();
    return bands.filter(b=>this.bandBelongsToPart(b)).map(b=>({...b,t:(b.t-start)/(end-start),width:b.width/(end-start)}));
  }
  renderControls(){
    const swatches=this.game.style.palette.map((c,i)=>`<button class="swatch ${c===this.selected?'active':''}" data-color="${c}" style="background:${c}" aria-label="色 ${i+1}"></button>`).join('');
    this.controls.innerHTML=`
      <div class="instruction">色を選んで木の縁をタップ。長押しで太くなります。</div>
      <div class="control-row"><div class="palette">${swatches}</div></div>
      <div class="control-row line-actions" style="margin-top:9px">
        <button class="ghost" data-action="back">削りに戻る</button>
        <button class="ghost" data-action="undo" ${!this.partBands(this.game.bands).length?'disabled':''}>線を1本戻す</button>
        <button class="secondary" data-action="done">${this.part==='body'?'頭を削る':'できた'}</button>
      </div>`;
    this.controls.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{this.selected=b.dataset.color;this.renderControls();ping(420)});
    this.controls.querySelector('[data-action="undo"]').onclick=()=>{
      for(let i=this.game.bands.length-1;i>=0;i--) if(this.bandBelongsToPart(this.game.bands[i])){this.game.bands.splice(i,1);ping(210);this.renderControls();break}
    };
    this.controls.querySelector('[data-action="back"]').onclick=()=>this.next('carve',{part:this.part});
    this.controls.querySelector('[data-action="done"]').onclick=()=>this.part==='body'?this.next('carve',{part:'head'}):this.next('assemble',{part:'assemble'});
  }
  update(dt){this.spin+=dt*90}
  layout(){
    return lathePartLayout(this.canvas.clientWidth,this.canvas.clientHeight,this.part);
  }
  render(ctx){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight,L=this.layout();
    const {start,end}=partSliceRange(this.game.profile.length,this.part);
    const profile=this.game.profile.slice(start,end+1);
    ctx.clearRect(0,0,w,h);drawWorkshop(ctx,w,h);
    drawLathe(ctx,L);
    drawKokeshi(ctx,profile,{...L,orientation:'horizontal',bands:this.partBands(this.game.bands),spin:this.spin});
    ctx.save();ctx.globalAlpha=.15;
    drawKokeshi(ctx,profile,{...L,orientation:'horizontal',bands:this.partBands(this.game.style.bands),spin:this.spin});
    ctx.restore();
    if(this.hold){
      const t=Math.max(0,Math.min(1,(this.hold.x-L.left)/L.width));
      const x=L.left+t*L.width;
      const woodRadius=profileRadiusAt(profile,t,L.maxRadius);
      const held=Math.min(.6,(performance.now()-this.hold.start)/1000);
      const tipRadius=7+(held/.6)*8;
      const y=L.cy+this.hold.side*(woodRadius+tipRadius*.62);
      ctx.save();ctx.fillStyle=this.selected;ctx.strokeStyle='rgba(255,249,237,.78)';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.arc(x,y,tipRadius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();
    }
  }
  handlePointer(e){
    const L=this.layout();
    if(e.type==='pointerdown' && e.x>=L.left && e.x<=L.left+L.width && Math.abs(e.y-L.cy)<=L.maxRadius*1.3){this.hold={x:e.x,y:e.y,side:e.y<L.cy?-1:1,start:performance.now()};}
    else if(e.type==='pointermove'&&this.hold){this.hold.x=e.x;this.hold.y=e.y;this.hold.side=e.y<L.cy?-1:1;}
    else if((e.type==='pointerup'||e.type==='pointercancel')&&this.hold){
      const hold=Math.min(.6,(performance.now()-this.hold.start)/1000);
      const localT=Math.max(0,Math.min(1,(this.hold.x-L.left)/L.width));
      const {start,end}=this.range(),t=start+localT*(end-start);
      const width=(.008+(hold/.6)*.022)*(end-start);
      this.game.bands.push({t,width,color:this.selected,part:this.part});ping(330,.05,.02);this.hold=null;this.renderControls();
    }
  }
  exit(){
    let total=0;
    for(const target of this.game.style.bands){
      let best=0;
      for(const b of this.game.bands){
        if(b.color!==target.color)continue;
        const d=Math.abs(b.t-target.t);
        const score=d<=.03?1:d>=.10?0:1-(d-.03)/.07;
        best=Math.max(best,score);
      }
      total+=best;
    }
    this.game.scores.line=this.game.style.bands.length?total/this.game.style.bands.length:1;
    return {line:this.game.scores.line};
  }
}
