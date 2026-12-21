const { app, BrowserWindow } = require('electron');
const path = require('node:path');
const assert = require('node:assert/strict');

function checkSearch() {
  const input = document.getElementById('hmCommandSearchInput');
  const list = document.getElementById('hmCommandSearchResults');
  const search = value => {
    input.focus();
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const press = (key, target = input) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  const initial = location.hash;
  input.blur();
  document.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'л', code: 'KeyK', ctrlKey: true, cancelable: true
  }));
  const ukrainianShortcut = document.activeElement === input;
  search('settings');
  search('');
  press('Enter');
  const emptyIgnored = location.hash === initial;
  search('map');
  press('ArrowDown');
  const focused = list.contains(document.activeElement);
  press('Escape', document.activeElement);
  const dismissed = focused && list.hidden && document.activeElement === input;
  search('settings');
  press('Enter');
  const settings = document.querySelector('#uxPanel-settings').classList.contains('active');
  search('chronos');
  press('Enter');
  const chronos = document.querySelector('#uxPanel-gcie').classList.contains('active')
    && !document.getElementById('gcieView-chronos').hidden;
  return { ukrainianShortcut, emptyIgnored, dismissed, settings, chronos };
}

async function checkBrandThemes() {
  const logo = document.getElementById('logoMark');
  const geometry = () => [...logo.querySelectorAll('path')].map(path => path.getAttribute('d')).join('|');
  const readTheme = () => {
    const palette = getComputedStyle(logo);
    return {
      activeTheme: document.documentElement.classList.contains('helix-light') ? 'light' : 'dark',
      background: palette.getPropertyValue('--logo-background').trim(),
      inkStart: palette.getPropertyValue('--logo-ink-start').trim(),
      inkEnd: palette.getPropertyValue('--logo-ink-end').trim(),
      geometry: geometry(),
      width: logo.querySelector('svg').getBoundingClientRect().width
    };
  };
  const select = async color => {
    document.querySelector('#themeToggle [data-theme="' + color + '"]').click();
    await new Promise(resolve => setTimeout(resolve, 350));
  };
  const originalTheme = document.documentElement.classList.contains('helix-light') ? 'light' : 'dark';
  try {
    await select('light');
    const light = readTheme();
    await select('dark');
    const dark = readTheme();
    await select('light');
    const returned = readTheme();
    return {
      visible: light.width > 0 && dark.width === light.width,
      sameShape: Boolean(light.geometry) && dark.geometry === light.geometry,
      switchesTheme: light.activeTheme === 'light' && dark.activeTheme === 'dark',
      distinctPalettes: Boolean(light.background && dark.background && light.inkStart && dark.inkStart &&
        light.inkEnd && dark.inkEnd) && light.background !== dark.background &&
        light.inkStart !== dark.inkStart && light.inkEnd !== dark.inkEnd,
      roundTrip: JSON.stringify(returned) === JSON.stringify(light)
    };
  } finally {
    await select(originalTheme);
  }
}

async function checkInheritance() {
  const $ = id => document.getElementById('inheritance' + id);
  const waitFor = async predicate => {
    for (let attempt = 0; attempt < 100; attempt++) {
      if (predicate()) return;
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    throw new Error('Inheritance check timed out');
  };
  const search = document.getElementById('hmCommandSearchInput');
  window.HelixI18n.setLang('en');
  search.value = 'trio phasing';
  search.dispatchEvent(new Event('input', { bubbles: true }));
  search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  const opened = location.hash === '#inheritance' &&
    document.getElementById('uxPanel-inheritance').classList.contains('active');

  $('SoloDemo').click();
  await waitFor(() => !$('Results').hidden && $('Plot').width > 0);
  const singleDemo = !$('Trio').open && $('Chromosome').options.length === 22 &&
    $('Source').textContent.includes('Synthetic single-sample example') &&
    $('SoloForm').contains($('SoloDemo')) &&
    $('SoloFile').files[0]?.name === 'Synthetic_PofO_Assigned.vcf' &&
    $('Child').files.length === 0 && $('Mom').files.length === 0 && $('Dad').files.length === 0;
  const demoFile = $('SoloFile').files[0];
  document.getElementById('modeBtnPro').click();
  window.helixNavigate('lab');
  const labPanel = document.getElementById('hmLabPanel-inheritance');
  const labTab = document.getElementById('hmLabTab-inheritance');
  const labShortcut = [...document.querySelectorAll('#hmLabPanel-overview .hmLabJumpCard')]
    .find(card => card.querySelector('strong').textContent === 'DNA Inheritance');
  labShortcut.click();
  const labDemo = location.hash === '#lab' && !labPanel.hidden &&
    labTab.getAttribute('aria-selected') === 'true' && labPanel.contains($('SoloForm')) &&
    labPanel.contains($('Results')) && $('Source').textContent.includes('Synthetic single-sample example');
  $('SoloClear').click();
  const assignmentVcf = [
    '##fileformat=VCFv4.2', '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tSAMPLE',
    'chr1\t100\t.\tA\tG\t.\tPASS\t.\tGT:PS\t0|1:Mat|Pat',
    'chr1\t200\t.\tA\tG\t.\tPASS\t.\tGT:PS\t1|0:Pat|Mat',
    'chr1\t300\t.\tA\tG,T\t.\tPASS\t.\tGT:PS\t1|2:Ref_Mat|Pat',
    'chr1\t400\t.\tA\tG,T\t.\tPASS\t.\tGT:PS\t1|2:Ref_Pat|Mat',
    'chr1\t500\t.\tA\tG\t.\tPASS\t.\tGT:PS\t0|1:130'
  ].join('\n');
  const gzip = await new Response(new Blob([assignmentVcf]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
  const selectSingle = file => {
    const transfer = new DataTransfer();
    transfer.items.add(file);
    $('SoloFile').files = transfer.files;
    $('SoloFile').dispatchEvent(new Event('change', { bubbles: true }));
    $('SoloRun').click();
  };
  selectSingle(new File([gzip], 'sample_PofO_Assigned.vcf.gz'));
  await waitFor(() => !$('Results').hidden && $('Source').textContent.includes('4 of 5'));
  const imported = [];
  for (let index = 0; index < 5; index++) {
    imported.push($('Marker').textContent);
    $('Next').click();
  }
  const labels = ['Mom → A · Dad → G', 'Mom → G · Dad → A', 'Mom → G · Dad → T',
    'Mom → T · Dad → G', 'Origin unresolved'];
  const singleImport = labPanel.contains($('SoloForm')) &&
    imported.every((marker, index) => marker.includes(labels[index]));
  document.getElementById('hmLabTab-overview').click();
  const hiddenInOtherLabTab = labPanel.hidden && $('Results').checkVisibility() === false;
  labTab.click();
  window.helixNavigate('inheritance');
  const standalone = document.getElementById('uxPanel-inheritance');
  const sharedWorkspace = standalone.contains($('Results')) && $('Results').checkVisibility() &&
    $('SoloFile').files[0]?.name === 'sample_PofO_Assigned.vcf.gz' &&
    $('Marker').textContent === imported.at(-1) &&
    document.querySelectorAll('#inheritanceWorkspace').length === 1;
  history.back();
  await waitFor(() => location.hash === '#lab' && labPanel.contains($('Results')) && $('Results').checkVisibility());
  history.forward();
  await waitFor(() => location.hash === '#inheritance' && standalone.contains($('Results')));
  const ordinaryVcf = assignmentVcf.split('\n').filter(line => !/Mat|Pat/.test(line)).join('\n');
  selectSingle(new File([ordinaryVcf], 'ordinary.vcf'));
  await waitFor(() => $('SoloStatus').textContent.includes('no supported autosomal variants'));
  const ordinaryUnlabeled = $('Results').hidden && $('Status').hidden;
  selectSingle(new File(['"RSID","CHROMOSOME","POSITION","RESULT"\n"rs123","1","100","AG"'], 'raw-kit.csv'));
  await waitFor(() => $('SoloStatus').textContent.includes('Compare with parent files'));
  const rawKitGuidance = $('Results').hidden && $('SoloForm').contains($('SoloStatus'));
  selectSingle(demoFile);
  await waitFor(() => !$('Results').hidden && $('Source').textContent.includes('Synthetic single-sample example'));
  const sampleReimport = $('SoloFile').files[0]?.name === demoFile.name && $('Chromosome').options.length === 22;
  $('SoloClear').click();

  $('Trio').open = true;
  $('Demo').click();
  await waitFor(() => !$('Results').hidden && $('Plot').width > 0);
  const demo = $('Chromosome').options.length === 22 && $('Source').textContent.includes('Synthetic example');
  $('Next').click();
  const navigated = $('Marker').textContent.includes('demo-1-2');
  $('Clear').click();
  const clearedDemo = $('Results').hidden && $('Marker').textContent === '';

  const child = [
    '# sample raw data', 'rs123\t1\t100\tGA', 'rs124\t1\t200\tAG', 'rs125\t1\t300\tCT',
    'rs126\t1\t400\tAG', 'rs127\t1\t500\tAG', 'rs128\t1\t600\tAG',
    'rs128\t1\t600\tAA', 'rs129\tX\t100\tAA', 'rs130\t2\t150\tAG'
  ].join('\n');
  const mom = [
    'rsid\tchromosome\tposition\tallele1\tallele2', 'rs123\t1\t100\tA\tA',
    'rs124\t1\t200\tG\tA', 'rs125\t1\t300\tC\tC', 'rs126\t1\t400\t-\t-',
    'rs127\t1\t501\tA\tA', 'rs128\t1\t600\tA\tA', 'rs129\tX\t100\tAA',
    'rs130\t2\t150\tG\tG'
  ].join('\n');
  const dad = [
    'RSID,CHROMOSOME,POSITION,RESULT', 'rs123,chr1,100,GG', 'rs124,1,200,AG',
    'rs125,1,300,CC', 'rs126,1,400,GG', 'rs127,1,500,GG', 'rs128,1,600,GG',
    'rs129,X,100,AA', 'rs130,2,150,AA'
  ].map(line => line.split(',').map(field => '"' + field + '"').join(',')).join('\n');
  for (const [role, text] of [['Child', child], ['Mom', mom], ['Dad', dad]]) {
    const transfer = new DataTransfer();
    transfer.items.add(new File([text], role + '.txt'));
    $(role).files = transfer.files;
    $(role).dispatchEvent(new Event('change', { bubbles: true }));
  }
  $('Run').click();
  await waitFor(() => !$('Results').hidden);
  const local = $('Source').textContent.includes('5 shared markers') &&
    $('Source').textContent.includes('2 shared IDs skipped');
  const counts = [...$('Legend').querySelectorAll('dd')].map(el => el.textContent).join(',') === '1,1,1,1';
  const forward = $('Marker').textContent.includes('Mom → A · Dad → G');
  const plot = $('Plot').getBoundingClientRect();
  $('Plot').dispatchEvent(new MouseEvent('click', { clientX: plot.left + plot.width * 2 / 3 }));
  const inspected = $('Marker').textContent.includes('rs125') && $('Marker').textContent.includes('Conflict');
  $('Chromosome').value = '2';
  $('Chromosome').dispatchEvent(new Event('change'));
  const reversed = $('Marker').textContent.includes('Mom → G · Dad → A');
  window.HelixI18n.setLang('uk');
  await waitFor(() => $('Marker').textContent.includes('Мама → G · Тато → A'));
  $('Clear').click();
  const clearedFiles = $('Results').hidden && $('Run').disabled && $('Child').files.length === 0;
  return { opened, singleDemo, labDemo, singleImport, hiddenInOtherLabTab, sharedWorkspace,
    ordinaryUnlabeled, rawKitGuidance, sampleReimport, demo, navigated, clearedDemo, local, counts,
    forward, inspected, reversed, clearedFiles };
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: {
    partition: 'smoke', preload: path.resolve(__dirname, '../src/preload.js')
  } });
  const errors = [];
  win.webContents.on('console-message', details => {
    if (details.level === 'error') errors.push(details.message);
  });
  await win.loadFile(path.resolve(__dirname, '../src/index.html'));
  const brandChecks = await win.webContents.executeJavaScript('(' + checkBrandThemes.toString() + ')()');
  const searchChecks = await win.webContents.executeJavaScript('(' + checkSearch.toString() + ')()');
  const inheritanceChecks = await win.webContents.executeJavaScript('(' + checkInheritance.toString() + ')()');
  console.log({ brandChecks, searchChecks, inheritanceChecks, errors });
  assert.deepEqual(errors, []);
  assert.ok([...Object.values(brandChecks), ...Object.values(searchChecks), ...Object.values(inheritanceChecks)].every(Boolean));
  app.exit(0);
}).catch(error => {
  console.error(error);
  app.exit(1);
});
