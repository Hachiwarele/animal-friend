const missionGroups = {
  daily: {
    name: 'デイリー', reset: '毎日 0:00 更新',
    tasks: [
      { id: 'variety-fish', title: '魚を2種類釣る', goal: 2, reward: 60, unit: '種類', progress: log => Object.keys(log.fish).length },
      { id: 'catch-bugs', title: '虫を3匹捕まえる', goal: 3, reward: 70, unit: '匹', progress: log => totalCaught(log.bug) },
      { id: 'catch-white', title: '花にとまったモンシロチョウを捕まえる', goal: 1, reward: 80, unit: '匹', progress: log => log.bug.white || 0 }
    ]
  },
  weekly: {
    name: 'ウィークリー', reset: '毎週月曜 0:00 更新',
    tasks: [
      { id: 'catch-fish', title: '魚を15匹釣る', goal: 15, reward: 250, unit: '匹', progress: log => totalCaught(log.fish) },
      { id: 'catch-bugs', title: '虫を12匹捕まえる', goal: 12, reward: 250, unit: '匹', progress: log => totalCaught(log.bug) },
      { id: 'variety-all', title: '魚と虫を合わせて8種類捕まえる', goal: 8, reward: 400, unit: '種類',
        progress: log => Object.keys(log.fish).length + Object.keys(log.bug).length }
    ]
  }
};

function totalCaught(collection) {
  return Object.values(collection).reduce((total, amount) => total + amount, 0);
}
function missionLogs(state, now = new Date()) {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  const dateKey = date => [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-');
  const starts = { daily: dateKey(now), weekly: dateKey(monday) };
  state.missions ??= {};
  for (const [group, start] of Object.entries(starts)) {
    if (state.missions[group]?.start !== start) {
      state.missions[group] = { start, fish: {}, bug: {}, claimed: [] };
    }
  }
  return state.missions;
}
function recordMissionCatch(state, kind, id) {
  for (const log of Object.values(missionLogs(state))) {
    log[kind][id] = (log[kind][id] || 0) + 1;
  }
}
function missionBoard(state) {
  const logs = missionLogs(state);
  return `<div class="mission-board"><h3 class="mission-board-title">島の掲示板</h3>${Object.entries(missionGroups).map(([group, { name, reset, tasks }]) => {
    const log = logs[group];
    return `<section class="mission-group"><h3>${name}</h3><p class="mission-reset">${reset} · 端末の時刻</p>
      ${tasks.map(task => {
        const progress = Math.min(task.progress(log), task.goal);
        const claimed = log.claimed.includes(task.id);
        return `<article class="mission-task"><h4>${task.title}</h4>
          <div class="mission-meter"><progress aria-label="${task.title}の進み具合" max="${task.goal}" value="${progress}"></progress>
          <span>${progress} / ${task.goal} ${task.unit}</span></div>
          <div class="mission-reward"><span>＋${task.reward} コイン</span>
          <button type="button" class="secondary" data-mission-group="${group}" data-mission="${task.id}"
            ${claimed || progress < task.goal ? 'disabled' : ''}>${claimed ? '受け取り済み' : '受け取る'}</button></div></article>`;
      }).join('')}</section>`;
  }).join('')}<p class="note" id="mission-notice" role="status" hidden></p></div>`;
}
function claimMission(state, group, id) {
  const task = missionGroups[group]?.tasks.find(item => item.id === id);
  if (!task) return 0;
  const log = missionLogs(state)[group];
  if (log.claimed.includes(id) || task.progress(log) < task.goal) return 0;
  log.claimed.push(id);
  state.coins += task.reward;
  return task.reward;
}
