const catalog = window.POCKET_WORKS;

const districts = [
  { id: 'web', title: '网页 H5', place: '活动剧场' },
  { id: 'frame', title: '头像框', place: '镜子花园' },
  { id: 'seat', title: '座位框', place: '月亮客厅' },
  { id: 'ride', title: '座驾', place: '星星车站' },
  { id: 'bubble', title: '气泡', place: '回声邮局' },
  { id: 'welcome', title: '主页迎宾', place: '欢迎广场' },
  { id: 'card', title: '名片框', place: '街角照相馆' },
  { id: 'background', title: '背景', place: '远景画室' },
];
const originalCatalog=JSON.parse(JSON.stringify(catalog));
const originalDistricts=districts.map(d=>({...d}));
translateCatalog(catalog);
if(english) for(const district of districts) {
  district.title=words[district.title];
  district.place=words[district.place];
}
const districtById = new Map(districts.map(district => [district.id, district]));
const allWorks = districts.flatMap(district => catalog[district.id].map((work, index) => ({
  ...work, district: district.id, id: work.id || work.cover || district.id + '-' + index
})));
const query = selector => document.querySelector(selector);
const buildings = query('#buildings');
let lastBuilding;
const collection = query('#collection');
const worksGrid = query('#works-grid');
const filters = query('#filters');
const more = query('#load-more');
const dialog = query('#work-dialog');
const favorite = query('#favorite-button');

const pageSize = 12;
let districtId = '';
let filter = '';
let limit = pageSize;
let activeWork = null;

function readSet(key) {
  try {
    const values = JSON.parse(localStorage.getItem('rito-pocket-' + key));
    return new Set(Array.isArray(values) ? values : []);
  } catch { return new Set(); }
}

function writeSet(key, values) {
  try { localStorage.setItem('rito-pocket-' + key, JSON.stringify([...values])); }
  catch { /* The site also works with storage disabled. */ }
}

const favorites = readSet('favorites');

function node(tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}

function updateStatus() {
  const totalSaved = allWorks.filter(work => favorites.has(work.id)).length;
  const badge = query('.album-count');
  badge.hidden = totalSaved === 0;
  badge.textContent = totalSaved;
}

for (const district of districts) {
  const count = catalog[district.id].length;
  const button = node('button', 'district');
  button.type = 'button';
  button.dataset.district = district.id;
  button.classList.toggle('pending', !count);
  const status = count ? count + tr(' 件','') : tr('筹备中','Soon');
  button.setAttribute('aria-label', district.place + ' · ' + district.title + ' · ' + status);
  button.title = district.place;
  const sign = node('span', 'sign', district.title);
  sign.append(node('small', '', status));
  button.append(sign);
  button.addEventListener('click', () => navigate(district.id));
  buildings.append(button);
}

function navigate(id) {
  if (districtById.has(id) || id==='profile') openDoors(id);
  const hash = '#visit-' + id;
  if (location.hash === hash) showCollection(id, true);
  else location.hash = hash;
}

const emptyAlbum=()=>tr('在作品预览里点一下爱心，就可以把它收进收藏夹。','Tap the heart in a preview to save it here.');
function showCollection(id, focus, keepView=false) {
  const district = districtById.get(id);
  districtId = id;
  if(!keepView){filter='';limit=pageSize;}
  collection.hidden = false;
  document.body.classList.add('inside');
  if (district) {
    lastBuilding?.removeAttribute('aria-current');
    lastBuilding = buildings.querySelector('[data-district="' + id + '"]');
    lastBuilding.setAttribute('aria-current', 'location');
  }
  updateStatus();
  const pageNames={
    album:tr('收藏夹','Favorites'), guide:tr('作品图鉴','Work index'), profile:tr('Rito 的家','Rito’s home')
  };
  collection.dataset.room=id;
  hall.hidden=!roomThemes[id];
  collection.classList.toggle('venue',!hall.hidden);
  if(!keepView){showing=null;viewX=0;}
  query('#collection-label').textContent = district ? district.place : 'Rito · MIMOON';
  query('#collection-title').textContent = district ? district.title : pageNames[id];
  if(id==='web') {
    query('#collection-label').textContent=tr('网页 H5','Web H5');
    query('#collection-title').textContent=tr('星光电影院','Starlight Cinema');
  }
  query('#collection-description').textContent = district && !catalog[id].length
    ? tr('这个街区正在等作品素材。','This collection is coming soon.')
    : id==='guide' ? tr('共 '+allWorks.length+' 件作品',allWorks.length+' works')
    : id==='album' && !favorites.size ? emptyAlbum() : '';
  renderWorks();
  if (focus) {
    collection.focus({preventScroll:true});
    window.scrollTo({top:0, behavior:'instant'});
  }
}

function makeWork(work) {
  const button = node('button', 'work');
  button.type = 'button';
  const cover = node('span','work-cover');
  if (work.cover) {
    const image = document.createElement('img');
    image.src = work.cover;
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    cover.append(image);
  } else {
    cover.textContent = districtById.get(work.district).place;
  }
  const info = node('span','work-info');
  info.append(node('span','',work.title));
  const sublabel = ['guide','album'].includes(districtId) ? districtById.get(work.district).title : work.group || work.format;
  if (sublabel) info.append(node('small','',sublabel));
  button.append(cover,info);
  if (favorites.has(work.id)) {
    const saved = node('span','work-saved','♥');
    saved.setAttribute('aria-label','已收藏');
    button.append(saved);
  }
  button.addEventListener('click', () => {
    if(hall.hidden || showing===work) openWork(work);
    else switchFeature(work);
  });
  return button;
}

function renderNotebook() {
  const notes=[
    [
      tr('网页制作','Web design'),
      tr('48 个手机端 H5 活动页','48 mobile campaign pages for Mimoon'),
      tr('在 Mimoon 制作活动页时，我先梳理参与时间、任务和奖励，再从活动头图里提取配色和装饰元素，设计奖励卡片和报名按钮，让用户一眼就能找到参与入口。','I organized each campaign around its dates, tasks and rewards. I carried colors and motifs from the banner into reward cards and sign-up buttons so visitors could easily find where to join.'),
      tr('我用 AI 辅助搭建页面，在 320 到 430 像素宽的手机屏幕上检查文字换行和按钮位置。为了让用户尽快看到活动内容，我优先加载头图，其他图片和视频等滑到附近再加载。','I built pages with AI assistance and checked line breaks and button placement at widths of 320 to 430 pixels. I loaded the banner first and deferred other media until visitors scrolled near it.')
    ],
    [
      tr('装扮设计','Virtual items'),
      tr('从静态设计到七类虚拟装扮','Seven types of virtual items'),
      tr('我为 Mimoon 设计了头像框、座位框、座驾、气泡、主页迎宾、名片框和房间背景。我先确定配色和装饰布局，用 ChatGPT 辅助生成静态稿，再用豆包制作动效。','I designed avatar and seat frames, rides, chat bubbles, profile greetings, profile frames and room backgrounds. I chose colors and layouts, used ChatGPT to develop still artwork and animated it with Doubao.'),
      tr('头像框要在 3 到 6 秒内自然循环，座驾则要在 6 秒内完成登场。我为座驾编排分镜，用 VAP 处理透明背景，再把装扮放回界面，检查动画衔接，以及气泡和名片框有没有遮挡文字。','I designed seamless 3–6 second avatar loops and storyboarded ride entrances lasting up to six seconds. I used VAP for transparency, then checked animation timing and text visibility in the app.')
    ],
    [
      tr('日常运营','Operations'),
      tr('主播审核、活动奖励与装扮上线','Host reviews, rewards and releases'),
      tr('我参与主播资料审核，每周整理开播时长和收益，协助更新 Star 和 Superstar 名单。活动结束后，我核对获奖名单和奖励类型，用英文写明发放原因，提交申请并留存审核记录。','I reviewed host applications, compiled weekly streaming hours and earnings, and helped update the Star and Superstar lists. After campaigns, I verified winners and reward types, wrote grant notes in English, submitted requests and kept review records.'),
      tr('装扮上线前，我先在测试环境配置素材，再打开客户端检查透明边缘、显示位置和播放效果，确认无误后再上传到正式环境。','Before releasing each item, I configured it in a test environment and checked its edges, placement and playback in the app. Once verified, I uploaded it to the live environment.')
    ]
  ];
  const book=query('#notebook');
  const greeting=node('h3','intro-heading',tr('你好，我是 Rito！','Hi, I’m Rito!'));
  const tabs=node('div','note-tabs');
  const page=node('article','note-page');
  page.setAttribute('aria-live','polite');
  book.replaceChildren(greeting,tabs,page);
  function select(i) {
    homeTopic=i;
    const [,heading,first,second]=notes[i];
    page.replaceChildren(node('h3','',heading),node('p','',first),node('p','',second));
    [...tabs.children].forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
    paintRoom();
  }
  notes.forEach(([title],i)=>{
    const button=node('button','',title);
    button.onclick=()=>select(i);
    tabs.append(button);
  });
  select(0);
}
function renderWorks() {
  query('#notebook').hidden=districtId!=='profile';
  if(districtId==='profile') {
    switchFeature(null);
    renderNotebook();
    filters.replaceChildren();
    worksGrid.replaceChildren();
    more.hidden=true;
    return;
  }
  const guide=districtId==='guide';
  const works = guide ? allWorks : districtId === 'album' ? allWorks.filter(work => favorites.has(work.id))
    : allWorks.filter(work => work.district === districtId);
  const groupOf=work=>guide?districtById.get(work.district).title:work.group;
  const groups = [...new Set(works.map(groupOf).filter(Boolean))];
  filters.replaceChildren();
  if (districtId === 'web') {
    const order = ['主题活动','VIP 专属','真爱系列','榜单挑战','家族互动','史莱姆系列'].map(label => tr(label,words[label]));
    groups.sort((a,b) => order.indexOf(a)-order.indexOf(b));
  }
  if (districtId !== 'album' && groups.length > 1) {
    for (const group of ['', ...groups]) {
      const button = node('button', '', group || tr('全部','All'));
      button.type = 'button';
      button.setAttribute('aria-pressed', String(filter === group));
      button.addEventListener('click', () => {
        filter = group;
        limit = pageSize;
        renderWorks();
        [...filters.children].find(item => item.textContent === button.textContent)?.focus({preventScroll:true});
      });
      filters.append(button);
    }
  }
  const results = filter ? works.filter(work => groupOf(work) === filter) : works;
  worksGrid.replaceChildren(...(hall.hidden ? results.slice(0,limit) : results).map(makeWork));
  if(!hall.hidden) {
    selection=results;
    switchFeature(results.includes(showing)?showing:results[0]);
  }
  more.hidden = !hall.hidden || limit >= results.length;
  more.textContent = tr('加载更多作品','Load more')+' ↓';
}

function makePreview(work) {
  if (work.video) {
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.poster = work.cover || '';
    video.src = work.video;
    video.addEventListener('error', () => {
      const media = query('#detail-media');
      const image = document.createElement('img');
      image.alt = work.title;
      if (work.cover) image.src = work.cover;
      const link = node('a','secondary',tr('打开原视频 ↗','Open video ↗'));
      link.href = work.video;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      media.replaceChildren(...(work.cover ? [image, link] : [link]));
    },{once:true});
    return video;
  }
  const image = document.createElement('img');
  image.src = work.motion || work.cover;
  image.alt = work.title;
  if (work.motion && work.cover) image.addEventListener('error', () => { image.src = work.cover; }, {once:true});
  return image;
}

function openWork(work) {
  activeWork = work;
  query('#detail-media').classList.toggle('outfit',work.district!=='web');
  const district = districtById.get(work.district);
  query('#detail-category').textContent = [district.title, work.format].filter(Boolean).join(' · ');
  query('#detail-title').textContent = work.title;
  query('#detail-description').textContent = work.description || '';
  query('#detail-media').replaceChildren(makePreview(work));
  const tryButton=query('#try');
  tryButton.hidden=!['frame','ride','seat'].includes(work.district);
  const action=work.district==='ride'?tr('模拟乘坐','Ride preview'):tr('模拟试戴','Try on');
  tryButton.textContent=action;
  let wearing=false;
  tryButton.onclick=()=>{
    wearing=!wearing;
    tryButton.textContent=wearing?tr('查看原作','Original'):action;
    query('#detail-media').replaceChildren(wearing?fitting(work):makePreview(work));
  };
  const link = query('#original-link');
  link.hidden = !work.url;
  if (work.url) link.href = work.url;
  else link.removeAttribute('href');
  updateFavorite();
  dialog.showModal();
  query('#close-detail').focus();
}

function updateFavorite() {
  const saved = favorites.has(activeWork.id);
  favorite.setAttribute('aria-pressed', String(saved));
  favorite.textContent = saved ? tr('♥ 已收藏','♥ Saved') : tr('♡ 收藏作品','♡ Save');
}

function syncHash(focus) {
  const id = location.hash.startsWith('#visit-') ? location.hash.slice(7) : '';
  if (dialog.open) dialog.close();
  if (['album','profile','guide'].includes(id) || districtById.has(id)) return showCollection(id, focus);
  closeDoors();
  if (collection.hidden) return;
  collection.hidden = true;
  document.body.classList.remove('inside');
  if (location.hash === '#top') {
    window.scrollTo({top:0, behavior:'instant'});
    return;
  }
  if (lastBuilding) {
    lastBuilding.focus({preventScroll:true});
  }
  window.scrollTo({top:0,behavior:'instant'});
}

more.addEventListener('click', () => {
  const firstNew = limit;
  limit += pageSize;
  renderWorks();
  worksGrid.children[firstNew]?.focus({preventScroll:true});
});
query('#guide').onclick=()=>navigate('guide');
query('#cottage').onclick=()=>navigate('profile');
query('[data-album]').addEventListener('click', () => navigate('album'));
query('#close-detail').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  query('#detail-media').replaceChildren();
  if (activeWork) {
    if (districtId === 'album' && !favorites.size) {
      query('#collection-description').textContent = emptyAlbum();
    }
    const workIndex = [...worksGrid.children].indexOf(document.activeElement);
    renderWorks();
    if (workIndex >= 0) (worksGrid.children[workIndex] || collection).focus({preventScroll:true});
  }
  activeWork = null;
});
favorite.addEventListener('click', () => {
  if (favorites.has(activeWork.id)) favorites.delete(activeWork.id);
  else favorites.add(activeWork.id);
  writeSet('favorites', favorites);
  updateFavorite();
  updateStatus();
});
window.addEventListener('hashchange', () => syncHash(true));
updateStatus();
syncHash(true);

// Updating the visible labels in place keeps the audio and camera running.
query('#language').onclick=()=>{
  const previous=allWorks.find(w=>districtId==='guide'?districtById.get(w.district).title===filter:w.district===districtId&&w.group===filter);
  english=!english;
  try{ localStorage.setItem('pocket-language',tr('zh','en')); }catch{}
  localizePage();
  const translated=JSON.parse(JSON.stringify(originalCatalog));
  translateCatalog(translated);
  let offset=0;
  districts.forEach((d,i)=>{
    const src=originalDistricts[i];
    d.title=tr(src.title,words[src.title]);
    d.place=tr(src.place,words[src.place]);
    catalog[d.id]=translated[d.id];
    for(const work of catalog[d.id])Object.assign(allWorks[offset++],work);
    const button=buildings.children[i];
    const count=catalog[d.id].length+tr(' 件','');
    button.title=d.place;
    button.ariaLabel=d.place+' · '+d.title+' · '+count;
    button.querySelector('.sign').replaceChildren(d.title,node('small','',count));
  });
  if(previous)filter=districtId==='guide'?districtById.get(previous.district).title:previous.group;
  if(!collection.hidden)showCollection(districtId,false,true);
  skyWeather.show();
};
