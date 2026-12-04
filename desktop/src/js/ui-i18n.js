(function(){
  var labels = {
    home:['Головна','Home'], results:['Огляд','Overview'], ethnicity:['Етнічний склад та домішки','Ethnicity & Admixture'],
    matching:['Пошук популяцій','Population Matching'], map:['Мапа','Map'], pca:['Аналіз PCA','PCA Analysis'],
    snp:['Аналіз SNP','SNP Analysis'], refpanel:['Референсна панель','Reference Panel'], compare:['Порівняти набори','Compare kits'],
    reports:['Звіти','Reports'], lab:['Лабораторія','Lab'], settings:['Налаштування','Settings']
  };
  var copy = {
    '#hmOvEthnicity .hmOvCardHead h3':['Етнічний склад і домішки','Ethnicity & Admixture'],
    '#hmOvEthnicity .hmOvSub':['Усі виявлені популяції та приблизні частки','All detected populations with estimated percentages'],
    '#hmOvEthBody .hmOvMuted':['Завантаж файл, щоб побачити результати…','Upload a file to see results…'],
    '#hmOvViewAllPops':['Усі популяції →','View all populations →'],
    '#hmOvMap .hmOvCardHead h3':['Мапа походження','Ancestry Map'],
    '#hmOvMap .hmOvSub':['Географічний розподіл генетичної спадщини','Geographic distribution of your genetic heritage'],
    '#hmOvComposition .hmOvCardHead h3':['Генетичний склад','Genetic Composition'],
    '#hmOvComposition .hmOvSub':['Загальний склад походження','Overall ancestry composition'],
    '#hmOvCompareCard h3':['Порівняння популяцій','Population Comparison'],
    '#hmOvCompareCard .hmOvSub':['Найближчі збіги за схожістю','Closest matches by similarity'],
    '#hmOvCompareCard .hmOvMuted':['Запусти аналіз, щоб побачити найближчі популяції.','Run analysis to see closest populations.'],
    '#hmOvPcaPreview h3':['Графік PCA','PCA Plot'],
    '#hmOvPcaPreview .hmOvSub':['Твоє положення серед референсних груп','Your position among references'],
    '#hmOvPcaPreview .hmOvMuted':['PCA з’явиться після аналізу.','PCA appears after analysis.'],
    '#hmOvQuickLinks .hmOvSub':['Детальніше про результати','Go deeper into your results'],
    '#hmOvQuickLinks h3':['Дослідити','Explore'],
    '#uxPanel-matching h2':['Пошук популяцій','Population Matching'],
    '#uxPanel-refpanel h2':['Референсна панель','Reference Panel'],
    '#uxPanel-compare h2':['Порівняти набори','Compare kits'],
    '#uxPanel-reports h2':['Звіти','Reports'],
    '#uxPanel-settings h2':['Налаштування','Settings']
  };
  function apply(){
    Object.keys(copy).forEach(function(selector){var el=document.querySelector(selector),pair=copy[selector];if(el)el.textContent=window.hx?hx(pair[0],pair[1]):pair[1]});
    document.querySelectorAll('.hmNavItem[data-nav]').forEach(function(btn){
      var pair=labels[btn.getAttribute('data-nav')], text=btn.querySelector('span:not(.navIcon)');
      if(pair&&text) text.textContent=window.hx?hx(pair[0],pair[1]):pair[1];
      if(btn.getAttribute('data-nav')==='ethnicity')btn.setAttribute('aria-label',window.hx?hx('Етнічний склад та домішки','Ethnicity and admixture details'):'Ethnicity and admixture details');
    });
    document.querySelectorAll('.hmOvLink,.hmRightBtn').forEach(function(btn){
      var s=(btn.textContent||'').trim();
      var pair=s.indexOf('Open full matching')===0?['Відкрити пошук популяцій →','Open full matching →']:
        s.indexOf('Open full PCA')===0?['Відкрити PCA →','Open full PCA →']:
        s.indexOf('Open full Ethnicity')===0?['Відкрити повний аналіз домішок →','Open full Ethnicity & Oracle view →']:
        s.indexOf('View SNP coverage')>=0?['Переглянути SNP-покриття','View SNP coverage']:
        s.indexOf('Explore populations')>=0?['Дослідити популяції','Explore populations']:
        s.indexOf('View reference panel')>=0?['Переглянути референсну панель →','View reference panel →']:null;
      if(pair) btn.textContent=window.hx?hx(pair[0],pair[1]):pair[1];
    });
  }
  apply();
  new MutationObserver(apply).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
