# Hank's Viotin BLE protocol

The violin advertises as **Hank's Viotin** and includes this primary service UUID in the advertisement. The link is open (no pairing PIN) so Chrome and Edge can connect with the Web Bluetooth API. Do not put secrets on it. A pitch and an LED color are not secret, and anyone in the room can connect.

All multi-byte integers are little-endian. Frequencies are IEEE-754 binary32, also little-endian. Strings are ASCII, NUL padded. Each packet is short enough for the default ATT payload (20 bytes) so a notify works before MTU negotiation.

## UUIDs

| Name | UUID | Properties |
| --- | --- | --- |
| Viotin service | `56494f54-0001-4000-8000-48414e4b0001` | primary |
| Pitch | `56494f54-0002-4000-8000-48414e4b0002` | read, notify |
| LED command | `56494f54-0003-4000-8000-48414e4b0003` | write, write without response |
| Device info | `56494f54-0004-4000-8000-48414e4b0004` | read |

When `VIOTIN_HAS_BATTERY` is 1, the firmware also exposes the standard Battery Service `0000180f-0000-1000-8000-00805f9b34fb` and Battery Level `00002a19-0000-1000-8000-00805f9b34fb` (uint8 percent). Until that divider is wired, battery state lives only in Device info as "unknown".

The Studio's copy of this layout is `client/src/viotin/protocol.js`. The firmware's copy is `src/ble_proto.c`. Both are checked against the vectors below.

## Pitch (20 bytes, notify about every 50 ms)

| Offset | Type | Field |
| --- | --- | --- |
| 0 | uint8 | version, always 1 |
| 1 | uint8 | MIDI note, 0 when no pitch. A4 is 69, G3 is 55, E7 is 100. |
| 2 | int8 | cents versus that MIDI note, −128..127. In tune is −5..+5. |
| 3 | uint8 | confidence 0..100 |
| 4 | float32 | frequency in Hz, 0 when no pitch |
| 8 | uint8 | string index: 0=G, 1=D, 2=A, 3=E, 255=unknown |
| 9 | uint8 | flags |
| 10 | char[8] | note name, sharps, for example `A4`, `F#5`, `G3` |
| 18 | uint16 | sequence, wraps |

Flags:

| Bit | Meaning |
| --- | --- |
| 0 | a pitch was accepted |
| 1 | in tune (bit 0 set and cents within ±5) |
| 2 | flat (bit 0 set and cents < −5) |
| 3 | sharp (bit 0 set and cents > +5) |

Reference vector, A4 at 440 Hz, 0 cents, confidence 90, A string, in tune, sequence 7:

```text
01 45 00 5a 00 00 dc 43 02 03 41 34 00 00 00 00 00 00 07 00
```

## LED command (16 bytes, write)

| Offset | Type | Field |
| --- | --- | --- |
| 0 | uint8 | version, always 1 |
| 1 | uint8 | mode: 0 off, 1 tune, 2 lesson |
| 2 | uint8 | target MIDI note. 0 means none. Ignored in tune mode. |
| 3 | uint8 | string index 0=G .. 3=E, or 255 to derive from the MIDI note |
| 4 | uint8 | semitone from the nut, or 255 to derive |
| 5 | uint8 | red |
| 6 | uint8 | green |
| 7 | uint8 | blue |
| 8 | uint8 | flags. Bit 1: use red/green/blue as the lesson "waiting" color. Otherwise the firmware uses amber (255, 160, 0). |
| 9 | char[6] | optional note name, for example `C5` |
| 15 | uint8 | reserved, write 0 |

Tune mode does not use the target. The firmware places the **played** note and colors it:

| Cents | Color |
| --- | --- |
| −5..+5 | green (0, 180, 0) |
| below −5 | red (180, 0, 0), flat |
| above +5 | blue (0, 0, 180), sharp |

Lesson mode lights the target. If string and semitone are in range, those are used (so a note can sit on a lower string than the default). Otherwise the firmware picks the smallest non-negative semitone. The LED stays amber until the played MIDI note matches the target, then it uses the tune colors above. Mode 0 clears the chain.

One LED is on at a time. Brightness on the strip is scaled to 64/255 so a stuck pixel cannot pull much current.

Reference vector, lesson mode, C5 (MIDI 72) on the A string at semitone 3:

```text
01 02 48 02 03 00 00 00 00 43 35 00 00 00 00 00
```

A tune-mode command is mode 1 with string and semitone 255.

## Device info (20 bytes, read)

| Offset | Type | Field |
| --- | --- | --- |
| 0 | uint8 | version, always 1 |
| 1 | uint8 | battery percent, 255 when unknown |
| 2 | uint16 | battery millivolts, 0 when unknown |
| 4 | char[10] | firmware version, `0.1.0` |
| 14 | uint8 | string count |
| 15 | uint8 | semitones per string, including the open string |
| 16 | uint16 | vibrating string length in millimeters |
| 18 | uint8 | LED order: 0 string-major, 1 fret-major |
| 19 | uint8 | LED count |

Reference vector for the default board (USB powered, 4×25 LEDs, 328 mm):

```text
01 ff 00 00 30 2e 31 2e 30 00 00 00 00 00 04 19 48 01 00 64
```

## Studio behavior

The page writes a tune command when the tuner opens, a lesson command when the current song note changes, and an off command from the Lights off button. Pitch notifications drive the needle, the strobe, and the on-screen LED preview. The preview uses the same color rules as `viotin_led_decision` in the firmware.
