const worlds = [
 ['97b8','Red Light District','De Wallen · Neones, trapicheos y gritos desde el otro lado del canal.'],
 ['c13b','Dam Square','Cuando veas la alerta, salta. Las palomas quitan 7 de vida.'],
 ['2afe','Barrio Judío','Ámsterdam bajo la ocupación nazi · Un vecino judío huye de una patrulla.'],
 ['d997','Tulipanes','Entre el molino y los tulipanes, el viento levanta los pétalos.'],
 ['d0f4','Kindergarten','Al primer campanazo, toda la guardería rompe a llorar.'],
 ['6e4b','The Ghetto','Cae la noche en la cancha. Las hojas cruzan el asfalto.'],
 ['97e5','Supermercado','Última llamada en caja. Pelea entre dos filas de estanterías.']
].map(([id,name,info])=>{
 const img=new Image()
 img.src='assets/escenarios/'+id+'.webp'
 return {img,name,info}
})
const c=document.querySelector('canvas').getContext('2d')
const {sin,cos,abs,random}=Math
function box(x,y,w,h,color){
 c.fillStyle=color
 c.fillRect(Math.round(x),Math.round(y),w,h)
}
function oval(x,y,w,h,color){
 c.fillStyle=color
 c.beginPath()
 c.ellipse(x,y,w,h,0,0,7)
 c.fill()
}
function line(x,y,a,b,w,color){
 c.strokeStyle=color
 c.lineWidth=w
 c.lineCap='round'
 c.beginPath()
 c.moveTo(x,y)
 c.lineTo(a,b)
 c.stroke()
}
function label(str,x,y,size,color='#fff'){
 c.font='italic 1000 '+size+'px Arial'
 c.textAlign='center'
 c.fillStyle=color
 c.fillText(str,x,y)
}
function child(i,t,cry){
 const x=35+i*75,y=459+sin(i*3.4)*12
 const skin=['#ffc69b','#c47c55','#f6ad78'][i%3]
 const hair=['#573641','#392638','#f29938','#47222c'][i%4]
 oval(x,y,30,6,'#28132866')
 c.save()
 c.translate(x,y)
 for(const d of [-1,1]){
  box(d*9-6,-23,12,22,'#363456')
  box(d*10-8,-7,16,8,'#faf1d4')
 }
 c.translate(0,cry?abs(sin(t*10+i))*4:0)
 oval(0,-29,20,19,'#351937')
 oval(0,-30,18,17,['#fc4877','#298dc9','#ffb934','#55cb9b'][i%4])
 if(i%2)for(const d of [-1,1])oval(d*22,-69,10,11,hair)
 oval(0,-61,26,26,hair)
 oval(0,-56,23,20,skin)
 oval(-8,-76,15,7,hair)
 oval(0,-46,6,cry?5+sin(t*12+i)*2:1,'#79263b')
 for(const d of [-1,1]){
  line(d*7,-58,d*14,-61,3,'#392638')
  if(cry)box(d*12-2,-56,4,8+(i*9+t*42)%15,'#99ecff')
  line(d*15,-32,d*19,cry?-51:-24,9,skin)
 }
 c.restore()
}
function runner(x,t,soldier){
 const coat=soldier?'#435157':'#945b39'
 const step=sin(t*14)
 oval(x,540,36,6,'#10152366')
 c.save()
 c.translate(x,536-6*abs(step))
 c.rotate(.17)
 for(const d of [-1,1]){
  const k=step*d
  line(0,-44,16*k+6,-26-8*k,12,'#191a28')
  line(16*k+6,-26-8*k,28*k-11,-5-12*Math.max(0,-k),10,'#191a28')
  line(0,-76,-20*k,-55,10,coat)
  line(-20*k,-55,8-25*k,-63-10*k,8,coat)
 }
 box(-15,-84,30,50,coat)
 box(-15,-62,30,6,'#272336')
 oval(3,-96,11,14,'#daa17c')
 oval(1,-104,14,9,soldier?'#303a43':'#382330')
 box(-13,-104,31,5,'#272230')
 if(soldier)box(-15,-77,11,8,'#b52f32')
 else box(6,-79,6,6,'#ffdc54')
 c.restore()
}
function pigeon(x,y,t,d,flying){
 c.save()
 c.translate(x,y)
 c.scale(d,1)
 if(!flying){
  oval(0,10,18,3,'#27193877')
  box(-4,4,8,6,'#ca6045')
 }
 line(-22,-5,-5,0,6,'#30354e')
 oval(0,0,14,8,'#8997b1')
 oval(9,-5,6,9,'#276066')
 oval(10,-12,6,6,'#303449')
 box(12,-14,2,2,'#ffd56a')
 box(15,-12,6,3,'#fa9251')
 const w=flying?sin(t*22)*23:-4
 line(0,0,-13,w,10,'#454761')
 line(-5,0,-17,w,5,'#bec9d8')
 c.restore()
}
function scenery(t){
 const img=worlds[stage].img
 if(img.naturalWidth)c.drawImage(img,0,0,1120,630)
 if(stage===0){
  for(let i=0;i<75;i++)box((i*179+6*sin(i+t*2))%1120,390+i*17%61,17,2,'#ff91ae55')
  box(0,0,1120,380,'rgba(255,0,65,'+(.045+.04*sin(t*4))+')')
 }
 if(stage===1){
  for(let i=0;i<38;i++){
   const flying=i<12
   pigeon(flying?(i*191+t*95)%1210-40:i*187%1100+8*sin(i+t),
    flying?185+80*sin(t+i*4)+i*9:473+i*37%55,t+i,i%2||flying?1:-1,flying)
  }
 }
 if(stage===2){
  const x=((t+2)%13)*195-180
  if(x<1510)for(let i=0;i<3;i++)runner(x-[0,212,296][i],t+i,i>0)
 }
 if(stage===4)for(let i=0;i<15;i++)child(i,t,playing)
 if(stage===3||stage===5)for(let i=0;i<42;i++){
  const x=(i*173+t*(95+i))%1200-30
  const y=(i*43+t*28)%630+sin(t*3+i)*17
  oval(x,y,5,1+3*abs(sin(i+t*5)),stage===5?'#ed843c':i%2?'#ff3465':'#ffd444')
 }
 if(stage===6)box(0,0,1120,630,sin(t*3)>0.99?'#b3ffff20':'#0000')
}
function flock(t){
 if(stage!==1||!playing)return
 const elapsed=t-wave.time
 if(elapsed<0)return
 if(elapsed<1.1){
  box(405,119,310,40,'#9b1224')
  label((wave.dir===1?'▶▶  ':'')+'¡SALTA!'+(wave.dir===-1?'  ◀◀':''),560,149,27)
  return
 }
 const x=wave.dir===1?(elapsed-1.1)*720-50:1170-(elapsed-1.1)*720
 for(let i=0;i<9;i++)pigeon(x-wave.dir*i*15,527+sin(i*7+t*9)*19,t+i,wave.dir,true)
 for(const f of fighters)if(abs(f.x-x)<40&&f.jump<78&&!wave.hit.has(f)){
  wave.hit.add(f)
  damage(f,7,wave.dir)
 }
 if(elapsed>3.1)wave=newWave(t)
}
function newWave(t){
 return {time:t+2+random()*4,dir:random()<.5?1:-1,hit:new Set()}
}
