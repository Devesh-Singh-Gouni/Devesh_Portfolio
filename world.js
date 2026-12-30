// The lakeside. Every length is in scene units: the scene is 825 tall and WORLD wide.
const WORLD=4600,TALL=825,WATER=608,GROUND=806,START=836
const $=id=>document.getElementById(id)
const still=matchMedia('(prefers-reduced-motion:reduce)')
const TIMES=['dawn','day','dusk','night']
// sky: top, middle, horizon. lake: far, near. light: multiplied over every object.
const LOOK=[
 {sky:['#7fa9d6','#f4bfcb','#ffe6c4'],lake:['#d9b3bd','#3f7390'],glint:'#ffeadb',light:'#f0d6dc',title:'#c22a46',sun:'#fff3c9',sunAt:[.49,428]},
 {sky:['#47b4d4','#93d9df','#ecf8e4'],lake:['#7cc9b0','#0b7472'],glint:'#e3fbe9',light:'#ffffff',title:'#d32c44',sun:'#ffe27a',sunAt:[.505,368]},
 {sky:['#3b2468','#bb4a72','#ffab66'],lake:['#ee8a66','#45265f'],glint:'#ffd59a',light:'#dc9da0',title:'#ffcb74',sun:'#ff6f52',sunAt:[.585,398]},
 {sky:['#0a1233','#172b60','#33608c'],lake:['#24527a','#091a3a'],glint:'#ffd98a',light:'#667fb5',title:'#f2566b',sun:'#f7f0cf',sunAt:[.495,362]}]
const STOPS=[
 {id:'about',name:'About',x:165,near:175,at:135,up:150,say:'Read about me'},
 {id:'projects',name:'Projects',x:1960,near:220,at:0,up:345,say:'Open projects'},
 {id:'skills',name:'Skills',x:2790,near:210,at:0,up:215,say:'See my skills'},
 {id:'research',name:'Research',x:3440,near:130,at:-85,up:165,say:'Read my research'},
 {id:'contact',name:'Contact',x:4150,near:140,at:-105,up:150,say:'Write to me'}]
const LAMPS=[341,1365,2390,3130,3790,4420].map(x=>({x,on:null}))
const FLOWERS=[498,1190,1560,2250,3230,3880,4260]
const BOATS=[{x:640,y:662,s:1,v:7,img:'boat-s'},{x:1180,y:694,s:1,v:-9,img:'boat-l'},{x:1720,y:666,s:.9,v:6,img:'boat-s'},{x:2300,y:690,s:1,v:8,img:'boat-l'}]
const NAMES=['hills-dawn','hills-day','hills-dusk','hills-night','lamp','sign','pointer','flowers','boat-s','boat-l','tree','paving','mailbox','board']
const art={},lit={},canvas=$('world'),ctx=canvas.getContext('2d')
const you={x:START,y:0,vy:0,dir:1,goal:null,speed:430,step:0,then:null}
const ball={x:1075,y:0,vx:0,vy:0,spin:0,run:0,best:0,show:0}
const held=new Set()
let now=1,was=1,fade=1,cam=0,view={s:1,w:1672,h:825,top:0},busy=false,ready=false,comet=0

const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const blend=(a,b,k)=>{const x=rgb(a),y=rgb(b);return 'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*k))+')'}
const look=(key,i)=>i==null?blend(LOOK[was][key],LOOK[now][key],fade):blend(LOOK[was][key][i],LOOK[now][key][i],fade)
const shade=(h,k=.75)=>{const L=[0,1,2].map(i=>rgb(LOOK[was].light)[i]*(1-fade)+rgb(LOOK[now].light)[i]*fade);return 'rgb('+rgb(h).map((v,i)=>Math.round(v*(1-k+k*L[i]/255)))+')'}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))

function setTime(i){
 if(i===now&&fade===1)return
 was=now;now=i;fade=still.matches?1:0
 LAMPS.forEach(l=>l.on=null)
}
const lampOn=l=>l.on??now>1

// Tint each object once per time of day.
function tint(img,colour){
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height
 const g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='multiply';g.fillStyle=colour;g.fillRect(0,0,c.width,c.height)
 g.globalCompositeOperation='destination-in';g.drawImage(img,0,0);return c
}
function put(name,x,y,s=1,flip=false){
 const im=art[name],w=im.width*s,h=im.height*s
 if(x+w<cam-40||x>cam+view.w+40)return
 const one=i=>flip?(ctx.save(),ctx.translate(x,y+h),ctx.scale(1,-.8),ctx.drawImage(lit[name][i],0,0,w,h),ctx.restore()):ctx.drawImage(lit[name][i],x,y,w,h)
 const a=ctx.globalAlpha
 one(now);if(fade<1){ctx.globalAlpha=a*(1-fade);one(was);ctx.globalAlpha=a}
}
// Railing: drawn once into a tile.
const rail=document.createElement('canvas');rail.width=120;rail.height=58
{const g=rail.getContext('2d'),r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const d='#12202f',m='#3f5a68'
 for(let x=9;x<120;x+=20){r(d,x+5,14,10,3);r(d,x+5,38,10,3);r(d,x+2,17,3,4);r(d,x+15,17,3,4);r(d,x-1,21,3,13);r(d,x+18,21,3,13);r(d,x+2,34,3,4);r(d,x+15,34,3,4)}
 r(d,0,8,120,6);r(m,0,8,120,2);r(d,0,42,120,5);r(m,0,42,120,1)
 r(d,1,2,10,56);r(m,3,6,3,50);r(d,-1,0,14,5);r(d,3,-3,6,4)}

function resize(){
 const r=Math.min(2,devicePixelRatio||1),W=canvas.clientWidth,H=canvas.clientHeight
 canvas.width=Math.round(W*r);canvas.height=Math.round(H*r)
 const s=Math.max(H/TALL,W/1672);view={s,w:W/s,h:H/s,top:TALL-H/s,W,H}
 cam=aim();placeIntro()
}
const aim=()=>clamp(you.x-view.w/2,0,WORLD-view.w)
const homeCam=()=>clamp(START-view.w/2,0,WORLD-view.w)
// The name is lettered on the sky, behind the mountain.
let title={size:400,y:300,x:40}
function placeIntro(){
 ctx.font='900 100px Archivo';const m=ctx.measureText('DEVESH'),cap=m.actualBoundingBoxAscent
 const edge=(view.W<761?18:32)/view.s,head=parseFloat(getComputedStyle(document.body).getPropertyValue('--head'))/view.s
 const room=330-view.top-head
 const size=Math.min((view.w-edge*2)/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft)*100,Math.max(60,room)/cap*100)
 title={size,x:edge+m.actualBoundingBoxLeft*size/100,y:view.top+head+cap*size/100,w:m.width*size/100}
 $('intro').style.top=(title.y-view.top)*view.s+Math.max(12,16/view.s)+'px'
}
function sunSpot(i){const [fx,y]=LOOK[i].sunAt,small=view.w<900;return {x:small?view.w*(.62+.1*i/3):view.w*fx,y:small?y+22:y}}

function person(){
 const moving=Math.abs(you.pace)>1&&you.y===0
 const phase=moving?Math.floor(you.step)%8:0,lift=[0,0,1,1,0,0,1,1][phase],hood=now===3
 const edge=shade('#14192b'),coat=shade('#d3344a',.6),boot=shade('#262b3d')
 ctx.save();ctx.translate(Math.round(you.x-cam),GROUND-you.y);ctx.scale(you.dir,1)
 const {a,d,e,f}=ctx.getTransform();ctx.resetTransform()
 const dot=(x,y,w,h,c)=>{const X=Math.round(e+a*x*4),Y=Math.round(f+d*y*4);ctx.fillStyle=c;ctx.fillRect(X,Y,Math.round(e+a*(x+w)*4)-X,Math.round(f+d*(y+h)*4)-Y)}
 for(const leg of [0,1]){
  const k=(phase+leg*4)%8,air=you.y>0
  const foot=air?(leg?-4:4):moving?[4,3,1,-2,-4,-3,0,3][k]:(leg?-3:2),height=air?2:moving?[0,0,0,0,0,1,3,2][k]:0
  for(let row=0;row<9-height;row++){const at=Math.round((leg?-1:1)*(1-row/9)+foot*(row/9));dot(at-2,row-11,4,2,edge);dot(at-1,row-11,2,2,leg?boot:shade('#4b5470'))}
  dot(foot-2,-3-height,6,3,edge);dot(foot-1,-2-height,4,1,coat);dot(foot-1,-3-height,2,1,shade('#f3ead6'))
 }
 ctx.translate(0,-Math.round(4*d*lift))
 const rows=['......ooooooo....','....oohhhhhhhoo..','...ohrrrrrrrrrro.','..ohrrrrrooooooro','..ohrrrrokkkkkkoo','..orrrrokkkfkffko','..orrrrokkffffefo','..osrrrokfffffffo','...ossrrofffffffo','....oossrofffffo.','.oooooorrooooo...','obbbborrhhrrroo..','obaaorrosrrooroo.','obbborrrosrforro.','oaaorrrosrroorro.','oboorrrosrroorro.','oboorrrosrrooffo.','oaooffosrrroooo..','.ooooooooooooo...']
 if(!hood)rows.splice(0,11,'.........oo..oo..','......ooookooko..','.....okkkkakkkko.','....okakkkkkkkkoo','...ookkkkkokkffo.','....okkkkooffffo.','...okkfokkffffefo','....okffokffffffo','.....okkofffffffo','.....ooosofffffo.','.ooooorrroooooo..')
 const ink={o:edge,h:shade('#f0707d',.6),r:coat,s:shade('#7c1c38',.6),k:shade('#2a2336'),f:shade('#e2a878',.5),e:edge,b:shade('#c39a63'),a:shade('#87653f')}
 rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(ink[row[i]])dot(i-9,j-29,1,1,ink[row[i]])})
 ctx.restore()
}
function telescope(x){
 const o='#14192b',r=(c,a,b,w,h)=>{ctx.fillStyle=shade(c);ctx.fillRect(x+a-cam,GROUND+b,w,h)}
 for(let i=0;i<16;i++){r(o,-4-i*2,-72+i*4.5,7,6);r(o,2+i*2,-72+i*4.5,7,6)}r(o,-2,-76,8,70);r('#c39a63',0,-74,3,60)
 for(let i=0;i<18;i++){const w=i>13?30:i>4?24:16;r(o,-52+i*6,-84-i*4-w/2-3,8,w+6)}
 for(let i=0;i<18;i++){const w=i>13?30:i>4?24:16;r(i>13?'#d3344a':i>4?'#f4f0e0':'#8a93a8',-52+i*6,-84-i*4-w/2,7,w);r(i>13?'#8d1f3c':i>4?'#b9c4cc':'#5a647c',-52+i*6,-84-i*4+w/4,7,w/4)}
 r(o,-8,-92,18,18)
}
function jetty(x){
 const r=(c,a,y,w,h)=>{ctx.fillStyle=shade(c);ctx.fillRect(x+a-cam,y,w,h)}
 for(const a of [-215,-110,-5,100,200]){r('#14192b',a,738,14,72);r('#8a6238',a+3,740,6,66)}
 r('#14192b',-226,752,452,20);r('#c39a63',-223,755,446,8);r('#8a6238',-223,763,446,6);for(let a=-200;a<220;a+=30)r('#14192b',a,755,2,14)
}
function drawBall(){
 const x=ball.x-cam,y=GROUND-13-ball.y
 ctx.save();ctx.fillStyle='rgba(8,16,36,.28)';ctx.fillRect(x-13,GROUND-3,26,5)
 ctx.translate(x,y);ctx.rotate(Math.round(ball.spin*4)/4*Math.PI/2)
 const r=(c,a,b,w,h)=>{ctx.fillStyle=shade(c);ctx.fillRect(a,b,w,h)}
 r('#14192b',-9,-15,18,30);r('#14192b',-15,-9,30,18);r('#14192b',-12,-12,24,24);r('#fbfaf2',-9,-12,18,24);r('#fbfaf2',-12,-9,24,18)
 r('#14192b',-4,-4,8,8);r('#14192b',-12,-3,4,6);r('#14192b',8,-3,4,6);r('#14192b',-3,-12,6,4);r('#14192b',-3,8,6,4);ctx.restore()
 if(ball.run>1&&ball.show>0){ctx.font='30px Naini';ctx.textAlign='center';ctx.fillStyle=look('title');ctx.fillText(ball.run+' in a row',x,y-34);ctx.textAlign='left'}
}
function glow(x,y,r,c,a,soft){
 const g=ctx.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c+'00')
 ctx.globalAlpha=a;ctx.globalCompositeOperation=soft?'source-over':'lighter';ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
}
const far=()=>(cam/Math.max(1,WORLD-view.w))*Math.max(0,Math.max(1672,view.w)+190-view.w)
function draw(t){
 const w=view.w,k=canvas.width/w,dark=(was>1?1-fade:0)+(now>1?fade:0),starry=(was===3?1-fade:0)+(now===3?fade:0)
 ctx.setTransform(k,0,0,k,0,-view.top*k);ctx.imageSmoothingEnabled=false
 const g=ctx.createLinearGradient(0,view.top,0,WATER);[0,.55,1].forEach((s,i)=>g.addColorStop(s,look('sky',i)));ctx.fillStyle=g;ctx.fillRect(0,view.top,w,WATER)
 if(starry){ctx.fillStyle='#fff';for(let i=0;i<70;i++){ctx.globalAlpha=starry*(.45+.4*Math.sin(i*7+t/900));const z=i%9?3:5;ctx.fillRect((i*157.3)%w,view.top+(i*i*13)%430,z,z)}ctx.globalAlpha=1
  if(!still.matches){if(t>comet+9000)comet=t;const c=(t-comet)/700;if(c<1){ctx.fillStyle='#fff';for(let i=0;i<14;i++){ctx.globalAlpha=(1-i/14)*(1-c);ctx.fillRect(w*.3+c*300-i*9,view.top+90+c*110-i*3.4,5,3)}ctx.globalAlpha=1}}}
 // name
 const off=homeCam()-cam
 if(off+title.x+title.w>-20&&intro>0){ctx.globalAlpha=intro;ctx.font='900 '+title.size+'px Archivo';ctx.fillStyle=look('title');ctx.fillText('DEVESH',title.x+off,title.y);ctx.globalAlpha=1}
 // sun and moon
 for(const [i,a] of fade<1?[[was,1-fade],[now,fade]]:[[now,1]]){
  const p=sunSpot(i),q=sunSpot(i===was?now:was),x=p.x+(q.x-p.x)*(1-a)*.6,y=p.y+(1-a)*90,r=i===3?34:42
  glow(x,y,r*3.4,LOOK[i].sun,.5*a,i<2);ctx.globalAlpha=a;ctx.fillStyle=LOOK[i].sun
  for(let j=-r;j<r;j+=4){const half=Math.round(Math.sqrt(r*r-(j+2)**2)/4)*4;if(i===3){const cut=Math.round(Math.sqrt(Math.max(0,(r*.86)**2-(j+2+r*.22)**2))/4)*4,L=-half,R=cut?r*.42-cut:half;ctx.fillRect(x+L,y+j,Math.max(0,Math.min(R,half)-L),4.3)}else ctx.fillRect(x-half,y+j,half*2,4.3)}
  ctx.globalAlpha=1}
 // hills
 const f=far(),wide=Math.max(1,(w+190)/2012)
 const hills=(i,a)=>{ctx.globalAlpha=a;ctx.drawImage(art['hills-'+TIMES[i]],-f,200,2012*wide,408);ctx.globalAlpha=1}
 hills(now,1);if(fade<1)hills(was,1-fade)
 {const x=1434*wide-f,y=222;ctx.fillStyle=shade('#14192b');ctx.fillRect(x,y-38,4,42);ctx.fillStyle=shade('#e23a4e',.5);for(let i=0;i<8;i++)ctx.fillRect(x+4+i*4,y-37+(still.matches?0:Math.round(Math.sin(t/220-i*.7)*i*.35))*2+i,4.3,20-i*2)}
 // lake with a rippling reflection of the hills
 const l=ctx.createLinearGradient(0,WATER,0,GROUND);l.addColorStop(0,look('lake',0));l.addColorStop(1,look('lake',1));ctx.fillStyle=l;ctx.fillRect(0,WATER,w,GROUND-WATER)
 for(let y=0;y<150;y+=4){const src=203-y*.62,dx=still.matches?0:Math.round(Math.sin(y*.35+t/520)*(1+y*.045))*2
  for(const [i,a] of fade<1?[[now,1],[was,1-fade]]:[[now,1]]){ctx.globalAlpha=.5*(1-y/165)*a;ctx.drawImage(art['hills-'+TIMES[i]],0,src,1006,2,-f+dx,WATER+y,2012*wide,4.3)}}
 ctx.globalAlpha=1;ctx.fillStyle=look('glint')
 for(let i=0;i<120;i++){const p=still.matches?.5:(Math.sin(i*2.4+t/700)+1)/2,y=WATER+8+(i*37)%180,x=((i*211.7-cam*.6)%(w+80)+w+80)%(w+80)-40;ctx.globalAlpha=.1+.4*p*(1-(y-WATER)/260);ctx.fillRect(x,y,18+(i%5)*9*(.5+(y-WATER)/180),3)}
 const sx=sunSpot(now).x;for(let y=6;y<150;y+=9){const n=26+y*.35+(still.matches?0:Math.sin(t/300+y)*10);ctx.globalAlpha=.55*(1-y/170)*fade;ctx.fillStyle=LOOK[now].sun;ctx.fillRect(sx-n/2+(still.matches?0:Math.sin(y+t/400)*8),WATER+y,n,3)}
 ctx.globalAlpha=1
 for(const b of BOATS){const im=art[b.img],y=b.y-im.height*b.s+(still.matches?0:Math.round(Math.sin(t/800+b.x*.01)*1.5)),x=b.sx;b.top=y
  ctx.globalAlpha=.3;put(b.img,x,b.y-3,b.s,true);ctx.globalAlpha=1;put(b.img,x,y,b.s)
  if(b.go>0){ctx.fillStyle=look('glint');ctx.globalAlpha=.7;for(let i=0;i<6;i++)ctx.fillRect(x-cam+(b.v>0?-i*16-14:im.width+i*16),b.y-6+i%2*4,10,3);ctx.globalAlpha=1}}
 // shore
 ctx.translate(-cam,0)
 for(let i=0;i<4;i++){const x=2600+i*102,y=746-122+(still.matches?0:Math.round(Math.sin(t/700+i*1.7)*2));put('boat-l',x,y,1.36)}
 ctx.translate(cam,0);jetty(2790);ctx.translate(-cam,0)
 for(let x=Math.floor(cam/120)*120;x<cam+w;x+=120)if(x+120>0){ctx.drawImage(rail,x,752);}
 for(let x=0;x<WORLD;x+=1672)put('paving',x,GROUND)
 put('tree',0,498);put('sign',58,676)
 put('pointer',954,708)
 for(const x of FLOWERS)put('flowers',x,GROUND-73)
 put('board',1960-228,GROUND-331,.85)
 for(const p of LAMPS)put('lamp',p.x-34,GROUND-208)
 put('mailbox',4150-50,GROUND-193)
 ctx.translate(cam,0);telescope(3440)
 LAMPS.forEach((p,i)=>{if(lampOn(p)){const x=p.x-cam,a=.75+(still.matches?0:.06*Math.sin(t/300+i*2));glow(x,GROUND-158,120,'#ffb347',a);glow(x,GROUND-158,34,'#fff0b0',.8);ctx.save();ctx.beginPath();ctx.rect(x-190,GROUND,380,20);ctx.clip();glow(x,GROUND+4,170,'#ffb347',.5);ctx.restore()}})
 if(dark>.5)glow(1960-cam-198,GROUND-222,70,'#ffb347',.6*dark)
 drawBall();person()
}

let last=0,intro=1
function tick(t){
 requestAnimationFrame(tick)
 const dt=Math.min(.05,(t-last)/1000);last=t
 if(fade<1)fade=Math.min(1,fade+dt/.9)
 let go=busy?0:(held.has('r')?1:0)-(held.has('l')?1:0),speed=430
 if(go){you.goal=null;you.then=null}
 else if(you.goal!=null){const d=you.goal-you.x;speed=you.speed;if(Math.abs(d)<=speed*dt+1){you.x=you.goal;you.goal=null;const f=you.then;you.then=null;if(f)f()}else go=Math.sign(d)}
 const before=you.x;you.x=clamp(you.x+go*speed*dt,40,WORLD-60);you.pace=go?you.x-before?speed:0:0
 if(go)you.dir=go
 const s0=Math.floor(you.step/4);you.step+=Math.min(18,Math.abs(speed)/26)*dt*(go?1:0);if(Math.floor(you.step/4)!==s0&&you.y===0&&!busy)SFX.step()
 if(you.y>0||you.vy>0){you.y+=you.vy*dt;you.vy-=1500*dt;if(you.y<=0){you.y=0;you.vy=0;SFX.land()}}
 // football
 if(Math.abs(ball.x-you.x)<34&&ball.y<60&&go&&Math.sign(ball.x-you.x)===go){ball.vx=go*(speed*1.15+90);ball.vy=230;ball.run=0;SFX.kick()}
 ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.vy-=1150*dt;ball.spin+=ball.vx*dt/26;ball.show-=dt
 if(ball.y<=0){ball.y=0;if(ball.vy<-90){if(Math.abs(ball.x-cam-view.w/2)<view.w/2)SFX.bounce();ball.vy*=-.55;if(ball.run>1)ball.show=1.6;ball.landed=true}else ball.vy=0;ball.vx*=Math.pow(.25,dt)}
 if(ball.x<30||ball.x>WORLD-30){ball.x=clamp(ball.x,30,WORLD-30);ball.vx*=-.6}
 if(Math.abs(ball.vx)<4)ball.vx=0
 // boats loop through the view with a slower drift than the shore
 for(const b of BOATS){b.go=Math.max(0,(b.go||0)-dt);if(!still.matches||b.go)b.x+=b.v*dt*(b.go>0?22:1);const span=view.w+600;b.sx=cam+(((b.x-cam*.55)%span)+span)%span-200}
 const target=aim();cam=still.matches?target:cam+(target-cam)*Math.min(1,dt*7);if(Math.abs(target-cam)<.3)cam=target
 intro+=((busy?0:1)-intro)*Math.min(1,dt*12)
 const box=$('intro');box.style.transform='translateX('+(homeCam()-cam)*view.s+'px)';box.style.opacity=intro<.02?0:intro;box.style.visibility=intro<.02||cam-homeCam()>view.w?'hidden':'visible'
 draw(t);onframe()
}
let onframe=()=>{}
function walkTo(x,then,quick){you.goal=clamp(x,40,WORLD-60);you.then=then;you.speed=Math.max(430,Math.abs(you.goal-you.x)/(quick?.9:3));if(still.matches&&quick)you.x=you.goal}
function jump(){
 if(busy)return
 if(Math.abs(ball.x-you.x)<95&&ball.y<170){
  ball.run=ball.landed||!ball.run?1:ball.run+1;ball.landed=false;ball.show=1.2
  ball.vy=560;ball.vx=(you.x+you.dir*30-ball.x)*1.1;SFX.kick(ball.run);return}
 if(you.y===0){you.vy=520;you.y=.1;SFX.jump()}
}
Promise.all([...NAMES.map(async n=>{const i=new Image();i.src='art/'+n+'.webp';await i.decode();art[n]=i;if(!n.startsWith('hills'))lit[n]=LOOK.map(l=>tint(i,l.light))}),document.fonts.load('900 100px Archivo','DEVESH'),document.fonts.load('30px Naini')]).then(()=>{ready=true;resize();addEventListener('resize',resize);requestAnimationFrame(t=>{last=t;tick(t)})})
