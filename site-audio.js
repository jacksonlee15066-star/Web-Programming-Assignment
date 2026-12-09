(() => {
  const music = new Audio('Audio & Sound Effects/background-music.mp3');
  music.loop = true;
  music.volume = 0.22;

  const musicPreferenceKey = 'ba_music_enabled_v1';
  let musicEnabled = localStorage.getItem(musicPreferenceKey) !== 'false';
  let tutorialPlaying = false;
  let youtubeTutorialPlaying = false;
  let pageActive = true;
  let musicUnavailable = false;
  let musicStarting = false;

  function updateMusicControl() {
    const button = document.getElementById('musicToggleBtn');
    if (!button) return;
    button.setAttribute('aria-pressed', String(musicEnabled));
    const label = !musicEnabled
      ? 'Turn background music on'
      : musicUnavailable
        ? 'Background music unavailable'
        : music.paused && !tutorialPlaying
          ? 'Play background music'
          : 'Turn background music off';
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  function playMusic() {
    if (!pageActive || !musicEnabled || tutorialPlaying || musicStarting || musicUnavailable) return;
    musicStarting = true;
    music.play().then(() => {
      musicStarting = false;
      if (!pageActive || !musicEnabled || tutorialPlaying) music.pause();
      updateMusicControl();
    }).catch((error) => {
      musicStarting = false;
      if (error.name !== 'NotAllowedError') {
        musicUnavailable = true;
        console.error('Background music could not play:', error);
      }
      updateMusicControl();
    });
  }

  function setMusicEnabled(enabled) {
    musicEnabled = enabled;
    localStorage.setItem(musicPreferenceKey, String(enabled));
    if (enabled) {
      musicUnavailable = false;
      playMusic();
    } else {
      music.pause();
    }
    updateMusicControl();
  }

  const musicToggleButton = document.getElementById('musicToggleBtn');
  if (musicToggleButton) {
    musicToggleButton.addEventListener('click', () => {
      if (musicEnabled && music.paused && !tutorialPlaying) {
        playMusic();
        return;
      }
      setMusicEnabled(!musicEnabled);
    });
  }

  updateMusicControl();
  playMusic();
  window.addEventListener('pagehide', () => {
    pageActive = false;
    music.pause();
  });
  window.addEventListener('pageshow', () => {
    pageActive = true;
    if (musicEnabled && !tutorialPlaying) playMusic();
    updateMusicControl();
  });
  window.addEventListener('pointerdown', (event) => {
    if (event.target.closest && event.target.closest('#musicToggleBtn')) return;
    playMusic();
  }, { once: true });
  window.addEventListener('keydown', (event) => {
    if (event.target.closest && event.target.closest('#musicToggleBtn')) return;
    playMusic();
  }, { once: true });

  function onPlayerStateChange(event) {
    if (event.data === window.YT.PlayerState.PLAYING) {
      youtubeTutorialPlaying = true;
    } else if (
      event.data === window.YT.PlayerState.PAUSED ||
      event.data === window.YT.PlayerState.ENDED
    ) {
      youtubeTutorialPlaying = false;
    }
    updateNativeVideoState();
  }

  function updateNativeVideoState() {
    const videoIsPlaying = Array.from(document.querySelectorAll('video[data-tutorial-video]'))
      .some((video) => !video.paused && !video.ended);
    tutorialPlaying = youtubeTutorialPlaying || videoIsPlaying;
    if (tutorialPlaying) {
      music.pause();
    } else playMusic();
    updateMusicControl();
  }

  window.addEventListener('ba:youtube-player-state', (event) => {
    youtubeTutorialPlaying = Boolean(event.detail && event.detail.playing);
    updateNativeVideoState();
  });

  document.addEventListener('play', (event) => {
    const video = event.target;
    if (!(video instanceof HTMLVideoElement) || !video.matches('video[data-tutorial-video]')) return;
    document.querySelectorAll('video[data-tutorial-video]').forEach((otherVideo) => {
      if (otherVideo !== video && !otherVideo.paused) otherVideo.pause();
    });
    updateNativeVideoState();
  }, true);
  document.addEventListener('pause', (event) => {
    if (event.target instanceof HTMLVideoElement && event.target.matches('video[data-tutorial-video]')) {
      updateNativeVideoState();
    }
  }, true);
  document.addEventListener('ended', (event) => {
    if (event.target instanceof HTMLVideoElement && event.target.matches('video[data-tutorial-video]')) {
      updateNativeVideoState();
    }
  }, true);

  function connectYouTubePlayers() {
    document.querySelectorAll('.youtube-lesson-player').forEach((iframe) => {
      new window.YT.Player(iframe, {
        events: {
          onStateChange: onPlayerStateChange
        }
      });
    });
  }

  if (document.querySelector('.youtube-lesson-player')) {
    if (window.location.origin !== 'null') {
      document.querySelectorAll('.youtube-lesson-player').forEach((iframe) => {
        const url = new URL(iframe.src);
        url.searchParams.set('origin', window.location.origin);
        iframe.src = url.toString();
      });
    }
    window.onYouTubeIframeAPIReady = connectYouTubePlayers;
    const apiScript = document.createElement('script');
    apiScript.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(apiScript);
  }
})();
