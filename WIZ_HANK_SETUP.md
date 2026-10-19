# Wiz Hank AI Integration Setup Guide

## Overview
Wiz Hank is now powered by AWS Bedrock Claude, which generates personalized violin lessons with structured exercise parameters for the simulator.

## Architecture Flow
```
Python Simulator (hank_violin.py)
    ↓ (HTTP POST /api/wiz-hank)
Node.js Backend (Express)
    ↓ (AWS SDK)
AWS Bedrock (Claude 3.5 Sonnet)
    ↓ (Structured JSON response)
Backend → Simulator (renders exercise params)
```

## Prerequisites
1. **AWS Account** with Bedrock access enabled
2. **AWS CLI** configured locally (or Docker with AWS credentials)
3. **Python 3.13** (for the simulator)
4. **Docker & Docker Compose**

## Step 1: Set Up AWS Bedrock

### Enable Claude in Bedrock
1. Go to [AWS Console → Bedrock](https://console.aws.amazon.com/bedrock)
2. Navigate to **Model Access** (left sidebar)
3. Click **Manage Model Access**
4. Find **Claude 3.5 Sonnet** and click **Request Access**
5. Agree to the terms and submit
6. Wait for approval (usually instant)

### Get AWS Credentials
1. Go to [IAM Dashboard](https://console.aws.amazon.com/iam)
2. Click **Users** → your username
3. Go to **Security Credentials** tab
4. Click **Create Access Key**
5. Choose **Command Line Interface (CLI)**
6. Copy **Access Key ID** and **Secret Access Key**

## Step 2: Configure Your Environment

### Create `.env` file in project root
```bash
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key_here
AWS_SECRET_ACCESS_KEY=your_secret_here
```

### Verify your credentials work
```bash
docker run --rm \
  -e AWS_ACCESS_KEY_ID=$AWS_ACCESS_KEY_ID \
  -e AWS_SECRET_ACCESS_KEY=$AWS_SECRET_ACCESS_KEY \
  -e AWS_REGION=us-east-1 \
  amazon/aws-cli bedrock list-foundation-models --region us-east-1
```

## Step 3: Install Backend Dependencies

```bash
cd backend
npm install
cd ..
```

This installs the new `@aws-sdk/client-bedrock-runtime` package.

## Step 4: Start the Stack

### Using Docker Compose
```bash
docker compose up --pull always
```

The backend will start on `http://localhost:3000` with:
- Express API running
- MySQL database healthy
- AWS credentials passed as environment variables
- `/api/wiz-hank` endpoint ready

### Verify the backend is up
```bash
curl -X POST http://localhost:3000/api/wiz-hank \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Teach me the intro to Stairway to Heaven on violin",
    "learnerContext": { "instrument": "violin", "skill_level": "beginner" }
  }'
```

Expected response:
```json
{
  "success": true,
  "wizHank": {
    "speech": "Great! Let me teach you the iconic opening...",
    "exercise": {
      "title": "Stairway Intro - Fingering Guide",
      "fingering": "1-2-3-4 on D string",
      "tempo_bpm": 80,
      "key": "E minor",
      "duration_bars": 8,
      "focus_area": "Smooth finger transitions"
    },
    "encouragement": "You've got this!"
  }
}
```

## Step 5: Run the Python Simulator

### Install Python dependencies
```bash
pip install requests
```

### Launch the simulator
```bash
python hank_violin.py
```

### Use the Simulator
1. Paste or modify the prompt in the input field (default: "Teach me the intro to Stairway to Heaven...")
2. Click **Ask Wiz Hank**
3. The simulator calls the backend API
4. Wiz Hank's response displays with:
   - 🎤 Speech (conversational guidance)
   - 📝 Exercise Parameters (title, fingering, tempo, key, etc.)
   - 💪 Encouragement message

## What Each Parameter Means

| Parameter | Purpose | Example |
|-----------|---------|---------|
| `title` | Exercise name | "Stairway Intro - Fingering Guide" |
| `description` | What to practice | "Focus on smooth finger transitions" |
| `fingering` | Suzuki-style finger numbers | "1-2-3-4 on D string" |
| `tempo_bpm` | Playback speed | 80 |
| `key` | Musical key | "E minor" |
| `duration_bars` | Length in measures | 8 |
| `focus_area` | Technical skill | "Bow control" |

## Troubleshooting

### "Cannot connect to backend"
- Check backend is running: `docker compose ps`
- Verify port 3000 is exposed: `docker ps -p 3000`
- Check backend logs: `docker compose logs backend`

### AWS Bedrock errors
```
Error: AccessDenied
```
- Verify your AWS credentials in `.env`
- Confirm Claude 3.5 Sonnet access is approved in Bedrock console
- Check your AWS account region is `us-east-1` (or update `AWS_REGION`)

### JSON parse errors from Bedrock
- This happens if Claude's response isn't valid JSON
- The service includes fallback parsing logic
- Check backend logs: `docker compose logs backend`

## Development Tips

### Hot Reload
Backend code changes auto-sync via Docker Compose watch:
```bash
# Edit backend/src/services/wizHankAI.js
# Changes apply automatically without rebuild
```

### Testing the API directly
```bash
curl -X POST http://localhost:3000/api/wiz-hank \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Generate a finger exercise on the E string",
    "learnerContext": { "instrument": "violin", "skill_level": "intermediate" }
  }'
```

### Environment Variables Reference
- `AWS_REGION`: Bedrock service region (default: `us-east-1`)
- `AWS_ACCESS_KEY_ID`: Your AWS access key
- `AWS_SECRET_ACCESS_KEY`: Your AWS secret key
- `MYSQL_HOST`: Database host (in Compose: `mysql`)
- `MYSQL_USER`: DB user (default: `root`)
- `MYSQL_PASSWORD`: DB password (default: `secret`)

## Production Deployment

For production:
1. Use AWS Secrets Manager instead of `.env`
2. Restrict Bedrock IAM permissions (least-privilege policy)
3. Cache exercise results in MySQL to reduce API calls
4. Add rate limiting to `/api/wiz-hank`
5. Use Bedrock's batch API for bulk lesson generation
6. Consider using Claude 3.5 Haiku for cost optimization

## Next Steps

- Add more context to `learnerContext` (experience, previous exercises, goals)
- Store generated exercises in MySQL for personalization
- Build a React component to call Wiz Hank from the web frontend
- Add Tone.js playback for auto-generated exercises
- Implement streaming responses for real-time feedback
