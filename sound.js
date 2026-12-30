// Retro sound effects, all made in code. Change the numbers in SFX to retune them.
// Browsers only allow sound after the first click or key press, so it starts there.
let audio,out,hiss,loud=true
try{loud=localStorage.lakeSound!=='off'}catch{}
function wake(){
 if(!loud)return
 if(!audio){
  audio=new (window.AudioContext||window.webkitAudioContext)()
  const soft=audio.createBiquadFilter();soft.type='lowpass';soft.frequency.value=5200
  out=audio.createGain();out.gain.value=.8;out.connect(soft).connect(audio.destination)
  hiss=audio.createBuffer(1,audio.sampleRate*.3,audio.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 }
 if(audio.state==='suspended')audio.resume()
}
addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true)
function env(vol,len,at){const g=audio.createGain(),t=audio.currentTime+at;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(out);return g}
// A note that can slide from one pitch to another.
function slide(from,to,len=.12,vol=.05,type='square',at=0){
 if(!loud||!audio)return
 const o=audio.createOscillator(),t=audio.currentTime+at;o.type=type
 o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len)
 o.connect(env(vol,len,at));o.start(t);o.stop(t+len+.02)}
const tone=(hz,len=.12,vol=.04)=>slide(hz,hz,len,vol)
function puff(pitch,len,vol){
 if(!loud||!audio)return
 const n=audio.createBufferSource(),f=audio.createBiquadFilter();n.buffer=hiss;f.type='bandpass';f.frequency.value=pitch
 n.connect(f).connect(env(vol,len,0));n.start();n.stop(audio.currentTime+len)}
let foot=0
const SFX={
 step(){foot^=1;puff(foot?900:650,.05,.16);slide(foot?190:150,foot?120:95,.055,.07,'triangle')},
 jump(){slide(260,820,.2,.055)},
 land(){puff(320,.09,.3);slide(150,70,.09,.12,'triangle')},
 kick(run=1){puff(500,.06,.35);slide(240+run*35,420+run*50,.1,.05)},
 bounce(){slide(170,90,.06,.08,'triangle')},
 open(){[392,494,587,784].forEach((n,i)=>slide(n,n,.09,.04,'square',i*.055))},
 close(){[587,440,330].forEach((n,i)=>slide(n,n,.08,.035,'square',i*.05))},
 lamp(on){slide(on?500:700,on?1000:350,.09,.04)},
 boat(){slide(196,196,.35,.06,'triangle');slide(247,247,.35,.05,'triangle')},
 time(i){[0,4,7].forEach((s,k)=>slide((330-i*28)*2**(s/12),(330-i*28)*2**(s/12),.16,.035,'triangle',k*.07))}}
