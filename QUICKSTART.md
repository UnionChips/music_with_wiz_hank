# Quick start

Windows, Docker Desktop, PowerShell. The lesson UI is published on port **3100** and the API on port **3200** (`compose.override.yaml`). Inside the containers both still listen on port 3000.

There is also a static demo, with no Docker: https://unionchips.github.io/music_with_wiz_hank/

## Start

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) and wait until it is running. Use Linux containers.
2. From this folder, copy the env example and add your key. Do not commit `.env`.

```powershell
Copy-Item .env.example .env
notepad .env
```

Set `MODULAR_API_KEY`. Leave `AI_PROVIDER=modular_cloud`.

3. Build and start:

```powershell
docker compose up --build
```

4. Open http://localhost:3100, choose **Viotin**, and start **Four (Miles Davis)**. Use **Ask Wiz Hank** on the lesson page. The lesson screen shows melody notes and lyrics, not a chord grid. A melody you are licensed to play stays in the gitignored file `client/src/songs/local/four.melody.json`. See the README section "Your own Four melody", then run `docker compose up --build` again.

Without a key, that panel says **AI not configured** and the lesson still plays. Notes come from the browser synthesizer.

## What you get

- Song lessons, including Four and Take Five
- Browser playback from the JavaScript synth
- Ask Wiz Hank on Modular Cloud, using the current song and section
- Optional local MAX chat server (not audio): `docker compose --profile max up --build`
- Optional Bedrock tutor: `AI_PROVIDER=bedrock` plus AWS keys

The MAX profile uses the official `modular/max-full:latest` image, model `LiquidAI/LFM3-1.7B`, and `--devices cpu` unless `MAX_MODEL` or `MAX_DEVICES` in `.env` say otherwise. Plain `docker compose up` does not start it.

## Check the tutor

From the host, the API is on port 3200. In PowerShell, `curl` is an alias for `Invoke-WebRequest` and will not accept the flags below. Use `Invoke-RestMethod`:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3200/api/wiz-hank -ContentType 'application/json' -Body '{"prompt":"What am I practicing?","songId":"four","sectionId":"a"}'
```

`curl.exe` is the real curl and also works:

```powershell
curl.exe -X POST http://localhost:3200/api/wiz-hank -H "Content-Type: application/json" -d "{\"prompt\":\"What am I practicing?\",\"songId\":\"four\",\"sectionId\":\"a\"}"
```

The page on port 3100 proxies `/api` to the backend inside Docker. You do not point the browser at port 3200.

## Stop

In the window that is running Compose, press Ctrl+C, then:

```powershell
docker compose down
```

## Troubleshooting

**Docker says it cannot connect to the daemon.** Open Docker Desktop and wait until the engine is running, then run the command again.

**`service "max-amd" has neither an image nor a build context`.** That service was removed. Pull this `main` and run `docker compose up --build`. The optional chat server is the `max` service, and only with `--profile max`.

**The browser on port 3000 does nothing.** Port 3000 is the optional Traefik profile, not the studio. The UI is http://localhost:3100. The API is http://localhost:3200. phpMyAdmin is http://localhost:18080.

**A port is already in use.** Something else is bound to 3100, 3200, 18080, or (with the MAX profile) 8000. Stop that program, or change the left-hand port in `compose.override.yaml`.

**`docker compose up` without `--build` looks old.** Compose reuses images already on the machine. `compose.override.yaml` mounts `client/src`, `client/index.html`, and `client/public`, so those UI files update without a rebuild. Backend code, `package.json`, and Dockerfile changes stay on the old image until you run `docker compose up --build`. After you edit `.env`, recreate the backend so it picks up the new variables: `docker compose up --build`.

**Ask Wiz Hank says AI not configured.** `MODULAR_API_KEY` in `.env` is empty or still `your_modular_api_key`. The rest of the studio is fine.

**The MAX profile is slow or huge.** The first start pulls `modular/max-full` and downloads the chat model into the named volumes `huggingface-cache` and `max-cache`. Leave this profile off for a demo. `HF_TOKEN` is optional and only needed for a gated Hugging Face model. This container does not synthesize lesson audio. On Docker Desktop it runs as a Linux container; do not switch the engine to Windows containers.
