/* Static contact form: prepare a draft in the visitor's mail application. */
(() => {
  const form=document.getElementById('contact-form'), status=document.getElementById('contact-form-status');
  if(!form||!status)return;
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const data=new FormData(form);
    const get=key=>String(data.get(key)||'').trim();
    const lines=[
      'Nombre: '+get('name'),
      'Correo: '+get('email'),
      ...(get('company')?['Empresa: '+get('company')]:[]),
      ...(get('website')?['Web: '+get('website')]:[]),
      ...(get('service')?['Servicio: '+get('service')]:[]),
      '',
      get('message')
    ];
    const subject='Consulta SEO — '+get('name');
    const href='mailto:miguelmerida.seo@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\n'));
    status.hidden=false;
    status.textContent='Revisa el mensaje que se abrirá en tu aplicación de correo y pulsa Enviar. Si no se abre, puedes escribirme directamente a miguelmerida.seo@gmail.com.';
    window.location.href=href;
  });
})();