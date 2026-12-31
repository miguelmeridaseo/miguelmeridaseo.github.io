/* Interactive raster map of Toledo from OpenStreetMap. No WebGL, dependencies or API keys. */
(() => {
  const size=256, initialZoom=13, minZoom=11, maxZoom=16;
  const lat=39.8559, lon=-4.0243;
  function projection(z){const world=size*2**z, sine=Math.sin(lat*Math.PI/180);return {x:(lon+180)/360*world,y:(.5-Math.log((1+sine)/(1-sine))/(4*Math.PI))*world};}
  document.querySelectorAll('[data-location-map]').forEach(view=>{
    const layer=view.querySelector('.location-tiles'),status=view.querySelector('.location-map-status'),buttons=[...view.querySelectorAll('[data-map-zoom]')];
    const container=view.closest('.location-map'),gate=container.querySelector('[data-map-gate]'),show=container.querySelector('[data-map-show]'),hide=container.querySelector('[data-map-hide]');
    if(!gate||!show||!hide)return;
    show.hidden=false;
    let zoom=initialZoom,center=projection(zoom),started=false,drag=null,tiles=new Map(),raf=0,generation=0;
    function schedule(){if(!started||raf)return;raf=requestAnimationFrame(()=>{raf=0;render();});}
    function render(){
      const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;
      const extent=size*2**zoom;center.y=Math.max(0,Math.min(extent,center.y));center.x=((center.x%extent)+extent)%extent;
      const x0=center.x-w/2,y0=center.y-h/2, limit=2**zoom, wanted=new Set(),current=++generation;
      layer.style.transform='';
      let pending=0,loaded=0;
      const check=()=>{if(current!==generation)return;if(loaded>0){status.hidden=true;}else if(pending===0){status.textContent='No se ha podido cargar el mapa. Puedes abrirlo desde el enlace inferior.';status.hidden=false;}};
      for(let y=Math.floor(y0/size);y<Math.ceil((y0+h)/size);y++){
        if(y<0||y>=limit)continue;
        for(let x=Math.floor(x0/size);x<Math.ceil((x0+w)/size);x++){
          const tileX=((x%limit)+limit)%limit,key=[zoom,x,y].join('/');
          wanted.add(key);
          let img=tiles.get(key);
          if(!img){img=new Image();img.alt='';img.draggable=false;img.decoding='async';tiles.set(key,img);layer.append(img);
            img.src='https://tile.openstreetmap.org/'+zoom+'/'+tileX+'/'+y+'.png';}
          img.style.left=(x*size-x0)+'px';img.style.top=(y*size-y0)+'px';
          if(img.complete){if(img.naturalWidth)loaded++;}
          else{pending++;img.onload=()=>{loaded++;pending--;check();};img.onerror=()=>{pending--;check();};}
        }
      }
      for(const [key,img] of tiles)if(!wanted.has(key)){img.onload=img.onerror=null;img.remove();tiles.delete(key);}
      buttons.forEach(b=>b.disabled=Number(b.dataset.mapZoom)>0?zoom>=maxZoom:zoom<=minZoom);
      if(!loaded&&pending){status.textContent='Cargando mapa de Toledo…';status.hidden=false;}
      check();
    }
    function changeZoom(delta){const next=Math.max(minZoom,Math.min(maxZoom,zoom+delta));if(next===zoom)return;const ratio=2**(next-zoom);center={x:center.x*ratio,y:center.y*ratio};zoom=next;schedule();}
    function reset(){zoom=initialZoom;center=projection(zoom);schedule();}
    function start(){if(started)return;started=true;gate.hidden=true;view.hidden=false;hide.hidden=false;zoom=initialZoom;center=projection(zoom);render();view.focus();}
    function stop(){if(!started)return;started=false;generation++;if(raf)cancelAnimationFrame(raf);raf=0;drag=null;layer.style.transform='';for(const img of tiles.values()){img.onload=img.onerror=null;img.remove();}tiles.clear();status.textContent='Cargando mapa de Toledo…';status.hidden=false;view.hidden=true;hide.hidden=true;gate.hidden=false;show.focus();}
    show.addEventListener('click',start);hide.addEventListener('click',stop);
    if('ResizeObserver'in window)new ResizeObserver(schedule).observe(view);else window.addEventListener('resize',schedule,{passive:true});
    buttons.forEach(b=>b.addEventListener('click',()=>{if(started)changeZoom(Number(b.dataset.mapZoom));}));
    view.querySelector('[data-map-reset]').addEventListener('click',()=>{if(started)reset();});
    view.addEventListener('keydown',e=>{if(!started||e.target!==view)return;const move={ArrowLeft:[-80,0],ArrowRight:[80,0],ArrowUp:[0,-80],ArrowDown:[0,80]}[e.key];if(move){e.preventDefault();center.x+=move[0];center.y+=move[1];schedule();}else if(e.key==='+'||e.key==='-'||e.key==='='){e.preventDefault();if(started)changeZoom(e.key==='-'?-1:1);}});
    view.addEventListener('pointerdown',e=>{if(!started||e.button!==0||e.target.closest('button'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};view.setPointerCapture(e.pointerId);});
    view.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y;layer.style.transform='translate('+drag.dx+'px,'+drag.dy+'px)';});
    function end(e,commit){if(!drag||drag.id!==e.pointerId)return;if(commit){center.x-=drag.dx;center.y-=drag.dy;}drag=null;layer.style.transform='';schedule();}
    view.addEventListener('pointerup',e=>end(e,true));view.addEventListener('pointercancel',e=>end(e,false));
  });
})();
