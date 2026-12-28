// Thennai Guru — Intelligent Farm Teacher Engine & Agronomy Calculators
// Dynamically adapts recommendations to palm age, count, season, soil, and budget mode

window.FarmAdvisor = {
  getPalmAgeInfo(profile) {
    const planted = new Date(profile.plantedDate || "2024-07-15");
    const now = new Date();
    const monthsInField = Math.max(
      1,
      (now.getFullYear() - planted.getFullYear()) * 12 + (now.getMonth() - planted.getMonth())
    );
    const totalAgeMonths = monthsInField + (parseInt(profile.saplingAgeMonthsAtPlanting, 10) || 6);
    const yearsInField = monthsInField / 12;
    const totalAgeYears = totalAgeMonths / 12;

    // TNAU young palm split multiplier of full adult dose (Urea 1.3kg, SSP 2kg, MOP 2kg per yr)
    let tnauFraction = 0.25;
    let stageLabel = "Establishment (Year 1–2)";
    if (yearsInField >= 4) {
      tnauFraction = 1.0;
      stageLabel = "Full Bearing Adult (Year 5+)";
    } else if (yearsInField >= 3) {
      tnauFraction = 0.75;
      stageLabel = "Early Bearing / Flowering (Year 4)";
    } else if (yearsInField >= 2) {
      tnauFraction = 0.5;
      stageLabel = "Pre-Bearing Transition (Year 3)";
    } else if (yearsInField >= 1) {
      tnauFraction = 0.25;
      stageLabel = "Young Sapling (Year 2)";
    } else {
      tnauFraction = 0.15;
      stageLabel = "Newly Planted (Year 1)";
    }

    return {
      monthsInField,
      totalAgeMonths,
      yearsInField: yearsInField.toFixed(1),
      totalAgeYears: totalAgeYears.toFixed(1),
      tnauFraction,
      stageLabel,
      bearingWindow: "2.5–3.5 yrs in field (Siranjeevi hybrid, faster with strong K + steady water)"
    };
  },

  // Fertilizer Calculator (Per Split — 2 splits/year: Jun–Jul & Dec–Jan)
  calculateFertilizer(profile, opts = {}) {
    const active = Math.max(1, parseInt(opts.activePalms ?? profile.activePalms, 10) || 160);
    const age = this.getPalmAgeInfo(profile);
    const fraction = opts.tnauFraction ?? age.tnauFraction;
    const method = opts.method || "basin"; // basin | drip (drip uses 75% dose per TNAU)
    const budgetMode = opts.budgetMode || profile.budgetMode || "budget"; // budget | balanced | full
    const prices = profile.prices || window.FARM_DATA.defaultProfile.prices;
    const sspBagPrice = prices.sspType === "granulated" ? prices.ssp50Granulated : prices.ssp50Powder;

    // Adult annual TNAU baseline (g/palm/year)
    const adultAnnual = { urea: 1300, ssp: 2000, mop: 2000, fym: 50000 };
    const dripFactor = method === "drip" ? 0.75 : 1.0;

    // Half-yearly split (g/palm per split)
    let splitFactor = 0.5;
    if (budgetMode === "budget") splitFactor = 0.3; // Smart 1-bag fit (~300 g/palm × 160 = 48 kg MOP/SSP, ~195 g Urea)
    if (budgetMode === "balanced") splitFactor = 0.42;
    if (budgetMode === "full") splitFactor = 0.5;

    const perPalm = {
      mopG: Math.round(adultAnnual.mop * fraction * dripFactor * splitFactor),
      sspG: Math.round(adultAnnual.ssp * fraction * dripFactor * splitFactor),
      ureaG: Math.round(adultAnnual.urea * fraction * dripFactor * splitFactor),
      neemCakeG: budgetMode === "budget" ? 500 : budgetMode === "balanced" ? 500 : 750,
      fymKg: Math.round((adultAnnual.fym * fraction * 0.5) / 1000)
    };

    const totalKg = {
      mop: Math.ceil((perPalm.mopG * active) / 1000),
      ssp: Math.ceil((perPalm.sspG * active) / 1000),
      urea: Math.ceil((perPalm.ureaG * active) / 1000),
      neemCake: Math.ceil((perPalm.neemCakeG * active) / 1000)
    };

    const bags = {
      mop50: Math.max(1, Math.ceil(totalKg.mop / 50)),
      ssp50: Math.max(1, Math.ceil(totalKg.ssp / 50)),
      urea45: Math.max(1, Math.ceil(totalKg.urea / 45))
    };

    // Actual purchase cost vs prorated cost for exact dose used
    const exactCost = {
      mop: (totalKg.mop / 50) * prices.mop50,
      ssp: (totalKg.ssp / 50) * sspBagPrice,
      urea: (totalKg.urea / 45) * 266.5, // legal cap
      neemCake: totalKg.neemCake * prices.neemCakeKg
    };
    const exactTotal = exactCost.mop + exactCost.ssp + exactCost.urea + exactCost.neemCake;
    const bagPurchaseChem = bags.mop50 * prices.mop50 + bags.ssp50 * sspBagPrice + bags.urea45 * 266.5;

    // 10:26:26 comparison to match exact K2O from MOP
    const k2oNeededKg = totalKg.mop * 0.6;
    const npk102626Kg = k2oNeededKg / 0.26;
    const npkShopCost = (npk102626Kg / 50) * prices.npk102626_50;
    const npkFairCost = (npk102626Kg / 50) * prices.npkFairMrp;

    const leftoverKg = {
      mop: bags.mop50 * 50 - totalKg.mop,
      ssp: bags.ssp50 * 50 - totalKg.ssp,
      urea: bags.urea45 * 45 - totalKg.urea
    };

    return {
      active,
      fraction,
      stageLabel: age.stageLabel,
      method,
      budgetMode,
      perPalm,
      totalKg,
      bags,
      leftoverKg,
      sspBagPrice,
      exactCost,
      exactTotal: Math.round(exactTotal),
      bagPurchaseChem: Math.round(bagPurchaseChem),
      chemCostPerPalm: Math.round(bagPurchaseChem / active),
      k2oNeededKg: k2oNeededKg.toFixed(1),
      npk102626Kg: Math.ceil(npk102626Kg),
      npkShopCost: Math.round(npkShopCost),
      npkFairCost: Math.round(npkFairCost),
      savingsVsShopNpk: Math.round(npkShopCost - (bags.mop50 * prices.mop50 + bags.ssp50 * sspBagPrice))
    };
  },

  // Reverse Calculator: "Given the exact kg of fertilizer I HAVE on hand → grams/palm + safety check"
  calculateFromStock(stock, activePalms, profile) {
    const active = Math.max(1, parseInt(activePalms, 10) || 160);
    const refFull = this.calculateFertilizer(profile, { activePalms: active, budgetMode: "full", method: "basin" });
    const refBudget = this.calculateFertilizer(profile, { activePalms: active, budgetMode: "budget", method: "basin" });

    const items = [
      { key: "neemCake", label: "Neem Cake", kg: Math.max(0, Number(stock.neemCake) || 0), recBudgetG: refBudget.perPalm.neemCakeG, recFullG: refFull.perPalm.neemCakeG, note: "Apply in basin ring 1–1.5 ft from trunk (never dry against collar)." },
      { key: "mop", label: "MOP (Potash 60% K₂O)", kg: Math.max(0, Number(stock.mop) || 0), recBudgetG: refBudget.perPalm.mopG, recFullG: refFull.perPalm.mopG, note: "Key for flowering, water balance & kernel weight." },
      { key: "ssp", label: "SSP (16% P₂O₅ + Ca + S)", kg: Math.max(0, Number(stock.ssp) || 0), recBudgetG: refBudget.perPalm.sspG, recFullG: refFull.perPalm.sspG, note: "Builds roots & replaces Ca/S pulled by groundnut." },
      { key: "urea", label: "Urea (46% N)", kg: Math.max(0, Number(stock.urea) || 0), recBudgetG: refBudget.perPalm.ureaG, recFullG: refFull.perPalm.ureaG, note: "Split in 2 halves if ≥200 g/palm to prevent leaching!" }
    ];

    return items.map((it) => {
      const gPerPalm = Math.round((it.kg * 1000) / active);
      const pctOfBudget = it.recBudgetG ? Math.round((gPerPalm / it.recBudgetG) * 100) : 0;
      const pctOfFull = it.recFullG ? Math.round((gPerPalm / it.recFullG) * 100) : 0;
      let status = "ideal";
      let statusLabel = "Good Fit";
      let advice = it.note;

      if (it.kg === 0) {
        status = "missing";
        statusLabel = "Not in Stock";
        advice = it.key === "urea"
          ? `Buy 1 bag (45 kg) at PACCS cooperative for ₹266.50 legal MRP (gives ${Math.round(45000 / active)} g/palm).`
          : `Recommended budget target: ${it.recBudgetG} g/palm (${Math.ceil((it.recBudgetG * active) / 1000)} kg total).`;
      } else if (gPerPalm > it.recFullG * 1.15) {
        status = "high";
        statusLabel = "Above Split — Save Leftover!";
        const keepKg = ((it.kg * 1000 - it.recFullG * active) / 1000).toFixed(1);
        advice = `Do NOT dump all ${it.kg} kg at once on young palms. Apply **${it.recFullG} g/palm** now and store **~${keepKg} kg** dry for the next split (Jun–Jul)!`;
      } else if (gPerPalm < it.recBudgetG * 0.7) {
        status = "low";
        statusLabel = "Light Dose";
        const shortKg = Math.ceil((it.recBudgetG * active - it.kg * 1000) / 1000);
        advice = `Safe to apply ${gPerPalm} g/palm now; consider adding ~${shortKg} kg later to hit the budget floor (${it.recBudgetG} g/palm).`;
      }

      return { ...it, gPerPalm, pctOfBudget, pctOfFull, status, statusLabel, advice };
    });
  },

  // Watering & Mulching Advisor
  calculateWatering(profile, opts = {}) {
    const active = Math.max(1, parseInt(profile.activePalms, 10) || 160);
    const season = opts.season || this.getCurrentSeasonKey();
    const soil = opts.soilType || profile.soilType || "sandy_loam";
    const method = opts.irrigationType || profile.irrigationType || "basin";
    const mulch = opts.mulchType || profile.mulchType || "none";
    const age = this.getPalmAgeInfo(profile);

    // Base daily water per palm (litres/day) for ~2.5–3 yr palm (scales up to 60–80L for adult summer)
    const sizeScale = age.yearsInField >= 4 ? 1.0 : age.yearsInField >= 2 ? 0.6 : 0.4;
    const seasonBaseAdult = {
      winter: 38,       // Dec–Jan
      early_summer: 52, // Feb
      peak_summer: 72,  // Mar–May
      sw_monsoon: 20,   // Jun–Aug (supplement only if dry gap)
      ne_monsoon: 10    // Sep–Nov (usually rain-fed; watch drainage!)
    };

    const mulchSaving = { none: 0, dry_leaves: 0.22, coir_pith: 0.35 };
    const methodEfficiency = { basin: 1.15, ring_trench: 1.0, drip: 0.72 }; // Drip uses ~30–35% less!
    const soilIntervalDays = {
      sandy_loam: { peak_summer: 3, early_summer: 4, winter: 5, sw_monsoon: 7, ne_monsoon: 10 },
      red_loam: { peak_summer: 4, early_summer: 5, winter: 6, sw_monsoon: 8, ne_monsoon: 12 },
      clay_loam: { peak_summer: 5, early_summer: 6, winter: 8, sw_monsoon: 10, ne_monsoon: 14 }
    };

    const baseDaily = seasonBaseAdult[season] * sizeScale;
    const savedFraction = mulchSaving[mulch] || 0;
    const dailyPerPalm = Math.max(
      season === "ne_monsoon" ? 0 : 8,
      Math.round(baseDaily * methodEfficiency[method] * (1 - savedFraction))
    );

    const intervalDays = method === "drip" ? 1 : (soilIntervalDays[soil][season] || 4);
    const litresPerCyclePerPalm = dailyPerPalm * intervalDays;
    const totalFarmLitresPerCycle = litresPerCyclePerPalm * active;
    const totalDailyFarmLitres = dailyPerPalm * active;

    // Assume 4 emitters × 4 LPH = 16 LPH per palm on drip
    const dripHoursPerDay = method === "drip" ? (dailyPerPalm / 16).toFixed(1) : null;

    let warning = "";
    if (season === "ne_monsoon") {
      warning = "Heavy NE monsoon risk: STOP irrigation during rain and check drainage trenches — standing water touching young collars causes bole & bud rot.";
    } else if (season === "peak_summer" && mulch === "none") {
      warning = "No mulch in peak summer = up to 35% wasted evaporation + high termite risk! Even free dried coconut leaves (6 in. clear of trunk) cool the basin immediately.";
    } else if (soil === "sandy_loam" && method === "basin" && intervalDays > 4) {
      warning = "Sandy loam drains fast — keep basin cycles tight so soil never cracks.";
    } else {
      warning = "Always verify moisture 4 inches down inside the basin before pumping — cool & slightly crumbly means healthy.";
    }

    return {
      season,
      soil,
      method,
      mulch,
      dailyPerPalm,
      intervalDays,
      litresPerCyclePerPalm,
      totalFarmLitresPerCycle,
      totalDailyFarmLitres,
      dripHoursPerDay,
      waterSavedPct: Math.round(savedFraction * 100 + (method === "drip" ? 28 : 0)),
      warning
    };
  },

  getCurrentSeasonKey() {
    const m = new Date().getMonth();
    if (m === 11 || m === 0) return "winter";
    if (m === 1) return "early_summer";
    if (m >= 2 && m <= 4) return "peak_summer";
    if (m >= 5 && m <= 7) return "sw_monsoon";
    return "ne_monsoon";
  },

  // Interactive Symptom Triage Wizard
  triageOptions: [
    {
      zone: "Base / Soil Collar",
      symptoms: [
        { label: "Mud tubes/sheets climbing trunk base", pestId: "pest-termite", urgency: "URGENT", note: "Classic active termite attack. Undo piled mud first, destroy nearby mounds, drench Chlorpyrifos 20 EC (2.5–3 ml/L)." },
        { label: "Dark sunken wet patch / foul smell at soil line", pestId: "pest-bolerot", urgency: "HIGH", note: "Possible Bole/Collar Rot from damp mud or waterlogging. Expose collar to air & swab Copper Oxychloride (3 g/L)." },
        { label: "Half to 1 ft mud piled up by labourers", pestId: "pest-termite", urgency: "URGENT", note: "Pull soil gently outward immediately! Leave collar visible and slope soil away from the stem." }
      ]
    },
    {
      zone: "Central Spear / Inner Crown",
      symptoms: [
        { label: "V-shaped / triangular cuts on opened leaves", pestId: "pest-rhino", urgency: "HIGH", note: "Rhinoceros beetle! Check hole with GI hook, then fill top 3 inner axils with 3–4 naphthalene balls + fine dry sand." },
        { label: "Central spear dries up & pulls out easily (bad smell)", pestId: "pest-bolerot", urgency: "CRITICAL", note: "Bud Rot! Remove dead tissue if salvageable & treat with Copper Oxychloride / Bordeaux paste; if heart is gone, tag for replacement." },
        { label: "Tiny crinkled, hooked, or fused new leaflets", pestId: "def-nutrients", urgency: "MEDIUM", note: "Classic Boron deficiency! Apply Borax @ 50 g/palm once a year (don't overdose!)." }
      ]
    },
    {
      zone: "Trunk & Mid-Stem",
      symptoms: [
        { label: "Small holes oozing thick reddish-brown sticky liquid", pestId: "pest-rpw", urgency: "CRITICAL", note: "WARNING: Possible Red Palm Weevil! Do NOT ignore — contact Aranthangi / Pudukkottai Agri Officer immediately and prevent trunk wounds." },
        { label: "Tool cut or cracked bark at base", pestId: "pest-rpw", urgency: "HIGH", note: "Fresh wounds invite Red Palm Weevil! Seal wound with neem paste/Bordeaux paste/coal tar immediately and warn labour." }
      ]
    },
    {
      zone: "Older Outer Fronds",
      symptoms: [
        { label: "Orange/yellow spotting & dry scorched brown leaf tips", pestId: "def-nutrients", urgency: "HIGH", note: "Potash (K) deficiency! Prioritize MOP split application (and check watering consistency)." },
        { label: "Bright yellow band on old leaves with green V at base", pestId: "def-nutrients", urgency: "MEDIUM", note: "Magnesium deficiency! Cheap Magnesium Sulphate (Epsom salt) fixes this — confirm with photo first." },
        { label: "White waxy spirals under leaves + sticky black soot", pestId: "pest-whitefly", urgency: "MEDIUM", note: "Rugose Spiralling Whitefly! Spray plain water jet + hang yellow sticky traps. AVOID hard chemical insecticides!" }
      ]
    }
  ],

  // Intelligent Natural-Language Farm Teacher Chat Engine
  askTeacher(question, state) {
    const q = (question || "").toLowerCase().trim();
    const p = state.profile;
    const active = p.activePalms || 160;
    const age = this.getPalmAgeInfo(p);
    const fert = this.calculateFertilizer(p);
    const water = this.calculateWatering(p);
    const seasonPlan = window.FARM_DATA.seasonalPlan[new Date().getMonth()];

    if (!q) {
      return {
        title: "Ask me anything about your 2-acre Siranjeevi farm",
        answer: "Try asking about potash, termites, mud collar, rhinoceros beetle, Urea ₹500 overcharge, watering, weed control, intercropping, yellow leaves, or your next monthly visit plan.",
        why: "",
        steps: [],
        budget: "",
        avoid: "",
        tamil: ""
      };
    }

    // 1. Potash / MOP importance
    if (/(potash|potassium|\bmop\b|why.*\bk\b|k2o|murate|muriate)/.test(q)) {
      return {
        title: "Why Potash (MOP) Is the #1 Nutrient for Coconut",
        answer: `For your ${active} Siranjeevi palms (${age.yearsInField} yrs in field — entering pre-bearing transition), **Potash (K) is literally the engine of coconut health, flowering, and yield.**`,
        why: "• **Water & Drought Control:** Potash opens/closes leaf pores (stomata). In Aranthangi's hot Mar–May summers, K-rich palms lose far less water and suffer less termite stress.\n• **Flowering & Nut Retention:** Drives flower spathe formation and prevents tiny button shedding.\n• **Heavier Nuts & Thick Kernel:** Every harvested coconut exports huge Potassium out of the soil.\n• **Disease & Wind Armour:** Thickens cell walls against leaf spot, cracks, and delta cyclone winds.",
        steps: [
          `Apply **${fert.perPalm.mopG} g MOP/palm** in this split (${fert.totalKg.mop} kg total for ${active} palms).`,
          "Spread in a circular ring 1–1.5 ft from the cleaned trunk (never touching the collar!).",
          "Water immediately so roots absorb it instead of leaving salt on dry soil.",
          "Later, bury dry coconut husks concave-side up between rows — free slow-release Potassium!"
        ],
        budget: `At ₹${p.prices.mop50}/bag, **1 bag of MOP (30 kg pure K₂O)** beats 10:26:26 hands down — you'd need **${fert.npk102626Kg} kg (~₹${fert.npkShopCost})** of 10:26:26 at your shop's ₹${p.prices.npk102626_50} price to match the same potash!`,
        avoid: "Don't substitute MOP with high-P complex NPK (10:26:26) just because a shop pushes it, and never apply MOP onto dry bone-cracked soil.",
        tamil: "மரத்தடியிலிருந்து 1–1.5 அடி தள்ளி ஈரமான பாத்தியில் MOP உரத்தைத் தூவி லேசாக மண்ணில் கிளறி உடனே தண்ணீர் விடவும்."
      };
    }

    // 2. Urea / 10:26:26 / Fertilizer shop pricing / SSP
    if (/(10[:\s-]*26|urea|overcharg|price|shop|cost|\bssp\b|npk|fertilizer|fertiliser|bag|mrp)/.test(q)) {
      return {
        title: "Smart Fertilizer Buying & Shop Price Check",
        answer: `**Do NOT pay ₹500 for 45 kg Urea** — India's legal pan-India MRP for Neem-Coated Urea is fixed at **₹266.50**! Meanwhile, imported MOP in Tamil Nadu legitimately lists up to **₹2,200** (check printed MRP on the bag), and SSP ranges **₹400–₹750** (plain powder is cheaper than granulated).`,
        why: `Your 2024 maize crop pulled heavy Nitrogen (Urea needed!), and 2025 groundnut pulled Calcium & Sulphur (SSP supplies both!). Plain MOP + SSP + Urea delivers **the exact nutrients coconut wants** for far less money than 10:26:26.`,
        steps: [
          `Buy **${fert.bags.mop50} bag(s) MOP (50 kg)** — check printed MRP (~₹1,750–₹2,200 depending on brand).`,
          `Buy **${fert.bags.ssp50} bag(s) plain powder SSP (50 kg)** — cheaper than ₹750 granulated.`,
          `Buy **${fert.bags.urea45} bag(s) Urea (45 kg)** strictly at **PACCS cooperative society** at **₹266.50** with PoS bill.`,
          `Current ${fert.budgetMode} split for ${active} palms: **${fert.perPalm.mopG} g MOP + ${fert.perPalm.sspG} g SSP + ${fert.perPalm.ureaG} g Urea + ${fert.perPalm.neemCakeG} g Neem cake** per palm.`
        ],
        budget: `Buying smart saves ~**₹${fert.savingsVsShopNpk}** vs. matching the same potash with overpriced 10:26:26 (and you keep leftover kg in airtight bags for next cycle!).`,
        avoid: "Don't mix Urea + SSP wet in a bucket before applying (causes clumping & gas loss), and never let fertilizer sit dry touching the palm trunk.",
        tamil: "கூட்டுறவு சங்கத்தில் (PACCS) யூரியா ₹266.50 பில்லுடன் வாங்கவும். தனியார் கடையில் யூரியாவிற்கு ₹500 கொடுக்க வேண்டாம்."
      };
    }

    // 3. Termites & mud collar
    if (/(termite|mud|collar|base|white ant|karayan|கரையான்|mound)/.test(q)) {
      return {
        title: "Stop Termites & Fix the Piled Mud Immediately",
        answer: "**Step 1 is clearing the ½–1 ft mud your labourers piled up.** No chemical works well while a damp mud blanket sits against the palm base.",
        why: "Termites hate sunlight and moving air. A wet mud heap keeps the collar dark, soft, and humid — inviting both **termites** and **collar/bole rot**, while hiding damage until the palm collapses.",
        steps: [
          "Have labour carefully pull soil outward (hands/blunt tool near trunk — ZERO spade cuts on the bole!).",
          "Break & destroy every termite mound in or along the border of your 2 acres.",
          "Drench actively attacked + adjacent palms with **Chlorpyrifos 20 EC @ 2.5–3 ml/L water** (2–3 L/palm in cleaned basin). Wear gloves & mask.",
          "Repeat once after 20–25 days ONLY if fresh mud tubes reappear.",
          "Keep steady moisture — drought-stressed young palms attract termites twice as fast!"
        ],
        budget: "1 L Chlorpyrifos (~₹420) treats dozens of affected palms. Mix your already-bought neem cake into the soil (not dry against the trunk) as ongoing organic deterrence.",
        avoid: "Never dump dry neem cake directly touching the stem base and never cut live green leaves just to 'clean up.'",
        tamil: "மரத்தடியில் அணைத்துள்ள மண்ணை மெதுவாக வெளிப்புறம் தள்ளி கழுத்துப்பகுதியைத் திறக்கவும். கரையான் புற்றுகளை உடைத்து குளோர்பைரிபாஸ் (2.5–3 மி.லி/லி) ஊற்றவும்."
      };
    }

    // 4. Rhinoceros beetle / red palm weevil / insects
    if (/(rhino|beetle|vandu|வண்டு|weevil|naphthalene|hole|spear|crown|triangular|v-cut)/.test(q)) {
      return {
        title: "Rhinoceros Beetle Control (Built for Monthly Visits)",
        answer: "Since you visit from Bangalore once a month, use **long-lasting prophylactic inner-axil filling** — it protects your Siranjeevi spear for **45–60 days** automatically.",
        why: "Adult beetles bore into the tender unopened central leaf (causing V-shaped cuts). Worse: fresh beetle holes invite the deadly **Red Palm Weevil** to lay eggs inside the trunk!",
        steps: [
          "Use a thin GI iron hook to pull out & kill any beetle currently inside bore holes.",
          "Put **3–4 naphthalene balls (~10–12 g)** into the **top 3 innermost leaf axils** around the central spear, covered with **fine dry sand** (stops fast evaporation).",
          "Repeat every **45–60 days** (already scheduled in the Calendar Export!).",
          "Inspect nearby FYM/manure pits & rotting logs — apply **Metarhizium anisopliae** fungus to kill beetle grubs at the source."
        ],
        budget: "Already have neem cake? Mix **neem cake powder + fine sand (1:1)** and put **150–200 g** per palm into the inner axils (works nicely, especially during rainy transitions). Optional: 1–2 Rhinolure pheromone traps for 2 acres.",
        avoid: "Never allow mamooty/blade cuts on the soft trunk, and if you ever see **reddish sticky ooze + chewed fibre on trunk**, call an agri officer immediately (Red Palm Weevil alert!).",
        tamil: "குருத்தைச் சுற்றி 3 உள் ஓலை மடிப்பில் வண்டு இருந்தால் கம்பியால் எடுத்துவிட்டு, 3–4 அந்துருண்டை + உலர்ந்த மணல் வைத்து மூடவும்."
      };
    }

    // 5. Watering / irrigation / summer / mulch
    if (/(water|irrigat|drip|summer|dry|drought|mulch|moisture|coir)/.test(q)) {
      return {
        title: `Watering & Mulch Plan — ${seasonPlan.name} (${seasonPlan.season})`,
        answer: `Right now (${p.soilType.replace("_", " ")} + ${p.irrigationType.replace("_", " ")} + ${p.mulchType.replace("_", " ")} mulch), aim for **~${water.dailyPerPalm} L/palm/day** → **${water.litresPerCyclePerPalm} L/palm every ${water.intervalDays} day(s)** (**${water.totalFarmLitresPerCycle.toLocaleString("en-IN")} L total per cycle** for ${active} palms).`,
        why: "Irregular watering in young Siranjeevi palms slows flowering by 6–12 months, weakens roots, causes button drop later, and sharply triggers termite outbreaks.",
        steps: [
          water.method === "drip"
            ? `Run drip about **${water.dripHoursPerDay} hrs/day** (assuming 4×4 LPH emitters per palm). Check clogged emitters every monthly visit!`
            : `Fill circular basin (~1–1.5 m radius) gently so water sinks deep — never let water stagnate directly touching the trunk collar.`,
          "Verify moisture with the **4-inch finger test** inside the basin before pumping.",
          "Lay a 3-inch **mulch layer** (dry coconut leaves, husks, or coir pith) — always keeping **6 inches clear around the trunk!**"
        ],
        budget: "Using your own fallen dry leaves costs **₹0** and saves **~22%** water! Bulk coir pith saves **~35%** AND suppresses basin weeds for a full year.",
        avoid: water.warning,
        tamil: "மரத்தடியிலிருந்து 6 அங்குலம் தள்ளி வட்டப்பாத்தியில் காய்ந்த ஓலை/காயர் பித் மூடாக்கு போடவும். 4 அங்குல ஆழத்தில் ஈரம் இருக்கிறதா என்று பார்க்கவும்."
      };
    }

    // 5b. PKM-1 Moringa / Drumstick (Multi-crop support!)
    if (/(moringa|pkm|drumstick|murungai|முருங்கை|north[\s-]*east)/.test(q)) {
      return {
        title: "PKM-1 Moringa Between Coconut Palms (North-East Row Plan)",
        answer: "**Smart, low-risk choice!** At **25×25 ft spacing**, you have plenty of sunlight in the **north-east row** to test **1–2 PKM-1 Moringa plants per gap** right in the midpoint between two coconut palms — with **8–10 ft clearance from each coconut trunk**.",
        why: "PKM-1 (TNAU Periyakulam variety) is a fast, bush-type drumstick that starts flowering in **5–6 months** and harvests in **7–8 months**. It needs very little water, tolerates Aranthangi heat, and adds a small steady income + windbreak — **without** locking up ₹50k–₹90k upfront like maize or groundnut.",
        steps: [
          "**Buy certified PKM-1 seed** (TNAU / KVK / trusted nursery — ~₹300–₹600 packet covers the whole row!). Avoid random loose seeds.",
          "**Exact gap spacing:** Place the pit dead-center between 2 coconut palms (8–10 ft away from both coconut basins so roots & drip water stay balanced).",
          "**Pit prep:** Dig **1.5×1.5×1.5 ft** pit; mix topsoil + **2–3 kg well-rotted FYM + 100 g neem cake + 50 g SSP**. Sow 2 seeds/pit (1 inch deep), then thin to **1 strong seedling** after 20 days.",
          "**Pinch the tip at ~3 ft (75–90 cm) height!** Forces low side branches so anyone can pick pods from the ground (keeps crown at 5–7 ft, never shading your Siranjeevi palms!).",
          "**Plan pod picking:** Starting month 7–8, pods must be picked every **10–15 days** before they turn woody — assign a local family member or buyer in advance."
        ],
        budget: "Keep it a **disciplined ~₹1,500–₹2,500 pilot** along ONLY the NE row first! Once harvest & local sales work smoothly for 1 season, expand gradually to other borders.",
        avoid: "Do NOT overcrowd 4–5 moringa plants in one 25 ft gap, do NOT spray **Monocrotophos** for caterpillars/pod flies (use **neem oil / NSKE 5%** and pruning instead — safe for family & future bees!), and avoid heavy stagnation during NE monsoon rains (moringa hates waterlogged roots!).",
        tamil: "வடகிழக்கு வரிசையில் இரண்டு தென்னை மரங்களுக்கு நடுவில் (ஒவ்வொரு தென்னையிலிருந்தும் 8–10 அடி தள்ளி) 1.5 அடி குழி எடுத்து, தொழு உரம் + 100 கி வேப்பம்புண்ணாக்கு + 50 கி SSP இட்டு PKM-1 முருங்கை விதைக்கவும். 3 அடி வளர்ந்ததும் நுனியை கிள்ளி விடவும்."
      };
    }

    // 5c. Peacock / Bird Deterrence (Legal, Humane, Crop-Smart!)
    if (/(peacock|mayil|மயில்|bird|crow|parrot|pigeon|paravai|பறவை|scarecrow)/.test(q)) {
      return {
        title: "Peacock & Bird Control (5–8 Peacocks — 100% Legal & Humane)",
        answer: "**Important legal note first:** Peacocks (*மயில்*) are **Schedule I protected** under India's Wildlife Protection Act, 1972 — **never harm, trap, or poison them** (severe penalty!). Since they visit whenever the farm is quiet, use **visual movement + seedling guards + smart crop choice**.",
        why: "5–8 peacocks can wipe out newly sown **groundnut, maize, black gram/green gram sprouts, and tender PKM-1 moringa shoots** in just 2–3 quiet mornings. Good news: they **do NOT damage established 2.5–3 yr coconut palms!**",
        steps: [
          "**Reflective bird tape / old CDs:** String shiny holographic ribbon (or old CDs) **3–4 ft above ground** diagonally across open corridors — flashes in sunlight & buzzes slightly in Thanjavur wind (costs ~₹300–₹500).",
          "**Moveable scarecrow + saree strips:** Hang 2–3 bright fluttering saree/plastic strips on poles and ask your worker to **shift their spot every 10–15 days** (peacocks get used to anything that never moves!).",
          "**Guard your NE-row PKM-1 Moringa seedlings:** Wrap a simple **1.5–2 ft chicken-mesh / dry thorn / green shade-net ring** around each young seedling until it reaches **~3 ft tall**.",
          "**Smart crop selection:** If you don't want daily guarding, favour **peacock-resistant crops** — **Turmeric, Ginger, Banana, Fodder grass, Sesame (less preferred once grown), Jackfruit, and Mahogany** — and avoid broadcasting bare pulses/groundnut without bird tape during the first 25 days!"
        ],
        budget: "**₹300–₹800 total** for reflective bird ribbon + temporary seedling guards + moving cloth strips beats losing ₹5,000+ of pulse seeds or moringa seedlings.",
        avoid: "NEVER use poison bait, traps, air guns, or firecrackers near overhead power lines/dry fronds — illegal and dangerous! Also don't rely on one static scarecrow left in the same spot for months.",
        tamil: "மயில் பாதுகாக்கப்பட்ட பறவை — எந்தத் தீங்கும் செய்யக் கூடாது! காற்றில் அசையும் பளபளக்கும் ரிப்பன், பழைய CD மற்றும் வண்ணத் துணிகளைக் கட்டி 10–15 நாட்களுக்கு ஒருமுறை இடம் மாற்றவும். இளம் முருங்கை கன்றுகளுக்கு வலை/முள் பாதுகாப்பு வைக்கவும்."
      };
    }

    // 6. Integrated farming / intercrop / extra income
    if (/(intercrop|integrat|income|money|profit|banana|turmeric|pulse|black gram|cowpea|honey|bee|goat|chicken|moringa|fodder|earn)/.test(q)) {
      return {
        title: "Best Integrated Farming & Income Options (25×25 ft Spacing!)",
        answer: "You actually got **lucky with 25×25 ft spacing** (wider than typical 18×18 ft Siranjeevi layouts)! Between Years 2.5–5 you have wide sunlit corridors to generate cash flow while improving soil — **provided you pick remote-friendly crops!**",
        why: "As an IT engineer visiting monthly, daily-harvest crops (tomato, brinjal, greens) cause headaches and losses when labour skips a day. Pick **low-maintenance, single/infrequent harvest, soil-building** options.",
        steps: [
          "**Start Safe (Next Monsoon): Black Gram / Green Gram / Cowpea** — ~3 months, fixes free Nitrogen, chokes weeds, low risk (~₹10k–₹22k net/acre).",
          "**Zero-Risk Bonus: Sunnhemp Green Manure** inside basins — ~₹1,200/acre seed, cuts urea & weeding bills massively.",
          "**Medium Cash (once drip/water is solid): Banana** (25–30% of rows first, 6–7 ft away from coconut trunks) or **Turmeric** (gets even better as shade grows!).",
          "**Fence-Line Income:** PKM-1 Drumstick (Moringa) strictly on outer border.",
          "**Year 3.5+ Passive Winner:** **5–10 Honeybee boxes** (zero land used + boosts coconut pollination by 10–15%!)."
        ],
        budget: "Test any new intercrop on **just 25% of your plot first** to verify water + labour + local buyer before scaling.",
        avoid: "NEVER starve coconut palms by intercropping heavy feeders (like banana or maize again!) without feeding the intercrop separately!",
        tamil: "தென்னை பாத்தியிலிருந்து 6 அடி தள்ளி மட்டுமே ஊடுபயிர் இடவும். உளுந்து/பாசிப்பயறு அல்லது சணப்பை மண் வளத்தை கூட்டி களைகளைக் கட்டுப்படுத்தும்."
      };
    }

    // 7. Weed control
    if (/(weed|grass|glyphosate|herbicide|spray|brush cutter|plough|clean)/.test(q)) {
      return {
        title: "Smart, Budget-Friendly Weed Control (Without Hurting Young Palms)",
        answer: "**Best combo for a monthly-visit farmer:** Manual clean **4–5 ft ring around each palm** + thick mulch inside + **brush cutter (or Sunnhemp cover crop)** between rows.",
        why: "Bare soil scorches under Thanjavur sun, cracks, and grows tougher weeds faster. Letting chopped grass lie flat between rows creates **free organic mulch** that holds rainwater!",
        steps: [
          "Keep ONLY the active circular basin weed-free by hand/mulch (don't waste money making the whole 2 acres look like a bare stadium!).",
          "Run a rented brush cutter down the middle strip every 6–8 weeks during rainy months — stay **at least 3 ft clear of every trunk**.",
          "Broadcast Sunnhemp or Cowpea before monsoons to choke weeds naturally."
        ],
        budget: "Brush cutter rent + fuel (~₹1,200–₹2,000 per 2 acres) + free dry-leaf mulching beats repeated full manual weeding (₹4,000+) every time.",
        avoid: "**AVOID Glyphosate / Paraquat near young Siranjeevi palms!** Drift burns green fronds, damages shallow roots, kills earthworms, and ruins future beekeeping/organic value.",
        tamil: "மரத்தைச் சுற்றி 4 அடி வட்டப்பாத்தியை மட்டும் கையால் சுத்தம் செய்து மூடாக்கு போடவும். வரிசைக்கு நடுவில் புல் வெட்டும் இயந்திரத்தை (trunk-இலிருந்து 3 அடி தள்ளி) பயன்படுத்தவும். களைக்கொல்லி தெளிக்க வேண்டாம்."
      };
    }

    // 8. Yellow leaves / deficiencies / inactive 10 palms / whitefly
    if (/(yellow|weak|dead|inactive|10 palm|whitefly|boron|magnesium|deficienc|leaf|frond|brown|rot)/.test(q)) {
      return {
        title: "Reading Leaf Signals & Checking the ~10 Weak Palms",
        answer: "Leaves tell you **exact hunger or sickness** before you spend a rupee: **Old lower leaves** show N/K/Mg hunger; **brand-new central spear** shows Boron or rot/beetle damage.",
        why: "Not every yellow palm needs 'more fertilizer'! Often it's packed mud/collar rot, termites eating roots, dry soil, or wrong nutrient (e.g. Magnesium instead of Urea).",
        steps: [
          "**Check the 10 weak palms:** Gently tug the central spear. If it pulls out with a foul smell → dead/bud rot (tag for removal + solarize pit). If firm & green → rescue with mud removal + termite drench.",
          "**Scorched orange/brown old tips:** Potash (MOP) deficiency.",
          "**Uniform pale yellow old leaves:** Nitrogen (Urea/neem cake) deficiency.",
          "**Bright yellow bands + green V at base:** Magnesium deficiency (Epsom salt ₹25–35/kg fixes it).",
          "**Crinkled/hooked NEW spear:** Boron deficiency (Borax 50 g/palm once a year).",
          "**White spirals + sticky soot under leaves:** Rugose whitefly (spray plain water jet + yellow sticky traps — NO hard chemicals!)."
        ],
        budget: "Spend ₹0 guessing! Check **base + spear + old leaf photos** first (and do 1 near-free KVK soil test every 2 years).",
        avoid: "Don't cut green drooping fronds to make palms look 'neat' — every green leaf is a solar panel making food for trunk & nuts!",
        tamil: "வளர்ச்சி குறைந்த 10 மரங்களின் நடுக் குருத்தை மெதுவாக இழுத்துப் பார்த்து, அழுகிய வாசனை வந்தால் மட்டும் மாற்றுக் கன்றுக்கு குறிக்கவும். பச்சை ஓலைகளை வெட்ட வேண்டாம்."
      };
    }

    // 9. Monthly visit / schedule / reminder / calendar
    if (/(month|visit|schedule|remind|calendar|plan|next|now|december|january|bangalore|today|what to do)/.test(q)) {
      return {
        title: `Your ${seasonPlan.name} Action Plan (${seasonPlan.season})`,
        answer: `${seasonPlan.focus}`,
        why: "Managing remotely works smoothly when you split tasks cleanly: **High-judgment work on your monthly visit day**, and **simple photo-verified tasks for labourers between visits**.",
        steps: [
          ...seasonPlan.reminders.map((r) => `**This month:** ${r}`),
          "**Always on visit day:** 4-inch moisture test, check 5 random collars (no mud/no tool cuts!), inspect 10 crowns for fresh V-cuts, log expenses.",
          "Click **Export Google Calendar (.ics)** on the Today tab so your phone alerts you **3 days before every monthly trip + every 50-day beetle refill!**"
        ],
        budget: "Asking labour for 3 WhatsApp photos every 10 days costs ₹0 and prevents expensive mistakes like mud piling or missed irrigation.",
        avoid: "Never pay for full-month tasks blindly before seeing collar & spear photos.",
        tamil: "மாதத்திற்கு ஒருமுறை நேரில் ஆய்வு; 10 நாட்களுக்கு ஒருமுறை மர அடிப்பகுதி, குருத்து, பாத்தி ஈரம் ஆகிய 3 புகைப்படங்களை வாட்ஸ்அப்பில் அனுப்பவும்."
      };
    }

    // Intelligent fallback referencing live farm state
    return {
      title: "Farm Teacher Guidance (Siranjeevi 2-Acre Plot)",
      answer: `I'm tracking your **${active} active Siranjeevi palms** (${age.yearsInField} yrs in field, ${age.stageLabel}) in **${seasonPlan.name} (${seasonPlan.season})**. Right now your top 3 leverage moves are: **(1)** clear piled mud off every collar, **(2)** treat active termites + protect inner leaf axils from rhinoceros beetle, and **(3)** apply the Dec–Jan MOP + SSP + cooperative Urea (₹266.50) split.`,
      why: `Every question you ask works better when we tie it to your exact farm numbers — ask me specifically about **"why potash"**, **"termites"**, **"rhinoceros beetle"**, **"Urea price / 10:26:26"**, **"watering"**, **"weed control"**, **"intercropping / income"**, **"yellow leaves"**, or **"this month's plan"**.`,
      steps: [
        "Use the **Symptom Triage Wizard** right below this chat if you're looking at a sick palm.",
        "Use the **Calculators** tab for exact kg/bag/₹ math at any palm count.",
        "Check **Learn** tab for short why-first lessons written for your plot."
      ],
      budget: `Current budget-mode chemical split estimate: ~**₹${fert.chemCostPerPalm}/palm** (MOP + SSP + Urea at cooperative MRP).`,
      avoid: "Never rush into buying what a fertilizer shop pushes without checking nutrient % and printed MRP first.",
      tamil: "கரையான், வண்டு, பாசனம், உரம், ஊடுபயிர், களை கட்டுப்பாடு பற்றி எது வேண்டுமானாலும் கேட்கலாம்."
    };
  }
};
