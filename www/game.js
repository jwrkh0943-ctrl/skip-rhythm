(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI elements
  const hudDistance = document.getElementById("hudDistance");
  const hudBounces = document.getElementById("hudBounces");
  const hudPearls = document.getElementById("hudPearls");
  const hudBest = document.getElementById("hudBest");
  const sceneryBadge = document.getElementById("sceneryBadge");
  const comboBadge = document.getElementById("comboBadge");
  const promptOverlay = document.getElementById("promptOverlay");
  const titleCard = document.getElementById("titleCard");
  const launchNeedle = document.getElementById("launchNeedle");
  const launchHint = document.getElementById("launchHint");
  const judgmentText = document.getElementById("judgmentText");
  const resultModal = document.getElementById("resultModal");
  const newRecordBadge = document.getElementById("newRecordBadge");
  const resDistance = document.getElementById("resDistance");
  const resBounces = document.getElementById("resBounces");
  const resCombo = document.getElementById("resCombo");
  const resPearls = document.getElementById("resPearls");
  const retryBtn = document.getElementById("retryBtn");
  const soundBtn = document.getElementById("soundBtn");
  const upgradeBar = document.getElementById("upgradeBar");
  const stoneList = document.getElementById("stoneList");

  const upgButtons = {
    power: { btn: document.getElementById("upgPower"), lv: document.getElementById("lvPower"), cost: document.getElementById("costPower") },
    spin: { btn: document.getElementById("upgSpin"), lv: document.getElementById("lvSpin"), cost: document.getElementById("costSpin") },
    pearl: { btn: document.getElementById("upgPearl"), lv: document.getElementById("lvPearl"), cost: document.getElementById("costPearl") },
  };

  // Persistent State
  const SAVE_KEY = "skip_rhythm_save_v1";
  const STONES = [
    { id: "river", name: "강돌", icon: "🪨", cost: 0, color: "#94a3b8", rim: "#e2e8f0", bonusBounce: 1.0, bonusPearl: 1.0 },
    { id: "slate", name: "청석", icon: "💠", cost: 80, color: "#38bdf8", rim: "#bae6fd", bonusBounce: 1.08, bonusPearl: 1.15 },
    { id: "jade", name: "옥돌", icon: "🟢", cost: 240, color: "#34d399", rim: "#a7f3d0", bonusBounce: 1.16, bonusPearl: 1.35 },
    { id: "gold", name: "황금돌", icon: "🟡", cost: 650, color: "#fbbf24", rim: "#fef08a", bonusBounce: 1.25, bonusPearl: 1.65 },
    { id: "meteor", name: "운석", icon: "☄️", cost: 1600, color: "#c084fc", rim: "#f5d0fe", bonusBounce: 1.38, bonusPearl: 2.1 },
  ];

  const SCENERIES = [
    {
      minDist: 0,
      name: "🌅 아침 안개 호수",
      skyTop: [45, 85, 138],
      skyBot: [246, 189, 148],
      sunColor: "rgba(255, 224, 178, 0.9)",
      mountainFar: [74, 96, 132],
      mountainNear: [43, 62, 94],
      waterTop: [36, 75, 118],
      waterBot: [18, 42, 74],
      stars: 0,
      aurora: false,
      fireflies: false,
    },
    {
      minDist: 140,
      name: "🌇 황금 노을 강변",
      skyTop: [88, 39, 96],
      skyBot: [249, 115, 62],
      sunColor: "rgba(255, 158, 94, 0.92)",
      mountainFar: [95, 48, 79],
      mountainNear: [54, 28, 56],
      waterTop: [120, 53, 82],
      waterBot: [36, 20, 48],
      stars: 0.15,
      aurora: false,
      fireflies: false,
    },
    {
      minDist: 320,
      name: "🍁 붉은 단풍 계곡",
      skyTop: [34, 49, 86],
      skyBot: [217, 119, 87],
      sunColor: "rgba(253, 224, 141, 0.85)",
      mountainFar: [110, 52, 54],
      mountainNear: [66, 28, 34],
      waterTop: [54, 52, 86],
      waterBot: [21, 24, 48],
      stars: 0.35,
      aurora: false,
      fireflies: true,
    },
    {
      minDist: 560,
      name: "🌙 별빛 달밤 호수",
      skyTop: [10, 17, 40],
      skyBot: [30, 58, 102],
      sunColor: "rgba(241, 245, 249, 0.95)",
      mountainFar: [25, 39, 72],
      mountainNear: [14, 23, 46],
      waterTop: [17, 36, 74],
      waterBot: [8, 17, 38],
      stars: 1.0,
      aurora: false,
      fireflies: true,
    },
    {
      minDist: 880,
      name: "🌌 오로라 빙하 호수",
      skyTop: [6, 18, 36],
      skyBot: [20, 83, 86],
      sunColor: "rgba(167, 243, 208, 0.9)",
      mountainFar: [22, 56, 78],
      mountainNear: [12, 34, 52],
      waterTop: [16, 64, 78],
      waterBot: [7, 24, 38],
      stars: 1.0,
      aurora: true,
      fireflies: true,
    },
  ];

  let save = {
    pearls: 0,
    bestDist: 0,
    bestBounces: 0,
    upgrades: { power: 1, spin: 1, pearl: 1 },
    unlockedStones: ["river"],
    selectedStone: "river",
    sound: true,
  };

  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      save = {
        ...save,
        ...parsed,
        upgrades: { ...save.upgrades, ...(parsed.upgrades || {}) },
        unlockedStones: Array.isArray(parsed.unlockedStones) ? parsed.unlockedStones : ["river"],
      };
    }
  } catch (_) {}

  function persist() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (_) {}
  }

  // Web Audio Synthesizer (100% original procedural sound)
  let audioCtx = null;
  const PENTATONIC = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];

  function ensureAudio() {
    if (!save.sound) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSkipTone(comboIdx, quality) {
    const ctxA = ensureAudio();
    if (!ctxA) return;
    const now = ctxA.currentTime;
    const note = PENTATONIC[Math.min(comboIdx, PENTATONIC.length - 1)];

    // Water droplet marimba tone
    const osc = ctxA.createOscillator();
    const gain = ctxA.createGain();
    osc.type = quality === "PERFECT" ? "triangle" : "sine";
    osc.frequency.setValueAtTime(note * 0.92, now);
    osc.frequency.exponentialRampToValueAtTime(note * 1.18, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(note, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(quality === "PERFECT" ? 0.22 : 0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(gain);
    gain.connect(ctxA.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  function playSplashSound() {
    const ctxA = ensureAudio();
    if (!ctxA) return;
    const now = ctxA.currentTime;
    const bufferSize = Math.floor(ctxA.sampleRate * 0.32);
    const buffer = ctxA.createBuffer(1, bufferSize, ctxA.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctxA.sampleRate * 0.08));
    }
    const noise = ctxA.createBufferSource();
    noise.buffer = buffer;

    const filter = ctxA.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.28);

    const gain = ctxA.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctxA.destination);
    noise.start(now);
  }

  // Resize
  let W = 0, H = 0, DPR = 1;
  let waterY = 0;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    waterY = H * 0.62;
  }
  window.addEventListener("resize", resize);
  resize();

  // Game State
  // phase: "idle" | "charging" | "flying" | "result"
  let phase = "idle";
  let gaugePos = 0;
  let gaugeDir = 1;
  let cameraX = 0;

  let stone = {
    x: 60,
    y: 0,
    vx: 0,
    vy: 0,
    rot: 0,
    vrot: 0,
    radius: 11,
  };

  let runStats = {
    distMeters: 0,
    bounces: 0,
    combo: 0,
    maxCombo: 0,
    pearlsEarned: 0,
    rhythmBoostUsedThisBounce: false,
  };

  let ripples = [];
  let particles = [];
  let floatingPopups = [];
  let stars = Array.from({ length: 55 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.56,
    r: 0.7 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2,
  }));

  function currentStoneCfg() {
    return STONES.find((s) => s.id === save.selectedStone) || STONES[0];
  }

  function upgCost(type) {
    const lv = save.upgrades[type];
    const base = type === "power" ? 15 : type === "spin" ? 20 : 25;
    return Math.floor(base * Math.pow(1.48, lv - 1));
  }

  function refreshHUD() {
    hudDistance.textContent = `${Math.floor(runStats.distMeters)}m`;
    hudBounces.textContent = `${runStats.bounces}`;
    hudPearls.textContent = `${save.pearls}`;
    hudBest.textContent = `${Math.floor(save.bestDist)}m (${save.bestBounces}회)`;
    soundBtn.textContent = save.sound ? "🔊" : "🔇";

    if (runStats.combo >= 2) {
      comboBadge.textContent = `${runStats.combo} COMBO`;
      comboBadge.classList.remove("hidden");
    } else {
      comboBadge.classList.add("hidden");
    }

    // Scenery badge
    let activeScenery = SCENERIES[0];
    for (const s of SCENERIES) {
      if (runStats.distMeters >= s.minDist) activeScenery = s;
    }
    sceneryBadge.textContent = activeScenery.name;

    // Upgrades
    for (const key of ["power", "spin", "pearl"]) {
      const c = upgCost(key);
      upgButtons[key].lv.textContent = `Lv.${save.upgrades[key]}`;
      upgButtons[key].cost.textContent = `🫧 ${c}`;
      if (save.pearls >= c) {
        upgButtons[key].btn.classList.add("affordable");
        upgButtons[key].btn.disabled = false;
      } else {
        upgButtons[key].btn.classList.remove("affordable");
        upgButtons[key].btn.disabled = true;
      }
    }

    // Stones
    stoneList.innerHTML = "";
    for (const st of STONES) {
      const unlocked = save.unlockedStones.includes(st.id);
      const chip = document.createElement("button");
      chip.className = "stone-chip" + (save.selectedStone === st.id ? " active" : "") + (!unlocked ? " locked" : "");
      chip.textContent = unlocked ? `${st.icon} ${st.name}` : `🔒 ${st.name} (${st.cost}🫧)`;
      chip.addEventListener("click", (e) => {
        e.stopPropagation();
        if (phase !== "idle") return;
        if (unlocked) {
          save.selectedStone = st.id;
          persist();
          refreshHUD();
        } else if (save.pearls >= st.cost) {
          save.pearls -= st.cost;
          save.unlockedStones.push(st.id);
          save.selectedStone = st.id;
          persist();
          showJudgment(`${st.icon} ${st.name} 해금!`, "#fde047");
          refreshHUD();
        } else {
          showJudgment(`진주 ${st.cost}개 필요`, "#f87171");
        }
      });
      stoneList.appendChild(chip);
    }
  }

  function showJudgment(text, color) {
    judgmentText.textContent = text;
    judgmentText.style.color = color;
    judgmentText.classList.remove("show");
    void judgmentText.offsetWidth;
    judgmentText.classList.add("show");
    clearTimeout(showJudgment._t);
    showJudgment._t = setTimeout(() => {
      judgmentText.classList.remove("show");
    }, 620);
  }

  function resetToIdle() {
    phase = "idle";
    cameraX = 0;
    gaugePos = 0;
    gaugeDir = 1;
    launchNeedle.style.left = "0%";
    launchHint.textContent = "화면을 꾹 눌러 파워를 모으세요";
    stone.x = Math.min(84, W * 0.2);
    stone.y = waterY - 46;
    stone.vx = 0;
    stone.vy = 0;
    stone.rot = 0;
    runStats = {
      distMeters: 0,
      bounces: 0,
      combo: 0,
      maxCombo: 0,
      pearlsEarned: 0,
      rhythmBoostUsedThisBounce: false,
    };
    ripples = [];
    particles = [];
    floatingPopups = [];
    promptOverlay.classList.remove("hidden");
    titleCard.classList.remove("hidden");
    upgradeBar.classList.remove("hidden");
    resultModal.classList.add("hidden");
    refreshHUD();
  }

  function launchStone() {
    const cfg = currentStoneCfg();
    const powerLv = save.upgrades.power;
    const spinLv = save.upgrades.spin;

    // Evaluate gaugePos (0..1), green zone is 0.66..0.86
    const inPerfect = gaugePos >= 0.66 && gaugePos <= 0.86;
    const powerRatio = inPerfect ? 1.18 : 0.55 + gaugePos * 0.52;

    const baseVx = (410 + (powerLv - 1) * 48) * powerRatio * cfg.bonusBounce;
    stone.vx = baseVx;
    stone.vy = -120 - powerRatio * 65;
    stone.vrot = 14 + spinLv * 2.2;
    runStats.rhythmBoostUsedThisBounce = false;

    phase = "flying";
    promptOverlay.classList.add("hidden");
    upgradeBar.classList.add("hidden");

    if (inPerfect) {
      runStats.combo = 1;
      runStats.maxCombo = 1;
      showJudgment("PERFECT LAUNCH!", "#4ade80");
      playSkipTone(0, "PERFECT");
    } else {
      showJudgment("THROW!", "#bae6fd");
      playSkipTone(0, "GOOD");
    }
    refreshHUD();
  }

  function handleRhythmTap() {
    if (phase !== "flying" || runStats.rhythmBoostUsedThisBounce) return;
    const distToWater = waterY - stone.y;
    const spinLv = save.upgrades.spin;
    const perfectWindow = 42 + Math.min(28, (spinLv - 1) * 3);
    const goodWindow = 86 + Math.min(36, (spinLv - 1) * 4);

    if (stone.vy > 0 && distToWater >= -8 && distToWater <= goodWindow) {
      runStats.rhythmBoostUsedThisBounce = true;
      if (distToWater <= perfectWindow) {
        // Perfect rhythm skip!
        runStats.combo += 1;
        runStats.maxCombo = Math.max(runStats.maxCombo, runStats.combo);
        stone.vx = Math.min(stone.vx * 1.07 + 26, 1150);
        stone.vy = -Math.max(175, Math.abs(stone.vy) * 1.08);
        stone.y = waterY - 4;
        triggerSkipEffects("PERFECT");
      } else {
        runStats.combo += 1;
        runStats.maxCombo = Math.max(runStats.maxCombo, runStats.combo);
        stone.vx = stone.vx * 0.97 + 10;
        stone.vy = -Math.max(145, Math.abs(stone.vy) * 0.95);
        stone.y = waterY - 4;
        triggerSkipEffects("GREAT");
      }
      refreshHUD();
    } else if (distToWater > goodWindow) {
      // Early tap breaks combo slightly
      runStats.combo = 0;
      showJudgment("EARLY!", "#fca5a5");
      refreshHUD();
    }
  }

  function triggerSkipEffects(quality) {
    const cfg = currentStoneCfg();
    runStats.bounces += 1;
    const pearlMult = (1 + (save.upgrades.pearl - 1) * 0.35) * cfg.bonusPearl;
    const gained = Math.max(1, Math.round((quality === "PERFECT" ? 3 : 2) * pearlMult));
    runStats.pearlsEarned += gained;

    playSkipTone(runStats.combo, quality);

    if (quality === "PERFECT") {
      showJudgment(`PERFECT! ×${runStats.combo}`, "#fde047");
    } else if (quality === "GREAT") {
      showJudgment("GREAT!", "#38bdf8");
    }

    ripples.push({
      x: stone.x,
      y: waterY + 2,
      rx: 8,
      ry: 3,
      alpha: 0.95,
      gold: quality === "PERFECT",
    });

    const dropCount = quality === "PERFECT" ? 14 : 8;
    for (let i = 0; i < dropCount; i++) {
      particles.push({
        x: stone.x,
        y: waterY,
        vx: (Math.random() - 0.65) * 140,
        vy: -50 - Math.random() * 140,
        r: 1.8 + Math.random() * 2.5,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        color: quality === "PERFECT" ? "#fef08a" : "#e0f2fe",
      });
    }

    floatingPopups.push({
      x: stone.x,
      y: waterY - 22,
      text: `+${gained} 🫧`,
      life: 0.9,
    });
  }

  function finishRun() {
    phase = "result";
    playSplashSound();

    for (let i = 0; i < 20; i++) {
      particles.push({
        x: stone.x,
        y: waterY,
        vx: (Math.random() - 0.5) * 180,
        vy: -70 - Math.random() * 160,
        r: 2 + Math.random() * 3,
        life: 0.8,
        maxLife: 0.8,
        color: "#bae6fd",
      });
    }

    const distFinal = Math.floor(runStats.distMeters);
    const distBonus = Math.floor(distFinal / 18 * (1 + (save.upgrades.pearl - 1) * 0.25));
    const totalPearls = runStats.pearlsEarned + distBonus;
    save.pearls += totalPearls;

    const isRecord = distFinal > save.bestDist;
    if (isRecord) save.bestDist = distFinal;
    if (runStats.bounces > save.bestBounces) save.bestBounces = runStats.bounces;
    persist();

    newRecordBadge.classList.toggle("hidden", !isRecord);
    resDistance.textContent = `${distFinal}m`;
    resBounces.textContent = `${runStats.bounces}회`;
    resCombo.textContent = `${runStats.maxCombo}`;
    resPearls.textContent = `+${totalPearls} 🫧`;
    resultModal.classList.remove("hidden");
    refreshHUD();
  }

  // Pointer / Touch Controls
  function onPointerDown(e) {
    if (e.target.closest("button") || e.target.closest(".modal")) return;
    ensureAudio();
    if (phase === "idle") {
      phase = "charging";
      titleCard.classList.add("hidden");
      launchHint.textContent = "초록 구간에서 손가락을 떼세요!";
    } else if (phase === "flying") {
      handleRhythmTap();
    }
  }

  function onPointerUp() {
    if (phase === "charging") {
      launchStone();
    }
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);

  retryBtn.addEventListener("click", () => {
    ensureAudio();
    resetToIdle();
  });

  soundBtn.addEventListener("click", () => {
    save.sound = !save.sound;
    if (save.sound) ensureAudio();
    persist();
    refreshHUD();
  });

  for (const key of ["power", "spin", "pearl"]) {
    upgButtons[key].btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (phase !== "idle") return;
      const cost = upgCost(key);
      if (save.pearls >= cost) {
        save.pearls -= cost;
        save.upgrades[key] += 1;
        persist();
        playSkipTone(save.upgrades[key], "PERFECT");
        refreshHUD();
      }
    });
  }

  // Color interpolation helper
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpRgb(c1, c2, t) {
    return `rgb(${Math.round(lerp(c1[0], c2[0], t))}, ${Math.round(lerp(c1[1], c2[1], t))}, ${Math.round(lerp(c1[2], c2[2], t))})`;
  }

  function getBlendedScenery(dist) {
    let idx = 0;
    for (let i = 0; i < SCENERIES.length; i++) {
      if (dist >= SCENERIES[i].minDist) idx = i;
    }
    const cur = SCENERIES[idx];
    const next = SCENERIES[Math.min(idx + 1, SCENERIES.length - 1)];
    if (cur === next) return { cur, next, t: 0 };
    const span = next.minDist - cur.minDist;
    const progress = Math.max(0, Math.min(1, (dist - cur.minDist - span * 0.65) / (span * 0.35)));
    return { cur, next, t: progress };
  }

  // Main Loop
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;

    update(dt, ts / 1000);
    render(ts / 1000);
    requestAnimationFrame(loop);
  }

  function update(dt, timeSec) {
    if (phase === "charging") {
      gaugePos += gaugeDir * dt * 1.45;
      if (gaugePos >= 1) {
        gaugePos = 1;
        gaugeDir = -1;
      } else if (gaugePos <= 0) {
        gaugePos = 0;
        gaugeDir = 1;
      }
      launchNeedle.style.left = `calc(${(gaugePos * 100).toFixed(1)}% - 3px)`;
    } else if (phase === "flying") {
      const gravity = 460;
      stone.vy += gravity * dt;
      stone.x += stone.vx * dt;
      stone.y += stone.vy * dt;
      stone.rot += stone.vrot * dt;

      // Air drag
      stone.vx *= Math.pow(0.965, dt * 60 / 60);

      runStats.distMeters = Math.max(runStats.distMeters, (stone.x - 80) / 18);
      cameraX = Math.max(0, stone.x - W * 0.24);

      // Water contact check (natural bounce if fast enough & spin helps)
      if (stone.y >= waterY && stone.vy > 0) {
        const spinFactor = 0.72 + Math.min(0.14, (save.upgrades.spin - 1) * 0.015);
        if (stone.vx > 115) {
          stone.y = waterY - 2;
          stone.vy = -Math.max(95, stone.vy * spinFactor);
          stone.vx *= 0.84;
          runStats.rhythmBoostUsedThisBounce = false;
          triggerSkipEffects("AUTO");
        } else {
          stone.y = waterY + 8;
          finishRun();
        }
      }

      hudDistance.textContent = `${Math.floor(runStats.distMeters)}m`;
      hudBounces.textContent = `${runStats.bounces}`;
      let activeScenery = SCENERIES[0];
      for (const s of SCENERIES) {
        if (runStats.distMeters >= s.minDist) activeScenery = s;
      }
      sceneryBadge.textContent = activeScenery.name;
    }

    // Update ripples & particles
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.rx += dt * 46;
      r.ry += dt * 13;
      r.alpha -= dt * 0.72;
      if (r.alpha <= 0) ripples.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatingPopups.length - 1; i >= 0; i--) {
      const f = floatingPopups[i];
      f.y -= dt * 36;
      f.life -= dt;
      if (f.life <= 0) floatingPopups.splice(i, 1);
    }
  }

  function render(timeSec) {
    const { cur, next, t } = getBlendedScenery(runStats.distMeters);

    // 1. Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, waterY);
    skyGrad.addColorStop(0, lerpRgb(cur.skyTop, next.skyTop, t));
    skyGrad.addColorStop(1, lerpRgb(cur.skyBot, next.skyBot, t));
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, waterY);

    // 2. Stars
    const starAlpha = lerp(cur.stars, next.stars, t);
    if (starAlpha > 0.02) {
      for (const st of stars) {
        const twinkle = 0.55 + 0.45 * Math.sin(timeSec * 2.2 + st.phase);
        ctx.fillStyle = `rgba(255, 255, 255, ${starAlpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Aurora (if active)
    if (cur.aurora || (next.aurora && t > 0.3)) {
      const aAlpha = cur.aurora ? 0.28 : 0.28 * t;
      const aurGrad = ctx.createLinearGradient(0, H * 0.06, W, H * 0.35);
      aurGrad.addColorStop(0, `rgba(52, 211, 153, ${aAlpha})`);
      aurGrad.addColorStop(0.5, `rgba(56, 189, 248, ${aAlpha * 0.9})`);
      aurGrad.addColorStop(1, `rgba(167, 139, 250, ${aAlpha * 0.7})`);
      ctx.fillStyle = aurGrad;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.25);
      for (let x = 0; x <= W; x += 40) {
        const y = H * 0.16 + Math.sin(x * 0.01 + timeSec * 0.8) * 24;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H * 0.34);
      ctx.lineTo(0, H * 0.34);
      ctx.closePath();
      ctx.fill();
    }

    // 4. Sun / Moon
    const sunX = W * 0.72;
    const sunY = waterY * 0.44;
    ctx.fillStyle = cur.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();

    // 5. Parallax Mountains
    drawMountainLayer(lerpRgb(cur.mountainFar, next.mountainFar, t), 0.08, 74, 1.0);
    drawMountainLayer(lerpRgb(cur.mountainNear, next.mountainNear, t), 0.18, 46, 2.3);

    // 6. Water
    const waterGrad = ctx.createLinearGradient(0, waterY, 0, H);
    waterGrad.addColorStop(0, lerpRgb(cur.waterTop, next.waterTop, t));
    waterGrad.addColorStop(1, lerpRgb(cur.waterBot, next.waterBot, t));
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, waterY, W, H - waterY);

    // Sun reflection shimmer on water
    ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
    for (let i = 0; i < 9; i++) {
      const ry = waterY + 12 + i * 16;
      const rw = 54 - i * 4 + Math.sin(timeSec * 2 + i) * 8;
      ctx.fillRect(sunX - rw / 2, ry, rw, 2.2);
    }

    // 7. Ripples
    for (const r of ripples) {
      const sx = r.x - cameraX;
      ctx.strokeStyle = r.gold
        ? `rgba(253, 224, 71, ${r.alpha})`
        : `rgba(224, 242, 254, ${r.alpha * 0.85})`;
      ctx.lineWidth = r.gold ? 2.4 : 1.6;
      ctx.beginPath();
      ctx.ellipse(sx, r.y, r.rx, r.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 8. Rhythm Timing Ring when stone approaches water!
    if (phase === "flying" && stone.vy > 0 && !runStats.rhythmBoostUsedThisBounce) {
      const distToWater = waterY - stone.y;
      if (distToWater > 0 && distToWater < 110) {
        const sx = stone.x - cameraX;
        const ratio = Math.max(0, Math.min(1, distToWater / 110));
        const ringR = 14 + ratio * 38;
        const inZone = distToWater <= 45;
        ctx.strokeStyle = inZone ? "#4ade80" : "rgba(255, 255, 255, 0.78)";
        ctx.lineWidth = inZone ? 3 : 2;
        ctx.beginPath();
        ctx.ellipse(sx, waterY, ringR, ringR * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Inner target ring
        ctx.strokeStyle = "rgba(253, 224, 71, 0.7)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(sx, waterY, 15, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 9. Stone & Shadow
    if (phase !== "result") {
      const sx = stone.x - cameraX;
      const heightRatio = Math.max(0.25, 1 - (waterY - stone.y) / 200);
      ctx.fillStyle = `rgba(0, 0, 0, ${0.28 * heightRatio})`;
      ctx.beginPath();
      ctx.ellipse(sx, waterY + 3, 10 * heightRatio, 3.5 * heightRatio, 0, 0, Math.PI * 2);
      ctx.fill();

      const cfg = currentStoneCfg();
      ctx.save();
      ctx.translate(sx, stone.y);
      ctx.rotate(stone.rot);
      ctx.fillStyle = cfg.color;
      ctx.strokeStyle = cfg.rim;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, stone.radius, stone.radius * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 10. Particles & Floating Popups
    for (const p of particles) {
      const sx = p.x - cameraX;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(sx, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = "700 14px sans-serif";
    ctx.textAlign = "center";
    for (const f of floatingPopups) {
      const sx = f.x - cameraX;
      ctx.fillStyle = `rgba(224, 242, 254, ${Math.min(1, f.life * 1.4)})`;
      ctx.fillText(f.text, sx, f.y);
    }
  }

  function drawMountainLayer(color, parallax, peakHeight, seed) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    const offset = cameraX * parallax;
    for (let x = 0; x <= W + 24; x += 24) {
      const wx = x + offset;
      const h =
        Math.sin(wx * 0.0045 + seed) * peakHeight * 0.55 +
        Math.cos(wx * 0.011 + seed * 2.1) * peakHeight * 0.35 +
        peakHeight * 0.85;
      ctx.lineTo(x, waterY - Math.max(12, h));
    }
    ctx.lineTo(W, waterY);
    ctx.closePath();
    ctx.fill();
  }

  resetToIdle();
  requestAnimationFrame(loop);
})();
