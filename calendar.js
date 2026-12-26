// Thennai Guru — Real Google/Apple/Android Calendar (.ics) Reminder Export
// Generates concrete 12-month reminders timed to the user's monthly visit day!

window.CalendarExporter = {
  pad(n) {
    return String(n).padStart(2, "0");
  },

  fmtDate(date) {
    return (
      date.getFullYear() +
      this.pad(date.getMonth() + 1) +
      this.pad(date.getDate())
    );
  },

  fmtTimestamp(date) {
    return (
      date.getUTCFullYear() +
      this.pad(date.getUTCMonth() + 1) +
      this.pad(date.getUTCDate()) +
      "T" +
      this.pad(date.getUTCHours()) +
      this.pad(date.getUTCMinutes()) +
      this.pad(date.getUTCSeconds()) +
      "Z"
    );
  },

  escapeIcs(text) {
    return String(text || "")
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  },

  addDays(date, days) {
    const d = new Date(date.getTime());
    d.setDate(d.getDate() + days);
    return d;
  },

  buildEvents(profile, customTasks = []) {
    const now = new Date();
    const visitDay = Math.min(Math.max(parseInt(profile.visitDayOfMonth, 10) || 28, 1), 28);
    const active = profile.activePalms || 160;
    const events = [];

    // 1. Immediate urgent reminders from today
    const urgentSteps = [
      {
        offset: 1,
        summary: "URGENT: Verify mud removed from all palm collars",
        desc: `Confirm labourers cleared 0.5–1 ft piled mud around all ${active} Siranjeevi palm bases (collar exposed, no tool cuts). Ask for 3 WhatsApp photos.`
      },
      {
        offset: 3,
        summary: "TERMITE TREATMENT: Drench affected palms + break mounds",
        desc: "Apply Chlorpyrifos 20 EC @ 2.5–3 ml/L water (2–3 L/palm) around cleaned basin of affected & nearby palms. Wear gloves/mask."
      },
      {
        offset: 5,
        summary: "RHINOCEROS BEETLE: Fill top 3 inner leaf axils",
        desc: "Hook out visible beetles with GI wire, then place 3–4 naphthalene balls + fine dry sand in top 3 innermost leaf axils (lasts 45–60 days)."
      },
      {
        offset: 23,
        summary: "FOLLOW-UP: Check termites (20-day re-drench if still active)",
        desc: "Inspect previously termite-attacked palms and ask labour for close-up collar photos. Repeat drench only if fresh mud tubes appear."
      }
    ];

    urgentSteps.forEach((u, i) => {
      events.push({
        uid: `thennai-urgent-${i}-${this.fmtDate(now)}@farmadvisor`,
        date: this.addDays(now, u.offset),
        summary: u.summary,
        description: u.desc,
        alarmHoursBefore: 12
      });
    });

    // 1b. Specific Dated Farm Reminders (Jan 2027)
    events.push({
      uid: `vignesh-moringa-prep-20270123@farmmanager`,
      date: new Date(2027, 0, 23),
      summary: "PREP (1 wk before): Buy PKM-1 Moringa seeds + Border Drip quote",
      description: "Buy 1 packet certified PKM-1 seed (~₹300–₹600 covers 14–28 plants along North–South 14 gaps) + get peacock seedling guard mesh. Also ask local drip dealer for 16 mm lateral quote for dry border rows (R14, R15 Jackfruit, West/South Mahogany, Moringa).",
      alarmHoursBefore: 24
    });
    events.push({
      uid: `vignesh-moringa-plant-20270130@farmmanager`,
      date: new Date(2027, 0, 30),
      summary: "PLANT TODAY: PKM-1 Moringa (14–28 plants between coconut palms)",
      description: "15 rows = 14 gaps (25 ft each) → 14 plants at 1/gap (~12.5 ft from coconuts) OR 28 plants at 2/gap (~8.5 ft from coconuts). Prep 1.5 ft pits (FYM + 100g neem cake + 50g SSP), sow 2 seeds/pit, install peacock guard immediately! Pinch tip at ~3 ft height later.",
      alarmHoursBefore: 24
    });
    events.push({
      uid: `vignesh-border-drip-20270205@farmmanager`,
      date: new Date(2027, 1, 5),
      summary: "WATER PLAN: Install/finalize Drip Irrigation for dry border rows",
      description: "Dry border soil alert: plan single 16 mm drip lateral + ball valve from R6-C2 borewell/PVC riser for West Mahogany (R5–R15), South Mahogany + R15 Jackfruit, elevated R14 hard soil, and new PKM-1 Moringa row before peak Mar–May heat.",
      alarmHoursBefore: 24
    });

    // 1c. User-Added Custom Reminders & Plans (with dueDate)
    (customTasks || []).forEach((t) => {
      if (!t.dueDate || t.done) return;
      const parts = String(t.dueDate).split("-").map(Number);
      if (parts.length !== 3 || !parts[0]) return;
      const dt = new Date(parts[0], parts[1] - 1, parts[2]);
      events.push({
        uid: `${t.id || "custom-" + Date.now()}@farmmanager`,
        date: dt,
        summary: `[${String(t.category || "Farm").toUpperCase()}] ${t.title}`,
        description: [t.steps || "", t.tamil ? `Tamil: ${t.tamil}` : ""].filter(Boolean).join("\n"),
        alarmHoursBefore: 24
      });
    });

    // 2. 12 Monthly Farm Visit Checklists
    const plans = window.FARM_DATA.seasonalPlan;
    for (let m = 0; m < 12; m++) {
      const target = new Date(now.getFullYear(), now.getMonth() + m, visitDay);
      if (target <= now) {
        target.setMonth(target.getMonth() + 1);
      }
      const plan = plans[target.getMonth()];
      events.push({
        uid: `thennai-visit-${m}-${this.fmtDate(target)}@farmadvisor`,
        date: target,
        summary: `Farm Visit (${plan.season}): ${plan.name} Coconut Check`,
        description: `Action focus for ${active} Siranjeevi palms:\n${plan.focus}\n\nCheck:\n- ${plan.reminders.join("\n- ")}\n- Palm collars clear & dry\n- Basin moisture 4 in. deep\n- Borewell (R6-C2) & Motor Panel (R4-C3)\n- Log expenses & photos in Vignesh's Farm Manager.`,
        alarmHoursBefore: 48
      });

      // Prep reminder 3 days before monthly trip
      events.push({
        uid: `thennai-prep-${m}-${this.fmtDate(target)}@farmadvisor`,
        date: this.addDays(target, -3),
        summary: `Prep for Farm Visit: Confirm inputs & labour (${plan.name})`,
        description: `Before leaving Bangalore: call supervisor to confirm labour availability, check Uzhavan app for PACCS Urea stock (₹266.50 MRP!), and pack PPE/naphthalene if due.`,
        alarmHoursBefore: 12
      });
    }

    // 3. Every-50-days Naphthalene / Crown Protection Cycle (7 cycles = ~1 yr)
    for (let c = 1; c <= 7; c++) {
      const dt = this.addDays(now, c * 50);
      events.push({
        uid: `thennai-rhino-${c}-${this.fmtDate(dt)}@farmadvisor`,
        date: dt,
        summary: "RHINO BEETLE: Refill Naphthalene + Sand in inner axils",
        description: `50-day prophylactic refill for ${active} palms: put 3–4 naphthalene balls + fine dry sand into top 3 inner leaf axils around the central spear.`,
        alarmHoursBefore: 24
      });
    }

    return events;
  },

  generateICS(profile, customTasks = []) {
    const events = this.buildEvents(profile, customTasks);
    const stamp = this.fmtTimestamp(new Date());
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Vignesh's Farm Manager//Siranjeevi Coconut Farm Advisor//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:Vignesh's Farm Manager Reminders",
      "X-WR-TIMEZONE:Asia/Kolkata"
    ];

    events.forEach((ev) => {
      const dStart = this.fmtDate(ev.date);
      const dEnd = this.fmtDate(this.addDays(ev.date, 1));
      lines.push("BEGIN:VEVENT");
      lines.push(`UID:${ev.uid}`);
      lines.push(`DTSTAMP:${stamp}`);
      lines.push(`DTSTART;VALUE=DATE:${dStart}`);
      lines.push(`DTEND;VALUE=DATE:${dEnd}`);
      lines.push(`SUMMARY:${this.escapeIcs(ev.summary)}`);
      lines.push(`DESCRIPTION:${this.escapeIcs(ev.description)}`);
      lines.push("BEGIN:VALARM");
      lines.push(`TRIGGER:-PT${ev.alarmHoursBefore || 24}H`);
      lines.push("ACTION:DISPLAY");
      lines.push(`DESCRIPTION:${this.escapeIcs(ev.summary)}`);
      lines.push("END:VALARM");
      lines.push("END:VEVENT");
    });

    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  },

  downloadICS(profile, customTasks = []) {
    const content = this.generateICS(profile, customTasks);
    const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vignesh-farming-assistant-reminders.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};
