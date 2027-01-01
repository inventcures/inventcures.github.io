/* =========================================================================
   OpenBind-0 Benchmark Animation & Graph Suite — Zero-Dependency SVG Engine
   Reads verified window.SWARM_DATA.openbind0 (fresh progress/ snapshot bcfde443).
     Tab 1: Breaking the 3.25× barrier (animated commit frontier + sparse lift)
     Tab 2: Watch a 4,000-token fold collapse (proportional wall-clock race)
     Tab 3: 20 GPUs, one codebase (speedup bars <-> stock-vs-opt dumbbells)
   Distill.pub / Tufte aesthetic (#FFFFFF ground, #F6F7F8 controls, #E5E7EB rules)
   & Saloni Dattani checklist: 0-deg horizontal text ONLY, zero trend arrows,
   zero-baseline bars, direct tip labels, explicit dumbbells, standalone provenance.
   ========================================================================= */
(function () {
  "use strict";

  const C = {
    bg: "#FFFFFF",
    surface: "#F6F7F8",
    rule: "#E5E7EB",
    grid: "#EEF0F3",
    ink: "#111111",
    muted: "#555555",
    navy: "#0F2942",
    teal: "#0D7377",
    vermilion: "#D55E00",
    ochre: "#B86F00",
    slate: "#64748B",
  };

  const SVG_NS = "http://www.w3.org/2000/svg";
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function svgEl(tag, attrs, text) {
    const n = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== null && v !== undefined) n.setAttribute(k, String(v));
      }
    }
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function hEl(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === "class") n.className = v;
        else if (k.startsWith("on") && typeof v === "function") n.addEventListener(k.slice(2), v);
        else if (v !== null && v !== undefined) n.setAttribute(k, String(v));
      }
    }
    if (children) {
      for (const c of Array.isArray(children) ? children : [children]) {
        if (c === null || c === undefined || c === false) continue;
        n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      }
    }
    return n;
  }

  function fmtDateShort(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length < 3) return isoDate;
    return "Dec " + Number(parts[2]);
  }

  function fmtSec(s) {
    if (s === null || s === undefined) return "—";
    if (s >= 100) return s.toFixed(1) + "s";
    if (s >= 10) return s.toFixed(1) + "s";
    return s.toFixed(2) + "s";
  }

  function fmtMinSec(s) {
    const m = Math.floor(s / 60);
    const rem = Math.round(s - m * 60);
    if (m <= 0) return rem + " sec";
    return m + " min " + rem + " sec";
  }

  function laneColor(colorKey) {
    if (colorKey === "teal") return C.teal;
    if (colorKey === "navy") return C.navy;
    if (colorKey === "ochre") return C.ochre;
    if (colorKey === "vermilion") return C.vermilion;
    return C.slate;
  }

  function initOpenBindSuite() {
    const mount = document.getElementById("openbind-theater-mount");
    const ob = window.SWARM_DATA && window.SWARM_DATA.openbind0;
    if (!mount || !ob || !ob.frontier || !ob.long_inputs || !ob.gpu_fleet) return;

    const tip = document.getElementById("chart-tooltip");
    function showTip(evt, title, rows) {
      if (!tip) return;
      tip.innerHTML = "";
      tip.appendChild(hEl("div", { class: "tooltip-title" }, title));
      for (const [k, v] of rows) {
        tip.appendChild(
          hEl("div", { class: "tooltip-row" }, [
            hEl("span", null, k),
            hEl("strong", null, String(v)),
          ])
        );
      }
      tip.classList.add("is-visible");
      tip.setAttribute("aria-hidden", "false");
      moveTip(evt);
    }
    function moveTip(evt) {
      if (!tip) return;
      const r = tip.getBoundingClientRect();
      let x = evt.clientX + 14;
      let y = evt.clientY + 14;
      if (x + r.width > window.innerWidth - 10) x = evt.clientX - r.width - 14;
      if (y + r.height > window.innerHeight - 10) y = evt.clientY - r.height - 14;
      tip.style.left = Math.max(8, x) + "px";
      tip.style.top = Math.max(8, y) + "px";
    }
    function hideTip() {
      if (!tip) return;
      tip.classList.remove("is-visible");
      tip.setAttribute("aria-hidden", "true");
    }

    // Shared state
    const st = {
      tab: "frontier", // 'frontier' | 'overfit' | 'race' | 'gpus'
      // Tab 1 state
      scope: "all", // 'all' | 'ob10'
      showSparse: true,
      fPlaying: false,
      fSpeed: 1, // 1 | 2
      fCursor: 0, // float index in activeSeries
      fRaf: null,
      fLastTs: 0,
      // Tab 2 state (Length Overfitting C378)
      ltPrec: "both", // '8' | '16' | 'both'
      ltPhase: 1.0, // 0..1 stage 1 (0..0.48 line+7 std circles), stage 2 (0.48..1 14 held-out dots+stems)
      ltPlaying: false,
      ltRaf: null,
      ltLastTs: 0,
      // Tab 3 state
      raceTokens: "4000",
      raceRate: 20, // 10 | 20 | 40
      racePlaying: false,
      raceElapsed: 0, // simulated fold seconds
      raceRaf: null,
      raceLastTs: 0,
      // Tab 4 state
      gpuView: "speedup", // 'speedup' | 'dumbbell'
      gpuTokens: "1000", // '400' | '1000'
      gpuPrec: "b8", // 'b8' | 'b16'
    };

    const fullSeries = ob.frontier;
    const ob10StartIdx = fullSeries.findIndex((d) => d.phase === "OpenBind-0 · 10 recycles");
    const ob10Series = ob10StartIdx >= 0 ? fullSeries.slice(ob10StartIdx) : fullSeries.slice();

    function getActiveSeries() {
      return st.scope === "ob10" ? ob10Series : fullSeries;
    }

    // Default to settled final frame when reduced motion is preferred, otherwise show full line with interactive Play
    st.fCursor = getActiveSeries().length - 1;
    st.raceElapsed = ob.long_inputs[st.raceTokens].stock_seconds;

    function stopAllAnim() {
      if (st.fRaf) {
        cancelAnimationFrame(st.fRaf);
        st.fRaf = null;
      }
      st.fPlaying = false;
      if (st.ltRaf) {
        cancelAnimationFrame(st.ltRaf);
        st.ltRaf = null;
      }
      st.ltPlaying = false;
      if (st.raceRaf) {
        cancelAnimationFrame(st.raceRaf);
        st.raceRaf = null;
      }
      st.racePlaying = false;
    }

    // Build persistent shell
    mount.innerHTML = "";
    const card = hEl("section", { class: "theater-card ob-suite", "aria-labelledby": "ob-suite-title" });

    const header = hEl("div", { class: "read-col" }, [
      hEl("p", { class: "figure-kicker" }, "OpenBind-0 benchmark suite"),
      hEl(
        "h2",
        { id: "ob-suite-title", class: "ob-suite-title" },
        "From 1.25× to 3.66× faster: watch the flagship protein–ligand benchmark fall"
      ),
      hEl(
        "p",
        { class: "figure-subtitle", style: "margin-bottom:0.75rem;" },
        "OpenBind-0 is the open AlphaFold-3 / OpenFold-lineage protein–ligand benchmark that sparked the challenge. Every curve, length test, race lane, and GPU timing below comes directly from the live colabfold-agents progress tables (baseline 28175e1d, H100 SXM unless noted)."
      ),
    ]);

    // Primary 4-tab bar
    const tabBar = hEl("div", { class: "tab-bar ob-tab-bar", role: "tablist", "aria-label": "OpenBind-0 visualizations" });
    const tabDefs = [
      { id: "frontier", label: "1. 3.25× frontier" },
      { id: "overfit", label: "2. Length overfitting (Jan 1)" },
      { id: "race", label: "3. 4,000-token race" },
      { id: "gpus", label: "4. " + ob.meta.n_gpu_cards + "-GPU fleet" },
    ];
    const tabBtns = {};
    for (const td of tabDefs) {
      const btn = hEl(
        "button",
        {
          type: "button",
          class: "tab-btn" + (td.id === st.tab ? " is-active" : ""),
          role: "tab",
          "aria-selected": td.id === st.tab ? "true" : "false",
          onclick: () => switchTab(td.id),
        },
        td.label
      );
      tabBtns[td.id] = btn;
      tabBar.appendChild(btn);
    }

    const panelHost = hEl("div", { class: "ob-panel-host" });
    const footer = hEl("div", { class: "figure-footer" }, [
      hEl(
        "span",
        null,
        "Source: sokrypton/colabfold-agents progress/ & lengths/c378/ CSVs, snapshot " +
          ob.meta.sha_short +
          " (" +
          ob.meta.committed_utc.slice(0, 10) +
          ")."
      ),
      hEl(
        "span",
        null,
        "Main 76-contributor swarm statistics below remain anchored at Dec 31 snapshot f35e8fa5."
      ),
    ]);

    card.appendChild(header);
    card.appendChild(tabBar);
    card.appendChild(panelHost);
    card.appendChild(footer);
    mount.appendChild(card);

    function switchTab(id) {
      if (st.tab === id) return;
      stopAllAnim();
      hideTip();
      st.tab = id;
      for (const td of tabDefs) {
        const active = td.id === id;
        tabBtns[td.id].classList.toggle("is-active", active);
        tabBtns[td.id].setAttribute("aria-selected", active ? "true" : "false");
      }
      renderActiveTab();
    }

    function renderActiveTab() {
      panelHost.innerHTML = "";
      if (st.tab === "frontier") renderFrontierTab();
      else if (st.tab === "overfit") renderOverfitTab();
      else if (st.tab === "race") renderRaceTab();
      else renderGpusTab();
    }

    // =====================================================================
    // TAB 1: Breaking the 3.25× barrier (Commit Frontier + Sparse Lift)
    // =====================================================================
    function renderFrontierTab() {
      panelHost.innerHTML = "";
      let series = getActiveSeries();
      const maxIdx = series.length - 1;
      if (st.fCursor > maxIdx) st.fCursor = maxIdx;

      const W = 940;
      const H = 378;
      const M = { top: 54, right: 112, bottom: 44, left: 48 };
      const PW = W - M.left - M.right;
      const PH = H - M.top - M.bottom;

      const yMin = st.scope === "ob10" ? 1.8 : 1.0;
      const yMax = 3.95;
      const yTicks = st.scope === "ob10" ? [2.0, 2.5, 3.0, 3.25, 3.5, 3.75] : [1.0, 1.5, 2.0, 2.5, 3.0, 3.25, 3.5];

      const xPos = (i) => M.left + (maxIdx > 0 ? (i / maxIdx) * PW : 0);
      const yPos = (v) => M.top + ((yMax - v) / (yMax - yMin)) * PH;

      // Controls row
      const playBtn = hEl("button", {
        type: "button",
        class: "chip-btn is-active",
        onclick: () => toggleFrontierPlay(),
      }, st.fPlaying ? "Pause" : st.fCursor >= maxIdx - 0.01 ? "Replay climb" : "Play climb");

      const replayBtn = hEl("button", {
        type: "button",
        class: "chip-btn",
        onclick: () => {
          st.fCursor = 0;
          slider.value = "0";
          startFrontierPlay();
        },
      }, "Replay");

      const speed1Btn = hEl("button", {
        type: "button",
        class: "seg-btn" + (st.fSpeed === 1 ? " is-active" : ""),
        "aria-pressed": st.fSpeed === 1 ? "true" : "false",
        onclick: () => {
          st.fSpeed = 1;
          renderFrontierTab();
        },
      }, "1×");
      const speed2Btn = hEl("button", {
        type: "button",
        class: "seg-btn" + (st.fSpeed === 2 ? " is-active" : ""),
        "aria-pressed": st.fSpeed === 2 ? "true" : "false",
        onclick: () => {
          st.fSpeed = 2;
          renderFrontierTab();
        },
      }, "2×");

      const scopeAllBtn = hEl("button", {
        type: "button",
        class: "seg-btn" + (st.scope === "all" ? " is-active" : ""),
        "aria-pressed": st.scope === "all" ? "true" : "false",
        onclick: () => {
          stopAllAnim();
          st.scope = "all";
          st.fCursor = getActiveSeries().length - 1;
          renderFrontierTab();
        },
      }, "All AF3 → OpenBind-0 (Dec 13–30)");

      const scopeObBtn = hEl("button", {
        type: "button",
        class: "seg-btn" + (st.scope === "ob10" ? " is-active" : ""),
        "aria-pressed": st.scope === "ob10" ? "true" : "false",
        onclick: () => {
          stopAllAnim();
          st.scope = "ob10";
          st.fCursor = getActiveSeries().length - 1;
          renderFrontierTab();
        },
      }, "OpenBind-0 · 10 recycles (Dec 19–30)");

      const sparseBtn = hEl("button", {
        type: "button",
        class: "chip-btn" + (st.showSparse ? " is-active" : ""),
        "aria-pressed": st.showSparse ? "true" : "false",
        onclick: () => {
          st.showSparse = !st.showSparse;
          updateFrontierFrame();
          sparseBtn.classList.toggle("is-active", st.showSparse);
          sparseBtn.setAttribute("aria-pressed", st.showSparse ? "true" : "false");
        },
      }, "Compare sparse vs. dense");

      const controls = hEl("div", { class: "theater-controls" }, [
        hEl("div", { class: "theater-btn-row" }, [
          playBtn,
          replayBtn,
          hEl("div", { class: "control-group", role: "group", "aria-label": "Playback speed" }, [speed1Btn, speed2Btn]),
          sparseBtn,
        ]),
        hEl("div", { class: "control-group", role: "group", "aria-label": "Benchmark phase scope" }, [
          scopeAllBtn,
          scopeObBtn,
        ]),
      ]);

      // Live readout strip
      const rdDate = hEl("strong", null, "—");
      const rdPhase = hEl("strong", null, "—");
      const rd8 = hEl("strong", { style: "color:" + C.teal }, "—");
      const rd16 = hEl("strong", { style: "color:" + C.navy }, "—");
      const rdDelta = hEl("strong", null, "—");

      const readout = hEl("div", { class: "theater-readout" }, [
        hEl("div", { class: "rd-cell" }, [hEl("span", null, "Date · commit"), rdDate]),
        hEl("div", { class: "rd-cell" }, [hEl("span", null, "Benchmark phase"), rdPhase]),
        hEl("div", { class: "rd-cell" }, [hEl("span", null, "8-bit speedup"), rd8]),
        hEl("div", { class: "rd-cell" }, [hEl("span", null, "16-bit speedup"), rd16]),
        hEl("div", { class: "rd-cell" }, [hEl("span", null, "vs. 3.25× barrier"), rdDelta]),
      ]);

      const callout = hEl("div", { class: "theater-callout" });

      // Build SVG
      const svg = svgEl("svg", {
        viewBox: `0 0 ${W} ${H}`,
        role: "img",
        "aria-label":
          "OpenBind-0 speedup frontier over commits showing 8-bit and 16-bit progress crossing the 3.25x barrier at C297 on Dec 26, 2026.",
      });

      // Unit label horizontally at top-left (Saloni rule #1)
      svg.appendChild(
        svgEl("text", { x: M.left, y: 16, class: "svg-unit-label" }, "Speedup vs. stock baseline (× faster · 1.0× = unchanged)")
      );

      // Horizontal gridlines & ticks
      for (const tv of yTicks) {
        const y = yPos(tv);
        const isTarget = Math.abs(tv - 3.25) < 0.001;
        svg.appendChild(
          svgEl("line", {
            x1: M.left,
            y1: y,
            x2: W - M.right,
            y2: y,
            class: isTarget ? "" : "svg-grid-line",
            stroke: isTarget ? C.vermilion : null,
            "stroke-width": isTarget ? "1.3" : null,
            "stroke-dasharray": isTarget ? "5 4" : null,
          })
        );
        svg.appendChild(
          svgEl(
            "text",
            {
              x: M.left - 8,
              y: y + 3.5,
              "text-anchor": "end",
              class: "svg-axis-label svg-num",
              fill: isTarget ? C.vermilion : null,
              "font-weight": isTarget ? "600" : null,
            },
            tv.toFixed(tv === 3.25 || tv === 3.75 ? 2 : 1) + "×"
          )
        );
      }

      // Target line right-side direct label
      svg.appendChild(
        svgEl(
          "text",
          {
            x: W - M.right + 8,
            y: yPos(3.25) + 3.5,
            fill: C.vermilion,
            "font-size": "10.5",
            "font-weight": "600",
          },
          "3.25× target"
        )
      );

      // Axis baseline
      svg.appendChild(
        svgEl("line", { x1: M.left, y1: M.top + PH, x2: W - M.right, y2: M.top + PH, class: "svg-axis-line" })
      );

      // Honest phase boundary markers (only visible in full scope)
      if (st.scope === "all") {
        const markers = ob.phase_markers.filter((m) => m.idx > 0 && m.phase !== "AF3 · 261 tokens");
        for (const pm of markers) {
          const x = xPos(pm.idx);
          svg.appendChild(
            svgEl("line", {
              x1: x,
              y1: M.top,
              x2: x,
              y2: M.top + PH,
              stroke: "#D1D5DB",
              "stroke-width": "1",
              "stroke-dasharray": "2 3",
            })
          );
          // Stagger "OB-0 · 3 rec." up onto upper tier so zero overlap with "OB-0 · 10 rec."
          const isOb3 = pm.phase === "OpenBind-0 · 3 recycles";
          svg.appendChild(
            svgEl(
              "text",
              {
                x: isOb3 ? x + 2 : x + 4,
                y: isOb3 ? M.top - 21 : M.top - 7,
                "text-anchor": "start",
                class: "svg-muted-label svg-halo",
              },
              pm.phase_short
            )
          );
        }
        // First phase label at left edge
        svg.appendChild(
          svgEl("text", { x: M.left + 2, y: M.top - 7, class: "svg-muted-label" }, "AF3 · 261 tok (PCIe→SXM)")
        );
      } else {
        svg.appendChild(
          svgEl(
            "text",
            { x: M.left + 2, y: M.top - 7, class: "svg-muted-label" },
            "Same benchmark throughout: OpenBind-0 · 10 recycles · H100 SXM"
          )
        );
      }

      // X-axis date ticks (evenly sampled indices, strictly horizontal)
      const xTickCount = 6;
      let lastXLabel = "";
      for (let t = 0; t <= xTickCount; t++) {
        const idx = Math.round((t / xTickCount) * maxIdx);
        const pt = series[idx];
        const lbl = fmtDateShort(pt.date);
        if (lbl === lastXLabel && t !== xTickCount) continue;
        lastXLabel = lbl;
        const x = xPos(idx);
        svg.appendChild(svgEl("line", { x1: x, y1: M.top + PH, x2: x, y2: M.top + PH + 4, class: "svg-axis-line" }));
        svg.appendChild(
          svgEl(
            "text",
            {
              x: x,
              y: M.top + PH + 17,
              "text-anchor": t === 0 ? "start" : t === xTickCount ? "end" : "middle",
              class: "svg-axis-label",
            },
            lbl
          )
        );
      }
      svg.appendChild(
        svgEl(
          "text",
          { x: M.left + PW / 2, y: H - 7, "text-anchor": "middle", class: "svg-muted-label" },
          "Chronological commits (" + series.length + " checkpoints, " + fmtDateShort(series[0].date) + "–" + fmtDateShort(series[maxIdx].date) + ", 2026)"
        )
      );

      // Ghost full-path previews (very faint hairline so scrub context is clear)
      function buildPathStr(arr, field, limitIdx) {
        let d = "";
        let started = false;
        const end = Math.min(arr.length - 1, limitIdx);
        for (let i = 0; i <= end; i++) {
          const val = arr[i][field];
          if (val === null || val === undefined) continue;
          d += (started ? "L" : "M") + xPos(i).toFixed(1) + "," + yPos(val).toFixed(1);
          started = true;
        }
        return d;
      }

      svg.appendChild(
        svgEl("path", {
          d: buildPathStr(series, "speedup_8", maxIdx),
          fill: "none",
          stroke: "#E6ECEC",
          "stroke-width": "1.2",
        })
      );
      svg.appendChild(
        svgEl("path", {
          d: buildPathStr(series, "speedup_16", maxIdx),
          fill: "none",
          stroke: "#E8ECF0",
          "stroke-width": "1.2",
        })
      );

      // Dynamic layers
      const denseGroup = svgEl("g");
      const path16 = svgEl("path", { fill: "none", stroke: C.navy, "stroke-width": "2" });
      const path8 = svgEl("path", { fill: "none", stroke: C.teal, "stroke-width": "2.3" });
      const crossMarkerGroup = svgEl("g");
      const tipDot16 = svgEl("circle", { r: "4", fill: C.navy, stroke: C.bg, "stroke-width": "1.5" });
      const tipDot8 = svgEl("circle", { r: "4.5", fill: C.teal, stroke: C.bg, "stroke-width": "1.5" });
      const tipLbl16 = svgEl("text", { class: "svg-callout-label svg-halo svg-num", fill: C.navy, "font-weight": "600" });
      const tipLbl8 = svgEl("text", { class: "svg-callout-label svg-halo svg-num", fill: C.teal, "font-weight": "600" });
      const sparseLbl = svgEl("text", { class: "svg-muted-label svg-halo svg-num", fill: C.ochre, "font-weight": "600" });

      // Crossing index in current series
      const crossIdx = series.findIndex((d) => d.speedup_8 !== null && d.speedup_8 >= 3.25);

      // Crosshair hover elements
      const hoverLine = svgEl("line", {
        y1: M.top,
        y2: M.top + PH,
        stroke: "#9CA3AF",
        "stroke-width": "1",
        "stroke-dasharray": "3 3",
        opacity: "0",
      });
      const hoverDot8 = svgEl("circle", { r: "4", fill: C.teal, stroke: C.bg, "stroke-width": "1.5", opacity: "0" });
      const hoverDot16 = svgEl("circle", { r: "3.5", fill: C.navy, stroke: C.bg, "stroke-width": "1.5", opacity: "0" });

      // Build sparse-vs-dense comparison layer (Dec 29–30 C354..C370)
      const densePath8 = svgEl("path", {
        fill: "none",
        stroke: C.ochre,
        "stroke-width": "1.7",
        "stroke-dasharray": "4 3",
      });
      const densePath16 = svgEl("path", {
        fill: "none",
        stroke: C.ochre,
        "stroke-width": "1.3",
        "stroke-dasharray": "3 3",
        opacity: "0.72",
      });
      denseGroup.appendChild(densePath8);
      denseGroup.appendChild(densePath16);
      denseGroup.appendChild(sparseLbl);

      svg.appendChild(denseGroup);
      svg.appendChild(path16);
      svg.appendChild(path8);
      svg.appendChild(crossMarkerGroup);
      svg.appendChild(hoverLine);
      svg.appendChild(hoverDot16);
      svg.appendChild(hoverDot8);
      svg.appendChild(tipDot16);
      svg.appendChild(tipDot8);
      svg.appendChild(tipLbl16);
      svg.appendChild(tipLbl8);

      // Interactive hover overlay
      const hitRect = svgEl("rect", {
        x: M.left,
        y: M.top,
        width: PW,
        height: PH,
        fill: "transparent",
        style: "cursor:crosshair;",
      });
      hitRect.addEventListener("mousemove", (evt) => {
        const ptRect = svg.getBoundingClientRect();
        const mx = ((evt.clientX - ptRect.left) / ptRect.width) * W;
        const frac = Math.max(0, Math.min(1, (mx - M.left) / PW));
        const idx = Math.round(frac * maxIdx);
        const pt = series[idx];
        const x = xPos(idx);
        hoverLine.setAttribute("x1", x.toFixed(1));
        hoverLine.setAttribute("x2", x.toFixed(1));
        hoverLine.setAttribute("opacity", "1");
        if (pt.speedup_8 !== null) {
          hoverDot8.setAttribute("cx", x.toFixed(1));
          hoverDot8.setAttribute("cy", yPos(pt.speedup_8).toFixed(1));
          hoverDot8.setAttribute("opacity", "1");
        } else {
          hoverDot8.setAttribute("opacity", "0");
        }
        if (pt.speedup_16 !== null) {
          hoverDot16.setAttribute("cx", x.toFixed(1));
          hoverDot16.setAttribute("cy", yPos(pt.speedup_16).toFixed(1));
          hoverDot16.setAttribute("opacity", "1");
        } else {
          hoverDot16.setAttribute("opacity", "0");
        }
        const rows = [
          ["Phase", pt.phase],
          ["Device", pt.device],
          ["8-bit speedup", pt.speedup_8 !== null ? pt.speedup_8.toFixed(3) + "×" : "—"],
          ["16-bit speedup", pt.speedup_16 !== null ? pt.speedup_16.toFixed(3) + "×" : "—"],
        ];
        if (pt.dense_8 !== null) {
          rows.push(["8-bit dense", pt.dense_8.toFixed(3) + "×"]);
          rows.push(["Sparse saved", pt.sparse_saved_pct_8.toFixed(1) + "% time"]);
        }
        showTip(evt, fmtDateShort(pt.date) + " · " + pt.commit + " (" + pt.sha + ")", rows);
      });
      hitRect.addEventListener("mouseleave", () => {
        hoverLine.setAttribute("opacity", "0");
        hoverDot8.setAttribute("opacity", "0");
        hoverDot16.setAttribute("opacity", "0");
        hideTip();
      });
      svg.appendChild(hitRect);

      // Scrubber & jump pins
      const slider = hEl("input", {
        type: "range",
        class: "theater-slider",
        min: "0",
        max: String(maxIdx),
        step: "1",
        value: String(Math.round(st.fCursor)),
        "aria-label": "Scrub through OpenBind-0 commits",
      });
      slider.addEventListener("input", () => {
        stopAllAnim();
        playBtn.textContent = "Play climb";
        st.fCursor = Number(slider.value);
        updateFrontierFrame();
      });

      const pins = hEl("div", { class: "theater-pins" });
      if (st.scope === "all" && ob10StartIdx > 0) {
        pins.appendChild(
          hEl("button", {
            type: "button",
            class: "pin-btn",
            onclick: () => jumpFrontier(ob10StartIdx),
          }, "Dec 19 · OB-0 10 recycles")
        );
      }
      if (crossIdx >= 0) {
        pins.appendChild(
          hEl("button", {
            type: "button",
            class: "pin-btn is-vermilion",
            onclick: () => jumpFrontier(crossIdx),
          }, "Dec 26 · 3.25× crossed (C297)")
        );
      }
      const peak8Idx = series.reduce((best, d, i) => {
        if (d.speedup_8 === null) return best;
        return best < 0 || d.speedup_8 > series[best].speedup_8 ? i : best;
      }, -1);
      if (peak8Idx >= 0) {
        pins.appendChild(
          hEl("button", {
            type: "button",
            class: "pin-btn",
            onclick: () => jumpFrontier(peak8Idx),
          }, "Dec 30 · 3.66× peak (C367)")
        );
      }

      function jumpFrontier(idx) {
        stopAllAnim();
        playBtn.textContent = idx >= maxIdx ? "Replay climb" : "Play climb";
        st.fCursor = idx;
        slider.value = String(idx);
        updateFrontierFrame();
      }

      function findNearestVal(endIdx, field) {
        for (let i = endIdx; i >= 0; i--) {
          if (series[i][field] !== null && series[i][field] !== undefined) {
            return { idx: i, val: series[i][field] };
          }
        }
        return null;
      }

      function updateFrontierFrame() {
        const cur = Math.max(0, Math.min(maxIdx, Math.round(st.fCursor)));
        const pt = series[cur];
        slider.value = String(cur);

        path8.setAttribute("d", buildPathStr(series, "speedup_8", cur));
        path16.setAttribute("d", buildPathStr(series, "speedup_16", cur));

        // Sparse-vs-dense dashed baseline overlay
        if (st.showSparse) {
          denseGroup.setAttribute("opacity", "1");
          densePath8.setAttribute("d", buildPathStr(series, "dense_8", cur));
          densePath16.setAttribute("d", buildPathStr(series, "dense_16", cur));
          const latestDense8 = findNearestVal(cur, "dense_8");
          if (latestDense8) {
            const dx = xPos(latestDense8.idx);
            const dy = yPos(latestDense8.val);
            sparseLbl.setAttribute("x", String(Math.max(M.left + 8, dx - 10)));
            sparseLbl.setAttribute("y", String(dy + 15));
            sparseLbl.setAttribute("text-anchor", "end");
            sparseLbl.textContent = "dense " + latestDense8.val.toFixed(2) + "×";
            sparseLbl.setAttribute("opacity", "1");
          } else {
            sparseLbl.setAttribute("opacity", "0");
          }
        } else {
          denseGroup.setAttribute("opacity", "0");
        }

        // Moving tip dots & direct labels (zero legend ping-pong!)
        const n8 = findNearestVal(cur, "speedup_8");
        const n16 = findNearestVal(cur, "speedup_16");
        if (n8) {
          const tx = xPos(n8.idx);
          const ty = yPos(n8.val);
          tipDot8.setAttribute("cx", tx.toFixed(1));
          tipDot8.setAttribute("cy", ty.toFixed(1));
          tipDot8.setAttribute("opacity", "1");
          const onRight = cur > maxIdx * 0.85;
          tipLbl8.setAttribute("x", String(onRight ? W - M.right + 8 : Math.min(W - M.right - 2, tx + 8)));
          tipLbl8.setAttribute("y", String(Math.max(M.top + 10, ty - (onRight ? -3 : 6))));
          tipLbl8.textContent = "8-bit " + n8.val.toFixed(2) + "×";
        }
        if (n16) {
          const tx = xPos(n16.idx);
          const ty = yPos(n16.val);
          tipDot16.setAttribute("cx", tx.toFixed(1));
          tipDot16.setAttribute("cy", ty.toFixed(1));
          tipDot16.setAttribute("opacity", "1");
          const onRight = cur > maxIdx * 0.85;
          tipLbl16.setAttribute("x", String(onRight ? W - M.right + 8 : Math.min(W - M.right - 2, tx + 8)));
          tipLbl16.setAttribute("y", String(ty + (onRight ? 4 : 14)));
          tipLbl16.textContent = "16-bit " + n16.val.toFixed(2) + "×";
        }

        // Exact C297 3.25× crossing marker
        crossMarkerGroup.innerHTML = "";
        if (crossIdx >= 0 && cur >= crossIdx) {
          const cx = xPos(crossIdx);
          const cy = yPos(series[crossIdx].speedup_8);
          crossMarkerGroup.appendChild(
            svgEl("circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: "6.5", fill: "none", stroke: C.vermilion, "stroke-width": "2" })
          );
          crossMarkerGroup.appendChild(
            svgEl("circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: "3", fill: C.vermilion })
          );
          crossMarkerGroup.appendChild(
            svgEl(
              "text",
              {
                x: (cx - 8).toFixed(1),
                y: (cy - 12).toFixed(1),
                "text-anchor": "end",
                fill: C.vermilion,
                "font-size": "10.5",
                "font-weight": "600",
                class: "svg-halo",
              },
              "C297 crosses 3.25× (Dec 26)"
            )
          );
        }

        // Readout values
        rdDate.textContent = fmtDateShort(pt.date) + " · " + pt.commit;
        rdPhase.textContent = pt.phase_short;
        rd8.textContent = n8 ? n8.val.toFixed(3) + "×" : "—";
        rd16.textContent = n16 ? n16.val.toFixed(3) + "×" : "—";
        if (n8) {
          const diff = n8.val - 3.25;
          rdDelta.textContent = (diff >= 0 ? "+" : "−") + Math.abs(diff).toFixed(3) + "×";
          rdDelta.style.color = diff >= 0 ? C.teal : C.muted;
        } else {
          rdDelta.textContent = "—";
        }

        // Active narrative callout
        if (crossIdx >= 0 && cur >= crossIdx && cur < crossIdx + 22) {
          callout.className = "theater-callout is-vermilion";
          callout.innerHTML =
            "<strong>Barrier broken (Dec 26, C297):</strong> 8-bit OpenBind-0 (10 recycles, H100 SXM) crossed the <strong>3.25×</strong> target at <strong>3.250×</strong>.";
        } else if (pt.sparse_saved_pct_8 !== null) {
          callout.className = "theater-callout";
          callout.innerHTML =
            "<strong>" +
            (cur === maxIdx ? "Latest " : "Sparse lift at ") +
            pt.commit +
            ":</strong> " +
            pt.speedup_8.toFixed(3) +
            "× (8-bit) / " +
            pt.speedup_16.toFixed(3) +
            "× (16-bit) — sparse attention saved <strong>" +
            pt.sparse_saved_pct_8.toFixed(1) +
            "%</strong> vs. dense (" +
            pt.dense_8.toFixed(2) +
            "× → " +
            pt.speedup_8.toFixed(2) +
            "×)." +
            (cur === maxIdx
              ? " All-time peaks: <strong>3.659×</strong> (C367) and <strong>2.691×</strong> (C368)."
              : "");
        } else if (cur === maxIdx) {
          callout.className = "theater-callout";
          callout.innerHTML =
            "<strong>Latest " +
            pt.commit +
            ":</strong> " +
            (n8 ? n8.val.toFixed(3) + "×" : "—") +
            " (8-bit) / " +
            (n16 ? n16.val.toFixed(3) + "×" : "—") +
            " (16-bit). All-time peaks: <strong>3.659×</strong> (C367, Dec 30) and <strong>2.691×</strong> (C368, Dec 30).";
        } else {
          callout.className = "theater-callout";
          callout.innerHTML =
            "<strong>" +
            fmtDateShort(pt.date) +
            " (" +
            pt.phase +
            "):</strong> Press <strong>Play climb</strong> or scrub the slider to watch 8-bit progress break 3.25×.";
        }
      }

      function toggleFrontierPlay() {
        if (st.fPlaying) {
          stopAllAnim();
          playBtn.textContent = "Play climb";
          return;
        }
        if (st.fCursor >= maxIdx - 0.01) st.fCursor = 0;
        startFrontierPlay();
      }

      function startFrontierPlay() {
        stopAllAnim();
        st.fPlaying = true;
        st.fLastTs = 0;
        playBtn.textContent = "Pause";
        const baseDurSec = st.scope === "ob10" ? 6.5 : 9.0;
        function tick(ts) {
          if (!st.fPlaying || st.tab !== "frontier") return;
          if (!st.fLastTs) st.fLastTs = ts;
          const dt = Math.min(0.1, (ts - st.fLastTs) / 1000);
          st.fLastTs = ts;
          st.fCursor += (maxIdx / baseDurSec) * st.fSpeed * dt;
          if (st.fCursor >= maxIdx) {
            st.fCursor = maxIdx;
            updateFrontierFrame();
            st.fPlaying = false;
            st.fRaf = null;
            playBtn.textContent = "Replay climb";
            return;
          }
          updateFrontierFrame();
          st.fRaf = requestAnimationFrame(tick);
        }
        updateFrontierFrame();
        st.fRaf = requestAnimationFrame(tick);
      }

      panelHost.appendChild(controls);
      panelHost.appendChild(readout);
      panelHost.appendChild(callout);
      panelHost.appendChild(hEl("div", { class: "svg-wrap theater-stage" }, [svg]));
      panelHost.appendChild(hEl("div", { class: "theater-scrubber" }, [slider, pins]));
      updateFrontierFrame();
    }

    // =====================================================================
    // TAB 2: Length Overfitting / Goodhart's Law (C378, Jan 1, 2027)
    // =====================================================================
    function renderOverfitTab() {
      panelHost.innerHTML = "";
      const lt = ob.length_transfer;
      if (!lt || !lt.series) {
        panelHost.appendChild(hEl("p", { class: "prose" }, "Length-transfer data unavailable in current snapshot."));
        return;
      }

      const playBtn = hEl(
        "button",
        {
          type: "button",
          class: "chip-btn is-active",
          onclick: () => {
            if (st.ltPlaying) {
              stopAllAnim();
              playBtn.textContent = "Play reveal";
              return;
            }
            st.ltPhase = 0;
            startOverfitReveal();
          },
        },
        st.ltPlaying ? "Pause reveal" : "Play reveal"
      );

      const showAllBtn = hEl(
        "button",
        {
          type: "button",
          class: "chip-btn",
          onclick: () => {
            stopAllAnim();
            st.ltPhase = 1.0;
            playBtn.textContent = "Play reveal";
            updateAllPanels();
          },
        },
        "Show held-out gaps"
      );

      const precGroup = hEl("div", { class: "control-group", role: "group", "aria-label": "Precision view" }, [
        hEl("button", {
          type: "button",
          class: "seg-btn" + (st.ltPrec === "8" ? " is-active" : ""),
          "aria-pressed": st.ltPrec === "8" ? "true" : "false",
          onclick: () => {
            stopAllAnim();
            st.ltPrec = "8";
            renderOverfitTab();
          },
        }, "8-bit"),
        hEl("button", {
          type: "button",
          class: "seg-btn" + (st.ltPrec === "16" ? " is-active" : ""),
          "aria-pressed": st.ltPrec === "16" ? "true" : "false",
          onclick: () => {
            stopAllAnim();
            st.ltPrec = "16";
            renderOverfitTab();
          },
        }, "16-bit"),
        hEl("button", {
          type: "button",
          class: "seg-btn" + (st.ltPrec === "both" ? " is-active" : ""),
          "aria-pressed": st.ltPrec === "both" ? "true" : "false",
          onclick: () => {
            stopAllAnim();
            st.ltPrec = "both";
            renderOverfitTab();
          },
        }, "Side-by-side"),
      ]);

      const controls = hEl("div", { class: "theater-controls" }, [
        hEl("div", { class: "theater-btn-row" }, [playBtn, showAllBtn]),
        precGroup,
      ]);

      const intro = hEl(
        "p",
        { class: "theater-callout", style: "padding-top:0.1rem;" }
      );
      intro.innerHTML =
        "<strong>Goodhart’s Law in AI swarms (C378, H100 SXM dense):</strong> Tuning on 7 tidy multiples of 200 caused agents to overfit tile sizes and thresholds — on 14 unseen lengths in between, small proteins (200–499 tokens) dropped <strong>9.4% below</strong> the curve in 8-bit and <strong>7.2%</strong> in 16-bit. Closing this gap without naive padding is the swarm’s Jan 1, 2027 frontier (<code>" +
        lt.source_sha +
        "</code>).";

      const stageStatus = hEl("div", { class: "theater-callout", style: "font-size:0.8rem; padding:0.15rem 0 0.4rem;" });

      const precs = st.ltPrec === "both" ? ["8", "16"] : [st.ltPrec];
      const grid = hEl("div", {
        class: precs.length === 2 ? "ob-lt-grid is-dual" : "ob-lt-grid",
      });

      const updaters = [];

      function buildTransferPanel(bitsKey) {
        const sData = lt.series[bitsKey];
        const std = sData.standard;
        const held = sData.held_out;
        const is8 = bitsKey === "8";
        const col = is8 ? C.teal : C.navy;
        const shortBand = sData.summary[0];
        const worst = held.reduce((w, p) => (p.gap_pct < w.gap_pct ? p : w), held[0]);

        const isDual = precs.length === 2;
        const W = isDual ? 470 : 900;
        const H = isDual ? 310 : 340;
        const M = { top: 44, right: isDual ? 28 : 88, bottom: 44, left: 46 };
        const PW = W - M.left - M.right;
        const PH = H - M.top - M.bottom;

        const xMin = 150;
        const xMax = 1460;
        const yMin = is8 ? 2.2 : 1.8;
        const yMax = is8 ? 4.05 : 2.9;
        const yTicks = is8 ? [2.25, 2.5, 2.75, 3.0, 3.25, 3.5, 3.75, 4.0] : [1.8, 2.0, 2.2, 2.4, 2.6, 2.8];
        const xTicks = isDual ? [200, 400, 600, 800, 1000, 1200, 1400] : [200, 400, 600, 800, 1000, 1200, 1400];

        const xPos = (t) => M.left + ((t - xMin) / (xMax - xMin)) * PW;
        const yPos = (v) => M.top + ((yMax - v) / (yMax - yMin)) * PH;

        const panelWrap = hEl("div", { class: "ob-lt-panel" });
        panelWrap.appendChild(
          hEl("p", { class: "sm-panel-title" }, (is8 ? "8-bit dense" : "16-bit dense") + " — open circles = 7 tuned benchmarks, solid dots = 14 unseen lengths")
        );

        const svg = svgEl("svg", {
          viewBox: `0 0 ${W} ${H}`,
          role: "img",
          "aria-label":
            "OpenBind-0 C378 " +
            bitsKey +
            "-bit length overfitting chart comparing 7 standard benchmark lengths against 14 held-out lengths.",
        });

        svg.appendChild(
          svgEl("text", { x: M.left, y: 16, class: "svg-unit-label" }, "Speedup vs. stock (× faster)")
        );

        // Shaded 200-499 short-protein band
        const bx0 = xPos(185);
        const bx1 = xPos(499);
        svg.appendChild(
          svgEl("rect", {
            x: bx0.toFixed(1),
            y: M.top,
            width: (bx1 - bx0).toFixed(1),
            height: PH,
            fill: "#FDF4EE",
          })
        );
        svg.appendChild(
          svgEl(
            "text",
            {
              x: ((bx0 + bx1) / 2).toFixed(1),
              y: M.top - 9,
              "text-anchor": "middle",
              fill: C.vermilion,
              "font-size": isDual ? "10" : "11",
              "font-weight": "600",
            },
            "200–499 tok: " + (shortBand.gap_pct < 0 ? "−" : "+") + Math.abs(shortBand.gap_pct).toFixed(1) + "%"
          )
        );

        // Gridlines & horizontal ticks
        for (const tv of yTicks) {
          const y = yPos(tv);
          svg.appendChild(svgEl("line", { x1: M.left, y1: y, x2: W - M.right, y2: y, class: "svg-grid-line" }));
          svg.appendChild(
            svgEl(
              "text",
              { x: M.left - 8, y: y + 3.5, "text-anchor": "end", class: "svg-axis-label svg-num" },
              tv.toFixed(is8 && tv % 0.5 !== 0 ? 2 : 1) + "×"
            )
          );
        }

        // X-axis baseline & ticks
        svg.appendChild(svgEl("line", { x1: M.left, y1: M.top + PH, x2: W - M.right, y2: M.top + PH, class: "svg-axis-line" }));
        for (const xt of xTicks) {
          const x = xPos(xt);
          svg.appendChild(svgEl("line", { x1: x, y1: M.top + PH, x2: x, y2: M.top + PH + 4, class: "svg-axis-line" }));
          svg.appendChild(
            svgEl(
              "text",
              { x: x, y: M.top + PH + 17, "text-anchor": "middle", class: "svg-axis-label svg-num" },
              xt === 1400 ? "1,400" : xt >= 1000 ? "1," + String(xt).slice(1) : String(xt)
            )
          );
        }
        svg.appendChild(
          svgEl("text", { x: M.left + PW / 2, y: H - 7, "text-anchor": "middle", class: "svg-muted-label" }, "Input sequence length (tokens)")
        );

        // Connecting benchmark line path
        let lineD = "";
        std.forEach((p, idx) => {
          lineD += (idx === 0 ? "M" : "L") + xPos(p.tokens).toFixed(1) + "," + yPos(p.speedup).toFixed(1);
        });
        const stdPath = svgEl("path", { d: lineD, fill: "none", stroke: col, "stroke-width": "2" });
        svg.appendChild(stdPath);

        // Estimate length for progressive Stage 1 reveal
        let pathLen = 0;
        for (let i = 0; i < std.length - 1; i++) {
          const dx = xPos(std[i + 1].tokens) - xPos(std[i].tokens);
          const dy = yPos(std[i + 1].speedup) - yPos(std[i].speedup);
          pathLen += Math.hypot(dx, dy);
        }
        stdPath.setAttribute("stroke-dasharray", pathLen.toFixed(1));

        // Direct endpoint label on right (non-dual) or top-right (dual)
        const lastStd = std[std.length - 1];
        const endLbl = svgEl(
          "text",
          {
            x: isDual ? xPos(lastStd.tokens) - 4 : W - M.right + 8,
            y: isDual ? yPos(lastStd.speedup) - 10 : yPos(lastStd.speedup) + 3.5,
            "text-anchor": isDual ? "end" : "start",
            fill: col,
            "font-size": "10.5",
            "font-weight": "600",
            class: "svg-num svg-halo",
          },
          isDual ? "7 tuned (" + lastStd.speedup.toFixed(2) + "×)" : "Tuned curve"
        );
        svg.appendChild(endLbl);

        // Stage 1: 7 open benchmark circles
        const stdDots = std.map((p, i) => {
          const cx = xPos(p.tokens);
          const cy = yPos(p.speedup);
          const c = svgEl("circle", {
            cx: cx.toFixed(1),
            cy: cy.toFixed(1),
            r: "5",
            fill: C.bg,
            stroke: col,
            "stroke-width": "2",
          });
          c.addEventListener("mousemove", (evt) => {
            showTip(evt, "Benchmark length · " + p.tokens + " tokens (" + bitsKey + "-bit)", [
              ["Speedup vs stock", p.speedup.toFixed(3) + "×"],
              ["Optimized (C378)", p.warm_ms.toFixed(1) + " ms"],
              ["Stock baseline", p.stock_ms.toFixed(1) + " ms"],
              ["Panel", "Standard (tuned)"],
            ]);
          });
          c.addEventListener("mouseleave", hideTip);
          svg.appendChild(c);
          return { el: c, frac: i / (std.length - 1) };
        });

        // Stage 2: 14 vertical vermilion gap stems + solid held-out dots
        const heldNodes = held.map((p, i) => {
          const x = xPos(p.tokens);
          const yDot = yPos(p.speedup);
          const yCurve = yPos(p.curve_speedup);
          const isNeg = p.speedup < p.curve_speedup;
          const stem = svgEl("line", {
            x1: x.toFixed(1),
            y1: yCurve.toFixed(1),
            x2: x.toFixed(1),
            y2: yCurve.toFixed(1),
            stroke: isNeg ? C.vermilion : col,
            "stroke-width": isNeg ? "1.6" : "1.1",
            "stroke-dasharray": isNeg ? null : "2 2",
          });
          const dot = svgEl("circle", {
            cx: x.toFixed(1),
            cy: yCurve.toFixed(1),
            r: "4.1",
            fill: isNeg ? C.vermilion : col,
            stroke: C.bg,
            "stroke-width": "1",
          });
          dot.addEventListener("mousemove", (evt) => {
            const sign = p.gap_pct >= 0 ? "+" : "−";
            showTip(evt, "Held-out length · " + p.tokens + " tokens (" + bitsKey + "-bit)", [
              ["Speedup vs stock", p.speedup.toFixed(3) + "×"],
              ["Tuned curve here", p.curve_speedup.toFixed(3) + "×"],
              ["Gap vs curve", sign + Math.abs(p.gap_pct).toFixed(1) + "%"],
              ["Optimized (C378)", p.warm_ms.toFixed(1) + " ms"],
              ["Stock baseline", p.stock_ms.toFixed(1) + " ms"],
            ]);
          });
          dot.addEventListener("mouseleave", hideTip);
          svg.appendChild(stem);
          svg.appendChild(dot);
          return { p, stem, dot, yDot, yCurve, idx: i };
        });

        // Direct worst-outlier callout (314 tokens)
        const wx = xPos(worst.tokens);
        const wy = yPos(worst.speedup);
        const worstLbl = svgEl(
          "text",
          {
            x: (wx + 8).toFixed(1),
            y: (wy + 16).toFixed(1),
            fill: C.vermilion,
            "font-size": isDual ? "10" : "11",
            "font-weight": "600",
            class: "svg-num svg-halo",
          },
          worst.tokens + " tok: " + (worst.gap_pct < 0 ? "−" : "+") + Math.abs(worst.gap_pct).toFixed(1) + "%"
        );
        svg.appendChild(worstLbl);

        function update(phase) {
          // Stage 1: 0 -> 0.48
          const s1 = Math.max(0, Math.min(1, phase / 0.48));
          stdPath.setAttribute("stroke-dashoffset", ((1 - s1) * pathLen).toFixed(1));
          endLbl.setAttribute("opacity", s1 > 0.9 ? "1" : "0");
          for (const d of stdDots) {
            d.el.setAttribute("opacity", s1 >= d.frac * 0.96 ? "1" : "0");
          }

          // Stage 2: 0.48 -> 1.0 (stagger drop of 14 held-out lengths)
          const s2 = Math.max(0, Math.min(1, (phase - 0.48) / 0.52));
          for (const h of heldNodes) {
            const start = (h.idx / heldNodes.length) * 0.65;
            const local = Math.max(0, Math.min(1, (s2 - start) / 0.35));
            if (local <= 0) {
              h.stem.setAttribute("opacity", "0");
              h.dot.setAttribute("opacity", "0");
            } else {
              const curY = h.yCurve + (h.yDot - h.yCurve) * local;
              h.stem.setAttribute("opacity", "0.9");
              h.stem.setAttribute("y2", curY.toFixed(1));
              h.dot.setAttribute("opacity", "1");
              h.dot.setAttribute("cy", curY.toFixed(1));
            }
          }
          worstLbl.setAttribute("opacity", s2 > 0.9 ? "1" : "0");
        }

        panelWrap.appendChild(hEl("div", { class: "svg-wrap theater-stage" }, [svg]));
        grid.appendChild(panelWrap);
        updaters.push(update);
      }

      for (const bits of precs) buildTransferPanel(bits);

      function updateAllPanels() {
        for (const u of updaters) u(st.ltPhase);
        if (st.ltPhase < 0.48) {
          stageStatus.innerHTML =
            "<strong>Stage 1 of 2:</strong> Drawing the 7 tuned benchmark lengths (200, 400, 600, 800, 1,000, 1,200, 1,400 tokens).";
        } else if (st.ltPhase < 0.99) {
          stageStatus.innerHTML =
            "<strong>Stage 2 of 2:</strong> Dropping in 14 unseen lengths in between — vermilion stems mark every drop below the tuned curve.";
        } else {
          stageStatus.innerHTML =
            "<strong>Complete view:</strong> Open circles = 7 tuned lengths; solid vermilion dots = unseen lengths slower than expected from the tuned curve. Hover any dot for exact ms timings.";
        }
      }

      function startOverfitReveal() {
        stopAllAnim();
        st.ltPlaying = true;
        st.ltLastTs = 0;
        playBtn.textContent = "Pause reveal";
        const durSec = 4.2;
        function tick(ts) {
          if (!st.ltPlaying || st.tab !== "overfit") return;
          if (!st.ltLastTs) st.ltLastTs = ts;
          const dt = Math.min(0.1, (ts - st.ltLastTs) / 1000);
          st.ltLastTs = ts;
          st.ltPhase = Math.min(1.0, st.ltPhase + dt / durSec);
          updateAllPanels();
          if (st.ltPhase >= 1.0) {
            st.ltPlaying = false;
            st.ltRaf = null;
            playBtn.textContent = "Play reveal";
            return;
          }
          st.ltRaf = requestAnimationFrame(tick);
        }
        updateAllPanels();
        st.ltRaf = requestAnimationFrame(tick);
      }

      // Summary geometric-mean table (matches lengths/c378/comparison.csv verbatim)
      const s8 = lt.series["8"].summary;
      const s16 = lt.series["16"].summary;
      const tbody = hEl("tbody");
      for (let i = 0; i < s8.length; i++) {
        const r8 = s8[i];
        const r16 = s16[i];
        tbody.appendChild(
          hEl("tr", { class: i === 0 ? "ob-row-highlight" : "" }, [
            hEl("td", null, r8.band),
            hEl("td", { class: "num" }, r8.standard_geomean.toFixed(3) + "×"),
            hEl("td", { class: "num" }, r8.other_geomean.toFixed(3) + "×"),
            hEl("td", { class: "num ob-gap-cell" }, (r8.gap_pct < 0 ? "−" : "+") + Math.abs(r8.gap_pct).toFixed(1) + "%"),
            hEl("td", { class: "num" }, r16.standard_geomean.toFixed(3) + "×"),
            hEl("td", { class: "num" }, r16.other_geomean.toFixed(3) + "×"),
            hEl("td", { class: "num ob-gap-cell" }, (r16.gap_pct < 0 ? "−" : "+") + Math.abs(r16.gap_pct).toFixed(1) + "%"),
          ])
        );
      }

      const summaryTable = hEl("div", { class: "table-scroll", style: "margin-top:0.9rem;" }, [
        hEl("table", { class: "data-table ob-summary-table" }, [
          hEl("thead", null, [
            hEl("tr", null, [
              hEl("th", null, "Length band"),
              hEl("th", { class: "num" }, "8-bit tuned (7)"),
              hEl("th", { class: "num" }, "8-bit unseen (14)"),
              hEl("th", { class: "num" }, "8-bit gap"),
              hEl("th", { class: "num" }, "16-bit tuned (7)"),
              hEl("th", { class: "num" }, "16-bit unseen (14)"),
              hEl("th", { class: "num" }, "16-bit gap"),
            ]),
          ]),
          tbody,
        ]),
      ]);

      const decNote = hEl("p", { class: "ci-callout", style: "max-width:none; margin-top:0.55rem;" });
      decNote.innerHTML =
        "<strong>Why 7 lengths also missed a crash:</strong> On a separate 105-case GH200 decoder sweep (<code>decoder-c410.csv</code>), build C407 passed only <strong>" +
        lt.decoder_c410.c407_ok +
        "/" +
        lt.decoder_c410.total +
        "</strong> checks — all 7 standard benchmark lengths passed while unseen short inputs failed. After the C410 fallback fix, <strong>" +
        lt.decoder_c410.c409_fix_ok +
        "/" +
        lt.decoder_c410.total +
        "</strong> passed.";

      panelHost.appendChild(controls);
      panelHost.appendChild(intro);
      panelHost.appendChild(stageStatus);
      panelHost.appendChild(grid);
      panelHost.appendChild(summaryTable);
      panelHost.appendChild(decNote);

      updateAllPanels();
    }

    // =====================================================================
    // TAB 3: Watch a 4,000-token fold collapse (Proportional Wall-Clock Race)
    // =====================================================================
    function renderRaceTab() {
      panelHost.innerHTML = "";
      const cfg = ob.long_inputs[st.raceTokens];
      const lanes = cfg.lanes;
      const stockS = cfg.stock_seconds;
      const fastest = lanes[lanes.length - 1];
      if (st.raceElapsed > stockS) st.raceElapsed = stockS;

      const W = 940;
      const laneH = 44;
      const laneGap = 14;
      const M = { top: 44, right: 175, bottom: 42, left: 128 };
      const PW = W - M.left - M.right;
      const PH = lanes.length * laneH + (lanes.length - 1) * laneGap;
      const H = M.top + PH + M.bottom;

      const playBtn = hEl("button", {
        type: "button",
        class: "chip-btn is-active",
        onclick: () => toggleRacePlay(),
      }, st.racePlaying ? "Pause race" : st.raceElapsed >= stockS - 0.05 ? "Run race" : "Resume race");

      const replayBtn = hEl("button", {
        type: "button",
        class: "chip-btn",
        onclick: () => {
          st.raceElapsed = 0;
          startRacePlay();
        },
      }, "Reset & run");

      const tokGroup = hEl("div", { class: "control-group", role: "group", "aria-label": "Input token length" });
      for (const tk of ["2000", "3000", "4000"]) {
        const active = st.raceTokens === tk;
        tokGroup.appendChild(
          hEl("button", {
            type: "button",
            class: "seg-btn" + (active ? " is-active" : ""),
            "aria-pressed": active ? "true" : "false",
            onclick: () => {
              stopAllAnim();
              st.raceTokens = tk;
              st.raceRate = tk === "2000" ? 10 : tk === "3000" ? 15 : 20;
              st.raceElapsed = ob.long_inputs[tk].stock_seconds;
              renderRaceTab();
            },
          }, Number(tk).toLocaleString("en-US") + " tokens")
        );
      }

      const rateGroup = hEl("div", { class: "control-group", role: "group", "aria-label": "Simulation playback speed" });
      for (const r of [10, 20, 40]) {
        const active = st.raceRate === r;
        rateGroup.appendChild(
          hEl("button", {
            type: "button",
            class: "seg-btn" + (active ? " is-active" : ""),
            "aria-pressed": active ? "true" : "false",
            onclick: () => {
              st.raceRate = r;
              renderRaceTab();
            },
          }, r + "×")
        );
      }

      const controls = hEl("div", { class: "theater-controls" }, [
        hEl("div", { class: "theater-btn-row" }, [playBtn, replayBtn, rateGroup]),
        tokGroup,
      ]);

      const rdClock = hEl("strong", { class: "svg-num" }, fmtSec(st.raceElapsed));
      const rdFast = hEl("strong", { style: "color:" + C.teal }, fmtSec(fastest.seconds) + " (" + fastest.speedup.toFixed(2) + "×)");
      const rdStock = hEl("strong", null, fmtSec(stockS));
      const rdSaved = hEl("strong", { style: "color:" + C.teal }, fmtMinSec(stockS - fastest.seconds));
      const rdRate = hEl("strong", null, st.raceRate + "× real time");

      const readout = hEl("div", { class: "theater-readout" }, [
        hEl("div", { class: "rd-cell" }, [hEl("span", null, "Simulated stopwatch"), rdClock]),
        hEl("div", { class: "rd-cell" }, [hEl("span", null, "Fastest (8-bit sparse)"), rdFast]),
        hEl("div", { class: "rd-cell" }, [hEl("span", null, "Stock baseline"), rdStock]),
        hEl("div", { class: "rd-cell" }, [hEl("span", null, "Wall time saved"), rdSaved]),
        hEl("div", { class: "rd-cell" }, [hEl("span", null, "Playback speed"), rdRate]),
      ]);

      const callout = hEl("div", { class: "theater-callout" });

      const svg = svgEl("svg", {
        viewBox: `0 0 ${W} ${H}`,
        role: "img",
        "aria-label":
          "Proportional wall-clock race of OpenBind-0 at " +
          st.raceTokens +
          " tokens comparing Stock baseline against 16-bit and 8-bit dense and sparse configurations.",
      });

      svg.appendChild(
        svgEl(
          "text",
          { x: M.left, y: 17, class: "svg-unit-label" },
          "Progress toward 100% completion (every bar ticks at the same wall-clock rate)"
        )
      );

      // Percentage gridlines (0..100%)
      for (const pct of [0, 25, 50, 75, 100]) {
        const x = M.left + (pct / 100) * PW;
        svg.appendChild(
          svgEl("line", {
            x1: x,
            y1: M.top - 6,
            x2: x,
            y2: M.top + PH + 4,
            class: pct === 0 ? "svg-axis-line" : pct === 100 ? "svg-zero-line" : "svg-grid-line",
          })
        );
        svg.appendChild(
          svgEl(
            "text",
            { x: x, y: M.top + PH + 19, "text-anchor": pct === 0 ? "start" : pct === 100 ? "end" : "middle", class: "svg-axis-label svg-num" },
            pct + "%"
          )
        );
      }

      svg.appendChild(
        svgEl("text", { x: M.left + PW, y: M.top - 12, "text-anchor": "end", class: "svg-muted-label" }, "Finish line (100% folded)")
      );

      // Build lanes
      const laneRefs = lanes.map((lane, i) => {
        const y = M.top + i * (laneH + laneGap);
        const col = laneColor(lane.color_key);

        // Label at left (horizontal)
        svg.appendChild(
          svgEl(
            "text",
            {
              x: M.left - 12,
              y: y + laneH / 2 + 1,
              "text-anchor": "end",
              fill: lane.key === "8_sparse" ? C.teal : C.ink,
              "font-size": "12",
              "font-weight": lane.key === "8_sparse" || lane.key === "stock" ? "600" : "500",
            },
            lane.label
          )
        );
        svg.appendChild(
          svgEl(
            "text",
            {
              x: M.left - 12,
              y: y + laneH / 2 + 14,
              "text-anchor": "end",
              class: "svg-muted-label svg-num",
            },
            fmtSec(lane.seconds) + " · " + lane.commit
          )
        );

        // Track background
        const track = svgEl("rect", {
          x: M.left,
          y: y + 6,
          width: PW,
          height: laneH - 12,
          fill: "#F3F4F6",
          rx: "2",
        });
        svg.appendChild(track);

        // Active fill bar
        const fill = svgEl("rect", {
          x: M.left,
          y: y + 6,
          width: "0",
          height: laneH - 12,
          fill: col,
          rx: "2",
        });
        svg.appendChild(fill);

        // Direct tip / status label at right edge
        const statusTxt = svgEl("text", {
          x: M.left + PW + 10,
          y: y + laneH / 2 + 4,
          "font-size": "11.5",
          class: "svg-num",
          fill: col,
        });
        svg.appendChild(statusTxt);

        // Hover hit area
        const hit = svgEl("rect", {
          x: M.left,
          y: y,
          width: PW + M.right - 10,
          height: laneH,
          fill: "transparent",
        });
        hit.addEventListener("mousemove", (evt) => {
          showTip(evt, lane.label + " (" + Number(st.raceTokens).toLocaleString("en-US") + " tokens)", [
            ["Total time", fmtSec(lane.seconds)],
            ["vs. stock", lane.speedup.toFixed(2) + "× faster"],
            ["Setting", lane.setting],
            ["Commit", lane.commit + " (" + lane.measured.slice(0, 10) + ")"],
          ]);
        });
        hit.addEventListener("mouseleave", hideTip);
        svg.appendChild(hit);

        return { lane, fill, statusTxt };
      });

      function updateRaceFrame() {
        rdClock.textContent = fmtSec(st.raceElapsed);
        const stockPct = Math.min(100, (st.raceElapsed / stockS) * 100);
        for (const ref of laneRefs) {
          const frac = Math.min(1, st.raceElapsed / ref.lane.seconds);
          const done = st.raceElapsed >= ref.lane.seconds - 0.001;
          ref.fill.setAttribute("width", (frac * PW).toFixed(1));
          if (done) {
            ref.statusTxt.setAttribute("font-weight", "600");
            ref.statusTxt.textContent =
              ref.lane.key === "stock"
                ? "DONE · " + fmtSec(ref.lane.seconds)
                : "DONE · " + fmtSec(ref.lane.seconds) + " (" + ref.lane.speedup.toFixed(2) + "×)";
          } else {
            ref.statusTxt.setAttribute("font-weight", "400");
            ref.statusTxt.textContent = (frac * 100).toFixed(0) + "% · " + fmtSec(st.raceElapsed);
          }
        }

        if (st.raceElapsed >= fastest.seconds && st.raceElapsed < stockS) {
          callout.className = "theater-callout";
          callout.innerHTML =
            "<strong>8-bit sparse finished at " +
            fmtSec(fastest.seconds) +
            " (" +
            fastest.speedup.toFixed(2) +
            "×).</strong> Stock baseline is only <strong>" +
            ((fastest.seconds / stockS) * 100).toFixed(1) +
            "%</strong> done (currently " +
            stockPct.toFixed(0) +
            "%).";
        } else {
          callout.className = "theater-callout";
          callout.innerHTML =
            "<strong>Long-input insight (" +
            Number(st.raceTokens).toLocaleString("en-US") +
            " tokens):</strong> Notice how <strong>16-bit sparse</strong> nearly catches <strong>8-bit dense</strong> — skipping unnecessary attention scales faster than precision alone.";
        }
      }

      function toggleRacePlay() {
        if (st.racePlaying) {
          stopAllAnim();
          playBtn.textContent = "Resume race";
          return;
        }
        if (st.raceElapsed >= stockS - 0.05) st.raceElapsed = 0;
        startRacePlay();
      }

      function startRacePlay() {
        stopAllAnim();
        st.racePlaying = true;
        st.raceLastTs = 0;
        playBtn.textContent = "Pause race";
        function tick(ts) {
          if (!st.racePlaying || st.tab !== "race") return;
          if (!st.raceLastTs) st.raceLastTs = ts;
          const dt = Math.min(0.1, (ts - st.raceLastTs) / 1000);
          st.raceLastTs = ts;
          st.raceElapsed += dt * st.raceRate;
          if (st.raceElapsed >= stockS) {
            st.raceElapsed = stockS;
            updateRaceFrame();
            st.racePlaying = false;
            st.raceRaf = null;
            playBtn.textContent = "Run race";
            return;
          }
          updateRaceFrame();
          st.raceRaf = requestAnimationFrame(tick);
        }
        updateRaceFrame();
        st.raceRaf = requestAnimationFrame(tick);
      }

      panelHost.appendChild(controls);
      panelHost.appendChild(readout);
      panelHost.appendChild(callout);
      panelHost.appendChild(hEl("div", { class: "svg-wrap theater-stage" }, [svg]));
      updateRaceFrame();
    }

    // =====================================================================
    // TAB 4: 20 GPUs, one codebase (Speedup Bars <-> Stock-vs-Opt Dumbbells)
    // =====================================================================
    function renderGpusTab() {
      panelHost.innerHTML = "";
      const rawRows = ob.gpu_fleet[st.gpuTokens].slice();
      const precKey = st.gpuPrec;
      const rows = rawRows
        .map((r) => ({ card: r.card, d: r[precKey], other: r[precKey === "b8" ? "b16" : "b8"] }))
        .filter((r) => !!r.d);

      if (st.gpuView === "speedup") {
        rows.sort((a, b) => b.d.speedup - a.d.speedup);
      } else {
        rows.sort((a, b) => a.d.seconds - b.d.seconds);
      }

      const medianSp = (() => {
        const vals = rows.map((r) => r.d.speedup).sort((a, b) => a - b);
        const mid = Math.floor(vals.length / 2);
        return vals.length % 2 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
      })();
      const top = rows.reduce((best, r) => (r.d.speedup > best.d.speedup ? r : best), rows[0]);

      const modeGroup = hEl("div", { class: "control-group", role: "group", "aria-label": "GPU chart mode" }, [
        hEl("button", {
          type: "button",
          class: "seg-btn" + (st.gpuView === "speedup" ? " is-active" : ""),
          "aria-pressed": st.gpuView === "speedup" ? "true" : "false",
          onclick: () => {
            st.gpuView = "speedup";
            renderGpusTab();
          },
        }, "Speedup (×)"),
        hEl("button", {
          type: "button",
          class: "seg-btn" + (st.gpuView === "dumbbell" ? " is-active" : ""),
          "aria-pressed": st.gpuView === "dumbbell" ? "true" : "false",
          onclick: () => {
            st.gpuView = "dumbbell";
            renderGpusTab();
          },
        }, "Wall time dumbbell (s)"),
      ]);

      const tokGroup = hEl("div", { class: "control-group", role: "group", "aria-label": "Token length" }, [
        hEl("button", {
          type: "button",
          class: "seg-btn" + (st.gpuTokens === "400" ? " is-active" : ""),
          "aria-pressed": st.gpuTokens === "400" ? "true" : "false",
          onclick: () => {
            st.gpuTokens = "400";
            renderGpusTab();
          },
        }, "400 tokens"),
        hEl("button", {
          type: "button",
          class: "seg-btn" + (st.gpuTokens === "1000" ? " is-active" : ""),
          "aria-pressed": st.gpuTokens === "1000" ? "true" : "false",
          onclick: () => {
            st.gpuTokens = "1000";
            renderGpusTab();
          },
        }, "1,000 tokens"),
      ]);

      const precGroup = hEl("div", { class: "control-group", role: "group", "aria-label": "Precision" }, [
        hEl("button", {
          type: "button",
          class: "seg-btn" + (st.gpuPrec === "b8" ? " is-active" : ""),
          "aria-pressed": st.gpuPrec === "b8" ? "true" : "false",
          onclick: () => {
            st.gpuPrec = "b8";
            renderGpusTab();
          },
        }, "Best 8-bit"),
        hEl("button", {
          type: "button",
          class: "seg-btn" + (st.gpuPrec === "b16" ? " is-active" : ""),
          "aria-pressed": st.gpuPrec === "b16" ? "true" : "false",
          onclick: () => {
            st.gpuPrec = "b16";
            renderGpusTab();
          },
        }, "Best 16-bit"),
      ]);

      const controls = hEl("div", { class: "theater-controls" }, [
        hEl("div", { class: "theater-btn-row" }, [modeGroup, precGroup]),
        tokGroup,
      ]);

      const callout = hEl("div", { class: "theater-callout" });
      callout.innerHTML =
        "<strong>" +
        rows.length +
        " real NVIDIA GPUs (" +
        Number(st.gpuTokens).toLocaleString("en-US") +
        " tokens, " +
        (st.gpuPrec === "b8" ? "8-bit" : "16-bit") +
        "):</strong> " +
        top.card +
        " led at <strong>" +
        top.d.speedup.toFixed(2) +
        "×</strong> (" +
        fmtSec(top.d.seconds) +
        " vs. " +
        fmtSec(top.d.stock_seconds) +
        " stock). Median speedup across the fleet: <strong>" +
        medianSp.toFixed(2) +
        "×</strong>.";

      const W = 940;
      const rowH = 24;
      const M = { top: 40, right: 152, bottom: 38, left: 126 };
      const PW = W - M.left - M.right;
      const PH = rows.length * rowH;
      const H = M.top + PH + M.bottom;

      const svg = svgEl("svg", {
        viewBox: `0 0 ${W} ${H}`,
        role: "img",
        "aria-label":
          rows.length +
          " NVIDIA GPUs OpenBind-0 benchmark chart at " +
          st.gpuTokens +
          " tokens in " +
          st.gpuView +
          " mode.",
      });

      const accent = st.gpuPrec === "b8" ? C.teal : C.navy;

      if (st.gpuView === "speedup") {
        const maxVal = Math.max(3.4, Math.ceil((top.d.speedup + 0.25) * 2) / 2);
        const xPos = (v) => M.left + (v / maxVal) * PW;

        svg.appendChild(
          svgEl(
            "text",
            { x: M.left, y: 17, class: "svg-unit-label" },
            "Speedup vs. stock on the same GPU (starts at 0×, sorted highest first)"
          )
        );

        const step = maxVal <= 2.5 ? 0.5 : 0.5;
        for (let v = 0; v <= maxVal + 0.001; v += step) {
          const x = xPos(v);
          const isBase = Math.abs(v - 1.0) < 0.01;
          svg.appendChild(
            svgEl("line", {
              x1: x,
              y1: M.top - 4,
              x2: x,
              y2: M.top + PH + 2,
              class: v === 0 ? "svg-axis-line" : isBase ? "svg-zero-line" : "svg-grid-line",
            })
          );
          if (Math.abs(v * 2 - Math.round(v * 2)) < 0.01) {
            svg.appendChild(
              svgEl(
                "text",
                { x: x, y: M.top + PH + 17, "text-anchor": "middle", class: "svg-axis-label svg-num" },
                v.toFixed(v % 1 === 0 ? 0 : 1) + "×"
              )
            );
          }
        }
        svg.appendChild(
          svgEl("text", { x: xPos(1.0), y: M.top - 10, "text-anchor": "middle", class: "svg-muted-label" }, "1.0× stock")
        );

        rows.forEach((r, i) => {
          const y = M.top + i * rowH;
          const isTop = r.card === "H100 SXM" || r.card === "H200";
          const fill = isTop ? accent : r.d.speedup < 1.0 ? C.vermilion : C.slate;
          svg.appendChild(
            svgEl(
              "text",
              {
                x: M.left - 10,
                y: y + rowH / 2 + 3.5,
                "text-anchor": "end",
                fill: isTop ? C.ink : C.muted,
                "font-size": "11.5",
                "font-weight": isTop ? "600" : "400",
              },
              r.card
            )
          );
          const barW = Math.max(2, (r.d.speedup / maxVal) * PW);
          const rect = svgEl("rect", {
            x: M.left,
            y: y + 4,
            width: barW.toFixed(1),
            height: rowH - 8,
            fill: fill,
            rx: "1.5",
            class: reducedMotion ? "" : "kinetic-bar is-pre",
          });
          svg.appendChild(rect);
          svg.appendChild(
            svgEl(
              "text",
              {
                x: (M.left + barW + 6).toFixed(1),
                y: y + rowH / 2 + 3.5,
                "font-size": "11",
                "font-weight": isTop ? "600" : "500",
                fill: isTop ? fill : C.ink,
                class: "svg-num",
              },
              r.d.speedup.toFixed(2) + "×  (" + fmtSec(r.d.seconds) + ")"
            )
          );
          const hit = svgEl("rect", { x: 0, y: y, width: W, height: rowH, fill: "transparent" });
          hit.addEventListener("mousemove", (evt) => {
            showTip(evt, r.card + " · " + st.gpuTokens + " tokens", [
              ["Best " + (st.gpuPrec === "b8" ? "8-bit" : "16-bit"), r.d.speedup.toFixed(3) + "×"],
              ["Optimized time", fmtSec(r.d.seconds)],
              ["Stock time", fmtSec(r.d.stock_seconds)],
              ["Setting", r.d.setting],
              ["Measured", r.d.measured + " (" + r.d.commit + ")"],
            ]);
          });
          hit.addEventListener("mouseleave", hideTip);
          svg.appendChild(hit);
        });
      } else {
        // Explicit Stock -> Optimized Dumbbell (Saloni rule #5)
        const maxS = Math.max(...rows.map((r) => Math.max(r.d.stock_seconds, r.d.seconds)));
        const axisMax = Math.ceil(maxS / (maxS > 40 ? 20 : 5)) * (maxS > 40 ? 20 : 5);
        const tickStep = axisMax <= 20 ? 5 : axisMax <= 60 ? 10 : 20;
        const xPos = (s) => M.left + (s / axisMax) * PW;

        svg.appendChild(
          svgEl(
            "text",
            { x: M.left, y: 17, class: "svg-unit-label" },
            "Wall time in seconds: slate dot = stock, colored dot = optimized (fastest card at top)"
          )
        );

        for (let v = 0; v <= axisMax + 0.001; v += tickStep) {
          const x = xPos(v);
          svg.appendChild(
            svgEl("line", {
              x1: x,
              y1: M.top - 4,
              x2: x,
              y2: M.top + PH + 2,
              class: v === 0 ? "svg-axis-line" : "svg-grid-line",
            })
          );
          svg.appendChild(
            svgEl(
              "text",
              { x: x, y: M.top + PH + 17, "text-anchor": "middle", class: "svg-axis-label svg-num" },
              v + "s"
            )
          );
        }

        rows.forEach((r, i) => {
          const y = M.top + i * rowH;
          const cy = y + rowH / 2;
          const xs = xPos(r.d.stock_seconds);
          const xo = xPos(r.d.seconds);
          const isTop = r.card === "H100 SXM" || r.card === "H200";

          svg.appendChild(
            svgEl(
              "text",
              {
                x: M.left - 10,
                y: cy + 3.5,
                "text-anchor": "end",
                fill: isTop ? C.ink : C.muted,
                "font-size": "11.5",
                "font-weight": isTop ? "600" : "400",
              },
              r.card
            )
          );
          svg.appendChild(
            svgEl("line", {
              x1: xo.toFixed(1),
              y1: cy,
              x2: xs.toFixed(1),
              y2: cy,
              stroke: r.d.speedup < 1.0 ? C.vermilion : accent,
              "stroke-width": "2.2",
              opacity: "0.75",
            })
          );
          svg.appendChild(
            svgEl("circle", { cx: xs.toFixed(1), cy: cy, r: "3.8", fill: C.slate, stroke: C.bg, "stroke-width": "1" })
          );
          svg.appendChild(
            svgEl("circle", {
              cx: xo.toFixed(1),
              cy: cy,
              r: "4.3",
              fill: r.d.speedup < 1.0 ? C.vermilion : accent,
              stroke: C.bg,
              "stroke-width": "1",
            })
          );
          const lblX = Math.max(xs, xo) + 8;
          svg.appendChild(
            svgEl(
              "text",
              {
                x: Math.min(W - 4, lblX).toFixed(1),
                y: cy + 3.5,
                "font-size": "10.5",
                fill: C.ink,
                class: "svg-num",
              },
              fmtSec(r.d.seconds) + " vs " + fmtSec(r.d.stock_seconds) + " (" + r.d.speedup.toFixed(2) + "×)"
            )
          );

          const hit = svgEl("rect", { x: 0, y: y, width: W, height: rowH, fill: "transparent" });
          hit.addEventListener("mousemove", (evt) => {
            showTip(evt, r.card + " · " + st.gpuTokens + " tokens", [
              ["Optimized time", fmtSec(r.d.seconds)],
              ["Stock time", fmtSec(r.d.stock_seconds)],
              ["Saved", fmtSec(r.d.stock_seconds - r.d.seconds) + " (" + r.d.speedup.toFixed(2) + "×)"],
              ["Setting", r.d.setting],
              ["Measured", r.d.measured + " (" + r.d.commit + ")"],
            ]);
          });
          hit.addEventListener("mouseleave", hideTip);
          svg.appendChild(hit);
        });
      }

      panelHost.appendChild(controls);
      panelHost.appendChild(callout);
      panelHost.appendChild(hEl("div", { class: "svg-wrap theater-stage" }, [svg]));

      if (!reducedMotion && st.gpuView === "speedup") {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            svg.querySelectorAll("rect.is-pre").forEach((el) => el.classList.remove("is-pre"));
          });
        });
      }
    }

    // Initial render
    renderActiveTab();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initOpenBindSuite);
  } else {
    initOpenBindSuite();
  }
})();
