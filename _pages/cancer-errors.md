---
permalink: /cancer-errors/
title: "What matched in 366 neuroblastoma research images?"
layout: single
excerpt: "A pilot audit of figure reuse in 59 papers, and why matching labels can fool an image detector."
---

*Research note, 16 December 2026*

Two figures from a wound-healing experiment looked like a strong match. The software found 146 points that lined up. When the audit software plotted those points on the figure, they clustered on the treatment labels and the scale annotation. The match gave no reason to conclude that the cell images were the same.

That distinction matters when screening papers for repeated experimental images. **The detector flagged 336 pairs, all within individual papers. The review established no duplication of experimental data.** The screen could have missed other overlaps.

## Which papers were included?

I searched [PubMed Central](https://pmc.ncbi.nlm.nih.gov/) for open-access papers with neuroblastoma in the title and an abstract, published between 16 December 2016 and 16 December 2026. The search returned 3,352 records. I took the first 100 to test the software. That sample cannot tell us how often images are reused across the field.

| Screening step | Count |
|:---|---:|
| Records sampled | 100 |
| Outside the selected licences | 40 |
| Eligible paper without supported images | 1 |
| Papers with images screened | 59 |
| Images screened | 366 |
| Images with matched captions | 341 |

The search included laboratory models and papers covering several diseases. I did not verify patient ages, so this is a pilot for a paediatric oncology project, not a cohort of children.

## What triggered the detector?

| Type of match | Count |
|:---|---:|
| Repeated 32 × 32 pixel regions within one image | 312 |
| Matching regions in separate files from one paper | 16 |
| Geometric matches in separate files from one paper | 8 |
| Matches between papers | 0 |

An AI assistant reviewed a reproducible sample of 20 flags and the crops for all 24 pairs involving separate files. The sample contained 19 simple shapes or lines and one set of labels. The remaining 293 within-image flags have not been individually assessed.

For the eight geometric matches, the assistant reran the comparison and plotted the matching points. All eight transformations reproduced. Shared diagrams, labels and axes accounted for several apparent matches. Independent human review is still needed.

## How the screen works

I adapted the approach described in [Casey Handmer's audit](https://science.caseyhandmer.com/alzheimers/) and [published code](https://github.com/CHandmer/figure-screen). [Melissa's independent screen](https://rtrd.dev/duped/alz/) also motivated this pilot.

The software compares greyscale pixels and small image regions. It uses RootSIFT to describe local image features, FLANN to find similar regions and RANSAC to test whether the points line up under a common geometric transformation. The CPU run took 37 minutes and 22 seconds.

As a positive control, the detector recovered a known overlap in two figures hosted by Handmer. Of 80 proposed point matches, 59 lined up. A single positive control cannot establish sensitivity on cancer figures.

The software keeps only the first match per image pair. A repeated axis can therefore hide a more informative match. Before expanding the search, I want to filter out labels and borders, retain multiple regions per pair and test the method on known examples from oncology.

## Reproducibility

The search used this PMC query.

```text
(neuroblastoma[Title]) AND open access[filter]
AND 2016/12/16:2026/12/16[dp] AND hasabstract[filter]
```

I retained the search results, source identifiers, code and review evidence locally. A second download of the [PMC archive metadata](https://pmc.ncbi.nlm.nih.gov/tools/cloud/) verified the checksums of all 366 images and 60 XML files. The original run predates automatic logging, so I reconstructed its audit trail afterwards.

The SHA-256 digest below identifies that archived snapshot. It allows someone with the archive to check for changes.

`2380c7ef873292b4bbba555992f8e1ac1807f93772275fe87a3cc3aaf589312a`

