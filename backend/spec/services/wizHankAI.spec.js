const {
    callWizHank,
    buildLessonContext,
    isTutorConfigured,
    resolveSettings,
    parseTutorJson,
    DEFAULT_MODULAR_MODEL,
    DEFAULT_MODULAR_BASE_URL,
    DEFAULT_MAX_MODEL,
} = require('../../src/services/wizHankAI');
const askWizHank = require('../../src/routes/askWizHank');
const { MAXAudioBridge } = require('../../src/services/maxAudioBridge');

const ENV_KEYS = [
    'AI_PROVIDER',
    'MODULAR_API_KEY',
    'MODULAR_BASE_URL',
    'MODULAR_MODEL',
    'MAX_BASE_URL',
    'MAX_MODEL',
    'MAX_API_KEY',
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'AWS_REGION',
];

const savedEnv = {};

beforeAll(() => {
    for (const key of ENV_KEYS) savedEnv[key] = process.env[key];
});

beforeEach(() => {
    for (const key of ENV_KEYS) delete process.env[key];
});

afterAll(() => {
    for (const key of ENV_KEYS) {
        if (savedEnv[key] === undefined) delete process.env[key];
        else process.env[key] = savedEnv[key];
    }
});

function mockRes() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
    };
}

const tutorJson = JSON.stringify({
    speech: 'Bar 1 is Gbmaj7, and that note is a guide tone, not the melody.',
    exercise: {
        title: 'A section',
        description: 'Play the printed guide tone.',
        fingering: 'Use the finger on the note.',
        tempo_bpm: 80,
        key: 'Gb major',
        duration_bars: 1,
        focus_area: 'guide tones',
    },
    encouragement: 'Slow swing.',
});

test('Modular Cloud is the default and stays quiet without an API key', async () => {
    expect(resolveSettings()).toMatchObject({
        provider: 'modular_cloud',
        configured: false,
        baseURL: DEFAULT_MODULAR_BASE_URL,
        model: DEFAULT_MODULAR_MODEL,
    });
    expect(isTutorConfigured()).toBe(false);

    const called = jest.fn();
    const answer = await callWizHank(
        'What should I practice?',
        { songId: 'four', sectionId: 'a' },
        { chatCreate: called },
    );

    expect(called).not.toHaveBeenCalled();
    expect(answer.configured).toBe(false);
    expect(answer.speech).toMatch(/AI not configured/);
    expect(answer.speech).toMatch(/Four \(Miles Davis\)/);
    expect(answer.exercise.key).toBe('Gb major');
});

test('lesson context comes from the song catalog for Four and Take Five', () => {
    const four = buildLessonContext('four', 'a');
    expect(four.found).toBe(true);
    expect(four.title).toBe('Four (Miles Davis)');
    expect(four.sectionTitle).toMatch(/bars 1-8/);
    expect(four.description).toMatch(/guide tones, not the melody/);
    expect(four.practiceNotes[0]).toMatchObject({
        pitch: 'Gb4',
        chord: 'Gbmaj7',
        role: 'guide-tone',
    });
    expect(four.practiceNotes.length).toBeLessThanOrEqual(16);

    const takeFive = buildLessonContext('take-five', 'intro');
    expect(takeFive.title).toBe('Take Five (Paul Desmond)');
    expect(takeFive.timeSignature).toBe('5/4');
    expect(takeFive.sectionTitle).toMatch(/Intro/);
    expect(takeFive.practiceNoteCount).toBeGreaterThan(0);

    expect(buildLessonContext('missing-song', 'a')).toEqual({
        songId: 'missing-song',
        found: false,
    });
    expect(buildLessonContext()).toBeNull();
});

test('modular_cloud sends the song section to the OpenAI-compatible chat API', async () => {
    process.env.AI_PROVIDER = 'modular_cloud';
    process.env.MODULAR_API_KEY = 'sk-test-not-a-real-key';
    let seen;
    const answer = await callWizHank(
        'What is happening in this section?',
        { skill_level: 'beginner' },
        {
            songId: 'take-five',
            sectionId: 'head',
            chatCreate: async (request, options) => {
                seen = { request, options };
                return {
                    choices: [
                        {
                            message: {
                                content: `\`\`\`json\n${tutorJson}\n\`\`\``,
                            },
                        },
                    ],
                };
            },
        },
    );

    expect(seen.options.baseURL).toBe(DEFAULT_MODULAR_BASE_URL);
    expect(seen.options.apiKey).toBe('sk-test-not-a-real-key');
    expect(seen.request.model).toBe(DEFAULT_MODULAR_MODEL);
    expect(seen.request.messages[0].role).toBe('system');
    expect(seen.request.messages[1].content).toMatch(
        /Take Five \(Paul Desmond\)/,
    );
    expect(seen.request.messages[1].content).toMatch(/Repeated section/);
    expect(answer.configured).toBe(true);
    expect(answer.speech).toMatch(/guide tone/);
});

test('a live Viotin reading is passed to the tutor with the lesson', async () => {
    process.env.AI_PROVIDER = 'modular_cloud';
    process.env.MODULAR_API_KEY = 'sk-test-not-a-real-key';
    let seen;
    await callWizHank(
        'Am I in tune?',
        {
            instrument: 'viotin',
            viotin: {
                source: 'mock',
                playedNote: {
                    note: 'A4',
                    frequencyHz: 443.2,
                    cents: 12,
                    confidence: 96,
                    inTune: false,
                },
                targetNote: 'A4',
            },
        },
        {
            songId: 'take-five',
            sectionId: 'head',
            chatCreate: async (request) => {
                seen = request;
                return { choices: [{ message: { content: tutorJson } }] };
            },
        },
    );
    expect(seen.messages[0].content).toMatch(/Hank's Viotin/);
    expect(seen.messages[0].content).toMatch(/within 5 cents/);
    expect(seen.messages[1].content).toMatch(/"note":"A4"/);
    expect(seen.messages[1].content).toMatch(/"cents":12/);
    expect(seen.messages[1].content).toMatch(/"targetNote":"A4"/);
});

test('max uses the local OpenAI-compatible server and a small model', async () => {
    process.env.AI_PROVIDER = 'max';
    let seen;
    await callWizHank(
        'Count me in',
        {},
        {
            chatCreate: async (request, options) => {
                seen = { request, options };
                return { choices: [{ message: { content: tutorJson } }] };
            },
        },
    );
    expect(seen.options.baseURL).toBe('http://max:8000/v1');
    expect(seen.request.model).toBe(DEFAULT_MAX_MODEL);
    expect(isTutorConfigured()).toBe(true);
});

test('bedrock still uses Claude and includes the catalog lesson', async () => {
    process.env.AI_PROVIDER = 'bedrock';
    process.env.AWS_ACCESS_KEY_ID = 'AKIAtestkey';
    process.env.AWS_SECRET_ACCESS_KEY = 'secret-test-value';
    let body;
    const answer = await callWizHank(
        'How do I practice the A section?',
        { instrument: 'viotin' },
        {
            songId: 'four',
            sectionId: 'a',
            bedrockSend: async (command) => {
                body = JSON.parse(command.input.body);
                return {
                    body: new TextEncoder().encode(
                        JSON.stringify({
                            content: [{ text: tutorJson }],
                        }),
                    ),
                };
            },
        },
    );

    expect(body.anthropic_version).toBe('bedrock-2023-06-01');
    expect(body.system).toMatch(/Wiz Hank/);
    expect(body.messages[0].content).toMatch(/Four \(Miles Davis\)/);
    expect(body.messages[0].content).toMatch(/guide tones, not the melody/);
    expect(answer.speech).toMatch(/Gbmaj7/);
});

test('bedrock without keys returns AI not configured instead of calling AWS', async () => {
    process.env.AI_PROVIDER = 'bedrock';
    process.env.AWS_ACCESS_KEY_ID = 'your_aws_access_key';
    process.env.AWS_SECRET_ACCESS_KEY = 'your_aws_secret_key';
    const called = jest.fn();
    const answer = await callWizHank('Hello', {}, { bedrockSend: called });
    expect(called).not.toHaveBeenCalled();
    expect(isTutorConfigured()).toBe(false);
    expect(answer.speech).toMatch(/AI not configured/);
});

test('POST /api/wiz-hank returns the friendly message for the current song', async () => {
    const res = mockRes();
    await askWizHank(
        {
            body: {
                prompt: 'Where do I put finger 2?',
                songId: 'four',
                sectionId: 'b',
                learnerContext: {
                    instrument: 'viotin',
                    skill_level: 'beginner',
                },
            },
        },
        res,
    );

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.configured).toBe(false);
    expect(res.body.wizHank.speech).toMatch(/AI not configured/);
    expect(res.body.wizHank.speech).toMatch(/Four \(Miles Davis\)/);
    expect(res.body.wizHank.speech).toMatch(/bars 9-16/);
});

test('POST /api/wiz-hank rejects an empty prompt', async () => {
    const res = mockRes();
    await askWizHank({ body: { prompt: '   ' } }, res);
    expect(res.statusCode).toBe(400);
});

test('tutor JSON wrapped in extra text still parses', () => {
    const parsed = parseTutorJson(`Sure!\n${tutorJson}\nThanks`);
    expect(parsed.speech).toMatch(/Gbmaj7/);
    expect(parsed.configured).toBe(true);
});

test('lesson audio is a WAV from the JavaScript synth, with no MAX /generate call', async () => {
    const bridge = new MAXAudioBridge();
    const wav = await bridge.generateViotinExercise({
        fingering: '1-2-3-4 on D string',
        tempo_bpm: 80,
        duration_ms: 80,
    });
    expect(wav.slice(0, 4).toString()).toBe('RIFF');
    expect(wav.slice(8, 12).toString()).toBe('WAVE');
    expect(bridge._request).toBeUndefined();
});
