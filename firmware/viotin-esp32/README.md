# Hank's Viotin firmware

ESP32-S3 firmware for Stum's electric violin. It reads the built-in piezo, estimates a single pitch, lights one WS2812B on the fingerboard, and notifies Wiz Hank's Studio over Bluetooth LE.

This prototype targets an **ESP32-S3-DevKitC-1** (Arduino framework, PlatformIO env `esp32-s3`). A classic ESP32 would need a different ADC DMA sample layout, so it is not built here.

## Build

Native tests (no board, no toolchain download):

```bash
make -C firmware/viotin-esp32/test
```

Firmware image:

```bash
cd firmware/viotin-esp32
pio run -e esp32-s3
```

Flash from that folder with `pio run -e esp32-s3 -t upload` once the board is on USB. Serial log is 115200 baud. The Bluetooth name is **Hank's Viotin**.

The image built for this prototype is about 575 KB of flash and 71 KB of RAM on the DevKitC-1 (8 MB flash, no PSRAM).

## What it does

- Samples GPIO4 at 48 kHz through the ADC continuous driver and runs YIN on a 4096-sample window (about 85 ms), hopping every 1024 samples.
- Reports the note name, frequency, cents, and a confidence from 0 to 100. The useful range is G3 through E7.
- Lights one LED. Tuner mode follows the note being played: green within ±5 cents, red when flat, blue when sharp. Lesson mode lights the note the Studio sends, and turns that LED green when the played note matches and is in tune.
- BLE service documented in [docs/BLE_PROTOCOL.md](docs/BLE_PROTOCOL.md).

Pins, the preamp, and where each LED sits are in [docs/WIRING.md](docs/WIRING.md). Parts and rough prices are in [docs/BOM.md](docs/BOM.md).

## Knobs in `include/viotin_config.h`

| Macro | Default | What it changes |
| --- | --- | --- |
| `VIOTIN_STRING_COUNT` | 4 | G, D, A, E. Open MIDI notes are the four defines under it. |
| `VIOTIN_SEMITONES_PER_STRING` | 25 | Semitones 0 through 24 from the nut. 24 on the E string is E7. |
| `VIOTIN_STRING_LENGTH_MM` | 328 | Vibrating length in the fret formula. |
| `VIOTIN_LED_ORDER` | 0 | 0 = along each string, nut to the end, G then D then A then E. 1 = across all strings at each semitone. |
| `VIOTIN_FREQ_SCALE` | 1.0 | Multiply the detected frequency if a reference tuner shows a steady scale error. |
| `VIOTIN_SILENCE_RMS` | 0.008 | Raise this if a quiet room lights a random LED. |
| `VIOTIN_HAS_BATTERY` | 0, set in `src/main.cpp` | Set to 1 only after the GPIO11 divider is wired. |

String count, semitone count, and LED order are the three configuration points. A fully custom chain can be done by changing `viotin_led_index` in `src/led_map.c` and keeping the same tests honest.
