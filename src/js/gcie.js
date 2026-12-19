(function () {
  'use strict';
  var lastMatchedRef = null, catalogCache = null, selectedCode = '', aadrRows = [], aadrFileName = '', aadrCutoff = null;
  // Temporary reporting guardrail, not a validated scientific cutoff.
  var GCIE_MIN_RANKED_MARKERS = 100;
  var $ = function (id) { return document.getElementById(id); };
  function tx(ua, en) { return typeof window.hx === 'function' ? window.hx(ua, en) : en; }
  function popLabel(code, fallback) { return window.HelixI18n && HelixI18n.popName ? HelixI18n.popName(code, fallback) : (fallback || code); }
  function regionLabel(code, fallback) { return window.HelixI18n && HelixI18n.regionName ? HelixI18n.regionName(code, fallback) : (fallback || code); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function normalizedHeader(value) { return String(value || '').replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[\s_.-]+/g, ''); }
  function numericCell(value) { if (!String(value || '').trim()) return null; var n = Number(value); return Number.isFinite(n) ? n : null; }
  function renderAadr() {
    var host = $('gcieAadrTable'), notice = $('gcieAadrNotice'), search = $('gcieAadrSearch');
    if (!host || !notice || !search) return;
    if (!aadrRows.length) {
      host.hidden = true; notice.hidden = false;
      var map = $('gcieAadrMap');
      if (map) map.innerHTML = '<div class="hmGcieEmpty">' + esc(tx('Завантаж метадані з координатами, щоб побачити точки.', 'Load metadata with coordinates to see sample points.')) + '</div>';
      if ($('gcieAadrTimelineLabel')) $('gcieAadrTimelineLabel').textContent = tx('Усі періоди', 'All periods');
      return;
    }
    var query = (search.value || '').trim().toLowerCase();
    var rows = aadrRows.filter(function (row) { return (!query || [row.id, row.group, row.locality, row.region, row.source, row.date].join(' ').toLowerCase().indexOf(query) >= 0) && (aadrCutoff == null || row.year == null || row.year <= aadrCutoff); });
    renderAadrMap(rows); renderAadrTimeline();
    notice.hidden = true; host.hidden = false;
    if (!rows.length) { host.innerHTML = '<div class="hmGcieEmpty">' + esc(tx('За цим фільтром зразків немає.', 'No samples match this filter.')) + '</div>'; return; }
    host.innerHTML = '<table class="hmGcieTable"><thead><tr><th>' + esc(tx('Зразок', 'Sample')) + '</th><th>' + esc(tx('Група', 'Group')) + '</th><th>' + esc(tx('Місцевість', 'Locality')) + '</th><th>' + esc(tx('Датування', 'Date')) + '</th><th>' + esc(tx('Координати джерела', 'Source coordinates')) + '</th><th>' + esc(tx('Публікація', 'Publication')) + '</th></tr></thead><tbody>' + rows.slice(0, 250).map(function (row) {
      var coords = row.lat !== '' && row.lon !== '' ? row.lat + ', ' + row.lon : '—';
      return '<tr><td>' + esc(row.id || '—') + '</td><td>' + esc(row.group || '—') + '</td><td>' + esc([row.locality, row.region].filter(Boolean).join(', ') || '—') + '</td><td>' + esc(row.date || '—') + '</td><td>' + esc(coords) + '</td><td>' + esc(row.source || '—') + '</td></tr>';
    }).join('') + '</tbody></table>' + (rows.length > 250 ? '<p class="hmGcieFootnote">' + esc(tx('Показано перші 250 із ', 'Showing first 250 of ') + rows.length.toLocaleString() + tx(' записів. Уточни фільтр.', ' records. Narrow the filter.')) + '</p>' : '');
    $('gcieAadrSummary').textContent = aadrFileName + ' · ' + rows.length.toLocaleString() + ' / ' + aadrRows.length.toLocaleString() + ' ' + tx('записів показано · локальна сесія', 'records shown · local session');
  }
  function renderAadrMap(rows) {
    var host = $('gcieAadrMap'); if (!host) return;
    var points = rows.filter(function (r) { return Number.isFinite(r.latitude) && Number.isFinite(r.longitude) && Math.abs(r.latitude) <= 90 && Math.abs(r.longitude) <= 180; });
    $('gcieAadrMapCount').textContent = points.length.toLocaleString() + ' ' + tx('точок', 'points');
    if (!points.length) { host.innerHTML = '<div class="hmGcieEmpty">' + esc(tx('У вибраних записах немає валідних координат.', 'No valid coordinates in the selected records.')) + '</div>'; return; }
    var svg = '<svg viewBox="0 0 960 410" role="img" aria-label="AADR sample coordinate map"><rect x="0" y="0" width="960" height="410" rx="14" class="hmAadrMapOcean"/>';
    for (var lon = -150; lon <= 150; lon += 30) { var gx = 480 + lon * 2.45; svg += '<line x1="' + gx + '" y1="24" x2="' + gx + '" y2="386" class="hmAadrGridLine"/>'; }
    for (var lat = -60; lat <= 60; lat += 30) { var gy = 205 - lat * 2.45; svg += '<line x1="18" y1="' + gy + '" x2="942" y2="' + gy + '" class="hmAadrGridLine"/>'; }
    points.slice(0, 5000).forEach(function (r) { var x = 480 + r.longitude * 2.45, y = 205 - r.latitude * 2.45; svg += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.4" class="hmAadrMapPoint"><title>' + esc([r.id, r.group, r.locality, r.date].filter(Boolean).join(' · ')) + '</title></circle>'; });
    svg += '<text x="24" y="398" class="hmAadrMapCaption">' + esc(tx('Еквідистантна координатна сітка · довгота / широта', 'Equirectangular coordinate grid · longitude / latitude')) + '</text></svg>';
    host.innerHTML = svg;
  }
  function renderAadrTimeline() {
    var dated = aadrRows.filter(function (r) { return Number.isFinite(r.year); }).map(function (r) { return r.year; }).sort(function (a, b) { return a - b; });
    var slider = $('gcieAadrTimeline'), label = $('gcieAadrTimelineLabel'), track = $('gcieAadrTimelineTrack');
    if (!slider || !label || !track) return;
    slider.disabled = !dated.length;
    if (!dated.length) { label.textContent = tx('Дат немає', 'No dates'); track.textContent = tx('Файл не містить розпізнаних числових дат.', 'No parseable numeric dates in this file.'); return; }
    var min = dated[0], max = dated[dated.length - 1], pct = Number(slider.value) / 100;
    aadrCutoff = Number(slider.value) >= 100 ? null : min + (max - min) * pct;
    label.textContent = aadrCutoff == null ? tx('Усі періоди', 'All periods') : tx('До року AADR ', 'Through AADR year ') + Math.round(aadrCutoff).toLocaleString();
    var bins = new Array(20).fill(0); dated.forEach(function (y) { var i = max === min ? 0 : Math.min(19, Math.floor((y - min) / (max - min) * 20)); bins[i]++; });
    track.innerHTML = bins.map(function (n, i) { return '<span title="' + esc(n + ' · ' + (min + (max - min) * i / 20).toFixed(0)) + '" style="height:' + (8 + Math.sqrt(n) * 3) + 'px"></span>'; }).join('');
  }
  function parseAadrAnno(text) {
    var lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(function (line) { return line.trim() !== ''; });
    if (lines.length < 2) throw new Error(tx('Файл порожній або не містить рядків зразків.', 'The file is empty or has no sample rows.'));
    var headers = lines[0].split('\t').map(normalizedHeader), aliases = {
      id: ['individualid', 'sampleid', 'iid'], group: ['groupname', 'groupid', 'population'], locality: ['locality', 'site', 'sitename'],
      region: ['politicalentity', 'country', 'region'], lat: ['lat', 'latitude'], lon: ['long', 'lon', 'longitude'],
      source: ['publication', 'source'], dateType: ['datetype'], dateStart: ['datebcadstart', 'datebpstart', 'date_start'], dateStop: ['datebcadstop', 'datebpstop', 'date_stop']
    };
    var index = {};
    Object.keys(aliases).forEach(function (key) { index[key] = headers.findIndex(function (h) { return aliases[key].indexOf(h) >= 0; }); });
    if (index.id < 0 && index.group < 0 && index.locality < 0) throw new Error(tx('Не впізнав колонки AADR .anno. Перевір, що це табличний файл метаданих AADR.', 'Could not recognize AADR .anno columns. Check that this is a tab-delimited AADR metadata file.'));
    function cell(cells, key) { var i = index[key]; return i >= 0 && cells[i] ? cells[i].trim() : ''; }
    var out = [];
    for (var i = 1; i < lines.length; i++) {
      var cells = lines[i].split('\t');
      if (!cells.some(function (v) { return v.trim(); })) continue;
      var start = cell(cells, 'dateStart'), stop = cell(cells, 'dateStop');
      var date = start && stop && start !== stop ? start + ' – ' + stop : (start || stop || cell(cells, 'dateType'));
      var rawStart = numericCell(start), rawStop = numericCell(stop), lat = numericCell(cell(cells, 'lat')), lon = numericCell(cell(cells, 'lon'));
      var year = rawStart != null && rawStop != null ? (rawStart + rawStop) / 2 : (rawStart != null ? rawStart : rawStop);
      out.push({ id: cell(cells, 'id'), group: cell(cells, 'group'), locality: cell(cells, 'locality'), region: cell(cells, 'region'), lat: cell(cells, 'lat'), lon: cell(cells, 'lon'), latitude: lat, longitude: lon, source: cell(cells, 'source'), date: date, year: year });
    }
    return out;
  }
  async function importAadrFile(file) {
    if (!file) return;
    var status = $('gcieAadrStatus'), notice = $('gcieAadrNotice');
    if (file.size > 100 * 1024 * 1024) {
      status.textContent = tx('Файл завеликий для перегляду метаданих', 'File is too large for metadata preview');
      notice.hidden = false; notice.textContent = tx('Вибери лише файл .anno. Для безпеки локальний переглядач обмежений файлами до 100 МБ.', 'Select only the .anno file. For safety, this local preview is limited to files under 100 MB.'); return;
    }
    status.textContent = tx('Читаємо файл локально…', 'Reading file locally…');
    try {
      var parsed = parseAadrAnno(await file.text());
      aadrRows = parsed; aadrFileName = file.name; $('gcieAadrSearch').disabled = false; $('gcieAadrSearch').value = '';
      aadrCutoff = null; $('gcieAadrTimeline').value = 100;
      var geo = parsed.filter(function (r) { return r.lat !== '' && r.lon !== ''; }).length;
      status.textContent = tx('Метадані завантажено', 'Metadata loaded');
      $('gcieAadrSummary').textContent = file.name + ' · ' + parsed.length.toLocaleString() + ' ' + tx('зразків · ', 'samples · ') + geo.toLocaleString() + ' ' + tx('із координатами · лише локально', 'with coordinates · local only');
      renderAadr();
    } catch (error) {
      status.textContent = tx('Не вдалося прочитати файл', 'Could not read file');
      notice.hidden = false; notice.textContent = error && error.message ? error.message : tx('Перевір файл AADR .anno та спробуй ще раз.', 'Check the AADR .anno file and try again.');
    }
  }
  function getState() {
    return {
      matched: Array.isArray(window.__lastMatchedData) ? window.__lastMatchedData : [],
      panel: Array.isArray(window.REF_PANEL) ? window.REF_PANEL : [],
      populations: typeof POP_META !== 'undefined' ? POP_META : [],
      regions: typeof REGION_META !== 'undefined' ? REGION_META : []
    };
  }
  function getCatalog() {
    var s = getState();
    if (catalogCache && catalogCache.panel === s.panel && catalogCache.populations === s.populations) return catalogCache.rows;
    var rows = s.populations.map(function (p) {
      var row = { code: p.code, name: popLabel(p.code, p.name || p.code), cont: p.cont || '', region: p.region || '', measured: 0, literature: 0, blended: 0, other: 0, total: 0 };
      s.panel.forEach(function (snp) {
        var f = snp && snp.freqs && snp.freqs[p.code];
        if (f == null || !Number.isFinite(Number(f))) return;
        row.total++;
        var q = snp.q && Number(snp.q[p.code]);
        if (Number.isFinite(q) && q >= 0.999) row.measured++;
        else if (Number.isFinite(q) && q >= 0.799) row.literature++;
        else if (Number.isFinite(q) && q >= 0.299) row.blended++;
        else row.other++;
      });
      row.unclassified = Math.max(0, row.total - row.measured - row.literature - row.blended - row.other);
      row.status = row.measured >= 20 ? 'measured' : (row.total ? 'estimated' : 'missing');
      return row;
    });
    catalogCache = { panel: s.panel, populations: s.populations, rows: rows };
    return rows;
  }
  function evidenceLabel(row) {
    if (!row) return tx('Якість не описана', 'Quality not described');
    var tiers = [row.measured, row.literature, row.blended, row.other].filter(function (n) { return n > 0; }).length;
    if (tiers > 1) return tx('Змішаний рівень даних', 'Mixed evidence tiers');
    if (row.measured > 0) return tx('Прямі частоти панелі', 'Direct panel frequencies');
    if (row.literature > 0) return tx('Літературні частоти', 'Literature frequencies');
    if (row.blended > 0) return tx('Змішані частоти', 'Blended frequencies');
    if (row.other > 0) return tx('Проксі / глобальна оцінка', 'Proxy / global estimate');
    if (row.total > 0) return tx('Якість не класифіковано', 'Quality not classified');
    return tx('Даних немає', 'No data');
  }
  function renderPanelManifest() {
    var host = $('gciePanelManifest');
    if (!host) return;
    var s = getState();
    host.innerHTML = '<div><span class="hmGcieEyebrow">' + esc(tx('АКТИВНЕ ДЖЕРЕЛО GCIE', 'ACTIVE GCIE SOURCE')) + '</span><h4>' + esc(tx('Референсна панель HelixMap', 'HelixMap reference panel')) + '</h4><p>' + esc(s.panel.length.toLocaleString() + ' ' + tx('SNP · ', 'SNPs · ') + s.populations.length.toLocaleString() + ' ' + tx('профілів · GRCh37', 'profiles · GRCh37')) + '</p></div><div><b>' + esc(tx('Опис джерела у файлі панелі', 'Panel file source note')) + '</b><span>' + esc('Busby et al. 2016; Pagani et al. 2012; Schlebusch et al. 2012') + '</span><a href="https://doi.org/10.5281/zenodo.18984160" target="_blank" rel="noopener noreferrer">' + esc(tx('Zenodo · CC BY 4.0 ↗', 'Zenodo · CC BY 4.0 ↗')) + '</a></div><p class="hmGciePanelManifestNote">' + esc(tx('Розмір вибірки та точне першоджерело доступні не для кожного профілю. Покриття й клас частот нижче описують лише поточну панель HelixMap.', 'Sample size and exact source study are not available for every profile. Coverage and frequency tier below describe the current HelixMap panel only.')) + '</p>';
  }
  function statusLabel(status) {
    return status === 'measured' ? tx('Виміряні частоти', 'Measured frequencies') :
      status === 'estimated' ? tx('Оцінки / змішані дані', 'Estimated / mixed') : tx('Даних частот немає', 'No frequency data');
  }
  function renderDashboard() {
    var metrics = $('gcieDashMetrics'), rowsHost = $('gcieResolutionRows');
    if (!metrics || !rowsHost) return;
    var s = getState(), catalog = getCatalog();
    $('gcieDashTitle').textContent = tx('Огляд дослідження', 'Research overview');
    $('gcieDashIntro').textContent = tx('Стан зразка та покриття референсної бази.', 'Sample status and reference coverage.');
    $('gcieResolutionTitle').textContent = tx('Деталізація популяцій', 'Population resolution');
    $('gcieResolutionIntro').textContent = tx('Кількість профілів із прямими частотами за регіонами. Це деталізація каталогу; можливість розрізняти групи потребує валідації.', 'Profiles with direct frequencies by region. This describes catalogue detail. Distinguishing groups requires validation.');
    $('gcieDashExplore').textContent = tx('Дослідити референси →', 'Explore references →');
    var measured = catalog.filter(function (r) { return r.measured > 0; }).length;
    var cards = [
      [tx('Зіставлені SNP зразка', 'Matched sample SNPs'), s.matched.length ? s.matched.length.toLocaleString() : '—'],
      [tx('Профілі каталогу', 'Catalogue profiles'), catalog.length.toLocaleString()],
      [tx('Профілі з прямими частотами', 'Profiles with direct frequencies'), measured.toLocaleString()],
      [tx('Валідація класифікації', 'Classification validation'), tx('Не встановлена', 'Not established')]
    ];
    metrics.innerHTML = cards.map(function (c) { return '<div><small>' + esc(c[0]) + '</small><b>' + esc(c[1]) + '</b></div>'; }).join('');
    var regions = s.regions.map(function (r) {
      var group = catalog.filter(function (p) { return p.region === r.code; });
      return { code: r.code, name: regionLabel(r.code, r.name), total: group.length, direct: group.filter(function (p) { return p.measured > 0; }).length };
    }).filter(function (r) { return r.total > 0; });
    rowsHost.innerHTML = regions.length ? regions.map(function (r) {
      var pct = Math.round(100 * r.direct / r.total);
      return '<button type="button" class="hmGcieResolutionRow" data-gcie-region="' + esc(r.code) + '"><b>' + esc(r.name) + '</b><span class="hmGcieResolutionBar"><i style="width:' + pct + '%"></i></span><small>' + r.direct + ' / ' + r.total + '</small></button>';
    }).join('') : '<p>' + esc(tx('Референсна панель ще недоступна.', 'Reference panel unavailable.')) + '</p>';
  }
  function updateStatus() {
    var s = getState(), dnaStatus = $('gcieDnaStatus'), refStatus = $('gcieRefStatus'), run = $('gcieRun');
    if (!dnaStatus || !refStatus || !run) return;
    renderDashboard();
    if (lastMatchedRef && s.matched.length && lastMatchedRef !== s.matched) {
      var old = $('gcieResults'); if (old) old.hidden = true;
    }
    if (s.matched.length) lastMatchedRef = s.matched;
    dnaStatus.textContent = s.matched.length
      ? tx('Зіставлено SNP: ', 'Matched SNPs: ') + s.matched.length.toLocaleString()
      : tx('Ще немає проаналізованого зразка', 'No analyzed sample yet');
    refStatus.textContent = s.panel.length
      ? s.panel.length.toLocaleString() + tx(' SNP · ', ' panel SNPs · ') + s.populations.length.toLocaleString() + tx(' популяцій', ' populations')
      : (window.__helixPanelReady ? tx('Референсна панель порожня', 'Reference panel is empty') : tx('Референсна панель завантажується…', 'Reference panel is loading…'));
    run.disabled = !s.matched.length || !s.panel.length || !s.populations.length;
    if (!s.matched.length) $('gcieRunStatus').textContent = tx('Спочатку завантаж і проаналізуй зразок на головній', 'Load and analyze a sample on Home first');
    else if (!s.panel.length) $('gcieRunStatus').textContent = tx('Очікуємо референсну панель HelixMap', 'Waiting for the HelixMap reference panel');
    else $('gcieRunStatus').textContent = tx('Готово · поточні дані буде використано повторно', 'Ready · current data will be reused');
  }
  function compareCommonMarkers(matched, candidates) {
    if (candidates.length < 2) return null;
    var common = matched.filter(function (m) {
      return m && m.dosage != null && Number.isFinite(Number(m.dosage)) && Number(m.dosage) >= 0 && Number(m.dosage) <= 2 && m.snp && m.snp.freqs && m.snp.q && candidates.every(function (p) {
        var f = m.snp.freqs[p.code], q = m.snp.q[p.code];
        return f != null && Number.isFinite(Number(f)) && Number(f) >= 0 && Number(f) <= 1 && q != null && Number(q) >= 0.999;
      });
    });
    if (common.length < GCIE_MIN_RANKED_MARKERS) return { rows: [], count: common.length, unavailable: true };
    function score(excluded) {
      return candidates.map(function (p) {
        var sum = 0, weights = 0, n = 0;
        common.forEach(function (m) {
          var id = String(m.snp.rsid || ''), hash = 0;
          for (var i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
          if (excluded >= 0 && id && hash % 5 === excluded) return;
          var w = Number(m.weight) > 0 && Number.isFinite(Number(m.weight)) ? Number(m.weight) : 1;
          sum += Math.abs(Number(m.dosage) / 2 - Number(m.snp.freqs[p.code])) * w;
          weights += w; n++;
        });
        return { code: p.code, name: p.name, region: p.region, cont: p.cont, distance: weights ? sum / weights : Infinity, markers: n };
      }).sort(function (a, b) { return a.distance - b.distance; });
    }
    var rows = score(-1), wins = 0, rounds = 0;
    for (var k = 0; k < 5; k++) {
      var trial = score(k);
      if (trial[0].markers === common.length || !trial[0].markers) continue;
      rounds++; if (trial[0].code === rows[0].code && trial[0].distance !== trial[1].distance) wins++;
    }
    return { rows: rows, count: common.length, wins: wins, rounds: rounds };
  }
  function renderSensitivity(result) {
    var detail = !result ? tx('Потрібні щонайменше два профілі.', 'At least two profiles are needed.') :
      result.unavailable ? tx('Замало спільних SNP для вибраних профілів. Початкові оцінки мають різне покриття.', 'Too few common SNPs for the selected profiles. Initial scores use different coverage.') :
      tx('Однакові маркери: ', 'Shared markers: ') + result.count + ' · ' + tx('перший профіль зберіг місце у ', 'top profile retained its position in ') + result.wins + '/' + result.rounds + tx(' повторних обчислень.', ' repeated calculations.');
    return '<div class="hmGcieMapNotice"><b>' + esc(tx('Спільні SNP і стабільність', 'Common SNPs and stability')) + '</b><p>' + esc(detail) + ' ' + esc(tx('Вилучення груп маркерів за хешем rsID оцінює чутливість. Зчеплення SNP і похибку моделі не враховано.', 'Removing groups of markers by rsID hash measures sensitivity. Linkage and model error are not accounted for.')) + '</p></div>';
  }
  function calculateInference() {
    var s = getState();
    if (!s.matched.length || !s.panel.length || !s.populations.length) { updateStatus(); return; }
    var eligible = s.populations.map(function (pop) {
      var sum = 0, weightSum = 0, n = 0;
      s.matched.forEach(function (m) {
        if (!m || !m.snp || !m.snp.freqs || !m.snp.q) return;
        var f = m.snp.freqs[pop.code], q = Number(m.snp.q[pop.code]);
        if (f == null || !Number.isFinite(Number(f)) || !Number.isFinite(q) || q < 0.999) return;
        var w = m.weight != null && Number(m.weight) > 0 ? Number(m.weight) : 1;
        sum += Math.abs(Number(m.dosage) / 2 - Number(f)) * w; weightSum += w; n++;
      });
      return { code: pop.code, name: pop.name || pop.code, region: pop.region || '', cont: pop.cont || '', distance: weightSum ? sum / weightSum : null, markers: n };
    }).filter(function (x) { return x.distance != null && x.markers >= 20; }).sort(function (a, b) { return a.distance - b.distance; });
    var ranked = eligible.filter(function (x) { return x.markers >= GCIE_MIN_RANKED_MARKERS; });
    var sensitivity = compareCommonMarkers(s.matched, ranked.slice(0, 5));
    if (sensitivity && !sensitivity.unavailable) ranked = sensitivity.rows;
    var lowCoverage = eligible.filter(function (x) { return x.markers < GCIE_MIN_RANKED_MARKERS; });
    var host = $('gcieResults'); host.hidden = false;
    if (!eligible.length) {
      host.innerHTML = '<div class="hmGcieNotice"><b>' + esc(tx('Недостатньо виміряних референсних даних', 'Not enough measured reference data')) + '</b><span>' + esc(tx('Жодна популяція не має щонайменше 20 спільних SNP із виміряними частотами. GCIE утримується від ранжування за проксі-даними.', 'No population has at least 20 shared SNPs with measured frequencies. GCIE is abstaining instead of ranking proxy-only profiles.')) + '</span></div>';
      $('gcieRunStatus').textContent = tx('Результату немає · замало спільних виміряних SNP', 'No result · too few measured SNPs in common'); return;
    }
    function inferenceTable(rows, showRank) {
      return '<div class="hmGcieTableWrap"><table class="hmGcieTable"><thead><tr>' + (showRank ? '<th>#</th>' : '') + '<th>' + esc(tx('Популяція', 'Reference population')) + '</th><th>' + esc(tx('Регіон', 'Region')) + '</th><th>' + esc(tx('Відстань ↓', 'Distance ↓')) + '</th><th>' + esc(tx('Виміряні SNP', 'Measured SNPs')) + '</th></tr></thead><tbody>' + rows.slice(0, 12).map(function (x, i) {
        var metaRegion = s.regions.find(function (r) { return r.code === x.region; });
        return '<tr>' + (showRank ? '<td>' + (i + 1) + '</td>' : '') + '<td><button class="hmGcieTextButton" type="button" data-gcie-profile="' + esc(x.code) + '">' + esc(popLabel(x.code, x.name)) + '</button><small>' + esc(x.code) + '</small></td><td>' + esc(metaRegion ? regionLabel(metaRegion.code, metaRegion.name) : x.region || '—') + '</td><td>' + x.distance.toFixed(4) + '</td><td>' + x.markers.toLocaleString() + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    }
    if (!ranked.length) {
      host.innerHTML = '<div class="hmGcieNotice"><b>' + esc(tx('Основний рейтинг поки неможливий', 'No sufficiently covered ranking yet')) + '</b><span>' + esc(tx('Жоден профіль не має 100 спільних виміряних SNP. Нижче залишено лише дослідницькі результати з малим покриттям.', 'No profile has 100 shared measured SNPs. Only exploratory low-coverage results are shown below.')) + '</span></div><h4 class="hmGcieLowCoverageTitle">' + esc(tx('Мале покриття · без рангу', 'Low coverage · unranked')) + '</h4>' + inferenceTable(lowCoverage, false) + '<p class="hmGcieFootnote">' + esc(tx('Поріг 100 — тимчасове правило інтерфейсу, не науково відкалібрована межа. SNP можуть бути зчепленими.', 'The 100-marker floor is a temporary UI guardrail, not a scientifically calibrated cutoff. SNPs may be linked.')) + '</p>'; return;
    }
    var first = ranked[0], second = ranked[1], gap = second ? second.distance - first.distance : null;
    var html = '<div class="hmGcieResultsHead"><div><h3>' + esc(tx('Особистий звіт про збіги', 'Personal inference report')) + '</h3><p>' + esc(tx('Відстань нижча — профіль ближчий до зразка. Це ранжування сумісності, не визначення ідентичності.', 'Lower distance means a closer profile match. This ranks compatibility; it does not determine identity.')) + '</p></div><span>' + s.matched.length.toLocaleString() + ' ' + esc(tx('зіставлених SNP', 'matched SNPs')) + '</span></div>';
    html += '<div class="hmGcieEvidenceGrid"><div><small>' + esc(tx('Найближчий профіль', 'Closest profile')) + '</small><b>' + esc(popLabel(first.code, first.name)) + '</b></div><div><small>' + esc(tx('Виміряні SNP', 'Measured SNPs')) + '</small><b>' + first.markers.toLocaleString() + '</b></div><div><small>' + esc(tx('Різниця з другим збігом', 'Gap to second match')) + '</small><b>' + (gap == null ? '—' : gap.toFixed(4)) + '</b></div><div><small>' + esc(tx('Рівень даних референсу', 'Reference data tier')) + '</small><b>' + esc(tx('Виміряні частоти', 'Measured frequencies')) + '</b></div><div><small>' + esc(tx('Стабільність', 'Stability')) + '</small><b>' + esc((sensitivity && !sensitivity.unavailable ? tx('Чутливість нижче', 'Sensitivity below') : tx('Недоступна', 'Unavailable'))) + '</b></div><div><small>' + esc(tx('Калібрована впевненість', 'Calibrated confidence')) + '</small><b>' + esc(tx('Ще не відкалібрована', 'Not calibrated yet')) + '</b></div></div>';
    html += '<div class="hmGcieMatchCards">' + ranked.slice(0, 3).map(function (r) {
      return '<button type="button" class="hmGcieMatchCard" data-gcie-profile="' + esc(r.code) + '"><small>' + esc(tx('Референсний профіль', 'Reference profile')) + '</small><b>' + esc(popLabel(r.code, r.name)) + '</b><span>' + esc(tx('Відстань ', 'Distance ') + r.distance.toFixed(4)) + '</span><span>' + esc(r.markers.toLocaleString() + tx(' SNP у розрахунку', ' SNPs used')) + '</span></button>';
    }).join('') + '</div>';
    html += renderSensitivity(sensitivity);
    if (sensitivity && !sensitivity.unavailable && gap != null && gap <= 0.002) {
      html += '<div class="hmGcieNearTie"><b>' + esc(tx('Близькі оцінки', 'Close scores')) + '</b><span>' + esc(tx('Різниця ', 'Gap ') + gap.toFixed(4) + tx(' між першими двома профілями. Поріг 0.002 є візуальною підказкою без статистичного калібрування.', ' between the first two profiles. The 0.002 threshold is a display hint without statistical calibration.')) + '</span></div>';
    }
    if (sensitivity && !sensitivity.unavailable) html += '<p class="hmGcieFootnote">' + esc(tx('Попередньо відібрані профілі порівняно на спільних SNP. Решта профілів у цьому рейтингу не оцінюються.', 'The shortlisted profiles were compared on shared SNPs. Other profiles are excluded from this ranking.')) + '</p>';
    html += inferenceTable(ranked, true) + (lowCoverage.length ? '<details class="hmGcieLowCoverage"><summary>' + esc(tx('Показати профілі з малим покриттям (', 'Show low-coverage profiles (') + lowCoverage.length + ')') + '</summary><p>' + esc(tx('Менше ніж 100 спільних SNP; вони не впливають на основний рейтинг.', 'Fewer than 100 shared SNPs; they do not affect the main ranking.')) + '</p>' + inferenceTable(lowCoverage, false) + '</details>' : '') + '<p class="hmGcieFootnote">' + esc(tx('Оцінка використовує активний зразок і виміряні частоти HelixMap локально. Потрібні перевірка на відкладених зразках і калібрування; поріг у 100 SNP тимчасовий.', 'This score uses the active sample and HelixMap measured frequencies locally. Held-out validation and calibration are still needed; the 100-SNP floor is provisional.')) + '</p>';
    host.innerHTML = html;
    $('gcieRunStatus').textContent = tx('Аналіз завершено локально', 'Analysis complete locally');
  }
  function renderRegionSelect() {
    var s = getState(), select = $('gcieRegionFilter'), conSelect = $('gcieConnectionSelect');
    if (!select || !conSelect) return;
    var selectedRegion = select.value, selectedPop = conSelect.value;
    select.innerHTML = '<option value="">' + esc(tx('Усі регіони', 'All regions')) + '</option>' + s.regions.map(function (r) { return '<option value="' + esc(r.code) + '">' + esc(regionLabel(r.code, r.name)) + '</option>'; }).join('');
    if (selectedRegion) select.value = selectedRegion;
    var options = getCatalog().filter(function (p) { return p.measured >= 20; });
    conSelect.innerHTML = '<option value="">' + esc(tx('Обери популяцію…', 'Choose a population…')) + '</option>' + options.map(function (p) { return '<option value="' + esc(p.code) + '">' + esc(p.name) + '</option>'; }).join('');
    if (selectedPop) conSelect.value = selectedPop;
    $('gcieConnectionsRun').disabled = !conSelect.value;
  }
  function showView(name) {
    document.querySelectorAll('[data-gcie-view]').forEach(function (b) {
      var on = b.getAttribute('data-gcie-view') === name; b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('.hmGcieView').forEach(function (p) {
      var on = p.id === 'gcieView-' + name; p.classList.toggle('active', on); p.hidden = !on;
    });
    if (name === 'explorer') renderExplorer();
    if (name === 'map') renderAtlas();
    if (name === 'connections') renderRegionSelect();
    if (name === 'profile') renderCompare();
    if (name === 'reference') { renderAadr(); renderPanelManifest(); }
  }
  function renderProfile(code, targetId) {
    var row = getCatalog().find(function (x) { return x.code === code; });
    if (!row) return;
    selectedCode = code;
    var target = $(targetId || 'gcieProfileDetail');
    if (!target) return;
    var s = getState(), region = s.regions.find(function (x) { return x.code === row.region; });
    target.innerHTML = '<div class="hmGcieProfileHead"><div><span class="hmGcieEyebrow">' + esc(tx('ПРОФІЛЬ РЕФЕРЕНСУ', 'REFERENCE PROFILE')) + '</span><h3>' + esc(row.name) + '</h3><p>' + esc(row.code) + ' · ' + esc(region ? regionLabel(region.code, region.name) : row.region || tx('Регіон не вказано', 'Region not listed')) + '</p></div><span class="hmGcieStatus ' + row.status + '">' + esc(statusLabel(row.status)) + '</span></div>';
    target.innerHTML += '<div class="hmGcieEvidenceGrid"><div><small>' + esc(tx('Виміряні частоти', 'Measured frequencies')) + '</small><b>' + row.measured.toLocaleString() + '</b></div><div><small>' + esc(tx('Літературні частоти', 'Literature frequencies')) + '</small><b>' + row.literature.toLocaleString() + '</b></div><div><small>' + esc(tx('Змішані / проксі', 'Blended / proxy')) + '</small><b>' + row.blended.toLocaleString() + '</b></div><div><small>' + esc(tx('Всього маркерів', 'Total markers')) + '</small><b>' + row.total.toLocaleString() + '</b></div></div>';
    var peers = getCatalog().filter(function (p) { return p.region && p.region === row.region && p.code !== row.code; }).slice(0, 6);
    var peerHtml = peers.length ? peers.map(function (p) { return '<button class="hmGcieTextButton hmGciePeerButton" type="button" data-gcie-profile="' + esc(p.code) + '">' + esc(p.name) + ' <small>' + esc(p.code) + '</small></button>'; }).join('') : '<p>' + esc(tx('Інших профілів із цим регіональним тегом немає.', 'No other profiles share this region tag.')) + '</p>';
    target.innerHTML += '<div class="hmGcieProfileSections">' +
      '<section><h4>' + esc(tx('01 · Огляд', '01 · Overview')) + '</h4><p>' + esc(tx('Назва, код і широке регіональне групування взяті з метаданих HelixMap.', 'Name, code, and broad region grouping come from HelixMap metadata.')) + '</p></section>' +
      '<section><h4>' + esc(tx('02 · Генетичний профіль', '02 · Genetic profile')) + '</h4><p>' + esc(tx('Кількість маркерів показує покриття частотами в спільній панелі; це не оцінка різноманіття чи точності класифікації.', 'Marker counts show frequency coverage in the shared panel; they are not a diversity or classification-accuracy estimate.')) + '</p></section>' +
      '<section><h4>' + esc(tx('03 · Історичний розвиток', '03 · Historical development')) + '</h4><p>' + esc(tx('Історичний опис, датування та міграційні свідчення не входять у поточні метадані.', 'Historical description, dates, and migration evidence are not included in the current metadata.')) + '</p></section>' +
      '<section><h4>' + esc(tx('04 · Географічний розподіл', '04 · Geographic distribution')) + '</h4><p>' + esc(tx('Доступний лише широкий регіональний тег. Координат зразків і меж територій у панелі немає.', 'Only a broad region tag is available. The panel has no sample coordinates or territorial boundaries.')) + '</p></section>' +
      '<section><h4>' + esc(tx('05 · Інші референси цього регіону', '05 · Other references in this region')) + '</h4><p>' + esc(tx('Спільний тег означає категоризацію в каталозі, а не доведений генетичний зв’язок.', 'A shared tag reflects catalogue grouping, not a proven genetic relationship.')) + '</p>' + peerHtml + '</section>' +
      '<section><h4>' + esc(tx('06 · Генетичні зв’язки', '06 · Genetic connections')) + '</h4><p>' + esc(tx('Порівняй цей профіль з іншими за виміряними частотами панелі.', 'Compare this profile with others using measured panel frequencies.')) + '</p><button type="button" class="hmGcieTextButton" data-gcie-open-connections="' + esc(row.code) + '">' + esc(tx('Відкрити порівняння →', 'Open comparison →')) + '</button></section>' +
      '<section><h4>' + esc(tx('07 · Якість референсу', '07 · Reference quality')) + '</h4><p>' + esc(evidenceLabel(row) + ' · ' + row.measured.toLocaleString() + ' ' + tx('виміряних із ', 'measured of ') + getState().panel.length.toLocaleString() + ' ' + tx('SNP панелі; це показник покриття, не точності.', 'panel SNPs; this is coverage, not accuracy.')) + '</p></section>' +
      '<section><h4>' + esc(tx('08 · Джерела та обмеження', '08 · Sources and limits')) + '</h4><p>' + esc(tx('Загальний список джерел і ліцензія панелі наведені в GCIE → Лабораторія референсів. Точне першоджерело й розмір вибірки цього профілю можуть бути відсутні.', 'The panel-wide source list and license are shown in GCIE → Reference Lab. The exact source study and sample size for this profile may be unavailable.')) + '</p></section>' +
      '</div>';
    if (targetId === 'gcieExploreDetail') target.innerHTML += '<button type="button" class="btn hmGcieOpenProfile" data-gcie-open-profile="' + esc(row.code) + '">' + esc(tx('Відкрити повний профіль →', 'Open full profile →')) + '</button>';
  }
  function renderCompare() {
    var a = $('gcieCompareA'), b = $('gcieCompareB'), host = $('gcieCompareResult');
    if (!a || !b || !host) return;
    var catalog = getCatalog(), options = '<option value="">' + esc(tx('Обери профіль…', 'Choose a profile…')) + '</option>' + catalog.map(function (p) { return '<option value="' + esc(p.code) + '">' + esc(popLabel(p.code, p.name)) + '</option>'; }).join('');
    var av = a.value || selectedCode, bv = b.value;
    a.innerHTML = options; b.innerHTML = options; a.value = av; b.value = bv;
    $('gcieCompareTitle').textContent = tx('Порівняння профілів', 'Compare reference profiles');
    $('gcieCompareIntro').textContent = tx('Покриття та джерела двох профілів каталогу.', 'Coverage and evidence for two catalogue profiles.');
    $('gcieCompareALabel').textContent = tx('Перший профіль', 'First profile');
    $('gcieCompareBLabel').textContent = tx('Другий профіль', 'Second profile');
    host.innerHTML = [a.value, b.value].map(function (code) {
      var row = catalog.find(function (p) { return p.code === code; });
      return row ? '<article class="hmGcieMatchCard"><b>' + esc(popLabel(row.code, row.name)) + '</b><span>' + esc(row.region || '—') + '</span><span>' + esc(evidenceLabel(row)) + '</span><span>' + esc(tx('Прямі SNP ', 'Direct SNPs ') + row.measured + ' / ' + getState().panel.length) + '</span></article>' : '<div class="hmGcieEmpty">' + esc(tx('Обери профіль', 'Choose a profile')) + '</div>';
    }).join('');
  }
  function renderExplorer() {
    var rows = getCatalog(), list = $('gcieCommunityList'), query = ($('gcieSearch').value || '').toLowerCase().trim(), region = $('gcieRegionFilter').value, status = $('gcieStatusFilter').value;
    renderRegionSelect();
    var filtered = rows.filter(function (p) {
      return (!query || (p.name + ' ' + p.code).toLowerCase().indexOf(query) >= 0) && (!region || p.region === region) && (!status || p.status === status);
    });
    $('gcieCatalogCount').textContent = filtered.length.toLocaleString() + ' / ' + rows.length.toLocaleString() + ' ' + tx('популяцій', 'populations');
    if (!filtered.length) { list.innerHTML = '<div class="hmGcieEmpty">' + esc(tx('За цими фільтрами записів немає.', 'No entries match these filters.')) + '</div>'; return; }
    list.innerHTML = filtered.map(function (p) {
      var r = getState().regions.find(function (x) { return x.code === p.region; });
      return '<button type="button" class="hmGcieCommunityRow" data-gcie-profile="' + esc(p.code) + '"><span><b>' + esc(popLabel(p.code, p.name)) + '</b><small>' + esc(p.code) + ' · ' + esc(r ? regionLabel(r.code, r.name) : p.region || p.cont || '—') + '</small></span><span class="hmGcieCommunityMeta"><i class="hmGcieStatusDot ' + p.status + '"></i>' + p.measured.toLocaleString() + ' ' + esc(tx('виміряних', 'measured')) + '</span></button>';
    }).join('');
    if (selectedCode) renderProfile(selectedCode, 'gcieExploreDetail');
  }
  function renderAtlas() {
    var regions = getState().regions, rows = getCatalog(), host = $('gcieRegionAtlas');
    host.innerHTML = regions.map(function (r) {
      var group = rows.filter(function (p) { return p.region === r.code; }), measured = group.filter(function (p) { return p.measured >= 20; }).length;
      return '<button type="button" class="hmGcieRegionCard" data-gcie-region="' + esc(r.code) + '"><span>' + esc(r.cont) + '</span><b>' + esc(regionLabel(r.code, r.name)) + '</b><small>' + group.length + ' ' + esc(tx('профілів', 'profiles')) + ' · ' + measured + ' ' + esc(tx('з виміряними частотами', 'with measured frequencies')) + '</small></button>';
    }).join('');
  }
  function calculateConnections() {
    var code = $('gcieConnectionSelect').value, panel = getState().panel, catalog = getCatalog(), base = catalog.find(function (p) { return p.code === code; });
    if (!base) return;
    var all = catalog.filter(function (p) { return p.code !== code; }).map(function (other) {
      var total = 0, n = 0;
      panel.forEach(function (snp) {
        if (!snp || !snp.freqs || !snp.q) return;
        var a = snp.freqs[code], b = snp.freqs[other.code], qa = Number(snp.q[code]), qb = Number(snp.q[other.code]);
        if (a == null || b == null || !Number.isFinite(Number(a)) || !Number.isFinite(Number(b)) || !Number.isFinite(qa) || !Number.isFinite(qb) || qa < 0.999 || qb < 0.999) return;
        total += Math.abs(Number(a) - Number(b)); n++;
      });
      return { code: other.code, name: other.name, region: other.region, n: n, distance: n ? total / n : null };
    }).filter(function (x) { return x.n >= 20; }).sort(function (a, b) { return a.distance - b.distance; });
    var out = all.filter(function (x) { return x.n >= GCIE_MIN_RANKED_MARKERS; }).slice(0, 12);
    var low = all.filter(function (x) { return x.n < GCIE_MIN_RANKED_MARKERS; });
    var host = $('gcieConnectionsResult');
    function makeTable(rows, showRank) {
      return '<div class="hmGcieTableWrap"><table class="hmGcieTable"><thead><tr>' + (showRank ? '<th>#</th>' : '') + '<th>' + esc(tx('Популяція', 'Population')) + '</th><th>' + esc(tx('Регіон', 'Region')) + '</th><th>' + esc(tx('Відстань частот ↓', 'Frequency distance ↓')) + '</th><th>' + esc(tx('Спільні SNP', 'Shared SNPs')) + '</th><th>' + esc(tx('Якість референсу', 'Reference evidence')) + '</th></tr></thead><tbody>' + rows.map(function (x, i) {
        var r = getState().regions.find(function (item) { return item.code === x.region; }), ref = catalog.find(function (p) { return p.code === x.code; });
        var qualityDetail = ref ? tx('Виміряні ', 'Direct ') + ref.measured + ' · ' + tx('літературні ', 'literature ') + ref.literature + ' · ' + tx('змішані ', 'blended ') + ref.blended + ' · ' + tx('інші ', 'other ') + ref.other + ' · ' + tx('невідомі ', 'unclassified ') + ref.unclassified + ' / ' + panel.length + ' ' + tx('SNP панелі', 'panel SNPs') : '—';
        return '<tr>' + (showRank ? '<td>' + (i + 1) + '</td>' : '') + '<td><button class="hmGcieTextButton" type="button" data-gcie-profile="' + esc(x.code) + '">' + esc(popLabel(x.code, x.name)) + '</button><small>' + esc(x.code) + '</small></td><td>' + esc(r ? regionLabel(r.code, r.name) : x.region || '—') + '</td><td>' + x.distance.toFixed(4) + '</td><td>' + x.n.toLocaleString() + '</td><td>' + esc(evidenceLabel(ref)) + '<small>' + esc(qualityDetail) + '</small></td></tr>';
      }).join('') + '</tbody></table></div>';
    }
    if (!out.length && !low.length) { host.innerHTML = '<div class="hmGcieEmpty">' + esc(tx('Немає достатньо спільних виміряних маркерів для порівняння.', 'Not enough shared measured markers for this comparison.')) + '</div>'; return; }
    if (!out.length) {
      host.innerHTML = '<div class="hmGcieNotice"><b>' + esc(tx('Надійний рейтинг поки неможливий', 'No sufficiently covered ranking yet')) + '</b><span>' + esc(tx('Жодна пара не досягла попереднього порогу у 100 спільних SNP. Нижче наведено лише дослідницькі збіги з малою кількістю маркерів.', 'No comparison reached the provisional 100 shared-SNP floor. The exploratory low-coverage matches are listed below.')) + '</span></div><h4 class="hmGcieLowCoverageTitle">' + esc(tx('Мале покриття · не ранжувати як надійний збіг', 'Low coverage · do not treat as a reliable rank')) + '</h4>' + makeTable(low, false) + '<p class="hmGcieFootnote">' + esc(tx('Поріг 100 — тимчасове правило інтерфейсу, не науково відкалібрована межа. SNP можуть бути зчепленими, а показник не має оцінки статистичної невизначеності.', 'The 100-marker floor is a temporary UI guardrail, not a scientifically calibrated cutoff. SNPs may be linked, and this score has no estimate of statistical uncertainty.')) + '</p>'; return;
    }
    var net = out.slice(0, 8), network = '<svg class="hmGcieNetwork" viewBox="0 0 900 310" role="img" aria-label="Population frequency similarity network">';
    net.forEach(function (x, i) { var a = (Math.PI * 2 * i / net.length) - Math.PI / 2, nx = 450 + Math.cos(a) * 300, ny = 150 + Math.sin(a) * 100; network += '<line x1="450" y1="150" x2="' + nx.toFixed(1) + '" y2="' + ny.toFixed(1) + '" class="hmGcieEdge"/><text x="' + nx.toFixed(1) + '" y="' + (ny - 24).toFixed(1) + '" class="hmGcieEdgeLabel">' + x.distance.toFixed(3) + '</text><g class="hmGcieNode" role="button" tabindex="0" data-gcie-profile="' + esc(x.code) + '"><circle cx="' + nx.toFixed(1) + '" cy="' + ny.toFixed(1) + '" r="18"/><text x="' + nx.toFixed(1) + '" y="' + (ny + 4).toFixed(1) + '">' + esc(x.code) + '</text><title>' + esc(x.name) + ' · ' + x.distance.toFixed(4) + '</title></g>'; });
    network += '<g class="hmGcieNode hmGcieNodeCenter"><circle cx="450" cy="150" r="30"/><text x="450" y="154">' + esc(base.code) + '</text><title>' + esc(base.name) + '</title></g></svg>';
    var tiePairs = [];
    for (var ti = 1; ti < out.length; ti++) if (out[ti - 1].distance.toFixed(3) === out[ti].distance.toFixed(3)) tiePairs.push({ a: out[ti - 1], b: out[ti] });
    var tieNote = tiePairs.length ? '<div class="hmGcieNearTie"><b>' + esc(tx('Майже однакові оцінки', 'Near-tied scores')) + '</b><span>' + esc(tiePairs.map(function (pair) { return popLabel(pair.a.code, pair.a.name) + ' / ' + popLabel(pair.b.code, pair.b.name) + ' · Δ ' + Math.abs(pair.b.distance - pair.a.distance).toFixed(4); }).join(' · ') + '. ' + tx('Округлення до 0.001; це не статистичний тест.', 'Rounded to 0.001; this is not a statistical test.')) + '</span></div>' : '';
    host.innerHTML = '<div class="hmGcieResultsHead"><div><h3>' + esc(tx('Найближчі частотні профілі до ', 'Closest frequency profiles to ') + base.name) + '</h3><p>' + esc(tx('Нижча середня різниця частот означає більшу схожість у доступних спільних маркерах. Поріг рейтингу — 100 спільних SNP, тимчасовий.', 'Lower mean frequency difference means greater similarity across shared markers. The 100 shared-SNP ranking floor is provisional.')) + '</p></div></div>' + tieNote + network + makeTable(out, true) + (low.length ? '<details class="hmGcieLowCoverage"><summary>' + esc(tx('Показати збіги з малим покриттям (', 'Show low-coverage matches (') + low.length + ')') + '</summary><p>' + esc(tx('Менше ніж 100 спільних SNP. Ці результати дослідницькі та не включені в основний рейтинг.', 'Fewer than 100 shared SNPs. These exploratory results are excluded from the main ranking.')) + '</p>' + makeTable(low, false) + '</details>' : '') + '<p class="hmGcieFootnote">' + esc(tx('Оцінка — середня абсолютна різниця виміряних частот HelixMap на спільних SNP з q≥0.999. Це не спорідненість і не походження. SNP можуть бути зчепленими; невизначеність не відкалібрована. Поріг у 100 — тимчасове правило інтерфейсу.', 'Score is mean absolute difference in HelixMap measured frequencies at shared SNPs with q≥0.999. It is not kinship or ancestry. SNPs may be linked; uncertainty is not calibrated. The 100-marker floor is a provisional UI rule.')) + '</p>';
  }
  function openProfile(code, target) {
    renderProfile(code, target || 'gcieProfileDetail');
    showView('profile');
    renderRegionSelect();
    var select = $('gcieConnectionSelect');
    if (select) { select.value = code; $('gcieConnectionsRun').disabled = !select.value; }
  }
  function wire() {
    $('gcieDistanceTitle').textContent = tx('Відстань · як читати оцінку', 'Distance · how to read the score');
    $('gcieDistanceIntro').textContent = tx('Відстань — зважена середня абсолютна різниця між половиною спостережуваної кількості алелів і референсною частотою. Менше значення означає ближчий профіль на вибраних маркерах. Вибір і покриття SNP впливають на результат.', 'Distance is the weighted mean absolute difference between half the observed allele dosage and the reference allele frequency. Lower values indicate closer profiles on selected markers. SNP selection and coverage affect the result.');
    document.querySelectorAll('[data-gcie-view]').forEach(function (b) { b.addEventListener('click', function () { showView(b.getAttribute('data-gcie-view')); }); });
    $('gcieRun').addEventListener('click', calculateInference);
    $('gcieCompareA').addEventListener('change', renderCompare);
    $('gcieCompareB').addEventListener('change', renderCompare);
    $('gcieOpenAncientMap').textContent = tx('AADR · Мапа й часова шкала →', 'AADR · Sample map and timeline →');
    $('gcieOpenAncientMap').addEventListener('click', function () {
      showView('reference'); $('gcieAadrMap').scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
    $('gcieDashExplore').addEventListener('click', function () { showView('explorer'); });
    $('gcieSearch').addEventListener('input', renderExplorer);
    $('gcieRegionFilter').addEventListener('change', renderExplorer);
    $('gcieStatusFilter').addEventListener('change', renderExplorer);
    $('gcieConnectionSelect').addEventListener('change', function () { $('gcieConnectionsRun').disabled = !this.value; });
    $('gcieConnectionsRun').addEventListener('click', calculateConnections);
    $('gcieAadrFile').addEventListener('change', function () { importAadrFile(this.files && this.files[0]); });
    $('gcieAadrSearch').addEventListener('input', renderAadr);
    $('gcieAadrTimeline').addEventListener('input', function () { renderAadrTimeline(); renderAadr(); });
    document.addEventListener('click', function (e) {
      var fullProfile = e.target.closest('[data-gcie-open-profile]');
      if (fullProfile) { openProfile(fullProfile.getAttribute('data-gcie-open-profile')); return; }
      var connection = e.target.closest('[data-gcie-open-connections]');
      if (connection) { var code = connection.getAttribute('data-gcie-open-connections'); showView('connections'); renderRegionSelect(); $('gcieConnectionSelect').value = code; $('gcieConnectionsRun').disabled = !code; return; }
      var profile = e.target.closest('[data-gcie-profile]');
      if (profile) {
        var code = profile.getAttribute('data-gcie-profile');
        if (profile.closest('#gcieCommunityList')) renderProfile(code, 'gcieExploreDetail');
        else openProfile(code);
        return;
      }
      var regionBtn = e.target.closest('[data-gcie-region]');
      if (regionBtn) { renderRegionSelect(); $('gcieRegionFilter').value = regionBtn.getAttribute('data-gcie-region'); showView('explorer'); renderExplorer(); }
    });
    document.addEventListener('keydown', function (e) {
      var node = e.target.closest && e.target.closest('.hmGcieNode[role="button"]');
      if (node && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openProfile(node.getAttribute('data-gcie-profile')); }
    });
    new MutationObserver(function () {
      catalogCache = null; updateStatus();
      if (!aadrRows.length) renderAadr();
      var active = document.querySelector('.hmGcieView.active');
      if (!active) return;
      if (active.id === 'gcieView-explorer') renderExplorer();
      else if (active.id === 'gcieView-map') renderAtlas();
      else if (active.id === 'gcieView-connections') { renderRegionSelect(); if ($('gcieConnectionSelect').value) calculateConnections(); }
      else if (active.id === 'gcieView-reference') { renderAadr(); renderPanelManifest(); }
      else if (active.id === 'gcieView-profile' && selectedCode) renderProfile(selectedCode);
      else if (active.id === 'gcieView-inference' && !$('gcieResults').hidden) calculateInference();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    updateStatus();
    renderAadr();
  }
  window.__helixGcieRefresh = updateStatus;
  document.addEventListener('DOMContentLoaded', wire);
})();
