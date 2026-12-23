/* ==========================================================================
   Energiezentrale BW – Interaktive Logik
   Scroll-Storytelling Canvas, Ersparnis-Visualisierer, SHRS-Einwandbehandlung,
   Scroll-Zeitlinie & 10-Minuten-Ersparnis-Check (WhatsApp / E-Mail)
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const progressEl = document.getElementById("scrollProgress");
  const navbar = document.getElementById("navbar");
  const menuBtn = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => {
        mobileDrawer.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Spotlight Hover Effect on Cards */
  document.querySelectorAll(".card").forEach(card => {
    card.addEventListener("mousemove", e => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
      card.style.setProperty("--my", (e.clientY - rect.top) + "px");
    });
  });

  /* Scroll-Reveal Observer */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => revealObs.observe(el));

  /* Interactive Scroll-Storytelling Stage (HTML5 Canvas) */
  const canvas = document.getElementById("energyCanvas");
  const scrollTrack = document.getElementById("scrollTrack");
  const storySteps = Array.from(document.querySelectorAll(".story-step"));
  const storyProgressFill = document.getElementById("storyProgressFill");
  const hudPhaseBadge = document.getElementById("hudPhaseBadge");
  const hudMeter = document.getElementById("hudMeter");

  let manualPhase = null;
  let scrollPhase = 0;
  let displayPhase = 0;
  let animTick = 0;

  const phaseMeta = [
    { badge: "PHASE 01 · TARIFDSCHUNGEL", meter: "Hohe Kosten · Grundversorgung" },
    { badge: "PHASE 02 · DIGITALER SCAN", meter: "Verbrauch & Fristen im Fokus" },
    { badge: "PHASE 03 · OPTIMIERUNG", meter: "Top-Konditionen & Preisgarantie" },
    { badge: "PHASE 04 · 24/7 SCHUTZ", meter: "Dauerhafte Überwachung aktiv" }
  ];

  storySteps.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      manualPhase = idx;
      updateStepUI(idx);
      setTimeout(() => { manualPhase = null; }, 4500);
    });
  });

  function updateStepUI(activeIdx) {
    storySteps.forEach((s, i) => s.classList.toggle("active", i === activeIdx));
    const meta = phaseMeta[activeIdx] || phaseMeta[0];
    if (hudPhaseBadge) hudPhaseBadge.textContent = meta.badge;
    if (hudMeter) hudMeter.textContent = meta.meter;
    if (storyProgressFill) storyProgressFill.style.width = (((activeIdx + 1) / 4) * 100) + "%";
  }

  const nodes = Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2;
    const ring = i < 8 ? 0.24 : i < 18 ? 0.52 : 0.78;
    return {
      cx: 0.12 + ((i * 37) % 76) / 100,
      cy: 0.16 + ((i * 53) % 68) / 100,
      ox: 0.5 + Math.cos(angle) * ring * 0.38,
      oy: 0.52 + Math.sin(angle) * ring * 0.36,
      phase: i * 0.45
    };
  });

  function drawEnergyCanvas() {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const tw = Math.round(rect.width * dpr);
      const th = Math.round(rect.height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
    }
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const target = manualPhase !== null ? manualPhase : scrollPhase;
    displayPhase += (target - displayPhase) * 0.09;
    animTick += prefersReduced ? 0.005 : 0.022;

    const p = Math.max(0, Math.min(3, displayPhase));
    const order = Math.min(1, p / 1.4);
    const goldMix = Math.max(0, Math.min(1, (p - 1.3) / 1.1));
    const shieldMix = Math.max(0, Math.min(1, (p - 2.1) / 0.8));

    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.52, w * 0.04, w * 0.5, h * 0.52, w * 0.65);
    if (p < 0.9) {
      bgGrad.addColorStop(0, "rgba(244, 63, 94, 0.22)");
      bgGrad.addColorStop(0.55, "rgba(7, 79, 165, 0.14)");
      bgGrad.addColorStop(1, "rgba(4, 7, 13, 1)");
    } else {
      bgGrad.addColorStop(0, "rgba(" + Math.round(34 + goldMix * 220) + "," + Math.round(200 - goldMix * 10) + "," + Math.round(255 - goldMix * 210) + ",0.22)");
      bgGrad.addColorStop(0.55, "rgba(7, 79, 165, 0.24)");
      bgGrad.addColorStop(1, "rgba(4, 7, 13, 1)");
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(34, 200, 255, 0.07)";
    ctx.lineWidth = 1;
    const step = 36 * dpr;
    for (let x = 0; x < w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const t = i / 80;
      const x = t * w;
      const chaosWave = Math.sin(t * 24 + animTick * 3) * 28 * dpr + Math.cos(t * 41 - animTick * 2) * 14 * dpr;
      const smoothWave = Math.sin(t * 6 + animTick) * 10 * dpr;
      const baselineY = h * (0.38 + order * 0.22 + goldMix * 0.08);
      const y = baselineY + chaosWave * (1 - order) + smoothWave * order;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = p < 0.85 ? "rgba(244, 63, 94, 0.78)" : goldMix > 0.4 ? "rgba(255, 200, 35, 0.88)" : "rgba(34, 200, 255, 0.88)";
    ctx.lineWidth = 2.6 * dpr;
    ctx.stroke();

    const pts = nodes.map(n => {
      const jitterX = Math.sin(animTick * 1.4 + n.phase) * 0.028 * (1 - order * 0.75);
      const jitterY = Math.cos(animTick * 1.2 + n.phase) * 0.028 * (1 - order * 0.75);
      return {
        x: (n.cx * (1 - order) + n.ox * order + jitterX) * w,
        y: (n.cy * (1 - order) + n.oy * order + jitterY) * h
      };
    });

    ctx.lineWidth = 1.1 * dpr;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dist = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (dist < 115 * dpr) {
          const alpha = (1 - dist / (115 * dpr)) * 0.35;
          ctx.strokeStyle = p < 0.8
            ? "rgba(249,115,22," + alpha + ")"
            : goldMix > 0.5
              ? "rgba(255,200,35," + alpha + ")"
              : "rgba(34,200,255," + alpha + ")";
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
        }
      }
    }

    pts.forEach((pt, idx) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, (idx % 3 === 0 ? 4.2 : 2.8) * dpr, 0, Math.PI * 2);
      ctx.fillStyle = p < 0.8 ? "#FB7185" : goldMix > 0.45 ? "#FFD966" : "#22C8FF";
      ctx.fill();
    });

    if (p > 0.55 && p < 1.85) {
      const scanIntensity = 1 - Math.abs(p - 1.15) / 0.7;
      const scanX = ((Math.sin(animTick * 1.4) + 1) / 2) * w;
      const beam = ctx.createLinearGradient(scanX - 55 * dpr, 0, scanX + 55 * dpr, 0);
      beam.addColorStop(0, "rgba(34, 200, 255, 0)");
      beam.addColorStop(0.5, "rgba(34, 200, 255, " + Math.max(0, scanIntensity * 0.55) + ")");
      beam.addColorStop(1, "rgba(34, 200, 255, 0)");
      ctx.fillStyle = beam;
      ctx.fillRect(scanX - 55 * dpr, 0, 110 * dpr, h);
    }

    if (goldMix > 0.05) {
      const cx = w * 0.5;
      const cy = h * 0.52;
      const coreR = (28 + goldMix * 20) * dpr;
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreR * 2.5);
      glow.addColorStop(0, "rgba(255, 217, 102, " + (0.85 * goldMix) + ")");
      glow.addColorStop(0.45, "rgba(34, 200, 255, " + (0.35 * goldMix) + ")");
      glow.addColorStop(1, "rgba(34, 200, 255, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, coreR * 2.5, 0, Math.PI * 2); ctx.fill();

      ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 200, 35, " + (0.92 * goldMix) + ")"; ctx.fill();

      ctx.fillStyle = "#05080F";
      ctx.beginPath();
      ctx.moveTo(cx + 3 * dpr, cy - 16 * dpr);
      ctx.lineTo(cx - 10 * dpr, cy + 2 * dpr);
      ctx.lineTo(cx - 1 * dpr, cy + 2 * dpr);
      ctx.lineTo(cx - 4 * dpr, cy + 16 * dpr);
      ctx.lineTo(cx + 10 * dpr, cy - 2 * dpr);
      ctx.lineTo(cx + 1 * dpr, cy - 2 * dpr);
      ctx.closePath();
      ctx.fill();
    }

    if (shieldMix > 0.05) {
      const cx = w * 0.5;
      const cy = h * 0.52;
      [84, 118].forEach((r, idx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(animTick * (idx === 0 ? 0.5 : -0.35));
        ctx.strokeStyle = idx === 0
          ? "rgba(34, 200, 255, " + (0.65 * shieldMix) + ")"
          : "rgba(16, 185, 129, " + (0.55 * shieldMix) + ")";
        ctx.lineWidth = 2 * dpr;
        ctx.setLineDash([16 * dpr, 10 * dpr]);
        ctx.beginPath(); ctx.arc(0, 0, r * dpr, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      });
    }

    requestAnimationFrame(drawEnergyCanvas);
  }
  if (canvas) requestAnimationFrame(drawEnergyCanvas);

  /* Scroll Listener */
  const timelineWrap = document.getElementById("timelineWrap");
  const timelineFill = document.getElementById("timelineFill");
  const timelineItems = Array.from(document.querySelectorAll(".timeline-item"));

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressEl && docHeight > 0) {
      progressEl.style.width = Math.min(100, (scrollTop / docHeight) * 100) + "%";
    }
    if (navbar) navbar.classList.toggle("scrolled", scrollTop > 30);

    if (scrollTrack && window.innerWidth > 980) {
      const rect = scrollTrack.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable > 0) {
        const ratio = Math.max(0, Math.min(1, -rect.top / scrollable));
        scrollPhase = ratio * 3;
        if (manualPhase === null) {
          const activeIdx = Math.min(3, Math.floor(ratio * 4));
          updateStepUI(activeIdx);
        }
      }
    }

    if (timelineWrap && timelineFill) {
      const tRect = timelineWrap.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.68;
      const pct = Math.max(0, Math.min(100, ((triggerY - tRect.top) / tRect.height) * 100));
      timelineFill.style.height = pct + "%";
      timelineItems.forEach(item => {
        if (item.getBoundingClientRect().top < window.innerHeight * 0.82) item.classList.add("in-view");
      });
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Interaktiver Ersparnis- & Grundversorgungs-Visualisierer */
  const kwhSlider = document.getElementById("kwhSlider");
  const kwhVal = document.getElementById("kwhVal");
  const gvCostEl = document.getElementById("gvCost");
  const ezCostEl = document.getElementById("ezCost");
  const gvBar = document.getElementById("gvBar");
  const ezBar = document.getElementById("ezBar");
  const saveYearEl = document.getElementById("saveYear");
  const saveTwoYearEl = document.getElementById("saveTwoYear");
  const vizTypeBtns = document.querySelectorAll("[data-viz-type]");
  let vizType = "strom";

  function updateVisualizer() {
    if (!kwhSlider) return;
    const kwh = Number(kwhSlider.value);
    const gvRate = vizType === "strom" ? 0.42 : 0.145;
    const ezRate = vizType === "strom" ? 0.31 : 0.105;
    const baseGv = vizType === "strom" ? 185 : 210;
    const baseEz = vizType === "strom" ? 155 : 170;

    const gvYear = Math.round(kwh * gvRate + baseGv);
    const ezYear = Math.round(kwh * ezRate + baseEz);
    const diff = Math.max(0, gvYear - ezYear);

    if (kwhVal) kwhVal.textContent = kwh.toLocaleString("de-DE") + " kWh / Jahr";
    if (gvCostEl) gvCostEl.textContent = "ca. " + gvYear.toLocaleString("de-DE") + " € / Jahr";
    if (ezCostEl) ezCostEl.textContent = "ca. " + ezYear.toLocaleString("de-DE") + " € / Jahr";
    if (gvBar) gvBar.style.width = "100%";
    if (ezBar) ezBar.style.width = Math.max(38, Math.round((ezYear / gvYear) * 100)) + "%";
    if (saveYearEl) saveYearEl.textContent = "ca. " + diff.toLocaleString("de-DE") + " € / Jahr";
    if (saveTwoYearEl) saveTwoYearEl.textContent = "In 24 Monaten ca. " + (diff * 2).toLocaleString("de-DE") + " € Potenzial";
  }

  vizTypeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      vizType = btn.dataset.vizType;
      vizTypeBtns.forEach(b => b.classList.toggle("active", b === btn));
      if (kwhSlider) {
        if (vizType === "strom") {
          kwhSlider.min = "1500"; kwhSlider.max = "15000"; kwhSlider.step = "250"; kwhSlider.value = "3500";
        } else {
          kwhSlider.min = "5000"; kwhSlider.max = "40000"; kwhSlider.step = "500"; kwhSlider.value = "15000";
        }
      }
      updateVisualizer();
    });
  });
  if (kwhSlider) {
    kwhSlider.addEventListener("input", updateVisualizer);
    updateVisualizer();
  }

  /* SHRS-inspirierte Einwandbehandlung */
  const objections = [
    {
      q: "„Fällt beim Wechsel der Strom oder das Gas aus?“",
      title: "Ihre Versorgung ist gesetzlich zu 100 % geschützt.",
      text: "Das verstehen wir absolut – genau diese Frage hören wir am häufigsten. Ein Anbieterwechsel ist rein kaufmännisch. Am Zähler und an den Leitungen ändert sich nichts, und der örtliche Netzbetreiber garantiert gesetzlich eine unterbrechungsfreie Versorgung.",
      facts: [
        "Kein Technikerbesuch, kein Zählertausch, keine Sekunde Unterbrechung",
        "Gesetzliche Ersatzversorgung schließt jede Versorgungslücke aus",
        "Sie merken den Wechsel nur an einer Sache: Ihrer niedrigeren Rechnung"
      ]
    },
    {
      q: "„Warum nicht einfach ein Vergleichsportal?“",
      title: "Ein Portal lässt Sie nach dem Klick allein – wir bleiben an Ihrer Seite.",
      text: "Vergleichsportale zeigen oft Lockangebote mit hohen Preissprüngen ab dem zweiten Jahr. Wenn es Rückfragen gibt, eine Preiserhöhung kommt oder Fristen ablaufen, müssen Sie selbst hinterhertelefonieren. Bei uns haben Sie persönliche Ansprechpartner und eine dauerhafte Überwachung.",
      facts: [
        "Wir prüfen Gesamtkosten, Preisgarantien und seriöse Anbieter-Bewertungen",
        "Dauerhafte Markt- und Fristenüberwachung statt einmaligem Abschluss",
        "Alle Dokumente, Rechnungen und Verträge geordnet in Ihrem Kundenportal"
      ]
    },
    {
      q: "„Ich habe keine Zeit für Papierkram.“",
      title: "Genau dafür sind wir da – ein Foto genügt.",
      text: "Die meisten unserer Kunden haben im Alltag schlicht keine Lust auf Warteschleifen, Kündigungsfristen und Kleingedrucktes. Sie schicken uns kurz ein Foto Ihrer letzten Abrechnung oder Ihres Zählers – den kompletten Rest erledigen wir für Sie.",
      facts: [
        "In wenigen Minuten gestartet – bequem per WhatsApp oder E-Mail",
        "Kündigung beim alten Anbieter und Anmeldung laufen komplett über uns",
        "Klare, verständliche Infos statt kompliziertem Energiejargon"
      ]
    },
    {
      q: "„Was kostet mich euer Service eigentlich?“",
      title: "Für Sie 100 % kostenlos und völlig unverbindlich.",
      text: "Transparenz ist die Basis für Vertrauen: Unser Ersparnis-Check, die persönliche Beratung, die Wechselabwicklung und auch das digitale Kundenportal kosten Sie keinen einzigen Cent extra. Sie zahlen ausschließlich Ihren regulären Energietarif direkt an den Versorger.",
      facts: [
        "Keine Beratungsgebühr, keine versteckten Kosten, kein Abo",
        "Sie entscheiden immer frei und ohne Druck, ob Sie wechseln möchten",
        "Lohnt sich ein Wechsel aktuell nicht, sagen wir Ihnen das ganz ehrlich"
      ]
    },
    {
      q: "„Mein aktueller Vertrag läuft doch noch!“",
      title: "Perfekt – gerade jetzt lassen sich Top-Preise im Voraus sichern.",
      text: "Viele denken, man könne erst kurz vor Vertragsende handeln. Dabei lassen sich gute Konditionen oft schon viele Monate vor Ablauf sichern – und im Falle einer Preiserhöhung greift sogar ein Sonderkündigungsrecht. Wer früh prüft, verpasst keine Frist.",
      facts: [
        "Wir behalten Ihr Vertragsende und alle Kündigungsfristen im Blick",
        "Anschlussverträge lassen sich rechtzeitig mit Preisgarantie sichern",
        "Bei Preiserhöhungen prüfen wir sofort Ihre Wechselmöglichkeiten"
      ]
    },
    {
      q: "„Ich bin eigentlich zufrieden mit meinem Anbieter.“",
      title: "Zufriedenheit ist super – aber zahlen Sie auch einen fairen Preis?",
      text: "Viele zufriedene Kunden zahlen aus Gewohnheit Hunderte Euro pro Jahr zu viel, weil Tarife nach der Erstlaufzeit stillschweigend teurer werden. Ein kurzer, unverbindlicher Check gibt Ihnen sofort Klarheit – und wenn Ihr Tarif schon top ist, bestätigen wir Ihnen das gerne.",
      facts: [
        "Objektiver Vergleich gegenüber Ihrem aktuellen Preis und der Grundversorgung",
        "Ehrliche Einschätzung statt Verkaufsdruck",
        "In wenigen Minuten wissen Sie sicher, woran Sie sind"
      ]
    }
  ];

  const objTabsWrap = document.getElementById("objTabs");
  const objQuote = document.getElementById("objQuote");
  const objTitle = document.getElementById("objTitle");
  const objText = document.getElementById("objText");
  const objFacts = document.getElementById("objFacts");

  function renderObjection(idx) {
    const item = objections[idx];
    if (!item) return;
    if (objQuote) objQuote.textContent = item.q;
    if (objTitle) objTitle.textContent = item.title;
    if (objText) objText.textContent = item.text;
    if (objFacts) objFacts.innerHTML = item.facts.map(f => "<li>" + f + "</li>").join("");
    if (objTabsWrap) {
      objTabsWrap.querySelectorAll(".obj-tab").forEach((b, i) => b.classList.toggle("active", i === idx));
    }
  }

  if (objTabsWrap) {
    objTabsWrap.innerHTML = objections.map((o, i) =>
      '<button type="button" class="obj-tab ' + (i === 0 ? "active" : "") + '" data-obj="' + i + '"><span>' + o.q + '</span><span>→</span></button>'
    ).join("");
    objTabsWrap.querySelectorAll(".obj-tab").forEach(btn => {
      btn.addEventListener("click", () => renderObjection(Number(btn.dataset.obj)));
    });
    renderObjection(0);
  }

  /* 4-Schritte-Assistent: „In 10 Minuten zur Ersparnis“ */
  const wizardState = {
    step: 1,
    kundentyp: "Privatkunde",
    sparte: "Strom & Gas",
    inputMode: "kwh",
    plz: "",
    wert: "",
    anbieter: "",
    name: "",
    kanal: "WhatsApp",
    hinweis: ""
  };

  const panels = Array.from(document.querySelectorAll(".wizard-panel"));
  const indicators = Array.from(document.querySelectorAll(".w-step-ind"));

  function goToStep(stepNum) {
    wizardState.step = stepNum;
    panels.forEach(p => p.classList.toggle("active", Number(p.dataset.step) === stepNum));
    indicators.forEach((ind, i) => {
      ind.classList.toggle("active", i + 1 === stepNum);
      ind.classList.toggle("done", i + 1 < stepNum);
    });
    if (stepNum === 5) buildSummary();
  }

  document.querySelectorAll("[data-choice-group]").forEach(card => {
    card.addEventListener("click", () => {
      const group = card.dataset.choiceGroup;
      wizardState[group] = card.dataset.value;
      document.querySelectorAll('[data-choice-group="' + group + '"]').forEach(c => c.classList.toggle("selected", c === card));
      if (group === "kundentyp") setTimeout(() => goToStep(2), 160);
      if (group === "sparte") setTimeout(() => goToStep(3), 160);
    });
  });

  const modeBtns = document.querySelectorAll("[data-input-mode]");
  const wertLabel = document.getElementById("wertLabel");
  const wertInput = document.getElementById("wWert");
  const wertWrap = document.getElementById("wertWrap");
  const fotoHint = document.getElementById("fotoHint");
  const chipRow = document.getElementById("wChips");
  const step3Error = document.getElementById("step3Error");
  const step4Error = document.getElementById("step4Error");
  const plzInput = document.getElementById("wPlz");

  function showError(el, msg, field) {
    if (el) { el.textContent = msg; el.hidden = false; }
    if (field) { field.classList.add("invalid"); field.focus(); }
  }
  function clearError(el, field) {
    if (el) { el.hidden = true; el.textContent = ""; }
    if (field) field.classList.remove("invalid");
  }

  function renderChips() {
    if (!chipRow) return;
    const chips = wizardState.inputMode === "kwh"
      ? ["2.500 kWh", "4.000 kWh", "12.000 kWh", "25.000+ kWh"]
      : ["70 €/Monat", "120 €/Monat", "200 €/Monat", "400+ €/Monat"];
    chipRow.innerHTML = chips.map(c => '<button type="button" class="chip">' + c + '</button>').join("");
    chipRow.querySelectorAll(".chip").forEach(btn => {
      btn.addEventListener("click", () => {
        if (wertInput) { wertInput.value = btn.textContent; clearError(step3Error, wertInput); }
      });
    });
  }

  modeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const prev = wizardState.inputMode;
      wizardState.inputMode = btn.dataset.inputMode;
      modeBtns.forEach(b => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      const foto = wizardState.inputMode === "foto";
      if (wertWrap) wertWrap.hidden = foto;
      if (fotoHint) fotoHint.hidden = !foto;
      if (!foto && prev !== wizardState.inputMode && prev !== "foto" && wertInput) wertInput.value = "";
      if (wertLabel) {
        wertLabel.textContent = wizardState.inputMode === "kwh"
          ? "Ca. Jahresverbrauch (kWh, optional)"
          : "Aktueller monatlicher Abschlag (€, optional)";
      }
      if (wertInput) {
        wertInput.placeholder = wizardState.inputMode === "kwh" ? "z. B. 3.500" : "z. B. 110";
      }
      clearError(step3Error, wertInput);
      if (!foto) renderChips();
    });
  });
  renderChips();

  // PLZ: Leerzeichen automatisch entfernen
  if (plzInput) {
    plzInput.addEventListener("input", () => {
      plzInput.value = plzInput.value.replace(/[^0-9]/g, "").slice(0, 5);
      if (/^[0-9]{5}$/.test(plzInput.value)) clearError(step3Error, plzInput);
    });
  }

  function formatWert(raw, mode) {
    const v = raw.trim();
    if (!v) return "";
    if (/^[0-9][0-9.\s]*$/.test(v)) {
      const num = Number(v.replace(/[.\s]/g, ""));
      if (Number.isFinite(num) && num > 0) {
        return num.toLocaleString("de-DE") + (mode === "kwh" ? " kWh" : " € pro Monat");
      }
    }
    return v;
  }

  function validateStep3() {
    const plz = (plzInput && plzInput.value ? plzInput.value : "").replace(/\s/g, "");
    if (!/^[0-9]{5}$/.test(plz)) {
      showError(step3Error, "Bitte geben Sie Ihre 5-stellige Postleitzahl ein.", plzInput);
      return false;
    }
    const raw = (wertInput && wertInput.value ? wertInput.value : "").trim();
    if (wizardState.inputMode !== "foto" && raw) {
      const digits = raw.replace(/[^0-9]/g, "");
      if (digits && Number(digits) === 0) {
        showError(step3Error, "Bitte geben Sie einen Wert größer als 0 ein – oder wählen Sie „Ich schicke ein Foto“.", wertInput);
        return false;
      }
      if (!digits && raw.length < 2) {
        showError(step3Error, "Bitte prüfen Sie Ihre Eingabe – oder wählen Sie „Ich schicke ein Foto“.", wertInput);
        return false;
      }
    }
    clearError(step3Error, plzInput);
    if (wertInput) wertInput.classList.remove("invalid");
    wizardState.plz = plz;
    if (wizardState.inputMode === "foto") {
      wizardState.wert = "Foto von Rechnung/Zähler folgt";
    } else {
      wizardState.wert = formatWert(raw, wizardState.inputMode) || "Nicht angegeben (Foto möglich)";
    }
    const anbEl = document.getElementById("wAnbieter");
    wizardState.anbieter = (anbEl && anbEl.value ? anbEl.value : "").trim() || "Nicht angegeben";
    return true;
  }

  function validateStep4() {
    const nameEl = document.getElementById("wName");
    const name = (nameEl && nameEl.value ? nameEl.value : "").trim();
    if (name.length < 2) {
      showError(step4Error, "Bitte geben Sie Ihren Namen ein, damit wir Sie richtig ansprechen können.", nameEl);
      return false;
    }
    clearError(step4Error, nameEl);
    wizardState.name = name;
    const kanalEl = document.getElementById("wKanal");
    wizardState.kanal = kanalEl ? kanalEl.value : "WhatsApp";
    const hinwEl = document.getElementById("wHinweis");
    wizardState.hinweis = (hinwEl && hinwEl.value ? hinwEl.value : "").trim();
    return true;
  }

  document.querySelectorAll("[data-next]").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = Number(btn.dataset.next);
      if (wizardState.step === 3 && !validateStep3()) return;
      if (wizardState.step === 4 && !validateStep4()) return;
      goToStep(target);
    });
  });

  document.querySelectorAll("[data-prev]").forEach(btn => {
    btn.addEventListener("click", () => goToStep(Number(btn.dataset.prev)));
  });

  // Enter-Taste in Eingabefeldern = Weiter
  [["wPlz", 3, 4], ["wWert", 3, 4], ["wAnbieter", 3, 4], ["wName", 4, 5], ["wHinweis", 4, 5]].forEach(([id, from, to]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (wizardState.step !== from) return;
        if (from === 3 && !validateStep3()) return;
        if (from === 4 && !validateStep4()) return;
        goToStep(to);
      }
    });
  });
  const nameInput = document.getElementById("wName");
  if (nameInput) nameInput.addEventListener("input", () => clearError(step4Error, nameInput));

  let generatedMessage = "";

  function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function buildSummary() {
    const sumEl = document.getElementById("summaryList");
    const waBtn = document.getElementById("sendWaBtn");
    const mailBtn = document.getElementById("sendMailBtn");
    const verbrauchLabel = wizardState.inputMode === "kwh" ? "Jahresverbrauch"
      : wizardState.inputMode === "abschlag" ? "Monatlicher Abschlag" : "Unterlagen";

    if (sumEl) {
      sumEl.innerHTML =
        "<div><span>Name</span><strong>" + escapeHtml(wizardState.name) + "</strong></div>" +
        "<div><span>Kundentyp</span><strong>" + escapeHtml(wizardState.kundentyp) + "</strong></div>" +
        "<div><span>Sparte</span><strong>" + escapeHtml(wizardState.sparte) + "</strong></div>" +
        "<div><span>Postleitzahl</span><strong>" + escapeHtml(wizardState.plz) + "</strong></div>" +
        "<div><span>" + verbrauchLabel + "</span><strong>" + escapeHtml(wizardState.wert) + "</strong></div>" +
        "<div><span>Aktueller Anbieter</span><strong>" + escapeHtml(wizardState.anbieter) + "</strong></div>" +
        "<div><span>Rückmeldeweg</span><strong>" + escapeHtml(wizardState.kanal) + "</strong></div>" +
        (wizardState.hinweis ? "<div><span>Hinweis</span><strong>" + escapeHtml(wizardState.hinweis) + "</strong></div>" : "");
    }

    const lines = [
      "Hallo Energiezentrale-Team,",
      "ich möchte meinen persönlichen Ersparnis-Check starten.",
      "",
      "Meine Angaben:",
      "• Name: " + wizardState.name,
      "• Kundentyp: " + wizardState.kundentyp,
      "• Sparte: " + wizardState.sparte,
      "• PLZ: " + wizardState.plz,
      "• " + verbrauchLabel + ": " + wizardState.wert,
      "• Aktueller Anbieter: " + wizardState.anbieter,
      "• Gewünschte Rückmeldung: " + wizardState.kanal
    ];
    if (wizardState.hinweis) lines.push("• Hinweis: " + wizardState.hinweis);
    lines.push("");
    lines.push(wizardState.inputMode === "foto"
      ? "Das Foto meiner letzten Rechnung bzw. meines Zählers schicke ich direkt im Anschluss mit."
      : "Ein Foto meiner letzten Rechnung oder meines Zählers kann ich bei Bedarf gerne nachreichen.");
    lines.push("");
    lines.push("Vielen Dank und viele Grüße");
    lines.push(wizardState.name);
    generatedMessage = lines.join("\n");

    if (waBtn) waBtn.href = "https://wa.me/491722768128?text=" + encodeURIComponent(generatedMessage);
    if (mailBtn) {
      const subj = "Ersparnis-Check – " + wizardState.sparte + " – PLZ " + wizardState.plz + " – " + wizardState.name;
      mailBtn.href = "mailto:info@energiezentrale-bw.de?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(generatedMessage);
    }
    // Bevorzugten Rückmeldeweg optisch hervorheben
    if (waBtn && mailBtn) {
      const preferMail = wizardState.kanal === "E-Mail";
      waBtn.classList.toggle("btn-lg", true);
      mailBtn.style.order = preferMail ? "-1" : "0";
      waBtn.style.order = preferMail ? "0" : "-1";
    }
  }

  const copyBtn = document.getElementById("copySummaryBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(generatedMessage);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "✓ Text kopiert";
        setTimeout(() => { copyBtn.textContent = orig; }, 2200);
      } catch (e) {
        copyBtn.textContent = "Bitte manuell kopieren";
      }
    });
  }

  const resetBtn = document.getElementById("resetWizardBtn");
  if (resetBtn) resetBtn.addEventListener("click", () => goToStep(4));

  /* Kontakt-Tabs: Rückruf anfordern / Nachricht schreiben */
  const contactTabs = Array.from(document.querySelectorAll(".contact-tab"));
  function setContactTab(name) {
    contactTabs.forEach(t => {
      const on = t.dataset.contactTab === name;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", String(on));
    });
    document.querySelectorAll("[data-contact-panel]").forEach(pnl => {
      const on = pnl.dataset.contactPanel === name;
      pnl.classList.toggle("active", on);
      pnl.hidden = !on;
    });
  }
  contactTabs.forEach(t => t.addEventListener("click", () => setContactTab(t.dataset.contactTab)));
  document.querySelectorAll('a[data-contact-tab]').forEach(a => {
    a.addEventListener("click", () => {
      setContactTab(a.dataset.contactTab);
      if (mobileDrawer && mobileDrawer.classList.contains("open")) {
        mobileDrawer.classList.remove("open");
        if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* Rückruf anfordern – WhatsApp-first */
  const cb = { time: "Egal", topic: "" };
  const cbWaBtn = document.getElementById("cbWaBtn");
  function updateCallbackLink() {
    const lines = ["Hallo Energiezentrale-Team,", "ich hätte gerne einen Rückruf."];
    lines.push("• Wunschzeitraum: " + cb.time);
    if (cb.topic) lines.push("• Thema: " + cb.topic);
    lines.push("", "Vielen Dank und viele Grüße");
    if (cbWaBtn) cbWaBtn.href = "https://wa.me/491722768128?text=" + encodeURIComponent(lines.join("\n"));
  }
  document.querySelectorAll("[data-cb-time]").forEach(btn => {
    btn.addEventListener("click", () => {
      cb.time = btn.dataset.cbTime;
      document.querySelectorAll("[data-cb-time]").forEach(b => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      updateCallbackLink();
    });
  });
  document.querySelectorAll("[data-cb-topic]").forEach(btn => {
    btn.addEventListener("click", () => {
      const already = cb.topic === btn.dataset.cbTopic;
      cb.topic = already ? "" : btn.dataset.cbTopic;
      document.querySelectorAll("[data-cb-topic]").forEach(b => {
        const on = b.dataset.cbTopic === cb.topic;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      updateCallbackLink();
    });
  });
  updateCallbackLink();

  /* Allgemeines Kontaktformular (mailto, optional data-endpoint) */
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    const cErr = document.getElementById("contactError");
    const feedback = document.getElementById("contactFeedback");
    const copyC = document.getElementById("contactCopy");
    const waC = document.getElementById("contactWa");
    const mailAgain = document.getElementById("contactMailAgain");
    let contactText = "";

    contactForm.addEventListener("submit", async e => {
      e.preventDefault();
      const hp = document.getElementById("cWeb");
      if (hp && hp.value) return; // Spam-Falle
      const nameEl = document.getElementById("cName");
      const kontaktEl = document.getElementById("cKontakt");
      const themaEl = document.getElementById("cThema");
      const msgEl = document.getElementById("cNachricht");
      const dsEl = document.getElementById("cDatenschutz");
      [nameEl, kontaktEl, themaEl, msgEl].forEach(f => f && f.classList.remove("invalid"));

      const name = nameEl.value.trim();
      const kontakt = kontaktEl.value.trim();
      const thema = themaEl.value;
      const msg = msgEl.value.trim();
      const isMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(kontakt);
      const isPhone = /^[+0-9][0-9\s\/()\-]{5,}$/.test(kontakt);

      let err = "";
      let focusEl = null;
      if (name.length < 2) { err = "Bitte geben Sie Ihren Namen ein."; focusEl = nameEl; }
      else if (!kontakt) { err = "Bitte geben Sie Ihre E-Mail-Adresse oder Telefonnummer an."; focusEl = kontaktEl; }
      else if (!isMail && !isPhone) { err = "Bitte geben Sie eine gültige E-Mail-Adresse oder Telefonnummer an."; focusEl = kontaktEl; }
      else if (!thema) { err = "Bitte wählen Sie ein Thema aus."; focusEl = themaEl; }
      else if (msg.length < 5) { err = "Bitte schreiben Sie uns kurz Ihr Anliegen."; focusEl = msgEl; }
      else if (!dsEl.checked) { err = "Bitte bestätigen Sie den Datenschutz-Hinweis."; focusEl = dsEl; }

      if (err) {
        if (cErr) { cErr.textContent = err; cErr.hidden = false; }
        if (focusEl) { focusEl.classList.add("invalid"); focusEl.focus(); }
        return;
      }
      if (cErr) cErr.hidden = true;

      contactText = [
        "Hallo Energiezentrale-Team,",
        "",
        msg,
        "",
        "Meine Kontaktdaten:",
        "• Name: " + name,
        "• " + (isMail ? "E-Mail: " : "Telefon: ") + kontakt,
        "• Thema: " + thema
      ].join("\n");
      const subject = "Kontaktanfrage über die Website – " + thema + " – " + name;
      const to = contactForm.dataset.mailto || "info@energiezentrale-bw.de";
      const mailtoHref = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(contactText);
      if (mailAgain) mailAgain.href = mailtoHref;
      if (waC) waC.href = "https://wa.me/491722768128?text=" + encodeURIComponent(contactText);

      const endpoint = (contactForm.dataset.endpoint || "").trim();
      if (endpoint) {
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({ name, kontakt, thema, nachricht: msg, quelle: "website-kontaktformular" })
          });
          if (!res.ok) throw new Error("HTTP " + res.status);
          if (feedback) {
            feedback.hidden = false;
            feedback.innerHTML = "<strong>Vielen Dank!</strong> Ihre Nachricht ist bei uns eingegangen. Wir melden uns so schnell wie möglich bei Ihnen.";
          }
          contactForm.reset();
          return;
        } catch (err2) {
          // Fallback auf E-Mail
        }
      }
      if (feedback) {
        feedback.hidden = false;
        feedback.innerHTML = "<strong>Fast geschafft!</strong> Ihr E-Mail-Programm öffnet sich mit der fertigen Nachricht an info@energiezentrale-bw.de – bitte dort noch auf „Senden“ klicken. Falls sich kein E-Mail-Programm öffnet, können Sie den Text kopieren oder uns direkt per WhatsApp schreiben." +
          '<div class="contact-actions" style="margin-top: 12px;"><button type="button" class="btn btn-ghost btn-sm" id="contactCopy2">Text kopieren</button>' +
          '<a href="' + (waC ? waC.href : "https://wa.me/491722768128") + '" target="_blank" rel="noopener" class="btn btn-wa btn-sm" id="contactWa">Per WhatsApp senden</a>' +
          '<a href="' + mailtoHref + '" class="btn btn-cyan btn-sm" id="contactMailAgain">E-Mail erneut öffnen</a></div>';
        const c2 = document.getElementById("contactCopy2");
        if (c2) c2.addEventListener("click", async () => {
          try { await navigator.clipboard.writeText(contactText); c2.textContent = "✓ Text kopiert"; }
          catch (e3) { c2.textContent = "Bitte manuell kopieren"; }
        });
      }
      const a = document.createElement("a");
      a.href = mailtoHref;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.remove();
    });

    if (copyC) {
      copyC.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(contactText); copyC.textContent = "✓ Text kopiert"; }
        catch (e) { copyC.textContent = "Bitte manuell kopieren"; }
      });
    }
  }

  /* FAQ Accordion */
  document.querySelectorAll(".faq-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const body = item.querySelector(".faq-body");
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(other => {
        other.classList.remove("open");
        other.querySelector(".faq-body").style.maxHeight = "0px";
      });
      if (!isOpen) {
        item.classList.add("open");
        body.style.maxHeight = body.scrollHeight + "px";
      }
    });
  });
})();
