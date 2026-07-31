import { drawKokeshi, drawPartPreview } from '../render/kokeshi.js';
import { PARTS, TAB_LABELS, getPart } from '../data/parts.js';
import { ping } from '../audio.js';
import { KOKESHI_GEOMETRY, verticalKokeshiLayout } from '../render/geometry.js';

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
    const choices=PARTS[this.tab];
    const options=choices.map(p=>`<button class="part-icon ${this.game.parts[this.tab]===p.id?'active':''}" data-part="${p.id}" aria-label="${p.label}" aria-pressed="${this.game.parts[this.tab]===p.id}" title="${p.label}"><canvas width="72" height="52" aria-hidden="true"></canvas><span class="visually-hidden">${p.label}</span></button>`).join('');
    this.controls.innerHTML=`
      <div class="instruction">項目を切り替えて、顔や模様を選びましょう。</div>
      <div class="paint-picker">
        <div class="tabs" role="group" aria-label="絵付けする項目">${tabs}</div>
        <div class="part-icon-grid ${this.tab}" role="group" aria-label="${TAB_LABELS[this.tab]}の種類">${options}</div>
      </div>
      <div class="control-row" style="margin-top:8px"><button class="ghost" data-action="back">色の線に戻る</button><button class="secondary" data-action="finish">仕上げる</button></div>`;
    this.controls.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{this.tab=b.dataset.tab;this.renderControls();});
    this.controls.querySelectorAll('[data-part]').forEach((button,index)=>{
      const canvas=button.querySelector('canvas');
      drawPartPreview(canvas.getContext('2d'),this.tab,choices[index],canvas.width,canvas.height);
      button.onclick=()=>this.selectPart(button.dataset.part);
    });
    this.controls.querySelector('[data-action="back"]').onclick=()=>this.next('line',{part:'head'});
    this.controls.querySelector('[data-action="finish"]').onclick=()=>this.next('finish');
  }
  selectPart(id){this.game.parts[this.tab]=id;ping(440,.04,.018);this.renderControls();}
  update(){}
  render(ctx){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#5C4733';ctx.fillRect(0,0,w,h);
    const layout=verticalKokeshiLayout(w,h);
    drawKokeshi(ctx,this.game.profile,{...layout,orientation:'vertical',bands:this.game.bands,parts:this.game.parts,jointAt:KOKESHI_GEOMETRY.jointAt});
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
