(()=>{'use strict';
const form=document.querySelector('[data-blog-search]'),input=document.querySelector('#blog-search'),section=document.querySelector('#ultimos-articulos'),grid=document.querySelector('[data-blog-grid]'),status=document.querySelector('[data-search-status]'),empty=document.querySelector('[data-blog-empty]'),more=document.querySelector('[data-blog-more]'),clear=document.querySelector('[data-blog-clear]');
if(!form||!input||!section||!grid||!status||!empty||!more||!clear)return;
const cards=Array.from(grid.querySelectorAll('[data-blog-entry]')), normalize=s=>s.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(), pageSize=6;
let limit=pageSize;
const render=()=>{const q=normalize(input.value), terms=q.split(/\s+/).filter(Boolean);let n=0;for(const card of cards){const hay=normalize(card.textContent+' '+(card.dataset.topic||''));const matches=terms.every(t=>hay.includes(t));if(matches)n++;card.hidden=!matches||(!q&&n>limit)}empty.hidden=n!==0;more.hidden=!!q||n<=limit;clear.hidden=!q;status.textContent=q?n+' '+(n===1?'artículo encontrado':'artículos encontrados'):''};
form.hidden=false;form.addEventListener('submit',e=>{e.preventDefault();limit=pageSize;render();section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});input.addEventListener('input',()=>{limit=pageSize;render()});more.addEventListener('click',()=>{limit+=pageSize;render()});clear.addEventListener('click',()=>{input.value='';limit=pageSize;render();input.focus()});render();
})();
