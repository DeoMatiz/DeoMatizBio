/* ============================================================
   script.js — вся логика страницы
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- утилиты ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const EASE = 'cubic-bezier(.18,.78,.2,1)';
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => mqReduce.matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function fmtTime(s) {
    if (!isFinite(s) || s < 0) s = 0;
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return m + ':' + String(sec).padStart(2, '0');
  }
  function cleanNick(n) { return String(n == null ? '' : n).replace(/^@+/, '').trim(); }
  function httpsOnly(u) {
    u = String(u == null ? '' : u).trim();
    return /^https:\/\//i.test(u) ? u : '';
  }
  function setText(el, t) { if (el) el.textContent = t; }

  /* ---------------- конфиг ---------------- */
  const cfg = (window.CONFIG && window.CONFIG.profile) || {};

  const profile = {
    nick: cleanNick(cfg.nick) || 'DeoMatiz',
    bio: String(cfg.bio == null ? '' : cfg.bio).trim() || '✦',
    github: httpsOnly(cfg.github),
    telegram: httpsOnly(cfg.telegram),
    discord: httpsOnly(cfg.discord),
    discordId: String(cfg.discordId == null ? '' : cfg.discordId).trim(),
    trackTitle: String(cfg.trackTitle == null ? '' : cfg.trackTitle).trim() || 'Трек',
    lyrics: Array.isArray(cfg.lyrics) ? cfg.lyrics : []
  };
  if (!profile.discord && profile.discordId) {
    profile.discord = 'https://discord.com/users/' + encodeURIComponent(profile.discordId);
  }

  /* ============================================================
     1. ЭКРАН ПРИВЕТСТВИЯ
     ============================================================ */
  const greeting = $('#greeting');
  const heroAvatar = $('#heroAvatar');
  const holder = $('#profileAvatarHolder');
  const main = $('#main');
  const nickHeading = $('#nickHeading');
  const greetingHi = $('#greetingHi');
  const greetingNick = $('#greetingNick');
  const enterBtn = $('#enterBtn');

  // буквы «Привет!» отдельными span с каскадной задержкой
  (function buildHi() {
    const text = 'Привет!';
    const frag = document.createDocumentFragment();
    Array.from(text).forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'hi__l';
      s.textContent = ch;
      s.style.setProperty('--i', i);
      frag.appendChild(s);
    });
    greetingHi.appendChild(frag);
  })();

  setText(greetingNick, '@' + profile.nick.toLowerCase());

  /* ============================================================
     2. КОНТЕНТ ОСНОВНОЙ СТРАНИЦЫ
     ============================================================ */
  setText(nickHeading, profile.nick);
  setText($('#bio'), profile.bio);
  document.title = '@' + profile.nick.toLowerCase();

  // подгоняем размер ника под ширину колонки (чтобы не было переноса «z»)
  function fitNick() {
    if (!nickHeading) return;
    const box = nickHeading.parentElement;
    if (!box || !box.clientWidth) return;
    nickHeading.style.whiteSpace = 'nowrap';
    let size = 64;
    nickHeading.style.fontSize = size + 'px';
    const max = box.clientWidth;
    let guard = 0;
    while (nickHeading.scrollWidth > max && size > 16 && guard < 300) {
      size -= 1;
      nickHeading.style.fontSize = size + 'px';
      guard++;
    }
  }

  let fitT = 0;
  window.addEventListener('resize', function () {
    clearTimeout(fitT);
    fitT = window.setTimeout(fitNick, 150);
  });

  /* ---------------- иконки ---------------- */
  const ICONS = {
    github:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
    telegram:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.26-1.91.178-.184 3.247-2.977 3.307-3.23.01-.04.02-.196-.074-.196-.093 0-.196.084-.29.148-.094.065-1.581 1.0-4.463 2.958-.422.29-.803.43-1.144.422-.376-.008-1.1-.213-1.638-.42-.66-.257-1.185-.393-1.14-.83.023-.227.344-.46.965-.696 3.773-1.644 6.29-2.727 7.548-3.253 3.594-1.494 4.34-1.754 4.826-1.762z"/></svg>',
    discord:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.6 12.6 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.05-.32 13.58.1 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.1 14.1 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.011c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .079.01c.12.099.246.198.373.292a.077.077 0 0 1-.007.128 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.419 0 1.334-.956 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.175 1.096 2.157 2.419 0 1.334-.947 2.419-2.157 2.419z"/></svg>'
  };

  /* ---------------- список ссылок ---------------- */
  (function buildLinks() {
    const links = $('#links');
    const items = [];
    if (profile.github) items.push({ href: profile.github, label: 'GitHub', icon: ICONS.github });
    if (profile.telegram) items.push({ href: profile.telegram, label: 'Telegram', icon: ICONS.telegram });
    if (profile.discord) items.push({ href: profile.discord, label: 'Discord', icon: ICONS.discord });

    items.forEach(({ href, label, icon }) => {
      const a = document.createElement('a');
      a.className = 'link';
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', label + ' — открыть в новой вкладке');

      const ico = document.createElement('span');
      ico.className = 'link__ico';
      ico.setAttribute('aria-hidden', 'true');
      ico.innerHTML = icon; // статичная иконка из нашего кода, не пользовательские данные
      a.appendChild(ico);

      const name = document.createElement('span');
      name.className = 'link__name';
      name.textContent = label; // текст — только через textContent
      a.appendChild(name);

      if (label === 'Discord') {
        const st = document.createElement('span');
        st.className = 'link__status';
        const dt = document.createElement('span');
        dt.className = 'dot dot--offline';
        dt.id = 'discordDot';
        dt.setAttribute('aria-hidden', 'true');
        st.appendChild(dt);
        const tx = document.createElement('span');
        tx.className = 'link__status-text';
        tx.id = 'discordSub';
        tx.textContent = '…';
        st.appendChild(tx);
        a.appendChild(st);
      } else if (label === 'Telegram') {
        const st = document.createElement('span');
        st.className = 'link__status';
        const dt = document.createElement('span');
        dt.className = 'dot dot--offline';
        dt.setAttribute('aria-hidden', 'true');
        st.appendChild(dt);
        const tx = document.createElement('span');
        tx.className = 'link__status-text';
        tx.textContent = 'был(а) недавно';
        st.appendChild(tx);
        a.appendChild(st);
      }

      const arrow = document.createElement('span');
      arrow.className = 'link__arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      a.appendChild(arrow);

      links.appendChild(a);
    });
  })();

  /* ============================================================
     3. ЗАПУСК (клик по экрану приветствия)
     ============================================================ */
  let entered = false;

  function enter() {
    if (entered) return;
    entered = true;

    // 1) запускаем музыку (жест пользователя снимает блокировку автоплея)
    tryPlay();

    // 2) прячем приветствие и показываем основную страницу
    greeting.classList.add('is-hidden');
    main.hidden = false;

    // подгоняем ник под колонку (после загрузки шрифта и отрисовки)
    window.setTimeout(fitNick, 0);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitNick).catch(function () {});
    }

    // 3) FLIP-перелёт аватара на место в карточке
    flipAvatar();

    // 4) фокус на заголовок с ником
    window.setTimeout(() => {
      try { nickHeading.focus({ preventScroll: false }); } catch (e) { nickHeading.focus(); }
    }, reduced() ? 0 : 700);

    window.setTimeout(() => { greeting.setAttribute('aria-hidden', 'true'); }, 720);
  }

  greeting.addEventListener('click', enter);
  enterBtn.addEventListener('click', (e) => { e.stopPropagation(); enter(); });
  greeting.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(); }
  });

  greeting.setAttribute('tabindex', '0');
  greeting.setAttribute('role', 'button');

  function flipAvatar() {
    if (!heroAvatar || !holder) return;

    const first = heroAvatar.getBoundingClientRect();
    holder.appendChild(heroAvatar);
    heroAvatar.classList.remove('avatar--large');
    heroAvatar.classList.add('avatar--profile');
    const last = heroAvatar.getBoundingClientRect();

    if (reduced() || !heroAvatar.animate) return;

    const dx = first.left - last.left;
    const dy = first.top - last.top;
    const scale = first.width / (last.width || 1);

    heroAvatar.style.transformOrigin = 'top left';
    const anim = heroAvatar.animate(
      [
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')' },
        { transform: 'translate(0,0) scale(1)' }
      ],
      { duration: 860, easing: EASE, fill: 'both' }
    );
    anim.onfinish = function () {
      heroAvatar.style.transformOrigin = '';
    };
  }

  /* ============================================================
     4. ПЛЕЕР
     ============================================================ */
  const audio = $('#audio');
  const playBtn = $('#playBtn');
  const muteBtn = $('#muteBtn');
  const volIco = $('#volIco');
  const volume = $('#volume');
  const volVal = $('#volVal');
  const eq = $('#eq');
  const statusText = $('#statusText');
  const trackEl = $('#track');
  const trackFill = $('#trackFill');
  const trackThumb = $('#trackThumb');
  const trackTip = $('#trackTip');
  const curTime = $('#curTime');
  const durTime = $('#durTime');
  const playerError = $('#playerError');
  const vinyl = $('#vinyl');
  const vinylRings = $('#vinylRings');
  const vinylBeat = $('#vinylBeat');

  // биты трека (из beats.js) — кольцо бьёт строго в бит
  const beats = (window.BEATS || []).slice();
  let beatPtr = 0;

  setText($('#trackTitle'), profile.trackTitle);

  const state = { volume: 0.5, muted: false, lastVolume: 0.5, ready: false };

  // Есть ли «настоящий» hover (мышь/трекпад). На тач-экранах подсказку не показываем.
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---- иконки плеера ---- */
  const SVG_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.87l11.14-6.86a1 1 0 0 0 0-1.74L9.5 4.27A1 1 0 0 0 8 5.14z"/></svg>';
  const SVG_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>';
  const SVG_VOL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h3l5-4v14l-5-4H4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const SVG_MUTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h3l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  playBtn.innerHTML = SVG_PLAY;
  muteBtn.innerHTML = SVG_VOL;
  volIco.innerHTML = SVG_VOL;

  function pop(el) {
    if (reduced()) return;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }

  /* ---- Web Audio: громкость + анализатор для bass-волн ----
     На file:// граф не строим: MediaElementSource там даёт тишину. */
  let audioCtx = null, gainNode = null, mediaSource = null, analyser = null;
  let freqData = null, graphTried = false, graphOK = false;
  const isFileProto = location.protocol === 'file:';

  function ensureGraph() {
    if (graphTried) return graphOK;
    graphTried = true;
    if (isFileProto) return false; // иначе локально звук может пропасть
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      audioCtx = new AC();
      mediaSource = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.82;
      gainNode = audioCtx.createGain();
      gainNode.gain.value = state.muted ? 0 : state.volume;
      mediaSource.connect(analyser);
      analyser.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
      graphOK = true;
    } catch (e) {
      audioCtx = gainNode = mediaSource = analyser = null;
      freqData = null;
      graphOK = false;
    }
    return graphOK;
  }

  function applyAudio() {
    const eff = state.muted ? 0 : state.volume;
    if (graphOK && gainNode) {
      gainNode.gain.value = eff;
      try { audio.volume = 1; } catch (e) {}
      audio.muted = false;
    } else {
      try { audio.volume = eff; } catch (e) {}
      audio.muted = state.muted;
    }
  }

  /* Единая синхронизация UI громкости.
     В «беззвучном» ползунок уезжает на 0 и в % показывается 0%,
     а реальный уровень хранится в state.volume, чтобы вернуть его обратно. */
  function syncVolumeUI() {
    const shown = state.muted ? 0 : state.volume;
    volume.value = String(Math.round(shown * 100));
    volVal.textContent = Math.round(shown * 100) + '%';

    const silent = state.muted || state.volume === 0;
    const icon = silent ? SVG_MUTE : SVG_VOL;
    muteBtn.innerHTML = icon;
    volIco.innerHTML = icon;
    muteBtn.setAttribute('aria-pressed', String(state.muted));
    muteBtn.setAttribute('aria-label', state.muted ? 'Включить звук' : 'Выключить звук');
  }

  // userDriven = true — пользователь сам тронул ползунок:
  // это автоматически снимает «беззвучный» и обновляет запомненный уровень.
  function setVolume(v, userDriven) {
    v = clamp(v, 0, 1);
    state.volume = v;
    if (v > 0) state.lastVolume = v;
    if (userDriven) state.muted = false;
    applyAudio();
    syncVolumeUI();
  }

  /* громкость 50% при каждом заходе */
  setVolume(0.5);

  volume.addEventListener('input', function () {
    setVolume(Number(volume.value) / 100, true);
  });

  // на некоторых мобильных браузерах ползунок отдаёт change без input — страхуемся
  volume.addEventListener('change', function () {
    setVolume(Number(volume.value) / 100, true);
  });

  muteBtn.addEventListener('click', function () {
    if (state.muted) {
      // выключаем «беззвучный»: возвращаем уровень, который стоял до него
      state.muted = false;
      if (state.volume === 0) state.volume = state.lastVolume || 0.5;
    } else {
      // уходим в «беззвучный»: запоминаем текущий уровень
      if (state.volume > 0) state.lastVolume = state.volume;
      state.muted = true;
    }
    applyAudio();
    syncVolumeUI();
    pop(muteBtn);
  });

  /* ---- play / pause ---- */
  function updatePlayUI() {
    const playing = !audio.paused && !audio.ended;
    playBtn.innerHTML = playing ? SVG_PAUSE : SVG_PLAY;
    playBtn.setAttribute('aria-label', playing ? 'Пауза' : 'Воспроизвести');
    setText(statusText, playing ? 'Сейчас играет' : 'На паузе');
    eq.classList.toggle('is-paused', !playing);
    if (vinyl) vinyl.classList.toggle('is-on', playing);
    if (!playing) { relaxWaves(); }
  }

  function tryPlay() {
    ensureGraph();
    applyAudio(); // если граф поднялся — audio.volume станет 1, громкость пойдёт через gain
    if (audioCtx && audioCtx.state === 'suspended') { audioCtx.resume().catch(function () {}); }
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () { playerError.hidden = false; });
    }
  }

  playBtn.addEventListener('click', function () {
    if (audio.paused || audio.ended) { tryPlay(); } else { audio.pause(); }
    pop(playBtn);
  });

  audio.addEventListener('play', updatePlayUI);
  audio.addEventListener('pause', updatePlayUI);
  audio.addEventListener('ended', updatePlayUI);
  audio.addEventListener('error', function () { playerError.hidden = false; });
  audio.addEventListener('loadedmetadata', function () {
    durTime.textContent = fmtTime(audio.duration);
    state.ready = true;
  });

  /* ---- перемотка + таймлайн ---- */
  let seeking = false;

  function ratioFromEvent(e) {
    const r = trackEl.getBoundingClientRect();
    return clamp((e.clientX - r.left) / (r.width || 1), 0, 1);
  }
  function seekTo(ratio) {
    if (isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = ratio * audio.duration;
      paintProgress(ratio * 100);
      updateLyrics(audio.currentTime);
    }
  }
  function paintProgress(pct) {
    pct = clamp(pct, 0, 100);
    trackFill.style.width = pct + '%';
    trackThumb.style.left = pct + '%';
    trackEl.setAttribute('aria-valuenow', String(Math.round(pct)));
  }
  function hoverTip(e) {
    if (!canHover) return; // на тач-экранах подсказка выглядела как «квадратик»
    const ratio = ratioFromEvent(e);
    trackTip.textContent = fmtTime(ratio * (audio.duration || 0));
    const left = ratio * trackEl.getBoundingClientRect().width;
    trackTip.style.left = left + 'px';
    trackTip.classList.add('is-on');
  }

  trackEl.addEventListener('pointerdown', function (e) {
    seeking = true;
    try { trackEl.setPointerCapture(e.pointerId); } catch (err) {}
    seekTo(ratioFromEvent(e));
  });
  trackEl.addEventListener('pointermove', function (e) {
    hoverTip(e);
    if (seeking) seekTo(ratioFromEvent(e));
  });
  trackEl.addEventListener('pointerup', function (e) {
    seeking = false;
    try { trackEl.releasePointerCapture(e.pointerId); } catch (err) {}
  });
  trackEl.addEventListener('pointerleave', function () {
    trackTip.classList.remove('is-on');
  });
  trackEl.addEventListener('keydown', function (e) {
    if (!isFinite(audio.duration)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); seekTo(clamp((audio.currentTime + 5) / audio.duration, 0, 1)); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); seekTo(clamp((audio.currentTime - 5) / audio.duration, 0, 1)); }
  });
  audio.addEventListener('seeked', function () { updateLyrics(audio.currentTime); });

  /* ============================================================
     5. СИНХРОННЫЙ ТЕКСТ ПЕСНИ
     ============================================================ */
  const lyricsEl = $('#lyrics');
  let lines = [];

  function buildLyrics() {
    lyricsEl.textContent = '';
    lines = [];
    if (!profile.lyrics.length) { lyricsEl.classList.add('is-empty'); return; }

    const raw = profile.lyrics
      .filter(function (l) { return Array.isArray(l) && l.length >= 2; })
      .map(function (l) {
        return {
          start: Number(l[0]) || 0,
          text: String(l[1] == null ? '' : l[1]),
          offs: Array.isArray(l[2]) ? l[2] : [],
          end: Number(l[3]) || 0
        };
      })
      .sort(function (a, b) { return a.start - b.start; });

    raw.forEach(function (line, idx) {
      const next = raw[idx + 1];
      const lineEnd = (line.end > line.start) ? line.end : (next ? next.start : line.start + 4);

      const row = document.createElement('span');
      row.className = 'ly-row';
      row.style.display = 'inline-flex';
      row.style.flexWrap = 'wrap';
      row.style.justifyContent = 'center';

      const tokens = line.text.length ? line.text.split(/\s+/) : [''];
      const n = tokens.length;

      function wordStart(i) {
        if (typeof line.offs[i] === 'number') return line.start + line.offs[i];
        return line.start + (lineEnd - line.start) * (i / n);
      }
      function wordEnd(i) {
        let e;
        if (typeof line.offs[i + 1] === 'number') e = line.start + line.offs[i + 1];
        else if (i + 1 < n) e = wordStart(i + 1);
        else e = lineEnd;
        return Math.max(e, wordStart(i) + 0.16);
      }

      const words = tokens.map(function (tok, i) {
        const w = document.createElement('span');
        w.className = 'ly';
        if (tok === '') {
          w.classList.add('ly--star');
          w.textContent = '✦';
        } else {
          // "|" = растяжка/нарезка: на экране не показывается, но разбивает слово
          tok.split('|').forEach(function (part) {
            if (!part) return;
            const s = document.createElement('span');
            s.className = 'ly__s';
            s.textContent = part;
            w.appendChild(s);
          });
        }
        const rec = { el: w, start: wordStart(i), end: wordEnd(i) };
        row.appendChild(w);
        return rec;
      });

      row.style.display = 'none'; // показывается только активная строка
      lyricsEl.appendChild(row);
      lines.push({ row: row, start: line.start, end: lineEnd, words: words });
    });
  }

  buildLyrics();

  function easeOut(t) { return 1 - Math.pow(1 - t, 2.2); } // «замедление» к концу длинных нот

  // какую долю окна слова занимает «прерывание» (пауза на пробеле)
  const WORD_PAUSE = 0.25;

  let currentLine = -1;

  // импульс кольца на пластинке (строго в бит)
  function beatVinyl() {
    if (!vinylBeat || reduced()) return;
    vinylBeat.animate(
      [
        { transform: 'scale(1)', opacity: .6 },
        { transform: 'scale(1.35)', opacity: 0 }
      ],
      { duration: 420, easing: EASE }
    );
  }

  // пульс кольца по битам трека (beats.js)
  function updateBeats(t) {
    if (!beats.length) return;
    if (beatPtr > 0 && t < beats[beatPtr - 1] - 0.3) beatPtr = 0; // перемотка назад / луп
    while (beatPtr < beats.length && beats[beatPtr] <= t) {
      if (t - beats[beatPtr] < 0.25) beatVinyl();
      beatPtr++;
    }
  }

  function updateLyrics(time) {
    if (!lines.length) return;

    // ищем активную строку
    let active = -1;
    for (let i = 0; i < lines.length; i++) {
      const L = lines[i];
      const from = L.start - 0.25;
      const to = L.end + 0.35;
      if (time >= from && time < to) { active = i; break; }
      if (time < from) break;
    }

    if (active !== currentLine) {
      if (currentLine >= 0 && lines[currentLine]) {
        lines[currentLine].row.style.display = 'none';
      }
      if (active >= 0) {
        lines[active].row.style.display = 'inline-flex';
        // перезапуск каскада появления слов
        lines[active].words.forEach(function (w, i) {
          w.el.classList.remove('is-on');
          w.el.style.transitionDelay = reduced() ? '0ms' : (i * 60) + 'ms';
          void w.el.offsetWidth;
          w.el.classList.add('is-on');
        });
      }
      currentLine = active;
    }

    if (active < 0) return;

    // одна заливка на строку: слово заполняется за (1 - WORD_PAUSE) своего
    // окна, затем фронт на WORD_PAUSE «замирает» — прерывание на пробеле
    // перед следующим словом. Никаких измерений пикселей — только время.
    lines[active].words.forEach(function (w) {
      const dur = Math.max(0.001, w.end - w.start);
      const moveEnd = w.end - dur * WORD_PAUSE;
      let p = (time - w.start) / Math.max(0.05, moveEnd - w.start);
      p = p < 0 ? 0 : (p > 1 ? 1 : p);
      const eased = easeOut(p);
      w.el.style.setProperty('--sung', p.toFixed(3));
      w.el.style.setProperty('--light', (eased * 1.35 - 0.35).toFixed(3));
    });
  }

  /* ============================================================
     5b. ВОЛНЫ ОТ ПЛАСТИНКИ (реакция на бас и общий уровень звука)
     ============================================================ */
  let smoothBass = 0, prevBass = 0, lastRingAt = 0;

  function spawnRing(strength) {
    if (!vinylRings || reduced()) return;
    const ring = document.createElement('span');
    ring.className = 'vinyl__ring';
    vinylRings.appendChild(ring);
    const dur = 760 + 520 * strength;
    const anim = ring.animate(
      [
        { transform: 'scale(.55)', opacity: (0.15 + 0.55 * strength).toFixed(3) },
        { transform: 'scale(' + (2.0 + 0.9 * strength).toFixed(3) + ')', opacity: 0 }
      ],
      { duration: dur, easing: EASE }
    );
    anim.onfinish = function () { ring.remove(); };
  }

  function sampleBass() {
    // реальный бас из анализатора (когда Web Audio-граф доступен)
    if (graphOK && analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      const n = freqData.length;
      const lowEnd = Math.max(2, Math.round(n * 0.02)); // первые ~2% бинов ≈ низ
      let low = 0;
      for (let i = 0; i < lowEnd; i++) low += freqData[i];
      low /= lowEnd;
      let all = 0;
      for (let i = 0; i < n; i += 2) all += freqData[i];
      all /= Math.ceil(n / 2);
      return { bass: low / 255, level: all / 255 };
    }
    // file:// или нет AudioContext — синтетический пульс по времени трека
    const tt = audio.currentTime || 0;
    const beat = Math.pow(Math.max(0, Math.sin(tt * Math.PI * 2 * 1.4)), 3); // ~84 BPM
    return { bass: 0.18 + 0.6 * beat, level: 0.25 + 0.4 * beat };
  }

  function updateWaves(now) {
    if (!vinyl) return;
    const playing = !audio.paused && !audio.ended;

    let raw = 0;
    if (playing) {
      const s = sampleBass();
      raw = Math.min(1, s.bass * 0.75 + s.level * 0.35);
    }
    // сглаживание: быстрый подъём, плавный спад — как у сабвуфера
    smoothBass += (raw - smoothBass) * (raw > smoothBass ? 0.5 : 0.09);
    vinyl.style.setProperty('--bass', smoothBass.toFixed(3));

    // выпуск волны на «пиках» баса
    if (playing && smoothBass > prevBass + 0.05 && smoothBass > 0.16 && now - lastRingAt > 130) {
      lastRingAt = now;
      spawnRing(Math.min(1, smoothBass));
    }
    prevBass = smoothBass;
  }

  function relaxWaves() {
    smoothBass = 0;
    prevBass = 0;
    if (vinyl) vinyl.style.setProperty('--bass', '0');
  }

  /* ============================================================
     6. ЦИКЛ ОТРИСОВКИ (rAF)
     ============================================================ */
  function frame(now) {
    window.requestAnimationFrame(frame);
    const t = audio.currentTime || 0;
    const d = audio.duration;
    if (isFinite(d) && d > 0) {
      const pct = (t / d) * 100;
      if (!seeking) {
        paintProgress(pct);
        curTime.textContent = fmtTime(t);
      }
    }
    if (!audio.paused && !audio.ended) {
      updateLyrics(t);
      updateBeats(t);
    }
    updateWaves(now || performance.now());
  }
  window.requestAnimationFrame(frame);

  /* ============================================================
     7. ЗАГОЛОВОК ВКЛАДКИ (печатная машинка)
     ============================================================ */
  (function titleTyper() {
    const full = '@' + profile.nick.toLowerCase();
    let glyphs;
    try {
      if (window.Intl && Intl.Segmenter) {
        const seg = new Intl.Segmenter('ru', { granularity: 'grapheme' });
        glyphs = Array.from(seg.segment(full), function (s) { return s.segment; });
      }
    } catch (e) {}
    if (!glyphs) glyphs = Array.from(full);

    const TYPE_MS = 260, HOLD_MS = 1800, ERASE_MS = 140, GAP_MS = 600;
    let printed = 0, phase = 'type', acc = 0, last = Date.now();

    function paint() {
      document.title = glyphs.slice(0, printed).join('') || '\u200b';
    }

    function tick() {
      const now = Date.now();
      acc += now - last;
      last = now;

      if (phase === 'type') {
        if (acc >= TYPE_MS) {
          acc = 0;
          printed++;
          paint();
          if (printed >= glyphs.length) { printed = glyphs.length; phase = 'hold'; }
        }
      } else if (phase === 'hold') {
        if (acc >= HOLD_MS) { acc = 0; phase = 'erase'; }
      } else if (phase === 'erase') {
        if (acc >= ERASE_MS) {
          acc = 0;
          printed--;
          paint();
          if (printed <= 0) { printed = 0; phase = 'gap'; }
        }
      } else {
        if (acc >= GAP_MS) { acc = 0; phase = 'type'; }
      }
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  })();

  /* ============================================================
     8. DISCORD-СТАТУС (Lanyard)
     ============================================================ */
  (function discordStatus() {
    const dot = $('#discordDot');
    if (!dot || !profile.discordId) return;
    const subEl = $('#discordSub');

    const LABELS = { online: 'В сети', idle: 'Не активен', dnd: 'Не беспокоить', offline: 'Не в сети' };
    const WS_URL = 'wss://api.lanyard.rest/socket';
    const REST = 'https://api.lanyard.rest/v1/users/' + encodeURIComponent(profile.discordId);

    let ws = null;
    let hb = null;
    let poll = null;
    let backoff = 3000;
    let alive = true;
    let gotData = false;

    function show(d) {
      if (!d) return;
      const status = d.discord_status || 'offline';
      dot.className = 'dot dot--' + status;
      setText(subEl, LABELS[status] || 'Не в сети');
      gotData = true;
    }

    function renderFromActivity(d) {
      const act = d && d.activities && d.activities.length ? d.activities[d.activities.length - 1] : null;
      if (act && act.name) {
        const extra = act.details || act.state;
        setText(subEl, (LABELS[d.discord_status] || 'Не в сети') + (extra ? ' · ' + extra : ''));
      }
    }

    /* --- WebSocket --- */
    function connect() {
      if (!alive) return;
      try {
        ws = new WebSocket(WS_URL);
      } catch (e) { scheduleReconnect(); return; }

      ws.onopen = function () { backoff = 3000; };

      ws.onmessage = function (ev) {
        let msg;
        try { msg = JSON.parse(ev.data); } catch (e) { return; }

        if (msg.op === 1) {
          const interval = (msg.d && msg.d.heartbeat_interval) || 30000;
          startHeartbeat(interval);
          try {
            ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: profile.discordId } }));
          } catch (e) {}
        } else if (msg.op === 0) {
          show(msg.d);
          renderFromActivity(msg.d);
          stopPolling();
        }
      };

      ws.onerror = function () { try { ws.close(); } catch (e) {} };
      ws.onclose = function () {
        stopHeartbeat();
        if (alive) scheduleReconnect();
      };
    }

    function startHeartbeat(interval) {
      stopHeartbeat();
      hb = window.setInterval(function () {
        if (ws && ws.readyState === 1) {
          try { ws.send(JSON.stringify({ op: 3 })); } catch (e) {}
        }
      }, interval);
    }
    function stopHeartbeat() { if (hb) { clearInterval(hb); hb = null; } }

    function scheduleReconnect() {
      if (!alive) return;
      // пока сокет не поднялся — держим REST-фолбэк
      startPolling();
      window.setTimeout(function () {
        backoff = Math.min(backoff * 2, 30000); // 3 -> 6 -> 12 -> 24 -> 30 c
        connect();
      }, backoff);
    }

    /* --- REST-фолбэк (таймаут 8 c) --- */
    function fetchOnce() {
      const ctrl = ('AbortController' in window) ? new AbortController() : null;
      const timer = window.setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
      fetch(REST, ctrl ? { signal: ctrl.signal, cache: 'no-store' } : { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (json) {
          if (json && json.success && json.data) {
            show(json.data);
            renderFromActivity(json.data);
          }
        })
        .catch(function () {})
        .then(function () { clearTimeout(timer); });
    }
    function startPolling() {
      if (poll) return;
      fetchOnce();
      poll = window.setInterval(fetchOnce, 15000);
    }
    function stopPolling() { if (poll) { clearInterval(poll); poll = null; } }

    /* --- жизненный цикл вкладки --- */
    function shutdown() {
      alive = false;
      stopHeartbeat();
      stopPolling();
      if (ws) { try { ws.onclose = null; ws.close(); } catch (e) {} ws = null; }
    }
    function boot() {
      alive = true;
      backoff = 3000;
      startPolling();
      connect();
    }

    window.addEventListener('pagehide', shutdown);
    window.addEventListener('pageshow', function () { if (!alive) boot(); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && !alive) boot();
      if (document.visibilityState === 'hidden') shutdown();
    });

    boot();
  })();
})();
