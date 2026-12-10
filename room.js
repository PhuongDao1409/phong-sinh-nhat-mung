'use strict';
const $=id=>document.getElementById(id);
const host=$('room'), panel=$('panel'), body=$('body');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

function node(tag, value) {
  const n=document.createElement(tag);
  if (value) n.textContent=value;
  return n;
}

let letterTimer=0;
let tableLetterUnlocked=false;
function typeLetter(signature,skip,letter=birthday.letter,onFinish=()=>{}){
  const lines=letter.paragraphs.filter(line=>line.trim());
  const split=typeof Intl.Segmenter==='function'?new Intl.Segmenter('vi',{granularity:'grapheme'}):null;
  const chars=lines.map(line=>split?Array.from(split.segment(line),part=>part.segment):Array.from(line));
  const count=chars.reduce((total,line)=>total+line.length,0);
  const speed=Math.max(8,Math.min(26,Math.floor(8000/Math.max(count,1))));
  const typed=node('div');typed.className='letter-typed';typed.setAttribute('aria-hidden','true');
  const accessible=node('div');accessible.className='letter-accessible';
  accessible.append(...lines.map(line=>node('p',line)));
  let row=0,column=0,current;
  function stop(){
    clearTimeout(letterTimer);
    letterTimer=0;
  }
  function finish(){
    stop();
    typed.replaceChildren(...lines.map(line=>node('p',line)));
    body.classList.remove('writing');
    signature.hidden=false;
    if(document.activeElement===skip)$('close').focus({preventScroll:true});
    skip.hidden=true;
    onFinish();
  }
  body.append(typed,accessible,signature,skip);
  if(reduce||!count){finish();return}
  signature.hidden=true;
  body.classList.add('writing');
  skip.onclick=finish;
  panel.addEventListener('close',stop,{once:true});
  function tick(){
    if(!panel.open)return;
    if(column===0){
      current=node('p');current.className='ink-cursor';typed.append(current);
    }
    const char=chars[row][column++];
    current.textContent+=char;
    const pause=/[.,!?…]/.test(char)?85:0;
    if(column>=chars[row].length){
      current.classList.remove('ink-cursor');
      row++;column=0;
      letterTimer=setTimeout(row===chars.length?finish:tick,240+pause);
    }else letterTimer=setTimeout(tick,speed+pause);
  }
  letterTimer=setTimeout(tick,280);
}

function show(kind,index) {
  if(panel.open) return;
  body.className=kind==='wallPhoto'?'photo':kind;
  body.replaceChildren();
  if(kind==='gift'){
    const letter=birthday.giftLetter;
    const title=node('h2',letter.title);
    title.id='title';
    const signature=node('p',letter.signature);
    signature.className='signature';
    if(letter.signatureImage){
      const image=node('img');
      image.src=letter.signatureImage;
      image.alt=letter.signature;
      signature.replaceChildren(image);
    }
    const skip=node('button','Hiện hết thư');
    skip.type='button';
    skip.className='letter-skip';
    const reveal=node('button','Mở quà nhé');
    reveal.type='button';
    reveal.className='gift-reveal';
    reveal.hidden=true;
    reveal.onclick=()=>{
      body.className='gift-result';
      const message=node('h2','Em mở bức thư trên bàn nhé');
      message.id='title';
      message.tabIndex=-1;
      const finale=node('div');
      finale.className='gift-finale';
      const flower=node('img');
      flower.src='assets/gift-tulip.svg';
      flower.alt='';
      finale.append(flower,message);
      body.replaceChildren(finale);
      panel.scrollTop=0;
      message.focus({preventScroll:true});
    };
    body.append(title);
    panel.showModal();
    tableLetterUnlocked=true;
    typeLetter(signature,skip,letter,()=>{
      reveal.hidden=false;
    });
    body.append(reveal);
    return;
  }
  const photo=(kind==='wallPhoto'?birthday.wallPhotos:birthday.photos)[index];
  const title=node('h2',kind==='letter'?birthday.letter.title:photo.title);
  title.id='title';
  if(kind==='letter') {
    body.append(title);
    const signature=node('p',birthday.letter.signature);
    signature.className='signature';
    if(birthday.letter.signatureImage){
      const image=node('img');
      image.src=birthday.letter.signatureImage;
      image.alt='Nhím';
      signature.replaceChildren(document.createTextNode('Thương em,'),node('br'),image);
    }
    const skip=node('button','Hiện hết thư');
    skip.type='button';
    skip.className='letter-skip';
    panel.showModal();
    typeLetter(signature,skip);
    return;
  } else {
    const img=node('img'), copy=node('div');
    img.src=photo.src ? photo.src : 'assets/nhim-tulip.svg';
    img.alt=photo.alt||photo.title;
    copy.append(title);
    if(photo.text)copy.append(node('p',photo.text));
    const figure=node('figure'), mascot=node('img');
    figure.className='photo-figure';
    mascot.className='photo-nhim';
    mascot.src='assets/nhim-tulip.svg';
    mascot.alt='';
    mascot.width=74;
    mascot.height=74;
    figure.append(img,mascot);
    body.append(figure,copy);
  }
  panel.showModal();
}
$('close').onclick=()=>panel.close();
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});

let soundContext,volume,loop,sounding=false,beat=0;
function music(play) {
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio) return;
  if(play&&!soundContext) {
    soundContext=new Audio();
    volume=soundContext.createGain();
    volume.gain.value=0;
    volume.connect(soundContext.destination);
  }
  clearInterval(loop);
  if(play) {
    soundContext.resume().catch(()=>music(false));
    loop=setInterval(()=>{
      const t=soundContext.currentTime, voice=soundContext.createOscillator(), env=soundContext.createGain();
      const melody=[60,64,67,72,69,67,64,62,60,64,69,72,71,67,64,62];
      voice.frequency.value=440*2**((melody[beat++%melody.length]-69)/12);
      env.gain.setValueAtTime(.001,t);
      env.gain.exponentialRampToValueAtTime(.18,t+.035);
      env.gain.exponentialRampToValueAtTime(.001,t+1.15);
      voice.connect(env).connect(volume);voice.start(t);voice.stop(t+1.18);
    },535);
  }
  if(volume) volume.gain.setTargetAtTime(play?.28:0,soundContext.currentTime,.15);
  sounding=play;
  $('sound').setAttribute('aria-pressed',String(play));
  $('sound').setAttribute('aria-label',play?'Tắt nhạc':'Bật nhạc');
}
$('sound').onclick=()=>music(!sounding);

function build(T) {
  const scene=new T.Scene();
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  let pixelRatio=Math.min(devicePixelRatio||1,1.55), slowFrames=0;
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.14;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  host.prepend(renderer.domElement);
  const camera=new T.PerspectiveCamera(40,1,.1,65);
  const room=new T.Group();
  room.visible=false;
  scene.add(room);
  const pastel=(color,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const unlit=color=>new T.MeshBasicMaterial({color});
  const wood=pastel(0x79485e), pink=pastel(0xd384a0), milk=pastel(0xffe6cb);
  const wine=pastel(0x8b3658), gold=pastel(0xe8b77f,.28,.44), green=pastel(0x688873);
  const sphere=new T.SphereGeometry(1,22,16);
  function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
  function mesh(parent,geom,mat,x,y,z){const m=new T.Mesh(geom,mat);m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m}
  const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
  const oval=(p,m,x,y,z,w,h,d)=>{const o=mesh(p,sphere,m,x,y,z);o.scale.set(w,h,d);return o};
  const drum=(p,m,x,y,z,r,h,b=r)=>mesh(p,new T.CylinderGeometry(r,b,h,42),m,x,y,z);
  function wire(p,m,pts,r){
    const c=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));
    mesh(p,new T.TubeGeometry(c,28,r,6),m,0,0,0);
    return c;
  }
  const hemi=new T.HemisphereLight(0xffdfda,0x83536d,0);
  const fill=new T.DirectionalLight(0xffb987,.14);fill.position.set(0,4,5);
  const key=new T.SpotLight(0xffd5a5,0,24,.87,.65);
  key.position.set(1.5,7.1,5.2);key.target.position.set(0,1.2,0);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0004;key.shadow.autoUpdate=false;
  scene.add(hemi,fill,key,key.target);


  const cream=pastel(0xffe0c2), petal=pastel(0xec819a), rose=pastel(0xb14e70);
  const chocolate=pastel(0x744456), brass=pastel(0xe7ac76,.34,.52), ivory=pastel(0xffefde);
  const deepPink=pastel(0x8c345a);
  const roomShell={halfWidth:5.62,back:-3.55,front:27.5,ceiling:6.23};
  blockRoom();
  function blockRoom(){
    const {halfWidth,back,front,ceiling}=roomShell;
    const middle=(front+back)/2, depth=front-back;
    const plaster=pastel(0xb77f9c), sidePlaster=pastel(0xa5708d), ceilingPlaster=pastel(0xc2a1a5);
    ceilingPlaster.emissive.setHex(0x9b697f);
    ceilingPlaster.emissiveIntensity=.12;
    box(room,pastel(0xad8195),0,-.12,middle,2*halfWidth+.3,.24,depth+.24);
    box(room,plaster,0,ceiling/2,back,2*halfWidth+.25,ceiling,.17);
    box(room,sidePlaster,0,ceiling/2,front,2*halfWidth+.25,ceiling,.17).castShadow=false;
    box(room,ceilingPlaster,0,ceiling+.07,middle,2*halfWidth+.3,.16,depth+.27).castShadow=false;

    const trim=pastel(0xcd9fae);
    for(const side of [-1,1]){
      box(room,sidePlaster,side*halfWidth,ceiling/2,middle,.16,ceiling,depth+.16).castShadow=false;
      const innerX=side*(halfWidth-.095);
      box(room,cream,innerX,.15,middle,.05,.25,depth);
      box(room,trim,innerX,5.98,middle,.07,.12,depth);
      box(room,trim,innerX,1.14,middle,.045,.035,depth);
      for(let z=-1.55;z<front-1;z+=2.35)box(room,trim,innerX,.64,z,.045,.95,.026);
    }
    box(room,cream,0,.15,back+.104,2*halfWidth,.26,.065);
    box(room,trim,0,5.98,back+.104,2*halfWidth,.12,.07);
    const floorGrain=pastel(0xa17389);
    for(let i=-5;i<=5;i++)box(room,floorGrain,i*.98,.004,middle,.013,.015,depth);
    drum(room,pastel(0xf1bbcb),0,.021,.25,2.75,.04);
    drum(room,pastel(0xd7829e),0,.041,.25,2.48,.014);
    drum(room,pastel(0xedacc3),0,.052,.25,2.40,.014);
    drum(room,wood,0,1.43,.25,1.58,.15);
    drum(room,brass,0,1.492,.25,1.582,.027);
    drum(room,chocolate,0,.72,.25,.22,1.35,.39);
    drum(room,wood,0,.14,.25,.66,.15,.78);
    box(room,rose,.78,1.512,.48,.43,.013,1.48).rotation.y=-.46;
  }
  function heart(p,m,x,y,z,size){
    const path=new T.Shape();
    path.moveTo(0,-.45);
    path.bezierCurveTo(-.1,-.3,-.71,.05,-.5,.36);
    path.bezierCurveTo(-.36,.6,-.075,.49,0,.27);
    path.bezierCurveTo(.075,.49,.36,.6,.5,.36);
    path.bezierCurveTo(.71,.05,.1,-.3,0,-.45);
    const geom=new T.ExtrudeGeometry(path,{depth:.085,bevelEnabled:true,bevelSize:.035,bevelThickness:.025,bevelSegments:2,curveSegments:12});
    const result=mesh(p,geom,m,x,y,z);result.scale.setScalar(size);return result;
  }
  const cake=group(scene,0,1.53,.27);
  drum(cake,ivory,0,.045,0,.96,.085);
  drum(cake,petal,0,.29,0,.80,.44,.84);
  drum(cake,ivory,0,.52,0,.79,.12,.82);
  drum(cake,cream,0,.65,0,.52,.2,.55);
  drum(cake,ivory,0,.767,0,.515,.06,.535);
  for(let i=0;i<36;i++){
    const a=i*2*Math.PI/36;
    oval(cake,i%4===0?rose:cream,.79*Math.cos(a),.515,.79*Math.sin(a),.049,.077,.046);
  }
  for(let i=0;i<11;i++){
    const a=i*2*Math.PI/11;
    oval(cake,i%2?petal:rose,.46*Math.cos(a),.801,.46*Math.sin(a),.048,.048,.048);
  }
  heart(cake,rose,0,.28,.841,.24).rotation.x=-.035;

  const objects=[], smokes=[];
  function target(label,obj,offset,w,h,kind,open){
    const button=node('button');
    button.type='button';button.className='target';button.hidden=true;button.setAttribute('aria-label',label);
    button.onclick=e=>{if(e.detail&&performance.now()<ignoreClick)return;open()};
    $('objects').append(button);
    const r={button,obj,offset,w,h,kind,alive:true};
    objects.push(r);
    return r;
  }
  let phase='door', left=3, reveal=0, wideShotReady=false;
  const bright=unlit(0xffa043), inner=unlit(0xfff2ce), candles=[];
  for(let i=0;i<3;i++){
    const c=group(cake,(i-1)*.325,.77,i===1?-.10:.12);
    const h=i===1?.46:.34;
    drum(c,i===1?wine:pink,0,h/2,0,.034,h);
    drum(c,wood,0,h+.017,0,.008,.043);
    const fire=group(c,0,h+.081,0);
    oval(fire,bright,0,0,0,.043,.08,.042).castShadow=false;
    oval(fire,inner,0,-.015,.022,.022,.042,.023).castShadow=false;
    const light=new T.PointLight(0xffa36a,2.4,4.3);
    light.position.copy(fire.position);c.add(light);
    candles.push({fire,light});
    const hit=target('Tắt nến '+(i+1),c,[0,h*.68,0],.26,.55,'candle',()=>{
      if(phase!=='dark'||!hit.alive)return;
      hit.alive=false;hit.button.hidden=true;fire.visible=false;light.intensity=0;
      const puff=oval(c,new T.MeshBasicMaterial({color:0xffc3bc,transparent:true,opacity:.23,depthWrite:false}),0,h+.06,0,.046,.055,.044);
      puff.castShadow=false;smokes.push({puff,h,start:performance.now()});
      if(--left===0){
        revealRoom();
      }
    });
  }


  const windowColor=unlit(0x473753);
  box(room,windowColor,3.51,3.16,-3.39,2.18,2.92,.045);
  for(const x of [2.41,3.51,4.61])box(room,chocolate,x,3.16,-3.34,.075,3.02,.11);
  for(const y of [1.67,3.15,4.65])box(room,chocolate,3.51,y,-3.34,2.28,.075,.11);
  const starMat=unlit(0xffd6c1);
  oval(room,starMat,3.98,4.16,-3.35,.202,.202,.017);
  for(let i=0;i<29;i++){
    const size=i%6===0?.019:.012;
    oval(room,starMat,2.5+(i*79%196)/100,1.76+(i*113%273)/100,-3.35,size,size,.01).castShadow=false;
  }
  const curtain=pastel(0xd991b1);
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const drape=drum(room,curtain,3.51+side*(1.11+i*.067),3.14,-3.18+(i%2)*.044,.067,3.23,.10);
    drape.rotation.z=side*(.027+.008*i);
  }
  const bulbs=[];
  const garland=wire(room,chocolate,[[-5.1,5.15,-3.23],[-3.55,4.6,-3.22],[-1.7,4.75,-3.24],[.2,4.56,-3.25],[2.5,4.94,-3.2],[5.4,5.16,-3.2]],.014);
  for(let i=0;i<31;i++){
    const p=garland.getPointAt(i/30);
    const b=oval(room,unlit(0xffcd94),p.x,p.y-.07,p.z,.044,.06,.044);
    b.castShadow=false;bulbs.push(b);
  }
  const loader=new T.TextureLoader();
  const frames=[];
  const string=wire(room,brass,[[-3.66,3.84,-3.15],[-2.28,3.53,-3.15],[-.8,3.35,-3.15],[.68,3.44,-3.15],[1.77,3.71,-3.15]],.016);
  const frameMaterial=pastel(0xffb1bd,.42,.25);
  frameMaterial.emissive.setHex(0xff8fa9);frameMaterial.emissiveIntensity=.36;
  const frameColors=[petal,pastel(0xffb3b6),deepPink,pastel(0xf2bea8),pastel(0xbf78b6)];
  for(let i=0;i<5;i++){
    const p=string.getPointAt(.075+i*.207);
    const frame=group(room,p.x,p.y-.39,p.z+.09);
    frame.userData.restAngle=[-.09,.06,-.025,.065,-.09][i];
    frame.rotation.z=frame.userData.restAngle;
    box(frame,frameMaterial,0,0,0,.59,.75,.053);
    box(frame,ivory,0,0,.031,.53,.689,.021);
    const face=mesh(frame,new T.PlaneGeometry(.46,.49),frameColors[i],0,.045,.058);
    face.castShadow=false;
    const photo=birthday.photos[i];
    if(photo?.src&&!photo.src.startsWith('assets/mau-')){
      loader.load(photo.src,tex=>{
        tex.colorSpace=T.SRGBColorSpace;
        const ratio=tex.image.width/tex.image.height, frameRatio=.46/.49;
        if(ratio>frameRatio){tex.repeat.x=frameRatio/ratio;tex.offset.x=(1-tex.repeat.x)/2}
        else{tex.repeat.y=ratio/frameRatio;tex.offset.y=(1-tex.repeat.y)*(photo.cropY??.5)}
        face.material=new T.MeshBasicMaterial({map:tex});
      },undefined,()=>{});
    }else heart(frame,ivory,0,.045,.059,.22);
    box(frame,brass,0,.375,.061,.078,.135,.044);
    frames.push(frame);
    target('Xem ảnh '+(i+1),frame,[0,0,0],.59,.78,'room',()=>show('photo',i));
  }


  const sign=group(room,-.82,4.17,-3.12);
  const plaque=new T.Shape();
  plaque.moveTo(-1.29,-.47);
  plaque.quadraticCurveTo(-1.67,-.47,-1.67,-.14);
  plaque.quadraticCurveTo(-1.67,.20,-1.27,.39);
  plaque.bezierCurveTo(-.74,.71,.74,.71,1.27,.39);
  plaque.quadraticCurveTo(1.67,.20,1.67,-.14);
  plaque.quadraticCurveTo(1.67,-.47,1.29,-.47);
  plaque.closePath();
  const plaqueGeom=new T.ExtrudeGeometry(plaque,{depth:.05,bevelEnabled:true,bevelThickness:.029,bevelSize:.026,bevelSegments:3,curveSegments:22});
  mesh(sign,plaqueGeom,pastel(0xcd936c,.30,.31),0,0,0);
  mesh(sign,plaqueGeom,pastel(0x6a3958,.61),0,.006,.018).scale.set(.979,.934,.84);

  const label=document.createElement('canvas');label.width=1600;label.height=480;
  const ink=label.getContext('2d');
  function paintName(){
    ink.clearRect(0,0,1600,480);
    ink.textAlign='center';ink.textBaseline='middle';ink.fillStyle='#f3cda3';ink.font='600 59px "Be Vietnam Pro", Arial, sans-serif';
    const letters=Array.from('HAPPY BIRTHDAY'),spacing=11,lengths=letters.map(c=>ink.measureText(c).width);
    let x=800-(lengths.reduce((sum,w)=>sum+w,0)+spacing*(letters.length-1))/2;
    letters.forEach((c,i)=>{ink.fillText(c,x+lengths[i]/2,143);x+=lengths[i]+spacing});
    ink.fillStyle='#fff0de';ink.font='italic 174px "Noto Serif", "Times New Roman", serif';ink.fillText('Nguyễn Mừng',800,282,1360);
    ink.fillStyle='#d5a47b';ink.fillRect(651,394,117,3);ink.fillRect(832,394,117,3);
    ink.beginPath();ink.moveTo(800,381);ink.lineTo(812,395);ink.lineTo(800,409);ink.lineTo(788,395);ink.fill();
  }
  paintName();
  const lettering=new T.CanvasTexture(label);lettering.colorSpace=T.SRGBColorSpace;
  const signFace=mesh(sign,new T.PlaneGeometry(3.03,.91),new T.MeshBasicMaterial({map:lettering,transparent:true,depthWrite:false,toneMapped:false}),0,.055,.091);
  signFace.castShadow=false;signFace.receiveShadow=false;
  if(document.fonts)Promise.all([document.fonts.load('600 59px "Be Vietnam Pro"','HAPPY BIRTHDAY'),document.fonts.load('italic 174px "Noto Serif"','Nguyễn Mừng')]).then(()=>{paintName();lettering.needsUpdate=true}).catch(()=>{});

  const numeral=group(room,-3.54,.115,.66);numeral.rotation.y=.16;
  const digitFace=pastel(0xffe5cb,.39), digitEdge=pastel(0xc29070,.32,.28), socket=pastel(0xcc9a76,.33,.25);
  const digitLights=unlit(0xffdda4);
  const one=new T.Shape();
  [[-.21,0],[-.21,.15],[-.083,.15],[-.083,.79],[-.255,.68],[-.255,.86],[-.052,1.01],[.109,1.01],[.109,.15],[.235,.15],[.235,0]].forEach(([x,y],i)=>i?one.lineTo(x,y):one.moveTo(x,y));
  one.closePath();
  const nine=new T.Shape();
  nine.moveTo(-.21,.17);
  nine.bezierCurveTo(.015,.18,.16,.31,.178,.49);
  nine.bezierCurveTo(.097,.421,.024,.40,-.052,.40);
  nine.bezierCurveTo(-.236,.40,-.32,.528,-.32,.712);
  nine.bezierCurveTo(-.32,.913,-.181,1.035,.009,1.035);
  nine.bezierCurveTo(.214,1.035,.326,.908,.326,.674);
  nine.bezierCurveTo(.326,.262,.153,.019,-.21,0);nine.closePath();
  const counter=new T.Path();counter.absellipse(.004,.72,.128,.142,0,Math.PI*2,true);nine.holes.push(counter);
  function digit(shape,x,lights){
    mesh(numeral,new T.ExtrudeGeometry(shape,{depth:.112,bevelEnabled:true,bevelThickness:.018,bevelSize:.017,bevelSegments:3,curveSegments:20}),[digitFace,digitEdge],x,0,0);
    for(const [dx,y] of lights){
      oval(numeral,socket,x+dx,y,.119,.031,.031,.013).castShadow=false;
      oval(numeral,digitLights,x+dx,y,.131,.021,.021,.011).castShadow=false;
    }
  }
  digit(one,-.36,[[-.128,.855],[.015,.935],[.015,.77],[.015,.61],[.015,.45],[.015,.29],[-.12,.075],[.015,.075],[.145,.075]]);
  digit(nine,.25,[[.01,.948],[-.14,.91],[-.231,.805],[-.244,.661],[-.171,.527],[-.036,.478],[.102,.515],[.232,.572],[.232,.754],[.162,.888],[.196,.39],[.133,.249],[.017,.147],[-.132,.087]]);
  drum(room,wood,-3.54,.065,.66,.64,.13,.67).scale.z=.54;

  const balloon=group(room,1.17,4.12,-2.98);
  const balloonSkin=[pastel(0xffe5d5,.24,.07),pastel(0xd88ca7,.25,.13),pastel(0xe4ad82,.24,.31),pastel(0xab7798,.29,.14)];
  const balloons=[[-.210,.420,-.095,.232,0,-.36],[.142,.477,.050,.286,1,.30],[.390,.249,-.092,.203,3,.34],[-.163,.106,.138,.250,2,-.28],[.238,.012,.201,.210,0,.48],[.398,-.174,.043,.151,1,.61]];
  balloons.forEach(([x,y,z,r,palette,lean],i)=>{
    const mat=balloonSkin[palette], mount=group(balloon,x,y,z);mount.rotation.z=lean;
    oval(mount,mat,0,0,0,r,r*1.14,r*.94);
    drum(mount,mat,0,-r*1.14-.006,0,.012,.037,.027);
    const knot=new T.Vector3(0,-r*1.14-.022,0).applyAxisAngle(new T.Vector3(0,0,1),lean);
    wire(balloon,brass,[[x+knot.x,y+knot.y,z],[x*.63,-.30,.10+i*.008],[.04,-.42,.092]],.0045);
  });
  heart(balloon,rose,.04,-.412,.103,.074);


  const floorBalloons=[
    [-3.78,1.51,.23,0,-.78],
    [-3.06,1.68,.19,2,.78],
    [3.57,1.30,.27,1,-.70],
    [4.00,.92,.20,0,.91],
    [3.98,1.57,.16,2,.61],
    [-4.38,.96,.19,1,.42],[-4.0,2.29,.16,3,-.51],
    [-2.78,2.34,.23,1,.56],[-3.29,2.77,.14,0,-.31],
    [2.78,2.48,.21,0,-.55],[3.31,2.83,.18,3,.94],
    [4.36,2.51,.24,1,-.73],[4.47,1.51,.17,0,.68],
    [-1.47,2.82,.16,2,.76],[1.58,2.94,.17,1,-.48]
  ];
  for(const [x,z,r,tint,lean] of floorBalloons){
    const balloon=group(room,x,.025+r*1.1,z);
    balloon.rotation.z=lean;
    balloon.rotation.y=x<0?-.26:.39;
    const skin=balloonSkin[tint];
    oval(balloon,skin,0,0,0,r,r*1.18,r*.98);
    drum(balloon,skin,0,-r*1.18-.006,0,.013,.027,.025);
  }

  const floatingBalloons=[];
  function addBalloonCluster(x,z,layout){
    const anchor=group(room,x,.085,z);
    drum(anchor,brass,0,-.02,0,.14,.12,.18);
    const bunch=group(anchor);
    for(const [bx,y,bz,r,palette,tilt] of layout){
      const mount=group(bunch,bx,y,bz);
      mount.rotation.z=tilt;
      const skin=balloonSkin[palette];
      oval(mount,skin,0,0,0,r,r*1.24,r*.95);
      drum(mount,skin,0,-r*1.24-.014,0,.014,.034,.034);
      const tie=new T.Vector3(0,-r*1.24-.028,0).applyAxisAngle(new T.Vector3(0,0,1),tilt);
      wire(bunch,brass,[[0,.09,0],[bx*.26,y*.31,bz*.3+.066],[bx*.72,y*.61,bz*.77-.055],[bx+tie.x,y+tie.y,bz]],.005);
    }
    floatingBalloons.push(bunch);
  }
  addBalloonCluster(-3.37,-1.67,[[-.35,2.02,.10,.23,1,-.29],[.17,2.57,-.12,.28,0,.32],[.44,2.18,.02,.22,2,.4],[.03,2.04,.29,.18,3,-.31]]);
  addBalloonCluster(3.08,-.91,[[-.37,2.10,-.10,.24,0,-.23],[.04,2.69,-.09,.29,1,.21],[.34,2.30,.11,.24,2,.41],[-.10,1.92,.22,.18,3,-.32]]);

  const stems=[];
  const tulipColors=[petal,pastel(0xffb3b6),deepPink,pastel(0xf2bea8),pastel(0xbf78b6)];
  function tulip(parent,x,y,z,lean,color,scale=1){
    const flower=group(parent,x,y,z);flower.scale.setScalar(scale);flower.rotation.z=lean;
    stems.push({flower,lean});
    wire(flower,green,[[0,0,0],[.055,.24,.015],[0,.54,0]],.018);
    oval(flower,green,-.075,.2,.009,.039,.16,.019).rotation.z=.7;
    oval(flower,green,.089,.31,.01,.036,.132,.017).rotation.z=-.63;
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      const piece=oval(flower,color,.074*Math.cos(a),.62+.022*(i%2),.074*Math.sin(a),.066,.109,.048);
      piece.rotation.y=-a;piece.rotation.z=-.25;
    }
    oval(flower,color,0,.585,0,.09,.055,.086);
  }
  const toys=[];
  function teddy(x,y,z,s,tint,bow,turn){
    const bear=group(room,x,y,z);bear.scale.setScalar(s);bear.rotation.y=turn;
    toys.push({t:bear,y,turn});
    const plush=pastel(tint,.96), muzzle=pastel(0xf6cabb,.96), eye=pastel(0x2a1528,.29);
    oval(bear,plush,0,.48,0,.42,.45,.3);
    oval(bear,muzzle,0,.47,.235,.255,.297,.09);
    oval(bear,plush,0,1,.055,.435,.352,.323);
    for(const side of [-1,1]){
      oval(bear,plush,side*.335,1.245,.03,.175,.18,.118);
      oval(bear,muzzle,side*.335,1.247,.105,.099,.107,.052);
      oval(bear,plush,side*.339,.49,.031,.168,.254,.166).rotation.z=-side*.38;
      oval(bear,plush,side*.279,.19,.21,.187,.18,.227);
      oval(bear,muzzle,side*.279,.164,.364,.128,.12,.07);
      oval(bear,eye,side*.135,1.027,.353,.033,.047,.031);
      oval(bear,ivory,side*.135-.007,1.045,.379,.011,.012,.008);
      oval(bear,petal,side*.20,.952,.349,.047,.025,.018);
    }
    oval(bear,muzzle,0,.931,.342,.174,.104,.092);
    oval(bear,eye,0,.963,.421,.055,.03,.018);
    wire(bear,eye,[[-.058,.919,.417],[-.035,.907,.425],[0,.92,.426],[.035,.907,.425],[.058,.919,.417]],.008);
    oval(bear,bow,-.078,.73,.304,.093,.052,.039).rotation.z=.3;
    oval(bear,bow,.078,.73,.304,.093,.052,.039).rotation.z=-.3;
    oval(bear,brass,0,.73,.342,.036,.036,.025);
  }
  function hedgehog(x,y,z,size,turn,tint,tulipColor){
    const plush=group(room,x,y,z);plush.scale.setScalar(size);plush.rotation.y=turn;
    toys.push({t:plush,y,turn});
    const coat=pastel(tint,.96), tips=[coat,pastel(0x996376,.94),pastel(0xad7786,.94)];
    const fur=pastel(0xf4c8a8,.94), face=pastel(0x29182b,.5);
    oval(plush,coat,0,.61,-.12,.44,.55,.34);
    for(const [height,radius,count] of [[.27,.34,9],[.49,.42,11],[.72,.42,11],[.93,.33,9],[1.07,.20,6]]){
      for(let i=0;i<count;i++){
        const a=-.21+i/(count-1)*(Math.PI+.42), dx=Math.cos(a), dz=-Math.sin(a);
        const tuft=oval(plush,tips[i%3],radius*dx,height,-.07+radius*.78*dz,.08,.13,.087);
        tuft.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx,.62,dz).normalize());
      }
    }
    oval(plush,fur,0,.47,.17,.31,.34,.20);
    oval(plush,fur,0,.805,.167,.32,.274,.23);
    for(const side of [-1,1]){
      oval(plush,fur,side*.266,.923,.16,.088,.106,.064);
      oval(plush,petal,side*.269,.923,.211,.049,.06,.023);
      oval(plush,face,side*.122,.831,.376,.029,.042,.028);
      oval(plush,ivory,side*.122-.008,.847,.396,.009,.011,.008);
      oval(plush,petal,side*.187,.749,.347,.043,.022,.018);
      oval(plush,fur,side*.16,.16,.181,.113,.106,.162);
    }
    oval(plush,cream,0,.735,.375,.118,.091,.107);
    oval(plush,face,0,.766,.466,.056,.043,.037);
    oval(plush,ivory,-.017,.781,.493,.011,.009,.008);
    wire(plush,face,[[-.036,.715,.465],[0,.704,.473],[.036,.715,.465]],.006);
    tulip(plush,-.043,.28,.42,-.27,tulipColor,.83);
    oval(plush,fur,-.18,.441,.333,.085,.155,.083).rotation.z=.78;
    oval(plush,fur,.13,.407,.393,.084,.137,.079).rotation.z=-.83;
    oval(plush,fur,-.082,.475,.408,.059,.063,.051);
    oval(plush,fur,.044,.461,.436,.056,.061,.05);
  }

  teddy(-2.36,.04,.12,1.10,0xc78f7e,rose,.16);
  teddy(2.61,.04,.95,.86,0xffcfb9,rose,-.29);
  teddy(-3.15,.31,-1.02,.70,0xe8bd9f,rose,.34);
  hedgehog(-1.88,.052,1.12,1.02,.22,0x805368,petal);
  hedgehog(2.04,.057,1.67,.65,-.33,0x976875,tulipColors[4]);

  const vase=group(room,-.96,1.515,-.38);
  oval(vase,pastel(0xe9b4d4,.29),0,.18,0,.168,.21,.168);
  drum(vase,brass,0,.342,0,.084,.04,.092);
  const daisyCenter=pastel(0xf4ae58,.78), daisyPetals=[ivory,cream,pastel(0xffe4c8)];
  for(let i=0;i<5;i++){
    const h=.40+(i%3)*.08, lean=(i-2)*.24;
    const flower=group(vase,(i-2)*.03,.34,(i%2)*.074);
    flower.rotation.z=lean;stems.push({flower,lean});
    wire(flower,green,[[0,0,0],[.018,h*.46,.008],[0,h,0]],.012);
    oval(flower,green,-.046,h*.43,.012,.022,.095,.014).rotation.z=.58;
    const head=group(flower,0,h,0);head.rotation.x=-.64;head.rotation.y=(i-2)*.13;
    for(let j=0;j<9;j++){
      const a=j*Math.PI*2/9;
      oval(head,daisyPetals[i%3],.098*Math.cos(a),.098*Math.sin(a),0,.060,.028,.015).rotation.z=a;
    }
    oval(head,daisyCenter,0,0,.025,.048,.050,.026);
  }

  const roseStand=group(room,4.43,0,.43);
  const standPink=pastel(0x835069,.56);
  drum(roseStand,wood,0,.045,0,.38,.09);
  drum(roseStand,standPink,0,.355,0,.29,.61,.34);
  drum(roseStand,brass,0,.675,0,.37,.045);
  drum(roseStand,cream,0,.709,0,.40,.045);
  const bouquet=group(roseStand,0,.745,0);
  bouquet.rotation.set(.09,-.20,-.10);
  const blushWrap=new T.MeshStandardMaterial({color:0xe5abb1,roughness:.86,side:T.DoubleSide});
  const creamWrap=new T.MeshStandardMaterial({color:0xf7dec3,roughness:.82,side:T.DoubleSide});
  const paperEdge=pastel(0xf6d9bd);
  for(let i=0;i<7;i++){
    const back=i>=2&&i<=5;
    const top=back?.81+(i%3)*.062:.59+i%2*.055;
    const fold=group(bouquet);
    fold.rotation.y=i*Math.PI*2/7;
    const tips=[[-.29,top*.79,.32],[-.19,top,.41],[.04,top*.94,.48],[.29,top*.85,.36]];
    const sheet=new T.BufferGeometry();
    sheet.setAttribute('position',new T.Float32BufferAttribute([
      -.10,.07,.06,.11,.07,.06,...tips.flat(),.025,top*.53,.27
    ],3));
    sheet.setIndex([0,1,6,0,6,2,2,6,3,3,6,4,4,6,5,5,6,1]);
    sheet.computeVertexNormals();
    mesh(fold,sheet,i%2?creamWrap:blushWrap,0,0,0);
    wire(fold,paperEdge,tips,.007);
  }
  const rosePalette=[
    [pastel(0xc7748a),pastel(0xad526c),pastel(0x903a58)],
    [pastel(0xe7a3ad),pastel(0xd7869a),pastel(0xb45d79)],
    [pastel(0xaa4f6d),pastel(0x913957),pastel(0x773149)],
    [pastel(0xf1bbbd),pastel(0xe2a0ab),pastel(0xca788d)]
  ];
  const flowers=[
    [-.35,.75,.29,1],[-.105,.77,.41,3],[.16,.77,.425,0],[.38,.82,.31,1],
    [-.43,.89,.05,0],[-.23,.99,.18,2],[.015,1.00,.24,1],[.28,.99,.16,3],[.48,.91,.07,2],
    [-.35,1.04,-.16,3],[-.15,1.19,-.065,1],[.12,1.22,-.06,2],[.36,1.10,-.13,0]
  ];
  const petalGeometry=new T.PlaneGeometry(.13,.11,8,8);
  const vertices=petalGeometry.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const u=vertices.getX(i)/.065,v=(vertices.getY(i)+.055)/.11;
    const width=Math.sin(Math.PI*(.13+.77*v))**.69;
    vertices.setXYZ(i,u*width*.065,v*.11,.037*v*v-.028*u*u*width+.005*Math.sin(u*9+v*4)*v*v);
  }
  petalGeometry.computeVertexNormals();
  const batches=rosePalette.map(colors=>colors.map(material=>{
    material.side=T.DoubleSide;
    return {material,matrices:[]};
  }));
  const flowerPose=new T.Object3D(), petalPose=new T.Object3D();
  flowers.forEach(([x,y,z,color],i)=>{
    wire(bouquet,green,[[0,.15,0],[x*.47,.53,z*.55],[x,y,z]],.012);
    flowerPose.position.set(x,y,z);
    flowerPose.rotation.set(.46+(z+.2)*.9,(i%4)*.35,-x*.95);
    flowerPose.scale.setScalar(.86+(i*7%5)*.065);
    flowerPose.updateMatrix();
    for(let ring=0;ring<3;ring++){
      const count=[8,6,5][ring], radius=[.066,.043,.021][ring];
      for(let j=0;j<count;j++){
        const a=j*Math.PI*2/count+ring*.64;
        petalPose.position.set(radius*Math.cos(a),.008+ring*.017,radius*Math.sin(a));
        petalPose.rotation.set(0,Math.PI/2-a,0);
        petalPose.rotateX([.55,.27,-.22][ring]+.08*Math.sin(i*17+j*2));
        const size=[1.20,.88,.59][ring]*(.91+.12*Math.sin(j*9+i));
        petalPose.scale.setScalar(size);
        petalPose.updateMatrix();
        batches[color][ring].matrices.push(new T.Matrix4().multiplyMatrices(flowerPose.matrix,petalPose.matrix));
      }
    }
  });
  for(const {material,matrices} of batches.flat()){
    if(!matrices.length)continue;
    const batch=new T.InstancedMesh(petalGeometry,material,matrices.length);
    matrices.forEach((matrix,i)=>batch.setMatrixAt(i,matrix));
    batch.instanceMatrix.needsUpdate=true;
    batch.receiveShadow=true;
    bouquet.add(batch);
  }

  const roseLeaf=pastel(0x5d7869);
  for(const [x,y,z,lean] of [[-.44,.74,.32,.95],[.45,.75,.32,-.9],[-.50,.91,-.04,1.1],[.48,.96,-.09,-1.05],[-.24,1.08,-.24,.8],[.24,1.11,-.25,-.84]]){
    oval(bouquet,roseLeaf,x,y,z,.052,.125,.019).rotation.z=lean;
  }
  const ribbonColor=pastel(0x994762,.38);
  for(const side of [-1,1]){
    const loop=mesh(bouquet,new T.TorusGeometry(.108,.021,10,26),ribbonColor,.10*side,.28,.171);
    loop.scale.y=.51;
    loop.rotation.z=side*.39;
    wire(bouquet,ribbonColor,[[.026*side,.271,.18],[.085*side,.197,.205],[.108*side,.103,.216]],.018);
  }
  oval(bouquet,ribbonColor,0,.275,.182,.039,.044,.031);


  const envelope=group(room,.92,1.535,1.02);
  envelope.rotation.y=-.28;
  box(envelope,ivory,0,0,0,.57,.032,.37);
  const hinge=group(envelope,0,.025,-.179);
  const flap=new T.BufferGeometry().setFromPoints([
    new T.Vector3(-.282,0,0),new T.Vector3(.282,0,0),new T.Vector3(0,0,.255)
  ]);
  flap.computeVertexNormals();
  mesh(hinge,flap,new T.MeshStandardMaterial({color:0xe89fae,side:T.DoubleSide}),0,0,0);
  heart(hinge,rose,0,.011,.242,.101).rotation.x=-Math.PI/2;
  const paper=group(envelope,0,.024,-.013);
  box(paper,ivory,0,0,0,.48,.011,.275);
  for(let i=0;i<3;i++)box(paper,i===0?rose:pink,-.018,.007,-.06+i*.048,i===2?.25:.34,.002,.007);
  paper.visible=false;
  let letterStart=null;
  let letterOpen=false;
  const letterNotice=$('letter-notice');
  let noticeTimer;
  letterNotice.addEventListener('close',()=>clearTimeout(noticeTimer));
  function showLetter(){
    if(panel.open||letterStart!==null)return;
    if(!tableLetterUnlocked){
      if(!letterNotice.open){
        letterNotice.showModal();
        noticeTimer=setTimeout(()=>letterNotice.close(),4000);
      }
      return;
    }
    resetEnvelope();
    if(reduce){show('letter');return}
    letterStart=performance.now();
  }
  target('Mở thư tay',envelope,[0,0,0],.63,.28,'room',showLetter);
  function resetEnvelope(){
    letterStart=null;
    letterOpen=false;
    hinge.rotation.x=0;
    paper.position.set(0,.024,-.013);
    paper.rotation.x=0;
    paper.visible=false;
  }
  panel.addEventListener('close',resetEnvelope);
  const gift=group(room,3.34,.16,-.05);
  gift.rotation.y=-.18;
  const lid=group(gift,0,.73,-.44);
  box(gift,deepPink,0,.07,0,1.01,.14,.88);
  for(const x of [-.472,.472])box(gift,deepPink,x,.41,0,.066,.64,.88);
  for(const z of [-.407,.407])box(gift,deepPink,0,.41,z,.878,.64,.066);
  box(gift,brass,0,.38,.444,.14,.735,.012);
  box(gift,brass,.507,.38,0,.013,.735,.135);
  box(lid,rose,0,.06,.44,1.10,.169,.98);
  box(lid,brass,0,.148,.44,.147,.014,.95);
  box(lid,brass,0,.149,.44,1.07,.014,.133);
  for(const sign of [-1,1]){
    const ribbon=mesh(lid,new T.TorusGeometry(.115,.026,10,24),brass,sign*.126,.224,.44);
    ribbon.scale.set(1.16,.58,1);ribbon.rotation.z=sign*-.28;
  }
  heart(gift,cream,0,.5,-.022,.26);
  let giftOpen=false,giftOpenedAt=0;
  const giftCard=group(gift,0,.46,.095);
  giftCard.visible=false;
  box(giftCard,ivory,0,0,0,.72,.44,.029);
  box(giftCard,brass,0,0,.016,.64,.37,.005);
  box(giftCard,ivory,0,0,.022,.616,.346,.006);
  heart(giftCard,rose,0,0,.027,.16);
  const giftTarget=target('Mở hộp quà',gift,[0,.53,.12],1.12,1.0,'room',()=>{
    giftOpen=!giftOpen;
    if(giftOpen)giftOpenedAt=performance.now();
    giftTarget.button.setAttribute('aria-label',giftOpen?'Đóng hộp quà':'Mở hộp quà');
  });
  const cardTarget=target('Đọc thiệp trong hộp quà',giftCard,[0,0,.02],.74,.46,'room',()=>show('gift'));
  cardTarget.alive=false;

  // Each side wall has a separate focal point when the camera turns.
  const pictureWall=group(room,-roomShell.halfWidth+.105,3.07,-.52);
  pictureWall.rotation.y=Math.PI/2;
  const pictureWalnut=pastel(0x533241,.58);
  const warmMetal=pastel(0xcb9a70,.37,.34);
  const frameGlow=unlit(0xffdbad);
  box(pictureWall,pictureWalnut,0,0,0,1.66,1.98,.097);
  box(pictureWall,warmMetal,0,0,.054,1.55,1.87,.025);
  box(pictureWall,ivory,0,0,.071,1.48,1.79,.019);
  const sidePhoto=mesh(pictureWall,new T.PlaneGeometry(1.26,1.54),petal,0,.035,.084);
  sidePhoto.castShadow=false;
  const firstMemory=birthday.wallPhotos[0];
  if(firstMemory?.src){
    loader.load(firstMemory.src,texture=>{
      texture.colorSpace=T.SRGBColorSpace;
      const ratio=texture.image.width/texture.image.height, frameRatio=1.26/1.54;
      if(ratio>frameRatio){texture.repeat.x=frameRatio/ratio;texture.offset.x=(1-texture.repeat.x)/2}
      else{texture.repeat.y=ratio/frameRatio;texture.offset.y=(1-texture.repeat.y)*(firstMemory.cropY??.5)}
      sidePhoto.material=new T.MeshBasicMaterial({map:texture});
    },undefined,()=>{});
    target('Mở ảnh lớn trên tường',pictureWall,[0,0,.08],1.57,1.92,'room',()=>show('wallPhoto',0));
  }else heart(pictureWall,ivory,0,0,.091,.43);
  box(pictureWall,pictureWalnut,0,1.23,.04,.20,.18,.098);
  box(pictureWall,warmMetal,0,1.23,.17,.044,.045,.24);
  drum(pictureWall,warmMetal,0,1.23,.29,.059,.71).rotation.z=Math.PI/2;
  box(pictureWall,frameGlow,0,1.19,.30,.54,.019,.068).castShadow=false;
  const pictureLamp=new T.SpotLight(0xffc797,0,3.1,.59,.75);
  pictureLamp.position.set(0,1.15,.57);
  pictureLamp.target.position.set(0,.08,.073);
  pictureWall.add(pictureLamp,pictureLamp.target);


  // Stagger a small landscape and a portrait beside the main photograph.
  function hangSideMemory(index,x,y,w,h,angle){
    const accent=group(pictureWall,x,y,.006);
    accent.rotation.z=angle;
    box(accent,pictureWalnut,0,0,0,w,h,.065);
    box(accent,warmMetal,0,0,.039,w-.055,h-.055,.018);
    box(accent,ivory,0,0,.051,w-.102,h-.102,.013);
    const insetW=w-.23, insetH=h-.24;
    const face=mesh(accent,new T.PlaneGeometry(insetW,insetH),petal,0,.018,.061);
    face.castShadow=false;
    const photo=birthday.wallPhotos[index];
    if(!photo?.src){
      heart(accent,ivory,0,.02,.066,.20);
      return;
    }
    loader.load(photo.src,texture=>{
      texture.colorSpace=T.SRGBColorSpace;
      const ratio=texture.image.width/texture.image.height, windowRatio=insetW/insetH;
      if(ratio>windowRatio){texture.repeat.x=windowRatio/ratio;texture.offset.x=(1-texture.repeat.x)/2}
      else{texture.repeat.y=ratio/windowRatio;texture.offset.y=(1-texture.repeat.y)*(photo.cropY??.5)}
      face.material=new T.MeshBasicMaterial({map:texture});
    },undefined,()=>{});
    if(photo)target('Mở ảnh trên tường trái '+(index+1),accent,[0,0,.061],w*.78,h,'room',()=>show('wallPhoto',index));
  }
  hangSideMemory(1,1.48,.62,1.03,.79,-.055);
  hangSideMemory(2,1.39,-.44,.82,1.12,.072);

  const giftWall=group(room,roomShell.halfWidth-.104,2.85,-.49);
  giftWall.rotation.y=-Math.PI/2;
  const wallTrim=pastel(0xcd9daf);
  for(const x of [-.73,.73])box(giftWall,wallTrim,x,.06,0,.027,2.36,.036);
  for(const y of [-1.12,1.24])box(giftWall,wallTrim,0,y,.001,1.48,.027,.036);
  box(giftWall,warmMetal,0,.52,.045,.20,.31,.083);
  wire(giftWall,warmMetal,[[0,.43,.08],[0,.37,.18],[0,.46,.27],[0,.61,.27]],.024);
  const shadeMaterial=new T.MeshStandardMaterial({color:0xffdcba,roughness:.88,emissive:0xe29261,emissiveIntensity:.5});
  drum(giftWall,shadeMaterial,0,.78,.28,.17,.34,.27);
  oval(giftWall,frameGlow,0,.61,.28,.15,.024,.12).castShadow=false;
  const giftLamp=new T.PointLight(0xffac77,0,5,2);
  giftLamp.position.set(0,.54,.59);
  giftWall.add(giftLamp);

  const dustCount=85, dustPositions=new Float32Array(dustCount*3);
  const dustGeometry=new T.BufferGeometry();
  dustGeometry.setAttribute('position',new T.BufferAttribute(dustPositions,3));
  const dot=document.createElement('canvas');dot.width=dot.height=32;
  const brush=dot.getContext('2d'), radial=brush.createRadialGradient(16,16,1,16,16,16);
  radial.addColorStop(0,'rgba(255,250,235,1)');radial.addColorStop(.23,'rgba(255,225,188,.86)');radial.addColorStop(1,'rgba(255,207,176,0)');
  brush.fillStyle=radial;brush.fillRect(0,0,32,32);
  const dust=new T.Points(dustGeometry,new T.PointsMaterial({color:0xffcfb3,map:new T.CanvasTexture(dot),size:.13,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));
  dust.frustumCulled=false;room.add(dust);

  const coarsePointer=matchMedia('(any-pointer: coarse)');
  const fingerScreen=()=>coarsePointer.matches||(navigator.maxTouchPoints>0&&matchMedia('(any-hover: none)').matches);
  let width=1,height=1,yaw=0,pitch=0,zoom=1,drag,ignoreClick=0;
  const eye=new T.Vector3(),look=new T.Vector3(),goalEye=new T.Vector3(),goalLook=new T.Vector3();
  const vector=new T.Vector3(), projected=new T.Vector3();
  let last=0;
  function resize(){
    width=Math.max(1,host.clientWidth);height=Math.max(1,host.clientHeight);
    camera.aspect=width/height;
    camera.fov=fingerScreen()?(camera.aspect<.8?47:34):(camera.aspect<.8?50:40);
    camera.updateProjectionMatrix();
    renderer.setSize(width,height);
  }
  function aim(now){
    const portrait=width/height<.8;
    const vFov=camera.fov*Math.PI/180;
    const tangent=Math.tan(vFov/2)*camera.aspect;
    if(phase==='lit'||phase==='staging'){
      const touchDistance=portrait?Math.max(6.1,1.90/tangent+.25):Math.max(7.35,3.25/tangent+.25);
      const radius=Math.min(roomShell.front-.5,(fingerScreen()?touchDistance:Math.max(9.6,4.3/tangent+.22))*zoom*1.04);
      const age=Math.max(0,(now-reveal)/1000);
      const glide=reduce||phase==='staging'||fingerScreen()?0:.10*Math.sin(age*.64);
      const turnLimit=Math.asin(Math.min(.99,(roomShell.halfWidth-.48)/radius));
      const a=T.MathUtils.clamp(yaw+glide+(portrait?.025:.092),-turnLimit,turnLimit);
      goalLook.set(-.05,fingerScreen()?(portrait?2.52:2.61):(portrait?2.46:2.53),-.27);
      const viewHeight=T.MathUtils.clamp((portrait?4.12:4.48)+pitch*radius,1.8,roomShell.ceiling-.49);
      goalEye.set(Math.sin(a)*radius,viewHeight,Math.cos(a)*radius);
    } else {
      goalLook.set(0,2.07,.25);
      goalEye.set(0,3.21,Math.max(fingerScreen()?4.12:4.54,1.16/tangent+.46));
    }
  }
  function stop(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(drag.moved)ignoreClick=performance.now()+270;
    drag=null;
  }
  host.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'||phase!=='lit'||!e.isPrimary||e.button!==0||e.target.closest('#sound'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};
  });
  host.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<7)return;
    if(!drag.moved){drag.moved=true;host.setPointerCapture(e.pointerId)}
    yaw=T.MathUtils.clamp(drag.yaw-dx*.006,-.59,.59);
    pitch=T.MathUtils.clamp(drag.pitch+dy*.003,-.15,.20);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture','pointerleave']) host.addEventListener(name,stop);
  host.addEventListener('wheel',e=>{
    if(phase!=='lit')return;
    e.preventDefault();zoom=T.MathUtils.clamp(zoom+Math.sign(e.deltaY)*.06,.75,1.22);
  },{passive:false});
  const fingers=new Map();
  let pinch=null,touchMoved=false,lastTouch=-Infinity,velocityX=0,velocityY=0;
  const touchGap=()=>{
    const [a,b]=fingers.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  };
  host.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||phase!=='lit'||e.target.closest('#sound')||fingers.size>=2)return;
    const now=performance.now();
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,originX:e.clientX,originY:e.clientY,time:now});
    lastTouch=now;
    velocityX=velocityY=0;
    if(fingers.size===1){touchMoved=false;ignoreClick=0;return}
    touchMoved=true;
    pinch={zoom,gap:Math.max(12,touchGap())};
    for(const id of fingers.keys())host.setPointerCapture(id);
  });
  host.addEventListener('pointermove',e=>{
    const finger=fingers.get(e.pointerId);
    if(!finger)return;
    const now=performance.now();
    if(pinch){
      Object.assign(finger,{x:e.clientX,y:e.clientY,time:now});
      zoom=T.MathUtils.clamp(pinch.zoom*pinch.gap/Math.max(12,touchGap()),.72,1.52);
      return;
    }
    if(!touchMoved&&Math.hypot(e.clientX-finger.originX,e.clientY-finger.originY)<4)return;
    if(!touchMoved){touchMoved=true;host.setPointerCapture(e.pointerId)}
    const dx=-(e.clientX-finger.x)*.0048,dy=(e.clientY-finger.y)*.0034;
    const elapsed=Math.max(9,now-finger.time);
    yaw=T.MathUtils.clamp(yaw+dx,-.72,.72);
    pitch=T.MathUtils.clamp(pitch+dy,-.15,.20);
    velocityX=T.MathUtils.clamp(dx/elapsed*.68+velocityX*.32,-.004,.004);
    velocityY=T.MathUtils.clamp(dy/elapsed*.68+velocityY*.32,-.002,.002);
    Object.assign(finger,{x:e.clientX,y:e.clientY,time:now});
  });
  function endTouch(e){
    const finger=fingers.get(e.pointerId);
    if(!finger)return;
    fingers.delete(e.pointerId);
    if(touchMoved)ignoreClick=performance.now()+290;
    if(pinch||e.type!=='pointerup'||performance.now()-finger.time>90)velocityX=velocityY=0;
    pinch=null;
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture','pointerleave']){
    host.addEventListener(name,endTouch);
  }

  function locate(){
    const scale=height/(2*Math.tan(camera.fov*Math.PI/360));
    for(const o of objects){
      const live=o.alive&&(o.kind==='candle'?phase==='dark':phase==='lit');
      if(!live){o.button.hidden=true;continue}
      vector.set(...o.offset);
      o.obj.localToWorld(vector);
      projected.copy(vector).project(camera);
      const distance=-vector.applyMatrix4(camera.matrixWorldInverse).z;
      o.button.hidden=distance<=0||Math.abs(projected.x)>1.04||Math.abs(projected.y)>1.04;
      if(o.button.hidden)continue;
      o.button.style.zIndex=String(Math.max(0,Math.round(600-distance*16))+(o===cardTarget?100:0));
      o.button.style.left=(projected.x+1)*width/2+'px';
      o.button.style.top=(1-projected.y)*height/2+'px';
      o.button.style.width=Math.max(o.kind==='candle'?32:37,o.w*scale/distance*(o.obj===pictureWall?.66:1))+'px';
      o.button.style.height=Math.max(42,o.h*scale/distance)+'px';
    }
  }
  const revealCurtain=$('reveal-curtain');
  function revealRoom(){
    phase='lighting';
    $('hint').hidden=true;
    revealCurtain.classList.add('covering');
    setTimeout(()=>{
      if(slowFrames>=6&&pixelRatio>1){
        pixelRatio=1;
        renderer.setPixelRatio(pixelRatio);
      }
      phase='staging';
      room.visible=true;
      key.shadow.needsUpdate=!wideShotReady;
      aim(performance.now());
      eye.copy(goalEye);
      look.copy(goalLook);
      // Present the wide shot behind the curtain before fading it away.
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        phase='lit';
        reveal=performance.now();
        revealCurtain.classList.remove('covering');
      }));
    },reduce?0:260);
  }

  function frame(now){
    requestAnimationFrame(frame);
    const dt=last?Math.min(65,now-last):16;last=now;
    if(document.hidden)return;
    if(phase==='dark')slowFrames=dt>25?slowFrames+1:Math.max(0,slowFrames-1);
    if(phase==='lit'&&pixelRatio>.85){
      slowFrames=dt>25?slowFrames+1:Math.max(0,slowFrames-2);
      if(slowFrames>=8){
        pixelRatio=Math.max(.85,pixelRatio-.15);
        renderer.setPixelRatio(pixelRatio);
        slowFrames=0;
      }
    }
    if(phase==='lit'&&!reduce&&!fingers.size){
      yaw=T.MathUtils.clamp(yaw+velocityX*dt,-.72,.72);
      pitch=T.MathUtils.clamp(pitch+velocityY*dt,-.15,.20);
      const decay=Math.exp(-dt/115);
      velocityX*=decay;velocityY*=decay;
    }
    const usingTouch=fingers.size>0||now-lastTouch<1400;
    const t=now/1000, lerp=reduce?1:1-Math.exp(-dt/(usingTouch?95:250));
    aim(now);eye.lerp(goalEye,lerp);look.lerp(goalLook,lerp);
    camera.position.copy(eye);camera.lookAt(look);camera.updateMatrixWorld();
    const p=phase==='staging'||phase==='lit'?1:0;
    pictureLamp.intensity=p*12;giftLamp.intensity=p*13;
    hemi.intensity=p*1.66;key.intensity=p*111;fill.intensity=phase==='lighting'?.025:.16+.12*p;
    for(let i=0;i<candles.length;i++){
      const candle=candles[i];
      if(candle.fire.visible&&!reduce){candle.fire.scale.y=1+.135*Math.sin(t*18+i);candle.light.intensity=2.45+.22*Math.sin(t*13+i)}
    }
    for(let i=smokes.length-1;i>=0;i--){
      const item=smokes[i],age=(now-item.start)/760;
      if(age>=1){item.puff.removeFromParent();item.puff.material.dispose();smokes.splice(i,1);continue}
      item.puff.visible=!reduce;
      item.puff.position.set(Math.sin(age*4)*age*.13,item.h+.06+age*.53,0);
      item.puff.scale.setScalar(.039+age*.11);item.puff.material.opacity=.25*(1-age);
    }
    if(room.visible){
      bulbs.forEach((b,i)=>{b.visible=p>i/39});
      lid.rotation.x+=((giftOpen?-1.23:0)-lid.rotation.x)*lerp;
      const elapsed=now-giftOpenedAt;
      const lift=!giftOpen?0:reduce?1:T.MathUtils.clamp((elapsed-235)/590,0,1);
      const rise=1-(1-lift)**3;
      giftCard.visible=giftOpen&&lift>0;
      giftCard.position.y=.46+.63*rise;
      giftCard.rotation.x=-.14*(1-rise);
      cardTarget.alive=giftOpen&&lift>=1;
      if(letterOpen&&!panel.open)resetEnvelope();
      if(letterStart!==null){
        const age=now-letterStart;
        const flapProgress=T.MathUtils.clamp(age/350,0,1);
        hinge.rotation.x=-2.18*(1-(1-flapProgress)**3);
        const slide=T.MathUtils.clamp((age-210)/520,0,1);
        const rise=1-(1-slide)**3;
        paper.visible=slide>0;
        paper.position.y=.027+.19*rise;
        paper.position.z=-.013+.24*rise;
        paper.rotation.x=-.44*rise;
        if(age>=780&&!panel.open){
          letterStart=null;
          letterOpen=true;
          show('letter');
        }
      }
      if(!reduce){
        toys.forEach(({t:toy,y,turn},i)=>{
          toy.position.y=y+Math.max(0,Math.sin(t*1.8-i*1.21))**3*.098;
          toy.rotation.y=turn+.11*Math.sin(t*1.34+i);
        });
        frames.forEach((f,i)=>{f.rotation.z=f.userData.restAngle+.08*Math.sin(t*1.7+i*.8);f.rotation.y=.13*Math.sin(t*1.1+i)});
        stems.forEach(({flower,lean},i)=>{flower.rotation.z=lean+.07*Math.sin(t*1.8+i*.89)});
        const age=Math.max(0,(now-reveal)/1000);
        for(let i=0;i<dustCount;i++){
          dustPositions[i*3]=Math.sin(i*79.9)*4.7+.18*Math.sin(t*.9+i);
          dustPositions[i*3+1]=.11+((i*.831)%4.9+age*(.12+(i%7)*.018))%4.8;
          dustPositions[i*3+2]=-.5+Math.cos(i*43.8)*2.6+.12*Math.cos(t*.7+i);
        }
        dustGeometry.attributes.position.needsUpdate=true;
        dust.material.opacity=p*.67;
        balloon.rotation.z=.037*Math.sin(t*1.31);
        floatingBalloons.forEach((b,i)=>{
          b.rotation.z=.035*Math.sin(t*1.12+i*1.8);
          b.rotation.x=.024*Math.cos(t*1.43+i);
        });
      }
    }
    if(room.visible&&!reduce){
      room.updateMatrixWorld();
      for(const {batch,entries} of movingBatches)updateInstances(batch,entries);
    }
    renderer.render(scene,camera);locate();
  }
  // Group the room's repeated rounded shapes while keeping their animated parents.
  const movingGroups=new Set([
    ...toys.map(({t})=>t),...stems.map(({flower})=>flower),...frames,
    balloon,...floatingBalloons,lid,hinge,paper
  ]);
  const individualBulbs=new Set(bulbs);
  const batchesByMaterial=new Map();
  room.updateMatrixWorld(true);
  room.traverse(part=>{
    if(!part.isMesh||part.geometry!==sphere||individualBulbs.has(part))return;
    let moving=false;
    for(let ancestor=part.parent;ancestor&&ancestor!==room;ancestor=ancestor.parent){
      if(movingGroups.has(ancestor)){moving=true;break}
    }
    const key=[part.material.id,part.castShadow,part.receiveShadow,moving].join(':');
    if(!batchesByMaterial.has(key))batchesByMaterial.set(key,{moving,parts:[]});
    batchesByMaterial.get(key).parts.push(part);
  });
  const movingBatches=[];
  const instancePose=new T.Matrix4();
  function updateInstances(batch,entries){
    entries.forEach(({parent,local},i)=>{
      instancePose.multiplyMatrices(parent.matrixWorld,local);
      batch.setMatrixAt(i,instancePose);
    });
    batch.instanceMatrix.needsUpdate=true;
  }
  for(const {moving,parts} of batchesByMaterial.values()){
    if(parts.length<2)continue;
    const sample=parts[0];
    const batch=new T.InstancedMesh(sphere,sample.material,parts.length);
    batch.castShadow=sample.castShadow;
    batch.receiveShadow=sample.receiveShadow;
    batch.frustumCulled=!moving;
    if(moving)batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const entries=parts.map(part=>({parent:part.parent,local:part.matrix.clone()}));
    updateInstances(batch,entries);
    for(const part of parts)part.removeFromParent();
    room.add(batch);
    if(moving)movingBatches.push({batch,entries});
  }

  resize();aim(0);eye.copy(goalEye);look.copy(goalLook);
  window.addEventListener('resize',resize);
  requestAnimationFrame(frame);
  // Prepare GPU programs and the room's fixed shadow map before turning on the lights.
  requestAnimationFrame(()=>{
    if(phase!=='door')return;
    const previewCamera=camera.clone();
    previewCamera.position.set(.95,4.48,10.6);
    previewCamera.lookAt(-.05,2.53,-.27);
    room.visible=true;
    key.shadow.needsUpdate=true;
    try {
      renderer.render(scene,previewCamera);
      wideShotReady=true;
    } finally {
      room.visible=false;
    }
  });

  $('door').onclick=()=>{
    $('door').disabled=true;
    $('entry').classList.add('opening');
    try{music(true)}catch(error){console.warn(error)}
    setTimeout(()=>{
      $('entry').hidden=true;$('sound').hidden=false;$('hint').hidden=false;phase='dark';
    },reduce?0:1260);
  };
}
try {
  build(window.THREE);
} catch(error) {
  $('door').onclick=()=>{
    $('entry').hidden=true;
    $('hint').textContent='Trình duyệt không mở được cảnh 3D.';
    $('hint').hidden=false;
  };
  console.warn(error);
}
