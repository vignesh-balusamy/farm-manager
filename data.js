// Thennai Guru — Agronomy Knowledge Base & Default Farm Profile
// Grounded in TNAU Agritech & ICAR-CPCRI coconut guidelines for Tamil Nadu

window.FARM_DATA = {
  defaultProfile: {
    farmName: "Koothangudi Siranjeevi Coconut Farm",
    location: "Koothangudi / Kovilvayal Revenue Village, Aranthangi Taluk, Pudukkottai, Tamil Nadu",
    coordinates: { lat: 10.16255, lon: 79.04869 },
    areaAcres: 2,
    variety: "Siranjeevi (Pasumai Bhoomi, Peravurani)",
    plantedDate: "2024-07-15",
    saplingAgeMonthsAtPlanting: 6,
    totalPlanted: 171,
    activePalms: 158,
    inactivePalms: 9, // R14 C1–C10 (excl. C6 Mahogany) are small elevated hard-soil palms
    spacingFt: 25,
    estimatedSize: "~370 ft (N–S) × ~265–290 ft (E–W) ≈ 2.3–2.4 ac (1.3–1.6 ac intercrop corridors)",
    borderDripEstFt: { west: 285, south: 290, eastMoringa: 350, totalWestSouth: 575 },
    soilType: "sandy_loam", // sandy_loam | red_loam | clay_loam
    irrigationType: "basin", // basin | drip | ring_trench
    mulchType: "none", // none | dry_leaves | coir_pith
    visitDayOfMonth: 28,
    budgetMode: "budget", // budget | balanced | full
    prices: {
      mop50: 2200,
      ssp50Powder: 500,
      ssp50Granulated: 790,
      sspType: "granulated", // powder | granulated
      urea45: 266.5, // Legal statutory pan-India MRP
      neemCakeKg: 40,
      npk102626_50: 2500, // User's shop quote for comparison
      npkFairMrp: 1820,
      naphthalenePacket: 50,
      chlorpyrifosLitre: 420,
      labourDay: 500
    },
    history: [
      { date: "2024-07-15", tag: "Planting", text: "Planted 170 Siranjeevi saplings (6-month-old) from Pasumai Bhoomi, Peravurani at 25×25 ft spacing. Setup: ₹35k saplings/sowing, ₹40k pipeline (pipe ₹15k + digging/closing ₹25k), ₹15k disc plough." },
      { date: "2024-09-15", tag: "Intercrop", text: "Maize between rows (Sep–Dec 2024): ₹90,000 spent, ₹1,05,000 returned → +₹15,000 net profit (note: heavy N/K feeder)." },
      { date: "2025-04-01", tag: "Intercrop", text: "Groundnut in 2025: ₹50,000 spent, ₹60,000 returned → +₹10,000 net profit (good legume N-fixation; combined intercrop profit +₹25,000!). Rotavator 3× @ ₹6k = ₹18k." },
      { date: "2025-11-01", tag: "Nutrition", text: "Applied neem cake to all palms (3 times total between planting and Dec 2026). Prior fertilizers ₹20k & manpower ₹20k total." },
      { date: "2026-06-01", tag: "Land Prep", text: "Rotavator ploughing done once in 2026 (₹9,000). Farm shed started (₹30,000 spent; side walls & floor incomplete)." },
      { date: "2026-12-26", tag: "Issue", text: "Active termite & rhinoceros beetle attacks; labourers stacked 0.5–1 ft mud against palm bases. Spent ~₹12k on Monocrotophos over 3 yrs (stop immediately — hazardous & prohibited!). Bought 80 kg neem cake @ ₹40/kg (₹3,200). Dec 27 plan: ₹30/palm cleaning + 1 MOP + 1 SSP (~₹3,000)." },
      { date: "2026-12-26", tag: "Expansion", text: "Planned PKM-1 Moringa (drumstick) low-cost pilot between 2 coconut palms along the North-East row (keep 8–10 ft clear from trunks, pinch at ~3 ft height)." },
      { date: "2026-12-27", tag: "Fertilizer", text: "Bought 1 bag (50 kg) Imported MOP @ ₹2,200 (MRP) and 1 bag (50 kg) Granular SSP @ ₹790 (MRP) — total ₹2,990. For 158 coconuts: ~316 g MOP + ~316 g SSP + ~506 g neem cake per palm." },
      { date: "2026-12-27", tag: "Labour", text: "Cleaning rate finalized @ ₹25/palm (saves ₹790 vs ₹30/palm!). Cleaned 11 palms today (work value ₹275). Paid ₹500 advance (₹225 credit toward remaining 147 palms; balance ₹3,450 due on completion)." }
    ]
  },

  defaultExpenses: [
    { id: "exp-2024-seed", date: "2024-07-15", category: "Capital / Setup", item: "Siranjeevi saplings & sowing (170 palms)", amount: 35000, note: "Initial Pasumai Bhoomi planting" },
    { id: "exp-2024-pipe", date: "2024-07-20", category: "Irrigation", item: "Pipeline materials (pipes)", amount: 15000, note: "One-time irrigation setup" },
    { id: "exp-2024-dig", date: "2024-07-25", category: "Irrigation", item: "Pipeline digging & closing", amount: 25000, note: "One-time trenching" },
    { id: "exp-2024-disc", date: "2024-07-10", category: "Land Prep", item: "Initial tractor & disc plough", amount: 15000, note: "One-time land prep" },
    { id: "exp-2025-rota", date: "2025-06-15", category: "Land Prep", item: "Rotavator ploughing (3× @ ₹6,000 in 2025)", amount: 18000, note: "Avoid repeating too often near young palm roots" },
    { id: "exp-2026-rota", date: "2026-06-15", category: "Land Prep", item: "Rotavator ploughing (1× in 2026)", amount: 9000, note: "Price jumped 50% vs 2025 — switch to brush cutter + cover crop!" },
    { id: "exp-2026-shed", date: "2026-08-01", category: "Capital / Setup", item: "Farm shed (incomplete — walls & floor pending)", amount: 30000, note: "Pause further cement spend until bearing starts" },
    { id: "exp-2025-fert", date: "2025-11-01", category: "Fertilizer", item: "Prior fertilizers & inputs (total through 2026)", amount: 20000, note: "Historical cumulative spend" },
    { id: "exp-2026-mono", date: "2026-11-15", category: "Pest Control", item: "Monocrotophos (~3 yrs total)", amount: 12000, note: "STOP using — Govt 2023 prohibition order / highly toxic! Switch to IPM (naphthalene+sand, neem, Metarhizium)." },
    { id: "exp-2025-labour", date: "2025-12-01", category: "Labour", item: "Prior manpower / labour (total as of Dec 2026)", amount: 20000, note: "Historical cumulative spend" },
    { id: "exp-2026-neem", date: "2026-12-26", category: "Manure", item: "Neem cake (80 kg @ ₹40/kg)", amount: 3200, note: "506 g per palm for 158 mapped coconut palms" },
    { id: "exp-2026-mop", date: "2026-12-27", category: "Fertilizer", item: "MOP — 1 bag (50 kg)", amount: 2200, note: "Printed MRP • Bought Dec 27 (~316 g/palm for 158 coconuts)" },
    { id: "exp-2026-ssp", date: "2026-12-27", category: "Fertilizer", item: "Granular SSP — 1 bag (50 kg)", amount: 790, note: "Printed MRP • Bought Dec 27 (~316 g/palm for 158 coconuts)" },
    { id: "exp-2026-clean-adv", date: "2026-12-27", category: "Labour", item: "Palm cleaning advance (11/158 done @ ₹25/palm)", amount: 500, note: "Work done: 11 × ₹25 = ₹275 • Advance credit: ₹225 • Balance remaining: ₹3,450" }
  ],

  // Real layout from Vignesh's hand-drawn paper map (Dec 26, 2026)
  // Orientation: North = Top, East = Right (Rows 1..15), South = Bottom, West = Left (Cols 11..1)
  farmMapLayout: {
    rows: 15,
    cols: 12,
    westExtraCol: 12,
    westExtraStartRow: 4,
    mainGate: { row: 3, col: 12, label: "Main Gate (West)" },
    shedCells: ["R5-C7", "R5-C8"],
    unplantedCells: ["R5-C9", "R5-C10"],
    noPlantCells: ["R14-C11", "R14-C12"],
    mahoganyRow: 14,
    mahoganyCells: ["R14-C6"],
    jackfruitRow: 15,
    elevatedHardSoilRow: 14,
    landmarks: {
      "R6-C2": { icon: "💧", label: "Bore", badge: "Borewell", note: "Borewell located near R6-C2. Inspect suction/discharge leaks & pressure on every visit." },
      "R4-C3": { icon: "⚡", label: "Pole", badge: "Power Pole & Motor Panel", note: "Overhead power line pole & motor starter panel near R4-C3. Keep fronds/branches trimmed well away from live lines and check panel weatherproofing." }
    },
    notes: [
      "Grid follows your paper sketch: 11 main cols (C1 East → C11 West) + West Fence extra column (C12 from R4 to R15) × 15 rows (R1 North → R15 South).",
      "Main Gate sits on the West fence jog at R3 (next to R3-C11, just North of R4-C12).",
      "West Fence Border: 1 row of Mahogany planted 2 ft from West fence with 8 ft spacing.",
      "South Fence Border: 1 row of Mahogany planted 2 ft from South fence with 8 ft spacing, offset/diagonal to the Row 15 Jackfruit row.",
      "Steel-roof SHED sits on Row 5, Cols 7–8 (no side walls/floor yet — keep bags on a pallet + tarp).",
      "Row 5, Cols 9 & 10 (just West/right of shed) are marked 'Not planted'. R6-C9 and R6-C10 are planted!",
      "Borewell is near R6-C2; Power Line Pole & Motor Panel Board are near R4-C3.",
      "Row 14 (C1–C10, excl. C6): small palms because land is slightly elevated & hard soil — water runs off! Build deeper crescent bunds + mulch/FYM.",
      "R14-C6: damaged palm replaced with Mahogany. South-West corner (R14-C11, R14-C12): 'No plant'.",
      "Row 15 (South edge, C1–C12): replaced with Jackfruit plants."
    ]
  },

  // Visual inspection findings from the 17 WhatsApp farm photos (Dec 26, 2026)
  photoFindings: [
    {
      severity: "good",
      title: "Overall Palm Health Is Strong!",
      text: "Most ~2.5–3 yr Siranjeevi palms look vigorous, green, well-spaced on sandy loam soil with light grass cover (better than bare scorched dirt). Underground PVC pop-up outlets, gate, power line & steel-roof shed are solid assets."
    },
    {
      severity: "urgent",
      title: "Confirmed Mud Mounding at Palm Bases",
      text: "Multiple photos visibly show fresh red-brown soil piled right against the lower stem/collar. Tomorrow's ₹30/palm cleaner MUST pull this outward carefully without tool cuts."
    },
    {
      severity: "urgent",
      title: "Yellow-Ribbon Palm Close-Up: Tight Ribbon + Early Flower Spathe!",
      text: "Loosen/remove the yellow plastic ribbon tied tightly around the petioles! One frond shows crinkled/dried central damage (rhinoceros beetle / possible Boron). GOOD NEWS: a small yellow-green flower spathe is already peeking out — bearing has begun!"
    },
    {
      severity: "high",
      title: "Cut Dry Fronds Left Next to Rows & Shade Competition",
      text: "Move piled dry fronds away from the basins (termite/beetle shelter). Trim overhanging border branches on the farm side where a couple of palms lean slightly toward sunlight. Keep tall growth trimmed below the overhead power line."
    }
  ],

  // Indicative Tamil Nadu APMC / Wholesale Market Prices (Dec 2026 snapshot — editable in app)
  defaultMarketPrices: [
    { id: "mp-coconut", crop: "Coconut (Fresh)", unit: "kg", low: 40, high: 50, modal: 46, trend: "Steady–Strong", source: "TN wholesale / Pollachi", note: "Wait for Siranjeevi bearing (~100+ nuts/palm/yr potential)." },
    { id: "mp-copra", crop: "Milling Copra", unit: "kg", low: 142, high: 155, modal: 148, trend: "Strong", source: "Kangayam / TN hubs", note: "₹14,200–₹15,500 / quintal — great value-add later when yields rise." },
    { id: "mp-moringa", crop: "Moringa / Drumstick (PKM-1)", unit: "kg", low: 50, high: 170, modal: 118, trend: "Peak Winter Demand", source: "TN APMC / Uzhavar Sandhai", note: "Winter avg ~₹115–₹120/kg! Great timing for your NE-row PKM-1 pilot." },
    { id: "mp-blackgram", crop: "Black Gram (Urad Whole)", unit: "kg", low: 110, high: 118, modal: 114, trend: "Steady", source: "TN wholesale avg", note: "₹11,000–₹11,850/qtl wholesale — fast 70-day Thai Pattam cash crop + fixes N!" },
    { id: "mp-greengram", crop: "Green Gram (Moong Whole)", unit: "kg", low: 78, high: 88, modal: 83, trend: "Near MSP", source: "Regional wholesale / MSP", note: "₹7,850–₹8,800/qtl — low risk, fixes soil nitrogen." },
    { id: "mp-sesame", crop: "Sesame / Gingelly (Ellu)", unit: "kg", low: 85, high: 92, modal: 89, trend: "Steady", source: "Gingee / TN APMC", note: "₹8,500–₹9,200/qtl — drought-hardy Masi Pattam (Feb) option." },
    { id: "mp-groundnut", crop: "Groundnut (Nilakkadalai)", unit: "kg", low: 55, high: 100, modal: 75, trend: "Firm", source: "TN APMC avg", note: "Avg ₹7,300–₹7,650/qtl — you already made +20% ROI in 2025!" },
    { id: "mp-maize", crop: "Maize (Cholam)", unit: "kg", low: 21, high: 31, modal: 29, trend: "Moderate", source: "Kallakurichi / Ulundurpet RM", note: "₹2,100–₹3,130/qtl — heavy N/K feeder; pulses/groundnut beat maize for young palms." }
  ],

  defaultCrops: [
    {
      id: "crop-coconut",
      name: "Coconut — Siranjeevi",
      zone: "Main Plot (15 rows × 11+1 cols, 25×25 ft)",
      count: "158 mapped coconut palms (incl. 9 small R14 palms)",
      status: "Active (First flower spathe spotted!)",
      planted: "2024-07-15",
      nextStep: "Clear mud collars, remove tight yellow plastic ribbon, termite drench, rhino axil fill, MOP+SSP+neem split.",
      note: "Primary 30-year perennial asset. Exact count synced with your 15×12 farm map (excl. Shed, Not Planted, No Plant, R14-C6 Mahogany & R15 Jackfruit)."
    },
    {
      id: "crop-pkm1",
      name: "Moringa — PKM-1 (முருங்கை)",
      zone: "North–South gaps between 2 coconut palms (12.5 ft from each trunk)",
      count: "14 plants per N–S column (1 plant per 25 ft gap)",
      status: "Planned (Jan 30, 2027)",
      planted: "",
      nextStep: "Confirmed 25×25 ft spacing → place pit dead-center (~12 ft from each coconut trunk). Sow certified PKM-1 seed in 1.5 ft pit (FYM + 100 g neem cake + 50 g SSP). Add peacock guard & pinch tip at ~3 ft height!",
      note: "Market strong right now (~₹115–₹120/kg winter peak). Confirm local picker every 10–15 days from month 7–8."
    },
    {
      id: "crop-mahogany",
      name: "Mahogany (மகோகனி) — Borders + R14-C6",
      zone: "West border (2 ft from fence, 8 ft gap) + South border (2 ft from fence, 8 ft gap, diagonal to R15 Jackfruit) + R14-C6",
      count: "2 border rows + 1 replacement (R14-C6)",
      status: "Active",
      planted: "",
      nextStep: "Keep straight leader stem (prune only low side forks!). Watch shade/root competition on neighbouring C11 coconuts & R15 jackfruit; trim any branches approaching West overhead lines or gate.",
      note: "High-value timber border & windbreak — peacock-resistant! R14-C6 replaces a damaged coconut."
    },
    {
      id: "crop-jackfruit",
      name: "Jackfruit (பலா) — Row 15",
      zone: "South border — full Row 15 (R15-C1 to R15-C12)",
      count: "12 Jackfruit plants",
      status: "Active",
      planted: "",
      nextStep: "Mulch bases heavily in summer (young jackfruit hates drought on elevated/hard edges). Shape low branching crown so fruits stay reachable & don't shade coconuts.",
      note: "Long-term fruit & timber border asset along South edge (Row 15)."
    },
    {
      id: "crop-banana",
      name: "Banana (Existing Clump)",
      zone: "Near Main Gate / North-West corner",
      count: "Small clump visible in photos",
      status: "Active",
      planted: "",
      nextStep: "Feed & water clump separately so it doesn't compete with nearby coconut saplings; remove dry dead leaves.",
      note: "Spotted in your Dec 26 WhatsApp gate photos."
    }
  ],

  pastIntercrops: [
    { id: "pic-maize", year: "2024 (Sep–Dec)", crop: "Maize", spent: 90000, returned: 105000, note: "+₹15k net profit (16.7% ROI), though heavy N/K feeder — feed coconut palms well!" },
    { id: "pic-groundnut", year: "2025", crop: "Groundnut", spent: 50000, returned: 60000, note: "+₹10k net profit (20% ROI) + legume soil benefit! Better margin than maize." }
  ],

  plannedExpenses: [
    { id: "plan-clean", date: "2026-12-27", category: "Labour", item: "Palm cleaning balance (147 palms left @ ₹25/palm, less ₹225 advance)", amount: 3450, note: "Full job: 158 × ₹25 = ₹3,950 • ₹500 already paid (11 done = ₹275 + ₹225 credit)" }
  ],

  defaultChecklist: [
    {
      id: "chk-mud",
      priority: "urgent",
      category: "Maintenance",
      title: "Remove piled mud (0.5–1 ft) from ALL palm bases",
      who: "Labour (immediately)",
      costNote: "Regular labour (priority #1)",
      why: "Damp mud packed against the collar invites termites, collar rot, and hides bore holes until the palm collapses.",
      steps: "Pull soil gently outward without cutting the bole/trunk. Keep the collar level with or slightly above the basin floor so water never touches the stem directly.",
      tamil: "அனைத்து தென்னை மரங்களின் அடிப்பகுதியில் அணைத்துள்ள ½ முதல் 1 அடி மண்ணை வேர்/அடிமரம் வெட்டுப்படாமல் மெதுவாக வெளிப்புறமாக தள்ளி, கழுத்துப்பகுதி (collar) காற்றோட்டமாக இருக்குமாறு பாத்தி அமைக்கவும்.",
      done: false,
      doneDate: ""
    },
    {
      id: "chk-debris",
      priority: "urgent",
      category: "Maintenance",
      title: "Clear dried fallen leaves & organic waste away from basins",
      who: "Labour",
      costNote: "Included in basin cleaning",
      why: "Rotting debris around young palms attracts both termites and rhinoceros beetle larvae.",
      steps: "Cut ONLY completely dried lower fronds (never cut green leaves). Carry debris to a compost pit far from palms or burn termite-infested wood.",
      tamil: "முற்றிலும் காய்ந்த ஓலைகளை மட்டும் வெட்டி, பாத்திக்குள் கிடக்கும் குப்பைகளையும் மரத்தடியிலிருந்து தூரமாக எடுத்துச் செல்லவும். பச்சை ஓலைகளை வெட்ட வேண்டாம்.",
      done: false,
      doneDate: ""
    },
    {
      id: "chk-termite",
      priority: "urgent",
      category: "Pest",
      title: "Drench termite-affected palms & destroy nearby mounds",
      who: "You inspect + Labour sprays",
      costNote: "~₹420 for 1 L Chlorpyrifos 20 EC (treats affected + nearby palms)",
      why: "Neem cake deters termites, but active colonies chewing young collars need a direct soil barrier to stop further loss.",
      steps: "Mix Chlorpyrifos 20 EC @ 2.5–3 ml/litre water. Drench 2–3 L around the cleaned basin of every affected & adjacent palm. Wear gloves & mask. Repeat once after 20–25 days if still active.",
      tamil: "கரையான் பாதித்த மரங்களின் சுத்தம் செய்த பாத்தியில் குளோர்பைரிபாஸ் 20 EC மருந்தை 1 லிட்டர் தண்ணீருக்கு 2.5–3 மில்லி கலந்து, மரத்திற்கு 2–3 லிட்டர் ஊற்றவும். கை உறை, முகக்கவசம் கட்டாயம் அணியவும்.",
      done: false,
      doneDate: ""
    },
    {
      id: "chk-beetle",
      priority: "urgent",
      category: "Pest",
      title: "Fill top 3 inner leaf axils (Naphthalene balls + sand OR Neem cake + sand)",
      who: "You + Labour",
      costNote: "Low (~₹250–₹400 for 160 palms) — lasts 45–60 days",
      why: "Protects the central unopened spear from rhinoceros beetle boring between your monthly Bangalore visits.",
      steps: "First extract any live beetle with a thin GI hook. Place 3–4 naphthalene balls + fine dry sand in the innermost 3 leaf axils (OR 150–200 g neem cake powder + sand 1:1). Repeat naphthalene every 45–60 days.",
      tamil: "குருத்தைச் சுற்றி உள்ள 3 உள் ஓலை மடிப்புகளில் 3–4 அந்துருண்டை (naphthalene balls) வைத்து, மேலே உலர்ந்த நைஸ் மணல் போட்டு மூடவும். வண்டு இருந்தால் கம்பி கொக்கியால் எடுத்து அழிக்கவும்.",
      done: false,
      doneDate: ""
    },
    {
      id: "chk-fertilizer-buy",
      priority: "high",
      category: "Nutrition",
      title: "Buy MOP (1 bag), Powder SSP (1 bag), & Cooperative Urea (1 bag at ₹266.50)",
      who: "You (on visit)",
      costNote: "~₹2,916 total (vs. ₹3,500+ overcharged!)",
      why: "Replaces overpriced 10:26:26. Supplies critical Potash for flowering, Ca/S/P from SSP, and lost Nitrogen (from 2024 maize). NEVER pay ₹500 for 45 kg Urea.",
      steps: "Check printed MRP on every bag. Buy 45 kg Neem-Coated Urea ONLY from PACCS/cooperative society with PoS bill at ₹266.50. Ask for plain powder SSP if cheaper than granulated.",
      tamil: "கூட்டுறவு சங்கத்தில் (PACCS) யூரியா 45 கிலோ ₹266.50 பில்லுடன் வாங்கவும். MOP மற்றும் தூள் SSP மூட்டைகளின் MRP விலையை சரிபார்த்து வாங்கவும்.",
      done: false,
      doneDate: ""
    },
    {
      id: "chk-fertilizer-apply",
      priority: "high",
      category: "Nutrition",
      title: "Apply Dec–Jan split: Neem cake + MOP + SSP + half Urea, then irrigate",
      who: "Labour (after mud removal)",
      costNote: "Uses purchased stock",
      why: "Dec–Jan is TNAU's second annual split window — prepares your 2.5–3 yr Siranjeevi palms for strong flowering.",
      steps: "Irrigate a day prior if dry. Spread per palm (1–1.5 ft away from trunk, NOT touching collar) using your stock (for 158 coconuts): ~506 g neem cake + ~316 g MOP + ~316 g SSP (+ ~195 g Urea once bought at ₹266.50). Mix lightly into topsoil & irrigate immediately.",
      tamil: "மண் ஈரமாக இருக்கும்போது, மரத்தடியிலிருந்து 1–1.5 அடி தள்ளி வட்டப்பாத்தியில் வேப்பம்புண்ணாக்கு 506 கிராம், MOP 316 கிராம், SSP 316 கிராம் (+ யூரியா 195 கிராம் வாங்கினால்) தூவி லேசாக மண்ணில் கிளறி உடனே தண்ணீர் விடவும்.",
      done: false,
      doneDate: ""
    },
    {
      id: "chk-inactive",
      priority: "normal",
      category: "Maintenance",
      title: "Inspect the ~10 weak/inactive palms & decide replace vs. rescue",
      who: "You (take close-up photos)",
      costNote: "Tag with cloth/paint",
      why: "After mud is pulled back, you can clearly tell dead palms (rotten heart/spear pulls out easily) from stressed recoverable ones.",
      steps: "Gently tug the central spear. If it pulls out with a foul smell, mark for removal & replacement (after solarizing/treating pit). If firm and green inside, mark for extra termite & care check.",
      tamil: "வளர்ச்சி குறைந்த 10 மரங்களின் நடுக் குருத்தை லேசாக இழுத்துப் பார்த்து, அழுகிய வாசனை வந்தால் மட்டும் மாற்றுக் கன்றுக்கு அடையாளம் இடவும்.",
      done: false,
      doneDate: ""
    },
    {
      id: "chk-water",
      priority: "normal",
      category: "Water",
      title: "Plan pre-summer mulching & steady irrigation schedule (Jan–May prep)",
      who: "You + Labour",
      costNote: "Free if using dry leaves/husks",
      why: "Summer heat in Aranthangi / Pudukkottai causes termite spikes, root scorch, and button/flower drop if soil dries out.",
      steps: "Collect fallen dry coconut leaves or local coir pith/husks (keep 6 inches clear from trunk base!). Plan consistent watering every 3–5 days in sandy loam (never let soil crack).",
      tamil: "வெயில் காலத்திற்கு முன்பே, மரத்தடியிலிருந்து 6 அங்குலம் தள்ளி வட்டப்பாத்தியில் காய்ந்த ஓலைகள் அல்லது தென்னை மட்டை / காயர் பித் வைத்து மூடாக்கு (mulch) இடத் திட்டமிடவும்.",
      done: false,
      doneDate: ""
    },
    {
      id: "chk-moringa-jan30",
      priority: "high",
      category: "Nutrition",
      title: "Jan 30, 2027: Plant PKM-1 Moringa (14 plants/col, 12 ft from each coconut)",
      who: "You + Labour (Scheduled: 2027-01-30)",
      costNote: "~₹300–₹600 seed + ₹1,000 pit prep (14 plants per N–S column)",
      why: "Confirmed 25×25 ft spacing: 1 plant dead center between 2 coconuts sits ~12.5 ft from each trunk — ideal zero-crowding distance! Along 15 N–S rows = 14 gaps (14 plants/col). Winter drumstick rate is ~₹115–₹120/kg.",
      steps: "Dig 1.5×1.5×1.5 ft pits centered (~12 ft) between 2 coconut palms. Mix topsoil + 2–3 kg FYM + 100 g neem cake + 50 g SSP. Sow 2 certified PKM-1 seeds/pit (thin to 1 at day 20). Wrap each seedling with a shade-net/thorn guard against peacocks & pinch tip at ~3 ft height!",
      tamil: "ஜனவரி 30: தென்னை மரங்களுக்கு நடுவில் (12 அடி இடைவெளி — வடக்கு-தெற்கு வரிசையில் 14 கன்றுகள்) 1.5 அடி குழி எடுத்து, தொழு உரம் + 100 கி வேப்பம்புண்ணாக்கு + 50 கி SSP இட்டு PKM-1 முருங்கை விதைக்கவும். மயில்களுக்கு வலை/முள் பாதுகாப்பு வைக்கவும்.",
      done: false,
      doneDate: ""
    },
    {
      id: "chk-border-drip",
      priority: "high",
      category: "Water",
      title: "Plan Drip Irrigation for Dry Border Rows (Mahogany, R15 Jackfruit, R14 & Moringa)",
      who: "You (Get 1–2 local drip quotes before Feb heat)",
      costNote: "~575 ft (175 m) for West+South • ~925 ft (282 m) incl. Moringa row",
      why: "Border rows & elevated R14 dry out much faster than the inner plot — especially before Mar–May summer heat.",
      steps: "Tap a single 16 mm lateral line from your R6-C2 borewell / nearest PVC riser along the South (R14–R15), West (Mahogany R5–R15), and Moringa row. Add a simple manual ball valve so borders can be watered separately when dry.",
      tamil: "ஓர வரிசைகள் (மேற்கு/தெற்கு மகோகனி, R15 பலா, R14, முருங்கை) மண் விரைவாக காய்வதால், R6-C2 போர்வெல்/பைப்பிலிருந்து 16 மி.மீ. சொட்டு நீர் (drip) லைன் போடத் திட்டமிடவும்.",
      done: false,
      doneDate: ""
    },
    {
      id: "chk-photos",
      priority: "normal",
      category: "Maintenance",
      title: "Check manure pits & ask labour for WhatsApp photos every 10 days",
      who: "Remote check",
      costNote: "₹0",
      why: "Farmyard manure heaps are the #1 rhinoceros beetle breeding ground. Remote photo checks stop labour mistakes like mud-piling early.",
      steps: "Ask supervisor to send 3 phone photos every 10 days: (1) cleaned palm collar, (2) newest central leaf, (3) soil moisture inside basin. Check any FYM heap for white beetle grubs.",
      tamil: "10 நாட்களுக்கு ஒருமுறை மர அடிப்பகுதி, புது குருத்து மற்றும் பாத்தி ஈரப்பதத்தை 3 புகைப்படங்களாக வாட்ஸ்அப்பில் அனுப்பவும்.",
      done: false,
      doneDate: ""
    }
  ],

  // Detailed Farm School lessons (Why-first teaching!)
  lessons: [
    {
      id: "les-potash",
      badge: "Core Science",
      title: "Why Potash (K / MOP) Is King for Coconut Palms",
      summary: "If Nitrogen builds the factory (leaves) and Phosphorus builds the foundation (roots), Potassium (Potash) runs the entire business — water pumping, flowering, nut weight, disease armour, and drought survival.",
      highlights: [
        { label: "Drought Armour", text: "Controls leaf pores (stomata). In hot Aranthangi / Pudukkottai summers (Mar–May), potash-fed palms lose less water and bounce back faster — reducing termite stress too." },
        { label: "Flowering & Bearing", text: "Your Siranjeevi palms (~2.5 yrs in field) are right at the transition to flowering. Without enough K, young palms delay bearing and drop tiny buttons/nuts." },
        { label: "Nut Size & Kernel", text: "Coconut is a massive Potassium exporter — every harvest pulls K straight out of the soil. Adequate K gives thicker kernel, more water, higher oil %, and heavier nuts." },
        { label: "Pest & Disease Shield", text: "Thickens cell walls and toughens leaf tissue. Low-K palms get much more leaf spot, stem cracking, and mite/caterpillar damage." },
        { label: "Strong Roots & Trunk", text: "Helps build sturdy bole/stem girth and deep resilient root systems that survive cyclone winds in the Thanjavur delta belt." }
      ],
      symptom: "How to spot Potassium (K) deficiency early: Look at the OLDEST lower fronds — yellowish/orange spotting starts at the leaf tip and edges, turning dry brown/scorched along margins while the midrib stays green. Leaflets curl downward and look ragged.",
      farmNote: "Why MOP beats 10:26:26 for you: 1 bag MOP (50 kg) contains 30 kg of pure K₂O. 1 bag 10:26:26 contains only 13 kg of K₂O. For coconut, you'd need 2.3 bags of 10:26:26 just to equal 1 bag of MOP — while dumping far more Phosphorus than your young palms need!",
      budgetTip: "Always buy MOP at printed MRP and split it twice a year (Jun–Jul & Dec–Jan). Never dump dry MOP touching the trunk. Zero-cost helper: recycle dry coconut husks (buried concave-side up in trenches between rows) — husks are naturally rich in Potassium and act like sponges!"
    },
    {
      id: "les-collar",
      badge: "Urgent Lesson",
      title: "Why You Never Pile Mud Against a Coconut Collar",
      summary: "Many traditional labourers instinctively heap soil around a young palm to 'hold it strong.' For coconut, that is one of the fastest ways to kill a 2–3 year sapling.",
      highlights: [
        { label: "Termite Highway", text: "Termites hate sunlight and dry moving air. A 1-foot damp mud heap creates a dark, humid paradise right against soft leaf sheaths." },
        { label: "Bole / Collar Rot", text: "Unlike paddy or banana stems, coconut bole tissue stays vulnerable when buried in wet clay/mud — fungi move straight in." },
        { label: "False Shallow Roots", text: "Buried stems push out high aerial roots into the heap. When rains stop or soil cracks, those roots dry up and weaken the palm." },
        { label: "Zero Early Warning", text: "Mud hides termite galleries, red palm weevil bore holes, and oozing sap until the crown suddenly yellows or collapses." }
      ],
      symptom: "Healthy young palm base: Bole/collar is visible above flat/gently outward-sloped soil, dry bark, no mud tunnels, no foul smell.",
      farmNote: "Tell labourers: build the soil ridge (bund) 3–4 feet AWAY from the trunk to hold water in the basin — NEVER against the stem.",
      budgetTip: "Fixing this costs only a couple of labour hours and prevents losing ₹1,500–₹3,000+ worth of established 2.5-year Siranjeevi palms!"
    },
    {
      id: "les-npk-roles",
      badge: "Nutrition",
      title: "N, P, K, Ca, S, Mg & Boron — What Each One Actually Does",
      summary: "Understand fertilizers like a doctor, not by following what a shop wants to push from its shelf.",
      highlights: [
        { label: "Nitrogen (Urea / Neem cake)", text: "Drives green frond production and canopy size. Your Sep–Dec 2024 maize crop consumed heavy N — that's why skipping N completely slows growth." },
        { label: "Phosphorus (SSP)", text: "Builds root network, energy transfer, and early flowering. Plain SSP also brings ~19–21% Calcium + ~11% Sulphur FREE — huge bonus after groundnut." },
        { label: "Potassium (MOP)", text: "The #1 coconut nutrient: water balance, flowering, kernel weight, drought & pest resistance." },
        { label: "Magnesium (MgSO₄)", text: "If older fronds turn golden yellow with a green V-shape near the base, that's Magnesium deficiency (common in sandy/delta soils). Cheap Epsom salt (₹25–₹35/kg) fixes it." },
        { label: "Boron (Borax)", text: "Prevents tiny crinkled/hooked new leaves ('hen-and-chick' or fused leaflets) and button shedding. Just 50 g/palm once a year in young flowering stage works wonders." }
      ],
      symptom: "Rule of thumb: Older leaf yellowing = mobile nutrients (N, K, Mg). Brand-new central spear deformities = immobile nutrients (Boron, Calcium).",
      farmNote: "Never mix Urea + SSP sitting wet in a bucket before broadcasting (causes clumping & ammonia loss). Also keep bio-fertilizers (Azospirillum/Phosphobacteria) separated from chemical fertilizer applications by 10–14 days.",
      budgetTip: "Do one simple soil test every 2 years through your local KVK / Tamil Nadu Agri Dept (nearly free) — stops you from guessing and buying unnecessary micronutrients."
    },
    {
      id: "les-soil-sponge",
      badge: "Water & Soil",
      title: "Building a Free Water Sponge Between Your 25×25 ft Rows",
      summary: "Most remote farmers spend heavily on pumping water & weeding. The real secret in Tamil Nadu coconut farming is keeping soil cool, covered, and rich in organic carbon.",
      highlights: [
        { label: "Coir Pith / Husk Mulch", text: "A 3-inch layer around the basin (6 inches away from stem!) drops soil temperature by 3–5°C, cuts evaporation by ~30–40%, and suppresses weeds." },
        { label: "Green Manuring", text: "Broadcast Sunnhemp (சணப்பை) or Cowpea inside basins at monsoon onset. At flowering (~45–50 days), cut and tuck into soil for free Nitrogen + humus." },
        { label: "Organic Carbon First", text: "Chemical fertilizers give food; organic matter (FYM, vermicompost, green manure) builds the kitchen & pantry so roots actually absorb what you buy!" },
        { label: "Husk Burial Trenches", text: "As palms start bearing, bury old coconut husks in shallow trenches between rows (concave side facing up). Holds rainwater for months and slowly releases Potash." }
      ],
      symptom: "Test your soil moisture: Push a finger 4 inches down inside the basin. Cool & slightly crumbly = good. Dusty/hard-baked = palm is stressed (and termites love it).",
      farmNote: "Because your 160 palms are spaced 25×25 ft (wider than dense 18×18 ft Siranjeevi layouts), you have a massive advantage: great airflow against fungal diseases AND room for sunlight-loving intercrops for the next 3–4 years.",
      budgetTip: "A handful of Sunnhemp seeds (~₹80–₹120/kg) replaces bags of commercial organic booster and slashes basin weeding labour."
    }
  ],

  // Pest & Disease Library
  pests: [
    {
      id: "pest-termite",
      name: "Termites (கரையான்)",
      severity: "high",
      where: "Collar / Base / Roots / Trunk",
      signs: "Mud tubes/sheets climbing the lower trunk, dried outer bark eaten away, wilting or yellowing in young saplings despite irrigation, damp soil packed around base.",
      causes: "Piled mud/mulch touching trunk, dry soil stress, nearby termite mounds, decaying wood/debris left in basin.",
      budgetFix: "Remove piled mud immediately, break all termite mounds, keep soil moist, swab base with 5% neem oil & mix neem cake in basin soil (not piled against trunk).",
      standardFix: "TNAU soil drench: Chlorpyrifos 20 EC @ 2.5–3 ml/litre water (2–3 L per young palm around cleaned root zone + spray lower trunk if mud tubes exist). Repeat once in 20–25 days if active.",
      estCost: "₹420 / litre (covers dozens of palms)",
      tamilAction: "மண் குவியலை நீக்கி, கரையான் புற்றுகளை உடைத்து, பாதிக்கப்பட்ட மரங்களுக்கு குளோர்பைரிபாஸ் (2.5–3 மி.லி/லிட்டர்) பாத்தியில் ஊற்றவும்."
    },
    {
      id: "pest-rhino",
      name: "Rhinoceros Beetle (காண்டாமிருக வண்டு)",
      severity: "high",
      where: "Inner Spear / Unopened Crown",
      signs: "V-shaped or triangular geometric cuts on newly opened fronds, round bore hole at spear base with chewed fibre pushed out.",
      causes: "Nearby decaying FYM/manure pits, rotting coconut logs, or piled crop waste where grubs breed freely.",
      budgetFix: "Hook out beetle with thin GI iron wire. Fill top 3 inner leaf axils with neem cake powder + fine sand (1:1, ~150–200 g/palm). Treat FYM pits with Metarhizium anisopliae fungus.",
      standardFix: "Place 3–4 naphthalene balls + fine dry sand in innermost 3 leaf axils every 45–60 days. Install 1–2 Rhinolure / Oryctalure pheromone traps for your 2 acres (away from young crowns).",
      estCost: "₹250–₹400 for 160 palms (naphthalene + sand)",
      tamilAction: "குருத்து மடிப்பில் கம்பி கொக்கியால் வண்டை எடுத்துவிட்டு, 3–4 அந்துருண்டை + உலர்ந்த மணல் போட்டு மூடவும்."
    },
    {
      id: "pest-rpw",
      name: "Red Palm Weevil (சிவப்பு கூன் வண்டு) — Watch Out!",
      severity: "critical",
      where: "Trunk / Crown Entry (Often follows Rhino Beetle)",
      signs: "Yellowing/drooping central spindle, chewed brown fibre oozing from small trunk holes, thick reddish-brown sticky fluid, sometimes audible gnawing sound inside trunk.",
      causes: "Wounds on trunk from tools (mamooty cuts!), green leaf cutting too close, or unchecked rhinoceros beetle holes (weevils lay eggs in fresh wounds!).",
      budgetFix: "PREVENTION IS BEST: Zero tool cuts on trunk, never rip green leaves, apply neem paste/coal tar/Bordeaux paste on any accidental cut, stop rhino beetle early.",
      standardFix: "Serious internal pest — call local agri officer/TNAU expert immediately if you ever spot sticky red ooze + soft trunk. Early spot injection/trap monitoring saves the palm.",
      estCost: "Prevention costs ₹0; late cure is hard",
      tamilAction: "மரத்தின் அடி அல்லது தண்டில் காயம் படாமல் பார்த்துக் கொள்ளவும். சிவப்பு பிசின் வடிந்தால் உடனே தெரிவிக்கவும்."
    },
    {
      id: "pest-bolerot",
      name: "Bole / Collar Rot & Bud Rot (அடிமர / குருத்து அழுகல்)",
      severity: "high",
      where: "Base Collar or Central Spear",
      signs: "Bole rot: sunken dark brown wet patch at soil line, leaves turn pale yellow/stunted. Bud rot: central spear dries up, pulls out easily with foul rotting smell.",
      causes: "Waterlogging, mud piled high on collar, poor drainage during heavy NE monsoon, tool injury at stem base.",
      budgetFix: "Open drainage channels before rain, remove piled mud, let collar breathe in sunlight.",
      standardFix: "Clean rotting surface tissue carefully; drench/swab with 1% Bordeaux mixture or Copper Oxychloride (3 g/litre water) — never let water stand touching the trunk.",
      estCost: "~₹250–₹400 (Copper Oxychloride 500 g)",
      tamilAction: "மழைநீர் மரத்தடியில் தேங்காமல் வடிகால் அமைத்து, அழுகல் இருந்தால் காப்பர் ஆக்சிகுளோரைடு (3 கிராம்/லிட்டர்) தெளிக்கவும்."
    },
    {
      id: "pest-whitefly",
      name: "Rugose Spiralling Whitefly (சுருள் வெள்ளை ஈ)",
      severity: "medium",
      where: "Underside of Leaves",
      signs: "White waxy spiral egg rings under leaflets, sticky honeydew dripping onto lower leaves/intercrops, black sooty mould coating on fronds.",
      causes: "Dry humid weather, excessive chemical insecticide spraying (kills natural Encarsia wasp predators!).",
      budgetFix: "Spray strong plain water jet under leaves; hang yellow sticky traps (5–10/acre); DO NOT spray hard chemical pesticides (makes it 10× worse!).",
      standardFix: "Release Encarsia guadeloupae parasitoid cards (free/cheap from local KVK/agri office) + 0.5% neem oil/soap spray only on heavy spots.",
      estCost: "₹0–₹300 (yellow sticky traps + water spray)",
      tamilAction: "வெள்ளை ஈக்கு கடுமையான பூச்சிக்கொல்லி அடிக்க வேண்டாம். மஞ்சள் ஒட்டும் அட்டைகள் கட்டி, வேப்ப எண்ணெய் அல்லது தண்ணீர் பீய்ச்சி அடிக்கவும்."
    },
    {
      id: "pest-peacock",
      name: "Peacocks & Birds (மயில் / பறவைகள் — Protected!)",
      severity: "medium",
      where: "Intercrops, Tender Moringa, Groundnut & Pulses",
      signs: "5–8 peacocks foraging whenever humans leave; freshly dug-up seeds, pecked young sprouts, broken tender moringa shoots, torn leaves.",
      causes: "Quiet farm between monthly visits + nearby tree/border cover + attractive food crops (groundnut, maize, pulses, tender seedlings).",
      budgetFix: "STRICTLY HUMANE & LEGAL (Schedule I protected!): (1) Reflective metallic ribbon / old CDs hung on strings across rows (flickers in wind); (2) 1–2 motion/wind scarecrows moved every 10–15 days + coloured saree strips; (3) Temporary shade-net / thorn twig guard around young PKM-1 Moringa seedlings until 3 ft tall; (4) Pick peacock-proof intercrops (Turmeric, Ginger, Sesame, Banana, Fodder, Jackfruit, Mahogany).",
      standardFix: "Solar-powered ultrasonic / flashing LED bird repeller OR sound cannon (only if neighbours agree) + irregular daily human check-in walk by local helper.",
      estCost: "₹300–₹1,200 (reflective tape + saree strips + seedling guards)",
      tamilAction: "மயில் பாதுகாக்கப்பட்ட தேசியப் பறவை — எந்த தீங்கும் செய்யக் கூடாது! வரிசையில் பளபளக்கும் ரிப்பன், பழைய CD, காற்றில் அசையும் சீலைகள் கட்டவும். இளம் முருங்கை கன்றுகளுக்கு வலை/முள் பாதுகாப்பு வைக்கவும்."
    },
    {
      id: "def-nutrients",
      name: "Nutrient Deficiencies (K / N / Mg / Boron)",
      severity: "medium",
      where: "Old Leaves vs. New Spear",
      signs: "K: Orange/brown scorched tips on oldest leaves. N: Uniform pale yellow-green older leaves, thin stem. Mg: Bright yellow bands on old leaves with green V at base. Boron: Crinkled/fused/hooked tiny NEW leaves.",
      causes: "Imbalanced NPK, skipping potash/organic manure, heavy maize intercrop N draw, sandy soil leaching.",
      budgetFix: "Match fertilizer to leaf symptom: Potash (MOP) + Urea + SSP + farm-grown green manure. Cheap Magnesium Sulphate (₹25–35/kg) or Borax (50 g/palm/yr) only if confirmed.",
      standardFix: "Annual split schedule (Jun–Jul & Dec–Jan) + biennial soil test at KVK/Agri Dept.",
      estCost: "Included in nutrition budget",
      tamilAction: "பழைய ஓலை மஞ்சளானால் ஊட்டச்சத்து குறைபாடு இருக்கலாம் — புகைப்படம் அனுப்பி உறுதி செய்த பின் உரம் இடவும்."
    }
  ],

  // Integrated Farming & Side Income Models tailored to 25×25 ft spacing & monthly IT visits!
  intercrops: [
    {
      id: "ic-pulses",
      name: "Black Gram / Green Gram / Cowpea (உளுந்து / பாசிப்பயறு)",
      category: "Quick Cash + Soil Builder",
      stageSuitability: "Excellent right now (Years 2.5–5)",
      remoteScore: 9, // out of 10 for monthly-visit IT owner
      remoteLabel: "Very Remote-Friendly",
      spaceShareMax: 60,
      investmentPerAcre: 6000,
      revenueLowPerAcre: 16000,
      revenueHighPerAcre: 28000,
      monthsToHarvest: "2.5–3 months",
      waterNeed: "Low",
      labourNeed: "Low (sowing + 1 weeding + harvest)",
      pros: "Fixes free Nitrogen in soil, covers ground to choke weeds, quick cash return, low risk.",
      cons: "Watch pod-borer at flowering; need reliable timing for single harvest window.",
      tip: "Best low-risk first step before bigger investments. Leaves roots behind to feed your Siranjeevi palms!"
    },
    {
      id: "ic-greenmanure",
      name: "Sunnhemp / Daincha (சணப்பை — Green Manure)",
      category: "Budget Soil Builder",
      stageSuitability: "Best inside basins & strips anytime before rain",
      remoteScore: 10,
      remoteLabel: "Effortless (Zero Harvest)",
      spaceShareMax: 70,
      investmentPerAcre: 1200,
      revenueLowPerAcre: 3500, // saved fertilizer + weeding value
      revenueHighPerAcre: 6000,
      monthsToHarvest: "1.5 months (cut & mulch)",
      waterNeed: "Very Low",
      labourNeed: "Very Low",
      pros: "Cuts weeding bills, adds free Nitrogen & organic carbon, feeds beneficial microbes, softens soil.",
      cons: "No direct cash sale — returns value through stronger palms & lower urea/weeding costs.",
      tip: "Use inside basins (50 g seed/palm) or between rows during monsoons. Huge ROI per rupee spent!"
    },
    {
      id: "ic-banana",
      name: "Banana — Grand Naine / Rasthali / Karpooravalli (வாழை)",
      category: "Classic Coconut Intercrop",
      stageSuitability: "Strong right now (25×25 ft corridor!)",
      remoteScore: 6,
      remoteLabel: "Moderate (needs steady water)",
      spaceShareMax: 50,
      investmentPerAcre: 35000,
      revenueLowPerAcre: 75000,
      revenueHighPerAcre: 130000,
      monthsToHarvest: "10–12 months",
      waterNeed: "High (prefer drip)",
      labourNeed: "Medium (desuckering, propping, harvest)",
      pros: "Best proven cash earner in Aranthangi / Pudukkottai coconut farms; adds tons of moist biomass mulch after harvest.",
      cons: "Needs reliable irrigation & wind propping; shares K & water with palms — must feed banana separately so it doesn't starve palms!",
      tip: "Keep banana at least 6–7 ft away from coconut trunks. Start with just 25–30% of your plot first until watering is rock solid."
    },
    {
      id: "ic-turmeric",
      name: "Turmeric or Ginger (மஞ்சள் / இஞ்சி)",
      category: "High-Value Shade-Tolerant",
      stageSuitability: "Good now & gets BETTER as shade grows (Years 3–10+)",
      remoteScore: 7,
      remoteLabel: "Remote-Friendly (once planted)",
      spaceShareMax: 45,
      investmentPerAcre: 40000,
      revenueLowPerAcre: 80000,
      revenueHighPerAcre: 150000,
      monthsToHarvest: "8–9 months",
      waterNeed: "Medium",
      labourNeed: "Medium (rhizome prep & boiling/curing)",
      pros: "Loves partial coconut shade, stores well after drying (no panic selling!), low pest overlap with coconut.",
      cons: "Needs raised beds & good drainage (avoid heavy stagnant clay); rhizome seed cost is higher upfront.",
      tip: "Ideal once your palms pass year 3–4 and shade increases. Check local turmeric price & buyer before planting."
    },
    {
      id: "ic-moringa",
      name: "Border Drumstick / Moringa (முருங்கை) + Curry Leaf",
      category: "Border Hedge Income",
      stageSuitability: "Plant along fence/borders anytime",
      remoteScore: 8,
      remoteLabel: "Good (low daily care)",
      spaceShareMax: 20,
      investmentPerAcre: 4000,
      revenueLowPerAcre: 12000,
      revenueHighPerAcre: 26000,
      monthsToHarvest: "7–9 months (continuous)",
      waterNeed: "Low",
      labourNeed: "Low–Medium (picking every 10–15 days)",
      pros: "Uses wasted fence-line space, acts as windbreak, zero loss of coconut area, steady local market demand.",
      cons: "Needs pruning once a year to keep reachable; local picking arrangement required.",
      tip: "Plant PKM-1 / PKM-2 drumstick strictly on the OUTER boundary line, well outside coconut basins."
    },
    {
      id: "ic-beekeeping",
      name: "Honeybee Boxes (தேனீ வளர்ப்பு — 6–10 boxes)",
      category: "Passive Bonus + Higher Pollination",
      stageSuitability: "Best once palms begin flowering (~Year 3.5+)",
      remoteScore: 8,
      remoteLabel: "Very High (inspect 1–2× / month)",
      spaceShareMax: 100, // zero ground space lost!
      investmentPerAcre: 18000, // ~5 boxes × ~3,600
      revenueLowPerAcre: 20000,
      revenueHighPerAcre: 40000,
      monthsToHarvest: "4–6 months (seasonal honey)",
      waterNeed: "None (just shade & water dish)",
      labourNeed: "Very Low",
      pros: "ZERO land used, boosts coconut pollination & nut-setting by 10–15%!, pure extra income from honey.",
      cons: "Do NOT spray harsh chemical pesticides while bees are active (neem & organic timing only!).",
      tip: "Wait ~9–12 months until your Siranjeevi palms start pushing flower spathes, then start with 4–5 boxes from a trusted TN beekeeper."
    },
    {
      id: "ic-fodder",
      name: "CO-4 / Super Napier Fodder Grass (தீவனப் புல்)",
      category: "Low-Risk / Livestock Link",
      stageSuitability: "Good if local dairy farmers buy fodder",
      remoteScore: 8,
      remoteLabel: "Remote-Friendly (monthly cuts)",
      spaceShareMax: 35,
      investmentPerAcre: 5000,
      revenueLowPerAcre: 15000,
      revenueHighPerAcre: 30000,
      monthsToHarvest: "First cut 75 days, then every 45 days",
      waterNeed: "Medium–High",
      labourNeed: "Low",
      pros: "Chokes weeds completely, zero market spoilage if tied up with a neighbour dairy farm, produces compost value.",
      cons: "Must NOT plant inside palm basins (competes heavily for moisture & nutrients — leave 6 ft strip around palms!).",
      tip: "Only do this if you confirm a local dairy buyer OR keep your own cows/goats with trusted daily care."
    },
    {
      id: "ic-pepper",
      name: "Bush Pepper / Climbing Pepper & Cocoa (FUTURE Stage)",
      category: "Long-Term High-Profit (Years 6–7+)",
      stageSuitability: "NOT yet — wait until palms are 6–7+ yrs tall & shaded",
      remoteScore: 8,
      remoteLabel: "Great once established",
      spaceShareMax: 50,
      investmentPerAcre: 25000,
      revenueLowPerAcre: 65000,
      revenueHighPerAcre: 140000,
      monthsToHarvest: "3 years after planting pepper",
      waterNeed: "Medium",
      labourNeed: "Low–Medium",
      pros: "Gold-standard multi-tier model for mature Tamil Nadu coconut groves — huge profit per acre once canopy closes.",
      cons: "Too much direct hot sun & too short trunk right now at 2.5 years.",
      tip: "Bookmark this for 2030–2031! Right now protect your Siranjeevi trunk strength and build soil carbon."
    }
  ],

  // Weed Control Comparison Matrix
  weedMethods: [
    {
      id: "wm-ring-cover",
      name: "Manual Ring Weeding + Cover Crop (Recommended!)",
      cost2Acres: "₹2,500–₹4,000 / cycle",
      frequency: "2–3 times / year",
      soilHealth: "Excellent",
      rootSafety: "Very Safe",
      verdict: "BEST OVERALL",
      why: "Keep ONLY a clean 4–5 ft basin around each palm free of weeds. Between rows, let Sunnhemp/Cowpea grow to choke weeds naturally while feeding the soil."
    },
    {
      id: "wm-mulch",
      name: "Thick Mulching (Coir Pith / Husks / Dry Leaves)",
      cost2Acres: "₹0 (own leaves) to ₹6,000 (bulk coir pith)",
      frequency: "Top up once a year",
      soilHealth: "Excellent (+30–40% moisture saved!)",
      rootSafety: "Very Safe (keep 6 in. clear of trunk)",
      verdict: "BEST LONG-TERM",
      why: "Blocks sunlight from reaching weed seeds inside the basin AND cuts your summer watering need dramatically. Worth every rupee."
    },
    {
      id: "wm-power-weeder",
      name: "Brush Cutter / Power Weeder (Between Rows)",
      cost2Acres: "₹1,200–₹2,000 rent/fuel (or ~₹14k own machine)",
      frequency: "Every 6–8 weeks in rainy season",
      soilHealth: "Very Good (cut grass turns into mulch!)",
      rootSafety: "Moderate (stay 3 ft outside trunk!)",
      verdict: "GREAT FOR REMOTE OWNERS",
      why: "Fastest clean-up on a single monthly visit. Leaves chopped green grass right on top as free mulch. Instruct labour strictly: NO blades near young bark!"
    },
    {
      id: "wm-plough",
      name: "Shallow Tractor / Cultivator Ploughing",
      cost2Acres: "₹2,000–₹3,000 / pass",
      frequency: "1–2 times / year (center strip only)",
      soilHealth: "Fair (don't over-plough)",
      rootSafety: "Risky near palms (cuts surface feeding roots)",
      verdict: "CENTER STRIP ONLY",
      why: "Use strictly down the middle of your 25 ft corridor (stay 6 ft away from every palm row) when preparing land for intercrops like black gram/groundnut."
    },
    {
      id: "wm-herbicide",
      name: "Chemical Herbicide Spray (Glyphosate / Paraquat)",
      cost2Acres: "₹1,800–₹2,500",
      frequency: "Every 6–8 weeks",
      soilHealth: "Poor (kills earthworms & microbes)",
      rootSafety: "HIGH RISK (drift burns young green leaves & roots)",
      verdict: "AVOID",
      why: "Short-term illusion that leaves soil bare, hard-baked, and weaker every season — harder weeds return faster, plus drift damages Siranjeevi saplings & blocks organic/beekeeping options."
    }
  ],

  // 12-Month Contextual Calendar Rules (Aranthangi / Pudukkottai Coconut Belt, TN)
  seasonalPlan: [
    { month: 0, name: "January", season: "NE Post-Monsoon", focus: "Finish Dec–Jan fertilizer split (MOP+SSP+half Urea+Neem cake), clear mud collars, start pre-summer leaf/coir mulching.", reminders: ["Check termite drench 20-day follow-up", "Finish basin mulching before Feb heat"] },
    { month: 1, name: "February", season: "Early Summer", focus: "Begin steady irrigation rhythm before heat spikes. Check inner leaf axils for rhinoceros beetle (45–60 day naphthalene refill).", reminders: ["Refill naphthalene + sand in top 3 axils", "Increase watering frequency in sandy soil"] },
    { month: 2, name: "March", season: "Summer Heat", focus: "Water conservation mode! Protect young roots from drying out. Apply remaining half Urea split (130 g/palm) if moist & well-irrigated.", reminders: ["Moisture check 4 in. deep inside basins", "Watch for termite flare-ups in dry heat"] },
    { month: 3, name: "April", season: "Peak Summer", focus: "Consistent watering is #1 priority (never let basin crack). Check for Rugose Whitefly under fronds — spray water jet, NOT hard chemicals.", reminders: ["Refill naphthalene + sand (45–60 days)", "Verify labourers didn't let pump/drip stall"] },
    { month: 4, name: "May", season: "Pre-SW Monsoon", focus: "Clean out drainage channels & deepen outer bunds gently (never pile mud on collar). Plan FYM/compost procurement & green manure seeds (Sunnhemp).", reminders: ["Buy Sunnhemp/Cowpea seeds before June rain", "Inspect all 10 weak palms before monsoon"] },
    { month: 5, name: "June", season: "SW Monsoon Onset", focus: "1st BIG annual TNAU fertilizer split! Apply FYM/compost + 1st half of annual MOP, SSP, Urea + Neem cake. Sow Sunnhemp/Black gram intercrop.", reminders: ["Jun–Jul fertilizer split (1st half of year)", "Check FYM pit for white beetle grubs (Metarhizium)"] },
    { month: 6, name: "July", season: "SW Monsoon (Palm Birthday!)", focus: "Palm turns +1 year older! Step up fertilizer dose per TNAU age bracket (Year 3 → Year 4). Check palm height/girth & log progress.", reminders: ["Refill naphthalene + sand in crowns", "Update palm age & count in Farm Log"] },
    { month: 7, name: "August", season: "Mid-Year Growth", focus: "Incorporate flowering Sunnhemp into topsoil (free Nitrogen!). Check for Boron (crinkled new leaf) or Magnesium (yellow old leaf) symptoms.", reminders: ["Cut & tuck green manure at 45 days", "Apply Borax 50 g/palm ONLY if needed"] },
    { month: 8, name: "September", season: "Pre-NE Monsoon", focus: "Weed control with brush cutter/ring clean before heavy rain. Check for bole rot signs and ensure rainwater cannot sit touching trunk collars.", reminders: ["Refill naphthalene + sand before rains", "Open surface drains in low-lying rows"] },
    { month: 9, name: "October", season: "NE Monsoon Heavy Rain", focus: "Do NOT apply chemical Urea in heavy pouring rain (washes away!). Watch closely for bud rot / foul-smelling central spears.", reminders: ["Inspect central spears after big rainstorms", "Check drainage so water flows away from base"] },
    { month: 10, name: "November", season: "NE Monsoon Peak", focus: "Spot-check weak palms & termite mounds (new mounds appear easily in soft wet soil). Plan Dec–Jan fertilizer stock at PACCS cooperative.", reminders: ["Buy Urea/MOP/SSP from cooperative early", "Refill neem cake + sand in crowns"] },
    { month: 11, name: "December", season: "NE Monsoon Transition", focus: "2nd BIG annual TNAU fertilizer split! Apply Neem cake + MOP + SSP + Urea (after rain calms & soil is moist). Review yearly farm spend & bearing onset.", reminders: ["Dec–Jan fertilizer split (2nd half of year)", "Export next year's Google Calendar reminders"] }
  ]
};
