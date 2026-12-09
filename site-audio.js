(() => {
  const music = new Audio('Audio & Sound Effects（网站音效）/Background Music 背景音乐看网站的学习的时候会有的音乐.mp3');
  music.loop = true;
  music.volume = 0.22;

  let enabled = localStorage.getItem('ba_music_enabled') !== 'false';
  let pausedForTutorial = false;
  const toggle = document.getElementById('musicToggleBtn');

  function renderToggle() {
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', String(enabled));
    if (toggle.classList.contains('lesson-music-toggle')) {
      toggle.textContent = enabled ? 'Music on' : 'Music off';
    } else {
      toggle.innerHTML = enabled
        ? '<i data-lucide="volume-2"></i>'
        : '<i data-lucide="volume-x"></i>';
      if (window.lucide) lucide.createIcons();
    }
  }

  function playMusic() {
    if (!enabled) return;
    music.play().catch(() => {});
  }

  renderToggle();
  playMusic();
  window.addEventListener('pointerdown', playMusic, { once: true });
  window.addEventListener('keydown', playMusic, { once: true });

  if (toggle) {
    toggle.addEventListener('click', () => {
      enabled = !enabled;
      localStorage.setItem('ba_music_enabled', String(enabled));
      if (enabled) playMusic();
      else {
        pausedForTutorial = false;
        music.pause();
      }
      renderToggle();
    });
  }

  document.querySelectorAll('[data-tutorial-link]').forEach((link) => {
    link.addEventListener('click', () => {
      if (!enabled) return;
      pausedForTutorial = true;
      music.pause();
    });
  });

  function resumeAfterTutorial() {
    if (!pausedForTutorial || !enabled) return;
    pausedForTutorial = false;
    playMusic();
  }

  window.addEventListener('focus', resumeAfterTutorial);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') resumeAfterTutorial();
  });
})();
