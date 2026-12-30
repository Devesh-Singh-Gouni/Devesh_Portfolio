// Your content. Edit the text here.
const REPOS='https://github.com/Devesh-Singh-Gouni',EMAIL='deveshsg4@gmail.com'
const PROJECTS=[
 {id:'syncroll',img:'p3',name:'SyncRoll',stack:'FastAPI, PostgreSQL, React, TypeScript, Docker and GitHub Actions',text:'SyncRoll is a college attendance register that keeps working when the internet, the server or the college ERP is down. Marks are saved on the teacher’s device first, then sent to PostgreSQL and on to the ERP, with retries until each one is confirmed. If two people change the same student, the teacher decides which mark to keep.',note:'The college ERP is simulated. The app runs on free hosting, so the first load can take about a minute.',links:[['Open SyncRoll','https://syncroll-xxct.onrender.com/app/'],['View code',REPOS+'/SyncRoll']]},
 {id:'vaasio',img:'p0',name:'Vaasio',stack:'Student housing in Dehradun',text:'Vaasio is a live, zero-brokerage platform where students near Dehradun’s campuses find rooms, PGs, flats and roommates. I worked on its ETL pipeline, database validation and CI/CD, and prototyped separate search paths for rooms and roommates.',links:[['Visit Vaasio','https://vaasio.in/']]},
 {id:'trials',img:'p1',name:'Clinical Trial Matching',stack:'Python, Pandas and PostgreSQL',text:'I designed an 11-table schema and processed synthetic Synthea records in batches of 50,000. The pipeline accepted 132,710 patient records and separated 360 for review. Eligibility matching is still in development.',links:[['View code',REPOS+'/Clinical-Trial-Patient-Matching-Eligibility-Platform']]},
 {id:'satellite',img:'p2',name:'Industrial Site Detection',stack:'Satellite imagery and deep learning',text:'I lead a final-year team exploring how industrial sites expand over time. We’re working with Sentinel-2 images to identify industrial land, compare boundaries across dates and map areas of expansion.'}]
// The number list says which projects (by position above) used the skill.
const SKILLS=[
 ['Languages',[['Python',[0,2]],['SQL',[0,2]],['C++'],['Java']]],
 ['Backend',[['FastAPI',[0]],['REST APIs',[0]],['SQLAlchemy',[0]],['Flask']]],
 ['Data',[['PostgreSQL',[0,2]],['ETL',[1,2]],['Pandas',[2]],['MySQL']]],
 ['Tools',[['Docker',[0]],['GitHub Actions',[0]],['React',[0]],['Git'],['Postman'],['Linux']]]]
const PAGES={
 projects:()=>['Projects','<div class="split"><div class="tabs" role="tablist" aria-label="Projects">'+PROJECTS.map((p,i)=>'<button role="tab" data-i="'+i+'"><img alt="" src="art/'+p.img+'.webp"><span>'+p.name+'</span></button>').join('')+'</div><div class="proj" role="tabpanel"></div></div>'],
 about:()=>['About me','<div class="about"><img src="art/portrait.webp" alt="Pixel portrait of Devesh in a red hoodie with a backpack, mountains behind"><div><h3>Devesh Singh Gouni</h3><p>I’m from Haldwani, studying Computer Science at Graphic Era Hill University in Dehradun. In my final year, I’m building APIs and data pipelines, from offline attendance to clinical trial screening.</p><p>Off screen, I play football, trek in the hills and follow astronomy.</p><div class="row"><a class="btn" href="Devesh_Resume.pdf" target="_blank" rel="noopener">Open resume</a><a class="btn quiet" href="Devesh_Cover_Letter.pdf" target="_blank" rel="noopener">Cover letter</a><button class="btn quiet" data-stop="research">Research and awards</button></div></div></div>'],
 skills:()=>['Skills','<div class="groups">'+SKILLS.map(([g,l])=>'<div><h3>'+g+'</h3><div class="chips">'+l.map(([n,p])=>p?'<button class="chip" data-used="'+p+'" aria-pressed="false">'+n+'</button>':'<span class="chip">'+n+'</span>').join('')+'</div></div>').join('')+'</div><div id="used" aria-live="polite">Press an outlined skill to see the projects where I used it.</div>'],
 research:()=>['Research','<div class="about" style="align-items:start"><div><h3>Object localization</h3><p>As first author, I combined RF-DETR, LiDAR and vision-language models to locate objects across 2D and 3D scenes and explain the detections.</p><div class="row"><a class="btn" href="https://orcid.org/0009-0008-3481-8827" target="_blank" rel="noopener">See my ORCID</a></div></div><div><h3>Competitions</h3><p>First place in the IEEE Student Chapter Research Paper Writing Competition at GEHU.</p><p>Top 5 at Hack-a-Holic and top 20 at Grape-E-Thon, both national hackathons.</p></div></div>'],
 contact:()=>['Contact','<p>Let’s work together.</p><p class="mail">'+EMAIL+'</p><div class="row"><button class="btn" id="copy">Copy email</button><a class="btn quiet" href="mailto:'+EMAIL+'">Write an email</a><a class="btn quiet" href="Devesh_Resume.pdf" target="_blank" rel="noopener">Resume</a><a class="btn quiet" href="Devesh_Cover_Letter.pdf" target="_blank" rel="noopener">Cover letter</a><a class="btn quiet" href="'+REPOS+'" target="_blank" rel="noopener">GitHub</a><a class="btn quiet" href="https://www.linkedin.com/in/devesh-gouni-0b847626b/" target="_blank" rel="noopener">LinkedIn</a><a class="btn quiet" href="https://leetcode.com/u/deveshsg4/" target="_blank" rel="noopener">LeetCode</a></div>']}

const panel=$('panel'),prompt_=$('prompt'),store=(k,v)=>{try{if(v===undefined)return localStorage[k];localStorage[k]=v}catch{}}
let open=null,tab=0,from=null,near=null
const seen=new Set((store('lakeSeen')||'').split(',').filter(Boolean))

const BITS={on:['0000010000100','0000110000010','0001110010010','1111110001001','1111110001001','1111110001001','1111110001001','1111110001001','0001110010010','0000110000010','0000010000100'],off:['0000010000000','0000110000000','0001110000000','1111110010001','1111110001010','1111110000100','1111110001010','1111110010001','0001110000000','0000110000000','0000010000000']}
function speaker(){$('sound').setAttribute('aria-pressed',loud);$('sound').title=loud?'Turn sound off':'Turn sound on';$('sound').innerHTML='<svg aria-hidden="true" shape-rendering="crispEdges" viewBox="0 0 13 11"><path fill="currentColor" d="'+BITS[loud?'on':'off'].map((r,y)=>[...r].map((v,x)=>v==='1'?'M'+x+' '+y+'h1v1h-1z':'').join('')).join('')+'"/></svg>'}
$('sound').onclick=()=>{loud=!loud;store('lakeSound',loud?'on':'off');wake();speaker();SFX.open()}

// The scene follows the visitor's own clock. Moving the slider or the sun overrides it until
// they press "Use real time" or reload. Change the hours here.
const clockTime=()=>{const h=new Date().getHours();return h<5?3:h<8?0:h<17?1:h<20?2:3}
let live=true
function time(i){i=clamp(i,0,3);setTime(i);document.body.dataset.time=TIMES[i];$('clock').value=i;label()}
function label(){
 const n=TIMES[now][0].toUpperCase()+TIMES[now].slice(1);$('clock').setAttribute('aria-valuetext',n)
 const text=live?n+', '+new Date().toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}):'Use real time'
 if($('timename').textContent!==text)$('timename').textContent=text
 $('timename').title=live?'Following your clock':'Go back to the time on your clock'}
function pick(i){i=clamp(i,0,3);if(i===now)return;live=i===clockTime();time(i);SFX.time(i)}
function watch(){if(live&&now!==clockTime())time(clockTime());else label()}
$('timename').onclick=()=>{if(!live){live=true;time(clockTime());SFX.time(now)}}
$('clock').oninput=e=>pick(+e.target.value)

function project(i){
 tab=(i+PROJECTS.length)%PROJECTS.length;const p=PROJECTS[tab]
 panel.querySelectorAll('[role=tab]').forEach((b,n)=>{b.setAttribute('aria-selected',n===tab);b.tabIndex=n===tab?0:-1})
 const box=panel.querySelector('.proj');box.setAttribute('aria-label',p.name)
 box.innerHTML='<div><h3>'+p.name+'</h3><p class="stack">'+p.stack+'</p><p>'+p.text+'</p>'+(p.note?'<p class="stack">'+p.note+'</p>':'')+'<div class="row">'+(p.links?p.links.map(([n,u],i)=>'<a class="btn'+(i?' quiet':'')+'" target="_blank" rel="noopener" href="'+u+'">'+n+'</a>').join(''):'<button class="btn" data-stop="contact">Ask about this project</button>')+'</div></div><div class="demo"></div>'
 DEMOS[p.id](box.querySelector('.demo'));hash(p.id)
}
const hash=h=>{try{history.replaceState(null,'','#'+h)}catch{}}
function show(id){
 if(!open)from=document.activeElement
 open=id;busy=true;held.clear();const [name,html]=PAGES[id]()
 panel.innerHTML='<div class="top"><h2 id="ptitle" tabindex="-1">'+name+'</h2><button class="close" aria-label="Close"><kbd>Esc</kbd>Close</button></div>'+html
 panel.hidden=true;void panel.offsetWidth;panel.hidden=false;panel.scrollTop=0
 hash(id);if(id==='projects')project(tab)
 seen.add(id);store('lakeSeen',[...seen].join());marks();SFX.open()
 $('ptitle').focus({preventScroll:true})
}
function close(){
 if(!open)return
 open=null;busy=false;panel.hidden=true;panel.innerHTML='';marks();hash('lake');SFX.close()
 if(from&&from.isConnected&&from!==document.body)from.focus({preventScroll:true});else document.activeElement?.blur()
}
// Open at once and let the walk catch up behind the panel.
function visit(id){const s=STOPS.find(s=>s.id===id);walkTo(s.x+s.at,null,true);show(id)}
function marks(){
 document.querySelectorAll('nav [data-stop]').forEach(b=>b.dataset.stop===open?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))
 $('map').querySelectorAll('button').forEach(b=>b.classList.toggle('seen',seen.has(b.dataset.stop)))
}
$('map').insertAdjacentHTML('beforeend',STOPS.map(s=>'<button data-stop="'+s.id+'" aria-label="Go to '+s.name+'" style="left:'+s.x/WORLD*100+'%">'+s.name+'</button>').join(''))

document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.stop)visit(b.dataset.stop)
 else if(b.id==='home'){close();walkTo(START,null,true)}
 else if(b.classList.contains('close'))close()
 else if(b.id==='prompt'&&near)show(near.id)
 else if(b.id==='jump')jump()
 else if(b.dataset.i)project(+b.dataset.i)
 else if(b.dataset.p2)  {show('projects');project(+b.dataset.p2)}
 else if(b.dataset.used){
  panel.querySelectorAll('.chip').forEach(c=>c.getAttribute('aria-pressed')&&c.setAttribute('aria-pressed',c===b))
  $('used').innerHTML='<span>I used '+b.textContent+' in</span>'+b.dataset.used.split(',').map(i=>'<button class="btn quiet" data-p2="'+i+'">'+PROJECTS[i].name+'</button>').join('')
 }else if(b.id==='copy'){
  try{await navigator.clipboard.writeText(EMAIL);b.textContent='Email copied'}
  catch{getSelection().selectAllChildren(panel.querySelector('.mail'));b.textContent='Selected, now press Ctrl+C'}
  setTimeout(()=>b.textContent='Copy email',2000)}
})
for(const [id,d] of [['left','l'],['right','r']]){const b=$(id);b.onpointerdown=e=>{e.preventDefault();close();b.setPointerCapture(e.pointerId);held.add(d)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(d);b.onclick=e=>{if(e.detail===0){close();walkTo(you.x+(d==='l'?-200:200))}}}

const KEYS={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r'}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 const k=e.key.length===1?e.key.toLowerCase():e.key
 if(k==='Escape')return close()
 if(e.target.matches('input'))return
 if(open){if(open==='projects'&&(k==='ArrowLeft'||k==='ArrowRight')){e.preventDefault();project(tab+(k==='ArrowLeft'?-1:1));if(e.target.matches('[role=tab]'))panel.querySelector('[aria-selected=true]').focus()}return}
 if(KEYS[k]){e.preventDefault();held.add(KEYS[k])}
 else if((k===' '&&!e.target.closest('button,a')||k==='ArrowUp'||k==='w')){e.preventDefault();if(!e.repeat)jump()}
 else if((k==='e'||k==='Enter'&&e.target===document.body)&&near)show(near.id)
})
document.addEventListener('keyup',e=>{const k=KEYS[e.key.length===1?e.key.toLowerCase():e.key];if(k)held.delete(k)})
addEventListener('blur',()=>held.clear())

// Pointing at things in the scene
const spot=e=>({x:e.offsetX/view.s,y:e.offsetY/view.s+view.top})
function thing(p){
 const s=sunSpot(now),x=p.x+cam
 if(Math.hypot(p.x-s.x,p.y-s.y)<62)return {sun:1}
 if(Math.hypot(x-ball.x,p.y-(GROUND-13-ball.y))<34)return {ball:1}
 const l=LAMPS.find(l=>Math.abs(x-l.x)<34&&p.y>GROUND-208&&p.y<GROUND-100);if(l)return {lamp:l}
 const at={about:[58,272,676],projects:[1732,2187,475],skills:[2570,3010,620],research:[3380,3510,640],contact:[4100,4200,612]}
 for(const s of STOPS){const [a,b,t]=at[s.id];if(x>a&&x<b&&p.y>t)return {stop:s}}
 if(x>954&&x<1140&&p.y>705&&p.y<760)return {stop:STOPS[1]}
 const b=BOATS.find(b=>x>b.sx-8&&x<b.sx+art[b.img].width+8&&p.y>b.top&&p.y<b.y+6);if(b)return {boat:b}
 return {}
}
let pull=null
canvas.onpointerdown=e=>{
 if(!ready)return
 if(open)return close()
 document.activeElement?.blur()
 const p=spot(e),t=thing(p)
 if(t.sun){pull={x:e.clientX,at:now,moved:false};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing'}
 else if(t.ball){ball.vy=520;ball.vx=(ball.x>you.x?1:-1)*160;ball.run=0;SFX.kick()}
 else if(t.lamp){t.lamp.on=!lampOn(t.lamp);SFX.lamp(t.lamp.on)}
 else if(t.boat){t.boat.go=2.4;SFX.boat()}
 else if(t.stop)walkTo(t.stop.x+t.stop.at,()=>show(t.stop.id))
 else walkTo(p.x+cam)
}
canvas.onpointermove=e=>{
 if(!ready)return
 if(pull){const n=clamp(pull.at+Math.round((e.clientX-pull.x)/90),0,3);if(n!==now){pick(n);pull.moved=true}return}
 const t=thing(spot(e));canvas.style.cursor=t.sun?'grab':Object.keys(t).length?'pointer':'default'
}
canvas.onpointerup=canvas.onpointercancel=()=>{if(pull&&!pull.moved)pick((now+1)%4);pull=null;canvas.style.cursor='default'}

onframe=()=>{
 near=open?null:STOPS.find(s=>Math.abs(s.x-you.x)<s.near)||null
 const hide=!near||you.goal!=null&&Math.abs(you.goal-you.x)>200
 if(prompt_.hidden!==hide)prompt_.hidden=hide
 if(!hide){prompt_.lastChild.textContent=near.say;const w=prompt_.offsetWidth;prompt_.style.transform='translate('+clamp((you.x-cam)*view.s-w/2,10,view.W-w-10)+'px,'+((GROUND-near.up-you.y-view.top)*view.s-56)+'px)'}
 $('you').style.left=you.x/WORLD*100+'%'
 const kick=Math.abs(ball.x-you.x)<95?'Kick':'Jump';if($('jumplabel').textContent!==kick)$('jumplabel').textContent=kick
}
function route(){const h=location.hash.slice(1),i=PROJECTS.findIndex(p=>p.id===h);if(i>=0){tab=i;visit('projects')}else if(PAGES[h])visit(h)}
addEventListener('hashchange',route)
if(clockTime()!==1){now=was=clockTime()}time(clockTime());setInterval(watch,10000);document.addEventListener('visibilitychange',watch)
speaker();marks();route()
