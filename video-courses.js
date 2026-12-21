(() => {
  const STORAGE_KEY = 'ba_video_course_state_v1';
  const VIDEO_ROOT = 'Tutorial%20Videos%EF%BC%88%E6%95%99%E5%AD%A6%E8%A7%86%E9%A2%91%EF%BC%89';
  const youtubeVideo = (id, title, youtubeId) => ({ id, title, youtubeId });
  const question = (text, answers, correct) => ({ text, answers, correct });
  let youtubeApiPromise = null;

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (youtubeApiPromise) return youtubeApiPromise;

    youtubeApiPromise = new Promise((resolve, reject) => {
      const previousReady = window.onYouTubeIframeAPIReady;
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        youtubeApiPromise = null;
        reject(new Error('The YouTube player API could not be loaded.'));
      };
      window.onYouTubeIframeAPIReady = () => {
        if (typeof previousReady === 'function') previousReady();
        resolve();
      };
      document.head.appendChild(script);
    });

    return youtubeApiPromise;
  }

  const courses = [
    {
      id: 'introduction',
      title: 'Introduction & Interface',
      folder: 'introduction',
      description: 'Get comfortable with Blender navigation, selection, transforms, collections and workspaces.',
      image: 'logo%20%26%20icon/fundamentals-banner.png',
      videos: [
        youtubeVideo('interface-overview', 'Interface Overview', 'C7XW3dfQADo'),
        youtubeVideo('viewport-navigation', 'Viewport Navigation', 'JKm7ieyTNME'),
        youtubeVideo('right-click-select', 'Right-click Selection', '2aG6VdxMSFU'),
        youtubeVideo('add-delete', 'Add and Delete Objects', 'UFqPMB6FN3Q'),
        youtubeVideo('select-transform', 'Selecting and Transforming Objects', 'J4RMKO42R4o'),
        youtubeVideo('collections', 'Organizing with Collections', 'oALRyo9atc8'),
        youtubeVideo('workspaces', 'Working with Workspaces', 'X8BO4PU6wz0')
      ],
      quiz: [
        question('What does middle-mouse dragging do in the 3D Viewport by default?', ['Orbit the view', 'Delete the selected object', 'Open the Add menu'], 0),
        question('Which shortcut opens the Add menu?', ['Ctrl + A', 'Shift + A', 'Alt + A'], 1),
        question('What are Collections mainly used for?', ['Organizing scene objects', 'Changing render resolution', 'Editing video sound'], 0),
        question('What is the default selection action in Blender?', ['Left-click an object', 'Scroll the mouse wheel', 'Press the spacebar'], 0),
        question('Which key is commonly used to move a selected object?', ['G', 'R', 'F'], 0),
        question('Which key opens the delete menu for a selected object?', ['X', 'Tab', 'N'], 0),
        question('Why use different Workspaces?', ['They provide layouts for different tasks', 'They save copies of every object', 'They increase video frame rate'], 0),
        question('How do you usually zoom the 3D Viewport with a mouse?', ['Scroll the wheel', 'Hold Shift and left-click', 'Press the Delete key'], 0),
        question('What is the main difference between Object Mode and Edit Mode?', ['Edit Mode changes mesh components', 'Object Mode only edits materials', 'Edit Mode hides the object'], 0),
        question('Which shortcut usually undoes the last action?', ['Ctrl + Z', 'Ctrl + P', 'Shift + X'], 0)
      ]
    },
    {
      id: 'modeling',
      title: '3D Modeling',
      folder: 'Modeling',
      description: 'Build and edit mesh objects with extrusion, loop cuts, bevels, selection modes and the Knife tool.',
      image: 'logo%20%26%20icon/modelling-thumbnail.png',
      videos: [
        youtubeVideo('modeling-intro', 'Introduction to Modeling', '5sXMT3ETNqI'),
        youtubeVideo('creating-meshes', 'Creating Meshes', 'Tj4pzUoFJZ0'),
        youtubeVideo('object-edit-mode', 'Object Mode and Edit Mode', 'Dg9_5NTlBwc'),
        youtubeVideo('mesh-selection-mode', 'Mesh Selection Modes', 'B4B3_SXXPRU'),
        youtubeVideo('extrude', 'Extrude Tool', '7JWN8fgxoI0'),
        youtubeVideo('loop-cut', 'Loop Cut', '_NlT_fqRd_s'),
        youtubeVideo('bevel-tool', 'Bevel Tool', '4UDPcjYzm3I'),
        youtubeVideo('knife-tool', 'Knife Tool', 'VwJ6unNttFc')
      ],
      quiz: [
        question('Which three elements make up a polygon mesh?', ['Vertices, edges and faces', 'Bones, lights and cameras', 'Layers, frames and pixels'], 0),
        question('Which key activates Extrude in Edit Mode?', ['E', 'K', 'M'], 0),
        question('What does Loop Cut add to a mesh?', ['An edge loop', 'A camera', 'A material slot'], 0),
        question('Which shortcut activates the Knife tool?', ['K', 'B', 'G'], 0),
        question('What does Bevel do to selected edges?', ['It creates a chamfer or rounded edge', 'It deletes the whole mesh', 'It unwraps the UV map'], 0),
        question('What do Vertex, Edge and Face selection modes control?', ['Which mesh components can be selected', 'Which render engine is active', 'Which workspace is open'], 0),
        question('Why add a loop close to a rounded edge?', ['To help control the shape when smoothing', 'To change the camera lens', 'To create a new collection'], 0),
        question('What is a useful benefit of a Bevel modifier?', ['It can adjust edge bevels non-destructively', 'It automatically rigs a character', 'It exports a video'], 0),
        question('Which tool is useful for drawing a custom cut across a mesh?', ['Knife', 'Move', 'Annotate'], 0),
        question('Why start with a clear silhouette?', ['It keeps the main shape readable before details', 'It increases audio volume', 'It removes the need for topology'], 0)
      ]
    },
    {
      id: 'texturing',
      title: 'Texturing & UVs',
      folder: 'Texturing',
      description: 'Prepare mesh surfaces for image textures with UV maps, seams and clean unwrapping.',
      image: 'logo%20%26%20icon/Materials%20%26%20Texturing.png',
      videos: [
        youtubeVideo('texturing-intro', 'Introduction to Texturing', '4mvMR12i8zc'),
        youtubeVideo('uv-unwrapping', 'UV Unwrapping', '9AjAHWFkjP4')
      ],
      quiz: [
        question('What does a UV map represent?', ['A 2D layout of a 3D surface', 'A light source in the scene', 'A list of animation frames'], 0),
        question('What is the purpose of marking a seam?', ['It tells Blender where the surface can be cut for unwrapping', 'It adds a bevel to every edge', 'It creates a camera view'], 0),
        question('What is a UV island?', ['A connected piece of the unwrapped UV layout', 'A group of lights', 'A type of modifier'], 0),
        question('Which editor is used to inspect and arrange UVs?', ['UV Editor', 'Video Sequencer', 'Outliner only'], 0),
        question('What can a checker texture help you spot?', ['Stretching or distortion in the UV map', 'Missing audio tracks', 'Incorrect camera clipping'], 0),
        question('Why apply object scale before unwrapping?', ['It helps make the mapping more consistent', 'It changes the mesh into a camera', 'It removes all seams'], 0),
        question('What can unintended overlapping UVs cause?', ['Texture areas to be shared or paint over each other', 'The object to become a light', 'The timeline to stop'], 0),
        question('What does texture painting let you do?', ['Paint an image texture onto the model', 'Move bones in Pose Mode', 'Change the output frame rate'], 0),
        question('Why keep texel density consistent?', ['To keep texture detail at a similar scale across surfaces', 'To make every face a different colour', 'To disable material previews'], 0),
        question('What is the purpose of UV unwrapping?', ['To lay out a 3D surface so a 2D image can map onto it', 'To create keyframes', 'To render a shadow pass'], 0)
      ]
    },
    {
      id: 'shading',
      title: 'Shading & Materials',
      folder: 'shading',
      description: 'Create surface appearance with Blender materials, shader nodes and the Principled BSDF.',
      image: 'logo%20%26%20icon/Materials%20%26%20Texturing.png',
      videos: [
        youtubeVideo('shading-intro', 'Introduction to Shading', 'BR_vvkq4uog')
      ],
      quiz: [
        question('What does a material describe?', ['How a surface looks and responds to light', 'How a camera moves', 'How objects are organized into collections'], 0),
        question('Which node is commonly used as a general-purpose surface shader?', ['Principled BSDF', 'Image Output', 'Timeline Input'], 0),
        question('Where should a surface shader connect to produce a material?', ['The Surface input of Material Output', 'The camera lens', 'The object origin'], 0),
        question('Which property primarily sets a material base hue?', ['Base Color', 'Frame Rate', 'Viewport Clip'], 0),
        question('What does a high roughness value generally create?', ['A rougher, less sharp reflection', 'A brighter emission only', 'A transparent surface'], 0),
        question('What is the Metallic property used to describe?', ['How metallic the surface behaves', 'The size of the mesh', 'The number of keyframes'], 0),
        question('Which viewport mode is useful for previewing materials with lighting?', ['Material Preview', 'Wireframe only', 'Local View'], 0),
        question('What do shader nodes do?', ['Define and connect material shading operations', 'Create collections automatically', 'Set audio volume'], 0),
        question('What does a lower roughness value usually make reflections look?', ['Sharper and glossier', 'More diffuse and blurred', 'Invisible in every case'], 0),
        question('Why connect a shader to Material Output?', ['It sends the shader result to the rendered surface', 'It changes the object selection mode', 'It adds a new mesh'], 0)
      ]
    },
    {
      id: 'lighting',
      title: 'Lighting',
      folder: 'lighting',
      description: 'Choose light types and arrange a simple three-point lighting setup for clear renders.',
      image: 'logo%20%26%20icon/rendering-thumbnail.png',
      videos: [
        youtubeVideo('light-types', 'Light Types', 'rRraYhC-jMk'),
        youtubeVideo('three-point-lighting', 'Three-Point Lighting', 'QyP4AIZ_hsI')
      ],
      quiz: [
        question('Which light emits in all directions from one point?', ['Point light', 'Sun light', 'Area light'], 0),
        question('Which Blender light is designed to simulate parallel rays from a distant source?', ['Sun', 'Point', 'Spot'], 0),
        question('Which light type is often used for broad, soft illumination?', ['Area light', 'Point light only', 'Camera light'], 0),
        question('What shape does a Spot light illuminate?', ['A cone', 'A flat UV island', 'A bone chain'], 0),
        question('What is the key light in a three-point setup?', ['The main light shaping the subject', 'The light that renders the final image', 'A light used only for the background'], 0),
        question('What is the fill light commonly used for?', ['Softening dark shadows from the key light', 'Replacing the camera', 'Adding mesh topology'], 0),
        question('What can a rim or back light help with?', ['Separating the subject from the background', 'Unwrapping the mesh', 'Changing the output format'], 0),
        question('What usually happens when an area light becomes larger?', ['Its shadows become softer', 'Its colour changes to black', 'It stops illuminating the scene'], 0),
        question('Which setting changes how strong a light appears?', ['Power or Strength', 'UV Scale', 'Bone Roll'], 0),
        question('Why check highlights after adding lights?', ['To avoid washing out important surface detail', 'To remove all reflections', 'To prevent object selection'], 0)
      ]
    },
    {
      id: 'rigging',
      title: 'Rigging & Constraints',
      folder: 'rigging',
      description: 'Build armatures, connect bones to meshes and use constraints and inverse kinematics.',
      image: 'logo%20%26%20icon/animation-thumbnail.png',
      videos: [
        youtubeVideo('rigging-intro', 'Introduction to Rigging', '06DzmVzTiE8'),
        youtubeVideo('armatures', 'Armatures', 'FIfrBVDfBpM'),
        youtubeVideo('parenting', 'Parenting Objects and Bones', 'xEh-llCzRSQ'),
        youtubeVideo('bone-layers', 'Organizing Bone Layers', 'RJc_Q4lgGpI'),
        youtubeVideo('inverse-kinematics', 'Inverse Kinematics', 'yoVonk6Ufms'),
        youtubeVideo('copy-limit-constraint', 'Copy and Limit Constraints', 'v1U2bB0-Rnw'),
        youtubeVideo('tracking-constraints', 'Tracking Constraints', 'j1g9yMRuvR0'),
        youtubeVideo('transform-constraints', 'Transform Constraints', 'A084tAfUIFg')
      ],
      quiz: [
        question('What is an Armature used for?', ['A skeletal structure to pose and deform a character', 'A camera output format', 'A texture image'], 0),
        question('What is a bone hierarchy used for?', ['Parenting bones so movement can follow a rig structure', 'Sorting render files', 'Creating UV seams'], 0),
        question('Why parent a mesh to an armature?', ['So the armature can control the mesh during posing', 'So the mesh becomes a light', 'So Blender deletes the object'], 0),
        question('What does Inverse Kinematics help solve?', ['Bone-chain posing by moving an end target', 'Material colour selection', 'Render output paths'], 0),
        question('What can a Limit Rotation constraint do?', ['Restrict rotation to a defined range', 'Add texture pixels', 'Change the scene frame rate'], 0),
        question('What does a Copy Location constraint do?', ['Make an object follow another object position', 'Copy a material image', 'Duplicate every video file'], 0),
        question('What does a tracking constraint generally make an object do?', ['Orient toward a target', 'Unwrap its surface', 'Change its mesh selection mode'], 0),
        question('Which mode is commonly used to pose an armature?', ['Pose Mode', 'Texture Paint only', 'Sculpt Mode only'], 0),
        question('What do bone collections or layers help with?', ['Organizing and showing rig controls', 'Increasing render resolution', 'Editing sound effects'], 0),
        question('What does weight painting control?', ['How strongly bones influence mesh vertices', 'The weight of a video file', 'The camera focal length'], 0)
      ]
    },
    {
      id: 'rendering',
      title: 'Rendering & Output',
      folder: 'rendering',
      description: 'Set render dimensions and output options, then produce a final image from the camera.',
      image: 'logo%20%26%20icon/rendering-thumbnail.png',
      videos: [
        youtubeVideo('render-settings-intro', 'Introduction to Render Settings', 'j9gF27-UQg8'),
        youtubeVideo('render-dimensions', 'Render Dimensions and Metadata', 'pSdybOuSd4k'),
        youtubeVideo('render-output-settings', 'Render Output Settings', 'pf0TxSeyjDg')
      ],
      quiz: [
        question('What does the active camera determine?', ['The view used for the final render', 'The location of every light', 'The UV layout'], 0),
        question('What does pressing F12 normally do in Blender?', ['Render the current frame', 'Delete the current object', 'Open the UV Editor'], 0),
        question('What do render dimensions specify?', ['The output image width and height', 'The number of objects in a collection', 'The audio volume'], 0),
        question('What can increasing render samples help improve?', ['Noise in the rendered image', 'Mesh selection mode', 'The number of workspaces'], 0),
        question('Which is a common still-image output format?', ['PNG', 'BLEND only', 'MP3'], 0),
        question('What does the render engine setting choose?', ['The system used to calculate the render', 'The active editor panel', 'The object parenting mode'], 0),
        question('Why set an output path?', ['To choose where rendered files are saved', 'To choose the camera orbit speed', 'To create a new material'], 0),
        question('What does resolution percentage change?', ['The rendered dimensions relative to the set resolution', 'The number of UV seams', 'The length of every video'], 0),
        question('What should you check before a final render?', ['Camera framing, lighting and output settings', 'Only the object names', 'Only the sidebar width'], 0),
        question('What is the difference between rendering and viewing the scene?', ['Rendering calculates an output image from the scene', 'Rendering only selects objects', 'There is no camera involved in a render'], 0)
      ]
    }
  ];

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]);
  }

  function readSavedProgress() {
    if (window.BlenderProgress) {
      return window.BlenderProgress.read(STORAGE_KEY);
    }
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return saved && typeof saved === 'object' ? saved : {};
    } catch (error) {
      console.error('Saved video course progress could not be read:', error);
      return {};
    }
  }

  const savedProgress = readSavedProgress();
  const state = {
    completedVideos: Array.isArray(savedProgress.completedVideos) ? savedProgress.completedVideos : [],
    passedCategories: Array.isArray(savedProgress.passedCategories) ? savedProgress.passedCategories : [],
    quizScores: savedProgress.quizScores && typeof savedProgress.quizScores === 'object' ? savedProgress.quizScores : {},
    lastPlayed: savedProgress.lastPlayed && typeof savedProgress.lastPlayed === 'object' ? savedProgress.lastPlayed : null
  };

  function refreshProgressState() {
    const saved = readSavedProgress();
    state.completedVideos = Array.isArray(saved.completedVideos) ? saved.completedVideos : [];
    state.passedCategories = Array.isArray(saved.passedCategories) ? saved.passedCategories : [];
    state.quizScores = saved.quizScores && typeof saved.quizScores === 'object' ? saved.quizScores : {};
    state.lastPlayed = saved.lastPlayed && typeof saved.lastPlayed === 'object' ? saved.lastPlayed : null;
  };

  function saveProgress() {
    if (window.BlenderProgress) {
      window.BlenderProgress.write(STORAGE_KEY, state);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
    updateCourseAchievements();
    renderContinueLearningCard();
  }

  function isCategoryUnlocked(index) {
    return index === 0 || state.passedCategories.includes(courses[index - 1].id);
  }

  function videoSource(course, lesson) {
    if (lesson.youtubeId) {
      const source = new URL(`https://www.youtube.com/embed/${lesson.youtubeId}`);
      source.searchParams.set('enablejsapi', '1');
      source.searchParams.set('playsinline', '1');
      source.searchParams.set('rel', '0');
      if (window.location.origin !== 'null') {
        source.searchParams.set('origin', window.location.origin);
      }
      return source.toString();
    }
    return `${VIDEO_ROOT}/${encodeURIComponent(course.folder)}/${encodeURIComponent(lesson.file)}`;
  }

  function isCourseComplete(course) {
    return course.videos.every((lesson) => state.completedVideos.includes(lesson.id));
  }

  function getContinueTarget() {
    const lastPlayed = state.lastPlayed;
    let course = lastPlayed && courses.find((item) => item.id === lastPlayed.courseId);
    let lesson = course && course.videos.find((item) => item.id === lastPlayed.videoId);

    if (course && lesson && state.passedCategories.includes(course.id)) {
      const courseIndex = courses.indexOf(course);
      const nextCourse = courses[courseIndex + 1];
      if (nextCourse && isCategoryUnlocked(courseIndex + 1)) {
        course = nextCourse;
        if (isCourseComplete(course) && !state.passedCategories.includes(course.id)) {
          return { course, lesson: null, currentTime: 0, quiz: true };
        }
        lesson = course.videos.find((item) => !state.completedVideos.includes(item.id)) || course.videos[0];
        return { course, lesson, currentTime: 0 };
      }
    }

    if (course && lesson) {
      if (isCourseComplete(course) && !state.passedCategories.includes(course.id)) {
        return { course, lesson: null, currentTime: 0, quiz: true };
      }
      if (state.completedVideos.includes(lesson.id)) {
        lesson = course.videos.find((item) => !state.completedVideos.includes(item.id));
        if (lesson) return { course, lesson, currentTime: 0 };
        if (!state.passedCategories.includes(course.id)) {
          return { course, lesson: null, currentTime: 0, quiz: true };
        }
      } else {
        return {
          course,
          lesson,
          currentTime: Math.max(0, Number(lastPlayed.currentTime) || 0)
        };
      }
    }

    const pendingQuizIndex = courses.findIndex((item, index) => isCategoryUnlocked(index) && isCourseComplete(item) && !state.passedCategories.includes(item.id));
    if (pendingQuizIndex >= 0) {
      return { course: courses[pendingQuizIndex], lesson: null, currentTime: 0, quiz: true };
    }

    const nextCourseIndex = courses.findIndex((item, index) => isCategoryUnlocked(index) && !isCourseComplete(item));
    if (nextCourseIndex >= 0) {
      course = courses[nextCourseIndex];
      lesson = course.videos.find((item) => !state.completedVideos.includes(item.id));
      return { course, lesson, currentTime: 0 };
    }

    course = courses[courses.length - 1];
    lesson = course.videos[course.videos.length - 1];
    return { course, lesson, currentTime: 0, complete: true };
  }

  function renderContinueLearningCard() {
    const grid = document.getElementById('courseCardsGrid');
    if (!grid) return;
    const target = getContinueTarget();
    const { course, lesson } = target;
    const lessonQuery = lesson ? `&lesson=${encodeURIComponent(lesson.id)}` : '';
    const href = `video-courses.html?category=${encodeURIComponent(course.id)}${lessonQuery}`;
    const hasHistory = Boolean(state.lastPlayed || state.completedVideos.length || state.passedCategories.length);
    const title = target.complete
      ? 'All video topics complete'
      : target.quiz
        ? 'Ready for your topic quiz'
        : target.currentTime > 0
          ? 'Resume where you stopped'
          : hasHistory
            ? 'Continue learning'
            : 'Start your first lesson';
    const description = target.complete
      ? 'Review any of your completed Blender lessons.'
      : target.quiz
        ? `You finished the videos in ${course.title}. Continue to its 10-question quiz.`
        : lesson
          ? `${course.title} · ${lesson.title}${target.currentTime > 0 ? ` · Resume at ${Math.floor(target.currentTime / 60)}:${String(Math.floor(target.currentTime % 60)).padStart(2, '0')}` : ''}`
          : course.title;
    const titleSearch = `${title} ${description}`.toLowerCase();
    grid.innerHTML = `<a class="course-card continue-learning-card" href="${href}" data-title="${escapeHtml(titleSearch)}">
      <div class="card-media"><img src="${course.image}" alt="" /><span class="resume-play-icon"><i data-lucide="${target.quiz ? 'clipboard-check' : 'play'}"></i></span></div>
      <div class="card-body">
        <span class="section-kicker">${target.complete ? 'COURSE COMPLETE' : target.quiz ? 'NEXT STEP' : hasHistory ? 'YOUR LAST SESSION' : 'START HERE'}</span>
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(description)}</p>
        <span class="continue-card-link">${target.quiz ? 'Continue to quiz' : target.complete ? 'Review lessons' : 'Continue lesson'}</span>
      </div>
    </a>`;
    if (window.lucide) lucide.createIcons();
  }

  const achievementDetails = {
    first_lesson: ['First Lesson', 'badge-first-lesson.png'],
    model_maker: ['Model Maker', 'badge-model-maker.png'],
    texture_pro: ['Texture Pro', 'badge-texture-pro.png'],
    animator: ['Animator', 'badge-animator.png']
  };

  function showCourseAchievement(id) {
    const details = achievementDetails[id];
    const popup = document.getElementById('achievementPopup');
    if (!details || !popup) return;
    document.getElementById('achievementPopupBadge').src = `Achievement Badges icon/${details[1]}`;
    document.getElementById('achievementPopupName').textContent = details[0];
    popup.classList.add('show');
    window.clearTimeout(showCourseAchievement.timer);
    showCourseAchievement.timer = window.setTimeout(() => popup.classList.remove('show'), 4200);
  }

  function updateCourseAchievements() {
    let unlocked;
    if (window.BlenderProgress) {
      const saved = window.BlenderProgress.read('ba_achievements_v1');
      unlocked = Array.isArray(saved) ? saved : [];
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem('ba_achievements_v1') || '[]');
        unlocked = Array.isArray(saved) ? saved : [];
      } catch (error) {
        console.error('Saved achievements could not be read:', error);
        unlocked = [];
      }
    }
    const completed = new Set(state.completedVideos);
    const earned = [
      completed.size > 0 && 'first_lesson',
      state.passedCategories.includes('modeling') && 'model_maker',
      state.passedCategories.includes('texturing') && 'texture_pro',
      state.passedCategories.includes('rigging') && 'animator'
    ].filter(Boolean);
    const newlyEarned = earned.filter((id) => !unlocked.includes(id));
    if (!newlyEarned.length) return;
    const updated = [...unlocked, ...newlyEarned];
    if (window.BlenderProgress) {
      window.BlenderProgress.write('ba_achievements_v1', updated);
    } else {
      localStorage.setItem('ba_achievements_v1', JSON.stringify(updated));
    }
    newlyEarned.forEach(showCourseAchievement);
    window.dispatchEvent(new CustomEvent('ba:achievements-updated', { detail: updated }));
  }

  function renderHomeCards() {
    const grid = document.getElementById('videoCourseCards');
    if (!grid) return;
    grid.innerHTML = courses.map((course) => {
      const link = `video-courses.html?category=${encodeURIComponent(course.id)}`;
      const titleSearch = `${course.title} ${course.description}`.toLowerCase();
      const lessonLabel = course.videos.length === 1 ? 'video lesson' : 'video lessons';
      return `<a class="course-card video-course-home-card" href="${link}" data-title="${escapeHtml(titleSearch)}" aria-label="Open ${escapeHtml(course.title)} video course">
        <div class="card-media">
          <img src="${course.image}" alt="${escapeHtml(course.title)}" loading="lazy" />
          <span class="media-play-btn" aria-hidden="true"><i data-lucide="play"></i></span>
        </div>
        <div class="card-body">
          <h3>${escapeHtml(course.title)}</h3>
          <p>${escapeHtml(course.description)}</p>
          <span class="full-lesson-link">Open ${course.videos.length} ${lessonLabel} →</span>
          <div class="card-footer">
            <div class="meta-pills">
              <span class="pill pill-beginner">${course.videos.length} ${course.videos.length === 1 ? 'video' : 'videos'}</span>
              <span class="duration-text">10-question quiz</span>
            </div>
          </div>
        </div>
      </a>`;
    }).join('');
    if (window.lucide) lucide.createIcons();
  }

  function initCoursePage() {
    const courseGrid = document.getElementById('videoCourseGrid');
    const detail = document.getElementById('videoCourseDetail');
    const lessonList = document.getElementById('videoLessonList');
    const quizPanel = document.getElementById('categoryQuiz');
    const quizContent = document.getElementById('categoryQuizContent');
    const notice = document.getElementById('videoCourseNotice');
    const summary = document.getElementById('videoCourseSummary');
    const toast = document.getElementById('videoCourseToast');
    let activeCourse = null;
    let quizSession = null;
    let toastTimer;
    const youtubePlayers = new Map();

    function showNotice(message) {
      notice.textContent = message;
      notice.hidden = false;
    }

    function showToast(message) {
      toast.textContent = message;
      toast.classList.add('show');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2800);
    }

    function updateSummary() {
      const totalVideos = courses.reduce((total, course) => total + course.videos.length, 0);
      const completeCount = state.completedVideos.filter((id, index, list) => list.indexOf(id) === index).length;
      summary.innerHTML = `<strong>${completeCount} / ${totalVideos} videos watched</strong><span>${state.passedCategories.length} / ${courses.length} quizzes passed · 7/10 required to unlock the next topic</span>`;
    }

    function renderCourseCards() {
      courseGrid.innerHTML = courses.map((course, index) => {
        const unlocked = isCategoryUnlocked(index);
        const passed = state.passedCategories.includes(course.id);
        const selected = activeCourse && activeCourse.id === course.id;
        const status = passed ? 'Quiz passed' : unlocked ? 'Ready to start' : 'Locked';
        const lessonLabel = course.videos.length === 1 ? 'lesson' : 'lessons';
        const classNames = ['video-category-card'];
        if (passed) classNames.push('is-complete');
        if (selected) classNames.push('is-selected');
        return `<button type="button" class="${classNames.join(' ')}" data-course-id="${course.id}" aria-pressed="${Boolean(selected)}" ${unlocked ? '' : 'disabled'}>
          <img src="${course.image}" alt="" loading="lazy" />
          <span class="video-category-status">${status}</span>
          <strong>${escapeHtml(course.title)}</strong>
          <span class="video-category-description">${escapeHtml(course.description)}</span>
          <span class="video-category-meta">${course.videos.length} ${lessonLabel} · 10-question quiz</span>
          <span class="video-category-action">${passed ? 'Review lessons' : unlocked ? 'Start topic' : 'Pass previous quiz to unlock'}</span>
        </button>`;
      }).join('');
    }

    function videosCompleted(course) {
      return course.videos.every((lesson) => state.completedVideos.includes(lesson.id));
    }

    function renderQuizPassed(score) {
      const courseIndex = courses.indexOf(activeCourse);
      const nextCourse = courses[courseIndex + 1];
      const nextAction = nextCourse
        ? `<button type="button" class="btn btn-green" data-quiz-action="next" data-next-course="${nextCourse.id}">Continue to ${escapeHtml(nextCourse.title)}</button>`
        : '<p class="video-course-success">You have completed every video course. Excellent work!</p>';
      quizContent.innerHTML = `<div class="video-quiz-result passed">
        <strong>Quiz passed: ${score} / 10</strong>
        <p>The next topic is now unlocked.</p>
        ${nextAction}
      </div>`;
    }

    function renderQuizIntro() {
      quizContent.innerHTML = `<div class="video-quiz-intro">
        <p>All ${activeCourse.videos.length} videos are complete. Take the 10-question quiz to unlock the next topic.</p>
        <button type="button" class="btn btn-green" data-quiz-action="start">Start quiz</button>
      </div>`;
    }

    function renderQuizQuestion() {
      const currentQuestion = quizSession.questions[quizSession.questionIndex];
      const questionNumber = quizSession.questionIndex + 1;
      quizContent.innerHTML = `<p class="quiz-progress">Question ${questionNumber} of 10</p>
        <p class="video-quiz-question">${escapeHtml(currentQuestion.text)}</p>
        <div class="video-quiz-answers">
          ${currentQuestion.answers.map((answer, index) => `<button type="button" class="btn btn-cream video-quiz-answer" data-answer-index="${index}">${String.fromCharCode(65 + index)}. ${escapeHtml(answer)}</button>`).join('')}
        </div>
        <p class="video-quiz-feedback" id="videoQuizFeedback" aria-live="polite"></p>
        <div class="video-quiz-actions"></div>`;
    }

    function startQuiz() {
      const questions = activeCourse.quiz.map((item) => {
        const answers = item.answers.map((answer, index) => ({ answer, correct: index === item.correct }));
        for (let index = answers.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          [answers[index], answers[swapIndex]] = [answers[swapIndex], answers[index]];
        }
        return {
          text: item.text,
          answers: answers.map((item) => item.answer),
          correct: answers.findIndex((item) => item.correct)
        };
      });
      quizSession = { questionIndex: 0, score: 0, answered: false, questions };
      renderQuizQuestion();
    }

    function finishQuiz() {
      const passed = quizSession.score >= 7;
      const score = quizSession.score;
      if (passed) {
        if (!state.passedCategories.includes(activeCourse.id)) {
          state.passedCategories.push(activeCourse.id);
        }
        state.quizScores[activeCourse.id] = score;
        saveProgress();
        updateSummary();
        renderCourseCards();
        renderQuizPassed(score);
      } else {
        quizContent.innerHTML = `<div class="video-quiz-result failed">
          <strong>Score: ${score} / 10</strong>
          <p>You need at least 7 correct answers to unlock the next topic. Review the videos and try again.</p>
          <button type="button" class="btn btn-green" data-quiz-action="retry">Try again</button>
        </div>`;
      }
    }

    function updateCourseProgress() {
      const completeCount = activeCourse.videos.filter((lesson) => state.completedVideos.includes(lesson.id)).length;
      const percent = Math.round((completeCount / activeCourse.videos.length) * 100);
      document.getElementById('activeCourseProgressText').textContent = `${completeCount} of ${activeCourse.videos.length} videos watched`;
      document.getElementById('activeCourseProgressPercent').textContent = `${percent}%`;
      document.getElementById('activeCourseProgressFill').style.width = `${percent}%`;
      activeCourse.videos.forEach((lesson) => {
        const status = lessonList.querySelector(`[data-video-status="${lesson.id}"]`);
        const hint = lessonList.querySelector(`[data-video-lesson="${lesson.id}"] .video-lesson-hint`);
        const completed = state.completedVideos.includes(lesson.id);
        if (status) {
          status.textContent = completed ? 'Completed' : 'Watch to the end';
          status.classList.toggle('is-complete', completed);
        }
        if (hint && completed) hint.textContent = 'This video is complete. You can replay it any time.';
      });

      const allComplete = completeCount === activeCourse.videos.length;
      quizPanel.hidden = !allComplete;
      if (allComplete) {
        document.getElementById('categoryQuizTitle').textContent = `${activeCourse.title} quiz`;
        if (state.passedCategories.includes(activeCourse.id)) {
          renderQuizPassed(state.quizScores[activeCourse.id] || 7);
        } else if (!quizSession) {
          renderQuizIntro();
        }
      }
    }

    function rememberLastPlayed(currentTime, lesson, course) {
      const playedCourse = course || activeCourse;
      if (!playedCourse || !lesson) return;
      state.lastPlayed = {
        courseId: playedCourse.id,
        videoId: lesson.id,
        currentTime: Math.max(0, Number(currentTime) || 0),
        courseTitle: playedCourse.title,
        lessonTitle: lesson.title,
        updatedAt: Date.now()
      };
      saveProgress();
    }

    function completeVideo(lesson, course) {
      const completedCourse = course || activeCourse;
      if (!completedCourse || !lesson) return;
      const firstCompletion = !state.completedVideos.includes(lesson.id);
      if (firstCompletion) state.completedVideos.push(lesson.id);
      const nextLesson = completedCourse.videos.find((item) => !state.completedVideos.includes(item.id)) || lesson;
      state.lastPlayed = {
        courseId: completedCourse.id,
        videoId: nextLesson.id,
        currentTime: 0,
        courseTitle: completedCourse.title,
        lessonTitle: nextLesson.title,
        updatedAt: Date.now()
      };
      saveProgress();
      updateSummary();
      if (activeCourse === completedCourse) updateCourseProgress();
      if (firstCompletion) showToast('Lesson video completed');
    }

    function syncYouTubePlaybackState() {
      const playing = Array.from(youtubePlayers.values()).some((player) =>
        player.getPlayerState() === window.YT.PlayerState.PLAYING
      );
      window.dispatchEvent(new CustomEvent('ba:youtube-player-state', { detail: { playing } }));
    }

    function destroyYouTubePlayers() {
      if (!youtubePlayers.size) return;
      const players = Array.from(youtubePlayers.values());
      youtubePlayers.clear();
      players.forEach((player) => player.destroy());
      window.dispatchEvent(new CustomEvent('ba:youtube-player-state', { detail: { playing: false } }));
    }

    function initializeYouTubePlayers(course) {
      const frames = Array.from(lessonList.querySelectorAll('iframe[data-youtube-player]'));
      if (!frames.length) return;

      loadYouTubeApi().then(() => {
        if (activeCourse !== course) return;
        frames.forEach((frame) => {
          if (!frame.isConnected) return;
          const lesson = course.videos.find((item) => item.id === frame.dataset.videoId);
          if (!lesson) return;
          const player = new window.YT.Player(frame, {
            events: {
              onReady(event) {
                const resumePosition = Number(frame.dataset.resumeAt) || 0;
                if (resumePosition > 0) event.target.seekTo(resumePosition, true);
              },
              onStateChange(event) {
                const playerState = window.YT.PlayerState;
                if (event.data === playerState.PLAYING) {
                  youtubePlayers.forEach((otherPlayer) => {
                    if (
                      otherPlayer !== event.target &&
                      otherPlayer.getPlayerState() === playerState.PLAYING
                    ) {
                      otherPlayer.pauseVideo();
                    }
                  });
                  lessonList.querySelectorAll('video[data-tutorial-video]').forEach((videoPlayer) => {
                    if (!videoPlayer.paused) videoPlayer.pause();
                  });
                  rememberLastPlayed(event.target.getCurrentTime(), lesson, course);
                } else if (event.data === playerState.PAUSED) {
                  rememberLastPlayed(event.target.getCurrentTime(), lesson, course);
                } else if (event.data === playerState.ENDED) {
                  completeVideo(lesson, course);
                }
                syncYouTubePlaybackState();
              }
            }
          });
          youtubePlayers.set(lesson.id, player);
        });
      }).catch((error) => {
        if (activeCourse === course) {
          showNotice('YouTube videos could not be connected. Check your internet connection and reload the page.');
        }
        console.error('YouTube player initialization failed:', error);
      });
    }

    function renderLessons(requestedLessonId) {
      destroyYouTubePlayers();
      lessonList.innerHTML = activeCourse.videos.map((lesson, index) => {
        const completed = state.completedVideos.includes(lesson.id);
        const source = videoSource(activeCourse, lesson);
        const resumePosition = state.lastPlayed &&
          state.lastPlayed.courseId === activeCourse.id &&
          state.lastPlayed.videoId === lesson.id &&
          requestedLessonId === lesson.id
          ? Math.max(0, Number(state.lastPlayed.currentTime) || 0)
          : 0;
        return `<article class="video-lesson-card" data-video-lesson="${lesson.id}">
          <div class="video-lesson-heading">
            <div><span class="video-lesson-number">LESSON ${String(index + 1).padStart(2, '0')}</span><h3>${escapeHtml(lesson.title)}</h3></div>
            <span class="video-lesson-status${completed ? ' is-complete' : ''}" data-video-status="${lesson.id}">${completed ? 'Completed' : 'Watch to the end'}</span>
          </div>
          ${lesson.youtubeId
            ? `<iframe class="tutorial-video youtube-course-player" data-youtube-player data-video-id="${escapeHtml(lesson.id)}" data-resume-at="${resumePosition}" src="${source}" title="${escapeHtml(lesson.title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
            : `<video class="tutorial-video" data-tutorial-video data-video-id="${escapeHtml(lesson.id)}" data-resume-at="${resumePosition}" controls playsinline preload="${resumePosition > 0 ? 'metadata' : 'none'}" poster="${activeCourse.image}">
                <source src="${source}" type="video/mp4" />
                Your browser does not support MP4 video playback.
              </video>`}
          <p class="video-lesson-hint">${completed ? 'This video is complete. You can replay it any time.' : 'This lesson is marked complete when the video reaches the end.'}</p>
        </article>`;
      }).join('');

      initializeYouTubePlayers(activeCourse);
      lessonList.querySelectorAll('video[data-tutorial-video]').forEach((player) => {
        const lesson = activeCourse.videos.find((item) => item.id === player.dataset.videoId);
        let lastSavedSecond = -1;
        if (Number(player.dataset.resumeAt) > 0) {
          player.addEventListener('loadedmetadata', () => {
            const resumePosition = Number(player.dataset.resumeAt);
            if (resumePosition < player.duration) player.currentTime = resumePosition;
          }, { once: true });
          player.load();
        }
        player.addEventListener('play', () => rememberLastPlayed(player.currentTime, lesson));
        player.addEventListener('timeupdate', () => {
          const currentSecond = Math.floor(player.currentTime);
          if (currentSecond >= 0 && currentSecond % 5 === 0 && currentSecond !== lastSavedSecond) {
            lastSavedSecond = currentSecond;
            rememberLastPlayed(player.currentTime, lesson);
          }
        });
        player.addEventListener('pause', () => {
          if (!player.ended) rememberLastPlayed(player.currentTime, lesson);
        });
        player.addEventListener('ended', () => completeVideo(lesson));
      });
      updateCourseProgress();
    }

    function selectCourse(courseId, scrollToDetail, requestedLessonId) {
      const index = courses.findIndex((course) => course.id === courseId);
      if (index < 0) {
        showNotice('That video course could not be found.');
        return;
      }
      if (!isCategoryUnlocked(index)) {
        showNotice('This topic is locked. Complete every video and pass the previous topic quiz with 7/10 or higher.');
        return;
      }
      notice.hidden = true;
      activeCourse = courses[index];
      quizSession = null;
      detail.hidden = false;
      document.getElementById('activeCourseMeta').textContent = `TOPIC ${String(index + 1).padStart(2, '0')} OF ${courses.length}`;
      document.getElementById('activeCourseTitle').textContent = activeCourse.title;
      document.getElementById('activeCourseDescription').textContent = activeCourse.description;
      renderCourseCards();
      renderLessons(requestedLessonId);
      if (scrollToDetail) {
        window.requestAnimationFrame(() => detail.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    }

    courseGrid.addEventListener('click', (event) => {
      const button = event.target.closest('[data-course-id]');
      if (button && !button.disabled) selectCourse(button.dataset.courseId, false);
    });

    lessonList.addEventListener('play', (event) => {
      if (!(event.target instanceof HTMLVideoElement)) return;
      youtubePlayers.forEach((player) => {
        if (player.getPlayerState() === window.YT.PlayerState.PLAYING) player.pauseVideo();
      });
      lessonList.querySelectorAll('video').forEach((player) => {
        if (player !== event.target && !player.paused) player.pause();
      });
    }, true);
    window.addEventListener('pagehide', () => {
      if (!activeCourse) return;
      const playingVideo = Array.from(lessonList.querySelectorAll('video')).find((player) => !player.paused && !player.ended);
      if (playingVideo) {
        const lesson = activeCourse.videos.find((item) => item.id === playingVideo.dataset.videoId);
        rememberLastPlayed(playingVideo.currentTime, lesson);
        return;
      }
      const playingYouTube = Array.from(youtubePlayers.entries()).find(([, player]) =>
        player.getPlayerState() === window.YT.PlayerState.PLAYING
      );
      if (!playingYouTube) return;
      const [videoId, player] = playingYouTube;
      const lesson = activeCourse.videos.find((item) => item.id === videoId);
      rememberLastPlayed(player.getCurrentTime(), lesson);
      player.pauseVideo();
    });

    quizContent.addEventListener('click', (event) => {
      const answerButton = event.target.closest('[data-answer-index]');
      if (answerButton && quizSession && !quizSession.answered) {
        const questionData = quizSession.questions[quizSession.questionIndex];
        const selectedAnswer = Number(answerButton.dataset.answerIndex);
        quizSession.answered = true;
        if (selectedAnswer === questionData.correct) quizSession.score += 1;
        quizContent.querySelectorAll('[data-answer-index]').forEach((button) => {
          button.disabled = true;
          const isCorrect = Number(button.dataset.answerIndex) === questionData.correct;
          button.classList.toggle('is-correct', isCorrect);
          button.classList.toggle('is-incorrect', button === answerButton && !isCorrect);
        });
        const feedback = document.getElementById('videoQuizFeedback');
        feedback.textContent = selectedAnswer === questionData.correct ? 'Correct!' : `Not quite. The correct answer is ${questionData.answers[questionData.correct]}.`;
        feedback.classList.toggle('is-correct', selectedAnswer === questionData.correct);
        const nextButton = document.createElement('button');
        nextButton.type = 'button';
        nextButton.className = 'btn btn-green';
        nextButton.dataset.quizAction = 'next-question';
        nextButton.textContent = quizSession.questionIndex === 9 ? 'See results' : 'Next question';
        quizContent.querySelector('.video-quiz-actions').appendChild(nextButton);
        return;
      }

      const actionButton = event.target.closest('[data-quiz-action]');
      if (!actionButton) return;
      if (actionButton.dataset.quizAction === 'start' || actionButton.dataset.quizAction === 'retry') {
        startQuiz();
      } else if (actionButton.dataset.quizAction === 'next-question' && quizSession && quizSession.answered) {
        if (quizSession.questionIndex === 9) {
          finishQuiz();
        } else {
          quizSession.questionIndex += 1;
          quizSession.answered = false;
          renderQuizQuestion();
        }
      } else if (actionButton.dataset.quizAction === 'next') {
        selectCourse(actionButton.dataset.nextCourse, true);
      }
    });

    document.getElementById('backToVideoCourses').addEventListener('click', () => {
      detail.hidden = true;
      activeCourse = null;
      quizSession = null;
      renderCourseCards();
      document.getElementById('videoCourseGrid').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    renderCourseCards();
    updateSummary();

    const requestedCategory = new URLSearchParams(window.location.search).get('category');
    if (requestedCategory) {
      const requestedIndex = courses.findIndex((course) => course.id === requestedCategory);
      if (requestedIndex < 0) {
        showNotice('That video course could not be found. Choose a topic below.');
      } else if (!isCategoryUnlocked(requestedIndex)) {
        const firstAvailable = courses.find((course, index) => isCategoryUnlocked(index) && !state.passedCategories.includes(course.id));
        if (firstAvailable) selectCourse(firstAvailable.id, true);
        showNotice('That topic is locked. Finish the current topic and pass its quiz to unlock it.');
      } else {
        selectCourse(requestedCategory, true, new URLSearchParams(window.location.search).get('lesson'));
      }
    }

    window.addEventListener('ba:progress-loaded', () => {
      refreshProgressState();
      renderCourseCards();
      updateSummary();
      if (activeCourse) {
        renderLessons(new URLSearchParams(window.location.search).get('lesson'));
      }
    });
  }

  refreshProgressState();
  renderHomeCards();
  renderContinueLearningCard();
  updateCourseAchievements();
  if (document.getElementById('videoCoursePage')) initCoursePage();
  window.addEventListener('pageshow', () => {
    refreshProgressState();
    renderHomeCards();
    renderContinueLearningCard();
    updateCourseAchievements();
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    refreshProgressState();
    renderHomeCards();
    renderContinueLearningCard();
    updateCourseAchievements();
  });
  window.addEventListener('ba:progress-loaded', () => {
    refreshProgressState();
    renderHomeCards();
    renderContinueLearningCard();
    updateCourseAchievements();
  });
})();
