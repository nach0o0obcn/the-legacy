const $=s=>document.querySelector(s)
const result=$('aside'),keys=new Set()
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
 bus.gain.value=.45
}
function note(freq,end,duration,level,type='sine'){
 if(!audio)return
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
 if(!sound)return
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
initRoster()
initModes()
function start(){
 if(!run)return newRun()
 stage=(run.first+run.wins)%worlds.length
 activate()
 note(880,870,.65,.25)
 result.hidden=true
 $('header').hidden=false
 $('#touch').hidden=!mobile
 shake=0
 taps.clear()
 time=beat=step=0
 specialUntil=-1
 playing=true
 keys.clear()
 wave=newWave(0)
 fighters=[300,820].map((x,i)=>({x,hp:100,jump:0,v:0,dir:i?-1:1,ready:i?1:0,guardUntil:0,think:0,attack:0,hurt:0,walk:0,
  id:i?run.order[run.wins]:run.id,slow:0,stun:0,fly:0,cast:null,combo:0}))
}
function soundLabel(){
 $('#music').textContent=$('#sound').textContent=sound?'Music · On':'Music · Off'
}
soundLabel()
$('#music').onclick=$('#sound').onclick=()=>{
 sound=!sound
 localStorage.legacyAudio=sound?'on':'off'
 soundLabel()
}
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
const taps=new Map()
window.onkeydown=e=>{
 if(e.code==='Escape')return $('#picker').hidden?home():$('#closePicker').click()
 if(!playing||e.repeat)return
 if(e.code.startsWith('Arrow'))e.preventDefault()
 press(e.code)
}
function press(code){
 if(code==='KeyC')specialUntil=time+.32
 taps.set(code,time+.16)
 keys.add(code)
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{keys.clear();taps.clear()}
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}
function held(key){return keys.has(key)||taps.get(key)>time}
function damage(f,n,d,source){
 shake=n>=20?.18:.08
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
  const speed=[75,111,148,185,225][level]+run.wins*6
  if(i&&time>=f.think){
   f.think=time+[.9,.68,.5,.34,.22][level]
   if(dist<200&&!f.attack&&random()<[0,.05,.13,.24,.34][level])f.guardUntil=time+.28
   if(level>2&&dist>180&&dist<390&&!f.jump&&!f.cast&&f.stun<=time&&random()<.12)f.v=690
  }
  f.guard=!f.hurt&&!f.jump&&!f.attack&&!f.cast&&f.stun<=time&&(i?time<f.guardUntil:keys.has('ArrowDown'))
  const move=i?(dist>112?f.dir:0):Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
  if(!i&&!f.jump&&!f.guard&&held('ArrowUp')&&time>=f.stun&&!f.cast)f.v=730
  f.v-=1550*dt
  f.jump=Math.max(0,f.jump+dt*f.v)
  if(!f.jump){f.v=0;f.fly=0}
  if(f.fly)f.x=Math.max(55,Math.min(1065,f.x+f.fly*dt))
  if(f.stun>time){f.cast=null;return}
  if(f.cast){runSpecial(f,dt);return}
  if(f.fly||f.guard)return
  if(f.hurt){f.pending=false;return}
  if(f.pending&&f.attack<=.16){
   f.pending=false
   strike(f,i,enemy,dist)
  }
  if(f.attack)return
  if(f.combo===5&&(i||keys.has('KeyC')||time<=specialUntil)){castSpecial(f,enemy);return}
  if(move&&(move!==f.dir||dist>80||f.jump>120)){
   f.moving=true
   f.x=Math.max(55,Math.min(1065,f.x+move*dt*(i?speed:295)*(time<f.slow?.5:1)))
   f.walk+=dt*13
  }
  if(time<f.ready||!(i?dist<132:held('KeyZ')||held('KeyX')))return
  f.kick=i?random()<.5:held('KeyX')
  if(!i){taps.delete('KeyX');taps.delete('KeyZ')}
  f.attack=.25
  f.pending=true
  f.ready=time+(i?[1.65,1.15,.82,.59,.42][level]+random()*.28:f.kick?.58:.36)
 })
}
function strike(f,i,enemy,dist){
  if(dist<(f.kick?178:139)&&abs(f.jump-enemy.jump)<100){
   if(enemy.guard){
    f.ready+=.15
    if(f.combo<5)f.combo=0
    note(330,120,.1,.18)
    return
   }
   damage(enemy,i?[5,7,9,10,12][level]:f.kick?15:9,f.dir,f)
   if(f.combo<5&&++f.combo===5)note(440,1320,.44,.28)
   if(!i&&!f.kick)enemy.ready=Math.max(enemy.ready,time+(level<3?.4:.24))
  }else if(f.combo<5)f.combo=0
}
function hud(){
 for(const [i,f] of fighters.entries()){
  const x=i?630:45
  box(x,73,445,32,'#100e1e')
  box(x+5+(i?4.35*(100-f.hp):0),78,4.35*f.hp,22,i?'#ff3657':'#28deff')
  for(let n=0;n<2;n++)oval(x+205+n*30,58,8,8,run.rounds[i]>n?'#ffdc54':'#221733')
  const a=roster[f.id]
  c.drawImage(a.faces[0].sprite,x+(i?410:6),74,26,30)
  label((i?'CPU · ':'YOU · ')+a.name+'   '+f.hp,x+217,97,20,'#fff')
  box(x,106,445,29,'#100e1ee6')
  const msg=f.stun>time?'STUNNED':f.slow>time?'SLOWED '+Math.ceil(f.slow-time)+' s':a.power+(f.cast?' !':f.combo<5?' · '+f.combo+'/5':i?' · READY':' · READY [C]')
  if(!i)$('[data-key=KeyC]').textContent=f.combo===5?'Special':'SP '+f.combo+'/5'
  for(let k=0;k<5;k++)box(x+k*89,135,86,5,k<f.combo?a.color:'#171525')
  label(msg,x+220,127,19,a.color)
 }
 label(Math.max(0,Math.ceil(60-time)),560,104,48)
 if(mode==='waves'){
  box(501,109,118,27,'#100e1ee6')
  label('WAVE '+(run.wins+1)+'/8',560,129,18,'#ffdc54')
 }
}
let last=performance.now()
function frame(now){
 const dt=Math.min(.04,(now-last)/1000)
 last=now
 if(result.hidden)time+=dt
 if(!run)backdrop(time)
 else{
  c.save()
  shake=Math.max(0,shake-dt)
  if(shake)c.translate(sin(time*142)*shake*40,0)
  scenery(time)
  if(playing)update(dt)
  fighters.forEach(drawFighter)
  fighters.forEach(effects)
  flock(time)
  comments()
  c.restore()
  hud()
  if(playing&&time<1.3){
   box(325,195,470,87,'#0b0815da')
   label('ROUND '+(run.rounds[0]+run.rounds[1]+1),560,239,40,'#ffdc54')
   label(arenas[stage],560,268,22)
  }
  if(playing&&(time>=60||fighters.some(f=>!f.hp))){
   endRound()
  }
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
