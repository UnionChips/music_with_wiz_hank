# Wiz Hank tutor

Ask Wiz Hank answers from `POST /api/wiz-hank`.

The usual setup is Modular Cloud. Copy `.env.example` to `.env`, set `MODULAR_API_KEY`, leave `AI_PROVIDER=modular_cloud`, and run `docker compose up --build`. See [README.md](README.md).

## AWS Bedrock (optional)

Bedrock is used only when `.env` contains:

```
AI_PROVIDER=bedrock
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your real access key
AWS_SECRET_ACCESS_KEY=your real secret key
```

The backend still calls Claude with `anthropic.claude-3-5-sonnet-20241022`, `anthropic_version` `bedrock-2023-06-01`, and the same JSON shape (`speech`, `exercise`, `encouragement`). Enable that model in the Bedrock console for the project's Region before relying on it.

Placeholder keys (`your_aws_access_key`) are treated as missing. The tutor then says **AI not configured** and the app keeps running.

Confirm the project Region in AWS Settings before creating Regional resources. This app does not create AWS resources for you.

## Lesson page

The panel on the lesson screen sends the question plus the current song id and section id. It does not call any other AI URL.
