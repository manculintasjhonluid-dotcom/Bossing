// Original ambient music, generated in the browser
const music=(()=>{
  let ctx,out,an,data,echo,timer,next,beat=0,song=null,src=null,on=false,vol=.6;
  const chords=[[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,62]];
  const scale=[72,74,76,79,81,84];
  function init(){
    if(ctx)return;
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    out=ctx.createGain();out.gain.value=vol;
    an=ctx.createAnalyser();an.fftSize=256;data=new Uint8Array(an.fftSize);
    out.connect(an);an.connect(ctx.destination);
    echo=ctx.createDelay();echo.delayTime.value=.45;
    const fb=ctx.createGain();fb.gain.value=.4;
    echo.connect(fb);fb.connect(echo);echo.connect(out);
  }
  function note(m,when,dur,peak,attack,type){
    const o=ctx.createOscillator(),v=ctx.createGain();
    o.type=type;o.frequency.value=440*Math.pow(2,(m-69)/12);
    v.gain.setValueAtTime(0,when);
    v.gain.linearRampToValueAtTime(peak,when+attack);
    v.gain.exponentialRampToValueAtTime(.001,when+dur);
    o.connect(v);v.connect(out);if(dur<3)v.connect(echo);
    o.start(when);o.stop(when+dur);
  }
  function schedule(){
    while(next<ctx.currentTime+.5){
      const c=chords[Math.floor(beat/8)%4];
      if(beat%8===0)c.forEach(m=>note(m,next,5.5,.07,1.5,'triangle'));
      if(Math.random()<.6)note(scale[Math.random()*scale.length|0],next,1.8,.09,.02,'sine');
      next+=.6;beat++;
    }
  }
  function stop(){clearInterval(timer);if(src){src.stop();src=null}on=false}
  async function play(){
    init();await ctx.resume();stop();
    if(song){src=ctx.createBufferSource();src.buffer=song;src.loop=true;src.connect(out);src.start()}
    else{next=ctx.currentTime+.05;schedule();timer=setInterval(schedule,200)}
    on=true;
  }
  return {
    play,
    async pause(){stop();await ctx.suspend()},
    async load(f){init();song=await ctx.decodeAudioData(await f.arrayBuffer());await play()},
    volume(v){vol=v;if(out)out.gain.value=v},
    isOn:()=>on,
    level(){
      if(!on)return 0;
      an.getByteTimeDomainData(data);
      let s=0;for(const d of data)s+=((d-128)/128)**2;
      return Math.min(1,Math.sqrt(s/data.length)*3);
    }
  };
})();

