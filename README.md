# Wiz Hank's Studio

Wiz Hank's Studio is a practice room for violin and guitar. You pick a song, follow the scrolling notes and the lead sheet, and hear the part from the synthesizer in the browser. **Ask Wiz Hank** can talk about the song on screen when a tutor is configured.

Live demo, no install: [https://unionchips.github.io/music_with_wiz_hank/](https://unionchips.github.io/music_with_wiz_hank/). Four is at [https://unionchips.github.io/music_with_wiz_hank/#four](https://unionchips.github.io/music_with_wiz_hank/#four). The demo includes the song library and the practice screen. The tutor and any local MAX or Python service need the full studio on your machine.

## Run it locally

Windows, Docker Desktop, PowerShell. Linux containers. From this folder:

```powershell
Copy-Item .env.example .env
notepad .env
docker compose up --build
```

Set `MODULAR_API_KEY` in `.env` if you want the tutor. Leave `AI_PROVIDER=modular_cloud`. Do not commit `.env`.

Then open [http://localhost:3100](http://localhost:3100). The API is [http://localhost:3200](http://localhost:3200). Those host ports are set in `compose.override.yaml`. Inside the containers the UI and the API still listen on port 3000, and the page on 3100 proxies `/api` to the backend.

`docker compose up` without `--build` reuses images already built on the machine. Edits under `client/src`, `client/index.html`, and `client/public` are mounted in, so those show up. Backend code and dependency changes do not, until you build again. A longer Windows walkthrough is in [QUICKSTART.md](QUICKSTART.md).

## Your own Four melody

The public site and this repo ship Four as chords and guide tones, not the copyrighted head. To practice a chart you are licensed to use, keep the melody on your machine only.

PowerShell, from this folder:

```powershell
New-Item -ItemType Directory -Force -Path client\src\songs\local
Copy-Item client\src\songs\four.melody.example.json client\src\songs\local\four.melody.json
notepad client\src\songs\local\four.melody.json
docker compose up --build
```

Then open http://localhost:3100/#four. The file `client/src/songs/local/four.melody.json` is gitignored. Docker mounts that folder into the UI container. GitHub Pages never receives it. Do not commit the file, and do not put the real tune in `four.melody.example.json`.

The example is three placeholder notes (`G3`, a rest, `C4`). Replace `notes` with your chart. Each note can set `pitch`, `startTime`, and `duration` in milliseconds (beat 0 starts at 1200, and one beat is 833 before the tempo slider). Or set `beat` and `beats` and leave the times out. `pitch: "rest"` or `"role": "rest"` is a rest. Spell accidentals in the pitch (`Bb3`, `E4`, `F#4`). The lowest violin note is `G3`. If you omit `string` and `finger`, the app fills first-position fingering, including `Bb3` (G string, finger 1.5), `C4` (G string, finger 3), and `D4` (D string, open). The chord chart stays up either way. Without this file, Four still opens and the lesson links to the [licensed lead sheet](https://www.sheetmusicdirect.com/se/ID_No/59888/Product.aspx).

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

## Ask about the current song

The lesson panel sends the song id and the section at the playhead to `/api/wiz-hank`. The backend loads that song from the catalog (title, key, tempo, section, and a short list of the catalog notes) and includes it in the tutor prompt. Four and Take Five stay the same songs. If a chart says the melody is still TODO, or the notes are guide tones, the tutor is told not to invent the melody.

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3200/api/wiz-hank -ContentType 'application/json' -Body '{"prompt":"What should I listen for?","songId":"four","sectionId":"a"}'
```

Inside Docker the API listens on port 3000. From the Windows host, Compose publishes it on port 3200. The lesson page is on port 3100, and that dev server forwards `/api` to the backend.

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

MAX is a later option for a machine that should run the chat model itself. It is not the audio engine. The service is named `max` and uses the official image `modular/max-full:latest` ([MAX container](https://max.modular.com/container/)), serving `LiquidAI/LFM3-1.7B` on CPU unless you change `MAX_MODEL` or `MAX_DEVICES`.

```powershell
docker compose --profile max up --build
```

Then set `AI_PROVIDER=max` in `.env` and start again. See [MAX_SETUP.md](MAX_SETUP.md).

## Optional: AWS Bedrock

Set `AI_PROVIDER=bedrock` plus `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`. The tutor then calls Claude on Bedrock (`anthropic.claude-3-5-sonnet-20241022`) the same way it did before. See [WIZ_HANK_SETUP.md](WIZ_HANK_SETUP.md).

## Audio

Notes in the lesson are played by the JavaScript synth in the browser. `POST /api/generate-audio` uses the same JavaScript synth on the server (`mojoKernelWrapper.js`). Modular MAX does not generate those WAVs.

## Songs and other features

The song catalog is unchanged, including Four and Take Five. Guitar lessons still use `POST /api/robotiar-wizard`.

## Hank's Viotin

The violin can connect to this studio over Bluetooth LE. The page has **Connect Viotin**, a tuner (needle and strobe), and it sends the current lesson note to the fingerboard LEDs. Chrome or Edge on a computer, or Chrome on Android, can open the Bluetooth device. iPhone and iPad browsers cannot; the page says so and still offers a demo.

Nothing here is on the public GitHub Pages site until this branch is merged. To try the tuner on your machine, from `client/`:

```bash
npm install
npm run dev
```

Open http://localhost:3000/#tuner . **Try demo mode** runs the needle, the strobe, and the fingerboard preview with no violin attached. http://localhost:3000/#tuner-demo starts that demo immediately. **Use microphone** is a fallback pitch input. A lesson still sends its current note as the LED target while a demo, a microphone, or a real violin is connected, and Ask Wiz Hank is told the note that was just heard.

The ESP32-S3 firmware, wiring, parts list, and BLE byte layout are in [firmware/viotin-esp32](firmware/viotin-esp32/README.md).

## Tests

From `backend/`:

```bash
npm install
npm test
```
