const {
    BedrockRuntimeClient,
    InvokeModelCommand,
} = require('@aws-sdk/client-bedrock-runtime');
const OpenAI = require('openai');
const { getSong } = require('./songCatalog');

// Default chat model on Modular Cloud (shared endpoint, text in / text out).
// Listed at https://docs.modular.com/models as
// nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B.
// On 2026-11-30 Modular priced this shared model at $0.06 / $0.16
// per million input / output tokens, the lowest shared chat rate on
// https://www.modular.com/. Override with MODULAR_MODEL.
const DEFAULT_MODULAR_MODEL = 'nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B';
const DEFAULT_MODULAR_BASE_URL = 'https://api.modular.com/v1';
const DEFAULT_MAX_MODEL = 'LiquidAI/LFM3-1.7B';
const DEFAULT_MAX_BASE_URL = 'http://max:8000/v1';
const BEDROCK_MODEL_ID = 'anthropic.claude-3-5-sonnet-20241022';

const WIZ_HANK_SYSTEM_PROMPT = `You are Wiz Hank, an AI music teacher for string instruments (viotin, guitar, etc.).
You are patient, encouraging, and creative. You explain finger positions clearly using Suzuki-style numbering.

When learner context includes a lesson from the song catalog, answer about that song and section.
Teach only from those catalog notes. If the description says the melody is TODO, or the notes are guide tones rather than the melody, say that plainly and do not invent a copyrighted melody.

If learner context includes viotin.playedNote, that is a live reading from Hank's Viotin: the note name, frequency in Hz, cents versus the nearest pitch, and whether it is in tune within 5 cents. viotin.targetNote is the lesson note the fingerboard lights are showing. Compare them when both are present and say whether the student is flat, sharp, or in tune. If viotin.playedNote is null, do not invent a pitch they played.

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

Always provide clear, actionable feedback and make learning fun. Return only the JSON object.`;

function isPlaceholder(value) {
    const trimmed = String(value || '').trim();
    if (!trimmed) return true;
    return (
        /^(your_|changeme|placeholder)/i.test(trimmed) ||
        trimmed.includes('your_')
    );
}

function hasAwsCredentials() {
    const accessKey = process.env.AWS_ACCESS_KEY_ID || '';
    const secretKey = process.env.AWS_SECRET_ACCESS_KEY || '';
    return Boolean(
        accessKey &&
            secretKey &&
            !isPlaceholder(accessKey) &&
            !isPlaceholder(secretKey),
    );
}

function resolveSettings() {
    const requested = (process.env.AI_PROVIDER || 'modular_cloud')
        .trim()
        .toLowerCase();
    if (requested === 'bedrock') {
        return { provider: 'bedrock', configured: hasAwsCredentials() };
    }
    if (requested === 'max') {
        return {
            provider: 'max',
            configured: true,
            baseURL: process.env.MAX_BASE_URL || DEFAULT_MAX_BASE_URL,
            apiKey: process.env.MAX_API_KEY || 'EMPTY',
            model: process.env.MAX_MODEL || DEFAULT_MAX_MODEL,
        };
    }
    if (requested !== 'modular_cloud') {
        return { provider: requested, configured: false };
    }
    const apiKey = process.env.MODULAR_API_KEY || '';
    return {
        provider: 'modular_cloud',
        configured: !isPlaceholder(apiKey),
        baseURL: process.env.MODULAR_BASE_URL || DEFAULT_MODULAR_BASE_URL,
        apiKey,
        model: process.env.MODULAR_MODEL || DEFAULT_MODULAR_MODEL,
    };
}

function isTutorConfigured() {
    return resolveSettings().configured;
}

function notesInSection(song, section) {
    if (!song || !section) return [];
    const sections = song.sections || [];
    const index = sections.findIndex((item) => item.id === section.id);
    const next = index >= 0 ? sections[index + 1] : null;
    return song.notes.filter(
        (note) =>
            note.id >= section.startNote && (!next || note.id < next.startNote),
    );
}

function compactNote(note) {
    return {
        pitch: note.pitch,
        finger: note.finger,
        string: note.string,
        lyric: note.lyric || undefined,
        role: note.role || undefined,
        chord: note.chord || undefined,
        bar: note.bar,
    };
}

function buildLessonContext(songId, sectionId) {
    if (!songId) return null;
    const song = getSong(songId);
    if (!song) return { songId, found: false };

    const sections = song.sections || [];
    const section = sectionId
        ? sections.find((item) => item.id === sectionId) || null
        : sections[0] || null;
    const sectionNotes = notesInSection(song, section);

    return {
        found: true,
        songId: song.id,
        title: song.title,
        composer: song.composer,
        instrument: song.instrument,
        key: song.key,
        timeSignature: song.timeSignature,
        defaultTempo: song.defaultTempo,
        description: song.description,
        techniques: song.techniques,
        sectionId: section ? section.id : sectionId || null,
        sectionTitle: section ? section.title : null,
        sectionFound: Boolean(section),
        practiceNotes: sectionNotes.slice(0, 16).map(compactNote),
        practiceNoteCount: sectionNotes.length,
    };
}

function notConfiguredResponse(lesson) {
    const aboutSong =
        lesson && lesson.found && lesson.title
            ? ` You are practicing ${lesson.title}${lesson.sectionTitle ? ` — ${lesson.sectionTitle}` : ''}.`
            : '';
    return {
        configured: false,
        speech: `AI not configured.${aboutSong} Add MODULAR_API_KEY to the .env file to ask Wiz Hank on Modular Cloud. You can keep practicing with the notes on the screen.`,
        exercise: {
            title:
                (lesson && (lesson.sectionTitle || lesson.title)) ||
                'Practice on screen',
            description:
                'The AI tutor is off until a Modular API key is set. Follow the finger numbers in the lesson.',
            fingering: 'Use the finger numbers shown on the notes.',
            tempo_bpm: (lesson && lesson.defaultTempo) || 72,
            key: (lesson && lesson.key) || 'See the song',
            duration_bars: 4,
            focus_area: 'steady timing and finger accuracy',
        },
        encouragement: 'The lesson still works. Take it slowly.',
    };
}

function messageText(message) {
    if (!message) return '';
    if (typeof message.content === 'string') return message.content;
    if (Array.isArray(message.content)) {
        return message.content
            .map((part) => (typeof part === 'string' ? part : part.text || ''))
            .join('');
    }
    return '';
}

function parseTutorJson(text) {
    const cleaned = String(text || '')
        .replace(/```json/gi, '')
        .replace(/```/g, '');
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start < 0 || end <= start) {
        throw new Error('No valid JSON found in tutor response');
    }
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    if (!parsed || typeof parsed.speech !== 'string') {
        throw new Error('Tutor response missing speech');
    }
    return { ...parsed, configured: true };
}

function learnerPayload(userPrompt, learnerContext, lesson) {
    const context = {
        ...learnerContext,
        lesson,
    };
    return `${userPrompt}

Learner context: ${JSON.stringify(context)}`;
}

async function callBedrock(userPrompt, learnerContext, lesson, bedrockSend) {
    const messages = [
        {
            role: 'user',
            content: learnerPayload(userPrompt, learnerContext, lesson),
        },
    ];
    const params = {
        modelId: BEDROCK_MODEL_ID,
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify({
            anthropic_version: 'bedrock-2023-06-01',
            max_tokens: 1024,
            system: WIZ_HANK_SYSTEM_PROMPT,
            messages,
        }),
    };

    const send =
        bedrockSend ||
        (async (command) => {
            const bedrockClient = new BedrockRuntimeClient({
                region: process.env.AWS_REGION || 'us-east-1',
            });
            return bedrockClient.send(command);
        });
    const response = await send(new InvokeModelCommand(params));
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const content = responseBody.content[0].text;
    return parseTutorJson(content);
}

async function callChat(
    userPrompt,
    learnerContext,
    lesson,
    settings,
    chatCreate,
) {
    const request = {
        model: settings.model,
        temperature: 0.4,
        max_tokens: 1024,
        messages: [
            { role: 'system', content: WIZ_HANK_SYSTEM_PROMPT },
            {
                role: 'user',
                content: learnerPayload(userPrompt, learnerContext, lesson),
            },
        ],
    };
    const clientOptions = {
        baseURL: settings.baseURL,
        apiKey: settings.apiKey,
        timeout: 30000,
    };
    const create =
        chatCreate ||
        (async (chatRequest, options) => {
            const client = new OpenAI(options);
            return client.chat.completions.create(chatRequest);
        });
    const response = await create(request, clientOptions);
    return parseTutorJson(
        messageText(
            response.choices &&
                response.choices[0] &&
                response.choices[0].message,
        ),
    );
}

async function callWizHank(userPrompt, learnerContext = {}, overrides = {}) {
    const songId =
        overrides.songId ||
        learnerContext.songId ||
        learnerContext.matchedSongId ||
        null;
    const sectionId = overrides.sectionId || learnerContext.sectionId || null;
    const lesson = buildLessonContext(songId, sectionId);
    const settings = resolveSettings();

    if (!settings.configured) {
        return notConfiguredResponse(lesson);
    }

    try {
        if (settings.provider === 'bedrock') {
            return await callBedrock(
                userPrompt,
                learnerContext,
                lesson,
                overrides.bedrockSend,
            );
        }
        return await callChat(
            userPrompt,
            learnerContext,
            lesson,
            settings,
            overrides.chatCreate,
        );
    } catch (error) {
        console.error('Error calling Wiz Hank AI:', error);
        throw error;
    }
}

module.exports = {
    callWizHank,
    buildLessonContext,
    isTutorConfigured,
    resolveSettings,
    parseTutorJson,
    DEFAULT_MODULAR_MODEL,
    DEFAULT_MODULAR_BASE_URL,
    DEFAULT_MAX_MODEL,
};
