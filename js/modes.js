let mode='duel',run=null,choosing=false
function home(){
 playing=false
 keys.clear()
 run=null
 fighters=[]
 choosing=false
 for(const el of [menu,result,$('#board'),$('#touch'),$('#picker'),$('#back')])el.hidden=true
 $('#home').hidden=false
 select(Number(localStorage.legacyStage)||0)
}
function chooseMode(next){
 mode=next
 activate()
 $('#home').hidden=true
 choosing=true
 showRoster(0)
}
function setupFight(){
 choosing=false
 menu.hidden=false
 $('#back').hidden=false
 $('#swap').hidden=$('#pick1').hidden=mode==='waves'
 $('#menu small').textContent=mode==='waves'?'8 OLEADAS  /  ELIGE EL PRIMER ESCENARIO':'1 VS CPU  /  ELIGE ESCENARIO'
 refreshPicks()
}
function newRun(){
 const order=roster.map((_,i)=>i).filter(i=>i!==picks[0])
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1))
  const a=order[i];order[i]=order[j];order[j]=a
 }
 run={mode,id:picks[0],order:mode==='waves'?order:[picks[1]],first:stage,wins:0,given:0,taken:0,specials:0}
 start()
}
function endRound(){
 playing=false
 keys.clear()
 const diff=fighters[0].hp-fighters[1].hp
 const round=run.wins+1
 if(diff>0)run.wins++
 const more=diff>0&&run.wins<run.order.length
 const verdict=diff>0?'Victoria':diff<0?'Derrota':'Empate'
 run.progress=mode==='duel'?verdict:run.wins===run.order.length?'Campeón 8/8':'Oleada '+round+'/8'
 $('#round').textContent=roster[run.id].name+' · '+(mode==='duel'?'1 VS CPU':'OLEADA '+round+'/8')+' · '+roster[fighters[1].id].name
 $('h2').textContent=mode==='waves'&&diff>0&&!more?'¡Campeón!':verdict
 $('#stats').textContent=run.given+' golpes dados · '+run.taken+' recibidos · '+run.specials+' especiales'
 result.hidden=false
 $('#touch').hidden=$('#back').hidden=true
 $('#record').hidden=more
 $('#record input').value=localStorage.legacyName||''
 $('#again').textContent=more?'Siguiente · '+roster[run.order[run.wins]].name:mode==='duel'?'Revancha':'Nueva serie'
 $('#again').onclick=()=>{
  if(more)start()
  else{stage=run.first;newRun()}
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
 const {id,progress,wins,given,taken,specials}=run
 const rows=[{name,id,mode,progress,wins,given,taken,specials},...records()]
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
  for(const val of [i+1,r.name,roster[r.id].name,r.progress,r.given,r.taken,r.specials])row.insertCell().textContent=val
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
 $('#start').onclick=newRun
 home()
}
