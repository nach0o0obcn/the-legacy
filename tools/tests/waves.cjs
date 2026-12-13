const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  let p=await ctx.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(5000)
  await p.goto(url)
  await p.tap('#waves')
  await p.locator('#grid button').nth(8).tap()
  await p.locator('#grid button').last().tap()
  const opponents=new Set()
  for(let n=0;n<16;n++){
   const id=await p.evaluate(()=>{
    const [f,t]=fighters
    t.ready=t.think=99
    keys.add('KeyZ')
    for(let i=0;i<5;i++){
     t.x=f.x+100;f.attack=0;f.ready=0;update(.01);update(.11)
    }
    keys.clear()
    castSpecial(f,t)
    time+=1.3
    runSpecial(f,.02)
    damage(f,9,-1,t)
    t.hp=0
    return t.id
   })
   opponents.add(id)
   await p.waitForSelector('aside')
   assert.equal(await p.isVisible('#record'),n===15)
   if(n<15)await p.tap('#again')
  }
  assert.equal(opponents.size,8);assert(!opponents.has(8))
  await p.fill('input','Nacho')
  await p.tap('#record button')
  await p.waitForSelector('tbody tr')
  await p.close()
  p=await ctx.newPage()
  await p.goto(url)
  await p.tap('#ranking')
  await p.tap('#waveScores')
  assert.deepEqual(await p.locator('tbody td').allTextContents(),['1','Nacho','Vic','Medium','Champion 8/8','96','16','16'])
  assert.deepEqual(errors,[])
  console.log('OK · 8 rivales y tabla persistente',url)
 }finally{await b.close()}
})()
