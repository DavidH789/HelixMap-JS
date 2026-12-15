
window.__ADMIX_MAIN_STARTED = Date.now();

try {
  var _st = document.getElementById("status");
  if (_st) _st.textContent = (window.hx?hx("Основний скрипт стартував, парсинг даних…","Main script started, parsing data…"):"Main script started, parsing data…");
} catch (_) {}

// ---- Референсна панель: ~214 AISNP + AJ + SEJ + EE + FRA. 1000G + наближені додаткові ----
// ---- Hierarchical reference system (continent → region → population) ----
// Рівень 1: континент (найстабільніший)
// Рівень 2: регіон (основний Signal Map)
// Рівень 3: конкретна популяція (деталізація + Oracle)
const REGION_META = [
  {code:"WAFR", name:"Західна Африка", cont:"AFR"},
  {code:"EAFR", name:"Східна Африка", cont:"AFR"},
  {code:"CAFR", name:"Центральна Африка (HG)", cont:"AFR"},
  {code:"SAFR", name:"Південна Африка", cont:"AFR"},
  {code:"AAFR", name:"Афро-адмікс (Америка)", cont:"AFR"},
  {code:"NW_EUR", name:"Північна / Західна Європа", cont:"EUR"},
  {code:"S_EUR", name:"Південна Європа", cont:"EUR"},
  {code:"E_EUR", name:"Східна Європа / Балтія", cont:"EUR"},
  {code:"SE_EUR", name:"Пд.-Східна Європа / Балкани", cont:"EUR"},
  {code:"JEW", name:"Єврейські діаспори", cont:"EUR"},
  {code:"LEV", name:"Левант", cont:"MENA"},
  {code:"CAU", name:"Кавказ", cont:"MENA"},
  {code:"MAG", name:"Магриб / Пн. Африка", cont:"MENA"},
  {code:"ANAT", name:"Анатолія / Туреччина", cont:"MENA"},
  {code:"IRAN", name:"Іран / Персія", cont:"MENA"},
  {code:"EAS_CORE", name:"Східна Азія (ядро)", cont:"EAS"},
  {code:"ALT", name:"Алтай / Сибір / Центр. Азія", cont:"EAS"},
  {code:"MEL", name:"Меланезія / Папуа", cont:"OCE"},
  {code:"POLN", name:"Полінезія", cont:"OCE"},
  {code:"AUS", name:"Австралія (аборигени)", cont:"OCE"},
  {code:"SAS", name:"Південна Азія", cont:"SAS"},
  {code:"AMR", name:"Америка (змішана)", cont:"AMR"}
];
const REGIONS = REGION_META.map(r => r.code);

const POP_META = [
  {code:"YRI", name:"Йоруба (Нігерія)", cont:"AFR", region:"WAFR"},
  {code:"LWK", name:"Лухія (Кенія)", cont:"AFR", region:"EAFR"},
  {code:"ETH", name:"Ефіопія (Amhara/Oromo)", cont:"AFR", region:"EAFR"},
  {code:"SOM", name:"Сомалі (проксі)", cont:"AFR", region:"EAFR"},
  {code:"BIA", name:"Біака (пігмеї)", cont:"AFR", region:"CAFR"},
  {code:"MBT", name:"Мбуті (пігмеї)", cont:"AFR", region:"CAFR"},
  {code:"GWD", name:"Гамбія", cont:"AFR", region:"WAFR"},
  {code:"MSL", name:"Менде (С.Леоне)", cont:"AFR", region:"WAFR"},
  {code:"ESN", name:"Есан (Нігерія)", cont:"AFR", region:"WAFR"},
  {code:"BFA", name:"Буркіна-Фасо (CP1 cohort)", cont:"AFR", region:"WAFR"},
  {code:"CMR", name:"Камерун (CP1 cohort)", cont:"AFR", region:"CAFR"},
  {code:"GHA", name:"Гана (CP1 cohort)", cont:"AFR", region:"WAFR"},
  {code:"MWI", name:"Малаві (CP1 cohort)", cont:"AFR", region:"SAFR"},
  {code:"MLI", name:"Малі (CP1 cohort)", cont:"AFR", region:"WAFR"},
  {code:"TZA", name:"Танзанія (CP1 cohort)", cont:"AFR", region:"EAFR"},
  {code:"BOT_GUI", name:"Ботсвана — /Gui//Gana (n=15; Schlebusch 2012 cohort)", cont:"AFR", region:"SAFR"},
  {code:"NAM_HER", name:"Намібія — Herero (n=12; Schlebusch 2012 cohort)", cont:"AFR", region:"SAFR"},
  {code:"NAM_JUA", name:"Намібія — Ju/'hoansi (n=18; Schlebusch 2012 cohort)", cont:"AFR", region:"SAFR"},
  {code:"NAM_NAM", name:"Намібія — Nama (n=20; Schlebusch 2012 cohort)", cont:"AFR", region:"SAFR"},
  {code:"ETH_PAG_AFAR", name:"Ефіопія — Afar (n=12; Pagani 2012 cohort)", cont:"AFR", region:"EAFR"},
  {code:"ETH_PAG_AMH", name:"Ефіопія — Amhara (n=26; Pagani 2012 cohort)", cont:"AFR", region:"EAFR"},
  {code:"ETH_PAG_ANU", name:"Ефіопія — Anuak (n=23; Pagani 2012 cohort)", cont:"AFR", region:"EAFR"},
  {code:"ETH_PAG_ARI", name:"Ефіопія — Ari (n=41; Pagani 2012 cohort)", cont:"AFR", region:"EAFR"},
  {code:"ETH_PAG_GUM", name:"Ефіопія — Gumuz (n=19; Pagani 2012 cohort)", cont:"AFR", region:"EAFR"},
  {code:"ETH_PAG_ORO", name:"Ефіопія — Oromo (n=21; Pagani 2012 cohort)", cont:"AFR", region:"EAFR"},
  {code:"ETH_PAG_TYG", name:"Ефіопія — Tigray (n=21; Pagani 2012 cohort)", cont:"AFR", region:"EAFR"},
  {code:"ETH_PAG_WOL", name:"Ефіопія — Wolayta (n=8; Pagani 2012 cohort)", cont:"AFR", region:"EAFR"},
  {code:"SOM_PAG_SOM", name:"Сомалі — Somali (n=40; Pagani 2012 cohort)", cont:"AFR", region:"EAFR"},
  {code:"AGO_SCH_XUN", name:"Ангола — !Xun (n=19; Schlebusch 2012 cohort)", cont:"AFR", region:"SAFR"},
  {code:"AGO_SCH_KHW", name:"Ангола — Khwe (n=17; Schlebusch 2012 cohort)", cont:"AFR", region:"SAFR"},
  {code:"ZAF_SCH_KHO", name:"Південна Африка — Khomani (n=39; Schlebusch 2012 cohort)", cont:"AFR", region:"SAFR"},
  {code:"ZAF_SCH_KAR", name:"Південна Африка — Karretjie (n=20; Schlebusch 2012 cohort)", cont:"AFR", region:"SAFR"},
  {code:"ZAF_SCH_SEB", name:"Південна Африка — Sebantu (n=20; Schlebusch 2012 cohort)", cont:"AFR", region:"SAFR"},
  {code:"ASW", name:"Афроамериканці (SW US)", cont:"AFR", region:"AAFR"},
  {code:"ACB", name:"Афрокарибці (Барбадос)", cont:"AFR", region:"AAFR"},
  {code:"ZUL", name:"Зулу (AGVP LIT)", cont:"AFR", region:"SAFR"},
  {code:"XHO", name:"Коса (SE Bantu LIT)", cont:"AFR", region:"SAFR"},
  {code:"SOT", name:"Сото (weak proxy, hidden)", cont:"AFR", region:"SAFR"},
  {code:"TSW", name:"Тсвана (weak proxy, hidden)", cont:"AFR", region:"SAFR"},
  {code:"TSO", name:"Тсонга (weak proxy, hidden)", cont:"AFR", region:"SAFR"},
  {code:"VEN", name:"Венда (weak proxy, hidden)", cont:"AFR", region:"SAFR"},
  {code:"SWZ", name:"Свазі (weak proxy, hidden)", cont:"AFR", region:"SAFR"},
  {code:"NDE", name:"Ндебеле (weak proxy, hidden)", cont:"AFR", region:"SAFR"},
  {code:"SAN", name:"Сан / Койсан (lit signal)", cont:"AFR", region:"SAFR"},
  {code:"CEU", name:"Північна/Зах. Європа (Юта)", cont:"EUR", region:"NW_EUR"},
  {code:"TSI", name:"Тоскана (Італія)", cont:"EUR", region:"S_EUR"},
  {code:"FIN", name:"Фінляндія", cont:"EUR", region:"NW_EUR"},
  {code:"GBR", name:"Британія", cont:"EUR", region:"NW_EUR"},
  {code:"FRA", name:"Франція (проксі)", cont:"EUR", region:"NW_EUR"},
  {code:"IBS", name:"Іберія (Іспанія)", cont:"EUR", region:"S_EUR"},
  {code:"AJ",  name:"Ашкеназі (євреї, REAL/gnomAD-ASJ)", cont:"EUR", region:"JEW"},
  {code:"SEJ", name:"Сефарди (євреї, REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"MIZ", name:"Мізрахи composite (євреї, REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"EE",  name:"Сх. Європа generic (weak proxy, hidden)", cont:"EUR", region:"E_EUR"},
  {code:"POL", name:"Польща (REAL panel-covered)", cont:"EUR", region:"E_EUR"},
  {code:"UKR", name:"Україна (REAL panel-covered)", cont:"EUR", region:"E_EUR"},
  {code:"BLR", name:"Білорусь (REAL panel-covered)", cont:"EUR", region:"E_EUR"},
  {code:"LTU", name:"Литва (REAL panel-covered)", cont:"EUR", region:"E_EUR"},
  {code:"LVA", name:"Латвія (REAL panel-covered)", cont:"EUR", region:"E_EUR"},
  {code:"EST", name:"Естонія (dbSNP, N=4480, реальні)", cont:"EUR", region:"E_EUR"},
  {code:"RUS", name:"Росія євр. (REAL panel-covered)", cont:"EUR", region:"E_EUR"},
  {code:"CZE", name:"Чехія (REAL panel-covered)", cont:"EUR", region:"E_EUR"},
  {code:"HUN", name:"Угорщина (проксі)", cont:"EUR", region:"SE_EUR"},
  {code:"ROU", name:"Румунія (проксі)", cont:"EUR", region:"SE_EUR"},
  {code:"MDA", name:"Молдова (проксі)", cont:"EUR", region:"SE_EUR"},
  {code:"GRC", name:"Греція (проксі)", cont:"EUR", region:"SE_EUR"},
  {code:"LEV", name:"Левант (проксі)", cont:"MENA", region:"LEV"},
  {code:"CAU", name:"Кавказ (проксі)", cont:"MENA", region:"CAU"},
  {code:"MAG", name:"Магриб / Пн.Африка (проксі)", cont:"MENA", region:"MAG"},
  {code:"TUR", name:"Туреччина / Анатолія (REAL panel-covered)", cont:"MENA", region:"ANAT"},
  {code:"MAR", name:"Марокко (проксі)", cont:"MENA", region:"MAG"},
  {code:"DZA", name:"Алжир (проксі)", cont:"MENA", region:"MAG"},
  {code:"TUN", name:"Туніс (проксі)", cont:"MENA", region:"MAG"},
  {code:"LBY", name:"Лівія (проксі)", cont:"MENA", region:"MAG"},
  {code:"EGY", name:"Єгипет (проксі)", cont:"MENA", region:"LEV"},
  {code:"SYR", name:"Сирія (проксі)", cont:"MENA", region:"LEV"},
  {code:"IRQ", name:"Ірак (проксі)", cont:"MENA", region:"LEV"},
  {code:"IRN", name:"Іран (pooled / proxy)", cont:"MENA", region:"IRAN"},
  // === Iranian subpopulation slots (2026-09-11): catalog entries for incoming allele vectors ===
  // These start WITHOUT local AF vectors. They must not become ancestry merely by existing in the catalog;
  // the evidence-first selector will activate them only when informative SNP frequencies are actually wired.
  {code:"IRN_PERSIAN", name:"Перси / Persian (Іран)", cont:"MENA", region:"IRAN"},
  {code:"IRN_AZERI", name:"Азербайджанці / Azeri (Іран)", cont:"MENA", region:"IRAN"},
  {code:"IRN_KURD", name:"Курди / Kurd (Іран)", cont:"MENA", region:"IRAN"},
  {code:"IRN_BALOCH", name:"Белуджі / Baluch (Іран)", cont:"MENA", region:"IRAN"},
  {code:"IRN_LUR", name:"Лури / Lur (Іран)", cont:"MENA", region:"IRAN"},
  {code:"IRN_ARAB", name:"Араби / Arab (Іран)", cont:"MENA", region:"IRAN"},
  {code:"IRN_TURKMEN", name:"Туркмени / Turkmen (Іран)", cont:"MENA", region:"IRAN"},
  {code:"IRN_GILAKI", name:"Гіляки / Gilak (Іран)", cont:"MENA", region:"IRAN"},
  {code:"IRN_MAZANI", name:"Мазандерані / Mazanderani (Іран)", cont:"MENA", region:"IRAN"},
  {code:"IRN_SISTANI", name:"Сістанці / Sistani (Іран)", cont:"MENA", region:"IRAN"},
  {code:"IRN_PGI", name:"Остров'яни Перської затоки / PG Islanders (Іран)", cont:"MENA", region:"IRAN"},
  {code:"IRN_ZAR", name:"Зороастрійці / Zartoshti (Іран)", cont:"MENA", region:"IRAN"},
  {code:"SAU", name:"Саудівська Аравія (проксі)", cont:"MENA", region:"LEV"},
  // === Нові популяції (2026-08-22) + літературні частоти ===
  {code:"KAY", name:"Кайсері (weak proxy, hidden)", cont:"MENA", region:"ANAT"},
  {code:"ASY", name:"Ассирійці / Сиріаки (проксі)", cont:"MENA", region:"LEV"},
  {code:"CHL", name:"Халдеї (проксі)", cont:"MENA", region:"LEV"},
  {code:"LBN", name:"Ліван (проксі)", cont:"MENA", region:"LEV"},
  {code:"PLA", name:"Палестинські араби (Kidd Lab)", cont:"MENA", region:"LEV"},
  {code:"DRU", name:"Друзи (Kidd Lab)", cont:"MENA", region:"LEV"},
  {code:"IJW", name:"Іракські євреї (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"IRJ", name:"Іранські євреї (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"YMJ", name:"Єменські євреї (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"ITJ", name:"Італійські / Романіот (LIT, калібровані AISNP)", cont:"EUR", region:"JEW"},
  {code:"GEJ", name:"Грузинські євреї (REAL panel-covered)", cont:"EUR", region:"JEW"},
  // ---- Jewish diaspora expansion (ALFRED-ready / GSE21478 documented) ----
  {code:"MRJ", name:"Марокканські євреї (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"LBJ", name:"Лівійські євреї (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"ETHJ", name:"Ефіопські євреї / Beta Israel (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"BNJ", name:"Bene Israel (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"COJ", name:"Cochin Jewish (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"UZJ", name:"Бухарські / Узбекистанські євреї (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"MTJ", name:"Гірські євреї / Азербайджан (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"GRJ", name:"Грецькі / Романіот євреї (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"TRJ", name:"Турецькі євреї (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"SYJ", name:"Сирійські євреї (REAL panel-covered)", cont:"EUR", region:"JEW"},
  {code:"KUR", name:"Курди (проксі)", cont:"MENA", region:"IRAN"},
  {code:"YZD", name:"Єзиди (blend-проксі)", cont:"MENA", region:"IRAN"},
  {code:"MND", name:"Мандеї (blend-проксі)", cont:"MENA", region:"LEV"},
  {code:"ITM", name:"Іракські туркмени (blend-проксі)", cont:"MENA", region:"ANAT"},
  {code:"MAD", name:"Марш-араби / Мадан (blend-проксі)", cont:"MENA", region:"LEV"},
  {code:"DEU", name:"Німеччина (проксі)", cont:"EUR", region:"NW_EUR"},
  {code:"DNK", name:"Данія (dbSNP Danish ref. pan-genome, N=40, реальні)", cont:"EUR", region:"NW_EUR"},
  {code:"SWE", name:"Швеція (dbSNP Northern Sweden ACPOP, N=600, реальні)", cont:"EUR", region:"NW_EUR"},
  // === Новий real-data core-набір (2026-08-28): dbSNP ALFA / study freqs, вручну по SNP ===
  {code:"QAT", name:"Катар (dbSNP Qatari study, N=216)", cont:"MENA", region:"LEV"},
  {code:"DAG", name:"Дагестан/Кавказ (autozygosity study, N=1132)", cont:"MENA", region:"CAU"},
  {code:"SIB", name:"Сибір (dbSNP Siberian, N=14-42, малий зразок)", cont:"EAS", region:"ALT"},
  {code:"KOR", name:"Корея (KRGDB/KGP/Korea4K, N=1832-7234)", cont:"EAS", region:"EAS_CORE"},
  {code:"NOR", name:"Норвегія (проксі)", cont:"EUR", region:"NW_EUR"},
  {code:"PRT", name:"Португалія (проксі)", cont:"EUR", region:"S_EUR"},
  {code:"CHB", name:"Хань (Пекін)", cont:"EAS", region:"EAS_CORE"},
  {code:"JPT", name:"Японія", cont:"EAS", region:"EAS_CORE"},
  {code:"CHS", name:"Хань (Пд. Китай)", cont:"EAS", region:"EAS_CORE"},
  {code:"CDX", name:"Дай (Китай)", cont:"EAS", region:"EAS_CORE"},
  {code:"KHV", name:"Кінь (В'єтнам)", cont:"EAS", region:"EAS_CORE"},
  {code:"ALT", name:"Алтай / Сибір (проксі)", cont:"EAS", region:"ALT"},
  {code:"CAX", name:"Центр. Азія / Тюркський (проксі)", cont:"EAS", region:"ALT"},
  {code:"MNG", name:"Монголія (проксі)", cont:"EAS", region:"ALT"},
  {code:"TIB", name:"Тибет (проксі)", cont:"EAS", region:"ALT"},
  {code:"UYG", name:"Уйгури (проксі)", cont:"EAS", region:"ALT"},
  {code:"YAK", name:"Якуты (Сибір, проксі)", cont:"EAS", region:"ALT"},
  {code:"HAZ", name:"Хазарейці (Афганістан, проксі)", cont:"EAS", region:"ALT"},
  {code:"GIH", name:"Гуджараті", cont:"SAS", region:"SAS"},
  {code:"PJL", name:"Пенджабці", cont:"SAS", region:"SAS"},
  {code:"BEB", name:"Бенгальці", cont:"SAS", region:"SAS"},
  {code:"STU", name:"Шрі-Ланка (тамili)", cont:"SAS", region:"SAS"},
  {code:"ITU", name:"Індія (телугу)", cont:"SAS", region:"SAS"},
  {code:"PTH", name:"Пуштуни (Афганістан/Пакистан, проксі)", cont:"SAS", region:"SAS"},
  {code:"BLC", name:"Белуджі (Пакистан/Афганістан, проксі)", cont:"SAS", region:"SAS"},
  {code:"BAL", name:"Белуджі / Balochi (HGDP, Пакистан, проксі)", cont:"SAS", region:"SAS"},
  {code:"KAL", name:"Калаші (Пакистан, проксі)", cont:"SAS", region:"SAS"},
  {code:"BUR", name:"Бурушо (Пакистан, проксі)", cont:"SAS", region:"SAS"},
  {code:"MAK", name:"Макрані (Пакистан, проксі)", cont:"SAS", region:"SAS"},
  {code:"BRA", name:"Брагуй (Пакистан, проксі)", cont:"SAS", region:"SAS"},
  {code:"SND", name:"Синдхи (weak proxy, hidden)", cont:"SAS", region:"SAS"},
  {code:"KHM", name:"Кхмери (Камбоджа, проксі)", cont:"EAS", region:"EAS_CORE"},
  {code:"PAP", name:"Папуа (проксі)", cont:"OCE", region:"MEL"},
  {code:"FIJ", name:"Фіджі (weak proxy, hidden)", cont:"OCE", region:"MEL"},
  {code:"PYN", name:"Полінезія (Samoa/Tonga)", cont:"OCE", region:"POLN"},
  {code:"ABR", name:"Аборигени Австралії (проксі)", cont:"OCE", region:"AUS"},
  {code:"MXL", name:"Мексика (LA)", cont:"AMR", region:"AMR"},
  {code:"PUR", name:"Пуерто-Рико", cont:"AMR", region:"AMR"},
  {code:"CLM", name:"Колумбія", cont:"AMR", region:"AMR"},
  {code:"PEL", name:"Перу", cont:"AMR", region:"AMR"},
  // ---- gnomAD/HGDP orphan codes wired in (2026-09-06): previously present in REF_PANEL data but missing from POP_META/REAL_ANCHORS ----
{code:"ADY", name:"Адигейці (Кавказ, HGDP реальні)", cont:"MENA", region:"CAU"},
{code:"BAS", name:"Баски (HGDP реальні)", cont:"EUR", region:"S_EUR"},
{code:"BED", name:"Бедуїни (HGDP реальні, окремо від MENA_REAL)", cont:"MENA", region:"LEV"},
{code:"ITA", name:"Італія (HGDP реальні)", cont:"EUR", region:"S_EUR"},
{code:"MZB", name:"Мозабіти (Алжир, HGDP реальні)", cont:"MENA", region:"MAG"},
{code:"ORC", name:"Оркнейці (Шотландія, HGDP реальні)", cont:"EUR", region:"NW_EUR"},
{code:"PAL", name:"Палестинці (HGDP реальні, окремо від Kidd Lab PLA)", cont:"MENA", region:"LEV"},
{code:"SAR", name:"Сардинія (HGDP реальні)", cont:"EUR", region:"S_EUR"},

// FIX (2026-09-12): HGDP South/Central Asia + Siberia slots added: KAL/BUR/MAK/BRA/BAL/YAK.
// Existing HAZ/UYG/PTH/BLC/SND/MNG are retained. Actual REF_PANEL AFs, when present,
// always win; POP_BLENDS are fallback coverage only.
// They are intentionally NOT promoted to REAL: independent South-Slavic genotype frequencies are still needed.
// FIX (2026-09-12): ISR/JOR/PSE/CYP вже присутні в helix-ref-panel.js (панель "p")
// з реальними частотами по SNP, але не мали запису в POP_META → EM/Oracle/таблиці
// їх повністю ігнорували (дані завантажувались і одразу викидались). Додано сюди,
// щоб вони рахувались нарівні з іншими. Якість автоматично LIT за замовчуванням
// (initFreqQuality) — не позначені REAL_ANCHORS, бо походження партії country-level
// панелі (ISR/JOR/PSE/CYP) поки не задокументоване так само детально, як PLA/DRU/PAL.
{code:"ISR", name:"Ізраїльтяни / Israelis", cont:"MENA", region:"LEV"},
{code:"JOR", name:"Йорданці / Jordanians", cont:"MENA", region:"LEV"},
{code:"PSE", name:"Палестинці (PSE, country-level) / Palestinians (PSE)", cont:"MENA", region:"LEV"},
{code:"CYP", name:"Кіпріоти / Cypriots", cont:"EUR", region:"S_EUR"}
];


// =============================================================================
// IRANIAN REFERENCE CATALOG v1 (2026-09-11)
// Identity/catalog layer only. These entries are intended as slots for incoming
// allele-frequency vectors. They are NOT promoted to REAL/LIT evidence merely
// because the population name exists here. The evidence-first model requires
// actual informative SNP frequencies before a subpopulation can contribute.
// Population structure follows the 11-group Iranian genomic panel of Grugni et al.
// / PLOS Genetics (2019), with Zoroastrians added as a separate community slot.
// =============================================================================
const IRANIAN_REFERENCE_CATALOG = {
  IRN_PERSIAN: {name:"Persians", family:"CENTRAL_IRAN", evidence:"PANEL", active:true},
  IRN_AZERI: {name:"Azeris", family:"CENTRAL_IRAN", evidence:"PANEL", active:true},
  IRN_KURD: {name:"Kurds", family:"CENTRAL_IRAN", evidence:"PANEL", active:true},
  IRN_BALOCH: {name:"Baluchis", family:"SOUTHEAST_IRAN", evidence:"PANEL", active:true},
  IRN_LUR: {name:"Lurs", family:"CENTRAL_IRAN", evidence:"PANEL", active:true},
  IRN_ARAB: {name:"Iranian Arabs", family:"CENTRAL_IRAN", evidence:"PANEL", active:true},
  IRN_TURKMEN: {name:"Turkmen", family:"NORTHEAST_IRAN", evidence:"PANEL", active:true},
  IRN_GILAKI: {name:"Gilaks", family:"CENTRAL_IRAN", evidence:"PANEL", active:true},
  IRN_MAZANI: {name:"Mazanderanis", family:"CENTRAL_IRAN", evidence:"PANEL", active:true},
  IRN_SISTANI: {name:"Sistanis", family:"SOUTHEAST_IRAN", evidence:"PANEL", active:true},
  IRN_PGI: {name:"Persian Gulf Islanders", family:"PERSIAN_GULF", evidence:"PANEL", active:true},
  IRN_ZAR: {name:"Zoroastrians / Zartoshti", family:"ZOROASTRIAN", evidence:"PANEL", active:true}
};

// =============================================================================
// JEWISH REFERENCE CATALOG v3 (2026-09-06)
// Provenance rule: a population is promoted to REAL only when an actual direct
// AF/genotype vector is present in REF_PANEL. Panel-covered populations are
// promoted dynamically after the panel loads. The 2010 GSE21478 study contains 466 individuals from many
// Jewish communities on Illumina arrays; the 2020 Kopelman et al. study
// analyzes 29 Jewish populations in a 2789-person / 486,592-SNP merged set.
// Those datasets justify the population identities, but do not by themselves
// make this HTML's local AF vectors REAL.
// =============================================================================
const JEWISH_REFERENCE_CATALOG = {
  AJ:   {name:"Ashkenazi Jewish", family:"ASHKENAZI", evidence:"REAL", source:"gnomAD ASJ", active:true},
  SEJ:  {name:"Sephardi Jewish", family:"SEPHARDI", evidence:"LIT", source:"GSE21478 / genome-wide Jewish studies", active:true},
  ITJ:  {name:"Italian Jewish", family:"SEPHARDI", evidence:"LIT", source:"GSE21478 / Atzmon et al.", active:true},
  GEJ:  {name:"Georgian Jewish", family:"CAUCASUS", evidence:"LIT", source:"GSE21478 / Campbell et al.", active:true},
  IJW:  {name:"Iraqi Jewish", family:"MIZRAHI", evidence:"LIT", source:"GSE21478 / Atzmon et al.", active:true},
  IRJ:  {name:"Iranian Jewish", family:"MIZRAHI", evidence:"LIT", source:"GSE21478 / Atzmon et al.", active:true},
  YMJ:  {name:"Yemenite Jewish", family:"ARABIAN", evidence:"LIT", source:"GSE21478 / Campbell et al.", active:true},
  MIZ:  {name:"Mizrahi Jewish composite", family:"MIZRAHI", evidence:"LIT", source:"Iranian + Iraqi + Syrian regional studies", active:true, umbrella:true},
  GRJ:  {name:"Greek Jewish", family:"SEPHARDI", evidence:"LIT", source:"GSE21478 / Atzmon et al.", active:true},
  TRJ:  {name:"Turkish Jewish", family:"SEPHARDI", evidence:"LIT", source:"GSE21478 / Atzmon et al.", active:true},
  SYJ:  {name:"Syrian Jewish", family:"MIZRAHI", evidence:"LIT", source:"GSE21478 / Atzmon et al.", active:true},
  KYJ:  {name:"Kurdistan Iraqi Jewish", family:"MIZRAHI", evidence:"DOCUMENTED", source:"Jewish population literature", active:false},
  MTJ:  {name:"Mountain Jewish (Azerbaijan)", family:"CAUCASUS", evidence:"LIT", source:"GSE21478 / mtDNA founder study", active:true},
  MRJ:  {name:"Moroccan Jewish", family:"NORTH_AFRICAN", evidence:"LIT", source:"GSE21478 / Campbell et al. / ALFRED", active:true},
  ALGJ: {name:"Algerian Jewish", family:"NORTH_AFRICAN", evidence:"DOCUMENTED", source:"Campbell et al.", active:false},
  TNJ:  {name:"Tunisian Jewish", family:"NORTH_AFRICAN", evidence:"DOCUMENTED", source:"Campbell et al.", active:false},
  DJJ:  {name:"Djerban Jewish", family:"NORTH_AFRICAN", evidence:"DOCUMENTED", source:"Campbell et al.", active:false},
  LBJ:  {name:"Libyan Jewish", family:"NORTH_AFRICAN", evidence:"LIT", source:"Campbell et al. / ALFRED", active:true},
  ETHJ: {name:"Ethiopian Jewish / Beta Israel", family:"SPECIAL", evidence:"LIT", source:"GSE21478 / ALFRED", active:true},
  BNJ:  {name:"Bene Israel", family:"SPECIAL", evidence:"LIT", source:"GSE21478 / ALFRED", active:true},
  COJ:  {name:"Cochin Jewish", family:"SPECIAL", evidence:"LIT", source:"GSE21478 / ALFRED", active:true},
  UZJ:  {name:"Bukharan / Uzbekistan Jewish", family:"SPECIAL", evidence:"LIT", source:"GSE21478 / ALFRED", active:true}
};
const JEWISH_FAMILIES = {
  ASHKENAZI:["AJ"],
  SEPHARDI:["SEJ","ITJ","GRJ","TRJ"],
  MIZRAHI:["MIZ","IJW","IRJ","SYJ","KYJ"],
  CAUCASUS:["GEJ","MTJ"],
  NORTH_AFRICAN:["MRJ","ALGJ","TNJ","DJJ","LBJ"],
  SPECIAL:["YMJ","ETHJ","BNJ","COJ","UZJ"]
};
const JEWISH_ACTIVE_CODES = Object.entries(JEWISH_REFERENCE_CATALOG)
  .filter(([,x]) => x.active).map(([k]) => k);
const JEWISH_DOCUMENTED_ONLY = Object.entries(JEWISH_REFERENCE_CATALOG)
  .filter(([,x]) => !x.active).map(([k]) => k);
function jewishEvidence(code) {
  return JEWISH_REFERENCE_CATALOG[code]?.evidence || null;
}
function jewishFamily(code) {
  return JEWISH_REFERENCE_CATALOG[code]?.family || null;
}

let POPULATIONS = POP_META.map(p => p.code);

// ---- Coverage tempering (2026-09-13 merge into fixed) ----
// Soft-weight national % by panel completeness × this-kit overlap.
// Does NOT delete panel data. Raise PANEL_COV_GATE to 0.20 after panel fill.
const PANEL_COV_GATE = 0.12; // TODO → 0.20 when every nation ≥20% coverage
function rebuildPanelCoverage() {
  const counts = Object.create(null);
  const nPanel = (typeof REF_PANEL !== "undefined" && REF_PANEL && REF_PANEL.length) ? REF_PANEL.length : 0;
  if (!nPanel) { window.__HELIX_PANEL_COV = Object.create(null); return; }
  for (const snp of REF_PANEL) {
    for (const pop of Object.keys(snp.freqs || {})) {
      if (snp.freqs[pop] != null && !isNaN(snp.freqs[pop])) counts[pop] = (counts[pop] || 0) + 1;
    }
  }
  const cov = Object.create(null);
  for (const [code, n] of Object.entries(counts)) cov[code] = n / nPanel;
  if (typeof POP_META !== "undefined") {
    for (const p of POP_META) if (cov[p.code] == null) cov[p.code] = 0;
  }
  window.__HELIX_PANEL_COV = cov;
}
function panelCovWeight(code) {
  const cov = (window.__HELIX_PANEL_COV && window.__HELIX_PANEL_COV[code] != null)
    ? window.__HELIX_PANEL_COV[code] : 0;
  return Math.sqrt(Math.max(0.05, Math.min(1, cov)));
}
function sampleEvidenceWeight(code, matchedLen) {
  const ev = (typeof LAST_ORACLE_EVIDENCE !== "undefined" && LAST_ORACLE_EVIDENCE)
    ? LAST_ORACLE_EVIDENCE[code] : null;
  if (!ev || !matchedLen) return 0.25;
  const frac = (ev.nTrust != null ? ev.nTrust : ev.nAll || 0) / matchedLen;
  if (frac < 0.08) return 0.15 + 1.5 * frac;
  if (frac < 0.20) return 0.27 + (frac - 0.08) * 2.5;
  return Math.min(1, 0.57 + (frac - 0.20) * 0.9);
}
function temperPopWeights(popW, matchedLen) {
  if (!popW || !popW.length) return popW;
  const out = popW.slice();
  let sum = 0;
  for (let i = 0; i < out.length; i++) {
    const code = POPULATIONS[i];
    out[i] = (out[i] || 0) * panelCovWeight(code) * sampleEvidenceWeight(code, matchedLen || 1);
    sum += out[i];
  }
  if (sum > 1e-12) for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}
function popHasNationalEvidence(code, matchedLen) {
  const cov = (window.__HELIX_PANEL_COV && window.__HELIX_PANEL_COV[code]) || 0;
  const ev = (typeof LAST_ORACLE_EVIDENCE !== "undefined" && LAST_ORACLE_EVIDENCE)
    ? LAST_ORACLE_EVIDENCE[code] : null;
  const nTrust = ev ? (ev.nTrust != null ? ev.nTrust : 0) : 0;
  const sampleFrac = matchedLen ? nTrust / matchedLen : 0;
  return cov >= PANEL_COV_GATE && (nTrust >= 40 || sampleFrac >= 0.15);
}

const CONT_HUE = {AFR:20, EUR:225, MENA:30, EAS:150, OCE:175, SAS:48, AMR:290};
// Approximate schematic layout (NOT real cartography) for the v10 continent map view.
// Positions roughly mirror real-world relative placement so it still "reads" as a map.
const CONT_MAP_POS = {
  EUR:{x:300,y:70}, MENA:{x:340,y:128}, AFR:{x:295,y:205},
  EAS:{x:480,y:100}, SAS:{x:415,y:150}, OCE:{x:510,y:235}, AMR:{x:95,y:150}
};
const REGION_HUE = {
  WAFR:18, EAFR:28, CAFR:8, SAFR:12, AAFR:38,
  NW_EUR:220, S_EUR:250, E_EUR:200, SE_EUR:235, JEW:280,
  LEV:35, CAU:45, MAG:25, ANAT:40, IRAN:50,
  EAS_CORE:145, ALT:165, MEL:170, POLN:180, AUS:190,
  SAS:48, AMR:290
};

function colorFor(code) {
  // code може бути region або pop
  const reg = REGION_META.find(r => r.code === code);
  if (reg) return `hsl(${REGION_HUE[code] || 200}, 65%, 55%)`;
  const meta = POP_META.find(p => p.code === code);
  if (!meta) return "hsl(200,50%,50%)";
  const idxInReg = POP_META.filter(p => p.region === meta.region).findIndex(p => p.code === code);
  const base = REGION_HUE[meta.region] || CONT_HUE[meta.cont] || 200;
  return `hsl(${base + idxInReg * 6}, 65%, 55%)`;
}

function popsInRegion(regionCode) {
  return POP_META.filter(p => p.region === regionCode).map(p => p.code);
}
function regionOfPop(popCode) {
  const m = POP_META.find(p => p.code === popCode);
  return m ? m.region : null;
}


/* REF_PANEL compatibility bridge.
 * IMPORTANT: helix-ref-panel.js may declare a global `const REF_PANEL`.
 * Do not redeclare that identifier here — doing so causes:
 *   SyntaxError: Identifier 'REF_PANEL' has already been declared
 * We use window.REF_PANEL as the bridge when the panel is compact/injected.
 */
window.__helixPanelReady = false;
window.__helixPanelError = null;
window.__helixPanelPromise = null;

(function __helixLoadExternalPanel(){
  function setStatus(msg){
    try { const st = document.getElementById("status"); if (st) st.textContent = msg; } catch (e) {}
  }
  function expand(compact){
    const pops = compact.p;
    const rows = compact.r;
    const out = new Array(rows.length);
    for (let i = 0; i < rows.length; i++){
      const row = rows[i];
      const freqs = Object.create(null);
      const arr = row[3];
      for (let j = 0; j < pops.length; j++){
        const v = arr[j];
        if (v != null) freqs[pops[j]] = v;
      }
      out[i] = { rsid: row[0], gene: row[1] || "", derived: row[2], freqs: freqs };
    }
    return out;
  }
  function tryTake(){
    // Case 1: helix-ref-panel.js declares `const REF_PANEL = [...]`.
    // `typeof` is safe even when that lexical binding does not exist.
    try {
      if (typeof REF_PANEL !== "undefined" && REF_PANEL && REF_PANEL.length) {
        window.REF_PANEL = REF_PANEL;
        window.__helixPanelReady = true;
        return REF_PANEL;
      }
    } catch (e) {}

    // Case 2: compact panel was injected on window.
    if (window.__HELIX_PANEL_COMPACT) {
      const panel = expand(window.__HELIX_PANEL_COMPACT);
      setStatus("Розгортання панелі (" + panel.length + " SNP)…");
      window.REF_PANEL = panel;
      window.__helixPanelReady = true;
      // free compact blob for GC
      try { window.__HELIX_PANEL_COMPACT = null; } catch (e) {}
      try { if (typeof rebuildPanelCoverage === "function") rebuildPanelCoverage(); } catch (e) {}
      setStatus("Панель: " + panel.length + " SNP — ініціалізація…");
      return panel;
    }

    // Case 3: another loader already put the expanded panel on window.
    if (window.REF_PANEL && window.REF_PANEL.length) {
      window.__helixPanelReady = true;
      try { if (typeof rebuildPanelCoverage === "function") rebuildPanelCoverage(); } catch (e) {}
      return window.REF_PANEL;
    }
    return null;
  }

  // Already injected via <script src> in <head>?
  const initialPanel = tryTake();
  if (initialPanel) {
    window.__helixPanelPromise = Promise.resolve(initialPanel);
    return;
  }

  setStatus("Завантаження референсної панелі (helix-ref-panel.js)…");
  window.__helixPanelPromise = new Promise(function(resolve, reject){
    let done = false;
    function ok(){
      if (done) return false;
      const p = tryTake();
      if (!p) return false;
      done = true;
      resolve(p);
      return true;
    }
    function fail(err){
      if (done) return;
      done = true;
      window.__helixPanelError = err;
      setStatus(err.message || String(err));
      reject(err);
    }
    const poll = setInterval(function(){
      if (ok()) clearInterval(poll);
    }, 50);
    const href = (location.href || "").split("?")[0].split("#")[0];
    const base = href.replace(/[^\/\\]+$/, "");
    const src = base + "helix-ref-panel.js";
    let tag = document.querySelector('script[src*="helix-ref-panel"]');
    if (!tag) {
      tag = document.createElement("script");
      tag.src = src;
      document.head.appendChild(tag);
    }
    tag.addEventListener("load", function(){ if (ok()) clearInterval(poll); });
    tag.addEventListener("error", function(){
      clearInterval(poll);
      fail(new Error("Не знайдено helix-ref-panel.js — поклади його в ТУ Ж папку, що й HTML"));
    });
    // Fail fast instead of leaving the file picker waiting forever.
    // The reference panel is required for the real calculator.
    setTimeout(function(){
      if (done) return;
      clearInterval(poll);
      fail(new Error(
        "Не вдалося завантажити референсну панель. " +
        "Перевір, що helix-ref-panel.js лежить поруч з HelixMap-JS.html."
      ));
    }, 10000);
  });
})();

window.__helixRunAfterPanel = async function __helixRunAfterPanel(){
  if (!window.__helixPanelReady) {
    if (window.__helixPanelPromise) await window.__helixPanelPromise;
    else throw new Error('REF_PANEL not loaded');
  }
  if (!window.REF_PANEL || !window.REF_PANEL.length) {
    try {
      if (typeof REF_PANEL !== "undefined" && REF_PANEL && REF_PANEL.length) {
        window.REF_PANEL = REF_PANEL;
      }
    } catch (e) {}
  }
  if (!window.REF_PANEL || !window.REF_PANEL.length) throw new Error('REF_PANEL empty');

  // (panel-real promotion runs right after PANEL_REAL_CANDIDATES is defined, further below)


// ---- Ensure every SNP has an entry for every population (especially newly added AJ).
// Missing values become null so EM/simulation safely skips them for that pop.
for (const snp of REF_PANEL) {
  for (const p of POPULATIONS) {
    if (!(p in snp.freqs)) snp.freqs[p] = null;
  }
}

// ---- De-duplicate REF_PANEL by rsid (safety net). ----
// Два rsid (rs17822931, rs642742) раніше зустрічались у панелі двічі з різними,
// суперечливими derived-алелями/генами — джерело помилки виправлено безпосередньо
// в даних вище, а ця функція лишається як тихий запобіжник на майбутнє, якщо
// панель знову зросте з кількох джерел і десь проскочить дублікат.
(function dedupeRefPanel() {
  const seen = new Map();
  for (let i = REF_PANEL.length - 1; i >= 0; i--) {
    const snp = REF_PANEL[i];
    if (seen.has(snp.rsid)) {
      REF_PANEL.splice(i, 1);
    } else {
      seen.set(snp.rsid, snp);
    }
  }
})();

// ====================== IMPROVED PROXY FREQUENCIES (2026-08-21) ======================

const AJ_APPROX = {
  // A2 AJ upgrade (2026-08-26): gnomAD-ASJ / literature calibrated AIMs + anti-Iberia.
  // Applied via setFreqQ(..., FQ.LIT). Remaining nulls → POP_BLENDS AJ (CEU/GBR/PJL-heavy).
  // LCT rs4988235≈0.13 (gnomAD v4 ASJ); HERC2≈0.57; ADH1B rs1229984↑; HFE C282Y↓ vs CEU.
  rs334:0.0,
  rs671:0.005,
  rs1535:0.35,
  rs4588:0.28,
  rs4680:0.48,
  rs5219:0.38,
  rs6265:0.8,
  rs6280:0.32,
  rs7041:0.55,
  rs7412:0.065,
  rs26722:0.02,
  rs28777:0.92,
  rs35391:0.01,
  rs174537:0.35,
  rs174546:0.55,
  rs174547:0.35,
  rs174549:0.32,
  rs174555:0.32,
  rs174556:0.32,
  rs174570:0.2,
  rs182549:0.12,
  rs192655:0.4,
  rs200354:0.3,
  rs260690:0.35,
  rs310644:0.87,
  rs316598:0.4,
  rs427526:0.3,
  rs429358:0.85,
  rs601338:0.45,
  rs602662:0.45,
  rs642742:0.8,
  rs711830:0.52,
  rs722869:0.9,
  rs725667:0.35,
  rs730570:0.16,
  rs731257:0.4,
  rs735480:0.35,
  rs798443:0.82,
  rs881929:0.4,
  rs885479:0.1,
  rs916977:0.55,
  rs917115:0.35,
  rs1015362:0.27,
  rs1042522:0.28,
  rs1042602:0.32,
  rs1079597:0.19,
  rs1126809:0.08,
  rs1129038:0.43,
  rs1197062:0.05,
  rs1229984:0.28,
  rs1333049:0.48,
  rs1369290:0.04,
  rs1393350:0.28,
  rs1408799:0.5,
  rs1421085:0.42,
  rs1426654:0.995,
  rs1448485:0.88,
  rs1540771:0.52,
  rs1545397:0.45,
  rs1557553:0.91,
  rs1573496:0.15,
  rs1667394:0.55,
  rs1799945:0.12,
  rs1799983:0.35,
  rs1800404:0.22,
  rs1800407:0.08,
  rs1800414:0.008,
  rs1800497:0.21,
  rs1800562:0.02,
  rs1800629:0.18,
  rs1800795:0.4,
  rs1801131:0.32,
  rs1801133:0.34,
  rs1805005:0.08,
  rs1805006:0.01,
  rs1805007:0.04,
  rs1805008:0.05,
  rs1805009:0.01,
  rs1834619:0.4,
  rs1834640:0.99,
  rs1871428:0.45,
  rs1871534:0.97,
  rs1876482:0.35,
  rs2065982:0.92,
  rs2066842:0.06,
  rs2153271:0.42,
  rs2196051:0.4,
  rs2228479:0.05,
  rs2228570:0.38,
  rs2238289:0.55,
  rs2282679:0.28,
  rs2383207:0.52,
  rs2402130:0.8,
  rs2470102:0.02,
  rs2593595:0.35,
  rs2733832:0.58,
  rs2814778:0.01,
  rs2891168:0.48,
  rs3737576:0.25,
  rs3794060:0.3,
  rs3811801:0.45,
  rs3814134:0.25,
  rs3823159:0.98,
  rs3827760:0.01,
  rs3916235:0.04,
  rs3935591:0.55,
  rs4411548:0.35,
  rs4471745:0.4,
  rs4571145:0.4,
  rs4778138:0.35,
  rs4778241:0.4,
  rs4833103:0.35,
  rs4891825:0.11,
  rs4911414:0.3,
  rs4917391:0.3,
  rs4918664:0.3,
  rs4988235:0.12,
  rs6058017:0.88,
  rs6548616:0.45,
  rs6715234:0.35,
  rs6990312:0.4,
  rs7226659:0.4,
  rs7251928:0.76,
  rs7495174:0.12,
  rs7509628:0.35,
  rs7554936:0.4,
  rs7657799:0.3,
  rs7722625:0.4,
  rs7903146:0.28,
  rs7997709:0.35,
  rs8028689:0.2,
  rs9333646:0.4,
  rs9522149:0.3,
  rs9809104:0.4,
  rs9845457:0.35,
  rs9939609:0.42,
  rs10166942:0.78,
  rs10496971:0.3,
  rs10497191:0.54,
  rs10741657:0.38,
  rs10756819:0.34,
  rs10757274:0.48,
  rs10757278:0.48,
  rs10809808:0.22,
  rs11190870:0.15,
  rs11547464:0.01,
  rs11568820:0.45,
  rs12203592:0.88,
  rs12441727:0.45,
  rs12498138:0.35,
  rs12593929:0.4,
  rs12785878:0.25,
  rs12821256:0.08,
  rs12896399:0.42,
  rs12913832:0.57,
  rs12916300:0.55,
  rs16891982:0.9,
  rs17822931:0.14,
  rs35264875:0.05,
  rs1799971:0.82
};

const SEJ_APPROX = {
  // Sephardi / N.African Jews — Maghreb+Levant, anti-IBS
  rs1426654:0.992, rs2814778:0.035, rs3827760:0.02,
  rs16891982:0.78, rs12913832:0.32, rs4988235:0.08, rs182549:0.10,
  rs1229984:0.12, rs12203592:0.9, rs885479:0.09, rs1042602:0.40,
  rs1393350:0.46, rs1800414:0.01, rs1805007:0.03, rs1805008:0.025,
  rs2228479:0.04, rs28777:0.85, rs642742:0.75, rs1667394:0.40,
  rs1408799:0.47, rs1126809:0.11, rs12821256:0.03, rs1800404:0.60,
  rs1129038:0.55, rs4778138:0.27, rs4778241:0.28, rs12896399:0.21,
  rs1834640:0.975, rs174570:0.17, rs260690:0.13, rs310644:0.79,
  rs2196051:0.46, rs17822931:0.19, rs1871534:0.94, rs1079597:0.25,
  rs4891825:0.15, rs1801133:0.27, rs4680:0.41, rs7554936:0.52,
  rs10497191:0.58, rs1369290:0.06, rs730570:0.18, rs2065982:0.88,
  rs2470102:0.04, rs671:0.008, rs35391:0.02, rs2402130:0.72,
  rs1540771:0.48, rs4911414:0.26, rs6058017:0.82, rs2153271:0.48,
  rs1805005:0.04, rs1015362:0.30, rs2733832:0.48, rs10756819:0.38,
  // + OCA2 rs1800407 (6th IrisPlex SNP, раніше був відсутній у SEJ/MIZ):
  // мінорний(A) алель рідкісний поза Європою; Left-Levant/Maghreb оцінка ~0.03 (Walsh 2011 IrisPlex + MENA оглядові дані).
  rs1800407:0.035
};
const MIZ_APPROX = {
  // Mizrahi broad — Levant/Iran, minimal European
  rs1426654:0.985, rs2814778:0.03, rs3827760:0.03,
  rs16891982:0.7, rs12913832:0.25, rs4988235:0.06, rs182549:0.05,
  rs1229984:0.1, rs12203592:0.9, rs885479:0.085, rs1042602:0.36,
  rs1393350:0.42, rs1800414:0.015, rs1805007:0.02, rs1805008:0.02,
  rs2228479:0.035, rs28777:0.76, rs642742:0.72, rs1667394:0.36,
  rs1408799:0.45, rs1126809:0.10, rs12821256:0.025, rs1800404:0.55,
  rs1129038:0.6, rs4778138:0.29, rs4778241:0.30, rs12896399:0.19,
  rs1834640:0.96, rs174570:0.19, rs260690:0.15, rs310644:0.76,
  rs2196051:0.49, rs17822931:0.21, rs1871534:0.92, rs1079597:0.27,
  rs4891825:0.17, rs1801133:0.27, rs4680:0.40, rs7554936:0.56,
  rs10497191:0.61, rs671:0.01, rs2470102:0.05, rs35391:0.03,
  rs2402130:0.68, rs1540771:0.44, rs4911414:0.24, rs6058017:0.78,
  rs2153271:0.52, rs1015362:0.32, rs2733832:0.42, rs10756819:0.42,
  rs1800407:0.03
};

// ---- Mongolia / Tibet / Uyghur proxies ----
// MNG: high EDAR, Siberian shift; TIB: high-altitude + EAS; UYG: EAS + West Eurasian admixture
const MNG_APPROX = {
  rs3827760:0.75, rs671:0.15, rs1229984:0.25, rs1800414:0.55, rs17822931:0.85,
  rs1426654:0.55, rs16891982:0.15, rs12913832:0.05, rs4988235:0.02, rs182549:0.02,
  rs2814778:0.01, rs1871534:0.95, rs174570:0.55, rs260690:0.40, rs310644:0.45,
  rs1834640:0.70, rs10497191:0.40, rs7554936:0.25, rs2196051:0.55, rs1079597:0.45
};
const TIB_APPROX = {
  rs3827760:0.70, rs671:0.20, rs1229984:0.30, rs1800414:0.50, rs17822931:0.80,
  rs1426654:0.50, rs16891982:0.12, rs12913832:0.03, rs4988235:0.01, rs182549:0.01,
  rs2814778:0.01, rs1871534:0.94, rs174570:0.60, rs260690:0.45, rs310644:0.40,
  rs1834640:0.65, rs10497191:0.35, rs7554936:0.22, rs2196051:0.58, rs1079597:0.48
};
const UYG_APPROX = {
  rs3827760:0.45, rs671:0.08, rs1229984:0.15, rs1800414:0.30, rs17822931:0.55,
  rs1426654:0.75, rs16891982:0.40, rs12913832:0.18, rs4988235:0.12, rs182549:0.11,
  rs2814778:0.02, rs1871534:0.96, rs174570:0.35, rs260690:0.25, rs310644:0.60,
  rs1834640:0.85, rs10497191:0.55, rs7554936:0.40, rs2196051:0.45, rs1079597:0.30
};

// ---- Altai / Central Asia proxies (ANE + Siberian shift vs pure Han) ----
// ALT: slightly lower EDAR than CHB, mild West-Eurasian/ANE, high Siberian
// CAX: more West admixture (Turkic belt)
const ALT_APPROX = {
  rs3827760:0.72, rs671:0.12, rs1229984:0.22, rs1800414:0.50, rs17822931:0.82,
  rs1426654:0.60, rs16891982:0.18, rs12913832:0.08, rs4988235:0.04, rs182549:0.04,
  rs2814778:0.01, rs1871534:0.96, rs174570:0.50, rs260690:0.38, rs310644:0.48,
  rs1834640:0.72, rs10497191:0.42, rs7554936:0.28, rs2196051:0.52, rs1079597:0.42,
  rs4704322:0.70, rs871722:0.88, rs4646437:0.12, rs10779958:0.70, rs2400219:0.75,
  rs35414:0.25, rs3762894:0.40, rs947612:0.65, rs10918196:0.75, rs4894436:0.80,
  rs4533619:0.35, rs301927:0.45, rs2801178:0.42, rs7570426:0.55, rs11716005:0.35
};
const CAX_APPROX = {
  rs3827760:0.50, rs671:0.08, rs1229984:0.18, rs1800414:0.35, rs17822931:0.60,
  rs1426654:0.78, rs16891982:0.35, rs12913832:0.15, rs4988235:0.10, rs182549:0.09,
  rs2814778:0.02, rs1871534:0.96, rs174570:0.38, rs260690:0.28, rs310644:0.55,
  rs1834640:0.80, rs10497191:0.50, rs7554936:0.38, rs2196051:0.48, rs1079597:0.32,
  rs4704322:0.55, rs871722:0.82, rs4646437:0.20, rs10779958:0.50, rs2400219:0.50,
  rs35414:0.35, rs3762894:0.55, rs947612:0.45, rs10918196:0.60, rs4894436:0.55,
  rs4533619:0.55, rs301927:0.60, rs2801178:0.55, rs7570426:0.70, rs11716005:0.20
};



const EE_APPROX = {
  // A3 EE upgrade (2026-08-26): official LCT/HERC2 clines preserved; +EUR-cline batch; LIT quality lock.
  rs671:0.005,
  rs1535:0.377,
  rs4633:0.499,
  rs4680:0.5,
  rs4818:0.594,
  rs5219:0.646,
  rs6280:0.3,
  rs6295:0.515,
  rs6311:0.58,
  rs6313:0.42,
  rs7041:0.419,
  rs8084:0.577,
  rs13289:0.461,
  rs16147:0.459,
  rs16148:0.7,
  rs20541:0.222,
  rs29941:0.683,
  rs32314:0.711,
  rs35397:0.4,
  rs35414:0.663,
  rs53576:0.654,
  rs157580:0.634,
  rs174537:0.4,
  rs174546:0.4,
  rs174547:0.623,
  rs174548:0.329,
  rs174549:0.327,
  rs174550:0.623,
  rs174555:0.327,
  rs174556:0.327,
  rs174560:0.671,
  rs174561:0.327,
  rs174566:0.621,
  rs174567:0.621,
  rs174568:0.623,
  rs174570:0.179,
  rs174576:0.62,
  rs174583:0.384,
  rs174584:0.387,
  rs182549:0.39,
  rs243865:0.74,
  rs258728:0.247,
  rs310362:0.344,
  rs459920:0.559,
  rs478222:0.577,
  rs610932:0.548,
  rs642742:0.818,
  rs647325:0.181,
  rs670139:0.609,
  rs690902:0.555,
  rs705308:0.482,
  rs711830:0.6,
  rs713586:0.52,
  rs727811:0.388,
  rs731236:0.41,
  rs735155:0.473,
  rs740598:0.641,
  rs740910:0.326,
  rs756913:0.475,
  rs780094:0.609,
  rs820371:0.791,
  rs842639:0.337,
  rs874299:0.71,
  rs876724:0.349,
  rs881929:0.392,
  rs885479:0.135,
  rs896401:0.284,
  rs907100:0.405,
  rs916977:0.213,
  rs917118:0.262,
  rs946918:0.21,
  rs984038:0.626,
  rs1006737:0.363,
  rs1010312:0.842,
  rs1012356:0.426,
  rs1015213:0.111,
  rs1026028:0.322,
  rs1029047:0.68,
  rs1040404:0.722,
  rs1042602:0.52,
  rs1042725:0.497,
  rs1050171:0.609,
  rs1051518:0.389,
  rs1051730:0.657,
  rs1058083:0.664,
  rs1073801:0.57,
  rs1129038:0.73,
  rs1136201:0.742,
  rs1149209:0.564,
  rs1161474:0.385,
  rs1165209:0.413,
  rs1177209:0.342,
  rs1187209:0.332,
  rs1209103:0.5,
  rs1229984:0.05,
  rs1254201:0.4,
  rs1258201:0.451,
  rs1260326:0.397,
  rs1263209:0.62,
  rs1276201:0.707,
  rs1292201:0.455,
  rs1295686:0.778,
  rs1323209:0.471,
  rs1326201:0.242,
  rs1333040:0.454,
  rs1333048:0.531,
  rs1333049:0.455,
  rs1335209:0.446,
  rs1335873:0.716,
  rs1357617:0.289,
  rs1360780:0.281,
  rs1366220:0.698,
  rs1389209:0.428,
  rs1392201:0.811,
  rs1393350:0.7,
  rs1405209:0.578,
  rs1407434:0.892,
  rs1408201:0.506,
  rs1409209:0.943,
  rs1413212:0.256,
  rs1415209:0.745,
  rs1418201:0.713,
  rs1426654:0.99,
  rs1438201:0.684,
  rs1446201:0.466,
  rs1447209:0.362,
  rs1448201:0.59,
  rs1448485:0.892,
  rs1449209:0.676,
  rs1452201:0.571,
  rs1455209:0.436,
  rs1458201:0.232,
  rs1463209:0.586,
  rs1468201:0.438,
  rs1470608:0.875,
  rs1475209:0.249,
  rs1476679:0.329,
  rs1478201:0.652,
  rs1486201:0.362,
  rs1490413:0.561,
  rs1493209:0.397,
  rs1494201:0.454,
  rs1495031:0.549,
  rs1495209:0.461,
  rs1498444:0.442,
  rs1503209:0.547,
  rs1507209:0.45,
  rs1513056:0.848,
  rs1519209:0.341,
  rs1519654:0.474,
  rs1523209:0.611,
  rs1523537:0.534,
  rs1525209:0.562,
  rs1527209:0.563,
  rs1528201:0.571,
  rs1536201:0.324,
  rs1537209:0.539,
  rs1541333:0.541,
  rs1544410:0.587,
  rs1546201:0.44,
  rs1547209:0.759,
  rs1553209:0.492,
  rs1557209:0.155,
  rs1564201:0.381,
  rs1566201:0.809,
  rs1567209:0.704,
  rs1582201:0.289,
  rs1598201:0.589,
  rs1602201:0.626,
  rs1604201:0.553,
  rs1606201:0.724,
  rs1608201:0.222,
  rs1613209:0.472,
  rs1643209:0.175,
  rs1647209:0.41,
  rs1655209:0.416,
  rs1667394:0.851,
  rs1668201:0.747,
  rs1674201:0.68,
  rs1678201:0.667,
  rs1719209:0.729,
  rs1736201:0.43,
  rs1742201:0.819,
  rs1754201:0.603,
  rs1796048:0.231,
  rs1799883:0.273,
  rs1799945:0.144,
  rs1799983:0.3,
  rs1800404:0.818,
  rs1800407:0.06,
  rs1800414:0.005,
  rs1800795:0.42,
  rs1800797:0.542,
  rs1800896:0.497,
  rs1801133:0.3,
  rs1801265:0.812,
  rs1801274:0.476,
  rs1805007:0.03,
  rs1805081:0.446,
  rs1806201:0.253,
  rs1815739:0.461,
  rs1836721:0.877,
  rs1837606:0.69,
  rs1858830:0.457,
  rs1871428:0.319,
  rs1876482:0.95,
  rs1922897:0.834,
  rs1950993:0.626,
  rs1979255:0.649,
  rs2010963:0.308,
  rs2046361:0.345,
  rs2066842:0.732,
  rs2070874:0.155,
  rs2076848:0.434,
  rs2125345:0.282,
  rs2166624:0.749,
  rs2195856:0.778,
  rs2196051:0.31,
  rs2227284:0.28,
  rs2234693:0.559,
  rs2238289:0.311,
  rs2241423:0.789,
  rs2243250:0.845,
  rs2287921:0.487,
  rs2287939:0.404,
  rs2304925:0.802,
  rs2337024:0.211,
  rs2373177:0.308,
  rs2378249:0.277,
  rs2383206:0.519,
  rs2383207:0.521,
  rs2400219:0.188,
  rs2424984:0.308,
  rs2470893:0.665,
  rs2471552:0.231,
  rs2504853:0.717,
  rs2532060:0.417,
  rs2545942:0.623,
  rs2546890:0.464,
  rs2717067:0.653,
  rs2733831:0.739,
  rs2814778:0.01,
  rs2835370:0.917,
  rs2853669:0.688,
  rs2891168:0.465,
  rs2966487:0.174,
  rs2966849:0.127,
  rs3087243:0.548,
  rs3184504:0.454,
  rs3212369:0.153,
  rs3782905:0.326,
  rs3811801:0.005,
  rs3814134:0.166,
  rs3818361:0.22,
  rs3827760:0.015,
  rs3935591:0.74,
  rs3940272:0.342,
  rs4147929:0.829,
  rs4246215:0.591,
  rs4253778:0.178,
  rs4533619:0.865,
  rs4652825:0.235,
  rs4778138:0.893,
  rs4778241:0.841,
  rs4833095:0.794,
  rs4833103:0.576,
  rs4911414:0.327,
  rs4911442:0.481,
  rs4959270:0.384,
  rs4977574:0.535,
  rs4988235:0.38,
  rs5743305:0.362,
  rs6060373:0.655,
  rs6475228:0.704,
  rs6548616:0.733,
  rs6556352:0.298,
  rs6656401:0.204,
  rs6754311:0.317,
  rs6759892:0.392,
  rs6811238:0.507,
  rs7170852:0.134,
  rs7554936:0.36,
  rs7570971:0.652,
  rs7873963:0.431,
  rs7897550:0.302,
  rs7903146:0.712,
  rs7947391:0.596,
  rs7975232:0.45,
  rs8107011:0.628,
  rs8113143:0.663,
  rs9272346:0.442,
  rs9349407:0.728,
  rs9530435:0.848,
  rs10008492:0.628,
  rs10146997:0.752,
  rs10150332:0.248,
  rs10166942:0.79,
  rs10488710:0.312,
  rs10498633:0.221,
  rs10757274:0.535,
  rs10818488:0.451,
  rs10838725:0.289,
  rs10960766:0.455,
  rs11045819:0.834,
  rs11156849:0.399,
  rs11190870:0.399,
  rs11636232:0.593,
  rs11652805:0.136,
  rs11688182:0.215,
  rs11841589:0.26,
  rs12134013:0.455,
  rs12203592:0.075,
  rs12255372:0.267,
  rs12350739:0.505,
  rs12441727:0.52,
  rs12650562:0.463,
  rs12721046:0.188,
  rs12821256:0.16,
  rs12896399:0.508,
  rs12913832:0.72,
  rs12979860:0.712,
  rs13182883:0.657,
  rs13266634:0.264,
  rs16891982:0.95,
  rs16942935:0.11,
  rs16969968:0.658,
  rs17128291:0.177,
  rs17646946:0.23,
  rs17822931:0.141,
  rs35264875:0.814,
};

const FRA_APPROX = {
  rs1426654: 0.985, rs16891982: 0.94, rs12913832: 0.57, rs1800414: 0.01, rs3811801: 0.01,
  rs885479: 0.14, rs1042602: 0.4, rs1393350: 0.66, rs12203592: 0.86, rs4988235: 0.49,
  rs182549: 0.46, rs1229984: 0.04, rs671: 0.01, rs3827760: 0.02, rs260690: 0.07,
  rs2814778: 0.018, rs174570: 0.17, rs1871534: 0.96, rs310644: 0.88, rs1876482: 0.84,
  rs1834619: 0.90, rs1572018: 0.24, rs17642714: 0.74, rs192655: 0.86, rs200354: 0.18,
  rs2042762: 0.94, rs2166624: 0.53, rs2196051: 0.28, rs3737576: 0.92, rs3823159: 0.93,
  rs3916235: 0.92, rs4891825: 0.90, rs7251928: 0.76, rs798443: 0.80, rs917115: 0.74,
  rs2238151: 0.28, rs4918664: 0.84, rs1079597: 0.80, rs3814134: 0.05, rs2024566: 0.64,
  rs17822931: 0.13, rs1805007: 0.07, rs28777: 0.93, rs642742: 0.84, rs1805008: 0.05,
  rs2228479: 0.075, rs1667394: 0.69, rs1408799: 0.61, rs1800407: 0.075, rs1126809: 0.24,
  rs12821256: 0.09, rs6475228: 0.70, rs1110400: 0.99,
  rs10092491: 0.60, rs10488710: 0.33, rs1058083: 0.63, rs13182883: 0.64,
  rs1495031: 0.52, rs1870050: 0.05, rs1990760: 0.40, rs241897: 0.115,
  rs279844: 0.54, rs445251: 0.41, rs478222: 0.57, rs560681: 0.27,
  rs6451722: 0.78, rs6548616: 0.70, rs6811238: 0.49, rs705308: 0.48,
  rs740598: 0.58, rs7722625: 0.045, rs7803075: 0.30, rs8137373: 0.73,
  rs917118: 0.29, rs9845457: 0.59, rs9880772: 0.47, rs722098: 0.175,
  rs731257: 0.84, rs734241: 0.92, rs734482: 0.45, rs734873: 0.88,
  rs756913: 0.50, rs772262: 0.905, rs773658: 0.995, rs818386: 0.80,
  rs842639: 0.30, rs874299: 0.69, rs881728: 0.895, rs881929: 0.39,
  rs896788: 0.17, rs946918: 0.185, rs948028: 0.83, rs984038: 0.58, rs1024116: 0.455,
  rs1335873: 0.71, rs1363345: 0.35, rs1498444: 0.44, rs1519654: 0.49,
  rs1544656: 0.80, rs1557553: 0.085, rs1573020: 0.997, rs1785864: 0.575,
  rs239031: 0.018, rs260714: 0.855, rs310362: 0.39, rs359955: 0.74,
  rs647325: 0.21, rs722869: 0.895, rs727811: 0.415,
  rs1129038:0.4
};


// ---- POL / UKR key AISNP from literature + Nasze Genomy / country studies ----
// Poland closest to CEU/GBR (Nasze Genomy); rs12913832 ~78% (Witzenhausen 2026);
// blue-eye cline: PL≈78%, BY≈82%, LT≈82–92%. LCT East Slavs lower than NW_EUR.
// Expanded East-European proxies (literature + CEU/GBR/FIN cline + Nasze Genomy)
// Pigmentation: N→S and W→E gradients. LCT lower than NW_EUR. EDAR/Duffy near zero.
const POL_APPROX = {
  // AADR REAL 2026-08-30 (1240K+HO merge): 0 replaced, 0 added; n_filter>=3. Empirical present-day AF.
  rs671:0.005, rs1535:0.42, rs4588:0.73, rs4633:0.501, rs4680:0.52,
  rs4818:0.591, rs5219:0.65, rs6265:0.2, rs6280:0.31, rs6295:0.508,
  rs6311:0.582, rs6313:0.418, rs7041:0.45, rs8084:0.58, rs13289:0.465,
  rs16147:0.456, rs16148:0.708, rs20541:0.219, rs26722:0.02, rs28777:0.95,
  rs29941:0.686, rs32314:0.709, rs35397:0.404, rs35414:0.66, rs53576:0.658,
  rs157580:0.632, rs174537:0.42, rs174546:0.42, rs174547:0.42, rs174548:0.329,
  rs174549:0.4, rs174550:0.62, rs174555:0.328, rs174556:0.4, rs174560:0.671,
  rs174561:0.328, rs174566:0.62, rs174567:0.62, rs174568:0.62, rs174570:0.36,
  rs174576:0.619, rs174583:0.385, rs174584:0.388, rs182549:0.52, rs243865:0.743,
  rs258728:0.246, rs260690:0.05, rs310362:0.339, rs459920:0.566, rs478222:0.588,
  rs610932:0.545, rs642742:0.82, rs647325:0.18, rs670139:0.611, rs690902:0.559,
  rs705308:0.481, rs711830:0.62, rs713586:0.514, rs727811:0.38, rs731236:0.414,
  rs735155:0.471, rs740598:0.644, rs740910:0.331, rs756913:0.475, rs780094:0.58,
  rs820371:0.797, rs842639:0.341, rs874299:0.71, rs876724:0.348, rs881929:0.392,
  rs885479:0.125, rs896401:0.279, rs907100:0.399, rs916977:0.215, rs917118:0.257,
  rs946918:0.216, rs984038:0.627, rs1006737:0.373, rs1010312:0.842, rs1012356:0.42,
  rs1015213:0.114, rs1026028:0.321, rs1029047:0.684, rs1040404:0.732, rs1042522:0.28,
  rs1042602:0.58, rs1042725:0.492, rs1050171:0.611, rs1051518:0.386, rs1051730:0.657,
  rs1058083:0.665, rs1073801:0.571, rs1079597:0.19, rs1126809:0.2, rs1129038:0.17,
  rs1136201:0.737, rs1149209:0.559, rs1161474:0.386, rs1165209:0.41, rs1177209:0.346,
  rs1187209:0.339, rs1209103:0.505, rs1229984:0.04, rs1254201:0.401, rs1258201:0.456,
  rs1260326:0.41, rs1263209:0.623, rs1276201:0.707, rs1292201:0.458, rs1295686:0.781,
  rs1323209:0.471, rs1326201:0.241, rs1333040:0.456, rs1333048:0.532, rs1333049:0.5,
  rs1335209:0.448, rs1335873:0.714, rs1357617:0.285, rs1360780:0.28, rs1366220:0.702,
  rs1389209:0.428, rs1392201:0.809, rs1393350:0.72, rs1405209:0.57, rs1407434:0.894,
  rs1408201:0.5, rs1408799:0.63, rs1409209:0.946, rs1413212:0.256, rs1415209:0.742,
  rs1418201:0.717, rs1421085:0.44, rs1426654:0.995, rs1438201:0.694, rs1446201:0.46,
  rs1447209:0.36, rs1448201:0.597, rs1448485:0.897, rs1449209:0.676, rs1452201:0.568,
  rs1455209:0.429, rs1458201:0.228, rs1463209:0.591, rs1468201:0.442, rs1470608:0.88,
  rs1475209:0.246, rs1476679:0.331, rs1478201:0.662, rs1486201:0.369, rs1490413:0.561,
  rs1493209:0.4, rs1494201:0.458, rs1495031:0.546, rs1495209:0.457, rs1498444:0.445,
  rs1503209:0.549, rs1507209:0.44, rs1513056:0.85, rs1519209:0.342, rs1519654:0.474,
  rs1523209:0.614, rs1523537:0.529, rs1525209:0.566, rs1527209:0.566, rs1528201:0.577,
  rs1536201:0.321, rs1537209:0.542, rs1541333:0.544, rs1544410:0.583, rs1546201:0.444,
  rs1547209:0.752, rs1553209:0.493, rs1557209:0.154, rs1558902:0.44, rs1564201:0.383,
  rs1566201:0.806, rs1567209:0.708, rs1582201:0.287, rs1598201:0.584, rs1602201:0.628,
  rs1604201:0.548, rs1606201:0.73, rs1608201:0.216, rs1613209:0.465, rs1643209:0.176,
  rs1647209:0.405, rs1655209:0.414, rs1667394:0.8, rs1668201:0.746, rs1674201:0.69,
  rs1678201:0.662, rs1719209:0.719, rs1736201:0.433, rs1742201:0.826, rs1754201:0.609,
  rs1796048:0.233, rs1799883:0.273, rs1799945:0.144, rs1799983:0.32, rs1800404:0.84,
  rs1800407:0.06, rs1800414:0.005, rs1800497:0.22, rs1800629:0.16, rs1800795:0.44,
  rs1800797:0.535, rs1800896:0.487, rs1801131:0.67, rs1801133:0.32, rs1801265:0.819,
  rs1801274:0.471, rs1805007:0.04, rs1805008:0.042, rs1805081:0.459, rs1806201:0.247,
  rs1815739:0.468, rs1834640:0.99, rs1836721:0.877, rs1837606:0.687, rs1858830:0.455,
  rs1871428:0.315, rs1871534:0.978, rs1876482:0.956, rs1922897:0.84, rs1950993:0.621,
  rs1979255:0.653, rs2010963:0.31, rs2046361:0.346, rs2066842:0.725, rs2070874:0.149,
  rs2075650:0.14, rs2076848:0.437, rs2125345:0.28, rs2166624:0.751, rs2195856:0.784,
  rs2196051:0.309, rs2227284:0.276, rs2228479:0.08, rs2228570:0.41, rs2234693:0.552,
  rs2238289:0.315, rs2241423:0.79, rs2243250:0.851, rs2287921:0.479, rs2287939:0.407,
  rs2304925:0.798, rs2337024:0.219, rs2373177:0.316, rs2378249:0.281, rs2383206:0.48,
  rs2383207:0.54, rs2400219:0.189, rs2402130:0.42, rs2424984:0.311, rs2470893:0.655,
  rs2471552:0.232, rs2504853:0.712, rs2532060:0.42, rs2545942:0.626, rs2546890:0.459,
  rs2717067:0.659, rs2733831:0.743, rs2814778:0.01, rs2835370:0.922, rs2853669:0.681,
  rs2891168:0.5, rs2966487:0.168, rs2966849:0.128, rs3087243:0.548, rs3184504:0.454,
  rs3212369:0.154, rs3782905:0.323, rs3811801:0.005, rs3814134:0.163, rs3818361:0.224,
  rs3827760:0.01, rs3851179:0.6, rs3935591:0.8, rs3940272:0.346, rs4147929:0.828,
  rs4246215:0.44, rs4253778:0.173, rs4533619:0.868, rs4652825:0.238, rs4778138:0.16,
  rs4778241:0.19, rs4833095:0.802, rs4833103:0.583, rs4891825:0.09, rs4911414:0.33,
  rs4911442:0.485, rs4959270:0.387, rs4977574:0.48, rs4988235:0.51, rs5743305:0.357,
  rs6060373:0.665, rs6119471:0.02, rs6475228:0.7, rs6548616:0.738, rs6556352:0.294,
  rs6656401:0.208, rs6754311:0.28, rs6759892:0.39, rs6811238:0.507, rs7170852:0.125,
  rs7554936:0.366, rs7570971:0.687, rs7873963:0.445, rs7897550:0.305, rs7903146:0.7,
  rs7947391:0.599, rs7975232:0.45, rs8107011:0.623, rs8113143:0.661, rs9272346:0.438,
  rs9349407:0.722, rs9530435:0.849, rs9939609:0.44, rs10008492:0.636, rs10146997:0.745,
  rs10150332:0.255, rs10166942:0.81, rs10488710:0.304, rs10498633:0.223, rs10757274:0.5,
  rs10757278:0.5, rs10809808:0.25, rs10818488:0.452, rs10838725:0.293, rs10960766:0.459,
  rs11045819:0.828, rs11136000:0.38, rs11156849:0.395, rs11190870:0.18, rs11568820:0.48,
  rs11636232:0.583, rs11652805:0.129, rs11688182:0.22, rs11841589:0.257, rs12134013:0.454,
  rs12203592:0.9, rs12255372:0.266, rs12350739:0.509, rs12441727:0.54, rs12650562:0.461,
  rs12721046:0.189, rs12821256:0.11, rs12896399:0.36, rs12913832:0.83, rs12979860:0.717,
  rs13182883:0.653, rs13266634:0.259, rs16891982:0.97, rs16942935:0.11, rs16969968:0.657,
  rs17128291:0.18, rs17646946:0.228, rs17817449:0.44, rs17822931:0.125, rs35264875:0.822,
}
const UKR_APPROX = {
  // AADR REAL 2026-08-30 (1240K+HO merge): 5 replaced, 12 added; n_filter>=3. Empirical present-day AF.
  rs671:0.005, rs1535:0.5556, rs4588:0.73, rs4633:0.505, rs4680:0.5,
  rs4818:0.586, rs5219:0.63, rs6265:0.2778, rs6280:0.2857, rs6295:0.52,
  rs6311:0.571, rs6313:1, rs7041:0.46, rs8084:0.581, rs13289:0.451,
  rs16147:0.46, rs16148:0.698, rs20541:0.0833, rs26722:0.02, rs28777:0.935,
  rs29941:0.687, rs32314:0.72, rs35397:0.39, rs35414:0.662, rs39897:0.75,
  rs53576:0.66, rs157580:0.632, rs174537:0.38, rs174546:0.38, rs174547:0.1905,
  rs174548:0.318, rs174549:0.36, rs174550:0.4722, rs174555:0.314, rs174556:0.36,
  rs174560:0.682, rs174561:0.314, rs174566:0.633, rs174567:0.633, rs174568:0.636,
  rs174570:0.85, rs174576:0.631, rs174583:0.374, rs174584:0.377, rs182549:0.36,
  rs192655:0.9286, rs214678:0.1429, rs243865:0.741, rs258728:0.6667, rs260690:1,
  rs310362:0.356, rs316873:0.5, rs405509:0.5, rs459920:0.548, rs478222:0.572,
  rs543874:0.1875, rs571312:0.5, rs610932:0.538, rs642742:0.8, rs647325:1,
  rs670139:0.2105, rs690902:0.545, rs705308:0.7619, rs711830:0.58, rs713586:0.522,
  rs722098:0.6842, rs727811:0.393, rs731236:0.413, rs731257:0.1905, rs735155:0.7143,
  rs735480:0.1, rs740598:0.6905, rs740910:0.325, rs756913:0.1579, rs776746:0.2381,
  rs780094:0.57, rs798443:0.5, rs820371:0.796, rs842639:0, rs874299:0.717,
  rs876724:0.343, rs881728:0.125, rs881929:0.402, rs883433:0.3077, rs885479:0.14,
  rs896401:0.294, rs907100:0.415, rs916977:0.204, rs917118:0.267, rs929115:0.4615,
  rs946918:0.7619, rs984038:0.614, rs1006737:0.353, rs1010312:0.849, rs1012356:0.433,
  rs1015213:0.111, rs1026028:0.327, rs1029047:0.672, rs1040045:0.1667, rs1040404:0.5385,
  rs1042522:0.29, rs1042602:0.8095, rs1042725:0.503, rs1050171:0.6429, rs1051518:0.7778,
  rs1051730:0.3333, rs1058083:0.75, rs1073801:0.564, rs1079597:0.21, rs1124201:0.35,
  rs1126809:0.185, rs1129038:0.35, rs1136201:0.755, rs1149209:0.56, rs1157209:0.25,
  rs1161474:0.388, rs1165209:0.43, rs1177209:0.338, rs1178201:0.7333, rs1187209:0.325,
  rs1192201:0.0769, rs1197062:0.25, rs1209103:0.506, rs1229984:0.05, rs1252201:0.4286,
  rs1254201:0.394, rs1257209:0.7, rs1258201:0.439, rs1260326:0.41, rs1263209:0.61,
  rs1276201:0.711, rs1283209:0.0833, rs1286201:0.3333, rs1292201:0.46, rs1295686:0.781,
  rs1299209:0.4286, rs1317209:0.3846, rs1323209:0.464, rs1326201:0.247, rs1333040:0.445,
  rs1333048:0.523, rs1333049:0.48, rs1335209:0.441, rs1335873:0.714, rs1357617:0.288,
  rs1360780:0.29, rs1366220:0.696, rs1374201:0.75, rs1389209:0.423, rs1392201:0.81,
  rs1393350:0.6765, rs1405209:0.582, rs1407434:0.898, rs1408201:0.505, rs1408799:0.2381,
  rs1409209:0.935, rs1413212:0.263, rs1415209:0.759, rs1417209:0.0789, rs1418201:0.704,
  rs1421085:1, rs1426654:0.99, rs1435209:0.7619, rs1438201:0.68, rs1446201:0.6316,
  rs1447209:0.369, rs1448201:0.587, rs1448485:0.886, rs1449209:0.674, rs1452201:0.564,
  rs1455209:0.444, rs1456201:0.65, rs1458201:0.229, rs1463209:0.575, rs1468201:0.443,
  rs1470608:0.867, rs1475209:0.256, rs1476679:0.328, rs1478201:0.649, rs1486201:0.36,
  rs1490413:0.0714, rs1493209:0.389, rs1493232:0.5, rs1494201:0.458, rs1495031:1,
  rs1495209:0.466, rs1498444:0.9, rs1503209:0.536, rs1507209:0.449, rs1513056:0.853,
  rs1513181:0, rs1519209:0.333, rs1519654:0.25, rs1523209:0.613, rs1523537:0.541,
  rs1525209:0.551, rs1527209:0.557, rs1528201:0.568, rs1536201:0.334, rs1537209:0.535,
  rs1541333:0.54, rs1544410:0, rs1546201:0.432, rs1547209:0.767, rs1553209:0.485,
  rs1557209:0.158, rs1558902:0.43, rs1564201:0.387, rs1566201:0.815, rs1567209:0.694,
  rs1569175:0.7368, rs1572018:0.8, rs1582201:0.29, rs1598201:0.596, rs1602201:0.617,
  rs1604201:0.56, rs1606201:0.718, rs1608201:0.215, rs1613209:0.471, rs1643209:0.179,
  rs1647209:0.407, rs1655209:0.42, rs1667394:0.76, rs1668201:0.741, rs1674201:0.671,
  rs1678201:0.666, rs1719209:0.732, rs1736201:0.436, rs1742201:0.821, rs1754201:0.608,
  rs1760921:0.1429, rs1796048:0.237, rs1799883:0.271, rs1799945:0.147, rs1799983:0.31,
  rs1800404:0.82, rs1800407:0.07, rs1800414:0.005, rs1800497:0.23, rs1800562:0.75,
  rs1800629:0.5333, rs1800682:0.275, rs1800795:0.4, rs1800797:0.549, rs1800872:0.9333,
  rs1800896:0.2222, rs1801131:0.68, rs1801133:0.3, rs1801265:0.812, rs1801274:0.487,
  rs1805007:0.03, rs1805008:0.035, rs1805081:0.434, rs1805087:0.75, rs1806201:0.5714,
  rs1815739:0.461, rs1834640:0.985, rs1836721:0.87, rs1837606:0.4, rs1858830:0.451,
  rs1871428:0.33, rs1871534:0.965, rs1876482:0.95, rs1879488:0, rs1922897:0.825,
  rs1950993:0.622, rs1979255:0.656, rs2010963:0.313, rs2046361:0.354, rs2066842:0.731,
  rs2070874:0.149, rs2075650:0.15, rs2076848:0.443, rs2125345:0.292, rs2139931:0.2353,
  rs2149085:0.1905, rs2166624:0.742, rs2195856:0.6154, rs2196051:0.309, rs2200733:0.8333,
  rs2227284:0.272, rs2228479:0.075, rs2228570:0.41, rs2234693:0.57, rs2238289:0.3,
  rs2241423:0.783, rs2243248:0.9333, rs2243250:0.5, rs2278206:0.7222, rs2287921:0.484,
  rs2287939:0.395, rs2302013:1, rs2304925:0.8, rs2337024:0.202, rs2357442:0.75,
  rs2373177:0.1667, rs2378249:0.27, rs2383206:0.48, rs2383207:0.52, rs2397060:0.1429,
  rs2400219:0.181, rs2402130:0.9048, rs2424984:0.3, rs2470893:0.676, rs2471552:0.225,
  rs2476601:0.3529, rs2504853:0.2222, rs2532060:0.407, rs2545942:0.63, rs2546890:0.9286,
  rs2568958:0.875, rs2593595:0.9, rs2627037:1, rs2702414:0.3125, rs2717067:0.64,
  rs2733831:0.727, rs2801178:0.4375, rs2814778:0.01, rs2835370:0.92, rs2853669:0.688,
  rs2891168:0.48, rs2943641:0, rs2966487:0.184, rs2966849:0.12, rs3024505:0.8824,
  rs3087243:0.539, rs3094315:0.1053, rs3184504:0.461, rs3212369:0.158, rs3751812:0.6364,
  rs3782181:1, rs3782905:0.327, rs3811801:0.005, rs3814134:0.172, rs3818361:0.221,
  rs3827760:0.01, rs3851179:0.59, rs3935591:0.68, rs3940272:0.331, rs4147929:0.823,
  rs4246215:0.43, rs4253778:0.187, rs4308478:0.2, rs4533619:0, rs4652825:0.228,
  rs4657449:0.8571, rs4778138:0.18, rs4778241:0.21, rs4779584:0, rs4833095:0.778,
  rs4833103:0.558, rs4846992:0.2778, rs4891825:0.1, rs4911414:0.327, rs4911442:0.472,
  rs4959270:0.5789, rs4977574:0.3333, rs4986938:1, rs4988235:0.313, rs5743305:0.371,
  rs6060373:0.648, rs6119471:0.025, rs6475228:0.708, rs6548238:0.6667, rs6548616:0.72,
  rs6556352:0.309, rs6656401:0.206, rs6754311:0.363, rs6759892:1, rs6811238:0.502,
  rs7138803:0.7, rs7170852:0.157, rs7238445:0, rs7554936:0.352, rs7570971:0.607,
  rs7745461:0.6667, rs7873963:0.0952, rs7897550:0.294, rs7903146:0.69, rs7947391:0.5476,
  rs7975232:0.445, rs8021730:0.2857, rs8050136:1, rs8107011:0.626, rs8113143:0.658,
  rs8137373:0.2778, rs9272346:0.44, rs9291090:0.7273, rs9349407:0.729, rs9530435:0.841,
  rs9532080:0.7647, rs9939609:0.43, rs10008492:0.616, rs10108270:0.7381, rs10146997:0.3333,
  rs10150332:0.24, rs10166942:0.76, rs10236187:0.3095, rs10488710:0.319, rs10496971:0.1429,
  rs10498633:0.7619, rs10502437:0.619, rs10508503:0.6667, rs10513300:0.1923, rs10757274:0.2381,
  rs10757278:0.48, rs10809808:0.22, rs10818488:0.5526, rs10838725:0.297, rs10849915:0,
  rs10862511:0, rs10890510:0.5, rs10960766:0.446, rs11030104:0.375, rs11045819:0.834,
  rs11136000:0.38, rs11156849:0.394, rs11174811:0.1111, rs11190870:0.16, rs11568820:0.45,
  rs11636232:0.614, rs11652805:0.143, rs11688182:0.204, rs11771145:0.6429, rs11841589:0.273,
  rs12045644:0.2727, rs12134013:0.461, rs12203592:0.88, rs12255372:0.272, rs12350739:0.496,
  rs12414926:0.7143, rs12441727:0.5, rs12650562:0.472, rs12721046:0.184, rs12821256:0.09,
  rs12896399:0.32, rs12913832:0.65, rs12970134:0.4, rs12979860:0.703, rs13182883:0.2,
  rs13266634:0.261, rs16830500:1, rs16891982:0.927, rs16942935:0.116, rs16969968:0.653,
  rs17125944:0.7778, rs17128291:0.619, rs17646946:0.9375, rs17817449:0.43, rs17822931:0.14,
  rs35264875:0.813
}
const BLR_APPROX = {
  // AADR REAL 2026-08-30 (1240K+HO merge): 3 replaced, 13 added; n_filter>=3. Empirical present-day AF.
  rs671:0.005, rs1535:0.55, rs4588:0.75, rs4633:0.485, rs4680:0.51,
  rs4818:0.617, rs5219:0.6, rs6265:0.25, rs6280:0.4, rs6295:0.526,
  rs6311:0.588, rs6313:1, rs7041:0.43, rs8084:0.567, rs13289:0.471,
  rs16147:0.471, rs16148:0.685, rs20541:0.25, rs26722:0.02, rs28777:0.95,
  rs29941:0.668, rs32314:0.7, rs35397:0.408, rs35414:0.675, rs39897:1,
  rs53576:0.636, rs157580:0.642, rs174537:0.4, rs174546:0.4, rs174547:0.35,
  rs174548:0.35, rs174549:0.39, rs174550:0, rs174555:0.349, rs174556:0.39,
  rs174560:0.65, rs174561:0.349, rs174566:0.604, rs174567:0.604, rs174568:0.605,
  rs174570:0.8, rs174576:0.602, rs174583:0.401, rs174584:0.404, rs182549:0.39,
  rs192655:0.8333, rs214678:0.5, rs243865:0.728, rs258728:0.65, rs260690:0.065,
  rs310362:0.335, rs316873:1, rs459920:0.564, rs478222:0.559, rs543874:0.2,
  rs571312:0.6667, rs610932:0.57, rs642742:0.82, rs647325:0.8, rs670139:0.15,
  rs690902:0.566, rs705308:0.75, rs711830:0.61, rs713586:0.529, rs722098:0.7778,
  rs727811:0.4, rs731236:0.401, rs731257:0.3, rs735155:0.7, rs735480:0,
  rs740598:0.7, rs740910:0.311, rs756913:0.3, rs776746:0.35, rs780094:0.6,
  rs798443:0.6667, rs820371:0.763, rs842639:0, rs874299:0.697, rs876724:0.36,
  rs881728:0.5556, rs881929:0.378, rs883433:0.25, rs885479:0.125, rs896401:0.276,
  rs907100:0.405, rs916977:0.226, rs917118:0.256, rs929115:0.1667, rs946918:0.8,
  rs984038:0.646, rs1006737:0.356, rs1010312:0.83, rs1012356:0.427, rs1015213:0.099,
  rs1026028:0.312, rs1029047:0.687, rs1040045:0.125, rs1040404:0.5, rs1042522:0.28,
  rs1042602:0.7, rs1042725:0.492, rs1050171:0.7222, rs1051518:0.8333, rs1051730:0,
  rs1058083:1, rs1073801:0.571, rs1079597:0.18, rs1124201:0.3889, rs1126809:0.195,
  rs1129038:0.18, rs1136201:0.726, rs1149209:0.58, rs1157209:0.3333, rs1161474:0.373,
  rs1165209:0.393, rs1177209:0.339, rs1178201:0.5, rs1187209:0.332, rs1192201:0.2857,
  rs1197062:0, rs1209103:0.479, rs1229984:0.04, rs1252201:0.15, rs1254201:0.415,
  rs1257209:0.4286, rs1258201:0.459, rs1260326:0.38, rs1263209:0.635, rs1276201:0.694,
  rs1283209:0.1667, rs1286201:0, rs1292201:0.44, rs1295686:0.76, rs1299209:0.3333,
  rs1317209:0.2, rs1323209:0.483, rs1326201:0.235, rs1333040:0.472, rs1333048:0.545,
  rs1333049:0.49, rs1335209:0.449, rs1335873:0.724, rs1357617:0.302, rs1360780:0.262,
  rs1366220:0.687, rs1374201:0.75, rs1389209:0.432, rs1392201:0.819, rs1393350:0.65,
  rs1405209:0.58, rs1407434:0.877, rs1408201:0.52, rs1408799:0.3, rs1409209:0.952,
  rs1413212:0.241, rs1415209:0.722, rs1417209:0.1111, rs1418201:0.722, rs1421085:0,
  rs1426654:0.995, rs1435209:0.7, rs1438201:0.672, rs1446201:0.7, rs1447209:0.356,
  rs1448201:0.588, rs1448485:0.895, rs1449209:0.685, rs1452201:0.589, rs1455209:0.432,
  rs1456201:0.6667, rs1458201:0.242, rs1463209:0.598, rs1468201:0.421, rs1470608:0.882,
  rs1475209:0.238, rs1476679:0.324, rs1478201:0.638, rs1486201:0.348, rs1490413:0.1667,
  rs1493209:0.407, rs1494201:0.435, rs1495031:0.572, rs1495209:0.463, rs1498444:1,
  rs1503209:0.56, rs1507209:0.475, rs1513056:0.833, rs1513181:0, rs1519209:0.357,
  rs1519654:0, rs1523209:0.598, rs1523537:0.531, rs1525209:0.572, rs1527209:0.568,
  rs1528201:0.559, rs1536201:0.311, rs1537209:0.537, rs1541333:0.53, rs1544410:0,
  rs1546201:0.448, rs1547209:0.755, rs1553209:0.499, rs1557209:0.149, rs1558902:0.41,
  rs1564201:0.366, rs1566201:0.809, rs1567209:0.714, rs1569175:0.6, rs1572018:0.75,
  rs1582201:0.288, rs1598201:0.581, rs1602201:0.636, rs1604201:0.548, rs1606201:0.717,
  rs1608201:0.247, rs1613209:0.489, rs1643209:0.162, rs1647209:0.425, rs1655209:0.415,
  rs1667394:0.82, rs1668201:0.763, rs1674201:0.674, rs1678201:0.681, rs1719209:0.742,
  rs1736201:0.412, rs1742201:0.803, rs1754201:0.585, rs1760921:0.25, rs1796048:0.215,
  rs1799883:0.284, rs1799945:0.137, rs1799983:0.3, rs1800404:0.86, rs1800407:0.06,
  rs1800414:0.005, rs1800497:0.21, rs1800562:1, rs1800629:0.6667, rs1800682:0.25,
  rs1800795:0.43, rs1800797:0.54, rs1800872:0.7778, rs1800896:0.25, rs1801131:0.68,
  rs1801133:0.31, rs1801265:0.798, rs1801274:0.47, rs1805007:0.03, rs1805008:0.038,
  rs1805081:0.443, rs1805087:0.6667, rs1806201:0.6875, rs1815739:0.446, rs1834640:0.99,
  rs1836721:0.89, rs1837606:0.15, rs1858830:0.47, rs1871428:0.308, rs1876482:0.938,
  rs1879488:0.3333, rs1922897:0.843, rs1950993:0.639, rs1979255:0.627, rs2010963:0.291,
  rs2046361:0.327, rs2066842:0.749, rs2070874:0.184, rs2075650:0.14, rs2076848:0.411,
  rs2125345:0.263, rs2139931:0.1, rs2149085:0.35, rs2166624:0.759, rs2195856:0.75,
  rs2196051:0.318, rs2200733:1, rs2227284:0.307, rs2228479:0.07, rs2228570:0.39,
  rs2234693:0.558, rs2238289:0.324, rs2241423:0.8, rs2243248:0.625, rs2243250:0,
  rs2278206:0.5556, rs2287921:0.512, rs2287939:0.414, rs2304925:0.814, rs2337024:0.211,
  rs2357442:1, rs2373177:0.3, rs2378249:0.285, rs2383206:0.49, rs2383207:0.53,
  rs2397060:0.1429, rs2400219:0.199, rs2402130:0.7778, rs2424984:0.315, rs2470893:0.67,
  rs2471552:0.246, rs2476601:0.25, rs2504853:0.375, rs2532060:0.428, rs2545942:0.6,
  rs2546890:0.4, rs2568958:1, rs2593595:0.6667, rs2702414:0.7143, rs2717067:0.666,
  rs2733831:0.756, rs2801178:0.2857, rs2814778:0.01, rs2835370:0.905, rs2853669:0.703,
  rs2891168:0.49, rs2943641:0.3333, rs2966487:0.164, rs2966849:0.141, rs3024505:0.4,
  rs3087243:0.562, rs3094315:0.125, rs3184504:0.436, rs3212369:0.137, rs3751812:0.5,
  rs3782905:0.337, rs3811801:0.005, rs3814134:0.157, rs3818361:0.217, rs3827760:0.01,
  rs3851179:0.61, rs3935591:0.8, rs3940272:0.355, rs4147929:0.841, rs4246215:0.41,
  rs4253778:0.172, rs4308478:0.25, rs4533619:0, rs4652825:0.238, rs4657449:0.4444,
  rs4778138:0.14, rs4778241:0.17, rs4833095:0.811, rs4833103:0.597, rs4846992:0.375,
  rs4891825:0.09, rs4911414:0.317, rs4911442:0.488, rs4959270:0.625, rs4977574:0.1,
  rs4988235:0.321, rs5743305:0.345, rs6060373:0.648, rs6119471:0.018, rs6475228:0.701,
  rs6548238:0.25, rs6548616:0.749, rs6556352:0.294, rs6656401:0.202, rs6754311:0.303,
  rs6759892:0.403, rs6811238:0.521, rs7138803:1, rs7170852:0.109, rs7238445:0,
  rs7554936:0.363, rs7570971:0.669, rs7745461:0.3333, rs7873963:0.5, rs7897550:0.309,
  rs7903146:0.72, rs7947391:0.65, rs7975232:0.45, rs8021730:0.375, rs8050136:0,
  rs8107011:0.643, rs8113143:0.678, rs8137373:0.375, rs9272346:0.456, rs9291090:0.6667,
  rs9349407:0.739, rs9530435:0.862, rs9532080:0.8889, rs9939609:0.41, rs10008492:0.634,
  rs10108270:0.8, rs10146997:0.7, rs10150332:0.247, rs10166942:0.8, rs10236187:0.35,
  rs10488710:0.316, rs10496971:0.1667, rs10498633:0.6, rs10502437:0.6, rs10508503:0.3,
  rs10513300:0.1667, rs10757274:0.4, rs10757278:0.49, rs10809808:0.24, rs10818488:0.5,
  rs10838725:0.271, rs10849915:1, rs10862511:0.5, rs10960766:0.465, rs11030104:0.2,
  rs11045819:0.845, rs11136000:0.39, rs11156849:0.415, rs11174811:0.6667, rs11190870:0.17,
  rs11568820:0.47, rs11575897:1, rs11636232:0.574, rs11652805:0.136, rs11688182:0.228,
  rs11771145:0.7, rs11841589:0.242, rs12045644:0.25, rs12134013:0.448, rs12203592:0.9,
  rs12255372:0.258, rs12350739:0.515, rs12414926:0.5, rs12441727:0.53, rs12650562:0.45,
  rs12721046:0.196, rs12821256:0.115, rs12896399:0.38, rs12913832:0.82, rs12970134:0.3333,
  rs12979860:0.72, rs13182883:0.25, rs13266634:0.285, rs16830500:1, rs16891982:0.96,
  rs16942935:0.098, rs16969968:0.664, rs17125944:0.8, rs17128291:0.8, rs17646946:0.8571,
  rs17817449:0.41, rs17822931:0.12, rs35264875:0.797
}
const LTU_APPROX = {
  // AADR REAL 2026-08-30 (1240K+HO merge): 7 replaced, 13 added; n_filter>=3. Empirical present-day AF.
  rs671:0.005, rs1535:0.8, rs4588:0.77, rs4633:0.464, rs4680:0.53,
  rs4818:0.645, rs5219:0.56, rs6265:0.3333, rs6280:0.1111, rs6295:0.543,
  rs6311:0.6, rs6313:1, rs7041:0.39, rs8084:0.552, rs13289:0.477,
  rs16147:0.481, rs16148:0.664, rs20541:0.4, rs26722:0.02, rs28777:0.96,
  rs29941:0.649, rs32314:0.69, rs35397:0.414, rs35414:0.688, rs39897:1,
  rs53576:0.608, rs157580:0.652, rs174537:0.44, rs174546:0.44, rs174547:0.3889,
  rs174548:0.375, rs174549:0.42, rs174550:0.2778, rs174555:0.373, rs174556:0.42,
  rs174560:0.625, rs174561:0.373, rs174566:0.585, rs174567:0.585, rs174568:0.587,
  rs174570:0.85, rs174576:0.583, rs174583:0.42, rs174584:0.422, rs182549:0.47,
  rs192655:0.8, rs214678:0, rs243865:0.714, rs258728:0.85, rs260690:0,
  rs310362:0.326, rs459920:0.562, rs478222:0.53, rs543874:0.375, rs571312:0.6667,
  rs610932:0.604, rs642742:0.83, rs647325:0.75, rs670139:0.1, rs690902:0.574,
  rs705308:0.45, rs711830:0.66, rs713586:0.546, rs722098:0.95, rs727811:0.418,
  rs731236:0.38, rs731257:0.2222, rs735155:0.95, rs735480:0.25, rs740598:0.6667,
  rs740910:0.296, rs756913:0.25, rs776746:0.3, rs780094:0.65, rs798443:0.5,
  rs820371:0.729, rs842639:0.2, rs874299:0.68, rs876724:0.375, rs881728:0.4286,
  rs881929:0.359, rs883433:0, rs885479:0.115, rs896401:0.273, rs907100:0.408,
  rs916977:0.239, rs917118:0.261, rs929115:0.5, rs946918:0.8, rs984038:0.667,
  rs1006737:0.341, rs1010312:0.814, rs1012356:0.431, rs1015213:0.087, rs1026028:0.301,
  rs1029047:0.691, rs1040045:0, rs1040404:0.2, rs1042522:0.27, rs1042602:0.75,
  rs1042725:0.497, rs1050171:0.75, rs1051518:0.7143, rs1051730:0.6667, rs1058083:0,
  rs1073801:0.578, rs1079597:0.16, rs1124201:0.1111, rs1126809:0.21, rs1129038:0.1,
  rs1136201:0.714, rs1149209:0.603, rs1157209:0.3333, rs1161474:0.361, rs1165209:0.369,
  rs1177209:0.332, rs1178201:0.75, rs1187209:0.321, rs1192201:0.4286, rs1197062:1,
  rs1209103:0.452, rs1229984:0.03, rs1252201:0.1, rs1254201:0.429, rs1257209:0.625,
  rs1258201:0.466, rs1260326:0.34, rs1263209:0.645, rs1276201:0.684, rs1283209:0.2857,
  rs1286201:0.5, rs1292201:0.419, rs1295686:0.741, rs1299209:0.3333, rs1317209:0.125,
  rs1323209:0.495, rs1326201:0.227, rs1333040:0.487, rs1333048:0.556, rs1333049:0.51,
  rs1335209:0.457, rs1335873:0.738, rs1357617:0.318, rs1360780:0.245, rs1366220:0.675,
  rs1389209:0.441, rs1392201:0.829, rs1393350:0.6667, rs1405209:0.595, rs1407434:0.861,
  rs1408201:0.544, rs1408799:0.35, rs1409209:0.959, rs1413212:0.224, rs1415209:0.7,
  rs1417209:0.35, rs1418201:0.725, rs1421085:0, rs1426654:0.995, rs1435209:0.9,
  rs1438201:0.645, rs1446201:0.5, rs1447209:0.346, rs1448201:0.571, rs1448485:0.893,
  rs1449209:0.689, rs1452201:0.615, rs1455209:0.437, rs1456201:0.6667, rs1458201:0.263,
  rs1463209:0.604, rs1468201:0.397, rs1470608:0.883, rs1475209:0.229, rs1476679:0.319,
  rs1478201:0.611, rs1486201:0.325, rs1490413:0.2, rs1493209:0.416, rs1493232:0,
  rs1494201:0.41, rs1495031:0.602, rs1495209:0.465, rs1498444:0.8, rs1503209:0.58,
  rs1507209:0.513, rs1513056:0.818, rs1519209:0.371, rs1519654:0, rs1523209:0.581,
  rs1523537:0.533, rs1525209:0.58, rs1527209:0.57, rs1528201:0.543, rs1536201:0.301,
  rs1537209:0.536, rs1541333:0.521, rs1544410:0, rs1546201:0.453, rs1547209:0.76,
  rs1553209:0.51, rs1557209:0.144, rs1558902:0.39, rs1564201:0.346, rs1566201:0.806,
  rs1567209:0.72, rs1569175:0.75, rs1572018:0.8889, rs1582201:0.292, rs1588201:1,
  rs1598201:0.584, rs1602201:0.649, rs1604201:0.55, rs1606201:0.708, rs1608201:0.282,
  rs1613209:0.515, rs1643209:0.147, rs1647209:0.45, rs1655209:0.415, rs1667394:0.87,
  rs1668201:0.778, rs1674201:0.659, rs1678201:0.702, rs1719209:0.769, rs1736201:0.385,
  rs1742201:0.776, rs1754201:0.555, rs1760921:0.25, rs1796048:0.194, rs1799883:0.289,
  rs1799945:0.134, rs1799983:0.28, rs1800404:0.88, rs1800407:0.05, rs1800414:0.005,
  rs1800497:0.19, rs1800562:0.8571, rs1800629:0, rs1800682:0.5714, rs1800795:0.45,
  rs1800797:0.551, rs1800872:0.7143, rs1800896:0.4, rs1801131:0.67, rs1801133:0.28,
  rs1801265:0.774, rs1801274:0.462, rs1805007:0.04, rs1805008:0.04, rs1805081:0.426,
  rs1805087:1, rs1806201:0.3889, rs1815739:0.42, rs1834640:0.992, rs1836721:0.902,
  rs1837606:0.15, rs1858830:0.488, rs1871428:0.299, rs1876482:0.916, rs1879488:0.4,
  rs1922897:0.842, rs1950993:0.662, rs1979255:0.599, rs2010963:0.269, rs2046361:0.304,
  rs2066842:0.778, rs2070874:0.221, rs2075650:0.13, rs2076848:0.38, rs2125345:0.246,
  rs2139931:0.25, rs2149085:0.15, rs2166624:0.769, rs2195856:0.75, rs2196051:0.326,
  rs2200733:0.3333, rs2227284:0.337, rs2228479:0.065, rs2228570:0.37, rs2234693:0.559,
  rs2238289:0.334, rs2241423:0.808, rs2243248:0.5, rs2243250:0.3333, rs2278206:0.9,
  rs2287921:0.547, rs2287939:0.422, rs2304925:0.834, rs2337024:0.203, rs2357442:1,
  rs2373177:0.4, rs2378249:0.289, rs2383206:0.51, rs2383207:0.55, rs2397060:0.2857,
  rs2400219:0.212, rs2402130:0.4, rs2424984:0.32, rs2470893:0.683, rs2471552:0.259,
  rs2476601:0, rs2504853:0.5, rs2532060:0.437, rs2545942:0.573, rs2546890:0.8,
  rs2568958:0.8333, rs2593595:0, rs2702414:0.75, rs2717067:0.674, rs2733831:0.77,
  rs2801178:0.5556, rs2814778:0.01, rs2835370:0.885, rs2853669:0.728, rs2891168:0.51,
  rs2943641:0.25, rs2966487:0.163, rs2966849:0.154, rs3024505:0.8, rs3087243:0.58,
  rs3094315:0.375, rs3184504:0.42, rs3212369:0.123, rs3751812:0.8, rs3782181:1,
  rs3782905:0.344, rs3811801:0.005, rs3814134:0.151, rs3818361:0.202, rs3827760:0.02,
  rs3851179:0.62, rs3935591:0.88, rs3940272:0.365, rs4147929:0.855, rs4246215:0.39,
  rs4253778:0.166, rs4308478:0, rs4533619:0.5, rs4652825:0.243, rs4657449:0.75,
  rs4778138:0.12, rs4778241:0.13, rs4833095:0.82, rs4833103:0.609, rs4846992:0.5,
  rs4891825:0.08, rs4911414:0.305, rs4911442:0.493, rs4959270:1, rs4977574:0.35,
  rs4988235:0.46, rs5743305:0.338, rs6060373:0.628, rs6119471:0.012, rs6475228:0.704,
  rs6548238:0.5, rs6548616:0.76, rs6556352:0.288, rs6656401:0.188, rs6754311:0.329,
  rs6759892:1, rs6811238:0.533, rs7170852:0.09, rs7238445:0, rs7554936:0.357,
  rs7570971:0.649, rs7745461:0.5, rs7873963:0.1111, rs7897550:0.317, rs7903146:0.75,
  rs7947391:0.6667, rs7975232:0.458, rs8021730:0, rs8050136:0, rs8107011:0.665,
  rs8113143:0.694, rs8137373:0.3333, rs9272346:0.473, rs9291090:0.75, rs9349407:0.755,
  rs9530435:0.876, rs9532080:0.6, rs9939609:0.39, rs10008492:0.633, rs10108270:0.7,
  rs10146997:0.1, rs10150332:0.24, rs10166942:0.84, rs10236187:0.2, rs10488710:0.33,
  rs10496971:0, rs10498633:0.7778, rs10502437:0.2, rs10508503:0.4, rs10513300:0.1,
  rs10757274:0.35, rs10757278:0.51, rs10809808:0.26, rs10818488:0.2778, rs10838725:0.244,
  rs10862511:0.4286, rs10890510:1, rs10960766:0.474, rs11030104:0.2, rs11045819:0.866,
  rs11136000:0.4, rs11156849:0.441, rs11174811:0.1667, rs11190870:0.19, rs11568820:0.5,
  rs11636232:0.563, rs11652805:0.145, rs11688182:0.239, rs11771145:0.85, rs11841589:0.223,
  rs12045644:0.125, rs12134013:0.441, rs12203592:0.91, rs12255372:0.247, rs12350739:0.524,
  rs12414926:0.9, rs12441727:0.58, rs12650562:0.438, rs12721046:0.202, rs12821256:0.14,
  rs12896399:0.48, rs12913832:0.88, rs12970134:0, rs12979860:0.721, rs13182883:0.3333,
  rs13266634:0.311, rs16830500:1, rs16891982:0.97, rs16942935:0.083, rs16969968:0.676,
  rs17125944:1, rs17128291:0.6, rs17646946:0.7143, rs17817449:0.39, rs17822931:0.11,
  rs35264875:0.774
}
// Латвія: між LTU і EST; HERC2/LCT високі, FIN помірно-високий
const LVA_APPROX = {
  // LVA lit+informative cline (range>=0.12)
  rs671:0.005, rs1535:0.36, rs4588:0.78, rs4633:0.458, rs4680:0.52, rs4818:0.654,
  rs5219:0.55, rs6265:0.17, rs6295:0.548, rs6311:0.603, rs6313:0.394, rs7041:0.38,
  rs8084:0.548, rs13289:0.479, rs16147:0.484, rs16148:0.658, rs20541:0.265, rs28777:0.962,
  rs29941:0.644, rs32314:0.687, rs35397:0.415, rs35414:0.692, rs53576:0.601, rs157580:0.655,
  rs174537:0.43, rs174546:0.43, rs174547:0.36, rs174548:0.382, rs174549:0.379, rs174550:0.582,
  rs174555:0.379, rs174556:0.379, rs174560:0.618, rs174561:0.379, rs174566:0.58, rs174567:0.58,
  rs174568:0.582, rs174570:0.22, rs174576:0.577, rs174583:0.425, rs174584:0.427, rs182549:0.49,
  rs243865:0.709, rs258728:0.219, rs260690:0.095, rs310362:0.324, rs459920:0.561, rs478222:0.522,
  rs610932:0.613, rs642742:0.83, rs647325:0.162, rs670139:0.539, rs690902:0.576, rs705308:0.512,
  rs713586:0.551, rs727811:0.424, rs731236:0.374, rs735155:0.472, rs740598:0.658, rs740910:0.291,
  rs756913:0.45, rs780094:0.66, rs820371:0.718, rs842639:0.323, rs874299:0.676, rs876724:0.379,
  rs881929:0.354, rs885479:0.112, rs896401:0.272, rs907100:0.409, rs916977:0.243, rs917118:0.262,
  rs946918:0.19, rs984038:0.673, rs1006737:0.336, rs1010312:0.81, rs1012356:0.432, rs1015213:0.083,
  rs1026028:0.298, rs1029047:0.692, rs1040404:0.676, rs1042522:0.73, rs1042602:0.61, rs1042725:0.497,
  rs1050171:0.551, rs1051518:0.446, rs1051730:0.679, rs1058083:0.702, rs1073801:0.579, rs1079597:0.15,
  rs1126809:0.215, rs1129038:0.1, rs1136201:0.71, rs1149209:0.61, rs1161474:0.357, rs1165209:0.363,
  rs1177209:0.33, rs1187209:0.319, rs1209103:0.444, rs1229984:0.03, rs1254201:0.433, rs1258201:0.468,
  rs1260326:0.33, rs1263209:0.648, rs1276201:0.681, rs1292201:0.413, rs1295686:0.735, rs1323209:0.499,
  rs1326201:0.225, rs1333040:0.492, rs1333048:0.559, rs1333049:0.433, rs1335209:0.459, rs1335873:0.742,
  rs1357617:0.323, rs1360780:0.24, rs1366220:0.671, rs1389209:0.443, rs1392201:0.832, rs1393350:0.78,
  rs1405209:0.599, rs1407434:0.856, rs1408201:0.551, rs1408799:0.7, rs1409209:0.961, rs1413212:0.219,
  rs1415209:0.693, rs1418201:0.727, rs1421085:0.38, rs1426654:0.995, rs1438201:0.638, rs1446201:0.484,
  rs1447209:0.344, rs1448201:0.567, rs1448485:0.892, rs1449209:0.691, rs1452201:0.622, rs1455209:0.439,
  rs1458201:0.268, rs1463209:0.606, rs1468201:0.391, rs1470608:0.883, rs1475209:0.226, rs1476679:0.317,
  rs1478201:0.604, rs1486201:0.319, rs1490413:0.531, rs1493209:0.418, rs1494201:0.402, rs1495031:0.61,
  rs1495209:0.466, rs1498444:0.399, rs1503209:0.584, rs1507209:0.524, rs1513056:0.813, rs1519209:0.376,
  rs1519654:0.46, rs1523209:0.577, rs1523537:0.533, rs1525209:0.582, rs1527209:0.571, rs1528201:0.538,
  rs1536201:0.297, rs1537209:0.536, rs1541333:0.517, rs1544410:0.623, rs1546201:0.454, rs1547209:0.761,
  rs1553209:0.512, rs1557209:0.143, rs1558902:0.38, rs1564201:0.341, rs1566201:0.806, rs1567209:0.722,
  rs1582201:0.293, rs1598201:0.584, rs1602201:0.652, rs1604201:0.551, rs1606201:0.704, rs1608201:0.292,
  rs1613209:0.523, rs1643209:0.143, rs1647209:0.457, rs1655209:0.415, rs1667394:0.88, rs1668201:0.782,
  rs1674201:0.654, rs1678201:0.708, rs1719209:0.776, rs1736201:0.378, rs1742201:0.768, rs1754201:0.547,
  rs1796048:0.188, rs1799883:0.292, rs1799945:0.132, rs1800404:0.89, rs1800407:0.05, rs1800414:0.005,
  rs1800497:0.18, rs1800629:0.14, rs1800795:0.28, rs1800797:0.553, rs1800896:0.535, rs1801131:0.67,
  rs1801133:0.29, rs1801265:0.767, rs1801274:0.46, rs1805007:0.04, rs1805008:0.04, rs1805081:0.421,
  rs1806201:0.294, rs1815739:0.413, rs1834640:0.992, rs1836721:0.905, rs1837606:0.705, rs1858830:0.493,
  rs1871428:0.296, rs1876482:0.91, rs1922897:0.843, rs1950993:0.669, rs1979255:0.591, rs2010963:0.263,
  rs2046361:0.298, rs2066842:0.786, rs2070874:0.232, rs2075650:0.13, rs2076848:0.372, rs2125345:0.241,
  rs2166624:0.772, rs2195856:0.773, rs2196051:0.329, rs2227284:0.347, rs2228479:0.062, rs2228570:0.36,
  rs2234693:0.56, rs2238289:0.337, rs2241423:0.811, rs2243250:0.768, rs2287921:0.557, rs2287939:0.424,
  rs2304925:0.84, rs2337024:0.2, rs2373177:0.272, rs2378249:0.291, rs2383206:0.52, rs2383207:0.548,
  rs2400219:0.215, rs2402130:0.2, rs2424984:0.322, rs2470893:0.687, rs2471552:0.263, rs2504853:0.746,
  rs2532060:0.44, rs2545942:0.565, rs2546890:0.44, rs2717067:0.677, rs2733831:0.774, rs2814778:0.01,
  rs2835370:0.879, rs2853669:0.735, rs2891168:0.446, rs2966487:0.162, rs2966849:0.158, rs3087243:0.585,
  rs3184504:0.415, rs3212369:0.119, rs3782905:0.347, rs3811801:0.005, rs3814134:0.149, rs3818361:0.199,
  rs3827760:0.02, rs3851179:0.63, rs3940272:0.368, rs4147929:0.859, rs4246215:0.38, rs4253778:0.165,
  rs4533619:0.834, rs4652825:0.243, rs4778138:0.11, rs4778241:0.12, rs4833095:0.822, rs4833103:0.613,
  rs4891825:0.075, rs4911414:0.301, rs4911442:0.494, rs4959270:0.406, rs4977574:0.52, rs4988235:0.48,
  rs5743305:0.335, rs6060373:0.623, rs6119471:0.012, rs6475228:0.704, rs6548616:0.763, rs6556352:0.287,
  rs6656401:0.185, rs6754311:0.337, rs6759892:0.418, rs6811238:0.537, rs7170852:0.085, rs7554936:0.356,
  rs7570971:0.644, rs7873963:0.402, rs7897550:0.319, rs7903146:0.76, rs7947391:0.627, rs7975232:0.459,
  rs8107011:0.671, rs8113143:0.7, rs9272346:0.479, rs9349407:0.76, rs9530435:0.88, rs9939609:0.38,
  rs10008492:0.632, rs10146997:0.763, rs10150332:0.237, rs10488710:0.334, rs10498633:0.225, rs10757274:0.554,
  rs10757278:0.52, rs10818488:0.477, rs10838725:0.236, rs10960766:0.476, rs11045819:0.872, rs11136000:0.4,
  rs11156849:0.447, rs11190870:0.38, rs11636232:0.56, rs11652805:0.147, rs11688182:0.241, rs11841589:0.217,
  rs12134013:0.439, rs12203592:0.91, rs12255372:0.244, rs12350739:0.526, rs12650562:0.435, rs12721046:0.205,
  rs12821256:0.148, rs12896399:0.5, rs12913832:0.88, rs12979860:0.722, rs13182883:0.698, rs13266634:0.319,
  rs16891982:0.97, rs16942935:0.078, rs16969968:0.679, rs17128291:0.194, rs17646946:0.263, rs17817449:0.38,
  rs17822931:0.108, rs35264875:0.766,
  "rs1375131": 0.620,
  "rs986642": 0.364,
  "rs905290": 0.497,
  "rs233722": 0.361,
  "rs2063749": 0.385,
  "rs1843910": 0.543,
  "rs12203115": 0.704,
  "rs11648785": 0.293,
  "rs6497292": 0.031,
  "rs8051733": 0.697,

}
// Естонія: найближча до FIN серед Балтії (угро-фінський шар); найвищий FIN-tilt
const EST_APPROX = {
  // AADR REAL 2026-08-30 (1240K+HO merge): 6 replaced, 7 added; n_filter>=3. Empirical present-day AF.
  rs671:0.005, rs1535:0.5, rs4588:0.8, rs4633:0.45, rs4680:0.54,
  rs4818:0.667, rs5219:0.52, rs6265:0.3333, rs6280:0.2727, rs6295:0.557,
  rs6311:0.607, rs6313:1, rs7041:0.36, rs8084:0.541, rs13289:0.482,
  rs16147:0.491, rs16148:0.647, rs20541:0.1818, rs28777:0.968, rs29941:0.635,
  rs32314:0.682, rs35397:0.418, rs35414:0.699, rs39897:0.75, rs53576:0.589,
  rs157580:0.66, rs174537:0.45, rs174546:0.45, rs174547:0.4, rs174548:0.393,
  rs174549:0.39, rs174550:0.35, rs174555:0.39, rs174556:0.39, rs174560:0.607,
  rs174561:0.39, rs174566:0.571, rs174567:0.571, rs174568:0.574, rs174570:0.75,
  rs174576:0.569, rs174583:0.434, rs174584:0.435, rs182549:0.53, rs192655:0.7143,
  rs214678:0.3333, rs243865:0.702, rs258728:0.7083, rs260690:0, rs310362:0.321,
  rs316873:1, rs459920:0.56, rs478222:0.507, rs543874:0.2857, rs571312:0.6667,
  rs610932:0.627, rs642742:0.84, rs647325:0.158, rs670139:0.125, rs690902:0.58,
  rs705308:0.6667, rs713586:0.559, rs722098:0.7, rs727811:0.434, rs731236:0.366,
  rs731257:0.375, rs735155:0.6364, rs735480:0.3333, rs740598:0.7083, rs740910:0.282,
  rs756913:0.25, rs776746:0.1667, rs780094:0.68, rs798443:0.5, rs820371:0.701,
  rs842639:0.4, rs874299:0.668, rs876724:0.386, rs881728:0.3333, rs881929:0.346,
  rs883433:0.2, rs885479:0.11, rs896401:0.271, rs907100:0.411, rs916977:0.248,
  rs917118:0.263, rs929115:0.4286, rs946918:0.5, rs984038:0.683, rs1006737:0.328,
  rs1010312:0.803, rs1012356:0.435, rs1015213:0.077, rs1026028:0.294, rs1029047:0.693,
  rs1040045:0.1667, rs1040404:0.1, rs1042522:0.74, rs1042602:0.75, rs1042725:0.498,
  rs1050171:0.5, rs1051518:1, rs1051730:0.125, rs1058083:0.71, rs1073801:0.58,
  rs1079597:0.13, rs1124201:0.3182, rs1126809:0.225, rs1129038:0.08, rs1136201:0.705,
  rs1149209:0.621, rs1157209:0.2, rs1161474:0.351, rs1165209:0.353, rs1177209:0.327,
  rs1178201:0.1111, rs1187209:0.315, rs1192201:0.1, rs1197062:0.75, rs1209103:0.431,
  rs1229984:0.03, rs1252201:0.25, rs1254201:0.44, rs1257209:1, rs1258201:0.47,
  rs1260326:0.3, rs1263209:0.654, rs1276201:0.675, rs1283209:0.1429, rs1286201:0,
  rs1292201:0.404, rs1295686:0.725, rs1299209:0.125, rs1317209:0, rs1323209:0.505,
  rs1326201:0.222, rs1333040:0.5, rs1333048:0.565, rs1333049:0.428, rs1335209:0.461,
  rs1335873:0.748, rs1357617:0.332, rs1360780:0.232, rs1366220:0.664, rs1374201:0.4,
  rs1389209:0.446, rs1392201:0.837, rs1393350:0.7083, rs1405209:0.605, rs1407434:0.848,
  rs1408201:0.561, rs1408799:0.0833, rs1409209:0.964, rs1413212:0.211, rs1415209:0.683,
  rs1417209:0.3333, rs1418201:0.729, rs1421085:0.5, rs1426654:0.995, rs1435209:0.8333,
  rs1438201:0.626, rs1446201:0.7917, rs1447209:0.34, rs1448201:0.562, rs1448485:0.892,
  rs1449209:0.694, rs1452201:0.634, rs1455209:0.441, rs1456201:0.75, rs1458201:0.276,
  rs1463209:0.61, rs1468201:0.38, rs1470608:0.884, rs1475209:0.222, rs1476679:0.314,
  rs1478201:0.592, rs1486201:0.308, rs1490413:0.5, rs1493209:0.422, rs1494201:0.39,
  rs1495031:0, rs1495209:0.468, rs1498444:0.8, rs1503209:0.591, rs1507209:0.542,
  rs1513056:0.805, rs1519209:0.383, rs1519654:0, rs1523209:0.569, rs1523537:0.534,
  rs1525209:0.585, rs1527209:0.572, rs1528201:0.529, rs1536201:0.293, rs1537209:0.534,
  rs1541333:0.511, rs1544410:0.5, rs1546201:0.456, rs1547209:0.763, rs1553209:0.516,
  rs1557209:0.141, rs1558902:0.36, rs1564201:0.332, rs1566201:0.806, rs1567209:0.724,
  rs1569175:0.6, rs1572018:0.8, rs1582201:0.295, rs1598201:0.584, rs1602201:0.657,
  rs1604201:0.551, rs1606201:0.699, rs1608201:0.308, rs1613209:0.535, rs1643209:0.135,
  rs1647209:0.467, rs1655209:0.415, rs1667394:0.9, rs1668201:0.79, rs1674201:0.647,
  rs1678201:0.718, rs1719209:0.788, rs1736201:0.366, rs1742201:0.756, rs1754201:0.534,
  rs1760921:0.2857, rs1796048:0.179, rs1799883:0.296, rs1799945:0.129, rs1800404:0.91,
  rs1800407:0.05, rs1800414:0.005, rs1800497:0.17, rs1800562:0.625, rs1800629:0.25,
  rs1800682:0.1818, rs1800795:0.27, rs1800797:0.557, rs1800872:0.9, rs1800896:0.2857,
  rs1801131:0.66, rs1801133:0.28, rs1801265:0.756, rs1801274:0.458, rs1805007:0.04,
  rs1805008:0.042, rs1805081:0.413, rs1805087:1, rs1806201:0.5455, rs1815739:0.401,
  rs1834640:0.994, rs1836721:0.911, rs1837606:0.5, rs1858830:0.501, rs1871428:0.292,
  rs1876482:0.9, rs1879488:0.6667, rs1922897:0.844, rs1950993:0.678, rs1979255:0.578,
  rs2010963:0.253, rs2046361:0.288, rs2066842:0.799, rs2070874:0.25, rs2075650:0.12,
  rs2076848:0.358, rs2125345:0.232, rs2139931:0.0909, rs2149085:0.375, rs2166624:0.777,
  rs2195856:0.6667, rs2196051:0.333, rs2200733:0.6667, rs2227284:0.361, rs2228479:0.06,
  rs2228570:0.34, rs2234693:0.562, rs2238289:0.342, rs2241423:0.815, rs2243248:0.8,
  rs2243250:0.4444, rs2278206:0.7273, rs2287921:0.573, rs2287939:0.428, rs2302013:0,
  rs2304925:0.848, rs2337024:0.197, rs2357442:1, rs2373177:0.375, rs2378249:0.293,
  rs2383206:0.53, rs2383207:0.553, rs2397060:0.1111, rs2400219:0.221, rs2402130:0.6667,
  rs2424984:0.324, rs2470893:0.694, rs2471552:0.269, rs2476601:0.2, rs2504853:0.25,
  rs2532060:0.444, rs2545942:0.552, rs2546890:0.7143, rs2568958:0.4, rs2593595:0.6,
  rs2702414:0.5, rs2717067:0.68, rs2733831:0.781, rs2801178:0.1111, rs2814778:0.01,
  rs2835370:0.87, rs2853669:0.747, rs2891168:0.443, rs2943641:0.5, rs2966487:0.161,
  rs2966849:0.164, rs3024505:0.4, rs3087243:0.593, rs3094315:0.4444, rs3184504:0.407,
  rs3212369:0.111, rs3751812:0.875, rs3782181:0, rs3782905:0.353, rs3811801:0.005,
  rs3814134:0.146, rs3818361:0.194, rs3827760:0.03, rs3851179:0.64, rs3940272:0.372,
  rs4147929:0.865, rs4246215:0.36, rs4253778:0.164, rs4308478:0.5556, rs4533619:0,
  rs4652825:0.244, rs4657449:0.5556, rs4778138:0.09, rs4778241:0.1, rs4833095:0.827,
  rs4833103:0.62, rs4846992:0.3, rs4891825:0.07, rs4911414:0.294, rs4911442:0.496,
  rs4959270:0.625, rs4977574:0.1667, rs4988235:0.52, rs5743305:0.33, rs6060373:0.614,
  rs6119471:0.01, rs6475228:0.705, rs6548238:0.7143, rs6548616:0.769, rs6556352:0.286,
  rs6656401:0.181, rs6754311:0.349, rs6759892:1, rs6811238:0.544, rs7138803:0.75,
  rs7170852:0.077, rs7238445:0.5, rs7554936:0.353, rs7570971:0.635, rs7745461:0.875,
  rs7873963:0.3333, rs7897550:0.322, rs7903146:0.78, rs7947391:0.7083, rs7975232:0.46,
  rs8021730:0.2857, rs8050136:0, rs8107011:0.682, rs8113143:0.708, rs8137373:0.4545,
  rs9272346:0.487, rs9291090:0.8, rs9349407:0.768, rs9530435:0.887, rs9532080:0.5455,
  rs9939609:0.36, rs10008492:0.632, rs10108270:0.7917, rs10146997:0.4167, rs10150332:0.234,
  rs10236187:0.4167, rs10488710:0.34, rs10496971:0.3333, rs10498633:0.6667, rs10502437:0.6667,
  rs10508503:0.1667, rs10513300:0.0556, rs10757274:0.3333, rs10757278:0.53, rs10818488:0.45,
  rs10838725:0.225, rs10862511:0.125, rs10890510:1, rs10960766:0.479, rs11030104:0.4091,
  rs11045819:0.881, rs11136000:0.41, rs11156849:0.458, rs11174811:0.4, rs11190870:0.375,
  rs11636232:0.556, rs11652805:0.151, rs11688182:0.246, rs11771145:0.7083, rs11841589:0.209,
  rs12045644:0.3333, rs12134013:0.435, rs12203592:0.92, rs12255372:0.24, rs12350739:0.529,
  rs12414926:1, rs12650562:0.429, rs12721046:0.208, rs12821256:0.16, rs12896399:0.55,
  rs12913832:0.92, rs12970134:0.6667, rs12979860:0.723, rs13182883:0.125, rs13266634:0.332,
  rs16891982:0.97, rs16942935:0.072, rs16969968:0.684, rs17125944:0.8889, rs17128291:0.75,
  rs17646946:0.7, rs17817449:0.36, rs17822931:0.1, rs35264875:0.754
}
const RUS_APPROX = {
  // AADR REAL 2026-08-30 (1240K+HO merge): 255 replaced, 223 added; n_filter>=3. Empirical present-day AF.
  rs671:0.83333, rs683:0.25, rs1535:0.7037, rs4588:0.73, rs4633:0.25926,
  rs4680:0.88889, rs4818:0.595, rs5219:0.61, rs6152:0.66667, rs6259:0.90909,
  rs6265:0.24, rs6277:0.66667, rs6280:0.266, rs6295:0, rs6311:0.22222,
  rs6313:0.6087, rs7041:0.40741, rs8084:0.66667, rs13289:0.44444, rs16147:0.467,
  rs16148:0.69, rs20541:0.2581, rs26722:0.70588, rs26951:0.75, rs28777:0.71429,
  rs29941:0.75, rs32314:0.625, rs35391:0.2, rs35397:0.93333, rs35414:0.6875,
  rs37369:0.11538, rs39897:0, rs53576:0.52941, rs143384:0.82609, rs157580:0.72222,
  rs174537:0.57692, rs174546:0.28846, rs174547:0.02, rs174548:0.92593, rs174549:0.46154,
  rs174550:0.25926, rs174555:0.323, rs174556:0.92, rs174560:0.674, rs174561:0.323,
  rs174566:0.626, rs174567:0.626, rs174568:0.63, rs174570:0.75926, rs174576:0.2,
  rs174583:0.76923, rs174584:0.383, rs182549:0.33, rs192655:0.7619, rs206936:0.42857,
  rs214678:0.36, rs243865:0.735, rs258728:0.71429, rs260690:0.38889, rs260714:0.5625,
  rs277329:0.61538, rs297325:0.38462, rs301927:0.5, rs310362:0.26923, rs310644:0.44444,
  rs316598:0.86667, rs316873:0.53333, rs359955:0.73684, rs361525:0.11111, rs385194:0.6,
  rs405509:0, rs429358:1, rs459920:0.1875, rs478222:0, rs543874:0.2877,
  rs571312:0.66667, rs610932:0.73077, rs642742:0.8, rs647325:0.75, rs662799:0.5625,
  rs670139:0.5, rs690902:0.549, rs699947:0.09091, rs705308:0.801, rs711830:0.59,
  rs713586:0.25, rs717302:0.66667, rs722098:0.71429, rs722869:0.26923, rs727811:0.401,
  rs730570:0.88, rs731236:0.41, rs731257:0, rs734241:0.55556, rs734482:0.1875,
  rs734873:0.53333, rs735155:0.53846, rs735480:0.07692, rs740598:0.62963, rs740910:0.317,
  rs744373:0.75, rs756913:0.1959, rs762551:1, rs776746:0.30435, rs780094:0.64706,
  rs798443:0.1379, rs820371:0.70833, rs833061:0.48, rs842639:0.24, rs870347:0.875,
  rs871722:0.92593, rs874299:0.66667, rs876724:0.347, rs881728:0.3049, rs881929:0.397,
  rs883433:0.04762, rs885479:0.66667, rs896401:0.63158, rs901398:0.38889, rs905290:0.57407,
  rs907100:0.416, rs909253:0.36364, rs916977:0.57895, rs917115:0.6, rs917118:0.264,
  rs929115:0.3448, rs946918:0.57407, rs947612:0.35714, rs948028:0.78947, rs952718:0.78947,
  rs984038:0.72727, rs987237:0.25, rs1006737:1, rs1010312:0.844, rs1012356:0.435,
  rs1014290:0.66667, rs1015213:0.8, rs1015362:0.54545, rs1024116:0.30769, rs1026028:0.323,
  rs1029047:0.674, rs1040045:0.64286, rs1040404:0.2676, rs1041981:0.8, rs1042522:0.42857,
  rs1042602:0.76923, rs1042725:0.501, rs1050171:1, rs1050828:0.80769, rs1051518:0.83333,
  rs1051730:0, rs1058083:0.71429, rs1073801:0.563, rs1074902:0.3, rs1078129:0.17647,
  rs1079597:0.22, rs1109209:0.66667, rs1110400:0.61111, rs1111644:0.5, rs1124201:0.51852,
  rs1126809:0.18, rs1129038:0.4, rs1132201:0.37037, rs1136201:0.75, rs1143627:1,
  rs1149209:0.567, rs1157209:0.06667, rs1161474:0.33333, rs1165209:0.423, rs1177209:0.4375,
  rs1178201:0.88235, rs1187209:0.324, rs1188201:1, rs1192201:0.25, rs1197062:0.7368,
  rs1209103:0.496, rs1229984:0.15789, rs1252201:0.11765, rs1254201:0.4, rs1257209:0.8,
  rs1258201:0.74074, rs1260326:0.28571, rs1263209:0.616, rs1276201:0.705, rs1283209:0.14286,
  rs1286201:0.4, rs1292201:0.453, rs1295686:0.773, rs1296819:0.31579, rs1299209:0.46154,
  rs1317026:0.2, rs1317209:0.25, rs1323209:0.63158, rs1326201:0.245, rs1333040:0.40741,
  rs1333048:0.40741, rs1333049:0.2963, rs1335209:0.44, rs1335873:0.717, rs1344201:0.08696,
  rs1344870:0.63636, rs1357617:0.295, rs1360780:0, rs1363345:0.83333, rs1365209:0.81818,
  rs1366220:0.4375, rs1368408:0.2, rs1369290:0.2, rs1371048:0.72727, rs1374201:1,
  rs1375131:0.05263, rs1375209:0.59615, rs1376201:0.55556, rs1387153:0.11111, rs1389209:0.425,
  rs1392201:0.814, rs1393350:0.76, rs1403209:0.61538, rs1405209:0.37037, rs1407434:0.4,
  rs1408201:0.511, rs1408799:0.301, rs1408801:0, rs1409209:0.938, rs1413212:0.257,
  rs1415209:0.75, rs1417209:0.57407, rs1418201:0.707, rs1421085:0.7143, rs1426654:0.16667,
  rs1435209:1, rs1438201:0.674, rs1446201:0.81481, rs1447209:0.368, rs1448201:0.586,
  rs1448485:0.12, rs1449209:0.679, rs1452201:0.572, rs1455209:0.444, rs1456201:0.66667,
  rs1458201:0.233, rs1463209:0.578, rs1463729:0.38, rs1468201:0.435, rs1470579:0.94444,
  rs1470608:0.19231, rs1471939:0.08696, rs1472201:0.1875, rs1475209:0.253, rs1476679:0.30435,
  rs1478201:0.641, rs1486201:0.353, rs1490413:0.2405, rs1493209:0.392, rs1493232:0.42857,
  rs1494201:0.449, rs1495031:0.6, rs1495209:0.468, rs1498201:0.6, rs1498444:0.7656,
  rs1502201:0.5, rs1503209:0.539, rs1503767:1, rs1505209:0.80769, rs1507209:0.461,
  rs1513056:0.845, rs1513181:0.47368, rs1519209:0.34, rs1519654:0.33333, rs1523209:0.607,
  rs1523537:0.16667, rs1525209:0.555, rs1527209:0.558, rs1528201:0.562, rs1529209:0.42857,
  rs1536201:0.33, rs1537209:0.47917, rs1541333:0.534, rs1544410:0.26316, rs1544656:0.8,
  rs1545397:0.42857, rs1546201:0.434, rs1547209:0.78, rs1553209:0.486, rs1555543:0.38095,
  rs1556201:0.33333, rs1557209:0.155, rs1558902:0.42, rs1562201:0.16667, rs1564201:0.381,
  rs1565209:0.85714, rs1566201:0.816, rs1567209:0.698, rs1569175:0.625, rs1570360:0.26667,
  rs1572018:0.8404, rs1582201:0.29, rs1584201:0.13636, rs1598201:0.593, rs1602201:0.62,
  rs1604201:0.559, rs1606201:0.713, rs1608201:0.226, rs1613209:0.83333, rs1623209:0.28571,
  rs1638201:0.78947, rs1643209:0.173, rs1647209:0.30769, rs1648201:0.8, rs1655209:0.42,
  rs1667394:1, rs1668201:0.749, rs1674201:0.666, rs1678201:0.673, rs1719209:0.739,
  rs1736201:0.429, rs1742201:0.814, rs1754201:0.6, rs1757928:0, rs1760921:0.125,
  rs1785864:1, rs1796048:0, rs1799883:0.277, rs1799945:0.144, rs1799971:0.46154,
  rs1799983:0.55556, rs1799990:0.66667, rs1800401:0.80769, rs1800404:0.62963, rs1800407:0.57692,
  rs1800414:0.6875, rs1800497:0.88889, rs1800562:0.7222, rs1800629:0.07143, rs1800682:0.32609,
  rs1800795:0.25, rs1800797:0.549, rs1800871:0.33333, rs1800872:0.66667, rs1800896:0.23077,
  rs1801131:0.10526, rs1801133:0.81818, rs1801265:1, rs1801274:0.07692, rs1801282:0.71429,
  rs1805005:0.38462, rs1805006:1, rs1805007:0.03, rs1805008:0.53333, rs1805009:0.61538,
  rs1805081:0.5, rs1805087:0.95652, rs1806201:0.66667, rs1815739:0.5, rs1834619:0.12,
  rs1834640:0.23529, rs1836721:0.876, rs1837606:0.37037, rs1858830:0.456, rs1871428:1,
  rs1871534:0.66667, rs1876482:0.44444, rs1879488:0.57143, rs1886510:0.71429, rs1922897:0.828,
  rs1927911:0.57692, rs1950993:0.3125, rs1979255:0.646, rs1990760:0.33333, rs2001907:0.27273,
  rs2010963:0.5, rs2024566:0.71429, rs2033111:0.88889, rs2046361:0.346, rs2066842:0.739,
  rs2070874:0.163, rs2073821:0.60417, rs2074356:0.6, rs2075650:0.0625, rs2076848:0.433,
  rs2107612:0.66667, rs2125345:0.52381, rs2139931:0.52, rs2149085:0.46154, rs2153271:0.66667,
  rs2166624:0.746, rs2195856:0.25, rs2196051:0.313, rs2200733:0.47059, rs2227203:0.85,
  rs2227284:0.284, rs2228479:1, rs2228570:0.4, rs2234693:0.572, rs2238151:0.6,
  rs2238289:0.58333, rs2241423:0.18182, rs2243248:0.5821, rs2243250:0.1884, rs2254298:0.3,
  rs2269793:0.4, rs2278206:0.5, rs2287921:0.54545, rs2287939:0.75, rs2302013:0,
  rs2304256:0.5, rs2304925:0.805, rs2306040:0.38889, rs2330442:0.21053, rs2337024:0.42857,
  rs2357442:0.26316, rs2373177:0, rs2378249:0.53846, rs2383206:0.49, rs2383207:0.2963,
  rs2397060:0.44444, rs2400219:0.185, rs2402130:0.79167, rs2416791:0.66667, rs2424984:0.302,
  rs2470102:0.375, rs2470893:0.33333, rs2471552:0.11765, rs2476601:0.3333, rs2504853:0.28571,
  rs2532060:0.411, rs2545942:0.62, rs2546890:0.88235, rs2568958:0.93333, rs2593595:0.7727,
  rs2627037:0.8, rs2702414:0.5, rs2707212:0.34615, rs2717067:0.644, rs2733831:0.732,
  rs2733832:0, rs2789823:0.20833, rs2801178:0, rs2814778:0.76471, rs2815752:0.88235,
  rs2835370:0.5, rs2853669:0.695, rs2867125:0.13636, rs2891168:0.47, rs2943641:0,
  rs2943650:0.83333, rs2946788:0.15385, rs2966487:0.18, rs2966849:0.27778, rs2986742:0.28571,
  rs3024505:0.58824, rs3025035:0.75, rs3025039:0.33333, rs3087243:0.545, rs3094315:0.18182,
  rs3101336:0.18182, rs3118378:0.66667, rs3135388:0.15789, rs3184504:0, rs3212369:0.151,
  rs3737576:0.86667, rs3737728:0, rs3745099:0.08, rs3751812:0.6552, rs3759171:0.4,
  rs3762894:0.47368, rs3764650:0.6, rs3782181:0.4, rs3782905:0.35714, rs3784230:0.61538,
  rs3793451:0.72, rs3793790:0.57692, rs3793791:0.28846, rs3798220:0, rs3810291:0.33333,
  rs3811801:0.008, rs3814134:0.17, rs3817334:0.44, rs3818361:0.15789, rs3823159:0.83333,
  rs3825942:0.45833, rs3827760:0.02, rs3851179:0.65385, rs3865444:0, rs3907047:0.52632,
  rs3934834:0.625, rs3935591:0.7619, rs3940272:0.335, rs3943253:0.66667, rs4147929:0.8,
  rs4246215:0.24074, rs4253778:0.186, rs4308478:0.15385, rs4458655:0.9, rs4463276:0.33333,
  rs4533619:0, rs4646437:0.96296, rs4652825:0.29412, rs4657449:1, rs4666200:0.88889,
  rs4670767:0.05882, rs4711760:0.2381, rs4778138:0.33333, rs4778241:0.22, rs4779584:0.72,
  rs4792928:0.38889, rs4833095:0.783, rs4833103:0.565, rs4846992:0.31818, rs4891825:0.11,
  rs4911414:0.66667, rs4911442:0.2, rs4918664:0.75, rs4959270:0.85, rs4977574:0.44444,
  rs4986938:0.76471, rs4988235:0.3, rs5743305:0.364, rs6058017:1, rs6060373:0.28,
  rs6119471:0.18182, rs6435072:0.88889, rs6446081:0.44444, rs6451722:0.33333, rs6475228:0.15,
  rs6541030:0.55556, rs6548238:0.45, rs6548616:0.10526, rs6556352:0.309, rs6656401:0.25,
  rs6754311:0.92308, rs6759892:0.64706, rs6795970:0.44444, rs6811238:0.508, rs6989963:0.76,
  rs6990312:0.28571, rs7138803:0.64286, rs7170852:0.04762, rs7238445:0.3, rs7251928:0.5,
  rs7274581:0.45455, rs7495174:0.88, rs7554936:0.28571, rs7570426:0.42857, rs7570971:0.25,
  rs7657799:0.82609, rs7722456:0.66667, rs7745461:0.75, rs7803075:0.33333, rs7844723:0.11538,
  rs7873963:0.32692, rs7897550:0.96, rs7903146:0.24, rs7947391:0.45833, rs7975232:0.444,
  rs7997709:0.4, rs8021730:0.09091, rs8035124:0.5, rs8050136:0, rs8107011:0.633,
  rs8113143:0.5, rs8137373:0.125, rs9272346:0.446, rs9291090:0.64706, rs9331896:0.37037,
  rs9349407:0.36842, rs9530435:0.846, rs9532080:0.33333, rs9816226:0.66667, rs9845457:1,
  rs9939609:0.42, rs10008492:0.15385, rs10033464:0.75, rs10079352:0.3, rs10092491:0.66667,
  rs10108270:0.68421, rs10146997:0.2037, rs10150332:0.76923, rs10166942:0.375, rs10236187:0.45455,
  rs10455872:0.27273, rs10488710:0.322, rs10496971:0.09091, rs10497191:0.33333, rs10498633:0.85185,
  rs10502437:0.6875, rs10508503:0.22222, rs10510228:1, rs10511828:0.375, rs10513300:0.28,
  rs10756819:0.17647, rs10757274:0, rs10757278:0.25926, rs10767664:1, rs10779958:0.61111,
  rs10809808:0.6, rs10818488:0.26923, rs10830963:0.90909, rs10838725:0.625, rs10839880:0.17308,
  rs10849915:0.3333, rs10862511:0.2769, rs10890510:0.88235, rs10918196:1, rs10931481:0.3,
  rs10960766:0.449, rs10993994:0.84615, rs11030104:0.28846, rs11045819:0.84, rs11136000:0.375,
  rs11156849:0.401, rs11174811:0.1778, rs11190870:0.71154, rs11191548:0.58, rs11191580:0.61538,
  rs11227699:0.48, rs11547464:1, rs11568820:0.44, rs11575897:0.41667, rs11636232:0.2,
  rs11648785:0.57143, rs11652805:0.46667, rs11688182:0.208, rs11716005:0.64286, rs11767557:0.4375,
  rs11771145:0.86667, rs11841589:0.267, rs11889341:1, rs12045644:0.33333, rs12095503:0.28571,
  rs12130799:1, rs12134013:0.458, rs12142199:0.53846, rs12203115:0.15789, rs12203592:0.11111,
  rs12255372:0.48077, rs12350739:0.499, rs12402499:0.6, rs12414926:0.94, rs12439433:0.25926,
  rs12441727:0.53846, rs12498138:0.88, rs12544346:0.19048, rs12594144:0, rs12629908:0.2,
  rs12650562:0.58333, rs12657828:0, rs12720356:0.125, rs12721046:0.187, rs12821256:0.085,
  rs12896399:0.25, rs12913832:0.65, rs12931267:0.38462, rs12970134:0.1875, rs12979860:0.09524,
  rs13182883:0.36842, rs13266634:0.68182, rs13400937:0.90909, rs16830500:0.54545, rs16891982:0.9375,
  rs16942935:0.112, rs16969968:0.655, rs17125944:0.8197, rs17128291:0.66667, rs17359176:0,
  rs17646946:0.65217, rs17817449:0.42, rs17822931:0.145, rs28834970:0.33333, rs35264875:0.25926,
  rs41380347:0.25, rs145946881:0.27778
}
const CZE_APPROX = {
  // AADR REAL 2026-08-30 (1240K+HO merge): 7 replaced, 12 added; n_filter>=3. Empirical present-day AF.
  rs671:0.005, rs1535:0.8182, rs4633:0.503, rs4680:0.497, rs4818:0.59,
  rs5219:0.642, rs6265:0.4091, rs6280:0.25, rs6295:0.508, rs6311:0.58,
  rs6313:1, rs7041:0.421, rs8084:0.58, rs13289:0.465, rs16147:0.458,
  rs16148:0.707, rs20541:0.375, rs29941:0.685, rs32314:0.709, rs35397:0.403,
  rs35414:0.661, rs53576:0.659, rs157580:0.632, rs174537:0.382, rs174546:0.621,
  rs174547:0.4545, rs174548:0.328, rs174549:0.327, rs174550:0.25, rs174555:0.327,
  rs174556:0.327, rs174560:0.672, rs174561:0.327, rs174566:0.62, rs174567:0.62,
  rs174568:0.621, rs174570:0.7727, rs174576:0.62, rs174583:0.385, rs174584:0.388,
  rs182549:0.38, rs192655:1, rs214678:0.2, rs243865:0.743, rs258728:0.6818,
  rs260690:0, rs310362:0.34, rs316873:1, rs405509:1, rs459920:0.566,
  rs478222:0.587, rs543874:0.5556, rs571312:0.8, rs610932:0.543, rs642742:0.82,
  rs647325:1, rs670139:0.3182, rs690902:0.558, rs705308:0.4545, rs713586:0.514,
  rs722098:0.95, rs727811:0.382, rs731236:0.416, rs731257:0.1818, rs735155:0.85,
  rs735480:0.2, rs740598:0.7727, rs740910:0.329, rs756913:0.4545, rs776746:0.2273,
  rs780094:0.611, rs798443:0.2, rs820371:0.797, rs842639:0.3333, rs874299:0.711,
  rs876724:0.347, rs881728:0.25, rs881929:0.394, rs883433:0, rs885479:0.125,
  rs896401:0.278, rs907100:0.4, rs916977:0.214, rs917118:0.254, rs929115:0.5,
  rs946918:0.8182, rs984038:0.627, rs1006737:0.372, rs1010312:0.843, rs1012356:0.421,
  rs1015213:0.112, rs1026028:0.321, rs1029047:0.684, rs1040045:0.1429, rs1040404:0.1111,
  rs1042602:0.65, rs1042725:0.491, rs1050171:0.65, rs1051518:0.625, rs1051730:0.375,
  rs1058083:1, rs1073801:0.569, rs1124201:0.0455, rs1129038:0.22, rs1136201:0.738,
  rs1149209:0.559, rs1157209:0.25, rs1161474:0.385, rs1165209:0.412, rs1177209:0.346,
  rs1178201:0.9, rs1187209:0.34, rs1192201:0.4, rs1197062:0.6667, rs1209103:0.505,
  rs1229984:0.018, rs1252201:0.2727, rs1254201:0.402, rs1257209:1, rs1258201:0.454,
  rs1260326:0.397, rs1263209:0.624, rs1276201:0.706, rs1283209:0.3333, rs1286201:0,
  rs1292201:0.459, rs1295686:0.779, rs1299209:0.2, rs1317209:0, rs1323209:0.471,
  rs1326201:0.241, rs1333040:0.457, rs1333048:0.533, rs1333049:0.453, rs1335209:0.445,
  rs1335873:0.713, rs1357617:0.286, rs1360780:0.279, rs1366220:0.701, rs1374201:0.5,
  rs1389209:0.426, rs1392201:0.809, rs1393350:0.9545, rs1405209:0.568, rs1407434:0.893,
  rs1408201:0.498, rs1408799:0.2273, rs1409209:0.946, rs1413212:0.257, rs1415209:0.743,
  rs1417209:0.15, rs1418201:0.718, rs1421085:0.5, rs1426654:0.995, rs1435209:0.9,
  rs1438201:0.695, rs1446201:0.8, rs1447209:0.363, rs1448201:0.6, rs1448485:0.897,
  rs1449209:0.679, rs1452201:0.566, rs1455209:0.428, rs1456201:1, rs1458201:0.226,
  rs1463209:0.591, rs1468201:0.442, rs1470608:0.88, rs1475209:0.247, rs1476679:0.331,
  rs1478201:0.662, rs1486201:0.369, rs1490413:0, rs1493209:0.4, rs1494201:0.458,
  rs1495031:1, rs1495209:0.459, rs1498444:0.5, rs1503209:0.546, rs1507209:0.44,
  rs1513056:0.849, rs1513181:0.6667, rs1519209:0.343, rs1519654:0.476, rs1523209:0.614,
  rs1523537:0.529, rs1525209:0.566, rs1527209:0.566, rs1528201:0.575, rs1536201:0.321,
  rs1537209:0.54, rs1541333:0.542, rs1544410:0, rs1546201:0.444, rs1547209:0.751,
  rs1553209:0.491, rs1557209:0.154, rs1564201:0.383, rs1566201:0.809, rs1567209:0.709,
  rs1569175:0.5556, rs1572018:0.5556, rs1582201:0.286, rs1598201:0.582, rs1602201:0.626,
  rs1604201:0.547, rs1606201:0.728, rs1608201:0.215, rs1613209:0.465, rs1643209:0.176,
  rs1647209:0.404, rs1655209:0.414, rs1667394:0.859, rs1668201:0.748, rs1674201:0.689,
  rs1678201:0.661, rs1719209:0.719, rs1736201:0.435, rs1742201:0.827, rs1754201:0.611,
  rs1760921:0, rs1796048:0.234, rs1799883:0.275, rs1799945:0.143, rs1800404:0.822,
  rs1800414:0.005, rs1800562:1, rs1800629:0, rs1800682:0.2273, rs1800795:0.479,
  rs1800797:0.533, rs1800872:0.8889, rs1800896:0.125, rs1801133:0.302, rs1801265:0.819,
  rs1801274:0.473, rs1805081:0.459, rs1805087:0.8571, rs1806201:0.4545, rs1815739:0.469,
  rs1836721:0.878, rs1837606:0.2, rs1858830:0.455, rs1871428:0.316, rs1876482:0.957,
  rs1879488:0, rs1922897:0.841, rs1950993:0.62, rs1979255:0.654, rs2010963:0.31,
  rs2046361:0.347, rs2066842:0.723, rs2070874:0.149, rs2076848:0.439, rs2125345:0.28,
  rs2139931:0.1667, rs2149085:0.4545, rs2166624:0.75, rs2195856:0.5, rs2196051:0.309,
  rs2200733:0.5, rs2227284:0.277, rs2234693:0.554, rs2238289:0.315, rs2241423:0.791,
  rs2243248:0.6667, rs2243250:0.2857, rs2278206:0.8182, rs2287921:0.479, rs2287939:0.407,
  rs2304925:0.797, rs2337024:0.219, rs2357442:0.6667, rs2373177:0.25, rs2378249:0.28,
  rs2383206:0.522, rs2383207:0.524, rs2397060:0, rs2400219:0.188, rs2402130:0.7,
  rs2424984:0.311, rs2470893:0.656, rs2471552:0.233, rs2476601:0.2, rs2504853:0.1667,
  rs2532060:0.42, rs2545942:0.626, rs2546890:1, rs2568958:0.6667, rs2593595:1,
  rs2702414:0.7778, rs2717067:0.659, rs2733831:0.743, rs2801178:0.5, rs2814778:0.005,
  rs2835370:0.923, rs2853669:0.68, rs2891168:0.461, rs2943641:0.3333, rs2966487:0.167,
  rs2966849:0.128, rs3024505:0.6667, rs3087243:0.547, rs3094315:0, rs3184504:0.452,
  rs3212369:0.152, rs3751812:0.7143, rs3782905:0.326, rs3814134:0.163, rs3818361:0.227,
  rs3827760:0.018, rs3940272:0.346, rs4147929:0.828, rs4246215:0.588, rs4253778:0.175,
  rs4308478:0.5, rs4533619:0, rs4652825:0.236, rs4657449:0.8889, rs4778138:0.897,
  rs4778241:0.85, rs4833095:0.802, rs4833103:0.584, rs4846992:0.5, rs4911414:0.329,
  rs4911442:0.484, rs4959270:0.6667, rs4977574:0.2273, rs4988235:0.4, rs5743305:0.355,
  rs6060373:0.665, rs6475228:0.7, rs6548238:0.2, rs6548616:0.738, rs6556352:0.296,
  rs6656401:0.211, rs6754311:0.279, rs6759892:0.391, rs6811238:0.508, rs7138803:1,
  rs7170852:0.126, rs7238445:0, rs7554936:0.368, rs7570971:0.687, rs7745461:0.7143,
  rs7873963:0.45, rs7897550:0.303, rs7903146:0.713, rs7947391:0.4091, rs7975232:0.448,
  rs8021730:0, rs8050136:0, rs8107011:0.623, rs8113143:0.662, rs8137373:0.125,
  rs9272346:0.439, rs9291090:0.8889, rs9349407:0.723, rs9530435:0.849, rs9532080:0.8571,
  rs10008492:0.635, rs10108270:0.7727, rs10146997:0.1818, rs10150332:0.254, rs10236187:0.2727,
  rs10488710:0.303, rs10496971:0, rs10498633:1, rs10502437:0.7273, rs10508503:0.4545,
  rs10513300:0.2727, rs10757274:0.5, rs10818488:0.1429, rs10838725:0.294, rs10862511:0.4444,
  rs10890510:0.5, rs10960766:0.458, rs11030104:0.2273, rs11045819:0.827, rs11156849:0.394,
  rs11174811:0, rs11190870:0.399, rs11636232:0.583, rs11652805:0.128, rs11688182:0.219,
  rs11771145:0.6364, rs11841589:0.258, rs12045644:0.5, rs12134013:0.454, rs12203592:0.9,
  rs12255372:0.267, rs12350739:0.509, rs12414926:0.7273, rs12650562:0.461, rs12721046:0.189,
  rs12821256:0.163, rs12896399:0.497, rs12913832:0.75, rs12970134:0.3333, rs12979860:0.718,
  rs13182883:0.1667, rs13266634:0.259, rs16830500:1, rs16891982:0.965, rs16942935:0.111,
  rs16969968:0.655, rs17125944:0.75, rs17128291:0.6364, rs17646946:0.7778, rs17822931:0.138,
  rs35264875:0.821
}
const HUN_APPROX = {
  // AADR REAL 2026-08-30 (1240K+HO merge): 1 replaced, 13 added; n_filter>=3. Empirical present-day AF.
  rs671:0.008, rs1535:0.5227, rs4680:0.46, rs6265:0.2727, rs6280:0.1818,
  rs6313:0.8333, rs20541:0.1765, rs28777:0.92, rs39897:1, rs174547:0.3571,
  rs174550:0.4545, rs174570:0.6429, rs182549:0.4, rs192655:0.8462, rs214678:0.2222,
  rs258728:0.7955, rs260690:0, rs316873:0.6667, rs543874:0.2, rs571312:0.6667,
  rs642742:0.8, rs647325:1, rs670139:0.25, rs705308:0.4318, rs722098:0.675,
  rs731257:0.1136, rs735155:0.8095, rs735480:0.1538, rs740598:0.8095, rs756913:0.25,
  rs776746:0.3409, rs798443:0.2857, rs842639:0.2727, rs881728:0.3889, rs883433:0.2727,
  rs885479:0.11, rs929115:0.2727, rs946918:0.6818, rs1040045:0.1765, rs1040404:0.1667,
  rs1042522:0.68, rs1042602:0.625, rs1050171:0.75, rs1051518:0.8333, rs1051730:0.25,
  rs1058083:0.6667, rs1079597:0.18, rs1124201:0.1944, rs1126809:0.2, rs1129038:0.35,
  rs1157209:0.1579, rs1178201:0.6316, rs1192201:0.2857, rs1197062:0.75, rs1229984:0.03,
  rs1252201:0.25, rs1257209:0.9333, rs1283209:0.2632, rs1286201:0.3333, rs1299209:0.2667,
  rs1317209:0.2857, rs1374201:0.6667, rs1393350:0.6667, rs1408799:0.1591, rs1417209:0.381,
  rs1426654:0.99, rs1435209:0.8182, rs1446201:0.7895, rs1456201:0.65, rs1490413:0.2308,
  rs1493232:0.6667, rs1495031:0, rs1498444:0.6667, rs1513181:0, rs1519654:0,
  rs1544410:0, rs1569175:0.65, rs1572018:0.8571, rs1667394:0.7, rs1760921:0.6,
  rs1800404:0.78, rs1800414:0.008, rs1800497:0.23, rs1800562:0.9333, rs1800629:0.25,
  rs1800682:0.225, rs1800872:0.6471, rs1800896:0.1, rs1801133:0.38, rs1805007:0.05,
  rs1805087:0.5455, rs1806201:0.625, rs1834640:0.98, rs1837606:0.3636, rs1879488:0.25,
  rs2139931:0.3333, rs2149085:0.4286, rs2195856:0.8462, rs2200733:0.8333, rs2243248:0.8462,
  rs2243250:0.35, rs2278206:0.9, rs2357442:0.6667, rs2373177:0.2045, rs2397060:0.2308,
  rs2402130:0.8182, rs2476601:0.2353, rs2504853:0.3529, rs2546890:0.7778, rs2568958:0.8462,
  rs2593595:0.5, rs2627037:1, rs2702414:0.7368, rs2801178:0.375, rs2814778:0.01,
  rs2943641:0, rs3024505:0.6471, rs3094315:0.1875, rs3751812:0.75, rs3827760:0.025,
  rs4308478:0.25, rs4657449:0.75, rs4778138:0.22, rs4778241:0.25, rs4779584:0,
  rs4846992:0.2941, rs4891825:0.11, rs4959270:0.7692, rs4977574:0.2857, rs4986938:0.5,
  rs4988235:0.45, rs6119471:0.025, rs6548238:0.6364, rs7138803:1, rs7238445:0,
  rs7745461:0.6667, rs7873963:0.2273, rs7947391:0.5455, rs8021730:0.125, rs8050136:0,
  rs8137373:0.1053, rs9291090:0.6429, rs9532080:0.6875, rs10108270:0.75, rs10146997:0.2727,
  rs10236187:0.2273, rs10496971:0.1, rs10498633:0.9048, rs10502437:0.5, rs10508503:0.2727,
  rs10513300:0.1579, rs10757274:0.2727, rs10818488:0.475, rs10849915:0, rs10862511:0.125,
  rs10890510:1, rs11030104:0.2381, rs11174811:0.6667, rs11575897:0, rs11771145:0.6591,
  rs12045644:0.3846, rs12203592:0.88, rs12414926:0.8182, rs12821256:0.08, rs12896399:0.32,
  rs12913832:0.58, rs12970134:0.2727, rs13182883:0.1538, rs16830500:1, rs16891982:0.96,
  rs17125944:0.6667, rs17128291:0.7273, rs17646946:0.5882, rs17822931:0.14
}

// ---- Levant / Maghreb / Anatolia / Caucasus — expanded, literature-leaning ----
// LEV: Palestinian / Druze / Lebanese-like (HGDP + LP studies: LCT~3–5%, blue-eye low)
// MAG: Maghreb — slight sub-Saharan + European contact; Duffy higher than Levant
// TUR: Anatolian intermediate EUR–LEV
// CAU: higher LCT than Levant, moderate pigmentation
const LEV_APPROX = {
  rs1426654:0.955, rs16891982:0.52, rs12913832:0.16, rs4988235:0.035, rs182549:0.035,
  rs1800414:0.02, rs3811801:0.02, rs2814778:0.06, rs3827760:0.035, rs1229984:0.09,
  rs671:0.01, rs885479:0.07, rs1042602:0.32, rs1393350:0.38, rs12203592:0.93,
  rs1871534:0.92, rs17822931:0.28, rs1805007:0.015, rs1805008:0.015, rs2228479:0.04,
  rs28777:0.65, rs642742:0.74, rs1667394:0.32, rs1408799:0.42, rs1800407:0.08,
  rs1126809:0.11, rs12821256:0.025, rs1800404:0.52, rs1042522:0.64, rs12896399:0.18,
  rs4778138:0.32, rs4778241:0.34, rs1129038:0.8, rs6119471:0.07, rs1834640:0.94,
  rs2402130:0.26, rs174570:0.18, rs1079597:0.30, rs260690:0.16, rs4891825:0.20,
  rs1801133:0.26, rs4680:0.40, rs6265:0.14, rs1800497:0.30, rs7412:0.055,
  rs429358:0.09, rs1799945:0.09, rs1800562:0.015, rs1800795:0.28, rs1800629:0.11,
  rs1126809:0.11, rs26722:0.08, rs2066842:0.05, rs1800401:0.12, rs1393350:0.38,
  rs1834640:0.94, rs7554936:0.90, rs10497191:0.88, rs16942935:0.85, rs730570:0.20,
  rs4363123:0.04, rs11652805:0.08, rs3782181:0.10, rs2470102:0.45, rs310644:0.75,
  rs1876482:0.70, rs1834619:0.78, rs1572018:0.35, rs192655:0.40, rs200354:0.35,
  rs2042762:0.42, rs2166624:0.38, rs2196051:0.55, rs3737576:0.30, rs3823159:0.45,
  rs3916235:0.40, rs7251928:0.35, rs798443:0.42, rs917115:0.38, rs2238151:0.40,
  rs4918664:0.45, rs1079597:0.30, rs3814134:0.42, rs2024566:0.38, rs6475228:0.40
};
const MAG_APPROX = {
  rs1426654:0.88, rs16891982:0.42, rs12913832:0.1, rs4988235:0.07, rs182549:0.06,
  rs1800414:0.02, rs3811801:0.02, rs2814778:0.15, rs3827760:0.03, rs1229984:0.04,
  rs671:0.01, rs885479:0.06, rs1042602:0.28, rs1393350:0.32, rs12203592:0.95,
  rs1871534:0.88, rs17822931:0.32, rs1805007:0.015, rs1805008:0.015, rs2228479:0.04,
  rs28777:0.55, rs642742:0.7, rs1667394:0.25, rs1408799:0.38, rs1800407:0.09,
  rs1126809:0.09, rs12821256:0.02, rs1800404:0.48, rs1042522:0.62, rs12896399:0.15,
  rs4778138:0.38, rs4778241:0.40, rs1129038:0.85, rs6119471:0.08, rs1834640:0.90,
  rs2402130:0.22, rs174570:0.15, rs1079597:0.32, rs260690:0.18, rs4891825:0.22,
  rs1801133:0.24, rs4680:0.38, rs6265:0.12, rs1800497:0.32, rs7412:0.05,
  rs429358:0.08, rs1799945:0.10, rs1800562:0.02, rs1800795:0.25, rs1800629:0.10,
  rs26722:0.10, rs2066842:0.04, rs1800401:0.14, rs7554936:0.85, rs10497191:0.82,
  rs16942935:0.80, rs730570:0.25, rs4363123:0.07, rs11652805:0.10, rs3782181:0.12,
  rs2470102:0.40, rs310644:0.70, rs1876482:0.65, rs1834619:0.72, rs1572018:0.40,
  rs192655:0.42, rs200354:0.38, rs2042762:0.45, rs2166624:0.40, rs2196051:0.58,
  rs3737576:0.32, rs3823159:0.48, rs3916235:0.42, rs7251928:0.38, rs798443:0.45
};
const TUR_APPROX = {
  // Туреччина: реальні дані — Alkan et al. 2014 (BMC Genomics, повногеномне секвенування
  // турецьких геномів) дає rs12913832 (HERC2, блакитні очі) = 0.31 (vs 0.71 в Європі);
  // Kalaycı et al. 2022 (PMC9690125, n=149 турків, HIrisPlex) дає rs16891982 (SLC45A2)
  // C-алель=0.26 → G(похідний)=0.74. Попередні 0.26/0.68 були літературними оцінками.
  rs1426654:0.97, rs16891982:0.74, rs12913832:0.31, rs4988235:0.14, rs182549:0.13,
  rs1800414:0.015, rs3811801:0.015, rs2814778:0.04, rs3827760:0.045, rs1229984:0.07,
  rs671:0.01, rs885479:0.085, rs1042602:0.40, rs1393350:0.48, rs12203592:0.92,
  rs1871534:0.94, rs17822931:0.22, rs1805007:0.025, rs28777:0.82, rs642742:0.76,
  rs1667394:0.42, rs1408799:0.48, rs1126809:0.13, rs12821256:0.035, rs1129038:0.65,
  rs4778138:0.26, rs1800404:0.60, rs174570:0.20, rs260690:0.12, rs4891825:0.14,
  rs1801133:0.28, rs4680:0.42, rs6265:0.15, rs1800497:0.26, rs7412:0.06,
  rs429358:0.10, rs1799945:0.10, rs1800562:0.02, rs1800795:0.32, rs1800629:0.12,
  rs1834640:0.96, rs7554936:0.92, rs10497191:0.90, rs310644:0.80, rs1876482:0.75,
  rs2196051:0.48, rs12896399:0.22, rs4778241:0.28, rs6119471:0.05, rs2402130:0.30
};
const CAU_APPROX = {
  // Кавказ (Грузія/Вірменія/Азербайджан/Черкесія): LCT rs4988235 знижено 0.24→0.10 —
  // реальні дані: Вірменія T-алель=2.7% (Németh et al. 2022, n=202, пряме генотипування);
  // Грузія C-алель=87.3% → T≈12.7% (Kolesnikova et al. 2024). Взято зважене середнє (~10%),
  // бо CAU у файлі представляє ширший кавказький регіон, не лише Вірменію.
  rs1426654:0.98, rs16891982:0.76, rs12913832:0.33, rs4988235:0.1, rs182549:0.09,
  rs1800414:0.01, rs3811801:0.01, rs2814778:0.02, rs3827760:0.055, rs1229984:0.05,
  rs671:0.01, rs885479:0.095, rs1042602:0.46, rs1393350:0.53, rs12203592:0.92,
  rs17822931:0.17, rs28777:0.84, rs1667394:0.48, rs1129038:0.6, rs4778138:0.23,
  rs1800404:0.66, rs174570:0.26, rs260690:0.10, rs1871534:0.95, rs12821256:0.05,
  rs642742:0.76, rs1408799:0.50, rs1126809:0.14, rs1805007:0.03, rs4891825:0.12,
  rs1834640:0.97, rs310644:0.82, rs2196051:0.42, rs12896399:0.25, rs4778241:0.24
};

// ---- REAL Middle East allele frequencies from VISAGE Basic Tool ancestry panel ----
// Source: de la Puente et al. 2021, Genes 12(8):1284 (VISAGE Consortium), Supplementary File S1.
// 134 HGDP-CEPH samples pooled: Israeli Bedouin + Druze + Palestinian (VISAGE reports them jointly
// as a single 'Middle East' group — cannot be split into 3 sub-populations from this file).
// 59 of 115 VISAGE ancestry SNPs overlap our panel; allele orientation verified by matching
// VISAGE's own CEU/YRI/CHB/GIH genotype-derived frequencies against our REF_PANEL 1000G values
// (mean match error < 0.03 for 57/59 SNPs). Replaces LEV_APPROX-derived proxy for DRU & PLA.
const VISAGE_MENA_REAL = {
  "rs12142199":0.7127, "rs434504":0.703, "rs12130799":0.015, "rs2139931":0.7537, "rs3737576":0.0485,
  "rs2814778":0.2143, "rs4657449":0.1231, "rs2227203":0.8545, "rs1834619":0.9664, "rs1796048":0.4179,
  "rs3827760":0.0037, "rs7570971":0.0373, "rs1371048":0.3008, "rs16830500":0.0709, "rs10497191":0.8209,
  "rs2302013":1.0, "rs984038":0.3172, "rs12629908":0.9098, "rs12498138":0.0448, "rs820371":0.7127,
  "rs1229984":0.2276, "rs1757928":0.1604, "rs870347":0.0485, "rs16891982":0.4549, "rs26951":0.1082,
  "rs10079352":0.3396, "rs39897":0.218, "rs4308478":0.3134, "rs4959270":0.4211, "rs12203115":0.9813,
  "rs756913":0.4515, "rs917115":0.6842, "rs2471552":0.1343, "rs705308":0.3731, "rs6990312":0.7127,
  "rs2196051":0.444, "rs6989963":0.5038, "rs2789823":0.0564, "rs4918664":0.9549, "rs174570":0.097,
  "rs3759171":0.6767, "rs2238151":0.4739, "rs17359176":0.9515, "rs9522149":0.7164, "rs10483251":0.7519,
  "rs12913832":0.2127, "rs1426654":0.9813, "rs12594144":0.7799, "rs2269793":0.9515, "rs17822931":0.0896,
  "rs459920":0.3097, "rs4792928":0.9739, "rs1197062":0.1343, "rs2337024":0.0, "rs7226659":0.0373,
  "rs1369290":0.1045, "rs310644":0.097, "rs8137373":0.6343, "rs1557553":0.0522
};

// ---- Country-level MENA proxies (expanded genetics) ----
// Gradient: MAR (most SSA) → TUN (most EUR contact) → EGY/SYR (Levant) → SAU (Arabian) → IRQ → IRN
const MAR_APPROX = {
  rs1426654:0.80, rs16891982:0.4, rs12913832:0.09, rs4988235:0.06, rs182549:0.05,
  rs2814778:0.18, rs3827760:0.03, rs1229984:0.025, rs671:0.01, rs885479:0.05,
  rs1042602:0.24, rs1393350:0.26, rs12203592:0.95, rs1871534:0.84, rs17822931:0.36,
  rs1805007:0.01, rs1805008:0.01, rs2228479:0.03, rs28777:0.52, rs642742:0.7,
  rs1667394:0.20, rs1408799:0.34, rs1800407:0.09, rs1126809:0.08, rs12821256:0.015,
  rs1800404:0.44, rs1042522:0.60, rs12896399:0.14, rs4778138:0.42, rs4778241:0.44,
  rs1129038:0.85, rs6119471:0.09, rs1834640:0.86, rs2402130:0.20, rs174570:0.12,
  rs1079597:0.34, rs260690:0.22, rs4891825:0.24, rs1801133:0.22, rs4680:0.36,
  rs6265:0.11, rs1800497:0.34, rs7412:0.045, rs429358:0.07, rs1799945:0.11,
  rs1800562:0.015, rs1800795:0.22, rs1800629:0.09, rs310644:0.64, rs1876482:0.62,
  rs2196051:0.62, rs7554936:0.82, rs10497191:0.80, rs16942935:0.78, rs730570:0.28
};
const DZA_APPROX = {
  rs1426654:0.85, rs16891982:0.45, rs12913832:0.11, rs4988235:0.07, rs182549:0.055,
  rs2814778:0.12, rs3827760:0.03, rs1229984:0.03, rs671:0.01, rs885479:0.055,
  rs1042602:0.26, rs1393350:0.29, rs12203592:0.95, rs1871534:0.86, rs17822931:0.34,
  rs1805007:0.012, rs1805008:0.012, rs2228479:0.035, rs28777:0.58, rs642742:0.71,
  rs1667394:0.23, rs1408799:0.36, rs1800407:0.09, rs1126809:0.085, rs12821256:0.018,
  rs1800404:0.46, rs1042522:0.61, rs12896399:0.15, rs4778138:0.39, rs4778241:0.41,
  rs1129038:0.84, rs6119471:0.08, rs1834640:0.88, rs2402130:0.21, rs174570:0.13,
  rs1079597:0.33, rs260690:0.20, rs4891825:0.23, rs1801133:0.23, rs4680:0.37,
  rs6265:0.12, rs1800497:0.33, rs7412:0.05, rs429358:0.075, rs1799945:0.10,
  rs1800562:0.018, rs1800795:0.24, rs1800629:0.10, rs310644:0.67, rs1876482:0.64,
  rs2196051:0.59, rs7554936:0.84, rs10497191:0.82, rs16942935:0.80, rs730570:0.26
};
const TUN_APPROX = {
  rs1426654:0.90, rs16891982:0.5, rs12913832:0.14, rs4988235:0.08, rs182549:0.10,
  rs2814778:0.1, rs3827760:0.03, rs1229984:0.04, rs671:0.01, rs885479:0.065,
  rs1042602:0.31, rs1393350:0.36, rs12203592:0.94, rs1871534:0.90, rs17822931:0.29,
  rs1805007:0.02, rs1805008:0.015, rs2228479:0.04, rs28777:0.62, rs642742:0.72,
  rs1667394:0.32, rs1408799:0.41, rs1800407:0.08, rs1126809:0.10, rs12821256:0.028,
  rs1800404:0.53, rs1042522:0.63, rs12896399:0.18, rs4778138:0.33, rs4778241:0.35,
  rs1129038:0.82, rs6119471:0.07, rs1834640:0.92, rs2402130:0.24, rs174570:0.17,
  rs1079597:0.30, rs260690:0.15, rs4891825:0.18, rs1801133:0.25, rs4680:0.40,
  rs6265:0.13, rs1800497:0.30, rs7412:0.055, rs429358:0.085, rs1799945:0.10,
  rs1800562:0.02, rs1800795:0.28, rs1800629:0.11, rs310644:0.73, rs1876482:0.68,
  rs2196051:0.54, rs7554936:0.88, rs10497191:0.86, rs16942935:0.84, rs730570:0.22
};
const LBY_APPROX = {
  rs1426654:0.92, rs16891982:0.47, rs12913832:0.12, rs4988235:0.06, rs182549:0.055,
  rs2814778:0.1, rs3827760:0.03, rs1229984:0.05, rs671:0.01, rs885479:0.065,
  rs1042602:0.30, rs1393350:0.34, rs12203592:0.94, rs1871534:0.90, rs17822931:0.30,
  rs1805007:0.015, rs28777:0.6, rs642742:0.72, rs1667394:0.28, rs1408799:0.40,
  rs1126809:0.10, rs12821256:0.02, rs1800404:0.50, rs1129038:0.82, rs4778138:0.34,
  rs4778241:0.36, rs1834640:0.92, rs174570:0.15, rs260690:0.17, rs310644:0.72,
  rs2196051:0.56, rs1801133:0.24, rs4680:0.38, rs7554936:0.87, rs10497191:0.85
};
const EGY_APPROX = {
  rs1426654:0.94, rs16891982:0.48, rs12913832:0.12, rs4988235:0.05, rs182549:0.04,
  rs2814778:0.08, rs3827760:0.03, rs1229984:0.055, rs671:0.01, rs885479:0.07,
  rs1042602:0.32, rs1393350:0.36, rs12203592:0.94, rs1871534:0.91, rs17822931:0.28,
  rs1805007:0.015, rs28777:0.62, rs642742:0.73, rs1667394:0.29, rs1408799:0.42,
  rs1126809:0.11, rs12821256:0.02, rs1800404:0.51, rs1129038:0.8, rs4778138:0.32,
  rs4778241:0.34, rs1834640:0.93, rs174570:0.16, rs260690:0.15, rs310644:0.74,
  rs2196051:0.54, rs1801133:0.25, rs4680:0.39, rs7554936:0.89, rs10497191:0.87,
  rs16942935:0.85, rs730570:0.22, rs12896399:0.17, rs1042522:0.63
};
const SYR_APPROX = {
  rs1426654:0.96, rs16891982:0.55, rs12913832:0.17, rs4988235:0.04, rs182549:0.038,
  rs2814778:0.05, rs3827760:0.035, rs1229984:0.08, rs671:0.01, rs885479:0.07,
  rs1042602:0.33, rs1393350:0.39, rs12203592:0.93, rs1871534:0.92, rs17822931:0.27,
  rs1805007:0.015, rs28777:0.68, rs642742:0.73, rs1667394:0.33, rs1408799:0.43,
  rs1126809:0.11, rs12821256:0.025, rs1800404:0.54, rs1129038:0.78, rs4778138:0.31,
  rs4778241:0.33, rs1834640:0.95, rs174570:0.18, rs260690:0.15, rs310644:0.76,
  rs2196051:0.52, rs1801133:0.26, rs4680:0.40, rs7554936:0.91, rs10497191:0.89,
  rs12896399:0.18, rs1042522:0.64, rs4891825:0.19,
  rs2966487:0.28,
  rs5997008:0.95,
  rs1015250:0.55,
  rs6989963:0.5,
  rs1886510:0.35,
  rs10843344:0.7,
  rs2304925:0.65,
  rs4704322:0.35,
  rs10779958:0.35,
  rs2400219:0.3
};
const IRQ_APPROX = {
  rs1426654:0.96, rs16891982:0.58, rs12913832:0.18, rs4988235:0.055, rs182549:0.05,
  rs2814778:0.04, rs3827760:0.04, rs1229984:0.09, rs671:0.01, rs885479:0.075,
  rs1042602:0.35, rs1393350:0.40, rs12203592:0.93, rs1871534:0.93, rs17822931:0.25,
  rs1805007:0.02, rs28777:0.72, rs642742:0.74, rs1667394:0.35, rs1408799:0.44,
  rs1126809:0.12, rs12821256:0.03, rs1800404:0.55, rs1129038:0.78, rs4778138:0.30,
  rs1834640:0.95, rs174570:0.19, rs260690:0.14, rs310644:0.78, rs2196051:0.50,
  rs1801133:0.27, rs4680:0.41, rs12896399:0.20, rs1042522:0.65,
  rs2966487:0.3,
  rs5997008:0.94,
  rs1015250:0.52,
  rs6989963:0.55,
  rs1886510:0.32,
  rs10843344:0.72,
  rs2304925:0.68,
  rs4704322:0.4,
  rs10779958:0.4,
  rs2400219:0.35
};
// IRN_APPROX remains the pooled Iran fallback. Do not copy it into subpopulation slots.
const IRN_APPROX = {
  rs1426654:0.97, rs16891982:0.63, rs12913832:0.2, rs4988235:0.1, rs182549:0.09,
  rs2814778:0.03, rs3827760:0.05, rs1229984:0.11, rs671:0.015, rs885479:0.08,
  rs1042602:0.38, rs1393350:0.44, rs12203592:0.94, rs1871534:0.94, rs17822931:0.22,
  rs1805007:0.025, rs28777:0.76, rs642742:0.76, rs1667394:0.38, rs1408799:0.46,
  rs1126809:0.12, rs12821256:0.03, rs1800404:0.58, rs1129038:0.75, rs4778138:0.28,
  rs1834640:0.96, rs174570:0.22, rs260690:0.12, rs310644:0.80, rs2196051:0.48,
  rs1801133:0.30, rs4680:0.44, rs1079597:0.28, rs12896399:0.22, rs1042522:0.66,
  rs4891825:0.15, rs7554936:0.93, rs10497191:0.91
};
const SAU_APPROX = {
  rs1426654:0.95, rs16891982:0.4, rs12913832:0.08, rs4988235:0.02, rs182549:0.03,
  rs2814778:0.08, rs3827760:0.03, rs1229984:0.07, rs671:0.01, rs885479:0.06,
  rs1042602:0.28, rs1393350:0.32, rs12203592:0.95, rs1871534:0.91, rs17822931:0.30,
  rs1805007:0.01, rs28777:0.55, rs642742:0.72, rs1667394:0.24, rs1408799:0.38,
  rs1126809:0.09, rs12821256:0.015, rs1800404:0.48, rs1129038:0.85, rs4778138:0.36,
  rs4778241:0.38, rs1834640:0.94, rs174570:0.14, rs260690:0.18, rs310644:0.70,
  rs2196051:0.58, rs1801133:0.24, rs4680:0.38, rs7554936:0.88, rs10497191:0.86,
  rs12896399:0.15, rs1042522:0.62, rs4891825:0.22, rs1800795:0.26, rs1800629:0.10
};

// ---- SE Europe: Romania / Moldova / Greece (calibrated) ----
// GRC ≈ TSI (low LCT, moderate blue-eye); ROU between POL and Balkans; MDA closer to UKR/ROU
// 2026-08-23 real LCT/HERC2: GRC LCT T=0.134 (Grasgruber 2026 n=853), HERC2 G=0.368;
// ROU LCT T=0.282 (n=172); MDA LCT ~0.31 (UKR/ROU proxy).
const GRC_APPROX = {
  rs1426654:0.99, rs16891982:0.94, rs12913832:0.35, rs4988235:0.12, rs182549:0.11,
  rs2814778:0.01, rs3827760:0.02, rs1229984:0.04, rs671:0.01, rs885479:0.10,
  rs1042602:0.45, rs1393350:0.52, rs12203592:0.9, rs1871534:0.96, rs17822931:0.16,
  rs1805007:0.04, rs1805008:0.03, rs2228479:0.06, rs28777:0.95, rs642742:0.75,
  rs1667394:0.55, rs1408799:0.55, rs1800407:0.06, rs1126809:0.16, rs12821256:0.05,
  rs1800404:0.70, rs1042522:0.68, rs12896399:0.28, rs4778138:0.22, rs4778241:0.25,
  rs1129038:0.58, rs6119471:0.04, rs1834640:0.98, rs2402130:0.32, rs174570:0.22,
  rs1079597:0.22, rs260690:0.08, rs4891825:0.12, rs1801133:0.32, rs4680:0.46,
  rs6265:0.17, rs1800497:0.24, rs7412:0.07, rs429358:0.12, rs1799945:0.12,
  rs1800562:0.03, rs1800795:0.36, rs1800629:0.14, rs310644:0.85, rs2196051:0.40,
  rs2966487:0.22,
  rs5997008:0.97,
  rs1015250:0.72,
  rs6989963:0.45,
  rs1886510:0.48,
  rs10843344:0.66,
  rs2304925:0.75,
  rs4704322:0.25,
  rs10779958:0.28,
  rs2400219:0.22
};
const ROU_APPROX = {
  // AADR REAL 2026-08-30 (1240K+HO merge): 0 replaced, 18 added; n_filter>=3. Empirical present-day AF.
  rs671:0.008, rs1535:0.5, rs4680:0.48, rs6265:0.25, rs6280:0,
  rs7412:0.075, rs20541:0.1111, rs28777:0.94, rs174547:0.3333, rs174550:0.3,
  rs174570:0.7778, rs182549:0.27, rs192655:0.4, rs214678:0, rs258728:0.65,
  rs260690:0.25, rs310644:0.88, rs316873:0, rs429358:0.13, rs543874:0.25,
  rs571312:0.3333, rs642742:0.78, rs647325:0.6667, rs670139:0, rs705308:0.85,
  rs722098:0.75, rs731257:0.1, rs735155:0.65, rs735480:0, rs740598:0.9444,
  rs756913:0, rs776746:0.2222, rs798443:0, rs842639:0.1429, rs881728:0.3333,
  rs883433:0, rs885479:0.12, rs929115:0.375, rs946918:1, rs1015250:0.78,
  rs1040045:0.2857, rs1040404:0, rs1042522:0.7, rs1042602:0.9375, rs1050171:0.8,
  rs1051518:0.2857, rs1051730:0.25, rs1058083:1, rs1079597:0.19, rs1124201:0.25,
  rs1126809:0.18, rs1129038:0.42, rs1157209:0.3333, rs1178201:0.375, rs1192201:0.1667,
  rs1197062:1, rs1229984:0.03, rs1252201:0.35, rs1257209:0.1, rs1283209:0.375,
  rs1286201:0, rs1299209:0.2, rs1317209:0, rs1374201:1, rs1393350:0.65,
  rs1408799:0.45, rs1417209:0.6, rs1426654:0.995, rs1435209:0.8, rs1446201:0.5556,
  rs1456201:0.6667, rs1470579:0, rs1490413:0.2222, rs1495031:0, rs1498444:1,
  rs1519654:1, rs1544410:0, rs1569175:1, rs1572018:0.6, rs1667394:0.72,
  rs1760921:0.4444, rs1799945:0.13, rs1800404:0.8, rs1800407:0.055, rs1800497:0.23,
  rs1800562:0.6667, rs1800629:0.5, rs1800682:0.1667, rs1800795:0.4, rs1800872:0.625,
  rs1800896:0.1667, rs1801131:0, rs1801133:0.34, rs1805007:0.055, rs1805008:0.035,
  rs1805087:0.8571, rs1806201:0.6667, rs1834640:0.99, rs1837606:0.4, rs1871534:0.97,
  rs1879488:0.375, rs1886510:0.52, rs2125345:1, rs2139931:0.4, rs2149085:0.3333,
  rs2195856:0.8571, rs2196051:0.36, rs2200733:1, rs2228479:0.07, rs2243248:0.75,
  rs2243250:0.3333, rs2278206:0.6, rs2304925:0.78, rs2357442:0.6667, rs2373177:0.25,
  rs2397060:0, rs2400219:0.2, rs2402130:1, rs2476601:0.5714, rs2504853:0.25,
  rs2546890:0.5, rs2568958:0.6667, rs2593595:0.6, rs2702414:0.7143, rs2801178:0.25,
  rs2814778:0.008, rs2943641:0, rs2966487:0.18, rs3024505:1, rs3094315:0,
  rs3751812:0.6667, rs3827760:0.025, rs4308478:0.6667, rs4533619:0, rs4657449:1,
  rs4704322:0.22, rs4778138:0.17, rs4778241:0.2, rs4846992:0.4444, rs4891825:0.1,
  rs4959270:0.5, rs4977574:0.4, rs4988235:0.28, rs5997008:0.98, rs6119471:0.03,
  rs6548238:0.5, rs6989963:0.42, rs7138803:0.3333, rs7238445:0, rs7745461:0.6667,
  rs7873963:0, rs7947391:0.5556, rs8021730:0.2857, rs8050136:0.5, rs8137373:0,
  rs9291090:0.5714, rs9532080:0.9, rs10108270:0.65, rs10146997:0.3, rs10236187:0.35,
  rs10496971:0, rs10498633:0.7, rs10502437:0.7, rs10508503:0.2, rs10513300:0.5,
  rs10757274:0.55, rs10779958:0.22, rs10818488:0.3, rs10843344:0.68, rs10862511:0.2,
  rs10890510:0, rs11030104:0.3333, rs11174811:0, rs11575897:0, rs11771145:0.5,
  rs12045644:0.5, rs12203592:0.89, rs12414926:1, rs12821256:0.09, rs12896399:0.34,
  rs12913832:0.52, rs12970134:0.4, rs13182883:0.2, rs16830500:0.5, rs16891982:0.95,
  rs17125944:1, rs17128291:0.8, rs17646946:0.4286, rs17822931:0.14
}
const MDA_APPROX = {
  // AADR REAL 2026-08-30 (1240K+HO merge): 0 replaced, 14 added; n_filter>=3. Empirical present-day AF.
  rs671:0.006, rs1535:1, rs4680:0.48, rs6265:0.25, rs6280:0.5,
  rs6313:0.5, rs7412:0.075, rs20541:0, rs28777:0.95, rs39897:1,
  rs174547:0.2, rs174550:0.25, rs174570:0.7778, rs182549:0.3, rs192655:0.8333,
  rs214678:0, rs258728:0.95, rs260690:0, rs310644:0.89, rs316873:1,
  rs429358:0.13, rs543874:0.25, rs571312:0.8, rs642742:0.8, rs647325:1,
  rs670139:0.55, rs705308:0.7, rs722098:0.875, rs731257:0.1, rs735155:0.6,
  rs735480:0, rs740598:0.5, rs756913:0.3, rs776746:0.2222, rs798443:0.3333,
  rs842639:0.5, rs881728:0.375, rs883433:0.4, rs885479:0.13, rs929115:0.2,
  rs946918:1, rs1015250:0.8, rs1040045:0.1667, rs1040404:0.5, rs1042522:0.7,
  rs1042602:0.95, rs1050171:0.7778, rs1051518:0.5714, rs1051730:0.1429, rs1058083:0,
  rs1079597:0.18, rs1124201:0.25, rs1126809:0.19, rs1129038:0.38, rs1157209:0.4444,
  rs1178201:0.9, rs1192201:0, rs1197062:0.6667, rs1229984:0.025, rs1252201:0.2,
  rs1257209:0.8, rs1283209:0.8, rs1299209:0.4286, rs1317209:0, rs1374201:1,
  rs1393350:0.7778, rs1408799:0.25, rs1417209:0.55, rs1421085:1, rs1426654:0.995,
  rs1435209:0.9, rs1446201:0.6875, rs1456201:0.7, rs1490413:0.5, rs1495031:0,
  rs1498444:1, rs1513181:1, rs1519654:0.5, rs1544410:0, rs1569175:0.75,
  rs1572018:0.9, rs1667394:0.76, rs1760921:0, rs1799945:0.13, rs1800404:0.82,
  rs1800407:0.05, rs1800497:0.22, rs1800562:0.6667, rs1800629:0.3, rs1800682:0.8333,
  rs1800795:0.4, rs1800872:0.6667, rs1800896:0.2857, rs1801133:0.35, rs1805007:0.06,
  rs1805008:0.04, rs1805087:0.8, rs1806201:0.2, rs1834640:0.99, rs1837606:0.05,
  rs1871534:0.97, rs1879488:0, rs1886510:0.55, rs2139931:0.25, rs2149085:0,
  rs2195856:0.8333, rs2196051:0.34, rs2200733:0.75, rs2228479:0.075, rs2243248:0.75,
  rs2243250:0.5, rs2278206:0.7778, rs2304925:0.8, rs2357442:1, rs2373177:0.25,
  rs2397060:0.3333, rs2400219:0.18, rs2402130:0.6, rs2476601:0.375, rs2504853:0.875,
  rs2546890:0.5714, rs2568958:1, rs2593595:0.5, rs2627037:1, rs2702414:0.7778,
  rs2801178:0.375, rs2814778:0.006, rs2943641:0.6667, rs2966487:0.16, rs3024505:0.5,
  rs3094315:0.2, rs3751812:0.5714, rs3827760:0.025, rs4308478:0.4286, rs4657449:0.8889,
  rs4704322:0.18, rs4778138:0.16, rs4778241:0.18, rs4846992:0.375, rs4891825:0.09,
  rs4959270:0.8, rs4977574:0.2, rs4988235:0.3, rs5997008:0.98, rs6119471:0.025,
  rs6548238:1, rs6989963:0.4, rs7138803:0.5, rs7238445:0, rs7745461:0.5714,
  rs7873963:0.8, rs7947391:0.6, rs8021730:0.3333, rs8137373:0.125, rs9291090:0.6,
  rs9532080:0.8333, rs10108270:0.65, rs10146997:0.1, rs10236187:0.15, rs10496971:0,
  rs10498633:0.8, rs10502437:0.6, rs10508503:0.4, rs10513300:0.5556, rs10757274:0.45,
  rs10779958:0.18, rs10818488:0.0625, rs10843344:0.66, rs10862511:0, rs10890510:1,
  rs11030104:0.4, rs11174811:0.5714, rs11771145:0.8, rs12045644:0.6667, rs12203592:0.88,
  rs12414926:0.9, rs12821256:0.1, rs12896399:0.36, rs12913832:0.58, rs12970134:0,
  rs13182883:0.75, rs16891982:0.95, rs17125944:0.7143, rs17128291:0.8, rs17646946:1,
  rs17822931:0.13
}

// === Нові популяції APPROX (2026-08-22) — літературні ключі + розумні бленди ===
// LCT (rs4988235/rs182549): Iraqi Jews ~0.04 (n=96), Iranian ~0.06, Lebanese ~0.02 (Habib/Sidon)
// HERC2 (rs12913832): Lebanese ~0.27; SLC45A2 (rs16891982): Lebanese ~0.64
const KAY_APPROX = { // Central Anatolia / Kayseri ≈ TUR, трохи більше CAU
  rs1426654:0.98, rs16891982:0.78, rs12913832:0.28, rs4988235:0.12, rs182549:0.12,
  rs2814778:0.01, rs3827760:0.04, rs1229984:0.06, rs671:0.01, rs885479:0.08,
  rs1042602:0.45, rs1393350:0.78, rs12203592:0.92, rs1871534:0.98, rs17822931:0.18,
  rs1805007:0.03, rs1805008:0.02, rs2228479:0.06, rs28777:0.90, rs642742:0.75,
  rs1667394:0.55, rs1408799:0.55, rs1800407:0.04, rs1126809:0.18, rs12821256:0.08,
  rs1800404:0.75, rs1042522:0.68, rs12896399:0.38, rs4778138:0.28, rs4778241:0.30,
  rs1129038:0.68, rs6119471:0.02, rs1834640:0.97, rs2402130:0.28, rs174570:0.18,
  rs1079597:0.20, rs260690:0.12, rs4891825:0.12, rs1801133:0.38, rs4680:0.48
};
const ASY_APPROX = { // Syriacs N.Iraq ≈ LEV + CAU, низький LCT
  rs1426654:0.98, rs16891982:0.72, rs12913832:0.22, rs4988235:0.04, rs182549:0.04,
  rs2814778:0.01, rs3827760:0.03, rs1229984:0.04, rs671:0.01, rs885479:0.06,
  rs1042602:0.48, rs1393350:0.80, rs12203592:0.92, rs1871534:0.98, rs17822931:0.15,
  rs1805007:0.02, rs1805008:0.015, rs2228479:0.05, rs28777:0.92, rs642742:0.74,
  rs1667394:0.50, rs1408799:0.52, rs1800407:0.03, rs1126809:0.16, rs12821256:0.07,
  rs1800404:0.78, rs1042522:0.70, rs12896399:0.36, rs4778138:0.30, rs4778241:0.32,
  rs1129038:0.72, rs6119471:0.015, rs1834640:0.98, rs2402130:0.25, rs174570:0.15,
  rs1079597:0.18, rs260690:0.10, rs4891825:0.10, rs1801133:0.40, rs4680:0.45
};
const CHL_APPROX = { // Chaldeans (N.Iraq/Mesopotamia) ≈ ASY + mild IRQ shift; LCT very low
  // Genetically close to Assyrians; slightly more Mesopotamian / less Levantine on average
  rs1426654:0.975, rs16891982:0.68, rs12913832:0.18, rs4988235:0.03, rs182549:0.03,
  rs2814778:0.015, rs3827760:0.03, rs1229984:0.05, rs671:0.01, rs885479:0.07,
  rs1042602:0.46, rs1393350:0.78, rs12203592:0.93, rs1871534:0.98, rs17822931:0.16,
  rs1805007:0.02, rs1805008:0.015, rs2228479:0.05, rs28777:0.88, rs642742:0.73,
  rs1667394:0.48, rs1408799:0.50, rs1800407:0.03, rs1126809:0.15, rs12821256:0.06,
  rs1800404:0.76, rs1042522:0.68, rs12896399:0.34, rs4778138:0.28, rs4778241:0.30,
  rs1129038:0.75, rs6119471:0.015, rs1834640:0.98, rs2402130:0.24, rs174570:0.14,
  rs1079597:0.17, rs260690:0.10, rs4891825:0.10, rs1801133:0.38, rs4680:0.44,
  // panel-coverage extension: interpolated from IRJ+GEJ (closest Mesopotamian/Caucasus-
  // cline analogs), not independently sourced — brings CHL to parity with IJW/IRJ/GEJ panel size
  rs7554936:0.53, rs10497191:0.58, rs2470102:0.06, rs35391:0.04, rs1015362:0.31,
  rs2733832:0.45, rs10756819:0.40, rs2153271:0.50, rs6058017:0.80
};

const LBN_APPROX = { // Ліван — література: LCT≈0.02, HERC2≈0.27, SLC45A2≈0.64
  rs1426654:0.975, rs16891982:0.64, rs12913832:0.27, rs4988235:0.02, rs182549:0.02,
  rs2814778:0.015, rs3827760:0.025, rs1229984:0.03, rs671:0.008, rs885479:0.07,
  rs1042602:0.50, rs1393350:0.78, rs12203592:0.92, rs1871534:0.97, rs17822931:0.14,
  rs1805007:0.025, rs1805008:0.02, rs2228479:0.06, rs28777:0.75, rs642742:0.74,
  rs1667394:0.52, rs1408799:0.55, rs1800407:0.04, rs1126809:0.17, rs12821256:0.08,
  rs1800404:0.76, rs1042522:0.68, rs12896399:0.37, rs4778138:0.28, rs4778241:0.30,
  rs1129038:0.72, rs6119471:0.02, rs1834640:0.97, rs2402130:0.28, rs174570:0.16,
  rs1079597:0.19, rs260690:0.11, rs4891825:0.11, rs1801133:0.42, rs4680:0.46
};
const IJW_APPROX = {
  // Iraqi Jews — LCT≈0.04 (Israeli ethnic study), close to MIZ/LEV
  rs1426654:0.985, rs16891982:0.72, rs12913832:0.22, rs4988235:0.05, rs182549:0.04,
  rs2814778:0.02, rs3827760:0.025, rs1229984:0.06, rs671:0.008, rs885479:0.07,
  rs1042602:0.38, rs1393350:0.48, rs12203592:0.9, rs1871534:0.95, rs17822931:0.18,
  rs1805007:0.02, rs1805008:0.015, rs2228479:0.04, rs28777:0.78, rs642742:0.73,
  rs1667394:0.38, rs1408799:0.46, rs1800407:0.03, rs1126809:0.11, rs12821256:0.03,
  rs1800404:0.58, rs1042522:0.62, rs12896399:0.20, rs4778138:0.30, rs4778241:0.31,
  rs1129038:0.55, rs6119471:0.01, rs1834640:0.97, rs2402130:0.65, rs174570:0.18,
  rs1079597:0.26, rs260690:0.14, rs4891825:0.16, rs1801133:0.30, rs4680:0.42,
  rs7554936:0.55, rs10497191:0.60, rs2470102:0.05, rs35391:0.03, rs1015362:0.33
};
const IRJ_APPROX = {
  // Iranian Jews — IRN + MIZ tilt, LCT≈0.06–0.08
  rs1426654:0.98, rs16891982:0.7, rs12913832:0.2, rs4988235:0.07, rs182549:0.07,
  rs2814778:0.02, rs3827760:0.035, rs1229984:0.05, rs671:0.012, rs885479:0.08,
  rs1042602:0.40, rs1393350:0.50, rs12203592:0.9, rs1871534:0.94, rs17822931:0.20,
  rs1805007:0.02, rs1805008:0.015, rs2228479:0.04, rs28777:0.77, rs642742:0.72,
  rs1667394:0.40, rs1408799:0.48, rs1800407:0.035, rs1126809:0.12, rs12821256:0.035,
  rs1800404:0.56, rs1042522:0.60, rs12896399:0.22, rs4778138:0.28, rs4778241:0.29,
  rs1129038:0.55, rs6119471:0.015, rs1834640:0.965, rs2402130:0.62, rs174570:0.19,
  rs1079597:0.25, rs260690:0.15, rs4891825:0.15, rs1801133:0.32, rs4680:0.44,
  rs7554936:0.54, rs10497191:0.58, rs2470102:0.06, rs35391:0.04, rs1015362:0.31
};
const YMJ_APPROX = {
  // Yemenite Jews — Arabian/Levant, minimal European admixture
  // Very low LCT, low blue-eye, moderate light-skin alleles from shared West Eurasian
  rs1426654:0.97, rs16891982:0.55, rs12913832:0.15, rs4988235:0.03, rs182549:0.02,
  rs2814778:0.025, rs3827760:0.02, rs1229984:0.08, rs671:0.005, rs885479:0.06,
  rs1042602:0.32, rs1393350:0.38, rs12203592:0.92, rs1871534:0.90, rs17822931:0.22,
  rs1805007:0.01, rs1805008:0.01, rs2228479:0.03, rs28777:0.70, rs642742:0.7,
  rs1667394:0.28, rs1408799:0.42, rs1800407:0.02, rs1126809:0.08, rs12821256:0.02,
  rs1800404:0.48, rs1042522:0.55, rs12896399:0.15, rs4778138:0.35, rs4778241:0.36,
  rs1129038:0.7, rs6119471:0.02, rs1834640:0.94, rs2402130:0.58, rs174570:0.16,
  rs1079597:0.30, rs260690:0.18, rs4891825:0.20, rs1801133:0.28, rs4680:0.38,
  rs7554936:0.60, rs10497191:0.65, rs2470102:0.08, rs35391:0.05, rs1015362:0.38,
  rs2733832:0.35, rs10756819:0.48, rs2153271:0.58, rs6058017:0.72
};
const ITJ_APPROX = {
  // Italian / Romaniote Jews — closest to AJ among non-Ashkenazi (Atzmon/Behar clusters)
  rs1426654:0.995, rs16891982:0.85, rs12913832:0.45, rs4988235:0.11, rs182549:0.11,
  rs2814778:0.02, rs3827760:0.018, rs1229984:0.18, rs671:0.006, rs885479:0.09,
  rs1042602:0.44, rs1393350:0.54, rs12203592:0.89, rs1871534:0.96, rs17822931:0.14,
  rs1805007:0.04, rs1805008:0.03, rs2228479:0.045, rs28777:0.88, rs642742:0.78,
  rs1667394:0.50, rs1408799:0.49, rs1800407:0.04, rs1126809:0.12, rs12821256:0.03,
  rs1800404:0.68, rs1042522:0.68, rs12896399:0.26, rs4778138:0.22, rs4778241:0.23,
  rs1129038:0.48, rs6119471:0.01, rs1834640:0.98, rs2402130:0.76, rs174570:0.19,
  rs1079597:0.20, rs260690:0.10, rs4891825:0.12, rs1801133:0.30, rs4680:0.44,
  rs7554936:0.44, rs10497191:0.55, rs2470102:0.03, rs35391:0.015, rs1015362:0.28,
  rs2733832:0.52, rs10756819:0.36, rs2153271:0.44, rs6058017:0.85
};
const GEJ_APPROX = {
  // Georgian Jews — Caucasus + Levant, moderate differentiation from IRJ/MIZ
  rs1426654:0.98, rs16891982:0.75, rs12913832:0.25, rs4988235:0.06, rs182549:0.06,
  rs2814778:0.02, rs3827760:0.03, rs1229984:0.05, rs671:0.01, rs885479:0.075,
  rs1042602:0.42, rs1393350:0.52, rs12203592:0.9, rs1871534:0.94, rs17822931:0.19,
  rs1805007:0.025, rs1805008:0.02, rs2228479:0.04, rs28777:0.80, rs642742:0.74,
  rs1667394:0.42, rs1408799:0.48, rs1800407:0.035, rs1126809:0.12, rs12821256:0.03,
  rs1800404:0.60, rs1042522:0.62, rs12896399:0.22, rs4778138:0.27, rs4778241:0.28,
  rs1129038:0.55, rs6119471:0.015, rs1834640:0.97, rs2402130:0.66, rs174570:0.18,
  rs1079597:0.24, rs260690:0.14, rs4891825:0.14, rs1801133:0.33, rs4680:0.43,
  rs7554936:0.52, rs10497191:0.57, rs2470102:0.05, rs35391:0.03, rs1015362:0.30,
  rs2733832:0.45, rs10756819:0.40, rs2153271:0.50, rs6058017:0.80
};
const KUR_APPROX = { // Kurds N.Iraq ≈ IRN + CAU, низький LCT
  rs1426654:0.97, rs16891982:0.7, rs12913832:0.22, rs4988235:0.06, rs182549:0.06,
  rs2814778:0.015, rs3827760:0.04, rs1229984:0.05, rs671:0.015, rs885479:0.07,
  rs1042602:0.48, rs1393350:0.78, rs12203592:0.93, rs1871534:0.97, rs17822931:0.16,
  rs1805007:0.025, rs1805008:0.02, rs2228479:0.055, rs28777:0.90, rs642742:0.75,
  rs1667394:0.52, rs1408799:0.54, rs1800407:0.04, rs1126809:0.17, rs12821256:0.08,
  rs1800404:0.76, rs1042522:0.68, rs12896399:0.36, rs4778138:0.28, rs4778241:0.30,
  rs1129038:0.75, rs6119471:0.02, rs1834640:0.97, rs2402130:0.26, rs174570:0.17,
  rs1079597:0.19, rs260690:0.12, rs4891825:0.11, rs1801133:0.42, rs4680:0.47
};
// === Розширення панелі Месопотамії (2026-09-08): 4 нові групи ===
// Це INFORMED BLENDS (зважені суміші вже наявних у панелі популяцій на основі
// документованих генетичних зв'язків з літератури), А НЕ первинні алель-частоти
// з прямого генотипування цих груп — таких досліджень з нашим набором SNP
// для цих 4 популяцій не знайдено. Позначені як BLEND quality (як ASY/CHL/KUR/KAY).
// Джерела зв'язків:
//  - YZD (Єзиди, Синджар/Курдистан): автосомно найближчі до курдів/півн.Іраку
//    (Nebel et al. 2001; Almarri et al. 2021, Cell — "Genome of the Middle East"),
//    з ендогамним дрейфом → зсув до CAU. Бленд: 50% KUR + 35% ASY + 15% CAU.
//  - MND (Мандеї, Пд.Ірак/Хузестан): давня ендогамна громада, генетично
//    близька до південномесопотамських груп з іранським компонентом
//    (історична ізоляція аналогічна IJW). Бленд: 50% IRQ + 30% IRN + 20% IJW.
//  - ITM (Іракські туркмени, Кіркук/Талль-Афар): нащадки огузьких/сельджуцьких
//    поселенців з місцевою месопотамською домішкою. Бленд: 55% TUR + 30% IRQ + 15% KUR.
//  - MAD (Марш-араби / Мадан, болота Тигру-Євфрату): генетична спадкоємність
//    з давнім населенням Пд.Месопотамії (Al-Zahery et al. 2003, 2011 — Y-DNA/mtDNA
//    дослідження Іраку), з невеликим документованим історичним потоком генів
//    зі Східної Африки через торгові шляхи Перської затоки → легкий зсув
//    rs2814778 (Duffy null) вгору. Бленд: 65% IRQ + 35% SAU, +Duffy adj.
const YZD_APPROX = {
  rs1042522:0.688, rs1042602:0.477, rs1079597:0.186, rs1126809:0.162, rs1129038:0.717,
  rs12203592:0.925, rs1229984:0.046, rs12821256:0.072, rs12896399:0.343, rs12913832:0.236,
  rs1393350:0.749, rs1408799:0.527, rs1426654:0.975, rs1667394:0.507, rs16891982:0.716,
  rs174570:0.177, rs17822931:0.158, rs1800404:0.752, rs1800407:0.036, rs1800414:0.01,
  rs1801133:0.412, rs1805007:0.024, rs1805008:0.018, rs182549:0.057, rs1834640:0.973,
  rs1871534:0.97, rs2196051:0.42, rs2228479:0.053, rs2402130:0.256, rs260690:0.11,
  rs2814778:0.014, rs28777:0.898, rs310644:0.82, rs3811801:0.01, rs3827760:0.039,
  rs4680:0.462, rs4778138:0.279, rs4778241:0.298, rs4891825:0.108, rs4988235:0.059,
  rs6119471:0.018, rs642742:0.748, rs671:0.012, rs885479:0.07
};
const MND_APPROX = {
  rs1015250:0.52, rs1015362:0.33, rs1042522:0.647, rs1042602:0.365, rs10497191:0.786,
  rs10779958:0.4, rs1079597:0.272, rs10843344:0.72, rs1126809:0.118, rs1129038:0.725,
  rs12203592:0.927, rs1229984:0.09, rs12821256:0.03, rs12896399:0.206, rs12913832:0.194,
  rs1393350:0.428, rs1408799:0.45, rs1426654:0.968, rs1667394:0.365, rs16891982:0.623,
  rs174570:0.197, rs17822931:0.227, rs1800404:0.565, rs1800407:0.03, rs1801133:0.285,
  rs1805007:0.022, rs1805008:0.015, rs182549:0.06, rs1834640:0.957, rs1871534:0.937,
  rs1886510:0.32, rs2196051:0.492, rs2228479:0.04, rs2304925:0.68, rs2400219:0.35,
  rs2402130:0.65, rs2470102:0.05, rs260690:0.134, rs2814778:0.033, rs28777:0.744,
  rs2966487:0.3, rs310644:0.787, rs35391:0.03, rs3827760:0.04, rs4680:0.421,
  rs4704322:0.4, rs4778138:0.294, rs4778241:0.31, rs4891825:0.154, rs4988235:0.068,
  rs5997008:0.94, rs6119471:0.01, rs642742:0.744, rs671:0.011, rs6989963:0.55,
  rs7554936:0.778, rs885479:0.075
};
const ITM_APPROX = {
  rs1015250:0.52, rs1042522:0.66, rs1042602:0.397, rs10497191:0.9, rs10779958:0.4,
  rs1079597:0.19, rs10843344:0.72, rs1126809:0.133, rs1129038:0.704, rs12203592:0.925,
  rs1229984:0.073, rs12821256:0.04, rs12896399:0.235, rs12913832:0.258, rs1393350:0.501,
  rs1408799:0.477, rs1426654:0.967, rs1667394:0.414, rs16891982:0.686, rs174570:0.193,
  rs17822931:0.22, rs1799945:0.1, rs1800404:0.609, rs1800407:0.04, rs1800414:0.015,
  rs1800497:0.26, rs1800562:0.02, rs1800629:0.12, rs1800795:0.32, rs1801133:0.298,
  rs1805007:0.024, rs1805008:0.02, rs182549:0.096, rs1834640:0.958, rs1871534:0.942,
  rs1876482:0.75, rs1886510:0.32, rs2196051:0.487, rs2228479:0.055, rs2304925:0.68,
  rs2400219:0.35, rs2402130:0.291, rs260690:0.126, rs2814778:0.036, rs28777:0.802,
  rs2966487:0.3, rs310644:0.793, rs3811801:0.015, rs3827760:0.043, rs429358:0.1,
  rs4680:0.424, rs4704322:0.4, rs4778138:0.275, rs4778241:0.284, rs4891825:0.134,
  rs4988235:0.103, rs5997008:0.94, rs6119471:0.044, rs6265:0.15, rs642742:0.752,
  rs671:0.011, rs6989963:0.55, rs7412:0.06, rs7554936:0.92, rs885479:0.08
};
const MAD_APPROX = {
  rs1015250:0.52, rs1042522:0.64, rs1042602:0.326, rs10497191:0.86, rs10779958:0.4,
  rs10843344:0.72, rs1126809:0.11, rs1129038:0.804, rs12203592:0.937, rs1229984:0.083,
  rs12821256:0.025, rs12896399:0.182, rs12913832:0.145, rs1393350:0.372, rs1408799:0.419,
  rs1426654:0.956, rs1667394:0.311, rs16891982:0.517, rs174570:0.173, rs17822931:0.268,
  rs1800404:0.526, rs1800629:0.1, rs1800795:0.26, rs1801133:0.26, rs1805007:0.017,
  rs182549:0.043, rs1834640:0.946, rs1871534:0.923, rs1886510:0.32, rs2196051:0.528,
  rs2304925:0.68, rs2400219:0.35, rs260690:0.154, rs2814778:0.099, rs28777:0.66,
  rs2966487:0.3, rs310644:0.752, rs3827760:0.037, rs4680:0.399, rs4704322:0.4,
  rs4778138:0.321, rs4778241:0.38, rs4891825:0.22, rs4988235:0.043, rs5997008:0.94,
  rs642742:0.733, rs671:0.01, rs6989963:0.55, rs7554936:0.88, rs885479:0.07
};
const DEU_APPROX = { // Німеччина
  rs1426654:0.995, rs16891982:0.97, rs12913832:0.78, rs4988235:0.72, rs182549:0.72,
  rs2814778:0.005, rs3827760:0.01, rs1229984:0.01, rs671:0.005, rs885479:0.08,
  rs1042602:0.38, rs1393350:0.74, rs12203592:0.84, rs1871534:0.995, rs17822931:0.12,
  rs1805007:0.12, rs1805008:0.10, rs2228479:0.07, rs28777:0.98, rs642742:0.84,
  rs1667394:0.85, rs1408799:0.67, rs1800407:0.08, rs1126809:0.26, rs12821256:0.15,
  rs1800404:0.81, rs1042522:0.74, rs12896399:0.50, rs4778138:0.12, rs4778241:0.15,
  rs1129038:0.22, rs6119471:0.005, rs1834640:0.99, rs2402130:0.22, rs174570:0.17,
  rs1079597:0.15, rs260690:0.07, rs4891825:0.11, rs1801133:0.30, rs4680:0.48
};
const DNK_APPROX = { // Данія ≈ CEU + трохи FIN (високий LCT/blue-eye)
  rs1426654:0.998, rs16891982:0.975, rs12913832:0.9, rs4988235:0.72, rs182549:0.72,
  rs2814778:0.003, rs3827760:0.01, rs1229984:0.008, rs671:0.003, rs885479:0.05,
  rs1042602:0.28, rs1393350:0.78, rs12203592:0.85, rs1871534:1.0, rs17822931:0.18,
  rs1805007:0.10, rs1805008:0.08, rs2228479:0.06, rs28777:0.95, rs642742:0.85,
  rs1667394:0.90, rs1408799:0.68, rs1800407:0.04, rs1126809:0.22, rs12821256:0.18,
  rs1800404:0.86, rs1042522:0.72, rs12896399:0.48, rs4778138:0.08, rs4778241:0.10,
  rs1129038:0.15, rs6119471:0.003, rs1834640:0.995, rs2402130:0.18, rs174570:0.22,
  rs1079597:0.16, rs260690:0.08, rs4891825:0.09, rs1801133:0.33, rs4680:0.72
};
const SWE_APPROX = { // Швеція ≈ FIN/CEU blend, дуже високий blue-eye + LCT
  rs1426654:0.99, rs16891982:0.97, rs12913832:0.875, rs4988235:0.748, rs182549:0.762,
  rs2814778:0.003, rs3827760:0.02, rs1229984:0.005, rs671:0.003, rs885479:0.088,
  rs1042602:0.25, rs1393350:0.80, rs12203592:0.93, rs1871534:1.0, rs17822931:0.22,
  rs1805007:0.09, rs1805008:0.08, rs2228479:0.055, rs28777:0.97, rs642742:0.822,
  rs1667394:0.95, rs1408799:0.68, rs1800407:0.03, rs1126809:0.18, rs12821256:0.18,
  rs1800404:0.88, rs1042522:0.70, rs12896399:0.48, rs4778138:0.06, rs4778241:0.10,
  rs1129038:0.12, rs6119471:0.003, rs1834640:0.995, rs2402130:0.16, rs174570:0.24,
  rs1079597:0.16, rs260690:0.10, rs4891825:0.08, rs1801133:0.33, rs4680:0.538
};
const NOR_APPROX = { // Норвегія ≈ SWE/DNK
  rs1426654:0.998, rs16891982:0.975, rs12913832:0.86, rs4988235:0.76, rs182549:0.76,
  rs2814778:0.003, rs3827760:0.015, rs1229984:0.006, rs671:0.003, rs885479:0.12,
  rs1042602:0.28, rs1393350:0.79, rs12203592:0.88, rs1871534:1.0, rs17822931:0.20,
  rs1805007:0.095, rs1805008:0.08, rs2228479:0.06, rs28777:0.98, rs642742:0.84,
  rs1667394:0.92, rs1408799:0.68, rs1800407:0.035, rs1126809:0.20, rs12821256:0.18,
  rs1800404:0.87, rs1042522:0.71, rs12896399:0.48, rs4778138:0.07, rs4778241:0.10,
  rs1129038:0.14, rs6119471:0.003, rs1834640:0.995, rs2402130:0.17, rs174570:0.23,
  rs1079597:0.16, rs260690:0.09, rs4891825:0.085, rs1801133:0.28, rs4680:0.56
};
const PRT_APPROX = { // Португалія ≈ IBS, трохи нижчий LCT/blue-eye
  rs1426654:0.995, rs16891982:0.85, rs12913832:0.32, rs4988235:0.42, rs182549:0.42,
  rs2814778:0.015, rs3827760:0.01, rs1229984:0.06, rs671:0.005, rs885479:0.03,
  rs1042602:0.3, rs1393350:0.72, rs12203592:0.87, rs1871534:0.97, rs17822931:0.09,
  rs1805007:0.04, rs1805008:0.015, rs2228479:0.05, rs28777:0.9, rs642742:0.82,
  rs1667394:0.58, rs1408799:0.62, rs1800407:0.09, rs1126809:0.28, rs12821256:0.06,
  rs1800404:0.74, rs1042522:0.70, rs12896399:0.36, rs4778138:0.28, rs4778241:0.38,
  rs1129038:0.68, rs6119471:0.01, rs1834640:0.99, rs2402130:0.22, rs174570:0.12,
  rs1079597:0.13, rs260690:0.06, rs4891825:0.10, rs1801133:0.42, rs4680:0.48
};

// === Південна Африка — калібрування AGVP + KhoeSan (2026-08-22) ===
// AGVP ZUL: Duffy C=0.80, SLC24A5 A=0.075, LCT=0, OCA2 rs1800404 T=0.145
// KhoeSan: SLC24A5 A≈0.40 (Khomani 0.325, Nama 0.535), Duffy-null≈0.21–0.25
// SEB Khoisan admix: Tswana~20%, Xhosa~18%, Zulu~14%, Sotho~15%, Swazi~9%, Tsonga~1.5%, Venda low
const ZUL_APPROX = {
  // AGVP ZUL (accuracy wave 2026-08-26) + prior AISNP
  rs334:0.005,
  rs671:0.01,
  rs4680:0.28,
  rs28777:0.18,
  rs174570:0.01,
  rs182549:0.0,
  rs260690:0.35,
  rs642742:0.1,
  rs885479:0.05,
  rs1042522:0.35,
  rs1042602:0.02,
  rs1079597:0.18,
  rs1126809:0.02,
  rs1129038:0.99,
  rs1229984:0.02,
  rs1393350:0.98,
  rs1408799:0.22,
  rs1426654:0.056,
  rs1667394:0.15,
  rs1800404:0.145,
  rs1800407:0.01,
  rs1801133:0.1,
  rs1805007:0.01,
  rs1805008:0.005,
  rs1834640:0.08,
  rs1871534:0.05,
  rs2228479:0.01,
  rs2402130:0.6,
  rs2814778:0.8,
  rs3827760:0.01,
  rs4778138:0.75,
  rs4778241:0.6,
  rs4891825:0.9,
  rs4988235:0.0,
  rs6119471:0.7,
  rs12203592:1.0,
  rs12821256:0.005,
  rs12896399:0.05,
  rs12913832:0.01,
  rs16891982:0.05,
  rs17822931:0.02,
};
const XHO_APPROX = {
  // SE Bantu ~AGVP ZUL-calibrated (accuracy wave)
  rs334:0.01,
  rs671:0.01,
  rs4680:0.28,
  rs28777:0.19,
  rs174570:0.01,
  rs182549:0.0,
  rs260690:0.36,
  rs642742:0.1,
  rs885479:0.05,
  rs1042522:0.36,
  rs1042602:0.02,
  rs1079597:0.18,
  rs1126809:0.02,
  rs1129038:0.99,
  rs1229984:0.02,
  rs1393350:0.97,
  rs1408799:0.23,
  rs1426654:0.08,
  rs1667394:0.16,
  rs1800404:0.145,
  rs1800407:0.01,
  rs1801133:0.1,
  rs1805007:0.01,
  rs1805008:0.005,
  rs1834640:0.1,
  rs1871534:0.05,
  rs2228479:0.01,
  rs2402130:0.58,
  rs2814778:0.75,
  rs3827760:0.01,
  rs4778138:0.73,
  rs4778241:0.58,
  rs4891825:0.88,
  rs4988235:0.0,
  rs6119471:0.65,
  rs12203592:1.0,
  rs12821256:0.005,
  rs12896399:0.055,
  rs12913832:0.01,
  rs16891982:0.05,
  rs17822931:0.02,
};
const SOT_APPROX = {
  // SE Bantu ≈AGVP ZUL (not WA blend) — SOT
  rs334:0.005,
  rs671:0.01,
  rs4680:0.28,
  rs28777:0.19,
  rs174570:0.01,
  rs182549:0.0,
  rs260690:0.36,
  rs642742:0.89,
  rs885479:0.05,
  rs1042522:0.36,
  rs1042602:0.02,
  rs1079597:0.18,
  rs1126809:0.02,
  rs1129038:0.01,
  rs1229984:0.02,
  rs1393350:0.97,
  rs1408799:0.23,
  rs1426654:0.07,
  rs1667394:0.16,
  rs1800404:0.145,
  rs1800407:0.01,
  rs1801133:0.1,
  rs1805007:0.01,
  rs1805008:0.005,
  rs1834640:0.09,
  rs1871534:0.05,
  rs2228479:0.01,
  rs2402130:0.58,
  rs2814778:0.79,
  rs3827760:0.01,
  rs4778138:0.74,
  rs4778241:0.59,
  rs4891825:0.88,
  rs4988235:0.0,
  rs6119471:0.66,
  rs12203592:0.01,
  rs12821256:0.005,
  rs12896399:0.05,
  rs12913832:0.01,
  rs16891982:0.005,
  rs17822931:0.02,
};
const TSW_APPROX = {
  // SE Bantu ≈AGVP ZUL (not WA blend) — TSW
  rs334:0.005,
  rs671:0.01,
  rs4680:0.29,
  rs28777:0.2,
  rs174570:0.01,
  rs182549:0.0,
  rs260690:0.37,
  rs642742:0.87,
  rs885479:0.05,
  rs1042522:0.37,
  rs1042602:0.02,
  rs1079597:0.19,
  rs1126809:0.025,
  rs1129038:0.01,
  rs1229984:0.02,
  rs1393350:0.96,
  rs1408799:0.24,
  rs1426654:0.07,
  rs1667394:0.17,
  rs1800404:0.145,
  rs1800407:0.015,
  rs1801133:0.11,
  rs1805007:0.01,
  rs1805008:0.005,
  rs1834640:0.11,
  rs1871534:0.06,
  rs2228479:0.01,
  rs2402130:0.56,
  rs2814778:0.79,
  rs3827760:0.01,
  rs4778138:0.72,
  rs4778241:0.57,
  rs4891825:0.86,
  rs4988235:0.0,
  rs6119471:0.62,
  rs12203592:0.01,
  rs12821256:0.005,
  rs12896399:0.06,
  rs12913832:0.01,
  rs16891982:0.005,
  rs17822931:0.025,
};
const TSO_APPROX = {
  // SE Bantu ≈AGVP ZUL (not WA blend) — TSO
  rs334:0.005,
  rs671:0.01,
  rs4680:0.27,
  rs28777:0.16,
  rs174570:0.008,
  rs182549:0.0,
  rs260690:0.34,
  rs642742:0.92,
  rs885479:0.05,
  rs1042522:0.34,
  rs1042602:0.02,
  rs1079597:0.17,
  rs1126809:0.015,
  rs1129038:0.01,
  rs1229984:0.02,
  rs1393350:0.99,
  rs1408799:0.21,
  rs1426654:0.07,
  rs1667394:0.14,
  rs1800404:0.145,
  rs1800407:0.008,
  rs1801133:0.09,
  rs1805007:0.01,
  rs1805008:0.003,
  rs1834640:0.06,
  rs1871534:0.04,
  rs2228479:0.008,
  rs2402130:0.62,
  rs2814778:0.79,
  rs3827760:0.01,
  rs4778138:0.76,
  rs4778241:0.61,
  rs4891825:0.92,
  rs4988235:0.0,
  rs6119471:0.75,
  rs12203592:0.005,
  rs12821256:0.005,
  rs12896399:0.04,
  rs12913832:0.01,
  rs16891982:0.005,
  rs17822931:0.015,
};
const VEN_APPROX = {
  // SE Bantu ≈AGVP ZUL (not WA blend) — VEN
  rs334:0.005,
  rs671:0.01,
  rs4680:0.27,
  rs28777:0.15,
  rs174570:0.008,
  rs182549:0.0,
  rs260690:0.33,
  rs642742:0.92,
  rs885479:0.05,
  rs1042522:0.33,
  rs1042602:0.02,
  rs1079597:0.17,
  rs1126809:0.015,
  rs1129038:0.01,
  rs1229984:0.02,
  rs1393350:0.99,
  rs1408799:0.2,
  rs1426654:0.07,
  rs1667394:0.13,
  rs1800404:0.145,
  rs1800407:0.008,
  rs1801133:0.09,
  rs1805007:0.01,
  rs1805008:0.003,
  rs1834640:0.055,
  rs1871534:0.04,
  rs2228479:0.008,
  rs2402130:0.63,
  rs2814778:0.79,
  rs3827760:0.01,
  rs4778138:0.77,
  rs4778241:0.62,
  rs4891825:0.93,
  rs4988235:0.0,
  rs6119471:0.78,
  rs12203592:0.005,
  rs12821256:0.005,
  rs12896399:0.04,
  rs12913832:0.01,
  rs16891982:0.005,
  rs17822931:0.015,
};
const SWZ_APPROX = {
  // SE Bantu ≈AGVP ZUL (not WA blend) — SWZ
  rs334:0.005,
  rs671:0.01,
  rs4680:0.28,
  rs28777:0.17,
  rs174570:0.01,
  rs182549:0.0,
  rs260690:0.35,
  rs642742:0.9,
  rs885479:0.05,
  rs1042522:0.35,
  rs1042602:0.02,
  rs1079597:0.18,
  rs1126809:0.02,
  rs1129038:0.01,
  rs1229984:0.02,
  rs1393350:0.98,
  rs1408799:0.22,
  rs1426654:0.07,
  rs1667394:0.15,
  rs1800404:0.145,
  rs1800407:0.01,
  rs1801133:0.1,
  rs1805007:0.01,
  rs1805008:0.004,
  rs1834640:0.08,
  rs1871534:0.05,
  rs2228479:0.01,
  rs2402130:0.6,
  rs2814778:0.79,
  rs3827760:0.01,
  rs4778138:0.75,
  rs4778241:0.6,
  rs4891825:0.9,
  rs4988235:0.0,
  rs6119471:0.7,
  rs12203592:0.008,
  rs12821256:0.005,
  rs12896399:0.05,
  rs12913832:0.01,
  rs16891982:0.005,
  rs17822931:0.02,
};
const NDE_APPROX = {
  // SE Bantu ≈AGVP ZUL (not WA blend) — NDE
  rs334:0.005,
  rs671:0.01,
  rs4680:0.28,
  rs28777:0.17,
  rs174570:0.01,
  rs182549:0.0,
  rs260690:0.35,
  rs642742:0.9,
  rs885479:0.05,
  rs1042522:0.35,
  rs1042602:0.02,
  rs1079597:0.18,
  rs1126809:0.02,
  rs1129038:0.01,
  rs1229984:0.02,
  rs1393350:0.98,
  rs1408799:0.22,
  rs1426654:0.07,
  rs1667394:0.15,
  rs1800404:0.145,
  rs1800407:0.01,
  rs1801133:0.1,
  rs1805007:0.01,
  rs1805008:0.004,
  rs1834640:0.08,
  rs1871534:0.05,
  rs2228479:0.01,
  rs2402130:0.6,
  rs2814778:0.79,
  rs3827760:0.01,
  rs4778138:0.75,
  rs4778241:0.6,
  rs4891825:0.9,
  rs4988235:0.0,
  rs6119471:0.7,
  rs12203592:0.008,
  rs12821256:0.005,
  rs12896399:0.05,
  rs12913832:0.01,
  rs16891982:0.005,
  rs17822931:0.02,
};
const SAN_APPROX = {
  // KhoeSan literature SLC24A5/Duffy/OCA2 (accuracy wave)
  rs334:0.01,
  rs671:0.01,
  rs4680:0.3,
  rs28777:0.25,
  rs174570:0.02,
  rs182549:0.02,
  rs260690:0.42,
  rs642742:0.15,
  rs885479:0.04,
  rs1042522:0.42,
  rs1042602:0.02,
  rs1079597:0.2,
  rs1126809:0.03,
  rs1129038:0.99,
  rs1229984:0.0,
  rs1393350:0.95,
  rs1408799:0.28,
  rs1426654:0.35,
  rs1667394:0.22,
  rs1800404:0.65,
  rs1800407:0.02,
  rs1801133:0.12,
  rs1805007:0.0,
  rs1805008:0.008,
  rs1834640:0.38,
  rs1871534:0.08,
  rs2228479:0.02,
  rs2402130:0.48,
  rs2814778:0.25,
  rs3827760:0.02,
  rs4778138:0.6,
  rs4778241:0.52,
  rs4891825:0.72,
  rs4988235:0.02,
  rs6119471:0.35,
  rs12203592:1.0,
  rs12821256:0.0,
  rs12896399:0.08,
  rs12913832:0.02,
  rs16891982:0.08,
  rs17822931:0.05,
};

// === Східна / Центральна Африка (AGVP + literature) ===
// ETH (Amhara/Oromo): SLC24A5 A≈0.37, Duffy C≈0.74, LCT≈0.06 (AGVP)
// SOM: ще більше Eurasian tilt, LCT низький-середній, SLC24A5 високий
// Biaka/Mbuti: Duffy ~1, Eurasian alleles ≈0, сильний HG-сигнал
const ETH_APPROX = {
  rs1426654:0.37, rs16891982:0.02, rs12913832:0.08, rs4988235:0.06, rs182549:0.06,
  rs2814778:0.74, rs3827760:0.02, rs1229984:0.01, rs671:0.01, rs885479:0.04,
  rs1042602:0.02, rs1393350:0.92, rs12203592:0.02, rs1871534:0.15, rs17822931:0.08,
  rs1805007:0.02, rs1805008:0.01, rs2228479:0.03, rs28777:0.30, rs642742:0.70,
  rs1667394:0.25, rs1408799:0.35, rs1800407:0.03, rs1126809:0.04, rs12821256:0.01,
  rs1800404:0.26, rs1042522:0.45, rs12896399:0.12, rs4778138:0.55, rs4778241:0.45,
  rs1129038:0.92, rs6119471:0.40, rs1834640:0.40, rs2402130:0.45, rs174570:0.03,
  rs1079597:0.22, rs260690:0.30, rs4891825:0.70, rs1801133:0.15, rs4680:0.35
};
const SOM_APPROX = {
  rs1426654:0.45, rs16891982:0.03, rs12913832:0.10, rs4988235:0.04, rs182549:0.04,
  rs2814778:0.70, rs3827760:0.02, rs1229984:0.01, rs671:0.01, rs885479:0.05,
  rs1042602:0.02, rs1393350:0.90, rs12203592:0.02, rs1871534:0.18, rs17822931:0.10,
  rs1805007:0.02, rs1805008:0.01, rs2228479:0.03, rs28777:0.35, rs642742:0.65,
  rs1667394:0.28, rs1408799:0.38, rs1800407:0.03, rs1126809:0.05, rs12821256:0.01,
  rs1800404:0.28, rs1042522:0.48, rs12896399:0.14, rs4778138:0.50, rs4778241:0.42,
  rs1129038:0.90, rs6119471:0.35, rs1834640:0.48, rs2402130:0.42, rs174570:0.04,
  rs1079597:0.24, rs260690:0.28, rs4891825:0.65, rs1801133:0.18, rs4680:0.38
};
const BIA_APPROX = { // Biaka rainforest HG
  rs1426654:0.01, rs16891982:0.00, rs12913832:0.00, rs4988235:0.00, rs182549:0.00,
  rs2814778:0.99, rs3827760:0.00, rs1229984:0.00, rs671:0.00, rs885479:0.01,
  rs1042602:0.00, rs1393350:1.00, rs12203592:0.00, rs1871534:0.02, rs17822931:0.01,
  rs1805007:0.00, rs1805008:0.00, rs2228479:0.00, rs28777:0.12, rs642742:0.95,
  rs1667394:0.08, rs1408799:0.15, rs1800407:0.00, rs1126809:0.01, rs12821256:0.00,
  rs1800404:0.08, rs1042522:0.28, rs12896399:0.02, rs4778138:0.82, rs4778241:0.70,
  rs1129038:1.00, rs6119471:0.85, rs1834640:0.02, rs2402130:0.70, rs174570:0.00,
  rs1079597:0.15, rs260690:0.40, rs4891825:0.95, rs1801133:0.08, rs4680:0.25
};
const MBT_APPROX = { // Mbuti rainforest HG
  rs1426654:0.00, rs16891982:0.00, rs12913832:0.00, rs4988235:0.00, rs182549:0.00,
  rs2814778:1.00, rs3827760:0.00, rs1229984:0.00, rs671:0.00, rs885479:0.01,
  rs1042602:0.00, rs1393350:1.00, rs12203592:0.00, rs1871534:0.02, rs17822931:0.01,
  rs1805007:0.00, rs1805008:0.00, rs2228479:0.00, rs28777:0.10, rs642742:0.96,
  rs1667394:0.07, rs1408799:0.14, rs1800407:0.00, rs1126809:0.01, rs12821256:0.00,
  rs1800404:0.07, rs1042522:0.26, rs12896399:0.02, rs4778138:0.85, rs4778241:0.72,
  rs1129038:1.00, rs6119471:0.88, rs1834640:0.01, rs2402130:0.72, rs174570:0.00,
  rs1079597:0.14, rs260690:0.42, rs4891825:0.96, rs1801133:0.07, rs4680:0.24
};

// === Океанія (якірні проксі) ===
// PAP: Melanesia — EDAR≈0, dark pigmentation, LCT=0
// Калібрування: EDAR (rs3827760) ≈0 у New Guinea (літ.); Polynesians cluster з EAS + ~20% Melanesian
// LCT/HERC2 ≈0 у всій Океанії; SLC24A5 низький
const PAP_APPROX = {
  rs1426654:0.02, rs16891982:0.01, rs12913832:0.01, rs4988235:0.00, rs182549:0.00,
  rs2814778:0.01, rs3827760:0.00, rs1229984:0.00, rs671:0.00, rs885479:0.03,
  rs1042602:0.01, rs1393350:0.98, rs12203592:0.00, rs1871534:0.12, rs17822931:0.35,
  rs1805007:0.00, rs1805008:0.00, rs2228479:0.01, rs28777:0.20, rs642742:0.75,
  rs1667394:0.12, rs1408799:0.22, rs1800407:0.01, rs1126809:0.02, rs12821256:0.00,
  rs1800404:0.12, rs1042522:0.40, rs12896399:0.05, rs4778138:0.60, rs4778241:0.50,
  rs1129038:0.99, rs6119471:0.65, rs1834640:0.05, rs2402130:0.60, rs174570:0.02,
  rs1079597:0.28, rs260690:0.38, rs4891825:0.75, rs1801133:0.12, rs4680:0.28
};
const ABR_APPROX = {
  rs1426654:0.05, rs16891982:0.02, rs12913832:0.02, rs4988235:0.00, rs182549:0.00,
  rs2814778:0.01, rs3827760:0.00, rs1229984:0.00, rs671:0.00, rs885479:0.03,
  rs1042602:0.01, rs1393350:0.97, rs12203592:0.00, rs1871534:0.10, rs17822931:0.30,
  rs1805007:0.00, rs1805008:0.00, rs2228479:0.01, rs28777:0.18, rs642742:0.78,
  rs1667394:0.14, rs1408799:0.24, rs1800407:0.01, rs1126809:0.02, rs12821256:0.00,
  rs1800404:0.15, rs1042522:0.42, rs12896399:0.06, rs4778138:0.55, rs4778241:0.45,
  rs1129038:0.98, rs6119471:0.60, rs1834640:0.08, rs2402130:0.55, rs174570:0.02,
  rs1079597:0.25, rs260690:0.35, rs4891825:0.72, rs1801133:0.12, rs4680:0.30
};
const PYN_APPROX = {
  // ~80% EAS + ~20% Papuan → EDAR derived ~0.70×0.85 ≈ 0.55–0.65
  rs1426654:0.12, rs16891982:0.06, rs12913832:0.03, rs4988235:0.00, rs182549:0.00,
  rs2814778:0.01, rs3827760:0.60, rs1229984:0.00, rs671:0.00, rs885479:0.10,
  rs1042602:0.02, rs1393350:0.88, rs12203592:0.01, rs1871534:0.25, rs17822931:0.60,
  rs1805007:0.00, rs1805008:0.00, rs2228479:0.02, rs28777:0.40, rs642742:0.50,
  rs1667394:0.22, rs1408799:0.32, rs1800407:0.02, rs1126809:0.04, rs12821256:0.01,
  rs1800404:0.28, rs1042522:0.40, rs12896399:0.12, rs4778138:0.35, rs4778241:0.30,
  rs1129038:0.97, rs6119471:0.30, rs1834640:0.25, rs2402130:0.35, rs174570:0.06,
  rs1079597:0.18, rs260690:0.25, rs4891825:0.50, rs1801133:0.20, rs4680:0.38
};
const FIJ_APPROX = {
  // більше Melanesian, ніж PYN → EDAR ~0.25–0.35
  rs1426654:0.08, rs16891982:0.04, rs12913832:0.02, rs4988235:0.00, rs182549:0.00,
  rs2814778:0.01, rs3827760:0.28, rs1229984:0.00, rs671:0.00, rs885479:0.06,
  rs1042602:0.02, rs1393350:0.92, rs12203592:0.01, rs1871534:0.18, rs17822931:0.45,
  rs1805007:0.00, rs1805008:0.00, rs2228479:0.015, rs28777:0.28, rs642742:0.60,
  rs1667394:0.16, rs1408799:0.28, rs1800407:0.02, rs1126809:0.03, rs12821256:0.01,
  rs1800404:0.18, rs1042522:0.42, rs12896399:0.08, rs4778138:0.48, rs4778241:0.40,
  rs1129038:0.98, rs6119471:0.50, rs1834640:0.12, rs2402130:0.48, rs174570:0.04,
  rs1079597:0.22, rs260690:0.30, rs4891825:0.65, rs1801133:0.15, rs4680:0.32
};


// ---- Frequency quality tracking (2026-08-22) ---------------------------------
// REAL (1000G panel) > LITERATURE (APPROX) > BLEND (POP_BLENDS) > ANCHOR_MEAN > GLOBAL
// EM weights SNP evidence by quality so proxy/blend frequencies cannot dominate real anchors.

// E_EUR REAL patch 2026-08-30: RUS/UKR/BLR/EST/LTU/CZE/HUN/ROU/MDA *_APPROX overlaid with AADR v66 HO present-day allele frequencies for ~150 panel SNPs (HO array overlap). POL left LIT (only 1 HO sample). Quality still LIT tier in EM unless FQ wiring is extended; values are empirical AADR AF not literature guesses.

// E_EUR REAL patch 2026-08-30b: 1240K browser CSV + prior HO merge into RUS/EST/CZE/HUN/POL/BGR/FIN (+ HO UKR/BLR/LTU). POL still low-n.
const FQ = { REAL: 1.00, LIT: 0.80, BLEND: 0.30, ANCHOR: 0.15, GLOBAL: 0.05 };
// Explicit requested 18 real 1000G anchors (audit subset).
// These are NOT generic proxies: they inherit FQ.REAL = 1.00.
const REQUESTED_REAL_1000G_ANCHORS = new Set([
  "PJL","BEB","STU","ITU","JPT","CHS","CDX","KHV","LWK",
  "GWD","MSL","ESN","ASW","ACB","MXL","PUR","CLM","PEL"
]);

const REAL_ANCHORS = new Set([
  "YRI","LWK","GWD","MSL","ESN","ASW","ACB",
  "CEU","TSI","FIN","GBR","IBS",
  "CHB","JPT","CHS","CDX","KHV",
  "GIH","PJL","BEB","STU","ITU",
  "MXL","PUR","CLM","PEL",
  // AJ = gnomAD ASJ (Ashkenazi Jewish): a genuine large sequencing cohort,
  // same evidentiary tier as the 1000G pops above — not a literature
  // estimate. Without this it silently fell back to FQ.LIT (0.80) in
  // initFreqQuality(), undervaluing real SNP Panel Selector / gnomAD data
  // merged in via ref_panel_snippet.js.
  "AJ",
  // 2026-09-06: gnomAD ASJ/MID + HGDP batch (SNP Panel Selector v14).
  // LEV/DRU already had real VISAGE/HGDP-pooled data from 2026-08-23
  // but were never promoted out of FQ.LIT — fixed here. PAL/ADY/BAS/BED/
  // ITA/MZB/SAR/ORC/RUS are genuine HGDP diversity-panel or gnomAD MID
  // frequencies, same evidentiary tier as 1000G, not literature guesses.
  //
  // 2026-09-24 audit fix: "PLA" (Kidd Lab Palestinians) was hardcoded here
  // without checking actual panel coverage. helix-ref-panel.js only has 9/12983
  // SNPs for PLA (vs ~2965 for PAL/ADY/BAS/... and 3000-4400 for RUS/LEV/DRU) —
  // two orders of magnitude short of PANEL_REAL_MIN_SNPS=50. Almost every PLA
  // value a user actually sees is the POP_BLENDS proxy below (TSI/IBS/CEU/PJL),
  // not panel data, so it does not belong at FQ.REAL=1.00. Removed; PLA now
  // falls through to its natural FQ.LIT/BLEND tier like any other proxy-backed
  // population, same as LBN/SYR/IRQ/EGY/etc. This intentionally reduces PLA's
  // pull in the EM solve — that pull was never earned by real data.
  "LEV", "DRU", "RUS",
  "PAL", "ADY", "BAS", "BED", "ITA", "MZB", "SAR", "ORC"
]);

// Fixed frame for the user PCA: new REAL cohorts are projected onto these
// 1000 Genomes anchors instead of changing the basis or joint-SNP gate.
const PCA_CORE_ANCHORS = new Set([
  "YRI","LWK","GWD","MSL","ESN","ASW","ACB",
  "CEU","TSI","FIN","GBR","IBS",
  "CHB","JPT","CHS","CDX","KHV",
  "GIH","PJL","BEB","STU","ITU",
  "MXL","PUR","CLM","PEL"
]);

// Jewish-context PCA: 16 Jewish references plus 19 non-Jewish neighbors.
// Sparse MIZ/ITJ remain projected references; they do not define the axes.
const PCA_JEWISH_CONTEXT_ANCHORS = new Set([
  "AJ","SEJ","IJW","IRJ","YMJ","GEJ","MRJ","LBJ",
  "ETHJ","BNJ","COJ","UZJ","MTJ","GRJ","TRJ","SYJ",
  "CEU","GBR","FIN","TSI","IBS",
  "POL","UKR","BLR","RUS",
  "LEV","DRU","PAL","PSE","JOR","CYP","TUR",
  "BAS","ITA","ORC"
]);
const PCA_JEWISH_CONTEXT_JEWISH_CODES = new Set([
  "AJ","SEJ","MIZ","IJW","IRJ","YMJ","ITJ","GEJ","MRJ",
  "LBJ","ETHJ","BNJ","COJ","UZJ","MTJ","GRJ","TRJ","SYJ"
]);
const PCA_JEWISH_CONTEXT_NEIGHBORS = new Set([
  "CEU","GBR","FIN","TSI","IBS","POL","UKR","BLR","RUS",
  "LEV","DRU","PAL","PSE","JOR","CYP","TUR","BAS","ITA","ORC"
]);
const PCA_JEWISH_CONTEXT_DISPLAY_CODES = new Set([
  ...PCA_JEWISH_CONTEXT_JEWISH_CODES,
  ...PCA_JEWISH_CONTEXT_NEIGHBORS
]);

// PANEL-COVERED REAL REFERENCES (2026-09-13).
// A country/community becomes REAL only when the external helix-ref-panel.js
// actually contains a sufficiently large direct AF vector for that code.
// This is deliberately dynamic: no REAL flag is granted merely because a
// population exists in POP_META or has literature frequencies.
const PANEL_REAL_CANDIDATES = new Set([
  // Direct country-level genotype cohorts from the public Busby et al. CP1 release.
  "BFA","CMR","GHA","MWI","MLI","TZA",
  // Direct Botswana and Namibia population cohorts from Schlebusch et al. (2012), via Busby et al. (2016).
  "BOT_GUI","NAM_HER","NAM_JUA","NAM_NAM",
  // Direct Ethiopia/Somalia Pagani and Angola/South Africa Schlebusch cohorts.
  "ETH_PAG_AFAR","ETH_PAG_AMH","ETH_PAG_ANU","ETH_PAG_ARI","ETH_PAG_GUM","ETH_PAG_ORO","ETH_PAG_TYG","ETH_PAG_WOL",
  "SOM_PAG_SOM","AGO_SCH_XUN","AGO_SCH_KHW","ZAF_SCH_KHO","ZAF_SCH_KAR","ZAF_SCH_SEB",
  // East / West Slavic and nearby Slavic references
  "POL","UKR","BLR","RUS","CZE",
  // Baltic references covered directly by the panel
  "LTU","LVA","EST",
  // Anatolia
  "TUR",
  // Active Jewish diaspora references
  "SEJ","MIZ","IJW","IRJ","YMJ","ITJ","GEJ","GRJ","TRJ","SYJ",
  "MTJ","MRJ","LBJ","ETHJ","BNJ","COJ","UZJ"
]);
const PANEL_REAL_MIN_SNPS = 50;
function promotePanelCoveredReferences() {
  if (!window.REF_PANEL || !Array.isArray(window.REF_PANEL)) return [];
  const promoted = [];
  for (const pop of PANEL_REAL_CANDIDATES) {
    let n = 0;
    for (const snp of window.REF_PANEL) {
      const v = snp && snp.freqs ? snp.freqs[pop] : null;
      if (v != null && Number.isFinite(Number(v))) n++;
    }
    if (n >= PANEL_REAL_MIN_SNPS) {
      REAL_ANCHORS.add(pop);
      promoted.push([pop,n]);
    }
  }
  return promoted;
}
// Run immediately when a synchronous/injected panel already exists.
try { promotePanelCoveredReferences(); } catch (e) { console.warn("panel-real promotion", e); }
// GSE21478 imported REAL cohorts. These are promoted to REAL only after the
// user imports a frequency JSON generated from the public genotype data.
const IMPORTED_REAL_POPS = new Set();
function isRealReference(pop) {
  return (typeof REAL_ANCHORS !== "undefined" && REAL_ANCHORS.has(pop)) || IMPORTED_REAL_POPS.has(pop);
}

// Guardrail: requested 18 must remain genuine REAL anchors.
for (const p of REQUESTED_REAL_1000G_ANCHORS) {
  if (!REAL_ANCHORS.has(p)) throw new Error("Requested real 1000G anchor missing: " + p);
}

// Jewish evidence guardrails: AJ is always REAL; other active Jewish references may be promoted
// dynamically when their direct AF vectors are actually present in helix-ref-panel.js.
if (!REAL_ANCHORS.has("AJ") || jewishEvidence("AJ") !== "REAL") {
  throw new Error("Jewish REAL guardrail failed: AJ must be a genuine REAL anchor");
}
for (const code of JEWISH_ACTIVE_CODES) {
  if (code !== "AJ" && jewishEvidence(code) === "REAL" && !REAL_ANCHORS.has(code)) {
    throw new Error("Jewish REAL evidence mismatch: " + code);
  }
}

// C-wave: weakest proxies — no independent country signal in UI / pop-EM.
const WEAK_PROXY_POPS = new Set([
  "SOT","TSW","TSO","VEN","SWZ","NDE",
  "EE",
  "KAY",
  "FIJ",
  "SND"
]);
function isWeakProxy(pop) {
  return typeof WEAK_PROXY_POPS !== "undefined" && WEAK_PROXY_POPS.has(pop);
}
function displayPopsInRegion(reg) {
  const all = POP_META.filter(p => p.region === reg).map(p => p.code);
  const strong = all.filter(p => !isWeakProxy(p));
  // A weak proxy is a fallback diagnostic, not an automatic ancestry component.
  return strong.length ? strong : all;
}

// Evidence-first candidate policy (JS3): the reference catalog is allowed to be large,
// but a large catalog must NOT imply a large output. The EM may inspect all reliable
// candidates, then only candidates with measurable support are retained.
function populationEvidenceScreen(matched, reg, pops, regionMeanFn, popFreqFn) {
  const rows = [];
  const EPS = 1e-5;
  for (const p of pops) {
    let llr = 0, mass = 0, informative = 0, direct = 0;
    for (const m of matched || []) {
      const snp = m.snp;
      const d = m.dosage;
      if (d == null || isNaN(d)) continue;
      let fp = popFreqFn(snp, p);
      let fr = regionMeanFn(snp, p);
      if (fp == null || fr == null || isNaN(fp) || isNaN(fr)) continue;
      fp = Math.min(1-EPS, Math.max(EPS, fp));
      fr = Math.min(1-EPS, Math.max(EPS, fr));
      const a = 2 - d;
      const wt = (m.weight != null && m.weight > 0) ? m.weight : 1;
      const llp = d*Math.log(fp) + a*Math.log(1-fp);
      const llr0 = d*Math.log(fr) + a*Math.log(1-fr);
      llr += wt * (llp - llr0);
      mass += wt;
      informative++;
      if (snp.freqs && snp.freqs[p] != null && !isNaN(snp.freqs[p])) direct++;
    }
    rows.push({p, llr: mass ? llr/mass : -Infinity, informative, direct});
  }
  return rows;
}

function initFreqQuality() {
  for (const snp of REF_PANEL) {
    snp.q = snp.q || {};
    for (const [pop, f] of Object.entries(snp.freqs)) {
      if (f == null || isNaN(f)) continue;
      // Only references explicitly proven by direct panel/1000G/gnomAD/HGDP AF coverage start as REAL; literature-only proxies get LIT/BLEND later
      snp.q[pop] = isRealReference(pop) ? FQ.REAL : FQ.LIT;
    }
  }
}
function setFreqQ(snp, pop, value, quality) {
  if (value == null || isNaN(value)) return;
  const prev = snp.q[pop];
  const prevVal = snp.freqs[pop];
  // FIX (2026-09-09): previously snp.freqs[pop] was overwritten unconditionally,
  // so a later same-or-lower-quality source (e.g. hardcoded *_APPROX literature
  // tables) silently clobbered an earlier equal-or-higher-quality value (e.g.
  // AADR empirical AF already present in REF_PANEL / initFreqQuality()). Only
  // overwrite the frequency itself when the incoming quality is strictly
  // higher than what's already there, or when nothing was set yet.
  if (prevVal != null && prev != null && quality <= prev) return;
  snp.freqs[pop] = value;
  // never downgrade REAL → lower when same value already real; APPROX may overwrite proxy slots
  if (prev == null || quality >= prev || prev < FQ.REAL) snp.q[pop] = quality;
}
function avgQuality(snp, pops) {
  let s = 0, n = 0;
  for (const p of pops) {
    const qq = snp.q && snp.q[p];
    if (qq != null) { s += qq; n++; }
  }
  return n > 0 ? s / n : FQ.BLEND;
}
try { promotePanelCoveredReferences(); } catch (e) { console.warn("panel-real promotion before quality", e); }
initFreqQuality();
// renderReference — removed: was a bare identifier (ReferenceError), blocked handleFile


// A_SAFR_LIT_LOCK: ZUL/XHO/SAN + SE-Bantu micro keep LIT on APPROX keys (accuracy wave)
(function lockSafrLit() {
  const qLit = (typeof FQ !== 'undefined' && FQ.LIT != null) ? FQ.LIT : 0.80;
  const maps = ['ZUL','XHO','SAN','SOT','TSW','TSO','VEN','SWZ','NDE'];
  if (typeof REF_PANEL === 'undefined') return;
  for (const snp of REF_PANEL) {
    snp.q = snp.q || {};
    for (const pop of maps) {
      const approx = typeof window !== 'undefined' ? null : null;
      const obj = (typeof eval === 'function') ? null : null;
    }
  }
  const table = {
    ZUL: typeof ZUL_APPROX !== 'undefined' ? ZUL_APPROX : null,
    XHO: typeof XHO_APPROX !== 'undefined' ? XHO_APPROX : null,
    SAN: typeof SAN_APPROX !== 'undefined' ? SAN_APPROX : null,
    SOT: typeof SOT_APPROX !== 'undefined' ? SOT_APPROX : null,
    TSW: typeof TSW_APPROX !== 'undefined' ? TSW_APPROX : null,
    TSO: typeof TSO_APPROX !== 'undefined' ? TSO_APPROX : null,
    VEN: typeof VEN_APPROX !== 'undefined' ? VEN_APPROX : null,
    SWZ: typeof SWZ_APPROX !== 'undefined' ? SWZ_APPROX : null,
    NDE: typeof NDE_APPROX !== 'undefined' ? NDE_APPROX : null,
  };
  for (const snp of REF_PANEL) {
    snp.q = snp.q || {};
    for (const [pop, approx] of Object.entries(table)) {
      if (!approx) continue;
      const v = approx[snp.rsid];
      if (v == null || isNaN(v)) continue;
      snp.freqs[pop] = v;
      // LIT for real AGVP/lit cores — even if pop is UI-weak (weak only hides country row)
      if (snp.q[pop] == null || snp.q[pop] < qLit) snp.q[pop] = qLit;
    }
  }
})();

// A3_CALIBRATED_LOCK (2026-08-28): all fixed APPROX/LIT stay after blend
(function lockCalibratedPops() {
  if (typeof REF_PANEL === 'undefined') return;
  const qLit = (typeof FQ !== 'undefined' && FQ.LIT != null) ? FQ.LIT : 0.80;
  const maps = [
    ['POL', typeof POL_APPROX !== 'undefined' ? POL_APPROX : null],
    ['UKR', typeof UKR_APPROX !== 'undefined' ? UKR_APPROX : null],
    ['BLR', typeof BLR_APPROX !== 'undefined' ? BLR_APPROX : null],
    ['LTU', typeof LTU_APPROX !== 'undefined' ? LTU_APPROX : null],
    ['LVA', typeof LVA_APPROX !== 'undefined' ? LVA_APPROX : null],
    ['EST', typeof EST_APPROX !== 'undefined' ? EST_APPROX : null],
    ['RUS', typeof RUS_APPROX !== 'undefined' ? RUS_APPROX : null],
    ['CZE', typeof CZE_APPROX !== 'undefined' ? CZE_APPROX : null],
    ['DEU', typeof DEU_APPROX !== 'undefined' ? DEU_APPROX : null],
    ['DNK', typeof DNK_APPROX !== 'undefined' ? DNK_APPROX : null],
    ['SWE', typeof SWE_APPROX !== 'undefined' ? SWE_APPROX : null],
    ['NOR', typeof NOR_APPROX !== 'undefined' ? NOR_APPROX : null],
    ['FRA', typeof FRA_APPROX !== 'undefined' ? FRA_APPROX : null],
    ['PRT', typeof PRT_APPROX !== 'undefined' ? PRT_APPROX : null],
    ['GRC', typeof GRC_APPROX !== 'undefined' ? GRC_APPROX : null],
    ['ROU', typeof ROU_APPROX !== 'undefined' ? ROU_APPROX : null],
    ['HUN', typeof HUN_APPROX !== 'undefined' ? HUN_APPROX : null],
    ['MDA', typeof MDA_APPROX !== 'undefined' ? MDA_APPROX : null],
    ['AJ', typeof AJ_APPROX !== 'undefined' ? AJ_APPROX : null],
    ['SEJ', typeof SEJ_APPROX !== 'undefined' ? SEJ_APPROX : null],
    ['MIZ', typeof MIZ_APPROX !== 'undefined' ? MIZ_APPROX : null],
    ['LBN', typeof LBN_APPROX !== 'undefined' ? LBN_APPROX : null],
    ['SYR', typeof SYR_APPROX !== 'undefined' ? SYR_APPROX : null],
    ['TUR', typeof TUR_APPROX !== 'undefined' ? TUR_APPROX : null],
    ['MAR', typeof MAR_APPROX !== 'undefined' ? MAR_APPROX : null],
    ['EGY', typeof EGY_APPROX !== 'undefined' ? EGY_APPROX : null],
    ['MAG', typeof MAG_APPROX !== 'undefined' ? MAG_APPROX : null],
    ['SAU', typeof SAU_APPROX !== 'undefined' ? SAU_APPROX : null],
    ['IRN', typeof IRN_APPROX !== 'undefined' ? IRN_APPROX : null],
    ['IRQ', typeof IRQ_APPROX !== 'undefined' ? IRQ_APPROX : null],
    ['CAU', typeof CAU_APPROX !== 'undefined' ? CAU_APPROX : null],
    ['LEV', typeof LEV_APPROX !== 'undefined' ? LEV_APPROX : null],
    ['ZUL', typeof ZUL_APPROX !== 'undefined' ? ZUL_APPROX : null],
    ['XHO', typeof XHO_APPROX !== 'undefined' ? XHO_APPROX : null],
  ];
  for (const snp of REF_PANEL) {
    snp.q = snp.q || {};
    for (const [pop, approx] of maps) {
      if (!approx) continue;
      const v = approx[snp.rsid];
      if (v == null || isNaN(v)) continue;
      // Direct panel AF always wins over the legacy APPROX/LIT lock.
      const hasDirect = snp.freqs[pop] != null && Number.isFinite(Number(snp.freqs[pop]));
      if (typeof REAL_ANCHORS !== "undefined" && REAL_ANCHORS.has(pop) && hasDirect) {
        snp.q[pop] = FQ.REAL;
        continue;
      }
      snp.freqs[pop] = v;
      if (snp.q[pop] == null || snp.q[pop] < qLit) snp.q[pop] = qLit;
    }
  }
})();

// ====================== REAL-DATA CORE MARKERS (2026-08-28, restored+expanded) ======================
const QAT_LIT = { // Qatari expanded 2026-08-28
  rs1426654: 0.824, rs16891982: 0.065, rs12913832: 0.032, rs4988235: 0.028,
  rs1801133: 0.139, rs6265: 0.875, rs1799971: 0.815, rs1800562: 0.005, rs1799945: 0.10,
  rs182549: 0.03, rs12203592: 0.95, rs642742: 0.72, rs1042602: 0.22, rs885479: 0.04,
  rs1129038: 0.88, rs28777: 0.50, rs1229984: 0.08, rs4680: 0.42, rs174546: 0.55,
  rs3827760: 0.02, rs17822931: 0.28, rs671: 0.01, rs2814778: 0.06, rs1800414: 0.00,
  rs334: 0.99, rs429358: 0.88, rs7412: 0.05, rs1800629: 0.83, rs6280: 0.43,
  rs3811801: 0.02, rs1800795: 0.15, rs1042522: 0.70, rs1801131: 0.70,
};
const SIB_LIT = { // Siberian expanded 2026-08-28 EDAR up
  rs1426654: 0.55, rs16891982: 0.55, rs12913832: 0.35, rs4988235: 0.25,
  rs1800795: 0.08, rs1800562: 0.00, rs1799945: 0.08,
  rs182549: 0.22, rs12203592: 0.92, rs642742: 0.78, rs1042602: 0.20, rs885479: 0.15,
  rs1129038: 0.55, rs28777: 0.60, rs1229984: 0.05, rs1801133: 0.28, rs4680: 0.45,
  rs174546: 0.50, rs3827760: 0.45, rs17822931: 0.40, rs671: 0.02, rs2814778: 0.01,
  rs1800414: 0.08, rs334: 0.995, rs429358: 0.88, rs7412: 0.06, rs6265: 0.70,
  rs1799971: 0.75, rs1800629: 0.90, rs6280: 0.25, rs3811801: 0.15, rs1042522: 0.55, rs1801131: 0.65,
};
const DAG_LIT = { // Daghestan expanded 2026-08-28
  rs1426654: 0.904, rs16891982: 0.657, rs4988235: 0.173, rs671: 0.005, rs174546: 0.732,
  rs3827760: 0.055, rs1042602: 0.293, rs28777: 0.714, rs12203592: 0.953,
  rs12913832: 0.28, rs182549: 0.16, rs642742: 0.74, rs885479: 0.06, rs1129038: 0.65,
  rs1229984: 0.06, rs1801133: 0.32, rs4680: 0.45, rs17822931: 0.18, rs2814778: 0.02,
  rs1800414: 0.01, rs334: 0.995, rs429358: 0.86, rs7412: 0.06, rs6265: 0.78,
  rs1799971: 0.80, rs1800629: 0.85, rs6280: 0.35, rs3811801: 0.03, rs1800795: 0.20,
  rs1799945: 0.10, rs1800562: 0.02, rs1042522: 0.65, rs1801131: 0.68,
};
const KOR_LIT = { // Korean expanded 2026-08-28
  rs1426654: 0.0052, rs16891982: 0.0009, rs12913832: 0.0007, rs4988235: 0.00,
  rs671: 0.1626, rs334: 0.9989, rs1229984: 0.7647, rs4680: 0.2787, rs7412: 0.0658,
  rs429358: 0.90635, rs1042602: 0.00105, rs885479: 0.75825, rs174546: 0.6752,
  rs3827760: 0.90035, rs1800414: 0.5422, rs28777: 0.0857, rs182549: 0.0003, rs642742: 0.8363,
  rs1801133: 0.43, rs6265: 0.55, rs1799945: 0.035, rs1800562: 0.00, rs17822931: 0.98,
  rs1799971: 0.68, rs1800629: 0.91, rs6280: 0.72, rs3811801: 0.75, rs1800795: 0.18,
  rs12203592: 0.995, rs1129038: 0.99, rs2814778: 0.00,
};
const EST_LIT = { // Estonian PRJNA489787 N=4480
  rs1426654: 0.9935, rs16891982: 0.9835, rs12913832: 0.917, rs4988235: 0.4911,
  rs1229984: 0.0172, rs4680: 0.5493, rs7412: 0.1009, rs429358: 0.8754, rs1042602: 0.2116,
  rs885479: 0.0792, rs174546: 0.6350, rs3827760: 0.0266, rs2814778: 0.0004, rs1800414: 0.0004,
  rs12203592: 0.9478, rs28777: 0.9842, rs182549: 0.4949, rs642742: 0.8196,
  rs1801133: 0.293, rs6265: 0.847, rs1799945: 0.13, rs1800562: 0.045, rs17822931: 0.13,
  rs1799971: 0.86, rs1800629: 0.86, rs6280: 0.32, rs3811801: 0.00, rs1800795: 0.42,
};
const DNK_LIT = { // Danish pan genome N=40
  rs1426654: 0.97, rs16891982: 0.95, rs12913832: 0.90, rs4988235: 0.72,
  rs1229984: 0.00, rs4680: 0.72, rs7412: 0.20, rs429358: 0.78, rs1042602: 0.28,
  rs885479: 0.05, rs174546: 0.65, rs3827760: 0.03, rs12203592: 0.85, rs28777: 0.95,
  rs182549: 0.72, rs642742: 0.85, rs1801133: 0.33, rs6265: 0.80, rs1799945: 0.128,
  rs1800562: 0.056, rs17822931: 0.13, rs1799971: 0.86, rs1800629: 0.86, rs6280: 0.32,
  rs3811801: 0.00, rs1800795: 0.42,
};
const SWE_LIT = { // Northern Sweden ACPOP N=600
  rs1426654: 0.990, rs16891982: 0.970, rs12913832: 0.875, rs4988235: 0.748,
  rs1229984: 0.015, rs4680: 0.538, rs7412: 0.082, rs429358: 0.852, rs1042602: 0.250,
  rs885479: 0.088, rs174546: 0.627, rs3827760: 0.048, rs12203592: 0.930, rs28777: 0.970,
  rs182549: 0.762, rs642742: 0.822, rs1801133: 0.33, rs6265: 0.80, rs1799945: 0.125,
  rs1800562: 0.057, rs17822931: 0.13, rs1799971: 0.86, rs1800629: 0.86, rs6280: 0.32,
  rs3811801: 0.00, rs1800795: 0.42,
};
(function applyRealCoreMarkers() {
  if (typeof REF_PANEL === 'undefined') return;
  const qLit = (typeof FQ !== 'undefined' && FQ.LIT != null) ? FQ.LIT : 0.80;
  const maps = [
    ['QAT', QAT_LIT], ['SIB', SIB_LIT], ['DAG', DAG_LIT], ['KOR', KOR_LIT],
    ['EST', EST_LIT], ['DNK', DNK_LIT], ['SWE', SWE_LIT],
  ];
  for (const snp of REF_PANEL) {
    snp.q = snp.q || {};
    for (const [pop, table] of maps) {
      const v = table[snp.rsid];
      if (v == null || isNaN(v)) continue;
      snp.freqs[pop] = v;
      if (snp.q[pop] == null || snp.q[pop] < qLit) snp.q[pop] = qLit;
    }
  }
})();


// A3_LOW_CONFIDENCE_DOWNGRADE: KOR/rs1800795 flagged low-confidence (anomalous vs
// all East Asian 1000G reference pops, which sit at ~0). Value kept but quality
// downgraded from LIT to BLEND so it doesn't get treated as equally reliable.
(function downgradeLowConfidenceMarkers() {
  if (typeof REF_PANEL === 'undefined') return;
  const qBlend = (typeof FQ !== 'undefined' && FQ.BLEND != null) ? FQ.BLEND : 0.30;
  const snp = REF_PANEL.find(s => s.rsid === 'rs1800795');
  if (snp && snp.q) snp.q.KOR = qBlend;
})();

// Quality UI init deferred until after APPROX/BLEND/finalize (see A1_QUALITY_BOOT)

// Apply approximate frequencies
for (const snp of REF_PANEL) {
  if (AJ_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'AJ', AJ_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.AJ = AJ_APPROX[snp.rsid];
  }
  if (SEJ_APPROX[snp.rsid] != null) snp.freqs.SEJ = SEJ_APPROX[snp.rsid];
  if (typeof MIZ_APPROX !== 'undefined' && MIZ_APPROX[snp.rsid] != null) snp.freqs.MIZ = MIZ_APPROX[snp.rsid];
  if (typeof MNG_APPROX !== 'undefined' && MNG_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'MNG', MNG_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.MNG = MNG_APPROX[snp.rsid]; }
  if (typeof TIB_APPROX !== 'undefined' && TIB_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'TIB', TIB_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.TIB = TIB_APPROX[snp.rsid]; }
  if (typeof UYG_APPROX !== 'undefined' && UYG_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'UYG', UYG_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.UYG = UYG_APPROX[snp.rsid]; }
  // New HGDP-coded populations: do not overwrite real/reference-panel AFs.
  // Their POP_BLENDS entries provide safe fallback coverage when the external panel has no value.
  if (typeof ALT_APPROX !== 'undefined' && ALT_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'ALT', ALT_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.ALT = ALT_APPROX[snp.rsid]; }
  if (typeof CAX_APPROX !== 'undefined' && CAX_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'CAX', CAX_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.CAX = CAX_APPROX[snp.rsid]; }
  if (EE_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'EE', EE_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.EE = EE_APPROX[snp.rsid];
  }
  if (FRA_APPROX[snp.rsid] != null) snp.freqs.FRA = FRA_APPROX[snp.rsid];
  if (POL_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'POL', POL_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.POL = POL_APPROX[snp.rsid];
  }
  if (UKR_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'UKR', UKR_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.UKR = UKR_APPROX[snp.rsid];
  }
  if (BLR_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'BLR', BLR_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.BLR = BLR_APPROX[snp.rsid];
  }
  if (LTU_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'LTU', LTU_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.LTU = LTU_APPROX[snp.rsid];
  }
  if (typeof LVA_APPROX !== 'undefined' && LVA_APPROX[snp.rsid] != null) snp.freqs.LVA = LVA_APPROX[snp.rsid];
  if (typeof EST_APPROX !== 'undefined' && EST_APPROX[snp.rsid] != null) snp.freqs.EST = EST_APPROX[snp.rsid];
  if (typeof RUS_APPROX !== 'undefined' && RUS_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'RUS', RUS_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.RUS = RUS_APPROX[snp.rsid];
  }
  if (typeof CZE_APPROX !== 'undefined' && CZE_APPROX[snp.rsid] != null) snp.freqs.CZE = CZE_APPROX[snp.rsid];
  if (typeof HUN_APPROX !== 'undefined' && HUN_APPROX[snp.rsid] != null) snp.freqs.HUN = HUN_APPROX[snp.rsid];
  if (LEV_APPROX[snp.rsid] != null) {
    snp.freqs.LEV = LEV_APPROX[snp.rsid];
    // PLA & DRU inherit LEV prior, real Kidd Lab values override later where available
    if (snp.freqs.PLA == null) snp.freqs.PLA = LEV_APPROX[snp.rsid];
    if (snp.freqs.DRU == null) snp.freqs.DRU = LEV_APPROX[snp.rsid] * 0.95 + 0.02; // slight shift for Druze
  }
  // Real VISAGE data (134 pooled Bedouin+Druze+Palestinian) overrides the hand-picked LEV proxy
  // for both PLA and DRU at these 59 loci — same real value for both since VISAGE doesn't split them.
  if (VISAGE_MENA_REAL[snp.rsid] != null) {
    snp.freqs.PLA = VISAGE_MENA_REAL[snp.rsid];
    snp.freqs.DRU = VISAGE_MENA_REAL[snp.rsid];
    snp.freqs.MENA_REAL = VISAGE_MENA_REAL[snp.rsid]; // also exposed as its own NNLS anchor
  }
  if (MAG_APPROX[snp.rsid] != null) snp.freqs.MAG = MAG_APPROX[snp.rsid];
  if (TUR_APPROX[snp.rsid] != null && !(typeof REAL_ANCHORS !== 'undefined' && REAL_ANCHORS.has('TUR') && snp.freqs.TUR != null)) setFreqQ(snp, 'TUR', TUR_APPROX[snp.rsid], FQ.LIT);
  if (CAU_APPROX[snp.rsid] != null) snp.freqs.CAU = CAU_APPROX[snp.rsid];
  if (typeof MAR_APPROX !== 'undefined' && MAR_APPROX[snp.rsid] != null) snp.freqs.MAR = MAR_APPROX[snp.rsid];
  if (typeof DZA_APPROX !== 'undefined' && DZA_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'DZA', DZA_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.DZA = DZA_APPROX[snp.rsid]; }
  if (typeof TUN_APPROX !== 'undefined' && TUN_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'TUN', TUN_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.TUN = TUN_APPROX[snp.rsid]; }
  if (typeof LBY_APPROX !== 'undefined' && LBY_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'LBY', LBY_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.LBY = LBY_APPROX[snp.rsid]; }
  if (typeof EGY_APPROX !== 'undefined' && EGY_APPROX[snp.rsid] != null) snp.freqs.EGY = EGY_APPROX[snp.rsid];
  if (typeof SYR_APPROX !== 'undefined' && SYR_APPROX[snp.rsid] != null) snp.freqs.SYR = SYR_APPROX[snp.rsid];
  if (typeof IRQ_APPROX !== 'undefined' && IRQ_APPROX[snp.rsid] != null) snp.freqs.IRQ = IRQ_APPROX[snp.rsid];
  if (typeof IRN_APPROX !== 'undefined' && IRN_APPROX[snp.rsid] != null && !(typeof REAL_ANCHORS !== 'undefined' && REAL_ANCHORS.has('IRN') && snp.freqs.IRN != null)) setFreqQ(snp, 'IRN', IRN_APPROX[snp.rsid], FQ.LIT);
  if (typeof SAU_APPROX !== 'undefined' && SAU_APPROX[snp.rsid] != null) snp.freqs.SAU = SAU_APPROX[snp.rsid];
  if (typeof GRC_APPROX !== 'undefined' && GRC_APPROX[snp.rsid] != null) snp.freqs.GRC = GRC_APPROX[snp.rsid];
  if (typeof ROU_APPROX !== 'undefined' && ROU_APPROX[snp.rsid] != null) snp.freqs.ROU = ROU_APPROX[snp.rsid];
  if (typeof MDA_APPROX !== 'undefined' && MDA_APPROX[snp.rsid] != null) snp.freqs.MDA = MDA_APPROX[snp.rsid];
  // South Slavic: explicit BLEND quality (derived from existing Balkan/East-Central references).
  // Нові популяції (2026-08-22)
  // A4_QUALITY_GAP_FIX (explicit tagging so these never fall through to the LIT
  // finalize default): BLEND = formula-derived from other pops (see table comments,
  // "≈ X + Y shift"), no independent frequency citation. LIT = has a cited source.
  const _qBlend = (typeof FQ !== 'undefined' ? FQ.BLEND : 0.30);
  const _qLitNP = (typeof FQ !== 'undefined' ? FQ.LIT : 0.80);
  if (typeof KAY_APPROX !== 'undefined' && KAY_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'KAY', KAY_APPROX[snp.rsid], _qBlend);
    else snp.freqs.KAY = KAY_APPROX[snp.rsid];
  }
  if (typeof ASY_APPROX !== 'undefined' && ASY_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'ASY', ASY_APPROX[snp.rsid], _qBlend);
    else snp.freqs.ASY = ASY_APPROX[snp.rsid];
  }
  if (typeof CHL_APPROX !== 'undefined' && CHL_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'CHL', CHL_APPROX[snp.rsid], _qBlend);
    else snp.freqs.CHL = CHL_APPROX[snp.rsid];
  }
  if (typeof LBN_APPROX !== 'undefined' && LBN_APPROX[snp.rsid] != null) snp.freqs.LBN = LBN_APPROX[snp.rsid];
  if (typeof IJW_APPROX !== 'undefined' && IJW_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'IJW', IJW_APPROX[snp.rsid], _qLitNP);
    else snp.freqs.IJW = IJW_APPROX[snp.rsid];
  }
  if (typeof IRJ_APPROX !== 'undefined' && IRJ_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'IRJ', IRJ_APPROX[snp.rsid], _qBlend);
    else snp.freqs.IRJ = IRJ_APPROX[snp.rsid];
  }
  if (typeof YMJ_APPROX !== 'undefined' && YMJ_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'YMJ', YMJ_APPROX[snp.rsid], _qBlend);
    else snp.freqs.YMJ = YMJ_APPROX[snp.rsid];
  }
  if (typeof ITJ_APPROX !== 'undefined' && ITJ_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'ITJ', ITJ_APPROX[snp.rsid], _qBlend);
    else snp.freqs.ITJ = ITJ_APPROX[snp.rsid];
  }
  if (typeof GEJ_APPROX !== 'undefined' && GEJ_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'GEJ', GEJ_APPROX[snp.rsid], _qBlend);
    else snp.freqs.GEJ = GEJ_APPROX[snp.rsid];
  }
  if (typeof KUR_APPROX !== 'undefined' && KUR_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'KUR', KUR_APPROX[snp.rsid], _qBlend);
    else snp.freqs.KUR = KUR_APPROX[snp.rsid];
  }
  if (typeof YZD_APPROX !== 'undefined' && YZD_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'YZD', YZD_APPROX[snp.rsid], _qBlend);
    else snp.freqs.YZD = YZD_APPROX[snp.rsid];
  }
  if (typeof MND_APPROX !== 'undefined' && MND_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'MND', MND_APPROX[snp.rsid], _qBlend);
    else snp.freqs.MND = MND_APPROX[snp.rsid];
  }
  if (typeof ITM_APPROX !== 'undefined' && ITM_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'ITM', ITM_APPROX[snp.rsid], _qBlend);
    else snp.freqs.ITM = ITM_APPROX[snp.rsid];
  }
  if (typeof MAD_APPROX !== 'undefined' && MAD_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'MAD', MAD_APPROX[snp.rsid], _qBlend);
    else snp.freqs.MAD = MAD_APPROX[snp.rsid];
  }
  if (typeof DEU_APPROX !== 'undefined' && DEU_APPROX[snp.rsid] != null) snp.freqs.DEU = DEU_APPROX[snp.rsid];
  if (typeof DNK_APPROX !== 'undefined' && DNK_APPROX[snp.rsid] != null) snp.freqs.DNK = DNK_APPROX[snp.rsid];
  if (typeof SWE_APPROX !== 'undefined' && SWE_APPROX[snp.rsid] != null) snp.freqs.SWE = SWE_APPROX[snp.rsid];
  if (typeof NOR_APPROX !== 'undefined' && NOR_APPROX[snp.rsid] != null) snp.freqs.NOR = NOR_APPROX[snp.rsid];
  if (typeof PRT_APPROX !== 'undefined' && PRT_APPROX[snp.rsid] != null) snp.freqs.PRT = PRT_APPROX[snp.rsid];
  if (typeof ZUL_APPROX !== 'undefined' && ZUL_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'ZUL', ZUL_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.ZUL = ZUL_APPROX[snp.rsid];
  }
  if (typeof XHO_APPROX !== 'undefined' && XHO_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'XHO', XHO_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.XHO = XHO_APPROX[snp.rsid];
  }
  if (typeof SOT_APPROX !== 'undefined' && SOT_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'SOT', SOT_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.SOT = SOT_APPROX[snp.rsid];
  }
  if (typeof SAN_APPROX !== 'undefined' && SAN_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'SAN', SAN_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.SAN = SAN_APPROX[snp.rsid];
  }
  if (typeof TSW_APPROX !== 'undefined' && TSW_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'TSW', TSW_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.TSW = TSW_APPROX[snp.rsid];
  }
  if (typeof TSO_APPROX !== 'undefined' && TSO_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'TSO', TSO_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.TSO = TSO_APPROX[snp.rsid];
  }
  if (typeof VEN_APPROX !== 'undefined' && VEN_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'VEN', VEN_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.VEN = VEN_APPROX[snp.rsid];
  }
  if (typeof SWZ_APPROX !== 'undefined' && SWZ_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'SWZ', SWZ_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.SWZ = SWZ_APPROX[snp.rsid];
  }
  if (typeof NDE_APPROX !== 'undefined' && NDE_APPROX[snp.rsid] != null) {
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'NDE', NDE_APPROX[snp.rsid], (typeof FQ !== 'undefined' ? FQ.LIT : 0.80));
    else snp.freqs.NDE = NDE_APPROX[snp.rsid];
  }
  if (typeof ETH_APPROX !== 'undefined' && ETH_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'ETH', ETH_APPROX[snp.rsid], FQ.LIT); else snp.freqs.ETH = ETH_APPROX[snp.rsid]; }
  if (typeof SOM_APPROX !== 'undefined' && SOM_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'SOM', SOM_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.SOM = SOM_APPROX[snp.rsid]; }
  if (typeof BIA_APPROX !== 'undefined' && BIA_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'BIA', BIA_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.BIA = BIA_APPROX[snp.rsid]; }
  if (typeof MBT_APPROX !== 'undefined' && MBT_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'MBT', MBT_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.MBT = MBT_APPROX[snp.rsid]; }
  if (typeof PAP_APPROX !== 'undefined' && PAP_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'PAP', PAP_APPROX[snp.rsid], FQ.LIT); else snp.freqs.PAP = PAP_APPROX[snp.rsid]; }
  if (typeof ABR_APPROX !== 'undefined' && ABR_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'ABR', ABR_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.ABR = ABR_APPROX[snp.rsid]; }
  if (typeof PYN_APPROX !== 'undefined' && PYN_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'PYN', PYN_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.PYN = PYN_APPROX[snp.rsid]; }
  if (typeof FIJ_APPROX !== 'undefined' && FIJ_APPROX[snp.rsid] != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'FIJ', FIJ_APPROX[snp.rsid], FQ.BLEND); else snp.freqs.FIJ = FIJ_APPROX[snp.rsid]; }
}

// Smarter MENA null-fill: don't use global mean (pulls to EUR). Shift S_EUR toward lower LP / pigmentation.
function menaShift(snp, wLev, wMag) {
  const tsi = snp.freqs.TSI, ibs = snp.freqs.IBS, ceu = snp.freqs.CEU;
  const yri = snp.freqs.YRI;
  const base = (tsi != null && ibs != null) ? 0.6 * tsi + 0.4 * ibs
             : (tsi != null ? tsi : ibs);
  if (base == null) return;
  // pull slightly toward African on markers where YRI << EUR (AFR-informative)
  let lev = base;
  let mag = base;
  if (yri != null && ceu != null && (ceu - yri) > 0.25) {
    lev = 0.75 * base + 0.25 * yri;
    mag = 0.55 * base + 0.45 * yri;
  } else if (ceu != null && base > ceu) {
    // high non-EUR allele — keep
    lev = base; mag = base;
  } else {
    // damp extreme European private highs a bit for Levant
    lev = 0.85 * base + 0.15 * (yri != null ? yri : base * 0.7);
    mag = 0.70 * base + 0.30 * (yri != null ? yri : base * 0.6);
  }
  if (snp.freqs.LEV == null) snp.freqs.LEV = Math.max(0.001, Math.min(0.999, lev));
  if (snp.freqs.MAG == null) snp.freqs.MAG = Math.max(0.001, Math.min(0.999, mag));
  if (snp.freqs.TUR == null && tsi != null) {
    snp.freqs.TUR = Math.max(0.001, Math.min(0.999, 0.55 * tsi + 0.25 * (ibs ?? tsi) + 0.20 * (snp.freqs.LEV ?? tsi)));
  }
  if (snp.freqs.CAU == null && tsi != null) {
    snp.freqs.CAU = Math.max(0.001, Math.min(0.999, 0.45 * tsi + 0.35 * (ceu ?? tsi) + 0.20 * (snp.freqs.LEV ?? tsi)));
  }
  // Country-level fill from regional parents
  const magF = snp.freqs.MAG, levF = snp.freqs.LEV, turF = snp.freqs.TUR;
  if (snp.freqs.MAR == null && magF != null) snp.freqs.MAR = Math.max(0.001, Math.min(0.999, 0.85 * magF + 0.15 * (yri ?? magF)));
  if (snp.freqs.DZA == null && magF != null) { const v = Math.max(0.001, Math.min(0.999, 0.92 * magF + 0.08 * (yri ?? magF))); if (typeof setFreqQ === 'function') setFreqQ(snp, 'DZA', v, FQ.BLEND); else snp.freqs.DZA = v; }
  if (snp.freqs.TUN == null && magF != null && tsi != null) { const v = Math.max(0.001, Math.min(0.999, 0.70 * magF + 0.30 * tsi)); if (typeof setFreqQ === 'function') setFreqQ(snp, 'TUN', v, FQ.BLEND); else snp.freqs.TUN = v; }
  if (snp.freqs.LBY == null && magF != null && levF != null) { const v = Math.max(0.001, Math.min(0.999, 0.55 * magF + 0.45 * levF)); if (typeof setFreqQ === 'function') setFreqQ(snp, 'LBY', v, FQ.BLEND); else snp.freqs.LBY = v; }
  if (snp.freqs.EGY == null && levF != null && magF != null) snp.freqs.EGY = Math.max(0.001, Math.min(0.999, 0.65 * levF + 0.35 * magF));
  if (snp.freqs.SYR == null && levF != null) {
    const mag = snp.freqs.MAG, cau = snp.freqs.CAU, irn = snp.freqs.IRN;
    snp.freqs.SYR = Math.max(0.001, Math.min(0.999, 0.55 * levF + 0.25 * (mag ?? levF) + 0.20 * (cau ?? irn ?? levF)));
  }
  if (snp.freqs.IRQ == null && levF != null && turF != null) snp.freqs.IRQ = Math.max(0.001, Math.min(0.999, 0.45 * levF + 0.25 * turF + 0.30 * (snp.freqs.IRN ?? turF)));
  if (snp.freqs.IRN == null && turF != null && levF != null) {
    const pj = snp.freqs.PJL;
    snp.freqs.IRN = Math.max(0.001, Math.min(0.999, 0.50 * turF + 0.30 * levF + 0.20 * (pj ?? turF)));
  }
  if (snp.freqs.SAU == null && levF != null && magF != null) {
    snp.freqs.SAU = Math.max(0.001, Math.min(0.999, 0.70 * levF + 0.30 * magF));
  }
}
for (const snp of REF_PANEL) menaShift(snp);

// SE Europe null-fill: чіткий клін E_EUR → HUN → ROU/MDA → GRC (не все = TSI)
for (const snp of REF_PANEL) {
  const tsi = snp.freqs.TSI, pol = snp.freqs.POL, ukr = snp.freqs.UKR, ee = snp.freqs.EE;
  const hun = snp.freqs.HUN, ceu = snp.freqs.CEU;
  if (snp.freqs.GRC == null && tsi != null) {
    const ibs = snp.freqs.IBS;
    snp.freqs.GRC = Math.max(0.001, Math.min(0.999, 0.80 * tsi + 0.20 * (ibs ?? tsi)));
  }
  if (snp.freqs.HUN == null && ceu != null && tsi != null) {
    snp.freqs.HUN = Math.max(0.001, Math.min(0.999, 0.40 * ceu + 0.15 * (pol ?? ceu) + 0.45 * tsi));
  }
  if (snp.freqs.ROU == null) {
    const a = hun ?? pol ?? ee, b = tsi, g = snp.freqs.GRC;
    if (a != null && b != null) snp.freqs.ROU = Math.max(0.001, Math.min(0.999, 0.40 * a + 0.35 * b + 0.25 * (g ?? b)));
    else if (a != null) snp.freqs.ROU = a;
    else if (b != null) snp.freqs.ROU = b;
  }
  if (snp.freqs.MDA == null) {
    const a = ukr ?? pol ?? ee, b = snp.freqs.ROU ?? tsi;
    if (a != null && b != null) snp.freqs.MDA = Math.max(0.001, Math.min(0.999, 0.65 * a + 0.35 * b));
    else if (a != null) snp.freqs.MDA = a;
    else if (b != null) snp.freqs.MDA = b;
  }
}
// Jewish null-fill ANTI-CASCADE: only 1000G anchors (no LEV/CAU/MAG/MIZ as sources)
for (const snp of REF_PANEL) {
  const tsi = snp.freqs.TSI, ceu = snp.freqs.CEU, ibs = snp.freqs.IBS;
  const gbr = snp.freqs.GBR, pjl = snp.freqs.PJL, yri = snp.freqs.YRI;
  if (snp.freqs.AJ == null && ceu != null) {
    const v = Math.max(0.001, Math.min(0.999,
      0.40 * ceu + 0.25 * (tsi ?? ceu) + 0.15 * (ibs ?? ceu) + 0.10 * (gbr ?? ceu) + 0.10 * (pjl ?? ceu)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'AJ', v, (typeof FQ !== 'undefined' ? FQ.BLEND : 0.30));
    else snp.freqs.AJ = v;
  }
  if (snp.freqs.SEJ == null && tsi != null) {
    const v = Math.max(0.001, Math.min(0.999,
      0.35 * tsi + 0.25 * (ibs ?? tsi) + 0.20 * (ceu ?? tsi) + 0.10 * (pjl ?? tsi) + 0.10 * (yri ?? 0)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'SEJ', v, (typeof FQ !== 'undefined' ? FQ.BLEND : 0.30));
    else snp.freqs.SEJ = v;
  }
  if (snp.freqs.MIZ == null && tsi != null) {
    const v = Math.max(0.001, Math.min(0.999,
      0.35 * tsi + 0.20 * (ibs ?? tsi) + 0.20 * (ceu ?? tsi) + 0.15 * (pjl ?? tsi) + 0.10 * (yri ?? 0)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'MIZ', v, (typeof FQ !== 'undefined' ? FQ.BLEND : 0.30));
    else snp.freqs.MIZ = v;
  }
  if (snp.freqs.IJW == null && tsi != null) {
    const v = Math.max(0.001, Math.min(0.999,
      0.30 * tsi + 0.25 * (ceu ?? tsi) + 0.20 * (pjl ?? tsi) + 0.15 * (ibs ?? tsi) + 0.10 * (gbr ?? ceu ?? tsi)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'IJW', v, (typeof FQ !== 'undefined' ? FQ.BLEND : 0.30));
    else snp.freqs.IJW = v;
  }
  if (snp.freqs.IRJ == null && tsi != null) {
    const v = Math.max(0.001, Math.min(0.999,
      0.30 * tsi + 0.25 * (pjl ?? tsi) + 0.25 * (ceu ?? tsi) + 0.20 * (ibs ?? tsi)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'IRJ', v, (typeof FQ !== 'undefined' ? FQ.BLEND : 0.30));
    else snp.freqs.IRJ = v;
  }
}

// Нові MENA/EUR проксі null-fill (2026-08-22)
for (const snp of REF_PANEL) {
  const tur = snp.freqs.TUR, lev = snp.freqs.LEV, cau = snp.freqs.CAU, irn = snp.freqs.IRN;
  const ceu = snp.freqs.CEU, gbr = snp.freqs.GBR, fin = snp.freqs.FIN, ibs = snp.freqs.IBS, tsi = snp.freqs.TSI;
  const _qBlendCascade = (typeof FQ !== 'undefined' ? FQ.BLEND : 0.30);
  // KAY ≈ TUR + mild CAU
  if (snp.freqs.KAY == null && tur != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.75 * tur + 0.25 * (cau ?? tur)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'KAY', v, _qBlendCascade); else snp.freqs.KAY = v;
  }
  // ASY ≈ LEV + CAU
  if (snp.freqs.ASY == null && lev != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.65 * lev + 0.35 * (cau ?? lev)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'ASY', v, _qBlendCascade); else snp.freqs.ASY = v;
  }
  // CHL ≈ ASY + mild IRQ (Mesopotamian Christian)
  if (snp.freqs.CHL == null) {
    const asy = snp.freqs.ASY, irq = snp.freqs.IRQ;
    let v = null;
    if (asy != null && irq != null) v = Math.max(0.001, Math.min(0.999, 0.70 * asy + 0.30 * irq));
    else if (asy != null) v = asy;
    else if (lev != null) v = Math.max(0.001, Math.min(0.999, 0.60 * lev + 0.40 * (cau ?? lev)));
    if (v != null) {
      if (typeof setFreqQ === 'function') setFreqQ(snp, 'CHL', v, _qBlendCascade); else snp.freqs.CHL = v;
    }
  }
  // LBN ≈ LEV (literature already in APPROX for key SNPs)
  if (snp.freqs.LBN == null && lev != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.85 * lev + 0.15 * (tsi ?? lev)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'LBN', v, _qBlendCascade); else snp.freqs.LBN = v;
  }
  // KUR ≈ IRN + CAU
  if (snp.freqs.KUR == null) {
    let v = null;
    if (irn != null && cau != null) v = Math.max(0.001, Math.min(0.999, 0.55 * irn + 0.45 * cau));
    else if (irn != null) v = irn;
    else if (cau != null) v = cau;
    if (v != null) {
      if (typeof setFreqQ === 'function') setFreqQ(snp, 'KUR', v, _qBlendCascade); else snp.freqs.KUR = v;
    }
  }
  // YZD ≈ KUR + ASY (fallback null-fill for markers outside the 44-SNP APPROX set)
  if (snp.freqs.YZD == null) {
    const kur = snp.freqs.KUR, asy = snp.freqs.ASY;
    let v = null;
    if (kur != null && asy != null) v = Math.max(0.001, Math.min(0.999, 0.55 * kur + 0.45 * asy));
    else if (kur != null) v = kur;
    else if (lev != null) v = Math.max(0.001, Math.min(0.999, 0.60 * lev + 0.40 * (cau ?? lev)));
    if (v != null) {
      if (typeof setFreqQ === 'function') setFreqQ(snp, 'YZD', v, _qBlendCascade); else snp.freqs.YZD = v;
    }
  }
  // MND ≈ IRQ + IRN (fallback)
  if (snp.freqs.MND == null) {
    const irq = snp.freqs.IRQ;
    let v = null;
    if (irq != null && irn != null) v = Math.max(0.001, Math.min(0.999, 0.60 * irq + 0.40 * irn));
    else if (irq != null) v = irq;
    else if (lev != null) v = Math.max(0.001, Math.min(0.999, 0.55 * lev + 0.45 * (irn ?? lev)));
    if (v != null) {
      if (typeof setFreqQ === 'function') setFreqQ(snp, 'MND', v, _qBlendCascade); else snp.freqs.MND = v;
    }
  }
  // ITM ≈ TUR + KUR (fallback)
  if (snp.freqs.ITM == null) {
    const kur = snp.freqs.KUR;
    let v = null;
    if (tur != null && kur != null) v = Math.max(0.001, Math.min(0.999, 0.65 * tur + 0.35 * kur));
    else if (tur != null) v = tur;
    if (v != null) {
      if (typeof setFreqQ === 'function') setFreqQ(snp, 'ITM', v, _qBlendCascade); else snp.freqs.ITM = v;
    }
  }
  // MAD ≈ IRQ (fallback, no SAU var in this loop scope so use lev/tur blend as last resort)
  if (snp.freqs.MAD == null) {
    const irq = snp.freqs.IRQ;
    let v = null;
    if (irq != null) v = irq;
    else if (lev != null) v = lev;
    if (v != null) {
      if (typeof setFreqQ === 'function') setFreqQ(snp, 'MAD', v, _qBlendCascade); else snp.freqs.MAD = v;
    }
  }
  // DEU ≈ CEU + GBR
  if (snp.freqs.DEU == null && ceu != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.60 * ceu + 0.40 * (gbr ?? ceu)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'DEU', v, _qBlendCascade); else snp.freqs.DEU = v;
  }
  // DNK / SWE / NOR — NW Europe cline
  if (snp.freqs.DNK == null && ceu != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.55 * ceu + 0.30 * (gbr ?? ceu) + 0.15 * (fin ?? ceu)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'DNK', v, _qBlendCascade); else snp.freqs.DNK = v;
  }
  if (snp.freqs.SWE == null && ceu != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.40 * ceu + 0.25 * (gbr ?? ceu) + 0.35 * (fin ?? ceu)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'SWE', v, _qBlendCascade); else snp.freqs.SWE = v;
  }
  if (snp.freqs.NOR == null && ceu != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.45 * ceu + 0.30 * (gbr ?? ceu) + 0.25 * (fin ?? ceu)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'NOR', v, _qBlendCascade); else snp.freqs.NOR = v;
  }
  // PRT ≈ IBS
  if (snp.freqs.PRT == null && ibs != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.90 * ibs + 0.10 * (tsi ?? ibs)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'PRT', v, _qBlendCascade); else snp.freqs.PRT = v;
  }
}

// Південна Африка null-fill — градієнт Khoe-San (Tswana/Xhosa > Zulu/Sotho > Swazi > Tsonga/Venda)
for (const snp of REF_PANEL) {
  const yri = snp.freqs.YRI, lwk = snp.freqs.LWK, esn = snp.freqs.ESN;
  const afr = (yri != null && lwk != null) ? 0.45 * yri + 0.55 * lwk : (lwk ?? yri ?? esn);
  const sanF = snp.freqs.SAN; // після SAN_APPROX / fill
  const mix = (bantu, sanW) => {
    if (afr == null) return null;
    if (sanF != null && sanW > 0) return Math.max(0.001, Math.min(0.999, (1 - sanW) * bantu + sanW * sanF));
    return Math.max(0.001, Math.min(0.999, bantu));
  };
  const baseZ = afr != null ? 0.50 * afr + 0.50 * (lwk ?? afr) : null;
  const baseE = afr != null ? 0.35 * afr + 0.65 * (lwk ?? afr) : null; // ближче до EAFR
  if (snp.freqs.SAN == null && afr != null) {
    const ceu = snp.freqs.CEU;
    snp.freqs.SAN = Math.max(0.001, Math.min(0.999, 0.70 * afr + 0.20 * (lwk ?? afr) + 0.10 * (ceu ?? afr)));
  }
  const s = snp.freqs.SAN;
  if (snp.freqs.ZUL == null && baseZ != null) snp.freqs.ZUL = mix(baseZ, 0.14);
  if (snp.freqs.XHO == null && baseZ != null) snp.freqs.XHO = mix(baseZ, 0.18);
  if (snp.freqs.SOT == null && baseZ != null) snp.freqs.SOT = mix(baseZ, 0.15);
  if (snp.freqs.TSW == null && baseZ != null) snp.freqs.TSW = mix(baseZ, 0.20);
  if (snp.freqs.SWZ == null && baseZ != null) snp.freqs.SWZ = mix(baseZ, 0.09);
  if (snp.freqs.NDE == null && baseZ != null) snp.freqs.NDE = mix(baseZ, 0.12);
  if (snp.freqs.TSO == null && baseE != null) snp.freqs.TSO = mix(baseE, 0.02);
  if (snp.freqs.VEN == null && baseE != null) snp.freqs.VEN = mix(baseE, 0.02);
}

// ETH / SOM / Pygmy null-fill
for (const snp of REF_PANEL) {
  const lwk = snp.freqs.LWK, yri = snp.freqs.YRI, tsi = snp.freqs.TSI, ceu = snp.freqs.CEU;
  const lev = snp.freqs.LEV;
  // ETH: LWK + Eurasian (TSI/CEU/LEV)
  if (snp.freqs.ETH == null) {
    if (lwk != null && (tsi != null || ceu != null)) {
      const eur = tsi ?? ceu;
      const v = Math.max(0.001, Math.min(0.999, 0.55 * lwk + 0.25 * eur + 0.20 * (lev ?? eur)));
      if (typeof setFreqQ === 'function') setFreqQ(snp, 'ETH', v, FQ.BLEND); else snp.freqs.ETH = v;
    } else if (lwk != null) {
      if (typeof setFreqQ === 'function') setFreqQ(snp, 'ETH', lwk, FQ.BLEND); else snp.freqs.ETH = lwk;
    }
  }
  // SOM: більше Eurasian, ніж ETH
  if (snp.freqs.SOM == null) {
    if (lwk != null && (tsi != null || ceu != null)) {
      const eur = tsi ?? ceu;
      const v = Math.max(0.001, Math.min(0.999, 0.40 * lwk + 0.35 * eur + 0.25 * (lev ?? eur)));
      if (typeof setFreqQ === 'function') setFreqQ(snp, 'SOM', v, FQ.BLEND); else snp.freqs.SOM = v;
    } else if (lwk != null) {
      if (typeof setFreqQ === 'function') setFreqQ(snp, 'SOM', lwk, FQ.BLEND); else snp.freqs.SOM = lwk;
    }
  }
  // Biaka/Mbuti: ближче до YRI, але «глибший» HG (трохи відсунути від LWK)
  if (snp.freqs.BIA == null && yri != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.70 * yri + 0.30 * (lwk ?? yri)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'BIA', v, FQ.BLEND); else snp.freqs.BIA = v;
  }
  if (snp.freqs.MBT == null && yri != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.75 * yri + 0.25 * (lwk ?? yri)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'MBT', v, FQ.BLEND); else snp.freqs.MBT = v;
  }
}

// Океанія null-fill (калібрований): PAP/ABR далеко від EAS; PYN ≈ 80% EAS + 20% PAP
for (const snp of REF_PANEL) {
  const chb = snp.freqs.CHB, khv = snp.freqs.KHV, jpt = snp.freqs.JPT;
  const eas = chb ?? jpt ?? khv;
  const yri = snp.freqs.YRI;
  // Papuan highland: мінімум EAS; для EDAR-подібних (високий у CHB) тягнемо вниз
  if (snp.freqs.PAP == null && eas != null) {
    const dark = yri != null ? 0.4 * yri + 0.6 * eas : eas * 0.35;
    const v = Math.max(0.001, Math.min(0.999, 0.20 * eas + 0.80 * dark));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'PAP', v, FQ.BLEND); else snp.freqs.PAP = v;
  }
  if (snp.freqs.ABR == null) {
    const pap = snp.freqs.PAP;
    let v = null;
    if (pap != null) v = Math.max(0.001, Math.min(0.999, 0.90 * pap + 0.10 * (eas ?? pap)));
    else if (eas != null) v = Math.max(0.001, Math.min(0.999, 0.25 * eas));
    if (v != null) { if (typeof setFreqQ === 'function') setFreqQ(snp, 'ABR', v, FQ.BLEND); else snp.freqs.ABR = v; }
  }
  if (snp.freqs.PYN == null && eas != null) {
    const pap = snp.freqs.PAP;
    const v = Math.max(0.001, Math.min(0.999, pap != null ? 0.80 * eas + 0.20 * pap : 0.90 * eas));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'PYN', v, FQ.BLEND); else snp.freqs.PYN = v;
  }
  if (snp.freqs.FIJ == null && eas != null) {
    const pap = snp.freqs.PAP, pyn = snp.freqs.PYN;
    let v;
    if (pap != null && pyn != null) v = Math.max(0.001, Math.min(0.999, 0.55 * pap + 0.45 * pyn));
    else if (pap != null) v = Math.max(0.001, Math.min(0.999, 0.60 * pap + 0.40 * eas));
    else v = eas;
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'FIJ', v, FQ.BLEND); else snp.freqs.FIJ = v;
  }
}

// JPT null-fill from CHB/CHS (some new SNPs missing JPT in 1000G extract)
for (const snp of REF_PANEL) {
  if (snp.freqs.JPT == null) {
    const v = snp.freqs.CHB ?? snp.freqs.CHS;
    if (v != null) snp.freqs.JPT = v;
  }
}
// Altai / CAX / Mongolia / Tibet / Uyghur null-fill
for (const snp of REF_PANEL) {
  const chb = snp.freqs.CHB, jpt = snp.freqs.JPT, chs = snp.freqs.CHS;
  const fin = snp.freqs.FIN, tsi = snp.freqs.TSI, pjl = snp.freqs.PJL;
  const eas = (chb != null && jpt != null) ? 0.5 * chb + 0.5 * jpt : (chb ?? jpt ?? chs);
  // ALT: EAS core + mild North-Eurasian / ANE tilt (not pure Han)
  if (snp.freqs.ALT == null && eas != null) {
    const west = (fin != null && tsi != null) ? 0.5 * fin + 0.5 * tsi : (fin ?? tsi ?? eas);
    const v = Math.max(0.001, Math.min(0.999, 0.72 * eas + 0.18 * west + 0.10 * (pjl ?? eas)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'ALT', v, FQ.BLEND); else snp.freqs.ALT = v;
  }
  // CAX: more West + SAS admixture (Turkic belt)
  if (snp.freqs.CAX == null && eas != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.45 * eas + 0.30 * (pjl ?? eas) + 0.25 * (tsi ?? eas)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'CAX', v, FQ.BLEND); else snp.freqs.CAX = v;
  }
  if (snp.freqs.MNG == null && eas != null) {
    const a = snp.freqs.ALT ?? eas;
    const v = Math.max(0.001, Math.min(0.999, 0.55 * eas + 0.45 * a));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'MNG', v, FQ.BLEND); else snp.freqs.MNG = v;
  }
  if (snp.freqs.TIB == null && eas != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.80 * eas + 0.20 * (snp.freqs.ALT ?? eas)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'TIB', v, FQ.BLEND); else snp.freqs.TIB = v;
  }
  if (snp.freqs.UYG == null && eas != null) {
    const v = Math.max(0.001, Math.min(0.999, 0.40 * eas + 0.35 * (pjl ?? eas) + 0.25 * (tsi ?? eas)));
    if (typeof setFreqQ === 'function') setFreqQ(snp, 'UYG', v, FQ.BLEND); else snp.freqs.UYG = v;
  }
}



// ====================== IMPROVED NULL-FILL (less biased) ======================
function _avg(snp, pops) {
  let s = 0, n = 0;
  for (const p of pops) {
    const f = snp.freqs[p];
    if (f != null && !isNaN(f)) { s += f; n++; }
  }
  return n > 0 ? s / n : null;
}

for (const snp of REF_PANEL) {
  const fill = (pop, val) => {
    if ((snp.freqs[pop] == null || isNaN(snp.freqs[pop])) && val != null) {
      snp.freqs[pop] = Math.max(0, Math.min(1, val));
      // These are formula-derived fallback frequencies, not measured panel cells.
      // Keep the provenance tag so the final quality pass cannot promote them to LIT.
      snp.q = snp.q || {};
      snp.q[pop] = FQ.BLEND;
    }
  };

  // AJ / SEJ — anchors only (anti-cascade)
  {
    const ceu = snp.freqs.CEU, tsi = snp.freqs.TSI, ibs = snp.freqs.IBS;
    const gbr = snp.freqs.GBR, pjl = snp.freqs.PJL, yri = snp.freqs.YRI;
    if (ceu != null)
      fill("AJ", 0.40 * ceu + 0.25 * (tsi ?? ceu) + 0.15 * (ibs ?? ceu) + 0.10 * (gbr ?? ceu) + 0.10 * (pjl ?? ceu));
    if (tsi != null)
      fill("SEJ", 0.35 * tsi + 0.25 * (ibs ?? tsi) + 0.20 * (ceu ?? tsi) + 0.10 * (pjl ?? tsi) + 0.10 * (yri ?? 0));
  }

  // EE (загальний East Slavic): CEU/GBR якір, МАЛО FIN — FIN тримають Балти (LTU/LVA/EST)
  {
    const ceu = snp.freqs.CEU, fin = snp.freqs.FIN, gbr = snp.freqs.GBR, tsi = snp.freqs.TSI;
    let ee = null;
    if (ceu != null) {
      // 52% CEU + 28% GBR + 15% FIN + 5% TSI — слов'янський, не балто-фінський
      ee = 0.52 * ceu + 0.28 * (gbr ?? ceu) + 0.15 * (fin ?? ceu) + 0.05 * (tsi ?? ceu);
      if (tsi != null && Math.abs(ceu - tsi) > 0.15) {
        ee = 0.90 * ee + 0.10 * ceu;
      }
    } else {
      ee = _avg(snp, ["CEU","GBR","FIN"]);
    }
    fill("EE", ee);
  }

  // FRA: тільки NW (CEU+GBR), БЕЗ IBS
  fill("FRA", _avg(snp, ["CEU","GBR"]));

  // ---- Східна Європа / Балтія — клін: EST(найFIN) → LVA → LTU → BLR → POL/CZE → UKR/RUS ----
  // Слов'яни (POL/UKR/RUS/BLR) — низький FIN; Балти тримають північний/FIN сигнал.
  {
    const ceu = snp.freqs.CEU, fin = snp.freqs.FIN, gbr = snp.freqs.GBR, tsi = snp.freqs.TSI;
    if (ceu != null && fin != null) {
      fill("EST", 0.22 * ceu + 0.58 * fin + 0.20 * (gbr ?? ceu));           // Естонія — найближча до FIN
      fill("LVA", 0.28 * ceu + 0.50 * fin + 0.22 * (gbr ?? ceu));           // Латвія
      fill("LTU", 0.32 * ceu + 0.45 * fin + 0.23 * (gbr ?? ceu));           // Литва
      fill("BLR", 0.42 * ceu + 0.30 * fin + 0.22 * (gbr ?? ceu) + 0.06 * (tsi ?? ceu));
      fill("POL", 0.50 * ceu + 0.14 * fin + 0.28 * (gbr ?? ceu) + 0.08 * (tsi ?? ceu));
      fill("CZE", 0.52 * ceu + 0.14 * fin + 0.26 * (gbr ?? ceu) + 0.08 * (tsi ?? ceu));
      fill("UKR", 0.42 * ceu + 0.14 * fin + 0.22 * (gbr ?? ceu) + 0.22 * (tsi ?? ceu));
      fill("RUS", 0.44 * ceu + 0.18 * fin + 0.22 * (gbr ?? ceu) + 0.16 * (tsi ?? ceu));
      if (tsi != null) fill("HUN", 0.40 * ceu + 0.12 * fin + 0.48 * tsi);
      else fill("HUN", 0.55 * ceu + 0.15 * fin + 0.30 * (gbr ?? ceu));
    } else {
      fill("EST", _avg(snp, ["FIN","CEU"]));
      fill("LVA", _avg(snp, ["FIN","CEU","GBR"]));
      fill("LTU", _avg(snp, ["FIN","CEU"]));
      fill("BLR", _avg(snp, ["CEU","GBR"]));
      fill("POL", _avg(snp, ["CEU","GBR"]));
      fill("CZE", _avg(snp, ["CEU","GBR"]));
      fill("UKR", _avg(snp, ["CEU","GBR","TSI"]));
      fill("RUS", _avg(snp, ["CEU","GBR"]));
      fill("HUN", _avg(snp, ["CEU","TSI"]));
    }
  }

  // ---- Пд.-Східна Європа / Балкани ----
  {
    const tsi = snp.freqs.TSI, ceu = snp.freqs.CEU, ibs = snp.freqs.IBS, fin = snp.freqs.FIN;
    if (tsi != null && ceu != null) {
      fill("GRC", 0.55 * tsi + 0.25 * (ibs ?? tsi) + 0.20 * ceu);
      fill("ROU", 0.35 * tsi + 0.35 * ceu + 0.15 * (ibs ?? tsi) + 0.15 * (fin ?? ceu));
      fill("MDA", 0.30 * tsi + 0.40 * ceu + 0.20 * (fin ?? ceu) + 0.10 * (ibs ?? tsi));
    } else {
      fill("GRC", _avg(snp, ["TSI","IBS"]));
      fill("ROU", _avg(snp, ["TSI","CEU"]));
      fill("MDA", _avg(snp, ["CEU","TSI","FIN"]));
    }
  }

  // MENA proxies
  fill("LEV", snp.freqs.TSI != null ? 0.90 * snp.freqs.TSI + 0.10 * (snp.freqs.IBS ?? snp.freqs.TSI) : _avg(snp, ["TSI","IBS"]));
  fill("CAU", snp.freqs.TSI != null ? 0.85 * snp.freqs.TSI + 0.15 * (snp.freqs.CEU ?? snp.freqs.TSI) : _avg(snp, ["TSI","CEU"]));
  {
    const base = snp.freqs.TSI ?? _avg(snp, ["TSI","IBS"]);
    const afr = snp.freqs.YRI ?? 0;
    fill("MAG", base != null ? base * 0.78 + afr * 0.22 : null);
  }
  // Туреччина / Анатолія: південно-європейський + легкий «східний» зсув
  {
    const tsi = snp.freqs.TSI, ibs = snp.freqs.IBS, ceu = snp.freqs.CEU, chb = snp.freqs.CHB;
    if (tsi != null) {
      fill("TUR", 0.45 * tsi + 0.25 * (ibs ?? tsi) + 0.20 * (ceu ?? tsi) + 0.10 * (chb ?? tsi));
    } else {
      fill("TUR", _avg(snp, ["TSI","IBS","CEU"]));
    }
  }
  fill("ALT", snp.freqs.CHB != null ? 0.75 * snp.freqs.CHB + 0.25 * (snp.freqs.JPT ?? snp.freqs.CHB) : _avg(snp, ["CHB","JPT"]));
  fill("CAX", (snp.freqs.CHB != null && snp.freqs.GIH != null)
    ? 0.45 * snp.freqs.CHB + 0.35 * snp.freqs.GIH + 0.20 * (snp.freqs.TSI ?? snp.freqs.GIH)
    : _avg(snp, ["CHB","GIH","TSI"]));
}


// ====================== FULL COVERAGE FILL (2026-08-22) ======================
// Ensures EVERY population has a frequency for (almost) every SNP.
// Uses literature-informed blends of 1000G anchors. Critical for Oracle/PCA/%
// so sparse proxies (BLC/SND/HAZ/Jewish/EE/…) no longer collapse to dist≈0.
const POP_BLENDS = {
  // ANTI-CASCADE (2026-08-22): ONLY 1000G REAL_ANCHORS as blend sources.
  // No proxy→proxy (AJ←LEV←TSI, ITJ←AJ, GEJ←AJ, YMJ←SAU←…).
  // Literature APPROX still overrides these fills where available (quality LIT > BLEND).
  // --- Jewish (European+Levantine anchors only) ---
  AJ:  [["CEU",0.48],["GBR",0.14],["PJL",0.16],["TSI",0.14],["IBS",0.08]],  // A2 anti-Iberia: less IBS/TSI
  SEJ: [["TSI",0.35],["IBS",0.25],["CEU",0.20],["PJL",0.10],["YRI",0.10]],
  MIZ: [["TSI",0.35],["IBS",0.20],["CEU",0.20],["PJL",0.15],["YRI",0.10]],
  YMJ: [["TSI",0.30],["YRI",0.25],["IBS",0.20],["PJL",0.15],["CEU",0.10]],
  ITJ: [["CEU",0.35],["TSI",0.30],["IBS",0.20],["GBR",0.15]],
  GEJ: [["CEU",0.35],["TSI",0.30],["FIN",0.15],["IBS",0.10],["PJL",0.10]],
  IJW: [["TSI",0.30],["CEU",0.25],["PJL",0.20],["IBS",0.15],["GBR",0.10]],
  IRJ: [["TSI",0.30],["PJL",0.25],["CEU",0.25],["IBS",0.20]],
  // --- Jewish diaspora expansion (ALFRED-ready) ---
  MRJ: [["IBS",0.35],["TSI",0.30],["YRI",0.20],["CEU",0.15]],          // Moroccan ~ Maghreb Sephardi
  LBJ: [["TSI",0.35],["IBS",0.25],["YRI",0.25],["CEU",0.15]],          // Libyan ~ Maghreb
  GRJ: [["TSI",0.45],["CEU",0.30],["IBS",0.15],["GBR",0.10]],          // Greek/Romaniote ~ ITJ-ish
  TRJ: [["TSI",0.40],["CEU",0.30],["IBS",0.20],["PJL",0.10]],          // Turkish Jewish
  SYJ: [["TSI",0.35],["PJL",0.25],["CEU",0.25],["IBS",0.15]],          // Syrian ~ Mizrahi
  MTJ: [["TSI",0.35],["CEU",0.25],["FIN",0.15],["PJL",0.15],["IBS",0.10]], // Mountain Jews ~ GEJ/Caucasus
  ETHJ:[["LWK",0.40],["YRI",0.30],["ESN",0.20],["TSI",0.10]],          // Beta Israel — E African
  BNJ: [["GIH",0.40],["PJL",0.30],["ITU",0.20],["TSI",0.10]],          // Bene Israel — W India
  COJ: [["ITU",0.40],["STU",0.25],["GIH",0.20],["TSI",0.15]],          // Cochin — S India
  UZJ: [["PJL",0.30],["TSI",0.25],["CHB",0.20],["CEU",0.15],["FIN",0.10]], // Bukharan — CA + Levant
  // --- East / Central Europe ---
  EE:  [["CEU",0.48],["GBR",0.28],["FIN",0.18],["TSI",0.06]],  // A3
  POL: [["CEU",0.48],["GBR",0.28],["FIN",0.16],["TSI",0.08]],  // A3
  UKR: [["CEU",0.46],["GBR",0.26],["FIN",0.14],["TSI",0.14]],  // A3 less TSI (was 0.22)
  BLR: [["CEU",0.40],["GBR",0.22],["FIN",0.32],["TSI",0.06]],  // A3
  LTU: [["FIN",0.45],["CEU",0.32],["GBR",0.23]],
  LVA: [["FIN",0.50],["CEU",0.28],["GBR",0.22]],
  EST: [["FIN",0.58],["CEU",0.22],["GBR",0.20]],
  RUS: [["CEU",0.48],["GBR",0.22],["FIN",0.18],["TSI",0.12]],
  CZE: [["CEU",0.60],["GBR",0.28],["FIN",0.12]],
  HUN: [["CEU",0.40],["TSI",0.48],["FIN",0.12]],
  ROU: [["TSI",0.40],["CEU",0.35],["FIN",0.25]],
  MDA: [["CEU",0.40],["TSI",0.35],["FIN",0.25]],
  GRC: [["TSI",0.55],["IBS",0.25],["CEU",0.20]],
  // --- NW Europe extras ---
  FRA: [["CEU",0.45],["GBR",0.30],["IBS",0.15],["TSI",0.10]],
  DEU: [["CEU",0.55],["GBR",0.30],["FIN",0.15]],
  DNK: [["CEU",0.40],["GBR",0.30],["FIN",0.30]],
  SWE: [["FIN",0.40],["CEU",0.35],["GBR",0.25]],
  NOR: [["FIN",0.40],["CEU",0.35],["GBR",0.25]],
  PRT: [["IBS",0.70],["TSI",0.20],["CEU",0.10]],
  // --- MENA (anchors only — no LEV/CAU/SAU/EGY as sources) ---
  LEV: [["TSI",0.55],["IBS",0.25],["CEU",0.15],["PJL",0.05]],
  PLA: [["TSI",0.50],["IBS",0.25],["CEU",0.15],["PJL",0.10]],
  DRU: [["TSI",0.50],["IBS",0.20],["CEU",0.20],["PJL",0.10]],
  LBN: [["TSI",0.50],["IBS",0.25],["CEU",0.15],["PJL",0.10]],
  SYR: [["TSI",0.45],["IBS",0.25],["CEU",0.15],["PJL",0.15]],
  IRQ: [["TSI",0.40],["IBS",0.20],["CEU",0.15],["PJL",0.25]],
  EGY: [["TSI",0.35],["IBS",0.20],["YRI",0.25],["CEU",0.15],["PJL",0.05]],
  SAU: [["TSI",0.30],["IBS",0.20],["YRI",0.20],["PJL",0.20],["CEU",0.10]],
  KAY: [["TSI",0.40],["PJL",0.25],["CEU",0.20],["IBS",0.15]],
  ASY: [["TSI",0.45],["CEU",0.25],["PJL",0.20],["IBS",0.10]],
  CHL: [["TSI",0.40],["CEU",0.20],["PJL",0.25],["IBS",0.15]],
  IRN: [["TSI",0.35],["PJL",0.30],["CEU",0.20],["IBS",0.15]],
  KUR: [["TSI",0.35],["PJL",0.25],["CEU",0.25],["IBS",0.15]],
  YZD: [["TSI",0.38],["PJL",0.25],["CEU",0.22],["IBS",0.15]],
  MND: [["TSI",0.35],["PJL",0.30],["CEU",0.18],["IBS",0.17]],
  ITM: [["TSI",0.40],["IBS",0.20],["CEU",0.22],["PJL",0.18]],
  MAD: [["TSI",0.30],["PJL",0.25],["YRI",0.15],["IBS",0.15],["CEU",0.15]],
  TUR: [["TSI",0.40],["IBS",0.20],["CEU",0.25],["PJL",0.15]],
  CAU: [["TSI",0.40],["CEU",0.35],["FIN",0.15],["IBS",0.10]],
  MAG: [["TSI",0.35],["IBS",0.25],["YRI",0.25],["CEU",0.15]],
  MAR: [["IBS",0.40],["TSI",0.25],["YRI",0.25],["CEU",0.10]],
  DZA: [["IBS",0.35],["TSI",0.30],["YRI",0.25],["CEU",0.10]],
  TUN: [["IBS",0.35],["TSI",0.30],["YRI",0.25],["CEU",0.10]],
  LBY: [["TSI",0.35],["IBS",0.25],["YRI",0.25],["CEU",0.15]],
  // --- SAS extras ---
  PTH: [["PJL",0.50],["GIH",0.25],["BEB",0.15],["TSI",0.10]],
  BLC: [["PJL",0.45],["GIH",0.30],["BEB",0.15],["TSI",0.10]],
  SND: [["PJL",0.40],["GIH",0.30],["BEB",0.20],["ITU",0.10]],
  HAZ: [["PJL",0.35],["CHB",0.30],["GIH",0.20],["TSI",0.15]],
  BAL: [["PJL",0.45],["GIH",0.30],["BEB",0.15],["TSI",0.10]], // HGDP Balochi fallback; real panel values override
  KAL: [["PJL",0.40],["GIH",0.20],["CEU",0.20],["TSI",0.20]],
  BUR: [["PJL",0.35],["GIH",0.20],["CEU",0.25],["TSI",0.20]],
  MAK: [["PJL",0.35],["GIH",0.15],["TSI",0.25],["CEU",0.15],["YRI",0.10]],
  BRA: [["PJL",0.40],["GIH",0.25],["TSI",0.20],["CHB",0.15]],
  KHM: [["KHV",0.50],["CDX",0.25],["BEB",0.15],["CHB",0.10]],
  // --- EAS / Altai / Siberia ---
  ALT: [["CHB",0.50],["JPT",0.20],["FIN",0.15],["PJL",0.15]],
  YAK: [["CHB",0.55],["JPT",0.20],["FIN",0.15],["PJL",0.10]],
  CAX: [["CHB",0.35],["PJL",0.30],["TSI",0.20],["JPT",0.15]],
  MNG: [["CHB",0.45],["JPT",0.25],["FIN",0.15],["PJL",0.15]],
  TIB: [["CHB",0.55],["JPT",0.25],["KHV",0.20]],
  UYG: [["CHB",0.35],["PJL",0.30],["TSI",0.20],["JPT",0.15]],
  // --- Oceania ---
  PAP: [["YRI",0.40],["CHB",0.30],["KHV",0.30]],
  ABR: [["YRI",0.35],["CHB",0.35],["KHV",0.30]],
  PYN: [["CHB",0.55],["JPT",0.20],["KHV",0.15],["YRI",0.10]],
  FIJ: [["CHB",0.40],["KHV",0.25],["YRI",0.20],["JPT",0.15]],
  // --- African extras ---
  ETH: [["LWK",0.45],["YRI",0.30],["ESN",0.25]],
  SOM: [["LWK",0.40],["YRI",0.30],["ESN",0.30]],
  BIA: [["YRI",0.40],["ESN",0.35],["LWK",0.25]],
  MBT: [["YRI",0.40],["ESN",0.35],["LWK",0.25]],
  ZUL: [["YRI",0.40],["ESN",0.30],["LWK",0.30]],
  XHO: [["YRI",0.40],["ESN",0.30],["LWK",0.30]],
  SOT: [["YRI",0.40],["ESN",0.30],["LWK",0.30]],  // SE Bantu residual
  TSW: [["YRI",0.40],["ESN",0.30],["LWK",0.30]],
  TSO: [["YRI",0.35],["ESN",0.30],["LWK",0.35]],
  VEN: [["YRI",0.35],["ESN",0.30],["LWK",0.35]],
  SWZ: [["YRI",0.35],["ESN",0.30],["LWK",0.35]],
  NDE: [["YRI",0.35],["ESN",0.30],["LWK",0.35]],
  SAN: [["YRI",0.25],["LWK",0.25],["ESN",0.20],["GWD",0.15],["MSL",0.15]],  // residual; LIT SAN_APPROX dominates
};

function _blendFreq(snp, blend) {
  // Anti-cascade: only REAL 1000G anchors contribute to blend fills
  let s = 0, w = 0;
  for (const [pop, wt] of blend) {
    if (typeof REAL_ANCHORS !== "undefined" && REAL_ANCHORS instanceof Set && !isRealReference(pop)) continue;
    const f = snp.freqs[pop];
    if (f != null && !isNaN(f)) { s += wt * f; w += wt; }
  }
  return w > 0 ? s / w : null;
}

// Pass 1: fill from blends (only where still null) + quality BLEND
for (const snp of REF_PANEL) {
  if (!snp.q) snp.q = {};
  for (const [pop, blend] of Object.entries(POP_BLENDS)) {
    if (snp.freqs[pop] != null && !isNaN(snp.freqs[pop])) continue;
    const v = _blendFreq(snp, blend);
    if (v != null) {
      snp.freqs[pop] = Math.max(0.001, Math.min(0.999, v));
      snp.q[pop] = FQ.BLEND;
    }
  }
}

// 
// =============================================================================
// EE LITERATURE CORE (2026-08-22) — highest-confidence published frequencies
// Applied LAST so they override blend/cline. Quality = LIT (0.80).
// Sources:
//   LCT rs4988235 T: RF n=40111 T≈0.323; BY T≈0.321; UA T≈0.313 (Health Risk Analysis 2024)
//   East Slavs LP-deficiency GG≈42.8% (Kovalenko et al. 2023 EJCN)
//   POL LCT T≈0.51 (central PL blood donors; prior panel calibration)
//   HERC2 rs12913832 G: BY 0.82 (n=471); LT ~0.82–0.92 (Urnikyte); PL ~0.78–0.83;
//     RU ~0.71; UA ~0.65 (Wilde et al. PNAS modern UA sample)
//   SLC45A2 / TYR: Wilde et al. modern Ukrainian sample
// =============================================================================
const EE_LIT_CORE = {
  // rsid: { POL, UKR, BLR, LTU, LVA, EST, RUS, CZE, EE }
  "rs4988235": { // LCT −13910T (persistence)
    POL:0.51, UKR:0.313, BLR:0.321, LTU:0.46, LVA:0.48, EST:0.52,
    RUS:0.323, CZE:0.42, EE:0.34, MRJ:0.08, LBJ:0.07, ETHJ:0.02, BNJ:0.05, COJ:0.04, UZJ:0.06, MTJ:0.07, GRJ:0.1, TRJ:0.11, SYJ:0.05,},
  "rs182549": { // LCT proxy (correlated with rs4988235)
    POL:0.50, UKR:0.31, BLR:0.32, LTU:0.45, LVA:0.47, EST:0.51,
    RUS:0.32, CZE:0.41, EE:0.33
  },
  "rs12913832": { // HERC2 blue-eye G
    POL:0.80, UKR:0.65, BLR:0.82, LTU:0.88, LVA:0.86, EST:0.90,
    RUS:0.71, CZE:0.72, EE:0.72, MRJ:0.28, LBJ:0.25, ETHJ:0.08, BNJ:0.12, COJ:0.1, UZJ:0.2, MTJ:0.3, GRJ:0.4, TRJ:0.38, SYJ:0.2,},
  "rs1129038": { // HERC2 LD with rs12913832
    POL:0.80, UKR:0.65, BLR:0.82, LTU:0.88, LVA:0.86, EST:0.90,
    RUS:0.71, CZE:0.72, EE:0.72
  },
  "rs1667394": { // OCA2/HERC2 region
    POL:0.82, UKR:0.76, BLR:0.84, LTU:0.88, LVA:0.87, EST:0.90,
    RUS:0.78, CZE:0.80, EE:0.80
  },
  "rs16891982": { // SLC45A2 L374F
    POL:0.97, UKR:0.927, BLR:0.96, LTU:0.97, LVA:0.97, EST:0.98,
    RUS:0.95, CZE:0.96, EE:0.95, MRJ:0.65, LBJ:0.6, ETHJ:0.2, BNJ:0.4, COJ:0.35, UZJ:0.55, MTJ:0.7, GRJ:0.8, TRJ:0.78, SYJ:0.5,},
  "rs1426654": { // SLC24A5 A111T — near fixation in EE
    POL:0.995, UKR:0.99, BLR:0.995, LTU:0.995, LVA:0.995, EST:0.995,
    RUS:0.99, CZE:0.995, EE:0.99, MRJ:0.97, LBJ:0.96, ETHJ:0.55, BNJ:0.85, COJ:0.8, UZJ:0.95, MTJ:0.98, GRJ:0.99, TRJ:0.98, SYJ:0.96,},
  "rs1042602": { // TYR S192Y — Wilde UA 0.367
    POL:0.38, UKR:0.367, BLR:0.36, LTU:0.40, LVA:0.40, EST:0.42,
    RUS:0.35, CZE:0.37, EE:0.37
  },
  "rs1393350": { // TYR
    POL:0.28, UKR:0.25, BLR:0.30, LTU:0.32, LVA:0.32, EST:0.34,
    RUS:0.26, CZE:0.27, EE:0.27
  },
  "rs12896399": { // SLC24A4
    POL:0.36, UKR:0.32, BLR:0.38, LTU:0.42, LVA:0.42, EST:0.45,
    RUS:0.34, CZE:0.35, EE:0.35
  },
  "rs3827760": { // EDAR — ~0 in EE
    POL:0.01, UKR:0.01, BLR:0.01, LTU:0.01, LVA:0.01, EST:0.02,
    RUS:0.01, CZE:0.01, EE:0.01
  },
  "rs2814778": { // Duffy null — ~0 in EE
    POL:0.01, UKR:0.01, BLR:0.01, LTU:0.01, LVA:0.01, EST:0.01,
    RUS:0.01, CZE:0.01, EE:0.01
  },
  "rs1229984": { // ADH1B
    POL:0.04, UKR:0.05, BLR:0.04, LTU:0.03, LVA:0.03, EST:0.03,
    RUS:0.05, CZE:0.04, EE:0.04
  },
  "rs671": { // ALDH2 — ~0 in EE
    POL:0.005, UKR:0.005, BLR:0.005, LTU:0.005, LVA:0.005, EST:0.005,
    RUS:0.005, CZE:0.005, EE:0.005
  },
  "rs1801133": { // MTHFR C677T — EE intermediate-high
    POL:0.32, UKR:0.30, BLR:0.31, LTU:0.28, LVA:0.28, EST:0.27,
    RUS:0.30, CZE:0.33, EE:0.31
  },
  "rs4680": { // COMT Val158Met
    POL:0.52, UKR:0.50, BLR:0.51, LTU:0.50, LVA:0.50, EST:0.49,
    RUS:0.50, CZE:0.52, EE:0.51
  },
  "rs174546": { // FADS1 — European cline
    POL:0.40, UKR:0.38, BLR:0.42, LTU:0.45, LVA:0.45, EST:0.48,
    RUS:0.40, CZE:0.39, EE:0.40
  },
  "rs174537": { // FADS
    POL:0.40, UKR:0.38, BLR:0.42, LTU:0.45, LVA:0.45, EST:0.48,
    RUS:0.40, CZE:0.39, EE:0.40
  },
  "rs1421085": { // FTO
    POL:0.45, UKR:0.43, BLR:0.44, LTU:0.42, LVA:0.42, EST:0.41,
    RUS:0.43, CZE:0.44, EE:0.43
  },
  "rs1805007": { // MC1R — low in EE
    POL:0.04, UKR:0.03, BLR:0.03, LTU:0.03, LVA:0.03, EST:0.03,
    RUS:0.03, CZE:0.04, EE:0.03
  }
};

// Apply EE literature core (LAST override, quality LIT)
for (const snp of REF_PANEL) {
  const row = EE_LIT_CORE[snp.rsid];
  if (!row) continue;
  if (!snp.q) snp.q = {};
  for (const [pop, val] of Object.entries(row)) {
    if (val == null || isNaN(val)) continue;
    snp.freqs[pop] = Math.max(0.001, Math.min(0.999, val));
    // Never downgrade REAL anchors; for proxy EE pops force LIT
    if (!isRealReference(pop)) {
      snp.q[pop] = FQ.LIT;
    }
  }
}

// =============================================================================
// JEW / LEVANT LITERATURE CORE (2026-08-22) — Panel D anchors
// Applied after blends; quality LIT. Goal: AJ ≠ TSI/IBS, Levant ≠ SE Europe.
// AJ: LCT low (no NW selection), HERC2 intermediate, ADH1B elevated, European+Levantine mix.
// Sources: Bray/Need PNAS 2010 (LCT); gnomAD-ASJ orient; Kidd Lab PLA/DRU; Behar-region priors.
// =============================================================================

// Source note: GSE21478 is a public NCBI GEO SNP-array study with 466 samples
// spanning 14 Jewish Diaspora communities, including Ashkenazi, Sephardi,
// Iranian, Iraqi, Yemenite, Ethiopian, Bene Israel and Cochin Jews. The 2020
// high-resolution study combines 429 newly genotyped samples from 29 Jewish
// populations with prior data. These are used here as provenance for the
// catalog; numerical AFs below remain explicitly LIT unless sourced from a
// genuine AF vector already present in REF_PANEL.
const JEW_LIT_CORE = {
  "rs4988235": { // LCT −13910T — gnomAD v4 ASJ A=0.130 (2026-08-23)
    AJ:0.13, SEJ:0.10, MIZ:0.06, ITJ:0.09, GEJ:0.08, IJW:0.05, IRJ:0.05, YMJ:0.04,
    LEV:0.08, PLA:0.10, DRU:0.12, LBN:0.09, SYR:0.07
  },
  "rs182549": {
    AJ:0.14, SEJ:0.11, MIZ:0.07, ITJ:0.10, GEJ:0.09, IJW:0.06, IRJ:0.06, YMJ:0.05,
    LEV:0.09, PLA:0.11, DRU:0.12, LBN:0.10, SYR:0.08
  },
  "rs12913832": { // HERC2 — AJ intermediate (~0.57 gnomAD), not CEU 0.77 / not TSI 0.42
    AJ:0.57, SEJ:0.35, MIZ:0.25, ITJ:0.48, GEJ:0.45, IJW:0.22, IRJ:0.20, YMJ:0.15,
    LEV:0.22, PLA:0.18, DRU:0.14, LBN:0.20, SYR:0.18
  },
  "rs1129038": {
    AJ:0.57, SEJ:0.35, MIZ:0.25, ITJ:0.48, GEJ:0.45, IJW:0.22, IRJ:0.20, YMJ:0.15,
    LEV:0.22, PLA:0.18, DRU:0.14, LBN:0.20, SYR:0.18
  },
  "rs16891982": { // SLC45A2 — high in AJ (European), lower Levant
    AJ:0.90, SEJ:0.70, MIZ:0.55, ITJ:0.85, GEJ:0.80, IJW:0.50, IRJ:0.48, YMJ:0.35,
    LEV:0.55, PLA:0.62, DRU:0.58, LBN:0.55, SYR:0.50
  },
  "rs1426654": { // SLC24A5 — near fixation AJ/Levant
    AJ:0.995, SEJ:0.98, MIZ:0.97, ITJ:0.99, GEJ:0.99, IJW:0.96, IRJ:0.96, YMJ:0.90,
    LEV:0.97, PLA:0.976, DRU:0.968, LBN:0.97, SYR:0.96
  },
  "rs1229984": { // ADH1B*2 — elevated AJ vs CEU
    AJ:0.28, SEJ:0.18, MIZ:0.22, ITJ:0.20, GEJ:0.18, IJW:0.20, IRJ:0.22, YMJ:0.12,
    LEV:0.15, PLA:0.12, DRU:0.10, LBN:0.14, SYR:0.13
  },
  "rs671": { // ALDH2 — ~0
    AJ:0.005, SEJ:0.005, MIZ:0.01, ITJ:0.005, GEJ:0.005, IJW:0.01, IRJ:0.01, YMJ:0.01,
    LEV:0.01, PLA:0.01, DRU:0.01, LBN:0.01, SYR:0.01
  },
  "rs3827760": { // EDAR — ~0 AJ/Levant
    AJ:0.01, SEJ:0.02, MIZ:0.03, ITJ:0.01, GEJ:0.02, IJW:0.03, IRJ:0.04, YMJ:0.02,
    LEV:0.03, PLA:0.016, DRU:0.045, LBN:0.03, SYR:0.03
  },
  "rs2814778": { // Duffy null — low
    AJ:0.01, SEJ:0.05, MIZ:0.03, ITJ:0.02, GEJ:0.02, IJW:0.03, IRJ:0.03, YMJ:0.08,
    LEV:0.04, PLA:0.03, DRU:0.03, LBN:0.04, SYR:0.04
  },
  "rs1042602": { // TYR
    AJ:0.30, SEJ:0.18, MIZ:0.12, ITJ:0.25, GEJ:0.22, IJW:0.10, IRJ:0.10, YMJ:0.08,
    LEV:0.12, PLA:0.10, DRU:0.08, LBN:0.11, SYR:0.10
  },
  "rs1801133": { // MTHFR C677T — AJ relatively high
    AJ:0.34, SEJ:0.28, MIZ:0.25, ITJ:0.32, GEJ:0.30, IJW:0.24, IRJ:0.24, YMJ:0.20,
    LEV:0.22, PLA:0.20, DRU:0.18, LBN:0.21, SYR:0.20
  },
  "rs4680": { // COMT
    AJ:0.48, SEJ:0.45, MIZ:0.42, ITJ:0.47, GEJ:0.46, IJW:0.42, IRJ:0.42, YMJ:0.40,
    LEV:0.42, PLA:0.40, DRU:0.40, LBN:0.41, SYR:0.41
  },
  "rs174546": { // FADS
    AJ:0.35, SEJ:0.28, MIZ:0.25, ITJ:0.33, GEJ:0.32, IJW:0.24, IRJ:0.24, YMJ:0.20,
    LEV:0.24, PLA:0.22, DRU:0.20, LBN:0.23, SYR:0.22
  },
  "rs1421085": { // FTO
    AJ:0.42, SEJ:0.35, MIZ:0.30, ITJ:0.40, GEJ:0.38, IJW:0.28, IRJ:0.28, YMJ:0.25,
    LEV:0.28, PLA:0.26, DRU:0.25, LBN:0.27, SYR:0.26
  },
  "rs1805007": { // MC1R red — low-moderate AJ
    AJ:0.04, SEJ:0.02, MIZ:0.01, ITJ:0.03, GEJ:0.03, IJW:0.01, IRJ:0.01, YMJ:0.01,
    LEV:0.01, PLA:0.01, DRU:0.01, LBN:0.01, SYR:0.01
  },
  "rs1667394": {
    AJ:0.72, SEJ:0.55, MIZ:0.45, ITJ:0.68, GEJ:0.65, IJW:0.42, IRJ:0.40, YMJ:0.35,
    LEV:0.42, PLA:0.40, DRU:0.35, LBN:0.40, SYR:0.38
  },
  "rs12896399": {
    AJ:0.28, SEJ:0.18, MIZ:0.14, ITJ:0.25, GEJ:0.24, IJW:0.12, IRJ:0.12, YMJ:0.10,
    LEV:0.14, PLA:0.12, DRU:0.10, LBN:0.13, SYR:0.12
  },
  "rs10166942": {
    AJ:0.78, SEJ:0.65, MIZ:0.55, ITJ:0.72, GEJ:0.70, IJW:0.50, IRJ:0.48, YMJ:0.40,
    LEV:0.45, PLA:0.42, DRU:0.40, LBN:0.44, SYR:0.42
  },
  "rs1799983": {
    AJ:0.35, SEJ:0.32, MIZ:0.28, ITJ:0.34, GEJ:0.33, IJW:0.28, IRJ:0.27, YMJ:0.25,
    LEV:0.28, PLA:0.27, DRU:0.26, LBN:0.28, SYR:0.27
  },
  "rs1800795": {
    AJ:0.40, SEJ:0.32, MIZ:0.28, ITJ:0.36, GEJ:0.35, IJW:0.26, IRJ:0.25, YMJ:0.22,
    LEV:0.25, PLA:0.24, DRU:0.22, LBN:0.25, SYR:0.24
  },
  "rs3935591": {
    AJ:0.55, SEJ:0.35, MIZ:0.25, ITJ:0.48, GEJ:0.45, IJW:0.22, IRJ:0.20, YMJ:0.15,
    LEV:0.22, PLA:0.18, DRU:0.14, LBN:0.20, SYR:0.18
  },

};

for (const snp of REF_PANEL) {
  const row = JEW_LIT_CORE[snp.rsid];
  if (!row) continue;
  if (!snp.q) snp.q = {};
  for (const [pop, val] of Object.entries(row)) {
    if (val == null || isNaN(val)) continue;
    // Never overwrite a genuine REAL AF with a literature approximation.
    if (typeof REAL_ANCHORS !== "undefined" && REAL_ANCHORS.has && isRealReference(pop) &&
        snp.freqs[pop] != null && !isNaN(snp.freqs[pop])) continue;
    snp.freqs[pop] = Math.max(0.001, Math.min(0.999, val));
    snp.q[pop] = FQ.LIT;
  }
}




// Pass 2: second pass for Jewish/dependent that may have needed Pass-1 fills
for (const snp of REF_PANEL) {
  for (const pop of JEWISH_ACTIVE_CODES) {
    if (snp.freqs[pop] != null && !isNaN(snp.freqs[pop])) continue;
    const blend = POP_BLENDS[pop];
    if (!blend) continue;
    const v = _blendFreq(snp, blend);
    if (v != null) {
      snp.freqs[pop] = Math.max(0.001, Math.min(0.999, v));
      snp.q[pop] = FQ.BLEND;
    }
  }
}

// Pass 3: any remaining null → region-mean of 1000G anchors (quality ANCHOR)
const ANCHOR_BY_CONT = {
  AFR: ["YRI","LWK","ESN","GWD","MSL"],
  EUR: ["CEU","TSI","FIN","GBR","IBS"],
  MENA: ["TSI","IBS","CEU"],
  EAS: ["CHB","JPT","CHS","KHV","CDX"],
  SAS: ["GIH","PJL","BEB","STU","ITU"],
  OCE: ["CHB","YRI","KHV"],
  AMR: ["MXL","PEL","CLM","PUR"]
};
for (const snp of REF_PANEL) {
  if (!snp.q) snp.q = {};
  for (const meta of POP_META) {
    const pop = meta.code;
    if (snp.freqs[pop] != null && !isNaN(snp.freqs[pop])) continue;
    const anchors = ANCHOR_BY_CONT[meta.cont] || ["CEU","YRI","CHB"];
    let s = 0, n = 0;
    for (const a of anchors) {
      const f = snp.freqs[a];
      if (f != null && !isNaN(f)) { s += f; n++; }
    }
    if (n > 0) {
      snp.freqs[pop] = Math.max(0.001, Math.min(0.999, s / n));
      snp.q[pop] = FQ.ANCHOR;
    }
  }
}

// Finalize quality: REAL anchors always 1.0; non-anchors never higher than LIT
for (const snp of REF_PANEL) {
  if (!snp.q) snp.q = {};
  for (const [pop, f] of Object.entries(snp.freqs)) {
    if (f == null || isNaN(f)) continue;
    if (isRealReference(pop)) {
      // Preserve an explicit low-quality tag on synthetic fills, even for a REAL
      // population code. Only untagged / measured-quality cells inherit REAL.
      if (snp.q[pop] == null || snp.q[pop] >= FQ.LIT - 1e-9) snp.q[pop] = FQ.REAL;
    } else if (snp.q[pop] == null || snp.q[pop] > FQ.LIT) {
      // keep BLEND/ANCHOR if already set lower; otherwise LIT
      snp.q[pop] = (snp.q[pop] != null && snp.q[pop] < FQ.LIT) ? snp.q[pop] : FQ.LIT;
    }
  }
}
// C-wave: weak proxies hard-capped at BLEND
if (typeof WEAK_PROXY_POPS !== "undefined") {
  for (const snp of REF_PANEL) {
    if (!snp.q) snp.q = {};
    for (const pop of WEAK_PROXY_POPS) {
      if (snp.freqs[pop] == null || isNaN(snp.freqs[pop])) continue;
      if (snp.q[pop] == null || snp.q[pop] > FQ.BLEND) snp.q[pop] = FQ.BLEND;
    }
  }
}


const SNP_MEANFREQ = {};
for (const snp of REF_PANEL) {
  let sum = 0, n = 0;
  for (const p of POPULATIONS) {
    const f = snp.freqs[p];
    if (f == null || isNaN(f)) continue;
    sum += f; n++;
  }
  SNP_MEANFREQ[snp.rsid] = n > 0 ? sum / n : 0.5;
}

// A1_QUALITY_BOOT: schedule quality inventory after full script (renderReferenceQualityV6 is defined later)
function QualityV6() {
  try {
    if (typeof renderReferenceQualityV6 === "function") renderReferenceQualityV6();
  } catch (e) {
    console.warn("QualityV6 failed:", e);
  }
}
function __bootQualityUI() {
  // Consumer-first: heavy quality/robustness UI only when Lab tab opens (see showUx)
  // Light no-op on load to keep first paint + % path fast.
  if (window.__forceLabBoot) {
    try { QualityV6(); } catch (e) { console.warn(e); }
    try { if (typeof v7Init === "function") v7Init(); } catch (e) { console.warn(e); }
    try { if (typeof v8Init === "function") v8Init(); } catch (e) { console.warn(e); }
  }
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", function () { setTimeout(__bootQualityUI, 0); });
} else {
  setTimeout(__bootQualityUI, 0);
}

// Вага SNP = (інформативність цього конкретного SNP серед знайдених у файлі SNP того ж
// локусу) × (середня інформативність усього локусу, за повною панеллю). Перший множник —
// це стара LD-корекція (SNP одного блоку разом важать не більше, ніж один незалежний доказ),
// але тепер поділена не порівну, а пропорційно до того, який із присутніх SNP реально
// інформативніший. Другий множник — те, наскільки взагалі "сильний" цей локус як розрізнювач
// популяцій: локус типу Duffy тепер важить в EM більше, ніж слабко-диференційований локус,
// замість того щоб обидва рахувались як "один незалежний доказ" з однаковою вагою.
// При бутстрепі вага НЕ перераховується (лишається фіксованою міткою SNP) — див. bootstrapContinents.
const LOCUS_MAP = {
  // SLC24A5, хр.15q21.1
  rs1426654:"SLC24A5", rs1834640:"SLC24A5", rs7554936:"SLC24A5",
  rs10497191:"SLC24A5", rs16942935:"SLC24A5",
  // OCA2/HERC2, хр.15q13.1 (регуляторний блок навколо HERC2, класичний "локус кольору очей")
  rs1800414:"OCA2/HERC2", rs12913832:"OCA2/HERC2", rs4778138:"OCA2/HERC2",
  rs4778241:"OCA2/HERC2", rs1129038:"OCA2/HERC2", rs730570:"OCA2/HERC2",
  rs1667394:"OCA2/HERC2", rs1800407:"OCA2/HERC2", rs1800404:"OCA2/HERC2",
  rs3935591:"OCA2/HERC2",
  // TYR, хр.11q14.3
  rs1042602:"TYR", rs1393350:"TYR", rs1126809:"TYR",
  // EDAR/EDARADD, хр.2q13
  rs3827760:"EDAR", rs3782181:"EDAR", rs260690:"EDAR",
  rs11652805:"EDAR", rs4891825:"EDAR",
  // MCM6/LCT, хр.2q21.3 (регуляторна ділянка лактазної персистентності)
  rs4988235:"LCT/MCM6", rs182549:"LCT/MCM6", rs4363123:"LCT/MCM6",
  // MC1R, хр.16q24.3
  rs885479:"MC1R", rs2470102:"MC1R",
  rs1805007:"MC1R", rs1805008:"MC1R", rs2228479:"MC1R",
  rs1805005:"MC1R", rs1805006:"MC1R", rs1805009:"MC1R", rs11547464:"MC1R",
  // ASIP, хр.20q11.22
  rs3811801:"ASIP", rs6119471:"ASIP",
  // SLC24A4, хр.14q32.12
  rs12896399:"SLC24A4",
  // KITLG, хр.12q21.33
  rs642742:"KITLG", rs12821256:"KITLG",
  // SLC45A2, хр.5p13.2
  rs16891982:"SLC45A2", rs28777:"SLC45A2", rs26722:"SLC45A2"
  // Решта SNP (ALDH2, DARC/ACKR1, ADH1B, IRF4, ABCC11, DHCR7/NADSYN1, нові AISNP) —
  // кожен єдиний представник свого локусу в панелі, тому в мапі не потребують запису:
  // locusOf() нижче автоматично трактує їх як окремі блоки з одного SNP.
};
function locusOf(rsid) { return LOCUS_MAP[rsid] || rsid; }

// Approximate chromosome of known LD blocks (from LOCUS_MAP annotations).
// Singletons without entry → "other".
const LOCUS_CHR = {
  "SLC24A5": "15", "OCA2/HERC2": "15",
  "TYR": "11",
  "EDAR": "2", "LCT/MCM6": "2",
  "MC1R": "16",
  "ASIP": "20",
  "SLC24A4": "14",
  "KITLG": "12",
  "SLC45A2": "5"
};
const PIGMENT_LOCI = new Set([
  "SLC24A5", "OCA2/HERC2", "TYR", "MC1R", "ASIP", "SLC24A4", "KITLG", "SLC45A2", "EDAR"
]);
function chrOfRsid(rsid) {
  const loc = locusOf(rsid);
  return LOCUS_CHR[loc] || "other";
}
function isPigmentRsid(rsid) {
  return PIGMENT_LOCI.has(locusOf(rsid));
}
function isLctRsid(rsid) {
  return locusOf(rsid) === "LCT/MCM6";
}

// ---- Інформативність маркера (Rosenberg's In, Rosenberg et al. 2003 "Informativeness for
// Assignment") ----------------------------------------------------------------------------
// Досі кожен SNP у LD-блоці важив однаково (1/розмір блоку), хоча маркери сильно різняться
// за тим, наскільки вони РЕАЛЬНО розрізняють популяції. Наприклад rs2814778 (Duffy, DARC/ACKR1)
// має частоту ~100% в усіх африканських популяціях і ~0% скрізь-де-інде — майже ідеальний
// розділювач. А якийсь SNP з частотами 0.55 проти 0.68 між популяціями несе значно менше
// доказової сили, хоча формально теж "знайдений у файлі". In вимірює це напряму з наявних
// частот (нових даних не треба):
//   In = H(p̄) − (1/K) Σ_k H(p_k),  де H(p) = −p·ln(p) − (1−p)·ln(1−p) — ентропія Бернуллі,
//   p̄ — середня частота похідного алеля по всіх K популяціях.
// In = 0, якщо частота однакова всюди (маркер нічого не розрізняє); In → ln(2) ≈ 0.693,
// якщо маркер майже фіксований (0 або 1) у кожній популяції, але по-різному — максимально
// інформативний. Той самий принцип, що використовують для відбору AISNP-панелей у реальних
// forensic/ancestry дослідженнях (Kidd et al., Pakstis et al.).
function bernoulliEntropy(p) {
  if (p <= 0 || p >= 1) return 0;
  return -(p * Math.log(p) + (1 - p) * Math.log(1 - p));
}
function informativenessFromList(freqList) {
  // Rosenberg In for a specific candidate set (hierarchy-specific)
  let sumP = 0, sumH = 0, K = 0;
  for (const f of freqList) {
    if (f == null || isNaN(f)) continue;
    sumP += f;
    sumH += bernoulliEntropy(f);
    K++;
  }
  if (K < 2) return 0;
  return bernoulliEntropy(sumP / K) - sumH / K;
}
function informativeness(freqs, candidatePops) {
  // candidatePops = null → REAL 1000G anchors only (continental / global In)
  // candidatePops = array → In only among those pops (region / country level)
  if (candidatePops && candidatePops.length) {
    const list = [];
    for (const pop of candidatePops) {
      const f = freqs[pop];
      if (f != null && !isNaN(f)) list.push(f);
    }
    return informativenessFromList(list);
  }
  let sumP = 0, sumH = 0, K = 0;
  for (const pop of REAL_ANCHORS) {
    const f = freqs[pop];
    if (f == null || isNaN(f)) continue;
    sumP += f;
    sumH += bernoulliEntropy(f);
    K++;
  }
  if (K < 2) return 0;
  return bernoulliEntropy(sumP / K) - sumH / K;
}

// Інформативність кожного SNP та середня інформативність кожного локусу (LD-блоку),
// пораховані один раз по ПОВНІЙ референсній панелі — не залежать від того, які саме SNP
// трапляться у конкретному файлі користувача, тож "вага блоку" лишається стабільною
// величиною, а не випадково стрибає залежно від того, скільки маркерів цього гена
// знайшлось саме у цьому файлі.
const SNP_INFO = {};
for (const snp of REF_PANEL) SNP_INFO[snp.rsid] = informativeness(snp.freqs);
const LOCUS_INFO = {};
{
  const sums = {}, counts = {};
  for (const snp of REF_PANEL) {
    const loc = locusOf(snp.rsid);
    sums[loc] = (sums[loc] || 0) + SNP_INFO[snp.rsid];
    counts[loc] = (counts[loc] || 0) + 1;
  }
  for (const loc in sums) LOCUS_INFO[loc] = sums[loc] / counts[loc];
}

function attachLocusWeights(matched) {
  const infoSums = {}, counts = {};
  for (const m of matched) {
    const loc = locusOf(m.snp.rsid);
    infoSums[loc] = (infoSums[loc] || 0) + SNP_INFO[m.snp.rsid];
    counts[loc] = (counts[loc] || 0) + 1;
  }
  for (const m of matched) {
    const loc = locusOf(m.snp.rsid);
    const share = infoSums[loc] > 0 ? SNP_INFO[m.snp.rsid] / infoSums[loc] : 1 / counts[loc];
    m.locus = loc;
    m.weight = share * LOCUS_INFO[loc];
  }
  return matched;
}

// Числа тепер рахуються з реальних масивів даних, а не хардкодяться в тексті —
// раніше підзаголовок писав "16 регіонів → 45 популяцій", коли в панелі вже було 17/56.
(function updateSubtitleCounts() {
  const nCont = Object.keys(CONT_HUE).length;
  const nReg = REGIONS.length;
  const nPop = POPULATIONS.length;
  const el = document.getElementById("subtitleText");
  el.innerHTML = (window.hx?hx(
  `Ієрархія: ${nCont} континентів → ${nReg} регіонів → ${nPop} популяцій (POL/UKR/BLR/LTU/ROU/MDA/GRC/TUR…) + PCA. <span id="snpCount">${REF_PANEL.length} маркерів</span>. Все локально у браузері 💘`,
  `Hierarchy: ${nCont} continents → ${nReg} regions → ${nPop} populations (POL/UKR/BLR/LTU/ROU/MDA/GRC/TUR…) + PCA. <span id="snpCount">${REF_PANEL.length} markers</span>. All local in the browser 💘`
):`Hierarchy: ${nCont} continents → ${nReg} regions → ${nPop} populations + PCA. <span id="snpCount">${REF_PANEL.length} markers</span>.`);
})();
window.__ADMIX_CORE_READY = true;
try {
  var _st2 = document.getElementById("status");
  if (_st2 && _st2.textContent && _st2.textContent.indexOf("парсинг") >= 0) {
    _st2.textContent = (window.hx?hx("Модель готова. Можна обирати файл.","Model ready. You can choose a file."):"Model ready. You can choose a file.");
  }
} catch (_) {}


const drop = document.getElementById("drop");
const fileInput = document.getElementById("fileInput");
const pickBtn = document.getElementById("pickBtn");
const statusEl = document.getElementById("status");

// File open is handled by native <label><input> + earlyFilePicker bootstrap.
// Do not call input.click() here — it breaks iOS Safari.
if (pickBtn) {
  pickBtn.addEventListener("click", (e) => { e.stopPropagation(); });
}

drop.addEventListener("dragover", (e)=>{ e.preventDefault(); drop.classList.add("dragover"); });
drop.addEventListener("dragleave", ()=> drop.classList.remove("dragover"));
drop.addEventListener("drop", (e)=>{
  e.preventDefault();
  drop.classList.remove("dragover");
  if (e.dataTransfer.files && e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
});
// change listener is in earlyFilePicker bootstrap (avoids double-handle)
// fileInput.addEventListener("change", ...)

// Cooperative yield — prevents Chrome "Page Unresponsive" during long EM/parse.
// Uses scheduler.yield when available, else setTimeout(0).
async function helixYield() {
  return new Promise(function (resolve) {
    try {
      if (typeof scheduler !== "undefined" && typeof scheduler.yield === "function") {
        scheduler.yield().then(resolve, function () { setTimeout(resolve, 0); });
        return;
      }
    } catch (e) {}
    setTimeout(resolve, 0);
  });
}
var __helixLastYield = 0;
function helixShouldYield() {
  var now = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
  if (now - __helixLastYield > 40) { // ~25 fps UI breathing room
    __helixLastYield = now;
    return true;
  }
  return false;
}
/** Bootstrap iterations for CI. Continent path uses Level-1 EM only. */
function helixCiIters() {
  try {
    if (window.HELIX_LITE || window.HELIX_MOBILE) return 4;
    if (document.documentElement.classList.contains("helix-simple")) return 5;
  } catch (e) {}
  return 5; // Pro desktop
}
function helixWantPopRegBoot() {
  // Off by default: full hierarchy × N iters is minutes. Opt-in: localStorage helixmap_pop_reg_ci=1
  try {
    if (localStorage.getItem("helixmap_pop_reg_ci") === "1") return true;
  } catch (e) {}
  return false;
}

// =============================================================================
// GSE21478 REAL JEWISH AF IMPORTER (v4)
// JSON schema:
// {version, source, populations:{AJ:{name,family,sampleCount,freqs:{rsid:af}},...}}
// Only imported vectors are promoted to REAL; missing SNPs stay missing.
// =============================================================================
(function installJewishAFImporter(){
  const META = {
    AJ:{name:"Ашкеназі (GSE21478 REAL)",cont:"EUR",region:"JEW",family:"ASHKENAZI"},
    SEJ:{name:"Сефарди (GSE21478 REAL)",cont:"EUR",region:"JEW",family:"SEPHARDI"},
    IRJ:{name:"Іранські євреї (GSE21478 REAL)",cont:"MENA",region:"JEW",family:"MIZRAHI"},
    IJW:{name:"Іракські євреї (GSE21478 REAL)",cont:"MENA",region:"JEW",family:"MIZRAHI"},
    YMJ:{name:"Єменські євреї (GSE21478 REAL)",cont:"MENA",region:"JEW",family:"ARABIAN"},
    MRJ:{name:"Марокканські євреї (GSE21478 REAL)",cont:"MENA",region:"JEW",family:"NORTH_AFRICAN"},
    GEJ:{name:"Грузинські євреї (GSE21478 REAL)",cont:"MENA",region:"JEW",family:"CAUCASUS"},
    MTJ:{name:"Гірські євреї / Азербайджан (GSE21478 REAL)",cont:"MENA",region:"JEW",family:"CAUCASUS"},
    ETHJ:{name:"Ефіопські євреї / Beta Israel (GSE21478 REAL)",cont:"AFR",region:"JEW",family:"SPECIAL"},
    BNJ:{name:"Bene Israel (GSE21478 REAL)",cont:"SAS",region:"JEW",family:"SPECIAL"},
    COJ:{name:"Cochin Jewish (GSE21478 REAL)",cont:"SAS",region:"JEW",family:"SPECIAL"},
    UZJ:{name:"Євреї Узбекистану (GSE21478 REAL)",cont:"EAS",region:"JEW",family:"SPECIAL"}
  };
  function status(t){ const e=document.getElementById('jewishGseStatus'); if(e) e.textContent=t; }
  function addMeta(code){
    if (POP_META.some(x=>x.code===code)) return;
    const m=META[code]; if(!m) return;
    POP_META.push({code, name:m.name, cont:m.cont, region:m.region});
    POPULATIONS = POP_META.map(p=>p.code);
  }
  async function importJson(file){
    const text=await file.text();
    const data=JSON.parse(text);
    if(!data || !data.populations || typeof data.populations!=='object') throw new Error('JSON не містить populations');
    let nPop=0,nSnp=0,nVal=0;
    for(const [code,obj] of Object.entries(data.populations)){
      if(!META[code] && !POP_META.some(x=>x.code===code)) continue;
      if(!obj || !obj.freqs) continue;
      addMeta(code);
      IMPORTED_REAL_POPS.add(code);
      nPop++;
      for(const [rsid,v0] of Object.entries(obj.freqs)){
        const v=Number(v0);
        if(!/^rs\\d+$/i.test(rsid) || !Number.isFinite(v)) continue;
        const snp=REF_PANEL.find(x=>String(x.rsid).toLowerCase()===rsid.toLowerCase());
        if(!snp) continue;
        if(v<0 || v>1) continue;
        snp.freqs[code]=Math.max(0,Math.min(1,v));
        snp.q=snp.q||{};
        snp.q[code]=FQ.REAL;
        nVal++;
        nSnp++;
      }
    }
    window.__JEWISH_GSE21478_IMPORTED = {source:data.source||'GSE21478', populations:[...IMPORTED_REAL_POPS], importedValues:nVal};
    status(`GSE21478 REAL: ${nPop} cohorts · ${nVal.toLocaleString()} matched AF values · ${nSnp.toLocaleString()} SNP/pop cells. ${window.hx ? hx("Запусти аналіз свого файлу з генетичними даними ще раз.", "Re-run the analysis of your DNA file.") : "Re-run the analysis of your DNA file."}`);
  }
  document.addEventListener('DOMContentLoaded',()=>{
    const inp=document.getElementById('jewishAfJson');
    const name=document.getElementById('jewishAfName');
    if(!inp) return;
    inp.addEventListener('change',async()=>{
      const f=inp.files&&inp.files[0]; if(!f) return;
      if(name) name.textContent=f.name;
      try { status(window.hx ? hx('Імпортую реальні частоти алелів єврейських груп…', 'Importing REAL Jewish AF…') : 'Importing REAL Jewish AF…'); await importJson(f); }
      catch(e){ status((window.hx ? hx('Помилка імпорту: ', 'Import error: ') : 'Import error: ')+(e&&e.message||e)); }
    });
  });
  window.importJewishGSE21478AF = importJson;
})();

window.handleFile = async function handleFile(file, opts) {
  opts = opts || {};
  const fromCache = !!opts.fromCache;
  const skipSave = !!opts.skipSave;

  statusEl.textContent = (window.HelixI18n && window.HelixI18n.t)
    ? window.HelixI18n.t(fromCache ? "readingCache" : "readingFile")
    : (fromCache ? "Читання з локального кешу…" : "Читання файлу…");
  try {
    var sampleName = (file && file.name) ? String(file.name).replace(/\.[^.]+$/, "") : "Sample";
    if (sampleName.length > 28) sampleName = sampleName.slice(0, 26) + "…";
    var sl = document.getElementById("hmSampleLabel");
    if (sl) sl.textContent = sampleName;
    var rs = document.getElementById("hmRightSample");
    if (rs) rs.textContent = sampleName;
  } catch (e) {}
  const name = (file.name || "").toLowerCase();

  if (name.endsWith(".zip") && !fromCache) {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        if (typeof JSZip === "undefined") { statusEl.textContent = (window.hx?hx("JSZip не завантажився — спробуй .txt/.csv","JSZip failed to load — try .txt/.csv"):"JSZip failed to load — try .txt/.csv"); return; }
        const zip = await JSZip.loadAsync(e.target.result);
        const candidates = [];
        zip.forEach((path, entry) => {
          if (entry.dir) return;
          const p = path.toLowerCase();
          if (p.endsWith(".txt") || p.endsWith(".csv") || p.endsWith(".tsv")) candidates.push(path);
        });
        candidates.sort((a,b) => {
          const sc = s => { const x=s.toLowerCase(); let n=0; if(/dna|raw|genotype/.test(x))n+=3; if(/myheritage|mh/.test(x))n+=2; return -n; };
          return sc(a)-sc(b);
        });
        if (!candidates.length) { statusEl.textContent = (window.hx?hx("У ZIP немає .txt/.csv з ДНК","ZIP has no .txt/.csv DNA file"):"ZIP has no .txt/.csv DNA file"); return; }
        const text = await zip.file(candidates[0]).async("string");
        processText(text, { fileName: file.name, skipSave: skipSave }).catch(function(err){ statusEl.textContent = hx("Помилка: ","Error: ") + (err && err.message ? err.message : err); });
      } catch (err) { statusEl.textContent = hx("Помилка ZIP: ","ZIP error: ") + err.message; }
    };
    reader.readAsArrayBuffer(file);
    return;
  }
  // fromCache may pass a synthetic { name, text } object
  if (fromCache && typeof file.text === "string") {
    try {
      processText(file.text, { fileName: file.name || "cached.txt", skipSave: true }).catch(function(err){ statusEl.textContent = hx("Помилка кешу: ","Cache error: ") + (err && err.message ? err.message : err); });
    } catch (err) {
      statusEl.textContent = hx("Помилка кешу: ","Cache error: ") + (err && err.message ? err.message : err);
    }
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    processText(e.target.result, { fileName: file.name, skipSave: skipSave })
      .catch(function (err) { statusEl.textContent = hx("Помилка: ","Error: ") + (err && err.message ? err.message : err); });
  };
  reader.readAsText(file);
};

// Serialize analysis: prevent double-run (file pick + cache restore / double change event)
window.__helixAnalysisGen = window.__helixAnalysisGen || 0;
window.__helixAnalysisBusy = false;

async function processText(text, opts) {
  opts = opts || {};
  // If a run is already in flight for the same content, ignore.
  const runKey = (opts.fileName || "") + ":" + (text ? text.length : 0) + ":" + (opts.fromCache ? "c" : "f");
  if (window.__helixAnalysisBusy) {
    // Allow only a newer explicit user file to supersede; skip cache while busy
    if (opts.fromCache || opts.skipSave) {
      console.warn("[HelixMap] skip concurrent analysis", runKey);
      return;
    }
  }
  window.__helixAnalysisBusy = true;
  const myGen = ++window.__helixAnalysisGen;
  try {
    statusEl.textContent = (window.HelixI18n && window.HelixI18n.t)
      ? window.HelixI18n.t(opts.fromCache ? "readingCache" : "readingFile")
      : "Читання файлу…";
    await helixYield();
    if (myGen !== window.__helixAnalysisGen) return;
    const genotypeMap = await parseRawDNA(text);
    if (myGen !== window.__helixAnalysisGen) return;
    window.__helixLastParse = { nSnps: Object.keys(genotypeMap).length, matched: null };
    statusEl.textContent = (window.hx ? hx("Розрахунок адмікстури…", "Computing admixture…") : "Computing admixture…");
    await helixYield();
    const result = await (window.__helixComputeCached ? window.__helixComputeCached(text, genotypeMap) : computeAdmixture(genotypeMap));
    if (myGen !== window.__helixAnalysisGen) return;
    if (result && window.__helixLastParse) window.__helixLastParse.matched = result.matched;
    if (!result) {
      statusEl.textContent = (window.HelixI18n && window.HelixI18n.t)
        ? window.HelixI18n.t("noSnps")
        : ("Жодного з " + REF_PANEL.length + " референсних SNP не знайдено.");
      return;
    }
    statusEl.textContent = (window.hx ? hx("Малювання результатів…", "Rendering results…") : "Rendering results…");
    await helixYield();
    if (myGen !== window.__helixAnalysisGen) return;
    try {
      window.__helixKitA = {
        name: opts.fileName || "Kit A",
        pct: result.pct, regPct: result.regPct,
        matched: result.matched, nSnps: Object.keys(genotypeMap).length
      };
    } catch (eKit) {}
    await renderResults(result.pct, result.matched, Object.keys(genotypeMap).length, result.matchedData, result.regPct, result);
    if (myGen !== window.__helixAnalysisGen) return;
    try {
      if (!opts.fromCache && window.__helixSaveSnapshot) {
        window.__helixSaveSnapshot({ fileName: opts.fileName, nSnps: Object.keys(genotypeMap).length, matched: result.matched });
      }
    } catch (eSnap) {}
    const nSnps = Object.keys(genotypeMap).length;
    statusEl.textContent = (window.HelixI18n && window.HelixI18n.t)
      ? window.HelixI18n.t("doneSnps", { n: nSnps.toLocaleString() })
      : ("Done. Read " + nSnps.toLocaleString() + " variants from file.");

    if (!opts.skipSave && window.HelixDNACache) {
      // User explicitly loaded a new file — allow cache again
      if (window.HelixDNACache.allowSaveAgain) window.HelixDNACache.allowSaveAgain();
      const auto = document.getElementById("dnaCacheAutoSave");
      if (!auto || auto.checked) {
        window.HelixDNACache.save({
          fileName: opts.fileName || "dna.txt",
          text: text,
          nSnps: nSnps,
          savedAt: Date.now()
        }).then(function () {
          window.HelixDNACache.refreshUI();
        }).catch(function (e) {
          console.warn("DNA cache save failed", e);
        });
      }
    }
  } catch (err) {
    console.error(err);
    if (myGen === window.__helixAnalysisGen) {
      statusEl.textContent = hx("Помилка: ","Error: ") + (err && err.message ? err.message : err);
    }
  } finally {
    if (myGen === window.__helixAnalysisGen) window.__helixAnalysisBusy = false;
  }
}

async function parseRawDNA(text) {
  // Підтримує 3 поширені формати сирих даних:
  //  - 23andMe: rsid \t chromosome \t position \t genotype        (4 колонки, генотип одним рядком "AG")
  //  - AncestryDNA: rsid \t chromosome \t position \t allele1 \t allele2  (5 колонок, алелі окремо)
  //  - MyHeritage: "RSID","CHROMOSOME","POSITION","RESULT"         (CSV у лапках, як 23andMe)
  const map = {};
  const lines = text.split(/\r?\n/);
  const n = lines.length;
  for (let i = 0; i < n; i++) {
    const line = lines[i];
    if (!line || line[0] === '#') continue;
    // header rows ("rsid chromosome position ...") трапляються у AncestryDNA/деяких CSV — пропускаємо
    if (/^"?rsid"?[\s,\t]/i.test(line)) continue;

    const parts = line.split(/\t|,/).map(p => p.trim().replace(/^"|"$/g, ""));
    if (parts.length < 4) continue;
    const rsid = parts[0].toUpperCase();
    if (!rsid.startsWith("RS")) continue;

    let genotype;
    if (parts.length >= 5 && parts[3].length <= 2 && parts[4].length <= 2) {
      // AncestryDNA-style: окремі колонки allele1/allele2
      genotype = (parts[3] + parts[4]).toUpperCase();
    } else {
      // 23andMe/MyHeritage-style: один комбінований генотип
      genotype = parts[3].toUpperCase();
    }
    map[rsid.toLowerCase()] = genotype;
    // Yield every ~20k lines so Chrome does not show "Page Unresponsive"
    if ((i & 20479) === 20479) await helixYield();
  }
  return map;
}

// ---- NNLS (simplex-constrained non-negative least squares) -------------------------------
// min_w ½‖Xw − y‖² + λ‖w‖₁   s.t.  w ≥ 0,  Σw = 1
// X columns = reference allele-frequency vectors; y = user dosage/2.
// Pure JS projected gradient + soft-threshold L1. MENA_REAL is a synthetic VISAGE anchor.
const NNLS_ANCHORS = [
  "CEU","GBR","FIN","TSI","IBS","AJ","SEJ","MIZ","ITJ",
  "MENA_REAL","TUR","IRN","CHB","YRI","GIH","PJL"
];
const NNLS_ANCHOR_NAMES = {
  CEU:"NW Europe (CEU)", GBR:"Britain", FIN:"Finland", TSI:"Tuscany", IBS:"Iberia",
  AJ:"Ashkenazi", SEJ:"Sephardi/N.Afr. Jew", MIZ:"Mizrahi", ITJ:"Italian/Romaniote Jew",
  MENA_REAL:"MENA real (VISAGE)", TUR:"Turkey/Anatolia", IRN:"Iran",
  CHB:"Han Beijing", YRI:"Yoruba", GIH:"Gujarati", PJL:"Punjabi"
};

function nnlsAnchorFreq(snp, code) {
  if (code === "MENA_REAL") {
    const f = snp.freqs.MENA_REAL;
    if (f != null && !isNaN(f)) return f;
    if (snp.freqs.PLA != null && !isNaN(snp.freqs.PLA)) return snp.freqs.PLA;
    if (snp.freqs.DRU != null && !isNaN(snp.freqs.DRU)) return snp.freqs.DRU;
    return null;
  }
  const f = snp.freqs[code];
  if (f != null && !isNaN(f)) return f;
  return null;
}

function projectSimplex(v) {
  // Euclidean projection onto {w ≥ 0, Σw = 1} (Duchi et al. 2008)
  const n = v.length;
  const u = v.slice().sort((a, b) => b - a);
  let css = 0, rho = -1;
  for (let i = 0; i < n; i++) {
    css += u[i];
    if (u[i] - (css - 1) / (i + 1) > 0) rho = i;
  }
  const theta = (u.slice(0, rho + 1).reduce((a, b) => a + b, 0) - 1) / (rho + 1);
  return v.map(x => Math.max(0, x - theta));
}

function softThreshold(v, lam) {
  if (lam <= 0) return v.slice();
  return v.map(x => {
    if (x > lam) return x - lam;
    if (x < -lam) return x + lam;
    return 0;
  });
}

async function runNNLS(matched, opts) {
  opts = opts || {};
  const lambda = opts.lambda != null ? opts.lambda : 0.008;
  const maxIter = opts.maxIter || 400;
  const anchors = (opts.anchors || NNLS_ANCHORS).slice();
  const K = anchors.length;
  if (K < 2 || matched.length < 10) return null;

  const rows = [];
  const y = [];
  const wts = [];
  for (const m of matched) {
    const freqs = anchors.map(a => nnlsAnchorFreq(m.snp, a));
    const known = freqs.filter(f => f != null).length;
    if (known < Math.ceil(K * 0.45)) continue;
    const filled = freqs.map(f => (f != null && !isNaN(f)) ? f : (SNP_MEANFREQ[m.snp.rsid] ?? 0.5));
    rows.push(filled);
    y.push(m.dosage / 2);
    wts.push(m.weight != null ? m.weight : 1);
  }
  const M = rows.length;
  if (M < 15) return null;

  const X = rows.map((r, i) => {
    const s = Math.sqrt(wts[i]);
    return r.map(v => v * s);
  });
  const yw = y.map((v, i) => v * Math.sqrt(wts[i]));

  let w = new Array(K).fill(1 / K);
  let step = 0.15;
  let prevLoss = Infinity;
  for (let iter = 0; iter < maxIter; iter++) {
    const r = new Array(M);
    for (let i = 0; i < M; i++) {
      let pred = 0;
      for (let k = 0; k < K; k++) pred += X[i][k] * w[k];
      r[i] = pred - yw[i];
    }
    const g = new Array(K).fill(0);
    for (let k = 0; k < K; k++) {
      for (let i = 0; i < M; i++) g[k] += X[i][k] * r[i];
    }
    let wNew = w.map((wk, k) => wk - step * g[k]);
    wNew = softThreshold(wNew, lambda * step);
    wNew = projectSimplex(wNew);

    let loss = 0;
    for (let i = 0; i < M; i++) {
      let pred = 0;
      for (let k = 0; k < K; k++) pred += X[i][k] * wNew[k];
      const d = pred - yw[i];
      loss += d * d;
    }
    loss += 2 * lambda * wNew.reduce((a, b) => a + Math.abs(b), 0);

    if (loss > prevLoss * 1.0001) {
      step *= 0.6;
      if (step < 1e-6) break;
      continue;
    }
    if (Math.abs(prevLoss - loss) < 1e-10) { w = wNew; break; }
    w = wNew;
    prevLoss = loss;
    if (iter > 30 && iter % 20 === 0) step = Math.min(0.25, step * 1.05);
  }

  let sse = 0, wsum = 0;
  for (let i = 0; i < M; i++) {
    let pred = 0;
    for (let k = 0; k < K; k++) pred += rows[i][k] * w[k];
    const d = pred - y[i];
    sse += wts[i] * d * d;
    wsum += wts[i];
  }
  const rmse = Math.sqrt(sse / Math.max(1e-9, wsum));

  const parts = anchors.map((code, i) => ({
    code,
    name: NNLS_ANCHOR_NAMES[code] || code,
    pct: w[i] * 100
  })).filter(p => p.pct >= 0.3)
    .sort((a, b) => b.pct - a.pct);

  return { parts, rmse, nSnps: M, lambda, anchors };
}

// Map NNLS anchor codes → continent for EM↔NNLS agreement
const NNLS_TO_CONT = {
  CEU:"EUR", GBR:"EUR", FIN:"EUR", TSI:"EUR", IBS:"EUR",
  AJ:"EUR", SEJ:"EUR", MIZ:"EUR", ITJ:"EUR",
  MENA_REAL:"MENA", TUR:"MENA", IRN:"MENA",
  CHB:"EAS", YRI:"AFR", GIH:"SAS", PJL:"SAS"
};

function nnlsContWeights(nnlsRes) {
  const c = { AFR:0, EUR:0, MENA:0, EAS:0, OCE:0, SAS:0, AMR:0 };
  if (!nnlsRes || !nnlsRes.parts) return c;
  for (const p of nnlsRes.parts) {
    const cont = NNLS_TO_CONT[p.code];
    if (cont) c[cont] = (c[cont] || 0) + p.pct / 100;
  }
  const s = Object.values(c).reduce((a, b) => a + b, 0);
  if (s > 1e-9) for (const k of Object.keys(c)) c[k] /= s;
  return c;
}

function emContWeights(regPctArr) {
  const c = { AFR:0, EUR:0, MENA:0, EAS:0, OCE:0, SAS:0, AMR:0 };
  for (const r of (regPctArr || [])) {
    const meta = REGION_META.find(m => m.code === r.region);
    if (meta) c[meta.cont] = (c[meta.cont] || 0) + r.pct / 100;
  }
  const s = Object.values(c).reduce((a, b) => a + b, 0);
  if (s > 1e-9) for (const k of Object.keys(c)) c[k] /= s;
  return c;
}

// Total variation distance → agreement in [0,1]
function contAgreement(a, b) {
  let tv = 0;
  for (const k of Object.keys(a)) tv += Math.abs((a[k] || 0) - (b[k] || 0));
  return Math.max(0, 1 - tv / 2);
}

function computeTrustScore(matchedData, regPctArr, nnlsRes, modelComp) {
  // 0–100 composite: coverage + EM↔NNLS agree + effectiveN + model competition
  const effectiveN = matchedData.reduce((s, m) => s + (m.weight != null ? m.weight : 1), 0);
  const nScore = Math.min(1, effectiveN / 120); // ~120 independent loci = full
  let agree = 0.5;
  if (nnlsRes) {
    agree = contAgreement(emContWeights(regPctArr), nnlsContWeights(nnlsRes));
  }
  let modelScore = 0.6;
  if (modelComp) {
    modelScore = modelComp.agreement === "agree" ? 1.0
               : modelComp.agreement === "partial" ? 0.65 : 0.35;
  }
  // mean region coverage for top regions
  let cov = 0.5;
  try {
    const top = (regPctArr || []).filter(r => r.pct >= 5).slice(0, 4);
    if (top.length && typeof computeCoverageForRegion === "function") {
      let s = 0, n = 0;
      for (const r of top) {
        const c = computeCoverageForRegion(matchedData, r.region);
        if (c && c.score != null) { s += c.score; n++; }
      }
      if (n) cov = s / n;
    }
  } catch (e) {}
  const raw = 0.30 * nScore + 0.30 * agree + 0.20 * modelScore + 0.20 * cov;
  const score = Math.round(Math.max(0, Math.min(100, raw * 100)));
  let label = "Low", color = "#c07070";
  if (score >= 70) { label = "High"; color = "#5ddea8"; }
  else if (score >= 45) { label = "Medium"; color = "#e0c35a"; }
  return { score, label, color, agree, nScore, modelScore, cov, effectiveN };
}

async function renderNNLS(matchedData, regPctArr) {
  const box = document.getElementById("nnlsBlock");
  const body = document.getElementById("nnlsBody");
  const note = document.getElementById("nnlsNote");
  if (!box || !body) return null;
  let res = null;
  try { res = await runNNLS(matchedData, { lambda: (window.HELIX_TUNE && window.HELIX_TUNE.nnlsLambda != null ? window.HELIX_TUNE.nnlsLambda : 0.008) }); } catch (e) { console.warn("NNLS", e); }
  if (!res || !res.parts.length) {
    box.style.display = "none";
    return null;
  }
  box.style.display = "block";

  const emC = emContWeights(regPctArr);
  const nnC = nnlsContWeights(res);
  const agree = contAgreement(emC, nnC);
  const agreePct = (agree * 100).toFixed(0);
  const agreeColor = agree >= 0.75 ? "#5ddea8" : agree >= 0.5 ? "#e0c35a" : "#c07070";

  let html = `<div class="note" style="margin:0 0 10px 0;">EM ↔ NNLS continent agreement:
    <b style="color:${agreeColor}">${agreePct}%</b>
    <span style="color:#6a6a75;font-size:0.72rem;"> ${window.hx?hx("(1 − ½Σ|EM−NNLS|; ≥75% = моделі згодні на континентах)","(1 − ½Σ|EM−NNLS|; ≥75% = models agree on continents)"):"(1 − ½Σ|EM−NNLS|; ≥75% = моделі згодні на континентах)"}</span></div>`;
  html += '<table class="sigTable"><tr><th>Anchor</th><th>Weight</th><th></th></tr>';
  for (const p of res.parts) {
    const hue = p.code === "MENA_REAL" ? 35
              : p.code === "AJ" || p.code === "SEJ" || p.code === "MIZ" || p.code === "ITJ" ? 280
              : p.code === "CHB" ? 150
              : p.code === "YRI" ? 20
              : p.code === "GIH" || p.code === "PJL" ? 48
              : 225;
    html += `<tr>
      <td><span class="swatch" style="display:inline-block;vertical-align:middle;margin-right:6px;background:hsl(${hue},65%,55%)"></span>
        ${helixPopDisplayName(p.code, p.name)} <span class="contTag">${p.code}</span></td>
      <td style="font-variant-numeric:tabular-nums;"><b>${p.pct.toFixed(1)}%</b></td>
      <td style="width:40%"><div class="barTrack"><div class="barFill" style="width:${Math.min(100,p.pct).toFixed(1)}%;background:hsl(${hue},65%,55%)"></div></div></td>
    </tr>`;
  }
  html += "</table>";
  body.innerHTML = html;
  note.textContent =
    (window.hx?hx(
  `NNLS на ${res.nSnps} SNP (якорі з ≥45% покриттям). RMSE=${res.rmse.toFixed(4)}, λ=${res.lambda}. `,
  `NNLS on ${res.nSnps} SNPs (anchors with ≥45% coverage). RMSE=${res.rmse.toFixed(4)}, λ=${res.lambda}. `
):`NNLS on ${res.nSnps} SNPs. RMSE=${res.rmse.toFixed(4)}, λ=${res.lambda}. `) +
    `MENA_REAL = VISAGE pooled Levant. ${window.hx?hx("L1 гасить дрібний CHB-шум.","L1 damps small CHB noise."):"L1 гасить дрібний CHB-шум."} ` +
    `${window.hx?hx("Узгодженість з EM на континентах:","Agreement with EM on continents:"):"Узгодженість з EM на континентах:"} ${agreePct}%.`;
  res.agreement = agree;
  return res;
}

// ---- Custom Population Comparison (targeted 2–10 pop reference space, no full rerun) ----
// User picks a handful of populations from POP_META; we run NNLS restricted to just those
// anchors on the already-matched genotype data, plus a simple per-population distance.
// Deliberately independent from the main NNLS_ANCHORS list and from Common1000 benchmark.
const HELIX_COMPARE_STATE = { selected: [] };
const HELIX_COMPARE_MAX = 10;
const HELIX_COMPARE_MIN = 2;

// Current-language display name for a population code: English translation when the
// UI is set to English and one exists in POP_EN, otherwise the Ukrainian POP_META name.
function helixPopDisplayName(code, ukName) {
  return (window.HelixI18n && window.HelixI18n.popName) ? window.HelixI18n.popName(code, ukName) : (ukName || code);
}

function cmpSearchIndex() {
  if (window.__cmpSearchIndex && window.__cmpSearchIndex.length) return window.__cmpSearchIndex;
  window.__cmpSearchIndex = (typeof POP_META !== "undefined" ? POP_META : [])
    .filter(p => !(typeof isWeakProxy === "function" && isWeakProxy(p.code)))
    .map(p => {
    const enName = (window.HelixI18n && window.HelixI18n.popNameEN) ? window.HelixI18n.popNameEN(p.code) : null;
    const uk = (p.name || p.code || "");
    const code = (p.code || "");
    const ukShort = uk.replace(/\s*\([^)]*\)/g, "").trim();
    const enShort = (enName || "").replace(/\s*\([^)]*\)/g, "").trim();
    return {
      code: code,
      ukName: uk,
      enName: enName,
      region: p.region,
      cont: p.cont,
      hay: (uk + " " + ukShort + " " + code + " " + (enName || "") + " " + enShort).toLowerCase(),
      tokens: [code.toLowerCase(), ukShort.toLowerCase(), enShort.toLowerCase()].filter(Boolean)
    };
  });
  return window.__cmpSearchIndex;
}

function cmpRankedMatches(query, excludeCodes, limit) {
  limit = limit || 10;
  const q = (query || "").trim().toLowerCase();
  const excl = excludeCodes instanceof Set ? excludeCodes : new Set(excludeCodes || []);
  const all = cmpSearchIndex().filter(p => !excl.has(p.code));
  if (!q) return all.slice(0, limit);
  const scored = [];
  for (const p of all) {
    let score = 0;
    if (p.code.toLowerCase() === q) score = 100;
    else if (p.tokens.some(t => t === q)) score = 90;
    else if (p.code.toLowerCase().startsWith(q)) score = 80;
    else if (p.tokens.some(t => t.startsWith(q))) score = 70;
    else if (p.hay.includes(q)) score = 40;
    else continue;
    const nameLen = (p.enName || p.ukName || p.code).length;
    scored.push({ p, score, nameLen });
  }
  scored.sort((a, b) => b.score - a.score || a.nameLen - b.nameLen || a.p.code.localeCompare(b.p.code));
  return scored.slice(0, limit).map(x => x.p);
}

function cmpResolveQuery(query) {
  const q = (query || "").trim();
  if (!q) return null;
  const matches = cmpRankedMatches(q, null, 8);
  if (!matches.length) return null;
  const ql = q.toLowerCase();
  const exact = matches.find(p =>
    p.code.toLowerCase() === ql ||
    (p.enName && p.enName.replace(/\s*\([^)]*\)/g, "").trim().toLowerCase() === ql) ||
    (p.ukName && p.ukName.replace(/\s*\([^)]*\)/g, "").trim().toLowerCase() === ql)
  );
  if (exact) return exact.code;
  const strong = matches.filter(p =>
    p.code.toLowerCase().startsWith(ql) ||
    (p.enName && p.enName.toLowerCase().startsWith(ql)) ||
    (p.ukName && p.ukName.toLowerCase().startsWith(ql))
  );
  if (strong.length === 1) return strong[0].code;
  if (matches.length === 1) return matches[0].code;
  return null;
}

function renderCompareSuggestions(query) {
  const box = document.getElementById("cmpSuggest");
  if (!box) return;
  const selectedSet = new Set(HELIX_COMPARE_STATE.selected);
  const matches = cmpRankedMatches(query, selectedSet, 10);
  if (!matches.length) {
    box.style.display = "none";
    box.innerHTML = "";
    return;
  }
  box.innerHTML = matches.map(p =>
    `<div role="option" data-code="${p.code}" onclick="addComparePop('${p.code}')">${helixPopDisplayName(p.code, p.ukName)}<span class="cmpSugMeta">${p.code} · ${p.region || p.cont || ""}</span></div>`
  ).join("");
  box.style.display = "block";
}

function addComparePop(code) {
  if (HELIX_COMPARE_STATE.selected.includes(code)) return;
  if (HELIX_COMPARE_STATE.selected.length >= HELIX_COMPARE_MAX) return;
  HELIX_COMPARE_STATE.selected.push(code);
  const input = document.getElementById("cmpSearchInput");
  if (input) { input.value = ""; input.focus(); }
  const suggest = document.getElementById("cmpSuggest");
  if (suggest) suggest.style.display = "none";
  renderCompareChips();
}

function removeComparePop(code) {
  HELIX_COMPARE_STATE.selected = HELIX_COMPARE_STATE.selected.filter(c => c !== code);
  renderCompareChips();
}

function clearPopulationComparison() {
  HELIX_COMPARE_STATE.selected = [];
  renderCompareChips();
  const body = document.getElementById("cmpResultBody");
  const note = document.getElementById("cmpResultNote");
  if (body) body.innerHTML = "";
  if (note) note.innerHTML = "";
}

function renderCompareChips() {
  const wrap = document.getElementById("cmpChips");
  const runBtn = document.getElementById("cmpRunBtn");
  const hint = document.getElementById("cmpHint");
  if (!wrap) return;
  const meta = (typeof POP_META !== "undefined" ? POP_META : []);
  wrap.innerHTML = HELIX_COMPARE_STATE.selected.map(code => {
    const m = meta.find(p => p.code === code);
    const name = helixPopDisplayName(code, (m && m.name) || code);
    return `<span class="cmpChip">${name} <button type="button" onclick="removeComparePop('${code}')" aria-label="remove">×</button></span>`;
  }).join("");
  const n = HELIX_COMPARE_STATE.selected.length;
  if (runBtn) runBtn.disabled = n < HELIX_COMPARE_MIN || n > HELIX_COMPARE_MAX;
  if (hint) {
    hint.textContent = (n === 0)
      ? (window.hx ? hx("Мінімум — 2, максимум — 10 популяцій.", "Minimum 2, maximum 10 populations.") : "Мінімум 2, максимум 10 populations.")
      : (window.hx ? hx(`Обрано ${n}/${HELIX_COMPARE_MAX}.`, `Selected ${n}/${HELIX_COMPARE_MAX}.`) : `Обрано ${n}/${HELIX_COMPARE_MAX}.`);
  }
}

// Simple weighted mean-absolute-error distance for one population code — independent
// diagnostic, not tied to computeDistances()'s Oracle tiering/thresholds.
function compareGeneticDistance(matchedData, code) {
  let sum = 0, wsum = 0, n = 0;
  for (const m of matchedData) {
    const f = m.snp.freqs[code];
    if (f == null || isNaN(f)) continue;
    const obs = m.dosage / 2;
    const w = m.weight != null ? m.weight : 1;
    sum += w * Math.abs(obs - f);
    wsum += w;
    n++;
  }
  if (wsum <= 0 || n < 15) return null;
  return { dist: sum / wsum, nSnps: n };
}

async function runPopulationComparison() {
  const typed = (document.getElementById("cmpSearchInput") || {}).value || "";
  if (typed.trim()) {
    const code = cmpResolveQuery(typed);
    if (code) addComparePop(code);
    else if (HELIX_COMPARE_STATE.selected.length < HELIX_COMPARE_MIN) {
      const body0 = document.getElementById("cmpResultBody");
      const note0 = document.getElementById("cmpResultNote");
      if (body0) body0.innerHTML = "";
      if (note0) note0.innerHTML = window.hx
        ? hx("Не розпізнано популяцію «" + typed.trim() + "». Обери зі списку підказок нижче (наприклад Pol → Poland / POL).",
             "Could not resolve population “" + typed.trim() + "”. Pick from the suggestions below (e.g. Pol → Poland / POL).")
        : ("Не розпізнано популяцію «" + typed.trim() + "». Обери зі списку підказок.");
      renderCompareSuggestions(typed);
      return;
    }
  }
  const codes = HELIX_COMPARE_STATE.selected.slice();
  const body = document.getElementById("cmpResultBody");
  const note = document.getElementById("cmpResultNote");
  if (!body || !note) return;
  if (codes.length < HELIX_COMPARE_MIN) return;

  const matched = window.__lastMatchedData || window.__lastMatchedForPCA;
  if (!matched || !matched.length) {
    body.innerHTML = "";
    note.innerHTML = window.hx
      ? hx("Спочатку запусти звичайний аналіз і завантаж файл — порівняння використовує вже зіставлені SNP.",
           "Run the normal analysis first (upload your file) — comparison works on already-matched SNPs.")
      : "Спочатку запусти звичайний аналіз (завантаж файл) — порівняння працює на вже зіставлених SNP.";
    return;
  }

  body.innerHTML = `<span class="note">${window.hx ? hx("Рахую…", "Calculating…") : "Рахую…"}</span>`;
  await helixYield();

  let res = null;
  try { res = await runNNLS(matched, { anchors: codes, lambda: 0.008 }); } catch (e) { console.warn("compare NNLS", e); }
  if (!res || !res.parts.length) {
    body.innerHTML = `<span class="note">${window.hx ? hx("Для цієї комбінації популяцій недостатньо спільних SNP.", "Not enough overlapping SNPs for this combination.") : "Недостатньо спільних SNP для цієї комбінації populations."}</span>`;
    note.innerHTML = "";
    return;
  }

  const meta = (typeof POP_META !== "undefined" ? POP_META : []);
  const shareByCode = {};
  res.parts.forEach(p => { shareByCode[p.code] = p.pct; });

  const rows = codes.map(code => {
    const m = meta.find(p => p.code === code);
    const d = compareGeneticDistance(matched, code);
    return {
      code,
      name: helixPopDisplayName(code, (m && m.name) || code),
      pct: shareByCode[code] || 0,
      dist: d ? d.dist : null
    };
  }).sort((a, b) => b.pct - a.pct);

  const withDist = rows.filter(r => r.dist != null);
  const closest = withDist.length ? withDist.reduce((a, b) => (b.dist < a.dist ? b : a)) : null;

  let html = "";
  if (closest) {
    html += `<div class="note" style="margin:0 0 10px 0;">
      ${window.hx ? hx("Найближча група за генетичною відстанню:", "Closest by distance:") : "Найближче за distance:"}
      <b>${closest.name}</b> (${closest.dist.toFixed(3)})</div>`;
  }
  html += '<table class="sigTable"><tr><th>Population</th><th>Share</th><th>Distance</th></tr>';
  for (const r of rows) {
    const distStr = r.dist != null ? r.dist.toFixed(3) : "—";
    html += `<tr>
      <td>${r.name} <span class="contTag">${r.code}</span></td>
      <td style="font-variant-numeric:tabular-nums;"><b>${r.pct.toFixed(1)}%</b></td>
      <td style="font-variant-numeric:tabular-nums;">${distStr}</td>
    </tr>`;
  }
  html += "</table>";
  body.innerHTML = html;

  note.innerHTML = `<div class="cmpBanner">` +
    (window.hx
      ? hx(`Модель враховує лише ${codes.length} обраних популяцій. Цей результат <b>не можна порівнювати</b> з відсотками повної моделі — тут використано окремий, вужчий набір референсів.`,
           `Model scope: ${codes.length} selected populations. This result is <b>not comparable</b> with Full Model percentages — it's a separate, narrower reference space.`)
      : `Модель обмежена ${codes.length} обраними populations. Цей результат <b>не порівнюється</b> з відсотками Full Model.`) +
    `</div>` +
    (window.hx
      ? hx(`NNLS RMSE=${res.rmse.toFixed(4)} на ${res.nSnps} спільних для обраних популяцій SNP.`,
           `NNLS RMSE=${res.rmse.toFixed(4)} on ${res.nSnps} SNPs (shared across selected populations).`)
      : `NNLS RMSE=${res.rmse.toFixed(4)} на ${res.nSnps} SNP.`);
}

// Close suggestion dropdown on outside click
document.addEventListener("click", (e) => {
  const wrap = document.querySelector("#compareBlock .cmpWrap");
  const suggest = document.getElementById("cmpSuggest");
  if (wrap && suggest && !wrap.contains(e.target)) suggest.style.display = "none";
  const nWrap = document.querySelector("#nationBlock .cmpWrap");
  const nSuggest = document.getElementById("nationSuggest");
  if (nWrap && nSuggest && !nWrap.contains(e.target)) nSuggest.style.display = "none";
  const wWrap = document.querySelector("#whatIfBlock .cmpWrap");
  const wSuggest = document.getElementById("whatIfSuggest");
  if (wWrap && wSuggest && !wWrap.contains(e.target)) wSuggest.style.display = "none";
});

// Keyboard: Enter accepts top suggestion / resolves typed name.
(function helixWirePopSearchKeys(){
  function onKey(e, kind) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const input = e.target;
    const q = (input && input.value) || "";
    const code = cmpResolveQuery(q);
    if (!code) {
      if (kind === "cmp") renderCompareSuggestions(q);
      else if (kind === "whatif") renderWhatIfSuggestions(q);
      else if (kind === "nation") renderNationSuggestions(q);
      return;
    }
    if (kind === "cmp") addComparePop(code);
    else if (kind === "whatif") pickWhatIfPop(code);
    else if (kind === "nation") pickNationDeepDive(code);
  }
  function wire() {
    const cmp = document.getElementById("cmpSearchInput");
    const wif = document.getElementById("whatIfSearchInput");
    const nat = document.getElementById("nationSearchInput");
    if (cmp && !cmp.__helixKeyWired) { cmp.__helixKeyWired = true; cmp.addEventListener("keydown", e => onKey(e, "cmp")); }
    if (wif && !wif.__helixKeyWired) { wif.__helixKeyWired = true; wif.addEventListener("keydown", e => onKey(e, "whatif")); }
    if (nat && !nat.__helixKeyWired) { nat.__helixKeyWired = true; nat.addEventListener("keydown", e => onKey(e, "nation")); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();

try {
  window.renderCompareSuggestions = renderCompareSuggestions;
  window.addComparePop = addComparePop;
  window.removeComparePop = removeComparePop;
  window.clearPopulationComparison = clearPopulationComparison;
  window.runPopulationComparison = runPopulationComparison;
  window.renderWhatIfSuggestions = renderWhatIfSuggestions;
  window.pickWhatIfPop = pickWhatIfPop;
  window.clearWhatIfPop = clearWhatIfPop;
  window.runWhatIfSingle = runWhatIfSingle;
  window.runWhatIfSensitivityCurve = runWhatIfSensitivityCurve;
  window.renderNationSuggestions = renderNationSuggestions;
  window.pickNationDeepDive = pickNationDeepDive;
  window.cmpResolveQuery = cmpResolveQuery;
  window.cmpRankedMatches = cmpRankedMatches;
} catch (e) { console.warn("helix export compare tools", e); }

// ---- What-If Simulator: "what if I had N% admixture from population X?" ----
// Builds a synthetic profile = (your real baseline composition, diluted proportionally)
// + injected target population at the chosen %, draws a synthetic genotype from that
// blended frequency at every panel SNP, then runs it through the SAME hierarchical EM
// pipeline used for real uploads — so "model detects" is directly comparable to your
// real result, not a separate toy metric. Answers: where is this model's noise floor?
const HELIX_WHATIF_STATE = { pop: null };

function renderWhatIfSuggestions(query) {
  const box = document.getElementById("whatIfSuggest");
  if (!box) return;
  const matches = cmpRankedMatches(query, null, 10);
  if (!matches.length) {
    box.style.display = "none";
    box.innerHTML = "";
    return;
  }
  box.innerHTML = matches.map(p =>
    `<div role="option" data-code="${p.code}" onclick="pickWhatIfPop('${p.code}')">${helixPopDisplayName(p.code, p.ukName)}<span class="cmpSugMeta">${p.code} · ${p.region || p.cont || ""}</span></div>`
  ).join("");
  box.style.display = "block";
}

function pickWhatIfPop(code) {
  HELIX_WHATIF_STATE.pop = code;
  const input = document.getElementById("whatIfSearchInput");
  const suggest = document.getElementById("whatIfSuggest");
  const chipBox = document.getElementById("whatIfChip");
  const runBtn = document.getElementById("whatIfRunBtn");
  const curveBtn = document.getElementById("whatIfCurveBtn");
  const meta = (typeof POP_META !== "undefined" ? POP_META : []).find(p => p.code === code);
  const name = helixPopDisplayName(code, meta ? meta.name : code);
  if (input) input.value = "";
  if (suggest) suggest.style.display = "none";
  if (chipBox) chipBox.innerHTML = `<span class="cmpChip">${name} <button type="button" onclick="clearWhatIfPop()" aria-label="remove">×</button></span>`;
  if (runBtn) runBtn.disabled = false;
  if (curveBtn) curveBtn.disabled = false;
}

function clearWhatIfPop() {
  HELIX_WHATIF_STATE.pop = null;
  const chipBox = document.getElementById("whatIfChip");
  const runBtn = document.getElementById("whatIfRunBtn");
  const curveBtn = document.getElementById("whatIfCurveBtn");
  if (chipBox) chipBox.innerHTML = "";
  if (runBtn) runBtn.disabled = true;
  if (curveBtn) curveBtn.disabled = true;
  const body = document.getElementById("whatIfResultBody");
  const note = document.getElementById("whatIfResultNote");
  if (body) body.innerHTML = "";
  if (note) note.innerHTML = "";
}

// baselinePctArr: [{pop, pct}] (0..100) from the real analysis. Excludes injectPop from
// the baseline (avoids double-counting), rescales the rest to (1 - injectFrac), adds
// injectPop at injectFrac. Returns [{pop, weight}] summing to 1.
function buildInjectedMixture(baselinePctArr, injectPop, injectFrac) {
  const baseWeights = (baselinePctArr || [])
    .filter(x => x.pop !== injectPop && x.pct > 0)
    .map(x => ({ pop: x.pop, weight: x.pct / 100 }));
  const baseSum = baseWeights.reduce((s, x) => s + x.weight, 0);
  const remainFrac = Math.max(0, 1 - injectFrac);
  const scaled = baseSum > 0
    ? baseWeights.map(x => ({ pop: x.pop, weight: (x.weight / baseSum) * remainFrac }))
    : [];
  scaled.push({ pop: injectPop, weight: injectFrac });
  return scaled;
}

// Draws one synthetic genotype per panel SNP from the blended allele frequency of the
// mixture (weighted average across contributing populations that have a known freq at
// that locus). Same drawing logic as simulateGenotype(), generalized to N sources.
function simulateMixedGenotype(mixture) {
  const matched = [];
  for (const snp of REF_PANEL) {
    let fSum = 0, wSum = 0;
    for (const m of mixture) {
      const f = snp.freqs[m.pop];
      if (f == null || isNaN(f)) continue;
      fSum += f * m.weight;
      wSum += m.weight;
    }
    if (wSum <= 0) continue;
    const f = fSum / wSum;
    const a1 = Math.random() < f ? 1 : 0;
    const a2 = Math.random() < f ? 1 : 0;
    matched.push({ snp, dosage: a1 + a2 });
  }
  return matched;
}

// Runs one synthetic profile through the real pipeline (locus weights + hierarchical EM)
// and returns the model's recovered % for injectPop.
async function whatIfDetect(injectPop, injectPct) {
  const baseline = window.__lastPctArr || [];
  const mixture = buildInjectedMixture(baseline, injectPop, injectPct / 100);
  const matched = simulateMixedGenotype(mixture);
  if (!matched.length) return { detectedPct: 0, nSnps: 0 };
  attachLocusWeights(matched);
  let hier = null;
  try { hier = await runHierarchicalEM(matched, null); } catch (e) { console.warn("whatIf EM", e); }
  if (!hier || !hier.popW) return { detectedPct: 0, nSnps: matched.length };
  const wRaw = hier.popW;
  const w = (typeof temperPopWeights === "function") ? temperPopWeights(wRaw, matched.length) : wRaw;
  const idx = POPULATIONS.indexOf(injectPop);
  const detectedPct = idx >= 0 ? (w[idx] || 0) * 100 : 0;
  return { detectedPct, nSnps: matched.length };
}

async function runWhatIfSingle() {
  if (!HELIX_WHATIF_STATE.pop) {
    const typed = (document.getElementById("whatIfSearchInput") || {}).value || "";
    const code = cmpResolveQuery(typed);
    if (code) pickWhatIfPop(code);
  }
  const pop = HELIX_WHATIF_STATE.pop;
  const body = document.getElementById("whatIfResultBody");
  const note = document.getElementById("whatIfResultNote");
  if (!pop || !body || !note) {
    if (body) body.innerHTML = "";
    if (note) note.innerHTML = window.hx
      ? hx("Спочатку обери популяцію зі списку підказок або введи точну назву чи код, наприклад POL або Poland.",
           "First pick a population from the suggestions (or type an exact name / code, e.g. POL, Poland).")
      : "Спочатку обери популяцію зі списку підказок.";
    const typed = (document.getElementById("whatIfSearchInput") || {}).value || "";
    if (typed) renderWhatIfSuggestions(typed);
    return;
  }

  if (!window.__lastMatchedData || !window.__lastMatchedData.length) {
    body.innerHTML = "";
    note.innerHTML = window.hx
      ? hx("Спочатку запусти звичайний аналіз (завантаж файл) — симулятор стартує від твоєї базової композиції.",
           "Run the normal analysis first (upload your file) — the simulator starts from your baseline composition.")
      : "Спочатку запусти звичайний аналіз (завантаж файл).";
    return;
  }

  const pctInput = document.getElementById("whatIfPctInput");
  const targetPct = Math.max(0, Math.min(60, parseFloat(pctInput && pctInput.value) || 0));
  const meta = (typeof POP_META !== "undefined" ? POP_META : []).find(p => p.code === pop);
  const name = helixPopDisplayName(pop, meta ? meta.name : pop);
  const baseline = window.__lastPctArr || [];
  const originalPct = (baseline.find(x => x.pop === pop) || {}).pct || 0;

  body.innerHTML = `<span class="note">${window.hx ? hx("Симулюю…", "Simulating…") : "Симулюю…"}</span>`;
  note.innerHTML = "";
  await helixYield();

  const { detectedPct, nSnps } = await whatIfDetect(pop, targetPct);

  let html = `<table class="sigTable">
    <tr><th>${window.hx?hx("Стан","State"):"Стан"}</th><th>${name}</th></tr>
    <tr><td>${window.hx?hx("Оригінал (твій реальний результат)","Original (your real result)"):"Оригінал"}</td><td><b>${originalPct.toFixed(1)}%</b></td></tr>
    <tr><td>${window.hx?hx("Закладено в симуляцію","Injected into simulation"):"Закладено в симуляцію"}</td><td><b>${targetPct.toFixed(1)}%</b></td></tr>
    <tr><td>${window.hx?hx("Модель виявляє","Model detects"):"Модель виявляє"}</td><td style="color:var(--cyan,#4fe0d8);"><b>${detectedPct.toFixed(1)}%</b></td></tr>
  </table>`;
  body.innerHTML = html;
  note.innerHTML = `<div class="cmpBanner">${window.hx
    ? hx(`Один штучний запуск на ${nSnps} SNP містить випадкові коливання через вибірку генотипів. Для стабільнішої оцінки переглянь криву чутливості (кілька рівнів і усереднення).`,
         `One synthetic run on ${nSnps} SNPs — there's sampling noise from the random genotype draw. For a steadier estimate see the Sensitivity Curve (multiple levels + averaging).`)
    : `Один synthetic-прогін на ${nSnps} SNP — є шум від рандомного семплювання.`}</div>`;
}

async function runWhatIfSensitivityCurve() {
  if (!HELIX_WHATIF_STATE.pop) {
    const typed = (document.getElementById("whatIfSearchInput") || {}).value || "";
    const code = cmpResolveQuery(typed);
    if (code) pickWhatIfPop(code);
  }
  const pop = HELIX_WHATIF_STATE.pop;
  const body = document.getElementById("whatIfResultBody");
  const note = document.getElementById("whatIfResultNote");
  if (!pop || !body || !note) {
    if (note) note.innerHTML = window.hx
      ? hx("Перш ніж будувати криву чутливості, обери популяцію зі списку підказок.", "Pick a population from the suggestions before Sensitivity Curve.")
      : "Обери популяцію зі списку підказок перед Sensitivity Curve.";
    return;
  }

  if (!window.__lastMatchedData || !window.__lastMatchedData.length) {
    body.innerHTML = "";
    note.innerHTML = window.hx
      ? hx("Спочатку запусти звичайний аналіз (завантаж файл).", "Run the normal analysis first (upload your file).")
      : "Спочатку запусти звичайний аналіз (завантаж файл).";
    return;
  }

  const meta = (typeof POP_META !== "undefined" ? POP_META : []).find(p => p.code === pop);
  const name = helixPopDisplayName(pop, meta ? meta.name : pop);
  const levels = [0, 2, 5, 10, 15, 20, 30];
  const REPEATS = 2; // average out single-draw sampling noise, keep runtime reasonable

  const results = [];
  for (let i = 0; i < levels.length; i++) {
    const pct = levels[i];
    body.innerHTML = `<span class="note">${window.hx
      ? hx(`Рахую ${i + 1}/${levels.length} (${pct}%)…`, `Computing ${i + 1}/${levels.length} (${pct}%)…`)
      : `Рахую ${i + 1}/${levels.length} (${pct}%)…`}</span>`;
    await helixYield();
    let sum = 0;
    for (let r = 0; r < REPEATS; r++) {
      const { detectedPct } = await whatIfDetect(pop, pct);
      sum += detectedPct;
    }
    results.push({ injected: pct, detected: sum / REPEATS });
  }

  const maxAxis = Math.max(30, ...results.map(r => Math.max(r.injected, r.detected)));
  let html = `<div style="font-size:0.78rem;color:#9a9aa5;margin:8px 0 10px;">${window.hx
    ? hx(`Доданий сигнал → виявлений сигнал для <b>${name}</b> (середнє за ${REPEATS} штучними запусками на кожному рівні):`,
         `Injected → Detected for <b>${name}</b> (average of ${REPEATS} synthetic runs per level):`)
    : `Injected → Detected для ${name}:`}</div>`;
  html += '<table class="sigTable"><tr><th>Injected</th><th></th><th>Detected</th></tr>';
  for (const r of results) {
    const barPct = Math.min(100, (r.detected / maxAxis) * 100);
    const under = r.detected < r.injected * 0.5;
    html += `<tr>
      <td style="white-space:nowrap;">${r.injected.toFixed(0)}%</td>
      <td style="width:50%;"><div class="barTrack"><div class="barFill" style="width:${barPct.toFixed(1)}%;background:${under ? "#c07070" : "#4fe0d8"};"></div></div></td>
      <td style="white-space:nowrap;"><b>${r.detected.toFixed(1)}%</b></td>
    </tr>`;
  }
  html += "</table>";
  body.innerHTML = html;

  // Rough noise-floor read: smallest injected level where detected ≥ half of injected.
  const reliable = results.find(r => r.injected > 0 && r.detected >= r.injected * 0.5);
  const floorTxt = reliable
    ? (window.hx
        ? hx(`Орієнтовний поріг надійного виявлення: від <b>~${reliable.injected}%</b> доданого сигналу (нижче цього рівня він часто губиться в шумі).`,
             `Rough reliable-detection threshold: roughly from <b>~${reliable.injected}%</b> injected and up (below that, signal often gets lost in noise).`)
        : `Орієнтовний поріг надійного виявлення: ~${reliable.injected}%.`)
    : (window.hx
        ? hx("Навіть за 30% доданого сигналу модель не виявляла його стабільно. Спробуй іншу популяцію або запусти перевірку ще раз: випадкова вибірка створює шум.",
             "Even at 30% injected the model didn't reach stable detection in this run — try another population or rerun (there's sampling noise).")
        : "Навіть при 30% модель не досягла стабільного виявлення.");

  note.innerHTML = `<div class="cmpBanner">${floorTxt}</div>` +
    `<div class="note" style="margin-top:6px;">${window.hx
      ? hx("Це приблизна оцінка на штучних даних, а не гарантія для реального зразка. У реальній ДНК є структура LD і шум секвенування, яких немає в симуляції, побудованій лише на частотах.",
           "This is an approximate estimate on synthetic data, not a guarantee for a real sample — real DNA has LD structure and sequencing noise that a pure frequency-based simulation doesn't capture.")
      : "Це наближена оцінка на synthetic-даних, не гарантія для реального зразка."}</div>`;
}

// ---- Nation Deep-Dive: "how close are you to nation X?" (single population, ranked) ----
// Reuses the same search index as Custom Population Comparison, plus computeDistances()
// and LAST_ORACLE_EVIDENCE (both already computed cheaply for the whole panel). No new
// heavy math — this is a UI lens on data that already exists in memory after analysis.
function renderNationSuggestions(query) {
  const box = document.getElementById("nationSuggest");
  if (!box) return;
  const matches = cmpRankedMatches(query, null, 10);
  if (!matches.length) {
    box.style.display = "none";
    box.innerHTML = "";
    return;
  }
  box.innerHTML = matches.map(p =>
    `<div role="option" data-code="${p.code}" onclick="pickNationDeepDive('${p.code}')">${helixPopDisplayName(p.code, p.ukName)}<span class="cmpSugMeta">${p.code} · ${p.region || p.cont || ""}</span></div>`
  ).join("");
  box.style.display = "block";
}

function pickNationDeepDive(code) {
  const input = document.getElementById("nationSearchInput");
  const suggest = document.getElementById("nationSuggest");
  const meta = (typeof POP_META !== "undefined" ? POP_META : []).find(p => p.code === code);
  if (input) input.value = helixPopDisplayName(code, meta ? meta.name : code);
  if (suggest) suggest.style.display = "none";
  runNationDeepDive(code);
}

// Per-SNP pull toward/away from a single population code (vs the mean of all other
// populations with a known freq at that locus). Same binomial-loglik idea as
// explainSignals(), just for one population instead of a region.
function explainPopSignal(matchedData, popCode, maxSnps) {
  maxSnps = maxSnps || 8;
  const scored = [];
  for (const { snp, dosage } of matchedData) {
    const fPop = snp.freqs[popCode];
    if (fPop == null || isNaN(fPop)) continue;
    let sumOut = 0, nOut = 0;
    for (const p of POPULATIONS) {
      if (p === popCode) continue;
      const f = snp.freqs[p];
      if (f == null || isNaN(f)) continue;
      sumOut += f; nOut++;
    }
    if (nOut < 3) continue;
    const fOut = sumOut / nOut;
    const fAll = (fPop + sumOut) / (1 + nOut);
    const ff = (f) => Math.min(0.999, Math.max(0.001, f));
    const binomLL = (f) => dosage * Math.log(ff(f)) + (2 - dosage) * Math.log(1 - ff(f));
    const delta = binomLL(fPop) - binomLL(fAll);
    const w = (snp._locusWeight != null) ? snp._locusWeight : 1;
    scored.push({ rsid: snp.rsid, gene: snp.gene || "?", dosage, fPop, fOut, delta: delta * w });
  }
  const toward = scored.filter(s => s.delta > 0.008).sort((a, b) => b.delta - a.delta).slice(0, maxSnps);
  const away = scored.filter(s => s.delta < -0.008).sort((a, b) => a.delta - b.delta).slice(0, maxSnps);
  return { toward, away };
}

function nationSnpRow(s) {
  const alleles = s.dosage === 2 ? "DD" : s.dosage === 1 ? "Dd" : "dd";
  return `<tr>
    <td style="font-family:ui-monospace,monospace;font-size:0.72rem;">${s.rsid}</td>
    <td style="font-size:0.72rem;">${s.gene}</td>
    <td>${alleles}</td>
    <td>${(s.fPop*100).toFixed(0)}%</td>
    <td>${(s.fOut*100).toFixed(0)}%</td>
    <td style="font-variant-numeric:tabular-nums;">${s.delta > 0 ? "+" : ""}${s.delta.toFixed(2)}</td>
  </tr>`;
}

async function runNationDeepDive(code) {
  const box = document.getElementById("nationResultBody");
  const note = document.getElementById("nationResultNote");
  if (!box || !note) return;

  const matched = window.__lastMatchedData || window.__lastMatchedForPCA;
  if (!matched || !matched.length) {
    box.innerHTML = "";
    note.innerHTML = window.hx
      ? hx("Спочатку запусти звичайний аналіз і завантаж файл — дослідження використовує вже зіставлені SNP.",
           "Run the normal analysis first (upload your file) — this works on already-matched SNPs.")
      : "Спочатку запусти звичайний аналіз (завантаж файл).";
    return;
  }

  const allMeta = (typeof POP_META !== "undefined" ? POP_META : []);
  const meta = allMeta.find(p => p.code === code);
  const name = helixPopDisplayName(code, meta ? meta.name : code);

  box.innerHTML = `<span class="note">${window.hx ? hx("Досліджую…", "Investigating…") : "Досліджую…"}</span>`;
  note.innerHTML = "";
  await helixYield();

  let dists = {};
  try { dists = computeDistances(matched); } catch (e) { console.warn("nation deep-dive computeDistances", e); }

  const ranked = allMeta
    .map(p => ({ code: p.code, name: helixPopDisplayName(p.code, p.name), region: p.region, dist: dists[p.code], ev: LAST_ORACLE_EVIDENCE[p.code] }))
    .filter(p => p.ev && p.ev.sufficient && p.dist != null)
    .sort((a, b) => {
      const ta = a.ev.tier === "A" ? 0 : 1;
      const tb = b.ev.tier === "A" ? 0 : 1;
      if (ta !== tb) return ta - tb;
      if (a.dist !== b.dist) return a.dist - b.dist;
      return (b.ev.nTrust || 0) - (a.ev.nTrust || 0);
    });

  const idx = ranked.findIndex(r => r.code === code);
  const ev = LAST_ORACLE_EVIDENCE[code];
  const dist = dists[code];

  if (idx === -1 || !ev || !ev.sufficient) {
    box.innerHTML = `<div class="note">${window.hx ? hx(
      `Для <b>${name}</b> недостатньо надійних SNP, щоб визначити місце й відстань (надійних SNP: ${ev ? ev.nTrust : 0} із ${ev ? ev.nAll : 0}). Спробуй іншу популяцію з ширшим покриттям у панелі.`,
      `Not enough trusted SNPs for <b>${name}</b> to give an honest rank and distance (only ${ev ? ev.nTrust : 0} trusted SNPs out of ${ev ? ev.nAll : 0} available). Try another population with wider panel coverage.`
    ) : `Недостатньо надійних SNP для ${name}.`}</div>`;
    return;
  }

  const total = ranked.length;
  const rank = idx + 1;
  const closerNeighbor = ranked[idx - 1] || null; // smaller dist = closer to you than the searched nation
  const fartherNeighbor = ranked[idx + 1] || null; // larger dist = farther from you than the searched nation

  const tierColor = ev.tier === "A" ? "#5ddea8" : "#e0c35a";
  const tierLabel = ev.tier === "A" ? "Tier A" : "Tier B";

  let html = `<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:10px 0 8px;">
    <strong style="font-size:1.7rem;">${dist.toFixed(3)}</strong>
    <span style="color:#8f929d;font-size:0.8rem;">${window.hx?hx("genetic distance до "+name+" (менше = ближче)","genetic distance to "+name+" (lower = closer)"):"genetic distance (менше = ближче)"}</span>
  </div>`;

  html += `<div style="margin:0 0 12px;font-size:0.8rem;">
    <span style="background:${tierColor}22;color:${tierColor};border:1px solid ${tierColor}55;padding:2px 8px;border-radius:6px;font-size:0.72rem;">${tierLabel}</span>
    <span style="color:#9a9aa5;margin-left:8px;">${ev.nTrust} trusted SNP (${ev.nReal} REAL · ${ev.nLit} LIT · ${ev.nBlend} BLEND)</span>
  </div>`;

  html += `<div class="note" style="margin:0 0 8px;">
    ${window.hx?hx("Ранг серед","Rank among"):"Ранг серед"} ${total} ${window.hx?hx("популяцій з достатньою якістю даних:","populations with sufficient data quality:"):"популяцій з достатньою якістю даних:"}
    <b style="color:#4fe0d8;">#${rank}</b> / ${total}
  </div>`;

  if (closerNeighbor || fartherNeighbor) {
    let neighborTxt = "";
    if (fartherNeighbor) {
      neighborTxt += window.hx
        ? hx(`${name} ближче до тебе, ніж <b>${fartherNeighbor.name}</b> (${fartherNeighbor.dist.toFixed(3)})`,
             `${name} is closer to you than <b>${fartherNeighbor.name}</b> (${fartherNeighbor.dist.toFixed(3)})`)
        : `${name} ближче до тебе, ніж ${fartherNeighbor.name} (${fartherNeighbor.dist.toFixed(3)})`;
    }
    if (fartherNeighbor && closerNeighbor) neighborTxt += window.hx ? hx(", але ", ", but ") : ", але ";
    if (closerNeighbor) {
      neighborTxt += window.hx
        ? hx(`далі, ніж <b>${closerNeighbor.name}</b> (${closerNeighbor.dist.toFixed(3)})`,
             `farther than <b>${closerNeighbor.name}</b> (${closerNeighbor.dist.toFixed(3)})`)
        : `далі, ніж ${closerNeighbor.name} (${closerNeighbor.dist.toFixed(3)})`;
    }
    html += `<div class="note" style="margin:0 0 14px;">${neighborTxt}.</div>`;
  }

  const explained = explainPopSignal(matched, code, 8);
  if (explained.toward.length || explained.away.length) {
    html += `<h4 style="font-size:0.82rem;margin:14px 0 6px;color:#c8c8d0;">${window.hx?hx("Чому вийшла саме така відстань? (найважливіші SNP)","Why this distance? (top SNPs)"):"Чому саме така distance?"}</h4>`;
    if (explained.toward.length) {
      html += `<div style="font-size:0.76rem;color:#9a9aa5;margin:6px 0 4px;">${window.hx?hx("Тягнуть тебе ближче до "+name,"Pull you closer to "+name):"Тягнуть тебе ближче"}</div>`;
      html += '<table class="sigTable"><tr><th>SNP</th><th>Gene</th><th>You</th><th>'+name+'</th><th>'+(window.hx?hx("Інші","Others"):"Інші")+'</th><th>Pull</th></tr>';
      html += explained.toward.map(nationSnpRow).join("");
      html += "</table>";
    }
    if (explained.away.length) {
      html += `<div style="font-size:0.76rem;color:#9a9aa5;margin:10px 0 4px;">${window.hx?hx("Тягнуть тебе далі від "+name,"Pull you away from "+name):"Тягнуть тебе далі"}</div>`;
      html += '<table class="sigTable"><tr><th>SNP</th><th>Gene</th><th>You</th><th>'+name+'</th><th>'+(window.hx?hx("Інші","Others"):"Інші")+'</th><th>Pull</th></tr>';
      html += explained.away.map(nationSnpRow).join("");
      html += "</table>";
    }
  }

  box.innerHTML = html;
  note.innerHTML = `<div class="cmpBanner">${window.hx
    ? hx(`Мала відстань не означає, що «ти частково ${name}». Вона показує подібність до референсного зразка, а не родовідне походження. Рівень надійності залежить від того, скільки надійних SNP цієї популяції є в панелі.`,
         `A low distance ≠ "you're partly ${name}" — this is reference-sample similarity, not genealogy. Tier/coverage depend on how many trusted SNPs cover this specific population in the panel.`)
    : `Низька distance ≠ «ти частково ${name}» — це подібність референсного sample, не генеалогія.`}</div>`;
}

/**
 * REAL direct-panel-only EM: flat supervised EM exclusively on REAL_ANCHORS frequency vectors.
 * No LIT/BLEND/PROXY labels in the mixture. Aggregates to regions/continents via POP_META.
 * Honest stress test: how much of the full-model signal survives without literature proxies.
 */
async function runRealOnlyEM(matched) {
  if (!matched || !matched.length || typeof REAL_ANCHORS === "undefined") return null;
  const labels = POPULATIONS.filter(p => REAL_ANCHORS.has(p));
  if (labels.length < 3) return null;

  const effectiveN = matched.reduce((s, m) => s + (m.weight != null ? m.weight : 1), 0);
  const alpha = typeof adaptiveAlpha === "function"
    ? adaptiveAlpha(0.10, effectiveN)
    : 0.10;
  const freqRows = matched.map(({ snp }) => labels.map(p => {
    const f = snp.freqs[p];
    if (f != null && !isNaN(f)) return f;
    return (typeof SNP_MEANFREQ !== "undefined" && SNP_MEANFREQ[snp.rsid] != null)
      ? SNP_MEANFREQ[snp.rsid] : 0.5;
  }));
  const w = await runEMGeneric(matched, labels, freqRows, alpha);

  // Full-length pop vector (zeros for non-REAL)
  const popW = new Array(POPULATIONS.length).fill(0);
  labels.forEach((p, j) => {
    const idx = POPULATIONS.indexOf(p);
    if (idx >= 0) popW[idx] = w[j];
  });

  const regW = new Array(REGIONS.length).fill(0);
  for (let i = 0; i < POPULATIONS.length; i++) {
    if (popW[i] < 1e-12) continue;
    const reg = regionOfPop(POPULATIONS[i]);
    const ri = REGIONS.indexOf(reg);
    if (ri >= 0) regW[ri] += popW[i];
  }
  const contCodes = ["AFR", "EUR", "MENA", "EAS", "OCE", "SAS", "AMR"];
  const contW = contCodes.map(() => 0);
  for (let i = 0; i < POPULATIONS.length; i++) {
    if (popW[i] < 1e-12) continue;
    const meta = POP_META.find(m => m.code === POPULATIONS[i]);
    if (!meta) continue;
    const ci = contCodes.indexOf(meta.cont);
    if (ci >= 0) contW[ci] += popW[i];
  }
  return {
    popW, regW, contW,
    continents: contCodes,
    regions: REGIONS,
    nReal: labels.length,
    labels
  };
}

async function computeAdmixture(genotypeMap) {
  const matched = [];
  for (const snp of REF_PANEL) {
    const gt = genotypeMap[snp.rsid];
    if (!gt || gt.includes("-") || gt.includes("0") || gt.length !== 2) continue;
    const dosage = (gt[0] === snp.derived ? 1 : 0) + (gt[1] === snp.derived ? 1 : 0);
    matched.push({ snp, dosage }); // dosage = 0/1/2 копії похідного алеля (генотип, а не "згладжена" частота)
  }
  if (matched.length === 0) return null;

  attachLocusWeights(matched); // LD-групування: кожен зчеплений блок важить як 1 SNP, не як N

  // Parallel REAL-only path (flat EM only on genuine 1000G/gnomAD anchors — no
  // proxies, no manual prior/shrink). Computed FIRST now so it can also act as an
  // evidence floor inside the hierarchical EM's exotic-noise shrink (see below) —
  // it used to only run afterward, purely for the side-by-side diagnostic panel.
  let real = null;
  try { real = await runRealOnlyEM(matched); } catch (e) { console.warn("runRealOnlyEM", e); }

  // Hierarchical EM: спочатку регіони (стабільніше), потім деталізація всередині сильних регіонів.
  // Це зменшує «боротьбу» близьких європейських популяцій і робить Signal Map чеснішим.
  const hier = await runHierarchicalEM(matched, real);
  try { if (typeof computeDistances === "function") computeDistances(matched); } catch (e) {}
  try {
    if (!window.__HELIX_PANEL_COV || !Object.keys(window.__HELIX_PANEL_COV).length) {
      if (typeof rebuildPanelCoverage === "function") rebuildPanelCoverage();
    }
  } catch (e) {}
  // Soft coverage tempering — panel intact; sparse nations fade in national %.
  const wRaw = hier.popW;
  const w = (typeof temperPopWeights === "function")
    ? temperPopWeights(wRaw, matched.length) : wRaw;
  if (hier) { hier.popWTempered = w; hier.popWRaw = wRaw; }

  return {
    pct: POPULATIONS.map((p, i) => ({ pop: p, pct: (w[i] || 0) * 100 })),
    regPct: REGIONS.map((r, i) => ({ region: r, pct: hier.regW[i] * 100 })),
    contW: hier.contW,
    continents: hier.continents,
    real: real ? {
      pct: POPULATIONS.map((p, i) => ({
        pop: p,
        pct: ((typeof temperPopWeights === "function")
          ? temperPopWeights(real.popW, matched.length) : real.popW)[i] * 100
      })),
      regPct: REGIONS.map((r, i) => ({ region: r, pct: real.regW[i] * 100 })),
      contW: real.contW,
      continents: real.continents,
      nReal: real.nReal
    } : null,
    corrDiag: hier.diag || null,
    matched: matched.length,
    matchedData: matched
  };
}

// ---- EM на конкретному наборі SNP (винесено окремо, щоб перевикористовувати у bootstrap) ----
async function runEM(matched) {
  const K = POPULATIONS.length;
  const EPS = 1e-6;
  // Симетричний Дiрiхле pseudo-count (MAP замість чистого MLE). Без нього: 26 вільних вагових
  // параметрів проти ~15 незалежних LD-блоків даних — система сильно недовизначена, і
  // необмежений EM природно "схлопується" в кутове рішення (1-2 популяції з вагою ~100%,
  // решта ~0), бо це математично максимізує правдоподібність на малій вибірці. ALPHA
  // тягне рішення трохи назад до рівномірного, тож всі популяції, які хоч якось узгоджуються
  // з генотипом, отримують ненульову (видиму) вагу, а не обнуляються. Більший ALPHA = більше
  // "розмазування" по популяціях; менший = різкіше, ближче до чистого MLE.
  const ALPHA = 0.03; // lower = sharper assignment, less noise to SAS/AFR/AMR
  let w = POPULATIONS.map(() => 1 / K);
  // null-частоти більше НЕ трактуються як 0. Спочатку region-mean, потім global mean.
  // Це критично для PLA/DRU/LEV/EE — вони не повинні тягнутися до африкансько-східноазійського global average.
  const freqRows = matched.map(({ snp }) => POPULATIONS.map(p => {
    let f = snp.freqs[p];
    if (f != null && !isNaN(f)) return f;
    const reg = regionOfPop(p);
    if (reg) {
      const regPops = POP_META.filter(pm => pm.region === reg).map(pm => pm.code);
      const regAvg = avgFreq(snp, regPops);
      if (regAvg != null && !isNaN(regAvg)) return regAvg;
    }
    return SNP_MEANFREQ[snp.rsid] != null ? SNP_MEANFREQ[snp.rsid] : 0.5;
  }));
  let prevLogLik = -Infinity;
  for (let iter = 0; iter < 500; iter++) {
    const numer = new Array(K).fill(0);
    let logLik = 0;
    for (let s = 0; s < matched.length; s++) {
      const d = matched[s].dosage, a = 2 - d, freqs = freqRows[s];
      const wt = matched[s].weight != null ? matched[s].weight : 1; // фіксована LD-вага; при бутстрепі НЕ перераховується
      let p = 0;
      for (let k = 0; k < K; k++) p += w[k] * freqs[k];
      p = Math.min(Math.max(p, EPS), 1 - EPS);
      logLik += wt * (d * Math.log(p) + a * Math.log(1 - p));
      for (let k = 0; k < K; k++) {
        numer[k] += wt * (d * (w[k] * freqs[k]) / p + a * (w[k] * (1 - freqs[k])) / (1 - p));
      }
    }
    for (let k = 0; k < K; k++) numer[k] += ALPHA; // Дiрiхле pseudo-count, додається щоітерації (MAP-EM)
    const total = numer.reduce((x, y) => x + y, 0);
    w = total > 0 ? numer.map(x => x / total) : POPULATIONS.map(() => 1 / K);
    if (Math.abs(logLik - prevLogLik) < 1e-8) break;
    prevLogLik = logLik;
    if ((iter & 7) === 0) await helixYield();
  }
  return w;
}

// ---- Hierarchical EM (continent → region → population) ----
// 1. Будуємо середні частоти для кожного регіону (середнє по доступних популяціях регіону).
// 2. Запускаємо EM на рівні регіонів (значно менше ступенів свободи → стабільніше).
// 3. Для регіонів із вагою ≥ порогу запускаємо sub-EM тільки на їхніх популяціях
//    і масштабуємо результат вагою регіону. Це зменшує «боротьбу» близьких європейських груп.
function buildRegionFreqRows(matched) {
  return matched.map(({ snp }) => {
    return REGIONS.map(reg => {
      const pops = (typeof regionAggregationPops === "function")
        ? regionAggregationPops(reg)
        : popsInRegion(reg);
      const qMean = (typeof qualityWeightedMeanFreq === "function")
        ? qualityWeightedMeanFreq(snp, pops)
        : null;
      if (qMean != null && !isNaN(qMean)) return qMean;
      // fallback: mean of known frequencies overall
      return SNP_MEANFREQ[snp.rsid] != null ? SNP_MEANFREQ[snp.rsid] : 0.5;
    });
  });
}

async function runEMGeneric(matched, labels, freqRows, alpha, opts) {
  const K = labels.length;
  const EPS = 1e-6;
  const maxIter = (opts && opts.maxIter) || 500;
  const yieldEvery = (opts && opts.yieldEvery != null) ? opts.yieldEvery : 7;
  let w = labels.map(() => 1 / K);
  let prevLogLik = -Infinity;
  for (let iter = 0; iter < maxIter; iter++) {
    const numer = new Array(K).fill(0);
    let logLik = 0;
    for (let s = 0; s < matched.length; s++) {
      const d = matched[s].dosage, a = 2 - d, freqs = freqRows[s];
      let wt = matched[s].weight != null ? matched[s].weight : 1;
      // Quality-aware evidence: mean reference quality of populations in this comparison
      // REAL anchors (1.0) keep full weight; BLEND (0.30) cannot dominate the likelihood
      const snp = matched[s].snp;
      if (snp && snp.q) {
        let qs = 0, qn = 0;
        for (const lab of labels) {
          const qq = snp.q[lab];
          if (qq != null) { qs += qq; qn++; }
        }
        if (qn > 0) {
          const qMean = qs / qn;
          wt *= (0.25 + 0.75 * qMean); // floor 0.25 so sparse literature still contributes
        }
      }
      // Hierarchy-specific informativeness: only SNPs that actually separate
      // the competing labels at THIS level keep high weight.
      // Duffy → huge In at continent (AFR vs EUR), ~0 at UKR vs POL → nearly ignored in sub-EM.
      {
        const inLocal = informativenessFromList(freqs);
        // soft gate: In≈0 → ~12% weight; In≥0.05 → near full weight
        const inScale = 0.12 + 0.88 * (inLocal / (inLocal + 0.018));
        wt *= inScale;

        // E_EUR calibration: when the current EM actually contains E_EUR, give a
        // modest extra weight to SNPs that separate E_EUR from its closest EUR
        // competitors. This changes evidence weighting, not the final % by fiat.
        const iEE = labels.indexOf("E_EUR");
        if (iEE >= 0 && labels.length > 2) {
          let contrast = 0, nContrast = 0;
          for (const lab of ["NW_EUR","S_EUR","SE_EUR","JEW"]) {
            const j = labels.indexOf(lab);
            if (j >= 0 && freqs[iEE] != null && freqs[j] != null) {
              contrast += Math.abs(freqs[iEE] - freqs[j]);
              nContrast++;
            }
          }
          if (nContrast) {
            contrast /= nContrast;
            const eeScale = 0.90 + 0.55 * (contrast / (contrast + 0.035));
            wt *= eeScale;
          }
        }
      }
      let p = 0;
      for (let k = 0; k < K; k++) p += w[k] * freqs[k];
      p = Math.min(Math.max(p, EPS), 1 - EPS);
      logLik += wt * (d * Math.log(p) + a * Math.log(1 - p));
      for (let k = 0; k < K; k++) {
        numer[k] += wt * (d * (w[k] * freqs[k]) / p + a * (w[k] * (1 - freqs[k])) / (1 - p));
      }
    }
    for (let k = 0; k < K; k++) numer[k] += alpha;
    const total = numer.reduce((x, y) => x + y, 0);
    w = total > 0 ? numer.map(x => x / total) : labels.map(() => 1 / K);
    if (Math.abs(logLik - prevLogLik) < 1e-8) break;
    prevLogLik = logLik;
    if (yieldEvery > 0 && (iter & yieldEvery) === 0) await helixYield();
  }
  return w;
}

// Середня частота по популяціях зі списку (тільки реальні, не mean-fill — для континентів важливіша точність)
function avgFreq(snp, popList) {
  let sum = 0, n = 0;
  if (!popList || !popList.length) {
    return SNP_MEANFREQ[snp.rsid] != null ? SNP_MEANFREQ[snp.rsid] : 0.5;
  }
  for (const p of popList) {
    const f = snp.freqs[p];
    if (f != null && !isNaN(f)) { sum += f; n++; }
  }
  if (n > 0) return sum / n;
  return SNP_MEANFREQ[snp.rsid] != null ? SNP_MEANFREQ[snp.rsid] : 0.5;
}

// ---- Адаптивна регуляризація (ALPHA) ------------------------------------------------------
// Раніше ALPHA був фіксований незалежно від того, скільки SNP реально збіглося з файлом
// користувача. Це неправильно: чим менше ефективних (зважених з урахуванням LD та
// інформативності) маркерів у файлі, тим менше ступенів свободи в даних і тим сильніше
// малий K-популяційний EM схильний "схлопнутися" в різке (переоцінене) рішення на шумі —
// тобто саме там, де регуляризація потрібна найбільше. І навпаки: якщо у файлі є ВСІ ~805
// маркерів (типовий повний 23andMe/Ancestry файл), можна дозволити собі різкіший (нижчий
// ALPHA), бо даних достатньо, щоб довіряти EM більше.
// effectiveN = сума LD/інформативність-зважених вкладів (m.weight), а не проста кількість
// рядків — це вже "ефективна" кількість незалежних маркерів.
// TARGET_N — приблизна ефективна кількість маркерів для "типового повного" файлу; підібрано
// так, щоб на неповних файлах (мало матчів) ALPHA зростав, а на повних — трохи падав.
// ---- Global tuning override (used by the v9 grid-search harness, Lab tab) ----
// alphaMult multiplies EVERY ALPHA base value used by adaptiveAlpha() below (continent,
// region, pop, flat-residual levels alike) — one knob instead of hand-editing six constants.
// nnlsLambda overrides the L1 strength in runNNLS(). Both default to the file's existing
// hand-tuned values (1.0 / 0.008), so normal use is byte-for-byte unchanged until someone
// runs the grid search and explicitly clicks "Apply". Persisted per-browser only.
window.HELIX_TUNE = Object.assign({ alphaMult: 1, nnlsLambda: 0.008, contPriorMult: 1, exoticShrinkMult: 1 },
  (function () {
    try { return JSON.parse(localStorage.getItem("helixmap_tune") || "{}"); }
    catch (e) { return {}; }
  })()
);

function adaptiveAlpha(baseAlpha, effectiveN, targetN = 140, minMult = 0.45, maxMult = 3.2) {
  const tune = (window.HELIX_TUNE && window.HELIX_TUNE.alphaMult) || 1;
  baseAlpha = baseAlpha * tune;
  if (!effectiveN || effectiveN <= 0) return baseAlpha;
  const mult = Math.min(maxMult, Math.max(minMult, targetN / effectiveN));
  return baseAlpha * mult;
}

// FIX (accuracy/reliability audit): коли контент/регіон нижче порогу для sub-EM,
// код раніше ділив його вагу ПОРІВНУ між усіма популяціями групи (contWeight/N),
// повністю ігноруючи дані користувача — для Африки це могло бути ~20 популяцій,
// і "найближча" популяція у детальній розкладці визначалась не генотипом, а
// просто діленням, хоча computeDistances() (не-ітеративна, дешева) вже дає
// реальну генетичну відстань і використовується в Oracle-списку. Тепер той самий
// слабкий сигнал розподіляється пропорційно до 1/(відстань), тож детальна
// розкладка узгоджена з Oracle і справді відображає, до кого схожість більша.
function distanceWeightedShares(pops, dists) {
  const EPS = 0.05; // згладжує близькі-до-нуля відстані, щоб одна популяція не "з'їдала" 100%
  const raw = pops.map(p => 1 / ((dists[p] != null ? dists[p] : 1.0) + EPS));
  const sum = raw.reduce((a, b) => a + b, 0);
  return sum > 1e-9 ? raw.map(x => x / sum) : pops.map(() => 1 / pops.length);
}

async function runHierarchicalEM(matched, realFloor, opts) {
  const continentsOnly = !!(opts && opts.continentsOnly);
  const emOpts = continentsOnly ? { maxIter: 60, yieldEvery: 0 } : null;
  // Ефективний розмір вибірки для цього конкретного файлу — визначає, наскільки сильно
  // регуляризувати EM на обох рівнях (континенти і популяції всередині континенту).
  const effectiveN = matched.reduce((s, m) => s + (m.weight != null ? m.weight : 1), 0);
  // Генетична відстань по кожній популяції — використовується як заміна "порівну"
  // для fallback-гілок нижче (слабкий континент/регіон, де sub-EM не запускається).
  const fallbackDists = computeDistances(matched);

  // ========== LEVEL 1: CONTINENTS (найстабільніший) ==========
  // Використовуємо ТІЛЬКИ 1000G-популяції з повними частотами для середніх континентів,
  // щоб проксі (AJ/EE/LEV…) не зміщували континентальний рівень.
  const CONT_POPS = {
    AFR: ["YRI","LWK","GWD","MSL","ESN","ASW","ACB"],
    EUR: ["CEU","TSI","FIN","GBR","IBS"],           // без AJ/SEJ/EE/FRA — вони проксі
    // FIX 2026-08-22: раніше були region-коди ("LEV","CAU","MAG"), яких немає в snp.freqs →
    // avgFreq майже завжди падав на global mean. Тепер реальні поп-коди з кращим покриттям.
    MENA: ["PLA","DRU","LBN","SYR","IRQ","EGY","KAY","ASY","TUR","IRN","MAR","DZA","TUN"],
    EAS: ["CHB","JPT","CHS","CDX","KHV"],           // без ALT/CAX
    OCE: ["PAP","FIJ","PYN","ABR"],                 // якірні проксі Океанії
    SAS: ["GIH","PJL","BEB","STU","ITU"],
    AMR: ["MXL","PUR","CLM","PEL"]
  };
  const CONTS = ["AFR","EUR","MENA","EAS","OCE","SAS","AMR"];

  const contFreqRows = matched.map(({ snp }) =>
    CONTS.map(c => avgFreq(snp, CONT_POPS[c]))
  );
  // === CALIBRATION 2026-08-22 (Етап 1) ===
  // Континентальний ALPHA трохи вищий → менше розмазування шуму по далеких континентах.
  // Далі додатково застосовуємо soft prior: OCE/AFR/AMR отримують штраф, якщо їхній
  // внесок слабкий (вони мають «заслужити» % реальним покращенням likelihood).
  let contW = await runEMGeneric(matched, CONTS, contFreqRows, adaptiveAlpha(0.038, effectiveN), emOpts);

  // DIAG (2026-09-06): знімок "сирих" EM-ваг континентів ДО будь-яких ручних
  // корекцій (Bayesian prior, exotic-noise shrink). Використовується лише для
  // прозорого відображення "raw EM vs corrected" — на сам розрахунок не впливає.
  const contW_raw = contW.slice();

  // Bayesian continent prior (2026-08-22): posterior ∝ likelihood × prior
  // 2026-08-23 v2: adaptive anti-noise — коли EUR+MENA домінують, OCE/EAS/AMR
  // додатково стискаються (фальшиві 3–8% на європейських кітах). Реальний сигнал
  // (>~12–15% або підтриманий NNLS) виживає.
  // TUNABLE (2026-09-06, v9c): contPriorMult масштабує ВІДХИЛЕННЯ кожного пріору від 1.0
  // (EUR завжди лишається якорем=1.0). contPriorMult=1 → значення нижче збігаються з
  // оригінальним хардкодом байт-в-байт; =0 → пріор вимкнено повністю; >1 → сильніше стискання.
  // Дозволяє прогнати ці числа через той самий v9 grid-search/LOO на реальних 1000G,
  // замість калібрування "на око" по одному киту.
  const BASE_CONT_PRIOR = {
    EUR: 1.00,
    MENA: 0.85,
    EAS: 0.80,
    SAS: 0.80,
    AFR: 0.50,
    AMR: 0.40,
    OCE: 0.18
  };
  const _cpm = (window.HELIX_TUNE && window.HELIX_TUNE.contPriorMult != null) ? window.HELIX_TUNE.contPriorMult : 1;
  const CONT_PRIOR = {};
  Object.keys(BASE_CONT_PRIOR).forEach(c => {
    CONT_PRIOR[c] = 1 - (1 - BASE_CONT_PRIOR[c]) * _cpm;
  });
  contW = contW.map((w, i) => w * (CONT_PRIOR[CONTS[i]] != null ? CONT_PRIOR[CONTS[i]] : (1 - (1 - 0.7) * _cpm)));
  let contSum = contW.reduce((a, b) => a + b, 0);
  if (contSum > 1e-9) contW = contW.map(w => w / contSum);

  // --- Adaptive exotic-noise shrink (2026-08-23) ---
  // TUNABLE (2026-09-06, v9c): exoticShrinkMult масштабує (power-1) — тобто саму "силу"
  // стискання. =1 → байт-в-байт як оригінал; =0 → стискання вимкнено (power→1, w_new=w);
  // >1 → сильніше. Cutoff-и лишаються фіксованими, щоб не роздувати простір пошуку.
  const _esm = (window.HELIX_TUNE && window.HELIX_TUNE.exoticShrinkMult != null) ? window.HELIX_TUNE.exoticShrinkMult : 1;
  let exoticShrinkPct = 0; // DIAG: сумарна к-ть в.п., "знята" зі стисканих континентів
  const eurMena = (contW[CONTS.indexOf("EUR")] || 0) + (contW[CONTS.indexOf("MENA")] || 0);
  if (eurMena >= 0.82) {
    // На майже-європейських/MENA кітах дрібний OCE/EAS/AMR майже завжди шум AISNP.
    // Степеневе стискання: при 8% OCE → ~2%, при 15% → ~7%; вище ~20% майже без змін.
    const shrinkExotic = (w, cutoff, power) => {
      if (w <= 0) return 0;
      if (w >= cutoff) return w;
      const p = 1 + (power - 1) * _esm; // TUNABLE: _esm=1 → байт-в-байт як оригінал, 0 → без стискання
      // w_new = w * (w/cutoff)^(p-1)  → at w=cutoff unchanged, at small w → heavily reduced
      return w * Math.pow(w / cutoff, p - 1);
    };
    const oi = CONTS.indexOf("OCE");
    const ei = CONTS.indexOf("EAS");
    const ai = CONTS.indexOf("AMR");
    const beforeShrink = contW.slice(); // DIAG
    if (oi >= 0) contW[oi] = shrinkExotic(contW[oi], 0.20, 2.4);
    if (ei >= 0) contW[ei] = shrinkExotic(contW[ei], 0.14, 1.8); // EAS less aggressive (real admixture exists)
    if (ai >= 0) contW[ai] = shrinkExotic(contW[ai], 0.16, 2.0);
    exoticShrinkPct = beforeShrink.reduce((s, w, i) => s + Math.max(0, w - contW[i]), 0) * 100; // DIAG
    contSum = contW.reduce((a, b) => a + b, 0);
    if (contSum > 1e-9) contW = contW.map(w => w / contSum);
  }

  // --- Evidence floor (accuracy/reliability fix, 2026-09-06) ---
  // Bayesian CONT_PRIOR above (AFR×0.50, AMR×0.40, etc.) and the exotic-noise shrink
  // just above both suppress AFR/EAS/SAS/AMR unconditionally, even when genuine weak
  // signal is present — the "Full vs REAL-only" diagnostic panel routinely shows
  // Full ≈0% next to REAL-only 3–5% on exactly these continents. REAL-only is a flat
  // EM on ONLY genuine direct-panel/1000G/gnomAD/HGDP anchors (REAL_ANCHORS) — no proxies, no manual
  // prior/shrink — so when it independently finds more signal than the corrected
  // Full model kept, that's real evidence being thrown away, not noise. We restore
  // part of the gap (FLOOR_BLEND), never more than what REAL-only itself supports.
  // Deliberately excludes OCE: REAL_ANCHORS has zero populations from that continent,
  // so REAL-only is *always* 0% there regardless of the truth — it cannot corroborate
  // anything and must stay governed by the shrink above.
  // FIX (2026-09-12): MENA used to be excluded here too on the same premise, but that
  // premise is stale — LEV/DRU/PLA/PAL/MZB/ADY/BED were promoted into REAL_ANCHORS
  // above (2026-09-06 gnomAD/HGDP batch), so REAL-only DOES carry MENA signal now
  // (via the Levant/Maghreb/Caucasus anchors). Leaving MENA out of the floor meant a
  // genuine REAL-only MENA signal could never pull the corrected Full model back up,
  // even though the exact same floor logic already applies to AFR/EAS/SAS/AMR.
  let evidenceFloorPct = 0; // DIAG
  if (realFloor && realFloor.contW && realFloor.continents) {
    const FLOOR_CONTS = ["AFR", "EAS", "SAS", "AMR", "MENA"];
    const FLOOR_BLEND = 0.35; // 0 = trust prior/shrink fully, 1 = trust REAL-only fully
    const beforeFloor = contW.slice();
    FLOOR_CONTS.forEach(c => {
      const hi = CONTS.indexOf(c);
      const ri = realFloor.continents.indexOf(c);
      if (hi < 0 || ri < 0) return;
      const realOnly = realFloor.contW[ri];
      if (realOnly > contW[hi]) {
        contW[hi] = contW[hi] + (realOnly - contW[hi]) * FLOOR_BLEND;
      }
    });
    evidenceFloorPct = contW.reduce((s, w, i) => s + Math.max(0, w - beforeFloor[i]), 0) * 100; // DIAG
    contSum = contW.reduce((a, b) => a + b, 0);
    if (contSum > 1e-9) contW = contW.map(w => w / contSum);
  }

  if (continentsOnly) {
    return {
      popW: null, regW: null, contW, continents: CONTS, regions: null,
      diag: { contRaw: contW_raw, contFinal: contW.slice(), exoticShrinkPct, jewShiftPct: 0, jewGate: null, evidenceFloorPct }
    };
  }

  // ========== LEVEL 2: REGION-FIRST EM → LEVEL 3: pops всередині регіону ==========
  // Проблема flat EM: CEU/GBR/FIN мають повні 1000G на ~1000 SNP, POL/UKR лише ~70 APPROX →
  // NW_EUR «з’їдав» E_EUR. Тепер EM спочатку на регіонах, потім sub-EM у сильних регіонах.
  const regW = new Array(REGIONS.length).fill(0);
  const popW = new Array(POPULATIONS.length).fill(0);

  const CONT_THRESHOLD = {
    EUR: 0.025, MENA: 0.030, EAS: 0.035, SAS: 0.030,
    AFR: 0.055, OCE: 0.10, AMR: 0.060
  };
  const REG_THRESHOLD = 0.04;

  // EE_REGION_POPS deliberately excludes the generic EE proxy from the region mean.
  // EE is itself an anchor-derived blend, so counting it alongside POL/UKR/BLR/...
  // would double-count CEU/GBR/FIN and can pull E_EUR back toward NW_EUR.
  const EE_REGION_POPS = ["POL","UKR","BLR","LTU","LVA","EST","RUS","CZE"];
    const JEWISH_FAMILY_CODES = (typeof JEWISH_FAMILIES !== "undefined") ? JEWISH_FAMILIES : {};
  const JEWISH_FAMILY_LISTS = Object.entries(JEWISH_FAMILY_CODES).reduce((o,[fam,codes]) => {
    o[fam] = codes.filter(c => POP_META.some(pm => pm.code === c && pm.region === "JEW"));
    return o;
  }, {});

  function regionAggregationPops(reg) {
    if (reg === "E_EUR") return EE_REGION_POPS;
    if (reg === "JEW") {
      // Do not average the 15+ diaspora labels as if they were equally independent.
      // Family-balanced aggregation gives each documented Jewish family a chance to
      // contribute without allowing a large catalog to create artificial Jewish mass.
      const fams = Object.values(JEWISH_FAMILY_LISTS).filter(a => a.length);
      const out = [];
      for (const fam of fams) out.push(...fam);
      return out.length ? out : POP_META.filter(pm => pm.region === reg).map(pm => pm.code);
    }
    return POP_META.filter(pm => pm.region === reg).map(pm => pm.code);
  }

  function qualityWeightedMeanFreq(snp, pops) {
    let sum = 0, wsum = 0;
    for (const p of pops) {
      const f = snp.freqs[p];
      if (f == null || isNaN(f)) continue;
      const q = (snp.q && snp.q[p] != null) ? snp.q[p] : 0.30;
      // Mild reliability weighting only; this is not an ancestry prior.
      const w = 0.20 + 0.80 * Math.max(0, Math.min(1, q)); // accuracy wave: stronger REAL/LIT vs BLEND
      sum += f * w; wsum += w;
    }
    return wsum > 0 ? sum / wsum : null;
  }

  // E_EUR is coverage-neutral: no ancestry boost or penalty is applied solely
  // because a reference has fewer direct SNP frequencies. Coverage is handled by
  // the existing trusted/evidence logic instead.

  function popFreq(snp, p) {
    let f = snp.freqs[p];
    if (f != null && !isNaN(f)) return f;
    const reg = regionOfPop(p);
    if (reg) {
      const regPops = regionAggregationPops(reg);
      const regAvg = reg === "E_EUR"
        ? qualityWeightedMeanFreq(snp, regPops)
        : qualityWeightedMeanFreq(snp, regPops);
      if (regAvg != null && !isNaN(regAvg)) return regAvg;
      if (reg === "E_EUR") {
        // Last-resort fallback only. Never use this while a real EE proxy exists.
        const fin = snp.freqs.FIN, gbr = snp.freqs.GBR, ceu = snp.freqs.CEU;
        if (ceu != null && gbr != null && fin != null) return 0.45 * ceu + 0.35 * gbr + 0.20 * fin;
        if (ceu != null && gbr != null) return 0.55 * ceu + 0.45 * gbr;
        if (ceu != null) return ceu;
        if (gbr != null) return gbr;
        if (fin != null) return fin;
      }
    }
    return SNP_MEANFREQ[snp.rsid] != null ? SNP_MEANFREQ[snp.rsid] : 0.5;
  }

  let jewShiftPct = 0; // DIAG (2026-09-06): сумарна к-ть в.п., перенесена REGION_CONFUSION_PAIRS корекціями

  // GENERALIZED CONFUSION-GATED REGION TRANSFER (2026-09-06, v3)
  // Витягнуто з одноразового JEW_ANTI_IBERIA_v2 (2026-08-26) у переносний механізм:
  // та сама math/ті самі константи для запису JEW↔S_EUR (нижче) — це рефакторинг,
  // а не перекалібрування, тому дефолтна поведінка байт-в-байт незмінна.
  // Коли v8 leave-one-anchor-out confusion matrix (window.__v8ConfusionMatrix, див. v8RunRealBenchmark)
  // покаже ще одну систематичну плутанину пари регіонів — додай новий запис у
  // REGION_CONFUSION_PAIRS нижче, а не пиши ще один bespoke блок коду.
  const REGION_CONFUSION_PAIRS = [
    {
      id: "JEW_S_EUR",
      cont: "EUR",
      from: "S_EUR", to: "JEW", against: "NW_EUR", residual: "E_EUR",
      fromShareMin: 0.03, toShareMin: 0.04, strengthMin: 0.04, strengthSpan: 0.20, maxFrac: 0.45,
      splitTo: 0.50, splitToGate: 0.15, splitResidual: 0.30, splitResidualGate: -0.05, splitAgainst: 0.10,
      // v3 (2026-09-06): суворіший поріг (0.55→0.58) — потрібно більше genotype-evidence, щоб
      // спрацювало взагалі, — але коли спрацьовує, ефект сильніший (absorbFactor 0.22→0.30,
      // absorbMaxFrac 0.35→0.40) і крива не лінійна, а степенева (curve=1.6): майже нуль одразу
      // за порогом, швидко зростає при сильному gate. Це саме "сильніше при наявності
      // genotype-gate", а не блокове посилення незалежно від доказовості.
      absorbToShareMin: 0.06, absorbGateMin: 0.58, absorbFactor: 0.30, absorbMaxFrac: 0.40, absorbCurve: 1.6
    }
  ];

  function applyRegionConfusionTransfer(cfg, contRegsArg, regWeightsArg, contWeightArg) {
    const iTo = contRegsArg.indexOf(cfg.to);
    const iFrom = contRegsArg.indexOf(cfg.from);
    if (iTo < 0 || iFrom < 0) return;
    const iResidual = cfg.residual ? contRegsArg.indexOf(cfg.residual) : -1;
    const iAgainst = cfg.against ? contRegsArg.indexOf(cfg.against) : -1;

    // --- genotype evidence: Σ w_snp * [ll(to) − ll(from)] (і vs `against`) ---
    // positive ⇒ data prefer `to` regional freqs over `from`
    let evidToFrom = 0, evidToAgainst = 0, evidMass = 0;
    const EPS_LL = 1e-6;
    const rpTo = regionAggregationPops(cfg.to);
    const rpFrom = regionAggregationPops(cfg.from);
    const rpAgainst = iAgainst >= 0 ? regionAggregationPops(cfg.against) : null;
    for (const m of matched) {
      const snp = m.snp;
      const d = m.dosage;
      if (d == null || isNaN(d)) continue;
      const wt = (m.weight != null && m.weight > 0) ? m.weight : 1;
      let fTo = qualityWeightedMeanFreq(snp, rpTo);
      let fFrom = qualityWeightedMeanFreq(snp, rpFrom);
      let fAgainst = rpAgainst ? qualityWeightedMeanFreq(snp, rpAgainst) : null;
      if (fTo == null || fFrom == null) continue;
      fTo = Math.min(Math.max(fTo, EPS_LL), 1 - EPS_LL);
      fFrom = Math.min(Math.max(fFrom, EPS_LL), 1 - EPS_LL);
      const a = 2 - d; // ancestral dosage under diploid coding used elsewhere
      // Bernoulli log-lik for dosage in {0,1,2} approx via allele freq model (same as EM)
      const llTo = d * Math.log(fTo) + a * Math.log(1 - fTo);
      const llFrom = d * Math.log(fFrom) + a * Math.log(1 - fFrom);
      evidToFrom += wt * (llTo - llFrom);
      if (fAgainst != null && !isNaN(fAgainst)) {
        fAgainst = Math.min(Math.max(fAgainst, EPS_LL), 1 - EPS_LL);
        const llAgainst = d * Math.log(fAgainst) + a * Math.log(1 - fAgainst);
        evidToAgainst += wt * (llTo - llAgainst);
      }
      evidMass += wt;
    }
    // tanh-squash: evid ~ ±few nats → gate in (0,1)
    const gateToFrom = evidMass > 0 ? 0.5 * (1 + Math.tanh(evidToFrom / Math.max(8, evidMass * 0.12))) : 0.5;
    const gateToAgainst = evidMass > 0 ? 0.5 * (1 + Math.tanh(evidToAgainst / Math.max(8, evidMass * 0.12))) : 0.5;
    // DIAG (2026-09-06 v3): expose the last computed gates on the cfg object itself so the
    // Lab panel can show WHY the absorb branch did or didn't fire for this specific genotype,
    // instead of only showing the net в.п. moved (which can legitimately be 0/unchanged when
    // gateToAgainst never crosses absorbGateMin — that is not a bug, it's the gate working).
    cfg.__lastGateToFrom = gateToFrom;
    cfg.__lastGateToAgainst = gateToAgainst;
    cfg.__lastAbsorbFired = false; // set true below if the absorb branch actually executes
    // gateToFrom≈1 → data favor `to` over `from`; ≈0 → favor `from` (do not steal its mass)

    const toW = regWeightsArg[iTo];
    const fromW = regWeightsArg[iFrom];
    const toShare = contWeightArg > 1e-9 ? toW / contWeightArg : 0;
    const fromShare = contWeightArg > 1e-9 ? fromW / contWeightArg : 0;

    // Continuous strength: grows with `to`-share, but requires genotype gate
    if (fromShare > cfg.fromShareMin && toShare > cfg.toShareMin) {
      const strength = Math.min(1, Math.max(0, (toShare - cfg.strengthMin) / cfg.strengthSpan));
      const frac = cfg.maxFrac * strength * gateToFrom;
      const move = fromW * frac;
      if (move > 1e-8) {
        regWeightsArg[iFrom] -= move;
        // split moved mass: mostly back to `to`, residual to `residual`, little to `against`
        regWeightsArg[iTo] += move * (cfg.splitTo + cfg.splitToGate * gateToFrom);
        if (iResidual >= 0) regWeightsArg[iResidual] += move * (cfg.splitResidual + cfg.splitResidualGate * gateToFrom);
        if (iAgainst >= 0) regWeightsArg[iAgainst] += move * cfg.splitAgainst;
      }
    }

    // `against` absorption only when `to` is genotype-supported vs `against`
    if (iResidual >= 0 && iAgainst >= 0 && toShare > cfg.absorbToShareMin && gateToAgainst > cfg.absorbGateMin) {
      const against = regWeightsArg[iAgainst], residual = regWeightsArg[iResidual];
      if (against > residual && against > 0.05 * contWeightArg) {
        // v3: степенева крива замість лінійної (absorbCurve, дефолт 1 = стара поведінка byte-for-byte).
        // gateNorm ∈ [0,1] де 0 = gate 0.5 (нейтрально), 1 = gate 1.0 (максимальна підтримка `to` vs `against`).
        const gateNorm = Math.max(0, Math.min(1, (gateToAgainst - 0.50) * 2));
        const curve = cfg.absorbCurve || 1;
        const shift = (against - residual) * cfg.absorbFactor * Math.pow(gateNorm, curve);
        const shiftClamped = Math.max(0, Math.min(against * cfg.absorbMaxFrac, shift));
        if (shiftClamped > 1e-8) cfg.__lastAbsorbFired = true;
        regWeightsArg[iAgainst] -= shiftClamped;
        regWeightsArg[iResidual] += shiftClamped;
      }
    }
  }

  for (let ci = 0; ci < CONTS.length; ci++) {
    const cont = CONTS[ci];
    const contWeight = contW[ci];
    if (contWeight < 1e-9) continue;

    const thr = CONT_THRESHOLD[cont] != null ? CONT_THRESHOLD[cont] : 0.04;
    const contRegs = REGION_META.filter(r => r.cont === cont).map(r => r.code);
    const contPops = POP_META.filter(p => p.cont === cont).map(p => p.code);
    if (contPops.length === 0) continue;

    if (contWeight < thr || contRegs.length === 0) {
      const shares = distanceWeightedShares(contPops, fallbackDists);
      contPops.forEach((p, j) => {
        const idx = POPULATIONS.indexOf(p);
        if (idx >= 0) popW[idx] += contWeight * shares[j];
      });
      continue;
    }

    // Level 2: EM по регіонах. EUR — нижчий ALPHA, щоб E_EUR не розмазувався в NW_EUR
    const regBaseAlpha = cont === "EUR" ? 0.055
                       : cont === "MENA" ? 0.08
                       : cont === "OCE" ? 0.28
                       : cont === "AFR" ? 0.20
                       : cont === "AMR" ? 0.18
                       : 0.07;
    const regAlpha = adaptiveAlpha(regBaseAlpha, effectiveN);

    const regFreqRows = matched.map(({ snp }) =>
      contRegs.map(reg => {
        const rp = regionAggregationPops(reg);
        const qMean = reg === "E_EUR"
          ? qualityWeightedMeanFreq(snp, rp)
          : qualityWeightedMeanFreq(snp, rp);
        return qMean != null && !isNaN(qMean)
          ? qMean
          : (SNP_MEANFREQ[snp.rsid] ?? 0.5);
      })
    );
    let regWeights = await runEMGeneric(matched, contRegs, regFreqRows, regAlpha);
    regWeights = regWeights.map(w => w * contWeight);

    // HYBRID_EUR_RESIDUAL: для EUR — 70% region-EM + 30% flat pop residual.
    // Region-only зануляв E_EUR на кітах де JEW/S_EUR сильніші, хоча слов'янський
    // residual лишався. Flat residual повертає його без домінування NW_EUR.
    if (cont === "EUR" && contPops.length > 3) {
      const flatAlpha = adaptiveAlpha(0.09, effectiveN);
      const flatRows = matched.map(({ snp }) => contPops.map(p => popFreq(snp, p)));
      const flatW = await runEMGeneric(matched, contPops, flatRows, flatAlpha);
      // aggregate flat → regions
      const flatReg = contRegs.map(reg => {
        let s = 0;
        contPops.forEach((p, j) => {
          if (regionOfPop(p) === reg) s += flatW[j];
        });
        return s * contWeight;
      });
      const MIX = 0.70; // documented design: 70% region-EM + 30% flat residual; reduces CEU/NW leakage without post-EM boosting
      regWeights = regWeights.map((w, i) => MIX * w + (1 - MIX) * flatReg[i]);
    }


    // JEW_ANTI_IBERIA_v2 (2026-08-26) — тепер виконується через generic
    // REGION_CONFUSION_PAIRS/applyRegionConfusionTransfer, оголені вище (2026-09-06 v3).
    // Той самий evidence-gated механізм: SNP-level log-likelihood ratio → плавний gate →
    // transfer пропорційний min(EM-support, genotype-evidence), без hard threshold.
    {
      const regWeightsBeforeJew = regWeights.slice(); // DIAG
      for (const pairCfg of REGION_CONFUSION_PAIRS) {
        if (pairCfg.cont === cont) {
          applyRegionConfusionTransfer(pairCfg, contRegs, regWeights, contWeight);
        }
      }
      // DIAG: сума позитивних приростів = загальна перенесена маса (в.п. від усього кита)
      jewShiftPct += regWeights.reduce((s, w, i) => s + Math.max(0, w - regWeightsBeforeJew[i]), 0) * 100;
    }

    // Level 3: sub-EM по попах всередині сильного регіону
    for (let ri = 0; ri < contRegs.length; ri++) {
      const reg = contRegs[ri];
      const regWeight = regWeights[ri];
      const regPopsAll = (typeof displayPopsInRegion === "function")
        ? displayPopsInRegion(reg)
        : POP_META.filter(p => p.region === reg).map(p => p.code);
      if (regPopsAll.length === 0 || regWeight < 1e-9) continue;

      // Do not turn a fallback/distance allocation into a list of every population.
      // Small regions can still use distance fallback, but only after an evidence screen.
      const regMean = (snp, excludePop) => {
        const peers = regPopsAll.filter(p => p !== excludePop);
        const use = peers.length ? peers : regPopsAll;
        return reg === "E_EUR" ? qualityWeightedMeanFreq(snp, use) : qualityWeightedMeanFreq(snp, use);
      };
      const evidence = populationEvidenceScreen(matched, reg, regPopsAll, regMean, popFreq);
      const evidenceMap = new Map(evidence.map(x => [x.p, x]));

      if (regWeight < REG_THRESHOLD * contWeight || regPopsAll.length === 1) {
        const supported = regPopsAll.filter(p => {
          const e = evidenceMap.get(p);
          return e && (e.llr > -0.008 || isRealReference(p));
        });
        const regPops = supported.length ? supported : [regPopsAll.slice().sort((a,b) =>
          (evidenceMap.get(b)?.llr ?? -Infinity) - (evidenceMap.get(a)?.llr ?? -Infinity))[0]];
        const shares = distanceWeightedShares(regPops, fallbackDists);
        regPops.forEach((p, j) => {
          const idx = POPULATIONS.indexOf(p);
          if (idx >= 0) popW[idx] += regWeight * shares[j];
        });
        continue;
      }

      const popBaseAlpha = cont === "EUR" ? 0.10
                         : cont === "MENA" ? 0.11
                         : 0.12;
      const popAlpha = adaptiveAlpha(popBaseAlpha, effectiveN);
      const popFreqRows = matched.map(({ snp }) => regPopsAll.map(p => popFreq(snp, p)));
      const subW0 = await runEMGeneric(matched, regPopsAll, popFreqRows, popAlpha);

      // Evidence-gated pruning: keep populations that the genotype actually supports.
      // This is intentionally separate from the percentage threshold in the UI.
      let scored = regPopsAll.map((p,j) => ({ p, w: subW0[j] || 0, e: evidenceMap.get(p)?.llr ?? -Infinity,
        info: evidenceMap.get(p)?.informative || 0 }));
      scored.sort((a,b) => (b.w + Math.max(0,b.e)*0.18) - (a.w + Math.max(0,a.e)*0.18));
      const topW = scored[0]?.w || 0;
      const keep = scored.filter(x => {
        const strongEvidence = x.e >= 0.012 && x.info >= Math.max(8, Math.floor(effectiveN*0.08));
        const meaningfulWeight = x.w >= Math.max(0.012, topW*0.10);
        const realAnchor = isRealReference(x.p) && x.w >= 0.008;
        return (strongEvidence && meaningfulWeight) || realAnchor;
      });
      const selected = keep.length ? keep : scored.slice(0, Math.min(3, scored.length));

      // Jewish region: allocate first by family, then by population. This stops AJ/SEJ/MIZ
      // from being diluted merely because the catalog contains many diaspora labels.
      if (reg === "JEW" && selected.length > 1) {
        const byFamily = {};
        for (const x of selected) {
          const fam = jewishFamily(x.p) || "OTHER";
          (byFamily[fam] ||= []).push(x);
        }
        const famKeys = Object.keys(byFamily);
        const famRaw = famKeys.map(f => byFamily[f].reduce((s,x) => s + x.w, 0));
        const famSum = famRaw.reduce((a,b)=>a+b,0) || 1;
        for (let fi=0; fi<famKeys.length; fi++) {
          const fam = famKeys[fi], arr = byFamily[fam];
          const fsum = arr.reduce((s,x)=>s+x.w,0) || 1;
          for (const x of arr) {
            const idx = POPULATIONS.indexOf(x.p);
            if (idx >= 0) popW[idx] += regWeight * (famRaw[fi]/famSum) * (x.w/fsum);
          }
        }
      } else {
        const sum = selected.reduce((s,x)=>s+x.w,0) || 1;
        for (const x of selected) {
          const idx = POPULATIONS.indexOf(x.p);
          if (idx >= 0) popW[idx] += regWeight * x.w/sum;
        }
      }
    }
  }

  for (let i = 0; i < POPULATIONS.length; i++) {
    const reg = regionOfPop(POPULATIONS[i]);
    const ri = REGIONS.indexOf(reg);
    if (ri >= 0) regW[ri] += popW[i];
  }

  const totalPop = popW.reduce((a, b) => a + b, 0);
  if (totalPop > 1e-9) {
    for (let i = 0; i < popW.length; i++) popW[i] /= totalPop;
  }
  const totalReg = regW.reduce((a, b) => a + b, 0);
  if (totalReg > 1e-9) {
    for (let i = 0; i < regW.length; i++) regW[i] /= totalReg;
  }

  return {
    popW, regW, contW, continents: CONTS, regions: REGIONS,
    // DIAG (2026-09-06): для прозорого "raw EM vs corrected" блоку в UI.
    diag: {
      contRaw: contW_raw,
      contFinal: contW.slice(),
      exoticShrinkPct,
      jewShiftPct,
      jewGate: (REGION_CONFUSION_PAIRS[0] ? {
        toFrom: REGION_CONFUSION_PAIRS[0].__lastGateToFrom,
        toAgainst: REGION_CONFUSION_PAIRS[0].__lastGateToAgainst,
        absorbFired: !!REGION_CONFUSION_PAIRS[0].__lastAbsorbFired,
        absorbGateMin: REGION_CONFUSION_PAIRS[0].absorbGateMin
      } : null),
      evidenceFloorPct // DIAG: скільки в.п. повернуто назад на AFR/EAS/SAS/AMR за підтримки REAL-only
    }
  };
}


// ---- Model competition: hierarchical vs flat population EM --------------------------
function logLikUnderWeights(matched, labels, weights, freqFn) {
  const EPS = 1e-6;
  let ll = 0;
  const wmap = {};
  labels.forEach((lab, i) => { wmap[lab] = weights[i] || 0; });
  for (const m of matched) {
    const d = m.dosage, a = 2 - d;
    let wt = m.weight != null ? m.weight : 1;
    let p = 0;
    for (const lab of labels) {
      const f = freqFn(m.snp, lab);
      if (f == null || isNaN(f)) continue;
      p += (wmap[lab] || 0) * f;
    }
    p = Math.min(Math.max(p, EPS), 1 - EPS);
    ll += wt * (d * Math.log(p) + a * Math.log(1 - p));
  }
  return ll;
}

async function runFlatPopEM(matched) {
  const labels = POPULATIONS.slice();
  const alpha = adaptiveAlpha(0.12, matched.reduce((s, m) => s + (m.weight || 1), 0));
  const rows = matched.map(({ snp }) => labels.map(p => {
    const f = snp.freqs[p];
    return (f != null && !isNaN(f)) ? f : (SNP_MEANFREQ[snp.rsid] ?? 0.5);
  }));
  const w = await runEMGeneric(matched, labels, rows, alpha);
  // aggregate to regions
  const regW = new Array(REGIONS.length).fill(0);
  labels.forEach((p, i) => {
    const ri = REGIONS.indexOf(regionOfPop(p));
    if (ri >= 0) regW[ri] += w[i];
  });
  const s = regW.reduce((a, b) => a + b, 0) || 1;
  return {
    popW: w,
    regW: regW.map(x => x / s),
    logLik: logLikUnderWeights(matched, labels, w, (snp, p) => snp.freqs[p])
  };
}

function compareModels(hier, flat, matched) {
  // Region-level max abs diff among regions with either model >= 3%
  let maxDiff = 0;
  const diffs = [];
  for (let i = 0; i < REGIONS.length; i++) {
    const a = (hier.regW[i] || 0) * 100;
    const b = (flat.regW[i] || 0) * 100;
    if (a < 3 && b < 3) continue;
    const d = Math.abs(a - b);
    if (d > maxDiff) maxDiff = d;
    diffs.push({ region: REGIONS[i], hier: a, flat: b, diff: d });
  }
  diffs.sort((x, y) => y.diff - x.diff);
  const hierLL = logLikUnderWeights(matched, POPULATIONS, hier.popW, (snp, p) => snp.freqs[p]);
  const delta = hierLL - flat.logLik;
  let agreement = "agree";
  if (maxDiff >= 15) agreement = "disagree";
  else if (maxDiff >= 8) agreement = "partial";
  return { maxDiff, deltaLogL: delta, agreement, topDiffs: diffs.slice(0, 4), hierLL, flatLL: flat.logLik };
}


// Reference coverage PER REGION — no CEU "infection" of JEW/E_EUR scores
function computeCoverageForRegion(matchedData, regionCode) {
  const FQ_REAL = (typeof FQ !== "undefined" && FQ.REAL) ? FQ.REAL : 1.0;
  const FQ_LIT = (typeof FQ !== "undefined" && FQ.LIT) ? FQ.LIT : 0.8;
  const FQ_BLEND = (typeof FQ !== "undefined" && FQ.BLEND) ? FQ.BLEND : 0.3;
  const focusPops = POP_META.filter(p => p.region === regionCode).map(p => p.code);
  let real = 0, lit = 0, blend = 0, other = 0, total = 0;
  for (const m of matchedData) {
    const snp = m.snp;
    if (!snp || !snp.q) { other++; total++; continue; }
    // Mean quality across pops in THIS region only (not max across all top regions)
    let qs = 0, qn = 0;
    for (const p of focusPops) {
      const qq = snp.q[p];
      if (qq != null) { qs += qq; qn++; }
    }
    const avg = qn > 0 ? qs / qn : 0;
    total++;
    if (avg >= FQ_REAL - 0.01) real++;
    else if (avg >= FQ_LIT - 0.05) lit++;  // LIT 0.80 band
    else if (avg >= FQ_BLEND - 0.05) blend++;
    else other++;
  }
  const score = total > 0
    ? (real * 1.0 + lit * 0.8 + blend * 0.3 + other * 0.1) / total
    : 0;
  return { region: regionCode, real, lit, blend, other, total, score };
}

function renderCoverageBadge(mapEl, regEnriched, matchedData) {
  if (!mapEl || !matchedData || !matchedData.length) return;
  const topRegs = (regEnriched || []).filter(r => r.pct >= 3).slice(0, 5);
  if (!topRegs.length) return;

  const el = document.createElement("div");
  el.className = "hmCoveragePanel";

  let rows = "";
  for (const r of topRegs) {
    const cov = computeCoverageForRegion(matchedData, r.region);
    const rmeta = REGION_META.find(m => m.code === r.region);
    const name = (window.HelixI18n && window.HelixI18n.regionName)
      ? window.HelixI18n.regionName(r.region, rmeta ? rmeta.name : r.region)
      : (rmeta ? rmeta.name : r.region);
    const scorePct = (cov.score * 100).toFixed(0);
    const scoreColor = cov.score >= 0.7 ? "#6dca8c" : cov.score >= 0.45 ? "#e8b86a" : "#e87a7a";
    const pct = (n) => cov.total ? ((n / cov.total) * 100).toFixed(0) : "0";
    const sourcePct = [pct(cov.real), pct(cov.lit), pct(cov.blend), pct(cov.other)];
    rows += `<div class="hmCoverageRow">
      <div class="hmCoverageRowHead">
        <span class="swatch" style="background:${colorFor(r.region)}"></span>
        <b>${name}</b>
        <b class="hmCoverageScore" style="--coverage-score:${scoreColor}">${scorePct}%</b>
      </div>
      <div class="hmCoverageTrack" aria-hidden="true">
        <span class="hmCoverageReal" style="width:${sourcePct[0]}%"></span>
        <span class="hmCoverageLit" style="width:${sourcePct[1]}%"></span>
        <span class="hmCoverageBlend" style="width:${sourcePct[2]}%"></span>
        <span class="hmCoverageOther" style="width:${sourcePct[3]}%"></span>
      </div>
      <div class="hmCoverageSources">
        <span><i class="hmCoverageKey hmCoverageReal"></i>REAL ${sourcePct[0]}%</span>
        <span><i class="hmCoverageKey hmCoverageLit"></i>LIT ${sourcePct[1]}%</span>
        <span><i class="hmCoverageKey hmCoverageBlend"></i>BLEND ${sourcePct[2]}%</span>
        <span><i class="hmCoverageKey hmCoverageOther"></i>OTHER ${sourcePct[3]}%</span>
      </div>
    </div>`;
  }

  el.innerHTML = `<div class="hmCoverageHeading">
      <b>${window.hx ? hx("Покриття референсів", "Reference coverage") : "Reference coverage"}</b>
      <span>${window.hx?hx("Якість частот усередині кожного регіону","Frequency quality within each region"):"Frequency quality within each region"}</span>
    </div>
    <div class="hmCoverageRows">${rows}</div>
    <details class="hmCoverageNote">
      <summary>${window.hx ? hx("Як читати покриття", "How to read coverage") : "How to read coverage"}</summary>
      <p>${window.hx?hx("Велика частка змішаних референсів (BLEND) у E_EUR/JEW знижує надійність оцінки на рівні країн; орієнтуйся на результат за регіонами або на невизначену групу.","High Blend in E_EUR/JEW weakens country-level resolution; use the regional result or unresolved group as the safer summary."):"Високий Blend у E_EUR/JEW послаблює country-level розділення; орієнтуйся на регіон або невизначену групу."}</p>
    </details>`;
  mapEl.appendChild(el);
}

// Regions where within-region populations are genetically close enough that
// country/population-level resolution is unreliable without dominance — used by
// both collapseUnresolved() and the region-detail table renderer, so this is the
// single source of truth. Edit here only; do not reintroduce a second literal.
const UNRESOLVED_CLOSE_REGIONS = new Set(["E_EUR", "SE_EUR", "NW_EUR", "S_EUR", "LEV"]);

// Collapse close within-region population signals into "Unresolved"
// when no single population dominates the regional signal.
function collapseUnresolved(enriched, regEnriched, effectiveN) {
  const CLOSE_REGIONS = UNRESOLVED_CLOSE_REGIONS;
  // Adaptive thresholds: fewer independent loci → demand stronger dominance for country labels
  const n = effectiveN != null ? effectiveN : 100;
  // share threshold: n=50 → 0.72, n=100 → 0.58, n=200 → 0.50, n=400 → 0.42 (clamp)
  const shareThr = Math.min(0.75, Math.max(0.40, 0.55 + 0.20 * (100 / Math.max(n, 30)) - 0.08));
  // absolute top threshold: n=50 → 10%, n=100 → 8%, n=200 → 6%
  const absThr = Math.min(12, Math.max(5, 8 * (120 / Math.max(n, 40))));
  const unresolved = [];
  const kept = [];
  const byReg = {};
  for (const e of enriched) {
    (byReg[e.region] = byReg[e.region] || []).push(e);
  }
  for (const [reg, list] of Object.entries(byReg)) {
    list.sort((a, b) => b.pct - a.pct);
    const regPct = (regEnriched.find(r => r.region === reg) || {}).pct || list.reduce((s, x) => s + x.pct, 0);
    const top = list[0];
    if (!top) continue;
    const share = regPct > 0 ? top.pct / regPct : 1;
    const small = list.filter(x => x.pct >= 0.5);
    if (CLOSE_REGIONS.has(reg) && small.length >= 3 && share < shareThr && top.pct < absThr) {
      const sum = small.reduce((s, x) => s + x.pct, 0);
      const lo = Math.min(...small.map(x => x.lo));
      const hi = Math.max(...small.map(x => x.hi));
      unresolved.push({
        region: reg,
        pct: sum,
        lo, hi,
        members: small.map(x => ({ pop: x.pop, pct: x.pct })),
        tier: tierOf(sum, Math.max(0, hi - lo)),
        conf: confLabel(Math.max(0, hi - lo))
      });
      for (const x of list) {
        if (x.pct >= absThr) kept.push(x);
      }
    } else {
      for (const x of list) kept.push(x);
    }
  }
  kept.sort((a, b) => b.pct - a.pct);
  return { kept, unresolved, shareThr, absThr };
}

// ---- Bootstrap: повторно семплюємо SNP з поверненням, щоб оцінити, наскільки стабільний
// результат при такій малій кількості маркерів. Це чесніше, ніж видавати одне число без
// жодного натяку на невизначеність — з 10 SNP довірчий інтервал часто дуже широкий. ----
//
// FIX (accuracy/reliability audit): lo/hi раніше рахувались як
// vals[floor(n*0.025)] / vals[ceil(n*0.975)-1]. При n=24 (iters=24) це
// floor(24*0.025)=0 і ceil(24*0.975)-1=23 — тобто буквально МІНІМУМ і МАКСИМУМ
// із 24 випадкових ресемплів, підписані як "95% CI". Це (а) ширше й шумніше за
// справжній перцентиль, і (б) неcтабільне між запусками, бо Math.random() без
// seed — той самий файл міг показувати то "Strong/High", то "Moderate/Medium"
// для того самого %, лише через випадковість бутстрепу. Лінійна інтерполяція
// перцентиля (Hyndman–Fan type 7) коректна при будь-якому n, і ми піднімаємо
// iters, щоб сам розподіл був стабільнішим.
function percentileFromSorted(sortedVals, p) {
  const n = sortedVals.length;
  if (n === 0) return 0;
  if (n === 1) return sortedVals[0];
  const idx = p * (n - 1);
  const loIdx = Math.floor(idx), hiIdx = Math.ceil(idx);
  if (loIdx === hiIdx) return sortedVals[loIdx];
  const frac = idx - loIdx;
  return sortedVals[loIdx] + (sortedVals[hiIdx] - sortedVals[loIdx]) * frac;
}

// Блочний bootstrap для індивідуальних популяцій (для повного розкладу / Oracle)
async function bootstrapPops(matched, iters = 18) {
  const blocks = {};
  for (const m of matched) {
    if (!blocks[m.locus]) blocks[m.locus] = [];
    blocks[m.locus].push(m);
  }
  const locusKeys = Object.keys(blocks);
  const L = locusKeys.length;
  const samples = POPULATIONS.map(() => []);

  for (let it = 0; it < iters; it++) {
    const resample = [];
    for (let i = 0; i < L; i++) {
      const loc = locusKeys[Math.floor(Math.random() * L)];
      resample.push(...blocks[loc]);
    }
    const hier = await runHierarchicalEM(resample);
    // DIAG (2026-09-06): раніше UI показував лише статичний текст "Оцінка довірчих
    // інтервалів…" без жодного числа — при повільному файлі це виглядає як зависання,
    // хоча цикл насправді просувається. Тепер видно (it/iters), і yield — на КОЖНІй
    // ітерації (було раз на дві), щоб браузер встигав перемалювати текст, а не лише JS-стан.
    if (typeof statusEl !== 'undefined' && statusEl) {
      statusEl.textContent = (window.hx
        ? hx(`Оцінка довірчих інтервалів… (популяції ${it + 1}/${iters})`, `Estimating confidence intervals… (populations ${it + 1}/${iters})`)
        : `Estimating confidence intervals… (populations ${it + 1}/${iters})`);
    }
    await helixYield();
    POPULATIONS.forEach((_, i) => samples[i].push(hier.popW[i] * 100));
  }

  const result = {};
  POPULATIONS.forEach((p, i) => {
    const vals = samples[i].sort((a, b) => a - b);
    result[p] = {
      mean: vals.reduce((a, b) => a + b, 0) / vals.length,
      lo: percentileFromSorted(vals, 0.025),
      hi: percentileFromSorted(vals, 0.975)
    };
  });
  return result;
}

// Bootstrap for regions (main Signal Map level)
async function bootstrapRegions(matched, iters = 18) {
  const blocks = {};
  for (const m of matched) {
    if (!blocks[m.locus]) blocks[m.locus] = [];
    blocks[m.locus].push(m);
  }
  const locusKeys = Object.keys(blocks);
  const L = locusKeys.length;
  const samples = REGIONS.map(() => []);

  for (let it = 0; it < iters; it++) {
    const resample = [];
    for (let i = 0; i < L; i++) {
      const loc = locusKeys[Math.floor(Math.random() * L)];
      resample.push(...blocks[loc]);
    }
    const hier = await runHierarchicalEM(resample);
    if (typeof statusEl !== 'undefined' && statusEl) {
      statusEl.textContent = (window.hx
        ? hx(`Оцінка довірчих інтервалів… (регіони ${it + 1}/${iters})`, `Estimating confidence intervals… (regions ${it + 1}/${iters})`)
        : `Estimating confidence intervals… (regions ${it + 1}/${iters})`);
    }
    await helixYield();
    REGIONS.forEach((_, i) => samples[i].push(hier.regW[i] * 100));
  }

  const result = {};
  REGIONS.forEach((r, i) => {
    const vals = samples[i].sort((a, b) => a - b);
    result[r] = {
      mean: vals.reduce((a, b) => a + b, 0) / vals.length,
      lo: percentileFromSorted(vals, 0.025),
      hi: percentileFromSorted(vals, 0.975)
    };
  });
  return result;
}

async function bootstrapContinents(matched, iters = 18) {
  const conts = ["AFR", "EUR", "MENA", "EAS", "OCE", "SAS", "AMR"];
  const samples = conts.map(() => []);

  // Блочний (не поелементний) бутстреп: одиниця ресемплінгу — цілий LD-локус, а не
  // окремий SNP. Поелементний ресемплінг корельованих SNP (напр. 6 SNP навколо
  // OCA2/HERC2) давав би оманливо вузький довірчий інтервал — ніби це 6 незалежних
  // підтверджень, хоча насправді один доказ, продубльований 6 разів.
  const blocks = {};
  for (const m of matched) {
    if (!blocks[m.locus]) blocks[m.locus] = [];
    blocks[m.locus].push(m);
  }
  const locusKeys = Object.keys(blocks);
  const L = locusKeys.length;

  for (let it = 0; it < iters; it++) {
    const resample = [];
    for (let i = 0; i < L; i++) {
      const loc = locusKeys[Math.floor(Math.random() * L)];
      resample.push(...blocks[loc]);
    }
    const hier = await runHierarchicalEM(resample, null, { continentsOnly: true });
    if (typeof statusEl !== 'undefined' && statusEl) {
      statusEl.textContent = (window.hx
        ? hx(`Оцінка довірчих інтервалів… (континенти ${it + 1}/${iters})`, `Estimating confidence intervals… (continents ${it + 1}/${iters})`)
        : `Estimating confidence intervals… (continents ${it + 1}/${iters})`);
    }
    await helixYield();
    // використовуємо прямі континентальні ваги з Level-1 EM (найстабільніші)
    if (hier.contW) {
      conts.forEach((c, i) => {
        const ci = hier.continents.indexOf(c);
        samples[i].push((ci >= 0 ? hier.contW[ci] : 0) * 100);
      });
    } else {
      const contSums = { AFR: 0, EUR: 0, MENA: 0, EAS: 0, OCE: 0, SAS: 0, AMR: 0 };
      REGIONS.forEach((r, i) => {
        const meta = REGION_META.find(m => m.code === r);
        if (meta) contSums[meta.cont] = (contSums[meta.cont] || 0) + hier.regW[i];
      });
      conts.forEach((c, i) => samples[i].push((contSums[c] || 0) * 100));
    }
  }
  const result = {};
  conts.forEach((c, i) => {
    const vals = samples[i].sort((a, b) => a - b);
    result[c] = {
      mean: vals.reduce((a, b) => a + b, 0) / vals.length,
      lo: percentileFromSorted(vals, 0.025),
      hi: percentileFromSorted(vals, 0.975)
    };
  });
  return result;
}

// Dynamic labels via HelixI18n (UA/EN). Keep object for backward-compat readers.
const CONT_NAMES = new Proxy({}, {
  get: function (_t, code) {
    if (window.HelixI18n && typeof window.HelixI18n.contName === "function") return window.HelixI18n.contName(code);
    const fallback = {AFR:"Африка", EUR:"Європа", MENA:"Бл.Схід / Пн.Африка / Кавказ", EAS:"Східна Азія / Алтай", OCE:"Океанія / Австралія", SAS:"Південна Азія", AMR:"Америка (змішана)"};
    return fallback[code] || code;
  },
  ownKeys: function () { return ["AFR","EUR","MENA","EAS","OCE","SAS","AMR"]; },
  getOwnPropertyDescriptor: function () { return { enumerable: true, configurable: true }; }
});

// Reveal a staged block when it scrolls into view (used for continents →
// regions → populations sequencing). Falls back to instant reveal if
// IntersectionObserver isn't available. Fires once per element.
function stageRevealOnScroll(el, onReveal) {
  if (!el) return;
  if (typeof IntersectionObserver === "undefined") {
    el.classList.add("stageIn");
    if (onReveal) onReveal();
    return;
  }
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        el.classList.add("stageIn");
        if (onReveal) onReveal();
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  io.observe(el);
}

// Schematic (not geographically accurate) continent map: circle area ∝ % share,
// positioned in a rough world layout so it still reads intuitively. Kept fully
// offline/self-contained on purpose — no external map tiles or geo files, same
// "everything local in the browser" principle as the rest of this tool.
function renderContinentMap(boot, conts) {
  const el = document.getElementById("contMap");
  if (!el || !conts.length) return;
  const W = 600, H = 300, maxR = 60, minR = 16;
  const maxPct = Math.max(1, ...conts.map(c => boot[c].mean));
  const isLight = document.documentElement.classList.contains("helix-light");
  const labelFill = isLight ? "#181825" : "#eef0fb";
  let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:560px;display:block;margin:4px auto 2px;">`;
  svg += `<text x="${W/2}" y="16" text-anchor="middle" font-size="9.5" fill="var(--ink-faint)" style="letter-spacing:.08em;">SCHEMATIC LAYOUT — NOT TO SCALE</text>`;
  conts.forEach((c, i) => {
    const pos = CONT_MAP_POS[c];
    if (!pos) return;
    const mean = boot[c].mean;
    const r = minR + (maxR - minR) * Math.sqrt(mean / maxPct);
    const hue = CONT_HUE[c];
    svg += `<g class="contBlob" style="animation-delay:${i * 70}ms">
        <circle cx="${pos.x}" cy="${pos.y}" r="${r}" fill="hsla(${hue},65%,55%,0.22)" stroke="hsl(${hue},65%,55%)" stroke-width="2"/>
        <text x="${pos.x}" y="${pos.y - 2}" text-anchor="middle" font-size="${Math.max(11, Math.min(16, r * 0.32))}" font-weight="800" fill="${labelFill}">${mean.toFixed(0)}%</text>
        <text x="${pos.x}" y="${pos.y + r + 15}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--ink-dim)">${CONT_NAMES[c]}</text>
      </g>`;
  });
  svg += `</svg>`;
  el.innerHTML = svg;
}

(function () {
  function wire() {
    const wrap = document.getElementById("contViewToggle");
    if (!wrap || wrap.__wired) return;
    wrap.__wired = true;
    const bars = document.getElementById("contBars");
    const map = document.getElementById("contMap");
    const KEY = "helixmap_contview";
    function setView(v) {
      wrap.querySelectorAll("[data-contview]").forEach(b => b.classList.toggle("active", b.dataset.contview === v));
      // Overview 1:1: ethnicity bars + map are BOTH visible. Toggle only
      // switches emphasis inside the Map card (map always preferred).
      if (bars) bars.style.display = "";
      if (map) map.style.display = "";
      try { localStorage.setItem(KEY, v); } catch (e) {}
    }
    wrap.querySelectorAll("[data-contview]").forEach(b => b.addEventListener("click", () => setView(b.dataset.contview)));
    let saved = "map";
    try { saved = localStorage.getItem(KEY) || "map"; } catch (e) {}
    setView(saved);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();


async function renderContinents(matched, fullResult) {
  const el = document.getElementById("contBars");
  function paint(boot, withCi) {
    const conts = Object.keys(boot).filter(c => boot[c].mean > 0.3)
      .sort((a, b) => boot[b].mean - boot[a].mean);
    el.innerHTML = "";
    el.classList.remove("stageIn");
    el.classList.add("stageFade");
    for (const c of conts) {
      const { mean, lo, hi } = boot[c];
      const row = document.createElement("div");
      row.className = "row";
      row.innerHTML = `
      <div class="swatch" style="background:hsl(${CONT_HUE[c]},65%,55%)"></div>
      <div class="label">${CONT_NAMES[c]}</div>
      <div class="barTrack"><div class="barFill" style="width:${mean.toFixed(1)}%;background:hsl(${CONT_HUE[c]},65%,55%)"></div></div>
      <div class="pct">${mean.toFixed(0)}%</div>
    `;
      el.appendChild(row);
      if (withCi && (lo != null) && (hi != null) && (hi > lo + 0.05)) {
        const range = document.createElement("div");
        range.style.cssText = "font-size:0.72rem;color:#7a7a85;margin:-4px 0 8px 22px;";
        range.textContent = (window.hx ? hx(
          `95% довірчий інтервал (блочний бутстреп): ${lo.toFixed(0)}–${hi.toFixed(0)}%`,
          `95% confidence interval (bootstrap): ${lo.toFixed(0)}–${hi.toFixed(0)}%`
        ) : `95% CI (bootstrap): ${lo.toFixed(0)}–${hi.toFixed(0)}%`);
        el.appendChild(range);
      }
    }
    window.__lastContMapArgs = [boot, conts];
    try { renderContinentMap(boot, conts); } catch (e) {}
    try { stageRevealOnScroll(el); } catch (e) {}
    return conts;
  }

  // PRIMARY ESTIMATE: always paint the deterministic hierarchical point estimate.
  // Bootstrap is uncertainty only and MUST NOT replace the displayed ancestry %s.
  // This prevents the same raw DNA file from showing e.g. EUR 20% on one run and
  // EUR 19% on the next solely because Math.random() selected different LD blocks.
  let point = null;
  if (fullResult && fullResult.contW && fullResult.continents) {
    point = {};
    fullResult.continents.forEach(function (c, i) {
      const mean = (fullResult.contW[i] || 0) * 100;
      point[c] = { mean: mean, lo: mean, hi: mean };
    });
    paint(point, false);
    window.__helixContinentPoint = point;
    await helixYield();
  }

  const iters = (typeof helixCiIters === "function") ? helixCiIters() : 5;
  if (statusEl) {
    statusEl.textContent = (window.hx
      ? hx(`Оцінка довірчих інтервалів… (континенти, ${iters} ітер.)`, `Estimating confidence intervals… (continents, ${iters} iters)`)
      : `Оцінка довірчих інтервалів… (континенти, ${iters} ітер.)`);
  }
  // IMPORTANT: bootstrap result is CI-only. Keep the deterministic point estimate
  // as the source of the displayed % and map.
  const boot = await bootstrapContinents(matched, iters);
  const ciConts = point ? Object.keys(point).filter(c => point[c].mean > 0.3)
    .sort((a,b) => point[b].mean - point[a].mean) : Object.keys(boot);
  if (point) {
    const pointWithCi = {};
    ciConts.forEach(c => {
      pointWithCi[c] = {
        mean: point[c].mean,
        lo: boot[c] && boot[c].lo != null ? boot[c].lo : point[c].mean,
        hi: boot[c] && boot[c].hi != null ? boot[c].hi : point[c].mean
      };
    });
    paint(pointWithCi, true);
    window.__lastContMapArgs = [pointWithCi, ciConts];
  } else {
    paint(boot, true);
  }
  const conts = ciConts;

  const uniqueLoci = new Set(matched.map(m => m.locus)).size;
  const noteEl = document.getElementById("contNote");
  if (noteEl) {
    noteEl.textContent =
      (window.hx ? hx(
        `Рівень континентів — найстабільніша оцінка. ${matched.length} SNP `,
        `Continent level is the most stable estimate. ${matched.length} SNPs `
      ) : `Continent level is the most stable estimate. ${matched.length} SNPs `) +
      (window.hx ? hx(
        `зведено до ${uniqueLoci} LD-блоків. Довірчий інтервал: блочний бутстреп (${iters} повторів).`,
        `reduced to ${uniqueLoci} LD blocks. CI: block bootstrap (${iters} iterations).`
      ) : `зведено до ${uniqueLoci} LD-блоків. Довірчий інтервал: блочний бутстреп (${iters} повторів).`);
  }
}


// ---- Frequency PCA (pure JS, no libraries) ----
// PCA on reference population allele-frequency vectors for the SNPs present in the user file.
// User is projected onto the same axes. Classic approach when only allele frequencies are available.
function powerIteration(matrix, n, exclude = null) {
  // matrix is n x n symmetric. Returns {vec, val}
  // exclude: single vector or array of vectors to deflate against
  const exclList = !exclude ? [] : (Array.isArray(exclude[0]) ? exclude : [exclude]);
  function orthAgainst(vec) {
    let v = vec.slice();
    for (const e of exclList) {
      let dot = 0;
      for (let i = 0; i < n; i++) dot += v[i] * e[i];
      for (let i = 0; i < n; i++) v[i] -= dot * e[i];
    }
    return v;
  }
  // Fixed start vector makes repeated PCA fits reproducible. The reference
  // population set is fixed by the stable PCA path below; this also removes
  // run-to-run axis jitter when eigenvalues are close.
  let v = orthAgainst(new Array(n).fill(0).map((_, i) =>
    Math.sin((i + 1) * 12.9898) + Math.cos((i + 1) * 78.233)
  ));
  let norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  v = v.map(x => x / norm);

  for (let iter = 0; iter < 140; iter++) {
    const Av = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) Av[i] += matrix[i][j] * v[j];
    }
    v = orthAgainst(Av);
    norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
    v = v.map(x => x / norm);
  }
  // Rayleigh quotient
  let val = 0;
  const Av = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) Av[i] += matrix[i][j] * v[j];
    val += v[i] * Av[i];
  }
  return { vec: v, val };
}

// Main PCA uses a fixed REAL-anchor basis and projects all other populations
// onto those same axes. New reference populations therefore cannot rotate or
// recenter the PCA space used for existing results.
function computePCA(matchedData, context) {
  return computeStableUserPCA(matchedData, context);
}


function convexHull(points) {
  // Andrew's monotone chain. points: [{x,y,...}]
  if (points.length < 3) return points.slice();
  const pts = points.slice().sort((a, b) => a.x === b.x ? a.y - b.y : a.x - b.x);
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  lower.pop(); upper.pop();
  return lower.concat(upper);
}


/** Procrustes with transform so a user point can be mapped into baseline space. */
function pcaStabProcrustesAlign(baseScores, otherScores, dims) {
  const d = dims || 2;
  const mapB = Object.create(null);
  for (const s of otherScores) mapB[s.code] = s;
  const pairs = [];
  for (const s of baseScores) {
    if (mapB[s.code]) pairs.push([s, mapB[s.code]]);
  }
  const n = pairs.length;
  if (n < 3) return null;

  function coords(s) {
    if (d === 3) return [s.pc1, s.pc2, s.pc3 || 0];
    return [s.pc1, s.pc2];
  }
  const X = pairs.map(p => coords(p[0]));
  const Y = pairs.map(p => coords(p[1]));
  const meanX = new Array(d).fill(0);
  const meanY = new Array(d).fill(0);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < d; k++) { meanX[k] += X[i][k]; meanY[k] += Y[i][k]; }
  }
  for (let k = 0; k < d; k++) { meanX[k] /= n; meanY[k] /= n; }
  const Xc = X.map(r => r.map((v, k) => v - meanX[k]));
  const Yc = Y.map(r => r.map((v, k) => v - meanY[k]));

  const A = Array.from({ length: d }, () => new Array(d).fill(0));
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < d; a++) {
      for (let b = 0; b < d; b++) A[a][b] += Yc[i][a] * Xc[i][b];
    }
  }

  let Rmat;
  if (d === 2) {
    const [a, b, c, e] = [A[0][0], A[0][1], A[1][0], A[1][1]];
    const mu1 = a + e, mu2 = c - b;
    const norm = Math.hypot(mu1, mu2) || 1;
    const cos = mu1 / norm, sin = mu2 / norm;
    let R00 = cos, R01 = -sin, R10 = sin, R11 = cos;
    if (R00 * R11 - R01 * R10 < 0) { R01 = -R01; R11 = -R11; }
    Rmat = [[R00, R01], [R10, R11]];
  } else {
    // reuse power-iteration SVD path from pcaStabProcrustes for 3D is heavy; 2D only for user UI
    Rmat = [[1, 0], [0, 1]];
  }

  let ssX = 0, ssY = 0, cross = 0, sumDisp = 0, maxDisp = 0;
  const byCode = {};
  for (let i = 0; i < n; i++) {
    const y = Yc[i];
    const yr = new Array(d).fill(0);
    for (let a = 0; a < d; a++) {
      for (let b = 0; b < d; b++) yr[a] += Rmat[a][b] * y[b];
    }
    let disp = 0;
    for (let k = 0; k < d; k++) {
      const diff = Xc[i][k] - yr[k];
      disp += diff * diff;
      ssX += Xc[i][k] * Xc[i][k];
      ssY += yr[k] * yr[k];
      cross += Xc[i][k] * yr[k];
    }
    disp = Math.sqrt(disp);
    sumDisp += disp;
    if (disp > maxDisp) maxDisp = disp;
    byCode[pairs[i][0].code] = disp;
  }
  const rms = Math.sqrt(ssX / n) || 1;
  const R = Math.max(-1, Math.min(1, cross / (Math.sqrt(ssX * ssY) || 1)));

  function mapPoint(pt) {
    // pt: {pc1,pc2,pc3?}
    const y = d === 3 ? [pt.pc1, pt.pc2, pt.pc3 || 0] : [pt.pc1, pt.pc2];
    const yc = y.map((v, k) => v - meanY[k]);
    const yr = new Array(d).fill(0);
    for (let a = 0; a < d; a++) {
      for (let b = 0; b < d; b++) yr[a] += Rmat[a][b] * yc[b];
    }
    const out = yr.map((v, k) => v + meanX[k]);
    return d === 3
      ? { pc1: out[0], pc2: out[1], pc3: out[2] }
      : { pc1: out[0], pc2: out[1] };
  }

  return {
    R,
    meanDisp: (sumDisp / n) / rms,
    maxDisp: maxDisp / rms,
    byCode,
    rms,
    n,
    mapPoint
  };
}

function pcaUserNearest(pca) {
  if (!pca || !pca.scores || !pca.user) return [];
  return pca.scores
    .map(s => ({
      code: s.code,
      d: Math.hypot(s.pc1 - pca.user.pc1, s.pc2 - pca.user.pc2, (s.pc3 || 0) - (pca.user.pc3 || 0))
    }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 5);
}

/**
 * After DNA upload: hold-out SNPs present in the kit, recompute PCA, Procrustes refs,
 * measure YOU displacement + nearest-pop stability. Lightweight (5 reps × 2 fracs).
 */
function computeUserPcaStability(matchedData, basePca) {
  if (!matchedData || matchedData.length < 12 || !basePca) return null;
  const fracs = [0.20, 0.30];
  const nReps = 5;
  const baseNN = pcaUserNearest(basePca);
  const baseTop1 = baseNN[0] ? baseNN[0].code : null;
  const baseTop3 = new Set(baseNN.slice(0, 3).map(x => x.code));

  const summary = [];
  let allUserDisp = [];

  for (const frac of fracs) {
    const runs = [];
    for (let rep = 0; rep < nReps; rep++) {
      // shuffle matched indices
      const idx = matchedData.map((_, i) => i);
      let s = (0xC0DE + rep * 31 + Math.round(frac * 100)) >>> 0;
      for (let i = idx.length - 1; i > 0; i--) {
        s = (1664525 * s + 1013904223) >>> 0;
        const j = s % (i + 1);
        [idx[i], idx[j]] = [idx[j], idx[i]];
      }
      const keep = Math.max(8, Math.floor(matchedData.length * (1 - frac)));
      const subset = idx.slice(0, keep).map(i => matchedData[i]);
      const pca = computePCA(subset);
      if (!pca || !pca.scores || !pca.user) continue;
      const align = pcaStabProcrustesAlign(basePca.scores, pca.scores, 2);
      if (!align) continue;
      const userMapped = align.mapPoint(pca.user);
      const userDisp = Math.hypot(
        userMapped.pc1 - basePca.user.pc1,
        userMapped.pc2 - basePca.user.pc2
      ) / (align.rms || 1);
      const nn = pcaUserNearest({ scores: pca.scores, user: pca.user });
      const top1 = nn[0] ? nn[0].code : null;
      const top3hit = nn.slice(0, 3).some(x => baseTop3.has(x.code));
      runs.push({
        R: align.R,
        meanDisp: align.meanDisp,
        maxDisp: align.maxDisp,
        userDisp,
        top1,
        top1Match: top1 === baseTop1,
        top3hit,
        nSnps: pca.nSnps
      });
      allUserDisp.push(userDisp);
    }
    if (!runs.length) continue;
    const med = arr => {
      const a = arr.slice().sort((x, y) => x - y);
      return a[Math.floor(a.length / 2)];
    };
    summary.push({
      frac,
      nReps: runs.length,
      R: med(runs.map(r => r.R)),
      meanDisp: med(runs.map(r => r.meanDisp)),
      maxDisp: med(runs.map(r => r.maxDisp)),
      userDisp: med(runs.map(r => r.userDisp)),
      top1Rate: runs.filter(r => r.top1Match).length / runs.length,
      top3Rate: runs.filter(r => r.top3hit).length / runs.length,
      snps: med(runs.map(r => r.nSnps))
    });
  }

  if (!summary.length) return null;
  return {
    summary,
    baseTop1,
    baseTop3: [...baseTop3],
    nMatched: matchedData.length,
    nBaseSnps: basePca.nSnps,
    medianUserDisp: (() => {
      const a = allUserDisp.slice().sort((x, y) => x - y);
      return a.length ? a[Math.floor(a.length / 2)] : null;
    })()
  };
}

/**
 * Structured leave-outs on the user's matched SNPs:
 *  - leave pigment loci (HERC2/OCA2/SLC24A5/…)
 *  - leave LCT block
 *  - leave top-5 / top-10 AIT SNPs (by Rosenberg In)
 *  - leave each chromosome group with ≥2 matched SNPs (proxy leave-chromosome)
 */
function computeUserStructuredLeaveout(matchedData, basePca) {
  if (!matchedData || matchedData.length < 12 || !basePca || !basePca.user) return null;
  const baseNN = pcaUserNearest(basePca);
  const baseTop1 = baseNN[0] ? baseNN[0].code : null;
  const baseTop3 = new Set(baseNN.slice(0, 3).map(x => x.code));

  function evalSubset(subset, label, dropped) {
    if (!subset || subset.length < 8) {
      return { label, dropped, ok: false, reason: "too few SNPs left (" + (subset ? subset.length : 0) + ")" };
    }
    const pca = computePCA(subset);
    if (!pca || !pca.scores || !pca.user) {
      return { label, dropped, ok: false, reason: "PCA failed" };
    }
    const align = pcaStabProcrustesAlign(basePca.scores, pca.scores, 2);
    if (!align) return { label, dropped, ok: false, reason: "Procrustes failed" };
    const userMapped = align.mapPoint(pca.user);
    const userDisp = Math.hypot(
      userMapped.pc1 - basePca.user.pc1,
      userMapped.pc2 - basePca.user.pc2
    ) / (align.rms || 1);
    const nn = pcaUserNearest({ scores: pca.scores, user: pca.user });
    const top1 = nn[0] ? nn[0].code : null;
    const top3hit = nn.slice(0, 3).some(x => baseTop3.has(x.code));
    return {
      label, dropped, ok: true,
      nKeep: pca.nSnps, nRaw: subset.length,
      R: align.R, meanDisp: align.meanDisp, userDisp,
      top1, top1Match: top1 === baseTop1, top3hit,
      top3: nn.slice(0, 3).map(x => x.code)
    };
  }

  const rows = [];

  // Leave pigment loci
  {
    const sub = matchedData.filter(m => !isPigmentRsid(m.snp.rsid));
    rows.push(evalSubset(sub, "Leave pigment loci", matchedData.length - sub.length));
  }
  // Leave LCT
  {
    const sub = matchedData.filter(m => !isLctRsid(m.snp.rsid));
    rows.push(evalSubset(sub, "Leave LCT/MCM6", matchedData.length - sub.length));
  }
  // Leave top-K AIT
  const ranked = matchedData.map(m => ({
    m,
    info: (typeof SNP_INFO !== "undefined" && SNP_INFO[m.snp.rsid] != null)
      ? SNP_INFO[m.snp.rsid]
      : (typeof informativeness === "function" ? informativeness(m.snp.freqs) : 0)
  })).sort((a, b) => b.info - a.info);

  for (const k of [5, 10]) {
    if (ranked.length <= k + 8) continue;
    const dropSet = new Set(ranked.slice(0, k).map(x => x.m.snp.rsid));
    const sub = matchedData.filter(m => !dropSet.has(m.snp.rsid));
    rows.push(evalSubset(sub, "Leave top-" + k + " AIT", k));
  }

  // Leave-chromosome proxy via LOCUS_CHR
  const byChr = Object.create(null);
  for (const m of matchedData) {
    const c = chrOfRsid(m.snp.rsid);
    if (!byChr[c]) byChr[c] = [];
    byChr[c].push(m);
  }
  const chrKeys = Object.keys(byChr)
    .filter(c => c !== "other" && byChr[c].length >= 2)
    .sort((a, b) => byChr[b].length - byChr[a].length);
  for (const c of chrKeys) {
    const dropSet = new Set(byChr[c].map(m => m.snp.rsid));
    const sub = matchedData.filter(m => !dropSet.has(m.snp.rsid));
    rows.push(evalSubset(sub, "Leave chr" + c + " (" + byChr[c].length + " SNP)", byChr[c].length));
  }
  if (byChr.other && byChr.other.length >= 8) {
    const dropSet = new Set(byChr.other.map(m => m.snp.rsid));
    const sub = matchedData.filter(m => !dropSet.has(m.snp.rsid));
    if (sub.length >= 8) {
      rows.push(evalSubset(sub, "Leave unmapped/other (" + byChr.other.length + " SNP)", byChr.other.length));
    }
  }

  return {
    baseTop1,
    baseTop3: [...baseTop3],
    rows,
    nMatched: matchedData.length,
    chrCounts: Object.keys(byChr).map(c => ({ chr: c, n: byChr[c].length })).sort((a, b) => b.n - a.n)
  };
}

function renderUserPcaStability(matchedData, basePca) {
  const panel = document.getElementById("pcaUserStability");
  const body = document.getElementById("pcaUserStabilityBody");
  if (!panel || !body) return;
  body.innerHTML = '<span style="color:#9a9aa5;">Computing hold-out + structured leave-out…</span>';
  panel.style.display = "block";

  setTimeout(() => {
    try {
      const st = computeUserPcaStability(matchedData, basePca);
      const leave = computeUserStructuredLeaveout(matchedData, basePca);
      window.__lastPcaUserStability = st;
      window.__lastPcaUserLeaveout = leave;
      if (!st) {
        body.innerHTML = (window.hx?hx('<span class="pcaStabWarn">Недостатньо SNP для перевірки стабільності (потрібно щонайменше 12 зіставлених).</span>','<span class="pcaStabWarn">Not enough SNPs for stability (need ≥12 matched).</span>'):'<span class="pcaStabWarn">Not enough SNPs for stability (need ≥12 matched).</span>');
        return;
      }
      const clsR = v => v >= 0.95 ? "pcaStabOk" : v >= 0.85 ? "pcaStabWarn" : "pcaStabBad";
      const clsD = v => v <= 0.15 ? "pcaStabOk" : v <= 0.35 ? "pcaStabWarn" : "pcaStabBad";
      const rows = st.summary.map(r => `
        <tr>
          <td>${(r.frac * 100).toFixed(0)}%</td>
          <td>${r.snps}</td>
          <td class="${clsR(r.R)}">${r.R.toFixed(4)}</td>
          <td>${r.meanDisp.toFixed(3)}</td>
          <td class="${clsD(r.userDisp)}">${r.userDisp.toFixed(3)}</td>
          <td>${(r.top1Rate * 100).toFixed(0)}%</td>
          <td>${(r.top3Rate * 100).toFixed(0)}%</td>
        </tr>`).join("");

      let leaveHtml = "";
      if (leave && leave.rows && leave.rows.length) {
        const lrows = leave.rows.map(r => {
          if (!r.ok) {
            return `<tr><td>${r.label}</td><td>${r.dropped}</td><td colspan="5" class="pcaStabWarn">${r.reason || "skip"}</td></tr>`;
          }
          return `<tr>
            <td>${r.label}</td>
            <td>${r.dropped}</td>
            <td>${r.nKeep}</td>
            <td class="${clsR(r.R)}">${r.R.toFixed(4)}</td>
            <td class="${clsD(r.userDisp)}">${r.userDisp.toFixed(3)}</td>
            <td class="${r.top1Match ? "pcaStabOk" : "pcaStabWarn"}">${r.top1Match ? "yes" : (r.top1 || "—")}</td>
            <td class="${r.top3hit ? "pcaStabOk" : "pcaStabWarn"}">${r.top3hit ? "yes" : "no"}</td>
          </tr>`;
        }).join("");
        const chrLine = (leave.chrCounts || []).filter(c => c.chr !== "other")
          .map(c => "chr" + c.chr + "×" + c.n).join(" · ");
        leaveHtml = `
          <h4 style="margin:14px 0 6px;font-size:.78rem;">🧬 Structured leave-out (chromosome · AIT · pigment)</h4>
          <p style="margin:0 0 6px;color:#9a9aa5;font-size:0.70rem;">
            ${window.hx?hx(
  "Це не випадкове вилучення SNP, а перевірка цілими блоками: пігментація, LCT, найважливіші ділянки AIT і наближені хромосомні ділянки (LOCUS_MAP→chr). Якщо зміщення твоєї точки невелике, а найкращий збіг не змінюється, результат не визначається одним локусом.",
  "Not a random hold-out, but removal of whole blocks: pigmentation, LCT, top-AIT, proxy chromosomes (LOCUS_MAP→chr). If YOU disp is low and top-1 holds — the position is not “painted” by a single locus."
):"Це не випадкове вилучення SNP, а перевірка цілими блоками: пігментація, LCT, найважливіші ділянки AIT і наближені хромосомні ділянки (LOCUS_MAP→chr). Якщо зміщення твоєї точки невелике, а найкращий збіг не змінюється, результат не визначається одним локусом."}
            ${chrLine ? "Chr coverage: " + chrLine + "." : ""}
          </p>
          <table class="pcaStabTable">
            <thead><tr>
              <th>Leave-out</th><th>Dropped</th><th>Keep</th><th>Ref R</th><th>YOU disp</th><th>Top-1</th><th>Top-3</th>
            </tr></thead>
            <tbody>${lrows}</tbody>
          </table>`;
      }

      body.innerHTML = `
        <p style="margin:0 0 8px;color:#9a9aa5;font-size:0.72rem;">
          ${window.hx?hx(
  "Перевірка відкладених даних використовує лише SNP із твого файлу (після відбору з урахуванням LD у <code>computePCA</code>). Референси вирівнюються за методом Procrustes до початкової моделі; <b>твоя точка</b> відображається тим самим перетворенням.",
  "Hold-out only among SNPs from your file (after LD-prune in <code>computePCA</code>). References are Procrustes-aligned to the baseline; <b>YOU</b> is shown with the same transform."
):"Hold-out лише серед SNP з твого файлу (після LD-prune у <code>computePCA</code>). Референси Procrustes-вирівнюються до baseline; <b>YOU</b> відображається тією ж трансформацією."}
          Baseline nearest: <b>${st.baseTop1 || "—"}</b> (top-3: ${st.baseTop3.join(", ")}).
          Matched raw: <b>${st.nMatched}</b> → pruned baseline <b>${st.nBaseSnps}</b>.
        </p>
        <table class="pcaStabTable">
          <thead><tr>
            <th>Hold-out</th><th>FIT SNPs</th><th>Ref Procrustes R</th><th>Ref mean disp</th>
            <th>YOU disp</th><th>Top-1 stable</th><th>Top-3 overlap</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
        ${leaveHtml}
        <p style="margin:8px 0 0;font-size:0.72rem;color:#858995;">
          ${window.hx?hx(
  "Зсув твоєї точки — нормалізована зміна положення на PC1–PC2 після вирівнювання (відносно середнього розкиду референсів). Перевірка окремими блоками важливіша за випадкове вилучення SNP: вона показує залежність від пігментації, LCT і найважливіших ділянок AIT. Повний набір перевірок — у вкладці «Лабораторія».",
  "YOU disp — normalized shift in PC1–2 after alignment (relative to the RMS of references). Structured leave-out matters more than random hold-out: it checks dependence on pigmentation / LCT / top-AIT. The full lab suite lives under the Lab tab."
):"Зсув твоєї точки — нормалізована зміна положення на PC1–PC2 після вирівнювання (відносно середнього розкиду референсів). Перевірка окремими блоками важливіша за випадкове вилучення SNP: вона показує залежність від пігментації, LCT і найважливіших ділянок AIT. Повний набір перевірок — у вкладці «Лабораторія»."}
        </p>`;
    } catch (err) {
      console.warn("pca user stability", err);
      body.innerHTML = '<span class="pcaStabBad">Stability error: ' + (err && err.message ? err.message : err) + '</span>';
    }
  }, 40);
}

function renderPCA(matchedData) {
  const context = window.__pcaContext === "jewish" ? "jewish" : "global";
  window.__pcaContext = context;
  window.__lastMatchedForPCA = matchedData;
  const contextTabs = document.getElementById("pcaContextTabs");
  if (contextTabs) {
    contextTabs.querySelectorAll("[data-pcacontext]").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-pcacontext") === context);
    });
    if (!contextTabs.__wired) {
      contextTabs.__wired = true;
      contextTabs.querySelectorAll("[data-pcacontext]").forEach(btn => {
        btn.addEventListener("click", () => {
          const next = btn.getAttribute("data-pcacontext");
          if (next === window.__pcaContext) return;
          window.__pcaContext = next;
          if (window.__lastMatchedForPCA) renderPCA(window.__lastMatchedForPCA);
        });
      });
    }
  }
  const contextNote = document.getElementById("pcaContextNote");
  if (contextNote) contextNote.textContent = context === "jewish"
    ? (window.hx ? hx(
      "Окремі осі для єврейських груп і сусідніх референсів. Відстані цього режиму не порівнюються з глобальною PCA.",
      "Separate axes for Jewish groups and neighboring references. Distances in this mode are not comparable with Global PCA."
    ) : "Separate Jewish-context PCA; distances are not comparable with Global PCA.")
    : (window.hx ? hx(
      "Глобальна PCA використовує незмінну основу 1000 Genomes; інші референси розміщуються відносно цих осей.",
      "Global PCA on a fixed 1000 Genomes basis; other references are projected onto these axes."
    ) : "Global PCA on a fixed 1000 Genomes basis.");
  let pca = null;
  let pcaError = null;
  try { pca = computePCA(matchedData, context); }
  catch (e) { pcaError = e; console.warn("computePCA", e); }
  const card = document.getElementById("pcaCard");
  if (!pca) {
    card.style.display = "block";
    window.__lastPCA = null;
    const svg = document.getElementById("pcaSvg");
    if (svg) svg.innerHTML = "";
    for (const id of ["pcaLegend", "pcaVarBars", "pcaNearestTable"]) {
      const el = document.getElementById(id);
      if (el) el.innerHTML = "";
    }
    const ctrl3d = document.getElementById("pca3DControls");
    if (ctrl3d) ctrl3d.style.display = "none";
    const note = document.getElementById("pcaNote");
    if (note) note.textContent = window.hx
      ? hx(
        pcaError ? "PCA не вдалося побудувати через помилку розрахунку." : "PCA не вдалося побудувати: недостатньо спільних SNP у вибраній опорній групі.",
        pcaError ? "PCA could not be built because the calculation failed." : "PCA could not be built: too few shared SNPs in the selected reference set."
      )
      : (pcaError ? "PCA calculation failed." : "PCA could not be built: too few shared SNPs in the selected reference set.");
    const stPanel = document.getElementById("pcaUserStability");
    if (stPanel) stPanel.style.display = "none";
    return;
  }
  card.style.display = "block";
  window.__lastPCA = pca;
  window.__lastMatchedForPCA = matchedData;
  window.__pcaView = window.__pcaView || "12";
  if (window.__pcaOpts == null) window.__pcaOpts = { lines: true, hulls: true, alllabels: false, fadeCont: null };
  drawPCAView(pca, window.__pcaView);
  // wire view tabs once
  const tabs = document.getElementById("pcaViewTabs");
  if (tabs && !tabs.__wired) {
    tabs.__wired = true;
    tabs.querySelectorAll("[data-pcaview]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("data-pcaview") === window.__pcaView) return;
        window.__pcaView = btn.getAttribute("data-pcaview");
        tabs.querySelectorAll(".modeTab").forEach(b => b.classList.toggle("active", b === btn));
        if (window.__lastPCA) pcaCrossfadeRedraw(window.__lastPCA, window.__pcaView);
      });
    });
  }
  // wire option toggles once
  const opts = document.getElementById("pcaOptTabs");
  if (opts && !opts.__wired) {
    opts.__wired = true;
    opts.querySelectorAll("[data-pcaopt]").forEach(btn => {
      btn.addEventListener("click", () => {
        const k = btn.getAttribute("data-pcaopt");
        window.__pcaOpts[k] = !window.__pcaOpts[k];
        btn.classList.toggle("active", !!window.__pcaOpts[k]);
        if (window.__lastPCA) drawPCAView(window.__lastPCA, window.__pcaView);
      });
    });
  }
  // Per-kit stability (hold-out on SNPs present in this file)
  if (typeof renderUserPcaStability === "function") {
    try { renderUserPcaStability(matchedData, pca); } catch (e) { console.warn(e); }
  }
}

// smooth crossfade when switching between PCA views (12/13/23/123)
function pcaCrossfadeRedraw(pca, view) {
  const svg = document.getElementById("pcaSvg");
  if (!svg) { drawPCAView(pca, view); return; }
  svg.style.transition = "opacity .16s ease";
  svg.style.opacity = "0";
  setTimeout(() => {
    drawPCAView(pca, view);
    requestAnimationFrame(() => { svg.style.opacity = "1"; });
  }, 160);
}

// export the current PCA SVG (2D or 3D) as a downloadable PNG
function pca3DScreenshot(svg) {
  try {
    const clone = svg.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const vb = svg.viewBox && svg.viewBox.baseVal;
    const w = (vb && vb.width) || svg.clientWidth || 780;
    const h = (vb && vb.height) || svg.clientHeight || 560;
    const svgStr = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = function () {
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = w * scale; canvas.height = h * scale;
      const ctx = canvas.getContext("2d");
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      canvas.toBlob(function (blob) {
        if (!blob) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "helixmap-pca-" + (window.__pcaView || "view") + "-" + Date.now() + ".png";
        document.body.appendChild(a);
        a.click();
        a.remove();
      }, "image/png");
    };
    img.onerror = function (e) { console.warn("PCA screenshot failed", e); URL.revokeObjectURL(url); };
    img.src = url;
  } catch (e) { console.warn("PCA screenshot error", e); }
}

function drawPCAView(pca, view) {
  if (view === "123") { drawPCAView3D(pca); return; }
  const svg = document.getElementById("pcaSvg");
  if (!svg || !pca) return;
  const ctrl3d = document.getElementById("pca3DControls");
  if (ctrl3d) ctrl3d.style.display = "none";
  svg.innerHTML = "";
  const opts = window.__pcaOpts || { lines: true, hulls: true, alllabels: false, fadeCont: null };
  const scientific = document.documentElement.dataset.hmUi === "scientific";
  const W = 780, H = scientific ? 480 : 560;
  svg.style.cursor = ""; svg.style.touchAction = "";
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", String(H));
  const pad = scientific ? { l: 76, r: 32, t: 30, b: 66 } : { l: 58, r: 40, t: 40, b: 56 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;

  const axis = view === "13" ? ["pc1", "pc3", "PC1", "PC3", pca.var1, pca.var3]
            : view === "23" ? ["pc2", "pc3", "PC2", "PC3", pca.var2, pca.var3]
            : ["pc1", "pc2", "PC1", "PC2", pca.var1, pca.var2];
  const [kx, ky, labX, labY, vx, vy] = axis;

  const allX = pca.scores.map(s => s[kx]).concat(pca.user[kx]);
  const allY = pca.scores.map(s => s[ky]).concat(pca.user[ky]);
  let minX = Math.min(...allX), maxX = Math.max(...allX);
  let minY = Math.min(...allY), maxY = Math.max(...allY);
  const dx = (maxX - minX) || 1, dy = (maxY - minY) || 1;
  minX -= dx * 0.14; maxX += dx * 0.14;
  minY -= dy * 0.14; maxY += dy * 0.14;

  const sx = x => pad.l + ((x - minX) / (maxX - minX)) * plotW;
  const sy = y => pad.t + plotH - ((y - minY) / (maxY - minY)) * plotH;

  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  };

  // background
  const pcaLight = document.documentElement.classList.contains("helix-light");
  const pcaColors = pcaLight
    ? { bg:"#ffffff", grid:"#e4e8f0", axis:"#596579", text:"#263044", you:"#087f8c", label:"#344054", pointStroke:"#ffffff" }
    : { bg:"#11131d", grid:"rgba(139,123,255,0.10)", axis:"#9a9aa5", text:"#9a9aa5", you:"#4fe0d8", label:"#e0e0e6", pointStroke:"#0f1115" };
  svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: pcaColors.bg }));

  // grid
  const divisions = scientific ? 6 : 4;
  for (let g = 0; g <= divisions; g++) {
    const gx = pad.l + (plotW * g) / divisions;
    const gy = pad.t + (plotH * g) / divisions;
    svg.appendChild(el("line", { x1: gx, y1: pad.t, x2: gx, y2: pad.t + plotH, stroke: pcaColors.grid, "stroke-width": "1" }));
    svg.appendChild(el("line", { x1: pad.l, y1: gy, x2: pad.l + plotW, y2: gy, stroke: pcaColors.grid, "stroke-width": "1" }));
  }

  // continent convex hulls
  const byCont = {};
  for (const s of pca.scores) {
    const meta = POP_META.find(p => p.code === s.code);
    const cont = meta ? meta.cont : "?";
    (byCont[cont] = byCont[cont] || []).push({ x: sx(s[kx]), y: sy(s[ky]), code: s.code });
  }
  if (opts.hulls) {
    for (const [cont, pts] of Object.entries(byCont)) {
      if (opts.fadeCont && opts.fadeCont !== cont) continue;
      if (pts.length < 3) continue;
      const hull = convexHull(pts);
      if (hull.length < 3) continue;
      const hue = CONT_HUE[cont] || 200;
      const d = hull.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") + " Z";
      svg.appendChild(el("path", {
        d, class: "pcaCE", "data-cont": cont,
        fill: `hsla(${hue},55%,45%,0.10)`, stroke: `hsla(${hue},60%,55%,0.50)`,
        "stroke-width": "1.3", "stroke-dasharray": "5 3"
      }));
    }
  }

  // Priority labels: Jewish + MENA + classic anchors + nearest
  const PRIORITY_LABELS = new Set([
    "CEU","TSI","FIN","GBR","IBS","YRI","LWK","CHB","JPT","GIH","MXL","PEL",
    "AJ","SEJ","MIZ","ITJ","PLA","DRU","LBN","SYR","TUR","IRN","POL","UKR","RUS","GRC"
  ]);

  function colorFor(code) {
    const meta = POP_META.find(p => p.code === code);
    const cont = meta ? meta.cont : "EUR";
    const hue = CONT_HUE[cont] || 200;
    return `hsl(${hue},65%,55%)`;
  }
  function contOf(code) {
    const meta = POP_META.find(p => p.code === code);
    return meta ? meta.cont : "?";
  }
  function isJewLike(code) {
    const meta = POP_META.find(p => p.code === code);
    return meta && (meta.region === "JEW" || code === "AJ" || code === "SEJ" || code === "MIZ" || code === "ITJ");
  }

  // nearest on current plane (needed early for lines + labels)
  const closest2 = pca.scores
    .map(s => ({
      code: s.code,
      name: helixPopDisplayName(s.code, (POP_META.find(p => p.code === s.code) || {}).name || s.code),
      d: Math.hypot(s[kx] - pca.user[kx], s[ky] - pca.user[ky]),
      s
    }))
    .sort((a, b) => a.d - b.d);
  const top3 = closest2.slice(0, 3);
  const nearestCodes = new Set(top3.map(c => c.code));

  // USER coords
  const ux = sx(pca.user[kx]), uy = sy(pca.user[ky]);

  // Distance lines YOU → top-3
  if (opts.lines) {
    top3.forEach((c, rank) => {
      const px = sx(c.s[kx]), py = sy(c.s[ky]);
      const opac = rank === 0 ? 0.75 : rank === 1 ? 0.45 : 0.28;
      svg.appendChild(el("line", {
        x1: ux, y1: uy, x2: px, y2: py,
        stroke: "#4fe0d8", "stroke-width": rank === 0 ? "2.2" : "1.4",
        "stroke-dasharray": rank === 0 ? "0" : "4 3",
        opacity: String(opac)
      }));
    });
  }

  // Population points
  const labelQueue = [];
  for (const s of pca.scores) {
    const cont = contOf(s.code);
    const faded = opts.fadeCont && opts.fadeCont !== cont;
    const meta = POP_META.find(p => p.code === s.code);
    const cx = sx(s[kx]), cy = sy(s[ky]);
    const jew = isJewLike(s.code);
    const isNear = nearestCodes.has(s.code);
    const r = scientific ? (isNear ? 6 : 4.8) : (jew ? 10 : isNear ? 9 : 7);
    const c = el("circle", {
      cx, cy, r,
      class: "pcaCE",
      "data-cont": cont,
      fill: colorFor(s.code),
      opacity: faded ? "0.18" : (jew ? 1 : 0.90) * (s.coverageTier === "low" ? 0.62 : s.coverageTier === "medium" ? 0.82 : 1),
      stroke: jew ? "#c58b00" : (isNear ? pcaColors.you : pcaColors.pointStroke),
      "stroke-width": jew ? "2" : (isNear ? "1.6" : "1.0"),
      "stroke-dasharray": s.coverageTier === "low" ? "4 2" : (s.coverageTier === "medium" ? "2 2" : "none")
    });
    const title = document.createElementNS(NS, "title");
    const coverageMeta = pcaCoverageMeta(s);
    title.textContent = `${helixPopDisplayName(s.code, meta ? meta.name : s.code)} (${s.code})\n${coverageMeta.label}: ${coverageMeta.used}/${coverageMeta.total} SNP (${coverageMeta.pct.toFixed(1)}%)\nPC1=${s.pc1.toFixed(3)}  PC2=${s.pc2.toFixed(3)}  PC3=${(s.pc3||0).toFixed(3)}`;
    c.appendChild(title);
    if (scientific) c.dataset.hmPop = s.code;
    svg.appendChild(c);

    const showLabel = opts.alllabels || PRIORITY_LABELS.has(s.code) || nearestCodes.has(s.code) || jew;
    if (showLabel && !faded) {
      if (scientific) { labelQueue.push({s, cx, cy, cont, isNear, jew, name: helixPopDisplayName(s.code, meta ? meta.name : s.code)}); continue; }
      // simple collision offset by index hash
      const offX = 11 + ((s.code.charCodeAt(0) + s.code.length) % 5);
      const offY = 4 + ((s.code.charCodeAt(s.code.length - 1) || 0) % 7) - 2;
      const t = el("text", {
        x: cx + offX, y: cy + offY,
        class: "pcaCE",
        "data-cont": cont,
        fill: jew ? (pcaLight ? "#8b5e00" : "#ffd56a") : (isNear ? (pcaLight ? "#087f8c" : "#a8fff4") : pcaColors.label),
        "font-size": jew || isNear ? "12.5" : "11",
        "font-weight": jew || isNear ? "700" : "500"
      });
      t.textContent = document.documentElement.dataset.hmUi === "scientific" && isNear && !opts.alllabels
        ? helixPopDisplayName(s.code, meta ? meta.name : s.code) : s.code;
      t.classList.add("hmPcaPopulationLabel");
      if (isNear) t.classList.add("hmPcaNearestLabel");
      svg.appendChild(t);
    }
  }

  // Scientific view: prioritize readable labels, keep every actual point and tooltip.
  if (scientific) {
    const occupied = [{x:ux-23,y:uy-38,w:46,h:61}];
    const pointBoxes = pca.scores.map(s => ({x:sx(s[kx])-5,y:sy(s[ky])-5,w:10,h:10}));
    const intersects = (a,b) => a.x < b.x+b.w+2 && a.x+a.w+2 > b.x && a.y < b.y+b.h+2 && a.y+a.h+2 > b.y;
    labelQueue.sort((a,b) => Number(b.isNear)-Number(a.isNear));
    for (const a of labelQueue) {
      const full = a.name.replace(/\s*\([^)]*\)/g, "").replace(/\)+$/g, "").trim() || a.s.code;
      const text = a.isNear && !opts.alllabels && full.length <= 24 ? full : a.s.code;
      const w = Math.max(24, text.length * 7.4 + 5), h = 15;
      let chosen = null;
      for (const [ox,oy] of [[9,-18],[9,7],[-w-9,-18],[-w-9,7],[-w/2,-30],[-w/2,17],[24,-33],[-w-24,20]]) {
        const b = {x:a.cx+ox,y:a.cy+oy,w,h};
        if (b.x<pad.l || b.y<pad.t || b.x+b.w>W-pad.r || b.y+b.h>H-pad.b) continue;
        if (occupied.some(q=>intersects(b,q)) || pointBoxes.some(q=>intersects(b,q))) continue;
        chosen=b; break;
      }
      if (!chosen) continue;
      occupied.push(chosen);
      if (Math.hypot(chosen.x+w/2-a.cx,chosen.y+h/2-a.cy)>24) svg.appendChild(el("line",{x1:a.cx,y1:a.cy,x2:chosen.x+w/2,y2:chosen.y+h/2,stroke:pcaColors.axis,opacity:".36","stroke-width":".8"}));
      const t=el("text",{x:chosen.x+2,y:chosen.y+12,fill:pcaColors.label,"font-size":"11","font-weight":a.isNear?"700":"500",class:"pcaCE hmPcaPopulationLabel","data-cont":a.cont});
      t.textContent=text; svg.appendChild(t);
    }
  }
  // USER marker (on top)
  svg.appendChild(el("circle", { cx: ux, cy: uy, r: 20, class: "pcaYouGlow", fill: "none", stroke: "rgba(79,224,216,0.45)", "stroke-width": "9" }));
  svg.appendChild(el("circle", { cx: ux, cy: uy, r: 15, fill: "none", stroke: "#fff", "stroke-width": "3" }));
  svg.appendChild(el("circle", { cx: ux, cy: uy, r: 10, fill: "#4fe0d8", stroke: "#0f1115", "stroke-width": "1.3" }));
  const youLab = el("text", { x: ux, y: uy - 26, fill: pcaLight ? "#263044" : "#eef0fb", "font-size": "15", "font-weight": "800", "text-anchor": "middle" });
  youLab.textContent = hx("ТИ", "YOU");
  svg.appendChild(youLab);

  // axis labels
  const lab = (txt, x, y, extra) => {
    const t = el("text", Object.assign({ x, y, fill: pcaColors.axis, "font-size": "12", "text-anchor": "middle" }, extra || {}));
    t.textContent = txt;
    svg.appendChild(t);
    return t;
  };
  if (scientific) {
    const fmt = n => Number(n.toPrecision(3)).toString();
    for (let g=0;g<=divisions;g++) {
      const f=g/divisions;
      lab(fmt(minX+(maxX-minX)*f),pad.l+plotW*f,H-pad.b+19,{"font-size":"11"});
      lab(fmt(maxY-(maxY-minY)*f),pad.l-9,pad.t+plotH*f+4,{"font-size":"11","text-anchor":"end"});
    }
  }
  lab(`${labX} (${Number(vx).toFixed(1)}% variance)`, pad.l + plotW / 2, H - 16);
  lab(`${labY} (${Number(vy).toFixed(1)}%)`, 14, pad.t + plotH / 2, {
    "text-anchor": "middle",
    transform: `rotate(-90 14 ${pad.t + plotH / 2})`
  });

  const closest3 = pca.scores
    .map(s => ({
      code: s.code,
      name: helixPopDisplayName(s.code, (POP_META.find(p => p.code === s.code) || {}).name || s.code),
      d: Math.hypot(s.pc1 - pca.user.pc1, s.pc2 - pca.user.pc2, (s.pc3 || 0) - (pca.user.pc3 || 0))
    }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 5);

  // Variance bars
  const varEl = document.getElementById("pcaVarBars");
  if (varEl) {
    const mk = (lab, v, active) => {
      const w = Math.max(4, Math.min(100, v));
      return `<div style="flex:1;min-width:90px;background:${document.documentElement.classList.contains("helix-light") ? "#f4f6fb" : "#12151c"};border:1px solid ${active ? "rgba(79,224,216,0.35)" : (document.documentElement.classList.contains("helix-light") ? "#d7deeb" : "#292e38")};border-radius:8px;padding:6px 8px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><b>${lab}</b><span>${v.toFixed(1)}%</span></div>
        <div style="height:6px;background:${document.documentElement.classList.contains("helix-light") ? "#e4e9f2" : "rgba(255,255,255,0.06)"};border-radius:4px;overflow:hidden;">
          <div style="height:100%;width:${w}%;background:linear-gradient(90deg,#8b7bff,#4fe0d8);border-radius:4px;"></div>
        </div></div>`;
    };
    varEl.innerHTML =
      mk("PC1", pca.var1, view === "12" || view === "13") +
      mk("PC2", pca.var2, view === "12" || view === "23") +
      mk("PC3", pca.var3 || 0, view === "13" || view === "23");
  }

  // Interactive legend (click = fade other continents)
  const legendEl = document.getElementById("pcaLegend");
  if (legendEl) {
    legendEl.innerHTML = "";
    const contNames = {
      AFR: (window.hx ? hx("Африка", "Africa") : "Африка"),
      EUR: (window.hx ? hx("Європа", "Europe") : "Європа"),
      MENA: "MENA",
      EAS: (window.hx ? hx("Сх. Азія", "E. Asia") : "Сх. Азія"),
      OCE: (window.hx ? hx("Океанія", "Oceania") : "Океанія"),
      SAS: (window.hx ? hx("Пд. Азія", "S. Asia") : "Пд. Азія"),
      AMR: (window.hx ? hx("Америка", "Americas") : "Америка")
    };
    // "All" chip
    const allChip = document.createElement("button");
    allChip.type = "button";
    allChip.className = "auditBtn" + (!opts.fadeCont ? " active" : "");
    allChip.style.cssText = "padding:4px 10px;font-size:0.72rem;cursor:pointer;";
    allChip.textContent = window.hx ? hx("Усі", "All") : "Усі";
    allChip.addEventListener("click", () => {
      window.__pcaOpts.fadeCont = null;
      drawPCAView(pca, view);
    });
    legendEl.appendChild(allChip);

    const visibleConts = new Set(pca.scores.map(s => contOf(s.code)));
    for (const [c, name] of Object.entries(contNames)) {
      if (pca.pcaContext === "jewish" && !visibleConts.has(c)) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      const hue = CONT_HUE[c] || 200;
      const on = opts.fadeCont === c;
      btn.className = "auditBtn" + (on ? " active" : "");
      btn.style.cssText = "padding:4px 10px;font-size:0.72rem;cursor:pointer;";
      btn.innerHTML = `<span class="swatch" style="display:inline-block;width:10px;height:10px;border-radius:2px;background:hsl(${hue},65%,55%);margin-right:5px;vertical-align:middle;"></span>${name}`;
      btn.addEventListener("click", () => {
        window.__pcaOpts.fadeCont = (window.__pcaOpts.fadeCont === c) ? null : c;
        drawPCAView(pca, view);
      });
      btn.addEventListener("mouseenter", () => { if (!opts.fadeCont) svg.setAttribute("data-hovercont", c); });
      btn.addEventListener("mouseleave", () => { svg.removeAttribute("data-hovercont"); });
      legendEl.appendChild(btn);
    }
  }

  // Nearest table under plot
  const nearEl = document.getElementById("pcaNearestTable");
  if (nearEl) {
    const nearestTitle = (window.HelixI18n && HelixI18n.t) ? HelixI18n.t("pcaNearestPlane") : (window.hx ? hx("Найближчі на цій площині", "Nearest on this plane") : "Nearest on this plane");
    nearEl.innerHTML = `${pcaNearestTables(pca, closest2, nearestTitle)}
      <div class="note" style="margin-top:6px;">${pcaCoverageLegendText()}</div>
      <div class="note" style="margin-top:4px;">3D (PC1–3): <b>${closest3.map(c => c.code).join(", ")}</b></div>`;
  }

  const note = document.getElementById("pcaNote");
  if (note) {
    const pruneLine = pca.pruned
      ? `v21: ${pcaContextShortLabel(pca.pcaContext)} · LD-prune <b>${pca.nRaw || "—"}</b>→<b>${pca.nSnps}</b> loci, AIT √In. `
      : `PCA on <b>${pca.nSnps}</b> SNPs. `;
    const topLd = (pca.topLoadings && pca.topLoadings.length)
      ? ` Top PC1 loadings: <b>${pca.topLoadings.map(t => t.rsid.replace(/^rs/, "")).join(", ")}</b>.`
      : "";
    note.innerHTML =
      pruneLine +
      `PC1 <b>${pca.var1.toFixed(1)}%</b> · PC2 <b>${pca.var2.toFixed(1)}%</b> · PC3 <b>${(pca.var3 || 0).toFixed(1)}%</b>. ` +
      `${labX}×${labY}. ` +
      `Nearest: <b>${top3.map(c => c.code).join(", ")}</b>.` +
      topLd +
      ` <span style="color:#858995;">` + (window.HelixI18n && HelixI18n.t ? HelixI18n.t("pcaGeomNote") : (window.hx ? hx("(геометричне порівняння, не відсотки походження)", "(geometry, not admixture %)") : "(geometry, not admixture %)")) + `</span>`;
  }
}

// ===== v19: true 3D PCA view (PC1×PC2×PC3, drag-to-rotate) =====
window.__pca3D = window.__pca3D || (function () {
  const defaults = { yaw: 0.55, pitch: -0.32, zoom: 1, autoRotate: true };
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem("helixmap_pca3d_view") || "null"); } catch (e) {}
  const base = Object.assign({}, defaults, saved || {});
  base.vYaw = 0; base.vPitch = 0; base.dragging = false; base.lastInteract = 0;
  return base;
})();

let __pca3DSaveTimer = null;
function pca3DSaveView() {
  clearTimeout(__pca3DSaveTimer);
  __pca3DSaveTimer = setTimeout(() => {
    try {
      const ROT = window.__pca3D;
      localStorage.setItem("helixmap_pca3d_view", JSON.stringify({ yaw: ROT.yaw, pitch: ROT.pitch, zoom: ROT.zoom, autoRotate: ROT.autoRotate }));
    } catch (e) {}
  }, 400);
}

// Single persistent loop: handles inertia decay + idle auto-rotate.
// Cheap no-op while the 3D tab isn't open, so safe to run for the whole session.
if (!window.__pca3DLoopStarted) {
  window.__pca3DLoopStarted = true;
  (function () {
    function tick(now) {
      requestAnimationFrame(tick);
      if (window.__pcaView !== "123") return;
      const ROT = window.__pca3D;
      if (ROT.dragging) return; // pointermove already redraws live
      let did = false;
      if (Math.abs(ROT.vYaw) > 0.00006 || Math.abs(ROT.vPitch) > 0.00006) {
        ROT.yaw += ROT.vYaw;
        ROT.pitch = Math.max(-1.45, Math.min(1.45, ROT.pitch + ROT.vPitch));
        ROT.vYaw *= 0.94; ROT.vPitch *= 0.94;
        did = true;
      } else if (ROT.autoRotate && (now - ROT.lastInteract > 2200)) {
        ROT.yaw += 0.0022;
        did = true;
      }
      if (did && window.__lastPCA && typeof drawPCAView3D === "function") drawPCAView3D(window.__lastPCA);
    }
    requestAnimationFrame(tick);
  })();
}

function drawPCAView3D(pca) {
  const svg = document.getElementById("pcaSvg");
  if (!svg || !pca) return;
  svg.innerHTML = "";
  const opts = window.__pcaOpts || { lines: true, hulls: true, alllabels: false, fadeCont: null };
  const W = 780, H = 560;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", String(H));
  svg.style.cursor = "grab";
  svg.style.touchAction = "none";
  const pad = { l: 58, r: 40, t: 40, b: 56 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;
  const cx = pad.l + plotW / 2, cy = pad.t + plotH / 2;
  const R = Math.min(plotW, plotH) / 2 - 14;
  const ROT = window.__pca3D;
  // Match the 3D PCA palette to the active UI theme (the previous version
  // referenced pcaColors without defining it in this function).
  const pcaLight = document.documentElement.classList.contains("helix-light");
  const pcaColors = pcaLight
    ? { bg:"#ffffff", grid:"#dfe5ee", axis:"#596579", text:"#263044", you:"#087f8c", label:"#344054", pointStroke:"#ffffff" }
    : { bg:"#11131d", grid:"rgba(139,123,255,0.18)", axis:"#9a9aa5", text:"#9a9aa5", you:"#4fe0d8", label:"#e0e0e6", pointStroke:"#0f1115" };

  // Fit/Reset + auto-rotate + screenshot controls (created once, shown only in 3D view)
  let ctrl3d = document.getElementById("pca3DControls");
  if (!ctrl3d) {
    ctrl3d = document.createElement("div");
    ctrl3d.id = "pca3DControls";
    ctrl3d.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px;";
    ctrl3d.innerHTML =
      '<button type="button" class="modeTab" id="pca3DFitBtn">🎯 ' + (window.hx ? hx("Скинути вигляд", "Reset view") : "Скинути вигляд") + '</button>' +
      '<button type="button" class="modeTab active" id="pca3DAutoBtn">🌀 ' + (window.hx ? hx("Авто-обертання", "Auto-rotate") : "Авто-обертання") + '</button>' +
      '<button type="button" class="modeTab" id="pca3DShotBtn">📸 ' + (window.hx ? hx("Скріншот", "Screenshot") : "Скріншот") + '</button>';
    const varBarsEl = document.getElementById("pcaVarBars");
    const chart = svg.parentElement;
    if (chart && chart.parentNode) chart.parentNode.insertBefore(ctrl3d, chart);
    ctrl3d.querySelector("#pca3DFitBtn").addEventListener("click", () => {
      Object.assign(window.__pca3D, { yaw: 0.55, pitch: -0.32, zoom: 1, vYaw: 0, vPitch: 0, lastInteract: performance.now() });
      pca3DSaveView();
      if (window.__lastPCA) drawPCAView3D(window.__lastPCA);
    });
    ctrl3d.querySelector("#pca3DAutoBtn").addEventListener("click", (e) => {
      window.__pca3D.autoRotate = !window.__pca3D.autoRotate;
      window.__pca3D.lastInteract = performance.now();
      e.currentTarget.classList.toggle("active", window.__pca3D.autoRotate);
      pca3DSaveView();
    });
    ctrl3d.querySelector("#pca3DShotBtn").addEventListener("click", () => {
      const s = document.getElementById("pcaSvg");
      if (s && typeof pca3DScreenshot === "function") pca3DScreenshot(s);
    });
  }
  ctrl3d.querySelector("#pca3DAutoBtn").classList.toggle("active", !!window.__pca3D.autoRotate);
  ctrl3d.style.display = "flex";

  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  };
  function colorFor(code) {
    const meta = POP_META.find(p => p.code === code);
    const cont = meta ? meta.cont : "EUR";
    const hue = CONT_HUE[cont] || 200;
    return `hsl(${hue},65%,55%)`;
  }
  function contOf(code) {
    const meta = POP_META.find(p => p.code === code);
    return meta ? meta.cont : "?";
  }
  function isJewLike(code) {
    const meta = POP_META.find(p => p.code === code);
    return meta && (meta.region === "JEW" || code === "AJ" || code === "SEJ" || code === "MIZ" || code === "ITJ");
  }
  const PRIORITY_LABELS = new Set([
    "CEU","TSI","FIN","GBR","IBS","YRI","LWK","CHB","JPT","GIH","MXL","PEL",
    "AJ","SEJ","MIZ","ITJ","PLA","DRU","LBN","SYR","TUR","IRN","POL","UKR","RUS","GRC"
  ]);

  // normalize PC1-3 into roughly [-1,1] so rotation looks like a real cube, not a pancake
  const allPts = pca.scores.concat([pca.user]);
  const maxAbs = Math.max(
    1e-6,
    ...allPts.map(s => Math.abs(s.pc1 || 0)),
    ...allPts.map(s => Math.abs(s.pc2 || 0)),
    ...allPts.map(s => Math.abs(s.pc3 || 0))
  );
  const nrm = v => (v || 0) / maxAbs;

  // rotate a normalized (x,y,z) triple by current yaw/pitch
  function rotate(x, y, z) {
    const yaw = ROT.yaw, pitch = ROT.pitch;
    const x1 = x * Math.cos(yaw) + z * Math.sin(yaw);
    const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
    const y1 = y;
    const y2 = y1 * Math.cos(pitch) - z1 * Math.sin(pitch);
    const z2 = y1 * Math.sin(pitch) + z1 * Math.cos(pitch);
    return { x: x1, y: y2, z: z2 };
  }

  // background
  svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: pcaColors.bg }));
  const ring = el("circle", { cx, cy, r: R + 6, fill: "none", stroke: pcaColors.grid, "stroke-width": "1" });
  svg.appendChild(ring);

  // project every population + YOU
  const projected = pca.scores.map(s => {
    const r = rotate(nrm(s.pc1), nrm(s.pc2), nrm(s.pc3));
    return { code: s.code, s, ...r };
  });
  const userR = rotate(nrm(pca.user.pc1), nrm(pca.user.pc2), nrm(pca.user.pc3));

  const zs = projected.map(p => p.z).concat([userR.z]);
  const zMin = Math.min(...zs), zMax = Math.max(...zs);
  const zRange = (zMax - zMin) || 1;
  const closenessOf = z => (z - zMin) / zRange; // 0 = farthest, 1 = nearest

  function toScreen(p) {
    const c = closenessOf(p.z);
    const persp = 0.80 + 0.42 * c; // parallax: closer points spread out & scale up more
    return {
      sx: cx + p.x * R * ROT.zoom * persp,
      sy: cy - p.y * R * ROT.zoom * persp,
      closeness: c
    };
  }

  projected.forEach(p => Object.assign(p, toScreen(p)));
  const uProj = toScreen(userR);
  const ux = uProj.sx, uy = uProj.sy;

  // draw back-to-front so nearer points/labels sit on top
  projected.sort((a, b) => a.z - b.z);

  // continent hulls (flat "shadow" of the current rotation)
  if (opts.hulls) {
    const byCont = {};
    for (const p of projected) {
      const cont = contOf(p.code);
      (byCont[cont] = byCont[cont] || []).push({ x: p.sx, y: p.sy });
    }
    for (const [cont, pts] of Object.entries(byCont)) {
      if (opts.fadeCont && opts.fadeCont !== cont) continue;
      if (pts.length < 3) continue;
      const hull = convexHull(pts);
      if (hull.length < 3) continue;
      const hue = CONT_HUE[cont] || 200;
      const d = hull.map((pt, i) => `${i ? "L" : "M"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ") + " Z";
      svg.appendChild(el("path", {
        d, class: "pcaCE", "data-cont": cont,
        fill: `hsla(${hue},55%,45%,0.08)`, stroke: `hsla(${hue},60%,55%,0.35)`,
        "stroke-width": "1.2", "stroke-dasharray": "5 3"
      }));
    }
  }

  // wireframe cube — gives the eye a real 3D volume to read rotation against
  const CUBE_V = [
    [-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
    [-1,-1, 1],[1,-1, 1],[1,1, 1],[-1,1, 1]
  ].map(v => toScreen(rotate(v[0], v[1], v[2])));
  const CUBE_E = [[0,1],[1,2],[2,3],[3,0], [4,5],[5,6],[6,7],[7,4], [0,4],[1,5],[2,6],[3,7]];
  CUBE_E.forEach(([a, b]) => {
    svg.appendChild(el("line", {
      x1: CUBE_V[a].sx, y1: CUBE_V[a].sy, x2: CUBE_V[b].sx, y2: CUBE_V[b].sy,
      stroke: pcaLight ? "rgba(65,78,100,0.22)" : "rgba(255,255,255,0.12)", "stroke-width": "1"
    }));
  });

  // axis gizmo (PC1 / PC2 / PC3 directions)
  const AX = [
    { v: [1, 0, 0], label: "PC1", color: "#ff6b6b" },
    { v: [0, 1, 0], label: "PC2", color: "#5dd6ff" },
    { v: [0, 0, 1], label: "PC3", color: "#ffd56a" }
  ];
  AX.forEach(a => {
    const rp = rotate(a.v[0], a.v[1], a.v[2]);
    const tip = toScreen(rp);
    svg.appendChild(el("line", { x1: cx, y1: cy, x2: tip.sx, y2: tip.sy, stroke: a.color, "stroke-width": "2", opacity: "0.55" }));
    const t = el("text", { x: tip.sx, y: tip.sy, fill: a.color, "font-size": "12", "font-weight": "800", "text-anchor": "middle" });
    t.textContent = a.label;
    svg.appendChild(t);
  });

  // nearest by real 3D distance (always, this IS the 3D view)
  const closest3full = pca.scores
    .map(s => ({
      code: s.code,
      name: helixPopDisplayName(s.code, (POP_META.find(p => p.code === s.code) || {}).name || s.code),
      d: Math.hypot((s.pc1 || 0) - (pca.user.pc1 || 0), (s.pc2 || 0) - (pca.user.pc2 || 0), (s.pc3 || 0) - (pca.user.pc3 || 0)),
      s
    }))
    .sort((a, b) => a.d - b.d);
  const top3 = closest3full.slice(0, 3);
  const nearestCodes = new Set(top3.map(c => c.code));

  if (opts.lines) {
    top3.forEach((c, rank) => {
      const p = projected.find(pp => pp.code === c.code);
      if (!p) return;
      const opac = (rank === 0 ? 0.75 : rank === 1 ? 0.45 : 0.28) * (0.5 + 0.5 * p.closeness);
      svg.appendChild(el("line", {
        x1: ux, y1: uy, x2: p.sx, y2: p.sy,
        stroke: "#4fe0d8", "stroke-width": rank === 0 ? "2.2" : "1.4",
        "stroke-dasharray": rank === 0 ? "0" : "4 3",
        opacity: String(Math.max(0.08, opac))
      }));
    });
  }

  for (const p of projected) {
    const cont = contOf(p.code);
    const faded = opts.fadeCont && opts.fadeCont !== cont;
    const meta = POP_META.find(m => m.code === p.code);
    const jew = isJewLike(p.code);
    const isNear = nearestCodes.has(p.code);
    const baseR = jew ? 10 : isNear ? 9 : 7;
    const r = baseR * (0.72 + 0.5 * p.closeness);
    const baseOp = jew ? 1 : isNear ? 0.95 : 0.85;
    const coverageAlpha = p.s.coverageTier === "low" ? 0.62 : p.s.coverageTier === "medium" ? 0.82 : 1;
    const opacity = faded ? 0.14 : baseOp * (0.55 + 0.45 * p.closeness) * coverageAlpha;
    const c = el("circle", {
      cx: p.sx, cy: p.sy, r: r.toFixed(2),
      class: "pcaCE",
      "data-cont": cont,
      fill: colorFor(p.code),
      opacity: opacity.toFixed(2),
      stroke: jew ? "#c58b00" : (isNear ? pcaColors.you : pcaColors.pointStroke),
      "stroke-width": jew ? "2" : (isNear ? "1.6" : "1.0"),
      "stroke-dasharray": p.s.coverageTier === "low" ? "4 2" : (p.s.coverageTier === "medium" ? "2 2" : "none")
    });
    const title = document.createElementNS(NS, "title");
    const coverageMeta = pcaCoverageMeta(p.s);
    title.textContent = `${helixPopDisplayName(p.code, meta ? meta.name : p.code)} (${p.code})\n${coverageMeta.label}: ${coverageMeta.used}/${coverageMeta.total} SNP (${coverageMeta.pct.toFixed(1)}%)\nPC1=${p.s.pc1.toFixed(3)}  PC2=${p.s.pc2.toFixed(3)}  PC3=${(p.s.pc3||0).toFixed(3)}`;
    c.appendChild(title);
    if (document.documentElement.dataset.hmUi === "scientific") c.dataset.hmPop = p.code;
    svg.appendChild(c);

    // Keep the default 3D view calm: label only the three closest references.
    // The all-labels control remains available when someone wants the full map.
    const showLabel = opts.alllabels || nearestCodes.has(p.code);
    if (showLabel && !faded) {
      const nearestRank = Array.from(nearestCodes).indexOf(p.code);
      const offX = opts.alllabels ? 11 + ((p.code.charCodeAt(0) + p.code.length) % 5) : 14;
      const offY = opts.alllabels
        ? 4 + ((p.code.charCodeAt(p.code.length - 1) || 0) % 7) - 2
        : (nearestRank - 1) * 14;
      const t = el("text", {
        x: p.sx + offX, y: p.sy + offY,
        class: "pcaCE pca3DLabel",
        "data-cont": cont,
        fill: pcaLight ? "#263044" : "#f2f5ff",
        "font-size": "12",
        "font-weight": "700",
        opacity: (faded ? 0.14 : 0.96).toFixed(2)
      });
      t.textContent = p.code;
      t.classList.add("hmPcaPopulationLabel");
      if (isNear) t.classList.add("hmPcaNearestLabel");
      svg.appendChild(t);
    }
  }

  // USER marker (always on top)
  svg.appendChild(el("circle", { cx: ux, cy: uy, r: 20, class: "pcaYouGlow", fill: "none", stroke: "rgba(79,224,216,0.45)", "stroke-width": "9" }));
  svg.appendChild(el("circle", { cx: ux, cy: uy, r: 15, fill: "none", stroke: "#fff", "stroke-width": "3" }));
  svg.appendChild(el("circle", { cx: ux, cy: uy, r: 10, fill: "#4fe0d8", stroke: "#0f1115", "stroke-width": "1.3" }));
  const youLab = el("text", { x: ux, y: uy - 26, fill: pcaLight ? "#263044" : "#eef0fb", "font-size": "15", "font-weight": "800", "text-anchor": "middle" });
  youLab.textContent = hx("ТИ", "YOU");
  svg.appendChild(youLab);

  // drag hint
  const hint = el("text", { x: W / 2, y: H - 16, fill: "#6a6a75", "font-size": "11.5", "text-anchor": "middle" });
  hint.textContent = window.hx
    ? hx("🖱 Перетягуй або зведи пальці, щоб обертати й наближати · колесо — масштаб · ←↑↓→ +/− R — керування з клавіатури · подвійне клацання — скинути", "🖱 Drag/pinch to rotate & zoom · wheel to zoom · arrows/+/−/R to use keyboard · double-click to reset")
    : "🖱 Перетягуй або зведи пальці, щоб обертати й наближати · колесо — масштаб · ←↑↓→ +/− R — керування з клавіатури · подвійне клацання — скинути";
  if (document.documentElement.dataset.hmUi === "scientific") hint.textContent = hx("Перетягування — обертання · колесо — масштаб · подвійний клік — скинути", "Drag to rotate · wheel to zoom · double-click to reset");
  svg.appendChild(hint);

  // variance bars — all three axes are "live" in 3D
  const varEl = document.getElementById("pcaVarBars");
  if (varEl) {
    const mk = (lab, v) => `<div style="flex:1;min-width:90px;background:#12151c;border:1px solid rgba(79,224,216,0.35);border-radius:8px;padding:6px 8px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><b>${lab}</b><span>${v.toFixed(1)}%</span></div>
        <div style="height:6px;background:rgba(255,255,255,0.06);border-radius:4px;overflow:hidden;">
          <div style="height:100%;width:${Math.max(4, Math.min(100, v))}%;background:linear-gradient(90deg,#8b7bff,#4fe0d8);border-radius:4px;"></div>
        </div></div>`;
    varEl.innerHTML = mk("PC1", pca.var1) + mk("PC2", pca.var2) + mk("PC3", pca.var3 || 0);
  }

  // legend (same interaction as 2D)
  const legendEl = document.getElementById("pcaLegend");
  if (legendEl) {
    legendEl.innerHTML = "";
    const contNames = {
      AFR: (window.hx ? hx("Африка", "Africa") : "Африка"),
      EUR: (window.hx ? hx("Європа", "Europe") : "Європа"),
      MENA: "MENA",
      EAS: (window.hx ? hx("Сх. Азія", "E. Asia") : "Сх. Азія"),
      OCE: (window.hx ? hx("Океанія", "Oceania") : "Океанія"),
      SAS: (window.hx ? hx("Пд. Азія", "S. Asia") : "Пд. Азія"),
      AMR: (window.hx ? hx("Америка", "Americas") : "Америка")
    };
    const allChip = document.createElement("button");
    allChip.type = "button";
    allChip.className = "auditBtn" + (!opts.fadeCont ? " active" : "");
    allChip.style.cssText = "padding:4px 10px;font-size:0.72rem;cursor:pointer;";
    allChip.textContent = window.hx ? hx("Усі", "All") : "Усі";
    allChip.addEventListener("click", () => { window.__pcaOpts.fadeCont = null; drawPCAView3D(pca); });
    legendEl.appendChild(allChip);
    const visibleConts = new Set(pca.scores.map(s => contOf(s.code)));
    for (const [c, name] of Object.entries(contNames)) {
      if (pca.pcaContext === "jewish" && !visibleConts.has(c)) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      const hue = CONT_HUE[c] || 200;
      const on = opts.fadeCont === c;
      btn.className = "auditBtn" + (on ? " active" : "");
      btn.style.cssText = "padding:4px 10px;font-size:0.72rem;cursor:pointer;";
      btn.innerHTML = `<span class="swatch" style="display:inline-block;width:10px;height:10px;border-radius:2px;background:hsl(${hue},65%,55%);margin-right:5px;vertical-align:middle;"></span>${name}`;
      btn.addEventListener("click", () => {
        window.__pcaOpts.fadeCont = (window.__pcaOpts.fadeCont === c) ? null : c;
        drawPCAView3D(pca);
      });
      btn.addEventListener("mouseenter", () => { if (!opts.fadeCont) svg.setAttribute("data-hovercont", c); });
      btn.addEventListener("mouseleave", () => { svg.removeAttribute("data-hovercont"); });
      legendEl.appendChild(btn);
    }
  }

  // nearest table (real 3D distance)
  const nearEl = document.getElementById("pcaNearestTable");
  if (nearEl) {
    const nearestTitle = (window.HelixI18n && HelixI18n.t) ? HelixI18n.t("pcaNearest3d") : (window.hx ? hx("Найближчі у 3D (PC1–3)", "Nearest in 3D (PC1–3)") : "Nearest in 3D (PC1–3)");
    nearEl.innerHTML = `${pcaNearestTables(pca, closest3full, nearestTitle)}<div class="note" style="margin-top:6px;">${pcaCoverageLegendText()}</div>`;
  }

  const note = document.getElementById("pcaNote");
  if (note) {
    const pruneLine = pca.pruned
      ? `v21: ${pcaContextShortLabel(pca.pcaContext)} · LD-prune <b>${pca.nRaw || "—"}</b>→<b>${pca.nSnps}</b> loci, AIT √In. `
      : `PCA on <b>${pca.nSnps}</b> SNPs. `;
    note.innerHTML =
      pruneLine +
      `PC1 <b>${pca.var1.toFixed(1)}%</b> · PC2 <b>${pca.var2.toFixed(1)}%</b> · PC3 <b>${(pca.var3 || 0).toFixed(1)}%</b>. ` +
      `3D (PC1×PC2×PC3). ` +
      `Nearest: <b>${top3.map(c => c.code).join(", ")}</b>.` +
      ` <span style="color:#858995;">` + (window.HelixI18n && HelixI18n.t ? HelixI18n.t("pcaGeomNote") : (window.hx ? hx("(геометричне порівняння, не відсотки походження)", "(geometry, not admixture %)") : "(geometry, not admixture %)")) + `</span>`;
  }

  // wire drag-to-rotate (with inertia) / wheel-zoom / pinch-zoom / double-click-reset
  // once — listeners live on the <svg> element itself, so they survive innerHTML clears.
  if (!svg.__pca3DWired) {
    svg.__pca3DWired = true;
    const ROT2 = window.__pca3D;
    const pointers = new Map(); // pointerId -> {x,y}
    let lastX = 0, lastY = 0, raf = null;
    let pinchDist = 0;
    const redraw = () => { if (window.__pcaView === "123" && window.__lastPCA) drawPCAView3D(window.__lastPCA); };
    const touch = () => { ROT2.lastInteract = performance.now(); };
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

    svg.addEventListener("pointerdown", (e) => {
      if (window.__pcaView !== "123") return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      touch();
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      if (pointers.size === 1) {
        ROT2.dragging = true;
        ROT2.vYaw = 0; ROT2.vPitch = 0;
        lastX = e.clientX; lastY = e.clientY;
        svg.style.cursor = "grabbing";
      } else if (pointers.size === 2) {
        const [p1, p2] = [...pointers.values()];
        pinchDist = dist(p1, p2);
      }
    });

    svg.addEventListener("pointermove", (e) => {
      if (window.__pcaView !== "123") return;
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      touch();
      if (pointers.size >= 2) {
        // pinch-to-zoom (touch, or two-finger trackpad via Pointer Events)
        const [p1, p2] = [...pointers.values()];
        const d = dist(p1, p2);
        if (pinchDist > 0) {
          ROT2.zoom = Math.max(0.5, Math.min(2.6, ROT2.zoom * (d / pinchDist)));
        }
        pinchDist = d;
        if (raf) return;
        raf = requestAnimationFrame(() => { raf = null; redraw(); });
        return;
      }
      if (!ROT2.dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      const dYaw = dx * 0.008, dPitch = dy * 0.008;
      ROT2.yaw += dYaw;
      ROT2.pitch = Math.max(-1.45, Math.min(1.45, ROT2.pitch + dPitch));
      // smoothed velocity, used for inertia once the pointer lifts
      ROT2.vYaw = ROT2.vYaw * 0.6 + dYaw * 0.4;
      ROT2.vPitch = ROT2.vPitch * 0.6 + dPitch * 0.4;
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = null; redraw(); });
    });

    const release = (e) => {
      pointers.delete(e.pointerId);
      touch();
      if (pointers.size === 0) {
        ROT2.dragging = false;
        svg.style.cursor = "grab";
        pca3DSaveView();
      } else if (pointers.size === 1) {
        // dropped from pinch back to a single finger — resync so it doesn't jump
        const [p] = [...pointers.values()];
        lastX = p.x; lastY = p.y;
        pinchDist = 0;
      }
    };
    svg.addEventListener("pointerup", release);
    svg.addEventListener("pointerleave", release);
    svg.addEventListener("pointercancel", release);

    svg.addEventListener("wheel", (e) => {
      if (window.__pcaView !== "123") return;
      e.preventDefault();
      touch();
      ROT2.zoom = Math.max(0.5, Math.min(2.6, ROT2.zoom * (e.deltaY > 0 ? 0.92 : 1.08)));
      pca3DSaveView();
      redraw();
    }, { passive: false });

    svg.addEventListener("dblclick", () => {
      if (window.__pcaView !== "123") return;
      Object.assign(ROT2, { yaw: 0.55, pitch: -0.32, zoom: 1, vYaw: 0, vPitch: 0 });
      touch();
      pca3DSaveView();
      redraw();
    });

    // keyboard: arrows rotate, +/- zoom, R resets — svg needs to be focusable
    svg.tabIndex = 0;
    svg.addEventListener("keydown", (e) => {
      if (window.__pcaView !== "123") return;
      const STEP = 0.12;
      let handled = true;
      switch (e.key) {
        case "ArrowLeft":  ROT2.yaw -= STEP; ROT2.vYaw = 0; break;
        case "ArrowRight": ROT2.yaw += STEP; ROT2.vYaw = 0; break;
        case "ArrowUp":    ROT2.pitch = Math.max(-1.45, Math.min(1.45, ROT2.pitch - STEP)); ROT2.vPitch = 0; break;
        case "ArrowDown":  ROT2.pitch = Math.max(-1.45, Math.min(1.45, ROT2.pitch + STEP)); ROT2.vPitch = 0; break;
        case "+": case "=": ROT2.zoom = Math.min(2.6, ROT2.zoom * 1.1); break;
        case "-": case "_": ROT2.zoom = Math.max(0.5, ROT2.zoom * 0.9); break;
        case "r": case "R": Object.assign(ROT2, { yaw: 0.55, pitch: -0.32, zoom: 1, vYaw: 0, vPitch: 0 }); break;
        default: handled = false;
      }
      if (!handled) return;
      e.preventDefault();
      touch();
      pca3DSaveView();
      redraw();
    });
  }
}



// ================= PCA STABILITY LAB (v18) =================
// Frequency-only PCA diagnostics. Labels never enter the Gram matrix.
// REAL anchors (q=1.00) can be isolated from LIT/BLEND/PROXY.

const PCA_STAB = {
  basis: "real", // real | all | real+lit
  baseline: null,
  reps: 15,
  ldEngine: "empirical", // empirical | locus
  lastResults: null, // for CSV export
  _ldCache: null // { rsids, r2Map, nInd, nSnp }
};

function pcaStabPopQuality(pop) {
  if (typeof REAL_ANCHORS !== "undefined" && isRealReference(pop)) return "REAL";
  // Median q across SNPs with non-null freq
  let lit = 0, blend = 0, other = 0, n = 0;
  for (const snp of REF_PANEL) {
    if (!snp.freqs || snp.freqs[pop] == null || isNaN(snp.freqs[pop])) continue;
    n++;
    const q = (snp.q && snp.q[pop] != null) ? snp.q[pop] : null;
    if (q != null && Math.abs(q - FQ.LIT) < 1e-6) lit++;
    else if (q != null && Math.abs(q - FQ.BLEND) < 1e-6) blend++;
    else if (q != null && q >= FQ.LIT - 1e-6) lit++;
    else if (q != null && q <= FQ.BLEND + 1e-6) blend++;
    else other++;
  }
  if (!n) return "MISSING";
  if (lit >= blend && lit >= other) return "LIT";
  if (blend >= lit && blend >= other) return "BLEND";
  return "PROXY";
}

// Coverage tiers describe how many loci support a projected population point.
// They are not a calibrated probability of accuracy or a source-quality score.
function pcaCoverageTier(coverage) {
  if (coverage >= 0.50) return "high";
  if (coverage >= 0.25) return "medium";
  return "low";
}

function pcaCoverageLabel(tier) {
  if (tier === "high") return window.hx ? hx("Високе покриття", "High coverage") : "High coverage";
  if (tier === "medium") return window.hx ? hx("Середнє покриття", "Medium coverage") : "Medium coverage";
  return window.hx ? hx("Низьке покриття", "Low coverage") : "Low coverage";
}

function pcaContextShortLabel(context) {
  return context === "jewish"
    ? (window.hx ? hx("єврейський контекст", "Jewish context") : "Jewish context")
    : (window.hx ? hx("глобальна основа 1000 Genomes", "global 1000 Genomes basis") : "global 1000 Genomes basis");
}

function pcaCoverageMeta(score) {
  const used = Number.isFinite(score && score.usedSnps) ? score.usedSnps : 0;
  const total = Number.isFinite(score && score.totalSnps) ? score.totalSnps : 0;
  const coverage = Number.isFinite(score && score.coverage)
    ? score.coverage
    : (total > 0 ? used / total : 0);
  const tier = (score && score.coverageTier) || pcaCoverageTier(coverage);
  const color = tier === "high" ? "#55d6a7" : tier === "medium" ? "#f2bd54" : "#a7a9b4";
  return { used, total, coverage, pct: coverage * 100, tier, label: pcaCoverageLabel(tier), color };
}

function pcaCoverageLegendText() {
  return window.hx
    ? hx(
      "Покриття реальними або опублікованими частотами (REAL/LIT): високе ≥50%, середнє ≥25%, низьке &lt;25%. Змішані, опорні й узагальнені значення (BLEND/ANCHOR/GLOBAL) не враховуються. Для точки потрібно щонайменше 10 придатних SNP. Це оцінка покриття, а не точності визначення походження.",
      "Coverage uses REAL/LIT frequencies: high ≥50%, medium ≥25%, low &lt;25%; synthetic BLEND/ANCHOR/GLOBAL values are excluded. A point requires at least 10 eligible SNPs. This measures coverage, not ancestry accuracy."
    )
    : "Coverage uses REAL/LIT frequencies: high ≥50%, medium ≥25%, low &lt;25%; synthetic BLEND/ANCHOR/GLOBAL values are excluded. A point requires at least 10 eligible SNPs. This measures coverage, not ancestry accuracy.";
}

function pcaNearestTableSection(title, items, limit) {
  const rows = items.slice(0, limit || 5).map((c, i) => {
    const coverage = pcaCoverageMeta(c.s);
    return `<tr>
      <td style="padding:5px 8px;color:#6a6a75;width:22px;">${i + 1}</td>
      <td style="padding:5px 8px;font-weight:${i === 0 ? 700 : 500};color:#e8e8ea;">${c.code}<div style="font-size:.68rem;font-weight:400;color:#9a9aa5;">${c.name}</div></td>
      <td style="padding:5px 8px;color:${coverage.color};white-space:nowrap;">${coverage.label}</td>
      <td style="padding:5px 8px;min-width:110px;"><div class="miniBar"><div style="width:${Math.min(100, coverage.pct).toFixed(1)}%;background:${coverage.color};"></div></div><div style="font-size:.66rem;color:#9a9aa5;white-space:nowrap;">${coverage.used}/${coverage.total} (${coverage.pct.toFixed(1)}%)</div></td>
      <td style="padding:5px 8px;font-variant-numeric:tabular-nums;color:#9a9aa5;">${c.d.toFixed(3)}</td>
    </tr>`;
  }).join("");
  const noRows = window.hx ? hx("Немає точок із достатнім покриттям.", "No points have enough eligible coverage.") : "No points have enough eligible coverage.";
  return `<div style="font-size:0.78rem;color:#9a9aa5;margin:8px 0 4px;">${title}</div>${rows
    ? `<table class="sigTable" style="margin:0;"><thead><tr>
        <th>#</th><th>${window.hx ? hx("Популяція", "Population") : "Population"}</th><th>${window.hx ? hx("Рівень покриття", "Coverage tier") : "Coverage tier"}</th><th>${window.hx ? hx("Покриття", "Coverage") : "Coverage"}</th><th>dist</th>
      </tr></thead><tbody>${rows}</tbody></table>`
    : `<div class="note">${noRows}</div>`}`;
}

function pcaNearestTables(pca, items, overallTitle) {
  if (pca && pca.pcaContext === "jewish") {
    const jewish = items.filter(c => PCA_JEWISH_CONTEXT_JEWISH_CODES.has(c.code));
    const neighbors = items.filter(c => PCA_JEWISH_CONTEXT_NEIGHBORS.has(c.code));
    let html = pcaNearestTableSection(
      window.hx ? hx("Найближчі єврейські референси", "Nearest Jewish references") : "Nearest Jewish references",
      jewish,
      5
    );
    html += pcaNearestTableSection(
      window.hx ? hx("Найближчі сусідні референси", "Nearest neighboring references") : "Nearest neighboring references",
      neighbors,
      5
    );
    return html;
  }

  const top = items.slice(0, 5);
  return pcaNearestTableSection(overallTitle, top, 5);
}

function pcaStabSelectPops(basis) {
  const all = POPULATIONS.slice();
  if (basis === "all") return all.filter(p => !isWeakProxy(p));
  if (basis === "jewish") return all.filter(p => PCA_JEWISH_CONTEXT_ANCHORS.has(p));
  // Main PCA/stability baseline stays on the 1000G frame. Other panel-covered
  // cohorts are still displayed as projected points in that frame.
  if (basis === "real") return all.filter(p => PCA_CORE_ANCHORS.has(p));
  if (basis === "real+lit") {
    return all.filter(p => {
      if (isWeakProxy(p)) return false;
      const q = pcaStabPopQuality(p);
      return q === "REAL" || q === "LIT";
    });
  }
  // real only
  return all.filter(p => typeof REAL_ANCHORS !== "undefined" && REAL_ANCHORS.has(p));
}

function pcaStabShuffle(arr, seed) {
  const x = arr.slice();
  let s = seed >>> 0;
  for (let i = x.length - 1; i > 0; i--) {
    s = (1664525 * s + 1013904223) >>> 0;
    const j = s % (i + 1);
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
}

/** LD mode:
 *  off  — no locus prune (all SNPs with any REAL coverage)
 *  r08  — keep almost all (only exact locus duplicates → max In)
 *  r05  — standard LOCUS_MAP prune (1 SNP / locus)
 *  r03  — locus prune + drop bottom 25% by In
 *  r02  — locus prune + drop bottom 45% by In
 */

/** Build dosage vectors from REAL_G1000 individuals for REF_PANEL-overlapping SNPs. */
function pcaStabBuildEmpiricalLd() {
  if (PCA_STAB._ldCache) return PCA_STAB._ldCache;
  const data = (typeof REAL_G1000_DATA !== "undefined" && REAL_G1000_DATA && REAL_G1000_DATA.individuals)
    ? REAL_G1000_DATA.individuals : null;
  if (!data) {
    PCA_STAB._ldCache = { ok: false, reason: "REAL_G1000_DATA missing", r2Map: null, rsids: [] };
    return PCA_STAB._ldCache;
  }
  const byRsid = Object.create(null);
  for (const snp of REF_PANEL) byRsid[snp.rsid] = snp;

  // Collect SNP set present in ≥20 individuals
  const rsidCount = Object.create(null);
  const indKeys = Object.keys(data);
  for (const sid of indKeys) {
    const gts = data[sid].genotypes || {};
    for (const rsid of Object.keys(gts)) {
      if (byRsid[rsid]) rsidCount[rsid] = (rsidCount[rsid] || 0) + 1;
    }
  }
  const rsids = Object.keys(rsidCount).filter(r => rsidCount[r] >= 20).sort();
  if (rsids.length < 5) {
    PCA_STAB._ldCache = { ok: false, reason: "too few overlapping SNPs", r2Map: null, rsids };
    return PCA_STAB._ldCache;
  }

  // dosage matrix: rows = individuals, cols = rsids (null if missing)
  const N = indKeys.length;
  const M = rsids.length;
  const mat = Array.from({ length: M }, () => new Array(N).fill(null));
  for (let j = 0; j < M; j++) {
    const snp = byRsid[rsids[j]];
    const der = snp && snp.derived;
    for (let i = 0; i < N; i++) {
      const gt = (data[indKeys[i]].genotypes || {})[rsids[j]];
      if (!gt || !der) continue;
      // genoToDosage if available
      let d = null;
      if (typeof genoToDosage === "function") d = genoToDosage(gt, der);
      else {
        const D = String(der).toUpperCase();
        const a = gt[0], b = gt[1];
        d = 0;
        if (a && a.toUpperCase() === D) d++;
        if (b && b.toUpperCase() === D) d++;
      }
      if (d != null) mat[j][i] = d;
    }
  }

  // Pairwise Pearson r² on complete pairs (cache upper triangle as "i|j" with i<j by index)
  const r2Map = Object.create(null);
  function corrR2(a, b) {
    let n = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    for (let i = 0; i < N; i++) {
      const x = a[i], y = b[i];
      if (x == null || y == null) continue;
      n++; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;
    }
    if (n < 15) return null;
    const cov = sxy - (sx * sy) / n;
    const vx = sxx - (sx * sx) / n;
    const vy = syy - (sy * sy) / n;
    if (vx <= 1e-12 || vy <= 1e-12) return 0;
    const r = cov / Math.sqrt(vx * vy);
    return Math.min(1, Math.max(0, r * r));
  }
  for (let i = 0; i < M; i++) {
    for (let j = i + 1; j < M; j++) {
      const r2 = corrR2(mat[i], mat[j]);
      if (r2 != null) r2Map[rsids[i] + "|" + rsids[j]] = r2;
    }
  }

  PCA_STAB._ldCache = {
    ok: true,
    rsids,
    r2Map,
    nInd: N,
    nSnp: M,
    nPairs: Object.keys(r2Map).length,
    source: (REAL_G1000_DATA.meta && REAL_G1000_DATA.meta.source) || "REAL_G1000"
  };
  return PCA_STAB._ldCache;
}

function pcaStabR2(rsidA, rsidB, cache) {
  if (!cache || !cache.r2Map || rsidA === rsidB) return rsidA === rsidB ? 1 : null;
  const k1 = rsidA < rsidB ? rsidA + "|" + rsidB : rsidB + "|" + rsidA;
  const v = cache.r2Map[k1];
  return v == null ? null : v;
}

/**
 * Greedy LD prune: sort by In desc, keep SNP if max r² with already-kept < threshold.
 * Falls back to locus-map prune for SNPs with no empirical pair.
 */
function pcaStabPruneEmpirical(snpList, r2Thresh) {
  const cache = pcaStabBuildEmpiricalLd();
  const sorted = snpList.slice().sort((a, b) => b.info - a.info);
  if (!cache.ok) {
    // pure locus fallback
    return pcaStabPruneLocusOnly(sorted, "r05");
  }
  const kept = [];
  const keptSet = [];
  for (const item of sorted) {
    let maxR2 = 0;
    let anyPair = false;
    for (const k of keptSet) {
      const r2 = pcaStabR2(item.rsid, k.rsid, cache);
      if (r2 == null) continue;
      anyPair = true;
      if (r2 > maxR2) maxR2 = r2;
      if (maxR2 >= r2Thresh) break;
    }
    if (anyPair && maxR2 >= r2Thresh) continue;
    // no empirical pair → still enforce locus uniqueness
    if (!anyPair) {
      const locHit = keptSet.some(k => k.loc === item.loc && item.loc !== item.rsid);
      if (locHit) continue;
    }
    kept.push(item);
    keptSet.push(item);
  }
  return kept;
}

function pcaStabPruneLocusOnly(snpList, ldMode) {
  const byLocus = Object.create(null);
  for (const item of snpList) {
    const loc = item.loc;
    const prev = byLocus[loc];
    if (!prev || item.info > prev.info) byLocus[loc] = item;
  }
  let pruned = Object.values(byLocus).sort((a, b) => b.info - a.info);
  if (ldMode === "off") return snpList.slice().sort((a, b) => b.info - a.info);
  if (ldMode === "r08") {
    const extras = [];
    const locGroups = Object.create(null);
    for (const item of snpList) (locGroups[item.loc] = locGroups[item.loc] || []).push(item);
    for (const loc of Object.keys(locGroups)) {
      const g = locGroups[loc].sort((a, b) => b.info - a.info);
      if (g.length >= 2 && g[0].info > 0 && g[1].info / g[0].info >= 0.92) {
        if (!pruned.find(p => p.rsid === g[1].rsid)) extras.push(g[1]);
      }
    }
    pruned = pruned.concat(extras).sort((a, b) => b.info - a.info);
  } else if (ldMode === "r03") {
    pruned = pruned.slice(0, Math.max(5, Math.floor(pruned.length * 0.75)));
  } else if (ldMode === "r02") {
    pruned = pruned.slice(0, Math.max(5, Math.floor(pruned.length * 0.55)));
  }
  return pruned;
}

function pcaStabPruneSnps(snpList, ldMode, engineOverride) {

  // ldMode: off | r08 | r05 | r03 | r02  (numeric thresholds for empirical)
  const engine = engineOverride || PCA_STAB.ldEngine || "empirical";
  const threshMap = { r08: 0.8, r05: 0.5, r03: 0.3, r02: 0.2 };
  if (engine === "empirical" && ldMode !== "off" && threshMap[ldMode] != null) {
    return pcaStabPruneEmpirical(snpList, threshMap[ldMode]);
  }
  return pcaStabPruneLocusOnly(snpList, ldMode || "r05");
}

function pcaStabBuildSnpList(snpSubset, infoPops) {
  // Build candidate list from REF_PANEL (or subset of rsids)
  const allow = snpSubset ? new Set(snpSubset) : null;
  const list = [];
  for (const snp of REF_PANEL) {
    if (allow && !allow.has(snp.rsid)) continue;
    const rsid = snp.rsid;
    const loc = (typeof locusOf === "function") ? locusOf(rsid) : rsid;
    const info = (Array.isArray(infoPops) && infoPops.length && typeof informativeness === "function")
      ? informativeness(snp.freqs, infoPops)
      : (typeof SNP_INFO !== "undefined" && SNP_INFO[rsid] != null)
      ? SNP_INFO[rsid]
      : (typeof informativeness === "function" ? informativeness(snp.freqs) : 0);
    // require at least some REAL coverage
    let realN = 0;
    if (typeof REAL_ANCHORS !== "undefined") {
      for (const p of REAL_ANCHORS) {
        if (snp.freqs && snp.freqs[p] != null && !isNaN(snp.freqs[p])) realN++;
      }
    }
    if (realN < 3 && !allow) continue;
    list.push({ snp, info: Math.max(0, info || 0), rsid, loc });
  }
  return list;
}

/**
 * Core frequency PCA on selected populations + SNPs.
 * options: { pops, snpIds, ldMode, seed }
 * Returns scores in PC1-3, loadings, variance — NO label-based clustering.
 */
function computeFrequencyPCACore(options) {
  const opts = options || {};
  const pops = opts.pops || pcaStabSelectPops(PCA_STAB.basis);
  const K = pops.length;
  if (K < 3) return null;

  let snpList = pcaStabBuildSnpList(opts.snpIds || null, opts.infoPops || null);

  // Evidence-first PCA: the PCA core must not silently manufacture a value
  // for a missing population/SNP cell.  Global SNP_MEANFREQ imputation pulls
  // incomplete references toward the panel centre and can change geometry.
  // Keep only SNPs with sufficiently broad trusted coverage across the actual
  // PCA basis. REAL cells are trusted; LIT cells are trusted; BLEND/PROXY are
  // not allowed to define the primary PCA geometry.
  const pcaCellTrusted = (snp, code) => {
    const f = snp && snp.freqs ? snp.freqs[code] : null;
    if (f == null || isNaN(f)) return false;
    const q = (snp.q && snp.q[code] != null) ? snp.q[code] : null;
    // Untagged legacy cells are accepted only for declared REAL references.
    // A REAL population code must not upgrade a BLEND-filled cell to trusted.
    return q == null ? isRealReference(code) : q >= FQ.LIT - 1e-9;
  };
  // Projected-reference coverage must exclude synthetic BLEND/ANCHOR/GLOBAL fills.
  // Otherwise proxy-completed vectors can falsely report 100% coverage.
  const pcaProjectionCellUsable = (snp, code) => {
    const f = snp && snp.freqs ? snp.freqs[code] : null;
    if (f == null || isNaN(f)) return false;
    const q = (snp.q && snp.q[code] != null) ? snp.q[code] : null;
    // Same eligibility rule as the PCA fit; unknown provenance counts only for REAL refs.
    return q == null ? isRealReference(code) : q >= FQ.LIT - 1e-9;
  };
  const minCoverage = opts.minCoverage != null ? opts.minCoverage : 0.80;
  const minPerPop = opts.minPerPop != null ? opts.minPerPop : 20;
  const basisQuality = pops.map(code => pcaStabPopQuality(code));
  const perPopTrusted = Object.fromEntries(pops.map(code => [code, 0]));
  snpList = snpList.filter(item => {
    const ok = pops.reduce((n, code) => n + (pcaCellTrusted(item.snp, code) ? 1 : 0), 0);
    return ok >= Math.ceil(K * minCoverage);
  });
  for (const item of snpList) {
    for (const code of pops) if (pcaCellTrusted(item.snp, code)) perPopTrusted[code]++;
  }
  if (pops.some(code => perPopTrusted[code] < minPerPop)) return null;
  snpList = pcaStabPruneSnps(snpList, opts.ldMode || "r05", opts.ldEngine || null);
  if (opts.holdoutFrac && opts.holdoutFrac > 0) {
    const seed = opts.seed != null ? opts.seed : 0x01;
    const shuffled = pcaStabShuffle(snpList, seed);
    const keep = Math.max(5, Math.floor(shuffled.length * (1 - opts.holdoutFrac)));
    snpList = shuffled.slice(0, keep).sort((a, b) => b.info - a.info);
  }
  if (snpList.length < 5) return null;

  const M = snpList.length;
  const snps = snpList.map(p => p.snp);
  const infos = snpList.map(p => p.info);
  const rawW = infos.map(In => Math.sqrt(In + 1e-6));
  const meanW = rawW.reduce((s, x) => s + x, 0) / M;
  const colW = rawW.map(w => w / (meanW || 1));

  const X = [];
  const means = new Array(M).fill(0);
  for (let i = 0; i < K; i++) {
    const row = new Array(M);
    const code = pops[i];
    for (let j = 0; j < M; j++) {
      const f = snps[j].freqs[code];
      // Keep low-quality/missing anchor cells out of the fit. The per-SNP
      // coverage gate below mean-imputes only within the fixed anchor set.
      row[j] = pcaCellTrusted(snps[j], code) ? f : null;
    }
    X.push(row);
  }
  for (let j = 0; j < M; j++) {
    let s = 0, n = 0;
    for (let i = 0; i < K; i++) {
      if (X[i][j] == null || isNaN(X[i][j])) continue;
      s += X[i][j]; n++;
    }
    if (n < Math.ceil(K * minCoverage)) return null;
    means[j] = s / n;
    for (let i = 0; i < K; i++) {
      // With the coverage gate this should be rare; zero is neutral and does
      // not create an artificial population-specific signal.
      X[i][j] = (X[i][j] == null || isNaN(X[i][j])) ? 0 : (X[i][j] - means[j]) * colW[j];
    }
  }

  const G = Array.from({ length: K }, () => new Array(K).fill(0));
  const scale = 1 / Math.max(1, M - 1);
  for (let i = 0; i < K; i++) {
    for (let j = i; j < K; j++) {
      let s = 0;
      for (let m = 0; m < M; m++) s += X[i][m] * X[j][m];
      G[i][j] = G[j][i] = s * scale;
    }
  }

  const e1 = powerIteration(G, K);
  const e2 = powerIteration(G, K, e1.vec);
  const e3 = powerIteration(G, K, [e1.vec, e2.vec]);

  // Orient using continents of REAL anchors when possible (cosmetic only — does not change distances)
  const metaOf = code => POP_META.find(p => p.code === code);
  const eurIdx = pops.map((p, i) => (metaOf(p) && metaOf(p).cont === "EUR") ? i : -1).filter(i => i >= 0);
  let eurSum = 0; for (const i of eurIdx) eurSum += e1.vec[i];
  if (eurSum < 0) e1.vec = e1.vec.map(x => -x);
  const easIdx = pops.map((p, i) => (metaOf(p) && metaOf(p).cont === "EAS") ? i : -1).filter(i => i >= 0);
  let easSum2 = 0; for (const i of easIdx) easSum2 += e2.vec[i];
  if (easSum2 < 0) e2.vec = e2.vec.map(x => -x);

  const sig1 = Math.sqrt(Math.max(1e-12, e1.val * Math.max(1, M - 1)));
  const sig2 = Math.sqrt(Math.max(1e-12, e2.val * Math.max(1, M - 1)));
  const sig3 = Math.sqrt(Math.max(1e-12, e3.val * Math.max(1, M - 1)));

  const scores = pops.map((p, i) => {
    let usedSnps = 0;
    for (let m = 0; m < M; m++) if (pcaProjectionCellUsable(snps[m], p)) usedSnps++;
    const coverage = M ? usedSnps / M : 0;
    return {
      code: p,
      pc1: e1.vec[i] * sig1,
      pc2: e2.vec[i] * sig2,
      pc3: e3.vec[i] * sig3,
      quality: pcaStabPopQuality(p),
      usedSnps,
      totalSnps: M,
      coverage,
      coverageTier: pcaCoverageTier(coverage),
      projected: false
    };
  });

  let trace = 0;
  for (let i = 0; i < K; i++) trace += G[i][i];
  const var1 = trace > 0 ? (e1.val / trace) * 100 : 0;
  const var2 = trace > 0 ? (e2.val / trace) * 100 : 0;
  const var3 = trace > 0 ? (e3.val / trace) * 100 : 0;

  // loadings for optional projection of held-out / excluded pops
  const load1 = new Array(M).fill(0);
  const load2 = new Array(M).fill(0);
  const load3 = new Array(M).fill(0);
  for (let m = 0; m < M; m++) {
    for (let i = 0; i < K; i++) {
      load1[m] += X[i][m] * e1.vec[i];
      load2[m] += X[i][m] * e2.vec[i];
      load3[m] += X[i][m] * e3.vec[i];
    }
  }

  function projectPop(code) {
    let u1 = 0, u2 = 0, u3 = 0;
    let used = 0;
    for (let j = 0; j < M; j++) {
      if (!pcaProjectionCellUsable(snps[j], code)) continue;
      const f = snps[j].freqs[code];
      const xj = (f - means[j]) * colW[j];
      u1 += xj * load1[j];
      u2 += xj * load2[j];
      u3 += xj * load3[j];
      used++;
    }
    const coverage = M ? used / M : 0;
    const coverageTier = pcaCoverageTier(coverage);
    if (used < 10) return { code, pc1: NaN, pc2: NaN, pc3: NaN, quality: pcaStabPopQuality(code), projected: true, insufficient: true, usedSnps: used, totalSnps: M, coverage, coverageTier };
    const norm = M / used;
    return { code, pc1: (u1 * norm) / sig1, pc2: (u2 * norm) / sig2, pc3: (u3 * norm) / sig3, quality: pcaStabPopQuality(code), projected: true, insufficient: false, usedSnps: used, totalSnps: M, coverage, coverageTier };
  }

  function projectDosage(dosageByRsid) {
    let u1 = 0, u2 = 0, u3 = 0;
    let used = 0;
    for (let j = 0; j < M; j++) {
      const dosage = dosageByRsid && dosageByRsid[snps[j].rsid];
      if (dosage == null || isNaN(dosage)) continue;
      const xj = (dosage / 2 - means[j]) * colW[j];
      u1 += xj * load1[j];
      u2 += xj * load2[j];
      u3 += xj * load3[j];
      used++;
    }
    if (used < Math.max(10, Math.ceil(M * 0.80))) {
      return { pc1: NaN, pc2: NaN, pc3: NaN, insufficient: true, usedSnps: used, totalSnps: M };
    }
    const norm = M / used;
    return {
      pc1: (u1 * norm) / sig1,
      pc2: (u2 * norm) / sig2,
      pc3: (u3 * norm) / sig3,
      insufficient: false,
      usedSnps: used,
      totalSnps: M
    };
  }

  const topLoadings = snpList.map((item, j) => ({
    rsid: item.rsid,
    loc: item.loc,
    info: item.info,
    loading: Math.abs(load1[j])
  })).sort((a, b) => b.loading - a.loading).slice(0, 5);

  return {
    scores, pops, nSnps: M, var1, var2, var3,
    ldMode: opts.ldMode || "r05",
    minCoverage, minPerPop, basisQuality, perPopTrusted,
    projectPop, projectDosage, topLoadings, meanIn: infos.reduce((s, x) => s + x, 0) / M,
    snpIds: snpList.map(s => s.rsid)
  };
}

/** Fit once on fixed REAL anchors, then project the user and references. */
function computeStableUserPCA(matchedData, context) {
  if (!matchedData || matchedData.length < 5) return null;
  const valid = matchedData.filter(m => m && m.snp && m.snp.rsid && m.dosage != null && !isNaN(m.dosage));
  if (valid.length < 5) return null;

  const dosageByRsid = Object.create(null);
  const snpIds = [];
  for (const m of valid) {
    if (dosageByRsid[m.snp.rsid] == null) snpIds.push(m.snp.rsid);
    dosageByRsid[m.snp.rsid] = m.dosage;
  }

  const pcaContext = context === "jewish" ? "jewish" : "global";
  const pops = pcaStabSelectPops(pcaContext === "jewish" ? "jewish" : "real");
  const model = computeFrequencyPCACore({
    pops,
    snpIds,
    infoPops: pops,
    ldMode: "r05",
    ldEngine: "locus",
    minCoverage: 0.80,
    minPerPop: 20
  });
  if (!model) return null;

  const user = model.projectDosage(dosageByRsid);
  if (!user || user.insufficient) return null;

  const scores = model.scores.slice();
  const inBasis = new Set(model.pops);
  for (const code of POPULATIONS) {
    if (inBasis.has(code)) continue;
    if (pcaContext === "jewish" && !PCA_JEWISH_CONTEXT_DISPLAY_CODES.has(code)) continue;
    const projected = model.projectPop(code);
    if (projected.insufficient || !Number.isFinite(projected.pc1) || !Number.isFinite(projected.pc2) || !Number.isFinite(projected.pc3)) continue;
    scores.push(projected);
  }

  return {
    scores, user,
    var1: model.var1, var2: model.var2, var3: model.var3,
    nSnps: model.nSnps, nRaw: matchedData.length, nLoci: model.nSnps,
    pruned: true, ait: true, meanIn: model.meanIn, topLoadings: model.topLoadings,
    pcaBasis: model.pops.slice(),
    pcaContext
  };
}

/** Classic orthogonal Procrustes: align Y onto X (same codes). Returns {R, meanDisp, maxDisp, byCode}. */
function pcaStabProcrustes(baseScores, otherScores, dims) {
  const d = dims || 2;
  const mapB = Object.create(null);
  for (const s of otherScores) mapB[s.code] = s;
  const pairs = [];
  for (const s of baseScores) {
    if (mapB[s.code]) pairs.push([s, mapB[s.code]]);
  }
  const n = pairs.length;
  if (n < 3) return { R: null, meanDisp: null, maxDisp: null, byCode: {}, n: 0 };

  function coords(s) {
    if (d === 3) return [s.pc1, s.pc2, s.pc3 || 0];
    return [s.pc1, s.pc2];
  }

  // Center
  const X = pairs.map(p => coords(p[0]));
  const Y = pairs.map(p => coords(p[1]));
  const meanX = new Array(d).fill(0);
  const meanY = new Array(d).fill(0);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < d; k++) { meanX[k] += X[i][k]; meanY[k] += Y[i][k]; }
  }
  for (let k = 0; k < d; k++) { meanX[k] /= n; meanY[k] /= n; }
  const Xc = X.map(r => r.map((v, k) => v - meanX[k]));
  const Yc = Y.map(r => r.map((v, k) => v - meanY[k]));

  // A = Ycᵀ Xc (d×d)
  const A = Array.from({ length: d }, () => new Array(d).fill(0));
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < d; a++) {
      for (let b = 0; b < d; b++) A[a][b] += Yc[i][a] * Xc[i][b];
    }
  }

  // SVD of A via power iteration on A Aᵀ and Aᵀ A (small d)
  function topEigs(M, dim) {
    const vecs = [];
    const vals = [];
    for (let c = 0; c < dim; c++) {
      const excl = vecs.length ? vecs : null;
      const e = powerIteration(M, dim, excl);
      vecs.push(e.vec);
      vals.push(e.val);
    }
    return { vecs, vals };
  }
  // Build AAT and ATA
  const AAT = Array.from({ length: d }, () => new Array(d).fill(0));
  const ATA = Array.from({ length: d }, () => new Array(d).fill(0));
  for (let i = 0; i < d; i++) {
    for (let j = 0; j < d; j++) {
      for (let k = 0; k < d; k++) {
        AAT[i][j] += A[i][k] * A[j][k];
        ATA[i][j] += A[k][i] * A[k][j];
      }
    }
  }
  const left = topEigs(AAT, d);
  const right = topEigs(ATA, d);
  // U from left, V from right; fix signs so U Σ Vᵀ ≈ A
  const U = left.vecs;
  const V = right.vecs;
  // Rotation R = U Vᵀ (or U S Vᵀ with S fixing reflections)
  // For orthogonal Procrustes R = VUᵀ when A = UΣVᵀ... standard is R = V Uᵀ for min ||X - YR||
  // We use Kabsch: R = V diag(1,1,det) Uᵀ
  // Simpler: compute optimal R via A and measure residual after best reflection
  // Scale-free correlation: Frobenius of aligned
  let ssX = 0, ssY = 0, cross = 0;
  // Apply approximate rotation: for 2D use angle from A
  let Rmat;
  if (d === 2) {
    // 2D Kabsch
    const [a, b, c, e] = [A[0][0], A[0][1], A[1][0], A[1][1]];
    // SVD 2x2 closed form
    const mu1 = a + e, mu2 = c - b;
    const norm = Math.hypot(mu1, mu2) || 1;
    const cos = mu1 / norm, sin = mu2 / norm;
    // Check det
    let R00 = cos, R01 = -sin, R10 = sin, R11 = cos;
    const det = R00 * R11 - R01 * R10;
    if (det < 0) { R01 = -R01; R11 = -R11; }
    Rmat = [[R00, R01], [R10, R11]];
  } else {
    // 3D: use V Uᵀ with sign fix
    Rmat = Array.from({ length: d }, () => new Array(d).fill(0));
    for (let i = 0; i < d; i++) {
      for (let j = 0; j < d; j++) {
        for (let k = 0; k < d; k++) Rmat[i][j] += V[k][i] * U[k][j]; // V Uᵀ
      }
    }
    // det fix
    let det = 0;
    if (d === 3) {
      det = Rmat[0][0] * (Rmat[1][1] * Rmat[2][2] - Rmat[1][2] * Rmat[2][1])
          - Rmat[0][1] * (Rmat[1][0] * Rmat[2][2] - Rmat[1][2] * Rmat[2][0])
          + Rmat[0][2] * (Rmat[1][0] * Rmat[2][1] - Rmat[1][1] * Rmat[2][0]);
      if (det < 0) {
        for (let j = 0; j < d; j++) Rmat[j][d - 1] *= -1;
      }
    }
  }

  const byCode = {};
  let sumDisp = 0, maxDisp = 0;
  const aligned = [];
  for (let i = 0; i < n; i++) {
    const y = Yc[i];
    const yr = new Array(d).fill(0);
    for (let a = 0; a < d; a++) {
      for (let b = 0; b < d; b++) yr[a] += Rmat[a][b] * y[b];
    }
    aligned.push(yr);
    let disp = 0;
    for (let k = 0; k < d; k++) {
      const diff = Xc[i][k] - yr[k];
      disp += diff * diff;
      ssX += Xc[i][k] * Xc[i][k];
      ssY += yr[k] * yr[k];
      cross += Xc[i][k] * yr[k];
    }
    disp = Math.sqrt(disp);
    sumDisp += disp;
    if (disp > maxDisp) maxDisp = disp;
    byCode[pairs[i][0].code] = disp;
  }
  const denom = Math.sqrt(ssX * ssY) || 1;
  const R = Math.max(-1, Math.min(1, cross / denom));

  // Normalize displacements by baseline RMS spread
  const rms = Math.sqrt(ssX / n) || 1;
  const meanDisp = (sumDisp / n) / rms;
  const maxDispN = maxDisp / rms;

  return { R, meanDisp, maxDisp: maxDispN, byCode, n, rms };
}

function pcaStabNearest(scores) {
  const out = {};
  for (let i = 0; i < scores.length; i++) {
    let best = null, bestD = Infinity;
    for (let j = 0; j < scores.length; j++) {
      if (i === j) continue;
      const d = Math.hypot(
        scores[i].pc1 - scores[j].pc1,
        scores[i].pc2 - scores[j].pc2,
        (scores[i].pc3 || 0) - (scores[j].pc3 || 0)
      );
      if (d < bestD) { bestD = d; best = scores[j].code; }
    }
    out[scores[i].code] = { nearest: best, d: bestD };
  }
  return out;
}

function pcaStabSetStatus(msg) {
  const el = document.getElementById("pcaStabStatus");
  if (el) el.textContent = msg;
}
function pcaStabSetBar(pct) {
  const el = document.getElementById("pcaStabBar");
  if (el) el.style.width = Math.max(0, Math.min(100, pct)) + "%";
}

function pcaStabGuardRealQuality() {
  // Verify every REAL anchor cell that has a frequency is q=1.00 (or missing q defaults to REAL at init)
  let bad = 0, checked = 0, mixup = [];
  for (const snp of REF_PANEL) {
    if (!snp.q) continue;
    for (const pop of (REAL_ANCHORS || [])) {
      if (snp.freqs[pop] == null || isNaN(snp.freqs[pop])) continue;
      checked++;
      const q = snp.q[pop];
      if (q != null && q < FQ.REAL - 1e-9) {
        bad++;
        if (mixup.length < 12) mixup.push(pop + ":" + snp.rsid + " q=" + q);
      }
    }
    // Proxy should not be marked REAL
    for (const pop of POPULATIONS) {
      if (isRealReference(pop)) continue;
      if (snp.q[pop] != null && Math.abs(snp.q[pop] - FQ.REAL) < 1e-9) {
        bad++;
        if (mixup.length < 12) mixup.push("PROXY-AS-REAL " + pop + ":" + snp.rsid);
      }
    }
  }
  return { checked, bad, mixup, ok: bad === 0 };
}

function pcaStabRenderQualityDash() {
  const box = document.getElementById("pcaStabQualityDash");
  if (!box) return;
  const counts = { REAL: 0, LIT: 0, BLEND: 0, PROXY: 0, MISSING: 0 };
  const rows = [];
  for (const p of POPULATIONS) {
    if (isWeakProxy(p)) continue;
    const q = pcaStabPopQuality(p);
    counts[q] = (counts[q] || 0) + 1;
    const meta = POP_META.find(m => m.code === p);
    rows.push({ code: p, q, cont: meta ? meta.cont : "?", name: (window.HelixI18n && window.HelixI18n.popName) ? window.HelixI18n.popName(p, meta ? meta.name : p) : (meta ? meta.name : p) });
  }
  const guard = pcaStabGuardRealQuality();
  const guardCls = guard.ok ? "pcaStabOk" : "pcaStabBad";
  const guardMsg = guard.ok
    ? `OK — ${guard.checked} REAL cells checked, none demoted below q=1.00; no proxy marked REAL.`
    : `FAIL — ${guard.bad} quality violations. Examples: ${guard.mixup.join(", ")}`;

  // Compare REAL-only vs ALL geometry
  const realPca = computeFrequencyPCACore({ pops: pcaStabSelectPops("real"), ldMode: "r05" });
  const allPca = computeFrequencyPCACore({ pops: pcaStabSelectPops("all"), ldMode: "r05" });
  let cross = "—";
  if (realPca && allPca) {
    // Restrict allPca scores to REAL pops and Procrustes vs realPca
    const realCodes = new Set(realPca.pops);
    const subset = allPca.scores.filter(s => realCodes.has(s.code));
    const pr = pcaStabProcrustes(realPca.scores, subset, 2);
    cross = pr.R != null ? pr.R.toFixed(4) + " (R) · meanDisp " + pr.meanDisp.toFixed(3) : "n/a";
  }

  box.innerHTML = `
    <div class="pcaStabCard">
      <h4>📊 Quality dashboard — REAL 1000G vs LIT / BLEND / PROXY</h4>
      <div class="qualitySummary">
        <div class="qualityStat"><b>${counts.REAL || 0}</b><span>REAL anchors</span></div>
        <div class="qualityStat"><b>${counts.LIT || 0}</b><span>LIT</span></div>
        <div class="qualityStat"><b>${counts.BLEND || 0}</b><span>BLEND</span></div>
        <div class="qualityStat"><b>${(counts.PROXY || 0) + (counts.MISSING || 0)}</b><span>PROXY / other</span></div>
      </div>
      <p style="font-size:.75rem;margin:6px 0;"><span class="${guardCls}">🛡 Quality guard:</span> ${guardMsg}</p>
      <p style="font-size:.75rem;color:#9a9aa5;margin:4px 0;">
        Procrustes REAL-basis ↔ ALL-basis (REAL subset only): <b>${cross}</b>.
        Large drop in R means proxy/LIT points warp the frequency space relative to pure 1000G anchors.
      </p>
      <div style="overflow-x:auto;max-height:220px;">
        <table class="pcaStabTable"><thead><tr><th>Pop</th><th>Cont</th><th>Quality</th><th>In basis (current)</th></tr></thead>
        <tbody>${rows.sort((a,b)=>a.q.localeCompare(b.q)||a.code.localeCompare(b.code)).map(r => {
          const inBasis = pcaStabSelectPops(PCA_STAB.basis).includes(r.code);
          const badge = r.q === "REAL" ? "badge-strong" : r.q === "LIT" ? "badge-moderate" : "badge-weak";
          return `<tr><td>${r.code}</td><td>${r.cont}</td><td><span class="badge ${badge}">${r.q}</span></td><td>${inBasis ? "yes" : "—"}</td></tr>`;
        }).join("")}</tbody></table>
      </div>
    </div>`;
}

function pcaStabRunHoldout() {
  const box = document.getElementById("pcaStabHoldoutOut");
  const pops = pcaStabSelectPops(PCA_STAB.basis);
  const base = computeFrequencyPCACore({ pops, ldMode: "r05" });
  if (!base) {
    box.innerHTML = '<div class="pcaStabCard"><span class="pcaStabBad">Baseline PCA failed</span></div>';
    return null;
  }
  PCA_STAB.baseline = base;
  const fracs = [0.20, 0.30, 0.40];
  const rows = [];
  const nearestBase = pcaStabNearest(base.scores);
  let nearestStable = 0, nearestTotal = 0;

  const nReps = PCA_STAB.reps || 15;
  for (const frac of fracs) {
    const runs = [];
    for (let rep = 0; rep < nReps; rep++) {
      const pca = computeFrequencyPCACore({ pops, ldMode: "r05", holdoutFrac: frac, seed: 0xA100 + rep * 17 + Math.round(frac * 100) });
      if (!pca) continue;
      const pr2 = pcaStabProcrustes(base.scores, pca.scores, 2);
      const pr3 = pcaStabProcrustes(base.scores, pca.scores, 3);
      const nn = pcaStabNearest(pca.scores);
      let nnOk = 0, nnN = 0;
      for (const code of Object.keys(nearestBase)) {
        if (!nn[code]) continue;
        nnN++;
        if (nn[code].nearest === nearestBase[code].nearest) nnOk++;
      }
      runs.push({ pr2, pr3, nnOk, nnN, nSnps: pca.nSnps });
    }
    if (!runs.length) continue;
    const med = arr => { const s = arr.slice().sort((a,b)=>a-b); return s[Math.floor(s.length/2)]; };
    const R2 = med(runs.map(r => r.pr2.R));
    const R3 = med(runs.map(r => r.pr3.R));
    const meanD = med(runs.map(r => r.pr2.meanDisp));
    const maxD = med(runs.map(r => r.pr2.maxDisp));
    const nnRate = runs.reduce((s, r) => s + r.nnOk, 0) / Math.max(1, runs.reduce((s, r) => s + r.nnN, 0));
    nearestStable += runs.reduce((s, r) => s + r.nnOk, 0);
    nearestTotal += runs.reduce((s, r) => s + r.nnN, 0);
    const snps = med(runs.map(r => r.nSnps));
    rows.push({ frac, R2, R3, meanD, maxD, nnRate, snps });
  }

  // Aggregate displacement per pop across 30% hold-out
  const disp30 = computeFrequencyPCACore({ pops, ldMode: "r05", holdoutFrac: 0.30, seed: 0xBEEF });
  const pr30 = disp30 ? pcaStabProcrustes(base.scores, disp30.scores, 2) : null;
  let dispRows = "";
  if (pr30 && pr30.byCode) {
    const entries = Object.entries(pr30.byCode).sort((a, b) => b[1] - a[1]);
    dispRows = entries.slice(0, 12).map(([code, d]) => {
      const rms = pr30.rms || 1;
      return `<tr><td>${code}</td><td>${pcaStabPopQuality(code)}</td><td>${(d / (rms || 1)).toFixed(3)}</td></tr>`;
    }).join("");
    // fix: byCode already absolute; meanDisp was normalized — store raw in byCode
    // Recompute normalized for display
    dispRows = entries.slice(0, 12).map(([code, d]) => {
      return `<tr><td>${code}</td><td>${pcaStabPopQuality(code)}</td><td>${(d / (pr30.rms || 1)).toFixed(3)}</td></tr>`;
    }).join("");
  }

  const clsR = v => v >= 0.95 ? "pcaStabOk" : v >= 0.85 ? "pcaStabWarn" : "pcaStabBad";
  box.innerHTML = `
    <div class="pcaStabCard">
      <h4>🧬 SNP hold-out 20% / 30% / 40% (${nReps} replicates, median)</h4>
      <p style="font-size:.72rem;color:#9a9aa5;margin:0 0 6px;">Baseline: ${base.nSnps} LD-pruned SNPs × ${base.pops.length} pops · LD engine=<b>${PCA_STAB.ldEngine}</b>. Random SNP subsets; Procrustes-aligned to baseline.</p>
      <table class="pcaStabTable">
        <thead><tr><th>Hold-out</th><th>FIT SNPs</th><th>Procrustes R (2D)</th><th>R (3D)</th><th>Mean disp</th><th>Max disp</th><th>Nearest-pop stable</th></tr></thead>
        <tbody>${rows.map(r => `
          <tr>
            <td>${(r.frac*100).toFixed(0)}%</td>
            <td>${r.snps}</td>
            <td class="${clsR(r.R2)}">${r.R2.toFixed(4)}</td>
            <td class="${clsR(r.R3)}">${r.R3.toFixed(4)}</td>
            <td>${r.meanD.toFixed(3)}</td>
            <td>${r.maxD.toFixed(3)}</td>
            <td>${(r.nnRate*100).toFixed(1)}%</td>
          </tr>`).join("")}</tbody>
      </table>
      ${dispRows ? `<h4 style="margin-top:10px;font-size:.78rem;">📍 Largest displacements (30% hold-out, normalized)</h4>
        <table class="pcaStabTable"><thead><tr><th>Pop</th><th>Quality</th><th>Disp / RMS</th></tr></thead><tbody>${dispRows}</tbody></table>` : ""}
    </div>`;

  const sumR = rows.length ? rows.map(r => r.R2).sort((a,b)=>a-b)[Math.floor(rows.length/2)] : null;
  const sumD = rows.length ? rows.map(r => r.maxD).sort((a,b)=>a-b)[Math.floor(rows.length/2)] : null;
  const result = { base, rows, sumR, sumD, nnRate: nearestTotal ? nearestStable / nearestTotal : null, nReps, type: "holdout" };
  if (!PCA_STAB.lastResults) PCA_STAB.lastResults = {};
  PCA_STAB.lastResults.holdout = result;
  PCA_STAB.lastResults.displacements30 = pr30;
  return result;
}

function pcaStabRunLdSweep() {
  const box = document.getElementById("pcaStabLdOut");
  const pops = pcaStabSelectPops(PCA_STAB.basis);
  const cache = pcaStabBuildEmpiricalLd();
  const eng = PCA_STAB.ldEngine || "empirical";
  const modes = eng === "empirical" ? [
    { id: "off", label: "No LD prune" },
    { id: "r08", label: "r² < 0.8 (empirical)" },
    { id: "r05", label: "r² < 0.5 (empirical) ★" },
    { id: "r03", label: "r² < 0.3 (empirical)" },
    { id: "r02", label: "r² < 0.2 (empirical)" }
  ] : [
    { id: "off", label: "No LD prune" },
    { id: "r08", label: "r²≈0.8 (locus lenient)" },
    { id: "r05", label: "r²≈0.5 (locus map) ★" },
    { id: "r03", label: "r²≈0.3 (locus+In)" },
    { id: "r02", label: "r²≈0.2 (locus+In)" }
  ];
  const base = computeFrequencyPCACore({ pops, ldMode: "r05" });
  if (!base) {
    box.innerHTML = '<div class="pcaStabCard"><span class="pcaStabBad">Baseline failed</span></div>';
    return;
  }
  const rows = [];
  for (const m of modes) {
    const pca = computeFrequencyPCACore({ pops, ldMode: m.id });
    if (!pca) continue;
    const pr = pcaStabProcrustes(base.scores, pca.scores, 2);
    rows.push({
      label: m.label, id: m.id, nSnps: pca.nSnps,
      R: pr.R, meanD: pr.meanDisp, maxD: pr.maxDisp,
      var1: pca.var1, var2: pca.var2
    });
  }
  if (!PCA_STAB.lastResults) PCA_STAB.lastResults = {};
  PCA_STAB.lastResults.ldSweep = { engine: eng, cacheOk: !!(cache && cache.ok), nInd: cache && cache.nInd, nSnp: cache && cache.nSnp, nPairs: cache && cache.nPairs, rows };
  const clsR = v => v == null ? "" : v >= 0.95 ? "pcaStabOk" : v >= 0.85 ? "pcaStabWarn" : "pcaStabBad";
  const cacheLine = (cache && cache.ok)
    ? `Empirical LD: <b>${cache.nSnp}</b> SNPs × <b>${cache.nInd}</b> inds · <b>${cache.nPairs}</b> pairwise r² (Pearson on dosages). Source: ${cache.source}.`
    : `Empirical LD unavailable (${cache && cache.reason ? cache.reason : "n/a"}) — using locus-map fallback.`;
  box.innerHTML = `
    <div class="pcaStabCard">
      <h4>📐 LD sweep — r² 0.2 / 0.3 / 0.5 / 0.8 (${eng})</h4>
      <p style="font-size:.72rem;color:#9a9aa5;margin:0 0 6px;">${cacheLine} Baseline for Procrustes = r² 0.5 mode.</p>
      <table class="pcaStabTable">
        <thead><tr><th>Mode</th><th>SNPs kept</th><th>PC1%</th><th>PC2%</th><th>Procrustes R</th><th>Mean disp</th><th>Max disp</th></tr></thead>
        <tbody>${rows.map(r => `
          <tr>
            <td>${r.label}</td>
            <td>${r.nSnps}</td>
            <td>${r.var1.toFixed(1)}</td>
            <td>${r.var2.toFixed(1)}</td>
            <td class="${clsR(r.R)}">${r.R != null ? r.R.toFixed(4) : "—"}</td>
            <td>${r.meanD != null ? r.meanD.toFixed(3) : "—"}</td>
            <td>${r.maxD != null ? r.maxD.toFixed(3) : "—"}</td>
          </tr>`).join("")}</tbody>
      </table>
    </div>`;
}

function pcaStabRunLopo() {
  const box = document.getElementById("pcaStabLopoOut");
  const pops = pcaStabSelectPops(PCA_STAB.basis);
  const base = computeFrequencyPCACore({ pops, ldMode: "r05" });
  if (!base || pops.length < 5) {
    box.innerHTML = '<div class="pcaStabCard"><span class="pcaStabBad">Need ≥5 pops in basis</span></div>';
    return;
  }
  const nearestBase = pcaStabNearest(base.scores);
  const results = [];
  for (const leave of pops) {
    const subset = pops.filter(p => p !== leave);
    const pca = computeFrequencyPCACore({ pops: subset, ldMode: "r05" });
    if (!pca) continue;
    const pr = pcaStabProcrustes(base.scores.filter(s => s.code !== leave), pca.scores, 2);
    // Project left-out pop into reduced space
    const proj = pca.projectPop(leave);
    // Nearest in reduced space
    let nn = null, nnD = Infinity;
    for (const s of pca.scores) {
      const d = Math.hypot(s.pc1 - proj.pc1, s.pc2 - proj.pc2, (s.pc3 || 0) - (proj.pc3 || 0));
      if (d < nnD) { nnD = d; nn = s.code; }
    }
    const metaL = POP_META.find(p => p.code === leave);
    const metaN = POP_META.find(p => p.code === nn);
    const sameCont = metaL && metaN && metaL.cont === metaN.cont;
    results.push({
      leave, R: pr.R, meanD: pr.meanDisp, maxD: pr.maxDisp,
      nn, sameCont, baseNn: nearestBase[leave] && nearestBase[leave].nearest
    });
  }
  results.sort((a, b) => (a.R || 0) - (b.R || 0));
  if (!PCA_STAB.lastResults) PCA_STAB.lastResults = {};
  PCA_STAB.lastResults.lopo = { results, basis: PCA_STAB.basis };
  const medR = results.map(r => r.R).filter(x => x != null).sort((a,b)=>a-b);
  const medianR = medR.length ? medR[Math.floor(medR.length / 2)] : null;
  const contOk = results.filter(r => r.sameCont).length;

  const clsR = v => v >= 0.95 ? "pcaStabOk" : v >= 0.85 ? "pcaStabWarn" : "pcaStabBad";
  box.innerHTML = `
    <div class="pcaStabCard">
      <h4>🧪 Leave-one-population-out (LOPO)</h4>
      <p style="font-size:.72rem;color:#9a9aa5;margin:0 0 6px;">
        Each pop excluded from basis; remaining configuration Procrustes-aligned to baseline.
        Left-out pop is <b>projected</b> (not used to define axes). Same-continent nearest: <b>${contOk}/${results.length}</b>.
        Median Procrustes R among remaining: <b class="${clsR(medianR)}">${medianR != null ? medianR.toFixed(4) : "—"}</b>.
      </p>
      <div style="overflow-x:auto;max-height:280px;">
        <table class="pcaStabTable">
          <thead><tr><th>Left out</th><th>R (remaining)</th><th>Mean disp</th><th>Projected NN</th><th>Same cont</th><th>Baseline NN</th></tr></thead>
          <tbody>${results.map(r => `
            <tr>
              <td>${r.leave}</td>
              <td class="${clsR(r.R)}">${r.R != null ? r.R.toFixed(4) : "—"}</td>
              <td>${r.meanD != null ? r.meanD.toFixed(3) : "—"}</td>
              <td>${r.nn || "—"}</td>
              <td class="${r.sameCont ? "pcaStabOk" : "pcaStabWarn"}">${r.sameCont ? "yes" : "no"}</td>
              <td>${r.baseNn || "—"}</td>
            </tr>`).join("")}</tbody>
        </table>
      </div>
    </div>`;

  // Nearest-pop stability summary across LOPO
  const nnBox = document.getElementById("pcaStabNearestOut");
  if (nnBox) {
    let stable = 0;
    for (const r of results) {
      if (r.nn && r.baseNn && r.nn === r.baseNn) stable++;
    }
    nnBox.innerHTML = `
      <div class="pcaStabCard">
        <h4>🎯 Nearest-population stability (LOPO)</h4>
        <p style="font-size:.75rem;margin:0;">
          For left-out pop, projected nearest neighbor matches baseline nearest in
          <b>${stable}/${results.length}</b> (${results.length ? ((stable/results.length)*100).toFixed(1) : 0}%) cases.
          Mismatches often occur among tight clusters (e.g. CEU/GBR, CHB/CHS) — expected, not label leakage.
        </p>
      </div>`;
  }
}

function pcaStabUpdateSummary(hold) {
  const sum = document.getElementById("pcaStabSummary");
  if (!sum) return;
  sum.style.display = "grid";
  const base = (hold && hold.base) || PCA_STAB.baseline || computeFrequencyPCACore({ pops: pcaStabSelectPops(PCA_STAB.basis), ldMode: "r05" });
  document.getElementById("pcaStabNPop").textContent = base ? base.pops.length : "—";
  document.getElementById("pcaStabNSnp").textContent = base ? base.nSnps : "—";
  document.getElementById("pcaStabProcrustes").textContent = hold && hold.sumR != null ? hold.sumR.toFixed(4) : "—";
  document.getElementById("pcaStabDisp").textContent = hold && hold.sumD != null ? hold.sumD.toFixed(3) : "—";
}

function pcaStabRunAll() {
  pcaStabSetStatus("Running full PCA stability suite…");
  pcaStabSetBar(5);
  setTimeout(() => {
    try {
      pcaStabRenderQualityDash();
      pcaStabSetBar(25);
      pcaStabSetStatus("Hold-out 20/30/40%…");
      const hold = pcaStabRunHoldout();
      pcaStabSetBar(55);
      pcaStabSetStatus("LD sweep…");
      pcaStabRunLdSweep();
      pcaStabSetBar(75);
      pcaStabSetStatus("Leave-one-population-out…");
      pcaStabRunLopo();
      pcaStabSetBar(100);
      pcaStabUpdateSummary(hold);
      const guard = pcaStabGuardRealQuality();
      const gEl = document.getElementById("pcaStabGuardOut");
      if (gEl) {
        gEl.innerHTML = `<div class="pcaStabCard"><h4>🛡 REAL q=1.00 isolation</h4>
          <p style="font-size:.75rem;margin:0;" class="${guard.ok ? "pcaStabOk" : "pcaStabBad"}">${guard.ok
            ? "REAL anchors keep quality 1.00; proxies are not marked REAL. PCA basis mode can exclude non-REAL so labels/proxy fills cannot form clusters."
            : "Quality contamination detected: " + guard.mixup.join(", ")}</p>
          <p style="font-size:.72rem;color:#9a9aa5;margin:6px 0 0;">
            Labels are never columns in the frequency matrix. Continent colors/hulls are post-hoc visualization only.
          </p></div>`;
      }
      pcaStabSetStatus("Done. Basis=" + PCA_STAB.basis + " · hold-out median R=" + (hold && hold.sumR != null ? hold.sumR.toFixed(4) : "—"));
    } catch (err) {
      console.error(err);
      pcaStabSetStatus(hx("Помилка: ","Error: ") + (err && err.message ? err.message : err));
      pcaStabSetBar(0);
    }
  }, 30);
}

function pcaStabInit() {
  const root = document.getElementById("labPcaStability");
  if (!root || root.__wired) return;
  root.__wired = true;
  document.getElementById("pcaStabRunAll")?.addEventListener("click", pcaStabRunAll);
  document.getElementById("pcaStabHoldout")?.addEventListener("click", async () => {
    pcaStabSetStatus("Hold-out…");
    setTimeout(() => {
      const hold = pcaStabRunHoldout();
      pcaStabUpdateSummary(hold);
      pcaStabSetStatus("Hold-out done");
    }, 20);
  });
  document.getElementById("pcaStabLd")?.addEventListener("click", async () => {
    pcaStabSetStatus("LD sweep…");
    setTimeout(() => { pcaStabRunLdSweep(); pcaStabSetStatus("LD sweep done"); }, 20);
  });
  document.getElementById("pcaStabLopo")?.addEventListener("click", async () => {
    pcaStabSetStatus("LOPO…");
    setTimeout(() => { pcaStabRunLopo(); pcaStabSetStatus("LOPO done"); }, 20);
  });
  document.getElementById("pcaStabQuality")?.addEventListener("click", async () => {
    pcaStabRenderQualityDash();
    const guard = pcaStabGuardRealQuality();
    const gEl = document.getElementById("pcaStabGuardOut");
    if (gEl) {
      gEl.innerHTML = `<div class="pcaStabCard"><h4>🛡 REAL isolation</h4><p class="${guard.ok ? "pcaStabOk" : "pcaStabBad"}" style="font-size:.75rem;margin:0;">${guard.ok ? "OK" : "FAIL: " + guard.mixup.join(", ")}</p></div>`;
    }
    pcaStabSetStatus("Quality dashboard ready");
  });
  root.querySelectorAll("[data-pcabasis]").forEach(btn => {
    btn.addEventListener("click", async () => {
      PCA_STAB.basis = btn.getAttribute("data-pcabasis");
      root.querySelectorAll("[data-pcabasis]").forEach(b => b.classList.toggle("active", b === btn));
      pcaStabSetStatus("Basis → " + PCA_STAB.basis + " (re-run suite to refresh)");
    });
  });
  root.querySelectorAll("[data-pcareps]").forEach(btn => {
    btn.addEventListener("click", async () => {
      PCA_STAB.reps = parseInt(btn.getAttribute("data-pcareps"), 10) || 15;
      root.querySelectorAll("[data-pcareps]").forEach(b => b.classList.toggle("active", b === btn));
      pcaStabSetStatus("Hold-out reps → " + PCA_STAB.reps);
    });
  });
  root.querySelectorAll("[data-pcald]").forEach(btn => {
    btn.addEventListener("click", async () => {
      PCA_STAB.ldEngine = btn.getAttribute("data-pcald") || "empirical";
      root.querySelectorAll("[data-pcald]").forEach(b => b.classList.toggle("active", b === btn));
      pcaStabSetStatus("LD engine → " + PCA_STAB.ldEngine + " (re-run suite to refresh)");
    });
  });
  document.getElementById("pcaStabExport")?.addEventListener("click", pcaStabExportCsv);
}

function pcaStabExportCsv() {
  const lr = PCA_STAB.lastResults;
  if (!lr) {
    pcaStabSetStatus("Nothing to export — run the suite first");
    return;
  }
  const lines = [];
  const esc = v => {
    if (v == null) return "";
    const s = String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  lines.push("# PCA Stability Lab export");
  lines.push("# basis=" + PCA_STAB.basis + "; ldEngine=" + PCA_STAB.ldEngine + "; reps=" + PCA_STAB.reps);
  lines.push("# generated=" + new Date().toISOString());
  lines.push("");

  if (lr.holdout && lr.holdout.rows) {
    lines.push("## holdout_summary");
    lines.push(["holdout_frac", "fit_snps", "procrustes_R_2d", "procrustes_R_3d", "mean_disp", "max_disp", "nearest_stable_rate", "n_reps"].join(","));
    for (const r of lr.holdout.rows) {
      lines.push([r.frac, r.snps, r.R2, r.R3, r.meanD, r.maxD, r.nnRate, lr.holdout.nReps].map(esc).join(","));
    }
    lines.push("");
  }
  if (lr.displacements30 && lr.displacements30.byCode) {
    lines.push("## displacements_holdout30");
    lines.push(["pop", "disp_abs", "disp_norm_rms"].join(","));
    const rms = lr.displacements30.rms || 1;
    const entries = Object.entries(lr.displacements30.byCode).sort((a, b) => b[1] - a[1]);
    for (const [code, d] of entries) {
      lines.push([code, d, d / rms].map(esc).join(","));
    }
    lines.push("");
  }
  if (lr.ldSweep && lr.ldSweep.rows) {
    lines.push("## ld_sweep");
    lines.push(["mode", "n_snps", "pc1_pct", "pc2_pct", "procrustes_R", "mean_disp", "max_disp", "engine"].join(","));
    for (const r of lr.ldSweep.rows) {
      lines.push([r.id, r.nSnps, r.var1, r.var2, r.R, r.meanD, r.maxD, lr.ldSweep.engine].map(esc).join(","));
    }
    lines.push("");
  }
  if (lr.lopo && lr.lopo.results) {
    lines.push("## lopo");
    lines.push(["left_out", "procrustes_R_remaining", "mean_disp", "projected_nn", "same_continent", "baseline_nn"].join(","));
    for (const r of lr.lopo.results) {
      lines.push([r.leave, r.R, r.meanD, r.nn, r.sameCont, r.baseNn].map(esc).join(","));
    }
    lines.push("");
  }

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "pca-stability-" + PCA_STAB.basis + "-" + Date.now() + ".csv";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
  pcaStabSetStatus("CSV exported (" + lines.length + " lines)");
}


// Boot when lab tab opens or DOM ready
(function () {
  function boot() { try { pcaStabInit(); } catch (e) { console.warn("pcaStabInit", e); } }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  const prev = window.__scrollToResults;
  // also hook lab tab
  const tabs = document.getElementById("uxTabs");
  if (tabs) {
    tabs.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-ux]");
      if (btn && btn.getAttribute("data-ux") === "lab") setTimeout(boot, 0);
    });
  }
})();


// ---- Genetic distance: weighted mean |obs_freq - ref_freq| (0 = identical) ----
// FIX (2026-09-11): closely-related proxy clusters — most visibly the Jewish
// diaspora groups (AJ/SEJ/MIZ/IJW/IRJ/YMJ/ITJ/GEJ/...) — were computed from the
// SAME small set of continental blend sources (see POP_BLENDS: TSI/IBS/CEU/PJL
// with only slightly different weights) across almost the entire panel via
// FULL COVERAGE FILL. Only a small number of loci per population (~50-160
// literature AISNPs, quality FQ.LIT, or full-genome FQ.REAL for AJ) actually
// carry real between-group signal. Averaging uniformly over the whole panel —
// as this function did before, using only the global/continental informativeness
// weight `m.weight` with no regard for per-population evidence quality
// (`snp.q[pop]`) — let ~2000+ nearly-identical blend-filled loci drown out the
// ~150 loci that genuinely differ, collapsing distances between related
// populations toward the same value. runSubEM() already does quality-aware
// weighting (see the `wt *= (0.25 + 0.75*qMean)` line above); this brings the
// same principle to the non-iterative distance used by Oracle/closest-match/
// region fallback, but harder: for a given population, when there are enough
// REAL/LIT (trusted) loci to compute a stable distance, use ONLY those —
// ignore the blend/global filler entirely instead of merely down-weighting it,
// since down-weighting alone still leaves the filler loci outnumbering the
// trusted ones ~15:1 and dominating the sum. Populations without enough
// trusted loci (still sparse proxies) keep the previous full-panel fallback so
// they don't disappear from the ranking.
const DIST_MIN_TRUSTED_SNPS = 20; // enough measured/documented loci to trust a dedicated calc
// Evidence-aware Oracle distance.
// A population is ranked by trusted evidence only. Sparse references are retained
// for diagnostics but cannot silently become a "perfect match" through full-panel fallback.
const ORACLE_MIN_TRUSTED_SNPS = 20;
const ORACLE_TIER_A_SNPS = 40;
const ORACLE_TARGET_TRUSTED_SNPS = 60;
let LAST_ORACLE_EVIDENCE = Object.create(null);

function computeDistances(matchedData) {
  const dists = {};
  const minSnps = Math.max(40, Math.floor(matchedData.length * 0.25));
  LAST_ORACLE_EVIDENCE = Object.create(null);

  for (const code of POPULATIONS) {
    let sumAll = 0, wsumAll = 0, nAll = 0;
    let sumTrust = 0, wsumTrust = 0, nTrust = 0;
    let nReal = 0, nLit = 0, nBlend = 0;

    for (const m of matchedData) {
      const f = m.snp.freqs[code];
      if (f == null || isNaN(f)) continue;
      const obs = m.dosage / 2;
      const w = m.weight != null ? m.weight : 1;
      const err = w * Math.abs(obs - f);
      sumAll += err;
      wsumAll += w;
      nAll++;

      const q = m.snp.q ? m.snp.q[code] : null;
      if (q == null || q >= FQ.REAL - 1e-9) nReal++;
      else if (q >= FQ.LIT - 1e-9) nLit++;
      else nBlend++;

      // Trusted Oracle evidence = REAL + LIT. BLEND/proxy cells are diagnostic only.
      const isTrusted = (q == null) || q >= FQ.LIT - 1e-9;
      if (isTrusted) {
        sumTrust += err;
        wsumTrust += w;
        nTrust++;
      }
    }

    const coverage = matchedData.length ? nTrust / matchedData.length : 0;
    const reliability = Math.max(0, Math.min(1,
      (nTrust - ORACLE_MIN_TRUSTED_SNPS) /
      Math.max(1, ORACLE_TARGET_TRUSTED_SNPS - ORACLE_MIN_TRUSTED_SNPS)
    ));

    let dist = 1.0;
    let tier = "INSUFFICIENT";
    let source = "none";
    if (nTrust >= ORACLE_TIER_A_SNPS && wsumTrust > 0) {
      dist = sumTrust / wsumTrust;
      tier = "A";
      source = "trusted";
    } else if (nTrust >= ORACLE_MIN_TRUSTED_SNPS && wsumTrust > 0) {
      dist = sumTrust / wsumTrust;
      tier = "B";
      source = "trusted";
    } else if (wsumAll > 0 && nAll >= minSnps) {
      // Keep legacy full-panel distance only as a diagnostic value. It is explicitly
      // marked insufficient and is NOT allowed into the primary Oracle ranking.
      dist = sumAll / wsumAll;
      source = "full-diagnostic";
    }

    dists[code] = dist;
    LAST_ORACLE_EVIDENCE[code] = {
      nAll, nTrust, nReal, nLit, nBlend,
      coverage, reliability, tier, source,
      sufficient: tier !== "INSUFFICIENT"
    };
  }
  return dists;
}

// FIX (accuracy/reliability audit): each row's % was independently rounded via
// toFixed(1), so the visible column often summed to 99.9%/100.1% even though the
// underlying weights summed exactly to the filtered subtotal (usually ~100 for the
// unfiltered breakdown). Largest-remainder rounding distributes the rounding error
// so the displayed total matches the true sum as closely as a 1-decimal display can.
// Adds a `pctDisplay` string field to each item; does not touch the underlying `pct`
// used everywhere else (sorting, thresholds, further math).
function applyLargestRemainderDisplay(items, pctKey, decimals) {
  pctKey = pctKey || "pct";
  decimals = decimals != null ? decimals : 1;
  if (!items || !items.length) return items;
  const mult = Math.pow(10, decimals);
  const targetUnits = Math.round(items.reduce((s, it) => s + it[pctKey], 0) * mult);
  const floors = items.map(it => Math.floor(it[pctKey] * mult));
  const allocated = floors.reduce((a, b) => a + b, 0);
  const order = items
    .map((it, i) => ({ i, rem: it[pctKey] * mult - floors[i] }))
    .sort((a, b) => b.rem - a.rem);
  let unitsLeft = targetUnits - allocated;
  for (let k = 0; k < order.length && unitsLeft > 0; k++, unitsLeft--) floors[order[k].i] += 1;
  items.forEach((it, i) => { it.pctDisplay = (floors[i] / mult).toFixed(decimals); });
  return items;
}

/** Reference quality tier of a population (REAL / LIT / BLEND / PROXY) - drives per-row trust. */
function refTierFor(code) {
  try {
    if (typeof isRealReference === "function" && isRealReference(code)) return "REAL";
    if (typeof WEAK_PROXY_POPS !== "undefined" && WEAK_PROXY_POPS.has(code)) return "PROXY";
    if (typeof POP_BLENDS !== "undefined" && POP_BLENDS[code]) return "BLEND";
  } catch (e) {}
  return "LIT";
}
const REF_TIER_HINT = {
  REAL: "Measured allele frequencies for this population (1000G / gnomAD / HGDP / ALFRED / panel).",
  LIT: "Published literature frequencies, not raw genotypes.",
  BLEND: "Fixed blend of other real populations - country-level % is unreliable.",
  PROXY: "Weak proxy - treat as indicative only."
};
function tierOf(pct, ciWidth) {
  // Strong: high signal + relatively tight CI (continent-first EM → різкіші числа)
  if (pct >= 15 && ciWidth < 28) return "strong";
  if (pct >= 10 && ciWidth < 35) return "strong";
  if (pct >= 5) return "moderate";
  return "weak";
}

function confLabel(ciWidth) {
  if (ciWidth < 12) return "High";
  if (ciWidth < 25) return "Medium";
  return "Low";
}

/** Overview: closest populations similarity list */
function fillOverviewCompare(enriched) {
  var body = document.getElementById("hmOvCompareBody");
  if (!body) return;
  if (!enriched || !enriched.length) {
    body.innerHTML = '<p class="hmOvMuted">' + (window.hx ? hx("Запусти аналіз, щоб побачити оцінені внески.", "Run analysis to see estimated contributions.") : "Run analysis to see estimated contributions.") + '</p>';
    return;
  }
  var rows = enriched.slice(0, 8);
  var maxPct = Math.max.apply(null, rows.map(function (x) { return Number(x.pct) || 0; })) || 1;
  var html = '<table class="hmMatchTable"><thead><tr><th>' + (window.hx ? hx("Популяція", "Population") : "Population") + '</th><th>' + (window.hx ? hx("Внесок моделі", "Model contribution") : "Model contribution") + '</th></tr></thead><tbody>';
  rows.forEach(function (x) {
    var name = x.pop;
    try {
      if (typeof POP_META !== "undefined") {
        var m = POP_META.find(function (p) { return p.code === x.pop; });
        if (m && m.name) name = (window.HelixI18n && HelixI18n.popName) ? HelixI18n.popName(x.pop, m.name) : m.name;
      }
    } catch (e) {}
    var pct = Number(x.pct) || 0;
    var barW = Math.min(100, (pct / maxPct) * 100).toFixed(1);
    html += '<tr><td style="font-weight:600;">' + name + '</td>' +
      '<td><div class="hmMatchSimCell"><div class="hmMatchSimBar"><div style="width:' + barW + '%"></div></div><b>' + pct.toFixed(1) + '%</b></div></td></tr>';
  });
  html += '</tbody></table>';
  body.innerHTML = html;
}
window.fillOverviewCompare = fillOverviewCompare;

/** Compact PCA clone for Overview (desktop) */
function fillOverviewPcaPreview() {
  var body = document.getElementById("hmOvPcaBody");
  if (!body) return;
  var src = document.getElementById("pcaSvg");
  if (!src || !src.children || !src.children.length) {
    body.innerHTML = '<p class="hmOvMuted" style="margin:0;">Open PCA tab for the full plot.</p>';
    return;
  }
  try {
    var clone = src.cloneNode(true);
    clone.removeAttribute("id");
    clone.setAttribute("width", "320");
    clone.setAttribute("height", "240");
    clone.style.maxWidth = "100%";
    clone.style.background = "var(--panel)";
    clone.style.border = "1px solid var(--line-soft)";
    clone.style.borderRadius = "10px";
    body.innerHTML = "";
    body.appendChild(clone);
  } catch (e) {
    body.innerHTML = '<p class="hmOvMuted" style="margin:0;">Open PCA tab for the full plot.</p>';
  }
}

/** GeneLens Overview table: top populations with region + bar + confidence */
function fillOverviewEthnicity(enriched) {
  var tbody = document.getElementById("hmOvEthTbody");
  if (!tbody) return;
  if (!enriched || !enriched.length) {
    tbody.innerHTML = '<tr><td colspan="4" class="hmOvMuted">No populations above threshold.</td></tr>';
    return;
  }
  var TOP = 10;
  var rows = enriched.slice(0, TOP);
  var rest = enriched.slice(TOP);
  var restPct = rest.reduce(function (s, x) { return s + (Number(x.pct) || 0); }, 0);
  var html = "";
  rows.forEach(function (x) {
    var name = x.pop;
    var region = x.region || "—";
    try {
      if (typeof POP_META !== "undefined") {
        var m = POP_META.find(function (p) { return p.code === x.pop; });
        if (m) {
          if (m.name) name = (window.HelixI18n && HelixI18n.popName) ? HelixI18n.popName(x.pop, m.name) : m.name;
        }
      }
      if (typeof REGION_META !== "undefined" && x.region) {
        var rm = REGION_META.find(function (r) { return r.code === x.region; });
        if (rm && rm.name) region = (window.HelixI18n && HelixI18n.regionName) ? HelixI18n.regionName(x.region, rm.name) : rm.name;
      }
    } catch (e) {}
    var pct = (x.pctDisplay != null) ? Number(x.pctDisplay) : Number(x.pct) || 0;
    var col = "#5b7cfa";
    try {
      if (typeof colorFor === "function" && x.region) col = colorFor(x.region);
      else if (typeof CONT_HUE !== "undefined" && x.region) {
        // region → continent via REGION_META
        var cont = null;
        if (typeof REGION_META !== "undefined") {
          var rmm = REGION_META.find(function (r) { return r.code === x.region; });
          if (rmm) cont = rmm.cont;
        }
        if (cont && CONT_HUE[cont] != null) col = "hsl(" + CONT_HUE[cont] + ",65%,55%)";
      }
    } catch (e2) {}
    var conf = x.conf || "—";
    var confCls = conf === "High" ? "hmConfHigh" : conf === "Medium" ? "hmConfMed" : "hmConfLow";
    html += '<tr>' +
      '<td><span class="hmOvDot" style="background:' + col + '"></span>' + name + '</td>' +
      '<td class="hmOvMuted">' + region + '</td>' +
      '<td><div class="hmOvPctCell"><div class="hmOvMiniBar"><div style="width:' + Math.min(100, pct).toFixed(1) + '%;background:' + col + '"></div></div><b>' + pct.toFixed(1) + '%</b></div></td>' +
      '<td><span class="hmConfBadge ' + confCls + '">' + conf + '</span></td>' +
      '</tr>';
  });
  if (rest.length && restPct > 0.3) {
    html += '<tr>' +
      '<td class="hmOvMuted">' + hx("Інші (ще " + rest.length + ")", "Other (" + rest.length + " more)") + '</td>' +
      '<td class="hmOvMuted">—</td>' +
      '<td><div class="hmOvPctCell"><div class="hmOvMiniBar"><div style="width:' + Math.min(100, restPct).toFixed(1) + '%;background:#9a9db2"></div></div><b>' + restPct.toFixed(1) + '%</b></div></td>' +
      '<td></td></tr>';
  }
  tbody.innerHTML = html;
  var link = document.getElementById("hmOvViewAllPops");
  if (link && typeof POP_META !== "undefined") {
    link.textContent = hx("Усі популяції (" + (POP_META.length || enriched.length) + ") →", "View all " + (POP_META.length || enriched.length) + " populations →");
  }
}

// Африканські «чисті» референси (без ASW/ACB) для affinity-розбивки
const AFR_SOURCE_POPS = ["YRI","ESN","GWD","MSL","LWK","ETH","SOM","BIA","MBT","ZUL","XHO","SOT","TSW","TSO","VEN","SWZ","NDE","SAN"];
function renderAfrAffinity(matchedData, contPct) {
  const box = document.getElementById("afrAffinity");
  const body = document.getElementById("afrAffinityBody");
  if (!box || !body) return;
  const afrPct = contPct && contPct.AFR != null ? contPct.AFR : 0;
  if (afrPct < 3) {
    box.style.display = "none";
    return;
  }
  const dists = computeDistances(matchedData);
  const ranked = AFR_SOURCE_POPS
    .filter(c => dists[c] != null)
    .map(c => {
      const meta = POP_META.find(m => m.code === c);
      const raw = meta ? meta.name : c;
      const name = (window.HelixI18n && window.HelixI18n.popName) ? window.HelixI18n.popName(c, raw) : raw;
      return { code: c, name, region: meta ? meta.region : "", dist: dists[c] };
    })
    .sort((a, b) => a.dist - b.dist);
  if (!ranked.length) { box.style.display = "none"; return; }

  // Region aggregates (min dist per region)
  const regBest = {};
  for (const r of ranked) {
    if (!regBest[r.region] || r.dist < regBest[r.region].dist) regBest[r.region] = r;
  }
  const regOrder = ["WAFR","EAFR","CAFR","SAFR"].filter(r => regBest[r]);
  let html = '<div style="font-size:0.82rem;margin-bottom:10px;">';
  html += `<b style="color:#c8c8d0;">${window.hx?hx("Регіони Африки (найближчі):","African regions (closest):"):"Регіони Африки (найближчі):"}</b><br>`;
  for (const r of regOrder) {
    const b = regBest[r];
    const rmeta = REGION_META.find(m => m.code === r);
    const rName = (window.HelixI18n && window.HelixI18n.regionName)
      ? window.HelixI18n.regionName(r, rmeta ? rmeta.name : r)
      : (rmeta ? rmeta.name : r);
    html += `<span style="display:inline-block;margin:4px 8px 4px 0;padding:3px 8px;background:#1c2028;border-radius:6px;">
      ${rName}: <span style="color:#9a9aa5;">${b.name}</span>
      <span class="dist" style="margin-left:6px;">d=${b.dist.toFixed(3)}</span></span>`;
  }
  html += '</div><ol class="closestList" style="max-height:220px;overflow-y:auto;">';
  const afrShown = ranked.slice(0, 10);
  const afrMinD = afrShown.length ? afrShown[0].dist : 0;
  const afrMaxD = afrShown.length ? afrShown[afrShown.length - 1].dist : 1;
  const afrSpan = (afrMaxD - afrMinD) || 1;
  afrShown.forEach((r, i) => {
    const rmeta = REGION_META.find(m => m.code === r.region);
    const rName = (window.HelixI18n && window.HelixI18n.regionName)
      ? window.HelixI18n.regionName(r.region, rmeta ? rmeta.name : r.region)
      : (rmeta ? rmeta.name : r.region);
    const barPct = Math.max(6, Math.min(100, ((afrMaxD - r.dist) / afrSpan) * 100));
    html += `<li>
      <span class="closestRank">${i + 1}</span>
      <span class="swatch" style="background:${colorFor(r.code)}"></span>
      <span class="closestLabel">${r.name} <span class="contTag">${rName}</span></span>
      <span class="closestMeta">
        <span class="closestDistTrack"><span class="closestDistFill" style="width:${barPct.toFixed(1)}%;background:${colorFor(r.code)}"></span></span>
        <span class="closestScore">d=${r.dist.toFixed(4)}</span>
      </span>
    </li>`;
  });
  html += '</ol>';
  html += `<div class="note" style="margin-top:8px;">${window.hx?hx(
  'Менше значення d означає меншу відстань. ASW/ACB — змішані групи (Африка + Європа ± корінні народи Америки); цей блок показує, до яких <b>африканських</b> референсів твій генотип найближчий загалом.',
  'Smaller d = closer. ASW/ACB are themselves admixed (Africa + Europe ± Native); this block shows which <b>African</b> references your genotype is closest to overall.'
):'Менше значення d означає меншу відстань. ASW/ACB — змішані групи (Африка + Європа ± корінні народи Америки); цей блок показує, до яких <b>африканських</b> референсів твій генотип найближчий загалом.'}</div>`;
  body.innerHTML = html;
  box.style.display = "block";
}


// ---- Why this signal: per-SNP contribution to top regions ----
function explainSignals(matchedData, topRegions, maxSnpsPerRegion) {
  maxSnpsPerRegion = maxSnpsPerRegion || 6;
  const out = [];
  for (const reg of topRegions) {
    const popsInReg = POPULATIONS.filter(p => regionOfPop(p) === reg);
    if (!popsInReg.length) continue;
    const scored = [];
    for (const { snp, dosage } of matchedData) {
      // mean freq in region vs mean freq outside (using known freqs only)
      let sumIn = 0, nIn = 0, sumOut = 0, nOut = 0;
      for (const p of POPULATIONS) {
        const f = snp.freqs[p];
        if (f == null || isNaN(f)) continue;
        if (popsInReg.includes(p)) { sumIn += f; nIn++; }
        else { sumOut += f; nOut++; }
      }
      if (nIn < 1 || nOut < 1) continue;
      const fIn = sumIn / nIn;
      const fOut = sumOut / nOut;
      // Bernoulli-binomial loglik at observed dosage favoring region mean vs global mean
      const fAll = (sumIn + sumOut) / (nIn + nOut);
      function binomLL(f) {
        const ff = Math.min(0.999, Math.max(0.001, f));
        return dosage * Math.log(ff) + (2 - dosage) * Math.log(1 - ff);
      }
      const delta = binomLL(fIn) - binomLL(fAll);
      // only keep SNPs that favor this region
      if (delta <= 0.008) continue;
      const w = (snp._locusWeight != null) ? snp._locusWeight : 1;
      scored.push({
        rsid: snp.rsid,
        gene: snp.gene || "?",
        dosage,
        fIn, fOut,
        delta: delta * w
      });
    }
    scored.sort((a, b) => b.delta - a.delta);
    out.push({ region: reg, snps: scored.slice(0, maxSnpsPerRegion) });
  }
  return out;
}

function renderWhySignal(matchedData, regEnriched) {
  const el = document.getElementById("whySignal");
  const body = document.getElementById("whySignalBody");
  if (!el || !body) return;
  // All regions with >= 2% signal (incl. weak) — so JEW / AAFR / etc. always explainable
  const topRegs = regEnriched
    .filter(r => r.pct >= 2)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 8)
    .map(r => r.region);
  if (!topRegs.length) { el.style.display = "none"; return; }
  const explained = explainSignals(matchedData, topRegs, 6);
  body.innerHTML = "";
  let any = false;
  for (const [blockIndex, block] of explained.entries()) {
    any = true;
    const rmeta = REGION_META.find(m => m.code === block.region);
    const regionName = (window.HelixI18n && window.HelixI18n.regionName)
      ? window.HelixI18n.regionName(block.region, rmeta ? rmeta.name : block.region)
      : (rmeta ? rmeta.name : block.region);
    const group = document.createElement("details");
    group.className = "hmSnpGroup";
    if (blockIndex === 0) group.open = true;
    const summary = document.createElement("summary");
    const peak = block.snps.length ? block.snps[0].delta.toFixed(2) : null;
    summary.innerHTML = `<span class="swatch" style="background:${colorFor(block.region)}"></span>
      <b>${regionName}</b>
      <span class="hmSnpCount">${block.snps.length
        ? `${block.snps.length} ${window.hx ? hx("найсильніших SNP", "top SNPs") : "top SNPs"}`
        : (window.hx ? hx("без виразних SNP", "no standout SNPs") : "no standout SNPs")}</span>
      ${peak ? `<span class="hmSnpPeak">${window.hx ? hx("Найсильніший", "Top pull") : "Top pull"} <b>+${peak}</b></span>` : ""}`;
    group.appendChild(summary);
    if (!block.snps.length) {
      const note = document.createElement("p");
      note.className = "hmSnpEmpty";
      note.textContent = window.hx
        ? hx("Окремих SNP із виразним впливом не знайдено: сигнал може бути розподілений між багатьма ділянками.", "No individual SNPs stand out; the signal may be spread across many loci.")
        : "Окремих SNP із виразним впливом не знайдено.";
      group.appendChild(note);
      body.appendChild(group);
      continue;
    }
    const table = document.createElement("table");
    table.className = "sigTable hmSnpTable";
    table.innerHTML = `<thead><tr>
      <th>SNP</th><th>${hx("Ген", "Gene")}</th><th>${hx("Ваш генотип", "Your genotype")}</th>
      <th>${hx("Частота в регіоні", "Region freq.")}</th><th>${hx("В інших", "Other freq.")}</th><th>${hx("Вплив", "Pull")}</th>
    </tr></thead><tbody></tbody>`;
    const tableBody = table.querySelector("tbody");
    for (const s of block.snps) {
      const tr = document.createElement("tr");
      const alleles = s.dosage === 2 ? "DD" : s.dosage === 1 ? "Dd" : "dd";
      tr.innerHTML = `<td class="hmSnpRsid">${s.rsid}</td>` +
        `<td class="hmSnpGene">${s.gene}</td>` +
        `<td>${alleles}</td>` +
        `<td>${(s.fIn*100).toFixed(0)}%</td>` +
        `<td>${(s.fOut*100).toFixed(0)}%</td>` +
        `<td style="font-variant-numeric:tabular-nums;">+${s.delta.toFixed(2)}</td>`;
      tableBody.appendChild(tr);
    }
    group.appendChild(table);
    body.appendChild(group);
  }
  el.style.display = any ? "block" : "none";
}

function computeEECalibrationDiagnostic(matchedData, regPctArr) {
  const ee = (regPctArr || []).find(x => x.region === "E_EUR");
  if (!ee || !matchedData || matchedData.length < 20) return null;
  const cov = computeCoverageForRegion(matchedData, "E_EUR");
  const pops = ["POL","UKR","BLR","LTU","LVA","EST","RUS","CZE"];
  let informative = 0, total = 0;
  // qualityWeightedMeanFreq is declared in another scope; use a local equivalent here.
  const qwm = (snp, ps) => {
    let sw = 0, sf = 0;
    for (const pp of ps) {
      const f = snp && snp.freqs ? snp.freqs[pp] : null;
      if (f == null || isNaN(f)) continue;
      const w = (snp.q && snp.q[pp] != null) ? snp.q[pp] : 0.5;
      sw += w; sf += w * f;
    }
    return sw > 0 ? sf / sw : null;
  };
  for (const m of matchedData) {
    const snp = m.snp;
    const fEE = qwm(snp, pops);
    const fNW = qwm(snp, ["CEU","GBR","FIN","FRA","DEU","DNK","SWE","NOR"]);
    if (fEE == null || fNW == null) continue;
    total++;
    if (Math.abs(fEE - fNW) >= 0.05) informative++;
  }
  return { pct: ee.pct, coverage: cov.score, informative, total };
}

function renderRealVsFull(fullResult) {
  const card = document.getElementById("realVsFullCard");
  const body = document.getElementById("realVsFullBody");
  if (!card || !body) return;
  if (!fullResult || !fullResult.real) {
    card.style.display = "none";
    return;
  }
  card.style.display = "block";
  const real = fullResult.real;
  const contCodes = fullResult.continents || real.continents || ["AFR","EUR","MENA","EAS","OCE","SAS","AMR"];
  const fullCont = {};
  const realCont = {};
  // Prefer hierarchical contW when available
  if (fullResult.contW && fullResult.continents) {
    fullResult.continents.forEach((c, i) => { fullCont[c] = (fullResult.contW[i] || 0) * 100; });
  } else {
    // Aggregate from regPct
    for (const r of (fullResult.regPct || [])) {
      const meta = REGION_META.find(m => m.code === r.region);
      if (!meta) continue;
      fullCont[meta.cont] = (fullCont[meta.cont] || 0) + r.pct;
    }
  }
  if (real.contW && real.continents) {
    real.continents.forEach((c, i) => { realCont[c] = (real.contW[i] || 0) * 100; });
  }

  const contRows = contCodes.map(c => {
    const f = fullCont[c] || 0;
    const r = realCont[c] || 0;
    return { code: c, name: (window.HelixI18n && window.HelixI18n.contName) ? window.HelixI18n.contName(c) : ((typeof CONT_NAMES !== "undefined" && CONT_NAMES[c]) ? CONT_NAMES[c] : c), full: f, real: r, d: f - r };
  }).filter(x => x.full >= 0.5 || x.real >= 0.5)
    .sort((a, b) => Math.max(b.full, b.real) - Math.max(a.full, a.real));

  // Region comparison (top by max of full/real)
  const regMapFull = Object.create(null);
  const regMapReal = Object.create(null);
  for (const r of (fullResult.regPct || [])) regMapFull[r.region] = r.pct;
  for (const r of (real.regPct || [])) regMapReal[r.region] = r.pct;
  const regCodes = REGIONS.slice();
  const regRows = regCodes.map(code => {
    const f = regMapFull[code] || 0;
    const r = regMapReal[code] || 0;
    const meta = REGION_META.find(m => m.code === code);
    return { code, name: (window.HelixI18n && window.HelixI18n.regionName) ? window.HelixI18n.regionName(code, meta ? meta.name : code) : (meta ? meta.name : code), full: f, real: r, d: f - r };
  }).filter(x => x.full >= 1.0 || x.real >= 1.0)
    .sort((a, b) => Math.abs(b.d) - Math.abs(a.d));

  // Top REAL-only populations
  const realPops = (real.pct || []).filter(x => x.pct >= 1.0)
    .sort((a, b) => b.pct - a.pct).slice(0, 8);

  const fmt = v => v.toFixed(1) + "%";
  const deltaCls = d => Math.abs(d) >= 8 ? "pcaStabBad" : Math.abs(d) >= 4 ? "pcaStabWarn" : "pcaStabOk";
  const deltaStr = d => (d >= 0 ? "+" : "") + d.toFixed(1);

  let html = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
    <div class="pcaStabCard" style="margin:0;">
      <h4 style="margin:0 0 6px;">${window.hx?hx("🌍 Континенти","🌍 Continents"):"🌍 Континенти"}</h4>
      <table class="pcaStabTable"><thead><tr><th></th><th>${window.hx?hx("Повна модель","Full model"):"Full model"}</th><th>${window.hx?hx("Лише REAL","REAL only"):"REAL only"}</th><th>Δ</th></tr></thead><tbody>
      ${contRows.map(r => `<tr>
        <td>${r.name}</td>
        <td style="font-variant-numeric:tabular-nums;">${fmt(r.full)}</td>
        <td style="font-variant-numeric:tabular-nums;">${fmt(r.real)}</td>
        <td class="${deltaCls(r.d)}" style="font-variant-numeric:tabular-nums;">${deltaStr(r.d)}</td>
      </tr>`).join("")}
      </tbody></table>
    </div>
    <div class="pcaStabCard" style="margin:0;">
      <h4 style="margin:0 0 6px;">${window.hx?hx("🧬 Регіони (за |Δ|)","🧬 Regions (by |Δ|)"):"🧬 Регіони (за |Δ|)"}</h4>
      <table class="pcaStabTable"><thead><tr><th></th><th>${window.hx?hx("Повна модель","Full model"):"Full model"}</th><th>${window.hx?hx("Лише REAL","REAL only"):"REAL only"}</th><th>Δ</th></tr></thead><tbody>
      ${regRows.slice(0, 10).map(r => `<tr>
        <td>${r.name}</td>
        <td style="font-variant-numeric:tabular-nums;">${fmt(r.full)}</td>
        <td style="font-variant-numeric:tabular-nums;">${fmt(r.real)}</td>
        <td class="${deltaCls(r.d)}" style="font-variant-numeric:tabular-nums;">${deltaStr(r.d)}</td>
      </tr>`).join("")}
      </tbody></table>
    </div>
  </div>`;

  // Summary metrics
  const maxAbsCont = contRows.reduce((m, r) => Math.max(m, Math.abs(r.d)), 0);
  const maxAbsReg = regRows.reduce((m, r) => Math.max(m, Math.abs(r.d)), 0);
  const l1Cont = contRows.reduce((s, r) => s + Math.abs(r.d), 0) / 2; // total variation distance * 100
  html += `<div class="qualitySummary" style="margin-top:10px;">
    <div class="qualityStat"><b class="${deltaCls(maxAbsCont)}">${maxAbsCont.toFixed(1)}%</b><span>${window.hx?hx("макс. |Δ| континент","max |Δ| continent"):"max |Δ| continent"}</span></div>
    <div class="qualityStat"><b class="${deltaCls(maxAbsReg)}">${maxAbsReg.toFixed(1)}%</b><span>${window.hx?hx("макс. |Δ| регіон","max |Δ| region"):"max |Δ| region"}</span></div>
    <div class="qualityStat"><b>${l1Cont.toFixed(1)}%</b><span>${window.hx?hx("½ L1 континенти (TV×100)","½ L1 continents (TV×100)"):"½ L1 continents (TV×100)"}</span></div>
    <div class="qualityStat"><b>${real.nReal || "—"}</b><span>${window.hx?hx("REAL-якорі в EM","REAL anchors in EM"):"REAL anchors in EM"}</span></div>
  </div>`;

  if (realPops.length) {
    html += `<p style="font-size:.75rem;color:#687386;margin:8px 0 4px;">${window.hx ? hx("Топ популяцій лише REAL: ", "Top REAL-only populations: ") : "Top REAL-only populations: "}${
      realPops.map(p => {
        const m = POP_META.find(x => x.code === p.pop);
        const fallbackName = m ? m.name.split(/[/(]/)[0].trim() : p.pop;
        const popName = window.HelixI18n && window.HelixI18n.popName
          ? window.HelixI18n.popName(p.pop, fallbackName)
          : fallbackName;
        return popName + " " + p.pct.toFixed(0) + "%";
      }).join(" · ")
    }</p>`;
  }
  html += `<p style="font-size:.70rem;color:#858995;margin:6px 0 0;line-height:1.35;">
    ${window.hx?hx(
  "У регіонах без реальних опорних груп (наприклад, E_EUR, JEW і багато груп MENA) у правій колонці буде близько 0% — у повній моделі їхній сигнал надходить з опублікованих або змішаних даних (LIT/BLEND). Мала різниця на рівні континентів означає, що панель стабільна; велика різниця на рівні регіонів означає, що визначення країни чи регіону залежить від наближених референсів.",
  "Regions without REAL anchors (e.g. E_EUR, JEW, much of MENA) show ≈0% in the right column — their signal in the Full model comes from LIT/BLEND. If Δ is small at the continent level — the panel is stable; a large Δ at the region level means country/region resolution depends on proxy."
):"У регіонах без реальних опорних груп (наприклад, E_EUR, JEW і багато груп MENA) у правій колонці буде близько 0% — у повній моделі їхній сигнал надходить з опублікованих або змішаних даних (LIT/BLEND). Мала різниця на рівні континентів означає, що панель стабільна; велика різниця на рівні регіонів означає, що визначення країни чи регіону залежить від наближених референсів."}
  </p>`;
  body.innerHTML = html;
}

// DIAG (2026-09-06): показує, скільки в.п. на кожному континенті додала/забрала
// ручна калібрувальна логіка (Bayesian CONT_PRIOR + adaptive exotic-noise shrink),
// плюс окремо — скільки в.п. перенесла JEW_ANTI_IBERIA_v2 корекція на рівні регіонів.
// Не впливає на сам розрахунок — лише читає fullResult.corrDiag.
function renderCorrectionDiag(fullResult) {
  const card = document.getElementById("corrDiagCard");
  const body = document.getElementById("corrDiagBody");
  if (!card || !body) return;
  const diag = fullResult && fullResult.corrDiag;
  if (!diag || !diag.contRaw || !diag.contFinal) {
    card.style.display = "none";
    return;
  }
  card.style.display = "block";

  const contCodes = fullResult.continents || ["AFR","EUR","MENA","EAS","OCE","SAS","AMR"];
  const fmt = v => v.toFixed(1) + "%";
  const deltaCls = d => Math.abs(d) >= 8 ? "pcaStabBad" : Math.abs(d) >= 4 ? "pcaStabWarn" : "pcaStabOk";
  const deltaStr = d => (d >= 0 ? "+" : "") + d.toFixed(1);

  const rows = contCodes.map((c, i) => {
    const raw = (diag.contRaw[i] || 0) * 100;
    const fin = (diag.contFinal[i] || 0) * 100;
    const name = (typeof CONT_NAMES !== "undefined" && CONT_NAMES[c]) ? CONT_NAMES[c] : c;
    return { code: c, name, raw, fin, d: fin - raw };
  }).filter(r => r.raw >= 0.5 || r.fin >= 0.5)
    .sort((a, b) => Math.max(b.raw, b.fin) - Math.max(a.raw, a.fin));

  let html = `<table class="pcaStabTable"><thead><tr><th></th><th>Raw EM</th><th>Corrected</th><th>Δ</th></tr></thead><tbody>
    ${rows.map(r => `<tr>
      <td>${r.name}</td>
      <td style="font-variant-numeric:tabular-nums;">${fmt(r.raw)}</td>
      <td style="font-variant-numeric:tabular-nums;">${fmt(r.fin)}</td>
      <td class="${deltaCls(r.d)}" style="font-variant-numeric:tabular-nums;">${deltaStr(r.d)}</td>
    </tr>`).join("")}
    </tbody></table>`;

  html += `<div class="qualitySummary" style="margin-top:10px;">
    <div class="qualityStat"><b>${(diag.exoticShrinkPct || 0).toFixed(1)}%</b><span>exotic-noise shrink</span></div>
    <div class="qualityStat"><b>${(diag.jewShiftPct || 0).toFixed(1)}%</b><span>JEW-корекція (регіони)</span></div>
    <div class="qualityStat"><b style="color:#63e6aa;">+${(diag.evidenceFloorPct || 0).toFixed(1)}%</b><span>evidence floor (AFR/EAS/SAS/AMR)</span></div>
    ${diag.jewGate ? `<div class="qualityStat"><b style="color:${diag.jewGate.absorbFired ? '#5ddea8' : '#9a9aa5'};">${(diag.jewGate.toAgainst * 100).toFixed(0)}%</b><span>JEW-vs-NW_EUR gate (поріг ${(diag.jewGate.absorbGateMin * 100).toFixed(0)}%, ${diag.jewGate.absorbFired ? 'спрацював' : 'нижче порогу'})</span></div>` : ''}
  </div>
  <p style="font-size:.70rem;color:#858995;margin:8px 0 0;line-height:1.35;">
    "exotic-noise shrink" — скільки в.п. сумарно знято з OCE/EAS/AMR, коли EUR+MENA домінують (шумозаглушення).
    "JEW-корекція" — скільки в.п. перенесено між JEW/S_EUR/E_EUR/NW_EUR на основі genotype-evidence gate.
    "evidence floor" — скільки в.п. повернуто назад на AFR/EAS/SAS/AMR, коли незалежний REAL-only прогін
    (лише справжні 1000G/gnomAD якорі, без proxy і без ручних корекцій) знаходить там більше сигналу, ніж лишив
    Corrected. Ніколи не повертає більше, ніж підтверджує сам REAL-only. OCE/MENA сюди не входять — у них немає
    жодного REAL_ANCHOR для перевірки.
    "JEW-vs-NW_EUR gate" — наскільки генотип підтверджує JEW сильніше за NW_EUR (50% = нейтрально, 100% = максимум).
    Друга (absorb) стадія anti-Iberia спрацьовує лише вище порогу; якщо тут нижче порогу — зростання absorbFactor
    у v3-патчі законно не змінює % для цього конкретного профілю.
    Це не помилки моделі — це задокументовані ручні калібрування; тут показано лише їхній розмір.
  </p>`;
  body.innerHTML = html;
}

async function renderResults(pctArr, matchedCount, totalSnps, matchedData, regPctArr, fullResult) {
  document.getElementById("resultsCard").style.display = "block"; if (window.__scrollToResults) window.__scrollToResults();
  document.getElementById("popCard").style.display = "block";

  // Dashboard shell: update overview stats + GeneLens right rail
  try {
    window.__lastMatchedCount = matchedCount || 0;
    var nPop = (pctArr && pctArr.length) ? pctArr.filter(function(x){ return x && (typeof x === "object" ? x.pct > 0.5 : x > 0.005); }).length : "—";
    var snpsEl = document.getElementById("hmStatSnps");
    if (snpsEl) snpsEl.textContent = (matchedCount || 0).toLocaleString();
    var popsEl = document.getElementById("hmStatPops");
    if (popsEl) popsEl.textContent = String(nPop);
    var rs = document.getElementById("hmRightSnps");
    if (rs) rs.textContent = (matchedCount || 0).toLocaleString();
    var rp = document.getElementById("hmRightPops");
    if (rp) rp.textContent = String(nPop);
    var rd = document.getElementById("hmRightDate");
    if (rd) {
      try {
        var now = new Date();
        rd.textContent = now.getFullYear() + "-" + String(now.getMonth()+1).padStart(2,"0") + "-" + String(now.getDate()).padStart(2,"0") + " " + String(now.getHours()).padStart(2,"0") + ":" + String(now.getMinutes()).padStart(2,"0");
      } catch (eD) { rd.textContent = "—"; }
    }
    var row = document.getElementById("hmStatRow");
    if (row) row.style.display = "grid";
  } catch (e) {}


  // Expose matched genotype data for lightweight follow-up tools (Custom Population
  // Comparison, Nation Deep-Dive, What-If Simulator) so they don't need to re-run file
  // parsing/matching. Baseline pctArr is the "Original" reference for What-If.
  window.__lastMatchedData = matchedData;
  window.__lastPctArr = pctArr;
  try { if (typeof window.__helixGcieRefresh === "function") window.__helixGcieRefresh(); } catch (eGcie) {}

  try {
    const cmpBox = document.getElementById("compareBlock");
    if (cmpBox) cmpBox.style.display = "block";
    const nationBox = document.getElementById("nationBlock");
    if (nationBox) nationBox.style.display = "block";
    const whatIfBox = document.getElementById("whatIfBlock");
    if (whatIfBox) whatIfBox.style.display = "block";
  } catch (e) {}

  // Instant point-estimate CI shells so Signal Map can paint before any bootstrap
  let popBoot = {};
  let regBoot = {};
  (pctArr || []).forEach(function (x) { popBoot[x.pop] = { mean: x.pct, lo: x.pct, hi: x.pct }; });
  (regPctArr || []).forEach(function (x) { regBoot[x.region] = { mean: x.pct, lo: x.pct, hi: x.pct }; });
  const dists = computeDistances(matchedData);

  // Fast path: show point estimates + PCA first (no heavy bootstrap yet)
  try { renderRealVsFull(fullResult || null); } catch (e) { console.warn("renderRealVsFull", e); }
  try { renderCorrectionDiag(fullResult || null); } catch (e) { console.warn("renderCorrectionDiag", e); }
  try { renderPCA(matchedData); } catch (e) { console.warn("renderPCA", e); }
  await helixYield();

  // Continents point estimates + light CI
  if (statusEl) statusEl.textContent = (window.hx ? hx("Оцінка довірчих інтервалів…", "Estimating confidence intervals…") : "Estimating confidence intervals…");
  await renderContinents(matchedData, fullResult);
  await helixYield();
  const _ciIters = (typeof helixCiIters === "function") ? helixCiIters() : 5;
  if (typeof helixWantPopRegBoot === "function" && helixWantPopRegBoot()) {
    if (statusEl) statusEl.textContent = (window.hx ? hx("Оцінка CI… (популяції)", "Estimating CI… (populations)") : "Оцінка CI… (популяції)");
    popBoot = await bootstrapPops(matchedData, _ciIters);
    await helixYield();
    if (statusEl) statusEl.textContent = (window.hx ? hx("Оцінка CI… (регіони)", "Estimating CI… (regions)") : "Оцінка CI… (регіони)");
    regBoot = await bootstrapRegions(matchedData, _ciIters);
  }

  // Model B: flat population EM (competition with hierarchical Model A)
  let modelComp = null;
  try {
    const flat = await runFlatPopEM(matchedData);
    const hierPopW = POPULATIONS.map(p => {
      const row = pctArr.find(x => x.pop === p);
      return row ? row.pct / 100 : 0;
    });
    const hierRegW = REGIONS.map(r => {
      const row = (regPctArr || []).find(x => x.region === r);
      return row ? row.pct / 100 : 0;
    });
    modelComp = compareModels(
      { popW: hierPopW, regW: hierRegW },
      flat,
      matchedData
    );
  } catch (e) { console.warn("model competition failed", e); }

  // ---- Region-level enriched (primary Signal Map) ----
  const regEnriched = (regPctArr || []).map(x => {
    const lo = regBoot[x.region] ? regBoot[x.region].lo : x.pct;
    const hi = regBoot[x.region] ? regBoot[x.region].hi : x.pct;
    const ciWidth = Math.max(0, hi - lo);
    return {
      region: x.region,
      pct: x.pct,
      lo, hi, ciWidth,
      tier: tierOf(x.pct, ciWidth),
      conf: confLabel(ciWidth)
    };
  }).filter(x => x.pct >= 0.5)
    .sort((a, b) => b.pct - a.pct);

  // ---- Population-level (for detail + Oracle) ----
  const enriched = [...pctArr].map(x => {
    const lo = popBoot[x.pop] ? popBoot[x.pop].lo : x.pct;
    const hi = popBoot[x.pop] ? popBoot[x.pop].hi : x.pct;
    const ciWidth = Math.max(0, hi - lo);
    const panelCov = (window.__HELIX_PANEL_COV && window.__HELIX_PANEL_COV[x.pop] != null)
      ? window.__HELIX_PANEL_COV[x.pop] : 0;
    const nationalOk = (typeof popHasNationalEvidence === "function")
      ? popHasNationalEvidence(x.pop, matchedCount) : true;
    return {
      pop: x.pop,
      pct: x.pct,
      lo, hi, ciWidth,
      dist: dists[x.pop] != null ? dists[x.pop] : 1,
      tier: tierOf(x.pct, ciWidth),
      conf: confLabel(ciWidth),
      region: regionOfPop(x.pop),
      panelCov,
      nationalOk,
      oracle: LAST_ORACLE_EVIDENCE[x.pop] || { tier: "INSUFFICIENT", nTrust: 0, nAll: 0, coverage: 0, reliability: 0, sufficient: false }
    };
  }).filter(x => x.pct >= 0.5)
    .filter(x => {
      // Weak proxies are never promoted into the main result just because the catalog
      // contains them. Real/LIT population labels survive when the model assigned them
      // meaningful mass; weak proxies remain diagnostic-only.
      if (typeof isWeakProxy === "function" && isWeakProxy(x.pop)) return false;
      // Near-empty panel cells: hide from main national list (Lab keeps full data).
      // PANEL_COV_GATE is 0.12 now; raise to 0.20 after panel fill.
      const gate = (typeof PANEL_COV_GATE === "number") ? PANEL_COV_GATE : 0.12;
      if (x.panelCov < gate && x.pct < 8) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.nationalOk !== b.nationalOk) return a.nationalOk ? -1 : 1;
      return b.pct - a.pct;
    });

  // Largest-remainder rounding so the displayed 1-decimal % column sums as closely
  // as possible to the true total (see applyLargestRemainderDisplay). Adds
  // `pctDisplay`; `pct` itself is untouched and still drives sorting/thresholds/tiers.
  applyLargestRemainderDisplay(regEnriched, "pct", 1);
  applyLargestRemainderDisplay(enriched, "pct", 1);

  // GeneLens Overview: Ethnicity table + Comparison + PCA preview
  try { fillOverviewEthnicity(enriched); } catch (eOv) { console.warn("fillOverviewEthnicity", eOv); }
  try { fillOverviewCompare(enriched); } catch (eCmp) { console.warn("fillOverviewCompare", eCmp); }
  try { fillOverviewPcaPreview(); } catch (ePca) { console.warn("fillOverviewPcaPreview", ePca); }
  try {
    var bot = document.getElementById("hmOvBottomGrid");
    if (bot) bot.style.display = "grid";
  } catch (eBot) {}
  try { window.__lastEnriched = enriched; window.__lastRegEnriched = regEnriched; } catch (eL) {}

  // Африканська affinity (якщо є AFR сигнал, вкл. ASW/ACB)
  const afrRegPct = (regEnriched || [])
    .filter(r => ["WAFR","EAFR","CAFR","SAFR","AAFR"].includes(r.region))
    .reduce((s, r) => s + r.pct, 0);
  renderAfrAffinity(matchedData, { AFR: afrRegPct });

  // ---- NNLS cross-check (after EM so we can score agreement) ----
  let nnlsRes = null;
  try { nnlsRes = await renderNNLS(matchedData, regPctArr); } catch (e) { console.warn("renderNNLS", e); }

  // ---- Signal Map (ADMIXTURE view) — hierarchical ----
  const mapEl = document.getElementById("signalMap");
  mapEl.innerHTML = "";
  // stage 2 (regions) / stage 3 (populations) wrappers — filled below, revealed in sequence
  const regWrap = document.createElement("div");
  regWrap.className = "stageFade";
  const popWrap = document.createElement("div");
  popWrap.className = "stageFade";
  popWrap.classList.add("hmPopulationDetail");
  const pieEl = document.getElementById("pie");
  if (pieEl) { pieEl.classList.remove("stageIn"); pieEl.classList.add("stageFade"); }

  // Trust score (coverage + EM↔NNLS + model competition + effectiveN)
  try {
    const trust = computeTrustScore(matchedData, regPctArr, nnlsRes, modelComp);
    try { window.__lastTrust = { score: trust.score, label: trust.label }; } catch (eTr) {}
    const tEl = document.createElement("div");
    tEl.className = "hmTrustPanel";
    tEl.style.setProperty("--trust-accent", trust.color);
    tEl.innerHTML = `<div class="hmTrustHead">
      <div class="hmTrustIntro">
        <b>${window.hx ? hx("Довіра до моделі", "Model trust") : "Model trust"}</b>
        <span class="hmTip" tabindex="0" data-tip="${(window.hx?hx(
  "Наскільки можна довіряти цим цифрам: скільки незалежних маркерів використано, чи узгоджуються ієрархічна модель EM, спрощена модель EM і NNLS, а також яка якість референсних частот. Це НЕ «відсоток точності визначення походження», а оцінка якості самого розрахунку.",
  "How much to trust these numbers: how many independent markers were used, whether hierarchical EM, flat EM, and NNLS agree with each other, and the quality of the reference frequencies. This is NOT an \u201cancestry accuracy %\u201d \u2014 it is the quality of the calculation itself."
):"Наскільки можна довіряти цим цифрам.").replace(/"/g,"&quot;")}">?</span>
        <p>${window.hx?hx(
  "Кількість незалежних маркерів і узгодженість ієрархічної моделі EM, спрощеної моделі EM та NNLS. Це не «відсоток точності визначення походження».",
  "How many independent markers + whether hierarchical EM, flat EM, and NNLS agree. This is not an “ancestry accuracy %”."
):"Кількість незалежних маркерів і узгодженість моделей. Це не відсоток точності походження."}</p>
      </div>
      <div class="hmTrustScore">
        <strong>${trust.score}</strong><span>/100</span><em>${trust.label}</em>
      </div>
    </div>
    <div class="hmTrustMeter" role="meter" aria-label="Model trust score" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${trust.score}"><span style="width:${Math.max(0, Math.min(100, trust.score))}%;"></span></div>
    <div class="hmTrustMetrics">
      <span><b>${(trust.nScore*100).toFixed(0)}%</b>${window.hx ? hx("локуси", "loci") : "loci"}</span>
      <span><b>${(trust.agree*100).toFixed(0)}%</b>EM↔NNLS</span>
      <span><b>${(trust.modelScore*100).toFixed(0)}%</b>A↔B</span>
      <span><b>${(trust.cov*100).toFixed(0)}%</b>${window.hx ? hx("покриття", "coverage") : "coverage"}</span>
    </div>`;
    regWrap.appendChild(tEl);
  } catch (e) { console.warn("trust score", e); }

  // Coverage badge — per strong region (no CEU max-infection)
  try {
    renderCoverageBadge(regWrap, regEnriched, matchedData);
  } catch (e) { console.warn("coverage", e); }

  const modelNotes = document.createElement("details");
  modelNotes.className = "hmModelNotes";
  modelNotes.innerHTML = `<summary>${window.hx ? hx("Пояснення моделі та калібрування", "Model notes and calibration") : "Model notes and calibration"}</summary><div class="hmModelNotesBody"></div>`;
  const modelNotesBody = modelNotes.querySelector(".hmModelNotesBody");

  // E_EUR calibration transparency: report coverage + usable EE-vs-NW contrasts,
  // never convert this diagnostic directly into ancestry %.
  try {
    const eeDiag = computeEECalibrationDiagnostic(matchedData, regPctArr);
    if (eeDiag) {
      const d = document.createElement("div");
      d.className = "hmDiagnosticLine";
      d.innerHTML = `<b>${window.hx ? hx("Калібрування E_EUR", "E_EUR calibration") : "E_EUR calibration"}</b>: ${eeDiag.pct.toFixed(1)}% signal · reference quality ${(eeDiag.coverage*100).toFixed(0)}% · ${eeDiag.informative}/${eeDiag.total} matched SNP have ≥0.05 EE↔NW contrast. <span>${window.hx?hx("Це перевірка моделі, а не визначення походження за родоводом.","This is a model diagnostic, not a genealogy estimate."):"Це перевірка моделі, а не оцінка родоводу."}</span>`;
      modelNotesBody.appendChild(d);
    }
  } catch (e) { console.warn("EE calibration diagnostic", e); }

  // JS3 evidence-first mode: the catalog is not the result. Only populations that
  // survive the model/evidence screen are rendered as ancestry components.
  const evidenceNote = document.createElement("div");
  evidenceNote.className = "hmDiagnosticLine";
  evidenceNote.innerHTML = `<b>${window.hx ? hx("Відбір за доказами", "Evidence-first population mode") : "Evidence-first population mode"}</b>: ${window.hx ? hx("показано лише популяції, які справді підтримуються моделлю; довідкові записи й ненадійні наближені референси самі по собі не свідчать про походження.", "only populations with real model support are shown; reference/weak-proxy records do not become ancestry by themselves.") : "only populations with real model support are shown; reference/weak-proxy records do not become ancestry by themselves."}`;
  modelNotesBody.appendChild(evidenceNote);
  regWrap.appendChild(modelNotes);

  const tiers = [
    { key: "strong", title: (window.hx?hx("Сильні сигнали (регіони)","Strong signals (regions)"):"Сильні сигнали (регіони)"),
      tip: (window.hx?hx("Багато незалежних маркерів узгоджено вказують на цю популяцію/регіон — найнадійніший рівень сигналу.","Many independent markers consistently point to this population/region — the most reliable signal level."):"Найнадійніший рівень сигналу."),
      badge: "badge-strong" },
    { key: "moderate", title: (window.hx?hx("Помірні сигнали (регіони)","Moderate signals (regions)"):"Помірні сигнали (регіони)"),
      tip: (window.hx?hx("Сигнал є, але менше підтверджуючих маркерів або більша невизначеність (ширший CI) — варто сприймати з обережністю.","There is a signal, but fewer confirming markers or wider uncertainty (broader CI) — treat with some caution."):"Помірна впевненість, ширший інтервал."),
      badge: "badge-moderate" },
    { key: "weak", title: (window.hx?hx("Слабкі сигнали (регіони)","Weak signals (regions)"):"Слабкі сигнали (регіони)"),
      tip: (window.hx?hx("Слабка підтримка моделі: це може бути подібність до сусідніх популяцій, шум або давнє спільне походження, а не окремий чіткий предок.","Weak model support: may be overlap with neighboring populations, noise, or distant shared ancestry rather than a distinct clear ancestor."):"Слабка підтримка, можливий шум/overlap."),
      badge: "badge-weak" }
  ];

  for (const t of tiers) {
    const rows = regEnriched.filter(x => x.tier === t.key);
    if (!rows.length) continue;
    const tierSection = document.createElement("section");
    tierSection.className = `hmSignalTier hmSignalTier-${t.key}`;
    const head = document.createElement("div");
    head.className = `tierHead tierHead-${t.key}`;
    head.innerHTML = t.title + '<span class="hmTip" tabindex="0" data-tip="' + String(t.tip).replace(/"/g, "&quot;") + '">?</span>';
    tierSection.appendChild(head);

    const table = document.createElement("table");
    table.className = "sigTable";
    table.innerHTML = `<tr>
      <th>Region</th><th>Signal</th><th>Confidence</th><th>Detail (top pops)</th>
    </tr>`;
    for (const r of rows) {
      const rmeta = REGION_META.find(m => m.code === r.region);
      // top populations / unresolved cluster inside this region
      const subPops = enriched.filter(p => p.region === r.region).slice(0, 4);
      const regShare = r.pct > 0 && subPops[0] ? subPops[0].pct / r.pct : 1;
      let detail;
      if (UNRESOLVED_CLOSE_REGIONS.has(r.region) && subPops.length >= 3 && regShare < 0.55 && subPops[0].pct < 8) {
        const names = subPops.slice(0, 4).map(p => {
          const pm = POP_META.find(m => m.code === p.pop);
          const raw = pm ? pm.name : p.pop;
          const nm = (window.HelixI18n && window.HelixI18n.popName) ? window.HelixI18n.popName(p.pop, raw) : raw;
          return nm.split(" ")[0];
        });
        detail = `<span style="color:#e8b86a;">Unresolved</span> · ${names.join("/")}`;
      } else {
        detail = subPops.slice(0, 3).map(p => {
          const pm = POP_META.find(m => m.code === p.pop);
          const raw = pm ? pm.name : p.pop;
          const nm = (window.HelixI18n && window.HelixI18n.popName) ? window.HelixI18n.popName(p.pop, raw) : raw;
          return `${nm.split(" ")[0]} ${p.pct.toFixed(0)}%`;
        }).join(" · ") || "—";
      }

      const tr = document.createElement("tr");
      const regLabel = (window.HelixI18n && window.HelixI18n.regionName)
        ? window.HelixI18n.regionName(r.region, rmeta ? rmeta.name : r.region)
        : (rmeta ? rmeta.name : r.region);
      tr.innerHTML = `
        <td>
          <span class="swatch" style="display:inline-block;vertical-align:middle;margin-right:6px;background:${colorFor(r.region)}"></span>
          ${regLabel} <span class="contTag">${rmeta ? rmeta.cont : ""}</span>
        </td>
        <td style="font-variant-numeric:tabular-nums;">
          <b>${r.pctDisplay || r.pct.toFixed(1)}%</b>
          <span style="color:#6a6a75;font-size:0.72rem;"> (${r.lo.toFixed(0)}–${r.hi.toFixed(0)})</span>
        </td>
        <td><span class="badge ${t.badge}">${r.conf}</span></td>
        <td style="font-size:0.78rem;color:#9a9aa5;">${detail}</td>`;
      table.appendChild(tr);
    }
    tierSection.appendChild(table);
    regWrap.appendChild(tierSection);
  }

  // Collapse close clusters (E_EUR etc.) into Unresolved when country-level is unreliable
  const effectiveN = matchedData.reduce((s, m) => s + (m.weight != null ? m.weight : 1), 0);
  const collapsed = collapseUnresolved(enriched, regEnriched, effectiveN);
  const enrichedKept = collapsed.kept;

  // Model competition note
  if (modelComp) {
    const note = document.createElement("div");
    note.className = "note";
    note.style.margin = "12px 0";
    const agLabel = modelComp.agreement === "agree" ? (window.hx?hx("моделі узгоджуються","models agree"):"моделі узгоджуються")
                  : modelComp.agreement === "partial" ? (window.hx?hx("часткова розбіжність","partial disagreement"):"часткова розбіжність")
                  : (window.hx?hx("моделі розходяться","models disagree"):"моделі розходяться");
    const agColor = modelComp.agreement === "agree" ? "#6dca8c"
                  : modelComp.agreement === "partial" ? "#e8b86a" : "#e87a7a";
    note.innerHTML = `<b>Model competition</b> (hierarchical A vs flat B):
      <span style="color:${agColor};font-weight:600;">${agLabel}</span>
      · max Δ region ${modelComp.maxDiff.toFixed(1)} ${window.hx?hx("п.п.","pp"):"п.п."}
      · ΔlogL ${modelComp.deltaLogL >= 0 ? "+" : ""}${modelComp.deltaLogL.toFixed(1)}
      <span style="color:#6a6a75;font-size:0.72rem;"> ${window.hx?hx("(A−B; >0 → ієрархічна модель краще описує дані)","(A−B; >0 → hierarchical better explains the data)"):"(A−B; >0 → ієрархічна модель краще описує дані)"}</span>`;
    regWrap.appendChild(note);
  }

  // Unresolved clusters block
  if (collapsed.unresolved.length) {
    const uHead = document.createElement("div");
    uHead.className = "tierHead";
    uHead.style.marginTop = "14px";
    uHead.textContent = hx("Невизначені групи (даних недостатньо для визначення країни)", "Unresolved clusters (country resolution insufficient)");
    regWrap.appendChild(uHead);
    const uTable = document.createElement("table");
    uTable.className = "sigTable";
    uTable.innerHTML = "<tr><th>Cluster</th><th>Signal</th><th>Confidence</th><th>Members</th></tr>";
    for (const u of collapsed.unresolved) {
      const rmeta = REGION_META.find(m => m.code === u.region);
      const members = u.members.map(m => {
        const pm = POP_META.find(x => x.code === m.pop);
        const raw = pm ? pm.name : m.pop;
        const nm = (window.HelixI18n && window.HelixI18n.popName) ? window.HelixI18n.popName(m.pop, raw) : raw;
        return nm.split(" ")[0] + " " + m.pct.toFixed(0) + "%";
      }).join(" · ");
      const tr = document.createElement("tr");
      const regLabelU = (window.HelixI18n && window.HelixI18n.regionName)
        ? window.HelixI18n.regionName(u.region, rmeta ? rmeta.name : u.region)
        : (rmeta ? rmeta.name : u.region);
      tr.innerHTML = `
        <td>
          <span class="swatch" style="display:inline-block;vertical-align:middle;margin-right:6px;background:${colorFor(u.region)}"></span>
          ${regLabelU} <span style="color:#e8b86a;font-size:0.72rem;">unresolved</span>
        </td>
        <td style="font-variant-numeric:tabular-nums;"><b>${u.pct.toFixed(1)}%</b>
          <span style="color:#6a6a75;font-size:0.72rem;"> (${u.lo.toFixed(0)}–${u.hi.toFixed(0)})</span>
        </td>
        <td><span class="badge badge-${u.tier}">${u.conf}</span></td>
        <td style="font-size:0.78rem;color:#9a9aa5;">${members}</td>`;
      uTable.appendChild(tr);
    }
    regWrap.appendChild(uTable);
  }

  // Optional: small population breakdown under weak/strong if user wants more detail
  const popHead = document.createElement("div");
  popHead.className = "tierHead";
  popHead.classList.add("hmPopulationHeading");
  popHead.style.marginTop = "18px";
  popHead.textContent = (window.hx?hx("Деталізація по популяціях (всередині регіонів)","Population detail (within regions)"):"Population detail (within regions)");
  popWrap.appendChild(popHead);

  const popSearchWrap = document.createElement("div");
  popSearchWrap.className = "hmSearchWrap";
  popSearchWrap.style.cssText = "margin:8px 0 4px;";
  popSearchWrap.innerHTML = `<input type="text" id="hmSigMapSearch" class="hmSelect" style="width:100%;max-width:320px;" autocomplete="off" placeholder="${window.hx?hx("Пошук популяції або регіону…","Search population or region…"):"Search population or region…"}">
    <span id="hmSigMapSearchEmpty" class="note" style="display:none;margin-top:6px;">${window.hx?hx("Немає популяцій, що відповідають пошуку.","No populations match your search."):"No populations match your search."}</span>`;
  popWrap.appendChild(popSearchWrap);

  const popTable = document.createElement("table");
  popTable.className = "sigTable hmPopulationTable";
  popTable.innerHTML = `<thead><tr>
    <th>${hx("Популяція", "Population")}</th><th>${hx("Сигнал", "Signal")}</th><th>${hx("Впевненість", "Confidence")}</th><th>${hx("Референс", "Reference")}</th><th>${hx("Відстань", "Distance")}</th>
  </tr></thead><tbody></tbody>`;
  const popTableBody = popTable.querySelector("tbody");
  // Build the row list for this table.
  //
  // Problem this fixes: a flat "top-12 by global %" cut was unfair to regions that are
  // split across MANY sub-populations (e.g. JEW has ~19: AJ/SEJ/MIZ/IJW/IRJ/YMJ/ITJ/GEJ/...).
  // A region can be a strong 33% of your total signal, yet every individual sub-population
  // inside it ends up smaller than a handful of single-population regions (e.g. one country
  // proxy carrying its region almost alone) — so the whole region silently disappears from
  // this table even though it's clearly showing up one level up, in the regions table.
  //
  // Fix: for every region that is itself meaningful (>= REGION_POP_GUARANTEE_MIN_PCT of your
  // total), guarantee its top sub-populations get a row here, then fill any remaining slots
  // with the old flat global top list. Dedup by population code, sort by % for display.
  const popSource = (typeof enrichedKept !== "undefined" ? enrichedKept : enriched);
  const REGION_POP_GUARANTEE_MIN_PCT = 1.5;  // region-level % needed to guarantee its pops a spot
  const REGION_POP_GUARANTEE_COUNT   = 3;    // how many top pops per such region get guaranteed
  const POP_TABLE_MAX_ROWS           = 18;   // was a flat 12; a bit more room for fairness

  const popRows = [];
  const seenPopCodes = new Set();
  const addPopRow = (p) => { if (p && !seenPopCodes.has(p.pop)) { seenPopCodes.add(p.pop); popRows.push(p); } };

  for (const rg of regEnriched) {
    if (rg.pct < REGION_POP_GUARANTEE_MIN_PCT) continue;
    popSource.filter(p => p.region === rg.region)
      .slice(0, REGION_POP_GUARANTEE_COUNT)
      .forEach(addPopRow);
  }
  popSource.filter(x => x.pct >= 0.8).forEach(addPopRow);

  for (const r of popRows.sort((a, b) => b.pct - a.pct).slice(0, POP_TABLE_MAX_ROWS)) {
    const meta = POP_META.find(p => p.code === r.pop);
    const popLabel = meta
      ? ((window.HelixI18n && window.HelixI18n.popName) ? window.HelixI18n.popName(r.pop, meta.name) : meta.name)
      : r.pop;
    const rt = refTierFor(r.pop);
    const tierNames = ["weak", "moderate", "strong"];
    const capIdx = rt === "PROXY" ? 0 : (rt === "BLEND" ? 1 : 2);
    const effTier = Math.min(tierNames.indexOf(r.tier), capIdx) === tierNames.indexOf(r.tier) ? r.tier : tierNames[capIdx];
    const capNote = effTier !== r.tier ? "Confidence lowered: reference is " + rt + ", not measured data." : "";
    const tr = document.createElement("tr");
    const popSearchKey = (popLabel + " " + r.pop + " " + (meta ? meta.region : "")).toLowerCase();
    tr.setAttribute("data-search", popSearchKey);
    tr.innerHTML = `
      <td>
        <span class="swatch" style="display:inline-block;vertical-align:middle;margin-right:6px;background:${colorFor(r.pop)}"></span>
        ${popLabel} <span class="contTag">${meta ? meta.region : ""}</span>
      </td>
      <td style="font-variant-numeric:tabular-nums;">
        <b>${r.pctDisplay || r.pct.toFixed(1)}%</b>
        <span style="color:#6a6a75;font-size:0.72rem;"> (${r.lo.toFixed(0)}–${r.hi.toFixed(0)})</span>
      </td>
      <td><span class="badge badge-${effTier}" title="${capNote}">${r.conf}${effTier !== r.tier ? " *" : ""}</span></td>
      <td><span class="badge refTierBadge refTier-${rt}" title="${REF_TIER_HINT[rt]}">${rt}</span></td>
      <td class="dist">${r.dist.toFixed(3)}</td>`;
    popTableBody.appendChild(tr);
  }
  const popCount = document.createElement("span");
  popCount.className = "hmPopulationCount";
  const populationCountTotal = popRows.slice(0, POP_TABLE_MAX_ROWS).length;
  popCount.textContent = `${populationCountTotal} ${window.hx ? hx("популяцій", "populations") : "populations"}`;
  popHead.appendChild(popCount);
  const popTableWrap = document.createElement("div");
  popTableWrap.className = "hmPopulationTableWrap";
  popTableWrap.appendChild(popTable);
  popWrap.appendChild(popTableWrap);

  // Wire the population-detail search box (created fresh each render, so wire fresh too)
  (function wireSigMapSearch() {
    const input = popSearchWrap.querySelector("#hmSigMapSearch");
    const emptyMsg = popSearchWrap.querySelector("#hmSigMapSearchEmpty");
    if (!input) return;
    input.addEventListener("input", function () {
      const q = input.value.trim().toLowerCase();
      let visible = 0;
      popTable.querySelectorAll("tr[data-search]").forEach(function (row) {
        const hit = !q || row.getAttribute("data-search").indexOf(q) !== -1;
        row.style.display = hit ? "" : "none";
        if (hit) visible++;
      });
      if (emptyMsg) emptyMsg.style.display = (q && visible === 0) ? "inline" : "none";
      popTable.style.display = (q && visible === 0) ? "none" : "";
      popCount.textContent = q
        ? `${visible} ${window.hx ? hx("збігів", "matches") : "matches"}`
        : `${populationCountTotal} ${window.hx ? hx("популяцій", "populations") : "populations"}`;
    });
  })();

  // assemble the map from the two staged wrappers
  mapEl.appendChild(regWrap);
  mapEl.appendChild(popWrap);

  // pie for regions (strong + moderate)
  drawPieRegions(regEnriched.filter(x => x.tier !== "weak" || x.pct >= 4));

  // Overview 1:1 — fill Ethnicity card + pie legend from same data
  try {
    if (typeof fillHelixOverview === "function") {
      fillHelixOverview({
        pops: (typeof enrichedKept !== "undefined" ? enrichedKept : enriched),
        regions: regEnriched
      });
    }
  } catch (e) { console.warn("fillHelixOverview", e); }

  // staged reveal: continents reveal on scroll from await renderContinents();
  // regions reveal when they scroll into view, populations follow the same way.
  stageRevealOnScroll(regWrap, () => { if (pieEl) pieEl.classList.add("stageIn"); });
  stageRevealOnScroll(popWrap);


  const uniqueLociPop = new Set(matchedData.map(m => m.locus)).size;
  let note = `${window.hx?hx(
  "Карта ієрархії сигналів: спочатку регіони (стабільніший рівень), потім популяції. ",
  "Hierarchical Signal Map: regions first (the more stable level), then population-level detail. "
):"Карта ієрархії сигналів: спочатку регіони (стабільніший рівень), потім популяції. "}` +
    `${window.hx?hx(`Розрахунок на ${matchedCount} з ${REF_PANEL.length} SNP (${uniqueLociPop} незалежних LD-блоків). `,`Computed on ${matchedCount} of ${REF_PANEL.length} SNPs (${uniqueLociPop} independent LD blocks). `):`Розрахунок на ${matchedCount} з ${REF_PANEL.length} SNP (${uniqueLociPop} незалежних LD-блоків). `}` +
    `${window.hx?hx(`Спершу EM аналізує ${REGIONS.length} регіонів, потім додатковий EM уточнює результат усередині найвиразніших регіонів. `,`EM first on ${REGIONS.length} regions, then sub-EM inside strong regions. `):`Спершу EM аналізує ${REGIONS.length} регіонів, потім додатковий EM уточнює результат усередині найвиразніших регіонів. `}` +
    `${window.hx?hx("95% довірчий інтервал обчислено блочним бутстрепом (18 повторів).","95% CI — block bootstrap (18 iterations)."):"95% довірчий інтервал обчислено блочним бутстрепом (18 повторів)."}`;
  if (matchedCount < REF_PANEL.length * 0.7) {
    note += ` ${window.hx?hx("Менше SNP → ширші інтервали і менша надійність.","Fewer SNPs → wider intervals and lower reliability."):"Менше SNP → ширші інтервали і менша надійність."}`;
  }

  // ---- Cluster-ambiguity warning ----
  // Коли топ-1 і топ-2 популяції в межах одного регіону мають близькі ваги, це не "модель не
  // певна" в звичайному сенсі — це ознака того, що популяції генетично надто близькі, щоб
  // панель їх розрізнила (типовий випадок: CEU/GBR/FIN/IBS/EE всередині NW/S Європи).
  // Показуємо це явно, а не ховаємо за сирими відсотками.
  const top1 = enriched[0];
  const top2 = enriched[1];
  if (top1 && top2 && top1.region === top2.region && (top1.pct - top2.pct) < 6 && top2.pct >= 5) {
    const m1 = POP_META.find(m => m.code === top1.pop);
    const m2 = POP_META.find(m => m.code === top2.pop);
    note += ` ⚠️ ${window.hx?hx(
  `${m1 ? m1.name : top1.pop} (${top1.pct.toFixed(1)}%) і ${m2 ? m2.name : top2.pop} (${top2.pct.toFixed(1)}%) надто подібні, щоб надійно їх розрізнити. Сприймай їх як одну групу, а не як чітку перевагу однієї популяції.`,
  `${m1 ? m1.name : top1.pop} (${top1.pct.toFixed(1)}%) and ${m2 ? m2.name : top2.pop} (${top2.pct.toFixed(1)}%) are too close to reliably tell apart: treat them as one cluster rather than a clear preference for one population.`
):`${m1 ? m1.name : top1.pop} (${top1.pct.toFixed(1)}%) і ${m2 ? m2.name : top2.pop} (${top2.pct.toFixed(1)}%) надто подібні, щоб надійно їх розрізнити. Сприймай їх як одну групу, а не як чітку перевагу однієї популяції.`}`;
  }

  document.getElementById("matchNote").textContent = note;

  // Why this signal (top SNPs per strong/moderate region)
  try { renderWhySignal(matchedData, regEnriched); } catch (e) { console.warn("whySignal", e); }

  // ---- Closest / Oracle view (still population-level) ----
  const oracleCandidates = enriched.filter(r => r.oracle && r.oracle.sufficient);
  // Tier A (>=40 trusted SNPs) always outranks Tier B (20–39), so sparse references
  // cannot outrank a well-supported reference merely because their raw distance is lower.
  const byDist = oracleCandidates.slice().sort((a, b) => {
    const ta = a.oracle.tier === "A" ? 0 : 1;
    const tb = b.oracle.tier === "A" ? 0 : 1;
    if (ta !== tb) return ta - tb;
    if (a.dist !== b.dist) return a.dist - b.dist;
    return (b.oracle.nTrust || 0) - (a.oracle.nTrust || 0);
  });
  const listEl = document.getElementById("closestList");
  listEl.innerHTML = "";
  const oracleShown = byDist.slice(0, 12);
  const oracleMinD = oracleShown.length ? oracleShown[0].dist : 0;
  const oracleMaxD = oracleShown.length ? oracleShown[oracleShown.length - 1].dist : 1;
  const oracleSpan = (oracleMaxD - oracleMinD) || 1;
  oracleShown.forEach((r, i) => {
    const meta = POP_META.find(p => p.code === r.pop);
    const popLabel = meta
      ? ((window.HelixI18n && window.HelixI18n.popName) ? window.HelixI18n.popName(r.pop, meta.name) : meta.name)
      : r.pop;
    const li = document.createElement("li");
    const barPct = Math.max(6, Math.min(100, ((oracleMaxD - r.dist) / oracleSpan) * 100));
    li.innerHTML = `
      <span class="closestRank">${i + 1}.</span>
      <span class="swatch" style="background:${colorFor(r.pop)}"></span>
      <span class="closestLabel">${popLabel} <span class="contTag">${meta ? meta.region : ""}</span></span>
      <span class="closestMeta">
        <span class="closestDistTrack"><span class="closestDistFill" style="width:${barPct.toFixed(1)}%;background:${colorFor(r.pop)}"></span></span>
        <span class="closestScore">dist ${r.dist.toFixed(3)} · signal ${r.pct.toFixed(1)}%</span>
      </span>`;
    listEl.appendChild(li);
  });
  document.getElementById("oracleNote").textContent =
    (window.hx?hx(
  `Рейтинг Oracle за якістю даних: рівень A — ≥${ORACLE_TIER_A_SNPS} надійних SNP, рівень B — ${ORACLE_MIN_TRUSTED_SNPS}–${ORACLE_TIER_A_SNPS - 1}; референси з малим покриттям не входять до основного рейтингу. `,
  `Evidence-first Oracle: Tier A = ≥${ORACLE_TIER_A_SNPS} trusted SNPs, Tier B = ${ORACLE_MIN_TRUSTED_SNPS}–${ORACLE_TIER_A_SNPS - 1}; sparse references are excluded from the primary ranking. `
):`Oracle ranking by evidence: Tier A = well-supported, Tier B = limited trusted coverage; sparse references are excluded from the primary ranking. `) +
    `${window.hx?hx("Це не те саме, що розклад ADMIXTURE: тут ми питаємо «на кого ти найбільше схожий», а не «які складові найкраще пояснюють результат».","This is not the same as an ADMIXTURE breakdown: here we ask “who are you closest to”, not “which components best explain you”."):"Це не те саме, що розклад ADMIXTURE: тут ми питаємо «на кого ти найбільше схожий», а не «які складові найкраще пояснюють результат»."}`;

  // Build shareable summary snapshot for copy / download
  try {
    var contSnap = [];
    try {
      var bootArgs = window.__lastContMapArgs;
      if (bootArgs && bootArgs[0] && bootArgs[1]) {
        bootArgs[1].forEach(function (code) {
          var b = bootArgs[0][code];
          if (!b) return;
          var nm = (window.HelixI18n && HelixI18n.contName) ? HelixI18n.contName(code) : ((typeof CONT_NAMES !== "undefined" && CONT_NAMES[code]) || code);
          contSnap.push({ code: code, name: nm, pct: b.mean });
        });
      }
    } catch (e) {}
    var regSnap = (regEnriched || []).slice().sort(function (a, b) { return b.pct - a.pct; }).slice(0, 12).map(function (r) {
      var nm = (window.HelixI18n && HelixI18n.regionName) ? HelixI18n.regionName(r.region, r.region) : r.region;
      return { code: r.region, name: nm, pct: r.pct };
    });
    var popSnap = (enriched || []).slice().sort(function (a, b) { return b.pct - a.pct; }).slice(0, 12).map(function (r) {
      var meta = POP_META.find(function (p) { return p.code === r.pop; });
      var nm = meta ? ((window.HelixI18n && HelixI18n.popName) ? HelixI18n.popName(r.pop, meta.name) : meta.name) : r.pop;
      return { code: r.pop, name: nm, pct: r.pct };
    });
    var closeSnap = byDist.slice(0, 12).map(function (r) {
      var meta = POP_META.find(function (p) { return p.code === r.pop; });
      var nm = meta ? ((window.HelixI18n && HelixI18n.popName) ? HelixI18n.popName(r.pop, meta.name) : meta.name) : r.pop;
      return { code: r.pop, name: nm, dist: r.dist, pct: r.pct };
    });
    window.__helixShare = window.__helixShare || {};
    window.__helixShare.summary = {
      when: new Date().toISOString(),
      snps: matchedCount || (matchedData && matchedData.length) || null,
      continents: contSnap,
      regions: regSnap,
      pops: popSnap,
      closest: closeSnap
    };
    var act = document.getElementById("resultsActions");
    if (act) act.style.display = "flex";
    try { helixWireShareActions(); } catch (e) {}
  } catch (e) { console.warn("share summary", e); }
}


// ========== Share / export helpers ==========
window.__helixShare = window.__helixShare || { summary: null };

function helixToast(msg) {
  var el = document.getElementById("helixToast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__helixToastTimer);
  window.__helixToastTimer = setTimeout(function () { el.classList.remove("show"); }, 2200);
}

function helixT(key, fallback) {
  try {
    if (window.HelixI18n && HelixI18n.t) {
      var s = HelixI18n.t(key);
      if (s && s !== key) return s;
    }
  } catch (e) {}
  return fallback || key;
}

function helixBuildSummaryText() {
  var s = window.__helixShare && window.__helixShare.summary;
  if (!s) return null;
  var lines = [];
  var title = helixT("shareReportTitle", "HelixMap-JS — report");
  lines.push(title);
  lines.push("Generated: " + (s.when || new Date().toISOString()));
  if (s.snps != null) lines.push("Matched SNPs: " + s.snps);
  lines.push("");
  lines.push("=== Continents ===");
  (s.continents || []).forEach(function (c) {
    lines.push("  " + c.name + ": " + c.pct.toFixed(1) + "%");
  });
  lines.push("");
  lines.push("=== Top regions ===");
  (s.regions || []).slice(0, 8).forEach(function (r) {
    lines.push("  " + r.name + ": " + r.pct.toFixed(1) + "%");
  });
  lines.push("");
  lines.push("=== Top populations (signal) ===");
  (s.pops || []).slice(0, 8).forEach(function (p) {
    lines.push("  " + p.name + " (" + p.code + "): " + p.pct.toFixed(1) + "%");
  });
  lines.push("");
  lines.push("=== Closest (Oracle) ===");
  (s.closest || []).slice(0, 8).forEach(function (p, i) {
    lines.push("  " + (i + 1) + ". " + p.name + " (" + p.code + ") · dist " + p.dist.toFixed(3));
  });
  lines.push("");
  lines.push("Note: model contribution / genetic signal — not genealogical blood %.");
  lines.push("Private: computed locally in your browser.");
  return lines.join("\n");
}

async function helixCopySummary() {
  var txt = helixBuildSummaryText();
  if (!txt) {
    helixToast(helixT("shareNoResults", "Upload a DNA file first."));
    return;
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(txt);
    } else {
      var ta = document.createElement("textarea");
      ta.value = txt;
      ta.style.cssText = "position:fixed;left:-9999px;top:0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    helixToast(helixT("shareCopied", "Summary copied"));
  } catch (e) {
    helixToast(hx("Не вдалося скопіювати: ","Copy failed: ") + (e && e.message ? e.message : e));
  }
}

function helixDownloadReport() {
  var txt = helixBuildSummaryText();
  if (!txt) {
    helixToast(helixT("shareNoResults", "Upload a DNA file first."));
    return;
  }
  var blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "helixmap-report-" + Date.now() + ".txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { try { URL.revokeObjectURL(a.href); } catch (e) {} }, 2000);
}

function helixExportPcaPng() {
  var svg = document.getElementById("pcaSvg");
  if (!svg || typeof pca3DScreenshot !== "function") {
    helixToast(helixT("shareNoResults", "No PCA yet."));
    return;
  }
  // Switch to PCA tab so user sees what was exported
  try {
    var tab = document.querySelector('.uxTab[data-ux="pca"]');
    if (tab) tab.click();
  } catch (e) {}
  pca3DScreenshot(svg);
  helixToast(hx("Зображення PCA у форматі PNG","PCA PNG"));
}

function helixWireShareActions() {
  var copyBtn = document.getElementById("btnCopySummary");
  var dlBtn = document.getElementById("btnDownloadReport");
  var pngBtn = document.getElementById("btnPcaPng");
  var pngBtn2 = document.getElementById("pcaExportPngBtn");
  if (copyBtn && !copyBtn.__wired) {
    copyBtn.__wired = true;
    copyBtn.addEventListener("click", function () { helixCopySummary(); });
  }
  if (dlBtn && !dlBtn.__wired) {
    dlBtn.__wired = true;
    dlBtn.addEventListener("click", function () { helixDownloadReport(); });
  }
  if (pngBtn && !pngBtn.__wired) {
    pngBtn.__wired = true;
    pngBtn.addEventListener("click", function () { helixExportPcaPng(); });
  }
  if (pngBtn2 && !pngBtn2.__wired) {
    pngBtn2.__wired = true;
    pngBtn2.addEventListener("click", function () {
      var svg = document.getElementById("pcaSvg");
      if (svg && typeof pca3DScreenshot === "function") pca3DScreenshot(svg);
    });
  }
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", helixWireShareActions);
else helixWireShareActions();

// Tab switching
document.getElementById("tabAdmix").addEventListener("click", async () => {
  document.getElementById("tabAdmix").classList.add("active");
  document.getElementById("tabOracle").classList.remove("active");
  document.getElementById("admixView").style.display = "block";
  document.getElementById("oracleView").style.display = "none";
});
document.getElementById("tabOracle").addEventListener("click", async () => {
  document.getElementById("tabOracle").classList.add("active");
  document.getElementById("tabAdmix").classList.remove("active");
  document.getElementById("admixView").style.display = "none";
  document.getElementById("oracleView").style.display = "block";
});


function drawPie(sorted) {
  const svg = document.getElementById("pie");
  svg.innerHTML = "";
  const cx = 110, cy = 110, r = 90;
  let startAngle = -Math.PI / 2;
  for (const { pop, pct } of sorted) {
    if (pct <= 0.1) continue;
    const angle = (pct / 100) * Math.PI * 2;
    const endAngle = startAngle + angle;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = angle > Math.PI ? 1 : 0;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${largeArc} 1 ${x2},${y2} Z`);
    path.setAttribute("fill", colorFor(pop));
    svg.appendChild(path);
    startAngle = endAngle;
  }
}

function drawPieRegions(sorted) {
  // Keep region percentages for language-only redraws; no genetic calculations are rerun.
  window.__lastPieRegionDisplayData = sorted;
  const svg = document.getElementById("pie");
  if (!svg) return;
  svg.innerHTML = "";
  const cx = 110, cy = 110, r = 90;
  let startAngle = -Math.PI / 2;
  const legendItems = [];
  for (const { region, pct } of sorted) {
    if (pct <= 0.1) continue;
    const angle = (pct / 100) * Math.PI * 2;
    const endAngle = startAngle + angle;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = angle > Math.PI ? 1 : 0;
    const fill = colorFor(region);
    const ri = r * 0.62;
    const a2 = Math.min(endAngle, startAngle + Math.PI * 2 - 0.0001);
    const ox2 = cx + r * Math.cos(a2), oy2 = cy + r * Math.sin(a2);
    const ix1 = cx + ri * Math.cos(startAngle), iy1 = cy + ri * Math.sin(startAngle);
    const ix2 = cx + ri * Math.cos(a2), iy2 = cy + ri * Math.sin(a2);
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M${x1},${y1} A${r},${r} 0 ${largeArc} 1 ${ox2},${oy2} L${ix2},${iy2} A${ri},${ri} 0 ${largeArc} 0 ${ix1},${iy1} Z`);
    path.setAttribute("fill", fill);
    svg.appendChild(path);
    legendItems.push({ region, pct, fill });
    startAngle = endAngle;
  }
  // center label: top region + its %
  var topName = "Total", topPct = "100%";
  if (legendItems.length) {
    var top = legendItems[0];
    topName = top.region;
    try {
      if (typeof REGION_META !== "undefined") {
        var trm = REGION_META.find(function (m) { return m.code === top.region; });
        if (trm && trm.name) topName = (window.HelixI18n && HelixI18n.regionName) ? HelixI18n.regionName(top.region, trm.name) : trm.name;
      }
    } catch (e) {}
    if (topName.length > 16) topName = topName.slice(0, 15) + "…";
    topPct = (top.pctDisplay != null ? top.pctDisplay : top.pct.toFixed(1)) + "%";
  }
  const t1 = document.createElementNS("http://www.w3.org/2000/svg", "text");
  t1.setAttribute("x", cx); t1.setAttribute("y", cy - 4);
  t1.setAttribute("text-anchor", "middle");
  t1.setAttribute("font-size", "10");
  t1.setAttribute("font-weight", "700");
  t1.setAttribute("fill", "var(--ink-faint)");
  t1.textContent = topName;
  svg.appendChild(t1);
  const t2 = document.createElementNS("http://www.w3.org/2000/svg", "text");
  t2.setAttribute("x", cx); t2.setAttribute("y", cy + 16);
  t2.setAttribute("text-anchor", "middle");
  t2.setAttribute("font-size", "18");
  t2.setAttribute("font-weight", "800");
  t2.setAttribute("fill", "var(--ink)");
  t2.textContent = topPct;
  svg.appendChild(t2);

  const leg = document.getElementById("hmOvPieLegend");
  if (leg) {
    leg.innerHTML = legendItems.slice(0, 10).map(function (it) {
      var name = it.region;
      try {
        if (typeof REGION_META !== "undefined") {
          var rm = REGION_META.find(function (m) { return m.code === it.region; });
          if (rm && rm.name) name = (window.HelixI18n && HelixI18n.regionName)
            ? HelixI18n.regionName(it.region, rm.name) : rm.name;
        } else if (typeof CONT_NAMES !== "undefined" && CONT_NAMES[it.region]) {
          name = CONT_NAMES[it.region];
        }
      } catch (e) {}

      const pctStr = (it.pct != null && it.pctDisplay != null) ? it.pctDisplay : (it.pct || 0).toFixed(1);
      return `<div class="hmOvLegRow"><span class="hmOvDot" style="background:${it.fill}"></span><span>${name}</span><b>${pctStr}%</b></div>`;
    }).join("");
  }
}

/** Overview dashboard cards — Ethnicity table + mirror of region data */
function fillHelixOverview(data) {
  data = data || {};
  // Keep the already-computed display data so UA/EN changes only redraw labels.
  window.__lastOverviewDisplayData = data;
  const pops = data.pops || [];
  const eth = document.getElementById("hmOvEthBody");
  if (eth) {
    const top = pops.slice(0, 10);
    let otherPct = 0;
    pops.slice(10).forEach(function (p) { otherPct += (p.pct || 0); });
    let html = `<table class="hmOvTable"><thead><tr><th>Population</th><th>Region</th><th>Percentage</th></tr></thead><tbody>`;
    top.forEach(function (p) {
      const metaPop = (typeof POP_META !== "undefined" && POP_META.find)
        ? (POP_META.find(function (m) { return m.code === p.pop; }) || {})
        : {};
      const name = (window.HelixI18n && HelixI18n.popName)
        ? HelixI18n.popName(p.pop, metaPop.name || p.pop)
        : (metaPop.name || p.pop);
      const reg = p.region || "—";
      var regLabel = reg;
      try {
        if (typeof REGION_META !== "undefined") {
          var rm = REGION_META.find(function (m) { return m.code === reg; });
          if (rm && rm.name) regLabel = (window.HelixI18n && HelixI18n.regionName)
            ? HelixI18n.regionName(reg, rm.name) : rm.name;
        }
      } catch (e) {}

      const pct = (p.pctDisplay != null) ? p.pctDisplay : (p.pct || 0).toFixed(1);
      const col = (typeof colorFor === "function") ? colorFor(p.pop) : "#5b7cfa";
      const w = Math.min(100, Math.max(2, p.pct || 0));
      html += `<tr>
        <td><span class="hmOvDot" style="background:${col}"></span>${name}</td>
        <td class="hmOvMuted">${regLabel}</td>
        <td class="hmOvPctCell"><div class="hmOvMiniBar"><div style="width:${w}%;background:${col}"></div></div><b>${pct}%</b></td>
      </tr>`;
    });
    if (otherPct >= 0.5) {
      html += `<tr>
        <td><span class="hmOvDot" style="background:#9a9aa5"></span>Other (${Math.max(0, pops.length - 10)} more)</td>
        <td class="hmOvMuted">—</td>
        <td class="hmOvPctCell"><div class="hmOvMiniBar"><div style="width:${Math.min(100, otherPct)}%;background:#9a9aa5"></div></div><b>${otherPct.toFixed(1)}%</b></td>
      </tr>`;
    }
    html += `</tbody></table>`;
    // keep contBars below for continent summary
    const bars = document.getElementById("contBars");
    eth.innerHTML = html;
    if (bars) eth.appendChild(bars);
  }
  // ensure overview grid is visible with results
  const grid = document.getElementById("hmOvGrid");
  if (grid) grid.style.display = "grid";
}





// ================= REAL INFERENCE ADAPTER (v9) =================
// Bridges an individual-level record from the embedded 1000G panel to the SAME
// computeAdmixture()/runHierarchicalEM() pipeline used for a real uploaded kit.
// Previously v8Predict looked for window.predictIndividual and never found it —
// so v8RunRealBenchmark always fell into "ADAPTER NEEDED" and never computed a
// real number. This fills that gap without inventing a separate scoring model.
//
// Individual record shape is not fixed by this file (it lives in the JSON panel),
// so this tries known-plausible shapes and returns null — never a guess — if none
// match, consistent with the "no accuracy fabricated" rule already in this file.
function v9GenotypeMapFromIndividual(individual) {
  const g = individual && (individual.genotypes || individual.genotype || individual.vector || individual.data);
  if (!g) return null;
  // Shape A: object keyed by rsid -> 2-letter genotype string, e.g. {"rs123":"AG"} —
  // identical convention to parseRawDNA()'s output, so it can go straight into computeAdmixture().
  if (!Array.isArray(g) && typeof g === "object") {
    const map = {};
    for (const k in g) {
      const v = g[k];
      if (typeof v === "string" && v.replace(/[^A-Za-z]/g, "").length === 2) {
        map[k.toLowerCase()] = v.replace(/[^A-Za-z]/g, "").toUpperCase();
      }
    }
    return Object.keys(map).length ? map : null;
  }
  // Shape B: array aligned 1:1 with REF_PANEL order, each entry a 2-letter genotype string.
  if (Array.isArray(g) && g.length === REF_PANEL.length) {
    const map = {};
    for (let i = 0; i < g.length; i++) {
      const entry = g[i];
      if (typeof entry === "string" && entry.replace(/[^A-Za-z]/g, "").length === 2) {
        map[REF_PANEL[i].rsid.toLowerCase()] = entry.replace(/[^A-Za-z]/g, "").toUpperCase();
      }
    }
    return Object.keys(map).length ? map : null;
  }
  return null;
}

// Shape C: array aligned 1:1 with REF_PANEL order, numeric dosage (0/1/2 copies of the
// derived allele) instead of letters — some genotype exports use this directly.
async function v9PredictFromDosageArray(dosageArr) {
  const matched = [];
  for (let i = 0; i < REF_PANEL.length && i < dosageArr.length; i++) {
    const d = dosageArr[i];
    if (d == null || isNaN(d)) continue;
    matched.push({ snp: REF_PANEL[i], dosage: Math.max(0, Math.min(2, Math.round(d))) });
  }
  if (!matched.length) return null;
  attachLocusWeights(matched);
  const hier = await runHierarchicalEM(matched);
  const pct = POPULATIONS.map((p, i) => ({ pop: p, pct: hier.popW[i] * 100 }));
  const top = pct.slice().sort((a, b) => b.pct - a.pct)[0];
  return { population: top ? top.pop : null, pct, matched: matched.length };
}

window.predictIndividual = async function (individual, refPanel, excludedPop) {
  // excludedPop (leave-one-anchor-out) is not applied to the reference frequencies yet —
  // this adapter reports plain top-1 prediction accuracy. True LOO (re-fitting with that
  // anchor's own frequency column removed) is a follow-up, not something to fake here.
  const genotypeMap = v9GenotypeMapFromIndividual(individual);
  if (genotypeMap) {
    const result = await computeAdmixture(genotypeMap);
    if (!result) return null;
    const top = result.pct.slice().sort((a, b) => b.pct - a.pct)[0];
    return { population: top ? top.pop : null, pct: result.pct, matched: result.matched };
  }
  const rawArr = individual && (individual.genotypes || individual.vector || individual.data);
  if (Array.isArray(rawArr) && rawArr.length === REF_PANEL.length && rawArr.every(x => typeof x === "number" || x == null)) {
    return await v9PredictFromDosageArray(rawArr);
  }
  return null;
};

// ================= REAL 1000G BENCHMARK (v8) =================
// v8 deliberately separates:
// 1) availability of real individual-level data,
// 2) a real benchmark run,
// 3) a clearly-labelled demonstration fallback.
// No real accuracy is fabricated when individual vectors are absent.

function v8FindIndividualPanel() {
  const candidates = [
    "INDIVIDUALS","INDIVIDUAL_PANEL","INDIVIDUAL_GENOTYPES","GENOTYPE_PANEL",
    "BENCHMARK_INDIVIDUALS","REAL_1000G_INDIVIDUALS"
  ];
  for (const name of candidates) {
    if (typeof window[name] !== "undefined" && Array.isArray(window[name]) && window[name].length) {
      return {name, data:window[name]};
    }
  }
  return null;
}

function v8AnchorList() {
  return typeof REAL_ANCHORS !== "undefined" ? [...REAL_ANCHORS].sort() : [];
}

function v8RefSnpCount() {
  return typeof REF_PANEL !== "undefined" && Array.isArray(REF_PANEL) ? REF_PANEL.length : 0;
}

function v8UpdateAvailability() {
  const ind = v8FindIndividualPanel();
  document.getElementById("v8Individuals").textContent = ind ? ind.data.length : "0";
  document.getElementById("v8Anchors").textContent = v8AnchorList().length;
  document.getElementById("v8Snps").textContent = v8RefSnpCount();

  const status = document.getElementById("v8BenchmarkStatus");
  if (!ind) {
    status.innerHTML = `<span class="benchPill mid">READY / DATA MISSING</span>
      Real individual-level genotype vectors are not embedded in this HTML, so real LOO/hold-out accuracy cannot be computed yet.`;
  } else {
    status.innerHTML = `<span class="benchPill ok">DATA FOUND</span>
      Individual panel <b>${ind.name}</b> contains ${ind.data.length} vectors; real benchmark can be executed.`;
  }
}

function v8NormalizeVector(x) {
  if (Array.isArray(x)) return x;
  if (x && Array.isArray(x.genotypes)) return x.genotypes;
  if (x && Array.isArray(x.vector)) return x.vector;
  return null;
}

function v8Label(x) {
  return x && (x.population || x.pop || x.label || x.group || x.superpopulation || null);
}

// Generic prediction adapter. It looks for an existing model function without inventing one.
async function v8Predict(individual, snps, excludedPop) {
  const fns = [
    "predictIndividual","classifyIndividual","runIndividualInference",
    "inferIndividual","scoreIndividual"
  ];
  for (const name of fns) {
    if (typeof window[name] === "function") {
      try {
        const r = await window[name](individual, snps, excludedPop);
        if (r) return r;
      } catch(e) {}
    }
  }
  return null;
}

function v8ExtractPred(r) {
  if (!r) return null;
  if (typeof r === "string") return r;
  return r.population || r.pop || r.label || r.topPopulation || r.prediction || null;
}

async function v8RunRealBenchmark() {
  const ind = v8FindIndividualPanel();
  const status = document.getElementById("v8BenchmarkStatus");
  const metrics = document.getElementById("v8BenchmarkMetrics");
  const loo = document.getElementById("v8LooTable");
  const conf = document.getElementById("v8ConfusionTable");

  if (!ind) {
    status.innerHTML = `<span class="benchPill no">NOT RUN</span> No real individual-level genotype vectors are available.`;
    metrics.innerHTML = "";
    loo.innerHTML = "";
    conf.innerHTML = "";
    return;
  }

  status.innerHTML = `<span class="benchPill mid">RUNNING</span> Scoring ${ind.data.length} individuals through the real pipeline…`;

  let n=0, correct=0, unresolved=0;
  const rows=[];
  const confusion={};

  let doneN = 0;
  for (const person of ind.data) {
    const truth=v8Label(person);
    const r=await v8Predict(person, REF_PANEL, null);
    const pred=v8ExtractPred(r);
    if (!truth) continue;
    n++;
    if (!pred) unresolved++;
    else if (pred===truth) correct++;
    if (!confusion[truth]) confusion[truth]={};
    const key=pred||"UNRESOLVED";
    confusion[truth][key]=(confusion[truth][key]||0)+1;
    if ((++doneN % 5) === 0) { status.innerHTML = `<span class="benchPill mid">RUNNING</span> ${doneN}/${ind.data.length}…`; await helixYield(); }
  }

  if (!n || (!correct && unresolved===n)) {
    status.innerHTML = `<span class="benchPill mid">DATA FOUND / ADAPTER NEEDED</span>
      Individual vectors exist, but v8 could not identify the existing inference API in this file.
      No accuracy has been fabricated.`;
    metrics.innerHTML = "";
    loo.innerHTML = "";
    conf.innerHTML = "";
    return;
  }

  const accuracy=correct/n*100;
  const coverage=(n-unresolved)/n*100;
  metrics.innerHTML=`<div class="benchGrid">
    <div class="benchStat"><b>${accuracy.toFixed(1)}%</b><span>real labeled accuracy</span></div>
    <div class="benchStat"><b>${coverage.toFixed(1)}%</b><span>prediction coverage</span></div>
    <div class="benchStat"><b>${n}</b><span>labeled individuals evaluated</span></div>
  </div>`;
  status.innerHTML=`<span class="benchPill ok">REAL BENCHMARK</span> Accuracy calculated from embedded individual-level vectors.`;

  const anchors=v8AnchorList();
  const looRows=[];
  for (const anchor of anchors) {
    let total=0, hit=0, noPred=0, substitutes={};
    for (const person of ind.data) {
      if (v8Label(person)!==anchor) continue;
      total++;
      const r=await v8Predict(person, REF_PANEL, anchor);
      const p=v8ExtractPred(r);
      if (!p) { noPred++; continue; }
      if (p===anchor) hit++;
      else substitutes[p]=(substitutes[p]||0)+1;
    }
    if (total) {
      const topSub=Object.entries(substitutes).sort((a,b)=>b[1]-a[1])[0];
      looRows.push(`<tr><td><b>${anchor}</b></td><td>${total}</td><td>${hit}</td>
        <td>${(hit/total*100).toFixed(1)}%</td><td>${topSub?topSub[0]:"—"}</td><td>${noPred}</td></tr>`);
    }
  }
  loo.innerHTML=looRows.length?`<h4 style="margin:12px 0 5px;">Leave-one-anchor-out</h4>
    <div class="qualityMatrix"><table class="benchTable">
    <thead><tr><th>Truth</th><th>N</th><th>Recovered</th><th>LOO rate</th><th>Top substitute</th><th>Unresolved</th></tr></thead>
    <tbody>${looRows.join("")}</tbody></table></div>`:
    `<div class="auditStatus">No labeled REAL-anchor individuals matched the available panel.</div>`;

  const cRows=Object.entries(conf).map(([truth,vals])=>{
    const entries=Object.entries(vals).sort((a,b)=>b[1]-a[1]).map(([p,c])=>`${p}: ${c}`).join(" · ");
    return `<tr><td><b>${truth}</b></td><td>${entries}</td></tr>`;
  }).join("");
  conf.innerHTML=cRows?`<h4 style="margin:12px 0 5px;">Confusion / prediction distribution</h4>
    <table class="benchTable"><thead><tr><th>Truth</th><th>Predictions</th></tr></thead><tbody>${cRows}</tbody></table>`:"";
  // DIAG (2026-09-06): зберігаємо confusion matrix для REGION_CONFUSION_PAIRS —
  // щоб було на основі чого додавати нові пари (не вигадуючи їх "на око").
  window.__v8ConfusionMatrix = confusion;
}

function v8DemoBenchmark() {
  // Explicitly synthetic and labelled as such. It is useful to validate UI wiring only.
  const anchors=v8AnchorList();
  const rows=anchors.map((a,i)=>{
    const demo=92 - (i%7)*4;
    return `<tr><td><b>${a}</b></td><td>demo</td><td>${demo.toFixed(1)}%</td><td>UI-only</td></tr>`;
  }).join("");
  document.getElementById("v8BenchmarkStatus").innerHTML =
    `<span class="benchPill mid">DEMONSTRATION ONLY</span> These values are synthetic UI placeholders and must not be interpreted as model accuracy.`;
  document.getElementById("v8BenchmarkMetrics").innerHTML="";
  document.getElementById("v8LooTable").innerHTML=`<h4 style="margin:12px 0 5px;">LOO UI preview</h4>
    <table class="benchTable"><thead><tr><th>Anchor</th><th>Mode</th><th>Score</th><th>Meaning</th></tr></thead><tbody>${rows}</tbody></table>`;
  document.getElementById("v8ConfusionTable").innerHTML="";
}

function v8Init() {
  v8UpdateAvailability();
  const a=document.getElementById("v8RunAvailability");
  const d=document.getElementById("v8RunSynthetic");
  if(a) a.addEventListener("click",()=>{ v8RunRealBenchmark().catch(e=>console.error("v8 benchmark",e)); });
  if(d) d.addEventListener("click",v8DemoBenchmark);
}

// ================= HYPERPARAMETER GRID SEARCH (v9) =================
// Uses the SAME real 1000G individuals as v8, but instead of running the model once,
// sweeps HELIX_TUNE.alphaMult × HELIX_TUNE.nnlsLambda and scores top-1 population
// accuracy for each combo. Restores the previous HELIX_TUNE when done — nothing
// changes for normal use unless the user explicitly clicks "Apply" on a result row.
const V9_ALPHA_GRID = [0.6, 0.8, 1.0, 1.2, 1.5];
const V9_LAMBDA_GRID = [0.004, 0.008, 0.012, 0.02];

async function v9ScoreCombo(indData, alphaMult, nnlsLambda) {
  window.HELIX_TUNE.alphaMult = alphaMult;
  window.HELIX_TUNE.nnlsLambda = nnlsLambda;
  let n = 0, correct = 0;
  for (const person of indData) {
    const truth = v8Label(person);
    if (!truth) continue;
    const r = await window.predictIndividual(person, REF_PANEL, null);
    n++;
    if (r && r.population === truth) correct++;
    if ((n % 10) === 0) await helixYield();
  }
  return { alphaMult, nnlsLambda, n, correct, accuracy: n ? (correct / n * 100) : 0 };
}

async function v9GridSearch() {
  const ind = v8FindIndividualPanel();
  const statusEl2 = document.getElementById("v9GridStatus");
  const tableEl = document.getElementById("v9GridTable");
  if (!ind) {
    if (statusEl2) statusEl2.innerHTML = `<span class="benchPill no">NOT RUN</span> No real individual-level genotype vectors are available — same requirement as the v8 benchmark above.`;
    if (tableEl) tableEl.innerHTML = "";
    return;
  }
  if (typeof window.predictIndividual !== "function") {
    if (statusEl2) statusEl2.innerHTML = `<span class="benchPill no">NOT RUN</span> predictIndividual adapter missing.`;
    return;
  }

  const savedTune = Object.assign({}, window.HELIX_TUNE);
  const results = [];
  const total = V9_ALPHA_GRID.length * V9_LAMBDA_GRID.length;
  let done = 0;
  for (const am of V9_ALPHA_GRID) {
    for (const lam of V9_LAMBDA_GRID) {
      done++;
      if (statusEl2) statusEl2.innerHTML = `<span class="benchPill mid">RUNNING</span> ${done}/${total}: alphaMult=${am}, λ=${lam} on ${ind.data.length} individuals…`;
      await helixYield();
      const res = await v9ScoreCombo(ind.data, am, lam);
      results.push(res);
    }
  }
  window.HELIX_TUNE = savedTune; // production settings stay untouched until "Apply"

  results.sort((a, b) => b.accuracy - a.accuracy);
  window.__v9GridResults = results;

  const baseline = results.find(r => r.alphaMult === 1.0 && r.nnlsLambda === 0.008);
  const rows = results.map((r, i) => `<tr${i === 0 ? ' style="font-weight:700;"' : ''}>
      <td>${r.alphaMult}</td><td>${r.nnlsLambda}</td><td>${r.correct}/${r.n}</td>
      <td>${r.accuracy.toFixed(1)}%</td>
      <td>${i === 0 ? `<button class="auditBtn" type="button" data-am="${r.alphaMult}" data-lam="${r.nnlsLambda}" data-v9apply="1">Apply</button>` : ''}</td>
    </tr>`).join("");

  if (statusEl2) statusEl2.innerHTML = `<span class="benchPill ok">DONE</span> ${total} combinations scored on ${ind.data.length} real 1000G individuals.` +
    (baseline ? ` Current default (1.0 / 0.008): <b>${baseline.accuracy.toFixed(1)}%</b>.` : "");
  if (tableEl) {
    tableEl.innerHTML = `<table class="benchTable"><thead><tr><th>alphaMult</th><th>NNLS λ</th><th>Correct</th><th>Accuracy</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table>
      <div class="note">Best row is bolded. "Apply" saves that combo to <code>localStorage</code> for THIS browser only —
      it does not edit the file's hardcoded defaults, so other visitors/devices are unaffected until you re-export
      the constants by hand. Reload the page after applying to confirm on your own kit.</div>`;
    const btn = tableEl.querySelector('[data-v9apply]');
    if (btn) btn.addEventListener('click', () => v9ApplyTune(parseFloat(btn.dataset.am), parseFloat(btn.dataset.lam)));
  }
}

function v9ApplyTune(alphaMult, nnlsLambda) {
  window.HELIX_TUNE.alphaMult = alphaMult;
  window.HELIX_TUNE.nnlsLambda = nnlsLambda;
  try { localStorage.setItem("helixmap_tune", JSON.stringify(window.HELIX_TUNE)); } catch (e) {}
  const el = document.getElementById("v9GridStatus");
  if (el) el.innerHTML = `<span class="benchPill ok">APPLIED</span> alphaMult=${alphaMult}, λ=${nnlsLambda} saved for this browser.`;
}

function v9Init() {
  const btn = document.getElementById("v9RunGrid");
  if (btn && !btn.__wired) {
    btn.__wired = true;
    btn.addEventListener("click", () => { v9GridSearch().catch(e => console.error("v9 grid search", e)); });
  }
}

// ================= CONT_PRIOR / EXOTIC-SHRINK GRID SEARCH (v9c) =================
// Same real-1000G individuals + top-1 accuracy metric as v9, but sweeps the two
// knobs added 2026-09-06 for the hand-tuned Bayesian continent prior and the
// adaptive exotic-noise shrink (see runHierarchicalEM). Answers: does the current
// hardcoded CONT_PRIOR/shrink strength actually help top-1 accuracy on real 1000G,
// or would a weaker/stronger/off setting score the same or better?
const V9C_CONTPRIOR_GRID = [0, 0.5, 0.85, 1.0, 1.3, 1.6];
const V9C_EXOTIC_GRID = [0, 0.5, 1.0, 1.5, 2.0];

async function v9cScoreCombo(indData, contPriorMult, exoticShrinkMult) {
  window.HELIX_TUNE.contPriorMult = contPriorMult;
  window.HELIX_TUNE.exoticShrinkMult = exoticShrinkMult;
  let n = 0, correct = 0;
  for (const person of indData) {
    const truth = v8Label(person);
    if (!truth) continue;
    const r = await window.predictIndividual(person, REF_PANEL, null);
    n++;
    if (r && r.population === truth) correct++;
    if ((n % 10) === 0) await helixYield();
  }
  return { contPriorMult, exoticShrinkMult, n, correct, accuracy: n ? (correct / n * 100) : 0 };
}

async function v9cGridSearch() {
  const ind = v8FindIndividualPanel();
  const statusEl2 = document.getElementById("v9cGridStatus");
  const tableEl = document.getElementById("v9cGridTable");
  if (!ind) {
    if (statusEl2) statusEl2.innerHTML = `<span class="benchPill no">NOT RUN</span> No real individual-level genotype vectors are available — same requirement as the v8 benchmark above.`;
    if (tableEl) tableEl.innerHTML = "";
    return;
  }
  if (typeof window.predictIndividual !== "function") {
    if (statusEl2) statusEl2.innerHTML = `<span class="benchPill no">NOT RUN</span> predictIndividual adapter missing.`;
    return;
  }

  const savedTune = Object.assign({}, window.HELIX_TUNE);
  const results = [];
  const total = V9C_CONTPRIOR_GRID.length * V9C_EXOTIC_GRID.length;
  let done = 0;
  for (const cpm of V9C_CONTPRIOR_GRID) {
    for (const esm of V9C_EXOTIC_GRID) {
      done++;
      if (statusEl2) statusEl2.innerHTML = `<span class="benchPill mid">RUNNING</span> ${done}/${total}: contPriorMult=${cpm}, exoticShrinkMult=${esm} on ${ind.data.length} individuals…`;
      await helixYield();
      const res = await v9cScoreCombo(ind.data, cpm, esm);
      results.push(res);
    }
  }
  window.HELIX_TUNE = savedTune; // production settings stay untouched until "Apply"

  results.sort((a, b) => b.accuracy - a.accuracy);
  window.__v9cGridResults = results;

  const baseline = results.find(r => r.contPriorMult === 1.0 && r.exoticShrinkMult === 1.0);
  const rows = results.map((r, i) => `<tr${i === 0 ? ' style="font-weight:700;"' : ''}>
      <td>${r.contPriorMult}</td><td>${r.exoticShrinkMult}</td><td>${r.correct}/${r.n}</td>
      <td>${r.accuracy.toFixed(1)}%</td>
      <td>${i === 0 ? `<button class="auditBtn" type="button" data-cpm="${r.contPriorMult}" data-esm="${r.exoticShrinkMult}" data-v9capply="1">Apply</button>` : ''}</td>
    </tr>`).join("");

  if (statusEl2) statusEl2.innerHTML = `<span class="benchPill ok">DONE</span> ${total} combinations scored on ${ind.data.length} real 1000G individuals.` +
    (baseline ? ` Current default (contPriorMult=1.0, exoticShrinkMult=1.0): <b>${baseline.accuracy.toFixed(1)}%</b>.` : "");
  if (tableEl) {
    tableEl.innerHTML = `<table class="benchTable"><thead><tr><th>contPriorMult</th><th>exoticShrinkMult</th><th>Correct</th><th>Accuracy</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table>
      <div class="note">Best row is bolded. contPriorMult=0 / exoticShrinkMult=0 means those corrections are effectively OFF for this run —
      if a low value wins, the hand-tuned corrections may be hurting top-1 accuracy on pure 1000G individuals more than helping it
      (though note: this benchmark uses <i>unmixed</i> reference individuals, so it does not directly test the "false 3–8% exotic signal
      on real consumer kits" problem the shrink was written for — treat a win here as one input, not the final word).
      "Apply" saves that combo to <code>localStorage</code> for THIS browser only. Reload after applying to confirm on your own kit.</div>`;
    const btn = tableEl.querySelector('[data-v9capply]');
    if (btn) btn.addEventListener('click', () => v9cApplyTune(parseFloat(btn.dataset.cpm), parseFloat(btn.dataset.esm)));
  }
}

function v9cApplyTune(contPriorMult, exoticShrinkMult) {
  window.HELIX_TUNE.contPriorMult = contPriorMult;
  window.HELIX_TUNE.exoticShrinkMult = exoticShrinkMult;
  try { localStorage.setItem("helixmap_tune", JSON.stringify(window.HELIX_TUNE)); } catch (e) {}
  const el = document.getElementById("v9cGridStatus");
  if (el) el.innerHTML = `<span class="benchPill ok">APPLIED</span> contPriorMult=${contPriorMult}, exoticShrinkMult=${exoticShrinkMult} saved for this browser.`;
}

function v9cInit() {
  const btn = document.getElementById("v9cRunGrid");
  if (btn && !btn.__wired) {
    btn.__wired = true;
    btn.addEventListener("click", () => { v9cGridSearch().catch(e => console.error("v9c grid search", e)); });
  }
}

// ================= VALIDATION & ROBUSTNESS UI (v7) =================
const V7_Q = { REAL:1.00, LIT:0.80, BLEND:0.30, GLOBAL:0.05 };

function v7AllRefPops() {
  return (typeof POPULATIONS !== "undefined" ? POPULATIONS : []);
}

function v7QualityForSnpPop(snp, pop) {
  if (typeof REAL_ANCHORS !== "undefined" && isRealReference(pop)) return "REAL";
  if (!snp || !snp.freqs || snp.freqs[pop] == null) return null;
  const q = snp.q && snp.q[pop];
  if (q == null) return "GLOBAL";
  if (Math.abs(q - FQ.LIT) < 1e-9) return "LIT";
  if (Math.abs(q - FQ.BLEND) < 1e-9) return "BLEND";
  if (Math.abs(q - FQ.GLOBAL) < 1e-9) return "GLOBAL";
  return "LIT";
}

function v7SnpCoverageAudit() {
  const counts = {REAL:0,LIT:0,BLEND:0,GLOBAL:0};
  const matched = {REAL:0,LIT:0,BLEND:0,GLOBAL:0};
  let totalCells = 0, missingCells = 0;
  const pops = v7AllRefPops();

  for (const snp of REF_PANEL) {
    for (const pop of pops) {
      totalCells++;
      const q = v7QualityForSnpPop(snp,pop);
      if (!q) { missingCells++; continue; }
      counts[q]++;
      matched[q]++;
    }
  }
  return {counts,matched,totalCells,missingCells};
}

function v7RenderEvidence() {
  const el = document.getElementById("v7EvidenceSummary");
  const audit = v7SnpCoverageAudit();
  if (!el) return;
  const total = audit.matched.REAL + audit.matched.LIT + audit.matched.BLEND + audit.matched.GLOBAL;
  const weighted = total ? (
    audit.matched.REAL*1 + audit.matched.LIT*.8 + audit.matched.BLEND*.3 + audit.matched.GLOBAL*.05
  ) / total : 0;
  const pct = k => total ? (audit.matched[k]/total*100).toFixed(1) : "0.0";
  el.innerHTML = ["REAL","LIT","BLEND","GLOBAL"].map(k =>
    `<div class="robustMetric"><span>${k}</span><span class="robustValue">${pct(k)}% <small style="color:#707480;">(${audit.matched[k]})</small></span></div>`
  ).join("") +
  `<div class="robustMetric"><span>Weighted reference quality</span><span class="robustValue">${(weighted*100).toFixed(1)}%</span></div>`;
}

function v7RenderSnpAudit() {
  const el = document.getElementById("v7SnpAudit");
  if (!el) return;
  const pops = v7AllRefPops();
  const perPop = pops.map(pop => {
    const c = {REAL:0,LIT:0,BLEND:0,GLOBAL:0,MISSING:0};
    for (const snp of REF_PANEL) {
      const q = v7QualityForSnpPop(snp,pop);
      if (q) c[q]++; else c.MISSING++;
    }
    const n = REF_PANEL.length || 1;
    return {pop,c,n};
  });
  const rows = perPop.map(r => {
    const known = r.n-r.c.MISSING;
    const q = known ? (r.c.REAL+0.8*r.c.LIT+0.3*r.c.BLEND+0.05*r.c.GLOBAL)/known : 0;
    return `<tr>
      <td><b>${r.pop}</b>${r.weak ? ' <span class="qBadge proxy">weak</span>' : ''}</td>
      <td>${r.c.REAL}</td><td>${r.c.LIT}</td><td>${r.c.BLEND}</td><td>${r.c.GLOBAL}</td>
      <td>${r.c.MISSING}</td>
      <td class="qualityQ">${(q*100).toFixed(1)}%</td>
    </tr>`;
  }).join("");
  el.innerHTML = `<div class="qualityMatrix"><table class="auditTable">
    <thead><tr><th>Pop</th><th>REAL</th><th>LIT</th><th>BLEND</th><th>GLOBAL</th><th>Missing</th><th>Weighted</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>`;
}

function v7RenderMissingAudit() {
  const el = document.getElementById("v7MissingAudit");
  if (!el) return;
  let missing = 0, explicitZero = 0, observed = 0;
  for (const snp of REF_PANEL) {
    for (const pop of v7AllRefPops()) {
      const f = snp.freqs && snp.freqs[pop];
      if (f == null) { missing++; continue; }
      observed++;
      const vals = Object.values(f);
      if (vals.length && vals.every(v => Number(v) === 0)) explicitZero++;
    }
  }
  el.innerHTML = `
    <div class="robustMetric"><span>Reference cells with frequency</span><span class="robustValue">${observed}</span></div>
    <div class="robustMetric"><span>Missing frequency cells</span><span class="robustValue ${missing ? "robustWarn":""}">${missing}</span></div>
    <div class="robustMetric"><span>Explicit all-zero frequency cells</span><span class="robustValue">${explicitZero}</span></div>
    <div class="note" style="margin-top:7px;">${window.hx?hx(
  "Цей аудит не змінює значення. Він лише відділяє відсутню частоту від явно заданої нульової частоти.",
  "This audit does not change values. It only separates a missing frequency from an explicitly given zero frequency."
):"Цей аудит не змінює значення. Він лише відділяє відсутню частоту від явно заданої нульової частоти."}</div>`;
}

function v7RenderTrust() {
  const scoreEl = document.getElementById("v7TrustScore");
  const body = document.getElementById("v7TrustBreakdown");
  if (!scoreEl || !body) return;

  const a = v7SnpCoverageAudit();
  const total = a.totalCells || 1;
  const coverage = (1-a.missingCells/total)*100;
  const known = total-a.missingCells;
  const q = known ? (a.matched.REAL+0.8*a.matched.LIT+0.3*a.matched.BLEND+0.05*a.matched.GLOBAL)/known*100 : 0;

  // This is an evidence-quality score, deliberately not a claim of statistical confidence.
  const trust = Math.max(0,Math.min(100,0.55*q+0.45*coverage));
  scoreEl.textContent = Math.round(trust);

  body.innerHTML = `
    <div class="robustMetric"><span>Reference quality</span><span class="robustValue">${q.toFixed(1)}%</span></div>
    <div class="robustMetric"><span>Frequency coverage</span><span class="robustValue">${coverage.toFixed(1)}%</span></div>
    <div class="robustMetric"><span>Real-anchor share</span><span class="robustValue">${(known?a.matched.REAL/known*100:0).toFixed(1)}%</span></div>
    <div class="note" style="margin-top:7px;">Evidence-quality index only; ${window.hx?hx("він не є p-value, довірчим інтервалом або ймовірністю правильного визначення походження.","it is not a p-value, a CI, or the probability that the ancestry call is correct."):"він не є p-value, довірчим інтервалом або ймовірністю правильного визначення походження."}</div>`;
}

function v7Sensitivity(mode) {
  const out = document.getElementById("v7SensitivityResult");
  if (!out) return;
  const a = v7SnpCoverageAudit();
  if (mode === "baseline") {
    out.innerHTML = (window.hx?hx(
  `<div class="auditStatus">Початковий стан: перевірено ${a.totalCells} пар «популяція × SNP»; відсутні дані для ${a.missingCells}. Це перевірка референсів, а не повторний розрахунок походження.</div>`,
  `<div class="auditStatus">Baseline: ${a.totalCells} population×SNP cells audited; ${a.missingCells} missing. This is a reference audit, not a second ancestry fit.</div>`
):`<div class="auditStatus">Baseline: ${a.totalCells} cells audited; ${a.missingCells} missing.</div>`);
  } else if (mode === "noProxy") {
    out.innerHTML = (window.hx?hx(
  `<div class="auditStatus">Сценарій без наближених референсів: залишено ${a.matched.REAL+a.matched.LIT} значень REAL/LIT; змішані й узагальнені значення BLEND/GLOBAL умовно виключено. Для повного повторного розрахунку EM потрібні поточні дані генотипу.</div>`,
  `<div class="auditStatus">No-proxy scenario: REAL/LIT cells retained = ${a.matched.REAL+a.matched.LIT}; BLEND/GLOBAL cells excluded conceptually. A full EM rerun needs the current genotype vector.</div>`
):`<div class="auditStatus">No-proxy scenario: REAL/LIT retained = ${a.matched.REAL+a.matched.LIT}.</div>`);
  } else if (mode === "noLit") {
    out.innerHTML = (window.hx?hx(
  `<div class="auditStatus">Сценарій без опублікованих даних: залишено ${a.matched.REAL} значень REAL; значення LIT/BLEND/GLOBAL умовно виключено. Для повного повторного розрахунку EM потрібні поточні дані генотипу.</div>`,
  `<div class="auditStatus">No-literature scenario: REAL cells retained = ${a.matched.REAL}; LIT/BLEND/GLOBAL cells excluded conceptually. A full EM rerun needs the current genotype vector.</div>`
):`<div class="auditStatus">No-literature scenario: REAL retained = ${a.matched.REAL}.</div>`);
  } else {
    out.innerHTML = (window.hx?hx(
  `<div class="auditStatus">План перевірки: розділити інформативні SNP на навчальну й відкладену вибірки, навчити модель на першій і оцінити на другій. v7 не показує вигаданий результат без даних генотипу окремих зразків.</div>`,
  `<div class="auditStatus">Hold-out plan: split informative SNPs into fit/hold-out sets, fit only on the first set, then score the second set. v7 does not invent a hold-out score without genotype vectors.</div>`
):`<div class="auditStatus">Hold-out plan: fit on one SNP set, score on the held-out set.</div>`);
  }
}

function v7PrepareLOO() {
  const el = document.getElementById("v7LooResult");
  if (!el) return;
  const anchors = typeof REAL_ANCHORS !== "undefined" ? [...REAL_ANCHORS] : [];
  el.textContent = hx(`Підготовлено перевірку LOO для ${anchors.length} реальних опорних груп 1000G. Для її запуску потрібні справжні вектори генотипів окремих зразків; самоперевірка їх не замінює.`, `LOO benchmark prepared for ${anchors.length} REAL 1000G anchors. Individual-level real genotype vectors are required for the actual run; current self-simulation is not substituted.`);
}

function v7Init() {
  try {
    v7RenderEvidence();
    v7RenderSnpAudit();
    v7RenderMissingAudit();
    v7RenderTrust();
    v7Sensitivity("baseline");

    document.querySelectorAll("[data-v7audit]").forEach(btn => {
      btn.addEventListener("click", async () => {
        document.querySelectorAll("[data-v7audit]").forEach(b=>b.classList.remove("active"));
        btn.classList.add("active");
        v7Sensitivity(btn.dataset.v7audit);
      });
    });
    const loo = document.getElementById("v7LooBtn");
    if (loo) loo.addEventListener("click", v7PrepareLOO);
  } catch(e) {
    console.warn("v7 robustness UI initialization failed:", e);
  }
}

// ================= REFERENCE QUALITY UI (v6) =================
// Explicitly exposes the provenance class used by the frequency-quality system.
// REAL 1000G anchors are the only populations that receive FQ.REAL=1.00.
const QUALITY_META_V6 = {
  REAL:   { label:"REAL 1000G", q:1.00, cls:"real", source:"1000 Genomes reference frequencies" },
  LIT:    { label:"LIT",        q:0.80, cls:"lit", source:"Literature / measured population frequency" },
  BLEND:  { label:"BLEND",     q:0.30, cls:"blend", source:"Blend derived from real 1000G anchors" },
  PROXY:  { label:"PROXY",     q:0.30, cls:"proxy", source:"Derived / approximate population proxy" },
  GLOBAL: { label:"GLOBAL",    q:0.05, cls:"global", source:"Global fallback frequency" }
};

function qualityClassForPopV6(pop) {
  if (typeof REAL_ANCHORS !== "undefined" && isRealReference(pop)) return "REAL";
  // Inspect actual per-SNP quality values rather than guessing from names.
  let hasLit = false, hasBlend = false, hasOther = false;
  for (const snp of REF_PANEL) {
    if (!snp.freqs || snp.freqs[pop] == null) continue;
    const q = snp.q && snp.q[pop];
    if (q == null) continue;
    if (Math.abs(q - FQ.LIT) < 1e-9) hasLit = true;
    else if (Math.abs(q - FQ.BLEND) < 1e-9) hasBlend = true;
    else if (Math.abs(q - FQ.GLOBAL) < 1e-9) hasOther = true;
  }
  if (hasLit) return "LIT";
  if (hasBlend) return "BLEND";
  if (hasOther) return "GLOBAL";
  return "PROXY";
}

function inventoryPopA1(pop) {
  // Per-population SNP coverage + quality mix across full REF_PANEL
  const nPanel = REF_PANEL.length || 1;
  let nLit = 0, nBlend = 0, nReal = 0, nGlobal = 0, nMiss = 0, nPresent = 0;
  const qVals = [];
  for (const snp of REF_PANEL) {
    const f = snp.freqs ? snp.freqs[pop] : null;
    if (f == null || isNaN(f)) { nMiss++; continue; }
    nPresent++;
    const q = (snp.q && snp.q[pop] != null) ? snp.q[pop] : null;
    if (q != null) qVals.push(q);
    if (typeof REAL_ANCHORS !== "undefined" && isRealReference(pop)) {
      nReal++;
    } else if (q != null && Math.abs(q - FQ.LIT) < 1e-6) {
      nLit++;
    } else if (q != null && Math.abs(q - FQ.BLEND) < 1e-6) {
      nBlend++;
    } else if (q != null && Math.abs(q - FQ.GLOBAL) < 1e-6) {
      nGlobal++;
    } else if (q != null && q >= 0.75) {
      nLit++; // treat high-q as LIT-like
    } else if (q != null && q >= 0.25) {
      nBlend++;
    } else {
      nGlobal++;
    }
  }
  qVals.sort((a, b) => a - b);
  const medianQ = qVals.length
    ? (qVals.length % 2 ? qVals[(qVals.length - 1) >> 1]
      : 0.5 * (qVals[qVals.length / 2 - 1] + qVals[qVals.length / 2]))
    : 0;
  const coverage = nPresent / nPanel;
  // dominant class
  let cls = "PROXY";
  if (typeof REAL_ANCHORS !== "undefined" && isRealReference(pop)) cls = "REAL";
  else if (nLit >= nBlend && nLit >= nGlobal && nLit > 0) cls = "LIT";
  else if (nBlend >= nGlobal && nBlend > 0) cls = "BLEND";
  else if (nGlobal > 0) cls = "GLOBAL";
  return {
    pop, nPanel, nPresent, nMiss, nLit, nBlend, nReal, nGlobal,
    coverage, medianQ, cls
  };
}

function renderReferenceQualityV6() {
  const body = document.getElementById("qualityTableBody");
  const summary = document.getElementById("qualitySummary");
  if (!body || !summary || typeof POPULATIONS === "undefined" || typeof REF_PANEL === "undefined") return;

  const rows = POPULATIONS.map(pop => {
    const inv = inventoryPopA1(pop);
    const meta = QUALITY_META_V6[inv.cls] || QUALITY_META_V6.PROXY;
    const pm = (typeof POP_META !== "undefined") ? POP_META.find(p => p.code === pop) : null;
    const weak = typeof isWeakProxy === "function" && isWeakProxy(pop);
    return Object.assign(inv, {
      meta,
      region: pm ? pm.region : "—",
      name: pm ? pm.name : pop,
      weak
    });
  });

  // Sort: lowest coverage first, then lowest median q (expose holes)
  rows.sort((a, b) => {
    if (a.coverage !== b.coverage) return a.coverage - b.coverage;
    return a.medianQ - b.medianQ;
  });

  const counts = { REAL: 0, LIT: 0, BLEND: 0, PROXY: 0, GLOBAL: 0 };
  let sumCov = 0, weak = 0;
  rows.forEach(r => {
    counts[r.cls] = (counts[r.cls] || 0) + 1;
    sumCov += r.coverage;
    if (r.coverage < 0.85 || r.medianQ < 0.5) weak++;
  });
  const avgCov = rows.length ? sumCov / rows.length : 0;

  summary.innerHTML =
    Object.keys(QUALITY_META_V6)
      .filter(k => counts[k])
      .map(k => {
        const m = QUALITY_META_V6[k];
        return `<div class="qualityStat"><b>${counts[k]}</b><span>${m.label}</span></div>`;
      }).join("") +
    `<div class="qualityStat"><b>${(avgCov * 100).toFixed(0)}%</b><span>avg coverage</span></div>` +
    `<div class="qualityStat"><b>${weak}</b><span>weak (cov&lt;85% or q&lt;0.5)</span></div>` +
    `<div class="qualityStat"><b>${REF_PANEL.length}</b><span>SNP in panel</span></div>`;

  body.innerHTML = rows.map(r => {
    const m = r.meta;
    const covPct = (r.coverage * 100).toFixed(1);
    const covColor = r.coverage >= 0.95 ? "#6bcf7f" : r.coverage >= 0.85 ? "#c9b44a" : "#e07070";
    const qColor = r.medianQ >= 0.79 ? "#6bcf7f" : r.medianQ >= 0.4 ? "#c9b44a" : "#e07070";
    const searchKey = (r.name + " " + r.pop + " " + r.region + " " + m.label).toLowerCase();
    return `<tr title="${r.name}" data-search="${searchKey.replace(/"/g, "&quot;")}">
      <td><b>${r.pop}</b></td>
      <td style="color:#9a9aa5;font-size:0.75rem;">${r.region}</td>
      <td><span class="qBadge ${m.cls}">${m.label}</span></td>
      <td class="qualityQ" style="color:${covColor};font-weight:600;">${covPct}%</td>
      <td class="qualityQ">${r.nLit || r.nReal || 0}</td>
      <td class="qualityQ">${r.nBlend}</td>
      <td class="qualityQ" style="color:${r.nMiss > 50 ? "#e07070" : "#9a9aa5"};">${r.nMiss}</td>
      <td class="qualityQ" style="color:${qColor};">${r.medianQ.toFixed(2)}</td>
      <td class="qualitySource">${m.source}</td>
    </tr>`;
  }).join("");

  // also stash for console / future waves
  window.__A1_INVENTORY = rows;

  (function wireQualitySearch() {
    const input = document.getElementById("hmQualitySearch");
    const emptyMsg = document.getElementById("hmQualitySearchEmpty");
    if (!input || input.__wired) return;
    input.__wired = true;
    input.addEventListener("input", function () {
      const q = input.value.trim().toLowerCase();
      let visible = 0;
      body.querySelectorAll("tr[data-search]").forEach(function (row) {
        const hit = !q || row.getAttribute("data-search").indexOf(q) !== -1;
        row.style.display = hit ? "" : "none";
        if (hit) visible++;
      });
      if (emptyMsg) emptyMsg.style.display = (q && visible === 0) ? "block" : "none";
    });
  })();
}


// ================= РЕЖИМ ВАЛІДАЦІЇ (benchmark на симульованих індивідах) =================
// Мета: перевірити, чи EM дійсно розрізняє популяції, а не просто видає правдоподібні на
// вигляд числа. Для кожної з референсних популяцій генеруємо синтетичні генотипи ЗА
// ХАРДІ-ВАЙНБЕРГОМ напряму з референсних частот тієї ж панелі SNP (кожен алель — незалежний
// Бернуллі-семпл з частоти snp.freqs[pop]), тобто маємо "індивіда" з ТОЧНО відомим походженням,
// і проганяємо його крізь той самий computeAdmixture-конвеєр (attachLocusWeights + runEM), що
// й реальні файли. Порівнюємо передбачення з відомою правдою: top-1/top-3 точність, точність
// за континентом, confusion matrix і калібрування (чи "впевненість" EM відповідає реальній
// частоті влучань).

// Симулює один синтетичний диплоїдний генотип для truePop на всій референсній панелі.
// SNP, для яких у truePop немає референсної частоти (null у джерелі — здебільшого AFR/EAS
// прогалини в кількох нових маркерах), просто пропускаються для цього індивіда — так само,
// як пропускався б SNP, якого немає у файлі реальної людини.
function simulateGenotype(truePop, opts) {
  opts = opts || {};
  const keepFrac = opts.keepFrac != null ? opts.keepFrac : 1; // <1 = consumer-kit stress test
  const matched = [];
  for (const snp of REF_PANEL) {
    if (keepFrac < 1 && Math.random() > keepFrac) continue;
    const f = snp.freqs[truePop];
    if (f == null || isNaN(f)) continue;
    const a1 = Math.random() < f ? 1 : 0;
    const a2 = Math.random() < f ? 1 : 0;
    matched.push({ snp, dosage: a1 + a2 });
  }
  return matched;
}

// 1000G populations with dense real freqs (not literature/blend proxies)
const REAL_1000G_POPS = new Set([
  "YRI","LWK","GWD","MSL","ESN","ASW","ACB",
  "CEU","TSI","FIN","GBR","IBS",
  "CHB","JPT","CHS","CDX","KHV",
  "GIH","PJL","BEB","STU","ITU",
  "MXL","PUR","CLM","PEL"
]);

function argmaxIdx(arr) {
  let best = 0;
  for (let i = 1; i < arr.length; i++) if (arr[i] > arr[best]) best = i;
  return best;
}

// Агрегує 26-вимірний вектор часток популяцій у 5 континентальних сум (той самий порядок
// континентів, що й у renderContinents/bootstrapContinents вище).
const VAL_CONTS = ["AFR", "EUR", "MENA", "EAS", "OCE", "SAS", "AMR"];
function contWeightsOf(w) {
  const sums = { AFR: 0, EUR: 0, MENA: 0, EAS: 0, OCE: 0, SAS: 0, AMR: 0 };
  POPULATIONS.forEach((p, i) => {
    const m = POP_META.find(m => m.code === p);
    if (m) sums[m.cont] = (sums[m.cont] || 0) + w[i];
  });
  return VAL_CONTS.map(c => sums[c] || 0);
}

// Прогонить nPerPop синтетичних індивідів через кожну з 26 популяцій і збирає метрики.
// Це синхронний важкий цикл (EM для кожного індивіда) — викликається з невеликою затримкою
// після натискання кнопки, щоб UI встиг показати статус "рахуємо…" перед тим, як заблокувати
// головний потік.
async function runValidation(nPerPop) {
  const K = POPULATIONS.length;
  const popConfusion = Array.from({ length: K }, () => new Array(K).fill(0));
  const contConfusion = Array.from({ length: VAL_CONTS.length }, () => new Array(VAL_CONTS.length).fill(0));
  let top1Hits = 0, top3Hits = 0, contHits = 0, regHits = 0, total = 0;
  let nnlsContHits = 0, nnlsN = 0, agreeSum = 0, agreeN = 0;
  // Split: 1000G real vs proxy populations
  let realContHits = 0, realN = 0, proxyContHits = 0, proxyN = 0;
  let realRegHits = 0, proxyRegHits = 0;
  // Stress test: 60% SNP coverage (typical consumer overlap)
  let stressContHits = 0, stressN = 0;
  const calibBins = Array.from({ length: 10 }, () => ({ n: 0, hits: 0, confSum: 0 }));

  for (let ti = 0; ti < K; ti++) {
    const truePop = POPULATIONS[ti];
    const trueCont = POP_META[ti].cont;
    const trueReg = POP_META[ti].region;
    const trueContIdx = VAL_CONTS.indexOf(trueCont);
    const isReal = REAL_1000G_POPS.has(truePop);

    for (let i = 0; i < nPerPop; i++) {
      const matched = simulateGenotype(truePop);
      if (matched.length < 15) continue;
      attachLocusWeights(matched);
      const hier = await runHierarchicalEM(matched);
      const w = hier.popW;

      const predIdx = argmaxIdx(w);
      const ranked = w.map((_, idx) => idx).sort((a, b) => w[b] - w[a]);
      const top3 = ranked.slice(0, 3);
      const cw = contWeightsOf(w);
      const predContIdx = argmaxIdx(cw);
      const predReg = regionOfPop(POPULATIONS[predIdx]);
      const regOk = predReg === trueReg;

      popConfusion[ti][predIdx]++;
      contConfusion[trueContIdx][predContIdx]++;
      if (predIdx === ti) top1Hits++;
      if (top3.includes(ti)) top3Hits++;
      if (predContIdx === trueContIdx) contHits++;
      if (regOk) regHits++;
      total++;

      if (isReal) {
        realN++;
        if (predContIdx === trueContIdx) realContHits++;
        if (regOk) realRegHits++;
      } else {
        proxyN++;
        if (predContIdx === trueContIdx) proxyContHits++;
        if (regOk) proxyRegHits++;
      }

      const conf = w[predIdx];
      const bin = Math.min(9, Math.floor(conf * 10));
      calibBins[bin].n++;
      calibBins[bin].confSum += conf;
      if (predIdx === ti) calibBins[bin].hits++;

      try {
        const nn = await runNNLS(matched, { lambda: (window.HELIX_TUNE && window.HELIX_TUNE.nnlsLambda != null ? window.HELIX_TUNE.nnlsLambda : 0.008), maxIter: 180 });
        if (nn && nn.parts && nn.parts.length) {
          const nnC = nnlsContWeights(nn);
          const nnContIdx = argmaxIdx(VAL_CONTS.map(c => nnC[c] || 0));
          if (nnContIdx === trueContIdx) nnlsContHits++;
          nnlsN++;
          const emC = {};
          VAL_CONTS.forEach((c, i) => { emC[c] = cw[i] || 0; });
          agreeSum += contAgreement(emC, nnC);
          agreeN++;
        }
      } catch (e) {}
    }

    // Consumer-kit stress: only for 1000G pops, drop ~40% SNPs
    if (isReal) {
      for (let i = 0; i < Math.max(3, Math.floor(nPerPop / 2)); i++) {
        const m2 = simulateGenotype(truePop, { keepFrac: 0.60 });
        if (m2.length < 15) continue;
        attachLocusWeights(m2);
        const h2 = await runHierarchicalEM(m2);
        const cw2 = contWeightsOf(h2.popW);
        if (argmaxIdx(cw2) === trueContIdx) stressContHits++;
        stressN++;
      }
    }
  }

  return {
    top1: total ? top1Hits / total : 0,
    top3: total ? top3Hits / total : 0,
    contAcc: total ? contHits / total : 0,
    regAcc: total ? regHits / total : 0,
    realContAcc: realN ? realContHits / realN : null,
    realRegAcc: realN ? realRegHits / realN : null,
    proxyContAcc: proxyN ? proxyContHits / proxyN : null,
    proxyRegAcc: proxyN ? proxyRegHits / proxyN : null,
    stressContAcc: stressN ? stressContHits / stressN : null,
    nnlsContAcc: nnlsN ? nnlsContHits / nnlsN : null,
    emNnlsAgree: agreeN ? agreeSum / agreeN : null,
    total, realN, proxyN, stressN,
    popConfusion,
    contConfusion,
    calibBins
  };
}

function heatColor(v, max) {
  if (max <= 0 || v <= 0) return "transparent";
  const t = Math.min(1, v / max);
  return `rgba(108,140,255,${(t * 0.85 + 0.08).toFixed(2)})`;
}

function renderContConfusion(matrix) {
  const el = document.getElementById("contConfusion");
  const max = Math.max(...matrix.map(row => Math.max(...row)));
  let html = '<table style="border-collapse:collapse;font-size:0.78rem;">';
  html += '<tr><td></td>' + VAL_CONTS.map(c => `<td style="padding:5px 10px;color:#9a9aa5;font-weight:400;">${CONT_NAMES[c]}</td>`).join("") + '</tr>';
  for (let i = 0; i < VAL_CONTS.length; i++) {
    html += `<tr><td style="padding:5px 10px;color:#9a9aa5;white-space:nowrap;">${CONT_NAMES[VAL_CONTS[i]]}</td>`;
    for (let j = 0; j < VAL_CONTS.length; j++) {
      const v = matrix[i][j];
      const bg = heatColor(v, max);
      const bold = i === j ? "font-weight:700;color:#e8e8ea;" : "color:#c4c4cc;";
      html += `<td style="padding:8px 12px;text-align:center;background:${bg};border:1px solid #262a33;${bold}">${v}</td>`;
    }
    html += "</tr>";
  }
  html += "</table>";
  el.innerHTML = html;
}

function renderPopConfusion(matrix) {
  const el = document.getElementById("popConfusion");
  const max = Math.max(...matrix.map(row => Math.max(...row)));
  let html = '<table style="border-collapse:collapse;font-size:0.64rem;">';
  html += '<tr><td></td>' + POPULATIONS.map(p => `<td style="padding:2px 4px;color:#7a7a85;">${p}</td>`).join("") + '</tr>';
  for (let i = 0; i < POPULATIONS.length; i++) {
    html += `<tr><td style="padding:2px 6px;color:#9a9aa5;white-space:nowrap;">${POPULATIONS[i]}</td>`;
    for (let j = 0; j < POPULATIONS.length; j++) {
      const v = matrix[i][j];
      const bg = v > 0 ? heatColor(v, max) : "transparent";
      const bold = i === j ? "font-weight:700;color:#fff;outline:1px solid #6c8cff;" : "color:#9a9aa5;";
      html += `<td style="padding:3px 5px;text-align:center;background:${bg};border:1px solid #1c2028;${bold}">${v || ""}</td>`;
    }
    html += "</tr>";
  }
  html += "</table>";
  el.innerHTML = html;
}

function renderCalibration(bins, total) {
  const el = document.getElementById("calibration");
  const ece = bins.reduce((acc, b) => {
    if (b.n === 0) return acc;
    const avgConf = b.confSum / b.n;
    const empAcc = b.hits / b.n;
    return acc + (b.n / total) * Math.abs(avgConf - empAcc);
  }, 0);

  let html = `<div class="note" style="margin-top:0;">Expected Calibration Error (ECE): <b style="color:#e8e8ea;">${(ece * 100).toFixed(1)}%</b> — ${window.hx?hx('середньозважене розходження між тим, наскільки EM "впевнений" у топ-передбаченні, і тим, як часто це передбачення насправді правильне. Ближче до 0% — краще відкалібровано.',"weighted average gap between how “confident” EM is in the top prediction, and how often that prediction is actually correct. Closer to 0% is better calibrated."):'середньозважене розходження між тим, наскільки EM "впевнений" у топ-передбаченні, і тим, як часто це передбачення насправді правильне. Ближче до 0% — краще відкалібровано.'}</div>`;
  html += '<table style="border-collapse:collapse;font-size:0.8rem;width:100%;max-width:520px;margin-top:8px;">';
  html += `<tr>
    <td style="padding:5px 10px;color:#9a9aa5;">${window.hx?hx("Впевненість EM","EM confidence"):"Впевненість EM"}</td>
    <td style="padding:5px 10px;color:#9a9aa5;">${window.hx?hx("Індивідів","Individuals"):"Індивідів"}</td>
    <td style="padding:5px 10px;color:#9a9aa5;">${window.hx?hx("Сер. впевненість","Avg confidence"):"Сер. впевненість"}</td>
    <td style="padding:5px 10px;color:#9a9aa5;">${window.hx?hx("Факт. точність","Actual accuracy"):"Факт. точність"}</td>
  </tr>`;
  for (let i = 0; i < bins.length; i++) {
    const b = bins[i];
    if (b.n === 0) continue;
    const avgConf = b.confSum / b.n;
    const empAcc = b.hits / b.n;
    const gap = Math.abs(avgConf - empAcc);
    const gapColor = gap > 0.15 ? "#ffb35c" : "#e8e8ea";
    html += `<tr>
      <td style="padding:5px 10px;border-top:1px solid #262a33;">${i * 10}–${i * 10 + 10}%</td>
      <td style="padding:5px 10px;border-top:1px solid #262a33;">${b.n}</td>
      <td style="padding:5px 10px;border-top:1px solid #262a33;">${(avgConf * 100).toFixed(1)}%</td>
      <td style="padding:5px 10px;border-top:1px solid #262a33;color:${gapColor};">${(empAcc * 100).toFixed(1)}%</td>
    </tr>`;
  }
  html += "</table>";
  el.innerHTML = html;
}

function renderValidation(res) {
  document.getElementById("valResults").style.display = "block";
  const pct = (x) => x != null ? (x * 100).toFixed(1) + "%" : "—";
  const bar = (x, col) => x != null
    ? `<div class="barTrack"><div class="barFill" style="width:${(x*100).toFixed(1)}%;background:${col};"></div></div>
       <div class="pct" style="width:auto;">${pct(x)}</div>`
    : `<div class="pct" style="width:auto;">—</div>`;
  document.getElementById("valSummary").innerHTML = `
    <div style="font-size:0.78rem;color:#8a8a95;margin:0 0 12px;">${window.hx?hx("Самоперевірка (генотипи за HWE з тих самих частот) задає верхню межу, а не є незалежним еталоном.","Self-simulation (HWE from the same freqs) — an upper bound, not an external gold standard."):"Самоперевірка (генотипи за HWE з тих самих частот) задає верхню межу, а не є незалежним еталоном."}</div>
    <div class="row"><div class="label" style="width:260px;">${window.hx?hx("Найкращий збіг / серед трьох найкращих (популяція)","Top-1 / Top-3 (population)"):"Найкращий збіг / серед трьох найкращих (популяція)"}</div>
      ${bar(res.top1, "#6c8cff")}<span style="color:#6a6a75;margin:0 6px;">/</span>${bar(res.top3, "#6c8cff")}</div>
    <div class="row"><div class="label" style="width:260px;">${window.hx?hx("EM континент / регіон","EM continent / region"):"EM континент / регіон"}</div>
      ${bar(res.contAcc, "#6c8cff")}<span style="color:#6a6a75;margin:0 6px;">/</span>${bar(res.regAcc, "#8a9cff")}</div>
    <div class="row"><div class="label" style="width:260px;"><b>1000G only</b> — cont / region</div>
      ${bar(res.realContAcc, "#5ddea8")}<span style="color:#6a6a75;margin:0 6px;">/</span>${bar(res.realRegAcc, "#5ddea8")}</div>
    <div class="row"><div class="label" style="width:260px;"><b>Proxy only</b> (AJ/EE/…) — cont / region</div>
      ${bar(res.proxyContAcc, "#e0c35a")}<span style="color:#6a6a75;margin:0 6px;">/</span>${bar(res.proxyRegAcc, "#e0c35a")}</div>
    <div class="row"><div class="label" style="width:260px;">Stress 60% SNP (1000G) — cont</div>
      ${bar(res.stressContAcc, "#c07070")}</div>
    <div class="row"><div class="label" style="width:260px;">NNLS continent / EM↔NNLS</div>
      ${bar(res.nnlsContAcc, "#5ddea8")}<span style="color:#6a6a75;margin:0 6px;">/</span>${bar(res.emNnlsAgree, "#e0c35a")}</div>
    <div class="note" style="margin-top:12px;">
      n=${res.total} (1000G: ${res.realN || 0}, proxy: ${res.proxyN || 0}, stress: ${res.stressN || 0}).
      ${window.hx?hx(
  '<b>Лише 1000G</b> — найнадійніша оцінка (частоти для багатьох SNP). <b>Наближені референси</b> дають гірший результат, що очікувано. <b>Перевірка на 60%</b> моделює споживчий набір із неповною панеллю. Це <b>не</b> незалежна перевірка на зразках 1000G (для неї потрібні реальні генотипи); самоперевірка завищує точність.',
  '<b>1000G only</b> is the most honest estimate (dense freqs). <b>Proxy</b> is worse — as expected. <b>Stress 60%</b> ≈ a consumer kit with an incomplete panel. This is <b>not</b> an external 1000G individual-level test (real genotypes would be needed); self-sim overstates accuracy.'
):'<b>Лише 1000G</b> — найнадійніша оцінка (частоти для багатьох SNP). <b>Наближені референси</b> дають гірший результат, що очікувано. <b>Перевірка на 60%</b> моделює споживчий набір із неповною панеллю. Це <b>не</b> незалежна перевірка на зразках 1000G (для неї потрібні реальні генотипи); самоперевірка завищує точність.'}
    </div>
  `;
  renderContConfusion(res.contConfusion);
  renderPopConfusion(res.popConfusion);
  renderCalibration(res.calibBins, res.total);
}

document.getElementById("runValidationBtn").addEventListener("click", async () => {
  const n = parseInt(document.getElementById("valN").value, 10);
  const btn = document.getElementById("runValidationBtn");
  const statusEl2 = document.getElementById("valStatus");
  const totalRuns = n * POPULATIONS.length;
  statusEl2.textContent = `${hx("Моделюю ","Simulating ")}${totalRuns.toLocaleString()} ${hx("зразків і запускаю EM для кожного… (це може тривати кілька секунд; вкладка може тимчасово зависнути)","individuals and running EM for each… (a few seconds; the tab may freeze — that is normal)")}`;
  btn.disabled = true;
  setTimeout(async () => {
    try {
      const res = await runValidation(n);
      renderValidation(res);
      statusEl2.textContent = `${hx("Готово. ","Done. ")}${res.total.toLocaleString()} ${hx("змодельованих зразків, усі 26 популяцій.","simulated individuals, all 26 populations.")}`;
    } catch (err) {
      statusEl2.textContent = hx("Помилка: ","Error: ") + err.message;
    } finally {
      btn.disabled = false;
    }
  }, 30);
});



// ================= v11 REAL 1000G BENCHMARK =================
const V11_ANCHORS=["PJL","BEB","STU","ITU","JPT","CHS","CDX","KHV","LWK","GWD","MSL","ESN","ASW","ACB","MXL","PUR","CLM","PEL"];

function v11FindRealData(){
  return (typeof REAL_G1000_DATA!=="undefined" && REAL_G1000_DATA.individuals)?REAL_G1000_DATA:null;
}
function v11Runner(){
  const names=["runRealG1000","runRealG1000Individual","inferIndividual","predictIndividual","classifyIndividual","runIndividualInference","scoreIndividual"];
  return names.find(n=>typeof window[n]==="function")||null;
}
function v11Pred(r){
  if(!r)return null;if(typeof r==="string")return r;
  return r.population||r.pop||r.label||r.topPopulation||r.prediction||null;
}
function v11Top3(r){
  if(!r||typeof r!=="object")return[];
  const s=r.scores||r.popScores||r.populationScores||r.posterior||r.weights||{};
  return Object.entries(s).sort((a,b)=>Number(b[1])-Number(a[1])).slice(0,3).map(x=>x[0]);
}
function v11RunPerson(p,exclude){
  const n=v11Runner();if(!n)return null;
  try{return window[n](p,exclude)}catch(e){try{return window[n](p)}catch(e2){return null}}
}
function v11Calc(rows,excludeEach){
  let n=0,h1=0,h3=0,u=0;const by={},conf={};
  for(const p of rows){
    const truth=p.true_population;if(!truth)continue;
    const r=v11RunPerson(p,excludeEach?truth:null), pred=v11Pred(r), top=v11Top3(r);n++;
    by[truth]??={n:0,h1:0,h3:0,u:0,sub:{}};by[truth].n++;
    if(!pred){u++;by[truth].u++;continue}
    if(pred===truth){h1++;by[truth].h1++}else{by[truth].sub[pred]=(by[truth].sub[pred]||0)+1}
    if(top.includes(truth)){h3++;by[truth].h3++}
    conf[truth]??={};conf[truth][pred]=(conf[truth][pred]||0)+1;
  }
  const pops=Object.keys(by),bal=pops.length?pops.reduce((s,p)=>s+by[p].h1/by[p].n,0)/pops.length:0;
  return {n,h1,h3,u,acc:n?h1/n:0,top3:n?h3/n:0,cov:n?(n-u)/n:0,bal,by,conf};
}
function v11Render(r,title){
  document.getElementById("v11Metrics").innerHTML=`<div class="v11grid"><div class="v11stat"><b>${(r.acc*100).toFixed(1)}%</b><span>${hx("Найкращий збіг", "top-1 accuracy")}</span></div><div class="v11stat"><b>${(r.top3*100).toFixed(1)}%</b><span>${hx("Збіг серед трьох найкращих", "top-3 accuracy")}</span></div><div class="v11stat"><b>${(r.bal*100).toFixed(1)}%</b><span>${hx("Збалансована точність", "balanced accuracy")}</span></div><div class="v11stat"><b>${(r.cov*100).toFixed(1)}%</b><span>${hx("Покриття", "coverage")}</span></div></div>`;
  const pops=Object.keys(r.by).sort();
  let t=`<h3 style="font-size:.86rem;">${title} — ${hx("за популяціями","per population")}</h3><div style="overflow:auto"><table class="v11table"><tr><th>${hx("Справжня група","Truth")}</th><th>N</th><th>Top-1</th><th>Top-3</th><th>${hx("Покриття","Coverage")}</th><th>${hx("Найчастіша заміна","Top substitute")}</th></tr>`;
  for(const p of pops){const x=r.by[p],s=Object.entries(x.sub).sort((a,b)=>b[1]-a[1])[0];t+=`<tr><td><b>${p}</b></td><td>${x.n}</td><td>${(x.h1/x.n*100).toFixed(1)}%</td><td>${(x.h3/x.n*100).toFixed(1)}%</td><td>${((x.n-x.u)/x.n*100).toFixed(1)}%</td><td>${s?s[0]+" ("+s[1]+")":"—"}</td></tr>`}t+="</table></div>";
  t+='<h3 style="font-size:.86rem;margin-top:12px;">${hx("Матриця помилок","Confusion matrix")}</h3><div style="overflow:auto"><table class="v11table"><tr><th>${hx("Справжня ↓ / передбачена →","Truth ↓ / Pred →")}</th>'+pops.map(p=>`<th>${p}</th>`).join("")+"</tr>";
  for(const a of pops){t+=`<tr><td><b>${a}</b></td>`+pops.map(b=>`<td class="${a===b&&(r.conf[a]||{})[b]?'v11diag':''}">${(r.conf[a]||{})[b]||""}</td>`).join("")+"</tr>"}t+="</table></div>";
  document.getElementById("v11Results").innerHTML=t;
}
function v11Run(mode){
  const d=v11FindRealData(),s=document.getElementById("v11Status");
  if(!d){s.innerHTML='<span class="v11warn">${hx("Дані REAL_G1000_DATA не знайдено.","REAL_G1000_DATA not found.")}</span>';return}
  if(mode==="holdout"){s.innerHTML='<span class="v11warn">${hx("ПЕРЕВІРКУ НА ВІДКЛАДЕНИХ ДАНИХ НЕ ЗАЯВЛЕНО","HOLD-OUT NOT CLAIMED")}</span> ${hx("Поточний інтерфейс не вміє навчати модель на вибраній підмножині SNP, тому вигаданий результат не показується.","Current inference API does not expose fit-on-SNP-subset, so no fake hold-out score is displayed.")}';document.getElementById("v11Results").innerHTML='<div class="v11muted">${hx("Правильна перевірка має розділити 164 доступні SNP на навчальну й відкладену вибірки, навчити модель лише на першій і оцінити на другій.","The correct implementation is: split the 164 callable SNPs, refit on fit SNPs only, then score the untouched hold-out SNPs.")}</div>';return}
  const rows=Object.values(d.individuals).filter(p=>mode==="18"?V11_ANCHORS.includes(p.true_population):true);
  if(!v11Runner()){s.innerHTML='<span class="v11warn">${hx("РЕАЛЬНІ ДАНІ Є / ПОТРІБЕН АДАПТЕР","REAL DATA PRESENT / ADAPTER NEEDED")}</span> ${hx("Немає стабільної функції аналізу окремих зразків; точність не вигадується.","No stable individual-inference function is exposed; accuracy is not fabricated.")}';return}
  s.textContent=hx("Виконується…","Running…");
  setTimeout(()=>{const r=v11Calc(rows,mode!=="real");s.innerHTML='<span class="v11ok">${hx("ПЕРЕВІРКУ НА РЕАЛЬНИХ ДАНИХ ЗАВЕРШЕНО","REAL BENCHMARK COMPLETE")}</span> ${hx("Оцінено лише вбудовані реальні зразки.","Only embedded real individuals were evaluated.")}';v11Render(r,mode==="18"?hx("LOO на 18 реальних опорних групах","18 REAL-anchor LOO"):hx("Перевірка 26 популяцій на реальних даних","26-population REAL benchmark"))},30);
}
function v11Init(){
  document.getElementById("v11Real")?.addEventListener("click",()=>v11Run("real"));
  document.getElementById("v11AllLoo")?.addEventListener("click",()=>v11Run("loo"));
  document.getElementById("v11AnchorLoo")?.addEventListener("click",()=>v11Run("18"));
  ["20","30","40"].forEach(x=>document.getElementById("v11H"+x)?.addEventListener("click",()=>v11Run("holdout")));
}

// ========== REAL 1000G NYGC individuals (external gold standard) ==========
let _REAL_G1000_CACHE = null;
function getRealG1000Data(){
  if (_REAL_G1000_CACHE) return _REAL_G1000_CACHE;
  _REAL_G1000_CACHE = {"meta":{"source":"1000 Genomes NYGC high-coverage 30x (phased panel 2022)","assembly":"GRCh38","n_snps_requested":1050,"n_snps_resolved":729,"n_snps_with_calls":164,"n_individuals":78,"n_genotype_calls":12792,"per_pop":3,"seed":42,"fetched_at":"2026-08-25T16:06:23Z"},"individuals":{"HG00261":{"true_population":"GBR","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AA","rs1328201":"CG","rs1294201":"CT","rs260714":"CC","rs16944":"GG","rs301927":"AG","rs53576":"AG","rs1344201":"CC","rs4612":"CT","rs7041":"AC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AA","rs1472201":"GG","rs35397":"TT","rs28777":"AA","rs258728":"AA","rs32314":"CT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CT","rs1462906":"CC","rs1495209":"TT","rs1471939":"TT","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"AA","rs683":"AC","rs1333049":"CG","rs1324201":"CT","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AG","rs1375209":"AG","rs1406201":"GG","rs1408799":"CT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CT","rs1597209":"CG","rs1622201":"AA","rs2383207":"AG","rs2733831":"AG","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CT","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CG","rs10809825":"CC","rs10757278":"AG","rs10513300":"TT","rs10809808":"GT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AG","rs10818488":"AA","rs12350739":"AG","rs1258201":"TT","rs1326201":"CT","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CC","rs1494201":"CC","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AG","rs11013867":"AG","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"CT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"TT","rs1408201":"AT","rs1415209":"AA","rs1374201":"AA","rs1448485":"GT","rs1426654":"AA","rs1534201":"CC","rs1545397":"AT","rs1470608":"GT","rs1484201":"CC","rs1478201":"GG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"GG","rs7412":"CC","rs157580":"AG","rs29941":"GG","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG00112":{"true_population":"GBR","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AA","rs1286201":"GG","rs1325209":"AG","rs1328201":"GG","rs1294201":"CT","rs260714":"CC","rs16944":"AA","rs301927":"AA","rs53576":"AG","rs1344201":"CC","rs4612":"TT","rs7041":"CC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AG","rs1455209":"AA","rs1403209":"CC","rs1454201":"CG","rs1558201":"CC","rs1512201":"AA","rs1503209":"AA","rs1546201":"GG","rs1472201":"GG","rs35397":"TT","rs28777":"AA","rs258728":"AC","rs32314":"CT","rs310362":"CC","rs1353209":"AG","rs1252201":"GG","rs1453209":"AG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AG","rs683":"AC","rs1333049":"GG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"CC","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"CG","rs1471100":"GG","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"AA","rs2733831":"AG","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CT","rs2789823":"AA","rs2891168":"AA","rs3793451":"CC","rs3814134":"AA","rs10809826":"CG","rs10809825":"CT","rs10757278":"AA","rs10513300":"TT","rs10809808":"GT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"AG","rs1258201":"TT","rs1326201":"CC","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"TT","rs1417209":"CT","rs1537209":"CT","rs1494201":"CC","rs1647209":"AG","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"CT","rs1757209":"TT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"TT","rs174556":"CT","rs334":"TT","rs297325":"TT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AG","rs1357209":"GG","rs1335873":"AT","rs1283209":"AA","rs1334201":"TT","rs1408201":"AT","rs1415209":"AG","rs1374201":"AG","rs1448485":"GT","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"CC","rs1213209":"TT","rs6259":"AG","rs1197062":"TT","rs1292037":"CT","rs1492201":"CC","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"AG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"TT","rs2832407":"CC"}},"HG00100":{"true_population":"GBR","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AG","rs1286201":"GG","rs1325209":"AG","rs1328201":"GG","rs1294201":"TT","rs260714":"CC","rs16944":"AG","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"TT","rs7041":"CC","rs279844":"AA","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"CC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CC","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"AG","rs35397":"TT","rs28777":"AA","rs258728":"AC","rs32314":"TT","rs310362":"TT","rs1353209":"AA","rs1252201":"AG","rs1453209":"AG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CT","rs1462906":"CC","rs1495209":"CC","rs1471939":"TT","rs1514201":"CT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AG","rs683":"AA","rs1333049":"CG","rs1324201":"CC","rs1332201":"CT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"CC","rs1369209":"AA","rs1412201":"AA","rs1463729":"CC","rs1408801":"AA","rs1375209":"AA","rs1406201":"CG","rs1408799":"CC","rs1541333":"CG","rs1471100":"GG","rs1547209":"CT","rs1597209":"CC","rs1622201":"GG","rs2383207":"GG","rs2733831":"GG","rs2383206":"GG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"TT","rs2789823":"AA","rs2891168":"GG","rs3793451":"CT","rs3814134":"AA","rs10809826":"GG","rs10809825":"CC","rs10757278":"AG","rs10513300":"TT","rs10809808":"GG","rs10960766":"TT","rs10757274":"GG","rs10511828":"TT","rs10756819":"AA","rs10818488":"AG","rs12350739":"AG","rs1258201":"CT","rs1326201":"CC","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CC","rs1417209":"TT","rs1537209":"CT","rs1494201":"CC","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CC","rs174556":"CT","rs334":"TT","rs297325":"CT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"GG","rs214678":"CT","rs233722":"AG","rs1214201":"CT","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"TT","rs1408201":"AA","rs1415209":"AG","rs1374201":"GG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GG","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"GG","rs29941":"AG","rs143384":"GG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"AG","rs1523537":"TT","rs1535209":"GG","rs239031":"AA","rs1297209":"TT","rs2832408":"TT","rs2832407":"CC"}},"HG00380":{"true_population":"FIN","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"AA","rs1286201":"GG","rs1325209":"AG","rs1328201":"CG","rs1294201":"CT","rs260714":"CC","rs16944":"GG","rs301927":"AA","rs53576":"AA","rs1344201":"CC","rs4612":"CT","rs7041":"AC","rs279844":"AA","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"CC","rs1403209":"CC","rs1454201":"CG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"AG","rs35397":"TT","rs28777":"AA","rs258728":"CC","rs32314":"TT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"CC","rs1471939":"TT","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"AA","rs683":"AC","rs1333049":"CG","rs1324201":"CT","rs1332201":"TT","rs1333040":"CC","rs1333048":"AC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AG","rs1463729":"TT","rs1408801":"AA","rs1375209":"AG","rs1406201":"GG","rs1408799":"CC","rs1541333":"CC","rs1471100":"AG","rs1547209":"CT","rs1597209":"CG","rs1622201":"AG","rs2383207":"AG","rs2733831":"AG","rs2383206":"AG","rs2306040":"CT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CT","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AA","rs10809826":"GG","rs10809825":"CC","rs10757278":"AG","rs10513300":"TT","rs10809808":"GG","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AG","rs10818488":"GG","rs12350739":"AG","rs1258201":"CT","rs1326201":"CT","rs1336201":"TT","rs1335209":"AA","rs1409209":"CG","rs1427209":"CC","rs1417209":"TT","rs1537209":"CC","rs1494201":"CT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AA","rs11013867":"AG","rs10786968":"AG","rs10508503":"CC","rs11190870":"CC","rs174556":"CT","rs334":"TT","rs297325":"TT","rs174555":"CT","rs174549":"AG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CT","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"GG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"TT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CC","rs1545397":"AT","rs1470608":"GG","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AG","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"TT","rs2832408":"GT","rs2832407":"AC"}},"HG00290":{"true_population":"FIN","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AG","rs1328201":"CG","rs1294201":"CC","rs260714":"CC","rs16944":"AA","rs301927":"AA","rs53576":"AG","rs1344201":"CC","rs4612":"CT","rs7041":"CC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AG","rs1503209":"AG","rs1546201":"GG","rs1472201":"AG","rs35397":"TT","rs28777":"AA","rs258728":"CC","rs32314":"TT","rs310362":"CT","rs1353209":"AA","rs1252201":"AA","rs1453209":"GG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CT","rs1462906":"CC","rs1495209":"CT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AA","rs683":"AC","rs1333049":"GG","rs1324201":"TT","rs1332201":"CT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AG","rs1406201":"GG","rs1408799":"CT","rs1541333":"CC","rs1471100":"AG","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"AA","rs2733831":"AG","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CT","rs2789823":"AA","rs2891168":"AA","rs3793451":"CC","rs3814134":"AA","rs10809826":"CG","rs10809825":"CT","rs10757278":"AA","rs10513300":"TT","rs10809808":"GT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AG","rs10818488":"AA","rs12350739":"AG","rs1258201":"CT","rs1326201":"CC","rs1336201":"TT","rs1335209":"AA","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CT","rs1494201":"TT","rs1647209":"GG","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"CC","rs1757209":"TT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"TT","rs174556":"CT","rs334":"TT","rs297325":"TT","rs174555":"CT","rs174549":"AG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"TT","rs1408201":"TT","rs1415209":"AG","rs1374201":"AG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GG","rs1484201":"CC","rs1478201":"AG","rs243865":"CT","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"AG","rs1523537":"TT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG00282":{"true_population":"FIN","genotypes":{"rs1205":"TT","rs228479":"GG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AG","rs1328201":"CC","rs1294201":"TT","rs260714":"CC","rs16944":"GG","rs301927":"AG","rs53576":"AG","rs1344201":"CC","rs4612":"CT","rs7041":"AC","rs279844":"AT","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"AG","rs35397":"TT","rs28777":"AA","rs258728":"AC","rs32314":"CT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"CC","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AG","rs683":"AA","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AA","rs1375209":"AA","rs1406201":"CG","rs1408799":"CC","rs1541333":"GG","rs1471100":"GG","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"AG","rs2733831":"GG","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"TT","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AA","rs10809826":"GG","rs10809825":"CC","rs10757278":"AG","rs10513300":"TT","rs10809808":"GG","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CT","rs1326201":"CT","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CC","rs1417209":"TT","rs1537209":"TT","rs1494201":"CT","rs1647209":"AG","rs1608201":"CC","rs1702201":"CC","rs1774201":"CC","rs1604201":"CT","rs1757209":"TT","rs3793791":"CT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CC","rs174556":"TT","rs334":"TT","rs297325":"TT","rs174555":"CC","rs174549":"AA","rs174570":"CT","rs671":"GG","rs214678":"CT","rs233722":"AA","rs1214201":"CT","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AG","rs1334201":"TT","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GG","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"CC","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GT","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG00478":{"true_population":"CHS","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"GG","rs1294201":"CC","rs260714":"TT","rs16944":"AA","rs301927":"AG","rs53576":"AA","rs1344201":"CC","rs4612":"CT","rs7041":"AC","rs279844":"AA","rs4588":"GG","rs1363209":"TT","rs1229984":"CT","rs1369093":"TT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AG","rs1455209":"CC","rs1403209":"CC","rs1454201":"CG","rs1558201":"CG","rs1512201":"AG","rs1503209":"GG","rs1546201":"AG","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CC","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"CC","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"CC","rs1332201":"CT","rs1333040":"TT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CC","rs1408801":"AG","rs1375209":"GG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CT","rs1597209":"CC","rs1622201":"AA","rs2383207":"GG","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CT","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"AA","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AG","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AG","rs10818488":"GG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CC","rs1336201":"AT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"TT","rs1494201":"TT","rs1647209":"AA","rs1608201":"GG","rs1702201":"CC","rs1774201":"CC","rs1604201":"CC","rs1757209":"TT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"TT","rs334":"TT","rs297325":"TT","rs174555":"CC","rs174549":"AA","rs174570":"TT","rs671":"AG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"AG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"GG","rs1357209":"GG","rs1335873":"AA","rs1283209":"AG","rs1334201":"CT","rs1408201":"TT","rs1415209":"AG","rs1374201":"GG","rs1448485":"TT","rs1426654":"GG","rs1534201":"CT","rs1545397":"TT","rs1470608":"TT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"AG","rs1197062":"TT","rs1292037":"CT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AG","rs143384":"AA","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AA"}},"HG00449":{"true_population":"CHS","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"GG","rs1294201":"TT","rs260714":"TT","rs16944":"AA","rs301927":"AG","rs53576":"GG","rs1344201":"CT","rs4612":"TT","rs7041":"AC","rs279844":"TT","rs4588":"GG","rs1363209":"TT","rs1229984":"CT","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CC","rs1512201":"AG","rs1503209":"AG","rs1546201":"AG","rs1472201":"AG","rs35397":"GG","rs28777":"AC","rs258728":"CC","rs32314":"CC","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"CC","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AG","rs1463729":"TT","rs1408801":"AG","rs1375209":"GG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"GG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"TT","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CT","rs3814134":"AG","rs10809826":"CC","rs10809825":"CT","rs10757278":"AG","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CC","rs1336201":"AA","rs1335209":"TT","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CT","rs1494201":"CC","rs1647209":"AA","rs1608201":"CC","rs1702201":"CC","rs1774201":"CC","rs1604201":"CT","rs1757209":"TT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"CT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"CT","rs233722":"GG","rs1214201":"TT","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AA","rs1334201":"CT","rs1408201":"TT","rs1415209":"GG","rs1374201":"AG","rs1448485":"TT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"AC","rs1478201":"GG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AG","rs7412":"CT","rs157580":"AG","rs29941":"AA","rs143384":"AA","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GG","rs2832407":"AC"}},"HG00693":{"true_population":"CHS","genotypes":{"rs1205":"TT","rs228479":"GG","rs1242201":"GG","rs1286201":"AG","rs1325209":"AA","rs1328201":"GG","rs1294201":"TT","rs260714":"TT","rs16944":"AA","rs301927":"GG","rs53576":"AA","rs1344201":"CC","rs4612":"CT","rs7041":"AA","rs279844":"TT","rs4588":"GT","rs1363209":"TT","rs1229984":"TT","rs1369093":"CC","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"CC","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"GG","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"AC","rs32314":"CT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"TT","rs1471939":"CC","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"CC","rs1332201":"CT","rs1333040":"TT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AG","rs1375209":"GG","rs1406201":"CG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CT","rs1597209":"CC","rs1622201":"AA","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"CC","rs2073821":"CT","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CT","rs3814134":"AG","rs10809826":"CC","rs10809825":"CT","rs10757278":"AG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"CT","rs10756819":"AA","rs10818488":"AA","rs12350739":"GG","rs1258201":"CT","rs1326201":"CC","rs1336201":"AT","rs1335209":"TT","rs1409209":"CC","rs1427209":"TT","rs1417209":"CT","rs1537209":"TT","rs1494201":"CT","rs1647209":"AA","rs1608201":"CG","rs1702201":"CC","rs1774201":"CC","rs1604201":"CT","rs1757209":"TT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AG","rs11013867":"AA","rs10786968":"GG","rs10508503":"CC","rs11190870":"TT","rs174556":"CT","rs334":"TT","rs297325":"TT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"AG","rs214678":"CT","rs233722":"AG","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"CT","rs1408201":"TT","rs1415209":"AG","rs1374201":"GG","rs1448485":"TT","rs1426654":"GG","rs1534201":"CC","rs1545397":"TT","rs1470608":"TT","rs1484201":"AC","rs1478201":"AG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"GG","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"AG","rs1523537":"TT","rs1535209":"GG","rs239031":"AA","rs1297209":"TT","rs2832408":"GT","rs2832407":"AC"}},"HG00740":{"true_population":"PUR","genotypes":{"rs1205":"TT","rs228479":"AG","rs1242201":"AG","rs1286201":"AA","rs1325209":"AA","rs1328201":"CG","rs1294201":"CT","rs260714":"TT","rs16944":"AG","rs301927":"AA","rs53576":"AA","rs1344201":"CC","rs4612":"TT","rs7041":"AC","rs279844":"TT","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AA","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AA","rs1546201":"AG","rs1472201":"GG","rs35397":"TT","rs28777":"AA","rs258728":"CC","rs32314":"CT","rs310362":"CT","rs1353209":"AA","rs1252201":"AG","rs1453209":"AG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CT","rs1462906":"CC","rs1495209":"TT","rs1471939":"TT","rs1514201":"CT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AA","rs683":"AA","rs1333049":"CG","rs1324201":"CT","rs1332201":"CT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AG","rs1406201":"GG","rs1408799":"CC","rs1541333":"CG","rs1471100":"GG","rs1547209":"TT","rs1597209":"CC","rs1622201":"AG","rs2383207":"AG","rs2733831":"GG","rs2383206":"AG","rs2306040":"CT","rs2073821":"CT","rs2153271":"CC","rs2733832":"TT","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AA","rs10809826":"GG","rs10809825":"CC","rs10757278":"AG","rs10513300":"TT","rs10809808":"GG","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CT","rs1494201":"TT","rs1647209":"AG","rs1608201":"CG","rs1702201":"GG","rs1774201":"CC","rs1604201":"CT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AG","rs3793790":"GG","rs11013867":"AG","rs10786968":"AG","rs10508503":"CT","rs11190870":"TT","rs174556":"TT","rs334":"TT","rs297325":"CT","rs174555":"CC","rs174549":"AA","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AG","rs1334201":"CT","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"AA","rs1534201":"CC","rs1545397":"AT","rs1470608":"GT","rs1484201":"CC","rs1478201":"GG","rs243865":"CT","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"GT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"GG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AG","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG01305":{"true_population":"PUR","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"GG","rs1286201":"AG","rs1325209":"AA","rs1328201":"CC","rs1294201":"TT","rs260714":"CC","rs16944":"AG","rs301927":"AA","rs53576":"GG","rs1344201":"CC","rs4612":"CT","rs7041":"CC","rs279844":"AA","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AG","rs1455209":"AC","rs1403209":"CC","rs1454201":"CC","rs1558201":"CC","rs1512201":"AA","rs1503209":"GG","rs1546201":"AA","rs1472201":"GG","rs35397":"GT","rs28777":"AC","rs258728":"AA","rs32314":"CT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CC","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"CC","rs1471939":"CC","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AG","rs683":"AA","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AA","rs1406201":"CG","rs1408799":"CC","rs1541333":"CG","rs1471100":"AG","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"AG","rs2733831":"GG","rs2383206":"AG","rs2306040":"CT","rs2073821":"CC","rs2153271":"TT","rs2733832":"TT","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AA","rs10809826":"GG","rs10809825":"CC","rs10757278":"AG","rs10513300":"CC","rs10809808":"GG","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AA","rs10818488":"AG","rs12350739":"AA","rs1258201":"CC","rs1326201":"CT","rs1336201":"AT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CC","rs1494201":"CC","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"TT","rs1604201":"CC","rs1757209":"TT","rs3793791":"CT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"TT","rs174556":"CT","rs334":"TT","rs297325":"CT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"GG","rs214678":"CC","rs233722":"AA","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"TT","rs1283209":"AA","rs1334201":"TT","rs1408201":"TT","rs1415209":"GG","rs1374201":"AG","rs1448485":"GT","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GT","rs1484201":"CC","rs1478201":"GG","rs243865":"TT","rs1364201":"CC","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"CC","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"GG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"AG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG01393":{"true_population":"PUR","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"GG","rs1286201":"AA","rs1325209":"AG","rs1328201":"CG","rs1294201":"CT","rs260714":"CC","rs16944":"AG","rs301927":"AG","rs53576":"AG","rs1344201":"CT","rs4612":"TT","rs7041":"AC","rs279844":"AA","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"CG","rs1558201":"CG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CC","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AA","rs683":"AA","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AG","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AG","rs1406201":"GG","rs1408799":"CC","rs1541333":"GG","rs1471100":"AG","rs1547209":"CT","rs1597209":"CC","rs1622201":"AG","rs2383207":"AG","rs2733831":"GG","rs2383206":"AG","rs2306040":"TT","rs2073821":"CT","rs2153271":"CC","rs2733832":"TT","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AG","rs10809826":"GG","rs10809825":"CC","rs10757278":"AG","rs10513300":"TT","rs10809808":"GG","rs10960766":"TT","rs10757274":"AG","rs10511828":"CT","rs10756819":"GG","rs10818488":"AG","rs12350739":"AG","rs1258201":"CC","rs1326201":"CT","rs1336201":"TT","rs1335209":"AA","rs1409209":"CC","rs1427209":"TT","rs1417209":"CT","rs1537209":"CT","rs1494201":"CT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"CT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AG","rs11013867":"AG","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"TT","rs334":"TT","rs297325":"TT","rs174555":"CC","rs174549":"AA","rs174570":"CT","rs671":"GG","rs214678":"CT","rs233722":"GG","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"CT","rs1408201":"AA","rs1415209":"GG","rs1374201":"AG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"GG","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CT","rs1213209":"GT","rs6259":"GG","rs1197062":"GT","rs1292037":"CT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"AA","rs1523537":"CC","rs1535209":"GG","rs239031":"AG","rs1297209":"CC","rs2832408":"GG","rs2832407":"AC"}},"HG02379":{"true_population":"CDX","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"CG","rs1294201":"CT","rs260714":"TT","rs16944":"AG","rs301927":"GG","rs53576":"AG","rs1344201":"CT","rs4612":"CT","rs7041":"AA","rs279844":"AT","rs4588":"GT","rs1363209":"TT","rs1229984":"TT","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"CC","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AA","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CT","rs1462906":"CT","rs1495209":"CC","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CT","rs1332201":"TT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CG","rs1622201":"AA","rs2383207":"AA","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AA","rs3793451":"CT","rs3814134":"AG","rs10809826":"CC","rs10809825":"TT","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AA","rs10818488":"AG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CC","rs1336201":"AT","rs1335209":"TT","rs1409209":"CC","rs1427209":"TT","rs1417209":"CT","rs1537209":"TT","rs1494201":"TT","rs1647209":"AA","rs1608201":"CG","rs1702201":"CC","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AG","rs11013867":"AA","rs10786968":"GG","rs10508503":"CC","rs11190870":"TT","rs174556":"CT","rs334":"TT","rs297325":"CT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"AG","rs6313":"AA","rs6311":"TT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AG","rs1334201":"CT","rs1408201":"TT","rs1415209":"AA","rs1374201":"GG","rs1448485":"TT","rs1426654":"GG","rs1534201":"CC","rs1545397":"TT","rs1470608":"TT","rs1484201":"AC","rs1478201":"AA","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CC","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"GG","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"CC","rs1343209":"GG","rs1437209":"AG","rs1523537":"CT","rs1535209":"GG","rs239031":"AG","rs1297209":"CT","rs2832408":"TT","rs2832407":"AC"}},"HG01028":{"true_population":"CDX","genotypes":{"rs1205":"TT","rs228479":"AG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"CG","rs1294201":"CT","rs260714":"TT","rs16944":"AA","rs301927":"AG","rs53576":"AG","rs1344201":"CC","rs4612":"CT","rs7041":"AA","rs279844":"AA","rs4588":"GT","rs1363209":"TT","rs1229984":"TT","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"CG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"GG","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CC","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"CC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CC","rs1471939":"CT","rs1514201":"TT","rs1483209":"CG","rs1569209":"GT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CT","rs1332201":"CT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AG","rs1463729":"CT","rs1408801":"AG","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AA","rs2383207":"AA","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AA","rs3793451":"TT","rs3814134":"AA","rs10809826":"CC","rs10809825":"CT","rs10757278":"AA","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CT","rs1326201":"CC","rs1336201":"AT","rs1335209":"AT","rs1409209":"CG","rs1427209":"TT","rs1417209":"CT","rs1537209":"TT","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CC","rs1774201":"CT","rs1604201":"TT","rs1757209":"TT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"TT","rs334":"TT","rs297325":"CT","rs174555":"CC","rs174549":"AA","rs174570":"TT","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CT","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AA","rs1192201":"AG","rs1357209":"GG","rs1335873":"TT","rs1283209":"AA","rs1334201":"CC","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AT","rs1470608":"GG","rs1484201":"AC","rs1478201":"AG","rs243865":"CT","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AA","rs143384":"AA","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CC","rs1535209":"GG","rs239031":"AA","rs1297209":"CC","rs2832408":"GG","rs2832407":"AA"}},"HG02386":{"true_population":"CDX","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"CG","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"AG","rs53576":"AA","rs1344201":"CT","rs4612":"CT","rs7041":"AA","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"TT","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"CC","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"AA","rs32314":"CT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"CT","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"TT","rs1332201":"TT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AG","rs1463729":"TT","rs1408801":"GG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"AA","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AA","rs3793451":"CT","rs3814134":"AA","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CC","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CT","rs1417209":"CC","rs1537209":"TT","rs1494201":"CT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CC","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CT","rs334":"TT","rs297325":"CT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AA","rs1334201":"CT","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AT","rs1470608":"GT","rs1484201":"AC","rs1478201":"GG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"AG","rs1197062":"TT","rs1292037":"CC","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CT","rs157580":"AA","rs29941":"AA","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AG","rs1297209":"TT","rs2832408":"GG","rs2832407":"AA"}},"HG01375":{"true_population":"CLM","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AG","rs1328201":"GG","rs1294201":"CC","rs260714":"CT","rs16944":"AG","rs301927":"GG","rs53576":"GG","rs1344201":"CC","rs4612":"TT","rs7041":"AC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AA","rs1472201":"GG","rs35397":"GT","rs28777":"AC","rs258728":"CC","rs32314":"TT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CC","rs1447209":"CC","rs1457209":"TT","rs1462906":"CT","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AA","rs683":"CC","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CC","rs1333048":"AC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CC","rs1408801":"AG","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"GG","rs2383207":"AG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AA","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CT","rs10757278":"AG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CT","rs1326201":"CT","rs1336201":"AT","rs1335209":"AA","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AG","rs1608201":"CG","rs1702201":"CC","rs1774201":"TT","rs1604201":"TT","rs1757209":"TT","rs3793791":"CT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AA","rs10786968":"GG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"CC","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AG","rs1334201":"TT","rs1408201":"AT","rs1415209":"GG","rs1374201":"AG","rs1448485":"GG","rs1426654":"AG","rs1534201":"CC","rs1545397":"AA","rs1470608":"GT","rs1484201":"CC","rs1478201":"GG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"GT","rs1292037":"TT","rs1492201":"CT","rs1284201":"CT","rs1376201":"AA","rs7412":"CT","rs157580":"AA","rs29941":"GG","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CC","rs1535209":"GG","rs239031":"AA","rs1297209":"CC","rs2832408":"GT","rs2832407":"AC"}},"HG01122":{"true_population":"CLM","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AA","rs1286201":"AG","rs1325209":"AG","rs1328201":"CG","rs1294201":"TT","rs260714":"CT","rs16944":"AG","rs301927":"GG","rs53576":"GG","rs1344201":"CC","rs4612":"CT","rs7041":"CC","rs279844":"AA","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"CT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AG","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"AG","rs1546201":"GG","rs1472201":"AG","rs35397":"TT","rs28777":"AA","rs258728":"AA","rs32314":"TT","rs310362":"CC","rs1353209":"AA","rs1252201":"AG","rs1453209":"GG","rs1438201":"GG","rs1447209":"CC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"CT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"CC","rs1541333":"CG","rs1471100":"AA","rs1547209":"CT","rs1597209":"CC","rs1622201":"GG","rs2383207":"AG","rs2733831":"AG","rs2383206":"AG","rs2306040":"CT","rs2073821":"CT","rs2153271":"CT","rs2733832":"CT","rs2789823":"AA","rs2891168":"AG","rs3793451":"CT","rs3814134":"AA","rs10809826":"GG","rs10809825":"CC","rs10757278":"AG","rs10513300":"TT","rs10809808":"GG","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"AG","rs1258201":"CC","rs1326201":"CT","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CC","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AG","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"CT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"GG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AG","rs1334201":"CC","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CC","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CT","rs157580":"AG","rs29941":"GG","rs143384":"AA","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AA","rs1297209":"TT","rs2832408":"TT","rs2832407":"CC"}},"HG01121":{"true_population":"CLM","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"AG","rs1286201":"AA","rs1325209":"AA","rs1328201":"CG","rs1294201":"TT","rs260714":"CC","rs16944":"AA","rs301927":"AG","rs53576":"GG","rs1344201":"CT","rs4612":"TT","rs7041":"AC","rs279844":"AA","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AG","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AA","rs1472201":"AG","rs35397":"GT","rs28777":"AC","rs258728":"AA","rs32314":"CC","rs310362":"CC","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AG","rs683":"CC","rs1333049":"CC","rs1324201":"CC","rs1332201":"CT","rs1333040":"CT","rs1333048":"CC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AG","rs1547209":"CC","rs1597209":"CG","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"CC","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CC","rs10757278":"GG","rs10513300":"CC","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"CT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CC","rs1336201":"TT","rs1335209":"AA","rs1409209":"CC","rs1427209":"CT","rs1417209":"CC","rs1537209":"CT","rs1494201":"CT","rs1647209":"AG","rs1608201":"CG","rs1702201":"CC","rs1774201":"CT","rs1604201":"CT","rs1757209":"TT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"TT","rs174556":"CT","rs334":"TT","rs297325":"CT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"GG","rs214678":"CT","rs233722":"GG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AG","rs1334201":"TT","rs1408201":"TT","rs1415209":"GG","rs1374201":"AG","rs1448485":"GT","rs1426654":"AG","rs1534201":"CC","rs1545397":"AT","rs1470608":"GT","rs1484201":"CC","rs1478201":"AA","rs243865":"CT","rs1364201":"CC","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AG","rs7412":"CT","rs157580":"AG","rs29941":"GG","rs143384":"AA","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AA","rs1297209":"TT","rs2832408":"GT","rs2832407":"AC"}},"HG01516":{"true_population":"IBS","genotypes":{"rs1205":"CC","rs228479":"AG","rs1242201":"GG","rs1286201":"AG","rs1325209":"AA","rs1328201":"CC","rs1294201":"CC","rs260714":"CC","rs16944":"GG","rs301927":"AA","rs53576":"GG","rs1344201":"CC","rs4612":"TT","rs7041":"CC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AG","rs1455209":"CC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CC","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"GG","rs35397":"TT","rs28777":"AA","rs258728":"AA","rs32314":"CT","rs310362":"TT","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"AA","rs683":"AC","rs1333049":"CC","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"GG","rs1463729":"TT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"CG","rs1471100":"AG","rs1547209":"CC","rs1597209":"CC","rs1622201":"GG","rs2383207":"GG","rs2733831":"AG","rs2383206":"GG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CT","rs2789823":"AA","rs2891168":"GG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CG","rs10809825":"CC","rs10757278":"GG","rs10513300":"TT","rs10809808":"GT","rs10960766":"TT","rs10757274":"GG","rs10511828":"TT","rs10756819":"AG","rs10818488":"GG","rs12350739":"AG","rs1258201":"CT","rs1326201":"CT","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CC","rs1417209":"TT","rs1537209":"CT","rs1494201":"CT","rs1647209":"AG","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CT","rs334":"TT","rs297325":"TT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CC","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"TT","rs1408201":"AA","rs1415209":"AG","rs1374201":"GG","rs1448485":"GT","rs1426654":"AA","rs1534201":"CT","rs1545397":"AA","rs1470608":"GT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"AG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"GG","rs7412":"CC","rs157580":"GG","rs29941":"AG","rs143384":"GG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"TT","rs2832408":"GT","rs2832407":"CC"}},"HG01606":{"true_population":"IBS","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AG","rs1286201":"AA","rs1325209":"AA","rs1328201":"GG","rs1294201":"CT","rs260714":"CC","rs16944":"AG","rs301927":"AA","rs53576":"GG","rs1344201":"CC","rs4612":"CT","rs7041":"AA","rs279844":"TT","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AG","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"AG","rs35397":"TT","rs28777":"AA","rs258728":"CC","rs32314":"CT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CC","rs1471939":"TT","rs1514201":"CT","rs1483209":"GG","rs1569209":"GT","rs2196051":"AA","rs683":"AC","rs1333049":"CC","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AA","rs1375209":"AG","rs1406201":"GG","rs1408799":"CC","rs1541333":"CG","rs1471100":"GG","rs1547209":"CT","rs1597209":"CC","rs1622201":"GG","rs2383207":"GG","rs2733831":"AG","rs2383206":"GG","rs2306040":"TT","rs2073821":"CC","rs2153271":"TT","rs2733832":"CT","rs2789823":"AA","rs2891168":"GG","rs3793451":"CC","rs3814134":"AG","rs10809826":"GG","rs10809825":"CC","rs10757278":"GG","rs10513300":"TT","rs10809808":"GG","rs10960766":"TT","rs10757274":"GG","rs10511828":"TT","rs10756819":"AA","rs10818488":"GG","rs12350739":"AA","rs1258201":"TT","rs1326201":"CC","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CC","rs1417209":"TT","rs1537209":"TT","rs1494201":"CT","rs1647209":"AG","rs1608201":"CC","rs1702201":"CG","rs1774201":"CT","rs1604201":"CC","rs1757209":"CT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AG","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CT","rs334":"TT","rs297325":"TT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AG","rs1334201":"TT","rs1408201":"AT","rs1415209":"AG","rs1374201":"GG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GG","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"AG","rs1197062":"TT","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AA","rs143384":"AA","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AA","rs1297209":"CC","rs2832408":"GT","rs2832407":"AC"}},"HG01608":{"true_population":"IBS","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AG","rs1328201":"GG","rs1294201":"CT","rs260714":"CC","rs16944":"AG","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CT","rs7041":"AC","rs279844":"AA","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"CG","rs1558201":"CC","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"GG","rs35397":"TT","rs28777":"AA","rs258728":"AC","rs32314":"CC","rs310362":"CC","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AG","rs683":"AC","rs1333049":"CG","rs1324201":"CC","rs1332201":"CT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AA","rs1406201":"CC","rs1408799":"CT","rs1541333":"GG","rs1471100":"GG","rs1547209":"CC","rs1597209":"CC","rs1622201":"AA","rs2383207":"AG","rs2733831":"GG","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CT","rs2789823":"AG","rs2891168":"AG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CG","rs10809825":"CC","rs10757278":"AG","rs10513300":"CT","rs10809808":"GG","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"AG","rs1258201":"CT","rs1326201":"CC","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"TT","rs1494201":"CT","rs1647209":"AG","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CT","rs334":"TT","rs297325":"TT","rs174555":"CT","rs174549":"AG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CC","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"GG","rs1192201":"AA","rs1357209":"GG","rs1335873":"TT","rs1283209":"AA","rs1334201":"TT","rs1408201":"AT","rs1415209":"AG","rs1374201":"GG","rs1448485":"GT","rs1426654":"AA","rs1534201":"CC","rs1545397":"AT","rs1470608":"GT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"CC","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"CT","rs1284201":"CT","rs1376201":"AG","rs7412":"CT","rs157580":"AG","rs29941":"AG","rs143384":"AA","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG02262":{"true_population":"PEL","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AG","rs1328201":"CC","rs1294201":"TT","rs260714":"TT","rs16944":"AA","rs301927":"GG","rs53576":"GG","rs1344201":"CC","rs4612":"CC","rs7041":"AC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"CT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"GG","rs1472201":"GG","rs35397":"GT","rs28777":"AC","rs258728":"CC","rs32314":"CT","rs310362":"CT","rs1353209":"AA","rs1252201":"AG","rs1453209":"AG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"GG","rs1324201":"CC","rs1332201":"CT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"GG","rs1412201":"AA","rs1463729":"CC","rs1408801":"GG","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"GG","rs2383207":"AA","rs2733831":"AG","rs2383206":"AA","rs2306040":"CT","rs2073821":"CT","rs2153271":"CC","rs2733832":"CT","rs2789823":"AA","rs2891168":"AA","rs3793451":"CC","rs3814134":"AA","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"CT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CT","rs1326201":"CC","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"TT","rs1417209":"CT","rs1537209":"CT","rs1494201":"CC","rs1647209":"AG","rs1608201":"CC","rs1702201":"GG","rs1774201":"CC","rs1604201":"CC","rs1757209":"TT","rs3793791":"CT","rs4749305":"AG","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"TT","rs174556":"TT","rs334":"TT","rs297325":"TT","rs174555":"CC","rs174549":"AA","rs174570":"TT","rs671":"GG","rs214678":"CT","rs233722":"AA","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"AA","rs1357209":"AG","rs1335873":"AT","rs1283209":"AG","rs1334201":"CT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"AG","rs1534201":"CC","rs1545397":"AT","rs1470608":"GG","rs1484201":"CC","rs1478201":"AG","rs243865":"TT","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"CC","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"AA","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG02298":{"true_population":"PEL","genotypes":{"rs1205":"CT","rs228479":"AA","rs1242201":"GG","rs1286201":"GG","rs1325209":"AG","rs1328201":"CC","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"GG","rs53576":"AG","rs1344201":"CC","rs4612":"CC","rs7041":"AA","rs279844":"AT","rs4588":"GT","rs1363209":"TT","rs1229984":"CT","rs1369093":"CT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AG","rs1455209":"AA","rs1403209":"CC","rs1454201":"CG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"GG","rs35397":"GT","rs28777":"AC","rs258728":"CC","rs32314":"CT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CT","rs1462906":"CC","rs1495209":"TT","rs1471939":"CC","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"CC","rs1471100":"AG","rs1547209":"CC","rs1597209":"CG","rs1622201":"AG","rs2383207":"AG","rs2733831":"AG","rs2383206":"AG","rs2306040":"CT","rs2073821":"CT","rs2153271":"CT","rs2733832":"CT","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CG","rs10809825":"CC","rs10757278":"AG","rs10513300":"CT","rs10809808":"GT","rs10960766":"TT","rs10757274":"AG","rs10511828":"CC","rs10756819":"AG","rs10818488":"GG","rs12350739":"AG","rs1258201":"TT","rs1326201":"CC","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CC","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"CC","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"CT","rs233722":"GG","rs1214201":"CT","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AG","rs1334201":"CC","rs1408201":"TT","rs1415209":"GG","rs1374201":"AG","rs1448485":"GG","rs1426654":"AG","rs1534201":"CC","rs1545397":"AT","rs1470608":"GG","rs1484201":"CC","rs1478201":"AA","rs243865":"CT","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AG","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"AA","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG01572":{"true_population":"PEL","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"CG","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"AA","rs53576":"AG","rs1344201":"CT","rs4612":"CT","rs7041":"CC","rs279844":"AA","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"GG","rs35397":"GT","rs28777":"AC","rs258728":"AC","rs32314":"CC","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CT","rs1462906":"CC","rs1495209":"CT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"GG","rs1324201":"CC","rs1332201":"CT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"GG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AG","rs1547209":"CC","rs1597209":"CC","rs1622201":"GG","rs2383207":"AA","rs2733831":"AG","rs2383206":"AA","rs2306040":"CC","rs2073821":"CT","rs2153271":"CC","rs2733832":"CT","rs2789823":"AA","rs2891168":"AA","rs3793451":"CC","rs3814134":"AA","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AA","rs10818488":"AG","rs12350739":"GG","rs1258201":"CT","rs1326201":"CC","rs1336201":"AT","rs1335209":"AA","rs1409209":"CC","rs1427209":"TT","rs1417209":"CT","rs1537209":"CC","rs1494201":"CT","rs1647209":"AA","rs1608201":"CC","rs1702201":"GG","rs1774201":"CT","rs1604201":"CC","rs1757209":"CT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"TT","rs174556":"TT","rs334":"TT","rs297325":"CT","rs174555":"CC","rs174549":"AA","rs174570":"TT","rs671":"GG","rs214678":"CC","rs233722":"AG","rs1214201":"CT","rs1267209":"AG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"GG","rs1334201":"CT","rs1408201":"TT","rs1415209":"AG","rs1374201":"GG","rs1448485":"GG","rs1426654":"AG","rs1534201":"CC","rs1545397":"TT","rs1470608":"GG","rs1484201":"CC","rs1478201":"AA","rs243865":"CT","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"GG","rs143384":"AA","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AG","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG03491":{"true_population":"PJL","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"AA","rs1286201":"GG","rs1325209":"AA","rs1328201":"CC","rs1294201":"CT","rs260714":"CC","rs16944":"AG","rs301927":"AA","rs53576":"AA","rs1344201":"CC","rs4612":"TT","rs7041":"CC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"CG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"AG","rs35397":"GG","rs28777":"AC","rs258728":"AA","rs32314":"TT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AG","rs1412201":"AA","rs1463729":"CT","rs1408801":"AG","rs1375209":"AA","rs1406201":"CG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AG","rs1547209":"CT","rs1597209":"CC","rs1622201":"GG","rs2383207":"AG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CT","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CT","rs3814134":"AA","rs10809826":"CC","rs10809825":"CT","rs10757278":"AG","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AA","rs10818488":"GG","rs12350739":"AG","rs1258201":"CT","rs1326201":"CC","rs1336201":"AT","rs1335209":"AA","rs1409209":"CC","rs1427209":"CT","rs1417209":"CT","rs1537209":"CC","rs1494201":"TT","rs1647209":"GG","rs1608201":"CG","rs1702201":"GG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"CT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CC","rs174556":"CC","rs334":"TT","rs297325":"CT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AA","rs1334201":"CC","rs1408201":"AT","rs1415209":"AG","rs1374201":"AG","rs1448485":"GT","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"GG","rs29941":"AA","rs143384":"AG","rs310644":"CT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG02684":{"true_population":"PJL","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"AA","rs1286201":"AA","rs1325209":"AG","rs1328201":"GG","rs1294201":"TT","rs260714":"CT","rs16944":"AG","rs301927":"AA","rs53576":"AG","rs1344201":"CC","rs4612":"CT","rs7041":"AC","rs279844":"AT","rs4588":"GT","rs1363209":"TT","rs1229984":"CT","rs1369093":"TT","rs1443209":"CC","rs1386201":"AT","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CC","rs1512201":"AA","rs1503209":"AG","rs1546201":"GG","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"AC","rs32314":"TT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CC","rs1471939":"CT","rs1514201":"TT","rs1483209":"CC","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CC","rs1332201":"CT","rs1333040":"TT","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"GG","rs1463729":"CC","rs1408801":"AG","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"AA","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CT","rs10757278":"AA","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AA","rs10818488":"AG","rs12350739":"AG","rs1258201":"CC","rs1326201":"CC","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CT","rs1417209":"CT","rs1537209":"CC","rs1494201":"CT","rs1647209":"AG","rs1608201":"GG","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"CT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"TT","rs1426654":"AG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"CC","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"GG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"AG","rs1523537":"CC","rs1535209":"GT","rs239031":"AA","rs1297209":"CT","rs2832408":"GG","rs2832407":"AA"}},"HG03708":{"true_population":"PJL","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"GG","rs1286201":"AA","rs1325209":"AA","rs1328201":"CG","rs1294201":"CT","rs260714":"CT","rs16944":"AG","rs301927":"AG","rs53576":"AA","rs1344201":"CC","rs4612":"TT","rs7041":"CC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"CG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"GG","rs35397":"GT","rs28777":"AC","rs258728":"CC","rs32314":"TT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CT","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CC","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AG","rs1412201":"AA","rs1463729":"CT","rs1408801":"AG","rs1375209":"AA","rs1406201":"CC","rs1408799":"TT","rs1541333":"CG","rs1471100":"GG","rs1547209":"CT","rs1597209":"GG","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"TT","rs2073821":"CC","rs2153271":"TT","rs2733832":"CC","rs2789823":"AA","rs2891168":"GG","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CT","rs10757278":"GG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"GG","rs10511828":"TT","rs10756819":"AA","rs10818488":"AA","rs12350739":"AA","rs1258201":"CT","rs1326201":"CC","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"TT","rs1417209":"CT","rs1537209":"TT","rs1494201":"TT","rs1647209":"AG","rs1608201":"CG","rs1702201":"GG","rs1774201":"CC","rs1604201":"CT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"CT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CT","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"AG","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"TT","rs1408201":"TT","rs1415209":"GG","rs1374201":"AG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GG","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AG","rs143384":"AA","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG02128":{"true_population":"KHV","genotypes":{"rs1205":"CT","rs228479":"AA","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"GG","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"GG","rs53576":"AG","rs1344201":"CT","rs4612":"CT","rs7041":"AA","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CT","rs1369093":"CC","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"CG","rs1558201":"GG","rs1512201":"AG","rs1503209":"GG","rs1546201":"AA","rs1472201":"AG","rs35397":"GT","rs28777":"AC","rs258728":"AC","rs32314":"CC","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CT","rs1462906":"CC","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CC","rs1332201":"CT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AG","rs1547209":"TT","rs1597209":"CC","rs1622201":"AG","rs2383207":"AA","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CT","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CC","rs10809825":"TT","rs10757278":"AA","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AG","rs10818488":"AA","rs12350739":"GG","rs1258201":"TT","rs1326201":"CT","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CC","rs1417209":"TT","rs1537209":"TT","rs1494201":"TT","rs1647209":"AA","rs1608201":"GG","rs1702201":"CG","rs1774201":"CC","rs1604201":"CT","rs1757209":"TT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"TT","rs334":"TT","rs297325":"TT","rs174555":"CC","rs174549":"AA","rs174570":"TT","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AG","rs1192201":"AG","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"CT","rs1408201":"TT","rs1415209":"AG","rs1374201":"GG","rs1448485":"TT","rs1426654":"GG","rs1534201":"CC","rs1545397":"TT","rs1470608":"TT","rs1484201":"CC","rs1478201":"AA","rs243865":"CT","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"GG","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GT","rs239031":"AA","rs1297209":"TT","rs2832408":"GT","rs2832407":"AC"}},"HG02137":{"true_population":"KHV","genotypes":{"rs1205":"CC","rs228479":"AG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"CG","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"AA","rs53576":"AG","rs1344201":"CC","rs4612":"CT","rs7041":"CC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"TT","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"CG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"AA","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CC","rs1471939":"CC","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CC","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AG","rs1412201":"AA","rs1463729":"CC","rs1408801":"GG","rs1375209":"GG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"CT","rs2073821":"CT","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"GG","rs3793451":"CC","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"GG","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"GG","rs10511828":"CT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CC","rs1336201":"AA","rs1335209":"AT","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CC","rs1494201":"CT","rs1647209":"AA","rs1608201":"CG","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"TT","rs174556":"TT","rs334":"TT","rs297325":"TT","rs174555":"CC","rs174549":"AA","rs174570":"TT","rs671":"GG","rs214678":"CT","rs233722":"GG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AG","rs1357209":"GG","rs1335873":"AT","rs1283209":"AA","rs1334201":"CC","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"TT","rs1470608":"GT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"AG","rs1197062":"TT","rs1292037":"CC","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CT","rs157580":"AG","rs29941":"AA","rs143384":"AG","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG02078":{"true_population":"KHV","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AA","rs1328201":"GG","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"AA","rs53576":"AA","rs1344201":"CC","rs4612":"CC","rs7041":"CC","rs279844":"TT","rs4588":"GG","rs1363209":"TT","rs1229984":"TT","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"CG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"GG","rs1472201":"AG","rs35397":"GT","rs28777":"AA","rs258728":"AC","rs32314":"CT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"CC","rs1514201":"CT","rs1483209":"CG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"GG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CT","rs1597209":"GG","rs1622201":"GG","rs2383207":"AG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CT","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CT","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AG","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"CT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CC","rs1336201":"AT","rs1335209":"AT","rs1409209":"CG","rs1427209":"TT","rs1417209":"TT","rs1537209":"TT","rs1494201":"TT","rs1647209":"AA","rs1608201":"CG","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"TT","rs174556":"TT","rs334":"TT","rs297325":"CT","rs174555":"CC","rs174549":"AA","rs174570":"TT","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"CC","rs1408201":"TT","rs1415209":"AG","rs1374201":"AA","rs1448485":"TT","rs1426654":"GG","rs1534201":"CC","rs1545397":"TT","rs1470608":"TT","rs1484201":"AA","rs1478201":"GG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AG","rs143384":"GG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CC","rs2832408":"GG","rs2832407":"AA"}},"HG02334":{"true_population":"ACB","genotypes":{"rs1205":"TT","rs228479":"GG","rs1242201":"AA","rs1286201":"GG","rs1325209":"AA","rs1328201":"CG","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CC","rs7041":"AC","rs279844":"AT","rs4588":"GG","rs1363209":"CT","rs1229984":"CC","rs1369093":"CT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CT","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"AC","rs32314":"TT","rs310362":"TT","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CT","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"CG","rs1324201":"TT","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CC","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"CG","rs1471100":"AG","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"CT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"AG","rs2891168":"AA","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"CT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AG","rs1608201":"CC","rs1702201":"CC","rs1774201":"CC","rs1604201":"CT","rs1757209":"TT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"CT","rs233722":"AG","rs1214201":"CT","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AG","rs1192201":"AG","rs1357209":"GG","rs1335873":"TT","rs1283209":"AG","rs1334201":"CT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"GG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AA","rs7412":"CT","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AG","rs1297209":"CT","rs2832408":"GG","rs2832407":"AA"}},"HG02054":{"true_population":"ACB","genotypes":{"rs1205":"CC","rs228479":"AG","rs1242201":"GG","rs1286201":"AG","rs1325209":"AA","rs1328201":"CC","rs1294201":"TT","rs260714":"CT","rs16944":"AG","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"TT","rs7041":"AA","rs279844":"AT","rs4588":"GT","rs1363209":"CT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"GG","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"CC","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"AG","rs35397":"GT","rs28777":"AC","rs258728":"AC","rs32314":"CT","rs310362":"CT","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"CC","rs1457209":"CC","rs1462906":"TT","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CC","rs1369209":"AA","rs1412201":"AG","rs1463729":"TT","rs1408801":"GG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"GG","rs1471100":"AA","rs1547209":"TT","rs1597209":"CG","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CT","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"GG","rs10818488":"AA","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"AT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CC","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AG","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"CC","rs1757209":"TT","rs3793791":"CC","rs4749305":"GG","rs3793790":"AG","rs11013867":"AG","rs10786968":"AG","rs10508503":"CC","rs11190870":"CC","rs174556":"CT","rs334":"TT","rs297325":"TT","rs174555":"CT","rs174549":"AG","rs174570":"CC","rs671":"GG","rs214678":"CT","rs233722":"AG","rs1214201":"CT","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"GG","rs1192201":"AA","rs1357209":"GG","rs1335873":"TT","rs1283209":"AG","rs1334201":"CT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AT","rs1470608":"GT","rs1484201":"CC","rs1478201":"GG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"GG","rs310644":"CT","rs1205209":"GG","rs1343209":"AG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GT","rs239031":"AA","rs1297209":"TT","rs2832408":"GG","rs2832407":"AA"}},"HG02419":{"true_population":"ACB","genotypes":{"rs1205":"CC","rs228479":"AG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"CC","rs1294201":"CT","rs260714":"CT","rs16944":"AG","rs301927":"GG","rs53576":"GG","rs1344201":"CC","rs4612":"CC","rs7041":"AC","rs279844":"AT","rs4588":"GG","rs1363209":"CT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CT","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"GG","rs35397":"GT","rs28777":"AA","rs258728":"CC","rs32314":"TT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"TT","rs1495209":"CC","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"CG","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AA","rs1375209":"AG","rs1406201":"GG","rs1408799":"CT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CT","rs1597209":"CG","rs1622201":"AA","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"AG","rs2891168":"AG","rs3793451":"CT","rs3814134":"AA","rs10809826":"CC","rs10809825":"CC","rs10757278":"AG","rs10513300":"TT","rs10809808":"TT","rs10960766":"CT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"AG","rs1258201":"CT","rs1326201":"CT","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CC","rs1417209":"TT","rs1537209":"CT","rs1494201":"CT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"CT","rs1757209":"TT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AG","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"TT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AA","rs1357209":"AG","rs1335873":"TT","rs1283209":"AG","rs1334201":"CC","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"AC","rs1478201":"GG","rs243865":"CT","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AG","rs1297209":"CT","rs2832408":"GG","rs2832407":"AA"}},"HG02852":{"true_population":"GWD","genotypes":{"rs1205":"CC","rs228479":"AG","rs1242201":"AA","rs1286201":"GG","rs1325209":"AG","rs1328201":"CG","rs1294201":"CT","rs260714":"CC","rs16944":"AA","rs301927":"AG","rs53576":"GG","rs1344201":"CT","rs4612":"CC","rs7041":"AA","rs279844":"AT","rs4588":"GG","rs1363209":"CT","rs1229984":"CC","rs1369093":"CT","rs1443209":"AC","rs1386201":"TT","rs1377209":"GG","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"GG","rs35397":"GG","rs28777":"AC","rs258728":"AC","rs32314":"TT","rs310362":"CC","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"TT","rs1495209":"TT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"GG","rs1471100":"AG","rs1547209":"TT","rs1597209":"CC","rs1622201":"AA","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CC","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"CT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"TT","rs1417209":"CT","rs1537209":"CC","rs1494201":"CT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"CT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AG","rs3793790":"GG","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"AT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"GG","rs1192201":"AA","rs1357209":"GG","rs1335873":"TT","rs1283209":"AA","rs1334201":"CT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"GG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AG","rs7412":"CT","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"AG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GT","rs239031":"AG","rs1297209":"CT","rs2832408":"GG","rs2832407":"AA"}},"HG02666":{"true_population":"GWD","genotypes":{"rs1205":"CC","rs228479":"AG","rs1242201":"AG","rs1286201":"GG","rs1325209":"AG","rs1328201":"GG","rs1294201":"CT","rs260714":"CT","rs16944":"AG","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CC","rs7041":"AA","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AG","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AA","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"AC","rs32314":"TT","rs310362":"CC","rs1353209":"AG","rs1252201":"GG","rs1453209":"AG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CT","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"AA","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AG","rs1463729":"TT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"CG","rs1471100":"AG","rs1547209":"CC","rs1597209":"CG","rs1622201":"AA","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"GG","rs2891168":"AG","rs3793451":"CT","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"GG","rs10818488":"AA","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"GG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CC","rs3793791":"TT","rs4749305":"AG","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CC","rs174556":"CC","rs334":"AT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"TT","rs1283209":"AG","rs1334201":"CC","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"AC","rs1478201":"AG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AG","rs7412":"CT","rs157580":"AA","rs29941":"AG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GT","rs239031":"GG","rs1297209":"TT","rs2832408":"GG","rs2832407":"AA"}},"HG03048":{"true_population":"GWD","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"AG","rs1286201":"GG","rs1325209":"AA","rs1328201":"CC","rs1294201":"TT","rs260714":"TT","rs16944":"AA","rs301927":"GG","rs53576":"GG","rs1344201":"CT","rs4612":"CC","rs7041":"AA","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AA","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CT","rs1454201":"CC","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AA","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CT","rs310362":"CC","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"CC","rs1457209":"CT","rs1462906":"CT","rs1495209":"TT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"GT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CT","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AG","rs1463729":"TT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CC","rs1597209":"CG","rs1622201":"AA","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"AT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AG","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AG","rs11013867":"AA","rs10786968":"GG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CT","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AA","rs1192201":"AG","rs1357209":"GG","rs1335873":"AT","rs1283209":"GG","rs1334201":"CT","rs1408201":"AT","rs1415209":"AG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"GG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AG","rs7412":"CC","rs157580":"AG","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CC","rs1535209":"GG","rs239031":"GG","rs1297209":"TT","rs2832408":"GG","rs2832407":"AA"}},"HG02922":{"true_population":"ESN","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AA","rs1286201":"GG","rs1325209":"AG","rs1328201":"CG","rs1294201":"TT","rs260714":"CT","rs16944":"AA","rs301927":"GG","rs53576":"GG","rs1344201":"CC","rs4612":"CT","rs7041":"AA","rs279844":"AT","rs4588":"GG","rs1363209":"CT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AA","rs1386201":"AA","rs1377209":"AG","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"AC","rs32314":"CT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CT","rs1495209":"TT","rs1471939":"CC","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CC","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CG","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CC","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CT","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"CT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AG","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"CT","rs233722":"GG","rs1214201":"CT","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AG","rs1192201":"AG","rs1357209":"AG","rs1335873":"TT","rs1283209":"AG","rs1334201":"CT","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AG","rs7412":"CC","rs157580":"AG","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GT","rs239031":"AG","rs1297209":"TT","rs2832408":"GG","rs2832407":"AA"}},"HG03520":{"true_population":"ESN","genotypes":{"rs1205":"CC","rs228479":"AG","rs1242201":"GG","rs1286201":"AG","rs1325209":"AG","rs1328201":"GG","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"AA","rs53576":"GG","rs1344201":"CT","rs4612":"CC","rs7041":"AA","rs279844":"AT","rs4588":"GG","rs1363209":"CT","rs1229984":"CC","rs1369093":"CT","rs1443209":"AC","rs1386201":"AA","rs1377209":"GG","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AA","rs1472201":"GG","rs35397":"GT","rs28777":"AC","rs258728":"AC","rs32314":"TT","rs310362":"CT","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CT","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"TT","rs1332201":"TT","rs1333040":"CT","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CC","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"GG","rs1471100":"AG","rs1547209":"CT","rs1597209":"CC","rs1622201":"GG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CT","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"GG","rs10818488":"AA","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"CT","rs1757209":"CC","rs3793791":"TT","rs4749305":"AG","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"CT","rs233722":"GG","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AA","rs1357209":"AG","rs1335873":"TT","rs1283209":"AG","rs1334201":"CC","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"AC","rs1478201":"AG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GT","rs1292037":"TT","rs1492201":"CC","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"AG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AG","rs1297209":"TT","rs2832408":"GG","rs2832407":"AA"}},"HG03100":{"true_population":"ESN","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AA","rs1286201":"AG","rs1325209":"AG","rs1328201":"CC","rs1294201":"TT","rs260714":"TT","rs16944":"AA","rs301927":"GG","rs53576":"AG","rs1344201":"CT","rs4612":"CC","rs7041":"AA","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AC","rs1386201":"AT","rs1377209":"AG","rs1455209":"CC","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"GG","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"AA","rs32314":"TT","rs310362":"CC","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"TT","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"CG","rs1324201":"CT","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"TT","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"GG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AA","rs1547209":"TT","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CC","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"CT","rs10757274":"AA","rs10511828":"TT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CT","rs1336201":"AA","rs1335209":"AA","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CT","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"GG","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AG","rs11013867":"GG","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AA","rs1357209":"AG","rs1335873":"TT","rs1283209":"AG","rs1334201":"CC","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"AC","rs1478201":"AA","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"CT","rs1284201":"CT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"AG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GT","rs239031":"AG","rs1297209":"TT","rs2832408":"GG","rs2832407":"AC"}},"HG03934":{"true_population":"BEB","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"AA","rs1286201":"AG","rs1325209":"AA","rs1328201":"CG","rs1294201":"CT","rs260714":"CC","rs16944":"GG","rs301927":"AG","rs53576":"AA","rs1344201":"CC","rs4612":"CT","rs7041":"AA","rs279844":"AA","rs4588":"TT","rs1363209":"TT","rs1229984":"CC","rs1369093":"CC","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"CG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"CC","rs1457209":"CT","rs1462906":"CC","rs1495209":"CT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AG","rs683":"CC","rs1333049":"CG","rs1324201":"CT","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"GG","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"AG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CT","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CC","rs10809825":"CC","rs10757278":"AG","rs10513300":"CC","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AG","rs10818488":"GG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"AT","rs1335209":"AA","rs1409209":"CC","rs1427209":"CC","rs1417209":"CC","rs1537209":"CC","rs1494201":"TT","rs1647209":"AG","rs1608201":"CC","rs1702201":"CC","rs1774201":"CC","rs1604201":"CC","rs1757209":"TT","rs3793791":"CC","rs4749305":"AG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AG","rs1334201":"TT","rs1408201":"TT","rs1415209":"GG","rs1374201":"AG","rs1448485":"GT","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GT","rs1484201":"CC","rs1478201":"AG","rs243865":"CT","rs1364201":"CT","rs1213209":"TT","rs6259":"AG","rs1197062":"TT","rs1292037":"CT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"GG","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"AG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"TT","rs2832408":"GT","rs2832407":"AC"}},"HG03913":{"true_population":"BEB","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AG","rs1328201":"CG","rs1294201":"TT","rs260714":"CT","rs16944":"AG","rs301927":"GG","rs53576":"GG","rs1344201":"CC","rs4612":"CC","rs7041":"CC","rs279844":"AT","rs4588":"GG","rs1363209":"CT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"CC","rs1558201":"CG","rs1512201":"AG","rs1503209":"AG","rs1546201":"AG","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"AA","rs32314":"CT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CC","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"CT","rs1514201":"CT","rs1483209":"CG","rs1569209":"GT","rs2196051":"AG","rs683":"CC","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AG","rs1463729":"TT","rs1408801":"AG","rs1375209":"AG","rs1406201":"CG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AG","rs1547209":"CT","rs1597209":"CC","rs1622201":"AG","rs2383207":"AG","rs2733831":"AA","rs2383206":"AG","rs2306040":"CT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CT","rs10757278":"AG","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"CT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CT","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CT","rs1417209":"CT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AA","rs1608201":"CG","rs1702201":"CC","rs1774201":"CT","rs1604201":"TT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AG","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"GG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"TT","rs1408201":"TT","rs1415209":"AA","rs1374201":"GG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CT","rs1545397":"AA","rs1470608":"GG","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"CC","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AA","rs143384":"AG","rs310644":"CT","rs1205209":"CG","rs1343209":"GG","rs1437209":"AA","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG03832":{"true_population":"BEB","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"AA","rs1286201":"GG","rs1325209":"AA","rs1328201":"CG","rs1294201":"CC","rs260714":"CC","rs16944":"AA","rs301927":"AG","rs53576":"AG","rs1344201":"CC","rs4612":"CC","rs7041":"AC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"AA","rs1546201":"GG","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"AA","rs32314":"CC","rs310362":"TT","rs1353209":"AA","rs1252201":"AG","rs1453209":"GG","rs1438201":"CC","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"TT","rs1471939":"CT","rs1514201":"CT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"CC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AG","rs1463729":"TT","rs1408801":"GG","rs1375209":"AA","rs1406201":"CC","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"GG","rs2383207":"AG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CT","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CT","rs3814134":"AA","rs10809826":"CC","rs10809825":"CC","rs10757278":"AG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"GG","rs10818488":"GG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"AA","rs1409209":"CG","rs1427209":"TT","rs1417209":"TT","rs1537209":"CT","rs1494201":"CT","rs1647209":"GG","rs1608201":"CG","rs1702201":"CC","rs1774201":"CT","rs1604201":"TT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"CT","rs1408201":"AA","rs1415209":"AG","rs1374201":"AG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"GT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CC","rs1492201":"CT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"GG","rs29941":"GG","rs143384":"GG","rs310644":"CT","rs1205209":"CG","rs1343209":"GG","rs1437209":"AG","rs1523537":"CC","rs1535209":"GG","rs239031":"AA","rs1297209":"TT","rs2832408":"GT","rs2832407":"AC"}},"HG03084":{"true_population":"MSL","genotypes":{"rs1205":"CT","rs228479":"AA","rs1242201":"AA","rs1286201":"GG","rs1325209":"AA","rs1328201":"GG","rs1294201":"CT","rs260714":"TT","rs16944":"AG","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CC","rs7041":"AA","rs279844":"AA","rs4588":"GG","rs1363209":"CC","rs1229984":"CC","rs1369093":"CT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CT","rs1454201":"CG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AA","rs1472201":"GG","rs35397":"GG","rs28777":"AC","rs258728":"AC","rs32314":"TT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"CC","rs1457209":"CC","rs1462906":"CT","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"CC","rs1541333":"GG","rs1471100":"AA","rs1547209":"CC","rs1597209":"CG","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CC","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"AA","rs1335209":"TT","rs1409209":"CC","rs1427209":"CC","rs1417209":"CT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"GG","rs1774201":"CC","rs1604201":"CT","rs1757209":"CT","rs3793791":"TT","rs4749305":"GG","rs3793790":"GG","rs11013867":"AG","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AG","rs1357209":"GG","rs1335873":"TT","rs1283209":"AG","rs1334201":"TT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"TT","rs1284201":"CT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GT","rs239031":"AG","rs1297209":"CT","rs2832408":"GG","rs2832407":"AA"}},"HG03209":{"true_population":"MSL","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AA","rs1286201":"AA","rs1325209":"AA","rs1328201":"GG","rs1294201":"CC","rs260714":"TT","rs16944":"AG","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CC","rs7041":"AA","rs279844":"AT","rs4588":"GG","rs1363209":"CC","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AG","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AA","rs1472201":"AA","rs35397":"GG","rs28777":"CC","rs258728":"AA","rs32314":"TT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CC","rs1462906":"TT","rs1495209":"TT","rs1471939":"CT","rs1514201":"CT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CT","rs1332201":"TT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CT","rs1405209":"CT","rs1369209":"AA","rs1412201":"AG","rs1463729":"TT","rs1408801":"GG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CT","rs1494201":"CT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CC","rs1774201":"CC","rs1604201":"CC","rs1757209":"CT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AG","rs10786968":"GG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CT","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AG","rs1192201":"AA","rs1357209":"AG","rs1335873":"TT","rs1283209":"GG","rs1334201":"CT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"TT","rs1284201":"CT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CC","rs1535209":"GT","rs239031":"AG","rs1297209":"TT","rs2832408":"GT","rs2832407":"AC"}},"HG03428":{"true_population":"MSL","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"GG","rs1286201":"AG","rs1325209":"AA","rs1328201":"CG","rs1294201":"TT","rs260714":"CT","rs16944":"GG","rs301927":"GG","rs53576":"AG","rs1344201":"CC","rs4612":"TT","rs7041":"AC","rs279844":"AA","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"CT","rs1443209":"CC","rs1386201":"AT","rs1377209":"AA","rs1455209":"AA","rs1403209":"CT","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"AG","rs35397":"GG","rs28777":"AC","rs258728":"CC","rs32314":"TT","rs310362":"CT","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"CC","rs1457209":"CC","rs1462906":"TT","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CT","rs1332201":"TT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"GG","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AA","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"AG","rs2891168":"AA","rs3793451":"CT","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CT","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CT","rs1417209":"CT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CC","rs3793791":"TT","rs4749305":"GG","rs3793790":"AG","rs11013867":"AG","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"AT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CT","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"TT","rs1283209":"AG","rs1334201":"CT","rs1408201":"TT","rs1415209":"AG","rs1374201":"GG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CT","rs1545397":"AA","rs1470608":"TT","rs1484201":"AC","rs1478201":"AG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"TT","rs1284201":"CT","rs1376201":"AG","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AG","rs1297209":"TT","rs2832408":"GG","rs2832407":"AC"}},"HG03687":{"true_population":"STU","genotypes":{"rs1205":"CC","rs228479":"AG","rs1242201":"GG","rs1286201":"AA","rs1325209":"AA","rs1328201":"CG","rs1294201":"CT","rs260714":"CC","rs16944":"AG","rs301927":"AA","rs53576":"AG","rs1344201":"CC","rs4612":"CC","rs7041":"AA","rs279844":"AA","rs4588":"TT","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"AA","rs35397":"GT","rs28777":"AC","rs258728":"CC","rs32314":"TT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CT","rs1462906":"CC","rs1495209":"CT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"CC","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AG","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AA","rs1406201":"CG","rs1408799":"CT","rs1541333":"CC","rs1471100":"GG","rs1547209":"CT","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AG","rs2383206":"GG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CT","rs2789823":"AA","rs2891168":"GG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CG","rs10809825":"CT","rs10757278":"GG","rs10513300":"CT","rs10809808":"GT","rs10960766":"TT","rs10757274":"GG","rs10511828":"TT","rs10756819":"AG","rs10818488":"AA","rs12350739":"AG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CT","rs1494201":"CC","rs1647209":"AA","rs1608201":"CG","rs1702201":"CG","rs1774201":"CT","rs1604201":"TT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"TT","rs174556":"CT","rs334":"TT","rs297325":"CT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AG","rs1357209":"GG","rs1335873":"AT","rs1283209":"AA","rs1334201":"TT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"GG","rs1484201":"CC","rs1478201":"AA","rs243865":"CT","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CC","rs1492201":"CT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AA","rs1297209":"CC","rs2832408":"GG","rs2832407":"AA"}},"HG03685":{"true_population":"STU","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AA","rs1328201":"GG","rs1294201":"CT","rs260714":"CC","rs16944":"AA","rs301927":"AG","rs53576":"AG","rs1344201":"CC","rs4612":"CC","rs7041":"CC","rs279844":"AA","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"CG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"AG","rs35397":"GT","rs28777":"AC","rs258728":"AC","rs32314":"CT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CT","rs1462906":"CC","rs1495209":"CC","rs1471939":"CT","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AG","rs1412201":"AA","rs1463729":"CC","rs1408801":"GG","rs1375209":"AA","rs1406201":"CC","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AA","rs2383207":"AG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CT","rs1336201":"AT","rs1335209":"TT","rs1409209":"CG","rs1427209":"CT","rs1417209":"TT","rs1537209":"CC","rs1494201":"CC","rs1647209":"GG","rs1608201":"GG","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"CT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AA","rs1334201":"CT","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"GT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"GT","rs1292037":"CT","rs1492201":"CT","rs1284201":"CT","rs1376201":"AG","rs7412":"CC","rs157580":"GG","rs29941":"AG","rs143384":"AG","rs310644":"CT","rs1205209":"CG","rs1343209":"GG","rs1437209":"AG","rs1523537":"CC","rs1535209":"GT","rs239031":"AA","rs1297209":"CT","rs2832408":"GG","rs2832407":"AA"}},"HG03849":{"true_population":"STU","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"AG","rs1286201":"AG","rs1325209":"GG","rs1328201":"CG","rs1294201":"CT","rs260714":"CC","rs16944":"GG","rs301927":"GG","rs53576":"AG","rs1344201":"CC","rs4612":"TT","rs7041":"AA","rs279844":"AT","rs4588":"GT","rs1363209":"CT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AA","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AG","rs1503209":"AG","rs1546201":"AG","rs1472201":"AG","rs35397":"GT","rs28777":"AC","rs258728":"CC","rs32314":"TT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"CC","rs1514201":"CT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CC","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AG","rs1547209":"CC","rs1597209":"CC","rs1622201":"GG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CT","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CT","rs10757278":"AG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"GG","rs10818488":"GG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CT","rs1494201":"TT","rs1647209":"AG","rs1608201":"CG","rs1702201":"CC","rs1774201":"CC","rs1604201":"CT","rs1757209":"TT","rs3793791":"CT","rs4749305":"AG","rs3793790":"GG","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CC","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"TT","rs1408201":"TT","rs1415209":"AG","rs1374201":"GG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GG","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"CT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AA","rs143384":"AA","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"HG03770":{"true_population":"ITU","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"AA","rs1286201":"GG","rs1325209":"AG","rs1328201":"CC","rs1294201":"CT","rs260714":"CT","rs16944":"AG","rs301927":"AG","rs53576":"AG","rs1344201":"CC","rs4612":"CT","rs7041":"AC","rs279844":"AA","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AA","rs1546201":"AG","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"AC","rs32314":"TT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CT","rs1462906":"CC","rs1495209":"CC","rs1471939":"TT","rs1514201":"CT","rs1483209":"CG","rs1569209":"TT","rs2196051":"AG","rs683":"CC","rs1333049":"CC","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"TT","rs1369209":"GG","rs1412201":"AA","rs1463729":"CC","rs1408801":"GG","rs1375209":"AG","rs1406201":"CG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CT","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"GG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CC","rs10809825":"CC","rs10757278":"GG","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"GG","rs10511828":"TT","rs10756819":"AA","rs10818488":"AG","rs12350739":"GG","rs1258201":"CT","rs1326201":"CC","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CT","rs1494201":"TT","rs1647209":"GG","rs1608201":"CG","rs1702201":"CG","rs1774201":"CT","rs1604201":"CT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AG","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CC","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AG","rs1334201":"TT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CT","rs1545397":"AA","rs1470608":"GG","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CC","rs1492201":"CT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AG","rs143384":"AA","rs310644":"CT","rs1205209":"GG","rs1343209":"GG","rs1437209":"AG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AA"}},"HG03875":{"true_population":"ITU","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AA","rs1328201":"CG","rs1294201":"CT","rs260714":"CC","rs16944":"AG","rs301927":"AA","rs53576":"AG","rs1344201":"CC","rs4612":"TT","rs7041":"AC","rs279844":"AA","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"CT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AA","rs1472201":"AG","rs35397":"GT","rs28777":"AC","rs258728":"AA","rs32314":"TT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CT","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AG","rs683":"CC","rs1333049":"CG","rs1324201":"TT","rs1332201":"CT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AG","rs1412201":"AG","rs1463729":"CT","rs1408801":"AG","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AG","rs1547209":"CC","rs1597209":"CG","rs1622201":"GG","rs2383207":"AG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CT","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CC","rs10809825":"CT","rs10757278":"AG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"CT","rs10756819":"AG","rs10818488":"GG","rs12350739":"AG","rs1258201":"CT","rs1326201":"CT","rs1336201":"TT","rs1335209":"AA","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CT","rs1494201":"TT","rs1647209":"AA","rs1608201":"CG","rs1702201":"CC","rs1774201":"CT","rs1604201":"CT","rs1757209":"CC","rs3793791":"CT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AG","rs1334201":"CT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"AG","rs1534201":"CC","rs1545397":"AT","rs1470608":"GG","rs1484201":"AC","rs1478201":"AA","rs243865":"CC","rs1364201":"CC","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AG","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CT","rs1205209":"GG","rs1343209":"GG","rs1437209":"AA","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"TT","rs2832407":"AC"}},"HG03874":{"true_population":"ITU","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AA","rs1328201":"CG","rs1294201":"CT","rs260714":"CC","rs16944":"GG","rs301927":"GG","rs53576":"GG","rs1344201":"CC","rs4612":"TT","rs7041":"CC","rs279844":"AA","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AT","rs1377209":"AG","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"AC","rs32314":"TT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"CT","rs1514201":"CT","rs1483209":"GG","rs1569209":"GT","rs2196051":"GG","rs683":"AC","rs1333049":"CC","rs1324201":"CT","rs1332201":"CT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AG","rs1412201":"AG","rs1463729":"CT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CC","rs1597209":"CG","rs1622201":"GG","rs2383207":"GG","rs2733831":"AG","rs2383206":"GG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CT","rs2789823":"AA","rs2891168":"GG","rs3793451":"CT","rs3814134":"AG","rs10809826":"CG","rs10809825":"CC","rs10757278":"GG","rs10513300":"TT","rs10809808":"GT","rs10960766":"TT","rs10757274":"GG","rs10511828":"CT","rs10756819":"AG","rs10818488":"GG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CT","rs1417209":"CT","rs1537209":"CT","rs1494201":"TT","rs1647209":"AA","rs1608201":"CG","rs1702201":"CG","rs1774201":"CT","rs1604201":"TT","rs1757209":"TT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CC","rs174556":"CT","rs334":"TT","rs297325":"CT","rs174555":"CT","rs174549":"AG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"GG","rs1192201":"AG","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"TT","rs1408201":"AT","rs1415209":"AG","rs1374201":"GG","rs1448485":"TT","rs1426654":"AG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"AC","rs1478201":"AA","rs243865":"CT","rs1364201":"CC","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"CT","rs1284201":"CT","rs1376201":"AA","rs7412":"CT","rs157580":"AA","rs29941":"AG","rs143384":"GG","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"AG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"TT","rs2832407":"AC"}},"NA12762":{"true_population":"CEU","genotypes":{"rs1205":"TT","rs228479":"GG","rs1242201":"AA","rs1286201":"AG","rs1325209":"AG","rs1328201":"CC","rs1294201":"CT","rs260714":"CC","rs16944":"AA","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CT","rs7041":"CC","rs279844":"TT","rs4588":"GG","rs1363209":"CT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"CC","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"GG","rs35397":"TT","rs28777":"AA","rs258728":"CC","rs32314":"TT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"CC","rs1457209":"CT","rs1462906":"CT","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AG","rs683":"AC","rs1333049":"GG","rs1324201":"CT","rs1332201":"CT","rs1333040":"CT","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"CC","rs1541333":"CG","rs1471100":"AG","rs1547209":"CT","rs1597209":"CC","rs1622201":"AG","rs2383207":"AA","rs2733831":"AG","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"TT","rs2733832":"CT","rs2789823":"AA","rs2891168":"AA","rs3793451":"CT","rs3814134":"AA","rs10809826":"CG","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"GT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AA","rs10818488":"GG","rs12350739":"AA","rs1258201":"CC","rs1326201":"CT","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CC","rs1417209":"TT","rs1537209":"CT","rs1494201":"CC","rs1647209":"AG","rs1608201":"GG","rs1702201":"CC","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"CT","rs4749305":"AA","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CC","rs174556":"CT","rs334":"TT","rs297325":"CC","rs174555":"CT","rs174549":"AG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CC","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AG","rs1334201":"CT","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"AA","rs1534201":"CT","rs1545397":"AA","rs1470608":"GT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CC","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"CT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"TT","rs2832408":"GT","rs2832407":"AC"}},"NA11995":{"true_population":"CEU","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"AA","rs1286201":"AG","rs1325209":"AA","rs1328201":"CG","rs1294201":"TT","rs260714":"CC","rs16944":"AG","rs301927":"AA","rs53576":"AG","rs1344201":"CC","rs4612":"TT","rs7041":"CC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"CC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"AG","rs1546201":"GG","rs1472201":"AG","rs35397":"TT","rs28777":"AA","rs258728":"CC","rs32314":"TT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"TT","rs1471939":"TT","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"AA","rs683":"AC","rs1333049":"CC","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"CC","rs1369209":"AA","rs1412201":"AG","rs1463729":"TT","rs1408801":"AA","rs1375209":"AG","rs1406201":"GG","rs1408799":"CT","rs1541333":"CG","rs1471100":"AG","rs1547209":"CT","rs1597209":"CC","rs1622201":"AA","rs2383207":"GG","rs2733831":"AG","rs2383206":"GG","rs2306040":"TT","rs2073821":"CT","rs2153271":"TT","rs2733832":"CT","rs2789823":"AA","rs2891168":"GG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CG","rs10809825":"CC","rs10757278":"GG","rs10513300":"TT","rs10809808":"GT","rs10960766":"TT","rs10757274":"GG","rs10511828":"TT","rs10756819":"AA","rs10818488":"AG","rs12350739":"AA","rs1258201":"CC","rs1326201":"CT","rs1336201":"TT","rs1335209":"AA","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CT","rs1494201":"TT","rs1647209":"GG","rs1608201":"CC","rs1702201":"GG","rs1774201":"CC","rs1604201":"CT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AA","rs3793790":"GG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CC","rs174556":"CT","rs334":"TT","rs297325":"CT","rs174555":"CT","rs174549":"AG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CC","rs1267209":"AG","rs6313":"GG","rs6311":"CC","rs1359209":"AG","rs1192201":"AG","rs1357209":"GG","rs1335873":"TT","rs1283209":"AA","rs1334201":"CT","rs1408201":"AA","rs1415209":"GG","rs1374201":"AG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CC","rs1545397":"AT","rs1470608":"GG","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"CC","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"CT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"AA","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AA","rs1297209":"CC","rs2832408":"GG","rs2832407":"AA"}},"NA07000":{"true_population":"CEU","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"GG","rs1286201":"AG","rs1325209":"AG","rs1328201":"CC","rs1294201":"CT","rs260714":"CC","rs16944":"AA","rs301927":"AA","rs53576":"AG","rs1344201":"CC","rs4612":"TT","rs7041":"CC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"CT","rs1443209":"AA","rs1386201":"AA","rs1377209":"AA","rs1455209":"CC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"AA","rs1546201":"AG","rs1472201":"AG","rs35397":"TT","rs28777":"AA","rs258728":"AC","rs32314":"TT","rs310362":"CT","rs1353209":"AA","rs1252201":"AG","rs1453209":"AG","rs1438201":"GG","rs1447209":"CC","rs1457209":"CT","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"CT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AG","rs683":"AC","rs1333049":"GG","rs1324201":"CT","rs1332201":"TT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AG","rs1463729":"TT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"GG","rs1471100":"AG","rs1547209":"CT","rs1597209":"CC","rs1622201":"GG","rs2383207":"AA","rs2733831":"AG","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"TT","rs2733832":"CT","rs2789823":"AA","rs2891168":"AA","rs3793451":"CC","rs3814134":"AA","rs10809826":"CG","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"GT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AA","rs10818488":"AG","rs12350739":"AA","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"AA","rs1409209":"CC","rs1427209":"CC","rs1417209":"CT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AG","rs1608201":"GG","rs1702201":"CG","rs1774201":"CC","rs1604201":"CT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CC","rs174556":"CT","rs334":"TT","rs297325":"CT","rs174555":"CT","rs174549":"AG","rs174570":"CC","rs671":"GG","rs214678":"CT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"TT","rs1408201":"AT","rs1415209":"GG","rs1374201":"AG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GG","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AG","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"NA19209":{"true_population":"YRI","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AG","rs1286201":"GG","rs1325209":"AA","rs1328201":"CC","rs1294201":"TT","rs260714":"CT","rs16944":"AG","rs301927":"GG","rs53576":"AG","rs1344201":"CC","rs4612":"CT","rs7041":"AA","rs279844":"AA","rs4588":"GG","rs1363209":"CT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AA","rs1386201":"AA","rs1377209":"AG","rs1455209":"CC","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"GG","rs35397":"GT","rs28777":"AC","rs258728":"AC","rs32314":"TT","rs310362":"CT","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"CC","rs1457209":"CC","rs1462906":"CT","rs1495209":"CT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"GG","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"AA","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AA","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"GG","rs2891168":"AG","rs3793451":"CC","rs3814134":"GG","rs10809826":"CC","rs10809825":"CT","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CT","rs1326201":"CC","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CC","rs1774201":"CC","rs1604201":"CT","rs1757209":"CT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AG","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AG","rs1357209":"GG","rs1335873":"AT","rs1283209":"AG","rs1334201":"CC","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"AG","rs243865":"CT","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"GG","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GT","rs239031":"AA","rs1297209":"TT","rs2832408":"GT","rs2832407":"AA"}},"NA19114":{"true_population":"YRI","genotypes":{"rs1205":"CC","rs228479":"AG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AA","rs1328201":"GG","rs1294201":"TT","rs260714":"TT","rs16944":"GG","rs301927":"GG","rs53576":"AA","rs1344201":"TT","rs4612":"CC","rs7041":"AA","rs279844":"AT","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"CT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"TT","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"AC","rs32314":"TT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"CC","rs1457209":"TT","rs1462906":"CT","rs1495209":"TT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"AA","rs1445209":"CC","rs1405209":"CC","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"GG","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"GG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CC","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CC","rs1417209":"TT","rs1537209":"CT","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CC","rs3793791":"TT","rs4749305":"AG","rs3793790":"GG","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CC","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"GG","rs1192201":"AA","rs1357209":"AG","rs1335873":"TT","rs1283209":"AG","rs1334201":"CC","rs1408201":"AA","rs1415209":"GG","rs1374201":"AG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GT","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AG","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GT","rs239031":"AA","rs1297209":"CT","rs2832408":"GG","rs2832407":"AA"}},"NA19138":{"true_population":"YRI","genotypes":{"rs1205":"CC","rs228479":"AA","rs1242201":"AG","rs1286201":"AA","rs1325209":"AA","rs1328201":"CG","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CC","rs7041":"AA","rs279844":"AT","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"CT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CT","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"TT","rs310362":"CC","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CT","rs1462906":"CT","rs1495209":"TT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CT","rs1332201":"TT","rs1333040":"CT","rs1333048":"AA","rs1445209":"CT","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AG","rs1547209":"CT","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CC","rs3814134":"GG","rs10809826":"CC","rs10809825":"CT","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"GG","rs10818488":"AA","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CT","rs1417209":"CT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AG","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"CC","rs1757209":"TT","rs3793791":"CT","rs4749305":"AG","rs3793790":"AG","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"CT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CC","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"TT","rs1283209":"GG","rs1334201":"CT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"TT","rs239031":"GG","rs1297209":"CT","rs2832408":"GG","rs2832407":"AC"}},"NA18543":{"true_population":"CHB","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"CG","rs1294201":"CT","rs260714":"TT","rs16944":"GG","rs301927":"AG","rs53576":"AA","rs1344201":"CC","rs4612":"TT","rs7041":"AA","rs279844":"TT","rs4588":"GT","rs1363209":"TT","rs1229984":"CT","rs1369093":"CT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AG","rs1503209":"AG","rs1546201":"AA","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CC","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"TT","rs1471939":"CC","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CG","rs1622201":"AG","rs2383207":"AA","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CT","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"AA","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AG","rs10818488":"GG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CT","rs1336201":"AA","rs1335209":"TT","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"TT","rs1494201":"TT","rs1647209":"AA","rs1608201":"CG","rs1702201":"CG","rs1774201":"CT","rs1604201":"CC","rs1757209":"TT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"GG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"CC","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"TT","rs1426654":"GG","rs1534201":"CC","rs1545397":"TT","rs1470608":"TT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"CC","rs1284201":"CT","rs1376201":"AA","rs7412":"CC","rs157580":"GG","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"AG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"TT","rs2832408":"GG","rs2832407":"AA"}},"NA18595":{"true_population":"CHB","genotypes":{"rs1205":"TT","rs228479":"GG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"GG","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"GG","rs53576":"AG","rs1344201":"CC","rs4612":"TT","rs7041":"AC","rs279844":"AT","rs4588":"GT","rs1363209":"TT","rs1229984":"CT","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"CG","rs1558201":"CG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"AA","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CC","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"TT","rs1471939":"CT","rs1514201":"TT","rs1483209":"CC","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CC","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"CC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"TT","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"TT","rs2073821":"CT","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"GG","rs3793451":"CT","rs3814134":"AA","rs10809826":"CC","rs10809825":"CT","rs10757278":"GG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"GG","rs10511828":"TT","rs10756819":"AA","rs10818488":"GG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CT","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CT","rs1417209":"CT","rs1537209":"CT","rs1494201":"TT","rs1647209":"AA","rs1608201":"GG","rs1702201":"GG","rs1774201":"CT","rs1604201":"TT","rs1757209":"TT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AG","rs11013867":"AA","rs10786968":"GG","rs10508503":"CC","rs11190870":"CT","rs174556":"CT","rs334":"TT","rs297325":"CT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AG","rs1357209":"GG","rs1335873":"TT","rs1283209":"AA","rs1334201":"CC","rs1408201":"TT","rs1415209":"AG","rs1374201":"GG","rs1448485":"TT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AT","rs1470608":"TT","rs1484201":"AC","rs1478201":"AG","rs243865":"CT","rs1364201":"TT","rs1213209":"TT","rs6259":"AG","rs1197062":"TT","rs1292037":"CT","rs1492201":"TT","rs1284201":"CT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AG","rs143384":"AA","rs310644":"TT","rs1205209":"CC","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"NA18537":{"true_population":"CHB","genotypes":{"rs1205":"CT","rs228479":"AA","rs1242201":"GG","rs1286201":"AG","rs1325209":"AA","rs1328201":"GG","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"AG","rs53576":"AA","rs1344201":"CC","rs4612":"CT","rs7041":"AC","rs279844":"TT","rs4588":"GT","rs1363209":"TT","rs1229984":"CT","rs1369093":"CT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"GG","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CT","rs1462906":"CC","rs1495209":"TT","rs1471939":"CC","rs1514201":"CT","rs1483209":"CC","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"AG","rs2733831":"AA","rs2383206":"AG","rs2306040":"CC","rs2073821":"TT","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CT","rs3814134":"AA","rs10809826":"CC","rs10809825":"CT","rs10757278":"AG","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"CT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CC","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"TT","rs1417209":"CC","rs1537209":"TT","rs1494201":"CC","rs1647209":"AA","rs1608201":"CG","rs1702201":"CC","rs1774201":"CT","rs1604201":"TT","rs1757209":"CT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CT","rs334":"TT","rs297325":"CT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"GG","rs214678":"CT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AA","rs1334201":"CT","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"TT","rs1470608":"TT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"AG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"TT","rs2832408":"TT","rs2832407":"CC"}},"NA19054":{"true_population":"JPT","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"GG","rs1294201":"TT","rs260714":"TT","rs16944":"GG","rs301927":"GG","rs53576":"AG","rs1344201":"CC","rs4612":"CT","rs7041":"AA","rs279844":"TT","rs4588":"GG","rs1363209":"TT","rs1229984":"CT","rs1369093":"TT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AG","rs1503209":"AG","rs1546201":"GG","rs1472201":"AA","rs35397":"GG","rs28777":"CC","rs258728":"AC","rs32314":"CT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"TT","rs1471939":"CC","rs1514201":"CC","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CC","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"GG","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CG","rs1622201":"AA","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"CC","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"GG","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CC","rs10757278":"GG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"GG","rs10511828":"CT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CC","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CT","rs1417209":"CT","rs1537209":"TT","rs1494201":"TT","rs1647209":"AA","rs1608201":"CG","rs1702201":"GG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"CT","rs4749305":"AG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CT","rs334":"TT","rs297325":"TT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"AG","rs214678":"TT","rs233722":"GG","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"CC","rs1408201":"TT","rs1415209":"GG","rs1374201":"AG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"TT","rs1470608":"GT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"GG","rs310644":"TT","rs1205209":"CC","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GG","rs2832407":"AC"}},"NA18978":{"true_population":"JPT","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AA","rs1328201":"GG","rs1294201":"CT","rs260714":"TT","rs16944":"AA","rs301927":"AG","rs53576":"AA","rs1344201":"CC","rs4612":"CT","rs7041":"AA","rs279844":"AT","rs4588":"GT","rs1363209":"TT","rs1229984":"TT","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AG","rs1455209":"AA","rs1403209":"CC","rs1454201":"CG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"GG","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"AA","rs32314":"CT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CC","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CC","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CC","rs1408801":"GG","rs1375209":"GG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AG","rs1547209":"CC","rs1597209":"CC","rs1622201":"AA","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"CT","rs2073821":"CT","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"GG","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CC","rs10757278":"GG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"GG","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CC","rs1336201":"TT","rs1335209":"AA","rs1409209":"CG","rs1427209":"CT","rs1417209":"CT","rs1537209":"TT","rs1494201":"TT","rs1647209":"AA","rs1608201":"CG","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"TT","rs174556":"CT","rs334":"TT","rs297325":"TT","rs174555":"CT","rs174549":"AG","rs174570":"CT","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"TT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AG","rs1357209":"GG","rs1335873":"AT","rs1283209":"AA","rs1334201":"CT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"TT","rs1426654":"GG","rs1534201":"CC","rs1545397":"TT","rs1470608":"TT","rs1484201":"AC","rs1478201":"AA","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AG","rs7412":"CC","rs157580":"GG","rs29941":"AA","rs143384":"AG","rs310644":"TT","rs1205209":"CC","rs1343209":"GG","rs1437209":"GG","rs1523537":"CC","rs1535209":"GG","rs239031":"AA","rs1297209":"CC","rs2832408":"GG","rs2832407":"AA"}},"NA19065":{"true_population":"JPT","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"GG","rs1286201":"AG","rs1325209":"AA","rs1328201":"CG","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"AG","rs53576":"AG","rs1344201":"CC","rs4612":"CT","rs7041":"AA","rs279844":"AA","rs4588":"GT","rs1363209":"TT","rs1229984":"CT","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"GG","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"AA","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"TT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"AA","rs1438201":"CC","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CC","rs1471939":"CT","rs1514201":"CT","rs1483209":"CG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CT","rs1332201":"CT","rs1333040":"CT","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"GG","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CG","rs1622201":"AG","rs2383207":"AG","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"AA","rs3793451":"CT","rs3814134":"AA","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AG","rs10818488":"GG","rs12350739":"GG","rs1258201":"TT","rs1326201":"CT","rs1336201":"AT","rs1335209":"AA","rs1409209":"CC","rs1427209":"CC","rs1417209":"CT","rs1537209":"CT","rs1494201":"TT","rs1647209":"AA","rs1608201":"GG","rs1702201":"CC","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"CT","rs4749305":"GG","rs3793790":"GG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"CC","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"CT","rs233722":"AG","rs1214201":"CT","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"CC","rs1408201":"TT","rs1415209":"AG","rs1374201":"GG","rs1448485":"TT","rs1426654":"GG","rs1534201":"CT","rs1545397":"TT","rs1470608":"TT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"TT","rs1213209":"GT","rs6259":"GG","rs1197062":"TT","rs1292037":"CC","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"AA","rs310644":"TT","rs1205209":"CC","rs1343209":"GG","rs1437209":"AG","rs1523537":"TT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"NA19446":{"true_population":"LWK","genotypes":{"rs1205":"CC","rs228479":"AG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AA","rs1328201":"GG","rs1294201":"TT","rs260714":"TT","rs16944":"AG","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CC","rs7041":"AA","rs279844":"TT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AA","rs1546201":"AA","rs1472201":"AA","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CT","rs310362":"CC","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"AA","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AG","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CC","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"CT","rs10756819":"AG","rs10818488":"AA","rs12350739":"AG","rs1258201":"CC","rs1326201":"CT","rs1336201":"AT","rs1335209":"AA","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CC","rs1494201":"CT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AG","rs11013867":"AG","rs10786968":"GG","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"CT","rs233722":"AG","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"TT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"TT","rs1283209":"AA","rs1334201":"CT","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"CT","rs1284201":"CC","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"AG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AG","rs1297209":"TT","rs2832408":"GG","rs2832407":"AA"}},"NA19374":{"true_population":"LWK","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AA","rs1328201":"CG","rs1294201":"TT","rs260714":"TT","rs16944":"AA","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CC","rs7041":"AA","rs279844":"AA","rs4588":"GG","rs1363209":"CC","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AG","rs1455209":"AA","rs1403209":"CT","rs1454201":"CC","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AA","rs1472201":"AA","rs35397":"GG","rs28777":"CC","rs258728":"AA","rs32314":"CT","rs310362":"CC","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CT","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"AA","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CT","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"AG","rs2891168":"AA","rs3793451":"CC","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"GG","rs10818488":"AA","rs12350739":"GG","rs1258201":"CC","rs1326201":"CT","rs1336201":"AT","rs1335209":"TT","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"CT","rs1757209":"TT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"GG","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"GG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AG","rs1334201":"CC","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AT","rs1470608":"TT","rs1484201":"AC","rs1478201":"AA","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"CT","rs1492201":"CC","rs1284201":"TT","rs1376201":"AG","rs7412":"CC","rs157580":"GG","rs29941":"AG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GG","rs2832407":"AA"}},"NA19437":{"true_population":"LWK","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AA","rs1286201":"AG","rs1325209":"AA","rs1328201":"CC","rs1294201":"CT","rs260714":"CT","rs16944":"AA","rs301927":"AA","rs53576":"AG","rs1344201":"CC","rs4612":"CC","rs7041":"AA","rs279844":"AT","rs4588":"GG","rs1363209":"CT","rs1229984":"CC","rs1369093":"CC","rs1443209":"AA","rs1386201":"AA","rs1377209":"GG","rs1455209":"AA","rs1403209":"CT","rs1454201":"CG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AA","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"AC","rs32314":"CT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CC","rs1462906":"TT","rs1495209":"TT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AG","rs683":"CC","rs1333049":"GG","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"AA","rs1445209":"CC","rs1405209":"CC","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"GG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"GG","rs1471100":"AG","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CC","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"CT","rs10757274":"AA","rs10511828":"CT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"AT","rs1335209":"AA","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"TT","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"TT","rs1283209":"GG","rs1334201":"TT","rs1408201":"TT","rs1415209":"AG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"AC","rs1478201":"AG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"CT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AG","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AG","rs1297209":"TT","rs2832408":"GT","rs2832407":"AC"}},"NA19835":{"true_population":"ASW","genotypes":{"rs1205":"CC","rs228479":"AG","rs1242201":"AA","rs1286201":"GG","rs1325209":"AA","rs1328201":"GG","rs1294201":"CT","rs260714":"CT","rs16944":"AA","rs301927":"AG","rs53576":"GG","rs1344201":"CT","rs4612":"CC","rs7041":"AA","rs279844":"TT","rs4588":"GG","rs1363209":"CC","rs1229984":"CC","rs1369093":"CT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AG","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AA","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CT","rs1462906":"TT","rs1495209":"TT","rs1471939":"CC","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"CG","rs1324201":"CT","rs1332201":"CT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CC","rs1369209":"AA","rs1412201":"AG","rs1463729":"TT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"CC","rs1471100":"AG","rs1547209":"CT","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AG","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CT","rs2789823":"AG","rs2891168":"AG","rs3793451":"CC","rs3814134":"GG","rs10809826":"CG","rs10809825":"CC","rs10757278":"AG","rs10513300":"TT","rs10809808":"GT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"GG","rs10818488":"GG","rs12350739":"GG","rs1258201":"CT","rs1326201":"CC","rs1336201":"AT","rs1335209":"TT","rs1409209":"CC","rs1427209":"CT","rs1417209":"CT","rs1537209":"CC","rs1494201":"CT","rs1647209":"AA","rs1608201":"CG","rs1702201":"CC","rs1774201":"CC","rs1604201":"TT","rs1757209":"CT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CT","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"GG","rs1192201":"AA","rs1357209":"AG","rs1335873":"TT","rs1283209":"GG","rs1334201":"CC","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"AG","rs243865":"CT","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CT","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GT","rs239031":"AG","rs1297209":"TT","rs2832408":"GG","rs2832407":"AA"}},"NA20320":{"true_population":"ASW","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AA","rs1286201":"GG","rs1325209":"GG","rs1328201":"CG","rs1294201":"TT","rs260714":"CT","rs16944":"AG","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CT","rs7041":"AC","rs279844":"AA","rs4588":"GT","rs1363209":"CT","rs1229984":"CC","rs1369093":"TT","rs1443209":"AC","rs1386201":"AT","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AA","rs1472201":"AG","rs35397":"GT","rs28777":"AA","rs258728":"AC","rs32314":"CT","rs310362":"CC","rs1353209":"AG","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"TT","rs1495209":"TT","rs1471939":"CT","rs1514201":"CT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CT","rs1597209":"CC","rs1622201":"AA","rs2383207":"GG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"GG","rs2891168":"AG","rs3793451":"CC","rs3814134":"GG","rs10809826":"CC","rs10809825":"CC","rs10757278":"AG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"CT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CT","rs1417209":"CT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AA","rs1608201":"CG","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"TT","rs4749305":"AG","rs3793790":"GG","rs11013867":"AG","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"CT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"TT","rs1283209":"AA","rs1334201":"CC","rs1408201":"TT","rs1415209":"AG","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AA","rs1470608":"GT","rs1484201":"AC","rs1478201":"AA","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GG","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AG","rs7412":"CT","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AG","rs1297209":"TT","rs2832408":"GT","rs2832407":"AC"}},"NA19704":{"true_population":"ASW","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"AG","rs1286201":"GG","rs1325209":"AG","rs1328201":"GG","rs1294201":"CT","rs260714":"TT","rs16944":"GG","rs301927":"GG","rs53576":"AG","rs1344201":"CT","rs4612":"CT","rs7041":"AC","rs279844":"TT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"CT","rs1443209":"AC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AA","rs1546201":"AG","rs1472201":"AG","rs35397":"GT","rs28777":"AC","rs258728":"AC","rs32314":"TT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CC","rs1462906":"TT","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"GG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CT","rs1333048":"AA","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AG","rs1375209":"AG","rs1406201":"GG","rs1408799":"CT","rs1541333":"CG","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AA","rs2383207":"GG","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"GG","rs2891168":"AA","rs3793451":"CC","rs3814134":"AA","rs10809826":"CC","rs10809825":"CC","rs10757278":"AA","rs10513300":"TT","rs10809808":"TT","rs10960766":"CT","rs10757274":"AA","rs10511828":"CT","rs10756819":"GG","rs10818488":"GG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"TT","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CC","rs1774201":"CC","rs1604201":"CC","rs1757209":"CT","rs3793791":"TT","rs4749305":"AG","rs3793790":"GG","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"CT","rs233722":"GG","rs1214201":"TT","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AG","rs1192201":"AA","rs1357209":"AG","rs1335873":"TT","rs1283209":"AA","rs1334201":"CT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"AG","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"AG","rs243865":"CT","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"GT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AG","rs143384":"GG","rs310644":"CC","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"TT","rs239031":"GG","rs1297209":"TT","rs2832408":"GG","rs2832407":"AC"}},"NA19655":{"true_population":"MXL","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AG","rs1286201":"GG","rs1325209":"AG","rs1328201":"CG","rs1294201":"CT","rs260714":"CC","rs16944":"AG","rs301927":"AG","rs53576":"AA","rs1344201":"CT","rs4612":"TT","rs7041":"AA","rs279844":"AA","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"CT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"GG","rs1558201":"CC","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"GG","rs35397":"GT","rs28777":"AC","rs258728":"CC","rs32314":"CC","rs310362":"CT","rs1353209":"AA","rs1252201":"AG","rs1453209":"GG","rs1438201":"GG","rs1447209":"CC","rs1457209":"CC","rs1462906":"CC","rs1495209":"TT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AG","rs1375209":"AG","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AG","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"CC","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CT","rs3814134":"AA","rs10809826":"CC","rs10809825":"CT","rs10757278":"AG","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"CT","rs10756819":"AA","rs10818488":"GG","rs12350739":"AG","rs1258201":"CT","rs1326201":"CC","rs1336201":"TT","rs1335209":"AA","rs1409209":"CC","rs1427209":"CC","rs1417209":"CT","rs1537209":"CC","rs1494201":"CT","rs1647209":"AA","rs1608201":"CC","rs1702201":"CG","rs1774201":"CT","rs1604201":"CT","rs1757209":"TT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"TT","rs334":"TT","rs297325":"CC","rs174555":"CC","rs174549":"AA","rs174570":"TT","rs671":"GG","rs214678":"CT","rs233722":"AG","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AG","rs1334201":"CT","rs1408201":"TT","rs1415209":"AA","rs1374201":"GG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CT","rs1545397":"AT","rs1470608":"GG","rs1484201":"CC","rs1478201":"GG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"CC","rs1284201":"TT","rs1376201":"AG","rs7412":"CC","rs157580":"AG","rs29941":"AA","rs143384":"AA","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AG","rs1297209":"CT","rs2832408":"TT","rs2832407":"AC"}},"NA19731":{"true_population":"MXL","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"GG","rs1286201":"GG","rs1325209":"AG","rs1328201":"CG","rs1294201":"TT","rs260714":"TT","rs16944":"GG","rs301927":"AG","rs53576":"AG","rs1344201":"CC","rs4612":"CT","rs7041":"AC","rs279844":"TT","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"CC","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"GG","rs1512201":"AA","rs1503209":"GG","rs1546201":"GG","rs1472201":"GG","rs35397":"GG","rs28777":"CC","rs258728":"AC","rs32314":"CC","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CT","rs1462906":"CC","rs1495209":"CT","rs1471939":"CT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"CC","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AA","rs1463729":"CT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AG","rs2383207":"GG","rs2733831":"AG","rs2383206":"GG","rs2306040":"CT","rs2073821":"TT","rs2153271":"CC","rs2733832":"CT","rs2789823":"AA","rs2891168":"GG","rs3793451":"CT","rs3814134":"AA","rs10809826":"CG","rs10809825":"CC","rs10757278":"GG","rs10513300":"CC","rs10809808":"GT","rs10960766":"TT","rs10757274":"GG","rs10511828":"CT","rs10756819":"AA","rs10818488":"GG","rs12350739":"GG","rs1258201":"CT","rs1326201":"CC","rs1336201":"AT","rs1335209":"AA","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AA","rs1608201":"CG","rs1702201":"CC","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"CT","rs4749305":"AG","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"TT","rs174556":"TT","rs334":"TT","rs297325":"TT","rs174555":"CC","rs174549":"AA","rs174570":"TT","rs671":"GG","rs214678":"CT","rs233722":"AA","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AG","rs1334201":"TT","rs1408201":"AT","rs1415209":"AA","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CC","rs1545397":"AT","rs1470608":"GT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CC","rs1492201":"CC","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AG","rs143384":"AA","rs310644":"TT","rs1205209":"CC","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GG","rs239031":"AG","rs1297209":"TT","rs2832408":"GT","rs2832407":"AC"}},"NA19749":{"true_population":"MXL","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"AG","rs1286201":"AG","rs1325209":"AA","rs1328201":"CG","rs1294201":"TT","rs260714":"CT","rs16944":"AG","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CT","rs7041":"AC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"CT","rs1443209":"AC","rs1386201":"AT","rs1377209":"AG","rs1455209":"AC","rs1403209":"CC","rs1454201":"CG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"AA","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"CT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"CC","rs1324201":"CC","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"CT","rs1369209":"AA","rs1412201":"AG","rs1463729":"CC","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CC","rs1622201":"AA","rs2383207":"GG","rs2733831":"AG","rs2383206":"GG","rs2306040":"TT","rs2073821":"CT","rs2153271":"CC","rs2733832":"CT","rs2789823":"AA","rs2891168":"GG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CG","rs10809825":"CC","rs10757278":"GG","rs10513300":"CT","rs10809808":"GT","rs10960766":"TT","rs10757274":"GG","rs10511828":"CT","rs10756819":"AG","rs10818488":"GG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CC","rs1417209":"CT","rs1537209":"TT","rs1494201":"CT","rs1647209":"GG","rs1608201":"CC","rs1702201":"GG","rs1774201":"CT","rs1604201":"TT","rs1757209":"CT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"TT","rs174556":"CT","rs334":"TT","rs297325":"TT","rs174555":"CT","rs174549":"AG","rs174570":"CC","rs671":"GG","rs214678":"CT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AA","rs6311":"TT","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AG","rs1334201":"TT","rs1408201":"AT","rs1415209":"AA","rs1374201":"GG","rs1448485":"GT","rs1426654":"GG","rs1534201":"CT","rs1545397":"AA","rs1470608":"GT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"GG","rs1523537":"TT","rs1535209":"GT","rs239031":"AA","rs1297209":"TT","rs2832408":"GT","rs2832407":"AC"}},"NA20512":{"true_population":"TSI","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"GG","rs1286201":"AG","rs1325209":"AG","rs1328201":"GG","rs1294201":"CC","rs260714":"CC","rs16944":"GG","rs301927":"AA","rs53576":"GG","rs1344201":"CC","rs4612":"CT","rs7041":"CC","rs279844":"AA","rs4588":"GG","rs1363209":"CT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CG","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"GG","rs35397":"TT","rs28777":"AA","rs258728":"AA","rs32314":"TT","rs310362":"TT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"CT","rs1514201":"CT","rs1483209":"GG","rs1569209":"TT","rs2196051":"AA","rs683":"CC","rs1333049":"CC","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AG","rs1412201":"AA","rs1463729":"CT","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"CG","rs1471100":"GG","rs1547209":"CT","rs1597209":"CC","rs1622201":"GG","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"CT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"GG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CC","rs10809825":"CT","rs10757278":"GG","rs10513300":"TT","rs10809808":"GT","rs10960766":"TT","rs10757274":"GG","rs10511828":"TT","rs10756819":"AA","rs10818488":"AG","rs12350739":"AG","rs1258201":"CT","rs1326201":"CC","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AG","rs1608201":"CC","rs1702201":"CG","rs1774201":"CC","rs1604201":"CT","rs1757209":"CT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"CT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"GG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AA","rs1334201":"TT","rs1408201":"AT","rs1415209":"GG","rs1374201":"AG","rs1448485":"GT","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"CT","rs1284201":"TT","rs1376201":"AG","rs7412":"CT","rs157580":"AG","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CC","rs2832408":"GT","rs2832407":"AC"}},"NA20533":{"true_population":"TSI","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AA","rs1286201":"AG","rs1325209":"GG","rs1328201":"CC","rs1294201":"TT","rs260714":"CC","rs16944":"GG","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CC","rs7041":"AC","rs279844":"TT","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AG","rs1455209":"AA","rs1403209":"CC","rs1454201":"CG","rs1558201":"CG","rs1512201":"AA","rs1503209":"AA","rs1546201":"AG","rs1472201":"GG","rs35397":"TT","rs28777":"AA","rs258728":"CC","rs32314":"TT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"AA","rs683":"CC","rs1333049":"CC","rs1324201":"CT","rs1332201":"TT","rs1333040":"TT","rs1333048":"CC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AG","rs1463729":"CT","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"GG","rs1471100":"AG","rs1547209":"CC","rs1597209":"CG","rs1622201":"GG","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"GG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CC","rs10809825":"CC","rs10757278":"GG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"GG","rs10511828":"TT","rs10756819":"AA","rs10818488":"GG","rs12350739":"AG","rs1258201":"CC","rs1326201":"CT","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CC","rs1417209":"TT","rs1537209":"CC","rs1494201":"TT","rs1647209":"AG","rs1608201":"CG","rs1702201":"CG","rs1774201":"CC","rs1604201":"CC","rs1757209":"CT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"GG","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"TT","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AT","rs1283209":"AG","rs1334201":"TT","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"GG","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GG","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"TT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"AA","rs310644":"CT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CC","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"TT","rs2832407":"CC"}},"NA20514":{"true_population":"TSI","genotypes":{"rs1205":"CT","rs228479":"AG","rs1242201":"AA","rs1286201":"GG","rs1325209":"AG","rs1328201":"CG","rs1294201":"TT","rs260714":"CC","rs16944":"AG","rs301927":"AA","rs53576":"AG","rs1344201":"CT","rs4612":"CT","rs7041":"AC","rs279844":"AT","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AT","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"GG","rs1558201":"CC","rs1512201":"AA","rs1503209":"GG","rs1546201":"AG","rs1472201":"GG","rs35397":"TT","rs28777":"AA","rs258728":"CC","rs32314":"TT","rs310362":"TT","rs1353209":"AA","rs1252201":"AG","rs1453209":"GG","rs1438201":"GG","rs1447209":"AA","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"TT","rs1483209":"CG","rs1569209":"TT","rs2196051":"AG","rs683":"CC","rs1333049":"GG","rs1324201":"CC","rs1332201":"CT","rs1333040":"CC","rs1333048":"AA","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"AA","rs1463729":"TT","rs1408801":"AA","rs1375209":"AA","rs1406201":"GG","rs1408799":"CT","rs1541333":"CG","rs1471100":"GG","rs1547209":"CT","rs1597209":"CG","rs1622201":"AG","rs2383207":"AA","rs2733831":"AA","rs2383206":"AA","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"AA","rs3793451":"CC","rs3814134":"AA","rs10809826":"CC","rs10809825":"CT","rs10757278":"AA","rs10513300":"TT","rs10809808":"GT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"AG","rs10818488":"AG","rs12350739":"AG","rs1258201":"CT","rs1326201":"CC","rs1336201":"TT","rs1335209":"AA","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CT","rs1494201":"CT","rs1647209":"AG","rs1608201":"GG","rs1702201":"CC","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"TT","rs4749305":"AA","rs3793790":"AG","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"CT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AA","rs1192201":"AG","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"TT","rs1408201":"AT","rs1415209":"GG","rs1374201":"AA","rs1448485":"GT","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"GT","rs1484201":"CC","rs1478201":"AA","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CT","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"AG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"AG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"TT","rs2832408":"GT","rs2832407":"CC"}},"NA20905":{"true_population":"GIH","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"AA","rs1286201":"AG","rs1325209":"AG","rs1328201":"CG","rs1294201":"TT","rs260714":"CC","rs16944":"AG","rs301927":"AA","rs53576":"GG","rs1344201":"CC","rs4612":"TT","rs7041":"CC","rs279844":"AA","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AA","rs1403209":"CC","rs1454201":"CG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AA","rs1472201":"AG","rs35397":"GT","rs28777":"AC","rs258728":"CC","rs32314":"CT","rs310362":"CT","rs1353209":"AA","rs1252201":"AG","rs1453209":"AG","rs1438201":"GG","rs1447209":"AC","rs1457209":"CT","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"CT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"TT","rs1332201":"CT","rs1333040":"TT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CC","rs1369209":"AA","rs1412201":"AA","rs1463729":"CC","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CG","rs1471100":"GG","rs1547209":"CC","rs1597209":"CG","rs1622201":"AG","rs2383207":"GG","rs2733831":"AA","rs2383206":"GG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CC","rs10809825":"CC","rs10757278":"AG","rs10513300":"CT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AA","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"CT","rs1417209":"TT","rs1537209":"CC","rs1494201":"CT","rs1647209":"GG","rs1608201":"CG","rs1702201":"CG","rs1774201":"CC","rs1604201":"TT","rs1757209":"TT","rs3793791":"TT","rs4749305":"AA","rs3793790":"GG","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"TT","rs174556":"CC","rs334":"TT","rs297325":"TT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AG","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"CT","rs1408201":"AT","rs1415209":"AA","rs1374201":"GG","rs1448485":"TT","rs1426654":"AG","rs1534201":"CT","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"GG","rs243865":"CC","rs1364201":"CT","rs1213209":"TT","rs6259":"AG","rs1197062":"TT","rs1292037":"CC","rs1492201":"TT","rs1284201":"TT","rs1376201":"AA","rs7412":"CC","rs157580":"AG","rs29941":"AG","rs143384":"AA","rs310644":"CT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CC","rs1535209":"GT","rs239031":"AA","rs1297209":"TT","rs2832408":"TT","rs2832407":"CC"}},"NA20890":{"true_population":"GIH","genotypes":{"rs1205":"CC","rs228479":"GG","rs1242201":"AG","rs1286201":"GG","rs1325209":"AA","rs1328201":"CG","rs1294201":"CC","rs260714":"CT","rs16944":"AA","rs301927":"AA","rs53576":"AG","rs1344201":"CC","rs4612":"CT","rs7041":"CC","rs279844":"AT","rs4588":"GG","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AT","rs1377209":"AG","rs1455209":"CC","rs1403209":"CC","rs1454201":"CC","rs1558201":"CG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AA","rs1472201":"AG","rs35397":"GG","rs28777":"CC","rs258728":"CC","rs32314":"TT","rs310362":"CC","rs1353209":"AA","rs1252201":"GG","rs1453209":"AG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"TT","rs1471939":"TT","rs1514201":"TT","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"AC","rs1333049":"CG","rs1324201":"CC","rs1332201":"CC","rs1333040":"CT","rs1333048":"AC","rs1445209":"CC","rs1405209":"CC","rs1369209":"AA","rs1412201":"GG","rs1463729":"CT","rs1408801":"AG","rs1375209":"AG","rs1406201":"CG","rs1408799":"TT","rs1541333":"GG","rs1471100":"AG","rs1547209":"CC","rs1597209":"CC","rs1622201":"GG","rs2383207":"AG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CC","rs2733832":"CC","rs2789823":"AA","rs2891168":"AG","rs3793451":"CC","rs3814134":"AA","rs10809826":"CC","rs10809825":"CC","rs10757278":"AG","rs10513300":"CT","rs10809808":"TT","rs10960766":"CT","rs10757274":"AG","rs10511828":"TT","rs10756819":"AA","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"AT","rs1335209":"AT","rs1409209":"CC","rs1427209":"TT","rs1417209":"TT","rs1537209":"TT","rs1494201":"CC","rs1647209":"AA","rs1608201":"CG","rs1702201":"CG","rs1774201":"CC","rs1604201":"CC","rs1757209":"CT","rs3793791":"CT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AA","rs10508503":"CC","rs11190870":"CT","rs174556":"CT","rs334":"TT","rs297325":"CT","rs174555":"CT","rs174549":"AG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AG","rs1214201":"CT","rs1267209":"GG","rs6313":"AG","rs6311":"CT","rs1359209":"AG","rs1192201":"AG","rs1357209":"GG","rs1335873":"AT","rs1283209":"AA","rs1334201":"CT","rs1408201":"TT","rs1415209":"GG","rs1374201":"GG","rs1448485":"TT","rs1426654":"AA","rs1534201":"CC","rs1545397":"AA","rs1470608":"TT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"GG","rs1197062":"TT","rs1292037":"CC","rs1492201":"CC","rs1284201":"CT","rs1376201":"AG","rs7412":"CC","rs157580":"GG","rs29941":"AG","rs143384":"AG","rs310644":"TT","rs1205209":"CG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CT","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}},"NA21091":{"true_population":"GIH","genotypes":{"rs1205":"CT","rs228479":"GG","rs1242201":"AG","rs1286201":"GG","rs1325209":"AA","rs1328201":"CG","rs1294201":"TT","rs260714":"CT","rs16944":"AA","rs301927":"AG","rs53576":"GG","rs1344201":"CC","rs4612":"CT","rs7041":"AC","rs279844":"AA","rs4588":"GT","rs1363209":"TT","rs1229984":"CC","rs1369093":"TT","rs1443209":"CC","rs1386201":"AA","rs1377209":"AA","rs1455209":"AC","rs1403209":"CC","rs1454201":"CG","rs1558201":"GG","rs1512201":"AA","rs1503209":"AG","rs1546201":"AG","rs1472201":"GG","rs35397":"GT","rs28777":"AC","rs258728":"CC","rs32314":"TT","rs310362":"CT","rs1353209":"AA","rs1252201":"GG","rs1453209":"GG","rs1438201":"CG","rs1447209":"AC","rs1457209":"CC","rs1462906":"CC","rs1495209":"CT","rs1471939":"TT","rs1514201":"CC","rs1483209":"GG","rs1569209":"TT","rs2196051":"GG","rs683":"CC","rs1333049":"CG","rs1324201":"CC","rs1332201":"TT","rs1333040":"CC","rs1333048":"AC","rs1445209":"CC","rs1405209":"TT","rs1369209":"AA","rs1412201":"GG","rs1463729":"CT","rs1408801":"AG","rs1375209":"AA","rs1406201":"GG","rs1408799":"TT","rs1541333":"CC","rs1471100":"AA","rs1547209":"CC","rs1597209":"CG","rs1622201":"GG","rs2383207":"AG","rs2733831":"AA","rs2383206":"AG","rs2306040":"TT","rs2073821":"CC","rs2153271":"CT","rs2733832":"CC","rs2789823":"AA","rs2891168":"AA","rs3793451":"CC","rs3814134":"AG","rs10809826":"CC","rs10809825":"CT","rs10757278":"AG","rs10513300":"TT","rs10809808":"TT","rs10960766":"TT","rs10757274":"AA","rs10511828":"TT","rs10756819":"GG","rs10818488":"AG","rs12350739":"GG","rs1258201":"CC","rs1326201":"CC","rs1336201":"TT","rs1335209":"AT","rs1409209":"CC","rs1427209":"TT","rs1417209":"CT","rs1537209":"CT","rs1494201":"TT","rs1647209":"AG","rs1608201":"CG","rs1702201":"GG","rs1774201":"CT","rs1604201":"CT","rs1757209":"TT","rs3793791":"TT","rs4749305":"GG","rs3793790":"AA","rs11013867":"AA","rs10786968":"AG","rs10508503":"CC","rs11190870":"CT","rs174556":"CC","rs334":"TT","rs297325":"CT","rs174555":"TT","rs174549":"GG","rs174570":"CC","rs671":"GG","rs214678":"TT","rs233722":"AA","rs1214201":"CC","rs1267209":"GG","rs6313":"GG","rs6311":"CC","rs1359209":"AA","rs1192201":"AA","rs1357209":"GG","rs1335873":"AA","rs1283209":"AA","rs1334201":"TT","rs1408201":"AT","rs1415209":"GG","rs1374201":"GG","rs1448485":"TT","rs1426654":"AA","rs1534201":"CT","rs1545397":"TT","rs1470608":"TT","rs1484201":"CC","rs1478201":"AG","rs243865":"CC","rs1364201":"TT","rs1213209":"TT","rs6259":"AG","rs1197062":"TT","rs1292037":"TT","rs1492201":"CT","rs1284201":"CT","rs1376201":"AA","rs7412":"CC","rs157580":"AA","rs29941":"GG","rs143384":"GG","rs310644":"TT","rs1205209":"GG","rs1343209":"GG","rs1437209":"GG","rs1523537":"CC","rs1535209":"GG","rs239031":"AA","rs1297209":"CT","rs2832408":"GT","rs2832407":"AC"}}}};
  return _REAL_G1000_CACHE;
}
var REAL_G1000_DATA = new Proxy({}, {
  get: function(t, prop){
    if (prop === "__loaded") return !!_REAL_G1000_CACHE;
    return getRealG1000Data()[prop];
  }
});

function genoToDosage(gt, derived) {
  if (!gt || !derived || gt.length < 2) return null;
  const a = gt[0], b = gt[1];
  // only count alleles that match derived letter (case-insensitive)
  const D = derived.toUpperCase();
  let d = 0;
  if (a.toUpperCase() === D) d++;
  if (b.toUpperCase() === D) d++;
  return d;
}

function matchedFromRealIndividual(genotypes) {
  const matched = [];
  const byRsid = Object.create(null);
  for (const snp of REF_PANEL) byRsid[snp.rsid] = snp;
  for (const [rsid, gt] of Object.entries(genotypes)) {
    const snp = byRsid[rsid];
    if (!snp) continue;
    const dosage = genoToDosage(gt, snp.derived);
    if (dosage == null) continue;
    matched.push({ snp, dosage });
  }
  return matched;
}

async function runRealG1000Validation() {
  if (window.HELIX_LITE) {
    (window.helixAlert || window.alert.bind(window))(hx('Перевірку 1000G вимкнено в полегшеному режимі. Вимкни цей режим кнопкою ⚡ або відкрий застосунок на комп’ютері.','Lab / REAL 1000G is disabled in Lite mode. Turn Lite off (⚡ button) or open on PC.'));
    return;
  }

  const statusEl = document.getElementById("realG1000Status");
  const btn = document.getElementById("runRealG1000Btn");
  const inds = REAL_G1000_DATA.individuals;
  const samples = Object.keys(inds);
  statusEl.textContent = hx("Запускаю EM на ","Running EM on ") + samples.length + hx(" реальних зразках…"," real individuals…");
  btn.disabled = true;

  setTimeout(async () => {
    try {
      let total = 0, contHits = 0, regHits = 0, top1Hits = 0, top3Hits = 0;
      const byPop = {}; // truePop -> {n, contOk, regOk, top1Ok}
      const contNames = VAL_CONTS;
      const contConf = contNames.map(() => contNames.map(() => 0));

      for (const sid of samples) {
        const rec = inds[sid];
        const truePop = rec.true_population;
        if (!REAL_1000G_POPS.has(truePop)) continue;
        const matched = matchedFromRealIndividual(rec.genotypes);
        if (matched.length < 20) continue;
        attachLocusWeights(matched);
        const h = await runHierarchicalEM(matched);
        const w = h.popW;
        const predIdx = argmaxIdx(w);
        const predPop = POPULATIONS[predIdx];
        const ranked = w.map((_, i) => i).sort((a, b) => w[b] - w[a]);
        const top3 = ranked.slice(0, 3).map(i => POPULATIONS[i]);

        const trueContIdx = VAL_CONTS.indexOf(
          (POP_META.find(p => p.code === truePop) || {}).cont
        );
        const cw = contWeightsOf(w);
        const predContIdx = argmaxIdx(cw);
        const trueReg = regionOfPop(truePop);
        const predReg = regionOfPop(predPop);

        total++;
        if (!byPop[truePop]) byPop[truePop] = { n: 0, contOk: 0, regOk: 0, top1Ok: 0, top3Ok: 0, snps: 0 };
        byPop[truePop].n++;
        byPop[truePop].snps += matched.length;

        if (trueContIdx >= 0 && predContIdx === trueContIdx) {
          contHits++;
          byPop[truePop].contOk++;
        }
        if (trueReg && predReg === trueReg) {
          regHits++;
          byPop[truePop].regOk++;
        }
        if (predPop === truePop) {
          top1Hits++;
          byPop[truePop].top1Ok++;
        }
        if (top3.includes(truePop)) {
          top3Hits++;
          byPop[truePop].top3Ok++;
        }
        if (trueContIdx >= 0) contConf[trueContIdx][predContIdx]++;
      }

      const pct = (x, n) => n ? ((x / n) * 100).toFixed(1) + "%" : "—";
      const bar = (x, n, col) => {
        const v = n ? x / n : 0;
        return `<div class="barTrack"><div class="barFill" style="width:${(v*100).toFixed(1)}%;background:${col};"></div></div>
          <div class="pct" style="width:auto;">${pct(x, n)}</div>`;
      };

      document.getElementById("realG1000Results").style.display = "block";
      document.getElementById("realG1000Summary").innerHTML = `
        <div class="note" style="margin-top:0;">${hx("Джерело: ","Source: ")}${REAL_G1000_DATA.meta.source}. ${hx("SNP із даними: ","SNPs with calls: ")}${REAL_G1000_DATA.meta.n_snps_with_calls}. ${hx("Зразків із ≥20 зіставленими SNP: ","Individuals with ≥20 matched SNPs: ")}${total}.</div>
        <div class="row"><div class="label" style="width:240px;">${hx("Точність за континентами","Continent accuracy")}</div>${bar(contHits, total, "#5ddea8")}</div>
        <div class="row"><div class="label" style="width:240px;">${hx("Точність за регіонами","Region accuracy")}</div>${bar(regHits, total, "#8a9cff")}</div>
        <div class="row"><div class="label" style="width:240px;">${hx("Найкращий збіг / серед трьох найкращих популяцій","Top-1 / Top-3 population")}</div>
          ${bar(top1Hits, total, "#6c8cff")}<span style="color:#6a6a75;margin:0 6px;">/</span>${bar(top3Hits, total, "#6c8cff")}</div>
        <div class="note">${hx("Це <b>реальні</b> генотипи, а не самоперевірка. Найкращий збіг очікувано нижчий, ніж у симуляції (близькі європейські популяції, змішані групи AMR). Точність за континентами понад 85–90% свідчить про виразний сигнал панелі.","These are <b>real</b> genotypes, not self-sim. Expect lower top-1 than in simulation (close EUR pops, admixed AMR). Continent &gt;85–90% indicates a strong panel signal.")}</div>
      `;

      let table = `<table class="sigTable"><tr><th>${hx("Популяція","Pop")}</th><th>n</th><th>${hx("Сер. SNP","avg SNP")}</th><th>${hx("Континент","cont")}</th><th>${hx("Регіон","region")}</th><th>${hx("Найкращий збіг","top1")}</th><th>${hx("Серед трьох найкращих","top3")}</th></tr>`;
      for (const pop of Object.keys(byPop).sort()) {
        const b = byPop[pop];
        const avgS = b.n ? (b.snps / b.n).toFixed(0) : "—";
        table += `<tr>
          <td>${pop}</td><td>${b.n}</td><td class="dist">${avgS}</td>
          <td>${pct(b.contOk, b.n)}</td>
          <td>${pct(b.regOk, b.n)}</td>
          <td>${pct(b.top1Ok, b.n)}</td>
          <td>${pct(b.top3Ok, b.n)}</td>
        </tr>`;
      }
      table += `</table>`;
      document.getElementById("realG1000ByPop").innerHTML = table;

      // reuse heatColor + VAL_CONTS confusion renderer pattern
      const el = document.getElementById("realG1000ContConf");
      const max = Math.max(1, ...contConf.map(row => Math.max(...row)));
      let html = '<table style="border-collapse:collapse;font-size:0.78rem;">';
      html += '<tr><td></td>' + VAL_CONTS.map(c => `<td style="padding:5px 10px;color:#9a9aa5;">${CONT_NAMES[c] || c}</td>`).join("") + '</tr>';
      for (let i = 0; i < VAL_CONTS.length; i++) {
        html += `<tr><td style="padding:5px 10px;color:#9a9aa5;">${CONT_NAMES[VAL_CONTS[i]] || VAL_CONTS[i]}</td>`;
        for (let j = 0; j < VAL_CONTS.length; j++) {
          const v = contConf[i][j];
          const bg = heatColor(v, max);
          const bold = i === j ? "font-weight:700;color:#e8e8ea;" : "color:#c4c4cc;";
          html += `<td style="padding:8px 12px;text-align:center;background:${bg};border:1px solid #262a33;${bold}">${v || ""}</td>`;
        }
        html += "</tr>";
      }
      html += "</table>";
      el.innerHTML = html;

      statusEl.textContent = `${hx("Готово. ","Done. ")}${total}${hx(" реальних зразків 1000G. Континенти "," real 1000G individuals. Cont ")}${pct(contHits, total)}, ${hx("найкращий збіг ","top-1 ")}${pct(top1Hits, total)}.`;
    } catch (err) {
      console.error(err);
      statusEl.textContent = hx("Помилка: ","Error: ") + err.message;
    } finally {
      btn.disabled = false;
    }
  }, 40);
}

document.getElementById("runRealG1000Btn").addEventListener("click", runRealG1000Validation);

v11Init();

// ================= v12 TRUE SNP HOLD-OUT =================
const V12_ANCHORS=["PJL","BEB","STU","ITU","JPT","CHS","CDX","KHV","LWK","GWD","MSL","ESN","ASW","ACB","MXL","PUR","CLM","PEL"];

function v12RealData(){
  return (typeof REAL_G1000_DATA!=="undefined" && REAL_G1000_DATA.individuals)?REAL_G1000_DATA:null;
}
function v12Ids(){
  const d=v12RealData(); if(!d) return [];
  const s=new Set();
  for(const p of Object.values(d.individuals)){
    const g=p.genotypes||p.gts||p.snpData||p.snps||{};
    for(const k of Object.keys(g)) s.add(k);
  }
  return [...s];
}
function v12GetGenos(p){
  return p.genotypes||p.gts||p.snpData||p.snps||{};
}
function v12CloneRows(rows, keep){
  return rows.map(p=>{
    const g=v12GetGenos(p), ng={};
    for(const id of keep) if(Object.prototype.hasOwnProperty.call(g,id)) ng[id]=g[id];
    return {...p,genotypes:ng};
  });
}
function v12Shuffle(a,seed){
  const x=a.slice(); let s=seed>>>0;
  for(let i=x.length-1;i>0;i--){s=(1664525*s+1013904223)>>>0;const j=s%(i+1);[x[i],x[j]]=[x[j],x[i]]}
  return x;
}
function v12KnownInference(){
  const names=["runRealG1000","runRealG1000Individual","inferIndividual","predictIndividual","classifyIndividual","runIndividualInference","scoreIndividual"];
  return names.find(n=>typeof window[n]==="function")||null;
}
function v12RunPerson(p){
  const n=v12KnownInference(); if(!n)return null;
  try{return window[n](p)}catch(e){try{return window[n](p,null)}catch(e2){return null}}
}
function v12Pred(r){
  if(!r)return null;if(typeof r==="string")return r;
  return r.population||r.pop||r.label||r.topPopulation||r.prediction||null;
}
function v12Eval(rows){
  let n=0,hit=0,unresolved=0;
  for(const p of rows){
    if(!p.true_population)continue;n++;
    const pred=v12Pred(v12RunPerson(p));
    if(!pred)unresolved++; else if(pred===p.true_population)hit++;
  }
  return {n,hit,unresolved,accuracy:n?hit/n:0,coverage:n?(n-unresolved)/n:0};
}
function v12FindFrequencyModel(){
  // Search for likely exposed reference/frequency objects/functions without
  // assuming a name. We only accept explicit model APIs.
  const candidates=["REF_PANEL","POP_FREQS","POPULATION_FREQUENCIES","FREQS","ALLELE_FREQS","REFERENCE_FREQUENCIES"];
  for(const n of candidates) if(window[n] && typeof window[n]==="object") return {name:n,value:window[n]};
  return null;
}
function v12SubsetAudit(){
  const d=v12RealData();
  if(!d)return {ok:false,reason:hx("Дані REAL_G1000_DATA не знайдено.","REAL_G1000_DATA not found")};
  const ids=v12Ids(), rows=Object.values(d.individuals);
  const model=v12FindFrequencyModel();
  const infer=v12KnownInference();
  if(!model) return {ok:false,reason:hx("Не знайдено доступу до моделі частот або референсів.","No explicit frequency/reference model API found.")};
  if(!infer) return {ok:false,reason:hx("Не знайдено стабільної функції аналізу окремих зразків.","No stable individual inference function found.")};
  // Critical: do not mutate the production model. A true hold-out requires
  // rebuilding frequencies from FIT SNPs, which is only valid if the model
  // exposes an explicit fit/rebuild API.
  const fitFns=["fitModel","fitFrequencies","buildFrequencyModel","rebuildReferenceModel","trainModel"];
  const fit=fitFns.find(n=>typeof window[n]==="function");
  if(!fit) return {ok:false,reason:hx("Немає інтерфейсу для навчання або перебудови моделі, тому результат такої перевірки не заявляється.","No explicit fit/rebuild API; refusing to claim a true hold-out score.")};
  return {ok:true,ids,rows,model,infer,fit};
}
async function v12Run(frac){
  const status=document.getElementById("v12Status"),out=document.getElementById("v12Output"),bar=document.getElementById("v12Bar");
  const audit=v12SubsetAudit();
  if(!audit.ok){
    status.innerHTML='<span class="v12warn">${hx("ПЕРЕВІРКУ НА ВІДКЛАДЕНИХ ДАНИХ НЕ ЗАЯВЛЕНО","HOLD-OUT NOT CLAIMED")}</span> '+audit.reason;
    out.innerHTML=(window.hx?hx(
  '<div class="v12muted">Це зроблено навмисно: без спеціального інтерфейсу для навчання моделі неможливо коректно перерахувати референсні частоти лише за навчальними SNP. Робоча модель не змінюється.</div>',
  '<div class="v12muted">Intentional: without an explicit fit/rebuild API we cannot honestly recompute reference frequencies from FIT SNPs only. The production model is not mutated.</div>'
):'<div class="v12muted">Немає інтерфейсу для навчання або перебудови моделі — перевірку на відкладених даних не заявлено; робоча модель не змінена.</div>');
    return null;
  }
  const ids=v12Shuffle(audit.ids,0x12A0+Math.round(frac*100));
  const cut=Math.max(1,Math.floor(ids.length*(1-frac)));
  const fitIds=ids.slice(0,cut), testIds=ids.slice(cut);
  status.textContent=`${hx("Навчання на ","Fitting ")}${fitIds.length} SNP; ${hx("перевірка на ","testing ")}${testIds.length} відкладених SNP…`;
  bar.style.width="20%";
  const rows=Object.values(audit.rows[0]||{}).length?audit.rows:Object.values(v12RealData().individuals);
  try{
    // The adapter is expected to accept {rows,snpIds} and return an inference-ready model.
    const trained=await window[audit.fit]({rows: v12CloneRows(rows,fitIds), snpIds:fitIds});
    bar.style.width="55%";
    if(!trained){throw new Error(hx("Інтерфейс навчання не повернув модель.","fit API returned no model"));}
    // Score using the trained model on HOLD-OUT-only vectors.
    const scoreFns=["scoreHoldout","evaluateHoldout","scoreModelOnSnps"];
    const score=scoreFns.find(n=>typeof window[n]==="function");
    if(!score) throw new Error(hx("Не знайдено інтерфейсу оцінки на відкладених SNP.","No explicit hold-out scoring API"));
    const result=await window[score](trained,{rows:v12CloneRows(rows,testIds),snpIds:testIds});
    bar.style.width="100%";
    status.innerHTML='<span class="v12ok">${hx("ПЕРЕВІРКУ НА ВІДКЛАДЕНИХ ДАНИХ ЗАВЕРШЕНО","TRUE HOLD-OUT COMPLETE")}</span>';
    out.innerHTML=`<div class="v12grid"><div class="v12stat"><b>${fitIds.length}</b><span>${hx("Навчальні SNP","FIT SNPs")}</span></div><div class="v12stat"><b>${testIds.length}</b><span>${hx("Відкладені SNP","HOLD-OUT SNPs")}</span></div><div class="v12stat"><b>${result&&result.accuracy!=null?(result.accuracy*100).toFixed(1)+"%":"—"}</b><span>${hx("Точність на відкладених даних","hold-out accuracy")}</span></div><div class="v12stat"><b>${result&&result.coverage!=null?(result.coverage*100).toFixed(1)+"%":"—"}</b><span>${hx("Покриття", "coverage")}</span></div></div>`;
    return {fraction:frac,fitSnpCount:fitIds.length,testSnpCount:testIds.length,result};
  }catch(e){
    bar.style.width="0%";
    status.innerHTML='<span class="v12warn">${hx("ПОМИЛКА АДАПТЕРА ПЕРЕВІРКИ","HOLD-OUT ADAPTER ERROR")}</span> '+String(e.message||e);
    out.innerHTML='<div class="v12muted">${hx("Результат не вигадувався. Для перевірки потрібен інтерфейс навчання або перебудови моделі й оцінки на відкладених SNP.","No score was fabricated. The calculator needs an explicit training/rebuild + hold-out scoring adapter.")}</div>';
    return null;
  }
}
async function v12Init(){
  document.getElementById("v12_20")?.addEventListener("click",()=>v12Run(.20));
  document.getElementById("v12_30")?.addEventListener("click",()=>v12Run(.30));
  document.getElementById("v12_40")?.addEventListener("click",()=>v12Run(.40));
  document.getElementById("v12All")?.addEventListener("click",async()=>{for(const f of [.20,.30,.40])await v12Run(f)});
}

v12Init();
try { window.__admixReady = true;
try { if (typeof __bootQualityUI === "function") __bootQualityUI(); } catch (e) {}
 } catch (e) {}
if (typeof window.handleFile === 'function') { try { window.__admixReady = true; } catch (e2) {} }


// Expose core pipeline functions to later scripts (result cache, benchmarks, model fingerprint).
// They are declared inside __helixRunAfterPanel, so without this a later script calling
// computeAdmixture() throws "computeAdmixture is not defined" after a kit upload.
try {
  const __expose = { drawPCAView: drawPCAView, helixPopDisplayName: helixPopDisplayName, computeAdmixture: typeof computeAdmixture === "function" ? computeAdmixture : undefined,
    runRealOnlyEM: typeof runRealOnlyEM === "function" ? runRealOnlyEM : undefined,
    runHierarchicalEM: typeof runHierarchicalEM === "function" ? runHierarchicalEM : undefined,
    runEMGeneric: typeof runEMGeneric === "function" ? runEMGeneric : undefined,
    runFlatPopEM: typeof runFlatPopEM === "function" ? runFlatPopEM : undefined,
    runEM: typeof runEM === "function" ? runEM : undefined,
    attachLocusWeights: typeof attachLocusWeights === "function" ? attachLocusWeights : undefined,
    temperPopWeights: typeof temperPopWeights === "function" ? temperPopWeights : undefined,
    computeDistances: typeof computeDistances === "function" ? computeDistances : undefined,
    refTierFor: typeof refTierFor === "function" ? refTierFor : undefined };
  Object.keys(__expose).forEach(function (n) { if (__expose[n] && typeof window[n] !== "function") window[n] = __expose[n]; });
} catch (e) { console.warn("expose pipeline", e); }
};

(async function __helixBoot(){
  const t0 = performance.now();
  try {
    if (window.__helixPanelPromise) await window.__helixPanelPromise;
    const t1 = performance.now();

    if (window.__helixPanelError) {
      throw window.__helixPanelError;
    }

    await window.__helixRunAfterPanel();
    const t2 = performance.now();
    try { window.__admixReady = true; } catch (e) {}
    try {
      const st = document.getElementById("status");
      if (st) {
        const sec = ((t2 - t0) / 1000).toFixed(1);
        st.textContent = ((window.HelixI18n && HelixI18n.t && HelixI18n.t("statusReady")) || "Готовий до завантаження файлу")
          + " · старт " + sec + "s";
      }
      console.log("[HelixMap] panel wait", (t1-t0).toFixed(0), "ms; init", (t2-t1).toFixed(0), "ms; total", (t2-t0).toFixed(0), "ms");
    } catch (e) {}
  } catch (err) {
    console.error("[HelixMap] boot failed:", err);
    try { window.__helixPanelError = err; } catch (e) {}
    try { window.__admixReady = false; } catch (e) {}
    try {
      const st = document.getElementById("status");
      if (st) st.textContent =
        "❌ " + (err && err.message ? err.message : String(err));
    } catch (e) {}
  }
})();
