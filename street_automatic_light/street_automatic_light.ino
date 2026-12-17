/*
 * Arduino Street Automatic Light (Resistorless LDR + PWM LED Mode)
 *
 * Hardware Connections (Arduino UNO):
 *   - 2-Wire LDR : One leg to A0, other leg to GND (uses internal INPUT_PULLUP)
 *   - 3V LED     : Anode (+, long leg) to PWM Pin ~9, Cathode (-, short leg) to GND
 *
 * Serial Monitor:
 *   - 9600 baud (outputs raw 10-bit ADC lightValue from 0 to 1023)
 */

const int ldrPin = A0;
const int ledPin = 9;          // Must be a PWM pin (~9)
const int darkThreshold = 600; // With INPUT_PULLUP, HIGHER value = DARKER

void setup() {
  pinMode(ldrPin, INPUT_PULLUP); // Uses Arduino's built-in ~20k-50k pull-up resistor
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lightValue = analogRead(ldrPin);
  Serial.println(lightValue);

  // In darkness, LDR resistance rises, pulling A0 closer to 5V (1023)
  if (lightValue > darkThreshold) {
    analogWrite(ledPin, 150); // Caps effective average voltage around ~2.9V-3.0V
  } else {
    analogWrite(ledPin, 0);   // LED OFF in bright ambient light
  }

  delay(100);
}
