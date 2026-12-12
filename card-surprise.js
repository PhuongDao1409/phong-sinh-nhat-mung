'use strict';
const hedgehog=$('catch-hedgehog'),chase=$('chase');
const chaseLines=[
  'Chạm vào nhím để có quà nè',
  'Nhím ở đây cơ mà',
  'Đuổi đi nè',
  'Đố em bắt được anh',
  'Ựa, không chạy được rồi'
];
let catches=0,moving=false,moveTimer=0,spot={x:.5,y:.48};
function positionHedgehog(){
  const w=chase.clientWidth,h=chase.clientHeight;
  const bw=hedgehog.offsetWidth,bh=hedgehog.offsetHeight;
  const x=Math.max(12,Math.min(w-bw-12,w*spot.x-bw/2));
  const y=Math.max(16,Math.min(h-bh-16,h*spot.y-bh/2));
  hedgehog.style.transform='translate3d('+x+'px,'+y+'px,0)';
}
$('gift').onclick=()=>{
  clearTimeout(moveTimer);
  catches=0;moving=false;spot={x:.5,y:.48};
  hedgehog.disabled=false;
  hedgehog.classList.remove('is-running','is-caught');
  $('hedgehog-says').textContent=chaseLines[0];
  scene('chase','catch-hedgehog');
  positionHedgehog();
};
hedgehog.onclick=()=>{
  if(moving)return;
  if(++catches===5){
    hedgehog.disabled=true;
    const r=hedgehog.querySelector('img').getBoundingClientRect();
    const origin={x:r.left+r.width/2,y:r.top+r.height/2};
    beginMusic();
    scene('album','space');
    const area=space.getBoundingClientRect();
    burstOrigin={x:origin.x-area.left,y:origin.y-area.top};
    $('album').classList.add('is-opening');
    cancelAnimationFrame(frame);
    start=performance.now();
    render(start);
    setTimeout(()=>{$('album').classList.remove('is-opening')},1900);
    return;
  }
  $('hedgehog-says').textContent=chaseLines[catches];
  const places=[{x:.8,y:.28},{x:.2,y:.72},{x:.78,y:.73},{x:.5,y:.5}];
  const next=places[catches-1];
  spot={x:next.x+(Math.random()-.5)*.08,y:next.y+(Math.random()-.5)*.08};
  moving=true;
  hedgehog.classList.add('is-running');
  hedgehog.classList.toggle('is-caught',catches===4);
  positionHedgehog();
  moveTimer=setTimeout(()=>{moving=false;hedgehog.classList.remove('is-running')},reduce?180:620);
};
window.addEventListener('resize',()=>{if(current==='chase')positionHedgehog()});

// An original, quiet music-box melody; generated locally, with no remote audio dependency.
let musicContext=null,musicGain=null,musicTimer=0,musicOn=false,nextNote=0,noteIndex=0;
const melody=[72,null,76,79,76,null,74,72,69,null,72,76,74,null,71,null,
  67,null,71,74,76,null,74,72,69,null,67,71,72,null,null,null];
function musicTone(midi,time,length,volume){
  const osc=musicContext.createOscillator(),gain=musicContext.createGain();
  osc.type='sine';osc.frequency.value=440*Math.pow(2,(midi-69)/12);
  gain.gain.setValueAtTime(0,time);
  gain.gain.linearRampToValueAtTime(volume,time+.025);
  gain.gain.exponentialRampToValueAtTime(.0001,time+length);
  osc.connect(gain);gain.connect(musicGain);
  osc.start(time);osc.stop(time+length+.05);
}
function scheduleMusic(){
  if(!musicOn||musicContext.state!=='running')return;
  if(nextNote<musicContext.currentTime)nextNote=musicContext.currentTime+.05;
  while(nextNote<musicContext.currentTime+.7){
    const n=noteIndex%melody.length;
    if(melody[n]!==null)musicTone(melody[n],nextNote,1.6,.16);
    if(n%8===0){
      const chord=[[48,55,60],[45,52,57],[41,48,53],[43,50,55]][Math.floor(n/8)];
      chord.forEach((note,i)=>musicTone(note,nextNote+i*.13,3.5,.065));
    }
    noteIndex++;nextNote+=.38;
  }
}
function setMusicButton(){
  $('card-music').hidden=false;
  $('card-music').setAttribute('aria-pressed',String(musicOn));
  $('card-music').setAttribute('aria-label',musicOn?'Tắt nhạc nền':'Bật nhạc nền');
  $('card-music').textContent=musicOn?'♫':'♫̸';
}
async function beginMusic(){
  try{
    const AudioEngine=window.AudioContext||window.webkitAudioContext;
    if(!AudioEngine)return;
    if(!musicContext){
      musicContext=new AudioEngine();
      musicGain=musicContext.createGain();musicGain.gain.value=.65;
      musicGain.connect(musicContext.destination);
    }
    await musicContext.resume();
    musicOn=true;
    musicGain.gain.setTargetAtTime(.65,musicContext.currentTime,.25);
    nextNote=musicContext.currentTime+.06;
    clearInterval(musicTimer);
    scheduleMusic();musicTimer=setInterval(scheduleMusic,180);
    setMusicButton();
  }catch{musicOn=false;setMusicButton()}
}
$('card-music').onclick=()=>{
  if(!musicOn){beginMusic();return}
  musicOn=false;clearInterval(musicTimer);
  musicGain.gain.setTargetAtTime(0,musicContext.currentTime,.1);
  setMusicButton();
};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&musicContext){
    musicContext.suspend();
  }else if(musicOn&&musicContext){
    musicContext.resume().catch(()=>{musicOn=false;setMusicButton()});
  }
});
