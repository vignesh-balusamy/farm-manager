# Vignesh's Farming Assistant

Offline-first Progressive Web App (PWA) for managing Vignesh's Siranjeevi coconut farm (Koothangudi / Kovilvayal Revenue Village, Aranthangi Taluk, Pudukkottai, Tamil Nadu) remotely with monthly visits.

## Features
- **Today & Reminders**: Urgent alerts (mud collar removal, statutory Urea MRP guardrail), priority checklist with Tamil labour lines, 12-month seasonal calendar, and one-click `.ics` export to Google / Phone Calendar.
- **Trees & Photos**: 170-palm physical tagging map (`R1-P01`…`R10-P17`), ribbon colour status, active issue toggles, offline compressed phone camera photo timeline (IndexedDB), and Tamil WhatsApp task export.
- **Ask Farm Teacher & Symptom Triage**: Interactive TNAU/CPCRI-grounded advice engine tailored to live palm count, age, season, and budget mode.
- **Smart Calculators**: Half-yearly MOP + SSP + Urea budget calculator (vs. `10:26:26`) and season-aware watering/mulching advisor.
- **Integrated Farming & Income**: Past intercrop results (`+₹25,000` combined net profit over cultivation cost), Multi-Crop Tracker (`Coconut` + `PKM-1 Moringa NE row`), remote-friendly ratings, and conservative 2-acre simulator for `25×25 ft` spacing.
- **Weed Control, Maintenance & Farm School**: Practical lessons (including *Why Potash Is King*), pest/disease library, and safe IPM guidance (stop Monocrotophos!).
- **Expenses & Tamil Labour Sheet**: Full real-world ledger (`₹2,02,200` spent + Dec 27 planned items), one-time vs. running breakdown, and one-click WhatsApp Tamil instruction generator.
- **Works Offline**: Installable PWA (`manifest.json` + `sw.js`) — add to your Android/iOS home screen after opening on HTTPS!

## Hosting on GitHub Pages (Free)
1. Create a new public repository on GitHub, e.g. `vignesh-farming-assistant`.
2. Push this folder to the `main` branch.
3. Go to **Settings → Pages → Build and deployment**:
   - Source: **Deploy from a branch**
   - Branch: **`main`**, folder **`/ (root)`** → **Save**.
4. Wait ~1 minute — your app will be live at `https://<your-username>.github.io/<repo-name>/`.
5. Open that URL on your phone in Chrome → menu (`⋮`) → **Add to Home screen** / **Install app** for offline village use.

## Privacy Note
Your farm profile, checklist progress, expenses, and chat history are stored locally in your own browser (`localStorage`) — nothing is sent to any external server. Use **Farm Profile → Export Backup JSON** to back up your data.
