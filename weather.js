// Shanghai city centre. The visitor's location is never requested.
const skyWeather=(()=>{
  const badge=document.querySelector('#weather');
  const names=()=>({
    clear:tr('晴','Clear'),cloud:tr('多云','Cloudy'),overcast:tr('阴','Overcast'),
    fog:tr('雾','Fog'),drizzle:tr('毛毛雨','Drizzle'),rain:tr('雨','Rain'),
    snow:tr('雪','Snow'),storm:tr('雷雨','Thunderstorm')
  });
  const choices=['clear','cloud','rain','snow','fog','storm'];
  const interval=15*60*1000, cacheKey='sky-shanghai-v1';
  let now=null, lastCheck=0, pending=false;
  let simulated=choices[Math.floor(Math.random()*choices.length)];
  let mode=readPreference('random-weather')?'random':'live';
  let kind='clear';
  function classify(code){
    if(code===0 || code===1)return 'clear';
    if(code===2)return 'cloud';
    if(code===3)return 'overcast';
    if([45,48].includes(code))return 'fog';
    if([51,53,55,56,57].includes(code))return 'drizzle';
    if([61,63,65,66,67,80,81,82].includes(code))return 'rain';
    if([71,73,75,77,85,86].includes(code))return 'snow';
    if([95,96,99].includes(code))return 'storm';
    return null;
  }
  function valid(data){
    const age=Date.now()-Date.parse(data?.time+':00+08:00');
    return age>=-interval && age<2*3600000 && classify(data?.weather_code) && Number.isFinite(data.temperature_2m);
  }
  try{
    const cached=JSON.parse(localStorage.getItem(cacheKey));
    if(valid(cached)) now=cached;
  }catch{}
  function show(){
    const live=mode==='live' && valid(now);
    const cached=live && Date.now()-Date.parse(now.time+':00+08:00')>2*interval;
    kind=live?classify(now.weather_code):simulated;
    const prefix=live?(cached?tr('上海 · 缓存','Shanghai · cached'):tr('上海','Shanghai')):tr('随机','Random');
    badge.textContent=prefix+' · '+names()[kind]+(live?' '+Math.round(now.temperature_2m)+'°C':'');
    const action=mode==='live'?tr('切换随机天气','Switch to random weather'):tr('恢复上海天气','Use Shanghai weather');
    badge.title=(live?now.time.slice(-5)+' · ':mode==='live'?tr('天气暂不可用 · ','Weather unavailable · '):'')+action;
    badge.setAttribute('aria-label',badge.textContent+' · '+badge.title);
  }
  async function refresh(force=false){
    if(document.hidden || mode!=='live'|| pending || (!force && Date.now()-lastCheck<interval))return;
    pending=true;
    lastCheck=Date.now();
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),8000);
    try{
      const res=await fetch('https://api.open-meteo.com/v1/forecast?latitude=31.2304&longitude=121.4737&current=temperature_2m,weather_code&timezone=Asia%2FShanghai',{signal:controller.signal,credentials:'omit',cache:'no-store'});
      if(!res.ok)return;
      const data=(await res.json()).current;
      if(valid(data)){
        now=data;
        try{localStorage.setItem(cacheKey,JSON.stringify(data));}catch{}
      }
    }catch{}finally{clearTimeout(timeout);pending=false;show();}
  }
  function shuffle(){
    const variants=choices.filter(x=>x!==kind);
    simulated=variants[Math.floor(Math.random()*variants.length)];
    show();
  }
  badge.onclick=()=>{
    mode=mode==='live'?'random':'live';
    remember('random-weather',mode==='random');
    if(mode==='random')shuffle();
    else {show();refresh(true);}
  };
  setInterval(()=>{if(!document.hidden && (mode==='random'||!valid(now)))shuffle()},90000);
  setInterval(()=>refresh(),60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){show();refresh()}});
  window.addEventListener('online',()=>refresh(true));
  show();
  refresh();
  return {show,get kind(){return kind}};
})();
