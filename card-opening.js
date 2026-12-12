'use strict';
const slots=$('date-slots');
for(let i=0;i<8;i++){
  const digit=document.createElement('span');digit.className='date-digit';
  slots.append(digit);
}
function syncDate(){
  Array.from(slots.children).forEach((digit,index)=>{
    digit.textContent=input.value[index]||'·';
    digit.classList.toggle('filled',index<input.value.length);
    digit.classList.toggle('active',index===input.value.length);
  });
  input.removeAttribute('aria-invalid');
}
input.addEventListener('input',syncDate);
$('keys').addEventListener('click',syncDate);
syncDate();
for(let i=0;i<15;i++){
  const heart=document.createElement('span');heart.textContent=i%3?'·':'♡';
  heart.style.setProperty('--x',(4+Math.random()*92)+'%');
  heart.style.setProperty('--size',(8+Math.random()*8)+'px');
  heart.style.setProperty('--duration',(18+Math.random()*15)+'s');
  heart.style.setProperty('--delay',(-Math.random()*30)+'s');
  $('opening-dust').append(heart);
}
let openingBusy=false;
const openingLines=['Hôm nay là ngày của em.','Anh có một điều nhỏ muốn dành tặng…'];
$('unlock').onsubmit=event=>{
  event.preventDefault();
  if(openingBusy)return;
  syncDate();
  if(input.value!=='14122007'){
    $('error').textContent='Ngày sinh chưa đúng. Em thử lại nhé.';
    input.setAttribute('aria-invalid','true');
    $('lock').classList.remove('is-wrong');void $('lock').offsetWidth;
    $('lock').classList.add('is-wrong');return;
  }
  openingBusy=true;
  $('lock').classList.remove('is-wrong');
  $('lock').classList.add('is-unlocking');
  setTimeout(()=>{
    line=0;$('line').textContent=openingLines[0];
    scene('intro','next');openingBusy=false;
  },reduce?0:680);
};
$('next').onclick=()=>{
  if(++line===openingLines.length){scene('cake');return}
  $('line').textContent=openingLines[line];
  if(!reduce)$('line').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:650,easing:'ease-out'});
};
const birthdayCandles=Array.from(document.querySelectorAll('.birthday-candle'));
let candlesOut=0;
for(const candle of birthdayCandles){
  candle.onclick=()=>{
    if(candle.classList.contains('is-out'))return;
    candle.classList.add('is-out');candle.setAttribute('aria-pressed','true');
    if(++candlesOut!==birthdayCandles.length)return;
    $('candle-hint').textContent='Một lá thư đang chờ em.';
    $('read').hidden=false;$('read').disabled=false;
    $('read').focus({preventScroll:true});
    $('read').scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'});
  };
}
$('read').onclick=()=>{
  if(candlesOut!==birthdayCandles.length||openingBusy)return;
  openingBusy=true;$('read').disabled=true;
  $('read').classList.add('is-opening');
  setTimeout(()=>{openingBusy=false;readLetter()},reduce?0:1050);
};
