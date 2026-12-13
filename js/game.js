const $=s=>document.querySelector(s)
const menu=$('#menu'),result=$('aside'),keys=new Set()
let stage=0,playing=false,time=0,fighters=[],wave,beat=0,audio,bus,specialUntil=-1
let sound=localStorage.legacyAudio!=='off'
function activate(){
 if(!audio){
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context)return
  audio=new Context()
  bus=audio.createGain()
  bus.connect(audio.destination)
 }
 audio.resume()
 bus.gain.value=sound?.45:0
}
function note(freq,end,duration,level,type='sine'){
 if(!audio||!sound)return
 const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime
 o.type=type
 o.frequency.setValueAtTime(freq,now)
 o.frequency.exponentialRampToValueAtTime(end,now+duration*.75)
 g.gain.setValueAtTime(.001,now)
 g.gain.linearRampToValueAtTime(level,now+.03)
 g.gain.exponentialRampToValueAtTime(.001,now+duration)
 o.connect(g).connect(bus)
 o.start()
 o.stop(now+duration)
}
function cry(pitch){
 if(!audio||!sound)return
 const voice=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
 voice.type='sawtooth'
 voice.frequency.setValueCurveAtTime([.68,1,1.16,1.06,1.11,1,.95,.97,.87,.69,.58].map(v=>v*pitch),now,.86)
 gain.gain.setValueCurveAtTime([0,.045,.051,.035,.04,.034,.023,.014,0],now,.86)
 for(const hz of [850,1280,2850]){
  const filter=audio.createBiquadFilter()
  filter.type='bandpass'
  filter.frequency.value=hz
  filter.Q.value=4
  voice.connect(filter).connect(gain)
 }
 gain.connect(bus)
 voice.start()
 voice.stop(now+.87)
}
// BPM, tónica, timbre, bajo por compás, melodía en corcheas y bombo.
const scores=[
 [128,55,'sawtooth',[0,-2,-5,-2],[0,null,7,10,12,10,7,null,3,7,null,10,7,5,3,null],'10101010'],
 [112,65.41,'triangle',[0,5,7,0],[4,7,12,null,9,7,4,2,0,null,4,7,9,null,7,2],'10010100'],
 [82,49,'sine',[0,-5,3,-2],[12,null,10,null,7,8,7,null,3,null,2,null,0,null,null,null],'10000010'],
 [122,73.42,'triangle',[0,7,9,5],[0,4,7,12,11,7,4,7,9,12,14,16,14,12,9,7],'10001000'],
 [105,82.41,'sine',[0,5,0,7],[7,4,7,null,9,7,4,null,0,2,4,7,4,2,0,null],'10001010'],
 [94,43.65,'square',[0,0,-2,3],[0,null,null,3,5,null,3,null,0,12,null,10,null,7,5,null],'10010011'],
 [138,61.74,'triangle',[0,2,5,7],[12,7,4,7,null,9,7,4,12,11,9,7,4,null,2,7],'10110100']
]
let step=0
function soundtrack(){
 if(time<beat)return
 const [bpm,root,type,bass,melody,drums]=scores[stage]
 const i=step++,unit=30/bpm,key=bass[Math.floor(i/8)%4],n=melody[i%16]
 beat+=unit
 const low=root*2**(key/12)
 if(i%2===0)note(low,low*.98,unit*1.9,.26,'triangle')
 if(drums[i%8]==='1')note(155,35,.18,.35)
 if(i%4===2)note(2100,450,.095,.044,'triangle')
 if(n!==null){
  const hz=root*4*2**((n+key)/12)
  note(hz,hz,unit*1.8,type==='square'||type==='sawtooth'?.045:.14,type)
  if(i%8===0)note(hz*1.5,hz*1.5,unit*3,.06)
 }
 if(stage===4)cry(440+random()*220)
 if(stage===6&&i%12===0)note(1210,1210,.15,.07)
}
function select(i){
 stage=(i+worlds.length)%worlds.length
 localStorage.legacyStage=stage
 $('h1').textContent=worlds[stage].name
 $('p').textContent=worlds[stage].info
 document.querySelectorAll('nav button').forEach((el,j)=>el.setAttribute('aria-pressed',j===stage))
}
worlds.forEach(({name,img},i)=>{
 const b=document.createElement('button')
 b.title=name
 b.setAttribute('aria-label',name)
 b.innerHTML='<span>0'+(i+1)+'</span>'
 b.style.backgroundImage='url("'+img.src+'")'
 b.onclick=()=>{select(i);activate();note(320,580,.13,.18)}
 $('nav').append(b)
})
select(Number(localStorage.legacyStage)||0)
initRoster()
initModes()
function start(){
 if(!run)return newRun()
 stage=(run.first+run.wins)%worlds.length
 activate()
 note(880,870,.65,.25)
 menu.hidden=result.hidden=true
 $('#back').hidden=$('#touch').hidden=false
 time=beat=step=0
 specialUntil=-1
 playing=true
 keys.clear()
 wave=newWave(0)
 fighters=[300,820].map((x,i)=>({x,hp:100,jump:0,v:0,dir:i?-1:1,ready:0,attack:0,hurt:0,walk:0,
  id:i?run.order[run.wins]:run.id,slow:0,stun:0,fly:0,cast:null,combo:0}))
}
function soundLabel(){$('#sound').textContent=sound?'♫ Audio':'♫ Silencio'}
soundLabel()
$('#sound').onclick=()=>{
 sound=!sound
 localStorage.legacyAudio=sound?'on':'off'
 activate()
 soundLabel()
 note(450,700,.2,.13)
}
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
window.onkeydown=e=>{
 if(e.target.tagName==='INPUT')return
 if(!$('#picker').hidden){
  if(e.code==='Escape')$('#closePicker').click()
  return
 }
 if(e.code==='Escape')return home()
 if(!menu.hidden){
  if(e.code==='ArrowRight')select(stage+1)
  if(e.code==='ArrowLeft')select(stage-1)
  if(e.code==='Enter'&&e.target===document.body)newRun()
 }else if(playing&&!e.repeat)press(e.code)
}
function press(code){
 if(code==='KeyC')specialUntil=time+.32
 keys.add(code)
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}
function damage(f,n,d,source){
 if(source)run[source===fighters[0]?'given':'taken']++
 if(f.combo<5)f.combo=0
 f.hp=Math.max(0,f.hp-n)
 f.hurt=.18
 f.x=Math.max(55,Math.min(1065,f.x+d*26))
 note(180,32,.21,.42,'triangle')
}
function update(dt){
 soundtrack()
 fighters.forEach((f,i)=>{
  const enemy=fighters[1-i],dist=abs(f.x-enemy.x)
  if(!enemy.hp||!f.hp)return
  f.moving=false
  f.dir=f.x<enemy.x?1:-1
  f.hurt=Math.max(0,f.hurt-dt)
  f.attack=Math.max(0,f.attack-dt)
  const move=i?(dist>112?f.dir:0):Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
  if(!i&&!f.jump&&keys.has('ArrowUp')&&time>=f.stun&&!f.cast)f.v=730
  f.v-=1550*dt
  f.jump=Math.max(0,f.jump+dt*f.v)
  if(!f.jump){f.v=0;f.fly=0}
  if(f.fly)f.x=Math.max(55,Math.min(1065,f.x+f.fly*dt))
  if(f.stun>time){f.cast=null;return}
  if(f.cast){runSpecial(f,dt);return}
  if(f.fly)return
  if(f.hurt||f.attack)return
  if(f.combo===5&&(i||keys.has('KeyC')||time<=specialUntil)){castSpecial(f,enemy);return}
  if(move&&(move!==f.dir||dist>80||f.jump>120)){
   f.moving=true
   f.x=Math.max(55,Math.min(1065,f.x+move*dt*(i?142+run.wins*10:295)*(time<f.slow?.5:1)))
   f.walk+=dt*13
  }
  if(time<f.ready||!(i?dist<132:keys.has('KeyZ')||keys.has('KeyX')))return
  f.kick=i?random()<.5:keys.has('KeyX')
  f.attack=.25
  f.ready=time+(i?.77+random()*.5:f.kick?.58:.36)
  if(dist<(f.kick?178:139)&&abs(f.jump-enemy.jump)<100){
   damage(enemy,i?9:f.kick?15:9,f.dir,f)
   if(f.combo<5&&++f.combo===5)note(440,1320,.44,.28)
   if(!i&&!f.kick)enemy.ready=Math.max(enemy.ready,time+.4)
  }else if(f.combo<5)f.combo=0
 })
}
function drawFighter(f,i){
 const {color,shade}=roster[f.id],ink='#110f24'
 const ballet=f.cast&&f.id===1
 const spin=ballet?progress(f):0
 const stride=sin(f.walk)*12
 const hit=ballet?Math.max(0,1-abs(spin-.61)*5):sin(f.attack*12)
 oval(f.x,563,75,12,'#100d2399')
 c.save()
 c.translate(f.x,560-f.jump)
 c.scale(f.dir,1)
 if(!f.hp)c.rotate(-1.48)
 if(f.cast&&f.id===6){dino(f);c.restore();return}
 if(ballet)c.scale(cos(Math.min(1,spin/.61)*Math.PI*2),1)
 if(f.cast&&f.id===7)for(const d of [-1,1])for(let n=0;n<6;n++){
  line(d*22,-122,d*(105-n*9),-223+n*24,20,'#fff9e2')
 }
 function limb(x,y,a,b,w,col){
  line(x,y,a,b,w+8,ink)
  line(x,y,a,b,w,col)
  line(x-3,y-3,a-3,b-3,w*.28,'#ffffff2e')
 }
 for(const d of [-1,1]){
  const kick=d===1&&(f.kick||ballet)?hit:0
  const x=d*(ballet?14+stride:46+stride)+kick*122,y=(ballet?-24:-10)-109*kick
  const knee=d*31+12+kick*24
  limb(0,-95,knee,-60-63*kick,34,'#343558')
  limb(knee,-60-63*kick,x,y-7,25,'#22203e')
  if(ballet)limb(x,y,x+6,y+19,12,color)
  else limb(x-6,y,x+14,y,14,color)
 }
 c.translate(f.hurt?-14:hit*9,3*sin(time*6+i))
 limb(0,-103,6,-151,55,shade)
 limb(-7,-116,-9,-151,36,color)
 box(-29,-106,58,11,ink)
 line(-17,-140,17,-140,6,ink)
 label(roster[f.id].name[0],0,-117,21,ink)
 portrait(f,6,-205,82)
 for(const d of [1,-1]){
  const punch=d===1&&!f.kick&&!ballet?hit:0
  const elbow=d*34+27*punch
  limb(d*19,-146,elbow,-121-30*punch,22,shade)
  const x=ballet?d*82:d*30+26+78*punch
  limb(elbow,-121-30*punch,x,-157,19,ink)
  limb(x,-155,x+5,-164,22,color)
 }
 props(f)
 if(f.hurt)for(let k=0;k<11;k++)line(24,-140,24+cos(k*9)*60,sin(k*9)*60-140,4,'#ffec89')
 c.restore()
}
function hud(){
 for(const [i,f] of fighters.entries()){
  const x=i?630:45
  box(x,73,445,32,'#100e1e')
  box(x+5+(i?4.35*(100-f.hp):0),78,4.35*f.hp,22,i?'#ff3657':'#28deff')
  const a=roster[f.id]
  c.drawImage(a.faces[0].sprite,x+(i?410:6),74,26,30)
  label((i?'CPU · ':'TÚ · ')+a.name+'   '+f.hp,x+217,97,20,'#fff')
  box(x,106,445,29,'#100e1ee6')
  const msg=f.stun>time?'PARÁLISIS':f.slow>time?'BEBÉ · LENTO '+Math.ceil(f.slow-time)+' s':a.power+(f.cast?' !':f.combo<5?' · '+f.combo+'/5':i?' · LISTO':' · LISTO [C]')
  if(!i)$('[data-key=KeyC]').textContent=f.combo===5?'¡Especial!':'Esp. '+f.combo+'/5'
  for(let k=0;k<5;k++)box(x+k*89,135,86,5,k<f.combo?a.color:'#171525')
  label(msg,x+220,127,19,a.color)
 }
 label(Math.max(0,Math.ceil(60-time)),560,104,48)
 if(mode==='waves'){
  box(501,109,118,27,'#100e1ee6')
  label('OLA '+(run.wins+1)+'/8',560,129,18,'#ffdc54')
 }
}
let last=performance.now()
function frame(now){
 const dt=Math.min(.04,(now-last)/1000)
 last=now
 if(result.hidden)time+=dt
 scenery(time)
 if(playing){
  if(playing)update(dt)
  fighters.forEach(drawFighter)
  fighters.forEach(effects)
  flock(time)
  hud()
  if(playing&&(time>=60||fighters.some(f=>!f.hp))){
   endRound()
  }
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
