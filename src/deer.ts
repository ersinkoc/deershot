import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { height } from './forest'

// Model faces local +X. Merge by joint so each moving part costs one draw.
const fur = new T.MeshStandardMaterial({flatShading:true, vertexColors:true, roughness:.94})
const chestnut=0xa55225, tan=0xc6793f, ivory=0xffe6bc, dark=0x291e1a
const pieces:T.BufferGeometry[]=[]
function part(geometry:T.BufferGeometry,color:number) {
  const g=geometry.index ? geometry.toNonIndexed() : geometry
  const rgb=new T.Color(color)
  const colors=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
  for(let i=0;i<colors.count;i++) colors.setXYZ(i,rgb.r,rgb.g,rgb.b)
  g.setAttribute('color',colors)
  pieces.push(g)
}
function oval(x:number,y:number,z:number,w:number,h:number,d:number,color:number,roll=0) {
  part(new T.IcosahedronGeometry(1,1).scale(w,h,d).rotateZ(roll).translate(x,y,z),color)
}
type Point=[number,number,number]
function link(a:Point,b:Point,r:number,end:number,color:number) {
  const start=new T.Vector3(...a),dir=new T.Vector3(...b).sub(start)
  const middle=start.addScaledVector(dir,.5)
  const g=new T.CylinderGeometry(end,r,dir.length(),7)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
  part(g.translate(middle.x,middle.y,middle.z),color)
}
function joint() {
  const mesh=new T.Mesh(mergeGeometries(pieces.splice(0)),fur)
  mesh.castShadow=mesh.receiveShadow=true
  return mesh
}
function model() {
  oval(0,1,0,.73,.32,.26,chestnut)
  oval(-.45,1,0,.34,.34,.28,tan)
  oval(.43,1,0,.32,.37,.27,chestnut)
  oval(0,.84,0,.55,.18,.246,ivory)
  oval(-.77,1.08,0,.095,.2,.08,ivory,.48)
  const body=joint()
  link([0,0,0],[.26,.55,0],.246,.135,chestnut)
  oval(.29,.32,0,.09,.28,.126,ivory,-.39)
  oval(.31,.6,0,.22,.186,.157,tan)
  oval(.49,.54,0,.19,.107,.116,chestnut,-.26)
  oval(.51,.475,0,.15,.058,.103,ivory,-.21)
  oval(.65,.5,0,.065,.058,.09,dark)
  for(const s of [-1,1]) {
    oval(.405,.63,s*.137,.039,.036,.023,dark)
    oval(.418,.644,s*.156,.009,.009,.006,ivory)
    link([.24,.68,s*.085],[.14,.91,s*.33],.077,.009,tan)
    const base:Point=[.31,.74,s*.07], elbow:Point=[.12,.99,s*.33]
    link(base,elbow,.041,.03,0x966134)
    link(elbow,[.5,1.14,s*.39],.032,.013,0xd4ae77)
    link([.235,.84,s*.18],[.43,1.03,s*.155],.025,.002,ivory)
    for(let i=0;i<3;i++) {
      const x=.12+i*.185,y=.99+i*.074,z=s*(.33+i*.03)
      link([x,y,z],[x+.035,y+.27-i*.035,z*.78],.023,.002,ivory)
    }
  }
  const neck=joint()
  neck.position.set(.447,1.098,0)
  oval(0,-.125,0,.131,.23,.099,tan)
  link([0,-.2,0],[-.046,-.49,0],.078,.046,tan)
  link([-.046,-.49,0],[.01,-.81,0],.046,.029,0x764226)
  oval(.026,-.846,0,.073,.064,.05,dark)
  const leg=joint()
  return {body,neck,leg}
}
const rig=model()
export class Deer {
  root=new T.Group()
  neck=rig.neck.clone()
  legs=[-1,1,1,-1].map((_,i)=>{
    const leg=rig.leg.clone()
    leg.position.set(i<2?-.46:.46,.9,i%2?.15:-.15)
    return leg
  })
  phase=0
  wait=0
  panic=0
  down=0
  constructor() { this.root.add(rig.body.clone(),this.neck,...this.legs) }
  place(x:number,z:number,heading:number) {
    this.root.position.set(x,height(x,z),z)
    this.root.rotation.set(0,heading,0,'YXZ')
    this.root.visible=true
    this.wait=3+Math.random()*3
    this.panic=this.down=this.phase=0
    this.neck.rotation.z=0
    for(const leg of this.legs) leg.rotation.z=0
  }
  flee(from:T.Vector3) {
    const p=this.root.position
    this.root.rotation.y=Math.atan2(from.z-p.z,p.x-from.x)+Math.random()*.6-.3
    this.panic=2.7
    this.wait=0
  }
  update(dt:number,time:number,player:T.Vector3,noise:number,blocked:(x:number,z:number)=>boolean) {
    const {position:p,rotation:r}=this.root
    if(this.down) {
      this.down+=dt
      r.x=Math.min(1.57,this.down*3)
      p.y=height(p.x,p.z)+.28*Math.sin(r.x)
      this.root.visible=this.down<4
      return
    }
    if(this.panic<=0 && p.distanceTo(player)<noise) this.flee(player)
    this.wait-=dt
    this.panic-=dt
    const running=this.panic>0
    if(this.wait < -5 && !running) {
      this.wait=2+Math.random()*4
      r.y+=Math.random()*2-1
    }
    const speed=this.wait>0?0:running?5.4:.78
    const x=p.x+Math.cos(r.y)*dt*speed,z=p.z-Math.sin(r.y)*dt*speed
    if(Math.hypot(x,z)>34) r.y=Math.atan2(p.z,-p.x)
    else if(blocked(x,z)) r.y+=1.3
    else p.set(x,height(x,z),z)
    this.phase+=dt*(running?13:5)
    if(running) p.y+=Math.abs(Math.sin(this.phase))*.11
    this.legs.forEach((leg,i)=>{
      const target=speed?Math.sin(this.phase)*(i===1||i===2?1:-1)*(running?.57:.27):0
      leg.rotation.z=T.MathUtils.damp(leg.rotation.z,target,22,dt)
    })
    const graze=this.wait>0 && this.wait<2 ? -1.61 : running?-.45:0
    this.neck.rotation.z=T.MathUtils.damp(this.neck.rotation.z,graze+.055*Math.sin(time*2+p.x),5,dt)
  }
}
