
/* Native disclosure enhancement: desktop hover, mouse/touch, keyboard, Escape. */
(() => {
  document.querySelectorAll('.service-nav').forEach(group=>{
  const disclosure=group?.querySelector('.service-disclosure');
  const summary=disclosure?.querySelector('summary');
  if(!disclosure||!summary)return;
  const hover=matchMedia('(min-width:951px) and (hover:hover) and (pointer:fine)');
  let hovered=false,pinned=false;
  const close=()=>{disclosure.open=false;hovered=false;pinned=false;};
  const closeOthers=()=>document.querySelectorAll('.service-nav').forEach(other=>{if(other!==group)other.dispatchEvent(new Event('close-disclosure'))});
  group.addEventListener('close-disclosure',close);
  group.addEventListener('pointerenter',e=>{
    if(hover.matches&&e.pointerType==='mouse'&&!disclosure.open){closeOthers();hovered=true;disclosure.open=true;}
  });
  group.addEventListener('pointerleave',e=>{
    if(hover.matches&&e.pointerType==='mouse'&&!pinned&&!disclosure.contains(document.activeElement))close();
  });
  summary.addEventListener('click',e=>{
    closeOthers();
    if(disclosure.open&&hovered&&!pinned){e.preventDefault();hovered=false;pinned=true;return;}
    pinned=!disclosure.open;hovered=false;
  });
  document.addEventListener('pointerdown',e=>{if(!group.contains(e.target))close();});
  document.addEventListener('focusin',e=>{if(!group.contains(e.target))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&disclosure.open){close();summary.focus();}});
  group.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
  const menu=document.getElementById('menubtn');
  menu?.addEventListener('click',()=>{if(menu.getAttribute('aria-expanded')==='false')close();});
  hover.addEventListener?.('change',close);
 });
})();
