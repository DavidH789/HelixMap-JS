
(function(){
  // =====================================================================
  // World Map + settings add-on (2026-09-28)
  // Self-contained: only reads globals that already exist (POP_META,
  // window.__lastEnriched, hx/helixToast helpers) and never rewrites
  // existing functions in place — safer to merge, easier to remove.
  // =====================================================================

  // ---------------- Settings: persisted in localStorage ----------------
  var KEY_THEME = "helixmap_map_theme";     // classic | blue | purple | heat
  var KEY_THRESH = "helixmap_min_pct";      // number, %
  var KEY_EXPORT = "helixmap_export_fmt";   // json | csv
  var KEY_DENSITY = "helixmap_density";     // comfortable | compact

  function getMapTheme(){ try { return localStorage.getItem(KEY_THEME) || (document.documentElement.dataset.hmUi === "scientific" ? "purple" : "classic"); } catch(e){ return "classic"; } }
  function setMapTheme(v){
    try { localStorage.setItem(KEY_THEME, v); } catch(e){}
    try { if (window.__lastContMapArgs && typeof renderContinentMap === "function") renderContinentMap.apply(null, window.__lastContMapArgs); } catch(e){}
    try { window.__helixWorldRepaint && window.__helixWorldRepaint(); } catch(e){}
  }
  function getMinPct(){ try { var v = parseFloat(localStorage.getItem(KEY_THRESH)); return isNaN(v) ? 0.5 : v; } catch(e){ return 0.5; } }
  function setMinPct(v){
    try { localStorage.setItem(KEY_THRESH, String(v)); } catch(e){}
    try { if (window.__lastEnriched && typeof fillOverviewEthnicity === "function") fillOverviewEthnicity(window.__lastEnriched); } catch(e){}
    try { window.__helixWorldRepaint && window.__helixWorldRepaint(); } catch(e){}
  }
  function getExportFmt(){ try { return localStorage.getItem(KEY_EXPORT) || "json"; } catch(e){ return "json"; } }
  function setExportFmt(v){ try { localStorage.setItem(KEY_EXPORT, v); } catch(e){} }
  function getDensity(){ try { return localStorage.getItem(KEY_DENSITY) || "comfortable"; } catch(e){ return "comfortable"; } }
  function applyDensity(v){
    v = (v === "compact") ? "compact" : "comfortable";
    document.documentElement.classList.toggle("helix-compact", v === "compact");
    try { localStorage.setItem(KEY_DENSITY, v); } catch(e){}
  }
  window.helixGetMapTheme = getMapTheme;
  window.helixGetMinPct = getMinPct;

  // A stated threshold also trims the ranked ethnicity table itself, not just
  // the map: wrap fillOverviewEthnicity so rows below the threshold are hidden.
  try {
    var _origFillOv = window.fillOverviewEthnicity;
    if (typeof _origFillOv === "function") {
      window.fillOverviewEthnicity = function(enriched){
        window.__lastEnriched = enriched;
        var min = getMinPct();
        var filtered = (enriched || []).filter(function(x){ return x.pct >= min; });
        var r = _origFillOv.call(this, filtered.length ? filtered : enriched);
        try {
          var worldHost = document.getElementById("hmWorldMapWrap");
          if (worldHost && worldHost.style.display !== "none") renderWorldMap(enriched);
        } catch(eW) {}
        try {
          var fullHost = document.getElementById("uxPanel-worldmap");
          // renderResults publishes this kit's regional totals after the overview.
          if (fullHost && fullHost.classList.contains("active")) queueMicrotask(function(){
            if(window.__lastEnriched===enriched) renderFullWorldMap(enriched);
          });
        } catch(eF) {}
        return r;
      };
    }
  } catch(e) {}

  function wireSettingsUi(){
    var themeSel = document.getElementById("hmMapThemeSelect");
    if (themeSel && !themeSel.__wired) {
      themeSel.__wired = true;
      themeSel.value = getMapTheme();
      themeSel.addEventListener("change", function(){ setMapTheme(themeSel.value); });
    }
    var threshInput = document.getElementById("hmMinPctInput");
    if (threshInput && !threshInput.__wired) {
      threshInput.__wired = true;
      threshInput.value = getMinPct();
      threshInput.addEventListener("change", function(){
        var v = Math.max(0, Math.min(10, parseFloat(threshInput.value) || 0));
        threshInput.value = v;
        setMinPct(v);
      });
    }
    var exportSel = document.getElementById("hmExportFmtSelect");
    if (exportSel && !exportSel.__wired) {
      exportSel.__wired = true;
      exportSel.value = getExportFmt();
      exportSel.addEventListener("change", function(){ setExportFmt(exportSel.value); });
    }
    var exportBtn = document.getElementById("hmExportDataBtn");
    if (exportBtn && !exportBtn.__wired) {
      exportBtn.__wired = true;
      exportBtn.addEventListener("click", function(){ helixExportAncestryData(getExportFmt()); });
    }
    var densBtns = document.querySelectorAll("#hmDensityToggle [data-density]");
    densBtns.forEach(function(b){
      if (b.__wired) return;
      b.__wired = true;
      b.addEventListener("click", function(){
        applyDensity(b.getAttribute("data-density"));
        densBtns.forEach(function(x){ x.classList.toggle("active", x === b); });
      });
    });
    if (densBtns.length) {
      var d = getDensity();
      densBtns.forEach(function(x){ x.classList.toggle("active", x.getAttribute("data-density") === d); });
    }
    applyDensity(getDensity());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireSettingsUi);
  else wireSettingsUi();

  function helixExportAncestryData(fmt){
    var enriched = window.__lastEnriched || [];
    if (!enriched.length) {
      try { helixToast(helixT("shareNoResults", "Upload a DNA file first.")); } catch(e){}
      return;
    }
    var content, mime, ext;
    if (fmt === "csv") {
      var lines = ["population,name,region,percent,ci_low,ci_high"];
      enriched.forEach(function(x){
        var meta = (typeof POP_META !== "undefined") ? POP_META.find(function(p){ return p.code === x.pop; }) : null;
        lines.push([x.pop, meta ? '"' + meta.name.replace(/"/g,'""') + '"' : x.pop, x.region || "", x.pct.toFixed(2), (x.lo||x.pct).toFixed(2), (x.hi||x.pct).toFixed(2)].join(","));
      });
      content = lines.join("\n");
      mime = "text/csv;charset=utf-8";
      ext = "csv";
    } else {
      content = JSON.stringify(enriched, null, 2);
      mime = "application/json;charset=utf-8";
      ext = "json";
    }
    var blob = new Blob([content], { type: mime });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "helixmap-ancestry-" + Date.now() + "." + ext;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function(){ try { URL.revokeObjectURL(a.href); } catch(e){} }, 2000);
  }
  window.helixExportAncestryData = helixExportAncestryData;

  // ---------------- Color helper respecting the chosen map theme ----------------
  var THEME_HUE = { ocean:195, emerald:160, sunset:345, blue: 220, purple: 265, heat: 18 };
  window.helixMapFill = function(contCode, intensity){
    intensity = Math.max(0, Math.min(1, intensity || 0));
    var theme = getMapTheme();
    if (theme === "classic") {
      var hue = (typeof CONT_HUE !== "undefined" && CONT_HUE[contCode] != null) ? CONT_HUE[contCode] : 220;
      return "hsl(" + hue + ",65%," + (78 - intensity * 40) + "%)";
    }
    var baseHue = THEME_HUE[theme] || 220;
    var light = theme === "heat" ? (85 - intensity * 55) : (82 - intensity * 45);
    var sat = theme === "heat" ? 82 : 65;
    return "hsl(" + baseHue + "," + sat + "%," + light + "%)";
  };

  // ---------------- Population → nation-state mapping ----------------
  // Many POP_META entries are ethnic/lab reference groups (1000G/HGDP sample
  // codes, diaspora communities), not modern nation-states. Only entries with
  // a reasonably clear real-country identity are listed here — everything
  // else keeps showing in Bars / Schematic / Signal Map, just not choropleth
  // on the world map. Names must match this tool's world-atlas topology
  // (Natural Earth admin names); a few common alternate spellings are listed
  // per country so a data-source rename doesn't silently break the match.
  // Display-only country localization. Keep NATION_POP_MAP's English keys untouched:
  // they are used to match GeoJSON features and must remain stable.
  var COUNTRY_NAMES_UK = {
    "Albania":"Албанія", "American Samoa":"Американське Самоа", "Andorra":"Андорра",
    "Anguilla":"Ангілья", "Antarctica":"Антарктика", "Antigua and Barb.":"Антигуа і Барбуда",
    "Argentina":"Аргентина", "Armenia":"Вірменія", "Aruba":"Аруба",
    "Ashmore and Cartier Is.":"Острови Ашмор і Картьє", "Austria":"Австрія", "Azerbaijan":"Азербайджан",
    "Bahamas":"Багамські Острови", "Bahrain":"Бахрейн", "Belgium":"Бельгія",
    "Belize":"Беліз", "Benin":"Бенін", "Bermuda":"Бермудські Острови",
    "Bhutan":"Бутан", "Bolivia":"Болівія", "Bosnia and Herz.":"Боснія і Герцеговина",
    "Br. Indian Ocean Ter.":"Британська територія в Індійському океані", "Brazil":"Бразилія", "British Virgin Is.":"Британські Віргінські острови",
    "Brunei":"Бруней", "Bulgaria":"Болгарія", "Burundi":"Бурунді",
    "Cabo Verde":"Кабо-Верде", "Canada":"Канада", "Cayman Is.":"Кайманові Острови",
    "Chad":"Чад", "Chile":"Чилі", "Comoros":"Комори",
    "Congo":"Конго – Браззавіль", "Cook Is.":"Острови Кука", "Costa Rica":"Коста-Рика",
    "Croatia":"Хорватія", "Cuba":"Куба", "Curaçao":"Кюрасао",
    "Côte d'Ivoire":"Кот-дʼІвуар", "Djibouti":"Джибуті", "Dominica":"Домініка",
    "Dominican Rep.":"Домініканська Республіка", "Ecuador":"Еквадор", "El Salvador":"Сальвадор",
    "Eq. Guinea":"Екваторіальна Гвінея", "Eritrea":"Еритрея", "Faeroe Is.":"Фарерські Острови",
    "Falkland Is.":"Фолклендські Острови", "Fr. Polynesia":"Французька Полінезія", "Fr. S. Antarctic Lands":"Французькі Південні Території",
    "Gabon":"Габон", "Georgia":"Грузія", "Greenland":"Гренландія",
    "Grenada":"Гренада", "Guam":"Гуам", "Guatemala":"Гватемала",
    "Guernsey":"Гернсі", "Guinea":"Гвінея", "Guinea-Bissau":"Гвінея-Бісау",
    "Guyana":"Гаяна", "Haiti":"Гаїті", "Heard I. and McDonald Is.":"Острови Герд і Макдональд",
    "Honduras":"Гондурас", "Hong Kong":"Гонконг, ОАР Китаю", "Iceland":"Ісландія",
    "Indian Ocean Ter.":"Території Індійського океану", "Indonesia":"Індонезія", "Ireland":"Ірландія",
    "Isle of Man":"Острів Мен", "Jamaica":"Ямайка", "Jersey":"Джерсі",
    "Kazakhstan":"Казахстан", "Kiribati":"Кірибаті", "Kosovo":"Косово",
    "Kuwait":"Кувейт", "Kyrgyzstan":"Киргизстан", "Laos":"Лаос",
    "Lesotho":"Лесото", "Liberia":"Ліберія", "Liechtenstein":"Ліхтенштейн",
    "Luxembourg":"Люксембург", "Macao":"Макао, ОАР Китаю", "Macedonia":"Північна Македонія",
    "Madagascar":"Мадагаскар", "Malaysia":"Малайзія", "Maldives":"Мальдіви",
    "Malta":"Мальта", "Marshall Is.":"Маршаллові Острови", "Mauritania":"Мавританія",
    "Mauritius":"Маврикій", "Micronesia":"Мікронезія", "Monaco":"Монако",
    "Montenegro":"Чорногорія", "Montserrat":"Монтсеррат", "Mozambique":"Мозамбік",
    "Myanmar":"Мʼянма (Бірма)", "N. Mariana Is.":"Північні Маріанські Острови", "Nauru":"Науру",
    "Nepal":"Непал", "Netherlands":"Нідерланди", "New Caledonia":"Нова Каледонія",
    "New Zealand":"Нова Зеландія", "Nicaragua":"Нікарагуа", "Niger":"Нігер",
    "Niue":"Ніуе", "Norfolk Island":"Острів Норфолк", "North Korea":"Північна Корея",
    "Oman":"Оман", "Palau":"Палау", "Panama":"Панама",
    "Paraguay":"Парагвай", "Philippines":"Філіппіни", "Pitcairn Is.":"Острови Піткерн",
    "Rwanda":"Руанда", "S. Geo. and the Is.":"Південна Джорджія та Південні Сандвічеві Острови", "S. Sudan":"Південний Судан",
    "Saint Helena":"Острів Святої Єлени", "Saint Lucia":"Сент-Люсія", "San Marino":"Сан-Марино",
    "Senegal":"Сенегал", "Serbia":"Сербія", "Seychelles":"Сейшельські Острови",
    "Siachen Glacier":"Льодовик Сіачен", "Singapore":"Сінгапур", "Sint Maarten":"Сінт-Мартен",
    "Slovakia":"Словаччина", "Slovenia":"Словенія", "Solomon Is.":"Соломонові Острови",
    "St-Barthélemy":"Сен-Бартелемі", "St-Martin":"Сен-Мартен", "St. Kitts and Nevis":"Сент-Кітс і Невіс",
    "St. Pierre and Miquelon":"Сен-Пʼєр і Мікелон", "St. Vin. and Gren.":"Сент-Вінсент і Гренадіни", "Sudan":"Судан",
    "Suriname":"Суринам", "Switzerland":"Швейцарія", "São Tomé and Principe":"Сан-Томе і Принсіпі",
    "Taiwan":"Тайвань", "Tajikistan":"Таджикистан", "Thailand":"Таїланд",
    "Timor-Leste":"Тимор-Лешті", "Togo":"Того", "Tonga":"Тонга",
    "Trinidad and Tobago":"Тринідад і Тобаго", "Turkmenistan":"Туркменістан", "Turks and Caicos Is.":"Острови Теркс і Кайкос",
    "U.S. Virgin Is.":"Віргінські Острови (США)", "Uganda":"Уганда", "United Arab Emirates":"Обʼєднані Арабські Емірати",
    "Uruguay":"Уругвай", "Uzbekistan":"Узбекистан", "Vanuatu":"Вануату",
    "Vatican":"Ватикан", "Venezuela":"Венесуела", "W. Sahara":"Західна Сахара",
    "Wallis and Futuna Is.":"Уолліс і Футуна", "Yemen":"Ємен", "Zambia":"Замбія",
    "Zimbabwe":"Зімбабве", "eSwatini":"Есватіні", "Åland":"Аландські Острови",

    "Ukraine":"Україна", "Poland":"Польща", "Belarus":"Білорусь", "Lithuania":"Литва",
    "Latvia":"Латвія", "Estonia":"Естонія", "Russia":"Росія", "Czechia":"Чехія",
    "Czech Rep.":"Чехія", "Czech Republic":"Чехія", "Hungary":"Угорщина", "Romania":"Румунія",
    "Moldova":"Молдова", "Greece":"Греція", "Germany":"Німеччина", "Denmark":"Данія",
    "Sweden":"Швеція", "Norway":"Норвегія", "Finland":"Фінляндія", "Portugal":"Португалія",
    "France":"Франція", "United Kingdom":"Велика Британія", "Italy":"Італія", "Spain":"Іспанія",
    "Cyprus":"Кіпр", "N. Cyprus":"Північний Кіпр", "Turkey":"Туреччина", "Türkiye":"Туреччина",
    "Morocco":"Марокко", "Algeria":"Алжир", "Tunisia":"Туніс", "Libya":"Лівія", "Egypt":"Єгипет",
    "Syria":"Сирія", "Iraq":"Ірак", "Iran":"Іран", "Saudi Arabia":"Саудівська Аравія",
    "Lebanon":"Ліван", "Israel":"Ізраїль", "Jordan":"Йорданія", "Palestine":"Палестина",
    "W. Bank":"Західний берег річки Йордан", "Gaza":"Сектор Гази", "Qatar":"Катар",
    "Nigeria":"Нігерія", "Kenya":"Кенія", "Ethiopia":"Ефіопія", "Somalia":"Сомалі",
    "Angola":"Ангола",
    "Burkina Faso":"Буркіна-Фасо", "Cameroon":"Камерун", "Ghana":"Гана",
    "Malawi":"Малаві", "Mali":"Малі", "Tanzania":"Танзанія",
    "Botswana":"Ботсвана", "Namibia":"Намібія",
    "Somaliland":"Сомаліленд", "South Africa":"Південна Африка", "Gambia":"Гамбія",
    "Sierra Leone":"Сьєрра-Леоне", "Dem. Rep. Congo":"Демократична Республіка Конго",
    "Democratic Republic of the Congo":"Демократична Республіка Конго", "Central African Rep.":"Центральноафриканська Республіка",
    "Central African Republic":"Центральноафриканська Республіка", "South Korea":"Південна Корея",
    "Korea":"Корея", "Mongolia":"Монголія", "China":"Китай", "Japan":"Японія",
    "Vietnam":"В’єтнам", "Cambodia":"Камбоджа", "India":"Індія", "Pakistan":"Пакистан",
    "Bangladesh":"Бангладеш", "Sri Lanka":"Шрі-Ланка", "Afghanistan":"Афганістан",
    "Papua New Guinea":"Папуа-Нова Гвінея", "Australia":"Австралія", "Fiji":"Фіджі",
    "Samoa":"Самоа", "Mexico":"Мексика", "Colombia":"Колумбія", "Peru":"Перу",
    "Puerto Rico":"Пуерто-Рико", "United States of America":"Сполучені Штати Америки",
    "United States":"Сполучені Штати Америки", "Barbados":"Барбадос"
  };
  function countryDisplayName(name){
    var lang = window.__helixLang || (function(){ try { return localStorage.getItem("helixmap_lang") || "uk"; } catch(e){ return "uk"; } })();
    if (lang !== "uk") return name;
    return COUNTRY_NAMES_UK[name] || name;
  }

  var NATION_POP_MAP = [
    /* Europe (calculator codes only) */
    {names:["Ukraine"], pops:["UKR"]},
    {names:["Poland"], pops:["POL"]},
    {names:["Belarus"], pops:["BLR"]},
    {names:["Lithuania"], pops:["LTU"]},
    {names:["Latvia"], pops:["LVA"]},
    {names:["Estonia"], pops:["EST"]},
    {names:["Russia"], pops:["RUS","SIB","YAK","ALT","DAG","ADY"]},
    {names:["Czechia","Czech Rep.","Czech Republic"], pops:["CZE"]},
    {names:["Hungary"], pops:["HUN"]},
    {names:["Romania"], pops:["ROU"]},
    {names:["Moldova"], pops:["MDA"]},
    {names:["Greece"], pops:["GRC"]},
    {names:["Germany"], pops:["DEU"]},
    {names:["Denmark"], pops:["DNK"]},
    {names:["Sweden"], pops:["SWE"]},
    {names:["Norway"], pops:["NOR"]},
    {names:["Finland"], pops:["FIN"]},
    {names:["Portugal"], pops:["PRT"]},
    {names:["France"], pops:["FRA"]},
    {names:["United Kingdom"], pops:["GBR","ORC","CEU"]},
    {names:["Italy"], pops:["ITA","TSI","SAR"]},
    {names:["Spain"], pops:["IBS","BAS"]},
    {names:["Cyprus","N. Cyprus"], pops:["CYP"]},
    /* MENA / W. Asia */
    {names:["Turkey","Türkiye"], pops:["TUR","KAY"]},
    {names:["Morocco"], pops:["MAR","MZB"]},
    {names:["Algeria"], pops:["DZA"]},
    {names:["Tunisia"], pops:["TUN"]},
    {names:["Libya"], pops:["LBY"]},
    {names:["Egypt"], pops:["EGY"]},
    {names:["Syria"], pops:["SYR"]},
    {names:["Iraq"], pops:["IRQ","ITM","MAD","ASY","CHL","MND"]},
    {names:["Iran"], pops:["IRN","IRN_PERSIAN","IRN_AZERI","IRN_KURD","IRN_BALOCH","IRN_LUR","IRN_ARAB","IRN_TURKMEN","IRN_GILAKI","IRN_MAZANI","IRN_SISTANI","IRN_PGI","IRN_ZAR"]},
    {names:["Saudi Arabia"], pops:["SAU","BED"]},
    {names:["Lebanon"], pops:["LBN","DRU"]},
    {names:["Israel"], pops:["ISR"]},
    {names:["Jordan"], pops:["JOR"]},
    {names:["Palestine","W. Bank","Gaza"], pops:["PSE","PLA","PAL"]},
    {names:["Qatar"], pops:["QAT"]},
    /* Africa */
    {names:["Nigeria"], pops:["YRI","ESN"]},
    {names:["Angola"], pops:["AGO_SCH_XUN","AGO_SCH_KHW"]},
    {names:["Botswana"], pops:["BOT_GUI"]},
    {names:["Namibia"], pops:["NAM_HER","NAM_JUA","NAM_NAM"]},
    {names:["Burkina Faso"], pops:["BFA"]},
    {names:["Cameroon"], pops:["CMR"]},
    {names:["Ghana"], pops:["GHA"]},
    {names:["Malawi"], pops:["MWI"]},
    {names:["Mali"], pops:["MLI"]},
    {names:["Tanzania"], pops:["TZA"]},
    {names:["Kenya"], pops:["LWK"]},
    {names:["Ethiopia"], pops:["ETH","ETH_PAG_AFAR","ETH_PAG_AMH","ETH_PAG_ANU","ETH_PAG_ARI","ETH_PAG_GUM","ETH_PAG_ORO","ETH_PAG_TYG","ETH_PAG_WOL"]},
    {names:["Somalia","Somaliland"], pops:["SOM","SOM_PAG_SOM"]},
    {names:["South Africa"], pops:["ZUL","XHO","SAN","SOT","TSW","TSO","VEN","SWZ","NDE","ZAF_SCH_KHO","ZAF_SCH_KAR","ZAF_SCH_SEB"]},
    {names:["Gambia"], pops:["GWD"]},
    {names:["Sierra Leone"], pops:["MSL"]},
    {names:["Central African Rep.","Central African Republic"], pops:["BIA"]},
    {names:["Dem. Rep. Congo","Democratic Republic of the Congo","DR Congo","Congo, Dem. Rep."], pops:["MBT"]},
    /* E. Asia / C. Asia / S. Asia / Oceania / Americas */
    {names:["South Korea","Korea"], pops:["KOR"]},
    {names:["Mongolia"], pops:["MNG"]},
    {names:["China"], pops:["CHB","CHS","CDX","TIB","UYG"]},
    {names:["Japan"], pops:["JPT"]},
    {names:["Vietnam"], pops:["KHV"]},
    {names:["Cambodia"], pops:["KHM"]},
    {names:["India"], pops:["GIH","ITU"]},
    {names:["Pakistan"], pops:["PJL","BAL","BLC","MAK","BRA","KAL","BUR","SND"]},
    {names:["Bangladesh"], pops:["BEB"]},
    {names:["Sri Lanka"], pops:["STU"]},
    {names:["Afghanistan"], pops:["HAZ","PTH"]},
    {names:["Papua New Guinea"], pops:["PAP"]},
    {names:["Australia"], pops:["ABR"]},
    {names:["Fiji"], pops:["FIJ"]},
    {names:["Samoa"], pops:["PYN"]},
    {names:["Mexico"], pops:["MXL"]},
    {names:["Colombia"], pops:["CLM"]},
    {names:["Peru"], pops:["PEL"]},
    {names:["Puerto Rico"], pops:["PUR"]},
    {names:["United States of America","United States"], pops:["ASW"]},
    {names:["Barbados"], pops:["ACB"]}
  ];

  /* Jewish / diaspora reference groups: NOT rolled into country shading.
     lon/lat are approximate centers; the map draws compact point markers. */
  var JEWISH_MARKERS = [
    {code:"AJ",   label:"Ashkenazi",           labelUk:"Ашкеназі",           lon:21.0,  lat:52.0, rx:14, ry:8,  color:"#f0d56a"},
    {code:"SEJ",  label:"Sephardi",            labelUk:"Сефарди",            lon:-4.0,  lat:40.0, rx:8,  ry:5,  color:"#4ecdc4"},
    {code:"ITJ",  label:"Italian / Romaniote", labelUk:"Італійські / Романіот", lon:12.5, lat:42.0, rx:6,  ry:5,  color:"#7eb8da"},
    {code:"GRJ",  label:"Greek / Romaniote",   labelUk:"Грецькі / Романіот", lon:23.5,  lat:38.5, rx:5,  ry:4,  color:"#9b8cfc"},
    {code:"TRJ",  label:"Turkish Jewish",      labelUk:"Турецькі євреї",     lon:30.0,  lat:39.5, rx:7,  ry:4.5, color:"#f5c542"},
    {code:"MIZ",  label:"Mizrahi (composite)", labelUk:"Мізрахи",            lon:36.0,  lat:32.0, rx:7,  ry:5,  color:"#e8a87c"},
    {code:"SYJ",  label:"Syrian Jewish",       labelUk:"Сирійські євреї",    lon:37.5,  lat:34.5, rx:4,  ry:3.5, color:"#d4a574"},
    {code:"IJW",  label:"Iraqi Jewish",        labelUk:"Іракські євреї",     lon:44.0,  lat:33.5, rx:5,  ry:4,  color:"#e07a5f"},
    {code:"IRJ",  label:"Iranian Jewish",      labelUk:"Іранські євреї",     lon:52.0,  lat:33.0, rx:8,  ry:6,  color:"#f2cc8f"},
    {code:"MRJ",  label:"Moroccan Jewish",     labelUk:"Марокканські євреї", lon:-6.0,  lat:32.0, rx:6,  ry:4,  color:"#e07a5f"},
    {code:"LBJ",  label:"Libyan Jewish",       labelUk:"Лівійські євреї",    lon:15.0,  lat:31.5, rx:7,  ry:4,  color:"#e07a5f"},
    {code:"YMJ",  label:"Yemenite Jewish",     labelUk:"Єменські євреї",     lon:45.0,  lat:15.5, rx:5,  ry:4,  color:"#f4a261"},
    {code:"GEJ",  label:"Georgian Jewish",     labelUk:"Грузинські євреї",   lon:43.5,  lat:42.0, rx:4,  ry:3,  color:"#81b29a"},
    {code:"MTJ",  label:"Mountain Jewish",     labelUk:"Гірські євреї",      lon:47.5,  lat:41.5, rx:4.5, ry:3.5, color:"#81b29a"},
    {code:"UZJ",  label:"Bukharan Jewish",     labelUk:"Бухарські євреї",    lon:64.5,  lat:40.0, rx:6,  ry:4,  color:"#e9c46a"},
    {code:"ETHJ", label:"Beta Israel",         labelUk:"Ефіопські євреї",    lon:38.5,  lat:11.0, rx:5,  ry:5,  color:"#2a9d8f"},
    {code:"BNJ",  label:"Bene Israel",         labelUk:"Бене-Ізраїль",        lon:73.0,  lat:19.0, rx:5,  ry:4,  color:"#e9c46a"},
    {code:"COJ",  label:"Cochin Jewish",       labelUk:"Кочинські євреї",      lon:76.5,  lat:10.5, rx:4,  ry:3.5, color:"#e76f51"}
  ];
  var JEWISH_CODES = {};
  JEWISH_MARKERS.forEach(function(m){ JEWISH_CODES[m.code] = true; });

  function getMapLayer(){
    try { return localStorage.getItem("helixmap_map_layer") || "both"; } catch(e){ return "both"; }
  }
  function setMapLayer(v){
    if (v !== "countries" && v !== "jewish" && v !== "both") v = "both";
    try { localStorage.setItem("helixmap_map_layer", v); } catch(e){}
    document.querySelectorAll("[data-maplayer]").forEach(function(b){
      b.classList.toggle("active", b.getAttribute("data-maplayer") === v);
      b.setAttribute("aria-pressed", String(b.getAttribute("data-maplayer") === v));
    });
    try { window.__helixWorldRepaint && window.__helixWorldRepaint(); } catch(e){}
  }
  function wireMapLayerUi(){
    document.querySelectorAll("[data-maplayer]").forEach(function(b){
      if (b.__layerWired) return;
      b.__layerWired = true;
      b.addEventListener("click", function(){ setMapLayer(b.getAttribute("data-maplayer")); });
    });
    var cur = getMapLayer();
    document.querySelectorAll("[data-maplayer]").forEach(function(b){
      b.classList.toggle("active", b.getAttribute("data-maplayer") === cur);
      b.setAttribute("aria-pressed", String(b.getAttribute("data-maplayer") === cur));
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireMapLayerUi);
  else wireMapLayerUi();

  function popPct(code, enriched){
    if (!enriched) return 0;
    var row = enriched.find(function(x){ return x.pop === code; });
    return row ? row.pct : 0;
  }
  function nationPct(nation, enriched){
    return (nation.pops || []).reduce(function(s, c){ return s + popPct(c, enriched); }, 0);
  }
  function nationContinent(nation){
    if (typeof POP_META === "undefined") return "EUR";
    var pm = POP_META.find(function(p){ return nation.pops.indexOf(p.code) !== -1; });
    return pm ? pm.cont : "EUR";
  }

  // ---------------- Lazy-loaded D3 + topojson world map ----------------
  var libsPromise = null;
  function loadScript(src){
    return new Promise(function(resolve, reject){
      var s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = function(){ reject(new Error("failed to load " + src)); };
      document.head.appendChild(s);
    });
  }
  function ensureWorldLibs(){
    if (libsPromise) return libsPromise;
    libsPromise = (async function(){
      if (!window.d3) await loadScript("https://unpkg.com/d3@7/dist/d3.min.js");
      if (!window.topojson) await loadScript("https://unpkg.com/topojson-client@3/dist/topojson-client.min.js");
      if (!window.__HELIX_WORLD_TOPO) {
        async function loadAtlas(resolution){
          var resp=await fetch("https://unpkg.com/world-atlas@2/countries-"+resolution+".json");
          if(!resp.ok)throw new Error("World atlas HTTP "+resp.status);
          var atlas=await resp.json();
          if(!atlas.objects?.countries?.geometries?.length)throw new Error("Invalid world atlas");
          return atlas;
        }
        try { window.__HELIX_WORLD_TOPO=await loadAtlas("50m"); }
        catch(error){ window.__HELIX_WORLD_TOPO=await loadAtlas("110m"); }
      }
    })();
    return libsPromise;
  }

  var worldState = { svg: null, g: null, zoom: null, features: null };

  function findFeatureForNation(nation, features){
    for (var i = 0; i < features.length; i++) {
      var nm = (features[i].properties && features[i].properties.name) || "";
      if (nation.names.indexOf(nm) !== -1) return features[i];
    }
    return null;
  }
  function findNationForFeature(feature){
    var nm = (feature.properties && feature.properties.name) || "";
    for (var i = 0; i < NATION_POP_MAP.length; i++) {
      if (NATION_POP_MAP[i].names.indexOf(nm) !== -1) return NATION_POP_MAP[i];
    }
    return null;
  }

  async function renderWorldMap(enriched){
    var host = document.getElementById("hmWorldMapSvg");
    var note = document.getElementById("hmWorldMapNote");
    if (!host) return;
    if (!worldState.g) {
      try {
        if (note) note.textContent = (window.hx ? hx("Завантаження карти світу…", "Loading world map…") : "Loading world map…");
        await ensureWorldLibs();
      } catch (e) {
        host.innerHTML = "<div class='note' style='padding:14px;'>" +
          (window.hx ? hx("Не вдалося завантажити карту світу — потрібне інтернет-з'єднання.", "Could not load the world map — an internet connection is required.")
                     : "Could not load the world map — an internet connection is required.") + "</div>";
        if (note) note.textContent = "";
        return;
      }
      var d3l = window.d3, topojson = window.topojson;
      var topo = window.__HELIX_WORLD_TOPO;
      var objKey = topo.objects.countries ? "countries" : Object.keys(topo.objects)[0];
      var geo = topojson.feature(topo, topo.objects[objKey]);
      worldState.features = geo.features;

      var W = 960, H = 480;
      host.innerHTML = "";
      var svg = d3l.select(host).append("svg").attr("viewBox", "0 0 " + W + " " + H);
      var g = svg.append("g");
      var projection = d3l.geoNaturalEarth1().fitSize([W, H], geo);
      var path = d3l.geoPath(projection);
      g.selectAll("path").data(geo.features).enter().append("path")
        .attr("d", path)
        .attr("class", "hmCountryPath")
        .attr("fill", document.documentElement.classList.contains("helix-light") ? "#f8fafc" : "#1a2233")
        .attr("stroke", "rgba(60,70,90,0.18)")
        .attr("stroke-width", 0.45)
        .on("click", function(ev, d){ showNationDetail(d); })
        .on("pointermove", function(ev, d){ showWorldTooltip(ev, d); })
        .on("pointerleave", hideWorldTooltip);
      var markersG = g.append("g").attr("class", "hmJewMarkers");
      var zoomB = d3l.zoom().scaleExtent([1, 12]).on("zoom", function(ev){ g.attr("transform", ev.transform); });
      svg.call(zoomB);
      worldState.svg = svg; worldState.g = g; worldState.zoom = zoomB;
      worldState.path = path; worldState.projection = projection;
      worldState.markersG = markersG;
      worldState.W = W; worldState.H = H;

      document.querySelectorAll("[data-wzoom]").forEach(function(btn){
        if (btn.__wired) return;
        btn.__wired = true;
        btn.addEventListener("click", function(){
          var t = btn.getAttribute("data-wzoom");
          if (t === "in") svg.transition().duration(200).call(zoomB.scaleBy, 1.5);
          else if (t === "out") svg.transition().duration(200).call(zoomB.scaleBy, 1 / 1.5);
          else svg.transition().duration(300).call(zoomB.transform, d3l.zoomIdentity);
        });
      });

      var jumpBtn = document.getElementById("hmWorldJumpTop");
      if (jumpBtn && !jumpBtn.__wired) {
        jumpBtn.__wired = true;
        jumpBtn.addEventListener("click", function(){ jumpToTopRegion(); });
      }
    }
    paintWorld(enriched);
    if (note) note.textContent = (window.hx ? hx("Клікніть по виділеній країні, щоб побачити деталі", "Click a highlighted country for details") : "Click a highlighted country for details");
  }

  function showWorldTooltip(ev, d){
    var tooltip = document.getElementById("hmWorldMapTooltip");
    var wrap = document.getElementById("hmWorldMapWrap");
    if (!tooltip || !wrap) return;
    var hit = worldState.matched && worldState.matched.get(d);
    var rawName = (d.properties && d.properties.name) || "";
    var name = countryDisplayName(rawName);
    if (!name || !hit) { tooltip.style.display = "none"; return; }
    tooltip.textContent = name + " — " + hit.pct.toFixed(1) + "%";
    tooltip.style.display = "block";
    var rect = wrap.getBoundingClientRect();
    var x = ev.clientX - rect.left + 14;
    var y = ev.clientY - rect.top + 14;
    // keep tooltip inside the wrap on the right/bottom edges
    if (x + 160 > rect.width) x = ev.clientX - rect.left - 170;
    tooltip.style.left = Math.max(0, x) + "px";
    tooltip.style.top = Math.max(0, y) + "px";
  }
  function hideWorldTooltip(){
    var tooltip = document.getElementById("hmWorldMapTooltip");
    if (tooltip) tooltip.style.display = "none";
  }

  function renderWorldLegend(nationVals, maxPct, topContCode){
    var host = document.getElementById("hmWorldMapLegend");
    if (!host) return;
    if (!nationVals.length || !topContCode) { host.style.display = "none"; return; }
    var stops = [];
    for (var i = 0; i <= 4; i++) {
      var t = i / 4;
      stops.push(window.helixMapFill(topContCode, t) + " " + (t * 100) + "%");
    }
    var minPct = getMinPct();
    host.style.display = "flex";
    host.innerHTML =
      "<span>" + (window.hx ? hx("Слабший", "Weaker") : "Weaker") + "</span>" +
      '<span class="hmWorldLegendBar" style="background:linear-gradient(90deg,' + stops.join(",") + ');"></span>' +
      "<span>" + (window.hx ? hx("Сильніший", "Stronger") : "Stronger") + "</span>" +
      '<span style="margin-left:6px;color:#6a6a75;">' + minPct.toFixed(1) + "%–" + maxPct.toFixed(1) + "%</span>";
  }

  async function jumpToTopRegion(){
    if (!worldState.g) { await renderWorldMap(window.__lastEnriched || []); }
    if (!worldState.topFeature || !worldState.path || !worldState.svg || !worldState.zoom) {
      var note = document.getElementById("hmWorldMapNote");
      if (note) note.textContent = (window.hx ? hx("Немає визначеної країни для найсильнішого сигналу.", "No mapped country for your strongest signal yet.") : "No mapped country for your strongest signal yet.");
      return;
    }
    var d3l = window.d3;
    var bounds = worldState.path.bounds(worldState.topFeature);
    var dx = bounds[1][0] - bounds[0][0], dy = bounds[1][1] - bounds[0][1];
    var cx = (bounds[0][0] + bounds[1][0]) / 2, cy = (bounds[0][1] + bounds[1][1]) / 2;
    var W = worldState.W, H = worldState.H;
    var scale = Math.max(1, Math.min(8, 0.7 / Math.max(dx / W, dy / H || 0.001)));
    var translate = [W / 2 - scale * cx, H / 2 - scale * cy];
    worldState.svg.transition().duration(500)
      .call(worldState.zoom.transform, d3l.zoomIdentity.translate(translate[0], translate[1]).scale(scale));
    showNationDetail(worldState.topFeature);
  }


  function jewishHits(enriched){
    var minPct = getMinPct();
    var langUk = false;
    try { langUk = (localStorage.getItem("helixmap_lang") || "uk") === "uk"; } catch(e){}
    return JEWISH_MARKERS.map(function(m){
      var pct = popPct(m.code, enriched);
      return { marker: m, pct: pct, label: langUk ? m.labelUk : m.label };
    }).filter(function(x){ return x.pct >= minPct; })
      .sort(function(a,b){ return b.pct - a.pct; });
  }

  function drawJewishMarkers(state, enriched, detailFn){
    if (!state || !state.markersG || !state.projection) return;
    var layer = getMapLayer();
    var show = (layer === "jewish" || layer === "both");
    var hits = show ? jewishHits(enriched) : [];
    var maxPct = 1;
    hits.forEach(function(h){ if (h.pct > maxPct) maxPct = h.pct; });
    var proj = state.projection;

    // These are approximate reference centers, not geographic distributions.
    // Use compact screen-space markers so they stay anchored to land instead of
    // becoming misleading degree-sized ellipses over seas and neighboring areas.
    hits.forEach(function(h){
      var p = proj([h.marker.lon, h.marker.lat]) || [-999, -999];
      h._x = p[0]; h._y = p[1];
      h._r = state === fullState && document.documentElement.dataset.hmUi === "scientific" ? 6 + 6 * Math.sqrt(h.pct / maxPct) : 3.5 + 6 * Math.sqrt(h.pct / maxPct);
      h._color = h.marker.color || "#e0c35a";
    });

    var sel = state.markersG.selectAll("g.hmJewMarker").data(hits, function(d){ return d.marker.code; });
    sel.exit().remove();
    var ent = sel.enter().append("g").attr("class", "hmJewMarker");
    ent.append("circle").attr("class", "hmJewHalo");
    ent.append("circle").attr("class", "hmJewBlob");
    var all = ent.merge(sel);
    all.classed("hmJewSelected", function(d){ return state.selectedCode === d.marker.code; })
      .attr("transform", null)
      .style("opacity", 1)
      .style("pointer-events", "all");
    all.select("circle.hmJewHalo")
      .attr("cx", function(d){ return d._x; })
      .attr("cy", function(d){ return d._y; })
      .attr("r", function(d){ return d._r + 3.5; })
      .attr("stroke", function(d){ return d._color; });
    all.select("circle.hmJewBlob")
      .attr("cx", function(d){ return d._x; })
      .attr("cy", function(d){ return d._y; })
      .attr("r", function(d){ return d._r; })
      .attr("fill", function(d){ return d._color; });

    all.on("click", function(ev, d){
      if (ev && ev.stopPropagation) ev.stopPropagation();
      state.selectedCode = d.marker.code;
      all.classed("hmJewSelected", function(x){ return x.marker.code === d.marker.code; });
      if (typeof detailFn === "function") detailFn(d);
      try {
        document.querySelectorAll(".hmJewListBtn").forEach(function(b){
          b.classList.toggle("active", b.getAttribute("data-code") === d.marker.code);
        });
      } catch(e){}
    });
    all.on("pointerenter", function(ev, d){
      var tipId = state === fullState ? "hmWorldMapFullTooltip" : "hmWorldMapTooltip";
      var tip = document.getElementById(tipId);
      var host = state === fullState ? document.getElementById("hmWorldMapFullSvg") : document.getElementById("hmWorldMapSvg");
      if (!tip || !host) return;
      tip.innerHTML = "<b>" + d.label + "</b> · " + d.pct.toFixed(1) + "% <span style='opacity:.7'>(" + d.marker.code + ")</span>";
      tip.style.display = "block";
      var rect = host.getBoundingClientRect();
      tip.style.left = Math.min(rect.width - 160, Math.max(0, (ev.clientX - rect.left) + 12)) + "px";
      tip.style.top = Math.max(0, (ev.clientY - rect.top) + 12) + "px";
      var wrap = host.parentElement;
      if (wrap && getComputedStyle(wrap).position === "static") wrap.style.position = "relative";
    });
    all.on("pointerleave", function(){
      var tipId = state === fullState ? "hmWorldMapFullTooltip" : "hmWorldMapTooltip";
      var tip = document.getElementById(tipId);
      if (tip) tip.style.display = "none";
    });

    // Soft light base for countries when jewish blobs visible (reference look)
    if (state.g) {
      var jewishMode = (layer === "jewish" || layer === "both");
      state.g.selectAll("path.hmCountryPath")
        .attr("opacity", layer === "jewish" ? 0.92 : 1)
        .attr("stroke", jewishMode ? "rgba(60,70,90,0.18)" : "rgba(255,255,255,0.08)");
    }
    state._jewHits = hits;
    if (state === fullState && state.svg && window.d3) scaleFullMarkers(window.d3.zoomTransform(state.svg.node()).k);
  }

  function focusJewishMarkers(state){
    if (!state || !state.svg || !state.zoom || !state._jewHits || !state._jewHits.length) return;
    var d3l = window.d3;
    var xs = [], ys = [];
    state._jewHits.forEach(function(h){ if (h._x > -900) { xs.push(h._x); ys.push(h._y); } });
    if (!xs.length) return;
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var pad = 80;
    var dx = Math.max(40, maxX - minX + pad * 2), dy = Math.max(40, maxY - minY + pad * 2);
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    var scale = Math.max(1, Math.min(5, 0.85 / Math.max(dx / state.W, dy / state.H)));
    var translate = [state.W / 2 - scale * cx, state.H / 2 - scale * cy];
    state.svg.transition().duration(450)
      .call(state.zoom.transform, d3l.zoomIdentity.translate(translate[0], translate[1]).scale(scale));
  }

  function showJewishDetailPanel(panelId, hit){
    var panel = document.getElementById(panelId);
    if (!panel || !hit) return;
    var meta = (typeof POP_META !== "undefined") ? POP_META.find(function(p){ return p.code === hit.marker.code; }) : null;
    var markerMeta = (typeof JEWISH_MARKERS !== "undefined" && Array.isArray(JEWISH_MARKERS))
      ? JEWISH_MARKERS.find(function(m){ return m.code === hit.marker.code; }) : null;
    var lang = (window.__helixLang || (window.HelixI18n && HelixI18n.getLang && HelixI18n.getLang()) || "uk");
    var name = (markerMeta && (lang === "en" ? markerMeta.label : markerMeta.labelUk))
      || (window.HelixI18n && HelixI18n.popName ? HelixI18n.popName(hit.marker.code, meta ? meta.name : hit.label) : (meta ? meta.name : hit.label));
    panel.style.display = "block";
    panel.innerHTML = "<b>" + name + "</b> — " + hit.pct.toFixed(1) + "%" +
      "<div class='note' style='margin-top:6px;'>" +
      (window.hx
        ? hx("Єврейський / діаспорний кластер панелі — не сучасна національність. На карті країн цей сигнал не заливає територію.",
             "Jewish / diaspora panel cluster — not a modern nationality. It does not fill a country on the Countries layer.")
        : "Jewish / diaspora panel cluster — not a modern nationality.") +
      "</div><div class='note' style='margin-top:4px;'>Code: <code>" + hit.marker.code + "</code></div>";
  }


  function paintWorld(enriched){
    if (!worldState.g || !worldState.features) return;
    var minPct = getMinPct();
    var nationVals = NATION_POP_MAP.map(function(n){ return { n: n, pct: nationPct(n, enriched) }; })
      .filter(function(x){ return x.pct >= minPct; });
    var maxPct = 1;
    var topEntry = null;
    nationVals.forEach(function(x){
      if (x.pct > maxPct) maxPct = x.pct;
      if (!topEntry || x.pct > topEntry.pct) topEntry = x;
    });
    var matched = new Map();
    nationVals.forEach(function(x){
      var f = findFeatureForNation(x.n, worldState.features);
      if (f) matched.set(f, x);
      if (topEntry && x === topEntry) worldState.topFeature = f || worldState.topFeature;
    });
    worldState.matched = matched;
    var layer = getMapLayer();
    var showCountries = (layer === "countries" || layer === "both");
    worldState.g.selectAll("path.hmCountryPath")
      .attr("fill", function(d){
        var empty = document.documentElement.classList.contains("helix-light") ? "#f8fafc" : "#1a2233";
        if (!showCountries) return empty;
        var hit = matched.get(d);
        if (!hit) return empty;
        return window.helixMapFill(nationContinent(hit.n), hit.pct / maxPct);
      });
    if (showCountries) renderWorldLegend(nationVals, maxPct, topEntry ? nationContinent(topEntry.n) : null);
    else {
      var leg = document.getElementById("hmWorldMapLegend");
      if (leg) leg.style.display = "none";
    }
    drawJewishMarkers(worldState, enriched, function(hit){ showJewishDetailPanel("hmWorldMapDetail", hit); });
  }

  function showNationDetail(feature){
    var panel = document.getElementById("hmWorldMapDetail");
    if (!panel) return;
    var nation = findNationForFeature(feature);
    var enriched = window.__lastEnriched || [];
    var title = countryDisplayName((feature.properties && feature.properties.name) || "");
    if (!nation) {
      panel.style.display = "block";
      panel.innerHTML = "<b>" + title + "</b><div class='note' style='margin-top:6px;'>" +
        (window.hx ? hx("У поточному наборі даних цій країні не відповідає код популяції.", "No direct population code maps to this country in the current dataset.")
                   : "No direct population code maps to this country.") + "</div>";
      return;
    }
    var rows = nation.pops.map(function(code){
      var r = enriched.find(function(x){ return x.pop === code; });
      var meta = (typeof POP_META !== "undefined") ? POP_META.find(function(p){ return p.code === code; }) : null;
      return { code: code, name: helixPopDisplayName(code, meta ? meta.name : code), pct: r ? r.pct : 0 };
    }).filter(function(r){ return r.pct > 0; }).sort(function(a, b){ return b.pct - a.pct; });
    var total = rows.reduce(function(s, r){ return s + r.pct; }, 0);
    panel.style.display = "block";
    panel.innerHTML = "<b>" + title + "</b> — " + total.toFixed(1) + "%" +
      (rows.length
        ? "<table class='sigTable' style='margin-top:8px;'><tr><th>" +
          (window.hx ? hx("Популяція", "Population") : "Population") + "</th><th>%</th></tr>" +
          rows.map(function(r){ return "<tr><td>" + r.name + "</td><td>" + r.pct.toFixed(1) + "%</td></tr>"; }).join("") +
          "</table>"
        : "<div class='note' style='margin-top:6px;'>" +
          (window.hx ? hx("Немає виявленого сигналу для цієї країни у вашому результаті.", "No detected signal for this country in your result.")
                     : "No detected signal for this country in your result.") + "</div>");
  }


  window.__helixWorldRepaint = function(){
    var enriched = window.__lastEnriched || [];
    try { paintWorld(enriched); } catch(e){}
    try { paintFullWorld(enriched); } catch(e2){}
    try { fillFullNationList(enriched); } catch(e3){}
  };

  // -------- Full-page World Map instance (same NATION_POP_MAP, larger SVG) --------
  var fullState = { svg: null, g: null, zoom: null, features: null, path: null, W: 1200, H: 620, matched: null, topFeature: null };

  // Display-only gradient. Country footprints and reference points are distinct sources.
  var gradientCache = new Map();
  var gradientRows = null;
  function refreshMotionLayer(){
    if(!fullState.motion)return;
    var gradient=fullState.g.classed('hm009GradientActive');
    var url=gradient && fullState.gradientImage ? fullState.gradientImage.attr('href') : null;
    fullState.motion.invalidate(url,gradientOpacity()/100,gradientBorders(),
      Number(gradientRead('hm_atlas_line','1.05')));
  }
  var gradientControls = null;
  function gradientRead(key, fallback){ try { return localStorage.getItem(key) || fallback; } catch(e){ return fallback; } }
  function gradientWrite(key, value){ try { localStorage.setItem(key, String(value)); } catch(e){} }
  var atlas=null;
  function atlasMode(){
    if(document.documentElement.dataset.hmUi!=='scientific')return 'country';
    var m=gradientRead('helixmap_gradient_mode','gradient');
    return m==='country'||m==='similarity'?m:'gradient';
  }
  function similarityMode(){return atlasMode()==='similarity';}
  function gradientMode(){return atlasMode()!=='country';}
  function atlasContrast(t){
    var n=Math.max(.6,Math.min(1.6,Number(gradientRead('hm_atlas_contrast','100'))/100||1));
    return Math.pow(Math.max(0,Math.min(1,t)),n);
  }
  function gradientRadius(){ var n=Number(gradientRead('helixmap_gradient_radius','1800')); return [600,900,1200,1800,2600].indexOf(n)>=0?n:1800; }
  function gradientBlendDiaspora(){ return similarityMode() || gradientRead('helixmap_gradient_diaspora','yes') === 'yes'; }
  function gradientOpacity(){ var n=Number(gradientRead('helixmap_gradient_opacity','95')); return Number.isFinite(n)?Math.max(25,Math.min(100,n)):95; }
  function gradientBorders(){ return gradientRead('helixmap_gradient_borders','yes') !== 'no'; }
  function gradientText(en, uk){ return document.documentElement.lang.toLowerCase().startsWith('uk') ? uk : en; }
  function gradientPalette(selected){
    // A single sequential scale is required for a continuous scalar field.
    // The legacy multicolor 'classic' palette uses the purple sequential fallback here.
    var theme=selected||getMapTheme();
    if(theme==='ocean')return [[219,244,255],[42,178,204],[17,54,144]];
    if(theme==='emerald')return [[220,251,235],[55,193,146],[1,83,77]];
    if(theme==='sunset')return [[255,235,192],[245,117,98],[141,28,103]];
    return theme==='blue'?[[219,234,254],[103,159,239],[21,67,167]]:theme==='heat'?[[255,236,207],[242,145,64],[164,37,24]]:[[222,230,255],[151,123,244],[56,6,174]];
  }
  function gradientRGB(t, colors){
    t=Math.max(0,Math.min(1,t)); var k=t<.5?0:1, f=t*2-k;
    return colors[k].map(function(v,i){return Math.round(v+(colors[k+1][i]-v)*f);});
  }
  // Display anchors only. Broad or admixed groups with no single geographic
  // reference (including JEW) must never be assigned to one country.
  var regionalCenters={
    LEV:[36.2,33.9], CAU:[44.5,42.3], IRAN:[53.7,32.4], ANAT:[34.5,39], MAG:[4,34],
    NW_EUR:[8,52], S_EUR:[12,43], E_EUR:[27,53], SE_EUR:[21,43],
    WAFR:[-1,10], EAFR:[37,4], CAFR:[21,1], SAFR:[24,-24],
    SAS:[77,23], EAS_CORE:[112,34], ALT:[88,51], MEL:[145,-6], AUS:[134,-25]
  };
  // The national table is useful for country totals, but its Russian entry
  // covers populations separated by thousands of kilometres.
  var populationCenters={
    RUS:[38,56], DAG:[47,43], ADY:[40,44.6], ALT:[86,51], SIB:[94,60], YAK:[129,63]
  };
  function gradientPoints(matched, enriched, layer, blend){
    var result=[], represented=new Set(), threshold=getMinPct();
    var countries=layer==='countries'||layer==='both';
    function markRegion(code){
      var row=enriched.find(function(r){return r.pop===code;});
      if(!row||!(row.pct>0))return;
      represented.add(row.region||(typeof regionOfPop==='function'&&regionOfPop(code)));
    }
    if(countries) enriched.forEach(function(row){
      var c=populationCenters[row.pop];
      if(!c||!Number.isFinite(row.pct)||row.pct<=0||row.pct<threshold)return;
      markRegion(row.pop);
      result.push({lon:c[0],lat:c[1],pct:row.pct,kind:'population',code:row.pop});
    });
    if(countries) matched.forEach(function(hit,feature){
      if(!Number.isFinite(hit.pct)||hit.pct<=0)return;
      if(hit.n.pops.every(function(code){return populationCenters[code];}))return;
      if(!feature.geometry)return;
      hit.n.pops.forEach(markRegion);
      result.push({feature:feature,pct:hit.pct,kind:'country',code:hit.n.names[0]});
    });
    // A regional result can survive the model's population quality filters.
    // Show it only when no more specific result already represents that region.
    if(countries && enriched===window.__lastEnriched) (window.__lastRegEnriched||[]).forEach(function(row){
      var c=regionalCenters[row.region];
      if(!c||represented.has(row.region)||!Number.isFinite(row.pct)||row.pct<=0||row.pct<threshold)return;
      result.push({lon:c[0],lat:c[1],pct:row.pct,kind:'region',code:row.region});
    });
    if(blend&&(layer==='jewish'||layer==='both')) {
      jewishHits(enriched).forEach(function(hit){
        if(!Number.isFinite(hit.pct)||hit.pct<=0)return;
        result.push({lon:hit.marker.lon,lat:hit.marker.lat,pct:hit.pct,kind:'diaspora',code:hit.marker.code});
      });
    }
    return result;
  }
  function gradientRaster(points,radius){
    if(!points.length)return null;
    var colors=gradientPalette();
    var key=JSON.stringify([points.map(function(p){return [p.kind,p.code,p.lon,p.lat,p.pct,p.strength];}),radius,colors,atlasContrast(.5)]);
    if(gradientCache.has(key)){
      var cached=gradientCache.get(key);
      gradientCache.delete(key);
      gradientCache.set(key,cached);
      return cached;
    }
    var palette=Array.from({length:1024},function(_,i){return gradientRGB(atlasContrast(i/1023),colors);});
    var url=window.HelixMapGradient.render(points,radius,fullState.projection,fullState.W,fullState.H,palette);
    if(gradientCache.size>=4)gradientCache.delete(gradientCache.keys().next().value);
    gradientCache.set(key,url);
    return url;
  }
  function gradientEnsureLayer(){
    if(fullState.gradientG && fullState.gradientG.node().parentNode === fullState.g.node() && fullState.gradientG.node().isConnected)return;
    // Rebuild stale handles rather than painting into a detached SVG.
    fullState.gradientG = fullState.gradientImage = fullState.gradientBoundary = null;
    fullState.svg.selectAll('#hm009LandClip').remove();
    var id='hm009LandClip';
    fullState.svg.append('defs').append('clipPath').attr('id',id).attr('clipPathUnits','userSpaceOnUse')
      .append('path').attr('d',fullState.landPath).attr('clip-rule','evenodd');
    // Both the raster and border overlay share the zoom transform with the original paths.
    var group=fullState.g.insert('g','.hmJewMarkers').attr('class','hm009GradientLayer').attr('pointer-events','none');
    fullState.gradientG=group;
    group.append('path').attr('class','hmLandBase').attr('d',fullState.landPath).attr('fill-rule','evenodd');
    fullState.gradientImage=group.append('image').attr('width',fullState.W).attr('height',fullState.H).attr('clip-path','url(#'+id+')').attr('preserveAspectRatio','none');
    group.append('path').attr('class','hmCoast').attr('d',fullState.landPath).attr('fill','none').attr('vector-effect','non-scaling-stroke');
    fullState.gradientBoundary=group.append('g').attr('class','hm009GradientBorders').append('path').attr('d',fullState.borderPath).attr('fill','none').attr('vector-effect','non-scaling-stroke');
  }
  function gradientUpdateControls(){
    if(!gradientControls)return;
    var on=gradientMode();
    gradientControls.group.setAttribute('aria-label',gradientText('Map visualization','Візуалізація карти'));
    gradientControls.gradient.textContent=gradientText('Contribution','Внесок');
    gradientControls.similarity.textContent=gradientText('Similarity','Подібність');
    gradientControls.country.textContent=gradientText('Countries','Країни');
    [gradientControls.gradient,gradientControls.similarity,gradientControls.country].forEach(function(b,i){
      var active=atlasMode()===['gradient','similarity','country'][i];
      b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));
    });
    gradientControls.settings.hidden=!on;
    gradientControls.hint.textContent=gradientText('Color fades beyond each country’s outline. Regional, population and diaspora signals fade from approximate points. Select a country or point for details.','Колір блідне з відстанню від меж країни. Для регіонів, популяцій та діаспор відлік іде від умовних точок. Натисніть країну або точку, щоб переглянути деталі.');
    gradientControls.radiusLabel.textContent=gradientText('Fade distance','Відстань згасання');
    gradientControls.radius.value=String(gradientRadius());
    gradientControls.borders.checked=gradientBorders();gradientControls.borderLabel.textContent=gradientText('Show borders','Показати кордони');
    var toggle=gradientControls.borderToggle;
    toggle.hidden=false;
    toggle.setAttribute('aria-pressed',String(gradientBorders()));
    toggle.setAttribute('aria-label',gradientText('Country borders','Кордони країн'));
    toggle.title=gradientBorders()?gradientText('Hide borders','Приховати кордони'):gradientText('Show borders','Показати кордони');
    gradientControls.blend.checked=gradientBlendDiaspora();
    gradientControls.blendLabel.textContent=gradientText('Show Jewish diaspora gradient','Градієнт єврейських діаспор');
    gradientControls.blend.parentElement.style.setProperty('display',similarityMode()||getMapLayer()==='countries'?'none':'flex','important');
    gradientControls.opacityLabel.textContent=gradientText('Color opacity','Непрозорість кольору');
    gradientControls.opacity.value=String(gradientOpacity());
    gradientControls.opacityValue.textContent=gradientOpacity()+'%';
    gradientControls.method.textContent=gradientText('Experimental. The color scale boosts small contributions relative to the strongest visible signal. Where population detail is unavailable, a regional estimate may appear. Shading is not a local genetic measurement.','Експеримент. Шкала підсилює малі внески відносно найбільшого видимого сигналу. Якщо немає даних про конкретні популяції, карта може показати оцінку регіону. Колір не є локальним генетичним вимірюванням.');
    if(similarityMode()){
      gradientControls.hint.textContent=gradientText('Darker areas indicate closer references. Each country uses its smallest eligible distance. Click for SNP counts.','Темніший колір означає ближчий референс. Для країни взято найменшу доступну відстань. Натисніть, щоб побачити кількість SNP.');
      gradientControls.method.textContent=gradientText('Relative scale across mapped Oracle A/B references. The SNP sets may differ. Distances do not measure ancestry percentages.','Відносна шкала для референсів Oracle рівнів A та B на карті. Набори SNP можуть відрізнятися. За відстанню не можна визначити відсоток походження.');
    }
    if(atlas)atlas.sync();
  }
  function updateMapScale(transform){
    var bar=document.querySelector('.hmMapDistance');
    if(!bar||!fullState.projection)return;
    var cx=fullState.W/2, cy=fullState.H/2;
    function at(x){return fullState.projection.invert(transform.invert([x,cy]));}
    // Local scale at viewport centre, sampled over a short horizontal segment.
    var km=6371*window.d3.geoDistance(at(cx-1),at(cx+1))/2;
    bar.hidden=!(km>0 && Number.isFinite(km));
    if(bar.hidden)return;
    var limit=km*fullState.W*.19;
    var base=Math.pow(10,Math.floor(Math.log10(limit)));
    var distance=base*[8,6,5,4,3,2,1.5,1].find(function(n){return n*base<=limit;});
    bar.style.width=(100*distance/km/fullState.W)+'%';
    var unit=gradientText(' km',' км');
    bar.title=gradientText('Approximate scale at map center','Приблизний масштаб у центрі карти');
    bar.children[1].textContent=distance/2;
    bar.children[2].textContent=distance+unit;
  }
  function gradientWire(){
    if(gradientControls)return;
    var canvas=document.querySelector('.hm008MapCanvas'), layers=document.getElementById('hm008MapLayers');if(!canvas||!layers)return;
    function el(tag,cls){var e=document.createElement(tag);if(cls)e.className=cls;return e;}
    var tools=el('div','hmMapZoom'), scale=el('div','hmMapDistance');
    scale.append(el('span'),el('span'),el('span'));
    scale.firstChild.textContent='0';
    scale.hidden=true;
    ['in','out','reset'].forEach(function(action,i){
      var original=document.querySelector('[data-wzoom-full="'+action+'"]');
      if(!original)return;
      var button=el('button');button.type='button';button.textContent=['+','−',''][i];
      if(action==='reset')button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/></svg>';
      button.title=original.title;button.setAttribute('aria-label',original.title);
      button.onclick=function(){original.click();};
      tools.append(button);
    });
    var borderToggle=el('button','hmBorderToggle');
    borderToggle.type='button';
    borderToggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/></svg>';
    borderToggle.onclick=function(){check.click();};
    tools.append(borderToggle);
    canvas.append(tools,scale);
    var group=el('div','hm009Mode modeTabs'), a=el('button','modeTab'), b=el('button','modeTab');group.setAttribute('role','group');a.type=b.type='button';var sim=el('button','modeTab');sim.type='button';
    group.append(a,sim,b);canvas.append(group);
    var settings=el('div','hm009Settings'), label=el('label'), select=el('select','hm008Search');select.id='hm009Radius';label.htmlFor=select.id;[600,900,1200,1800,2600].forEach(function(n){var o=el('option');o.value=String(n);o.textContent=n+' km';select.append(o);});
    var borderRow=el('label','hm009BorderRow'), check=el('input'), borderLabel=el('span');check.type='checkbox';borderRow.append(check,borderLabel);
    var blendRow=el('label','hm009BorderRow'), blend=el('input'), blendLabel=el('span');blend.type='checkbox';blendRow.append(blend,blendLabel);
    var opacityLabel=el('label','hm010OpacityLabel'), opacity=el('input','hm010Opacity'), opacityValue=el('output');opacity.type='range';opacity.id='hm010Opacity';opacity.min='25';opacity.max='100';opacity.step='5';opacityLabel.htmlFor=opacity.id;opacityValue.htmlFor=opacity.id;
    var opacityRow=el('div','hm010OpacityRow');opacityRow.append(opacity,opacityValue);
    var hint=el('p','note hm009MapHint');hint.hidden=true;canvas.parentElement.insertBefore(hint,document.getElementById('hmWorldMapFullHint'));
    var method=el('p','hm008Note hm009Method'), status=el('p','hm008Note hm009Status');status.setAttribute('aria-live','polite');settings.append(label,select,borderRow,blendRow,opacityLabel,opacityRow,method,status);layers.append(settings);
    gradientControls={group:group,gradient:a,country:b,settings:settings,radiusLabel:label,radius:select,borders:check,borderLabel:borderLabel,blend:blend,blendLabel:blendLabel,opacity:opacity,opacityLabel:opacityLabel,opacityValue:opacityValue,method:method,status:status,hint:hint};
    gradientControls.borderToggle=borderToggle;
    gradientControls.similarity=sim;
    sim.onclick=function(){gradientWrite('helixmap_gradient_mode','similarity');repaint();};
    atlas=window.HelixAtlas.create({canvas:canvas,state:fullState,tr:gradientText,read:gradientRead,write:gradientWrite,
      controls:gradientControls,repaint:repaint,refreshMotion:refreshMotionLayer,mode:atlasMode,layer:getMapLayer,setLayer:setMapLayer,
      borders:gradientBorders,markers:JEWISH_MARKERS,centers:populationCenters,nations:NATION_POP_MAP,
      findFeature:findFeatureForNation,countryName:countryDisplayName,pointLabel:pointLabel,palette:gradientPalette,
      getTheme:getMapTheme,theme:function(v){
        var select=document.getElementById('hmMapThemeSelect');select.value=v;
        select.dispatchEvent(new Event('change',{bubbles:true}));
      }});

    function repaint(){
      var rows=window.__lastEnriched||[];
      paintFullWorld(rows);fillFullNationList(rows);
    }
    a.addEventListener('click',function(){gradientWrite('helixmap_gradient_mode','gradient');repaint();});b.addEventListener('click',function(){gradientWrite('helixmap_gradient_mode','country');repaint();});
    select.addEventListener('change',function(){gradientWrite('helixmap_gradient_radius',select.value);repaint();});check.addEventListener('change',function(){gradientWrite('helixmap_gradient_borders',check.checked?'yes':'no');repaint();});
    blend.addEventListener('change',function(){gradientWrite('helixmap_gradient_diaspora',blend.checked?'yes':'no');repaint();});
    opacity.addEventListener('input',function(){gradientWrite('helixmap_gradient_opacity',opacity.value);opacityValue.textContent=gradientOpacity()+'%';if(fullState.gradientImage)fullState.gradientImage.attr('opacity',gradientOpacity()/100);});
    opacity.addEventListener('change',refreshMotionLayer);
    new MutationObserver(function(){gradientUpdateControls();if(fullState.g&&fullState.g.node().isConnected)paintFullWorld(window.__lastEnriched||[]);}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-hm-ui']});gradientUpdateControls();
  }
  function gradientLegend(points){
    var host=document.getElementById('hmWorldMapFullLegend');if(!host)return;
    if(!points.length){host.style.display='none';return;}
    var colors=gradientPalette().map(function(c){return 'rgb('+c.join(',')+')';});
    host.style.display='flex';host.replaceChildren();
    var title=document.createElement('b');title.textContent=similarityMode()?gradientText('Relative similarity','Відносна подібність'):gradientText('Relative model signal','Відносний сигнал моделі');
    var row=document.createElement('div');row.className='hm009LegendRow';var lo=document.createElement('span'),hi=document.createElement('span'),bar=document.createElement('span');lo.textContent=gradientText('Low','Слабкий');hi.textContent=gradientText('High','Сильний');bar.className='hmWorldLegendBar';bar.style.background='linear-gradient(90deg,'+colors.join(',')+')';if(similarityMode()){lo.textContent=gradientText('Farther','Далі');hi.textContent=gradientText('Closer','Ближче');}row.append(lo,bar,hi);host.append(title,row);
  }
  function pointLabel(p){
    var name, kind;
    if(p.kind==='region'){
      var reg=typeof REGION_META!=='undefined' && REGION_META.find(function(r){return r.code===p.code;});
      name=reg?reg.name:p.code;
      if(window.HelixI18n && window.HelixI18n.regionName)name=window.HelixI18n.regionName(p.code,name);
      kind=gradientText('Region','Регіон');
    }else if(p.kind==='diaspora'){
      var marker=JEWISH_MARKERS.find(function(m){return m.code===p.code;});
      name=gradientText(marker.label,marker.labelUk);
      kind=gradientText('Diaspora','Діаспора');
    }else{
      var pop=typeof POP_META!=='undefined' && POP_META.find(function(r){return r.code===p.code;});
      name=pop?helixPopDisplayName(p.code,pop.name):p.code;
      kind=gradientText('Population','Популяція');
    }
    return kind+' · '+name+' — '+(p.dist!=null?'d = '+p.dist.toFixed(4):p.pct.toFixed(1)+'%');
  }
  function focusPoint(p){
    showPointDetail(p);
    var center=fullState.projection([p.lon,p.lat]), k=5;
    fullState.svg.transition().duration(350).call(fullState.zoom.transform,
      window.d3.zoomIdentity.translate(fullState.W/2,fullState.H/2).scale(k).translate(-center[0],-center[1]));
  }
  function showPointDetail(p){
    if(atlas && atlas.card(null,p))return;
    if(p.kind==='diaspora'){
      var marker=JEWISH_MARKERS.find(function(m){return m.code===p.code;});
      showJewishDetailPanel('hmWorldMapFullDetail',{marker:marker,pct:p.pct});
      return;
    }
    var panel=document.getElementById('hmWorldMapFullDetail');if(!panel)return;
    var title=document.createElement('b'), note=document.createElement('div');
    title.textContent=pointLabel(p);note.className='note';
    note.textContent=p.kind==='region'
      ?gradientText('Regional total only. No more specific population was mapped for this region.','Це підсумок регіону. Для нього немає точнішої популяційної прив’язки на карті.')
      :gradientText('Approximate reference location for this population.','Умовне розташування референсної популяції.');
    panel.replaceChildren(title,note);panel.style.display='block';
  }
  function drawGradientPoints(points){
    var pins=points.filter(function(p){return p.kind!=='country';});
    fullState.pins=pins;
    fullState.strongest=points.reduce(function(best,p){return !best||(similarityMode()?p.dist<best.dist:p.pct>best.pct)?p:best;},null);
    if(gradientControls){
      var key=document.createElement('span');
      key.className='hmPointKey';
      [['region','Region','Регіон'],['population','Population','Популяція'],['diaspora','Jewish diaspora','Єврейська діаспора']].forEach(function(entry){
        if(!pins.some(function(p){return p.kind===entry[0];}))return;
        var item=document.createElement('span');
        item.className='hmPoint-'+entry[0];
        item.textContent=gradientText(entry[1],entry[2]);
        key.append(item);
      });
      if(!similarityMode() && getMapLayer()==='countries' && jewishHits(window.__lastEnriched||[]).some(function(h){return h.pct>0;})){
        var action=document.createElement('button');
        action.type='button';
        action.textContent=gradientText('Include Jewish diasporas','Додати єврейські діаспори');
        action.onclick=function(){setMapLayer('both');};
        key.append(action);
      }
      if(key.childElementCount)gradientControls.hint.prepend(key);
    }
    fullState.gradientG.selectAll('circle.hmSignalPoint').data(pins,function(p){return p.kind+p.code;})
      .join('circle').attr('class',function(p){return 'hmSignalPoint hmPoint-'+p.kind;})
      .attr('cx',function(p){return fullState.projection([p.lon,p.lat])[0];})
      .attr('cy',function(p){return fullState.projection([p.lon,p.lat])[1];})
      .attr('r',5/window.d3.zoomTransform(fullState.svg.node()).k)
      .attr('role','button').attr('tabindex',0).attr('aria-label',pointLabel)
      .on('click',function(ev,p){ev.stopPropagation();showPointDetail(p);})
      .on('keydown',function(ev,p){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();showPointDetail(p);}})
      .on('pointermove',function(ev,p){positionMapTooltip(ev,pointLabel(p));})
      .on('pointerleave',hideFullWorldTooltip);
  }
  function gradientPaint(matched,showCountries,enriched,layer,sources){
    fullState.pins=[];
    fullState.strongest=null;
    hideFullWorldTooltip();
    gradientWire();gradientUpdateControls();
    var blend=gradientBlendDiaspora();
    var active=gradientMode()&&(showCountries||(blend&&layer==='jewish'));
    var mapHost=document.getElementById('hmWorldMapFullSvg');
    if(mapHost)mapHost.classList.remove('hm009GradientShown');
    if(gradientControls)gradientControls.hint.hidden=true;
    if(!active){if(fullState.gradientG)fullState.gradientG.attr('display','none');fullState.g.classed('hm009GradientActive',false).classed('hm009HideBorders',false);if(gradientControls)gradientControls.status.textContent=gradientMode()?gradientText('Select Countries or Both, or enable diaspora blending.','Оберіть Країни, Обидва або увімкніть згладжування діаспор.'):'';return false;}
    try{
      gradientEnsureLayer();var points=sources.filter(function(p){return blend||p.kind!=='diaspora';}),url=gradientRaster(points,gradientRadius());
      if (!url && points.length) throw new Error('Positive proxy signals but no gradient raster');
      fullState.gradientG.attr('display',null);
      fullState.gradientImage.attr('opacity',gradientOpacity()/100).attr('display',url?null:'none');
      if(fullState.gradientImage.attr('href')!==url)fullState.gradientImage.attr('href',url||null);
      fullState.gradientG.select('.hm009GradientBorders').attr('display',gradientBorders()?null:'none');
      fullState.g.classed('hm009GradientActive',true).classed('hm009HideBorders',!gradientBorders());
      drawGradientPoints(points);
      gradientLegend(points);
      if(mapHost)mapHost.classList.add('hm009GradientShown');
      if(gradientControls)gradientControls.hint.hidden=false;
      if(gradientControls)gradientControls.status.textContent=points.length?gradientText('Gradient sources: ','Джерел градієнта: ')+points.length+' · '+gradientRadius()+gradientText(' km',' км'):similarityMode()?gradientText('No eligible distances in this layer.','У цьому шарі немає доступних відстаней.'):gradientText('No positive mapped signals at the current threshold.','Немає позитивних зіставлених сигналів за поточного порога.');
      return true;
    }catch(e){
      fullState.pins=[];fullState.strongest=null;
      console.warn('HelixMap gradient rendering failed',e);if(fullState.gradientG)fullState.gradientG.attr('display','none');fullState.g.classed('hm009GradientActive',false).classed('hm009HideBorders',false);
      if(gradientControls)gradientControls.status.textContent=gradientText('Gradient unavailable; showing country map.','Градієнт недоступний; показано карту країн.');return false;
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',gradientWire);else gradientWire();

  function scaleFullMarkers(k){
    if(fullState.gradientG)fullState.gradientG.selectAll('.hmSignalPoint').attr('r',5/k);
    if (!fullState.markersG) return;
    var scale = document.documentElement.dataset.hmUi === "scientific" ? Math.max(1,k) : 1;
    fullState.markersG.selectAll("circle.hmJewBlob").attr("r",function(d){return d._r/scale;});
    fullState.markersG.selectAll("circle.hmJewHalo").attr("r",function(d){return (d._r+3.5)/scale;});
  }

  async function renderFullWorldMap(enriched){
    var host = document.getElementById("hmWorldMapFullSvg");
    var note = document.getElementById("hmWorldMapFullNote");
    if (!host) return;
    gradientWire(); gradientUpdateControls();
    // The signal list does not depend on loading the external basemap.
    fillFullNationList(enriched);
    if (!fullState.g || !fullState.g.node().isConnected) {
      try {
        if (note) note.textContent = (window.hx ? hx("Завантаження карти світу…", "Loading world map…") : "Loading world map…");
        await ensureWorldLibs();
      } catch (e) {
        host.innerHTML = "<div class='note' style='padding:14px;'>" +
          (window.hx ? hx("Не вдалося завантажити карту світу — потрібне інтернет-з'єднання.", "Could not load the world map — an internet connection is required.")
                     : "Could not load the world map — an internet connection is required.") + "</div>";
        if (note) note.textContent = "";
        return;
      }
      // Multiple navigation/result events can await the same library promise.
      // A preceding continuation may already have built the live SVG.
      if (fullState.g && fullState.g.node().isConnected) {
        var latest = window.__lastEnriched || enriched;
        paintFullWorld(latest);
        fillFullNationList(latest);
        return;
      }
      fullState.gradientG = fullState.gradientImage = fullState.gradientBoundary = null;
      var d3l = window.d3, topojson = window.topojson;
      var topo = window.__HELIX_WORLD_TOPO;
      var objKey = topo.objects.countries ? "countries" : Object.keys(topo.objects)[0];
      var geo = topojson.feature(topo, topo.objects[objKey]);
      fullState.features = geo.features;
      var W = 1200, H = 620;
      if(fullState.motion)fullState.motion.destroy();
      host.innerHTML = "";
      var svg = d3l.select(host).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("preserveAspectRatio", "xMidYMid meet");
      var g = svg.append("g");
      var projection = d3l.geoNaturalEarth1().fitSize([W, H], geo);
      var path = d3l.geoPath(projection);
      g.selectAll("path").data(geo.features).enter().append("path")
        .attr("d", path)
        .attr("class", "hmCountryPath")
        .attr("fill", document.documentElement.classList.contains("helix-light") ? "#f8fafc" : "#1a2233")
        .attr("stroke", "rgba(60,70,90,0.18)")
        .attr("stroke-width", 0.4)
        .on("click", function(ev, d){ showFullNationDetail(d); })
        .on("pointermove", function(ev, d){ showFullWorldTooltip(ev, d); })
        .on("pointerleave", hideFullWorldTooltip);
      var markersG = g.append("g").attr("class", "hmJewMarkers");
      var zoomB = d3l.zoom().scaleExtent([1, 14]);
      svg.call(zoomB);
      fullState.svg = svg; fullState.g = g; fullState.zoom = zoomB;
      fullState.path = path; fullState.projection = projection;
      var countries=topo.objects[objKey];
      fullState.landPath=path(topojson.merge(topo,countries.geometries));
      fullState.borderPath=path(topojson.mesh(topo,countries,function(a,b){return a!==b;}));
      gradientCache.clear();
      fullState.markersG = markersG;
      fullState.W = W; fullState.H = H;
      fullState.motion=window.HelixMapMotion.create(fullState,host,{
        markers:function(k){scaleFullMarkers(k);if(atlas)atlas.scaleLabels(k);},
        scale:updateMapScale,hideTooltip:hideFullWorldTooltip,
        labels:function(){if(atlas)atlas.updateLabels();}
      });
      updateMapScale(d3l.zoomIdentity);

      document.querySelectorAll("[data-wzoom-full]").forEach(function(btn){
        if (btn.__wired) return;
        btn.__wired = true;
        btn.addEventListener("click", function(){
          var t = btn.getAttribute("data-wzoom-full");
          if (t === "in") svg.transition().duration(200).call(zoomB.scaleBy, 1.5);
          else if (t === "out") svg.transition().duration(200).call(zoomB.scaleBy, 1 / 1.5);
          else svg.transition().duration(300).call(zoomB.transform, d3l.zoomIdentity);
        });
      });
      var jumpBtn = document.getElementById("hmWorldFullJumpTop");
      if (jumpBtn && !jumpBtn.__wired) {
        jumpBtn.__wired = true;
        jumpBtn.addEventListener("click", function(){ jumpToTopRegionFull(); });
      }
      var jewBtn = document.getElementById("hmWorldFullJumpJew");
      if (jewBtn && !jewBtn.__wired) {
        jewBtn.__wired = true;
        jewBtn.addEventListener("click", function(){
          var layer = getMapLayer();
          if (layer === "countries") setMapLayer("both");
          setTimeout(function(){ focusJewishMarkers(fullState); }, 50);
        });
      }
    }
    enriched = window.__lastEnriched || enriched;
    paintFullWorld(enriched);
    fillFullNationList(enriched);
    if (note) note.textContent = gradientText('Click a country or point for details.','Натисніть країну або точку для перегляду деталей.');
  }

  function showFullWorldTooltip(ev, d){
    if(fullState.motion && fullState.motion.moving())return;
    var tooltip = document.getElementById("hmWorldMapFullTooltip");
    var host = document.getElementById("hmWorldMapFullSvg");
    if (!tooltip || !host) return;
    var hit = getMapLayer()!=='jewish' && fullState.matched && fullState.matched.get(d);
    var rawName = (d.properties && d.properties.name) || "";
    var name = countryDisplayName(rawName);
    if (!name || !hit) { tooltip.style.display = "none"; return; }
    positionMapTooltip(ev,name + " — " + (hit.dist!=null?'d = '+hit.dist.toFixed(4):hit.pct.toFixed(1)+'%'));
  }
  function positionMapTooltip(ev,label){
    var tooltip=document.getElementById('hmWorldMapFullTooltip'),host=document.getElementById('hmWorldMapFullSvg');
    if(!tooltip||!host)return;
    if(tooltip.textContent!==label)tooltip.textContent=label;
    if(tooltip.style.display!=='block')tooltip.style.display = "block";
    var rect = host.getBoundingClientRect();
    var x = ev.clientX - rect.left + 14;
    var y = ev.clientY - rect.top + 14;
    if (x + tooltip.offsetWidth > rect.width) x = ev.clientX - rect.left - tooltip.offsetWidth - 12;
    if (y + tooltip.offsetHeight > rect.height) y = ev.clientY - rect.top - tooltip.offsetHeight - 12;
    tooltip.style.left = Math.max(0, x) + "px";
    tooltip.style.top = Math.max(0, y) + "px";
    // position relative to the svg host parent
    var wrap = host.parentElement;
    if (wrap && getComputedStyle(wrap).position === "static") wrap.style.position = "relative";
  }
  function hideFullWorldTooltip(){
    var tooltip = document.getElementById("hmWorldMapFullTooltip");
    if (tooltip) tooltip.style.display = "none";
  }

  function fullMapFill(cont, intensity){
    if (document.documentElement.dataset.hmUi === "scientific"){
      intensity=atlasContrast(intensity);
      if(['ocean','emerald','sunset'].includes(getMapTheme()))return 'rgb('+gradientRGB(intensity,gradientPalette()).join(',')+')';
    }
    if (document.documentElement.dataset.hmUi === "scientific" && getMapTheme() === "purple") {
      var t = Math.max(0,Math.min(1,intensity || 0));
      return "hsl(258,72%," + (94-55*Math.pow(t,0.72)) + "%)";
    }
    return window.helixMapFill(cont,intensity);
  }

  function renderFullWorldLegend(nationVals, maxPct, topContCode){
    var host = document.getElementById("hmWorldMapFullLegend");
    if (!host) return;
    if (!nationVals.length || !topContCode) { host.style.display = "none"; return; }
    var stops = [];
    for (var i = 0; i <= 4; i++) {
      var t = i / 4;
      stops.push(fullMapFill(topContCode, t) + " " + (t * 100) + "%");
    }
    var minPct = getMinPct();
    host.style.display = "flex";
    host.innerHTML =
      "<span>" + (window.hx ? hx("Слабший", "Weaker") : "Weaker") + "</span>" +
      '<span class="hmWorldLegendBar" style="background:linear-gradient(90deg,' + stops.join(",") + ');"></span>' +
      "<span>" + (window.hx ? hx("Сильніший", "Stronger") : "Stronger") + "</span>" +
      '<span style="margin-left:6px;color:#6a6a75;">' + minPct.toFixed(1) + "%–" + maxPct.toFixed(1) + "%</span>";
  }

  function paintFullWorld(enriched){
    if (!fullState.g || !fullState.features) return;
    if(gradientRows!==enriched){
      gradientCache.clear();
      gradientRows=enriched;
    }
    var minPct = getMinPct();
    var nationVals = NATION_POP_MAP.map(function(n){ return { n: n, pct: nationPct(n, enriched) }; })
      .filter(function(x){ return x.pct >= minPct; });
    var maxPct = 1;
    var topEntry = null;
    nationVals.forEach(function(x){
      if (x.pct > maxPct) maxPct = x.pct;
      if (!topEntry || x.pct > topEntry.pct) topEntry = x;
    });
    var matched = new Map();
    fullState.topFeature = null;
    nationVals.forEach(function(x){
      var f = findFeatureForNation(x.n, fullState.features);
      if (f) matched.set(f, x);
      if (topEntry && x === topEntry) fullState.topFeature = f || fullState.topFeature;
    });
    fullState.matched = matched;
    var layer = getMapLayer();
    var showCountries = (layer === "countries" || layer === "both");
    var sources=[];
    if(atlas && document.documentElement.dataset.hmUi==='scientific'){
      var base=similarityMode()?[]:gradientPoints(matched,enriched,layer,true);
      sources=atlas.prepare(enriched,base,matched);
      if(similarityMode()||atlas.focused()){
        enriched=atlas.visible(enriched);
        matched.clear();
        fullState.topFeature=null;
        var strongest=-1;
        for(var p of sources){
          var f=p.feature;
          if(!f && p.kind==='population')f=fullState.features.find(function(d){return d.properties.name==='Russia';});
          if(!f)continue;
          var old=matched.get(f);
          var item={n:findNationForFeature(f),pct:p.pct+(old?old.pct:0),dist:p.dist};
          if(old && similarityMode())item.dist=Math.min(old.dist,p.dist);
          matched.set(f,item);
          var strength=similarityMode()?-item.dist:item.pct;
          if(strength>strongest){strongest=strength;fullState.topFeature=f;}
        }
        nationVals=Array.from(matched.values());
        topEntry=nationVals.slice().sort(function(a,b){return b.pct-a.pct;})[0];
        maxPct=Math.max(1,...nationVals.map(function(x){return x.pct;}));
      }
    }
    var gradientActive = gradientPaint(matched, showCountries, enriched, layer,sources);
    if(atlas)atlas.updateLabels();
    fullState.g.selectAll("path.hmCountryPath")
      .attr("fill", function(d){
        var scientific = document.documentElement.dataset.hmUi === "scientific";
        var empty = document.documentElement.classList.contains("helix-light") ? (scientific ? "#f0eff8" : "#f8fafc") : "#1a2233";
        if (!showCountries || gradientActive) return empty;
        var hit = matched.get(d);
        if (!hit) return empty;
        return fullMapFill(nationContinent(hit.n), hit.pct / maxPct);
      });
    if (showCountries && !gradientActive) renderFullWorldLegend(nationVals, maxPct, topEntry ? nationContinent(topEntry.n) : null);
    else if (!gradientActive) {
      var leg = document.getElementById("hmWorldMapFullLegend");
      if (leg) leg.style.display = "none";
    }
    drawJewishMarkers(fullState, similarityMode()?[]:enriched, function(hit){
      if(!atlas||!atlas.card(null,{kind:'diaspora',code:hit.marker.code}))showJewishDetailPanel("hmWorldMapFullDetail",hit);
    });
    fullState.markersG.attr("display", gradientActive && gradientBlendDiaspora() ? "none" : null);
    refreshMotionLayer();
  }

  function showFullNationDetail(feature){
    if(atlas && feature.geometry && atlas.card(feature))return;
    var panel = document.getElementById("hmWorldMapFullDetail");
    if (!panel) return;
    var nation = findNationForFeature(feature);
    var enriched = window.__lastEnriched || [];
    var title = countryDisplayName((feature.properties && feature.properties.name) || "");
    var nearby=(fullState.pins||[]).filter(function(p){
      return feature.geometry && window.d3.geoContains(feature,[p.lon,p.lat]);
    });
    if(getMapLayer()==='jewish'||(!nation||!nationPct(nation,enriched))&&nearby.length){
      var heading=document.createElement('b');
      heading.textContent=title;
      var explanation=document.createElement('p');
      explanation.className='note';
      explanation.textContent=nearby.length?
        gradientText('Approximate reference points here. Percentages belong to the named groups, not the country.','Умовні точки на цій території. Відсотки стосуються зазначених груп або регіонів, а не країни.'):
        gradientText('Select a diaspora point to see its contribution.','Натисніть точку діаспори, щоб побачити її внесок.');
      panel.replaceChildren(heading,explanation);
      nearby.forEach(function(p){
        var btn=document.createElement('button');btn.type='button';btn.className='hmJewListBtn';
        btn.textContent=pointLabel(p);btn.onclick=function(){showPointDetail(p);};panel.append(btn);
      });
      return;
    }
    if (!nation) {
      panel.innerHTML = "<b>" + title + "</b><div class='note' style='margin-top:6px;'>" +
        (window.hx ? hx("У поточному наборі даних цій країні не відповідає код популяції.", "No direct population code maps to this country in the current dataset.")
                   : "No direct population code maps to this country.") + "</div>";
      return;
    }
    var rows = nation.pops.map(function(code){
      var r = enriched.find(function(x){ return x.pop === code; });
      var meta = (typeof POP_META !== "undefined") ? POP_META.find(function(p){ return p.code === code; }) : null;
      return { code: code, name: helixPopDisplayName(code, meta ? meta.name : code), pct: r ? r.pct : 0 };
    }).filter(function(r){ return r.pct > 0; }).sort(function(a, b){ return b.pct - a.pct; });
    var total = rows.reduce(function(s, r){ return s + r.pct; }, 0);
    panel.innerHTML = "<b>" + title + "</b> — " + total.toFixed(1) + "%" +
      (rows.length
        ? "<table class='sigTable' style='margin-top:8px;'><tr><th>" +
          (window.hx ? hx("Популяція", "Population") : "Population") + "</th><th>%</th></tr>" +
          rows.map(function(r){ return "<tr><td>" + r.name + "</td><td>" + r.pct.toFixed(1) + "%</td></tr>"; }).join("") +
          "</table>"
        : "<div class='note' style='margin-top:6px;'>" +
          (window.hx ? hx("Немає виявленого сигналу для цієї країни у вашому результаті.", "No detected signal for this country in your result.")
                     : "No detected signal for this country in your result.") + "</div>");
  }

  async function jumpToTopRegionFull(){
    if (!fullState.g) { await renderFullWorldMap(window.__lastEnriched || []); }
    if(fullState.strongest && fullState.strongest.kind!=='country')return focusPoint(fullState.strongest);
    if(getMapLayer()==='jewish')return focusJewishMarkers(fullState);
    if (!fullState.topFeature || !fullState.path || !fullState.svg || !fullState.zoom) {
      var note = document.getElementById("hmWorldMapFullNote");
      if (note) note.textContent = (window.hx ? hx("Немає визначеної країни для найсильнішого сигналу.", "No mapped country for your strongest signal yet.") : "No mapped country for your strongest signal yet.");
      return;
    }
    focusFullNation(fullState.topFeature);
  }

  function focusFullNation(feature){
    if(feature.properties.name==='Russia'){
      var population=(fullState.pins||[]).filter(function(p){return p.kind==='population';})
        .sort(function(a,b){return b.pct-a.pct;})[0];
      if(population)return focusPoint(population);
    }
    showFullNationDetail(feature);
    if (!fullState.path || !fullState.svg || !fullState.zoom || !window.d3) return;
    var d3l = window.d3;
    var bounds = fullState.path.bounds(feature);
    var dx = bounds[1][0] - bounds[0][0], dy = bounds[1][1] - bounds[0][1];
    var cx = (bounds[0][0] + bounds[1][0]) / 2, cy = (bounds[0][1] + bounds[1][1]) / 2;
    var W = fullState.W, H = fullState.H;
    var scale = Math.max(1, Math.min(10, 0.7 / Math.max(dx / W, dy / H || 0.001)));
    var translate = [W / 2 - scale * cx, H / 2 - scale * cy];
    fullState.svg.transition().duration(500)
      .call(fullState.zoom.transform, d3l.zoomIdentity.translate(translate[0], translate[1]).scale(scale));
  }

  function fillFullNationList(enriched){
    var host = document.getElementById("hmWorldNationList");
    if (!host) return;
    var minPct = getMinPct();
    var layer = getMapLayer();
    var q = "";
    try {
      var inp = document.getElementById("hmWorldListSearch");
      if (inp) q = (inp.value || "").trim().toLowerCase();
    } catch(e){}
    if(atlas && atlas.showList(host,q))return;
    if(atlas && atlas.focused() && document.documentElement.dataset.hmUi==="scientific")enriched=atlas.visible(enriched);
    function matchQ(s){ return !q || String(s).toLowerCase().indexOf(q) !== -1; }
    var htmlOut = "";
    if (layer === "countries" || layer === "both") {
      var rows = NATION_POP_MAP.map(function(n){
        return { name: n.names[0], displayName: countryDisplayName(n.names[0]), pct: nationPct(n, enriched), cont: nationContinent(n), nation: n };
      }).filter(function(r){ return r.pct >= minPct && (matchQ(r.name) || matchQ(r.displayName)); })
        .sort(function(a,b){ return b.pct - a.pct; });
      htmlOut += "<div class='tierHead' style='margin:0 0 4px;'>" + (window.hx ? hx("Країни", "Countries") : "Countries") + "</div>";
      if (!rows.length) {
        htmlOut += "<div class='note'>" + (window.hx ? hx("Немає сигналів країн вище порогу.", "No country signals above threshold.") : "No country signals above threshold.") + "</div>";
      } else {
        rows.forEach(function(r){
          htmlOut += "<button type='button' class='hmJewListBtn' data-nation='" + r.name.replace(/'/g, "") + "'>" +
            "<span>" + r.displayName + "</span><b>" + r.pct.toFixed(1) + "%</b></button>";
        });
      }
    }
    if (layer === "jewish" || layer === "both") {
      var jhits = jewishHits(enriched).filter(function(h){ return matchQ(h.label) || matchQ(h.marker.code); });
      htmlOut += "<div class='tierHead' style='margin:12px 0 4px;'>" + (window.hx ? hx("Єврейські діаспорні групи", "Jewish diaspora groups") : "Jewish diaspora groups") + "</div>";
      if (!jhits.length) {
        htmlOut += "<div class='note'>" + (window.hx ? hx("Немає сигналів діаспорних груп вище порогу.", "No diaspora-group signals above threshold.") : "No diaspora-group signals above threshold.") + "</div>";
      } else {
        jhits.forEach(function(h){
          htmlOut += "<button type='button' class='hmJewListBtn' data-code='" + h.marker.code + "'>" +
            "<span>" + h.label + " <span style='color:#8d919d;font-size:0.7rem;'>(" + h.marker.code + ")</span></span>" +
            "<b>" + h.pct.toFixed(1) + "%</b></button>";
        });
      }
    }
    if (!htmlOut) {
      htmlOut = "<div class='note'>" +
        (window.hx ? hx("Немає сигналів вище порогу, або файл ще не завантажено.", "No signals above threshold, or no file loaded yet.")
                   : "No signals above threshold, or no file loaded yet.") + "</div>";
    }
    host.innerHTML = htmlOut;
    var listed=(fullState.pins||[]).filter(function(p){
      return p.kind!=='diaspora'&&(matchQ(pointLabel(p))||matchQ(p.code));
    }).sort(function(a,b){return b.pct-a.pct;});
    if(listed.length){
      var section=document.createElement('section'),heading=document.createElement('div');
      heading.className='tierHead';
      heading.textContent=gradientText('Regional and population points','Точки регіонів і популяцій');
      section.append(heading);
      listed.forEach(function(p){
        var line=document.createElement('button');
        line.type='button';line.className='hmJewListBtn';line.textContent=pointLabel(p);
        line.onclick=function(){focusPoint(p);};
        section.append(line);
      });
      host.prepend(section);
    }
    host.querySelectorAll(".hmJewListBtn[data-nation]").forEach(function(btn){
      btn.addEventListener("click", function(){
        var name = btn.getAttribute("data-nation");
        var nation = NATION_POP_MAP.find(function(n){ return n.names[0].replace(/'/g, "") === name; });
        if (!nation) return;
        var feature = findFeatureForNation(nation, fullState.features || []);
        fullState.selectedCode = null;
        if (fullState.markersG) fullState.markersG.selectAll("g.hmJewMarker").classed("hmJewSelected", false);
        if (feature) focusFullNation(feature);
        else showFullNationDetail({ properties: { name: nation.names[0] } });
        host.querySelectorAll(".hmJewListBtn").forEach(function(b){ b.classList.toggle("active", b === btn); });
      });
    });
    host.querySelectorAll(".hmJewListBtn[data-code]").forEach(function(btn){
      btn.addEventListener("click", function(){
        var code = btn.getAttribute("data-code");
        var hits = (fullState._jewHits || []).filter(function(h){ return h.marker.code === code; });
        if (!hits.length) hits = jewishHits(window.__lastEnriched || []).filter(function(h){ return h.marker.code === code; });
        if (hits[0]) {
          fullState.selectedCode = code;
          if(!atlas || !atlas.card(null,{kind:"diaspora",code:code}))showJewishDetailPanel("hmWorldMapFullDetail", hits[0]);
          // re-draw selection state
          if (fullState.markersG) {
            fullState.markersG.selectAll("g.hmJewMarker")
              .classed("hmJewSelected", function(d){ return d.marker.code === code; });
          }
          // pan toward marker
          if (fullState.svg && fullState.zoom && hits[0]._x > -900) {
            var d3l = window.d3;
            var scale = 3;
            var translate = [fullState.W / 2 - scale * hits[0]._x, fullState.H / 2 - scale * hits[0]._y];
            fullState.svg.transition().duration(400)
              .call(fullState.zoom.transform, d3l.zoomIdentity.translate(translate[0], translate[1]).scale(scale));
          }
        }
        host.querySelectorAll(".hmJewListBtn").forEach(function(b){ b.classList.toggle("active", b === btn); });
      });
    });
  }

  // search box
  (function(){
    function wireSearch(){
      var inp = document.getElementById("hmWorldListSearch");
      if (!inp || inp.__wired) return;
      inp.__wired = true;
      var t = null;
      inp.addEventListener("input", function(){
        clearTimeout(t);
        t = setTimeout(function(){ fillFullNationList(window.__lastEnriched || []); }, 120);
      });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireSearch);
    else wireSearch();
  })();


  window.__helixRenderFullWorldMap = renderFullWorldMap;


  // ---------------- Bars / Schematic / World toggle ----------------
  function wireContView(){
    var wrap = document.getElementById("contViewToggle");
    if (!wrap || wrap.__worldWired) return;
    wrap.__worldWired = true;
    wrap.querySelectorAll("[data-contview]").forEach(function(b){
      b.addEventListener("click", function(){
        var v = b.dataset.contview;
        var worldHost = document.getElementById("hmWorldMapWrap");
        if (!worldHost) return;
        if (v === "world") {
          worldHost.style.display = "block";
          renderWorldMap(window.__lastEnriched || []);
        } else {
          worldHost.style.display = "none";
        }
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireContView);
  else wireContView();

  // ---------------- Pan / zoom for the schematic SVG blob map ----------------
  function wireSchematicZoom(){
    var host = document.getElementById("contMap");
    if (!host || host.__zoomWired) return;
    host.__zoomWired = true;
    var scale = 1, tx = 0, ty = 0, dragging = false, lastX = 0, lastY = 0;
    function apply(){
      var svg = host.querySelector("svg");
      if (svg) svg.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + scale + ")";
    }
    host.addEventListener("wheel", function(e){
      e.preventDefault();
      scale = Math.max(1, Math.min(6, scale * (e.deltaY > 0 ? 0.9 : 1.1)));
      if (scale === 1) { tx = 0; ty = 0; }
      apply();
    }, { passive: false });
    host.addEventListener("pointerdown", function(e){
      if (scale <= 1) return;
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      host.classList.add("helixDragging");
      try { host.setPointerCapture(e.pointerId); } catch(er){}
    });
    host.addEventListener("pointermove", function(e){
      if (!dragging) return;
      tx += (e.clientX - lastX); ty += (e.clientY - lastY);
      lastX = e.clientX; lastY = e.clientY;
      apply();
    });
    host.addEventListener("pointerup", function(){ dragging = false; host.classList.remove("helixDragging"); });
    host.addEventListener("pointercancel", function(){ dragging = false; host.classList.remove("helixDragging"); });
    host.addEventListener("dblclick", function(){ scale = 1; tx = 0; ty = 0; apply(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireSchematicZoom);
  else wireSchematicZoom();
})();
