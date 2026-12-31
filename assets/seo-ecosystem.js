(()=>{const root=document.querySelector('[data-eco]');if(!root)return;const links=Array.from(root.querySelectorAll('.eco-node'));const panels=Array.from(root.querySelectorAll('.eco-detail'));if(!links.length||links.length!==panels.length)return;
function select(link){const id=link.getAttribute('aria-controls');if(!panels.some(panel=>panel.id===id))return;links.forEach(item=>item.setAttribute('aria-expanded',String(item===link)));panels.forEach(panel=>{panel.hidden=panel.id!==id;});}
links.forEach(link=>{link.addEventListener('click',event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();select(link);});});
select(links.find(link=>link.hash===location.hash)||links[0]);
window.addEventListener('hashchange',()=>{const match=links.find(link=>link.hash===location.hash);if(match)select(match);});
})();