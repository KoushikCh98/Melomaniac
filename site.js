const $=s=>document.querySelector(s),nav=$('nav'),menu=$('#menu'),play=$('#play'),wave=$('.wave')
function toggle(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.textContent=open?'×':'☰'}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
nav.onclick=()=>toggle(false)
document.onkeydown=e=>{if(e.key==='Escape')toggle(false)}
for(let i=0;i<112;i++){
 const bar=document.createElement('i')
 bar.style.height=8+Math.abs(Math.sin(i*.27)*Math.cos(i*.11))*(42+45*Math.random())+'%'
 wave.append(bar)
}
let bpm=90,ctx,timer,count=0
function tick(){
 const tone=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
 tone.frequency.value=count++%4===0?1250:820
 gain.gain.setValueAtTime(.22,t)
 gain.gain.exponentialRampToValueAtTime(.0001,t+.055)
 tone.connect(gain).connect(ctx.destination);tone.start(t);tone.stop(t+.06)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)wave.animate([{transform:'scaleY(1.35)'},{transform:'scaleY(1)'}],180)
 timer=setTimeout(tick,60000/bpm)
}
function stop(){clearTimeout(timer);timer=null;count=0;play.textContent='▶';play.setAttribute('aria-label','Start metronome')}
play.onclick=()=>{
 if(timer)return stop()
 ctx??=new AudioContext();ctx.resume();tick();play.textContent='Ⅱ';play.setAttribute('aria-label','Stop metronome')
}
function adjust(delta){bpm=Math.max(30,Math.min(240,bpm+delta));$('output').value=bpm+' BPM'}
$('#minus').onclick=()=>adjust(-5)
$('#plus').onclick=()=>adjust(5)
document.onvisibilitychange=()=>{if(document.hidden)stop()}
const strip=$('#strip'), slides=[...strip.children], pause=$('#pause')
let current=0, auto=!matchMedia('(prefers-reduced-motion: reduce)').matches, interval, startX
function move(step){
 current=(current+step+slides.length)%slides.length
 strip.style.transform='translateX('+(-100*current)+'%)'
 slides.forEach((img,i)=>img.setAttribute('aria-hidden',i!==current))
 $('#position').textContent=(current+1)+' / '+slides.length
}
function schedule(){
 clearInterval(interval)
 pause.textContent=auto?'Ⅱ':'▶'
 pause.setAttribute('aria-label',auto?'Pause slideshow':'Play slideshow')
 if(auto)interval=setInterval(()=>{if(!document.hidden)move(1)},5000)
}
function manual(step){move(step);auto=false;schedule()}
$('#prev').onclick=()=>manual(-1)
$('#next').onclick=()=>manual(1)
pause.onclick=()=>{auto=!auto;schedule()}
strip.ontouchstart=e=>startX=e.touches[0].clientX
strip.ontouchend=e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45)manual(dx<0?1:-1)}
schedule()
