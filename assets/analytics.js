const metrics=JSON.parse(document.getElementById('metrics-data').textContent), $=id=>document.getElementById(id), canvas=$('trend'), ctx=canvas.getContext('2d'); let active=0, selected=-1, positions=[];
const fmt=(v,d=0)=>new Intl.NumberFormat('es-ES',{maximumFractionDigits:d,minimumFractionDigits:0}).format(v);
function select(i){selected=i;const m=metrics[active];$('chart-detail').textContent=m.periods[i]+': '+fmt(m.values[i],m.digits)+' '+m.unit; draw()}
function draw(){
 const m=metrics[active],box=canvas.getBoundingClientRect(),DPR=window.devicePixelRatio||1,W=box.width,H=box.height;if(!W||!H)return;
 canvas.width=W*DPR;canvas.height=H*DPR;ctx.scale(DPR,DPR);ctx.clearRect(0,0,W,H);
 const pad={l:W<480?56:69,r:22,t:22,b:48},pw=W-pad.l-pad.r,ph=H-pad.t-pad.b;
 const n=m.values.length,peak=Math.max(...m.values),pow=Math.pow(10,Math.floor(Math.log10(peak||1))),max=m.max||Math.ceil(peak/pow*1.08)*pow, type=m.kind;
 ctx.font='12px system-ui';ctx.textBaseline='middle';ctx.textAlign='right';
 for(let i=0;i<=4;i++){const y=pad.t+ph*i/4;ctx.strokeStyle='#e2e8ef';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(W-pad.r,y);ctx.stroke();ctx.fillStyle='#627181';ctx.fillText(fmt(max*(4-i)/4,Math.min(4,Math.max(m.digits,Number(max<1)*4))),pad.l-9,y)}
 const X=i=>type==='line'&&n>1?pad.l+pw*i/(n-1):pad.l+pw*(i+.5)/n,Y=v=>pad.t+ph*(1-v/max);
 positions=m.values.map((v,i)=>[X(i),Y(v)]);
 if(type==='line'&&n>1){
  ctx.strokeStyle=m.color;ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.beginPath();positions.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  positions.forEach(([x,y],i)=>{if(n<=8||i===selected){ctx.fillStyle='#fff';ctx.strokeStyle=m.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,i===selected?5:3,0,Math.PI*2);ctx.fill();ctx.stroke()}});
  if(selected>=0){const[x,y]=positions[selected];ctx.strokeStyle=m.color+'88';ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(x,pad.t);ctx.lineTo(x,pad.t+ph);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle=m.color;ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill()}
 }else{
  const width=Math.min(105,pw/n*.59);
  positions.forEach(([x,y],i)=>{ctx.fillStyle=m.color+(i===selected?'':'99');ctx.fillRect(x-width/2,y,width,Math.max(1,pad.t+ph-y));});
 }
 ctx.fillStyle='#627181';ctx.textAlign='center';ctx.textBaseline='top';const step=Math.max(1,Math.ceil(n/(W<500?5:10)));
 positions.forEach(([x],i)=>{if(i%step===0||i===n-1){let label=m.periods[i];ctx.font=(W<480?'10':'12')+'px system-ui';ctx.fillText(label,x,pad.t+ph+14,Math.max(35,pw/n*1.4));}});
 if(selected>=0&&positions[selected]){const[x,y]=positions[selected];ctx.font='600 12px system-ui';const label=fmt(m.values[selected],m.digits);let tw=ctx.measureText(label).width+14,xx=Math.min(W-tw-2,Math.max(2,x-tw/2)),yy=Math.max(1,y-26);ctx.fillStyle='#15283a';ctx.fillRect(xx,yy,tw,21);ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,xx+tw/2,yy+10.5)}
}
function choose(i){active=i;const m=metrics[i];$('chart-name').textContent=m.name;$('chart-stat').textContent=m.stat;$('chart-caption').textContent=m.caption;$('data-unit').textContent=m.unit;$('data-rows').replaceChildren();m.periods.forEach((v,j)=>{let r=document.createElement('tr');for(const txt of[v,fmt(m.values[j],m.digits)]){let cell=document.createElement('td');cell.textContent=txt;r.append(cell)}$('data-rows').append(r)});[...$('metric-tabs').children].forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));canvas.setAttribute('aria-label',m.name+'. '+m.caption+'. Consulta la tabla para los valores.');select(m.values.length-1)}
metrics.forEach((m,i)=>{const button=document.createElement('button');button.type='button';button.className='metric-switch-btn';button.style.setProperty('--metric',m.color);button.innerHTML='<span></span><strong></strong>';button.children[0].textContent=m.tab;button.children[1].textContent=m.stat;button.onclick=()=>choose(i);$('metric-tabs').append(button)});
canvas.addEventListener('pointermove',e=>{const x=e.clientX-canvas.getBoundingClientRect().left;if(!positions.length)return;const i=positions.reduce((best,p,j)=>Math.abs(p[0]-x)<Math.abs(positions[best][0]-x)?j:best,0);if(i!==selected)select(i)});
canvas.addEventListener('pointerdown',e=>{const x=e.clientX-canvas.getBoundingClientRect().left;const i=positions.reduce((best,p,j)=>Math.abs(p[0]-x)<Math.abs(positions[best][0]-x)?j:best,0);select(i)});
new ResizeObserver(draw).observe(canvas);choose(0);
