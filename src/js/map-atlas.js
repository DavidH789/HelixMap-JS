/* Full map presentation. Keep Oracle distances separate from model contributions. */
(function () {
  'use strict';
  const snapshots = new WeakMap();
  function register(rows, distances, evidence) {
    const trusted = new Map();
    for (const [code, dist] of Object.entries(distances)) {
      const ev = evidence[code];
      if (!ev?.sufficient || ev.source !== 'trusted' || !['A','B'].includes(ev.tier) ||
          !Number.isFinite(dist) || dist < 0 || dist > 1 || !ev.nTrust) continue;
      trusted.set(code, {dist, tier:ev.tier, n:ev.nTrust});
    }
    snapshots.set(rows, trusted);
  }

  const icons = {
    expand:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
    shrink:'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
    focus:'M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3m0 8v3a1 1 0 0 1-1 1h-3m-8 0H5a1 1 0 0 1-1-1v-3M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    style:'M4 6h5m4 0h7M4 12h10m4 0h2M4 18h2m4 0h10M13 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m5 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-8 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    close:'M6 6l12 12M18 6 6 18'
  };
  function el(tag, cls, text) {
    const node=document.createElement(tag);
    if(cls) node.className=cls;
    if(text!=null) node.textContent=text;
    return node;
  }
  function button(text, onClick, cls='') {
    const node=el('button',cls,text);
    node.type='button';
    node.onclick=onClick;
    return node;
  }
  function icon(node, name, label) {
    node.title=label;
    node.setAttribute('aria-label',label);
    node.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
  }
  const percent=value=>value.toFixed(1)+'%';
  const distance=value=>'d = '+value.toFixed(4);
  function create(api) {
    const {canvas, state, tr, read, write, controls, repaint, layer, mode}=api;
    const tip=document.getElementById('hmWorldMapFullTooltip');
    if(tip)canvas.append(tip);
    const bar=el('div','hmAtlasBar');
    const drawer=el('section','hmAtlasDrawer');
    const clear=button('',()=>{selection.clear();close();repaint();},'hmAtlasClear');
    clear.hidden=drawer.hidden=true;
    const focus=button('',()=>open('focus'));
    const style=button('',()=>open('style'));
    const expand=button('',async()=>{
      if(document.fullscreenElement===canvas) await document.exitFullscreen();
      else if(canvas.classList.contains('hmAtlasExpanded')) {canvas.classList.remove('hmAtlasExpanded');sync();}
      else {
        try { await canvas.requestFullscreen(); }
        catch { canvas.classList.toggle('hmAtlasExpanded');sync(); }
      }
    });
    const notice=el('div','hmAtlasNotice');
    notice.hidden=true;
    bar.append(focus,style,expand);
    canvas.append(bar,drawer,clear,notice);
    const selection=new Set();
    let catalog=[],current=[],lastRows,lastLayer,lastMode,active='',returnTo=null;
    const enabled=()=>document.documentElement.dataset.hmUi==='scientific';
    const expanded=()=>document.fullscreenElement===canvas||canvas.classList.contains('hmAtlasExpanded');
    const sim=()=>mode()==='similarity';
    const value=r=>sim()?distance(r.dist):percent(r.pct);
    const sort=(a,b)=>sim()?a.dist-b.dist:b.pct-a.pct;
    const paletteNames=[
      ['purple','Purple','Фіолетова'],['ocean','Ocean','Океан'],['emerald','Emerald','Смарагдова'],
      ['sunset','Sunset','Захід сонця'],['blue','Blue','Синя'],['heat','Heat','Теплова']
    ];
    function close() {
      drawer.hidden=true;
      drawer.replaceChildren();
      active='';
      focus.setAttribute('aria-expanded','false');
      style.setAttribute('aria-expanded','false');
    }
    function header(type, text) {
      close();
      active=type;
      const head=el('div','hmAtlasHead');
      const dismiss=button('',()=>{close();returnTo?.focus({preventScroll:true});});
      icon(dismiss,'close',tr('Close','Закрити'));
      head.append(el('strong','',text),dismiss);
      drawer.append(head);
      drawer.dataset.panel=type;
      drawer.hidden=false;
      drawer.scrollTop=0;
      if(type!=='card') (type==='focus'?focus:style).setAttribute('aria-expanded','true');
    }
    function open(type) {
      if(active===type)return close();
      returnTo=type==='focus'?focus:style;
      if(type==='focus') focusPanel(); else stylePanel();
    }
    function sync() {
      icon(focus,'focus',tr('Focus on populations','Фокус на популяціях'));
      icon(style,'style',tr('Layers and appearance','Шари й оформлення'));
      icon(expand,expanded()?'shrink':'expand',expanded()?tr('Exit full screen','Вийти з повноекранного режиму'):tr('Full screen','На весь екран'));
      canvas.style.setProperty('--atlas-line',read('hm_atlas_line','1.05')+'px');
      canvas.classList.toggle('hmAtlasNoBorders',!api.borders());
      clear.hidden=!selection.size;
      clear.textContent=tr('Focus','Фокус')+' · '+selection.size+'  ×';
      clear.title=tr('Show all','Показати всі');
    }
    document.addEventListener('fullscreenchange',sync);
    document.addEventListener('keydown',event=>{
      if(event.key!=='Escape')return;
      if(active){close();returnTo?.focus({preventScroll:true});}
      else if(canvas.classList.contains('hmAtlasExpanded')) {canvas.classList.remove('hmAtlasExpanded');sync();}
    });
    canvas.addEventListener('pointerdown',e=>{
      if(!drawer.contains(e.target)&&!bar.contains(e.target))close();
    });
    function source(code) {
      const marker=api.markers.find(m=>m.code===code);
      if(marker)return {kind:'diaspora',code,lon:marker.lon,lat:marker.lat};
      const center=api.centers[code];
      if(center)return {kind:'population',code,lon:center[0],lat:center[1]};
      const nation=api.nations.find(n=>n.pops.includes(code));
      const feature=nation && api.findFeature(nation,state.features);
      return feature?{kind:'country',code:nation.names[0],feature}:null;
    }
    function label(code,p) {
      if(p.kind==='region')return api.pointLabel(p).split(' · ').slice(1).join(' · ').split(' — ')[0];
      if(p.kind==='diaspora'){
        const m=api.markers.find(m=>m.code===code);
        return tr(m.label,m.labelUk);
      }
      const meta=typeof POP_META!=='undefined' && POP_META.find(m=>m.code===code);
      return meta?helixPopDisplayName(code,meta.name):code;
    }
    function prepare(rows,points,matched) {
      const view=mode(), filter=layer();
      if(rows!==lastRows||view!==lastMode||filter!==lastLayer) {
        selection.clear();
        if(active!=='style')close();
        lastRows=rows;lastLayer=filter;lastMode=view;
        const side=document.getElementById('hmWorldMapFullDetail');
        if(side)side.replaceChildren(el('span','note',tr('Select a country or point for details.','Натисніть країну або точку, щоб переглянути деталі.')));
      }
      const trusted=snapshots.get(rows)||new Map();
      const raw=new Map(rows.map(row=>[row.pop,row.pct]));
      catalog=[];
      function append(code,p,pct,extra) {
        const key=p.kind==='region'?'region-'+code:code;
        catalog.push({key,code,p,pct,name:label(code,p),...extra});
      }
      if(sim()) {
        for(const [code,ev] of trusted) {
          if(typeof isWeakProxy==='function' && isWeakProxy(code))continue;
          const p=source(code);
          if(p)append(code,p,raw.get(code),ev);
        }
        // Freeze the color scale before layer and focus selection.
        const ds=catalog.map(r=>r.dist),min=Math.min(...ds),max=Math.max(...ds);
        for(const r of catalog) r.strength=max===min ? .55 : .10+.90*(max-r.dist)/(max-min);
        catalog=catalog.filter(r=>r.p.kind==='diaspora'? filter!=='countries':filter!=='jewish');
      } else {
        for(const p of points) {
          if(p.kind==='country') {
            for(const code of matched.get(p.feature).n.pops) {
              if(raw.get(code)>0)append(code,p,raw.get(code),trusted.get(code));
            }
          } else if(view!=='country'||p.kind!=='region') {
            append(p.code,p,p.pct,p.kind==='region'?null:trusted.get(p.code));
          }
        }
      }
      catalog.sort(sort);
      for(const key of selection)if(!catalog.some(r=>r.key===key))selection.delete(key);
      current=selection.size?catalog.filter(r=>selection.has(r.key)):catalog;
      const groups=new Map();
      for(const row of current) {
        const p=row.p;
        // The closest eligible reference represents a country in similarity mode.
        // In contribution mode, selected populations retain their original shares.
        const id=p.feature||row.key;
        if(!groups.has(id))groups.set(id,{...p,pct:0,rows:[]});
        const item=groups.get(id);
        item.rows.push(row);
        if(sim()) {item.dist=item.rows[0].dist;item.strength=item.rows[0].strength;}
        else item.pct+=row.pct;
      }
      notice.hidden=!sim()||!!current.length;
      notice.textContent=tr('No eligible distances in this layer. Analyze a kit or switch layers.','У цьому шарі немає надійних відстаней. Виконайте аналіз або змініть шар.');
      sync();
      if(active==='style')stylePanel();
      else if(active==='focus')focusPanel();
      else if(active==='card')close();
      return [...groups.values()];
    }

    function move(items, zoomIn=false) {
      if(!state.svg||!items.length)return;
      const coords=items.map(r=>{
        const p=r.p;
        return state.projection(p.feature?d3.geoCentroid(mainland(p.feature)):[p.lon,p.lat]);
      }).filter(p=>p&&p.every(Number.isFinite));
      if(!coords.length)return;
      const [x0,x1]=d3.extent(coords,c=>c[0]),[y0,y1]=d3.extent(coords,c=>c[1]);
      const limit=zoomIn?Math.min(14,Math.max(5,d3.zoomTransform(state.svg.node()).k*1.6)):5;
      const k=Math.min(limit, .68*state.W/Math.max(1,x1-x0), .65*state.H/Math.max(1,y1-y0));
      state.svg.interrupt().transition().duration(390).call(state.zoom.transform,
        d3.zoomIdentity.translate(state.W/2,state.H/2).scale(Math.max(1,k)).translate(-(x0+x1)/2,-(y0+y1)/2));
    }
    function mainland(feature) {
      const g=feature.geometry;
      if(g.type!=='MultiPolygon')return g;
      return d3.greatest(g.coordinates.map(coordinates=>({type:'Polygon',coordinates})),p=>d3.geoArea(p));
    }
    function apply(keys) {
      selection.clear();
      for(const key of keys)selection.add(key);
      close();repaint();
      if(selection.size)move(current);
    }
    function rowLabel(row) {
      const label=el('span','hmAtlasName',row.name);
      const sub=row.p.feature?api.countryName(row.p.code)+' · '+row.code:row.code;
      label.append(el('small','',sub));
      return label;
    }
    function focusPanel() {
      header('focus',tr('Population focus','Фокус на популяціях'));
      const chosen=new Set(selection);
      const input=el('input','hmAtlasSearch');
      input.type='search';input.placeholder=tr('Country, group or code','Країна, група або код');
      input.setAttribute('aria-label',input.placeholder);
      const list=el('div','hmAtlasList'), foot=el('div','hmAtlasActions');
      const ok=button('',()=>apply(chosen),'hmAtlasPrimary');
      const refresh=()=>{ok.textContent=chosen.size?tr('Show','Показати')+' ('+chosen.size+')':tr('Show all','Показати всі');};
      function fill() {
        list.replaceChildren();
        const q=input.value.toLowerCase().trim();
        for(const row of catalog) {
          const name=rowLabel(row);
          if(q && !(name.textContent+' '+row.p.code).toLowerCase().includes(q))continue;
          const line=el('label','hmAtlasRow'),cb=el('input');
          cb.type='checkbox';cb.checked=chosen.has(row.key);
          cb.onchange=()=>{if(cb.checked)chosen.add(row.key);else chosen.delete(row.key);refresh();};
          line.append(cb,name,el('b','',value(row)));list.append(line);
        }
        if(!list.childElementCount)list.append(el('p','',tr('No matching signals in this layer.','У цьому шарі немає відповідних сигналів.')));
        refresh();
      }
      input.oninput=fill;
      foot.append(button(tr('Clear','Очистити'),()=>{chosen.clear();fill();}),ok);
      drawer.append(input,list,foot);
      fill();
    }
    function cardArtwork(feature,kind){
      const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
      svg.setAttribute('viewBox','0 0 108 84');svg.setAttribute('aria-hidden','true');
      if(feature){
        const shape=mainland(feature),projection=d3.geoMercator().fitExtent([[9,8],[99,76]],shape);
        const path=document.createElementNS(ns,'path');
        path.setAttribute('d',d3.geoPath(projection)(shape));svg.append(path);
      }else{
        const path=document.createElementNS(ns,'path');
        path.setAttribute('d','M25 54L53 24 83 51M25 54L55 66 83 51');
        path.setAttribute('class','hmCardConnections');svg.append(path);
        for(const [cx,cy,r] of [[25,54,6],[53,24,8],[83,51,6],[55,66,4]]){
          const circle=document.createElementNS(ns,'circle');
          circle.setAttribute('cx',cx);circle.setAttribute('cy',cy);circle.setAttribute('r',r);svg.append(circle);
        }
      }
      const box=el('div','hmCardArtwork');
      box.dataset.kind=kind;box.append(svg);return box;
    }
    function card(feature, point, row) {
      if(!enabled())return false;
      const name=feature?api.countryName(feature.properties.name):row?.name||pointLabelName(point);
      let refs=row?[row]:current.filter(r=>feature?r.p.feature===feature:r.p.kind===point.kind&&r.p.code===point.code);
      if(feature && feature.properties.name==='Russia') refs=current.filter(r=>r.p.kind==='population');
      const nearby=feature?current.filter(r=>!r.p.feature&&!refs.includes(r)&&d3.geoContains(feature,[r.p.lon,r.p.lat])):[];
      returnTo=null;
      header('card',name);
      const body=el('div','hmAtlasBody');
      body.classList.add('hmCardBody');
      const kind=feature?'country':(row?.p||point)?.kind||'population';
      const kindLabel=kind==='diaspora'?tr('Jewish diaspora','Єврейська діаспора'):
        kind==='region'?tr('Regional result','Регіональний результат'):
        kind==='country'?tr('Country references','Референси країни'):tr('Reference population','Референсна популяція');
      const identity=el('div','hmCardIdentity');
      identity.append(cardArtwork(feature||row?.p.feature||refs[0]?.p.feature,kind));
      body.append(identity);
      if(refs.length) {
        const best=refs[0];
        const metric=sim()?distance(best.dist):percent(refs.reduce((n,r)=>n+r.pct,0));
        const type=sim()?tr('Closest reference','Найближчий референс'):tr('Model contribution','Внесок у модель');
        const hero=el('div','hmAtlasMetric hmCardMetric');
        hero.append(el('span','hmCardKind',kindLabel),el('strong','',metric),el('span','',type));
        identity.append(hero);
        const explanation=sim()
          ?tr('Distance to the closest eligible reference for this selection.','Відстань до найближчого доступного референсу для цього вибору.')
          :kind==='country'
            ?tr('Combined contribution of populations mapped to this country.','Сумарний внесок популяцій, зіставлених із цією країною.')
            :tr('Contribution of this reference group to the model.','Внесок цієї референсної групи в модель.');
        body.append(el('p','hmCardExplanation',explanation));
        const details=el('details','hmCardDetails'),detailsLabel=el('summary','',
          tr('References and markers','Референси та маркери')+' · '+refs.length);
        detailsLabel.append(el('span','hmCardReferencePreview',best.name));
        const referenceList=el('div','hmCardReferenceList');
        details.append(detailsLabel,referenceList);
        for(const r of refs) {
          const item=el('div','hmAtlasReference');
          const line=el('div','hmAtlasRow');
          line.append(rowLabel(r));
          line.append(el('b','',value(r)));
          item.append(line);
          if(r.dist!=null) {
            item.append(el('small','',(sim()?'':distance(r.dist)+' · ')+r.n.toLocaleString()+' SNP · '+tr('Tier ','Рівень ')+r.tier));
          } else if(r.p.kind!=='region')item.append(el('small','',tr('Insufficient data for distance','Недостатньо даних для відстані')));
          if(sim()&&r.pct>0)item.append(el('small','',tr('Model contribution ','Внесок у модель ')+percent(r.pct)));
          referenceList.append(item);
        }
        body.append(details);
        if(best.p.kind==='diaspora'||best.p.kind==='region')body.append(el('p','',tr('Approximate reference location. This signal is separate from country totals.','Умовне розташування. Цей сигнал показано окремо від підсумків країн.')));
        if(sim())body.append(el('p','',tr('Smaller distances indicate closer references. SNP sets can vary.','Менша відстань означає ближчий референс. Набори SNP можуть відрізнятися.')));
      } else {
        identity.append(el('span','hmCardKind',kindLabel));
        body.append(el('p','',tr('No direct result in this view. Nearby sources may extend into this country.','У цьому режимі немає прямого результату. Колір може надходити від сусідніх джерел.')));
      }
      if(nearby.length) {
        body.append(el('small','',tr('Separate reference points','Окремі референсні точки')));
        for(const r of nearby) body.append(button(r.name+' · '+value(r),()=>card(null,null,r),'hmAtlasLink'));
      }
      drawer.append(body);
      if(refs.length) {
        const actions=el('div','hmAtlasActions');
        actions.append(button(tr('Zoom in','Наблизити'),()=>{close();move(refs,true);}),
          button(tr('Focus','У фокус'),()=>apply(refs.map(r=>r.key)),'hmAtlasPrimary'));
        drawer.append(actions);
      }
      const side=document.getElementById('hmWorldMapFullDetail');
      if(side){
        side.replaceChildren(el('b','',name),body.cloneNode(true));
        side.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>card(null,null,nearby[i]));
      }
      return true;
    }
    function pointLabelName(p) {
      return current.find(r=>r.p.kind===p.kind&&r.p.code===p.code)?.name||p.code;
    }
    function showList(host,q) {
      if(!sim())return false;
      host.replaceChildren(el('div','tierHead',tr('Reference distances','Відстані до референсів')));
      for(const row of current) {
        const name=rowLabel(row);
        if(q && !(name.textContent+' '+row.p.code).toLowerCase().includes(q))continue;
        const line=button('',()=>{move([row]);card(null,null,row);},'hmJewListBtn hmAtlasRow');
        line.append(name,el('b','',value(row)));host.append(line);
      }
      return true;
    }
    function stylePanel() {
      const scroll=drawer.querySelector('.hmAtlasBody')?.scrollTop||0;
      header('style',tr('Map appearance','Оформлення карти'));
      const body=el('div','hmAtlasBody');
      const layers=el('div','hmAtlasLayers');
      for(const [id,en,uk] of [['countries','Countries','Країни'],['jewish','Diaspora','Діаспора'],['both','Both','Обидва']]) {
        const choice=button(tr(en,uk),()=>api.setLayer(id));
        choice.setAttribute('aria-pressed',String(layer()===id));layers.append(choice);
      }
      body.append(layers,el('b','',tr('Palette','Палітра')));
      const themes=el('div','hmAtlasSwatches');
      for(const [id,en,uk] of paletteNames) {
        const choice=button(tr(en,uk),()=>api.theme(id));
        const chip=el('i');
        chip.style.background='linear-gradient(110deg,'+api.palette(id).map(rgb=>'rgb('+rgb.join(',')+')').join(',')+')';
        choice.prepend(chip);
        choice.setAttribute('aria-pressed',String(api.getTheme()===id));
        themes.append(choice);
      }
      body.append(themes);
      function slider(text,min,max,step,v,unit,change) {
        const label=el('label','hmAtlasSlider'),input=el('input'),out=el('output','',v+unit);
        input.type='range';input.min=min;input.max=max;input.step=step;input.value=v;
        input.oninput=()=>{out.textContent=input.value+unit;};
        input.onchange=()=>change(input.value);
        label.append(el('span','',text),out,input);body.append(label);
      }
      if(mode()!=='country') {
        const row=el('label','hmAtlasRow',tr('Fade distance','Згасання'));
        const select=controls.radius.cloneNode(true);select.removeAttribute('id');select.value=controls.radius.value;
        select.onchange=()=>{controls.radius.value=select.value;controls.radius.dispatchEvent(new Event('change'));};
        row.append(select);body.append(row);
        slider(tr('Opacity','Непрозорість'),25,100,5,controls.opacity.value,'%',v=>{
          controls.opacity.value=v;controls.opacity.dispatchEvent(new Event('input'));api.refreshMotion();
        });
      }
      slider(tr('Contrast','Контраст'),60,160,5,read('hm_atlas_contrast','100'),'%',v=>{write('hm_atlas_contrast',v);repaint();});
      slider(tr('Border width','Товщина кордонів'),.3,2.5,.05,read('hm_atlas_line','1.05'),' px',v=>{write('hm_atlas_line',v);sync();api.refreshMotion();});
      const labels=el('label','hmAtlasRow'),cb=el('input');cb.type='checkbox';cb.checked=read('hm_atlas_names','no')==='yes';
      cb.onchange=()=>{write('hm_atlas_names',cb.checked?'yes':'no');updateLabels();};
      labels.append(cb,el('span','',tr('Country labels','Назви країн')));body.append(labels);
      drawer.append(body);body.scrollTop=scroll;
    }

    const centers=new WeakMap();
    function updateLabels() {
      if(!state.g)return;
      const on=enabled()&&read('hm_atlas_names','no')==='yes';
      let labels=state.g.select('g.hmAtlasLabels');
      if(!on){labels.remove();return;}
      if(labels.empty())labels=state.g.insert('g','.hmJewMarkers').attr('class','hmAtlasLabels').attr('pointer-events','none');
      const t=d3.zoomTransform(state.svg.node());
      const places=[],scale=Math.max(state.W/Math.max(1,canvas.clientWidth),state.H/Math.max(1,canvas.clientHeight));
      const avoid=[bar,clear,controls.group,canvas.querySelector('.hmMapZoom'),canvas.querySelector('.hmMapDistance'),document.getElementById('hmWorldMapFullLegend')]
        .filter(node=>node?.offsetWidth).map(node=>({x:node.offsetLeft,y:node.offsetTop,w:node.offsetWidth,h:node.offsetHeight}));
      for(const f of state.features){
        if(!centers.has(f)){
          const g=mainland(f);
          centers.set(f,{xy:state.path.centroid(g),area:state.path.area(g)});
        }
        const {xy,area}=centers.get(f),[x,y]=t.apply(xy);
        if(x<20||y<12||x>state.W-20||y>state.H-12||area*t.k*t.k<500)continue;
        const text=api.countryName(f.properties.name),half=(text.length*3.2+6)*scale;
        const px=(x-state.W/2)/scale+canvas.clientWidth/2,py=(y-state.H/2)/scale+canvas.clientHeight/2;
        if(x<half||x>state.W-half||avoid.some(b=>px+half/scale>b.x && px-half/scale<b.x+b.w && py+10>b.y && py-10<b.y+b.h))continue;
        if(places.some(p=>Math.abs(p.x-x)<p.half+half&&Math.abs(p.y-y)<18*scale))continue;
        places.push({x,y,half,xy,text});
      }
      labels.datum(scale);
      scaleLabels(t.k);
      labels.selectAll('text').data(places).join('text').text(d=>d.text)
        .attr('x',d=>d.xy[0]).attr('y',d=>d.xy[1]);
    }
    function scaleLabels(k) {
      const labels=state.g.node().querySelector('.hmAtlasLabels');
      if(!labels)return;
      const group=d3.select(labels), unit=group.datum()/k;
      group.attr('font-size',11*unit).attr('stroke-width',2.7*unit);
    }
    new ResizeObserver(updateLabels).observe(canvas);
    sync();
    return {prepare,card,showList,updateLabels,scaleLabels,sync,close,focused:()=>!!selection.size,
      visible:rows=>selection.size?rows.filter(r=>selection.has(r.pop)):rows};
  }
  window.HelixAtlas={register,create};
})();
