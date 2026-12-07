const originalFish = [
  ['aji','アジ','🐟',28,1050,30,'群れで泳ぐことが多い。','体の横に硬いウロコが並んでいる。','夕方の港でも群れが見られる。'],
  ['iwashi','イワシ','🐟',35,870,24,'銀色の体が光を反射する。','大きな群れで身を守る。','小さなプランクトンを食べる。'],
  ['kisu','シロギス','🐠',46,735,18,'砂地の浅い海にすむ。','砂の中の小さな生き物を探す。','細長い体で海底の近くを泳ぐ。'],
  ['mebaru','メバル','🐠',62,605,13,'大きな目が特徴。','岩場や海藻の近くに隠れる。','夜に活発になる種類がいる。'],
  ['kawahagi','カワハギ','🐠',85,470,10,'体は左右に平たい。','口が小さく、器用にエサをついばむ。','背中の長いとげを立てられる。'],
  ['tai','マダイ','🐟',125,350,5,'赤みを帯びた体の魚。','硬いものをかみ砕ける歯がある。','成長すると沖の岩礁でも暮らす。']
];
const originalBugs = [
  ['lady','ナナホシテントウ','🐞',28,5,30,'赤い背中に七つの黒い点。','アブラムシを食べる。','気温が低い季節には集まって越冬することがある。'],
  ['white','モンシロチョウ','🦋',35,7,24,'白い羽に黒い模様がある。','幼虫はキャベツなどの葉を食べる。','成虫は花の蜜を吸う。'],
  ['cricket','エンマコオロギ','🦗',46,9,18,'草むらや石の下に隠れる。','オスが前ばねをこすって鳴く。','秋に鳴き声を聞ける。'],
  ['mantis','オオカマキリ','🦗',62,11,13,'前脚にとげが並ぶ。','獲物に近づくと素早く前脚を伸ばす。','泡を固めた卵鞘に卵を産む。'],
  ['dragon','シオカラトンボ','🪽',85,13,10,'池の近くで見かける。','幼虫のヤゴは水の中で暮らす。','成熟したオスは体が粉をふいたように見える。'],
  ['beetle','ノコギリクワガタ','🪲',125,15,5,'オスには大きなあごがある。','木の樹液に集まる。','幼虫は朽ち木などの中で育つ。']
];
const originalClothes = [
  ['linen','生成りのシャツ','#e7cf88',0],['sea','海色ボーダー','#529cb5',60,'#f4f2df'],
  ['leaf','若葉のパーカー','#72a868',95],['peach','桃色カーディガン','#df849c',125],
  ['rain','雨の日コート','#e1a950',150],['grape','ぶどう色ニット','#a38ac3',180],
  ['night','星空セーター','#4a628e',220,'#e8ca76'],['berry','木いちごの服','#ba5660',260,'#f2b7ad']
];
function withRarityWeight(entry) {
  const [id, name, icon, reward, challenge,, ...facts] = entry;
  return [id, name, icon, reward, challenge, rarityLevels[rarityById[id]].weight, ...facts];
}
const fish = [...originalFish.map(withRarityWeight), ...expandEntries(expandedFish, true)];
const bugs = [...originalBugs.map(withRarityWeight), ...expandEntries(expandedInsects, false)];
const species = [...fish, ...bugs];
const clothes = [
  ...originalClothes.map(([id, name, color, price]) => ({ id, name, color, price, slot: 'top' })),
  { id: defaultPants, name: 'いつものデニム', color: '#41618f', price: 0, slot: 'pants' },
  ...newClothing
];
const clothesById = new Map(clothes.map(item => [item.id, item]));
const expandedBugBehaviors = Object.fromEntries(expandedInsects.map(item => [item.id, insectBehavior(item)]));
const key = 'komorebi-island-v1';
const defaults = { coins: 30, caught: {}, owned: ['linen', defaultPants], outfit: 'linen', pants: defaultPants, appearance: { ...appearancePresets.boy }, accessories: {}, sound: true, musicVolume: 24, effectsVolume: 75 };
const app = document.querySelector('#app');
let storageOK = true;
let data = load();
let page = 'home';
let bookTab = 'fish';
let bookPage = 0;
const wardrobeView = { shop: { slot: 'top', page: 0 }, closet: { slot: 'top', page: 0 } };
const itemsPerPage = 12;
let timer;
let pausedRound;
let frame;
let round;
let holding = false;
const labels = { fish:'魚釣り', bug:'虫取り', shop:'洋服屋', book:'いきもの図鑑', closet:'クローゼット' };
const format = n => n.toLocaleString('ja-JP');
const count = id => data.caught[id] || 0;
const found = entries => entries.filter(entry => count(entry[0])).length;
const level = n => n ? Math.min(4, 1 + Math.floor(n / 5)) : 0;

function volumeOr(value, fallback) {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : fallback;
}
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Number.isSafeInteger(saved.coins) && saved.coins >= 0 &&
        saved.caught && Array.isArray(saved.owned) && saved.owned.includes(saved.outfit)) {
      const accessories = Object.fromEntries(collectionRewards
        .filter(({ slot, threshold }) => species.some(([id]) =>
          saved.accessories?.[slot] === id && saved.caught[id] >= threshold))
        .map(({ slot }) => [slot, saved.accessories[slot]]));
      const owned = [...new Set(['linen', defaultPants, ...saved.owned.filter(id => clothesById.has(id))])];
      const outfit = owned.includes(saved.outfit) && clothesById.get(saved.outfit)?.slot === 'top' ? saved.outfit : 'linen';
      const pants = owned.includes(saved.pants) && clothesById.get(saved.pants)?.slot === 'pants' ? saved.pants : defaultPants;
      return { ...saved, owned, outfit, pants, appearance: normalizeAppearance(saved.appearance), accessories,
        sound: saved.sound !== false, musicVolume: volumeOr(saved.musicVolume, defaults.musicVolume),
        effectsVolume: volumeOr(saved.effectsVolume, defaults.effectsVolume) };
    }
  } catch {
    storageOK = false;
  }
  return structuredClone(defaults);
}
function syncHeader() {
  document.querySelector('#money').textContent = format(data.coins);
  document.querySelector('#save').textContent = storageOK ? '● オートセーブ' : '● 保存できません';
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    storageOK = true;
  } catch {
    storageOK = false;
  }
  syncHeader();
}
function pick(entries) {
  let draw = Math.random() * entries.reduce((sum, entry) => sum + entry[5], 0);
  return entries.find(entry => (draw -= entry[5]) < 0) || entries.at(-1);
}
function artworkUrl(id) {
  return `./art/${id}.webp?v=art-review-1`;
}
function avatar(className = 'avatar', outfitId = data.outfit, label = '主人公のコーディネート', pantsId = data.pants) {
  return `<span class="avatar-stack ${className}"><img src="${artworkUrl(`wear-${outfitId}`)}" alt="${label}">
    ${pantsId === defaultPants ? '' : specimen(pantsId, 'avatar-pants')}
    <canvas width="490" height="386" aria-hidden="true"></canvas>
    ${['hat', 'pin'].map(slot => data.accessories[slot] ? specimen(data.accessories[slot], `avatar-accessory accessory-${slot}`) : '').join('')}
    </span>`;
}
function refreshAppearance(root = document) {
  for (const canvas of root.querySelectorAll('.avatar-stack canvas')) {
    drawAppearance(canvas, data.appearance);
  }
}
function specimen(id, className) {
  return `<img class="${className}" src="${artworkUrl(id)}" alt="" draggable="false">`;
}
function sceneryEffects(type) {
  return `<div class="scenery-effects ${type}" aria-hidden="true">
    <i></i><i></i><i></i><i></i><i></i><i></i>
  </div>`;
}
function home() {
  const garden = species.find(([id]) => data.accessories.garden === id);
  return `<section class="scene" aria-label="こもれび島の自宅">
    ${sceneryEffects("garden-breeze")}
    <div class="scene-title"><h1>こもれび島</h1><p>わが家</p></div>
    ${garden ? `<div class="garden-ornament" role="img" aria-label="${garden[1]}の庭飾り">
      ${specimen(garden[0], 'garden-art')}</div>` : ''}
    ${avatar()}
    <div class="hero-bottom"><button class="light-btn" data-go="closet">✦ 着替える</button></div>
  </section>`;
}
const mapDestinations = [
  { route: 'bug', place: '森', action: '虫取り' },
  { route: 'fish', place: '川', action: '釣り' },
  { route: 'shop', place: 'お店', action: '洋服屋' }
];
function islandMap() {
  return `<section class="map-view" aria-labelledby="map-title">
    <div class="scene-title"><h1 id="map-title">島のマップ</h1><p>行きたい場所をタップ</p></div>
    <div class="map-board">
      <img class="map-art" src="./art/map.webp" alt="" draggable="false">
      ${mapDestinations.map(({ route, place, action }) => `<button class="map-spot map-spot-${route}" data-go="${route}" aria-label="${place} · ${action}">
        <span class="map-marker" aria-hidden="true"></span>
      </button>`).join('')}
    </div>
  </section>`;
}
function mystery() {
  return `<section class="mystery-view" aria-labelledby="mystery-title">
    <div class="scene-title"><h1 id="mystery-title">？？？</h1></div>
    <div class="mystery-card"><span aria-hidden="true">？</span><p>準備中</p></div>
  </section>`;
}
function heading(title, subtitle, back = 'home') {
  return `<button class="back" data-go="${back}">‹ ${back === 'map' ? 'マップ' : 'ホーム'}に戻る</button>
    <section class="intro"><h1>${title}</h1><p>${subtitle}</p></section>`;
}
const netReach = 17;
const catchSplash = '<span class="catch-splash" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';

function game(kind) {
  const isFish = kind === 'fish';
  const intro = isFish ? 'ウキが沈んで「今だ！」が出た瞬間に、引き上げよう。' :
    '「近づく」を長押し。網が届く範囲に虫が入ったとき、網を振ろう。';
  return `<div class="game-screen">
    <div class="scene-title"><h1>${labels[kind]}</h1><p>${isFish ? "河口の釣り場" : "花の草むら"}</p></div>
    <section aria-label="${labels[kind]}のプレイ画面">
    <div class="playfield ${isFish ? 'pond' : 'meadow'}" aria-hidden="true">
    ${sceneryEffects(isFish ? "river-shimmer" : "meadow-breeze")}
    ${isFish ? '<span id="fish-shadow" hidden></span><span id="bobber" class="bobber" hidden></span><span class="cast-rings"></span>' :
      `<div id="bug-lane" class="bug-lane" hidden>
        <div id="hunter" class="hunter" style="--net-width: ${netReach * 2}%">
          <span id="range" class="range"></span>${avatar('hunter-art')}<span class="swing-net"></span>
        </div>
        <img id="target" class="target" alt="" draggable="false">
      </div>`}
    ${isFish ? catchSplash : ''}
    <strong class="signal" id="signal" hidden></strong></div>
    <div class="play-controls">
    <div class="play-status"><p class="feedback" id="feedback" role="status">${intro}</p>
    <button id="sound-toggle" type="button" class="sound-toggle" aria-pressed="${data.sound}">効果音</button></div>
    <div class="controls">${isFish ? '' : '<button id="approach" class="secondary hold" aria-pressed="false" hidden>近づく（長押し）</button>'}
    <button id="action" class="primary">${isFish ? '竿を投げる' : '虫を探す'}</button></div></div></section>
    <dialog class="catch-card ${kind}" id="catch-card" aria-labelledby="catch-name">
      <div id="catch-art" class="catch-art">${isFish ? catchSplash : '<span class="swing-net" aria-hidden="true"></span>'}</div>
      <h2 id="catch-name"></h2>
      <p id="catch-rarity" class="rarity"></p>
      <p class="catch-coins" id="catch-coins"></p>
      <p class="catch-progress" id="catch-progress" hidden></p>
      <p class="catch-unlock" id="catch-unlock" hidden></p>
      <form method="dialog"><button class="primary" autofocus>つづける</button></form>
    </dialog></div>`;
}
function rarityTag(id) {
  const rank = rarityById[id];
  return `<span class="rarity" data-rank="${rank}">${rarityLevels[rank].name}</span>`;
}
function pagination(count, current, attribute) {
  const pages = Math.ceil(count / itemsPerPage);
  if (pages < 2) return '';
  return `<div class="page-controls" aria-label="ページ切り替え">
    <button type="button" class="secondary" ${attribute}="${current - 1}" ${current === 0 ? 'disabled' : ''}>‹ 前へ</button>
    <span aria-live="polite" tabindex="-1">${current + 1} / ${pages} ページ</span>
    <button type="button" class="secondary" ${attribute}="${current + 1}" ${current + 1 === pages ? 'disabled' : ''}>次へ ›</button></div>`;
}
function catalog() {
  const entries = bookTab === 'fish' ? fish : bugs;
  const discovered = found(fish) + found(bugs);
  const visible = entries.slice(bookPage * itemsPerPage, (bookPage + 1) * itemsPerPage);
  return `<div class="inner">${heading(labels.book, `${discovered} / ${species.length} 種類を発見。累計5・10・15匹で豆知識と記念の小物を解放。`)}
    <section class="panel">${discovered === species.length ? `<p class="complete">🎉 全${species.length}種類の図鑑をコンプリート！</p>` : ''}
    <div class="tabs"><button class="secondary" data-tab="fish" aria-pressed="${bookTab === 'fish'}">🐟 魚 ${found(fish)}/${fish.length}</button>
    <button class="secondary" data-tab="bug" aria-pressed="${bookTab === 'bug'}">🦋 虫 ${found(bugs)}/${bugs.length}</button></div>
    ${pagination(entries.length,bookPage,'data-book-page')}
    <div class="grid">${visible.map(([id,name,,,,,...facts]) => {
      const n = count(id);
      if (!n) return '<article class="item"><span class="tile" aria-hidden="true">？</span><h3>未発見</h3></article>';
      const rank = level(n);
      const next = rank * 5;
      return `<article class="item">${specimen(id,"book-art")}<h3>${name}</h3>${rarityTag(id)}<p>Lv.${rank} · ${n}匹</p>
      <p class="muted">${rank === 4 ? '最高レベル' : `次のレベルまで ${next - n}匹`}</p>
      ${facts.slice(0,rank - 1).map(fact => `<p>${fact}</p>`).join('')}
      <p class="collection-note">${collectionRewards.map(({ threshold, name }) =>
        `<span class="${n >= threshold ? 'unlocked' : ''}">${n >= threshold ? '✓' : threshold + '匹'} ${name}</span>`).join('')}</p></article>`;
    }).join('')}</div></section></div>`;
}
function accessoryWardrobe(prefix) {
  return `<section class="accessory-wardrobe" aria-labelledby="${prefix}accessory-heading">
    <h2 id="${prefix}accessory-heading">図鑑の記念品</h2>
    <p>同じ種類を5匹で帽子、10匹で胸元、15匹で庭の小物が手に入るよ。</p>
    ${collectionRewards.map(({ slot, threshold, name }) => {
      const items = species.filter(([id]) => count(id) >= threshold);
      return `<label for="${prefix}accessory-${slot}">${name}<select id="${prefix}accessory-${slot}" data-accessory="${slot}">
        <option value="">なし</option>${items.map(([id, speciesName]) =>
          `<option value="${id}" ${data.accessories[slot] === id ? 'selected' : ''}>${speciesName}</option>`).join('')}
      </select></label>`;
    }).join('')}
  </section>`;
}
function wardrobe(isShop, embedded = false) {
  const { slot, page: current } = wardrobeView[isShop ? 'shop' : 'closet'];
  const entries = clothes.filter(item => item.slot === slot && (isShop || data.owned.includes(item.id)));
  const visible = entries.slice(current * itemsPerPage, (current + 1) * itemsPerPage);
  const contents = `<section class="panel">${isShop ? '' : `<div class="closet-avatar">${avatar()}</div>${accessoryWardrobe(embedded ? "settings-" : "")}`}
    <div class="tabs wardrobe-tabs" aria-label="服の種類">
      <button type="button" class="secondary" data-clothes-slot="top" aria-pressed="${slot === 'top'}">トップス</button>
      <button type="button" class="secondary" data-clothes-slot="pants" aria-pressed="${slot === 'pants'}">パンツ</button>
    </div>
    <p class="wardrobe-count">${entries.length} 点</p>
    ${pagination(entries.length,current,'data-clothes-page')}
    <p class="note" data-wardrobe-notice role="status" hidden></p>
    <div class="grid">${visible.map(({ id,name,color,price }) => {
      const owned = data.owned.includes(id);
      const wearing = (slot === 'top' ? data.outfit : data.pants) === id;
      const affordable = data.coins >= price;
      const preview = slot === 'top' ? avatar('outfit-avatar', id, '') : avatar('outfit-avatar', data.outfit, '', id);
      return `<article class="item"><div class="outfit-preview" style="background:${color}35">${preview}</div><h3>${name}</h3>
      ${isShop ? `<p>${owned ? '購入済み' : `${price} コイン`}</p>
      <button class="secondary" data-buy="${id}" ${owned || !affordable ? 'disabled' : ''}>${owned ? '持っています' : affordable ? '買う' : 'コイン不足'}</button>` :
      `<button class="${wearing ? 'secondary' : 'primary'}" data-wear="${id}" ${wearing ? 'disabled' : ''}>${wearing ? '着用中' : '着替える'}</button>`}</article>`;
    }).join('')}</div></section>`;
  if (embedded) return contents;
  return `<div class="inner">${heading(labels[isShop ? 'shop' : 'closet'],isShop ? 'トップスとパンツを組み合わせよう。' : '持っている服を選んで着替えよう。', isShop ? 'map' : 'home')}
    ${contents}</div>`;
}
function render() {
  document.body.dataset.screen = page;
  if (page === 'home') app.innerHTML = home();
  if (page === 'map') app.innerHTML = islandMap();
  if (page === 'mystery') app.innerHTML = mystery();
  if (page === 'fish' || page === 'bug') app.innerHTML = game(page);
  if (page === 'book') app.innerHTML = catalog();
  if (page === 'shop' || page === 'closet') app.innerHTML = wardrobe(page === 'shop');
  const activeTab = mapDestinations.some(({ route }) => route === page) ? 'map' : page === 'closet' ? 'home' : page;
  document.querySelectorAll('.dock button').forEach(button => {
    if (button.dataset.go === activeTab) {
      button.setAttribute('aria-current','page');
    } else button.removeAttribute('aria-current');
  });
  refreshAppearance(app);
  syncHeader();
  if (page === 'bug') bindHold();
  if (page === 'fish' || page === 'bug') {
    const card = element('catch-card');
    card.addEventListener('close', () => {
      if (!card.isConnected) return;
      app.querySelector('.playfield').classList.remove('just-caught');
      if (page === 'bug') element('bug-lane').hidden = true;
      element('action').focus();
    });
    element('action').preparedCatch = prepareCatch(page);
  }
}
function resetRound() {
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  round = null;
  pausedRound = null;
  holding = false;
}
function go(next) {
  resetRound();
  page = next;
  render();
  app.scrollTop = 0;
}
const element = id => document.getElementById(id);
function feedback(message) {
  element('feedback').textContent = message;
}
function signal(message) {
  const badge = element('signal');
  badge.hidden = !message;
  badge.textContent = message;
}
function finish(caught, missed) {
  const { entry, art } = round;
  resetRound();
  element('action').preparedCatch = prepareCatch(page);
  signal('');
  if (page === 'fish') {
    element('bobber').hidden = true;
    element('fish-shadow').hidden = true;
  }
  if (page === 'bug') {
    element('bug-lane').hidden = !caught;
    element('target').hidden = caught;
    element('approach').hidden = true;
    element('approach').setAttribute('aria-pressed','false');
  }
  element('action').textContent = page === 'fish' ? 'もう一度竿を投げる' : 'もう一度虫を探す';
  if (!caught) {
    feedback(missed);
    return;
  }
  const [id,name,,reward] = entry;
  const previous = count(id);
  data.caught[id] = previous + 1;
  recordMissionCatch(data, page, id);
  data.coins += reward;
  save();
  const progress = !previous ? ' 図鑑に登録！' : level(previous) < level(previous + 1) ? ` 図鑑がLv.${level(previous + 1)}に！` : '';
  feedback(`${name}を捕まえた！ ＋${reward} コイン。${progress}`);
  const display = element('catch-art');
  display.querySelector('img')?.remove();
  display.prepend(art);
  element('catch-name').textContent = name;
  const rarity = rarityById[id];
  element('catch-rarity').dataset.rank = rarity;
  element('catch-rarity').textContent = rarityLevels[rarity].name;
  element('catch-coins').textContent = `✦ ＋${reward} コイン`;
  const badge = element('catch-progress');
  badge.hidden = !progress;
  badge.textContent = progress.trim();
  const unlocked = collectionRewards.find(({ threshold }) => previous + 1 === threshold);
  const unlockNotice = element('catch-unlock');
  unlockNotice.hidden = !unlocked;
  unlockNotice.textContent = unlocked ? `✦ ${unlocked.name}を解放！ ホームの「着替える」で選べるよ。` : '';
  app.querySelector('.playfield').classList.add('just-caught');
  element('catch-card').showModal();
  if (data.sound) playCatchSound(page);
}
function prepareCatch(kind) {
  const entry = pick(kind === 'fish' ? fish : bugs);
  const art = new Image();
  art.src = artworkUrl(entry[0]);
  art.alt = '';
  art.draggable = false;
  return { entry, art, ready: art.decode().catch(() => {}) };
}
async function beginRound() {
  const action = element('action');
  const kind = page;
  const prepared = action.preparedCatch || prepareCatch(kind);
  action.disabled = true;
  await prepared.ready;
  if (appearanceEditor.open) {
    await new Promise(resolve => appearanceEditor.addEventListener('close', resolve, { once: true }));
  }
  if (action !== element('action')) return;
  action.disabled = false;
  if (kind === 'fish') cast(prepared);
  else hunt(prepared);
}
function cast({ entry, art }) {
  round = { entry, art, phase:'wait', nibbles:Math.floor(Math.random() * 3) };
  element('bobber').hidden = false;
  element('fish-shadow').hidden = false;
  element('bobber').className = 'bobber';
  element('action').textContent = '引き上げる';
  feedback('ウキをよく見よう。小さな揺れはまだ待って。');
  setFishTimer(fishSignal, 950 + Math.random() * 1100);
}
function setFishTimer(callback, delay) {
  round.callback = callback;
  round.deadline = performance.now() + delay;
  timer = setTimeout(callback, delay);
}
function fishSignal() {
  const bobber = element('bobber');
  if (round.nibbles > 0) {
    round.nibbles--;
    bobber.className = 'bobber nibble';
    setFishTimer(() => {
      bobber.className = 'bobber';
      setFishTimer(fishSignal, 450 + Math.random() * 550);
    }, 185);
    return;
  }
  round.phase = 'bite';
  bobber.className = 'bobber bite';
  signal('今だ！');
  setFishTimer(() => finish(false,'魚が逃げた。次はウキが沈んだらすぐに！'),round.entry[4]);
}
function hunt({ entry, art }) {
  const behavior = bugBehaviors[entry[0]] || expandedBugBehaviors[entry[0]];
  round = { entry, art, behavior, x:14, pose:behavior.motion(0), clock:0, alarm:0, time:performance.now(), near:false };
  element('target').src = art.src;
  element('target').hidden = false;
  element('bug-lane').dataset.species = behavior.flower ? 'white' : entry[0];
  positionBugActors();
  element('bug-lane').hidden = false;
  element('approach').hidden = false;
  element('action').textContent = '網を振る';
  feedback(behavior.tip);
  frame = requestAnimationFrame(moveBug);
}
function moveBug(time) {
  const dt = Math.min(0.045,Math.max(0,(time - round.time) / 1000));
  round.time = time;
  round.clock += dt;
  const { behavior } = round;
  round.pose = behavior.motion(round.clock);
  if (holding) {
    round.x = Math.min(91,round.x + dt * 16);
    if (Math.abs(round.pose.x - round.x) < behavior.alarmDistance) round.alarm += dt;
  } else {
    round.alarm = Math.max(0,round.alarm - dt);
  }
  if (round.alarm > behavior.alarmLimit || round.clock > 25) {
    finish(false, round.clock > 25 ? '虫を見失った。もう一度探してみよう。' :
      '虫が逃げた。網の枠に入ったら、近づくのをやめよう。');
    return;
  }
  positionBugActors();
  signal(round.alarm > behavior.alarmLimit * .4 ? '気づかれそう！' :
    round.near ? '網が届く！' : round.pose.airborne ? round.pose.cue : '');
  frame = requestAnimationFrame(moveBug);
}
function positionBugActors() {
  round.near = !round.pose.airborne && Math.abs(round.pose.x - round.x) <= netReach;
  element('range').classList.toggle('in-range',round.near);
  element('hunter').style.left = `${round.x}%`;
  element('target').style.left = `${round.pose.x}%`;
  element('target').style.setProperty('--bug-lift', `${round.pose.lift || 0}px`);
}
function bindHold() {
  const button = element('approach');
  const setHold = value => {
    holding = value;
    button.setAttribute('aria-pressed',String(value));
  };
  button.addEventListener('pointerdown',event => {
    if (event.button !== 0 || !round) return;
    button.setPointerCapture(event.pointerId);
    setHold(true);
  });
  for (const name of ['pointerup','pointercancel','lostpointercapture','blur']) {
    button.addEventListener(name,() => setHold(false));
  }
  button.addEventListener('keydown',event => {
    if (!round || ![' ','Enter'].includes(event.key)) return;
    event.preventDefault();
    setHold(true);
  });
  button.addEventListener('keyup',event => {
    if ([' ','Enter'].includes(event.key)) setHold(false);
  });
}
function refreshWardrobe(root) {
  const scroll = root.scrollTop;
  if (root === app || page === 'home' || page === 'closet') render();
  if (root === appearanceBody) {
    showSettings('closet');
    const hunter = element('hunter')?.querySelector('.hunter-art');
    if (hunter) {
      hunter.outerHTML = avatar('hunter-art');
      refreshAppearance(element('hunter'));
    }
  }
  root.scrollTop = scroll;
}
function showNotice(message, root = app) {
  const notice = root.querySelector('[data-wardrobe-notice]');
  notice.hidden = false;
  notice.textContent = message;
}
document.addEventListener('change', event => {
  const select = event.target;
  const perk = collectionRewards.find(({ slot }) => slot === select.dataset.accessory);
  if (!perk) return;
  if (select.value && count(select.value) >= perk.threshold) data.accessories[perk.slot] = select.value;
  else delete data.accessories[perk.slot];
  const root = select.closest('#appearance-body') || app;
  const inputId = select.id;
  save();
  refreshWardrobe(root);
  element(inputId).focus({ preventScroll: true });
});
document.addEventListener('click',event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.go) go(button.dataset.go);
  if (button.dataset.tab) {
    bookTab = button.dataset.tab;
    bookPage = 0;
    render();
    app.querySelector('[aria-pressed="true"]').focus();
  }
  if (button.dataset.bookPage !== undefined) {
    bookPage = Number(button.dataset.bookPage);
    render();
    app.scrollTop = 0;
    app.querySelector('.page-controls span')?.focus({ preventScroll: true });
  }
  if (button.dataset.clothesSlot || button.dataset.clothesPage !== undefined) {
    const root = button.closest('#appearance-body') || app;
    const view = wardrobeView[root === app && page === 'shop' ? 'shop' : 'closet'];
    if (button.dataset.clothesSlot) view.slot = button.dataset.clothesSlot;
    view.page = Number(button.dataset.clothesPage || 0);
    refreshWardrobe(root);
    const controls = root.querySelector('.wardrobe-tabs');
    controls.scrollIntoView({ block: 'nearest' });
    const focus = button.dataset.clothesSlot ? controls.querySelector('[aria-pressed="true"]') : root.querySelector('.page-controls span');
    focus?.focus({ preventScroll: true });
  }
  if (button.dataset.buy) {
    const { id, name, price } = clothesById.get(button.dataset.buy);
    if (data.owned.includes(id) || data.coins < price) return;
    data.coins -= price;
    data.owned.push(id);
    save();
    refreshWardrobe(app);
    showNotice(`${name}を買った！ ホームの「着替える」から選べるよ。`);
  }
  if (button.dataset.wear && data.owned.includes(button.dataset.wear)) {
    const item = clothesById.get(button.dataset.wear);
    data[item.slot === 'top' ? 'outfit' : 'pants'] = item.id;
    save();
    const root = button.closest('#appearance-body') || app;
    refreshWardrobe(root);
    showNotice('着替えたよ！', root);
  }
  if (button.id === 'sound-toggle') {
    data.sound = !data.sound;
    button.setAttribute('aria-pressed', String(data.sound));
    if (data.sound && data.effectsVolume === 0) data.effectsVolume = defaults.effectsVolume;
    updateGameAudio(data);
    save();
    return;
  }
  if (button.id !== 'action') return;
  if (page === 'fish') {
    if (!round) beginRound();
    else finish(round.phase === 'bite' && performance.now() <= round.deadline,
      round.phase === 'bite' ? '魚が逃げた。次はウキが沈んだらすぐに！' : 'ちょっと早かった。ウキが沈むまで待とう。');
  }
  if (page === 'bug') {
    if (!round) beginRound();
    else finish(round.near, round.pose.airborne ? '虫が動いた！ 止まる瞬間を狙おう。' :
      '網が届かなかった。虫が網の範囲に入ってから振ろう。');
  }
});
document.addEventListener('click', () => {
  prepareCatchAudio();
  updateGameAudio(data);
}, { capture: true });
document.addEventListener('visibilitychange',() => {
  updateGameAudio(data);
  if (document.hidden && round) finish(false,'もう一度挑戦しよう。');
});
const appearanceEditor = element('appearance-editor');
const appearanceBody = element('appearance-body');
const editAppearance = element('edit-appearance');
let missionRefreshTimer;
function syncAppearanceOptions() {
  for (const button of appearanceBody.querySelectorAll('[data-feature]')) {
    const selected = data.appearance[button.dataset.feature] === Number(button.dataset.value);
    button.setAttribute('aria-pressed', String(selected));
  }
  refreshAppearance();
}
editAppearance.addEventListener('click', () => {
  if (round && page === 'fish') {
    pausedRound = { remaining: Math.max(0, round.deadline - performance.now()) };
    clearTimeout(timer);
  }
  if (round && page === 'bug') {
    pausedRound = {};
    holding = false;
    element('approach').setAttribute('aria-pressed', 'false');
    cancelAnimationFrame(frame);
  }

  showSettings('menu');
  appearanceEditor.showModal();
});
const settingsSections = [
  ['face', 'おかお', '髪型・目・鼻・口'],
  ['closet', 'きがえる', '服と図鑑の記念品'],
  ['missions', 'しれん', 'デイリー・ウィークリー'],
  ['audio', 'せってい', 'BGMと効果音'],
  ['mystery', '？？？', '準備中']
];
function faceSettings() {
  return `<div class="appearance-preview">${avatar('preview-avatar')}</div>
    <div class="appearance-fields">
      <fieldset><legend>プリセット</legend>
      <div class="appearance-choices"><button type="button" data-preset="boy">男の子風</button>
      <button type="button" data-preset="girl">女の子風</button></div></fieldset>
      ${Object.entries(appearanceOptions).map(([id, { label, choices }]) => `
        <fieldset><legend>${label}</legend><div class="appearance-choices">
        ${choices.map((name, index) => `<button type="button" data-feature="${id}" data-value="${index}">${name}</button>`).join('')}
        </div></fieldset>`).join('')}
    </div>`;
}
function showSettings(section) {
  clearTimeout(missionRefreshTimer);
  appearanceBody.dataset.section = section;
  element('appearance-title').textContent = settingsSections.find(([id]) => id === section)?.[1] || '設定';
  element('settings-back').hidden = section === 'menu';
  if (section === 'menu') {
    appearanceBody.innerHTML = `<div class="settings-menu">${settingsSections.map(([id, label, detail]) =>
      `<button type="button" class="settings-link" data-settings="${id}"><strong>${label}</strong><span>${detail}</span><span aria-hidden="true">›</span></button>`
    ).join('')}</div>`;
  }
  if (section === 'face') appearanceBody.innerHTML = faceSettings();
  if (section === 'closet') appearanceBody.innerHTML = wardrobe(false, true);
  if (section === 'missions') {
    appearanceBody.innerHTML = missionBoard(data);
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    missionRefreshTimer = setTimeout(() => showSettings('missions'), tomorrow - now + 50);
  }
  if (section === 'mystery') appearanceBody.innerHTML = '<p class="settings-placeholder">準備中</p>';
  if (section === 'audio') {
    appearanceBody.innerHTML = `<div class="audio-settings">${[
      ['musicVolume', 'BGM', data.musicVolume], ['effectsVolume', '効果音', data.sound ? data.effectsVolume : 0]
    ].map(([id, label, value]) => `
      <div class="volume-control"><label for="${id}">${label}</label><output for="${id}">${value}%</output>
      <input type="range" id="${id}" data-volume="${id}" min="0" max="100" value="${value}"></div>`).join('')}
      <button type="button" id="preview-sound" class="secondary">効果音を試す</button>
    </div>`;
  }
  if (section === 'face') syncAppearanceOptions();
  if (section === 'closet') refreshAppearance(appearanceBody);
  appearanceBody.scrollTop = 0;
}
function navigateSettings(section) {
  showSettings(section);
  element('appearance-title').focus({ preventScroll: true });
}
element('settings-back').addEventListener('click', () => navigateSettings('menu'));
appearanceBody.addEventListener('input', event => {
  const slider = event.target;
  const channel = slider.dataset.volume;
  if (!channel) return;
  data[channel] = slider.valueAsNumber;
  if (channel === 'effectsVolume') {
    data.sound = data.effectsVolume > 0;
    element('sound-toggle')?.setAttribute('aria-pressed', String(data.sound));
  }
  slider.parentElement.querySelector('output').value = `${slider.value}%`;
  prepareCatchAudio();
  updateGameAudio(data);
  save();
});
appearanceBody.addEventListener('click', event => {
  const choice = event.target.closest('button');
  if (!choice) return;
  if (choice.dataset.settings) {
    navigateSettings(choice.dataset.settings);
    return;
  }
  if (choice.id === 'preview-sound') {
    if (data.sound) playCatchSound('bug');
    return;
  }
  if (choice.dataset.mission) {
    const reward = claimMission(data, choice.dataset.missionGroup, choice.dataset.mission);
    const scroll = appearanceBody.scrollTop;
    if (reward) save();
    showSettings('missions');
    appearanceBody.scrollTop = scroll;
    const notice = element('mission-notice');
    notice.hidden = false;
    notice.textContent = reward ? `${reward} コインを受け取ったよ！` : 'しれんの内容が更新されたよ。';
    return;
  }
  if (choice.dataset.preset) data.appearance = { ...appearancePresets[choice.dataset.preset] };
  else if (choice.dataset.feature) data.appearance[choice.dataset.feature] = Number(choice.dataset.value);
  else return;
  save();
  syncAppearanceOptions();
});
appearanceEditor.addEventListener('close', () => {
  clearTimeout(missionRefreshTimer);
  if (round && pausedRound && page === 'fish') setFishTimer(round.callback, pausedRound.remaining);
  if (round && pausedRound && page === 'bug') {
    round.time = performance.now();
    frame = requestAnimationFrame(moveBug);
  }
  pausedRound = null;
  editAppearance.focus();
});
const fullscreen = element('fullscreen');
if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
  fullscreen.hidden = false;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      fullscreen.hidden = true;
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement ? '全画面を終了する' : '全画面にする';
    fullscreen.setAttribute('aria-label', label);
    fullscreen.title = label;
  });
}
render();
