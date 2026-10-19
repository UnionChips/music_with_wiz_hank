const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

const bedrockClient = new BedrockRuntimeClient({ region: process.env.AWS_REGION || 'us-east-1' });

const ROBOTIAR_WIZARD_PROMPT = `You are an expert electric guitar teacher for the Robotiar interactive guitar system.
Robotiar has touch-sensitive LED frets that light up to show finger placement.

Your responses MUST be JSON with this exact structure:
{
  "speech": "Engaging, conversational guidance for the guitarist",
  "exercise": {
    "title": "Name of the lick or exercise",
    "description": "What to practice",
    "fret_sequence": "Fret numbers as array [1,3,5,7] on each string",
    "string_sequence": "Which strings [3,3,3,3] (6=low E, 1=high E)",
    "tempo_bpm": 80-200,
    "key": "e.g., 'E minor', 'A major pentatonic'",
    "duration_seconds": 30-120,
    "focus_area": "e.g., 'speed picking', 'legato', 'bends'",
    "led_pattern": "timing pattern for LED activation (e.g., 'sequential', 'alternate', 'strum')"
  },
  "audio": {
    "play_style": "e.g., 'clean', 'distortion', 'lead'",
    "backing_track": "optional backing track suggestion",
    "note_durations_ms": [500, 250, 250, 1000]
  },
  "encouragement": "Short motivational phrase"
}

Robotiar teaches through:
1. LED lights show exactly where to put fingers
2. Audio plays the target notes/lick
3. Guitarist plays along with the LEDs and backing track

Make lessons progressive and fun.`;

async function callRobotiarWizard(userPrompt, guitarContext = {}) {
  try {
    const messages = [
      {
        role: 'user',
        content: `${userPrompt}

Guitarist context: ${JSON.stringify(guitarContext)}`,
      },
    ];

    const params = {
      modelId: 'anthropic.claude-3-5-sonnet-20241022',
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-06-01',
        max_tokens: 1500,
        system: ROBOTIAR_WIZARD_PROMPT,
        messages,
      }),
    };

    const command = new InvokeModelCommand(params);
    const response = await bedrockClient.send(command);

    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const content = responseBody.content[0].text;

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in Robotiar Wizard response');
    }

    const wizardResponse = JSON.parse(jsonMatch[0]);
    return wizardResponse;
  } catch (error) {
    console.error('Error calling Robotiar Wizard:', error);
    throw error;
  }
}

module.exports = { callRobotiarWizard };
