/* Meridian SEO: accessible result comparisons and contact access. */
(() => {
  const panel=document.querySelector('[data-project-explorer]');
  if(panel){
    const select=panel.querySelector('select'), choice=panel.querySelector('.explorer-choice'), chart=panel.querySelector('.explorer-chart');
    let data=[];try{data=JSON.parse(document.getElementById('explorer-data').textContent)}catch{}
    if(data.length&&select&&chart){
      const set=(sel,value)=>{const el=panel.querySelector(sel);if(el)el.textContent=value||''};
      const makeRow=(row,max)=>{
        const el=document.createElement('div');el.className='explorer-row';
        const label=document.createElement('div');label.className='explorer-bar-label';
        const l=document.createElement('span');l.textContent=row[1];const v=document.createElement('b');v.textContent=row[0];label.append(l,v);
        const track=document.createElement('div');track.className='explorer-track';track.setAttribute('aria-hidden','true');
        const i=document.createElement('i');const n=Number(row[0].replace(/\./g,'').replace(',','.'));i.style.width=(max?Math.min(100,n/max*100):0)+'%';track.append(i);el.append(label,track);return el;
      }
      const update=()=>{
        const d=data[Number(select.value)];if(!d)return;
        set('.explorer-metric-title',d.label);set('.explorer-value',d.metric);set('.explorer-delta',d.delta);set('.explorer-period',d.period);
        set('.explorer-note',d.note);const link=panel.querySelector('.explorer-link');link.href=d.url;
        chart.replaceChildren();chart.hidden=!d.rows.length;
        if(d.rows.length){const max=Math.max(...d.rows.map(r=>Number(r[0].replace(/\./g,'').replace(',','.'))));d.rows.forEach(row=>chart.append(makeRow(row,max)))}
      };
      select.addEventListener('change',update);choice.hidden=false;update();
    }
  }
  const normalized=location.pathname.replace(/index\.html$/,'');
  if(!document.querySelector('main')||/^(\/contacto(?:\/|$)|\/privacidad\/|\/aviso-legal\/|\/politica-de-cookies\/|\/404\.html$)/.test(normalized))return;
  const link=document.querySelector('.floating-contact');if(!link)return;
  const footer=document.querySelector('.pagefooter'),banner=document.querySelector('.ms-cookie-banner'),menu=document.getElementById('navlinks');
  let scheduled=false;
  const sync=()=>{scheduled=false;const footerVisible=footer&&footer.getBoundingClientRect().top<innerHeight-65;const bannerOpen=banner&&!banner.hidden;const menuOpen=menu?.classList.contains('open');link.hidden=window.scrollY<Math.min(340,innerHeight*.45)||footerVisible||bannerOpen||menuOpen||document.body.scrollHeight<=innerHeight+30;};
  const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(sync)}};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
  if('MutationObserver' in window){const obs=new MutationObserver(schedule);if(banner)obs.observe(banner,{attributes:true,attributeFilter:['hidden']});if(menu)obs.observe(menu,{attributes:true,attributeFilter:['class']})}
  sync();
})();