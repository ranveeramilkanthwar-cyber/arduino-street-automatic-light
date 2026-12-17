# Hardware Wiring Guide

![Hardware Wiring Diagram](images/wiring-diagram.png)

## 1. Bill of Materials
| Component | Quantity | Notes |
| --- | --- | --- |
| Arduino UNO (R3 / ATmega328P) | 1 | Powered via USB (5 V) |
| 2-Wire LDR (Photoresistor) | 1 | Non-polarized |
| 3V LED | 1 | Long leg = Anode (`+`), Short leg = Cathode (`-`) |
| Jumper Wires / Breadboard | As needed | Optional if plugging directly into headers |

---

## 2. Pin-to-Pin Connections

### 2-Wire LDR (Light Sensor)
1. Connect **one leg** of the LDR to **Analog Pin `A0`**.
2. Connect the **other leg** of the LDR to **`GND`**.
3. **Do NOT connect the LDR to `5V`** — `pinMode(A0, INPUT_PULLUP)` already supplies the internal `5 V` pull-up path.

### 3V Streetlamp LED
1. Connect the **long leg (Anode, `+`)** of the 3V LED to **Digital PWM Pin `~9`**.
2. Connect the **short leg (Cathode, `-`)** of the LED to **`GND`**.

---

## 3. Practical Safety & Calibration Tips
* **Why pin `~9`?** Only pins marked with `~` (`3, 5, 6, 9, 10, 11` on Arduino UNO) support hardware PWM via `analogWrite()`.
* **Resistors for long-term use:** PWM at `150` keeps the *average* voltage around `~2.94 V`, though each HIGH pulse still switches at `5 V`. For permanent installations or higher-current LEDs, placing a `220 Ω`–`330 Ω` resistor in series with pin `~9` further protects both the LED and the microcontroller pin.
* **Troubleshooting a constant `1023` reading:**
  * A steady `1023` at `9600` baud means `A0` is sitting at `5 V` (open circuit or very dark).
  * Verify both LDR legs make firm contact with `A0` and `GND` (not an empty breadboard rail or `5V`).
* **Adjusting sensitivity:** Open Serial Monitor (`9600` baud), note the reading in room light and when covered, and set `darkThreshold` halfway between them.
