# System overview

Wiz Hank's Studio has three separate jobs:

1. **Lessons** — the React page and the song catalog (Four, Take Five, and the other songs).
2. **Tutor** — Ask Wiz Hank, `POST /api/wiz-hank`, Modular Cloud by default.
3. **Audio** — the JavaScript synth. Not MAX, and not Gemma.

Start on Windows with a `.env` file that holds `MODULAR_API_KEY`, then `docker compose up --build`. Details are in [README.md](README.md).

Self-hosted MAX is optional and off unless you pass `--profile max`. It serves a small chat model (`LiquidAI/LFM3-1.7B`) on CPU. It does not render lesson audio.

Bedrock remains available with `AI_PROVIDER=bedrock`.
