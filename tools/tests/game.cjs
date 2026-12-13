const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage({viewport:{width:960,height:540},hasTouch:true})
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 await p.goto(url)
 await p.evaluate(()=>Promise.all(worlds.map(w=>w.img.decode())))
 async function duel(){
  await p.click('#duel')
  await p.locator('#grid button').nth(0).click()
  await p.locator('#grid button').nth(1).click()
 }
 for(let i=0;i<7;i++){
  await duel()
  await p.locator('nav button').nth(i).click()
  await p.click('#start')
  assert.equal(await p.evaluate(()=>stage),i)
  await p.waitForTimeout(100)
  if(i===1)await p.evaluate(()=>{
   wave={time:time-1.1-350/720,dir:1,hit:new Set()}
   flock(time);flock(time)
   if(fighters[0].hp!==93)throw Error('daño')
   fighters[1].jump=110
   flock(time+520/720)
   if(fighters[1].hp!==100)throw Error('salto')
  })
  if(i===4)assert.equal(await p.evaluate(()=>audio.state),'running')
  await p.click('#back')
 }
 await p.click('#sound')
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>[stage,sound]),[6,false])
 await duel()
 await p.click('#start')
 await p.keyboard.down('ArrowRight')
 await p.keyboard.down('x')
 await p.waitForSelector('aside',{timeout:25000})
 console.log(await p.innerText('h2'))
 await p.keyboard.up('x')
 await p.keyboard.up('ArrowRight')
 await p.click('#again')
 assert.equal(await p.evaluate(()=>fighters[0].hp),100)
 await p.click('#back')
 await duel()
 for(const [width,height] of [[390,844],[844,390],[375,667],[768,1024]]){
  await p.setViewportSize({width,height})
  const rect=await p.locator('#start').boundingBox()
  assert(rect.y+rect.height<=height,'Botón fuera de pantalla en '+width)
 }
 assert.deepEqual(errors,[])
 console.log('OK')
 }finally{await b.close()}
})()
