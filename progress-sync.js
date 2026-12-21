(() => {
  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyDUbDPU4DyR5dZL_tvpRDi2a5gbelIfh-w',
    authDomain: 'blender-academy-517202.firebaseapp.com',
    databaseURL: 'https://blender-academy-517202-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'blender-academy-517202',
    storageBucket: 'blender-academy-517202.firebasedatabase.app',
    messagingSenderId: '282058161933',
    appId: '1:282058161933:web:91aa67cb3833ea5f8eba44',
    measurementId: 'G-9NB759JKP8'
  };

  const DEFAULTS = {
    ba_video_course_state_v1: {
      completedVideos: [],
      passedCategories: [],
      quizScores: {},
      lastPlayed: null
    },
    ba_achievements_v1: [],
    ba_done_tasks_v5: [],
    ba_progress_v5: 0
  };

  let auth = null;
  let database = null;
  let currentUser = null;
  let cache = {};
  let initialized = false;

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

  function cloneDefault(key) {
    const value = DEFAULTS[key];
    return value && typeof value === 'object' ? JSON.parse(JSON.stringify(value)) : value;
  }

  function readLocal(key) {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? cloneDefault(key) : JSON.parse(saved);
    } catch (error) {
      console.error(`Progress key ${key} could not be read locally:`, error);
      return cloneDefault(key);
    }
  }

  function dispatchProgressEvent(type) {
    window.dispatchEvent(new CustomEvent(type, {
      detail: { user: currentUser ? { uid: currentUser.uid } : null }
    }));
  }

  async function migrateLocalProgress(uid) {
    const migration = {};
    Object.keys(DEFAULTS).forEach((key) => {
      migration[key] = readLocal(key);
    });

    await database.ref(`userProgress/${uid}`).set(migration);
    cache = migration;
  }

  async function onAuthStateChanged(user) {
    currentUser = user;

    if (!user) {
      cache = {};
      dispatchProgressEvent('ba:progress-guest');
      dispatchProgressEvent('ba:progress-loaded');
      return;
    }

    try {
      const snapshot = await database.ref(`userProgress/${user.uid}`).once('value');
      if (snapshot.exists()) {
        cache = snapshot.val() || {};
      } else {
        await migrateLocalProgress(user.uid);
      }
      dispatchProgressEvent('ba:progress-loaded');
    } catch (error) {
      console.error('Could not load signed-in progress:', error);
      cache = {};
      dispatchProgressEvent('ba:progress-loaded');
    }
  }

  async function initialize() {
    if (initialized) return;
    initialized = true;
    if (!['http:', 'https:'].includes(window.location.protocol)) return;

    try {
      await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
      await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js');
      await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-database-compat.js');

      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      auth = firebase.auth();
      database = firebase.database();
      await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
      auth.onAuthStateChanged(onAuthStateChanged);
    } catch (error) {
      console.error('Progress sync could not initialize:', error);
    }
  }

  window.BlenderProgress = {
    read(key) {
      if (!currentUser) return cloneDefault(key);
      if (Object.prototype.hasOwnProperty.call(cache, key)) return cache[key];
      return cloneDefault(key);
    },

    async write(key, value) {
      if (!currentUser || !database) return false;
      cache[key] = value;
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
      await database.ref(`userProgress/${currentUser.uid}/${key}`).set(value);
      dispatchProgressEvent('ba:progress-updated');
      return true;
    },

    getCurrentUser() {
      return currentUser;
    },

    isInitialized() {
      return initialized;
    }
  };

  initialize();
})();
