
/* Brand identity: Meridian SEO. Only shared logo/text components, not page content. */
(() => {
  document.querySelectorAll('a.brand').forEach(brand => {
    const label=brand.querySelector(':scope > span');
    const mark=brand.querySelector('img.brand-mark');
    if(!label||!mark)return;
    const seo=document.createElement('strong');
    seo.textContent='SEO';
    label.classList.add('brand-name');
    label.replaceChildren(document.createTextNode('Meridian '),seo);
    brand.setAttribute('aria-label','Meridian SEO, inicio');
    mark.src='/assets/brand-mark.svg?v=20270101-brand';
  });
  document.querySelectorAll('.pagefooter > .wrap:first-child > div:first-child > b').forEach(el=>{
    if(el.textContent.trim()==='Miguel Mérida Sanz'){
      el.textContent='Meridian SEO';
      if(el.nextElementSibling?.tagName==='SPAN')el.nextElementSibling.textContent='Consultoría SEO y GEO freelance';
    }
  });
  document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]').forEach(link=>{
    const url=new URL(link.href,location.href);
    if(url.origin===location.origin && ['/favicon.ico','/favicon.svg','/apple-touch-icon.png'].includes(url.pathname)){
      url.searchParams.set('v','20270101-brand');link.href=url.href;
    }
  });
})();


/* Light/night preference, shared across every portfolio page. */
(() => {
 const root=document.documentElement, toggle=document.querySelector('.theme-toggle');
 if(!toggle)return;
 const key='portfolio-theme-v1', motion=matchMedia('(prefers-reduced-motion: reduce)');
 const sync=()=>{const dark=root.dataset.theme==='dark';toggle.setAttribute('aria-pressed',String(dark));toggle.title=dark?'Activar modo claro':'Activar modo oscuro';const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?'#101d2a':'#111d2a';};
 const setTheme=theme=>{root.dataset.theme=theme;sync();try{localStorage.setItem(key,theme)}catch{}document.dispatchEvent(new Event('portfolio-themechange'));};
 sync();toggle.hidden=false;
 let running=false;
 toggle.addEventListener('click',()=>{
   if(running)return;
   const next=root.dataset.theme==='dark'?'light':'dark';
   if(motion.matches||typeof document.startViewTransition!=='function'){setTheme(next);return;}
   const b=toggle.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
   root.style.setProperty('--wipe-x',x+'px');root.style.setProperty('--wipe-y',y+'px');
   root.style.setProperty('--wipe-radius',Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))+'px');
   root.classList.add('theme-wipe');running=true;
   const done=()=>{root.classList.remove('theme-wipe');running=false;};
   try{const transition=document.startViewTransition(()=>setTheme(next));transition.ready.catch(()=>{});transition.finished.then(done,done);}catch{setTheme(next);done();}
 });
 addEventListener('storage',e=>{if(e.key===key&&(e.newValue==='light'||e.newValue==='dark')){root.dataset.theme=e.newValue;sync();document.dispatchEvent(new Event('portfolio-themechange'));}});
})();

const menu=document.getElementById('menubtn'), links=document.getElementById('navlinks');
if(menu&&links){menu.onclick=()=>{let open=links.classList.toggle('open'); menu.setAttribute('aria-expanded',String(open))};links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.setAttribute('aria-expanded','false')}))}

/* Progressive animations preserve original text, links and static figures. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const homeCards = document.querySelector('.hero ~ .cases .casecards') || (document.querySelector('.hero') && document.querySelector('.cases .casecards'));
  if (homeCards && homeCards.children.length > 1) {
    const cards = [...homeCards.children];
    homeCards.classList.add('home-case-carousel');
    const controls = document.createElement('div');
    controls.className = 'case-carousel-controls';
    const make = (label, text) => {const button = document.createElement('button'); button.type='button'; button.setAttribute('aria-label',label); button.textContent=text; return button;};
    const prev=make('Caso anterior','‹'), next=make('Caso siguiente','›'), status=document.createElement('span');
    status.setAttribute('aria-live','polite');
    controls.append(prev,status,next); homeCards.after(controls);
    const current=()=>cards.reduce((best,c,i)=>Math.abs(c.getBoundingClientRect().left-homeCards.getBoundingClientRect().left)<Math.abs(cards[best].getBoundingClientRect().left-homeCards.getBoundingClientRect().left)?i:best,0);
    const sync=()=>{const i=current();status.textContent=(i+1)+' / '+cards.length;prev.disabled=i===0;next.disabled=homeCards.scrollLeft+homeCards.clientWidth>=homeCards.scrollWidth-3;};
    const move=step=>{const i=Math.max(0,Math.min(cards.length-1,current()+step));homeCards.scrollTo({left:homeCards.scrollLeft+cards[i].getBoundingClientRect().left-homeCards.getBoundingClientRect().left,behavior:reduced.matches?'auto':'smooth'});};
    prev.addEventListener('click',()=>move(-1)); next.addEventListener('click',()=>move(1));
    homeCards.addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync,{passive:true});sync();
  }
  if(reduced.matches || !('IntersectionObserver' in window)) return;
  const animateNumber = el => {
    const original=el.textContent.trim();
    const m=original.match(/^([+−-]?)(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?(\s?%|\s?€|\+)?$/);
    if(!m || el.children.length) return;
    const value=Number(m[2].replace(/\./g,'')+(m[3]?'.'+m[3].slice(1):''));
    if(!Number.isFinite(value)||value===0)return;
    const decimals=m[3]?m[3].length-1:0, formatter=new Intl.NumberFormat('es-ES',{minimumFractionDigits:decimals,maximumFractionDigits:decimals,useGrouping:m[2].includes('.')});
    el.classList.add('motion-number');
    el.setAttribute('aria-label',original);
    const start=performance.now();
    const finish=()=>{el.textContent=original;el.removeAttribute('aria-label');};
    const step=now=>{const t=Math.min(1,(now-start)/650);if(reduced.matches||t===1){finish();return;}el.textContent=m[1]+formatter.format(value*(1-(1-t)**3))+(m[4]||'');requestAnimationFrame(step);};
    requestAnimationFrame(step);
  };
  const decode=el=>{
    const original=el.textContent;const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    el.setAttribute('aria-label',original);
    const start=performance.now();let last=-1;
    const step=now=>{const t=Math.min(1,(now-start)/380),n=Math.floor(t*original.length);
      if(t===1||reduced.matches){el.textContent=original;el.removeAttribute('aria-label');return;}
      if(n!==last){last=n;el.textContent=[...original].map((c,i)=>i<=n||!/\p{L}/u.test(c)?c:chars[(i*7+n*3)%chars.length]).join('');}requestAnimationFrame(step);};
    requestAnimationFrame(step);
  };
  const reveal = new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting)return;const el=entry.target;reveal.unobserve(el);if(reduced.matches)return;
    el.classList.add('motion-enter');
    if(el.matches('.career-road'))el.classList.add('motion-road');
    if(el.matches('.impact-stat,.case-kpi,.casecard')){const number=el.querySelector('.cardmetric')||el.querySelector('strong,b'); if(number)animateNumber(number);}
    if(el.matches('.skill')){const h=el.querySelector('h3');if(h?.textContent.trim()==='IA y GEO')decode(h);}
  }),{threshold:.12});
  document.querySelectorAll('.impact-stat,.case-kpi,.casecard,.skill,.step,.action-card,.job,.editem,.yoy-item,.dashboard-mini,.career-stage,.career-road,.competency-explorer,.sectionhead').forEach(el=>{
    const siblings=[...el.parentElement.children].filter(x=>x.matches('.impact-stat,.case-kpi,.casecard,.skill,.step,.action-card,.job,.editem,.yoy-item,.dashboard-mini,.career-stage'));
    const index=siblings.indexOf(el);el.style.setProperty('--motion-delay',Math.max(0,index%3)*65+'ms');reveal.observe(el);
  });
  document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.dashboard-mini').forEach((el,i)=>{el.style.setProperty('--motion-delay',(i%3)*65+'ms');reveal.observe(el);}),{once:true});
  const stage=document.querySelector('.trajectory-selection');
  document.querySelectorAll('.timeline-track').forEach(track=>track.addEventListener('click',()=>{
    if(!stage||reduced.matches)return;stage.classList.remove('motion-stage');void stage.offsetWidth;stage.classList.add('motion-stage');
  }));
})();


/* Magnetic CTAs: bounded hover response, with touch and reduced-motion fallbacks. */
(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = [...document.querySelectorAll('a.btn,button.btn,a.navcontact')];
  if (!buttons.length) return;
  const reset = el => {
    el.style.removeProperty('--magnet-x');
    el.style.removeProperty('--magnet-y');
  };
  const enabled = () => fine.matches && !reduced.matches;
  const sync = () => buttons.forEach(el => {
    el.classList.toggle('magnetic-btn', enabled());
    if (!enabled()) reset(el);
  });
  const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v));
  buttons.forEach(el => {
    let origin = null;
    const release = () => {origin=null;reset(el);};
    el.addEventListener('pointerenter', event => {
      if (!enabled() || event.pointerType !== 'mouse' || el.disabled || el.matches(':focus-visible')) return;
      origin = el.getBoundingClientRect();
    }, {passive:true});
    el.addEventListener('pointermove', event => {
      if (!enabled() || event.pointerType !== 'mouse' || el.disabled || el.matches(':focus-visible')) return;
      if (!origin) origin = el.getBoundingClientRect();
      if (!origin.width || !origin.height) return;
      const x = clamp((event.clientX - origin.left - origin.width/2) * .17, 7);
      const y = clamp((event.clientY - origin.top - origin.height/2) * .23, 5);
      el.style.setProperty('--magnet-x',x.toFixed(2)+'px');
      el.style.setProperty('--magnet-y',y.toFixed(2)+'px');
    }, {passive:true});
    el.addEventListener('pointerleave', release, {passive:true});
    el.addEventListener('pointercancel', release, {passive:true});
    el.addEventListener('blur', release);
    addEventListener('scroll', release, {passive:true});
    addEventListener('resize', release, {passive:true});
  });
  fine.addEventListener?.('change',sync);
  reduced.addEventListener?.('change',sync);
  sync();
})();


/* Project spotlight follows the pointer, without changing the card layout. */
(()=>{const fine=matchMedia("(hover: hover) and (pointer: fine)"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
const cards=[...document.querySelectorAll(".casecard")];if(!cards.length)return;const enabled=()=>fine.matches&&!reduced.matches;
const sync=()=>cards.forEach(card=>{card.toggleAttribute("data-spotlight",enabled());if(!enabled()){card.style.removeProperty("--spot-x");card.style.removeProperty("--spot-y")}});
cards.forEach(card=>{let frame=0;let x=0,y=0;card.addEventListener("pointermove",event=>{if(!enabled()||event.pointerType!=="mouse")return;x=event.clientX;y=event.clientY;if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const r=card.getBoundingClientRect();if(!r.width||!r.height)return;card.style.setProperty("--spot-x",Math.max(0,Math.min(r.width,x-r.left)).toFixed(1)+"px");card.style.setProperty("--spot-y",Math.max(0,Math.min(r.height,y-r.top)).toFixed(1)+"px")})},{passive:true});
card.addEventListener("pointerleave",()=>{if(frame){cancelAnimationFrame(frame);frame=0}},{passive:true})});
fine.addEventListener?.("change",sync);reduced.addEventListener?.("change",sync);sync();
})();
