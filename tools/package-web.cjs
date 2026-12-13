// Exporta únicamente los archivos del juego. Nunca copia la carpeta Personajes.
const fs=require('node:fs'),path=require('node:path')
const out=path.resolve(process.argv[2])
const faces=process.argv[3]==='--faces'
const write=(name,data)=>{
 const file=path.join(out,name)
 fs.mkdirSync(path.dirname(file),{recursive:true})
 fs.writeFileSync(file,data)
}
for(const name of ['index.html','manifest.json','css/game.css','js/game.js','js/worlds.js','js/specials.js','js/modes.js','js/art.js','assets/interfaz/icon.png',...fs.readdirSync('assets/escenarios').filter(n=>n.endsWith('.webp')).map(n=>'assets/escenarios/'+n)])write(name,fs.readFileSync(name))
const src=fs.readFileSync('js/avatars.js','utf8')
function masked(name,color,shade,index){
 const sprite=document.createElement('canvas')
 sprite.width=128;sprite.height=152
 const ctx=sprite.getContext('2d')
 function ellipse(x,y,w,h,fill){
  ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()
 }
 ellipse(64,76,62,75,shade)
 ellipse(64,71,57,70,color)
 ellipse(64,78,54,49,'#13122a')
 ctx.fillStyle=shade;ctx.fillRect(20,103,88,16)
 ctx.fillStyle=color;ctx.font='bold 30px Arial';ctx.textAlign='center'
 ctx.fillText(name[0],64,117)
 for(const d of [-1,1]){
  ctx.save();ctx.translate(64+23*d,66);ctx.rotate(d*[0,-.4,.4,-.6][index])
  ellipse(0,0,16,index===2?2:8,index===3?'#fff':color)
  ctx.restore()
 }
 return {sprite}
}
;(async()=>{
 let list
 let sw=fs.readFileSync('sw.js','utf8')
 const browser=await require('playwright').chromium.launch({channel:'msedge'})
 try{
  const p=await browser.newPage({serviceWorkers:'block'})
  await p.route('**/*',route=>{
   const url=new URL(route.request().url())
   const file=decodeURIComponent(url.pathname.slice(1))
   if(url.host!=='legacy.test'||file.includes('..')||!fs.existsSync(file))return route.abort()
   return route.fulfill({path:file})
  })
  await p.goto('https://legacy.test/index.html')
  list=await p.evaluate(()=>roster.map(({name,power,detail,color,shade})=>({name,power,detail,color,shade})))
  if(faces){
   // Leemos solo los píxeles visibles de los retratos ya dibujados por el juego.
   const sprites=await p.evaluate(async()=>{
    const result=[]
    for(const a of roster)for(const f of a.faces){
     await f.img.decode()
     result.push(f.sprite.toDataURL())
    }
    return result
   })
   sprites.forEach((s,i)=>write('faces/'+i+'.png',Buffer.from(s.split(',')[1],'base64')))
   sw=sw.replace('self.oninstall',"files.push(...Array.from({length:"+sprites.length+"},(_,i)=>'./faces/'+i+'.png'))\nself.oninstall")
  }
 }finally{await browser.close()}
 const loader=faces?"const sprite=new Image();sprite.src='faces/'+(id*4+i)+'.png';return {sprite}":"return masked(a.name,a.color,a.shade,i)"
 write('js/avatars.js',(faces?'':masked.toString())+'\nconst roster='+JSON.stringify(list)+'.map((a,id)=>({...a,faces:Array.from({length:4},(_,i)=>{'+loader+'})}))\n'+src.slice(src.indexOf('const picks=')))
 write('sw.js',sw)
 {
  const read=name=>fs.readFileSync(path.join(out,name),'utf8')
  const art=Object.fromEntries(fs.readdirSync(path.join(out,'assets/escenarios')).map(file=>[file.split('.')[0],'data:image/webp;base64,'+fs.readFileSync(path.join(out,'assets/escenarios',file)).toString('base64')]))
  const html=read('index.html').replace(/<link rel="manifest".*?>/,'')
   .replace(/<link rel="stylesheet".*?>/,()=>'<style>'+read('css/game.css')+'</style>')
   .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>'<script>'+read(name)
    .replace("img.src='assets/escenarios/'+id+'.webp'",()=> 'img.src=('+JSON.stringify(art)+')[id]')
    .replace(/if\(location.protocol.*serviceWorker.*$/m,'')+'</script>')
  const single=faces?html.replace("'faces/'+(id*4+i)+'.png'",()=>JSON.stringify(Array.from({length:list.length*4},(_,i)=>'data:image/png;base64,'+fs.readFileSync(path.join(out,'faces/'+i+'.png')).toString('base64')))+'[id*4+i]'):html
  fs.writeFileSync(faces?'The-Legacy-Caras.html':'The-Legacy-WhatsApp.html',single)
 }
})()
