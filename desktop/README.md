# HelixMap Desktop 2.5.0

Windows desktop edition of HelixMap-JS, powered by Electron.

## Install

Download the Windows x64 installer from [GitHub Releases](https://github.com/DavidH789/HelixMap-JS/releases). The installer includes the CHRONOS engine.

## Development

Requirements are Windows x64, Node.js LTS and Python 3.12.

```powershell
npm ci
py -3.12 -m venv research\.venv
research\.venv\Scripts\python.exe -m pip install -r src\chronos\requirements.txt
npm run build:chronos
npm start
```

Run `npm run dist` to build `release\HelixMap-Desktop-Setup-2.5.0.exe`.

## Research workspaces

- GCIE → CHRONOS runs the simulation pilot or buffered experiment and saves results to a selected folder.
- HARMONY includes population reference comparisons, signal consistency, experimental model comparisons and synthetic pilots. Results depend on the model and available reference data.
- Import an authorized Global25 CSV/TXT table with a label column and PC1–PC25. The Global25 table is not distributed.
- The personal-sample workspace processes input locally. Its experimental outputs do not establish individual ancestry or ethnicity.
- The laboratory and map include updated exploration and diagnostic controls.

## Data and limitations

Synthetic pilot results and aggregate HGDP reference frequencies are included. See [third-party notices](THIRD_PARTY_NOTICES.md) for attribution. HGDP audit results can overlap with reference sources and do not establish independent accuracy. Keep personal genetic data out of public issues and commits.

Individual 1000G genotype records are excluded from this public build. Real-sample validation and SNP hold-out require an independently authorized dataset and are unavailable in this distribution.

The reference panel is included in `src/helix-ref-panel.js`. HelixMap is for research and visualization and does not provide clinical or forensic conclusions.