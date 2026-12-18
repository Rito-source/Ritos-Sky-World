const entrances = {
  web: ['curtain', '#ba284e'],
  ride: ['shutter', '#94a5ba'],
  frame: ['mirror', '#f597bc'],
  seat: ['panels', '#64b9a1'],
  bubble: ['envelope', '#6fbbe9'],
  welcome: ['curtain', '#d85161'],
  card: ['panels', '#a995e5'],
  background: ['blind', '#88bc63'],
  profile: ['panels', '#d99058']
};

function closeDoors() {
  document.querySelector('.entrance')?.remove();
}

// The collection renders behind the doors. Filtering and history navigation
// don't start another transition.
function openDoors(id) {
  closeDoors();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const [style,paint]=entrances[id];
  const entry=document.createElement('div');
  entry.className='entrance '+style;
  entry.setAttribute('aria-hidden','true');
  entry.style.setProperty('--paint',paint);
  document.body.append(entry);
  const vertical=style==='shutter' || style==='blind';
  const motions=vertical ? ['translateY(-102%)'] : ['translateX(-102%)','translateX(102%)'];
  for (const transform of motions) {
    const panel=document.createElement('div');
    panel.className='door';
    entry.append(panel);
    const animation=panel.animate([{transform:'none'},{transform}],{
      delay:100,duration:style==='shutter'?720:620,
      easing:'cubic-bezier(.54,.04,.22,1)',fill:'both'
    });
    animation.onfinish=()=>entry.remove();
  }
  entry.onclick=()=>entry.remove();
}

function fitting(work) {
  const stage=node('div','fitting '+work.district);
  const pet=document.createElement('canvas');
  const pose=townPet[2];
  pet.width=pose.width;
  pet.height=pose.height;
  pet.getContext('2d').drawImage(pose,0,0);
  const item=new Image();
  item.src=work.cover;
  item.alt=work.title;
  const hint=node('span','fit-hint',tr('拖动调整位置','Drag to position'));
  item.draggable=false;
  const place=(x,y)=>{
    pet.style.left=Math.max(8,Math.min(92,x))+'%';
    pet.style.top=Math.max(8,Math.min(92,y))+'%';
  };
  if(work.district==='ride') {
    if(work.cover.includes('ride-clip-1.') || work.cover.includes('ride-clip-2.')) place(41,46);
    else place(50,42);
  }
  function move(event) {
    const rect=stage.getBoundingClientRect();
    place(100*(event.clientX-rect.left)/rect.width,100*(event.clientY-rect.top)/rect.height);
    hint.hidden=true;
  }
  stage.onpointerdown=event=>{
    stage.setPointerCapture(event.pointerId);
    move(event);
  };
  stage.onpointermove=event=>{if(stage.hasPointerCapture(event.pointerId)) move(event);};
  stage.append(item,pet,hint);
  return stage;
}
