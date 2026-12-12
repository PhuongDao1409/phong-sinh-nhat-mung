'use strict';
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// Set to false when editing is finished to restore the password and opening scenes.
const DEMO_START_AT_LETTER=false;
const input=$('pin');
const intro=['Hôm nay là sinh nhật của em…','Anh có một món quà nhỏ dành cho em.'];
let current='lock',line=0,typing=0,letterReady=false;
function scene(id,focus){
  current=id;
  document.body.classList.toggle('viewing-album',id==='album'||id==='chase');
  document.body.classList.toggle('viewing-opening',['lock','intro','cake'].includes(id));
  for(const part of document.querySelectorAll('.scene'))part.hidden=part.id!==id;
  window.scrollTo(0,0);
  if(focus)$(focus).focus({preventScroll:true});
}
for(const key of ['1','2','3','4','5','6','7','8','9','Xóa','0','⌫']){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=key;
  if(key==='⌫')button.setAttribute('aria-label','Xóa chữ số cuối');
  button.onclick=()=>{
    if(key==='Xóa')input.value='';
    else if(key==='⌫')input.value=input.value.slice(0,-1);
    else if(input.value.length<8)input.value+=key;
    $('error').textContent='';
  };
  $('keys').append(button);
}
input.oninput=()=>{
  input.value=input.value.replace(/[^0-9]/g,'').slice(0,8);
  $('error').textContent='';
};
$('unlock').onsubmit=event=>{
  event.preventDefault();
  if(input.value!=='14122007'){
    $('error').textContent='Ngày sinh chưa đúng. Em thử lại nhé.';
    return;
  }
  $('line').textContent=intro[0];
  scene('intro','next');
};
$('next').onclick=()=>{
  if(++line===intro.length){scene('cake','read');return}
  $('line').textContent=intro[line];
};
$('portrait').src='assets/thiep/anh-ben-thu.jpg';
$('portrait').alt='Hai đứa bên nhau trên ghế băng';
const cardLetter={
  title:'Gửi em bé yêu của anh! ❤️',
  paragraphs:[
    'Vậy là anh lại có thêm một ngày thật đặc biệt để yêu thương và dành những điều tốt đẹp nhất cho em rồi.',
    'Nhìn lại khoảng thời gian hai đứa bên nhau, anh thấy mình đã có thật nhiều kỷ niệm đẹp. Từ những buổi hẹn hò, những chuyến đi chơi, những lần chụp ảnh cùng nhau, cho đến những cuộc gọi mỗi tối với đủ trò ngốc nghếch của hai đứa. Có những khoảnh khắc tưởng chừng rất bình thường, nhưng đối với anh lại đáng yêu và đáng nhớ vô cùng.',
    'Chúng mình cũng đã trải qua những ngày không mấy vui vẻ, có những lúc tưởng chừng chẳng thể bước tiếp cùng nhau. Nhưng thật vui vì đến hôm nay, anh vẫn được gọi em là em bé của anh, vẫn được yêu em và cùng em đón tuổi mới.',
    'Bước sang tuổi mới, anh mong em bé của anh luôn xinh đẹp, vui vẻ, khỏe mạnh và đạt được những điều mà em mong muốn. Cứ tự tin làm những điều em thích, sống thật hạnh phúc và luôn giữ nụ cười đáng yêu ấy nhé.',
    'Còn về hai đứa mình, anh mong chúng mình sẽ yêu nhau bằng một tình yêu bình yên hơn, trưởng thành hơn, biết lắng nghe, thấu hiểu và trân trọng nhau nhiều hơn. Anh muốn cùng em đi thêm thật nhiều nơi, lưu giữ thêm thật nhiều bức ảnh và tạo nên thật nhiều kỷ niệm đẹp nữa.',
    'Cảm ơn em vì đã xuất hiện trong cuộc sống của anh, vì đã cho anh những kỷ niệm đẹp và vì hôm nay chúng mình vẫn có nhau.',
    'Chúc mừng sinh nhật em bé yêu của anh!',
    'Mong rằng không chỉ sinh nhật năm nay, mà thật nhiều sinh nhật sau này, anh vẫn sẽ là người được chuẩn bị những bất ngờ nhỏ nhỏ và nói lời chúc mừng sinh nhật đến em.',
    'Yêu em bé nhiều nhiều, thương em bé thật nhiềuuu! ❤️',
    '(À mà em chỉ được yêu mình anh thuiii đấy, anh cũng chỉ yêu mình em thuiii! 🤭💕)'
  ]
};
$('letter-title').textContent=cardLetter.title;
$('signature').src=birthday.letter.signatureImage;
const lines=cardLetter.paragraphs;
function finishLetter(){
  clearTimeout(typing);
  letterReady=true;
  $('words').replaceChildren(...lines.map((value,index)=>paragraph(value,index)));
  $('signature').hidden=false;
  $('skip').hidden=true;
  $('gift').hidden=false;
}
function paragraph(value,index){
  const p=document.createElement('p');
  if(index===6)p.style.fontWeight='700';
  if(index===9)p.style.fontStyle='italic';
  p.textContent=value;
  return p;
}
function readLetter(){
  prepareAlbumAssets();
  scene('letter',letterReady?'gift':'skip');
  if(letterReady)return;
  if(reduce||!lines.length){finishLetter();return}
  const splitter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('vi',{granularity:'grapheme'}):null;
  const letters=lines.map(value=>splitter?Array.from(splitter.segment(value),item=>item.segment):Array.from(value));
  const nodes=lines.map((_,index)=>paragraph('',index));
  $('words').replaceChildren(...nodes);
  let row=0,col=0;
  function step(){
    if(current!=='letter')return;
    for(let i=0;i<4&&row<letters.length;i++){
      if(col>=letters[row].length){row++;col=0;continue}
      nodes[row].textContent+=letters[row][col++];
    }
    if(row===letters.length)finishLetter();
    else typing=setTimeout(step,16);
  }
  typing=setTimeout(step,260);
}
$('read').onclick=readLetter;
$('skip').onclick=finishLetter;
$('back').onclick=readLetter;

const dialog=$('memory'),space=$('space'),items=[];
const wishes=[
  'Chúc em tuổi mới bình an',
  'Cảm ơn em vì những kỉ niệm',
  'Mong em luôn vui vẻ',
  'Happy Birthday, Nguyễn Mừng',
  'Một nhành tulip dành cho em',
  'Tuổi mới, mong em cười nhiều hơn nhé',
  'Có em, ngày bình thường cũng hóa thơ',
  'Mong đời dịu dàng với em như anh muốn',
  'Thương em, qua cả những ngày không nắng',
  'Thêm một tuổi, thêm nhiều ngày bên nhau'
];
const extraMemories=[
  {
    "src": "assets/thiep/anh-09.jpg",
    "title": "",
    "alt": "Hai đứa call video",
    "text": "Hai đứa ngốc nghếch, cứ gặp nhau là lại bày trò. Yêu cái sự ngốc nghếch này ghê!"
  },
  {
    "src": "assets/thiep/anh-10.jpg",
    "title": "",
    "alt": "Bé yêu nháy mắt",
    "text": "Em bé nhà ai mà đáng yêu thế nhờ? À quên, em bé nhà anhhh."
  },
  {
    "src": "assets/thiep/anh-11.jpg",
    "title": "",
    "alt": "Cô bé đeo kính",
    "text": "Xinh thế này thì bảo sao anh cứ mê em mãi thôiii."
  },
  {
    "src": "assets/thiep/anh-12.jpg",
    "title": "",
    "alt": "Em bé giấu mặt",
    "text": "Một cục đáng yêu biết giận dỗi, biết làm nũng và biết khiến anh thương thật nhiều."
  },
  {
    "src": "assets/thiep/anh-13.jpg",
    "title": "",
    "alt": "Hai tay ôm má",
    "text": "Chiếc em bé mà anh chỉ muốn ôm vào lòng rồi thơm cho một cái."
  },
  {
    "src": "assets/thiep/anh-14.jpg",
    "title": "",
    "alt": "Cận mặt em",
    "text": "Chẳng hiểu sao nhìn em bao nhiêu lần rồi mà anh vẫn thấy rung động."
  },
  {
    "src": "assets/thiep/anh-15.jpg",
    "title": "",
    "alt": "Em trên sân khấu",
    "text": "Cứ tự tin tỏa sáng và làm những điều em thích nhé. Anh luôn tự hào về em."
  },
  {
    "src": "assets/thiep/anh-16.jpg",
    "title": "",
    "alt": "Hai đứa đội mũ đôi",
    "text": "Hai đứa mình cũng đẹp đôi phết đấy chứ, bé yêu nhỉ?"
  },
  {
    "src": "assets/thiep/anh-17.jpg",
    "title": "",
    "alt": "Hai đứa ngồi bên nhau",
    "text": "Em nhìn vào máy ảnh, còn anh thì mải nhìn người anh yêu."
  },
  {
    "src": "assets/thiep/anh-18.jpg",
    "title": "",
    "alt": "Em chơi thú nhún",
    "text": "Thêm tuổi mới rồi nhưng cứ làm em bé đáng yêu như thế này cũng được nhá."
  },
  {
    "src": "assets/thiep/anh-19.jpg",
    "title": "",
    "alt": "Call video trước khi ngủ",
    "text": "Anh thích những buổi tối bình thường như thế, được nhìn em, nghe giọng em rồi chúc em ngủ ngon."
  },
  {
    "src": "assets/thiep/anh-20.jpg",
    "title": "",
    "alt": "Anh cầm bó hoa",
    "text": "Hoa dành cho em, còn tình yêu và những điều dịu dàng nhất anh cũng muốn dành cho em."
  },
  {
    "src": "assets/thiep/anh-21.jpg",
    "title": "",
    "alt": "Em đeo kính gọng vàng",
    "text": "Càng ngắm càng xinh, càng nhìn càng mê, càng yêu lại càng thương."
  },
  {
    "src": "assets/thiep/anh-22.jpg",
    "title": "",
    "alt": "Em đứng trong bếp",
    "text": "Anh mong sau này hai đứa sẽ có thật nhiều khoảnh khắc bình dị như thế. Cùng nấu ăn, cùng chăm sóc nhau và cứ thế bình yên mà yêu nhau. ❤️"
  }
];
const memories=[...birthday.photos,...birthday.wallPhotos,...extraMemories];
let yaw=0,pitch=0,drag=null,ignoreUntil=0,frame=0,start=0;
let albumAssetsReady=null,albumLayout=null,burstInProgress=false;
const albumImages=[];
function addItem(content,index,photo){
  const wrap=document.createElement('div');
  wrap.className='orbit';
  wrap.append(content);
  space.append(wrap);
  items.push({wrap,index,photo});
}
memories.forEach((photo,index)=>{
  const button=document.createElement('button');
  const img=document.createElement('img');
  button.type='button';
  button.setAttribute('aria-label','Mở ảnh '+(index+1));
  img.src=photo.src;
  img.decoding='async';
  img.alt=photo.alt;
  img.draggable=false;
  albumImages.push(img);
  button.append(img);
  button.onclick=event=>{
    if(burstInProgress)return;
    if(event.detail&&performance.now()<ignoreUntil)return;
    $('memory-image').src=photo.src;
    $('memory-image').alt=photo.alt;
    $('memory-title').textContent=photo.title;
    $('memory-text').textContent=photo.text;
    const heading=$('memory-title');
    heading.hidden=!photo.title;
    if(photo.title){
      dialog.setAttribute('aria-labelledby','memory-title');
      dialog.removeAttribute('aria-label');
    }else{
      dialog.removeAttribute('aria-labelledby');
      dialog.setAttribute('aria-label',photo.alt);
    }
    dialog.showModal();
  };
  addItem(button,index,true);
});
wishes.forEach((wish,index)=>{
  const span=document.createElement('span');
  span.className='wish';
  span.textContent=wish;
  addItem(span,index,false);
});
for(let index=0;index<36;index++){
  const heart=document.createElement('span');
  heart.className='rain-heart';
  heart.textContent='♥';
  heart.setAttribute('aria-hidden','true');
  addItem(heart,index,false);
  items[items.length-1].heart=true;
}
function prepareAlbumAssets(){
  if(albumAssetsReady)return albumAssetsReady;
  let index=0;
  async function decodeNext(){
    while(index<albumImages.length){
      const img=albumImages[index++];
      if(typeof img.decode==='function')try{await img.decode()}catch{}
    }
  }
  albumAssetsReady=Promise.allSettled([decodeNext(),decodeNext()]);
  return albumAssetsReady;
}
function updateAlbumLayout(){
  const w=space.clientWidth,h=space.clientHeight;
  const photoSize=w<600?Math.min(110,Math.max(86,w*.24)):Math.min(160,Math.max(124,w*.125));
  space.style.setProperty('--photo-size',photoSize+'px');
  space.style.setProperty('--wish-size',Math.min(20,Math.max(14,w*.018))+'px');
  albumLayout={w,h,spread:Math.min(w*.39,h*.7,520),depth:Math.min(w*.24,190),f:Math.max(w*.8,360)};
}
function albumPose(item,t){
  const {index,photo,heart}=item,{w,h,spread,depth,f}=albumLayout;
  const count=photo?memories.length:heart?36:wishes.length;
  const a=index*2.39996+yaw+(photo?.2:heart?2.4:1.2)+t*.06;
  const z=Math.cos(a)*depth;
  const band=reduce?((index*37)%89)/100+.05:((index/count+(photo?0:heart?.37:.052)+t/(photo?24:heart?32:29))%1);
  const scale=(heart?.7:1)/(1-z/f);
  const x=w/2+Math.sin(a)*spread*scale,y=h*(.05+band*.90)-z*Math.sin(pitch);
  return{
    transform:'translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%,-50%) scale('+scale.toFixed(4)+')',
    opacity:reduce?1:Math.max(.08,Math.min(heart?.5:1,band*11,(1-band)*11)),
    z:Math.round(250+z)+(photo?10:heart?-40:-20)
  };
}
function applyAlbumPose(item,pose){
  item.wrap.style.transform=pose.transform;
  if(item.lastOpacity!==pose.opacity){item.wrap.style.opacity=String(pose.opacity);item.lastOpacity=pose.opacity}
  if(item.lastZ!==pose.z){item.wrap.style.zIndex=String(pose.z);item.lastZ=pose.z}
}
function render(now){
  if(current!=='album'||burstInProgress)return;
  if(!albumLayout)updateAlbumLayout();
  const t=reduce?0:(now-start)/1000;
  for(const item of items)applyAlbumPose(item,albumPose(item,t));
  frame=requestAnimationFrame(render);
}
async function openAlbumBurst(origin){
  if(burstInProgress)return;
  burstInProgress=true;
  cancelAnimationFrame(frame);
  // Decoding starts during the letter; a slow image must not block the reveal indefinitely.
  await Promise.race([prepareAlbumAssets(),new Promise(resolve=>setTimeout(resolve,400))]);
  scene('album','space');
  updateAlbumLayout();
  const area=space.getBoundingClientRect();
  const from='translate3d('+(origin.x-area.left).toFixed(2)+'px,'+(origin.y-area.top).toFixed(2)+'px,0) translate(-50%,-50%) scale(.12)';
  const animations=[],poses=[];
  for(const item of items){
    const pose=albumPose(item,0);
    applyAlbumPose(item,pose);
    poses.push({item,pose});
  }
  for(const {item,pose} of poses){
    if(!reduce&&typeof item.wrap.animate==='function'){
      const animation=item.wrap.animate([
        {transform:from,opacity:0},
        {transform:pose.transform,opacity:pose.opacity}
      ],{duration:1550-item.index*8,delay:item.index*8,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
      animations.push(animation.finished);
    }
  }
  await Promise.allSettled(animations);
  burstInProgress=false;
  if(current!=='album')return;
  // The orbit starts at the exact pose where the compositor animation ended.
  start=performance.now();
  render(start);
}
window.addEventListener('resize',()=>{if(current==='album')updateAlbumLayout()});
$('gift').onclick=()=>{
  scene('album','space');
  cancelAnimationFrame(frame);
  start=performance.now();
  render(start);
};
space.addEventListener('pointerdown',event=>{
  if(burstInProgress)return;
  if(!event.isPrimary||event.button!==0)return;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,yaw,pitch,moved:false};
});
space.addEventListener('pointermove',event=>{
  if(drag?.id!==event.pointerId)return;
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<7)return;
  if(!drag.moved){drag.moved=true;space.setPointerCapture(event.pointerId)}
  yaw=drag.yaw+dx*.009;
  pitch=Math.max(-.60,Math.min(.60,drag.pitch+dy*.006));
});
function stop(event){
  if(drag?.id!==event.pointerId)return;
  if(drag.moved)ignoreUntil=performance.now()+320;
  drag=null;
}
for(const event of ['pointerup','pointercancel','lostpointercapture','pointerleave'])space.addEventListener(event,stop);
space.addEventListener('keydown',event=>{
  if(burstInProgress)return;
  if(event.target!==space)return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();
    yaw+=event.key==='ArrowLeft'?-.28:.28;
  }
});
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
if(DEMO_START_AT_LETTER)readLetter();
