

(function () {
  var LANG_KEY = "helixmap_lang";
  var dict = {
    uk: {
      welcomeTitle: "Ласкаво просимо до HelixMap-JS",
      welcomeBack: "З поверненням",
      welcomeCaption: "Більше даних.<br>Більше популяцій.<br>Чіткіша картина<br>твого походження.",
      subtitle: "HelixMap-JS · Завантаж файл із генетичними даними (23andMe / Ancestry / VCF) — отримай частки походження за континентами, регіонами й популяціями. Складні перевірки моделі — у вкладці «Лабораторія», щоб не сповільнювати звичайний аналіз.",
      dropText: "Перетягни сюди файл із генетичними даними<br>(23andMe / AncestryDNA / MyHeritage .txt)",
      pickFile: "Обрати файл",
      statusReady: "Готовий до завантаження файлу",

      cacheLabel: "Збережений файл у цьому браузері",
      cacheLoad: "Завантажити з кешу",
      cacheClear: "Видалити збережені дані",
      cacheAuto: "Зберігати файл локально (лише на цьому пристрої)",
      cachePrivacy: "Дані ДНК <b>ніколи не надсилаються</b> на сервер — вони зберігаються лише в локальній базі браузера (Chrome / Safari / Firefox). Їх можна будь-коли видалити. Очищення даних сайту також видалить збережені файли.",
      openHint: "📱 На iPhone відкрий цей файл у <b>Safari</b> (Поділитися → Safari), а не в попередньому перегляді «Файлів». Він часто не запускає великий скрипт, тому може з’явитися повідомлення «скрипт ще не готовий».",
      tabResults: "📊 Мої %",
      tabPca: "📈 PCA",
      tabLab: "🧪 Лабораторія",
      modeSimple: "Базовий",
      modePro: "Pro",
      modeHint: "Базовий: лише відсотки й PCA. Професійний: лабораторія, перевірки та випробування моделі.",
      simplePopNote: "Частки генетичного сигналу порівняно з референсними групами. Це не відсотки походження за родоводом. Переглянь найбільші частки й найближчі популяції нижче.",
      contTitle: "🌍 Твої % — континенти",
      popTitle: "🧬 Твої % — регіони та популяції",
      pcaTitle: "Аналіз PCA",
      pcaHeroLead: "Досліджуй генетичну схожість і структуру популяцій.",
      pcaMethod: "Метод і тлумачення",
      pcaContextGlobal: "🌍 Глобальний",
      pcaContextJewish: "✡️ Єврейський контекст",
      labHint: "Розширені випробування моделі, оцінка якості референсів і перевірки на відкладених даних. Для звичайного аналізу вони не потрібні. Запускай їх кнопками нижче.",
      readingFile: "Читання файлу…",
      readingCache: "Читання з локального кешу…",
      doneSnps: "Готово. Зчитано {n} генетичних варіантів із файлу.",
      noSnps: "Жодного референсного SNP не знайдено.",
      cacheCleared: "Локальні дані ДНК видалено.",
      cacheConfirm: "Видалити збережений файл із генетичними даними з цього браузера? Цю дію не можна скасувати.",
      foundCache: "Знайдено збережений файл («{name}»). Відновлюю з кешу…",
      cacheSavedAs: "Збережено: {name}",
      cacheLoading: "Завантаження з кешу…",
      cacheEmpty: "Кеш порожній.",
      scriptLoading: "Скрипт ще вантажиться — спробуй за кілька секунд.",
      cacheReadFail: "Не вдалося прочитати кеш: {err}",
      refPanelEyebrow: "БІБЛІОТЕКА РЕФЕРЕНСІВ",
      refPanelTitle: "Референсна панель",
      refPanelIntro: "Локальна бібліотека генетичних груп, з якими HelixMap порівнює дані.",
      refStatSnps: "SNP у панелі",
      refStatPops: "Популяцій",
      refStatRegions: "Регіонів",
      refSourceReal: "REAL · виміряні",
      refSourceLit: "Наукові публікації",
      refSourceBlend: "Змішані / наближені",
      refDataTypesAria: "Типи референсних даних",
      refBrowseTitle: "Популяції в панелі",
      refBrowseHint: "Згруповано за континентами. Шукай за назвою, кодом або регіоном.",
      refSearchPlaceholder: "Пошук популяції або регіону…",
      refSearchAria: "Пошук популяцій у референсній панелі",
      refEmpty: "За цим запитом популяцій не знайдено.",
      refPanelPrivacy: "Дані панелі завантажуються з <code>helix-ref-panel.js</code> поруч із застосунком. Нічого не надсилається на сервер.",
      refPopulationCount: "{n} популяцій",
      refPopulationMatches: "Збігів: {n}",
      cacheDeleteFail: "Не вдалося видалити: {err}",
      processing: "Обробка: {name}…",
      processError: "Помилка обробки: {err}",
      fileWaiting: "Файл: {name}. Основний скрипт ще вантажиться…",
      stillLoading: "Все ще вантажиться… Великий файл — чекай без ліміту часу (на ПК теж може бути 1–3 хв).",
      scriptFailed: "Основний скрипт ще не готовий. Залиш вкладку відкритою — очікування без тайм-ауту. На iPhone відкривай у Safari (Поділитись → Safari).",
      fileSelected: "Обрано: {name} ({kb} KB). Чекаю основний скрипт…",
      pressPick: "Натисни «Обрати файл»",
      realVsFullTitle: "Повна модель і лише REAL",
      realVsFullDesc: "Два розрахунки на тих самих SNP з різними референсами.",
      pcaDesc: "v18 Frequency-PCA: <b>відбір SNP з урахуванням LD</b> (один SNP на LD-ділянку за найбільшим Rosenberg In) + <b>вага AIT √In</b>. Показано три головні компоненти (PC1–PC3). PC1/PC2 зазвичай розділяють континенти; PC3 часто показує градієнт між MENA/JEW і S_EUR. Кнопки дають змогу показати лінії до трьох найближчих референсів, опуклі оболонки континентів і всі назви популяцій. <b>YOU</b> — твоє розташування в тому самому просторі (геометричне порівняння, не відсотки походження).",
      pcaOptLines: "🔗 Лінії до трьох найближчих груп",
      pcaOptHulls: "⬡ Опуклі оболонки",
      pcaOptLabels: "🏷 Усі підписи",
      pcaStabTitle: "🧬 Стабільність за твоїми SNP · перевірки хромосом, AIT і пігментації",
      pcaGeomNote: "(геометричне порівняння, не відсотки походження)",
      pcaNearestPlane: "Найближчі на цій площині",
      pcaNearest3d: "Найближчі у 3D (PC1–3)",
      shareCopy: "📋 Копіювати підсумок",
      shareDownload: "⬇️ Звіт .txt",
      sharePcaPng: "🖼️ PCA PNG",
      rightStatusTitle: "Статус зразка",
      rightQuickTitle: "Швидкі дії",
      statPops: "Популяцій",
      statSnps: "Збігів SNP із панеллю",
      statDone: "Готово",
      statStatus: "Статус аналізу",
      shareCopied: "Підсумок скопійовано",
      shareNoResults: "Спочатку завантаж файл із генетичними даними й дочекайся результатів.",
      shareReportTitle: "HelixMap-JS — звіт",
      pcaRunUserStability: "Перевірити стабільність",
      reportOpen: "Відкрити звіт",
      reportPrintPdf: "Друк / зберегти як PDF",
      reportDownloadTxt: "Завантажити .txt",
      reportCopy: "Копіювати підсумок",
      reportPcaPng: "PCA PNG",
      reportEmpty: "Завантаж файл ДНК, щоб переглянути й надрукувати звіт.",
      reportGoHome: "Перейти до завантаження",
      labReferenceEvidence: "Покриття референсної панелі",
      labFrequencyCoverage: "Доступні частоти",
      labMeasuredFrequencyShare: "Частка прямих вимірів",
      labReferenceEvidenceNote: "Частку прямих вимірів розраховано серед доступних частот усієї референсної панелі.",
      mapTitle: "Карта генетичних сигналів",
      mapDesc: "Заливка країн підсумовує популяційні референси. Крапки діаспор позначають приблизні центри референсних груп, а не точні межі поширення.",
      mapBars: "📊 Смуги",
      mapSchematic: "🗺️ Схема",
      mapWorld: "🌍 Світ",
      mapCountries: "Країни",
      mapDiaspora: "Діаспори",
      mapBoth: "Разом",
      mapReset: "⤾ Скинути",
      mapResetTitle: "Скинути масштаб карти",
      mapTopRegion: "🎯 Найсильніший регіон",
      mapTopRegionTitle: "Перейти до найсильнішого регіону",
      mapZoomIn: "Збільшити масштаб",
      mapZoomOut: "Зменшити масштаб",
      mapDiasporaFocus: "🕎 Показати діаспори",
      mapLayerAria: "Шар карти",
      mapNote: "Натисни країну або маркер, щоб переглянути деталі.",
      mapHint: "Заливка країн і маркери референсних груп — підсумок моделі, а не карта родоводу.",
      mapDetails: "Деталі",
      mapDetailsHint: "Натисни країну або маркер, щоб побачити розбивку.",
      mapSignals: "Сигнали на карті",
      mapSearch: "Пошук країни або групи…",
      mapNoFile: "Завантаж файл, щоб побачити сигнали.",

      popDesc: "Карта ієрархії сигналів: спочатку <b>регіони</b> (стабільніший рівень), потім популяції. <b>Ненадійні наближені референси</b> (SOT/TSW/EE/KAY…) не використовуються для часток на рівні країн і моделі популяцій. <b>Це не відсотки походження за родоводом.</b> Числа показують <b>внесок моделі, тобто генетичний сигнал</b> за поточними частотами референсів (частина з них наближені або змішані). EM зважує SNP за якістю частот (1000G &gt; опубліковані дані &gt; змішані референси). Сильні сигнали надійніші; слабкі можуть бути наслідком подібності груп, шуму або спільного походження.",
      tabAdmix: "Компоненти походження",
      tabOracle: "Генетична схожість",
      tabsDiffNote: "Це різні вимірювання: компоненти = з чого складається модель, схожість = до кого ти найближчий.",
      warnSignal: "⚠️ Це <b>карта генетичних сигналів і внеску моделі</b>, а не «у тебе X% українського походження». Рівні аналізу: континенти → регіони → популяції. Наближені референси окремих країн (POL/UKR/…) часто подібні між собою, тому частки на рівні країн ненадійні. Частина референсів походить із наукових публікацій або є змішаною; модель EM зменшує їхню вагу порівняно з реальними даними 1000G. 95% довірчий інтервал обчислено блочним бутстрепом за LD-ділянками.",
      oracleTitle: "Найближчі генетичні популяції",
      oracleDesc: "Ранжування за генетичною відстанню (менше = ближче). Це режим «до кого я найсхожіший», а не розклад на компоненти.",
      afrAffinityTitle: "🌍 Подібність до африканських груп",
      afrAffinityDesc: "Якщо виявлено африканський сигнал (зокрема ASW/ACB), тут показано найближчі до твого генотипу африканські регіони й групи за відстанню між SNP. Це приблизний орієнтир, а не точне визначення походження.",
      nnlsTitle: "Підбір NNLS (опорні групи + MENA_REAL)",
      nnlsDesc: "Метод найменших квадратів із невід’ємними коефіцієнтами на векторах частот: <code>min ‖Xw − y‖²</code> за умов w≥0, Σw=1. Опорні групи: 1000G + AJ/SEJ/MIZ + <b>MENA_REAL</b> (об’єднані дані VISAGE про бедуїнів, друзькі громади та палестинців). М’яке обмеження L1 (λ) зменшує малі внески CHB і шуму. Це <b>не</b> ієрархічна модель EM, а незалежна геометрична перевірка.",
      labValidationTitle: "🧪 Валідація та бенчмарки",
      labValidationHint: "(окремий запуск)",
      validationTitle: "🧪 Режим валідації — чи модель взагалі щось вміє?",
      validationNote: "Самоперевірка: генотипи за HWE створюються з <b>тих самих</b> референсних частот, тож це верхня межа (модель «впізнає» власні опорні групи). Окремо перевіряються <b>лише 1000G</b> порівняно з <b>наближеними референсами</b> (AJ/EE/MENA…), точність на рівні <b>регіонів</b> і робота з <b>60% SNP</b> (як у наборі даних споживчого тесту). Нижче також наведено <b>реальні зразки 1000G NYGC 30×</b>, а не самоперевірку. Якщо точність континентів на 1000G &gt;90%, а найкращий збіг має низьку точність, панель добре розрізняє континенти, але не близькі групи.",
      valNLabel: "Кількість зразків на популяцію:",
      valNPilot: "Короткий прогін · 1 зразок на популяцію, SNP 1000G",
      valNFast: "10 зразків",
      valNDefault: "20 (стандартно)",
      valNDetailed: "50 (детально)",
      runValidation: "Запустити перевірку моделі",
      cancelValidation: "Скасувати",
      valProgressLabel: "Прогрес симуляцій",
      confContTitle: "Матриця помилок — континенти",
      confContNote: "Рядки показують справжню популяцію (згруповану за континентом), стовпці — результат моделі EM. Число в клітинці — кількість зразків, віднесених до цієї групи.",
      confPopTitle: "Матриця помилок — популяції (найкращий збіг)",
      confPopNote: "На діагоналі (виділено) — правильні найкращі збіги. Помилки в межах одного континенту очікувані для подібних популяцій (наприклад, CEU/GBR). Помилки між континентами (особливо AMR — змішані популяції Америки) можуть відображати реальну генетичну суміш, а не недолік методу.",
      calibrationTitle: "Калібрування",
      localFilesTitle: "📁 Локальні файли даних",
      localFilesNote: "Ці кнопки відкривають стандартне системне вікно вибору файлів і найкраще працюють у вбудованому переглядачі HTML.",
      pickPanel: "📄 Обрати панель 1000G",
      pickVcf: "🧬 Обрати VCF / VCF.GZ",
      noFileSelected: "Файл не вибрано",
      fileAvailable: "Файл доступний на пристрої для обробки.",
      runReal1000G: "Запустити на реальних 1000G",
      byPopTitle: "По популяціях",
      confRealCont: "Матриця помилок — континенти (реальні дані)",
      pcaStabReady: "Готово. Використовуються частоти REF_PANEL (файл ДНК не потрібен).",
      checkData: "Перевірити дані",
      demoBenchmark: "Демонстраційна перевірка",
      prepareLoo: "Підготувати перевірку LOO",
      whySignalTitle: "Чому такий сигнал?",
      whySignalDesc: "Найвпливовіші SNP для кожного виразного регіону (відношення правдоподібності до нейтрального варіанта).",
      v7RobustDesc: "Окремо від генетичного сигналу цей блок оцінює якість доказів, стабільність моделі та залежність результату від припущень щодо референсів. Якщо перевірку не запускали, автоматична оцінка «добре/погано» не показується.",
      v7SensDesc: "Для повторного навчання на реальних даних потрібен поточний генотип. Нижче наведені перевірки, які можна виконати на завантаженому наборі SNP і референсах без підміни результату вигаданими даними.",
      v7LooDesc: "LOO потребує реальних векторів генотипів окремих зразків. Інтерфейс підготовлено для перевірки на реальних зразках 1000G; відсутні індивідуальні дані не замінюються самостійно змодельованими.",
      qualityTitle: "🏷️ Якість референсів — джерело даних для кожної популяції",
      qualityDesc: "Якість показано окремо від внеску моделі. <b>REAL 1000G</b> = безпосередні дані референсної панелі; <b>LIT</b> = частоти з наукових публікацій; <b>BLEND</b> = суміш реальних опорних груп; <b>PROXY</b> = похідні або узагальнені наближені дані. Якість описує референсні частоти, а не «точність визначення походження».",
      qualityA1Inventory: "<b>Зведення A1:</b> покриття = частка SNP панелі з наявними частотами; медіана&nbsp;q — середнє за порядком значення snp.q; основний тип — найпоширеніше джерело. Спочатку показано проблемні місця (низьке покриття або низьке q).",
      qualityFoot: "A1: REAL = безпосередні дані панелі/1000G/gnomAD/HGDP. LIT = наукові публікації або приблизні оцінки. BLEND = змішані групи POP_BLENDS. Пропуски = відсутні частоти (під час роботи беруться дані регіону або запасне значення). Якість — властивість референсу, а не «точність визначення походження».",
      v12HoldoutTitle: "Відкладені SNP · 1000G",
      v12HoldoutDesc: "SNP діляться за відомими групами локусів. Ваги популяцій підбираються на одній частині й оцінюються на іншій.",
      realG1000Note: "Незалежна перевірка: <b>реальні</b> фазовані генотипи (не симуляція HWE) з панелі високого покриття NYGC. 78 зразків × 164 SNP панелі (12 792 генотипи). Справжню популяцію взято з офіційного файла панелі. Це незалежний еталон, якого бракувало самоперевірці.",
      pcaLabNote: "PCA будується <b>лише на векторах частот алелів</b> (K×M), без міток груп як ознак. Мітки використовуються тільки для назв і кольорів після побудови моделі. Реальні опорні групи 1000G (q=1.00) можна відокремити від LIT/BLEND/PROXY. Перевірки на відкладених даних і зсуву LD показують, чи стабільне взаємне розташування референсів, а не визначене наперед мітками.",
      pcaStabilityTitle: "Лабораторія стабільності PCA — простір частот алелів",
            pcaStabilitySummary: "🧬 Лабораторія стабільності PCA <span class=\"labHint\">(відкладені дані · LD · Procrustes · LOPO · якість)</span>",
            pcaStabilityRunAll: "Запустити повний набір",
            pcaStabilityLd: "Перевірка впливу LD",
            pcaStabilityLopo: "По черзі виключати популяції",
            pcaStabilityQuality: "Порівняння реальних і наближених даних",
            pcaStabilityBasis: "Основа:",
            pcaStabilityRealOnly: "Лише реальні опорні групи",
            pcaStabilityAll: "Усі популяції",
            pcaStabilityRealLit: "REAL + LIT",
      legacyDiagSummary: "Попередній бенчмарк 1000G",
      legacyBenchmarkNote: "Бенчмарк v8 в архіві. Поточні Baseline, LOO та перевірка відкладених SNP доступні у вкладці «Бенчмарки».",
      legacyBenchmarkOpen: "Відкрити бенчмарки",
      legacyHoldoutSummary: "Відкладені SNP · запуск усіх трьох поділів",
      labValidationSummary: "🧪 Валідація та бенчмарки",
      exploreToolsTitle: "🧰 Додаткові інструменти аналізу",
      exploreToolsHint: "Порівняння популяцій і симулятор",
      labModelShortcutTitle: "Додаткові перевірки моделі",
      labModelShortcutText: "Бенчмарки, стійкість і аудит референсів доступні в лабораторії.",
      openLab: "Відкрити лабораторію →",
      labModelDiagnosticsTitle: "🔬 Перевірка моделі й референсів",
      labModelDiagnosticsHint: "Розширені перевірки — за потреби",
      compareTitle: "🔬 Порівняння вибраних популяцій",
      compareDesc: "Обери від 2 до 10 популяцій — HelixMap оцінить суміш лише серед них, без повторного запуску повного аналізу. Це окремий обмежений набір референсів, тому його результат не можна напряму порівнювати з відсотками повної моделі.",
      compareRun: "Порівняти",
      compareClear: "Очистити",
      compareHint2min: "Мінімум — 2, максимум — 10 популяцій.",
      compareSearchPlaceholder: "Знайти популяцію (наприклад, Ukraine, Poland, Ashkenazi)…",
      nationTitle: "🎯 Наскільки ти генетично близький до популяції?",
      nationDesc: "Обери одну популяцію — HelixMap покаже генетичну відстань до неї, місце серед достатньо надійних референсів, найближчі групи та SNP, які роблять результат ближчим або дальшим. Мала відстань не означає, що «ти частково належиш до цієї нації».",
      nationSearchPlaceholder: "Знайти націю (наприклад, Norway, Japan, Egypt)…",
      whatIfTitle: "🎲 Симулятор «Що, якби…»",
      whatIfDesc: "Що, якби до твоєї суміші додати N% сигналу певної популяції? Ми створимо штучний профіль (твоя початкова суміш + доданий відсоток) і перевіримо його тією самою ієрархічною моделлю EM. Так можна побачити, яку частину доданого сигналу модель виявить. Крива чутливості показує, з якого рівня сигналу модель починає його надійно бачити.",
      whatIfSearchPlaceholder: "Знайти популяцію для симуляції (наприклад, East Asian, EAS, CHB)…",
      whatIfPctLabel: "Доданий сигнал, %:",
      whatIfRun: "Симулювати",
      whatIfCurve: "Sensitivity Curve",
      splitFilesHint: "📦 Потрібні два файли в <b>одній папці</b>: <code>HelixMap-JS.html</code> і <code>helix-ref-panel.js</code>. Панель містить близько 12 983 SNP.",
      corrDiagTitle: "EM до і після корекцій",
      changelogSummary: "📝 Що змінилося (історія змін)",
      changelogHeading: "Що змінилось",
      corrDiagDesc: "Зміна внесків континентів після калібрування.",

    },
    en: {
      welcomeTitle: "Welcome to HelixMap-JS",
      welcomeBack: "Welcome back",
      welcomeCaption: "More data.<br>More populations.<br>A clearer picture<br>of your ancestry.",
      subtitle: "HelixMap-JS · Upload a raw DNA file (23andMe / Ancestry / VCF) to get ancestry percentages by continent, region, and population. Advanced model checks are in the Lab tab so everyday analysis stays fast.",
      dropText: "Drop your genetic data file here<br>(23andMe / AncestryDNA / MyHeritage .txt)",
      pickFile: "Choose file",
      statusReady: "Ready for file upload",

      cacheLabel: "Saved file in this browser",
      cacheLoad: "Load from cache",
      cacheClear: "Delete saved data",
      cacheAuto: "Save file locally (this device only)",
      cachePrivacy: "DNA data is <b>never sent</b> to a server — it stays in your browser’s local database (Chrome / Safari / Firefox). You can delete it at any time. Clearing site data also removes saved files.",
      openHint: "📱 On iPhone, open this file in <b>Safari</b> (Share → Safari), not in the Files preview. The preview often cannot run large scripts, so you may see “script not ready”.",
      tabResults: "📊 My %",
      tabPca: "📈 PCA",
      tabLab: "🧪 Lab",
      modeSimple: "Simple",
      modePro: "Pro",
      modeHint: "Basic: percentages and PCA only. Pro: Lab, model checks, and benchmarks.",
      simplePopNote: "Shares of genetic signal compared with reference groups. These are not genealogical ancestry percentages. See the largest shares and closest populations below.",
      contTitle: "🌍 Your % — continents",
      popTitle: "🧬 Your % — regions & populations",
      pcaTitle: "PCA Analysis",
      pcaHeroLead: "Explore genetic similarity and population structure.",
      pcaMethod: "Method & interpretation",
      pcaContextGlobal: "🌍 Global",
      pcaContextJewish: "✡️ Jewish context",
      labHint: "Advanced model benchmarks, reference quality checks, and hold-out tests. These are not needed for everyday analysis. Run them with the buttons below.",
      readingFile: "Reading file…",
      readingCache: "Reading from local cache…",
      doneSnps: "Done. Read {n} genetic variants from the file.",
      noSnps: "No reference SNPs matched.",
      cacheCleared: "Local DNA data deleted.",
      cacheConfirm: "Delete the saved genetic data file from this browser? This action cannot be undone.",
      foundCache: "Found saved file (“{name}”). Restoring from cache…",
      cacheSavedAs: "Saved: {name}",
      cacheLoading: "Loading from cache…",
      cacheEmpty: "Cache is empty.",
      scriptLoading: "Script is still loading — try again in a few seconds.",
      cacheReadFail: "Could not read cache: {err}",
      cacheDeleteFail: "Could not delete: {err}",
      processing: "Processing: {name}…",
      processError: "Processing error: {err}",
      fileWaiting: "File: {name}. Main script is still loading…",
      stillLoading: "Still loading… Large file — no time limit (on PC can take 1–3 min).",
      scriptFailed: "Main script not ready yet. Leave the tab open — waiting has no timeout. On iPhone open in Safari (Share → Safari).",
      fileSelected: "Selected: {name} ({kb} KB). Waiting for main script…",
      pressPick: "Tap “Choose file”",
      realVsFullTitle: "Full model and REAL-only",
      realVsFullDesc: "Two fits on the same SNPs with different references.",
      pcaDesc: "v18 Frequency-PCA: <b>LD-aware SNP selection</b> (one SNP per LD locus, using maximum Rosenberg In) + <b>AIT weight √In</b>. Shows three principal components (PC1–PC3). PC1/PC2 usually separate continents; PC3 often captures the MENA/JEW ↔ S_EUR cline. Controls show lines to the three nearest references, convex hulls by continent, and all population labels. <b>Your point</b> is projected into the same space (geometric comparison, not admixture percentages).",
      pcaOptLines: "🔗 Lines to the three nearest groups",
      pcaOptHulls: "⬡ Hulls",
      pcaOptLabels: "🏷 All labels",
      pcaStabTitle: "🧬 Stability across your SNPs · chromosome, AIT, and pigmentation checks",
      pcaGeomNote: "(geometric comparison, not admixture percentages)",
      pcaNearestPlane: "Nearest on this plane",
      pcaNearest3d: "Nearest in 3D (PC1–3)",
      shareCopy: "📋 Copy summary",
      shareDownload: "⬇️ Report .txt",
      sharePcaPng: "🖼️ PCA PNG",
      rightStatusTitle: "Sample status",
      rightQuickTitle: "Quick actions",
      statPops: "Populations",
      statSnps: "SNPs matched to panel",
      statDone: "Done",
      statStatus: "Analysis status",
      shareCopied: "Summary copied",
      shareNoResults: "Upload a genetic data file and wait for the results first.",
      shareReportTitle: "HelixMap-JS — report",
      pcaRunUserStability: "Run stability check",
      reportOpen: "Open report",
      reportPrintPdf: "Print / Save as PDF",
      reportDownloadTxt: "Download .txt",
      reportCopy: "Copy summary",
      reportPcaPng: "PCA PNG",
      reportEmpty: "Upload a DNA file to preview and print your analysis report.",
      reportGoHome: "Go to upload",
      labReferenceEvidence: "Reference panel coverage",
      labFrequencyCoverage: "Available frequencies",
      labMeasuredFrequencyShare: "Directly measured share",
      labReferenceEvidenceNote: "Measured share is calculated among available frequencies across the reference panel.",
      mapTitle: "Genetic signal map",
      mapDesc: "Country shading summarizes mapped reference populations. Diaspora dots mark approximate reference-group centers, not exact distribution boundaries.",
      mapBars: "📊 Bars",
      mapSchematic: "🗺️ Schematic",
      mapWorld: "🌍 World",
      mapCountries: "Countries",
      mapDiaspora: "Diaspora",
      mapBoth: "Both",
      mapReset: "⤾ Reset",
      mapResetTitle: "Reset map zoom",
      mapTopRegion: "🎯 Top region",
      mapTopRegionTitle: "Focus on the strongest region",
      mapZoomIn: "Zoom in",
      mapZoomOut: "Zoom out",
      mapDiasporaFocus: "🕎 Diaspora focus",
      mapLayerAria: "Map layer",
      mapNote: "Click a country or marker to see details.",
      mapHint: "Country shading and reference-group markers summarize the model; this is not a genealogy map.",
      mapDetails: "Details",
      mapDetailsHint: "Select a country or marker to see its breakdown.",
      mapSignals: "Map signals",
      mapSearch: "Search country or group…",
      mapNoFile: "Upload a file to see signals.",

      popDesc: "Hierarchical signal map: first <b>regions</b> (the more stable level), then population detail. <b>Weak proxies</b> (SOT/TSW/EE/KAY…) are excluded from country-level percentages and population EM. <b>These are not genealogical ancestry percentages.</b> Values show <b>model contribution / genetic signal</b> under current reference frequencies (some are proxy or blended references). EM weights SNPs by frequency quality (1000G &gt; literature &gt; blend). Stronger signals are more reliable; weaker ones may reflect overlap, noise, or shared ancestry.",
      tabAdmix: "Ancestry components",
      tabOracle: "Genetic similarity",
      tabsDiffNote: "These are different measurements: components = what your model is made of, similarity = who you are closest to.",
      warnSignal: "⚠️ This is a <b>genetic signal map / model contribution</b>, not “you are X% Ukrainian by blood”. The hierarchy is continents → regions → populations. Country proxies (POL/UKR/…) are often similar, so country-level percentages are unreliable. Some references are literature-based or blended; EM down-weights them versus real 1000G data. The 95% confidence interval uses a block bootstrap over LD loci.",
      oracleTitle: "Closest genetic populations",
      oracleDesc: "Ranked by genetic distance (lower = closer). This is “who am I most similar to”, not a component breakdown.",
      afrAffinityTitle: "🌍 African affinity",
      afrAffinityDesc: "If an African signal is present (including ASW/ACB), this section shows the African regions and groups closest to your genotype by SNP distance. It is an approximate guide, not a precise statement of ancestry.",
      nnlsTitle: "NNLS fit (anchors + MENA_REAL)",
      nnlsDesc: "Non-negative least squares on frequency vectors: <code>min ‖Xw − y‖²</code> subject to w≥0, Σw=1. Anchors include 1000G + AJ/SEJ/MIZ + <b>MENA_REAL</b> (VISAGE pooled Bedouin/Druze/Palestinian data). Soft L1 regularization (λ) shrinks small CHB/noise contributions. This is <b>not</b> hierarchical EM; it is an independent geometric check.",
      labValidationTitle: "🧪 Validation & benchmarks",
      labValidationHint: "(run separately)",
      validationTitle: "🧪 Validation mode — does the model work at all?",
      validationNote: "Self-simulation: HWE genotypes generated from the <b>same</b> reference frequencies provide an upper bound (the model “recognizes” its own anchors). Separate checks compare <b>1000G only</b> with <b>proxy references</b> (AJ/EE/MENA…), test accuracy at the <b>region</b> level, and stress-test <b>60% of SNPs</b> (like a consumer kit). Below are also <b>real 1000G NYGC 30× samples</b>, not self-simulation. If continent accuracy on 1000G is &gt;90% but top-1 accuracy is low, the panel separates continents well but not nearby groups.",
      valNLabel: "Individuals per population:",
      valNPilot: "Pilot · 1 sample per population, 1000G markers",
      valNFast: "10 samples",
      valNDefault: "20 (standard)",
      valNDetailed: "50 (detailed)",
      runValidation: "Run model validation",
      cancelValidation: "Cancel",
      valProgressLabel: "Simulation progress",
      confContTitle: "Confusion matrix — continents",
      confContNote: "Rows are the true population (grouped by continent); columns show the EM prediction. Each cell gives the number of simulated individuals classified that way.",
      confPopTitle: "Confusion matrix — populations (top-1)",
      confPopNote: "The highlighted diagonal shows correct top-1 predictions. Off-diagonal errors within a continent are expected among similar populations (e.g. CEU/GBR). Errors across continents (especially AMR admixed American populations) may reflect real admixture, not a method failure.",
      calibrationTitle: "Calibration",
      localFilesTitle: "📁 Local data files",
      localFilesNote: "These buttons open the standard system file picker and work best in the built-in HTML viewer.",
      pickPanel: "📄 Choose 1000G panel",
      pickVcf: "🧬 Choose VCF / VCF.GZ",
      noFileSelected: "No file selected",
      fileAvailable: "File available locally for processing.",
      runReal1000G: "Run on real 1000G",
      byPopTitle: "By population",
      confRealCont: "Confusion matrix — continents (real data)",
      pcaStabReady: "Ready. Uses REF_PANEL frequencies (user DNA not required).",
      checkData: "Check data",
      refPanelEyebrow: "REFERENCE LIBRARY",
      refPanelTitle: "Reference Panel",
      refPanelIntro: "A local library of genetic groups used by HelixMap for comparison.",
      refStatSnps: "SNPs in panel",
      refStatPops: "Populations",
      refStatRegions: "Regions",
      refSourceReal: "REAL · measured",
      refSourceLit: "Scientific literature",
      refSourceBlend: "Blended / proxy",
      refDataTypesAria: "Reference data types",
      refBrowseTitle: "Populations in this panel",
      refBrowseHint: "Grouped by continent. Search by name, code, or region.",
      refSearchPlaceholder: "Search population or region…",
      refSearchAria: "Search populations in the reference panel",
      refEmpty: "No populations match your search.",
      refPanelPrivacy: "Panel data loads from <code>helix-ref-panel.js</code> beside the app. Nothing is uploaded to a server.",
      refPopulationCount: "{n} populations",
      refPopulationMatches: "{n} matches",
      demoBenchmark: "Demo benchmark",
      prepareLoo: "Prepare LOO benchmark",
      whySignalTitle: "Why this signal?",
      whySignalDesc: "Top SNPs contributing most to each strong region (log-likelihood versus neutral).",
      v7RobustDesc: "Separate from ancestry signal, this section checks evidence quality, model stability, and dependence on reference assumptions. It does not show an automatic “good/bad” label when a test has not been run.",
      v7SensDesc: "A current genotype is needed for a real refit. The checks below can run on the uploaded SNP set and references without substituting fabricated data.",
      v7LooDesc: "LOO requires real individual genotype vectors. The UI is prepared to run on a real 1000G benchmark; it does not replace missing individual vectors with self-simulation.",
      qualityTitle: "🏷️ Reference quality — source data for each population",
      qualityDesc: "Quality is shown separately from model contribution. <b>REAL 1000G</b> = direct reference-panel data; <b>LIT</b> = published frequency data; <b>BLEND</b> = mixture of real anchors; <b>PROXY</b> = derived or generalized proxy data. Quality describes reference frequencies, not “ancestry accuracy.”",
      qualityA1Inventory: "<b>A1 inventory:</b> coverage = share of panel SNPs with available frequencies; median&nbsp;q is the median snp.q value; dominant type is the most common source. Sorted to show gaps first (low coverage / low q).",
      qualityFoot: "A1: REAL = direct panel/1000G/gnomAD/HGDP anchors. LIT = published or approximate data. BLEND = POP_BLENDS mixtures. Missing = null frequency (runtime region/fallback). Quality describes the reference, not “ancestry accuracy.”",
      v12HoldoutTitle: "SNP hold-out · 1000G",
      v12HoldoutDesc: "SNPs are divided by known locus groups. Population weights are fitted on one set and scored on the other.",
      realG1000Note: "External test: <b>real</b> phased genotypes (not HWE simulation) from the NYGC high-coverage panel. 78 individuals × 164 panel SNPs (12,792 calls). True population from the official panel file. This is the gold-standard step that self-sim lacked.",
      pcaLabNote: "PCA is built <b>only from allele-frequency vectors</b> (K×M), without group labels as features. Labels are used only for names and colors after fitting. REAL 1000G anchors (q=1.00) can be isolated from LIT/BLEND/PROXY. Hold-out and LD-sweep checks test whether reference geometry is stable rather than “drawn” by labels.",
      pcaStabilityTitle: "PCA Stability Lab — allele-frequency space",
            pcaStabilitySummary: "🧬 PCA Stability Lab <span class=\"labHint\">(hold-out · LD · Procrustes · LOPO · quality)</span>",
            pcaStabilityRunAll: "Run full suite",
            pcaStabilityLd: "LD sweep",
            pcaStabilityLopo: "Leave-one-population-out",
            pcaStabilityQuality: "REAL vs. PROXY dashboard",
            pcaStabilityBasis: "Basis:",
            pcaStabilityRealOnly: "REAL anchors only",
            pcaStabilityAll: "All populations",
            pcaStabilityRealLit: "REAL + LIT",
      legacyDiagSummary: "Previous 1000G benchmark",
      legacyBenchmarkNote: "The v8 benchmark is archived. Benchmarks contains the current Baseline, LOO, and SNP hold-out checks.",
      legacyBenchmarkOpen: "Open Benchmarks",
      legacyHoldoutSummary: "SNP hold-out · run all three splits",
      labValidationSummary: "🧪 Validation and benchmarks",
      exploreToolsTitle: "🧰 Explore analysis tools",
      exploreToolsHint: "Population comparison and simulator",
      labModelShortcutTitle: "Additional model checks",
      labModelShortcutText: "Benchmarks, stability checks, and reference audits are available in the Lab.",
      openLab: "Open Lab →",
      labModelDiagnosticsTitle: "🔬 Model and reference diagnostics",
      labModelDiagnosticsHint: "Advanced checks · optional",
      compareTitle: "🔬 Custom Population Comparison",
      compareDesc: "Choose 2–10 populations and HelixMap will estimate a mixture using only those groups, without rerunning the full analysis. This is a separate, restricted reference set, so its result is not directly comparable with Full Model percentages.",
      compareRun: "Compare",
      compareClear: "Clear",
      compareHint2min: "Choose at least 2 and no more than 10 populations.",
      compareSearchPlaceholder: "Search populations (e.g. Ukraine, Poland, Ashkenazi)…",
      nationTitle: "🎯 How close are you to a nation?",
      nationDesc: "Choose one population and HelixMap will show its genetic distance, rank among sufficiently reliable references, nearest ranked neighbors, and which SNPs pull you closer or farther away. A small distance does not mean you are partly that nation.",
      nationSearchPlaceholder: "Search for a nation (e.g. Norway, Japan, Egypt)…",
      whatIfTitle: "🎲 What-If Simulator",
      whatIfDesc: "What if N% from a particular population were added to your mixture? We create a synthetic profile (your baseline mixture + the injected percentage) and run it through the same hierarchical EM model to see how much of that signal the model detects. The Sensitivity Curve shows the model’s detection threshold.",
      whatIfSearchPlaceholder: "Search for a population to simulate (e.g. East Asian, EAS, CHB)…",
      whatIfPctLabel: "Injected %:",
      whatIfRun: "Simulate",
      whatIfCurve: "Sensitivity Curve",
      splitFilesHint: "📦 Two files are required in the <b>same folder</b>: <code>HelixMap-JS.html</code> and <code>helix-ref-panel.js</code>. The panel contains about 12,983 SNPs.",
      corrDiagTitle: "EM before and after corrections",
      changelogSummary: "📝 What changed (changelog)",
      changelogHeading: "What changed",
      corrDiagDesc: "How calibration changes the contributions by continent.",

    }
  };

  var CONT_EN = {
    AFR: "Africa", EUR: "Europe", MENA: "Near East / North Africa / Caucasus",
    EAS: "East Asia / Altai", OCE: "Oceania / Australia", SAS: "South Asia", AMR: "Americas (admixed)", Other: "Other"
  };
  var CONT_UK = {
    AFR: "Африка", EUR: "Європа", MENA: "Бл.Схід / Пн.Африка / Кавказ",
    EAS: "Східна Азія / Алтай", OCE: "Океанія / Австралія", SAS: "Південна Азія", AMR: "Америка (змішана)", Other: "Інші"
  };

  var REGION_EN = {
    WAFR: "West Africa", EAFR: "East Africa", CAFR: "Central Africa (HG)", SAFR: "Southern Africa",
    AAFR: "African-admixed Americas", NW_EUR: "Northern / Western Europe", S_EUR: "Southern Europe",
    E_EUR: "Eastern Europe / Baltics", SE_EUR: "Southeast Europe / Balkans", JEW: "Jewish diasporas",
    LEV: "Levant", CAU: "Caucasus", MAG: "Maghreb / N. Africa", ANAT: "Anatolia / Turkey",
    IRAN: "Iran / Persia", EAS_CORE: "East Asia (core)", ALT: "Altai / Siberia / Central Asia",
    MEL: "Melanesia / Papua", POLN: "Polynesia", AUS: "Australia (Aboriginal)", SAS: "South Asia",
    AMR: "Americas (admixed)"
  };

  // Common population English labels (fallback: keep Ukrainian name)
  var POP_EN = {
    // Explicit labels for population-matching rows; keep codes and genetic data unchanged.
    AJ: "Ashkenazi Jews (REAL/gnomAD-ASJ)",
    CEU: "Northern/Western Europe (Utah CEU)",
    FIN: "Finland", GBR: "Britain", TSI: "Tuscany (Italy)",
    GRJ: "Greek / Romaniote Jews (REAL panel-covered)",
    TRJ: "Turkish Jews (REAL panel-covered)",
    SYJ: "Syrian Jews (REAL panel-covered)",
    UZJ: "Bukharan / Uzbekistani Jews (REAL panel-covered)",
    GEJ: "Georgian Jews (REAL panel-covered)",
    ORC: "Orcadians (Orkney, Scotland; HGDP real)",
    ADY: "Adyghe (Caucasus; HGDP real)",
    LVA: "Latvia (REAL panel-covered)",
    YRI: "Yoruba (Nigeria)", LWK: "Luhya (Kenya)", ETH: "Ethiopia (Amhara/Oromo)", SOM: "Somali (proxy)",
    BIA: "Biaka (Pygmy)", MBT: "Mbuti (Pygmy)", GWD: "Gambia", MSL: "Mende (Sierra Leone)",
    ESN: "Esan (Nigeria)", ASW: "African American (SW US)", ACB: "African Caribbean (Barbados)",
    BFA: "Burkina Faso (CP1 cohort)", CMR: "Cameroon (CP1 cohort)",
    GHA: "Ghana (CP1 cohort)", MWI: "Malawi (CP1 cohort)",
    MLI: "Mali (CP1 cohort)", TZA: "Tanzania (CP1 cohort)",
    BOT_GUI: "Botswana /Gui//Gana (cohort)",
    NAM_HER: "Namibia Herero (cohort)",
    NAM_JUA: "Namibia Ju/'hoansi (cohort)",
    NAM_NAM: "Namibia Nama (cohort)",
    ETH_PAG_AFAR: "Ethiopia Afar (Pagani 2012 cohort)",
    ETH_PAG_AMH: "Ethiopia Amhara (Pagani 2012 cohort)",
    ETH_PAG_ANU: "Ethiopia Anuak (Pagani 2012 cohort)",
    ETH_PAG_ARI: "Ethiopia Ari (Pagani 2012 cohort)",
    ETH_PAG_GUM: "Ethiopia Gumuz (Pagani 2012 cohort)",
    ETH_PAG_ORO: "Ethiopia Oromo (Pagani 2012 cohort)",
    ETH_PAG_TYG: "Ethiopia Tigray (Pagani 2012 cohort)",
    ETH_PAG_WOL: "Ethiopia Wolayta (Pagani 2012 cohort)",
    SOM_PAG_SOM: "Somalia Somali (Pagani 2012 cohort)",
    AGO_SCH_XUN: "Angola !Xun (Schlebusch 2012 cohort)",
    AGO_SCH_KHW: "Angola Khwe (Schlebusch 2012 cohort)",
    ZAF_SCH_KHO: "South Africa Khomani (Schlebusch 2012 cohort)",
    ZAF_SCH_KAR: "South Africa Karretjie (Schlebusch 2012 cohort)",
    ZAF_SCH_SEB: "South Africa Sebantu (Schlebusch 2012 cohort)",
    ZUL: "Zulu (AGVP LIT)", XHO: "Xhosa (SE Bantu LIT)", SAN: "San / KhoeSan (lit)",
    CEU: "Northern/Western Europe (Utah CEU)", TSI: "Tuscany (Italy)", FIN: "Finland", GBR: "Britain",
    FRA: "France (proxy)", IBS: "Iberia (Spain)", AJ: "Ashkenazi Jewish (LIT)", SEJ: "Sephardi / North African Jewish",
    MIZ: "Mizrahi Jewish", ITJ: "Italian / Romaniote Jewish", EE: "Eastern Europe generic (weak)",
    POL: "Poland (LIT)", UKR: "Ukraine (LIT)", BLR: "Belarus (LIT)", RUS: "Russia (LIT)",
    LTU: "Lithuania", LVA: "Latvia", EST: "Estonia", CZE: "Czechia (proxy)",
    ROU: "Romania", MDA: "Moldova", GRC: "Greece",
    IRN: "Iran (pooled)", IRN_PERSIAN: "Persians (Iran)", IRN_AZERI: "Azeris (Iran)", IRN_KURD: "Kurds (Iran)", IRN_BALOCH: "Baluchis (Iran)", IRN_LUR: "Lurs (Iran)", IRN_ARAB: "Arabs (Iran)", IRN_TURKMEN: "Turkmen (Iran)", IRN_GILAKI: "Gilaks (Iran)", IRN_MAZANI: "Mazanderanis / Mazanis (Iran)", IRN_SISTANI: "Sistanis (Iran)", IRN_PGI: "Persian Gulf Islanders (Iran)", IRN_ZAR: "Zoroastrians / Zartoshti (Iran)", LEV: "Levant (pooled)", PLA: "Palestinian", DRU: "Druze", LBN: "Lebanon",
    ISR: "Israel", JOR: "Jordan", PSE: "Palestine (PSE, country-level)", CYP: "Cyprus",
    SYR: "Syria", SAU: "Saudi (proxy)", EGY: "Egypt (proxy)", MAG: "Maghreb (proxy)",
    CAU: "Caucasus (proxy)", CHB: "Han Chinese (Beijing)", JPT: "Japanese (Tokyo)",
    CHS: "Southern Han", CDX: "Dai Chinese", KHV: "Kinh (Vietnam)",
    BEB: "Bengali", PJL: "Punjabi", GIH: "Gujarati", STU: "Sri Lankan Tamil", ITU: "Indian Telugu",
    MXL: "Mexican (LA)", PUR: "Puerto Rican", CLM: "Colombian", PEL: "Peruvian",
    MEL: "Melanesian (proxy)", POLN: "Polynesian (proxy)",
    SOT: "Sotho (weak proxy, hidden)", TSW: "Tswana (weak proxy, hidden)", TSO: "Tsonga (weak proxy, hidden)",
    VEN: "Venda (weak proxy, hidden)", SWZ: "Swazi (weak proxy, hidden)", NDE: "Ndebele (weak proxy, hidden)",
    HUN: "Hungary (proxy)", MAR: "Morocco (proxy)", DZA: "Algeria (proxy)", TUN: "Tunisia (proxy)",
    LBY: "Libya (proxy)", IRQ: "Iraq (proxy)", KAY: "Kayseri (weak proxy, hidden)",
    ASY: "Assyrian / Syriac (proxy)", CHL: "Chaldean (proxy)", IJW: "Iraqi Jewish (proxy)", IRJ: "Iranian Jewish (proxy)",
    YZD: "Yazidi (blend proxy)", MND: "Mandaean (blend proxy)", ITM: "Iraqi Turkmen (blend proxy)", MAD: "Marsh Arab / Ma'dan (blend proxy)",
    YMJ: "Yemenite Jewish (proxy)", GEJ: "Georgian Jewish (proxy)",
    MRJ: "Moroccan Jewish", LBJ: "Libyan Jewish", ETHJ: "Ethiopian Jewish / Beta Israel",
    BNJ: "Bene Israel", COJ: "Cochin Jewish", UZJ: "Bukharan / Uzbekistan Jewish",
    MTJ: "Mountain Jewish (Azerbaijan)", GRJ: "Greek / Romaniote Jewish", TRJ: "Turkish Jewish",
    SYJ: "Syrian Jewish", KUR: "Kurdish (proxy)",
    DEU: "Germany (proxy)", DNK: "Denmark (proxy)", SWE: "Sweden (proxy)", NOR: "Norway (proxy)",
    PRT: "Portugal (proxy)", ALT: "Altai / Siberia (proxy)", CAX: "Central Asia / Turkic (proxy)",
    MNG: "Mongolia (proxy)", TIB: "Tibet (proxy)", UYG: "Uyghur (proxy)", YAK: "Yakut (Siberia, proxy)",
    HAZ: "Hazara (Afghanistan, proxy)", PTH: "Pashtun (Afghanistan/Pakistan, proxy)",
    BLC: "Baloch (Pakistan/Afghanistan, proxy)", BAL: "Balochi (HGDP, Pakistan, proxy)",
    SND: "Sindhi (weak proxy, hidden)", KAL: "Kalash (Pakistan, proxy)", BUR: "Burusho (Pakistan, proxy)",
    MAK: "Makrani (Pakistan, proxy)", BRA: "Brahui (Pakistan, proxy)",
    KHM: "Khmer (Cambodia, proxy)", PAP: "Papuan (proxy)", FIJ: "Fijian (weak proxy, hidden)",
    PYN: "Polynesian (Samoa/Tonga)", ABR: "Australian Aboriginal (proxy)",
    TUR: "Turkey / Anatolia (REAL panel-covered)", QAT: "Qatar (dbSNP Qatari study, N=216)",
    DAG: "Dagestan / Caucasus (autozygosity study, N=1132)", SIB: "Siberia (dbSNP Siberian, N=14–42; small sample)",
    KOR: "Korea (KRGDB/KGP/Korea4K, N=1832–7234)", ADY: "Adyghe (Caucasus, HGDP real)",
    BAS: "Basque (HGDP real)", BED: "Bedouin (HGDP real; separate from MENA_REAL)",
    ITA: "Italy (HGDP real)", MZB: "Mozabite (Algeria, HGDP real)",
    ORC: "Orcadian (Orkney, Scotland, HGDP real)", PAL: "Palestinian (HGDP real; separate from Kidd Lab PLA)",
    SAR: "Sardinian (HGDP real)",
    // Explicit overrides for labels shown in Population Matching (later entries take precedence).
    AJ: "Ashkenazi Jews (REAL/gnomAD-ASJ)",
    CEU: "Northern/Western Europe (Utah CEU)",
    FIN: "Finland", GBR: "Britain", TSI: "Tuscany (Italy)",
    GRJ: "Greek / Romaniote Jews (REAL panel-covered)",
    TRJ: "Turkish Jews (REAL panel-covered)",
    SYJ: "Syrian Jews (REAL panel-covered)",
    UZJ: "Bukharan / Uzbekistani Jews (REAL panel-covered)",
    GEJ: "Georgian Jews (REAL panel-covered)",
    ORC: "Orcadians (Orkney, Scotland; HGDP real)",
    ADY: "Adyghe (Caucasus; HGDP real)",
    LVA: "Latvia (REAL panel-covered)"
  };

  function getLang() {
    try {
      var s = localStorage.getItem(LANG_KEY);
      if (s === "en" || s === "uk") return s;
    } catch (e) {}
    return "uk";
  }

  function setLang(lang) {
    if (lang !== "en" && lang !== "uk") lang = "uk";
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    document.documentElement.lang = lang;
    window.__helixLang = lang;
    applyStatic();
    document.querySelectorAll(".langBtn[data-lang]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-lang") === lang);
    });
    // Re-render live results if present
    try {
      if (typeof window.__helixRerenderI18n === "function") window.__helixRerenderI18n();
    } catch (e) {}
    try {
      if (typeof window.__helixFillRefPanel === "function") window.__helixFillRefPanel();
    } catch (e2) {}
    return lang;
  }

  function t(key, vars) {
    var lang = window.__helixLang || getLang();
    var pack = dict[lang] || dict.uk;
    var s = pack[key] != null ? pack[key] : (dict.uk[key] || key);
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replace(new RegExp("\\{" + k + "\\}", "g"), vars[k]);
      });
    }
    return s;
  }

  function applyStatic() {
    var lang = window.__helixLang || getLang();
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (!key) return;
      var val = t(key);
      if (el.children.length && el.tagName !== "BUTTON" && el.tagName !== "SPAN" && el.tagName !== "LABEL") {
        // keep structure for simple text nodes only
      }
      el.innerHTML = val;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      if (key) el.innerHTML = t(key);
    });
    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-title");
      if (key) el.setAttribute("title", t(key));
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria-label");
      if (key) el.setAttribute("aria-label", t(key));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
    });
    // Status only if still idle
    var st = document.getElementById("status");
    if (st && /Готовий|Ready for file|Ready to upload/i.test(st.textContent || "")) {
      st.textContent = t("statusReady");
    }
  }

  function contName(code) {
    var lang = window.__helixLang || getLang();
    if (lang === "en") return CONT_EN[code] || code;
    return CONT_UK[code] || code;
  }

  function regionName(code, fallback) {
    var lang = window.__helixLang || getLang();
    if (lang === "en" && REGION_EN[code]) return REGION_EN[code];
    if (lang === "en") {
      var extra = {WAFR:"West Africa",EAFR:"East Africa",CAFR:"Central Africa (HG)",SAFR:"Southern Africa",AAFR:"African-admixed Americas",NW_EUR:"Northern / Western Europe",S_EUR:"Southern Europe",E_EUR:"Eastern Europe / Baltics",SE_EUR:"Southeast Europe / Balkans",JEW:"Jewish diasporas",LEV:"Levant",CAU:"Caucasus",MAG:"Maghreb / North Africa",ANAT:"Anatolia / Turkey",IRAN:"Iran / Persia",EAS_CORE:"East Asia (core)",ALT:"Altai / Siberia / Central Asia",MEL:"Melanesia / Papua",POLN:"Polynesia",AUS:"Australia (Aboriginal)",SAS:"South Asia",AMR:"Americas (admixed)"};
      if (extra[code]) return extra[code];
    }
    return fallback || code;
  }

  function popName(code, fallback) {
    var lang = window.__helixLang || getLang();
    if (lang === "en" && POP_EN[code]) return POP_EN[code];
    return fallback || code;
  }

  window.HelixI18n = {
    t: t,
    setLang: setLang,
    getLang: getLang,
    contName: contName,
    regionName: regionName,
    popName: popName,
    popNameEN: function (code) { return POP_EN[code] || null; },
    applyStatic: applyStatic
  };
  window.__helixLang = getLang();

  function wire() {
    document.querySelectorAll(".langBtn[data-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setLang(btn.getAttribute("data-lang"));
      });
    });
    setLang(getLang());
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
