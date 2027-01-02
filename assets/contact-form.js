/* Three-step contact wizard: native form fallback, Web3Forms delivery and consent-aware analytics. */
(() => {
  const form=document.querySelector('#contact-form');
  if(!form||!form.action.startsWith('https://api.web3forms.com/submit'))return;
  const steps=Array.from(form.querySelectorAll('[data-wizard-step]'));
  const progress=form.querySelector('#contact-progress');
  const count=form.querySelector('#wizard-step-count');
  const name=form.querySelector('#wizard-step-name');
  const segments=Array.from(form.querySelectorAll('.wizard-progress-bars span'));
  const previous=form.querySelector('[data-wizard-back]');
  const next=form.querySelector('[data-wizard-next]');
  const button=form.querySelector('button[type="submit"]');
  const status=document.querySelector('#contact-form-status');
  const fallback=document.querySelector('#contact-form-fallback');
  const fallbackLink=document.querySelector('#contact-form-email-fallback');
  if(steps.length!==3||!progress||!count||!name||!previous||!next||!button||!status||!fallback||!fallbackLink)return;
  // Assign only the supported, pre-approved sector values.
  const prefill=new Map([['reformas',['SEO y web para empresas de reformas','SEO y web para reformas']],['climatizacion',['SEO y web para climatización y aerotermia','SEO y web para climatización']]]);
  const requested=prefill.get(new URLSearchParams(location.search).get('servicio'));
  if(requested){
    const option=form.querySelector('#contact-service-combined');
    if(option){option.value=requested[0];option.checked=true;const label=option.closest('label').querySelector('span');if(label)label.textContent=requested[1];}
  }
  let current=0,sending=false;
  const labels=['Servicio','Proyecto','Contacto'];
  function show(message){status.textContent=message;status.hidden=false;}
  function clearStatus(){status.hidden=true;status.textContent='';fallback.hidden=true;}
  function setStep(index,focus=true){
    current=Math.max(0,Math.min(index,steps.length-1));
    steps.forEach((step,i)=>{step.hidden=i!==current;});
    segments.forEach((segment,i)=>segment.classList.toggle('is-complete',i<=current));
    count.textContent='Paso '+(current+1)+' de '+steps.length;
    name.textContent=labels[current];
    previous.hidden=current===0;next.hidden=current===steps.length-1;button.hidden=current!==steps.length-1;
    if(focus){
      const heading=steps[current].querySelector('h2');heading?.focus({preventScroll:true});
      const box=form.getBoundingClientRect();
      if(box.top<75||box.top>innerHeight-100)form.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  function firstInvalid(step){return Array.from(step.querySelectorAll('input,textarea,select')).find(field=>field.willValidate&&!field.validity.valid);}
  function advance(){
    if(sending)return;
    const invalid=firstInvalid(steps[current]);
    if(invalid){invalid.reportValidity();return;}
    clearStatus();setStep(current+1);
  }
  form.noValidate=true;form.classList.add('is-enhanced');progress.hidden=false;
  setStep(0,false);
  next.addEventListener('click',advance);
  previous.addEventListener('click',()=>{if(!sending){clearStatus();setStep(current-1);}});
  const email='miguelmerida.seo@gmail.com';
  function emailDraft(data){
    const fields={name:'Nombre',email:'Correo',website:'Web',service:'Servicio',message:'Mensaje'};
    const body=Object.entries(fields).filter(([k])=>String(data.get(k)||'').trim()).map(([k,label])=>label+': '+data.get(k)).join('\n\n');
    return 'mailto:'+email+'?subject='+encodeURIComponent('Consulta desde mi web')+'&body='+encodeURIComponent(body);
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(sending)return;
    if(current<steps.length-1){advance();return;}
    // Validate every step before delivery, and reveal any invalid field.
    for(let i=0;i<steps.length;i++){
      const invalid=firstInvalid(steps[i]);
      if(invalid){if(i!==current)setStep(i,false);invalid.reportValidity();return;}
    }
    const data=new FormData(form);
    if(data.get('botcheck')){show('No se ha podido validar el formulario. Puedes contactar directamente por correo.');fallback.hidden=false;return;}
    sending=true;button.disabled=true;previous.disabled=true;button.textContent='Enviando…';form.setAttribute('aria-busy','true');fallback.hidden=true;
    show('Enviando tu mensaje…');
    fallbackLink.href=emailDraft(data);
    let timer,controller;
    try{
      controller=new AbortController();
      timer=setTimeout(()=>controller.abort(),20000);
      const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(Object.fromEntries(data)),signal:controller.signal});
      const result=await response.json();
      if(!response.ok||result.success!==true)throw new Error('El servicio no ha confirmado el envío');
      show('¡Gracias! Tu mensaje se ha enviado.');
      // Only count successful deliveries, and only with analytics consent.
      try { await window.meridianTrackLead?.(); } catch {}
      location.assign('/contacto/gracias/');
    }catch(error){
      show('No se ha podido confirmar el envío. Tus datos siguen en el formulario: puedes volver a intentarlo o enviarme un correo directamente.');
      fallback.hidden=false;
    }finally{
      if(timer)clearTimeout(timer);
      sending=false;button.disabled=false;previous.disabled=false;button.textContent='Enviar consulta';form.removeAttribute('aria-busy');
    }
  });
})();