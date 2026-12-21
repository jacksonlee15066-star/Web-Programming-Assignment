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
    click: 'Audio & Sound Effects/button-click.mp3',
    badge: 'Audio & Sound Effects/achievement-unlocked.mp3',
    win: 'Audio & Sound Effects/freesound_community-level-win-6416.mp3'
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
      openUserProfile();
    } else {
      startGoogleSignIn();
    }
  });

  const COURSE_STATE_KEY = 'ba_video_course_state_v1';
  const TOTAL_COURSE_VIDEOS = 31;
  let courseProgress = readCourseProgress();
  let progress = 0;
  let achievements = readAchievements();

  function readCourseProgress() {
    if (window.BlenderProgress) {
      return window.BlenderProgress.read(COURSE_STATE_KEY);
    }
    try {
      const saved = JSON.parse(localStorage.getItem(COURSE_STATE_KEY) || '{}');
      return {
        completedVideos: Array.isArray(saved.completedVideos) ? saved.completedVideos : [],
        passedCategories: Array.isArray(saved.passedCategories) ? saved.passedCategories : [],
        lastPlayed: saved.lastPlayed && typeof saved.lastPlayed === 'object' ? saved.lastPlayed : null
      };
    } catch (error) {
      console.error('Saved video course progress could not be read:', error);
      return { completedVideos: [], passedCategories: [], lastPlayed: null };
    }
  }

  function readAchievements() {
    if (window.BlenderProgress) {
      const saved = window.BlenderProgress.read('ba_achievements_v1');
      return Array.isArray(saved) ? saved : [];
    }
    try {
      const saved = JSON.parse(localStorage.getItem('ba_achievements_v1') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      console.error('Saved achievements could not be read:', error);
      return [];
    }
  }

  function renderProgress() {
    courseProgress = readCourseProgress();
    const completedCount = Math.min(new Set(courseProgress.completedVideos).size, TOTAL_COURSE_VIDEOS);
    progress = Math.round((completedCount / TOTAL_COURSE_VIDEOS) * 100);

    document.getElementById('ringChart').style.setProperty('--pct', progress);
    document.getElementById('ringPercentLabel').textContent = `${progress}%`;
    document.getElementById('ringSubbarFill').style.width = `${progress}%`;
    document.getElementById('completedTasksCount').textContent = `${completedCount} / ${TOTAL_COURSE_VIDEOS} Videos`;
    if (completedCount > 0) unlockAchievement('first_lesson');
    if (courseProgress.passedCategories.includes('modeling')) unlockAchievement('model_maker');
    if (courseProgress.passedCategories.includes('texturing')) unlockAchievement('texture_pro');
    if (courseProgress.passedCategories.includes('rigging')) unlockAchievement('animator');
  }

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
    if (window.BlenderProgress) {
      window.BlenderProgress.write('ba_achievements_v1', achievements);
    } else {
      localStorage.setItem('ba_achievements_v1', JSON.stringify(achievements));
    }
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
  renderProgress();

  function launchNextRequirement() {
    const continueCard = document.querySelector('.continue-learning-card');
    window.location.href = continueCard ? continueCard.href : 'video-courses.html?category=introduction';
  }

  document.getElementById('heroStartBtn').addEventListener('click', launchNextRequirement);
  document.getElementById('continueLearningBtn').addEventListener('click', launchNextRequirement);
  window.addEventListener('pageshow', () => {
    achievements = readAchievements();
    renderAchievements();
    renderProgress();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === COURSE_STATE_KEY || event.key === 'ba_achievements_v1') {
      achievements = readAchievements();
      renderAchievements();
      renderProgress();
    }
  });
  window.addEventListener('ba:progress-loaded', () => {
    achievements = readAchievements();
    renderAchievements();
    renderProgress();
  });

  const infoModal = document.getElementById('infoModal');
  function openInfoModal(title, html) {
    document.getElementById('infoModalTitle').textContent = title;
    document.getElementById('infoModalBody').innerHTML = html;
    infoModal.classList.add('open');
  }
  function openUserProfile() {
    if (!firebaseUser) {
      startGoogleSignIn();
      return;
    }
    const displayName = escapeHtml(firebaseUser.displayName || 'Blender Academy learner');
    const email = escapeHtml(firebaseUser.email || 'Email not provided');
    const photoURL = typeof firebaseUser.photoURL === 'string' && /^https:\/\/[^\s"'<>]+$/i.test(firebaseUser.photoURL)
      ? `<img src="${escapeHtml(firebaseUser.photoURL)}" alt="" referrerpolicy="no-referrer" />`
      : `<span>${escapeHtml(displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase())}</span>`;
    openInfoModal('Your profile', `
      <div class="user-profile-card">
        <span class="user-profile-avatar">${photoURL}</span>
        <div><strong>${displayName}</strong><span>${email}</span></div>
      </div>
      <button type="button" class="btn btn-cream user-profile-logout" id="profileSignOutBtn">Log out</button>
    `);
  }
  document.getElementById('closeInfoModalBtn').addEventListener('click', () => infoModal.classList.remove('open'));
  document.getElementById('closeInfoDoneBtn').addEventListener('click', () => infoModal.classList.remove('open'));
  infoModal.addEventListener('click', (e) => {
    if (e.target === infoModal) infoModal.classList.remove('open');
  });
  infoModal.addEventListener('click', async (event) => {
    if (!event.target.closest('#profileSignOutBtn')) return;
    const button = event.target.closest('#profileSignOutBtn');
    button.disabled = true;
    try {
      await firebaseAuth.signOut();
      infoModal.classList.remove('open');
      showToast('Signed out');
    } catch (error) {
      button.disabled = false;
      showToast('Could not sign out. Please try again.');
      console.error('Google sign-out failed:', error);
    }
  });

  const workflowStages = [
    {
      name: 'Introduction',
      category: 'introduction',
      description: 'Get familiar with Blender’s interface, viewport navigation, selection, transforms and workspaces.',
      image: 'logo%20%26%20icon/interaction/intro.png',
      video: 'logo%20%26%20icon/interaction/intro.mp4',
      alt: 'Blender interface learning stage'
    },
    {
      name: 'Modeling',
      category: 'modeling',
      description: 'Build and edit mesh objects using selection modes, extrusion, loop cuts, bevels and the Knife tool.',
      image: 'logo%20%26%20icon/interaction/model.png',
      video: 'logo%20%26%20icon/interaction/model.mp4',
      alt: 'Blender modelling workflow illustration'
    },
    {
      name: 'Texturing',
      category: 'texturing',
      description: 'Prepare UV maps, seams and clean unwraps so 2D textures fit your 3D surfaces.',
      image: 'logo%20%26%20icon/interaction/texture.png',
      video: 'logo%20%26%20icon/interaction/texture.mp4',
      alt: 'Blender texturing and UV workflow illustration'
    },
    {
      name: 'Shading',
      category: 'shading',
      description: 'Create materials with shader nodes and adjust surface colour, roughness and metallic response.',
      image: 'logo%20%26%20icon/interaction/shade.png',
      video: 'logo%20%26%20icon/interaction/shade.mp4',
      alt: 'Blender shading and materials workflow illustration'
    },
    {
      name: 'Lighting',
      category: 'lighting',
      description: 'Choose light types and arrange a simple three-point setup to reveal shape and surface detail.',
      image: 'logo%20%26%20icon/interaction/light.png',
      video: 'logo%20%26%20icon/interaction/light.mp4',
      alt: 'Blender lighting workflow illustration'
    },
    {
      name: 'Rigging',
      category: 'rigging',
      description: 'Build armatures and use constraints and inverse kinematics to control a character or object.',
      image: 'logo%20%26%20icon/interaction/rig.png',
      video: 'logo%20%26%20icon/interaction/rig.mp4',
      alt: 'Blender rigging workflow illustration'
    },
    {
      name: 'Render',
      category: 'rendering',
      description: 'Set render dimensions and output options, then produce a final image from the camera.',
      image: 'logo%20%26%20icon/interaction/render.png',
      video: 'logo%20%26%20icon/interaction/render.mp4',
      alt: 'Blender rendering workflow illustration'
    }
  ];
  const workflowButtons = Array.from(document.querySelectorAll('[data-workflow-step]'));
  const workflowDetail = document.getElementById('workflowDetail');
  const workflowImage = document.getElementById('workflowImage');
  const workflowImageTrigger = document.getElementById('workflowImageTrigger');
  const workflowAnimation = document.getElementById('workflowAnimation');
  const workflowVideoError = document.getElementById('workflowVideoError');
  const workflowPosition = document.getElementById('workflowPosition');
  const workflowTopicLink = document.getElementById('workflowTopicLink');
  const workflowPrevious = document.getElementById('workflowPrevious');
  const workflowNext = document.getElementById('workflowNext');
  let activeWorkflowStep = 0;

  function selectWorkflowStep(selectedStep) {
    if (!Number.isInteger(selectedStep) || selectedStep < 0 || selectedStep >= workflowStages.length) return;
    activeWorkflowStep = selectedStep;
    const stage = workflowStages[selectedStep];
    workflowButtons.forEach((button, index) => {
      const isSelected = index === selectedStep;
      button.classList.toggle('active', isSelected);
      button.setAttribute('aria-pressed', String(isSelected));
    });
    workflowDetail.textContent = stage.description;
    workflowAnimation.pause();
    workflowAnimation.removeAttribute('src');
    workflowAnimation.load();
    workflowAnimation.hidden = true;
    workflowImageTrigger.hidden = false;
    workflowVideoError.hidden = true;
    if (workflowImage.getAttribute('src') !== stage.image) {
      workflowImage.classList.remove('workflow-image-enter');
      workflowImage.src = stage.image;
      void workflowImage.offsetWidth;
      workflowImage.classList.add('workflow-image-enter');
    }
    workflowImage.alt = stage.alt;
    workflowImageTrigger.setAttribute('aria-label', `Animate ${stage.name} stage`);
    workflowAnimation.setAttribute('aria-label', `${stage.name} stage animation`);
    workflowTopicLink.href = `video-courses.html?category=${encodeURIComponent(stage.category)}`;
    workflowPosition.textContent = `Stage ${selectedStep + 1} of ${workflowStages.length}: ${stage.name}`;
    workflowPrevious.disabled = selectedStep === 0;
    workflowNext.disabled = selectedStep === workflowStages.length - 1;
  }

  workflowButtons.forEach((button) => {
    button.addEventListener('click', () => {
      selectWorkflowStep(Number(button.dataset.workflowStep));
    });
  });
  workflowImageTrigger.addEventListener('click', () => {
    const selectedStep = activeWorkflowStep;
    const stage = workflowStages[selectedStep];
    workflowAnimation.src = stage.video;
    workflowAnimation.hidden = false;
    workflowImageTrigger.hidden = true;
    workflowVideoError.hidden = true;
    workflowAnimation.play().catch((error) => {
      if (activeWorkflowStep !== selectedStep) return;
      workflowAnimation.pause();
      workflowAnimation.hidden = true;
      workflowImageTrigger.hidden = false;
      workflowVideoError.hidden = false;
      console.error(`Could not start the ${stage.name} animation:`, error);
    });
  });
  workflowPrevious.addEventListener('click', () => selectWorkflowStep(activeWorkflowStep - 1));
  workflowNext.addEventListener('click', () => selectWorkflowStep(activeWorkflowStep + 1));
  selectWorkflowStep(activeWorkflowStep);

  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyDUbDPU4DyR5dZL_tvpRDi2a5gbelIfh-w',
    authDomain: 'blender-academy-517202.firebaseapp.com',
    databaseURL: 'https://blender-academy-517202-default-rtdb.asia-southeast1.firebasedatabase.app',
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
            `<div class="community-comment">${renderCommunityProfile(comment.name, comment.photoURL)}<p>${escapeHtml(comment.message)}</p></div>`
          ).join('');
          return `<article class="community-post" data-post-id="${escapeHtml(post.id)}">
            <div class="community-post-header">
              ${renderCommunityProfile(post.name, post.photoURL)}
              <button type="button" class="community-delete-btn" data-local-post-delete="${escapeHtml(post.id)}" aria-label="Delete your post">Delete post</button>
            </div>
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

  function renderCommunityProfile(name, photoURL) {
    const displayName = typeof name === 'string' && name.trim() ? name.trim() : 'Learner';
    const initials = displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'L';
    const safePhotoURL = typeof photoURL === 'string' && /^https:\/\/[^\s"'<>]+$/i.test(photoURL)
      ? photoURL
      : '';
    const avatar = safePhotoURL
      ? `<img src="${escapeHtml(safePhotoURL)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`
      : `<span>${escapeHtml(initials)}</span>`;
    return `<div class="community-profile">
      <span class="community-avatar" aria-hidden="true">${avatar}</span>
      <span class="community-profile-name">${escapeHtml(displayName)}</span>
    </div>`;
  }

  function updateCommunityDeleteControls() {
    communityFeed.querySelectorAll('.community-delete-btn').forEach((button) => {
      if (button.hasAttribute('data-local-post-delete')) {
        button.hidden = false;
        return;
      }
      button.hidden = !firebaseUser || button.dataset.ownerUid !== firebaseUser.uid;
    });
  }

  function showFirebaseAuthError(error) {
    if (error.code === 'auth/unauthorized-domain') {
      const hostname = window.location.hostname || 'file://';
      openInfoModal(
        'One-time website setup required',
        `<p><strong>${escapeHtml(hostname)}</strong> is not authorized for this Firebase project yet. The site owner must add it in Firebase Console under <strong>Authentication → Settings → Authorized domains</strong>.</p><p>This is a one-time website setting. Once added, visitors can sign in with any Google account; their accounts do not need to be added individually.</p>`
      );
      return;
    }
    showToast(`Google sign-in failed${error.code ? ` (${error.code})` : ''}`);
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
    await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-database-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics-compat.js');
    if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    firebaseAuth = firebase.auth();
    firebaseDb = firebase.database();
    await firebaseAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
    if (firebase.analytics) firebase.analytics();
    communitySetupNotice.style.display = 'none';

    firebaseAuth.onAuthStateChanged((user) => {
      firebaseUser = user;
      document.getElementById('topProfileBtn').title = user ? 'Open profile and community' : 'Sign in with Google';
      document.getElementById('communityUserLabel').textContent = user ? user.displayName || user.email : 'Guest';
      document.getElementById('googleSignInBtn').textContent = user ? 'Sign out' : 'Sign in with Google';
      document.getElementById('userDisplayName').textContent = user ? (user.displayName || 'Learner') : 'Sign in';
      updateCommunityDeleteControls();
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

    const postsRef = firebaseDb.ref('communityPosts').orderByChild('createdAt').limitToLast(50);
    const onPostsValue = (snapshot) => {
      firebaseCommentListeners.forEach((unsubscribe) => unsubscribe());
      firebaseCommentListeners.clear();

      const posts = [];
      snapshot.forEach((postSnapshot) => {
        const post = postSnapshot.val() || {};
        posts.push({ ...post, id: postSnapshot.key });
      });
      posts.reverse();

      communityFeed.innerHTML = posts.length
        ? posts.map((post) => `<article class="community-post" data-post-id="${escapeHtml(post.id)}">
            <div class="community-post-header">
              ${renderCommunityProfile(post.name, post.photoURL)}
              <button type="button" class="community-delete-btn" data-delete-post="${escapeHtml(post.id)}" data-owner-uid="${escapeHtml(post.uid || '')}" aria-label="Delete your post" hidden>Delete post</button>
            </div>
            <p>${escapeHtml(post.message || '')}</p>
            <div class="community-comments" id="comments-${escapeHtml(post.id)}">
              <span class="community-post-meta">Loading comments...</span>
            </div>
            <form class="community-comment-form" data-comment-post="${escapeHtml(post.id)}">
              <input type="text" maxlength="280" placeholder="Write a comment..." aria-label="Comment" />
              <button type="submit" class="btn btn-green btn-xs">Comment</button>
            </form>
          </article>`).join('')
        : '<div class="community-empty">No posts yet. Share the first learning update.</div>';
      updateCommunityDeleteControls();

      posts.forEach((post) => {
        const commentsRef = firebaseDb.ref(`communityComments/${post.id}`).orderByChild('createdAt');
        const onCommentsValue = (commentSnapshot) => {
          const commentsContainer = document.getElementById(`comments-${post.id}`);
          if (!commentsContainer) return;
          const comments = [];
          commentSnapshot.forEach((commentSnapshotItem) => {
            comments.push({ ...(commentSnapshotItem.val() || {}), id: commentSnapshotItem.key });
          });
          commentsContainer.innerHTML = comments.length
            ? comments.map((comment) =>
                `<div class="community-comment">
                  <div class="community-comment-header">
                    ${renderCommunityProfile(comment.name, comment.photoURL)}
                    <button type="button" class="community-delete-btn" data-delete-comment="${escapeHtml(comment.id)}" data-post-id="${escapeHtml(post.id)}" data-owner-uid="${escapeHtml(comment.uid || '')}" aria-label="Delete your comment" hidden>Delete comment</button>
                  </div>
                  <p>${escapeHtml(comment.message || '')}</p>
                </div>`
              ).join('')
            : '<span class="community-post-meta">No comments yet</span>';
          updateCommunityDeleteControls();
        };
        const onCommentsError = (error) => {
          const commentsContainer = document.getElementById(`comments-${post.id}`);
          if (commentsContainer) commentsContainer.textContent = 'Comments could not load.';
          console.error(`Firebase comments failed for post ${post.id}:`, error);
        };
        commentsRef.on('value', onCommentsValue, onCommentsError);
        firebaseCommentListeners.set(post.id, () => commentsRef.off('value', onCommentsValue));
      });
    };
    const onPostsError = (error) => {
      communitySetupNotice.style.display = '';
      communitySetupNotice.textContent = !firebaseUser
        ? 'Sign in with Google to join the Blender Academy community.'
        : 'The community is unavailable right now. Please try again later.';
      console.error('Firebase community feed failed:', error);
    };
    postsRef.on('value', onPostsValue, onPostsError);
    unsubscribeFirebasePosts = () => postsRef.off('value', onPostsValue);
    return true;
  }

  async function startGoogleSignIn() {
    if (!FIREBASE_CONFIG) {
      openInfoModal('Firebase setup required', '<p>Add the Firebase web config to enable Google sign-in and a live user community.</p>');
      return;
    }
    try {
      if (!firebaseAuth) await initFirebaseCommunity();
      if (!firebaseAuth) {
        showToast('Sign-in needs localhost or an HTTPS website; it cannot run from file://');
        return;
      }
      if (firebaseUser) {
        await firebaseAuth.signOut();
        return;
      }
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await firebaseAuth.signInWithPopup(provider);
      if (result.user) showToast(`Signed in as ${result.user.displayName || result.user.email}`);
    } catch (error) {
      showFirebaseAuthError(error);
      console.error('Google sign-in failed:', error);
    }
  }

  document.getElementById('googleSignInBtn').addEventListener('click', startGoogleSignIn);

  communityFeed.addEventListener('click', async (event) => {
    const localPostButton = event.target.closest('[data-local-post-delete]');
    if (localPostButton) {
      const postId = localPostButton.dataset.localPostDelete;
      const posts = JSON.parse(localStorage.getItem('ba_community_posts_v1') || '[]');
      localStorage.setItem('ba_community_posts_v1', JSON.stringify(posts.filter((post) => post.id !== postId)));
      loadLocalPosts();
      showToast('Post deleted');
      return;
    }

    const button = event.target.closest('.community-delete-btn');
    if (!button) return;
    event.preventDefault();

    const postId = button.dataset.deletePost || button.dataset.postId;
    const commentId = button.dataset.deleteComment;
    const isPostDelete = Boolean(button.dataset.deletePost);
    if (!firebaseUser || !firebaseDb || button.dataset.ownerUid !== firebaseUser.uid) {
      showToast('You can delete only your own content');
      return;
    }

    const confirmed = window.confirm(isPostDelete
      ? 'Delete this post and all its comments? This cannot be undone.'
      : 'Delete this comment? This cannot be undone.');
    if (!confirmed) return;

    button.disabled = true;
    let postCommentsRemoved = false;
    try {
      if (isPostDelete) {
        await firebaseDb.ref(`communityComments/${postId}`).remove();
        postCommentsRemoved = true;
        await firebaseDb.ref(`communityPosts/${postId}`).remove();
        showToast('Post deleted');
      } else {
        await firebaseDb.ref(`communityComments/${postId}/${commentId}`).remove();
        showToast('Comment deleted');
      }
    } catch (error) {
      button.disabled = false;
      const errorDetails = `${error.code || ''} ${error.message || ''}`.toLowerCase();
      const permissionDenied = errorDetails.includes('permission_denied') || errorDetails.includes('permission denied');
      const errorMessage = isPostDelete && postCommentsRemoved
        ? permissionDenied
          ? 'Comments deleted, but post deletion was denied. Check the Realtime Database rules.'
          : 'Comments deleted, but the post could not be deleted'
        : permissionDenied
          ? 'Deletion denied. Publish the updated Realtime Database rules.'
          : isPostDelete ? 'Could not delete post' : 'Could not delete comment';
      showToast(errorMessage);
      console.error('Community deletion failed:', error);
    }
  });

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
      try {
        await firebaseDb.ref('communityPosts').push({
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || 'Learner',
          photoURL: firebaseUser.photoURL || '',
          message,
          createdAt: firebase.database.ServerValue.TIMESTAMP
        });
      } catch (error) {
        showToast('Could not publish your post');
        console.error('Community post failed:', error);
        return;
      }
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
        await firebaseDb.ref(`communityComments/${postId}`).push({
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || 'Learner',
            photoURL: firebaseUser.photoURL || '',
            message,
            createdAt: firebase.database.ServerValue.TIMESTAMP
          });
        input.value = '';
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

  initFirebaseCommunity().then((connected) => {
    if (!connected) loadLocalPosts();
  }).catch((error) => {
    communitySetupNotice.style.display = '';
    communitySetupNotice.textContent = !firebaseUser
      ? 'Sign in with Google to join the Blender Academy community.'
      : 'The community is unavailable right now. Please try again later.';
    console.error('Firebase community initialization failed:', error);
    loadLocalPosts();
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

  document.getElementById('topNotifBtn').addEventListener('click', () => {
    document.getElementById('notifDot').style.display = 'none';
    renderProgress();
    const completedCount = Math.min(new Set(courseProgress.completedVideos).size, TOTAL_COURSE_VIDEOS);
    const allVideosComplete = completedCount >= TOTAL_COURSE_VIDEOS;
    const lastPlayed = courseProgress.lastPlayed;
    const nextTaskContent = lastPlayed
      ? `<div class="notification-next">
          <span class="notification-next-icon"><i data-lucide="play" aria-hidden="true"></i></span>
          <div>
            <span class="notification-eyebrow">Continue learning</span>
            <strong>${escapeHtml(lastPlayed.lessonTitle || 'Your last lesson')}</strong>
            <small>${escapeHtml(lastPlayed.courseTitle || 'Video course')}</small>
          </div>
        </div>`
      : `<div class="notification-next">
          <span class="notification-next-icon"><i data-lucide="sparkles" aria-hidden="true"></i></span>
          <div><span class="notification-eyebrow">Start here</span><strong>Introduction &amp; Interface</strong><small>Begin the Blender video courses</small></div>
        </div>`;
    openInfoModal('Your notifications', `
      <div class="notification-update">
        <div class="notification-hero">
          <span class="notification-icon"><i data-lucide="bell-ring" aria-hidden="true"></i></span>
          <div>
            <span class="notification-eyebrow">Learning update</span>
            <h4>${allVideosComplete ? 'You did it!' : 'Keep your momentum going'}</h4>
            <p>${allVideosComplete ? 'You have watched all 31 course videos.' : 'Your video progress is saved as you complete each lesson.'}</p>
          </div>
        </div>
        <div class="notification-progress-card">
          <div class="notification-progress-heading"><span>Videos watched</span><strong>${progress}%</strong></div>
          <div class="notification-progress-track" role="progressbar" aria-label="Course videos watched" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}">
            <span style="width: ${progress}%"></span>
          </div>
          <p>${completedCount} of ${TOTAL_COURSE_VIDEOS} course videos complete</p>
        </div>
        ${nextTaskContent}
      </div>
    `);
    if (window.lucide) lucide.createIcons();
  });
});