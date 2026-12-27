(() => {
  const config = window.SHOW_CONFIG || {};
  const $ = (selector) => document.querySelector(selector);
  const experience = $('#experience');
  const welcome = $('#welcome');
  const danceVideo = $('#dance-video');
  const singVideo = $('#sing-video');
  const canvas = $('#particles');
  const ctx = canvas.getContext('2d');
  const state = { started: false, currentVideo: danceVideo, audioContext: null, analyser: null, source: null, audioData: null, particles: [], raf: 0, lastScene: '', audioReady: false };

  $('#signature').textContent = config.signature || '';
  document.title = config.title || 'El mundo es tu escenario';
  document.documentElement.style.setProperty('--transition', `${config.transitionSeconds || 2.2}s`);

  function configureVideo(video, path) {
    if (!path) return;
    video.src = path;
    video.addEventListener('loadeddata', () => {
      video.dataset.available = 'true';
      if (video === danceVideo) $('#silhouette').style.display = 'none';
    }, { once: true });
    video.addEventListener('error', () => {
      video.dataset.available = 'false';
      video.removeAttribute('src');
    }, { once: true });
  }
  configureVideo(danceVideo, config.videos?.dance);
  configureVideo(singVideo, config.videos?.singing);

  const sound = {};
  for (const [key, path] of Object.entries(config.audio || {})) {
    if (!path) continue;
    const audio = new Audio(path);
    audio.preload = 'auto';
    audio.addEventListener('error', () => { audio.dataset.unavailable = 'true'; }, { once: true });
    sound[key] = audio;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.particles = Array.from({ length: Math.max(12, config.particles || 70) }, () => makeParticle(true));
  }
  function makeParticle(initial = false) {
    return { x: Math.random() * innerWidth, y: initial ? Math.random() * innerHeight : innerHeight + 10, r: Math.random() * 1.5 + .35, speed: Math.random() * .32 + .12, drift: (Math.random() - .5) * .4, alpha: Math.random() * .45 + .12, phase: Math.random() * Math.PI * 2, petal: Math.random() < .23 };
  }
  function draw() {
    const w = innerWidth, h = innerHeight;
    ctx.clearRect(0, 0, w, h);
    let energy = 0;
    if (state.analyser && state.audioData) {
      state.analyser.getByteFrequencyData(state.audioData);
      for (let i = 0; i < state.audioData.length; i++) energy += state.audioData[i];
      energy = energy / state.audioData.length / 255;
    }
    experience.style.setProperty('--audio-glow', `${energy}`);
    const scene = experience.dataset.scene;
    for (const p of state.particles) {
      p.y -= p.speed * (1 + energy * 2);
      p.x += p.drift + Math.sin(Date.now() / 1500 + p.phase) * .12;
      if (p.y < -8) Object.assign(p, makeParticle());
      const shimmer = .55 + Math.sin(Date.now() / 500 + p.phase) * .35 + energy * .5;
      ctx.globalAlpha = Math.min(.92, p.alpha * shimmer);
      if (p.petal && (scene === 'garden' || scene === 'universe')) {
        ctx.fillStyle = scene === 'garden' ? '#edb5cf' : '#cbb8ff';
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 2.2, p.r, p.phase, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = p.phase > 3 ? '#e3c6ff' : '#f4deb0';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + energy * .7, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (scene === 'universe' && Math.random() < .004) {
      const x = Math.random() * w, y = Math.random() * h * .42;
      ctx.globalAlpha = .65; ctx.strokeStyle = '#f8e4bd'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 80, y + 48); ctx.stroke(); ctx.globalAlpha = 1;
    }
    state.raf = requestAnimationFrame(draw);
  }
  resize(); window.addEventListener('resize', resize); state.raf = requestAnimationFrame(draw);

  async function startAudioAnalysis() {
    if (state.audioReady || !danceVideo.dataset.available || !danceVideo.audioTracks?.length) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      state.audioContext = new AudioContext();
      state.analyser = state.audioContext.createAnalyser();
      state.analyser.fftSize = 128;
      state.audioData = new Uint8Array(state.analyser.frequencyBinCount);
      state.source = state.audioContext.createMediaElementSource(danceVideo);
      state.source.connect(state.analyser);
      state.analyser.connect(state.audioContext.destination);
      await state.audioContext.resume();
      state.audioReady = true;
    } catch (_) { state.analyser = null; }
  }

  function setAct(act) {
    if (!act || act.id === state.lastScene) return;
    if (act.id === 'voice' && config.optionalSingingAct !== false && singVideo.dataset.available === 'true') {
      $('#silhouette').style.display = 'none';
      danceVideo.style.display = 'none';
      singVideo.style.display = 'block';
      state.currentVideo = singVideo;
      singVideo.currentTime = 0;
      singVideo.play().catch(() => {});
      $('#scene-hint').textContent = 'UN INSTANTE PARA ESCUCHAR';
    } else if (act.id === 'voice') {
      return;
    } else {
      if (state.currentVideo === singVideo) {
        singVideo.pause(); singVideo.style.display = 'none';
        state.currentVideo = danceVideo;
        danceVideo.style.display = danceVideo.dataset.available === 'true' ? 'block' : 'none';
      }
      $('#scene-hint').textContent = act.id === 'theatre' ? 'DEJA QUE LA FUNCIÓN TE LLEVE' : 'EL ESCENARIO CAMBIA CONTIGO';
    }
    state.lastScene = act.id;
    experience.dataset.scene = act.id;
    const num = `${act.roman} <i>·</i> ${act.title.toUpperCase()}`;
    $('#scene-number').innerHTML = num;
    $('#act-kicker').textContent = `ACTO ${act.roman}`;
    $('#act-title').textContent = act.title;
    $('#act-message').textContent = act.message;
    const copy = $('#scene-copy');
    copy.style.animation = 'none'; void copy.offsetWidth; copy.style.animation = '';
  }
  function updateScene() {
    const duration = state.currentVideo.duration;
    const current = state.currentVideo.currentTime || 0;
    if (Number.isFinite(duration) && duration > 0) $('#progress-fill').style.width = `${current / duration * 100}%`;
    const acts = config.acts || [];
    let chosen = acts[0];
    for (const act of acts) if (current >= act.at) chosen = act;
    if (chosen) setAct(chosen);
    if (state.started && state.currentVideo === danceVideo && (!Number.isFinite(duration) || duration === 0)) {
      const elapsed = (Date.now() - state.startedAt) / 1000;
      if (elapsed > 12 && state.lastScene === 'theatre') setAct(acts[1]);
      if (elapsed > 26 && state.lastScene === 'garden') setAct(acts[2]);
      if (elapsed > 42 && state.lastScene === 'universe') finishShow();
    }
    if (Number.isFinite(duration) && duration > 0 && current >= duration - .25 && state.currentVideo === danceVideo) finishShow();
    if (state.currentVideo === singVideo && Number.isFinite(duration) && current >= duration - .25) finishShow();
    if (state.started && state.currentVideo === danceVideo && danceVideo.dataset.available !== 'true') {
      const elapsed = (Date.now() - state.startedAt) / 1000;
      if (elapsed >= 12 && state.lastScene === 'theatre') setAct(acts[1]);
      if (elapsed >= 26 && state.lastScene === 'garden') setAct(acts[2]);
      if (elapsed >= 42) finishShow();
    }
  }
  danceVideo.addEventListener('timeupdate', updateScene);
  singVideo.addEventListener('timeupdate', updateScene);

  function finishShow() {
    if (experience.classList.contains('is-finale')) return;
    experience.classList.add('is-finale');
    const applause = sound.applause;
    if (applause) { applause.currentTime = 0; applause.play().catch(() => {}); }
  }

  $('#start-button').addEventListener('click', async () => {
    if (state.started) return;
    state.started = true;
    state.startedAt = Date.now();
    welcome.setAttribute('aria-hidden', 'true');
    experience.classList.add('is-opening');
    const opening = sound.opening;
    if (opening) { opening.volume = .45; opening.play().catch(() => {}); }
    window.setTimeout(async () => {
      experience.classList.add('is-open');
      const acts = config.acts || [];
      if (acts[0]) setAct(acts[0]);
      if (danceVideo.dataset.available === 'true') {
        danceVideo.style.display = 'block';
        await startAudioAnalysis();
        danceVideo.play().catch(() => { $('#scene-hint').textContent = 'TOCA LA PANTALLA PARA CONTINUAR'; });
      } else {
        $('#scene-hint').textContent = 'EL ESCENARIO ESTÁ LISTO PARA TU VIDEO';
      }
    }, 700);
  });
  $('#play-toggle').addEventListener('click', (event) => {
    const video = state.currentVideo;
    if (video.paused) { video.play().catch(() => {}); event.currentTarget.textContent = 'Ⅱ'; event.currentTarget.setAttribute('aria-label', 'Pausar video'); }
    else { video.pause(); event.currentTarget.textContent = '▶'; event.currentTarget.setAttribute('aria-label', 'Reanudar video'); }
  });
  $('#audio-toggle').addEventListener('click', async (event) => {
    const video = state.currentVideo;
    video.muted = !video.muted;
    event.currentTarget.textContent = video.muted ? '♩' : '♫';
    event.currentTarget.setAttribute('aria-label', video.muted ? 'Activar audio' : 'Silenciar audio');
    if (state.audioContext?.state === 'suspended') await state.audioContext.resume();
  });
  $('#fullscreen-toggle').addEventListener('click', () => {
    if (!document.fullscreenElement) experience.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.();
  });
  $('#replay-button').addEventListener('click', () => {
    experience.classList.remove('is-finale', 'is-open', 'is-opening');
    welcome.removeAttribute('aria-hidden');
    state.started = false; state.lastScene = '';
    for (const video of [danceVideo, singVideo]) { video.pause(); video.currentTime = 0; video.style.display = 'none'; }
    state.currentVideo = danceVideo;
    $('#silhouette').style.display = '';
    $('#progress-fill').style.width = '0%';
  });
  $('#surprise-button').addEventListener('click', () => $('#music-box').classList.add('is-visible'));
  $('#close-box').addEventListener('click', () => $('#music-box').classList.remove('is-visible'));
  $('#box-art').addEventListener('click', () => {
    const box = $('#box-art');
    box.classList.add('is-open');
    $('#music-box').classList.add('is-revealed');
    $('#box-prompt').textContent = 'Para ti';
    if (sound.musicBox) { sound.musicBox.currentTime = 0; sound.musicBox.play().catch(() => {}); }
  });
})();
