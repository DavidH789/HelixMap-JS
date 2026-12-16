/* Display-only distance field for the Natural Earth world map. */
(function () {
  'use strict';
  const resolution = 8; // grid cells per degree, ~14 km at the equator
  const width = 360 * resolution, height = width / 2;
  const radians = Math.PI / height, earth = 6371;
  const latSin = new Float64Array(height), latCos = new Float64Array(height);
  const lonCos = new Float64Array(width);
  for (let x = 0; x < width; x++) lonCos[x] = Math.cos(x * radians);
  for (let y = 0; y < height; y++) {
    latSin[y] = Math.cos((y + .5) * radians);
    latCos[y] = Math.sin((y + .5) * radians);
  }

  // Use the main landmass and nearby islands. A distant dependency should
  // not generate another full-strength copy of the same country signal.
  const shapes = new WeakMap();
  function footprint(feature) {
    if (shapes.has(feature)) return shapes.get(feature);
    const geo = feature.geometry;
    const parts = geo.type === 'MultiPolygon'
      ? geo.coordinates.map(coordinates => ({type:'Polygon', coordinates})) : [geo];
    let main, largest=-1;
    for(const part of parts) {
      const area=d3.geoArea(part);
      if(area>largest){main=part;largest=area;}
    }
    const center = d3.geoCentroid(main);
    const origin = Math.round(center[0] * resolution);
    const projection = d3.geoEquirectangular().rotate([-origin / resolution, 0])
      .scale(1 / radians).translate([width / 2, height / 2]);
    const path = d3.geoPath(projection);
    const [[x0,y0],[x1,y1]] = path.bounds(main);
    const nearby = parts.filter(part => {
      if (part === main) return true;
      const [x,y] = projection(d3.geoCentroid(part));
      const dx = Math.max(x0-x, x-x1, 0) * Math.cos(center[1]*Math.PI/180);
      return Math.hypot(dx, Math.max(y0-y, y-y1, 0)) * radians * earth <= 550;
    });
    const shape = {type:'GeometryCollection', geometries:nearby};
    const result = {shape, origin, projection, bounds:path.bounds(shape)};
    shapes.set(feature, result);
    return result;
  }

  // Rotate the longitude seam away from each source. The cropped mask
  // includes the full smoothing radius, even at high latitudes.
  function crop(bounds, radius) {
    const [[x0,y0],[x1,y1]] = bounds;
    const dy = Math.ceil(radius / earth / radians) + 2;
    const polarDistance = Math.min(y0,height-y1);
    const dx = polarDistance <= dy ? width/2 :
      Math.ceil(Math.asin(Math.sin(dy*radians)/Math.sin(polarDistance*radians))/radians)+2;
    const left = Math.max(0,Math.floor(x0)-dx), top = Math.max(0,Math.floor(y0)-dy);
    return {left, top, w:Math.min(width,Math.ceil(x1)+dx)-left,
      h:Math.min(height,Math.ceil(y1)+dy)-top};
  }

  // Propagate nearest boundary coordinates in two opposite sweeps.
  // Compare great-circle distances directly, not lengths of grid paths.
  function borderDistances(mask, w, h, top) {
    const nearest = new Int32Array(w*h).fill(-1);
    const cosine = new Float64Array(w*h).fill(-1);
    for (let i=0; i<mask.length; i++) {
      if (mask[i] && (!mask[i-1] || !mask[i+1] || !mask[i-w] || !mask[i+w])) {
        nearest[i]=i;
        cosine[i]=1;
      }
    }
    function consider(i,j,x,y) {
      const seed = nearest[j];
      if (seed < 0) return;
      const sy = top + Math.floor(seed/w);
      const dot = latSin[y]*latSin[sy] + latCos[y]*latCos[sy]*lonCos[Math.abs(x-seed%w)];
      if (dot > cosine[i]) {
        cosine[i]=dot;
        nearest[i]=seed;
      }
    }
    for (const dir of [1,-1]) {
      for (let row=dir===1?0:h-1; row>=0 && row<h; row+=dir) {
        const y=top+row, prev=row-dir;
        for (let x=dir===1?0:w-1; x>=0 && x<w; x+=dir) {
          const i=row*w+x;
          if (cosine[i]===1) continue;
          if (x-dir>=0 && x-dir<w) consider(i,i-dir,x,y);
          if (prev>=0 && prev<h) {
            const j=prev*w+x;
            consider(i,j,x,y);
            if (x>0) consider(i,j-1,x,y);
            if (x<w-1) consider(i,j+1,x,y);
          }
        }
      }
    }
    return cosine;
  }

  // Cached distances contain only atlas geometry. Toggling a layer or
  // palette does not require rasterizing the same coastlines again.
  const distances=new Map();
  const byteLimit=24*1024*1024;
  let bytes=0;
  function countryField(feature,radius) {
    const cached=distances.get(feature);
    if(cached) {
      distances.delete(feature);
      if(cached.radius>=radius) {
        distances.set(feature,cached);
        return cached;
      }
      bytes-=cached.km.byteLength;
    }
    const {shape,origin,projection,bounds} = footprint(feature);
    const box = crop(bounds,radius);
    const {left,top,w,h} = box;
    const canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const ctx=canvas.getContext('2d');
    ctx.translate(-left,-top);
    ctx.beginPath();
    d3.geoPath(projection,ctx)(shape);
    ctx.fill('evenodd');
    const rgba=ctx.getImageData(0,0,w,h).data;
    const mask=new Uint8Array(w*h);
    for(let i=0;i<mask.length;i++) mask[i]=rgba[i*4+3] >= 96 ? 1 : 0;
    // Retain very small island states even if they span less than a cell.
    if(!mask.includes(1)) {
      const [x,y]=projection(d3.geoCentroid(shape));
      mask[Math.floor(y-top)*w+Math.floor(x-left)]=1;
    }
    const cosine=borderDistances(mask,w,h,top);
    const km=new Int16Array(w*h);
    for(let i=0;i<km.length;i++){
      const distance=Math.round(earth*Math.acos(Math.min(1,cosine[i])));
      km[i]=mask[i]?-distance:distance;
    }
    const result={...box,origin,km,radius};
    while(bytes+km.byteLength>byteLimit && distances.size) {
      const oldest=distances.keys().next().value;
      bytes-=distances.get(oldest).km.byteLength;
      distances.delete(oldest);
    }
    distances.set(feature,result);
    bytes+=km.byteLength;
    return result;
  }

  function pointField(point,radius) {
    const origin=Math.round(point.lon*resolution);
    const x=width/2+point.lon*resolution-origin, y=(90-point.lat)*resolution;
    const box=crop([[x,y],[x,y]],radius);
    const offsets=new Float64Array(box.w);
    for(let i=0;i<box.w;i++) offsets[i]=Math.cos((box.left+i+.5-x)*radians);
    return {...box,origin,offsets,sin:Math.cos(y*radians),cos:Math.sin(y*radians)};
  }

  // Negative distances are inside the country. The two curves meet at
  // the border, then the exterior tail reaches zero at the selected range.
  function falloff(distance,radius,country) {
    if(country && distance<=0) return 1-.13*Math.exp(distance/100);
    if(distance>=radius)return 0;
    const t=distance/radius;
    const fade=(1-t)*(1-t)*(1+2*t);
    return country ? .87*fade*Math.sqrt(fade)/(1+4.8*t+9*t*t) : fade/(1+12*t*t);
  }

  function addSource(grid,source,radius,peak) {
    const {w,h,top,left,origin,km}=source;
    const cutoff=Math.cos(radius/earth);
    for(let y=0; y<h; y++) {
      const row=top+y, offset=row*width;
      for(let x=0; x<w; x++) {
        let distance;
        if(km) {
          distance=km[y*w+x];
          if(distance>=radius) continue;
        } else {
          const dot=latSin[row]*source.sin+latCos[row]*source.cos*source.offsets[x];
          if(dot<=cutoff)continue;
          distance=earth*Math.acos(Math.min(1,dot));
        }
        const value=peak*falloff(distance,radius,!!km);
        const index=offset+(left+x+origin+width)%width;
        // Smooth maximum: overlapping fields never dilute a nearby peak.
        grid[index]+=value*value*value*value;
      }
    }
  }

  function render(points,radius,projection,W,H,palette) {
    const grid=new Float32Array(width*height);
    const max=Math.max(...points.map(p=>p.pct||0));
    for(const p of points) {
      const source=p.feature ? countryField(p.feature,radius) : pointField(p,radius);
      addSource(grid,source,radius,p.strength ?? Math.pow(p.pct/max,.42));
    }
    for(let i=0;i<grid.length;i++) if(grid[i]) grid[i]=Math.min(1,Math.sqrt(Math.sqrt(grid[i])));
    const canvas=document.createElement('canvas');
    const w=canvas.width=W*2, h=canvas.height=H*2;
    const ctx=canvas.getContext('2d'), img=ctx.createImageData(w,h);
    // Natural Earth has horizontal parallels, with longitude linear on
    // each row. Inverting once per row also keeps zooming inexpensive.
    const cx=projection([0,0])[0];
    for(let y=0;y<h;y++) {
      const lat=projection.invert([cx,(y+.5)/2])[1];
      if(!Number.isFinite(lat)||Math.abs(lat)>90) continue;
      const half=2*(projection([180,lat])[0]-cx);
      const sy=Math.max(0,Math.min(height-1,(90-lat)*resolution-.5));
      const row=Math.floor(sy), fy=sy-row;
      const a=row*width,b=Math.min(height-1,row+1)*width;
      for(let x=0;x<w;x++) {
        const u=(x+.5-2*cx)/half;
        if(Math.abs(u)>1)continue;
        const sx=(u+1)*width/2-.5;
        const left=Math.floor(sx),fx=sx-left,l=(left+width)%width,r=(l+1)%width;
        const strength=(1-fy)*((1-fx)*grid[a+l]+fx*grid[a+r])+
          fy*((1-fx)*grid[b+l]+fx*grid[b+r]);
        if(strength<.001) continue;
        const rgb=palette[Math.round(strength*(palette.length-1))], i=(y*w+x)*4;
        img.data[i]=rgb[0];img.data[i+1]=rgb[1];img.data[i+2]=rgb[2];
        img.data[i+3]=255*Math.min(1,7*strength);
      }
    }
    ctx.putImageData(img,0,0);
    return canvas.toDataURL('image/png');
  }

  if(typeof window!=='undefined') window.HelixMapGradient={render};
  else if(typeof module!=='undefined') module.exports={borderDistances,falloff,resolution};
})();
