# Bill of materials

Rough single-quantity hobby prices in US dollars, late 2026, for one prototype. These are not quotes. The violin already has its piezo, so a disc is not listed.

| Qty | Part | Rough price | Why |
| --- | --- | --- | --- |
| 1 | ESP32-S3-DevKitC-1 | $10 | MCU, ADC, BLE. The firmware image is built for this board. |
| 1 | WS2812B strip, 1 m, 144 LED/m | $15 | Donor LEDs. Place 100 of them at the semitone distances in WIRING.md. |
| 1 | MCP6002, DIP-8 | $1 | 3.3 V rail-to-rail preamp. One channel is used. |
| 1 | 74AHCT125 | $1 | 3.3 V GPIO to 5 V LED data. |
| 1 | BAT54S | $0.30 | Dual Schottky clamp on the piezo node. |
| 1 | 1000 µF, 10 V electrolytic | $0.50 | Across the LED 5 V plug. |
| 1 | 10 µF electrolytic | $0.20 | Bias-node bypass. |
| 4 | 100 nF ceramic | $0.20 | Op-amp bypass, piezo coupling. |
| 1 | 2.2 nF ceramic | $0.10 | ADC pin roll-off. |
| 1 | 220 pF ceramic | $0.10 | Op-amp feedback compensation. |
| 1 | Resistor kit bits: 1k ×3, 10k ×1, 47k ×1, 100k ×4, 330 Ω ×1, 1M ×1 | $0.50 | Preamp, clamps, LED series resistor, optional battery divider. |
| 1 | Solderable protoboard and wire | $4 | Fits in the body later; a DevKit hanging out is fine for the first listen. |
| 1 | Connector that matches the violin pickup lead | $2 | Depends on the jack already in the instrument. |

USB-powered total: **about $35**.

Optional, only if it should run off a pack instead of the DevKit USB port:

| Qty | Part | Rough price |
| --- | --- | --- |
| 1 | LiPo 3.7 V, 500 mAh | $6 |
| 1 | TP4056 charger module with protection | $2 |

Add those two 100k divider resistors from the pack parts already in the kit. Battery reading stays compiled out until that divider is on GPIO11.

Not in this list, and not required for the prototype: a custom PCB, a smaller ESP32-S3-WROOM module, or a level shifter if experiments show this particular strip accepts 3.3 V data. Keep the 74AHCT125 in the plan. WS2812B on 5 V wants a high above about 3.5 V, and 3.3 V GPIO is under that.
