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

  const SPRITES = {};
  ['stone_river', 'stone_magma', 'stone_amethyst', 'stone_gold'].forEach(k => {
    const img = new Image();
    img.src = `assets/chars/${k}.png?v=24`;
    SPRITES[k] = img;
  });

  // 진짜 물수제비 돌멩이 12종 (각성 등급 포함)
  const STONES = [
    { id: 'river_pebble', name: '강돌이', tier: 'COMMON', sprite: 'stone_river', hue: 0, trail: '#38bdf8', skillDesc: '맑은 강물 밸런스형', powerBonus: 0, skillType: 'none' },
    { id: 'jade_pebble', name: '비취 조약돌', tier: 'COMMON', sprite: 'stone_river', hue: -45, trail: '#2dd4bf', skillDesc: '출발 속도 +10%', powerBonus: 1, skillType: 'speed' },
    { id: 'coral_pebble', name: '산호 조약돌', tier: 'RARE', sprite: 'stone_river', hue: 155, trail: '#fb7185', skillDesc: '진주 보너스 +25%', powerBonus: 2, skillType: 'pearl' },
    { id: 'obsidian_pebble', name: '흑요석 닌자돌', tier: 'RARE', sprite: 'stone_magma', hue: 190, trail: '#818cf8', skillDesc: '스킵 반발력 +20%', powerBonus: 2, skillType: 'slam' },
    { id: 'magma_pebble', name: '용암 화산돌', tier: 'EPIC', sprite: 'stone_magma', hue: 0, trail: '#fb923c', skillDesc: '피버 충전 +30% & 불꽃 궤적', powerBonus: 4, skillType: 'fever' },
    { id: 'emerald_gem', name: '에메랄드 원석', tier: 'EPIC', sprite: 'stone_amethyst', hue: -115, trail: '#34d399', skillDesc: '별 자석 & 진주 +40%', powerBonus: 4, skillType: 'magnet' },
    { id: 'amethyst_gem', name: '자수정 공주돌', tier: 'EPIC', sprite: 'stone_amethyst', hue: 0, trail: '#c084fc', skillDesc: '별 자석 & 콤보 점수 +20%', powerBonus: 5, skillType: 'magnet' },
    { id: 'sapphire_gem', name: '사파이어 심해돌', tier: 'UNIQUE', sprite: 'stone_amethyst', hue: -60, trail: '#60a5fa', skillDesc: '물수제비 감속 30% 완화', powerBonus: 6, skillType: 'glide' },
    { id: 'ruby_king', name: '루비 불꽃돌', tier: 'UNIQUE', sprite: 'stone_gold', hue: -35, trail: '#f43f5e', skillDesc: '진주 2배 축복!', powerBonus: 7, skillType: 'pearl2x' },
    { id: 'gold_king', name: '황금 다이아킹', tier: 'LEGENDARY', sprite: 'stone_gold', hue: 0, trail: '#facc15', skillDesc: '별 자석 + 진주 2배 + 피버 질주!', powerBonus: 10, skillType: 'legend' }
  ];

  const STAGES = [
    { name: '에메랄드 강', skyTop: '#38bdf8', skyBot: '#bae6fd', mtn1: '#7dd3fc', mtn2: '#0284c7', waterTop: '#0ea5e9', waterBot: '#0369a1' },
    { name: '노을빛 바다', skyTop: '#7c3aed', skyBot: '#fda4af', mtn1: '#c084fc', mtn2: '#9f1239', waterTop: '#e11d48', waterBot: '#4c0519' },
    { name: '별빛 호수', skyTop: '#0f172a', skyBot: '#312e81', mtn1: '#4338ca', mtn2: '#1e1b4b', waterTop: '#1d4ed8', waterBot: '#0f172a' }
  ];

  const PASS_GOALS = [
    { dist: 50, reward: '🫧 150 진주', pearls: 150, gems: 0 },
    { dist: 120, reward: '💎 50 다이아', pearls: 0, gems: 50 },
    { dist: 250, reward: '💎 120 다이아', pearls: 0, gems: 120 },
    { dist: 450, reward: '💎 300 다이아', pearls: 0, gems: 300 }
  ];

  const DEFAULT_SAVE = {
    pearls: 200, gems: 120, bestDist: 0, bestPt: 0, pity: 30,
    powerLv: 1, spinLv: 1, pearlLv: 1,
    unlockedStones: ['river_pebble'], stoneStars: { river_pebble: 1 }, selectedStone: 'river_pebble',
    stageIdx: 0, hyperCount: 2, meteorCount: 2, starterClaimed: false, passClaimed: [],
    tutorialDone: false,
    ranks: [
      { name: '황금 다이아킹 ★5', pt: 6400 },
      { name: '자수정 공주돌 ★3', pt: 3800 },
      { name: '용암 화산돌 ★2', pt: 2100 }
    ]
  };
  let save = Object.assign({}, DEFAULT_SAVE, JSON.parse(localStorage.getItem('skipRhythm_v24') || '{}'));
  function persist() { localStorage.setItem('skipRhythm_v24', JSON.stringify(save)); }

  // 물수제비 전용 청량 트로피컬 리듬 신스 엔진 (128 BPM)
  let muted = false, audioCtx = null, bgmTimer = null, step = 0;
  const MELODY = [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33];
  const BASS = [130.81, 130.81, 164.81, 164.81, 174.61, 174.61, 196.00, 196.00];

  function playTone(freq, dur = 0.12, type = 'sine', vol = 0.12, slide = 0) {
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

  function startBgmLoop() {
    if (bgmTimer) return;
    bgmTimer = setInterval(() => {
      if (muted) return;
      const isPlay = state.mode === 'playing' || state.mode === 'bonus';
      const vol = isPlay ? 0.055 : 0.03;
      if (step % 2 === 0) playTone(BASS[(step / 2) % BASS.length], 0.18, 'triangle', vol);
      if (isPlay || step % 2 === 0) playTone(MELODY[step % MELODY.length], 0.14, 'sine', vol * 0.9);
      step++;
    }, 234); // ~128 BPM 8분음표
  }

  const el = {
    pearlVal: document.getElementById('pearlVal'), gemVal: document.getElementById('gemVal'),
    bestVal: document.getElementById('bestVal'), passBtn: document.getElementById('passBtn'),
    muteBtn: document.getElementById('muteBtn'), ingameHud: document.getElementById('ingameHud'),
    ptVal: document.getElementById('ptVal'), distVal: document.getElementById('distVal'),
    comboBadge: document.getElementById('comboBadge'), feverBarFill: document.getElementById('feverBarFill'),
    feverBarTxt: document.getElementById('feverBarTxt'), skillHyperBtn: document.getElementById('skillHyperBtn'),
    skillMeteorBtn: document.getElementById('skillMeteorBtn'), skillHyperCnt: document.getElementById('skillHyperCnt'),
    skillMeteorCnt: document.getElementById('skillMeteorCnt'), actionBanner: document.getElementById('actionBanner'),
    lobbyOverlay: document.getElementById('lobbyOverlay'), lobbyDrawer: document.getElementById('lobbyDrawer'),
    drawerTitle: document.getElementById('drawerTitle'), closeDrawerBtn: document.getElementById('closeDrawerBtn'),
    lobbyTier: document.getElementById('lobbyTier'), lobbyStars: document.getElementById('lobbyStars'),
    lobbyCharName: document.getElementById('lobbyCharName'), lobbyCharSkill: document.getElementById('lobbyCharSkill'),
    prevCharBtn: document.getElementById('prevCharBtn'), nextCharBtn: document.getElementById('nextCharBtn'),
    stBtn0: document.getElementById('stBtn0'), stBtn1: document.getElementById('stBtn1'), stBtn2: document.getElementById('stBtn2'),
    pityTxt: document.getElementById('pityTxt'), gacha1Btn: document.getElementById('gacha1Btn'), gacha10Btn: document.getElementById('gacha10Btn'),
    stoneList: document.getElementById('stoneList'), rankList: document.getElementById('rankList'), passList: document.getElementById('passList'),
    upgPowerBtn: document.getElementById('upgPowerBtn'), upgSpinBtn: document.getElementById('upgSpinBtn'),
    upgPearlBtn: document.getElementById('upgPearlBtn'), powerCostTxt: document.getElementById('powerCostTxt'),
    spinCostTxt: document.getElementById('spinCostTxt'), pearlCostTxt: document.getElementById('pearlCostTxt'),
    buyStarterPackBtn: document.getElementById('buyStarterPackBtn'), buyHyperBtn: document.getElementById('buyHyperBtn'),
    buyMeteorBtn: document.getElementById('buyMeteorBtn'), playBtn: document.getElementById('playBtn'),
    gachaModal: document.getElementById('gachaModal'), gachaTierBadge: document.getElementById('gachaTierBadge'),
    gachaSingleView: document.getElementById('gachaSingleView'), gachaMultiView: document.getElementById('gachaMultiView'),
    gachaRevealImg: document.getElementById('gachaRevealImg'), gachaRevealName: document.getElementById('gachaRevealName'),
    gachaRevealDesc: document.getElementById('gachaRevealDesc'), closeGachaModalBtn: document.getElementById('closeGachaModalBtn'),
    reviveModal: document.getElementById('reviveModal'), reviveYesBtn: document.getElementById('reviveYesBtn'),
    reviveNoBtn: document.getElementById('reviveNoBtn'), resultModal: document.getElementById('resultModal'),
    resBadge: document.getElementById('resBadge'), resPt: document.getElementById('resPt'),
    resSub: document.getElementById('resSub'), resPearls: document.getElementById('resPearls'),
    resGems: document.getElementById('resGems'), retryBtn: document.getElementById('retryBtn'), toLobbyBtn: document.getElementById('toLobbyBtn')
  };

  const curStone = () => STONES.find(s => s.id === save.selectedStone) || STONES[0];
  const waterY = () => Math.round(H * 0.68);
  const starStr = (n) => '★'.repeat(Math.min(5, n)) + '☆'.repeat(Math.max(0, 5 - n));

  const state = {
    mode: 'lobby', time: 0, camX: 0, shake: 0, timeScale: 1,
    throwGauge: 0, throwDir: 1,
    dist: 0, pt: 0, combo: 0, maxCombo: 0, runPearls: 0, runGems: 0,
    fever: 0, feverActive: 0, hyperTimer: 0, revivedUsed: false,
    pendingSkip: null, tutSlowActive: false, tutShownCount: 0,
    squashX: 1, squashY: 1,
    stone: { x: 140, y: 200, vx: 0, vy: 0, pitch: 0 },
    trailPts: [], stars: [], particles: [], bubbles: [], popups: [], ripples: [],
    lastSpawnX: 360
  };

  function refreshUI() {
    const st = curStone(), stars = save.stoneStars[st.id] || 1;
    el.pearlVal.textContent = save.pearls;
    el.gemVal.textContent = save.gems;
    el.bestVal.textContent = `${Math.floor(save.bestDist)}m`;
    el.lobbyTier.textContent = st.tier;
    el.lobbyStars.textContent = starStr(stars);
    el.lobbyCharName.textContent = st.name;
    el.lobbyCharSkill.textContent = `${st.skillDesc} (각성 파워 +${stars * 12}%)`;
    el.pityTxt.textContent = `${save.pity}회 남음`;
    el.gacha1Btn.disabled = save.gems < 30;
    el.gacha10Btn.disabled = save.gems < 270;
    el.skillHyperCnt.textContent = `x${save.hyperCount}`;
    el.skillMeteorCnt.textContent = `x${save.meteorCount}`;
    [el.stBtn0, el.stBtn1, el.stBtn2].forEach((b, i) => b.classList.toggle('active', save.stageIdx === i));

    const pCost = 20 + save.powerLv * 25, sCost = 20 + save.spinLv * 25, gCost = 30 + save.pearlLv * 30;
    el.powerCostTxt.textContent = `Lv.${save.powerLv}`; el.spinCostTxt.textContent = `Lv.${save.spinLv}`; el.pearlCostTxt.textContent = `Lv.${save.pearlLv}`;
    el.upgPowerBtn.textContent = `🫧 ${pCost}`; el.upgPowerBtn.disabled = save.pearls < pCost;
    el.upgSpinBtn.textContent = `🫧 ${sCost}`; el.upgSpinBtn.disabled = save.pearls < sCost;
    el.upgPearlBtn.textContent = `🫧 ${gCost}`; el.upgPearlBtn.disabled = save.pearls < gCost;
    if (save.starterClaimed) { el.buyStarterPackBtn.textContent = '수령 완료'; el.buyStarterPackBtn.disabled = true; }
    el.buyHyperBtn.disabled = save.gems < 30; el.buyMeteorBtn.disabled = save.gems < 30;

    renderStones(); renderRanks(); renderPass();
  }

  function renderStones() {
    el.stoneList.innerHTML = '';
    STONES.forEach(st => {
      const unlocked = save.unlockedStones.includes(st.id), selected = save.selectedStone === st.id, stars = save.stoneStars[st.id] || 0;
      const card = document.createElement('div');
      card.className = `stone-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}`;
      card.innerHTML = `
        <span class="tier-tag">${st.tier}</span>
        <img src="assets/chars/${st.sprite}.png?v=24" style="filter:hue-rotate(${st.hue}deg)" alt="${st.name}">
        <b>${st.name}</b>
        <small>${unlocked ? starStr(stars) : '🔒 미보유'}</small>
      `;
      card.onclick = () => { if (!unlocked) return; save.selectedStone = st.id; persist(); refreshUI(); playTone(660, 0.08, 'triangle'); };
      el.stoneList.appendChild(card);
    });
  }

  function renderRanks() {
    const list = [...save.ranks, { name: `나 (${curStone().name})`, pt: save.bestPt }].sort((a, b) => b.pt - a.pt).slice(0, 6);
    el.rankList.innerHTML = list.map((r, i) => `<div class="rank-row"><span>${i + 1}위 · ${r.name}</span><b>${r.pt} PT</b></div>`).join('');
  }

  function renderPass() {
    el.passList.innerHTML = '';
    PASS_GOALS.forEach((g, idx) => {
      const reached = save.bestDist >= g.dist, claimed = save.passClaimed.includes(idx);
      const row = document.createElement('div');
      row.className = 'pass-row';
      row.innerHTML = `<div><b>최고 ${g.dist}m 달성</b><small>${g.reward}</small></div>`;
      const btn = document.createElement('button');
      btn.className = 'btn-act gold';
      btn.textContent = claimed ? '수령 완료' : (reached ? '보상 받기' : `${Math.floor(save.bestDist)}/${g.dist}m`);
      btn.disabled = !reached || claimed;
      btn.onclick = () => { save.passClaimed.push(idx); save.pearls += g.pearls; save.gems += g.gems; persist(); refreshUI(); playTone(880, 0.2); };
      row.appendChild(btn);
      el.passList.appendChild(row);
    });
  }

  // 완전 초기화 (기울어짐 버그 완벽 제거!)
  function startRun() {
    startBgmLoop();
    el.lobbyOverlay.hidden = true; el.lobbyDrawer.hidden = true;
    el.resultModal.hidden = true; el.reviveModal.hidden = true;
    el.ingameHud.hidden = false;

    state.mode = 'aiming'; state.timeScale = 1; state.throwGauge = 0.5; state.throwDir = 1;
    state.dist = 0; state.pt = 0; state.combo = 0; state.maxCombo = 0;
    state.runPearls = 0; state.runGems = 0; state.fever = 0; state.feverActive = 0;
    state.hyperTimer = 0; state.revivedUsed = false; state.pendingSkip = null;
    state.tutSlowActive = false; state.tutShownCount = 0;
    state.squashX = 1; state.squashY = 1; // 완벽 초기화
    state.camX = 0; state.lastSpawnX = 360;
    state.trailPts = []; state.stars = []; state.particles = []; state.bubbles = []; state.popups = []; state.ripples = [];
    state.stone = { x: 140, y: waterY() - 90, vx: 0, vy: 0, pitch: 0 }; // pitch 0 완벽 초기화

    el.actionBanner.hidden = false;
    el.actionBanner.textContent = '👆 터치해서 물수제비 던지기!';
  }

  function launchThrow() {
    state.mode = 'playing';
    el.actionBanner.hidden = true;
    const st = curStone(), stars = save.stoneStars[st.id] || 1;
    const powerRatio = 1 - Math.abs(state.throwGauge - 0.5) * 1.3; // 중앙이 100% 파워
    const baseVx = (470 + save.powerLv * 24 + st.powerBonus * 14 + (stars - 1) * 32) * Math.max(0.75, powerRatio);
    state.stone.vx = st.skillType === 'speed' ? baseVx * 1.1 : baseVx;
    state.stone.vy = -290;
    state.stone.pitch = 0;
    if (powerRatio > 0.88) addPopup(state.stone.x, state.stone.y - 45, '🔥 POWER THROW!!', '#fde047');
    spawnBurst(state.stone.x, state.stone.y, st.trail, 16);
    playTone(880, 0.18, 'triangle', 0.16, 220);
  }

  function predictLanding() {
    const s = state.stone, wY = waterY();
    if (s.y >= wY) return null;
    const g = 960;
    const disc = s.vy * s.vy + 2 * g * (wY - s.y);
    if (disc < 0) return null;
    const t = (-s.vy + Math.sqrt(disc)) / g;
    return { t, x: s.x + s.vx * t };
  }

  function onTapScreen() {
    startBgmLoop();
    if (state.mode === 'aiming') { launchThrow(); return; }
    if (state.mode !== 'playing') return;

    const land = predictLanding();
    if (!land) return;
    const perfWin = 0.24 + Math.min(0.08, (save.spinLv - 1) * 0.015);
    const goodWin = 0.44 + Math.min(0.1, (save.spinLv - 1) * 0.015);
    if (land.t <= perfWin) {
      state.pendingSkip = 'perfect'; state.tutSlowActive = false; state.timeScale = 1; el.actionBanner.hidden = true;
      if (land.t <= 0.09) { executeSkipBounce('perfect'); state.pendingSkip = null; }
    } else if (land.t <= goodWin) {
      state.pendingSkip = 'good'; state.tutSlowActive = false; state.timeScale = 1; el.actionBanner.hidden = true;
    } else {
      addPopup(state.stone.x, state.stone.y - 36, '수면 원이 겹칠 때!', '#fff');
    }
  }

  function executeSkipBounce(quality) {
    const st = curStone(), wY = waterY();
    state.stone.y = wY;
    if (quality === 'perfect' || quality === 'good') {
      state.combo++; state.maxCombo = Math.max(state.maxCombo, state.combo);
      const isPerf = quality === 'perfect';
      state.stone.vx = Math.min(940, state.stone.vx * (isPerf ? 1.12 : 1.04) + (isPerf ? 60 : 25));
      state.stone.vy = isPerf ? (state.combo % 3 === 0 ? -430 : -330) : -270;
      state.stone.pitch = -0.18; state.squashX = 1.35; state.squashY = 0.65;
      if (isPerf) state.shake = 7;

      const fGain = st.skillType === 'fever' || st.skillType === 'legend' ? 28 : (isPerf ? 20 : 12);
      state.fever = Math.min(100, state.fever + fGain);
      if (state.fever >= 100 && state.feverActive <= 0) {
        state.fever = 0; state.feverActive = 5.0; addPopup(state.stone.x, wY - 80, '🔥 SUPER FEVER!!', '#fb7185');
      }
      state.pt += (isPerf ? 90 : 45) * state.combo;
      state.runPearls += (isPerf ? 2 : 1) * (st.skillType === 'pearl2x' || st.skillType === 'legend' ? 2 : 1);
      spawnFanSplash(state.stone.x, wY, isPerf ? '#fde047' : '#7dd3fc', isPerf ? 16 : 10);
      addPopup(state.stone.x, wY - 45, isPerf ? `✨ PERFECT! x${state.combo}` : `👍 GOOD! x${state.combo}`, isPerf ? '#fde047' : '#7dd3fc');
      playTone(isPerf ? 720 + Math.min(360, state.combo * 28) : 540, 0.12, 'triangle', 0.16, 180);
    } else {
      state.combo = 0; state.stone.vx *= 0.8; state.stone.vy = -210; state.stone.pitch = -0.08;
      state.squashX = 1.18; state.squashY = 0.82; spawnFanSplash(state.stone.x, wY, '#bae6fd', 6);
      playTone(320, 0.08, 'sine', 0.1, -60);
    }
    state.ripples.push({ x: state.stone.x, r: 12, life: 0.65 });
  }

  function spawnFanSplash(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * (0.25 + Math.random() * 0.55), sp = 90 + Math.random() * 190;
      state.particles.push({ x, y, vx: Math.cos(a) * sp - 40, vy: Math.sin(a) * sp, color, r: 3 + Math.random() * 3.5, life: 0.5 });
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
      const gx = state.lastSpawnX + 180 + Math.random() * 130;
      const arcH = 85 + Math.random() * 120;
      for (let i = 0; i < 4; i++) {
        state.stars.push({
          x: gx + i * 44,
          y: waterY() - arcH - Math.sin((i / 3) * Math.PI) * 55,
          big: i === 2 && Math.random() < 0.4,
          gem: i === 3 && Math.random() < 0.12,
          taken: false
        });
      }
      state.lastSpawnX = gx + 120;
    }
  }

  function update(rawDt) {
    state.time += rawDt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - rawDt * 28);
    state.squashX += (1 - state.squashX) * Math.min(1, rawDt * 14);
    state.squashY += (1 - state.squashY) * Math.min(1, rawDt * 14);

    if (state.mode === 'lobby') { state.camX += 38 * rawDt; return; }
    if (state.mode === 'aiming') {
      state.throwGauge += state.throwDir * rawDt * 1.45;
      if (state.throwGauge >= 1) { state.throwGauge = 1; state.throwDir = -1; }
      if (state.throwGauge <= 0) { state.throwGauge = 0; state.throwDir = 1; }
      return;
    }
    if (state.mode === 'sinking') {
      state.stone.y += 120 * rawDt; state.stone.vx *= 0.93; state.stone.x += state.stone.vx * rawDt; state.stone.pitch += rawDt * 1.6;
      if (Math.random() < 0.35) state.bubbles.push({ x: state.stone.x + (Math.random() - 0.5) * 20, y: state.stone.y, r: 3 + Math.random() * 4, life: 0.9 });
      state.bubbles = state.bubbles.filter(b => { b.y -= 75 * rawDt; b.life -= rawDt; return b.life > 0; });
      if (state.stone.y > waterY() + 95) {
        if (!state.revivedUsed && save.gems >= 10) { state.mode = 'gameover'; el.reviveModal.hidden = false; }
        else finishRun();
      }
      return;
    }
    if (state.mode !== 'playing') return;

    // 첫 2회 착지 직전 슬로우모션 직관 튜토리얼!
    const land = predictLanding();
    if (land && land.t > 0.04 && land.t <= 0.21 && !state.pendingSkip && state.tutShownCount < 2) {
      state.timeScale = 0.18; state.tutSlowActive = true;
      el.actionBanner.hidden = false; el.actionBanner.textContent = '👆 지금 터치!!';
    } else if (state.tutSlowActive && (!land || land.t <= 0.04)) {
      state.timeScale = 1; state.tutSlowActive = false; state.tutShownCount++;
      el.actionBanner.hidden = true;
    }

    const dt = rawDt * state.timeScale;
    if (state.hyperTimer > 0) state.hyperTimer -= rawDt;
    if (state.feverActive > 0) { state.feverActive -= rawDt; if (state.feverActive <= 0) el.feverBarTxt.textContent = 'FEVER 0%'; }

    const st = curStone();
    state.stone.vy += 960 * dt;
    state.stone.pitch *= Math.pow(0.08, dt);
    const speedMult = (state.hyperTimer > 0 || state.feverActive > 0) ? 1.45 : 1.0;
    state.stone.x += state.stone.vx * speedMult * dt;
    state.stone.y += state.stone.vy * dt;
    state.trailPts.push({ x: state.stone.x, y: state.stone.y });
    if (state.trailPts.length > 18) state.trailPts.shift();

    if (state.hyperTimer <= 0 && state.feverActive <= 0) {
      const decel = st.skillType === 'glide' ? 12 : 18;
      state.stone.vx = Math.max(145, state.stone.vx - decel * dt);
    }
    state.camX = state.stone.x - Math.min(180, W * 0.24);
    const newDist = Math.floor((state.stone.x - 140) / 22);
    if (newDist > state.dist) { state.pt += (newDist - state.dist) * 6; state.dist = newDist; }

    const wY = waterY();
    if (state.stone.y >= wY) {
      if (state.stone.vx < 165 && !state.pendingSkip && state.hyperTimer <= 0 && state.feverActive <= 0) {
        state.mode = 'sinking'; state.timeScale = 1; el.actionBanner.hidden = true;
        spawnFanSplash(state.stone.x, wY, '#bae6fd', 18);
        addPopup(state.stone.x, wY - 30, '💦 퐁당...!', '#93c5fd');
        playTone(220, 0.25, 'sine', 0.18, -120);
        return;
      }
      const q = state.pendingSkip || ((state.hyperTimer > 0 || state.feverActive > 0) ? 'perfect' : 'miss');
      state.pendingSkip = null;
      executeSkipBounce(q);
    }

    spawnAhead();
    const hasMagnet = ['magnet', 'legend'].includes(st.skillType) || state.hyperTimer > 0;
    for (const s of state.stars) {
      if (s.taken) continue;
      const dx = state.stone.x - s.x, dy = state.stone.y - s.y, distSq = dx * dx + dy * dy;
      if (hasMagnet && distSq < 260 * 260) { s.x += dx * 9 * dt; s.y += dy * 9 * dt; }
      if (distSq < 46 * 46) {
        s.taken = true;
        state.runPearls += (s.big ? 3 : 1) * (st.skillType === 'pearl2x' || st.skillType === 'legend' ? 2 : 1);
        if (s.gem) { state.runGems += 1; addPopup(s.x, s.y - 20, '💎 +1', '#c084fc'); }
        state.pt += s.big ? 120 : 40; spawnBurst(s.x, s.y, '#fde047', 6);
        playTone(987, 0.08, 'triangle', 0.11);
      }
    }

    state.particles = state.particles.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt; return p.life > 0; });
    state.popups = state.popups.filter(p => { p.y -= 42 * dt; p.life -= dt; return p.life > 0; });
    state.ripples = state.ripples.filter(r => { r.r += 90 * dt; r.life -= dt; return r.life > 0; });

    el.ptVal.textContent = `${Math.floor(state.pt)} PT`; el.distVal.textContent = `${state.dist}m`;
    el.comboBadge.hidden = state.combo < 2; el.comboBadge.textContent = `${state.combo} COMBO`;
    const fPct = state.feverActive > 0 ? Math.round((state.feverActive / 5) * 100) : Math.round(state.fever);
    el.feverBarFill.style.width = `${fPct}%`; el.feverBarTxt.textContent = state.feverActive > 0 ? '🔥 FEVER!!' : `FEVER ${fPct}%`;
  }

  function finishRun() {
    state.mode = 'gameover'; state.timeScale = 1; el.reviveModal.hidden = true; el.ingameHud.hidden = true; el.actionBanner.hidden = true;
    const finalPt = Math.floor(state.pt), isNew = finalPt > save.bestPt;
    if (finalPt > save.bestPt) save.bestPt = finalPt;
    if (state.dist > save.bestDist) save.bestDist = state.dist;
    const bonusGems = state.runGems + (state.dist >= 100 ? 5 : (state.dist >= 40 ? 2 : 1));
    const bonusPearls = Math.floor(state.runPearls * (1 + save.pearlLv * 0.15));
    save.pearls += bonusPearls; save.gems += bonusGems; persist(); refreshUI();
    el.resBadge.textContent = isNew ? '🎉 NEW RECORD!' : '🌊 RUN COMPLETE!';
    el.resPt.textContent = `${finalPt} PT`; el.resSub.textContent = `${state.dist}m · 최대 ${state.maxCombo}콤보`;
    el.resPearls.textContent = bonusPearls; el.resGems.textContent = bonusGems; el.resultModal.hidden = false;
  }

  function draw() {
    ctx.save();
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    const wY = waterY(), pal = STAGES[save.stageIdx];

    // 1. 가독성 100% 청량 파스텔 그라데이션 하늘 & 단순 실루엣 산맥
    const sky = ctx.createLinearGradient(0, 0, 0, wY);
    sky.addColorStop(0, pal.skyTop); sky.addColorStop(1, pal.skyBot);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, wY);

    ctx.fillStyle = pal.mtn1;
    ctx.beginPath(); ctx.moveTo(0, wY);
    for (let x = 0; x <= W + 80; x += 80) {
      const wx = x + state.camX * 0.1;
      ctx.lineTo(x, wY - 45 - Math.abs(Math.sin(wx * 0.004)) * 70);
    }
    ctx.lineTo(W, wY); ctx.closePath(); ctx.fill();

    // 2. 선명한 에메랄드 수면 & 반짝이는 윤슬
    const wat = ctx.createLinearGradient(0, wY, 0, H);
    wat.addColorStop(0, pal.waterTop); wat.addColorStop(1, pal.waterBot);
    ctx.fillStyle = wat; ctx.fillRect(0, wY, W, H - wY);

    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, wY); ctx.lineTo(W, wY); ctx.stroke();

    // 은은한 물결 선
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const rx = ((i * 210 - state.camX * 0.55) % (W + 240) + (W + 240)) % (W + 240) - 120;
      const ry = wY + 26 + (i % 3) * 32;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 65, ry); ctx.stroke();
    }

    // 3. 파문 & 타겟 링 & 기포
    for (const r of state.ripples) {
      ctx.strokeStyle = `rgba(255,255,255,${r.life})`; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(r.x - state.camX, wY + 4, r.r, r.r * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (state.mode === 'playing') {
      const land = predictLanding();
      if (land && land.t < 0.7) {
        const lx = land.x - state.camX, shrink = Math.max(12, land.t * 100), inPerf = land.t <= 0.24;
        ctx.strokeStyle = inPerf ? '#fde047' : 'rgba(255,255,255,0.92)';
        ctx.lineWidth = inPerf ? 5 : 3;
        ctx.beginPath(); ctx.ellipse(lx, wY + 4, shrink, shrink * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = inPerf ? 'rgba(250, 204, 21, 0.5)' : 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath(); ctx.ellipse(lx, wY + 4, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (const b of state.bubbles) {
      ctx.fillStyle = `rgba(224, 242, 254, ${b.life})`;
      ctx.beginPath(); ctx.arc(b.x - state.camX, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    }

    // 4. 별 코인 & 궤적
    for (const s of state.stars) {
      if (s.taken) continue;
      ctx.font = s.gem ? '28px sans-serif' : (s.big ? '32px sans-serif' : '24px sans-serif');
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(s.gem ? '💎' : (s.big ? '🌟' : '⭐'), s.x - state.camX, s.y);
    }

    const st = curStone(), stars = save.stoneStars[st.id] || 1;
    if (state.mode === 'playing') {
      for (let i = 1; i < state.trailPts.length; i++) {
        const p0 = state.trailPts[i - 1], p1 = state.trailPts[i];
        ctx.strokeStyle = st.trail; ctx.globalAlpha = (i / state.trailPts.length) * 0.55;
        ctx.lineWidth = (i / state.trailPts.length) * 14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p0.x - state.camX, p0.y); ctx.lineTo(p1.x - state.camX, p1.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // 5. 조약돌 캐릭터 & 각성 오라 & 던지기 게이지
    const img = SPRITES[st.sprite];
    const sx = state.mode === 'lobby' ? W * 0.5 : state.stone.x - state.camX;
    const sy = state.mode === 'lobby' ? wY - 82 + Math.sin(state.time * 2.5) * 8 : state.stone.y;
    const baseSize = state.mode === 'lobby' ? 168 : 88;

    if (stars >= 2 || state.feverActive > 0) {
      const aura = ctx.createRadialGradient(sx, sy, 10, sx, sy, baseSize * 0.8);
      aura.addColorStop(0, state.feverActive > 0 ? 'rgba(250,204,21,0.65)' : 'rgba(255,255,255,0.4)');
      aura.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(sx, sy, baseSize * 0.8, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath(); ctx.ellipse(sx, wY + 5, baseSize * 0.28, 7, 0, 0, Math.PI * 2); ctx.fill();

    if (img && img.complete) {
      if (sy < wY && wY - sy < 170) {
        ctx.save(); ctx.globalAlpha = 0.24; ctx.translate(sx, wY + (wY - sy) * 0.4 + 10);
        ctx.scale(state.squashX, -0.4 * state.squashY);
        if (st.hue !== 0) ctx.filter = `hue-rotate(${st.hue}deg)`;
        ctx.drawImage(img, -baseSize / 2, -baseSize / 2, baseSize, baseSize); ctx.restore();
      }
      ctx.save(); ctx.translate(sx, sy); ctx.scale(state.squashX, state.squashY);
      ctx.rotate(state.stone.pitch);
      if (st.hue !== 0) ctx.filter = `hue-rotate(${st.hue}deg)`;
      ctx.drawImage(img, -baseSize / 2, -baseSize / 2, baseSize, baseSize); ctx.restore();
    }

    // 던지기 파워 게이지 (aiming 모드)
    if (state.mode === 'aiming') {
      const gw = 160, gh = 16, gx = sx - gw / 2, gy = sy - 76;
      ctx.fillStyle = 'rgba(15,23,42,0.8)'; ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 8); ctx.fill();
      ctx.fillStyle = '#22c55e'; ctx.fillRect(gx + gw * 0.35, gy + 2, gw * 0.3, gh - 4);
      ctx.fillStyle = '#fde047'; ctx.fillRect(gx + gw * state.throwGauge - 4, gy - 3, 8, gh + 6);
    }

    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life * 1.6); ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x - state.camX, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const pop of state.popups) {
      ctx.font = 'bold 18px Jua, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a'; ctx.fillText(pop.text, pop.x - state.camX + 2, pop.y + 2);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x - state.camX, pop.y);
    }
    ctx.restore();
  }

  // 소환 로직 (천장 + 각성)
  function pullOne() {
    save.pity--;
    let pool = STONES.filter(s => s.tier === 'RARE' || s.tier === 'COMMON');
    const r = Math.random();
    if (save.pity <= 0 || r > 0.92) { pool = STONES.filter(s => s.tier === 'LEGENDARY'); save.pity = 30; }
    else if (r > 0.78) pool = STONES.filter(s => s.tier === 'UNIQUE');
    else if (r > 0.48) pool = STONES.filter(s => s.tier === 'EPIC');
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const isNew = !save.unlockedStones.includes(picked.id);
    if (isNew) { save.unlockedStones.push(picked.id); save.stoneStars[picked.id] = 1; }
    else save.stoneStars[picked.id] = Math.min(5, (save.stoneStars[picked.id] || 1) + 1);
    save.selectedStone = picked.id;
    return { picked, isNew };
  }

  el.gacha1Btn.onclick = () => {
    if (save.gems < 30) return;
    save.gems -= 30; const res = pullOne(); persist(); refreshUI();
    el.gachaSingleView.hidden = false; el.gachaMultiView.hidden = true;
    el.gachaTierBadge.textContent = `${res.picked.tier} ${res.isNew ? '· NEW!' : '· ★각성!'}`;
    el.gachaRevealImg.src = `assets/chars/${res.picked.sprite}.png?v=24`;
    el.gachaRevealImg.style.filter = `hue-rotate(${res.picked.hue}deg)`;
    el.gachaRevealName.textContent = res.picked.name;
    el.gachaRevealDesc.textContent = `${starStr(save.stoneStars[res.picked.id])} · ${res.picked.skillDesc}`;
    el.gachaModal.hidden = false; playTone(1046, 0.25, 'triangle', 0.18, 200);
  };

  el.gacha10Btn.onclick = () => {
    if (save.gems < 270) return;
    save.gems -= 270;
    const list = Array.from({ length: 10 }, () => pullOne());
    persist(); refreshUI();
    el.gachaSingleView.hidden = true; el.gachaMultiView.hidden = false;
    el.gachaTierBadge.textContent = '✨ 10연속 소환 결과!';
    el.gachaMultiView.innerHTML = list.map(x => `
      <div class="multi-cell">
        <img src="assets/chars/${x.picked.sprite}.png?v=24" style="filter:hue-rotate(${x.picked.hue}deg)" alt="">
        <div>${x.picked.name.split(' ')[0]}</div>
      </div>
    `).join('');
    el.gachaModal.hidden = false; playTone(1174, 0.3, 'triangle', 0.2, 260);
  };
  el.closeGachaModalBtn.onclick = () => { el.gachaModal.hidden = true; };

  // 이벤트
  el.playBtn.onclick = startRun; el.retryBtn.onclick = startRun;
  el.toLobbyBtn.onclick = () => { el.resultModal.hidden = true; el.lobbyOverlay.hidden = false; state.mode = 'lobby'; };
  el.reviveYesBtn.onclick = () => {
    if (save.gems < 10) return;
    save.gems -= 10; persist(); refreshUI(); state.revivedUsed = true; el.reviveModal.hidden = true;
    state.mode = 'playing'; state.stone.y = waterY() - 120; state.stone.vy = -340; state.stone.vx = 480; state.stone.pitch = 0; state.hyperTimer = 2.0;
    addPopup(state.stone.x, state.stone.y - 40, '💎 부활 질주!', '#c084fc');
  };
  el.reviveNoBtn.onclick = finishRun;

  canvas.addEventListener('pointerdown', onTapScreen);
  window.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') onTapScreen(); });

  el.muteBtn.onclick = () => { muted = !muted; el.muteBtn.textContent = muted ? '🔇' : '🔊'; };
  [el.stBtn0, el.stBtn1, el.stBtn2].forEach((b, i) => b.onclick = () => { save.stageIdx = i; persist(); refreshUI(); });

  function cycleChar(dir) {
    const idx = save.unlockedStones.indexOf(save.selectedStone);
    save.selectedStone = save.unlockedStones[(idx + dir + save.unlockedStones.length) % save.unlockedStones.length];
    persist(); refreshUI(); playTone(660, 0.08, 'triangle');
  }
  el.prevCharBtn.onclick = () => cycleChar(-1);
  el.nextCharBtn.onclick = () => cycleChar(1);

  el.upgPowerBtn.onclick = () => { const c = 20 + save.powerLv * 25; if (save.pearls >= c) { save.pearls -= c; save.powerLv++; persist(); refreshUI(); playTone(700, 0.1); } };
  el.upgSpinBtn.onclick = () => { const c = 20 + save.spinLv * 25; if (save.pearls >= c) { save.pearls -= c; save.spinLv++; persist(); refreshUI(); playTone(700, 0.1); } };
  el.upgPearlBtn.onclick = () => { const c = 30 + save.pearlLv * 30; if (save.pearls >= c) { save.pearls -= c; save.pearlLv++; persist(); refreshUI(); playTone(700, 0.1); } };
  el.buyStarterPackBtn.onclick = () => { if (save.starterClaimed) return; save.starterClaimed = true; save.gems += 300; save.pearls += 500; persist(); refreshUI(); playTone(880, 0.25); };
  el.buyHyperBtn.onclick = () => { if (save.gems >= 30) { save.gems -= 30; save.hyperCount += 3; persist(); refreshUI(); } };
  el.buyMeteorBtn.onclick = () => { if (save.gems >= 30) { save.gems -= 30; save.meteorCount += 3; persist(); refreshUI(); } };
  el.skillHyperBtn.onclick = () => { if (save.hyperCount > 0 && state.mode === 'playing') { save.hyperCount--; state.hyperTimer = 3.5; persist(); refreshUI(); addPopup(state.stone.x, state.stone.y - 50, '⚡ 하이퍼 질주!', '#38bdf8'); } };
  el.skillMeteorBtn.onclick = () => {
    if (save.meteorCount > 0 && state.mode === 'playing') {
      save.meteorCount--; persist(); refreshUI();
      state.stars.forEach(s => { if (!s.taken && Math.abs(s.x - state.stone.x) < 420) { s.taken = true; state.runPearls += 2; state.pt += 60; } });
      spawnBurst(state.stone.x, state.stone.y, '#fb7185', 24); addPopup(state.stone.x, state.stone.y - 50, '🧲 스타 자석 발동!', '#fb7185');
    }
  };

  function openTab(tabId, title) {
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
    document.querySelectorAll('.tab-pane').forEach(c => c.classList.toggle('active', c.id === `tab-${tabId}`));
    el.drawerTitle.textContent = title;
    el.lobbyDrawer.hidden = false;
  }
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.onclick = () => {
      if (btn.classList.contains('active') && !el.lobbyDrawer.hidden) el.lobbyDrawer.hidden = true;
      else openTab(btn.dataset.tab, btn.dataset.title);
    };
  });
  el.passBtn.onclick = () => openTab('pass', '👑 시즌 패스 보상');
  el.closeDrawerBtn.onclick = () => { el.lobbyDrawer.hidden = true; document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active')); };

  refreshUI();
  let last = performance.now();
  function loop(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; update(dt); draw(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
})();
