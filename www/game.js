(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI Elements
  const hudDistance = document.getElementById("hudDistance");
  const hudBounces = document.getElementById("hudBounces");
  const hudPearls = document.getElementById("hudPearls");
  const hudBest = document.getElementById("hudBest");
  const sceneryBadge = document.getElementById("sceneryBadge");
  const comboBadge = document.getElementById("comboBadge");
  const soundBtn = document.getElementById("soundBtn");
  const feverWrap = document.getElementById("feverWrap");
  const feverLabel = document.getElementById("feverLabel");
  const feverFill = document.getElementById("feverFill");

  const bossHud = document.getElementById("bossHud");
  const bossNameEl = document.getElementById("bossName");
  const bossHpText = document.getElementById("bossHpText");
  const bossFill = document.getElementById("bossFill");

  const promptOverlay = document.getElementById("promptOverlay");
  const titleCard = document.getElementById("titleCard");
  const launchGaugeWrap = document.getElementById("launchGaugeWrap");
  const launchNeedle = document.getElementById("launchNeedle");
  const launchHint = document.getElementById("launchHint");
  const judgmentText = document.getElementById("judgmentText");
  const upgradeBar = document.getElementById("upgradeBar");

  const resultModal = document.getElementById("resultModal");
  const newRecordBadge = document.getElementById("newRecordBadge");
  const resultTitle = document.getElementById("resultTitle");
  const resDistance = document.getElementById("resDistance");
  const resBounces = document.getElementById("resBounces");
  const resBosses = document.getElementById("resBosses");
  const resPearls = document.getElementById("resPearls");
  const adDoubleBtn = document.getElementById("adDoubleBtn");
  const retryBtn = document.getElementById("retryBtn");

  const stoneList = document.getElementById("stoneList");
  const upgPower = document.getElementById("upgPower");
  const upgSpin = document.getElementById("upgSpin");
  const upgPearl = document.getElementById("upgPearl");
  const lvPower = document.getElementById("lvPower");
  const lvSpin = document.getElementById("lvSpin");
  const lvPearl = document.getElementById("lvPearl");
  const costPower = document.getElementById("costPower");
  const costSpin = document.getElementById("costSpin");
  const costPearl = document.getElementById("costPearl");

  // AdMob / IAP integration hook for Play Store release
  window.SkipRhythmAds = {
    isNativeAdReady: false,
    showRewardedDouble(onReward) {
      // In Capacitor Android build, replace with AdMob Rewarded call
      onReward();
    },
  };

  // Stones & Scenery
  const STONES = [
    { id: "pebble", name: "매끈한 강돌", emoji: "🪨", cost: 0, bonusPower: 0, bonusSpin: 0, color: "#94a3b8", rim: "#e2e8f0", trail: "#bae6fd" },
    { id: "slate", name: "납작한 청석", emoji: "💠", cost: 40, bonusPower: 0.12, bonusSpin: 0.08, color: "#38bdf8", rim: "#bae6fd", trail: "#7dd3fc" },
    { id: "jade", name: "비취 옥돌", emoji: "🟢", cost: 120, bonusPower: 0.24, bonusSpin: 0.16, color: "#10b981", rim: "#a7f3d0", trail: "#6ee7b7" },
    { id: "amber", name: "태양 호박석", emoji: "🟡", cost: 280, bonusPower: 0.36, bonusSpin: 0.24, color: "#f59e0b", rim: "#fde68a", trail: "#fcd34d" },
    { id: "meteor", name: "별빛 운석", emoji: "☄️", cost: 600, bonusPower: 0.52, bonusSpin: 0.34, color: "#a855f7", rim: "#f0abfc", trail: "#e879f9" },
  ];

  const SCENERIES = [
    { min: 0, name: "🌅 아침 안개 호수", skyTop: "#1e3a8a", skyBot: "#fdba74", sun: "#fef08a", waterTop: "#1d4ed8", waterBot: "#082f49", hill: "#1e293b" },
    { min: 80, name: "🌇 황금 노을 강변", skyTop: "#4c1d95", skyBot: "#fb7185", sun: "#fde047", waterTop: "#7c2d12", waterBot: "#1e1b4b", hill: "#2e1065" },
    { min: 180, name: "🍁 붉은 단풍 계곡", skyTop: "#7f1d1d", skyBot: "#f59e0b", sun: "#fef3c7", waterTop: "#9a3412", waterBot: "#1c1917", hill: "#450a0a" },
    { min: 300, name: "🌌 별빛 달밤 호수", skyTop: "#020617", skyBot: "#1e1b4b", sun: "#e2e8f0", waterTop: "#0f172a", waterBot: "#020617", hill: "#0f172a", stars: true },
    { min: 450, name: "✨ 오로라 빙하 호수", skyTop: "#022c22", skyBot: "#0e7490", sun: "#a7f3d0", waterTop: "#155e75", waterBot: "#082f49", hill: "#064e3b", aurora: true },
  ];

  const BOSSES = [
    { name: "🐢 거대 바위 거북", emoji: "🐢", maxHp: 4, reward: 35, bodyColor: "#475569", accent: "#22c55e" },
    { name: "🐉 호수의 이무기", emoji: "🐉", maxHp: 6, reward: 55, bodyColor: "#0ea5e9", accent: "#fde047" },
    { name: "🐙 빙하 크라켄", emoji: "🐙", maxHp: 8, reward: 80, bodyColor: "#a855f7", accent: "#f43f5e" },
  ];

  const SAVE_KEY = "skip_rhythm_v2";
  let save = loadSave();

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      pearls: 20,
      bestDist: 0,
      bestBounces: 0,
      upgrades: { power: 1, spin: 1, pearl: 1 },
      unlockedStones: ["pebble"],
      selectedStone: "pebble",
      sound: true,
    };
  }

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (_) {}
  }

  // Web Audio + 120 BPM Rhythm BGM Sequencer
  let audioCtx = null;
  let bgmTimer = null;
  let bgmStep = 0;
  const BPM_NORMAL = 120; // 0.5s per beat
  const BPM_FEVER = 140;

  function ensureAudio() {
    if (!save.sound) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function playKick(time, strong = true) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(strong ? 150 : 110, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
    gain.gain.setValueAtTime(strong ? 0.28 : 0.16, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(time);
    osc.stop(time + 0.14);
  }

  function playHiHat(time, open = false) {
    if (!audioCtx) return;
    const bufferSize = audioCtx.sampleRate * (open ? 0.08 : 0.035);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 6500;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(open ? 0.08 : 0.045, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + (open ? 0.08 : 0.035));
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(time);
  }

  const BGM_NOTES = [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 293.66];
  function startBGM() {
    stopBGM();
    if (!save.sound) return;
    const ctxA = ensureAudio();
    if (!ctxA) return;
    bgmStep = 0;
    const tick = () => {
      if (state !== STATE.FLYING || !save.sound) return;
      const bpm = feverActive ? BPM_FEVER : BPM_NORMAL;
      const eighthMs = (60 / bpm / 2) * 1000;
      const now = ctxA.currentTime;
      const step = bgmStep % 8;

      if (step % 2 === 0) playKick(now, step % 4 === 0);
      else playHiHat(now, step === 7);

      // Melodic synth pulse
      const note = BGM_NOTES[step] * (feverActive ? 1.5 : 1);
      const osc = ctxA.createOscillator();
      const gain = ctxA.createGain();
      osc.type = feverActive ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(feverActive ? 0.06 : 0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctxA.destination);
      osc.start(now);
      osc.stop(now + 0.15);

      bgmStep += 1;
      bgmTimer = setTimeout(tick, eighthMs);
    };
    tick();
  }

  function stopBGM() {
    if (bgmTimer) {
      clearTimeout(bgmTimer);
      bgmTimer = null;
    }
  }

  function playTone(freq, duration = 0.14, type = "sine", gainVal = 0.15) {
    const ctxAudio = ensureAudio();
    if (!ctxAudio) return;
    const now = ctxAudio.currentTime;
    const osc = ctxAudio.createOscillator();
    const gain = ctxAudio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctxAudio.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
  function playSkipSound(combo, quality) {
    const ctxA = ensureAudio();
    if (!ctxA) return;
    const now = ctxA.currentTime;
    const note = SCALE[Math.min(combo, SCALE.length - 1)];
    if (quality === "perfect") {
      playKick(now, true);
      playTone(note, 0.18, "triangle", 0.22);
      setTimeout(() => playTone(note * 1.5, 0.14, "sine", 0.12), 35);
    } else if (quality === "good") {
      playKick(now, false);
      playTone(note, 0.15, "sine", 0.15);
    } else {
      playTone(170, 0.12, "sine", 0.11);
    }
  }

  function playFeverSound() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.18, "triangle", 0.16), i * 55);
    });
  }

  function playBossHitSound(killed) {
    if (killed) {
      [392, 523.25, 659.25, 1046.5].forEach((f, i) => {
        setTimeout(() => playTone(f, 0.24, "sawtooth", 0.12), i * 65);
      });
    } else {
      playTone(140, 0.16, "sawtooth", 0.15);
      setTimeout(() => playTone(220, 0.12, "triangle", 0.12), 45);
    }
  }

  function playSplashFail() {
    playTone(130, 0.28, "sawtooth", 0.12);
  }

  // Canvas resize
  let W = 0, H = 0, DPR = 1;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  // Game State (Vertical Scroll Perspective)
  const STATE = {
    IDLE: "idle",
    CHARGING: "charging",
    FLYING: "flying",
    RESULT: "result",
  };
  let state = STATE.IDLE;

  let chargeVal = 0;
  let chargeDir = 1;
  let distance = 0;
  let scrollZ = 0;
  let bounces = 0;
  let combo = 0;
  let maxCombo = 0;
  let runPearls = 0;
  let lastRunPearls = 0;
  let adDoubled = false;

  // Fever
  let feverMeter = 0; // 0..100
  let feverActive = false;
  let feverTimer = 0;

  // Boss
  let nextBossDist = 120;
  let bossIndex = 0;
  let activeBoss = null; // { name, emoji, hp, maxHp, reward, bodyColor, accent, hitFlash, bob }
  let bossesDefeated = 0;

  // Stone physics in vertical perspective
  // x: screen X (center W/2 with gentle sway), zHeight: height above water (px), vz: vertical velocity
  const stone = {
    x: 0,
    swayPhase: 0,
    zHeight: 0,
    vz: 0,
    forwardSpeed: 0,
    rot: 0,
    rotSpeed: 0.22,
    tappedThisBounce: false,
    tapQuality: null,
  };

  let ripples = [];
  let particles = [];
  let trails = [];
  let projectiles = []; // stone energy shots hitting boss
  let waterLines = [];
  let shakeTime = 0;
  let shakePower = 0;
  let judgmentTimer = null;

  for (let i = 0; i < 16; i++) {
    waterLines.push({ p: i / 16, xOffset: (Math.random() - 0.5) * 0.8 });
  }

  function currentStoneSpec() {
    return STONES.find((s) => s.id === save.selectedStone) || STONES[0];
  }

  function currentScenery() {
    let cur = SCENERIES[0];
    for (const sc of SCENERIES) {
      if (distance >= sc.min) cur = sc;
    }
    return cur;
  }

  function upgradeCost(kind) {
    const lv = save.upgrades[kind];
    const base = kind === "power" ? 15 : kind === "spin" ? 20 : 25;
    return Math.round(base * Math.pow(1.48, lv - 1));
  }

  function renderUI() {
    hudPearls.textContent = save.pearls.toLocaleString();
    hudBest.textContent = `${save.bestDist}m (${save.bestBounces}회)`;
    soundBtn.textContent = save.sound ? "🔊" : "🔇";

    lvPower.textContent = `Lv.${save.upgrades.power}`;
    lvSpin.textContent = `Lv.${save.upgrades.spin}`;
    lvPearl.textContent = `Lv.${save.upgrades.pearl}`;

    const cP = upgradeCost("power");
    const cS = upgradeCost("spin");
    const cR = upgradeCost("pearl");
    costPower.textContent = `🫧 ${cP}`;
    costSpin.textContent = `🫧 ${cS}`;
    costPearl.textContent = `🫧 ${cR}`;

    upgPower.disabled = save.pearls < cP;
    upgSpin.disabled = save.pearls < cS;
    upgPearl.disabled = save.pearls < cR;

    stoneList.innerHTML = "";
    STONES.forEach((st) => {
      const unlocked = save.unlockedStones.includes(st.id);
      const active = save.selectedStone === st.id;
      const btn = document.createElement("button");
      btn.className = `stone-chip ${active ? "active" : ""} ${unlocked ? "" : "locked"}`;
      btn.textContent = unlocked ? `${st.emoji} ${st.name}` : `🔒 ${st.name} (🫧${st.cost})`;
      btn.onclick = (e) => {
        e.stopPropagation();
        if (state !== STATE.IDLE) return;
        if (unlocked) {
          save.selectedStone = st.id;
          persistSave();
          renderUI();
        } else if (save.pearls >= st.cost) {
          save.pearls -= st.cost;
          save.unlockedStones.push(st.id);
          save.selectedStone = st.id;
          playTone(660, 0.16, "triangle", 0.16);
          persistSave();
          renderUI();
        } else {
          showJudgment("진주가 부족해요!", "#fca5a5");
        }
      };
      stoneList.appendChild(btn);
    });
  }

  function showJudgment(text, color = "#ffffff") {
    judgmentText.textContent = text;
    judgmentText.style.color = color;
    judgmentText.classList.remove("show");
    void judgmentText.offsetWidth;
    judgmentText.classList.add("show");
    clearTimeout(judgmentTimer);
    judgmentTimer = setTimeout(() => {
      judgmentText.classList.remove("show");
    }, 620);
  }

  function updateFeverUI() {
    feverFill.style.width = `${Math.max(0, Math.min(100, feverMeter))}%`;
    if (feverActive) {
      feverWrap.classList.add("active");
      feverLabel.textContent = "FEVER x2!";
    } else {
      feverWrap.classList.remove("active");
      feverLabel.textContent = "FEVER";
    }
  }

  function updateBossUI() {
    if (!activeBoss) {
      bossHud.classList.add("hidden");
      return;
    }
    bossHud.classList.remove("hidden");
    bossNameEl.textContent = activeBoss.name;
    bossHpText.textContent = `${activeBoss.hp} / ${activeBoss.maxHp}`;
    bossFill.style.width = `${Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100)}%`;
  }

  function bindUpgrade(btn, kind) {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state !== STATE.IDLE) return;
      const cost = upgradeCost(kind);
      if (save.pearls < cost) return;
      save.pearls -= cost;
      save.upgrades[kind] += 1;
      playTone(587.33, 0.14, "triangle", 0.15);
      persistSave();
      renderUI();
    });
  }
  bindUpgrade(upgPower, "power");
  bindUpgrade(upgSpin, "spin");
  bindUpgrade(upgPearl, "pearl");

  soundBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    save.sound = !save.sound;
    persistSave();
    renderUI();
  });

  function spawnSplash(x, y, intensity = 1, isPerfect = false) {
    // 3-layer expanding ripples
    for (let i = 0; i < 3; i++) {
      ripples.push({
        x,
        y,
        r: 8 + i * 7,
        maxR: (42 + i * 24) * intensity,
        alpha: 0.9 - i * 0.2,
        color: feverActive ? "#fde047" : isPerfect ? "#7dd3fc" : "#ffffff",
      });
    }
    // V-shaped water droplets + sparks
    const count = Math.round((isPerfect ? 26 : 14) * intensity);
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const vx = side * (1.5 + Math.random() * 4.5) * intensity;
      const vy = -(2.4 + Math.random() * 5.2) * intensity;
      const isSpark = (isPerfect || feverActive) && Math.random() > 0.45;
      particles.push({
        x,
        y,
        vx,
        vy,
        size: isSpark ? 3.5 + Math.random() * 2.5 : 2.2 + Math.random() * 3,
        alpha: 1,
        color: isSpark ? (feverActive ? "#facc15" : "#38bdf8") : "#e0f2fe",
        gravity: isSpark ? 0.14 : 0.24,
      });
    }
  }

  function spawnBossExplosion(x, y) {
    for (let i = 0; i < 42; i++) {
      const ang = (Math.PI * 2 * i) / 42;
      const spd = 2.5 + Math.random() * 6.5;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 4,
        alpha: 1,
        color: i % 2 === 0 ? "#fde047" : "#f43f5e",
        gravity: 0.08,
      });
    }
  }

  function startCharge() {
    if (state !== STATE.IDLE) return;
    ensureAudio();
    state = STATE.CHARGING;
    chargeVal = 0;
    chargeDir = 1;
    titleCard.classList.add("hidden");
    upgradeBar.classList.add("hidden");
    launchHint.textContent = "초록 구간에서 손가락을 떼세요!";
  }

  function releaseThrow() {
    if (state !== STATE.CHARGING) return;
    const spec = currentStoneSpec();
    const powerLv = save.upgrades.power;
    const spinLv = save.upgrades.spin;
    const inGreen = chargeVal >= 0.66 && chargeVal <= 0.88;
    const qualityMult = inGreen ? 1.24 : 0.78 + chargeVal * 0.32;

    if (inGreen) {
      showJudgment("PERFECT LAUNCH!", "#4ade80");
      playTone(523.25, 0.16, "triangle", 0.18);
      feverMeter = Math.min(100, feverMeter + 22);
    } else {
      showJudgment("NICE THROW!", "#bae6fd");
      playTone(349.23, 0.12, "sine", 0.14);
      feverMeter = Math.min(100, feverMeter + 10);
    }

    state = STATE.FLYING;
    promptOverlay.classList.add("hidden");

    distance = 0;
    scrollZ = 0;
    bounces = 0;
    combo = 0;
    maxCombo = 0;
    runPearls = 0;
    adDoubled = false;
    feverActive = false;
    feverTimer = 0;
    nextBossDist = 120;
    bossIndex = 0;
    activeBoss = null;
    bossesDefeated = 0;
    projectiles = [];
    trails = [];

    stone.x = W / 2;
    stone.swayPhase = 0;
    stone.zHeight = 56;
    stone.vz = 2.0;
    stone.forwardSpeed = (8.4 + (powerLv - 1) * 0.65 + spec.bonusPower * 6.5) * qualityMult;
    stone.rotSpeed = 0.24 + (spinLv - 1) * 0.02 + spec.bonusSpin * 0.15;
    stone.tappedThisBounce = false;
    stone.tapQuality = null;

    startBGM();
    updateFeverUI();
    updateBossUI();
  }

  function handleRhythmTap() {
    if (state !== STATE.FLYING) return;
    if (stone.tappedThisBounce) return;

    // Height above water determines timing window (peak height ~30px)
    if (stone.zHeight < 28 && stone.vz < 1.5) {
      stone.tappedThisBounce = true;
      if (feverActive || stone.zHeight < 15) {
        stone.tapQuality = "perfect";
        showJudgment(feverActive ? "🔥 FEVER SKIP!" : "✨ PERFECT!", "#fde047");
      } else {
        stone.tapQuality = "good";
        showJudgment("GOOD!", "#7dd3fc");
      }
    } else {
      stone.tappedThisBounce = true;
      stone.tapQuality = "miss";
      combo = 0;
      comboBadge.classList.add("hidden");
      showJudgment("TOO EARLY!", "#fca5a5");
    }
  }

  // Input listeners
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (state === STATE.IDLE) startCharge();
    else if (state === STATE.FLYING) handleRhythmTap();
  });

  window.addEventListener("pointerup", () => {
    if (state === STATE.CHARGING) releaseThrow();
  });

  adDoubleBtn.addEventListener("click", () => {
    if (adDoubled || lastRunPearls <= 0) return;
    window.SkipRhythmAds.showRewardedDouble(() => {
      adDoubled = true;
      save.pearls += lastRunPearls;
      persistSave();
      renderUI();
      resPearls.textContent = `+${lastRunPearls * 2} 🫧 (2배!)`;
      adDoubleBtn.disabled = true;
      adDoubleBtn.textContent = "✅ 2배 보상 지급 완료!";
      playFeverSound();
    });
  });

  retryBtn.addEventListener("click", () => {
    resultModal.classList.add("hidden");
    state = STATE.IDLE;
    promptOverlay.classList.remove("hidden");
    titleCard.classList.remove("hidden");
    upgradeBar.classList.remove("hidden");
    launchHint.textContent = "화면을 꾹 눌러 파워를 모으세요";
    launchNeedle.style.left = "0%";
    hudDistance.textContent = "0m";
    hudBounces.textContent = "0";
    comboBadge.classList.add("hidden");
    bossHud.classList.add("hidden");
    feverMeter = 0;
    feverActive = false;
    updateFeverUI();
    renderUI();
  });

  function spawnNextBoss() {
    const template = BOSSES[bossIndex % BOSSES.length];
    const loopBonus = Math.floor(bossIndex / BOSSES.length) * 2;
    activeBoss = {
      name: template.name,
      emoji: template.emoji,
      hp: template.maxHp + loopBonus,
      maxHp: template.maxHp + loopBonus,
      reward: template.reward + loopBonus * 10,
      bodyColor: template.bodyColor,
      accent: template.accent,
      hitFlash: 0,
      bob: 0,
    };
    bossIndex += 1;
    showJudgment(`⚠️ ${activeBoss.name} 출현!`, "#f87171");
    updateBossUI();
  }

  function finishRun() {
    state = STATE.RESULT;
    stopBGM();
    playSplashFail();
    const horizonY = H * 0.36;
    const baseWaterY = H * 0.72;
    spawnSplash(stone.x, baseWaterY, 1.5, false);

    const pearlMult = 1 + (save.upgrades.pearl - 1) * 0.25;
    const earned = Math.max(2, Math.round((bounces * 2 + distance * 0.08) * pearlMult)) + runPearls;
    lastRunPearls = earned;
    save.pearls += earned;

    const isRecord = distance > save.bestDist;
    if (isRecord) {
      save.bestDist = distance;
      save.bestBounces = Math.max(save.bestBounces, bounces);
    } else if (bounces > save.bestBounces) {
      save.bestBounces = bounces;
    }

    persistSave();
    renderUI();

    newRecordBadge.classList.toggle("hidden", !isRecord);
    resultTitle.textContent = isRecord ? "신기록 달성! 최고예요!" : "물속으로 퐁당!";
    resDistance.textContent = `${distance}m`;
    resBounces.textContent = `${bounces}회`;
    resBosses.textContent = `${bossesDefeated}마리`;
    resPearls.textContent = `+${earned} 🫧`;

    adDoubleBtn.disabled = false;
    adDoubleBtn.textContent = `🎬 광고 보고 진주 2배 (+${earned} 🫧)`;
    bossHud.classList.add("hidden");
    resultModal.classList.remove("hidden");
  }

  function update(dt) {
    if (state === STATE.CHARGING) {
      chargeVal += chargeDir * dt * 1.65;
      if (chargeVal >= 1) {
        chargeVal = 1;
        chargeDir = -1;
      } else if (chargeVal <= 0) {
        chargeVal = 0;
        chargeDir = 1;
      }
      launchNeedle.style.left = `${(chargeVal * 100).toFixed(1)}%`;
    }

    if (state === STATE.FLYING) {
      const spinLv = save.upgrades.spin;
      const spec = currentStoneSpec();
      const speedMult = feverActive ? 1.55 : 1;

      scrollZ += stone.forwardSpeed * speedMult * 2.2;
      distance = Math.floor(scrollZ / 10);

      // Gentle horizontal sway
      stone.swayPhase += dt * 2.1;
      stone.x = W / 2 + Math.sin(stone.swayPhase) * Math.min(46, W * 0.09);

      // Vertical Z height physics synced to BGM beat (0.5s normal, 0.428s fever)
      const gPerFrame = 0.26;
      const frameScale = dt * 60;
      stone.vz -= gPerFrame * frameScale;
      stone.zHeight += stone.vz * frameScale;
      stone.rot += stone.rotSpeed * speedMult * frameScale;

      // Trail
      const baseWaterY = H * 0.72;
      trails.push({
        x: stone.x,
        y: baseWaterY - stone.zHeight,
        r: feverActive ? 11 : 8,
        alpha: 0.75,
        color: feverActive ? `hsl(${(Date.now() / 6) % 360}, 95%, 65%)` : spec.trail,
      });

      // Fever timer
      if (feverActive) {
        feverTimer -= dt;
        feverMeter = (feverTimer / 6.0) * 100;
        if (feverTimer <= 0) {
          feverActive = false;
          feverMeter = 0;
        }
        updateFeverUI();
      }

      // Boss spawn check
      if (!activeBoss && distance >= nextBossDist) {
        spawnNextBoss();
      }

      if (activeBoss) {
        activeBoss.bob += dt * 3;
        if (activeBoss.hitFlash > 0) activeBoss.hitFlash -= dt * 4;
      }

      // Check water contact
      if (stone.zHeight <= 0) {
        stone.zHeight = 0;
        const speedLoss = Math.max(0.45, 0.9 - (spinLv - 1) * 0.03 - spec.bonusSpin * 0.18);
        const minSpeed = 1.9;

        if (stone.forwardSpeed < minSpeed && !feverActive) {
          finishRun();
          return;
        }

        bounces += 1;
        let quality = stone.tapQuality;
        if (!quality) {
          if (feverActive) quality = "perfect";
          else {
            quality = "auto";
            combo = 0;
            comboBadge.classList.add("hidden");
          }
        }

        const pearlBonusBase = feverActive ? 2 : 1;
        // Exact beat-synced bounce velocity so next touch lands on the BGM beat!
        const beatFrames = (60 / (feverActive ? BPM_FEVER : BPM_NORMAL)) * 60;
        const beatSyncedVz = 0.5 * 0.26 * beatFrames; // ~7.8 normal, ~6.7 fever

        if (quality === "perfect") {
          combo += 1;
          maxCombo = Math.max(maxCombo, combo);
          stone.vz = beatSyncedVz * 1.04;
          stone.forwardSpeed = Math.min(20, stone.forwardSpeed * 1.04 + 0.25);
          runPearls += 2 * pearlBonusBase;
          shakeTime = 0.16;
          shakePower = 6.5;
          spawnSplash(stone.x, baseWaterY, 1.45, true);
          playSkipSound(combo, "perfect");

          if (!feverActive) {
            feverMeter = Math.min(100, feverMeter + 26);
            if (feverMeter >= 100) {
              feverActive = true;
              feverTimer = 6.0;
              playFeverSound();
              showJudgment("🔥 FEVER TIME x2! 🔥", "#fde047");
            }
            updateFeverUI();
          }
        } else if (quality === "good") {
          combo += 1;
          maxCombo = Math.max(maxCombo, combo);
          stone.vz = beatSyncedVz;
          stone.forwardSpeed = Math.max(minSpeed, stone.forwardSpeed * 0.97);
          runPearls += 1 * pearlBonusBase;
          shakeTime = 0.08;
          shakePower = 3;
          spawnSplash(stone.x, baseWaterY, 1.1, false);
          playSkipSound(combo, "good");

          if (!feverActive) {
            feverMeter = Math.min(100, feverMeter + 14);
            if (feverMeter >= 100) {
              feverActive = true;
              feverTimer = 6.0;
              playFeverSound();
              showJudgment("🔥 FEVER TIME x2! 🔥", "#fde047");
            }
            updateFeverUI();
          }
        } else {
          stone.vz = beatSyncedVz * 0.88;
          stone.forwardSpeed *= speedLoss;
          spawnSplash(stone.x, baseWaterY, 0.8, false);
          playSkipSound(0, "auto");
        }

        // Attack boss if active and rhythm succeeded
        if (activeBoss && (quality === "perfect" || quality === "good" || feverActive)) {
          const dmg = (quality === "perfect" ? 2 : 1) * (feverActive ? 2 : 1);
          projectiles.push({
            x: stone.x,
            y: baseWaterY - 12,
            targetY: H * 0.43,
            dmg,
            color: feverActive ? "#fde047" : "#38bdf8",
          });
        }

        stone.tappedThisBounce = false;
        stone.tapQuality = null;

        if (combo >= 2) {
          comboBadge.textContent = `${combo} COMBO`;
          comboBadge.classList.remove("hidden");
        }
      }

      hudDistance.textContent = `${distance}m`;
      hudBounces.textContent = `${bounces}`;
      sceneryBadge.textContent = currentScenery().name;
    }

    // Update projectiles toward boss
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.y -= 13;
      if (p.y <= p.targetY) {
        if (activeBoss) {
          activeBoss.hp = Math.max(0, activeBoss.hp - p.dmg);
          activeBoss.hitFlash = 1;
          shakeTime = 0.12;
          shakePower = 6;
          if (activeBoss.hp <= 0) {
            playBossHitSound(true);
            spawnBossExplosion(W / 2, H * 0.43);
            runPearls += activeBoss.reward;
            bossesDefeated += 1;
            showJudgment(`💥 ${activeBoss.name} 격파! +${activeBoss.reward}🫧`, "#4ade80");
            activeBoss = null;
            nextBossDist = distance + 130;
            updateBossUI();
          } else {
            playBossHitSound(false);
            updateBossUI();
          }
        }
        projectiles.splice(i, 1);
      }
    }

    // Update ripples & particles & trails
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 1.6;
      rp.alpha -= 0.026;
      if (rp.alpha <= 0 || rp.r >= rp.maxR) ripples.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += pt.gravity;
      pt.alpha -= 0.026;
      if (pt.alpha <= 0) particles.splice(i, 1);
    }

    for (let i = trails.length - 1; i >= 0; i--) {
      const tr = trails[i];
      tr.alpha -= 0.07;
      tr.r *= 0.94;
      if (tr.alpha <= 0) trails.splice(i, 1);
    }

    if (shakeTime > 0) shakeTime -= dt;

    // Scroll perspective water lines toward bottom
    const scrollStep = state === STATE.FLYING ? stone.forwardSpeed * (feverActive ? 0.0045 : 0.003) : 0.0007;
    waterLines.forEach((wl) => {
      wl.p += scrollStep;
      if (wl.p >= 1) {
        wl.p = 0.02;
        wl.xOffset = (Math.random() - 0.5) * 0.85;
      }
    });
  }

  function draw() {
    ctx.save();
    if (shakeTime > 0) {
      const dx = (Math.random() - 0.5) * shakePower * 2;
      const dy = (Math.random() - 0.5) * shakePower * 2;
      ctx.translate(dx, dy);
    }

    const sc = currentScenery();
    const horizonY = H * 0.36;

    // 1. Sky Gradient (glows gold/aurora during fever)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, feverActive ? "#312e81" : sc.skyTop);
    skyGrad.addColorStop(1, feverActive ? "#f59e0b" : sc.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, horizonY);

    // Stars / Aurora
    if (sc.stars) {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      for (let i = 0; i < 34; i++) {
        const sx = (i * 97) % W;
        const sy = (i * 53) % (horizonY * 0.8);
        ctx.fillRect(sx, sy, 2, 2);
      }
    }
    if (sc.aurora || feverActive) {
      ctx.fillStyle = feverActive ? "rgba(250, 204, 21, 0.22)" : "rgba(52, 211, 153, 0.22)";
      ctx.beginPath();
      ctx.ellipse(W * 0.5, horizonY * 0.4, W * 0.45, 42, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sun / Moon centered on horizon
    ctx.fillStyle = sc.sun;
    ctx.beginPath();
    ctx.arc(W * 0.5, horizonY - 26, 32, 0, Math.PI * 2);
    ctx.fill();

    // Distant mountains on left & right framing the vertical river/lake
    ctx.fillStyle = sc.hill;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(W * 0.16, horizonY - 46);
    ctx.lineTo(W * 0.36, horizonY - 14);
    ctx.lineTo(W * 0.64, horizonY - 14);
    ctx.lineTo(W * 0.84, horizonY - 52);
    ctx.lineTo(W, horizonY);
    ctx.closePath();
    ctx.fill();

    // 2. Vertical Perspective Water
    const waterGrad = ctx.createLinearGradient(0, horizonY, 0, H);
    waterGrad.addColorStop(0, feverActive ? "#b45309" : sc.waterTop);
    waterGrad.addColorStop(1, sc.waterBot);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // Center sun reflection path
    const refGrad = ctx.createLinearGradient(0, horizonY, 0, H);
    refGrad.addColorStop(0, "rgba(254, 240, 138, 0.35)");
    refGrad.addColorStop(1, "rgba(254, 240, 138, 0.02)");
    ctx.fillStyle = refGrad;
    ctx.beginPath();
    ctx.moveTo(W * 0.44, horizonY);
    ctx.lineTo(W * 0.56, horizonY);
    ctx.lineTo(W * 0.72, H);
    ctx.lineTo(W * 0.28, H);
    ctx.closePath();
    ctx.fill();

    // Scrolling perspective wave streaks
    waterLines.forEach((wl) => {
      const perspective = wl.p * wl.p; // accelerate toward bottom
      const y = horizonY + perspective * (H - horizonY);
      const x = W * 0.5 + wl.xOffset * W * (0.2 + perspective * 0.85);
      const len = 18 + perspective * 72;
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.08 + perspective * 0.22})`;
      ctx.lineWidth = 1 + perspective * 1.8;
      ctx.beginPath();
      ctx.moveTo(x - len / 2, y);
      ctx.lineTo(x + len / 2, y);
      ctx.stroke();
    });

    // 3. Draw Boss on horizon water if active
    if (activeBoss) {
      const bx = W * 0.5;
      const by = horizonY + 52 + Math.sin(activeBoss.bob) * 6;
      ctx.save();
      ctx.translate(bx, by);
      // Boss shadow
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath();
      ctx.ellipse(0, 28, 56, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Boss aura
      ctx.fillStyle = activeBoss.hitFlash > 0 ? "#ffffff" : activeBoss.bodyColor;
      ctx.strokeStyle = activeBoss.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = "44px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(activeBoss.emoji, 0, 2);
      ctx.restore();
    }

    // 4. Ripples
    ripples.forEach((rp) => {
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // 5. Trails
    trails.forEach((tr) => {
      ctx.globalAlpha = Math.max(0, tr.alpha * 0.6);
      ctx.fillStyle = tr.color;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // 6. Projectiles hitting boss
    projectiles.forEach((p) => {
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // 7. Stone & Rhythm Target Ring
    const spec = currentStoneSpec();
    const baseWaterY = H * 0.72;
    const drawX = state === STATE.IDLE || state === STATE.CHARGING ? W / 2 : stone.x;
    const drawZ = state === STATE.IDLE || state === STATE.CHARGING ? 22 : stone.zHeight;
    const drawY = baseWaterY - drawZ;

    // Water shadow + Rhythm target ring
    const shadowAlpha = Math.max(0.15, 0.6 - drawZ * 0.005);
    const shadowScale = Math.max(0.5, 1.15 - drawZ * 0.004);
    ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(drawX, baseWaterY, 16 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (state === STATE.FLYING && drawZ < 29 && stone.vz < 1.6 && !stone.tappedThisBounce) {
      const ringScale = 1 + (drawZ / 29) * 1.9;
      const inPerfect = drawZ < 15 || feverActive;
      ctx.strokeStyle = inPerfect ? "#fde047" : "#38bdf8";
      ctx.lineWidth = inPerfect ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.ellipse(drawX, baseWaterY, 26 * ringScale, 10 * ringScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw stone
    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.rotate(stone.rot);
    if (feverActive) {
      ctx.shadowColor = "#fde047";
      ctx.shadowBlur = 18;
    }
    ctx.fillStyle = spec.color;
    ctx.strokeStyle = spec.rim;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 8. Splash & Spark Particles
    particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.alpha);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  renderUI();
  updateFeverUI();
  requestAnimationFrame(loop);
})();
