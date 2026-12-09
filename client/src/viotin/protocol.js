// Byte layouts match firmware/viotin-esp32/docs/BLE_PROTOCOL.md.
// Multi-byte numbers are little-endian. Frequencies are IEEE-754 binary32.

export const VIOTIN_SERVICE_UUID = '56494f54-0001-4000-8000-48414e4b0001';
export const PITCH_CHAR_UUID = '56494f54-0002-4000-8000-48414e4b0002';
export const LED_CHAR_UUID = '56494f54-0003-4000-8000-48414e4b0003';
export const INFO_CHAR_UUID = '56494f54-0004-4000-8000-48414e4b0004';
export const BATTERY_SERVICE_UUID = '0000180f-0000-1000-8000-00805f9b34fb';
export const BATTERY_LEVEL_UUID = '00002a19-0000-1000-8000-00805f9b34fb';
export const DEVICE_NAME = "Hank's Viotin";

export const PITCH_BYTES = 20;
export const LED_BYTES = 16;
export const INFO_BYTES = 20;

export const MODE_OFF = 0;
export const MODE_TUNE = 1;
export const MODE_LESSON = 2;
export const IN_TUNE_CENTS = 5;

export const MODE_NAME = {
    0: 'off',
    1: 'tune',
    2: 'lesson',
};

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value | 0));
}

function writeAscii(bytes, offset, length, text) {
    const raw = String(text || '').slice(0, length - 1);
    for (let i = 0; i < length; i += 1) {
        bytes[offset + i] = i < raw.length ? raw.charCodeAt(i) & 0x7f : 0;
    }
}

function readAscii(view, offset, length) {
    let out = '';
    for (let i = 0; i < length; i += 1) {
        const code = view.getUint8(offset + i);
        if (code === 0) break;
        out += String.fromCharCode(code);
    }
    return out;
}

function asView(data) {
    if (data instanceof DataView) return data;
    if (data instanceof ArrayBuffer) return new DataView(data);
    return new DataView(data.buffer, data.byteOffset, data.byteLength);
}

export function pitchFlags(frame) {
    if (!frame?.valid) return 0;
    let flags = 0x01;
    if (Math.abs(frame.cents) <= IN_TUNE_CENTS) flags |= 0x02;
    else if (frame.cents < 0) flags |= 0x04;
    else flags |= 0x08;
    return flags;
}

export function encodePitch(frame) {
    const bytes = new Uint8Array(PITCH_BYTES);
    const view = new DataView(bytes.buffer);
    const valid = Boolean(frame?.valid);
    bytes[0] = 1;
    bytes[1] = valid ? clamp(frame.midi, 0, 255) : 0;
    view.setInt8(2, valid ? clamp(frame.cents, -128, 127) : 0);
    bytes[3] = clamp(frame?.confidence ?? 0, 0, 100);
    view.setFloat32(4, valid ? Number(frame.frequencyHz) || 0 : 0, true);
    bytes[8] = valid ? clamp(frame.stringIndex ?? 255, 0, 255) : 255;
    bytes[9] = valid ? frame.flags & 0xff : 0;
    writeAscii(bytes, 10, 8, valid ? frame.note : '');
    view.setUint16(18, (frame?.sequence || 0) & 0xffff, true);
    return bytes;
}

export function decodePitch(data) {
    const view = asView(data);
    if (view.byteLength < PITCH_BYTES || view.getUint8(0) !== 1) return null;
    const flags = view.getUint8(9);
    const frame = {
        version: 1,
        midi: view.getUint8(1),
        cents: view.getInt8(2),
        confidence: view.getUint8(3),
        frequencyHz: view.getFloat32(4, true),
        stringIndex: view.getUint8(8),
        flags,
        note: readAscii(view, 10, 8),
        sequence: view.getUint16(18, true),
        valid: Boolean(flags & 0x01),
    };
    frame.inTune = Boolean(flags & 0x02);
    frame.flat = Boolean(flags & 0x04);
    frame.sharp = Boolean(flags & 0x08);
    return frame;
}

export function encodeLedCommand(cmd) {
    const bytes = new Uint8Array(LED_BYTES);
    bytes[0] = 1;
    bytes[1] = clamp(cmd?.mode ?? 0, 0, 255);
    bytes[2] = clamp(cmd?.midi ?? 0, 0, 255);
    bytes[3] = clamp(cmd?.stringIndex ?? 255, 0, 255);
    bytes[4] = clamp(cmd?.semitone ?? 255, 0, 255);
    bytes[5] = clamp(cmd?.r ?? 0, 0, 255);
    bytes[6] = clamp(cmd?.g ?? 0, 0, 255);
    bytes[7] = clamp(cmd?.b ?? 0, 0, 255);
    bytes[8] = (cmd?.flags ?? 0) & 0xff;
    writeAscii(bytes, 9, 6, cmd?.note || '');
    return bytes;
}

export function decodeLedCommand(data) {
    const view = asView(data);
    if (view.byteLength < LED_BYTES || view.getUint8(0) !== 1) return null;
    return {
        version: 1,
        mode: view.getUint8(1),
        modeName: MODE_NAME[view.getUint8(1)] || 'off',
        midi: view.getUint8(2),
        stringIndex: view.getUint8(3),
        semitone: view.getUint8(4),
        r: view.getUint8(5),
        g: view.getUint8(6),
        b: view.getUint8(7),
        flags: view.getUint8(8),
        note: readAscii(view, 9, 6),
    };
}

export function encodeDeviceInfo(info) {
    const bytes = new Uint8Array(INFO_BYTES);
    const view = new DataView(bytes.buffer);
    bytes[0] = 1;
    bytes[1] = clamp(info?.batteryPercent ?? 255, 0, 255);
    view.setUint16(2, clamp(info?.batteryMv ?? 0, 0, 65535), true);
    writeAscii(bytes, 4, 10, info?.firmware || '0.1.0');
    bytes[14] = clamp(info?.stringCount ?? 4, 0, 255);
    bytes[15] = clamp(info?.semitonesPerString ?? 25, 0, 255);
    view.setUint16(16, clamp(info?.stringLengthMm ?? 328, 0, 65535), true);
    bytes[18] = clamp(info?.ledOrder ?? 0, 0, 255);
    bytes[19] = clamp(info?.ledCount ?? 100, 0, 255);
    return bytes;
}

export function decodeDeviceInfo(data) {
    const view = asView(data);
    if (view.byteLength < INFO_BYTES || view.getUint8(0) !== 1) return null;
    return {
        version: 1,
        batteryPercent: view.getUint8(1),
        batteryMv: view.getUint16(2, true),
        firmware: readAscii(view, 4, 10),
        stringCount: view.getUint8(14),
        semitonesPerString: view.getUint8(15),
        stringLengthMm: view.getUint16(16, true),
        ledOrder: view.getUint8(18),
        ledCount: view.getUint8(19),
    };
}

export function bytesToHex(bytes) {
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(
        '',
    );
}
