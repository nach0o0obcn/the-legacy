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
  await p.tap('#pick0')
  await p.locator('#grid button').nth(6).tap()
  await p.tap('#pick1')
  await p.locator('#grid button').nth(7).tap()
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>picks),[6,7])
  await p.tap('#start')
  await p.tap('[data-key=KeyC]')
  await p.waitForFunction(()=>fighters[1].hp===70,null,{timeout:4500})
  assert.equal(await p.evaluate(()=>fighters[1].hp),70)
  await p.evaluate(()=>{
   function check(value,msg){if(!value)throw Error(msg)}
   for(let id=0;id<8;id++){
    picks[0]=id;picks[1]=(id+1)%8
    start()
    const [f,t]=fighters
    t.next=100;t.ready=100
    keys.add('KeyC')
    update(.01)
    check(f.cast&&f.next===8,'recarga '+id)
    const end=f.cast.end
    for(let n=1;n<=300;n++){
     time=n*.01
     update(.01)
     if(n%20===0){drawFighter(f,0);drawFighter(t,1);effects(f)}
     if(id===4&&time===1)check(t.stun===end,'parálisis')
     if(id===6&&time===1.2)check(t.jump>0&&t.x>820&&t.fly>0,'vuelo')
    }
    check(!f.cast&&t.hp===(id===3?100:id>=6?70:80),'daño '+id)
    if(id===3)check(Math.abs(t.slow-5.51)<.02,'5 segundos')
    check(time>=t.stun,'fin canto')
    time=8.1;update(.01)
    check(f.cast,'segunda activación')
   }
  })
  assert.deepEqual(errors,[])
  console.log('OK · fotos, selector, especial táctil, daños y tiempos')
 }finally{await b.close()}
})()
