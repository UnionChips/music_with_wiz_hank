# Ask Wiz Hank: Modular Cloud and optional MAX

Lesson audio is the JavaScript synth. This page is only about the tutor.

## Default: Modular Cloud

Modular Cloud is a hosted OpenAI-compatible API.

1. Copy `.env.example` to `.env`.
2. Set `MODULAR_API_KEY` to your key. Do not commit `.env`.
3. Leave `AI_PROVIDER=modular_cloud`.
4. Run `docker compose up --build`.

The backend uses the official `openai` Node SDK with:

- `baseURL`: `MODULAR_BASE_URL`, default `https://api.modular.com/v1`
- `apiKey`: `MODULAR_API_KEY`
- `model`: `MODULAR_MODEL`, default `nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B`

That model is on Modular's shared endpoint list (text in, text out). On 30 November 2026 its published price was $0.06 / $0.16 per million input / output tokens, the cheapest shared chat model on modular.com. Docs: https://docs.modular.com/models and https://docs.modular.com/quickstart.

If the key is missing or still the placeholder `your_modular_api_key`, Ask Wiz Hank returns a friendly **AI not configured** message. The rest of the studio keeps running.

## Optional: self-hosted MAX

Use this only when you want the tutor to run on a MAX server instead of Modular Cloud. The studio machines have no NVIDIA GPU, so the Compose service runs on CPU.

```bat
docker compose --profile max up --build
```

What that service is:

- Name: `max` (the old `max-amd` service had no image and is gone)
- Image: `modular/max-full:latest` (official hardware-agnostic MAX container)
- Model: `LiquidAI/LFM3-1.7B` (small text chat model, `Lfm3ForCausalLM`)
- Device: `--devices=cpu` via `MAX_DEVICES` (set `MAX_DEVICES=gpu:0` on a GPU machine)
- API: `http://max:8000/v1/chat/completions`
- Health: `http://127.0.0.1:8000/v1/health`

Plain `docker compose up` does not start this container.

Point the tutor at it:

```
AI_PROVIDER=max
MAX_BASE_URL=http://max:8000/v1
MAX_MODEL=LiquidAI/LFM3-1.7B
```

The first start downloads the model into a Docker volume. A Hugging Face token is only needed for gated models (`HF_TOKEN` in `.env`). LFM3-1.7B is a chat model. It does not turn fingerings into audio.

## What MAX is not

MAX does not synthesize violin or guitar audio, and Gemma does not either. There is no `/generate` audio path. `maxAudioBridge.js` renders WAVs with the JavaScript synth in `mojoKernelWrapper.js`. The lesson page plays notes in the browser the same way.

## Windows

```bat
copy .env.example .env
notepad .env
docker compose up --build
```

Open http://localhost:3100, start a lesson, and use Ask Wiz Hank. The API on the host is http://localhost:3200.
