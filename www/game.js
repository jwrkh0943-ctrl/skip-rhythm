(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const STORAGE_KEY = 'skip_rhythm_v6_save';
  const STONES = [
    {
      id: 'river', name: '강돌', desc: '맑은 은빛 물보라 궤적',
      color: '#94a3b8', rim: '#f1f5f9', stripe: '#475569',
      trail: 'rgba(186, 230, 253, 0.7)', fx: '#e0f2fe', cost: 0, bonus: 1.0
    },
    {
      id: 'flame', name: '🔥피닉스', desc: '화염 리본 궤적 + 스팀 불꽃 폭발',
      color: '#ef4444', rim: '#fde047', stripe: '#991b1b',
      trail: 'rgba(251, 146, 60, 0.85)', fx: '#fb923c', cost: 70, bonus: 1.25
    },
    {
      id: 'thunder', name: '⚡번개룬', desc: '전기 아크 궤적 + 감전 충격파',
      color: '#06b6d4', rim: '#cffafe', stripe: '#155e75',
      trail: 'rgba(34, 211, 238, 0.85)', fx: '#67e8f9', cost: 160, bonus: 1.4
    },
    {
      id: 'galaxy', name: '🌌은하수', desc: '보라빛 성운 꼬리 + 별빛 글리터',
      color: '#8b5cf6', rim: '#fbcfe8', stripe: '#4c1d95',
      trail: 'rgba(192, 132, 252, 0.85)', fx: '#f472b6', cost: 300, bonus: 1.65
    },
    {
      id: 'dragon', name: '🐉황금용', desc: '황금 용오라 + 진주 획득 2배!',
      color: '#f59e0b', rim: '#fef08a', stripe: '#92400e',
      trail: 'rgba(253, 224, 71, 0.9)', fx: '#fde047', cost: 500, bonus: 2.0
    }
  ];

  const BIOMES = [
    {
      name: '🌅 아침 안개 호수',
      skyTop: '#0b1e3b', skyMid: '#244d6e', skyBot: '#f6d365',
      sunColor: '#fff7ed', sunGlow: 'rgba(253, 224, 71, 0.36)',
      mtnFar: '#1a3356', mtnMid: '#132642', mtnNear: '#0b182d',
      waterTop: '#19456b', waterBot: '#071426', mist: 'rgba(255, 240, 210, 0.14)'
    },
    {
      name: '🌇 황금 노을 강변',
      skyTop: '#261132', skyMid: '#8a2942', skyBot: '#fb923c',
      sunColor: '#ffedd5', sunGlow: 'rgba(251, 146, 60, 0.44)',
      mtnFar: '#461938', mtnMid: '#311027', mtnNear: '#1c0918',
      waterTop: '#732939', waterBot: '#180c20', mist: 'rgba(253, 186, 116, 0.14)'
    },
    {
      name: '🍁 붉은 단풍 계곡',
      skyTop: '#1b1829', skyMid: '#633344', skyBot: '#eab308',
      sunColor: '#fef9c3', sunGlow: 'rgba(250, 204, 21, 0.35)',
      mtnFar: '#401727', mtnMid: '#2c0f1b', mtnNear: '#170710',
      waterTop: '#472732', waterBot: '#110a15', mist: 'rgba(254, 240, 138, 0.12)'
    },
    {
      name: '🌌 별빛 달밤 호수',
      skyTop: '#030816', skyMid: '#0d1b3d', skyBot: '#1a3668',
      sunColor: '#f8fafc', sunGlow: 'rgba(186, 230, 253, 0.36)',
      mtnFar: '#0b1833', mtnMid: '#071024', mtnNear: '#030713',
      waterTop: '#0c234a', waterBot: '#020612', mist: 'rgba(147, 197, 253, 0.12)'
    },
    {
      name: '❄️ 오로라 빙하 호수',
      skyTop: '#021622', skyMid: '#094945', skyBot: '#2dd4bf',
      sunColor: '#ccfbf1', sunGlow: 'rgba(45, 212, 191, 0.42)',
      mtnFar: '#0b3538', mtnMid: '#072427', mtnNear: '#031417',
      waterTop: '#0d4554', waterBot: '#03121b', mist: 'rgba(153, 246, 228, 0.16)'
    }
  ];

  const BOSSES = [
    { name: '🐉 고대 수룡', color: '#10b981', hp: 3 },
    { name: '🐙 심해 크라켄', color: '#f43f5e', hp: 4 },
    { name: '🐋 빙하 백경', color: '#38bdf8', hp: 5 }
  ];

  let save = loadSave();
  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        pearls: raw.pearls ?? 80,
        best: raw.best ?? 0,
        powerLv: raw.powerLv ?? 1,
        spinLv: raw.spinLv ?? 1,
        pearlLv: raw.pearlLv ?? 1,
        unlocked: raw.unlocked ?? ['river'],
        selectedStone: raw.selectedStone ?? 'river',
        sound: raw.sound ?? true
      };
    } catch {
      return { pearls: 80, best: 0, powerLv: 1, spinLv: 1, pearlLv: 1, unlocked: ['river'], selectedStone: 'river', sound: true };
    }
  }
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch {}
  }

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
    tapGuideChip: document.getElementById('tapGuideChip'),
    bossHpWrap: document.getElementById('bossHpWrap'),
    bossHpTitle: document.getElementById('bossHpTitle'),
    bossHpCnt: document.getElementById('bossHpCnt'),
    bossHpFill: document.getElementById('bossHpFill'),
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
    stoneGrid: document.getElementById('stoneGrid'),
    stoneFxDesc: document.getElementById('stoneFxDesc')
  };

  // --- 오디오 ---
  let audioCtx = null;
  function ensureAudio() {
    if (!save.sound) return;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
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
    playTone(210, 0.08, 'triangle', 0.18, 290);
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    const n = scale[state.combo % scale.length];
    if (quality === 'perfect') {
      playTone(n, 0.2, 'sine', 0.17);
      playTone(n * 1.5, 0.24, 'triangle', 0.1);
    } else if (quality === 'great') {
      playTone(n, 0.14, 'sine', 0.12);
    } else {
      playTone(140, 0.12, 'sawtooth', 0.06, -50);
    }
  }

  // --- 상태 ---
  let W = 0, H = 0, dpr = 1;
  const GRAVITY = 420;

  const state = {
    mode: 'lobby',
    camX: 0,
    camZoom: 1,
    zoomPunch: 0,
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
    pendingQuality: null, // 착지 전 미리 탭 성공 시 저장
    stone: { x: 0, y: 0, vx: 0, vy: 0, pitch: 0, spinPhase: 0, spinSpeed: 18 },
    trail: [],
    ripples: [],
    drops: [],
    fxParts: [],
    rings: [],
    shots: [],
    ambientDots: [],
    boss: null,
    nextBossAt: 120,
    lastRingX: 0
  };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.ambientDots = Array.from({ length: 28 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H * 0.64,
      r: 1 + Math.random() * 2.2,
      vx: -8 - Math.random() * 14,
      vy: -3 + Math.random() * 6,
      alpha: 0.25 + Math.random() * 0.5
    }));
  }

  const waterY = () => H * 0.69;
  const curStone = () => STONES.find(x => x.id === save.selectedStone) || STONES[0];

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

    el.stoneFxDesc.textContent = `${curStone().name}: ${curStone().desc}`;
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
        <div class="stone-cost">${unlocked ? (selected ? '장착' : '보유') : `🫧${s.cost}`}</div>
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
          playTone(720, 0.16, 'sine', 0.15);
        }
      };
      el.stoneGrid.appendChild(div);
    });
  }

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
    state.camZoom = 1;
    state.zoomPunch = 0;
    state.gaugePos = 0.15;
    state.gaugeDir = 1;
    state.pendingQuality = null;
    state.trail = [];
    state.ripples = [];
    state.drops = [];
    state.fxParts = [];
    state.rings = [];
    state.shots = [];
    state.boss = null;
    state.nextBossAt = 120;
    state.lastRingX = W * 0.2 + 320;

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
    el.bossHpWrap.hidden = true;
  }

  function launchStone() {
    const sweet = Math.max(0, 1 - Math.abs(state.gaugePos - 0.5) * 2.2);
    const powerMul = 1 + (save.powerLv - 1) * 0.11;
    const baseVx = (450 + sweet * 230) * powerMul;

    state.mode = 'playing';
    state.stone.vx = baseVx;
    state.stone.vy = -135;
    state.stone.pitch = -0.1;
    state.stone.spinSpeed = 26 + sweet * 12;
    state.pendingQuality = null;

    spawnRingsAhead();
    el.launchWrap.hidden = true;
    el.ingameScoreWrap.hidden = false;
    el.comboBadge.hidden = true;
    el.feverBanner.hidden = true;
    el.tapGuideChip.hidden = false;

    if (sweet > 0.72) showJudge('PERFECT LAUNCH!', '#fde047');
    else showJudge('NICE THROW!', '#7dd3fc');
    playTone(380 + sweet * 240, 0.16, 'triangle', 0.16, 180);
  }

  function spawnRingsAhead() {
    while (state.lastRingX < state.stone.x + W + 400) {
      state.rings.push({
        x: state.lastRingX,
        y: waterY() - 52 - Math.random() * 78,
        r: 26,
        passed: false
      });
      state.lastRingX += 320 + Math.random() * 180;
    }
  }

  // 착지 예측 시간 & 위치 계산
  function predictLanding() {
    const s = state.stone;
    const wY = waterY();
    const dy = wY - s.y;
    if (dy <= 0) return null;
    // y(t) = s.y + s.vy*t + 0.5*GRAVITY*t^2 = wY
    const disc = s.vy * s.vy + 2 * GRAVITY * dy;
    if (disc < 0) return null;
    const t = (-s.vy + Math.sqrt(disc)) / GRAVITY;
    return { t, x: s.x + s.vx * t, y: wY };
  }

  function showJudge(text, color = '#fff') {
    const d = document.createElement('div');
    d.className = 'judge-pop';
    d.style.color = color;
    d.textContent = text;
    el.judgeLayer.appendChild(d);
    setTimeout(() => d.remove(), 730);
  }

  function handleTap() {
    if (state.mode === 'launch') {
      launchStone();
      return;
    }
    if (state.mode !== 'playing') return;

    const land = predictLanding();
    if (!land) return;

    const perfectWin = 0.18 + Math.min(0.1, (save.spinLv - 1) * 0.014);
    const greatWin = 0.34 + Math.min(0.12, (save.spinLv - 1) * 0.016);

    if (land.t <= perfectWin) {
      state.pendingQuality = 'perfect';
      el.tapGuideChip.hidden = true;
      // 수면 직전이면 즉시 바운드 실행해서 지연 없는 손맛 제공
      if (land.t <= 0.08) {
        triggerBounce('perfect');
        state.pendingQuality = null;
      }
    } else if (land.t <= greatWin) {
      state.pendingQuality = 'great';
      el.tapGuideChip.hidden = true;
    } else {
      state.combo = 0;
      el.comboBadge.hidden = true;
      showJudge('너무 빨라요!', '#94a3b8');
    }
  }

  function triggerBounce(quality) {
    const s = state.stone;
    const st = curStone();
    const wY = waterY();
    s.y = wY - 4;
    const spinMul = 1 + (save.spinLv - 1) * 0.06;
    const pearlMul = (1 + (save.pearlLv - 1) * 0.18) * st.bonus * (state.feverTimer > 0 ? 2 : 1);

    state.skips++;
    if (quality === 'perfect') {
      state.combo++;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      s.vx = Math.min(960, s.vx * 1.045 + 36 * spinMul);
      s.vy = -(225 + Math.min(95, s.vx * 0.12));
      s.pitch = -0.22;
      s.spinSpeed = Math.min(50, s.spinSpeed + 4);
      state.shake = 7.5;
      state.zoomPunch = 0.045;
      state.hitStop = 0.025;

      const gained = Math.max(1, Math.round((2 + Math.floor(state.combo / 3)) * pearlMul));
      state.runPearls += gained;
      showJudge(`PERFECT! +${gained}🫧`, '#fde047');

      if (state.combo > 0 && state.combo % 5 === 0) {
        state.feverTimer = 6.0;
        el.feverBanner.hidden = false;
        showJudge('🔥 FEVER 2X!', '#f472b6');
      }
    } else if (quality === 'great') {
      state.combo++;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      s.vx = Math.max(190, s.vx * 0.96 + 12);
      s.vy = -(195 + Math.min(75, s.vx * 0.1));
      s.pitch = -0.16;
      state.shake = 4;
      state.zoomPunch = 0.02;

      const gained = Math.max(1, Math.round(1 * pearlMul));
      state.runPearls += gained;
      showJudge(`GREAT! +${gained}🫧`, '#7dd3fc');
    } else {
      state.combo = 0;
      s.vx *= 0.72;
      s.vy = -Math.max(115, s.vx * 0.28);
      s.pitch = -0.1;
      state.shake = 2.5;
    }

    el.comboBadge.hidden = state.combo <= 1;
    el.comboVal.textContent = state.combo;

    // 보스 타격 에너지 탄환 발사
    if (state.boss && (quality === 'perfect' || quality === 'great')) {
      state.shots.push({
        x: s.x - state.camX,
        y: wY - 8,
        tx: W * 0.82,
        ty: wY - 52,
        t: 0,
        color: st.fx
      });
    }

    spawnSplash(s.x, wY, quality === 'perfect' ? 22 : 12, st.fx);
    playSkipSfx(quality);
  }

  function spawnSplash(x, y, count, fxColor) {
    state.ripples.push({ x, y: y + 2, rx: 10, ry: 3.5, alpha: 0.95, color: fxColor });
    state.ripples.push({ x, y: y + 4, rx: 6, ry: 2, alpha: 0.7, color: '#ffffff' });
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * (0.12 + Math.random() * 0.76);
      const spd = 80 + Math.random() * 200;
      state.drops.push({
        x: x + (Math.random() - 0.5) * 14,
        y,
        vx: Math.cos(ang) * spd - state.stone.vx * 0.1,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 3.2,
        life: 0.5 + Math.random() * 0.35,
        color: i % 2 === 0 ? fxColor : '#e0f2fe'
      });
    }
  }

  function finishRun() {
    state.mode = 'result';
    const finalDist = Math.floor(state.dist);
    const isNew = finalDist > save.best;
    if (isNew) save.best = finalDist;
    save.pearls += state.runPearls;
    persist();
    refreshUI();

    el.ingameScoreWrap.hidden = true;
    el.bossHpWrap.hidden = true;
    el.resDist.textContent = finalDist;
    el.resNewBest.hidden = !isNew;
    el.resCombo.textContent = `${state.maxCombo}x`;
    el.resSkips.textContent = `${state.skips}회`;
    el.resPearls.textContent = `+${state.runPearls} 🫧`;
    el.resultOverlay.hidden = false;
    playTone(310, 0.25, 'sine', 0.14, -100);
  }

  let lastTs = performance.now();
  function update(dt) {
    state.time += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 28);
    if (state.zoomPunch > 0) state.zoomPunch = Math.max(0, state.zoomPunch - dt * 0.18);

    state.ambientDots.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < -10) p.x = W + 10;
      if (p.y < 10) p.y = H * 0.6;
      if (p.y > H * 0.65) p.y = 20;
    });

    if (state.mode === 'lobby') {
      state.camX += 24 * dt;
      state.stone.spinPhase += 6 * dt;
      return;
    }

    if (state.mode === 'launch') {
      state.gaugePos += state.gaugeDir * 1.35 * dt;
      if (state.gaugePos >= 1) { state.gaugePos = 1; state.gaugeDir = -1; }
      if (state.gaugePos <= 0) { state.gaugePos = 0; state.gaugeDir = 1; }
      el.powerNeedle.style.left = `${state.gaugePos * 100}%`;
      state.stone.spinPhase += 8 * dt;
      return;
    }

    if (state.mode !== 'playing') return;
    if (state.hitStop > 0) { state.hitStop -= dt; return; }

    if (state.feverTimer > 0) {
      state.feverTimer -= dt;
      if (state.feverTimer <= 0) el.feverBanner.hidden = true;
    }

    const s = state.stone;
    const st = curStone();
    s.vy += GRAVITY * dt;
    s.vx = Math.max(0, s.vx - 17 * dt);
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.spinPhase += s.spinSpeed * dt;
    s.pitch += (0 - s.pitch) * Math.min(1, dt * 5);

    // 시네마틱 카메라 줌 (높이 뜰수록 줌아웃)
    const heightRatio = Math.min(1, Math.max(0, (waterY() - s.y) / 220));
    const targetZoom = 1.0 - heightRatio * 0.09 + state.zoomPunch;
    state.camZoom += (targetZoom - state.camZoom) * Math.min(1, dt * 8);
    state.camX = s.x - W * 0.22;

    state.dist = Math.max(state.dist, (s.x - W * 0.2) / 14);
    el.distVal.textContent = Math.floor(state.dist);

    const biomeIdx = Math.floor(state.dist / 120) % BIOMES.length;
    el.stageName.textContent = BIOMES[biomeIdx].name;
    const remain = Math.max(0, Math.ceil(state.nextBossAt - state.dist));
    const pct = Math.min(100, ((state.dist % 120) / 120) * 100);
    el.bossProgressFill.style.width = `${state.boss ? 100 : pct}%`;
    el.bossProgressLabel.textContent = state.boss ? '⚔️ 보스전!' : `보스까지 ${remain}m`;

    // 보스 등장
    if (!state.boss && state.dist >= state.nextBossAt) {
      const bIdx = (Math.floor(state.nextBossAt / 120) - 1) % BOSSES.length;
      const tpl = BOSSES[bIdx];
      state.boss = { ...tpl, maxHp: tpl.hp, flash: 0 };
      el.bossHpWrap.hidden = false;
      el.bossHpTitle.textContent = tpl.name;
      el.bossHpCnt.textContent = `${tpl.hp} / ${tpl.hp}`;
      el.bossHpFill.style.width = '100%';
    }
    if (state.boss && state.boss.flash > 0) state.boss.flash -= dt;

    // 궤적 & 스톤 고유 파티클
    state.trail.push({ x: s.x, y: s.y, alpha: 0.85 });
    if (state.trail.length > 26) state.trail.shift();
    state.trail.forEach(t => { t.alpha -= dt * 2.0; });

    if (st.id !== 'river' && Math.random() < 0.75) {
      state.fxParts.push({
        x: s.x - 10 + (Math.random() - 0.5) * 10,
        y: s.y + (Math.random() - 0.5) * 8,
        vx: -40 - Math.random() * 50,
        vy: (Math.random() - 0.5) * 40,
        r: 2 + Math.random() * 3,
        life: 0.35 + Math.random() * 0.25,
        color: st.fx
      });
    }

    // 공중 황금 링 통과 체크
    spawnRingsAhead();
    state.rings.forEach(r => {
      if (!r.passed && Math.hypot(r.x - s.x, r.y - s.y) < r.r + 16) {
        r.passed = true;
        s.vx = Math.min(960, s.vx + 70);
        const bonus = Math.round(6 * st.bonus);
        state.runPearls += bonus;
        showJudge(`🌟 부스트 링! +${bonus}🫧`, '#fde047');
        playTone(1046.5, 0.14, 'triangle', 0.14, 200);
      }
    });
    state.rings = state.rings.filter(r => !r.passed && r.x > state.camX - 100);

    // 보스 탄환 업데이트
    state.shots.forEach(sh => {
      sh.t += dt * 4.2;
      if (sh.t >= 1 && state.boss) {
        state.boss.hp--;
        state.boss.flash = 0.22;
        el.bossHpFill.style.width = `${Math.max(0, (state.boss.hp / state.boss.maxHp) * 100)}%`;
        el.bossHpCnt.textContent = `${Math.max(0, state.boss.hp)} / ${state.boss.maxHp}`;
        playTone(440, 0.12, 'sawtooth', 0.1, -120);
        if (state.boss.hp <= 0) {
          state.runPearls += 50;
          showJudge('🐉 보스 격파! +50🫧', '#4ade80');
          state.boss = null;
          el.bossHpWrap.hidden = true;
          state.nextBossAt += 120;
          playTone(880, 0.25, 'triangle', 0.18, 220);
        }
      }
    });
    state.shots = state.shots.filter(sh => sh.t < 1);

    // 수면 충돌
    const wY = waterY();
    if (s.y >= wY && s.vy > 0) {
      if (s.vx < 105) {
        spawnSplash(s.x, wY, 18, st.fx);
        finishRun();
        return;
      }
      const q = state.pendingQuality || 'auto';
      state.pendingQuality = null;
      triggerBounce(q);
    }

    state.ripples.forEach(r => { r.rx += 95 * dt; r.ry += 28 * dt; r.alpha -= 1.25 * dt; });
    state.ripples = state.ripples.filter(r => r.alpha > 0);

    state.drops.forEach(d => { d.vy += 420 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt; });
    state.drops = state.drops.filter(d => d.life > 0 && d.y < wY + 14);

    state.fxParts.forEach(f => { f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt; });
    state.fxParts = state.fxParts.filter(f => f.life > 0);
  }

  function draw() {
    const biomeIdx = state.mode === 'playing' ? Math.floor(state.dist / 120) % BIOMES.length : 0;
    const b = BIOMES[biomeIdx];
    const st = curStone();
    const wY = waterY();

    ctx.save();
    // 시네마틱 줌 & 쉐이크
    ctx.translate(W * 0.5, wY);
    ctx.scale(state.camZoom, state.camZoom);
    ctx.translate(-W * 0.5, -wY);
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    // 1. 하늘
    const skyGrad = ctx.createLinearGradient(0, -80, 0, wY);
    skyGrad.addColorStop(0, b.skyTop);
    skyGrad.addColorStop(0.55, b.skyMid);
    skyGrad.addColorStop(1, b.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-80, -80, W + 160, wY + 80);

    // 2. 태양/달
    const sunX = W * 0.72;
    const sunY = wY * 0.42;
    const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 190);
    glow.addColorStop(0, b.sunColor);
    glow.addColorStop(0.22, b.sunGlow);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 190, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = b.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();

    // 3. 패럴랙스 산맥
    drawMountainLayer(b.mtnFar, 0.08, wY - 125, 90, 0.0032);
    drawMountainLayer(b.mtnMid, 0.18, wY - 78, 62, 0.0055, true);
    drawMountainLayer(b.mtnNear, 0.34, wY - 34, 34, 0.009);

    const mistGrad = ctx.createLinearGradient(0, wY - 45, 0, wY);
    mistGrad.addColorStop(0, 'rgba(255,255,255,0)');
    mistGrad.addColorStop(1, b.mist);
    ctx.fillStyle = mistGrad;
    ctx.fillRect(-80, wY - 45, W + 160, 45);

    state.ambientDots.forEach(p => {
      ctx.fillStyle = `rgba(255, 250, 220, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. 수면
    const watGrad = ctx.createLinearGradient(0, wY, 0, H + 80);
    watGrad.addColorStop(0, b.waterTop);
    watGrad.addColorStop(1, b.waterBot);
    ctx.fillStyle = watGrad;
    ctx.fillRect(-80, wY, W + 160, H - wY + 80);

    for (let i = 0; i < 16; i++) {
      const ry = wY + 8 + i * ((H - wY) / 18);
      const wave = Math.sin(state.time * 3.2 + i * 0.9) * (10 + i * 1.4);
      const rw = Math.max(12, 68 - i * 2.5);
      ctx.fillStyle = `rgba(255, 245, 215, ${0.22 - i * 0.011})`;
      ctx.fillRect(sunX + wave - rw / 2, ry, rw, 3);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-80, wY);
    ctx.lineTo(W + 80, wY);
    ctx.stroke();

    // 5. 공중 황금 부스트 링
    state.rings.forEach(r => {
      const sx = r.x - state.camX;
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.ellipse(sx, r.y, 11, r.r, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 6. 수면 타겟 리듬 링 (Osu! 수렴 링 — 돌 낙하 속도와 100% 연동)
    if (state.mode === 'playing') {
      const land = predictLanding();
      if (land && land.t < 0.72) {
        const lx = land.x - state.camX;
        const ratio = Math.min(1, land.t / 0.72);
        const outerRx = 18 + ratio * 46;
        const inZone = land.t <= 0.26;
        ctx.save();
        // 고정 착지 타겟 원
        ctx.strokeStyle = state.pendingQuality ? '#4ade80' : (inZone ? '#fde047' : 'rgba(255,255,255,0.55)');
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(lx, wY + 2, 18, 6.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        // 수렴하는 어프로치 링
        ctx.strokeStyle = state.pendingQuality ? '#4ade80' : (inZone ? '#fde047' : 'rgba(125, 211, 252, 0.85)');
        ctx.lineWidth = inZone ? 3 : 2;
        ctx.beginPath();
        ctx.ellipse(lx, wY + 2, outerRx, outerRx * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 7. 보스
    if (state.boss) {
      const bx = W * 0.82;
      const by = wY - 48 + Math.sin(state.time * 2.5) * 6;
      ctx.save();
      if (state.boss.flash > 0) ctx.filter = 'brightness(2.3)';
      const bossGlow = ctx.createRadialGradient(bx, by, 8, bx, by, 58);
      bossGlow.addColorStop(0, `${state.boss.color}66`);
      bossGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bossGlow;
      ctx.beginPath();
      ctx.arc(bx, by, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '68px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.boss.name.split(' ')[0], bx, by);
      ctx.restore();
    }

    // 보스 타격 에너지 볼
    state.shots.forEach(sh => {
      const cx = sh.x + (sh.tx - sh.x) * sh.t;
      const cy = sh.y + (sh.ty - sh.y) * sh.t - Math.sin(sh.t * Math.PI) * 55;
      ctx.fillStyle = sh.color;
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    // 8. 파문
    state.ripples.forEach(r => {
      const sx = r.x - state.camX;
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(sx, r.y, r.rx, r.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    // 9. 스톤 궤적
    if (state.trail.length > 1) {
      for (let i = 1; i < state.trail.length; i++) {
        const p0 = state.trail[i - 1];
        const p1 = state.trail[i];
        if (p1.alpha <= 0) continue;
        ctx.strokeStyle = state.feverTimer > 0 ? `rgba(244, 114, 182, ${p1.alpha})` : st.trail;
        ctx.globalAlpha = Math.max(0, p1.alpha);
        ctx.lineWidth = (i / state.trail.length) * 6.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p0.x - state.camX, p0.y);
        ctx.lineTo(p1.x - state.camX, p1.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    // 스톤 파티클
    state.fxParts.forEach(f => {
      ctx.fillStyle = f.color;
      ctx.globalAlpha = Math.min(1, f.life * 2.2);
      ctx.beginPath();
      ctx.arc(f.x - state.camX, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // 10. 수평 스핀 돌
    drawSkippingStone(st);

    // 11. 물방울
    state.drops.forEach(d => {
      ctx.fillStyle = d.color;
      ctx.globalAlpha = Math.min(1, d.life * 1.6);
      ctx.beginPath();
      ctx.arc(d.x - state.camX, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    ctx.restore();
  }

  function drawMountainLayer(color, parallax, baseY, amp, freq, withTrees = false) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-80, waterY());
    for (let x = -80; x <= W + 100; x += 18) {
      const wx = x + state.camX * parallax;
      const h = Math.sin(wx * freq) * amp * 0.55 + Math.cos(wx * freq * 2.1) * amp * 0.3 + Math.sin(wx * freq * 0.4) * amp * 0.4;
      ctx.lineTo(x, baseY - Math.abs(h));
    }
    ctx.lineTo(W + 100, waterY());
    ctx.closePath();
    ctx.fill();

    if (withTrees) {
      ctx.fillStyle = color;
      for (let x = -40; x <= W + 40; x += 42) {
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

  function drawSkippingStone(st) {
    const s = state.stone;
    const sx = state.mode === 'lobby' ? W * 0.5 : s.x - state.camX;
    const sy = state.mode === 'lobby' ? waterY() - 56 + Math.sin(state.time * 2.4) * 7 : s.y;

    const heightAbove = Math.max(0, waterY() - sy);
    const shadowAlpha = Math.max(0.08, 0.42 - heightAbove * 0.0025);
    const shadowScale = Math.max(0.4, 1 - heightAbove * 0.003);
    ctx.fillStyle = `rgba(3, 10, 24, ${shadowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(sx, waterY() + 3, 19 * shadowScale, 4.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(s.pitch);

    ctx.strokeStyle = st.fx;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 1, 25, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const grad = ctx.createLinearGradient(-16, -7, 16, 7);
    grad.addColorStop(0, st.rim);
    grad.addColorStop(0.55, st.color);
    grad.addColorStop(1, st.stripe);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const spinX = Math.cos(s.spinPhase) * 11;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(spinX, -1.5, 4.5, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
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

  window.addEventListener('resize', resize);
  canvas.addEventListener('pointerdown', e => { e.preventDefault(); handleTap(); });
  window.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); handleTap(); } });

  el.playBtn.onclick = enterLaunch;
  el.retryBtn.onclick = enterLaunch;
  el.toLobbyBtn.onclick = () => {
    state.mode = 'lobby';
    el.resultOverlay.hidden = true;
    el.lobbyOverlay.hidden = false;
    refreshUI();
  };

  el.soundBtn.onclick = () => {
    save.sound = !save.sound;
    persist();
    refreshUI();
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
    if (save.pearls >= cost) { save.pearls -= cost; save.powerLv++; persist(); refreshUI(); playTone(587.33, 0.14, 'sine', 0.14); }
  };
  el.buySpin.onclick = () => {
    const cost = Math.floor(30 * Math.pow(1.45, save.spinLv - 1));
    if (save.pearls >= cost) { save.pearls -= cost; save.spinLv++; persist(); refreshUI(); playTone(659.25, 0.14, 'sine', 0.14); }
  };
  el.buyPearl.onclick = () => {
    const cost = Math.floor(35 * Math.pow(1.5, save.pearlLv - 1));
    if (save.pearls >= cost) { save.pearls -= cost; save.pearlLv++; persist(); refreshUI(); playTone(783.99, 0.14, 'sine', 0.14); }
  };

  resize();
  refreshUI();
  requestAnimationFrame(loop);
})();
