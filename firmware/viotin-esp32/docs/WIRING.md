# Wiring

Board: **ESP32-S3-DevKitC-1**. Common ground everywhere: the DevKit, the op-amp, the level shifter, and the LED strip.

| Function | GPIO | Notes |
| --- | --- | --- |
| Piezo ADC | GPIO4 | ADC1 channel 3. Not a strapping pin. |
| WS2812B data | GPIO16 | Through a 74AHCT125 powered from 5 V. |
| Battery (optional) | GPIO11 | ADC2. Leave unconnected until `VIOTIN_HAS_BATTERY` is 1. Do not move this onto ADC1; the continuous reader owns ADC1. |

The built-in violin piezo is the source. A bare disc can swing well above 3.3 V, so the clamps are not optional.

## Preamp and bias

One channel of an MCP6002 (or TLV9062), powered from the DevKit 3V3 pin, with 100 nF across its supply pins.

```text
violin piezo hot ---- 1k ----+---- BAT54S clamps to 3V3 and GND
violin piezo gnd ------------+---- GND
                             |
                            1M
                             |
                            GND
                             |
                           100 nF
                             |
                             +---- MCP6002 IN+
                             |
                           100k
                             |
                          1.65 V bias

bias node:
3V3 -- 100k --+-- 100k -- GND
              |
            10 µF
              |
             GND

MCP6002 IN- -- 10k -- GND
MCP6002 IN- -- 47k -- OUT
MCP6002 OUT -- 220 pF -- IN-     (keeps the amp stable)
MCP6002 OUT -- 1k -- GPIO4
GPIO4 -- 2.2 nF -- GND           (RF roll-off, about 70 kHz)
```

Gain is `1 + 47k/10k = 5.7`. If loud bowing clips (the serial log jumps to nonsense near the rails), raise the 10k toward 22k. If the quiet end never leaves silence, lower the 10k toward 4.7k.

The 100 nF into the 100k bias is a high-pass around 16 Hz, under the violin. The 1M across the piezo is a bleed so the disc does not sit charged.

If the pickup is already a buffered line output, skip the op-amp and feed the 100 nF straight into the bias node, still with the series 1k and the BAT54S clamps.

## LED chain

```text
DevKit 5V ----+---- WS2812B 5V
              |
           1000 µF 10 V
              |
DevKit GND ---+---- WS2812B GND ---- 74AHCT125 GND

GPIO16 -- 330 ohm -- 74AHCT125 input
74AHCT125 VCC = 5 V
74AHCT125 output -- DIN of the first LED
74AHCT125 /OE -- GND
```

Power the strip from the DevKit 5V pin only while a single LED is lit (what this firmware does). Lighting the whole chain white needs an external 5 V supply. The 1000 µF capacitor sits at the strip plug.

Default order is **string-major**: walk the G string from the nut toward the bridge, then D, then A, then E. Semitone 0 is the open string, at the nut. LED index is `string * 25 + semitone` with string 0=G, 1=D, 2=A, 3=E.

Set `VIOTIN_LED_ORDER` to 1 for **fret-major** (G, D, A, E at semitone 0, then the same four at semitone 1, and so on) if that is an easier harness. The distance from the nut does not change.

## Where to stick each LED

Vibrating length L = 328 mm. Distance from the nut:

```text
d = L * (1 - 2^(-n/12))
```

The same distance is used on every string. Rounded to 0.1 mm (the firmware uses the exact expression):

| Semitone | mm from nut | Semitone | mm from nut |
| --- | --- | --- | --- |
| 0 | 0.0 | 13 | 173.2 |
| 1 | 18.4 | 14 | 181.9 |
| 2 | 35.8 | 15 | 190.1 |
| 3 | 52.2 | 16 | 197.8 |
| 4 | 67.7 | 17 | 205.1 |
| 5 | 82.3 | 18 | 212.0 |
| 6 | 96.1 | 19 | 218.5 |
| 7 | 109.1 | 20 | 224.7 |
| 8 | 121.4 | 21 | 230.5 |
| 9 | 133.0 | 22 | 236.0 |
| 10 | 143.9 | 23 | 241.1 |
| 11 | 154.2 | 24 | 246.0 |
| 12 | 164.0 | | |

Semitone 12 is the octave (half the string). Semitone 24 is two octaves, which is E7 on the E string. A 144 LED/m strip is only a donor: cut LEDs off it and place them at these distances. Do not leave them on the strip's even pitch.

100 LEDs is the default (25 positions × 4 strings). Drop `VIOTIN_SEMITONES_PER_STRING` if the fingerboard is shorter than 246 mm. Sixteen positions (semitone 15, about 190 mm) still covers first through about fifth position.

## Power

USB into the DevKit is enough for one lit LED plus the ESP32. A LiPo is optional and not read until a 100k/100k divider from the pack lands on GPIO11 and `VIOTIN_HAS_BATTERY` is set to 1 in `src/main.cpp`. The divider halves a 4.2 V pack into the ADC2 range. Do not feed the pack straight into a GPIO.
