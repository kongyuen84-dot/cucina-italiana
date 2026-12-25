# ☀ Mercato del Sole — Italian Cooking Mama Study Game

Built on the 16-bit pixel-art foundation of `mercado-del-sol`, adapted for **Italian (`it-IT`)** with a modular **Cooking Mama** kitchen mini-game system designed for collaborative development with a local LLM (**Qwen 4 35B**).

## 🎮 Run Locally

```powershell
python -m http.server 8080
# or: npx serve .
```

Open `http://localhost:8080/game/` and click **`🍳 Cucina`** (or press **`K`**) to open the **Cucina Mama** Italian verb mini-game station!

## 🤖 Local Model Workflow (Qwen 4 35B)

See [local-model-tasks/README.md](local-model-tasks/README.md) for the exact task briefs and minimal context files to hand to Qwen 4 35B.

After Qwen writes or updates any task file, verify immediately with:

```powershell
node scripts/verify-local-tasks.mjs
```
