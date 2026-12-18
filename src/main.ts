import * as T from 'three'
import {camera,composer,renderer,scene} from './view'
import {forest,height} from './forest'
import {Deer} from './deer'
import {weapons,bang,enableSound} from './gear'

function element(id:string) {
  const node=document.getElementById(id)
  if(!node) throw Error(`Missing ${id}`)
  return node
}
const menu=element('menu'),hud=element('hud'),start=element('start')
function text(id:string,value:string) {
  const label=element(id)
  if(label.textContent!==value) label.textContent=value
}
const {blocked,cover}=forest(scene)
const herd=Array.from({length:11},()=>new Deer())
for(const deer of herd) scene.add(deer.root)
for(const gun of weapons) camera.add(gun.model)
const keys=new Set<string>()
const player=camera.position
const rounds=weapons.map(w=>w.capacity)
let state:'title'|'playing'|'paused'|'end'='title'
let yaw=0,pitch=0,aim=false,index=0,elapsed=0,kills=0,points=0,shots=0
let reload=0,cooldown=0,kick=0,messageUntil=0,rangeAt=0
function reset() {
  yaw=index=elapsed=kills=points=shots=reload=cooldown=kick=messageUntil=rangeAt=0
  pitch=-.07
  player.set(0,1.66,0)
  weapons.forEach((gun,i)=>rounds[i]=gun.capacity)
  herd[0].place(0,-9,0)
  herd[1].place(5,-16,3.3)
  herd[2].place(-6,-19,.3)
  for(const deer of herd.slice(3)) {
    let x,z
    do {
      x=Math.random()*54-27
      z=Math.random()*54-27
    } while(blocked(x,z)||Math.hypot(x,z)<13)
    deer.place(x,z,Math.random()*6.28)
  }
}
function stop(end:boolean) {
  if(state!=='playing') return
  state=end?'end':'paused'
  keys.clear()
  aim=false
  document.exitPointerLock()
  menu.hidden=false
  hud.hidden=true
  text('status',end?(kills===3?'Hunt complete':'Time expired'):'Hunt paused')
  text('brief',`${kills} / 3 bucks   ·   ${points} points   ·   ${shots} shots`)
  text('start',end?'Hunt again':'Resume hunt')
}
start.onclick=async()=>{
  try {
    await renderer.domElement.requestPointerLock()
  } catch {
    text('status','Mouse capture unavailable — click to retry')
    return
  }
  if(state!=='paused') reset()
  state='playing'
  menu.hidden=true
  hud.hidden=false
  previous=performance.now()
  enableSound()
}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement) stop(false)})
window.onblur=()=>stop(false)
window.oncontextmenu=e=>e.preventDefault()
window.onkeydown=e=>{
  if(state!=='playing'||e.repeat) return
  keys.add(e.code)
  if(e.code==='Escape') stop(false)
  if(e.code==='Digit1'||e.code==='Digit2') {
    index=e.code==='Digit1'?0:1
    reload=0
    aim=false
  }
  if(e.code==='KeyR'&&rounds[index]<weapons[index].capacity && !reload) {
    reload=1.65
    aim=false
  }
}
window.onkeyup=e=>keys.delete(e.code)
window.onmousemove=e=>{
  if(state!=='playing') return
  const sensitivity=.002/(aim?weapons[index].zoom:1)
  yaw-=e.movementX*sensitivity
  pitch=T.MathUtils.clamp(pitch-e.movementY*sensitivity,-1.35,1.35)
}
window.onmousedown=e=>{
  if(state!=='playing'||reload) return
  if(e.button===2) aim=true
  if(e.button===0 && cooldown<=0 && rounds[index]) fire()
}
window.onmouseup=e=>{if(e.button===2) aim=false}
const ray=new T.Raycaster(),center=new T.Vector2()
function trace() {
  ray.setFromCamera(center,camera)
  const targets=herd.filter(d=>!d.down).map(d=>d.root)
  return ray.intersectObjects<T.Object3D>([...targets,...cover],true)[0]
}
function fire() {
  const gun=weapons[index]
  const hit=trace()
  const deer=herd.find(d=>d.root===hit?.object.parent)
  shots++
  rounds[index]--
  kick=1
  cooldown=gun.delay
  bang(index===0)
  if(deer && hit.distance<=gun.range) {
    deer.down=.001
    kills++
    const distance=Math.round(hit.distance)
    const bonus=100+distance*4
    points+=bonus
    text('message',`Buck · ${distance} m · +${bonus}`)
  } else text('message',deer?'Out of range':'Miss')
  messageUntil=elapsed+1.6
  for(const animal of herd) if(!animal.down && animal.root.position.distanceTo(player)<32) animal.flee(player)
  if(kills===3) stop(true)
}
const move=new T.Vector3()
function update(dt:number) {
  const stalk=keys.has('ShiftLeft')||keys.has('ShiftRight')
  const axis=(a:string,b:string)=>Number(keys.has(a))-Number(keys.has(b))
  move.set(axis('KeyD','KeyA'),0,axis('KeyS','KeyW')).normalize()
  move.applyAxisAngle(camera.up,yaw).multiplyScalar(dt*(stalk?1.32:aim?1.7:4.2))
  const x=player.x+move.x,z=player.z+move.z
  const edge=Math.hypot(x,z)>38
  if(!edge && !blocked(x,z)) player.set(x,height(x,z)+1.66,z)
  const moving=move.lengthSq()>0
  for(const deer of herd) deer.update(dt,elapsed,player,stalk?3:moving?12:5,blocked)
  kick*=Math.exp(-dt*9)
  cooldown-=dt
  if(reload>0 && (reload-=dt)<=0) {
    reload=0
    rounds[index]=weapons[index].capacity
  }
  const gun=weapons[index]
  camera.rotation.set(pitch+kick*.05,yaw,0,'YXZ')
  camera.zoom=aim?gun.zoom:1
  camera.updateProjectionMatrix()
  const scoped=aim && index===0
  element('scope').hidden=!scoped
  for(const w of weapons) w.model.visible=w===gun&&!scoped
  const bob=moving?Math.sin(elapsed*10)*.007:Math.sin(elapsed*2)*.002
  gun.model.position.set(aim?0:.19,-.185+bob-(reload?.14:0),-.54+kick*.09)
  gun.model.rotation.set(.09+kick*.22-(reload?.45:0),aim?0:.16,0)
  if(!scoped) text('range','')
  else if(elapsed>=rangeAt) {
    scene.updateMatrixWorld()
    const hit=trace()
    text('range',`4×  /  ${hit?Math.round(hit.distance):'—'} m`)
    rangeAt=elapsed+.12
  }
  if(elapsed>messageUntil) text('message',edge?'Reserve boundary':'')
  text('mode',`${stalk?'Stalking':moving?'Walking':'Still'}  /  ${Math.round((-yaw*180/Math.PI%360+360)%360)}°`)
  const ammo = rounds[index] ? `${rounds[index]} / ${gun.capacity}` : 'R · Reload'
  const cycling = cooldown>0 && rounds[index]>0 ? ' · Cycling' : ''
  text('gear',`${gun.name}   ·   ${reload?'Reloading':ammo+cycling}`)
  text('score',`${kills} / 3 bucks    ·    ${points} pts`)
  const seconds=Math.ceil(240-elapsed)
  text('clock',`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`)
}
reset()
camera.position.set(-1.65,1.18,-4.5)
camera.rotation.y=0
camera.zoom=1.45
camera.updateProjectionMatrix()
for(const w of weapons) w.model.visible=false
function draw() {
  renderer.info.reset()
  composer.render()
}
draw()
text('start','Begin hunt')
start.removeAttribute('disabled')
window.addEventListener('resize',draw)
let previous=performance.now()
renderer.setAnimationLoop(now=>{
  const delta=Math.max(0,(now-previous)/1000)
  previous=now
  if(state!=='playing') return
  elapsed+=delta
  if(elapsed>=240) return stop(true)
  update(Math.min(.08,delta))
  draw()
})
