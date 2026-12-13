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
 p.setDefaultTimeout(5000)
 for(const [width,height] of [[390,844],[844,390],[375,667],[768,1024],[960,540]]){
  await p.setViewportSize({width,height})
  for(const name of ['#duel','#waves','#ranking','#help','#device','#music']){
   const rect=await p.locator(name).boundingBox()
   assert(rect.y>=0&&rect.y+rect.height<=height,'Menu overflow '+width)
  }
 }
 await p.click('#help')
 await p.click('#closeGuide')
 await p.click('#music')
 await p.click('#device')
 await p.selectOption('#difficulty','Hardcore!')
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>[level,sound,mobile]),[4,false,false])
 await p.click('#music')
 async function duel(i){
  await p.click('#duel')
  await p.selectOption('#arena',String(i))
  await p.locator('#grid button').nth(0).click()
  await p.locator('#grid button').nth(1).click()
 }
 for(let i=0;i<7;i++){
  await p.selectOption('#difficulty',{index:i%5})
  await duel(i)
  assert.equal(await p.evaluate(()=>stage),i)
  await p.waitForTimeout(100)
  if(i===1)await p.evaluate(()=>{
   wave={time:time-1.1-350/720,dir:1,hit:new Set()}
   flock(time);flock(time)
   if(fighters[0].hp!==93)throw Error('damage')
  })
  if(i===4)assert.equal(await p.evaluate(()=>audio.state),'running')
  await p.click('#back')
 }
 await p.selectOption('#difficulty','Easy')
 await duel(0)
 await p.evaluate(()=>{
  keys.add('ArrowDown');update(.01)
  strike(fighters[1],1,fighters[0],95)
  if(fighters[0].hp<100)throw Error('guard')
  keys.clear()
 })
 await p.keyboard.down('ArrowRight')
 await p.keyboard.down('x')
 await p.waitForSelector('aside',{timeout:25000})
 await p.keyboard.up('x')
 await p.keyboard.up('ArrowRight')
 assert.equal(await p.innerText('h2').then(x=>x.toLowerCase()),'round won')
 await p.click('#again')
 await p.evaluate(()=>fighters[0].hp=0)
 await p.waitForSelector('aside')
 await p.click('#again')
 assert.deepEqual(await p.evaluate(()=>run.rounds),[1,1])
 await p.evaluate(()=>fighters[1].hp=0)
 await p.waitForSelector('#record')
 assert.deepEqual(await p.evaluate(()=>run.rounds),[2,1])
 assert.deepEqual(errors,[])
 console.log('OK · options, stages, guard, 2–1')
 }finally{await b.close()}
})()
