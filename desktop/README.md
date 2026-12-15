# HelixMap Desktop v2.4.0

Windows desktop edition of HelixMap-JS, powered by Electron.

## Download

Download the Windows installer from the [GitHub Releases page](https://github.com/DavidH789/HelixMap-JS/releases).

## Development

Requirements are Windows x64, Node.js LTS and Python 3.12.

```powershell
npm ci
py -3.12 -m venv research\.venv
research\.venv\Scripts\python.exe -m pip install -r src\chronos\requirements.txt
npm run build:chronos
npm start
```

## Windows installer

Run `npm run dist` after installing the Python dependencies. The installer is written to `release\HelixMap-Desktop-Setup-2.4.0.exe`. The CHRONOS engine is bundled for end users.

## CHRONOS

Open GCIE → CHRONOS, choose a results folder and run the pilot or buffered experiment. Full runs save replicate and summary CSVs, a manifest and optionally per-replicate trees.

## HARMONY

The Global25 workspace compares population means using Euclidean and Manhattan distances and exports reports and a provisional label audit. Import your own authorized CSV or TXT reference table with a label column followed by PC1 through PC25. Reference data is processed locally for the current session. The Global25 table is not distributed with this release.

Distances describe similarity of population mean coordinates. They do not establish historical waves, individual origins or ancestry proportions. Label tags require source review.

## Notes

The reference panel is included in `src/helix-ref-panel.js`.