(() => {
"use strict";
const $=id=>document.getElementById(id),raw=JSON.parse($("metrics-data").textContent),metrics=Array.isArray(raw)?raw:raw.metrics, picks=Array.isArray(raw)?[0,1,2]:raw.overview;
const canvas=$("trend"),ctx=canvas.getContext("2d"),panel=canvas.closest(".analytics-panel"),wrap=canvas.parentElement,tabs=$("metric-tabs");
const fmt=(n,d=0)=>new Intl.NumberFormat("es-ES",{maximumFractionDigits:d,minimumFractionDigits:0,useGrouping:true}).format(n);
const unit=(m,n)=>m.unit==="%"?fmt(n,m.digits)+" %":m.unit==="€/mes"?fmt(n,m.digits)+" €/mes":fmt(n,m.digits)+" "+m.unit;
const short=(m,n)=>m.unit==="%"?fmt(n,m.digits)+" %":m.unit==="€/mes"?fmt(n,m.digits)+" €":fmt(n,m.digits);
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const bars=make("div","dashboard-bars");bars.hidden=true;wrap.append(bars);
const reading=make("div","dashboard-reading");reading.setAttribute("aria-live","polite");wrap.before(reading);
const note=make("p","dashboard-metric-note");note.hidden=true;wrap.after(note);
let active=0,selected=0,points=[],progress=1,frame=0,visible=false;
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
function revealLine(){cancelAnimationFrame(frame);progress=1;if(motionPreference.matches||!visible||metrics[active].kind!=="line"){drawLine();return;}const started=performance.now();const tick=now=>{if(metrics[active].kind!=="line")return;progress=motionPreference.matches?1:Math.min(1,(now-started)/720);drawLine();if(progress<1)frame=requestAnimationFrame(tick);};progress=0;frame=requestAnimationFrame(tick);}
if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){visible=true;panel.classList.add('motion-chart-visible');io.disconnect();revealLine();}},{threshold:.2});io.observe(wrap);}else {visible=true;panel.classList.add('motion-chart-visible');}
function badge(m){
 const a=m.values[0],b=m.values.at(-1),delta=b-a,d=m.digits||0;
 if(m.displayShare)return {label:"Proporción dentro de la muestra",value:m.displayShare,tone:"share"};
 if(m.temporal&&m.values.length>1&&!m.noGrowth){
  if(m.lowerBetter)return {label:delta<0?"Mejora de posición":delta>0?"Retroceso de posición":"Sin cambio",value:fmt(Math.abs(delta),d)+" puestos "+(delta<0?"mejor":delta>0?"peor":""),tone:delta<0?"positive":delta>0?"negative":"neutral"};
  if(m.unit==="%")return {label:"Variación en puntos porcentuales",value:(delta>0?"+":"")+fmt(delta,2)+" pp",tone:delta>0?"positive":delta<0?"negative":"neutral"};
  const published=/^[+−-]\d[\d.,]*%$/.test(m.stat);
  if(a===0)return {label:"Cambio absoluto (base cero)",value:(delta>0?"+":"")+fmt(delta,d)+" "+m.unit,tone:delta>0?"positive":"neutral"};
  const value=published?m.stat:(delta>0?"+":"")+fmt(delta/a*100,1)+"%";
  return {label:"Variación entre periodos comparados",value,tone:delta>0?"positive":delta<0?"negative":"neutral"};
 }
 return null;
}
function headline(m){
 if(m.temporal&&m.values.length>1&&!m.noGrowth&&(/^[+−-]\d[\d.,]*%$/.test(m.stat)||m.lowerBetter&&m.stat.includes("→")))return short(m,m.values.at(-1));
 return m.stat;
}
function valueGroup(m,cls){
 const wrap=make("div","impact-metric-value"),number=make("strong",cls,headline(m)),change=badge(m);
 wrap.append(number);
 if(change)wrap.append(make("span","impact-delta impact-"+change.tone,change.value));
 return wrap;
}
function comparePair(m){return m.temporal&&m.values.length>1?[0,m.values.length-1]:m.values.slice(0,Math.min(m.values.length,2)).map((_,i)=>i)}
const overview=make("div","dashboard-overview"); const overviewTitle=make("h3","dashboard-overview-title","Resultados clave de un vistazo");overview.append(overviewTitle);const overviewGrid=make("div","dashboard-overview-grid");overview.append(overviewGrid);
picks.filter(i=>metrics[i]).forEach(i=>{
 const m=metrics[i],card=make("button","dashboard-mini");card.type="button";card.dataset.metric=i;card.append(make("span","dashboard-mini-name",m.tab),valueGroup(m,"dashboard-mini-stat"));
 const ids=comparePair(m),max=Math.max(...ids.map(j=>m.values[j]),1e-10);
 for(const j of ids){const row=make("div","dashboard-mini-row"),label=make("div","dashboard-mini-label");label.append(make("span","",m.periods[j]),make("b","",short(m,m.values[j])));const track=make("div","dashboard-mini-track"),fill=make("i",j===ids.at(-1)?"current":"");fill.style.width=Math.max(0,m.values[j]/max*100)+"%";track.append(fill);row.append(label,track);card.append(row)}
 card.append(make("small","dashboard-mini-caption",m.displayPeriod||m.caption));card.onclick=()=>{choose(i);tabs.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})};overviewGrid.append(card);
});
panel.before(overview);
const selectorLabel=make("h3","dashboard-selector-label","Explorar indicadores");tabs.before(selectorLabel);
function summary(m){
 reading.replaceChildren();
 const ids=comparePair(m);
 if(m.temporal&&m.values.length>1){
 const a=m.values[0],b=m.values.at(-1);
 const first=make("div","dashboard-read-item");first.append(make("span","",m.periods[0]),make("strong","",short(m,a)));
 const last=make("div","dashboard-read-item");last.append(make("span","",m.periods.at(-1)),make("strong","",short(m,b)));
 const change=badge(m);reading.append(first,last);if(change){const delta=make("div","dashboard-read-item dashboard-change "+change.tone);delta.append(make("span","",change.label),make("strong","",change.value));reading.append(delta);}
 }else{
 const main=make("div","dashboard-read-item");main.append(make("span","",m.values.length===1?"Dato registrado":"Distinción de categorías"),make("strong","",m.values.length===1?short(m,m.values[0]):m.stat));
 reading.append(main);
 if(m.values.length>1){const code=make("div","dashboard-read-item");code.append(make("span","","Categorías mostradas"),make("strong","",String(m.values.length)));reading.append(code)}
 }
 if(m.lowerBetter){const h=make("div","dashboard-read-hint","En posicionamiento, una cifra menor indica una posición mejor.");reading.append(h)}
}
function select(i){selected=i;const m=metrics[active];$("chart-detail").textContent=m.periods[i]+": "+unit(m,m.values[i]);if(m.kind==="line")drawLine();else{[...bars.children].forEach((el,j)=>el.setAttribute("aria-pressed",String(j===i)));}}
function drawBars(m){
 canvas.hidden=true;bars.hidden=false;bars.replaceChildren();
 const max=Math.max(m.max||0,...m.values,1e-10);
 m.values.forEach((v,i)=>{const row=make("button","dashboard-bar-row");row.type="button";row.setAttribute("aria-label",m.periods[i]+": "+unit(m,v));row.setAttribute("aria-pressed",String(i===selected));const label=make("span","dashboard-bar-label",m.periods[i]);const track=make("span","dashboard-bar-track"),fill=make("i","dashboard-bar-fill");fill.style.width=Math.max(0,v/max*100)+"%";fill.style.background=i===m.values.length-1&&m.temporal?"var(--chart-green,#26866d)":"var(--chart-previous,#a6cfc0)";track.append(fill);const val=make("strong","dashboard-bar-value",short(m,v));row.append(label,track,val);row.onclick=()=>select(i);bars.append(row)});
}
function drawLine(){
 const m=metrics[active];if(m.kind!=="line")return;
 const dark=document.documentElement.dataset.theme==="dark";
 const palette=dark?{grid:"#34495b",muted:"#b2c4d2",green:"#73d5b4",area:"#73d5b422",point:"#182a3a",badge:"#263f3e",selected:"#8ad9be",selectedText:"#102e27",text:"#8fe2c5"}:{grid:"#dee8e3",muted:"#627181",green:"#26866d",area:"#26866d16",point:"#fff",badge:"#f1f7f4",selected:"#172431",selectedText:"#fff",text:"#217a61"};
 bars.hidden=true;canvas.hidden=false;
 const box=canvas.getBoundingClientRect(),DPR=window.devicePixelRatio||1,W=box.width,H=box.height;if(W<1||H<1)return;
 canvas.width=W*DPR;canvas.height=H*DPR;ctx.scale(DPR,DPR);ctx.clearRect(0,0,W,H);
 const peak=Math.max(...m.values,1e-10),pow=10**Math.floor(Math.log10(peak)),max=Math.max(m.max||0,Math.ceil(peak/pow*1.12)*pow);
 const pad={l:W<420?55:72,r:26,t:34,b:45},pw=Math.max(10,W-pad.l-pad.r),ph=H-pad.t-pad.b;
 ctx.font="11px system-ui";ctx.textBaseline="middle";ctx.textAlign="right";
 for(let i=0;i<=4;i++){const y=pad.t+ph*i/4;ctx.strokeStyle=palette.grid;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(W-pad.r,y);ctx.stroke();ctx.fillStyle=palette.muted;ctx.fillText(fmt(max*(4-i)/4,Math.min(4,Math.max(m.digits,Number(max<1)*4))),pad.l-8,y)}
 const X=i=>pad.l+pw*i/Math.max(1,m.values.length-1),Y=v=>pad.t+ph*(1-v/max);points=m.values.map((v,i)=>[X(i),Y(v)]);
 ctx.save();ctx.beginPath();ctx.rect(0,0,pad.l+pw*(1-(1-progress)**3)+(progress===1?pad.r:0),H);ctx.clip();
 ctx.beginPath();ctx.moveTo(points[0][0],pad.t+ph);points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.lineTo(points.at(-1)[0],pad.t+ph);ctx.closePath();ctx.fillStyle=palette.area;ctx.fill();
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=palette.green;ctx.lineWidth=2.8;ctx.stroke();
 const labelStep=Math.max(1,Math.ceil(points.length/(W<420?5:9)));
 points.forEach(([x,y],i)=>{const isSelected=i===selected;ctx.fillStyle=isSelected?palette.green:palette.point;ctx.strokeStyle=palette.green;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,isSelected?5:3,0,Math.PI*2);ctx.fill();ctx.stroke();
 if(i===0||i===points.length-1||i%labelStep===0){ctx.textBaseline="top";ctx.fillStyle=palette.muted;ctx.font=(W<420?"10":"11")+"px system-ui";ctx.textAlign=i===0?"left":i===points.length-1?"right":"center";ctx.fillText(m.periods[i],x,pad.t+ph+13,Math.max(30,pw/Math.max(2,points.length/labelStep))); }
 if(isSelected||i===0||i===points.length-1||(W>700&&points.length<=7)){const text=short(m,m.values[i]);ctx.font="600 11px system-ui";const tw=ctx.measureText(text).width+10,xx=Math.min(W-tw-1,Math.max(1,x-tw/2));const yy=Math.max(4,y-24);ctx.fillStyle=isSelected?palette.selected:palette.badge;ctx.fillRect(xx,yy,tw,19);ctx.fillStyle=isSelected?palette.selectedText:palette.text;ctx.textBaseline="middle";ctx.textAlign="center";ctx.fillText(text,xx+tw/2,yy+9.5);}});ctx.restore();
}
function choose(i){active=i;const m=metrics[i];selected=m.values.length-1;$("chart-name").textContent=m.name;const chartStat=$("chart-stat");chartStat.classList.add("chart-impact-stat");chartStat.replaceChildren(valueGroup(m,"impact-chart-number"),make("small","impact-metric-period",m.displayPeriod||m.caption));$("chart-caption").textContent=m.caption;$("data-unit").textContent=m.unit;$("data-rows").replaceChildren();m.periods.forEach((v,j)=>{const row=make("tr");row.append(make("td","",v),make("td","",fmt(m.values[j],m.digits)));$("data-rows").append(row)});[...tabs.children].forEach((el,j)=>el.setAttribute("aria-pressed",String(i===j)));[...overviewGrid.children].forEach(el=>el.setAttribute("aria-pressed",String(+el.dataset.metric===i)));canvas.setAttribute("aria-label",m.name+". "+m.caption+". Consulta los datos de la gráfica.");summary(m);note.textContent=m.note||"";note.hidden=!m.note; cancelAnimationFrame(frame);progress=1;if(m.kind==="line")drawLine();else drawBars(m);select(selected);if(m.kind==="line"&&visible)revealLine();}
metrics.forEach((m,i)=>{const b=make("button","metric-switch-btn");b.type="button";b.style.setProperty("--metric","#26866d");b.append(make("span","",m.tab),valueGroup(m,"impact-tab-number"));b.onclick=()=>choose(i);tabs.append(b)});
canvas.addEventListener("pointermove",e=>{if(metrics[active].kind!=="line"||!points.length)return;const x=e.clientX-canvas.getBoundingClientRect().left;const i=points.reduce((best,p,j)=>Math.abs(p[0]-x)<Math.abs(points[best][0]-x)?j:best,0);if(i!==selected)select(i)});
canvas.addEventListener("pointerdown",e=>{if(metrics[active].kind!=="line"||!points.length)return;const x=e.clientX-canvas.getBoundingClientRect().left;select(points.reduce((best,p,j)=>Math.abs(p[0]-x)<Math.abs(points[best][0]-x)?j:best,0))});
canvas.tabIndex=0;canvas.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight"].includes(e.key))return;e.preventDefault();select(Math.max(0,Math.min(metrics[active].values.length-1,selected+(e.key==="ArrowLeft"?-1:1))))});
new ResizeObserver(()=>{if(metrics[active].kind==="line")drawLine()}).observe(canvas);
document.addEventListener("portfolio-themechange",()=>{if(metrics[active].kind==="line")drawLine();});
choose(0);
})();