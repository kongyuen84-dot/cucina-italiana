# ☀ Mercato del Sole — Giro d'Italia in Cucina

A cozy 16-bit pixel-art **Italian Market Order & Cooking Mama Kitchen Study Game** built for zero-beginner Italian learners (with trilingual **English / Hong Kong Cantonese 粵語 / Italiano** scaffolding, interactive cooking mini-games, and `it-IT` voice synthesis).

## ✨ Highlights

### 1. 🇮🇹 Passaporto Gastronomico (Italian Culinary Passport Title Screen)
- Open a vintage two-page 16-bit Italian passport book with an interactive SVG map of Italy.
- **Freely choose any of the 6 Italian cities** as your starting stop — click any city pin to preview its local specialties, read its cultural note, and hear its regional Italian greeting.
- Switch your guide language live right on the passport cover (`粵語 廣東話` | `English` | `Italiano`) and track your **6 City Stamps** and **16 Unlocked Recipes**.

### 2. 🗺️ Giro d'Italia in Cucina (6-City Culinary Road Trip)
Travel across Italy in any order, earning city stamps and transforming your kitchen's sky gradient, striped market awning, and wooden city nameplate:

| City | Region | Stamp | Regional Specialties |
| --- | --- | --- | --- |
| **Roma** | Lazio | 🏛️ | Espresso, Bruschetta, Carbonara |
| **Milano** | Lombardia | ⛪ | Cappuccino, Risotto ai Funghi, Panna Cotta |
| **Napoli** | Campania | 🌋 | Insalata Caprese, Pasta al Pomodoro, Frittata |
| **Bologna** | Emilia-Romagna | 🥖 | Focaccia al Rosmarino, Tagliere, Bruschetta |
| **Venezia** | Veneto | 🚤 | Tiramisù, Affogato al Caffè, Espresso |
| **Palermo** | Sicilia | 🍊 | Spremuta d'Arancia, Cannoli Siciliani, Gelato |

### 3. 🌳 Albero della Cucina (Ingredient & Technique Skill Tree)
Unlock **16 authentic Italian recipes** across **4 culinary branches** using the coins (`₤`) you earn from serving customers:
- **Bar & Caffè (`bevande`)**: Espresso → Cappuccino → Spremuta & Affogato *(cross-branch with Gelato)*
- **Pane & Antipasti (`antipasti`)**: Bruschetta → Caprese → Focaccia & Tagliere
- **Padella & Primi (`primi`)**: Frittata → Pasta al Pomodoro → Carbonara & Risotto
- **Pasticceria & Dolci (`dolci`)**: Gelato → Panna Cotta → Cannoli → Tiramisù *(cross-branch ultimate with Cappuccino)*

### 4. 🍳 5 Hands-On Cooking Mama Mini-Games
Every recipe is prepared through 1–3 tactile 16-bit kitchen mini-games supporting **both mouse/touch and keyboard**:
- **Taglia!** (`TA-glia` · Slice / 切開) — Swipe across dotted cut lines on the wooden cutting board.
- **Mescola!** (`ME-sco-la` · Stir / 攪拌) — Stir the simmering tomato sauce in circular motions in the copper pot.
- **Gira!** (`GI-ra` · Flip / 反面) — Time your skillet flip in the golden sweet-spot zone.
- **Versa!** (`VER-sa` · Pour / 斟倒) — Hold to pour Moka espresso or olive oil to the golden target line.
- **Spolvera!** (`SPOL-ve-ra` · Sprinkle / 撒上) — Tap dish zones evenly to dust Parmigiano, herbs, or cocoa.

### 5. 🗣️ Zero-Beginner Italian Learning & 16-Bit Audio
- **Trilingual UI & Glosses (`EN` | `粵語` | `IT`)**: Inline word-by-word gloss chips (`glossTokens`) and beginner translations under customer orders, plus pronunciation hints under every workbench station.
- **🔔 Scusi? Bell**: Ring the brass bell anytime for a slower Italian clarification (`rate: 0.80`) and a patience boost.
- **📖 Quaderno Italiano**: 31-entry trilingual vocabulary & grammar notebook (16 dishes + 5 cooking verbs + 10 market phrases) with clickable `🔊` `it-IT` pronunciation.
- **Procedural 16-Bit Audio**: Custom WebAudio kitchen SFX (chop, stir, sizzle/flip, pour, sprinkle, bell, café chime, Perfetto/Bene/Peccato fanfares) and a cozy Italian mandolin/guitar loop.

---

## 🎮 Controls

| Input | Action |
| --- | --- |
| **Click Customer / `1` `2` `3`** | Select active market order & replay Italian voice |
| **Click Station / `Space` / `Enter`** | Start next Cooking Mama step (or Serve when plated) |
| **Click Brass Bell / `B`** | Ring `Scusi?` bell for slower Italian clarification |
| **Click 🌳 Skill Tree / `T`** | Open / close *Albero della Cucina* Skill Tree |
| **Click 🗺️ Map or City Badge / `M`** | Open / close *Giro d'Italia* Italy Map |
| **Mouse / Touch / Arrows / `Space`** | Play active Cooking Mama mini-game (`Esc` to cancel) |

---

## 📁 Project Structure

```text
mercato-del-sole/
├── index.html                      # Root redirect to game/index.html
├── ga.json                         # Game-Anything native manifest
├── requirements.json               # Game requirements contract
└── game/
    ├── index.html                  # Passaporto title screen, HUD, canvas & modals
    ├── style.css                   # 16-bit cozy terracotta/cream/gold styling
    └── src/
        ├── main.js                 # Browser entrypoint, UI bindings & game loop
        ├── engine/
        │   ├── contract.js         # Shared IDs, phases, actions, events & palette
        │   ├── simulation.js       # Deterministic headless-safe game simulation
        │   └── ga-bridge.js        # window.__GA__ automation/inspection bridge
        ├── data/
        │   ├── recipes.js          # 16 Italian recipes across 4 categories
        │   ├── italy-tour.js       # 6 Italian regions, stamps, themes & notes
        │   ├── skill-tree.js       # 4-branch Albero della Cucina skill tree
        │   ├── italian-curriculum.js # Order generator, glossTokens & 31 Quaderno entries
        │   └── i18n.js             # Trilingual EN / 粵語 / IT UI strings
        ├── cooking/
        │   ├── cooking-contract.js # 480x300 canvas contract & scoring helpers
        │   ├── registry.js         # Mini-game registry
        │   └── minigames/          # taglia.js, mescola.js, gira.js, versa.js, spolvera.js
        ├── render/
        │   ├── pixel-sprites.js    # 16x16 offscreen-baked pixel-art sprite atlas
        │   └── kitchen-renderer.js # Serving window, regional themes & workbench renderer
        └── audio/
            ├── sound-engine.js     # Procedural 16-bit WebAudio SFX & BGM
            └── speech-voice.js     # it-IT Web Speech API with melodic blip fallback
```

---

## 🌐 Play Online (GitHub Pages)

Play directly in your browser (no install needed):
- **https://kongyuen84-dot.github.io/cucina-italiana/**

---

## 🚀 How to Run Locally

- **Windows 1-Click**: Double-click `play.bat` (starts a zero-dependency local server via `node serve.mjs` and opens the game in your browser).
- **CLI (macOS / Linux / Windows)**:

```bash
node serve.mjs
# or: python -m http.server 8080
```

Then open `http://127.0.0.1:8080/game/index.html` in your browser.
