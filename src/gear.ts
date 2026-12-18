import * as T from 'three'

function gun(rifle:boolean) {
  const model=new T.Group()
  const metal=new T.MeshStandardMaterial({color:0x384043,metalness:.48,roughness:.36})
  const wood=new T.MeshStandardMaterial({color:rifle?0x92401d:0x584431})
  const black=new T.MeshStandardMaterial({color:0x171b1c})
  function tube(x:number,y:number,z:number,r:number,length:number,material:T.Material) {
    const mesh=new T.Mesh(new T.CylinderGeometry(r,r,length,24).rotateX(Math.PI/2),material)
    mesh.position.set(x,y,z)
    model.add(mesh)
  }
  tube(0,-.045,0,.055,.68,wood)
  tube(0,0,0,.043,.39,metal)
  if(rifle) {
    tube(0,0,-.47,.019,.75,metal)
    tube(0,.082,-.08,.027,.31,black)
    tube(0,.082,.059,.042,.092,metal)
    tube(0,.082,.106,.034,.004,new T.MeshStandardMaterial({color:0x184041,emissive:0x081d22}))
    tube(0,.082,-.24,.05,.1,metal)
    for(const z of [-.16,-.02]) {
      const mount=new T.Mesh(new T.BoxGeometry(.046,.09,.028),black)
      mount.position.set(0,.044,z)
      model.add(mount)
    }
  } else {
    for(const x of [-.025,.025]) tube(x,0,-.32,.024,.88,metal)
    tube(0,.026,-.735,.006,.02,new T.MeshBasicMaterial({color:0xff5124}))
  }
  return model
}
export const weapons=[
  {name:'Ridge .308',capacity:5,range:80,zoom:4,delay:.95,model:gun(true)},
  {name:'Twin 12 GA',capacity:2,range:24,zoom:1.6,delay:.36,model:gun(false)}
]
let audio:AudioContext|undefined
export function enableSound() {
  audio ??=new AudioContext()
  void audio.resume()
}
export function bang(rifle:boolean) {
  if(!audio) return
  const buffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++) {
    const t=i/audio.sampleRate
    samples[i]=.38*Math.exp(-t*(rifle?9:6))*(Math.random()*2-1+Math.sin(390*t))
  }
  const source=audio.createBufferSource()
  source.buffer=buffer
  source.connect(audio.destination)
  source.start()
}
