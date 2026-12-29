const stages=JSON.parse(document.getElementById('trajectory-data').textContent);const tracks=[...document.querySelectorAll('.timeline-track')];const q=id=>document.getElementById(id);
function choose(key,expand=true){const stage=stages.find(x=>x.key===key);if(!stage)return;tracks.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.stage===key)));q('selected-period').textContent=stage.period;q('selected-company').textContent=stage.company;q('selected-role').textContent=stage.role;q('selected-focus').textContent=stage.focus;q('selected-desc').textContent=stage.desc;q('selected-link').href='#etapa-'+key;if(expand){const detail=document.querySelector('#etapa-'+key+' details');if(detail)detail.open=true;}}
tracks.forEach(t=>t.addEventListener('click',()=>choose(t.dataset.stage)));
const panel=document.querySelector('.trajectory-panel');if('IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){panel.classList.add('will-animate');const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){panel.classList.add('is-visible');io.disconnect()}},{threshold:.2});io.observe(panel)}

const careerDetails=[...document.querySelectorAll('.career-expand')];
careerDetails.forEach(detail=>detail.addEventListener('toggle',()=>{if(detail.open)choose(detail.dataset.stage,false)}));
q('selected-link').addEventListener('click',()=>{const key=q('selected-link').hash.slice(7);const detail=document.querySelector('#etapa-'+key+' details');if(detail)detail.open=true});
function showHashStage(){const key=location.hash.match(/^#etapa-(freelance|conecta|jer|eskimoz)$/)?.[1];if(key)choose(key)}
window.addEventListener('hashchange',showHashStage);showHashStage();

// Accessible expertise switcher, with arrow-key and Home/End navigation.
const competencyTabs=[...document.querySelectorAll('.competency-tab')];
function selectCompetency(index,focus=false){competencyTabs.forEach((tab,i)=>{const active=i===index;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;const content=document.getElementById(tab.getAttribute('aria-controls'));if(content)content.hidden=!active;});if(focus)competencyTabs[index].focus();}
competencyTabs.forEach((tab,index)=>{tab.addEventListener('click',()=>selectCompetency(index));tab.addEventListener('keydown',event=>{let next=index;if(event.key==='ArrowRight')next=(index+1)%competencyTabs.length;else if(event.key==='ArrowLeft')next=(index-1+competencyTabs.length)%competencyTabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=competencyTabs.length-1;else return;event.preventDefault();selectCompetency(next,true);});});
