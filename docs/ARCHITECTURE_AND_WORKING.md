# Architecture & Working Flow

![Working Flow Diagram](images/working-flow-diagram.png)

## 1. Repository Architecture
```text
street-automatic-light/
├── .gitignore
├── README.md
├── street_automatic_light/
│   └── street_automatic_light.ino   # Arduino UNO firmware (A0 LDR + PWM ~9 LED)
├── dashboard/
│   ├── index.html                   # Streetlamp monitor & Web Serial UI
│   ├── style.css                    # Dark-mode responsive layout & animations
│   └── app.js                       # Simulator loop, canvas waveform, 9600 baud Web Serial parser
└── docs/
    ├── ARCHITECTURE_AND_WORKING.md  # System flow and technical reference
    ├── HARDWARE_WIRING_GUIDE.md     # Pinout, safety notes, and calibration
    ├── PROJECT_EXPLANATION.md       # Voltage divider & PWM explanation
    └── images/
        ├── dashboard-preview.png    # Live rendered web dashboard preview
        ├── wiring-diagram.png       # Pinout & resistorless wiring schematic
        └── working-flow-diagram.png # Firmware control loop & ADC response curve
```

---

## 2. Firmware Execution Cycle (`100 ms`)
1. **Initialization (`setup()`):**
   * Configures `A0` with `INPUT_PULLUP` (~20 kΩ–50 kΩ internal pull-up to 5 V).
   * Configures pin `9` as `OUTPUT` for PWM driving.
   * Starts UART telemetry at `9600` baud.
2. **Sample (`loop()`):**
   * Reads `analogRead(ldrPin)` (`0–1023`, 10-bit resolution).
   * Prints the integer reading followed by `\r\n` over USB Serial.
3. **Actuate:**
   * If `lightValue > 600` -> `analogWrite(ledPin, 150)` (~58.8% duty cycle, LED ON).
   * Else (`<= 600`) -> `analogWrite(ledPin, 0)` (0% duty cycle, LED OFF).
4. **Pace:** Waits `100 ms` before the next sample (~10 Hz update rate).

---

## 3. Web Dashboard Telemetry Protocol
The browser dashboard uses the **Web Serial API** (`navigator.serial.requestPort()`) at `9600` baud:
* Incoming bytes are decoded via `TextDecoderStream` and split on `\r?\n`.
* Each valid integer line (`0–1023`) updates the streetlamp scene, PWM duty readout (`150 / 255`), average voltage (`~2.94 V` / `0.00 V`), threshold gauge, scrolling waveform canvas, and transition log.
* When no physical board is connected, **Simulator Mode** runs locally in the browser using the same `darkThreshold = 600` rule.
