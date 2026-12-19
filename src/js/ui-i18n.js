(function(){
  var labels = {
    home:['Головна','Home'], results:['Огляд','Overview'], ethnicity:['Етнічний склад та домішки','Ethnicity & Admixture'],
    matching:['Пошук популяцій','Population Matching'], map:['Мапа','Map'], pca:['Аналіз PCA','PCA Analysis'],
    snp:['Аналіз SNP','SNP Analysis'], refpanel:['Референсна панель','Reference Panel'], compare:['Порівняти набори','Compare kits'],
    reports:['Звіти','Reports'], lab:['Лабораторія','Lab'], settings:['Налаштування','Settings'],
    gcie:['GCIE · Спільноти','GCIE · Communities'], harmony:['HARMONY · Дослідження','HARMONY · Research'],
    inheritance:['Успадкування ДНК','DNA Inheritance']
  };
  var copy = {
    '#uxPanel-settings .hmSettingsEyebrow':['HELIXMAP · ЦЕНТР КЕРУВАННЯ','HELIXMAP · CONTROL CENTER'],
    '#gcieView-reference .hmGcieAadrMapCard h4':['Мапа місць зразків','Sample locality map'],
    '#gcieView-reference .hmGcieAadrMapCard .hmGcieSectionHead p':['Точки показують координати з .anno; це не межі давніх спільнот.','Points show coordinates from the .anno file and do not represent boundaries of ancient communities.'],
    '#gcieView-reference .hmGcieAadrTimelineCard h4':['Часова шкала','Timeline'],
    '#gcieView-reference .hmGcieAadrTimelineCard .hmGcieSectionHead p':['Фільтрує зразки за датуванням із файлу.','Filter samples by dates read from the file.'],
    '.hmGcieSourceCardAadr .hmGcieSourceLinks a:first-child':['Завантаження AADR ↗','AADR downloads ↗'],
    '.hmGcieSourceCardG25 .hmGcieSourceLinks a':['Про Global25 ↗','Global25 background ↗'],
    '#harmonyG25Title':['Хвилі виявлення популяцій · Global25','Population Discovery Waves · Global25'],
    '.hmHarmonySimulator .hmHarmonySectionHead > div > p':['Порівняй популяційні середні у просторі PCA та перевір чутливість до метрики й вилучення референсів.','Compare population means in PCA space and test sensitivity to the metric and reference removal.'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(4) h4':['Хвилі виявлення популяцій','Population Discovery Waves'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(1) .hmHarmonyModuleTag':['ЯДРО HARMONY','HARMONY CORE'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(2) .hmHarmonyModuleTag':['РУШІЙ УЗГОДЖЕНОСТІ','CONSISTENCY ENGINE'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(3) .hmHarmonyModuleTag':['ДЕМОГРАФІЧНИЙ ВИСНОВОК','DEMOGRAPHIC INFERENCE'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(4) .hmHarmonyModuleTag':['ДОДАТКОВИЙ МОДУЛЬ','OPTIONAL MODULE'],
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
    '#hmMatchingIntro':['Рейтинг за оціненим внеском у модель. Довжина смуг відносна до найбільшого показаного внеску.','Ranked by estimated contribution to the model. Bars are scaled to the largest contribution shown.'],
    '#hmMatchingOracle':['Переглянути рейтинг за відстанню →','View genetic distance ranking →'],
    '#hmMatchingEmpty':['Завантаж файл ДНК на Головній, щоб побачити рейтинг.','Upload a DNA file on Home to see the ranking.'],
    '#uxPanel-snp h2':['Аналіз SNP','SNP Analysis'],
    '#hmSnpCovLabel':['Покриття референсної панелі','Reference panel coverage'],
    '#hmSnpMatchedLabel':['SNP, що збіглися','Matched SNPs'],
    '#hmSnpMissingLabel':['SNP панелі, яких бракує у зразку','Panel SNPs missing from the kit'],
    '#hmSnpPanelLabel':['Усього SNP у панелі','Total panel SNPs'],
    '#hmSnpLociLabel':['Зіставлені блоки LD','Matched LD blocks'],
    '#hmCmpIntro':['Порівняй внески моделі для двох зразків. Обидва файли обробляються локально.','Compare model contributions side by side. Both files are processed locally.'],
    '#hmCmpTitleA':['Зразок A','Kit A'],
    '#hmCmpTitleB':['Зразок B','Kit B'],
    '#hmCmpChoose':['Обрати другий файл','Choose second file'],
    '#hmRightKitTitle':['Поточний зразок','Current sample'],
    '#hmRightMetaTitle':['Деталі аналізу','Analysis details'],
    '#hmRightDateLabel':['Дата аналізу','Analysis date'],
    '#hmRightPanelLabel':['Референсна панель','Reference panel'],
    '#hmRightPopsLabel':['Популяції','Populations'],
    '#uxPanel-matching h2':['Пошук популяцій','Population Matching'],
    '#uxPanel-refpanel h2':['Референсна панель','Reference Panel'],
    '#uxPanel-compare h2':['Порівняти набори','Compare kits'],
    '#uxPanel-settings h2':['Налаштування','Settings'],
    '#uxPanel-harmony .hmHarmonyEyebrow':['HELIXMAP · ДОСЛІДНИЦЬКА ПРОГРАМА','HELIXMAP · RESEARCH PROGRAM'],
    '#uxPanel-harmony .hmHarmonyLead':['Перевірка того, чи можуть різні генетичні сигнали узгоджено пояснюватися однією або кількома демографічними історіями.','Testing whether multiple genetic signals can be jointly explained by one or more demographic histories.'],
    '#uxPanel-harmony .hmHarmonyStatus':['ПРОТОТИП · ДОСЛІДНИЦЬКИЙ РЕЖИМ','PROTOTYPE · RESEARCH MODE'],
    '#uxPanel-harmony .hmHarmonyNotice':['Дослідницький режим. Доступні пошук сусідів Global25 та порівняння готових зведень сигналів. Виділення LD і ROH з генотипів та перевірка на незалежних даних залишаються окремими задачами.','Research mode. Global25 neighborhood exploration and comparison of prepared signal summaries are available. Extracting LD and ROH from genotypes and independent validation remain separate tasks.'],
    '#harmonyArchitectureTitle':['Архітектура HARMONY','HARMONY architecture'],
    '#harmonyArchitectureTitle + p':['Кожен шар має зберігати власний результат, якість і невизначеність.','Each signal layer should retain its own result, quality, and uncertainty.'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(1) h4':['Генетичні сигнали','Genetic signals'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(1) p':['LD, ROH, популяційні статистики та генетичні домішки — окремі вимірювання зі своїми параметрами.','LD, ROH, population statistics, and admixture are separate measurements with their own parameters.'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(1) .hmHarmonyModuleState':['ЗАПЛАНОВАНО','PLANNED'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(2) h4':['Узгодженість і суперечності','Consistency and conflicts'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(2) p':['Порівняння спільних прогнозів моделей; суперечності та невизначеність залишаються видимими.','Compare joint model predictions while keeping conflicts and uncertainty visible.'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(2) .hmHarmonyModuleState':['ПРОТОТИП V1','PROTOTYPE V1'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(3) h4':['Кандидатні історії','Candidate histories'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(3) p':['Порівняння можливих змін чисельності, поділів, міграції та admixture.','Compare possible population-size changes, splits, migration, and admixture.'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(3) .hmHarmonyModuleState':['ЗАПЛАНОВАНО','PLANNED'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(4) p':['Пошук структур і хвиль як джерело гіпотез для подальшої перевірки.','Find candidate structures and waves to test as hypotheses.'],
    '#uxPanel-harmony .hmHarmonyModule:nth-child(4) .hmHarmonyModuleState':['ПРОТОТИП G25','G25 PROTOTYPE'],
    '#harmonySychTitle':['SYCHRONOS · симуляції та еталонні дані','SYCHRONOS · simulations and ground truth'],
    '#harmonySychTitle + p':['Генерує контрольовані історії, щоб перевіряти, що HARMONY відновлює їх на відкладених симуляціях.','Generates controlled histories to check whether HARMONY recovers them on held-out simulations.'],
    '#harmonySychState':['ПІЛОТ CHRONOS ДОСТУПНИЙ','CHRONOS PILOT AVAILABLE'],
    '#harmonyFirstExperimentTitle':['Перший експеримент · HARMONY-SYN-001','First experiment · HARMONY-SYN-001'],
    '#harmonyFirstExperimentTitle + p':['Перевірити відновлення моделі, калібрування невизначеності та виявлення конфліктних або не представлених історій.','Evaluate model recovery, uncertainty calibration, and detection of conflicting or unrepresented histories.'],
    '#uxPanel-harmony .hmHarmonySteps li:nth-child(1)':['SYCHRONOS задає демографічну історію та зберігає еталонні дані.','SYCHRONOS defines the demographic history and stores ground truth.'],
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
  var extra = {
  "home1": [
    "Платформа генетичного аналізу",
    "Advanced Genetic Analysis Platform"
  ],
  "home9": [
    "Лабораторія походження й домішок",
    "Ancestry & Admixture Lab"
  ],
  "home12": [
    "Завантаж сирі генетичні дані, щоб дослідити своє походження та історію популяцій.",
    "Upload your raw genetic data and unlock a deeper understanding of your ancestry, population history and heritage."
  ],
  "home13": [
    "Повний аналіз",
    "Full Analysis"
  ],
  "home14": [
    "Домішки, PCA, пошук популяцій та інше",
    "Admixture, PCA, population matching and more"
  ],
  "home16": [
    "Широка референсна панель із сучасними науковими даними",
    "Wide reference panel with modern scientific data"
  ],
  "home17": [
    "Точність і надійність",
    "Accurate & Reliable"
  ],
  "home18": [
    "Алгоритми та контроль якості",
    "Advanced algorithms and quality control"
  ],
  "home19": [
    "Докладні звіти",
    "Detailed Reports"
  ],
  "home20": [
    "Зрозумілі висновки й візуалізації",
    "Clear insights and visualizations"
  ],
  "home21": [
    "Завантаж генетичні дані",
    "Upload your genetic data"
  ],
  "home22": [
    "Перетягни файл сюди або натисни, щоб вибрати його",
    "Drag & drop your file here, or click to browse"
  ],
  "home27": [
    "Підтримуються 23andMe, AncestryDNA, MyHeritage, VCF і сирі дані Helix",
    "Supported: 23andMe, AncestryDNA, MyHeritage, VCF, Helix raw"
  ],
  "home34": [
    "Твої дані приватні",
    "Your data is private"
  ],
  "home35": [
    "Залишаються в цьому браузері",
    "Never leaves this browser"
  ],
  "home36": [
    "Локальна обробка",
    "Local processing"
  ],
  "home37": [
    "Без надсилання на сервер",
    "No server upload"
  ],
  "home38": [
    "Звичайний аналіз",
    "Typical analysis"
  ],
  "home39": [
    "Кілька секунд на сучасному ПК",
    "Seconds on a modern PC"
  ],
  "home40": [
    "Швидкий початок",
    "Quick Start"
  ],
  "home41": [
    "Завантаж",
    "Upload"
  ],
  "home42": [
    "Файл із сирими даними",
    "Your raw data file"
  ],
  "home43": [
    "Проаналізуй",
    "Analyze"
  ],
  "home44": [
    "Локальна ієрархічна модель EM",
    "Local hierarchical EM"
  ],
  "home45": [
    "Досліди",
    "Explore"
  ],
  "home46": [
    "Огляд · Мапа · PCA",
    "Overview · Map · PCA"
  ],
  "home47": [
    "Відкрий",
    "Discover"
  ],
  "home48": [
    "Історію свого походження",
    "Your genetic story"
  ],
  "home52": [
    "Підтримувані формати",
    "Supported formats"
  ],
  "home57": [
    "Архіви з даними",
    "Zipped kits"
  ],
  "home58": [
    "Що можна дізнатися",
    "What you can find out"
  ],
  "home59": [
    "Етнічний склад і домішки",
    "Ethnicity & Admixture"
  ],
  "home60": [
    "Континент → регіон → популяція, %",
    "Continent → region → population %"
  ],
  "home61": [
    "Пошук популяцій",
    "Population matching"
  ],
  "home62": [
    "Найближчі референсні популяції",
    "Closest reference populations"
  ],
  "home63": [
    "Аналіз PCA",
    "PCA analysis"
  ],
  "home64": [
    "Генетична схожість і структура",
    "Genetic similarity & structure"
  ],
  "home65": [
    "Мапа походження",
    "Ancestry map"
  ],
  "home66": [
    "Географічний розподіл",
    "Geographic distribution"
  ],
  "home67": [
    "Перевірки лабораторії",
    "Lab audits"
  ],
  "home68": [
    "Якість, відкладені дані, перевірки 1000G (Pro)",
    "Quality, hold-out, 1000G checks (Pro)"
  ],
  "home69": [
    "Твоя ДНК пов’язує тебе зі світом.",
    "Your DNA connects you to the world."
  ],
  "chronos1": [
    "CHRONOS · перевірка моделей на симуляціях",
    "CHRONOS · simulation model checks"
  ],
  "chronos2": [
    "Чи допомагають історичні референси оцінювати суміш популяцій і передбачати частоти алелів у відкладених геномних ділянках?",
    "Can historical references help estimate population mixtures and predict allele frequencies in held-out genomic regions?"
  ],
  "chronos3": [
    "ПІЛОТ · EXP-003B",
    "PILOT · EXP-003B"
  ],
  "chronos4": [
    "Запустити CHRONOS локально",
    "Run CHRONOS locally"
  ],
  "chronos5": [
    "Симуляція працює на цьому комп’ютері. ДНК користувача не потрібна й не використовується.",
    "The simulation runs on this computer. User DNA is neither needed nor used."
  ],
  "chronos6": [
    "RUNNER · PREVIEW",
    "RUNNER · PREVIEW"
  ],
  "chronos7": [
    "Режим",
    "Mode"
  ],
  "chronos8": [
    "Пілот · 1 реплікація 30/70",
    "Pilot · 1 replicate, 30/70"
  ],
  "chronos9": [
    "Повний прогін · 30 реплікацій",
    "Full run · 30 replicates"
  ],
  "chronos10": [
    "Обрати папку результатів",
    "Choose results folder"
  ],
  "chronos11": [
    "Запустити",
    "Run"
  ],
  "chronos12": [
    "Зупинити",
    "Stop"
  ],
  "chronos13": [
    "Зберегти також 30 файлів .trees у повному прогоні",
    "Also save 30 .trees files in the full run"
  ],
  "chronos15": [
    "Що запускається",
    "What runs"
  ],
  "chronos16": [
    "msprime 1.4.5, tskit 1.0.4, 2 Мб, 15 диплоїдних осіб на групу й час вибірки. Сучасні та історичні референси, сценарії 30/70, 50/50 і 80/20, 17 навчальних, 15 буферних і 8 тестових блоків, 10 парних повторів на сценарій. Alpha не обмежується [0,1]. Це реконструйований експеримент. Для запуску потрібен рушій CHRONOS.",
    "msprime 1.4.5, tskit 1.0.4, 2 Mb, 15 diploid individuals per group and sampling time. Modern and historical references, scenarios 30/70, 50/50 and 80/20, 17 training, 15 buffer and 8 test blocks, and 10 paired replicates per scenario. Alpha is not clipped to [0,1]. This is a reconstructed experiment. The CHRONOS engine must be installed to run it."
  ],
  "chronos17": [
    "Поточний висновок",
    "Current finding"
  ],
  "chronos18": [
    "У цьому симуляційному дизайні історичні референси показали нижчу середню похибку прогнозу на відкладених блоках. Це попередній результат, не підтвердження для реальних популяцій і не оцінка походження користувача.",
    "In this simulation design, historical references had lower mean prediction error on held-out blocks. This preliminary result does not establish performance for real populations or estimate the user’s ancestry."
  ],
  "chronos19": [
    "Результати відкладеного прогнозу",
    "Held-out prediction results"
  ],
  "chronos20": [
    "ΔRMSE = історичні мінус сучасні референси; від’ємне значення означає меншу похибку історичної моделі.",
    "ΔRMSE is historical minus modern references. A negative value means lower error for the historical model."
  ],
  "chronos21": [
    "Сценарій A/B",
    "Scenario A/B"
  ],
  "chronos23": [
    "Перемоги історичних",
    "Historical wins"
  ],
  "chronos24": [
    "95% бутстрепний інтервал",
    "95% bootstrap interval"
  ],
  "chronos25": [
    "Загалом, рівна вага сценаріїв",
    "Overall, equal scenario weights"
  ],
  "chronos26": [
    "EXP-003B.4 · буферна перевірка",
    "EXP-003B.4 · buffer check"
  ],
  "chronos27": [
    "Новий реконструйований прогін має 30 парних повторів, по 10 на сценарій, і 17 навчальних, 15 буферних та 8 тестових блоків. ΔRMSE — історичні мінус сучасні референси.",
    "New reconstructed run with 30 paired replicates, 10 per scenario, and 17 training, 15 buffer and 8 test blocks. ΔRMSE is historical minus modern references."
  ],
  "chronos28": [
    "ЗАВЕРШЕНО · РЕКОНСТРУКЦІЯ",
    "RUN COMPLETE · RECONSTRUCTED"
  ],
  "chronos29": [
    "Сценарій A/B",
    "Scenario A/B"
  ],
  "chronos30": [
    "Середня ΔRMSE",
    "Mean ΔRMSE"
  ],
  "chronos31": [
    "95% бутстрепний інтервал",
    "95% bootstrap interval"
  ],
  "chronos32": [
    "Перемоги історичних",
    "Historical wins"
  ],
  "chronos33": [
    "Загалом, рівна вага сценаріїв",
    "Overall, equal scenario weights"
  ],
  "chronos34": [
    "Як читати цей результат",
    "How to read this result"
  ],
  "chronos35": [
    "Загальний інтервал нижче нуля, а в 30/70 і 50/50 історична модель мала нижчу середню похибку. Для 80/20 інтервал містить нуль. В одному з 30 прогонів оцінка alpha сучасної моделі вийшла за межі [0,1]; її не обрізали, як і передбачає протокол. Це підтримує подальшу перевірку в цій симуляції, але не доводить перевагу для реальних популяцій.",
    "The overall interval is below zero, and the historical model had lower mean error for 30/70 and 50/50. The interval for 80/20 includes zero. In one of 30 runs, the modern model’s alpha estimate fell outside [0,1]. It was not clipped, as specified by the protocol. This supports further checks in this simulation and does not establish an advantage for real populations."
  ],
  "chronos36": [
    "Поточний статус",
    "Current status"
  ],
  "chronos37": [
    "EXP-003B.4 завершено як новий реконструйований прогін. Збережи CSV повторів і підсумок із Colab разом із ноутбуком та маніфестом запуску.",
    "EXP-003B.4 was completed as a new reconstructed run. Save the replicate CSV and summary from Colab with the notebook and run manifest."
  ],
  "chronos38": [
    "Обмеження",
    "Limitations"
  ],
  "chronos39": [
    "Одна спрощена демографічна модель і 10 реплік на сценарій. Буфер зменшує близьке зчеплення, але не гарантує незалежність блоків.",
    "One simplified demographic model and 10 replicates per scenario. The buffer reduces nearby linkage but does not guarantee block independence."
  ],
  "chronos40": [
    "Наступний крок",
    "Next step"
  ],
  "chronos41": [
    "Зберегти всі сирі результати, а потім розширити реплікації та перевірити чутливість до розміру буфера й демографічних параметрів.",
    "Save all raw results, then increase the number of replicates and check sensitivity to buffer size and demographic parameters."
  ],
  "chronos42": [
    "Метод і походження результатів",
    "Method and provenance"
  ],
  "chronos43": [
    "Результати взято з нового запуску в Colab 9 грудня 2026 року за реконструйованим ноутбуком CHRONOS-EXP-003B.4. Це окремий реконструйований запуск. Від’ємна ΔRMSE означає меншу похибку історичних референсів. Бутстреп парний у межах сценаріїв, із рівною вагою сценаріїв загалом. Для ширших висновків потрібні збережені CSV, точні версії середовища й повторна перевірка.",
    "Results were entered from a new Colab run on December 9, 2026 using the reconstructed CHRONOS-EXP-003B.4 notebook. This is not the original historical run. Negative ΔRMSE indicates lower error for historical references. The bootstrap is paired within scenarios, with equal scenario weights overall. Saved CSV files, exact environment versions and a repeat check are needed before broader conclusions."
  ],
  "homeWelcome": [
    "Ласкаво просимо до ",
    "Welcome to "
  ],
  "homeCaption": [
    "Одна ДНК.<br>Тисячі історій.",
    "Same DNA.<br>A thousand stories."
  ]
};
  function apply(){
    var count = document.getElementById('hmHomePopCount');
    if(count && typeof POP_META !== 'undefined' && POP_META.length) {
      count.textContent = POP_META.length + '+ ' + (window.hx ? hx('популяцій','populations') : 'populations');
    }
    var mode = document.getElementById('uiModeToggle');
    if(mode) mode.setAttribute('aria-label', window.hx ? hx('Режим інтерфейсу','UI mode') : 'UI mode');
    document.querySelectorAll("[data-hm-copy],[data-hm-copy-html]").forEach(function(el){var key=el.getAttribute("data-hm-copy")||el.getAttribute("data-hm-copy-html"),pair=extra[key];if(!pair)return;var value=window.hx?hx(pair[0],pair[1]):pair[1];if(el.hasAttribute("data-hm-copy-html"))el.innerHTML=value;else el.textContent=value;});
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
