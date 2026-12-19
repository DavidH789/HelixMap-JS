(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var outputDir = '';
  var busy = false;
  var runId = 0;
  var lastStatus = null;
  var lastView = null;
  function tr(uk, en) {
    return typeof window.hx === 'function' ? window.hx(uk, en) : en;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function setStatus(uk, en, kind) {
    lastStatus = [uk, en, kind];
    var host = $('chronosStatus');
    host.textContent = tr(uk, en);
    host.classList.toggle('hmChronosError', kind === 'error');
  }
  function setBusy(value) {
    busy = value;
    $('chronosRun').disabled = value || !outputDir;
    $('chronosCancel').disabled = !value;
    $('chronosChooseOutput').disabled = value;
    $('chronosRunMode').disabled = value;
    $('chronosSaveTrees').disabled = value;
  }
  function renderProgress(event) {
    var box = $('chronosProgress');
    box.hidden = false;
    var pct = event.total ? Math.round(event.completed * 100 / event.total) : 0;
    $('chronosProgressFill').style.width = pct + '%';
    $('chronosProgressLabel').textContent = event.completed + ' / ' + event.total + ' · ' + event.scenario + ' · ' + tr('реплікація ', 'replicate ') + event.replicate;
    var values = Number(event.heldout_rmse_current).toFixed(5) + ', ';
    var historical = Number(event.heldout_rmse_historical).toFixed(5) + '.';
    setStatus('Поточні RMSE: сучасна ' + values + 'історична ' + historical, 'Current RMSE: current ' + values + 'historical ' + historical);
  }
  function renderFinished(event) {
    $('chronosProgressFill').style.width = '100%';
    var summary = event.overall_summary;
    if (summary) {
      $('chronosRunSummary').hidden = false;
      $('chronosRunSummary').innerHTML = '<table class="hmGcieTable"><thead><tr><th>' + tr('Показник', 'Metric') + '</th><th>' + tr('Значення', 'Value') + '</th></tr></thead><tbody>' +
        '<tr><td>' + tr('Середня ΔRMSE історична − сучасна', 'Mean ΔRMSE historical − current') + '</td><td>' + Number(summary.mean_historical_minus_current_RMSE).toFixed(6) + '</td></tr>' +
        '<tr><td>' + tr('Парний 95% бутстреп-інтервал', 'Paired bootstrap 95% interval') + '</td><td>[' + Number(summary.bootstrap_95_CI[0]).toFixed(6) + ', ' + Number(summary.bootstrap_95_CI[1]).toFixed(6) + ']</td></tr>' +
        '</tbody></table>';
    }
    var files = event.summary_file ? event.replicate_file + ', ' + event.summary_file : event.replicate_file;
    var seconds = Number(event.elapsed_seconds).toFixed(1);
    setStatus('Готово за ' + seconds + ' с. Файли збережено в обраній папці: ' + files + ', run_manifest.json.', 'Completed in ' + seconds + ' s. Files saved to the selected folder: ' + files + ', run_manifest.json.');
    $('chronosProgressLabel').textContent = tr('Завершено', 'Completed');
  }
  function onWorkerEvent(event) {
    if (!busy || !event || !event.event) return;
    lastView = event;
    if (event.event === 'started') {
      $('chronosProgress').hidden = false;
      $('chronosProgressFill').style.width = '0%';
      $('chronosProgressLabel').textContent = tr('Підготовка симуляцій…', 'Preparing simulations…');
      setStatus('Запущено CHRONOS ' + event.mode + '. Зачекай завершення поточної реплікації.', 'CHRONOS ' + event.mode + ' started. Waiting for the current replicate to finish.');
    } else if (event.event === 'progress') {
      renderProgress(event);
    } else if (event.event === 'finished') {
      renderFinished(event);
      $('chronosCancel').disabled = true;
    } else if (event.event === 'error') {
      setStatus(event.message || 'Помилка процесу CHRONOS.', event.message || 'CHRONOS worker error.', 'error');
      $('chronosCancel').disabled = true;
    } else if (event.event === 'log') {
      setStatus(event.message || 'Процес CHRONOS повідомив про подію.', event.message || 'CHRONOS worker reported an event.');
    }
  }

  function wire() {
    setStatus('Обери папку для CSV і натисни «Запустити». Повний прогін займав близько 8 секунд у тестовому середовищі. Час на цьому комп’ютері може відрізнятися.', 'Choose a folder for CSV files and select Run. A full run took about 8 seconds in the test environment. Time on this computer may vary.');
    if (!window.helixChronos) {
      setStatus('Запуск CHRONOS доступний лише в HelixMap Desktop.', 'The CHRONOS runner is available only in HelixMap Desktop.');
      return;
    }
    window.helixChronos.onEvent(onWorkerEvent);
    $('chronosChooseOutput').addEventListener('click', async function () {
      try {
        var selected = await window.helixChronos.chooseOutput();
        if (selected) {
          lastView = null;
          $('chronosProgress').hidden = true;
          $('chronosRunSummary').hidden = true;
          outputDir = selected;
          $('chronosRun').disabled = false;
          setStatus('Папка результатів: ' + outputDir, 'Results folder: ' + outputDir);
        }
      } catch (error) { setStatus(error.message, error.message, 'error'); }
    });
    $('chronosRun').addEventListener('click', async function () {
      if (busy || !outputDir) return;
      runId++;
      lastView = null;
      $('chronosRunSummary').hidden = true;
      $('chronosRunSummary').textContent = '';
      $('chronosProgress').hidden = false;
      $('chronosProgressFill').style.width = '0%';
      $('chronosProgressLabel').textContent = '';
      setStatus('Запуск CHRONOS…', 'Starting CHRONOS…');
      setBusy(true);
      try {
        var result = await window.helixChronos.run({
          mode: $('chronosRunMode').value,
          outputDir: outputDir,
          saveTrees: $('chronosSaveTrees').checked
        });
        if (result && result.canceled) {
          lastView = null;
          $('chronosProgress').hidden = true;
          $('chronosRunSummary').hidden = true;
          setStatus('CHRONOS зупинено.', 'CHRONOS stopped.');
        }
      } catch (error) {
        lastView = null;
        $('chronosProgress').hidden = true;
        $('chronosRunSummary').hidden = true;
        setStatus(error.message || 'Не вдалося запустити CHRONOS.', error.message || 'CHRONOS run failed.', 'error');
      } finally {
        setBusy(false);
      }
    });
    $('chronosCancel').addEventListener('click', async function () {
      if (!busy || this.disabled) return;
      var current = runId;
      $('chronosCancel').disabled = true;
      var stopped;
      try { stopped = await window.helixChronos.cancel(); }
      catch (_) { stopped = false; }
      if (!busy || current !== runId || (lastView && ['finished', 'error'].includes(lastView.event))) return;
      lastView = null;
      if (stopped) {
        setStatus('Запит на зупинку надіслано.', 'Stop request sent.');
      } else {
        $('chronosCancel').disabled = false;
        setStatus('Не вдалося зупинити CHRONOS. Спробуй ще раз.', 'Could not stop CHRONOS. Try again.', 'error');
      }
    });
  }
  document.addEventListener('DOMContentLoaded', wire);
  new MutationObserver(function () {
    if (lastView && lastView.event === 'progress') renderProgress(lastView);
    else if (lastView && lastView.event === 'finished') renderFinished(lastView);
    else if (lastView && lastView.event === 'started') {
      $('chronosProgressLabel').textContent = tr('Підготовка симуляцій…', 'Preparing simulations…');
      if (lastStatus) setStatus.apply(null, lastStatus);
    } else if (lastStatus) setStatus.apply(null, lastStatus);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
