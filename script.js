const canvas=document.getElementById('art'),c=canvas.getContext('2d');
const CHARS='xoxocx@OX8&0o';
let W,H,R,cell,points=[],start=performance.now();
const hash=(x,y)=>Math.abs(Math.sin(x*127.1+y*311.7)*43758.5)%1;

// Builds the bouquet in units where the picture spans about -1..1
function build(){
  const map=new Map(),s=cell/R*.8;
  function dot(x,y,h,l,order,sway,ch){
    const gx=Math.round(x*R/cell),gy=Math.round(y*R/cell),n=hash(gx,gy);
    map.set(gx+','+gy,{x:gx*cell,y:gy*cell,h,l:l+n*10,order,sway,ch:ch||CHARS[n*CHARS.length|0]});
  }
  // filled leaf or petal from a base point, pointing at angle a (0 = up)
  function blade(x,y,a,len,wid,h,l,order,sway){
    for(let u=0;u<=1;u+=s/len){
      const half=wid*Math.sin(Math.PI*(u*.92+.04));
      for(let w=-half;w<=half;w+=s)
        dot(x+Math.sin(a)*len*u+Math.cos(a)*w,y-Math.cos(a)*len*u+Math.sin(a)*w,h,l+u*14+(Math.abs(w)>half-s?14:0),order+u*.6,sway);
    }
  }
  function stem(x,y){
    for(let u=0;u<=1;u+=s){
      dot(x*u*u+x*.15*u*(1-u),.55+(y-.55)*u,110,30,u*1.2,u*u,'|');
    }
  }
  function rose(x,y,r,h){
    stem(x,y);
    for(let dy=-r;dy<=r;dy+=s)for(let dx=-r;dx<=r;dx+=s){
      const d=Math.hypot(dx,dy)/r;if(d>1)continue;
      const ring=(d*3.2+Math.atan2(dy,dx)/(2*Math.PI))%1;
      dot(x+dx,y+dy,h,ring<.3?72:36+d*10,1.4+d,1);
    }
  }
  function tulip(x,y,size,h){
    stem(x,y+size*.4);
    [[-.45,34],[.45,38],[0,52]].forEach(([a,l],i)=>blade(x+a*size*.25,y+size*.5,a,size,size*.27,h,l,1.5+i*.3,1));
  }
  function daisy(x,y,r){
    stem(x,y);
    for(let i=0;i<11;i++)blade(x,y,i*Math.PI*2/11,r,r*.17,40,76,1.8,1);
    for(let dy=-r*.3;dy<=r*.3;dy+=s)for(let dx=-r*.3;dx<=r*.3;dx+=s)
      if(Math.hypot(dx,dy)<r*.3)dot(x+dx,y+dy,45,52,2.6,1,'@');
  }
  function lavender(x,y){
    stem(x,y);
    for(let i=0;i<34;i++)dot(x+(hash(i,x)-.5)*.09,y-.22+i*.009,268,62,2+(34-i)/40,1,'8');
  }
  // greenery
  [-1.15,-.85,-.5,.5,.85,1.15].forEach(a=>blade(0,.45,a,.85,.09,115,20,.4,.4));
  lavender(-.66,-.42);lavender(.68,-.4);lavender(.05,-.78);
  tulip(-.36,-.82,.33,330);tulip(.4,-.8,.33,20);tulip(-.76,-.18,.29,285);tulip(.77,-.14,.29,340);
  daisy(-.55,-.52,.2);daisy(.57,-.5,.2);daisy(0,-.62,.17);
  rose(-.24,-.34,.24,350);rose(.27,-.36,.24,338);rose(0,-.07,.27,355);
  daisy(-.47,-.02,.17);rose(.49,-.01,.19,15);
  // baby's breath
  for(let i=0;i<90;i++){
    const a=hash(i,3)*Math.PI*2,d=.55+hash(i,4)*.36;
    dot(Math.cos(a)*d,-.35+Math.sin(a)*d*.72,0,85,2.4+hash(i,5),1,'*');
  }
  // wrapping paper and ribbon
  for(let y=.12;y<=1.02;y+=s){
    const half=y<.68?.62-(y-.12)*.93:.1+(y-.68)*.7;
    for(let x=-half;x<=half;x+=s){
      if(y<.12+Math.abs(x)*-.5+.3)continue; // V-shaped opening
      dot(x,y,335,Math.abs(x)>half-s*2?72:44+(x>0?8:0),(1.05-y),0);
    }
  }
  for(let y=.63;y<=.72;y+=s)for(let x=-.17;x<=.17;x+=s)dot(x,y,45,62,1.3,0,'=');
  [-2.3,2.3,-1.4,1.4].forEach(a=>blade(0,.68,a,.3,.055,45,55,1.4,0));
  points=[...map.values()];
}

function resize(){
  const d=Math.min(devicePixelRatio||1,2);
  W=canvas.clientWidth;H=canvas.clientHeight;
  canvas.width=W*d;canvas.height=H*d;c.setTransform(d,0,0,d,0,0);
  R=Math.max(40,Math.min(W/2.1,H/2.35));cell=Math.max(3.5,R/58);
  build();
}
new ResizeObserver(resize).observe(canvas);

const card=document.getElementById('card');
function frame(now){
  const t=(now-start)/1000,level=music.level();
  c.clearRect(0,0,W,H);
  c.textAlign='center';c.textBaseline='middle';
  c.font=`bold ${cell*1.35}px Consolas,monospace`;
  // snow
  c.fillStyle='rgba(255,255,255,.35)';
  for(let i=0;i<60;i++)
    c.fillText(i%4?'.':'*',hash(i,1)*W+Math.sin(t+i)*8,(hash(i,2)*H+t*(12+hash(i,3)*20))%H);
  const sway=Math.sin(t*.9)*cell*.8;
  for(const p of points){
    if(p.order>t*.8)continue;
    c.fillStyle=`hsl(${p.h},85%,${Math.min(92,p.l+level*18+Math.sin(t*2+p.x*.05+p.y*.05)*5)}%)`;
    c.fillText(p.ch,W/2+p.x+sway*p.sway,H/2+p.y);
  }
  if(t>3.5)card.classList.add('show');
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const $=id=>document.getElementById(id);
const label=()=>$('play').textContent=music.isOn()?'Pause music':'Play music';
$('play').onclick=async()=>{await(music.isOn()?music.pause():music.play());label()};
$('replay').onclick=()=>{start=performance.now();card.classList.remove('show')};
$('toggle').onclick=()=>{card.hidden=!card.hidden;$('toggle').textContent=card.hidden?'Show message':'Hide message'};
$('vol').oninput=e=>music.volume(+e.target.value);
$('file').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{await music.load(f);label()}catch(err){$('play').textContent='Could not read that file. Try an MP3'}
};

// ---- Your own song ----
// Put your MP3 in this folder, name it song.mp3, and set the verse times in seconds.
const VERSE_START=0, VERSE_END=9999; // e.g. 25 and 55 to loop only that part
const mine=new Audio('song.mp3');
let haveSong=false;
mine.onloadedmetadata=async()=>{
  haveSong=true;mine.currentTime=VERSE_START;mine.volume=+$('vol').value;
  if(music.isOn()){await music.pause();label()}
};
mine.ontimeupdate=()=>{if(mine.currentTime>=VERSE_END)mine.currentTime=VERSE_START};
mine.onended=()=>{mine.currentTime=VERSE_START;mine.play()};
$('play').onclick=async()=>{
  if(!haveSong){await(music.isOn()?music.pause():music.play());return label()}
  if(mine.paused)await mine.play();else mine.pause();
  $('play').textContent=mine.paused?'Play music':'Pause music';
};
$('vol').oninput=e=>{mine.volume=+e.target.value;music.volume(+e.target.value)};
$('file').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  mine.pause();mine.src=URL.createObjectURL(f);$('play').textContent='Play music';
};
