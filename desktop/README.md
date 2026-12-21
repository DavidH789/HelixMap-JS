# HelixMap Desktop

Windows desktop edition of HelixMap-JS, powered by Electron.

## Download

Download the Windows x64 installer from [GitHub Releases](https://github.com/DavidH789/HelixMap-JS/releases). The installer includes the CHRONOS engine.

## Changes

### 2.6.2

- Added a theme-aware palette for the Desktop DNA logo and a regression check for theme switching.
- Refreshed the [Desktop screenshot gallery](../README.md#desktop-screenshots).

### 2.6.1

- Improved responsiveness and cancellation during DNA file parsing and analysis, including when cached results are available.
- Added a localized label for the PCA stability check.

### 2.6.0

- HARMONY discovery-wave and shared-source research panels.
- An experimental family comparison tool that locally compares a child genotype file with two parent files and displays compatible shared markers along chromosomes.
- Updated HARMONY reference handling, map presentation, language support and scientific workspace.
- Added HGDP-derived marker coordinates under CC BY 4.0. Attribution and transformations are documented in [third-party notices](THIRD_PARTY_NOTICES.md).

## Run and build

Requirements are Windows x64, Node.js LTS and Python 3.12.

```powershell
npm ci
py -3.12 -m venv research\.venv
research\.venv\Scripts\python.exe -m pip install -r src\chronos\requirements.txt
npm run build:chronos
npm start
```

Run `npm run dist` to build `release\HelixMap-Desktop-Setup-<version>.exe`.

## Data and limitations

HARMONY requires an authorized local reference table. The Global25 table is not distributed. Individual 1000G genotype records are excluded from the public build, so real-sample validation and SNP hold-out are unavailable. Synthetic pilots and aggregate HGDP summaries are research examples, not independent accuracy claims.

The family-comparison workspace processes selected files locally for the session. It requires files on the same genome build and DNA strand. It is experimental and does not establish medical, genealogical or forensic conclusions. HelixMap is for research, education and visualization.