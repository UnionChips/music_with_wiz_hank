# Modular MAX Audio Generation Setup

## Overview

This guide shows how to run **Modular MAX with Gemma 3 27B** for real-time audio synthesis in the dual Wiz Hank + Robotiar system.

MAX provides:
- **Low-latency inference** (<20ms TTFT)
- **GPU acceleration** (AMD ROCm or NVIDIA CUDA)
- **Audio generation** for lesson playback
- **OpenAI-compatible API** for easy integration

## Prerequisites

### Hardware Requirements
- **AMD GPU** with ROCm support (preferred for this setup)
  - OR NVIDIA GPU with CUDA support
- **CPU:** 16+ cores recommended
- **RAM:** 32GB+ (Gemma 3 27B requires ~50GB total with model weights)
- **Storage:** 100GB free (model cache + system)

### Software Requirements
- Docker & Docker Compose
- AMD ROCm drivers (if using AMD GPU)
  - Check: `ls /dev/kfd /dev/dri` (should exist)
- HuggingFace API token (free from https://huggingface.co/settings/tokens)

## Step 1: Get HuggingFace Token

1. Go to https://huggingface.co/settings/tokens
2. Create a new token (read-only is fine)
3. Copy the token

## Step 2: Configure Environment

Add to your `.env` file:

```bash
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
HF_TOKEN=hf_your_huggingface_token_here
```

## Step 3: Create Cache Directories

MAX caches models to avoid re-downloading:

```bash
mkdir -p ~/.cache/huggingface
mkdir -p ~/.cache/max_cache
chmod 777 ~/.cache/huggingface ~/.cache/max_cache
```

## Step 4: Run the Full Stack

```bash
docker compose up --pull always
```

This will:
1. Download MAX image (modular/max-amd:latest)
2. Mount HuggingFace cache
3. Initialize Gemma 3 27B model (~first run: 10-20 minutes)
4. Start MAX on port 8000
5. Start Express backend on port 3000
6. Backend connects to MAX for audio generation

**Expected output:**
```
max-amd_1        | Loading model: google/gemma-3-27b-it
max-amd_1        | Model loaded in 15.2s
max-amd_1        | Listening on 0.0.0.0:8000
backend_1        | ✓ MAX Audio Bridge connected: http://max-amd:8000
backend_1        | Listening on port 3000
```

## Step 5: Test Audio Generation

### Via cURL (Violin)
```bash
curl -X POST http://localhost:3000/api/generate-audio \
  -H "Content-Type: application/json" \
  -d '{
    "type": "violin",
    "exercise": {
      "fingering": "1-2-3-4 on D string",
      "tempo_bpm": 80,
      "duration_ms": 2000
    }
  }' \
  --output lesson.wav

# Play the audio
ffplay lesson.wav
```

### Via cURL (Guitar)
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

ffplay blues_lick.wav
```

## Architecture

```
┌─────────────────────────────────────────┐
│  Wiz Hank + Robotiar Apps               │
│  (hank_violin.py + robotiar_app.py)     │
└─────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│  Express Backend (Port 3000)            │
│  ├─ /api/wiz-hank                       │
│  ├─ /api/robotiar-wizard                │
│  └─ /api/generate-audio (NEW)           │
└─────────────────────────────────────────┘
              │
       ┌──────┴──────┐
       ▼             ▼
  AWS Bedrock    Modular MAX
  (Claude AI)    (Port 8000)
```

**Flow:**
1. User requests lesson from app
2. Backend calls AWS Bedrock → Claude generates exercise params
3. Backend calls MAX → real-time audio synthesis
4. Audio plays in app or streams to hardware

## Performance Metrics

| Metric | MAX Gemma 3 27B |
|--------|-----------------|
| Time to first token | <20ms |
| Throughput | 100+ tokens/sec |
| Latency (small request) | 50-100ms |
| Model size | ~50GB |
| VRAM required | 24GB (with quantization) |

## Troubleshooting

### MAX Container won't start
```bash
docker compose logs max-amd
```

**Issue: "No devices found"**
- Verify AMD ROCm installed: `rocm-smi`
- Check GPU detection: `docker run --device /dev/kfd --device /dev/dri rocm/rocm-terminal rocm-smi`

**Issue: "CUDA_ERROR_OUT_OF_MEMORY"**
- Reduce batch size or quantize model
- Use smaller model: `google/gemma-3-9b-it`

### HuggingFace token invalid
```bash
# Verify token format
echo $HF_TOKEN  # Should start with "hf_"
```

### First boot takes 20+ minutes
- **Expected behavior** for first model load
- Subsequent starts: <1 second (cached)
- Check progress: `docker compose logs -f max-amd`

### Audio quality issues
- Increase `tempo_bpm` for clearer articulation
- Adjust `note_durations_ms` if notes overlap
- Try different `play_style` ('clean' vs 'distortion')

## Model Options

Can run different models by changing Compose:

```yaml
max-amd:
  command: >
    --model google/gemma-3-9b-it
    --quantize 4bit
    --host 0.0.0.0
    --port 8000
```

**Available models:**
- `google/gemma-3-27b-it` (27B, highest quality)
- `google/gemma-3-9b-it` (9B, faster)
- `meta-llama/llama-2-7b-hf` (7B, smaller)

## Production Deployment

For production MAX setup:

1. **Use dedicated GPU machine** with ample VRAM
2. **Enable quantization** (4-bit, 8-bit) to reduce memory
3. **Set replica count** for multi-GPU scaling
4. **Configure Kubernetes** with GPU node selectors
5. **Enable request batching** for throughput
6. **Cache models in volume** for persistence

Example Kubernetes deployment:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: max-audio
spec:
  replicas: 3
  template:
    spec:
      containers:
      - name: max
        image: modular/max-amd:latest
        resources:
          limits:
            amd.com/gpu: 1  # 1 GPU per replica
        volumeMounts:
        - name: hf-cache
          mountPath: /root/.cache/huggingface
      volumes:
      - name: hf-cache
        persistentVolumeClaim:
          claimName: hf-model-cache
```

## Next Steps

- Stream audio directly to Robotiar hardware
- Add backing track generation from MAX
- Implement audio caching for repeated lessons
- Build web UI that plays audio in browser
- Add voice synthesis for spoken instructions
