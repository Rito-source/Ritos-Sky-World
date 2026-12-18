// Perspective room coordinates: x across the room, y above the floor,
// z toward the audience. The camera slides with a drag.
const hall = document.querySelector('#hall');
const stageCanvas = document.querySelector('#room-scene');
const roomContext = stageCanvas.getContext('2d');
const roomThemes = {
  web:['#261832','#702038','#db3756','#ffd47e'],
  frame:['#783768','#e68eaa','#ffbace','#fff3ba'],
  ride:['#273047','#52627a','#ed8834','#ffe466'],
  seat:['#26465b','#53a299','#83dabb','#fff7b7'],
  bubble:['#395385','#6db1da','#86dcff','#fff3cb'],
  welcome:['#883f54','#d4616b','#ffad83','#ffe07b'],
  card:['#443365','#8874be','#c6a4ff','#fff6ca'],
  background:['#325947','#89bf78','#c9dc78','#fff6cf'],
  profile:['#643746','#bc7555','#ffad76','#ffde85']
};
let viewX=0;
let homeTopic=0;
let showing=null;
let selection=[];
let screenRect;
let artwork;
function paintRoom() {
  if(hall.hidden || !stageCanvas.clientWidth) return;
  const id=collection.dataset.room;
  const ctx=roomContext;
  const [shadow,wall,accent,lamp]=roomThemes[id];
  const W=stageCanvas.width=Math.min(1500,Math.round(stageCanvas.clientWidth*1.6));
  const H=stageCanvas.height=Math.round(W*stageCanvas.clientHeight/stageCanvas.clientWidth);
  const cinema=id==='web';
  const ink='#211a35';
  const paper='#fff4da';
  const gold='#ffbd52';
  function point(x,y,z) {
    const depth=36/(36-z);
    return [W*(.5+((x-viewX)*depth+viewX)/40), H*(.39+(6-y)*depth/17)];
  }
  function plane(color,vertices) {
    ctx.beginPath();
    for(const v of vertices) ctx.lineTo(...point(...v));
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
  }
  function panel(x,y,z,w,h,color) {
    const [left,top]=point(x-w/2,y+h,z);
    const [right,bottom]=point(x+w/2,y,z);
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(left),Math.round(top),Math.ceil(right-left),Math.ceil(bottom-top));
  }
  function block(x,y,z,w,h,d,front,top=accent,side=shadow) {
    const a=x-w/2,b=x+w/2,c=z-d/2,f=z+d/2;
    const edge=x>viewX?a:b;
    plane(side,[[edge,y,c],[edge,y+h,c],[edge,y+h,f],[edge,y,f]]);
    const lid=y+h<6?y+h:y;
    plane(top,[[a,lid,c],[b,lid,c],[b,lid,f],[a,lid,f]]);
    panel(x,y,f,w,h,front);
  }
  function floor(x,z,w,d,color,y=0) {
    const a=x-w/2,b=x+w/2;
    plane(color,[[a,y,z],[b,y,z],[b,y,z+d],[a,y,z+d]]);
  }
  function art(left,top,right,bottom) {
    screenRect={left,top,right,bottom};
    if(!artwork?.naturalWidth) return;
    const scale=Math.min((right-left)/artwork.naturalWidth,(bottom-top)/artwork.naturalHeight);
    const iw=artwork.naturalWidth*scale, ih=artwork.naturalHeight*scale;
    ctx.drawImage(artwork,(left+right-iw)/2,(top+bottom-ih)/2,iw,ih);
  }
  const previewHalf=Math.min(W*.128,H*.282);
  // World-space furniture and pixel details move at different depths.
  function interiors() {
    const sides=[-1,1], h=previewHalf;
    const [cx,cy]=point(0,6.25,3);
    const u=h/40;
    function tile(x,y,w,d,c) {
      ctx.fillStyle=c;
      ctx.fillRect(Math.round(cx+x*u),Math.round(cy+y*u),Math.ceil(w*u),Math.ceil(d*u));
    }
    function glyph(x,y,z,rows,palette,s=.25) {
      rows.forEach((row,j)=>{
        for(let i=0;i<row.length;i++) if(palette[row[i]])
          panel(x+(i-(row.length-1)/2)*s,y+(rows.length-j-1)*s,z,s,s,palette[row[i]]);
      });
    }
    function line(x,y,a,b,z,c,s=.15) {
      const n=Math.ceil(Math.max(Math.abs(a-x),Math.abs(b-y))/s);
      for(let j=0;j<=n;j++) panel(x+(a-x)*j/n,y+(b-y)*j/n,z,s*1.25,s*1.25,c);
    }
    function sparkle(x,y,z,s,c=paper) {
      panel(x,y-s*.5,z,s*.25,s,c);
      panel(x,y-s*.13,z,s*.78,s*.26,c);
    }
    function planks(c,d) {
      for(let i=0;i<17;i++){
        floor(0,i*1.2,32,1.21,i%2?c:d);
        for(let x=-14+i%2*3;x<16;x+=6)floor(x,i*1.2,.06,1.2,shadow);
        floor(0,i*1.2,32,.07,shadow);
      }
    }
    function plant(x,z) {
      block(x,0,z,1.75,1.55,1.55,'#bd6467','#ffc790');
      block(x,1.32,z,2.1,.42,1.95,'#f79672','#ffdb96');
      glyph(x,1.7,z+.2,['....gg...','...ggl..g','gg.gdl.gg','glggd.ggl','.glddggl.','...gdg...','....d....'],{g:'#4eb674',l:'#a5df68',d:'#227164'},.39);
    }
    function envelope(x,y,z,s) {
      glyph(x,y,z,['ddddddddddd','dwwwwwwwwwd','drwwwwwwwrd','dwrwwwwwrwd','dwwrrrrrwwd','dwwwrrrwwwd','dwwwwwwwwwd','ddddddddddd'],{d:'#413961',w:paper,r:'#f2636b'},s);
    }
    function postOffice() {
      const navy='#253b63',blue='#4574a2',red='#ed5264';
      planks('#87c2cd','#a9d8d7');
      panel(0,0,0,32,13,'#9bdbeb');
      for(let x=-15;x<16;x+=2)panel(x,0,0,.12,13,'#79bfdb');
      panel(0,0,0,32,3.7,blue);
      panel(0,3.6,0,32,.3,navy);
      panel(0,11.5,0,32,1,paper);
      for(let i=0;i<32;i++)for(let j=0;j<5;j++)
        panel(i-15.7+j*.1,11.5+j*.2,0,.55,.2,i%2?red:blue);
      for(const sign of sides) {
        const x=sign*10.7;
        block(x,4.1,.6,7,6,1,navy,blue);
        for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
          const a=x+i*2.16,b=4.45+j*1.84;
          panel(a,b,1.2,1.94,1.6,j===2?'#172b51':blue);
          if(j===2 || i===-1&&j===0) envelope(a,b+.14,1.25,.14);
          else {panel(a,b+1.15,1.3,1.92,.16,'#82bed5');panel(a,b+.57,1.3,.8,.33,paper);}
        }
        block(x,0,3,7.6,3,3,navy,blue);
        block(x,3,3,8,.38,3.55,'#df915d','#ffda92');
        for(let i=-1;i<=1;i++) panel(x+2.4*i,.3,4.52,2.2,2.4,blue);
      }
      // Pillar box and outgoing parcels.
      block(-10,0,7,3.6,.5,2.8,navy);
      block(-10,.5,7,3,4.65,2.4,'#b73753',red);
      block(-10,5,7,3.5,.45,2.8,red,'#ff9984');
      block(-10,5.45,7,2.6,.36,2.2,'#ff8975');
      panel(-10,.65,8.24,2.6,4.25,red);
      panel(-10,4,8.3,2.17,.47,navy);
      envelope(-10,1.78,8.32,.19);
      for(const [x,y,z,w,d] of [[9,0,6,4,2.65],[9.4,2.65,6,3,2],[11,0,8,2.6,2]]){
        block(x,y,z,w,d,2,'#d58a4c','#ffcc7a','#a95843');
        panel(x,y,z+1.05,.51,d,'#ffd790');
        panel(x-w*.28,y+d*.45,z+1.1,.76,.53,paper);
        panel(x-w*.28,y+d*.56,z+1.14,.54,.1,navy);
      }
      for(const [r,c] of [[49,navy],[47,paper],[44,'#375582']]){
        tile(-r,-r+7,2*r,2*r-14,c);
        tile(4-r,4-r,2*r-8,2*r-8,c);
        tile(8-r,-r,2*r-16,2*r,c);
      }
      for(let i=0;i<6;i++){
        tile(-29,47+i*2,19-i*3,2,navy);
        if(i<4)tile(-27,47+i*2,13-i*3,2,paper);
      }
      for(let j=-1;j<=1;j++)tile(55+j*6,29,4,4,navy);
    }
    function reception() {
      const violet='#351c53',rose='#be214c',brass='#df8944';
      panel(0,0,0,32,13,'#281949');
      floor(0,0,32,22,violet);
      for(let x=-16;x<=16;x+=2)floor(x,0,.05,21,'#683c72');
      for(let i=0;i<12;i++)floor(0,i*1.6,32,.06,'#683c72');
      for(const [w,c] of [[8,brass],[7.6,rose],[6.5,'#e3485b']])floor(0,1,w,20,c);
      for(let i=0;i<3;i++){
        block(0,i*.42,5-i*1.4,13-1.6*i,.42,2.6,'#753254','#e67964');
        panel(0,.32+i*.42,6.31-i*1.4,13-i*1.6,.1,gold);
      }
      for(const s of sides){
        for(let i=0;i<11;i++){
          const x=s*(7.3+i*.83),y=8.2-i*.52;
          panel(x,y,1,.9,13-y,['#941d4d','#cc3151','#f75a62'][i%3]);
          panel(x,y,1,.9,.23,gold);
          panel(x,y-.3,1,.9,.2,brass);
        }
        for(let i=0;i<8;i++)panel(s*(12+i*.55),0,1,.6,6.1-i*.36,i%2?rose:'#881744');
        for(let i=0;i<11;i++) sparkle(s*(4.5+(i*3.21)%6.7),2+(i*1.73)%7.5,1.1,.3+i%3*.24,lamp);
        const x=s*8.6;
        panel(x,8,2,.1,5,gold);
        for(let i=-2;i<=2;i++){
          const h=2.8-Math.abs(i)*.78;
          panel(x+i*.42,7.45-h/2,2,.42,h,i%2?gold:paper);
        }
        panel(x,7.3,2.1,2.5,.24,brass);
        for(let i=0;i<3;i++){
          const z=2+i*4, x=s*(6.8+i*.45);
          if(i)for(let j=0;j<20;j++){
            const t=j/20;
            panel(x-s*.45*(1-t),2.8-.73*Math.sin(t*Math.PI),z-4+4*t,.27,.28,'#ff5068');
          }
          block(x,0,z,1.35,.36,1.22,brass,gold);
          block(x,.34,z,.38,2.65,.4,gold,paper);
          block(x,2.85,z,.95,.85,.91,brass,gold);
          panel(x-.13,3.18,z+.48,.42,.43,paper);
        }
      }
      for(let j=0;j<3;j++){
        const r=35-j*3,c=[brass,lamp,violet][j];
        tile(-r,-40,2*r,85,c);
        tile(4-r,-45+j*2,2*r-8,6,c);
        tile(11-r,-49+j*2,2*r-22,6,c);
      }
      for(const s of sides){
        tile(s*33-4,-39,8,82,brass);
        tile(s*33-2,-39,3,82,gold);
        for(const y of [-41,39])tile(s*33-7,y,14,5,lamp);
        for(let i=0;i<7;i++)tile(s*33-1,-32+i*11,2,2,paper);
      }
      tile(-3,-50,6,10,gold);tile(-5,-47,10,4,gold);tile(-2,-47,4,4,paper);
    }
    function studio(){
      const plum='#533e77',mint='#88efdf',pink='#ff97ab';
      panel(0,0,0,32,13,'#ac8acf');
      for(let x=-16;x<16;x+=1.5)panel(x,0,0,.72,13,'#bf9fdb');
      panel(0,0,0,32,3,plum);
      panel(0,3,0,32,.28,pink);
      for(let j=0;j<9;j++)for(let i=-8;i<8;i++)floor(2*i,2*j,2.02,2.02,(i+j)%2?'#8468ae':'#69538e');
      for(const s of sides){
        line(s*5,11.9,s*10,10.5,.55,plum);
        line(s*10,10.5,s*16,11.9,.55,plum);
        for(let j=0;j<3;j++){
          const x=s*(7+j*3),y=8.12+Math.abs(j-1)*.79;
          panel(x,y,.8,2.34,2.62,paper);
          panel(x,y+.51,.9,1.96,1.91,[pink,'#66abd9',mint][j]);
          panel(x,y+2.3,1,.31,.67,gold);
          if((j+s+1)%3===0)sparkle(x,y+1.44,1.1,1.3);
          else glyph(x,y+.83,1.1,['.ww.ww.','wwwwwww','wwwwwww','.wwwww.','..www..','...w...'],{w:paper},.21);
        }
        const x=s*9.25;
        for(const dx of [-1.7,0,1.7])line(x,3.8,x+dx,0,5,ink,.25);
        block(x,3.55,5,1.2,.54,1,plum,mint);
      }
      // Instant camera with a stepped lens, flash and shutter.
      block(-9.25,4,5,5,3.25,1.9,ink,plum);
      block(-9.25,6.94,5.1,2.4,1.13,1.28,ink,plum);
      panel(-9.25,7.2,5.8,1.91,.65,paper);
      block(-11,7.15,5,.87,.48,1,pink,paper);
      panel(-9.25,4.28,6,4.57,2.68,paper);
      panel(-9.25,4.81,6,4.57,1.22,pink);
      panel(-10.92,6.18,6,.64,.5,plum);
      glyph(-9.25,4.07,6.22,['..dddddd..','.dmmmmmmD.','dmddddddmd','dmdwwbbdmd','dmdwbbbdmd','dmdbbbbdmd','dmdbbmbdmd','dmddddddmd','.dmmmmmmD.','..dddddd..'],{d:ink,D:ink,m:mint,b:plum,w:paper},.3);
      for(let i=-5;i<=5;i++){
        const ht=5.1-Math.max(0,Math.abs(i)-2)*.72;
        panel(9.25+i*.52,6.1-ht/2,5.6,.53,ht,ink);
        if(Math.abs(i)<5)panel(9.25+i*.52,6.4-ht/2,5.7,.6,ht-.6,i%2?'#ffe5b8':paper);
      }
      tile(-40,-43,84,98,plum);
      tile(-42,-45,84,97,paper);
      tile(-38,-42,76,84,'#3e335c');
      tile(-8,-49,16,7,'#f9b266');
      for(let i=-1;i<2;i++)tile(i*6-1,46,3,3,i===0?pink:mint);
    }
    function atelier(){
      const oak='#945435',honey='#ffbf69',bark='#583949';
      planks('#be7860','#d68f65');
      panel(0,0,0,32,13,'#82d9fa');
      panel(0,2,0,32,6,'#b5f0f4');
      for(let i=0;i<5;i++){
        const x=i*7-14,y=8.4+i%2*2;
        panel(x,y,0,4,.55,paper);panel(x-.3,y+.5,0,2.1,.62,paper);
      }
      for(let i=-32;i<32;i++){
        const t=5.6+Math.sin(i*.32)*1.25;
        panel(i*.5,0,0,.52,t,'#559ea1');
        panel(i*.5,0,.03,.52,3.9+Math.sin(i*.37+1.8),'#4eaf78');
        panel(i*.5,0,.04,.52,2.65+.6*Math.sin(i*.72),'#b2da66');
      }
      for(let i=-2;i<=2;i++){
        block(i*6.3,0,.8,.56,13,.7,oak,honey,bark);
        panel(i*6.3-.1,0,1.17,.14,13,honey);
      }
      panel(0,8,.95,32,.29,oak);
      block(0,2,1,32,.46,1.65,oak,honey);
      panel(0,0,1,32,2.08,'#588063');
      plant(-11.6,5);plant(-9.1,3.2);
      for(const x of [7.7,12])block(x,0,5,.6,3,1,oak,honey,bark);
      block(9.8,3,5,6,.53,3,oak,honey,bark);
      for(let i=0;i<4;i++) {
        const x=8.8+i*.87;
        line(10,4.1,x,6.35+i%2*.66,5,bark,.16);
        panel(x,6.35+i%2*.66,5,.38,.74,[gold,'#ff6e75','#56d9b3','#776abb'][i]);
      }
      block(10,3.5,5.5,1.9,1.45,1.5,'#468f93','#93f2c4',bark);
      for(let i=0;i<3;i++)block(8.1,3.54+i*.23,5.8,1.56,.22,1.43,[paper,'#fa7664',honey][i]);
      for(const s of sides){
        line(s*1.6,9.4,s*4.8,0,4.6,bark,.7);
        line(s*1.6,9.4,s*4.8,0,4.7,oak,.48);
      }
      tile(-5,-51,10,111,oak);
      tile(-30,-45,60,90,bark);tile(-29,-44,58,89,paper);
      tile(-26,-41,52,82,'#d4c7a2');
      tile(-10,-47,20,5,oak);tile(-9,-47,18,2,honey);
      tile(-35,43,70,7,bark);tile(-35,43,70,4,honey);
      for(let i=0;i<5;i++)tile(12+i*4,44,4,3,['#ff6b63',gold,'#80d56c','#58cada','#9c78ce'][i]);
    }
    function workroom(){
      const cocoa='#643645', peach='#ffb389',cyan='#86e4df';
      planks('#c57959','#e39665');
      panel(0,0,0,32,13,'#f5ae86');
      for(let i=-16;i<16;i+=1.5) panel(i,0,0,.38,13,'#f9c393');
      panel(0,0,0,32,3.2,'#be6553');
      panel(0,3.2,0,32,.32,cocoa);
      floor(0,1,16,10,cocoa);floor(0,1.4,15.4,9.2,'#dc5167');floor(0,2,14.4,8,'#f38871');
      // Sunset window, bookcase and drafting desk.
      panel(-9.6,4,.5,9,7.5,cocoa);
      for(let j=0;j<4;j++)panel(-9.6,4.4+j*1.68,.6,8.2,1.7,['#ffd78a','#ff9285','#cd83ab','#8577bb'][j]);
      glyph(-11.45,5,.72,['..yyy..','.yyyyy.','yyyyyyy','yyyyyyy','yyyyyyy','.yyyyy.','..yyy..'],{y:paper},.42);
      for(let i=0;i<10;i++)panel(-13.26+i*.81,4.4,.77,.83,1.1+.65*Math.sin(i*5),'#80517b');
      panel(-9.6,4,.8,.3,7.4,cocoa);panel(-9.6,7.5,.85,8.6,.3,cocoa);
      block(-9.6,3.8,1,9.7,.54,1.4,cocoa,peach);
      plant(-10,6);
      block(10.4,0,1.3,6.4,10,2.2,cocoa,peach);
      for(let j=0;j<3;j++){
        panel(10.4,.5+j*3.1,2.45,5.7,2.72,'#472840');
        for(let i=0;i<7;i++){
          const x=8.05+i*.77,y=.52+j*3.1;
          panel(x,y,2.51,.68,1.3+(i*7+j*3)%5*.28,[cyan,'#fa7883',gold,'#a788d7',paper][(i+j)%5]);
          panel(x,y+.36,2.6,.64,.13,cocoa);
        }
      }
      for(const x of [-5,5])block(x,0,4,1.14,3.15,2.15,cocoa);
      block(0,3,4,13,.65,4,cocoa,peach);
      block(0,3.65,4,4,.4,1.5,ink,paper);
      block(0,4,4,1.2,.95,.86,shadow);
      block(0,4.7,4,8.8,6.15,1,ink,paper);
      panel(0,5,4.55,8.26,5.6,paper);
      panel(0,5.62,4.6,7.72,4.52,'#342951');
      panel(0,9.59,4.68,7.72,.54,'#8173b2');
      for(let i=0;i<3;i++)panel(-3.42+i*.5,9.72,4.75,.26,.25,['#ff7d86',gold,cyan][i]);
      const icons=[
        ['ppp.ppppp','ppp......','ppp.mmmmm','.........','yyyyyyyyy','yyyyyyyyy','.........','..mmmmm..'],
        ['..mmmmm..','.m..p..m.','m..ppp..m','m.ppppp.m','m..ppp..m','m...p...m','.m.....m.','..mmmmm..'],
        ['....y....','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.y.....y.']
      ];
      glyph(0,6.12,4.75,icons[homeTopic],{m:cyan,y:gold,p:'#ff90a2'},.37);
      floor(0,5.23,4.4,.75,paper,3.72);
      block(-5,3.65,4.35,1,1.15,1,cyan,paper);
      for(let i=0;i<3;i++)block(5,3.65+.3*i,4.7,1.9,.27,1.1,[gold,paper,'#e26684'][i]);
      const [px,py]=point(-3.2,0,8);
      const height=Math.round(Math.min(H*.28,W*.14));
      const width=Math.round(height*31/33);
      floor(-3.2,7.45,3.4,1.15,'#9f4259');
      ctx.save();
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(townPet[2],Math.round(px-width/2),Math.round(py-height),width,height);
      ctx.restore();
    }
    if(id==='profile') return workroom();
    const scenes={bubble:postOffice,welcome:reception,card:studio,background:atelier};
    scenes[id]();
    const halfWidth=h*({bubble:1,welcome:.67,card:.94,background:.65}[id]);
    art(cx-halfWidth,cy-h,cx+halfWidth,cy+h);
  }
  function showcase() {
    const garage=id==='ride';
    const vanity=id==='frame';
    const trim=garage?'#f6a753':vanity?'#ffcd8b':'#a9eddb';
    const wood=garage?'#33415a':vanity?'#a85370':'#365374';
    const deep=garage?'#101c31':vanity?'#542948':'#172845';
    const soft=garage?'#718aa4':vanity?'#ffd5cd':'#82c5bf';
    const [cx,cy]=point(0,6.35,3);
    const half=previewHalf;
    const unit=half/40;
    function tile(x,y,w,h,color) {
      ctx.fillStyle=color;
      ctx.fillRect(Math.round(cx+x*unit),Math.round(cy+y*unit),Math.ceil(w*unit),Math.ceil(h*unit));
    }
    function stepped(radius,top,bottom,cut,color) {
      tile(-radius,top+cut,radius*2,bottom-top-cut,color);
      for(let j=0;j<cut;j+=2) {
        const indent=Math.round(cut-Math.sqrt(cut*cut-(cut-j-1)**2));
        tile(-radius+indent,top+j,2*(radius-indent),2,color);
      }
    }
    function glow(x,y,r,color) {
      const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
      gradient.addColorStop(0,color);
      gradient.addColorStop(1,'transparent');
      ctx.fillStyle=gradient;
      ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    function star(x,y,z,size) {
      panel(x,y-size/2,z,size*.25,size,paper);
      panel(x,y-size*.13,z,size*.76,size*.26,paper);
    }
    // Recessed wall panels and the floor recede independently when panning.
    panel(0,0,0,32,13,wood);
    panel(0,2,0,32,10,wall);
    panel(0,2.1,0,32,.16,trim);
    panel(0,11.7,0,32,.22,trim);
    for(let row=0;row<10;row++) {
      floor(0,row*2,32,2.03,row%2?wood:shadow);
      floor(0,row*2,32,.08,deep);
    }
    floor(0,2,14,12,trim);
    floor(0,2.3,13.5,11.4,deep);
    floor(0,2.6,12.9,10.8,garage?wood:wall);
    for(const side of [-1,1]) {
      const x=side*10.8;
      if(garage) {
        block(x,3.4,.5,6,6.3,.8,deep);
        for(let i=0;i<5;i++) panel(x,4+i,1,5.5,.76,'#304361');
        for(let i=-1;i<=1;i++) {
          panel(x+i*1.6,6.3,1.2,.2,1.7,soft);
          panel(x+i*1.6,7.9,1.2,.65,.35,trim);
        }
        block(x,0,4,5,3,2,wood,soft);
        for(let i=0;i<3;i++) {
          panel(x,.25+i*.85,5.1,4.6,.72,deep);
          panel(x,.69+i*.85,5.2,1.6,.12,soft);
        }
        block(x,3,4,2.4,.95,1.5,accent,trim);
        panel(x,3.5,5,.44,.34,paper);
        for(let z=8;z<17;z+=2) floor(side*5.5,z,.25,1.1,trim);
      } else {
        // Arched windows with a different skyline in each room.
        for(let j=0;j<3;j++) {
          const width=5.8-j*.52;
          const base=3.1+j*.24;
          const color=[deep,trim,vanity?'#9361aa':'#273a75'][j];
          panel(x,base,.4,width,5.7-j*.22,color);
          for(let k=0;k<6;k++) panel(x,8.7+k*.34,.4,width-k*k*.13,.36,color);
        }
        const sky=vanity?'#9361aa':'#273a75';
        panel(x,3.6,.5,4.72,1.6,vanity?'#f6a3b4':'#4867a0');
        panel(x,5.2,.5,4.72,1.2,vanity?'#d68fc4':'#374f91');
        for(let j=0;j<4;j++) star(x-1.6+j,6.9+(j*7%4)*.68,.6,.37);
        const moon=x+side*.85;
        panel(moon,7.6,.65,1,1.45,lamp);
        panel(moon,7.85,.65,1.45,.95,lamp);
        if(!vanity) panel(moon+.36,8.12,.65,1.1,1.18,sky);
        for(let i=-2;i<=2;i++) panel(x+i*.92,3.57,.7,.96,.6+Math.cos(i*3)*.36,shadow);
        panel(x,3.5,.75,.14,7,trim);
        panel(x,6.48,.75,4.8,.13,trim);
        block(x,3,.9,6.1,.38,1.4,deep,soft);
        // Drawer cabinet, glass perfume bottles or books and a reading lamp.
        block(x,0,4,5.2,2.6,2.3,wood,soft);
        block(x,2.6,4,5.6,.28,2.7,trim,paper);
        for(let j=0;j<2;j++) {
          panel(x,.35+1.1*j,5.2,4.6,.86,wall);
          panel(x,.69+1.1*j,5.3,.6,.2,trim);
        }
        if(vanity) {
          for(let i=-1;i<=1;i++) {
            const bottle=x+i*1.2;
            const h=i===0?1.45:.95;
            block(bottle,2.9,4,.82,h,.78,[accent,'#a8dfdf','#cc98f1'][i+1],paper);
            panel(bottle,3.14,4.5,.43,.49,paper);
            block(bottle,2.9+h,4,.39,.37,.45,trim,paper);
          }
        } else {
          for(let i=0;i<3;i++) block(x-side,2.92+i*.26,4,1.5-i*.13,.24,1,[trim,accent,paper][i]);
          const lampX=x+side*.9;
          block(lampX,2.9,4,.21,1.9,.32,trim);
          for(let j=0;j<4;j++) panel(lampX,4.3+j*.3,4,1.9-j*.22,.32,lamp);
          const [lx,ly]=point(lampX,4.7,4);
          glow(lx,ly,H*.15,'#ffe5a36b');
        }
      }
    }
    if(garage) {
      block(0,0,.2,14.5,12,1,deep);
      for(let j=0;j<12;j++) panel(0,.6+j*.92,.8,13.8,.81,'#1c2d47');
      for(let x=-6;x<=6;x++) panel(x,11,.9,1,.54,x%2?trim:ink);
      for(const x of [-6,6]) {
        block(x,0,4,.8,10,1,accent,gold);
        panel(x,2.3,4.52,.35,6.8,lamp);
      }
      block(0,0,5,10.4,.85,6,deep,soft);
      panel(0,.4,8.1,9.7,.11,'#89eafa');
      panel(0,.85,1,10,9.98,deep);
      glow(cx,cy,half*1.28,'#386eb55c');
      tile(-43,41,86,2,'#77d6ee');
    } else {
      // Keep square seat art clear of the arch without scaling the artwork.
      const radius=vanity?49:56;
      const top=vanity?-49:-51;
      const curve=vanity?39:23;
      const sill=vanity?41:46;
      stepped(radius,top,sill+3,curve,deep);
      stepped(radius-2,top+2,sill+2,curve-2,trim);
      stepped(radius-4,top+4,sill+1,curve-4,wood);
      stepped(radius-6,top+6,sill+1,curve-6,vanity?'#362041':'#152742');
      glow(cx,cy,half,vanity?'#ce73b34d':'#498eb55e');
      for(const side of [-1,1]) {
        for(let y=top+curve+3;y<sill-2;y+=8) tile(side*(radius-3)-1,y,2,2,paper);
        for(let j=0;j<4;j++) {
          const angle=.3+j*.32;
          tile(side*(radius-curve+(curve-3)*Math.cos(angle))-1,top+curve-1-(curve-3)*Math.sin(angle),2,2,paper);
        }
      }
      function ledge(r,y,h,color) {
        tile(-r,sill+y,2*r,h,color);
      }
      ledge(radius+5,1,4,deep);
      ledge(radius+4,0,3,soft);
      ledge(radius+1,3,2,trim);
      ledge(radius-2,5,8,wood);
      for(const x of [-23,23]) tile(x-3,sill+8,6,2,trim);
    }
    art(cx-half,cy-half,cx+half,cy+half);
  }
  screenRect=null;
  ctx.fillStyle=shadow;
  ctx.fillRect(0,0,W,H);
  panel(0,0,0,32,13,wall);
  for(let i=-16;i<16;i+=2) panel(i,0,0,.16,13,'#25143822');
  for(let row=0;row<10;row++) {
    for(let col=-8;col<8;col++) floor(col*2+1,row*2,2.04,2.05,(row+col)%2?shadow:wall);
  }
  for(const side of [-1,1]) {
    const x=side*16;
    plane(shadow,[[x,0,0],[x,14,0],[x,14,28],[x,0,28]]);
    for(let z=0;z<22;z+=3) {
      plane(wall,[[x,1,z],[x,11,z],[x,11,z+2.65],[x,1,z+2.65]]);
      if(z%6===0) {
        block(side*15.6,5,z+1,.8,2,.7,ink);
        block(side*15.45,5.4,z+1.4,.75,1.3,.45,lamp,paper,gold);
      }
    }
  }
  if(cinema) {
    floor(0,0,32,22,'#311832');
    floor(0,1,4.4,20,'#e49148');
    floor(0,1,4,20,'#a12643');
    block(0,0,1,31,1.25,2.5,'#44172b','#ac3453');
    panel(0,2.6,0,26.6,8.75,ink);
    panel(0,2.84,0,26.1,8.27,gold);
    panel(0,3,0,25.8,7.95,'#0e0f22');
    art(...point(-12.75,10.8,0),...point(12.75,3.15,0));
    for(const side of [-1,1]) {
      for(let i=0;i<6;i++) {
        const x=side*(13.3+i*.51);
        block(x,1.1,1.25,.55,12,.6,i%2?'#7e183c':'#d93b54','#ff7287','#5d1636');
        panel(x,4.3,1.6,.58,.32,gold);
      }
    }
    block(0,11.5,.8,32,2.7,1,'#911d44','#521936');
    for(let x=-15;x<=15;x+=1.5) {
      panel(x,11.7,1.35,.94,1.5,'#b62749');
      panel(x,11.86,1.38,.32,.3,lamp);
    }
    for(let i=0;i<3;i++) {
      const z=5+i*5.65;
      for(const side of [-1,1]) {
        for(let j=5;j>=0;j--) {
          const x=side*(3.6+2.82*j);
          block(x,.25,z,2.65,1.1,1.75,'#631831','#b62b49');
          block(x,.5,z+.74,2.48,1.96,.6,'#631233','#f2606b','#400e28');
          panel(x,.85,z+1.05,2.16,1.67,'#ac2043');
          panel(x,2.46,z+1.07,1.81,.15,'#f36873');
          panel(x,1.95,z+1.08,.44,.16,'#ffbe6d');
          block(x-side*1.26,.44,z,.24,1.02,2.3,ink,'#ee9257');
        }
        block(side*2,.02,z+1,.25,.12,.58,gold,lamp);
      }
    }
  } else if(id==="frame" || id==="seat" || id==="ride") {
    showcase();
  } else {
    interiors();
  }
}
function switchFeature(work) {
  const changingFilm=showing && showing!==work && work?.district==='web';
  showing=work;
  const info=document.querySelector('#feature');
  info.hidden=!work;
  artwork=null;
  if(work) {
    const img=new Image();
    artwork=img;
    img.onload=()=>{
      if(img!==artwork) return;
      paintRoom();
      if(changingFilm && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        stageCanvas.animate([{filter:'brightness(.58)'},{filter:'brightness(1.1)'},{filter:'none'}],{duration:230});
      }
    };
    img.src=work.cover;
    document.querySelector('#film-title').textContent=work.title;
    document.querySelector('#film-copy').textContent=work.description || [work.group,work.format].filter(Boolean).join(' · ');
    document.querySelector('#film-number').textContent=(selection.indexOf(work)+1)+' / '+selection.length;
    const link=document.querySelector('#film-link');
    link.hidden=!work.url;
    if(work.url) link.href=work.url;
    else link.removeAttribute('href');
    for(const [i,button] of [...worksGrid.children].entries()) {
      button.setAttribute('aria-pressed',String(selection[i]===work));
    }
    const selected=worksGrid.querySelector('[aria-pressed=true]');
    if(selected) worksGrid.scrollLeft=selected.offsetLeft-(worksGrid.clientWidth-selected.offsetWidth)/2;
    stageCanvas.tabIndex=0;
    stageCanvas.setAttribute('role','button');
    stageCanvas.ariaLabel=tr('打开作品','Open work')+' · '+work.title;
  } else {
    stageCanvas.tabIndex=-1;
    stageCanvas.removeAttribute('role');
    stageCanvas.ariaLabel=document.querySelector('#collection-label').textContent;
  }
  paintRoom();
}
function stepFeature(n) {
  const index=selection.indexOf(showing);
  switchFeature(selection[(index+n+selection.length)%selection.length]);
}
document.querySelector('#prev-film').onclick=()=>stepFeature(-1);
document.querySelector('#next-film').onclick=()=>stepFeature(1);
document.querySelector('#film-detail').onclick=()=>openWork(showing);
stageCanvas.onkeydown=e=>{
  if(!showing) return;
  if(e.key==='Enter' || e.key===' ') {
    e.preventDefault();
    openWork(showing);
  }
  if(e.key==='ArrowLeft') stepFeature(-1);
  if(e.key==='ArrowRight') stepFeature(1);
};
function isOverArtwork(event) {
  if(!showing || !screenRect) return false;
  const bounds=stageCanvas.getBoundingClientRect();
  const x=(event.clientX-bounds.left)*stageCanvas.width/bounds.width;
  const y=(event.clientY-bounds.top)*stageCanvas.height/bounds.height;
  return x>=screenRect.left && x<=screenRect.right && y>=screenRect.top && y<=screenRect.bottom;
}

let drag;
let artworkTap=false;
stageCanvas.onpointerdown=event=>{
  if(!event.isPrimary || event.button!==0) return;
  artworkTap=false;
  stageCanvas.setPointerCapture(event.pointerId);
  drag={
    id:event.pointerId, x:event.clientX, y:event.clientY, origin:viewX,
    onArtwork:isOverArtwork(event), moved:false
  };
};
stageCanvas.onpointermove=event=>{
  if(!drag) {
    stageCanvas.classList.toggle('over-art',isOverArtwork(event));
    return;
  }
  if(event.pointerId!==drag.id) return;
  const dx=event.clientX-drag.x;
  if(!drag.moved && Math.hypot(dx,event.clientY-drag.y)<5) return;
  drag.moved=true;
  viewX=Math.max(-6,Math.min(6,drag.origin+dx*22/stageCanvas.clientWidth));
  paintRoom();
};
stageCanvas.onlostpointercapture=event=>{
  if(event.pointerId===drag?.id) drag=null;
};
stageCanvas.onpointerup=event=>{
  if(event.pointerId!==drag?.id) return;
  artworkTap=!drag.moved && drag.onArtwork && isOverArtwork(event);
  drag=null;
};
stageCanvas.onclick=event=>{
  const open=artworkTap || event.detail===0;
  artworkTap=false;
  if(open && showing) openWork(showing);
};
new ResizeObserver(paintRoom).observe(stageCanvas);
