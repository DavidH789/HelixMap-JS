/* Build 008: presentation of existing results only. No model computation. */
(function(){
  'use strict';
  const root=document.documentElement, $=id=>document.getElementById(id);
  const tr=(en,uk)=>root.lang.toLowerCase().startsWith('uk')?uk:en;
  const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
  const palette=['#7252e8','#8a75e9','#4f9ce8','#42b7bc','#f2b456','#da789f','#79a8a0','#a3a5b9'];
  const namePop=code=>{const m=POP_META.find(p=>p.code===code);return window.HelixI18n && HelixI18n.popName ? HelixI18n.popName(code,m?m.name:code) : (m?m.name:code);};
  const nameRegion=code=>{const m=REGION_META.find(r=>r.code===code);return window.HelixI18n?HelixI18n.regionName(code,m?m.name:code):code;};
  const heading=(host,en,uk)=>host.append(make('h3','hm008Heading',tr(en,uk)));
  const note=(host,en,uk)=>host.append(make('p','note hm008Note',tr(en,uk)));
  function bar(host,label,value,color){const row=make('div','hm008BarRow');row.append(make('span','',label),make('b','',value.toFixed(1)+'%'));const track=make('div','hm008Track'),fill=make('i');fill.style.width=Math.max(0,Math.min(100,value))+'%';fill.style.background=color;track.append(fill);row.append(track);host.append(row);}
  let mapKey='',pcaKey='';
  function mapCards(){
    const host=$('hmMapComposition'),top=$('hmMapTopContributions');if(!host||!top)return;
    const regs=(window.__lastRegEnriched||[]).filter(r=>Number.isFinite(r.pct)&&r.pct>0).slice().sort((a,b)=>b.pct-a.pct);
    const pops=(window.__lastEnriched||[]).filter(r=>Number.isFinite(r.pct)&&r.pct>0).slice().sort((a,b)=>b.pct-a.pct);
    const key=JSON.stringify([root.lang,regs.map(r=>[r.region,r.pct]),pops.map(r=>[r.pop,r.pct])]);if(key===mapKey)return;mapKey=key;
    host.replaceChildren();top.replaceChildren();heading(host,'Regional composition','Регіональний склад');heading(top,'Top population contributions','Найбільші внески популяцій');
    if(!regs.length)note(host,'Analyze a kit to see regional model results.','Проаналізуйте набір, щоб побачити регіональні результати.');
    else {
      const total=regs.reduce((n,r)=>n+r.pct,0), denominator=Math.max(100,total);let pos=0;
      const overview=make('div','hmRegionOverview'),chart=make('div','hm008Donut'),segments=[];
      regs.forEach((r,i)=>{const next=pos+r.pct/denominator*100;segments.push(`${palette[i%palette.length]} ${pos}% ${next}%`);pos=next;});if(pos<100)segments.push(`#d8d9e5 ${pos}% 100%`);
      chart.style.background='conic-gradient('+segments.join(',')+')';
      chart.setAttribute('role','img');
      chart.setAttribute('aria-label',tr('Total model contribution shown ','Сума показаних внесків моделі ')+total.toFixed(1)+'%');
      const center=make('div','hm008DonutCenter');
      center.append(make('b','',total.toFixed(1)+'%'),make('small','',tr('shown','показано')));
      chart.append(center);
      const caption=make('div','hmRegionCaption');
      caption.append(make('b','',tr('Your regional overview','Ваш регіональний огляд')),
        make('span','',tr('Regions in the results','Регіонів у результатах')+' · '+regs.length),
        make('small','',regs.length>5?tr('Top five by model contribution','П’ять найбільших внесків у модель'):tr('Model contributions','Внески в модель')));
      overview.append(chart,caption);host.append(overview);
      const primary=make('div','hmRegionList'),extra=make('div','hmRegionList');
      extra.id='hmRegionExtra';extra.hidden=true;
      regs.forEach((r,i)=>{
        const row=make('div','hmRegionRow'),label=make('div','hmRegionLabel'),dot=make('i');
        const color=palette[i%palette.length];row.style.setProperty('--region-color',color);
        label.append(dot,make('span','',nameRegion(r.region)),make('b','',r.pct.toFixed(1)+'%'));
        const track=make('div','hmRegionTrack'),fill=make('i');
        fill.style.width=Math.min(100,r.pct)+'%';track.append(fill);
        row.append(label,track);(i<5?primary:extra).append(row);
      });
      host.append(primary);
      if(regs.length>5){
        const toggle=make('button','hmRegionToggle');
        toggle.type='button';toggle.setAttribute('aria-controls',extra.id);toggle.setAttribute('aria-expanded','false');
        const update=()=>{toggle.textContent=extra.hidden?tr('All regions','Усі регіони')+' ('+regs.length+')':tr('Show top five','Показати п’ять найбільших');};
        toggle.onclick=()=>{extra.hidden=!extra.hidden;toggle.setAttribute('aria-expanded',String(!extra.hidden));update();};
        update();host.append(extra,toggle);
      }
      note(host,'Model contributions. The gray portion represents the remainder outside the displayed results.','Внески в модель. Сіра частина — залишок поза показаними результатами.');
    }
    if(!pops.length)note(top,'No population results yet.','Поки немає результатів популяцій.');
    else {pops.slice(0,5).forEach((r,i)=>bar(top,namePop(r.pop),r.pct,palette[i%palette.length]));note(top,'Model contributions, not genetic distances or similarity scores.','Внески в модель, а не генетичні відстані чи оцінки подібності.');}
  }
  function pcaPanel(){
    const host=$('hmPcaPopInspector');if(!host)return;
    const pca=window.__lastPCA,view=window.__pcaView||'12';
    const axes=view==='123'?['pc1','pc2','pc3']:view==='13'?['pc1','pc3']:view==='23'?['pc2','pc3']:['pc1','pc2'];
    const rows=pca?pca.scores.map(s=>({code:s.code,d:Math.hypot(...axes.map(a=>s[a]-pca.user[a])),meta:POP_META.find(p=>p.code===s.code)})).sort((a,b)=>a.d-b.d):[];
    const key=JSON.stringify([root.lang,view,rows.map(r=>[r.code,r.d])]);if(key===pcaKey)return;pcaKey=key;
    host.replaceChildren();heading(host,`References (${rows.length})`,`Референси (${rows.length})`);
    if(!rows.length){note(host,'Run PCA to inspect reference points.','Виконайте PCA для перегляду референсів.');return;}
    note(host,`Distance · ${axes.map(a=>a.toUpperCase()).join(' × ')}`,`Відстань · ${axes.map(a=>a.toUpperCase()).join(' × ')}`);
    const search=make('input','hm008Search');search.type='search';search.placeholder=tr('Find population…','Знайти популяцію…');search.setAttribute('aria-label',search.placeholder);host.append(search);
    const list=make('div','hm008PopList');host.append(list);
    const draw=()=>{list.replaceChildren();const q=search.value.toLowerCase().trim();for(const r of rows){const name=namePop(r.code);if(q&&!`${name} ${r.code}`.toLowerCase().includes(q))continue;const row=make('button','hm008PopRow');row.type='button';row.dataset.pop=r.code;const dot=make('i');dot.style.background=`hsl(${CONT_HUE[r.meta?.cont]||200},65%,55%)`;const label=make('span','',name);label.append(make('small','',r.code));row.append(dot,label,make('b','',r.d.toFixed(3)));row.title=name+' · '+r.d.toPrecision(6);const highlight=()=>{$('pcaSvg')?.setAttribute('data-hm-focus-pop',r.code);document.querySelectorAll('#pcaSvg [data-hm-pop]').forEach(e=>e.classList.toggle('hm008PointFocus',e.dataset.hmPop===r.code));};const clear=()=>{document.querySelectorAll('#pcaSvg .hm008PointFocus').forEach(e=>e.classList.remove('hm008PointFocus'));};row.addEventListener('mouseenter',highlight);row.addEventListener('mouseleave',clear);row.addEventListener('focus',highlight);row.addEventListener('blur',clear);row.addEventListener('click',highlight);list.append(row);}};search.addEventListener('input',draw);draw();
    note(host,'Each dot is one projected reference. Crowded labels are suppressed; all names are listed here. Distances use PCA units.','Кожна точка — проєктований референс. Підписи, які перекриваються, приховано; усі назви є тут. Відстані в одиницях PCA.');
  }
  const mapControls=document.querySelector('#uxPanel-worldmap .hmWorldControls');
  const mapToggle=mapControls?.querySelector('.hmMapLayerToggle');
  const mapNote=$('hmWorldMapFullNote');
  function syncMapControls(){
    const scientific=root.dataset.hmUi==='scientific';const slot=$('hm008LayerSlot');
    const legend=$('hmWorldMapFullLegend'),canvas=document.querySelector('.hm008MapCanvas'),layout=document.querySelector('.hmWorldFullLayout');
    if(legend&&canvas&&layout){if(scientific&&legend.parentElement!==canvas)canvas.append(legend);else if(!scientific&&legend.parentElement!==layout.parentElement)layout.parentElement.insertBefore(legend,layout);}
    const bars=$('pcaVarBars'),workspace=document.querySelector('.hmPcaWorkspace'),chart=document.querySelector('.hmPcaChartColumn'),distHeading=document.querySelector('#pcaCard .hm008Heading[data-hm008-uk="Генетичні відстані PCA"]');
    if(bars&&workspace&&chart&&distHeading){if(scientific&&bars.nextElementSibling!==distHeading)distHeading.before(bars);else if(!scientific&&bars.parentElement!==chart)chart.prepend(bars);}
    if(mapToggle&&slot&&mapControls){if(scientific&&mapToggle.parentElement!==slot)slot.append(mapToggle);else if(!scientific&&mapToggle.parentElement!==mapControls)mapControls.insertBefore(mapToggle,mapNote);}
    const select=$('hm008MapPalette'), source=$('hmMapThemeSelect');
    if(select&&source){
      const key=JSON.stringify(Array.from(source.options).map(o=>[o.value,o.textContent]));
      if(select.dataset.options!==key){select.replaceChildren(...Array.from(source.options).map(o=>o.cloneNode(true)));select.dataset.options=key;}
      const value=window.helixGetMapTheme?window.helixGetMapTheme():source.value;select.value=value;source.value=value;
      if(!select.__wired){select.__wired=true;select.addEventListener('change',()=>{source.value=select.value;source.dispatchEvent(new Event('change',{bubbles:true}));});source.addEventListener('change',()=>{select.value=source.value;});}
    }
  }
  function sync(){syncMapControls();if(root.dataset.hmUi!=='scientific')return;document.querySelectorAll('[data-hm008-uk]').forEach(e=>{e.dataset.hm008En ||= e.textContent;e.textContent=tr(e.dataset.hm008En,e.dataset.hm008Uk);});mapCards();pcaPanel();}
  let scheduled=false;function request(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;sync();});}
  function init(){request();for(const id of ['pcaNearestTable','hmWorldNationList']){const e=$(id);if(e)new MutationObserver(request).observe(e,{childList:true,subtree:true});}
    new MutationObserver(records=>{request();if(records.some(r=>r.attributeName==='data-hm-ui'||r.attributeName==='class')){if(window.__helixWorldRepaint)window.__helixWorldRepaint();if(window.__lastPCA && window.drawPCAView && records.some(r=>r.attributeName==='class'))window.drawPCAView(window.__lastPCA,window.__pcaView||'12');}}).observe(root,{attributes:true,attributeFilter:['lang','data-hm-ui','class']});
    for(const id of ['uxPanel-worldmap','uxPanel-pca']){const e=$(id);if(e)new MutationObserver(request).observe(e,{attributes:true,attributeFilter:['class']});}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
