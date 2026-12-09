import {
    BATTERY_LEVEL_UUID,
    BATTERY_SERVICE_UUID,
    DEVICE_NAME,
    INFO_CHAR_UUID,
    LED_CHAR_UUID,
    PITCH_CHAR_UUID,
    VIOTIN_SERVICE_UUID,
    decodeDeviceInfo,
    decodePitch,
} from './protocol.js';

const IOS_MESSAGE =
    "iPhone and iPad browsers can't open Bluetooth from a web page. You can still try the tuner in demo mode, or use Chrome on a computer or Android.";

const GENERIC_MESSAGE =
    "This browser can't connect to Bluetooth devices. Hank's Viotin connects from Chrome or Edge on a computer, or Chrome on Android. Demo mode works here.";

export function describeBluetoothSupport(nav) {
    const target =
        nav || (typeof navigator === 'undefined' ? undefined : navigator);
    if (target?.bluetooth?.requestDevice) return { ok: true, message: '' };
    const ua = target?.userAgent || '';
    const ios =
        /iPad|iPhone|iPod/.test(ua) ||
        (target?.platform === 'MacIntel' && target?.maxTouchPoints > 1);
    return { ok: false, message: ios ? IOS_MESSAGE : GENERIC_MESSAGE };
}

export function bluetoothErrorMessage(error) {
    if (error?.name === 'NotFoundError') return 'No Viotin was selected.';
    if (error?.name === 'SecurityError') {
        return 'The browser blocked Bluetooth. Open the studio on localhost or HTTPS, then try again.';
    }
    const support = describeBluetoothSupport();
    if (!support.ok) return support.message;
    return error?.message || 'Could not connect to the Viotin.';
}

export async function connectBluetooth({ onPitch }) {
    const device = await navigator.bluetooth.requestDevice({
        filters: [
            { services: [VIOTIN_SERVICE_UUID] },
            { namePrefix: "Hank's" },
        ],
        optionalServices: [VIOTIN_SERVICE_UUID, BATTERY_SERVICE_UUID],
    });
    const server = await device.gatt.connect();
    const service = await server.getPrimaryService(VIOTIN_SERVICE_UUID);
    const pitchChar = await service.getCharacteristic(PITCH_CHAR_UUID);
    const ledChar = await service.getCharacteristic(LED_CHAR_UUID);
    const infoChar = await service.getCharacteristic(INFO_CHAR_UUID);
    const info = decodeDeviceInfo(await infoChar.readValue()) || {
        firmware: '',
        batteryPercent: 255,
        batteryMv: 0,
        stringCount: 4,
        semitonesPerString: 25,
        stringLengthMm: 328,
        ledOrder: 0,
        ledCount: 100,
    };
    try {
        const batteryService =
            await server.getPrimaryService(BATTERY_SERVICE_UUID);
        const batteryChar =
            await batteryService.getCharacteristic(BATTERY_LEVEL_UUID);
        const level = await batteryChar.readValue();
        if (info.batteryPercent === 255)
            info.batteryPercent = level.getUint8(0);
    } catch {
        // The prototype reports battery only after a divider is wired.
    }

    const onValue = (event) => {
        const frame = decodePitch(event.target.value);
        if (frame) onPitch(frame);
    };
    await pitchChar.startNotifications();
    pitchChar.addEventListener('characteristicvaluechanged', onValue);
    try {
        const current = await pitchChar.readValue();
        const frame = decodePitch(current);
        if (frame) onPitch(frame);
    } catch {
        // Notify will deliver the next frame.
    }

    return {
        kind: 'bluetooth',
        name: device.name || DEVICE_NAME,
        info,
        async writeLed(bytes) {
            await ledChar.writeValue(bytes);
        },
        disconnect() {
            pitchChar.removeEventListener(
                'characteristicvaluechanged',
                onValue,
            );
            try {
                pitchChar.stopNotifications();
            } catch {
                // The radio may already be gone.
            }
            if (device.gatt.connected) device.gatt.disconnect();
        },
    };
}
