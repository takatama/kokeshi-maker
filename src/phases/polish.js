import { drawKokeshi } from '../render/kokeshi.js';
import { ping } from '../audio.js';
import { drawWorkshop, drawLathe } from '../render/workshop.js';
import { lathePartLayout, partSliceRange } from '../render/geometry.js';
import { DX_UNIT, sweepPolish } from '../data/carve.js';

export default class PolishPhase{
  constructor(env){Object.assign(this,env)}
  enter(game,payload={}){
    this.game=game;this.part=payload.part||'body';this.pointer=null;this.spin=0;this.renderControls();
  }
  range(){return partSliceRange(this.game.profile.length,this.part)}
  renderControls(){
    const part=this.part==='head'?'頭':'胴体';
    this.controls.innerHTML=`<div class="instruction">指で${part}を往復して、刃跡を磨きます。</div>
      <div class="control-row"><button class="secondary" data-action="done">色の線へ</button></div>`;
    this.controls.querySelector('[data-action="done"]').onclick=()=>this.next('line',{part:this.part});
  }
  layout(){return lathePartLayout(this.canvas.clientWidth,this.canvas.clientHeight,this.part)}
  update(dt){
    this.spin+=dt*90;
    if(!this.pointer?.down)return;
    const L=this.layout(),{start,end}=this.range();
    const t=Math.max(0,Math.min(1,(this.pointer.x-L.left)/L.width));
    const x=(start+t*(end-start))*DX_UNIT;
    sweepPolish(this.game.profile,this.pointer.lastX,x,start,end);
    this.pointer.lastX=x;
  }
  render(ctx){
    const L=this.layout(),{start,end}=this.range();
    ctx.clearRect(0,0,this.canvas.clientWidth,this.canvas.clientHeight);
    drawWorkshop(ctx,this.canvas.clientWidth,this.canvas.clientHeight);drawLathe(ctx,L);
    drawKokeshi(ctx,this.game.profile.slice(start,end+1),{...L,orientation:'horizontal',spin:this.spin});
  }
  handlePointer(e){
    if(e.type==='pointerdown'){
      const L=this.layout(),{start,end}=this.range();
      const t=Math.max(0,Math.min(1,(e.x-L.left)/L.width));
      this.pointer={down:true,x:e.x,lastX:(start+t*(end-start))*DX_UNIT};ping(300,.035,.012);
    }else if(e.type==='pointermove'&&this.pointer)this.pointer.x=e.x;
    else if((e.type==='pointerup'||e.type==='pointercancel')&&this.pointer)this.pointer.down=false;
  }
}
