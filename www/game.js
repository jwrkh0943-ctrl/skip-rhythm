(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // --- 저장 데이터 ---
  const STORAGE_KEY = 'skip_rhythm_v4_save';
  const STONES = [
    { id: 'river', name: '강돌', color: '#94a3b8', rim: '#e2e8f0', stripe: '#64748b', cost: 0, bonus: 1.0 },
    { id: 'jade', name: '비취', color: '#10b981', rim: '#6ee7b7', stripe: '#047857', cost: 60, bonus: 1.15 },
    { id: 'amber', name: '호박', color: '#f59e0b', rim: '#fde68a', stripe: '#b45309', cost: 140, bonus: 1.3 },
    { id: 'obsidian', name: '흑요석', color: '#312e81', rim: '#a5b4fc', stripe: '#1e1b4b', cost: 260, bonus: 1.5 },
    { id: 'star', name: '별빛석', color: '#ec4899', rim: '#fbcfe8', stripe: '#9d174d', cost: 450, bonus: 1.8 }
  ];

  const BIOMES = [
    {
      name: '🌅 아침 안개 호수',
      skyTop: '#0f294a', skyMid: '#2b5876', skyBot: '#f6d365',
      sunColor: '#fff7ed', sunGlow: 'rgba(253, 224, 71, 0.38)',
      mtnFar: '#1e3a5f', mtnMid: '#172d4d', mtnNear: '#0f1f38',
      waterTop: '#1d4e78', waterBot: '#091a32', mist: 'rgba(255, 240, 210, 0.14)'
    },
    {
      name: '🌇 황금 노을 강변',
      skyTop: '#2d1436', skyMid: '#9a2f46', skyBot: '#fb923c',
      sunColor: '#ffedd5', sunGlow: 'rgba(251, 146, 60, 0.45)',
      mtnFar: '#4c1d3d', mtnMid: '#36132c', mtnNear: '#1f0b1c',
      waterTop: '#7c2d3e', waterBot: '#1c0f24', mist: 'rgba(253, 186, 116, 0.14)'
    },
    {
      name: '🍁 붉은 단풍 계곡',
      skyTop: '#1f1c2c', skyMid: '#6b3a4b', skyBot: '#eab308',
      sunColor: '#fef9c3', sunGlow: 'rgba(250, 204, 21, 0.35)',
      mtnFar: '#451a2b', mtnMid: '#31111e', mtnNear: '#1b0912',
      waterTop: '#4c2b36', waterBot: '#140c18', mist: 'rgba(254, 240, 138, 0.12)'
    },
    {
      name: '🌌 별빛 달밤 호수',
      skyTop: '#04091a', skyMid: '#0f1e42', skyBot: '#1d3b6f',
      sunColor: '#f8fafc', sunGlow: 'rgba(186, 230, 253, 0.35)',
      mtnFar: '#0d1b38', mtnMid: '#081228', mtnNear: '#040917',
      waterTop: '#0e2852', waterBot: '#030816', mist: 'rgba(147, 197, 253, 0.12)'
    },
    {
      name: '❄️ 오로라 빙하 호수',
      skyTop: '#031926', skyMid: '#0b4f4a', skyBot: '#2dd4bf',
      sunColor: '#ccfbf1', sunGlow: 'rgba(45, 212, 191, 0.42)',
      mtnFar: '#0d3b3e', mtnMid: '#08292c', mtnNear: '#04171a',
      waterTop: '#0f4c5c', waterBot: '#04151f', mist: 'rgba(153, 246, 228, 0.16)'
    }
  ];

  const BOSSES = [
    { name: '🐢 고대 거북 수호자', icon: '🐢', color: '#10b981', hp: 3 },
    { name: '🐙 심해 크라켄', icon: '🐙', color: '#f43f5e', hp: 4 },
    { name: '🐋 빙하 백경', icon: '🐋', color: '#38bdf8', hp: 5 }
  ];

  let save = loadSave();
  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        pearls: raw.pearls ?? 50,
        best: raw.best ?? 0,
        powerLv: raw.powerLv ?? 1,
        spinLv: raw.spinLv ?? 1,
        pearlLv: raw.pearlLv ?? 1,
        unlocked: raw.unlocked ?? ['river'],
        selectedStone: raw.selectedStone ?? 'river',
        sound: raw.sound ?? true
      };
    } catch {
      return { pearls: 50, best: 0, powerLv: 1, spinLv: 1, pearlLv: 1, unlocked: ['river'], selectedStone: 'river', sound: true };
    }
  }
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch {}
  }

  // --- DOM 참조 ---
  const el = {
    pearlCount: document.getElementById('pearlCount'),
    bestScore: document.getElementById('bestScore'),
    stageName: document.getElementById('stageName'),
    bossProgressFill: document.getElementById('bossProgressFill'),
    bossProgressLabel: document.getElementById('bossProgressLabel'),
    soundBtn: document.getElementById('soundBtn'),
    lobbyOverlay: document.getElementById('lobbyOverlay'),
    playBtn: document.getElementById('playBtn'),
    launchWrap: document.getElementById('launchWrap'),
    powerNeedle: document.getElementById('powerNeedle'),
    ingameScoreWrap: document.getElementById('ingameScoreWrap'),
    distVal: document.getElementById('distVal'),
    comboBadge: document.getElementById('comboBadge'),
    comboVal: document.getElementById('comboVal'),
    feverBanner: document.getElementById('feverBanner'),
    rhythmBarWrap: document.getElementById('rhythmBarWrap'),
    beatL: document.getElementById('beatL'),
    beatR: document.getElementById('beatR'),
    bossHpWrap: document.getElementById('bossHpWrap'),
    bossHpTitle: document.getElementById('bossHpTitle'),
    bossHpFill: document.getElementById('bossHpFill'),
    bossHpSub: document.getElementById('bossHpSub'),
    judgeLayer: document.getElementById('judgeLayer'),
    resultOverlay: document.getElementById('resultOverlay'),
    resDist: document.getElementById('resDist'),
    resNewBest: document.getElementById('resNewBest'),
    resCombo: document.getElementById('resCombo'),
    resSkips: document.getElementById('resSkips'),
    resPearls: document.getElementById('resPearls'),
    toLobbyBtn: document.getElementById('toLobbyBtn'),
    retryBtn: document.getElementById('retryBtn'),
    lvPower: document.getElementById('lvPower'),
    lvSpin: document.getElementById('lvSpin'),
    lvPearl: document.getElementById('lvPearl'),
    costPower: document.getElementById('costPower'),
    costSpin: document.getElementById('costSpin'),
    costPearl: document.getElementById('costPearl'),
    buyPower: document.getElementById('buyPower'),
    buySpin: document.getElementById('buySpin'),
    buyPearl: document.getElementById('buyPearl'),
    stoneGrid: document.getElementById('stoneGrid')
  };

  // --- 오디오 엔진 (Web Audio API) ---
  let audioCtx = null;
  let bgmTimer = null;
  let bgmStep = 0;

  function ensureAudio() {
    if (!save.sound) return;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, dur = 0.12, type = 'sine', vol = 0.14, slide = 0) {
    if (!save.sound || !audioCtx) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur);
  }

  function playSkipSfx(quality) {
    // 물 튀김 + 음계
    playTone(220, 0.08, 'triangle', 0.18, 280);
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const n = notes[(state.combo) % notes.length];
    if (quality === 'perfect') {
      playTone(n, 0.18, 'sine', 0.16);
      playTone(n * 1.5, 0.22, 'sine', 0.1);
    } else if (quality === 'great') {
      playTone(n, 0.14, 'sine', 0.12);
    } else {
      playTone(150, 0.14, 'sawtooth', 0.07, -60);
    }
  }

  function startBgm() {
    stopBgm();
    if (!save.sound) return;
    ensureAudio();
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const tick = () => {
      if (state.mode !== 'playing' || !save.sound) return;
      const bpm = state.feverTimer > 0 ? 140 : 120;
      const interval = (60 / bpm / 2) * 1000;
      if (bgmStep % 2 === 0) playTone(75, 0.09, 'sine', 0.12, -35);
      if (bgmStep % 4 === 2) playTone(180, 0.05, 'triangle', 0.05, -80);
      if (bgmStep % 2 === 1) {
        const f = scale[(bgmStep * 3) % scale.length];
        playTone(f, 0.16, 'triangle', state.feverTimer > 0 ? 0.07 : 0.045);
      }
      bgmStep++;
      bgmTimer = setTimeout(tick, interval);
    };
    tick();
  }

  function stopBgm() {
    if (bgmTimer) { clearTimeout(bgmTimer); bgmTimer = null; }
  }

  // --- 게임 상태 ---
  let W = 0, H = 0, dpr = 1;
  const state = {
    mode: 'lobby', // lobby | launch | playing | result
    camX: 0,
    time: 0,
    shake: 0,
    hitStop: 0,
    gaugePos: 0,
    gaugeDir: 1,
    dist: 0,
    skips: 0,
    combo: 0,
    maxCombo: 0,
    runPearls: 0,
    feverTimer: 0,
    beatPhase: 0,
    tappedWindow: false,
    stone: {
      x: 0, y: 0, vx: 0, vy: 0,
      pitch: 0, spinPhase: 0, spinSpeed: 18,
      radius: 15
    },
    trail: [],
    ripples: [],
    drops: [],
    bubbles: [],
    ambientDots: [],
    boss: null,
    nextBossAt: 120,
    lastBubbleX: 0
  };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initAmbientDots();
  }

  function initAmbientDots() {
    state.ambientDots = [];
    for (let i = 0; i < 28; i++) {
      state.ambientDots.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.65,
        r: 1 + Math.random() * 2.2,
        vx: -8 - Math.random() * 14,
        vy: -3 + Math.random() * 6,
        alpha: 0.25 + Math.random() * 0.5
      });
    }
  }

  const waterY = () => H * 0.68;

  // --- UI 갱신 ---
  function refreshUI() {
    el.pearlCount.textContent = save.pearls.toLocaleString();
    el.bestScore.textContent = `${Math.floor(save.best)}m`;
    el.soundBtn.textContent = save.sound ? '🔊' : '🔇';

    const cPower = Math.floor(25 * Math.pow(1.45, save.powerLv - 1));
    const cSpin = Math.floor(30 * Math.pow(1.45, save.spinLv - 1));
    const cPearl = Math.floor(35 * Math.pow(1.5, save.pearlLv - 1));

    el.lvPower.textContent = `Lv.${save.powerLv}`;
    el.lvSpin.textContent = `Lv.${save.spinLv}`;
    el.lvPearl.textContent = `Lv.${save.pearlLv}`;
    el.costPower.textContent = cPower;
    el.costSpin.textContent = cSpin;
    el.costPearl.textContent = cPearl;

    el.buyPower.disabled = save.pearls < cPower;
    el.buySpin.disabled = save.pearls < cSpin;
    el.buyPearl.disabled = save.pearls < cPearl;

    renderStones();
  }

  function renderStones() {
    el.stoneGrid.innerHTML = '';
    STONES.forEach(s => {
      const unlocked = save.unlocked.includes(s.id);
      const selected = save.selectedStone === s.id;
      const div = document.createElement('div');
      div.className = `stone-item ${selected ? 'selected' : ''}`;
      div.innerHTML = `
        <div class="stone-swatch" style="background:linear-gradient(135deg,${s.rim},${s.color});"></div>
        <div class="stone-label">${s.name}</div>
        <div class="stone-cost">${unlocked ? (selected ? '장착중' : '보유') : `🫧${s.cost}`}</div>
      `;
      div.onclick = () => {
        if (unlocked) {
          save.selectedStone = s.id;
          persist();
          refreshUI();
        } else if (save.pearls >= s.cost) {
          save.pearls -= s.cost;
          save.unlocked.push(s.id);
          save.selectedStone = s.id;
          persist();
          refreshUI();
          playTone(660, 0.15, 'sine', 0.14);
        }
      };
      el.stoneGrid.appendChild(div);
    });
  }

  // --- 게임 흐름 ---
  function enterLaunch() {
    ensureAudio();
    state.mode = 'launch';
    state.dist = 0;
    state.skips = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.runPearls = 0;
    state.feverTimer = 0;
    state.camX = 0;
    state.gaugePos = 0.15;
    state.gaugeDir = 1;
    state.trail = [];
    state.ripples = [];
    state.drops = [];
    state.bubbles = [];
    state.boss = null;
    state.nextBossAt = 120;
    state.lastBubbleX = W * 0.2 + 240;

    state.stone.x = W * 0.2;
    state.stone.y = waterY() - 95;
    state.stone.vx = 0;
    state.stone.vy = 0;
    state.stone.pitch = -0.08;
    state.stone.spinSpeed = 16;

    el.lobbyOverlay.hidden = true;
    el.resultOverlay.hidden = true;
    el.launchWrap.hidden = false;
    el.ingameScoreWrap.hidden = true;
    el.rhythmBarWrap.hidden = true;
    el.bossHpWrap.hidden = true;
  }

  function launchStone() {
    const sweet = Math.max(0, 1 - Math.abs(state.gaugePos - 0.5) * 2.2);
    const powerMul = 1 + (save.powerLv - 1) * 0.11;
    const baseVx = (440 + sweet * 220) * powerMul;

    state.mode = 'playing';
    state.stone.vx = baseVx;
    state.stone.vy = -120;
    state.stone.pitch = -0.1;
    state.stone.spinSpeed = 24 + sweet * 12;
    state.tappedWindow = false;

    spawnBubblesAhead();
    el.launchWrap.hidden = true;
    el.ingameScoreWrap.hidden = false;
    el.rhythmBarWrap.hidden = false;
    el.comboBadge.hidden = true;
    el.feverBanner.hidden = true;

    if (sweet > 0.72) showJudge('PERFECT LAUNCH!', '#fde047');
    else showJudge('GOOD THROW!', '#7dd3fc');
    playTone(360 + sweet * 240, 0.16, 'triangle', 0.16, 180);
    startBgm();
  }

  function spawnBubblesAhead() {
    while (state.lastBubbleX < state.stone.x + W + 320) {
      state.bubbles.push({
        x: state.lastBubbleX,
        y: waterY() - 36 - Math.random() * 88,
        r: 13,
        taken: false
      });
      state.lastBubbleX += 240 + Math.random() * 140;
    }
  }

  function showJudge(text, color = '#fff') {
    const d = document.createElement('div');
    d.className = 'judge-pop';
    d.style.color = color;
    d.textContent = text;
    el.judgeLayer.appendChild(d);
    setTimeout(() => d.remove(), 760);
  }

  function handleTap() {
    if (state.mode === 'launch') {
      launchStone();
      return;
    }
    if (state.mode !== 'playing') return;

    // 수면 근처 또는 비트 중앙 판정
    const distToWater = waterY() - state.stone.y;
    const beatDiff = Math.abs(state.beatPhase - 0.5) * 2; // 0 = 정중앙
    const spinBonus = Math.min(0.14, (save.spinLv - 1) * 0.015);

    if (distToWater < 95 || beatDiff < 0.34 + spinBonus) {
      state.tappedWindow = true;
      if (beatDiff < 0.22 + spinBonus) {
        triggerBounce('perfect');
      } else {
        triggerBounce('great');
      }
    } else {
      // 너무 이른 탭
      state.combo = 0;
      el.comboBadge.hidden = true;
      showJudge('EARLY', '#94a3b8');
    }
  }

  function triggerBounce(quality) {
    const s = state.stone;
    const wY = waterY();
    s.y = wY - 4;
    const spinMul = 1 + (save.spinLv - 1) * 0.06;
    const pearlMul = (1 + (save.pearlLv - 1) * 0.18) * (STONES.find(x => x.id === save.selectedStone)?.bonus || 1);

    state.skips++;
    if (quality === 'perfect') {
      state.combo++;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      s.vx = Math.min(920, s.vx * 1.045 + 32 * spinMul);
      s.vy = -(220 + Math.min(90, s.vx * 0.12));
      s.pitch = -0.22; // 꼬리가 닿아 앞머리가 살짝 들림
      s.spinSpeed = Math.min(48, s.spinSpeed + 4);
      state.shake = 7;
      state.hitStop = 0.022;

      const gained = Math.max(1, Math.round((2 + Math.floor(state.combo / 3)) * pearlMul * (state.feverTimer > 0 ? 2 : 1)));
      state.runPearls += gained;
      showJudge(`PERFECT! +${gained}🫧`, '#fde047');

      if (state.combo > 0 && state.combo % 5 === 0) {
        state.feverTimer = 6.0;
        el.feverBanner.hidden = false;
        showJudge('🔥 FEVER TIME!', '#f472b6');
      }
    } else if (quality === 'great') {
      state.combo++;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      s.vx = Math.max(180, s.vx * 0.96 + 10);
      s.vy = -(195 + Math.min(70, s.vx * 0.1));
      s.pitch = -0.16;
      state.shake = 4;

      const gained = Math.max(1, Math.round(1 * pearlMul * (state.feverTimer > 0 ? 2 : 1)));
      state.runPearls += gained;
      showJudge(`GREAT! +${gained}🫧`, '#7dd3fc');
    } else {
      // 자동 바운드(노탭 감쇠)
      state.combo = 0;
      s.vx *= 0.72;
      s.vy = -Math.max(115, s.vx * 0.28);
      s.pitch = -0.1;
      state.shake = 2.5;
    }

    if (state.combo > 1) {
      el.comboBadge.hidden = false;
      el.comboVal.textContent = state.combo;
    } else {
      el.comboBadge.hidden = true;
    }

    // 보스 타격
    if (state.boss && (quality === 'perfect' || quality === 'great')) {
      const dmg = quality === 'perfect' ? 1 : 1;
      state.boss.hp -= dmg;
      state.boss.flash = 0.2;
      el.bossHpFill.style.width = `${Math.max(0, (state.boss.hp / state.boss.maxHp) * 100)}%`;
      if (state.boss.hp <= 0) {
        state.runPearls += 50;
        showJudge('🐉 보스 격파! +50🫧', '#4ade80');
        state.boss = null;
        el.bossHpWrap.hidden = true;
        state.nextBossAt += 120;
        playTone(880, 0.25, 'triangle', 0.18, 220);
      }
    }

    spawnSplash(s.x, wY, quality === 'perfect' ? 20 : 12);
    playSkipSfx(quality);
  }

  function spawnSplash(x, y, count) {
    state.ripples.push({ x, y: y + 2, rx: 10, ry: 3.5, alpha: 0.9, maxRx: 72 });
    state.ripples.push({ x, y: y + 4, rx: 6, ry: 2, alpha: 0.65, maxRx: 46 });
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * (0.15 + Math.random() * 0.7);
      const spd = 70 + Math.random() * 180;
      state.drops.push({
        x: x + (Math.random() - 0.5) * 14,
        y,
        vx: Math.cos(ang) * spd - state.stone.vx * 0.12,
        vy: Math.sin(ang) * spd,
        r: 1.8 + Math.random() * 3,
        life: 0.55 + Math.random() * 0.35
      });
    }
  }

  function finishRun() {
    state.mode = 'result';
    stopBgm();
    const finalDist = Math.floor(state.dist);
    const isNew = finalDist > save.best;
    if (isNew) save.best = finalDist;
    save.pearls += state.runPearls;
    persist();
    refreshUI();

    el.ingameScoreWrap.hidden = true;
    el.rhythmBarWrap.hidden = true;
    el.bossHpWrap.hidden = true;
    el.resDist.textContent = finalDist;
    el.resNewBest.hidden = !isNew;
    el.resCombo.textContent = `${state.maxCombo}x`;
    el.resSkips.textContent = `${state.skips}회`;
    el.resPearls.textContent = `+${state.runPearls} 🫧`;
    el.resultOverlay.hidden = false;
    playTone(330, 0.25, 'sine', 0.14, -110);
  }

  // --- 업데이트 루프 ---
  let lastTs = performance.now();
  function update(dt) {
    state.time += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 28);

    // 부유 입자
    state.ambientDots.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < -10) p.x = W + 10;
      if (p.y < 10) p.y = H * 0.6;
      if (p.y > H * 0.65) p.y = 20;
    });

    if (state.mode === 'lobby') {
      state.camX += 26 * dt;
      state.stone.spinPhase += 6 * dt;
      return;
    }

    if (state.mode === 'launch') {
      state.gaugePos += state.gaugeDir * 1.45 * dt;
      if (state.gaugePos >= 1) { state.gaugePos = 1; state.gaugeDir = -1; }
      if (state.gaugePos <= 0) { state.gaugePos = 0; state.gaugeDir = 1; }
      el.powerNeedle.style.left = `${state.gaugePos * 100}%`;
      state.stone.spinPhase += 8 * dt;
      return;
    }

    if (state.mode !== 'playing') return;

    if (state.hitStop > 0) {
      state.hitStop -= dt;
      return;
    }

    if (state.feverTimer > 0) {
      state.feverTimer -= dt;
      if (state.feverTimer <= 0) el.feverBanner.hidden = true;
    }

    // 비트 바 업데이트
    const bpm = state.feverTimer > 0 ? 140 : 120;
    state.beatPhase = (state.beatPhase + dt * (bpm / 60)) % 1;
    const halfW = el.rhythmBarWrap.clientWidth ? el.rhythmBarWrap.clientWidth * 0.46 : 140;
    const offset = (0.5 - Math.abs(state.beatPhase - 0.5)) * 2; // 0->1->0
    const distFromCenter = (1 - offset) * halfW;
    el.beatL.style.left = `calc(50% - ${distFromCenter}px)`;
    el.beatR.style.left = `calc(50% + ${distFromCenter - 8}px)`;

    // 돌 물리 (공기 저항 + 중력 + 수평 스핀)
    const s = state.stone;
    s.vy += 430 * dt;
    s.vx = Math.max(0, s.vx - 18 * dt);
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.spinPhase += s.spinSpeed * dt;
    // 공중에서 피치가 서서히 수평(0)으로 복귀
    s.pitch += (0 - s.pitch) * Math.min(1, dt * 5);

    state.camX = s.x - W * 0.22;
    state.dist = Math.max(state.dist, (s.x - W * 0.2) / 14);
    el.distVal.textContent = Math.floor(state.dist);

    // 바이옴 & 보스 트랙 HUD
    const biomeIdx = Math.floor(state.dist / 120) % BIOMES.length;
    el.stageName.textContent = BIOMES[biomeIdx].name;
    const remain = Math.max(0, Math.ceil(state.nextBossAt - state.dist));
    const pct = Math.min(100, ((state.dist % 120) / 120) * 100);
    el.bossProgressFill.style.width = `${state.boss ? 100 : pct}%`;
    el.bossProgressLabel.textContent = state.boss ? '⚔️ 보스전 진행 중!' : `보스까지 ${remain}m`;

    // 보스 등장
    if (!state.boss && state.dist >= state.nextBossAt) {
      const bIdx = (Math.floor(state.nextBossAt / 120) - 1) % BOSSES.length;
      const tpl = BOSSES[bIdx];
      state.boss = { ...tpl, maxHp: tpl.hp, flash: 0 };
      el.bossHpWrap.hidden = false;
      el.bossHpTitle.textContent = tpl.name;
      el.bossHpFill.style.width = '100%';
    }
    if (state.boss && state.boss.flash > 0) state.boss.flash -= dt;

    // 궤적 기록
    state.trail.push({ x: s.x, y: s.y, alpha: 0.75 });
    if (state.trail.length > 26) state.trail.shift();
    state.trail.forEach(t => { t.alpha -= dt * 1.8; });

    // 진주 버블 수집
    state.bubbles.forEach(b => {
      if (!b.taken && Math.hypot(b.x - s.x, b.y - s.y) < 34) {
        b.taken = true;
        state.runPearls += 3;
        showJudge('+3 🫧', '#7dd3fc');
        playTone(987.77, 0.1, 'sine', 0.12);
      }
    });
    spawnBubblesAhead();
    state.bubbles = state.bubbles.filter(b => !b.taken && b.x > state.camX - 100);

    // 수면 충돌 체크
    const wY = waterY();
    if (s.y >= wY && s.vy > 0) {
      if (s.vx < 105) {
        // 가라앉음
        spawnSplash(s.x, wY, 18);
        finishRun();
        return;
      }
      if (state.tappedWindow) {
        state.tappedWindow = false; // 이미 처리됨 방지용 안전장치
        triggerBounce('auto');
      } else {
        triggerBounce('auto');
      }
    }

    // 파문 & 물방울 업데이트
    state.ripples.forEach(r => {
      r.rx += 95 * dt;
      r.ry += 28 * dt;
      r.alpha -= 1.2 * dt;
    });
    state.ripples = state.ripples.filter(r => r.alpha > 0);

    state.drops.forEach(d => {
      d.vy += 420 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life -= dt;
    });
    state.drops = state.drops.filter(d => d.life > 0 && d.y < waterY() + 14);
  }

  // --- 렌더링 (Alto's Odyssey 스타일 다층 패럴랙스 + 수면 반사 + 수평 스핀 돌) ---
  function draw() {
    const biomeIdx = state.mode === 'playing' ? Math.floor(state.dist / 120) % BIOMES.length : 0;
    const b = BIOMES[biomeIdx];
    const wY = waterY();

    ctx.save();
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    // 1. 하늘 그라데이션
    const skyGrad = ctx.createLinearGradient(0, 0, 0, wY);
    skyGrad.addColorStop(0, b.skyTop);
    skyGrad.addColorStop(0.55, b.skyMid);
    skyGrad.addColorStop(1, b.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, wY);

    // 2. 태양 / 달 + 볼류메트릭 빛줄기
    const sunX = W * 0.72;
    const sunY = wY * 0.42;
    const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 180);
    glow.addColorStop(0, b.sunColor);
    glow.addColorStop(0.22, b.sunGlow);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 180, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = b.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();

    // 3. 3중 패럴랙스 산맥 + 소나무 실루엣
    drawMountainLayer(b.mtnFar, 0.08, wY - 125, 90, 0.0032);
    drawMountainLayer(b.mtnMid, 0.18, wY - 78, 62, 0.0055, true);
    drawMountainLayer(b.mtnNear, 0.34, wY - 34, 34, 0.009);

    // 호수 물안개 띠
    const mistGrad = ctx.createLinearGradient(0, wY - 45, 0, wY);
    mistGrad.addColorStop(0, 'rgba(255,255,255,0)');
    mistGrad.addColorStop(1, b.mist);
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, wY - 45, W, 45);

    // 4. 부유 빛 입자
    state.ambientDots.forEach(p => {
      ctx.fillStyle = `rgba(255, 250, 220, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 5. 수면 & 반사광
    const watGrad = ctx.createLinearGradient(0, wY, 0, H);
    watGrad.addColorStop(0, b.waterTop);
    watGrad.addColorStop(1, b.waterBot);
    ctx.fillStyle = watGrad;
    ctx.fillRect(0, wY, W, H - wY);

    // 수면 반사 태양 기둥 (일렁이는 물비늘)
    for (let i = 0; i < 16; i++) {
      const ry = wY + 8 + i * ((H - wY) / 18);
      const wave = Math.sin(state.time * 3.2 + i * 0.9) * (10 + i * 1.4);
      const rw = Math.max(12, 68 - i * 2.5);
      ctx.fillStyle = `rgba(255, 245, 215, ${0.22 - i * 0.011})`;
      ctx.fillRect(sunX + wave - rw / 2, ry, rw, 3);
    }

    // 수평선 은빛 물결
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, wY);
    ctx.lineTo(W, wY);
    ctx.stroke();

    // 6. 진주 버블
    state.bubbles.forEach(bb => {
      const sx = bb.x - state.camX;
      const bob = Math.sin(state.time * 4 + bb.x * 0.01) * 5;
      const sy = bb.y + bob;
      ctx.save();
      const bg = ctx.createRadialGradient(sx - 3, sy - 3, 2, sx, sy, bb.r);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(0.5, '#7dd3fc');
      bg.addColorStop(1, 'rgba(14, 165, 233, 0.2)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(sx, sy, bb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    });

    // 7. 보스 실루엣 (등장 시 화면 우측 수면 위)
    if (state.boss) {
      const bx = W * 0.82;
      const by = wY - 46 + Math.sin(state.time * 2.5) * 6;
      ctx.save();
      if (state.boss.flash > 0) ctx.filter = 'brightness(2.2)';
      ctx.font = '68px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.boss.icon, bx, by);
      ctx.restore();
    }

    // 8. 파문 (3D 원근 타원)
    state.ripples.forEach(r => {
      const sx = r.x - state.camX;
      ctx.strokeStyle = `rgba(224, 242, 254, ${r.alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(sx, r.y, r.rx, r.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // 9. 에어로다이나믹 궤적
    if (state.trail.length > 1) {
      for (let i = 1; i < state.trail.length; i++) {
        const p0 = state.trail[i - 1];
        const p1 = state.trail[i];
        if (p1.alpha <= 0) continue;
        ctx.strokeStyle = state.feverTimer > 0
          ? `rgba(244, 114, 182, ${p1.alpha * 0.75})`
          : `rgba(186, 230, 253, ${p1.alpha * 0.55})`;
        ctx.lineWidth = (i / state.trail.length) * 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p0.x - state.camX, p0.y);
        ctx.lineTo(p1.x - state.camX, p1.y);
        ctx.stroke();
      }
    }

    // 10. 물수제비 돌 (수평 자전 스핀 + 3D 음영 납작한 조약돌)
    drawSkippingStone();

    // 11. 물방울 파티클
    state.drops.forEach(d => {
      const sx = d.x - state.camX;
      ctx.fillStyle = `rgba(224, 242, 254, ${Math.min(1, d.life * 1.6)})`;
      ctx.beginPath();
      ctx.arc(sx, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  function drawMountainLayer(color, parallax, baseY, amp, freq, withTrees = false) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, waterY());
    const step = 18;
    for (let x = 0; x <= W + step; x += step) {
      const wx = x + state.camX * parallax;
      const h = Math.sin(wx * freq) * amp * 0.55 + Math.cos(wx * freq * 2.1) * amp * 0.3 + Math.sin(wx * freq * 0.4) * amp * 0.4;
      ctx.lineTo(x, baseY - Math.abs(h));
    }
    ctx.lineTo(W, waterY());
    ctx.closePath();
    ctx.fill();

    if (withTrees) {
      ctx.fillStyle = color;
      for (let x = 0; x <= W; x += 42) {
        const wx = x + state.camX * parallax;
        const h = Math.sin(wx * freq) * amp * 0.55 + Math.cos(wx * freq * 2.1) * amp * 0.3 + Math.sin(wx * freq * 0.4) * amp * 0.4;
        const ty = baseY - Math.abs(h);
        if (Math.sin(wx * 0.13) > 0.2) {
          ctx.beginPath();
          ctx.moveTo(x, ty - 16);
          ctx.lineTo(x - 6, ty + 2);
          ctx.lineTo(x + 6, ty + 2);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  function drawSkippingStone() {
    const s = state.stone;
    const tpl = STONES.find(x => x.id === save.selectedStone) || STONES[0];
    const sx = state.mode === 'lobby' ? W * 0.5 : s.x - state.camX;
    const sy = state.mode === 'lobby' ? waterY() - 54 + Math.sin(state.time * 2.4) * 7 : s.y;

    // 수면 위 그림자
    const heightAbove = Math.max(0, waterY() - sy);
    const shadowAlpha = Math.max(0.08, 0.42 - heightAbove * 0.0025);
    const shadowScale = Math.max(0.4, 1 - heightAbove * 0.003);
    ctx.fillStyle = `rgba(3, 10, 24, ${shadowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(sx, waterY() + 3, 19 * shadowScale, 4.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(s.pitch); // 수평 유지 + 물에 닿을 때만 살짝 앞들림

    // 고속 수평 스핀 자이로 링
    if (state.mode === 'playing' || state.mode === 'lobby') {
      ctx.strokeStyle = state.feverTimer > 0 ? 'rgba(244, 114, 182, 0.55)' : 'rgba(186, 230, 253, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 1, 24, 6.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 납작한 돌 몸체 (윗면/아랫면 3D 음영)
    const grad = ctx.createLinearGradient(-16, -7, 16, 7);
    grad.addColorStop(0, tpl.rim);
    grad.addColorStop(0.55, tpl.color);
    grad.addColorStop(1, tpl.stripe);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 수평 자전 표현: 돌 표면의 광택/줄무늬가 좌우로 스쳐 지나감
    const spinX = Math.cos(s.spinPhase) * 11;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.ellipse(spinX, -1.5, 4.2, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 테두리 하이라이트
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 6.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // --- 이벤트 바인딩 ---
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    handleTap();
  });
  window.addEventListener('keydown', e => {
    if (e.code === 'Space') {
      e.preventDefault();
      handleTap();
    }
  });

  el.playBtn.onclick = enterLaunch;
  el.retryBtn.onclick = enterLaunch;
  el.toLobbyBtn.onclick = () => {
    state.mode = 'lobby';
    stopBgm();
    el.resultOverlay.hidden = true;
    el.lobbyOverlay.hidden = false;
    refreshUI();
  };

  el.soundBtn.onclick = () => {
    save.sound = !save.sound;
    persist();
    refreshUI();
    if (!save.sound) stopBgm();
    else if (state.mode === 'playing') startBgm();
  };

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    };
  });

  el.buyPower.onclick = () => {
    const cost = Math.floor(25 * Math.pow(1.45, save.powerLv - 1));
    if (save.pearls >= cost) {
      save.pearls -= cost;
      save.powerLv++;
      persist();
      refreshUI();
      playTone(587.33, 0.14, 'sine', 0.14);
    }
  };
  el.buySpin.onclick = () => {
    const cost = Math.floor(30 * Math.pow(1.45, save.spinLv - 1));
    if (save.pearls >= cost) {
      save.pearls -= cost;
      save.spinLv++;
      persist();
      refreshUI();
      playTone(659.25, 0.14, 'sine', 0.14);
    }
  };
  el.buyPearl.onclick = () => {
    const cost = Math.floor(35 * Math.pow(1.5, save.pearlLv - 1));
    if (save.pearls >= cost) {
      save.pearls -= cost;
      save.pearlLv++;
      persist();
      refreshUI();
      playTone(783.99, 0.14, 'sine', 0.14);
    }
  };

  resize();
  refreshUI();
  requestAnimationFrame(loop);
})();
