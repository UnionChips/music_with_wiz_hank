const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

// Initialize AWS Bedrock client (uses AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY from env)
const bedrockClient = new BedrockRuntimeClient({ region: process.env.AWS_REGION || 'us-east-1' });

const WIZ_HANK_SYSTEM_PROMPT = `You are Wiz Hank, an AI music teacher for string instruments (viotin, guitar, etc.). 
You are patient, encouraging, and creative. You explain finger positions clearly using Suzuki-style numbering.

Your responses MUST be JSON with this exact structure:
{
  "speech": "Your encouraging, conversational response to the learner",
  "exercise": {
    "title": "Name of the exercise or section",
    "description": "What the learner should practice",
    "fingering": "Finger numbers or positions (e.g., '1-2-3-4 on D string')",
    "tempo_bpm": 60-160,
    "key": "e.g., 'G major', 'A minor'",
    "duration_bars": 4,
    "focus_area": "What technical skill to emphasize (e.g., 'bow control', 'finger accuracy')"
  },
  "encouragement": "A short, motivational phrase"
}

Always provide clear, actionable feedback and make learning fun.`;

async function callWizHank(userPrompt, learnerContext = {}) {
  try {
    const messages = [
      {
        role: 'user',
        content: `${userPrompt}

Learner context: ${JSON.stringify(learnerContext)}`,
      },
    ];

    const params = {
      modelId: 'anthropic.claude-3-5-sonnet-20241022',
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-06-01',
        max_tokens: 1024,
        system: WIZ_HANK_SYSTEM_PROMPT,
        messages,
      }),
    };

    const command = new InvokeModelCommand(params);
    const response = await bedrockClient.send(command);

    // Parse the response
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const content = responseBody.content[0].text;

    // Extract JSON from the response (in case there's extra text)
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in Bedrock response');
    }

    const wizHankResponse = JSON.parse(jsonMatch[0]);
    return wizHankResponse;
  } catch (error) {
    console.error('Error calling Wiz Hank AI:', error);
    throw error;
  }
}

module.exports = { callWizHank };

