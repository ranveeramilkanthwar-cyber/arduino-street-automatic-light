# Arduino Automatic Street Light (Resistorless LDR + Web Dashboard)

An automatic street light system built on **Arduino UNO** using an internal pull-up LDR circuit (`A0`), a PWM-driven 3V streetlamp LED (`~9`), and an interactive **Web Serial + Simulator Dashboard**.

![Dashboard Preview](docs/images/dashboard-preview.png)

---

## Key Features
* **Minimalist Resistorless Hardware:** Uses the Arduino UNO's built-in `INPUT_PULLUP` resistor on `A0` for the 2-wire LDR and `analogWrite(ledPin, 150)` PWM limiting on pin `~9` for a 3V LED.
* **Real-Time Serial Telemetry (`9600` baud):** Streams 10-bit light sensor readings (`0–1023`) continuously every `100 ms`.
* **Interactive Web Dashboard:**
  * **Simulator Mode:** Test Daylight, Dusk, Night, and Pitch Dark levels with an animated streetlamp scene, threshold bar (`darkThreshold = 600`), live waveform canvas, and event log.
  * **Live Arduino UNO Mode:** Connect directly via **Web Serial API** (Chrome / Edge) to visualize live hardware readings in real time.

---

## Hardware Wiring

| Component | Pin 1 | Pin 2 | Firmware Config |
| --- | --- | --- | --- |
| **2-Wire LDR** | `A0` | `GND` *(do not wire to 5V)* | `pinMode(A0, INPUT_PULLUP)` |
| **3V LED** | Long leg (`+` Anode) -> `~9` | Short leg (`-` Cathode) -> `GND` | `analogWrite(9, 150)` when dark |

![Hardware Wiring Diagram](docs/images/wiring-diagram.png)

---

## How It Works

1. With `INPUT_PULLUP` enabled on `A0`, the internal pull-up resistor and the LDR form a voltage divider:
   * **Bright light:** LDR resistance is low -> `A0` is pulled toward `0 V` (`lightValue <= 600`) -> **LED OFF**.
   * **Darkness:** LDR resistance rises -> `A0` rises toward `5 V` (`lightValue > 600`) -> **LED ON (`PWM 150`, ~2.94 V avg)**.
2. Every `100 ms`, the UNO prints `lightValue` over Serial at `9600` baud for calibration or live dashboard graphing.

![Working Flow Diagram](docs/images/working-flow-diagram.png)

---

## Quick Start

### 1. Upload the Arduino Sketch
1. Open [street_automatic_light/street_automatic_light.ino](street_automatic_light/street_automatic_light.ino) in **Arduino IDE**.
2. Select **Board:** `Arduino UNO` and your active serial port (e.g. `COM3`).
3. Click **Upload**, then open **Serial Monitor** at `9600` baud to confirm live readings (`0–1023`).

### 2. Launch the Web Dashboard
Open [dashboard/index.html](dashboard/index.html) directly in Chrome or Edge (or serve locally over HTTP for Web Serial):

```bash
cd dashboard
python -m http.server 8000
```

Then visit `http://localhost:8000` and click **Connect Arduino UNO** (or use **Simulator Mode** right away).

---

## Documentation
* [Project Explanation](docs/PROJECT_EXPLANATION.md) — Voltage divider math, PWM voltage limiting, and dashboard modes.
* [Hardware Wiring Guide](docs/HARDWARE_WIRING_GUIDE.md) — Pinout table, safety notes, and threshold calibration steps.
* [Architecture & Working Flow](docs/ARCHITECTURE_AND_WORKING.md) — Folder layout, 100 ms firmware loop, and Web Serial protocol.
