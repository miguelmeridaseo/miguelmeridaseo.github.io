/* Send through the authorized Web3Forms free plan with an accessible email fallback. */
(() => {
  const form=document.querySelector('#contact-form');
  if(!form||!form.action.startsWith('https://api.web3forms.com/submit'))return;
  const serviceOptions=new Map([['reformas','SEO y web para empresas de reformas'],['climatizacion','SEO y web para climatización y aerotermia']]);
  const requestedService=serviceOptions.get(new URLSearchParams(location.search).get('servicio'));
  if(requestedService){
    const service=form.querySelector('#contact-service');
    if(service&&Array.from(service.options).some(option=>option.value===requestedService))service.value=requestedService;
  }
  const button=form.querySelector('button[type="submit"]');
  const status=document.querySelector('#contact-form-status');
  const fallback=document.querySelector('#contact-form-fallback');
  const fallbackLink=document.querySelector('#contact-form-email-fallback');
  const email='miguelmerida.seo@gmail.com';
  let sending=false;
  function show(message){status.textContent=message;status.hidden=false;}
  function emailDraft(data){
    const labels={name:'Nombre',email:'Correo',company:'Empresa',website:'Web',service:'Servicio',message:'Mensaje'};
    const body=Object.entries(labels).filter(([k])=>String(data.get(k)||'').trim()).map(([k,label])=>label+': '+data.get(k)).join('\n\n');
    return 'mailto:'+email+'?subject='+encodeURIComponent('Consulta desde mi web')+'&body='+encodeURIComponent(body);
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(sending||!form.reportValidity())return;
    const data=new FormData(form);
    if(data.get('botcheck')){show('No se ha podido validar el formulario. Puedes contactar directamente por correo.');fallback.hidden=false;return;}
    sending=true;button.disabled=true;button.textContent='Enviando…';form.setAttribute('aria-busy','true');fallback.hidden=true;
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
      sending=false;button.disabled=false;button.textContent='Enviar mensaje';form.removeAttribute('aria-busy');
    }
  });
})();