# Docker Compose and optional MAX

## Everyday start

Modular Cloud is the tutor. Nothing in the default Compose file downloads a model.

Windows:

```bat
copy .env.example .env
```

Put `MODULAR_API_KEY` in `.env`, then:

```bat
docker compose up --build
```

Services that start:

- `client` — lesson UI on http://localhost:3100
- `backend` — API on http://localhost:3200
- `mysql` and `phpmyadmin`

The Ask Wiz Hank panel calls only `POST /api/wiz-hank`.

## Optional MAX profile

The `max` service is gated by the Compose profile `max`. It replaces the old `max-amd` service, which had no `image` and could not start.

```bat
docker compose --profile max up --build
```

```yaml
max:
  profiles: ["max"]
  image: modular/max-full:latest
  command:
    - --model
    - ${MAX_MODEL:-LiquidAI/LFM3-1.7B}
    - --devices
    - ${MAX_DEVICES:-cpu}
    - --host
    - 0.0.0.0
    - --port
    - "8000"
```

Model weights and the MAX cache are Docker named volumes (`huggingface-cache`, `max-cache`), not `~/` paths.

`modular/max-full` is the official MAX container that runs on CPU or on AMD and NVIDIA GPUs. `--devices=cpu` is the default here because the studio machines have no NVIDIA GPU. Set `MAX_DEVICES=gpu:0` if a GPU is available.

Set `AI_PROVIDER=max` so the backend sends chat completions to `http://max:8000/v1`. The local server does not need a cloud API key.

## Audio

Lesson audio stays in the JavaScript synth. The MAX container is a chat server. It is not in the audio path.
