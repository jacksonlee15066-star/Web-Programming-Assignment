document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) lucide.createIcons();

  const toastBox = document.getElementById('toastBox');
  function showToast(msg) {
    toastBox.textContent = msg;
    toastBox.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toastBox.classList.remove('show'), 2600);
  }

  // 1. 隐藏式侧边栏（默认隐藏，点三横线 ☰ 打开）
  const slideDrawer = document.getElementById('slideDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');

  function openDrawer() {
    slideDrawer.classList.add('open');
    drawerBackdrop.classList.add('open');
  }

  function closeDrawer() {
    slideDrawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
  }

  document.getElementById('openDrawerBtn').addEventListener('click', openDrawer);
  document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', closeDrawer);
  document.querySelectorAll('[data-close-drawer]').forEach((el) => {
    el.addEventListener('click', closeDrawer);
  });

  // 2. Google 登录
  const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
  const authGate = document.getElementById('authGate');

  function applyUserSession(user) {
    if (!user || !user.name) {
      authGate.classList.remove('hidden');
      return;
    }
    localStorage.setItem('ba_user_v5', JSON.stringify(user));
    authGate.classList.add('hidden');
    const initials = user.name.trim().split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase() || 'G';
    document.getElementById('userAvatar').textContent = initials;
    document.getElementById('userDisplayName').textContent = user.name;
  }

  function parseJwt(token) {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64).split('').map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
    );
    return JSON.parse(jsonPayload);
  }

  window.addEventListener('load', () => {
    if (window.google && google.accounts && google.accounts.id && !GOOGLE_CLIENT_ID.startsWith('YOUR_')) {
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (res) => {
          const payload = parseJwt(res.credential);
          applyUserSession({ name: payload.name, email: payload.email });
          showToast(`Signed in as ${payload.name}`);
        }
      });
      google.accounts.id.renderButton(document.getElementById('googleBtnContainer'), {
        theme: 'outline',
        size: 'large',
        width: 310
      });
    }
  });

  document.getElementById('fallbackSignInBtn').addEventListener('click', () => {
    const name = document.getElementById('fallbackName').value.trim() || 'Vei Sze';
    applyUserSession({ name, email: `${name.toLowerCase().replace(/\s+/g, '.')}@gmail.com` });
    showToast(`Signed in as ${name}`);
  });

  document.getElementById('topProfileBtn').addEventListener('click', () => {
    const u = JSON.parse(localStorage.getItem('ba_user_v5') || 'null');
    openInfoModal(
      'Google Account',
      `<p><b>Name:</b> ${u?.name || 'Guest'}</p>
       <p><b>Email:</b> ${u?.email || 'Not set'}</p>`
    );
  });

  applyUserSession(JSON.parse(localStorage.getItem('ba_user_v5') || 'null'));

  // 3. 自动进度（初始 0%，完成任务自动加分，不重复计分）
  const TOTAL_TASKS = 6;
  let completedTasks = JSON.parse(localStorage.getItem('ba_done_tasks_v5') || '[]');
  let progress = Number(localStorage.getItem('ba_progress_v5') || '0');

  function renderProgress() {
    progress = Math.max(0, Math.min(100, progress));
    localStorage.setItem('ba_progress_v5', String(progress));
    localStorage.setItem('ba_done_tasks_v5', JSON.stringify(completedTasks));

    document.getElementById('ringChart').style.setProperty('--pct', progress);
    document.getElementById('ringPercentLabel').textContent = `${progress}%`;
    document.getElementById('ringSubbarFill').style.width = `${progress}%`;
    document.getElementById('completedTasksCount').textContent = `${completedTasks.length} / ${TOTAL_TASKS} Tasks`;
  }

  function autoCompleteRequirement(taskId, gainPercent, label) {
    if (completedTasks.includes(taskId)) {
      showToast(`"${label}" already completed`);
      return;
    }
    completedTasks.push(taskId);
    progress = Math.min(100, progress + gainPercent);
    renderProgress();
    showToast(`✓ ${label} (+${gainPercent}%) → Progress: ${progress}%`);
  }

  renderProgress();

  // 4. 视频弹窗（播放完或点击 Complete Video 自动加进度）
  const videoModal = document.getElementById('videoModal');
  let activeVideoTask = null;
  let simTimer = null;
  let simPct = 0;
  let isPlaying = false;

  function stopSimVideo() {
    isPlaying = false;
    if (simTimer) {
      clearInterval(simTimer);
      simTimer = null;
    }
    const playBtn = document.getElementById('togglePlaySimBtn');
    if (playBtn) playBtn.innerHTML = `<i data-lucide="play"></i> Play Video`;
    if (window.lucide) lucide.createIcons();
  }

  function openVideoModal(taskObj) {
    stopSimVideo();
    simPct = 0;
    activeVideoTask = taskObj;

    document.getElementById('videoModalCourse').textContent = taskObj.course;
    document.getElementById('videoModalTitle').textContent = taskObj.lesson;
    document.getElementById('videoPlaceholderDesc').textContent =
      `Video slot for "${taskObj.lesson}". Play to watch or click Complete Video to record progress.`;
    document.getElementById('videoGainLabel').textContent = `+${taskObj.gain}%`;
    document.getElementById('videoSimProgress').style.width = '0%';
    document.getElementById('videoTimerLabel').textContent = '00:00 / 05:00';

    videoModal.classList.add('open');
    if (window.lucide) lucide.createIcons();
  }

  function closeVideoModal() {
    stopSimVideo();
    videoModal.classList.remove('open');
  }

  document.getElementById('closeVideoModalBtn').addEventListener('click', closeVideoModal);
  videoModal.addEventListener('click', (e) => {
    if (e.target === videoModal) closeVideoModal();
  });

  document.getElementById('togglePlaySimBtn').addEventListener('click', () => {
    if (!activeVideoTask) return;
    isPlaying = !isPlaying;
    const btn = document.getElementById('togglePlaySimBtn');

    if (isPlaying) {
      btn.textContent = 'Pause';
      simTimer = setInterval(() => {
        simPct += 10;
        document.getElementById('videoSimProgress').style.width = `${Math.min(100, simPct)}%`;
        const sec = Math.floor((Math.min(100, simPct) / 100) * 300);
        const mm = String(Math.floor(sec / 60)).padStart(2, '0');
        const ss = String(sec % 60).padStart(2, '0');
        document.getElementById('videoTimerLabel').textContent = `${mm}:${ss} / 05:00`;

        if (simPct >= 100) {
          stopSimVideo();
          autoCompleteRequirement(
            activeVideoTask.task,
            activeVideoTask.gain,
            `Watched ${activeVideoTask.course}`
          );
        }
      }, 250);
    } else {
      stopSimVideo();
    }
  });

  document.getElementById('completeVideoBtn').addEventListener('click', () => {
    if (!activeVideoTask) return;
    const t = activeVideoTask;
    closeVideoModal();
    autoCompleteRequirement(t.task, t.gain, `Watched ${t.course}`);
  });

  document.querySelectorAll('.media-play-btn, .arrow-circle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openVideoModal({
        task: btn.dataset.task,
        gain: Number(btn.dataset.gain || 10),
        course: btn.dataset.course,
        lesson: btn.dataset.lesson
      });
    });
  });

  const taskSequence = [
    { task: 'video_fundamentals', gain: 10, course: 'Blender Fundamentals', lesson: 'Lesson 1: Interface & Basic Tools' },
    { task: 'video_modelling', gain: 15, course: '3D Modelling', lesson: 'Lesson 2: Creating 3D Objects Step by Step' },
    { task: 'video_materials', gain: 15, course: 'Materials & Texturing', lesson: 'Lesson 3: Colour, Texture & Realistic Materials' },
    { task: 'video_animation', gain: 20, course: '3D Animation', lesson: 'Lesson 4: Keyframes & Bringing Models to Life' },
    { task: 'quiz_basics', gain: 20, course: 'Blender Quiz', lesson: 'Core Blender Knowledge Check' },
    { task: 'workflow_check', gain: 20, course: 'Workflow Check', lesson: 'Completed Core Learning Path' }
  ];

  function launchNextRequirement() {
    const next = taskSequence.find((item) => !completedTasks.includes(item.task)) || taskSequence[0];
    if (next.task === 'quiz_basics') {
      openQuizModal();
    } else if (next.task === 'workflow_check') {
      autoCompleteRequirement('workflow_check', 20, 'Completed Core Learning Path');
    } else {
      openVideoModal(next);
    }
  }

  document.getElementById('heroStartBtn').addEventListener('click', launchNextRequirement);
  document.getElementById('continueLearningBtn').addEventListener('click', launchNextRequirement);

  // 5. Quiz 与信息弹窗
  const infoModal = document.getElementById('infoModal');
  function openInfoModal(title, html) {
    document.getElementById('infoModalTitle').textContent = title;
    document.getElementById('infoModalBody').innerHTML = html;
    infoModal.classList.add('open');
  }
  document.getElementById('closeInfoModalBtn').addEventListener('click', () => infoModal.classList.remove('open'));
  document.getElementById('closeInfoDoneBtn').addEventListener('click', () => infoModal.classList.remove('open'));
  infoModal.addEventListener('click', (e) => {
    if (e.target === infoModal) infoModal.classList.remove('open');
  });

  function openQuizModal() {
    openInfoModal(
      'Blender Knowledge Quiz (+20% Auto Progress)',
      `<p><b>Question:</b> Which key switches Blender between Object Mode and Edit Mode?</p>
       <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px;">
         <button type="button" class="btn btn-cream q-choice" data-correct="true">A. Tab</button>
         <button type="button" class="btn btn-cream q-choice" data-correct="false">B. Shift + Space</button>
         <button type="button" class="btn btn-cream q-choice" data-correct="false">C. Ctrl + Alt + S</button>
       </div>
       <p id="qResultText" style="margin-top:8px;font-weight:700;"></p>`
    );

    document.querySelectorAll('.q-choice').forEach((choice) => {
      choice.addEventListener('click', () => {
        const resEl = document.getElementById('qResultText');
        if (choice.dataset.correct === 'true') {
          resEl.style.color = '#2b6647';
          resEl.textContent = 'Correct! Progress updated automatically.';
          autoCompleteRequirement('quiz_basics', 20, 'Passed Blender Quiz');
        } else {
          resEl.style.color = '#b91c1c';
          resEl.textContent = 'Not quite — try Tab!';
        }
      });
    });
  }

  document.getElementById('drawerQuizBtn').addEventListener('click', () => {
    closeDrawer();
    openQuizModal();
  });

  document.getElementById('drawerChecklistBtn').addEventListener('click', () => {
    closeDrawer();
    const html = taskSequence
      .map((t) => `<p>${completedTasks.includes(t.task) ? '✅' : '⬜'} <b>${t.course}</b> (+${t.gain}%)</p>`)
      .join('');
    openInfoModal('Progress Requirements', html);
  });

  document.getElementById('drawerResetBtn').addEventListener('click', () => {
    closeDrawer();
    completedTasks = [];
    progress = 0;
    renderProgress();
    showToast('Progress reset to 0%');
  });

  document.getElementById('topCommunityBtn').addEventListener('click', () => {
    openInfoModal('Community', '<p>Community discussion hub ready for GitHub deployment.</p>');
  });

  document.getElementById('topAboutBtn').addEventListener('click', () => {
    openInfoModal('About Blender Academy', '<p>Interactive 3D educational website covering Blender fundamentals, modelling, materials, and animation.</p>');
  });

  const searchDrawer = document.getElementById('searchDrawer');
  const searchInput = document.getElementById('courseSearchInput');
  const cards = document.querySelectorAll('.course-card');

  document.getElementById('topSearchBtn').addEventListener('click', () => {
    searchDrawer.classList.toggle('open');
    if (searchDrawer.classList.contains('open')) searchInput.focus();
  });

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    cards.forEach((c) => {
      c.style.display = (c.dataset.title || '').includes(q) ? '' : 'none';
    });
  });

  document.getElementById('clearSearchBtn').addEventListener('click', () => {
    searchInput.value = '';
    cards.forEach((c) => (c.style.display = ''));
  });

  document.getElementById('viewAllCoursesBtn').addEventListener('click', () => {
    searchInput.value = '';
    cards.forEach((c) => (c.style.display = ''));
    showToast('Showing all 4 courses');
  });

  document.getElementById('topNotifBtn').addEventListener('click', () => {
    document.getElementById('notifDot').style.display = 'none';
    openInfoModal(
      'Automatic Progress',
      `<p>Current progress: <b>${progress}%</b> (${completedTasks.length} / ${TOTAL_TASKS} tasks)</p>`
    );
  });
});