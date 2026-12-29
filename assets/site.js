
const menu=document.getElementById('menubtn'), links=document.getElementById('navlinks');
if(menu&&links){menu.onclick=()=>{let open=links.classList.toggle('open'); menu.setAttribute('aria-expanded',String(open))};links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.setAttribute('aria-expanded','false')}))}
