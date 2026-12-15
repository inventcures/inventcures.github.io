"""Generate 6 publication-grade, Saloni-Dattani-style figures for the Venetoclax Gemini essay.
Run with: $HOME/showmethecode/peds-cancer-frm/video/mamba_env/bin/python draw_gemini.py
"""
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch

OUT = Path(__file__).resolve().parent

# Editorial palette (colorblind-safe, high-contrast on white)
INK = "#102436"
MUTED = "#4E6274"
RULE = "#D5DFE4"
BG_SOFT = "#F6F8FA"
TEAL = "#006D68"      # Venetoclax / BCL-2 / Favorable
TEAL_LT = "#DDF0EE"
PLUM = "#6B4C9A"      # Control / BCL-xL / Comparator
PLUM_LT = "#EDE7F6"
AMBER = "#C44D1B"     # Alert / Toxicity / TP53 / Threshold
AMBER_LT = "#FBEAE2"
BLUE = "#2463A6"      # Policy / Secondary / Revumenib
BLUE_LT = "#E3EEF9"
GRAY_BAR = "#94A3B8"

plt.rcParams.update({
    "font.family": "sans-serif",
    "font.sans-serif": ["Lato", "DejaVu Sans"],
    "axes.edgecolor": RULE,
    "axes.linewidth": 0.9,
    "text.color": INK,
    "xtick.color": MUTED,
    "ytick.color": MUTED,
    "figure.facecolor": "white",
    "axes.facecolor": "white",
})


def add_header_footer(fig, kicker, title, subtitle, source, title_y=0.925, sub_y=0.878):
    fig.text(0.04, 0.962, kicker.upper(), fontsize=9.5, fontweight="bold", color=TEAL, va="top")
    fig.text(0.04, title_y, title, fontsize=17.5, fontweight="bold", color=INK, va="top")
    fig.text(0.04, sub_y, subtitle, fontsize=10.5, color=MUTED, va="top")
    line_top = plt.Line2D([0.04, 0.96], [sub_y - 0.042, sub_y - 0.042], color=RULE, lw=1.0, transform=fig.transFigure)
    line_bot = plt.Line2D([0.04, 0.96], [0.068, 0.068], color=RULE, lw=0.9, transform=fig.transFigure)
    fig.add_artist(line_top)
    fig.add_artist(line_bot)
    fig.text(0.04, 0.036, source, fontsize=8.5, color=MUTED, va="center")


# =============================================================================
# FIGURE 1: 42-Year Timeline (1984 -> 2026)
# =============================================================================
def fig1_timeline():
    fig = plt.figure(figsize=(12, 6.8), dpi=220)
    add_header_footer(
        fig,
        "VENETOCLAX  /  CHRONOLOGY (1984–2026)",
        "32 years from gene to clinic — and a decade more without a paediatric label",
        "Key scientific, clinical, and regulatory milestones from BCL-2 cloning to 2026. Dots mark events; shaded bands mark major phases.",
        "Sources: Tsujimoto 1984; Vaux 1988; Shuker 1996; Oltersdorf 2005; Mason 2007; Souers 2013; Roberts 2016; FDA/EMA/TGA labels (2016–2026)."
    )
    ax = fig.add_axes([0.04, 0.11, 0.92, 0.70])
    ax.set_xlim(1982, 2028)
    ax.set_ylim(-1.35, 1.45)
    ax.axis("off")

    # Phase bands
    phases = [
        (1984, 1996, "#F1F5F9", "Basic Biology\n(12 yrs)"),
        (1996, 2013, TEAL_LT, "Chemistry & Valley of Death\n(17 yrs)"),
        (2013, 2020.8, BLUE_LT, "Clinical Proof & 5 BTDs\n(7 yrs)"),
        (2020.8, 2026.9, AMBER_LT, "Adult Expansion,\nNo Paediatric Label"),
    ]
    for x0, x1, col, label in phases:
        ax.add_patch(FancyBboxPatch((x0, -1.25), x1 - x0, 2.52, boxstyle="round,pad=0.02,rounding_size=0.15",
                                    facecolor=col, edgecolor="none", alpha=0.55, zorder=0))
        ax.text((x0 + x1) / 2, 1.15, label, ha="center", va="center", fontsize=8.8, fontweight="bold", color=MUTED)

    # Main axis line
    ax.plot([1984, 2026.5], [0, 0], color=INK, lw=2.4, zorder=2)
    for yr in [1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025]:
        ax.plot([yr, yr], [-0.05, 0.05], color=INK, lw=1.2, zorder=2)
        ax.text(yr, -0.14, str(yr), ha="center", va="top", fontsize=8.5, color=MUTED, fontweight="bold")

    # Milestones: (year, y_offset, title, detail, color)
    events = [
        (1984, 0.58, "1984", "BCL-2 cloned\nat t(14;18)", INK),
        (1988, -0.58, "1988", "WEHI proves BCL-2\nblocks apoptosis", INK),
        (1996, 0.58, "1996", "Fesik invents\nSAR by NMR", TEAL),
        (2005, -0.55, "2005", "ABT-737\n(IV only, 813 Da)", TEAL),
        (2007, 0.58, "2007", "WEHI platelet\nBCL-xL clock", AMBER),
        (2008.2, -1.05, "2008", "Navitoclax\n(oral, 975 Da)", PLUM),
        (2012.9, -0.55, "Dec 2012", "FDA TLS hold;\n5-wk ramp-up", AMBER),
        (2013.2, 0.96, "2013", "ABT-199 paper\n(>4,800× selective)", TEAL),
        (2016.3, 0.42, "Apr 2016", "1st FDA approval\n(del17p CLL)", BLUE),
        (2018.9, -0.68, "Nov 2018", "FDA accel. AML\n(AZA/DEC/LDAC)", BLUE),
        (2020.6, 0.92, "Aug–Oct 2020", "RACE Act (non-retro)\n& Full FDA AML", AMBER),
        (2025.0, -0.68, "2025", "VERONA HR-MDS\nmisses OS (6th BTD)", PLUM),
        (2026.4, 0.46, "May 2026", "All-oral DEC-C+VEN;\nStill NO child label", AMBER),
    ]

    for yr, yoff, head, body, col in events:
        ax.plot([yr, yr], [0, yoff * 0.72], color=col, lw=1.2, ls="-", zorder=3)
        ax.scatter([yr], [0], s=55, color=col, edgecolor="white", linewidth=1.3, zorder=4)
        va = "bottom" if yoff > 0 else "top"
        y_text = yoff * 0.75
        ax.text(yr, y_text, f"{head}\n{body}", ha="center", va=va, fontsize=7.9,
                color=INK, fontweight="medium", linespacing=1.18,
                bbox=dict(boxstyle="round,pad=0.25", facecolor="white", edgecolor=col, lw=0.9, alpha=0.96),
                zorder=5)

    fig.savefig(OUT / "01_timeline.png", dpi=220)
    plt.close(fig)


# =============================================================================
# FIGURE 2: >4,800-Fold Selectivity (Log Ki) + Asp103 vs Glu96 P4 Pocket
# =============================================================================
def fig2_selectivity():
    fig = plt.figure(figsize=(12, 6.6), dpi=220)
    add_header_footer(
        fig,
        "STRUCTURAL BIOLOGY & MEDICINAL CHEMISTRY  /  ABT-737 → NAVITOCLAX → VENETOCLAX",
        "A 4,800-fold engineering leap: one extra carbon unlocked platelet-sparing precision",
        "Left: Binding affinity (Ki, log scale; lower = tighter binding). Right: How the Trp30 crystal artifact exposed Asp103 vs Glu96 in the P4 pocket.",
        "Sources: Oltersdorf et al., Nature 2005; Tse et al., Cancer Res 2008; Souers et al., Nat Med 2013 (Table 1; doi:10.1038/nm.3048); PDB 4LVT/4MAN."
    )

    # Left panel: Log Ki dot plot
    ax = fig.add_axes([0.09, 0.17, 0.49, 0.60])
    targets = ["BCL-2\n(Cancer target)", "BCL-xL\n(Platelet clock)", "BCL-w", "MCL-1\n(AML escape)"]
    y_pos = np.arange(len(targets))[::-1]

    # Ki values (nM) from Souers 2013 / Oltersdorf 2005
    # ABT-737: <=1, <=1, <=1, >1000
    # Navitoclax (Souers 2013): 0.044, 0.055, 7 (range 7-21), >444
    # Venetoclax (Souers 2013): <0.010, 48, 245, >444
    nav_ki = [0.044, 0.055, 12.0, 550.0]
    ven_ki = [0.010, 48.0, 245.0, 550.0]
    abt_ki = [1.0, 1.0, 1.0, 1000.0]

    # Shaded platelet danger zone (sub-nM BCL-xL binding)
    ax.axvspan(0.004, 1.5, color=AMBER_LT, alpha=0.35, zorder=0)
    ax.text(0.006, 3.42, "High-affinity zone (<1 nM)\nHitting BCL-xL here destroys platelets",
            fontsize=8.2, color=AMBER, fontweight="bold", va="top")

    # Grid & spines
    ax.set_xscale("log")
    ax.set_xlim(0.004, 2500)
    ax.set_ylim(-0.55, 3.65)
    ax.grid(axis="x", color=RULE, lw=0.8, zorder=1)
    for sp in ["top", "right"]:
        ax.spines[sp].set_visible(False)

    # Connect Navitoclax -> Venetoclax on BCL-xL to highlight the 4,800x shift
    ax.annotate("", xy=(42, 2.0), xytext=(0.065, 2.0),
                arrowprops=dict(arrowstyle="->", color=TEAL, lw=2.2), zorder=3)
    ax.text(3.2, 2.24, "870× weaker on BCL-xL\n(>4,800× BCL-2:BCL-xL window)",
            ha="center", va="bottom", fontsize=8.3, fontweight="bold", color=TEAL)

    # Plot series
    ax.scatter(abt_ki, y_pos + 0.14, s=75, color=GRAY_BAR, marker="s", label="ABT-737 (IV only, 813 Da)", zorder=4)
    ax.scatter(nav_ki, y_pos, s=95, color=PLUM, marker="o", label="Navitoclax / ABT-263 (Oral, 975 Da)", zorder=5)
    ax.scatter(ven_ki, y_pos - 0.14, s=110, color=TEAL, marker="D", label="Venetoclax / ABT-199 (Oral, 868 Da)", zorder=6)

    # Direct labels for key points
    ax.text(0.010, 3 - 0.34, "<0.01 nM", ha="center", va="top", fontsize=8.3, fontweight="bold", color=TEAL)
    ax.text(0.044, 3 + 0.02, "0.044", ha="left", va="bottom", fontsize=7.8, color=PLUM)
    ax.text(0.055, 2 + 0.08, "0.055 nM", ha="left", va="bottom", fontsize=8.0, fontweight="bold", color=PLUM)
    ax.text(48.0, 2 - 0.34, "48 nM", ha="center", va="top", fontsize=8.3, fontweight="bold", color=TEAL)
    ax.text(245.0, 1 - 0.32, "245 nM", ha="center", va="top", fontsize=7.8, color=TEAL)
    ax.text(550.0, 0 - 0.32, ">444 nM (inactive)", ha="center", va="top", fontsize=7.8, color=MUTED)

    ax.set_yticks(y_pos)
    ax.set_yticklabels(targets, fontsize=9.5, fontweight="bold", color=INK)
    ax.set_xlabel("Inhibition constant Ki (nM, logarithmic scale)  ←  Tighter binding", fontsize=9.5, fontweight="bold", color=INK, labelpad=8)
    ax.set_xticks([0.01, 0.1, 1, 10, 100, 1000])
    ax.set_xticklabels(["0.01", "0.1", "1", "10", "100", "1,000"])
    ax.legend(loc="lower left", frameon=True, facecolor="white", edgecolor=RULE, fontsize=8.2)

    # Right panel: Structural schematic of P4 pocket (Asp103 vs Glu96)
    ax2 = fig.add_axes([0.62, 0.14, 0.34, 0.65])
    ax2.set_xlim(0, 10)
    ax2.set_ylim(0, 10)
    ax2.axis("off")

    ax2.add_patch(FancyBboxPatch((0.2, 0.3), 9.6, 9.4, boxstyle="round,pad=0.1,rounding_size=0.3",
                                 facecolor=BG_SOFT, edgecolor=RULE, lw=1.0))
    ax2.text(5.0, 9.15, "The P4 Pocket Selectivity Switch", ha="center", va="center",
             fontsize=11.5, fontweight="bold", color=INK)
    ax2.text(5.0, 8.55, "Inspired by a neighbouring Trp30 in the crystal", ha="center", va="center",
             fontsize=8.8, color=MUTED)

    # Top box: BCL-2 (Asp103) -> productive H-bond
    ax2.add_patch(FancyBboxPatch((0.6, 4.9), 8.8, 3.1, boxstyle="round,pad=0.1,rounding_size=0.25",
                                 facecolor="white", edgecolor=TEAL, lw=1.4))
    ax2.text(1.0, 7.55, "BCL-2  (Asp103)", fontsize=10, fontweight="bold", color=TEAL)
    ax2.text(8.9, 7.55, "Ki < 0.01 nM", fontsize=9, fontweight="bold", color=TEAL, ha="right")
    # Backbone -> CH2 -> COO- ... H-N (7-azaindole)
    ax2.plot([1.0, 2.3], [6.2, 6.2], color=INK, lw=2.2)
    ax2.add_patch(patches.Circle((2.6, 6.2), 0.42, facecolor=TEAL, edgecolor="white", lw=1.2))
    ax2.text(2.6, 6.2, "CH₂", ha="center", va="center", fontsize=7.5, color="white", fontweight="bold")
    ax2.plot([3.02, 3.7], [6.2, 6.2], color=INK, lw=2.2)
    ax2.text(4.35, 6.2, "COO⁻", ha="center", va="center", fontsize=9, fontweight="bold", color=INK)
    # Dashed H-bond
    ax2.plot([5.1, 6.1], [6.2, 6.2], color=TEAL, lw=2.0, ls=":")
    ax2.text(5.6, 6.65, "H-bond", ha="center", va="center", fontsize=7.5, fontweight="bold", color=TEAL)
    ax2.add_patch(FancyBboxPatch((6.2, 5.65), 2.8, 1.1, boxstyle="round,pad=0.05,rounding_size=0.2",
                                 facecolor=TEAL_LT, edgecolor=TEAL, lw=1.2))
    ax2.text(7.6, 6.2, "7-Azaindole\n(Venetoclax)", ha="center", va="center", fontsize=7.8, fontweight="bold", color=TEAL)
    ax2.text(5.0, 5.2, "Tight electrostatic & H-bond fit in P4 pocket", ha="center", va="center", fontsize=8.0, color=MUTED)

    # Bottom box: BCL-xL (Glu96) -> 1 extra carbon -> clash
    ax2.add_patch(FancyBboxPatch((0.6, 1.1), 8.8, 3.2, boxstyle="round,pad=0.1,rounding_size=0.25",
                                 facecolor="white", edgecolor=PLUM, lw=1.4))
    ax2.text(1.0, 3.85, "BCL-xL  (Glu96)", fontsize=10, fontweight="bold", color=PLUM)
    ax2.text(8.9, 3.85, "Ki = 48 nM", fontsize=9, fontweight="bold", color=PLUM, ha="right")
    ax2.plot([1.0, 2.0], [2.5, 2.5], color=INK, lw=2.2)
    ax2.add_patch(patches.Circle((2.35, 2.5), 0.40, facecolor=PLUM, edgecolor="white", lw=1.2))
    ax2.text(2.35, 2.5, "CH₂", ha="center", va="center", fontsize=7.2, color="white", fontweight="bold")
    ax2.plot([2.75, 3.25], [2.5, 2.5], color=INK, lw=2.2)
    ax2.add_patch(patches.Circle((3.65, 2.5), 0.42, facecolor=AMBER, edgecolor="white", lw=1.4))
    ax2.text(3.65, 2.5, "CH₂", ha="center", va="center", fontsize=7.2, color="white", fontweight="bold")
    ax2.text(3.65, 3.22, "+1 carbon", ha="center", va="center", fontsize=7.5, fontweight="bold", color=AMBER)
    ax2.plot([4.07, 4.6], [2.5, 2.5], color=INK, lw=2.2)
    ax2.text(5.25, 2.5, "COO⁻", ha="center", va="center", fontsize=9, fontweight="bold", color=INK)
    ax2.plot([6.05, 6.50], [2.28, 2.72], color=AMBER, lw=2.4)
    ax2.plot([6.05, 6.50], [2.72, 2.28], color=AMBER, lw=2.4)
    ax2.add_patch(FancyBboxPatch((6.8, 1.95), 2.2, 1.1, boxstyle="round,pad=0.05,rounding_size=0.2",
                                 facecolor=PLUM_LT, edgecolor=PLUM, lw=1.0, ls="--"))
    ax2.text(7.9, 2.5, "Poor fit\n(spared)", ha="center", va="center", fontsize=7.8, fontweight="bold", color=PLUM)
    ax2.text(5.0, 1.45, "Extra CH₂ shifts geometry → platelets survive", ha="center", va="center", fontsize=8.0, color=MUTED)

    fig.savefig(OUT / "02_selectivity_ki.png", dpi=220)
    plt.close(fig)


# =============================================================================
# FIGURE 3: VIALE-A Overall + 2024 4-Gene Molecular Split
# =============================================================================
def fig3_viale_a_subgroups():
    fig = plt.figure(figsize=(12, 6.8), dpi=220)
    add_header_footer(
        fig,
        "VIALE-A  /  431 ADULTS WITH NEWLY DIAGNOSED UNFIT AML  (2020 PRIMARY & 2024 LONG-TERM FOLLOW-UP)",
        "One trial, three different diseases: median survival splits fivefold by genotype",
        "Left: Overall VIALE-A survival, remission, and febrile neutropenia (Ven+Aza vs Placebo+Aza). Right: 2024 4-gene molecular classifier on Ven+Aza.",
        "Sources: DiNardo et al., NEJM 2020 (PMID 32786187); Pratz et al., Am J Hematol 2024 (PMID 38343169); Döhner et al., Blood 2024 (PMID 39133921)."
    )

    # Left top: Overall Survival & 24-mo OS
    ax1 = fig.add_axes([0.16, 0.53, 0.30, 0.25])
    ax1.set_title("Overall VIALE-A Survival (N = 431)", loc="left", fontsize=11, fontweight="bold", color=INK, pad=10)
    y = np.array([1, 0])
    vals = [14.7, 9.6]
    cols = [TEAL, PLUM]
    bars = ax1.barh(y, vals, height=0.52, color=cols)
    ax1.set_yticks(y)
    ax1.set_yticklabels(["Venetoclax +\nAzacitidine (n=286)", "Placebo +\nAzacitidine (n=145)"], fontsize=8.8, fontweight="bold", color=INK)
    ax1.set_xlim(0, 27.0)
    ax1.set_xlabel("Median overall survival (months)", fontsize=8.8, color=MUTED)
    for bar, v, extra in zip(bars, vals, ["14.7 mo\n(24-mo OS: 37.5%)", "9.6 mo\n(24-mo OS: 16.9%)"]):
        ax1.text(v + 0.5, bar.get_y() + bar.get_height() / 2, extra, va="center", fontsize=8.3, fontweight="bold", color=INK)
    fig.text(0.16, 0.445, "Final LTFU (43.2 mo): HR 0.58 (95% CI 0.47–0.72, P < 0.001)", fontsize=8.2, color=TEAL, fontweight="bold")
    for sp in ["top", "right"]:
        ax1.spines[sp].set_visible(False)
    ax1.grid(axis="x", color=RULE, lw=0.7)
    ax1.set_axisbelow(True)

    # Left bottom: Remission vs Toxicity tradeoff
    ax2 = fig.add_axes([0.10, 0.13, 0.36, 0.25])
    ax2.set_title("Efficacy vs. Infection Toxicity (% of patients)", loc="left", fontsize=11, fontweight="bold", color=INK, pad=10)
    cats = ["CR / CRi\nRemission", "Grade ≥3 Febrile\nNeutropenia", "30-Day\nMortality"]
    x = np.arange(len(cats))
    w = 0.34
    ven_p = [66.4, 42.0, 7.0]
    pbo_p = [28.3, 19.0, 6.0]
    b1 = ax2.bar(x - w / 2, ven_p, w, color=[TEAL, AMBER, TEAL], label="Ven + Aza")
    b2 = ax2.bar(x + w / 2, pbo_p, w, color=PLUM, alpha=0.75, label="Placebo + Aza")
    for bar, v in zip(b1, ven_p):
        ax2.text(bar.get_x() + bar.get_width() / 2, v + 1.8, f"{v:.1f}%" if v % 1 else f"{int(v)}%",
                 ha="center", va="bottom", fontsize=8.3, fontweight="bold", color=INK)
    for bar, v in zip(b2, pbo_p):
        ax2.text(bar.get_x() + bar.get_width() / 2, v + 1.8, f"{v:.1f}%" if v % 1 else f"{int(v)}%",
                 ha="center", va="bottom", fontsize=8.0, color=MUTED)
    ax2.set_xticks(x)
    ax2.set_xticklabels(cats, fontsize=8.8, fontweight="bold", color=INK)
    ax2.set_ylim(0, 82)
    ax2.set_ylabel("% of patients", fontsize=8.8, color=MUTED)
    for sp in ["top", "right"]:
        ax2.spines[sp].set_visible(False)
    ax2.grid(axis="y", color=RULE, lw=0.7)
    ax2.set_axisbelow(True)

    # Right panel: 2024 4-Gene Prognostic Classifier (Döhner et al., Blood 2024)
    ax3 = fig.add_axes([0.60, 0.16, 0.36, 0.62])
    ax3.set_title("2024 Molecular Prognostic Split on Ven + Aza", loc="left", fontsize=11.5, fontweight="bold", color=INK, pad=12)

    groups = [
        "Higher Benefit\nNPM1 or IDH1/2\n(WT for TP53, FLT3-ITD, RAS)",
        "Intermediate Benefit\nFLT3-ITD or\nN/KRAS mutated",
        "Lower Benefit\nTP53 mutated\n(Unmet need)",
    ]
    mos = [26.5, 12.1, 5.5]
    gcols = [TEAL, BLUE, AMBER]
    cr_notes = [
        "VIALE-A CR/CRi:\nIDH1/2 75.4% | NPM1 66.7%",
        "VIALE-A CR/CRi:\nFLT3 72.4% (shorter durability)",
        "VIALE-A CR/CRi: 55.3% vs 0%\nYet remissions relapse rapidly",
    ]
    yp = np.arange(len(groups))[::-1]
    bars3 = ax3.barh(yp, mos, height=0.46, color=gcols)
    ax3.axvline(14.7, color=MUTED, ls="--", lw=1.2)
    ax3.text(15.2, 2.52, "Overall VIALE-A median (14.7 mo)", fontsize=8.0, color=MUTED, va="center")

    for bar, v, note, c in zip(bars3, mos, cr_notes, gcols):
        ax3.text(v + 0.5, bar.get_y() + bar.get_height() / 2, f"{v:.1f} mo",
                 va="center", fontsize=10.2, fontweight="bold", color=c)
        ax3.text(0.4, bar.get_y() - 0.10, note, va="top", fontsize=7.8, color=MUTED)

    ax3.set_yticks(yp)
    ax3.set_yticklabels(groups, fontsize=8.5, fontweight="bold", color=INK)
    ax3.set_xlim(0, 34)
    ax3.set_ylim(-0.62, 2.70)
    ax3.set_xlabel("Median overall survival on Ven + Aza (months)", fontsize=9.2, fontweight="bold", color=INK)
    for sp in ["top", "right"]:
        ax3.spines[sp].set_visible(False)
    ax3.grid(axis="x", color=RULE, lw=0.7)
    ax3.set_axisbelow(True)

    fig.savefig(OUT / "03_viale_a_subgroups.png", dpi=220)
    plt.close(fig)


# =============================================================================
# FIGURE 4: VIALE-C Hazard Ratio Forest Plot + 3-Continent Regulatory Matrix
# =============================================================================
def fig4_viale_c_regulators():
    fig = plt.figure(figsize=(12, 6.4), dpi=220)
    add_header_footer(
        fig,
        "VIALE-C  &  GLOBAL REGULATION  /  211 ADULTS WITH NEWLY DIAGNOSED UNFIT AML",
        "Same trial, three regulatory verdicts on low-dose cytarabine",
        "Left: VIALE-C overall survival hazard ratio (log scale) before and after 6 extra months of follow-up. Right: Resulting labels in US, EU, and Australia.",
        "Sources: Wei et al., Blood 2020 (PMID 32219442) & Blood Cancer J 2021 (PMID 34599144); FDA (2020, May 2026); EMA Variation II/0030 (2021); TGA AusPAR (2022)."
    )

    # Left: Log-scale forest plot
    ax = fig.add_axes([0.06, 0.19, 0.45, 0.56])
    ax.set_title("VIALE-C: Venetoclax + LDAC vs Placebo + LDAC", loc="left", fontsize=11, fontweight="bold", color=INK, pad=12)
    ax.set_xscale("log")
    ax.set_xlim(0.42, 1.28)
    ax.set_ylim(-0.5, 2.15)
    ax.axvline(1.0, color=AMBER, lw=1.8, ls="--", zorder=1)
    ax.text(1.015, 1.98, "HR = 1.0\n(No difference)", fontsize=8.2, fontweight="bold", color=AMBER, va="top")

    rows = [
        (1.3, "Planned primary analysis\n(Wei et al., Blood 2020)", 0.75, 0.52, 1.07, "7.2 vs 4.1 mo  |  P = 0.11 (missed)", TEAL),
        (0.25, "6-month extended follow-up\n(Same 211 patients, unplanned)", 0.70, 0.50, 0.99, "8.4 vs 4.1 mo  |  nominal P = 0.040", PLUM),
    ]
    for y, lbl, est, lo, hi, sub, c in rows:
        ax.plot([lo, hi], [y, y], color=c, lw=3.2, zorder=3)
        ax.plot([lo, lo], [y - 0.09, y + 0.09], color=c, lw=2.0, zorder=3)
        ax.plot([hi, hi], [y - 0.09, y + 0.09], color=c, lw=2.0, zorder=3)
        ax.scatter([est], [y], s=95, color=c, edgecolor="white", lw=1.2, zorder=4)
        ax.text(0.43, y + 0.24, lbl, fontsize=9.2, fontweight="bold", color=c, va="bottom")
        ax.text(est, y + 0.13, f"{est:.2f}", ha="center", va="bottom", fontsize=9.0, fontweight="bold", color=c)
        ax.text(lo, y - 0.16, f"{lo:.2f}", ha="center", va="top", fontsize=8.0, color=MUTED)
        ax.text(hi, y - 0.16, f"{hi:.2f}", ha="center", va="top", fontsize=8.0, fontweight="bold", color=AMBER if hi > 1 else c)
        ax.text(0.43, y - 0.34, sub, fontsize=8.2, color=MUTED, va="top")

    ax.text(0.43, -0.45, "CR/CRi was 48% (Ven+LDAC, n=143) vs 13% (Placebo+LDAC, n=68).", fontsize=8.3, color=INK, fontweight="bold")
    ax.set_yticks([])
    ax.set_xticks([0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.2])
    ax.set_xticklabels(["0.5", "0.6", "0.7", "0.8", "0.9", "1.0", "1.2"])
    ax.set_xlabel("Hazard ratio for death (95% CI)  ←  Favours Venetoclax", fontsize=9.0, fontweight="bold", color=INK, labelpad=6)
    for sp in ["top", "right", "left"]:
        ax.spines[sp].set_visible(False)

    # Right: 3-Continent Regulatory Matrix
    ax2 = fig.add_axes([0.55, 0.14, 0.42, 0.64])
    ax2.set_xlim(0, 10)
    ax2.set_ylim(0, 10)
    ax2.axis("off")

    ax2.text(0.1, 9.35, "Approved 1L Unfit Adult AML Partners", fontsize=11.5, fontweight="bold", color=INK)
    cols = [("Azacitidine", 4.1), ("Decitabine", 6.4), ("LDAC\n(VIALE-C)", 8.7)]
    for name, cx in cols:
        ax2.text(cx, 8.35, name, ha="center", va="center", fontsize=8.8, fontweight="bold", color=INK)

    reg_rows = [
        ("US FDA", "Oct 2020 (Full) + May 2026 Oral*", ["YES", "YES*", "YES"],
         [TEAL, TEAL, TEAL], "Accepted durable CR (27%) + VIALE-A"),
        ("EU EMA", "May 2021 (Variation II/0030)", ["YES", "YES", "WITHDRAWN"],
         [TEAL, TEAL, AMBER], "Unconvinced LDAC OS justified toxicity"),
        ("Australia TGA", "Sep 2021 (AusPAR Apr 2022)", ["YES", "NOT REG.", "YES"],
         [TEAL, GRAY_BAR, TEAL], "Kept LDAC for AZA-intolerant patients"),
    ]
    y_starts = [6.5, 4.2, 1.9]
    for (reg, dt, statuses, scols, note), ry in zip(reg_rows, y_starts):
        ax2.plot([0.1, 9.8], [ry + 1.15, ry + 1.15], color=RULE, lw=0.9)
        ax2.text(0.1, ry + 0.62, reg, fontsize=10.2, fontweight="bold", color=INK)
        ax2.text(0.1, ry + 0.18, dt, fontsize=7.4, color=MUTED, va="top")
        ax2.text(0.1, ry - 0.52, note, fontsize=7.7, color=INK, style="italic")
        for (_, cx), st, sc in zip(cols, statuses, scols):
            bg = TEAL_LT if sc == TEAL else (AMBER_LT if sc == AMBER else "#EEF2F6")
            ax2.add_patch(FancyBboxPatch((cx - 0.95, ry - 0.05), 1.9, 0.78, boxstyle="round,pad=0.05,rounding_size=0.18",
                                         facecolor=bg, edgecolor=sc, lw=1.0))
            ax2.text(cx, ry + 0.34, st, ha="center", va="center", fontsize=8.0, fontweight="bold", color=sc)

    ax2.text(0.1, 0.45, "*May 2026: FDA also approved all-oral decitabine/cedazuridine + venetoclax.\n  None of these approvals include children (FDA Section 8.4).",
             fontsize=7.6, color=MUTED, va="center")

    fig.savefig(OUT / "04_viale_c_regulators.png", dpi=220)
    plt.close(fig)


# =============================================================================
# FIGURE 5: Pediatric vs Adult AML & The Pediatric Evidence Ladder
# =============================================================================
def fig5_pediatric():
    fig = plt.figure(figsize=(12, 6.8), dpi=220)
    add_header_footer(
        fig,
        "PAEDIATRIC AML  /  BIOLOGY, POLICY LAG & CLINICAL TRIALS (2017–2027)",
        "Why adult AML trials don't translate straight to children — and what paediatric studies show",
        "Left: Distinct genomic drivers and post-relapse survival cliff in children. Right: The escalating ladder of paediatric venetoclax trials.",
        "Sources: Bolouri et al., Nat Med 2018; Neel et al., Eur J Cancer 2019; Karol et al., Lancet Oncol 2020 & PBC 2025; Rasche 2021; Daniels et al., Lancet Haematol 2026."
    )

    # Left panel: Survival cliff & genomic contrast
    ax1 = fig.add_axes([0.05, 0.14, 0.41, 0.65])
    ax1.set_xlim(0, 10)
    ax1.set_ylim(0, 10)
    ax1.axis("off")

    ax1.text(0.1, 9.5, "1. A Different Biological Landscape", fontsize=11, fontweight="bold", color=INK)
    # Comparison card
    ax1.add_patch(FancyBboxPatch((0.1, 5.55), 4.6, 3.55, boxstyle="round,pad=0.08,rounding_size=0.22",
                                 facecolor=PLUM_LT, edgecolor=PLUM, lw=1.0))
    ax1.text(0.4, 8.65, "Adult AML (VIALE-A)", fontsize=9.2, fontweight="bold", color=PLUM)
    ax1.text(0.4, 8.10, "• High SNV burden\n• DNMT3A, TET2, TP53\n• IDH1/2 & NPM1 (top\n  venetoclax responders)\n• Elderly / chemo-unfit",
             fontsize=8.1, color=INK, va="top", linespacing=1.35)

    ax1.add_patch(FancyBboxPatch((5.1, 5.55), 4.7, 3.55, boxstyle="round,pad=0.08,rounding_size=0.22",
                                 facecolor=TEAL_LT, edgecolor=TEAL, lw=1.0))
    ax1.text(5.4, 8.65, "Paediatric AML", fontsize=9.2, fontweight="bold", color=TEAL)
    ax1.text(5.4, 8.10, "• Low SNV burden\n• Structural fusions:\n  KMT2A, NUP98,\n  CBFA2T3-GLIS2, CBF\n• Chemo-eligible kids",
             fontsize=8.1, color=INK, va="top", linespacing=1.35)

    # Survival cliff mini-bars
    ax1.text(0.1, 4.95, "2. The Paediatric Relapse Cliff (5-Year OS)", fontsize=11, fontweight="bold", color=INK)
    bar_data = [
        (3.85, "Frontline paediatric AML", 68, TEAL, "~65–70%"),
        (2.75, "Post-relapse (COG)", 35, AMBER, "35%  (30–40% relapse)"),
        (1.65, "Early / high-risk relapse", 25, "#8E280B", "25–26%"),
    ]
    for by, blbl, bval, bcol, btxt in bar_data:
        ax1.text(0.1, by + 0.36, blbl, fontsize=8.4, fontweight="bold", color=INK)
        ax1.add_patch(patches.Rectangle((0.1, by - 0.12), 9.6 * (bval / 100.0), 0.38, facecolor=bcol))
        ax1.text(0.1 + 9.6 * (bval / 100.0) + 0.18, by + 0.07, btxt, va="center", fontsize=8.3, fontweight="bold", color=bcol)

    # Policy lag callout
    ax1.add_patch(FancyBboxPatch((0.1, 0.08), 9.7, 1.18, boxstyle="round,pad=0.06,rounding_size=0.18",
                                 facecolor=AMBER_LT, edgecolor=AMBER, lw=1.0))
    ax1.text(0.35, 0.96, "The Adult-First Lag (Neel et al., Eur J Cancer 2019):", fontsize=8.4, fontweight="bold", color=AMBER)
    ax1.text(0.35, 0.58, "6.5-year median delay from adult to child trials across 117 cancer drugs;\nonly 5.1% included children at initial FDA approval.",
             fontsize=7.7, color=INK, va="top", linespacing=1.32)

    # Right panel: Pediatric Venetoclax Trial Ladder
    ax2 = fig.add_axes([0.51, 0.14, 0.45, 0.65])
    ax2.set_xlim(0, 10)
    ax2.set_ylim(0, 10)
    ax2.axis("off")

    ax2.text(0.1, 9.5, "3. The Paediatric Venetoclax Evidence Ladder", fontsize=11, fontweight="bold", color=INK)

    trials = [
        (7.75, "AbbVie M13-833 (PBC 2025)", "Phase 1 R/R AML (N=37, mixed backbones)",
         "ORR 24% (9/37)  •  Median DOR 2.6 mo  •  HDAC arm 44%", PLUM),
        (5.95, "St. Jude VENAML Ph1 (Lancet Oncol 2020)", "Phase 1 R/R AML (N=38; RP2D 360 mg/m², n=20)",
         "CR/CRi 70% at RP2D  •  7-day window  •  Paired BCL-2→BCL-xL shift", TEAL),
        (4.15, "VENAML Expansion (Lancet Haematol Aug 2026)", "Final RP2D cohort (N=44, 5.3-yr median follow-up)",
         "CR/CRi 57% (25/44)  •  43% MRD-negative (19/44)  •  No control arm", TEAL),
        (2.35, "St. Jude AML23 (NCT05955261, Active)", "Frontline Phase 2 (est. N=70, ages 29d–21y)",
         "Adds venetoclax to risk-adapted frontline chemo; primary EP: MRD-", BLUE),
        (0.55, "PedAL / EuPAL APAL2020D (NCT05183035)", "Randomised Phase 3 R/R AML (N=120, est. Feb 2027)",
         "FLAG + GO ± Venetoclax  •  First RCT isolating venetoclax's survival gain", AMBER),
    ]
    for ty, tname, tsub, tres, tcol in trials:
        ax2.add_patch(FancyBboxPatch((0.1, ty - 0.15), 9.75, 1.48, boxstyle="round,pad=0.05,rounding_size=0.20",
                                     facecolor="white", edgecolor=tcol, lw=1.3))
        ax2.add_patch(patches.Rectangle((0.1, ty - 0.15), 0.22, 1.48, facecolor=tcol))
        ax2.text(0.55, ty + 0.96, tname, fontsize=9.0, fontweight="bold", color=tcol)
        ax2.text(0.55, ty + 0.50, tsub, fontsize=8.0, color=MUTED)
        ax2.text(0.55, ty + 0.06, tres, fontsize=8.1, fontweight="bold", color=INK)

    fig.savefig(OUT / "05_pediatric_evidence.png", dpi=220)
    plt.close(fig)


# =============================================================================
# FIGURE 6: Plenge UDA Map & Venetoclax vs Revumenib Playbook
# =============================================================================
def fig6_plenge_playbook():
    fig = plt.figure(figsize=(12, 6.4), dpi=220)
    add_header_footer(
        fig,
        "BIOPHARMA STRATEGY  /  PLENGE'S UNDERDEVELOPED DISEASE AREAS (DEC 2026)",
        "Why AML stays on the underdeveloped map — and how revumenib broke the paediatric lag",
        "Left: Where top-20 all-time medicines come from (Plenge 2026). Right: Contrasting Venetoclax's 32-year adult-first path with Revumenib's Day-1 child approval.",
        "Sources: R. Plenge, Underdeveloped Disease Areas (Dec 2026, Fig. 2 & Appendix A Row 10); FDA Revuforj approval (Nov 15, 2024); Issa et al., JCO 2024."
    )

    # Left panel: Plenge 14-of-20 breakdown
    ax1 = fig.add_axes([0.15, 0.25, 0.32, 0.50])
    ax1.set_title("Origin of Top 20 All-Time Medicines (Plenge 2026)", loc="left", fontsize=11, fontweight="bold", color=INK, pad=12)
    cats = [
        "1st / Near-1st into\nan Underdeveloped\nDisease Area (UDA)",
        "Best-in-Class\nFollower into a\nNewly Opened UDA",
        "Differentiated\nWinner in an\nEstablished Market",
    ]
    counts = [10, 4, 6]
    cols = [TEAL, BLUE, GRAY_BAR]
    yp = np.arange(len(cats))[::-1]
    bars = ax1.barh(yp, counts, height=0.52, color=cols)
    for bar, v, c in zip(bars, counts, cols):
        ax1.text(v + 0.3, bar.get_y() + bar.get_height() / 2, f"{v} of 20  ({v*5}%)",
                 va="center", fontsize=9.2, fontweight="bold", color=c)
    ax1.set_yticks(yp)
    ax1.set_yticklabels(cats, fontsize=8.4, fontweight="bold", color=INK)
    ax1.set_xlim(0, 15.2)
    ax1.set_ylim(-0.55, 2.55)
    ax1.set_xlabel("Number of medicines in the top 20 all-time sales leaders", fontsize=8.6, color=MUTED)
    for sp in ["top", "right"]:
        ax1.spines[sp].set_visible(False)
    ax1.grid(axis="x", color=RULE, lw=0.7)
    ax1.set_axisbelow(True)

    # Clean highlight banner below axis
    fig.text(0.31, 0.135, "14 of 20 (70%, p < 0.001) came from UDA-opening classes",
             ha="center", va="center", fontsize=8.6, fontweight="bold", color=TEAL,
             bbox=dict(boxstyle="round,pad=0.38", facecolor=TEAL_LT, edgecolor=TEAL, lw=1.0))

    # Right panel: Two Playbooks in AML (Venetoclax vs Revumenib)
    ax2 = fig.add_axes([0.52, 0.14, 0.44, 0.65])
    ax2.set_xlim(0, 10)
    ax2.set_ylim(0, 10)
    ax2.axis("off")

    ax2.text(0.1, 9.45, "Two AML Playbooks: Adult-First vs. Genetics-First", fontsize=11.5, fontweight="bold", color=INK)

    # Card 1: Venetoclax (BCL-2)
    ax2.add_patch(FancyBboxPatch((0.1, 5.05), 9.75, 3.9, boxstyle="round,pad=0.08,rounding_size=0.25",
                                 facecolor="white", edgecolor=AMBER, lw=1.5))
    ax2.text(0.45, 8.45, "Venetoclax (BCL-2) — The 30-Year Frontier Path", fontsize=9.8, fontweight="bold", color=AMBER)
    ax2.text(0.45, 7.85,
             "• Target cloned 1984 → First FDA approval 2016 (32 yrs)\n"
             "• 6 FDA BTDs across adult CLL, AML, and HR-MDS\n"
             "• Orphan exemption + pre-2020 NDA → escaped RACE Act\n"
             "• 2026 status: $2B+ adult pillar, ZERO paediatric label\n"
             "• Paediatric RCT (APAL2020D) won't read out until ~2027",
             fontsize=8.3, color=INK, va="top", linespacing=1.42)

    # Card 2: Revumenib (Menin-KMT2A — Plenge Appendix A Row 10)
    ax2.add_patch(FancyBboxPatch((0.1, 0.45), 9.75, 4.15, boxstyle="round,pad=0.08,rounding_size=0.25",
                                 facecolor=TEAL_LT, edgecolor=TEAL, lw=1.5))
    ax2.text(0.45, 4.10, "Revumenib (Menin–KMT2A) — Plenge Row 10 Blueprint", fontsize=9.8, fontweight="bold", color=TEAL)
    ax2.text(0.45, 3.50,
             "• Plenge Appendix A Row 10: Core UDA (<$3B), Clinically Validated\n"
             "• High Causal Human Biology (KMT2A fusion drives infant & adult AML)\n"
             "• FDA approved Nov 15, 2024 (AUGMENT-101: 21.2% CR+CRh, 6.4 mo DOR)\n"
             "• Approved on DAY ONE for adults AND children aged ≥1 year\n"
             "• Now combined with Ven + Aza in St. Jude's RAVAML trial",
             fontsize=8.3, color=INK, va="top", linespacing=1.42)

    fig.savefig(OUT / "06_plenge_uda_playbook.png", dpi=220)
    plt.close(fig)


if __name__ == "__main__":
    fig1_timeline()
    fig2_selectivity()
    fig3_viale_a_subgroups()
    fig4_viale_c_regulators()
    fig5_pediatric()
    fig6_plenge_playbook()
    print("Generated all 6 Gemini figures successfully in", OUT)
