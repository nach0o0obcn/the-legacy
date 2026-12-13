function castSpecial(f,target){
 if(f.combo!==5)return
 if(f===fighters[0])run.specials++
 const duration=[1,1.35,1,1.15,2.4,1.55,1.85,1.3,1.25][f.id]
 f.cast={start:time,end:time+duration,duration,target,hit:false,beat:-1}
 f.combo=0
 const hz=[170,720,380,500,130,480,88,940,290][f.id]
 note(hz,hz*(f.id===6?.25:1.55),duration,.22,f.id===6?'sawtooth':'triangle')
}
function progress(f){
 return Math.max(0,Math.min(1,(time-f.cast.start)/f.cast.duration))
}
function runSpecial(f,dt){
 const s=f.cast,t=s.target,p=progress(f)
 if(f.id===1&&p<.56){
  f.x+=f.dir*Math.min(1400*dt,Math.max(0,abs(t.x-f.x)-118))
  f.walk+=dt*19
 }
 if(f.id===4||f.id===5){
  const beat=Math.min(8,Math.floor(p*9))
  if(beat!==s.beat){
   s.beat=beat
   const freq=[1,1.5,2,1.5,1.33,1.2,1,1.5,2][beat]*(f.id===4?110:440)
   note(freq,freq*1.04,.28,.09,f.id===4?'sawtooth':'triangle')
   note(freq*1.5,freq*1.49,.22,.07)
  }
 }
 if(!s.hit&&p>=[.55,.61,.55,.44,.12,.43,.48,.44,.58][f.id]){
  s.hit=true
  if(f.id===3)t.slow=time+5
  else{
   damage(t,f.id===6||f.id===7?30:20,f.dir,f)
   if(f.id===4){t.stun=s.end;t.cast=null;t.attack=0;t.pending=false}
   if(f.id===6){t.v=825;t.fly=f.dir*695}
  }
 }
 if(time>=s.end)f.cast=null
}
function dino(f){
 const green='#65db80',dark='#12293a'
 line(-48,-124,-174,-87,38,dark)
 line(-48,-124,-174,-87,28,green)
 line(-168,-87,-224,-122,12,green)
 for(const x of [-47,37]){
  line(x,-100,x-9,-22,54,dark)
  line(x,-100,x-9,-22,43,'#309769')
  line(x-21,-16,x+25,-16,27,green)
 }
 oval(-8,-141,99,104,dark)
 oval(-8,-141,91,97,green)
 oval(22,-128,53,70,'#f8e99e')
 for(let j=0;j<5;j++)oval(-100+j*12,-150-j*25,12,15,'#187053')
 line(48,-158,91,-144,18,dark)
 line(91,-144,101,-159,11,green)
 oval(31,-250,104,89,dark)
 oval(31,-250,97,82,green)
 oval(116,-252,78,56,dark)
 oval(116,-259,73,45,green)
 oval(158,-270,7,5,dark)
 oval(107,-220,74,16+18*abs(sin(time*12)),'#8e2346')
 for(let k=0;k<6;k++)line(89+k*16,-240,90+k*16,-229,8,'white')
 oval(55,-296,15,19,'#ffec55')
 oval(60,-296,6,14,dark)
 portrait(f,-14,-245,88)
}
function props(f){
 if(f.slow>time){
  oval(25,-119,34,32,'#ffd57f')
  oval(33,-118,20,19,'#ffe9c3')
  for(const x of [25,41])oval(x,-120,2,3,'#49362c')
  oval(33,-109,6,5,'#58b1f1')
 }
 if(!f.cast)return
 const p=progress(f)
 if(f.id===1){
  for(let i=-5;i<=5;i++)line(i*4,-107,i*11,-80,15,i%2?'#ff8bcd':'#fff1ff')
 }
 if(f.id===4){
  line(49,-143,40,-182,11,'#181124')
  oval(41,-182,12,13,'#c7c6db')
  line(31,-180,51,-180,3,'#24152b')
 }
 if(f.id===5){
  line(18,-165,111,-150,11,'#592928')
  for(let i=0;i<2;i++)oval(34+i*27,-161+i*5,19,21,'#b75524')
  line(20,-165,98,-151,4,'#ffd983')
  const off=sin(p*30)*27
  line(15+off,-110-off,100+off,-209-off,5,'#ffeac9')
 }
 if(f.id===7){
  c.strokeStyle='#ffde56'
  c.lineWidth=7
  c.beginPath();c.ellipse(6,-270,44,10,0,0,7);c.stroke()
 }
}
function effects(f){
 if(!f.cast)return
 const s=f.cast,t=s.target,p=progress(f),id=f.id
 const x=f.x+f.dir*(id===6?130:38),y=560-f.jump-(id===6?225:id===2?140:193)
 const dx=t.x-x,dy=409-t.jump-y
 const col=roster[id].color
 c.save()
 c.globalAlpha=Math.min(1,(1-p)*5)
 c.shadowBlur=12;c.shadowColor=col
 if(id===8){
  for(let j=0;j<3;j++){
   const k=(p-j*.13)/.58
   if(k<0||k>1)continue
   c.save()
   c.translate(x+dx*k,y+dy*k-(90+j*38)*sin(k*Math.PI))
   c.rotate(f.dir*(k*6.28+j))
   c.shadowBlur=0
   oval(0,0,34,21,'#472136')
   oval(0,0,31,18,'#ffb934')
   for(let n=-3;n<=3;n++)oval(8*n,-11+abs(n)*2,7,9,['#75c832','#9b3920','#ec3943','#71332c'][n+3&3])
   oval(0,5,30,13,'#ffe177')
   for(let n=-2;n<=2;n++)oval(n*9,6+sin(n*3)*6,2,2,'#dc8523')
   c.restore()
  }
 }else if(id===0||id===2){
  for(let j=0;j<48;j++){
   const k=(p-j*.009)/.55
   if(k<0||k>1)continue
   oval(x+dx*k,y+dy*k-48*sin(k*Math.PI)+sin(j*51)*8,5+j%6,4+j%5,j%3?col:'#fff')
  }
 }else if(id===1){
  c.strokeStyle=col;c.lineWidth=8
  c.beginPath();c.ellipse(f.x,437-f.jump,147,35,-.18,p*16,p*16+4.4);c.stroke()
 }else if(id===3){
  label('🍼',x+dx*Math.min(1,p/.44),y+dy*Math.min(1,p/.44)-95*sin(Math.min(1,p/.44)*Math.PI),62)
 }else if(id===7){
  for(const d of [-1,1])line(x-27*f.dir+d*15,y-16,x+dx*Math.min(1,p/.44),y+dy*Math.min(1,p/.44),6,'#fff6a1')
  for(let k=0;k<18;k++)label('✦',t.x+sin(k*5)*95,388-t.jump+cos(k*9+p*6)*85,24,col)
 }else{
  for(let j=0;j<6;j++){
   const k=(p*2+j/6)%1
   const xx=x+dx*k,yy=y+dy*k
   c.strokeStyle=col;c.lineWidth=5
   c.beginPath();c.ellipse(xx,yy,12+k*22,25+k*81,0,0,7);c.stroke()
   if(id!==6)label(j%2?'♫':'♪',xx,yy+sin(time*8+j)*70,45,'white')
  }
 }
 c.restore()
}
