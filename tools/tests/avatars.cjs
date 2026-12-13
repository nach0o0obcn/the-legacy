const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
  await p.evaluate(()=>Promise.all(roster.flatMap(a=>a.faces.map(f=>f.img.decode()))))
  await p.tap('#duel')
  await p.locator('#grid button').nth(6).tap()
  await p.locator('#grid button').nth(7).tap()
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>picks),[6,7])
  await p.tap('#duel')
  await p.locator('#grid button').nth(6).tap()
  await p.locator('#grid button').nth(7).tap()
  await p.tap('#start')
  await p.evaluate(()=>{
   const [f,t]=fighters
   t.ready=50;t.x=f.x+100
   keys.add('KeyZ')
   for(let j=0;j<5;j++){
    t.x=f.x+100;f.attack=0;f.ready=0;update(.01)
    if(f.combo!==j+1)throw Error('racha')
    if(j<4){castSpecial(f,t);if(f.cast)throw Error('especial anticipado')}
   }
   keys.clear()
   t.hp=100
   damage(f,1,1)
   if(f.combo!==5)throw Error('carga perdida')
  })
  await p.tap('[data-key=KeyC]')
  await p.waitForFunction(()=>fighters[1].hp===70,null,{timeout:4500})
  assert.equal(await p.evaluate(()=>fighters[1].hp),70)
  await p.evaluate(()=>{
   function check(value,msg){if(!value)throw Error(msg)}
   for(let id=0;id<roster.length;id++){
    picks[0]=id;picks[1]=(id+1)%roster.length
    newRun()
    const [f,t]=fighters
    t.ready=100
    f.combo=4;damage(f,1,1);check(f.combo===0,'racha rota')
    f.hurt=0;f.combo=5
    keys.add('KeyC')
    update(.01)
    check(f.cast&&f.combo===0,'consumo '+id)
    const end=f.cast.end
    for(let n=1;n<=300;n++){
     time=n*.01
     update(.01)
     if(n%20===0){drawFighter(f,0);drawFighter(t,1);effects(f)}
     if(id===4&&time===1)check(t.stun===end,'parálisis')
     if(id===6&&time===1.2)check(t.jump>0&&t.x>820&&t.fly>0,'vuelo')
    }
    check(!f.cast&&t.hp===(id===3?100:id===6||id===7?70:80),'daño '+id)
    if(id===3)check(Math.abs(t.slow-5.51)<.02,'5 segundos')
    check(time>=t.stun,'fin canto')
    time=8.1;update(.01)
    check(!f.cast,'no hay recarga por tiempo')
   }
  })
  assert.deepEqual(errors,[])
  console.log('OK · fotos, selector, especial táctil, daños y tiempos')
 }finally{await b.close()}
})()
