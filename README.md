# HelixMap-JS

![HelixMap Desktop home screen in Pro mode](docs/images/helixmap-home.jpg)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.22115165.svg)](https://doi.org/10.5281/zenodo.22115165)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Desktop release](https://img.shields.io/github/v/release/DavidH789/HelixMap-JS?label=Desktop)](https://github.com/DavidH789/HelixMap-JS/releases/latest)

HelixMap-JS is a research and visualization workspace for population-genetic signals, PCA stability and reference-panel comparisons. It includes a browser edition and a Windows desktop edition.

**Interpretation limits:** results depend on model assumptions, reference coverage and data quality. They do not establish an individual's ancestry, identity or ethnicity, and are unsuitable for medical or forensic decisions.

## Download HelixMap Desktop

**Version 2.6.0 · Windows x64**

[Download the installer](https://github.com/DavidH789/HelixMap-JS/releases/download/v2.6.0/HelixMap-Desktop-Setup-2.6.0.exe) · [All releases](https://github.com/DavidH789/HelixMap-JS/releases) · [Desktop build guide](desktop/README.md)

## Desktop screenshots

The PCA and DNA Inheritance previews use synthetic examples. Click any image to open it at full size.

| HARMONY research | DNA Inheritance |
| --- | --- |
| [![HARMONY research workspace](docs/images/helixmap-harmony.jpg)](docs/images/helixmap-harmony.jpg) | [![DNA Inheritance workspace with a synthetic chromosome example](docs/images/helixmap-dna-inheritance.jpg)](docs/images/helixmap-dna-inheritance.jpg) |

| PCA analysis | CHRONOS |
| --- | --- |
| [![PCA plot with a synthetic sample](docs/images/helixmap-pca.jpg)](docs/images/helixmap-pca.jpg) | [![CHRONOS simulator settings](docs/images/helixmap-chronos.jpg)](docs/images/helixmap-chronos.jpg) |

| Geographic reference coverage | Reference Panel |
| --- | --- |
| [![Geographic reference coverage in GCIE](docs/images/helixmap-community-map.jpg)](docs/images/helixmap-community-map.jpg) | [![Reference Panel browser](docs/images/helixmap-reference-panel.jpg)](docs/images/helixmap-reference-panel.jpg) |

## Research workspaces

- **Hierarchical models and PCA lab** explore population signals, model comparisons, reference quality and stability diagnostics.
- **GCIE / CHRONOS** runs a simulation pilot or buffered experiment, saving summaries and manifests.
- **HARMONY** provides population-reference comparisons, signal-consistency experiments, simulated discovery-wave explorations and research diagnostics.
- **Inheritance comparison** locally compares a child raw-genotype file with two parent files and displays compatible shared markers on a chromosome map. Experimental results depend on file quality, reference markers, genome build and strand.

## Data handling

The family-comparison workspace processes selected files locally for the current session. Review the app's privacy notes before loading personal genetic data. Keep genotype files out of public commits, issues and discussions.

The Global25 table and individual 1000 Genomes genotype records are excluded from the public desktop distribution. Real-sample validation and SNP hold-out require authorized data and are unavailable in this build. Aggregate HGDP-derived reference materials and attribution are documented in [third-party notices](desktop/THIRD_PARTY_NOTICES.md).

HelixMap is for research, education and visualization. Experimental ancestry and inheritance outputs are not clinical, genealogical or forensic conclusions.

## Getting started

### Windows

Install the latest release. For CHRONOS, open GCIE → CHRONOS and choose an output folder. For HARMONY, import an authorized local reference table when prompted.

### Browser

Open `index.html` in a modern browser. Review the app's in-product privacy notes and model limitations before use.

### Development

See [`desktop/README.md`](desktop/README.md) for Node.js, Python 3.12, CHRONOS and Windows installer setup. Scientific method notes are in [METHODS.md](METHODS.md).

## Citation

Cite the archived release or commit used in your work and see [CITATION.cff](CITATION.cff).

## License

Project code is released under the [MIT License](LICENSE). Third-party data remain subject to their source licenses and attribution requirements.

## Author

**David** · [@DavidH789](https://github.com/DavidH789)

Issues and pull requests are welcome. Do not attach personal genetic data.
