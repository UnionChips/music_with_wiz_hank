# Quick Start: Wiz Hank + Robotiar + MAX Audio

## 2-Minute Setup

### 1. Prerequisites
- Docker & Docker Compose installed
- AWS Account with Bedrock Claude 3.5 Sonnet enabled
- AWS credentials (Access Key + Secret Key)

### 2. Configure AWS

```bash
# Create .env file in project root
cat > .env << EOF
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
EOF
```

### 3. Install Python Dependencies

```bash
pip install requests mido python-rtmidi numpy scipy
```

### 4. Start Backend (All Services)

```bash
docker compose up --pull always
```

Wait for:
```
backend_1  | Listening on port 3000
mysql_1    | ready for connections
```

### 5. Run Violin App (Optional)

In a new terminal:
```bash
python hank_violin.py
```

### 6. Run Robotiar App (Guitar)

In another terminal:
```bash
python robotiar_app.py
```

## What You Get

- **Wiz Hank** — Violin teacher (AWS Bedrock Claude)
- **Robotiar Wizard** — Guitar teacher (AWS Bedrock Claude)
- **MAX Audio** — Real-time audio synthesis (Modular GPU inference)
- **LED Control** — MIDI-sync fret highlighting on Robotiar

### Optional: Modular MAX

For GPU-accelerated audio synthesis (requires AMD/NVIDIA GPU):

```bash
# Add to .env
HF_TOKEN=hf_your_token_here

# Then: docker compose up --pull always
# (Includes MAX service on port 8000)
```

See `MAX_SETUP.md` for details.

## What You Get (Without MAX)

- Wiz Hank (violin)
- Robotiar Wizard (guitar)
- Audio generation via fallback (numpy/scipy)

## Testing

### Test via curl (Violin)
```bash
curl -X POST http://localhost:3000/api/wiz-hank \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Teach me a simple violin exercise",
    "learnerContext": {"instrument": "violin", "skill_level": "beginner"}
  }'
```

### Test via curl (Guitar)
```bash
curl -X POST http://localhost:3000/api/robotiar-wizard \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Teach me a blues lick",
    "guitarContext": {"instrument": "electric_guitar", "skill_level": "intermediate"}
  }'
```

### Test via Desktop Apps

**Violin:**
1. Run `python hank_violin.py`
2. Enter prompt
3. Click "Ask Wiz Hank"
4. View lesson + exercise parameters

**Guitar:**
1. Run `python robotiar_app.py`
2. Select skill level
3. Click "🎸 GET LESSON"
4. View fret sequences, tempo, backing tracks
5. Connect Robotiar via USB to activate LED frets

## Key Endpoints

| App | Endpoint | Method | Purpose |
|-----|----------|--------|---------|
| Wiz Hank | `/api/wiz-hank` | POST | Violin lessons |
| Robotiar | `/api/robotiar-wizard` | POST | Guitar lessons |
| Both | `/api/greeting` | GET | Health check |

## Docker Compose Services

```
✓ backend     - Express API (port 3000)
✓ client      - React UI (port 5173, optional)
✓ mysql       - Database (port 3306)
✓ phpmyadmin  - DB Admin (port 8080)
```

## Stop Everything

```bash
docker compose down
```

## Troubleshooting

**Backend won't start:**
```bash
docker compose logs backend
```

**AWS credentials invalid:**
- Verify `.env` file exists in project root
- Confirm keys in AWS IAM console

**Robotiar not found:**
```bash
python -c "import mido; print(mido.get_output_names())"
```

**Python import errors:**
```bash
pip install --upgrade requests mido python-rtmidi numpy scipy
```

## Documentation

- Full Wiz Hank setup: `WIZ_HANK_SETUP.md`
- Full Robotiar setup: `ROBOTIAR_SETUP.md`
- Architecture details: Both `.md` files

## Next Steps

- Build React web interface for both apps
- Add lesson history/persistence to MySQL
- Stream audio directly to hardware
- Implement adaptive difficulty based on performance
- Add multi-instrument support (ukulele, mandolin, etc.)
