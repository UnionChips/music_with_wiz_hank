# Complete Setup: Wiz Hank + Robotiar + Modular MAX

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│  Desktop Apps (Tkinter)                                     │
│  ├─ hank_violin.py       (Violin teacher)                  │
│  └─ robotiar_app.py      (Electric guitar teacher)         │
└────────────────┬────────────────────────────────────────────┘
                 │
       ┌─────────▼──────────┐
       │  Node.js Backend   │
       │  Express (Port 3000)│
       │  ├─ /api/wiz-hank  │
       │  ├─ /api/robotiar-wizard                            │
       │  └─ /api/generate-audio (NEW)                       │
       └────────┬──────┬────┘
                │      │
        ┌───────▼──┐   └──────────────────┐
        │  AWS     │                       │
        │  Bedrock │              ┌────────▼────────┐
        │  Claude  │              │ Modular MAX     │
        │          │              │ (Port 8000)     │
        └──────────┘              │ GPU Audio Gen   │
                                  └─────────────────┘
```

## Prerequisites

### For Violin + Guitar (AWS only)
- Docker & Docker Compose
- AWS Account with Bedrock Claude 3.5 enabled
- AWS credentials (Access Key + Secret Key)

### For Audio Generation (Add MAX)
- **All of above, PLUS:**
- AMD or NVIDIA GPU
- HuggingFace token (free from huggingface.co/settings/tokens)
- 100GB free disk space
- 32GB+ RAM

## 5-Minute Setup (AWS Only - No MAX)

### Step 1: Create `.env`

```bash
cat > .env << EOF
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
EOF
```

### Step 2: Install Python Dependencies

```bash
pip install requests mido python-rtmidi numpy scipy
```

### Step 3: Start Backend

```bash
docker compose up --pull always
```

Expected output:
```
backend_1    | Listening on port 3000
mysql_1      | ready for connections
```

### Step 4: Run Apps

**Terminal 1 (Violin):**
```bash
python hank_violin.py
```

**Terminal 2 (Guitar):**
```bash
python robotiar_app.py
```

## 10-Minute Setup (With Modular MAX Audio)

### Step 1: Get HuggingFace Token

1. Visit https://huggingface.co/settings/tokens
2. Create a new token (read-only)
3. Copy it

### Step 2: Update `.env`

```bash
cat > .env << EOF
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
HF_TOKEN=hf_your_huggingface_token
EOF
```

### Step 3: Create Cache Directories

```bash
mkdir -p ~/.cache/huggingface
mkdir -p ~/.cache/max_cache
chmod 777 ~/.cache/huggingface ~/.cache/max_cache
```

### Step 4: Verify GPU Detection

**AMD:**
```bash
rocm-smi  # Should show AMD GPU
```

**NVIDIA:**
```bash
nvidia-smi  # Should show NVIDIA GPU
```

### Step 5: Start Full Stack

```bash
docker compose up --pull always
```

Expected output:
```
max-amd_1        | Loading model: google/gemma-3-27b-it
max-amd_1        | Model loaded in 15.2s
max-amd_1        | Listening on 0.0.0.0:8000
backend_1        | ✓ MAX Audio Bridge connected: http://max-amd:8000
backend_1        | Listening on port 3000
mysql_1          | ready for connections
```

### Step 6: Run Apps

```bash
python hank_violin.py
python robotiar_app.py
```

## API Reference

### Wiz Hank (Violin)

```bash
curl -X POST http://localhost:3000/api/wiz-hank \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Teach me the intro to Stairway on violin",
    "learnerContext": {
      "instrument": "violin",
      "skill_level": "beginner"
    }
  }'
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
curl -X POST http://localhost:3000/api/robotiar-wizard \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Teach me a blues lick",
    "guitarContext": {
      "instrument": "electric_guitar",
      "skill_level": "intermediate",
      "equipment": "robotiar_led_frets"
    }
  }'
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

### Generate Audio (Requires MAX)

```bash
curl -X POST http://localhost:3000/api/generate-audio \
  -H "Content-Type: application/json" \
  -d '{
    "type": "guitar",
    "exercise": {
      "fret_sequence": [1, 3, 5, 7],
      "string_sequence": [6, 6, 6, 6],
      "note_durations_ms": [500, 250, 250, 1000],
      "tempo_bpm": 120,
      "play_style": "clean"
    }
  }' \
  --output blues_lick.wav
```

## Docker Compose Services

| Service | Port | Purpose |
|---------|------|---------|
| `backend` | 3000 | Express API |
| `max-amd` | 8000 | Modular MAX inference |
| `client` | 5173 | React UI (optional) |
| `mysql` | 3306 | Database |
| `phpmyadmin` | 8080 | DB admin |

## File Structure

```
wiz_hank_music/
├── backend/
│   └── src/
│       ├── routes/
│       │   ├── askWizHank.js         (Violin AI route)
│       │   ├── teachRobotiar.js      (Guitar AI route)
│       │   └── generateAudio.js      (Audio synthesis route)
│       └── services/
│           ├── wizHankAI.js          (Violin prompt)
│           ├── robotiarWizard.js     (Guitar prompt)
│           └── maxAudioBridge.js     (MAX integration)
├── hank_violin.py                    (Violin app)
├── robotiar_app.py                   (Guitar app)
├── compose.yaml                      (Docker services)
├── Dockerfile                        (Backend image)
└── .env                              (Config)
```

## Troubleshooting

### Backend won't connect to MAX
```bash
docker compose logs max-amd
```

Check:
- GPU drivers installed
- `HF_TOKEN` correct in `.env`
- `/dev/kfd` and `/dev/dri` accessible

### First MAX startup takes 20+ minutes
- Normal for first model load
- Model is cached afterward
- Check progress: `docker compose logs -f max-amd`

### Audio endpoint returns 500 error
```bash
docker compose logs backend
```

Check:
- MAX service is healthy: `docker compose ps`
- Backend can reach MAX: `curl http://max-amd:8000/health`

### Robotiar LEDs not responding
```bash
python -c "import mido; print(mido.get_output_names())"
```

Check:
- Device connected via USB
- MIDI drivers installed
- Try different default output

## Quick Commands

```bash
# Start everything
docker compose up --pull always

# Stop everything
docker compose down

# View logs
docker compose logs -f backend
docker compose logs -f max-amd

# Restart service
docker compose restart backend

# Clean up (remove volumes)
docker compose down -v

# Check service health
docker compose ps

# Shell into backend
docker compose exec backend sh
```

## Performance Notes

| Component | Latency | Notes |
|-----------|---------|-------|
| AWS Bedrock (AI) | 2-5s | Network dependent |
| MAX Audio Gen | <100ms | With GPU |
| Robotiar MIDI | <10ms | Hardware sync |
| Violin Tone.js | 50-100ms | Browser render |

## Production Deployment

For production, consider:

1. **AWS ECS** for backend (Bedrock access built-in)
2. **Kubernetes** with GPU node selectors for MAX
3. **RDS** for MySQL (managed)
4. **S3** for lesson caching
5. **CloudFront** for audio CDN
6. **API Gateway** with rate limiting
7. **Docker Hub** or **ECR** for image registry

## Documentation

- **Violin Setup:** `WIZ_HANK_SETUP.md`
- **Guitar Setup:** `ROBOTIAR_SETUP.md`
- **MAX Audio:** `MAX_SETUP.md`
- **Quick Start:** `QUICKSTART.md` (this file)

## Support

For issues:

1. Check relevant `.md` file for service
2. View Docker logs: `docker compose logs [service]`
3. Test endpoints with curl
4. Verify `.env` configuration
5. Confirm hardware (GPU, MIDI) detected

## Next Steps

- Build React web UI for both apps
- Add lesson history to MySQL
- Implement adaptive difficulty
- Stream audio to hardware
- Add multi-instrument support
- Deploy to cloud
