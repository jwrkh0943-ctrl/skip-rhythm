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

  // 화려한 2D 배경 + 초귀여운 모찌 요정 스프라이트 로드
  const BG = [new Image(), new Image()];
  BG[0].src = 'assets/bg_fantasy_day.png?v=23';
  BG[1].src = 'assets/bg_fantasy_night.png?v=23';

  const SPRITES = {};
  ['mochi_sky', 'mochi_sakura', 'mochi_star', 'mochi_galaxy', 'pet_droplet'].forEach(k => {
    const img = new Image();
    img.src = `assets/chars/${k}.png?v=23`;
    SPRITES[k] = img;
  });

  // 15종 초귀여운 모찌 요정 도감
  const STONES = [
    { id: 'sky_mochi', name: '하늘 모찌', tier: 'COMMON', sprite: 'mochi_sky', hue: 0, trail: '#38bdf8', skillDesc: '맑은 물결 밸런스형', powerBonus: 0, skillType: 'none' },
    { id: 'mint_mochi', name: '민트 모찌', tier: 'COMMON', sprite: 'mochi_sky', hue: -40, trail: '#2dd4bf', skillDesc: '출발 속도 +8%', powerBonus: 1, skillType: 'speed' },
    { id: 'cream_mochi', name: '슈크림 모찌', tier: 'COMMON', sprite: 'mochi_star', hue: 15, trail: '#fde047', skillDesc: '점프 호 높이 +6%', powerBonus: 1, skillType: 'jump' },
    { id: 'peach_mochi', name: '복숭아 모찌', tier: 'RARE', sprite: 'mochi_sakura', hue: 15, trail: '#fda4af', skillDesc: '진주 보너스 +20%', powerBonus: 2, skillType: 'pearl' },
    { id: 'berry_mochi', name: '블루베리 모찌', tier: 'RARE', sprite: 'mochi_galaxy', hue: -25, trail: '#818cf8', skillDesc: '스킵 반발력 +20%', powerBonus: 2, skillType: 'slam' },
    { id: 'strawberry_mochi', name: '딸기 모찌', tier: 'RARE', sprite: 'mochi_sakura', hue: -15, trail: '#fb7185', skillDesc: '콤보 점수 +15%', powerBonus: 2, skillType: 'combo' },
    { id: 'lemon_mochi', name: '레몬 별모찌', tier: 'RARE', sprite: 'mochi_star', hue: 0, trail: '#facc15', skillDesc: '별 자석 소형', powerBonus: 3, skillType: 'magnet' },
    { id: 'sakura_fairy', name: '벚꽃 리본 요정', tier: 'EPIC', sprite: 'mochi_sakura', hue: 0, trail: '#f472b6', skillDesc: '강력한 벚꽃 별 자석!', powerBonus: 4, skillType: 'magnet' },
    { id: 'amethyst_fairy', name: '자수정 요정', tier: 'EPIC', sprite: 'mochi_galaxy', hue: 25, trail: '#c084fc', skillDesc: '장애물 1회 방어 쉴드!', powerBonus: 4, skillType: 'shield' },
    { id: 'crystal_fairy', name: '수정 눈꽃 요정', tier: 'EPIC', sprite: 'mochi_sky', hue: 30, trail: '#60a5fa', skillDesc: '피버 충전 +25%', powerBonus: 4, skillType: 'fever' },
    { id: 'opal_fairy', name: '무지개 오팔 요정', tier: 'UNIQUE', sprite: 'mochi_sakura', hue: 160, trail: '#2dd4bf', skillDesc: '진주 +50% & 별 자석', powerBonus: 5, skillType: 'magnet_pearl' },
    { id: 'emerald_fairy', name: '에메랄드 요정', tier: 'UNIQUE', sprite: 'mochi_sky', hue: 100, trail: '#34d399', skillDesc: '진주 2배 축복!', powerBonus: 6, skillType: 'pearl2x' },
    { id: 'moon_fairy', name: '달빛 은하 요정', tier: 'LEGENDARY', sprite: 'mochi_galaxy', hue: 0, trail: '#e0f2fe', skillDesc: '쉴드 + 별 자석 + 점수 1.5배', powerBonus: 8, skillType: 'legend' },
    { id: 'aurora_fairy', name: '오로라 공주', tier: 'LEGENDARY', sprite: 'mochi_sakura', hue: 200, trail: '#a855f7', skillDesc: '무지개 질주 & 진주 2배!', powerBonus: 9, skillType: 'pearl2x' },
    { id: 'royal_star', name: '황금 왕관 별님', tier: 'LEGENDARY', sprite: 'mochi_star', hue: -10, trail: '#fbbf24', skillDesc: '피버 2배 & 황금 질주!', powerBonus: 10, skillType: 'legend_fire' }
  ];

  const PETS = [
    { id: 'droplet', name: '방울이', ico: '💧', cost: 0, desc: '진주 +10% 단짝' },
    { id: 'frog', name: '개굴이', ico: '🐸', cost: 120, desc: '장애물 1회 구출!' },
    { id: 'chick', name: '삐약이', ico: '🐥', cost: 250, desc: '주변 별 자동 흡수!' },
    { id: 'starlet', name: '별똥이', ico: '🌟', cost: 35, gem: true, desc: '피버 +30% 충전!' }
  ];

  const STAGES = [
    { name: '벚꽃 크리스탈 호수' },
    { name: '오로라 달빛 호수' }
  ];

  const DEFAULT_SAVE = {
    pearls: 120, gems: 50, bestDist: 0, bestPt: 0,
    powerLv: 1, spinLv: 1, pearlLv: 1,
    unlockedStones: ['sky_mochi'], stoneLv: { sky_mochi: 1 }, selectedStone: 'sky_mochi',
    unlockedPets: ['droplet'], selectedPet: 'droplet',
    stageIdx: 0, hyperCount: 1, meteorCount: 1, starterClaimed: false,
    ranks: [
      { name: '황금 왕관 별님', pt: 4850 },
      { name: '달빛 은하 요정', pt: 3200 },
      { name: '벚꽃 리본 요정', pt: 1850 }
    ]
  };
  let save = Object.assign({}, DEFAULT_SAVE, JSON.parse(localStorage.getItem('skipRhythm_v23') || '{}'));
  function persist() { localStorage.setItem('skipRhythm_v23', JSON.stringify(save)); }

  let muted = false;
  const bgmAudio = new Audio('assets/bgm_cheerful.mp3');
  bgmAudio.loop = true; bgmAudio.volume = 0.25;
  let audioCtx = null;
  const SCALE = [523, 587, 659, 698, 784, 880, 987, 1046];
  let scaleIdx = 0;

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

  const el = {
    pearlVal: document.getElementById('pearlVal'), gemVal: document.getElementById('gemVal'),
    bestVal: document.getElementById('bestVal'), stageTag: document.getElementById('stageTag'),
    feverBarFill: document.getElementById('feverBarFill'), feverBarTxt: document.getElementById('feverBarTxt'),
    muteBtn: document.getElementById('muteBtn'), ingameHud: document.getElementById('ingameHud'),
    ptVal: document.getElementById('ptVal'), distVal: document.getElementById('distVal'),
    comboBadge: document.getElementById('comboBadge'), skillHudPill: document.getElementById('skillHudPill'),
    countdownBanner: document.getElementById('countdownBanner'), oneBtnGuide: document.getElementById('oneBtnGuide'),
    skillHyperBtn: document.getElementById('skillHyperBtn'), skillMeteorBtn: document.getElementById('skillMeteorBtn'),
    skillHyperCnt: document.getElementById('skillHyperCnt'), skillMeteorCnt: document.getElementById('skillMeteorCnt'),
    lobbyOverlay: document.getElementById('lobbyOverlay'), lobbyDrawer: document.getElementById('lobbyDrawer'),
    drawerTitle: document.getElementById('drawerTitle'), closeDrawerBtn: document.getElementById('closeDrawerBtn'),
    lobbyCharName: document.getElementById('lobbyCharName'), lobbyCharLv: document.getElementById('lobbyCharLv'),
    lobbyPetBadge: document.getElementById('lobbyPetBadge'), lobbyCharSkill: document.getElementById('lobbyCharSkill'),
    prevCharBtn: document.getElementById('prevCharBtn'), nextCharBtn: document.getElementById('nextCharBtn'),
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
  const waterY = () => Math.round(H * 0.67);

  // 배경 반짝이·꽃잎 입자
  const ambientPetals = Array.from({ length: 24 }, () => ({
    x: Math.random() * 1400, y: Math.random() * 700,
    vx: -18 - Math.random() * 25, vy: 14 + Math.random() * 22,
    s: 4 + Math.random() * 5, phase: Math.random() * 6
  }));

  const state = {
    mode: 'lobby', time: 0, camX: 0, shake: 0, hitStop: 0, countdownTimer: 0, guideTimer: 0,
    dist: 0, pt: 0, combo: 0, maxCombo: 0, runPearls: 0, runGems: 0,
    fever: 0, feverActive: 0, bonusTimer: 0, nextBonusDist: 150,
    hyperTimer: 0, shieldReady: false, petSavedUsed: false, revivedUsed: false,
    pendingSkip: null, squashX: 1, squashY: 1,
    stone: { x: 140, y: 200, vx: 0, vy: 0, pitch: 0 },
    trailPts: [], stars: [], obstacles: [], lilypads: [], particles: [], bubbles: [], popups: [], ripples: [],
    lastSpawnX: 320
  };

  function refreshUI() {
    const st = curStone();
    el.pearlVal.textContent = save.pearls;
    el.gemVal.textContent = save.gems;
    el.bestVal.textContent = `${Math.floor(save.bestDist)}m`;
    el.stageTag.textContent = STAGES[save.stageIdx].name;
    el.lobbyCharName.textContent = st.name;
    el.lobbyCharLv.textContent = `Lv.${save.stoneLv[st.id] || 1}`;
    el.lobbyPetBadge.textContent = `${curPet().ico} ${curPet().name}`;
    el.lobbyCharSkill.textContent = st.skillDesc;
    el.skillHyperCnt.textContent = `x${save.hyperCount}`;
    el.skillMeteorCnt.textContent = `x${save.meteorCount}`;
    el.stBtn0.classList.toggle('active', save.stageIdx === 0);
    el.stBtn1.classList.toggle('active', save.stageIdx === 1);

    const pCost = 20 + save.powerLv * 25, sCost = 20 + save.spinLv * 25, gCost = 30 + save.pearlLv * 30;
    el.powerCostTxt.textContent = `Lv.${save.powerLv}`;
    el.spinCostTxt.textContent = `Lv.${save.spinLv}`;
    el.pearlCostTxt.textContent = `Lv.${save.pearlLv}`;
    el.upgPowerBtn.textContent = `🫧 ${pCost}`; el.upgPowerBtn.disabled = save.pearls < pCost;
    el.upgSpinBtn.textContent = `🫧 ${sCost}`; el.upgSpinBtn.disabled = save.pearls < sCost;
    el.upgPearlBtn.textContent = `🫧 ${gCost}`; el.upgPearlBtn.disabled = save.pearls < gCost;
    el.gachaBtn.disabled = save.gems < 30;
    el.buyHyperBtn.disabled = save.gems < 15;
    el.buyMeteorBtn.disabled = save.gems < 20;
    if (save.starterClaimed) { el.buyStarterPackBtn.textContent = '수령 완료 ✓'; el.buyStarterPackBtn.disabled = true; }

    renderStones(); renderPets(); renderRanks();
  }

  function renderStones() {
    el.stoneList.innerHTML = '';
    STONES.forEach(st => {
      const unlocked = save.unlockedStones.includes(st.id), selected = save.selectedStone === st.id;
      const card = document.createElement('div');
      card.className = `char-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}`;
      card.innerHTML = `
        <span class="tier">${st.tier}</span>
        <img src="assets/chars/${st.sprite}.png?v=23" style="filter:hue-rotate(${st.hue}deg)" alt="${st.name}">
        <div class="cname">${st.name} ${unlocked ? `Lv.${save.stoneLv[st.id]||1}` : '🔒'}</div>
        <div class="cskill">${st.skillDesc}</div>
      `;
      card.onclick = () => { if (!unlocked) return; save.selectedStone = st.id; persist(); refreshUI(); playTone(660, 0.08, 'triangle'); };
      el.stoneList.appendChild(card);
    });
  }

  function renderPets() {
    el.petList.innerHTML = '';
    PETS.forEach(p => {
      const unlocked = save.unlockedPets.includes(p.id), selected = save.selectedPet === p.id;
      const card = document.createElement('div');
      card.className = `char-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}`;
      card.innerHTML = `
        <span class="tier">${unlocked ? '보유중' : (p.gem ? `💎 ${p.cost}` : `🫧 ${p.cost}`)}</span>
        <div style="font-size:34px;line-height:54px">${p.ico}</div>
        <div class="cname">${p.name}</div>
        <div class="cskill">${p.desc}</div>
      `;
      card.onclick = () => {
        if (unlocked) { save.selectedPet = p.id; persist(); refreshUI(); playTone(720, 0.08); }
        else if (p.gem && save.gems >= p.cost) { save.gems -= p.cost; save.unlockedPets.push(p.id); save.selectedPet = p.id; persist(); refreshUI(); playTone(880, 0.18); }
        else if (!p.gem && save.pearls >= p.cost) { save.pearls -= p.cost; save.unlockedPets.push(p.id); save.selectedPet = p.id; persist(); refreshUI(); playTone(880, 0.18); }
      };
      el.petList.appendChild(card);
    });
  }

  function renderRanks() {
    const list = [...save.ranks, { name: `나 (${curStone().name})`, pt: save.bestPt }].sort((a, b) => b.pt - a.pt).slice(0, 6);
    el.rankList.innerHTML = list.map((r, i) => `<div class="rank-row"><span>${i + 1}위 · ${r.name}</span><b>${r.pt} PT</b></div>`).join('');
  }

  function startRun() {
    ensureBgm();
    el.lobbyOverlay.hidden = true; el.lobbyDrawer.hidden = true;
    el.resultModal.hidden = true; el.reviveModal.hidden = true;
    el.ingameHud.hidden = false; el.oneBtnGuide.hidden = false;

    const st = curStone();
    el.skillHudPill.textContent = `✨ ${st.name}: ${st.skillDesc}`;
    state.mode = 'countdown'; state.countdownTimer = 1.0; state.guideTimer = 5.0;
    state.dist = 0; state.pt = 0; state.combo = 0; state.maxCombo = 0;
    state.runPearls = 0; state.runGems = 0;
    state.fever = 0; state.feverActive = 0; state.bonusTimer = 0; state.nextBonusDist = 150;
    state.hyperTimer = 0;
    state.shieldReady = ['shield', 'legend', 'legend_fire'].includes(st.skillType);
    state.petSavedUsed = false; state.revivedUsed = false;
    state.pendingSkip = null; state.camX = 0; state.lastSpawnX = 320;
    state.trailPts = []; state.stars = []; state.obstacles = []; state.lilypads = [];
    state.particles = []; state.bubbles = []; state.popups = []; state.ripples = [];
    state.stone = { x: 140, y: waterY() - 90, vx: 0, vy: 0, pitch: 0 };

    el.countdownBanner.hidden = false; el.countdownBanner.textContent = 'READY!';
    playTone(523, 0.12, 'triangle');
  }

  function launchNow() {
    state.mode = 'playing';
    el.countdownBanner.textContent = 'SKIP!!';
    setTimeout(() => { el.countdownBanner.hidden = true; }, 400);
    const st = curStone(), lv = save.stoneLv[st.id] || 1;
    const baseVx = 460 + save.powerLv * 22 + st.powerBonus * 14 + (lv - 1) * 10;
    state.stone.vx = st.skillType === 'speed' ? baseVx * 1.08 : baseVx;
    state.stone.vy = -280;
    spawnBurst(state.stone.x, state.stone.y, st.trail, 16);
    playTone(880, 0.2, 'sawtooth', 0.16, 220);
  }

  function predictLanding() {
    const s = state.stone, wY = waterY();
    if (s.y >= wY) return null;
    const g = state.mode === 'bonus' ? 520 : 960;
    const disc = s.vy * s.vy + 2 * g * (wY - s.y);
    if (disc < 0) return null;
    const t = (-s.vy + Math.sqrt(disc)) / g;
    return { t, x: s.x + s.vx * t };
  }

  function onOneButtonTap() {
    ensureBgm();
    if (state.mode !== 'playing' && state.mode !== 'bonus') return;
    const land = predictLanding();
    if (!land) return;
    const perfectWin = 0.22 + Math.min(0.08, (save.spinLv - 1) * 0.015);
    const goodWin = 0.42 + Math.min(0.1, (save.spinLv - 1) * 0.015);
    if (land.t <= perfectWin) {
      state.pendingSkip = 'perfect'; el.oneBtnGuide.hidden = true;
      if (land.t <= 0.08) { executeSkipBounce('perfect'); state.pendingSkip = null; }
    } else if (land.t <= goodWin) {
      state.pendingSkip = 'good'; el.oneBtnGuide.hidden = true;
    } else {
      addPopup(state.stone.x, state.stone.y - 38, '조금만 더 기다렸다가!', '#fff');
    }
  }

  function executeSkipBounce(quality) {
    const st = curStone(), wY = waterY();
    state.stone.y = wY;
    if (quality === 'perfect' || quality === 'good') {
      state.combo++; state.maxCombo = Math.max(state.maxCombo, state.combo);
      const isPerf = quality === 'perfect';
      state.stone.vx = Math.min(920, state.stone.vx * (isPerf ? 1.12 : 1.04) + (isPerf ? 65 : 25));
      state.stone.vy = isPerf ? (state.combo % 3 === 0 ? -420 : -320) : -270;
      state.stone.pitch = -0.22; state.squashX = 1.35; state.squashY = 0.65;
      if (isPerf) { state.shake = 7; state.hitStop = 0.025; }

      const fGain = (st.skillType === 'fever' || st.skillType === 'legend_fire') ? 26 : (isPerf ? 18 : 10);
      state.fever = Math.min(100, state.fever + fGain);
      if (state.fever >= 100 && state.feverActive <= 0) {
        state.fever = 0; state.feverActive = 5.0; addPopup(state.stone.x, wY - 80, '🔥 SUPER FEVER!!', '#fb7185');
      }
      state.pt += (isPerf ? 80 : 40) * state.combo;
      state.runPearls += (isPerf ? 2 : 1) * (st.skillType === 'pearl2x' ? 2 : 1);
      spawnFanSplash(state.stone.x, wY, isPerf ? '#fde047' : '#7dd3fc', isPerf ? 16 : 10);
      addPopup(state.stone.x, wY - 45, isPerf ? `✨ PERFECT! x${state.combo}` : `👍 GOOD! x${state.combo}`, isPerf ? '#fde047' : '#7dd3fc');
      playTone(isPerf ? 720 + Math.min(360, state.combo * 25) : 540, 0.12, 'triangle', 0.15, 160);
    } else {
      state.combo = 0; state.stone.vx *= 0.82; state.stone.vy = -210; state.stone.pitch = -0.1;
      state.squashX = 1.18; state.squashY = 0.82; spawnFanSplash(state.stone.x, wY, '#bae6fd', 6);
      playTone(340, 0.08, 'sine', 0.1, -60);
    }
    state.ripples.push({ x: state.stone.x, r: 10, life: 0.65 });
  }

  function spawnFanSplash(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * (0.25 + Math.random() * 0.55), sp = 90 + Math.random() * 190;
      state.particles.push({ x, y, vx: Math.cos(angle) * sp - 40, vy: Math.sin(angle) * sp, color, r: 3 + Math.random() * 3.5, life: 0.5 });
    }
  }
  function addPopup(x, y, text, color = '#fff') { state.popups.push({ x, y, text, color, life: 0.75 }); }
  function spawnBurst(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 220;
      state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, color, r: 3 + Math.random() * 4, life: 0.55 });
    }
  }

  function spawnAhead() {
    const targetX = state.camX + W + 450;
    while (state.lastSpawnX < targetX) {
      const gx = state.lastSpawnX + 180 + Math.random() * 140;
      const arcH = state.mode === 'bonus' ? 160 : (75 + Math.random() * 110);
      for (let i = 0; i < 4; i++) {
        const sx = gx + i * 44, sy = waterY() - arcH - Math.sin((i / 3) * Math.PI) * 55;
        state.stars.push({ x: sx, y: sy, big: i === 2 && Math.random() < 0.4, gem: state.mode === 'bonus' && i === 3 && Math.random() < 0.25, taken: false });
      }
      if (state.mode === 'playing') {
        if (Math.random() < 0.34) state.lilypads.push({ x: gx + 90, hit: false });
        else if (Math.random() < 0.42 && state.dist > 15) state.obstacles.push({ x: gx + 95, r: 24, kind: Math.random() < 0.5 ? '🪵' : '🪨', hit: false });
      }
      state.lastSpawnX = gx + 120;
    }
  }

  function update(dt) {
    state.time += dt;
    for (const p of ambientPetals) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < -20) p.x = W + 40;
      if (p.y > H + 20) { p.y = -20; p.x = Math.random() * (W + 200); }
    }
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 28);
    if (state.hitStop > 0) { state.hitStop -= dt; return; }
    state.squashX += (1 - state.squashX) * Math.min(1, dt * 14);
    state.squashY += (1 - state.squashY) * Math.min(1, dt * 14);

    if (state.mode === 'lobby') { state.camX += 42 * dt; return; }
    if (state.mode === 'countdown') {
      state.countdownTimer -= dt;
      if (state.countdownTimer <= 0.35) el.countdownBanner.textContent = 'GO!';
      if (state.countdownTimer <= 0) launchNow();
      return;
    }
    if (state.mode === 'sinking') {
      state.stone.y += 120 * dt; state.stone.vx *= 0.93; state.stone.x += state.stone.vx * dt; state.stone.pitch += dt * 1.6;
      if (Math.random() < 0.35) state.bubbles.push({ x: state.stone.x + (Math.random() - 0.5) * 20, y: state.stone.y, r: 3 + Math.random() * 4, life: 0.9 });
      state.bubbles = state.bubbles.filter(b => { b.y -= 75 * dt; b.life -= dt; return b.life > 0; });
      if (state.stone.y > waterY() + 95) {
        if (!state.revivedUsed && save.gems >= 10) { state.mode = 'gameover'; el.reviveModal.hidden = false; }
        else finishRun();
      }
      return;
    }
    if (state.mode !== 'playing' && state.mode !== 'bonus') return;

    if (state.guideTimer > 0) { state.guideTimer -= dt; if (state.guideTimer <= 0) el.oneBtnGuide.hidden = true; }
    if (state.hyperTimer > 0) state.hyperTimer -= dt;
    if (state.feverActive > 0) { state.feverActive -= dt; if (state.feverActive <= 0) el.feverBarTxt.textContent = 'FEVER 0%'; }
    if (state.mode === 'bonus') { state.bonusTimer -= dt; if (state.bonusTimer <= 0) { state.mode = 'playing'; addPopup(state.stone.x, state.stone.y - 50, '🌊 호수 복귀!', '#38bdf8'); } }

    const st = curStone(), grav = state.mode === 'bonus' ? 520 : 960;
    state.stone.vy += grav * dt; state.stone.pitch *= Math.pow(0.08, dt);
    const speedMult = (state.hyperTimer > 0 || state.feverActive > 0) ? 1.45 : 1.0;
    state.stone.x += state.stone.vx * speedMult * dt;
    state.stone.y += state.stone.vy * dt;
    state.trailPts.push({ x: state.stone.x, y: state.stone.y });
    if (state.trailPts.length > 18) state.trailPts.shift();

    if (state.hyperTimer <= 0 && state.feverActive <= 0 && state.mode === 'playing') {
      state.stone.vx = Math.max(145, state.stone.vx - 18 * dt);
    }
    state.camX = state.stone.x - Math.min(180, W * 0.24);
    const newDist = Math.floor((state.stone.x - 140) / 22);
    if (newDist > state.dist) { state.pt += (newDist - state.dist) * 6; state.dist = newDist; }

    if (state.mode === 'playing' && state.dist >= state.nextBonusDist) {
      state.nextBonusDist += 150; state.mode = 'bonus'; state.bonusTimer = 5.0; state.stone.vy = -500;
      addPopup(state.stone.x, state.stone.y - 60, '🌈 하늘 보너스 타임!!', '#fde047');
      spawnBurst(state.stone.x, state.stone.y, '#facc15', 24);
      playTone(1046, 0.3, 'triangle', 0.18, 200);
    }

    const wY = waterY();
    if (state.stone.y >= wY) {
      if (state.stone.vx < 165 && !state.pendingSkip && state.hyperTimer <= 0 && state.feverActive <= 0) {
        state.mode = 'sinking'; spawnFanSplash(state.stone.x, wY, '#bae6fd', 18);
        addPopup(state.stone.x, wY - 30, '💦 꼬르륵... 풍덩!', '#93c5fd');
        playTone(220, 0.25, 'sine', 0.18, -120);
        return;
      }
      const q = state.pendingSkip || ((state.hyperTimer > 0 || state.feverActive > 0) ? 'perfect' : 'miss');
      state.pendingSkip = null;
      executeSkipBounce(q);
    }

    spawnAhead();
    const hasMagnet = ['magnet', 'magnet_pearl', 'legend', 'legend_fire'].includes(st.skillType) || save.selectedPet === 'chick' || state.hyperTimer > 0;
    for (const s of state.stars) {
      if (s.taken) continue;
      const dx = state.stone.x - s.x, dy = state.stone.y - s.y, distSq = dx * dx + dy * dy;
      if (hasMagnet && distSq < 260 * 260) { s.x += dx * 9 * dt; s.y += dy * 9 * dt; }
      if (distSq < 46 * 46) {
        s.taken = true; state.runPearls += (s.big ? 3 : 1) * (st.skillType === 'pearl2x' ? 2 : 1);
        if (s.gem) { state.runGems += 1; addPopup(s.x, s.y - 20, '💎 +1', '#c084fc'); }
        state.pt += s.big ? 120 : 40; spawnBurst(s.x, s.y, '#fde047', 6);
        playTone(SCALE[scaleIdx % SCALE.length], 0.08, 'triangle', 0.11); scaleIdx++;
      }
    }
    for (const lp of state.lilypads) {
      if (!lp.hit && Math.abs(state.stone.x - lp.x) < 42 && state.stone.y > wY - 36) {
        lp.hit = true; state.stone.vy = -480; state.stone.vx = Math.min(920, state.stone.vx + 95);
        addPopup(lp.x, wY - 50, '🪷 연꽃 점프!', '#4ade80'); playTone(740, 0.14, 'triangle', 0.15, 160);
      }
    }
    for (const ob of state.obstacles) {
      if (ob.hit) continue;
      if (Math.abs(state.stone.x - ob.x) < 38 && Math.abs(state.stone.y - (wY - 12)) < 38) {
        ob.hit = true;
        if (state.hyperTimer > 0 || state.feverActive > 0) {
          spawnBurst(ob.x, wY - 14, '#fb923c', 16); addPopup(ob.x, wY - 45, '💥 격파! +150', '#fb923c'); state.pt += 150; state.shake = 6;
        } else if (state.shieldReady) {
          state.shieldReady = false; addPopup(ob.x, wY - 45, '🛡️ 쉴드 방어!', '#c084fc'); state.shake = 6;
        } else if (save.selectedPet === 'frog' && !state.petSavedUsed) {
          state.petSavedUsed = true; state.stone.vy = -420; addPopup(ob.x, wY - 50, '🐸 개굴이 구출!', '#4ade80');
        } else {
          state.stone.vx *= 0.55; state.combo = 0; state.shake = 12; addPopup(ob.x, wY - 45, '💢 쿵! 감속', '#f87171');
          playTone(150, 0.2, 'sawtooth', 0.16, -60);
        }
      }
    }
    state.particles = state.particles.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt; return p.life > 0; });
    state.popups = state.popups.filter(p => { p.y -= 42 * dt; p.life -= dt; return p.life > 0; });
    state.ripples = state.ripples.filter(r => { r.r += 90 * dt; r.life -= dt; return r.life > 0; });

    el.ptVal.textContent = `${Math.floor(state.pt)} PT`; el.distVal.textContent = `${state.dist}m`;
    el.comboBadge.hidden = state.combo < 2; el.comboBadge.textContent = `${state.combo} COMBO!`;
    const fPct = state.feverActive > 0 ? Math.round((state.feverActive / 5) * 100) : Math.round(state.fever);
    el.feverBarFill.style.width = `${fPct}%`; el.feverBarTxt.textContent = state.feverActive > 0 ? '🔥 FEVER!!' : `FEVER ${fPct}%`;
  }

  function finishRun() {
    state.mode = 'gameover'; el.reviveModal.hidden = true; el.ingameHud.hidden = true; el.oneBtnGuide.hidden = true;
    const finalPt = Math.floor(state.pt), isNew = finalPt > save.bestPt;
    if (finalPt > save.bestPt) save.bestPt = finalPt;
    if (state.dist > save.bestDist) save.bestDist = state.dist;
    const bonusGems = state.runGems + (state.dist >= 100 ? 3 : (state.dist >= 40 ? 1 : 0));
    const bonusPearls = Math.floor(state.runPearls * (1 + save.pearlLv * 0.15));
    save.pearls += bonusPearls; save.gems += bonusGems; persist(); refreshUI();
    el.resBadge.textContent = isNew ? '🎉 NEW RECORD!' : '🌊 RUN COMPLETE!';
    el.resPt.textContent = `${finalPt} PT`; el.resSub.textContent = `${state.dist}m · 최대 ${state.maxCombo}콤보`;
    el.resPearls.textContent = bonusPearls; el.resGems.textContent = bonusGems; el.resultModal.hidden = false;
  }

  function draw() {
    ctx.save();
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    const wY = waterY();

    // 1. 화려한 2D 판타지 일러스트 배경 (미러링 심리스 패럴랙스!)
    const bgImg = BG[save.stageIdx];
    if (bgImg && bgImg.complete) {
      const tileW = Math.max(W, H * (bgImg.width / bgImg.height));
      const tileH = H;
      const offset = ((state.camX * 0.22) % (tileW * 2) + tileW * 2) % (tileW * 2);
      for (let i = -1; i <= 2; i++) {
        const x = i * tileW - offset;
        ctx.save();
        if (Math.abs(i) % 2 === 1) {
          ctx.translate(x + tileW, 0); ctx.scale(-1, 1);
          ctx.drawImage(bgImg, 0, 0, tileW, tileH);
        } else {
          ctx.drawImage(bgImg, x, 0, tileW, tileH);
        }
        ctx.restore();
      }
    }

    // 2. 흩날리는 벚꽃잎 / 마법 보케 파티클
    for (const p of ambientPetals) {
      ctx.save();
      ctx.translate(p.x % W, p.y);
      ctx.rotate(state.time * 1.5 + p.phase);
      ctx.fillStyle = save.stageIdx === 0 ? 'rgba(255, 209, 226, 0.88)' : 'rgba(253, 224, 71, 0.78)';
      ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 3. 파문 & 타겟 링 & 기포
    for (const r of state.ripples) {
      ctx.strokeStyle = `rgba(255,255,255,${r.life})`; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(r.x - state.camX, wY + 4, r.r, r.r * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (state.mode === 'playing' || state.mode === 'bonus') {
      const land = predictLanding();
      if (land && land.t < 0.75) {
        const lx = land.x - state.camX, shrink = Math.max(12, land.t * 95), inPerf = land.t <= 0.22;
        ctx.strokeStyle = inPerf ? '#fde047' : 'rgba(255,255,255,0.9)';
        ctx.lineWidth = inPerf ? 4.5 : 3;
        ctx.beginPath(); ctx.ellipse(lx, wY + 4, shrink, shrink * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = inPerf ? 'rgba(250, 204, 21, 0.45)' : 'rgba(56, 189, 248, 0.25)';
        ctx.beginPath(); ctx.ellipse(lx, wY + 4, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (const b of state.bubbles) {
      ctx.fillStyle = `rgba(224, 242, 254, ${b.life})`;
      ctx.beginPath(); ctx.arc(b.x - state.camX, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    }

    // 4. 연꽃·장애물·별
    for (const lp of state.lilypads) {
      ctx.fillStyle = '#22c55e'; ctx.strokeStyle = '#14532d'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(lp.x - state.camX, wY + 2, 34, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    for (const ob of state.obstacles) {
      ctx.font = '40px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ob.kind, ob.x - state.camX, wY - 8);
    }
    for (const s of state.stars) {
      if (s.taken) continue;
      ctx.font = s.gem ? '28px sans-serif' : (s.big ? '32px sans-serif' : '24px sans-serif');
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(s.gem ? '💎' : (s.big ? '🌟' : '⭐'), s.x - state.camX, s.y);
    }

    const st = curStone();
    if (state.mode === 'playing' || state.mode === 'bonus') {
      for (let i = 1; i < state.trailPts.length; i++) {
        const p0 = state.trailPts[i - 1], p1 = state.trailPts[i];
        ctx.strokeStyle = st.trail; ctx.globalAlpha = (i / state.trailPts.length) * 0.6;
        ctx.lineWidth = (i / state.trailPts.length) * 16; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p0.x - state.camX, p0.y); ctx.lineTo(p1.x - state.camX, p1.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // 5. 초귀여운 모찌 요정 & 무대 글로우 & 수면 반사
    const img = SPRITES[st.sprite];
    const sx = state.mode === 'lobby' ? W * 0.5 : state.stone.x - state.camX;
    const sy = state.mode === 'lobby' ? wY - 88 + Math.sin(state.time * 2.5) * 9 : state.stone.y;
    const baseSize = state.mode === 'lobby' ? 195 : (state.hyperTimer > 0 || state.feverActive > 0 ? 116 : 96);

    // 캐릭터 뒤 은은한 후광
    const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, baseSize * 0.75);
    glow.addColorStop(0, 'rgba(255,255,255,0.45)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, baseSize * 0.75, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath(); ctx.ellipse(sx, wY + 5, baseSize * 0.28, 8, 0, 0, Math.PI * 2); ctx.fill();

    if (img && img.complete) {
      if (sy < wY && wY - sy < 180) {
        ctx.save(); ctx.globalAlpha = 0.25; ctx.translate(sx, wY + (wY - sy) * 0.42 + 12);
        ctx.scale(state.squashX, -0.42 * state.squashY);
        if (st.hue !== 0) ctx.filter = `hue-rotate(${st.hue}deg)`;
        ctx.drawImage(img, -baseSize / 2, -baseSize / 2, baseSize, baseSize); ctx.restore();
      }
      ctx.save(); ctx.translate(sx, sy); ctx.scale(state.squashX, state.squashY);
      ctx.rotate(state.stone.pitch);
      if (st.hue !== 0) ctx.filter = `hue-rotate(${st.hue}deg)`;
      ctx.drawImage(img, -baseSize / 2, -baseSize / 2, baseSize, baseSize); ctx.restore();
    }

    const petImg = SPRITES['pet_droplet'];
    if (petImg && petImg.complete) {
      const px = sx - (state.mode === 'lobby' ? 96 : 60), py = sy - 16 + Math.sin(state.time * 4) * 8;
      const pSize = state.mode === 'lobby' ? 68 : 44;
      ctx.drawImage(petImg, px - pSize / 2, py - pSize / 2, pSize, pSize);
    }

    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life * 1.6); ctx.fillStyle = p.color;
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

  // 이벤트
  el.playBtn.onclick = startRun; el.retryBtn.onclick = startRun;
  el.toLobbyBtn.onclick = () => { el.resultModal.hidden = true; el.lobbyOverlay.hidden = false; state.mode = 'lobby'; };
  el.reviveYesBtn.onclick = () => {
    if (save.gems < 10) return;
    save.gems -= 10; persist(); refreshUI(); state.revivedUsed = true; el.reviveModal.hidden = true;
    state.mode = 'playing'; state.stone.y = waterY() - 120; state.stone.vy = -340; state.stone.vx = 480; state.hyperTimer = 2.0;
    addPopup(state.stone.x, state.stone.y - 40, '💎 부활 무적 질주!', '#c084fc');
  };
  el.reviveNoBtn.onclick = finishRun;

  canvas.addEventListener('pointerdown', onOneButtonTap);
  window.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') onOneButtonTap(); });

  el.muteBtn.onclick = () => { muted = !muted; el.muteBtn.textContent = muted ? '🔇' : '🔊'; if (muted) bgmAudio.pause(); else ensureBgm(); };
  el.stBtn0.onclick = () => { save.stageIdx = 0; persist(); refreshUI(); };
  el.stBtn1.onclick = () => { save.stageIdx = 1; persist(); refreshUI(); };

  // 로비 중앙 좌우 화살표로 보유 캐릭터 즉시 교체
  function cycleChar(dir) {
    const idx = save.unlockedStones.indexOf(save.selectedStone);
    const nextIdx = (idx + dir + save.unlockedStones.length) % save.unlockedStones.length;
    save.selectedStone = save.unlockedStones[nextIdx];
    persist(); refreshUI(); playTone(660, 0.08, 'triangle');
  }
  el.prevCharBtn.onclick = () => cycleChar(-1);
  el.nextCharBtn.onclick = () => cycleChar(1);

  el.upgPowerBtn.onclick = () => { const c = 20 + save.powerLv * 25; if (save.pearls >= c) { save.pearls -= c; save.powerLv++; persist(); refreshUI(); playTone(700, 0.1); } };
  el.upgSpinBtn.onclick = () => { const c = 20 + save.spinLv * 25; if (save.pearls >= c) { save.pearls -= c; save.spinLv++; persist(); refreshUI(); playTone(700, 0.1); } };
  el.upgPearlBtn.onclick = () => { const c = 30 + save.pearlLv * 30; if (save.pearls >= c) { save.pearls -= c; save.pearlLv++; persist(); refreshUI(); playTone(700, 0.1); } };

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
    save.selectedStone = picked.id; persist(); refreshUI();

    el.gachaTierBadge.textContent = `${picked.tier} ${isNew ? '· NEW!' : '· 레벨업!'}`;
    el.gachaRevealImg.src = `assets/chars/${picked.sprite}.png?v=23`;
    el.gachaRevealImg.style.filter = `hue-rotate(${picked.hue}deg)`;
    el.gachaRevealName.textContent = picked.name;
    el.gachaRevealDesc.textContent = picked.skillDesc;
    el.gachaModal.hidden = false;
    playTone(1046, 0.28, 'triangle', 0.18, 220);
  };
  el.closeGachaModalBtn.onclick = () => { el.gachaModal.hidden = true; };

  el.buyStarterPackBtn.onclick = () => { if (save.starterClaimed) return; save.starterClaimed = true; save.gems += 100; save.pearls += 300; persist(); refreshUI(); playTone(880, 0.25); };
  el.buyHyperBtn.onclick = () => { if (save.gems >= 15) { save.gems -= 15; save.hyperCount++; persist(); refreshUI(); } };
  el.buyMeteorBtn.onclick = () => { if (save.gems >= 20) { save.gems -= 20; save.meteorCount++; persist(); refreshUI(); } };

  el.skillHyperBtn.onclick = () => { if (save.hyperCount > 0 && state.mode === 'playing') { save.hyperCount--; state.hyperTimer = 3.5; persist(); refreshUI(); addPopup(state.stone.x, state.stone.y - 50, '⚡ 하이퍼 질주!', '#38bdf8'); } };
  el.skillMeteorBtn.onclick = () => {
    if (save.meteorCount > 0 && (state.mode === 'playing' || state.mode === 'bonus')) {
      save.meteorCount--; persist(); refreshUI();
      state.stars.forEach(s => { if (!s.taken && Math.abs(s.x - state.stone.x) < 420) { s.taken = true; state.runPearls += 2; state.pt += 60; } });
      spawnBurst(state.stone.x, state.stone.y, '#fb7185', 24); addPopup(state.stone.x, state.stone.y - 50, '🔥 스타 버스트!!', '#fb7185');
    }
  };

  document.querySelectorAll('.rail-btn').forEach(btn => {
    btn.onclick = () => {
      const tab = btn.dataset.tab, wasActive = btn.classList.contains('active') && !el.lobbyDrawer.hidden;
      document.querySelectorAll('.rail-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      if (wasActive) el.lobbyDrawer.hidden = true;
      else {
        btn.classList.add('active');
        document.getElementById(`tab-${tab}`).classList.add('active');
        el.drawerTitle.textContent = btn.dataset.title || '';
        el.lobbyDrawer.hidden = false;
      }
    };
  });
  el.closeDrawerBtn.onclick = () => { el.lobbyDrawer.hidden = true; document.querySelectorAll('.rail-btn').forEach(b => b.classList.remove('active')); };

  refreshUI();
  let last = performance.now();
  function loop(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; update(dt); draw(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
})();
