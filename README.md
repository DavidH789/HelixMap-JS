# HelixMap-JS

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.22115165.svg)](https://doi.org/10.5281/zenodo.22115165)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Desktop release](https://img.shields.io/github/v/release/DavidH789/HelixMap-JS?label=Desktop)](https://github.com/DavidH789/HelixMap-JS/releases/latest)

HelixMap-JS is a research and visualization workspace for exploring population genetic signals, PCA stability and reference-panel models. It includes a browser edition and a Windows desktop edition.

**Interpretation matters.** Model contributions depend on the reference panel and data quality. Results do not establish an individual's ancestry, nationality or ethnicity and are unsuitable for medical or forensic decisions.

## Download HelixMap Desktop

**Current desktop version 2.5.0** · Windows x64

[Download the Windows installer](https://github.com/DavidH789/HelixMap-JS/releases/download/v2.5.0/HelixMap-Desktop-Setup-2.5.0.exe) · [All releases](https://github.com/DavidH789/HelixMap-JS/releases) · [Desktop source and build guide](desktop/README.md)

The installer includes the CHRONOS engine. Previous releases remain available on the releases page.

## Research workspaces

| Workspace | What it provides |
| --- | --- |
| Hierarchical models | Explore continent, region and population signals with reference quality indicators. |
| PCA and stability lab | Inspect projections, model comparisons and validation diagnostics. |
| GCIE / CHRONOS | Run a simulation pilot or buffered experiment and save CSV results, a manifest and optional tree files. |
| HARMONY | Compare population mean coordinates using Euclidean and Manhattan distances, review provisional label tags, compare experimental models and export JSON reports. |

CHRONOS and HARMONY are available in the desktop edition. Version 2.5.0 adds signal consistency experiments, synthetic pilots, laboratory dashboards and map exploration. See [third-party notices](desktop/THIRD_PARTY_NOTICES.md) for HGDP attribution. HARMONY requires an authorized local CSV or TXT reference table with a label column and PC1–PC25. The Global25 reference table is not included in the distribution. HARMONY comparisons describe coordinate similarity and do not establish historical migration waves or individual origins.

## Getting started

### Windows

1. Download and run the installer from the latest release.
2. Open HelixMap Desktop and review the in-app quality and privacy information.
3. For CHRONOS, open GCIE → CHRONOS and choose a results folder.
4. For HARMONY, import your authorized reference table.

### Browser

Open `index.html` in a modern browser. Load a supported raw DNA file locally and review the quality indicators before interpreting results. Supported formats include consumer raw DNA text and VCF-style inputs, subject to the app's parser.

## Development

The desktop source is in [`desktop/`](desktop/). See the [build guide](desktop/README.md) for Node.js and Python 3.12 setup, CHRONOS packaging and Windows installer commands. Scientific methods and limitations are documented in [METHODS.md](METHODS.md).

## Privacy and limitations

- Treat raw genotypes and personal DNA reports as sensitive. Keep them out of public commits, issues and discussions.
- Review the app's privacy and storage controls before loading personal data.
- Reference coverage, data quality and closely related populations can affect model stability. Label audits are provisional and require source review.
- HelixMap is intended for research, education and visualization. It does not provide clinical diagnosis or forensic identification.

## Citation

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.22115165.svg)](https://doi.org/10.5281/zenodo.22115165)

Cite the archived version used in your work and include the release tag or commit for reproducibility. See [CITATION.cff](CITATION.cff).

## License and data

Project code is licensed under [MIT](LICENSE). Third-party reference data remain subject to their original terms and cited sources. Verify redistribution rights before sharing any reference tables.

## Author

**David** · [@DavidH789](https://github.com/DavidH789) · [Related project HelixOne](https://github.com/DavidH789/HelixOne)

Issues and pull requests are welcome. Please exclude personal genetic data from reports.
