---
title: "Why an AI that gives the right diagnosis can still break medical training"
date: 2026-12-01 04:40:00 +0530
excerpt: "An AI chatbot can turn a patient's symptoms into a polished diagnosis in seconds. For a medical student, that shortcut skips the middle layer of clinical reasoning—what educators call never-skilling. Here is how Med Abhyaas is built to reverse it."
tags:
  - medical-education
  - clinical-reasoning
  - Med-Abhyaas
  - AI
  - explainers
---

*Draft for comment, 1 December 2026. Written alongside the latest Med Abhyaas research audit and workbench release. Practice records and rubrics remain formative drafts pending faculty validation; corrections and clinical critique are very welcome.*

If you'd rather watch, here is the four-minute animated version.

{% include substack-player.html id="medabhyaas-video" src="/medabhyaas/media/medabhyaas-reasoning-explainer.mp4" poster="/medabhyaas/media/medabhyaas-reasoning-explainer.jpg" vtt="/medabhyaas/media/medabhyaas-reasoning-explainer.vtt" title="How Clinical Reasoning Works (and How AI Can Break It) 4:05" youtube="https://youtu.be/mgI60Ur9RyM" %}

Here is a quiet paradox in medical education. Suppose a third-year MBBS student pastes a patient's symptoms into a chatbot and gets back a spotless differential diagnosis in ten seconds. The answer is right. The patient's case is solved. So did the student learn clinical reasoning, or did they just borrow it?

"Borrowed it" is the honest answer, and Robert Wachter gave the failure mode a sharper name: **never-skilling**.[^wachter] Experienced clinicians worry about *deskilling*—losing a craft they already built. Trainees face something harder to spot. If an AI consistently bridges raw patient history to a ranked differential for them from day one, the middle layer of clinical synthesis never wires up in the first place.

[Med Abhyaas](https://inventcures.github.io/medabhyaas/) ([live beta](https://med-abhyaas.up.railway.app/) · [developer docs](https://inventcures.github.io/med-abhyaas-docs/)) is our open, inspectable workbench for reversing that shortcut. Over the latest build cycle, we audited the platform against SOTA clinical-reasoning pedagogy, LMIC mobile ergonomics, and faculty workflows—and rebuilt the student and attending loops around four concrete ideas.

## Dynamic problem representation: Who, When, What

Patients do not walk into a Delhi OPD speaking in textbook headings. They say *"दो दिन से fever है, body ache और गला भी खराब है"*—mixing Hindi, Hinglish, anxiety, and half-remembered tablets.

A novice repeats that raw chronology word for word. An expert passes it through a mental lens that compresses noisy lay history into opposing **semantic qualifiers**—*acute* versus *chronic*, *intermittent* versus *continuous*, *productive* versus *dry*—to activate competing illness scripts.[^bowen] The Clinical Problem Solvers framework organizes that one-line **Problem Representation (PR)** along three axes: **Who** (host demographics and risk), **When** (acuity and tempo), and **What** (core syndrome plus pertinent negatives).[^cps]

Crucially, a PR is not a static box filled in after the consultation ends. It is a live hypothesis that changes as each answer or exam finding arrives. In Med Abhyaas, `problem_representation` is now a first-class mid-encounter action backed by a persistent **Dynamic PR Scratchpad**. Students draft and revise their **Who / When / What** summary mid-intake (`v1 → v2 → v3`) while drafts auto-save locally to `localStorage` so a flaky hospital 3G/4G connection never wipes their work.

## Socratic sparring instead of answer leaks

Why do capable trainees miss dangerous diagnoses? Rarely because they forgot a rare eponym. Usually because of a quiet cognitive cascade: **anchoring** on an early guess, seeking only confirming clues, and **premature closure** before the discriminating question is asked.

In Med Abhyaas, assessment mode offers no hints at all, so independent attempts stay clean. In teaching mode, we hardened the 3-rung hint ladder to enforce **Socratic sparring**: even on the deepest rung, the tutor never hands over a polished diagnosis, next step, or clinical explanation. Instead, it inserts a cognitive speed bump—anchoring on the relevant clue and asking the student to update their Who / When / What summary and name the single finding that would disprove their leading hypothesis.

## Separating counting from coaching: ART and IDEA

Evaluating clinical reasoning with an unconstrained language model has two well-known failure modes: **sycophancy** (flattering vague or flawed student summaries) and **hallucinated credit** (praising facts the patient never actually disclosed).

Med Abhyaas splits evaluation into two layers:

1. **Deterministic observers (zero hallucination):** Before any LLM runs, deterministic observers inspect only confirmed patient disclosures and explicit learner actions—including every PR revision, differential, exam, order, and management plan—citing exact turn numbers (`#1, #4, #7`) for every claim. Those observations map directly onto the five domains of the **Assessment of Reasoning Tool (ART)**[^art] and the four elements of **IDEA**[^idea], while flagging deterministic cognitive-bias risks: *premature closure*, *anchoring*, *unarticulated pertinent negatives*, and *unclarified Hinglish/colloquial cues*.
2. **Non-sycophantic semantic coach:** When configured, Gemini evaluates the full reasoning trajectory (now including all explicit PR, differential, and plan turns) against ART/IDEA and Who/When/What anchors. Its observations are stored as reviewable annotations and can never override the deterministic evidence.

## Built for Indian medical colleges: scannable debriefs and 60-second attending triage

Two realities shape medical training in India and comparable LMIC settings: students practise on budget smartphones over uneven networks, and one professor may supervise sixty trainees across crowded wards.

* **For students (zero wall-of-text fatigue):** Inspired by why Indian MBBS and NEET-PG/NExT learners stick with high-density revision tools, the post-encounter debrief leads with status pills, a high-contrast **Must-Not-Miss & Cognitive Checks** callout, a **Who / When / What** diff table comparing the learner's latest PR against the case reference, and a side-by-side **Lay / Hinglish → Clinical Semantic Qualifier** translation bridge—without shaming code-switching. Quick-action mobile chips (`Ask`, `Exam`, `Order`, `PR`, `DDx`, `Plan`) and graceful network retries keep sessions usable one-handed on slow connections.
* **For educators (Attending Review):** Instead of clicking through sixty transcripts or staring at raw JSON, the reviewer workbench now opens with an **At-Risk Triage** strip highlighting encounters with triggered unsafe actions, missed required red flags, unreached diagnostic clues, or moderate/high cognitive bias flags. Clicking **Attending review** renders a 60-second reasoning trajectory card—intake efficiency, turns to key clue, PR and differential evolution, ART/IDEA pills, and a **1-click Markdown or JSON debrief export** for OSCE mentoring or NMC CBME logbooks.

## Honest boundaries

Everything in Med Abhyaas remains explicitly **formative**. The practice score and ART/IDEA anchors are draft educational aids pending faculty calibration—never a validated clinical grade, and never a substitute for supervised bedside care. Real patient data should never be entered.

If you want to test the intuition from this essay, try a quick one. A 42-year-old woman says *"तीन हफ्ते से शाम को हल्का बुखार है, गर्दन में छोटी गाँठ है, और कपड़े ढीले पड़ गए हैं—खाँसी नहीं है."* Draft a single **Who / When / What** problem representation line using semantic qualifiers and one pertinent negative. One clean version is in the note.[^answer]

[^wachter]: Robert M. Wachter, ["On Straw Men and Doormen"](https://robertwachter.substack.com/p/on-straw-men-and-doormen), *Wachter's World* (distinguishing deskilling, never-skilling, and mis-skilling in AI-assisted medical training).

[^bowen]: Judith L. Bowen, ["Educational Strategies to Promote Clinical Diagnostic Reasoning"](https://doi.org/10.1056/NEJMra054782), *New England Journal of Medicine* 355, 2217–2225, 2006.

[^cps]: The Clinical Problem Solvers, ["Problem Representation"](https://clinicalproblemsolving.com/2022/06/12/problem-representation/), 2022.

[^art]: Satid Thammasitboon et al., ["The Assessment of Reasoning Tool (ART)"](https://doi.org/10.1515/dx-2018-0052), *Diagnosis* 5(4), 197–203, 2018.

[^idea]: Elizabeth A. Baker et al., ["The IDEA Assessment Tool"](https://doi.org/10.1080/10401334.2015.1011654), *Teaching and Learning in Medicine* 27(2), 163–173, 2015.

[^answer]: *42-year-old woman (**Who**) with a subacute, 3-week course (**When**) of evening low-grade fever, constitutional weight loss, and painless cervical lymphadenopathy, without cough (**What** + pertinent negative).* Notice how compressing the Hinglish narrative immediately prioritizes tuberculosis and lymphoma over an acute viral URI.
