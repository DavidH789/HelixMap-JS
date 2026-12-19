/* Keep the SVG for exact boundaries and hit testing at rest. While moving,
   composite the static geography once and move it beneath the live pins. */
(function () {
  'use strict';
  function create(state, host, callbacks) {
    const {svg,g,zoom,W,H}=state;
    const canvas=document.createElement('canvas');
    const resolution=3;
    canvas.width=W*resolution;
    canvas.height=H*resolution;
    canvas.className='hmMotionMap';
    canvas.setAttribute('aria-hidden','true');
    host.insertBefore(canvas,svg.node());
    const land=new Path2D(state.landPath), borders=new Path2D(state.borderPath);
    const polygons=new WeakMap();
    let ready=false, active=false, destroyed=false;
    let pending=0, frame=0, transform=null, previousZoom=1;
    let scale=1, offsetX=0, offsetY=0;
    let lastKey=null;
    function measure() {
      const {width,height}=svg.node().getBoundingClientRect();
      scale=Math.min(width/W,height/H);
      offsetX=(width-scale*W)/2;
      offsetY=(height-scale*H)/2;
    }
    function stroke(ctx,path,color,width) {
      ctx.lineWidth=width;
      ctx.strokeStyle=color;
      ctx.lineJoin='round';
      ctx.stroke(path);
    }
    function build(image,opacity,showBorders,lineWidth) {
      // Rasterize the paths during idle time. A GPU-backed canvas can defer
      // hundreds of individual polygon fills until the first visible frame.
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      if(!ctx)return;
      ctx.setTransform(resolution,0,0,resolution,0,0);
      ctx.clearRect(0,0,W,H);
      const light=document.documentElement.classList.contains('helix-light');
      const line=light?'rgba(255,255,255,.78)':'rgba(185,190,224,.42)';
      const gradient=g.classed('hm009GradientActive');
      if(gradient) {
        ctx.fillStyle=light?'#efeffb':'#1a2233';
        ctx.fill(land,'evenodd');
        if(image) {
          ctx.save();
          ctx.globalCompositeOperation='source-atop';
          ctx.globalAlpha=opacity;
          ctx.drawImage(image,0,0,W,H);
          ctx.restore();
        }
      } else {
        g.selectAll('path.hmCountryPath').each(function(){
          let shape=polygons.get(this);
          if(!shape){shape=new Path2D(this.getAttribute('d'));polygons.set(this,shape);}
          ctx.fillStyle=this.getAttribute('fill');
          ctx.fill(shape,'evenodd');
        });
      }
      if(gradient||showBorders)stroke(ctx,land,light?'#ffffffdf':'#b8cff899',.25);
      if(showBorders)stroke(ctx,borders,line,lineWidth/resolution);
      ready=true;
    }
    function invalidate(url,opacity,showBorders,lineWidth) {
      const key=[url,opacity,showBorders,lineWidth,document.documentElement.classList.contains('helix-light')];
      if(url && lastKey && key.every((v,i)=>v===lastKey[i]))return;
      lastKey=key;
      ready=false;
      if(pending)cancelIdleCallback(pending);
      if(active)finish();
      // Decode off the event path. A superseded result must never paint a new kit.
      const schedule=image=>{
        if(destroyed||lastKey!==key)return;
        pending=requestIdleCallback(()=>{
          pending=0;
          if(!destroyed && lastKey===key)build(image,opacity,showBorders,lineWidth);
        },{timeout:120});
      };
      if(url){
        const image=new Image();
        image.src=url;
        image.decode().then(()=>schedule(image),()=>{ /* retain the vector view */ });
      } else schedule(null);
    }
    function draw() {
      frame=0;
      if(!transform||destroyed)return;
      const t=transform;
      if(ready) {
        if(!active) {
          measure();
          active=true;
          host.classList.add('hmMapMoving');
        }
        canvas.style.transform='translate3d('+(offsetX+scale*t.x)+'px,'+
          (offsetY+scale*t.y)+'px,0) scale('+(scale*t.k/resolution)+')';
      }
      g.attr('transform',t);
      if(previousZoom!==t.k) {
        callbacks.markers(t.k);
        previousZoom=t.k;
      }
    }
    function finish() {
      if(frame)cancelAnimationFrame(frame);
      frame=0;
      if(!transform)return;
      const t=transform;
      transform=null;
      if(active){host.classList.remove('hmMapMoving');active=false;}
      g.attr('transform',t);
      if(previousZoom!==t.k)callbacks.markers(t.k);
      previousZoom=t.k;
      callbacks.scale(t);
      callbacks.labels();
    }
    zoom.on('zoom.motion',event=>{
      if(!transform)callbacks.hideTooltip();
      transform=event.transform;
      if(!frame)frame=requestAnimationFrame(draw);
    }).on('end.motion',finish);
    return {invalidate, moving:()=>!!transform, destroy(){
      destroyed=true;
      if(frame)cancelAnimationFrame(frame);
      if(pending)cancelIdleCallback(pending);
      zoom.on('.motion',null);
      host.classList.remove('hmMapMoving');
      canvas.remove();
    }};
  }
  window.HelixMapMotion={create};
})();
