document.querySelectorAll('[data-complete-lesson]').forEach((button) => {
  const taskIds = button.dataset.taskIds.split(',');
  const achievementIds = button.dataset.achievements.split(',');
  function readDoneTasks() {
    if (window.BlenderProgress) {
      const saved = window.BlenderProgress.read('ba_done_tasks_v5');
      return Array.isArray(saved) ? saved : [];
    }
    return JSON.parse(localStorage.getItem('ba_done_tasks_v5') || '[]');
  }
  let completedTasks = readDoneTasks();

  function setCompletedState() {
    const alreadyComplete = taskIds.every((taskId) => completedTasks.includes(taskId));
    if (alreadyComplete) {
      button.textContent = 'Lesson completed ✓';
      button.disabled = true;
    }
  }

  setCompletedState();

  button.addEventListener('click', () => {
    const done = readDoneTasks();
    const newTasks = taskIds.filter((taskId) => !done.includes(taskId));
    if (!newTasks.length) {
      setCompletedState();
      return;
    }

    done.push(...newTasks);
    if (window.BlenderProgress) {
      window.BlenderProgress.write('ba_done_tasks_v5', done);
    } else {
      localStorage.setItem('ba_done_tasks_v5', JSON.stringify(done));
    }
    const currentProgress = window.BlenderProgress
      ? Number(window.BlenderProgress.read('ba_progress_v5') || 0)
      : Number(localStorage.getItem('ba_progress_v5') || '0');
    const taskProgress = {
      video_fundamentals: 10,
      video_modelling: 15,
      video_materials: 15,
      video_animation: 20
    };
    const gainedProgress = newTasks.reduce((total, taskId) => total + (taskProgress[taskId] || 0), 0);
    const nextProgress = Math.min(100, currentProgress + gainedProgress);
    if (window.BlenderProgress) {
      window.BlenderProgress.write('ba_progress_v5', nextProgress);
    } else {
      localStorage.setItem('ba_progress_v5', String(nextProgress));
    }

    const achievementDefinitions = {
      first_lesson: { name: 'First Lesson', image: 'badge-first-lesson.png' },
      model_maker: { name: 'Model Maker', image: 'badge-model-maker.png' },
      texture_pro: { name: 'Texture Pro', image: 'badge-texture-pro.png' },
      animator: { name: 'Animator', image: 'badge-animator.png' }
    };
    const unlocked = window.BlenderProgress
      ? (window.BlenderProgress.read('ba_achievements_v1') || [])
      : JSON.parse(localStorage.getItem('ba_achievements_v1') || '[]');
    const newAchievements = achievementIds
      .filter((id) => !unlocked.includes(id) && achievementDefinitions[id])
      .map((id) => ({ id, ...achievementDefinitions[id] }));
    unlocked.push(...newAchievements.map((achievement) => achievement.id));
    if (window.BlenderProgress) {
      window.BlenderProgress.write('ba_achievements_v1', unlocked);
    } else {
      localStorage.setItem('ba_achievements_v1', JSON.stringify(unlocked));
    }

    newAchievements.forEach((achievement, index) => {
      window.setTimeout(() => {
        let popup = document.getElementById('achievementPopup');
        if (!popup) {
          popup = document.createElement('div');
          popup.id = 'achievementPopup';
          popup.className = 'achievement-popup';
          popup.innerHTML = '<img alt=""><div><span>Achievement unlocked</span><strong></strong></div>';
          document.body.appendChild(popup);
        }
        popup.querySelector('img').src = `Achievement Badges icon/${achievement.image}`;
        popup.querySelector('strong').textContent = achievement.name;
        popup.classList.add('show');
        window.setTimeout(() => popup.classList.remove('show'), 4200);
        window.setTimeout(() => {
          new Audio('Audio & Sound Effects/achievement-unlocked.mp3').play().catch(() => {});
        }, 110);
      }, index * 4300);
    });

    button.textContent = 'Lesson completed ✓';
    button.disabled = true;
    window.setTimeout(() => {
      new Audio('Audio & Sound Effects/lesson-complete.mp3').play().catch(() => {});
    }, 110);
  });
});
window.addEventListener('ba:progress-loaded', () => {
  document.querySelectorAll('[data-complete-lesson]').forEach((button) => {
    const taskIds = button.dataset.taskIds.split(',');
    const completedTasks = window.BlenderProgress
      ? window.BlenderProgress.read('ba_done_tasks_v5')
      : JSON.parse(localStorage.getItem('ba_done_tasks_v5') || '[]');
    const alreadyComplete = Array.isArray(completedTasks) &&
      taskIds.every((taskId) => completedTasks.includes(taskId));
    if (alreadyComplete) {
      button.textContent = 'Lesson completed \u2713';
      button.disabled = true;
    } else {
      button.textContent = 'Complete lesson';
      button.disabled = false;
    }
  });
});
