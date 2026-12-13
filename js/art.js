let shake=0
function polygon(fill,...p){
 c.beginPath()
 c.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.closePath()
 c.fillStyle=fill
 c.fill()
}
function backdrop(t){
 const g=c.createRadialGradient(560,300,30,560,300,670)
 g.addColorStop(0,'#493453');g.addColorStop(.65,'#20192f');g.addColorStop(1,'#0c0a18')
 box(0,0,1120,630,g)
 for(let i=0;i<80;i++)box(i*157%1120,i*419%330,2,2,'#fff6')
 for(let j=0;j<2;j++)for(let i=0;i<18;i++){
  const x=i*68-18*j,y=345+sin(i*42+j)*65+75*j
  const ink=j?'#100f1f':'#27213b'
  box(x,y,65,530-y,ink)
  polygon(ink,x,y+1,x+33,y-44,x+65,y+1)
  box(x+25,y-45,16,20,ink)
  for(let k=0;k<12;k++)if((i+k)%3!==0)box(x+8+k%3*19,y+8+Math.floor(k/3)*26,9,16,j?'#d289714d':'#96749344')
 }
 box(0,520,1120,110,'#090916')
 for(let i=0;i<130;i++)box(i*139%1120+sin(t+i)*10,523+i*73%109,8+i%25,2,i%2?'#ff47742e':'#ffe38b26')
}
const looks=[
 // height, shoulders, waist, top, trousers, skin, shoes
 [1.08,42,27,'#272535','#373344','#d49062','#171526'],
 [1,28,18,'#211d32','#2c223a','#edb489','#eee6de'],
 [1,31,25,'#ede2c9','#f3e5d6','#cc855c','#a56438'],
 [1.13,35,23,'#f1e7d8','#ac886a','#e8ad82','#602e26'],
 [1.04,37,26,'#242333','#363246','#c08158','#181520'],
 [1.05,29,20,'#253045','#252038','#f3bd9e','#242034'],
 [.8,31,26,'#207261','#233f47','#b47752','#e7e3cc'],
 [.69,30,28,'#ffb1c9','#e390b3','#f2b998','#fce0e6'],
 [1.01,33,23,'#898280','#303b56','#d59771','#eee9db']
]
function drawFighter(f,i){
 const id=f.id,[height,s,w,shirt,pants,skin,shoe]=looks[id]
 const ink='#160f20',color=roster[id].color
 const ballet=f.cast&&id===1,spin=ballet?progress(f):0
 const stride=f.moving?sin(f.walk):0
 const hit=ballet?Math.max(0,1-abs(spin-.61)*5):sin(f.attack*12)
 const kick=f.kick||ballet?hit:0
 const lean=f.hurt?-17:f.guard?-5:hit*13+stride*3
 const bob=sin(time*5+i)*2+abs(stride)*5+(f.guard?13:0)
 oval(f.x,562,78*height,12,'#100d2399')
 c.save()
 c.translate(f.x,560-f.jump)
 c.scale(f.dir,1)
 if(!f.hp)c.rotate(-1.48)
 if(f.cast&&id===6){dino(f);c.restore();return}
 c.scale(ballet?cos(Math.min(1,spin/.61)*Math.PI*2):1,height)
 function limb(x,y,a,b,r,q,col){
  c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x))
  const len=Math.hypot(a-x,b-y)
  for(const n of [2,0]){
   const paint=n?ink:col
   oval(0,0,r+n,r+n,paint);oval(len,0,q+n,q+n,paint)
   polygon(paint,0,-r-n,len,-q-n,len,q+n,0,r+n)
  }
  polygon('#0003',-2,r*.18,len,q*.48,len,q,0,r)
  polygon('#fff3',0,-r,len,-q,len*.45,-q*.4,0,-r*.55)
  c.restore()
 }
 // Weight shifts between the feet. Lift the knee before extending the kick.
 for(const d of [1,-1]){
  const h=d===1?kick:0
  const foot=d*(ballet?13:45)+stride*d*22+110*h
  const lift=Math.max(0,d*cos(f.walk))*abs(stride)*16
  const y=-13-lift-h*(id>=6&&id<8?144:123)-(f.jump?23:0)
  const kneeX=d*32+11+d*stride*8+h*41
  const kneeY=-65+bob*.45-83*Math.sqrt(h)-(f.jump?29:0)
  const leg=ballet?'#f7d2ca':pants
  limb(d*13,-104+bob,kneeX,kneeY,w*.62,12,leg)
  limb(kneeX,kneeY,foot,y-6,12,9,leg)
  line(kneeX-6,kneeY+1,kneeX+5,kneeY-3,3,'#fff2')
  c.save();c.translate(foot,y);c.rotate(h*-.78+(ballet?1.1:0))
  polygon(ink,-12,-11,8,-11,25,0,25,11,-12,11)
  polygon(ballet?'#ff80bf':shoe,-10,-10,7,-10,23,1,23,8,-10,8)
  box(-10,6,33,4,color)
  line(1,-6,9,-7,2,'#fff9')
  c.restore()
 }
 c.translate(lean,bob)
 if(f.cast&&id===7)for(const d of [-1,1])for(let n=0;n<6;n++)line(d*22,-122,d*(105-n*9),-223+n*24,20,'#fff9e2')
 function arm(d){
  const punch=d===1&&!f.kick&&!ballet?hit:0
  const ax=d*(s-6),ex=d*39+12+punch*34,ey=-124-punch*32-(f.guard?16:0)
  const hand=ballet?d*91:f.guard?39+d*9:32+d*23+71*punch
  const hy=ballet?-157:f.guard?-195+d*10:-144-punch*19+d*7
  const sleeve=ballet||id===0||id===5||id===8?skin:id===1?'#f4e3d3':shirt
  limb(ax,-164,ex,ey,id===0?17:12,10,sleeve)
  limb(ex,ey,hand,hy,id===0?14:11,8,[3,8].includes(id)?skin:sleeve)
  if(id===8||id===3)limb(ax,-165,(ex+ax)/2,(ey-164)/2,14,13,shirt)
  line(hand-3,hy+7,hand+3,hy+7,9,color)
  limb(hand,hy,hand+4,hy-8,10,9,skin)
  line(hand-6,hy-5,hand,hy-2,3,'#ffd3ab')
 }
 arm(1)
 const top=ballet?'#ff89c2':shirt
 polygon(ink,-s-3,-170,-14,-187,14,-187,s+3,-170,w+3,-99,-w-3,-99)
 polygon(top,-s,-168,-13,-184,13,-184,s,-168,w,-102,-w,-102)
 polygon('#0003',-s,-166,-w,-104,w,-104,w,-114,-w+9,-123)
 polygon('#fff2',-s+2,-165,-12,-181,8,-175,-s+9,-157)
 line(-w,-104,w,-104,7,id===3?'#693521':ink)
 box(-5,-108,10,8,'#e1ba76')
 if(id===0||id===4){
  polygon(id===0?'#151625':'#ab3650',-20,-180,17,-180,13,-112,-13,-112)
  for(const d of [-1,1])polygon('#575165',d*18,-180,d*31,-166,d*21,-158,d*27,-151,d*11,-123)
  if(id===4)for(let k=0;k<4;k++)box(-26,-142+k*9,4,4,'#c7c0b9')
 }else if(id===1&&!ballet||id===5){
  polygon(ink,-w,-108,w,-108,42,-69,-42,-69)
  polygon(shirt,-w,-106,w,-106,39,-72,-39,-72)
  if(id===1)for(const d of [-1,1])limb(d*23,-167,d*20,-116,11,7,'#f4e3d3')
 }else if(id===2){
  polygon('#faf5e8',-24,-132,25,-132,43,-65,-43,-65)
  line(-25,-129,26,-129,6,'#ad7541')
  for(let j=0;j<6;j++)line(-23+j*9,-121,-32+j*13,-68,2,'#d7c6af')
 }else if(id===3){
  for(let j=0;j<5;j++)oval(5,-161+j*12,2,2,'#966f55')
  polygon('#c2b49c',-18,-180,1,-166,-11,-154)
  polygon('#c2b49c',18,-180,1,-166,14,-154)
 }else if(id===6||id===7){
  line(4,-169,4,-111,3,'#fffc')
  if(id===6)for(let j=0;j<4;j++)polygon('#93d85c',-29,-164+j*14,-45,-155+j*14,-28,-150+j*14)
  else for(let j=0;j<3;j++)oval(11,-151+j*14,4,4,'#fff6e6')
 }else if(id===8){
  line(-14,-176,0,-140,2,'#fef5cc');line(14,-176,0,-140,2,'#fef5cc')
  oval(0,-140,4,5,'#ecc267')
 }
 if([1,2,5].includes(id))oval(-11,-186,37,58,id===5?'#74452f':'#301c28')
 if(id===7||id===6){
  oval(4,-213,53,58,top)
  for(const d of [-1,1])oval(4+d*34,-251,14,15,top)
 }
 portrait(f,6,-211,id===7||id===6?94:77)
 arm(-1)
 props(f)
 if(f.hurt)for(let k=0;k<11;k++)line(24,-140,24+cos(k*9)*60,sin(k*9)*60-140,4,'#ffec89')
 c.restore()
}
const quips=['¡Pica, pica!','¡De puntillas!','¡La leche!','¡A cambiar pañales!','¡Que suene el rock!','¡Sube el volumen!','¡Roooar!','¡Mírame!','¡Taco a peso!']
function comments(){
 if(!playing)return
 const i=fighters.findIndex(f=>f.cast)
 const speaker=i>=0?i:Math.floor(time/6)%2
 const f=fighters[speaker]
 if(i>=0||time%6>2&&time%6<3.35){
  const text=i>=0?quips[f.id]:['¡Vamos allá!','¡Ni de broma!','¡Toma ya!','¡A por ti!'][Math.floor(time/6)%4]
  const x=f.x+f.dir*23,y=560-f.jump-195*looks[f.id][0]
  const bx=Math.min(981,Math.max(139,x+f.dir*90)),by=Math.max(171,y-112)
  if(y>by+20){
   polygon('#fff9e8',bx-18,by+14,bx+19,by+14,x+17*f.dir,y-4)
   box(bx-130,by-20,260,42,'#fff9e8')
   label(text,bx,by+8,22,'#1c1124')
  }
 }else if(time%6>4.1){
  const words=['Go, go, go!','¡Dale caña!','What a hit!','¡Otra, otra!']
  box(437,199,246,41,'#130e20e8')
  label(words[Math.floor(time/6)%4],560,228,24,'#ffdc54')
 }
}
