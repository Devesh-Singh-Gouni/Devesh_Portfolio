// Small working demos, one per project. Each takes an empty element and fills it.
// Everything shown in them is sample data.
const DEMOS={
syncroll(el){
 const names=['Aarav','Diya','Kabir','Meera','Rohan'],mark={},state={}
 let up=false,timer
 el.innerHTML='<h4>Try it: mark attendance while the ERP is down</h4><p class="note">Sample students. Mark a few, then bring the ERP back.</p><button class="switch" role="switch"><i></i><span></span></button><ul class="list"></ul><output aria-live="polite"></output>'
 const sw=el.querySelector('.switch'),ul=el.querySelector('ul'),out=el.querySelector('output')
 ul.innerHTML=names.map(n=>'<li><span>'+n+'</span><button class="mark" data-n="'+n+'" data-v="P" aria-label="'+n+' present">P</button><button class="mark" data-n="'+n+'" data-v="A" aria-label="'+n+' absent">A</button><span class="state"></span></li>').join('')
 function show(){
  sw.setAttribute('aria-checked',up);sw.lastChild.textContent=up?'ERP is online':'ERP is offline'
  ul.querySelectorAll('.mark').forEach(b=>b.setAttribute('aria-pressed',mark[b.dataset.n]===b.dataset.v))
  ul.querySelectorAll('.state').forEach((s,i)=>{const v=state[names[i]];s.textContent=v||'';s.className='state '+(v==='Synced'?'ok':'warn')})
  const q=names.filter(n=>state[n]==='Queued').length,d=names.filter(n=>state[n]==='Synced').length
  out.textContent=q?q+(q>1?' records':' record')+(up?' syncing…':' waiting in the queue'):d?d+(d>1?' records':' record')+' saved to the ERP':'Nothing marked yet'
 }
 function sync(){clearTimeout(timer);if(!up)return;const n=names.find(n=>state[n]==='Queued');if(n)timer=setTimeout(()=>{if(up){state[n]='Synced';tone(700,.05);show();sync()}},420)}
 sw.onclick=()=>{up=!up;show();sync()}
 ul.onclick=e=>{const b=e.target.closest('.mark');if(!b)return;mark[b.dataset.n]=b.dataset.v;state[b.dataset.n]='Queued';show();sync()}
 show()
},
trials(el){
 const rows=[['P-101','1961-04-02','Type 2 diabetes'],['P-102','','Asthma'],['P-103','1978-11-19','Chronic kidney disease'],['P-101','1961-04-02','Type 2 diabetes'],['P-104','1990-07-30','Asthma'],['P-105','1955-01-12','']]
 el.innerHTML='<h4>Try it: check a batch of records</h4><p class="note">Six made-up records. The check looks for missing values and duplicates.</p><table><thead><tr><th>Patient</th><th>Born</th><th>Condition</th><th>Result</th></tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+(c||'(empty)')+'</td>').join('')+'<td></td></tr>').join('')+'</tbody></table><div class="row" style="margin-top:14px"><button class="btn">Check records</button></div><output aria-live="polite"></output>'
 const btn=el.querySelector('.btn'),tr=[...el.querySelectorAll('tbody tr')],out=el.querySelector('output')
 btn.onclick=()=>{
  btn.disabled=true;let i=0,ok=0;const seen=new Set();tr.forEach(r=>{r.lastChild.textContent='';r.className=''});out.textContent=''
  const next=()=>{
   if(!el.isConnected)return
   tr[i-1]?.classList.remove('now')
   if(i===rows.length){btn.disabled=false;btn.textContent='Check again';out.textContent=ok+' accepted, '+(rows.length-ok)+' set aside for review';return}
   const r=rows[i],why=seen.has(r[0])?'Duplicate':!r[1]?'No birth date':!r[2]?'No condition':'';seen.add(r[0]);if(!why)ok++
   tr[i].classList.add('now');const c=tr[i].lastChild;c.textContent=why||'Accepted';c.className=why?'warn':'ok';tone(why?180:600,.05);i++;setTimeout(next,still.matches?0:380)}
  next()}
},
satellite(el){
 el.innerHTML='<h4>Try it: compare two dates</h4><p class="note">A drawn illustration, not a real image or model output.</p><div class="compare"><canvas width="192" height="112"></canvas><b style="left:8px">Earlier</b><b style="right:8px">Later</b></div><input type="range" min="0" max="100" value="50" aria-label="Position of the divider between the two dates"><button class="switch" role="switch" aria-checked="false"><i></i><span>Highlight new industrial land</span></button>'
 const c=el.querySelector('canvas'),g=c.getContext('2d'),range=el.querySelector('input'),sw=el.querySelector('.switch')
 const rnd=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5;return v-Math.floor(v)}
 const early=(x,y)=>x>=20&&x<27&&y>=9&&y<16,later=(x,y)=>early(x,y)||x>=16&&x<34&&y>=6&&y<14||x>=20&&x<37&&y>=14&&y<20
 function scene(site){
  const o=document.createElement('canvas');o.width=192;o.height=112;const q=o.getContext('2d')
  for(let y=0;y<28;y++)for(let x=0;x<48;x++){
   const field=rnd(Math.floor(x/6),Math.floor((y+x*.15)/4)),n=rnd(x,y),river=Math.abs(x-9-Math.sin(y*.28)*4)<1.6,road=Math.abs(y-22-x*.05)<.6
   let col=['#5f9a4c','#7fae55','#a9b85a','#3f7f4a','#c4ab66'][Math.floor(field*5)]
   if(river)col='#2f7f92';else if(road)col='#d8cfb4';else if(site(x,y))col=(x%4<3&&y%3<2)?(n>.5?'#e8ecec':'#c9584f'):'#8b909a'
   q.fillStyle=col;q.fillRect(x*4,y*4,4,4);if(n>.72&&!river&&!road&&!site(x,y)){q.fillStyle='#2b603c';q.fillRect(x*4+1,y*4+1,2,2)}}
  q.fillStyle='#ffe27a';for(let y=0;y<28;y++)for(let x=0;x<48;x++)if(site(x,y)){if(!site(x-1,y))q.fillRect(x*4,y*4,1,4);if(!site(x+1,y))q.fillRect(x*4+3,y*4,1,4);if(!site(x,y-1))q.fillRect(x*4,y*4,4,1);if(!site(x,y+1))q.fillRect(x*4,y*4+3,4,1)}
  return o}
 const A=scene(early),B=scene(later)
 function show(){
  const x=Math.round(192*range.value/100);g.drawImage(B,0,0)
  if(sw.getAttribute('aria-checked')==='true'){g.fillStyle='rgba(238,60,90,.6)';for(let y=0;y<28;y++)for(let i=0;i<48;i++)if(later(i,y)&&!early(i,y))g.fillRect(i*4,y*4,4,4)}
  g.drawImage(A,0,0,x,112,0,0,x,112);g.fillStyle='#fff';g.fillRect(x-1,0,2,112)}
 range.oninput=show;sw.onclick=()=>{sw.setAttribute('aria-checked',sw.getAttribute('aria-checked')!=='true');show()}
 const drag=e=>{const r=c.getBoundingClientRect();range.value=(e.clientX-r.left)/r.width*100;show()}
 c.style.cursor='ew-resize';c.style.touchAction='pan-y';c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag(e)};c.onpointermove=e=>{if(e.buttons)drag(e)}
 show()
},
vaasio(el){
 const data={room:[['Single room near campus',5500],['PG with meals',8000],['Two-room flat',12000],['Shared room',3500]],mate:[['Third-year, quiet, early riser',4000],['Final-year, cooks at home',5000],['First-year, plays football',3500],['Masters student, has a flat',7000]]}
 let path='room',max=9000
 el.innerHTML='<h4>Try it: two ways to search</h4><p class="note">Sample listings, not real ones from Vaasio.</p><div class="seg"><button data-p="room">I need a room</button><button data-p="mate">I need a roommate</button></div><label>Rent up to <b></b> a month<input type="range" min="3000" max="13000" step="500" value="9000"></label><ul class="list"></ul>'
 const ul=el.querySelector('ul'),rs=n=>'₹'+n.toLocaleString('en-IN')
 function show(){
  el.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===path));el.querySelector('label b').textContent=rs(max)
  const hit=data[path].filter(r=>r[1]<=max);ul.innerHTML=hit.length?hit.map(r=>'<li><span>'+r[0]+'</span><b>'+rs(r[1])+'</b></li>').join(''):'<li><span>Nothing at this rent. Raise the limit.</span></li>'}
 el.querySelector('.seg').onclick=e=>{const b=e.target.closest('button');if(b){path=b.dataset.p;show()}}
 el.querySelector('input').oninput=e=>{max=+e.target.value;show()}
 show()
}}
