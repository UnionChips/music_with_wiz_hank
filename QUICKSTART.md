# Quick start

## Windows, Modular Cloud

1. Install Docker Desktop and start it.
2. Copy the env example and add your key. Do not commit `.env`.

```bat
copy .env.example .env
notepad .env
```

Set `MODULAR_API_KEY`. Leave `AI_PROVIDER=modular_cloud`.

3. Build and start:

```bat
docker compose up --build
```

4. Open http://localhost:3000, pick a song, and use **Ask Wiz Hank**.

Without a key, that panel says **AI not configured** and the lesson still plays.

## What you get

- Song lessons, including Four and Take Five, unchanged
- Browser playback from the JavaScript synth
- Ask Wiz Hank on Modular Cloud, using the current song and section
- Optional local MAX chat server: `docker compose --profile max up --build` (CPU, `LiquidAI/LFM3-1.7B`)
- Optional Bedrock tutor: `AI_PROVIDER=bedrock` plus AWS keys

## Check the tutor

From the host, the API is on port 3001:

```bat
curl -X POST http://localhost:3001/api/wiz-hank -H "Content-Type: application/json" -d "{\"prompt\":\"What am I practicing?\",\"songId\":\"take-five\",\"sectionId\":\"intro\"}"
```

## Stop

```bat
docker compose down
```
