# Project Explanation — Arduino Automatic Street Light

## 1. Overview
This project builds an **automatic street light controller** on an **Arduino UNO** using only two external components:
1. A **2-wire LDR (Light Dependent Resistor)** connected to analog input `A0` and `GND`.
2. A **3V LED** connected to PWM output pin `~9` and `GND`.

No external pull-up or current-limiting resistors are required in this prototype because the Arduino UNO's internal pull-up resistor (`INPUT_PULLUP`) and PWM duty-cycle limiting (`analogWrite(ledPin, 150)`) handle both sensing and output regulation in software.

---

## 2. How the Resistorless Sensing Works
Normally, an LDR requires an external fixed resistor (typically `10 kΩ`) to form a voltage divider. Here, `setup()` enables the ATmega328P's built-in pull-up resistor on `A0`:

```cpp
pinMode(ldrPin, INPUT_PULLUP);
```

This connects `A0` internally to `5 V` through an approximate `20 kΩ–50 kΩ` pull-up resistance (`R_pullup`), while the LDR connects `A0` to `GND`:

$$V_{A0} = 5\text{ V} \times \frac{R_{\text{LDR}}}{R_{\text{pullup}} + R_{\text{LDR}}}$$

* **Bright Daylight:** `R_LDR` drops to a few hundred ohms or a few kilohms, pulling `A0` closer to `0 V` (`lightValue <= 600`). The LED turns **OFF**.
* **Darkness / Night:** `R_LDR` climbs into tens or hundreds of kilohms, letting the internal pull-up pull `A0` closer to `5 V` (`lightValue > 600`). The LED turns **ON**.

> **Why `>` instead of `<`?**
> Because the LDR is wired to `GND` (bottom leg of the divider) and `INPUT_PULLUP` is on top (`5 V`), **higher ADC values mean darker conditions**.

---

## 3. How the PWM Streetlamp Drive Works
When `lightValue > darkThreshold` (`600`), the firmware drives pin `~9` using:

```cpp
analogWrite(ledPin, 150);
```

* `150 / 255` corresponds to a **~58.8% PWM duty cycle**, yielding an average voltage of roughly **`~2.94 V`** (`5 V × 150 / 255`) for a 3 V streetlamp LED.
* When ambient light returns (`lightValue <= 600`), `analogWrite(ledPin, 0)` turns the LED completely off (`0 V`).

---

## 4. Web Dashboard & Serial Monitor
The `dashboard/` web app provides two modes:
* **Simulator Mode:** Lets you test Daylight (`140`), Dusk (`520`), Night (`780`), and Pitch Dark (`1023`) transitions with an animated streetlamp scene, threshold bar, live waveform, and event log.
* **Live UNO Mode (Web Serial API):** Connects directly to the Arduino UNO over USB at `9600` baud in Chrome or Edge to plot real-time `A0` readings from hardware.
