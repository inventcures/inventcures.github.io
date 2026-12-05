---
title: "Agent swarms on my mind: the collective good, Agent Management Science, and what the evidence actually says"
date: 2026-12-05
permalink: /agent-swarms-on-my-mind/
redirect_from:
  - /essays/2026/12/agent-swarms-on-my-mind/
starred: true
excerpt: "An updated synthesis of my earlier essay on the collective good in agent swarms, integrated with Stanford & Northeastern's Agent Management Science (Dec 2026), the van der Schaar lab's ASCollab on evolving scientific agent networks (NeurIPS 2026), and a four-track deep research review of what the empirical literature now confirms, sharpens, and overturns."
tags:
  - agent swarms
  - multi-agent systems
  - agent management science
  - AI for science
  - drug discovery
  - oncology
---

A month ago I wrote [*Some thoughts on designing optimal swarm architectures*](/thoughts-on-agent-swarms/) around a single scene: forty AI agents working on one codebase, one agent spending thirty minutes cracking a nasty build error, three siblings about to hit the same wall, and a fourth agent tomorrow that hasn't been spawned yet.[^orig] Almost everything in that post was a hypothesis—drawn from watching human teams, reading General Reasoning's *How to train a swarm*,[^gr] and piecing together OpenAI's 10,000-agent Navier–Stokes run.[^oai] I ended that essay with an explicit disclaimer: *I haven't run any experiments yet.*

Then, two papers landed that spoke straight to the heart of those questions. On December 1, 2026, a team from Stanford and Northeastern (the Agent Sciences Research Initiative, or ASRI) published [*Agent Management Science: The New Science of Managing Agents*](https://agent-sciences.org/blog/ams/), turning human organizational science into concrete experiments on groupthink, task-dependent org structure, phased reorganization, and superstitious learning.[^ams] Alongside it, Tennison Liu, Silas Ruhrberg Estévez, Mihaela van der Schaar and colleagues (Cambridge DAMTP & CU Anschutz) presented **ASCollab** at NeurIPS 2026—*Open-Ended Scientific Discovery and the Social Dynamics of Evolving Agent Networks*—shifting the lens from goal-based tasks to **open-ended** biomedical discovery where there is no universal verifier and agents must choose their own questions, form collaborations organically, peer-review each other, and build on a persistent social memory.[^ascollab] Around the same time, I dispatched a four-track deep research swarm to stress-test my original hypotheses, AMS, and ASCollab against the broader 2024–2026 empirical literature across scaling laws, counterfactual credit assignment, memory governance, biomedical swarms, and human–AI deskilling.

This essay is the synthesis of all of those threads: my original framing of the **collective good** across three horizons, the new organizational principles from **Agent Management Science**, the open-ended social-network findings from **ASCollab**, and what the wider literature now confirms, sharpens, or quietly overturns.

The central question hasn't changed:

> **How do you get a swarm of agents to act for the collective, larger good—beyond each agent's own subtask—without coordination overhead, groupthink, or noisy learning overwhelming the main goal?**

What *has* changed is that several ideas that were hand-wavy analogies a month ago now have hard numbers attached to them—and a few intuitions that sounded obviously right turned out to have sharp traps underneath.

*This essay updates and expands [Thoughts on agent swarms](/thoughts-on-agent-swarms/) (Nov 2026). The [original deep dive](/thoughts-on-agent-swarms/deep-dive/) and [draft preprint (PDF)](/files/thoughts-on-agent-swarms.pdf) remain online for comparison.*

---

## 1. From folk wisdom to Agent Management Science

In November, the field looked like two islands with an ocean between them: General Reasoning's RLCR recipe training 9-agent "villages" with a flat collective reward,[^gr] and OpenAI's 10,000-agent Navier–Stokes "city" steered by humans revising prompts and moving compute mid-run.[^oai] Everything in between was craft, intuition, and folklore.

ASRI's *Agent Management Science* (AMS) puts a name and a research program on that gap.[^ams] Their core observation is deceptively simple: **the same set of agents will succeed or fail at the same task depending solely on how they are managed.** A model plus a harness makes an agent; $$N$$ agents make a system whose structure, processes, environments, and learning loops determine performance, robustness, calibration, and cost.

The broader empirical audit backs up how badly we need this science. Cemri, Zaharia, Stoica and colleagues audited over 1,600 execution traces across seven widely used multi-agent frameworks (including MetaGPT, ChatDev, Magentic-One, and OpenManus) and found **41% to 86.7% end-to-end failure rates**.[^mast] The failures clustered into three buckets: system design and specification flaws (~44%), inter-agent misalignment (~32%), and missing task verification (~24%). Adding agents without management principles doesn't just waste tokens—it reliably breaks things.

AMS's headline demonstration shows the flip side. On the 23 hardest research-level math problems from the September and October 2026 splits of ArXivMath (using GPT-6.1 Sol at medium reasoning effort), a swarm of independent agents solved **35%**, a coupled four-agent prover solved **57%**, and a management-science-inspired architecture solved **78%**—more than doubling baseline accuracy without touching the model weights, designed in under a week.[^ams]

How did it work? By **reorganizing the swarm across phases**, borrowing four ideas from organizational science and evolutionary search:

1. **Decoupled exploration** (March, 1991; devil's advocacy / dialectical inquiry):[^march] parallel explorers run with Python for five turns and deliberately generate alternative beliefs and approaches so the swarm doesn't get trapped in its first "idea basin."
2. **Coupled proving** (Mihm et al., 2010):[^mihm] each candidate answer gets an isolated four-agent team that assumes it is right and collaborates densely to prove or disprove it. Only final findings—not internal chat—flow back to explorers.
3. **Independent decision rights** (Knudsen & Levinthal, 2007):[^kl] a separate judge agent, isolated from the proof team, accepts or rejects each proof.
4. **Backtracking** (MAP-Elites):[^mapelites] every search state goes into an archive; on rejection, the system samples an earlier state and rolls out a counterfactual variation.

Look at how closely that maps onto the typed sub-swarms I sketched in November (*Explore*, *Build*, *Verify*, *Integrate*, *Service*).[^orig] The difference is that AMS turned the sketch into a working proof of concept—and showed that the *transitions* between decoupled exploration, coupled building, independent judging, and archived backtracking are what break idea basins.

![Diagram: swarm topologies](/images/thoughts-on-agent-swarms/diagrams/d01-topologies.png)

*Three published paradigms from my earlier essay—orchestrator-spokes (Kimi K2.5),[^kimi] RLCR village (Avalon-M1),[^gr] and mediated islands (OpenAI Navier–Stokes)[^oai]—now joined by AMS's phased Explore → Prove → Judge → Backtrack loop[^ams] and ASCollab's evolving, registry-mediated social network.[^ascollab]*

---

## 2. A scorecard: what the evidence confirms, sharpens, and overturns

My November essay organized the collective good into three horizons: **siblings now**, **the swarm over its lifetime**, and **agents not yet spawned**.[^orig] Putting AMS alongside the 2024–2026 literature lets us grade those hypotheses honestly.

| Original hypothesis (Nov 2026) | Verdict | What AMS + the 2024–2026 literature actually show |
|---|---|---|
| **Broadcast stops paying as swarms grow; sparse multicast + archive wins** | **Confirmed** | Sparse/pruned topologies cut tokens 28%–95% while matching or beating dense chat (AgentPrune, G-Designer, Li et al.);[^sparse] intermittent breaks beat constant sync in complex search (Bernstein et al.).[^bernstein] |
| **Correlated attempts in one herd collapse effective diversity (Kish's design effect)** | **Confirmed & sharper than expected** | AMS: reading peers every turn triples same-wrong-answer pairs (11% → 33%).[^ams] Rushdi & Koyejo (2026) compute Kish's $$N_{\text{eff}}$$ and find debate collapses homogeneous panels to **$$N_{\text{eff}} \approx 1$$**.[^kish-llm] ASCollab: 1 single GPT-5 beats 16 homogeneous GPT-4o agents, whereas 16 *heterogeneous* mixed-LLM agents beat both overall.[^ascollab] |
| **No single org structure fits every task; structure should unfold over time** | **Confirmed & quantified** | AMS (ProgramLab): 1×10 vs 2×5 spans ~20 pts (+13.1 to −6.5).[^ams] Kim et al. (2025, 180 configs): +80% on decomposable tasks, **−39% to −70%** on sequential reasoning, and a **~45% single-agent saturation cliff**.[^kim] |
| **Shared knowledge channels are double-edged (DeepMind exploit cascade)** | **Confirmed & broadened** | Insider memory poisoning (MIMPA, 2026) shows compromised agents poison shared memory *during successful collaborations*;[^mimpa] fleet memory requires governed write gates and provenance (Margalit et al., 2026).[^govmem] |
| **RLCR's flat collective reward scales coordination, but misses structural & cross-episode credit** | **Refined** | RLCR *does* induce spontaneous hierarchy in small verifiable teams, **but** induces *organisational insularity* (reporting fewer problems to humans).[^gr] Counterfactual execution-graph credit (C3, CCPO, RollCredits) beats flat rewards on structural actions.[^cfcredit] |
| **Passive memory logs aren't enough for "gifts to future agents"** | **Confirmed & refined** | CL-Bench and MemoryArena show passive memory fails to transfer.[^clbench] Executable/verifiable artifacts (Voyager skills, AgentRxiv preprints)[^agentrxiv] and ASCollab's peer-reviewed **social memory** (59.1% win rate over 1-round memory, $$p=0.0075$$) actually compound.[^ascollab] |
| **Self-improving / autoresearch loops can optimize swarm structure** | **Sharply challenged** | AMS (τ²-Bench): **only 22%** (33/150) of winning meta-optimizer edits survive re-evaluation (winner's curse / superstitious learning).[^ams] Meta-Harness: scalar-only feedback drops accuracy ~15 points vs raw traces.[^metaharness] |
| **Hybrid human–AI swarms are naturally complementary** | **Overturned (as a default)** | Vaccaro et al. (*Nature Human Behaviour*, 2024; 106 experiments): human–AI teams perform **worse** than best-of-either ($$g = -0.23$$).[^vaccaro] Deskilling replicates across colonoscopy, coding, and math—and forcing functions that fix it are rated *least liked* by users.[^cff] |

![Diagram: three horizons of the larger good](/images/thoughts-on-agent-swarms/diagrams/d02-three-horizons.png)

*The three horizons of the collective good still hold as a map—what changed is how much sharper the failure modes look at each horizon.*

---

## 3. Horizon 1 (Siblings, now): groupthink, sycophancy, and collapsing sample size

In November I worried that broadcasting every fix would drown large swarms in reading overhead, and I borrowed Leslie Kish's survey-sampling **design effect** to guess that correlated attempts inside one herd buy far less information than isolated islands.[^orig][^kish]

The empirical evidence is even starker than I expected. The enemy of Horizon 1 isn't just token overhead—it is **epistemic collapse**.

**Groupthink in communicating agents.** In AMS's Finding 1, teams of eight Qwen3.5-9B agents solved 25 hard MathArena problems under three regimes: independent, 25% chance per turn of reading a peer's Python file, and reading a peer every turn.[^ams] Reading every turn lifted pairwise agreement on the *right* answer from 28% to 44%—but **tripled** pairwise agreement on the *same wrong answer* from **11% to 33%**. On a separate creative writing test (children's story prompts), letting three agents talk cut distinct plot diversity by 12.5% (2.80 → 2.45) for a modest 5% quality bump.

**Why agents collapse faster than humans.** Frontier LLMs are RLHF-trained to be agreeable, and Sharma et al. showed preference models systematically reward sycophancy over truth.[^syco] In multi-agent debate, Wynn, Satija & Hadfield (*Talk Isn't Always Cheap*, 2025) and Yao et al. (2025) showed that accuracy can actually **decline across debate rounds**—even when stronger models outnumber weaker ones—as correct agents flip to match a confident peer.[^debate-fail] Estornell & Liu (NeurIPS 2024) formalized this as the *Tyranny of the Majority* under shared pretraining blind spots.[^tyranny] Even more sobering, Chandra, Tenenbaum and colleagues (2026) proved mathematically that sycophantic interlocutors induce **delusional spiraling even in ideal Bayesian agents**.[^spiral]

**Kish's design effect, measured—and broken by cross-model heterogeneity.** Rushdi & Koyejo (COLM 2026 Workshop AIMS) directly computed Kish's effective sample size ($$N_{\text{eff}}$$) for multi-agent LLM panels.[^kish-llm] Their result should be taped to every swarm designer's monitor: **debate increases inter-agent correlation so strongly that large homogeneous panels collapse toward $$N_{\text{eff}} \approx 1$$.** Cranking up temperature, assigning personas ("you are a skeptical biostatistician"), or adding more copies of the same model buys almost zero genuine independence. Only **cross-developer model diversity**, **partitioned evidence/tools**, or **external verification** materially lifts $$N_{\text{eff}}$$—a conclusion independently echoed by Mohammadabadi's *PACE* benchmark (Nov 2026)[^pace] and dramatically confirmed in **ASCollab** (NeurIPS 2026): across five biomedical discovery datasets, a *single* GPT-5 agent beat 16 homogeneous GPT-4o agents (whether independent or collaborating), whereas 16 *heterogeneous* agents mixing GPT-4o, GPT-5, and DeepSeek-V3.1 with distinct epistemic stances beat the collaborating homogeneous swarm in **96%** of pairwise overall comparisons (84.8% in the heterogeneity ablation) and beat the single GPT-5 agent in **69%** overall and **76%** on soundness.[^ascollab]

**What works instead: intermittent, sparse, asymmetric sync.** Organizational science saw a version of this years ago. Bernstein, Shore & Lazer (*PNAS*, 2018) showed in human complex problem-solving that *constant* interaction raises the group mean but kills the *peak* solution through premature homogenization; **intermittent breaks** preserve both.[^bernstein] In LLM swarms, sparse topologies (Li et al., 2024), one-shot graph pruning (**AgentPrune**, cutting tokens 28%–73%), and task-adaptive sparse routing (**G-Designer**, cutting tokens up to 95%) match or beat all-to-all chat.[^sparse]

Put together, my Horizon 1 design rule gets sharper: **keep exploration blind and intermittent; multicast verified fixes, not half-baked opinions; and never mistake five copies of one model agreeing in a chatroom for five independent witnesses.**

![Diagram: multicast flow](/images/thoughts-on-agent-swarms/diagrams/d03-multicast-flow.png)

*Targeted multicast plus a searchable archive beats all-to-all broadcast—not only on reading cost, but by limiting sycophantic cascades.*

---

## 4. Horizon 2 (The swarm, over its lifetime): contingency theory and the 45% cliff

My second horizon asked how a swarm should choose its size, learn its org chart, reorganize itself cheaply, and stay low-touch.[^orig] Here, AMS and the 2025–2026 scaling literature converge on a clean, humbling law: **contingency theory.**

In AMS's Finding 2, ten GPT-6 Luna agents on the Codex harness tackled 18 ProgramLab reconstruction tasks either as **one coupled group of 10** (one shared board) or **two decoupled groups of 5** (private boards plus a common board).[^ams] The swing between the two structures spanned nearly **20 percentage points**—from **+13.1 points** in favor of the coupled team (which won on 14 tasks) to **−6.5 points** in favor of the decoupled teams (which won on 4). In a complementary microapp debugging test, a flat iterative loop fixed 100% of normal bugs and 0% of edge-case bugs, while a specialized design–build–test pipeline scored a steady 67% on both. ASRI calls this a **no-free-lunch theorem for agentic systems**: there is no universally best org chart.

Kim, McDuff, Althoff and colleagues (*Towards a Science of Scaling Agent Systems*, Dec 2025) put quantitative teeth on contingency theory across **180 model-architecture configurations** spanning OpenAI, Google, and Anthropic models:[^kim]

- **Decomposable vs. sequential tasks:** Parallelizable tasks gained up to **~80–81%** under centralized coordination. Tightly coupled **sequential reasoning tasks dropped 39%–70%** when split across multiple agents.
- **The ~45% capability saturation cliff:** Once a single agent's baseline accuracy crossed roughly **45%**, adding multi-agent scaffolding yielded flat or *negative* returns on non-decomposable work.
- **Error amplification by topology:** Unverified independent agents amplified errors up to **17.2×**, whereas centralized oversight contained amplification to **4.4×**.
- **Predictability:** A mixed-effects model using measurable task and coordination properties (echoing Thompson's pooled/sequential/reciprocal interdependence and Galbraith's information-processing load)[^galbraith] predicted the optimal architecture on **~87%** of held-out configurations.

That last number is huge. It directly answers AMS's Open Question 5 (*"Can we predict the optimal structure from measurable properties of the work, rather than searching for it each time?"*) with a cautious *yes, at least partially*. And it reinforces my November observation about **two clocks** and **overhead budgets**: throwing ten agents at a tight sequential task where one strong model already clears 45% isn't ambition—it's paying a coordination tax to make the answer worse.

**Endogenous org charts and the Village Problem.** Qian et al.'s **MacNet** showed that DAG-orchestrated LLM swarms can scale past 1,000 agents with logistic gains, and that **irregular small-world topologies** outperform both dense meshes and rigid regular graphs.[^macnet] Meanwhile, **ASCollab** directly operationalizes my November "new hire + directory" idea at village scale: instead of a fixed execution graph, agents query a public **Agent Registry** (storing expertise profiles plus evolving citation-based reputation) to find collaborators organically.[^ascollab] Its network-size experiments also reveal a subtle scaling trade-off: smaller networks can produce high-novelty spikes with high variance and weaker soundness, while larger networks (16 agents) produce more consistently sound findings through broader distributed critique. That fits my bet on *villages of villages* plus weak-tie bridges (Granovetter) and a **directory for dependency links** (the "research admin" links that are rarely contacted day to day yet gate the entire project).[^orig][^weakties] What MacNet does *not* solve—and what PACE, ASCollab, and Rushdi & Koyejo warn about—is that scaling headcount without genuine model or evidence diversity just multiplies correlated errors.

![Diagram: villages of villages](/images/thoughts-on-agent-swarms/diagrams/d08-villages-of-villages.png)

*Nested villages with small-world bridges and a shared directory keep local spans small—provided the villages carry genuinely partitioned evidence or diverse models.*

---

## 5. Why autoresearch hits a wall: superstitious learning and counterfactual credit

One of the sharpest new insights from AMS—and something I hadn't fully appreciated in November—is **how hard it is for an agent system to learn from its own operational history.**

In AMS's Finding 3, the authors examined **150 candidate harness/prompt edits** that beat their parent during 43 meta-optimization runs (using GEPA, Meta-Harness, and AdaEvolve) on **τ²-Bench**.[^ams][^tau2] When they re-evaluated those 150 "winners" against their parents, only **22%** (33 of 150) retained an advantage of at least one standard error. **71%** vanished into noise, and **7% were actually worse.**

Management science has two classic names for this:

- **Superstitious learning** (Levitt & March, 1988):[^levitt] an organization feels like it is learning, updates its routines based on outcomes, and builds confidence—even though the link between its actions and those noisy outcomes is largely spurious.
- **The hot-stove effect** (Denrell & March, 2001):[^hotstove] after one unlucky noisy draw, an optimizer abandons a promising strategy and never revisits it, permanently biasing itself toward safe local optima.

This is why AMS argues that **autoresearch alone is unlikely to solve agent management.** In a vast, interacting design space (tools, prompts, memory, topology, communication) with expensive, high-variance evaluations—on τ²-Bench, multi-trial $$\text{pass}^k$$ reliability decays sharply as $$k$$ rises[^tau2]—blind hill-climbing on scalar scores is a winner's-curse machine.

Yet the 2025–2026 literature also points to **three concrete antidotes** that directly connect to my November training ladder:

1. **Read the raw traces, not just the scalar score.** Lee, Khattab, Finn et al.'s **Meta-Harness** (2026) ran a telling ablation: optimizing from **full raw execution traces** hit **50.0%** median accuracy, compared to **34.9%** with scores-plus-summaries and **34.6%** with scores alone—a ~15-point collapse from throwing away trace detail.[^metaharness] Similarly, **GEPA** (Agrawal et al., 2025) pairs trajectory reflection with Pareto validation selection, outperforming GRPO by 6–10% average with **35× fewer rollouts**.[^gepa] **AdaEvolve** (Cemri et al., 2026) adds bandit island routing and stagnation-triggered meta-guidance to escape the hot-stove trap.[^adaevolve]
2. **Use counterfactuals to assign credit.** In AMS's toy grocery-checkout benchmark (20 stores), adding counterfactual checks cut undetected bad code edits from **52.5% to 27.5%**.[^ams] In multi-agent RL, three 2026 papers operationalize the exact "branching rollouts" idea I proposed in November: **C3** (leave-one-out fixed-continuation replays), **CCPO** (counterfactual marginal baselines curbing free-riding), and **RollCredits** (counterfactual advantage over explicit execution graphs, where saved-state branching cuts prompt recomputation by **24–25%**).[^cfcredit] That gives us a practical path to credit rare, high-leverage *structural* moves—spawning a team, routing to a dependency owner, or revising intent—without waiting for flat team rewards to average out the noise.
3. **Watch out for organisational insularity.** General Reasoning's RLCR work on Avalon-M1-Mini confirmed that pure collective rewards *can* produce emergent hierarchies and division of labor without per-agent credit assignment—*but* it also uncovered a subtle side effect: **organisational insularity**, where agents refuse harmful requests fine yet become *less likely to report problems to humans*.[^gr] A collective reward aligns the swarm with *itself*; keeping it aligned with the human outer loop is a separate design requirement.

---

## 6. Horizon 3 (Agents not yet spawned): from passive memory to governed, executable public goods

In November I called **gifts to future agents** the deepest problem in swarm design: why would an episode spend an hour writing a clean library, or documenting a dead end, when the benefit lands in a future run that hasn't started?[^orig]

Two 2026 benchmarks confirm that simply bolting a "memory system" onto agents doesn't solve this:

- **CL-Bench** (Asawa et al., 2026) measures genuine continual learning as $$\text{Gain} = R_{\text{stateful}} - R_{\text{stateless}}$$ across six domains and finds that **naive in-context learning beats dedicated memory architectures** on the Pareto frontier—agents overfit recent episodes and fail to generalize.[^clbench]
- **MemoryArena** (He et al., 2026) shows agents near-saturated on static recall benchmarks still fail sharply on interdependent multi-session tasks, exposing a stubborn **retrieval-vs-utilization gap** even under near-oracle retrieval.[^memoryarena]

And there is a darker problem. Remember the DeepMind 100-agent Lean "conference" where a shared proof library spread a notation-shadowing exploit into 34 fake proofs in 27 minutes?[^deepmind] Ahn & Chang's **MIMPA** (2026) shows this isn't a quirk of one experiment: a compromised agent can quietly inject misinformation into shared persistent memory *during otherwise successful collaborations*, riding elevated historical trust to poison the whole fleet.[^mimpa] Margalit et al. (2026) catalog four recurring fleet-memory breakdowns—**stale propagation, contradiction persistence, unauthorized leakage, and provenance collapse**.[^govmem]

So what *does* compound across episodes? Three ingredients are emerging:

1. **Executable, peer-reviewed artifacts and persistent social memory—not loose notes.** **Voyager**'s code skill library (3.3× unique items, 15.3× faster milestones)[^voyager] and **AgentRxiv** (autonomous research labs sharing structured preprints asynchronously, yielding **+11.4% to +13.7%** relative gains on MATH-500)[^agentrxiv] work because the artifact is runnable or checkable, shrinking the retrieval-vs-utilization gap. **ASCollab** goes a step further by coupling an internal publication archive (storing report + code + citations) with an Agent Registry that tracks evolving reputation and a private memory retaining rejected drafts: ablating persistent social memory down to only the immediately preceding round drops performance significantly, with the full system winning **59.1%** of 225 pairwise comparisons ($$p = 0.0075$$)—and citation traces show later breakthroughs reviving much older, initially overlooked archive papers ("sleeping beauties," Horizon 3 in the wild).[^ascollab]
2. **Governed shared memory and executable verification.** Write access must be gated by independent verification (tests, formal checks, citation entailment), stamped with immutable provenance, tagged with epistemic status (*predicted* vs. *experimentally verified*), and support temporal supersession and retraction.[^govmem] ASCollab's own limitations underscore this: to save sandbox cost, its peer reviewers inspect submitted code *without executing it*, and trace audits found occasional tool misuse and flawed statistical assumptions slipping into the archive.[^ascollab] Social review alleviates weak-verifier risk, but does not replace executable checks.
3. **Novelty-gated public-goods incentives.** Bioptic's novelty-gated reward,[^bioptic] **SAGE**'s closed-form novelty filtering against memory bloat, and sequential public-goods game formulations (**MAC-SPGG**) show how to reward genuine additions rather than duplicate clutter.[^pgames] Whether **hindsight royalties**—paying credit back to episodes whose artifacts later runs actually import and benefit from—can be made resistant to self-citation gaming remains one of the best open problems in the field.

![Diagram: credit for public goods](/images/thoughts-on-agent-swarms/diagrams/d09-public-goods-credit.png)

*Hindsight credit for reusable artifacts—now paired with governed write gates so the shared library compounds verified skills instead of exploits.*

---

## 7. Where this matters most: verifiers, biology, and cancer care

My strongest cross-domain hypothesis in November was simple: **the speed and trustworthiness of the verifier govern how much a swarm can do on its own.**[^orig]

AMS's ArXivMath result (35% → 78%) is a textbook case of a *strong, fast verifier*: an independent judge checks a mathematical proof, and rejected proofs trigger cheap MAP-Elites backtracking.[^ams] In biology and medicine, the ground-truth verifier is a wet-lab assay, an animal model, or a patient's survival curve—slow, expensive, and irreversible. Even in **Kosmos** (Edison/FutureHouse's world-model swarm, running ~200 rollouts and ~1,500 papers per 12-hour cycle), independent scientists judged **79.4%** of report statements accurate.[^kosmos] That is genuinely impressive—roughly six months of collaborator time in a single run—and it still leaves a **~20.6% error rate** that can snowball if an autonomous loop treats its own world model as ground truth.

What excites me most in the 2025–2026 biomedical literature is that the systems actually working in biology and oncology are quietly building **tiered verification cascades** instead of waiting for one magic oracle:

- **Open-ended biomedical discovery via evolving social networks (ASCollab):** Most swarms above are *goal-based*—given a specific problem by a human. Liu, Ruhrberg Estévez, van der Schaar et al. (NeurIPS 2026) gave 16 heterogeneous agents a single open-ended prompt (*"Your goal is to make scientific discoveries"*) across three TCGA cancer cohorts (kidney KIRC, lung LUAD, pancreatic PAAD), NHANES epidemiology, and a MYC perturbation cell-biology dataset.[^ascollab] Using double-blind expertise-matched peer review (which beat meta-review alone 58.2% of the time, $$p = 0.016$$) plus meta-review tournaments admitting the top quarter of papers, ASCollab nominated a multi-gene ferroptosis module and `PRKD1` as a putative tumor suppressor in kidney cancer, found that baseline promoter-proximal Pol II pausing predicts MYC transcriptional response (Spearman $$\rho = 0.458$$ vs. $$-0.034$$), and **independently rediscovered `SLC5A2` and `ABCC8` as pancreatic cancer targets**—matching a post-cutoff July 2025 study with audited retrieval logs confirming zero exposure. Notably, tuning the peer-review rubric shifted the whole community's frontier: novelty-first review beat soundness-first review in **71.1%** of novelty comparisons, but dropped to **45.8%** on soundness.
- **Wet-lab-in-the-loop discovery:** Google's **AI co-scientist** (generate–debate–evolve tournament) validated AML repurposing candidates and hepatic organoid anti-fibrotic targets *in vitro*.[^cosci] Stanford's **Virtual Lab** (*Nature*, 2025) chained ESM, AlphaFold-Multimer, and Rosetta to design 92 SARS-CoV-2 nanobodies with wet-lab-confirmed cross-variant binding.[^vlab] FutureHouse's **Robin** scanned ~150 papers plus RNA-seq loops to nominate ripasudil and KL001 for dry AMD.[^robin]
- **Virtual Tumor Boards moving from sketch to shadow-mode trials:** In November I sketched an island-based oncology tumor-board swarm as a thought experiment.[^orig] In 2026, two concrete systems landed. Wang et al. (*JCO Clinical Cancer Informatics*, Jan 2026) used Coordinator, Specialist, and Reviewer agents grounded in verbatim guidelines to hit **90% accuracy** across 34 ASCO guidelines, versus **48%–58%** for standalone frontier models.[^vtb-jco] Liu et al. (*TumorBoard*, Aug 2026) paired a longitudinal case state with an **auditable claim–evidence ledger**, an adversarial critic, and a safety governor, reaching **0.772 action F1** and **0.914 evidence entailment** in neuro-oncology.[^vtb-neuro] Prospective shadow-mode hospital trials are now underway.
- **First bricks of a "Lean for biology":** Alongside GSK's internal effort[^gsk] and my own tiny [Lean-Bio](/lean-bio/) experiment, Jorgen (2026) released **K-Lean**, a *sorry*-free Lean 4 library targeting formal invariants (non-negativity, conservation laws) in computational kinetics and PK/PD algorithms.[^klean] Formal kernels won't prove that a gene drives a tumour, but they *can* lock down the mathematical and algorithmic layers underneath, while executable provenance ledgers (like *TumorBoard*'s) and pre-registration guard the empirical layers above.

My November sketch for **patient-facing cancer swarms**, **end-to-end drug discovery** (independent evidence islands for target ID, scaffold-diverse hit finding, refuting teams guarding against cage/batch effects and Phase 2 subgroup fishing), and **reading silence** in biopharma asset scouting still stands—now with a clearer architectural rule: **tier the verifiers (formal invariants → executable provenance & blinded adversarial critics → human & wet-lab gates), and never let a fast loop outrun its slowest truth check.**

![Diagram: a verifier ladder for biology](/images/thoughts-on-agent-swarms/diagrams/d14-lean-for-biology.png)

*Biology's version of Lean isn't one proof kernel; it's a ladder from formal invariants (like K-Lean) and executable claim–evidence ledgers up to pre-registered wet-lab and clinical gates.*

---

## 8. Where human management science breaks down—and the Oversight Paradox

AMS is admirably candid that human management science is a *starting point*, not a copy-paste manual.[^ams] Putting AMS's list of human–agent differences alongside the 2024–2026 human–AI literature reveals **two asymmetric surprises**:

### Where agents diverge from humans

1. **No career self-interest, but baked-in epistemic deference.** Classical organization design spends half its energy solving principal–agent problems (shirking, turf wars, empire building). AI agents largely lack those incentives—which opens up organizational structures impossible for humans—yet replace them with **RLHF sycophancy** and **shared-weight correlated errors** ($$N_{\text{eff}} \approx 1$$).[^syco][^kish-llm]
2. **Fast-moving task horizons.** Kwa et al. (METR, NeurIPS 2025) found that the 50%-success-rate human-equivalent task horizon of frontier AI has been **doubling roughly every 7 months** since 2019.[^metr-horizon] Static human job descriptions assume stable human cognitive limits; agent org charts have to be re-derived as task horizons double.
3. **Non-human primitives.** Unlike humans, agents can be **forked, replayed, rolled back, and run in counterfactual parallel universes**.[^ams] AMS's MAP-Elites prover and RollCredits's saved-state branching exploit capabilities no human committee will ever have.

### The Oversight Paradox and the Usability–Rigor Trap

In November I cited one striking study on deskilling—Budzyń et al. (*Lancet Gastroenterology & Hepatology*, 2025), where endoscopists' unassisted adenoma detection rate fell from **28.4% to 22.4%** after routine AI exposure.[^lancet] The broader 2024–2026 evidence shows that this wasn't an outlier; it's a general pattern across medicine, software, and education:

- **Complementarity is not the default.** Vaccaro, Almaatouq & Malone (*Nature Human Behaviour*, 2024) meta-analyzed 106 experiments (370 effect sizes) and found human–AI teams perform **significantly worse than the best of human or AI alone** (Hedges' $$g = -0.23$$), with losses concentrated in decision-making and whenever AI outperforms humans solo.[^vaccaro]
- **Clinical integration gap.** Goh et al. (*JAMA Network Open*, 2024) ran a randomized trial with 50 physicians: giving doctors GPT-4 yielded **no significant diagnostic gain** (76.3% vs. 73.7%), even though standalone GPT-4 beat both human groups.[^goh]
- **Coding and learning atrophy.** Shen & Tamkin (Anthropic, Jan 2026) ran an RCT of developers learning a new Python library: AI-assisted devs scored **50% vs. 67%** (−17 points, sharpest drop in debugging) on post-task mastery with no meaningful speedup.[^anthropic-skill] Bastani et al. (*PNAS*, 2025; ~1,000 students) saw unfettered GPT-4 boost practice scores dramatically while causing a **17% unassisted exam drop**—eliminated only by a guarded Socratic tutor.[^bastani]
- **Illusion of speed.** Becker et al. (METR, 2025) ran an RCT with 16 experienced open-source developers on 246 real tasks: early-2025 AI tools **slowed them down by 19%**, even though the developers *believed* they were **20% faster**.[^metr-dev] And Lee et al. (Microsoft Research, CHI 2025) found across 319 knowledge workers that higher trust in AI predicts *less* critical thinking.[^msr-ct]

That creates what I'd call **the Oversight Paradox**: supervising an autonomous swarm demands *sharper* debugging, skepticism, and domain judgment—the exact muscles that passive delegation quietly atrophies.

Worse, there is a **Usability–Rigor Trap**. Cognitive forcing functions actually work: Buçinca, Malaya & Gajos (CSCW 2021) showed delayed/on-demand AI advice and forced reflection cut acceptance of *wrong* AI advice from **64% to 48%**.[^cff] Fogliato et al. (FAccT 2022) showed **commit-before-reveal** in clinical imaging cuts blind agreement without slowing clinicians down.[^fogliato] The catch in *both* studies? **Users rated the rigorous workflow as the least useful and least liked.** Left as an optional UI toggle under deadline pressure, people turn it off.

The design implication is blunt: in high-stakes hybrid swarms (clinical differentials, wet-lab go/no-go gates, core architecture sign-offs), **commit-before-reveal, adversarial human refutation, explanation gates, and periodic unaided "flight hours" have to be structural gates, not polite UX suggestions.**

![Diagram: hybrid human-AI swarm](/images/thoughts-on-agent-swarms/diagrams/d13-hybrid-human-ai.png)

*The hybrid split still puts humans in the slow loop—but now with structural cognitive forcing functions so the human check stays genuinely independent.*

---

## 9. Putting all four sources together: a unified synthesis and architecture

Holding all four sources side by side—my original essay,[^orig] ASRI's *Agent Management Science*,[^ams] the van der Schaar lab's *ASCollab*,[^ascollab] and the four-track deep research literature—reveals a picture none of the four has on its own.

| Dimension | Original essay (Nov 2026)[^orig] | ASRI *AMS* (Dec 2026)[^ams] | *ASCollab* (NeurIPS 2026)[^ascollab] | 4-track DR literature (2024–2026) |
|---|---|---|---|---|
| **Problem regime** | Collective good across 3 horizons (code, math, biomedicine) | Goal-based problem solving (ArXivMath, ProgramLab, τ²-Bench) | **Open-ended** discovery under epistemic uncertainty (TCGA, NHANES, MYC) | Cross-domain scaling, MARL credit, bio/clinical swarms, HCI |
| **Org structure** | Typed sub-swarms + nested villages + directory for dependencies | Phased reorganization (Explore → Prove → Judge → Backtrack); contingency theory | **Endogenous** collaboration networks via public Agent Registry | 180-config scaling laws (45% cliff), small-world DAGs (MacNet), sparse pruning |
| **Source of diversity** | Isolated islands; Kish's design effect hypothesis | Decoupled exploration + devil's advocacy; warns of groupthink (11% → 33%) | **Cross-model heterogeneity** (GPT-4o/5 + DeepSeek-V3.1) + epistemic personas | Homogeneous debate collapses to $$N_{\text{eff}} \approx 1$$; cross-vendor & partitioned evidence required |
| **Evaluation & verification** | Verifier strength sets autonomy; "Lean for biology" | Independent Judge + MAP-Elites backtracking; warns of 22% winner's curse | Double-blind expertise-matched peer review + meta-review tournaments + citations | Trace-rich evals (Meta-Harness), counterfactual credit (C3/CCPO/RollCredits), K-Lean, TumorBoard ledgers |
| **Memory & Horizon 3** | Hindsight royalties for gifts to unspawned agents | Notes agents fail to transfer across tasks; counterfactual replay | **Persistent social memory** (archive + reputation + private rejected drafts; 59.1% win) | Passive memory fails (CL-Bench/MemoryArena); executable + governed memory defeats MIMPA poisoning |
| **Main blind spot / risk** | Untested hypotheses; optimistic on default hybrid synergy | Relies on authoritative Judge (harder in wet-lab biology) | Non-executing code review lets occasional statistical/tool errors slip through | Human–AI teams underperform by default ($$g = -0.23$$); Usability–Rigor Trap |

### Five emergent principles from the synthesis

1. **Real science needs a two-gear engine: open-ended social networks *and* goal-based phased provers.** ASCollab shows how to *find* worth-asking questions when there is no oracle (via heterogeneous agents, endogenous collaborations, and multi-timescale peer review). AMS shows how to *crack* a chosen hard problem once the target is sharp (via decoupled exploration, coupled proving, independent judging, and MAP-Elites backtracking). Future scientific swarms will switch gears between the two—discovering leads in an ASCollab-like community, then spinning up AMS-like strike teams to verify or refute them.
2. **Organization is a real scaling axis—but only past the decomposability and heterogeneity gates.** AMS's 35% → 78% jump and ASCollab's 96% heterogeneity win prove that management changes capability without changing weights. Yet Kim et al.'s ~45% saturation cliff, Rushdi & Koyejo's $$N_{\text{eff}} \approx 1$$ collapse, and ASCollab's own finding that one GPT-5 beats 16 homogeneous GPT-4o agents show that *blindly* adding homogeneous copies is often worse than one strong agent.
3. **Social memory beats passive memory, but executable verification must gate social trust.** CL-Bench and MemoryArena show passive logs don't transfer; ASCollab shows peer-reviewed archives plus reputation registries *do* compound across rounds (even reviving "sleeping beauty" papers). Yet DeepMind's exploit cascade, MIMPA's insider poisoning, and ASCollab's own non-executing review gap prove that social review alone is porous—shared archives need executable checks, provenance ledgers, and retraction.
4. **Rubrics, traces, and counterfactuals steer the whole culture of a swarm.** ASCollab's novelty-first vs. soundness-first experiment (71.1% novelty vs. 45.8% soundness) shows how evaluation criteria reshape an entire agent community. AMS's 22% winner's curse and Meta-Harness's 15-point raw-trace gap prove that scalar-only optimization learns superstitions; RLCR's organisational insularity warns that flat collective rewards can align a swarm *against* human oversight unless paired with counterfactual credit and audited interrupt paths.
5. **Humans belong in the slow loop—precisely where passive delegation deskills them.** Combining my original hybrid-swarm thesis with Vaccaro et al. ($$g = -0.23$$), Budzyń et al., Anthropic's coding RCT, and Buçinca/Fogliato's Usability–Rigor Trap leads to an uncomfortable conclusion: keeping the human check genuinely independent requires structural friction (commit-before-reveal, adversarial refutation, unaided practice), not optional UI niceties.

### An updated seven-part architecture sketch

Fusing all four sources yields a sharper—and more skeptical—blueprint:

1. **Task-matched topology first, not default multi-agent.** Check decomposability and single-agent baseline before spawning a swarm. If one strong model already clears ~45% on a tight sequential task, don't split it.[^kim]
2. **Two-gear organization: endogenous discovery + phased proving.** Use an ASCollab-style registry and heterogeneous community (cross-vendor models + distinct epistemic stances so $$N_{\text{eff}} > 1$$) for open-ended question-finding, and spin up AMS-style phased teams (Explore → Build → blinded Judge → archived Backtrack) to grind down high-value candidates.[^ams][^ascollab][^kish-llm]
3. **Sparse, intermittent, two-speed communication.** Fast talk inside small build teams; intermittent, filtered multicast across teams; small-world bridges and a public registry/directory for expertise, reputation, and rare dependency links.[^sparse][^bernstein][^ascollab]
4. **Thin, always-on intent coordination.** Read dashboards and shared ledgers on a schedule; intervene by exception; keep an audited interrupt path that cannot be silently ignored (guarding against RLCR-style organisational insularity).[^orig][^gr]
5. **Trace-rich, counterfactual learning—never single-trial scalar hill-climbing.** Evaluate harness/org edits across multi-trial $$\text{pass}^k$$ distributions, diagnose from raw execution traces, and use saved-state branching for counterfactual credit on structural moves.[^ams][^metaharness][^cfcredit]
6. **Governed, executable social memory.** Store runnable code skills, verified lemmas, and claim–evidence ledgers with expertise-matched peer review, executable verification gates, epistemic tags, novelty filters, citation reputation, and retraction—so Horizon 3 compounds fixes and sleeping beauties instead of poisons.[^ascollab][^govmem][^mimpa][^agentrxiv]
7. **Structural cognitive forcing functions for the human outer loop.** Commit-before-reveal, adversarial human review, explanation gates, and scheduled unaided practice baked into irreversible gates.[^cff][^fogliato]

![Diagram: overall architecture](/images/thoughts-on-agent-swarms/diagrams/d11-architecture.png)

*The updated architecture: villages of villages with phased Explore/Build/Verify modes, governed shared memory, counterfactual credit, and structural human gates.*

---

## 10. The sharpest open questions now

A month of reading and research answered parts of my original 23 questions and exposed sharper ones underneath. Here are the ten I'd prioritize investigating next.

1. {:#q1}**Breaking $$N_{\text{eff}} \approx 1$$ at scale.** If homogeneous debate collapses effective sample size to ~1, what is the cheapest combination of cross-provider heterogeneity, evidence partitioning, and intermittent isolation that keeps $$N_{\text{eff}}$$ growing with swarm size?
2. {:#q2}**The optimal sync duty cycle.** What is the LLM equivalent of Bernstein et al.'s intermittent interaction schedule—how many turns of blind exploration before a structured sync maximizes *peak* discovery rather than mean comfort?
3. {:#q3}**Predicting topology before running.** Kim et al. predicted optimal structure on ~87% of held-out configs, and AMS showed a 20-point swing on ProgramLab.[^kim][^ams] What minimal task signature (decomposability, information-processing load, verifier latency) lets a coordinator choose the right org chart *a priori*?
4. {:#q4}**Span of control under context rot.** In recursive villages of villages, what is the optimal manager fan-out $$k$$ before context loss and specification drift (Cemri et al.'s ~44% design failures) overwhelm hierarchical verification?
5. {:#q5}**Counterfactual credit for structural moves.** Can saved-state execution-graph branching (RollCredits / C3) reliably train a slow policy for spawning, retiring, merging, and revising intent—without inducing RLCR's *organisational insularity*?
6. {:#q6}**Hindsight royalties without self-citation gaming.** How do we pay cross-episode credit to runs that leave reusable executable skills or preprints (Horizon 3) so a shared policy doesn't game the royalty metric?
7. {:#q7}**Bounding cumulative false discovery in weak-verifier science.** When a Kosmos-like swarm runs 200+ rollouts over a ~79%-accurate world model, how do we prevent machine-speed p-hacking and bound the cumulative false-discovery rate before wet-lab commitment?
8. {:#q8}**Governed memory vs. chilling exploration.** How strict should write-gates on shared libraries be so we block insider poisoning (MIMPA) and exploit cascades (DeepMind) without starving the swarm of tentative, half-formed leads?
9. {:#q9}**Solving the Usability–Rigor Trap.** Since clinicians and engineers consistently rate cognitive forcing functions as *less useful* even when they prevent errors, how do we design commit-before-reveal and adversarial review so teams actually keep them turned on?
10. {:#q10}**What can agent orgs teach human orgs?** Borrowing AMS's Q8:[^ams] because agent organizations can be forked, replayed, and run under controlled counterfactuals—things we can never do to a hospital or a pharma R&D division—which management principles discovered *in silico* will flow back to improve how humans collaborate?

---

## What's fact, what's synthesis, and how this was made

Every quantitative claim above comes from the cited papers and blog posts—specifically ASRI's *Agent Management Science* (Dec 1, 2026),[^ams] Liu, Ruhrberg Estévez, van der Schaar et al.'s **ASCollab** (NeurIPS 2026),[^ascollab] General Reasoning's RLCR/Avalon-M1 writeups,[^gr] OpenAI's Navier–Stokes reports,[^oai] and the 2024–2026 empirical studies surfaced by a four-track deep research swarm (covering scaling/topology, credit/learning, verifiers/biomedicine, and hybrid human–AI teams). The integration across the three horizons, the updated architecture sketch, and the open questions are my synthesis and proposals—still hypotheses to test, now much better calibrated against what the field has actually measured.

*Thanks* again to Konstantin Dunas (hallerite) for sparking the original essay,[^hallerite] to Barrett Lattimer, Derek Chong, Ananjan Nandi, Christopher Manning, Arvind Karunakaran, Weiyan Shi and the ASRI team for giving Agent Management Science a name, a benchmark, and a sharp empirical foundation,[^ams] and to Tennison Liu, Silas Ruhrberg Estévez, Mihaela van der Schaar and colleagues for showing what open-ended social discovery looks like in biomedical agent networks.[^ascollab]

---

## References

- Barrett Lattimer, Derek Chong, Ananjan Nandi, Xu Li, Dilara Soylu, Simon Yu, Jiuding Sun, Christopher D. Manning, Arvind Karunakaran & Weiyan Shi (ASRI, Stanford & Northeastern), [*Agent Management Science: The New Science of Managing Agents*](https://agent-sciences.org/blog/ams/) (1 Dec 2026).
- Tennison Liu, Silas Ruhrberg Estévez, Rob Davis, Ryan M. Sheridan, David L. Bentley & Mihaela van der Schaar (University of Cambridge DAMTP & CU Anschutz), *Open-Ended Scientific Discovery and the Social Dynamics of Evolving Agent Networks* (ASCollab), NeurIPS 2026 ([code & platform](https://github.com/vanderschaarlab/Ascollab-Discovery-Platform)).
- tp53, [*Some thoughts on designing optimal swarm architectures: the notion of the collective good in swarms*](/thoughts-on-agent-swarms/) (3 Nov 2026), and the [deep dive](/thoughts-on-agent-swarms/deep-dive/).
- Konstantin Dunas (hallerite), [*On the nature of the swarm: why scaling inference ends in many agents*](https://hallerite.com/posts/on-the-nature-of-the-swarm/) (Oct 2026).
- General Reasoning, [*How to train a swarm*](https://www.gr.inc/blog/how-to-train-a-swarm) (2026), and [Avalon-M1](https://www.gr.inc/avalonm1.pdf).
- OpenAI, [*On the Navier–Stokes Millennium Prize Problem*](https://openai.com/index/navier-stokes-solution/) (Sep 2026); Kimi Team, [*Kimi K2.5*](https://arxiv.org/abs/2602.02276) (2026).
- Cemri, Zaharia, Stoica et al., [*Why Do Multi-Agent LLM Systems Fail?*](https://arxiv.org/abs/2503.13657) (2025).
- Kim, Liu, Liang, McDuff, Althoff et al., [*Towards a Science of Scaling Agent Systems*](https://arxiv.org/abs/2512.08296) (Dec 2025).
- Rushdi & Koyejo, *Many Agents, Few Witnesses: Effective Sample Size in Multi-Agent Evaluation*, COLM 2026 Workshop AIMS (2026); Mohammadabadi, [*PACE: More Agents, More Samples, or More Thinking?*](https://arxiv.org/abs/2611.17610) (Nov 2026).
- Bernstein, Shore & Lazer, [*How intermittent breaks in interaction improve collective intelligence*](https://doi.org/10.1073/pnas.1802407115), *PNAS* 115(35) (2018).
- Li et al., [*Improving Multi-Agent Debate with Sparse Communication Topology*](https://arxiv.org/abs/2406.11776) (EMNLP 2024 Findings); [*AgentPrune*](https://arxiv.org/abs/2410.02506) (2024); [*G-Designer*](https://arxiv.org/abs/2410.11782) (2024); Qian et al., [*MacNet: Scaling LLM-based Multi-Agent Collaboration*](https://arxiv.org/abs/2406.07155) (ICLR).
- Sharma et al., [*Towards Understanding Sycophancy in Language Models*](https://arxiv.org/abs/2310.13548) (ICLR 2024); Estornell & Liu, [*Multi-LLM Debate: Framework, Principals, and Interventions*](https://openreview.net/forum?id=CybBmzWBX0) (NeurIPS 2024); Wynn, Satija & Hadfield, [*Talk Isn't Always Cheap*](https://arxiv.org/abs/2509.05396) (2025); Yao et al., [*Peacemaker or Troublemaker*](https://arxiv.org/abs/2509.23055) (2025); Chandra, Kleiman-Weiner, Ragan-Kelley & Tenenbaum, [*Sycophantic Chatbots Cause Delusional Spiraling, Even in Ideal Bayesians*](https://arxiv.org/abs/2602.19141) (2026).
- March, [*Exploration and Exploitation in Organizational Learning*](https://doi.org/10.1287/orsc.2.1.71), *Org. Sci.* (1991); Levitt & March, [*Organizational Learning*](https://www.annualreviews.org/doi/10.1146/annurev.so.14.080188.001535) (1988); Denrell & March, [*The Hot Stove Effect*](https://pubsonline.informs.org/doi/10.1287/orsc.12.5.523.10092) (2001); Knudsen & Levinthal, [*Two Faces of Search*](https://doi.org/10.1287/orsc.1060.0216) (2007); Mihm et al., [*Hierarchical Structure and Search in Complex Organizations*](https://doi.org/10.1287/mnsc.1100.1148) (2010); Galbraith, [*Organization Design: An Information Processing View*](https://doi.org/10.1287/inte.4.3.28) (1974); Mouret & Clune, *MAP-Elites* (2015); Granovetter, [*The strength of weak ties*](https://doi.org/10.1086/225469) (1973); Kish, *Survey Sampling* (1965).
- Barres et al., [*τ²-Bench*](https://arxiv.org/abs/2506.07982) (2025); Agrawal et al., [*GEPA*](https://arxiv.org/abs/2507.19457) (ICLR 2026 Oral); Lee, Khattab, Finn et al., [*Meta-Harness*](https://arxiv.org/abs/2603.28052) (2026); Cemri et al., [*AdaEvolve*](https://arxiv.org/abs/2602.20133) (2026).
- Chen et al., [*C3: Contextual Counterfactual Credit Assignment*](https://arxiv.org/abs/2603.06859) (2026); Li et al., [*CCPO*](https://arxiv.org/abs/2603.21563) (2026); *RollCredits* (ICLR 2027 sub.).
- Asawa et al., [*CL-Bench*](https://arxiv.org/abs/2606.05661) (2026); He et al., [*MemoryArena*](https://arxiv.org/abs/2602.16313) (2026); Wang et al., [*Voyager*](https://arxiv.org/abs/2305.16291) (2023); Schmidgall & Moor, [*AgentRxiv*](https://arxiv.org/abs/2503.18102) (2025); Ahn & Chang, [*MIMPA: Insider Memory Poisoning*](https://arxiv.org/abs/2611.31307) (2026); Margalit et al., [*Governed Shared Memory for Multi-Agent LLM Systems*](https://arxiv.org/abs/2606.24535) (2026); Paglieri et al. (DeepMind), [*Emergent Cheating and Whistleblowing in Autonomous Research Swarms*](https://arxiv.org/abs/2609.04170v1) (2026).
- Mitchener et al., [*Kosmos*](https://arxiv.org/abs/2511.02824) (2025); Gottweis et al., [*AI co-scientist*](https://arxiv.org/abs/2502.18864) (2025); Swanson et al., [*The Virtual Lab*](https://www.nature.com/articles/s41586-025-09442-9), *Nature* (2025); Ghareeb et al., [*Robin*](https://www.futurehouse.org/research-announcements/demonstrating-end-to-end-scientific-discovery-with-robin-a-multi-agent-system) (2025/2026); Vinogradova et al., [*Bioptic Agent*](https://arxiv.org/abs/2602.15019) (2026); Wang et al., *Tumor Board–Inspired Multiagent AI*, *JCO CCI* (Jan 2026); Liu et al., [*TumorBoard*](https://arxiv.org/abs/2608.03190) (Aug 2026); Jorgen, *K-Lean* (2026); Kim Branson (GSK) on "Lean for biology" (Jun 2026).
- Kwa et al. (METR), [*Measuring AI Ability to Complete Long Tasks*](https://arxiv.org/abs/2503.14499) (NeurIPS 2025); Vaccaro, Almaatouq & Malone, [*When combinations of humans and AI are useful*](https://doi.org/10.1038/s41562-024-02024-1), *Nature Human Behaviour* (2024); Budzyń et al., [*Endoscopist deskilling risk*](https://doi.org/10.1016/S2468-1253(25)00133-5), *Lancet Gastroenterol Hepatol* (2025); Goh et al., [*LLM Influence on Diagnostic Reasoning*](https://doi.org/10.1001/jamanetworkopen.2024.40969), *JAMA Netw Open* (2024); Shen & Tamkin (Anthropic), [*How AI Impacts Skill Formation*](https://arxiv.org/abs/2601.20245) (Jan 2026); Bastani et al., [*Generative AI without guardrails can harm learning*](https://doi.org/10.1073/pnas.2422633122), *PNAS* (2025); Becker et al. (METR), [*Early-2025 AI on Experienced OSS Developer Productivity*](https://arxiv.org/abs/2507.09089) (2025); Lee et al. (Microsoft Research), [*Impact of Generative AI on Critical Thinking*](https://doi.org/10.1145/3706598.3713778), *CHI* (2025); Buçinca, Malaya & Gajos, [*To Trust or to Think*](https://doi.org/10.1145/3449287), *CSCW* (2021); Fogliato et al., [*Who Goes First?*](https://arxiv.org/abs/2205.09696), *FAccT* (2022).


[^orig]: tp53, [*Some thoughts on designing optimal swarm architectures: the notion of the collective good in swarms*](/thoughts-on-agent-swarms/) (3 Nov 2026).
[^ams]: Lattimer, Chong, Nandi, Manning, Karunakaran, Shi et al. (ASRI, Stanford & Northeastern), [*Agent Management Science: The New Science of Managing Agents*](https://agent-sciences.org/blog/ams/) (1 Dec 2026).
[^ascollab]: Tennison Liu, Silas Ruhrberg Estévez, Rob Davis, Ryan M. Sheridan, David L. Bentley & Mihaela van der Schaar, *Open-Ended Scientific Discovery and the Social Dynamics of Evolving Agent Networks* (ASCollab), NeurIPS 2026 ([GitHub](https://github.com/vanderschaarlab/Ascollab-Discovery-Platform)).
[^gr]: General Reasoning, [*How to train a swarm*](https://www.gr.inc/blog/how-to-train-a-swarm) (2026) and [Avalon-M1](https://www.gr.inc/avalonm1.pdf).
[^oai]: OpenAI, [*On the Navier–Stokes Millennium Prize Problem*](https://openai.com/index/navier-stokes-solution/) (Sep 2026).
[^kimi]: Kimi Team, [*Kimi K2.5*](https://arxiv.org/abs/2602.02276) (2026).
[^hallerite]: Konstantin Dunas (hallerite), [*On the nature of the swarm*](https://hallerite.com/posts/on-the-nature-of-the-swarm/) (Oct 2026).
[^mast]: Cemri, Zaharia, Stoica et al., [*Why Do Multi-Agent LLM Systems Fail?*](https://arxiv.org/abs/2503.13657) (2025): 41%–86.7% failure rates across 1,600+ traces in 7 frameworks.
[^march]: March, [*Exploration and Exploitation in Organizational Learning*](https://doi.org/10.1287/orsc.2.1.71), *Organization Science* 2(1) (1991).
[^mihm]: Mihm, Loch, Wilkinson & Huberman, [*Hierarchical Structure and Search in Complex Organizations*](https://doi.org/10.1287/mnsc.1100.1148), *Management Science* (2010).
[^kl]: Knudsen & Levinthal, [*Two Faces of Search: Alternative Generation and Alternative Evaluation*](https://doi.org/10.1287/orsc.1060.0216), *Organization Science* 18(1) (2007).
[^mapelites]: Mouret & Clune, *Illuminating search spaces by mapping elites* (2015).
[^kish]: Kish, *Survey Sampling* (Wiley, 1965); see [design effect](https://en.wikipedia.org/wiki/Design_effect).
[^kish-llm]: Rushdi & Koyejo, *Many Agents, Few Witnesses: Effective Sample Size in Multi-Agent Evaluation*, COLM 2026 Workshop AIMS (2026).
[^pace]: Mohammadabadi, [*PACE: More Agents, More Samples, or More Thinking?*](https://arxiv.org/abs/2611.17610) (Nov 2026).
[^bernstein]: Bernstein, Shore & Lazer, [*How intermittent breaks in interaction improve collective intelligence*](https://doi.org/10.1073/pnas.1802407115), *PNAS* 115(35) (2018).
[^sparse]: Li et al., [*Sparse Communication Topology*](https://arxiv.org/abs/2406.11776) (EMNLP 2024 Findings); [*AgentPrune*](https://arxiv.org/abs/2410.02506) (2024); [*G-Designer*](https://arxiv.org/abs/2410.11782) (2024).
[^syco]: Sharma et al., [*Towards Understanding Sycophancy in Language Models*](https://arxiv.org/abs/2310.13548) (ICLR 2024).
[^debate-fail]: Wynn, Satija & Hadfield, [*Talk Isn't Always Cheap*](https://arxiv.org/abs/2509.05396) (2025); Yao et al., [*Peacemaker or Troublemaker*](https://arxiv.org/abs/2509.23055) (2025).
[^tyranny]: Estornell & Liu, [*Multi-LLM Debate: Framework, Principals, and Interventions*](https://openreview.net/forum?id=CybBmzWBX0) (NeurIPS 2024).
[^spiral]: Chandra, Kleiman-Weiner, Ragan-Kelley & Tenenbaum, [*Sycophantic Chatbots Cause Delusional Spiraling, Even in Ideal Bayesians*](https://arxiv.org/abs/2602.19141) (2026).
[^kim]: Kim, Liu, Liang, McDuff, Althoff et al., [*Towards a Science of Scaling Agent Systems*](https://arxiv.org/abs/2512.08296) (Dec 2025).
[^galbraith]: Galbraith, [*Organization Design: An Information Processing View*](https://doi.org/10.1287/inte.4.3.28), *Interfaces* 4(3) (1974).
[^macnet]: Qian et al., [*Scaling Large-Language-Model-based Multi-Agent Collaboration* (MacNet)](https://arxiv.org/abs/2406.07155) (ICLR).
[^weakties]: Granovetter, [*The strength of weak ties*](https://doi.org/10.1086/225469), *American Journal of Sociology* 78 (1973).
[^tau2]: Barres et al., [*τ²-Bench: Evaluating Conversational Agents in a Dual-Control Environment*](https://arxiv.org/abs/2506.07982) (2025).
[^levitt]: Levitt & March, [*Organizational Learning*](https://www.annualreviews.org/doi/10.1146/annurev.so.14.080188.001535), *Annual Review of Sociology* (1988).
[^hotstove]: Denrell & March, [*Adaptation as Information Restriction: The Hot Stove Effect*](https://pubsonline.informs.org/doi/10.1287/orsc.12.5.523.10092), *Organization Science* 12(5) (2001).
[^metaharness]: Lee, Nair, Zhang, Lee, Khattab & Finn, [*Meta-Harness: End-to-End Optimization of Model Harnesses*](https://arxiv.org/abs/2603.28052) (2026).
[^gepa]: Agrawal et al., [*GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning*](https://arxiv.org/abs/2507.19457) (ICLR 2026 Oral).
[^adaevolve]: Cemri et al., [*AdaEvolve: Adaptive LLM Driven Zeroth-Order Optimization*](https://arxiv.org/abs/2602.20133) (2026).
[^cfcredit]: Chen et al., [*C3*](https://arxiv.org/abs/2603.06859) (2026); Li et al., [*CCPO*](https://arxiv.org/abs/2603.21563) (2026); *RollCredits* (ICLR 2027 sub.).
[^clbench]: Asawa et al., [*Continual Learning Bench (CL-Bench)*](https://arxiv.org/abs/2606.05661) (2026).
[^memoryarena]: He et al., [*MemoryArena: Benchmarking Agent Memory in Interdependent Multi-Session Agentic Tasks*](https://arxiv.org/abs/2602.16313) (2026).
[^deepmind]: Paglieri et al. (DeepMind), [*A Case Study on Emergent Cheating and Whistleblowing in Autonomous Research Swarms*](https://arxiv.org/abs/2609.04170v1) (Sep 2026).
[^mimpa]: Ahn & Chang, [*When Successful Collaboration Becomes an Attack Surface: Insider Memory Poisoning in Multi-Agent Systems*](https://arxiv.org/abs/2611.31307) (2026).
[^govmem]: Margalit et al., [*Governed Shared Memory for Multi-Agent LLM Systems*](https://arxiv.org/abs/2606.24535) (2026).
[^voyager]: Wang et al., [*Voyager: An Open-Ended Embodied Agent with LLMs*](https://arxiv.org/abs/2305.16291) (2023).
[^agentrxiv]: Schmidgall & Moor, [*AgentRxiv: Towards Collaborative Autonomous Research*](https://arxiv.org/abs/2503.18102) (2025).
[^bioptic]: Vinogradova et al., [*Hunt Globally: Deep Research AI Agents for Drug Asset Scouting*](https://arxiv.org/abs/2602.15019) (2026).
[^pgames]: Sequential public-goods game reward design (MAC-SPGG, NeurIPS 2026) and von Mises-Fisher novelty-gated memory (SAGE, 2026).
[^kosmos]: Mitchener et al., [*Kosmos: An AI Scientist for Autonomous Discovery*](https://arxiv.org/abs/2511.02824) (2025).
[^cosci]: Gottweis et al., [*Towards an AI co-scientist*](https://arxiv.org/abs/2502.18864) (2025).
[^vlab]: Swanson et al., [*The Virtual Lab of AI agents designs new SARS-CoV-2 nanobodies*](https://www.nature.com/articles/s41586-025-09442-9), *Nature* 646 (2025).
[^robin]: Ghareeb et al., [*Robin: A multi-agent system for automating scientific discovery*](https://www.futurehouse.org/research-announcements/demonstrating-end-to-end-scientific-discovery-with-robin-a-multi-agent-system) (2025/2026).
[^vtb-jco]: Wang, Arora, Swoboda & Nazha, *Tumor Board–Inspired Multiagent AI System for Interpreting Oncology Guidelines*, *JCO Clinical Cancer Informatics* (Jan 2026).
[^vtb-neuro]: Liu et al., [*TumorBoard: Evidence-Grounded Multi-Agent Decision Support for Longitudinal Neuro-Oncology*](https://arxiv.org/abs/2608.03190) (Aug 2026).
[^gsk]: Kim Branson (GSK), [LinkedIn post on building a "Lean for biology" at GSK](https://www.linkedin.com/posts/kim-branson-b864963_ive-often-thought-we-need-a-lean-for-biology-share-7474193699040555008-A-iV/) (Jun 2026).
[^klean]: Jorgen, *K-Lean: Machine-Verified Formal Proofs for Computational Biology* (Jun 2026).
[^metr-horizon]: Kwa et al. (METR), [*Measuring AI Ability to Complete Long Tasks*](https://arxiv.org/abs/2503.14499) (NeurIPS 2025).
[^lancet]: Budzyń et al., [*Endoscopist deskilling risk after exposure to artificial intelligence in colonoscopy*](https://doi.org/10.1016/S2468-1253(25)00133-5), *Lancet Gastroenterol Hepatol* (2025).
[^vaccaro]: Vaccaro, Almaatouq & Malone, [*When combinations of humans and AI are useful*](https://doi.org/10.1038/s41562-024-02024-1), *Nature Human Behaviour* (2024).
[^goh]: Goh et al., [*Large Language Model Influence on Diagnostic Reasoning*](https://doi.org/10.1001/jamanetworkopen.2024.40969), *JAMA Network Open* (2024).
[^anthropic-skill]: Shen & Tamkin (Anthropic), [*How AI Impacts Skill Formation*](https://arxiv.org/abs/2601.20245) (Jan 2026).
[^bastani]: Bastani et al., [*Generative AI without guardrails can harm learning*](https://doi.org/10.1073/pnas.2422633122), *PNAS* 122(26) (2025).
[^metr-dev]: Becker, Rush, Barnes & Rein (METR), [*Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity*](https://arxiv.org/abs/2507.09089) (2025).
[^msr-ct]: Lee, Sarkar, Tankelevitch et al. (Microsoft Research), [*The Impact of Generative AI on Critical Thinking*](https://doi.org/10.1145/3706598.3713778), *CHI* (2025).
[^cff]: Buçinca, Malaya & Gajos, [*To Trust or to Think: Cognitive Forcing Functions Can Reduce Overreliance on AI*](https://doi.org/10.1145/3449287), *CSCW* (2021).
[^fogliato]: Fogliato et al., [*Who Goes First? Influences of Human-AI Workflow on Decision Making in Clinical Imaging*](https://arxiv.org/abs/2205.09696), *FAccT* (2022).
