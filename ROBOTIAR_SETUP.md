# Wiz Hank Violin + Robotiar Guitar Wizard Setup

Ask Wiz Hank (violin tutor on `/api/wiz-hank`) uses Modular Cloud by default. See [README.md](README.md). The guitar route `/api/robotiar-wizard` is still the AWS Bedrock client in `robotiarWizard.js`.

## Overview

You now have **two AI-powered learning apps** connected to the same AWS Bedrock backend:

1. **Wiz Hank** — Violin/String instrument teacher (with Suzuki finger numbering)
2. **Robotiar Wizard** — Electric guitar teacher (with LED fret control + backing tracks)

Both use Claude 3.5 Sonnet to generate personalized lessons with hardware parameters.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    AWS Bedrock (Claude 3.5)                    │
│                    (Two Separate Prompts)                       │
└────────────┬────────────────────────────────┬───────────────────┘
             │                                │
      ┌──────▼──────────┐            ┌───────▼──────────┐
      │ Wiz Hank AI     │            │ Robotiar Wizard  │
      │ (Violin Logic)  │            │ (Guitar Logic)   │
      └──────┬──────────┘            └───────┬──────────┘
             │                               │
      ┌──────▼────────────────────────────────▼──────┐
      │  Node.js Express Backend (Port 3000)        │
      │  ├─ /api/wiz-hank (violin lessons)         │
      │  └─ /api/robotiar-wizard (guitar lessons)   │
      └──────┬─────────────────────────────┬────────┘
             │                             │
      ┌──────▼──────────┐          ┌──────▼──────────┐
      │ hank_violin.py  │          │ robotiar_app.py │
      │ (Tkinter GUI)   │          │ (Tkinter GUI)   │
      └──────┬──────────┘          └──────┬──────────┘
             │                             │
      ┌──────▼──────────┐          ┌──────▼──────────┐
      │ Violin Hardware │          │ Robotiar Guitar │
      │ (Tone.js audio) │          │ (MIDI/LED frets)│
      └─────────────────┘          └─────────────────┘
```

## Files Added

```
backend/
├── src/
│   ├── routes/
│   │   ├── askWizHank.js          (existing - violin)
│   │   └── teachRobotiar.js       (NEW - guitar wizard)
│   └── services/
│       ├── wizHankAI.js           (existing - violin AI)
│       ├── robotiarWizard.js      (NEW - guitar AI)
│       └── robotiarHardware.py    (NEW - MIDI/LED/Audio)
├── src/index.js                    (updated with new route)
└── package.json                    (no changes needed)

Root:
├── hank_violin.py                  (existing - violin app)
├── robotiar_app.py                 (NEW - guitar app)
└── WIZ_HANK_SETUP.md              (existing - setup guide)
└── ROBOTIAR_SETUP.md              (NEW - robotiar setup)
```

## Setup

### 1. Prerequisites (Same as Wiz Hank)

AWS Account with Bedrock Claude 3.5 Sonnet enabled (see `WIZ_HANK_SETUP.md`)

### 2. Create `.env` file

```bash
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key_here
AWS_SECRET_ACCESS_KEY=your_secret_here
```

### 3. Install Robotiar Python Dependencies

```bash
pip install requests mido python-rtmidi numpy scipy
```

**What each does:**
- `mido`: MIDI protocol (for LED fret control)
- `python-rtmidi`: Real-time MIDI I/O (communicates with Robotiar hardware)
- `numpy`/`scipy`: Audio synthesis and signal processing

### 4. Start Backend

```bash
docker compose up --pull always
```

This starts:
- Node.js backend on `http://localhost:3200` with both routes (port 3000 inside Compose)
- MySQL database
- Both APIs ready: `/api/wiz-hank` and `/api/robotiar-wizard`

### 5. Run Violin App (Optional)

```bash
python hank_violin.py
```

### 6. Run Robotiar App (Guitar)

```bash
python robotiar_app.py
```

## API Endpoints

### Wiz Hank (Violin)
```bash
POST http://localhost:3200/api/wiz-hank
Content-Type: application/json

{
  "prompt": "Teach me the intro to Stairway on violin",
  "learnerContext": {
    "instrument": "violin",
    "skill_level": "beginner"
  }
}
```

**Response:**
```json
{
  "success": true,
  "wizHank": {
    "speech": "...",
    "exercise": {
      "title": "Stairway Intro",
      "fingering": "1-2-3-4 on D string",
      "tempo_bpm": 80,
      "key": "E minor",
      "duration_bars": 8,
      "focus_area": "smooth transitions"
    },
    "encouragement": "..."
  }
}
```

### Robotiar Wizard (Guitar)
```bash
POST http://localhost:3200/api/robotiar-wizard
Content-Type: application/json

{
  "prompt": "Teach me a blues lick",
  "guitarContext": {
    "instrument": "electric_guitar",
    "skill_level": "intermediate",
    "equipment": "robotiar_led_frets"
  }
}
```

**Response:**
```json
{
  "success": true,
  "robotiar": {
    "speech": "...",
    "exercise": {
      "title": "Blues Lick - Low E String",
      "fret_sequence": [1, 3, 5, 7],
      "string_sequence": [6, 6, 6, 6],
      "tempo_bpm": 120,
      "key": "E minor pentatonic",
      "duration_seconds": 30,
      "led_pattern": "sequential",
      "focus_area": "speed picking"
    },
    "audio": {
      "play_style": "distortion",
      "backing_track": "blues_shuffle",
      "note_durations_ms": [500, 250, 250, 1000]
    },
    "encouragement": "..."
  }
}
```

## Robotiar Hardware Integration

### LED Fret Activation

The `robotiarHardware.py` module handles:

```python
from src.services.robotiarHardware import RobotiarConnection, RobotiarAudioEngine

# Connect to Robotiar
robotiar = RobotiarConnection()

# Send LED sequence
robotiar.send_led_sequence(
    fret_sequence=[1, 3, 5, 7],      # Which frets
    string_sequence=[6, 6, 6, 6],    # Which strings (6=low E)
    timing_ms=[0, 250, 500, 750],    # When to light each LED
    intensity=127                     # Brightness
)

# Send backing track
robotiar.send_backing_track(
    backing_track_name="blues_shuffle",
    tempo_bpm=120
)
```

### Audio Generation

```python
engine = RobotiarAudioEngine(sample_rate=44100)

# Generate audio for exercise
audio_wav = engine.generate_note_sequence(
    notes=[64, 66, 68, 71],           # MIDI notes
    durations_ms=[500, 250, 250, 1000],
    tempo_bpm=120
)

# Save or stream to Robotiar
with open("lesson.wav", "wb") as f:
    f.write(audio_wav)
```

## Key Differences: Violin vs. Guitar

| Feature | Wiz Hank (Violin) | Robotiar Wizard (Guitar) |
|---------|-------------------|--------------------------|
| **Focus** | Suzuki finger positioning | LED-guided fret placement |
| **Parameters** | Fingering, bow technique | Fret/string sequences, pick patterns |
| **Audio** | Tone.js synth | Mojo/hardware audio + backing tracks |
| **LED Control** | None | MIDI-controlled LED frets |
| **Backing Tracks** | None | Pre-loaded styles (blues, rock, funk) |
| **Hardware Sync** | Simulator only | MIDI/USB to Robotiar |
| **Lesson Type** | Classical foundation | Modern/electric rock techniques |

## Testing Both Apps

### Test Wiz Hank
```bash
curl.exe -X POST http://localhost:3200/api/wiz-hank \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Teach me a slow violin exercise",
    "learnerContext": {"instrument": "violin", "skill_level": "beginner"}
  }'
```

### Test Robotiar Wizard
```bash
curl.exe -X POST http://localhost:3200/api/robotiar-wizard \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Teach me pentatonic minor scales",
    "guitarContext": {"instrument": "electric_guitar", "skill_level": "intermediate"}
  }'
```

## Hardware Setup (Robotiar)

1. **Connect Robotiar** via USB to your computer
2. **Verify MIDI output** is detected:
   ```bash
   python -c "import mido; print(mido.get_output_names())"
   ```
3. **Run robotiar_app.py**
4. **Request a lesson** — LEDs will light in sequence as you play

## Troubleshooting

### "Cannot connect to Robotiar"
- Verify USB connection: `ls /dev/tty.*` (macOS) or Device Manager (Windows)
- Check MIDI drivers installed: `python -c "import mido; print(mido.backends.get_implemented())"

### "mido not installed"
```bash
pip install mido python-rtmidi
```

### Backend returning 500 error
```bash
docker compose logs backend
```
Check AWS credentials in `.env` are correct.

### Audio not generating
```bash
pip install numpy scipy
```

## Next Steps

- **Stream audio directly to Robotiar** via USB Audio Device
- **Build React UI** to control both apps from web interface
- **Add lesson persistence** — save successful lessons to MySQL for practice history
- **Implement adaptive difficulty** — AI adjusts based on performance
- **Multi-instrument support** — add ukulele, mandolin, etc. with same backend pattern

## Production Deployment

For hosting both services:

1. **Deploy backend** to AWS ECS with Bedrock access
2. **Package apps** as Docker containers:
   ```dockerfile
   FROM python:3.13
   RUN pip install requests mido python-rtmidi
   COPY robotiar_app.py .
   ENTRYPOINT ["python", "robotiar_app.py"]
   ```
3. **Use Docker Compose** on Robotiar hardware (Raspberry Pi/etc.)
4. **Rate limit** `/api/robotiar-wizard` and `/api/wiz-hank` endpoints
5. **Cache lessons** in MySQL to reduce Bedrock calls
