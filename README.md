# Wiz Hank's Studio

Practice songs with Wiz Hank. The lesson page plays notes with a JavaScript synthesizer. An optional **Ask Wiz Hank** tutor can answer questions about the song you are practicing.

The tutor talks to `POST /api/wiz-hank`. By default that call goes to [Modular Cloud](https://docs.modular.com/quickstart), Modular's hosted OpenAI-compatible API at `https://api.modular.com/v1`.

## What runs the tutor

Set `AI_PROVIDER` in `.env`:

| Value | Where answers come from |
| --- | --- |
| `modular_cloud` | Modular Cloud (the default) |
| `max` | A self-hosted MAX server you start yourself |
| `bedrock` | AWS Bedrock Claude, same request as before |

With no API key set, the studio still starts. Ask Wiz Hank replies with **AI not configured** instead of crashing.

The default Modular Cloud model is `nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B` (Nemotron 3.5 Lightning). It is a shared text chat model on [Modular's model list](https://docs.modular.com/models). On 30 November 2026 Modular priced it at $0.06 per million input tokens and $0.16 per million output tokens, the lowest shared chat rate on [modular.com](https://www.modular.com/). Change it with `MODULAR_MODEL`.

## Windows setup

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) and leave it running.
2. In this folder, copy the example env file. In PowerShell or Command Prompt:

```bat
copy .env.example .env
```

3. Open `.env` in Notepad. Replace `your_modular_api_key` with a key from your Modular account. Leave the file on this computer. Do not commit it. `.env` is already in `.gitignore`.
4. Start the studio:

```bat
docker compose up --build
```

5. Open [http://localhost:3000](http://localhost:3000), choose a song, and use **Ask Wiz Hank** on the lesson page.

`docker compose up` does not start a GPU or a local model. Lesson audio is the JavaScript synth already in the app.

## Ask about the current song

The lesson panel sends the song id and the section at the playhead to `/api/wiz-hank`. The backend loads that song from the catalog (title, key, tempo, section, and a short list of the catalog notes) and includes it in the tutor prompt. Four and Take Five stay the same songs. If a chart says the melody is still TODO, or the notes are guide tones, the tutor is told not to invent the melody.

```bash
curl -X POST http://localhost:3001/api/wiz-hank \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What should I listen for?","songId":"four","sectionId":"a"}'
```

Inside Docker the API is on port 3000. From the Windows host, Compose publishes it on port 3001. The lesson page uses the web app on port 3000, which forwards `/api` to the backend.

The response looks like:

```json
{
  "success": true,
  "configured": true,
  "wizHank": {
    "speech": "...",
    "exercise": { "title": "...", "description": "...", "fingering": "...", "tempo_bpm": 80, "key": "Gb major", "duration_bars": 4, "focus_area": "..." },
    "encouragement": "..."
  }
}
```

## Optional: self-hosted MAX

MAX is a later option for a machine that should run the chat model itself. It is not the audio engine. The official image is `modular/max-full`, serving `LiquidAI/LFM3-1.7B` (a small text model) on CPU unless you change `MAX_DEVICES`.

```bat
docker compose --profile max up --build
```

Then set `AI_PROVIDER=max` in `.env` and start again. See [MAX_SETUP.md](MAX_SETUP.md).

## Optional: AWS Bedrock

Set `AI_PROVIDER=bedrock` plus `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`. The tutor then calls Claude on Bedrock (`anthropic.claude-3-5-sonnet-20241022`) the same way it did before. See [WIZ_HANK_SETUP.md](WIZ_HANK_SETUP.md).

## Audio

Notes in the lesson are played by the JavaScript synth in the browser. `POST /api/generate-audio` uses the same JavaScript synth on the server (`mojoKernelWrapper.js`). Modular MAX does not generate those WAVs.

## Songs and other features

The song catalog is unchanged, including Four and Take Five. Guitar lessons still use `POST /api/robotiar-wizard`.

## Tests

From `backend/`:

```bash
npm install
npm test
```
