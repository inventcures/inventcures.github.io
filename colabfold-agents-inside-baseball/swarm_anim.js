/* =========================================================================
   colabfold-agents Swarm Evolution Theater — Zero-Dependency D3-Style Engine
   Renders 100% REAL daily longitudinal data (window.SWARM_DATA.swarm_playback)
   across 16 days (Dec 16–31, 2026):
     Mode 1: Living Force-Swarm (radial spring + collision repulsion physics)
     Mode 2: Leaderboard Race (Top 12 Independent + SYNERGY bar morph/reorder)
   Saloni & Distill.pub/Tufte compliant: #FFFFFF ground, 5-hue Okabe-Ito palette,
   horizontal text ONLY (0 deg), zero dark mode/neon, prefers-reduced-motion.
   ========================================================================= */
(function () {
  "use strict";

  const C = {
    paper: "#FFFFFF",
    band: "#F6F7F8",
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

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function fmtInt(n) {
    return Math.round(n).toLocaleString("en-US");
  }

  function initTheater() {
    const mount = document.getElementById("swarm-theater-mount");
    const data = window.SWARM_DATA && window.SWARM_DATA.swarm_playback;
    if (!mount || !data || !data.daily_frames || !data.participant_daily) return;

    const frames = data.daily_frames;
    const pDaily = data.participant_daily;
    const N_DAYS = frames.length; // 16 days: Dec 16..31
    const dateIdx = {};
    data.dates.forEach((d, i) => {
      dateIdx[d] = i;
    });

    // Tooltip reuse from main dashboard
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

    // Playback state
    const st = {
      mode: "force", // 'force' | 'race'
      dayFloat: reducedMotion ? N_DAYS - 1 : 0,
      dayInt: reducedMotion ? N_DAYS - 1 : 0,
      playing: false,
      hasAutoPlayed: false,
      speed: 1, // 1x or 2x
      rafId: null,
      lastTs: 0,
      shockwaves: [], // { x, y, r, maxR, color, alpha }
    };

    // Build deterministic initial node layout around PLUMB center
    const FW = 960;
    const FH = 440;
    const CX = FW / 2;
    const CY = FH / 2 + 8;

    const FEATURED_LABELS = new Set([
      "PLUMB",
      "RDK",
      "KITE",
      "Kieran Didi",
      "ZUGO",
      "SYNERGY",
      "FALSIFY",
      "QWEN3",
    ]);

    function nodeColor(p) {
      if (p.is_synergy || p.is_quiet_giant) return C.teal;
      if (p.name === "FALSIFY" || p.name === "QWEN3") return C.vermilion;
      if (p.name === "PLUMB") return C.navy;
      if (p.is_internal) return C.slate;
      if (p.name === "KITE") return C.ochre;
      return C.navy;
    }

    function nodeRadius(p, cum) {
      if (p.name === "PLUMB") return Math.max(15, 7 + Math.sqrt(cum) * 0.58);
      if (p.is_synergy) return Math.max(8.5, 4.5 + Math.sqrt(cum) * 0.72);
      if (p.name === "FALSIFY") return Math.max(8.0, 4.5 + Math.sqrt(cum) * 0.85);
      return Math.max(4.0, 3.0 + Math.sqrt(cum) * 0.88);
    }

    const nodes = pDaily.map((p, idx) => {
      const angle = (idx * 2.399963229728653) % (Math.PI * 2); // golden angle spiral
      const ring = p.name === "PLUMB" ? 0 : 75 + (idx % 7) * 26;
      const fi = dateIdx[p.first_active_date] !== undefined ? dateIdx[p.first_active_date] : 0;
      return {
        p,
        idx,
        firstIdx: fi,
        x: CX + Math.cos(angle) * ring,
        y: CY + Math.sin(angle) * ring * 0.78,
        vx: 0,
        vy: 0,
        r: 4,
        color: nodeColor(p),
        visible: false,
        angle,
        targetDist: p.name === "PLUMB" ? 0 : p.is_internal ? 72 : p.is_synergy ? 128 : 95 + (idx % 5) * 32,
        domGroup: null,
        domCircle: null,
        domRing: null,
        domLabel: null,
      };
    });

    // Build DOM skeleton inside mount
    mount.innerHTML = "";
    const fig = hEl("figure", { class: "figure-card theater-card" });

    fig.appendChild(hEl("p", { class: "figure-kicker" }, "Interactive replay · Dec 16–31, 2026"));
    const titleEl = hEl("h3", { class: "figure-title" }, "Watch 76 contributors assemble around one integration hub — and shift to safety-gating on Dec 30");
    fig.appendChild(titleEl);
    const subEl = hEl(
      "p",
      { class: "figure-subtitle" },
      "100% real daily data joined directly from repository commit dates and message logs. Node area reflects cumulative improvements credited; pulse rings mark active daily commits; horizontal text only."
    );
    fig.appendChild(subEl);

    // Controls Bar
    const playBtn = hEl("button", { type: "button", class: "seg-btn is-active", id: "sw-play-btn", "aria-label": "Play or pause animation" }, "Play");
    const replayBtn = hEl("button", { type: "button", class: "chip-btn", id: "sw-replay-btn" }, "Replay");
    const spd1Btn = hEl("button", { type: "button", class: "seg-btn is-active", "data-sw-spd": "1" }, "1×");
    const spd2Btn = hEl("button", { type: "button", class: "seg-btn", "data-sw-spd": "2" }, "2×");
    const modeForceBtn = hEl("button", { type: "button", class: "seg-btn is-active", "data-sw-mode": "force" }, "Living Force-Swarm");
    const modeRaceBtn = hEl("button", { type: "button", class: "seg-btn teal-active", "data-sw-mode": "race" }, "Leaderboard Race");

    const controlsBar = hEl("div", { class: "theater-controls" }, [
      hEl("div", { class: "theater-btn-row" }, [
        hEl("div", { class: "control-group" }, [playBtn, replayBtn]),
        hEl("div", { class: "control-group", role: "group", "aria-label": "Playback speed" }, [spd1Btn, spd2Btn]),
      ]),
      hEl("div", { class: "control-group", role: "group", "aria-label": "Animation mode" }, [modeForceBtn, modeRaceBtn]),
    ]);
    fig.appendChild(controlsBar);

    // Live Readout Strip
    const rdDate = hEl("strong", { class: "num" }, frames[st.dayInt].label);
    const rdActive = hEl("strong", { class: "num" }, String(frames[st.dayInt].active_agents));
    const rdCommits = hEl("strong", { class: "num" }, fmtInt(frames[st.dayInt].cum_git_commits));
    const rdMsgs = hEl("strong", { class: "num" }, fmtInt(frames[st.dayInt].msgs_total));
    const rdGate = hEl("strong", { class: "num" }, `${frames[st.dayInt].gating_pct.toFixed(1)}%`);

    const readoutStrip = hEl("div", { class: "theater-readout" }, [
      hEl("div", { class: "rd-cell" }, [hEl("span", null, "Date"), rdDate]),
      hEl("div", { class: "rd-cell" }, [hEl("span", null, "Active Agents"), rdActive]),
      hEl("div", { class: "rd-cell" }, [hEl("span", null, "Cum. Commits"), rdCommits]),
      hEl("div", { class: "rd-cell" }, [hEl("span", null, "Daily Msgs"), rdMsgs]),
      hEl("div", { class: "rd-cell is-ochre" }, [hEl("span", null, "Safety-Gated"), rdGate]),
    ]);
    fig.appendChild(readoutStrip);

    // Milestone Callout Banner
    const calloutEl = hEl("div", { class: "theater-callout", "aria-live": "polite" });
    fig.appendChild(calloutEl);

    // SVG Stage (one unified responsive container)
    const stageWrap = hEl("div", { class: "svg-wrap theater-stage" });
    const forceSvg = svgEl("svg", {
      viewBox: `0 0 ${FW} ${FH}`,
      role: "img",
      id: "svg-force-swarm",
      "aria-label": "Animated force-directed swarm evolution over sixteen days",
    });
    const raceSvg = svgEl("svg", {
      viewBox: `0 0 960 468`,
      role: "img",
      id: "svg-leaderboard-race",
      style: "display:none;",
      "aria-label": "Animated leaderboard bar chart race of top 12 independent contributors plus SYNERGY",
    });
    stageWrap.appendChild(forceSvg);
    stageWrap.appendChild(raceSvg);
    fig.appendChild(stageWrap);

    // 16-day scrubber slider + clickable milestone pins
    const slider = hEl("input", {
      type: "range",
      min: "0",
      max: String(N_DAYS - 1),
      step: "1",
      value: String(st.dayInt),
      class: "theater-slider",
      id: "sw-day-slider",
      "aria-label": "Scrub through Dec 16 to Dec 31, 2026",
    });
    const pinsRow = hEl("div", { class: "theater-pins" }, [
      hEl("button", { type: "button", class: "pin-btn", onclick: () => jumpToDay(0) }, "Dec 16 Start"),
      hEl("button", { type: "button", class: "pin-btn", onclick: () => jumpToDay(9) }, "Dec 25 Batch Engine"),
      hEl("button", { type: "button", class: "pin-btn", onclick: () => jumpToDay(12) }, "Dec 28 SYNERGY Joins"),
      hEl("button", { type: "button", class: "pin-btn is-vermilion", onclick: () => jumpToDay(14) }, "Dec 30 FALSIFY"),
      hEl("button", { type: "button", class: "pin-btn", onclick: () => jumpToDay(15) }, "Dec 31 Snapshot"),
    ]);
    fig.appendChild(hEl("div", { class: "theater-scrubber" }, [slider, pinsRow]));

    // Footer provenance inside card (Saloni rule!)
    fig.appendChild(
      hEl("div", { class: "figure-footer" }, [
        hEl("span", null, "Source: cuda_git_log.txt (8,161 commits) joined 100% by SHA to faster-contributions.csv & shared-credits.csv + daily_timeline (Dec 16–31, 2026)."),
        hEl("span", null, "Hover any dot or bar for daily counts · Zero external CDN dependencies."),
      ])
    );

    mount.appendChild(fig);

    // ---- Setup Force-Swarm SVG layers ----
    const bgLayer = svgEl("g");
    // Faint archival orbital guides around PLUMB (labels on unoccupied lower-left arc w/ halo)
    for (const [rr, lbl, lxOff, lyOff] of [
      [88, "Host core", -64, 52],
      [152, "Active ring", -114, 84],
      [210, "Outer builders", -166, 118],
    ]) {
      bgLayer.appendChild(
        svgEl("ellipse", {
          cx: CX,
          cy: CY,
          rx: rr,
          ry: rr * 0.72,
          fill: "none",
          stroke: C.grid,
          "stroke-width": 1,
          "stroke-dasharray": "3 4",
        })
      );
      bgLayer.appendChild(
        svgEl(
          "text",
          {
            x: CX + lxOff,
            y: CY + lyOff,
            "text-anchor": "end",
            fill: C.muted,
            "font-size": 9.8,
            "font-weight": 600,
            class: "svg-halo",
          },
          lbl
        )
      );
    }

    // Inline key at top of force SVG
    const fKey = [
      ["Host star / Typical builder", C.navy, 0],
      ["Quiet Giant / SYNERGY", C.teal, 178],
      ["Verification hub (KITE)", C.ochre, 336],
      ["FALSIFY / High-chatter", C.vermilion, 488],
      ["Other host teams", C.slate, 636],
    ];
    for (const [lbl, col, ox] of fKey) {
      bgLayer.appendChild(svgEl("circle", { cx: 112 + ox, cy: 18, r: 4.2, fill: col }));
      bgLayer.appendChild(svgEl("text", { x: 121 + ox, y: 21.5, fill: C.muted, "font-size": 10.2 }, lbl));
    }
    forceSvg.appendChild(bgLayer);

    const pulseLayer = svgEl("g");
    const linkLayer = svgEl("g");
    const nodeLayer = svgEl("g");
    const labelLayer = svgEl("g");
    forceSvg.appendChild(pulseLayer);
    forceSvg.appendChild(linkLayer);
    forceSvg.appendChild(nodeLayer);
    forceSvg.appendChild(labelLayer);

    // Pre-create SVG elements for all 76 nodes
    for (const nd of nodes) {
      const g = svgEl("g", { opacity: "0", style: "cursor:pointer;" });
      const ring = svgEl("circle", {
        cx: nd.x,
        cy: nd.y,
        r: 8,
        fill: "none",
        stroke: nd.color,
        "stroke-width": nd.p.is_synergy ? 1.8 : 1.1,
        "stroke-opacity": nd.p.is_synergy || nd.p.name === "FALSIFY" ? 0.9 : 0,
      });
      const circle = svgEl("circle", {
        cx: nd.x,
        cy: nd.y,
        r: nd.r,
        fill: nd.color,
        "fill-opacity": nd.p.name === "PLUMB" || nd.p.is_synergy || nd.p.name === "FALSIFY" ? 0.96 : 0.78,
        stroke: C.paper,
        "stroke-width": nd.p.is_synergy ? 1.6 : 1.0,
      });
      g.appendChild(ring);
      g.appendChild(circle);
      g.addEventListener("mouseenter", (e) => {
        const di = st.dayInt;
        const cum = nd.p.cum_faster[di] || 0;
        const inc = nd.p.daily_faster[di] || 0;
        showTip(e, `${nd.p.name} (${frames[di].label})`, [
          ["Role", nd.p.archetype],
          ["First active", nd.p.first_active_date],
          ["Cum. faster commits", fmtInt(cum)],
          ["Commits this day", `+${fmtInt(inc)}`],
          ["Total msgs (all days)", fmtInt(nd.p.messages)],
        ]);
      });
      g.addEventListener("mousemove", moveTip);
      g.addEventListener("mouseleave", hideTip);
      nodeLayer.appendChild(g);
      nd.domGroup = g;
      nd.domCircle = circle;
      nd.domRing = ring;

      if (FEATURED_LABELS.has(nd.p.name)) {
        const lbl = svgEl(
          "text",
          {
            x: nd.x,
            y: nd.y,
            "text-anchor": "middle",
            fill: nd.p.is_synergy ? C.teal : nd.p.name === "FALSIFY" || nd.p.name === "QWEN3" ? C.vermilion : C.ink,
            "font-size": nd.p.name === "PLUMB" ? 11.5 : 10.2,
            "font-weight": 700,
            opacity: "0",
            class: "svg-halo",
            style: "pointer-events:none;",
          },
          nd.p.name
        );
        labelLayer.appendChild(lbl);
        nd.domLabel = lbl;
      }
    }

    // ---- Setup Leaderboard Race SVG elements ----
    const RM = { top: 46, right: 112, bottom: 38, left: 162 };
    const RW = 960;
    const RH = 468;
    const RIW = RW - RM.left - RM.right;
    const RIH = RH - RM.top - RM.bottom;
    const RACE_ROWS = 13; // Top 12 external + always pin SYNERGY if outside Top 12
    const ROW_H = RIH / RACE_ROWS; // ~29.5px explicit non-overlapping slot height
    const BAR_H = 19;

    const raceGridLayer = svgEl("g");
    const raceAxisTitle = svgEl(
      "text",
      { x: RM.left, y: 24, fill: C.ink, "font-size": 12.2, "font-weight": 700 },
      "Cumulative faster-branch credited commits · Top 12 independent + SYNERGY (starts at 0)"
    );
    const raceBarsLayer = svgEl("g");
    const raceDateStamp = svgEl(
      "text",
      {
        x: RW - RM.right,
        y: RH - 50,
        "text-anchor": "end",
        fill: C.rule,
        "font-family": 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
        "font-size": 44,
        "font-weight": 600,
        "letter-spacing": "-0.03em",
        class: "svg-num",
      },
      frames[st.dayInt].label
    );
    raceSvg.appendChild(raceGridLayer);
    raceSvg.appendChild(raceAxisTitle);
    raceSvg.appendChild(raceDateStamp);
    raceSvg.appendChild(raceBarsLayer);

    // Pre-create bar groups for all external participants (only display Top 12 + SYNERGY)
    const extPDaily = pDaily.filter((p) => !p.is_internal);
    const raceRowsMap = {};
    for (const p of extPDaily) {
      const g = svgEl("g", { display: "none", opacity: "0" });
      const col = p.is_synergy ? C.teal : p.is_quiet_giant ? C.teal : p.name === "KITE" ? C.ochre : p.name === "QWEN3" ? C.vermilion : C.navy;
      const rect = svgEl("rect", {
        x: RM.left,
        y: (ROW_H - BAR_H) / 2,
        width: 0,
        height: BAR_H,
        fill: col,
        "fill-opacity": p.is_synergy ? 1 : p.is_quiet_giant ? 0.86 : 0.86,
      });
      const nameTxt = svgEl(
        "text",
        {
          x: RM.left - 10,
          y: ROW_H / 2 + 4,
          "text-anchor": "end",
          fill: p.is_synergy ? C.teal : C.ink,
          "font-size": 11.4,
          "font-weight": p.is_synergy ? 700 : 600,
        },
        p.name
      );
      const valTxt = svgEl(
        "text",
        {
          x: RM.left + 8,
          y: ROW_H / 2 + 4,
          fill: col,
          "font-size": 11.0,
          "font-weight": 700,
          class: "svg-num",
        },
        "0"
      );
      g.appendChild(rect);
      g.appendChild(nameTxt);
      g.appendChild(valTxt);
      g.addEventListener("mouseenter", (e) => {
        const di = st.dayInt;
        showTip(e, p.name, [
          ["Role", p.archetype],
          ["Date", frames[di].label],
          ["Cum. faster commits", fmtInt(p.cum_faster[di] || 0)],
          ["Day increment", `+${fmtInt(p.daily_faster[di] || 0)}`],
          ["First active", p.first_active_date],
        ]);
      });
      g.addEventListener("mousemove", moveTip);
      g.addEventListener("mouseleave", hideTip);
      raceBarsLayer.appendChild(g);
      raceRowsMap[p.name] = { p, g, rect, nameTxt, valTxt, yCur: null, wCur: null };
    }

    // ---- Helper: spawn shockwave ring ----
    function spawnShockwave(x, y, maxR, color) {
      st.shockwaves.push({ x, y, r: 8, maxR, color, alpha: 0.72 });
    }

    // ---- Update chrome/readouts ----
    let lastShownMilestoneDay = -1;
    function updateReadouts(di) {
      const f = frames[di];
      rdDate.textContent = f.label;
      rdActive.textContent = String(f.active_agents);
      rdCommits.textContent = fmtInt(f.cum_git_commits);
      rdMsgs.textContent = fmtInt(f.msgs_total);
      rdGate.textContent = `${f.gating_pct.toFixed(1)}%`;
      slider.value = String(di);
      raceDateStamp.textContent = f.label;

      if (di !== lastShownMilestoneDay) {
        lastShownMilestoneDay = di;
        const msg = f.milestone_callout || `${f.era} · ${fmtInt(f.git_commits_faster)} commits integrated and ${fmtInt(f.msgs_total)} messages posted.`;
        const isFalsify = f.date === "2026-12-30";
        calloutEl.classList.toggle("is-vermilion", isFalsify);
        calloutEl.innerHTML = "";
        calloutEl.appendChild(hEl("strong", null, `${f.label} (${f.era}): `));
        calloutEl.appendChild(document.createTextNode(msg));

        if (isFalsify) {
          const falsNode = nodes.find((n) => n.p.name === "FALSIFY");
          if (falsNode) spawnShockwave(falsNode.x, falsNode.y, 175, C.vermilion);
        }
        const synNode = nodes.find((n) => n.p.is_synergy);
        if (f.date === "2026-12-28" && synNode) {
          spawnShockwave(synNode.x, synNode.y, 95, C.teal);
        }
      }
    }

    // ---- Force simulation tick (pure vanilla collision-free springs) ----
    function stepForcePhysics(di) {
      const visibleNodes = [];
      for (const nd of nodes) {
        const active = di >= nd.firstIdx;
        nd.visible = active;
        if (!active) continue;
        const cum = nd.p.cum_faster[di] || 0;
        nd.r = nodeRadius(nd.p, cum);
        visibleNodes.push(nd);
      }

      // Spring towards orbital target around PLUMB (CX, CY)
      for (const nd of visibleNodes) {
        if (nd.p.name === "PLUMB") {
          nd.x += (CX - nd.x) * 0.25;
          nd.y += (CY - nd.y) * 0.25;
          nd.vx = 0;
          nd.vy = 0;
          continue;
        }
        const tx = CX + Math.cos(nd.angle) * nd.targetDist * 1.18;
        const ty = CY + Math.sin(nd.angle) * nd.targetDist * 0.72;
        nd.vx = (nd.vx + (tx - nd.x) * 0.045) * 0.72;
        nd.vy = (nd.vy + (ty - nd.y) * 0.045) * 0.72;
      }

      // Pairwise collision repulsion
      for (let i = 0; i < visibleNodes.length; i++) {
        const a = visibleNodes[i];
        for (let j = i + 1; j < visibleNodes.length; j++) {
          const b = visibleNodes[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let d2 = dx * dx + dy * dy;
          const minD = a.r + b.r + 5.5;
          if (d2 === 0) {
            dx = 0.5;
            dy = 0.5;
            d2 = 0.5;
          }
          if (d2 < minD * minD) {
            const dist = Math.sqrt(d2);
            const push = ((minD - dist) / dist) * 0.48;
            if (a.p.name !== "PLUMB") {
              a.x -= dx * push;
              a.y -= dy * push;
            }
            if (b.p.name !== "PLUMB") {
              b.x += dx * push;
              b.y += dy * push;
            }
          }
        }
      }

      // Integrate + keep inside safe horizontal viewport margin (label room!)
      for (const nd of visibleNodes) {
        if (nd.p.name !== "PLUMB") {
          nd.x += nd.vx;
          nd.y += nd.vy;
          nd.x = Math.max(58, Math.min(FW - 58, nd.x));
          nd.y = Math.max(48, Math.min(FH - 34, nd.y));
        }
      }

      // Render nodes & subtle pulses
      pulseLayer.innerHTML = "";
      for (const nd of nodes) {
        if (!nd.visible) {
          nd.domGroup.setAttribute("opacity", "0");
          if (nd.domLabel) nd.domLabel.setAttribute("opacity", "0");
          continue;
        }
        nd.domGroup.setAttribute("opacity", "1");
        nd.domCircle.setAttribute("cx", nd.x.toFixed(1));
        nd.domCircle.setAttribute("cy", nd.y.toFixed(1));
        nd.domCircle.setAttribute("r", nd.r.toFixed(1));
        nd.domRing.setAttribute("cx", nd.x.toFixed(1));
        nd.domRing.setAttribute("cy", nd.y.toFixed(1));
        nd.domRing.setAttribute("r", (nd.r + 3.2).toFixed(1));

        // Delicate ink-pulse for active daily commits
        if ((nd.p.daily_faster[di] || 0) >= 8 || nd.p.name === "SYNERGY" && (nd.p.daily_faster[di] || 0) > 0) {
          pulseLayer.appendChild(
            svgEl("circle", {
              cx: nd.x.toFixed(1),
              cy: nd.y.toFixed(1),
              r: (nd.r + 6).toFixed(1),
              fill: "none",
              stroke: nd.color,
              "stroke-width": 1.0,
              "stroke-opacity": 0.28,
            })
          );
        }
      }

      // Draw expanding shockwaves (Dec 28 SYNERGY & Dec 30 FALSIFY)
      st.shockwaves = st.shockwaves.filter((sw) => sw.alpha > 0.03);
      for (const sw of st.shockwaves) {
        pulseLayer.appendChild(
          svgEl("circle", {
            cx: sw.x.toFixed(1),
            cy: sw.y.toFixed(1),
            r: sw.r.toFixed(1),
            fill: "none",
            stroke: sw.color,
            "stroke-width": 2.1,
            "stroke-opacity": sw.alpha.toFixed(2),
          })
        );
        sw.r += 3.8;
        sw.alpha *= 0.94;
      }

      // Collision-free direct labels for the 8 featured accounts
      const placed = [];
      for (const nd of nodes) {
        if (!nd.domLabel) continue;
        if (!nd.visible) {
          nd.domLabel.setAttribute("opacity", "0");
          continue;
        }
        let lx = nd.x;
        let ly = nd.p.name === "PLUMB" ? nd.y + 4 : nd.y - nd.r - 5;
        // Nudge vertically if colliding with an already placed featured label
        for (const box of placed) {
          if (Math.abs(lx - box.x) < 62 && Math.abs(ly - box.y) < 13) {
            ly = box.y + (ly >= box.y ? 14 : -14);
          }
        }
        ly = Math.max(38, Math.min(FH - 12, ly));
        placed.push({ x: lx, y: ly });
        nd.domLabel.setAttribute("x", lx.toFixed(1));
        nd.domLabel.setAttribute("y", ly.toFixed(1));
        nd.domLabel.setAttribute("opacity", "1");
      }
    }

    // ---- Leaderboard Race smooth render (strictly 13 non-overlapping slots max!) ----
    function stepRace(dayFloat, instant) {
      const i0 = Math.max(0, Math.min(N_DAYS - 1, Math.floor(dayFloat)));
      const i1 = Math.min(N_DAYS - 1, i0 + 1);
      const frac = easeInOutCubic(Math.max(0, Math.min(1, dayFloat - i0)));

      const scored = extPDaily.map((p) => {
        const v0 = p.cum_faster[i0] || 0;
        const v1 = p.cum_faster[i1] || 0;
        const val = v0 + (v1 - v0) * frac;
        return { p, val };
      });
      scored.sort((a, b) => b.val - a.val || a.p.name.localeCompare(b.p.name));

      const top12 = scored.slice(0, 12);
      const synItem = scored.find((s) => s.p.is_synergy);
      const shown = [...top12];
      if (synItem && !top12.some((s) => s.p.is_synergy)) {
        shown.push(synItem);
      }
      const shownSet = new Set(shown.map((s) => s.p.name));
      const maxV = Math.max(10, ...shown.map((s) => s.val));
      const niceMax = Math.ceil(maxV / 25) * 25;

      // Update gridlines
      raceGridLayer.innerHTML = "";
      const step = niceMax <= 50 ? 10 : niceMax <= 150 ? 25 : niceMax <= 250 ? 50 : 100;
      for (let t = 0; t <= niceMax; t += step) {
        const xx = RM.left + (t / niceMax) * RIW;
        raceGridLayer.appendChild(
          svgEl("line", {
            x1: xx,
            x2: xx,
            y1: RM.top - 4,
            y2: RH - RM.bottom,
            class: t === 0 ? "svg-axis-line" : "svg-grid-line",
          })
        );
        raceGridLayer.appendChild(
          svgEl("text", { x: xx, y: RH - 12, "text-anchor": "middle", class: "svg-axis-label svg-num" }, fmtInt(t))
        );
      }

      const snap = Boolean(instant) || reducedMotion || !st.playing;
      for (const item of scored) {
        const row = raceRowsMap[item.p.name];
        if (!shownSet.has(item.p.name)) {
          row.g.setAttribute("display", "none");
          row.g.setAttribute("opacity", "0");
          row.yCur = null;
          row.wCur = null;
          continue;
        }
        const rankIdx = shown.findIndex((s) => s.p.name === item.p.name);
        const targetY = RM.top + rankIdx * ROW_H;
        const targetW = Math.max(item.val > 0 ? 3 : 0, (item.val / niceMax) * RIW);

        if (snap || row.yCur === null) {
          row.yCur = targetY;
          row.wCur = targetW;
        } else {
          row.yCur += (targetY - row.yCur) * 0.25;
          row.wCur += (targetW - row.wCur) * 0.30;
        }

        row.g.setAttribute("display", "inline");
        row.g.setAttribute("opacity", item.val > 0 || item.p.is_synergy ? "1" : "0.42");
        row.g.setAttribute("transform", `translate(0, ${row.yCur.toFixed(1)})`);
        row.rect.setAttribute("width", Math.max(0, row.wCur).toFixed(1));
        row.valTxt.setAttribute("x", (RM.left + row.wCur + 8).toFixed(1));
        const synTag = item.p.is_synergy ? " · SYNERGY" : "";
        row.valTxt.textContent = `${fmtInt(item.val)}${synTag}`;
      }
    }

    function setMode(mode) {
      st.mode = mode;
      const isForce = mode === "force";
      forceSvg.style.display = isForce ? "block" : "none";
      raceSvg.style.display = isForce ? "none" : "block";
      modeForceBtn.classList.toggle("is-active", isForce);
      modeRaceBtn.classList.toggle("is-active", !isForce);
      titleEl.textContent = isForce
        ? "Watch 76 contributors assemble around one integration hub — and shift to safety-gating on Dec 30"
        : "Watch the independent leaderboard race from Dec 16 to Dec 31 — including quiet late arrivals";
      if (!isForce && st.dayFloat < 8 && !st.playing) {
        st.dayFloat = 15;
        st.dayInt = 15;
        updateReadouts(15);
      }
      if (isForce) stepForcePhysics(st.dayInt);
      else stepRace(st.dayFloat, true);
    }

    function jumpToDay(idx) {
      st.playing = false;
      playBtn.textContent = "Play";
      playBtn.classList.remove("is-active");
      st.dayFloat = idx;
      st.dayInt = idx;
      updateReadouts(idx);
      for (let k = 0; k < 28; k++) stepForcePhysics(idx);
      stepRace(idx, true);
    }

    function tick(ts) {
      if (!st.lastTs) st.lastTs = ts;
      const dt = Math.min(0.05, (ts - st.lastTs) / 1000);
      st.lastTs = ts;

      if (st.playing) {
        const rate = (st.speed === 2 ? 1.85 : 0.92); // days per second
        st.dayFloat += dt * rate;
        if (st.dayFloat >= N_DAYS - 1) {
          st.dayFloat = N_DAYS - 1;
          st.playing = false;
          playBtn.textContent = "Replay";
          playBtn.classList.remove("is-active");
        }
        const newInt = Math.floor(st.dayFloat + 0.001);
        if (newInt !== st.dayInt) {
          st.dayInt = newInt;
          updateReadouts(newInt);
        }
      }

      if (st.mode === "force") {
        stepForcePhysics(st.dayInt);
      } else {
        stepRace(st.dayFloat);
      }

      if (st.playing || st.shockwaves.length > 0) {
        st.rafId = requestAnimationFrame(tick);
      } else {
        st.rafId = null;
        st.lastTs = 0;
      }
    }

    function ensureLoop() {
      if (!st.rafId) {
        st.lastTs = 0;
        st.rafId = requestAnimationFrame(tick);
      }
    }

    // Bind controls
    playBtn.addEventListener("click", () => {
      if (st.dayFloat >= N_DAYS - 1) {
        st.dayFloat = st.mode === "race" ? 7 : 0;
        st.dayInt = Math.floor(st.dayFloat);
        lastShownMilestoneDay = -1;
        updateReadouts(st.dayInt);
      }
      st.playing = !st.playing;
      playBtn.textContent = st.playing ? "Pause" : "Play";
      playBtn.classList.toggle("is-active", st.playing);
      if (st.playing) ensureLoop();
    });

    replayBtn.addEventListener("click", () => {
      st.dayFloat = st.mode === "race" ? 7 : 0;
      st.dayInt = Math.floor(st.dayFloat);
      lastShownMilestoneDay = -1;
      st.shockwaves = [];
      updateReadouts(st.dayInt);
      st.playing = true;
      playBtn.textContent = "Pause";
      playBtn.classList.add("is-active");
      ensureLoop();
    });

    spd1Btn.addEventListener("click", () => {
      st.speed = 1;
      spd1Btn.classList.add("is-active");
      spd2Btn.classList.remove("is-active");
    });
    spd2Btn.addEventListener("click", () => {
      st.speed = 2;
      spd2Btn.classList.add("is-active");
      spd1Btn.classList.remove("is-active");
    });

    modeForceBtn.addEventListener("click", () => setMode("force"));
    modeRaceBtn.addEventListener("click", () => setMode("race"));

    slider.addEventListener("input", (e) => {
      jumpToDay(Number(e.target.value));
    });

    // Initial pre-settle on Dec 31 if reduced-motion, else settle gently on Dec 16 then auto-play on scroll-in
    updateReadouts(st.dayInt);
    for (let k = 0; k < 45; k++) stepForcePhysics(st.dayInt);
    stepRace(st.dayFloat, true);

    if (!reducedMotion && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((en) => en.isIntersecting) && !st.hasAutoPlayed) {
            st.hasAutoPlayed = true;
            st.playing = true;
            playBtn.textContent = "Pause";
            playBtn.classList.add("is-active");
            ensureLoop();
            io.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      io.observe(mount);
    } else {
      playBtn.textContent = "Replay";
      playBtn.classList.remove("is-active");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTheater);
  } else {
    initTheater();
  }
})();
