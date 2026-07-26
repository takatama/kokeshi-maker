import { drawKokeshi } from '../render/kokeshi.js';
import { shareResult, commentFor } from '../render/share.js';
import { ping } from '../audio.js';

export default class FinishPhase{
  constructor(env){Object.assign(this,env)}
  drawPreview(ctx,profile,style){
    const sampleParts={
      naruko:{eyes:'eyes-hitoe',nose:'nose-ware',hair:'hair-naruko',body:'body-kiku'},
      togatta:{eyes:'eyes-futae',nose:'nose-dot',hair:'hair-togatta',body:'body-ume'},
      yajiro:{eyes:'eyes-kirenaga',nose:'nose-he',hair:'hair-yajiro',body:'body-kaede'},
    };
    ctx.clearRect(0,0,84,132);
    drawKokeshi(ctx,profile,{cx:42,cy:66,length:120,maxRadius:22,orientation:'vertical',bands:style.bands,parts:sampleParts[style.id],glossProgress:1,jointAt:.26});
  }
  enter(game){this.game=game;this.elapsed=0;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.shown=false;this.controls.innerHTML='';}
  update(dt){
    this.elapsed+=dt;
    if(!this.shown && this.elapsed>(this.reduced?.2:1.28)){this.shown=true;this.showCard();ping(520,.08,.025);}
  }
  render(ctx){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#5C4733';ctx.fillRect(0,0,w,h);
    const p=this.reduced?1:Math.max(0,Math.min(1,this.elapsed/1));
    drawKokeshi(ctx,this.game.profile,{cx:w/2,cy:h*.42,length:Math.min(h*.64,430),maxRadius:Math.min(w*.155,78),orientation:'vertical',bands:this.game.bands,parts:this.game.parts,glossProgress:p,jointAt:.26});
    if(!this.reduced && this.elapsed<1.05){
      const y=-80+p*(h+160);ctx.save();ctx.translate(w/2,y);ctx.rotate(-.1);
      ctx.fillStyle='rgba(246,235,210,.92)';ctx.fillRect(-w*.42,-36,w*.84,72);
      ctx.strokeStyle='rgba(92,71,51,.25)';for(let i=-w*.4;i<w*.4;i+=18){ctx.beginPath();ctx.moveTo(i,-32);ctx.lineTo(i+7,32);ctx.stroke();}
      ctx.restore();
    }
  }
  showCard(){
    const avg=(this.game.scores.shape+this.game.scores.line+this.game.scores.style)/3;
    const stars=Math.max(1,Math.round(avg*5));
    const title=this.game.creative?'創作こけし':this.game.style.name;
    this.screen.innerHTML=`<div class="result-card">
      <h2>${title}</h2>
      <canvas class="result-preview" width="360" height="270" aria-label="完成したこけし"></canvas>
      <div class="stars" aria-label="${stars} / 5">${'★'.repeat(stars)}${'☆'.repeat(5-stars)}</div>
      <p><strong>${commentFor(this.game)}</strong></p>
      <p class="fact">削り方や模様の組み合わせで、同じ系統でも表情が変わります。</p>
      <p class="tags">#こけしメーカー #${title}</p>
      <div class="result-actions"><button class="ghost" data-action="again">もう一度</button><button class="secondary" data-action="share">画像を共有</button></div>
    </div>`;
    const preview=this.screen.querySelector('.result-preview');
    const pc=preview.getContext('2d');
    pc.clearRect(0,0,preview.width,preview.height);
    drawKokeshi(pc,this.game.profile,{cx:180,cy:135,length:260,maxRadius:43,orientation:'vertical',bands:this.game.bands,parts:this.game.parts,glossProgress:1,jointAt:.26});
    this.screen.querySelector('[data-action="again"]').onclick=()=>this.next('styleSelect');
    this.screen.querySelector('[data-action="share"]').onclick=async()=>{
      try{const mode=await shareResult(this.game);this.toast(mode==='shared'?'共有シートを開きました':'PNGを保存しました');}
      catch(e){if(e?.name!=='AbortError')this.toast('共有できませんでした');}
    };
  }
  handlePointer(){}
  exit(){this.screen.innerHTML='';return{}}
}
