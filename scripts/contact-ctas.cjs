'use strict';
// Static conversion links: only commercial pages are changed in the disposable Pages build.
const fs = require('node:fs');
const path = require('node:path');
const FORM = '/contacto/#contact-form';
const CSS = `
/* Meridian SEO: conversion actions, matched to the existing design system. */
.lead-cta-hero{margin-top:24px}
.lead-cta-inline{padding:0 0 34px}
.lead-cta-inline .lead-cta-panel{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:24px 30px;background:var(--lightgreen);border:1px solid var(--line);border-left:4px solid var(--green);border-radius:14px}
.lead-cta-panel strong{display:block;color:var(--ink);font-size:clamp(1.05rem,2.1vw,1.35rem);line-height:1.3}
.lead-cta-panel p{margin:5px 0 0;color:var(--muted);max-width:620px}
.lead-cta-panel .btn{flex:none;white-space:nowrap;justify-content:center;min-height:48px}
.lead-cta-footer .contact-card{grid-template-columns:minmax(0,1.25fr) auto;gap:28px}
.lead-cta-footer .contact-card h2{font-size:clamp(1.75rem,3.1vw,2.5rem)}
.lead-cta-footer .contact-actions .btn{justify-content:center}
#contact-form{scroll-margin-top:16px}
html[data-theme=dark] .lead-cta-inline .lead-cta-panel{background:var(--dark-surface);border-color:var(--line);border-left-color:#8ad9be}
@media(max-width:700px){
 .lead-cta-hero{margin-top:20px}
 .lead-cta-inline{padding-bottom:26px}
 .lead-cta-inline .lead-cta-panel{flex-direction:column;align-items:stretch;gap:16px;padding:21px;text-align:center}
 .lead-cta-panel .btn{width:100%;white-space:normal}
 .lead-cta-footer .contact-card{grid-template-columns:1fr;text-align:center;gap:18px}
 .lead-cta-footer .contact-actions .btn{width:100%}
}
`;
const middleCopy = {
  'consultoria-seo': ['¿Necesitas una estrategia SEO para tu negocio?', 'Cuéntame qué objetivos tienes y valoramos cómo trabajar juntos.'],
  'geo': ['¿Quieres ganar visibilidad en las búsquedas con IA?', 'Cuéntame qué buscas mejorar y vemos cómo enfocar tu estrategia GEO.'],
  'seo-local': ['¿Quieres que tus clientes te encuentren en tu zona?', 'Hablemos de tu negocio y de las oportunidades de visibilidad local.'],
  'auditoria-seo': ['¿No sabes por dónde empezar a mejorar tu web?', 'Cuéntame qué te preocupa y vemos qué necesitas revisar primero.'],
  'contenidos': ['¿Tus contenidos atraen al público adecuado?', 'Cuéntame qué vendes y qué quieres conseguir con tu estrategia de contenidos.'],
  'consultor-seo-toledo': ['¿Trabajas en Toledo y quieres conseguir más contactos?', 'Cuéntame qué servicios ofreces y qué zonas son importantes para tu negocio.'],
  'seo-industrial': ['¿Quieres captar más oportunidades comerciales en tu sector?', 'Cuéntame qué fabricas o distribuyes y a qué empresas quieres llegar.'],
  'seo-cerrajeros': ['¿Quieres recibir más consultas de clientes de tu zona?', 'Cuéntame qué servicios de cerrajería ofreces y dónde trabajas.'],
  'seo-servicios-tecnicos': ['¿Quieres aumentar las solicitudes de tus servicios técnicos?', 'Cuéntame qué reparaciones o servicios realizas y cuál es tu cobertura.'],
  'seo-dentistas-toledo': ['¿Quieres que más pacientes encuentren tu clínica?', 'Cuéntame qué tratamientos quieres impulsar y cómo captas pacientes actualmente.']
};
const caseCopy = {
  'centro-entrenamiento': ['¿Quieres captar más clientes para tu negocio?', 'Cuéntame qué ofreces y cómo te gustaría mejorar la captación online.'],
  'consultoria-geo': ['¿Quieres mejorar tu visibilidad en buscadores con IA?', 'Hablemos de las oportunidades GEO para tu negocio.'],
  'ecommerce-especializado': ['¿Quieres mejorar las ventas orgánicas de tu tienda?', 'Cuéntame qué vendes y qué objetivos tienes para tu ecommerce.'],
  'fabricacion-b2b': ['¿Quieres conseguir más oportunidades comerciales B2B?', 'Cuéntame qué productos o servicios ofrece tu empresa.'],
  'fabricacion-personalizada': ['¿Quieres recibir más solicitudes de presupuesto?', 'Cuéntame qué fabricas y a qué tipo de cliente quieres llegar.'],
  'sector-mascotas': ['¿Quieres que más clientes descubran tus productos?', 'Cuéntame qué vende tu negocio y qué te interesa mejorar.'],
  'seleccion-internacional': ['¿Quieres mejorar la captación de tu empresa?', 'Hablemos de cómo llegar al público que necesitas.'],
  'seo-local': ['¿Quieres que más clientes te encuentren cerca de ti?', 'Cuéntame dónde trabajas y qué servicios quieres dar a conocer.'],
  'servicios-industriales': ['¿Quieres llegar a más clientes del sector industrial?', 'Hablemos de cómo mejorar la captación de consultas comerciales.']
};
const contactButton = (label='Cuéntame tu proyecto', place='section') => `<a class="btn primary" href="${FORM}" data-cta-location="${place}">${label}<span aria-hidden="true">→</span></a>`;
const heroButton = () => `<div class="btns lead-cta-hero">${contactButton('Hablemos de tu proyecto','hero')}</div>`;
const inline = (copy) => `<aside class="lead-cta-inline" aria-label="Consulta sobre tu proyecto"><div class="wrap"><div class="lead-cta-panel"><div><strong>${copy[0]}</strong><p>${copy[1]}</p></div>${contactButton('Cuéntame tu proyecto','middle')}</div></div></aside>`;
const closing = (copy) => `<section class="section compact lead-cta-footer" aria-label="Contacto"><div class="wrap"><div class="contact-card"><div><h2>${copy[0]}</h2><p>${copy[1]}</p></div><div class="contact-actions">${contactButton('Hablemos de tu proyecto','end')}</div></div></div></section>`;
function inSection(html, token, transform) {
  let done=false;
  return html.replace(/<section\b[^>]*>[\s\S]*?<\/section>/gi,section=>{
    const classes=section.match(/^<section\b[^>]*\bclass=["']([^"']*)["']/i)?.[1]?.split(/\s+/)||[];
    if (done || !classes.includes(token)) return section;
    done=true;return transform(section);
  });
}
function lastWrapButton(section) {
  return section.replace(/<\/div>(\s*<\/section>)$/i,heroButton()+'</div>$1');
}
function rewrite(html,route) {
  if (html.includes('data-meridian-conversion-ctas')) return html;
  const isHome=route==='/';
  const hub=route==='/servicios/' || route==='/sectores/';
  const isDetail=/^\/(?:servicios|sectores)\/[^/]+\/$/.test(route);
  const isCase=route.startsWith('/casos/');
  const isCareer=route==='/trayectoria/';
  if (route==='/contacto/') return html.replace('</head>','<link rel="stylesheet" href="/assets/contact-ctas.css" data-meridian-conversion-ctas></head>');
  if (!isHome && !hub && !isDetail && !isCase && !isCareer) return html;
  // Retarget existing action buttons. Keep plain textual links and canonical URLs untouched.
  html=html.replace(/<a\b[^>]*>/gi,tag=>{
    const classes=tag.match(/\bclass=["']([^"']*)["']/i)?.[1]?.split(/\s+/)||[];
    return classes.includes('btn')||classes.includes('navcontact')?tag.replace(/\bhref=(["'])\/contacto\/\1/i,'href="'+FORM+'"'):tag;
  });
  if(isHome){
    html=inSection(html,'hero',s=>s.replace(/<div class="btns">[\s\S]*?<\/div>/i,`<div class="btns">${contactButton('Cuéntame tu proyecto','hero')}<a class="btn secondary" href="/casos/">Ver casos de éxito</a></div>`));
    html=inSection(html,'cases',s=>s+inline(['¿Te gustaría mejorar la captación de tu web?', 'Cuéntame qué quieres conseguir y vemos qué acciones tienen sentido para tu negocio.']));
  }
  if(hub){
    const target=route==='/servicios/'?'servicios':'sectores';
    html=inSection(html,'service-hero',s=>s.replace(/<div class="btns service-hero-actions">[\s\S]*?<\/div>/i,`<div class="btns service-hero-actions">${contactButton('Cuéntame tu proyecto','hero')}<a class="btn secondary" href="#${target}">Explorar ${target}</a></div>`));
  }
  if(isDetail){
    const slug=route.split('/').filter(Boolean).pop();
    html=inSection(html,'service-editorial',s=>s+inline(middleCopy[slug]||['¿Lo vemos aplicado a tu web?','Cuéntame qué quieres mejorar y valoramos juntos los próximos pasos.']));
  }
  if(isCase){
    const slug=route.split('/').filter(Boolean).pop();
    html=inSection(html,route==='/casos/'?'introband':'case-hero',lastWrapButton);
    const copy=caseCopy[slug]||['¿Quieres mejorar los resultados de tu web?', 'Cuéntame qué necesitas y vemos cómo puedo ayudarte.'];
    html=html.replace('</main>',closing(copy)+'</main>');
  }
  if(isCareer){
    html=inSection(html,'career-hero',s=>s.replace(/<\/div>(\s*<figure\b)/i,heroButton()+'</div>$1'));
    html=html.replace('</main>',closing(['¿Necesitas apoyo en tu estrategia SEO?', 'Tanto si tienes una empresa como si buscas colaboración para tu agencia, cuéntame qué necesitas.'])+'</main>');
  }
  return html.replace('</head>','<link rel="stylesheet" href="/assets/contact-ctas.css" data-meridian-conversion-ctas></head>');
}
function applyContactCtas(root) {
  const routes=['/','/casos/','/trayectoria/','/contacto/','/servicios/','/sectores/'];
  for(const group of ['casos','servicios','sectores']) {
    const dir=path.join(root,group);
    if(!fs.existsSync(dir))continue;
    for(const entry of fs.readdirSync(dir,{withFileTypes:true})) {
      if(entry.isDirectory()&&fs.existsSync(path.join(dir,entry.name,'index.html')))routes.push('/'+group+'/'+entry.name+'/');
    }
  }
  let changed=0;
  for(const route of routes){
    const file=path.join(root,route.slice(1),'index.html');
    if(!fs.existsSync(file))continue;
    const before=fs.readFileSync(file,'utf8');
    const after=rewrite(before,route);
    if(after!==before){fs.writeFileSync(file,after);changed++;}
  }
  fs.writeFileSync(path.join(root,'assets','contact-ctas.css'),CSS.trim()+'\n');
  console.log('Meridian SEO conversion actions: '+changed+' pages updated.');
}
module.exports={applyContactCtas,rewrite};
