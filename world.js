// Orthographic voxel scene. A small software depth buffer keeps the pixels crisp
// at every angle and works offline even on browsers without WebGL.
(() => {
  const canvas = document.querySelector('#scene');
  const context = canvas.getContext('2d');
  const labels = [...document.querySelectorAll('.district')];
  const ink = '#493459';
  const cream = '#fff2c9';
  const gold = '#ffbe45';
  const pink = '#ff839e';
  const roofs = ['#ab81ef','#ff85af','#79d5ad','#ffb851','#6ad9f9','#fa806e','#9991ff','#a4db61'];
  const icons = {
    web: [
      'kkkkkkkkkkkkk',
      'kpppppppppppk',
      'kywgppppppppk',
      'kkkkkkkkkkkkk',
      'kwwwwwwwwwwwk',
      'kwbbbbwwkkkwk',
      'kwbbbbwwwwwwk',
      'kwbbbbwwkkkwk',
      'kwwwwwwwwwwwk',
      'kkkkkkkkkkkkk'
    ],
    frame: [
      '....kkkkk....',
      '..kkppwppkk..',
      '.kpwkkkkkppk.',
      '.kpkwyyywkpk.',
      'kpkwyyyyywkpk',
      'kpkwykykywkpk',
      'kwkwyyyyywkwk',
      'kpkwyyyyywkpk',
      '.kpkwwwwwkpk.',
      '.kppkkkkkpwk.',
      '..kkppwppkk..',
      '....kkkkk....'
    ],
    seat: [
      '...kkkkkkk...',
      '..kgwwggggk..',
      '..kwggggggk..',
      '..kgggkgggk..',
      '.kkgggggggkk.',
      'kwwkkkkkkkwwk',
      'kgkwwwwwwwkgk',
      'kgkgggggggkgk',
      'kggkkkkkkkggk',
      '.kkkkkkkkkkk.',
      '..kk.....kk..'
    ],
    ride: [
      '....kkkkk....',
      '...kbwwkbk...',
      '..kbwwwkwwk..',
      '.kkkkkkkkkkk.',
      'kbbbbbbbbbbbk',
      'kyybbbbbbbyyk',
      'kbbkkkkkkkbbk',
      '.kkkkkkkkkkk.',
      '.kwk.....kwk.',
      '.kkk.....kkk.'
    ],
    bubble: [
      '..kkkkkkkkk..',
      '.kwwwwwwwwwk.',
      'kwwwwwwwwwwwk',
      'kwwwwwwwwwwwk',
      'kwwkwwkwwkwwk',
      'kwwwwwwwwwwwk',
      '.kwwwwwwwwwk.',
      '..kkwwwkkkk..',
      '...kwwk......',
      '...kwk.......',
      '...kk........'
    ],
    welcome: [
      '......k......',
      '.....kyk.....',
      '....kyyyk....',
      '...kyyyyyk...',
      '..kyypppyyk..',
      '.kyypppppyyk.',
      'kyypppppppyyk',
      'kkpwwpppwwpkk',
      '.kpwwwwwwwpk.',
      '.kppwwwwwppk.',
      '.kpppwwwpppk.',
      '.kppppwppppk.',
      '.kkkkkkkkkkk.'
    ],
    card: [
      'kkkkkkkkkkkkk',
      'kbbbbbbbbbbbk',
      'kwwwwwwwwwwwk',
      'kwwppwwwkkkwk',
      'kwwppwwwwwwwk',
      'kwwwwwwkkkkwk',
      'kwppppwwwwwwk',
      'kwppppwwkkkwk',
      'kwwwwwwwwwwwk',
      'kkkkkkkkkkkkk'
    ],
    background: [
      'kkkkkkkkkkkkk',
      'kbbbbbbbbbbbk',
      'kbyybbbbbbbbk',
      'kbyybbbbwbbbk',
      'kbbbbbbwwwbbk',
      'kbbbwbgggggbk',
      'kbbwwwggggggk',
      'kbggggggggggk',
      'kgggggggggggk',
      'kkkkkkkkkkkkk'
    ]
  };
  const colors = {k:ink,w:'#fffdf3',y:gold,p:pink,g:'#72d790',b:'#64bbff'};
  const blocks = [];
  const sites = [];
  const shadeCache = new Map();
  let width, height, frame, pixels, depth, shortSide, longSide, portrait;
  let yaw = -.13, pitch = .77, zoom = 1, panX = 0, panY = 0;
  let scale, cos, sin, up, forward, centerX, centerY;
  let seed;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  function box(x,y,z,w,h,d,color) {
    blocks.push({x,y,z,w,h,d,color});
  }
  function sprite(rows,x,y,z,size,tilt=0) {
    rows.forEach((row,j) => {
      const level=(rows.length-j-1)*size;
      for (let i=0;i<row.length;) {
        let end=i+1;
        while (row[end]===row[i]) end++;
        if (colors[row[i]]) box(x+((i+end-row.length)/2)*size,y+level,z-level*tilt,
          size*(end-i),size,size,colors[row[i]]);
        i=end;
      }
    });
  }
  function house(x,z,index) {
    const roof=roofs[index];
    sites[index]={x,z};
    const local=(dx,y,dz,w,h,d,c)=>box(x+dx,y,z+dz,w,h,d,c);
    local(.6,.02,.7,15,.04,11,'#71b477');
    local(0,.1,0,13,1,10,ink);
    local(0,1,0,12,5.8,9,cream);
    for (const side of [-1,1]) {
      local(5.6*side,1,0,.85,6,9.2,roof);
      local(3.7*side,2.4,4.6,2.7,2.9,.5,ink);
      local(3.7*side,2.8,4.9,2,2.1,.2,'#77c6ee');
      local(3.7*side,2.8,5,.32,2.1,.3,'#fffada');
      local(3.7*side,2,5,3.2,.5,.8,roof);
      local(6*side,2.5,0,.4,3,3,ink);
      local(6.2*side,2.9,0,.3,2.2,2.3,'#88d6ed');
    }
    local(0,1,4.6,3.3,4.4,.6,ink);
    local(0,1,5,2.5,4,.4,'#955776');
    local(.7,2.7,5.3,.45,.45,.4,gold);
    local(0,.3,5.8,4,.6,1.6,'#e2aa81');
    for(let i=-4;i<=4;i++) local(i*1.4,5.5,5.3,1.4,1.1,2,i%2?cream:roof);
    local(0,6.6,0,14,.65,11,ink);
    for(let i=0;i<4;i++) local(0,7.25+i,0,14-i*1.6,1,11-i*1.6,roof);
    local(0,11,0,8,.55,5,'#fff4dd');
    local(0,2.2,-4.6,6,3,.4,ink);
    for (const side of [-1,1]) local(side*1.4,2.6,-4.9,2.3,2.3,.25,'#8bddfc');
    // Store the sign in roof-local coordinates so it can face the viewer.
    const start=blocks.length;
    sprite(icons[labels[index].dataset.district],0,9,5.4,.67,.38);
    sites[index].sign=blocks.splice(start);
  }
  function tree(x,z,i) {
    const c=i%3===0?['#cf5a8c','#ff8eb0','#ffbdd1']:['#278574','#4cb883','#98dc77'];
    box(x,.07,z,5,.1,4,'#72b774');
    box(x,0,z,1.4,4,1.4,'#935967');
    for(let j=0;j<3;j++) {
      box(x,2+j*1.6,z,5.8-j*1.3,1.9,5.8-j*1.3,c[j]);
      blocks.at(-1).sway=.16*j;
    }
    box(x-1,5,z+2,1,.8,1,cream);
  }
  const cottage=document.querySelector('#cottage');
  const nightButton=document.querySelector('#night');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let night=skyNight, clock=0, homeZ,riverZ;
  function landscape(X,Z,cols) {
    // Vary the outline in stepped strips, tapering the rock below the grass.
    for(let z=-Z;z<Z;z+=2) {
      const edge=Z-Math.abs(z+1);
      const inset=Math.max(0,12-edge)*.82;
      const left=X-inset+Math.round(Math.sin(z*.33)*1.5);
      const right=X-inset+Math.round(Math.cos(z*.47)*1.6);
      const span=left+right, x=(right-left)/2;
      box(x,-1.6,z+1,span,1.6,2,'#98dc73');
      box(x,-3.5,z+1,span-.6,1.9,2,'#db965f');
      box(x,-5.4,z+1,span-2,2,2,'#a85d64');
      box(x,-7-random()*2,z+1,span-6,4,2,'#784e72');
    }
    homeZ=-Z+8;
    box(0,.1,homeZ,11,5.8,8,'#fff0b6');
    for(let i=0;i<5;i++) box(0,5.9+i,homeZ,13-i*2,1.1,10,'#ed627a');
    box(3,7,homeZ-2,2,5,2,'#a66663');
    box(0,.2,homeZ+4,2.8,4,.5,ink);
    for(const side of [-1,1]) box(3.5*side,2,homeZ+4,2,2,.5,'#77c6ee');
    sprite(['.pp.pp.','ppppppp','ppppppp','.ppppp.','..ppp..','...p...'],0,6,homeZ+5,.61);
    box(0,.05,homeZ+7,3,.1,6,'#ffe2a0');
    riverZ=-1;
    for(let x=-X;x<X;x+=2) {
      const z=riverZ+Math.round(Math.sin(x/6)*1.5);
      box(x+1,.15,z,2,.12,6,'#68d7e3');
      box(x+1,.29,z,2,.05,4,'#50b8ed');
      if(x%3===0) box(x+1,.35,z+1,1.7,.06,.35,'#e7ffff');
    }
    for(let i=0;i<cols;i++) {
      const x=(i-(cols-1)/2)*21;
      for(let j=-5;j<=5;j++) box(x,.38,riverZ+j,5,.45,.9,'#ca8257');
      for(const side of [-1,1]) {
        box(x+side*2.4,1.4,riverZ,.35,.4,11,'#98525a');
        for(const end of [-4,0,4]) box(x+side*2.4,.3,riverZ+end,.6,1.6,.6,cream);
      }
    }
    for(let i=-4;i<=4;i++) {
      const d=Math.sqrt(25-i*i);
      box(-X+11+i,.1,homeZ,1,.12,1.6*d,'#4ac4ee');
      if(i%3===0) box(-X+11+i,.23,homeZ+1,1.6,.1,.35,cream);
    }
    for(const site of sites) {
      const x=site.x+6.8, z=site.z+6;
      box(x,0,z,.38,4.4,.38,ink);
      box(x,4.3,z,1.2,1.6,1.2,'#ffe785');
      box(x,5.9,z,1.6,.4,1.6,ink);
      box(site.x-4,8,site.z-2,1.5,4.8,1.5,'#ae615c');
      if(site.z>0) {
        for(const side of [-1,1]) box(site.x+side*1.5,0,site.z+13,.5,1,.8,ink);
        box(site.x,1,site.z+13,4.5,.4,1.5,'#bc754d');
        box(site.x,1.4,site.z+13.6,4.5,1,.4,'#e4935c');
      }
    }
  }
  function life() {
    const size=Math.max(1,scale*.42);
    const walkerWidth=Math.max(31,Math.round(scale*5.6));
    const x=Math.sin(clock*.28)*(longSide/2-12);
    const [px,py]=project(x,0,shortSide/2-2.5);
    const walk=Math.floor(clock*5)%2;
    const h=Math.round(walkerWidth*33/31);
    context.drawImage(townPet[walk],Math.round(px-walkerWidth/2),Math.round(py-h-walk*walkerWidth/17),walkerWidth,h);
    for(const site of sites) {
      const [x,y]=project(site.x-4,13,site.z-2);
      if(night) {
        const [lx,ly]=project(site.x+6.8,5,site.z+6);
        const radius=3*scale;
        const light=context.createRadialGradient(lx,ly,0,lx,ly,radius);
        light.addColorStop(0,'#ffed9dcc');
        light.addColorStop(1,'#ffae3800');
        context.fillStyle=light;
        context.fillRect(lx-radius,ly-radius,radius*2,radius*2);
      }
      if(Math.sin(site.x+clock*2)>.86) {
        const [wx,wy]=project(site.x+3.7,4,site.z+5);
        if(cos>0) {
          context.fillStyle='#fffacc';
          context.fillRect(Math.round(wx),Math.round(wy),size,size);
        }
      }
      for(let i=0;i<3;i++) {
        const phase=(clock*.35+i/3)%1;
        context.fillStyle='rgba(255,250,241,'+(.8-phase*.8)+')';
        const side=Math.ceil(scale*(1+phase));
        context.fillRect(Math.round(x+phase*scale*3),Math.round(y-phase*scale*6),side,side);
      }
    }
    for(let i=0;i<5;i++) {
      const [x,y]=project(Math.sin(clock*.32+i*7)*longSide*.4,5+Math.sin(clock*2+i),Math.cos(clock*.42+i)*shortSide*.4);
      const wing=1+Math.abs(Math.sin(clock*6))*size;
      context.fillStyle=i%2?'#ff65b1':'#fff114';
      context.fillRect(Math.round(x-wing),Math.round(y),Math.ceil(wing*2),Math.ceil(size));
      context.fillStyle=ink;
      context.fillRect(Math.round(x),Math.round(y),1,2);
    }
  }
  function build() {
    seed=13;
    blocks.length=sites.length=0;
    const cols=portrait?2:4;
    const rows=8/cols;
    longSide=cols*21+8;
    shortSide=rows*29+16;
    const X=longSide/2, Z=shortSide/2;
    for(let i=0;i<cols;i++) {
      const x=(i-(cols-1)/2)*21;
      box(x,.01,0,4,.07,shortSide-7,'#f8d895');
      for(let j=0;j<rows;j++) {
        const z=(j-(rows-1)/2)*29;
        house(x,z,j*cols+i);
      }
    }
    for(let j=0;j<rows;j++) {
      const z=(j-(rows-1)/2)*29+8;
      box(0,.02,z,longSide-8,.08,4.5,'#ffe2a0');
      for(let k=0;k<33;k++) box((random()-.5)*(longSide-10),.11,z+random()*3-1.5,1,.03,.5,'#edbd83');
    }
    for(let i=0;i<500;i++) {
      const x=(random()-.5)*(longSide-2), z=(random()-.5)*(shortSide-1);
      if(Math.abs(z)>Z-10 || Math.abs(z)<4 || Math.abs(x)>X-3) continue;
      if(sites.some(site=>Math.abs(site.x-x)<2.5 || Math.abs(site.z+8-z)<2.4)) continue;
      box(x,.01,z,1.3,.07,.75,i%2?'#b2eb81':'#7dcc70');
      if(i%4===0) {
        box(x,.1,z,.3,.7,.3,'#46996d');
        box(x,.7,z,1.25,.65,1.25,i%3?cream:pink);
        box(x,1.36,z,.55,.2,.55,gold);
      }
    }
    for(let i=0;i<cols+1;i++) {
      const x=(i-cols/2)*21;
      for(let j=0;j<rows;j++) {
        const z=(j-(rows-1)/2)*29;
        tree(x,z-5,i+j);
        if(i===0 || i===cols) tree(x,z+2,i+j+1);
        else {
          box(x,.2,z+3,3,1,2,'#f57365');
          box(x,.2,z+3,1.3,2,1.3,cream);
          box(x,1.8,z+3,3,.75,3,pink);
          box(x,2.5,z+3,2,.6,2,cream);
        }
      }
    }
    for(let i=0;i<cols;i++) {
      const x=(i-(cols-1)/2)*21;
      for(const side of [-1,1]) {
        for(let j=-2;j<=2;j++) box(x+j*2,0,side*(Z-4),.7,2,.7,cream);
        box(x,1,side*(Z-4),9,.6,.6,cream);
      }
    }
    landscape(X,Z,cols);
  }
  function project(x,y,z) {
    const distance=x*sin+z*cos;
    return [centerX+(x*cos-z*sin)*scale,centerY+(distance*up-y*forward)*scale,distance*forward+y*up];
  }
  function shade(color,factor) {
    const lit=night && ['#77c6ee','#88d6ed','#8bddfc','#ffe785'].includes(color);
    if(lit) color='#ffdf78';
    const key=color+factor+night;
    if(!shadeCache.has(key)) {
      const values=color.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*factor));
      if(night && !lit) {
        values[0]=Math.round(values[0]*.56);
        values[1]=Math.round(values[1]*.55);
        values[2]=Math.min(255,Math.round(values[2]*.78)+45);
      }
      shadeCache.set(key,0xff000000 | values[2]<<16 | values[1]<<8 | values[0]);
    }
    return shadeCache.get(key);
  }
  // Interpolate depth across a projected parallelogram.
  function face(a,b,c,color) {
    const dx=b[0]-a[0], dy=b[1]-a[1], ex=c[0]-a[0], ey=c[1]-a[1];
    const determinant=dx*ey-dy*ex;
    if(Math.abs(determinant)<.001) return;
    const left=Math.max(0,Math.floor(a[0]+Math.min(0,dx)+Math.min(0,ex)));
    const right=Math.min(width,Math.ceil(a[0]+Math.max(0,dx)+Math.max(0,ex)));
    const top=Math.max(0,Math.floor(a[1]+Math.min(0,dy)+Math.min(0,ey)));
    const bottom=Math.min(height,Math.ceil(a[1]+Math.max(0,dy)+Math.max(0,ey)));
    for(let y=top;y<bottom;y++) for(let x=left;x<right;x++) {
      const px=x+.5-a[0],py=y+.5-a[1];
      const u=(px*ey-py*ex)/determinant,v=(py*dx-px*dy)/determinant;
      if(u<0 || u>1 || v<0 || v>1) continue;
      const index=x+y*width;
      const distance=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);
      if(distance>depth[index]) {
        depth[index]=distance;
        pixels[index]=color;
      }
    }
  }
  function renderBox({x,y,z,w,h,d,color}) {
    const halfX=Math.sign(sin)*w/2 || w/2;
    const halfZ=cos<0 ? -d/2 : d/2;
    const corner=project(x+halfX,y+h,z+halfZ);
    const across=project(x-halfX,y+h,z+halfZ);
    const back=project(x+halfX,y+h,z-halfZ);
    const down=project(x+halfX,y,z+halfZ);
    face(corner,across,back,shade(color,1));
    face(corner,across,down,shade(color,.93));
    face(corner,back,down,shade(color,.76));
  }
  function drawSign(site) {
    const [cx,cy,distance]=project(site.x,0,site.z);
    function point(x,y,z) {
      return [cx+x*scale,cy+(z*up-y*forward)*scale,distance+z*forward+y*up];
    }
    for(const {x,y,z,w,h,d,color} of site.sign) {
      const left=x-w/2, right=x+w/2, front=z+d/2;
      const corner=point(left,y+h,front);
      const across=point(right,y+h,front);
      face(corner,across,point(left,y,front),shade(color,.95));
      face(corner,across,point(left,y+h,z-d/2),shade(color,1));
    }
  }
  // Cache a complete view and its depth at 1x. Pan and zoom share this
  // projection, including buildings outside the current viewport.
  const island=document.createElement('canvas');
  const surface=island.getContext('2d');
  let baseScale,cssWidth,queuedView=0,lastInput=0;
  function draw() {
    cancelAnimationFrame(queuedView);
    queuedView=0;
    cos=Math.cos(yaw); sin=Math.sin(yaw);
    up=Math.sin(pitch); forward=Math.cos(pitch);
    const span=longSide*Math.abs(cos)+shortSide*Math.abs(sin);
    const tall=(shortSide*Math.abs(cos)+longSide*Math.abs(sin))*up+22*forward;
    baseScale=Math.min((width-5)/span,(height-6)/tall);
    scale=baseScale;
    centerX=width/2;
    centerY=height/2+5*forward*scale;
    pixels.fill(0);
    depth.fill(-Infinity);
    for(const block of blocks) {
      if(block.sway) renderBox({...block,x:block.x+Math.sin(clock*2+block.z)*block.sway});
      else renderBox(block);
    }
    sites.forEach(drawSign);
    surface.putImageData(frame,0,0);
    present();
  }
  function queueView() {
    lastInput=performance.now();
    if(!queuedView) queuedView=requestAnimationFrame(present);
  }
  function precipitation(){
    const kind=skyWeather.kind;
    if(kind==='clear'||kind==='cloud')return;
    const time=reduced.matches?0:clock;
    const snow=kind==='snow', storm=kind==='storm', light=kind==='drizzle';
    const haze=kind==='fog';
    context.save();
    context.fillStyle=haze?'#d6e4ef55':snow?'#c1e1fc23':storm?'#282b6148':'#5263a022';
    context.fillRect(0,0,width,height);
    if(haze){
      for(let i=0;i<8;i++){
        const x=(width*(i*.53%1)+time*4)%(width*1.5)-width*.35;
        context.fillStyle=night?'#99a7da23':'#ffffff32';
        context.fillRect(Math.floor(x),Math.round(height*(.2+i*.09)),Math.round(width*.37),4+i%3);
      }
    }else if(kind!=='overcast'){
      const count=Math.min(380,Math.ceil(width*height/(light?2050:storm?490:980)));
      for(let i=0;i<count;i++){
        const depth=.5+(i*137%113)/150;
        const length=snow?1:Math.round((light?4:storm?11:8)*depth);
        const y=Math.floor((height*((i*.392719)%1)+time*(snow?22:light?75:121)*depth)%(height+18))-12;
        const x=Math.floor(((width+24)*(i*.618033%1)+(snow?Math.sin(time*1.25+i)*8:time*-23*depth)+width*99+2376)%(width+24))-12;
        context.fillStyle=snow?'#ffffffed':i%2?'#e1faffbd':'#9ddfffaa';
        if(snow){
          context.fillRect(x,y,depth>1?3:2,depth>1?3:2);
          if(i%8===0){context.fillRect(x-1,y+1,5,1);context.fillRect(x+1,y-1,1,5);}
        }else{
          context.fillRect(x,y,1,length>>1);
          context.fillRect(x-1,y+(length>>1),1,Math.ceil(length/2));
        }
      }
    }
    context.restore();
  }
  function paintLayers() {
    context.clearRect(0,0,width,height);
    context.drawImage(island,centerX-width*zoom/2,panY+height*(1-zoom)/2,width*zoom,height*zoom);
    life();
    precipitation();
  }
  function present() {
    queuedView=0;
    scale=baseScale*zoom;
    const margin=Math.max(0,zoom-1)/2;
    panX=Math.max(-width*margin,Math.min(width*margin,panX));
    panY=Math.max(-height*margin,Math.min(height*margin,panY));
    centerX=width/2+panX;
    centerY=height/2+5*forward*scale+panY;
    paintLayers();
    const [hx,hy]=project(0,13,homeZ);
    cottage.style.left=hx/width*100+'%';
    cottage.style.top='clamp(16px,'+hy/height*100+'%,calc(100% - 16px))';
    const unit=scale*cssWidth/width;
    stage.classList.toggle('compact',unit<4.6);
    sites.forEach(({x,z},i)=>{
      const [left,top]=project(x+7.6*sin,0,z+7.6*cos);
      labels[i].style.left=left/width*100+'%';
      labels[i].style.top=top/height*100+'%';
    });
  }
  const sky=document.querySelector('#sky');
  function paintSky() {
    const ctx=sky.getContext('2d');
    const unit=sky.clientWidth<600 ? 3 : 5;
    const w=Math.ceil(sky.clientWidth/unit);
    const h=Math.ceil(sky.clientHeight/unit);
    if(sky.width!==w || sky.height!==h) {
      sky.width=w;
      sky.height=h;
    }
    const kind=skyWeather.kind;
    const heavy=!['clear','cloud'].includes(kind);
    const tint=kind==='storm'?'#36335f':kind==='fog'?'#ced8e4':kind==='snow'?'#acc7e5':'#647ea0';
    const skyTime=reduced.matches?0:clock;
    const bands=night ? ['#1c1947','#272655','#34336e','#454284','#514890','#685697','#8369ae','#9673b4','#ba8aca'] : ['#65b6fc','#72c2ff','#82ccff','#94d6ff','#a6dfff','#b7e8ff','#c8efff','#d2f2ff','#e6f5ff'];
    bands.forEach((color,i)=>{
      ctx.fillStyle=color;
      ctx.fillRect(0,Math.floor(h*i/bands.length),w,h);
    });
    if(heavy){
      ctx.fillStyle=tint+(night?'4a':'bc');
      ctx.fillRect(0,0,w,h);
    }
    function cloud(x,y,size) {
      const lobes=[[-17,0,34,2],[-14,-3,28,4],[-11,-5,7,3],[-7,-8,12,6],[-5,-10,8,3],[4,-6,7,5]];
      for(const [offset,color] of heavy&&!night ? [[3,'#7283ac'],[2,'#9eb7d6'],[0,'#d1e0ee']] : night ? [[3,'#483c79'],[2,'#6c60a4'],[0,'#9085bd']] : [[3,'#91cafa'],[2,'#cde2ff'],[0,'#fffdf9']]) {
        ctx.fillStyle=color;
        for(const [left,top,span,rise] of lobes) {
          ctx.fillRect(Math.round(x+left*size),Math.round(y+(top+offset)*size),Math.ceil(span*size),Math.ceil(rise*size));
        }
      }
    }
    if(night&&!heavy) {
      for(let i=0;i<90;i++) {
        ctx.fillStyle=Math.sin(clock*2+i)>0?'#fffcd8':'#a898cb';
        const x=Math.floor(w*((i*.618034)%1));
        const y=Math.floor(h*((i*i*.414214)%1));
        ctx.fillRect(x,y,1,1);
        if(i%8===0) {
          ctx.fillRect(x-1,y,3,1);
          ctx.fillRect(x,y-1,1,3);
        }
      }
    }
    const sunX=Math.floor(w*.81), sunY=Math.floor(h*.11);
    if(!heavy)for(let y=-10;y<=10;y++) {
      const radius=Math.round(Math.sqrt(105-y*y));
      ctx.fillStyle=y<5?'#fff7a0':'#ffda75';
      const cut=night?Math.floor(Math.sqrt(Math.max(0,90-(y+3)**2))):0;
      ctx.fillRect(sunX-radius,sunY+y,cut?Math.max(0,radius+4-cut):2*radius+1,1);
    }
    if(kind!=='clear'){
      for(let j=0;j<(heavy?9:4);j++){
        cloud((j*(w+75)/7+skyTime*3)%(w+75)-38,h*(.045+.055*(j%3)),heavy?1.65:1.1);
      }
    }
    if(kind==='storm'){
      const x=Math.round(w*.81),y=Math.round(h*.15);
      ctx.fillStyle='#fff1a1';
      for(let i=0;i<8;i++){
        ctx.fillRect(x-Math.floor(i*.6),y+i,5,1);
        ctx.fillRect(x+1-i,y+i+7,8-i,1);
      }
    }
    for(const [x,y,size] of [[.09,.16,1.3],[.34,.07,.53],[.92,.18,1],[.02,.49,.85],[.97,.61,1.2],[.15,.79,.75]]) {
      cloud((x*w+skyTime*2+30)%(w+60)-30,y*h,size);
    }
    for(let i=0;i<w+45;i+=28) cloud(i,h-6-Math.round(8*Math.cos(i)),1.8);
  }
  function resize() {
    if(!canvas.clientHeight) return;
    paintSky();
    portrait=canvas.clientWidth/canvas.clientHeight<1;
    width=Math.round(canvas.clientWidth/(portrait?1.5:2));
    height=Math.round(canvas.clientHeight/(portrait?1.5:2));
    cssWidth=canvas.clientWidth;
    canvas.width=island.width=width;
    canvas.height=island.height=height;
    context.imageSmoothingEnabled=false;
    frame=context.createImageData(width,height);
    pixels=new Uint32Array(frame.data.buffer);
    depth=new Float32Array(pixels.length);
    build();
    draw();
  }
  const stage=document.querySelector('.stage');
  const spin=document.querySelector('#spin');
  const pointers=new Map();
  let glide=0, velocity=0, lastMove=0, zoomFrame=0, targetZoom=1;
  let animation=0;
  function brake() {
    cancelAnimationFrame(glide);
    cancelAnimationFrame(zoomFrame);
    zoomFrame=0;
    velocity=0;
  }
  function coast() {
    velocity*=.89;
    if(Math.abs(velocity)<.001 || !canvas.clientWidth) return;
    rotate(velocity);
    glide=requestAnimationFrame(coast);
  }
  let anchorX=0,anchorY=0;
  function zoomStep() {
    lastInput=performance.now();
    const delta=targetZoom-zoom;
    const done=Math.abs(delta)<.002 || reduced.matches;
    magnify(done?targetZoom:zoom+delta*.36,anchorX,anchorY);
    present();
    zoomFrame=done?0:requestAnimationFrame(zoomStep);
  }
  function smoothZoom(target,x=0,y=0) {
    cancelAnimationFrame(glide);
    if(animation) stopSpin();
    targetZoom=Math.min(3,Math.max(.7,target));
    anchorX=x;
    anchorY=y;
    if(!zoomFrame) zoomFrame=requestAnimationFrame(zoomStep);
  }
  let lastTime=0;
  let moved=false;
  function paintIcon(selector,rows) {
    const ctx=document.querySelector(selector).getContext('2d');
    ctx.fillStyle=ink;
    rows.forEach((row,y)=>[...row].forEach((cell,x)=>{
      if(cell==='#') ctx.fillRect(x,y,1,1);
    }));
  }
  paintIcon('#home canvas',[
    '................','.......##.......','......####......','.....######.....',
    '....###..###....','...###....###...','..###......###..','.###........###.',
    '..##........##..','..##..####..##..','..##..####..##..','..##..#..#..##..',
    '..##..#..#..##..','..#####..#####..','..#####..#####..'
  ]);
  paintIcon('#spin canvas',[
    '..................##..........',
    '...........###########........',
    '.......#################......',
    '.....####.........####........',
    '...###............##..........',
    '..##....................###...',
    '.##...####..####..####..#.#...',
    '.##......#..#.....#..#..###...',
    '.##....###..####..#..#.....##.',
    '.##......#..#..#..#..#.....##.',
    '..##..####..####..####.....##.',
    '...##.....................##..',
    '....###.................###...',
    '......####...........####.....',
    '........###############.......',
    '...........#########..........'
  ]);
  for(const button of document.querySelectorAll('.dock button')) button.title=button.ariaLabel;

  function rotate(amount) {
    yaw=(yaw+amount)%(2*Math.PI);
    draw();
  }
  function stopSpin() {
    cancelAnimationFrame(animation);
    animation=0;
    spin.setAttribute('aria-pressed','false');
    spin.title=spin.ariaLabel=tr('360° 自动旋转','360° orbit');
  }
  function tick(time) {
    if(document.hidden || !canvas.clientWidth) return stopSpin();
    const elapsed=time-lastTime;
    if(elapsed>=32) {
      rotate(Math.min(elapsed,80)*Math.PI/10000);
      lastTime=time;
    }
    animation=requestAnimationFrame(tick);
  }
  spin.onclick=()=>{
    brake();
    if(animation) return stopSpin();
    spin.setAttribute('aria-pressed','true');
    spin.title=spin.ariaLabel=tr('暂停旋转','Pause orbit');
    lastTime=performance.now();
    animation=requestAnimationFrame(tick);
  };
  document.addEventListener('visibilitychange',stopSpin);
  window.addEventListener('hashchange',()=>{stopSpin();brake();});

  // Keep the world point under the cursor or pinch midpoint stationary.
  function magnify(target,anchorX=0,anchorY=0) {
    const next=Math.max(.7,Math.min(3,target));
    const ratio=next/zoom;
    panX=anchorX+(panX-anchorX)*ratio;
    panY=anchorY+(panY-anchorY)*ratio;
    zoom=next;
  }
  function anchor(x,y) {
    const rect=canvas.getBoundingClientRect();
    return [((x-rect.left)/rect.width-.5)*width,((y-rect.top)/rect.height-.5)*height];
  }
  stage.addEventListener('wheel',event=>{
    event.preventDefault();
    const delta=event.deltaY*(event.deltaMode===1?16:1);
    const factor=event.ctrlKey ? .009 : .002;
    smoothZoom((zoomFrame?targetZoom:zoom)*Math.exp(-delta*factor),...anchor(event.clientX,event.clientY));
  },{passive:false});
  document.querySelector('#minus').onclick=()=>smoothZoom((zoomFrame?targetZoom:zoom)-.3);
  document.querySelector('#plus').onclick=()=>smoothZoom((zoomFrame?targetZoom:zoom)+.3);
  document.querySelector('#west').onclick=()=>{brake();stopSpin();rotate(-Math.PI/8);};
  document.querySelector('#east').onclick=()=>{brake();stopSpin();rotate(Math.PI/8);};
  document.querySelector('#home').onclick=()=>{
    stopSpin();
    brake();
    yaw=-.13; pitch=.77; zoom=1; panX=panY=0; draw();
  };
  function pinch() {
    const [a,b]=pointers.values();
    return {distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  }
  stage.onpointerdown=e=>{
    if(e.button!==0 || pointers.size>=2) return;
    stopSpin();
    brake();
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    moved=pointers.size===2;
    if(moved) for(const id of pointers.keys()) stage.setPointerCapture(id);
  };
  stage.onpointermove=e=>{
    const previous=pointers.get(e.pointerId);
    if(!previous) return;
    const dx=e.clientX-previous.x,dy=e.clientY-previous.y;
    if(!moved && Math.hypot(dx,dy)<5) return;
    const before=pointers.size===2 ? pinch() : null;
    moved=true;
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(before) {
      const after=pinch();
      magnify(zoom*after.distance/before.distance,...anchor(after.x,after.y));
      queueView();
    } else if(zoom>1.001) {
      panX+=dx*width/canvas.clientWidth;
      panY+=dy*height/canvas.clientHeight;
      queueView();
    } else {
      pitch=Math.min(.98,Math.max(.48,pitch+dy*.004));
      velocity=Math.max(-.045,Math.min(.045,-dx*.004));
      lastMove=performance.now();
      rotate(-dx*.005);
    }
  };
  stage.onpointercancel=e=>pointers.delete(e.pointerId);
  stage.onpointerup=e=>{
    if(!pointers.delete(e.pointerId)) return;
    if(moved && !pointers.size && zoom<=1 && performance.now()-lastMove<70 && !reduced.matches) coast();
    if(moved || e.target!==canvas) return;
    const rect=canvas.getBoundingClientRect();
    const x=(e.clientX-rect.left)*width/rect.width;
    const y=(e.clientY-rect.top)*height/rect.height;
    const hitX=Math.floor((x-centerX)/zoom+width/2);
    const hitY=Math.floor((y-height/2-panY)/zoom+height/2);
    if(hitX<0 || hitY<0 || hitX>=width || hitY>=height) return;
    const distance=depth[hitY*width+hitX];
    if(!Number.isFinite(distance)) return;
    const horizontal=(x-centerX)/scale;
    const along=(y-centerY)/scale*up+distance*forward;
    const worldX=horizontal*cos+along*sin;
    const worldZ=along*cos-horizontal*sin;
    if(Math.abs(worldX)<7 && Math.abs(worldZ-homeZ)<6) return cottage.click();
    const index=sites.findIndex(site=>Math.abs(worldX-site.x)<7.5 && Math.abs(worldZ-site.z)<7);
    if(index>=0) labels[index].click();
  };
  function showNightState(){
    document.body.classList.toggle('night',night);
    nightButton.textContent=night?'☀':'☾';
    nightButton.setAttribute('aria-pressed',String(night));
  }
  showNightState();
  nightButton.onclick=()=>{
    night=!night;
    showNightState();
    remember('night',night);
    savePosition();
    setSkyTrack(night);
    if(canvas.clientWidth) {paintSky(); draw();}
  };
  setInterval(()=>{
    if(document.hidden || !canvas.clientWidth || reduced.matches) return;
    clock=performance.now()/1000;
    paintSky();
    if(animation || queuedView || zoomFrame || pointers.size || performance.now()-lastInput<180) return;
    if(Math.floor(clock*8)%5===0) draw();
    else paintLayers();
  },125);
  new ResizeObserver(resize).observe(canvas);
  resize();
})();
