(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const STORAGE_KEY = 'skip_rhythm_v15_mineral';

  // 실제 돌·광물 이름 15종 + 광물 특징을 살린 귀여운 카툰 캐릭터
  const STONES = [
    // COMMON (3)
    { id: 'basalt', name: '현무암', grade: 'COMMON', ico: '🪨', desc: '온천 수건 쓴 구멍 송송 돌 · 기본 진주 +10%', color: '#475569', rim: '#94a3b8', fx: '#38bdf8', bonus: 1.1 },
    { id: 'granite', name: '화강암', grade: 'COMMON', ico: '🤍', desc: '알록달록 점박이 돌 · 스핀 안정성 +10%', color: '#e2e8f0', rim: '#ffffff', fx: '#94a3b8', bonus: 1.12 },
    { id: 'bluestone', name: '청석', grade: 'COMMON', ico: '🔵', desc: '맑은 강가 파란 조약돌 · 물 위 반발력 +8%', color: '#38bdf8', rim: '#bae6fd', fx: '#0ea5e9', bonus: 1.15 },
    // RARE (3)
    { id: 'jade', name: '백옥', grade: 'RARE', ico: '💚', desc: '매화 꽃 달린 뽀얀 비취옥 · 수면 감속 20% 완화', color: '#86efac', rim: '#dcfce7', fx: '#4ade80', bonus: 1.3 },
    { id: 'obsidian', name: '흑요석', grade: 'RARE', ico: '🖤', desc: '닌자 머리띠 두른 시크 유리돌 · 콤보 점수 +25%', color: '#1e293b', rim: '#64748b', fx: '#f43f5e', bonus: 1.35 },
    { id: 'hematite', name: '적철석', grade: 'RARE', ico: '❤️', desc: '날개 달린 붉은 쇠돌 · PERFECT 가속 +15%', color: '#ef4444', rim: '#fca5a5', fx: '#fb923c', bonus: 1.4 },
    // EPIC (3)
    { id: 'amber', name: '호박석', grade: 'EPIC', ico: '🍯', desc: '네잎클로버 품은 꿀빛 보석 · 별 진주 +40%', color: '#f59e0b', rim: '#fef08a', fx: '#fbbf24', bonus: 1.55 },
    { id: 'amethyst', name: '자수정', grade: 'EPIC', ico: '💜', desc: '수정 뿔이 뾰족 자란 보라 돌 · 별 자석 +35%', color: '#a855f7', rim: '#e9d5ff', fx: '#c084fc', bonus: 1.65 },
    { id: 'lapis', name: '청금석', grade: 'EPIC', ico: '💙', desc: '금빛 별가루 박힌 밤하늘 돌 · 순풍 가속 +30%', color: '#2563eb', rim: '#93c5fd', fx: '#fde047', bonus: 1.7 },
    // UNIQUE (3)
    { id: 'rosequartz', name: '로즈쿼츠', grade: 'UNIQUE', ico: '🌸', desc: '하트 핀 꽂은 장미수정 · 피버 지속 +2초', color: '#f472b6', rim: '#fbcfe8', fx: '#ec4899', bonus: 1.85 },
    { id: 'opal', name: '오팔', grade: 'UNIQUE', ico: '🌈', desc: '무지갯빛 영롱한 오팔 · GREAT도 속도 감소 없음', color: '#67e8f9', rim: '#fdf4ff', fx: '#f472b6', bonus: 1.9 },
    { id: 'topaz', name: '토파즈', grade: 'UNIQUE', ico: '💛', desc: '황금빛 태양 보석 · 왕별 획득 시 💎+1', color: '#eab308', rim: '#fef9c3', fx: '#fde047', bonus: 1.95 },
    // LEGENDARY (3)
    { id: 'emerald', name: '에메랄드', grade: 'LEGENDARY', ico: '❇️', desc: '황금 월계관 쓴 보석왕 · 진주 2.2배 + 슈퍼점프 강화', color: '#10b981', rim: '#a7f3d0', fx: '#34d399', bonus: 2.2 },
    { id: 'moonstone', name: '문스톤', grade: 'LEGENDARY', ico: '🌙', desc: '초승달 품은 월장석 · 4콤보마다 자동 피버!', color: '#818cf8', rim: '#e0e7ff', fx: '#a5b4fc', bonus: 2.35 },
    { id: 'meteorite', name: '운석', grade: 'LEGENDARY', ico: '☄️', desc: '토성 링 두른 우주 별똥별 · 모든 스탯 & 점수 +35%!', color: '#4c1d95', rim: '#f472b6', fx: '#fde047', bonus: 2.5 }
  ];

  // 쿠키런·윈드런너 스타일 펫 4종
  const PETS = [
    { id: 'drop', name: '방울이', ico: '💧', cost: 0, desc: '8초마다 진주 +3🫧 자동 생성', color: '#38bdf8' },
    { id: 'frog', name: '개굴이', ico: '🐸', cost: 25, desc: '주변 별 코인 자동 자석 +40%', color: '#4ade80' },
    { id: 'chick', name: '삐약이', ico: '🐥', cost: 40, desc: '물에 빠질 때 1회 자동 구출 점프!', color: '#fde047' },
    { id: 'star', name: '별똥이', ico: '🌟', cost: 60, desc: '자석 + 모든 진주·점수 +25%', color: '#f472b6' }
  ];

  const STAGES = [
    { name: '구간 1 · 파스텔 호수', skyTop: '#7dd3fc', skyBot: '#fef3c7', hill1: '#60a5fa', hill2: '#34d399', waterTop: '#0ea5e9', waterBot: '#0369a1' },
    { name: '구간 2 · 노을 강변', skyTop: '#f472b6', skyBot: '#fde68a', hill1: '#c084fc', hill2: '#fb923c', waterTop: '#6366f1', waterBot: '#312e81' }
  ];

  let save = loadSave();
  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        pearls: raw.pearls ?? 120,
        gems: raw.gems ?? 50,
        best: raw.best ?? 0,
        bestPoints: raw.bestPoints ?? 0,
        powerLv: raw.powerLv ?? 1,
        spinLv: raw.spinLv ?? 1,
        pearlLv: raw.pearlLv ?? 1,
        unlocked: raw.unlocked ?? ['basalt'],
        stoneLv: raw.stoneLv ?? { basalt: 1 },
        selectedStone: raw.selectedStone ?? 'basalt',
        unlockedPets: raw.unlockedPets ?? ['drop'],
        selectedPet: raw.selectedPet ?? 'drop',
        stageIdx: raw.stageIdx ?? 0,
        hyperCnt: raw.hyperCnt ?? 2,
        meteorCnt: raw.meteorCnt ?? 2,
        sound: raw.sound ?? true
      };
    } catch {
      return {
        pearls: 120, gems: 50, best: 0, bestPoints: 0, powerLv: 1, spinLv: 1, pearlLv: 1,
        unlocked: ['basalt'], stoneLv: { basalt: 1 }, selectedStone: 'basalt',
        unlockedPets: ['drop'], selectedPet: 'drop',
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
    lobbyCharName: document.getElementById('lobbyCharName'),
    lobbyCharLv: document.getElementById('lobbyCharLv'),
    lobbyPetBadge: document.getElementById('lobbyPetBadge'),
    lobbyDrawer: document.getElementById('lobbyDrawer'),
    drawerTitle: document.getElementById('drawerTitle'),
    closeDrawerBtn: document.getElementById('closeDrawerBtn'),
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
    reviveModal: document.getElementById('reviveModal'),
    reviveDist: document.getElementById('reviveDist'),
    reviveHint: document.getElementById('reviveHint'),
    skipReviveBtn: document.getElementById('skipReviveBtn'),
    doReviveBtn: document.getElementById('doReviveBtn'),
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
    petGrid: document.getElementById('petGrid'),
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
  function playTone(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
    if (!save.sound || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(50, freq + slide), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(now); osc.stop(now + dur);
  }
  function playSkipSfx(q) {
    if (q === 'perfect') {
      playTone(660, 0.1, 'triangle', 0.16, 260);
      setTimeout(() => playTone(990, 0.14, 'sine', 0.12, 180), 40);
    } else if (q === 'great') {
      playTone(520, 0.1, 'triangle', 0.13, 140);
    } else {
      playTone(230, 0.09, 'sine', 0.1, -60);
    }
  }

  const bgmAudio = document.getElementById('bgmAudio');
  function startBgm() {
    if (!save.sound || !bgmAudio) return;
    bgmAudio.volume = 0.42;
    bgmAudio.playbackRate = state.feverTimer > 0 ? 1.12 : 1.0;
    bgmAudio.play().catch(() => {});
  }
  function stopBgm() { if (bgmAudio) bgmAudio.pause(); }

  let W = 0, H = 0, dpr = 1;
  const GRAVITY = 420;

  const state = {
    mode: 'lobby',
    camX: 0, camZoom: 1, zoomPunch: 0, time: 0, shake: 0, hitStop: 0,
    gaugePos: 0, gaugeDir: 1,
    dist: 0, skips: 0, combo: 0, maxCombo: 0, ringsHit: 0, runPearls: 0, runGems: 0,
    feverTimer: 0, hyperTimer: 0, pendingQuality: null,
    faceState: 'normal', faceTimer: 0, sinkTimer: 0,
    petTimer: 0, petSavedUsed: false, revivedUsed: false,
    airJumps: 0, nextGateDist: 150,
    stone: { x: 0, y: 0, vx: 0, vy: 0, pitch: 0, spinPhase: 0, spinSpeed: 18 },
    trail: [], ripples: [], drops: [], fxParts: [], rings: [],
    obstacles: [], lilypads: [], winds: [], bubbles: [], gates: [],
    lastRingX: 0, lastObsX: 0, lastLilyX: 0, lastWindX: 0
  };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const waterY = () => H * 0.68;
  const curStone = () => STONES.find(x => x.id === save.selectedStone) || STONES[0];
  const curPet = () => PETS.find(x => x.id === save.selectedPet) || PETS[0];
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

    el.cntHyper.textContent = save.hyperCnt;
    el.cntMeteor.textContent = save.meteorCnt;
    el.shopHyperCnt.textContent = `보유 ${save.hyperCnt}`;
    el.shopMeteorCnt.textContent = `보유 ${save.meteorCnt}`;
    el.skillHyperBtn.disabled = save.hyperCnt <= 0 || state.hyperTimer > 0;
    el.skillMeteorBtn.disabled = save.meteorCnt <= 0;
    el.buyHyperBtn.disabled = save.gems < 15;
    el.buyMeteorBtn.disabled = save.gems < 20;

    if (el.lobbyCharName) el.lobbyCharName.textContent = curStone().name;
    if (el.lobbyCharLv) el.lobbyCharLv.textContent = `Lv.${save.stoneLv[curStone().id] || 1}`;
    if (el.lobbyPetBadge) el.lobbyPetBadge.textContent = `${curPet().ico} ${curPet().name}`;

    renderStones();
    renderPets();
    renderRankings();
  }

  function renderStones() {
    el.stoneGrid.innerHTML = '';
    STONES.forEach(s => {
      const unlocked = save.unlocked.includes(s.id);
      const lv = save.stoneLv[s.id] || 0;
      const btn = document.createElement('button');
      btn.className = `stone-item grade-${s.grade}${save.selectedStone === s.id ? ' selected' : ''}${unlocked ? '' : ' locked'}`;
      btn.innerHTML = `
        <div class="stone-ico">${s.ico}</div>
        <div class="stone-label">${s.name}</div>
        <div class="stone-cost">${unlocked ? `Lv.${lv}` : '🔒'}</div>
      `;
      btn.onclick = () => {
        if (!unlocked) { showJudge('🎁 뽑기에서 획득하세요!', '#f472b6'); return; }
        save.selectedStone = s.id;
        persist();
        refreshUI();
      };
      el.stoneGrid.appendChild(btn);
    });

    const st = curStone();
    const lv = save.stoneLv[st.id] || 1;
    const upgCost = Math.floor(40 * Math.pow(1.5, lv - 1));
    el.charBadge.textContent = st.ico;
    el.charName.textContent = st.name;
    el.charGrade.textContent = st.grade;
    el.charLv.textContent = `Lv.${lv}`;
    el.costChar.textContent = upgCost;
    el.upgradeCharBtn.disabled = save.pearls < upgCost;
    el.stoneFxDesc.textContent = `${st.desc} (보너스 +${(lv - 1) * 15}%)`;
  }

  function renderPets() {
    el.petGrid.innerHTML = '';
    PETS.forEach(p => {
      const unlocked = save.unlockedPets.includes(p.id);
      const selected = save.selectedPet === p.id;
      const card = document.createElement('div');
      card.className = 'upg-card';
      card.innerHTML = `
        <div class="upg-icon">${p.ico}</div>
        <div class="upg-info">
          <div class="upg-name">${p.name} ${selected ? '<span class="lv-tag">장착중</span>' : ''}</div>
          <div class="upg-desc">${p.desc}</div>
        </div>
        <button class="btn-gem-3d small">${unlocked ? (selected ? '✓ 선택됨' : '장착') : `💎 ${p.cost}`}</button>
      `;
      const btn = card.querySelector('button');
      if (!unlocked && save.gems < p.cost) btn.disabled = true;
      btn.onclick = () => {
        if (unlocked) {
          save.selectedPet = p.id;
          persist(); refreshUI();
        } else if (save.gems >= p.cost) {
          save.gems -= p.cost;
          save.unlockedPets.push(p.id);
          save.selectedPet = p.id;
          persist(); refreshUI();
          playTone(880, 0.2, 'triangle', 0.16, 180);
        }
      };
      el.petGrid.appendChild(card);
    });
  }

  function renderRankings() {
    const myPts = save.bestPoints || 0;
    const board = [
      { name: '🏆 전설의 돌왕', pts: 6500 },
      { name: '💎 에메랄드 마스터', pts: 4200 },
      { name: '🌙 달빛 물수제비', pts: 2400 },
      { name: '🔥 나의 최고 기록', pts: myPts, me: true },
      { name: '🪨 동네 꼬마 돌', pts: 700 }
    ].sort((a, b) => b.pts - a.pts);

    el.rankList.innerHTML = board.map((r, i) => `
      <div class="rank-row${r.me ? ' me' : ''}">
        <span>${i + 1}위 · ${r.name}</span>
        <strong>${r.pts.toLocaleString()} PT</strong>
      </div>
    `).join('');
  }

  function startRun() {
    ensureAudio();
    state.mode = 'launch';
    state.dist = 0; state.skips = 0; state.combo = 0; state.maxCombo = 0; state.ringsHit = 0;
    state.runPearls = 0; state.runGems = 0;
    state.feverTimer = 0; state.hyperTimer = 0;
    state.camX = 0; state.camZoom = 1; state.zoomPunch = 0;
    state.gaugePos = 0.15; state.gaugeDir = 1; state.pendingQuality = null;
    state.trail = []; state.ripples = []; state.drops = []; state.fxParts = []; state.rings = [];
    state.obstacles = []; state.lilypads = []; state.winds = []; state.bubbles = []; state.gates = [];
    state.faceState = 'normal'; state.faceTimer = 0; state.sinkTimer = 0;
    state.petTimer = 0; state.petSavedUsed = false; state.revivedUsed = false;
    state.airJumps = 0; state.nextGateDist = 150;
    state.lastRingX = W * 0.2 + 260;
    state.lastObsX = W * 0.2 + 1550;
    state.lastLilyX = W * 0.2 + 1150;
    state.lastWindX = W * 0.2 + 1900;

    state.stone.x = W * 0.2;
    state.stone.y = waterY() - 95;
    state.stone.vx = 0; state.stone.vy = 0; state.stone.pitch = -0.08; state.stone.spinSpeed = 16;

    el.lobbyOverlay.hidden = true;
    el.reviveModal.hidden = true;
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
    state.stone.vx = isStartDash ? 880 * powerMul : (480 + sweet * 225) * powerMul;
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

    spawnWorldAhead();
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

  function spawnWorldAhead() {
    while (state.lastRingX < state.stone.x + W + 520) {
      const pattern = Math.floor(Math.random() * 3);
      const baseY = waterY() - 92 - Math.random() * 60;
      if (pattern === 0) {
        for (let i = 0; i < 4; i++) {
          state.rings.push({ x: state.lastRingX + i * 74, y: baseY - Math.sin((i / 3) * Math.PI) * 52, r: 14, big: false, passed: false });
        }
        state.lastRingX += 520 + Math.random() * 140;
      } else if (pattern === 1) {
        for (let i = 0; i < 3; i++) {
          state.rings.push({ x: state.lastRingX + i * 80, y: baseY, r: i === 2 ? 20 : 14, big: i === 2, passed: false });
        }
        state.lastRingX += 460 + Math.random() * 160;
      } else {
        state.rings.push({ x: state.lastRingX, y: baseY - 20, r: 19, big: true, passed: false });
        state.lastRingX += 320 + Math.random() * 140;
      }
    }
    while (state.lastLilyX < state.stone.x + W + 520) {
      state.lilypads.push({ x: state.lastLilyX, used: false });
      state.lastLilyX += 780 + Math.random() * 480;
    }
    while (state.lastWindX < state.stone.x + W + 520) {
      state.winds.push({ x: state.lastWindX, y: waterY() - 105 - Math.random() * 45, used: false });
      state.lastWindX += 960 + Math.random() * 540;
    }
    while (state.lastObsX < state.stone.x + W + 520) {
      const kind = Math.random() < 0.5 ? 'log' : 'rock';
      state.obstacles.push({ x: state.lastObsX, kind, hit: false });
      state.lastObsX += 680 + Math.random() * 440;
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
    setTimeout(() => d.remove(), 750);
  }

  function handleTap() {
    if (state.mode === 'launch') { launchStone(); return; }
    if (state.mode !== 'playing') return;

    const land = predictLanding();
    const perfectWin = 0.24 + Math.min(0.1, (save.spinLv - 1) * 0.014);
    const greatWin = 0.4 + Math.min(0.12, (save.spinLv - 1) * 0.016);

    if (land && land.t <= perfectWin) {
      state.pendingQuality = 'perfect';
      el.tapGuideChip.hidden = true;
      if (land.t <= 0.09) { triggerBounce('perfect'); state.pendingQuality = null; }
      return;
    }
    if (land && land.t <= greatWin) {
      state.pendingQuality = 'great';
      el.tapGuideChip.hidden = true;
      return;
    }

    // 쿠키런/윈드런너 스타일: 공중에서 언제든 즉각 2단 점프!
    if (state.airJumps < 2) {
      state.airJumps++;
      state.stone.vy = -245;
      state.stone.vx = Math.min(980, state.stone.vx + 22);
      state.stone.pitch = -0.22;
      state.faceState = 'happy'; state.faceTimer = 0.25;
      el.tapGuideChip.hidden = true;
      showJudge(state.airJumps === 1 ? '✨ 점프!' : '🌟 2단 점프!', '#7dd3fc');
      playTone(state.airJumps === 1 ? 587 : 784, 0.12, 'triangle', 0.14, 150);
    }
  }

  function triggerBounce(quality) {
    state.airJumps = 0;
    const s = state.stone;
    const st = curStone();
    const pet = curPet();
    const wY = waterY();
    const stLv = save.stoneLv[st.id] || 1;
    s.y = wY - 4;
    const spinMul = 1 + (save.spinLv - 1) * 0.06;
    const petMul = pet.id === 'star' ? 1.25 : 1.0;
    const pearlMul = (1 + (save.pearlLv - 1) * 0.18) * st.bonus * petMul * (1 + (stLv - 1) * 0.15) * (state.feverTimer > 0 ? 2 : 1);

    state.skips++;
    if (quality === 'perfect') {
      state.combo++;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      const hematBoost = st.id === 'hematite' ? 1.15 : 1.0;
      s.vx = Math.min(980, (s.vx * 1.045 + 38 * spinMul) * hematBoost);
      s.vy = -(225 + Math.min(95, s.vx * 0.12));
      s.pitch = -0.22;
      s.spinSpeed = Math.min(52, s.spinSpeed + 4);
      state.shake = 7.5; state.zoomPunch = 0.045; state.hitStop = 0.025;

      const gained = Math.max(1, Math.round((2 + Math.floor(state.combo / 3)) * pearlMul));
      state.runPearls += gained;
      showJudge(`PERFECT! +${gained}🫧`, '#fde047');

      const feverNeed = st.id === 'moonstone' ? 4 : 5;
      if (state.combo > 0 && state.combo % feverNeed === 0) {
        state.feverTimer = st.id === 'rosequartz' ? 8.0 : 6.0;
        el.feverBanner.hidden = false;
        showJudge('🔥 FEVER 2X!', '#f472b6');
      }
    } else if (quality === 'great') {
      state.combo++;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      s.vx = st.id === 'opal' ? Math.max(240, s.vx + 18) : Math.max(195, s.vx * 0.96 + 14);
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
        r: 2.5 + Math.random() * 3.2,
        life: 0.5 + Math.random() * 0.35,
        color: i % 2 === 0 ? fxColor : '#e0f2fe'
      });
    }
  }

  function showReviveOrFinish() {
    if (!state.revivedUsed && save.gems >= 10) {
      state.mode = 'revive';
      stopBgm();
      const d = Math.floor(state.dist);
      const remainGate = Math.max(1, state.nextGateDist - d);
      el.reviveDist.textContent = d;
      el.reviveHint.textContent = `${state.nextGateDist}m 보물 게이트까지 단 ${remainGate}m 남았어요!`;
      el.reviveModal.hidden = false;
      return;
    }
    finishRun();
  }

  function finishRun() {
    stopBgm();
    state.mode = 'result';
    el.reviveModal.hidden = true;
    const finalDist = Math.floor(state.dist);
    const st = curStone();
    const pet = curPet();
    const comboBonus = st.id === 'obsidian' ? state.maxCombo * 63 : state.maxCombo * 50;
    const statMul = (st.id === 'meteorite' ? 1.35 : 1.0) * (pet.id === 'star' ? 1.25 : 1.0);
    const totalPts = Math.round((finalDist * 5 + state.ringsHit * 150 + comboBonus) * statMul);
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
      s.x += s.vx * dt; s.y += s.vy * dt; s.pitch += 1.4 * dt;
      if (Math.random() < 0.45) {
        state.bubbles.push({ x: s.x + (Math.random() - 0.5) * 20, y: s.y - 6, r: 3 + Math.random() * 4, life: 0.65 });
      }
      state.bubbles.forEach(b => { b.y -= 70 * dt; b.life -= dt; });
      state.bubbles = state.bubbles.filter(b => b.life > 0 && b.y > waterY() - 6);
      state.ripples.forEach(r => { r.rx += 95 * dt; r.ry += 28 * dt; r.alpha -= 1.25 * dt; });
      state.ripples = state.ripples.filter(r => r.alpha > 0);
      state.drops.forEach(d => { d.vy += 420 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt; });
      state.drops = state.drops.filter(d => d.life > 0 && d.y < waterY() + 14);
      if (state.sinkTimer <= 0) showReviveOrFinish();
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
    const pet = curPet();
    if (pet.id === 'drop') {
      state.petTimer += dt;
      if (state.petTimer >= 8) {
        state.petTimer = 0;
        state.runPearls += 3;
        showJudge('💧 방울이 +3🫧', '#38bdf8');
      }
    }

    s.vy += GRAVITY * dt;
    const drag = st.id === 'jade' ? 13 : 17;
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

    // 150m / 300m / 500m 보물 게이트 돌파!
    if (state.dist >= state.nextGateDist) {
      const bonusGems = state.nextGateDist >= 300 ? 5 : 3;
      state.runGems += bonusGems;
      state.runPearls += 30;
      showJudge(`🏁 ${state.nextGateDist}m 게이트 돌파! +${bonusGems}💎`, '#4ade80');
      playTone(1046.5, 0.25, 'triangle', 0.18, 220);
      state.nextGateDist += 150;
    }

    const feverPct = state.feverTimer > 0 ? 100 : ((state.combo % 5) / 5) * 100;
    el.bossProgressFill.style.width = `${feverPct}%`;
    el.bossProgressLabel.textContent = state.feverTimer > 0 ? '🔥 FEVER 2X!' : `게이트 ${state.nextGateDist}m · 피버 ${Math.round(feverPct)}%`;

    state.trail.push({ x: s.x, y: s.y, alpha: 0.85 });
    if (state.trail.length > 24) state.trail.shift();
    state.trail.forEach(t => { t.alpha -= dt * 2.0; });

    spawnWorldAhead();
    const magBonus = (st.id === 'amethyst' ? 1.35 : 1.0) * (pet.id === 'frog' || pet.id === 'star' ? 1.4 : 1.0);
    state.rings.forEach(r => {
      const distR = Math.hypot(r.x - s.x, r.y - s.y);
      if (!r.passed && magBonus > 1.1 && distR < 150) {
        r.x += (s.x - r.x) * dt * 8;
        r.y += (s.y - r.y) * dt * 8;
      }
      if (!r.passed && distR < (r.r + 32) * magBonus) {
        r.passed = true;
        state.ringsHit += r.big ? 2 : 1;
        s.vx = Math.min(980, s.vx + (r.big ? 95 : 55));
        const baseStar = r.big ? 20 : 8;
        const bonus = Math.round((st.id === 'amber' ? baseStar * 1.4 : baseStar) * st.bonus * (pet.id === 'star' ? 1.25 : 1));
        state.runPearls += bonus;
        if (r.big && st.id === 'topaz') state.runGems += 1;
        state.faceState = 'happy'; state.faceTimer = 0.25;
        showJudge(r.big ? `🌟 왕별 +300PT! +${bonus}🫧` : `⭐ +150PT! +${bonus}🫧`, '#fde047');
        playTone(r.big ? 1318.5 : 1046.5, 0.14, 'triangle', 0.14, 200);
      }
    });
    state.rings = state.rings.filter(r => !r.passed && r.x > state.camX - 100);

    // 순풍 바람 기류
    state.winds.forEach(w => {
      if (!w.used && Math.hypot(w.x - s.x, w.y - s.y) < 55) {
        w.used = true;
        s.vx = Math.min(980, s.vx + (st.id === 'lapis' ? 180 : 130));
        s.vy = Math.min(s.vy, -130);
        showJudge('💨 순풍 가속!', '#38bdf8');
        playTone(784, 0.15, 'sine', 0.14, 240);
      }
    });
    state.winds = state.winds.filter(w => !w.used && w.x > state.camX - 100);

    const wY = waterY();
    // 연꽃잎 슈퍼 점프 발판
    state.lilypads.forEach(l => {
      if (!l.used && Math.abs(l.x - s.x) < 42 && s.y >= wY - 12 && s.vy > 0) {
        l.used = true;
        s.y = wY - 6;
        s.vy = st.id === 'emerald' ? -340 : -295;
        s.vx = Math.min(980, s.vx + 85);
        state.runPearls += 12;
        state.faceState = 'happy'; state.faceTimer = 0.4;
        spawnSplash(s.x, wY, 18, '#4ade80');
        showJudge('🪷 연꽃 슈퍼 점프! +12🫧', '#4ade80');
        playTone(880, 0.18, 'triangle', 0.16, 220);
      }
    });
    state.lilypads = state.lilypads.filter(l => l.x > state.camX - 120);

    // 수면 장애물
    state.obstacles.forEach(o => {
      if (!o.hit && Math.abs(o.x - s.x) < 34 && s.y > wY - 28) {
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

    if (s.y >= wY && s.vy > 0) {
      if (s.vx < 105 && state.hyperTimer <= 0) {
        if (pet.id === 'chick' && !state.petSavedUsed) {
          state.petSavedUsed = true;
          s.y = wY - 6;
          s.vx = 480;
          s.vy = -270;
          state.faceState = 'happy'; state.faceTimer = 0.5;
          spawnSplash(s.x, wY, 20, '#fde047');
          showJudge('🐥 삐약이 구출 점프!', '#fde047');
          playTone(987, 0.2, 'triangle', 0.16, 200);
          return;
        }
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
  }

  function draw() {
    const st = curStone();
    const sg = curStage();
    const wY = waterY();

    ctx.save();
    ctx.translate(W * 0.5, wY);
    ctx.scale(state.camZoom, state.camZoom);
    ctx.translate(-W * 0.5, -wY);
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);

    // 1. 입체 그라데이션 하늘 & 글로우 태양 & 2톤 구름
    const zoneIdx = state.mode === 'playing' ? Math.floor(state.dist / 150) % 2 : 0;
    const sky = ctx.createLinearGradient(0, 0, 0, wY);
    sky.addColorStop(0, zoneIdx === 0 ? '#0ea5e9' : '#6366f1');
    sky.addColorStop(0.55, zoneIdx === 0 ? '#7dd3fc' : '#f472b6');
    sky.addColorStop(1, zoneIdx === 0 ? '#fef3c7' : '#fde68a');
    ctx.fillStyle = sky;
    ctx.fillRect(-80, -80, W + 160, wY + 80);

    // 글로우 태양
    const sunGrad = ctx.createRadialGradient(W * 0.78, wY * 0.32, 10, W * 0.78, wY * 0.32, 95);
    sunGrad.addColorStop(0, '#ffffff');
    sunGrad.addColorStop(0.38, '#fef08a');
    sunGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath(); ctx.arc(W * 0.78, wY * 0.32, 95, 0, Math.PI * 2); ctx.fill();

    // 입체 2톤 구름
    const cScroll = (state.camX * 0.08) % (W + 300);
    for (let i = -1; i < 4; i++) {
      const cx = i * 280 - cScroll + 120;
      const cy = wY * 0.22 + (i % 2) * 34;
      ctx.fillStyle = 'rgba(226, 232, 240, 0.7)';
      ctx.beginPath();
      ctx.arc(cx, cy + 4, 24, 0, Math.PI * 2);
      ctx.arc(cx + 22, cy - 4, 28, 0, Math.PI * 2);
      ctx.arc(cx + 46, cy + 4, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.beginPath();
      ctx.arc(cx, cy, 23, 0, Math.PI * 2);
      ctx.arc(cx + 22, cy - 8, 27, 0, Math.PI * 2);
      ctx.arc(cx + 46, cy, 21, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. 그라데이션 원경·중경 산맥
    const h1 = ctx.createLinearGradient(0, wY - 120, 0, wY);
    h1.addColorStop(0, zoneIdx === 0 ? '#60a5fa' : '#a855f7');
    h1.addColorStop(1, zoneIdx === 0 ? '#bae6fd' : '#fbcfe8');
    drawHillLayer(h1, 0.14, 110, 0.0045, wY);

    const h2 = ctx.createLinearGradient(0, wY - 70, 0, wY);
    h2.addColorStop(0, zoneIdx === 0 ? '#10b981' : '#fb923c');
    h2.addColorStop(1, zoneIdx === 0 ? '#6ee7b7' : '#fed7aa');
    drawHillLayer(h2, 0.26, 58, 0.007, wY);

    // 3. 입체 수면 & 물결 반짝임
    const wGrad = ctx.createLinearGradient(0, wY, 0, H + 80);
    wGrad.addColorStop(0, '#38bdf8');
    wGrad.addColorStop(0.25, sg.waterTop);
    wGrad.addColorStop(1, sg.waterBot);
    ctx.fillStyle = wGrad;
    ctx.fillRect(-80, wY, W + 160, H - wY + 80);

    // 수면 빛 반사 리본
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(-80, wY, W + 160, 5);

    // 4. 연꽃잎 발판 & 순풍 바람 & 장애물
    state.lilypads.forEach(l => {
      const lx = l.x - state.camX;
      ctx.save();
      ctx.translate(lx, wY - 2);
      ctx.fillStyle = '#4ade80';
      ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 32, 9, 0, 0.2, Math.PI * 2 - 0.2); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath(); ctx.arc(-12, -8, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    state.winds.forEach(w => {
      const wx = w.x - state.camX;
      ctx.save();
      ctx.translate(wx, w.y);
      ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(-22, i * 11); ctx.quadraticCurveTo(0, i * 11 - 6, 24, i * 11); ctx.stroke();
      }
      ctx.restore();
    });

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

    // 5. 별 코인 (일반 별 + 왕별)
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
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-3, -3, r.big ? 3.5 : 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // 6. 수면 수렴 타겟 링
    if (state.mode === 'playing') {
      const land = predictLanding();
      if (land && land.t < 0.72) {
        const lx = land.x - state.camX;
        const ratio = Math.min(1, land.t / 0.72);
        const outerRx = 20 + ratio * 44;
        const inZone = land.t <= 0.28;
        ctx.save();
        ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(lx, wY + 2, 20, 7, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = state.pendingQuality ? '#4ade80' : (inZone ? '#fde047' : '#ffffff');
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(lx, wY + 2, 20, 7, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = inZone ? '#fde047' : '#e0f2fe';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(lx, wY + 2, outerRx, outerRx * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }

    // 7. 카툰 파문 & 궤적
    state.ripples.forEach(r => {
      ctx.strokeStyle = '#1e1b4b'; ctx.globalAlpha = Math.max(0, r.alpha * 0.65); ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(r.x - state.camX, r.y, r.rx, r.ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = Math.max(0, r.alpha); ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(r.x - state.camX, r.y, r.rx, r.ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    });

    if (state.mode === 'playing') {
      for (let i = 1; i < state.trail.length; i++) {
        const p0 = state.trail[i - 1], p1 = state.trail[i];
        if (p1.alpha <= 0) continue;
        ctx.strokeStyle = state.feverTimer > 0 ? '#f472b6' : '#ffffff';
        ctx.globalAlpha = p1.alpha * 0.65;
        ctx.lineWidth = (i / state.trail.length) * 14;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p0.x - state.camX, p0.y); ctx.lineTo(p1.x - state.camX, p1.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // 8. 귀여운 펫 + 광물 돌맹이 캐릭터
    drawPet();
    drawSkippingStone(st);

    // 물속 침수 시 수면 덮개 & 기포
    if (state.mode === 'sinking' || state.stone.y > wY) {
      ctx.fillStyle = 'rgba(14, 116, 144, 0.48)';
      ctx.fillRect(-80, wY, W + 160, H - wY + 80);
      state.bubbles.forEach(b => {
        ctx.strokeStyle = '#e0f2fe'; ctx.fillStyle = 'rgba(224,242,254,0.4)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x - state.camX, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    }

    state.drops.forEach(d => {
      ctx.fillStyle = d.color; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 1.8;
      ctx.globalAlpha = Math.min(1, d.life * 1.6);
      ctx.beginPath(); ctx.arc(d.x - state.camX, d.y, d.r * 1.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = 1;
    });

    ctx.restore();
  }

  function drawHillLayer(color, speed, amp, freq, baseY) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-80, baseY + 5);
    const off = state.camX * speed;
    for (let x = -80; x <= W + 80; x += 24) {
      const y = baseY - amp * (0.55 + 0.45 * Math.sin((x + off) * freq) * Math.cos((x + off) * freq * 0.45));
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 80, baseY + 5);
    ctx.closePath();
    ctx.fill();
  }

  function drawPet() {
    const pet = curPet();
    const s = state.stone;
    const sx = (state.mode === 'lobby' ? W * 0.5 : s.x - state.camX) - 52;
    const sy = (state.mode === 'lobby' ? waterY() - 68 : s.y - 16) + Math.sin(state.time * 5.5) * 6;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = pet.color;
    ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // 펫 눈
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath(); ctx.arc(-4, -2, 2.2, 0, Math.PI * 2); ctx.arc(4, -2, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-3.2, -2.8, 0.9, 0, Math.PI * 2); ctx.arc(4.8, -2.8, 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawSkippingStone(st) {
    const s = state.stone;
    const sx = state.mode === 'lobby' ? W * 0.5 : s.x - state.camX;
    const sy = state.mode === 'lobby' ? waterY() - 88 + Math.sin(state.time * 2.4) * 8 : s.y;
    const scaleFactor = state.mode === 'lobby' ? 1.45 : 1.0;

    if (sy <= waterY() + 10) {
      const heightAbove = Math.max(0, waterY() - sy);
      ctx.fillStyle = `rgba(3, 10, 24, ${Math.max(0.12, 0.42 - heightAbove * 0.002)})`;
      ctx.beginPath(); ctx.ellipse(sx, waterY() + 4, 32 * scaleFactor, 8, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(scaleFactor, scaleFactor);
    ctx.rotate(s.pitch);

    // 3D 방사형 광택 그라데이션 몸통 (그림판 탈출!)
    const bodyGrad = ctx.createRadialGradient(-10, -10, 4, 0, 0, 38);
    bodyGrad.addColorStop(0, st.rim);
    bodyGrad.addColorStop(0.55, st.color);
    bodyGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // 광물별 특색 디테일!
    if (st.id === 'basalt') {
      // 현무암 구멍 + 온천 수건
      ctx.fillStyle = '#334155';
      [[-18, -6, 3], [-12, 8, 2.5], [24, -8, 2.5]].forEach(([px, py, pr]) => {
        ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-14, -27, 28, 9, 4); ctx.fill(); ctx.stroke();
    } else if (st.id === 'granite') {
      ctx.fillStyle = '#64748b';
      [[-18, -8], [-14, 9], [25, -7], [-24, 2]].forEach(([px, py]) => {
        ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2); ctx.fill();
      });
    } else if (st.id === 'jade' || st.id === 'rosequartz') {
      ctx.fillStyle = st.id === 'jade' ? '#f472b6' : '#fb7185';
      ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-14, -21, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (st.id === 'obsidian') {
      ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-29, -18, 58, 7, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-29, -15); ctx.lineTo(-44, -22); ctx.lineTo(-40, -9); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (st.id === 'amethyst' || st.id === 'emerald') {
      ctx.fillStyle = st.id === 'amethyst' ? '#c084fc' : '#fde047';
      ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-14, -20); ctx.lineTo(-10, -35); ctx.lineTo(-2, -22);
      ctx.lineTo(4, -37); ctx.lineTo(10, -22); ctx.lineTo(16, -33); ctx.lineTo(18, -19);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (st.id === 'meteorite') {
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(0, 2, 44, 10, -0.25, 0, Math.PI * 2); ctx.stroke();
    } else if (st.id === 'moonstone') {
      ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -27, 8, 0.3, Math.PI * 1.7); ctx.fill(); ctx.stroke();
    }

    // 광택 하이라이트
    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    ctx.beginPath(); ctx.ellipse(-7, -11, 14, 4.5, -0.15, 0, Math.PI * 2); ctx.fill();

    // 핑크 볼터치
    ctx.fillStyle = 'rgba(244, 114, 182, 0.8)';
    ctx.beginPath(); ctx.ellipse(-4, 7, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(24, 7, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();

    // 4종 표정 변화
    const face = state.faceState || 'normal';
    ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.6;
    if (face === 'splash') {
      [3, 19].forEach((ex, idx) => {
        ctx.beginPath();
        if (idx === 0) { ctx.moveTo(ex - 4, -4); ctx.lineTo(ex + 2, -1); ctx.lineTo(ex - 4, 2); }
        else { ctx.moveTo(ex + 4, -4); ctx.lineTo(ex - 2, -1); ctx.lineTo(ex + 4, 2); }
        ctx.stroke();
      });
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(11, 6, 4.5, 0, Math.PI); ctx.fill(); ctx.stroke();
    } else if (face === 'happy' || face === 'fever') {
      [3, 19].forEach(ex => { ctx.beginPath(); ctx.arc(ex, 0, 5.2, Math.PI + 0.3, -0.3); ctx.stroke(); });
      ctx.fillStyle = face === 'fever' ? '#fde047' : '#fb7185';
      ctx.beginPath(); ctx.arc(11, 5, 5.5, 0, Math.PI); ctx.fill(); ctx.stroke();
    } else if (face === 'ouch') {
      [3, 19].forEach(ex => {
        ctx.beginPath();
        ctx.moveTo(ex - 4, -4); ctx.lineTo(ex + 4, 3);
        ctx.moveTo(ex + 4, -4); ctx.lineTo(ex - 4, 3);
        ctx.stroke();
      });
      ctx.beginPath(); ctx.arc(11, 9, 4, Math.PI, 0); ctx.stroke();
    } else {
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

  function loop(ts) {
    const dt = Math.min(0.035, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }
  let lastTs = performance.now();

  window.addEventListener('resize', resize);
  canvas.addEventListener('pointerdown', handleTap);
  window.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); handleTap(); } });

  el.playBtn.onclick = startRun;
  el.retryBtn.onclick = startRun;
  el.toLobbyBtn.onclick = () => {
    state.mode = 'lobby';
    el.resultOverlay.hidden = true;
    el.lobbyOverlay.hidden = false;
    refreshUI();
  };

  el.skipReviveBtn.onclick = finishRun;
  el.doReviveBtn.onclick = () => {
    if (save.gems < 10) return;
    save.gems -= 10;
    state.revivedUsed = true;
    state.mode = 'playing';
    state.feverTimer = 4.0;
    state.hyperTimer = 3.0;
    state.stone.y = waterY() - 55;
    state.stone.vx = 760;
    state.stone.vy = -220;
    state.faceState = 'fever';
    el.reviveModal.hidden = true;
    el.feverBanner.hidden = false;
    persist(); refreshUI(); startBgm();
    showJudge('💖 이어달리기 부활!', '#f472b6');
    playTone(880, 0.22, 'triangle', 0.18, 220);
  };

  el.stBtn0.onclick = () => { save.stageIdx = 0; persist(); refreshUI(); };
  el.stBtn1.onclick = () => { save.stageIdx = 1; persist(); refreshUI(); };
  el.soundBtn.onclick = () => {
    save.sound = !save.sound;
    persist(); refreshUI();
    if (!save.sound) stopBgm();
    else if (state.mode === 'playing' || state.mode === 'launch') startBgm();
  };

  document.querySelectorAll('.dock-btn').forEach(btn => {
    btn.onclick = () => {
      const tab = btn.dataset.tab;
      const wasActive = btn.classList.contains('active') && !el.lobbyDrawer.hidden;
      document.querySelectorAll('.dock-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      if (wasActive) {
        el.lobbyDrawer.hidden = true;
      } else {
        btn.classList.add('active');
        document.getElementById(`tab-${tab}`).classList.add('active');
        el.drawerTitle.textContent = btn.dataset.title || '';
        el.lobbyDrawer.hidden = false;
      }
    };
  });
  if (el.closeDrawerBtn) {
    el.closeDrawerBtn.onclick = () => {
      el.lobbyDrawer.hidden = true;
      document.querySelectorAll('.dock-btn').forEach(b => b.classList.remove('active'));
    };
  }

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
      save.pearls -= cost; save.stoneLv[id] = lv + 1;
      persist(); refreshUI(); playTone(880, 0.16, 'triangle', 0.15, 160);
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
    persist(); refreshUI();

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
    persist(); refreshUI();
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
    persist(); refreshUI();
    showJudge('🌟 스타 버스트! 피버 +30🫧', '#fde047');
    state.shake = 10;
    playTone(880, 0.24, 'triangle', 0.16, 200);
  };

  resize();
  refreshUI();
  requestAnimationFrame(loop);
})();
