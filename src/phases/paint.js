import { drawKokeshi } from '../render/kokeshi.js';
import { PARTS, TAB_LABELS, getPart } from '../data/parts.js';
import { ping } from '../audio.js';

export default class PaintPhase{
  constructor(env){Object.assign(this,env)}
  enter(game){
    this.game=game;this.tab='eyes';
    if(!game.parts.eyes){
      game.parts={eyes:PARTS.eyes[0].id,nose:PARTS.nose[0].id,hair:PARTS.hair[0].id,body:PARTS.body[0].id};
    }
    this.renderControls();
  }
  renderControls(){
    const tabs=Object.keys(TAB_LABELS).map(k=>`<button class="tab ${k===this.tab?'active':''}" data-tab="${k}" aria-pressed="${k===this.tab}">${TAB_LABELS[k]}</button>`).join('');
    const options=PARTS[this.tab].map(p=>`<option value="${p.id}" ${this.game.parts[this.tab]===p.id?'selected':''}>${p.label}</option>`).join('');
    const selectedIndex=PARTS[this.tab].findIndex(p=>p.id===this.game.parts[this.tab]);
    this.controls.innerHTML=`
      <div class="instruction">項目を切り替えて、顔や模様を選びましょう。</div>
      <div class="paint-picker">
        <div class="tabs" role="group" aria-label="絵付けする項目">${tabs}</div>
        <div class="part-select-row">
          <button class="part-step" data-step="-1" aria-label="前の${TAB_LABELS[this.tab]}">‹</button>
          <label class="part-select-wrap"><span>${TAB_LABELS[this.tab]}の種類</span><select class="part-select" aria-label="${TAB_LABELS[this.tab]}の種類">${options}</select></label>
          <button class="part-step" data-step="1" aria-label="次の${TAB_LABELS[this.tab]}">›</button>
        </div>
        <div class="choice-count" aria-hidden="true">${selectedIndex+1} / ${PARTS[this.tab].length}</div>
      </div>
      <div class="control-row" style="margin-top:8px"><button class="secondary" data-action="finish">仕上げる</button></div>`;
    this.controls.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{this.tab=b.dataset.tab;this.renderControls();});
    const select=this.controls.querySelector('.part-select');
    select.onchange=()=>this.selectPart(select.value);
    this.controls.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
      const choices=PARTS[this.tab],current=choices.findIndex(p=>p.id===this.game.parts[this.tab]);
      this.selectPart(choices[(current+Number(b.dataset.step)+choices.length)%choices.length].id);
    });
    this.controls.querySelector('[data-action="finish"]').onclick=()=>this.next('finish');
  }
  selectPart(id){this.game.parts[this.tab]=id;ping(440,.04,.018);this.renderControls();}
  update(){}
  render(ctx){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#5C4733';ctx.fillRect(0,0,w,h);
    const length=Math.min(h*.64,430),maxRadius=Math.min(w*.155,78),cx=w/2,cy=h*.42;
    drawKokeshi(ctx,this.game.profile,{cx,cy,length,maxRadius,orientation:'vertical',bands:this.game.bands,parts:this.game.parts,jointAt:.26});
  }
  handlePointer(){}
  exit(){
    let matches=0;
    for(const category of ['eyes','nose','hair','body']) if(getPart(category,this.game.parts[category]).affinity===this.game.styleId) matches++;
    this.game.scores.style=matches/4;
    this.game.creative=this.game.scores.style<.5;
    return {style:this.game.scores.style};
  }
}
