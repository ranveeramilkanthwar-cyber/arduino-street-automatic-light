(() => {
  const DARK_THRESHOLD = 600;
  const PWM_NIGHT = 150;
  const MAX_ADC = 1023;
  const HISTORY_LEN = 75;

  const connectBtn = document.getElementById("connectBtn");
  const modePill = document.getElementById("modePill");
  const lampStateBadge = document.getElementById("lampStateBadge");
  const skyBackdrop = document.getElementById("skyBackdrop");
  const ledBulb = document.getElementById("ledBulb");
  const lightCone = document.getElementById("lightCone");
  const pwmValueEl = document.getElementById("pwmValue");
  const avgVoltValueEl = document.getElementById("avgVoltValue");
  const adcValueEl = document.getElementById("adcValue");
  const gaugeFill = document.getElementById("gaugeFill");
  const lightSlider = document.getElementById("lightSlider");
  const sliderReadout = document.getElementById("sliderReadout");
  const serialLog = document.getElementById("serialLog");
  const clearLogBtn = document.getElementById("clearLogBtn");
  const chartCanvas = document.getElementById("adcChart");
  const ctx = chartCanvas.getContext("2d");

  let isLiveSerial = false;
  let serialPort = null;
  let serialReader = null;
  let currentAdc = Number(lightSlider.value);
  let lastLampOn = null;
  const history = Array(HISTORY_LEN).fill(currentAdc);

  function appendLog(message, cssClass = "") {
    const line = document.createElement("div");
    if (cssClass) line.className = cssClass;
    const stamp = new Date().toLocaleTimeString([], { hour12: false });
    line.textContent = `[${stamp}] ${message}`;
    serialLog.appendChild(line);
    while (serialLog.children.length > 80) {
      serialLog.removeChild(serialLog.firstChild);
    }
    serialLog.scrollTop = serialLog.scrollHeight;
  }

  function applyReading(rawAdc, logAll = false) {
    const adc = Math.max(0, Math.min(MAX_ADC, Math.round(rawAdc)));
    currentAdc = adc;
    const lampOn = adc > DARK_THRESHOLD;
    const pwm = lampOn ? PWM_NIGHT : 0;
    const avgVolts = ((pwm / 255) * 5).toFixed(2);

    adcValueEl.textContent = String(adc);
    sliderReadout.textContent = String(adc);
    pwmValueEl.textContent = `${pwm} / 255`;
    avgVoltValueEl.textContent = lampOn ? `~${avgVolts} V` : "0.00 V";
    gaugeFill.style.width = `${((adc / MAX_ADC) * 100).toFixed(1)}%`;

    if (lampOn) {
      lampStateBadge.textContent = "NIGHT · ON";
      lampStateBadge.className = "state-badge state-night";
      skyBackdrop.classList.remove("daytime");
      ledBulb.classList.remove("off");
      lightCone.classList.remove("off");
    } else {
      lampStateBadge.textContent = "DAYLIGHT · OFF";
      lampStateBadge.className = "state-badge state-day";
      skyBackdrop.classList.add("daytime");
      ledBulb.classList.add("off");
      lightCone.classList.add("off");
    }

    if (lastLampOn !== lampOn) {
      lastLampOn = lampOn;
      appendLog(
        lampOn
          ? `A0=${adc} (> ${DARK_THRESHOLD}) -> Streetlamp ON (PWM ${PWM_NIGHT}, ~2.94V)`
          : `A0=${adc} (<= ${DARK_THRESHOLD}) -> Streetlamp OFF (PWM 0, 0.00V)`,
        lampOn ? "log-night" : "log-day"
      );
    } else if (logAll) {
      appendLog(`Serial RX: lightValue = ${adc}`);
    }
  }

  function drawChart() {
    const w = chartCanvas.width;
    const h = chartCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Horizontal grid lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((ratio) => {
      const y = h * ratio;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    });

    // Threshold line at 600
    const threshY = h - (DARK_THRESHOLD / MAX_ADC) * (h - 16) - 8;
    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, threshY);
    ctx.lineTo(w, threshY);
    ctx.stroke();
    ctx.restore();

    // ADC waveform
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    history.forEach((val, idx) => {
      const x = (idx / (HISTORY_LEN - 1)) * w;
      const y = h - (val / MAX_ADC) * (h - 16) - 8;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  lightSlider.addEventListener("input", () => {
    if (isLiveSerial) return;
    applyReading(Number(lightSlider.value));
  });

  document.querySelectorAll("[data-adc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isLiveSerial) return;
      const val = Number(btn.getAttribute("data-adc"));
      lightSlider.value = String(val);
      applyReading(val);
    });
  });

  clearLogBtn.addEventListener("click", () => {
    serialLog.innerHTML = "";
  });

  async function disconnectSerial() {
    isLiveSerial = false;
    try {
      if (serialReader) {
        await serialReader.cancel();
        serialReader.releaseLock();
      }
      if (serialPort) {
        await serialPort.close();
      }
    } catch (_) {
      // Ignore close cleanup errors
    }
    serialReader = null;
    serialPort = null;
    lightSlider.disabled = false;
    modePill.textContent = "SIMULATOR MODE";
    modePill.className = "pill pill-sim";
    connectBtn.textContent = "Connect Arduino UNO";
    appendLog("Disconnected from Arduino serial port; returned to Simulator Mode.");
  }

  connectBtn.addEventListener("click", async () => {
    if (isLiveSerial) {
      await disconnectSerial();
      return;
    }

    if (!("serial" in navigator)) {
      appendLog("Web Serial API is unavailable in this browser. Use Chrome or Edge over localhost/HTTPS.");
      return;
    }

    try {
      serialPort = await navigator.serial.requestPort();
      await serialPort.open({ baudRate: 9600 });
      isLiveSerial = true;
      lightSlider.disabled = true;
      modePill.textContent = "LIVE UNO · 9600 BAUD";
      modePill.className = "pill pill-live";
      connectBtn.textContent = "Disconnect UNO";
      appendLog("Connected to Arduino UNO at 9600 baud.");

      const decoder = new TextDecoderStream();
      serialPort.readable.pipeTo(decoder.writable);
      serialReader = decoder.readable.getReader();

      let buffer = "";
      while (isLiveSerial) {
        const { value, done } = await serialReader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const parsed = Number.parseInt(line.trim(), 10);
          if (!Number.isNaN(parsed)) {
            lightSlider.value = String(Math.max(0, Math.min(MAX_ADC, parsed)));
            applyReading(parsed);
            history.push(parsed);
            if (history.length > HISTORY_LEN) history.shift();
            drawChart();
          }
        }
      }
    } catch (err) {
      appendLog(`Serial connection note: ${err.message || err}`);
      await disconnectSerial();
    }
  });

  // Seed waveform with realistic slight curve for visual clarity on initial load
  for (let i = 0; i < HISTORY_LEN; i += 1) {
    const wave = Math.round(520 + Math.sin(i * 0.14) * 240);
    history[i] = Math.max(0, Math.min(MAX_ADC, wave));
  }
  history[HISTORY_LEN - 1] = currentAdc;

  applyReading(currentAdc);
  drawChart();

  // Simulator sampling tick (matches Arduino's 100 ms delay loop)
  setInterval(() => {
    if (isLiveSerial) return;
    const jitter = Math.round((Math.random() - 0.5) * 8);
    const val = Math.max(0, Math.min(MAX_ADC, Number(lightSlider.value) + jitter));
    applyReading(val);
    history.push(val);
    if (history.length > HISTORY_LEN) history.shift();
    drawChart();
  }, 150);
})();
