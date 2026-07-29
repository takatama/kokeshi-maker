import { drawKokeshi } from './kokeshi.js';
import { KOKESHI_GEOMETRY, verticalKokeshiLayout } from './geometry.js';

export function buildShareCanvas(game){
  const c=document.createElement('canvas');c.width=1080;c.height=1350;const ctx=c.getContext('2d');
  ctx.fillStyle='#5C4733';ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle='#43331F';ctx.fillRect(0,1060,c.width,290);
  ctx.fillStyle='#F6EBD2';roundRect(ctx,70,70,940,1180,46);ctx.fill();

  ctx.fillStyle='#2B2724';ctx.textAlign='center';
  ctx.font='64px "Zen Antique", serif';ctx.fillText(game.creative?'創作こけし':game.style.name,540,165);
  ctx.font='700 30px "Zen Kaku Gothic New", sans-serif';ctx.fillText(game.style.origin,540,215);

  const layout=verticalKokeshiLayout(c.width,c.height,{cx:540,cy:580,maxLength:700,widthRatio:.115,heightRatio:.52});
  drawKokeshi(ctx,game.profile,{...layout,orientation:'vertical',bands:game.bands,parts:game.parts,glossProgress:1,jointAt:KOKESHI_GEOMETRY.jointAt});

  const score=(game.scores.shape+game.scores.line+game.scores.style)/3;
  const stars=Math.max(1,Math.round(score*5));
  ctx.fillStyle='#C7302B';ctx.font='700 50px "Zen Kaku Gothic New"';ctx.fillText(`らしさ ${'★'.repeat(stars)}${'☆'.repeat(5-stars)}`,540,980);
  ctx.fillStyle='#2B2724';ctx.font='700 31px "Zen Kaku Gothic New"';ctx.fillText(commentFor(game),540,1040);

  ctx.fillStyle='#4E7A4A';ctx.font='700 28px "Zen Kaku Gothic New"';
  ctx.fillText(`#こけしメーカー #${game.creative?'創作こけし':game.style.name}`,540,1155);
  ctx.fillStyle='#5C4733';ctx.font='24px "Zen Kaku Gothic New"';ctx.fillText('削り方や模様の組み合わせで、同じ系統でも表情が変わります。',540,1205);
  return c;
}

export async function shareResult(game){
  const canvas=buildShareCanvas(game);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  const file=new File([blob],'kokeshi.png',{type:'image/png'});
  if(navigator.canShare?.({files:[file]})){
    await navigator.share({files:[file],text:'#こけしメーカー'});
    return 'shared';
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='kokeshi.png';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  return 'downloaded';
}

export function commentFor(game){
  const s=game.scores;
  if(s.shape>=s.line && s.shape>=s.style) return '削りの形がいい。輪郭に個性が出ています';
  if(s.line>=s.style) return '色の線がいい。帯のリズムが効いています';
  return '絵付けがいい。系統らしい表情が出ています';
}

function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
