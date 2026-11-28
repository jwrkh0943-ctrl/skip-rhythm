(() => {
  'use strict';

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  let W = 800, H = 600, DPR = 1;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // 고화질 스프라이트 로드
  const SPRITES = {};
  ['basalt', 'emerald', 'amethyst', 'meteor', 'rose', 'pet_droplet'].forEach(k => {
    const img = new Image();
    img.src = `assets/chars/${k}.png?v=20`;
    SPRITES[k] = img;
  });

  // 15종 광물 요정 도감 (고유 스킬 & 고화질 스프라이트 매핑)
  const STONES = [
    { id: 'basalt', name: '현무암', tier: 'COMMON', sprite: 'basalt', hue: 0, trail: '#94a3b8', skillDesc: '기본 밸런스형', powerBonus: 0, skillType: 'none' },
    { id: 'granite', name: '화강암', tier: 'COMMON', sprite: 'basalt', hue: 30, trail: '#cbd5e1', skillDesc: '시작 속도 +8%', powerBonus: 1, skillType: 'speed' },
    { id: 'bluestone', name: '청석', tier: 'COMMON', sprite: 'basalt', hue: 195, trail: '#38bdf8', skillDesc: '점프력 +5%', powerBonus: 1, skillType: 'jump' },
    { id: 'jade', name: '백옥', tier: 'RARE', sprite: 'rose', hue: 140, trail: '#a7f3d0', skillDesc: '진주 보너스 +20%', powerBonus: 2, skillType: 'pearl' },
    { id: 'obsidian', name: '흑요석', tier: 'RARE', sprite: 'amethyst', hue: 240, trail: '#6366f1', skillDesc: '슬램 파워 +20%', powerBonus: 2, skillType: 'slam' },
    { id: 'hematite', name: '적철석', tier: 'RARE', sprite: 'meteor', hue: -20, trail: '#f87171', skillDesc: '콤보 점수 +15%', powerBonus: 2, skillType: 'combo' },
    { id: 'amber', name: '호박석', tier: 'RARE', sprite: 'emerald', hue: -80, trail: '#fbbf24', skillDesc: '별 자석 소형', powerBonus: 3, skillType: 'magnet' },
    { id: 'amethyst', name: '자수정', tier: 'EPIC', sprite: 'amethyst', hue: 0, trail: '#c084fc', skillDesc: '장애물 1회 방어 쉴드!', powerBonus: 4, skillType: 'shield' },
    { id: 'lapis', name: '청금석', tier: 'EPIC', sprite: 'amethyst', hue: -40, trail: '#60a5fa', skillDesc: '피버 충전 +25%', powerBonus: 4, skillType: 'fever' },
    { id: 'rosequartz', name: '로즈쿼츠', tier: 'EPIC', sprite: 'rose', hue: 0, trail: '#f472b6', skillDesc: '강력한 하트 별 자석!', powerBonus: 4, skillType: 'magnet' },
    { id: 'opal', name: '오팔', tier: 'UNIQUE', sprite: 'rose', hue: 180, trail: '#2dd4bf', skillDesc: '진주 +50% & 별 자석', powerBonus: 5, skillType: 'magnet_pearl' },
    { id: 'topaz', name: '토파즈', tier: 'UNIQUE', sprite: 'emerald', hue: -100, trail: '#facc15', skillDesc: '슬램 가속 +40%', powerBonus: 5, skillType: 'slam' },
    { id: 'emerald', name: '에메랄드', tier: 'UNIQUE', sprite: 'emerald', hue: 0, trail: '#34d399', skillDesc: '진주 2배 축복!', powerBonus: 6, skillType: 'pearl2x' },
    { id: 'moonstone', name: '문스톤', tier: 'LEGENDARY', sprite: 'amethyst', hue: 160, trail: '#e0f2fe', skillDesc: '쉴드 + 별 자석 + 점수 1.5배', powerBonus: 8, skillType: 'legend' },
    { id: 'meteor', name: '운석 기사', tier: 'LEGENDARY', sprite: 'meteor', hue: 0, trail: '#fb7185', skillDesc: '피버 2배 & 불꽃 질주!', powerBonus: 10, skillType: 'legend_fire' }
  ];

  const PETS = [
    { id: 'droplet', name: '방울이', ico: '💧', sprite: 'pet_droplet', cost: 0, desc: '진주 +10% 기본 단짝' },
    { id: 'frog', name: '개굴이', ico: '🐸', sprite: 'pet_droplet', cost: 120, desc: '장애물 1회 무료 구출!' },
    { id: 'chick', name: '삐약이', ico: '🐥', sprite: 'pet_droplet', cost: 250, desc: '주변 별 코인 자동 흡수!' },
    { id: 'starlet', name: '별똥이', ico: '🌟', sprite: 'pet_droplet', cost: 35, gem: true, desc: '다이아 생성 + 피버 +30%!' }
  ];

  const STAGES = [
    { name: '구간 1 · 에메랄드 호수', skyA: '#0284c7', skyB: '#7dd3fc', skyC: '#fef3c7', waterA: '#38bdf8', waterB: '#0369a1' },
    { name: '구간 2 · 트와일라잇 강변', skyA: '#4338ca', skyB: '#ec4899', skyC: '#fed7aa', waterA: '#818cf8', waterB: '#312e81' }
  ];

  // 세이브 데이터
  const DEFAULT_SAVE = {
    pearls: 120, gems: 50, bestDist: 0, bestPt: 0,
    powerLv: 1, spinLv: 1, pearlLv: 1,
    unlockedStones: ['basalt'], stoneLv: { basalt: 1 }, selectedStone: 'basalt',
    unlockedPets: ['droplet'], selectedPet: 'droplet',
    stageIdx: 0, hyperCount: 1, meteorCount: 1, starterClaimed: false,
    ranks: [
      { name: '운석 마스터', pt: 4850 },
      { name: '에메랄드 요정', pt: 3200 },
      { name: '자수정 마법사', pt: 1850 }
    ]
  };
  let save = Object.assign({}, DEFAULT_SAVE, JSON.parse(localStorage.getItem('skipRhythm_v20') || '{}'));
  function persist() { localStorage.setItem('skipRhythm_v20', JSON.stringify(save)); }

  // 사운드 (CC0 BGM + Web Audio 효과음)
  let muted = false;
  const bgmAudio = new Audio('assets/bgm_cheerful.mp3');
  bgmAudio.loop = true; bgmAudio.volume = 0.25;
  let audioCtx = null;
  function playTone(freq, dur = 0.1, type = 'sine', vol = 0.14, slide = 0) {
    if (muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, audioCtx.currentTime);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), audioCtx.currentTime + dur);
      g.gain.setValueAtTime(vol, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }
  function ensureBgm() { if (!muted && bgmAudio.paused) bgmAudio.play().catch(() => {}); }

  // DOM 참조
  const el = {
    pearlVal: document.getElementById('pearlVal'), gemVal: document.getElementById('gemVal'),
    bestVal: document.getElementById('bestVal'), stageTag: document.getElementById('stageTag'),
    feverBarFill: document.getElementById('feverBarFill'), feverBarTxt: document.getElementById('feverBarTxt'),
    muteBtn: document.getElementById('muteBtn'), ingameHud: document.getElementById('ingameHud'),
    ptVal: document.getElementById('ptVal'), distVal: document.getElementById('distVal'),
    comboBadge: document.getElementById('comboBadge'), skillHudPill: document.getElementById('skillHudPill'),
    countdownBanner: document.getElementById('countdownBanner'), tapGuideChip: document.getElementById('tapGuideChip'),
    ingameSkills: document.getElementById('ingameSkills'),
    skillHyperBtn: document.getElementById('skillHyperBtn'), skillMeteorBtn: document.getElementById('skillMeteorBtn'),
    skillHyperCnt: document.getElementById('skillHyperCnt'), skillMeteorCnt: document.getElementById('skillMeteorCnt'),
    lobbyOverlay: document.getElementById('lobbyOverlay'), lobbyDrawer: document.getElementById('lobbyDrawer'),
    drawerTitle: document.getElementById('drawerTitle'), closeDrawerBtn: document.getElementById('closeDrawerBtn'),
    lobbyCharName: document.getElementById('lobbyCharName'), lobbyCharLv: document.getElementById('lobbyCharLv'),
    lobbyPetBadge: document.getElementById('lobbyPetBadge'),
    stBtn0: document.getElementById('stBtn0'), stBtn1: document.getElementById('stBtn1'),
    upgPowerBtn: document.getElementById('upgPowerBtn'), upgSpinBtn: document.getElementById('upgSpinBtn'),
    upgPearlBtn: document.getElementById('upgPearlBtn'), powerCostTxt: document.getElementById('powerCostTxt'),
    spinCostTxt: document.getElementById('spinCostTxt'), pearlCostTxt: document.getElementById('pearlCostTxt'),
    gachaBtn: document.getElementById('gachaBtn'), stoneList: document.getElementById('stoneList'),
    petList: document.getElementById('petList'), rankList: document.getElementById('rankList'),
    buyStarterPackBtn: document.getElementById('buyStarterPackBtn'),
    buyHyperBtn: document.getElementById('buyHyperBtn'), buyMeteorBtn: document.getElementById('buyMeteorBtn'),
    playBtn: document.getElementById('playBtn'),
    gachaModal: document.getElementById('gachaModal'), gachaTierBadge: document.getElementById('gachaTierBadge'),
    gachaRevealImg: document.getElementById('gachaRevealImg'), gachaRevealName: document.getElementById('gachaRevealName'),
    gachaRevealDesc: document.getElementById('gachaRevealDesc'), closeGachaModalBtn: document.getElementById('closeGachaModalBtn'),
    reviveModal: document.getElementById('reviveModal'), reviveYesBtn: document.getElementById('reviveYesBtn'),
    reviveNoBtn: document.getElementById('reviveNoBtn'),
    resultModal: document.getElementById('resultModal'), resBadge: document.getElementById('resBadge'),
    resPt: document.getElementById('resPt'), resSub: document.getElementById('resSub'),
    resPearls: document.getElementById('resPearls'), resGems: document.getElementById('resGems'),
    retryBtn: document.getElementById('retryBtn'), toLobbyBtn: document.getElementById('toLobbyBtn')
  };

  const curStone = () => STONES.find(s => s.id === save.selectedStone) || STONES[0];
  const curPet = () => PETS.find(p => p.id === save.selectedPet) || PETS[0];
  const waterY = () => Math.round(H * 0.68);

  // 게임 상태
  const state = {
    mode: 'lobby', // lobby | countdown | playing | bonus | sinking | gameover
    time: 0, camX: 0, shake: 0, hitStop: 0,
    countdownTimer: 0, guideTimer: 0,
    dist: 0, pt: 0, combo: 0, maxCombo: 0,
    runPearls: 0, runGems: 0,
    fever: 0, feverActive: 0, bonusTimer: 0, nextBonusDist: 150,
    hyperTimer: 0, shieldReady: false, petSavedUsed: false, revivedUsed: false,
    airJumps: 0, isHolding: false, isDiving: false,
    squashX: 1, squashY: 1,
    stone: { x: 140, y: 200, vx: 0, vy: 0, rot: 0 },
    stars: [], obstacles: [], lilypads: [], particles: [], popups: [], ripples: [],
    lastSpawnX: 300
  };

  function refreshUI() {
    el.pearlVal.textContent = save.pearls;
    el.gemVal.textContent = save.gems;
    el.bestVal.textContent = `${Math.floor(save.bestDist)}m`;
    el.stageTag.textContent = STAGES[save.stageIdx].name;
    el.lobbyCharName.textContent = curStone().name;
    el.lobbyCharLv.textContent = `Lv.${save.stoneLv[curStone().id] || 1}`;
    el.lobbyPetBadge.textContent = `${curPet().ico} ${curPet().name}`;
    el.skillHyperCnt.textContent = `x${save.hyperCount}`;
    el.skillMeteorCnt.textContent = `x${save.meteorCount}`;
    el.stBtn0.classList.toggle('active', save.stageIdx === 0);
    el.stBtn1.classList.toggle('active', save.stageIdx === 1);

    const pCost = 20 + save.powerLv * 25;
    const sCost = 20 + save.spinLv * 25;
    const gCost = 30 + save.pearlLv * 30;
    el.powerCostTxt.textContent = `Lv.${save.powerLv}`;
    el.spinCostTxt.textContent = `Lv.${save.spinLv}`;
    el.pearlCostTxt.textContent = `Lv.${save.pearlLv}`;
    el.upgPowerBtn.textContent = `🫧 ${pCost}`; el.upgPowerBtn.disabled = save.pearls < pCost;
    el.upgSpinBtn.textContent = `🫧 ${sCost}`; el.upgSpinBtn.disabled = save.pearls < sCost;
    el.upgPearlBtn.textContent = `🫧 ${gCost}`; el.upgPearlBtn.disabled = save.pearls < gCost;
    el.gachaBtn.disabled = save.gems < 30;
    el.buyHyperBtn.disabled = save.gems < 15;
    el.buyMeteorBtn.disabled = save.gems < 20;
    if (save.starterClaimed) {
      el.buyStarterPackBtn.textContent = '수령 완료 ✓';
      el.buyStarterPackBtn.disabled = true;
    }

    renderStones();
    renderPets();
    renderRanks();
  }

  function renderStones() {
    el.stoneList.innerHTML = '';
    STONES.forEach(st => {
      const unlocked = save.unlockedStones.includes(st.id);
      const selected = save.selectedStone === st.id;
      const card = document.createElement('div');
      card.className = `char-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}`;
      card.innerHTML = `
        <span class="tier">${st.tier}</span>
        <img src="assets/chars/${st.sprite}.png?v=20" style="filter:hue-rotate(${st.hue}deg)" alt="${st.name}">
        <div class="cname">${st.name} ${unlocked ? `Lv.${save.stoneLv[st.id]||1}` : '🔒'}</div>
        <div class="cskill">${st.skillDesc}</div>
      `;
      card.onclick = () => {
        if (!unlocked) return;
        save.selectedStone = st.id;
        persist(); refreshUI();
        playTone(660, 0.08, 'triangle');
      };
      el.stoneList.appendChild(card);
    });
  }

  function renderPets() {
    el.petList.innerHTML = '';
    PETS.forEach(p => {
      const unlocked = save.unlockedPets.includes(p.id);
      const selected = save.selectedPet === p.id;
      const card = document.createElement('div');
      card.className = `char-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}`;
      card.innerHTML = `
        <span class="tier">${unlocked ? '보유중' : (p.gem ? `💎 ${p.cost}` : `🫧 ${p.cost}`)}</span>
        <div style="font-size:36px;line-height:56px">${p.ico}</div>
        <div class="cname">${p.name}</div>
        <div class="cskill">${p.desc}</div>
      `;
      card.onclick = () => {
        if (unlocked) {
          save.selectedPet = p.id; persist(); refreshUI(); playTone(720, 0.08);
        } else if (p.gem && save.gems >= p.cost) {
          save.gems -= p.cost; save.unlockedPets.push(p.id); save.selectedPet = p.id;
          persist(); refreshUI(); playTone(880, 0.18);
        } else if (!p.gem && save.pearls >= p.cost) {
          save.pearls -= p.cost; save.unlockedPets.push(p.id); save.selectedPet = p.id;
          persist(); refreshUI(); playTone(880, 0.18);
        }
      };
      el.petList.appendChild(card);
    });
  }

  function renderRanks() {
    const list = [...save.ranks, { name: `나 (${curStone().name})`, pt: save.bestPt }]
      .sort((a, b) => b.pt - a.pt).slice(0, 6);
    el.rankList.innerHTML = list.map((r, i) => `
      <div class="rank-row"><span>${i + 1}위 · ${r.name}</span><b>${r.pt} PT</b></div>
    `).join('');
  }

  // 게임 시작 (카운트다운 후 로켓 대시!)
  function startRun() {
    ensureBgm();
    el.lobbyOverlay.hidden = true;
    el.lobbyDrawer.hidden = true;
    el.resultModal.hidden = true;
    el.reviveModal.hidden = true;
    el.ingameHud.hidden = false;
    el.ingameSkills.hidden = false;

    const st = curStone();
    el.skillHudPill.textContent = `✨ ${st.name}: ${st.skillDesc}`;

    state.mode = 'countdown';
    state.countdownTimer = 1.2;
    state.guideTimer = 4.5;
    state.dist = 0; state.pt = 0; state.combo = 0; state.maxCombo = 0;
    state.runPearls = 0; state.runGems = 0;
    state.fever = 0; state.feverActive = 0; state.bonusTimer = 0; state.nextBonusDist = 150;
    state.hyperTimer = 0;
    state.shieldReady = (st.skillType === 'shield' || st.skillType === 'legend' || st.skillType === 'legend_fire');
    state.petSavedUsed = false; state.revivedUsed = false;
    state.airJumps = 0; state.isHolding = false; state.isDiving = false;
    state.camX = 0; state.lastSpawnX = 320;
    state.stars = []; state.obstacles = []; state.lilypads = [];
    state.particles = []; state.popups = []; state.ripples = [];

    state.stone = { x: 140, y: waterY() - 90, vx: 0, vy: 0, rot: 0 };
    el.countdownBanner.hidden = false;
    el.countdownBanner.textContent = 'READY!';
    el.tapGuideChip.hidden = false;
    playTone(523, 0.12, 'triangle');
  }

  function launchNow() {
    state.mode = 'playing';
    el.countdownBanner.textContent = 'SKIP!!';
    setTimeout(() => { el.countdownBanner.hidden = true; }, 450);

    const st = curStone();
    const lv = save.stoneLv[st.id] || 1;
    const baseVx = 460 + save.powerLv * 22 + st.powerBonus * 14 + (lv - 1) * 10;
    state.stone.vx = st.skillType === 'speed' ? baseVx * 1.08 : baseVx;
    state.stone.vy = -280;
    spawnBurst(state.stone.x, state.stone.y, '#fde047', 16);
    playTone(880, 0.2, 'sawtooth', 0.16, 220);
  }

  // 조작 1: 탭 -> 즉각 2단 점프!
  function onPressStart() {
    ensureBgm();
    if (state.mode !== 'playing' && state.mode !== 'bonus') return;
    state.isHolding = true;
    if (state.airJumps < 2) {
      state.airJumps++;
      state.isDiving = false;
      const st = curStone();
      const jumpPower = st.skillType === 'jump' ? -470 : -440;
      state.stone.vy = jumpPower;
      state.squashX = 0.78; state.squashY = 1.28;
      spawnBurst(state.stone.x, state.stone.y + 20, '#ffffff', 8);
      addPopup(state.stone.x, state.stone.y - 36, state.airJumps === 1 ? 'JUMP!' : 'DOUBLE!', '#7dd3fc');
      playTone(state.airJumps === 1 ? 587 : 784, 0.12, 'triangle', 0.14, 140);
    }
  }
  function onPressEnd() {
    state.isHolding = false;
    state.isDiving = false;
  }

  // 조작 2: 공중에서 꾹 누르면(0.18초 이상 홀드) 급강하 다이브(SLAM)!
  let holdCounter = 0;

  function addPopup(x, y, text, color = '#fff') {
    state.popups.push({ x, y, text, color, life: 0.75 });
  }
  function spawnBurst(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 80 + Math.random() * 220;
      state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, color, r: 3 + Math.random() * 4, life: 0.55 });
    }
  }

  function spawnAhead() {
    const targetX = state.camX + W + 450;
    while (state.lastSpawnX < targetX) {
      const gx = state.lastSpawnX + 180 + Math.random() * 140;
      // 아치형 별 코인 웨이브
      const arcH = state.mode === 'bonus' ? 160 : (75 + Math.random() * 110);
      for (let i = 0; i < 4; i++) {
        const sx = gx + i * 44;
        const sy = waterY() - arcH - Math.sin((i / 3) * Math.PI) * 55;
        state.stars.push({ x: sx, y: sy, big: i === 2 && Math.random() < 0.4, gem: state.mode === 'bonus' && i === 3 && Math.random() < 0.25, taken: false });
      }
      // 보너스 타임이 아닐 때만 장애물·연꽃잎
      if (state.mode === 'playing') {
        if (Math.random() < 0.34) {
          state.lilypads.push({ x: gx + 90, hit: false });
        } else if (Math.random() < 0.42 && state.dist > 15) {
          state.obstacles.push({ x: gx + 95, r: 24, kind: Math.random() < 0.5 ? '🪵' : '🪨', hit: false });
        }
      }
      state.lastSpawnX = gx + 120;
    }
  }

  function update(dt) {
    state.time += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 28);
    if (state.hitStop > 0) { state.hitStop -= dt; return; }

    state.squashX += (1 - state.squashX) * Math.min(1, dt * 14);
    state.squashY += (1 - state.squashY) * Math.min(1, dt * 14);

    if (state.mode === 'lobby') {
      state.camX += 65 * dt;
      return;
    }

    if (state.mode === 'countdown') {
      state.countdownTimer -= dt;
      if (state.countdownTimer <= 0.4 && el.countdownBanner.textContent !== 'GO!') {
        el.countdownBanner.textContent = 'GO!';
      }
      if (state.countdownTimer <= 0) launchNow();
      return;
    }

    if (state.guideTimer > 0) {
      state.guideTimer -= dt;
      if (state.guideTimer <= 0) el.tapGuideChip.hidden = true;
    }

    if (state.mode === 'sinking') {
      state.stone.y += 140 * dt;
      state.stone.vx *= 0.94;
      state.stone.x += state.stone.vx * dt;
      if (state.stone.y > waterY() + 90) {
        if (!state.revivedUsed && save.gems >= 10) {
          state.mode = 'gameover';
          el.reviveModal.hidden = false;
        } else {
          finishRun();
        }
      }
      return;
    }

    if (state.mode !== 'playing' && state.mode !== 'bonus') return;

    // 꾹 누르기 체크 -> 급강하 다이브
    if (state.isHolding && state.stone.y < waterY() - 35) {
      holdCounter += dt;
      if (holdCounter > 0.16) {
        state.isDiving = true;
        state.stone.vy = Math.max(state.stone.vy, 760);
      }
    } else {
      holdCounter = 0;
    }

    if (state.hyperTimer > 0) state.hyperTimer -= dt;
    if (state.feverActive > 0) {
      state.feverActive -= dt;
      if (state.feverActive <= 0) el.feverBarTxt.textContent = 'FEVER 0%';
    }
    if (state.mode === 'bonus') {
      state.bonusTimer -= dt;
      if (state.bonusTimer <= 0) {
        state.mode = 'playing';
        addPopup(state.stone.x, state.stone.y - 50, '🌊 호수 복귀!', '#38bdf8');
      }
    }

    const st = curStone();
    const grav = state.mode === 'bonus' ? 520 : 1080;
    state.stone.vy += grav * dt;

    const speedMult = (state.hyperTimer > 0 || state.feverActive > 0) ? 1.45 : 1.0;
    state.stone.x += state.stone.vx * speedMult * dt;
    state.stone.y += state.stone.vy * dt;
    state.stone.rot += dt * 4;

    // 서서히 감속 (물수제비 스킵으로 회복!)
    if (state.hyperTimer <= 0 && state.feverActive <= 0 && state.mode === 'playing') {
      state.stone.vx = Math.max(150, state.stone.vx - 26 * dt);
    }

    state.camX = state.stone.x - Math.min(180, W * 0.24);
    const newDist = Math.floor((state.stone.x - 140) / 22);
    if (newDist > state.dist) {
      state.pt += (newDist - state.dist) * 6;
      state.dist = newDist;
    }

    // 150m마다 하늘 보너스 타임 발동!
    if (state.mode === 'playing' && state.dist >= state.nextBonusDist) {
      state.nextBonusDist += 150;
      state.mode = 'bonus';
      state.bonusTimer = 5.0;
      state.stone.vy = -520;
      addPopup(state.stone.x, state.stone.y - 60, '🌈 하늘 보너스 타임!!', '#fde047');
      spawnBurst(state.stone.x, state.stone.y, '#facc15', 24);
      playTone(1046, 0.3, 'triangle', 0.18, 200);
    }

    // 수면 충돌 (물수제비!)
    const wY = waterY();
    if (state.stone.y >= wY) {
      if (state.stone.vx < 165 && !state.isDiving && state.hyperTimer <= 0 && state.feverActive <= 0) {
        // 힘 다해서 풍덩!
        state.mode = 'sinking';
        spawnBurst(state.stone.x, wY, '#bae6fd', 18);
        addPopup(state.stone.x, wY - 30, '💦 풍덩!', '#93c5fd');
        playTone(220, 0.25, 'sine', 0.18, -120);
        return;
      }

      state.stone.y = wY;
      state.airJumps = 0;

      // 급강하 슬램이면 슈퍼 스킵!!
      const slamBonus = state.isDiving ? (1.32 + save.spinLv * 0.04) : 1.0;
      if (state.isDiving) {
        state.combo++;
        state.maxCombo = Math.max(state.maxCombo, state.combo);
        state.stone.vx = Math.min(920, state.stone.vx * 1.16 + 80);
        state.stone.vy = -370 * Math.min(1.3, slamBonus);
        state.shake = 10;
        state.hitStop = 0.03;
        state.squashX = 1.38; state.squashY = 0.65;

        const fGain = (st.skillType === 'fever' || st.skillType === 'legend_fire') ? 26 : 18;
        state.fever = Math.min(100, state.fever + fGain);
        if (state.fever >= 100 && state.feverActive <= 0) {
          state.fever = 0; state.feverActive = 5.0;
          addPopup(state.stone.x, wY - 80, '🔥 SUPER FEVER!!', '#fb7185');
        }
        state.pt += 60 * state.combo;
        state.runPearls += (st.skillType === 'pearl2x' ? 4 : 2);
        spawnBurst(state.stone.x, wY, '#38bdf8', 20);
        addPopup(state.stone.x, wY - 45, `⚡ SUPER SKIP! x${state.combo}`, '#fde047');
        playTone(680 + Math.min(400, state.combo * 30), 0.14, 'sawtooth', 0.15, 180);
      } else {
        // 기본 자동 물수제비 반사
        state.stone.vy = -290;
        state.squashX = 1.2; state.squashY = 0.8;
        spawnBurst(state.stone.x, wY, '#e0f2fe', 7);
        playTone(440, 0.08, 'sine', 0.1, 80);
      }
      state.isDiving = false;
      state.ripples.push({ x: state.stone.x, r: 10, life: 0.6 });
    }

    // 스폰 & 충돌 처리
    spawnAhead();
    const hasMagnet = ['magnet', 'magnet_pearl', 'legend', 'legend_fire'].includes(st.skillType) || save.selectedPet === 'chick' || state.hyperTimer > 0;

    for (const s of state.stars) {
      if (s.taken) continue;
      const dx = state.stone.x - s.x, dy = state.stone.y - s.y;
      const distSq = dx * dx + dy * dy;
      if (hasMagnet && distSq < 260 * 260) {
        s.x += dx * 9 * dt; s.y += dy * 9 * dt;
      }
      if (distSq < 46 * 46) {
        s.taken = true;
        const pGain = (s.big ? 3 : 1) * (st.skillType === 'pearl2x' ? 2 : 1);
        state.runPearls += pGain;
        if (s.gem) { state.runGems += 1; addPopup(s.x, s.y - 20, '💎 +1', '#c084fc'); }
        state.pt += s.big ? 120 : 40;
        spawnBurst(s.x, s.y, '#fde047', 6);
        playTone(s.big ? 987 : 880, 0.07, 'triangle', 0.1);
      }
    }

    for (const lp of state.lilypads) {
      if (!lp.hit && Math.abs(state.stone.x - lp.x) < 42 && state.stone.y > wY - 36) {
        lp.hit = true;
        state.stone.vy = -480; state.stone.vx = Math.min(920, state.stone.vx + 95);
        state.airJumps = 0;
        addPopup(lp.x, wY - 50, '🪷 연꽃 점프!', '#4ade80');
        playTone(740, 0.14, 'triangle', 0.15, 160);
      }
    }

    for (const ob of state.obstacles) {
      if (ob.hit) continue;
      if (Math.abs(state.stone.x - ob.x) < 38 && Math.abs(state.stone.y - (wY - 12)) < 38) {
        ob.hit = true;
        if (state.hyperTimer > 0 || state.feverActive > 0) {
          spawnBurst(ob.x, wY - 14, '#fb923c', 16);
          addPopup(ob.x, wY - 45, '💥 격파! +150', '#fb923c');
          state.pt += 150;
          state.shake = 6;
        } else if (state.shieldReady) {
          state.shieldReady = false;
          addPopup(ob.x, wY - 45, '🛡️ 쉴드 방어!', '#c084fc');
          state.shake = 6;
        } else if (save.selectedPet === 'frog' && !state.petSavedUsed) {
          state.petSavedUsed = true;
          state.stone.vy = -420;
          addPopup(ob.x, wY - 50, '🐸 개굴이 구출!', '#4ade80');
        } else {
          state.stone.vx *= 0.55;
          state.combo = 0;
          state.shake = 12;
          addPopup(ob.x, wY - 45, '💢 쿵! 감속', '#f87171');
          playTone(150, 0.2, 'sawtooth', 0.16, -60);
        }
      }
    }

    // 파티클·팝업 정리
    state.particles = state.particles.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt; return p.life > 0; });
    state.popups = state.popups.filter(p => { p.y -= 42 * dt; p.life -= dt; return p.life > 0; });
    state.ripples = state.ripples.filter(r => { r.r += 90 * dt; r.life -= dt; return r.life > 0; });

    // HUD 업데이트
    el.ptVal.textContent = `${Math.floor(state.pt)} PT`;
    el.distVal.textContent = `${state.dist}m`;
    el.comboBadge.hidden = state.combo < 2;
    el.comboBadge.textContent = `${state.combo} COMBO!`;
    const fPct = state.feverActive > 0 ? Math.round((state.feverActive / 5) * 100) : Math.round(state.fever);
    el.feverBarFill.style.width = `${fPct}%`;
    el.feverBarTxt.textContent = state.feverActive > 0 ? '🔥 FEVER!!' : `FEVER ${fPct}%`;
  }

  function finishRun() {
    state.mode = 'gameover';
    el.reviveModal.hidden = true;
    el.ingameHud.hidden = true;
    el.ingameSkills.hidden = true;

    const finalPt = Math.floor(state.pt);
    const isNew = finalPt > save.bestPt;
    if (finalPt > save.bestPt) save.bestPt = finalPt;
    if (state.dist > save.bestDist) save.bestDist = state.dist;

    const bonusGems = state.runGems + (state.dist >= 100 ? 3 : (state.dist >= 40 ? 1 : 0));
    const bonusPearls = Math.floor(state.runPearls * (1 + save.pearlLv * 0.15));
    save.pearls += bonusPearls;
    save.gems += bonusGems;
    persist(); refreshUI();

    el.resBadge.textContent = isNew ? '🎉 NEW RECORD!' : '🌊 RUN COMPLETE!';
    el.resPt.textContent = `${finalPt} PT`;
    el.resSub.textContent = `${state.dist}m · 최대 ${state.maxCombo}콤보`;
    el.resPearls.textContent = bonusPearls;
    el.resGems.textContent = bonusGems;
    el.resultModal.hidden = false;
  }

  function draw() {
    ctx.save();
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);

    const wY = waterY();
    const sg = STAGES[save.stageIdx];
    const isBonus = state.mode === 'bonus';

    // 1. 하늘 그라데이션 & 빛줄기
    const sky = ctx.createLinearGradient(0, 0, 0, wY);
    sky.addColorStop(0, isBonus ? '#312e81' : sg.skyA);
    sky.addColorStop(0.6, isBonus ? '#a855f7' : sg.skyB);
    sky.addColorStop(1, isBonus ? '#fde047' : sg.skyC);
    ctx.fillStyle = sky;
    ctx.fillRect(-40, -40, W + 80, wY + 60);

    // 글로우 태양
    const sunGrad = ctx.createRadialGradient(W * 0.78, wY * 0.3, 10, W * 0.78, wY * 0.3, 110);
    sunGrad.addColorStop(0, '#ffffff');
    sunGrad.addColorStop(0.35, 'rgba(254, 240, 138, 0.9)');
    sunGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath(); ctx.arc(W * 0.78, wY * 0.3, 110, 0, Math.PI * 2); ctx.fill();

    // 2. 2톤 입체 구름
    const cScroll = (state.camX * 0.08) % (W + 320);
    for (let i = -1; i < 4; i++) {
      const cx = i * 280 - cScroll + 100, cy = wY * 0.24 + (i % 2) * 32;
      ctx.fillStyle = 'rgba(226, 232, 240, 0.7)';
      ctx.beginPath(); ctx.arc(cx, cy + 4, 24, 0, Math.PI * 2); ctx.arc(cx + 24, cy - 4, 28, 0, Math.PI * 2); ctx.arc(cx + 48, cy + 4, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.beginPath(); ctx.arc(cx, cy, 23, 0, Math.PI * 2); ctx.arc(cx + 24, cy - 8, 27, 0, Math.PI * 2); ctx.arc(cx + 48, cy, 21, 0, Math.PI * 2); ctx.fill();
    }

    // 3. 그라데이션 산맥
    drawHill(0.14, 110, 0.0045, wY, isBonus ? '#6366f1' : '#60a5fa', isBonus ? '#c084fc' : '#bae6fd');
    drawHill(0.28, 60, 0.007, wY, isBonus ? '#a855f7' : '#10b981', isBonus ? '#fbcfe8' : '#6ee7b7');

    // 4. 수면 & 빛 반사
    const wGrad = ctx.createLinearGradient(0, wY, 0, H + 40);
    wGrad.addColorStop(0, sg.waterA);
    wGrad.addColorStop(1, sg.waterB);
    ctx.fillStyle = wGrad;
    ctx.fillRect(-40, wY, W + 80, H - wY + 40);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-40, wY, W + 80, 4);

    // 물결 파문
    for (const r of state.ripples) {
      ctx.strokeStyle = `rgba(255,255,255,${r.life})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(r.x - state.camX, wY + 4, r.r, r.r * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // 5. 연꽃잎, 장애물, 별 코인
    for (const lp of state.lilypads) {
      const lx = lp.x - state.camX;
      ctx.fillStyle = '#22c55e'; ctx.strokeStyle = '#14532d'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(lx, wY + 2, 34, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    for (const ob of state.obstacles) {
      const ox = ob.x - state.camX;
      ctx.font = '38px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ob.kind, ox, wY - 8);
    }
    for (const s of state.stars) {
      if (s.taken) continue;
      const sx = s.x - state.camX;
      ctx.font = s.gem ? '26px sans-serif' : (s.big ? '30px sans-serif' : '22px sans-serif');
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(s.gem ? '💎' : (s.big ? '🌟' : '⭐'), sx, s.y);
    }

    // 6. 고화질 SD 캐릭터 스프라이트 + 실시간 수면 반사!
    const st = curStone();
    const img = SPRITES[st.sprite];
    const sx = state.mode === 'lobby' ? W * 0.5 : state.stone.x - state.camX;
    const sy = state.mode === 'lobby' ? wY - 108 + Math.sin(state.time * 2.5) * 10 : state.stone.y;
    const baseSize = state.mode === 'lobby' ? 175 : (state.hyperTimer > 0 || state.feverActive > 0 ? 112 : 92);

    // 그림자
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath(); ctx.ellipse(sx, wY + 5, baseSize * 0.28, 8, 0, 0, Math.PI * 2); ctx.fill();

    if (img && img.complete) {
      // 수면 반사 (로비 & 저공 비행 시)
      if (sy < wY && wY - sy < 180) {
        ctx.save();
        ctx.globalAlpha = 0.24;
        ctx.translate(sx, wY + (wY - sy) * 0.45 + 14);
        ctx.scale(state.squashX, -0.45 * state.squashY);
        ctx.filter = `hue-rotate(${st.hue}deg)`;
        ctx.drawImage(img, -baseSize / 2, -baseSize / 2, baseSize, baseSize);
        ctx.restore();
      }

      // 본체 캐릭터
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(state.squashX, state.squashY);
      if (state.isDiving) ctx.rotate(0.28);
      if (st.hue !== 0) ctx.filter = `hue-rotate(${st.hue}deg)`;
      ctx.drawImage(img, -baseSize / 2, -baseSize / 2, baseSize, baseSize);
      ctx.restore();
    }

    // 펫 방울이 스프라이트
    const petImg = SPRITES['pet_droplet'];
    if (petImg && petImg.complete) {
      const px = sx - (state.mode === 'lobby' ? 88 : 58);
      const py = sy - 16 + Math.sin(state.time * 4) * 8;
      const pSize = state.mode === 'lobby' ? 68 : 44;
      ctx.drawImage(petImg, px - pSize / 2, py - pSize / 2, pSize, pSize);
    }

    // 파티클 & 팝업
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life * 1.6);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x - state.camX, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const pop of state.popups) {
      ctx.font = 'bold 18px Jua, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#1e1b4b'; ctx.fillText(pop.text, pop.x - state.camX + 2, pop.y + 2);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x - state.camX, pop.y);
    }

    ctx.restore();
  }

  function drawHill(speed, height, freq, wY, colTop, colBot) {
    const grad = ctx.createLinearGradient(0, wY - height, 0, wY);
    grad.addColorStop(0, colTop); grad.addColorStop(1, colBot);
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(-40, wY);
    for (let x = -40; x <= W + 40; x += 24) {
      const wx = x + state.camX * speed;
      const y = wY - height * 0.55 - Math.sin(wx * freq) * (height * 0.42);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 40, wY); ctx.closePath(); ctx.fill();
  }

  // 이벤트 바인딩
  el.playBtn.onclick = startRun;
  el.retryBtn.onclick = startRun;
  el.toLobbyBtn.onclick = () => {
    el.resultModal.hidden = true;
    el.lobbyOverlay.hidden = false;
    state.mode = 'lobby';
  };
  el.reviveYesBtn.onclick = () => {
    if (save.gems < 10) return;
    save.gems -= 10; persist(); refreshUI();
    state.revivedUsed = true;
    el.reviveModal.hidden = true;
    state.mode = 'playing';
    state.stone.y = waterY() - 120; state.stone.vy = -340; state.stone.vx = 480;
    state.hyperTimer = 2.0;
    addPopup(state.stone.x, state.stone.y - 40, '💎 부활 무적 질주!', '#c084fc');
  };
  el.reviveNoBtn.onclick = finishRun;

  canvas.addEventListener('pointerdown', onPressStart);
  window.addEventListener('pointerup', onPressEnd);
  window.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp') onPressStart(); });
  window.addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'ArrowUp') onPressEnd(); });

  el.muteBtn.onclick = () => {
    muted = !muted;
    el.muteBtn.textContent = muted ? '🔇' : '🔊';
    if (muted) bgmAudio.pause(); else ensureBgm();
  };
  el.stBtn0.onclick = () => { save.stageIdx = 0; persist(); refreshUI(); };
  el.stBtn1.onclick = () => { save.stageIdx = 1; persist(); refreshUI(); };

  el.upgPowerBtn.onclick = () => {
    const c = 20 + save.powerLv * 25;
    if (save.pearls >= c) { save.pearls -= c; save.powerLv++; persist(); refreshUI(); playTone(700, 0.1); }
  };
  el.upgSpinBtn.onclick = () => {
    const c = 20 + save.spinLv * 25;
    if (save.pearls >= c) { save.pearls -= c; save.spinLv++; persist(); refreshUI(); playTone(700, 0.1); }
  };
  el.upgPearlBtn.onclick = () => {
    const c = 30 + save.pearlLv * 30;
    if (save.pearls >= c) { save.pearls -= c; save.pearlLv++; persist(); refreshUI(); playTone(700, 0.1); }
  };

  // 화려한 뽑기 연출
  el.gachaBtn.onclick = () => {
    if (save.gems < 30) return;
    save.gems -= 30;
    const r = Math.random();
    let pool = STONES.filter(s => s.tier === 'RARE');
    if (r > 0.92) pool = STONES.filter(s => s.tier === 'LEGENDARY');
    else if (r > 0.75) pool = STONES.filter(s => s.tier === 'UNIQUE');
    else if (r > 0.45) pool = STONES.filter(s => s.tier === 'EPIC');
    const picked = pool[Math.floor(Math.random() * pool.length)];

    const isNew = !save.unlockedStones.includes(picked.id);
    if (isNew) { save.unlockedStones.push(picked.id); save.stoneLv[picked.id] = 1; }
    else save.stoneLv[picked.id] = (save.stoneLv[picked.id] || 1) + 1;
    save.selectedStone = picked.id;
    persist(); refreshUI();

    el.gachaTierBadge.textContent = `${picked.tier} ${isNew ? '· NEW!' : '· 레벨업!'}`;
    el.gachaRevealImg.src = `assets/chars/${picked.sprite}.png?v=20`;
    el.gachaRevealImg.style.filter = `hue-rotate(${picked.hue}deg)`;
    el.gachaRevealName.textContent = picked.name;
    el.gachaRevealDesc.textContent = picked.skillDesc;
    el.gachaModal.hidden = false;
    playTone(1046, 0.28, 'triangle', 0.18, 220);
  };
  el.closeGachaModalBtn.onclick = () => { el.gachaModal.hidden = true; };

  el.buyStarterPackBtn.onclick = () => {
    if (save.starterClaimed) return;
    save.starterClaimed = true; save.gems += 100; save.pearls += 300;
    persist(); refreshUI(); playTone(880, 0.25);
  };
  el.buyHyperBtn.onclick = () => {
    if (save.gems >= 15) { save.gems -= 15; save.hyperCount++; persist(); refreshUI(); }
  };
  el.buyMeteorBtn.onclick = () => {
    if (save.gems >= 20) { save.gems -= 20; save.meteorCount++; persist(); refreshUI(); }
  };

  el.skillHyperBtn.onclick = () => {
    if (save.hyperCount > 0 && state.mode === 'playing') {
      save.hyperCount--; state.hyperTimer = 3.5; persist(); refreshUI();
      addPopup(state.stone.x, state.stone.y - 50, '⚡ 하이퍼 질주!', '#38bdf8');
    }
  };
  el.skillMeteorBtn.onclick = () => {
    if (save.meteorCount > 0 && (state.mode === 'playing' || state.mode === 'bonus')) {
      save.meteorCount--; persist(); refreshUI();
      state.stars.forEach(s => { if (!s.taken && Math.abs(s.x - state.stone.x) < 420) { s.taken = true; state.runPearls += 2; state.pt += 60; } });
      spawnBurst(state.stone.x, state.stone.y, '#fb7185', 24);
      addPopup(state.stone.x, state.stone.y - 50, '🔥 스타 버스트!!', '#fb7185');
    }
  };

  // 도크 & 드로어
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
  el.closeDrawerBtn.onclick = () => {
    el.lobbyDrawer.hidden = true;
    document.querySelectorAll('.dock-btn').forEach(b => b.classList.remove('active'));
  };

  refreshUI();
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
