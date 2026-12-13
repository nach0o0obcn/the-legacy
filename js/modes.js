const levels=['Pussy','Easy','Medium','Hard','Hardcore!']
let level=Number(localStorage.legacyLevel??2)
let mobile=localStorage.legacyDevice?localStorage.legacyDevice==='Mobile':matchMedia('(pointer:coarse)').matches
let mode='duel',run=null
const arenas=['Red Light District','Dam Square','Jewish Quarter','Tulip Fields','Kindergarten','The Ghetto','Supermarket']
function home(){
 playing=false
 keys.clear()
 run=null
 fighters=[]
 for(const el of [result,$('#board'),$('#guide'),$('#touch'),$('#picker'),$('header')])el.hidden=true
 $('#home').hidden=false
}
function chooseMode(next){
 mode=next
 activate()
 $('#home').hidden=true
 showRoster(0)
}
function newRun(){
 const order=roster.map((_,i)=>i).filter(i=>!picks.includes(i))
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1))
  const a=order[i];order[i]=order[j];order[j]=a
 }
 const first=Number($('#arena').value)
 run={mode,id:picks[0],order:mode==='waves'?[picks[1],...order]:[picks[1]],first:first<0?Math.floor(random()*worlds.length):first,wins:0,given:0,taken:0,specials:0,rounds:[0,0],level:levels[level]}
 start()
}
function endRound(){
 playing=false
 keys.clear()
 const diff=fighters[0].hp-fighters[1].hp
 if(diff)run.rounds[diff>0?0:1]++
 const [a,b]=run.rounds,finished=a===2||b===2
 const waveNumber=run.wins+1
 if(a===2)run.wins++
 const more=a===2&&run.wins<run.order.length
 const final=finished&&!more
 run.progress=mode==='duel'?(a===2?'Win ':'Loss ')+a+'–'+b:run.wins===run.order.length?'Champion 8/8':'Wave '+waveNumber+'/8'
 $('#round').textContent=roster[run.id].name+'   '+a+' – '+b+'   '+roster[fighters[1].id].name+(mode==='waves'?'  ·  WAVE '+waveNumber+'/8':'')
 $('h2').textContent=!diff?'Draw':!finished?(diff>0?'Round won':'Round lost'):more?'Wave cleared':b===2?'Defeat':mode==='waves'?'Champion!':'Victory'
 $('#stats').textContent=run.given+' hits dealt · '+run.taken+' taken · '+run.specials+' specials'
 result.hidden=false
 $('#touch').hidden=$('header').hidden=true
 $('#record').hidden=!final
 $('#record input').value=localStorage.legacyName||''
 $('#again').textContent=!finished?(diff?'Next round':'Replay round'):more?'Next · '+roster[run.order[run.wins]].name:mode==='duel'?'Rematch':'New run'
 $('#again').onclick=()=>{
  if(final)return newRun()
  if(more)run.rounds=[0,0]
  start()
 }
 note(240,diff>0?720:65,.8,.24)
}
function records(){
 return JSON.parse(localStorage.legacyRecords||'[]')
}
function saveResult(e){
 e.preventDefault()
 const name=$('#record input').value.trim()
 if(!name||!run||$('#record').hidden)return
 const {id,level,progress,wins,given,taken,specials}=run
 const rows=[{name,id,mode,level,progress,wins,given,taken,specials},...records()]
 rows.sort((a,b)=>b.wins-a.wins||a.taken-b.taken||b.given-a.given)
 localStorage.legacyRecords=JSON.stringify(rows)
 localStorage.legacyName=name
 showBoard(mode)
}
function showBoard(filter){
 home()
 $('#home').hidden=true
 $('#board').hidden=false
 for(const m of ['duel','wave'])$('#'+m+'Scores').setAttribute('aria-pressed',String(filter.startsWith(m)))
 const body=$('tbody')
 body.replaceChildren()
 const rows=records().filter(row=>row.mode===filter)
 $('#empty').hidden=!!rows.length
 rows.forEach((r,i)=>{
  const row=body.insertRow()
  for(const val of [i+1,r.name,roster[r.id].name,r.level||'—',r.progress.replace('Campeón','Champion').replace('Oleada','Wave').replace('Victoria','Win').replace('Derrota','Loss').replace('Empate','Draw'),r.given,r.taken,r.specials])row.insertCell().textContent=val
 })
 $('#scroll').scrollTop=0
}
function initModes(){
 $('#duel').onclick=()=>chooseMode('duel')
 $('#waves').onclick=()=>chooseMode('waves')
 $('#ranking').onclick=()=>showBoard(mode)
 $('#duelScores').onclick=()=>showBoard('duel')
 $('#waveScores').onclick=()=>showBoard('waves')
 $('#return').onclick=$('#exit').onclick=$('#back').onclick=home
 $('#record').onsubmit=saveResult
 $('#difficulty').selectedIndex=level
 $('#difficulty').onchange=e=>{level=e.target.selectedIndex;localStorage.legacyLevel=level}
 function deviceLabel(){$('#device').textContent='Mode · '+(mobile?'Mobile':'PC')}
 deviceLabel()
 $('#device').onclick=()=>{
  mobile=!mobile
  localStorage.legacyDevice=mobile?'Mobile':'PC'
  deviceLabel()
 }
 $('#help').onclick=()=>{$('#home').hidden=true;$('#guide').hidden=false}
 $('#closeGuide').onclick=home
 const arena=$('#arena')
 arena.add(new Option('Random',-1))
 arenas.forEach((name,i)=>arena.add(new Option(name,i)))
 arena.value=localStorage.legacyArena||'-1'
 arena.onchange=()=>localStorage.legacyArena=arena.value
 home()
}
