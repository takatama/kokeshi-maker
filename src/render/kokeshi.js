import { getPart } from '../data/parts.js';
import { CARVE } from '../data/carve.js';

function makeOutline(profile, cx, cy, length, maxRadius, orientation='vertical') {
  const path = new Path2D();
  const n = profile.length;
  if (orientation === 'vertical') {
    for (let i=0;i<n;i++) {
      const t=i/(n-1), y=cy-length/2+t*length, r=profile[i]/CARVE.R0*maxRadius;
      if (i===0) path.moveTo(cx-r,y); else path.lineTo(cx-r,y);
    }
    for (let i=n-1;i>=0;i--) {
      const t=i/(n-1), y=cy-length/2+t*length, r=profile[i]/CARVE.R0*maxRadius;
      path.lineTo(cx+r,y);
    }
  } else {
    for (let i=0;i<n;i++) {
      const t=i/(n-1), x=cx-length/2+t*length, r=profile[i]/CARVE.R0*maxRadius;
      if (i===0) path.moveTo(x,cy-r); else path.lineTo(x,cy-r);
    }
    for (let i=n-1;i>=0;i--) {
      const t=i/(n-1), x=cx-length/2+t*length, r=profile[i]/CARVE.R0*maxRadius;
      path.lineTo(x,cy+r);
    }
  }
  path.closePath();
  return path;
}

function woodFill(ctx, box, spin=0) {
  const g = ctx.createLinearGradient(box.x,box.y,box.x+box.w,box.y+box.h);
  g.addColorStop(0,'#f5ead1'); g.addColorStop(.48,'#efe3c8'); g.addColorStop(1,'#dcc8a4');
  ctx.fillStyle=g;
  ctx.fill();
  ctx.save();
  ctx.globalAlpha=.13;
  ctx.strokeStyle='#8d6f4b';
  ctx.lineWidth=1;
  const step=13;
  for(let x=box.x-40+(spin%step);x<box.x+box.w+40;x+=step){
    ctx.beginPath();ctx.moveTo(x,box.y);ctx.lineTo(x+10,box.y+box.h);ctx.stroke();
  }
  ctx.restore();
}

function drawBands(ctx, outline, bands, cx, cy, length, maxRadius, orientation) {
  if (!bands?.length) return;
  ctx.save(); ctx.clip(outline);
  for (const band of bands) {
    ctx.fillStyle = band.color;
    if (orientation === 'vertical') {
      const y = cy - length/2 + band.t*length;
      const h = Math.max(2, band.width*length);
      ctx.fillRect(cx-maxRadius*1.15, y-h/2, maxRadius*2.3, h);
    } else {
      const x = cx - length/2 + band.t*length;
      const w = Math.max(2, band.width*length);
      ctx.fillRect(x-w/2, cy-maxRadius*1.15, w, maxRadius*2.3);
    }
  }
  ctx.restore();
}

function headGeometry(profile, cx, cy, length, maxRadius) {
  let maxR=0;
  const limit=Math.floor(profile.length*.24);
  for(let i=0;i<=limit;i++) if(profile[i]>maxR) maxR=profile[i];
  // 削りが浅く平らな頭でも、顔が最上部へ寄らないよう頭部の中央を基準にする。
  const faceCenterT=.13;
  return {
    cx,
    cy: cy-length/2+faceCenterT*length,
    r: Math.max(10,maxR/CARVE.R0*maxRadius),
  };
}

function drawEyes(ctx, part, h) {
  const y=h.cy+h.r*.05, gap=h.r*.34, w=h.r*.28;
  ctx.strokeStyle='#2B2724';ctx.fillStyle='#2B2724';ctx.lineCap='round';ctx.lineWidth=Math.max(1.5,h.r*.035);
  const eye=(x,side)=>{
    ctx.beginPath();
    if(part.kind.startsWith('shojo')){
      const rx=h.r*.13,ry=h.r*.18;
      ctx.save();ctx.translate(x,y);ctx.scale(1,1.12);
      ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='#4b302b';ctx.beginPath();ctx.ellipse(0,ry*.12,rx*.64,ry*.72,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();
      if(part.kind==='shojo-double'){
        ctx.arc(-rx*.27,-ry*.24,rx*.22,0,Math.PI*2);
        ctx.arc(rx*.24,-ry*.14,rx*.17,0,Math.PI*2);
        ctx.arc(-rx*.02,ry*.30,rx*.10,0,Math.PI*2);
      }else if(part.kind==='shojo-tear'){
        ctx.ellipse(-rx*.17,-ry*.05,rx*.24,ry*.40,-.15,0,Math.PI*2);
        ctx.arc(rx*.28,ry*.29,rx*.10,0,Math.PI*2);
      }else{
        ctx.arc(-rx*.2,-ry*.2,rx*.25,0,Math.PI*2);
        ctx.arc(rx*.28,ry*.24,rx*.12,0,Math.PI*2);
      }
      ctx.fill();
      ctx.restore();
      ctx.beginPath();ctx.moveTo(x-side*rx*.72,y-ry*.92);ctx.lineTo(x-side*rx*1.12,y-ry*1.12);ctx.stroke();
      return;
    }
    if(part.kind==='maru'){ctx.arc(x,y,h.r*.055,0,Math.PI*2);ctx.fill();return;}
    if(part.kind==='smile'){ctx.arc(x,y+h.r*.02,w*.55,Math.PI*1.08,Math.PI*1.92);ctx.stroke();return;}
    if(part.kind==='fushi'){ctx.moveTo(x-w/2,y-h.r*.01);ctx.quadraticCurveTo(x,y+h.r*.08,x+w/2,y-h.r*.01);ctx.stroke();return;}
    if(part.kind==='kirenaga'){ctx.moveTo(x-w*.65,y);ctx.quadraticCurveTo(x,y-h.r*.07,x+w*.7,y-h.r*.02);ctx.stroke();return;}
    if(part.kind==='straight'){ctx.moveTo(x-w*.58,y);ctx.lineTo(x+w*.58,y);ctx.stroke();return;}
    ctx.moveTo(x-w/2,y);ctx.quadraticCurveTo(x,y-h.r*.08,x+w/2,y);ctx.stroke();
    if(part.kind==='futae'){ctx.beginPath();ctx.moveTo(x-w*.42,y-h.r*.09);ctx.quadraticCurveTo(x,y-h.r*.14,x+w*.42,y-h.r*.09);ctx.stroke();}
    if(part.kind==='hitomi' || part.kind==='hitomi-large'){
      const pupilRadius=part.kind==='hitomi-large'?h.r*.072:h.r*.045;
      ctx.fillStyle='#2B2724';ctx.beginPath();ctx.arc(x,y-h.r*.005,pupilRadius,0,Math.PI*2);ctx.fill();
    }
  };
  eye(h.cx-gap, -1); eye(h.cx+gap,1);
}

function drawNose(ctx, part, h) {
  const x=h.cx,y=h.cy+h.r*.27;
  ctx.strokeStyle='#2B2724';ctx.fillStyle='#C7302B';ctx.lineCap='round';ctx.lineWidth=Math.max(1.4,h.r*.03);
  if(part.kind==='dot'){ctx.fillStyle='#2B2724';ctx.beginPath();ctx.arc(x,y-h.r*.02,h.r*.025,0,Math.PI*2);ctx.fill();}
  else if(part.kind==='he'){ctx.beginPath();ctx.moveTo(x-h.r*.07,y);ctx.lineTo(x,y-h.r*.06);ctx.lineTo(x+h.r*.07,y);ctx.stroke();}
  else if(part.kind==='u' || part.kind==='u-epsilon'){ctx.beginPath();ctx.arc(x,y-h.r*.065,h.r*.065,0,Math.PI);ctx.stroke();}
  else {ctx.beginPath();ctx.moveTo(x,y-h.r*.08);ctx.lineTo(x-h.r*.045,y+h.r*.02);ctx.moveTo(x,y-h.r*.08);ctx.lineTo(x+h.r*.045,y+h.r*.02);ctx.stroke();}
  ctx.strokeStyle='#C7302B';
  ctx.beginPath();
  if(part.kind==='ochobo') ctx.arc(x,y+h.r*.18,h.r*.05,0,Math.PI*2);
  else if(part.kind==='u-epsilon'){
    const mouthX=x-h.r*.075, mouthY=y+h.r*.18, mouthW=h.r*.075, mouthH=h.r*.045;
    ctx.moveTo(mouthX+mouthW,mouthY-mouthH);
    ctx.bezierCurveTo(mouthX-mouthW*.65,mouthY-mouthH*1.15,mouthX-mouthW,mouthY-mouthH*.35,mouthX+mouthW*.18,mouthY);
    ctx.bezierCurveTo(mouthX-mouthW,mouthY+mouthH*.35,mouthX-mouthW*.65,mouthY+mouthH*1.15,mouthX+mouthW,mouthY+mouthH);
  }
  else {ctx.moveTo(x-h.r*.06,y+h.r*.16);ctx.quadraticCurveTo(x,y+h.r*.2,x+h.r*.06,y+h.r*.16);}
  ctx.stroke();
}

function drawHair(ctx, part, h) {
  if(part.kind==='none') return;
  ctx.strokeStyle='#2B2724';ctx.fillStyle='#2B2724';ctx.lineWidth=Math.max(1.5,h.r*.035);ctx.lineCap='round';
  if(part.kind==='yajiro'){
    ctx.fillStyle='#C7302B';ctx.beginPath();ctx.ellipse(h.cx,h.cy-h.r*.63,h.r*.72,h.r*.22,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#4E7A4A';ctx.fillRect(h.cx-h.r*.5,h.cy-h.r*.7,h.r,h.r*.05);
  } else if(part.kind==='togatta'){
    for(let i=-4;i<=4;i++){ctx.beginPath();ctx.moveTo(h.cx+i*h.r*.12,h.cy-h.r*.55);ctx.lineTo(h.cx+i*h.r*.08,h.cy-h.r*.22);ctx.stroke();}
  } else if(part.kind==='butterfly'){
    ctx.fillStyle='#C7302B';ctx.beginPath();ctx.ellipse(h.cx+h.r*.52,h.cy-h.r*.48,h.r*.12,h.r*.08,-.5,0,Math.PI*2);ctx.ellipse(h.cx+h.r*.67,h.cy-h.r*.5,h.r*.12,h.r*.08,.5,0,Math.PI*2);ctx.fill();
  } else {
    // 鳴子こけしらしい、額の前髪とこめかみから下がる「鬢」を一組で描く。
    const bangOuter=h.r*.60;
    const templeOffset=h.r*.78;
    ctx.fillStyle='#2B2724';
    ctx.beginPath();
    ctx.moveTo(h.cx-bangOuter,h.cy-h.r*.44);
    ctx.quadraticCurveTo(h.cx-h.r*.30,h.cy-h.r*.72,h.cx,h.cy-h.r*.62);
    ctx.quadraticCurveTo(h.cx+h.r*.30,h.cy-h.r*.72,h.cx+bangOuter,h.cy-h.r*.44);
    ctx.lineTo(h.cx+h.r*.34,h.cy-h.r*.25);
    ctx.lineTo(h.cx+h.r*.12,h.cy-h.r*.40);
    ctx.lineTo(h.cx,h.cy-h.r*.24);
    ctx.lineTo(h.cx-h.r*.12,h.cy-h.r*.41);
    ctx.lineTo(h.cx-h.r*.35,h.cy-h.r*.24);
    ctx.closePath();ctx.fill();
    for(const side of [-1,1]){
      const x=h.cx+side*templeOffset;
      ctx.beginPath();
      ctx.moveTo(x-side*h.r*.10,h.cy-h.r*.30);
      ctx.quadraticCurveTo(x+side*h.r*.02,h.cy+h.r*.04,x,h.cy+h.r*.40);
      ctx.lineTo(x-side*h.r*.10,h.cy+h.r*.29);
      ctx.lineTo(x-side*h.r*.18,h.cy+h.r*.42);
      ctx.lineTo(x-side*h.r*.22,h.cy-h.r*.24);
      ctx.closePath();ctx.fill();
      ctx.fillStyle='#C7302B';
      ctx.beginPath();ctx.ellipse(x-side*h.r*.02,h.cy-h.r*.39,h.r*.12,h.r*.045,-side*.35,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.ellipse(x-side*h.r*.01,h.cy-h.r*.50,h.r*.09,h.r*.04,-side*.25,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#2B2724';
    }
  }
}

export function drawPartPreview(ctx, category, part, width, height) {
  ctx.clearRect(0,0,width,height);
  const h={cx:width/2,cy:height*.48,r:Math.min(width*.48,height*.49)};
  ctx.save();
  if(part.kind==='none'){
    ctx.strokeStyle='rgba(43,39,36,.38)';ctx.lineWidth=2;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(width*.32,height*.72);ctx.lineTo(width*.68,height*.28);ctx.stroke();
  }
  else if(category==='eyes') drawEyes(ctx,part,h);
  else if(category==='nose') drawNose(ctx,part,{...h,cy:height*.18});
  else if(category==='hair') drawHair(ctx,part,h);
  else drawBody(ctx,part,width/2,height*.05,height*.72,Math.min(width*.45,height*.42));
  ctx.restore();
}

function flower(ctx,x,y,r,petals,color='#C7302B',inner='#4E7A4A'){
  ctx.save();ctx.translate(x,y);ctx.fillStyle=color;
  for(let i=0;i<petals;i++){ctx.rotate(Math.PI*2/petals);ctx.beginPath();ctx.ellipse(0,-r*.65,r*.25,r*.55,0,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle=inner;ctx.beginPath();ctx.arc(0,0,r*.18,0,Math.PI*2);ctx.fill();ctx.restore();
}

function cherryBlossom(ctx,x,y,r){
  ctx.save();ctx.translate(x,y);ctx.fillStyle='#D95B67';
  for(let i=0;i<5;i++){
    ctx.rotate(Math.PI*2/5);
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.bezierCurveTo(r*.12,-r*.16,r*.42,-r*.42,r*.34,-r*.72);
    ctx.bezierCurveTo(r*.30,-r*.94,r*.08,-r*.82,0,-r*.68);
    ctx.bezierCurveTo(-r*.08,-r*.82,-r*.30,-r*.94,-r*.34,-r*.72);
    ctx.bezierCurveTo(-r*.42,-r*.42,-r*.12,-r*.16,0,0);
    ctx.fill();
  }
  ctx.fillStyle='#C9A227';ctx.beginPath();ctx.arc(0,0,r*.13,0,Math.PI*2);ctx.fill();ctx.restore();
}

function mapleLeaf(ctx,x,y,r){
  const points=[
    [0,-1], [.12,-.48], [.38,-.66], [.29,-.22], [.82,-.42],
    [.50,.01], [.72,.14], [.22,.23], [.27,.66], [0,.48],
    [-.27,.66], [-.22,.23], [-.72,.14], [-.50,.01], [-.82,-.42],
    [-.29,-.22], [-.38,-.66], [-.12,-.48],
  ];
  ctx.save();ctx.translate(x,y);ctx.fillStyle='#B94A32';ctx.beginPath();
  points.forEach(([px,py],i)=>i?ctx.lineTo(px*r,py*r):ctx.moveTo(px*r,py*r));
  ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(113,55,34,.8)';ctx.lineWidth=Math.max(.8,r*.035);ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(0,r*1.05);ctx.lineTo(0,-r*.82);
  ctx.moveTo(0,-r*.05);ctx.lineTo(r*.64,-r*.31);
  ctx.moveTo(0,-r*.05);ctx.lineTo(-r*.64,-r*.31);
  ctx.moveTo(0,r*.16);ctx.lineTo(r*.48,r*.10);
  ctx.moveTo(0,r*.16);ctx.lineTo(-r*.48,r*.10);
  ctx.stroke();
  ctx.restore();
}

function drawBody(ctx, part, cx, cy, length, maxRadius) {
  if(part.kind==='none') return;
  const y=cy+length*.17;
  if(part.kind==='kaede'){
    mapleLeaf(ctx,cx,y,maxRadius*.4);
    return;
  }
  if(part.kind==='sakura') cherryBlossom(ctx,cx,y,maxRadius*.34);
  else if(part.kind==='ume') flower(ctx,cx,y,maxRadius*.29,5,'#C7302B','#C9A227');
  else flower(ctx,cx,y,maxRadius*.28,8);
  if(part.kind==='kasanekiku'){flower(ctx,cx,y+maxRadius*.25,maxRadius*.2,8,'#4E7A4A','#C7302B');}
  ctx.strokeStyle='#4E7A4A';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,y+maxRadius*.18);ctx.quadraticCurveTo(cx-maxRadius*.25,y+maxRadius*.55,cx-maxRadius*.08,y+maxRadius*.85);ctx.stroke();
}

export function drawKokeshi(ctx, profile, opts={}) {
  const {
    cx=0,cy=0,length=300,maxRadius=65,orientation='vertical',
    bands=[],parts=null,spin=0,glossProgress=0,alpha=1,jointAt=null,
  }=opts;
  const outline=makeOutline(profile,cx,cy,length,maxRadius,orientation);
  const box=orientation==='vertical'
    ? {x:cx-maxRadius,y:cy-length/2,w:maxRadius*2,h:length}
    : {x:cx-length/2,y:cy-maxRadius,w:length,h:maxRadius*2};

  ctx.save();ctx.globalAlpha*=alpha;
  ctx.save();ctx.beginPath();ctx.clip(outline);ctx.restore();
  ctx.save();ctx.beginPath();ctx.clip(outline);ctx.restore();

  ctx.save();
  ctx.shadowColor='rgba(22,15,10,.28)';ctx.shadowBlur=16;ctx.shadowOffsetY=7;
  ctx.beginPath();
  ctx.fillStyle='#EFE3C8';
  ctx.fill(outline);
  ctx.restore();

  ctx.save();ctx.beginPath();ctx.clip(outline);
  const g=ctx.createLinearGradient(box.x,box.y,box.x+box.w,box.y+box.h);
  g.addColorStop(0,'#f7edd7');g.addColorStop(.55,'#efe3c8');g.addColorStop(1,'#dbc49f');
  ctx.fillStyle=g;ctx.fillRect(box.x,box.y,box.w,box.h);
  ctx.globalAlpha=.13;ctx.strokeStyle='#977755';ctx.lineWidth=1;
  const step=13;
  if(orientation==='vertical'){
    for(let x=box.x-30+(spin%step);x<box.x+box.w+30;x+=step){ctx.beginPath();ctx.moveTo(x,box.y);ctx.lineTo(x+8,box.y+box.h);ctx.stroke();}
  }else{
    for(let y=box.y-30+(spin%step);y<box.y+box.h+30;y+=step){ctx.beginPath();ctx.moveTo(box.x,y);ctx.lineTo(box.x+box.w,y+8);ctx.stroke();}
  }
  ctx.restore();

  drawBands(ctx,outline,bands,cx,cy,length,maxRadius,orientation);

  if(parts && orientation==='vertical'){
    const h=headGeometry(profile,cx,cy,length,maxRadius);
    drawHair(ctx,getPart('hair',parts.hair),h);
    drawEyes(ctx,getPart('eyes',parts.eyes),h);
    drawNose(ctx,getPart('nose',parts.nose),h);
    drawBody(ctx,getPart('body',parts.body),cx,cy,length,maxRadius);
  }

  if(glossProgress>0){
    ctx.save();ctx.clip(outline);
    const p=Math.max(0,Math.min(1,glossProgress));
    if(orientation==='vertical'){
      const y0=box.y, yh=box.h*p;
      const gg=ctx.createLinearGradient(box.x,box.y,box.x+box.w,box.y);
      gg.addColorStop(0,'rgba(247,217,138,.03)');
      gg.addColorStop(.45,'rgba(255,255,255,.22)');
      gg.addColorStop(.62,'rgba(247,217,138,.12)');
      gg.addColorStop(1,'rgba(255,255,255,.03)');
      ctx.fillStyle=gg;ctx.fillRect(box.x,y0,box.w,yh);
      ctx.globalAlpha=.32;ctx.fillStyle='#F7D98A';ctx.fillRect(box.x,y0,box.w,yh);
    } else {
      ctx.globalAlpha=.18;ctx.fillStyle='#F7D98A';ctx.fillRect(box.x,box.y,box.w*p,box.h);
    }
    ctx.restore();
  }

  if(jointAt!==null){
    const t=Math.max(0,Math.min(1,jointAt));
    const r=profileRadiusAt(profile,t,maxRadius);
    ctx.save();
    ctx.strokeStyle='rgba(73,54,35,.28)';
    ctx.lineWidth=Math.max(.65,Math.min(1,maxRadius*.014));
    ctx.beginPath();
    if(orientation==='vertical'){
      const y=cy-length/2+t*length;
      ctx.moveTo(cx-r*.94,y);ctx.lineTo(cx+r*.94,y);
    }else{
      const x=cx-length/2+t*length;
      ctx.moveTo(x,cy-r*.94);ctx.lineTo(x,cy+r*.94);
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle='rgba(73,54,35,.42)';ctx.lineWidth=1.2;ctx.stroke(outline);
  ctx.restore();
  return {outline,box};
}

export function drawTargetOutline(ctx, profile, opts={}) {
  const {cx=0,cy=0,length=300,maxRadius=65,orientation='horizontal',color='#7BA96C',alpha=1}=opts;
  const path=makeOutline(profile,cx,cy,length,maxRadius,orientation);
  ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke(path);ctx.restore();
}

export function profileRadiusAt(profile, t, maxRadius) {
  const i=Math.max(0,Math.min(profile.length-1,Math.round(t*(profile.length-1))));
  return profile[i]/CARVE.R0*maxRadius;
}
