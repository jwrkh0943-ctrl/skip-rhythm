(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // --- 고화질 배경 이미지 로드 ---
  const bgImgs = [new Image(), new Image()];
  bgImgs[0].src = 'assets/bg_dawn.png';
  bgImgs[1].src = 'assets/bg_sunset.png';

  const STORAGE_KEY = 'skip_rhythm_v11_cartoon';
  const STONES = [
    // COMMON (3)
    { id: 'river', name: '꼬마 강돌이', grade: 'COMMON', ico: '🪨', desc: '기본 비거리 & 진주 +10%', color: '#94a3b8', rim: '#f8fafc', stripe: '#475569', trail: 'rgba(186,230,253,0.85)', fx: '#38bdf8', bonus: 1.1 },
    { id: 'pebble', name: '조약돌 친구', grade: 'COMMON', ico: '⚪', desc: '스핀 안정성 +10%', color: '#cbd5e1', rim: '#ffffff', stripe: '#64748b', trail: 'rgba(226,232,240,0.85)', fx: '#94a3b8', bonus: 1.1 },
    { id: 'moss', name: '이끼 돌멩이', grade: 'COMMON', ico: '🟢', desc: '물 위 반발력 +8%', color: '#4ade80', rim: '#dcfce7', stripe: '#166534', trail: 'rgba(134,239,172,0.85)', fx: '#22c55e', bonus: 1.15 },
    // RARE (3)
    { id: 'flame', name: '불꽃 파이어', grade: 'RARE', ico: '🔥', desc: 'PERFECT 시 가속 +15% 폭발', color: '#ef4444', rim: '#fde047', stripe: '#991b1b', trail: 'rgba(251,146,60,0.95)', fx: '#fb923c', bonus: 1.3 },
    { id: 'ice', name: '빙하 아이스', grade: 'RARE', ico: '❄️', desc: '수면 감속 25% 완화', color: '#38bdf8', rim: '#e0f2fe', stripe: '#0369a1', trail: 'rgba(125,211,252,0.95)', fx: '#bae6fd', bonus: 1.35 },
    { id: 'forest', name: '숲의 요정', grade: 'RARE', ico: '🌿', desc: '부스트 링 진주 +50% 추가', color: '#22c55e', rim: '#dcfce7', stripe: '#15803d', trail: 'rgba(74,222,128,0.95)', fx: '#4ade80', bonus: 1.4 },
    // EPIC (3)
    { id: 'thunder', name: '번개 스파크', grade: 'EPIC', ico: '⚡', desc: '부스트 링 자석 범위 +40%', color: '#06b6d4', rim: '#cffafe', stripe: '#155e75', trail: 'rgba(34,211,238,0.95)', fx: '#67e8f9', bonus: 1.55 },
    { id: 'ninja', name: '닌자 쉐도우', grade: 'EPIC', ico: '🥷', desc: '콤보당 랭킹 포인트 +30%', color: '#334155', rim: '#cbd5e1', stripe: '#0f172a', trail: 'rgba(148,163,184,0.9)', fx: '#e2e8f0', bonus: 1.65 },
    { id: 'mecha', name: '메카 사이버', grade: 'EPIC', ico: '🤖', desc: '보스 타격 탄환 2발 발사', color: '#6366f1', rim: '#a5f3fc', stripe: '#312e81', trail: 'rgba(129,140,248,0.95)', fx: '#22d3ee', bonus: 1.7 },
    // UNIQUE (3)
    { id: 'galaxy', name: '은하수 스타', grade: 'UNIQUE', ico: '🌌', desc: '피버 타임 지속 +2초 연장', color: '#8b5cf6', rim: '#fbcfe8', stripe: '#4c1d95', trail: 'rgba(192,132,252,0.95)', fx: '#f472b6', bonus: 1.85 },
    { id: 'vampire', name: '뱀파이어 루비', grade: 'UNIQUE', ico: '🧛', desc: 'GREAT도 속도 감소 없음!', color: '#be123c', rim: '#fda4af', stripe: '#4c0519', trail: 'rgba(244,63,94,0.95)', fx: '#fb7185', bonus: 1.9 },
    { id: 'pirate', name: '해적 캡틴', grade: 'UNIQUE', ico: '🏴‍☠️', desc: '보물 링 획득 시 💎+1 보너스', color: '#78350f', rim: '#fde68a', stripe: '#451a03', trail: 'rgba(245,158,11,0.9)', fx: '#fbbf24', bonus: 1.95 },
    // LEGENDARY (3)
    { id: 'dragon', name: '황금 용왕', grade: 'LEGENDARY', ico: '🐉', desc: '진주 2배 + 보스 타격 2배!', color: '#f59e0b', rim: '#fef08a', stripe: '#92400e', trail: 'rgba(253,224,71,0.98)', fx: '#fde047', bonus: 2.2 },
    { id: 'phoenix', name: '불사조 피닉스', grade: 'LEGENDARY', ico: '🦅', desc: '속도 저하 시 1회 부활 점프!', color: '#f97316', rim: '#fef08a', stripe: '#7c2d12', trail: 'rgba(251,146,60,0.98)', fx: '#fde047', bonus: 2.3 },
    { id: 'zeus', name: '천공의 제우스', grade: 'LEGENDARY', ico: '👑', desc: '모든 스탯 & 랭킹 포인트 +35%', color: '#eab308', rim: '#ffffff', stripe: '#713f12', trail: 'rgba(254,240,138,0.98)', fx: '#38bdf8', bonus: 2.5 }
  ];

  const STAGES = [
    { name: 'STAGE 1 · 아침 안개 호수' },
    { name: 'STAGE 2 · 황금 노을 협곡' }
  ];

  let save = loadSave();
  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        pearls: raw.pearls ?? 100,
        gems: raw.gems ?? 45,
        best: raw.best ?? 0,
        bestPoints: raw.bestPoints ?? 0,
        powerLv: raw.powerLv ?? 1,
        spinLv: raw.spinLv ?? 1,
        pearlLv: raw.pearlLv ?? 1,
        unlocked: raw.unlocked ?? ['river'],
        stoneLv: raw.stoneLv ?? { river: 1 },
        selectedStone: raw.selectedStone ?? 'river',
        stageIdx: raw.stageIdx ?? 0,
        hyperCnt: raw.hyperCnt ?? 2,
        meteorCnt: raw.meteorCnt ?? 2,
        sound: raw.sound ?? true
      };
    } catch {
      return {
        pearls: 100, gems: 45, best: 0, bestPoints: 0, powerLv: 1, spinLv: 1, pearlLv: 1,
        unlocked: ['river'], stoneLv: { river: 1 }, selectedStone: 'river',
        stageIdx: 0, hyperCnt: 2, meteorCnt: 2, sound: true
      };
    }
  }
  function persist() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch {} }

  const el = {
    pearlCount: document.getElementById('pearlCount'),
    gemCount: document.getElementById('gemCount'),
    bestScore: document.getElementById('bestScore'),
    stageName: document.getElementById('stageName'),
    bossProgressFill: document.getElementById('bossProgressFill'),
    bossProgressLabel: document.getElementById('bossProgressLabel'),
    soundBtn: document.getElementById('soundBtn'),
    lobbyOverlay: document.getElementById('lobbyOverlay'),
    playBtn: document.getElementById('playBtn'),
    stBtn0: document.getElementById('stBtn0'),
    stBtn1: document.getElementById('stBtn1'),
    launchWrap: document.getElementById('launchWrap'),
    powerNeedle: document.getElementById('powerNeedle'),
    ingameScoreWrap: document.getElementById('ingameScoreWrap'),
    distVal: document.getElementById('distVal'),
    comboBadge: document.getElementById('comboBadge'),
    comboVal: document.getElementById('comboVal'),
    feverBanner: document.getElementById('feverBanner'),
    tapGuideChip: document.getElementById('tapGuideChip'),
    skillDock: document.getElementById('skillDock'),
    skillHyperBtn: document.getElementById('skillHyperBtn'),
    skillMeteorBtn: document.getElementById('skillMeteorBtn'),
    cntHyper: document.getElementById('cntHyper'),
    cntMeteor: document.getElementById('cntMeteor'),
    judgeLayer: document.getElementById('judgeLayer'),
    resultOverlay: document.getElementById('resultOverlay'),
    resDist: document.getElementById('resDist'),
    resNewBest: document.getElementById('resNewBest'),
    resPoints: document.getElementById('resPoints'),
    resCombo: document.getElementById('resCombo'),
    rankList: document.getElementById('rankList'),
    resPearls: document.getElementById('resPearls'),
    resGems: document.getElementById('resGems'),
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
    drawGachaBtn: document.getElementById('drawGachaBtn'),
    gachaModal: document.getElementById('gachaModal'),
    gachaGrade: document.getElementById('gachaGrade'),
    gachaIcon: document.getElementById('gachaIcon'),
    gachaName: document.getElementById('gachaName'),
    gachaDesc: document.getElementById('gachaDesc'),
    closeGachaBtn: document.getElementById('closeGachaBtn'),
    stoneGrid: document.getElementById('stoneGrid'),
    charBadge: document.getElementById('charBadge'),
    charName: document.getElementById('charName'),
    charGrade: document.getElementById('charGrade'),
    charLv: document.getElementById('charLv'),
    costChar: document.getElementById('costChar'),
    upgradeCharBtn: document.getElementById('upgradeCharBtn'),
    stoneFxDesc: document.getElementById('stoneFxDesc'),
    shopHyperCnt: document.getElementById('shopHyperCnt'),
    shopMeteorCnt: document.getElementById('shopMeteorCnt'),
    buyHyperBtn: document.getElementById('buyHyperBtn'),
    buyMeteorBtn: document.getElementById('buyMeteorBtn')
  };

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
    if (quality === 'perfect') { playTone(n, 0.2, 'sine', 0.17); playTone(n * 1.5, 0.24, 'triangle', 0.1); }
    else if (quality === 'great') { playTone(n, 0.14, 'sine', 0.12); }
    else { playTone(140, 0.12, 'sawtooth', 0.06, -50); }
  }

  // --- 웅장한 저작권 프리(CC0) 오케스트라 BGM 컨트롤 ---
  const bgmAudio = document.getElementById('bgmAudio');
  if (bgmAudio) bgmAudio.volume = 0.45;
  function startBgm() {
    if (!save.sound || !bgmAudio) return;
    ensureAudio();
    bgmAudio.play().catch(() => {});
  }
  function stopBgm() {
    if (bgmAudio) bgmAudio.pause();
  }

  let W = 0, H = 0, dpr = 1;
  const GRAVITY = 420;

  const state = {
    mode: 'lobby',
    camX: 0, camZoom: 1, zoomPunch: 0, time: 0, shake: 0, hitStop: 0,
    gaugePos: 0, gaugeDir: 1,
    dist: 0, skips: 0, combo: 0, maxCombo: 0, ringsHit: 0, runPearls: 0, runGems: 0,
    feverTimer: 0, hyperTimer: 0, pendingQuality: null,
    faceState: 'normal', faceTimer: 0, sinkTimer: 0, bubbles: [],
    stone: { x: 0, y: 0, vx: 0, vy: 0, pitch: 0, spinPhase: 0, spinSpeed: 18 },
    trail: [], ripples: [], drops: [], fxParts: [], rings: [], obstacles: [],
    lastRingX: 0, lastObsX: 0
  };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const waterY = () => H * 0.68;
  const curStone = () => STONES.find(x => x.id === save.selectedStone) || STONES[0];
  const curStage = () => STAGES[save.stageIdx] || STAGES[0];

  function refreshUI() {
    el.pearlCount.textContent = save.pearls.toLocaleString();
    el.gemCount.textContent = save.gems.toLocaleString();
    el.bestScore.textContent = `${Math.floor(save.best)}m`;
    el.stageName.textContent = curStage().name;
    el.soundBtn.textContent = save.sound ? '🔊' : '🔇';

    el.stBtn0.classList.toggle('active', save.stageIdx === 0);
    el.stBtn1.classList.toggle('active', save.stageIdx === 1);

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
    el.drawGachaBtn.disabled = save.gems < 30;
    el.buyHyperBtn.disabled = save.gems < 15;
    el.buyMeteorBtn.disabled = save.gems < 20;

    el.cntHyper.textContent = save.hyperCnt;
    el.cntMeteor.textContent = save.meteorCnt;
    el.skillHyperBtn.disabled = save.hyperCnt <= 0 || state.hyperTimer > 0;
    el.skillMeteorBtn.disabled = save.meteorCnt <= 0;
    el.shopHyperCnt.textContent = `보유 ${save.hyperCnt}`;
    el.shopMeteorCnt.textContent = `보유 ${save.meteorCnt}`;

    const st = curStone();
    const lv = save.stoneLv[st.id] || 1;
    const cChar = Math.floor(40 * Math.pow(1.5, lv - 1));
    el.charBadge.textContent = st.ico;
    el.charName.textContent = st.name;
    el.charGrade.textContent = st.grade;
    el.charLv.textContent = `Lv.${lv}`;
    el.costChar.textContent = cChar;
    el.upgradeCharBtn.disabled = save.pearls < cChar;
    el.stoneFxDesc.textContent = st.desc;
    renderStones();
    renderRank();
  }

  function renderRank() {
    const rivals = [
      { name: '🐉 용왕마스터', pts: 4850, dist: 380 },
      { name: '🔥 불꽃슈터', pts: 3120, dist: 245 },
      { name: '⚡ 링헌터', pts: 1980, dist: 160 },
      { name: '❄️ 아이스킹', pts: 1150, dist: 110 },
      { name: '🪨 초보수제비', pts: 420, dist: 55 },
      { name: '⭐ 나 (MY RECORD)', pts: save.bestPoints || 0, dist: Math.floor(save.best || 0), me: true }
    ].sort((a, b) => b.pts - a.pts);

    el.rankList.innerHTML = '';
    rivals.forEach((r, idx) => {
      const row = document.createElement('div');
      row.className = `rank-row ${r.me ? 'me' : ''}`;
      row.innerHTML = `<span>#${idx + 1} ${r.name}</span><span>${r.pts.toLocaleString()} PT (${r.dist}m)</span>`;
      el.rankList.appendChild(row);
    });
  }

  function renderStones() {
    el.stoneGrid.innerHTML = '';
    STONES.forEach(s => {
      const unlocked = save.unlocked.includes(s.id);
      const selected = save.selectedStone === s.id;
      const lv = save.stoneLv[s.id] || 1;
      const div = document.createElement('div');
      div.className = `stone-item grade-${s.grade} ${selected ? 'selected' : ''}`;
      div.innerHTML = `
        <div class="stone-ico">${s.ico}</div>
        <div class="stone-label">${s.name}</div>
        <div class="stone-cost">${unlocked ? (selected ? `Lv.${lv} 장착` : `Lv.${lv}`) : '미보유'}</div>
      `;
      div.onclick = () => {
        if (unlocked) {
          save.selectedStone = s.id;
          persist();
          refreshUI();
        }
      };
      el.stoneGrid.appendChild(div);
    });
  }

  function enterLaunch() {
    ensureAudio();
    state.mode = 'launch';
    state.dist = 0; state.skips = 0; state.combo = 0; state.maxCombo = 0; state.ringsHit = 0;
    state.runPearls = 0; state.runGems = 0;
    state.feverTimer = 0; state.hyperTimer = 0;
    state.camX = 0; state.camZoom = 1; state.zoomPunch = 0;
    state.gaugePos = 0.15; state.gaugeDir = 1; state.pendingQuality = null;
    state.trail = []; state.ripples = []; state.drops = []; state.fxParts = []; state.rings = []; state.obstacles = []; state.bubbles = [];
    state.faceState = 'normal'; state.faceTimer = 0; state.sinkTimer = 0;
    state.lastRingX = W * 0.2 + 260;
    state.lastObsX = W * 0.2 + 1650;

    state.stone.x = W * 0.2;
    state.stone.y = waterY() - 95;
    state.stone.vx = 0; state.stone.vy = 0; state.stone.pitch = -0.08; state.stone.spinSpeed = 16;

    el.lobbyOverlay.hidden = true;
    el.resultOverlay.hidden = true;
    el.launchWrap.hidden = false;
    el.ingameScoreWrap.hidden = true;
    el.skillDock.hidden = true;
    startBgm();
  }

  function launchStone() {
    const sweet = Math.max(0, 1 - Math.abs(state.gaugePos - 0.5) * 2.2);
    const isStartDash = sweet > 0.72;
    const powerMul = 1 + (save.powerLv - 1) * 0.11;
    state.mode = 'playing';
    state.stone.vx = isStartDash ? 880 * powerMul : (470 + sweet * 230) * powerMul;
    state.stone.vy = -140;
    state.stone.pitch = -0.1;
    state.stone.spinSpeed = 28 + sweet * 12;
    state.pendingQuality = null;

    if (isStartDash) {
      state.feverTimer = 4.5;
      state.hyperTimer = 3.8;
      state.faceState = 'fever';
      state.faceTimer = 4.5;
      for (let i = 0; i < 8; i++) {
        state.rings.push({ x: state.stone.x + 180 + i * 95, y: waterY() - 95 - Math.sin(i * 0.7) * 28, r: 15, big: i === 7, passed: false });
      }
      state.lastRingX = state.stone.x + 180 + 8 * 95;
    }

    spawnRingsAhead();
    el.launchWrap.hidden = true;
    el.ingameScoreWrap.hidden = false;
    el.skillDock.hidden = false;
    el.comboBadge.hidden = true;
    el.feverBanner.hidden = !isStartDash;
    el.tapGuideChip.hidden = isStartDash;
    refreshUI();

    showJudge(isStartDash ? '🚀 START FEVER DASH!' : 'NICE THROW!', isStartDash ? '#fde047' : '#7dd3fc');
    playTone(isStartDash ? 660 : 380 + sweet * 240, 0.2, 'triangle', 0.18, 220);
  }

  function spawnRingsAhead() {
    // 윈드런너 스타일: 포물선/웨이브 별 무리 + 간혹 왕별
    while (state.lastRingX < state.stone.x + W + 500) {
      const pattern = Math.floor(Math.random() * 3);
      const baseY = waterY() - 92 - Math.random() * 60;
      if (pattern === 0) {
        // 4연속 아치형 별
        for (let i = 0; i < 4; i++) {
          state.rings.push({ x: state.lastRingX + i * 74, y: baseY - Math.sin((i / 3) * Math.PI) * 52, r: 14, big: false, passed: false });
        }
        state.lastRingX += 520 + Math.random() * 140;
      } else if (pattern === 1) {
        // 3연속 직선 + 끝 왕별
        for (let i = 0; i < 3; i++) {
          state.rings.push({ x: state.lastRingX + i * 80, y: baseY, r: i === 2 ? 20 : 14, big: i === 2, passed: false });
        }
        state.lastRingX += 460 + Math.random() * 160;
      } else {
        state.rings.push({ x: state.lastRingX, y: baseY - 20, r: 19, big: true, passed: false });
        state.lastRingX += 320 + Math.random() * 140;
      }
    }
    // 100m 이후부터 수면 장애물 (통나무/바위 부표)
    while (state.lastObsX < state.stone.x + W + 500) {
      const kind = Math.random() < 0.5 ? 'log' : 'rock';
      state.obstacles.push({ x: state.lastObsX, kind, hit: false });
      state.lastObsX += 640 + Math.random() * 420;
    }
  }

  function predictLanding() {
    const s = state.stone;
    const dy = waterY() - s.y;
    if (dy <= 0) return null;
    const disc = s.vy * s.vy + 2 * GRAVITY * dy;
    if (disc < 0) return null;
    const t = (-s.vy + Math.sqrt(disc)) / GRAVITY;
    return { t, x: s.x + s.vx * t, y: waterY() };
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
    if (state.mode === 'launch') { launchStone(); return; }
    if (state.mode !== 'playing') return;

    const land = predictLanding();
    if (!land) return;
    const perfectWin = 0.2 + Math.min(0.1, (save.spinLv - 1) * 0.014);
    const greatWin = 0.36 + Math.min(0.12, (save.spinLv - 1) * 0.016);

    if (land.t <= perfectWin) {
      state.pendingQuality = 'perfect';
      el.tapGuideChip.hidden = true;
      if (land.t <= 0.08) { triggerBounce('perfect'); state.pendingQuality = null; }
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
    const stLv = save.stoneLv[st.id] || 1;
    s.y = wY - 4;
    const spinMul = 1 + (save.spinLv - 1) * 0.06;
    const pearlMul = (1 + (save.pearlLv - 1) * 0.18) * st.bonus * (1 + (stLv - 1) * 0.15) * (state.feverTimer > 0 ? 2 : 1);

    state.skips++;
    if (quality === 'perfect') {
      state.combo++;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      const flameBoost = st.id === 'flame' ? 1.15 : 1.0;
      s.vx = Math.min(980, (s.vx * 1.045 + 38 * spinMul) * flameBoost);
      s.vy = -(225 + Math.min(95, s.vx * 0.12));
      s.pitch = -0.22;
      s.spinSpeed = Math.min(52, s.spinSpeed + 4);
      state.shake = 7.5; state.zoomPunch = 0.045; state.hitStop = 0.025;

      const gained = Math.max(1, Math.round((2 + Math.floor(state.combo / 3)) * pearlMul));
      state.runPearls += gained;
      showJudge(`PERFECT! +${gained}🫧`, '#fde047');

      if (state.combo > 0 && state.combo % 5 === 0) {
        state.feverTimer = st.id === 'galaxy' ? 8.0 : 6.0;
        el.feverBanner.hidden = false;
        showJudge('🔥 FEVER 2X!', '#f472b6');
      }
    } else if (quality === 'great') {
      state.combo++;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      s.vx = Math.max(195, s.vx * 0.96 + 14);
      s.vy = -(195 + Math.min(75, s.vx * 0.1));
      s.pitch = -0.16;
      state.shake = 4; state.zoomPunch = 0.02;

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

    state.faceState = state.feverTimer > 0 ? 'fever' : (quality === 'perfect' ? 'happy' : 'splash');
    state.faceTimer = 0.34;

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
        x: x + (Math.random() - 0.5) * 14, y,
        vx: Math.cos(ang) * spd - state.stone.vx * 0.1,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 3.2,
        life: 0.5 + Math.random() * 0.35,
        color: i % 2 === 0 ? fxColor : '#e0f2fe'
      });
    }
  }

  function damageBoss(dmg) {
    if (!state.boss) return;
    state.boss.hp -= dmg;
    state.boss.flash = 0.22;
    el.bossHpFill.style.width = `${Math.max(0, (state.boss.hp / state.boss.maxHp) * 100)}%`;
    el.bossHpCnt.textContent = `${Math.max(0, state.boss.hp)} / ${state.boss.maxHp}`;
    playTone(440, 0.12, 'sawtooth', 0.1, -120);
    if (state.boss.hp <= 0) {
      state.runPearls += 60;
      state.runGems += 12;
      showJudge('🐉 보스 격파! +60🫧 +12💎', '#4ade80');
      state.boss = null;
      el.bossHpWrap.hidden = true;
      state.nextBossAt += 120;
      playTone(880, 0.28, 'triangle', 0.18, 220);
    }
  }

  function finishRun() {
    stopBgm();
    state.mode = 'result';
    const finalDist = Math.floor(state.dist);
    const comboBonus = curStone().id === 'ninja' ? state.maxCombo * 65 : state.maxCombo * 50;
    const totalPts = finalDist * 5 + state.ringsHit * 150 + comboBonus;
    const isNew = finalDist > save.best;
    if (isNew) save.best = finalDist;
    if (totalPts > (save.bestPoints || 0)) save.bestPoints = totalPts;
    const distGems = Math.floor(finalDist / 40);
    state.runGems += distGems;
    save.pearls += state.runPearls;
    save.gems += state.runGems;
    persist();
    refreshUI();

    el.ingameScoreWrap.hidden = true;
    el.skillDock.hidden = true;
    el.resDist.textContent = finalDist;
    el.resNewBest.hidden = !isNew;
    el.resPoints.textContent = `${totalPts.toLocaleString()} PT`;
    el.resCombo.textContent = `${state.ringsHit}개 / ${state.maxCombo}x`;
    el.resPearls.textContent = `+${state.runPearls} 🫧`;
    el.resGems.textContent = `+${state.runGems} 💎`;
    el.resultOverlay.hidden = false;
    playTone(310, 0.25, 'sine', 0.14, -100);
  }

  let lastTs = performance.now();
  function update(dt) {
    state.time += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 28);
    if (state.zoomPunch > 0) state.zoomPunch = Math.max(0, state.zoomPunch - dt * 0.18);

    if (state.mode === 'lobby') { state.camX += 24 * dt; state.stone.spinPhase += 6 * dt; return; }
    if (state.mode === 'launch') {
      state.gaugePos += state.gaugeDir * 1.35 * dt;
      if (state.gaugePos >= 1) { state.gaugePos = 1; state.gaugeDir = -1; }
      if (state.gaugePos <= 0) { state.gaugePos = 0; state.gaugeDir = 1; }
      el.powerNeedle.style.left = `${state.gaugePos * 100}%`;
      state.stone.spinPhase += 8 * dt;
      return;
    }
    if (state.mode === 'sinking') {
      const s = state.stone;
      state.sinkTimer -= dt;
      s.vx *= 0.92;
      s.vy = Math.min(180, s.vy + 180 * dt);
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.pitch += 1.4 * dt;
      if (Math.random() < 0.45) {
        state.bubbles.push({ x: s.x + (Math.random() - 0.5) * 20, y: s.y - 6, r: 3 + Math.random() * 4, life: 0.65 });
      }
      state.bubbles.forEach(b => { b.y -= 70 * dt; b.life -= dt; });
      state.bubbles = state.bubbles.filter(b => b.life > 0 && b.y > waterY() - 6);
      state.ripples.forEach(r => { r.rx += 95 * dt; r.ry += 28 * dt; r.alpha -= 1.25 * dt; });
      state.ripples = state.ripples.filter(r => r.alpha > 0);
      state.drops.forEach(d => { d.vy += 420 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt; });
      state.drops = state.drops.filter(d => d.life > 0 && d.y < waterY() + 14);
      if (state.sinkTimer <= 0) finishRun();
      return;
    }
    if (state.mode !== 'playing') return;
    if (state.hitStop > 0) { state.hitStop -= dt; return; }

    if (state.faceTimer > 0) {
      state.faceTimer -= dt;
      if (state.faceTimer <= 0) state.faceState = state.feverTimer > 0 ? 'fever' : 'normal';
    }
    if (state.feverTimer > 0) {
      state.feverTimer -= dt;
      if (state.feverTimer <= 0) el.feverBanner.hidden = true;
    }
    if (state.hyperTimer > 0) {
      state.hyperTimer -= dt;
      if (state.hyperTimer <= 0) refreshUI();
    }

    const s = state.stone;
    const st = curStone();
    s.vy += GRAVITY * dt;
    const drag = st.id === 'ice' ? 12 : 17;
    s.vx = Math.max(0, s.vx - (state.hyperTimer > 0 ? 0 : drag * dt));
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.spinPhase += s.spinSpeed * dt;
    s.pitch += (0 - s.pitch) * Math.min(1, dt * 5);

    const heightRatio = Math.min(1, Math.max(0, (waterY() - s.y) / 220));
    const targetZoom = 1.0 - heightRatio * 0.08 + state.zoomPunch;
    state.camZoom += (targetZoom - state.camZoom) * Math.min(1, dt * 8);
    state.camX = s.x - W * 0.22;

    state.dist = Math.max(state.dist, (s.x - W * 0.2) / 14);
    el.distVal.textContent = Math.floor(state.dist);

    const feverPct = state.feverTimer > 0 ? 100 : ((state.combo % 5) / 5) * 100;
    el.bossProgressFill.style.width = `${feverPct}%`;
    el.bossProgressLabel.textContent = state.feverTimer > 0 ? '🔥 FEVER 2X!' : `피버 게이지 ${Math.round(feverPct)}%`;

    state.trail.push({ x: s.x, y: s.y, alpha: 0.85 });
    if (state.trail.length > 26) state.trail.shift();
    state.trail.forEach(t => { t.alpha -= dt * 2.0; });

    if ((st.id !== 'river' || state.hyperTimer > 0) && Math.random() < 0.8) {
      state.fxParts.push({
        x: s.x - 10 + (Math.random() - 0.5) * 10, y: s.y + (Math.random() - 0.5) * 8,
        vx: -45 - Math.random() * 55, vy: (Math.random() - 0.5) * 40,
        r: 2.2 + Math.random() * 3.2, life: 0.35 + Math.random() * 0.25,
        color: state.hyperTimer > 0 ? '#fde047' : st.fx
      });
    }

    spawnRingsAhead();
    const ringBonusRange = st.id === 'thunder' ? 1.45 : 1.05;
    state.rings.forEach(r => {
      if (!r.passed && Math.hypot(r.x - s.x, r.y - s.y) < (r.r + 32) * ringBonusRange) {
        r.passed = true;
        state.ringsHit += r.big ? 2 : 1;
        s.vx = Math.min(980, s.vx + (r.big ? 95 : 55));
        const baseStar = r.big ? 20 : 8;
        const bonus = Math.round((st.id === 'forest' ? baseStar * 1.5 : baseStar) * st.bonus);
        state.runPearls += bonus;
        if (st.id === 'pirate') state.runGems += 1;
        state.faceState = 'happy'; state.faceTimer = 0.25;
        showJudge(r.big ? `🌟 왕별 +300PT! +${bonus}🫧` : `⭐ +150PT! +${bonus}🫧`, '#fde047');
        playTone(r.big ? 1318.5 : 1046.5, 0.14, 'triangle', 0.14, 200);
      }
    });
    state.rings = state.rings.filter(r => !r.passed && r.x > state.camX - 100);

    // 장애물 충돌 체크 (피버/하이퍼 중에는 장애물 박살 보너스!)
    const wObsY = waterY();
    state.obstacles.forEach(o => {
      if (!o.hit && Math.abs(o.x - s.x) < 34 && s.y > wObsY - 28) {
        o.hit = true;
        if (state.feverTimer > 0 || state.hyperTimer > 0) {
          state.ringsHit += 1;
          state.runPearls += 15;
          state.shake = 6;
          showJudge('💥 장애물 돌파! +150PT', '#4ade80');
          playTone(520, 0.14, 'square', 0.14, 180);
        } else {
          s.vx *= 0.65;
          s.vy = -150;
          state.combo = 0;
          el.comboBadge.hidden = true;
          state.faceState = 'ouch'; state.faceTimer = 0.45;
          state.shake = 8;
          showJudge('🪵 쿵! 장애물 충돌', '#fb7185');
          playTone(150, 0.2, 'sawtooth', 0.16, -60);
        }
      }
    });
    state.obstacles = state.obstacles.filter(o => !o.hit && o.x > state.camX - 120);

    const wY = waterY();
    if (s.y >= wY && s.vy > 0) {
      if (s.vx < 105 && state.hyperTimer <= 0) {
        state.mode = 'sinking';
        state.sinkTimer = 0.78;
        state.faceState = 'ouch';
        s.vy = 115;
        spawnSplash(s.x, wY, 24, st.fx);
        showJudge('💦 풍덩!', '#7dd3fc');
        playTone(180, 0.28, 'sine', 0.16, -90);
        return;
      }
      const q = state.hyperTimer > 0 ? 'perfect' : (state.pendingQuality || 'auto');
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
    const st = curStone();
    const wY = waterY();
    const img = bgImgs[save.stageIdx] || bgImgs[0];

    ctx.save();
    ctx.translate(W * 0.5, wY);
    ctx.scale(state.camZoom, state.camZoom);
    ctx.translate(-W * 0.5, -wY);
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);

    // 1. 고화질 스튜디오 일러스트 심리스 패럴랙스 배경
    if (img && img.complete && img.naturalWidth > 0) {
      const scale = Math.max(H / img.naturalHeight, W / img.naturalWidth) * 1.15;
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const offsetY = wY - drawH * 0.67; // 배경 이미지의 호수 수평선을 실제 waterY에 정렬
      const scroll = (state.camX * 0.18) % (drawW * 2);

      for (let i = -1; i <= 2; i++) {
        const xPos = i * drawW - scroll;
        if (xPos + drawW < -100 || xPos > W + 100) continue;
        ctx.save();
        if (Math.abs(i) % 2 === 1) {
          ctx.translate(xPos + drawW, offsetY);
          ctx.scale(-1, 1);
          ctx.drawImage(img, 0, 0, drawW, drawH);
        } else {
          ctx.drawImage(img, xPos, offsetY, drawW, drawH);
        }
        ctx.restore();
      }
    } else {
      ctx.fillStyle = '#0f294a';
      ctx.fillRect(-80, -80, W + 160, H + 160);
    }

    // 1-2. 거리에 따른 실시간 구간 색조 변화 + 가독성 비네팅
    if (state.mode === 'playing' || state.mode === 'launch') {
      const zoneIdx = Math.floor(state.dist / 150) % 4;
      const zoneTints = [
        'rgba(5, 11, 24, 0.25)',
        'rgba(236, 72, 153, 0.16)',  // 벚꽃 강변
        'rgba(245, 158, 11, 0.16)',  // 황금 노을
        'rgba(30, 27, 75, 0.36)'     // 별빛 밤호수
      ];
      ctx.fillStyle = zoneTints[zoneIdx];
      ctx.fillRect(-80, -80, W + 160, H + 160);
    }

    // 2. 수면 하이라이트 라인 & 동적 물결
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-80, wY);
    ctx.lineTo(W + 80, wY);
    ctx.stroke();

    // 2-2. 수면 카툰 장애물 (통나무 / 바위)
    state.obstacles.forEach(o => {
      const ox = o.x - state.camX;
      ctx.save();
      ctx.translate(ox, wY - 4);
      if (o.kind === 'log') {
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(-24, -14, 48, 22, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath(); ctx.ellipse(20, -3, 5, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = '#64748b';
        ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-22, 8); ctx.lineTo(-14, -18); ctx.lineTo(4, -22); ctx.lineTo(22, 8);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    });

    // 3. 작고 귀여운 카툰 별 코인 (일반 별 + 왕별)
    state.rings.forEach(r => {
      const sx = r.x - state.camX;
      const sy = r.y + Math.sin(state.time * 5 + r.x * 0.02) * 5;
      const outer = r.big ? 21 : 15;
      const inner = r.big ? 10 : 7;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = r.big ? '#f97316' : '#fde047';
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? outer : inner;
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-3, -3, r.big ? 3.5 : 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // 4. 수면 수렴 타겟 링 (진한 아웃라인으로 배경 분리)
    if (state.mode === 'playing') {
      const land = predictLanding();
      if (land && land.t < 0.72) {
        const lx = land.x - state.camX;
        const ratio = Math.min(1, land.t / 0.72);
        const outerRx = 19 + ratio * 46;
        const inZone = land.t <= 0.28;
        ctx.save();
        ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(lx, wY + 2, 19, 7, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = state.pendingQuality ? '#4ade80' : (inZone ? '#fde047' : '#ffffff');
        ctx.lineWidth = 3;
        ctx.shadowColor = state.pendingQuality ? '#4ade80' : (inZone ? '#fde047' : '#38bdf8');
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(lx, wY + 2, 19, 7, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = state.pendingQuality ? '#4ade80' : (inZone ? '#fde047' : '#7dd3fc');
        ctx.lineWidth = inZone ? 3.5 : 2.5;
        ctx.beginPath();
        ctx.ellipse(lx, wY + 2, outerRx, outerRx * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 5. 카툰 파문
    state.ripples.forEach(r => {
      ctx.strokeStyle = '#1e1b4b';
      ctx.globalAlpha = Math.max(0, r.alpha * 0.7);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(r.x - state.camX, r.y, r.rx, r.ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(r.x - state.camX, r.y, r.rx, r.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    if (state.trail.length > 1) {
      for (let i = 1; i < state.trail.length; i++) {
        const p0 = state.trail[i - 1], p1 = state.trail[i];
        if (p1.alpha <= 0) continue;
        ctx.strokeStyle = state.hyperTimer > 0 ? '#fde047' : st.trail;
        ctx.globalAlpha = Math.max(0, p1.alpha);
        ctx.lineWidth = (i / state.trail.length) * 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p0.x - state.camX, p0.y);
        ctx.lineTo(p1.x - state.camX, p1.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    state.fxParts.forEach(f => {
      ctx.fillStyle = f.color;
      ctx.globalAlpha = Math.min(1, f.life * 2.2);
      ctx.beginPath();
      ctx.arc(f.x - state.camX, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    drawSkippingStone(st);

    // 물속 침수 시 수면 위 물결 덮개 & 뽀글뽀글 기포
    if (state.mode === 'sinking' || state.stone.y > wY) {
      ctx.fillStyle = 'rgba(14, 116, 144, 0.42)';
      ctx.fillRect(-80, wY, W + 160, H - wY + 80);
      state.bubbles.forEach(b => {
        ctx.strokeStyle = '#e0f2fe';
        ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x - state.camX, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    }

    state.drops.forEach(d => {
      ctx.fillStyle = d.color;
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = Math.min(1, d.life * 1.6);
      ctx.beginPath();
      ctx.arc(d.x - state.camX, d.y, d.r * 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    ctx.restore();
  }

  function drawSkippingStone(st) {
    const s = state.stone;
    const sx = state.mode === 'lobby' ? W * 0.5 : s.x - state.camX;
    const sy = state.mode === 'lobby' ? waterY() - 62 + Math.sin(state.time * 2.4) * 8 : s.y;

    const heightAbove = Math.max(0, waterY() - sy);
    ctx.fillStyle = `rgba(3, 10, 24, ${Math.max(0.12, 0.45 - heightAbove * 0.002)})`;
    ctx.beginPath();
    ctx.ellipse(sx, waterY() + 4, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(s.pitch);

    // 포동포동 더 귀여운 쿠키런 스타일 돌맹이 캐릭터 몸통 (rx=34, ry=23)
    ctx.fillStyle = st.color;
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 카툰 광택 하이라이트
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.beginPath();
    ctx.ellipse(-7, -11, 15, 5, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // 캐릭터별 귀여운 카툰 장식
    if (st.id === 'river' || st.id === 'pebble') {
      ctx.fillStyle = '#0ea5e9';
      ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(-28, -19, 56, 7, 3.5); ctx.fill(); ctx.stroke();
    } else if (st.id === 'flame' || st.id === 'phoenix') {
      ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-22, -16); ctx.lineTo(-28, -32); ctx.lineTo(-12, -21);
      ctx.lineTo(-4, -35); ctx.lineTo(4, -21); ctx.lineTo(14, -31); ctx.lineTo(18, -18);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (st.id === 'ice') {
      ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-12, -20); ctx.lineTo(-7, -34); ctx.lineTo(0, -23); ctx.lineTo(7, -34); ctx.lineTo(12, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (st.id === 'forest' || st.id === 'moss') {
      ctx.fillStyle = '#4ade80'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(-5, -27, 10, 5, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(7, -27, 9, 4.5, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (st.id === 'thunder' || st.id === 'zeus') {
      ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-6, -21); ctx.lineTo(-12, -37); ctx.lineTo(-1, -30); ctx.lineTo(-5, -42); ctx.lineTo(6, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (st.id === 'ninja' || st.id === 'pirate') {
      ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(-29, -19, 58, 7, 3.5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-29, -16); ctx.lineTo(-46, -24); ctx.lineTo(-42, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (st.id === 'galaxy' || st.id === 'vampire') {
      ctx.fillStyle = '#c084fc'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-26, -4); ctx.lineTo(-50, -16); ctx.lineTo(-44, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (st.id === 'dragon') {
      ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-14, -20); ctx.lineTo(-16, -34); ctx.lineTo(-6, -25);
      ctx.lineTo(0, -37); ctx.lineTo(6, -25); ctx.lineTo(16, -34); ctx.lineTo(14, -20);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // 발그레한 핑크 볼터치
    ctx.fillStyle = 'rgba(244, 114, 182, 0.8)';
    ctx.beginPath(); ctx.ellipse(-4, 7, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(24, 7, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();

    // 물에 튈 때마다 바뀌는 4종 표정 (normal / splash / happy / fever / ouch)
    const face = state.faceState || 'normal';
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 2.6;
    if (face === 'splash') {
      // 물에 튈 때! 귀여운 >▽< 윙크 눈웃음
      [3, 19].forEach((ex, idx) => {
        ctx.beginPath();
        if (idx === 0) {
          ctx.moveTo(ex - 4, -4); ctx.lineTo(ex + 2, -1); ctx.lineTo(ex - 4, 2);
        } else {
          ctx.moveTo(ex + 4, -4); ctx.lineTo(ex - 2, -1); ctx.lineTo(ex + 4, 2);
        }
        ctx.stroke();
      });
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(11, 6, 4.5, 0, Math.PI); ctx.fill(); ctx.stroke();
    } else if (face === 'happy' || face === 'fever') {
      // 신남/피버! 반달 눈웃음 ^ ^ + 큰 입
      [3, 19].forEach(ex => {
        ctx.beginPath();
        ctx.arc(ex, 0, 5.2, Math.PI + 0.3, -0.3);
        ctx.stroke();
      });
      ctx.fillStyle = face === 'fever' ? '#fde047' : '#fb7185';
      ctx.beginPath(); ctx.arc(11, 5, 5.5, 0, Math.PI); ctx.fill(); ctx.stroke();
    } else if (face === 'ouch') {
      // 장애물 충돌 시 X_X
      [3, 19].forEach(ex => {
        ctx.beginPath();
        ctx.moveTo(ex - 4, -4); ctx.lineTo(ex + 4, 3);
        ctx.moveTo(ex + 4, -4); ctx.lineTo(ex - 4, 3);
        ctx.stroke();
      });
      ctx.beginPath(); ctx.arc(11, 9, 4, Math.PI, 0); ctx.stroke();
    } else {
      // 기본 초롱초롱 큰 눈망울
      [3, 19].forEach(ex => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex, -1, 6.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath(); ctx.arc(ex + 1.4, -1, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex + 2.4, -2.5, 1.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.beginPath(); ctx.arc(11, 6, 4.5, 0.15, Math.PI - 0.15); ctx.stroke();
    }

    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // --- 이벤트 ---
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

  el.stBtn0.onclick = () => { save.stageIdx = 0; persist(); refreshUI(); };
  el.stBtn1.onclick = () => { save.stageIdx = 1; persist(); refreshUI(); };
  el.soundBtn.onclick = () => {
    save.sound = !save.sound;
    persist();
    refreshUI();
    if (!save.sound) stopBgm();
    else if (state.mode === 'playing' || state.mode === 'launch') startBgm();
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

  el.upgradeCharBtn.onclick = () => {
    const id = curStone().id;
    const lv = save.stoneLv[id] || 1;
    const cost = Math.floor(40 * Math.pow(1.5, lv - 1));
    if (save.pearls >= cost) {
      save.pearls -= cost;
      save.stoneLv[id] = lv + 1;
      persist();
      refreshUI();
      playTone(880, 0.16, 'triangle', 0.15, 160);
    }
  };

  el.drawGachaBtn.onclick = () => {
    if (save.gems < 30) return;
    save.gems -= 30;
    const r = Math.random();
    let targetGrade = 'RARE';
    if (r > 0.92) targetGrade = 'LEGENDARY';
    else if (r > 0.75) targetGrade = 'UNIQUE';
    else if (r > 0.45) targetGrade = 'EPIC';
    const pool = STONES.filter(s => s.grade === targetGrade);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!save.unlocked.includes(pick.id)) save.unlocked.push(pick.id);
    save.stoneLv[pick.id] = (save.stoneLv[pick.id] || 0) + 1;
    save.selectedStone = pick.id;
    persist();
    refreshUI();

    el.gachaGrade.textContent = pick.grade;
    el.gachaIcon.textContent = pick.ico;
    el.gachaName.textContent = `${pick.name} (Lv.${save.stoneLv[pick.id]})`;
    el.gachaDesc.textContent = pick.desc;
    el.gachaModal.hidden = false;
    playTone(880, 0.25, 'triangle', 0.18, 220);
  };
  el.closeGachaBtn.onclick = () => { el.gachaModal.hidden = true; };

  el.buyHyperBtn.onclick = () => {
    if (save.gems >= 15) { save.gems -= 15; save.hyperCnt++; persist(); refreshUI(); playTone(740, 0.14, 'sine', 0.14); }
  };
  el.buyMeteorBtn.onclick = () => {
    if (save.gems >= 20) { save.gems -= 20; save.meteorCnt++; persist(); refreshUI(); playTone(740, 0.14, 'sine', 0.14); }
  };

  el.skillHyperBtn.onclick = e => {
    e.stopPropagation();
    if (save.hyperCnt <= 0 || state.hyperTimer > 0) return;
    save.hyperCnt--;
    state.hyperTimer = 3.5;
    state.stone.vx = Math.max(state.stone.vx, 740);
    persist();
    refreshUI();
    showJudge('⚡ 하이퍼 스핀 발동!', '#fde047');
    playTone(987.77, 0.22, 'triangle', 0.16, 240);
  };

  el.skillMeteorBtn.onclick = e => {
    e.stopPropagation();
    if (save.meteorCnt <= 0) return;
    save.meteorCnt--;
    state.feverTimer = 6.0;
    state.runPearls += 30;
    el.feverBanner.hidden = false;
    persist();
    refreshUI();
    showJudge('🌟 스타 버스트! 피버 +30🫧', '#fde047');
    state.shake = 10;
    playTone(880, 0.24, 'triangle', 0.16, 200);
  };

  resize();
  refreshUI();
  requestAnimationFrame(loop);
})();
