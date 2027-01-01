
/* Brand identity: Meridian SEO. Only shared logo/text components, not page content. */
(() => {
  const style = document.createElement('style');
  style.textContent = '.brand .brand-mark.brand-lockup{width:205px;height:53px;flex:0 0 205px;object-fit:contain;border-radius:0}.brand .brand-name[hidden]{display:none!important}@media(max-width:700px){.brand .brand-mark.brand-lockup{width:176px;height:46px;flex-basis:176px}}@media(max-width:380px){.brand .brand-mark.brand-lockup{width:154px;height:40px;flex-basis:154px}}';
  document.head.append(style);
  document.querySelectorAll('a.brand').forEach(brand => {
    const label=brand.querySelector(':scope > span');
    const mark=brand.querySelector('img.brand-mark');
    if(!label||!mark)return;
    const seo=document.createElement('strong');
    seo.textContent='SEO';
    label.classList.add('brand-name');
    label.replaceChildren(document.createTextNode('Meridian '),seo);
    brand.setAttribute('aria-label','Meridian SEO, inicio');
    mark.src='/assets/brand-mark.svg?v=20270101-meridian-logo';
    let logoVersion=0;
    const syncLogo=()=>{
      const current=++logoVersion;
      const variant=document.documentElement.dataset.theme==='dark'?'dark':'light';
      const url='/assets/meridian-logo-'+variant+'.webp?v=20270101-meridian-logo';
      const preload=new Image();
      preload.onload=()=>{
        if(current!==logoVersion)return;
        mark.src=url;
        mark.classList.add('brand-lockup');
        mark.width=800;mark.height=207;
        label.hidden=true;
      };
      preload.onerror=()=>{
        if(current!==logoVersion)return;
        mark.src='/assets/brand-mark.svg?v=20270101-meridian-logo';
        mark.classList.remove('brand-lockup');
        mark.width=40;mark.height=40;label.hidden=false;
      };
      preload.src=url;
    };
    syncLogo();
    document.addEventListener('portfolio-themechange',syncLogo);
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
      url.searchParams.set('v','20270101-meridian-logo');link.href=url.href;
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

/* Meridian SEO: basic Consent Mode v2. No Google requests before opt-in. */
(() => {
  const ID = 'G-2N5RG49K90';
  const KEY = 'meridian-analytics-consent-v1';
  const MAX_AGE = 180 * 86400000;
  const production = ['meridianseo.es', 'www.meridianseo.es'].includes(location.hostname);
  let loaded = false;
  let choice = null;
  let panel, manage;
  const read = () => {
    try {
      const item = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (item && ['accepted', 'rejected'].includes(item.choice) &&
          Number.isFinite(item.at) && Date.now() >= item.at && Date.now() - item.at < MAX_AGE) return item.choice;
    } catch {}
    return null;
  };
  const save = value => {
    try { localStorage.setItem(KEY, JSON.stringify({choice:value, at:Date.now()})); } catch {}
  };
  const removeCookies = () => {
    for (const piece of document.cookie.split(';')) {
      const name = piece.split('=')[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) continue;
      for (const domain of ['', location.hostname, 'meridianseo.es']) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax' + (domain ? '; Domain=' + domain : '') + (location.protocol === 'https:' ? '; Secure' : '');
      }
    }
  };
  const cleanUrl = value => {
    try { const u = new URL(value); return /^https?:$/.test(u.protocol) ? u.origin + u.pathname : ''; } catch { return ''; }
  };
  const enable = () => {
    if (!production || choice !== 'accepted' || loaded) return;
    loaded = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
    window.gtag('consent', 'default', {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    window.gtag('consent', 'update', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    window.gtag('js', new Date());
    window.gtag('config', ID, {
      allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_expires:15552000, cookie_update:false, cookie_flags:'SameSite=Lax;Secure',
      page_location:cleanUrl(location.href), page_referrer:cleanUrl(document.referrer)
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.append(tag);
  };
  const disable = () => {
    window['ga-disable-' + ID] = true;
    removeCookies();
    // Reload when a tag has already been loaded, so no Google code remains active.
    if (loaded) location.reload();
  };
  window['ga-disable-' + ID] = true;
  choice = read();
  if (choice === 'accepted') enable(); else disable();

  // Called exclusively after Web3Forms confirms a successfully delivered enquiry.
  // Never send form field values. Limit navigation delay even if GA is blocked.
  window.meridianTrackLead = () => new Promise(resolve => {
    if (!production || choice !== 'accepted' || !loaded || typeof window.gtag !== 'function') { resolve(); return; }
    let timer = setTimeout(resolve, 900);
    const done = () => {clearTimeout(timer); resolve();};
    try { window.gtag('event', 'generate_lead', {send_to:ID, event_callback:done, event_timeout:800}); } catch { done(); }
  });

  const setChoice = value => {
    choice = value; save(value); panel.hidden = true;
    if (value === 'accepted') enable(); else disable();
    manage?.focus({preventScroll:true});
  };
  const open = focus => {
    panel.hidden = false;
    if (focus) panel.querySelector('button').focus({preventScroll:true});
  };
  const style = document.createElement('style');
  style.textContent = `
    .ms-cookie-banner[hidden]{display:none!important}
    .ms-cookie-banner{position:fixed;z-index:10000;bottom:16px;left:50%;transform:translateX(-50%);width:min(920px,calc(100% - 32px));max-height:calc(100dvh - 32px);overflow:auto;background:var(--white,#fff);color:var(--ink,#172431);border:1px solid var(--line,#dce4e9);border-radius:16px;padding:18px 22px;box-shadow:0 12px 48px #101c2933;display:flex;align-items:center;gap:22px;font:inherit}
    .ms-cookie-copy{flex:1;min-width:0}
    .ms-cookie-copy strong{display:block;font-size:1.04rem;line-height:1.3;margin-bottom:5px}
    .ms-cookie-copy p{font-size:.875rem;line-height:1.55;margin:0;color:var(--muted,#526272)}
    .ms-cookie-copy a{color:var(--green,#147e73);text-decoration:underline;font-weight:650}
    .ms-cookie-actions{display:flex;gap:8px;flex-shrink:0}
    .ms-cookie-actions button{font:inherit;font-weight:700;font-size:.875rem;color:var(--ink,#172431);background:var(--paper,#f8fafb);border:1px solid var(--line,#dce4e9);border-radius:9px;min-height:44px;padding:10px 14px;cursor:pointer;text-align:center}
    .ms-cookie-actions button:hover,.ms-cookie-actions button:focus-visible{border-color:var(--green,#147e73);outline:2px solid var(--green,#147e73);outline-offset:2px}
    .ms-cookie-manage{border:0;background:none;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:0;text-align:left}
    .ms-cookie-manage:focus-visible{outline:2px solid currentColor;outline-offset:4px}
    @media(max-width:680px){.ms-cookie-banner{bottom:10px;width:calc(100% - 20px);padding:16px;gap:12px;flex-direction:column;align-items:stretch}.ms-cookie-actions button{flex:1;padding:9px 7px}.ms-cookie-copy p{font-size:.84rem}}
  `;
  document.head.append(style);
  panel = document.createElement('section');
  panel.className = 'ms-cookie-banner';
  panel.setAttribute('aria-label','Preferencias de cookies');
  panel.hidden = true;
  panel.innerHTML = '<div class="ms-cookie-copy"><strong>Tu privacidad importa</strong><p>Usamos cookies de Google Analytics para conocer las visitas y mejorar la web. Son opcionales: puedes aceptarlas o rechazarlas sin afectar a la navegación. Consulta la <a href="/politica-de-cookies/">política de cookies</a>.</p></div><div class="ms-cookie-actions"><button type="button" data-choice="rejected">Rechazar</button><button type="button" data-choice="accepted">Aceptar</button></div>';
  panel.querySelectorAll('button[data-choice]').forEach(button => button.addEventListener('click', () => setChoice(button.dataset.choice)));
  document.body.append(panel);
  const footer = document.querySelector('.legal-footer-links') || document.querySelector('.footerlinks') || document.querySelector('footer');
  if (footer) {
    manage = document.createElement('button');
    manage.type = 'button'; manage.className = 'ms-cookie-manage'; manage.textContent = 'Configurar cookies';
    manage.addEventListener('click', () => open(true)); footer.append(manage);
  }
  document.querySelectorAll('[data-cookie-settings]').forEach(button=>button.addEventListener('click',()=>open(true)));
  if (!choice) open(false);
  addEventListener('storage', event => {
    if (event.key !== KEY && event.key !== null) return;
    choice = read();
    if (choice === 'accepted') { panel.hidden = true; enable(); }
    else { if (choice) panel.hidden = true; else open(false); disable(); }
  });
  // Recheck stored choice when the tab regains focus (expiry or revocation).
  addEventListener('pageshow', event => {
    if (!event.persisted) return;
    const updated = read();
    if (updated !== choice) location.reload();
  });
})();
