import * as T from 'three'

const random = () => T.MathUtils.seededRandom()
const radius = (x: number, z: number) => Math.hypot(x, z)
export function height(x: number, z: number) {
  return T.MathUtils.smoothstep(radius(x,z), 10, 38) *
    (1.6*Math.sin(x*.18) + 1.2*Math.cos(z*.23) + .4*Math.sin(x*.36+z*.3))
}

function painted(draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Canvas unavailable')
  draw(ctx)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

function batch(scene: T.Scene, geo: T.BufferGeometry, count: number, shadows = true) {
  const mesh = new T.InstancedMesh(geo, new T.MeshLambertMaterial({flatShading:true}), count)
  mesh.castShadow = shadows
  mesh.receiveShadow = true
  mesh.count = 0
  scene.add(mesh)
  const transform = new T.Object3D()
  return {
    mesh,
    put(x:number,y:number,z:number,w:number,h:number,d:number,color:number,lean=0) {
      transform.position.set(x,y,z)
      transform.rotation.set(0,random()*6.28,lean)
      transform.scale.set(w,h,d)
      transform.updateMatrix()
      mesh.setMatrixAt(mesh.count,transform.matrix)
      mesh.setColorAt(mesh.count++,new T.Color(color))
    }
  }
}

export function forest(scene:T.Scene) {
  T.MathUtils.seededRandom(934)
  scene.background = new T.Color(0xffdfae)
  scene.fog = new T.FogExp2(0xffe2b9,.022)
  const sky = painted(ctx=>{
    const grad = ctx.createLinearGradient(0,0,0,512)
    grad.addColorStop(.21,'#4797b5')
    grad.addColorStop(.42,'#afd6da')
    grad.addColorStop(.5,'#ffdea6')
    ctx.fillStyle = grad
    ctx.fillRect(0,0,512,512)
  })
  scene.add(new T.Mesh(new T.SphereGeometry(160,40,32),new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false})))
  const glow = painted(ctx=>{
    const g = ctx.createRadialGradient(256,256,0,256,256,256)
    for (const [stop,color] of [[0,'white'],[.13,'#fffce7'],[.14,'#ffda88bb'],[.38,'#ffbe6755'],[1,'#ffaa4400']] as const) g.addColorStop(stop,color)
    ctx.fillStyle=g
    ctx.fillRect(0,0,512,512)
  })
  const sun = new T.Sprite(new T.SpriteMaterial({map:glow,fog:false,depthWrite:false,blending:T.AdditiveBlending}))
  sun.position.set(13,20,-72)
  sun.scale.setScalar(44)
  scene.add(sun,new T.HemisphereLight(0xfff4e3,0xa59ab0,1.55))
  const key = new T.DirectionalLight(0xffdfaa,3.2)
  key.position.set(32,44,-26)
  key.castShadow = true
  key.shadow.mapSize.set(2048,2048)
  Object.assign(key.shadow.camera,{left:-44,right:44,top:44,bottom:-44,far:135})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = .035
  key.shadow.bias = -.00025
  scene.add(key)

  const turf = painted(ctx=>{
    ctx.fillStyle='#958449'
    ctx.fillRect(0,0,512,512)
    for(let i=0;i<38000;i++) {
      ctx.fillStyle = ['#49361f48','#ebbe5938','#4b582945'][i%3]
      ctx.fillRect(random()*512,random()*512,random()*8,random()*4)
    }
  })
  turf.wrapS = turf.wrapT = T.RepeatWrapping
  turf.repeat.set(28,28)
  turf.anisotropy=4
  const grid = new T.PlaneGeometry(140,140,160,160).rotateX(-Math.PI/2)
  const p = grid.attributes.position
  const colors = []
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i),z=p.getZ(i)
    p.setY(i,height(x,z))
    const shade=.76+.16*Math.cos(z*.7+x*.5)+random()*.16
    colors.push(shade,shade,shade)
  }
  grid.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  grid.computeVertexNormals()
  const ground = new T.Mesh(grid,new T.MeshStandardMaterial({map:turf,vertexColors:true,roughness:1}))
  ground.receiveShadow=true
  scene.add(ground)

  const peaks=batch(scene,new T.ConeGeometry(1,1,7),25,false)
  for(let i=0;i<25;i++) {
    const a=i*.252,h=15+random()*24
    peaks.put(Math.sin(a)*82,2,Math.cos(a)*82,26,h,22,0x405666,.28*random())
  }
  const trunks=batch(scene,new T.CylinderGeometry(.55,1,1,8),950)
  const fir=batch(scene,new T.ConeGeometry(1,1,10),3800)
  const crown=batch(scene,new T.DodecahedronGeometry(),4750)
  const obstacles:{x:number,z:number,r:number}[]=[]
  for(let i=0;i<950;i++) {
    const x=random()*116-58,z=random()*116-58
    if(radius(x,z)<6 || (z<0 && z>-26 && Math.abs(x)<4-z*.35) || (z<0 && Math.abs(x+z*.18)<3)) continue
    const y=height(x,z)-.35,h=6+random()*10,r=.13+h*.012
    const birch=random()<.32
    obstacles.push({x,z,r})
    trunks.put(x,y+h*.45,z,r,h*.9,r,birch?0xbba380:0x50382d)
    if(birch) {
      for(let j=0;j<5;j++) {
        const a=j*1.57,spread=j===4?0:h*.095
        crown.put(x+Math.cos(a)*spread,y+h*(.68+j*.056),z+Math.sin(a)*spread,h*.145,h*.19,h*.15,
          [0xaa4021,0xcf5623,0xe67420,0xffa724,0xffbf39][j])
      }
    } else {
      for(let j=0;j<4;j++) {
        const w=h*(.177-j*.029)
        fir.put(x,y+h*(.47+j*.139),z,w,h*.36,w,[0x183f38,0x205343,0x32634b,0x497656][j],random()*.08)
      }
    }
  }
  const rocks=batch(scene,new T.IcosahedronGeometry(1),450)
  for(let i=0;i<450;i++) {
    const x=random()*84-42,z=random()*84-42,r=.1+random()**3*1.1
    if(radius(x,z)<10) continue
    rocks.put(x,height(x,z),z,r,r*.75,r*.85,i%2?0x746e64:0x625e55)
    obstacles.push({x,z,r:r*.85})
  }
  const grass=batch(scene,new T.ConeGeometry(1,1,3),54000,false)
  for(let i=0;i<18000;i++) {
    const x=random()*76-38,z=random()*76-38,h=.08+random()**2*.39
    const y=height(x,z)
    for(let j=-1;j<=1;j++) grass.put(x-j*.06,y+h*.42,z,.042,h,.033,
      [0x788332,0xd4a83c,0xa69937,0xe7bd5a,0x657032][i%5],j*.44)
  }
  const leaves=batch(scene,new T.OctahedronGeometry(),6800,false)
  for(let i=0;i<6800;i++) {
    const x=random()*40-20,z=random()*40-20
    leaves.put(x,height(x,z)+.024,z,.067,.012,.034,i%2?0xb64719:0xffa421)
  }
  return {
    cover:[ground,trunks.mesh,rocks.mesh,fir.mesh,crown.mesh],
    blocked:(x:number,z:number)=>obstacles.some(o=>(o.x-x)**2+(o.z-z)**2<(o.r+.32)**2)
  }
}
