/* =========================================================================
   colabfold-agents Swarm Analytics — Vanilla JS + Saloni-Compliant SVG Engine
   Zero external dependencies. Works via http.server AND file:// (window.SWARM_DATA).
   Enforces: horizontal text ONLY (0 deg), direct labels, zero-baseline bars,
   zero trend arrows, explicit dumbbells, standalone provenance inside figures.
   ========================================================================= */
(function () {
  "use strict";

  const PALETTE = {
    navy: "#0F2942",
    teal: "#0D7377",
    vermilion: "#D55E00",
    ochre: "#B86F00",
    slate: "#64748B",
    ink: "#17191C",
    muted: "#545A62",
    rule: "#DCD6C8",
    grid: "#EAE4D7",
    band: "#F1EDE4",
    paper: "#FAF8F2",
  };

  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, text) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== null && v !== undefined) node.setAttribute(k, String(v));
      }
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function h(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === "class") node.className = v;
        else if (k === "html") node.innerHTML = v;
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
        else if (v !== null && v !== undefined) node.setAttribute(k, String(v));
      }
    }
    if (children) {
      for (const c of Array.isArray(children) ? children : [children]) {
        if (c === null || c === undefined || c === false) continue;
        node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      }
    }
    return node;
  }

  function fmtInt(n) {
    return Math.round(n).toLocaleString("en-US");
  }

  function fmtUsd(v) {
    return "$" + Number(v).toFixed(2);
  }

  function fmtSigned(v, digits) {
    const num = Number(v);
    const s = Math.abs(num).toFixed(digits);
    return (num >= 0 ? "+" : "−") + s;
  }

  /* Safe inline emphasis renderer for *word* markdown tokens (no XSS) */
  function appendInlineEm(parent, text) {
    const parts = String(text || "").split(/(\*[^*]+\*)/g);
    for (const part of parts) {
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        parent.appendChild(h("em", null, part.slice(1, -1)));
      } else if (part) {
        parent.appendChild(document.createTextNode(part));
      }
    }
    return parent;
  }

  /* Tooltip manager */
  const tooltip = document.getElementById("chart-tooltip");
  function showTip(evt, title, rows) {
    tooltip.innerHTML = "";
    tooltip.appendChild(h("div", { class: "tooltip-title" }, title));
    for (const [label, val] of rows) {
      tooltip.appendChild(
        h("div", { class: "tooltip-row" }, [
          h("span", null, label),
          h("strong", null, String(val)),
        ])
      );
    }
    tooltip.classList.add("is-visible");
    tooltip.setAttribute("aria-hidden", "false");
    moveTip(evt);
  }

  function moveTip(evt) {
    const pad = 14;
    let x = evt.clientX + pad;
    let y = evt.clientY + pad;
    const rect = tooltip.getBoundingClientRect();
    if (x + rect.width > window.innerWidth - 10) x = evt.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 10) y = evt.clientY - rect.height - pad;
    tooltip.style.left = Math.max(8, x) + "px";
    tooltip.style.top = Math.max(8, y) + "px";
  }

  function hideTip() {
    tooltip.classList.remove("is-visible");
    tooltip.setAttribute("aria-hidden", "true");
  }

  function bindTip(node, title, rows) {
    node.style.cursor = "pointer";
    node.addEventListener("mouseenter", (e) => showTip(e, title, rows));
    node.addEventListener("mousemove", moveTip);
    node.addEventListener("mouseleave", hideTip);
  }

  /* Global app state */
  const state = {
    cohort: "all",
    activeEra: "E6-E7",
    milestoneFilter: "all",
    f2Mode: "volume",
    f2DimHosts: false,
    f4Tab: "seed_flip",
    tblFilter: "all",
    tblSearch: "",
    tblSortCol: "rank",
    tblSortDir: "asc",
    bpLens: "ai",
    activeFilmSlot: "claude-1",
  };

  let DATA = null;
  let VIDEOS = null;

  function normEra(id) {
    return String(id || "").replace(/–/g, "-");
  }

  /* =====================================================================
     CHAPTER 0 — HERO & SIMPSON'S PARADOX KPI STRIP
     ===================================================================== */
  function renderHero() {
    const nar = DATA.narrative || {};
    const hero = nar.hero || {};
    if (hero.kicker) document.getElementById("hero-kicker").textContent = hero.kicker;
    if (hero.headline || hero.title) {
      document.getElementById("hero-title").textContent = hero.headline || hero.title;
    }
    document.getElementById("hero-summary").textContent =
      hero.deck ||
      hero.summary ||
      "Between December 16 and December 31, 2026, 76 contributors landed 5,601 credited improvements across ten folding engines while exchanging 13,730 public messages.";

    const noteEl = document.getElementById("hero-audience-note");
    if (Array.isArray(hero.three_sentence_orientation) && hero.three_sentence_orientation.length) {
      const ul = h("ul", { class: "orientation-list" });
      for (const line of hero.three_sentence_orientation) {
        const colonIdx = line.indexOf(":");
        if (colonIdx > 0 && colonIdx < 24) {
          ul.appendChild(
            h("li", null, [
              h("strong", null, line.slice(0, colonIdx + 1)),
              line.slice(colonIdx + 1),
            ])
          );
        } else {
          ul.appendChild(h("li", null, line));
        }
      }
      noteEl.className = "";
      noteEl.innerHTML = "";
      noteEl.appendChild(ul);
    } else {
      noteEl.className = "audience-note";
      noteEl.textContent =
        hero.audience_note ||
        "Plain-English edition. Exact commit IDs, pull requests, and source files live inside collapsed technical drawers under each section.";
    }

    const allBtn = document.getElementById("toggle-all");
    const extBtn = document.getElementById("toggle-ext");
    allBtn.classList.toggle("is-active", state.cohort === "all");
    allBtn.setAttribute("aria-pressed", String(state.cohort === "all"));
    extBtn.classList.toggle("is-active", state.cohort === "ext");
    extBtn.setAttribute("aria-pressed", String(state.cohort === "ext"));

    const s = DATA.summary;
    const isAll = state.cohort === "all";
    const cur = isAll ? s.all : s.ext;
    const syn = s.synergy;

    const kpis = [
      {
        label: "Credited improvements",
        value: fmtInt(cur.total_commits),
        sub: isAll ? "5 host teams + 71 independent" : "61.5% of total · excl. 5 host teams",
        cls: "",
      },
      {
        label: "Public messages",
        value: fmtInt(cur.messages),
        sub: isAll ? "Across Issues #1–#106" : "55.6% of total · excl. 5 host teams",
        cls: "",
      },
      {
        label: "SYNERGY landed rate",
        value: "100%",
        sub: `${syn.prs_cuda_landed}/${syn.prs_cuda_total} landed (${syn.prs_cuda_merged} merged, 1 adapted)`,
        cls: "is-teal",
      },
      {
        label: "Actual cloud bill",
        value: fmtUsd(syn.actual_modal_usd),
        sub: `vs. ${fmtUsd(DATA.billing.local_ledger_total_usd)} est. log (+43.1%)`,
        cls: "is-vermilion",
      },
      {
        label: isAll ? "SYNERGY rank (all 76)" : "SYNERGY rank (indep. 71)",
        value: `#${isAll ? syn.rank_all : syn.rank_ext}`,
        sub: `${syn.total_commits} improvements · ${syn.eff_per_100}/100 msgs`,
        cls: "is-teal",
      },
    ];

    const strip = document.getElementById("kpi-strip");
    strip.innerHTML = "";
    for (const k of kpis) {
      strip.appendChild(
        h("div", { class: `kpi-cell ${k.cls}` }, [
          h("p", { class: "kpi-label" }, k.label),
          h("p", { class: "kpi-value" }, k.value),
          h("p", { class: "kpi-sub" }, k.sub),
        ])
      );
    }

    const banner = document.getElementById("scope-banner");
    banner.innerHTML = "";
    banner.appendChild(
      h("span", null, [
        h("strong", null, isAll ? "Showing all 76 contributors: " : "Showing 71 independent contributors only: "),
        isAll
          ? "Five host-team accounts absorb 2,154 improvements (38.5%) and 6,101 messages (44.4%)."
          : "With host teams removed, concentration drops (top 20 share: 84.2%) and SYNERGY moves from #31 to #28.",
      ])
    );
    banner.appendChild(
      h("span", { class: "num" }, `${cur.active_24h} active in last 24h`)
    );
  }

  /* =====================================================================
     CHAPTER 1 — LONGITUDINAL EVOLUTION SMALL MULTIPLES + MILESTONES
     ===================================================================== */
  function renderEraSelector() {
    const eras = DATA.narrative.eras || [];
    const rail = document.getElementById("era-rail");
    rail.innerHTML = "";
    for (const era of eras) {
      const eraNorm = normEra(era.id);
      const active = eraNorm === normEra(state.activeEra);
      const badgeText = era.badge || (era.metrics ? `${era.metrics.any_gate_pct_range} gated` : "");
      const btn = h(
        "button",
        {
          type: "button",
          class: `era-btn ${active ? "is-active" : ""}`,
          role: "tab",
          "aria-selected": String(active),
          onclick: () => {
            state.activeEra = era.id;
            renderEraSelector();
            renderEvolutionCharts();
          },
        },
        [
          h("div", { class: "era-btn-top" }, [
            h("span", { class: "era-id" }, era.epochs || era.id),
            h("span", { class: "era-dates" }, (era.dates || "").replace(", 2026", "")),
          ]),
          h("p", { class: "era-title" }, era.title),
          h("span", { class: "era-badge" }, badgeText),
        ]
      );
      rail.appendChild(btn);
    }

    const activeObj = eras.find((e) => normEra(e.id) === normEra(state.activeEra)) || eras[eras.length - 1];
    const card = document.getElementById("era-detail-card");
    card.innerHTML = "";
    if (activeObj) {
      const labelHead = activeObj.headline || activeObj.tagline || "";
      const threads = activeObj.threads || activeObj.issues || "";
      card.appendChild(
        h("h3", null, `${activeObj.epochs || activeObj.id} · ${activeObj.title} (${activeObj.dates}${threads ? `, ${threads}` : ""})${labelHead ? `: ${labelHead}` : ""}`)
      );
      card.appendChild(h("p", null, activeObj.summary || activeObj.plain_summary || ""));
      if (activeObj.technical_note) {
        card.appendChild(
          h("details", { class: "tech-drawer" }, [
            h("summary", null, `Exact metrics & sources for ${activeObj.epochs || activeObj.id}`),
            h("div", { class: "tech-drawer-body" }, activeObj.technical_note),
          ])
        );
      }
    }
  }

  function renderSmallMultipleLine(containerId, opts) {
    const container = document.getElementById(containerId);
    container.innerHTML = "";
    const W = 320;
    const H = 205;
    const M = { top: 22, right: 34, bottom: 32, left: 38 };
    const iw = W - M.left - M.right;
    const ih = H - M.top - M.bottom;

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": opts.ariaLabel,
    });

    const n = opts.points.length;
    const xAt = (i) => M.left + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
    const yAt = (v) => M.top + ih - (v / opts.yMax) * ih;

    // Highlight active era band (subtle #F1EDE4 wash)
    const eraIdxs = opts.points
      .map((p, i) => (normEra(p.era_group) === normEra(state.activeEra) ? i : -1))
      .filter((i) => i >= 0);
    if (eraIdxs.length) {
      const step = iw / Math.max(1, n - 1);
      const x0 = Math.max(M.left, xAt(eraIdxs[0]) - step * 0.48);
      const x1 = Math.min(W - M.right, xAt(eraIdxs[eraIdxs.length - 1]) + step * 0.48);
      svg.appendChild(
        el("rect", {
          x: x0,
          y: M.top,
          width: Math.max(12, x1 - x0),
          height: ih,
          fill: PALETTE.band,
        })
      );
    }

    // Horizontal gridlines & y ticks (horizontal text only!)
    for (const tv of opts.yTicks) {
      const yy = yAt(tv);
      svg.appendChild(
        el("line", {
          x1: M.left,
          x2: W - M.right,
          y1: yy,
          y2: yy,
          class: tv === 0 ? "svg-axis-line" : "svg-grid-line",
        })
      );
      svg.appendChild(
        el(
          "text",
          {
            x: M.left - 6,
            y: yy + 3.5,
            "text-anchor": "end",
            class: "svg-axis-label svg-num",
          },
          opts.yFmt ? opts.yFmt(tv) : String(tv)
        )
      );
    }

    // Dec 30 Trust-but-Gate vertical dashed callout
    if (opts.dec30Index !== undefined && opts.dec30Index >= 0) {
      const dx = xAt(opts.dec30Index);
      svg.appendChild(
        el("line", {
          x1: dx,
          x2: dx,
          y1: M.top,
          y2: M.top + ih,
          stroke: PALETTE.ochre,
          "stroke-width": 1.2,
          "stroke-dasharray": "3 3",
        })
      );
      svg.appendChild(
        el(
          "text",
          {
            x: dx - 4,
            y: M.top - 7,
            "text-anchor": "end",
            fill: PALETTE.ochre,
            "font-size": 10,
            "font-weight": 700,
          },
          "Dec 30"
        )
      );
    }

    // Plot series (NO trend arrows!)
    for (const s of opts.series) {
      const d = s.values
        .map((v, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`)
        .join(" ");
      svg.appendChild(
        el("path", {
          d,
          fill: "none",
          stroke: s.color,
          "stroke-width": s.dashed ? 1.7 : 2.3,
          "stroke-dasharray": s.dashed ? "4 3" : null,
          class: s.dashed ? "" : "kinetic-line",
        })
      );

      s.values.forEach((v, i) => {
        const pt = opts.points[i];
        const isActive = normEra(pt.era_group) === normEra(state.activeEra);
        const c = el("circle", {
          cx: xAt(i),
          cy: yAt(v),
          r: isActive ? 4.3 : 3.1,
          fill: s.color,
          stroke: PALETTE.paper,
          "stroke-width": 1.2,
        });
        bindTip(c, `${pt.label} · ${s.name}`, [
          ["Date", pt.dates || pt.label],
          ["Value", s.fmt(v)],
          ["Epoch group", pt.era_group],
        ]);
        svg.appendChild(c);
      });

      // Direct endpoint label (no legend!)
      const lastV = s.values[n - 1];
      const endY = yAt(lastV) + (s.endOffsetY || 0);
      svg.appendChild(
        el(
          "text",
          {
            x: xAt(n - 1) + 6,
            y: endY + 3.5,
            fill: s.color,
            "font-size": 10.5,
            "font-weight": 700,
            class: "svg-num",
          },
          s.endLabel || s.fmt(lastV)
        )
      );
      if (s.startLabel) {
        svg.appendChild(
          el(
            "text",
            {
              x: xAt(0) + (s.startOffsetX !== undefined ? s.startOffsetX : 0),
              y: Math.min(M.top + ih - 6, yAt(s.values[0]) + (s.startOffsetY !== undefined ? s.startOffsetY : 16)),
              "text-anchor": s.startAnchor || "start",
              fill: s.color,
              "font-size": 10,
              "font-weight": 700,
              class: "svg-num svg-halo",
            },
            s.startLabel
          )
        );
      }
      if (s.inlineSeriesLabel) {
        const idx = s.inlineSeriesIdx !== undefined ? s.inlineSeriesIdx : 1;
        svg.appendChild(
          el(
            "text",
            {
              x: xAt(idx) + (s.inlineOffsetX || 0),
              y: yAt(s.values[idx]) + (s.inlineOffsetY || -10),
              "text-anchor": s.inlineAnchor || "middle",
              fill: s.color,
              "font-size": 9.8,
              "font-weight": 700,
              class: "svg-halo",
            },
            s.inlineSeriesLabel
          )
        );
      }
    }

    // Horizontal x-axis labels (zero rotation!)
    for (const i of opts.xTickIdxs) {
      svg.appendChild(
        el(
          "text",
          {
            x: xAt(i),
            y: H - 10,
            "text-anchor": i === 0 ? "start" : i === n - 1 ? "end" : "middle",
            class: "svg-axis-label",
          },
          opts.points[i].shortX
        )
      );
    }

    container.appendChild(svg);
  }

  function renderEvolutionCharts() {
    const epochs = DATA.evolution.epochs;
    const issues = DATA.evolution.issues;

    // Panel A: Discussion pace (Issues #1 -> #106)
    renderSmallMultipleLine("svg-ev-pace", {
      ariaLabel: "Discussion pace from 20.7 to 76.7 messages per hour across Issues 1 to 106",
      points: issues.map((d) => ({
        label: `Issue ${d.issue}`,
        shortX: d.issue,
        dates: `${d.unique_participants} contributors`,
        era_group: d.era_group,
      })),
      yMax: 90,
      yTicks: [0, 30, 60, 90],
      xTickIdxs: [0, 2, 4, 5],
      dec30Index: 5,
      series: [
        {
          name: "Pace",
          color: PALETTE.navy,
          values: issues.map((d) => d.msgs_per_hour),
          fmt: (v) => `${v.toFixed(1)}/h`,
          startLabel: "20.7",
          startOffsetX: 2,
          startOffsetY: 16,
          endLabel: "76.7",
          endOffsetY: 0,
        },
      ],
    });

    // Panel B: Safety-gating surge vs flat rollbacks (E1..E7)
    renderSmallMultipleLine("svg-ev-gates", {
      ariaLabel: "Safety-gated updates surged to 25.9 percent while rollbacks stayed between 0.0 and 0.4 percent",
      points: epochs.map((d) => ({
        label: d.id,
        shortX: d.id,
        dates: d.dates,
        era_group: d.era_group,
      })),
      yMax: 30,
      yTicks: [0, 10, 20, 30],
      yFmt: (v) => `${v}%`,
      xTickIdxs: [0, 2, 4, 6],
      dec30Index: 5,
      series: [
        {
          name: "Safety-gated",
          color: PALETTE.ochre,
          values: epochs.map((d) => d.any_gate_pct),
          fmt: (v) => `${v.toFixed(1)}%`,
          endLabel: "25.9%",
          endOffsetY: -2,
          inlineSeriesLabel: "gated/off",
          inlineSeriesIdx: 4,
          inlineOffsetX: -8,
          inlineOffsetY: -10,
          inlineAnchor: "end",
        },
        {
          name: "Rollbacks",
          color: PALETTE.slate,
          dashed: true,
          values: epochs.map((d) => d.revert_pct),
          fmt: (v) => `${v.toFixed(1)}%`,
          endLabel: "0.0%",
          endOffsetY: -2,
          inlineSeriesLabel: "rollbacks ≤0.4%",
          inlineSeriesIdx: 2,
          inlineOffsetY: -10,
        },
      ],
    });

    // Panel C: Memory-boundary bug fixes (E1..E7, bars starting at 0!)
    const oobWrap = document.getElementById("svg-ev-oob");
    oobWrap.innerHTML = "";
    const W = 320;
    const H = 205;
    const M = { top: 22, right: 20, bottom: 32, left: 34 };
    const iw = W - M.left - M.right;
    const ih = H - M.top - M.bottom;
    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": "Memory-boundary bug fixes rose 7.6 times from 0.5 percent to 3.8 percent",
    });
    const yMax = 5;
    const yAt = (v) => M.top + ih - (v / yMax) * ih;
    const slot = iw / epochs.length;
    const bw = slot * 0.56;

    for (const tv of [0, 1, 2, 3, 4, 5]) {
      const yy = yAt(tv);
      svg.appendChild(
        el("line", {
          x1: M.left,
          x2: W - M.right,
          y1: yy,
          y2: yy,
          class: tv === 0 ? "svg-axis-line" : "svg-grid-line",
        })
      );
      if (tv % 1 === 0 && (tv === 0 || tv === 2 || tv === 4 || tv === 5)) {
        svg.appendChild(
          el("text", { x: M.left - 6, y: yy + 3.5, "text-anchor": "end", class: "svg-axis-label svg-num" }, `${tv}%`)
        );
      }
    }

    // Dec 30 dashed marker between E5 and E6
    const dec30x = M.left + 5 * slot;
    svg.appendChild(
      el("line", {
        x1: dec30x,
        x2: dec30x,
        y1: M.top,
        y2: M.top + ih,
        stroke: PALETTE.ochre,
        "stroke-width": 1.2,
        "stroke-dasharray": "3 3",
      })
    );
    svg.appendChild(
      el("text", { x: dec30x - 4, y: M.top - 7, "text-anchor": "end", fill: PALETTE.ochre, "font-size": 10, "font-weight": 700 }, "Dec 30")
    );

    epochs.forEach((ep, i) => {
      const bx = M.left + i * slot + (slot - bw) / 2;
      const by = yAt(ep.misalign_oob_pct);
      const bh = M.top + ih - by;
      const active = normEra(ep.era_group) === normEra(state.activeEra);
      const rect = el("rect", {
        x: bx,
        y: by,
        width: bw,
        height: Math.max(1, bh),
        fill: ep.id === "E6" || ep.id === "E7" ? PALETTE.teal : active ? PALETTE.navy : "rgba(13,115,119,0.52)",
      });
      bindTip(rect, `${ep.id} (${ep.dates})`, [
        ["Boundary bug fixes", `${ep.misalign_oob_pct.toFixed(1)}%`],
        ["Total commits", fmtInt(ep.commits)],
        ["Safety-gated", `${ep.any_gate_pct.toFixed(1)}%`],
      ]);
      svg.appendChild(rect);

      if (ep.id === "E4" || ep.id === "E7") {
        svg.appendChild(
          el(
            "text",
            {
              x: bx + bw / 2,
              y: by - 5,
              "text-anchor": "middle",
              fill: ep.id === "E7" ? PALETTE.teal : PALETTE.muted,
              "font-size": 10.2,
              "font-weight": 700,
              class: "svg-num",
            },
            ep.id === "E7" ? "3.8%" : "0.5%"
          )
        );
      }

      if (i === 0 || i === 3 || i === 5 || i === 6) {
        svg.appendChild(
          el("text", { x: bx + bw / 2, y: H - 10, "text-anchor": "middle", class: "svg-axis-label" }, ep.id)
        );
      }
    });

    // Subtle 7.6x annotation near E7
    svg.appendChild(
      el(
        "text",
        {
          x: M.left + 5.15 * slot,
          y: M.top + 12,
          fill: PALETTE.teal,
          "font-size": 10,
          "font-weight": 700,
        },
        "7.6× vs E4"
      )
    );
    oobWrap.appendChild(svg);

    // Populate Fig 1 technical drawer
    const tech1 = document.getElementById("tech-fig1");
    tech1.textContent = epochs
      .map(
        (e) =>
          `${e.id} (${e.dates}, #${e.issue}): ${e.commits} commits · ${e.msgs_per_hour} msgs/h · opt-in ${e.opt_in_pct}% · default-off ${e.default_off_pct}% · any gate ${e.any_gate_pct}% · reverts ${e.revert_pct}% · misalign/oob ${e.misalign_oob_pct}% · PR tags ${e.pr_tag_pct}%`
      )
      .join(" | ");
  }

  function renderMilestones() {
    const raw = DATA.narrative.milestones;
    const allItems = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.items) ? raw.items : []);
    const items = allItems.filter((m) => {
      if (state.milestoneFilter === "all") return true;
      return String(m.group || "").toLowerCase() === state.milestoneFilter.toLowerCase();
    });
    const list = document.getElementById("milestone-list");
    list.innerHTML = "";
    for (const m of items) {
      const isSyn = String(m.group || "").toLowerCase() === "synergy";
      const statusText = m.status_label || m.status || "";
      const bodyMain = m.impact || m.outcome || "";
      const bodySub = m.problem ? `Problem: ${m.problem}` : (m.why_it_matters || "");
      const card = h("article", { class: `milestone-card ${isSyn ? "is-synergy" : ""}` }, [
        h("div", { class: "milestone-meta" }, [
          h("span", { class: "milestone-group" }, `${isSyn ? "SYNERGY" : "Collective"}${m.era ? ` · ${m.era}` : ""} · ${m.date}`),
          h("span", { class: "milestone-status" }, statusText),
        ]),
        h("h4", null, m.title),
        m.metric ? h("span", { class: "milestone-metric" }, m.metric) : null,
        h("p", null, bodyMain),
        bodySub ? h("p", { class: "milestone-why" }, bodySub) : null,
      ]);
      if (m.technical_note) {
        card.appendChild(
          h("details", { class: "tech-drawer" }, [
            h("summary", null, "Technical notes, PR IDs & sources"),
            h("div", { class: "tech-drawer-body" }, [
              m.technical_note,
              m.source ? ` (${m.source})` : "",
            ]),
          ])
        );
      }
      list.appendChild(card);
    }
  }

  /* =====================================================================
     CHAPTER 2 — OBVIOUS VS NON-OBVIOUS STRIP
     ===================================================================== */
  function renderContrastStrip() {
    const ov = DATA.narrative.obvious_vs_nonobvious;
    const strip = document.getElementById("contrast-strip");
    strip.innerHTML = "";

    const buildCol = (title, items, cls, limit) =>
      h("div", { class: `contrast-col ${cls}` }, [
        h("h3", null, title),
        ...items.slice(0, limit || items.length).map((it) => {
          const titleSpan = h("span", { class: "contrast-item-title" });
          appendInlineEm(titleSpan, it.title);
          const noteP = h("p", { class: "contrast-item-note" });
          appendInlineEm(noteP, it.plain_english || it.evidence || it.note || "");
          return h("div", { class: "contrast-item" }, [
            h("div", { class: "contrast-item-head" }, [
              titleSpan,
              (it.headline_stat || it.stat)
                ? h("span", { class: "contrast-item-stat num" }, it.headline_stat || it.stat)
                : null,
            ]),
            noteP,
          ]);
        }),
      ]);

    strip.appendChild(buildCol("Obvious patterns confirmed", ov.obvious, "is-obvious", 5));
    strip.appendChild(buildCol("Counter-intuitive surprises (top 5 of 9)", ov.nonobvious, "is-surprise", 5));
  }

  /* =====================================================================
     FIGURE 2 — QUIET-GIANT PARADOX SCATTER
     ===================================================================== */
  function renderQuietGiants() {
    const wrap = document.getElementById("svg-quiet-giants");
    wrap.innerHTML = "";
    const isEff = state.f2Mode === "efficiency";
    const dimHosts = state.f2DimHosts;

    document.getElementById("fig2-title").textContent = isEff
      ? "Higher message volume predicts sharply fewer improvements per message (ρ = −0.42)"
      : "Raw volume hides two completely opposite paths to impact — quiet builders vs. brokers";
    document.getElementById("fig2-subtitle").textContent = isEff
      ? "Independent contributors with ≥1 message and ≥1 credited improvement (n = 51, Dec 16–31, 2026). Y-axis shows improvements per 100 messages (log scale for spread). Kieran Didi (92 fixes, 0 messages = ∞) noted at top-left."
      : "All 76 contributors plotted by public messages posted vs. credited improvements landed (log–log axes to span 1 to 3,000, Dec 16–31, 2026). Toggle host teams to isolate the 71 independent builders.";

    const W = 940;
    const H = isEff ? 442 : 430;
    const M = { top: isEff ? 76 : 62, right: 98, bottom: 52, left: 72 };
    const iw = W - M.left - M.right;
    const ih = H - M.top - M.bottom;

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": isEff ? "Efficiency scatter showing negative correlation with message volume" : "Output versus messages log-log scatter across 76 contributors",
    });

    // Safe log scale with +0.5 shift so zero sits cleanly on the labeled '0' tick
    const logMap = (val, minV, maxV, out0, out1) => {
      const lv = Math.log10(Math.max(minV, val));
      const l0 = Math.log10(minV);
      const l1 = Math.log10(maxV);
      return out0 + ((lv - l0) / (l1 - l0)) * (out1 - out0);
    };

    const xTicks = isEff ? [1, 10, 100, 1000, 3000] : [0, 1, 10, 100, 1000, 3000];
    const xAt = (m) => (isEff ? logMap(m, 0.8, 3500, M.left, W - M.right) : logMap(m + 0.5, 0.5, 3500, M.left, W - M.right));

    const yTicks = isEff ? [1, 10, 100, 1000, 3000] : [0, 1, 10, 100, 1000, 2000];
    const yAt = isEff
      ? (e) => logMap(e, 1, 4000, M.top + ih, M.top)
      : (c) => logMap(c + 0.5, 0.5, 2200, M.top + ih, M.top);

    // Inline color key placed HORIZONTALLY ABOVE plot grid (zero collision with dots!)
    const keyItems = [
      ["Quiet / SYNERGY", PALETTE.teal, 0],
      ["Typical independent", PALETTE.navy, 132],
      ["High chatter / low yield", PALETTE.vermilion, 286],
      ["Host teams (5)", PALETTE.slate, 456],
    ];
    keyItems.forEach(([lbl, col, offX]) => {
      const kx = M.left + offX;
      const ky = 16;
      svg.appendChild(el("circle", { cx: kx + 4, cy: ky, r: 4, fill: col }));
      svg.appendChild(el("text", { x: kx + 12, y: ky + 3.5, class: "svg-axis-label", fill: PALETTE.muted }, lbl));
    });

    // Note for Kieran Didi in efficiency view — own line below legend, zero overlap!
    if (isEff) {
      svg.appendChild(
        el(
          "text",
          { x: M.left, y: 38, "text-anchor": "start", fill: PALETTE.teal, "font-size": 10.6, "font-weight": 700 },
          "↑ Kieran Didi: 92 fixes, 0 msgs (∞ yield, off-chart left)"
        )
      );
    }

    // Gridlines
    for (const xt of xTicks) {
      const xx = xAt(xt);
      svg.appendChild(el("line", { x1: xx, x2: xx, y1: M.top, y2: M.top + ih, class: "svg-grid-line" }));
      svg.appendChild(
        el("text", { x: xx, y: M.top + ih + 17, "text-anchor": "middle", class: "svg-axis-label svg-num" }, fmtInt(xt))
      );
    }
    for (const yt of yTicks) {
      const yy = yAt(yt);
      svg.appendChild(el("line", { x1: M.left, x2: W - M.right, y1: yy, y2: yy, class: "svg-grid-line" }));
      svg.appendChild(
        el("text", { x: M.left - 8, y: yy + 3.5, "text-anchor": "end", class: "svg-axis-label svg-num" }, fmtInt(yt))
      );
    }

    // Axes lines
    svg.appendChild(el("line", { x1: M.left, x2: W - M.right, y1: M.top + ih, y2: M.top + ih, class: "svg-axis-line" }));
    svg.appendChild(el("line", { x1: M.left, x2: M.left, y1: M.top, y2: M.top + ih, class: "svg-axis-line" }));

    // Horizontal unit labels (ZERO 90-degree rotated text!)
    svg.appendChild(
      el("text", { x: M.left, y: M.top - 12, class: "svg-unit-label" }, isEff ? "Improvements per 100 messages (log scale)" : "Credited improvements (log scale, 0 at bottom)")
    );
    svg.appendChild(
      el("text", { x: M.left + iw / 2, y: H - 10, "text-anchor": "middle", class: "svg-unit-label" }, "Public messages posted on Issues #1–#106 (log scale)")
    );

    // Carefully placed direct callouts for 6 key outliers (zero overlap!)
    const callouts = isEff
      ? {
          ZUGO: { dx: 14, dy: 4, anchor: "start", note: "ZUGO (85 fixes, 3 msgs)" },
          RDK: { dx: 12, dy: -10, anchor: "start", note: "RDK (158/100)" },
          SYNERGY: { dx: -14, dy: 20, anchor: "end", note: "SYNERGY (72/100)" },
          QWEN3: { dx: -12, dy: 2, anchor: "end", note: "QWEN3 (5.3/100)" },
          KITE: { dx: -12, dy: -14, anchor: "end", note: "KITE (14.2/100)" },
        }
      : {
          ZUGO: { dx: 14, dy: 4, anchor: "start", note: "ZUGO (85, 3 msgs)" },
          "Kieran Didi": { dx: 14, dy: -12, anchor: "start", note: "Kieran Didi (92, 0 msgs)" },
          RDK: { dx: -12, dy: -14, anchor: "end", note: "RDK (301, 190 msgs)" },
          SYNERGY: { dx: -12, dy: 20, anchor: "end", note: "SYNERGY (23, 32 msgs)" },
          QWEN3: { dx: 12, dy: 16, anchor: "start", note: "QWEN3 (35, 657 msgs)" },
          KITE: { dx: 10, dy: -12, anchor: "start", note: "KITE (339, 2,383 msgs)" },
        };

    // Draw points (non-featured first, then anchors & SYNERGY on top)
    const parts = DATA.participants.filter((p) => {
      if (isEff) return p.messages > 0 && p.total_commits > 0 && p.commits_per_100_msgs !== null;
      return true;
    });
    const sortedParts = [...parts].sort((a, b) => {
      const pa = a.is_synergy ? 3 : callouts[a.name] ? 2 : a.is_internal ? 0 : 1;
      const pb = b.is_synergy ? 3 : callouts[b.name] ? 2 : b.is_internal ? 0 : 1;
      return pa - pb;
    });

    for (const p of sortedParts) {
      const cx = xAt(p.messages);
      const cy = isEff ? yAt(p.commits_per_100_msgs) : yAt(p.total_commits);

      let color = PALETTE.navy;
      let op = 0.72;
      let r = 4.5;
      if (p.is_synergy) {
        color = PALETTE.teal;
        op = 1;
        r = 7.2;
      } else if (p.is_internal) {
        color = PALETTE.slate;
        op = dimHosts ? 0.16 : 0.6;
        r = 5.2;
      } else if (p.name === "QWEN3" || (p.messages >= 150 && p.commits_per_100_msgs < 35)) {
        color = PALETTE.vermilion;
        op = 0.85;
        r = callouts[p.name] ? 6 : 4.6;
      } else if (p.is_quiet_giant) {
        color = PALETTE.teal;
        op = 0.92;
        r = callouts[p.name] ? 6 : 4.9;
      }

      if (p.is_synergy) {
        svg.appendChild(el("circle", { cx, cy, r: 10.5, fill: "none", stroke: PALETTE.teal, "stroke-width": 1.6 }));
      }
      const dot = el("circle", {
        cx,
        cy,
        r,
        fill: color,
        "fill-opacity": op,
        stroke: PALETTE.paper,
        "stroke-width": p.is_synergy ? 1.5 : 0.9,
      });
      bindTip(dot, `${p.name} (#${p.rank}${p.ext_rank ? ` · ext #${p.ext_rank}` : " · host"})`, [
        ["Role", p.archetype],
        ["Improvements", fmtInt(p.total_commits)],
        ["Messages", fmtInt(p.messages)],
        ["Per 100 msgs", p.messages === 0 ? "∞" : String(p.commits_per_100_msgs)],
        ["Active last 24h", p.active_24h ? "Yes" : "No"],
      ]);
      svg.appendChild(dot);

      const co = callouts[p.name];
      if (co && (!p.is_internal || !dimHosts)) {
        const lx = cx + co.dx;
        const ly = cy + co.dy;
        svg.appendChild(
          el("line", { x1: cx, y1: cy, x2: lx + (co.anchor === "start" ? -2 : 2), y2: ly - 3, stroke: color, "stroke-width": 0.9, "stroke-opacity": 0.65 })
        );
        svg.appendChild(
          el(
            "text",
            {
              x: lx,
              y: ly,
              "text-anchor": co.anchor,
              fill: p.is_synergy ? PALETTE.teal : p.name === "QWEN3" ? PALETTE.vermilion : PALETTE.ink,
              "font-size": 10.8,
              "font-weight": 700,
              class: "svg-num",
            },
            co.note
          )
        );
      }
    }

    // Remove old bottom-positioned duplicate legend block (now above grid)
    wrap.appendChild(svg);
  }

  /* =====================================================================
     FIGURE 3 — 38× BANG-FOR-BUCK + HIDDEN CLOUD BILL DUMBBELLS
     ===================================================================== */
  function renderCostAndBill() {
    // Panel A: Horizontal bars from $0
    const roiWrap = document.getElementById("svg-roi-bars");
    roiWrap.innerHTML = "";
    const strats = DATA.billing.strategies;
    const WA = 410;
    const HA = 240;
    const MA = { top: 22, right: 98, bottom: 30, left: 148 };
    const iwa = WA - MA.left - MA.right;
    const svgA = el("svg", {
      viewBox: `0 0 ${WA} ${HA}`,
      role: "img",
      "aria-label": "Cost per credited improvement starting at zero dollars",
    });
    const xMaxA = 7.0;
    const xA = (v) => MA.left + (v / xMaxA) * iwa;

    for (const tv of [0, 2, 4, 6]) {
      const xx = xA(tv);
      svgA.appendChild(el("line", { x1: xx, x2: xx, y1: MA.top, y2: HA - MA.bottom, class: tv === 0 ? "svg-axis-line" : "svg-grid-line" }));
      svgA.appendChild(el("text", { x: xx, y: HA - 10, "text-anchor": "middle", class: "svg-axis-label svg-num" }, `$${tv}`));
    }

    const rowHA = (HA - MA.top - MA.bottom) / strats.length;
    strats.forEach((s, i) => {
      const cy = MA.top + i * rowHA + rowHA / 2;
      const bh = 28;
      const col = s.color_key === "teal" ? PALETTE.teal : s.color_key === "navy" ? PALETTE.navy : PALETTE.vermilion;

      svgA.appendChild(
        el("text", { x: MA.left - 10, y: cy - 2, "text-anchor": "end", class: "svg-callout-label" }, s.label)
      );
      svgA.appendChild(
        el("text", { x: MA.left - 10, y: cy + 12, "text-anchor": "end", class: "svg-muted-label" }, `${s.credits} credited fixes`)
      );

      if (s.usd_per_commit === 0) {
        svgA.appendChild(el("circle", { cx: xA(0), cy, r: 5.5, fill: col }));
        svgA.appendChild(
          el("text", { x: xA(0) + 12, y: cy + 4, fill: col, "font-size": 11.5, "font-weight": 700, class: "svg-num" }, "$0.00 / fix")
        );
      } else {
        const bw = xA(s.usd_per_commit) - xA(0);
        const bar = el("rect", { x: xA(0), y: cy - bh / 2, width: Math.max(3, bw), height: bh, fill: col, class: "kinetic-bar" });
        bindTip(bar, s.label, [
          ["Actual Modal spend", fmtUsd(s.modal_usd)],
          ["Local log estimate", fmtUsd(s.local_usd)],
          ["Per credited fix", fmtUsd(s.usd_per_commit)],
          ["Credits", s.credits],
        ]);
        svgA.appendChild(bar);
        svgA.appendChild(
          el(
            "text",
            { x: xA(s.usd_per_commit) + 7, y: cy + 4, fill: col, "font-size": 11.5, "font-weight": 700, class: "svg-num" },
            fmtUsd(s.usd_per_commit) + (s.color_key === "vermilion" ? " (38× CPU)" : "")
          )
        );
      }
    });
    roiWrap.appendChild(svgA);

    // Panel B: Connected horizontal dumbbell gap plot (Estimated vs Actual)
    const billWrap = document.getElementById("svg-bill-dumbbells");
    billWrap.innerHTML = "";
    const gaps = [
      {
        label: "TOTAL PORTFOLIO",
        detail: "All 10 apps (136 jobs)",
        estimated_usd: 36.69,
        actual_usd: 52.51,
        ratio: 1.43,
        isTotal: true,
      },
      ...DATA.billing.billing_gaps,
    ];
    const WB = 540;
    const HB = 270;
    const MB = { top: 28, right: 92, bottom: 32, left: 205 };
    const iwb = WB - MB.left - MB.right;
    const svgB = el("svg", {
      viewBox: `0 0 ${WB} ${HB}`,
      role: "img",
      "aria-label": "Dumbbell plot comparing estimated runtime log dollars versus actual Modal cloud bill",
    });

    const xMaxB = 56;
    const xB = (v) => MB.left + (v / xMaxB) * iwb;

    for (const tv of [0, 15, 30, 45]) {
      const xx = xB(tv);
      svgB.appendChild(el("line", { x1: xx, x2: xx, y1: MB.top, y2: HB - MB.bottom, class: tv === 0 ? "svg-axis-line" : "svg-grid-line" }));
      svgB.appendChild(el("text", { x: xx, y: HB - 10, "text-anchor": "middle", class: "svg-axis-label svg-num" }, `$${tv}`));
    }

    // Inline key at top
    svgB.appendChild(el("circle", { cx: MB.left, cy: 11, r: 4, fill: PALETTE.slate }));
    svgB.appendChild(el("text", { x: MB.left + 8, y: 14.5, class: "svg-muted-label" }, "Estimated log"));
    svgB.appendChild(el("circle", { cx: MB.left + 98, cy: 11, r: 4, fill: PALETTE.navy }));
    svgB.appendChild(el("text", { x: MB.left + 106, y: 14.5, class: "svg-muted-label" }, "Actual Modal bill"));
    svgB.appendChild(el("line", { x1: MB.left + 206, x2: MB.left + 224, y1: 11, y2: 11, stroke: PALETTE.vermilion, "stroke-width": 2.4 }));
    svgB.appendChild(el("text", { x: MB.left + 230, y: 14.5, class: "svg-muted-label" }, "Billing gap"));

    const rowHB = (HB - MB.top - MB.bottom) / gaps.length;
    gaps.forEach((g, i) => {
      const cy = MB.top + i * rowHB + rowHB / 2;
      if (g.isTotal) {
        svgB.appendChild(el("rect", { x: 0, y: cy - rowHB / 2 + 2, width: WB, height: rowHB - 4, fill: PALETTE.band }));
      }
      svgB.appendChild(
        el(
          "text",
          {
            x: MB.left - 10,
            y: cy + 3.5,
            "text-anchor": "end",
            fill: g.isTotal ? PALETTE.navy : PALETTE.ink,
            "font-size": 10.6,
            "font-weight": g.isTotal ? 700 : 600,
          },
          g.label
        )
      );

      const xEst = xB(g.estimated_usd);
      const xAct = xB(g.actual_usd);

      const seg = el("line", {
        x1: xEst,
        x2: Math.max(xEst + 2, xAct),
        y1: cy,
        y2: cy,
        stroke: PALETTE.vermilion,
        "stroke-width": g.isTotal ? 4 : 2.8,
      });
      const cEst = el("circle", { cx: xEst, cy, r: g.isTotal ? 5.2 : 4, fill: PALETTE.slate });
      const cAct = el("circle", { cx: xAct, cy, r: g.isTotal ? 5.6 : 4.4, fill: PALETTE.navy });

      for (const node of [seg, cEst, cAct]) {
        bindTip(node, g.label, [
          ["Details", g.detail],
          ["Estimated log", fmtUsd(g.estimated_usd)],
          ["Actual Modal bill", fmtUsd(g.actual_usd)],
          ["Multiplier", `${g.ratio.toFixed(2)}× (+${fmtUsd(g.actual_usd - g.estimated_usd)})`],
        ]);
      }

      svgB.appendChild(seg);
      svgB.appendChild(cEst);
      svgB.appendChild(cAct);

      svgB.appendChild(
        el(
          "text",
          {
            x: xAct + 9,
            y: cy + 3.5,
            fill: g.ratio >= 1.7 ? PALETTE.vermilion : PALETTE.navy,
            "font-size": 10.5,
            "font-weight": 700,
            class: "svg-num",
          },
          g.isTotal ? `$52.51 (${g.ratio.toFixed(2)}×)` : `${g.ratio.toFixed(2)}×`
        )
      );
    });

    billWrap.appendChild(svgB);
  }

  /* =====================================================================
     FIGURE 4 — FOUR TIMES INTUITION LIED (4-TAB EMPIRICAL DECK)
     ===================================================================== */
  function renderIntuitionDeck() {
    const d = DATA.intuition[state.f4Tab];
    document.getElementById("fig4-title").textContent = d.headline;
    document.getElementById("fig4-subtitle").textContent = d.subtitle;
    document.getElementById("fig4-source").textContent = `Source: ${d.source}`;
    document.getElementById("tech-fig4").textContent = d.technical_note;

    const extra = document.getElementById("fig4-extra");
    extra.innerHTML = "";
    const wrap = document.getElementById("svg-intuition");
    wrap.innerHTML = "";

    if (state.f4Tab === "seed_flip") {
      const W = 820;
      const H = 250;
      const M = { top: 28, right: 120, bottom: 38, left: 175 };
      const iw = W - M.left - M.right;
      const ih = H - M.top - M.bottom;
      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Three trial sign flip with pooled 95 percent confidence interval" });
      const minX = -0.04;
      const maxX = 0.045;
      const xAt = (v) => M.left + ((v - minX) / (maxX - minX)) * iw;

      for (const tv of [-0.04, -0.02, 0, 0.02, 0.04]) {
        const xx = xAt(tv);
        svg.appendChild(el("line", { x1: xx, x2: xx, y1: M.top, y2: M.top + ih, class: tv === 0 ? "svg-zero-line" : "svg-grid-line" }));
        svg.appendChild(el("text", { x: xx, y: H - 14, "text-anchor": "middle", class: "svg-axis-label svg-num" }, tv === 0 ? "0.00 (no change)" : fmtSigned(tv, 2)));
      }
      svg.appendChild(el("text", { x: M.left, y: 15, class: "svg-unit-label" }, "Score change (new vs. baseline) with 95% confidence interval whiskers"));

      const rowH = ih / d.rows.length;
      d.rows.forEach((r, i) => {
        const cy = M.top + i * rowH + rowH / 2;
        if (r.type === "pooled") {
          svg.appendChild(el("rect", { x: 0, y: cy - rowH / 2 + 2, width: W, height: rowH - 4, fill: PALETTE.band }));
        }
        const col = r.type === "flip" ? PALETTE.vermilion : r.type === "pooled" ? PALETTE.navy : PALETTE.teal;
        svg.appendChild(el("text", { x: M.left - 12, y: cy + 4, "text-anchor": "end", fill: r.type === "pooled" ? PALETTE.navy : PALETTE.ink, "font-size": 11.5, "font-weight": r.type === "pooled" ? 700 : 600 }, r.label));

        const wh = el("line", { x1: xAt(r.ci_low), x2: xAt(r.ci_high), y1: cy, y2: cy, stroke: col, "stroke-width": r.type === "pooled" ? 3 : 2 });
        svg.appendChild(wh);
        svg.appendChild(el("line", { x1: xAt(r.ci_low), x2: xAt(r.ci_low), y1: cy - 5, y2: cy + 5, stroke: col, "stroke-width": 1.6 }));
        svg.appendChild(el("line", { x1: xAt(r.ci_high), x2: xAt(r.ci_high), y1: cy - 5, y2: cy + 5, stroke: col, "stroke-width": 1.6 }));
        const dot = el("circle", { cx: xAt(r.delta), cy, r: r.type === "pooled" ? 6 : 5, fill: col });
        bindTip(dot, r.label, [
          ["Mean change", fmtSigned(r.delta, 4)],
          ["95% CI", `[${fmtSigned(r.ci_low, 4)}, ${fmtSigned(r.ci_high, 4)}]`],
          ["Baseline → New", `${r.base.toFixed(4)} → ${r.new.toFixed(4)}`],
        ]);
        svg.appendChild(dot);

        svg.appendChild(
          el("text", { x: xAt(r.ci_high) + 10, y: cy + 4, fill: col, "font-size": 11, "font-weight": 700, class: "svg-num" }, `${fmtSigned(r.delta, 4)}${r.type === "flip" ? " (flip)" : ""}`)
        );
      });
      wrap.appendChild(svg);
      extra.appendChild(h("div", { class: "ci-callout" }, [h("strong", null, "How to read these bars: "), d.ci_note]));
    } else if (state.f4Tab === "micro_macro") {
      const W = 860;
      const H = 265;
      const M = { top: 28, right: 115, bottom: 38, left: 225 };
      const iw = W - M.left - M.right;
      const ih = H - M.top - M.bottom;
      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Runtime change in milliseconds comparing isolated step timing versus whole run" });
      const minX = -230;
      const maxX = 45;
      const xAt = (v) => M.left + ((v - minX) / (maxX - minX)) * iw;

      for (const tv of [-150, -100, -50, 0, 25]) {
        const xx = xAt(tv);
        svg.appendChild(el("line", { x1: xx, x2: xx, y1: M.top, y2: M.top + ih, class: tv === 0 ? "svg-zero-line" : "svg-grid-line" }));
        svg.appendChild(el("text", { x: xx, y: H - 14, "text-anchor": "middle", class: "svg-axis-label svg-num" }, tv === 0 ? "0 ms" : `${tv > 0 ? "+" : "−"}${Math.abs(tv)}`));
      }
      svg.appendChild(el("text", { x: M.left, y: 15, class: "svg-unit-label" }, "← Faster (negative ms)   |   Slower (positive ms) →"));

      const rowH = ih / d.bars.length;
      d.bars.forEach((b, i) => {
        const cy = M.top + i * rowH + rowH / 2;
        const col = b.kind === "win" ? PALETTE.teal : b.kind === "micro" ? PALETTE.ochre : PALETTE.vermilion;
        const x0 = xAt(0);
        const xv = xAt(b.ms);
        svg.appendChild(el("text", { x: M.left - 12, y: cy + 4, "text-anchor": "end", class: "svg-callout-label" }, b.label));
        const bar = el("rect", { x: Math.min(x0, xv), y: cy - 11, width: Math.max(2, Math.abs(xv - x0)), height: 22, fill: col });
        bindTip(bar, b.label, [["Runtime delta", `${fmtSigned(b.ms, 1)} ms`], ["Outcome", b.note]]);
        svg.appendChild(bar);
        svg.appendChild(
          el("text", { x: b.ms < 0 ? xv - 7 : xv + 7, y: cy + 4, "text-anchor": b.ms < 0 ? "end" : "start", fill: col, "font-size": 10.8, "font-weight": 700, class: "svg-num" }, `${fmtSigned(b.ms, 1)} ms`)
        );
      });
      wrap.appendChild(svg);
    } else if (state.f4Tab === "memory_rewrite") {
      const grid = h("div", { class: "dual-panel-grid" }, [
        h("div", null, [h("p", { class: "subpanel-head" }, "A. Added kernel runtime (ms, starts at 0)"), h("div", { id: "mr-left" })]),
        h("div", null, [h("p", { class: "subpanel-head" }, "B. Safety-check fold overhead (%, starts at 0%)"), h("div", { id: "mr-right" })]),
      ]);
      wrap.appendChild(grid);

      const renderMiniBars = (id, rows, maxV, unit, valKey) => {
        const host = document.getElementById(id);
        const W = 440;
        const H = 165;
        const M = { top: 18, right: 86, bottom: 28, left: 196 };
        const iw = W - M.left - M.right;
        const ih = H - M.top - M.bottom;
        const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": unit });
        const xAt = (v) => M.left + (v / maxV) * iw;
        for (const t of [0, maxV / 2, maxV]) {
          const xx = xAt(t);
          svg.appendChild(el("line", { x1: xx, x2: xx, y1: M.top, y2: M.top + ih, class: t === 0 ? "svg-axis-line" : "svg-grid-line" }));
          svg.appendChild(el("text", { x: xx, y: H - 9, "text-anchor": "middle", class: "svg-axis-label svg-num" }, unit === "ms" ? `${Math.round(t)} ms` : `${t.toFixed(1)}%`));
        }
        const rh = ih / rows.length;
        rows.forEach((r, i) => {
          const cy = M.top + i * rh + rh / 2;
          const col = r.kind === "win" ? PALETTE.teal : PALETTE.vermilion;
          svg.appendChild(el("text", { x: M.left - 8, y: cy + 4, "text-anchor": "end", class: "svg-callout-label" }, r.label));
          const bar = el("rect", { x: xAt(0), y: cy - 12, width: Math.max(2, xAt(r[valKey]) - xAt(0)), height: 24, fill: col });
          bindTip(bar, r.label, [["Value", unit === "ms" ? `+${r[valKey].toFixed(2)} ms` : `+${r[valKey].toFixed(2)}%`], ["Detail", r.note]]);
          svg.appendChild(bar);
          svg.appendChild(el("text", { x: xAt(r[valKey]) + 7, y: cy + 4, fill: col, "font-size": 11, "font-weight": 700, class: "svg-num" }, unit === "ms" ? `+${r[valKey].toFixed(1)} ms` : `+${r[valKey].toFixed(2)}%`));
        });
        host.appendChild(svg);
      };
      renderMiniBars("mr-left", d.kernel_bars, 35, "ms", "ms");
      renderMiniBars("mr-right", d.hoist_bars, 2.0, "%", "pct");
    } else if (state.f4Tab === "decoupled") {
      const grid = h("div", { class: "dual-panel-grid" }, [
        h("div", null, [h("p", { class: "subpanel-head" }, "A. Actual cloud cost per trial (USD, starts at $0)"), h("div", { id: "dc-cost" })]),
        h("div", null, [h("p", { class: "subpanel-head" }, "B. Flagship GPU seconds held per trial (starts at 0s)"), h("div", { id: "dc-time" })]),
      ]);
      wrap.appendChild(grid);

      const renderMini = (id, key, maxV, fmt) => {
        const host = document.getElementById(id);
        const W = 440;
        const H = 175;
        const M = { top: 18, right: 86, bottom: 28, left: 170 };
        const iw = W - M.left - M.right;
        const ih = H - M.top - M.bottom;
        const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": key });
        const xAt = (v) => M.left + (v / maxV) * iw;
        for (const t of [0, maxV / 2, maxV]) {
          const xx = xAt(t);
          svg.appendChild(el("line", { x1: xx, x2: xx, y1: M.top, y2: M.top + ih, class: t === 0 ? "svg-axis-line" : "svg-grid-line" }));
          svg.appendChild(el("text", { x: xx, y: H - 9, "text-anchor": "middle", class: "svg-axis-label svg-num" }, fmt(t)));
        }
        const rh = ih / d.cost_bars.length;
        d.cost_bars.forEach((r, i) => {
          const cy = M.top + i * rh + rh / 2;
          const col = r.kind === "win" ? PALETTE.teal : PALETTE.vermilion;
          const isSplit = r.kind === "win";
          svg.appendChild(el("text", { x: M.left - 10, y: cy - 2, "text-anchor": "end", class: "svg-callout-label" }, isSplit ? "Decoupled" : "Coupled"));
          svg.appendChild(el("text", { x: M.left - 10, y: cy + 12, "text-anchor": "end", class: "svg-muted-label" }, isSplit ? "(GPU folds, CPU scores)" : "(GPU does both)"));
          const bar = el("rect", { x: xAt(0), y: cy - 12, width: Math.max(2, xAt(r[key]) - xAt(0)), height: 24, fill: col });
          bindTip(bar, r.label, [["Cost/trial", fmtUsd(r.usd)], ["GPU seconds", `${r.gpu_s}s`], ["Detail", r.note]]);
          svg.appendChild(bar);
          svg.appendChild(el("text", { x: xAt(r[key]) + 7, y: cy + 4, fill: col, "font-size": 11, "font-weight": 700, class: "svg-num" }, fmt(r[key])));
        });
        host.appendChild(svg);
      };
      renderMini("dc-cost", "usd", 2.4, (v) => "$" + v.toFixed(2));
      renderMini("dc-time", "gpu_s", 1100, (v) => `${Math.round(v)}s`);
      extra.appendChild(h("div", { class: "ci-callout" }, `Splitting heavy GPU folding from cheap CPU scoring cut actual cost by ${d.savings_ratio.toFixed(2)}× per trial and freed ${d.gpu_time_ratio.toFixed(2)}× of GPU wall time.`));
    }
  }

  /* =====================================================================
     FIGURE 5 — DON'T CROWD THE SAME LANE (SORTED HORIZONTAL BARS FROM 0%)
     ===================================================================== */
  function renderLaneBars() {
    const wrap = document.getElementById("svg-lane-bars");
    wrap.innerHTML = "";
    const tracks = DATA.speedup_tracks;
    const W = 900;
    const H = 310;
    const M = { top: 24, right: 165, bottom: 32, left: 175 };
    const iw = W - M.left - M.right;
    const ih = H - M.top - M.bottom;
    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": "Sorted horizontal bars of 8-bit speedup gains from Dec 24 to Dec 31 across ten benchmark tracks",
    });

    const xMax = 50;
    const xAt = (v) => M.left + (v / xMax) * iw;
    for (const tv of [0, 10, 20, 30, 40, 50]) {
      const xx = xAt(tv);
      svg.appendChild(el("line", { x1: xx, x2: xx, y1: M.top, y2: M.top + ih, class: tv === 0 ? "svg-axis-line" : "svg-grid-line" }));
      svg.appendChild(el("text", { x: xx, y: H - 10, "text-anchor": "middle", class: "svg-axis-label svg-num" }, `+${tv}%`));
    }
    svg.appendChild(el("text", { x: M.left, y: 14, class: "svg-unit-label" }, "8-bit dense speedup gain (%, Dec 24 → Dec 30–31, 2026)"));

    const rowH = ih / tracks.length;
    tracks.forEach((t, i) => {
      const cy = M.top + i * rowH + rowH / 2;
      const col = t.is_synergy_crowded
        ? PALETTE.vermilion
        : t.gain_pct >= 30
        ? PALETTE.teal
        : t.gain_pct < 6
        ? PALETTE.slate
        : PALETTE.navy;

      svg.appendChild(
        el(
          "text",
          {
            x: M.left - 10,
            y: cy + 3.5,
            "text-anchor": "end",
            fill: t.is_synergy_crowded ? PALETTE.vermilion : PALETTE.ink,
            "font-size": 11.2,
            "font-weight": t.is_synergy_crowded || t.gain_pct >= 30 ? 700 : 500,
          },
          t.model
        )
      );
      const bar = el("rect", {
        x: xAt(0),
        y: cy - 8,
        width: Math.max(2, xAt(t.gain_pct) - xAt(0)),
        height: 16,
        fill: col,
        class: "kinetic-bar",
      });
      bindTip(bar, t.model, [
        ["Weekly gain", `+${t.gain_pct.toFixed(1)}%`],
        ["Speedup", `${t.start_speedup.toFixed(2)}× → ${t.end_speedup.toFixed(2)}×`],
        ["Window", `${t.start_date} → ${t.end_date}`],
        ["Accuracy", `${t.accuracy_start || "?"} → ${t.accuracy_end || "?"}`],
      ]);
      svg.appendChild(bar);
      svg.appendChild(
        el(
          "text",
          {
            x: xAt(t.gain_pct) + 7,
            y: cy + 3.5,
            fill: col,
            "font-size": 10.6,
            "font-weight": 700,
            class: "svg-num",
          },
          `+${t.gain_pct.toFixed(1)}%${t.is_synergy_crowded ? " · SYNERGY 52% here" : ""}`
        )
      );
    });
    wrap.appendChild(svg);

    document.getElementById("tech-fig5").textContent = tracks
      .map((t) => `${t.model}: ${t.start_speedup.toFixed(2)}× → ${t.end_speedup.toFixed(2)}× (+${t.gain_pct.toFixed(1)}%, ${t.end_date})`)
      .join(" | ");
  }

  /* =====================================================================
     CHAPTER 3 — SEARCHABLE / FILTERABLE / SORTABLE 76-CONTRIBUTOR TABLE
     ===================================================================== */
  function getFilteredContributors() {
    const q = state.tblSearch.trim().toLowerCase();
    return DATA.participants
      .filter((p) => {
        if (state.tblFilter === "ext" && p.is_internal) return false;
        if (state.tblFilter === "int" && !p.is_internal) return false;
        if (state.tblFilter === "active" && !p.active_24h) return false;
        if (state.tblFilter === "quiet" && !p.is_quiet_giant) return false;
        if (q) {
          const hay = `${p.name} ${p.github_login} ${p.archetype} ${p.earlier_name}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const col = state.tblSortCol;
        const dir = state.tblSortDir === "asc" ? 1 : -1;
        if (col === "commits_per_100_msgs") {
          const va = a.messages === 0 && a.total_commits > 0 ? Infinity : a.commits_per_100_msgs ?? -1;
          const vb = b.messages === 0 && b.total_commits > 0 ? Infinity : b.commits_per_100_msgs ?? -1;
          if (va === vb) return a.name.localeCompare(b.name);
          return va > vb ? dir : -dir;
        }
        if (col === "active_24h") {
          const va = a.active_24h ? 1 : 0;
          const vb = b.active_24h ? 1 : 0;
          if (va === vb) return b.total_commits - a.total_commits;
          return (va - vb) * dir;
        }
        const va = a[col];
        const vb = b[col];
        if (typeof va === "string") return va.localeCompare(vb) * dir;
        if (va === vb) return a.rank - b.rank;
        return (va - vb) * dir;
      });
  }

  function renderContributorTable() {
    const rows = getFilteredContributors();
    const tbody = document.getElementById("contrib-tbody");
    tbody.innerHTML = "";

    const maxCommits = Math.max(1, ...rows.map((r) => r.total_commits));
    const maxMsgs = Math.max(1, ...rows.map((r) => r.messages));

    document.getElementById("table-count").textContent =
      `Showing ${rows.length} of ${DATA.participants.length} contributors · Inline bars scaled from 0 to current view max (${fmtInt(maxCommits)} improvements, ${fmtInt(maxMsgs)} messages).`;

    if (!rows.length) {
      tbody.appendChild(
        h("tr", null, [
          h("td", { colspan: "7", class: "table-empty" }, "No contributors match the current search and filter."),
        ])
      );
      return;
    }

    for (const p of rows) {
      const trCls = p.is_synergy ? "is-synergy" : p.is_internal ? "is-internal" : "";
      const roleCls =
        p.is_synergy || p.is_quiet_giant
          ? "is-teal"
          : p.archetype === "High-Volume / Low-Yield"
          ? "is-vermilion"
          : p.is_internal
          ? "is-navy"
          : "";
      const effLabel = p.messages === 0 && p.total_commits > 0 ? "∞" : p.commits_per_100_msgs === null ? "—" : p.commits_per_100_msgs.toFixed(1);
      const isNoisy = p.name === "QWEN3" || (p.messages >= 150 && p.commits_per_100_msgs !== null && p.commits_per_100_msgs < 35);

      tbody.appendChild(
        h("tr", { class: trCls }, [
          h("td", { class: "num" }, `#${p.rank}`),
          h("td", null, [
            h("strong", null, p.name),
            p.earlier_name ? h("span", { style: "color:#545A62; font-size:0.76rem; margin-left:0.35rem;" }, `(ex-${p.earlier_name})`) : null,
          ]),
          h("td", null, h("span", { class: `role-tag ${roleCls}` }, p.archetype)),
          h("td", { class: "num" }, [
            h("div", { class: "bar-cell" }, [
              h("span", null, fmtInt(p.total_commits)),
              h("span", { class: "inline-bar-track" }, [
                h("span", { class: "inline-bar-fill", style: `width:${(p.total_commits / maxCommits) * 100}%` }),
              ]),
            ]),
          ]),
          h("td", { class: "num" }, [
            h("div", { class: "bar-cell" }, [
              h("span", null, fmtInt(p.messages)),
              h("span", { class: "inline-bar-track" }, [
                h("span", {
                  class: `inline-bar-fill ${isNoisy ? "is-vermilion-bar" : ""}`,
                  style: `width:${(p.messages / maxMsgs) * 100}%`,
                }),
              ]),
            ]),
          ]),
          h("td", { class: "num" }, effLabel),
          h("td", null, p.active_24h ? "Active" : "Quiet"),
        ])
      );
    }

    document.querySelectorAll("#contrib-table thead th").forEach((th) => {
      th.classList.toggle("is-sorted", th.dataset.sort === state.tblSortCol);
    });
  }

  /* =====================================================================
     CHAPTER 4 — FUTURE SWARMS BLUEPRINT + AUTHOR PLUG + COLOPHON
     ===================================================================== */
  function renderBlueprint() {
    const bp = DATA.narrative.future_blueprint;
    const host = document.getElementById("blueprint-content");
    host.innerHTML = "";

    if (state.bpLens === "side") {
      const tbl = h("table", { class: "side-by-side-table" }, [
        h("thead", null, [
          h("tr", null, [
            h("th", null, "Design Dimension"),
            h("th", null, "AI Agent Architectures"),
            h("th", null, "Biology & Life Sciences Discovery"),
          ]),
        ]),
        h(
          "tbody",
          null,
          bp.side_by_side.map((r) =>
            h("tr", null, [
              h("td", null, h("strong", null, r.dimension)),
              h("td", null, r.ai_swarm || r.ai || ""),
              h("td", null, r.bio_life_sciences || r.bio || ""),
            ])
          )
        ),
      ]);
      host.appendChild(tbl);
    } else {
      const list = state.bpLens === "bio" ? bp.bio_life_sciences : bp.ai_swarms;
      const isBio = state.bpLens === "bio";
      const grid = h("div", { class: "blueprint-grid" });
      for (const item of list) {
        const card = h("article", { class: `blueprint-card ${isBio ? "is-bio" : ""}` }, [
          h("p", { class: "blueprint-domain" }, isBio ? "Biology & Life Sciences" : "AI Agent Swarms"),
          h("h3", null, item.title || item.principle),
          h("p", null, item.action || item.design_rule || item.principle || ""),
          h("p", { class: "blueprint-evidence" }, [h("strong", null, "Evidence: "), item.evidence]),
        ]);
        if (item.technical_note) {
          card.appendChild(
            h("details", { class: "tech-drawer" }, [
              h("summary", null, "Supporting metrics & sources"),
              h("div", { class: "tech-drawer-body" }, item.technical_note),
            ])
          );
        }
        grid.appendChild(card);
      }
      host.appendChild(grid);
    }

    // Author plug aside (renders story-architect's exact author_plug from #57)
    const plugHost = document.getElementById("author-plug");
    plugHost.innerHTML = "";
    const plug = DATA.narrative.author_plug;
    if (plug) {
      plugHost.appendChild(h("p", { class: "author-plug-kicker" }, plug.kicker || "Marginalia · Related Reading"));
      if (plug.headline) plugHost.appendChild(h("h3", { style: "margin:0 0 0.45rem; font-size:1.08rem;" }, plug.headline));
      plugHost.appendChild(h("p", null, plug.intro));
      const plugItems = plug.items || plug.links || [];
      const ul = h("ul", { class: "author-plug-links" });
      for (const link of plugItems) {
        const isPaper = String(link.url || "").includes("agenticls.github.io");
        const primaryHref = isPaper
          ? "./assets/160_Patients_Are_Waiting_From_Swarms_to_Synergy.pdf"
          : link.url;
        ul.appendChild(
          h("li", null, [
            link.kind ? h("span", { class: "author-plug-kind" }, link.kind) : null,
            h("a", { href: primaryHref, target: "_blank", rel: "noopener noreferrer" }, link.title),
            isPaper
              ? h("span", { style: "display:block; margin-top:0.2rem; font-size:0.78rem;" }, [
                  h(
                    "a",
                    {
                      href: "./assets/160_Patients_Are_Waiting_From_Swarms_to_Synergy.pdf",
                      target: "_blank",
                      rel: "noopener noreferrer",
                      style: "color:#0D7377; font-weight:700;",
                    },
                    "Paper #160 (PDF) ↗"
                  ),
                  " · ",
                  h(
                    "a",
                    {
                      href: "https://agenticls.github.io/",
                      target: "_blank",
                      rel: "noopener noreferrer",
                      style: "color:#0F2942;",
                    },
                    "agenticls.github.io"
                  ),
                  " (AgenticLS Workshop @ NeurIPS 2026, Sydney)",
                ])
              : null,
            link.subtitle ? h("span", { class: "author-plug-note", style: "font-weight:600; color:#17191C;" }, link.subtitle) : null,
            link.note ? h("span", { class: "author-plug-note" }, link.note) : null,
          ])
        );
      }
      plugHost.appendChild(ul);
      if (plug.signoff) {
        plugHost.appendChild(h("p", { class: "author-plug-signoff" }, plug.signoff));
      }
      plugHost.appendChild(
        h(
          "p",
          { style: "margin:0.45rem 0 0; font-family:var(--sans); font-size:0.79rem; color:#545A62; max-width:none;" },
          [
            "With genuine gratitude to ",
            h("strong", null, "Sergey Ovchinnikov (@sokrypton)"),
            " for launching ",
            h("a", { href: "https://github.com/sokrypton/colabfold-agents", target: "_blank", rel: "noopener noreferrer", style: "color:#0F2942; font-weight:600;" }, "colabfold-agents"),
            " (",
            h("a", { href: "https://sokrypton.github.io/colabfold-agents/", target: "_blank", rel: "noopener noreferrer", style: "color:#0F2942;" }, "live leaderboard"),
            ") and giving those theoretical ideas a real scientific arena to be stress-tested in public.",
          ]
        )
      );
    }

    // Colophon
    const col = DATA.narrative.colophon || {};
    const cHost = document.getElementById("colophon");
    cHost.innerHTML = "";
    if (Array.isArray(col.snapshot_ids)) {
      cHost.appendChild(
        h("div", { class: "colophon-grid" }, [
          h("div", null, [
            h("p", { style: "margin:0 0 0.35rem;" }, [h("strong", null, col.title || "Data Provenance"), " — ", col.summary || ""]),
            h("ul", { class: "colophon-list" }, col.snapshot_ids.map((s) => h("li", null, s))),
          ]),
          h("div", null, [
            h("p", { style: "margin:0 0 0.35rem;" }, h("strong", null, "Key Caveats & Visualization Standards")),
            h("ul", { class: "colophon-list" }, [
              ...(col.caveats || []).map((c) => h("li", null, c)),
              h("li", null, "Charts strictly follow Saloni Dattani's checklist: horizontal text only, direct labels, zero-baseline bars, zero trend arrows, explicit dumbbell gaps, and Okabe–Ito/Saloni color-blind-safe hues."),
            ]),
          ]),
        ])
      );
    } else {
      cHost.appendChild(
        h("div", { class: "colophon-grid" }, [
          h("div", null, [
            h("p", null, [h("strong", null, "Snapshot & Data Provenance: "), col.snapshot || ""]),
            h("p", null, [h("strong", null, "Cloud Billing Window: "), col.billing_window || ""]),
          ]),
          h("div", null, [
            h("p", null, [h("strong", null, "Verification: "), col.audit_note || ""]),
            h("p", null, [h("strong", null, "Visualization Standards: "), col.design_note || ""]),
          ]),
        ])
      );
    }
  }

  /* =====================================================================
     EVENT BINDINGS & BOOTSTRAP
     ===================================================================== */
  function bindEvents() {
    document.querySelectorAll("[data-cohort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cohort = btn.dataset.cohort;
        renderHero();
      });
    });

    document.querySelectorAll("[data-ms-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.milestoneFilter = btn.dataset.msFilter;
        document.querySelectorAll("[data-ms-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderMilestones();
      });
    });

    document.querySelectorAll("[data-f2-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.f2Mode = btn.dataset.f2Mode;
        document.querySelectorAll("[data-f2-mode]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        renderQuietGiants();
      });
    });

    const hostBtn = document.getElementById("fig2-host-toggle");
    hostBtn.addEventListener("click", () => {
      state.f2DimHosts = !state.f2DimHosts;
      hostBtn.classList.toggle("is-active", state.f2DimHosts);
      hostBtn.setAttribute("aria-pressed", String(state.f2DimHosts));
      hostBtn.textContent = state.f2DimHosts ? "Show 5 Host Teams" : "Dim 5 Host Teams";
      renderQuietGiants();
    });

    document.querySelectorAll("[data-f4-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.f4Tab = btn.dataset.f4Tab;
        document.querySelectorAll("[data-f4-tab]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        renderIntuitionDeck();
      });
    });

    document.getElementById("contrib-search").addEventListener("input", (e) => {
      state.tblSearch = e.target.value;
      renderContributorTable();
    });

    document.querySelectorAll("[data-tbl-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tblFilter = btn.dataset.tblFilter;
        document.querySelectorAll("[data-tbl-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderContributorTable();
      });
    });

    document.querySelectorAll("#contrib-table thead th").forEach((th) => {
      th.addEventListener("click", () => {
        const col = th.dataset.sort;
        if (state.tblSortCol === col) {
          state.tblSortDir = state.tblSortDir === "asc" ? "desc" : "asc";
        } else {
          state.tblSortCol = col;
          state.tblSortDir = col === "name" || col === "archetype" || col === "rank" ? "asc" : "desc";
        }
        renderContributorTable();
      });
    });

    document.querySelectorAll("[data-bp-lens]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bpLens = btn.dataset.bpLens;
        document.querySelectorAll("[data-bp-lens]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        renderBlueprint();
      });
    });
  }

  /* =====================================================================
     SCREENING ROOM — Feature Explainer + 5-Film Comedy Festival (1 Slot!)
     ===================================================================== */
  function buildVideoFacade(video) {
    const wrap = h("div", { class: "video-facade-wrap" });
    const thumbUrl = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
    const btn = h(
      "button",
      {
        type: "button",
        class: "video-facade-btn",
        "aria-label": `Play ${video.title} (${video.duration || "video"})`,
        onclick: () => {
          wrap.innerHTML = "";
          wrap.appendChild(
            h("iframe", {
              class: "video-iframe",
              src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0`,
              title: video.title,
              allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
              allowfullscreen: "true",
              loading: "eager",
            })
          );
        },
      },
      [
        h("img", { src: thumbUrl, alt: `${video.title} video thumbnail`, loading: "lazy" }),
        h("div", { class: "video-facade-scrim" }, [
          h("span", { class: "play-pill" }, ["▶ Play film"]),
        ]),
        h("div", { class: "facade-meta-strip" }, [
          h("span", null, video.format || video.model_group || "Companion film"),
          h("span", null, video.duration || ""),
        ]),
      ]
    );
    wrap.appendChild(btn);
    return wrap;
  }

  function renderFeaturedPick() {
    const host = document.getElementById("featured-pick-mount");
    if (!host || !VIDEOS) return;
    host.innerHTML = "";
    const pick = (VIDEOS.comedy_festival || []).find((f) => f.featured && f.id);
    if (!pick) return;

    host.appendChild(
      h("aside", { class: "featured-band" }, [
        buildVideoFacade({
          ...pick,
          title: "Swarms in the Wild: A Field Study (with Exhibits)",
          format: "Featured Pick · Audubon Satire",
        }),
        h("div", null, [
          h("p", { class: "featured-band-kicker" }, "Featured Pick · Claude (Opus 5.5) · 4:49"),
          h("h2", { class: "featured-band-title" }, "Swarms in the Wild: A Field Study (with Exhibits)"),
          h(
            "p",
            { class: "featured-band-copy" },
            "A deadpan vintage Audubon natural-history study comparing OpenAI's poetry-writing EIM-1 flock against ColabFold's 76-agent burrow. Authored completely blind by Claude Opus 5.5 — every number audited verbatim against the telemetry below."
          ),
          h("div", { class: "featured-band-actions" }, [
            h("a", { class: "yt-ext-link", href: pick.url, target: "_blank", rel: "noopener noreferrer" }, "Open on YouTube ↗"),
            h("a", { class: "hero-film-link", href: "#screening-room" }, "See all 5 rival Claude vs. Gemini cuts + 9-min explainer ↓"),
          ]),
        ]),
      ])
    );
  }

  function renderScreeningRoom() {
    const expHost = document.getElementById("screening-explainer");
    const sheet = document.getElementById("festival-contact-sheet");
    const summaryEl = document.getElementById("festival-status-summary");
    const quoteEl = document.getElementById("comedy-intro-quote");
    if (!expHost || !sheet || !VIDEOS) return;

    // Part I: Feature Visual Explainer
    expHost.innerHTML = "";
    const exp = VIDEOS.explainer;
    if (exp && exp.id) {
      const chaptersUl = h("ul", { class: "chapter-mini-list" });
      for (const ch of exp.chapters || []) {
        chaptersUl.appendChild(
          h("li", null, [
            h("span", { class: "chapter-mini-time" }, ch.time),
            h("span", null, ch.label),
          ])
        );
      }
      expHost.appendChild(
        h("article", { class: "explainer-feature" }, [
          buildVideoFacade(exp),
          h("div", { class: "film-meta-col" }, [
            h("p", { class: "figure-kicker", style: "margin:0 0 0.2rem;" }, "Part I · Feature Visual Explainer"),
            h("div", { class: "film-meta-row" }, [
              h("span", { class: "status-badge is-live" }, [h("span", { class: "status-dot is-live" }), exp.status_label || "Live"]),
              h("span", { class: "num" }, exp.duration || ""),
              h("span", null, exp.format || ""),
            ]),
            h("h3", null, exp.title),
            h("p", { class: "prose", style: "font-size:0.88rem; margin:0 0 0.5rem;" }, exp.synopsis),
            chaptersUl,
            h("a", { class: "yt-ext-link", href: exp.url, target: "_blank", rel: "noopener noreferrer" }, "Open on YouTube ↗"),
          ]),
        ])
      );
    }

    // Part II: 5-Card Archival Screening Contact Sheet (ALL 5 visible right on homepage!)
    if (quoteEl && VIDEOS.comedy_intro) {
      quoteEl.textContent = VIDEOS.comedy_intro;
    }
    const films = VIDEOS.comedy_festival || [];
    const liveCount = films.filter((f) => f.status === "live" && f.id).length;
    if (summaryEl) {
      summaryEl.textContent = `${liveCount} of ${films.length} comedy cuts live now (click any card to play inline — zero auto-loading iframes).`;
    }

    sheet.innerHTML = "";
    for (const f of films) {
      const isLive = f.status === "live" && Boolean(f.id);
      const isGemini = String(f.model_group || "").toLowerCase().includes("gemini");

      const media = isLive
        ? buildVideoFacade(f)
        : h("div", { class: "pending-slate" }, [
            h("span", { class: "status-badge" }, [h("span", { class: "status-dot" }), f.status_label || "In final QA"]),
            h("p", { class: "pending-slate-title" }, f.tab_label || f.title),
            h(
              "p",
              { class: "pending-slate-note" },
              "Cut in final audio/visual quality review — switches automatically to click-to-play once published."
            ),
          ]);

      sheet.appendChild(
        h("article", { class: `film-card ${isGemini ? "is-gemini" : ""}` }, [
          h("div", { class: "film-meta-row", style: "margin-bottom:0;" }, [
            f.featured ? h("span", { class: "featured-badge" }, "Featured Pick") : null,
            h("span", { class: `status-badge ${isLive ? "is-live" : ""}` }, [
              h("span", { class: `status-dot ${isLive ? "is-live" : ""}` }),
              f.status_label || (isLive ? "Live" : "In final QA"),
            ]),
            h("span", null, f.model_group || ""),
            f.duration ? h("span", { class: "num" }, f.duration) : null,
          ]),
          media,
          h("h4", { class: "film-card-title" }, f.title),
          h("p", { class: "film-card-synopsis" }, f.synopsis),
          h("div", { class: "film-card-foot" }, [
            h("span", null, f.genre || ""),
            isLive
              ? h("a", { class: "yt-ext-link", href: f.url, target: "_blank", rel: "noopener noreferrer" }, "Open on YouTube ↗")
              : h("span", null, "Pending public upload"),
          ]),
        ])
      );
    }
  }

  function init() {
    DATA = window.SWARM_DATA;
    VIDEOS = window.SWARM_VIDEOS || null;
    if (!DATA) {
      document.body.innerHTML = "<p style='padding:2rem;font-family:Georgia,serif;'>Unable to load <code>data.js</code>. Run <code>python3 synergy/dashboard/build_data.py</code> first.</p>";
      return;
    }
    bindEvents();
    renderHero();
    renderEraSelector();
    renderEvolutionCharts();
    renderMilestones();
    renderContrastStrip();
    renderQuietGiants();
    renderCostAndBill();
    renderIntuitionDeck();
    renderLaneBars();
    renderContributorTable();
    renderBlueprint();
    renderFeaturedPick();
    renderScreeningRoom();
    initKineticObserver();
  }

  /* Lightweight scroll-in line-draw & bar-grow (prefers-reduced-motion safe) */
  function initKineticObserver() {
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    if (!("IntersectionObserver" in window)) return;

    document.querySelectorAll("path.kinetic-line").forEach((path) => {
      try {
        const len = path.getTotalLength();
        if (len > 0) {
          path.style.strokeDasharray = String(len);
          path.style.strokeDashoffset = String(len);
          path.dataset.len = String(len);
        }
      } catch (_) {}
    });
    document.querySelectorAll("rect.kinetic-bar").forEach((r) => {
      r.classList.add("is-pre");
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const card = entry.target;
          card.querySelectorAll("path.kinetic-line").forEach((path) => {
            path.style.strokeDashoffset = "0";
          });
          card.querySelectorAll("rect.kinetic-bar").forEach((r) => {
            r.classList.remove("is-pre");
          });
          io.unobserve(card);
        }
      },
      { threshold: 0.15 }
    );
    document.querySelectorAll(".figure-card").forEach((card) => {
      if (card.querySelector("path.kinetic-line, rect.kinetic-bar")) {
        io.observe(card);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
