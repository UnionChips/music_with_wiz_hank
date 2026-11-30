# Complete setup

## Pieces

- **Lesson UI** (`client`) at http://localhost:3000. Ask Wiz Hank sits on the lesson page and calls only `/api/wiz-hank`.
- **API** (`backend`) at http://localhost:3001 on the host (port 3000 inside Compose).
- **Tutor**, chosen with `AI_PROVIDER`:
  - `modular_cloud` — Modular Cloud at `https://api.modular.com/v1` (default)
  - `max` — optional self-hosted `modular/max-full` chat server
  - `bedrock` — AWS Bedrock Claude, unchanged request shape
- **Audio** — JavaScript synth in the browser and in `mojoKernelWrapper.js`. MAX does not synthesize lesson audio.
- **MySQL** — signup storage. Songs are loaded from the catalog in code.

## Windows

```bat
copy .env.example .env
notepad .env
docker compose up --build
```

Put the real key in `MODULAR_API_KEY`. Keep `.env` local. `.gitignore` already excludes it.

Open a lesson. The panel shows the song and the section at the playhead. Questions go to the catalog entry for that song, so the answer is about the piece the student is practicing.

## Provider details

Modular Cloud uses the OpenAI Node SDK:

```js
new OpenAI({
  baseURL: process.env.MODULAR_BASE_URL || 'https://api.modular.com/v1',
  apiKey: process.env.MODULAR_API_KEY,
});
```

Default model: `nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B`. It is listed as a shared text model at https://docs.modular.com/models. On 30 November 2026 Modular priced it at $0.06 / $0.16 per million input / output tokens.

Self-hosted MAX, only when you ask for it:

```bat
docker compose --profile max up --build
```

That starts `modular/max-full` with `LiquidAI/LFM3-1.7B` and `--devices=cpu`. Set `AI_PROVIDER=max`. A GPU is optional (`MAX_DEVICES=gpu:0`).

Bedrock, only when `AI_PROVIDER=bedrock` and real AWS keys are set. Placeholder values such as `your_aws_access_key` count as not configured.

## Songs

Four and Take Five are unchanged. Guide-tone and TODO-melody charts are passed to the tutor with that description, so it should not invent a copyrighted head.

## More detail

- [MAX_SETUP.md](MAX_SETUP.md) — Modular Cloud and the optional MAX service
- [MAX_DOCKER_INTEGRATION.md](MAX_DOCKER_INTEGRATION.md) — Compose profile
- [WIZ_HANK_SETUP.md](WIZ_HANK_SETUP.md) — Bedrock option
- [QUICKSTART.md](QUICKSTART.md) — shortest path
