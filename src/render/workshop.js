export function drawWorkshop(ctx,w,h){
  ctx.fillStyle='#5C4733';ctx.fillRect(0,0,w,h);
  const g=ctx.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'rgba(255,255,255,.035)');
  g.addColorStop(1,'rgba(30,20,12,.23)');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='rgba(67,51,31,.7)';ctx.fillRect(0,h*.62,w,h*.38);
  ctx.strokeStyle='rgba(239,227,200,.08)';ctx.lineWidth=1;
  for(let y=h*.64;y<h;y+=22){
    ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y+4);ctx.stroke();
  }
}

export function drawLathe(ctx,L){
  const x0=L.left-34,x1=L.left+L.width+34,y=L.cy;
  ctx.fillStyle='#33281b';ctx.fillRect(x0,y+L.maxRadius+20,x1-x0,15);
  ctx.fillStyle='#2B2724';ctx.beginPath();ctx.moveTo(x0,y-52);ctx.lineTo(L.left-5,y-35);ctx.lineTo(L.left-5,y+35);ctx.lineTo(x0,y+52);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(x1,y-34);ctx.lineTo(L.left+L.width+4,y-20);ctx.lineTo(L.left+L.width+4,y+20);ctx.lineTo(x1,y+34);ctx.closePath();ctx.fill();
}
