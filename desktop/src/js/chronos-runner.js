(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var outputDir = '';
  var busy = false;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function setStatus(message, kind) {
    var host = $('chronosStatus');
    host.textContent = message;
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
    $('chronosProgressLabel').textContent = event.completed + ' / ' + event.total + ' · ' + event.scenario + ' · реплікація ' + event.replicate;
    setStatus('Поточні RMSE: current ' + Number(event.heldout_rmse_current).toFixed(5) + ', historical ' + Number(event.heldout_rmse_historical).toFixed(5) + '.');
  }
  function renderFinished(event) {
    $('chronosProgressFill').style.width = '100%';
    var summary = event.overall_summary;
    if (summary) {
      $('chronosRunSummary').hidden = false;
      $('chronosRunSummary').innerHTML = '<table class="hmGcieTable"><thead><tr><th>Показник</th><th>Значення</th></tr></thead><tbody>' +
        '<tr><td>Середня ΔRMSE historical − current</td><td>' + Number(summary.mean_historical_minus_current_RMSE).toFixed(6) + '</td></tr>' +
        '<tr><td>Парний bootstrap 95% інтервал</td><td>[' + Number(summary.bootstrap_95_CI[0]).toFixed(6) + ', ' + Number(summary.bootstrap_95_CI[1]).toFixed(6) + ']</td></tr>' +
        '</tbody></table>';
    }
    var files = event.summary_file ? event.replicate_file + ' та ' + event.summary_file : event.replicate_file;
    setStatus('Готово за ' + Number(event.elapsed_seconds).toFixed(1) + ' с. Файли збережено в обраній папці: ' + files + ' і run_manifest.json.');
    $('chronosProgressLabel').textContent = 'Завершено';
  }
  function onWorkerEvent(event) {
    if (!event || !event.event) return;
    if (event.event === 'started') {
      $('chronosProgress').hidden = false;
      $('chronosProgressFill').style.width = '0%';
      $('chronosProgressLabel').textContent = 'Підготовка симуляцій…';
      setStatus('Запущено CHRONOS ' + event.mode + '. Зачекай завершення поточної реплікації.');
    } else if (event.event === 'progress') {
      renderProgress(event);
    } else if (event.event === 'finished') {
      renderFinished(event);
      setBusy(false);
    } else if (event.event === 'error') {
      setStatus(event.message || 'Помилка CHRONOS worker.', 'error');
      setBusy(false);
    } else if (event.event === 'log') {
      setStatus(event.message || 'CHRONOS worker повідомив про подію.');
    }
  }

  function wire() {
    if (!window.helixChronos) {
      setStatus('CHRONOS runner доступний лише в HelixMap Desktop.');
      return;
    }
    window.helixChronos.onEvent(onWorkerEvent);
    $('chronosChooseOutput').addEventListener('click', async function () {
      try {
        var selected = await window.helixChronos.chooseOutput();
        if (selected) {
          outputDir = selected;
          $('chronosRun').disabled = false;
          setStatus('Папка результатів: ' + outputDir);
        }
      } catch (error) { setStatus(error.message, 'error'); }
    });
    $('chronosRun').addEventListener('click', async function () {
      if (busy || !outputDir) return;
      $('chronosRunSummary').hidden = true;
      $('chronosRunSummary').textContent = '';
      $('chronosProgress').hidden = false;
      $('chronosProgressFill').style.width = '0%';
      setBusy(true);
      try {
        await window.helixChronos.run({
          mode: $('chronosRunMode').value,
          outputDir: outputDir,
          saveTrees: $('chronosSaveTrees').checked
        });
      } catch (error) {
        setStatus(error.message || 'CHRONOS run failed.', 'error');
        setBusy(false);
      }
    });
    $('chronosCancel').addEventListener('click', async function () {
      await window.helixChronos.cancel();
      setStatus('Запит на зупинку надіслано.');
    });
  }
  document.addEventListener('DOMContentLoaded', wire);
})();
