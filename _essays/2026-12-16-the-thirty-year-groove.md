---
title: "The Thirty-Year Groove: Why Venetoclax Took Three Decades to Reach Leukaemia — and Why Children Are Still Waiting"
date: 2026-12-16
excerpt: "From an 'undruggable' protein interface and a platelet molecular clock to six FDA Breakthrough Designations, the RACE Act loophole, and the unfinished war on paediatric AML."
tags: [oncology, AML, venetoclax, drug-discovery, pediatric-cancer]
---

*The Second Meeting. How an "undruggable" protein groove, a platelet's molecular clock, and a single carbon atom reshaped adult leukaemia — and what the thirty-year journey still leaves unfinished for children.*


**Watch the companion 9-minute 3b1b-style explainer video:** [The 30-Year Groove: Why Venetoclax Took 32 Years & Left Kids Waiting](https://youtu.be/iyHoWyJ976Y)

---

The first time you meet a protein called **BCL-xL** in the story of venetoclax, it is the reason an experimental cancer drug killed too many healthy cells. The second time you meet it — years later, buried on page nine of a childhood leukaemia paper[^karol2020] — it is a clue to why the replacement drug might have killed too few.

To understand why that matters, start with a simple question: how does a cancer cell cheat death?

Every day, billions of cells in your body reach the end of their useful lives and execute a tidy self-destruct programme called **apoptosis**. The trigger sits on the outer membrane of the mitochondria — the cell's power plants. When a cell is damaged beyond repair, two executioner proteins called **BAX** and **BAK** assemble into pores that punch holes in the mitochondrial membrane. Cytochrome *c* spills into the cytoplasm, activating a cascade of protein-shredding enzymes called caspases. The cell dismantles itself cleanly, without setting off an inflammatory riot.

Cancer cells survive in part by rigging that switch. Standing guard on the mitochondrial surface is a family of bodyguard proteins — **BCL-2**, **BCL-xL**, and **MCL-1** — whose job is to grab BAX, BAK, and their activators (like **BIM**) and hold them in a bear hug so the pores can never form.

In the 1980s, scientists discovered that some blood cancers survive not because they divide unusually fast, but because they refuse to die. They flood their mitochondria with BCL-2. That observation should have launched an immediate sprint to build a BCL-2 blocker. Instead, it took **32 years** from the cloning of the *BCL2* gene in 1984 to the first US Food and Drug Administration (FDA) approval of **venetoclax** in April 2016, **34 years** to reach adult acute myeloid leukaemia (AML), and **42 years and counting** without a single approved paediatric indication anywhere on earth.[^fda_label]

Why did a conceptually simple idea — pry two proteins apart so a cancer cell remembers how to die — take three decades of chemistry, six FDA Breakthrough Therapy Designations, a clinical hold, three continents of regulatory disagreement, and still leave children relying on off-label prescriptions and clinical trials?

The answer is a masterclass in how medicines actually get made — and why the hardest part of drug discovery is rarely the molecule you start with, but the assays, surprises, and institutional cracks you only discover once you start building.

![32 years from gene to clinic — and a decade more without a paediatric label](https://inventcures.github.io/files/venetoclax-gemini/01_timeline.png)

---

## Act I · The "Undruggable" Groove and the Hand That Teaches the Mind (1984–2007)

In November 1984, Yoshihide Tsujimoto and Carlo Croce cloned the chromosomal breakpoint of follicular lymphoma — a translocation swapping pieces of chromosomes 14 and 18, written t(14;18) — and named the gene they found *bcl-2* (B-cell lymphoma 2).[^tsujimoto1984] Four years later, at the Walter and Eliza Hall Institute (WEHI) in Melbourne, David Vaux, Suzanne Cory, and Jerry Adams proved something that overturned cancer biology: *BCL-2* did not push cells to divide faster. It kept them alive when they were supposed to die.[^vaux1988]

For a drug hunter, the logic looked intoxicating. Block BCL-2, release the executioner proteins, and watch tumour cells collapse on command.

Then medicinal chemists looked at the structure of the target and groaned.

Most successful small-molecule drugs bind enzymes — kinases, proteases, polymerases — that have deep, well-defined pockets evolved to cradle small molecules like ATP. BCL-2 is not an enzyme. It is a **protein–protein interaction (PPI)**. Its binding surface is a shallow, elongated, amphipathic hydrophobic groove roughly **20 Ångströms long**, designed to cradle a 15- to 26-residue α-helix (the **BH3 domain**) of a partner protein. Throughout the 1990s, pharmaceutical companies ran massive high-throughput screens of hundreds of thousands of traditional "drug-like" compounds against BCL-2 family proteins. Virtually everything failed. Much of the industry wrote the entire family off as undruggable.[^souers_files]

In a September 2026 essay titled *Frontier Drugs*, synthetic biologist and Octant Bio CEO Sri Kosuri defines a frontier drug as one where human genetics tells you a target matters, yet nobody knows how to build the pharmacology — meaning you have to invent the measurement tool alongside the molecule.[^kosuri_frontier] In his companion essay *Mens et Manus*, he reframes MIT's motto ("mind and hand") not as *think, then build*, but as **the hand teaches the mind**: building physical molecules and assays is how you discover which scientific questions actually matter.[^kosuri_mens]

Vertex Pharmaceuticals' cystic fibrosis programme — led in part by Mark Murcko — is the canonical example. When *CFTR* was cloned in 1989, there was no full-length crystal structure of the mutant channel and no way to purify it for structure-based design. Vertex had to invent cell-based chloride-transport assays validated in primary human cystic fibrosis airway cells, synthesising more than 75,000 analogues to reach VX-809 (lumacaftor) and eventually Trikafta.[^kosuri_frontier][^vangoor2011] Had they stopped at measuring whether the CFTR protein was processed rather than whether airway cells actually transported chloride, the programme would have optimised the wrong readout.

At Abbott Laboratories in the mid-1990s, Stephen Fesik's group faced the mirror image of that problem. If no full-sized molecule in the corporate library could grab BCL-2's flat groove, what if they stopped looking for tight binders and started looking for terrible ones?

In 1996, Shuker, Hajduk, Meadows, and Fesik published a landmark *Science* paper introducing **SAR by NMR** (structure–activity relationships by nuclear magnetic resonance), demonstrated first on FK506-binding protein.[^shuker1996] Using NMR spectroscopy, they could detect extraordinarily weak interactions — tiny chemical fragments binding in the millimolar to high-micromolar range that any conventional screen would discard as noise. If Fragment A nestled into one hydrophobic sub-pocket (**P2**) and Fragment B settled into a neighbouring sub-pocket (**P4**), a chemist could stitch them together with a linker. Because of the chelate (entropic) effect — once one end catches, the other is held at high effective concentration right beside its pocket — two weak micromolar fragments can combine into a nanomolar binder.

Applied to BCL-xL and BCL-2, Fesik, Saul Rosenberg, Steven Elmore, and colleagues linked an initial biaryl acid fragment with a dismal $K_d \approx 300\ \mu\text{M}$ to a second-site ligand, driving affinity down to $K_i = 36\text{ nM}$.[^petros2006] Years of relentless medicinal chemistry turned that linked scaffold into **ABT-737**, published in *Nature* in 2005.[^oltersdorf2005]

ABT-737 shattered two dogmas at once. First, it bound BCL-2, BCL-xL, and BCL-w at sub-nanomolar affinity ($K_i \le 1\text{ nM}$), proving an "undruggable" PPI groove could be pried open by a small molecule. Second, to span both the P2 and P4 hot spots, it weighed **813.4 Daltons** — blowing clean past Christopher Lipinski's famous "Rule of 5" ceiling of 500 Da for oral drugs. Predictably, ABT-737 was not orally bioavailable; it had to be injected.

Three more years of physical-organic chemistry — modifying the scaffold to survive the gut and enter the bloodstream — produced **navitoclax (ABT-263)** in 2008, weighing an astonishing **974.6 Daltons** and yet absorbable as a pill.[^tse2008]

It looked like the finish line. It was actually the entrance to the Valley of Death.

---

## Act II · The Platelet Clock and the Neighbour in the Crystal (2007–2013)

In 2006, WEHI in Melbourne (David Huang, Andrew Roberts, Suzanne Cory, and Jerry Adams) partnered with Genentech to translate BH3 mimetics into patients; Abbott joined them in 2007 in a tripartite collaboration uniting Abbott's chemistry, Genentech's clinical muscle, and WEHI's apoptosis biology.[^nhmrc]

When navitoclax entered human clinical trials, it shrank tumours. It also caused patients' **platelet counts to plummet** within days — dose-limiting **thrombocytopenia**, putting patients at risk of dangerous bleeding.

Why would a cancer drug wipe out platelets, which don't even have a nucleus or DNA?

In March 2007, Kylie Mason, Benjamin Kile, Andrew Roberts, David Huang, and colleagues at WEHI published the answer in *Cell*: **platelets live on a molecular clock governed by BCL-xL**.[^mason2007] Because circulating platelets have no nucleus, they cannot synthesise fresh BCL-xL. They are born with a fixed supply that restrains BAK. As BCL-xL slowly degrades over ~7–10 days, BAK wins, triggers anuclear apoptosis, and the platelet is cleared. Give a patient navitoclax — which inhibits BCL-2 ($K_i = 0.044\text{ nM}$) and BCL-xL ($K_i = 0.055\text{ nM}$) with essentially **1:1 potency**[^souers2013] — and you fast-forward every platelet's clock at once.

Put yourself in the Abbott–Genentech–WEHI meeting room in 2008. Navitoclax works, *and* its toxicity is strictly on-target for BCL-xL. The obvious solution is to engineer a molecule that blocks BCL-2 while leaving BCL-xL untouched. The problem is that the BH3-binding grooves of BCL-2 and BCL-xL are nearly identical twins.

In AbbVie's *Discovery Files* account, lead chemist **Andy Souers** puts a stark number on what followed: **eight months in which almost everything the team tried failed.**[^souers_files] Inside a large pharmaceutical company, eight months of flat SAR on an already-expensive, beyond-Rule-of-5 PPI programme is the exact moment projects get killed. Yet Souers, Joel Leverson, Saul Rosenberg, and Steven Elmore kept pushing.

Then a crystal structure gave them a gift nobody could have designed on a whiteboard.

When structural biologists pack millions of identical protein copies into a crystal for X-ray diffraction, they normally treat contacts between neighbouring protein molecules in the crystal lattice as annoying artefacts. Here, the team had crystallised BCL-2 with a truncated acylsulfonamide analogue of navitoclax whose P4-occupying thiophenyl group had been removed, leaving the P4 pocket empty. Looking at the electron density (later deposited alongside the BCL-2 structures `4LVT`, `4LXD`, `4MAN`), they saw that a **tryptophan side chain (`Trp30`) from a neighbouring BCL-2 molecule in the crystal lattice** had poked directly into the empty P4 pocket.[^souers2013][^d1cb2021]

Better still, the indole NH of that intruding `Trp30` formed a direct, specific **hydrogen bond with aspartate 103 (`Asp103`)** on BCL-2.

At the exact corresponding position in BCL-xL sits **glutamate 96 (`Glu96`)**. Aspartate and glutamate carry the same negative charge (`COO⁻`), but glutamate's side chain is **one single `CH₂` carbon atom longer**. That extra carbon shifts the geometry and electrostatics of the P4 pocket just enough to break the snug fit.

![A 4,800-fold engineering leap: one extra carbon unlocked platelet-sparing precision](https://inventcures.github.io/files/venetoclax-gemini/02_selectivity_ki.png)

In two months of furious medicinal chemistry, Souers's team tethered an **indole** ring onto their scaffold to mimic `Trp30`'s handshake with `Asp103`, then refined it into a **7-azaindole** core.[^souers2013] The resulting molecule — **ABT-199**, later named **venetoclax** (MW **868.4 Da**) — achieved a **>4,800-fold selectivity window**:

* **BCL-2:** $K_i < 0.010\text{ nM}$ (even more potent than navitoclax)
* **BCL-xL:** $K_i = 48\text{ nM}$ (~870-fold weaker than navitoclax — sparing platelets)
* **BCL-w:** $K_i = 245\text{ nM}$
* **MCL-1:** $K_i > 444\text{ nM}$ (virtually untouched — a detail that will come back to haunt AML)

When Souers and colleagues published ABT-199 in *Nature Medicine* in February 2013, they put the triumph straight into the title: *ABT-199, a potent and selective BCL-2 inhibitor, achieves antitumor activity while sparing platelets.*[^souers2013]

---

## Act III · The Drug That Worked Too Well, Six Breakthroughs, and the AML Pivot (2011–2026)

### Hyperacute Tumour Lysis and the Five-Week Ramp-Up

In 2011, Andrew Roberts and colleagues in Melbourne (Royal Melbourne Hospital and Peter MacCallum Cancer Centre) gave venetoclax to the first human patients — adults with relapsed chronic lymphocytic leukaemia (CLL), a disease uniquely addicted to BCL-2.

Within hours of the first dose, the drug worked *too well*.

In the initial dose-escalation cohort ($n = 56$, starting at 150–1,200 mg/day), leukaemia cells ruptured so rapidly that their intracellular potassium, phosphorus, and uric acid flooded the bloodstream — **tumour lysis syndrome (TLS)**, capable of shutting down the kidneys and stopping the heart. Three of 56 patients developed clinical TLS, including **one fatal event** in the study (and **two fatal TLS events** across the early Phase 1/1b CLL programme).[^roberts2016]

In **December 2012**, the FDA placed venetoclax on a temporary **clinical hold**, lifted in **May 2013** only after investigators overhauled the protocol into a cautious **five-week stepwise ramp-up**: **20 mg → 50 mg → 100 mg → 200 mg → 400 mg daily**, paired with tumour-burden risk stratification, aggressive hydration, uric-acid-lowering therapy, and inpatient lab monitoring. In the subsequent expansion cohort ($n = 60$), **zero patients developed clinical TLS**, while the overall response rate across all 116 patients reached **79%** (20% complete remission) — even in high-risk `del(17p)` CLL where `TP53` is missing and conventional chemotherapy fails.[^roberts2016]

### Six FDA Breakthrough Therapy Designations — and One Sobering Miss

What followed was one of the most aggressive regulatory runs in modern oncology. Between 2015 and 2021, venetoclax accumulated an extraordinary **six FDA Breakthrough Therapy Designations (BTDs)**:

1. **May 6, 2015:** Monotherapy in previously treated `del(17p)` CLL → led to **first FDA accelerated approval on April 11, 2016** (32 years after *BCL2* was cloned).
2. **January 20, 2016:** Combination with rituximab in relapsed/refractory CLL → **full approval June 8, 2018** (MURANO).
3. **January 28, 2016:** Combination with hypomethylating agents (HMAs) in frontline unfit AML → **accelerated approval Nov 21, 2018; full approval Oct 16, 2020** (VIALE-A).
4. **July 28, 2017:** Combination with low-dose cytarabine (LDAC) in frontline unfit AML → **accelerated approval Nov 21, 2018; full approval Oct 16, 2020** (VIALE-C).
5. **March 7, 2019:** Fixed-duration combination with obinutuzumab in frontline CLL → **full approval May 15, 2019** (CLL14).
6. **July 21, 2021:** Combination with azacitidine in frontline higher-risk myelodysplastic syndromes (HR-MDS).

Yet that sixth BTD carries an essential lesson in biological humility: in 2025, the confirmatory Phase 3 **VERONA** trial (`NCT04401748`) in HR-MDS **missed its primary overall survival endpoint**, leaving MDS unapproved. Even a six-time Breakthrough blockbuster hits hard biological walls when you cross into an adjacent myeloid disease. Meanwhile, adult approvals kept expanding — **February 19, 2026** (with acalabrutinib in CLL) and **May 13, 2026** (all-oral decitabine/cedazuridine plus venetoclax in frontline unfit AML).[^fda_2026]

### Why Single-Agent Venetoclax Stalled in AML — and Why Azacitidine Unlocked It

Unlike CLL, **acute myeloid leukaemia (AML)** is not a uniform BCL-2 addict. In a Phase 2 monotherapy trial led by Marina Konopleva, Daniel Pollyea, and colleagues ($N = 32$, mostly relapsed/refractory AML at 800 mg/day), single-agent venetoclax produced a modest **19% composite complete remission rate (6/32: 2 CR, 4 CRi)**.[^konopleva2016] One molecular clue jumped off the page: among the 12 patients with ***IDH1/2* mutations**, **33% (4/12)** achieved CR/CRi (including all four CRi responses in the trial), because the oncometabolite 2-hydroxyglutarate (2-HG) inhibits cytochrome *c* oxidase and lowers the mitochondrial apoptotic threshold.

Rather than abandon AML, Courtney DiNardo, Marina Konopleva, and AbbVie/Genentech made a pivotal 2014 bet: move venetoclax into **newly diagnosed older/unfit adults** and pair it with a **hypomethylating agent (azacitidine or decitabine)**.[^dinardo_retro]

Why did that pairing transform AML from a 19% monotherapy curiosity into a 66% remission powerhouse? Two complementary biological mechanisms — both of which belong in every haematology textbook:

1. **Closing the MCL-1 escape hatch:** Because venetoclax does not inhibit MCL-1 ($K_i > 444\text{ nM}$), AML blasts routinely evade it by leaning on MCL-1. Azacitidine activates the **integrated stress response (ISR)**, inducing transcription of the BH3-only sensitiser **NOXA (*PMAIP1*)**, which selectively neutralises and destabilises **MCL-1** — priming the cell for venetoclax.[^jin2020]
2. **Starving leukaemia stem cells (LSCs) of energy:** Craig Jordan, Daniel Pollyea, Courtney Jones, and colleagues at the University of Colorado discovered that *de novo* AML leukaemia stem cells — unlike normal haematopoietic stem cells — are uniquely addicted to **amino acid catabolism** to fuel **oxidative phosphorylation (OXPHOS)**. Venetoclax plus azacitidine blocks amino acid uptake, depletes glutathione, reduces **glutathionylation of SDHA** (succinate dehydrogenase subunit A), and collapses **electron transport chain Complex II**, selectively eradicating LSCs.[^pollyea2018][^jones2018]

### VIALE-A and the 2024 Molecular Reality Check

In the landmark Phase 3 **VIALE-A** trial ($N = 431$, randomised 2:1 to azacitidine plus venetoclax [$n = 286$] vs azacitidine plus placebo [$n = 145$]), DiNardo and colleagues showed that adding venetoclax extended median overall survival from **9.6 to 14.7 months** (HR **0.66**, 95% CI 0.52–0.85, $P < 0.001$) and more than doubled composite complete remission (**66.4% vs 28.3%**; CR **36.7% vs 17.9%**).[^dinardo2020] The price was real: Grade ≥3 **febrile neutropenia** rose from **19% to 42%**, though 30-day mortality remained comparable (**7% vs 6%**). At **43.2 months** of final long-term follow-up (Pratz et al., *Am J Hematol* 2024), the survival curve held firm: **HR 0.58** (95% CI 0.47–0.72), with **24-month overall survival more than doubled (37.5% vs 16.9%)**.[^pratz2024]

Yet any ASH haematologist knows that quoting "14.7 months" hides the real clinical story. AML is not one disease.

In 2024, Hartmut Döhner, Courtney DiNardo, Andrew Wei, Keith Pratz, and colleagues published a **4-gene molecular prognostic classifier** (*TP53*, *FLT3-ITD*, *NRAS*, *KRAS*) for venetoclax plus azacitidine in *Blood*, revealing a **fivefold split in median survival**:[^dohner2024]

* **Higher-benefit group (*NPM1* or *IDH1/2*, wild-type for *TP53*, *FLT3-ITD*, *N/KRAS*):** Median OS **26.5 months** (with VIALE-A CR/CRi of **75.4% vs 10.7%** in *IDH1/2* and **66.7% vs 23.5%** in *NPM1*).[^dinardo2020][^pollyea2022_idh]
* **Intermediate-benefit group (*FLT3-ITD* or *N/KRAS*):** Median OS **12.1 months** (high initial CR/CRi of **72.4%** in *FLT3*, but faster relapse via kinase-driven MCL-1/BCL-xL signalling).
* **Lower-benefit group (*TP53*-mutated):** Despite jumping from **0% to 55.3% CR/CRi** in VIALE-A, remissions are fleeting and median OS stays dismal at **~5.2–5.5 months** — barely moving the needle over azacitidine alone.[^pollyea2022_tp53][^dohner2024]

![One trial, three different diseases: median survival splits fivefold by genotype](https://inventcures.github.io/files/venetoclax-gemini/03_viale_a_subgroups.png)

*What Figure 3 cannot show:* Group medians do not predict an individual patient's gain, and the 2024 4-gene classifier reflects pooled clinical-trial cohorts of older chemotherapy-ineligible adults — not fit younger adults or children.

---

## Act IV · You Have a Vote: VIALE-C, Three Continents, and How AML Fights Back

Now step into the second meeting.

In parallel with VIALE-A, AbbVie and Genentech ran **VIALE-C** ($N = 211$, randomised 2:1 to venetoclax [$n = 143$] vs placebo [$n = 68$], both on top of **low-dose cytarabine, LDAC**).[^wei2020]

Composite remission (CR/CRi) surged from **13% to 48%** (CR **27% vs 7%**). That is **35 extra remissions per 100 patients**. Yet a remission column counts a patient once whether their remission lasts two months or two years. On the prespecified primary endpoint — **overall survival** — median OS was **7.2 vs 4.1 months**, with a hazard ratio of **0.75 (95% CI 0.52–1.07, $P = 0.11$)**. The confidence interval crossed 1.0. The trial **missed** its primary statistical test.

Six months later, with extra follow-up on the *same 211 patients*, Wei and colleagues published an unplanned post-hoc update: median OS was **8.4 vs 4.1 months**, **HR 0.70 (95% CI 0.50–0.99, nominal $P = 0.040$)**.[^wei2021]

Put yourself on a regulatory advisory committee. The point estimate barely budged (0.75 → 0.70), the upper bound of the 95% CI nudged from 1.07 to 0.99, and an unplanned second look cannot legally replace a prespecified primary test. Yet what if the patient in front of you cannot tolerate azacitidine? **Would you approve venetoclax with LDAC?**

Three major regulators examined the exact same VIALE-C dossier and returned **three different verdicts**:

* **United States (FDA, Oct 16, 2020):** Granted full approval for **all three partners** — azacitidine, decitabine, *and* LDAC — judging that VIALE-C's durable CR rate (27%, median duration 11.1 months) alongside VIALE-A confirmed clinical benefit.[^fda_aml2020] (In May 2026, FDA added all-oral decitabine/cedazuridine plus venetoclax.[^fda_2026])
* **European Union (EMA, May 2021, Variation II/0030):** Approved **HMAs only (azacitidine or decitabine)**. Unconvinced that VIALE-C's survival signal justified the added toxicity, the CHMP pushed back and the sponsor **withdrew the LDAC indication**.[^ema2021]
* **Australia (TGA, Sept 24, 2021; AusPAR April 2022):** Approved **azacitidine and LDAC** — explicitly noting the need for an option when azacitidine is unsuitable — while **excluding decitabine** because single-agent decitabine was not registered in Australia and lacked Phase 3 combination data.[^tga2022]

![Same trial, three regulatory verdicts on low-dose cytarabine](https://inventcures.github.io/files/venetoclax-gemini/04_viale_c_regulators.png)

### How AML Escapes — and How BH3 Profiling Reads the Mitochondria

Even in patients who initially respond to venetoclax plus azacitidine, most eventually relapse. Over the past six years, translational haematologists have mapped four distinct escape routes:

1. **Anti-apoptotic switching to MCL-1 or BCL-xL:** Cells either upregulate MCL-1/BCL-xL or select for pre-existing subclones that never needed BCL-2.
2. **Monocytic differentiation (FAB M4/M5):** Shanshan Pei, Daniel Pollyea, and Craig Jordan showed in *Cancer Discovery* (2020) that monocytic AML subclones inherently lose BCL-2 expression and rely on **MCL-1** for OXPHOS and survival — driving both primary resistance and monocytic outgrowth at relapse.[^pei2020]
3. **Activating kinase signalling and *TP53* loss:** *FLT3-ITD*, *N/KRAS*, and *PTPN11* mutations drive MAPK/AKT signalling that stabilises MCL-1 and BCL-xL, while biallelic *TP53* loss blunts pro-apoptotic BH3-only induction.[^dinardo2020_res]
4. **Cutting the wire downstream (*BAX* mutations):** In *Blood* (2023), Donia Moujalled, Andrew Wei, and colleagues reported that **~17% of patients relapsing after venetoclax-based AML therapy** acquire loss-of-function mutations in ***BAX*** itself (frequently disrupting its C-terminal mitochondrial anchor).[^moujalled2023] Even if venetoclax strips BCL-2 completely off the membrane, a cell without functional BAX cannot punch the pore.

How do you know *before* you treat a patient which bodyguard protein is holding their mitochondria together?

Here is *mens et manus* translated directly into the clinic: **BH3 profiling**, invented by **Anthony Letai**'s laboratory at Dana-Farber.[^deng2007][^montero2015] Rather than guessing from gene expression alone, you gently permeabilise a patient's leukaemia cells and challenge their mitochondria with synthetic BH3 peptides while measuring cytochrome *c* release:

* **BIM peptide** measures overall **mitochondrial priming** (how close the cell sits to the apoptotic cliff).
* **BAD peptide** blocks BCL-2, BCL-xL, and BCL-w.
* **HRK peptide** selectively blocks **BCL-xL** (so BAD minus HRK isolates pure **BCL-2 dependence**).
* **MS1 / NOXA peptides** selectively block **MCL-1**.

In **Dynamic BH3 Profiling (DBP)**, you expose live patient blasts to a drug *ex vivo* for 16–24 hours and measure $\Delta\%$ priming — asking the mitochondria directly whether a drug pushes them closer to death before a single cell actually dies.

---

## Act V · Why Children Are Still Waiting: Biology, the RACE Act Crack, and the Paediatric Trials

Everything up to this point has been about adults. Now ask the harder question: **what about children with AML?**

### 1. Paediatric AML Is a Different Biological Beast

In the COG/NCI TARGET study of ~1,000 paediatric AML cases (*Nature Medicine* 2018), Bolouri and colleagues — later extended to 887 children across 23 molecular entities by Umeda et al. (*Nature Genetics* 2024) — established that paediatric AML is not simply "adult AML in smaller bodies."[^bolouri2018][^umeda2024]

Children have a much lower single-nucleotide mutation burden. The classic adult venetoclax sweet spots (*IDH1/2*, *DNMT3A*, *TET2*) are rare or absent in children. Instead, paediatric AML is driven by **somatic structural variants and gene fusions** — ***KMT2A* (*MLL*) rearrangements**, ***NUP98*** fusions, ***CBFA2T3-GLIS2*** (notoriously lethal in infants), core-binding factor fusions (`inv(16)`, `t(8;21)`), *UBTF*, and *FLT3-ITD*.

Modern intensive frontline chemotherapy cures **~65–70%** of children with AML — a triumph compared with elderly adults, yet **30–40% still relapse**. Once a child relapses, the floor drops out: 5-year post-relapse overall survival falls to **35% (COG)** / **42% (BFM)** overall, and collapses to **25–26%** for early or high-risk relapse.[^rasche2021]

### 2. The 6.5-Year Lag — and How Venetoclax Fell Through the RACE Act Crack

Why do children wait so long for targeted cancer drugs?

In a 2019 *European Journal of Cancer* audit of 117 non-hormonal oncology drugs approved by the FDA between 1997 and 2017, Neel, Shulman, and DuBois found a **median lag of 6.5 years** between the first-in-human adult trial and the first-in-child trial (ranging up to 27.7 years). Only **5.1% (6 of 117)** included children in their initial FDA approval.[^neel2019]

For decades, a statutory loophole enabled this delay: under the Pediatric Research Equity Act (**PREA**), drugs granted **Orphan Drug Designation** for adult indications were **automatically exempt** from mandatory paediatric studies. Because adult CLL and AML both qualified for orphan status, venetoclax's NDA 208573 was legally exempt from PREA.

Congress closed that loophole with the **RACE for Children Act** (FDARA 2017, effective **August 18, 2020**), requiring paediatric evaluation whenever a new oncology drug hits a molecular target relevant to childhood cancer — regardless of orphan status. **`BCL2` sits squarely on the FDA/NCI Relevant Pediatric Molecular Target List.**

Here is the statutory catch: **RACE only applies to original NDAs submitted on or after August 18, 2020.** Because venetoclax's original NDA was approved in **April 2016**, RACE did not retroactively compel paediatric registration studies for venetoclax. A full decade after its first FDA approval, **Section 8.4 of the 2026 US Prescribing Information still reads: *"Safety and effectiveness have not been established in pediatric patients."***[^fda_label] Venetoclax holds **no approved paediatric indication anywhere in the world**.

### 3. From Applesauce to Randomised Proof

To their credit, academic investigators and AbbVie did not wait for a mandate to begin testing venetoclax in children — starting with a problem few laboratory chemists ever think about: **what if a four-year-old cannot swallow a 100 mg tablet?** In 2022, AbbVie researchers published a bioavailability study showing that a specially formulated paediatric oral suspension powder mixed into **applesauce, apple juice, or yoghurt** achieved equivalent systemic exposure to the tablet under fed conditions.[^badawi2022]

In the clinic, the paediatric evidence has climbed five distinct rungs:

1. **AbbVie M13-833 (Karol et al., *Pediatric Blood & Cancer* 2025):** A multicentre Phase 1 study in 37 children and young adults (<25 years) with heavily pretreated R/R AML across mixed backbones (monotherapy, HMAs, LDAC, HDAC). Overall response rate was **24% (9/37)** with a short median duration of **2.6 months** — though the venetoclax + high-dose cytarabine (HDAC) subgroup reached **44%**.[^m13_833]
2. **St. Jude VENAML Phase 1 (Karol et al., *Lancet Oncology* 2020):** Seth Karol and colleagues ($N = 38$, ages 3–22) combined oral venetoclax (recommended Phase 2 dose **360 mg/m²**, max 600 mg) with high-dose cytarabine ± idarubicin. Crucially, they built in a **7-day venetoclax monotherapy window** before chemotherapy so they could isolate venetoclax's own biological effect. A ≥50% blast drop in that first week strongly predicted Cycle 1 remission (**73% vs 27% CR/CRi**, $P = 0.02$). At the RP2D ($n = 20$), **70% (14/20)** achieved CR/CRi (80% ORR). Notably, **0 of 5** patients with *FLT3* alterations responded, whereas **5 of 12** *KMT2A*-rearranged patients reached CR/CRi.[^karol2020]
   * **Back to page nine:** Baseline BH3 profiling was performed in 19 patients. Of 9 patients whose blasts were BCL-2 dependent, 6 reached CR/CRi. Of the 2 non-responders, one had paired pre- and post-Cycle 1 BH3 profiling — and **the surviving cells had shifted from BCL-2 dependence to BCL-xL dependence**.[^karol2020] A crucial epistemic caveat: bulk BH3 profiling cannot prove whether individual cells rewired their biology or whether a tiny pre-existing BCL-xL-dependent subclone simply survived selection.
3. **VENAML Final Expansion Cohort (Daniels, Pounds, Karol et al., *Lancet Haematology* August 2026):** With 44 patients treated at the RP2D and **5.3 years** of median follow-up, **57% (25/44)** achieved CR/CRi after Cycle 1 — and **43% (19/44) achieved flow MRD-negativity**.[^daniels2026] Yet without a chemotherapy-only control arm, even a 57% remission rate cannot tell you exactly how many remissions venetoclax added on top of intensive cytarabine.
4. **Frontline Paediatric AML — St. Jude AML23 (`NCT05955261`):** An active Phase 2 frontline study (est. $N = 70$, ages 29 days to 21 years) adding venetoclax directly into risk-adapted frontline induction chemotherapy, measuring safety and post-Induction 1 MRD-negativity.[^aml23] (By contrast, COG's large frontline Phase 3 trial **AAML1831** evaluates liposomal daunorubicin/cytarabine [CPX-351] + gemtuzumab ozogamicin and gilteritinib for *FLT3*-AML, not venetoclax.)
5. **The Definitive Test — PedAL / EuPAL `ITCC-101 / APAL2020D` (`NCT05183035`):** A transatlantic **randomised Phase 3 trial** ($N = 120$, sponsored by PedAL/LLS, the Princess Máxima Center in Europe, and AbbVie/Roche-Genentech) assigning children with relapsed AML to FLAG + gemtuzumab ozogamicin **with or without venetoclax**, with primary readout expected around **February 2027**.[^apal2020d] For the first time, paediatric oncology will have randomised survival proof.

![Why adult AML trials don't translate straight to children — and what paediatric studies show](https://inventcures.github.io/files/venetoclax-gemini/05_pediatric_evidence.png)

---

## Act VI · Plenge's Map, Kosuri's Frontier, and Compressing Thirty Years into Five

If venetoclax is now a multi-billion-dollar pillar of adult haematology, why does **acute myeloid leukaemia** *still* appear at **Row 10** of **Robert Plenge's December 2026 *Underdeveloped Disease Areas*** ranking?[^plenge2026]

In that draft, Plenge — a veteran of Merck, BMS, and Celgene R&D — argues that large biopharma's productivity crisis (where top-20 pharmas average ~1 FDA approval per year and pipeline IRR outside incretins has slid toward 2.9%) is misdiagnosed. First-in-class status alone does not predict blockbuster returns. **Opening an Underdeveloped Disease Area (UDA) does.**

Plenge screens ~110 disease areas and identifies **72 UDAs** today — **59 Core UDAs (<$3B current sales)** and **13 Large-market UDAs (≥$3B spent on weak therapies)**. Crucially, his Figure 2 separates **unmet medical need** (disease burden + therapeutic gap) from **current market size** — because a tiny market can mean either a cheap generic already cured the disease (gout) *or* nobody has yet built a medicine that works well enough to create a market.

Then comes his empirical punchline: **7 of the top 10** and **14 of the top 20 all-time best-selling medicines** ($p < 0.001$) came from drug classes that opened a UDA — split identically in both deciles (5 first/near-first pioneers, 2 best-in-class followers, 3 differentiated winners in established markets).[^plenge2026] (Note the denominator caveat: starting from winners cannot tell you the prospective failure rate of every UDA bet — which is why Plenge insists on filtering UDAs through three strict R&D gates: **Causal Human Biology [CHB]**, **Matching Modality to Mechanism [MMM]**, and **Path to Proof of Concept [P2PoC]**.)

Now look at **Appendix A, Row 10** of Plenge's table:

> **Disease area:** Acute myeloid leukaemia | **Leading target:** **Menin–KMT2A** | **Segment:** Clinically validated | **Tier:** Core UDA (<$3B)

That single line crystallises the entire future of AML. Venetoclax transformed *NPM1*- and *IDH1/2*-mutant older adults, yet left *TP53*-mutant adults, monocytic MCL-1-driven relapses, and fusion-driven paediatric AML largely exposed. Meanwhile, **Menin–KMT2A** — a protein–protein interaction driving both infant/paediatric and adult *KMT2A*-rearranged leukaemia — passed all three of Plenge's gates.

And look what happened when Syndax developed the first-in-class menin inhibitor **revumenib (Revuforj)**:

On **November 15, 2024**, based on the pivotal AUGMENT-101 trial (21.2% CR+CRh, median duration 6.4 months),[^issa2024] the FDA approved revumenib for relapsed or refractory *KMT2A*-translocated acute leukaemia — **on Day One for both adults AND children aged one year and older**.[^fda_revumenib] No 6.5-year adult-first lag. No decade-long wait behind a statutory crack. And St. Jude's **RAVAML** trial is already testing the logical next step: combining **revumenib + azacitidine + venetoclax** in one regimen.[^ravaml]

![Why AML stays on the underdeveloped map — and how revumenib broke the paediatric lag](https://inventcures.github.io/files/venetoclax-gemini/06_plenge_uda_playbook.png)

---

### Coda · What the Hand Still Needs to Teach the Mind

In *Frontier Drugs*, Sri Kosuri closes his BCL-2 section with a personal account: his own daughter received venetoclax in a clinical trial for frontline treatment of paediatric AML, and he later met Andy Souers — the lead author of the 2013 discovery paper — at the J.P. Morgan Healthcare Conference, crediting those decades of failed molecules, invented methods, and stubborn persistence with making a drug that saved her life.[^kosuri_frontier]

A parent's account is not a randomised trial — it cannot tell you which fraction of a multi-drug frontline regimen deserves the credit in one child, and it does not substitute for the randomised survival readout we are still waiting on from `APAL2020D`. Yet it reminds every chemist, trialist, and policy-maker what the thirty-year clock actually costs.

Venetoclax did not take 32 years because scientists were slow. It took 32 years because every breakthrough exposed a hidden biological measurement nobody had built yet:

* Traditional screening missed the groove → **SAR by NMR** let chemists see weak fragments.
* Binding assays missed the platelet clock → **WEHI's *Cell* paper** and a **crystal packing artefact (`Trp30`–`Asp103`)** unlocked 4,800-fold selectivity.
* Preclinical models missed hyperacute tumour lysis → **Melbourne's clinic** forced the five-week ramp-up.
* Monotherapy missed MCL-1 and LSC metabolism → **azacitidine** and **BH3 profiling** revealed how to prime the mitochondria.
* Adult labels missed paediatric fusions and fell through a **pre-2020 RACE Act crack** → **applesauce PK**, **VENAML**, **AML23**, and **APAL2020D** are still closing the gap a decade later.

If we want to build better medicines for children with aggressive cancers — whether targeting *NUP98* fusions, *CBFA2T3-GLIS2*, *TP53*-mutant myeloid disease, or BCL-xL-dependent relapse without destroying platelets (via next-generation BCL-xL PROTACs/degraders that spare platelets lacking the right E3 ligase) — the lesson of the thirty-year groove is clear.

We don't just need faster models to optimise the assays we already have. We need **better assays** that catch resistance, toxicity, and paediatric biology *before* the second meeting — and **genetics-first clinical trials** that invite children into the room on Day One.

---

*Data and reproducible plotting code for all six figures: [draw_gemini.py](https://inventcures.github.io/files/venetoclax-gemini/draw_gemini.py).*

---

[^karol2020]: Karol SE, Alexander TB, Budhraja A, et al. Venetoclax in combination with cytarabine with or without idarubicin in children with relapsed or refractory acute myeloid leukaemia: a phase 1, dose-escalation study. *Lancet Oncol.* 2020;21(4):551–560. [PMID 32171069](https://pubmed.ncbi.nlm.nih.gov/32171069/) / [PMC7153631](https://pmc.ncbi.nlm.nih.gov/articles/PMC7153631/).
[^fda_label]: US FDA. Venclexta (venetoclax) Prescribing Information, Section 8.4 (Pediatric Use), NDA 208573 (2026). [FDA Label](https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/208573s032lblCorrected.pdf).
[^tsujimoto1984]: Tsujimoto Y, Finger LR, Yunis J, Nowell PC, Croce CM. Cloning of the chromosome breakpoint of neoplastic B cells with the t(14;18) chromosome translocation. *Science.* 1984;226(4678):1097–1099. [PMID 6093263](https://pubmed.ncbi.nlm.nih.gov/6093263/).
[^vaux1988]: Vaux DL, Cory S, Adams JM. Bcl-2 gene promotes haemopoietic cell survival and cooperates with c-myc to immortalize pre-B cells. *Nature.* 1988;335(6189):440–442. [PMID 3262202](https://pubmed.ncbi.nlm.nih.gov/3262202/).
[^souers_files]: AbbVie. *Discovery Files: A Vision for Blood Cancer Patients* (interview with Andy Souers). [AbbVie Story](https://www.abbvie.com/who-we-are/our-stories/discovery-files-vision-for-blood-cancer-patients.html) & [YouTube](https://www.youtube.com/watch?v=cOIxTT89eXE); see also Souers AJ, *Drug Target Review* (8 June 2023).
[^kosuri_frontier]: Kosuri S. *Frontier Drugs: Building drugs no one knows how to make.* Substack (15 September 2026). [srikosuri.substack.com/p/frontier-drugs](https://srikosuri.substack.com/p/frontier-drugs).
[^kosuri_mens]: Kosuri S. *Mens et Manus: What AI is changing inside Octant.* Substack (24 September 2026). [srikosuri.substack.com/p/mens-et-manus](https://srikosuri.substack.com/p/mens-et-manus).
[^vangoor2011]: Van Goor F, Hadida S, Grootenhuis PD, et al. Correction of the F508del-CFTR protein processing defect in vitro by the investigational drug VX-809. *PNAS.* 2011;108(46):18843–18848. [PMID 21976485](https://pubmed.ncbi.nlm.nih.gov/21976485/).
[^shuker1996]: Shuker SB, Hajduk PJ, Meadows RP, Fesik SW. Discovering high-affinity ligands for proteins: SAR by NMR. *Science.* 1996;274(5292):1531–1534. [PMID 8929414](https://pubmed.ncbi.nlm.nih.gov/8929414/).
[^petros2006]: Petros AM, Dinges J, Augeri DJ, et al. Discovery of a potent inhibitor of the antiapoptotic protein Bcl-xL from NMR and parallel synthesis. *J Med Chem.* 2006;49(2):656–663. [PMID 16420032](https://pubmed.ncbi.nlm.nih.gov/16420032/).
[^oltersdorf2005]: Oltersdorf T, Elmore SW, Shoemaker AR, et al. An inhibitor of Bcl-2 family proteins induces regression of solid tumours. *Nature.* 2005;435(7042):677–681. [PMID 15898548](https://pubmed.ncbi.nlm.nih.gov/15898548/).
[^tse2008]: Tse C, Shoemaker AR, Adickes J, et al. ABT-263: a potent and orally bioavailable Bcl-2 family inhibitor. *Cancer Res.* 2008;68(9):3421–3428. [PMID 18451170](https://pubmed.ncbi.nlm.nih.gov/18451170/).
[^nhmrc]: National Health and Medical Research Council (Australia). *New treatments for leukaemia* (WEHI–Genentech–Abbott impact case study). [NHMRC](https://www.nhmrc.gov.au/about-us/resources/impact-case-studies/new-treatments-leukaemia).
[^mason2007]: Mason KD, Carpinelli MR, Fletcher JI, et al. Programmed anuclear cell death delimits platelet life span. *Cell.* 2007;128(6):1173–1186. [PMID 17382885](https://pubmed.ncbi.nlm.nih.gov/17382885/).
[^souers2013]: Souers AJ, Leverson JD, Boghaert ER, et al. ABT-199, a potent and selective BCL-2 inhibitor, achieves antitumor activity while sparing platelets. *Nat Med.* 2013;19(2):202–208. [PMID 23291630](https://pubmed.ncbi.nlm.nih.gov/23291630/).
[^d1cb2021]: Roberts AW, Wei AH, Huang DCS. BCL2 and MCL1 inhibitors for hematologic malignancies. *Blood.* 2021;138(13):1120–1136; structural discussion of Trp30–Asp103 crystal packing in [RSC Chem Biol 2021 (Fig. 35)](https://pubs.rsc.org/en/content/articlehtml/2021/cb/d1cb00016k) & [PMC8589430](https://pmc.ncbi.nlm.nih.gov/articles/PMC8589430/).
[^roberts2016]: Roberts AW, Davids MS, Pagel JM, et al. Targeting BCL2 with venetoclax in relapsed chronic lymphocytic leukemia. *N Engl J Med.* 2016;374(4):311–322. [DOI 10.1056/NEJMoa1513257](https://www.nejm.org/doi/full/10.1056/NEJMoa1513257).
[^fda_2026]: US FDA. Approval of oral decitabine and cedazuridine tablets in combination with venetoclax for newly diagnosed AML (13 May 2026) and acalabrutinib + venetoclax in CLL (19 Feb 2026). [FDA Oncology Approvals](https://www.fda.gov/drugs/cancer-approvals/fda-approves-oral-combination-decitabine-and-cedazuridine-tablets-venetoclax-newly-diagnosed-acute).
[^konopleva2016]: Konopleva M, Pollyea DA, Potluri J, et al. Efficacy and biological correlates of response in a phase II study of venetoclax monotherapy in patients with acute myelogenous leukemia. *Cancer Discov.* 2016;6(10):1106–1117. [PMID 27520294](https://pubmed.ncbi.nlm.nih.gov/27520294/).
[^dinardo_retro]: DiNardo CD, Konopleva M. A decade of venetoclax in AML. *Nat Cancer* / retrospective [PMC11840678](https://pmc.ncbi.nlm.nih.gov/articles/PMC11840678/).
[^jin2020]: Jin S, Cojocari D, Purkal JJ, et al. 5-Azacitidine induces NOXA to prime AML cells for venetoclax-mediated apoptosis. *Clin Cancer Res.* 2020;26(13):3371–3383. [PMID 32054729](https://pubmed.ncbi.nlm.nih.gov/32054729/).
[^pollyea2018]: Pollyea DA, Stevens BM, Jones CL, et al. Venetoclax with azacitidine disrupts energy metabolism and targets leukemia stem cells in patients with acute myeloid leukemia. *Nat Med.* 2018;24(12):1859–1866. [PMID 30420752](https://pubmed.ncbi.nlm.nih.gov/30420752/).
[^jones2018]: Jones CL, Stevens BM, D'Alessandro A, et al. Inhibition of amino acid metabolism selectively targets human leukemia stem cells. *Cancer Cell.* 2018;34(5):724–740.e4. [PMID 30420355](https://pubmed.ncbi.nlm.nih.gov/30420355/).
[^dinardo2020]: DiNardo CD, Jonas BA, Pullarkat V, et al. Azacitidine and venetoclax in previously untreated acute myeloid leukemia (VIALE-A). *N Engl J Med.* 2020;383(7):617–629. [PMID 32786187](https://pubmed.ncbi.nlm.nih.gov/32786187/).
[^pratz2024]: Pratz KW, Jonas BA, Pullarkat V, et al. Long-term follow-up of VIALE-A: venetoclax and azacitidine in chemotherapy-ineligible untreated acute myeloid leukemia. *Am J Hematol.* 2024;99(4):615–624. [PMID 38343169](https://pubmed.ncbi.nlm.nih.gov/38343169/).
[^dohner2024]: Döhner H, DiNardo CD, Wei AH, Pratz KW, et al. Molecular prognostic risk signature in patients with newly diagnosed AML treated with venetoclax + azacitidine. *Blood.* 2024. [PMID 39133921](https://pubmed.ncbi.nlm.nih.gov/39133921/).
[^pollyea2022_idh]: Pollyea DA, DiNardo CD, Arellano ML, et al. Impact of venetoclax and azacitidine in treatment-naïve patients with AML and IDH1/2 mutations. *Clin Cancer Res.* 2022;28(13):2753–2761. [PMID 35046058](https://pubmed.ncbi.nlm.nih.gov/35046058/).
[^pollyea2022_tp53]: Pollyea DA, Pratz KW, Wei AH, et al. Outcomes in patients with poor-risk cytogenetics with or without TP53 mutations treated with venetoclax and azacitidine. *Clin Cancer Res.* 2022;28(24):5272–5279. [PMID 36201353](https://pubmed.ncbi.nlm.nih.gov/36201353/).
[^wei2020]: Wei AH, Montesinos P, Ivanov V, et al. Venetoclax plus LDAC for newly diagnosed AML ineligible for intensive chemotherapy (VIALE-C). *Blood.* 2020;135(24):2137–2145. [PMID 32219442](https://pubmed.ncbi.nlm.nih.gov/32219442/).
[^wei2021]: Wei AH, Panayiotidis P, Montesinos P, et al. 6-month follow-up of VIALE-C demonstrates improved and durable efficacy in patients with untreated AML ineligible for intensive chemotherapy. *Blood Cancer J.* 2021;11(10):163. [PMID 34599144](https://pubmed.ncbi.nlm.nih.gov/34599144/).
[^fda_aml2020]: US FDA. Regular approval of venetoclax in combination for newly diagnosed AML (16 October 2020), NDA 208573/S-020, S-021. [FDA Approval Letter](https://www.accessdata.fda.gov/drugsatfda_docs/appletter/2020/208573Orig1s020%2C%20s021ltr.pdf).
[^ema2021]: European Medicines Agency. Venclyxto EPAR Variation Assessment Report (`EMEA/H/C/004106/II/0030`, p. 130; May 2021). [EMA Report](https://www.ema.europa.eu/en/documents/variation-report/venclyxto-h-c-4106-ii-0030-epar-assessment-report-variation_en.pdf#page=130).
[^tga2022]: Therapeutic Goods Administration (Australia). AusPAR: Venetoclax (`PM-2020-02543-1-6`, decision Sept 2021; published Apr 2022, pp. 6, 38–40). [TGA AusPAR](https://www.tga.gov.au/sites/default/files/auspar-venetoclax-220426.pdf#page=39).
[^pei2020]: Pei S, Pollyea DA, Gustafson A, et al. Monocytic subclones confer resistance to venetoclax-based therapy in patients with acute myeloid leukemia. *Cancer Discov.* 2020;10(4):536–551. [PMID 31974170](https://pubmed.ncbi.nlm.nih.gov/31974170/).
[^dinardo2020_res]: DiNardo CD, Tiong IS, Quaglieri A, et al. Molecular patterns of response and treatment failure after frontline venetoclax combinations in older patients with AML. *Blood.* 2020;135(11):791–803. [PMID 31932844](https://pubmed.ncbi.nlm.nih.gov/31932844/).
[^moujalled2023]: Moujalled DM, Brown FC, Chua CC, et al. Acquired mutations in BAX confer resistance to BH3-mimetic therapy in acute myeloid leukemia. *Blood.* 2023;141(6):634–644. [PMID 36219880](https://pubmed.ncbi.nlm.nih.gov/36219880/).
[^deng2007]: Deng J, Carlson N, Takeyama K, Dal Cin P, Shipp M, Letai A. BH3 profiling identifies three distinct classes of apoptotic blocks to predict response to ABT-737 and conventional chemotherapeutic agents. *Cancer Cell.* 2007;12(2):171–185. [PMID 17692808](https://pubmed.ncbi.nlm.nih.gov/17692808/).
[^montero2015]: Montero J, Sarosiek KA, DeAngelo JD, et al. Drug-induced death signaling strategy rapidly predicts cancer response to chemotherapy. *Cell.* 2015;160(5):977–990. [PMID 25723171](https://pubmed.ncbi.nlm.nih.gov/25723171/).
[^bolouri2018]: Bolouri H, Farrar JE, Triche T Jr, et al. The molecular landscape of pediatric acute myeloid leukemia reveals recurrent structural alterations and age-specific mutational interactions. *Nat Med.* 2018;24(1):103–112. [PMID 29227476](https://pubmed.ncbi.nlm.nih.gov/29227476/).
[^umeda2024]: Umeda M, Ma J, Westover T, et al. A new genomic framework to categorize pediatric acute myeloid leukemia. *Nat Genet.* 2024;56(2):281–293. [PMID 38212634](https://pubmed.ncbi.nlm.nih.gov/38212634/).
[^rasche2021]: Rasche M, Zimmermann M, Steidel E, et al. Survival following relapse in children with acute myeloid leukemia: a report from AML-BFM and COG. *Cancers.* 2021;13(10):2336. [PMID 34066095](https://pubmed.ncbi.nlm.nih.gov/34066095/).
[^neel2019]: Neel DV, Shulman DS, DuBois SG. Timing of first-in-child trials of FDA-approved oncology drugs. *Eur J Cancer.* 2019;112:49–56. [PMID 30928805](https://pubmed.ncbi.nlm.nih.gov/30928805/).
[^badawi2022]: Badawi M, Menon R, Place AE, et al. Bioavailability and food/vehicle effect of venetoclax pediatric oral suspension powder. *Clin Drug Investig.* 2022;42(8):657–668. [PMID 35829925](https://pubmed.ncbi.nlm.nih.gov/35829925/).
[^m13_833]: Karol SE, Khaw SL, Zwaan CM, et al. Phase 1 study of venetoclax alone and in combination in pediatric and young adult patients with relapsed/refractory AML (M13-833). *Pediatr Blood Cancer.* 2025;72(7):e31714. [PMID 40266036](https://pubmed.ncbi.nlm.nih.gov/40266036/).
[^daniels2026]: Daniels S, Pounds S, Karol SE, et al. Venetoclax combination therapy in paediatric relapsed or refractory AML: final expansion cohort of VENAML. *Lancet Haematol.* 2026;13(8):e545–e554. [PMID 42419338](https://pubmed.ncbi.nlm.nih.gov/42419338/) / [PMC13440520](https://pmc.ncbi.nlm.nih.gov/articles/PMC13440520/).
[^aml23]: St. Jude Children's Research Hospital. AML23: Venetoclax in frontline paediatric AML (`NCT05955261`). [St. Jude AML23](https://www.stjude.org/care-treatment/clinical-trials/aml23-acute-myeloid-leukemia.html).
[^apal2020d]: PedAL / EuPAL (`ITCC-101 / APAL2020D`, `NCT05183035`): Randomised Phase 3 study of FLAG + gemtuzumab ozogamicin ± venetoclax in relapsed paediatric AML. [ASH Clinical News](https://ashpublications.org/ashclinicalnews/news/9274/venetoclax-in-children-with-relapsed-acute-myeloid).
[^plenge2026]: Plenge R. *Underdeveloped Disease Areas: Where the Next Mega-Blockbusters Come From* (Draft for review, December 2026), Fig. 2 & Appendix A Row 10. [PDF](https://plengegen.com/wp-content/uploads/Underdeveloped_Disease_Areas_vFINAL-2.pdf).
[^issa2024]: Issa GC, Aldoss I, Thirman MJ, et al. Menin inhibition with revumenib for KMT2A-rearranged relapsed or refractory acute leukemia (AUGMENT-101). *J Clin Oncol.* 2024. [PMID 39121437](https://pubmed.ncbi.nlm.nih.gov/39121437/).
[^fda_revumenib]: US FDA. FDA approves revumenib for relapsed or refractory acute leukemia with a KMT2A translocation (15 November 2024). [FDA.gov](https://www.fda.gov/drugs/cancer-approvals/fda-approves-revumenib-relapsed-or-refractory-acute-leukemia-kmt2a-translocation).
[^ravaml]: St. Jude Children's Research Hospital. RAVAML: Revumenib, azacitidine, and venetoclax in paediatric AML. [St. Jude RAVAML](https://www.stjude.org/care-treatment/clinical-trials/ravaml-acute-myeloid-leukemia.html).
