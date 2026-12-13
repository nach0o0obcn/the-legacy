// Coordenadas sobre una vista de 160 x 160 con la foto centrada y sin deformar.
// Reposo, golpe, reacción, especial. Los originales nunca se reescriben.
const roster=[
 ['Nacho','Scorpion','Venom spit · −20 HP', '#86ed56','#24594e',[
 ['Nachoo',68,75,71,99],['Naccho',74,69,70,104],['Nachoooo',75,68,72,109],['Nacho',70,70,69,98]]],
 ['Mich','Pointe','Spinning kick · −20 HP','#ff9ed7','#ad397e',[
 ['Miich ',75,65,84,102],['Michhi',75,61,56,71],['Michhh',70,48,53,69],['Michelle',81,58,79,99]]],
 ['Anais','Milk Blast','Milk spray · −20 HP','#fff3c9','#ad7644',[
 ['Anaiis',72,59,59,87],['Anais',77,65,91,125],['anasiss',74,60,75,99],['Anaiss',80,62,60,93]]],
 ['Wessel','Dad Mode','Half speed for 5s','#58ddff','#29689d',[
 ['Wessel',92,73,87,130],['Wesss',74,52,67,92],['Wessell',85,23,21,35],['Weeesel',79,28,21,33]]],
 ['Paul','Rocker','Stun and −20 HP','#ff573f','#92254e',[
 ['Paul',77,67,73,98],['Paul sin barba',73,69,87,121],['Paulrock',89,65,76,108],['Paul roquero',71,52,63,82]]],
 ['Anastasia','Viola','Sonic burst · −20 HP','#be9bff','#573f98',[
 ['Anastasia',75,60,66,89],['Anast',90,62,70,94],['Anas',80,54,102,108],['anastasia violi',79,34,35,54]]],
 ['Luuk','Dino','Launch and −30 HP','#68eea6','#188171',[
 ['Luuuks',81,73,84,103],['Luuk',84,54,64,78],['Luuks',86,56,84,106],['Luukkk',78,44,55,76]]],
 ['Emma','Angel Gaze','Light beam · −30 HP','#ffcf59','#b85678',[
 ['Emma',75,37,39,47],['Dina',75,39,38,33],['Emma Dina',77,36,39,36],['Emmaaa',71,29,39,46]]],
 ['Vic','Taco by Weight','Dog meat tacos · −20 HP','#ffad3e','#bb4631',
  Array(4).fill(['Vic tio',80,76,78,101])]
].map(([name,power,detail,color,shade,photos])=>{
 const faces=photos.map(([file,x,y,w,h])=>{
  const sprite=document.createElement('canvas'),img=new Image()
  sprite.width=128
  sprite.height=152
  img.onload=()=>{
   const factor=Math.max(img.width,img.height)/160
   const ctx=sprite.getContext('2d')
   ctx.beginPath()
   ctx.moveTo(64,1)
   ctx.bezierCurveTo(154,1,132,147,64,151)
   ctx.bezierCurveTo(-4,147,-26,1,64,1)
   ctx.clip()
   ctx.drawImage(img,img.width/2+(x-80-w/2)*factor,img.height/2+(y-80-h/2)*factor,w*factor,h*factor,0,0,128,152)
  }
  img.src='Personajes/'+encodeURIComponent(file+'.jpg')
  return {sprite,img}
 })
 return {name,power,detail,color,shade,faces}
})
const picks=[0,1].map((n)=>Number(localStorage['legacyPlayer'+n]??n))
let slot=0
function portrait(f,x,y,w){
 const a=roster[f.id]
 const index=f.hurt||!f.hp?2:f.cast?3:f.attack||f.jump?1:0
 const step=f.moving?sin(f.walk):0
 const tilt=f.hurt?-.36:f.attack?.21:f.jump?-.13:step*.09
 const talk=f.cast?abs(sin(time*17)):f.hurt||f.attack?1:abs(step)*.36
 c.save()
 c.translate(x+step*3,y-abs(step)*5)
 c.rotate(tilt)
 oval(0,0,w*.54,w*.63,'#140f21')
 oval(0,0,w*.52,w*.61,'#fff2d6')
 const face=a.faces[index].sprite
 // Mandíbula de papel articulada, con el recorte original encima.
 const cut=105,scale=w*1.18/152
 const gap=talk*w*.055
 if(gap)oval(0,w*.23,w*.29,gap,'#441c29')
 c.drawImage(face,0,cut,128,152-cut,-w/2,(cut-76)*scale+gap,w,(152-cut)*scale)
 c.drawImage(face,0,0,128,cut,-w/2,-w*.59,w,cut*scale+.6)
 c.restore()
}
function showRoster(next){
 slot=next
 $('#picker').hidden=false
 $('#picker').scrollTop=0
 for(const [i,b] of [...document.querySelectorAll('#grid button')].entries()){
  b.classList.toggle('chosen',i===picks[slot])
  b.disabled=next===1&&i===picks[0]
 }
 $('#who').textContent=(mode==='waves'?'WAVES':'1 VS CPU')+' / '+(slot?'CHOOSE OPPONENT':'CHOOSE FIGHTER')
 $('#hint').textContent=slot?'Choose to start · First to 2 rounds':'Pick your fighter and starting arena'
}
function pick(i){
 if(i===roster.length){
  const pool=roster.map((_,id)=>id).filter(id=>!slot||id!==picks[0])
  i=pool[Math.floor(random()*pool.length)]
 }
 if(!slot&&i===picks[1])picks[1]=picks[0]
 picks[slot]=i
 if(!slot)return showRoster(1)
 picks.forEach((id,j)=>localStorage['legacyPlayer'+j]=id)
 $('#picker').hidden=true
 newRun()
}
function initRoster(){
 const randomCard={name:'Random',power:'Lucky draw',detail:'Surprise me',color:'#ffdc54'}
 ;[...roster,randomCard].forEach((a,i)=>{
  const b=document.createElement('button')
  b.style.setProperty('--accent',a.color)
  if(a.faces)b.append(a.faces[0].sprite)
  else b.innerHTML='<i>?</i>'
  for(const str of [a.name,a.power,a.detail]){
   const s=document.createElement('span')
   s.textContent=str
   b.append(s)
  }
  b.onclick=()=>pick(i)
  $('#grid').append(b)
 })
 $('#closePicker').onclick=()=>slot?showRoster(0):home()
}
