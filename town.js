let english=false;
try { english=localStorage.getItem('pocket-language')==='en'; } catch {}
const tr=(zh,en)=>english?en:zh;
const words={
  '贵族系列':'Nobility','透明动效':'Transparent animation','萌宠伙伴':'Animal friends','双人系列':'Pairs','游戏竞技':'Game time','节日限定':'Seasonal','身份荣誉':'Honors',
  '奇幻冒险':'Fantasy','天空与星辰':'Sky & stars','像素电玩':'Pixel arcade','限定纪念':'Special editions','竞速运动':'Racing & sports','游戏冒险':'Game adventures',
  '节日庆典':'Celebrations','专属定制':'Custom rides','空中旅行':'Sky travel','节日甜心':'Sweet festivities','自然星光':'Nature & stars','王室徽章':'Royal crests',
  '派对游戏':'Party games','夜色系列':'Nightfall','梦幻天空':'Dream skies','海岛晴空':'Island skies','自然风景':'Landscapes','星空幻境':'Starry worlds','梦幻宫廷':'Palaces',
  '网页 H5':'Web H5','头像框':'Avatars','座位框':'Seats','座驾':'Rides','气泡':'Bubbles','主页迎宾':'Greetings','名片框':'Cards','背景':'Scenes',
  '活动剧场':'Campaign Theater','镜子花园':'Mirror Boutique','月亮客厅':'Moon Lounge','星星车站':'Star Garage','回声邮局':'Echo Post','欢迎广场':'Welcome Hall','街角照相馆':'Photo Studio','远景画室':'Art Studio',
  '主题活动':'Events','VIP 专属':'VIP','真爱系列':'True Love','榜单挑战':'Rankings','家族互动':'Families','史莱姆系列':'Slimes','动效修复':'Motion repair','猫头鹰':'Owls','史莱姆':'Slimes','其他':'Other','十二星座':'Zodiac','透明抠图':'Cutouts',
  '昼夜切换':'Toggle day and night','音乐与音效':'Music and sound','360° 自动旋转':'360° orbit','上一件':'Previous work','下一件':'Next work','向左转':'Rotate left','向右转':'Rotate right','缩小':'Zoom out','放大':'Zoom in','恢复全景':'Reset view','关闭预览':'Close','作品分组':'Filter','小镇视角':'View controls','掌心小镇':'Rito’s Sky World','三维掌心小镇，拖动旋转，点建筑进入':'Drag to orbit, select a building to enter'
};
const translatedTitles={
  web:'Game Fever Challenge|First VIP Bonus|Limited Owl Ride|True Love 4|Game Rankings|True Love 3|Custom Cover|True Love 2|VIP Cashback|Owl Rush|Charm Rush|True Love|Super Idol Recruitment|Say "Hi" Challenge|Lucky Top 10|Family Leader Challenge|Mic Up Challenge|Lucky Ranking Rush|Slime Family|Global Charm|Lucky Rankings|Mimoon Dance Challenge|Win a Slime Ride|Slime Couple|Family Invite Challenge|Limited Slime Ride|Slime Wish Battle|Family Wishes|Partner Up & Win',
  frame:'Golden Lion|Magic Rabbit|Ice Blue|Violet · Restored|Pico|Wimo|Pico Arcade|Wimo Arcade|Pico Pearl|Wimo Pearl|Pico Fishing|Wimo Fishing|Mimoon Christmas|Monster|Sun Crown|Moon Butterfly|Cloud|White Bounce|Pink|Violet|Green|Blue',
  seat:'Pico Pixel|Wimo Pixel||||||||||||||Green Slime|Yellow Slime|Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces|Mimoon · Restored',
  ride:'Piko Pixel Kart|Wimo Pixel Kart|Pico Speedboat|Wimo Speedboat|Pico Adventure|Wimo Adventure|Candy Cat|Golden Lion|Magic Rabbit'
};
const summaries=[
  'A three-day Party Game spending challenge with a coin reward.',
  'First-time monthly VIP members unlock perks and bonus coins.',
  'Lucky Gift winnings unlock an owl kart and bonus coins.',
  'Partners exchange gifts to unlock a paired seat frame.',
  'A global leaderboard with a choice of zodiac seat frames.',
  'Partners combine their Lucky Gift levels to qualify.',
  'A daily drawing for custom livestream covers.',
  'Unlock the option to send avatar and seat frames to a partner.',
  'VIP subscriptions come with coins and a special seat frame.',
  'Three days of Lucky Gift earnings determine the top 50.',
  'The global charm leader wins coins and a zodiac frame.',
  'Unlock a gift and a personal message for a partner.',
  'Recruitment campaign for official Mimoon hosts.',
  'Hosts greet visitors and compete for the most cookie gifts.',
  'Daily prizes for the top ten Lucky players.',
  'Family members compete for coins and a leader frame.',
  'Hosts invite newcomers to join them on the microphone.',
  'Daily leaders can send Rainbow and Crown Slime seat frames.',
  'Families compete by opening chests for frames and coins.',
  'Extra coin prizes for the three daily charm leaders.',
  'The daily top three receive seat frames.',
  'Recreate the Mimoon dance and share it for a chance to win.',
  'Two 200× wins unlock a Blue Slime ride.',
  'Streaming milestones unlock paired Slime seat frames.',
  'Family teams earn VIP places through successful invitations.',
  'Slime gifts unlock a limited-time Blue Slime ride.',
  'Pink and blue teams vote with Slime gifts.',
  'Top families vote to bring back a favorite event.',
  'Partners combine levels to earn a frame, promotion and rewards.'
];
function translateCatalog(data) {
  if(!english) return;
  for(const [key,list] of Object.entries(data)) {
    const names=translatedTitles[key]?.split('|');
    let legacyIndex=0;
    list.forEach(work=>{
      const i=work.titleEn ? -1 : legacyIndex++;
      work.title=work.titleEn || names?.[i] || work.title;
      work.format=words[work.format] || work.format;
      work.group=words[work.group] || work.group;
      if(key==='web') work.description=work.descriptionEn || summaries[i] || work.description;
    });
  }
}
// Two walking poses and a standing pose share one pixel drawing.
const walkerRows = [
  '.....########...',
  '....##########..',
  '...###########..',
  '...###########..',
  '...#############',
  '...#############',
  '...#############',
  '...#############',
  '..####yyyyyyyyyy',
  '..##yy#####yyyyy',
  '.##yy#######yyyy',
  '.#yy##yyyyy##yyy',
  '##y##yy###yy##yy',
  '#####y#w###y####',
  '#yy##y#####y##yy',
  '#yy##y#####y##yy',
  '#yyy##y###y##yyy',
  '##yyy##yyy##yyyy',
  '.#yyyy#####yy#yy',
  '.##yyyyyyyyyy###',
  '..##yyyyyyyyyy#p',
  '...##yyyyyyyyyy#',
  '....###yyyyyyyyy',
  '.....###########',
  '.....#yyy##ww##b',
  '....#yyy#bb##bbb',
  '....#yy##bbbbbbb',
  '.....###bbbbbbby',
  '........#bbbbbbb',
  '........#bbbbbbb',
  '........########',
  '.........#yyy#..',
  '..........###...',
];
const walkerColors = {'#':'#10163b',y:'#ffdc31',w:'#fffef3',b:'#2774cf',p:'#ff7391'};
const townPet=[0,1,2].map(step=>{
  const frame=document.createElement('canvas');
  frame.width=31;
  frame.height=33;
  const pen=frame.getContext('2d');
  walkerRows.forEach((row,y)=>{
    for(let x=0;x<31;x++) {
      const color=walkerColors[row[Math.min(x,30-x)]];
      if(!color) continue;
      const lift=step<2 && y>=31 && (x<15)===(step===0);
      pen.fillStyle=color;
      pen.fillRect(x,y-Number(lift),1,1);
    }
  });
  return frame;
});
const music=document.querySelector('#music');
function readPreference(key) {
  try { return localStorage.getItem('pocket-'+key)==='on'; } catch { return false; }
}
function remember(key,enabled) {
  try { localStorage.setItem('pocket-'+key,enabled?'on':'off'); } catch {}
}
const skyMusic=new Audio();
skyMusic.loop=true;
skyMusic.volume=.36;
skyMusic.preload='none';
let musicEnabled=readPreference('music');
let skyNight=readPreference('night');
let soundContext;
function syncMusic(){
  music.setAttribute('aria-pressed',String(musicEnabled));
  if(!musicEnabled || document.hidden || document.querySelector('video')?.paused===false){
    skyMusic.pause();
    return;
  }
  if(skyMusic.paused) skyMusic.play().catch(()=>{}); // Retry on the next user gesture.
}
function setSkyTrack(night){
  skyNight=night;
  skyMusic.src='assets/sky-'+(night?'night':'day')+'.mp3';
  try {
    const pos=Number(sessionStorage.getItem('sky-position-'+night));
    if(pos>0) skyMusic.currentTime=pos;
  } catch {}
  syncMusic();
}
function savePosition(){
  try {sessionStorage.setItem('sky-position-'+skyNight,String(skyMusic.currentTime));} catch {}
}
window.addEventListener('pagehide',savePosition);
window.addEventListener('pageshow',syncMusic);
music.onclick=()=>{
  musicEnabled=!musicEnabled;
  remember('music',musicEnabled);
  syncMusic();
};
document.addEventListener('visibilitychange',syncMusic);
for(const type of ['play','pause','ended'])document.addEventListener(type,syncMusic,true);
new MutationObserver(syncMusic).observe(document.querySelector('#detail-media'),{childList:true});
document.addEventListener('pointerup',syncMusic);
document.addEventListener('keydown',syncMusic);
document.addEventListener('click',event=>{
  syncMusic();
  if(!musicEnabled || !event.target.closest('button,a') || !window.AudioContext)return;
  soundContext ||= new AudioContext();
  const osc=soundContext.createOscillator(),gain=soundContext.createGain();
  osc.type='sine';
  osc.frequency.value=skyNight?660:880;
  gain.gain.value=.024;
  gain.gain.exponentialRampToValueAtTime(.0001,soundContext.currentTime+.095);
  osc.connect(gain).connect(soundContext.destination);
  osc.start();
  osc.stop(soundContext.currentTime+.1);
});
setSkyTrack(skyNight);
const bilingualText=[...document.querySelectorAll('[data-en]')].map(el=>[el,el.textContent]);
const bilingualLabels=[...document.querySelectorAll('[aria-label]')].map(el=>[el,el.ariaLabel]);
function localizePage(){
  document.documentElement.lang=tr('zh-CN','en');
  for(const [el,zh] of bilingualText)el.textContent=tr(zh,el.dataset.en);
  for(const [el,zh] of bilingualLabels) {
    if(!words[zh])continue;
    el.ariaLabel=el.id==='spin'&&el.getAttribute('aria-pressed')==='true'
      ?tr('暂停旋转','Pause orbit'):tr(zh,words[zh]);
    if(el.closest('.dock'))el.title=el.ariaLabel;
  }
}
localizePage();
