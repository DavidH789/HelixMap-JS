(function(){
  var labels = {
    home:['Головна','Home'], results:['Огляд','Overview'], ethnicity:['Етнічний склад та домішки','Ethnicity & Admixture'],
    matching:['Пошук популяцій','Population Matching'], map:['Мапа','Map'], pca:['Аналіз PCA','PCA Analysis'],
    snp:['Аналіз SNP','SNP Analysis'], refpanel:['Референсна панель','Reference Panel'], compare:['Порівняти набори','Compare kits'],
    reports:['Звіти','Reports'], lab:['Лабораторія','Lab'], settings:['Налаштування','Settings'],
    gcie:['GCIE · Спільноти','GCIE · Communities'], harmony:['HARMONY · Дослідження','HARMONY · Research']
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
    '#hmOvCompareCard .hmOvSub':['Найбільші оцінені внески моделі','Largest estimated model contributions'],
    '#hmOvCompareCard .hmOvMuted':['Запусти аналіз, щоб побачити оцінені внески.','Run analysis to see estimated contributions.'],
    '#hmOvPcaPreview h3':['Графік PCA','PCA Plot'],
    '#hmOvPcaPreview .hmOvSub':['Твоє положення серед референсних груп','Your position among references'],
    '#hmOvPcaPreview .hmOvMuted':['PCA з’явиться після аналізу.','PCA appears after analysis.'],
    '#hmOvQuickLinks .hmOvSub':['Детальніше про результати','Go deeper into your results'],
    '#hmOvQuickLinks h3':['Дослідити','Explore'],
    '#uxPanel-matching h2 + p':['Референсні популяції за оціненим внеском у модель. Довжина смуг відносна до найбільшого показаного внеску. Генетичну відстань дивись у вкладці генетичної подібності розділу етнічного складу.','Reference populations ranked by estimated model contribution. Bars are relative to the largest displayed contribution. For genetic distance, open the Genetic similarity tab in Ethnicity & Admixture.'],
    '#uxPanel-matching h2':['Пошук популяцій','Population Matching'],
    '#uxPanel-refpanel h2':['Референсна панель','Reference Panel'],
    '#uxPanel-compare h2':['Порівняти набори','Compare kits'],
    '#uxPanel-reports h2':['Звіти','Reports'],
    '#uxPanel-settings h2':['Налаштування','Settings'],
    '#uxPanel-harmony .hmHarmonyEyebrow':['HELIXMAP · ДОСЛІДНИЦЬКА ПРОГРАМА','HELIXMAP · RESEARCH PROGRAM'],
    '#uxPanel-harmony .hmHarmonyLead':['Перевірка того, чи можуть різні генетичні сигнали узгоджено пояснюватися однією або кількома демографічними історіями.','Testing whether multiple genetic signals can be jointly explained by one or more demographic histories.'],
    '#uxPanel-harmony .hmHarmonyStatus':['ПРОТОТИП · ДОСЛІДНИЦЬКИЙ РЕЖИМ','PROTOTYPE · RESEARCH MODE'],
    '#uxPanel-harmony .hmHarmonyNotice':['Дослідницький режим. Доступні пошук сусідів Global25 та порівняння готових зведень сигналів. Виділення LD і ROH з генотипів та перевірка на незалежних даних залишаються окремими задачами.','Research mode. Global25 neighborhood exploration and comparison of prepared signal summaries are available. Extracting LD and ROH from genotypes and independent validation remain separate tasks.'],
    '#harmonyArchitectureTitle':['Архітектура HARMONY','HARMONY architecture'],
    '#harmonyArchitectureTitle + p':['Кожен шар має зберігати власний результат, якість і невизначеність.','Each signal layer should retain its own result, quality, and uncertainty.'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(1) h4':['Генетичні сигнали','Genetic signals'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(1) p':['LD, ROH, популяційні статистики та admixture — окремі вимірювання зі своїми параметрами.','LD, ROH, population statistics, and admixture are separate measurements with their own parameters.'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(1) .hmHarmonyModuleState':['ЗАПЛАНОВАНО','PLANNED'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(2) h4':['Узгодженість і суперечності','Consistency and conflicts'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(2) p':['Порівняння спільних прогнозів моделей; суперечності та невизначеність залишаються видимими.','Compare joint model predictions while keeping conflicts and uncertainty visible.'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(2) .hmHarmonyModuleState':['ПРОТОТИП V1','PROTOTYPE V1'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(3) h4':['Кандидатні історії','Candidate histories'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(3) p':['Порівняння можливих змін чисельності, поділів, міграції та admixture.','Compare possible population-size changes, splits, migration, and admixture.'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(3) .hmHarmonyModuleState':['ЗАПЛАНОВАНО','PLANNED'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(4) p':['Пошук структур і хвиль як джерело гіпотез для подальшої перевірки.','Find candidate structures and waves to test as hypotheses.'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(4) .hmHarmonyModuleState':['ПРОТОТИП G25','G25 PROTOTYPE'],
    '#harmonySychTitle':['SYCHRONOS · симуляції та ground truth','SYCHRONOS · simulations and ground truth'],
    '#harmonySychTitle + p':['Генерує контрольовані історії, щоб перевіряти, що HARMONY відновлює їх на відкладених симуляціях.','Generates controlled histories to check whether HARMONY recovers them on held-out simulations.'],
    '#harmonySychState':['ПІЛОТ CHRONOS ДОСТУПНИЙ','CHRONOS PILOT AVAILABLE'],
    '#harmonyFirstExperimentTitle':['Перший експеримент · HARMONY-SYN-001','First experiment · HARMONY-SYN-001'],
    '#harmonyFirstExperimentTitle + p':['Перевірити відновлення моделі, калібрування невизначеності та виявлення конфліктних або не представлених історій.','Evaluate model recovery, uncertainty calibration, and detection of conflicting or unrepresented histories.'],
    '#uxPanel-harmony .hmHarmonySteps li:nth-child(1)':['SYCHRONOS задає демографічну історію та зберігає ground truth.','SYCHRONOS defines the demographic history and stores ground truth.'],
    '#uxPanel-harmony .hmHarmonySteps li:nth-child(2)':['HARMONY обчислює заздалегідь визначені зведення генетичних сигналів.','HARMONY computes predefined genetic-signal summaries.'],
    '#uxPanel-harmony .hmHarmonySteps li:nth-child(3)':['Consistency Engine порівнює їхній спільний розподіл під кандидатними історіями.','The Consistency Engine compares their joint distribution under candidate histories.'],
    '#uxPanel-harmony .hmHarmonySteps li:nth-child(4)':['Звіт показує відновлення, конфлікти, невизначеність і випадки, коли висновок невизначений.','The report shows recovery, conflicts, uncertainty, and cases where a conclusion is indeterminate.'],
    '#harmonyChronosOpen':['Відкрити симулятор CHRONOS →','Open CHRONOS simulator →'],
    '#uxPanel-gcie .hmGcieEyebrow':['HELIXMAP · ДОСЛІДНИЦЬКИЙ ПЕРЕГЛЯД','HELIXMAP · RESEARCH PREVIEW'],
    '#uxPanel-gcie .hmGcieHero h2':['Аналіз генетичних спільнот','Genetic community analysis'],
    '#uxPanel-gcie .hmGcieHero p':['Порівняй зразок із виміряними популяціями референсної панелі HelixMap.','Compare your sample with measured populations in the HelixMap reference panel.'],
    '#uxPanel-gcie .hmGcieStep:nth-child(1) h3':['Активний зразок','Active sample'],
    '#uxPanel-gcie .hmGcieStep:nth-child(1) p':['Дані ДНК, уже завантажені в цій сесії','DNA data already loaded in this session'],
    '#uxPanel-gcie .hmGcieStep:nth-child(2) h3':['Референсна панель','Reference panel'],
    '#uxPanel-gcie .hmGcieStep:nth-child(2) p':['Панель HelixMap · GRCh37','HelixMap panel · GRCh37'],
    '#uxPanel-gcie .hmGcieBadge':['GCIE · ПЕРЕГЛЯД','GCIE · PREVIEW'],
    '#gcieRun':['Аналізувати зразок','Analyze sample'],
    '#uxPanel-gcie .hmGcieMethod summary':['Як працює цей прототип','How this preview works'],
    '#uxPanel-gcie .hmGcieMethod p':['Для кожної виміряної популяції рушій порівнює спостережувану кількість алелів із очікуваною за частотами панелі на спільних SNP. Він ранжує середню абсолютну відстань і показує кількість виміряних маркерів. Це базова версія, а не перевірений класифікатор: вона не визначає калібровану впевненість або відсоток походження. Дуже близькі популяції можуть бути нерозрізнюваними. Мінімум у 20 SNP поки є технічним порогом і потребує перевірки.','For each measured population, the engine compares your observed allele dosage with the expected dosage from panel frequencies across shared SNPs. It ranks mean absolute distance and reports measured marker overlap. This baseline is not a validated classifier: it does not report calibrated confidence or ancestry percentages. Very close populations may not be distinguishable. The 20-SNP minimum is a provisional engineering threshold that needs validation.']
    ,'#gcieView-explorer .hmGcieSectionHead h3':['Дослідити референсні спільноти','Explore reference communities']
    ,'#gcieView-explorer .hmGcieSectionHead p':['Переглянь популяції, описані в метаданих референсів HelixMap.','Browse populations currently described in HelixMap reference metadata.']
    ,'#gcieView-map .hmGcieSectionHead h3':['Географічне покриття референсів','Geographic reference coverage']
    ,'#gcieView-map .hmGcieSectionHead p':['Широкі регіональні позначки з наявного каталогу референсів.','Broad region tags available in the current reference catalogue.']
    ,'#gcieView-map .hmGcieMapNotice b':['Для мапи потрібні геодані','Map data is still needed']
    ,'#gcieView-map .hmGcieMapNotice p':['Панель не містить задокументованих координат збору зразків чи файлів географічних меж. GCIE не вигадує місця збору або межі. Нижче можна дослідити покриття за регіонами.','The loaded panel does not include documented sampling coordinates or geographic boundary files. GCIE will not invent sample locations or borders. Explore reference coverage by region below.']
    ,'#gcieView-map details summary':['Заплановані шари мапи','Map layers planned']
    ,'#gcieView-map details p':['Для територій потрібні джерела меж; для точок зразків — задокументовані безпечні для приватності місця збору; для давніх зразків — датований шар. У поточному каталозі цих полів немає.','Areas need cited boundary sources; sample markers need documented, privacy-safe collection localities; ancient samples need a dated layer. These fields are absent from the current catalogue.']
    ,'#gcieView-profile .hmGcieProfileEmpty h3':['Профілі спільнот','Community profiles']
    ,'#gcieView-profile .hmGcieProfileEmpty p':['Вибери спільноту в каталозі або в результатах аналізу, щоб відкрити її профіль.','Select a community in the Explorer or inference results to view its profile.']
    ,'#gcieView-connections .hmGcieSectionHead h3':['Генетичні зв’язки','Genetic connections']
    ,'#gcieView-connections .hmGcieSectionHead p':['Порівняй виміряні частотні профілі популяцій зі спільної панелі HelixMap.','Compare measured population frequency profiles from the shared HelixMap panel.']
    ,'#gcieView-connections .hmGcieMapNotice b':['Що означає цей зв’язок','What a connection means']
    ,'#gcieView-connections .hmGcieMapNotice p':['Це лише генетична схожість частот. Географічна близькість та історичні зв’язки не виводяться з цієї оцінки й потребують окремих джерел.','These are genetic frequency similarities only. Geographic proximity and historical relationships are not inferred from this score and need separate sourced data.']
    ,'.hmGcieTabs [data-gcie-view="inference"]':['Збіги','Inference']
    ,'.hmGcieTabs [data-gcie-view="explorer"]':['Каталог спільнот','Community Explorer']
    ,'.hmGcieTabs [data-gcie-view="map"]':['Мапа спільнот','Community Map']
    ,'.hmGcieTabs [data-gcie-view="profile"]':['Профілі','Profiles']
    ,'.hmGcieTabs [data-gcie-view="connections"]':['Зв’язки','Connections']
    ,'.hmGcieTabs [data-gcie-view="reference"]':['Лабораторія референсів','Reference Lab']
    ,'#gcieView-reference .hmGcieSectionHead h3':['Лабораторія референсів','Reference Lab']
    ,'#gcieView-reference .hmGcieSectionHead p':['Окреме робоче місце для довідкових наборів GCIE у складі лабораторії HelixMap.','A dedicated workspace for GCIE reference datasets inside the HelixMap laboratory.']
    ,'#gcieAadrStatus':['Метадані не завантажено','Metadata not loaded']
    ,'.hmGcieSourceCardAadr h4':['Allen Ancient DNA Resource','Allen Ancient DNA Resource']
    ,'.hmGcieSourceCardAadr>p':['Імпортуй файл метаданих .anno, щоб переглянути давні зразки, місцевості, датування та координати, якщо вони вказані в джерелі.','Import an .anno metadata file to browse ancient samples, localities, dates, and coordinates where supplied by the source.']
    ,'.hmGcieSourceCardAadr .hmGcieFile span':['Вибрати AADR .anno','Choose AADR .anno']
    ,'.hmGcieSourceCardAadr .hmGcieSourceSummary':['Файл обробляється лише в цій сесії та не надсилається мережею.','The file is processed in this session and is not uploaded.']
    ,'.hmGcieSourceCardG25 .hmGcieSourceTop .hmGcieStatus':['Окремий формат','Separate format']
    ,'.hmGcieSourceCardG25 h4':['Global25 · простір PCA','Global25 · PCA reference space']
    ,'.hmGcieSourceCardG25>p':['G25 — координати у просторі 25 компонент PCA для порівняння популяцій. Це не географічні координати; для проєкції ДНК потрібна сумісна PCA-модель.','G25 coordinates describe a 25-component PCA space for population comparisons. They are not geographic coordinates; projecting DNA requires a compatible PCA model.']
    ,'.hmGcieSourceCardG25 .hmGcieSourceMeta b:nth-of-type(1)':['Статус','Status']
    ,'.hmGcieSourceCardG25 .hmGcieSourceMeta span:nth-of-type(1)':['Локальна панель HARMONY','Local HARMONY panel']
    ,'.hmGcieSourceCardG25 .hmGcieSourceMeta b:nth-of-type(2)':['Використання','Use']
    ,'.hmGcieSourceCardG25 .hmGcieSourceMeta span:nth-of-type(2)':['Порівняння популяційних середніх','Population mean comparison']
    ,'#gcieView-reference .hmGcieMapNotice b':['Методи залишаються окремими','Keep methods separate']
    ,'#gcieView-reference .hmGcieMapNotice p':['GCIE не змішує відстані PCA з генотипними або частотними оцінками AADR чи панелі HelixMap. Давні зразки дають історичний контекст і не є прямими замінниками сучасних спільнот.','GCIE keeps PCA distances separate from AADR genotype or HelixMap frequency scores. Ancient samples add historical context and are not direct substitutes for modern communities.']
    ,'#gcieView-reference .hmGcieAadrResultsHead h3':['Каталог метаданих AADR','AADR metadata catalogue']
    ,'#gcieView-reference .hmGcieAadrResultsHead p':['Після імпорту показуємо лише поля, прочитані з локального файлу.','After import, this view shows only fields read from the local file.']
    ,'#gcieView-reference .hmGcieAadrSearchLabel span':['Фільтр','Filter']
    ,'#gcieAadrNotice':['Завантаж .anno-файл з офіційного набору AADR, щоб почати перегляд його метаданих.','Load an .anno file from the official AADR resource to browse its metadata.']
    ,'#gcieView-reference>.hmGcieFootnote':['Перед будь-яким поширенням даних потрібно перевірити умови конкретної версії AADR та першоджерела досліджень. Імпорт метаданих сам по собі не додає генотипи до аналізу зразка.','Before distributing data, check the terms for the specific AADR release and the original studies. Importing metadata does not add genotypes to sample analysis.']
    ,'#gcieStatusFilter option[value=""]':['Усі статуси','All statuses']
    ,'#gcieStatusFilter option[value="measured"]':['Виміряні частоти','Measured frequencies']
    ,'#gcieStatusFilter option[value="estimated"]':['Оцінки / змішані','Estimated / mixed only']
    ,'#gcieStatusFilter option[value="missing"]':['Немає частотних даних','No usable frequencies']
    ,'#gcieSearchLabel':['Пошук','Search']
    ,'#gcieRegionLabel':['Регіон','Region']
    ,'#gcieStatusLabel':['Статус референсів','Reference status']
    ,'#gcieConnectionLabel':['Популяція','Population']
    ,'#gcieConnectionsRun':['Знайти найближчі референси','Find closest references']
  };
  function apply(){
      Object.keys(copy).forEach(function(selector){var el=document.querySelector(selector),pair=copy[selector];if(el)el.textContent=window.hx?hx(pair[0],pair[1]):pair[1]});
    var gcieSearch = document.getElementById('gcieSearch');
    if(gcieSearch)gcieSearch.placeholder=window.hx?hx('Назва або код…','Name or code…'):'Name or code…';
    var aadrSearch=document.getElementById('gcieAadrSearch');
    if(aadrSearch)aadrSearch.placeholder=window.hx?hx('Зразок, група, місце…','Sample, group, place…'):'Sample, group, place…';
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
