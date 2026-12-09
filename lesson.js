document.querySelectorAll('[data-complete-lesson]').forEach((button) => {
  const taskIds = button.dataset.taskIds.split(',');
  const achievementIds = button.dataset.achievements.split(',');
  const completedTasks = JSON.parse(localStorage.getItem('ba_done_tasks_v5') || '[]');

  function setCompletedState() {
    const alreadyComplete = taskIds.every((taskId) => completedTasks.includes(taskId));
    if (alreadyComplete) {
      button.textContent = 'Lesson completed ✓';
      button.disabled = true;
    }
  }

  setCompletedState();

  button.addEventListener('click', () => {
    const done = JSON.parse(localStorage.getItem('ba_done_tasks_v5') || '[]');
    const newTasks = taskIds.filter((taskId) => !done.includes(taskId));
    if (!newTasks.length) {
      setCompletedState();
      return;
    }

    done.push(...newTasks);
    localStorage.setItem('ba_done_tasks_v5', JSON.stringify(done));
    const currentProgress = Number(localStorage.getItem('ba_progress_v5') || '0');
    const taskProgress = {
      video_fundamentals: 10,
      video_modelling: 15,
      video_materials: 15,
      video_animation: 20
    };
    const gainedProgress = newTasks.reduce((total, taskId) => total + (taskProgress[taskId] || 0), 0);
    localStorage.setItem('ba_progress_v5', String(Math.min(100, currentProgress + gainedProgress)));

    const achievementDefinitions = {
      first_lesson: { name: 'First Lesson', image: 'badge-first-lesson.png' },
      model_maker: { name: 'Model Maker', image: 'badge-model-maker.png' },
      texture_pro: { name: 'Texture Pro', image: 'badge-texture-pro.png' },
      animator: { name: 'Animator', image: 'badge-animator.png' }
    };
    const unlocked = JSON.parse(localStorage.getItem('ba_achievements_v1') || '[]');
    const newAchievements = achievementIds
      .filter((id) => !unlocked.includes(id) && achievementDefinitions[id])
      .map((id) => ({ id, ...achievementDefinitions[id] }));
    unlocked.push(...newAchievements.map((achievement) => achievement.id));
    localStorage.setItem('ba_achievements_v1', JSON.stringify(unlocked));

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
