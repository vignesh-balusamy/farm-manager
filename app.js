// Thennai Guru — Reactive UI Controller & Local Persistence
(function () {
  const STORAGE_KEY = "vignesh_farm_state_v16";
  const LEGACY_STORAGE_KEYS = [
    "vignesh_farm_state_v15",
    "vignesh_farm_state_v14",
    "vignesh_farm_state_v13",
    "vignesh_farm_state_v12",
    "vignesh_farm_state_v11",
    "vignesh_farm_state_v10",
    "vignesh_farm_state_v9",
    "vignesh_farm_state_v8",
    "vignesh_farm_state_v7"
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Safe lightweight markdown renderer (**bold** and newlines)
  function fmtMd(str) {
    return esc(str)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br/>");
  }

  function generateDefaultTrees() {
    const layout = window.FARM_DATA.farmMapLayout || { rows: 15, cols: 12, westExtraCol: 12, westExtraStartRow: 4, shedCells: [], unplantedCells: [], noPlantCells: [], mahoganyCells: ["R14-C6"], jackfruitRow: 15, elevatedHardSoilRow: 14 };
    const shedSet = new Set(layout.shedCells || []);
    const unplantedSet = new Set(layout.unplantedCells || []);
    const noPlantSet = new Set(layout.noPlantCells || []);
    const mahoSet = new Set(layout.mahoganyCells || ["R14-C6"]);
    const trees = [];

    for (let r = 1; r <= layout.rows; r++) {
      for (let c = layout.cols; c >= 1; c--) { // West (12) → East (1)
        if (c === layout.westExtraCol && r < layout.westExtraStartRow) continue; // Outside fence above Main Gate
        const id = `R${r}-C${c}`;
        if (shedSet.has(id) || unplantedSet.has(id) || noPlantSet.has(id)) continue;
        const isMaho = mahoSet.has(id);
        const isHardSoilR14 = r === (layout.elevatedHardSoilRow || 14) && !isMaho;
        const isJackfruit = r === (layout.jackfruitRow || 15);
        const isWestExtra = c === layout.westExtraCol;
        trees.push({
          id,
          row: r,
          pos: c,
          col: c,
          species: isMaho ? "Mahogany" : isJackfruit ? "Jackfruit" : "Coconut",
          status: isHardSoilR14 ? "watch" : "healthy",
          issues: isHardSoilR14 ? ["weak"] : [],
          notes: isMaho
            ? "Damaged coconut replaced with Mahogany (R14-C6). Slightly elevated hard soil — build crescent bund + mulch."
            : isHardSoilR14
              ? "Small palm — slightly elevated land & hard soil (water runs off). Build deeper crescent bund + FYM/coir-pith mulch!"
              : isJackfruit
                ? "Replaced with Jackfruit (பலா) along South border (Row 15)."
                : isWestExtra
                  ? "Extra West fence-line coconut column (C12, R5–R15) from paper sketch."
                  : "",
          customTag: isMaho ? "Mahogany" : isHardSoilR14 ? "Hard soil / Small" : isJackfruit ? "Jackfruit" : isWestExtra ? "West fence col" : "",
          updatedAt: ""
        });
      }
    }
    return trees;
  }

  const TREE_ISSUES = [
    { key: "termite", label: "Termite", ta: "கரையான்" },
    { key: "rhino", label: "Rhino Beetle", ta: "காண்டாமிருக வண்டு" },
    { key: "mud", label: "Mud Collar", ta: "அடிப்பகுதி மண் குவியல்" },
    { key: "yellow", label: "Yellow Leaf / K", ta: "ஓலை மஞ்சள் / பொட்டாஷ்" },
    { key: "short", label: "Short / Small", ta: "குட்டையான / சிறிய மரம்" },
    { key: "rot", label: "Bole / Bud Rot", ta: "அழுகல் நோய்" },
    { key: "weak", label: "Weak Growth", ta: "வளர்ச்சி குறைவு" }
  ];

  // --- IndexedDB Photo Store (auto-compressed phone photos, stays private offline) ---
  const PhotoDB = {
    db: null,
    open() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise((resolve, reject) => {
        if (!window.indexedDB) return reject(new Error("IndexedDB unavailable"));
        const req = indexedDB.open("thennai_photos_db", 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains("photos")) {
            const store = db.createObjectStore("photos", { keyPath: "id" });
            store.createIndex("treeId", "treeId", { unique: false });
          }
        };
        req.onsuccess = (e) => {
          this.db = e.target.result;
          resolve(this.db);
        };
        req.onerror = () => reject(req.error);
      });
    },
    async add(record) {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction("photos", "readwrite");
        tx.objectStore("photos").put(record);
        tx.oncomplete = () => resolve(record);
        tx.onerror = () => reject(tx.error);
      });
    },
    async getByTree(treeId) {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction("photos", "readonly");
        const idx = tx.objectStore("photos").index("treeId");
        const req = idx.getAll(treeId);
        req.onsuccess = () => resolve((req.result || []).sort((a, b) => (b.date || "").localeCompare(a.date || "")));
        req.onerror = () => reject(req.error);
      });
    },
    async getMeta() {
      try {
        const db = await this.open();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction("photos", "readonly");
          const req = tx.objectStore("photos").getAll();
          req.onsuccess = () => {
            const counts = {};
            const latest = {};
            (req.result || []).forEach((r) => {
              counts[r.treeId] = (counts[r.treeId] || 0) + 1;
              if (r.date && (!latest[r.treeId] || r.date > latest[r.treeId])) {
                latest[r.treeId] = r.date;
              }
            });
            resolve({ counts, latest });
          };
          req.onerror = () => reject(req.error);
        });
      } catch (e) {
        return { counts: {}, latest: {} };
      }
    },
    async getCounts() {
      const m = await this.getMeta();
      return m.counts;
    },
    async remove(id) {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction("photos", "readwrite");
        tx.objectStore("photos").delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
  };

  function compressImageFile(file, maxWidth = 900, quality = 0.72) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.onerror = reject;
        img.src = ev.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  let treePhotoCounts = {};
  let treePhotoLatest = {};
  let activeTreeId = null;
  let calViewYear = new Date().getFullYear();
  let calViewMonth = new Date().getMonth();
  let calSelectedIso = new Date().toISOString().slice(0, 10);
  let treeFilter = "all";
  let mapViewMode = "entrance"; // "entrance" (standing at West Gate looking East) | "north" (paper sketch)

  function defaultState() {
    return {
      profile: deepClone(window.FARM_DATA.defaultProfile),
      checklist: deepClone(window.FARM_DATA.defaultChecklist),
      expenses: deepClone(window.FARM_DATA.defaultExpenses),
      plannedExpenses: deepClone(window.FARM_DATA.plannedExpenses || []),
      trees: generateDefaultTrees(),
      crops: deepClone(window.FARM_DATA.defaultCrops || []),
      marketPrices: deepClone(window.FARM_DATA.defaultMarketPrices || []),
      chat: [
        {
          role: "bot",
          response: {
            title: "Welcome! I'm Vignesh's Farm Manager — your Operations & Agronomy Guide",
            answer: "I already know your **Koothangudi / Kovilvayal (Aranthangi Taluk) plot** (**158 mapped Siranjeevi coconut palms** + 12 Row-15 Jackfruit + R14-C6 Mahogany + West/South Mahogany borders, planted July 2024 as 6-month saplings at **25×25 ft** spacing, ~2.3–2.4 ac, with 2024 maize + 2025 groundnut history, R6-C2 borewell, R4-C3 pole/panel, and current termite/beetle/mud-collar/peacock issues).",
            why: "Ask me anything directly in plain English — like a real agronomy mentor. Start with **'Why potash?'**, **'Termites & mud collar'**, **'Urea ₹500 check'**, **'Watering plan'**, or **'Best extra income'**.",
            steps: [],
            budget: "",
            avoid: "",
            tamil: ""
          }
        }
      ],
      selectedLabourTaskIds: ["chk-mud", "chk-debris", "chk-termite", "chk-beetle"],
      taskFilter: "all"
    };
  }

  function loadState() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const k of LEGACY_STORAGE_KEYS) {
          const old = localStorage.getItem(k);
          if (old) {
            raw = old;
            localStorage.setItem(STORAGE_KEY, old); // Auto-migrate forward!
            break;
          }
        }
      }
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const merged = {
        ...defaultState(),
        ...parsed,
        profile: {
          ...deepClone(window.FARM_DATA.defaultProfile),
          ...(parsed.profile || {}),
          prices: {
            ...deepClone(window.FARM_DATA.defaultProfile.prices),
            ...((parsed.profile && parsed.profile.prices) || {})
          }
        }
      };

      // One-time safe sync for Dec 27 MOP (₹2,200), Granular SSP (₹790), Cleaning Advance (₹500) & ₹3,450 balance
      // NEVER touches merged.trees / saved palm comments!
      if (!merged.dec27Synced) {
        if (!Array.isArray(merged.expenses)) merged.expenses = [];
        const addIds = ["exp-2026-mop", "exp-2026-ssp", "exp-2026-clean-adv"];
        addIds.forEach((id) => {
          if (!merged.expenses.some((e) => e.id === id)) {
            const def = window.FARM_DATA.defaultExpenses.find((e) => e.id === id);
            if (def) merged.expenses.push(deepClone(def));
          }
        });
        if (!Array.isArray(merged.plannedExpenses)) merged.plannedExpenses = [];
        merged.plannedExpenses = merged.plannedExpenses.filter((pe) => pe.id !== "plan-mop-ssp");
        const cleanPlan = merged.plannedExpenses.find((pe) => pe.id === "plan-clean");
        const defClean = (window.FARM_DATA.plannedExpenses || []).find((pe) => pe.id === "plan-clean");
        if (cleanPlan && defClean && (cleanPlan.amount === 4740 || cleanPlan.amount === 4800)) {
          Object.assign(cleanPlan, deepClone(defClean));
        }
        merged.profile.prices.sspType = "granulated";
        merged.profile.prices.ssp50Granulated = 790;
        merged.profile.prices.mop50 = 2200;
        merged.dec27Synced = true;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }

      // One-time safe sync for welcome chat message (keeps any user messages intact!)
      if (Array.isArray(merged.chat) && merged.chat.length && merged.chat[0].role === "bot" && merged.chat[0].response && String(merged.chat[0].response.answer || "").includes("Peravurani")) {
        merged.chat[0].response = defaultState().chat[0].response;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }

      return merged;
    } catch (e) {
      return defaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors cleanly
    }
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(successMsg)).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    toast(successMsg);
  }

  // Tab Navigation
  function switchTab(tabName) {
    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `tab-${tabName}`);
    });
    document.querySelectorAll("#sidebarNav .nav-btn, #mobileNav button").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function bindNav() {
    document.querySelectorAll("#sidebarNav .nav-btn, #mobileNav button").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    document.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.jump));
    });
  }

  // --- RENDER: TREES & PHOTOS (Real 15×11 Farm Sketch Layout) ---
  async function renderTrees() {
    const layout = window.FARM_DATA.farmMapLayout;
    if (!Array.isArray(state.trees) || !state.trees.length || (state.trees[0] && !state.trees[0].col)) {
      state.trees = generateDefaultTrees();
    }
    const meta = await PhotoDB.getMeta();
    treePhotoCounts = meta.counts;
    treePhotoLatest = meta.latest;

    // Dynamic photo cadence:
    // - Urgent / Termite / Rhino / Rot: 30-day follow-up photo!
    // - Watch / Yellow / Weak / Mud: 60-day follow-up photo!
    // - Healthy palm (during first 4.5 yrs / ~Jan 2029): 6-month (180-day) baseline photo!
    const ageInfo = window.FarmAdvisor.getPalmAgeInfo(state.profile);
    const photoTrackingActive = Number(ageInfo.yearsInField) < 4.5;
    const DAY_MS = 24 * 60 * 60 * 1000;
    const nowMs = Date.now();
    const getPhotoRule = (t) => {
      if (!t || t.status === "dead") return { status: "ignored", days: 0, label: "" };
      const iss = Array.isArray(t.issues) ? t.issues : [];
      const isUrgent = t.status === "urgent" || iss.includes("termite") || iss.includes("rhino") || iss.includes("rot");
      const isWatch = t.status === "watch" || iss.includes("yellow") || iss.includes("weak") || iss.includes("mud");

      const days = isUrgent ? 30 : isWatch ? 60 : 180;
      const label = isUrgent ? "30d follow-up" : isWatch ? "60d follow-up" : "6m check";
      if (!isUrgent && !isWatch && !photoTrackingActive) return { status: "ignored", days: 0, label: "" };

      const cnt = treePhotoCounts[t.id] || 0;
      if (cnt === 0) return { status: "missing", days, label };
      const lastStr = treePhotoLatest[t.id];
      if (!lastStr) return { status: "ok", days, label };
      const lastMs = new Date(lastStr).getTime();
      if (isNaN(lastMs)) return { status: "ok", days, label };
      return (nowMs - lastMs) > (days * DAY_MS) ? { status: "due", days, label } : { status: "ok", days, label };
    };
    const getPhotoStatus = (id) => getPhotoRule(treeMap.get(id)).status;

    // Render photo inspection findings
    const findingsEl = document.getElementById("photoFindingsContainer");
    if (findingsEl && window.FARM_DATA.photoFindings) {
      findingsEl.innerHTML = window.FARM_DATA.photoFindings.map((f) => {
        const cls = f.severity === "urgent" ? "alert-danger" : f.severity === "high" ? "alert-amber" : "alert-green";
        return `
          <div class="alert-banner ${cls}" style="margin-bottom:0;flex-direction:column;gap:4px;">
            <strong>${esc(f.title)}</strong>
            <div class="small">${esc(f.text)}</div>
          </div>
        `;
      }).join("");
    }

    const stats = { healthy: 0, watch: 0, urgent: 0, dead: 0, withPhotos: 0, noPhoto: 0, photoDue: 0 };
    const treeMap = new Map(state.trees.map((t) => [t.id, t]));
    state.trees.forEach((t) => {
      stats[t.status] = (stats[t.status] || 0) + 1;
      if (treePhotoCounts[t.id]) stats.withPhotos++;
      const ps = getPhotoRule(t).status;
      if (ps === "missing") stats.noPhoto++;
      else if (ps === "due") stats.photoDue++;
    });

    document.getElementById("treeStats").innerHTML = `
      <div class="stat-card">
        <div class="stat-label">🟢 Healthy</div>
        <div class="stat-value" style="color:#2D6E48;">${stats.healthy}</div>
        <div class="stat-note">of ${state.trees.length} mapped spots</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">🔴 Urgent</div>
        <div class="stat-value" style="color:var(--danger);">${stats.urgent}</div>
        <div class="stat-note">Red ribbon — treat first</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">🟡 Watch / R14</div>
        <div class="stat-value" style="color:var(--amber);">${stats.watch}</div>
        <div class="stat-note">Includes Row 14 Mahogany</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">📷 Photos Saved</div>
        <div class="stat-value">${Object.values(treePhotoCounts).reduce((a, b) => a + b, 0)}</div>
        <div class="stat-note">${photoTrackingActive ? `${stats.noPhoto} missing · ${stats.photoDue} due (&gt;6m)` : `Tracking complete (&gt;4.5 yrs)`}</div>
      </div>
    `;

    const query = (document.getElementById("treeSearchInput").value || "").trim().toLowerCase();
    const shedSet = new Set(layout.shedCells || []);
    const unplantedSet = new Set(layout.unplantedCells || []);
    const noPlantSet = new Set(layout.noPlantCells || []);

    const matchesFilter = (t) => {
      if (!t) return false;
      if (query && !t.id.toLowerCase().includes(query) && !(t.customTag || "").toLowerCase().includes(query)) return false;
      if (treeFilter === "all") return true;
      if (treeFilter === "mahogany") return t.row === layout.mahoganyRow;
      if (treeFilter === "jackfruit") return t.row === (layout.jackfruitRow || 15);
      if (treeFilter === "photos") return (treePhotoCounts[t.id] || 0) > 0;
      if (treeFilter === "no_photo") return getPhotoStatus(t.id) === "missing";
      if (treeFilter === "photo_due") return getPhotoStatus(t.id) === "due";
      return t.status === treeFilter;
    };

    const buildPalmSvg = (t, r) => {
      const issues = (t && Array.isArray(t.issues)) ? t.issues : [];
      const noteLow = ((t && t.notes) || "").toLowerCase();
      const tagLow = ((t && t.customTag) || "").toLowerCase();
      const species = (t && t.species) || (r === layout.jackfruitRow ? "Jackfruit" : "Coconut");

      const isDead = t && t.status === "dead";
      const isRhino = issues.includes("rhino") || issues.includes("termite") || (t && t.status === "urgent");
      const isYellow = issues.includes("yellow") || noteLow.includes("yellow");
      const isWeak = issues.includes("weak") || (t && t.status === "watch");
      const isShort = issues.includes("short") || r === layout.elevatedHardSoilRow || noteLow.includes("short") || noteLow.includes("small") || tagLow.includes("small");

      // Color hierarchy: Dead grey -> Yellow fronds -> Weak light green -> Healthy dark green
      let leafMain = "#1B5E3A"; // Dark green (healthy)
      let leafLight = "#2D7A50";
      let trunkColor = "#7A5A3A";
      if (isDead) {
        leafMain = "#8F9691"; leafLight = "#AAB0AC"; trunkColor = "#99938B";
      } else if (isYellow) {
        leafMain = "#C99310"; leafLight = "#E6B633";
      } else if (isWeak) {
        leafMain = "#5EA662"; leafLight = "#83C486";
      }
      // Red highlight if Rhino beetle / Termite / Urgent
      const accentStroke = isRhino ? "#C83328" : "none";

      if (species === "Jackfruit") {
        const w = 34, h = 34;
        return `<svg viewBox="0 0 36 36" width="${w}" height="${h}" aria-hidden="true">
          <rect x="15.5" y="21" width="5" height="12" rx="1.5" fill="#6E4F33"/>
          <circle cx="18" cy="14" r="9.5" fill="${isDead ? "#9BA19D" : "#3E7A2D"}"/>
          <circle cx="11.5" cy="16" r="6" fill="${isDead ? "#AEB3AF" : "#53943E"}"/>
          <circle cx="24.5" cy="16" r="6" fill="${isDead ? "#AEB3AF" : "#53943E"}"/>
          <ellipse cx="18" cy="22" rx="2.4" ry="3" fill="#B6C63B"/>
        </svg>`;
      }

      if (species === "Mahogany") {
        return `<svg viewBox="0 0 36 36" width="34" height="34" aria-hidden="true">
          <rect x="15.5" y="18" width="5" height="15" rx="1.5" fill="#5D3E25"/>
          <path d="M18 3 C10 8 7 15 10 21 C13 24 23 24 26 21 C29 15 26 8 18 3Z" fill="${isDead ? "#8F9691" : "#4A6D3A"}"/>
        </svg>`;
      }

      // Coconut palm icon: shorter height when small/short!
      const svgH = isShort ? 26 : 38;
      const svgW = isShort ? 28 : 36;
      return `<svg viewBox="0 0 38 40" width="${svgW}" height="${svgH}" aria-hidden="true">
        ${isRhino ? `<circle cx="19" cy="15" r="14" fill="none" stroke="${accentStroke}" stroke-width="2" stroke-dasharray="3 2"/>` : ""}
        <path d="M19 38 Q18 27 19 16" stroke="${trunkColor}" stroke-width="${isShort ? "4.6" : "4"}" fill="none" stroke-linecap="round"/>
        <ellipse cx="19" cy="38" rx="7" ry="2.2" fill="rgba(60,45,25,0.18)"/>
        <path d="M19 16 C11 11 5 12 2 18" stroke="${leafMain}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path d="M19 16 C27 11 33 12 36 18" stroke="${leafMain}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path d="M19 15 C12 7 7 5 3 8" stroke="${leafLight}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M19 15 C26 7 31 5 35 8" stroke="${leafLight}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M19 15 C15 6 17 2 19 2 C21 2 23 6 19 15Z" fill="${isRhino ? "#D94336" : leafLight}"/>
        <circle cx="16.8" cy="17.2" r="1.8" fill="#8A5A1A"/>
        <circle cx="21.2" cy="17.2" r="1.8" fill="#8A5A1A"/>
      </svg>`;
    };

    const buildCellHtml = (id) => {
      if (shedSet.has(id)) return `<div class="map-special map-shed">🏠<br/>SHED</div>`;
      if (unplantedSet.has(id)) return `<div class="map-special map-unplanted">Not<br/>Planted</div>`;
      if (noPlantSet.has(id)) return `<div class="map-special map-noplant">No<br/>Plant</div>`;

      const t = treeMap.get(id);
      const r = t ? t.row : Number((id.match(/^R(\d+)/) || [])[1]);
      const visible = matchesFilter(t);
      const pCount = treePhotoCounts[id] || 0;
      const issues = (t && Array.isArray(t.issues)) ? t.issues : [];
      const isRhino = issues.includes("rhino") || issues.includes("termite") || (t && t.status === "urgent");
      const isYellow = issues.includes("yellow") || ((t && t.notes) || "").toLowerCase().includes("yellow");
      const isDead = t && t.status === "dead";
      const subParts = [];
      if (issues.includes("rhino")) subParts.push("🐛");
      else if (issues.includes("termite")) subParts.push("🐜");
      else if (issues.length) subParts.push(`${issues.length}!`);
      if (pCount) subParts.push(`📷${pCount}`);
      const sub = subParts.join(" ") || (t && t.species === "Mahogany" ? "Mah." : t && t.species === "Jackfruit" ? "Jack" : r === layout.elevatedHardSoilRow ? "Small" : isDead ? "×" : "");
      const dimStyle = visible ? "" : "opacity:0.2;";
      const lm = layout.landmarks && layout.landmarks[id];
      const lmCls = lm ? (lm.icon === "⚡" ? "map-landmark-power" : "map-landmark") : "";
      const lmBadge = lm ? `<span class="lm-chip ${lm.icon === "⚡" ? "power" : ""}">${esc(lm.icon)} ${esc(lm.label)}</span>` : "";
      const stateCls = isRhino ? "palm-rhino" : isYellow ? "palm-yellow" : isDead ? "palm-dead" : "";
      const pr = isDead ? { status: "ignored", label: "" } : getPhotoRule(t);
      const ps = pr.status;
      const photoCls = ps === "missing" ? "palm-no-photo" : ps === "due" ? "palm-photo-due" : "";
      const photoBadge = ps === "missing"
        ? `<span class="palm-photo-badge" title="No photo yet — ${esc(pr.label)}">📷?</span>`
        : ps === "due"
          ? `<span class="palm-photo-badge due" title="Photo overdue (${esc(pr.label)}) — upload follow-up!">📷!</span>`
          : "";
      const tip = [id, ps === "missing" ? `NO PHOTO (${pr.label})` : ps === "due" ? `PHOTO DUE (${pr.label})` : "", lm ? lm.note : "", t && t.customTag ? t.customTag : "", t && t.notes ? t.notes : ""].filter(Boolean).join(" • ");

      return `
        <button type="button" class="palm-tile ${stateCls} ${photoCls} ${lmCls}" style="${dimStyle}" data-tree-id="${esc(id)}" title="${esc(tip)}">
          ${photoBadge}
          ${isRhino ? `<span class="palm-alert-dot" title="Urgent / Beetle / Termite"></span>` : ""}
          ${buildPalmSvg(t, r)}
          <span class="palm-id">${esc(id)}</span>
          ${sub ? `<span class="palm-sub">${esc(sub)}</span>` : ""}
          ${lmBadge}
        </button>
      `;
    };

    const grid = document.getElementById("treeGrid");
    const subEl = document.getElementById("mapViewSubtitle");
    const compTop = document.getElementById("mapCompassTop");
    const compBot = document.getElementById("mapCompassBottom");
    const parts = [];

    if (mapViewMode === "entrance") {
      grid.classList.add("entrance-view");
      if (subEl) subEl.innerHTML = `<strong>Entrance View (Gate Side):</strong> Stand at the West Gate looking East — <strong>North (R1) ← Left</strong> · <strong>South (R15 Jackfruit) → Right</strong> · <strong>Gate ↓ Bottom</strong>.`;
      if (compTop) compTop.innerHTML = `<span>← North (Row 1)</span><span>↑ Straight Ahead: East (Col 1)</span><span>South (Row 15 Jackfruit) →</span>`;
      if (compBot) compBot.innerHTML = `<span>🚪 West Gate (R3)</span><span>↓ Closest to You: West Fence (Col 12, R4–R15)</span><span>SW: No Plant (R14-C11/12)</span>`;

      // Header row: Col label | R1..R15 | South Fence
      parts.push(`<div class="map-hdr" style="font-size:0.65rem;">East→W</div>`);
      for (let r = 1; r <= layout.rows; r++) {
        const cls = r === layout.mahoganyRow ? "maho-lbl" : "";
        const extra = r === (layout.jackfruitRow || 15) ? `style="background:#EAF4E4;color:#294B1A;border:1px solid #93B87A;"` : "";
        const tag = r === layout.mahoganyRow ? `<br/><span style="font-size:0.56rem;">Hard</span>` : r === (layout.jackfruitRow || 15) ? `<br/><span style="font-size:0.56rem;">Jack</span>` : "";
        parts.push(`<div class="map-hdr ${cls}" ${extra}>R${r}${tag}</div>`);
      }
      parts.push(`<div class="map-hdr" style="font-size:0.6rem;">Fence</div>`);

      // Vertical South Mahogany fence strip on right edge (adjacent to R15 Jackfruit)
      parts.push(`<div class="map-fence-bar map-south-fence-vert">🪵 SOUTH FENCING ROW: Mahogany (2 ft / 8 ft, diagonal to Jackfruit)</div>`);

      // Rows from C1 (East, far away at top) down to C12 (West, closest to Gate at bottom)
      for (let c = 1; c <= layout.cols; c++) {
        parts.push(`<div class="map-row-lbl">${c === 1 ? "C1<br/>E" : c === layout.cols ? "C12<br/>W" : `C${c}`}</div>`);
        for (let r = 1; r <= layout.rows; r++) {
          if (c === layout.westExtraCol && r < layout.westExtraStartRow) {
            if (r === 3) {
              parts.push(`<div class="map-special" style="background:var(--amber-soft);border:2px solid var(--amber-border);color:var(--amber);font-size:0.62rem;">🚪 GATE<br/><span style="font-size:0.52rem;opacity:0.85;">R3–R4 ↑</span></div>`);
            } else {
              parts.push(`<div class="map-outside">—</div>`);
            }
            continue;
          }
          const cellId = `R${r}-C${c}`;
          if (cellId === "R5-C7") {
            parts.push(`<div class="map-special map-shed" style="grid-column: 6; grid-row: 8 / span 2;">🏠<br/>SHED<br/><span style="font-size:0.55rem;opacity:0.8;">R5 · C7–C8</span></div>`);
            continue;
          }
          if (cellId === "R5-C8") continue;
          parts.push(buildCellHtml(cellId));
        }
      }

      // Bottom West Mahogany Fencing bar spanning R5..R15 (columns 6..16)
      parts.push(`<div style="grid-column: 1 / span 5;"></div>`);
      parts.push(`<div class="map-fence-bar" style="grid-column: 6 / span 11;">🪵 WEST FENCING ROW: Mahogany — 2 ft from fence, 8 ft gap (R5–R15)</div>`);
      parts.push(`<div></div>`);
    } else {
      grid.classList.remove("entrance-view");
      if (subEl) subEl.innerHTML = `<strong>North-Up Sketch View:</strong> Matches your paper sketch — <strong>North ↑</strong> · <strong>Main Gate (West jog, R3–R4)</strong> · <strong>SHED (R4–R5, C7–C8)</strong>.`;
      if (compTop) compTop.innerHTML = `<span>← West Fence (C12 R5–R15 • Gate R3–R4 • 🌳 Mahogany 2ft/8ft)</span><span>↑ North (Row 1)</span><span>East (Col 1 • Rows 1–15) →</span>`;
      if (compBot) compBot.innerHTML = `<span>SW: No Plant (R14-C11 &amp; R14-C12)</span><span>↓ South Fence: Row 15 Jackfruit • 🌳 Mahogany Border (2ft from fence, 8ft gap, diagonal)</span><span></span>`;

      parts.push(`<div class="map-hdr" style="font-size:0.62rem;">Fence</div>`);
      parts.push(`<div class="map-hdr">West</div>`);
      for (let c = layout.cols; c >= 1; c--) {
        parts.push(`<div class="map-hdr">C${c}</div>`);
      }
      parts.push(`<div class="map-hdr">East</div>`);

      parts.push(`<div class="map-fence-bar map-west-fence">🪵 WEST FENCING ROW: Mahogany — 2 ft from fence, 8 ft gap (R5–R15)</div>`);

      for (let r = 1; r <= layout.rows; r++) {
        if (r < (layout.westExtraStartRow || 5)) parts.push(`<div></div>`);
        if (r === layout.mahoganyRow) {
          parts.push(`<div class="map-row-lbl maho-lbl">R${r}<br/>Hard</div>`);
        } else if (r === (layout.jackfruitRow || 15)) {
          parts.push(`<div class="map-row-lbl" style="background:#EAF4E4;color:#294B1A;border:1px solid #93B87A;font-size:0.6rem;">R${r}<br/>Jack</div>`);
        } else {
          parts.push(`<div class="map-row-lbl">R${r}</div>`);
        }

        for (let c = layout.cols; c >= 1; c--) {
          if (c === layout.westExtraCol && r < layout.westExtraStartRow) {
            if (r === 3) {
              parts.push(`<div class="map-special" style="background:var(--amber-soft);border:2px solid var(--amber-border);color:var(--amber);font-size:0.62rem;">🚪<br/>GATE<br/><span style="font-size:0.52rem;opacity:0.85;">R3–R4</span></div>`);
            } else {
              parts.push(`<div class="map-outside">—</div>`);
            }
            continue;
          }
          const cellId = `R${r}-C${c}`;
          if (cellId === "R5-C8") {
            parts.push(`<div class="map-special map-shed" style="grid-column: span 2;">🏠 SHED<br/><span style="font-size:0.55rem;opacity:0.8;">R5 · C7–C8</span></div>`);
            continue;
          }
          if (cellId === "R5-C7") continue;
          parts.push(buildCellHtml(cellId));
        }
        parts.push(`<div class="map-row-lbl ${r === layout.mahoganyRow ? "maho-lbl" : ""}">R${r}</div>`);
      }

      parts.push(`<div class="map-fence-bar" style="grid-column:1 / -1;">🪵 SOUTH FENCING ROW: Mahogany — 2 ft inside fence, 8 ft spacing (offset / diagonal to Row 15 Jackfruit)</div>`);
    }

    grid.innerHTML = parts.join("");
    grid.querySelectorAll("[data-tree-id]").forEach((btn) => {
      btn.addEventListener("click", () => openTreeModal(btn.dataset.treeId));
    });

    renderSavedRemarks();
  }

  function renderSavedRemarks() {
    const el = document.getElementById("savedRemarksList");
    if (!el) return;
    const withRemarks = (state.trees || []).filter((t) =>
      (t.notes && t.notes.trim()) || (Array.isArray(t.remarkLog) && t.remarkLog.length) || t.status === "urgent" || t.status === "dead" || (t.issues || []).length
    );
    // Prioritize urgent & recently updated
    withRemarks.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));

    if (!withRemarks.length) {
      el.innerHTML = `<p class="small muted" style="margin:0;">No saved palm remarks yet. Tap any palm on the map above, write a remark, and click <strong>Save Tree Record</strong>.</p>`;
      return;
    }

    el.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Palm ID</th><th>Status</th><th>Issues</th><th>Latest Remark</th><th>Updated</th></tr>
          </thead>
          <tbody>
            ${withRemarks.map((t) => {
              const bCls = t.status === "urgent" ? "critical" : t.status === "watch" ? "high" : t.status === "dead" ? "normal" : "good";
              const issLabels = (t.issues || []).map((k) => (TREE_ISSUES.find((x) => x.key === k) || {}).label || k).join(", ");
              const logCnt = Array.isArray(t.remarkLog) ? t.remarkLog.length : 0;
              return `
                <tr style="cursor:pointer;" data-open-remark="${esc(t.id)}">
                  <td><strong>${esc(t.id)}</strong>${t.customTag ? `<div class="small muted">${esc(t.customTag)}</div>` : ""}</td>
                  <td><span class="badge badge-${bCls}">${esc(t.status.toUpperCase())}</span></td>
                  <td class="small">${esc(issLabels || "—")}</td>
                  <td class="small" style="white-space:normal;min-width:200px;">${esc(t.notes || "—")}${logCnt > 1 ? ` <span class="muted">(${logCnt} entries)</span>` : ""}</td>
                  <td class="small muted">${esc(t.updatedAt || "—")}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;

    el.querySelectorAll("[data-open-remark]").forEach((row) => {
      row.addEventListener("click", () => openTreeModal(row.dataset.openRemark));
    });
  }

  function formatTreeTamil(t) {
    const issueTa = (t.issues || [])
      .map((k) => (TREE_ISSUES.find((x) => x.key === k) || {}).ta)
      .filter(Boolean)
      .join(", ");
    const statusTa = t.status === "urgent" ? "அவசரம் (சிவப்பு)" : t.status === "watch" ? "கவனிக்கவும் (மஞ்சள்)" : t.status === "dead" ? "மாற்றுக் கன்று (×)" : "நல்ல நிலை";
    return `• ${t.id}${t.customTag ? ` (${t.customTag})` : ""} — ${statusTa}${issueTa ? ` | பிரச்சினை: ${issueTa}` : ""}${t.notes ? ` | குறிப்பு: ${t.notes}` : ""}`;
  }

  async function openTreeModal(treeId) {
    activeTreeId = treeId;
    const t = state.trees.find((x) => x.id === treeId);
    if (!t) return;

    document.getElementById("tmTitle").textContent = t.id;
    const lm = window.FARM_DATA.farmMapLayout && window.FARM_DATA.farmMapLayout.landmarks && window.FARM_DATA.farmMapLayout.landmarks[t.id];
    document.getElementById("tmSubtitle").textContent = `Row ${t.row} • Col ${t.col || t.pos}${lm ? ` • ${lm.icon} ${lm.badge}` : ""}${t.updatedAt ? ` • Updated ${t.updatedAt}` : ""}`;
    document.getElementById("tmStatus").value = t.status || "healthy";
    document.getElementById("tmCustomTag").value = t.customTag || "";
    document.getElementById("tmNotes").value = t.notes || "";
    document.getElementById("tmPhotoCaption").value = "";

    const histEl = document.getElementById("tmRemarkHistory");
    if (histEl) {
      const log = Array.isArray(t.remarkLog) ? t.remarkLog : [];
      histEl.innerHTML = log.length
        ? `<div style="border:1px solid var(--border);border-radius:10px;padding:8px 11px;background:var(--surface-soft);max-height:130px;overflow-y:auto;">
             <div class="small" style="font-weight:700;color:var(--primary);margin-bottom:4px;">Remark History (${log.length})</div>
             ${log.slice().reverse().map((entry) => `<div class="small" style="padding:3px 0;border-bottom:1px dashed var(--border);"><strong>${esc(entry.date)}</strong> [${esc(entry.status)}]: ${esc(entry.text)}</div>`).join("")}
           </div>`
        : "";
    }

    const chipWrap = document.getElementById("tmIssueChips");
    chipWrap.innerHTML = TREE_ISSUES.map((iss) => {
      const on = (t.issues || []).includes(iss.key);
      return `<button type="button" class="chip ${on ? "active" : ""}" data-issue="${esc(iss.key)}">${esc(iss.label)}</button>`;
    }).join("");
    chipWrap.querySelectorAll("[data-issue]").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.classList.toggle("active");
      });
    });

    await renderModalPhotos(treeId);
    document.getElementById("treeModal").style.display = "flex";
  }

  async function renderModalPhotos(treeId) {
    const grid = document.getElementById("tmPhotoGrid");
    try {
      const photos = await PhotoDB.getByTree(treeId);
      if (!photos.length) {
        grid.innerHTML = `<p class="small muted" style="grid-column:1/-1;margin:0;">No photos saved for ${esc(treeId)} yet. Tap <strong>Take / Upload Photo</strong> above on your phone!</p>`;
        return;
      }
      grid.innerHTML = photos.map((ph) => `
        <div class="photo-card">
          <img src="${ph.dataUrl}" alt="${esc(ph.caption || ph.treeId)}" data-full-img="${esc(ph.id)}" />
          <div class="photo-card-meta">
            <div><strong>${esc(ph.date)}</strong></div>
            ${ph.caption ? `<div>${esc(ph.caption)}</div>` : ""}
            <button type="button" class="btn btn-sm btn-ghost" data-del-photo="${esc(ph.id)}" style="color:var(--danger);padding:2px 0;margin-top:3px;">Delete</button>
          </div>
        </div>
      `).join("");

      grid.querySelectorAll("[data-full-img]").forEach((img) => {
        img.addEventListener("click", () => {
          const w = window.open("", "_blank");
          if (w) w.document.write(`<title>${esc(treeId)}</title><body style="margin:0;background:#111;display:flex;align-items:center;justify-content:center;min-height:100vh;"><img src="${img.src}" style="max-width:100%;max-height:100vh;"/></body>`);
        });
      });
      grid.querySelectorAll("[data-del-photo]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          await PhotoDB.remove(btn.dataset.delPhoto);
          await renderModalPhotos(treeId);
          renderTrees();
          toast("Photo deleted");
        });
      });
    } catch (e) {
      grid.innerHTML = `<p class="small muted" style="grid-column:1/-1;">Photo storage unavailable in this browser mode.</p>`;
    }
  }

  // --- RENDER: TODAY & REMINDERS ---
  function renderToday() {
    const p = state.profile;
    const age = window.FarmAdvisor.getPalmAgeInfo(p);
    const fert = window.FarmAdvisor.calculateFertilizer(p);
    const water = window.FarmAdvisor.calculateWatering(p);
    const nowMonth = new Date().getMonth();
    const seasonPlan = window.FARM_DATA.seasonalPlan[nowMonth];
    const totalSpend = state.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    document.getElementById("sidebarFarmSummary").textContent = `${p.activePalms} active • ${p.spacingFt}×${p.spacingFt} ft`;
    document.getElementById("sidebarAgePill").textContent = `${age.yearsInField} yrs in field`;
    document.getElementById("todaySubtitle").textContent = `${p.variety} • ${seasonPlan.name} (${seasonPlan.season}) • Monthly visit: day ${p.visitDayOfMonth}`;

    // Urgent banners
    const mudOpen = state.checklist.some((t) => t.id === "chk-mud" && !t.done);
    const banners = [];
    if (mudOpen) {
      banners.push(`
        <div class="alert-banner alert-danger">
          <span>🚨</span>
          <div><strong>Urgent #1 — Undo piled mud at palm bases:</strong> ½–1 ft mud against the collar triggers termites & collar rot. Have labourers pull it outward gently before applying any fertilizer or drench.</div>
        </div>
      `);
    }
    banners.push(`
      <div class="alert-banner alert-amber">
        <span>💰</span>
        <div><strong>Price Guardrail:</strong> Never pay <strong>₹500</strong> for 45 kg Neem-Coated Urea — India's legal statutory MRP is <strong>₹266.50</strong> (buy from PACCS cooperative with PoS bill). Check printed MRP on MOP (~₹1,750–₹2,200) and ask for plain powder SSP.</div>
      </div>
    `);
    document.getElementById("urgentBanners").innerHTML = banners.join("");

    // Stats cards
    document.getElementById("todayStats").innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Active Palms</div>
        <div class="stat-value">${p.activePalms} <span style="font-size:0.9rem;color:var(--text-soft);font-weight:500;">/ ${p.totalPlanted}</span></div>
        <div class="stat-note">${p.inactivePalms} weak/inactive to inspect</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Palm Age</div>
        <div class="stat-value">${age.yearsInField} yrs</div>
        <div class="stat-note">${age.totalAgeYears} yrs total • ${age.stageLabel.split("(")[0].trim()}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Water Target Now</div>
        <div class="stat-value">${water.dailyPerPalm} L/day</div>
        <div class="stat-note">${water.litresPerCyclePerPalm} L every ${water.intervalDays}d per palm</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Logged Spend</div>
        <div class="stat-value">₹${totalSpend.toLocaleString("en-IN")}</div>
        <div class="stat-note">₹${Math.round(totalSpend / Math.max(1, p.activePalms))}/palm • Split est. ₹${fert.chemCostPerPalm}/palm</div>
      </div>
    `;

    renderChecklist();
    renderMonthCalendar();
    renderTimeline();
    renderWeatherUI();
    renderDashboard();
  }

  // --- RENDER: DASHBOARD (Executive Insights & Live Recommendations) ---
  function renderDashboard() {
    const kpiEl = document.getElementById("dashKpiRow");
    const recEl = document.getElementById("dashRecsList");
    const healthEl = document.getElementById("dashHealthPanel");
    const moneyEl = document.getElementById("dashMoneyPanel");
    if (!kpiEl || !recEl || !healthEl || !moneyEl) return;

    const p = state.profile;
    const age = window.FarmAdvisor.getPalmAgeInfo(p);
    const trees = state.trees || [];
    const totalTrees = trees.length || 171;
    const coconuts = trees.filter((t) => !t.species || t.species === "Coconut");
    const jackCount = trees.filter((t) => t.species === "Jackfruit").length || 12;
    const mahCount = trees.filter((t) => t.species === "Mahogany").length || 1;

    const hCount = trees.filter((t) => t.status === "healthy").length;
    const wCount = trees.filter((t) => t.status === "watch").length;
    const uCount = trees.filter((t) => t.status === "urgent").length;
    const dCount = trees.filter((t) => t.status === "dead").length;
    const healthPct = Math.round(((hCount + wCount * 0.6) / Math.max(1, totalTrees - dCount)) * 100);
    const remarkedCount = trees.filter((t) => (t.notes && t.notes.trim()) || (Array.isArray(t.remarkLog) && t.remarkLog.length)).length;

    const paidTotal = (state.expenses || []).reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const planTotal = (state.plannedExpenses || []).reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const setupIds = ["exp-2024-seed", "exp-2024-pipe", "exp-2024-dig", "exp-2024-disc", "exp-2026-shed"];
    const setupTotal = (state.expenses || []).filter((e) => setupIds.includes(e.id) || e.category === "Capital / Setup" || e.category === "Irrigation").reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const runningTotal = paidTotal - setupTotal;
    const icRows = window.FARM_DATA.pastIntercrops || [];
    const icProfit = icRows.reduce((s, r) => s + ((r.returned || 0) - (r.spent || 0)), 0);

    const rainyDays = (weatherDays || []).filter((d) => d.rainMm >= 5 || d.rainProb >= 55);
    const doneTasks = (state.checklist || []).filter((t) => t.done).length;
    const totalTasks = (state.checklist || []).length;
    const taskPct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

    kpiEl.innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Orchard Health</div>
        <div class="stat-value" style="color:${healthPct >= 80 ? "#1B5E3A" : "var(--amber)"};">${healthPct}%</div>
        <div class="stat-note">${coconuts.length} coco · ${jackCount} jack · ${mahCount}+ mah</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Paid</div>
        <div class="stat-value">₹${Math.round(paidTotal / 1000)}k</div>
        <div class="stat-note">₹${paidTotal.toLocaleString("en-IN")} • Net w/ intercrop: ₹${Math.round((paidTotal - icProfit) / 1000)}k</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">10-Day Weather</div>
        <div class="stat-value" style="color:${rainyDays.length ? "#1D6494" : "#1B5E3A"};">${rainyDays.length ? `${rainyDays.length} Rain` : "Clear"}</div>
        <div class="stat-note">${weatherDays.length ? `Koothangudi / Aranthangi` : "Open Today tab to refresh"}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Checklist &amp; Notes</div>
        <div class="stat-value">${taskPct}%</div>
        <div class="stat-note">${doneTasks}/${totalTasks} done • ${remarkedCount} palm remark(s)</div>
      </div>
    `;

    // Live Smart Recommendations
    const recs = [];
    if (rainyDays.length) {
      const dStr = rainyDays.slice(0, 2).map((d) => new Date(d.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })).join(", ");
      recs.push({ cls: "amber", tag: "WEATHER", title: `Rain risk on ${dStr}`, body: "Hold MOP/SSP/Urea & spraying before rain; skip pumping. Check R6-C2 borewell & R14 drainage.", jump: "today", cta: "Open Weather →" });
    } else if (weatherDays.length) {
      recs.push({ cls: "good", tag: "WEATHER", title: "Clear 10-day work window", body: "Great stretch to finish basin cleaning, termite spot drench & your 1.07 kg/palm mix.", jump: "today", cta: "View Forecast →" });
    }

    if (uCount > 0) {
      recs.push({ cls: "urgent", tag: "URGENT PALMS", title: `${uCount} Urgent palm(s) flagged`, body: "Prioritize red-ribbon palms for mud collar clearing, termite drench or beetle axil filling.", jump: "trees", cta: "Inspect Map →" });
    } else {
      recs.push({ cls: "good", tag: "PEST CHECK", title: "Tag problem palms on the map", body: "Mark the 11 cleaned palms & any active termite/rhino palms so 30d/60d photo reminders kick in.", jump: "trees", cta: "Open 15×12 Map →" });
    }

    recs.push({ cls: "good", tag: "FERTILIZER READY", title: "46.9 + 46.9 + 75.2 kg mix ready", body: "Keep 3.1/3.1/4.8 kg aside dry. Spread ~1.07 kg/palm on damp soil (1–1.5 ft from trunk) + light watering.", jump: "calculators", cta: "Batch Mix & WA →" });
    recs.push({ cls: "amber", tag: "JAN–FEB DATES", title: "Jan 30 PKM-1 Moringa • Feb 5 Drip", body: "14 plants per N–S col (~12.5 ft from coconuts) with peacock guards! Plan ~575 ft border drip line.", jump: "today", cta: "Open Calendar →" });
    recs.push({ cls: "good", tag: "COST SAVINGS", title: "Save ~₹15k+/yr going forward", body: "Drop Monocrotophos (~₹4k/yr), cut repeated rotavator (₹9k–₹18k/yr), & ₹25/palm cleaning saved ₹790!", jump: "log", cta: "View Ledger →" });
    recs.push({ cls: "good", tag: "MARKET SIGNAL", title: "Winter Drumstick ~₹115–₹120/kg", body: "Peak TN market demand supports your low-cost NE/N–S PKM-1 Moringa pilot (month 7–8 harvest).", jump: "integrated", cta: "Market Prices →" });

    recEl.innerHTML = recs.map((r) => `
      <div class="dash-rec ${r.cls}">
        <div>
          <span class="badge badge-${r.cls === "urgent" ? "critical" : r.cls === "amber" ? "high" : "good"}">${r.tag}</span>
          <div style="font-weight:700;font-size:0.95rem;margin-top:6px;">${esc(r.title)}</div>
          <div class="small muted" style="margin-top:3px;">${esc(r.body)}</div>
        </div>
        <button type="button" class="btn btn-sm" data-dash-jump="${r.jump}" style="align-self:flex-start;">${esc(r.cta)}</button>
      </div>
    `).join("");

    recEl.querySelectorAll("[data-dash-jump]").forEach((b) => {
      b.addEventListener("click", () => switchTab(b.dataset.dashJump));
    });

    // Orchard Health panel
    const denom = Math.max(1, totalTrees);
    const pH = (hCount / denom) * 100;
    const pW = (wCount / denom) * 100;
    const pU = (uCount / denom) * 100;
    const pD = (dCount / denom) * 100;
    healthEl.innerHTML = `
      <div class="health-bar">
        <span style="width:${pH}%;background:#1B5E3A;" title="Healthy"></span>
        <span style="width:${pW}%;background:#6DB36F;" title="Watch"></span>
        <span style="width:${pU}%;background:#C83328;" title="Urgent"></span>
        <span style="width:${pD}%;background:#9AA19C;" title="Replace"></span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:0.86rem;">
        <div>🟢 <strong>Healthy:</strong> ${hCount}</div>
        <div>🟡 <strong>Watch / R14:</strong> ${wCount}</div>
        <div>🔴 <strong>Urgent:</strong> ${uCount}</div>
        <div>⚪ <strong>Replace / Dead:</strong> ${dCount}</div>
        <div>🏠 <strong>Shed:</strong> R5 (C7–C8)</div>
        <div>💧 <strong>Borewell:</strong> R6-C2</div>
      </div>
      <div class="small muted mt-12">Palm age: <strong>${age.yearsInField} yrs in field</strong> (${age.totalAgeYears} yrs total) • Stage: ${esc(age.stageLabel)}</div>
    `;

    // Money Snapshot panel
    const maxBar = Math.max(1, paidTotal, setupTotal + runningTotal);
    const barRow = (lbl, val, color) => `
      <div style="margin-bottom:9px;">
        <div class="flex-between small"><strong>${lbl}</strong><span>₹${Math.abs(val).toLocaleString("en-IN")}</span></div>
        <div class="progress-track" style="height:8px;margin-top:3px;"><div style="height:100%;width:${Math.min(100, Math.round((Math.abs(val) / maxBar) * 100))}%;background:${color};border-radius:999px;"></div></div>
      </div>
    `;
    moneyEl.innerHTML = `
      ${barRow("One-time Setup / Capital", setupTotal, "#1E4D36")}
      ${barRow("2.5-yr Running Costs", runningTotal, "#4A7C59")}
      ${barRow("Intercrop Net Profit (Offset!)", icProfit, "#2B8A57")}
      ${barRow("Pending Balance (Cleaning @ ₹25)", planTotal, "#C87A24")}
      <div class="small muted mt-12">Net cash invested after +₹${icProfit.toLocaleString("en-IN")} intercrop profit: <strong>₹${(paidTotal - icProfit).toLocaleString("en-IN")}</strong></div>
    `;
  }

  // --- 10-DAY LIVE WEATHER (Open-Meteo, Koothangudi / Kovilvayal, Aranthangi 10.16255°N, 79.04869°E) ---
  const WEATHER_CACHE_KEY = "vignesh_weather_cache_v2";
  let weatherDays = [];
  let weatherFetchedAt = "";

  function loadWeatherCache() {
    try {
      const raw = localStorage.getItem(WEATHER_CACHE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function wmoInfo(code) {
    if (code === 0) return { icon: "☀️", text: "Clear" };
    if (code <= 2) return { icon: "⛅", text: "Partly Cloudy" };
    if (code === 3) return { icon: "☁️", text: "Cloudy" };
    if (code <= 49) return { icon: "🌫️", text: "Fog" };
    if (code <= 59) return { icon: "🌦️", text: "Drizzle" };
    if (code <= 69) return { icon: "🌧️", text: "Rain" };
    if (code <= 84) return { icon: "🌧️", text: "Showers" };
    return { icon: "⛈️", text: "Thunderstorm" };
  }

  async function fetchWeather(force = false) {
    const cached = loadWeatherCache();
    const TWO_HOURS = 2 * 60 * 60 * 1000;
    if (!force && cached && Array.isArray(cached.days) && cached.days.length && (Date.now() - (cached.ts || 0)) < TWO_HOURS) {
      weatherDays = cached.days;
      weatherFetchedAt = cached.fetchedAt || "";
      renderWeatherUI();
      return;
    }
    const metaEl = document.getElementById("weatherMeta");
    if (metaEl && !weatherDays.length) metaEl.textContent = "Fetching live 10-day forecast for Koothangudi / Kovilvayal (Aranthangi)...";

    try {
      const url = "https://api.open-meteo.com/v1/forecast?latitude=10.16255&longitude=79.04869&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,windspeed_10m_max&forecast_days=10&timezone=Asia%2FKolkata";
      const res = await fetch(url);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      const d = data.daily || {};
      weatherDays = (d.time || []).map((iso, i) => ({
        date: iso,
        code: d.weathercode[i] ?? 0,
        tMax: Math.round(d.temperature_2m_max[i] ?? 0),
        tMin: Math.round(d.temperature_2m_min[i] ?? 0),
        rainMm: Number((d.precipitation_sum[i] ?? 0).toFixed(1)),
        rainProb: Math.round(d.precipitation_probability_max[i] ?? 0),
        windKmh: Math.round(d.windspeed_10m_max[i] ?? 0)
      }));
      weatherFetchedAt = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
      localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ ts: Date.now(), fetchedAt: weatherFetchedAt, days: weatherDays }));
      renderWeatherUI();
    } catch (e) {
      if (cached && Array.isArray(cached.days) && cached.days.length) {
        weatherDays = cached.days;
        weatherFetchedAt = `${cached.fetchedAt || ""} (offline cache)`;
        renderWeatherUI();
      } else if (metaEl) {
        metaEl.textContent = "Offline / could not fetch live weather right now. Tap ↻ Refresh once online.";
      }
    }
  }

  function evaluateActivityDay(activity, day, idx) {
    const nextDay = weatherDays[idx + 1];
    const nextRain = nextDay ? nextDay.rainMm : 0;
    const nextProb = nextDay ? nextDay.rainProb : 0;

    if (activity === "fertilizer") {
      if (day.rainMm >= 8 || day.rainProb >= 65) {
        return { level: "danger", label: "RESCHEDULE", msg: `High rain risk (${day.rainProb}%, ${day.rainMm} mm) — heavy rain washes MOP/SSP/Urea away before roots absorb it.` };
      }
      if (nextRain >= 12 || nextProb >= 75) {
        return { level: "amber", label: "CAUTION", msg: `Day itself looks okay, but heavy rain expected the next day (${nextProb}%, ${nextRain} mm) — better to wait until rain passes.` };
      }
      if (day.rainMm >= 1 && day.rainMm < 6) {
        return { level: "good", label: "GREAT DAY", msg: `Light drizzle/moisture (${day.rainMm} mm) actually helps dissolve nutrients into the root zone!` };
      }
      return { level: "good", label: "GOOD DAY", msg: `Dry & manageable (${day.rainProb}% rain, ${day.tMax}°C). Irrigate lightly before & after applying.` };
    }
    if (activity === "watering") {
      if (day.rainMm >= 6 || day.rainProb >= 70) {
        return { level: "amber", label: "SKIP / REDUCE", msg: `Expected rain (${day.rainProb}%, ${day.rainMm} mm) — save pump power & avoid waterlogging young collars!` };
      }
      if (day.tMax >= 33 && day.rainMm < 1) {
        return { level: "danger", label: "WATER WELL", msg: `Hot & dry (${day.tMax}°C, ${day.rainProb}% rain) — keep basins moist & mulch borders (especially R14!).` };
      }
      return { level: "good", label: "NORMAL CYCLE", msg: `Standard watering check (4-in. finger test inside basin).` };
    }
    if (activity === "sowing") {
      if (day.rainMm >= 15 || day.rainProb >= 80) {
        return { level: "danger", label: "WAIT", msg: `Heavy rain risk (${day.rainMm} mm) can wash out PKM-1 / pulse seeds & rot sprouts.` };
      }
      if (day.rainMm >= 2 && day.rainMm < 12) {
        return { level: "good", label: "IDEAL SOWING", msg: `Gentle moisture (${day.rainMm} mm) — great germination window (put peacock guard on Day 1!).` };
      }
      return { level: "amber", label: "PRE-IRRIGATE", msg: `Dry forecast (${day.rainProb}% rain) — water pits first before sowing seeds.` };
    }
    if (activity === "ploughing") {
      if (day.rainMm >= 5 || day.rainProb >= 55) {
        return { level: "danger", label: "RESCHEDULE", msg: `Wet soil risk (${day.rainProb}%, ${day.rainMm} mm) — mud sticks to tools & compacts soil around roots.` };
      }
      return { level: "good", label: "GREAT DAY", msg: `Dry footing (${day.rainProb}% rain) — ideal for basin cleaning, mud removal & brush cutter.` };
    }
    // spray / drench
    if (day.rainProb >= 45 || day.rainMm >= 3) {
      return { level: "danger", label: "AVOID SPRAY", msg: `Rain chance (${day.rainProb}%, ${day.rainMm} mm) will wash neem oil / termite drench off before it works.` };
    }
    if (day.windKmh >= 22) {
      return { level: "amber", label: "WINDY", msg: `Strong wind (${day.windKmh} km/h) causes spray drift — spray early morning when calm.` };
    }
    return { level: "good", label: "SAFE TO SPRAY", msg: `Calm & dry (${day.windKmh} km/h wind, ${day.rainProb}% rain) — ideal for neem oil or termite spot drench.` };
  }

  function renderWeatherChecker() {
    const sel = document.getElementById("wcDate");
    const actSel = document.getElementById("wcActivity");
    const out = document.getElementById("wcVerdict");
    if (!sel || !actSel || !out || !weatherDays.length) return;

    if (sel.options.length !== weatherDays.length) {
      sel.innerHTML = weatherDays.map((d, i) => {
        const dt = new Date(d.date + "T00:00:00");
        const lbl = dt.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
        return `<option value="${i}">${lbl} — ${d.rainProb}% rain</option>`;
      }).join("");
    }
    const idx = Math.min(weatherDays.length - 1, Math.max(0, Number(sel.value) || 0));
    const act = actSel.value || "fertilizer";
    const res = evaluateActivityDay(act, weatherDays[idx], idx);
    const cls = res.level === "danger" ? "alert-danger" : res.level === "amber" ? "alert-amber" : "alert-green";

    let altNote = "";
    if (res.level !== "good") {
      const betterIdx = weatherDays.findIndex((d, i) => i >= idx && evaluateActivityDay(act, d, i).level === "good");
      if (betterIdx !== -1) {
        const bDate = new Date(weatherDays[betterIdx].date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
        altNote = ` <strong>Better alternative: ${bDate}</strong> (${weatherDays[betterIdx].rainProb}% rain, ${weatherDays[betterIdx].tMax}°C).`;
      }
    }
    out.innerHTML = `<div class="alert-banner ${cls}" style="margin-bottom:0;"><span>${res.level === "good" ? "✅" : res.level === "amber" ? "⚠️" : "🛑"}</span><div class="small"><strong>${res.label}:</strong> ${res.msg}${altNote}</div></div>`;
  }

  function renderWeatherUI() {
    const strip = document.getElementById("weatherStrip");
    const meta = document.getElementById("weatherMeta");
    const adv = document.getElementById("weatherAdvice");
    if (!strip || !meta || !adv) return;
    if (!weatherDays.length) return;

    const rainyDays = weatherDays.filter((d) => d.rainMm >= 5 || d.rainProb >= 55);
    const hotDays = weatherDays.filter((d) => d.tMax >= 33 && d.rainMm < 1);
    meta.textContent = `Koothangudi / Kovilvayal, Aranthangi Taluk (10.16°N, 79.05°E) • Updated ${weatherFetchedAt} • ${rainyDays.length} rainy-risk day(s) in next 10 days`;

    strip.innerHTML = weatherDays.map((d) => {
      const info = wmoInfo(d.code);
      const dt = new Date(d.date + "T00:00:00");
      const dayLbl = dt.toLocaleDateString("en-IN", { weekday: "short" });
      const dateLbl = dt.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      const cls = d.rainMm >= 5 || d.rainProb >= 55 ? "rain-risk" : d.tMax >= 33 ? "hot-day" : "";
      return `
        <div class="w-day ${cls}" title="${esc(info.text)} • Wind ${d.windKmh} km/h • Rain ${d.rainMm} mm">
          <div style="font-weight:700;">${esc(dayLbl)}</div>
          <div class="small muted">${esc(dateLbl)}</div>
          <div class="w-icon">${info.icon}</div>
          <div class="w-temp">${d.tMax}° / ${d.tMin}°</div>
          <div class="w-rain">💧 ${d.rainProb}%${d.rainMm > 0 ? ` · ${d.rainMm}mm` : ""}</div>
        </div>
      `;
    }).join("");

    // Smart top-level summary alerts across next 10 days
    const tips = [];
    if (rainyDays.length) {
      const listStr = rainyDays.slice(0, 3).map((d) => new Date(d.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })).join(", ");
      tips.push(`<strong>🌧️ Rain Alert (${listStr}):</strong> Hold off applying MOP/SSP/Urea or spraying right before rain — reschedule to a dry day so nutrients don't wash out! Good window to skip pumping.`);
    } else {
      tips.push(`<strong>☀️ Clear 10-Day Window:</strong> Good time for basin cleaning, termite drenching, mud removal, and your MOP + SSP + Neem Cake split (just irrigate lightly before &amp; after).`);
    }
    if (hotDays.length >= 4) {
      tips.push(`<strong>🔥 Heat Alert (${hotDays.length} hot days ≥33°C):</strong> Watch dry <strong>R14 hard soil</strong> &amp; border rows — keep basins mulched and steady!`);
    }
    adv.innerHTML = `<div class="alert-banner ${rainyDays.length ? "alert-amber" : "alert-green"}" style="margin-bottom:0;flex-direction:column;gap:4px;">${tips.map((t) => `<div class="small">${t}</div>`).join("")}</div>`;

    renderWeatherChecker();
    renderMonthCalendar();
    renderDashboard();
  }

  function toIsoDate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function renderMonthCalendar() {
    const grid = document.getElementById("calGrid");
    const label = document.getElementById("calMonthLabel");
    if (!grid || !label) return;

    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    label.textContent = `${months[calViewMonth]} ${calViewYear}`;

    const customWithDates = (state.checklist || []).filter((t) => String(t.id || "").startsWith("chk-custom-") && t.dueDate && !t.done);
    const events = window.CalendarExporter.buildEvents(state.profile, customWithDates, weatherDays);
    const byDate = {};
    events.forEach((ev) => {
      const iso = toIsoDate(ev.date);
      if (!byDate[iso]) byDate[iso] = [];
      byDate[iso].push(ev);
    });

    const firstDay = new Date(calViewYear, calViewMonth, 1).getDay();
    const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();
    const todayIso = toIsoDate(new Date());

    const cells = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push(`<div class="cal-cell empty"></div>`);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${calViewYear}-${String(calViewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const dayEvents = byDate[iso] || [];
      const pills = dayEvents.slice(0, 2).map((ev) => {
        const s = String(ev.summary || "");
        const cls = /URGENT|TERMITE|RHINO|FOLLOW-UP/i.test(s) ? "urgent" : /\[|MORINGA|PLANT|WATER|PREP/i.test(s) ? "custom" : "";
        return `<span class="cal-pill ${cls}" title="${esc(s)}">${esc(s.replace(/^(URGENT:|TERMITE TREATMENT:|RHINOCEROS BEETLE:|RHINO BEETLE:|FOLLOW-UP:|PREP.*?:\s*|PLANT TODAY:\s*|WATER PLAN:\s*)/i, ""))}</span>`;
      }).join("");
      const more = dayEvents.length > 2 ? `<span class="small muted" style="font-size:0.56rem;">+${dayEvents.length - 2} more</span>` : "";

      cells.push(`
        <button type="button" class="cal-cell ${iso === todayIso ? "is-today" : ""} ${iso === calSelectedIso ? "is-selected" : ""}" data-cal-iso="${iso}">
          <span class="cal-day-num">${day}</span>
          ${pills}${more}
        </button>
      `);
    }

    grid.innerHTML = cells.join("");
    grid.querySelectorAll("[data-cal-iso]").forEach((btn) => {
      btn.addEventListener("click", () => {
        calSelectedIso = btn.dataset.calIso;
        renderMonthCalendar();
      });
    });

    const panel = document.getElementById("calSelectedPanel");
    if (panel) {
      const selEvents = byDate[calSelectedIso] || [];
      panel.innerHTML = `
        <div style="border:1px solid var(--border);border-radius:12px;padding:12px 14px;background:var(--surface-soft);">
          <div class="flex-between mb-12" style="margin-bottom:8px;">
            <strong style="color:var(--primary);">📅 ${esc(calSelectedIso)} (${selEvents.length} reminder${selEvents.length === 1 ? "" : "s"})</strong>
            <button type="button" class="btn btn-sm" id="btnCalAddOnDate">+ Add Reminder on This Date</button>
          </div>
          ${selEvents.length
            ? selEvents.map((ev) => `<div style="padding:7px 0;border-top:1px dashed var(--border);font-size:0.86rem;"><strong>${esc(ev.summary)}</strong>${ev.description ? `<div class="small muted whitespace-pre" style="margin-top:2px;">${esc(ev.description)}</div>` : ""}</div>`).join("")
            : `<div class="small muted">No scheduled reminders on this date.</div>`}
        </div>
      `;
      const addBtn = document.getElementById("btnCalAddOnDate");
      if (addBtn) {
        addBtn.addEventListener("click", () => {
          const dtInput = document.getElementById("ntDate");
          const titleInput = document.getElementById("ntTitle");
          if (dtInput) dtInput.value = calSelectedIso;
          if (titleInput) {
            titleInput.scrollIntoView({ behavior: "smooth", block: "center" });
            titleInput.focus();
          }
        });
      }
    }
  }

  function renderChecklist() {
    const doneCount = state.checklist.filter((t) => t.done).length;
    const total = state.checklist.length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;
    document.getElementById("checklistProgressBar").style.width = `${pct}%`;
    document.getElementById("checklistProgressText").textContent = `${doneCount} of ${total} tasks completed (${pct}%)`;

    const filter = state.taskFilter || "all";
    const items = state.checklist.filter((t) => {
      if (filter === "all") return true;
      if (filter === "urgent") return t.priority === "urgent" || t.priority === "high";
      return t.category === filter;
    });

    const container = document.getElementById("checklistContainer");
    if (!items.length) {
      container.innerHTML = `<p class="muted small">No tasks match this filter.</p>`;
      return;
    }

    container.innerHTML = items.map((t) => `
      <div class="task-item ${esc(t.priority)} ${t.done ? "done" : ""}">
        <div class="task-row">
          <input class="task-check" type="checkbox" data-task-id="${esc(t.id)}" ${t.done ? "checked" : ""} />
          <div class="task-body">
            <p class="task-title">${esc(t.title)}</p>
            <div class="task-meta">
              <span class="badge badge-${esc(t.priority)}">${esc(t.priority.toUpperCase())}</span>
              <span>• ${esc(t.category)}</span>
              ${t.dueDate ? `<span>• 📅 ${esc(t.dueDate)}</span>` : ""}
              <span>• ${esc(t.who)}</span>
              <span>• ${esc(t.costNote)}</span>
              ${t.done && t.doneDate ? `<span>• Done ${esc(t.doneDate)}</span>` : ""}
              ${String(t.id || "").startsWith("chk-custom-") ? `<button type="button" class="btn btn-sm btn-ghost" data-del-task="${esc(t.id)}" style="color:var(--danger);padding:1px 6px;margin-left:auto;">Delete</button>` : ""}
            </div>
            <div class="task-details">
              ${t.why ? `<div><strong>Why:</strong> ${esc(t.why)}</div>` : ""}
              ${t.steps ? `<div style="margin-top:4px;"><strong>How:</strong> ${esc(t.steps)}</div>` : ""}
              ${t.tamil ? `<div class="tamil-box"><strong>தமிழ் (Labour):</strong> ${esc(t.tamil)}</div>` : ""}
            </div>
          </div>
        </div>
      </div>
    `).join("");

    container.querySelectorAll(".task-check").forEach((cb) => {
      cb.addEventListener("change", () => {
        const task = state.checklist.find((x) => x.id === cb.dataset.taskId);
        if (!task) return;
        task.done = cb.checked;
        task.doneDate = cb.checked ? new Date().toISOString().slice(0, 10) : "";
        saveState();
        renderToday();
      });
    });

    container.querySelectorAll("[data-del-task]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.checklist = state.checklist.filter((x) => x.id !== btn.dataset.delTask);
        state.selectedLabourTaskIds = (state.selectedLabourTaskIds || []).filter((id) => id !== btn.dataset.delTask);
        saveState();
        renderToday();
        renderLabourSheet();
        toast("Reminder deleted");
      });
    });
  }

  function renderTimeline() {
    const curMonth = new Date().getMonth();
    const html = window.FARM_DATA.seasonalPlan.map((m) => `
      <div class="month-card ${m.month === curMonth ? "current" : ""}">
        <div class="flex-between">
          <h4>${esc(m.name)}</h4>
          ${m.month === curMonth ? `<span class="badge badge-good">NOW</span>` : ""}
        </div>
        <div class="small muted" style="font-weight:600;margin-bottom:5px;">${esc(m.season)}</div>
        <div style="font-size:0.83rem;margin-bottom:6px;">${esc(m.focus)}</div>
        <ul style="margin:0;padding-left:16px;font-size:0.79rem;color:var(--text-muted);">
          ${m.reminders.map((r) => `<li>${esc(r)}</li>`).join("")}
        </ul>
      </div>
    `).join("");
    document.getElementById("timelineContainer").innerHTML = html;
  }

  // --- RENDER: ASK FARM TEACHER & TRIAGE ---
  function renderChat() {
    const win = document.getElementById("chatWindow");
    win.innerHTML = state.chat.map((m) => {
      if (m.role === "user") {
        return `<div class="chat-msg chat-user">${esc(m.text)}</div>`;
      }
      const r = m.response;
      return `
        <div class="chat-msg chat-bot">
          <h4>🧑‍🌾 ${esc(r.title)}</h4>
          <div>${fmtMd(r.answer)}</div>
          ${r.why ? `<div class="chat-section"><strong class="lbl">Why (The Science)</strong>${fmtMd(r.why)}</div>` : ""}
          ${r.steps && r.steps.length ? `
            <div class="chat-section"><strong class="lbl">Exact Action Steps</strong>
              <ul>${r.steps.map((s) => `<li>${fmtMd(s)}</li>`).join("")}</ul>
            </div>` : ""}
          ${r.budget ? `<div class="chat-section"><strong class="lbl">Budget-Smart Option</strong>${fmtMd(r.budget)}</div>` : ""}
          ${r.avoid ? `<div class="chat-section"><strong class="lbl">Mistake to Avoid</strong>${fmtMd(r.avoid)}</div>` : ""}
          ${r.tamil ? `<div class="tamil-box"><strong>தமிழ் (Labour line):</strong> ${esc(r.tamil)}</div>` : ""}
        </div>
      `;
    }).join("");
    win.scrollTop = win.scrollHeight;
  }

  function submitQuestion(text) {
    const q = (text || "").trim();
    if (!q) return;
    state.chat.push({ role: "user", text: q });
    const res = window.FarmAdvisor.askTeacher(q, state);
    state.chat.push({ role: "bot", response: res });
    saveState();
    renderChat();
  }

  function renderTriage() {
    const container = document.getElementById("triageContainer");
    container.innerHTML = window.FarmAdvisor.triageOptions.map((grp, gi) => `
      <div style="border:1px solid var(--border);border-radius:12px;padding:12px 14px;background:var(--surface-soft);">
        <strong style="color:var(--primary);display:block;margin-bottom:8px;">${esc(grp.zone)}</strong>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${grp.symptoms.map((s, si) => `
            <button class="btn btn-sm" style="justify-content:flex-start;text-align:left;white-space:normal;line-height:1.35;" data-gi="${gi}" data-si="${si}">
              ${esc(s.label)}
            </button>
          `).join("")}
        </div>
      </div>
    `).join("");

    container.querySelectorAll("button").forEach((b) => {
      b.addEventListener("click", () => {
        const s = window.FarmAdvisor.triageOptions[Number(b.dataset.gi)].symptoms[Number(b.dataset.si)];
        const pest = window.FARM_DATA.pests.find((x) => x.id === s.pestId);
        const cls = s.urgency === "URGENT" || s.urgency === "CRITICAL" ? "alert-danger" : "alert-amber";
        document.getElementById("triageResult").innerHTML = `
          <div class="alert-banner ${cls}" style="flex-direction:column;gap:6px;margin-bottom:0;">
            <div><span class="badge badge-${s.urgency === "MEDIUM" ? "medium" : s.urgency === "HIGH" ? "high" : "critical"}">${esc(s.urgency)}</span> <strong style="margin-left:6px;">${pest ? esc(pest.name) : "Diagnosis"}</strong></div>
            <div>${esc(s.note)}</div>
            ${pest ? `
              <div class="small" style="margin-top:4px;"><strong>Budget/Organic fix:</strong> ${esc(pest.budgetFix)}</div>
              <div class="small"><strong>Standard fix:</strong> ${esc(pest.standardFix)} (${esc(pest.estCost)})</div>
              <div class="tamil-box" style="width:100%;"><strong>தமிழ்:</strong> ${esc(pest.tamilAction)}</div>
            ` : ""}
          </div>
        `;
      });
    });
  }

  // --- RENDER: CALCULATORS ---
  function syncCalcInputsFromProfile() {
    const p = state.profile;
    document.getElementById("calcPalms").value = p.activePalms;
    document.getElementById("calcBudgetMode").value = p.budgetMode || "budget";
    document.getElementById("calcSspType").value = p.prices.sspType || "powder";
    document.getElementById("wSeason").value = window.FarmAdvisor.getCurrentSeasonKey();
    document.getElementById("wSoil").value = p.soilType || "sandy_loam";
    document.getElementById("wMethod").value = p.irrigationType || "basin";
    document.getElementById("wMulch").value = p.mulchType || "none";
  }

  function renderStockCalc() {
    const el = document.getElementById("stockCalcResults");
    if (!el) return;
    const active = Number(document.getElementById("calcPalms").value) || state.profile.activePalms || 160;
    const stock = {
      neemCake: document.getElementById("stkNeem").value,
      mop: document.getElementById("stkMop").value,
      ssp: document.getElementById("stkSsp").value,
      urea: document.getElementById("stkUrea").value
    };
    const rows = window.FarmAdvisor.calculateFromStock(stock, active, state.profile);
    el.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Input</th><th>Stock</th><th>Dose / Palm (${active})</th><th>vs. TNAU Split</th><th>Status</th><th>Teacher Recommendation</th></tr>
          </thead>
          <tbody>
            ${rows.map((r) => {
              const badgeCls = r.status === "ideal" ? "good" : r.status === "high" ? "urgent" : r.status === "missing" ? "critical" : "high";
              return `
                <tr>
                  <td><strong>${esc(r.label)}</strong></td>
                  <td>${r.kg} kg</td>
                  <td><strong style="font-size:1.02rem;color:var(--primary);">${r.gPerPalm} g</strong></td>
                  <td class="small muted">Budget ${r.recBudgetG} g · Full ${r.recFullG} g</td>
                  <td><span class="badge badge-${badgeCls}">${esc(r.statusLabel)}</span></td>
                  <td class="small" style="white-space:normal;min-width:210px;">${fmtMd(r.advice)}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderMarketPrices() {
    const tbody = document.getElementById("marketPricesBody");
    if (!tbody) return;
    if (!Array.isArray(state.marketPrices) || !state.marketPrices.length) {
      state.marketPrices = deepClone(window.FARM_DATA.defaultMarketPrices || []);
    }
    tbody.innerHTML = state.marketPrices.map((m) => `
      <tr>
        <td><strong>${esc(m.crop)}</strong></td>
        <td>
          <input type="number" class="mp-input" data-mp-id="${esc(m.id)}" value="${Number(m.modal) || 0}" min="1" style="width:76px;padding:5px 7px;border:1px solid var(--border-strong);border-radius:7px;font-weight:700;" />
          <span class="small muted">/${esc(m.unit)}</span>
        </td>
        <td class="small">₹${m.low}–₹${m.high}/${esc(m.unit)}</td>
        <td><span class="badge badge-${m.trend.includes("Peak") || m.trend.includes("Strong") ? "good" : "normal"}">${esc(m.trend)}</span></td>
        <td class="small muted">${esc(m.source)}</td>
        <td class="small" style="white-space:normal;min-width:190px;">${esc(m.note)}</td>
      </tr>
    `).join("");

    tbody.querySelectorAll(".mp-input").forEach((inp) => {
      inp.addEventListener("change", () => {
        const rec = state.marketPrices.find((x) => x.id === inp.dataset.mpId);
        if (!rec) return;
        rec.modal = Math.max(1, Number(inp.value) || rec.modal);
        saveState();
        toast(`${rec.crop} updated to ₹${rec.modal}/${rec.unit}`);
      });
    });
  }

  function getBatchMixData() {
    const active = Math.max(1, parseInt(document.getElementById("mixActive")?.value, 10) || 158);
    const buffer = Math.max(0, parseInt(document.getElementById("mixBuffer")?.value, 10) || 0);
    const denom = active + buffer;
    const mopStock = Math.max(0, Number(document.getElementById("mixMopKg")?.value) || 0);
    const sspStock = Math.max(0, Number(document.getElementById("mixSspKg")?.value) || 0);
    const neemStock = Math.max(0, Number(document.getElementById("mixNeemKg")?.value) || 0);

    const perPalm = {
      mopG: Math.floor((mopStock * 1000) / denom),
      sspG: Math.floor((sspStock * 1000) / denom),
      neemG: Math.floor((neemStock * 1000) / denom)
    };
    const totalPerPalmG = perPalm.mopG + perPalm.sspG + perPalm.neemG;
    const mixNow = {
      mop: Number(((perPalm.mopG * active) / 1000).toFixed(1)),
      ssp: Number(((perPalm.sspG * active) / 1000).toFixed(1)),
      neem: Number(((perPalm.neemG * active) / 1000).toFixed(1))
    };
    const mixTotalKg = Number((mixNow.mop + mixNow.ssp + mixNow.neem).toFixed(1));
    const keepAside = {
      mop: Number(Math.max(0, mopStock - mixNow.mop).toFixed(1)),
      ssp: Number(Math.max(0, sspStock - mixNow.ssp).toFixed(1)),
      neem: Number(Math.max(0, neemStock - mixNow.neem).toFixed(1))
    };
    return { active, buffer, denom, perPalm, totalPerPalmG, mixNow, mixTotalKg, keepAside };
  }

  function buildMixTamilMessage(d) {
    return `🌴 தென்னை உரம் போடும் அளவு (${d.active} மரங்கள்)\n\n` +
      `📦 முதலில் தனியாக எடுத்து வைக்க வேண்டியது (அடுத்து பயன்படுத்த — ஈரம் படாமல் தனி மூட்டையில் கட்டி வைக்கவும்):\n` +
      `• MOP: ${d.keepAside.mop} கிலோ\n` +
      `• குருணை SSP: ${d.keepAside.ssp} கிலோ\n` +
      `• வேப்பம்புண்ணாக்கு: ${d.keepAside.neem} கிலோ\n\n` +
      `✅ இப்போது தார்பாயில் நன்றாகக் கலக்க வேண்டியது:\n` +
      `• MOP: ${d.mixNow.mop} கிலோ\n` +
      `• குருணை SSP: ${d.mixNow.ssp} கிலோ\n` +
      `• வேப்பம்புண்ணாக்கு: ${d.mixNow.neem} கிலோ\n` +
      `(மொத்தம்: ${d.mixTotalKg} கிலோ)\n\n` +
      `👉 போடும் முறை:\n` +
      `1. மண் காய்ந்திருந்தால் முதலில் லேசாகத் தண்ணீர் விட்டு, மண் ஈரமாக இருக்கவும் (தண்ணீர் தேங்கி நிற்கக் கூடாது).\n` +
      `2. மரத்தடியில் உள்ள மண்ணை நீக்கிய பின், மரத்தடியிலிருந்து 1 முதல் 1½ அடி தள்ளி வட்டமாகப் போடவும். (மரத்தின் மேல் படக் கூடாது.)\n` +
      `3. 1 மரத்திற்கு சுமார் ${(d.totalPerPalmG / 1000).toFixed(2)} கிலோ (ஒரு அளவு டப்பாவில் எடுத்துப் போடலாம்).\n` +
      `4. தூவிய பிறகு லேசாக மண்ணால் மூடி, உடனே லேசாகத் தண்ணீர் விடவும்.`;
  }

  function renderBatchMixCalc() {
    const el = document.getElementById("batchMixResults");
    if (!el) return;
    const d = getBatchMixData();
    const waBtn = document.getElementById("btnShareMixWA");
    if (waBtn) waBtn.href = `https://wa.me/?text=${encodeURIComponent(buildMixTamilMessage(d))}`;
    el.innerHTML = `
      <div class="grid-2 mb-12">
        <div style="border:1px solid var(--border);border-radius:12px;padding:13px;background:var(--surface-tint);">
          <strong style="color:var(--primary);">✅ Mix NOW on Dry Tarpaulin (${d.active} active palms)</strong>
          <table style="margin-top:8px;">
            <tr><td>MOP (Potash)</td><td><strong>${d.mixNow.mop} kg</strong></td><td class="small muted">${d.perPalm.mopG} g/palm</td></tr>
            <tr><td>Granular SSP</td><td><strong>${d.mixNow.ssp} kg</strong></td><td class="small muted">${d.perPalm.sspG} g/palm</td></tr>
            <tr><td>Neem Cake</td><td><strong>${d.mixNow.neem} kg</strong></td><td class="small muted">${d.perPalm.neemG} g/palm</td></tr>
            <tr><td><strong>Total Mix / Scoop</strong></td><td><strong>${d.mixTotalKg} kg</strong></td><td><strong>${(d.totalPerPalmG / 1000).toFixed(2)} kg/palm</strong></td></tr>
          </table>
        </div>
        <div style="border:1px solid var(--amber-border);border-radius:12px;padding:13px;background:var(--amber-soft);">
          <strong style="color:var(--amber);">📦 Keep Aside Separately (${d.buffer} buffer palms)</strong>
          <table style="margin-top:8px;">
            <tr><td>MOP (sealed dry bag)</td><td><strong>${d.keepAside.mop} kg</strong></td></tr>
            <tr><td>Granular SSP (sealed dry bag)</td><td><strong>${d.keepAside.ssp} kg</strong></td></tr>
            <tr><td>Neem Cake (sealed dry bag)</td><td><strong>${d.keepAside.neem} kg</strong></td></tr>
          </table>
          <div class="small muted mt-12">Do <strong>not</strong> pre-mix the leftover! Stored separately in dry tied bags, each lasts <strong>6–12+ months</strong> (ready for Jan 30 PKM-1 Moringa pits).</div>
        </div>
      </div>
      <div class="alert-banner alert-green" style="margin-bottom:0;">
        <span>💧</span>
        <div class="small"><strong>Best Wet-Soil Application Sequence:</strong> (1) Irrigate first &amp; wait until soil is <strong>moist/damp</strong> (no standing puddle). (2) Spread <strong>~${(d.totalPerPalmG / 1000).toFixed(2)} kg mix</strong> in a ring <strong>1–1.5 ft from the cleaned trunk</strong> (never touch collar). (3) Lightly rake topsoil over the fertilizer mix. (4) Give a <strong>light follow-up watering</strong>. <em>(Mixed pile: use same day or within 1–2 days; max 1–2 weeks if bone-dry sealed.)</em></div>
      </div>
    `;
  }

  function renderFertilizerCalc() {
    renderStockCalc();
    renderBatchMixCalc();
    const activePalms = Number(document.getElementById("calcPalms").value) || state.profile.activePalms;
    const budgetMode = document.getElementById("calcBudgetMode").value;
    const method = document.getElementById("calcMethod").value;
    const sspType = document.getElementById("calcSspType").value;

    const tempProfile = deepClone(state.profile);
    tempProfile.prices.sspType = sspType;
    const r = window.FarmAdvisor.calculateFertilizer(tempProfile, { activePalms, budgetMode, method });

    document.getElementById("fertResults").innerHTML = `
      <div class="grid-4 mb-12">
        <div class="stat-card">
          <div class="stat-label">MOP / Palm</div>
          <div class="stat-value">${r.perPalm.mopG} g</div>
          <div class="stat-note">${r.totalKg.mop} kg total • ${r.bags.mop50} bag(s)</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">SSP / Palm</div>
          <div class="stat-value">${r.perPalm.sspG} g</div>
          <div class="stat-note">${r.totalKg.ssp} kg total • ${r.bags.ssp50} bag(s)</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Urea / Palm</div>
          <div class="stat-value">${r.perPalm.ureaG} g</div>
          <div class="stat-note">${r.totalKg.urea} kg total • ${r.bags.urea45} bag(s) @ ₹266.50</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Neem Cake / Palm</div>
          <div class="stat-value">${r.perPalm.neemCakeG} g</div>
          <div class="stat-note">${r.totalKg.neemCake} kg total (₹${tempProfile.prices.neemCakeKg}/kg)</div>
        </div>
      </div>

      <div class="grid-2">
        <div style="border:1px solid var(--border);border-radius:12px;padding:14px;background:var(--surface-tint);">
          <strong style="color:var(--primary);">✅ Smart Bag Purchase Plan (MOP + SSP + Urea)</strong>
          <table style="margin-top:8px;">
            <tr><td>MOP (${r.bags.mop50} × 50 kg @ ₹${tempProfile.prices.mop50})</td><td><strong>₹${(r.bags.mop50 * tempProfile.prices.mop50).toLocaleString("en-IN")}</strong></td></tr>
            <tr><td>SSP ${esc(sspType)} (${r.bags.ssp50} × 50 kg @ ₹${r.sspBagPrice})</td><td><strong>₹${(r.bags.ssp50 * r.sspBagPrice).toLocaleString("en-IN")}</strong></td></tr>
            <tr><td>Urea (${r.bags.urea45} × 45 kg @ ₹266.50 legal MRP)</td><td><strong>₹${Math.round(r.bags.urea45 * 266.5).toLocaleString("en-IN")}</strong></td></tr>
            <tr><td><strong>Total 3-Input Bag Bill</strong></td><td><strong>₹${r.bagPurchaseChem.toLocaleString("en-IN")} (₹${r.chemCostPerPalm}/palm)</strong></td></tr>
          </table>
          <div class="small muted mt-12">Leftover stored dry for next split: <strong>${r.leftoverKg.mop} kg MOP</strong>, <strong>${r.leftoverKg.ssp} kg SSP</strong>, <strong>${r.leftoverKg.urea} kg Urea</strong>.</div>
        </div>

        <div style="border:1px solid var(--amber-border);border-radius:12px;padding:14px;background:var(--amber-soft);">
          <strong style="color:var(--amber);">⚖️ Why MOP + SSP Beats Shop's NPK 10:26:26</strong>
          <p class="small" style="margin:8px 0;">Your ${r.totalKg.mop} kg MOP delivers <strong>${r.k2oNeededKg} kg pure Potash (K₂O)</strong>.</p>
          <p class="small" style="margin:6px 0;">To get that exact same Potash from <strong>NPK 10:26:26</strong>, you would need <strong>${r.npk102626Kg} kg</strong>:</p>
          <ul class="small" style="margin:6px 0;padding-left:18px;">
            <li>At your shop's ₹${tempProfile.prices.npk102626_50}/bag: <strong>₹${r.npkShopCost.toLocaleString("en-IN")}</strong></li>
            <li>Even at fair MRP ₹${tempProfile.prices.npkFairMrp}/bag: <strong>₹${r.npkFairCost.toLocaleString("en-IN")}</strong></li>
          </ul>
          <p class="small" style="margin:8px 0 0;"><strong>Plain MOP + SSP saves ~₹${r.savingsVsShopNpk.toLocaleString("en-IN")}</strong> vs. shop's 10:26:26 — plus adds free Calcium & Sulphur from SSP!</p>
        </div>
      </div>

      <div class="alert-banner alert-green mt-12" style="margin-bottom:0;">
        <span>💡</span>
        <div class="small"><strong>Application Tip (${esc(r.stageLabel)} • ${method === "drip" ? "Drip 75% dose" : "Manual Basin"}):</strong> Spread 1–1.5 ft away from cleaned collar on moist soil and water immediately. Split Urea in two halves (e.g., half now, half in 2–3 months) to cut leaching. Don't mix Urea + SSP wet in a bucket beforehand!</div>
      </div>
    `;
  }

  function renderWaterCalc() {
    const season = document.getElementById("wSeason").value;
    const soilType = document.getElementById("wSoil").value;
    const irrigationType = document.getElementById("wMethod").value;
    const mulchType = document.getElementById("wMulch").value;
    const r = window.FarmAdvisor.calculateWatering(state.profile, { season, soilType, irrigationType, mulchType });

    document.getElementById("waterResults").innerHTML = `
      <div class="grid-4 mb-12">
        <div class="stat-card">
          <div class="stat-label">Daily / Palm</div>
          <div class="stat-value">${r.dailyPerPalm} L</div>
          <div class="stat-note">Target moisture need</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Cycle Interval</div>
          <div class="stat-value">${r.intervalDays === 1 ? "Daily" : `Every ${r.intervalDays}d`}</div>
          <div class="stat-note">${r.dripHoursPerDay ? `~${r.dripHoursPerDay} hrs/day (4×4 LPH)` : `${r.litresPerCyclePerPalm} L/palm per watering`}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Farm Total / Cycle</div>
          <div class="stat-value">${r.totalFarmLitresPerCycle.toLocaleString("en-IN")} L</div>
          <div class="stat-note">For ${state.profile.activePalms} active palms</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Water Saved</div>
          <div class="stat-value">${r.waterSavedPct}%</div>
          <div class="stat-note">vs. unmulched flood basin</div>
        </div>
      </div>
      <div class="alert-banner ${season === "peak_summer" && mulchType === "none" ? "alert-danger" : season === "ne_monsoon" ? "alert-amber" : "alert-green"}" style="margin-bottom:0;">
        <span>${season === "ne_monsoon" ? "🌧️" : "💧"}</span>
        <div class="small"><strong>Teacher Advice:</strong> ${esc(r.warning)}</div>
      </div>
    `;
  }

  // --- RENDER: INTEGRATED FARMING ---
  function renderIntegrated() {
    const list = window.FARM_DATA.intercrops;
    const sel = document.getElementById("icSelect");
    if (!sel.options.length) {
      sel.innerHTML = list.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");
    }
    renderIntercropSim();

    // Multi-crop tracker & Market Prices
    renderMarketPrices();
    if (!Array.isArray(state.crops) || !state.crops.length) {
      state.crops = deepClone(window.FARM_DATA.defaultCrops || []);
    }
    const czList = document.getElementById("cropZonesList");
    if (czList) {
      czList.innerHTML = state.crops.map((cr) => `
        <div style="border:1px solid var(--border);border-radius:12px;padding:12px 14px;background:var(--surface-soft);">
          <div class="flex-between">
            <strong style="color:var(--primary);">${esc(cr.name)}</strong>
            <div style="display:flex;gap:6px;align-items:center;">
              <span class="badge badge-${cr.status === "Planned" ? "high" : "good"}">${esc(cr.status)}</span>
              ${cr.id.startsWith("crop-custom-") ? `<button type="button" class="btn btn-sm btn-ghost" data-del-crop="${esc(cr.id)}" style="color:var(--danger);padding:2px 6px;">✕</button>` : ""}
            </div>
          </div>
          <div class="small muted" style="margin-top:4px;"><strong>Zone:</strong> ${esc(cr.zone)} ${cr.count ? `• ${esc(cr.count)}` : ""}</div>
          ${cr.nextStep ? `<div class="small" style="margin-top:5px;"><strong>Next:</strong> ${esc(cr.nextStep)}</div>` : ""}
          ${cr.note ? `<div class="small muted" style="margin-top:3px;">${esc(cr.note)}</div>` : ""}
        </div>
      `).join("");
      czList.querySelectorAll("[data-del-crop]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.crops = state.crops.filter((x) => x.id !== btn.dataset.delCrop);
          saveState();
          renderIntegrated();
          toast("Crop removed");
        });
      });
    }

    // Past intercrops lessons table
    const picBody = document.getElementById("pastIntercropsBody");
    if (picBody && window.FARM_DATA.pastIntercrops) {
      const rows = window.FARM_DATA.pastIntercrops;
      const totSpent = rows.reduce((s, r) => s + r.spent, 0);
      const totRet = rows.reduce((s, r) => s + r.returned, 0);
      picBody.innerHTML = rows.map((r) => {
        const net = r.returned - r.spent;
        const pos = net >= 0;
        return `
          <tr>
            <td>${esc(r.year)}</td>
            <td><strong>${esc(r.crop)}</strong></td>
            <td>₹${r.spent.toLocaleString("en-IN")}</td>
            <td>₹${r.returned.toLocaleString("en-IN")}</td>
            <td style="color:${pos ? "var(--primary)" : "var(--danger)"};font-weight:700;">${pos ? "+" : "−"}₹${Math.abs(net).toLocaleString("en-IN")}</td>
            <td class="small muted" style="white-space:normal;min-width:190px;">${esc(r.note)}</td>
          </tr>
        `;
      }).join("") + `
        <tr style="background:${totRet - totSpent >= 0 ? "var(--surface-tint)" : "var(--danger-soft)"};">
          <td colspan="2"><strong>Total Intercrop Result</strong></td>
          <td><strong>₹${totSpent.toLocaleString("en-IN")}</strong></td>
          <td><strong>₹${totRet.toLocaleString("en-IN")}</strong></td>
          <td style="color:${totRet - totSpent >= 0 ? "var(--primary)" : "var(--danger)"};font-weight:700;"><strong>${totRet - totSpent >= 0 ? "+" : "−"}₹${Math.abs(totRet - totSpent).toLocaleString("en-IN")}</strong></td>
          <td class="small" style="white-space:normal;"><strong>Net offset vs. ₹2.02L coconut spend (12.4% recovered before bearing!)</strong></td>
        </tr>
      `;
    }

    document.getElementById("intercropCards").innerHTML = list.map((c) => `
      <div class="card" style="margin-top:0;">
        <div class="flex-between">
          <span class="badge badge-${c.remoteScore >= 8 ? "good" : c.remoteScore >= 6 ? "high" : "urgent"}">Remote Score ${c.remoteScore}/10</span>
          <span class="small muted">${esc(c.category)}</span>
        </div>
        <h3 class="card-title" style="margin-top:8px;">${esc(c.name)}</h3>
        <div class="small muted" style="margin-bottom:8px;"><strong>Stage:</strong> ${esc(c.stageSuitability)}</div>
        <div class="small" style="display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;margin-bottom:8px;">
          <div><strong>Time:</strong> ${esc(c.monthsToHarvest)}</div>
          <div><strong>Water:</strong> ${esc(c.waterNeed)}</div>
          <div><strong>Est. Cost/Ac:</strong> ₹${c.investmentPerAcre.toLocaleString("en-IN")}</div>
          <div><strong>Gross/Ac:</strong> ₹${c.revenueLowPerAcre.toLocaleString("en-IN")}–₹${c.revenueHighPerAcre.toLocaleString("en-IN")}</div>
        </div>
        <div class="small"><strong>Why:</strong> ${esc(c.pros)}</div>
        <div class="small muted" style="margin-top:4px;"><strong>Watch out:</strong> ${esc(c.cons)}</div>
        <div class="tamil-box small" style="margin-top:8px;"><strong>Teacher tip:</strong> ${esc(c.tip)}</div>
      </div>
    `).join("");
  }

  function renderIntercropSim() {
    const id = document.getElementById("icSelect").value || window.FARM_DATA.intercrops[0].id;
    const pct = Number(document.getElementById("icPct").value) || 35;
    document.getElementById("icPctLabel").textContent = `${pct}%`;

    const c = window.FARM_DATA.intercrops.find((x) => x.id === id) || window.FARM_DATA.intercrops[0];
    const effectiveAcres = (state.profile.areaAcres || 2) * (Math.min(pct, c.spaceShareMax) / 100);
    const inv = Math.round(c.investmentPerAcre * effectiveAcres);
    const revLow = Math.round(c.revenueLowPerAcre * effectiveAcres);
    const revHigh = Math.round(c.revenueHighPerAcre * effectiveAcres);
    const netLow = revLow - inv;
    const netHigh = revHigh - inv;

    document.getElementById("icSimOutput").innerHTML = `
      <div class="grid-4">
        <div class="stat-card">
          <div class="stat-label">Effective Area</div>
          <div class="stat-value">${effectiveAcres.toFixed(2)} ac</div>
          <div class="stat-note">Capped at ${c.spaceShareMax}% safe canopy share</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Est. Investment</div>
          <div class="stat-value">₹${inv.toLocaleString("en-IN")}</div>
          <div class="stat-note">Upfront seed/setup</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Conservative Gross</div>
          <div class="stat-value">₹${Math.round(revLow / 1000)}k–₹${Math.round(revHigh / 1000)}k</div>
          <div class="stat-note">${esc(c.monthsToHarvest)}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Est. Net Return</div>
          <div class="stat-value" style="color:${netLow >= 0 ? "var(--primary)" : "var(--amber)"};">₹${Math.round(netLow / 1000)}k–₹${Math.round(netHigh / 1000)}k</div>
          <div class="stat-note">Remote score: ${c.remoteScore}/10 (${esc(c.remoteLabel)})</div>
        </div>
      </div>
    `;
  }

  // --- RENDER: WEEDS ---
  function renderWeeds() {
    document.getElementById("weedTableBody").innerHTML = window.FARM_DATA.weedMethods.map((w) => {
      const bCls = w.verdict === "AVOID" ? "badge-critical" : w.verdict.includes("BEST") ? "badge-good" : "badge-high";
      return `
        <tr>
          <td><strong>${esc(w.name)}</strong></td>
          <td>${esc(w.cost2Acres)}</td>
          <td>${esc(w.frequency)}</td>
          <td>${esc(w.soilHealth)}</td>
          <td>${esc(w.rootSafety)}</td>
          <td><span class="badge ${bCls}">${esc(w.verdict)}</span></td>
        </tr>
      `;
    }).join("");

    document.getElementById("weedDetails").innerHTML = window.FARM_DATA.weedMethods.map((w) => `
      <div style="border:1px solid var(--border);border-radius:12px;padding:12px 14px;background:var(--surface-soft);">
        <strong style="color:${w.verdict === "AVOID" ? "var(--danger)" : "var(--primary)"};">${esc(w.name)}</strong>
        <p class="small" style="margin:6px 0 0;">${esc(w.why)}</p>
      </div>
    `).join("");
  }

  // --- RENDER: LEARN & PESTS ---
  function renderLearn() {
    document.getElementById("lessonsSection").innerHTML = window.FARM_DATA.lessons.map((l) => `
      <div class="lesson-card">
        <span class="badge badge-${l.badge === "Urgent Lesson" ? "urgent" : "good"}">${esc(l.badge)}</span>
        <h2 class="card-title" style="margin-top:8px;font-size:1.2rem;">${esc(l.title)}</h2>
        <p style="margin:6px 0 10px;color:var(--text-muted);">${esc(l.summary)}</p>
        <div class="lesson-highlight-grid">
          ${l.highlights.map((h) => `
            <div class="lesson-pill"><strong>${esc(h.label)}</strong>${esc(h.text)}</div>
          `).join("")}
        </div>
        <div class="alert-banner alert-green" style="margin:10px 0 8px;">
          <span>🔍</span><div class="small"><strong>Spot it in the field:</strong> ${esc(l.symptom)}</div>
        </div>
        <div class="small"><strong>For your Siranjeevi plot:</strong> ${esc(l.farmNote)}</div>
        <div class="small" style="margin-top:6px;color:var(--primary);"><strong>Budget Tip:</strong> ${esc(l.budgetTip)}</div>
      </div>
    `).join("");

    document.getElementById("pestsSection").innerHTML = window.FARM_DATA.pests.map((pt) => `
      <div class="lesson-card">
        <div class="flex-between">
          <h3 class="card-title" style="margin:0;">${esc(pt.name)}</h3>
          <span class="badge badge-${pt.severity === "critical" ? "critical" : pt.severity === "high" ? "high" : "medium"}">${esc(pt.severity.toUpperCase())}</span>
        </div>
        <div class="small muted" style="margin:4px 0 10px;"><strong>Where to check:</strong> ${esc(pt.where)} • <strong>Est. cost:</strong> ${esc(pt.estCost)}</div>
        <div class="small"><strong>Signs:</strong> ${esc(pt.signs)}</div>
        <div class="small" style="margin-top:5px;"><strong>Why it happens:</strong> ${esc(pt.causes)}</div>
        <div class="grid-2 mt-12">
          <div class="lesson-pill"><strong>🌿 Budget / Organic Option</strong>${esc(pt.budgetFix)}</div>
          <div class="lesson-pill"><strong>🧪 Standard Recommended Fix</strong>${esc(pt.standardFix)}</div>
        </div>
        <div class="tamil-box small"><strong>தமிழ் (Labour instruction):</strong> ${esc(pt.tamilAction)}</div>
      </div>
    `).join("");
  }

  // --- RENDER: EXPENSES & TAMIL LABOUR SHEET ---
  function renderExpenses() {
    const total = state.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const active = Math.max(1, state.profile.activePalms || 160);
    const perPalm = Math.round(total / active);
    const setupIds = ["exp-2024-seed", "exp-2024-pipe", "exp-2024-dig", "exp-2024-disc", "exp-2026-shed"];
    const setupTotal = state.expenses.filter((e) => setupIds.includes(e.id) || e.category === "Capital / Setup" || e.category === "Irrigation").reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const runningTotal = total - setupTotal;
    const plannedTotal = (state.plannedExpenses || []).reduce((s, e) => s + (Number(e.amount) || 0), 0);

    document.getElementById("expenseStats").innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Spent So Far</div>
        <div class="stat-value">₹${total.toLocaleString("en-IN")}</div>
        <div class="stat-note">With tomorrow (+₹${plannedTotal.toLocaleString("en-IN")}): <strong>₹${(total + plannedTotal).toLocaleString("en-IN")}</strong></div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Setup vs. Running</div>
        <div class="stat-value" style="font-size:1.18rem;">₹${Math.round(setupTotal / 1000)}k / ₹${Math.round(runningTotal / 1000)}k</div>
        <div class="stat-note">One-time capital (${Math.round((setupTotal / Math.max(1, total)) * 100)}%) vs. 2.5-yr running</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Cost per Active Palm</div>
        <div class="stat-value">₹${perPalm}</div>
        <div class="stat-note">Running only: ₹${Math.round(runningTotal / active)}/palm • ₹${Math.round(total / Math.max(1, state.profile.areaAcres || 2)).toLocaleString("en-IN")}/ac</div>
      </div>
    `;

    // Planned tomorrow card
    const plannedCard = document.getElementById("plannedExpensesCard");
    const plannedList = document.getElementById("plannedExpensesList");
    if (plannedCard && plannedList) {
      const plist = state.plannedExpenses || [];
      if (!plist.length) {
        plannedCard.style.display = "none";
      } else {
        plannedCard.style.display = "block";
        plannedList.innerHTML = plist.map((pe) => `
          <div class="flex-between" style="padding:10px 0;border-bottom:1px solid var(--border);gap:10px;flex-wrap:wrap;">
            <div style="flex:1;min-width:220px;">
              <span class="badge badge-high" style="margin-right:6px;">${esc(pe.category)}</span>
              <strong>${esc(pe.item)}</strong>
              <div class="small muted">${esc(pe.note)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong>₹${Number(pe.amount).toLocaleString("en-IN")}</strong>
              <button type="button" class="btn btn-sm" data-edit-plan="${esc(pe.id)}">Edit</button>
              <button type="button" class="btn btn-sm btn-primary" data-pay-plan="${esc(pe.id)}">Mark Paid</button>
              <button type="button" class="btn btn-sm btn-ghost" data-del-plan="${esc(pe.id)}" style="color:var(--danger);" title="Remove planned item">✕</button>
            </div>
          </div>
        `).join("");
        plannedList.querySelectorAll("[data-edit-plan]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const item = state.plannedExpenses.find((x) => x.id === btn.dataset.editPlan);
            if (!item) return;
            const newItem = prompt("Edit item description:", item.item);
            if (newItem === null) return;
            const newAmt = prompt("Edit amount (₹):", String(item.amount));
            if (newAmt === null) return;
            const parsedAmt = Number(newAmt);
            if (!isNaN(parsedAmt) && parsedAmt >= 0) item.amount = parsedAmt;
            if (newItem.trim()) item.item = newItem.trim();
            const newNote = prompt("Edit note (optional):", item.note || "");
            if (newNote !== null) item.note = newNote.trim();
            saveState();
            renderExpenses();
            renderToday();
            toast("Planned item updated!");
          });
        });
        plannedList.querySelectorAll("[data-del-plan]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.plannedExpenses = state.plannedExpenses.filter((x) => x.id !== btn.dataset.delPlan);
            saveState();
            renderExpenses();
            renderToday();
            toast("Planned item removed");
          });
        });
        plannedList.querySelectorAll("[data-pay-plan]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const item = state.plannedExpenses.find((x) => x.id === btn.dataset.payPlan);
            if (!item) return;
            state.expenses.push({ ...item, id: "exp-" + Date.now() });
            state.plannedExpenses = state.plannedExpenses.filter((x) => x.id !== item.id);
            saveState();
            renderExpenses();
            renderToday();
            toast(`Marked paid: ₹${Number(item.amount).toLocaleString("en-IN")}`);
          });
        });
      }
    }

    // Category bars
    const byCat = {};
    state.expenses.forEach((e) => {
      byCat[e.category] = (byCat[e.category] || 0) + (Number(e.amount) || 0);
    });
    const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    document.getElementById("expenseChart").innerHTML = cats.length
      ? cats.map(([cat, amt]) => {
          const pct = total ? Math.round((amt / total) * 100) : 0;
          return `
            <div style="margin-bottom:10px;">
              <div class="flex-between small"><strong>${esc(cat)}</strong><span>₹${amt.toLocaleString("en-IN")} (${pct}%)</span></div>
              <div class="progress-track" style="height:8px;margin-top:4px;"><div class="progress-fill" style="width:${pct}%;"></div></div>
            </div>
          `;
        }).join("")
      : `<p class="muted small">No expenses logged yet.</p>`;

    // Table
    const rows = state.expenses.slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    document.getElementById("expenseTableBody").innerHTML = rows.map((e) => `
      <tr>
        <td>${esc(e.date)}</td>
        <td><span class="badge badge-normal">${esc(e.category)}</span></td>
        <td><strong>${esc(e.item)}</strong>${e.note ? `<div class="small muted">${esc(e.note)}</div>` : ""}</td>
        <td><strong>₹${Number(e.amount).toLocaleString("en-IN")}</strong></td>
        <td><button class="btn btn-sm btn-ghost" data-del-exp="${esc(e.id)}" style="color:var(--danger);">✕</button></td>
      </tr>
    `).join("");

    document.querySelectorAll("[data-del-exp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.expenses = state.expenses.filter((x) => x.id !== btn.dataset.delExp);
        saveState();
        renderExpenses();
        renderToday();
        toast("Expense removed");
      });
    });

    renderLabourSheet();
  }

  function renderLabourSheet() {
    const picker = document.getElementById("labourTaskPickers");
    picker.innerHTML = `<div class="chip-row" style="margin-bottom:0;">` + state.checklist.map((t) => {
      const selected = state.selectedLabourTaskIds.includes(t.id);
      return `<button type="button" class="chip ${selected ? "active" : ""}" data-ltask="${esc(t.id)}">${esc(t.category)}: ${esc(t.title.slice(0, 34))}${t.title.length > 34 ? "…" : ""}</button>`;
    }).join("") + `</div>`;

    picker.querySelectorAll("[data-ltask]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.ltask;
        if (state.selectedLabourTaskIds.includes(id)) {
          state.selectedLabourTaskIds = state.selectedLabourTaskIds.filter((x) => x !== id);
        } else {
          state.selectedLabourTaskIds.push(id);
        }
        saveState();
        renderLabourSheet();
      });
    });

    const chosen = state.checklist.filter((t) => state.selectedLabourTaskIds.includes(t.id));
    const lines = [
      `🌴 தென்னை தோட்ட வேலை விவரம் (${new Date().toLocaleDateString("en-IN")})`,
      `(${state.profile.activePalms} active Siranjeevi palms — 2 acres)`,
      ""
    ];
    chosen.forEach((t, i) => {
      lines.push(`${i + 1}. ${t.tamil}`);
      lines.push(`   [EN: ${t.title}]`);
      lines.push("");
    });
    lines.push("📸 வேலை முடிந்ததும் மர அடிப்பகுதி, குருத்து, பாத்தி ஈரப்பதம் — 3 புகைப்படம் வாட்ஸ்அப்பில் அனுப்பவும்.");
    document.getElementById("labourPreview").value = lines.join("\n");
  }

  // --- RENDER: SETTINGS ---
  function renderSettings() {
    const p = state.profile;
    document.getElementById("pActive").value = p.activePalms;
    document.getElementById("pInactive").value = p.inactivePalms;
    document.getElementById("pPlanted").value = p.plantedDate;
    document.getElementById("pVisitDay").value = p.visitDayOfMonth;
    document.getElementById("pSoil").value = p.soilType;
    document.getElementById("pIrr").value = p.irrigationType;
    document.getElementById("pMulch").value = p.mulchType;
    document.getElementById("pMopPrice").value = p.prices.mop50;
    document.getElementById("pSspPowder").value = p.prices.ssp50Powder;
    document.getElementById("pSspGran").value = p.prices.ssp50Granulated;
    document.getElementById("pNeemKg").value = p.prices.neemCakeKg;
    document.getElementById("pShopNpk").value = p.prices.npk102626_50;

    document.getElementById("historyList").innerHTML = (p.history || []).map((h) => `
      <div style="display:flex;gap:12px;padding:9px 0;border-bottom:1px solid var(--border);font-size:0.88rem;">
        <div style="min-width:92px;color:var(--text-soft);font-weight:600;">${esc(h.date)}</div>
        <div><span class="badge badge-normal" style="margin-right:6px;">${esc(h.tag)}</span>${esc(h.text)}</div>
      </div>
    `).join("");
  }

  // --- BIND ALL EVENTS ---
  function bindEvents() {
    bindNav();

    // Add custom reminder / plan form
    const addTaskForm = document.getElementById("addTaskForm");
    if (addTaskForm) {
      addTaskForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("ntTitle").value.trim();
        if (!title) return;
        const dueDate = document.getElementById("ntDate").value;
        state.checklist.unshift({
          id: "chk-custom-" + Date.now(),
          priority: document.getElementById("ntPriority").value,
          category: document.getElementById("ntCat").value,
          title,
          dueDate,
          who: dueDate ? `Due ${dueDate}` : "Custom plan",
          costNote: "Your note",
          why: "",
          steps: document.getElementById("ntNotes").value.trim(),
          tamil: document.getElementById("ntTamil").value.trim(),
          done: false,
          doneDate: ""
        });
        saveState();
        e.target.reset();
        renderToday();
        renderLabourSheet();
        toast(dueDate ? `Reminder saved for ${dueDate} (included in .ics export)!` : "Custom plan added!");
      });
    }

    // Weather checker & refresh listeners
    const btnRefreshW = document.getElementById("btnRefreshWeather");
    if (btnRefreshW) btnRefreshW.addEventListener("click", () => fetchWeather(true));
    ["wcActivity", "wcDate"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", renderWeatherChecker);
    });

    // Monthly Calendar Navigation
    const calPrev = document.getElementById("calPrevBtn");
    const calNext = document.getElementById("calNextBtn");
    const calToday = document.getElementById("calTodayBtn");
    if (calPrev) calPrev.addEventListener("click", () => {
      calViewMonth--;
      if (calViewMonth < 0) { calViewMonth = 11; calViewYear--; }
      renderMonthCalendar();
    });
    if (calNext) calNext.addEventListener("click", () => {
      calViewMonth++;
      if (calViewMonth > 11) { calViewMonth = 0; calViewYear++; }
      renderMonthCalendar();
    });
    if (calToday) calToday.addEventListener("click", () => {
      const n = new Date();
      calViewYear = n.getFullYear();
      calViewMonth = n.getMonth();
      calSelectedIso = toIsoDate(n);
      renderMonthCalendar();
    });

    // Calendar exports (includes custom reminders + live weather alerts!)
    const exportCal = () => {
      const customWithDates = (state.checklist || []).filter((t) => String(t.id || "").startsWith("chk-custom-") && t.dueDate && !t.done);
      window.CalendarExporter.downloadICS(state.profile, customWithDates, weatherDays);
      const rainCnt = (weatherDays || []).filter((w) => w.rainMm >= 5 || w.rainProb >= 55).length;
      toast(`Downloaded weather-aware .ics (${rainCnt} rain alert(s), ${customWithDates.length} custom)!`);
    };
    document.getElementById("btnExportCalendar").addEventListener("click", exportCal);
    document.getElementById("btnExportCalendar2").addEventListener("click", exportCal);

    // Map view toggle (Entrance View vs North-Up Sketch)
    document.querySelectorAll("#mapViewToggle .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#mapViewToggle .chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        mapViewMode = chip.dataset.view;
        renderTrees();
      });
    });

    // Tree map filters, search, modal & photo upload
    document.querySelectorAll("#treeFilterChips .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#treeFilterChips .chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        treeFilter = chip.dataset.tfilter;
        renderTrees();
      });
    });
    document.getElementById("treeSearchInput").addEventListener("input", () => renderTrees());
    document.getElementById("btnCopyFlaggedTamil").addEventListener("click", () => {
      const flagged = (state.trees || []).filter((t) => t.status !== "healthy" || (t.issues || []).length);
      if (!flagged.length) {
        toast("No flagged trees yet — tap a palm to tag it first!");
        return;
      }
      const msg = "🌴 கவனிக்க வேண்டிய தென்னை மரங்கள் (Tag List):\n\n" + flagged.map(formatTreeTamil).join("\n");
      copyText(msg, `Copied ${flagged.length} flagged tree(s) for WhatsApp!`);
    });
    document.getElementById("tmClose").addEventListener("click", () => {
      document.getElementById("treeModal").style.display = "none";
    });
    document.getElementById("treeModal").addEventListener("click", (e) => {
      if (e.target.id === "treeModal") document.getElementById("treeModal").style.display = "none";
    });
    document.getElementById("tmSave").addEventListener("click", () => {
      const t = state.trees.find((x) => x.id === activeTreeId);
      if (!t) return;
      const newStatus = document.getElementById("tmStatus").value;
      const newCustomTag = document.getElementById("tmCustomTag").value.trim();
      const newNote = document.getElementById("tmNotes").value.trim();
      const newIssues = Array.from(document.querySelectorAll("#tmIssueChips .chip.active")).map((c) => c.dataset.issue);
      const todayStr = new Date().toISOString().slice(0, 10);

      // Append to permanent remarkLog whenever note or status/issues change
      if (!Array.isArray(t.remarkLog)) t.remarkLog = [];
      const changed = newNote !== (t.notes || "") || newStatus !== t.status || JSON.stringify(newIssues) !== JSON.stringify(t.issues || []);
      if (newNote && changed) {
        t.remarkLog.push({
          date: todayStr,
          status: newStatus,
          issues: newIssues.slice(),
          text: newNote
        });
      }

      t.status = newStatus;
      t.customTag = newCustomTag;
      t.notes = newNote;
      t.issues = newIssues;
      t.updatedAt = todayStr;
      saveState();
      renderTrees();
      document.getElementById("treeModal").style.display = "none";
      toast(`${t.id} remark saved!`);
    });

    // Export all saved palm remarks as readable .txt file
    const btnExportRemarks = document.getElementById("btnExportRemarks");
    if (btnExportRemarks) {
      btnExportRemarks.addEventListener("click", () => {
        const list = (state.trees || []).filter((t) => (t.notes && t.notes.trim()) || (Array.isArray(t.remarkLog) && t.remarkLog.length));
        if (!list.length) {
          toast("No palm remarks saved yet!");
          return;
        }
        const lines = [
          `Vignesh's Farm Manager — Saved Palm Remarks (${new Date().toLocaleDateString("en-IN")})`,
          "=".repeat(60),
          ""
        ];
        list.forEach((t) => {
          lines.push(`${t.id} | Status: ${t.status.toUpperCase()}${t.customTag ? ` | Tag: ${t.customTag}` : ""}${t.updatedAt ? ` | Updated: ${t.updatedAt}` : ""}`);
          if ((t.issues || []).length) lines.push(`  Issues: ${t.issues.join(", ")}`);
          if (t.notes) lines.push(`  Latest: ${t.notes}`);
          if (Array.isArray(t.remarkLog) && t.remarkLog.length > 1) {
            lines.push("  History:");
            t.remarkLog.forEach((e) => lines.push(`    - ${e.date} [${e.status}]: ${e.text}`));
          }
          lines.push("");
        });
        const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `vignesh-farm-palm-remarks-${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast(`Exported ${list.length} palm remark(s)!`);
      });
    }
    document.getElementById("tmCopyTamil").addEventListener("click", () => {
      const t = state.trees.find((x) => x.id === activeTreeId);
      if (!t) return;
      copyText(`🌴 ${formatTreeTamil(t)}\n📸 முடிந்ததும் புகைப்படம் அனுப்பவும்.`, `${t.id} Tamil task copied!`);
    });
    const handlePhotoUpload = async (e) => {
      const files = Array.from((e.target && e.target.files) || []);
      if (!files.length || !activeTreeId) return;
      const caption = document.getElementById("tmPhotoCaption").value.trim();
      let saved = 0;
      for (let i = 0; i < files.length; i++) {
        try {
          const dataUrl = await compressImageFile(files[i], 900, 0.72);
          await PhotoDB.add({
            id: `${activeTreeId}-${Date.now()}-${i}`,
            treeId: activeTreeId,
            date: new Date().toISOString().slice(0, 10),
            caption,
            dataUrl
          });
          saved++;
        } catch (err) {
          // Skip invalid/unreadable file
        }
      }
      if (saved) {
        document.getElementById("tmPhotoCaption").value = "";
        await renderModalPhotos(activeTreeId);
        renderTrees();
        toast(`${saved} photo${saved > 1 ? "s" : ""} saved to ${activeTreeId}!`);
      } else {
        toast("Could not save photo — try another image.");
      }
      e.target.value = "";
    };
    document.getElementById("tmPhotoInput").addEventListener("change", handlePhotoUpload);
    const camEl = document.getElementById("tmCameraInput");
    if (camEl) camEl.addEventListener("change", handlePhotoUpload);

    // Copy urgent Tamil tasks
    document.getElementById("btnCopyUrgentTamil").addEventListener("click", () => {
      const urg = state.checklist.filter((t) => !t.done && (t.priority === "urgent" || t.priority === "high"));
      const msg = "🌴 அவசர தென்னை வேலைகள்:\n\n" + urg.map((t, i) => `${i + 1}. ${t.tamil}`).join("\n\n");
      copyText(msg, "Urgent Tamil instructions copied for WhatsApp!");
    });

    // Task filter chips
    document.querySelectorAll("#taskFilterChips .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#taskFilterChips .chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        state.taskFilter = chip.dataset.filter;
        renderChecklist();
      });
    });

    // Quick ask chips & Chat form
    document.querySelectorAll("#quickAskChips .chip").forEach((chip) => {
      chip.addEventListener("click", () => submitQuestion(chip.dataset.q));
    });
    document.getElementById("chatForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("chatInput");
      submitQuestion(input.value);
      input.value = "";
    });
    document.getElementById("btnClearChat").addEventListener("click", () => {
      state.chat = defaultState().chat;
      saveState();
      renderChat();
      toast("Chat reset");
    });

    // Batch Mix & Keep Aside calculator
    ["mixActive", "mixBuffer", "mixMopKg", "mixSspKg", "mixNeemKg"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", renderBatchMixCalc);
        el.addEventListener("change", renderBatchMixCalc);
      }
    });
    const btnCopyMix = document.getElementById("btnCopyMixTamil");
    if (btnCopyMix) {
      btnCopyMix.addEventListener("click", () => {
        const d = getBatchMixData();
        copyText(buildMixTamilMessage(d), "Tamil batch mix instructions copied!");
      });
    }

    // Reverse stock fertilizer calculator
    ["stkNeem", "stkMop", "stkSsp", "stkUrea"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", renderStockCalc);
        el.addEventListener("change", renderStockCalc);
      }
    });

    // Reset market prices button
    const btnResetMp = document.getElementById("btnResetMarketPrices");
    if (btnResetMp) {
      btnResetMp.addEventListener("click", () => {
        state.marketPrices = deepClone(window.FARM_DATA.defaultMarketPrices || []);
        saveState();
        renderMarketPrices();
        toast("Market prices reset to Dec 2026 snapshot");
      });
    }

    // Calculators live change
    ["calcPalms", "calcBudgetMode", "calcMethod", "calcSspType"].forEach((id) => {
      document.getElementById(id).addEventListener("input", renderFertilizerCalc);
      document.getElementById(id).addEventListener("change", renderFertilizerCalc);
    });
    ["wSeason", "wSoil", "wMethod", "wMulch"].forEach((id) => {
      document.getElementById(id).addEventListener("change", renderWaterCalc);
    });

    // Add multi-crop zone form
    document.getElementById("addCropForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!Array.isArray(state.crops)) state.crops = deepClone(window.FARM_DATA.defaultCrops || []);
      state.crops.push({
        id: "crop-custom-" + Date.now(),
        name: document.getElementById("ncName").value.trim(),
        zone: document.getElementById("ncZone").value.trim(),
        count: document.getElementById("ncCount").value.trim(),
        status: document.getElementById("ncStatus").value,
        nextStep: document.getElementById("ncStep").value.trim(),
        note: ""
      });
      saveState();
      e.target.reset();
      renderIntegrated();
      toast("New crop added to farm!");
    });

    // Integrated simulator
    document.getElementById("icSelect").addEventListener("change", renderIntercropSim);
    document.getElementById("icPct").addEventListener("input", renderIntercropSim);

    // Learn switch
    document.querySelectorAll("#learnSwitchChips .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#learnSwitchChips .chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        const mode = chip.dataset.learn;
        document.getElementById("lessonsSection").style.display = mode === "lessons" ? "block" : "none";
        document.getElementById("pestsSection").style.display = mode === "pests" ? "block" : "none";
      });
    });

    // Expense form
    document.getElementById("expDate").value = new Date().toISOString().slice(0, 10);
    document.getElementById("expenseForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.expenses.push({
        id: "exp-" + Date.now(),
        date: document.getElementById("expDate").value,
        category: document.getElementById("expCat").value,
        item: document.getElementById("expItem").value.trim(),
        amount: Number(document.getElementById("expAmount").value) || 0,
        note: document.getElementById("expNote").value.trim()
      });
      saveState();
      e.target.reset();
      document.getElementById("expDate").value = new Date().toISOString().slice(0, 10);
      renderExpenses();
      renderToday();
      toast("Expense saved!");
    });

    // Copy Labour Sheet
    document.getElementById("btnCopyLabourMsg").addEventListener("click", () => {
      copyText(document.getElementById("labourPreview").value, "WhatsApp Tamil labour message copied!");
    });

    // Save Profile
    document.getElementById("profileForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const p = state.profile;
      p.activePalms = Math.max(1, Number(document.getElementById("pActive").value) || 160);
      p.inactivePalms = Math.max(0, Number(document.getElementById("pInactive").value) || 0);
      p.plantedDate = document.getElementById("pPlanted").value || p.plantedDate;
      p.visitDayOfMonth = Math.min(28, Math.max(1, Number(document.getElementById("pVisitDay").value) || 28));
      p.soilType = document.getElementById("pSoil").value;
      p.irrigationType = document.getElementById("pIrr").value;
      p.mulchType = document.getElementById("pMulch").value;
      p.prices.mop50 = Number(document.getElementById("pMopPrice").value) || 2200;
      p.prices.ssp50Powder = Number(document.getElementById("pSspPowder").value) || 450;
      p.prices.ssp50Granulated = Number(document.getElementById("pSspGran").value) || 750;
      p.prices.neemCakeKg = Number(document.getElementById("pNeemKg").value) || 40;
      p.prices.npk102626_50 = Number(document.getElementById("pShopNpk").value) || 2500;
      saveState();
      syncCalcInputsFromProfile();
      renderToday();
      renderFertilizerCalc();
      renderWaterCalc();
      renderExpenses();
      toast("Farm profile & MRPs updated!");
    });

    // Backup JSON
    document.getElementById("btnExportJson").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `vignesh-farm-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("Backup exported!");
    });

    document.getElementById("importJsonInput").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          if (!imported.profile) throw new Error("Invalid");
          state = imported;
          saveState();
          initRender();
          toast("Backup restored!");
        } catch (err) {
          toast("Could not read backup file.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    document.getElementById("btnResetData").addEventListener("click", () => {
      if (!confirm("Reset all checklist progress, expenses, chat, and profile edits back to default?")) return;
      state = defaultState();
      saveState();
      initRender();
      toast("Reset to default farm profile");
    });
  }

  function initRender() {
    if (!Array.isArray(state.trees) || !state.trees.length) {
      state.trees = generateDefaultTrees(state.profile.totalPlanted || 170, 17);
    }
    syncCalcInputsFromProfile();
    renderToday();
    renderTrees();
    renderChat();
    renderTriage();
    renderFertilizerCalc();
    renderWaterCalc();
    renderIntegrated();
    renderWeeds();
    renderLearn();
    renderExpenses();
    renderSettings();
  }

  // --- Client-Side Login Gate (SHA-256 hash; does NOT store plaintext password) ---
  const AUTH_KEY = "vignesh_farm_auth_ok_v1";
  const AUTH_HASH = "baf2f4a04aca189c35f3d4dca5677b8ca0e90d11e3df1fd40424071cf15b6817";

  async function sha256Hex(text) {
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode(text);
      const digest = await window.crypto.subtle.digest("SHA-256", buf);
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    return "";
  }

  function unlockAppUI() {
    const gate = document.getElementById("loginGate");
    const shell = document.getElementById("appShell");
    if (gate) gate.style.display = "none";
    if (shell) shell.style.display = "flex";
  }

  function lockAppUI() {
    localStorage.removeItem(AUTH_KEY);
    const gate = document.getElementById("loginGate");
    const shell = document.getElementById("appShell");
    if (shell) shell.style.display = "none";
    if (gate) gate.style.display = "flex";
    const err = document.getElementById("loginError");
    if (err) err.textContent = "";
    const pass = document.getElementById("loginPass");
    if (pass) pass.value = "";
  }

  function initAuthGate() {
    const form = document.getElementById("loginForm");
    const lockBtn = document.getElementById("btnLockApp");
    if (lockBtn) lockBtn.addEventListener("click", lockAppUI);

    if (localStorage.getItem(AUTH_KEY) === "1") {
      unlockAppUI();
    }

    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const u = (document.getElementById("loginUser").value || "").trim().toLowerCase();
        const p = (document.getElementById("loginPass").value || "").trim();
        const err = document.getElementById("loginError");
        if (!window.crypto || !window.crypto.subtle) {
          if (err) err.textContent = "Please open via https:// (GitHub Pages) — login hashing is disabled on local file://.";
          return;
        }
        const hash = await sha256Hex(`${u}:${p}`);
        if (hash === AUTH_HASH) {
          localStorage.setItem(AUTH_KEY, "1");
          if (err) err.textContent = "";
          unlockAppUI();
        } else {
          if (err) err.textContent = "Invalid username or password.";
        }
      });
    }
  }

  // Register Service Worker only on http/https (avoid file:// console errors)
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  initAuthGate();
  bindEvents();
  initRender();
  fetchWeather(false);
})();
