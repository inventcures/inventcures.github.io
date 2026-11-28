---
title: "Why RECIST says a tumour half its old size is growing"
date: 2026-11-28 23:30:00 +0530
excerpt: "A tumour goes from 57 mm to nothing to 30 mm. It is 47% smaller than at the start, and the rulebook oncologists use still calls it progressive disease. The reason is that RECIST judges shrinking from the first scan and growing from the smallest point reached."
tags:
  - oncology
  - RECIST
  - imaging
  - TumorTrack
  - explainers
---

*Draft for comment, 28 November 2026. Claude wrote the first draft of this and made the video from my questions and the TumorTrack notes. No radiologist has checked it yet. Corrections are very welcome.*

If you'd rather watch, here is the four and a half minute animated version.

{% include substack-player.html id="recist-video" src="/files/recist/recist-explainer.mp4" poster="/files/recist/recist-explainer-poster.jpg" vtt="/files/recist/recist-explainer.vtt" title="Why RECIST says a tumour half its old size is growing 4:32" youtube="https://youtu.be/LhQubFC1ias" %}

Here is a puzzle from a real series of scans. A tumour measures 57 mm across. After treatment and surgery the scan shows nothing. Later it measures 30 mm.

Thirty is about half of 57. So did this tumour shrink by half, or is it growing? "Shrank" is the natural answer, and by the rulebook it is wrong. The rulebook is RECIST 1.1, the Response Evaluation Criteria In Solid Tumours, and it answers three questions. What do you measure, which lesions do you follow, and what do you compare against?[^recist]

## One line per lesion

A lesion is any spot of tumour on a scan. RECIST asks for one number per lesion, the longest straight line across it on a single slice. That is the longest diameter.

Lymph nodes are the exception, because a healthy node already has a size you can measure. A node is measured across its short side. Under 10 mm is normal. A node counts as a target lesion only at 15 mm or more.

## A fixed sample of up to five

My first question was whether RECIST adds up every lesion on the first scan. It doesn't. It picks a sample of at most five lesions, with at most two from any one organ, and it prefers large lesions that a reader can measure the same way every time.

Take a first scan with seven lesions. The liver has four, at 40, 32, 25 and 12 mm. The lung has one at 18 mm. One lymph node is 17 mm on its short side. One lesion sits in bone.

The liver gives its two largest, 40 and 32. The lung nodule and the node join them. A bone lesion counts only if it has a soft-tissue mass to measure, and this one has none, so it stays out. The four targets add up to 107 mm. That number is the sum of diameters at baseline. The 25 mm and 12 mm liver lesions and the bone lesion are non-target lesions, which a radiologist watches and does not measure.

It works like an opinion poll. You follow a fixed sample of voters and you never swap the sample halfway. The cap used to be ten lesions. RECIST 1.1 cut it to five after an analysis of a trial database of more than 6,500 patients found that five classified response almost as well.[^warehouse] The cost is that two radiologists can pick different targets and reach different answers.

## Two reference points

Shrinking is judged from the baseline. A fall of 30% or more in the sum is a partial response, PR. For our example that line sits at 75 mm.

Say a later scan reads 60 mm. That is 44% down, so it is a partial response. Sixty is also the smallest sum so far, and that low point is called the nadir.

Growing is judged from the nadir. Progressive disease, PD, means the sum has risen at least 20% above the nadir and by at least 5 mm. Twenty percent above 60 is 72.

The next scan reads 74 mm. That is still 31% below where the patient started, which on its own would be a partial response. But it has crossed 72, so RECIST calls it progressive disease. I think that is the right call. A tumour that is coming back shouldn't get credit for how big it once was.

Three more rules sit outside the sum. Any new lesion is progression. So is a non-target lesion that has unmistakably grown. A complete response, CR, means every target is gone and every node is back under 10 mm. Anything else is stable disease, SD.

## Back to the puzzle

Fifty-seven, then zero, then 30. Measured from the baseline, 30 mm is a fall of 47%. Measured from the nadir of zero, it is 30 mm of growth, far more than the 5 mm the rule needs. So the label is PD. Both numbers are true, and RECIST uses the one that warns you sooner.

## What TumorTrack does with this

[TumorTrack](https://tumor-track.up.railway.app) is the tool I am building to follow a tumour site across a patient's PET/CT scans. An oncologist asked me whether it tracks average SUV or tumour volume, and that question is why it now reports a longest diameter and a draft RECIST-style label.

It runs the arithmetic above with three differences, and all three matter. It follows the one site you mark, so its sum is a single diameter. It measures on the PET scan, across the tissue with uptake above SUV 2.5, where RECIST is read on CT or MRI by a radiologist. And it cannot see a new lesion somewhere else in the body, which RECIST treats as progression by itself.

So the label it shows is a draft. It is an estimate made by AI software, and a clinician must confirm it before any treatment decision. The 57, 0 and 30 mm in the puzzle are PET diameters from TumorTrack's showcase series, not caliper readings.

If you want to check that this stuck, try one. Diameters of 40, 26, 20 and 25 mm on four scans. What is the label at each scan after the first? The answer is in the note.[^answer]

[^recist]: Eisenhauer and colleagues, ["New response evaluation criteria in solid tumours: revised RECIST guideline (version 1.1)"](https://doi.org/10.1016/j.ejca.2008.10.026), *European Journal of Cancer* 45, 228 to 247, 2009.

[^warehouse]: Bogaerts and colleagues, "Individual patient data analysis to assess modifications to the RECIST criteria", *European Journal of Cancer* 45, 248 to 260, 2009.

[^answer]: PR, PR, PD. Scan 2 is 35% below the first. Scan 3 is 50% below and becomes the nadir at 20 mm. Scan 4 is still 38% below the first, but it is 5 mm and 25% above the nadir.
