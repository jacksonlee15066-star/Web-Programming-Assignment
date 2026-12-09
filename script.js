document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('footerYear').textContent = String(new Date().getFullYear());
  if (window.lucide) lucide.createIcons();

  const toastBox = document.getElementById('toastBox');
  function showToast(msg) {
    toastBox.textContent = msg;
    toastBox.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toastBox.classList.remove('show'), 2600);
  }

  const soundFiles = {
    click: 'Audio & Sound Effects（网站音效）/点击按钮.mp3',
    lessonComplete: 'Audio & Sound Effects（网站音效）/Lesson Complete.mp3',
    quizComplete: 'Audio & Sound Effects（网站音效）/做好1quiz了.mp3',
    correct: 'Audio & Sound Effects（网站音效）/答对quiz音效.mp3',
    wrong: 'Audio & Sound Effects（网站音效）/答错.mp3',
    badge: 'Audio & Sound Effects（网站音效）/解锁徽章.mp3',
    win: 'Audio & Sound Effects（网站音效）/freesound_community-level-win-6416.mp3'
  };

  function playSound(name) {
    const file = soundFiles[name];
    if (!file) return;
    const audio = new Audio(file);
    audio.volume = 0.55;
    window.setTimeout(() => audio.play().catch(() => {}), 110);
  }

  document.querySelectorAll('button, .drawer-link, .top-nav-link, .btn').forEach((control) => {
    control.addEventListener('click', () => playSound('click'));
  });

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

  document.getElementById('topProfileBtn').addEventListener('click', () => {
    if (typeof firebaseUser !== 'undefined' && firebaseUser) {
      openCommunityModal();
    } else {
      startGoogleSignIn();
    }
  });

  const TOTAL_TASKS = 5;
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
    if (typeof unlockAchievement === 'function') {
      if (completedTasks.length > 0) unlockAchievement('first_lesson');
      if (completedTasks.includes('video_modelling') || completedTasks.includes('video_fundamentals')) unlockAchievement('model_maker');
      if (completedTasks.includes('video_materials')) unlockAchievement('texture_pro');
      if (completedTasks.includes('video_animation')) unlockAchievement('animator');
    }
  }

  let achievements = JSON.parse(localStorage.getItem('ba_achievements_v1') || '[]');

  function renderAchievements() {
    document.querySelectorAll('[data-achievement]').forEach((card) => {
      card.classList.toggle('unlocked', achievements.includes(card.dataset.achievement));
    });
    document.getElementById('achievementCount').textContent =
      `${achievements.length} / 4 unlocked`;
  }

  function unlockAchievement(id) {
    if (achievements.includes(id)) return;
    achievements.push(id);
    localStorage.setItem('ba_achievements_v1', JSON.stringify(achievements));
    renderAchievements();
    const achievementNames = {
      first_lesson: ['First Lesson', 'badge-first-lesson.png'],
      model_maker: ['Model Maker', 'badge-model-maker.png'],
      texture_pro: ['Texture Pro', 'badge-texture-pro.png'],
      animator: ['Animator', 'badge-animator.png']
    };
    const achievement = achievementNames[id];
    if (achievement) {
      const popup = document.getElementById('achievementPopup');
      document.getElementById('achievementPopupBadge').src = `Achievement Badges icon/${achievement[1]}`;
      document.getElementById('achievementPopupName').textContent = achievement[0];
      popup.classList.add('show');
      clearTimeout(unlockAchievement._timer);
      unlockAchievement._timer = setTimeout(() => popup.classList.remove('show'), 4200);
    }
    playSound('badge');
  }

  renderAchievements();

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

  const taskSequence = [
    { task: 'video_fundamentals', gain: 10, course: 'Blender Fundamentals', lesson: 'Lesson 1: Interface & Basic Tools' },
    { task: 'video_modelling', gain: 15, course: '3D Modelling', lesson: 'Lesson 2: Creating 3D Objects Step by Step' },
    { task: 'video_materials', gain: 15, course: 'Materials & Texturing', lesson: 'Lesson 3: Colour, Texture & Realistic Materials' },
    { task: 'video_animation', gain: 20, course: '3D Animation', lesson: 'Lesson 4: Keyframes & Bringing Models to Life' },
    { task: 'quiz_basics', gain: 20, course: 'Blender Quiz', lesson: 'Core Blender Knowledge Check' }
  ];

  function launchNextRequirement() {
    const next = taskSequence.find((item) => !completedTasks.includes(item.task)) || taskSequence[0];
    if (next.task === 'quiz_basics') {
      openQuizModal();
      return;
    }
    const lessonLinks = {
      video_fundamentals: 'modelling.html',
      video_modelling: 'modelling.html',
      video_materials: 'materials.html',
      video_animation: 'animation.html'
    };
    window.location.href = lessonLinks[next.task] || 'modelling.html';
  }

  document.getElementById('heroStartBtn').addEventListener('click', launchNextRequirement);
  document.getElementById('continueLearningBtn').addEventListener('click', launchNextRequirement);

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
    const questions = [
      {
        question: 'Which key switches Blender between Object Mode and Edit Mode?',
        answers: ['Tab', 'Shift + Space', 'Ctrl + Alt + S'],
        correct: 0
      },
      {
        question: 'What does a keyframe record?',
        answers: ['A starting frame on the timeline', 'A change in a property at a point in time', 'A saved camera view'],
        correct: 1
      },
      {
        question: 'Which material value mainly controls how sharp reflections look?',
        answers: ['Base colour', 'Viewport zoom', 'Roughness'],
        correct: 2
      }
    ];
    let questionIndex = 0;
    let score = 0;

    function renderQuestion() {
      const question = questions[questionIndex];
      const answerButtons = question.answers
        .map((answer, index) => `<button type="button" class="btn btn-cream q-choice" data-answer="${index}">${String.fromCharCode(65 + index)}. ${answer}</button>`)
        .join('');
      openInfoModal(
        'Blender Knowledge Quiz',
        `<p class="quiz-progress">Question ${questionIndex + 1} of ${questions.length}</p>
         <p><b>${question.question}</b></p>
         <div class="quiz-answers">${answerButtons}</div>
         <p id="qResultText" class="quiz-result" aria-live="polite"></p>`
      );

      document.querySelectorAll('.q-choice').forEach((choice) => {
        choice.addEventListener('click', () => {
          document.querySelectorAll('.q-choice').forEach((button) => {
            button.disabled = true;
          });
          const isCorrect = Number(choice.dataset.answer) === question.correct;
          const result = document.getElementById('qResultText');
          if (isCorrect) {
            score += 1;
            playSound('correct');
          } else {
            playSound('wrong');
          }
          result.textContent = isCorrect ? 'Correct!' : `Not quite. The answer is ${question.answers[question.correct]}.`;
          result.classList.toggle('correct', isCorrect);

          const nextButton = document.createElement('button');
          nextButton.type = 'button';
          nextButton.className = 'btn btn-green quiz-next';
          nextButton.textContent = questionIndex < questions.length - 1 ? 'Next question' : 'See results';
          nextButton.addEventListener('click', () => {
            if (questionIndex < questions.length - 1) {
              questionIndex += 1;
              renderQuestion();
              return;
            }

            const passed = score >= 2;
            openInfoModal(
              'Quiz results',
              `<p>You scored <b>${score} out of ${questions.length}</b>.</p>
               <p>${passed ? 'Great work! You passed the knowledge check.' : 'Review the lessons and try again. You need 2 correct answers to pass.'}</p>`
            );
            if (passed) {
              playSound('quizComplete');
              autoCompleteRequirement('quiz_basics', 20, 'Passed Blender Quiz');
            }
          });
          result.insertAdjacentElement('afterend', nextButton);
        });
      });
    }

    renderQuestion();
  }

  document.getElementById('drawerQuizBtn').addEventListener('click', () => {
    closeDrawer();
    openQuizModal();
  });
  document.getElementById('lessonQuizBtn').addEventListener('click', openQuizModal);

  const workflowDescriptions = [
    'Shape the object with mesh edits and modifiers. Keep the silhouette readable before adding detail.',
    'Connect a shader, choose a base colour and tune roughness to describe the surface.',
    'Add keyframes to animate a property over time, then preview and adjust the timing.',
    'Set the camera and lighting, choose output settings and render the finished scene.'
  ];
  const workflowDetail = document.getElementById('workflowDetail');
  document.querySelectorAll('[data-workflow-step]').forEach((button) => {
    button.addEventListener('click', () => {
      const selectedStep = Number(button.dataset.workflowStep);
      document.querySelectorAll('[data-workflow-step]').forEach((step) => {
        const isSelected = step === button;
        step.classList.toggle('active', isSelected);
        step.setAttribute('aria-pressed', String(isSelected));
      });
      workflowDetail.textContent = workflowDescriptions[selectedStep];
    });
  });

  document.getElementById('drawerChecklistBtn').addEventListener('click', () => {
    closeDrawer();
    const html = taskSequence
      .map((t) => `<p>${completedTasks.includes(t.task) ? '✅' : '⬜'} <b>${t.course}</b> (+${t.gain}%)</p>`)
      .join('');
    openInfoModal('Progress Requirements', html);
  });

  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyDUbDPU4DyR5dZL_tvpRDi2a5gbelIfh-w',
    authDomain: 'blender-academy-517202.firebaseapp.com',
    projectId: 'blender-academy-517202',
    storageBucket: 'blender-academy-517202.firebasestorage.app',
    messagingSenderId: '282058161933',
    appId: '1:282058161933:web:91aa67cb3833ea5f8eba44',
    measurementId: 'G-9NB759JKP8'
  };
  let firebaseDb = null;
  let firebaseAuth = null;
  let firebaseUser = null;
  let unsubscribeFirebasePosts = null;
  const firebaseCommentListeners = new Map();

  const communityFeed = document.getElementById('communityFeed');
  const communitySetupNotice = document.getElementById('communitySetupNotice');

  function openCommunityModal() {
    closeDrawer();
    document.getElementById('community-section').scrollIntoView({ behavior: 'smooth' });
  }

  document.getElementById('topCommunityBtn').addEventListener('click', openCommunityModal);
  document.getElementById('drawerCommunityBtn').addEventListener('click', openCommunityModal);

  function loadLocalPosts() {
    const posts = JSON.parse(localStorage.getItem('ba_community_posts_v1') || '[]');
    communityFeed.innerHTML = posts.length
      ? posts.map((post) => {
          const comments = Array.isArray(post.comments) ? post.comments : [];
          const commentsHtml = comments.map((comment) =>
            `<div class="community-comment"><strong>${escapeHtml(comment.name)}</strong>${escapeHtml(comment.message)}</div>`
          ).join('');
          return `<article class="community-post" data-post-id="${escapeHtml(post.id)}">
            <strong>${escapeHtml(post.name)}</strong>
            <p>${escapeHtml(post.message)}</p>
            <div class="community-comments" id="comments-${escapeHtml(post.id)}">${commentsHtml}</div>
            <form class="community-comment-form" data-comment-post="${escapeHtml(post.id)}">
              <input type="text" maxlength="280" placeholder="Write a comment..." aria-label="Comment" />
              <button type="submit" class="btn btn-green btn-xs">Comment</button>
            </form>
          </article>`;
        }).join('')
      : '<div class="community-empty">No posts yet. Share the first learning update.</div>';
  }

  function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async function initFirebaseCommunity() {
    if (!FIREBASE_CONFIG) return false;
    if (!['http:', 'https:'].includes(window.location.protocol)) {
      communitySetupNotice.style.display = '';
      communitySetupNotice.textContent = 'Open this site through VS Code Live Server or a hosted website to connect to the live community.';
      return false;
    }
    await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics-compat.js');
    if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    firebaseAuth = firebase.auth();
    firebaseDb = firebase.firestore();
    await firebaseAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
    firebaseAuth.getRedirectResult().catch((error) => {
      console.error('Firebase redirect sign-in result failed:', error);
      if (error.code === 'auth/unauthorized-domain') {
        showToast(`Unauthorized domain: ${window.location.hostname}`);
      }
    });
    if (firebase.analytics) firebase.analytics();
    communitySetupNotice.style.display = 'none';

    firebaseAuth.onAuthStateChanged((user) => {
      firebaseUser = user;
      document.getElementById('topProfileBtn').title = user ? 'Open profile and community' : 'Sign in with Google';
      document.getElementById('communityUserLabel').textContent = user ? user.displayName || user.email : 'Guest';
      document.getElementById('googleSignInBtn').textContent = user ? 'Sign out' : 'Sign in with Google';
      document.getElementById('userDisplayName').textContent = user ? (user.displayName || 'Learner') : 'Sign in';
      const avatar = document.getElementById('userAvatar');
      if (user && user.photoURL) {
        avatar.innerHTML = `<img src="${escapeHtml(user.photoURL)}" alt="" referrerpolicy="no-referrer" />`;
      } else if (user) {
        avatar.textContent = (user.displayName || user.email || 'L')
          .trim()
          .split(/\s+/)
          .map((part) => part[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
      } else {
        avatar.innerHTML = '<i data-lucide="user"></i>';
        if (window.lucide) lucide.createIcons();
      }
    });

    unsubscribeFirebasePosts = firebaseDb.collection('communityPosts')
      .orderBy('createdAt', 'desc')
      .limit(50)
      .onSnapshot((snapshot) => {
        firebaseCommentListeners.forEach((unsubscribe) => unsubscribe());
        firebaseCommentListeners.clear();
        communityFeed.innerHTML = snapshot.empty
          ? '<div class="community-empty">No posts yet. Share the first learning update.</div>'
          : snapshot.docs.map((doc) => {
              const post = doc.data();
              return `<article class="community-post" data-post-id="${doc.id}">
                <strong>${escapeHtml(post.name || 'Learner')}</strong>
                <p>${escapeHtml(post.message || '')}</p>
                <div class="community-comments" id="comments-${doc.id}">
                  <span class="community-post-meta">Loading comments...</span>
                </div>
                <form class="community-comment-form" data-comment-post="${doc.id}">
                  <input type="text" maxlength="280" placeholder="Write a comment..." aria-label="Comment" />
                  <button type="submit" class="btn btn-green btn-xs">Comment</button>
                </form>
              </article>`;
            }).join('');
        snapshot.docs.forEach((postDoc) => {
          const unsubscribe = firebaseDb.collection('communityPosts')
            .doc(postDoc.id)
            .collection('comments')
            .orderBy('createdAt', 'asc')
            .onSnapshot((commentSnapshot) => {
              const commentsContainer = document.getElementById(`comments-${postDoc.id}`);
              if (!commentsContainer) return;
              commentsContainer.innerHTML = commentSnapshot.empty
                ? '<span class="community-post-meta">No comments yet</span>'
                : commentSnapshot.docs.map((commentDoc) => {
                    const comment = commentDoc.data();
                    return `<div class="community-comment"><strong>${escapeHtml(comment.name || 'Learner')}</strong>${escapeHtml(comment.message || '')}</div>`;
                  }).join('');
            }, (error) => {
              const commentsContainer = document.getElementById(`comments-${postDoc.id}`);
              if (commentsContainer) commentsContainer.textContent = 'Comments could not load.';
              console.error(`Firebase comments failed for post ${postDoc.id}:`, error);
            });
          firebaseCommentListeners.set(postDoc.id, unsubscribe);
        });
      }, (error) => {
        communitySetupNotice.style.display = '';
        communitySetupNotice.textContent = 'Community posts could not load. Check your Firestore rules and connection.';
        console.error('Firebase community feed failed:', error);
      });
    return true;
  }

  async function startGoogleSignIn() {
    if (!FIREBASE_CONFIG) {
      openInfoModal('Firebase setup required', '<p>Add the Firebase web config to enable Google sign-in and a live user community.</p>');
      return;
    }
    if (!firebaseAuth) await initFirebaseCommunity();
    if (!firebaseAuth) {
      showToast('Open the website through Live Server to sign in');
      return;
    }
    if (firebaseUser) {
      await firebaseAuth.signOut();
      return;
    }
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await firebaseAuth.signInWithRedirect(provider);
    } catch (error) {
      showToast(error.code === 'auth/unauthorized-domain'
        ? `Unauthorized domain: ${window.location.hostname}`
        : `Google sign-in failed${error.code ? ` (${error.code})` : ''}`);
      console.error('Google sign-in failed:', error);
    }
  }

  document.getElementById('googleSignInBtn').addEventListener('click', startGoogleSignIn);

  document.getElementById('communityPostBtn').addEventListener('click', async () => {
    const input = document.getElementById('communityPostInput');
    const message = input.value.trim();
    if (!message) {
      showToast('Write a message before posting');
      return;
    }

    if (FIREBASE_CONFIG) {
      if (!firebaseDb) await initFirebaseCommunity();
      if (!firebaseDb) {
        showToast('Open the website through Live Server to post');
        return;
      }
      if (!firebaseUser) {
        openInfoModal('Sign in required', '<p>Sign in with Google before posting to the community.</p>');
        return;
      }
      await firebaseDb.collection('communityPosts').add({
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email,
        message,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    } else {
      const posts = JSON.parse(localStorage.getItem('ba_community_posts_v1') || '[]');
      posts.unshift({
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: 'Local learner',
        message,
        comments: []
      });
      localStorage.setItem('ba_community_posts_v1', JSON.stringify(posts.slice(0, 50)));
      loadLocalPosts();
      playSound('win');
    }
    input.value = '';
  });

  communityFeed.addEventListener('submit', async (event) => {
    const form = event.target.closest('.community-comment-form');
    if (!form) return;
    event.preventDefault();

    const input = form.querySelector('input');
    const message = input.value.trim();
    const postId = form.dataset.commentPost;
    if (!message) {
      showToast('Write a comment before submitting');
      return;
    }

    if (FIREBASE_CONFIG) {
      if (!firebaseDb) await initFirebaseCommunity();
      if (!firebaseDb) {
        showToast('Open the website through Live Server to comment');
        return;
      }
      if (!firebaseUser) {
        openInfoModal('Sign in required', '<p>Sign in with Google before commenting.</p>');
        return;
      }
      try {
        await firebaseDb.collection('communityPosts')
          .doc(postId)
          .collection('comments')
          .add({
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email,
            message,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          });
        input.value = '';
        playSound('win');
      } catch (error) {
        showToast('Could not add comment');
        console.error('Community comment failed:', error);
      }
      return;
    }

    const posts = JSON.parse(localStorage.getItem('ba_community_posts_v1') || '[]');
    const post = posts.find((item) => item.id === postId);
    if (!post) return;
    post.comments = Array.isArray(post.comments) ? post.comments : [];
    post.comments.push({ name: 'Local learner', message });
    localStorage.setItem('ba_community_posts_v1', JSON.stringify(posts));
    input.value = '';
    loadLocalPosts();
  });

  window.addEventListener('storage', (event) => {
    if (event.key === 'ba_community_posts_v1') loadLocalPosts();
  });

  initFirebaseCommunity().catch((error) => {
    communitySetupNotice.style.display = '';
    communitySetupNotice.textContent = 'Firebase could not connect. Check Authorized Domains and Firestore rules.';
    console.error('Firebase community initialization failed:', error);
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
